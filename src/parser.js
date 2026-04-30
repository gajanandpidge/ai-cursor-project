
export function sanitiseOutput(text) {
  return text
    .replace(/<think>[\s\S]*?<\/think>/g, "")
    .replace(/<\/think>/g, "")
    .replace(/<think>/g, "")
    .replace(/```[a-z]*\n?/g, "")
    .replace(/```/g, "")
    .trim();
}

export function extractFiles(text) {
  const files = [];
  const regex = /FILE:\s*([^\n]+)\nCONTENT:\n([\s\S]*?)(?=\nFILE:|\nCOMMAND:|$)/g;
  let m;
  while ((m = regex.exec(text)) !== null) {
    const filePath = m[1].replace(/^FILE:\s*/i, "").trim();
    files.push({ path: filePath, content: m[2] });
  }
  return files;
}

export function extractCommands(text) {
  const cmds = [];
  const regex = /^COMMAND:\s*(.+)$/gm;
  let m;
  while ((m = regex.exec(text)) !== null) {
    const raw = m[1].replace(/^COMMAND:\s*/i, "").trim();
    if (raw) cmds.push(raw);
  }
  return cmds;
}
