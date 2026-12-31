export const HALF_W = 24;
export const HALF_H = 12;
export const GRID = 30;
export const ROAD_INSET = 0.2;
export const ROAD_WIDTH = 1 - 2 * ROAD_INSET;

export type Pt = { x: number; y: number };
export type GridBox = { x: number; y: number; w: number; h: number };
export type BridgeAxis = "x" | "y";

export function bridgeEndCells(box: GridBox, axis: BridgeAxis): [Pt, Pt] {
  return axis === "x"
    ? [{ x: box.x - 1, y: box.y }, { x: box.x + box.w, y: box.y }]
    : [{ x: box.x, y: box.y - 1 }, { x: box.x, y: box.y + box.h }];
}

export function bridgeDeckBounds(box: GridBox, axis: BridgeAxis, start = 0, end = 1): GridBox {
  return axis === "x"
    ? { x: box.x + box.w * start, y: box.y, w: box.w * (end - start), h: box.h }
    : { x: box.x, y: box.y + box.h * start, w: box.w, h: box.h * (end - start) };
}

export function iso(x: number, y: number): Pt {
  return { x: (x - y) * HALF_W, y: (x + y) * HALF_H };
}

// Convert a screen point (relative to the grid origin) to a grid cell.
export function cellAt(sx: number, sy: number): Pt {
  const u = sx / HALF_W;
  const v = sy / HALF_H;
  return { x: Math.floor((u + v) / 2), y: Math.floor((v - u) / 2) };
}

export function rectCorners(x: number, y: number, w: number, h: number): number[] {
  return [iso(x, y), iso(x + w, y), iso(x + w, y + h), iso(x, y + h)].flatMap((p) => [p.x, p.y]);
}

export const FLOOR_H = 14;
export const ROOF_H = 12;
