import fs from "fs";
import path from "path";


export function autoFixServerJs(fullPath) {
  if (!fullPath.endsWith("server.js")) return;
  try {
    let content = fs.readFileSync(fullPath, "utf8");

   
    content = content.replace(
      /mongoose\.connect\(\s*(['"`][^'"`]+['"`])\s*,\s*\{[^}]*useNewUrlParser[^}]*\}\s*\)/g,
      "mongoose.connect($1)"
    );
    content = content.replace(
      /mongoose\.connect\(\s*(['"`][^'"`]+['"`])\s*,\s*\{[^}]*useUnifiedTopology[^}]*\}\s*\)/g,
      "mongoose.connect($1)"
    );

    fs.writeFileSync(fullPath, content, "utf8");
    console.log("🔧 Auto-fixed mongoose options in server.js");
  } catch {
    
  }
}


export function writeFile(currentDir, filePath, content) {
  filePath = filePath
    .replace(/^FILE:\s*/i, "")
    .trim()
    .replace(/^["']|["']$/g, "");

  const fullPath = path.resolve(currentDir, filePath);
  fs.mkdirSync(path.dirname(fullPath), { recursive: true });
  fs.writeFileSync(fullPath, content, "utf8");
  autoFixServerJs(fullPath);
  return `📄 Written: ${fullPath}`;
}
