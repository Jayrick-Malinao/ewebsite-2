import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import vm from "node:vm";
import ts from "typescript";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const source = fs.readFileSync(path.join(root, "src", "features", "announcements", "display.ts"), "utf8");
const exports = {};
vm.runInNewContext(ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2017 } }).outputText, { exports });
const item = (status, queue_token = null) => ({ status, queue_token });
test("SMS status matches the original summary for delivered, pending and failed messages", () => {
  assert.equal(exports.smsStatus([]), "Published");
  assert.equal(exports.smsStatus([item("Delivered")]), "Sent");
  assert.equal(exports.smsStatus([item("Delivered"), item("Failed")]), "Partially Sent");
  assert.equal(exports.smsStatus([item("Pending")]), "Sent");
  assert.equal(exports.smsStatus([item("Unknown")]), "Sent");
  assert.equal(exports.smsStatus([item("Prepared", "queued")]), "Sent");
  assert.equal(exports.smsStatus([item("Prepared")]), "Published");
  assert.equal(exports.smsStatus([item("Failed")]), "Failed");
});
