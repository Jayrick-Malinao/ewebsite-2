import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import vm from "node:vm";
import ts from "typescript";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const source = fs.readFileSync(path.join(root, "src", "components", "dashboard", "DashboardShell.tsx"), "utf8");
const compiled = ts.transpileModule(source, {
  compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX, esModuleInterop: true },
}).outputText;

function setup(storage, nav, open = false) {
  const effects = [];
  let stateIndex = 0;
  let refIndex = 0;
  const jsx = (type, props) => ({ type, props });
  const react = {
    useEffect: (effect) => effects.push(effect),
    useRef: () => ({ current: refIndex++ === 0 ? nav : null }),
    useState: () => [stateIndex++ === 0 && open ? "/reports" : null, () => {}],
  };
  const exports = {};
  const window = { addEventListener() {}, removeEventListener() {} };
  vm.runInNewContext(compiled, {
    exports,
    require: (name) => {
      if (name.endsWith(".css")) return {};
      if (name === "react") return react;
      if (name === "react/jsx-runtime") return { jsx, jsxs: jsx };
      if (name === "next/link" || name === "next/image") return () => {};
      if (name === "next/navigation") return { usePathname: () => "/reports", useRouter: () => ({}) };
      if (name === "@/lib/roles") return { ROLE_HOME: { "System Administrator": "/admin/dashboard" } };
      if (name === "@/lib/dashboard-nav") return {
        ICON_PATHS: {},
        navForRole: () => [{ title: "Management", items: [{ label: "Reports", href: "/reports", icon: "report", available: true }] }],
      };
      throw new Error(`Unexpected dependency: ${name}`);
    },
    sessionStorage: storage,
    window,
    console,
  });
  const tree = exports.default({ role: "System Administrator", name: "Demo", children: null });
  return { tree, effects };
}

function find(node, predicate) {
  if (!node || typeof node !== "object") return undefined;
  if (Array.isArray(node)) {
    for (const child of node) {
      const result = find(child, predicate);
      if (result) return result;
    }
    return undefined;
  }
  if (predicate(node)) return node;
  const children = node.props?.children;
  for (const child of Array.isArray(children) ? children : [children]) {
    const result = find(child, predicate);
    if (result) return result;
  }
}

function createNav() {
  const listeners = new Map();
  return {
    scrollTop: 0,
    addEventListener: (name, callback) => listeners.set(name, callback),
    removeEventListener: (name) => listeners.delete(name),
    querySelector: () => null,
    querySelectorAll: () => [],
    getBoundingClientRect: () => ({ top: 0, bottom: 200 }),
    scroll: () => listeners.get("scroll")(),
  };
}

test("sidebar scroll survives navigation and an older shell's cleanup", () => {
  const values = new Map();
  const storage = { getItem: (key) => values.get(key) ?? null, setItem: (key, value) => values.set(key, value) };
  const firstNav = createNav();
  const first = setup(storage, firstNav);
  const cleanup = first.effects[0]();
  firstNav.scrollTop = 180;
  firstNav.scroll();
  firstNav.scrollTop = 230;
  find(first.tree, (node) => node.props?.href === "/reports").props.onClick();

  const secondNav = createNav();
  const second = setup(storage, secondNav);
  second.effects[0]();
  assert.equal(secondNav.scrollTop, 230);
  secondNav.scrollTop = 250;
  secondNav.scroll();
  cleanup();
  assert.equal(values.get("dashboardSidebarScroll:System Administrator"), "250");
});

test("opening a scrolled mobile sidebar focuses its visible active link without moving it", () => {
  const storage = { getItem: () => null, setItem() {} };
  const nav = createNav();
  nav.scrollTop = 250;
  let focused = "";
  const item = (name, top, active) => ({
    getBoundingClientRect: () => ({ top, bottom: top + 30 }),
    getAttribute: () => active ? "page" : null,
    focus: (options) => { focused = name; if (!options?.preventScroll) nav.scrollTop = 0; },
  });
  nav.querySelectorAll = () => [item("offscreen", -50, false), item("Reports", 120, true)];
  const { tree } = setup(storage, nav, true);
  const sidebar = find(tree, (node) => node.type === "aside");
  const target = {};
  sidebar.props.onTransitionEnd({ target, currentTarget: target, propertyName: "transform" });
  assert.equal(focused, "Reports");
  assert.equal(nav.scrollTop, 250);
});
