import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import vm from "node:vm";
import ts from "typescript";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
function compile(file) {
  const source = fs.readFileSync(path.join(root, "src", "features", "medical-inventory", file), "utf8");
  return ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2017 } }).outputText;
}
const validation = {};
vm.runInNewContext(compile("validation.ts"), { exports: validation });
function actionsWith({ session = { userId: 7, role: "Health Worker" }, expiry = "2026-12-22", quantity = 5, history = false, resident = true, failInsert = false } = {}) {
  const calls = [];
  async function execute(sql, values) {
    calls.push({ sql, values: Array.from(values) });
    if (sql.startsWith("SELECT quantity")) return [[{ quantity, expiry_date: expiry }]];
    if (sql.startsWith("SELECT DATE_FORMAT")) return [[{ expiry_date: expiry }]];
    if (sql.startsWith("SELECT id FROM medical_inventory_transactions")) return [history ? [{ id: 1 }] : []];
    if (sql.startsWith("SELECT id FROM residents")) return [resident ? [{ id: 8 }] : []];
    if (sql.startsWith("INSERT INTO medical_inventory_transactions") && failInsert) throw new Error("transaction failed");
    return [{ affectedRows: 1 }];
  }
  const connection = { execute, async beginTransaction() { calls.push({ operation: "begin" }); }, async commit() { calls.push({ operation: "commit" }); }, async rollback() { calls.push({ operation: "rollback" }); }, release() { calls.push({ operation: "release" }); } };
  const modules = {
    "next/cache": { revalidatePath() {} },
    "next/navigation": { redirect(value) { throw new Error(`redirect:${value}`); } },
    "@/lib/db": { pool: { execute, async getConnection() { return connection; } } },
    "@/lib/session": { getSession: async () => session },
    "@/lib/dates": { manilaToday: () => "2026-12-21" },
    "./validation": validation,
  };
  const actions = {};
  vm.runInNewContext(compile("actions.ts"), { exports: actions, require: (name) => {
    if (!(name in modules)) throw new Error(`Unexpected dependency ${name}`);
    return modules[name];
  } });
  return { actions, calls };
}
function form(values) {
  const data = new FormData();
  for (const [key, value] of Object.entries(values)) data.set(key, value);
  return data;
}
const stock = { medical_inventory_id: "4", resident_id: "8", purpose: "Treatment", quantity: "3", confirmation: "yes" };

test("inventory and stock release validation enforce date, amount and confirmation", () => {
  assert.ok(validation.validateInventory({ medicine_name: "Medicine", expiry_date: "2026-12-20", quantity: "1" }, "create", "2026-12-21").expiry_date);
  assert.equal(Object.keys(validation.validateInventory({ medicine_name: "Medicine", expiry_date: "2026-12-20", quantity: "0" }, "edit", "2026-12-21")).length, 0);
  assert.ok(validation.validateInventory({ medicine_name: "Medicine", expiry_date: "2026-12-21", quantity: "4294967296" }, "create", "2026-12-21").quantity);
  assert.ok(validation.validateStock({ ...stock, quantity: "0" }).quantity);
  assert.ok(validation.validateStock({ ...stock, confirmation: "" }).confirmation);
});
test("release locks stock and records the recipient and responsible user atomically", async () => {
  const { actions, calls } = actionsWith();
  await assert.rejects(actions.releaseStock({}, form(stock)), /redirect:\/medical-inventories/);
  assert.match(calls[1].sql, /FOR UPDATE/);
  const update = calls.find((entry) => entry.sql?.startsWith("UPDATE medical_inventories"));
  assert.deepEqual(update.values, [3, 4]);
  const insert = calls.find((entry) => entry.sql?.startsWith("INSERT INTO medical_inventory_transactions"));
  assert.deepEqual(insert.values.slice(0, 6), [4, 8, 7, "Handed directly to resident", "Treatment", 3]);
  assert.equal(calls.at(-2).operation, "commit");
});
test("release rejects expired, insufficient, or missing resident and rolls back on transaction errors", async () => {
  for (const [options, field] of [[{ expiry: "2026-12-21" }, "medical_inventory_id"], [{ quantity: 2 }, "quantity"], [{ resident: false }, "resident_id"]]) {
    const { actions, calls } = actionsWith(options);
    const result = await actions.releaseStock({}, form(stock));
    assert.ok(result.errors[field]);
    assert.ok(calls.some((entry) => entry.operation === "rollback"));
    assert.ok(!calls.some((entry) => entry.sql?.startsWith("UPDATE medical_inventories")));
  }
  const failed = actionsWith({ failInsert: true });
  await assert.rejects(failed.actions.releaseStock({}, form(stock)), /transaction failed/);
  assert.equal(failed.calls.at(-2).operation, "rollback");
  assert.equal(failed.calls.at(-1).operation, "release");
});
test("deletion preserves stock history and requires authorization and confirmation", async () => {
  const blocked = actionsWith({ history: true });
  const result = await blocked.actions.deleteInventory({}, form({ id: "4", confirmed: "yes" }));
  assert.match(result.message, /stock-out history/);
  assert.ok(!blocked.calls.some((entry) => entry.sql?.startsWith("DELETE") || entry.sql?.startsWith("UPDATE")));
  const soft = actionsWith({ history: true, expiry: "2026-12-21" });
  await assert.rejects(soft.actions.deleteInventory({}, form({ id: "4", confirmed: "yes" })), /redirect/);
  assert.ok(soft.calls.some((entry) => entry.sql?.includes("SET deleted_at")));
  const hard = actionsWith();
  await assert.rejects(hard.actions.deleteInventory({}, form({ id: "4", confirmed: "yes" })), /redirect/);
  assert.ok(hard.calls.some((entry) => entry.sql?.startsWith("DELETE FROM medical_inventories")));
  await assert.rejects(hard.actions.deleteInventory({}, form({ id: "4" })), /must be confirmed/);
  const denied = actionsWith({ session: { role: "Official" } });
  await assert.rejects(denied.actions.releaseStock({}, form(stock)));
  assert.equal(denied.calls.length, 0);
});
