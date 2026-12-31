import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import vm from "node:vm";
import ts from "typescript";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const source = fs.readFileSync(path.join(root, "src", "components", "ui", "Toast.tsx"), "utf8");
const compiled = ts.transpileModule(source, {
  compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX },
}).outputText;

function setup() {
  const effects = [];
  const timers = new Map();
  const react = {
    Children: { count: (children) => children == null ? 0 : Array.isArray(children) ? children.length : 1 },
    useEffect: (effect) => effects.push(effect),
    useRef: (value) => ({ current: value }),
  };
  const jsx = (type, props) => ({ type, props });
  const exports = {};
  const window = {
    setTimeout: (callback, delay) => { timers.set(1, { callback, delay }); return 1; },
    clearTimeout: (id) => timers.delete(id),
  };
  vm.runInNewContext(compiled, {
    exports,
    require: (name) => {
      if (name === "react") return react;
      if (name === "react/jsx-runtime") return { jsx, jsxs: jsx, Fragment: "fragment" };
      throw new Error(`Unexpected dependency: ${name}`);
    },
    window,
  });
  return { ...exports, effects, timers };
}

test("toast dismisses after six seconds and cancels its timer on unmount", () => {
  const { Toast, effects, timers } = setup();
  let dismissed = 0;
  const rendered = Toast({ tone: "error", message: "Please review the form.", onDismiss: () => dismissed++ });
  const cleanup = effects.map((effect) => effect());
  assert.equal(rendered.props.role, "alert");
  assert.equal(timers.get(1).delay, 6000);
  timers.get(1).callback();
  assert.equal(dismissed, 1);
  cleanup.at(-1)();
  assert.equal(timers.size, 0);
});

test("toast close button dismisses and an empty viewport has no backdrop", () => {
  const { Toast, ToastViewport } = setup();
  let dismissed = 0;
  const rendered = Toast({ tone: "success", message: "Saved.", onDismiss: () => dismissed++ });
  assert.equal(rendered.props.role, "status");
  const button = rendered.props.children[1];
  assert.equal(button.props["aria-label"], "Dismiss notification");
  button.props.onClick();
  assert.equal(dismissed, 1);
  assert.equal(ToastViewport({ children: [] }), null);
});
