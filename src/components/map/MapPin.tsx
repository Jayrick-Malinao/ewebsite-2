import { Circle, Group, Line, Path, Rect, Text } from "react-konva";

// Red location pin with a FROM or TO label, drawn above a searched object.
// (x, y) is the screen point the pin points at.
export function MapPin({ x, y, label }: { x: number; y: number; label: string }) {
  return (
    <Group x={x} y={y - 90} scaleX={1.4} scaleY={1.4} listening={false}>
      <Path
        data="M12 32 C12 32 0 21 0 12 C0 5.4 5.4 0 12 0 C18.6 0 24 5.4 24 12 C24 21 12 32 12 32 Z"
        x={-12}
        y={-32}
        fill="#dc2626"
        stroke="#991b1b"
        strokeWidth={0.8}
        shadowColor="rgba(0,0,0,0.45)"
        shadowBlur={4}
        shadowOffsetY={2}
      />
      <Circle x={0} y={-20} radius={4.5} fill="#ffffff" />
      <Rect x={-30} y={-52} width={60} height={18} cornerRadius={9} fill="#dc2626" stroke="#991b1b" strokeWidth={0.8} />
      <Text x={-30} y={-49} width={60} align="center" text={label} fontSize={11} fontStyle="bold" fill="#ffffff" />
    </Group>
  );
}

// Round red dot marking one end of a search line. Wider than the line.
export function RouteDot({ x, y }: { x: number; y: number }) {
  return <Circle x={x} y={y} radius={6} fill="#dc2626" stroke="#991b1b" strokeWidth={1} listening={false} />;
}

// Green circle with a plus, shown above a house. Clicking it opens the owner picker.
export function HouseMarker({ x, y, onOpen, onEnter, onLeave }: {
  x: number;
  y: number;
  onOpen: () => void;
  onEnter: () => void;
  onLeave: () => void;
}) {
  return (
    <Group x={x} y={y - 70}>
      <Circle
        radius={20}
        fill="#ffffff"
        stroke="#16a34a"
        strokeWidth={3}
        shadowColor="rgba(0,0,0,0.35)"
        shadowBlur={6}
        shadowOffsetY={2}
        onMouseDown={(e) => { e.cancelBubble = true; onOpen(); }}
        onMouseEnter={onEnter}
        onMouseLeave={onLeave}
      />
      <Line points={[-10, 0, 10, 0]} stroke="#16a34a" strokeWidth={4} lineCap="round" listening={false} />
      <Line points={[0, -10, 0, 10]} stroke="#16a34a" strokeWidth={4} lineCap="round" listening={false} />
    </Group>
  );
}
