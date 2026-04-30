import fs from "fs";
import path from "path";
import { exec } from "child_process";
import { promisify } from "util";

const execAsync = promisify(exec);


export function fixCommand(cmd) {
  return cmd
    .replace(/^COMMAND:\s*/i, "")   
    .replace(/^COMMAND:\s*/i, "")   
    .replace(/&&/g, "\n")           
    .replace(/\r/g, "")
    .trim();
}


export async function runCommand(rawCommand, currentDir) {
  const fixed = fixCommand(rawCommand);
  const lines = fixed.split("\n").map(l => l.trim()).filter(Boolean);
  let output = "";

  for (const cmd of lines) {

    
    if (/^cd(\s+|$)/i.test(cmd)) {
      const target = cmd.slice(2).trim().replace(/^["']|["']$/g, "");
      if (!target) continue;
      const newPath = path.resolve(currentDir, target);
      if (fs.existsSync(newPath)) {
        currentDir = newPath;
        output += `\n📁 CWD → ${currentDir}`;
      } else {
        output += `\n⚠️  Directory not found: ${newPath}`;
      }
      continue;
    }

    
    if (/^mkdir/i.test(cmd)) {
      const dirArg = cmd.replace(/^mkdir\s+(-p\s+)?/i, "").trim().replace(/^["']|["']$/g, "");
      const fullDir = path.resolve(currentDir, dirArg);
      try {
        fs.mkdirSync(fullDir, { recursive: true });
        output += `\n📁 Created: ${fullDir}`;
      } catch (e) {
        output += `\n❌ mkdir error: ${e.message}`;
      }
      continue;
    }

    console.log("\n⚙️  Running:", cmd);

    try {
      const { stdout, stderr } = await execAsync(cmd, {
        cwd: currentDir,
        shell: "cmd.exe",
        timeout: 120_000
      });

      // npm writes harmless progress to stderr — filter it out
      const isNpmNoise = /npm warn|npm notice|added \d+ package/i.test(stderr);

      if (stderr && stderr.trim() && !isNpmNoise) {
        output += `\n❌ STDERR: ${stderr.trim()}`;
      } else {
        output += `\n✅ ${stdout.trim() || "Done"}`;
      }
    } catch (err) {
      output += `\n❌ Error "${cmd}": ${err.message}`;
    }
  }

  return {
    output: output.trim() || "✅ Done",
    currentDir                          
  };
}
