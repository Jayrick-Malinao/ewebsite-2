import fs from "node:fs";

const SRC = process.argv[2];
const OUT = process.argv[3];

const html = fs.readFileSync(SRC, "utf8");
const match = html.match(/<style>([\s\S]*?)<\/style>/);
if (!match) throw new Error("No <style> block found in " + SRC);

let css = match[1];

// Scope the page-wide rules to .cl-root so they don't leak into other pages
css = css
  .replace(/^\s*\*\s*\{/m, ".cl-root,\n.cl-root *,\n.cl-root *::before,\n.cl-root *::after {")
  .replace(/^\s*html\s*\{/m, ".cl-root {")
  .replace(/^\s*body\s*\{/m, ".cl-root {")
  .replace(/^\s*button,\s*input\s*\{/m, ".cl-root button,\n.cl-root input {")
  .replace(/^\s*button\s*\{/m, ".cl-root button {");

fs.writeFileSync(OUT, css.trim() + "\n");
console.log("Wrote", OUT, "(" + css.length + " chars)");