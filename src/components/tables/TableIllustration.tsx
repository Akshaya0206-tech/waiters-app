import Svg, { Rect } from 'react-native-svg';

interface TableIllustrationProps {
  seats: number;
  /** Outline and chair colour. */
  color: string;
  fill: string;
  width?: number;
}

/** Top view of a table. The number of chairs matches the seating capacity. */
export function TableIllustration({ seats, color, fill, width = 68 }: TableIllustrationProps) {
  const perSide = Math.max(1, Math.ceil(seats / 2));
  const tableWidth = Math.min(64, 18 + perSide * 14);
  const left = (80 - tableWidth) / 2;
  const gap = tableWidth / perSide;
  const chairs = Array.from({ length: seats }, (_, index) => ({
    x: left + gap * (Math.floor(index / 2) + 0.5) - 5.5,
    y: index % 2 === 0 ? 2 : 41,
  }));
  return (
    <Svg width={width} height={width * 0.6} viewBox="0 0 80 48">
      {chairs.map((chair) => (
        <Rect key={`${chair.x}-${chair.y}`} x={chair.x} y={chair.y} width={11} height={5} rx={2.5} fill={color} opacity={0.55} />
      ))}
      <Rect x={left} y={10} width={tableWidth} height={28} rx={7} fill={fill} stroke={color} strokeWidth={2} />
    </Svg>
  );
}
