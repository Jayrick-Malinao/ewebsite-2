import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import vm from "node:vm";
import ts from "typescript";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const source = fs.readFileSync(path.join(root, "src", "lib", "dashboard-nav.ts"), "utf8");
const compiled = ts.transpileModule(source, {
  compilerOptions: { module: ts.ModuleKind.CommonJS },
}).outputText;
const exportsObject = {};
vm.runInNewContext(compiled, { exports: exportsObject });

for (const role of ["System Administrator", "Official", "Health Worker"]) {
  test(`${role} sidebar only links to implemented pages`, () => {
    const items = exportsObject.navForRole(role).flatMap((section) => section.items);
    for (const item of items.filter((entry) => entry.available)) {
      const page = path.join(root, "src", "app", ...item.href.split("/").filter(Boolean), "page.tsx");
      assert.ok(fs.existsSync(page), `${item.label} links to missing page ${item.href}`);
    }

    for (const item of items.filter((entry) => !entry.available)) {
      const page = path.join(root, "src", "app", ...item.href.split("/").filter(Boolean), "page.tsx");
      assert.ok(!fs.existsSync(page), `${item.label} now has a page and needs to be enabled`);
    }
  });
}
