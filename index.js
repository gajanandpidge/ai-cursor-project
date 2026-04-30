import readlineSync from "readline-sync";
import { runAgent } from "./src/agent.js";
import { listProjects } from "./src/projectRegistry.js";
import { startDashboard, buildEmitter } from "./src/dashboardServer.js";

async function main() {
  console.log("\n╔══════════════════════════════════════╗");
  console.log("║   🤖  AI FULL-STACK CURSOR  v4.0     ║");
  console.log("║   Model  : gemma4:31b-cloud (Ollama) ║");
  console.log("║   Stack  : Node + Express + MongoDB  ║");
  console.log("╚══════════════════════════════════════╝\n");
  console.log("💡 Make sure Ollama is running   →  ollama serve");
  console.log("💡 Make sure MongoDB is running  →  port 27017");

  startDashboard();
  console.log("🎛️  Dashboard      →  http://localhost:9999");

  console.log("\n📋 Commands:");
  console.log("   Type your idea     →  builds a new project");
  console.log("   list               →  shows all built projects");
  console.log("   run <port>         →  shows how to restart a project");
  console.log("   exit               →  quit\n");

  buildEmitter.on("build", async (prompt) => {
    console.log(`\n🌐 Build triggered from Dashboard: "${prompt}"`);
    await runAgent(prompt);
  });

  while (true) {
    const prompt = readlineSync.question("\n💬 What do you want to build?\n> ");
    const trimmed = prompt.trim();

    if (!trimmed) continue;

    if (trimmed.toLowerCase() === "list") {
      listProjects();
      continue;
    }

    if (/^run\s+\d+$/i.test(trimmed)) {
      const port = trimmed.split(/\s+/)[1];
      console.log(`\n  To restart the project on port ${port}:`);
      console.log(`  1. Open a new CMD window`);
      console.log(`  2. cd into the project folder  (check 'list' for the path)`);
      console.log(`  3. node server.js`);
      console.log(`  4. Open Chrome → http://localhost:${port}\n`);
      continue;
    }

    if (trimmed.toLowerCase() === "exit") {
      console.log("\n👋 Bye!\n");
      process.exit(0);
    }

    await runAgent(trimmed);
  }
}

main().catch(err => {
  console.error("Fatal error:", err);
  process.exit(1);
});
