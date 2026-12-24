import { Color } from 'three';

export const INK = '#1b1e3c';
export const PAPER = '#ffffff';

/** T568B wire colours. The whole identity hangs off these four. */
export const WIRE = { orange: '#ff8a1f', green: '#2fb36b', blue: '#2f6bff', brown: '#94613f' } as const;
export const RED = '#ea3355';

export const PRIORITY_COLORS: Record<number, string> = {
  1: RED,
  2: WIRE.orange,
  3: WIRE.blue,
  4: WIRE.green,
  5: WIRE.brown,
};

export interface SkyStop {
  at: number;
  sky: string;
  sun: string;
  sunPower: number;
  fill: number;
  lamps: number;
}

/** The sky is the clock. Minutes since midnight. */
const STOPS: SkyStop[] = [
  { at: 450, sky: '#ffc9c2', sun: '#ffd9b8', sunPower: 1.9, fill: 1.55, lamps: 0.95 },
  { at: 495, sky: '#ffd9c4', sun: '#ffe3c4', sunPower: 2.1, fill: 1.65, lamps: 0.95 },
  { at: 570, sky: '#c6e6f6', sun: '#fff3e0', sunPower: 2.2, fill: 1.75, lamps: 0.95 },
  { at: 720, sky: '#a5dbf8', sun: '#ffffff', sunPower: 2.25, fill: 1.8, lamps: 0.92 },
  { at: 900, sky: '#bfe1f2', sun: '#fff0d2', sunPower: 2.15, fill: 1.7, lamps: 0.95 },
  { at: 975, sky: '#ffd796', sun: '#ffd08a', sunPower: 2.1, fill: 1.5, lamps: 1 },
  { at: 1025, sky: '#ff9f80', sun: '#ffab7a', sunPower: 1.8, fill: 1.25, lamps: 1.1 },
  { at: 1070, sky: '#7a6cc4', sun: '#c79bff', sunPower: 0.9, fill: 0.95, lamps: 1.35 },
  { at: 1110, sky: '#262a5c', sun: '#8fa0ff', sunPower: 0.55, fill: 0.7, lamps: 1.6 },
];

export const NIGHT: SkyStop = { at: 0, sky: '#13152f', sun: '#5a68c8', sunPower: 0.35, fill: 0.3, lamps: 0 };

const a = new Color();
const b = new Color();
const mixHex = (x: string, y: string, k: number) => `#${a.set(x).lerp(b.set(y), k).getHexString()}`;

export function skyAt(minutes: number): SkyStop {
  const first = STOPS[0]!;
  const last = STOPS[STOPS.length - 1]!;
  if (minutes <= first.at) return first;
  if (minutes >= last.at) return last;
  const i = STOPS.findIndex((s) => s.at > minutes);
  const from = STOPS[i - 1]!;
  const to = STOPS[i]!;
  return mixSky(from, to, (minutes - from.at) / (to.at - from.at));
}

export function mixSky(from: SkyStop, to: SkyStop, k: number): SkyStop {
  const n = (x: number, y: number) => x + (y - x) * k;
  return {
    at: n(from.at, to.at),
    sky: mixHex(from.sky, to.sky, k),
    sun: mixHex(from.sun, to.sun, k),
    sunPower: n(from.sunPower, to.sunPower),
    fill: n(from.fill, to.fill),
    lamps: n(from.lamps, to.lamps),
  };
}

/** True when white text reads better on this background. */
export function isDark(hex: string): boolean {
  a.set(hex);
  return 0.2126 * a.r + 0.7152 * a.g + 0.0722 * a.b < 0.24;
}
