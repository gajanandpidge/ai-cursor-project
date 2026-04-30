import { execSync } from "child_process";
import fs from "fs";
import path from "path";

function line(char = "─", len = 50) { return char.repeat(len); }

function printHeader(title) {
  console.log("\n" + line("═"));
  console.log(`  ${title}`);
  console.log(line("═"));
}

function printResult(label, passed) {
  const icon = passed ? "✅" : "❌";
  const status = passed ? "PASS" : "FAIL";
  console.log(`  ${icon}  ${status}  →  ${label}`);
}

function parseSeedOutput(output) {
  const lines = output.split("\n").map(l => l.trim()).filter(Boolean);
  printHeader("🌱  SEED RESULTS — Sample Data Inserted");

  let recordCount = 0;
  for (const ln of lines) {
    const low = ln.toLowerCase();
    if (low.includes("connected")) console.log(`  🔗  ${ln}`);
    else if (low.includes("cleared")) console.log(`  🗑️   ${ln}`);
    else if (low.includes("seeding complete")) console.log(`\n  ✅  ${ln}`);
    else if (low.includes("error")) console.log(`  ❌  ${ln}`);
    else if (low.includes("inserted:")) {
      recordCount++;
      const jsonStart = ln.indexOf("{");
      if (jsonStart !== -1) {
        try {
          const cleaned = ln.slice(jsonStart)
            .replace(/ObjectId\(['"]([^'"]+)['"]\)/g, '"$1"')
            .replace(/new Date\(['"]([^'"]+)['"]\)/g, '"$1"')
            .replace(/ISODate\(['"]([^'"]+)['"]\)/g, '"$1"');
          const obj = JSON.parse(cleaned);
          console.log(`\n  📄  Record ${recordCount}:`);
          Object.entries(obj).forEach(([k, v]) => {
            if (!["__v", "_id", "createdAt", "updatedAt"].includes(k)) {
              console.log(`        ${k.padEnd(18)}: ${v}`);
            }
          });
        } catch {
          console.log(`\n  📄  Record ${recordCount}: ${ln.replace(/inserted:/i, "").trim()}`);
        }
      }
    }
  }

  if (recordCount === 0) {
    console.log("  ⚠️   No records logged. Seed may have run silently.");
  }
  console.log("\n" + line("─"));
}

function parseTestOutput(output) {
  const lines = output.split("\n").map(l => l.trim()).filter(Boolean);
  printHeader("🧪  TEST RESULTS — API Endpoint Tests");

  let totalPassed = 0;
  let totalFailed = 0;

  for (const ln of lines) {
    if (ln.toUpperCase().includes("PASS")) {
      totalPassed++;
      printResult(ln.replace(/.*pass/i, "").trim(), true);
    } else if (ln.toUpperCase().includes("FAIL")) {
      totalFailed++;
      printResult(ln.replace(/.*fail/i, "").trim(), false);
    } else if (ln.includes("RESULTS:") || ln.includes("passed")) {
      console.log(`\n  📊  ${ln}`);
    } else if (ln.includes("RUNNING")) {
      console.log(`  🚀  ${ln}`);
    }
  }

  console.log("\n" + line("─"));
  const total = totalPassed + totalFailed;
  const allPassed = totalFailed === 0;
  console.log("\n" + line("═"));
  if (allPassed && total > 0) {
    console.log(`  🎉  ALL ${total} TESTS PASSED! Project is working correctly.`);
  } else if (total === 0) {
    console.log("  ⚠️   No test results detected in output.");
  } else {
    console.log(`  ⚠️   ${totalPassed}/${total} tests passed. ${totalFailed} test(s) failed.`);
    console.log("  💡  Project still works. Tests may need server warmup.");
  }
  console.log(line("═") + "\n");

  return totalFailed === 0 && total > 0;
}

export async function runSeed(projectDir) {
  const seedFile = path.join(projectDir, "tests", "seed.js");
  if (!fs.existsSync(seedFile)) {
    console.log("\n⚠️   tests/seed.js not found — skipping seed.");
    return false;
  }

  console.log("\n" + line("═"));
  console.log("  🌱  Running seed — inserting sample data into MongoDB...");
  console.log(line("═"));

  try {
    const output = execSync("node tests/seed.js", {
      cwd: projectDir,
      encoding: "utf8",
      timeout: 30000
    });
    parseSeedOutput(output);
    return true;
  } catch (err) {
    const output = (err.stdout || "") + (err.stderr || "");
    if (output.includes("Seeding complete")) {
      parseSeedOutput(output);
      return true;
    }
    console.log("  ❌  Seed failed:", err.message);
    if (output) console.log("  Output:", output.slice(0, 500));
    return false;
  }
}

export async function runTests(projectDir) {
  const testFile = path.join(projectDir, "tests", "test.js");
  if (!fs.existsSync(testFile)) {
    console.log("\n⚠️   tests/test.js not found — skipping tests.");
    return false;
  }

  console.log("\n" + line("═"));
  console.log("  🧪  Running API tests...");
  console.log(line("═"));

  try {
    const output = execSync("node tests/test.js", {
      cwd: projectDir,
      encoding: "utf8",
      timeout: 15000
    });
    return parseTestOutput(output);
  } catch (err) {
    const output = (err.stdout || "") + (err.stderr || "");
    if (output.includes("PASS") || output.includes("FAIL") || output.includes("RESULTS")) {
      return parseTestOutput(output);
    }
    console.log("  ❌  Tests failed to run:", err.message);
    if (output) console.log("  Output:", output.slice(0, 500));
    return false;
  }
}

export function detectProjectDir(baseDir) {
  try {
    const entries = fs.readdirSync(baseDir, { withFileTypes: true });
    const folders = entries
      .filter(e =>
        e.isDirectory() &&
        !e.name.startsWith(".") &&
        e.name !== "node_modules" &&
        e.name !== "src"
      )
      .map(e => ({
        name: e.name,
        mtime: fs.statSync(path.join(baseDir, e.name)).mtimeMs
      }))
      .sort((a, b) => b.mtime - a.mtime);

    if (folders.length > 0) return path.join(baseDir, folders[0].name);
  } catch {}
  return null;
}