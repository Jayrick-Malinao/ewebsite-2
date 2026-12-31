"use client";

import { Group, Layer, Stage } from "react-konva";
import { Building, Cross, PoliceBadge, Ground, Tree, WallBlock, GateBlock, wallHeight, isWallName } from "./IsoShapes";
import { styleFor } from "@/lib/map/building-style";
import { FLOOR_H, HALF_H, HALF_W, ROOF_H, iso } from "@/lib/map/geometry";
import type { CatalogItem } from "@/lib/map/catalog";

const W = 120;
const H = 72;

// Draws one library object with the same shapes the map uses, scaled to fit the thumbnail.
export default function MapThumb({ item }: { item: CatalogItem }) {
  const style = styleFor(item.name);
  const { w, h } = item;

  const left = -h * HALF_W;
  const right = w * HALF_W;
  const bottom = (w + h) * HALF_H;
  const top =
    item.kind === "building"
      ? -(Math.max(0.6, style.floors) * FLOOR_H + ROOF_H + 14)
      : item.kind === "tree"
        ? -46
        : -2;

  const bw = right - left + 8;
  const bh = bottom - top + 8;
  const scale = Math.min((W - 6) / bw, (H - 6) / bh);
  const ox = W / 2 - ((left + right) / 2) * scale;
  const oy = H / 2 - ((top + bottom) / 2) * scale;
  const center = iso(w / 2, h / 2);

  return (
    <Stage width={W} height={H} listening={false}>
      <Layer>
        <Group x={ox} y={oy} scaleX={scale} scaleY={scale}>
          {item.kind === "tree" && <Tree center={center} color={item.color} size={w >= 2 ? 1.4 : 1} />}
          {item.kind === "building" && !isWallName(item.name) && <Building x={0} y={0} w={w} h={h} style={style} />}
          {item.name === "Metal Gate" && <GateBlock x={0} y={0} links={{ n: false, e: true, s: false, w: true }} color={item.color} />}
          {isWallName(item.name) && item.name !== "Metal Gate" && <WallBlock x={0} y={0} links={{ n: false, e: true, s: false, w: true }} color={item.color} height={wallHeight(item.name)} />}
          {item.name === "Police Station" && <PoliceBadge x={0} y={0} w={w} h={h} z={(style.floors || 1) * 7} />}
          {item.kind === "building" && item.name === "Church" && <Cross x={0} y={0} w={w} h={h} z={(style.floors || 1) * FLOOR_H + 14} />}
          {item.kind === "ground" && <Ground name={item.name} x={0} y={0} w={w} h={h} color={item.color} links={{ n: false, e: true, s: false, w: true }} />}
        </Group>
      </Layer>
    </Stage>
  );
}
