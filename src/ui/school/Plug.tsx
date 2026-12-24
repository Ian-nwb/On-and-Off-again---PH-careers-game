import type { ReactNode } from 'react';
import type { PlugId } from '../../school/types';

const INK = '#1b1e3c';
const METAL = '#c4cce8';
const DARK = '#8b96c4';
const GOLD = '#ffc93c';
const BLUE = '#2f6bff';

const box = (x: number, y: number, w: number, h: number, fill: string, r = 2) => <rect x={x} y={y} width={w} height={h} rx={r} fill={fill} />;
const pins = (n: number, x: number, y: number, w: number, h: number, gap: number, fill = GOLD) => Array.from({ length: n }, (_, i) => <rect key={i} x={x + i * gap} y={y} width={w} height={h} rx={0.6} fill={fill} />);
const dots = (n: number, x: number, y: number, r: number, gap: number, fill = INK) => Array.from({ length: n }, (_, i) => <circle key={`${y}${i}`} cx={x + i * gap} cy={y} r={r} fill={fill} />);

/** Drawn head-on, the way you see them with your face behind a computer. 80 by 48 units. */
const PLUGS: Record<PlugId, { name: string; art: ReactNode }> = {
  usba: { name: 'USB-A', art: <>{box(15, 13, 50, 22, METAL, 3)}{box(19, 17, 42, 14, INK, 1)}{box(19, 17, 42, 7, BLUE, 1)}{pins(4, 24, 24.5, 5, 3.5, 9)}</> },
  usbb: { name: 'USB-B', art: <><path d="M24 14l6-6h20l6 6v26H24z" fill={METAL} /><path d="M28 16l4-4h16l4 4v20H28z" fill={INK} />{box(33, 18, 14, 12, '#ffffff', 1)}{pins(2, 35, 18, 3, 3, 7)}{pins(2, 35, 27, 3, 3, 7)}</> },
  usbc: { name: 'USB-C', art: <>{box(17, 15, 46, 18, METAL, 9)}{box(20, 18, 40, 12, INK, 6)}{box(26, 22.4, 28, 3.2, DARK, 1.6)}{pins(9, 28, 22.4, 1.4, 3.2, 2.9)}</> },
  micro: { name: 'Micro USB', art: <><path d="M22 16h36v9l-5 8H27l-5-8z" fill={METAL} /><path d="M25 19h30v5l-4 6H29l-4-6z" fill={INK} />{pins(5, 31, 20, 2, 3.4, 4)}</> },
  hdmi: { name: 'HDMI', art: <><path d="M12 13h56v14l-7 5v4H19v-4l-7-5z" fill={METAL} /><path d="M16 17h48v8.500l-7 5V33H23v-2.500l-7-5z" fill={INK} />{box(22, 21.5, 36, 4, DARK, 1)}{pins(10, 24, 21.5, 1.8, 4, 3.4)}</> },
  dp: { name: 'DisplayPort', art: <><path d="M12 13h56v22H20l-8-8z" fill={METAL} /><path d="M16 17h48v14H22l-6-6z" fill={INK} />{box(22, 21.5, 37, 4, DARK, 1)}{pins(10, 24, 21.5, 1.8, 4, 3.5)}</> },
  vga: { name: 'VGA', art: <><path d="M10 10h60l-5 28H15z" fill={METAL} /><path d="M15 14h50l-3.5 20h-43z" fill={BLUE} />{dots(5, 24, 18.5, 1.9, 8, INK)}{dots(5, 24, 24, 1.9, 8, INK)}{dots(5, 24, 29.5, 1.9, 8, INK)}{dots(1, 5, 24, 3.4, 0, DARK)}{dots(1, 75, 24, 3.4, 0, DARK)}</> },
  dvi: { name: 'DVI', art: <>{box(8, 9, 64, 30, '#ffffff', 5)}{box(11, 12, 58, 24, METAL, 4)}{pins(8, 27, 16, 2.6, 3.4, 5, INK)}{pins(8, 27, 22.3, 2.6, 3.4, 5, INK)}{pins(8, 27, 28.6, 2.6, 3.4, 5, INK)}{box(15, 22.5, 9, 3, INK, 1)}{box(18, 17, 3, 14, INK, 1)}</> },
  rj45: { name: 'RJ45', art: <>{box(18, 7, 44, 30, '#dbe7ff', 3)}{box(22, 11, 36, 9, '#a9c4ff', 1)}{pins(8, 24, 11, 2.4, 9, 4.1)}{box(32, 34, 16, 9, METAL, 2)}{box(28, 30, 24, 6, '#b9cdf5', 2)}</> },
  rj11: { name: 'RJ11', art: <>{box(25, 9, 30, 26, '#dbe7ff', 3)}{box(29, 13, 22, 8, '#a9c4ff', 1)}{pins(4, 32, 13, 2.4, 8, 4.4)}{box(34, 32, 12, 9, METAL, 2)}</> },
  jack: { name: '3.5 mm jack', art: <>{box(6, 17, 20, 14, INK, 4)}{box(26, 20, 34, 8, METAL, 1)}<path d="M60 20h6l8 4-8 4h-6z" fill={METAL} />{box(38, 20, 2.4, 8, INK, 0)}{box(48, 20, 2.4, 8, INK, 0)}{box(58, 20, 2.4, 8, INK, 0)}</> },
  c13: { name: 'Power cable', art: <><path d="M20 10h40v18l-9 11H29l-9-11z" fill={INK} /><path d="M24 14h32v12.500l-7 8.500H31l-7-8.500z" fill="#39406d" />{box(38, 17, 4, 8, '#0a0b18', 1)}{box(29, 23, 4, 8, '#0a0b18', 1)}{box(47, 23, 4, 8, '#0a0b18', 1)}</> },
  barrel: { name: 'Round power plug', art: <><circle cx="40" cy="24" r="16" fill={INK} /><circle cx="40" cy="24" r="11" fill={METAL} /><circle cx="40" cy="24" r="7" fill={INK} /><circle cx="40" cy="24" r="2.4" fill={GOLD} /></> },
  sata: { name: 'SATA', art: <>{box(6, 15, 28, 18, INK, 2)}{box(40, 15, 36, 18, INK, 2)}<path d="M10 21h20v7h-4v-3H10zM44 21h28v7h-4v-3H44z" fill={DARK} />{pins(5, 12, 21, 2, 3.4, 3.4)}{pins(8, 46, 21, 1.8, 3.4, 3)}</> },
  lc: { name: 'Fibre (LC)', art: <>{box(12, 9, 26, 30, BLUE, 4)}{box(42, 9, 26, 30, BLUE, 4)}{[25, 55].map((x) => <g key={x}><circle cx={x} cy={26} r={8} fill="#ffffff" /><circle cx={x} cy={26} r={3} fill={INK} /><circle cx={x} cy={26} r={1.1} fill="#7ff7ff" /></g>)}</> },
  lightning: { name: 'Lightning', art: <>{box(6, 15, 24, 18, '#ffffff', 5)}{box(30, 18, 34, 12, METAL, 4)}{pins(8, 34, 21, 2.2, 6, 3.4)}</> },
};

export const plugName = (id: PlugId) => PLUGS[id].name;
export const ALL_PLUGS = Object.keys(PLUGS) as PlugId[];

export function Plug({ id, width = 120 }: { id: PlugId; width?: number }) {
  return (
    <svg width={width} height={width * 0.6} viewBox="0 0 80 48" aria-hidden="true">
      {PLUGS[id].art}
    </svg>
  );
}
