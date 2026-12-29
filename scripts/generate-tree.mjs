import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const output = path.join(root, "tree_structure.md");
const excludedDirectories = new Set([".cache", ".git", ".next", ".turbo", ".vercel", ".yarn", "node_modules", "coverage", "out", "build"]);
const excludedFiles = new Set([".DS_Store", "next-env.d.ts"]);

function excluded(entry) {
  if (entry.isDirectory()) return excludedDirectories.has(entry.name);
  return excludedFiles.has(entry.name)
    || entry.name.startsWith(".env")
    || entry.name === ".pnp"
    || entry.name.startsWith(".pnp.")
    || entry.name.endsWith(".tsbuildinfo")
    || entry.name.endsWith(".pem")
    || /^(npm-debug|yarn-debug|yarn-error|\.pnpm-debug)\.log/.test(entry.name);
}

function tree(directory, prefix = "") {
  const entries = readdirSync(directory, { withFileTypes: true })
    .filter((entry) => !excluded(entry))
    .sort((a, b) => {
      if (a.isDirectory() !== b.isDirectory()) return a.isDirectory() ? -1 : 1;
      return a.name < b.name ? -1 : a.name > b.name ? 1 : 0;
    });
  return entries.flatMap((entry, index) => {
    const last = index === entries.length - 1;
    const line = prefix + (last ? "`-- " : "|-- ") + entry.name + (entry.isDirectory() ? "\\" : "");
    return entry.isDirectory()
      ? [line, ...tree(path.join(directory, entry.name), `${prefix}${last ? "    " : "|   "}`)]
      : [line];
  });
}

const content = [
  "# Project tree",
  "",
  "Project files and directories in `ewebsite-2`. Generated output, dependencies, environment files, and local caches are excluded.",
  "",
  "After adding, removing, moving, or renaming project files, update this document with:",
  "",
  "```powershell",
  "node scripts\\generate-tree.mjs",
  "```",
  "",
  "To check whether it is current, run `node scripts\\generate-tree.mjs --check`.",
  "",
  "```text",
  "ewebsite-2\\",
  ...tree(root),
  "```",
  "",
].join("\n");

if (process.argv.includes("--check")) {
  if (readFileSync(output, "utf8") !== content) {
    console.error("tree_structure.md is out of date; run node scripts\\generate-tree.mjs.");
    process.exitCode = 1;
  } else {
    console.log("tree_structure.md is up to date.");
  }
} else {
  writeFileSync(output, content, "utf8");
  console.log("Updated tree_structure.md.");
}
