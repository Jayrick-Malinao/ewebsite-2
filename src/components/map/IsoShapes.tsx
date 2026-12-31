import type { ReactNode } from "react";
import { Ellipse, Group, Line } from "react-konva";
import { FLOOR_H, ROAD_INSET, ROAD_WIDTH, ROOF_H, bridgeDeckBounds, iso, type BridgeAxis, type Pt } from "@/lib/map/geometry";
import type { BuildingStyle } from "@/lib/map/building-style";

const PLINTH = 4;
const EAVE_H = 3;
const INSET = 0.06;

const flat = (pts: Pt[]): number[] => pts.flatMap((p) => [p.x, p.y]);
const up = (p: Pt, z: number): Pt => ({ x: p.x, y: p.y - z });
const lerp = (a: Pt, b: Pt, t: number): Pt => ({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t });
const rect = (x: number, y: number, w: number, h: number): Pt[] =>
  [iso(x, y), iso(x + w, y), iso(x + w, y + h), iso(x, y + h)];
const inset = (x: number, y: number, w: number, h: number, e: number): Pt[] =>
  rect(x + e, y + e, w - 2 * e, h - 2 * e);

// amt > 0 lightens, amt < 0 darkens
export function shade(hex: string, amt: number): string {
  const n = parseInt(hex.replace("#", ""), 16);
  const ch = (c: number) => Math.max(0, Math.min(255, Math.round(amt >= 0 ? c + (255 - c) * amt : c * (1 + amt))));
  return `rgb(${ch((n >> 16) & 255)}, ${ch((n >> 8) & 255)}, ${ch(n & 255)})`;
}

// Vertical gradient across a flat list of points [x0, y0, x1, y1, ...]
export function gradFor(flatPts: number[], top: string, bottom: string) {
  const ys = flatPts.filter((_, i) => i % 2 === 1);
  return {
    fillLinearGradientStartPoint: { x: 0, y: Math.min(...ys) },
    fillLinearGradientEndPoint: { x: 0, y: Math.max(...ys) },
    fillLinearGradientColorStops: [0, top, 1, bottom],
  };
}

function Poly({
  pts,
  fill,
  stroke = "rgba(0,0,0,0.15)",
  width = 0.6,
  grad,
}: {
  pts: Pt[];
  fill: string;
  stroke?: string;
  width?: number;
  grad?: [string, string];
}) {
  const g = grad ? gradFor(flat(pts), grad[0], grad[1]) : {};
  return <Line points={flat(pts)} closed fill={fill} stroke={stroke} strokeWidth={width} lineJoin="round" {...g} />;
}

// A solid block with a front-left face, front-right face and top
function Block({ pts, z0, z1, left, right, top, hideLeft = false, hideRight = false }: {
  pts: Pt[]; z0: number; z1: number; left: string; right: string; top: string; hideLeft?: boolean; hideRight?: boolean;
}) {
  const [A, B, C, D] = pts;
  const lo = (p: Pt) => up(p, z0);
  const hi = (p: Pt) => up(p, z1);
  return (
    <Group>
      {!hideLeft && <Poly pts={[lo(D), lo(C), hi(C), hi(D)]} fill={left} />}
      {!hideRight && <Poly pts={[lo(C), lo(B), hi(B), hi(C)]} fill={right} />}
      <Poly pts={[hi(A), hi(B), hi(C), hi(D)]} fill={top} />
    </Group>
  );
}

// Parallel roof tile lines running from one edge toward another
function TileRuled({ a1, a2, b1, b2, color }: { a1: Pt; a2: Pt; b1: Pt; b2: Pt; color: string }) {
  return (
    <>
      {[0.2, 0.4, 0.6, 0.8].map((t) => (
        <Line key={t} points={flat([lerp(a1, a2, t), lerp(b1, b2, t)])} stroke={color} strokeWidth={0.6} />
      ))}
    </>
  );
}

function WallDetails({ a, b, cells, floors, glass, trim, roofColor, door }: {
  a: Pt; b: Pt; cells: number; floors: number; glass: string; trim: string; roofColor: string; door: boolean;
}) {
  const cols = Math.max(1, Math.round(cells * 1.5));
  const items: ReactNode[] = [];
  for (let f = 0; f < floors; f++) {
    for (let i = 0; i < cols; i++) {
      if (door && f === 0 && i === Math.floor(cols / 2)) continue;
      const t0 = (i + 0.2) / cols;
      const t1 = (i + 0.8) / cols;
      const zb = f * FLOOR_H + FLOOR_H * 0.3;
      const zt = f * FLOOR_H + FLOOR_H * 0.8;
      const p0 = lerp(a, b, t0);
      const p1 = lerp(a, b, t1);
      items.push(
        <Poly
          key={`w${f}-${i}`}
          pts={[up(p0, zb), up(p1, zb), up(p1, zt), up(p0, zt)]}
          fill={glass}
          grad={[shade(glass, 0.3), glass]}
          stroke={trim}
          width={0.9}
        />
      );
      items.push(
        <Line
          key={`s${f}-${i}`}
          points={flat([up(lerp(a, b, t0 - 0.02), zb - 2), up(lerp(a, b, t1 + 0.02), zb - 2)])}
          stroke={shade(trim, -0.15)}
          strokeWidth={1.4}
          lineCap="round"
        />
      );
    }
  }
  if (door) {
    const p0 = lerp(a, b, 0.4);
    const p1 = lerp(a, b, 0.6);
    const zt = FLOOR_H * 0.72;
    items.push(
      <Poly key="door" pts={[up(p0, 0), up(p1, 0), up(p1, zt), up(p0, zt)]} fill="#5b3a1a" grad={["#7c4f2a", "#4a2f16"]} stroke={trim} width={0.8} />
    );
    const c0 = lerp(a, b, 0.33);
    const c1 = lerp(a, b, 0.67);
    items.push(
      <Poly key="canopy" pts={[up(c0, zt + 7), up(c1, zt + 7), up(c1, zt + 4), up(c0, zt + 4)]} fill={roofColor} stroke="rgba(0,0,0,0.2)" width={0.6} />
    );
  }
  return <>{items}</>;
}

export function Building({ x, y, w, h, style }: { x: number; y: number; w: number; h: number; style: BuildingStyle }) {
  const bx = x + INSET;
  const by = y + INSET;
  const bw = w - 2 * INSET;
  const bh = h - 2 * INSET;
  const base = rect(bx, by, bw, bh);
  const [A, B, C, D] = base;

  const floors = Math.max(0.6, style.floors);
  const H = PLINTH + floors * FLOOR_H;
  const RB = H + EAVE_H;
  const apexZ = RB + ROOF_H;
  const solid = style.floors >= 1;
  const whole = Math.floor(style.floors);

  const eaveE = 0.03;
  const ex = bx - eaveE, ey = by - eaveE, ew = bw + 2 * eaveE, eh = bh + 2 * eaveE;
  const [Ae, Be, Ce, De] = [iso(ex, ey), iso(ex + ew, ey), iso(ex + ew, ey + eh), iso(ex, ey + eh)];
  const RE = [Ae, Be, Ce, De].map((p) => up(p, RB));
  const [RA, RBp, RC, RD] = RE;

  const roofLight = shade(style.roofColor, 0.14);
  const roofMid = style.roofColor;
  const roofDark = shade(style.roofColor, -0.22);
  const tile = shade(style.roofColor, -0.32);

  const parts: ReactNode[] = [];

  // Soft contact shadow on the ground
  parts.push(
    <Line
      key="shadow"
      points={flat(base.map((p) => ({ x: p.x + 6, y: p.y + 3 })))}
      closed
      fill="rgba(0,0,0,0.25)"
      shadowColor="#000"
      shadowBlur={14}
      shadowOpacity={0.45}
      shadowOffset={{ x: 8, y: 5 }}
      listening={false}
    />
  );

  // Stone foundation
  parts.push(<Block key="plinth" pts={base} z0={0} z1={PLINTH} left="#a8a29e" right="#78716c" top="#d6d3d1" />);

  // Walls
  parts.push(
    <Poly
      key="wall-l"
      pts={[up(D, PLINTH), up(C, PLINTH), up(C, H), up(D, H)]}
      fill={shade(style.wall, -0.04)}
      grad={[shade(style.wall, 0.08), shade(style.wall, -0.1)]}
    />
  );
  parts.push(
    <Poly
      key="wall-r"
      pts={[up(C, PLINTH), up(B, PLINTH), up(B, H), up(C, H)]}
      fill={shade(style.wall, -0.22)}
      grad={[shade(style.wall, -0.12), shade(style.wall, -0.3)]}
    />
  );

  if (solid) {
    parts.push(
      <WallDetails key="win-front" a={up(D, PLINTH)} b={up(C, PLINTH)} cells={w} floors={whole}
        glass={style.glass} trim={style.trim} roofColor={style.roofColor} door={false} />
    );
    parts.push(
      <WallDetails key="win-side" a={up(C, PLINTH)} b={up(B, PLINTH)} cells={h} floors={whole}
        glass={style.glass} trim={style.trim} roofColor={style.roofColor} door />
    );
  }

  // Eave lip that overhangs the walls
  parts.push(<Poly key="eave-l" pts={[up(De, H), up(Ce, H), up(Ce, RB), up(De, RB)]} fill={shade(style.trim, -0.12)} />);
  parts.push(<Poly key="eave-r" pts={[up(Ce, H), up(Be, H), up(Be, RB), up(Ce, RB)]} fill={shade(style.trim, -0.28)} />);

  // Roof
  if (style.roof === "flat") {
    parts.push(<Poly key="roof" pts={RE} fill={roofLight} stroke={tile} width={0.8} />);
    parts.push(
      <Poly key="parapet" pts={rect(ex + 0.1, ey + 0.1, ew - 0.2, eh - 0.2).map((p) => up(p, RB))} fill={shade(style.roofColor, 0.02)} stroke="rgba(0,0,0,0.12)" width={0.5} />
    );
    // Rooftop unit
    parts.push(
      <Block key="ac" pts={rect(bx + bw * 0.6, by + bh * 0.2, bw * 0.22, bh * 0.3)} z0={RB} z1={RB + 4}
        left="#cbd5e1" right="#94a3b8" top="#f8fafc" />
    );
  } else if (style.roof === "hip") {
    const apex = up(iso(ex + ew / 2, ey + eh / 2), apexZ);
    parts.push(<Poly key="hb1" pts={[RD, RA, apex]} fill={roofDark} />);
    parts.push(<Poly key="hb2" pts={[RA, RBp, apex]} fill={roofDark} />);
    parts.push(<Poly key="hf1" pts={[RBp, RC, apex]} fill={roofMid} />);
    parts.push(<Poly key="hf2" pts={[RC, RD, apex]} fill={roofLight} />);
    parts.push(<TileRuled key="tr1" a1={RBp} a2={RC} b1={apex} b2={apex} color={tile} />);
    parts.push(<TileRuled key="tr2" a1={RC} a2={RD} b1={apex} b2={apex} color={tile} />);
  } else if (ew >= eh) {
    const R1 = up(iso(ex, ey + eh / 2), apexZ);
    const R2 = up(iso(ex + ew, ey + eh / 2), apexZ);
    parts.push(<Poly key="gab-back" pts={[RA, RBp, R2, R1]} fill={roofDark} />);
    parts.push(<Poly key="gab-end" pts={[RBp, RC, R2]} fill={roofMid} />);
    parts.push(<Poly key="gab-front" pts={[RD, RC, R2, R1]} fill={roofLight} />);
    parts.push(<TileRuled key="tr1" a1={RD} a2={RC} b1={R1} b2={R2} color={tile} />);
    parts.push(<Line key="ridge" points={flat([R1, R2])} stroke={style.trim} strokeWidth={1.2} />);
  } else {
    const R1 = up(iso(ex + ew / 2, ey), apexZ);
    const R2 = up(iso(ex + ew / 2, ey + eh), apexZ);
    parts.push(<Poly key="gab-left" pts={[RA, RD, R2, R1]} fill={roofDark} />);
    parts.push(<Poly key="gab-end" pts={[RD, RC, R2]} fill={roofMid} />);
    parts.push(<Poly key="gab-right" pts={[RBp, RC, R2, R1]} fill={roofLight} />);
    parts.push(<TileRuled key="tr1" a1={RBp} a2={RC} b1={R1} b2={R2} color={tile} />);
    parts.push(<Line key="ridge" points={flat([R1, R2])} stroke={style.trim} strokeWidth={1.2} />);
  }

  return <Group>{parts}</Group>;
}

export function Tree({ center, color, size = 1 }: { center: Pt; color: string; size?: number }) {
  const s = size;
  const blobs = [
    { dx: -5, dy: -26, rx: 10, ry: 8, c: -0.3 },
    { dx: 6, dy: -26, rx: 10, ry: 8, c: -0.18 },
    { dx: 0, dy: -33, rx: 11, ry: 9, c: -0.08 },
    { dx: -1, dy: -22, rx: 12, ry: 8, c: -0.22 },
  ];
  return (
    <Group>
      <Ellipse
        x={center.x + 4 * s}
        y={center.y + 1.5 * s}
        radiusX={13 * s}
        radiusY={5 * s}
        fill="rgba(0,0,0,0.25)"
        shadowColor="#000"
        shadowBlur={6}
        shadowOpacity={0.4}
        listening={false}
      />
      <Line points={[center.x, center.y, center.x, center.y - 14 * s]} stroke="#6b4423" strokeWidth={2.6 * s} lineCap="round" />
      {blobs.map((b, i) => (
        <Ellipse
          key={`b${i}`}
          x={center.x + b.dx * s}
          y={center.y + b.dy * s}
          radiusX={b.rx * s}
          radiusY={b.ry * s}
          fill={shade(color, b.c)}
          stroke="rgba(0,0,0,0.2)"
          strokeWidth={0.5}
        />
      ))}
      <Ellipse
        x={center.x - 3 * s}
        y={center.y - 36 * s}
        radiusX={5 * s}
        radiusY={3.5 * s}
        fill={shade(color, 0.35)}
        opacity={0.7}
        listening={false}
      />
    </Group>
  );
}

export type Links = { n: boolean; e: boolean; s: boolean; w: boolean };
const NO_LINKS: Links = { n: false, e: false, s: false, w: false };

export const ROAD_STYLE: Record<string, { base: string; line: string; marking: "dash" | "double" | "joint"; dash?: number[] }> = {
  "Straight Road": { base: "#4b5563", line: "#fde68a", marking: "dash", dash: [5, 5] },
  "Concrete Road": { base: "#cfcac4", line: "rgba(0,0,0,0.3)", marking: "joint" },
  "Main Road": { base: "#3f4753", line: "#fde68a", marking: "double" },
  "Secondary Road": { base: "#5b6472", line: "#f5f5f4", marking: "dash", dash: [4, 4] },
  "Pedestrian Crossing": { base: "#3f4753", line: "#3f4753", marking: "joint" },
};

// One road square: a center patch plus an arm toward every connected neighbor.
function ConnectedRoad({ name, x, y, w = 1, h = 1, links }: { name: string; x: number; y: number; w?: number; h?: number; links: Links }) {
  const st = ROAD_STYLE[name];
  const wd = w;
  const ins = (w - wd) / 2;
  const cx = x + w / 2;
  const cy = y + h / 2;
  const pieces: [boolean, number, number, number, number][] = [
    [true, x + ins, y + ins, wd, wd],
    [links.e, cx, y + ins, w / 2, wd],
    [links.w, x, y + ins, w / 2, wd],
    [links.s, x + ins, cy, wd, h / 2],
    [links.n, x + ins, y, wd, h / 2],
  ];
  const segs: number[][] = [];
  if (links.e) segs.push([cx, cy, x + w, cy]);
  if (links.w) segs.push([cx, cy, x, cy]);
  if (links.s) segs.push([cx, cy, cx, y + h]);
  if (links.n) segs.push([cx, cy, cx, y]);
  const offsets = st.marking === "double" ? [-0.07 * w, 0.07 * w] : [0];
  return (
    <Group>
      {pieces.filter((p) => p[0]).map(([, px, py, pw, ph], i) => (
        <Poly key={`p${i}`} pts={rect(px, py, pw, ph)} fill={st.base} stroke="transparent" width={0} />
      ))}
      {segs.flatMap((s, i) =>
        offsets.map((off, j) => {
          const horiz = s[1] === s[3];
          const a = horiz ? [s[0], s[1] + off, s[2], s[3] + off] : [s[0] + off, s[1], s[2] + off, s[3]];
          return (
            <Line
              key={`m${i}-${j}`}
              points={flat([iso(a[0], a[1]), iso(a[2], a[3])])}
              stroke={st.line}
              strokeWidth={1}
             
            />
          );
        })
      )}
    </Group>
  );
}

export type GroundProps = {
  name: string; x: number; y: number; w: number; h: number; color: string;
  links?: Links; axis?: BridgeAxis; bridgeRoads?: (string | undefined)[];
};

export function Ground({ name, x, y, w, h, color, links = NO_LINKS, axis = "x", bridgeRoads = [] }: GroundProps) {
  if (name === "Pedestrian Crossing") {
    const across = (links.n || links.s) || !(links.e || links.w);
    const stripes = [0.2, 0.4, 0.6, 0.8].map((t) =>
      across
        ? <Poly key={"zx" + t} pts={rect(x + t * w - 0.04 * w, y + 0.2 * h, 0.08 * w, 0.6 * h)} fill="#ffffff" stroke="transparent" width={0} />
        : <Poly key={"zy" + t} pts={rect(x + 0.2 * w, y + t * h - 0.04 * h, 0.6 * w, 0.08 * h)} fill="#ffffff" stroke="transparent" width={0} />
    );
    return (
      <Group>
        <ConnectedRoad name="Pedestrian Crossing" x={x} y={y} w={w} h={h} links={links} />
        {stripes}
      </Group>
    );
  }
  if (name in ROAD_STYLE) return <ConnectedRoad name={name} x={x} y={y} w={w} h={h} links={links} />;
  if (name === "Main Road" || name === "Secondary Road") {
    const main = name === "Main Road";
    const along = w >= h;
    const road = inset(x, y, w, h, main ? 0.03 : 0.12);
    const lane = (off: number): Pt[] =>
      along
        ? [iso(x, y + h / 2 + off), iso(x + w, y + h / 2 + off)]
        : [iso(x + w / 2 + off, y), iso(x + w / 2 + off, y + h)];
    return (
      <Group>
                        <Poly
          pts={road}
          fill="#4b5563"
          grad={main ? ["#5b6472", "#2f3642"] : ["#666f7d", "#444c59"]}
          stroke="transparent"
          width={0}
        />
        {main ? (
          <>
            <Line points={flat(lane(-0.06))} stroke="#fde68a" strokeWidth={1} />
            <Line points={flat(lane(0.06))} stroke="#fde68a" strokeWidth={1} />
          </>
        ) : (
          <Line points={flat(lane(0))} stroke="#f5f5f4" strokeWidth={1} dash={[5, 5]} />
        )}
      </Group>
    );
  }

  if (name === "Straight Road" || name === "Concrete Road") {
    const concrete = name === "Concrete Road";
    const road = inset(x, y, w, h, 0.1);
    const along = w >= h;
    const centerLine = along
      ? [iso(x, y + h / 2), iso(x + w, y + h / 2)]
      : [iso(x + w / 2, y), iso(x + w / 2, y + h)];
    const joint = along
      ? [iso(x + w / 2, y + 0.1), iso(x + w / 2, y + h - 0.1)]
      : [iso(x + 0.1, y + h / 2), iso(x + w - 0.1, y + h / 2)];
    return (
      <Group>
                        <Poly
          pts={road}
          fill={concrete ? "#d6d3d1" : "#4b5563"}
          grad={concrete ? ["#ece9e5", "#b8b2ac"] : ["#5b6472", "#343b47"]}
          stroke="transparent"
          width={0}
        />
        {concrete ? (
          <Line points={flat(joint)} stroke="rgba(0,0,0,0.25)" strokeWidth={0.8} />
        ) : (
          <Line points={flat(centerLine)} stroke="#fde68a" strokeWidth={1.2} dash={[6, 5]} />
        )}
      </Group>
    );
  }

  if (name === "Pedestrian Crossing") {
    return (
      <Group>
        <Poly pts={rect(x, y, w, h)} fill={shade(color, -0.3)} />
        <Poly pts={inset(x, y, w, h, 0.07)} fill={color} grad={["#f5f5f4", "#d6d3d1"]} />
        {[0.14, 0.34, 0.54, 0.74].map((t) => (
          <Poly key={t} pts={rect(x + t * w, y + 0.1 * h, 0.08 * w, 0.8 * h)} fill="#ffffff" stroke="transparent" width={0} />
        ))}
      </Group>
    );
  }

  if (name === "Bridge") {
    const box = { x, y, w, h };
    const deckBox = bridgeDeckBounds(box, axis);
    const top = rect(deckBox.x, deckBox.y, deckBox.w, deckBox.h);
    const bottom = top.map((p) => up(p, -4));
    const rear = axis === "x" ? [top[0], top[1]] : [top[0], top[3]];
    const front = axis === "x" ? [top[3], top[2]] : [top[1], top[2]];
    const styles = [
      ROAD_STYLE[bridgeRoads[0] ?? ""] ?? ROAD_STYLE[bridgeRoads[1] ?? ""] ?? ROAD_STYLE["Straight Road"],
      ROAD_STYLE[bridgeRoads[1] ?? ""] ?? ROAD_STYLE[bridgeRoads[0] ?? ""] ?? ROAD_STYLE["Straight Road"],
    ];
    const rail = ([p, q]: Pt[]) => {
      const at = (t: number, z: number) => up(lerp(p, q, t), z);
      const count = Math.max(3, Math.round((axis === "x" ? w : h) * 3));
      const ts = Array.from({ length: count + 1 }, (_, i) => i / count);
      return (
        <Group>
          <Line points={flat([at(0, 0), at(1, 0)])} stroke="#ffffff" strokeWidth={1.6} lineCap="round" />
          <Line points={flat([at(0, 8), at(1, 8)])} stroke="#ffffff" strokeWidth={1.6} lineCap="round" />
          {ts.map((t) => <Line key={t} points={flat([at(t, 0), at(t, 8)])} stroke="#ffffff" strokeWidth={1.2} />)}
          {ts.slice(0, -1).map((t, i) => (
            <Line key={t} points={flat([at(t, 0), at(ts[i + 1], 8)])} stroke="#ffffff" strokeWidth={1} />
          ))}
        </Group>
      );
    };
    return (
      <Group>
        <Line points={flat(top.map((p) => ({ x: p.x + 3, y: p.y + 4 })))} closed fill="rgba(0,0,0,0.2)" listening={false} />
        <Block pts={axis === "x" ? rect(x + w / 2 - 0.1, y + 0.45, 0.2, 0.1) : rect(x + 0.45, y + h / 2 - 0.1, 0.1, 0.2)}
          z0={-6} z1={0} left="#ffffff" right="#e6e6e6" top="#ffffff" />
        {rail(rear)}
        {styles.map((style, i) => {
          const length = axis === "x" ? w : h;
          const bleed = ROAD_INSET / (2 * length);
          const part = bridgeDeckBounds(box, axis,
            i === 0 && bridgeRoads[0] ? -bleed : i / 2,
            i === 1 && bridgeRoads[1] ? 1 + bleed : (i + 1) / 2);
          return (
            <Group key={i}>
              <Poly pts={rect(part.x, part.y, part.w, part.h)} fill={style.base} stroke="transparent" width={0} />
              {(style.marking === "double" ? [-0.07 * (axis === "x" ? h : w), 0.07 * (axis === "x" ? h : w)] : [0]).map((offset) => {
                const start = axis === "x" ? iso(part.x, y + h / 2 + offset) : iso(x + w / 2 + offset, part.y);
                const end = axis === "x" ? iso(part.x + part.w, y + h / 2 + offset) : iso(x + w / 2 + offset, part.y + part.h);
                return <Line key={offset} points={flat([start, end])} stroke={style.line} strokeWidth={1} />;
              })}
            </Group>
          );
        })}
        {rail(front)}
        {[[top[0], top[1]], [top[3], top[2]]].map(([p, q], e) => {
          const bars = [0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1];
          return (
            <Group key={"rail" + e}>
              <Poly pts={[p, q, up(q, 4), up(p, 4)]} fill="#d6d3d1" grad={["#e7e5e4", "#c4bfb9"]} stroke="transparent" width={0} />
              <Line points={flat([up(p, 4), up(q, 4)])} stroke="#e7e5e4" strokeWidth={2} />
              {bars.map((t) => {
                const m = lerp(p, q, t);
                return <Line key={"bar" + t} points={flat([up(m, 4), up(m, 12)])} stroke="#374151" strokeWidth={1.4} lineCap="round" />;
              })}
              <Line points={flat([up(p, 12), up(q, 12)])} stroke="#374151" strokeWidth={2} lineCap="round" />
            </Group>
          );
        })}
      </Group>
    );
  }

  if (name === "River") {
    return <Poly pts={rect(x, y, w, h)} fill="#3a9bd1" grad={["#7dd3fc", "#2b7fb0"]} stroke="transparent" width={0} />;
  }

  if (name === "Basketball Court") {
    const c = iso(x + w / 2, y + h / 2);
    const r = Math.min(w, h) * 0.3;
    const long = w >= h;
    const mid = long
      ? [iso(x + w / 2, y + 0.12), iso(x + w / 2, y + h - 0.12)]
      : [iso(x + 0.12, y + h / 2), iso(x + w - 0.12, y + h / 2)];
    const ends = long
      ? [[x + 0.3, y + h / 2], [x + w - 0.3, y + h / 2]]
      : [[x + w / 2, y + 0.3], [x + w / 2, y + h - 0.3]];
    return (
      <Group>
        <Poly pts={rect(x, y, w, h)} fill={color} grad={[shade(color, 0.15), shade(color, -0.1)]} />
        <Poly pts={rect(x + 0.12, y + 0.12, w - 0.24, h - 0.24)} fill="transparent" stroke="#ffffff" width={1.2} />
        <Line points={flat(mid)} stroke="#ffffff" strokeWidth={1.2} />
        <Ellipse x={c.x} y={c.y} radiusX={24 * 1.41 * r} radiusY={12 * 1.41 * r} stroke="#ffffff" strokeWidth={1.2} />
        {ends.map(([hx, hy], i) => {
          const base = up(iso(hx, hy), 0);
          const top = up(iso(hx, hy), 20);
          const bA = long ? iso(hx, hy - 0.2) : iso(hx - 0.2, hy);
          const bB = long ? iso(hx, hy + 0.2) : iso(hx + 0.2, hy);
          return (
            <Group key={i}>
              <Line points={[base.x, base.y, top.x, top.y]} stroke="#374151" strokeWidth={2} />
              <Line points={flat([up(bA, 20), up(bB, 20)])} stroke="#ffffff" strokeWidth={3} />
            </Group>
          );
        })}
      </Group>
    );
  }

  if (name === "Covered Court") {
    const H = 22;
    const posts = [[x + 0.2, y + 0.2], [x + w - 0.2, y + 0.2], [x + 0.2, y + h - 0.2], [x + w - 0.2, y + h - 0.2]];
    const tiers = [2, 1, 0];
    return (
      <Group>
        <Poly pts={rect(x, y, w, h)} fill="#d6d3d1" grad={["#e7e5e4", "#a8a29e"]} />
        {tiers.map((i) => (
          <Block key={"tier" + i} pts={rect(x + 0.5, y + h - 0.6 - i * 0.22, w - 1, 0.22)} z0={0} z1={(i + 1) * 4}
            left={shade("#9ca3af", -0.2)} right={shade("#9ca3af", -0.35)} top={shade("#9ca3af", 0.1)} />
        ))}
        {posts.map(([px, py], i) => {
          const b = up(iso(px, py), 0);
          const t = up(iso(px, py), H);
          return <Line key={"post" + i} points={[b.x, b.y, t.x, t.y]} stroke="#475569" strokeWidth={3} lineCap="round" />;
        })}
        <Poly pts={rect(x - 0.05, y - 0.05, w + 0.1, h + 0.1).map((p) => up(p, H))} fill="#64748b" stroke="#334155" width={1} />
      </Group>
    );
  }

  return <Poly pts={rect(x, y, w, h)} fill={color} />;
}

export function Cross({ x, y, w, h, z }: { x: number; y: number; w: number; h: number; z: number }) {
  const p = up(iso(x + w / 2, y + h / 2), z);
  return (
    <Group>
      <Line points={[p.x, p.y + 2, p.x, p.y - 40]} stroke="#1f2937" strokeWidth={9} lineCap="round" />
      <Line points={[p.x - 14, p.y - 26, p.x + 14, p.y - 26]} stroke="#1f2937" strokeWidth={9} lineCap="round" />
      <Line points={[p.x, p.y + 2, p.x, p.y - 40]} stroke="#ffffff" strokeWidth={5.5} lineCap="round" />
      <Line points={[p.x - 14, p.y - 26, p.x + 14, p.y - 26]} stroke="#ffffff" strokeWidth={5.5} lineCap="round" />
    </Group>
  );
}

export const WALL_H = 8;
export const FENCE_H = 5;
export const HIGH_WALL_H = 13;
export const wallHeight = (name: string) =>
  name === "Concrete Fence" ? FENCE_H : name === "High Wall" ? HIGH_WALL_H : WALL_H;

export const isWallName = (name: string) =>
  name === "Stone Wall" || name === "Concrete Wall" || name === "Metal Gate" || name === "Concrete Fence" || name === "High Wall";

// Small wall post centered in its grid cell. An arm runs from the post to the cell edge toward each
// joined neighbor. Faces where two pieces touch are not drawn, so joined walls meet without gaps or overlap.
export function WallBlock({ x, y, color, links, height = WALL_H }: { x: number; y: number; links?: Links; color: string; height?: number }) {
  const T = 0.3, o = 0.35; // thickness and its centered offset
  const col = { left: shade(color, -0.2), right: shade(color, -0.35), top: shade(color, 0.1) };
  return (
    <Group>
      <Block key="post" pts={rect(x + o, y + o, T, T)} z0={0} z1={height}
        hideLeft={!!links?.s} hideRight={!!links?.e} {...col} />
      {links?.e && <Block key="e" pts={rect(x + o + T, y + o, 1 - (o + T), T)} z0={0} z1={height} hideRight {...col} />}
      {links?.w && <Block key="w" pts={rect(x, y + o, o, T)} z0={0} z1={height} hideRight {...col} />}
      {links?.n && <Block key="n" pts={rect(x + o, y, T, o)} z0={0} z1={height} hideLeft {...col} />}
      {links?.s && <Block key="s" pts={rect(x + o, y + o + T, T, 1 - (o + T))} z0={0} z1={height} hideLeft {...col} />}
    </Group>
  );
}

// Modern gate: slim charcoal posts with light metal rails across a centered opening.
export function GateBlock({ x, y, links }: { x: number; y: number; color?: string; links?: Links }) {
  const H = WALL_H + 4;
  const horiz = links ? (links.e || links.w) || !(links.n || links.s) : true;
  const CHAR = "#374151", METAL = "#9ca3af";
  // al = position along the wall line, ac = position across it
  const R = (al: number, ac: number, la: number, lc: number): Pt[] =>
    horiz ? rect(x + al, y + ac, la, lc) : rect(x + ac, y + al, lc, la);
  const box = (pts: Pt[], z0: number, z1: number, c: string, key: string) => (
    <Block key={key} pts={pts} z0={z0} z1={z1} left={shade(c, -0.2)} right={shade(c, -0.35)} top={shade(c, 0.1)} />
  );
  return (
    <Group>
      {box(R(0, 0.45, 0.1, 0.1), 0, H, CHAR, "postA")}
      {box(R(0.9, 0.45, 0.1, 0.1), 0, H, CHAR, "postB")}
      {box(R(0, 0.44, 1, 0.12), H - 1.5, H, CHAR, "cap")}
      {box(R(0.1, 0.47, 0.8, 0.06), 1, 2.5, METAL, "railLow")}
      {box(R(0.1, 0.47, 0.8, 0.06), H / 2, H / 2 + 1.5, METAL, "railMid")}
      {box(R(0.1, 0.47, 0.8, 0.06), H - 4, H - 2.5, METAL, "railHigh")}
    </Group>
  );
}

// Round badge on the front wall of the police station
export function PoliceBadge({ x, y, w, h, z }: { x: number; y: number; w: number; h: number; z: number }) {
  const p = up(iso(x + w / 2, y + h), z);
  return (
    <Group>
      <Ellipse x={p.x} y={p.y} radiusX={9} radiusY={9} fill="#1e3a8a" stroke="#fde047" strokeWidth={2} />
      <Ellipse x={p.x} y={p.y} radiusX={4} radiusY={4} fill="#fde047" />
    </Group>
  );
}
