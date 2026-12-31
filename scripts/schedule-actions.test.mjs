import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import vm from "node:vm";
import ts from "typescript";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
function compile(file) {
  const source = fs.readFileSync(path.join(root, "src", "features", "schedule", file), "utf8");
  return ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2017 } }).outputText;
}
const validation = {};
vm.runInNewContext(compile("validation.ts"), { exports: validation });
function actionsWith({ session = { userId: 7, role: "Health Worker" }, failNotify = false, missing = false } = {}) {
  const calls = [];
  const event = { id: 13, title: "Clinic", event_type: "Health Program", event_date: "2026-12-22", start_time: "09:30:00", end_time: "13:00:00", location: "Hall" };
  const connection = {
    async beginTransaction() { calls.push({ operation: "begin" }); },
    async commit() { calls.push({ operation: "commit" }); },
    async rollback() { calls.push({ operation: "rollback" }); },
    release() { calls.push({ operation: "release" }); },
    async query(sql) { calls.push({ sql }); return [[{ id: 1 }, { id: 2 }]]; },
    async execute(sql, values) {
      calls.push({ sql, values: Array.from(values) });
      if (sql.startsWith("SELECT id, title")) return [missing ? [] : [event]];
      if (sql.startsWith("INSERT INTO notifications") && failNotify) throw new Error("notification failure");
      if (sql.startsWith("INSERT INTO events")) return [{ insertId: 13 }];
      return [{ affectedRows: 1 }];
    },
  };
  const modules = {
    "node:crypto": { randomUUID: () => "12345678-1234-4234-8234-123456789012" },
    "next/cache": { revalidatePath() {} },
    "next/navigation": { redirect(value) { throw new Error(`redirect:${value}`); } },
    "@/lib/db": { pool: { async getConnection() { return connection; } } },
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
function form(values = {}) {
  const data = new FormData();
  for (const [key, value] of Object.entries({ title: "Clinic", event_type: "Health Program", event_date: "2026-12-22", start_time: "09:30", end_time: "13:00", confirmed: "yes", ...values })) data.set(key, value);
  return data;
}

test("event dates, time ordering and type are validated", () => {
  const base = { ...validation.emptyEventValues(), title: "Clinic", event_type: "Health Program", event_date: "2026-12-21" };
  assert.equal(Object.keys(validation.validateEvent(base, "2026-12-21")).length, 0);
  assert.ok(validation.validateEvent({ ...base, event_date: "2026-12-20" }, "2026-12-21").event_date);
  assert.ok(validation.validateEvent({ ...base, event_date: "2026-02-30" }, "2026-12-21").event_date);
  assert.ok(validation.validateEvent({ ...base, start_time: "10:00", end_time: "10:00" }, "2026-12-21").end_time);
  assert.ok(validation.validateEvent({ ...base, event_type: "Invalid" }, "2026-12-21").event_type);
});
test("create writes Laravel-compatible notifications and commits atomically", async () => {
  const { actions, calls } = actionsWith();
  await assert.rejects(actions.createEvent({}, form()), /redirect:\/schedule/);
  const notifications = calls.filter((entry) => entry.sql?.startsWith("INSERT INTO notifications"));
  assert.equal(notifications.length, 2);
  assert.equal(notifications[0].values[1], "App\\Notifications\\EventManagementNotification");
  assert.equal(notifications[0].values[2], "App\\Models\\User");
  const data = JSON.parse(notifications[0].values[4]);
  assert.equal(data.type, "schedule_event_created");
  assert.equal(data.event_date, "December 22, 2026");
  assert.equal(data.start_time, "9:30 AM");
  assert.equal(data.end_time, "1:00 PM");
  assert.equal(calls.at(-2).operation, "commit");
  assert.equal(calls.at(-1).operation, "release");
});
test("update resets reminder only when the date changes and notification failure rolls back", async () => {
  const { actions, calls } = actionsWith();
  await assert.rejects(actions.updateEvent(13, {}, form()), /redirect:\/schedule/);
  const update = calls.find((entry) => entry.sql?.startsWith("UPDATE events"));
  assert.match(update.sql, /IF\(event_date <> \?, 0, reminder_sent\)/);
  assert.equal(update.values[0], "2026-12-22");
  const failed = actionsWith({ failNotify: true });
  await assert.rejects(failed.actions.createEvent({}, form()), /notification failure/);
  assert.equal(failed.calls.at(-2).operation, "rollback");
  assert.equal(failed.calls.at(-1).operation, "release");
});
test("delete and create require explicit confirmation and a valid role", async () => {
  const { actions, calls } = actionsWith();
  await assert.rejects(actions.createEvent({}, form({ confirmed: "" })), /Confirm/);
  await assert.rejects(actions.deleteEvent(form({ id: "13", confirmed: "" })), /must be confirmed/);
  await assert.rejects(actions.deleteEvent(form({ id: "13" })), /redirect:\/schedule/);
  assert.equal(JSON.parse(calls.find((entry) => entry.sql?.startsWith("INSERT INTO notifications")).values[4]).type, "schedule_event_cancelled");
  assert.ok(calls.find((entry) => entry.sql?.startsWith("DELETE FROM events")));
  const denied = actionsWith({ session: { role: "Other" } });
  await assert.rejects(denied.actions.createEvent({}, form()));
  assert.equal(denied.calls.length, 0);
});
