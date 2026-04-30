import express from "express";
import path from "path";
import fs from "fs";
import { createServer } from "http";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const DASHBOARD_PORT = 9999;
const PROJECTS_FILE = path.resolve(process.cwd(), "projects.json");
const LOGS_FILE = path.resolve(process.cwd(), ".cursor_logs.json");

export const dashState = {
  status: "idle",
  currentBuild: null,
  currentStep: 0,
  maxSteps: 80,
  logs: [],
  sseClients: [],
};

export function dashLog(line) {
  const entry = { time: new Date().toLocaleTimeString("en-IN"), text: line };
  dashState.logs.push(entry);
  if (dashState.logs.length > 500) dashState.logs.shift();

  const data = JSON.stringify(entry);
  dashState.sseClients.forEach(res => {
    try { res.write(`data: ${data}\n\n`); } catch {}
  });
}

export function dashSetBuilding(name, step, max) {
  dashState.status = "building";
  dashState.currentBuild = name;
  dashState.currentStep = step;
  dashState.maxSteps = max;
  dashLog(`⚙️  Step ${step}/${max} — building ${name}`);
  broadcastStatus();
}

export function dashSetIdle() {
  dashState.status = "idle";
  dashState.currentBuild = null;
  dashState.currentStep = 0;
  broadcastStatus();
}

function broadcastStatus() {
  const data = JSON.stringify({
    type: "status",
    status: dashState.status,
    project: dashState.currentBuild,
    step: dashState.currentStep,
    max: dashState.maxSteps,
  });
  dashState.sseClients.forEach(res => {
    try { res.write(`data: ${data}\n\n`); } catch {}
  });
}

function loadProjects() {
  try {
    if (fs.existsSync(PROJECTS_FILE)) {
      return JSON.parse(fs.readFileSync(PROJECTS_FILE, "utf8")).projects || [];
    }
  } catch {}
  return [];
}

const app = express();
app.use(express.json());

app.use(express.static(path.join(__dirname, "..", "dashboard")));

app.get("/api/projects", (req, res) => {
  res.json(loadProjects());
});

app.get("/api/status", (req, res) => {
  res.json({
    status: dashState.status,
    project: dashState.currentBuild,
    step: dashState.currentStep,
    max: dashState.maxSteps,
    logs: dashState.logs.slice(-50),
  });
});

app.get("/api/logs/stream", (req, res) => {
  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache");
  res.setHeader("Connection", "keep-alive");
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.flushHeaders();

  dashState.logs.slice(-50).forEach(entry => {
    res.write(`data: ${JSON.stringify(entry)}\n\n`);
  });

  dashState.sseClients.push(res);

  req.on("close", () => {
    dashState.sseClients = dashState.sseClients.filter(c => c !== res);
  });
});

import { EventEmitter } from "events";
export const buildEmitter = new EventEmitter();

app.post("/api/build", (req, res) => {
  const { prompt } = req.body;
  if (!prompt || !prompt.trim()) {
    return res.status(400).json({ error: "prompt is required" });
  }
  if (dashState.status === "building") {
    return res.status(409).json({ error: "Already building a project. Wait for it to finish." });
  }
  buildEmitter.emit("build", prompt.trim());
  res.json({ ok: true, message: `Build started: ${prompt.trim()}` });
});

export function startDashboard() {
  const server = createServer(app);
  server.listen(DASHBOARD_PORT, () => {
    console.log(`\n🌐 Dashboard → http://localhost:${DASHBOARD_PORT}\n`);
  });
  server.on("error", err => {
    if (err.code === "EADDRINUSE") {
      console.log(`⚠️  Dashboard port ${DASHBOARD_PORT} already in use — dashboard skipped.`);
    }
  });
}