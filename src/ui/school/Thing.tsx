import type { ReactNode } from 'react';
import type { ThingId } from '../../school/types';

const INK = '#1b1e3c';
const PAPER = '#ffffff';
const SIDE = '#c4cce8';
const BLUE = '#2f6bff';
const DEEP = '#1c47ba';
const ORANGE = '#ff8a1f';
const GREEN = '#2fb36b';
const BROWN = '#94613f';
const RED = '#ea3355';
const VIOLET = '#7b5cff';
const SUN = '#ffc93c';
const SKY = '#bfe6ff';

const box = (x: number, y: number, w: number, h: number, fill: string, r = 3) => <rect key={`${x},${y},${w},${h},${fill}`} x={x} y={y} width={w} height={h} rx={r} fill={fill} />;
const dot = (cx: number, cy: number, r: number, fill: string) => <circle cx={cx} cy={cy} r={r} fill={fill} />;
const line = (d: string, stroke = INK, w = 2.6) => <path d={d} fill="none" stroke={stroke} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" />;

const face = (skin: string, hair: string, top: string, extra: ReactNode = null) => (
  <>
    <path d="M6 45c1.5-8 8.5-11.5 18-11.500S40.5 37 42 45z" fill={top} />
    {dot(24, 21, 13, skin)}
    <path d="M10.5 20C10 9.5 16.5 5.5 24 5.500S38 9.5 37.5 20c-3-5.5-7-7.5-13.5-7.500S13.5 14.5 10.5 20z" fill={hair} />
    {dot(19, 22, 1.8, INK)}
    {dot(29, 22, 1.8, INK)}
    {line('M20.5 27.500c2 2 5 2 7 0', INK, 2)}
    {extra}
  </>
);

const THINGS: Record<ThingId, ReactNode> = {
  pc: (
    <>
      {box(2, 8, 30, 23, INK, 4)}
      {box(5, 11, 24, 17, SKY, 2)}
      {box(12, 31, 10, 5, SIDE, 1)}
      {box(8, 36, 18, 4, INK, 2)}
      {box(35, 8, 11, 32, '#3a4384', 3)}
      {box(37.5, 12, 6, 2.5, SIDE, 1)}
      {dot(40.5, 34, 1.8, GREEN)}
    </>
  ),
  laptop: (
    <>
      {box(8, 9, 32, 23, INK, 4)}
      {box(11, 12, 26, 17, SKY, 2)}
      <path d="M3 34h42l-3 6H6z" fill={SIDE} />
      {box(19, 34, 10, 2.4, '#9aa5d3', 1)}
    </>
  ),
  phone: (
    <>
      {box(13, 3, 22, 42, INK, 6)}
      {box(16, 8, 16, 29, SKY, 2)}
      {box(20.5, 39.5, 7, 2.2, SIDE, 1)}
    </>
  ),
  you: face('#e8bd98', '#2c2f5e', BLUE, (
    <>
      {line('M10.5 22a13.5 13.5 0 0 1 27 0', INK, 2.6)}
      {box(7.5, 19, 5.5, 8.5, INK, 2.6)}
      {box(35, 19, 5.5, 8.5, INK, 2.6)}
    </>
  )),
  user: face('#d9a47e', '#4a2f2a', GREEN),
  boss: face('#f3cdb0', '#c9c6d6', '#3b4170', <path d="M24 34l3 3-3 8-3-8z" fill={RED} />),
  thief: face('#e2ab84', INK, '#4a4f7c', <>{box(12, 18.5, 24, 7, INK, 3)}{dot(19, 22, 2, PAPER)}{dot(29, 22, 2, PAPER)}</>),
  router: (
    <>
      {line('M12 24 8 7M36 24l4-17', INK, 3.2)}
      {box(5, 22, 38, 17, VIOLET, 5)}
      {box(5, 34, 38, 5, '#5a3df0', 3)}
      {dot(13, 29, 2.2, '#9dffcb')}
      {dot(20, 29, 2.2, '#9dffcb')}
      {dot(27, 29, 2.2, SUN)}
    </>
  ),
  switch: (
    <>
      {box(3, 15, 42, 20, '#3a4384', 4)}
      {[7, 14, 21, 28, 35].map((x) => (
        <g key={x}>
          {box(x, 21, 5.5, 5.5, INK, 1)}
          {dot(x + 2.7, 30.5, 1.3, x % 2 ? '#9dffcb' : SUN)}
        </g>
      ))}
    </>
  ),
  ap: (
    <>
      {line('M11 17a18 18 0 0 1 26 0M16.5 22.500a10.5 10.5 0 0 1 15 0', BLUE, 3.4)}
      <ellipse cx="24" cy="35" rx="17" ry="7.5" fill={SIDE} />
      <ellipse cx="24" cy="33" rx="17" ry="7.5" fill={PAPER} />
      {dot(24, 33, 2.2, GREEN)}
    </>
  ),
  modem: (
    <>
      {box(9, 6, 30, 36, INK, 5)}
      {[13, 19, 25, 31].map((y, i) => (
        <g key={y}>{dot(16, y, 2, i === 3 ? SUN : '#59e39a')}{box(21, y - 1.2, 12, 2.4, '#4a5288', 1)}</g>
      ))}
    </>
  ),
  cloud: (
    <>
      <path d="M13 38a9.5 9.5 0 0 1-1-18.900A13 13 0 0 1 36.5 17 10.7 10.7 0 0 1 36 38z" fill={SIDE} />
      <path d="M13 35a9.5 9.5 0 0 1-1-18.900A13 13 0 0 1 36.5 14 10.7 10.7 0 0 1 36 35z" fill={PAPER} />
    </>
  ),
  internet: (
    <>
      {dot(24, 24, 19, BLUE)}
      <path d="M11 13c5-1 8 2 7 6s-6 3-6 8 4 6 3 11A19 19 0 0 1 11 13zM30 6.500c-2 4 1 6 5 6.500s3 5 0 7-7 1-7 5 6 3 6 7-2 5-1 8A19 19 0 0 0 30 6.500z" fill="#59d98f" />
    </>
  ),
  server: (
    <>
      {box(8, 4, 32, 40, '#2b3268', 4)}
      {[9, 20, 31].map((y) => (
        <g key={y}>
          {box(12, y, 24, 8, '#525da6', 2)}
          {dot(17, y + 4, 1.7, '#59e39a')}
          {box(23, y + 3, 10, 2, '#8b96d6', 1)}
        </g>
      ))}
    </>
  ),
  dns: (
    <>
      {box(8, 5, 33, 39, DEEP, 4)}
      {box(8, 5, 33, 34, BLUE, 4)}
      {box(8, 5, 6, 34, DEEP, 2)}
      {box(18, 11, 18, 11, PAPER, 2)}
      {line('M21.5 16.500h11', INK, 2.4)}
      {line('M19 28h16M19 33h10', '#9dbbff', 2.2)}
    </>
  ),
  dhcp: (
    <>
      <path d="M8 14 24 4l16 10v26a4 4 0 0 1-4 4H12a4 4 0 0 1-4-4z" fill={ORANGE} />
      {dot(24, 13.5, 3, PAPER)}
      {box(13, 21, 22, 17, PAPER, 3)}
      {line('M20.5 25v9M27.5 25v9M17.5 27.500h13M17.5 31.500h13', INK, 2)}
    </>
  ),
  dc: (
    <>
      {box(6, 8, 26, 36, '#2b3268', 4)}
      {[13, 23, 33].map((y) => (
        <g key={y}>{box(9.5, y, 19, 7, '#525da6', 2)}{dot(14, y + 3.5, 1.5, '#59e39a')}</g>
      ))}
      {dot(35, 15, 8, SUN)}
      {dot(35, 15, 3, INK)}
      <path d="M33.3 21h3.400v17l-3.4 3-3-3 1.8-2-1.8-2 3-2z" fill={SUN} />
    </>
  ),
  web: (
    <>
      {box(3, 7, 42, 35, INK, 5)}
      {box(6, 16, 36, 23, PAPER, 2)}
      {dot(9.5, 11.5, 1.6, RED)}
      {dot(14.5, 11.5, 1.6, SUN)}
      {box(19, 9.7, 21, 3.8, '#4a5288', 1.9)}
      {box(10, 20, 13, 10, SKY, 1)}
      {line('M27 21.500h11M27 26h11M10 34.500h28', SIDE, 2.2)}
    </>
  ),
  mail: (
    <>
      {box(4, 12, 40, 28, SIDE, 4)}
      {box(4, 9, 40, 28, PAPER, 4)}
      {line('m7 13 17 13 17-13', INK, 2.8)}
    </>
  ),
  printer: (
    <>
      {box(12, 4, 24, 14, PAPER, 2)}
      {box(4, 15, 40, 20, '#525da6', 5)}
      {box(4, 29, 40, 6, '#3a4384', 3)}
      {box(12, 27, 24, 17, PAPER, 2)}
      {line('M16 33h16M16 38h10', SIDE, 2.2)}
      {dot(37.5, 21, 2, '#59e39a')}
    </>
  ),
  queue: (
    <>
      {[4, 11, 18].map((x, i) => box(x, 5 + i * 4, 23, 29, [SIDE, '#dfe5f8', PAPER][i]!, 3))}
      {line('M23 20h13M23 26h13M23 32h8', INK, 2.2)}
    </>
  ),
  disk: (
    <>
      {box(7, 5, 34, 39, '#9aa5d3', 5)}
      {box(7, 5, 34, 35, SIDE, 5)}
      {dot(24, 20, 10.5, PAPER)}
      {dot(24, 20, 3, INK)}
      {line('M33 34 26 24', INK, 3)}
    </>
  ),
  ram: (
    <>
      {box(3, 13, 42, 20, GREEN, 3)}
      {[7, 15.5, 26, 34.5].map((x) => box(x, 17, 6.5, 9, INK, 1))}
      <path d="M5 33h17v5H5zM25 33h18v5H25z" fill={SUN} />
    </>
  ),
  cpu: (
    <>
      {line('M15 3v42M24 3v42M33 3v42M3 15h42M3 24h42M3 33h42', SUN, 2.6)}
      {box(8, 8, 32, 32, '#2b3268', 4)}
      {box(14, 14, 20, 20, SIDE, 3)}
      {dot(18, 18, 1.6, INK)}
    </>
  ),
  chip: (
    <>
      {box(3, 5, 42, 38, GREEN, 4)}
      {box(8, 10, 14, 14, SIDE, 2)}
      {box(27, 9, 3.5, 20, INK, 1)}
      {box(33.5, 9, 3.5, 20, INK, 1)}
      {box(8, 31, 27, 4, SUN, 1)}
      {line('M22 17h5M15 24v7', '#9dffcb', 1.8)}
    </>
  ),
  app: (
    <>
      {box(6, 6, 36, 38, '#5a3df0', 9)}
      {box(6, 6, 36, 34, VIOLET, 9)}
      {line('M17 23.500l5 5 10-11', PAPER, 4)}
    </>
  ),
  file: (
    <>
      <path d="M10 4h19l10 10v28a3 3 0 0 1-3 3H10a3 3 0 0 1-3-3V7a3 3 0 0 1 3-3z" fill={PAPER} />
      <path d="M29 4l10 10H29z" fill={SIDE} />
      {line('M14 22h18M14 29h18M14 36h11', BLUE, 2.4)}
    </>
  ),
  folder: (
    <>
      <path d="M4 11a4 4 0 0 1 4-4h11l5 5h16a4 4 0 0 1 4 4v22a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4z" fill="#e39a0c" />
      {box(4, 17, 40, 25, SUN, 4)}
    </>
  ),
  lock: (
    <>
      {line('M15 22v-7a9 9 0 0 1 18 0v7', INK, 4.5)}
      {box(8, 21, 32, 23, '#e39a0c', 5)}
      {box(8, 21, 32, 20, SUN, 5)}
      {dot(24, 30, 3, INK)}
      {line('M24 30v5', INK, 3)}
    </>
  ),
  key: (
    <>
      {dot(15, 24, 11, SUN)}
      {dot(13, 24, 3.6, INK)}
      <path d="M25 21h19v6h-4v5h-5v-5h-3v4h-4v-4h-3z" fill={SUN} />
    </>
  ),
  shield: (
    <>
      <path d="M24 3 7 9v13c0 11 7 18.5 17 23 10-4.5 17-12 17-23V9z" fill={DEEP} />
      <path d="M24 3 7 9v11c0 11 7 18 17 22 10-4 17-11 17-22V9z" fill={BLUE} />
      {line('m16.5 23 5.5 5.5 10-11', PAPER, 4)}
    </>
  ),
  wall: (
    <>
      {box(3, 8, 42, 33, '#a5183a', 3)}
      {([[3, 8, 18], [23, 8, 22], [3, 17, 9], [14, 17, 19], [35, 17, 10], [3, 26, 18], [23, 26, 22]] as const).map(([x, y, w]) => (
        <rect key={`${x}${y}`} x={x} y={y} width={w} height={7} rx={1.5} fill={RED} />
      ))}
    </>
  ),
  power: (
    <>
      {dot(24, 26, 19, '#1f8f52')}
      {dot(24, 24, 19, GREEN)}
      <path d="M27 9 14 27h8l-2 12 14-18h-8z" fill={PAPER} />
    </>
  ),
  windows: (
    <>
      {box(3, 6, 42, 32, INK, 4)}
      {box(6, 9, 36, 26, '#7fb7ff', 2)}
      {box(6, 29, 36, 6, '#2b3268', 1)}
      {dot(18, 32, 1.7, SUN)}
      {dot(24, 32, 1.7, PAPER)}
      {dot(30, 32, 1.7, '#59e39a')}
      {box(11, 13, 15, 11, PAPER, 1.5)}
      {box(17, 38, 14, 5, SIDE, 1.5)}
    </>
  ),
  ticket: (
    <>
      <path d="M4 13a3 3 0 0 1 3-3h34a3 3 0 0 1 3 3v7a4 4 0 0 0 0 8v7a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3v-7a4 4 0 0 0 0-8z" fill={ORANGE} />
      {line('M31 14v20', PAPER, 2.2)}
      {line('M12 19h12M12 24h12M12 29h7', PAPER, 2.6)}
    </>
  ),
  desk: (
    <>
      {line('M9 27v-4a15 15 0 0 1 30 0v4', INK, 4)}
      {box(4, 24, 10, 15, BLUE, 4)}
      {box(34, 24, 10, 15, BLUE, 4)}
      {line('M39 39c0 4-4 5.5-10 5.5', INK, 2.8)}
      {dot(27.5, 44, 2.8, RED)}
    </>
  ),
  gear: (
    <>
      {[0, 45, 90, 135].map((a) => (
        <rect key={a} x="19.5" y="3" width="9" height="42" rx="3" fill="#6d78bd" transform={`rotate(${a} 24 24)`} />
      ))}
      {dot(24, 24, 15, '#6d78bd')}
      {dot(24, 24, 6.5, PAPER)}
    </>
  ),
  bug: (
    <>
      {line('M9 14l7 6M39 14l-7 6M5 27h10M43 27H33M9 41l8-7M39 41l-8-7', INK, 3)}
      <ellipse cx="24" cy="28" rx="11.5" ry="15" fill={RED} />
      {dot(24, 13, 7, INK)}
      {line('M24 17v25', '#a5183a', 2.4)}
      {dot(19, 27, 2.2, INK)}
      {dot(29.5, 32, 2.2, INK)}
    </>
  ),
  clock: (
    <>
      {dot(24, 25, 19.5, INK)}
      {dot(24, 24, 16.5, PAPER)}
      {line('M24 14v10.500l7 4', RED, 3.2)}
    </>
  ),
  box: (
    <>
      <path d="M4 15 24 5l20 10v20L24 45 4 35z" fill="#c98d52" />
      <path d="M4 15 24 25l20-10v20L24 45 4 35z" fill={BROWN} />
      <path d="M24 25 44 15v20L24 45z" fill="#7d5033" />
      <path d="m14 10 20 10v7l5-2.500V17.500L19 7.500z" fill="#ffe0b0" />
    </>
  ),
};

/** One of the little drawings, 48 units square. */
export function Thing({ id, size = 48 }: { id: ThingId; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden="true">
      {THINGS[id]}
    </svg>
  );
}
export const thing = (id: ThingId): ReactNode => THINGS[id];
