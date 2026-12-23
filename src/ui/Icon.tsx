// Line icons drawn with SVG (same shapes as the preview mock-ups).
import Svg, { Circle, Path } from 'react-native-svg';

const P: Record<string, string[]> = {
  plus: ['M12 5v14M5 12h14'],
  list: ['M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01'],
  users: ['M2.5 20c0-3.6 2.9-6 6.5-6s6.5 2.4 6.5 6', 'M16 4.6a3.5 3.5 0 0 1 0 6.8M18 14.3c2.2.7 3.5 2.8 3.5 5.7'],
  cam: ['M4 8h3l2-3h6l2 3h3v11H4z'],
  doc: ['M6 3h9l4 4v14H6z', 'M14 3v5h5M9 13h7M9 17h7'],
  up: ['M12 16V4M7 9l5-5 5 5M4 20h16'],
  back: ['M15 5l-7 7 7 7'],
  check: ['M5 12.5l4.5 4.5L19 7.5'],
  warn: ['M12 4L2.5 20h19z', 'M12 10v4.5M12 17.5h.01'],
  search: ['M20 20l-4.5-4.5'],
  pipe: ['M3 9h18v6H3z', 'M7 9v6M17 9v6'],
  wrench: ['M14.5 6.5a4 4 0 0 0 5 5l-9 9a2.1 2.1 0 0 1-3-3l9-9a4 4 0 0 0-2-2z'],
  truck: ['M2 6h12v10H2zM14 10h4l3 3v3h-7', 'M6 19a2 2 0 1 0 0-.01M17 19a2 2 0 1 0 0-.01'],
  pen: ['M4 20h4L19 9l-4-4L4 16z', 'M13 7l4 4'],
  arrowUp: ['M12 20V5M6 11l6-6 6 6'],
  x: ['M6 6l12 12M18 6L6 18'],
};
const CIRCLES: Record<string, [number, number, number][]> = {
  users: [[9, 8, 3.5]],
  cam: [[12, 13, 3.5]],
  search: [[10.5, 10.5, 6]],
};

export type IconName = keyof typeof P;

export function Icon({ name, size = 30, color = 'currentColor', stroke = 2.2 }: { name: IconName; size?: number; color?: string; stroke?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={stroke} strokeLinecap="round" strokeLinejoin="round">
      {P[name].map((d, i) => (
        <Path key={i} d={d} />
      ))}
      {(CIRCLES[name] ?? []).map(([cx, cy, r], i) => (
        <Circle key={'c' + i} cx={cx} cy={cy} r={r} />
      ))}
    </Svg>
  );
}
