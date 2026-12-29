import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import vm from "node:vm";
import ts from "typescript";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const source = fs.readFileSync(path.join(root, "src", "features", "notifications", "actions.ts"), "utf8");
const compiled = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS } }).outputText;
const morphType = "App\\Models\\User";
const notificationId = "58ee56e1-faa1-4ab9-95da-8a09e3301f69";

function actionsWith({ session, affectedRows = 1, existing = [] }) {
  const calls = [];
  const exports = {};
  const pool = {
    execute: async (sql, values) => {
      calls.push({ kind: "execute", sql, values: Array.from(values) });
      return [{ affectedRows }];
    },
    query: async (sql, values) => {
      calls.push({ kind: "query", sql, values: Array.from(values) });
      return [existing];
    },
  };
  const modules = {
    "next/cache": { revalidatePath() {} },
    "next/navigation": { redirect(url) { throw new Error(`redirect:${url}`); } },
    "@/lib/db": { pool },
    "@/lib/roles": { homeForRole: () => "/login" },
    "@/lib/session": { getSession: async () => session },
    "./queries": { USER_MORPH_TYPE: morphType },
  };
  vm.runInNewContext(compiled, { exports, require: (name) => {
    if (!(name in modules)) throw new Error(`Unexpected import: ${name}`);
    return modules[name];
  } });
  return { actions: exports, calls };
}

function form(id, page = "1") {
  const data = new FormData();
  if (id !== undefined) data.set("id", id);
  data.set("page", page);
  return data;
}

test("single read is scoped to the signed-in user and preserves the page", async () => {
  const { actions, calls } = actionsWith({ session: { userId: 7, role: "Health Worker" } });
  await assert.rejects(actions.markNotificationRead(form(notificationId, "2")), /redirect:\/notifications\?page=2/);
  assert.equal(calls.length, 1);
  assert.match(calls[0].sql, /id = \?.*notifiable_type = \?.*notifiable_id = \?.*read_at IS NULL/s);
  assert.deepEqual(calls[0].values, [notificationId, morphType, 7]);
});

test("another user's notification cannot be marked read", async () => {
  const { actions, calls } = actionsWith({ session: { userId: 7, role: "Official" }, affectedRows: 0 });
  await assert.rejects(actions.markNotificationRead(form(notificationId)), /Notification not found/);
  assert.equal(calls.length, 2);
  assert.deepEqual(calls[1].values, [notificationId, morphType, 7]);
});

test("already-read owned notifications are accepted", async () => {
  const { actions } = actionsWith({ session: { userId: 7, role: "Official" }, affectedRows: 0, existing: [{ id: notificationId }] });
  await assert.rejects(actions.markNotificationRead(form(notificationId)), /redirect:\/notifications/);
});

test("mark all targets only the current user's unread notifications", async () => {
  const { actions, calls } = actionsWith({ session: { userId: 8, role: "System Administrator" } });
  await assert.rejects(actions.markAllNotificationsRead(form()), /redirect:\/notifications/);
  assert.match(calls[0].sql, /notifiable_type = \?.*notifiable_id = \?.*read_at IS NULL/s);
  assert.deepEqual(calls[0].values, [morphType, 8]);
});

test("unauthenticated requests and invalid identifiers do not write", async () => {
  const anonymous = actionsWith({ session: null });
  await assert.rejects(anonymous.actions.markAllNotificationsRead(form()), /redirect:\/login/);
  assert.equal(anonymous.calls.length, 0);
  const signedIn = actionsWith({ session: { userId: 7, role: "Official" } });
  await assert.rejects(signedIn.actions.markNotificationRead(form("invalid")), /Invalid notification identifier/);
  assert.equal(signedIn.calls.length, 0);
});

test("bell read action returns to a safe local page and rejects external destinations", async () => {
  const signedIn = actionsWith({ session: { userId: 7, role: "Official" } });
  const safe = form(notificationId);
  safe.set("return_to", "/residents?search=Jane&page=2");
  await assert.rejects(signedIn.actions.markNotificationRead(safe), /redirect:\/residents\?search=Jane&page=2/);
  assert.equal(signedIn.calls.length, 1);
  const invalid = form(notificationId);
  invalid.set("return_to", "//example.invalid");
  await assert.rejects(signedIn.actions.markNotificationRead(invalid), /Invalid notification return path/);
  await assert.rejects(signedIn.actions.markAllNotificationsRead(invalid), /Invalid notification return path/);
  assert.equal(signedIn.calls.length, 1);
});
