"use client";

import { memo, useEffect, useMemo, useRef, useState } from "react";
import { entryCell, findRouteBetween, nearestRoadPath } from "@/lib/map/route";
import { HouseMarker, MapPin, RouteDot } from "./MapPin";
import HouseOwnerPanel from "./HouseOwnerPanel";
import { RotateHandle } from "./RotateHandle";
import HouseMembersPanel from "./HouseMembersPanel";
import { HouseTag } from "./HouseTag";
import MapSearchPanel from "./MapSearchPanel";
import type Konva from "konva";
import { Stage, Layer, Group, Line } from "react-konva";
import type { CatalogItem } from "@/lib/map/catalog";
import { GRID, bridgeEndCells, cellAt, iso, rectCorners, type BridgeAxis, type Pt } from "@/lib/map/geometry";
import { styleFor } from "@/lib/map/building-style";
import { Building, Cross, PoliceBadge, Ground, ROAD_STYLE, Tree, WallBlock, GateBlock, wallHeight, gradFor, isWallName, type Links } from "./IsoShapes";

type MapObj = {
  id: string;
  name: string;
  kind: CatalogItem["kind"];
  color: string;
  x: number;
  y: number;
  w: number;
  h: number;
  axis?: BridgeAxis;
  ownerId?: number;
  ownerName?: string;
};
type Box = { x: number; y: number; w: number; h: number };
type Tool = "place" | "select" | "erase" | "pan";
type History = { past: MapObj[][]; present: MapObj[]; future: MapObj[][] };
type Drag = { id: string; start: Pt; orig: Pt; snapshot: MapObj[]; moved: boolean };

const HEIGHT = 560;

function newId(): string {
  return Math.random().toString(36).slice(2) + Date.now().toString(36);
}

function overlaps(a: Box, b: Box): boolean {
  return a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
}

function conflicts(a: MapObj, b: MapObj): boolean {
  const bridgeOverRiver = (a.name === "Bridge" && b.name === "River") || (a.name === "River" && b.name === "Bridge");
  return !bridgeOverRiver && overlaps(a, b);
}

function download(href: string, name: string) {
  const a = document.createElement("a");
  a.href = href;
  a.download = name;
  a.click();
}

function isMapObj(value: unknown): value is MapObj {
  const o = value as MapObj;
  return !!o && typeof o.id === "string" && typeof o.name === "string" &&
    typeof o.x === "number" && typeof o.y === "number" && typeof o.w === "number" && typeof o.h === "number" &&
    (o.axis === undefined || o.axis === "x" || o.axis === "y");
}

type CellIndex = Map<string, MapObj[]>;

const cellKey = (x: number, y: number) => `${x},${y}`;

// Every grid cell -> the objects covering it, in list order. Built once per change.
function buildIndex(all: MapObj[]): CellIndex {
  const idx: CellIndex = new Map();
  for (const o of all) {
    for (let i = 0; i < o.w; i++) {
      for (let j = 0; j < o.h; j++) {
        const k = cellKey(o.x + i, o.y + j);
        const list = idx.get(k);
        if (list) list.push(o);
        else idx.set(k, [o]);
      }
    }
  }
  return idx;
}

function objectsAt(idx: CellIndex, c: Pt): MapObj[] {
  return idx.get(cellKey(c.x, c.y)) ?? [];
}

function groundAt(idx: CellIndex, c: Pt): MapObj | undefined {
  const hits = objectsAt(idx, c).filter((p) => p.kind === "ground");
  return hits.find((p) => p.name === "Bridge") ?? hits[0];
}

function isRoad(o?: MapObj): boolean {
  return !!o && Object.hasOwn(ROAD_STYLE, o.name);
}

function linksFor(o: MapObj, idx: CellIndex): Links {
  if (isWallName(o.name)) {
    const wallAt = (c: Pt) => objectsAt(idx, c).some((p) => isWallName(p.name));
    return {
      n: wallAt({ x: o.x, y: o.y - 1 }),
      s: wallAt({ x: o.x, y: o.y + o.h }),
      e: wallAt({ x: o.x + o.w, y: o.y }),
      w: wallAt({ x: o.x - 1, y: o.y }),
    };
  }
  const connected = (c: Pt, horiz: boolean) => {
    const neighbor = groundAt(idx, c);
    if (isRoad(neighbor)) return true;
    if (neighbor?.name !== "Bridge") return false;
    const bridgeHoriz = (neighbor.axis ?? "x") === "x";
    return bridgeHoriz === horiz;
  };
  const edge = (cells: Pt[], horiz: boolean) => cells.some((c) => connected(c, horiz));
  const span = (n: number) => Array.from({ length: n }, (_, i) => i);
  return {
    n: edge(span(o.w).map((i) => ({ x: o.x + i, y: o.y - 1 })), false),
    s: edge(span(o.w).map((i) => ({ x: o.x + i, y: o.y + o.h })), false),
    e: edge(span(o.h).map((j) => ({ x: o.x + o.w, y: o.y + j })), true),
    w: edge(span(o.h).map((j) => ({ x: o.x - 1, y: o.y + j })), true),
  };
}

const CROSS_NAMES = ["Church"];

function ObjectViewBase({ o, selected, links, index }: { o: MapObj; selected: boolean; links: Links; index: CellIndex }) {
  const center = iso(o.x + o.w / 2, o.y + o.h / 2);
  const style = styleFor(o.name);
  const bridgeRoads = o.name === "Bridge"
    ? bridgeEndCells(o, o.axis ?? "x").map((cell) => {
        const road = groundAt(index, cell);
        return road && isRoad(road) ? road.name : undefined;
      })
    : [];

  return (
    <Group>
      {o.kind === "tree" && <Tree center={center} color={o.color} size={o.w >= 2 ? 1.4 : 1} />}
      {o.kind === "building" && !isWallName(o.name) && <Building x={o.x} y={o.y} w={o.w} h={o.h} style={style} />}
      {o.name === "Metal Gate" && <GateBlock x={o.x} y={o.y} links={links} color={o.color} />}
      {isWallName(o.name) && o.name !== "Metal Gate" && <WallBlock x={o.x} y={o.y} links={links} color={o.color} height={wallHeight(o.name)} />}
      {o.name === "Police Station" && <PoliceBadge x={o.x} y={o.y} w={o.w} h={o.h} z={(style.floors || 1) * 7} />}
      {o.kind === "building" && CROSS_NAMES.includes(o.name) && <Cross x={o.x} y={o.y} w={o.w} h={o.h} z={(style.floors || 1) * 14 + 12} />}
      {o.kind === "ground" && <Ground name={o.name} x={o.x} y={o.y} w={o.w} h={o.h} color={o.color} links={links} axis={o.axis} bridgeRoads={bridgeRoads} />}
      {selected && <Line points={rectCorners(o.x, o.y, o.w, o.h)} closed stroke="#f59e0b" strokeWidth={2} />}
    </Group>
  );
}

// Only redraws when its own object, selection, or connections change.
const ObjectView = memo(ObjectViewBase);

// Builds a small tileable grass texture: a green base with short blades.
function makeGrass(): HTMLCanvasElement {
  const size = 128;
  const c = document.createElement("canvas");
  c.width = size;
  c.height = size;
  const g = c.getContext("2d");
  if (!g) return c;
  g.fillStyle = "#8cc152";
  g.fillRect(0, 0, size, size);
  let seed = 7;
  const rnd = () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
  for (let i = 0; i < 420; i++) {
    const x = rnd() * size, y = rnd() * size;
    const h = 3 + rnd() * 5, lean = (rnd() - 0.5) * 3;
    g.strokeStyle = rnd() > 0.5 ? "#6fa33a" : "#a6d46a";
    g.lineWidth = 1;
    g.beginPath();
    g.moveTo(x, y);
    g.lineTo(x + lean, y - h);
    g.stroke();
  }
  return c;
}

export default function BarangayMap({ picked }: { picked: CatalogItem | null }) {
  const boxRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<Konva.Stage | null>(null);
  const dragRef = useRef<Drag | null>(null);
  const [tipName, setTipName] = useState<string | null>(null);
  const tipRef = useRef<HTMLDivElement | null>(null);
  const [grassTexture] = useState(() => makeGrass());
  const paintRef = useRef<Pt | null>(null);
  const canPaint = (name: string) => name in ROAD_STYLE || name === "River" || isWallName(name);
  const [width, setWidth] = useState(720);
  const [tool, setTool] = useState<Tool>("place");
  useEffect(() => {
    if (picked) setTool("place");
    else setTool((t) => (t === "place" ? "select" : t));
  }, [picked]);
  const [scale, setScale] = useState(0.6);
  const [viewing, setViewing] = useState(true);
  const [searchOpen, setSearchOpen] = useState(false);
  // Residents House owner: clicking a house shows a plus circle; the plus opens the household picker
  const [activeHouseId, setActiveHouseId] = useState<string | null>(null);
  const [ownerPickerOpen, setOwnerPickerOpen] = useState(false);
  const [houseMenuOpen, setHouseMenuOpen] = useState(false);
  const [membersOpen, setMembersOpen] = useState(false);
  const [hoverHouseId, setHoverHouseId] = useState<string | null>(null);
  const tagHover = useRef(false);
  const [focusId, setFocusId] = useState<string | null>(null);
  const [searchPair, setSearchPair] = useState<{ from: string; to: string } | null>(null);
  // Done: hide the library and toolbar tools so the map fills the workspace. Edit map brings them back.
  const viewBtnRef = useRef<HTMLButtonElement | null>(null);
    const applyViewing = (next: boolean) => {
      setViewing(next);
      const btn = viewBtnRef.current;
      if (btn) {
        btn.closest(".map-workspace")?.classList.toggle("is-viewing", next);
        btn.parentElement?.querySelectorAll("button").forEach((b) => {
          if (b === btn || b.classList.contains("map-nav-toggle") || b.classList.contains("map-search-toggle")) return;
          b.style.display = next ? "none" : "";
        });
      }
      if (next) setTimeout(() => centerOnHall(0.35), 200);
    };
    const toggleView = () => applyViewing(!viewing);
  const [navHidden, setNavHidden] = useState(false);
  const toggleNav = () => {
    const next = !navHidden;
    setNavHidden(next);
    window.dispatchEvent(new CustomEvent("dash-nav-toggle", { detail: next }));
  };
  const [gridDims, setGridDims] = useState<{ w: number; h: number }>({ w: GRID, h: GRID });
  const [history, setHistory] = useState<History>({ past: [], present: [], future: [] });
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [message, setMessage] = useState("");
  const [loaded, setLoaded] = useState(false);
  const pendingSave = useRef<MapObj[] | null>(null);

  const saveLayout = (layout: MapObj[], keepalive = false) =>
    fetch("/api/barangay-map", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ layout: { grid: gridDims, objects: layout } }),
      keepalive,
    })
      .then((r) => {
        if (!r.ok) throw new Error("save failed");
      })
      .catch(() => setMessage("Save failed. Check your connection, then make another change."));

  useEffect(() => {
    let cancelled = false;
    fetch("/api/barangay-map", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error("load failed"))))
      .then((data) => {
        if (cancelled) return;
        if (Array.isArray(data.layout)) {
          setHistory({ past: [], present: data.layout, future: [] });
        } else if (data.layout && Array.isArray(data.layout.objects)) {
          setGridDims(typeof data.layout.grid === "number" ? { w: data.layout.grid, h: data.layout.grid } : data.layout.grid);
          setHistory({ past: [], present: data.layout.objects, future: [] });
        }
        setLoaded(true);
      })
      .catch(() => {
        if (!cancelled) setMessage("Could not load the saved map. Changes will not be saved until you reload.");
      });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!loaded) return;
    pendingSave.current = history.present;
    const t = setTimeout(() => {
      pendingSave.current = null;
      saveLayout(history.present);
    }, 300);
    return () => clearTimeout(t);
  }, [history.present, loaded]);

  useEffect(() => {
    return () => {
      if (pendingSave.current) saveLayout(pendingSave.current, true);
    };
  }, []);

  const objects = history.present;
  const cellIndex = useMemo(() => buildIndex(objects), [objects]);
  const linksById = useMemo(() => new Map(objects.map((o) => [o.id, linksFor(o, cellIndex)] as const)), [objects, cellIndex]);
  const selectedBridge = objects.find((o) => o.id === selectedId && o.name === "Bridge");
  const origin = { x: width / 2, y: 20 };

  useEffect(() => {
    const el = boxRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setWidth(Math.max(320, el.clientWidth)));
    ro.observe(el);
    setWidth(Math.max(320, el.clientWidth));
    return () => ro.disconnect();
  }, []);

  const commit = (next: MapObj[]) =>
    setHistory((h) => ({ past: [...h.past, h.present].slice(-100), present: next, future: [] }));

  const undo = () =>
    setHistory((h) =>
      h.past.length === 0
        ? h
        : { past: h.past.slice(0, -1), present: h.past[h.past.length - 1], future: [h.present, ...h.future] }
    );

  const redo = () =>
    setHistory((h) =>
      h.future.length === 0
        ? h
        : { past: [...h.past, h.present], present: h.future[0], future: h.future.slice(1) }
    );

  const removeSelected = () => {
    if (!selectedId) return;
    commit(objects.filter((o) => o.id !== selectedId));
    setSelectedId(null);
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement).tagName;
      if (tag === "INPUT" || tag === "TEXTAREA") return;
      const key = e.key.toLowerCase();
      if ((e.ctrlKey || e.metaKey) && key === "z" && !e.shiftKey) {
        e.preventDefault();
        undo();
      } else if ((e.ctrlKey || e.metaKey) && (key === "y" || (key === "z" && e.shiftKey))) {
        e.preventDefault();
        redo();
      } else if (key === "r" && selectedBridge) {
        e.preventDefault();
        changeBridge("rotate");
      } else if ((e.key === "Delete" || e.key === "Backspace") && selectedId) {
        e.preventDefault();
        removeSelected();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  const cellNow = (): Pt | null => {
    const p = stageRef.current?.getRelativePointerPosition();
    if (!p) return null;
    return cellAt(p.x - origin.x, p.y - origin.y);
  };

  const inGrid = (x: number, y: number, w: number, h: number) =>
    x >= 0 && y >= 0 && x + w <= gridDims.w && y + h <= gridDims.h;

  const changeBridge = (change: "rotate" | "shorten" | "lengthen") => {
    if (!selectedBridge) return;
    const axis = selectedBridge.axis ?? "x";
    const next = change === "rotate"
      ? { ...selectedBridge, w: selectedBridge.h, h: selectedBridge.w, axis: axis === "x" ? "y" as const : "x" as const }
      : { ...selectedBridge, w: selectedBridge.w + (axis === "x" ? (change === "lengthen" ? 1 : -1) : 0),
          h: selectedBridge.h + (axis === "y" ? (change === "lengthen" ? 1 : -1) : 0) };
    if (next.w < 1 || next.h < 1 || !inGrid(next.x, next.y, next.w, next.h)) {
      setMessage("The bridge must fit within the grid and be at least one cell long.");
      return;
    }
    if (objects.some((o) => o.id !== next.id && conflicts(o, next))) {
      setMessage("There is not enough free space to change the bridge.");
      return;
    }
    commit(objects.map((o) => o.id === next.id ? next : o));
    setMessage("");
  };

  const hitAt = (c: Pt) => {
    const hits = objectsAt(cellIndex, c);
    return hits.find((o) => o.name === "Bridge") ?? hits[0] ?? null;
  };

  const onDown = (_e?: unknown, forced?: Pt) => {
    if (tool === "pan") return;
    const c = forced ?? cellNow();
    if (!forced && tool === "place" && picked && canPaint(picked.name)) paintRef.current = c;
    if (!c) return;

    if (viewing) {
      const focusHit = hitAt(c);
      if (focusHit && focusHit.name !== "Residents House") {
        focusOn(focusHit);
        return;
      }
      const house = hitAt(c);
      if (house?.name === "Residents House") {
        setActiveHouseId(house.id);
        setFocusId(house.id);
        setOwnerPickerOpen(false);
        setHouseMenuOpen(false);
        setMembersOpen(false);
        // Zoom in and center on the clicked house
        const boxW = boxRef.current?.clientWidth || width;
        const hc = iso(house.x + house.w / 2, house.y + house.h / 2);
        const zoomIn = 1.2;
        setScale(zoomIn);
        stageRef.current?.position({ x: boxW / 2 - zoomIn * (hc.x + origin.x), y: HEIGHT / 2 - zoomIn * (hc.y + origin.y) });
        return;
      }
    }

    if (tool === "place") {

      const under = objectsAt(cellIndex, c)[0];

      if (under) {

        setSelectedId(under.id);
        focusOn(under);

        return;

      }
      if (!picked) {
        setMessage("Pick an object from the library first.");
        return;
      }
      const anchorX0 = c.x - Math.floor(picked.w / 2);
      let anchorY = c.y - Math.floor(picked.h / 2);
      if (picked.name === "Bridge") {
        const near = objects.find((o) => isRoad(o) && (o.x + o.w === anchorX0 || anchorX0 + picked.w === o.x) && o.y < anchorY + picked.h && anchorY < o.y + o.h);
        if (near) anchorY = near.y;
      }
      let w = gridDims.w;
      let h = gridDims.h;
      let dx = 0;
      let dy = 0;
      if (anchorX0 <= 0) { dx = 2; w += 2; }
      const anchorX = anchorX0 + dx;
      if (anchorX + picked.w >= w) w += 2;
      if (anchorY <= 0) { dy = 2; h += 2; }
      const ay = anchorY + dy;
      if (ay + picked.h >= h) h += 2;
      const next = dx || dy ? objects.map((o) => ({ ...o, x: o.x + dx, y: o.y + dy })) : objects;
      const box: Box = { x: anchorX, y: ay, w: picked.w, h: picked.h };
      const obj: MapObj = { id: newId(), name: picked.name, kind: picked.kind, color: picked.color, ...box };
      lastPlaced.current = obj.id;
      if (next.some((o) => conflicts(o, obj))) {
        setMessage("That spot is already taken.");
        return;
      }
      if (w !== gridDims.w || h !== gridDims.h) setGridDims({ w, h });
      commit([...next, obj]);
      setSelectedId(obj.id);
      setMessage("");
      return;
    }

    if (tool === "erase") {
      const hit = hitAt(c);
      if (hit) {
        commit(objects.filter((o) => o.id !== hit.id));
        setSelectedId(null);
      }
      return;
    }

    if (tool === "select") {
      const hit = hitAt(c);
      setSelectedId(hit?.id ?? null);
      if (hit) focusOn(hit);
      if (hit) {
        dragRef.current = { id: hit.id, start: c, orig: { x: hit.x, y: hit.y }, snapshot: objects, moved: false };
      }
    }
  };

  const onMove = (_e?: unknown) => {
    const paint = paintRef.current;
    if (paint && tool === "place") {
      const c = cellNow();
      if (c && (c.x !== paint.x || c.y !== paint.y)) { paintRef.current = c; onDown(undefined, c); }
      return;
    }
    const drag = dragRef.current;
    if (!drag) return;
    const c = cellNow();
    if (!c) return;
    const self = drag.snapshot.find((o) => o.id === drag.id);
    if (!self) return;
    const nx = drag.orig.x + (c.x - drag.start.x);
    const ny = drag.orig.y + (c.y - drag.start.y);
    if (!inGrid(nx, ny, self.w, self.h)) return;
    const moved = { ...self, x: nx, y: ny };
    if (drag.snapshot.some((o) => o.id !== drag.id && conflicts(o, moved))) return;
    drag.moved = true;
    setHistory((h) => ({
      ...h,
      present: h.present.map((o) => (o.id === drag.id ? { ...o, x: nx, y: ny } : o)),
    }));
  };

  const onUp = (_e?: unknown) => {
    paintRef.current = null;
    const drag = dragRef.current;
    dragRef.current = null;
    if (drag?.moved) {
      setHistory((h) => ({ past: [...h.past, drag.snapshot].slice(-100), present: h.present, future: [] }));
    }
  };

  const lastPlaced = useRef<string | null>(null);

  useEffect(() => {
    if (!selectedId || selectedId === lastPlaced.current) return;
    const stage = stageRef.current;
    const obj = objects.find((o) => o.id === selectedId);
    if (!stage || !obj) return;
    const p = iso(obj.x + obj.w / 2, obj.y + obj.h / 2);
    stage.position({
      x: stage.width() / 2 - (origin.x + p.x) * scale,
      y: stage.height() / 2 - (origin.y + p.y) * scale,
    });
    stage.batchDraw();
  }, [selectedId]); // focusSelected: center the view on the selected object

  const panRef = useRef<{
    x: number; y: number; px: number; py: number;
    moved: boolean; evt: Konva.KonvaEventObject<MouseEvent> | null; button: number;
  } | null>(null);

  const cellIsEmpty = (stage: Konva.Stage) => {
    const p = stage.getRelativePointerPosition();
    if (!p) return false;
    const cell = cellAt(p.x - origin.x, p.y - origin.y);
    return objectsAt(cellIndex, cell).length === 0;
  };

  const onDownWithPan = (e: Konva.KonvaEventObject<MouseEvent>) => {
    const stage = stageRef.current;
    if (stage && e.evt.button === 1) {
      e.evt.preventDefault();
      const pos = stage.getPointerPosition();
      if (pos) panRef.current = { x: stage.x(), y: stage.y(), px: pos.x, py: pos.y, moved: true, evt: null, button: 1 };
      return;
    }
    if (stage && e.evt.button === 0 && cellIsEmpty(stage) && !(tool === "place" && picked && canPaint(picked.name))) {
      setActiveHouseId(null);
      setHouseMenuOpen(false);
      setFocusId(null);
      const pos = stage.getPointerPosition();
      if (pos) panRef.current = { x: stage.x(), y: stage.y(), px: pos.x, py: pos.y, moved: false, evt: e, button: 0 };
      return;
    }
    onDown(e);
  };

  const onMoveWithPan = (e: Konva.KonvaEventObject<MouseEvent>) => {
    const hitCell = cellNow();
    const under = hitCell ? objectsAt(cellIndex, hitCell)[0] : undefined;
    if (tipRef.current) {
      tipRef.current.style.left = `${e.evt.clientX + 14}px`;
      tipRef.current.style.top = `${e.evt.clientY + 14}px`;
    }
    if (viewing) {
      if (under?.name === "Residents House") setHoverHouseId(under.id);
      else if (!tagHover.current) setHoverHouseId(null);
    } else if (hoverHouseId !== null) {
      setHoverHouseId(null);
    }
    const nextName = under ? under.name : null;
    if (nextName !== tipName) setTipName(nextName);
    const stage = stageRef.current;
    const start = panRef.current;
    if (stage && start) {
      const pos = stage.getPointerPosition();
      if (!pos) return;
      if (!start.moved && Math.hypot(pos.x - start.px, pos.y - start.py) > 4) start.moved = true;
      if (start.moved) {
        stage.position({ x: start.x + pos.x - start.px, y: start.y + pos.y - start.py });
        return;
      }
    }
    onMove(e);
  };

  const onUpWithPan = (e: Konva.KonvaEventObject<MouseEvent>) => {
    const start = panRef.current;
    if (start) {
      panRef.current = null;
      if (start.moved) return;
      if (start.evt) onDown(start.evt);
    }
    onUp(e);
  };

  const handleWheel = (e: Konva.KonvaEventObject<WheelEvent>) => {
    e.evt.preventDefault();
    const factor = e.evt.deltaY > 0 ? 1 / 1.1 : 1.1;
    const next = Math.min(2.5, Math.max(0.15, Number((scale * factor).toFixed(3))));
    const stage = stageRef.current;
    // With a house clicked, zoom while keeping that house in the middle of the view
    const focusObj = objects.find((o) => o.id === focusId) ?? activeHouse;
    if (stage && focusObj) {
      const boxW = boxRef.current?.clientWidth || width;
      const p = iso(focusObj.x + focusObj.w / 2, focusObj.y + focusObj.h / 2);
      const px = p.x + origin.x, py = p.y + origin.y;
      setScale(next);
      stage.position({ x: boxW / 2 - next * px, y: HEIGHT / 2 - next * py });
      return;
    }
    // Otherwise zoom around the mouse pointer so the map does not jump
    const pointer = stage ? stage.getPointerPosition() : null;
    if (stage && pointer) {
      const wx = (pointer.x - stage.x()) / scale;
      const wy = (pointer.y - stage.y()) / scale;
      setScale(next);
      stage.position({ x: pointer.x - wx * next, y: pointer.y - wy * next });
      return;
    }
    setScale(next);
  };

  const zoom = (factor: number) =>
    setScale((s) => Math.min(2.5, Math.max(0.15, Number((s * factor).toFixed(3)))));

  // Center the view on the Barangay Hall at the given zoom; if there is none, center the whole field
const centerOnHall = (zoom: number) => {
    const boxW = boxRef.current?.clientWidth || width;
    const hall = objects.find((o) => o.name === "Barangay Hall");
    const gx = hall ? hall.x + hall.w / 2 : gridDims.w / 2;
    const gy = hall ? hall.y + hall.h / 2 : gridDims.h / 2;
    const p = iso(gx, gy);
    const px = p.x + origin.x, py = p.y + origin.y;
    setScale(zoom);
    stageRef.current?.position({ x: boxW / 2 - zoom * px, y: HEIGHT / 2 - zoom * py });
  };
// Zoom in on one object and keep it in the middle of the view
const focusOn = (o: MapObj) => {
  setFocusId(o.id);
  const boxW = boxRef.current?.clientWidth || width;
  const hc = iso(o.x + o.w / 2, o.y + o.h / 2);
  const z = 1.2;
  setScale(z);
  stageRef.current?.position({ x: boxW / 2 - z * (hc.x + origin.x), y: HEIGHT / 2 - z * (hc.y + origin.y) });
};
const resetView = () => centerOnHall(0.8);
  // Searchable places: buildings by name, and houses by the household head who owns them
  const placeOptions = (() => {
    const seen = new Map<string, string>();
    for (const o of objects) {
      const isPlace = !isRoad(o) && o.name !== "Bridge" && o.name !== "River" && o.kind !== "tree" && !isWallName(o.name) && o.name !== "Residents House";
      if (isPlace && !seen.has(o.name)) seen.set(o.name, o.id);
    }
    const places = Array.from(seen, ([label, value]) => ({ label, value }));
    const owners = objects
      .filter((o) => o.name === "Residents House" && o.ownerName)
      .map((o) => ({ label: o.ownerName as string, value: o.id }));
    return [...places, ...owners].sort((a, b) => a.label.localeCompare(b.label));
  })();
  const runSearch = (fromId: string, toId: string) => {
    const a = objects.find((o) => o.id === fromId);
    const b = objects.find((o) => o.id === toId);
    if (!a || !b) return;
    setSearchPair({ from: fromId, to: toId });
    // Fit both places (whole objects) inside the visible map, clear of the search panel and buttons
    const SIDE = 320, TOP = 70, PAD = 40;
    const corners = (o: MapObj) => [
      { x: o.x, y: o.y }, { x: o.x + o.w, y: o.y }, { x: o.x + o.w, y: o.y + o.h }, { x: o.x, y: o.y + o.h },
    ];
    const pts = [a, b].flatMap(corners).map((c) => { const p = iso(c.x, c.y); return { x: p.x + origin.x, y: p.y + origin.y }; });
    const minX = Math.min(...pts.map((p) => p.x)), maxX = Math.max(...pts.map((p) => p.x));
    const minY = Math.min(...pts.map((p) => p.y)), maxY = Math.max(...pts.map((p) => p.y));
    const boxW = boxRef.current?.clientWidth || width;
    const usableW = Math.max(200, boxW - SIDE - PAD);
    const usableH = Math.max(160, HEIGHT - TOP - PAD);
    const zoom = Math.min(2.5, Math.max(0.3, Math.min(usableW / Math.max(1, maxX - minX), usableH / Math.max(1, maxY - minY), 2.5)));
    setScale(zoom);
    stageRef.current?.position({
      x: SIDE + (usableW - zoom * (maxX - minX)) / 2 - zoom * minX,
      y: TOP + (usableH - zoom * (maxY - minY)) / 2 - zoom * minY,
    });
  };
  const searchA = searchPair ? objects.find((o) => o.id === searchPair.from) : undefined;
  const searchB = searchPair ? objects.find((o) => o.id === searchPair.to) : undefined;
  const searchRoute = searchPair ? findRouteBetween(objects, searchPair.from, searchPair.to, (o) => isRoad(o) || o.name === "Bridge") : null;
  // Straight line from the center of a searched object to a nearby road cell.
  const linkPoints = (o: MapObj) => {
    const p = iso(o.x + o.w / 2, o.y + o.h / 2);
    const cells = nearestRoadPath(objects, o, (x) => isRoad(x) || x.name === "Bridge") ?? [];
    return [p.x, p.y, ...cells.flatMap((c) => { const q = iso(c.x + 0.5, c.y + 0.5); return [q.x, q.y]; })];
  };
  const searchWalk = (o: MapObj) => isRoad(o) || o.name === "Bridge";
  const entryA = searchA ? entryCell(objects, searchA, searchWalk) : null;
  const entryB = searchB ? entryCell(objects, searchB, searchWalk) : null;
  const pinA = searchA ? iso(searchA.x + searchA.w / 2, searchA.y + searchA.h / 2) : null;
  const pinB = searchB ? iso(searchB.x + searchB.w / 2, searchB.y + searchB.h / 2) : null;
  const activeHouse = objects.find((o) => o.id === activeHouseId && o.name === "Residents House");
  const takenOwnerIds = objects
    .filter((o) => o.name === "Residents House" && o.ownerId !== undefined && o.id !== activeHouse?.id)
    .map((o) => o.ownerId as number);
  // The house shown with a tag or plus: the clicked one, otherwise the hovered one
  const tagHouse = activeHouse ?? objects.find((o) => o.id === hoverHouseId && o.name === "Residents House");
  const ownerPt = tagHouse ? iso(tagHouse.x + tagHouse.w / 2, tagHouse.y + tagHouse.h / 2) : { x: 0, y: 0 };
  const searchInfo = searchPair
    ? (searchRoute ? String(searchRoute.path.length - 1) + " steps along the roads" : "No road route between these places")
    : null;
    useEffect(() => {
      applyViewing(true);
    }, []);
    useEffect(() => {
      if (loaded && viewing) setTimeout(() => centerOnHall(0.35), 50);
    }, [loaded]);

  const save = () => {
    const blob = new Blob([JSON.stringify({ version: 1, grid: gridDims, objects }, null, 2)], { type: "application/json" });
    download(URL.createObjectURL(blob), "barangay-map.json");
  };

  const load = async (file: File) => {
    try {
      const data = JSON.parse(await file.text());
      if (!Array.isArray(data.objects) || !data.objects.every(isMapObj)) throw new Error("invalid");
      commit(data.objects as MapObj[]);
      setSelectedId(null);
      setMessage("Map loaded.");
    } catch {
      setMessage("That file is not a valid map layout.");
    }
  };

  const exportPng = () => {
    const uri = stageRef.current?.toDataURL({ pixelRatio: 2 });
    if (uri) download(uri, "barangay-map.png");
  };

  const reset = () => {
    if (!window.confirm("Reset the map? All objects will be removed.")) return;
    commit([]);
    setSelectedId(null);
  };

  const gridLinesX = Array.from({ length: gridDims.w + 1 }, (_, i) => i);
  const gridLinesY = Array.from({ length: gridDims.h + 1 }, (_, i) => i);

  return (
    <div className="map-editor">
      <div className="map-toolbar">
        <button type="button" className={tool === "erase" ? "is-active" : ""} onClick={() => setTool("erase")}>Erase</button>
        <button type="button" onClick={undo} disabled={history.past.length === 0}>Undo</button>
        <button type="button" onClick={redo} disabled={history.future.length === 0}>Redo</button>
        <button type="button" onClick={resetView}>Reset view</button>
        <button type="button" onClick={exportPng}>Export PNG</button>
      </div>

      <div className="map-canvas-wrap" ref={boxRef}>
        <div className="map-floating">
          <button type="button" className="map-search-toggle map-reset-view" style={{ display: "flex", alignItems: "center", justifyContent: "center", padding: 0 }} onClick={resetView} title="Reset view" aria-label="Reset view">
            <svg viewBox="0 0 24 24" width="18" height="18" style={{ display: "block" }} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" />
            </svg>
          </button><button type="button" className="map-search-toggle" onClick={() => setSearchOpen((v) => !v)} aria-label="Search" title="Search" aria-pressed={searchOpen} style={{ marginLeft: "auto", display: "inline-flex", alignItems: "center", justifyContent: "center", width: 34 }}><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg></button><button type="button" className="map-nav-toggle" onClick={toggleNav} aria-pressed={navHidden} style={{ marginLeft: 6 }}>  {navHidden ? "SHOW" : "HIDE"}</button><button type="button" className="map-view-toggle" ref={viewBtnRef} onClick={toggleView} aria-pressed={viewing} style={{ marginLeft: 8 }}>{viewing ? "EDIT" : "DONE"}</button></div>
        <Stage
          onWheel={handleWheel}
          ref={stageRef}
          width={width}
          height={HEIGHT}
          scaleX={scale}
          scaleY={scale}
          draggable={tool === "pan"}
          onMouseDown={onDownWithPan}
          onMouseMove={onMoveWithPan}
          onMouseUp={onUpWithPan}
          onMouseLeave={(e) => { setTipName(null); onUpWithPan(e); }}
        >
          <Layer>
            <Group x={origin.x} y={origin.y}>
              <Line points={rectCorners(0, 0, gridDims.w, gridDims.h)} closed fill="rgba(0,0,0,0.3)" shadowColor="#000" shadowBlur={30} shadowOpacity={0.35} shadowOffset={{ x: 0, y: 14 }} listening={false} />
              <Line points={rectCorners(0, 0, gridDims.w, gridDims.h)} closed fill="#8cc152" fillPatternImage={grassTexture as unknown as HTMLImageElement} fillPatternRepeat="repeat" stroke="#4d7c2a" strokeWidth={2} listening={false} />
              {gridLinesX.map((i) => {
                const a = iso(i, 0);
                const b = iso(i, gridDims.h);
                return <Line key={`gx${i}`} points={[a.x, a.y, b.x, b.y]} stroke="rgba(255,255,255,0.14)" strokeWidth={0.5} listening={false} />;
              })}
              {gridLinesY.map((j) => {
                const a = iso(0, j);
                const b = iso(gridDims.w, j);
                return <Line key={`gy${j}`} points={[a.x, a.y, b.x, b.y]} stroke="rgba(255,255,255,0.14)" strokeWidth={0.5} listening={false} />;
              })}
              {[...objects].sort((p, q) => Number(p.name === "Bridge") - Number(q.name === "Bridge")).map((o) => (
                <ObjectView key={o.id} o={o} selected={o.id === selectedId} links={linksById.get(o.id) ?? linksFor(o, cellIndex)} index={cellIndex} />
              ))}
            </Group>
          </Layer>
          <Layer>
            <Group x={origin.x} y={origin.y}>
{selectedBridge && <RotateHandle x={iso(selectedBridge.x + selectedBridge.w / 2, selectedBridge.y + selectedBridge.h / 2).x} y={iso(selectedBridge.x + selectedBridge.w / 2, selectedBridge.y + selectedBridge.h / 2).y} scale={scale} onRotate={() => changeBridge("rotate")} />}
            {searchA && <Line points={rectCorners(searchA.x, searchA.y, searchA.w, searchA.h)} closed stroke="#f97316" strokeWidth={3} listening={false} />}
            {searchB && <Line points={rectCorners(searchB.x, searchB.y, searchB.w, searchB.h)} closed stroke="#f97316" strokeWidth={3} listening={false} />}
            {searchRoute && searchRoute.path.length > 1 && <Line points={searchRoute.path.flatMap((c) => { const p = iso(c.x + 0.5, c.y + 0.5); return [p.x, p.y]; })} stroke="#dc2626" strokeWidth={7} lineCap="butt" lineJoin="round" listening={false} />}
            {searchPair && !searchRoute && searchA && <Line points={linkPoints(searchA)} stroke="#dc2626" strokeWidth={7} lineCap="butt" listening={false} />}
            {searchPair && !searchRoute && searchB && <Line points={linkPoints(searchB)} stroke="#dc2626" strokeWidth={7} lineCap="butt" listening={false} />}
            {searchA && entryA && <RouteDot x={iso(entryA.x + 0.5, entryA.y + 0.5).x} y={iso(entryA.x + 0.5, entryA.y + 0.5).y} />}
            {pinA && <MapPin x={pinA.x} y={pinA.y} label="FROM" />}
            {searchB && entryB && <RouteDot x={iso(entryB.x + 0.5, entryB.y + 0.5).x} y={iso(entryB.x + 0.5, entryB.y + 0.5).y} />}
            {pinB && <MapPin x={pinB.x} y={pinB.y} label="TO" />}
            {tagHouse && !tagHouse.ownerId && <HouseMarker x={ownerPt.x} y={ownerPt.y} onEnter={() => { tagHover.current = true; }} onLeave={() => { tagHover.current = false; setHoverHouseId(null); }} onOpen={() => { setActiveHouseId(tagHouse.id); setOwnerPickerOpen(true); }} />}
            {tagHouse && tagHouse.ownerId !== undefined && <HouseTag x={ownerPt.x} y={ownerPt.y} scale={scale} name={tagHouse.ownerName ?? "Household"} menuOpen={houseMenuOpen} onEnter={() => { tagHover.current = true; }} onLeave={() => { tagHover.current = false; setHoverHouseId(null); }} onDots={() => { setActiveHouseId(tagHouse.id); setHouseMenuOpen((v) => !v); }} onChange={() => { setActiveHouseId(tagHouse.id); setHouseMenuOpen(false); setOwnerPickerOpen(true); }} onView={() => { setActiveHouseId(tagHouse.id); setHouseMenuOpen(false); setMembersOpen(true); }} />}
            </Group>
          </Layer>
        </Stage>
      </div>

      {ownerPickerOpen && activeHouse && (
        <HouseOwnerPanel
          takenIds={takenOwnerIds}
          currentOwnerId={activeHouse.ownerId}
          currentOwnerName={activeHouse.ownerName}
          onSelect={(h) => {
            commit(objects.map((o) => (o.id === activeHouse.id ? { ...o, ownerId: h.id, ownerName: h.household_head_name } : o)));
            setOwnerPickerOpen(false);
          }}
          onClear={() => {
            commit(objects.map((o) => (o.id === activeHouse.id ? { ...o, ownerId: undefined, ownerName: undefined } : o)));
            setOwnerPickerOpen(false);
          }}
          onClose={() => setOwnerPickerOpen(false)}
        />
      )}
      {membersOpen && activeHouse && activeHouse.ownerId !== undefined && (
        <HouseMembersPanel householdId={activeHouse.ownerId} onClose={() => setMembersOpen(false)} />
      )}
      {searchOpen && (
        <MapSearchPanel
          options={placeOptions}
          info={searchInfo}
          onSearch={runSearch}
          onClear={() => setSearchPair(null)}
          onClose={() => setSearchOpen(false)}
        />
      )}
      {tipName && (
        <div ref={tipRef} style={{ position: "fixed", pointerEvents: "none", zIndex: 80, background: "rgba(15,23,42,0.92)", color: "#fff", padding: "4px 8px", borderRadius: 6, fontSize: 12, whiteSpace: "nowrap" }}>
          {tipName}
        </div>
      )}
      <p className="map-message">
        {message || `${objects.length} object${objects.length === 1 ? "" : "s"} on the map${picked ? ` · Placing: ${picked.name}` : ""}`}
      </p>
    </div>
  );
}
