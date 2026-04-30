import fs from "fs";
import path from "path";

const REGISTRY_FILE = path.resolve(process.cwd(), "projects.json");

export function loadRegistry() {
  try {
    if (fs.existsSync(REGISTRY_FILE)) {
      return JSON.parse(fs.readFileSync(REGISTRY_FILE, "utf8"));
    }
  } catch {
  }
  return { projects: [] };
}

function saveRegistry(data) {
  fs.writeFileSync(REGISTRY_FILE, JSON.stringify(data, null, 2), "utf8");
}

export function registerProject({ name, port, folder, testsPassed, seedDone }) {
  const data = loadRegistry();

  const idx = data.projects.findIndex(p => p.name === name);
  const entry = {
    name,
    port,
    folder,
    builtAt: new Date().toLocaleString("en-IN"),
    testsPassed: testsPassed || false,
    seedDone: seedDone || false
  };

  if (idx !== -1) {
    data.projects[idx] = entry;
  } else {
    data.projects.push(entry);
  }

  saveRegistry(data);
}

export function updateProjectResult(name, { testsPassed, seedDone }) {
  const data = loadRegistry();
  const proj = data.projects.find(p => p.name === name);
  if (proj) {
    if (testsPassed !== undefined) proj.testsPassed = testsPassed;
    if (seedDone !== undefined) proj.seedDone = seedDone;
    saveRegistry(data);
  }
}

export function checkDuplicate(userPrompt, baseDir) {
  const slug = userPrompt
    .toLowerCase()
    .replace(/build\s+(a\s+)?/i, "")
    .trim()
    .replace(/\s+/g, "_")
    .replace(/[^a-z0-9_]/g, "");

  const folder = path.join(baseDir, slug);
  if (fs.existsSync(folder)) return slug;
  return null;
}

export function listProjects() {
  const data = loadRegistry();
  if (data.projects.length === 0) {
    console.log("\n  📭  No projects built yet.\n");
    return;
  }

  const line = "─".repeat(72);
  console.log("\n" + line);
  console.log("  📦  ALL BUILT PROJECTS");
  console.log(line);
  console.log(
    "  " +
    "NAME".padEnd(30) +
    "PORT".padEnd(8) +
    "SEED".padEnd(8) +
    "TESTS".padEnd(8) +
    "BUILT AT"
  );
  console.log(line);

  data.projects.forEach(p => {
    console.log(
      "  " +
      p.name.padEnd(30) +
      String(p.port).padEnd(8) +
      (p.seedDone ? "✅" : "❌").padEnd(8) +
      (p.testsPassed ? "✅" : "❌").padEnd(8) +
      p.builtAt
    );
  });

  console.log(line + "\n");
}