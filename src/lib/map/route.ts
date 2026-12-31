// Route search on the road grid. Walkable cells are roads and bridges.
export type Cell = { x: number; y: number };
type Box = { id: string; x: number; y: number; w: number; h: number };

const key = (x: number, y: number) => `${x},${y}`;

function walkableCells<T extends Box>(objects: T[], walkable: (o: T) => boolean): Map<string, Cell> {
  const cells = new Map<string, Cell>();
  for (const o of objects) {
    if (!walkable(o)) continue;
    for (let i = 0; i < o.w; i++) {
      for (let j = 0; j < o.h; j++) {
        cells.set(key(o.x + i, o.y + j), { x: o.x + i, y: o.y + j });
      }
    }
  }
  return cells;
}

// Walkable cells touching the object. If none touch, the walkable cell nearest its center.
function endpoints<T extends Box>(o: T, walk: Map<string, Cell>): Cell[] {
  const touching = new Map<string, Cell>();
  for (let i = 0; i < o.w; i++) {
    for (let j = 0; j < o.h; j++) {
      const neighbors = [
        { x: o.x + i, y: o.y + j - 1 },
        { x: o.x + i, y: o.y + j + 1 },
        { x: o.x + i - 1, y: o.y + j },
        { x: o.x + i + 1, y: o.y + j },
      ];
      for (const n of neighbors) {
        if (walk.has(key(n.x, n.y))) touching.set(key(n.x, n.y), n);
      }
    }
  }
  if (touching.size > 0) return Array.from(touching.values());
  const cx = o.x + o.w / 2;
  const cy = o.y + o.h / 2;
  let best: Cell | null = null;
  let bestD = Infinity;
  for (const c of walk.values()) {
    const d = Math.abs(c.x + 0.5 - cx) + Math.abs(c.y + 0.5 - cy);
    if (d < bestD) {
      bestD = d;
      best = c;
    }
  }
  return best ? [best] : [];
}

// Shortest walk on the road grid between two objects, found by their IDs.
export function findRouteBetween<T extends Box>(
  objects: T[],
  fromId: string,
  toId: string,
  walkable: (o: T) => boolean
): { path: Cell[] } | null {
  const from = objects.find((o) => o.id === fromId);
  const to = objects.find((o) => o.id === toId);
  if (!from || !to) return null;
  const walk = walkableCells(objects, walkable);
  const starts = endpoints(from, walk);
  const goals = new Set(endpoints(to, walk).map((c) => key(c.x, c.y)));
  if (starts.length === 0 || goals.size === 0) return null;

  const prev = new Map<string, string | null>();
  const queue: Cell[] = [];
  for (const s of starts) {
    const k = key(s.x, s.y);
    if (!prev.has(k)) {
      prev.set(k, null);
      queue.push(s);
    }
  }
  let found: string | null = null;
  for (let qi = 0; qi < queue.length; qi++) {
    const cur = queue[qi];
    const ck = key(cur.x, cur.y);
    if (goals.has(ck)) {
      found = ck;
      break;
    }
    const next = [
      { x: cur.x + 1, y: cur.y },
      { x: cur.x - 1, y: cur.y },
      { x: cur.x, y: cur.y + 1 },
      { x: cur.x, y: cur.y - 1 },
    ];
    for (const n of next) {
      const nk = key(n.x, n.y);
      if (!walk.has(nk) || prev.has(nk)) continue;
      prev.set(nk, ck);
      queue.push(n);
    }
  }
  if (!found) return null;

  const path: Cell[] = [];
  for (let k: string | null = found; k !== null; k = prev.get(k) ?? null) {
    const [x, y] = k.split(",").map(Number);
    path.unshift({ x, y });
  }
  return { path };
}

// Kept for older callers: looks up the first object with each name.
export function findRoute<T extends Box & { name: string }>(
  objects: T[],
  fromName: string,
  toName: string,
  walkable: (o: T) => boolean
): { path: Cell[] } | null {
  const from = objects.find((o) => o.name === fromName);
  const to = objects.find((o) => o.name === toName);
  if (!from || !to) return null;
  return findRouteBetween(objects, from.id, to.id, walkable);
}

// Nearest entry cell on the road for one object.
export function entryCell<T extends Box>(objects: T[], o: T, walkable: (o: T) => boolean): Cell | null {
  return endpoints(o, walkableCells(objects, walkable))[0] ?? null;
}

export function nearestRoadPath<T extends { x: number; y: number; w: number; h: number }>(
  objects: T[],
  target: T,
  walkable: (o: T) => boolean,
): { x: number; y: number }[] | null {
  const key = (x: number, y: number) => x + "," + y;
  const occupied = new Set<string>();
  const roads = new Set<string>();
  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
  for (const o of objects) {
    minX = Math.min(minX, o.x); minY = Math.min(minY, o.y);
    maxX = Math.max(maxX, o.x + o.w - 1); maxY = Math.max(maxY, o.y + o.h - 1);
    if (o === target) continue;
    const isWalk = walkable(o);
    for (let i = 0; i < o.w; i++) {
      for (let j = 0; j < o.h; j++) {
        const k = key(o.x + i, o.y + j);
        if (isWalk) roads.add(k); else occupied.add(k);
      }
    }
  }
  if (roads.size === 0) return null;

  const prev = new Map<string, string | null>();
  const queue: { x: number; y: number }[] = [];
  for (let i = -1; i <= target.w; i++) {
    for (let j = -1; j <= target.h; j++) {
      const inside = i >= 0 && i < target.w && j >= 0 && j < target.h;
      if (inside) continue;
      const x = target.x + i, y = target.y + j;
      const k = key(x, y);
      if (occupied.has(k) || prev.has(k)) continue;
      prev.set(k, null);
      queue.push({ x, y });
    }
  }

  const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  let goal: string | null = null;
  for (let head = 0; head < queue.length; head++) {
    const cur = queue[head];
    const ck = key(cur.x, cur.y);
    if (roads.has(ck)) { goal = ck; break; }
    for (const [dx, dy] of dirs) {
      const nx = cur.x + dx, ny = cur.y + dy;
      if (nx < minX - 1 || nx > maxX + 1 || ny < minY - 1 || ny > maxY + 1) continue;
      const nk = key(nx, ny);
      if (prev.has(nk) || occupied.has(nk)) continue;
      prev.set(nk, ck);
      queue.push({ x: nx, y: ny });
    }
  }
  if (!goal) return null;

  const path: { x: number; y: number }[] = [];
  let k: string | null | undefined = goal;
  while (k) {
    const [x, y] = k.split(",").map(Number);
    path.unshift({ x, y });
    k = prev.get(k);
  }
  return path;
}
