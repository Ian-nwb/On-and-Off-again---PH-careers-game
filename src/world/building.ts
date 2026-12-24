import {
  CanvasTexture,
  Color,
  Group,
  InstancedMesh,
  Matrix4,
  Mesh,
  MeshBasicMaterial,
  type MeshLambertMaterial,
  Object3D,
  PlaneGeometry,
  SRGBColorSpace,
  Vector3,
} from 'three';
import type { FloorId } from '../game/engine/types';
import { type Glow, Kit, roomMaterial } from './kit';
import { INK, PAPER, RED, WIRE } from './palette';
import { type CastId, Character } from './people';

export const FLOOR_H = 2.6;
export const HALF_W = 4.2;
export const HALF_D = 2.3;

export const FLOOR_Y: Record<FloorId, number> = { b1: -2.6, f1: 0, f2: 2.6, f3: 5.2, f4: 7.8, f5: 10.4, remote: 0 };

export interface Theme {
  wall: string;
  side: string;
  carpet: string;
  desk: string;
}

const THEMES: Record<Exclude<FloorId, 'remote'>, Theme> = {
  f5: { wall: '#cbb8ff', side: '#b7a1fb', carpet: '#8f7be0', desk: '#5b3f8f' },
  f4: { wall: '#ffb9cc', side: '#ffa3bb', carpet: '#f284a2', desk: '#ffffff' },
  f3: { wall: '#a9e6c8', side: '#92d9b6', carpet: '#66bd95', desk: '#f0b98a' },
  f2: { wall: '#ffe083', side: '#ffd460', carpet: '#e9a83c', desk: '#ffffff' },
  f1: { wall: '#ffbf97', side: '#ffad7d', carpet: '#d98760', desk: '#fff4e8' },
  b1: { wall: '#4a55a0', side: '#3f4990', carpet: '#2e3672', desk: '#8fa0e8' },
};

export interface Seat {
  pos: Vector3;
  turn: number;
  floor: FloorId;
}

const seat = (floor: FloorId, x: number, z: number, turn = -0.42): Seat => ({
  floor,
  pos: new Vector3(x, FLOOR_Y[floor], z),
  turn,
});

/** Two little rooms float next to the tower for the people who are not in it. */
export const PODS: Record<'hana' | 'owen', Vector3> = {
  hana: new Vector3(-13, 8.2, 0.4),
  owen: new Vector3(-13, 3.4, 0.4),
};

export const SEATS: Record<Exclude<CastId, 'jonas'>, Seat> = {
  victoria: seat('f5', -2.55, -0.5),
  arturo: seat('f5', 0.25, -0.65),
  priya: seat('f5', 2.65, -0.35),
  theo: seat('f4', -2.55, -0.5),
  bea: seat('f4', 0.1, -0.6),
  cora: seat('f3', -2.75, -0.5),
  ramon: seat('f3', -0.45, -0.6),
  nina: seat('f3', 1.75, -0.6),
  dennis: seat('f2', -2.75, -0.5),
  marco: seat('f2', -0.35, -0.6),
  jaz: seat('f2', 2.0, -0.5),
  fe: seat('f1', -2.45, -0.45),
  dong: seat('f1', 1.0, -0.55),
  you: seat('b1', -0.5, -0.55),
  mags: seat('b1', 1.55, -0.6),
  hana: { floor: 'remote', pos: PODS.hana.clone().add(new Vector3(-0.15, 0, -0.35)), turn: -0.35 },
  owen: { floor: 'remote', pos: PODS.owen.clone().add(new Vector3(0.05, 0.02, -0.3)), turn: -0.35 },
};

/** Where walk-ups stand: at the IT counter in the basement. */
export const COUNTER: Seat = seat('b1', -2.6, 0.75, -0.3);

/* --------------------------------------------------------------- textures */

function canvasTexture(w: number, h: number, draw: (c: CanvasRenderingContext2D) => void): CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  draw(canvas.getContext('2d')!);
  const t = new CanvasTexture(canvas);
  t.colorSpace = SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

export function label(text: string, w: number, h: number, options: { bg?: string; fg?: string; size?: number } = {}): Mesh {
  const px = 160;
  const map = canvasTexture(Math.round(w * px), Math.round(h * px), (c) => {
    const { width, height } = c.canvas;
    if (options.bg) {
      c.fillStyle = options.bg;
      c.fillRect(0, 0, width, height);
    }
    c.fillStyle = options.fg ?? INK;
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.font = `400 ${Math.round(height * (options.size ?? 0.66))}px "Bagel Fat One", "Arial Black", sans-serif`;
    c.fillText(text, width / 2, height * 0.54, width * 0.94);
  });
  return new Mesh(new PlaneGeometry(w, h), new MeshBasicMaterial({ map, transparent: !options.bg, toneMapped: false }));
}

/** Pale window layout; tinted per screen through the instance colour. */
export const screenTexture = () =>
  canvasTexture(128, 80, (c) => {
    c.fillStyle = '#ffffff';
    c.fillRect(0, 0, 128, 80);
    c.fillStyle = '#c9d3ea';
    c.fillRect(0, 0, 128, 12);
    c.fillRect(8, 20, 34, 52);
    c.fillStyle = '#dbe3f4';
    for (let i = 0; i < 6; i++) c.fillRect(50, 20 + i * 9, 40 + ((i * 23) % 30), 5);
  });

/* -------------------------------------------------------------- furniture */

const SCREEN_TURN = -1.04;

export class Room {
  readonly kit = new Kit();
  readonly screens: { at: Vector3; turn: number; owner: string | null }[] = [];

  constructor(readonly theme: Theme) {}

  desk(s: Pick<Seat, 'pos' | 'turn'>, owner: string | null, options: { wide?: boolean; second?: boolean; clutter?: number } = {}) {
    const { kit, theme } = this;
    const w = options.wide ? 1.75 : 1.5;
    kit.at(s.pos.x, s.pos.y, s.pos.z, s.turn);
    kit.box(w, 0.07, 0.74, 0.08, 0.72, 0.62, theme.desk);
    kit.box(0.07, 0.68, 0.66, -w / 2 + 0.16, 0.35, 0.62, theme.desk).box(0.42, 0.62, 0.62, w / 2 - 0.2, 0.36, 0.62, theme.desk);
    kit.box(0.34, 0.02, 0.05, w / 2 - 0.2, 0.52, 0.94, INK, { r: 0 }).box(0.34, 0.02, 0.05, w / 2 - 0.2, 0.32, 0.94, INK, { r: 0 });
    // Chair
    kit.box(0.52, 0.09, 0.5, 0, 0.38, -0.02, INK).box(0.5, 0.56, 0.08, 0, 0.78, -0.3, INK, { rx: -0.1 });
    kit.cyl(0.04, 0.04, 0.3, 0, 0.2, 0, '#8088b5').cyl(0.26, 0.28, 0.05, 0, 0.05, 0, '#8088b5');
    // Keyboard, mouse, mug
    kit.box(0.42, 0.03, 0.15, -0.04, 0.77, 0.6, PAPER, { r: 0.01 }).box(0.07, 0.035, 0.1, 0.26, 0.77, 0.62, PAPER, { r: 0.015 });
    kit.cyl(0.05, 0.045, 0.11, -w / 2 + 0.2, 0.81, 0.78, [WIRE.orange, WIRE.blue, WIRE.green, RED][(options.clutter ?? 0) % 4]!);
    this.monitor(s, 0.56, 0.42, owner);
    if (options.second) this.monitor(s, 0.5, 0.78, null, 0.18);
    if ((options.clutter ?? 0) % 3 === 0) kit.at(s.pos.x, s.pos.y, s.pos.z, s.turn).box(0.24, 0.05, 0.3, -0.42, 0.78, 0.6, PAPER, { ry: 0.25, r: 0.005 });
    if ((options.clutter ?? 0) % 3 === 1) {
      kit.at(s.pos.x, s.pos.y, s.pos.z, s.turn).cyl(0.07, 0.05, 0.1, -0.5, 0.8, 0.55, '#e98b5b');
      kit.ball(0.1, -0.5, 0.92, 0.55, '#58c58a').ball(0.07, -0.44, 0.99, 0.55, '#6fd89c');
    }
    kit.at(0, 0, 0);
  }

  private monitor(s: Pick<Seat, 'pos' | 'turn'>, x: number, z: number, owner: string | null, lift = 0) {
    const { kit } = this;
    kit.at(s.pos.x, s.pos.y, s.pos.z, s.turn);
    kit.cyl(0.13, 0.15, 0.03, x, 0.77, z + 0.1, INK).cyl(0.03, 0.03, 0.2 + lift, x, 0.86 + lift / 2, z + 0.1, INK);
    kit.box(0.78, 0.5, 0.06, x, 1.13 + lift, z + 0.1, INK, { ry: SCREEN_TURN, r: 0.03 });
    const n = new Vector3(Math.sin(SCREEN_TURN), 0, Math.cos(SCREEN_TURN)).multiplyScalar(0.034);
    const at = new Vector3(x, 1.13 + lift, z + 0.1).add(n).applyAxisAngle(new Vector3(0, 1, 0), s.turn).add(s.pos);
    this.screens.push({ at, turn: SCREEN_TURN + s.turn, owner });
  }

  plant(x: number, y: number, z: number, size = 1) {
    this.kit.at(x, y, z).cyl(0.17 * size, 0.13 * size, 0.28 * size, 0, 0.14 * size, 0, PAPER);
    for (let i = 0; i < 7; i++) {
      const a = (i / 7) * Math.PI * 2;
      this.kit.ball(0.13 * size, Math.cos(a) * 0.13 * size, (0.45 + (i % 3) * 0.13) * size, Math.sin(a) * 0.13 * size, i % 2 ? '#3fae74' : '#5cc98d', 0.8, 1.5, 0.8);
    }
    this.kit.at(0, 0, 0);
  }

  frame(x: number, y: number, w: number, h: number, fill: string, border = PAPER) {
    this.kit.box(w, h, 0.05, x, y, -HALF_D + 0.1, border, { r: 0.02 }).box(w - 0.12, h - 0.12, 0.03, x, y, -HALF_D + 0.125, fill, { r: 0 });
  }

  window(x: number, y: number, w = 1.2, h = 1.1) {
    this.kit.box(w, h, 0.06, x, y, -HALF_D + 0.08, PAPER, { r: 0.03 });
    this.kit.box(w / 2 - 0.1, h - 0.14, 0.03, x - w / 4 + 0.015, y, -HALF_D + 0.115, '#dff4ff', { r: 0 });
    this.kit.box(w / 2 - 0.1, h - 0.14, 0.03, x + w / 4 - 0.015, y, -HALF_D + 0.115, '#dff4ff', { r: 0 });
  }

  boxes(x: number, y: number, z: number, layout: [number, number, number, number][]) {
    for (const [dx, dy, dz, s] of layout) {
      this.kit.box(s, s * 0.8, s, x + dx, y + dy + s * 0.4, z + dz, '#d9a066', { r: 0.02 });
      this.kit.box(s * 0.2, s * 0.81, s * 1.01, x + dx, y + dy + s * 0.4, z + dz, '#f2d2a4', { r: 0 });
    }
  }
}

/* ---------------------------------------------------------------- the lot */

export interface FloorView {
  id: FloorId;
  glow: Glow;
  material: MeshLambertMaterial;
  /** 0 = dark, 1 = lit. Tweened from outside. */
  power: number;
}

export interface Building {
  group: Group;
  floors: Record<FloorId, FloorView>;
  cast: Map<CastId, Character>;
  screens: InstancedMesh;
  screenOf: Map<CastId, number>;
  screenFloor: FloorId[];
  leds: InstancedMesh;
  gerald: Mesh;
  /** Everything that belongs to the two floating rooms. */
  pods: Object3D[];
  /** One present per promotion, in the order of the ranks. */
  presents: Mesh[];
}

export function buildBuilding(): Building {
  const group = new Group();
  const floors = {} as Record<FloorId, FloorView>;
  const rooms = {} as Record<FloorId, Room>;
  const cast = new Map<CastId, Character>();

  for (const id of ['b1', 'f1', 'f2', 'f3', 'f4', 'f5', 'remote'] as FloorId[]) {
    const glow: Glow = { value: new Color(0.3, 0.3, 0.3) };
    floors[id] = { id, glow, material: roomMaterial(glow), power: 1 };
    rooms[id] = new Room(id === 'remote' ? THEMES.f4 : THEMES[id]);
  }

  /* Shells */
  for (const id of ['b1', 'f1', 'f2', 'f3', 'f4', 'f5'] as const) {
    const { kit, theme } = rooms[id];
    const y = FLOOR_Y[id];
    const h = FLOOR_H - 0.24;
    kit.box(HALF_W * 2 + 0.36, 0.24, HALF_D * 2 + 0.36, 0, y - 0.12, 0, id === 'b1' ? '#dfe3f7' : PAPER, { r: 0.07 });
    kit.box(HALF_W * 2 - 0.06, 0.03, HALF_D * 2 - 0.06, 0, y + 0.012, 0, theme.carpet, { r: 0 });
    kit.box(HALF_W * 2, h, 0.14, 0, y + h / 2, -HALF_D, theme.wall, { r: 0.02 });
    kit.box(0.14, h, HALF_D * 2, HALF_W, y + h / 2, 0, theme.side, { r: 0.02 });
    kit.box(HALF_W * 2 - 0.1, 0.12, 0.05, 0, y + 0.08, -HALF_D + 0.09, PAPER, { r: 0 }).box(0.05, 0.12, HALF_D * 2 - 0.1, HALF_W - 0.09, y + 0.08, 0, PAPER, { r: 0 });
    // No column front left: that is where the camera looks in.
    kit.cyl(0.085, 0.085, h, -HALF_W + 0.1, y + h / 2, -HALF_D + 0.1, PAPER);
    kit.cyl(0.085, 0.085, h, HALF_W - 0.06, y + h / 2, HALF_D - 0.12, PAPER);
    // Lamps
    for (const x of [-2.4, 0.2, 2.8]) kit.cyl(0.01, 0.01, 0.22, x, y + h - 0.11, 0.55, INK, { seg: 5 }).cyl(0.1, 0.24, 0.13, x, y + h - 0.28, 0.55, '#fff6d8');
  }

  /* 5F: executives */
  {
    const r = rooms.f5;
    const y = FLOOR_Y.f5;
    r.desk(SEATS.victoria, 'victoria', { wide: true, clutter: 1 });
    r.desk(SEATS.arturo, 'arturo', { wide: true, clutter: 3 });
    r.desk(SEATS.priya, 'priya', { clutter: 2 });
    r.window(-2.5, y + 1.3, 1.5, 1.25);
    r.frame(-0.1, y + 1.45, 1.1, 0.8, '#ff8fab');
    r.kit.ball(0.2, -0.25, y + 1.45, -HALF_D + 0.13, '#ffd45c', 1, 1, 0.1).box(0.7, 0.12, 0.03, -0.1, y + 1.2, -HALF_D + 0.15, WIRE.blue, { r: 0 });
    r.window(2.4, y + 1.3, 1.5, 1.25);
    r.plant(3.75, y, 1.7, 1.35);
    r.plant(-3.8, y, -1.7, 1.2);
    r.kit.cyl(1.05, 1.05, 0.03, -2.4, y + 0.035, 1.1, '#e7dcff', { seg: 28 });
  }

  /* 4F: marketing */
  {
    const r = rooms.f4;
    const y = FLOOR_Y.f4;
    r.desk(SEATS.theo, 'theo', { wide: true, second: true, clutter: 0 });
    r.desk(SEATS.bea, 'bea', { clutter: 1 });
    for (const [x, dy, c] of [
      [-3.1, 0.2, '#ffd45c'],
      [-2.55, 0.32, '#ffffff'],
      [-2.0, 0.12, '#7fb7ff'],
      [-2.85, -0.28, '#ffffff'],
      [-2.25, -0.3, '#7fe0c3'],
    ] as const)
      r.kit.box(0.44, 0.36, 0.03, x, y + 1.5 + dy, -HALF_D + 0.1, c, { r: 0, rz: x * 0.05 });
    r.window(0.4, y + 1.35, 1.4, 1.1);
    // Lounge
    r.kit.ball(0.55, 2.55, y + 0.34, 0.75, '#7b5cff', 1.1, 0.7, 1).ball(0.3, 2.72, y + 0.72, 0.55, '#7b5cff', 1.1, 0.8, 0.8);
    r.kit.ball(0.5, 3.45, y + 0.3, -0.35, '#ffd45c', 1.1, 0.7, 1);
    r.kit.cyl(0.32, 0.32, 0.05, 3.4, y + 0.42, 1.35, PAPER).cyl(0.04, 0.04, 0.4, 3.4, y + 0.21, 1.35, INK);
    r.plant(1.75, y, -1.75, 1.3);
    r.frame(2.9, y + 1.5, 1.5, 0.85, INK, PAPER);
    r.kit.ball(0.17, 2.9, y + 1.5, -HALF_D + 0.15, WIRE.orange, 1, 1, 0.1);
  }

  /* 3F: finance, people, and Gerald */
  const geraldAt = new Vector3(3.35, FLOOR_Y.f3, 0.95);
  {
    const r = rooms.f3;
    const y = FLOOR_Y.f3;
    r.desk(SEATS.cora, 'cora', { clutter: 0 });
    r.desk(SEATS.ramon, 'ramon', { clutter: 3 });
    r.desk(SEATS.nina, 'nina', { clutter: 1 });
    for (let i = 0; i < 3; i++) {
      const x = -3.55 + i * 0.62;
      r.kit.box(0.56, 1.15, 0.46, x, y + 0.6, -1.92, '#7d8fd6');
      for (let d = 0; d < 3; d++) r.kit.box(0.44, 0.29, 0.03, x, y + 0.27 + d * 0.35, -1.68, '#98a8e6', { r: 0.01 }).box(0.16, 0.03, 0.04, x, y + 0.32 + d * 0.35, -1.66, PAPER, { r: 0 });
    }
    r.window(-0.6, y + 1.4, 1.5, 1.05);
    r.frame(1.5, y + 1.5, 1.0, 0.75, PAPER, '#ff8a1f');
    r.kit.box(0.12, 0.2, 0.03, 1.25, y + 1.36, -HALF_D + 0.15, WIRE.blue, { r: 0 }).box(0.12, 0.32, 0.03, 1.45, y + 1.42, -HALF_D + 0.15, WIRE.green, { r: 0 }).box(0.12, 0.44, 0.03, 1.65, y + 1.48, -HALF_D + 0.15, WIRE.orange, { r: 0 });
    r.plant(3.8, y, -1.75, 1.15);
    // Gerald
    r.kit.at(geraldAt.x, geraldAt.y, geraldAt.z, -0.95);
    r.kit.box(0.98, 0.5, 0.78, 0, 0.27, 0, '#c9cfe8').box(0.9, 0.14, 0.05, 0, 0.36, 0.4, '#aab3d6', { r: 0.01 }).box(0.9, 0.14, 0.05, 0, 0.17, 0.4, '#aab3d6', { r: 0.01 });
    r.kit.box(1.02, 0.46, 0.8, 0, 0.77, 0, PAPER).box(0.96, 0.09, 0.74, 0, 1.06, 0, '#4b5388').box(0.62, 0.03, 0.4, -0.1, 0.78, 0.5, '#aab3d6', { rx: 0.12, r: 0.01 });
    r.kit.at(0, 0, 0);
  }

  /* 2F: sales */
  {
    const r = rooms.f2;
    const y = FLOOR_Y.f2;
    r.desk(SEATS.dennis, 'dennis', { clutter: 0 });
    r.desk(SEATS.marco, 'marco', { clutter: 3 });
    r.desk(SEATS.jaz, 'jaz', { clutter: 1 });
    r.frame(-2.4, y + 1.45, 2.0, 1.0, PAPER, '#8088b5');
    for (let i = 0; i < 5; i++) r.kit.box(0.2, 0.12 + i * 0.13, 0.03, -3.05 + i * 0.32, y + 1.08 + (0.12 + i * 0.13) / 2, -HALF_D + 0.15, i === 4 ? RED : WIRE.blue, { r: 0 });
    r.window(0.55, y + 1.4, 1.3, 1.05);
    // Sales gong
    r.kit.box(0.07, 1.1, 0.07, 2.35, y + 0.56, -1.75, INK).box(0.07, 1.1, 0.07, 3.15, y + 0.56, -1.75, INK).box(0.95, 0.08, 0.08, 2.75, y + 1.1, -1.75, INK);
    r.kit.cyl(0.32, 0.32, 0.05, 2.75, y + 0.66, -1.75, '#ffc23d', { rx: Math.PI / 2, seg: 24 });
    // Coffee corner
    r.kit.box(0.8, 0.85, 0.5, 3.72, y + 0.44, 0.9, PAPER, { ry: -Math.PI / 2 }).box(0.42, 0.5, 0.36, 3.72, y + 1.13, 0.9, INK, { ry: -Math.PI / 2 }).box(0.03, 0.1, 0.2, 3.52, y + 1.22, 0.9, '#7fe0c3', { r: 0 });
  }

  /* 1F: front desk and dispatch */
  {
    const r = rooms.f1;
    const y = FLOOR_Y.f1;
    const { kit } = r;
    r.desk(SEATS.fe, 'fe', { wide: true, clutter: 1 });
    r.desk(SEATS.dong, 'dong', { clutter: 0 });
    kit.at(SEATS.fe.pos.x, y, SEATS.fe.pos.z, SEATS.fe.turn).box(2.0, 0.96, 0.1, 0.05, 0.49, 1.06, '#7b5cff').box(2.1, 0.07, 0.22, 0.05, 0.98, 1.06, PAPER);
    kit.ball(0.07, 0.6, 1.05, 1.06, '#ffc23d', 1, 0.7, 1).at(0, 0, 0);
    // Shelves of parcels
    for (const lvl of [0.35, 1.0, 1.65]) kit.box(1.9, 0.06, 0.62, 3.05, y + lvl, -1.88, '#6d78bd', { r: 0 });
    for (const x of [2.12, 3.98]) kit.box(0.06, 2.0, 0.6, x, y + 1.0, -1.88, '#6d78bd', { r: 0 });
    r.boxes(2.45, y + 0.38, -1.88, [[0, 0, 0, 0.5], [0.62, 0, 0, 0.42], [1.2, 0, 0, 0.5]]);
    r.boxes(2.45, y + 1.03, -1.88, [[0.05, 0, 0, 0.42], [0.6, 0, 0, 0.5], [1.15, 0, 0, 0.4]]);
    r.boxes(3.0, y + 0.03, 1.2, [[0, 0, 0, 0.7], [0.62, 0, 0.1, 0.52], [0.08, 0.56, 0, 0.5]]);
    // Roller door
    kit.box(1.7, 1.85, 0.07, -0.55, y + 0.95, -HALF_D + 0.1, '#e8ecfb', { r: 0.01 });
    for (let i = 0; i < 6; i++) kit.box(1.62, 0.03, 0.03, -0.55, y + 0.25 + i * 0.3, -HALF_D + 0.15, '#b9c2e2', { r: 0 });
    kit.box(0.9, 0.34, 0.04, -2.9, y + 1.75, -HALF_D + 0.1, PAPER, { r: 0.02 });
  }

  /* Basement: you live here */
  {
    const r = rooms.b1;
    const y = FLOOR_Y.b1;
    const { kit } = r;
    r.desk(SEATS.you, 'you', { wide: true, second: true, clutter: 0 });
    r.desk(SEATS.mags, 'mags', { clutter: 1 });
    // Counter for walk-ups
    kit.at(-2.95, y, -0.55, 0.25).box(1.9, 0.92, 0.5, 0, 0.47, 0, WIRE.orange).box(2.0, 0.08, 0.62, 0, 0.96, 0, PAPER).at(0, 0, 0);
    // Racks
    for (const x of [2.95, 3.68]) {
      kit.box(0.66, 2.05, 0.72, x, y + 1.05, -1.72, '#1f2450');
      for (let i = 0; i < 8; i++) kit.box(0.54, 0.16, 0.03, x, y + 0.32 + i * 0.22, -1.35, i % 3 ? '#3a4384' : '#525da6', { r: 0 });
    }
    // Spare parts, and a sofa nobody ordered
    kit.box(1.5, 0.34, 0.66, 3.1, y + 0.24, 1.35, RED).box(1.5, 0.5, 0.2, 3.1, y + 0.55, 1.62, RED).box(0.2, 0.46, 0.66, 2.34, y + 0.34, 1.35, RED).box(0.2, 0.46, 0.66, 3.86, y + 0.34, 1.35, RED);
    kit.box(1.6, 0.05, 0.36, -2.8, y + 1.55, -2.05, PAPER, { r: 0 });
    for (let i = 0; i < 5; i++) kit.box(0.22, 0.26, 0.26, -3.4 + i * 0.3, y + 1.71, -2.05, ['#ffd45c', '#7fe0c3', '#ff8fab', '#7fb7ff', '#ffffff'][i]!, { r: 0.02 });
  }

  /* What a career leaves behind in a basement */
  const presents: Mesh[] = [];
  {
    const y = FLOOR_Y.b1;
    const GOLD = '#ffc93c';
    const present = (x: number, h: number, z: number, build: (kit: Kit) => void, turn = 0) => {
      const kit = new Kit();
      build(kit);
      const mesh = kit.bake(floors.b1.material);
      mesh.position.set(x, y + h, z);
      mesh.rotation.y = turn;
      mesh.visible = false;
      group.add(mesh);
      presents.push(mesh);
    };
    // A framed photo of your first ticket, on the counter
    present(-2.42, 1.0, -0.72, (k) => k.box(0.66, 0.54, 0.07, 0, 0.28, 0, GOLD, { rx: -0.14 }).box(0.52, 0.4, 0.05, 0, 0.28, 0.03, '#fff6d6', { r: 0, rx: -0.14 }).ball(0.11, 0, 0.32, 0.06, '#ff8fab', 1, 1, 0.3).box(0.28, 0.05, 0.03, 0, 0.16, 0.075, INK, { r: 0 }), 0.1);
    // A plant that would like more light than this
    present(-3.72, 0, 1.5, (k) => {
      k.cyl(0.3, 0.22, 0.42, 0, 0.21, 0, WIRE.blue, { seg: 16 });
      for (let i = 0; i < 7; i++) k.ball(0.26, Math.cos(i * 0.9) * 0.22, 0.72 + (i % 4) * 0.2, Math.sin(i * 0.9) * 0.16, i % 2 ? '#5cc98d' : '#3fae78', 0.8, 1.5, 0.6);
    });
    // A real lamp
    present(2.62, 0, 0.62, (k) => k.cyl(0.22, 0.26, 0.06, 0, 0.03, 0, PAPER, { seg: 18 }).cyl(0.03, 0.03, 1.2, 0, 0.62, 0, PAPER).cyl(0.2, 0.33, 0.38, 0, 1.36, 0, '#ffe083', { seg: 20 }));
    // A rug, so that it stops echoing
    present(-0.35, 0.03, 0.72, (k) => k.cyl(1.32, 1.32, 0.03, 0, 0, 0, '#ff8fab', { seg: 40 }).cyl(0.98, 0.98, 0.035, 0, 0.002, 0, '#ffe083', { seg: 40 }).cyl(0.62, 0.62, 0.04, 0, 0.004, 0, '#7fb7ff', { seg: 40 }));
    // The power sign from the old server room
    present(HALF_W - 0.16, 1.34, 0.95, (k) => k.ring(0.4, 0.07, 0, 0, 0, '#59ffa8', { arc: 5.1, rz: 2.16 }).box(0.14, 0.52, 0.12, 0, 0.24, 0, '#59ffa8', { r: 0.05 }), -Math.PI / 2);
    // Coffee that is not from the coffee machine
    present(-3.5, 1.0, -0.62, (k) => k.box(0.5, 0.56, 0.4, 0, 0.28, 0, RED).box(0.4, 0.16, 0.12, 0, 0.42, 0.22, INK, { r: 0.02 }).cyl(0.07, 0.06, 0.12, 0, 0.1, 0.26, PAPER).box(0.52, 0.05, 0.5, 0, 0.02, 0.05, INK, { r: 0.01 }));
    // The golden switch
    present(1.75, 0, 1.25, (k) => k.box(0.66, 0.5, 0.5, 0, 0.25, 0, PAPER).box(0.8, 0.44, 0.24, 0, 0.78, 0, '#d99a12').box(0.68, 0.34, 0.16, 0, 0.78, 0.08, GOLD, { ry: 0.12 }).box(0.05, 0.18, 0.03, -0.16, 0.78, 0.2, '#ffffff', { r: 0 }).ring(0.075, 0.02, 0.17, 0.78, 0.17, '#ffffff'));
  }

  /* Remote pods */
  const pods: Object3D[] = [];
  for (const id of ['hana', 'owen'] as const) {
    const base = PODS[id];
    const { kit } = rooms.remote;
    const wall = id === 'hana' ? '#bfe0ff' : '#ffd7b0';
    const side = id === 'hana' ? '#a5d0fb' : '#ffc592';
    kit.box(3.3, 0.22, 2.7, base.x, base.y - 0.11, base.z, PAPER, { r: 0.08 });
    kit.box(3.1, 0.03, 2.5, base.x, base.y + 0.012, base.z, id === 'hana' ? '#8dbbe8' : '#e29b62', { r: 0 });
    kit.box(3.2, 2.1, 0.12, base.x, base.y + 1.05, base.z - 1.28, wall).box(0.12, 2.1, 2.6, base.x + 1.56, base.y + 1.05, base.z, side);
    for (const [dx, dz, s] of [[-1.1, 0.3, 0.62], [-0.3, 0.6, 0.78], [0.7, 0.4, 0.7], [1.2, 0.2, 0.5], [0.2, -0.4, 0.7]] as const) kit.ball(s, base.x + dx, base.y - 0.5, base.z + dz, PAPER, 1.15, 0.62, 1);
    rooms.remote.desk(SEATS[id], id, { clutter: id === 'hana' ? 1 : 0 });
    if (id === 'hana') {
      kit.box(1.0, 0.8, 0.05, base.x - 0.5, base.y + 1.35, base.z - 1.2, PAPER, { r: 0.02 }).box(0.86, 0.66, 0.03, base.x - 0.5, base.y + 1.35, base.z - 1.17, '#e8f7ff', { r: 0 });
      // Cat
      kit.ball(0.17, base.x - 1.1, base.y + 0.17, base.z + 0.75, '#ffb24d', 1.4, 0.95, 1).ball(0.13, base.x - 1.3, base.y + 0.34, base.z + 0.82, '#ffb24d');
      kit.cyl(0, 0.045, 0.09, base.x - 1.37, base.y + 0.46, base.z + 0.82, '#ffb24d', { seg: 4 }).cyl(0, 0.045, 0.09, base.x - 1.24, base.y + 0.46, base.z + 0.82, '#ffb24d', { seg: 4 });
      kit.pill(0.04, 0.24, base.x - 0.82, base.y + 0.26, base.z + 0.7, '#ffb24d', { rz: -0.7 });
    } else {
      kit.box(1.1, 0.34, 1.3, base.x - 0.85, base.y + 0.2, base.z - 0.5, PAPER).box(1.12, 0.12, 0.9, base.x - 0.85, base.y + 0.4, base.z - 0.28, RED).box(0.8, 0.13, 0.3, base.x - 0.85, base.y + 0.44, base.z - 0.95, PAPER);
      kit.box(0.34, 0.5, 0.2, base.x + 1.1, base.y + 0.28, base.z + 0.85, WIRE.blue).box(0.14, 0.12, 0.03, base.x + 1.1, base.y + 0.58, base.z + 0.85, INK, { r: 0 });
    }
  }

  /* Roof, sign, ground */
  const outside = new Kit();
  const top = FLOOR_Y.f5 + FLOOR_H;
  outside.box(HALF_W * 2 + 0.5, 0.3, HALF_D * 2 + 0.5, 0, top - 0.06, 0, PAPER, { r: 0.08 });
  outside.box(HALF_W * 2 + 0.1, 0.05, HALF_D * 2 + 0.1, 0, top + 0.1, 0, '#c6cdeb', { r: 0 });
  for (const x of [-2.3, 0, 2.3]) outside.box(0.1, 0.55, 0.1, x, top + 0.35, 1.7, INK, { r: 0 });
  outside.box(6.5, 1.15, 0.16, 0, top + 1.05, 1.7, INK, { r: 0.08 });
  outside.box(1.1, 0.62, 0.9, 2.9, top + 0.42, -1.0, '#e6eafb').cyl(0.32, 0.32, 0.06, 2.9, top + 0.76, -1.0, '#9aa5d3', { seg: 20 });
  outside.box(0.8, 0.5, 0.7, 1.55, top + 0.36, -1.3, '#e6eafb');
  outside.cyl(0.03, 0.04, 2.4, -3.3, top + 1.2, -1.4, INK).cyl(0.42, 0.06, 0.22, -3.0, top + 1.5, -1.2, PAPER, { rz: 0.9, rx: 0.3, seg: 20 }).ball(0.08, -3.3, top + 2.45, -1.4, RED);
  const roofGlow: Glow = { value: new Color(0.08, 0.08, 0.08) };
  group.add(outside.bake(roomMaterial(roofGlow)));

  const sign = label('MOSTLY FREIGHT', 6.2, 0.92, { fg: '#ffffff', size: 0.72 });
  sign.position.set(0, top + 1.05, 1.79);
  group.add(sign);

  const ground = new Kit();
  const soil = ['#8a6a5a', '#7a5a50', '#6b4c48'];
  // The left block stops early so the camera can see into the basement.
  for (const [x, w, z, d] of [[-5.35, 1.9, -2.0, 1.8], [5.35, 1.9, -0.1, 5.6]] as const) {
    ground.box(w, 0.3, d, x, -0.15, z, '#a7dd8f', { r: 0.06 });
    soil.forEach((c, i) => ground.box(w - 0.04, 0.86, d - 0.1, x, -0.72 - i * 0.84, z, c, { r: 0.03 }));
  }
  ground.box(12.6, 0.3, 0.6, 0, -0.15, -2.75, '#a7dd8f', { r: 0.05 });
  soil.forEach((c, i) => ground.box(12.5, 0.86, 0.5, 0, -0.72 - i * 0.84, -2.75, c, { r: 0.02 }));
  ground.box(12.62, 0.3, 5.62, 0, -2.99, -0.1, '#5a3f42', { r: 0.06 });
  for (const [x, z, r] of [[-5.45, -2.0, 0.95], [5.6, -1.2, 1.1], [5.3, 1.0, 0.6]] as const) {
    ground.cyl(0.1 * r, 0.14 * r, 1.1 * r, x, 0.5 * r, z, '#94613f');
    ground.ball(0.62 * r, x, 1.45 * r, z, '#5cc98d').ball(0.45 * r, x + 0.35 * r, 1.2 * r, z + 0.2, '#74d99f').ball(0.42 * r, x - 0.34 * r, 1.25 * r, z + 0.1, '#4dbb80');
  }
  ground.cyl(0.06, 0.08, 2.3, 5.0, 1.15, 2.3, INK).ball(0.17, 5.0, 2.35, 2.3, '#fff1b8');
  group.add(ground.bake(roomMaterial({ value: new Color(0.05, 0.05, 0.05) })));

  /* Bake rooms and seat everyone */
  for (const id of Object.keys(floors) as FloorId[]) {
    const mesh = rooms[id].kit.bake(floors[id].material);
    if (id === 'remote') pods.push(mesh);
    group.add(mesh);
  }
  for (const [id, s] of Object.entries(SEATS) as [CastId, Seat][]) {
    const c = new Character(id, floors[s.floor].material);
    c.group.position.copy(s.pos);
    c.group.rotation.y = s.turn;
    if (s.floor === 'remote') pods.push(c.group);
    group.add(c.group);
    cast.set(id, c);
  }

  /* Screens, all in one draw call */
  const all = (Object.keys(rooms) as FloorId[]).flatMap((id) => rooms[id].screens.map((s) => ({ ...s, floor: id })));
  const screens = new InstancedMesh(new PlaneGeometry(0.7, 0.42), new MeshBasicMaterial({ map: screenTexture(), toneMapped: false }), all.length);
  const screenOf = new Map<CastId, number>();
  const dummy = new Object3D();
  all.forEach((s, i) => {
    dummy.position.copy(s.at);
    dummy.rotation.set(0, s.turn, 0);
    dummy.updateMatrix();
    screens.setMatrixAt(i, dummy.matrix);
    screens.setColorAt(i, new Color('#ffffff'));
    if (s.owner) screenOf.set(s.owner as CastId, i);
  });
  screens.computeBoundingSphere();
  group.add(screens);

  /* Rack lights */
  const leds = new InstancedMesh(new PlaneGeometry(0.045, 0.045), new MeshBasicMaterial({ toneMapped: false }), 48);
  const lm = new Matrix4();
  for (let i = 0; i < 48; i++) {
    const rack = i < 24 ? 2.95 : 3.68;
    const n = i % 24;
    lm.makeTranslation(rack - 0.2 + (n % 3) * 0.09, FLOOR_Y.b1 + 0.32 + Math.floor(n / 3) * 0.22, -1.33);
    leds.setMatrixAt(i, lm);
    leds.setColorAt(i, new Color(WIRE.green));
  }
  leds.computeBoundingSphere();
  group.add(leds);

  /* Gerald's little screen has a face */
  const gerald = new Mesh(
    new PlaneGeometry(0.34, 0.2),
    new MeshBasicMaterial({
      toneMapped: false,
      map: canvasTexture(136, 80, (c) => {
        c.fillStyle = '#ffffff';
        c.fillRect(0, 0, 136, 80);
        c.fillStyle = INK;
        c.fillRect(34, 20, 12, 18);
        c.fillRect(90, 20, 12, 18);
        c.fillRect(44, 54, 48, 8);
      }),
    }),
  );
  gerald.position.set(-0.28, 0.86, 0.415).applyAxisAngle(new Vector3(0, 1, 0), -0.95).add(geraldAt);
  gerald.rotation.y = -0.95;
  group.add(gerald);

  /* Floor numbers on the slabs */
  for (const [id, text] of [['f5', '5'], ['f4', '4'], ['f3', '3'], ['f2', '2'], ['f1', '1'], ['b1', 'IT']] as const) {
    const n = label(text, id === 'b1' ? 0.62 : 0.4, 0.4, { fg: id === 'b1' ? '#ffffff' : INK, size: 0.86 });
    n.position.set(-HALF_W + 0.42, FLOOR_Y[id] + FLOOR_H - 0.62, -HALF_D + 0.1);
    group.add(n);
  }

  return { group, floors, cast, screens, screenOf, screenFloor: all.map((s) => s.floor), leds, gerald, pods, presents };
}
