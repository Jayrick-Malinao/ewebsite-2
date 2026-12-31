import { Arc, Circle, Group } from "react-konva";

// Round green button with a rotate arrow, shown on the selected bridge. Keeps the same size at every zoom.
export function RotateHandle({ x, y, scale, onRotate }: { x: number; y: number; scale: number; onRotate: () => void }) {
  const inv = 1 / scale;
  return (
    <Group x={x} y={y} scaleX={inv} scaleY={inv}>
      <Circle radius={15} fill="#16a34a" stroke="#15803d" strokeWidth={1} onMouseDown={(e) => { e.cancelBubble = true; onRotate(); }} />
      <Arc innerRadius={4} outerRadius={7} angle={280} rotation={-40} fill="#ffffff" listening={false} />
    </Group>
  );
}
