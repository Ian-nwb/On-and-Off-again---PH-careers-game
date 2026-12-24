import gsap from 'gsap';
import {
  type BufferGeometry,
  CanvasTexture,
  CatmullRomCurve3,
  Color,
  CylinderGeometry,
  Group,
  Mesh,
  MeshBasicMaterial,
  MeshLambertMaterial,
  PlaneGeometry,
  type Raycaster,
  SRGBColorSpace,
  TubeGeometry,
  Vector3,
} from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { label } from './building';
import { type Glow, Kit, roomMaterial } from './kit';
import { INK, PAPER, RED, WIRE } from './palette';
import type { Shot } from './rig';

/** Far away from the tower, behind the workbench. */
const HOME = new Vector3(120, 0, 0);

/** Things that are put somewhere. */
export type PartId = 'cpu' | 'ram1' | 'ram2' | 'ssd' | 'board' | 'paste' | 'cooler' | 'psu' | 'gpu' | 'battery';
/** Things that are plugged in. */
export type WireId = 'fan' | 'atx' | 'eps' | 'pcie' | 'front' | 'video' | 'mains';
export type SpotId =
  | 'socket'
  | 'slot1'
  | 'slot2'
  | 'slot3'
  | 'slot4'
  | 'm2'
  | 'sata'
  | 'tray'
  | 'bay'
  | 'atx24'
  | 'eps8'
  | 'cpufan'
  | 'sysfan'
  | 'pcie1'
  | 'pcie2'
  | 'pcie3'
  | 'gpupower'
  | 'panel'
  | 'hdmi-card'
  | 'hdmi-board'
  | 'switch';
export type Defect = 'atx' | 'front' | 'ram' | 'video' | 'fan' | 'ssd' | 'battery' | 'pcie';
export type PcView = 'show' | 'board' | 'socket' | 'slots' | 'lower' | 'right' | 'top' | 'case' | 'back' | 'final' | 'inside';

type Home = 'board' | 'case';
const V = (x: number, y: number, z: number) => new Vector3(x, y, z);

const SOCKET = V(-0.28, 0.72, 0.06);
const SLOT_X = [0.42, 0.59, 0.76, 0.93];
const IN_CASE = V(-0.82, 3.15, -0.7);
const ON_DESK = V(0, 2.12, 1.4);

/** Where everything belongs, inside the board or inside the case. */
const PLACES: Record<Exclude<PartId, 'board'>, { in: Home; at: Vector3; away: Vector3 }> = {
  cpu: { in: 'board', at: V(SOCKET.x, SOCKET.y, 0.11), away: V(-0.5, 0.5, 1.1) },
  ram1: { in: 'board', at: V(SLOT_X[1]!, 0.72, 0.24), away: V(0.5, 0.5, 0.7) },
  ram2: { in: 'board', at: V(SLOT_X[3]!, 0.72, 0.24), away: V(0.8, 0.5, 0.9) },
  ssd: { in: 'board', at: V(-0.36, -0.12, 0.1), away: V(1.4, 0, 0.8) },
  battery: { in: 'board', at: V(0.28, -0.88, 0.07), away: V(0.6, -0.3, 0.9) },
  paste: { in: 'board', at: V(SOCKET.x, SOCKET.y, 0.17), away: V(-0.4, 0.5, 1.5) },
  cooler: { in: 'board', at: V(SOCKET.x, SOCKET.y, 0.46), away: V(-0.7, 0.7, 2.1) },
  gpu: { in: 'board', at: V(-0.03, -0.64, 0.64), away: V(0.3, -0.6, 1.8) },
  psu: { in: 'case', at: V(-1.46, 0.68, 0), away: V(-1.0, -0.2, 2.0) },
};

/** What can be tapped: middle and size, in the same coordinates as the parts. */
const SPOTS: Record<SpotId, { in: Home; at: Vector3; size: [number, number, number] }> = {
  socket: { in: 'board', at: V(SOCKET.x, SOCKET.y, 0.12), size: [0.74, 0.74, 0.14] },
  slot1: { in: 'board', at: V(SLOT_X[0]!, 0.72, 0.1), size: [0.12, 1.6, 0.16] },
  slot2: { in: 'board', at: V(SLOT_X[1]!, 0.72, 0.1), size: [0.12, 1.6, 0.16] },
  slot3: { in: 'board', at: V(SLOT_X[2]!, 0.72, 0.1), size: [0.12, 1.6, 0.16] },
  slot4: { in: 'board', at: V(SLOT_X[3]!, 0.72, 0.1), size: [0.12, 1.6, 0.16] },
  m2: { in: 'board', at: V(-0.33, -0.12, 0.09), size: [1.15, 0.3, 0.12] },
  sata: { in: 'board', at: V(1.16, -0.5, 0.1), size: [0.26, 0.5, 0.2] },
  tray: { in: 'case', at: V(IN_CASE.x, IN_CASE.y, -0.74), size: [2.66, 3.24, 0.1] },
  bay: { in: 'case', at: V(-1.46, 0.68, 0), size: [1.62, 1.0, 1.5] },
  atx24: { in: 'board', at: V(1.18, 0.5, 0.12), size: [0.26, 0.86, 0.24] },
  eps8: { in: 'board', at: V(-0.74, 1.46, 0.12), size: [0.5, 0.24, 0.24] },
  cpufan: { in: 'board', at: V(0.18, 1.46, 0.1), size: [0.32, 0.2, 0.2] },
  sysfan: { in: 'board', at: V(-0.62, -1.48, 0.1), size: [0.32, 0.2, 0.2] },
  pcie1: { in: 'board', at: V(-0.12, -0.46, 0.09), size: [1.75, 0.18, 0.16] },
  pcie2: { in: 'board', at: V(-0.62, -0.82, 0.09), size: [0.6, 0.18, 0.16] },
  pcie3: { in: 'board', at: V(-0.12, -1.18, 0.09), size: [1.75, 0.18, 0.16] },
  gpupower: { in: 'board', at: V(0.98, -0.44, 1.02), size: [0.46, 0.2, 0.34] },
  panel: { in: 'board', at: V(0.94, -1.48, 0.1), size: [0.52, 0.2, 0.2] },
  'hdmi-card': { in: 'case', at: V(-2.42, 2.5, 0.12), size: [0.14, 0.3, 0.62] },
  'hdmi-board': { in: 'case', at: V(-2.42, 3.72, -0.42), size: [0.14, 0.3, 0.5] },
  switch: { in: 'case', at: V(-2.42, 0.86, 0.44), size: [0.14, 0.42, 0.34] },
};

const WIRES: Record<WireId, { color: string; r: number; points: Vector3[]; loose?: Vector3[]; head: [number, number, number] }> = {
  fan: { color: '#ffd45c', r: 0.022, points: [V(-1.02, 4.16, -0.28), V(-0.92, 4.5, -0.1), V(-0.68, 4.66, -0.2), V(-0.64, 4.61, -0.52)], loose: [V(-1.02, 4.16, -0.28), V(-0.8, 4.42, 0.2), V(-0.5, 4.2, 0.35), V(-0.42, 3.9, 0.42)], head: [0.16, 0.09, 0.12] },
  atx: { color: '#20254f', r: 0.085, points: [V(-0.7, 0.86, 0.1), V(0.6, 0.72, 0.1), V(1.3, 1.6, -0.15), V(1.25, 3.2, 0.0), V(0.62, 3.65, 0.05), V(0.36, 3.65, -0.5)], loose: [V(-0.7, 0.86, 0.1), V(0.6, 0.72, 0.1), V(1.3, 1.6, -0.15), V(1.32, 2.9, 0.15), V(1.0, 3.4, 0.4), V(0.66, 3.52, 0.3)], head: [0.16, 0.66, 0.2] },
  eps: { color: '#20254f', r: 0.05, points: [V(-0.7, 1.0, -0.3), V(0.9, 1.3, -0.66), V(1.5, 3.2, -0.66), V(0.9, 4.86, -0.5), V(-1.1, 4.88, -0.24), V(-1.56, 4.6, -0.44)], head: [0.36, 0.15, 0.2] },
  pcie: { color: '#20254f', r: 0.055, points: [V(-0.7, 0.62, 0.42), V(0.9, 0.62, 0.7), V(1.5, 1.7, 0.75), V(1.0, 2.95, 0.6), V(0.18, 2.86, 0.36), V(0.16, 2.78, 0.32)], loose: [V(-0.7, 0.62, 0.42), V(0.7, 0.55, 0.8), V(1.35, 0.9, 0.85), V(1.5, 1.6, 0.8), V(1.2, 1.95, 0.8)], head: [0.36, 0.15, 0.2] },
  front: { color: '#59e39a', r: 0.018, points: [V(2.1, 4.3, 0.3), V(1.75, 2.4, 0.1), V(0.9, 1.4, 0.0), V(0.12, 1.67, -0.5)], loose: [V(2.1, 4.3, 0.3), V(1.75, 2.4, 0.1), V(0.9, 1.4, 0.0), V(-0.12, 1.62, -0.42)], head: [0.3, 0.1, 0.1] },
  video: { color: RED, r: 0.055, points: [V(-2.44, 2.5, 0.12), V(-3.0, 2.4, 0.14), V(-3.4, 1.4, 0.2), V(-3.2, 0.12, 0.1), V(-2.6, 0.06, -1.3), V(1.0, 0.06, -1.5), V(4.6, 0.1, -0.7)], loose: [V(-2.44, 3.72, -0.42), V(-3.0, 3.6, -0.4), V(-3.5, 2.2, 0.0), V(-3.2, 0.12, 0.1), V(-2.6, 0.06, -1.3), V(1.0, 0.06, -1.5), V(4.6, 0.1, -0.7)], head: [0.3, 0.12, 0.24] },
  mains: { color: '#20254f', r: 0.06, points: [V(-2.44, 0.6, -0.28), V(-3.0, 0.5, -0.3), V(-3.4, 0.08, -0.5), V(-4.4, 0.06, -1.4)], head: [0.3, 0.28, 0.34] },
};

const BASE = 0.36;
const WARM = new Color('#fff2de');

interface Part {
  group: Group;
  glow: Glow;
  /** Extra light on top, for "look here". */
  hot: number;
}
interface Wire {
  group: Group;
  tube: Mesh;
  head: Mesh;
  hot: number;
  k: number;
}

/** A PC that can be put together, taken apart, and broken in eight ways. */
export class PcScene {
  readonly group = new Group();
  private readonly caseGroup = new Group();
  private readonly board = new Group();
  private readonly parts = new Map<PartId | 'case', Part>();
  private readonly wires = new Map<WireId, Wire>();
  private readonly spots = new Map<SpotId, Mesh>();
  private readonly fans: Group[] = [];
  private readonly lights: { mesh: MeshBasicMaterial; color: string; at: number }[] = [];
  private readonly monitor = new Group();
  private readonly screen = document.createElement('canvas');
  private readonly screenMap: CanvasTexture;
  private readonly calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  private held: PartId | null = null;
  private speed = 0;
  private running = false;
  private still = false;
  private exploded = 0;
  private look: PcView = 'show';
  private quarter = 0;
  private mounted = true;

  constructor() {
    this.group.position.copy(HOME);
    this.group.visible = false;
    this.screenMap = new CanvasTexture(this.screen);
    this.screenMap.colorSpace = SRGBColorSpace;
    this.makeRoom();
    this.makeCase();
    this.makeBoard();
    this.makeParts();
    this.makeWires();
    this.makeSpots();
    this.makeMonitor();
    this.group.add(this.caseGroup, this.board);
    this.show(true);
  }

  /* ------------------------------------------------------------- models */

  private part(id: PartId | 'case', parent: Group, build: (k: Kit) => void): Part {
    const glow: Glow = { value: WARM.clone().multiplyScalar(BASE) };
    const k = new Kit();
    build(k);
    const group = new Group();
    group.add(k.bake(roomMaterial(glow), false));
    group.traverse((o) => void (o.userData = { part: id }));
    parent.add(group);
    const part = { group, glow, hot: 0 };
    this.parts.set(id, part);
    return part;
  }

  private makeRoom() {
    const glow: Glow = { value: WARM.clone().multiplyScalar(BASE) };
    const k = new Kit();
    k.box(22, 0.3, 7, 0, -0.15, 0.6, WIRE.orange, { r: 0.08 }).box(22, 14, 0.2, 0, 6, -2.9, '#b9c4ff', { r: 0 });
    // Pegboard with the four tools you really need
    k.box(3.4, 2.4, 0.08, 4.7, 5.7, -2.74, '#8f9bf0', { r: 0.05 });
    for (let i = 0; i < 24; i++) k.cyl(0.03, 0.03, 0.02, 3.25 + (i % 6) * 0.58, 4.8 + Math.floor(i / 6) * 0.6, -2.69, '#6d78d8', { rx: Math.PI / 2, seg: 6 });
    k.pill(0.09, 0.42, 3.75, 6.3, -2.62, RED).cyl(0.03, 0.03, 0.6, 3.75, 5.75, -2.62, '#dfe4f7', { seg: 6 });
    k.pill(0.09, 0.42, 4.35, 6.3, -2.62, WIRE.green).cyl(0.03, 0.03, 0.6, 4.35, 5.75, -2.62, '#dfe4f7', { seg: 6 });
    k.ring(0.24, 0.06, 5.1, 6.1, -2.62, INK).box(0.12, 0.7, 0.06, 5.1, 5.55, -2.62, INK);
    k.cyl(0.26, 0.26, 0.12, 5.75, 5.6, -2.62, WIRE.blue, { rx: Math.PI / 2 }).cyl(0.12, 0.12, 0.13, 5.75, 5.6, -2.61, '#8f9bf0', { rx: Math.PI / 2 });
    // Mat, and the shadow that the lamps do not make
    k.box(7.2, 0.03, 4.4, 0.2, 0.015, 0.7, '#2f7f9e', { r: 0 }).box(5.1, 0.012, 2.3, 0, 0.037, 0.05, '#1f5f7a', { r: 0 });
    this.group.add(k.bake(roomMaterial(glow), false));
  }

  private makeCase() {
    this.part('case', this.caseGroup, (k) => {
      const [shell, dark, edge] = ['#4a55a8', '#2b3268', '#6d78d8'];
      k.box(4.7, 4.9, 0.08, 0, 2.6, -0.9, '#39417e', { r: 0.02 });
      k.box(4.8, 0.12, 1.9, 0, 5.05, 0, shell, { r: 0.04 }).box(4.8, 0.12, 1.9, 0, 0.16, 0, shell, { r: 0.04 });
      k.box(0.22, 4.9, 1.9, 2.32, 2.6, 0, shell, { r: 0.05 });
      // The rear wall is a frame, so that ports can stick out
      k.box(0.08, 4.9, 0.12, -2.34, 2.6, 0.89, shell).box(0.08, 0.14, 1.8, -2.34, 1.32, 0, shell).box(0.08, 0.14, 1.8, -2.34, 4.92, 0, shell).box(0.05, 3.5, 1.7, -2.33, 3.12, -0.02, dark, { r: 0.01 });
      k.box(0.05, 1.0, 0.24, -2.33, 0.75, -0.78, dark, { r: 0.01 });
      for (const [x, z] of [[-2, 0.7], [2, 0.7], [-2, -0.7], [2, -0.7]] as const) k.cyl(0.13, 0.11, 0.12, x, 0.05, z, INK);
      // Cable holes in the tray, and the brass posts for the board
      for (const y of [1.6, 2.9, 4.2]) k.box(0.22, 0.8, 0.03, 0.98, y, -0.85, INK, { r: 0.05 });
      for (const x of [-2.0, -0.82, 0.36]) for (const y of [1.72, 3.15, 4.6]) k.cyl(0.05, 0.05, 0.1, x, y, -0.8, '#e0a83c', { rx: Math.PI / 2, seg: 6 });
      // Expansion slots at the rear
      for (let i = 0; i < 5; i++) k.box(0.03, 0.14, 1.0, -2.37, 2.62 - i * 0.24, 0.1, i < 2 ? dark : edge, { r: 0 });
      k.box(0.06, 0.22, 0.5, 2.44, 4.55, 0.3, dark);
    });
    // Front fans, and the button
    for (const y of [1.45, 3.15]) this.fan(this.caseGroup, V(2.12, y, 0), 0.72, '#8f9bf0', Math.PI / 2, true);
    const button = new Mesh(new CylinderGeometry(0.09, 0.09, 0.06, 18), new MeshBasicMaterial({ color: '#8088b5', toneMapped: false }));
    button.rotation.z = Math.PI / 2;
    button.position.set(2.47, 4.55, 0.3);
    this.caseGroup.add(button);
    this.lights.push({ mesh: button.material as MeshBasicMaterial, color: '#59e39a', at: -1 });
  }

  /** A ring with blades that can spin. `turn` puts it on its side. */
  private fan(parent: Group, at: Vector3, r: number, color: string, turn: number, lit = false): Group {
    const frame = new Group();
    frame.position.copy(at);
    frame.rotation.y = turn;
    const spin = new Group();
    const k = new Kit();
    k.cyl(r * 0.28, r * 0.28, 0.07, 0, 0, 0, INK, { rx: Math.PI / 2, seg: 16 });
    for (let i = 0; i < 7; i++) {
      const a = (i / 7) * Math.PI * 2;
      k.box(r * 0.62, r * 0.3, 0.025, Math.cos(a) * r * 0.56, Math.sin(a) * r * 0.56, 0, color, { rz: a, rx: 0.5, r: 0 });
    }
    spin.add(k.bake(roomMaterial({ value: WARM.clone().multiplyScalar(BASE) }), false));
    frame.add(spin);
    const ring = new Mesh(new CylinderGeometry(r, r, 0.12, 28, 1, true), lit ? new MeshBasicMaterial({ color: '#2b3268', side: 2, toneMapped: false }) : new MeshLambertMaterial({ color: '#2b3268', side: 2 }));
    ring.rotation.x = Math.PI / 2;
    frame.add(ring);
    if (lit) this.lights.push({ mesh: ring.material as MeshBasicMaterial, color: 'cycle', at: this.lights.length });
    parent.add(frame);
    this.fans.push(spin);
    return frame;
  }

  private makeBoard() {
    this.part('board', this.board, (k) => {
      const [pcb, silver, ivory, dark] = ['#1f8a6d', '#c9d2ee', '#f6f1df', '#143f3a'];
      k.box(2.6, 3.2, 0.07, 0, 0, 0, pcb, { r: 0.02 });
      // Thin lines, because every board has them
      for (let i = 0; i < 9; i++) k.box(0.9 + (i % 3) * 0.25, 0.012, 0.006, -0.35 + (i % 4) * 0.12, -1.38 + i * 0.045, 0.038, '#2fb08c', { r: 0 });
      for (let i = 0; i < 6; i++) k.box(0.012, 0.8, 0.006, 0.28 - i * 0.03, 0.2, 0.038, '#2fb08c', { r: 0 });
      for (const [x, y] of [[-1.2, 1.5], [1.2, 1.5], [-1.2, -1.5], [1.2, -1.5], [0, 1.5], [0, -1.56], [1.2, 0]] as const) k.cyl(0.05, 0.05, 0.02, x, y, 0.035, silver, { rx: Math.PI / 2, seg: 10 });
      // Ports at the rear, and the heat sinks around the processor
      k.box(0.62, 1.3, 0.34, -1.24, 0.85, 0.18, silver, { r: 0.03 });
      k.box(0.22, 1.0, 0.24, -0.8, 0.74, 0.14, '#5b67c9', { r: 0.03 }).box(0.5, 0.2, 0.24, -0.36, 1.24, 0.14, '#5b67c9', { r: 0.03 });
      // Socket with its lever
      k.box(0.7, 0.7, 0.05, SOCKET.x, SOCKET.y, 0.055, '#dfe4f7', { r: 0.01 }).box(0.54, 0.54, 0.02, SOCKET.x, SOCKET.y, 0.085, '#e9c46a', { r: 0 });
      k.box(0.03, 0.62, 0.03, SOCKET.x + 0.4, SOCKET.y, 0.1, silver, { r: 0 });
      k.cyl(0, 0.06, 0.01, SOCKET.x - 0.33, SOCKET.y - 0.33, 0.09, '#ffb400', { rx: Math.PI / 2, rz: Math.PI / 4, seg: 3 });
      SLOT_X.forEach((x, i) => {
        k.box(0.09, 1.5, 0.1, x, 0.72, 0.085, i % 2 ? '#3f4a9e' : '#8a94d6', { r: 0 });
        for (const s of [-1, 1]) k.box(0.1, 0.08, 0.16, x, 0.72 + s * 0.78, 0.1, ivory, { r: 0 });
      });
      // M.2 with its screw post
      k.box(0.1, 0.26, 0.09, -0.86, -0.12, 0.08, INK, { r: 0 }).cyl(0.045, 0.045, 0.05, 0.18, -0.12, 0.06, '#e0a83c', { rx: Math.PI / 2, seg: 8 });
      k.box(1.62, 0.1, 0.1, -0.12, -0.46, 0.085, ivory, { r: 0 }).box(0.46, 0.1, 0.1, -0.68, -0.82, 0.085, INK, { r: 0 }).box(1.62, 0.1, 0.1, -0.12, -1.18, 0.085, INK, { r: 0 });
      k.box(0.09, 0.14, 0.12, 0.74, -0.46, 0.09, ivory, { r: 0 }).box(0.09, 0.14, 0.12, 0.74, -1.18, 0.09, INK, { r: 0 });
      k.box(0.5, 0.5, 0.1, 0.72, -0.9, 0.08, '#5b67c9', { r: 0.03 });
      // Connectors, all in the colour of teeth
      k.box(0.18, 0.78, 0.18, 1.18, 0.5, 0.12, ivory, { r: 0.01 });
      for (let i = 0; i < 12; i++) for (const s of [-1, 1]) k.box(0.05, 0.04, 0.02, 1.18 + s * 0.04, 0.5 - 0.33 + i * 0.06, 0.21, dark, { r: 0 });
      k.box(0.42, 0.17, 0.18, -0.74, 1.46, 0.12, ivory, { r: 0.01 });
      for (let i = 0; i < 4; i++) for (const s of [-1, 1]) k.box(0.06, 0.05, 0.02, -0.74 - 0.14 + i * 0.093, 1.46 + s * 0.04, 0.21, dark, { r: 0 });
      for (const x of [-0.62, 0.18]) k.box(0.2, 0.07, 0.1, x, x < 0 ? -1.48 : 1.46, 0.09, ivory, { r: 0 });
      k.box(0.42, 0.09, 0.05, 0.94, -1.48, 0.06, INK, { r: 0 });
      for (let i = 0; i < 5; i++) for (const s of [-1, 1]) k.box(0.02, 0.02, 0.1, 0.78 + i * 0.08, -1.48 + s * 0.022, 0.1, '#e9c46a', { r: 0 });
      for (const y of [-0.36, -0.64]) k.box(0.2, 0.2, 0.14, 1.16, y, 0.1, RED, { r: 0.01 });
      // Holder of the coin
      k.cyl(0.16, 0.16, 0.05, 0.28, -0.88, 0.05, INK, { rx: Math.PI / 2, seg: 20 });
      for (let i = 0; i < 8; i++) k.cyl(0.045, 0.045, 0.12, -0.62 + (i % 4) * 0.12, i < 4 ? 1.06 : 0.3, 0.09, '#7a86dd', { rx: Math.PI / 2, seg: 8 });
    });
    // The ports themselves, seen from behind
    const k = new Kit();
    const hole = '#0d0f24';
    k.box(0.05, 1.34, 0.42, -1.56, 0.85, 0.22, '#dfe4f7', { r: 0 });
    for (const [y, z, w, h] of [[1.32, 0.12, 0.13, 0.08], [1.32, 0.3, 0.13, 0.08], [1.16, 0.12, 0.13, 0.08], [1.16, 0.3, 0.13, 0.08], [0.9, 0.2, 0.18, 0.17], [0.57, 0.28, 0.2, 0.08], [0.34, 0.12, 0.08, 0.08], [0.34, 0.3, 0.08, 0.08]] as const) k.box(0.03, h, w, -1.585, y, z, hole, { r: 0 });
    const io = k.bake(roomMaterial({ value: WARM.clone().multiplyScalar(BASE) }), false);
    io.userData = { part: 'board' };
    this.board.add(io);
    for (const [text, x, y] of [['1', SLOT_X[0]!, -0.2], ['2', SLOT_X[1]!, -0.2], ['3', SLOT_X[2]!, -0.2], ['4', SLOT_X[3]!, -0.2], ['CPU_FAN', 0.13, 1.36], ['SYS_FAN', -0.62, -1.37], ['F_PANEL', 0.94, -1.36], ['M.2', -0.34, 0.08], ['SATA', 1.12, -0.18]] as const) {
      const t = label(text, text.length > 4 ? 0.38 : text.length > 1 ? 0.26 : 0.12, 0.12, { fg: '#eafff8', size: 0.86 });
      t.position.set(x, y, 0.045);
      this.board.add(t);
    }
  }

  private makeParts() {
    const { board } = this;
    this.part('cpu', board, (k) => {
      k.box(0.54, 0.54, 0.035, 0, 0, -0.01, '#17705a', { r: 0 }).box(0.42, 0.42, 0.05, 0, 0, 0.03, '#d5dbf0', { r: 0.02 });
      k.cyl(0, 0.055, 0.02, -0.21, -0.21, 0.02, '#ffb400', { rx: Math.PI / 2, rz: Math.PI / 4, seg: 3 });
      for (let i = 0; i < 3; i++) k.box(0.2 - i * 0.05, 0.018, 0.004, 0, 0.06 - i * 0.05, 0.057, '#8a94b8', { r: 0 });
    });
    for (const id of ['ram1', 'ram2'] as const) {
      this.part(id, board, (k) => {
        k.box(0.035, 1.42, 0.3, 0, 0, 0, '#17705a', { r: 0 }).box(0.075, 1.36, 0.22, 0, 0, 0.05, WIRE.blue, { r: 0.01 });
        k.box(0.04, 1.3, 0.05, 0, 0, -0.14, '#e9c46a', { r: 0 });
      });
      this.strip(this.parts.get(id)!.group, [0.08, 1.3, 0.05], V(0, 0, 0.185), 'cycle', id === 'ram1' ? 1 : 2);
    }
    this.part('ssd', board, (k) => {
      k.box(1.02, 0.24, 0.03, 0, 0, 0, '#17705a', { r: 0 });
      for (const x of [-0.26, 0.06, 0.32]) k.box(x > 0.3 ? 0.14 : 0.24, 0.18, 0.04, x, 0, 0.03, INK, { r: 0 });
      k.box(0.05, 0.2, 0.034, -0.49, 0, 0, '#e9c46a', { r: 0 }).cyl(0.04, 0.04, 0.03, 0.5, 0, 0.02, '#dfe4f7', { rx: Math.PI / 2, seg: 8 });
    });
    this.part('battery', board, (k) => void k.cyl(0.135, 0.135, 0.04, 0, 0, 0.02, '#e8ecfa', { rx: Math.PI / 2, seg: 22 }).cyl(0.1, 0.1, 0.01, 0, 0, 0.044, '#c9d2ee', { rx: Math.PI / 2, seg: 22 }));
    this.part('paste', board, (k) => void k.ball(0.08, 0, 0, 0, '#f4f6ff', 1, 1, 0.5));
    this.part('cooler', board, (k) => {
      for (let i = 0; i < 9; i++) k.box(1.0, 0.045, 0.42, 0, -0.44 + i * 0.11, -0.08, '#b9c3ea', { r: 0 });
      k.box(0.4, 0.4, 0.1, 0, 0, -0.27, '#d9895a', { r: 0.02 });
      for (const [x, y] of [[-0.44, 0.44], [0.44, 0.44], [-0.44, -0.44], [0.44, -0.44]] as const) k.cyl(0.05, 0.05, 0.5, x, y, -0.05, INK, { rx: Math.PI / 2, seg: 10 }).box(0.07, 0.015, 0.01, x, y, 0.21, '#dfe4f7', { r: 0 });
    });
    this.fan(this.parts.get('cooler')!.group, V(0, 0, 0.2), 0.47, '#ff8a1f', 0);
    this.part('gpu', board, (k) => {
      k.box(2.86, 0.06, 1.1, 0.02, 0.2, 0, '#2b3268', { r: 0.01 }).box(2.8, 0.36, 1.06, 0.04, -0.02, 0.02, '#e9edff', { r: 0.06 });
      k.box(2.3, 0.1, 0.06, 0.1, -0.02, 0.56, '#2b3268', { r: 0.02 }).box(1.5, 0.05, 0.12, -0.1, 0.18, -0.58, '#e9c46a', { r: 0 });
      k.box(0.42, 0.1, 0.24, 1.0, 0.24, 0.38, '#0d0f24', { r: 0 });
      k.box(0.04, 0.46, 1.12, -1.53, -0.02, 0.0, '#dfe4f7', { r: 0 });
      for (const z of [-0.26, 0.02, 0.3]) k.box(0.03, 0.09, 0.22, -1.555, 0.02, z, '#0d0f24', { r: 0 });
      for (const x of [-0.72, 0.62]) k.cyl(0.46, 0.46, 0.03, x, -0.2, 0.02, INK, { seg: 24 });
    });
    this.strip(this.parts.get('gpu')!.group, [1.5, 0.05, 0.03], V(0.1, -0.02, 0.6), 'cycle', 3);
    this.part('psu', this.caseGroup, (k) => {
      k.box(1.58, 0.94, 1.46, 0, 0, 0, '#20254f', { r: 0.04 }).box(1.1, 0.5, 0.02, 0.05, 0, 0.735, '#ffd45c', { r: 0 }).box(0.8, 0.09, 0.02, 0.05, 0.08, 0.745, INK, { r: 0 }).box(0.5, 0.05, 0.02, 0.05, -0.1, 0.745, INK, { r: 0 });
      k.box(0.06, 0.86, 1.4, -0.82, 0, 0, '#39417e', { r: 0.02 }).box(0.03, 0.28, 0.34, -0.86, -0.08, -0.28, '#0d0f24', { r: 0 }).box(0.04, 0.24, 0.16, -0.86, 0.18, 0.44, PAPER, { r: 0 }).box(0.05, 0.11, 0.12, -0.87, 0.23, 0.44, RED, { r: 0 });
      k.box(0.1, 0.6, 1.0, 0.8, 0, 0, '#0d0f24', { r: 0 });
      for (let i = 0; i < 5; i++) k.box(0.02, 0.05, 0.62, -0.856, -0.3 + i * 0.09, 0.3, '#0d0f24', { r: 0 });
    });
  }

  private strip(parent: Group, [w, h, d]: [number, number, number], at: Vector3, color: string, phase: number) {
    const mesh = new Mesh(new RoundedBoxGeometry(w, h, d, 1, 0.01), new MeshBasicMaterial({ color: '#39417e', toneMapped: false }));
    mesh.position.copy(at);
    mesh.userData = parent.userData;
    parent.add(mesh);
    this.lights.push({ mesh: mesh.material as MeshBasicMaterial, color, at: phase });
  }

  private makeWires() {
    for (const [id, w] of Object.entries(WIRES) as [WireId, (typeof WIRES)[WireId]][]) {
      const material = new MeshLambertMaterial({ color: w.color });
      const group = new Group();
      const tube = new Mesh(new TubeGeometry(new CatmullRomCurve3(w.points, false, 'catmullrom', 0.5), 48, w.r, 7), material);
      const head = new Mesh(new RoundedBoxGeometry(...w.head, 1, 0.02), new MeshLambertMaterial({ color: id === 'front' ? '#1b1e3c' : id === 'fan' ? '#f6f1df' : id === 'video' ? RED : '#0d0f24' }));
      for (const o of [tube, head]) o.userData = { part: id };
      group.add(tube, head);
      group.visible = false;
      this.caseGroup.add(group);
      this.wires.set(id, { group, tube, head, hot: 0, k: 1 });
      this.lay(id, false);
    }
  }

  /** Puts the cable on its way, plugged in or not quite. */
  private lay(id: WireId, loose: boolean) {
    const w = WIRES[id];
    const wire = this.wires.get(id)!;
    const points = (loose && w.loose) || w.points;
    wire.tube.geometry.dispose();
    // Video and mains leave the plug, the others arrive at it.
    const out = id === 'video' || id === 'mains';
    wire.tube.geometry = new TubeGeometry(new CatmullRomCurve3(points, false, 'catmullrom', 0.5), 48, w.r, 7) as BufferGeometry as TubeGeometry;
    const end = out ? points[0]! : points.at(-1)!;
    wire.head.position.copy(end);
    if (out) wire.head.position.x -= 0.12;
    wire.head.rotation.set(0, 0, loose && id !== 'video' ? 0.35 : 0);
  }

  private makeSpots() {
    for (const [id, s] of Object.entries(SPOTS) as [SpotId, (typeof SPOTS)[SpotId]][]) {
      const mesh = new Mesh(new RoundedBoxGeometry(...s.size, 1, 0.02), new MeshBasicMaterial({ color: '#ffe45c', transparent: true, opacity: 0.6, depthTest: false, toneMapped: false }));
      mesh.position.copy(s.at);
      mesh.renderOrder = 8;
      mesh.visible = false;
      mesh.userData = { spot: id };
      (s.in === 'board' ? this.board : this.caseGroup).add(mesh);
      this.spots.set(id, mesh);
    }
  }

  private makeMonitor() {
    const k = new Kit();
    k.box(3.5, 2.2, 0.16, 0, 2.05, 0, INK, { r: 0.08 }).box(0.3, 0.9, 0.12, 0, 0.6, -0.1, '#8088b5').box(1.5, 0.08, 0.9, 0, 0.06, 0, '#8088b5', { r: 0.03 });
    k.box(2.3, 0.08, 0.7, -0.1, 0.06, 1.7, PAPER, { r: 0.03 });
    for (let i = 0; i < 24; i++) k.box(0.22, 0.05, 0.16, -1.1 + (i % 8) * 0.28, 0.12, 1.47 + Math.floor(i / 8) * 0.22, i === 23 ? WIRE.green : '#dfe4f7', { r: 0 });
    this.monitor.add(k.bake(roomMaterial({ value: WARM.clone().multiplyScalar(BASE) }), false));
    this.screen.width = 640;
    this.screen.height = 400;
    const face = new Mesh(new PlaneGeometry(3.3, 2.0), new MeshBasicMaterial({ map: this.screenMap, toneMapped: false }));
    face.position.set(0, 2.05, 0.09);
    this.monitor.add(face);
    this.monitor.position.set(4.7, 0, -0.4);
    this.monitor.rotation.y = -0.22;
    this.group.add(this.monitor);
    this.write('off');
  }

  write(what: 'off' | 'nosignal' | 'post' | 'hello' | 'nodisk' | 'clock') {
    const c = this.screen.getContext('2d')!;
    const { width: w, height: h } = this.screen;
    const paint = (bg: string, fg: string, lines: [string, number][], font = '"Bagel Fat One", sans-serif') => {
      c.fillStyle = bg;
      c.fillRect(0, 0, w, h);
      c.fillStyle = fg;
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      const total = lines.reduce((s, l) => s + l[1] * 1.25, 0);
      let y = h / 2 - total / 2;
      for (const [text, size] of lines) {
        c.font = `400 ${size}px ${font}`;
        c.fillText(text, w / 2, y + size * 0.62, w * 0.92);
        y += size * 1.25;
      }
    };
    const mono = '"Atkinson Mono", monospace';
    if (what === 'off') paint('#0f1230', '#0f1230', []);
    if (what === 'nosignal') paint('#0f1230', '#dfe6ff', [['No signal', 64]]);
    if (what === 'nodisk') paint('#05060f', '#ffffff', [['No bootable device.', 40], ['Insert boot disk', 40], ['and press any key', 40]], mono);
    if (what === 'clock') paint('#2f6bff', '#ffffff', [['1 January 2009', 58], ['00:03', 110]]);
    if (what === 'post') paint('#05060f', '#8ff0bb', [['CPU     ok', 44], ['Memory  ok, dual channel', 44], ['Disk    ok, empty', 44], ['Hello, technician.', 44]], mono);
    if (what === 'hello') paint('#59e39a', INK, [['Hi!', 190]]);
    this.screenMap.needsUpdate = true;
  }

  /* -------------------------------------------------------------- state */

  private setHome(id: PartId) {
    const group = id === 'board' ? this.board : this.parts.get(id)!.group;
    gsap.killTweensOf([group.position, group.rotation, group.scale]);
    group.rotation.set(0, 0, 0);
    group.scale.setScalar(1);
    if (id === 'board') group.position.copy(IN_CASE);
    else group.position.copy(PLACES[id].at);
  }

  /** The finished PC, or all its parts in the air. */
  show(built: boolean) {
    this.clear();
    this.look = 'show';
    this.caseGroup.visible = this.mounted = true;
    this.exploded = built ? 0 : 1;
    for (const id of this.parts.keys()) if (id !== 'case') this.has(id as PartId, true);
    for (const id of this.wires.keys()) this.wires.get(id)!.group.visible = built && id !== 'mains' && id !== 'video';
    this.monitor.visible = false;
    this.run(built, true);
  }

  /** Sets the table: these are in already, everything else is out of sight. */
  arrange(done: readonly string[], view: PcView) {
    this.clear();
    this.exploded = 0;
    const boarded = done.includes('board');
    for (const id of this.parts.keys()) if (id !== 'case') this.has(id as PartId, id === 'board' || done.includes(id) || (id === 'battery') || ((id === 'ram1' || id === 'ram2') && done.includes('ram')));
    this.caseGroup.visible = this.mounted = boarded;
    if (!boarded) {
      this.board.position.copy(ON_DESK);
      this.board.rotation.x = -0.16;
    }
    for (const id of this.wires.keys()) this.plug(id, done.includes(id), true);
    this.monitor.visible = false;
    this.write('off');
    this.run(false, true);
    this.view(view);
  }

  private clear() {
    this.held = null;
    this.quarter = 0;
    this.still = false;
    this.targets(null);
    this.mark(null);
    for (const id of this.wires.keys()) this.lay(id, false);
  }

  private has(id: PartId, visible: boolean) {
    this.setHome(id);
    (id === 'board' ? this.board : this.parts.get(id)!.group).visible = visible;
  }

  view(view: PcView) {
    this.look = view;
  }

  /** A point on the motherboard, wherever that is right now. */
  private onBoard(x: number, y: number) {
    const at = this.caseGroup.visible && this.mounted ? IN_CASE : ON_DESK;
    return { x: HOME.x + at.x + x, y: at.y + y, z: at.z };
  }

  shot(): Shot {
    const x = HOME.x;
    const area = { cy: 0.32, ch: 0.44 };
    switch (this.look) {
      case 'show':
        return { x, y: 2.62, z: 0, az: -0.42, el: 0.13, h: 5.7, w: 6.2, cy: 0.2, ch: 0.26 };
      case 'board':
        return { ...this.onBoard(0, -0.1), az: -0.12, el: 0.06, h: 3.9, w: 3.1, ...area };
      case 'socket':
        return { ...this.onBoard(-0.1, 0.55), az: -0.14, el: 0.06, h: 2.5, w: 2.3, ...area };
      case 'slots':
        return { ...this.onBoard(0.66, 0.55), az: -0.1, el: 0.05, h: 2.2, w: 1.5, ...area };
      case 'lower':
        return { ...this.onBoard(0.12, -0.72), az: -0.1, el: 0.1, h: 2.1, w: 2.6, ...area };
      case 'right':
        return { ...this.onBoard(0.72, 0.1), az: -0.16, el: 0.05, h: 2.6, w: 2.0, ...area };
      case 'top':
        return { ...this.onBoard(-0.25, 1.0), az: -0.14, el: 0.05, h: 1.8, w: 2.0, ...area };
      case 'back':
        return { x: x - 2.3, y: 2.5, z: 0, az: -1.2, el: 0.12, h: 5.2, w: 2.9, ...area };
      case 'final':
        return { x: x + 1.75, y: 2.3, z: 0, az: -0.16, el: 0.12, h: 5.4, w: 10.2, ...area };
      case 'inside':
        return { x: x - 0.2, y: 2.9, z: 0, az: -0.26, el: 0.1, h: 4.5, w: 4.4, ...area };
      default:
        return { x, y: 2.6, z: 0, az: -0.28, el: 0.1, h: 5.4, w: 5.1, ...area };
    }
  }

  /** The next part appears in front of you. */
  hold(id: PartId | null) {
    if (this.held && this.held !== id && this.held !== 'board') this.parts.get(this.held)!.group.visible = false;
    this.held = id;
    this.quarter = 0;
    if (!id) return;
    if (id === 'board') return;
    const group = this.parts.get(id)!.group;
    this.setHome(id);
    group.visible = true;
    const front: Partial<Record<PartId, Vector3>> = { cpu: V(0.0, -0.05, 1.3), ram1: V(0.1, 0.6, 0.8), ram2: V(0.1, 0.6, 0.8), ssd: V(0.1, -1.32, 0.9), cooler: V(0.1, -0.35, 1.9), gpu: V(0.1, -1.6, 1.9), psu: V(-0.1, 1.0, 2.3) };
    group.position.copy(front[id] ?? V(0, 0, 1.6));
    if (id === 'ssd') group.rotation.y = -0.3;
    if (id === 'ram1' || id === 'ram2') group.rotation.set(0, 0.9, 0.12);
    // The chip comes out of the box the wrong way round, of course.
    if (id === 'cpu') {
      this.quarter = 1 + Math.floor(Math.random() * 3);
      group.rotation.z = (this.quarter * Math.PI) / 2;
    }
    if (!this.calm) gsap.from(group.scale, { x: 0.01, y: 0.01, z: 0.01, duration: 0.55, ease: 'back.out(1.8)' });
  }

  /** Turns the processor by a quarter. */
  turn() {
    this.quarter = (this.quarter + 3) % 4;
    const group = this.parts.get('cpu')!.group;
    gsap.to(group.rotation, { z: `-=${Math.PI / 2}`, duration: this.calm ? 0 : 0.3, ease: 'back.out(1.6)' });
  }
  /** True when the golden triangles meet. */
  get fits() {
    return this.quarter % 4 === 0;
  }

  targets(list: readonly SpotId[] | null) {
    for (const [id, mesh] of this.spots) mesh.visible = !!list?.includes(id);
  }

  /** Flies the part to its place. */
  put(id: PartId, slot?: SpotId): Promise<void> {
    this.held = null;
    if (id === 'board') return this.mount();
    const group = this.parts.get(id)!.group;
    const at = PLACES[id].at.clone();
    if (slot === 'slot2') at.x = SLOT_X[1]!;
    if (slot === 'slot4') at.x = SLOT_X[3]!;
    group.visible = true;
    if (this.calm) {
      this.setHome(id);
      group.position.copy(at);
      return Promise.resolve();
    }
    return new Promise((resolve) => {
      gsap.killTweensOf([group.position, group.rotation, group.scale]);
      group.scale.setScalar(1);
      const lean = id === 'ssd' ? 0.35 : 0;
      const tl = gsap.timeline({ onComplete: resolve });
      tl.to(group.position, { x: at.x, y: at.y, z: at.z + (id === 'gpu' || id === 'cooler' ? 1.0 : 0.55), duration: 0.5, ease: 'power2.inOut' })
        .to(group.rotation, { x: 0, y: -lean, z: 0, duration: 0.5, ease: 'power2.inOut' }, '<')
        .to(group.position, { z: at.z, duration: 0.22, ease: 'power3.in' })
        .to(group.rotation, { y: 0, duration: 0.18 }, '>-0.05')
        .to(group.position, { z: at.z - 0.02, duration: 0.05, yoyo: true, repeat: 1 });
    });
  }

  /** The case slides in, and the board moves into it. */
  private mount(): Promise<void> {
    const { board, caseGroup } = this;
    caseGroup.visible = this.mounted = true;
    if (this.calm) {
      this.setHome('board');
      return Promise.resolve();
    }
    return new Promise((resolve) => {
      gsap
        .timeline({ onComplete: resolve })
        .to(board.position, { x: IN_CASE.x, y: IN_CASE.y + 0.1, z: 2.0, duration: 0.6, ease: 'power2.inOut' })
        .to(board.rotation, { x: 0, duration: 0.6, ease: 'power2.inOut' }, '<')
        .to(board.position, { y: IN_CASE.y, z: IN_CASE.z, duration: 0.45, ease: 'power2.in' })
        .to(caseGroup.position, { y: -0.05, duration: 0.06, yoyo: true, repeat: 1 });
    });
  }

  /** The empty case arrives with a thump. */
  bringCase() {
    this.caseGroup.visible = true;
    this.caseGroup.position.set(0, 0, 0);
    if (!this.calm) gsap.from(this.caseGroup.position, { x: 9, duration: 0.8, ease: 'power3.out' });
  }

  refuse(id: PartId | null) {
    const group = id && id !== 'board' ? this.parts.get(id)!.group : null;
    if (!group || this.calm) return;
    const { x } = group.position;
    gsap.timeline().to(group.position, { x: x + 0.12, duration: 0.06, yoyo: true, repeat: 5 }).set(group.position, { x });
  }

  plug(id: WireId, on: boolean, now = false) {
    const wire = this.wires.get(id)!;
    gsap.killTweensOf(wire);
    this.lay(id, false);
    wire.group.visible = on;
    const total = wire.tube.geometry.index!.count;
    wire.k = 1;
    wire.tube.geometry.setDrawRange(0, total);
    if (!on || now || this.calm) return Promise.resolve();
    wire.k = 0;
    wire.head.visible = false;
    return new Promise<void>((resolve) => {
      gsap.to(wire, {
        k: 1,
        duration: 0.7,
        ease: 'power2.inOut',
        onUpdate: () => wire.tube.geometry.setDrawRange(0, Math.floor((total * wire.k) / 42) * 42),
        onComplete: () => {
          wire.head.visible = true;
          gsap.from(wire.head.scale, { x: 1.6, y: 1.6, z: 1.6, duration: 0.25, ease: 'back.out(2)' });
          resolve();
        },
      });
    });
  }

  /** Breaks the finished PC in one particular way, or repairs it. */
  damage(what: Defect | null) {
    for (const id of ['ram1', 'ssd', 'battery'] as const) this.setHome(id);
    for (const id of this.wires.keys()) this.lay(id, false);
    this.still = what === 'fan';
    if (!what) return;
    if (what === 'ram') {
      const g = this.parts.get('ram1')!.group;
      g.rotation.x = 0.1;
      g.position.z += 0.13;
    } else if (what === 'ssd') this.parts.get('ssd')!.group.rotation.y = -0.38;
    else if (what !== 'battery') this.lay(what, true);
  }

  /** Lights up one part, so you can see what the text is about. */
  mark(id: PartId | WireId | null) {
    for (const [key, p] of this.parts) p.hot = key === id || (id === 'ram1' && key === 'ram2') ? 1 : 0;
    for (const [key, w] of this.wires) w.hot = key === id ? 1 : 0;
  }

  /** Power. Fans need a moment to get going. */
  run(on: boolean, now = false) {
    this.running = on;
    gsap.killTweensOf(this, 'speed');
    if (now || this.calm) this.speed = on ? 9 : 0;
    else gsap.to(this, { speed: on ? 9 : 0, duration: on ? 1.6 : 1.1, ease: on ? 'power2.in' : 'power2.out' });
  }

  screenOn(what: Parameters<PcScene['write']>[0] | null) {
    this.monitor.visible = what !== null;
    if (what) this.write(what);
  }

  pick(ray: Raycaster): { spot?: SpotId; part?: PartId | WireId } | null {
    const spots = [...this.spots.values()].filter((m) => m.visible);
    if (spots.length) return (ray.intersectObjects(spots, false)[0]?.object.userData as { spot: SpotId } | undefined) ?? null;
    const hit = ray.intersectObjects([this.caseGroup, this.board], true).find((h) => {
      let o = h.object as typeof h.object | null;
      for (; o; o = o.parent) if (!o.visible) return false;
      const id = h.object.userData.part as string | undefined;
      return id && id !== 'case' && id !== 'board';
    });
    return (hit?.object.userData as { part: PartId } | undefined) ?? null;
  }

  /** Where a spot is on the screen, for fingers that are wider than a memory slot. */
  near(project: (v: Vector3) => { x: number; y: number }, x: number, y: number, reach: number): SpotId | null {
    let best: SpotId | null = null;
    let far = reach;
    const p = new Vector3();
    for (const [id, mesh] of this.spots) {
      if (!mesh.visible) continue;
      const [w, h, d] = SPOTS[id].size;
      // Nearest of a few points along the long side.
      for (const k of [-0.4, -0.2, 0, 0.2, 0.4]) {
        p.set(w > h && w > d ? w * k : 0, h >= w && h >= d ? h * k : 0, d > w && d > h ? d * k : 0);
        mesh.localToWorld(p);
        const s = project(p);
        const dist = Math.hypot(s.x - x, s.y - y);
        if (dist < far) [best, far] = [id, dist];
      }
    }
    return best;
  }

  update(t: number) {
    if (!this.group.visible) return;
    this.fans.forEach((f, i) => {
      // The last one is the fan on the processor.
      if (!(this.still && i === this.fans.length - 1)) f.rotation.z -= this.speed * 0.05;
    });
    const lit = Math.min(1, this.speed / 6);
    const colors = [WIRE.orange, WIRE.green, WIRE.blue, '#ff5f8f'];
    for (const l of this.lights) {
      if (l.color === 'cycle') {
        const k = (t * 0.35 + l.at * 0.5) % colors.length;
        const a = Math.floor(k);
        l.mesh.color.set(colors[a]!).lerp(new Color(colors[(a + 1) % colors.length]!), Math.max(0, (k - a) * 3 - 2)).lerp(new Color('#39417e'), 1 - lit);
      } else l.mesh.color.set('#8088b5').lerp(new Color(l.color), this.running ? 1 : 0);
    }
    const beat = 0.5 + Math.sin(t * 6) * 0.5;
    for (const m of this.spots.values()) if (m.visible) (m.material as MeshBasicMaterial).opacity = 0.35 + beat * 0.4;
    for (const p of this.parts.values()) p.glow.value.copy(WARM).multiplyScalar(BASE + (p.hot ? 0.3 + beat * 0.5 : 0));
    for (const w of this.wires.values()) (w.tube.material as MeshLambertMaterial).emissive.set('#8088ff').multiplyScalar(w.hot ? 0.3 + beat * 0.6 : 0);
    if (this.held && this.held !== 'board') this.parts.get(this.held)!.group.position.y += Math.cos(t * 2.2) * 0.0016;
    if (this.look === 'show') {
      const k = this.exploded;
      if (k) for (const [id, place] of Object.entries(PLACES) as [PartId, (typeof PLACES)['cpu']][]) {
        const { group } = this.parts.get(id)!;
        const breath = k * (0.86 + Math.sin(t * 0.9 + place.at.x * 3) * 0.1);
        group.position.set(place.at.x + place.away.x * breath, place.at.y + place.away.y * breath, place.at.z + place.away.z * breath);
      }
      this.board.position.copy(IN_CASE).z += k * (0.5 + Math.sin(t * 0.9) * 0.06);
    }
  }
}
