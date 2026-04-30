import fs from "fs";
import path from "path";
import net from "net";

const PORT_REGISTRY_FILE = path.resolve(process.cwd(), ".port_registry.json");
let usedPorts = new Set();

export function loadPortRegistry() {
  try {
    if (fs.existsSync(PORT_REGISTRY_FILE)) {
      const data = JSON.parse(fs.readFileSync(PORT_REGISTRY_FILE, "utf8"));
      usedPorts = new Set(data.usedPorts || []);
    }
  } catch {
    usedPorts = new Set();
  }
}

export function savePortRegistry() {
  fs.writeFileSync(
    PORT_REGISTRY_FILE,
    JSON.stringify({ usedPorts: [...usedPorts] }, null, 2)
  );
}

async function isPortFree(port) {
  return new Promise((resolve) => {
    const server = net.createServer();
    server.once("error", () => resolve(false));
    server.once("listening", () => { server.close(); resolve(true); });
    server.listen(port, "127.0.0.1");
  });
}

export async function getNextFreePort(start = 3000) {
  loadPortRegistry();
  let port = start;
  while (port < 9000) {
    if (!usedPorts.has(port) && (await isPortFree(port))) {
      usedPorts.add(port);
      savePortRegistry();
      return port;
    }
    port++;
  }
  throw new Error("No free port found between 3000–9000");
}