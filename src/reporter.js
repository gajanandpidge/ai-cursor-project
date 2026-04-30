export function printBuildReport({
  projectName,
  port,
  folder,
  stepsTotal,
  stepsMax,
  filesWritten,
  seedDone,
  testsPassed,
  testsTotal
}) {
  const W = 58;
  const line = (c = "═") => c.repeat(W);
  const row = (left, right = "") => {
    const content = right
      ? `${left.padEnd(18)} : ${right}`
      : left;
    const padded = content.padEnd(W - 4);
    return `║  ${padded}  ║`;
  };
  const blank = () => `║  ${"".padEnd(W - 4)}  ║`;
  const sep = () => `╠  ${line("─").slice(0, W - 4)}  ╣`;

  const seedIcon = seedDone ? "✅  5 records inserted" : "❌  Seed did not run";
  const testIcon = testsPassed
    ? `✅  ${testsTotal} / ${testsTotal} passed`
    : `⚠️   Some tests failed`;

  const lines = [
    `╔${line()}╗`,
    `║${"  📦  BUILD REPORT".padEnd(W + 2)}║`,
    sep(),
    row("Project", projectName || "unknown"),
    row("Port", String(port)),
    row("Folder", folder || "unknown"),
    row("Built at", new Date().toLocaleString("en-IN")),
    sep(),
    row("Files created", String(filesWritten || 0)),
    row("Steps taken", `${stepsTotal} / ${stepsMax}`),
    sep(),
    row("Seed", seedIcon),
    row("Tests", testIcon),
    sep(),
    row("To run again:"),
    row(`  cd ${projectName}`),
    row("  node server.js"),
    row("Browser:", `http://localhost:${port}`),
    `╚${line()}╝`,
  ];

  console.log("");
  lines.forEach(l => console.log(l));
  console.log("");
}