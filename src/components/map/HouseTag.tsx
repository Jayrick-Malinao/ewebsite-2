import { Circle, Group, Line, Path, Rect, Text } from "react-konva";

type Props = {
  x: number;
  y: number;
  scale: number;
  name: string;
  menuOpen: boolean;
  onDots: () => void;
  onChange: () => void;
  onView: () => void;
  onEnter: () => void;
  onLeave: () => void;
};

// Name box above an owned house. It keeps the same size at every zoom level.
// A profile icon sits on the left, and the green button on the right opens Change (red) and View (green).
export function HouseTag({ x, y, scale, name, menuOpen, onDots, onChange, onView, onEnter, onLeave }: Props) {
  const inv = 1 / scale;
  const width = Math.min(340, Math.max(230, name.length * 8.2 + 124));
  const height = 44;
  const cx = width / 2 - 22;
  const ix = -width / 2 + 29;
  const menuW = 210;
  const half = menuW / 2;
  // Profile icon drawn to match the family members panel avatar (same 24-unit person icon)
  const s = 0.55;
  return (
    <Group x={x} y={y} scaleX={inv} scaleY={inv}>
      <Group y={-84}>
        <Rect
          x={-width / 2}
          y={-height / 2}
          width={width}
          height={height}
          cornerRadius={10}
          fill="#ffffff"
          stroke="#16a34a"
          strokeWidth={2}
          shadowColor="rgba(0,0,0,0.3)"
          shadowBlur={7}
          shadowOffsetY={2}
          onMouseEnter={onEnter}
          onMouseLeave={onLeave}
        />
        <Circle x={ix} y={0} radius={13} fill="#E6EEEA" stroke="#71867d" strokeWidth={1} listening={false} />
        <Circle x={ix} y={(8 - 12) * s} radius={4 * s} stroke="#0F6F5A" strokeWidth={1.6} listening={false} />
        <Path
          x={ix - 12 * s}
          y={-12 * s}
          scaleX={s}
          scaleY={s}
          data="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"
          stroke="#0F6F5A"
          strokeWidth={1.6 / s}
          lineCap="round"
          listening={false}
        />
        <Text x={-width / 2 + 50} y={-9.5} width={width - 104} text={name} fontSize={15} fontStyle="bold" fill="#0f172a" wrap="none" ellipsis={true} listening={false} />
        <Circle x={cx} y={0} radius={14} fill="#16a34a" stroke="#15803d" strokeWidth={1} onMouseDown={(e) => { e.cancelBubble = true; onDots(); }} />
        <Circle x={cx - 5} y={0} radius={2} fill="#ffffff" listening={false} />
        <Circle x={cx} y={0} radius={2} fill="#ffffff" listening={false} />
        <Circle x={cx + 5} y={0} radius={2} fill="#ffffff" listening={false} />
        {menuOpen && (
          <Group x={width / 2 + 8} y={-height / 2}>
            <Rect width={menuW} height={height} cornerRadius={10} fill="#ffffff" stroke="#cbd5e1" strokeWidth={1} shadowColor="rgba(0,0,0,0.3)" shadowBlur={7} shadowOffsetY={2} listening={false} />
            <Rect width={half} height={height} cornerRadius={[10, 0, 0, 10]} fill="#ffffff" onMouseDown={(e) => { e.cancelBubble = true; onChange(); }} />
            <Text x={0} y={14} width={half} align="center" text="Change" fontSize={14} fontStyle="bold" fill="#dc2626" listening={false} />
            <Line points={[half, 9, half, height - 9]} stroke="#e2e8f0" strokeWidth={1} listening={false} />
            <Rect x={half} width={half} height={height} cornerRadius={[0, 10, 10, 0]} fill="#ffffff" onMouseDown={(e) => { e.cancelBubble = true; onView(); }} />
            <Text x={half} y={14} width={half} align="center" text="View" fontSize={14} fontStyle="bold" fill="#16a34a" listening={false} />
          </Group>
        )}
      </Group>
    </Group>
  );
}
