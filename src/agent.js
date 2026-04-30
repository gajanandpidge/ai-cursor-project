import readlineSync from "readline-sync";
import { callModel } from "./model.js";
import { sanitiseOutput, extractFiles, extractCommands } from "./parser.js";
import { writeFile } from "./fileManager.js";
import { runCommand } from "./commandRunner.js";
import { getNextFreePort } from "./portManager.js";
import { buildSystemPrompt } from "./prompts.js";
import { runSeed, runTests, detectProjectDir } from "./tester.js";
import { registerProject, updateProjectResult, checkDuplicate } from "./projectRegistry.js";
import { printBuildReport } from "./reporter.js";
import { dashLog, dashSetBuilding, dashSetIdle } from "./dashboardServer.js";

function log(msg) {
  console.log(msg);
  dashLog(msg);
}

function buildContext(history) {
  const pinned = [];
  if (history.length > 0) pinned.push(history[0]);

  const modelMsg = history.find(
    m => m.role === "assistant" && m.content.includes("FILE: models/")
  );
  if (modelMsg && !pinned.includes(modelMsg)) pinned.push(modelMsg);

  const routeMsg = history.find(
    m => m.role === "assistant" && m.content.includes("FILE: routes/")
  );
  if (routeMsg && !pinned.includes(routeMsg)) pinned.push(routeMsg);

  const recent = history.slice(-10);
  const combined = [...pinned];
  for (const msg of recent) {
    if (!combined.includes(msg)) combined.push(msg);
  }
  return combined;
}

export async function runAgent(userPrompt) {
  let currentDir = process.cwd();

  const duplicate = checkDuplicate(userPrompt, currentDir);
  if (duplicate) {
    log(`\n⚠️  Folder '${duplicate}' already exists.`);
    const answer = readlineSync.question("Overwrite it? (y/n): ");
    if (answer.trim().toLowerCase() !== "y") {
      log("Cancelled. Try a different project name.");
      return;
    }
    log("Overwriting existing project...");
  }

  const port = await getNextFreePort(3000);
  log(`\n🔌 Port assigned : ${port}`);
  log(`📁 Working dir   : ${currentDir}`);

  let history = [];
  let stuckCount = 0;
  let filesWritten = 0;
  let projectFolder = null;
  let projectName = null;
  let seedResult = false;
  let testResult = false;

  history.push({ role: "user", content: userPrompt });

  const systemPrompt = buildSystemPrompt(port, currentDir);

  let steps = 0;
  const MAX_STEPS = 80;

  dashSetBuilding(userPrompt, 0, MAX_STEPS);

  while (steps < MAX_STEPS) {
    steps++;
    log(`\n─────────── Step ${steps} / ${MAX_STEPS} ───────────`);

    if (projectName) dashSetBuilding(projectName, steps, MAX_STEPS);

    let response;
    try {
      response = await callModel([
        { role: "system", content: systemPrompt },
        ...buildContext(history)
      ]);
    } catch (err) {
      log(`❌ Model call failed: ${err.message}`);
      break;
    }

    const raw = response.message.content.trim();
    const clean = sanitiseOutput(raw);

    log(`\n🧠 GEMMA4:\n${clean}`);

    const files = extractFiles(clean);
    if (files.length > 0) {
      stuckCount = 0;
      for (const file of files) {
        const result = writeFile(currentDir, file.path, file.content);
        log(result);
        filesWritten++;
        history.push({ role: "user", content: result });

        if (file.path.includes("seed.js") && !projectFolder) {
          projectFolder = currentDir;
        }
      }
      history.push({ role: "assistant", content: clean });
      continue;
    }

    const commands = extractCommands(clean);
    if (commands.length > 0) {
      stuckCount = 0;

      for (const cmd of commands) {

        if (/node\s+tests[\/\\]seed\.js/i.test(cmd)) {
          log("\n🌱 Running seed file...");
          const dir = projectFolder || currentDir;
          seedResult = await runSeed(dir);
          if (projectName) updateProjectResult(projectName, { seedDone: seedResult });
          log(seedResult ? "✅ Seed complete." : "❌ Seed failed.");
          history.push({ role: "user", content: "✅ Seed complete. Sample data inserted into MongoDB." });
          continue;
        }

        if (/node\s+tests[\/\\]test\.js/i.test(cmd)) {
          log("\n🧪 Running API tests...");
          const dir = projectFolder || currentDir;
          testResult = await runTests(dir);
          if (projectName) updateProjectResult(projectName, { testsPassed: testResult });
          log(testResult ? "✅ All tests passed." : "⚠️  Some tests failed.");
          history.push({ role: "user", content: "✅ Tests complete." });
          continue;
        }

        const { output, currentDir: updatedDir } = await runCommand(cmd, currentDir);
        currentDir = updatedDir;

        if (/^cd\s+/i.test(cmd) && !projectFolder) {
          projectFolder = currentDir;
          projectName = cmd.replace(/^cd\s+/i, "").trim();

          registerProject({
            name: projectName,
            port,
            folder: projectFolder,
            testsPassed: false,
            seedDone: false
          });

          dashSetBuilding(projectName, steps, MAX_STEPS);
        }

        log(output);
        history.push({ role: "user", content: output });
      }
      history.push({ role: "assistant", content: clean });
      continue;
    }

    stuckCount++;

    if (stuckCount < 3) {
      log(`\n⚠️  AI gave no action. Nudging... (${stuckCount}/3)`);
      history.push({
        role: "user",
        content: "Continue building the project. You MUST respond with only FILE: or COMMAND: — nothing else. Do not stop until all 15 steps are complete."
      });
      continue;
    }

    log("\n✅ Project complete!");

    if (projectFolder) {
      if (!seedResult) {
        seedResult = await runSeed(projectFolder);
        if (projectName) updateProjectResult(projectName, { seedDone: seedResult });
      }
      if (!testResult) {
        testResult = await runTests(projectFolder);
        if (projectName) updateProjectResult(projectName, { testsPassed: testResult });
      }
    } else {
      const detected = detectProjectDir(process.cwd());
      if (detected) {
        seedResult = await runSeed(detected);
        testResult = await runTests(detected);
      }
    }

    printBuildReport({
      projectName: projectName || "unknown",
      port,
      folder: projectFolder || currentDir,
      stepsTotal: steps,
      stepsMax: MAX_STEPS,
      filesWritten,
      seedDone: seedResult,
      testsPassed: testResult,
      testsTotal: 4
    });

    dashSetIdle();
    break;
  }

  if (steps >= MAX_STEPS) {
    log("\n⚠️  Max steps reached. Project may be incomplete.");
    const dir = projectFolder || detectProjectDir(process.cwd());
    if (dir) {
      if (!seedResult) seedResult = await runSeed(dir);
      if (!testResult) testResult = await runTests(dir);
    }
    printBuildReport({
      projectName: projectName || "unknown",
      port,
      folder: projectFolder || currentDir,
      stepsTotal: steps,
      stepsMax: MAX_STEPS,
      filesWritten,
      seedDone: seedResult,
      testsPassed: testResult,
      testsTotal: 4
    });
    dashSetIdle();
  }
}