import gsap from 'gsap';
import { Color, Group, InstancedMesh, Mesh, MeshBasicMaterial, type MeshLambertMaterial, Object3D, PlaneGeometry, Vector3 } from 'three';
import { CAST, type ColleagueId, type Look, crewOf } from '../careers/cast';
import { CENTER, type CareerId } from '../careers/meta';
import { FLOOR_H, HALF_D, HALF_W, Room, type Seat, type Theme, label, screenTexture } from './building';
import { type Glow, Kit, roomMaterial } from './kit';
import { INK, PAPER, RED, WIRE } from './palette';
import { Character } from './people';

export { CENTER };
export type CenterId = (typeof CENTER)[number];
/** The floor you look at always stops at this height, like an elevator that comes to you. */
export const LEVEL = 5.2;
const yOf = (id: CenterId) => CENTER.indexOf(id) * FLOOR_H;

const THEMES: Record<CenterId, Theme> = {
  office: { wall: '#ffd9a8', side: '#ffca8c', carpet: '#c98f5a', desk: '#fff4e6' },
  books: { wall: '#bfe8c4', side: '#a6dcae', carpet: '#5f9e6c', desk: '#e2b07c' },
  callcenter: { wall: '#a5e6e0', side: '#8adad3', carpet: '#3fa39c', desk: '#ffffff' },
  assistant: { wall: '#ffc8dc', side: '#ffb3cd', carpet: '#d9799c', desk: '#fff1f6' },
  data: { wall: '#b5dff7', side: '#9ad1f1', carpet: '#4f9cc7', desk: '#ffffff' },
  qa: { wall: '#ffe19a', side: '#ffd477', carpet: '#cf9a34', desk: '#ffffff' },
  webdev: { wall: '#c3b5ff', side: '#ae9cfb', carpet: '#6b55c9', desk: '#2f2a55' },
  network: { wall: '#8fb0ff', side: '#7a9ff5', carpet: '#2f4fa8', desk: '#dfe7ff' },
  security: { wall: '#4b3a63', side: '#3f3056', carpet: '#291f3d', desk: '#6f5a92' },
  project: { wall: '#e9cdee', side: '#dcb6e4', carpet: '#94579f', desk: '#ffffff' },
  founder: { wall: '#e6f0b8', side: '#d5e49a', carpet: '#7f9a3c', desk: '#d9a066' },
};

interface Spot {
  id: string;
  x: number;
  z: number;
  turn?: number;
  stand?: boolean;
}
/** You always sit in the middle, the mentor next to you. */
const SPOTS: Record<CenterId, Spot[]> = {
  office: [{ id: 'luz', x: 1.55, z: -0.55 }, { id: 'boyet', x: 3.35, z: 0.9, turn: -0.7, stand: true }, { id: 'ernesto', x: -2.95, z: -0.5 }],
  books: [{ id: 'cely', x: 1.6, z: -0.55 }, { id: 'pia', x: -2.9, z: -0.5 }, { id: 'berto', x: 3.4, z: 1.0, turn: -0.75, stand: true }],
  callcenter: [{ id: 'tin', x: 1.75, z: -0.55 }, { id: 'jepoy', x: -2.75, z: -0.5 }, { id: 'odette', x: 3.55, z: 0.95, turn: -0.8, stand: true }],
  assistant: [{ id: 'rowena', x: 1.9, z: -0.55 }],
  data: [{ id: 'kat', x: 1.7, z: -0.55 }, { id: 'faye', x: -2.85, z: -0.5 }, { id: 'ruben', x: 3.5, z: 0.95, turn: -0.8, stand: true }],
  qa: [{ id: 'vangie', x: 1.7, z: -0.55 }, { id: 'nico', x: -2.85, z: -0.5 }, { id: 'carla', x: 3.45, z: 0.95, turn: -0.75, stand: true }],
  webdev: [{ id: 'migs', x: 1.75, z: -0.55 }, { id: 'aya', x: -2.8, z: -0.5 }, { id: 'enzo', x: 3.5, z: 0.95, turn: -0.75, stand: true }],
  network: [{ id: 'badong', x: 1.35, z: -0.5 }, { id: 'marge', x: -2.85, z: -0.5 }, { id: 'lito', x: 0.35, z: 1.25, turn: -0.35, stand: true }],
  security: [{ id: 'dax', x: 1.75, z: -0.45 }, { id: 'mika', x: -2.75, z: -0.45 }, { id: 'sol', x: 3.55, z: 1.0, turn: -0.8, stand: true }],
  project: [{ id: 'monching', x: 1.7, z: -0.55 }, { id: 'issa', x: -2.85, z: -0.5 }, { id: 'paeng', x: 3.5, z: 0.95, turn: -0.75, stand: true }],
  founder: [{ id: 'charing', x: 1.7, z: -0.55 }, { id: 'gigi', x: 3.5, z: 0.95, turn: -0.8, stand: true }, { id: 'buboy', x: -1.95, z: 1.2, turn: 0.15, stand: true }],
};
const YOU = { x: -0.62, z: -0.5 };

const seatAt = (id: CenterId, s: { x: number; z: number; turn?: number }): Seat => ({ floor: 'f1', pos: new Vector3(s.x, yOf(id), s.z), turn: s.turn ?? -0.42 });

const YOU_LOOK: Look = { skin: '#e8bd98', hair: '#2c2f5e', style: 'spiky', top: '#2f6bff', extra: ['headset', 'lanyard'] };

interface Level {
  glow: Glow;
  material: MeshLambertMaterial;
  power: number;
}

/** Eleven floors, eleven jobs. Every floor is one mesh, so a phone can carry it. */
export class Center {
  readonly group = new Group();
  readonly levels = {} as Record<CenterId, Level>;
  readonly cast = new Map<string, Character>();
  readonly seats = new Map<string, { floor: CenterId; pos: Vector3 }>();
  private readonly screens: InstancedMesh;
  private readonly screenFloor: CenterId[] = [];
  private readonly spin: { mesh: Object3D; how: (t: number) => void }[] = [];
  private readonly tint = new Color();
  private at: CenterId = 'callcenter';

  constructor() {
    const rooms = {} as Record<CenterId, Room>;
    for (const id of CENTER) {
      const glow: Glow = { value: new Color(0.3, 0.3, 0.3) };
      this.levels[id] = { glow, material: roomMaterial(glow), power: 1 };
      rooms[id] = this.room(id);
    }
    for (const id of CENTER) {
      const you = seatAt(id, YOU);
      rooms[id].desk(you, 'you', { wide: true, second: ['webdev', 'data', 'security', 'network', 'project'].includes(id), clutter: CENTER.indexOf(id) });
      this.seats.set(`you:${id}`, { floor: id, pos: you.pos });
      const me = new Character('you', this.levels[id].material, false, YOU_LOOK);
      me.group.position.copy(you.pos);
      me.group.rotation.y = you.turn;
      this.group.add(me.group);
      this.cast.set(`you:${id}`, me);
      for (const s of SPOTS[id]) {
        const seat = seatAt(id, s);
        if (!s.stand) rooms[id].desk(seat, s.id, { clutter: s.id.length });
        const c = new Character(s.id, this.levels[id].material, !!s.stand, CAST[s.id as ColleagueId].look);
        c.group.position.copy(seat.pos);
        c.group.rotation.y = seat.turn;
        this.group.add(c.group);
        this.cast.set(s.id, c);
        this.seats.set(s.id, { floor: id, pos: seat.pos });
      }
      const mesh = rooms[id].kit.bake(this.levels[id].material);
      this.group.add(mesh);
      this.group.add(this.number(id));
    }
    this.outside();
    this.dog();

    const all = CENTER.flatMap((id) => rooms[id].screens.map((s) => ({ ...s, id })));
    this.screens = new InstancedMesh(new PlaneGeometry(0.7, 0.42), new MeshBasicMaterial({ map: screenTexture(), toneMapped: false }), all.length);
    const dummy = new Object3D();
    all.forEach((s, i) => {
      dummy.position.copy(s.at);
      dummy.rotation.set(0, s.turn, 0);
      dummy.updateMatrix();
      this.screens.setMatrixAt(i, dummy.matrix);
      this.screens.setColorAt(i, this.tint.set(s.id === 'security' ? '#9dffcf' : s.id === 'webdev' ? '#d5c8ff' : '#bfe6ff'));
      this.screenFloor.push(s.id);
    });
    this.screens.computeBoundingSphere();
    this.screens.frustumCulled = false;
    this.group.add(this.screens);
    this.group.visible = false;
    this.focus('callcenter', 0);
  }

  /** Brings a floor to the height of the camera. */
  focus(id: CenterId, seconds: number) {
    this.at = id;
    const y = LEVEL - yOf(id);
    gsap.killTweensOf(this.group.position);
    if (seconds <= 0) this.group.position.y = y;
    else gsap.to(this.group.position, { y, duration: seconds, ease: 'power3.inOut' });
  }
  get floor() {
    return this.at;
  }

  /** The person at this desk, and where their chest is in the world right now. */
  actor(id: string): Character | undefined {
    return this.cast.get(id === 'you' ? `you:${this.at}` : id);
  }
  whereIs(id: string): Vector3 {
    const s = this.seats.get(id === 'you' ? `you:${this.at}` : id);
    return s ? new Vector3(s.pos.x, LEVEL, s.pos.z) : new Vector3(0, LEVEL, 0);
  }
  /** Do people see each other through the ceiling? No. So only the floors near you move. */
  update(t: number, clock: number) {
    if (!this.group.visible) return;
    const here = CENTER.indexOf(this.at);
    for (const [id, c] of this.cast) {
      const floor = CENTER.indexOf(this.seats.get(id)!.floor);
      const near = Math.abs(floor - here) <= 1;
      c.group.visible = near;
      if (near) c.update(t, clock);
    }
    for (const s of this.spin) s.how(t);
  }

  private number(id: CenterId): Mesh {
    const no = String(CENTER.indexOf(id) + 1);
    const wide = no.length > 1 ? 0.62 : 0.4;
    const n = label(no, wide, 0.4, { fg: id === 'security' ? '#ffffff' : INK, size: 0.86 });
    n.position.set(-HALF_W + 0.22 + wide / 2, yOf(id) + FLOOR_H - 0.62, -HALF_D + 0.1);
    return n;
  }

  private room(id: CenterId): Room {
    const theme = THEMES[id];
    const r = new Room(theme);
    const { kit } = r;
    const y = yOf(id);
    const h = FLOOR_H - 0.24;
    kit.box(HALF_W * 2 + 0.36, 0.24, HALF_D * 2 + 0.36, 0, y - 0.12, 0, PAPER, { r: 0.07 });
    kit.box(HALF_W * 2 - 0.06, 0.03, HALF_D * 2 - 0.06, 0, y + 0.012, 0, theme.carpet, { r: 0 });
    kit.box(HALF_W * 2, h, 0.14, 0, y + h / 2, -HALF_D, theme.wall, { r: 0.02 });
    kit.box(0.14, h, HALF_D * 2, HALF_W, y + h / 2, 0, theme.side, { r: 0.02 });
    kit.box(HALF_W * 2 - 0.1, 0.12, 0.05, 0, y + 0.08, -HALF_D + 0.09, PAPER, { r: 0 }).box(0.05, 0.12, HALF_D * 2 - 0.1, HALF_W - 0.09, y + 0.08, 0, PAPER, { r: 0 });
    kit.cyl(0.085, 0.085, h, -HALF_W + 0.1, y + h / 2, -HALF_D + 0.1, PAPER).cyl(0.085, 0.085, h, HALF_W - 0.06, y + h / 2, HALF_D - 0.12, PAPER);
    for (const x of [-2.4, 0.2, 2.8]) kit.cyl(0.01, 0.01, 0.22, x, y + h - 0.11, 0.55, INK, { seg: 5 }).cyl(0.1, 0.24, 0.13, x, y + h - 0.28, 0.55, id === 'security' ? '#ff8fab' : '#fff6d8');
    this.furnish(id, r, y);
    return r;
  }

  private furnish(id: CenterId, r: Room, y: number) {
    const { kit } = r;
    const back = -HALF_D + 0.1;
    const cabinet = (x: number, z: number, color: string, light: string) => {
      kit.box(0.56, 1.15, 0.46, x, y + 0.6, z, color);
      for (let d = 0; d < 3; d++) kit.box(0.44, 0.29, 0.03, x, y + 0.27 + d * 0.35, z + 0.24, light, { r: 0.01 }).box(0.16, 0.03, 0.04, x, y + 0.32 + d * 0.35, z + 0.26, PAPER, { r: 0 });
    };
    switch (id) {
      case 'office':
        for (let i = 0; i < 3; i++) cabinet(-3.7 + i * 0.62, -1.92, '#b98a5e', '#d3a678');
        r.window(-1.3, y + 1.4, 1.3, 1.05);
        // Pails and dippers, the pride of the house
        kit.box(1.9, 0.06, 0.5, 2.95, y + 1.5, -1.98, PAPER, { r: 0 });
        ['#2f6bff', '#ea3355', '#2fb36b', '#ffc93c'].forEach((c, i) => kit.cyl(0.19, 0.14, 0.3, 2.25 + i * 0.46, y + 1.69, -1.98, c, { seg: 16 }).ring(0.17, 0.014, 2.25 + i * 0.46, y + 1.86, -1.98, INK, { arc: Math.PI }));
        // Copier
        kit.box(0.8, 0.8, 0.6, 3.6, y + 0.42, -0.9, PAPER, { ry: -Math.PI / 2 }).box(0.84, 0.16, 0.64, 3.6, y + 0.9, -0.9, '#8088b5', { ry: -Math.PI / 2 }).box(0.3, 0.05, 0.2, 3.35, y + 1.0, -0.9, '#7fe0c3', { r: 0 });
        r.frame(0.9, y + 1.5, 0.9, 0.7, '#fff2c9', WIRE.brown);
        kit.box(0.5, 0.06, 0.03, 0.9, y + 1.58, back + 0.05, RED, { r: 0 }).box(0.36, 0.05, 0.03, 0.9, y + 1.42, back + 0.05, INK, { r: 0 });
        r.plant(-3.8, y, 1.7, 1.1);
        break;
      case 'books':
        // A wall of ledgers
        for (const lvl of [0.4, 1.0, 1.6]) kit.box(2.6, 0.06, 0.4, 2.75, y + lvl, -2.0, '#a8794c', { r: 0 });
        for (let i = 0; i < 26; i++) kit.box(0.11 + (i % 3) * 0.02, 0.4 - (i % 4) * 0.03, 0.28, 1.6 + (i % 13) * 0.185, y + (i < 13 ? 0.63 : 1.23), -2.0, ['#2fb36b', '#94613f', '#1b6e45', '#c9a26a', '#ea3355'][i % 5]!, { r: 0 });
        r.boxes(1.7, y + 1.63, -2.0, [[0, 0, 0, 0.34], [0.5, 0, 0, 0.3], [1.0, 0, 0, 0.36], [1.55, 0, 0, 0.3]]);
        r.window(-1.0, y + 1.4, 1.4, 1.05);
        r.frame(-2.9, y + 1.5, 1.0, 0.8, PAPER, '#c9a26a');
        kit.ball(0.16, -2.9, y + 1.56, back + 0.05, '#ffb24d', 1, 1.1, 0.1).box(0.4, 0.05, 0.03, -2.9, y + 1.3, back + 0.05, INK, { r: 0 });
        // The safe
        kit.box(0.7, 0.8, 0.6, -3.75, y + 0.42, -1.75, '#4b5388').cyl(0.12, 0.12, 0.06, -3.75, y + 0.5, -1.42, '#c9cfe8', { rx: Math.PI / 2 });
        // Receipts on a spike
        kit.cyl(0.02, 0.02, 0.5, 0.62, y + 1.0, 0.12, INK).cyl(0.12, 0.12, 0.03, 0.62, y + 0.77, 0.12, INK);
        for (let i = 0; i < 5; i++) kit.box(0.2, 0.012, 0.26, 0.62, y + 0.82 + i * 0.05, 0.12, PAPER, { r: 0, ry: i * 0.5 });
        break;
      case 'callcenter':
        // Boxes between the desks, a board with the number of people who wait
        for (const x of [-1.72, 0.62, 2.95]) kit.box(0.07, 1.0, 1.5, x, y + 0.92, 0.0, '#2b8d86', { r: 0.03 });
        r.frame(-0.4, y + 1.62, 2.5, 0.72, INK, PAPER);
        r.window(2.6, y + 1.42, 1.2, 1.0);
        kit.box(0.9, 0.5, 0.05, -3.2, y + 1.55, back, '#ffd45c', { r: 0.02 });
        for (let i = 0; i < 3; i++) kit.ball(0.07, -3.45 + i * 0.25, y + 1.55, back + 0.05, PAPER, 1, 1, 0.3);
        r.plant(3.85, y, -1.7, 1.2);
        kit.box(0.6, 1.1, 0.5, -3.75, y + 0.56, 1.5, PAPER).box(0.3, 0.2, 0.3, -3.75, y + 1.22, 1.5, '#7fb7ff');
        break;
      case 'assistant':
        // Three clocks: Chicago, Leeds, Sydney
        for (const [i, hand] of [2.4, 0.6, -1.9].entries()) kit.cyl(0.3, 0.3, 0.06, -3.2 + i * 0.85, y + 1.65, back, PAPER, { rx: Math.PI / 2, seg: 24 }).box(0.03, 0.2, 0.03, -3.2 + i * 0.85 + Math.sin(hand) * 0.09, y + 1.65 + Math.cos(hand) * 0.09, back + 0.05, INK, { r: 0, rz: -hand }).box(0.03, 0.14, 0.03, -3.2 + i * 0.85, y + 1.71, back + 0.05, RED, { r: 0 });
        r.window(0.4, y + 1.4, 1.5, 1.1);
        // Coffee bar of the co-working place
        kit.box(1.7, 1.0, 0.5, 3.1, y + 0.5, -1.85, '#8a4b63').box(1.8, 0.07, 0.62, 3.1, y + 1.03, -1.85, PAPER).box(0.5, 0.5, 0.36, 2.8, y + 1.32, -1.9, RED).box(0.3, 0.14, 0.1, 2.8, y + 1.42, -1.7, INK, { r: 0.01 });
        for (let i = 0; i < 4; i++) kit.cyl(0.06, 0.05, 0.12, 3.3 + i * 0.16, y + 1.12, -1.85, [PAPER, '#ffd45c', '#7fe0c3', '#7fb7ff'][i]!);
        // Sofa and cat
        kit.box(1.6, 0.34, 0.66, -3.0, y + 0.24, 0.9, '#f0568c').box(1.6, 0.5, 0.2, -3.0, y + 0.55, 0.6, '#f0568c');
        kit.ball(0.17, -2.7, y + 0.55, 0.95, '#ffb24d', 1.5, 0.85, 1).ball(0.12, -2.45, y + 0.68, 1.0, '#ffb24d').cyl(0, 0.045, 0.09, -2.5, y + 0.8, 1.0, '#ffb24d', { seg: 4 }).cyl(0, 0.045, 0.09, -2.4, y + 0.8, 1.0, '#ffb24d', { seg: 4 });
        r.plant(3.75, y, 1.3, 1.4);
        break;
      case 'data':
        r.frame(-0.55, y + 1.5, 2.4, 1.05, PAPER, '#4f7fb0');
        for (let i = 0; i < 7; i++) kit.box(0.2, 0.14 + ((i * 5) % 7) * 0.09, 0.03, -1.45 + i * 0.3, y + 1.08 + (0.14 + ((i * 5) % 7) * 0.09) / 2, back + 0.05, [WIRE.blue, WIRE.orange, WIRE.green][i % 3]!, { r: 0 });
        r.frame(-3.1, y + 1.55, 1.1, 0.9, '#eaf6ff', PAPER);
        kit.cyl(0.3, 0.3, 0.04, -3.1, y + 1.55, back + 0.05, '#ffc93c', { rx: Math.PI / 2, seg: 24 }).box(0.3, 0.03, 0.05, -2.96, y + 1.55, back + 0.06, INK, { r: 0 });
        r.window(2.7, y + 1.4, 1.4, 1.05);
        // The model supermarket
        kit.box(1.0, 0.72, 0.6, 3.5, y + 0.37, -1.6, PAPER).box(0.7, 0.4, 0.4, 3.5, y + 0.95, -1.6, '#ff8a1f').box(0.8, 0.08, 0.5, 3.5, y + 1.18, -1.6, RED);
        r.plant(-3.85, y, 1.6, 1.25);
        break;
      case 'qa':
        // Phones of every size on the wall
        for (let i = 0; i < 7; i++) kit.box(0.24 + (i % 3) * 0.06, 0.44 + (i % 3) * 0.1, 0.05, -1.5 + i * 0.42, y + 1.55, back, INK, { r: 0.03 }).box(0.18 + (i % 3) * 0.06, 0.32 + (i % 3) * 0.1, 0.03, -1.5 + i * 0.42, y + 1.56, back + 0.03, ['#7fe0c3', '#7fb7ff', '#ff8fab', '#ffd45c'][i % 4]!, { r: 0 });
        // The board with the notes
        r.frame(-3.05, y + 1.5, 1.4, 1.0, PAPER, '#8088b5');
        for (let i = 0; i < 9; i++) kit.box(0.24, 0.18, 0.03, -3.5 + (i % 3) * 0.44, y + 1.8 - Math.floor(i / 3) * 0.28, back + 0.05, ['#ffd45c', '#ff8fab', '#7fe0c3'][i % 3]!, { r: 0, rz: (i % 2 ? 1 : -1) * 0.06 });
        r.window(2.9, y + 1.42, 1.2, 1.0);
        // The plush bug
        kit.ball(0.34, 3.6, y + 0.36, -1.3, RED, 1.1, 0.85, 1).ball(0.18, 3.36, y + 0.4, -1.0, INK).box(0.02, 0.5, 0.4, 3.6, y + 0.45, -1.28, INK, { r: 0 });
        for (const [dx, dz] of [[-0.2, 0.2], [0.2, 0.2], [0, 0.32]] as const) kit.ball(0.06, 3.6 + dx, y + 0.56, -1.3 + dz, INK);
        r.plant(-3.85, y, 1.6, 1.0);
        break;
      case 'webdev':
        // A sign with two brackets and a slash
        kit.box(0.09, 0.5, 0.05, -1.35, y + 1.72, back + 0.05, '#ffe45c', { rz: -0.55, r: 0.02 }).box(0.09, 0.5, 0.05, -1.35, y + 1.36, back + 0.05, '#ffe45c', { rz: 0.55, r: 0.02 });
        kit.box(0.09, 0.95, 0.05, -0.72, y + 1.54, back + 0.05, '#ff8fab', { rz: -0.28, r: 0.02 });
        kit.box(0.09, 0.5, 0.05, -0.1, y + 1.72, back + 0.05, '#7fe0c3', { rz: 0.55, r: 0.02 }).box(0.09, 0.5, 0.05, -0.1, y + 1.36, back + 0.05, '#7fe0c3', { rz: -0.55, r: 0.02 });
        r.frame(-3.05, y + 1.5, 1.4, 1.0, PAPER, INK);
        kit.box(1.1, 0.16, 0.03, -3.05, y + 1.82, back + 0.05, '#c3b5ff', { r: 0 }).box(0.5, 0.42, 0.03, -3.35, y + 1.45, back + 0.05, '#ffd45c', { r: 0 }).box(0.44, 0.08, 0.03, -2.76, y + 1.58, back + 0.05, '#8088b5', { r: 0 }).box(0.44, 0.08, 0.03, -2.76, y + 1.42, back + 0.05, '#8088b5', { r: 0 });
        r.window(2.5, y + 1.42, 1.5, 1.05);
        kit.ball(0.5, 3.55, y + 0.3, -1.2, '#ff8a1f', 1.15, 0.62, 1.05).ball(0.34, 3.6, y + 0.6, -1.45, '#ff9d42', 1.1, 0.85, 0.6);
        r.plant(-3.85, y, 1.6, 1.3);
        break;
      case 'network':
        for (const x of [2.9, 3.65]) {
          kit.box(0.66, 2.05, 0.72, x, y + 1.05, -1.72, '#1b2550');
          for (let i = 0; i < 8; i++) kit.box(0.54, 0.16, 0.03, x, y + 0.32 + i * 0.22, -1.35, i % 2 ? '#33417f' : '#4a5cae', { r: 0 }).box(0.05, 0.05, 0.03, x - 0.2, y + 0.32 + i * 0.22, -1.33, i % 3 ? '#59e39a' : WIRE.orange, { r: 0 }).box(0.05, 0.05, 0.03, x - 0.1, y + 0.32 + i * 0.22, -1.33, '#59e39a', { r: 0 });
        }
        // Cables under the ceiling
        [WIRE.orange, WIRE.green, WIRE.blue, '#ffd45c'].forEach((c, i) => kit.box(6.6, 0.05, 0.05, -0.2, y + 2.12 - i * 0.06, -HALF_D + 0.2, c, { r: 0 }));
        r.frame(-0.6, y + 1.4, 2.3, 0.95, '#eef3ff', INK);
        for (const [dx, dy] of [[-0.8, 0.2], [0, 0.25], [0.8, 0.1], [-0.4, -0.25], [0.45, -0.25]] as const) kit.box(0.26, 0.18, 0.03, -0.6 + dx, y + 1.4 + dy, back + 0.05, WIRE.blue, { r: 0 });
        kit.box(0.8, 0.02, 0.03, -1.0, y + 1.62, back + 0.045, INK, { r: 0 }).box(0.8, 0.02, 0.03, -0.2, y + 1.57, back + 0.045, INK, { r: 0 }).box(0.02, 0.5, 0.03, -0.6, y + 1.4, back + 0.045, INK, { r: 0 });
        // Cable drum
        kit.cyl(0.42, 0.42, 0.06, 3.5, y + 0.44, 0.9, '#d9a066', { rx: Math.PI / 2, seg: 22 }).cyl(0.42, 0.42, 0.06, 3.5, y + 0.44, 1.3, '#d9a066', { rx: Math.PI / 2, seg: 22 }).cyl(0.3, 0.3, 0.36, 3.5, y + 0.44, 1.1, WIRE.blue, { rx: Math.PI / 2, seg: 22 });
        r.plant(-3.85, y, 1.6, 0.9);
        break;
      case 'security': {
        // The big wall of screens
        kit.box(5.4, 1.35, 0.08, -0.5, y + 1.55, back, INK, { r: 0.03 });
        for (let i = 0; i < 8; i++) kit.box(1.24, 0.58, 0.03, -2.45 + (i % 4) * 1.3, y + 1.86 - Math.floor(i / 4) * 0.62, back + 0.05, ['#1f5f52', '#173f63', '#5a2340', '#1f5f52'][(i * 3) % 4]!, { r: 0 });
        for (let i = 0; i < 14; i++) kit.box(0.1, 0.06 + ((i * 7) % 5) * 0.07, 0.03, -2.95 + i * 0.36, y + 1.72 + ((i * 7) % 5) * 0.035, back + 0.075, i % 5 === 3 ? RED : '#59e39a', { r: 0 });
        kit.ring(0.2, 0.02, 0.15, y + 1.24, back + 0.08, '#7fb7ff').ring(0.1, 0.02, 0.15, y + 1.24, back + 0.08, '#7fb7ff');
        kit.box(0.5, 0.34, 0.03, 2.9, y + 1.62, back, RED, { r: 0.02 });
        // Basket of the dog
        kit.cyl(0.5, 0.42, 0.2, -3.45, y + 0.12, 1.25, '#94613f', { seg: 22 }).cyl(0.42, 0.42, 0.06, -3.45, y + 0.2, 1.25, '#ffd45c', { seg: 22 });
        kit.box(0.7, 1.3, 0.5, 3.7, y + 0.66, -1.75, '#2a2440').box(0.5, 0.2, 0.03, 3.7, y + 1.0, -1.48, '#59e39a', { r: 0 });
        break;
      }
      case 'project': {
        // The plan of everything: seven bars that wait for each other
        r.frame(-0.75, y + 1.5, 3.1, 1.12, PAPER, INK);
        for (let i = 1; i < 6; i++) kit.box(0.015, 0.98, 0.02, -2.3 + i * 0.52, y + 1.5, back + 0.045, '#d7dcf0', { r: 0 });
        ([[-1.75, 0.9, WIRE.blue], [-1.2, 0.62, WIRE.orange], [-0.72, 0.74, WIRE.green], [-0.6, 1.1, '#ffc93c'], [-0.05, 0.52, WIRE.blue], [0.28, 0.6, RED], [0.52, 0.3, WIRE.green]] as const).forEach(([x, w, c], i) => kit.box(w, 0.09, 0.03, x, y + 1.93 - i * 0.142, back + 0.055, c, { r: 0 }));
        kit.box(0.025, 1.0, 0.03, -0.32, y + 1.5, back + 0.065, RED, { r: 0 });
        // A board on wheels, with cards that nobody has finished yet
        kit.box(1.5, 0.98, 0.07, 3.05, y + 1.35, -1.75, PAPER, { ry: -0.18 }).box(0.06, 0.95, 0.06, 2.42, y + 0.45, -1.86, INK).box(0.06, 0.95, 0.06, 3.68, y + 0.45, -1.62, INK);
        for (let i = 0; i < 9; i++) kit.box(0.27, 0.17, 0.03, 2.62 + (i % 3) * 0.43, y + 1.66 - Math.floor(i / 3) * 0.26, -1.78 + (i % 3) * 0.08, ['#ffd45c', '#ff8fab', '#7fe0c3', '#7fb7ff'][(i * 3) % 4]!, { r: 0, ry: -0.18, rz: (i % 2 ? 1 : -1) * 0.05 });
        // From another life: a folding chair, a clapperboard and a megaphone
        for (const s of [-1, 1]) kit.box(0.05, 0.95, 0.05, -3.72 + s * 0.2, y + 0.46, 1.35, '#94613f', { rz: s * 0.5 }).box(0.05, 0.6, 0.05, -3.72 + s * 0.27, y + 1.05, 1.08, '#94613f');
        kit.box(0.6, 0.04, 0.46, -3.72, y + 0.74, 1.3, INK, { r: 0 }).box(0.6, 0.3, 0.04, -3.72, y + 1.2, 1.08, INK, { r: 0 });
        kit.box(0.62, 0.44, 0.04, -3.3, y + 1.45, back, INK, { r: 0.01 }).box(0.62, 0.11, 0.05, -3.3, y + 1.74, back + 0.01, PAPER, { r: 0, rz: 0.12 });
        for (let i = 0; i < 4; i++) kit.box(0.08, 0.12, 0.06, -3.53 + i * 0.155, y + 1.71 + i * 0.019, back + 0.015, INK, { r: 0, rz: 0.12 });
        kit.cyl(0.19, 0.06, 0.36, -3.3, y + 0.98, -1.85, RED, { rx: Math.PI / 2, seg: 18 }).box(0.5, 0.9, 0.4, -3.3, y + 0.42, -1.9, '#ffffff');
        r.plant(1.45, y, -1.8, 0.8);
        break;
      }
      case 'founder': {
        // The first cart, with the wheel that squeaks
        kit.box(1.5, 0.62, 0.72, -3.15, y + 0.72, -1.35, '#ea3355', { r: 0.04 }).box(1.6, 0.07, 0.82, -3.15, y + 1.06, -1.35, '#fff4e6').box(1.52, 0.1, 0.74, -3.15, y + 0.66, -1.35, '#ffc93c', { r: 0 });
        for (const x of [-3.72, -2.58]) kit.ring(0.26, 0.045, x, y + 0.28, -0.96, INK).cyl(0.05, 0.05, 0.08, x, y + 0.28, -0.96, '#ffc93c', { rx: Math.PI / 2 });
        for (const x of [-3.85, -2.45]) kit.cyl(0.025, 0.025, 1.0, x, y + 1.55, -1.35, '#94613f', { seg: 6 });
        for (let i = 0; i < 6; i++) kit.box(0.27, 0.07, 1.0, -3.825 + i * 0.27, y + 2.08, -1.32, i % 2 ? PAPER : '#ea3355', { r: 0, rx: 0.14 });
        ['#8a5bd6', '#59d98f', '#ffc93c', '#ea3355'].forEach((c, i) => kit.cyl(0.11, 0.09, 0.26, -3.65 + i * 0.27, y + 1.23, -1.3, c, { seg: 14 }).cyl(0.115, 0.115, 0.03, -3.65 + i * 0.27, y + 1.37, -1.3, PAPER, { seg: 14 }));
        // The first banknote, the first opening day, and the best view of the house
        r.window(0.1, y + 1.4, 1.9, 1.15);
        r.frame(1.75, y + 1.62, 0.7, 0.42, '#fff2c9', WIRE.brown);
        kit.box(0.46, 0.2, 0.03, 1.75, y + 1.62, back + 0.05, '#7ea31a', { r: 0 });
        // Shelf with everything that somebody has started in this room
        for (const lvl of [0.42, 1.0, 1.58]) kit.box(1.5, 0.06, 0.42, 3.2, y + lvl, -1.98, '#a8794c', { r: 0 });
        kit.box(0.06, 1.75, 0.42, 2.46, y + 0.88, -1.98, '#94613f', { r: 0 }).box(0.06, 1.75, 0.42, 3.94, y + 0.88, -1.98, '#94613f', { r: 0 });
        for (let i = 0; i < 5; i++) kit.cyl(0.1, 0.1, 0.26, 2.68 + i * 0.25, y + 1.17, -1.95, ['#ffb24d', '#ea3355', '#7fe0c3', '#c58cff', '#ffd45c'][i]!, { seg: 12 }).box(0.17, 0.2 + (i % 3) * 0.05, 0.2, 2.68 + i * 0.25, y + 1.72 + (i % 3) * 0.025, -1.95, ['#7fb7ff', '#ff8fab', '#ffffff', '#2fb36b', '#ff8a1f'][i]!, { r: 0.01 });
        r.boxes(2.75, y + 0.45, -1.98, [[0, 0, 0, 0.3], [0.45, 0, 0, 0.34], [0.95, 0, 0, 0.28]]);
        r.plant(3.9, y, -0.4, 1.0);
        break;
      }
    }
  }

  /** Bantay guards the network, mostly by sleeping next to it. */
  private dog() {
    const g = new Group();
    const y = yOf('security');
    const material = this.levels.security.material;
    const fur = '#d9a066';
    const body = new Kit().ball(0.24, 0, 0.18, 0, fur, 1.45, 0.8, 1).ball(0.07, 0.3, 0.06, 0.16, PAPER).ball(0.07, 0.12, 0.06, 0.22, PAPER).bake(material);
    const head = new Group();
    head.position.set(0.32, 0.34, 0.06);
    head.add(new Kit().ball(0.17, 0, 0, 0, fur, 1, 0.95, 1).ball(0.09, 0.08, -0.05, 0.12, PAPER, 1.1, 0.8, 1).ball(0.03, 0.12, -0.02, 0.2, INK).ball(0.02, 0.0, 0.05, 0.16, INK).ball(0.02, 0.12, 0.05, 0.13, INK).pill(0.05, 0.12, -0.14, -0.02, 0.03, '#94613f', { rz: 0.5 }).pill(0.05, 0.12, 0.12, 0.05, -0.12, '#94613f', { rz: -0.4 }).bake(material));
    const tail = new Group();
    tail.position.set(-0.32, 0.24, 0);
    tail.add(new Kit().pill(0.04, 0.22, -0.06, 0.12, 0, fur, { rz: 0.5 }).bake(material));
    g.add(body, head, tail);
    g.position.set(-3.45, y + 0.16, 1.25);
    g.rotation.y = -0.5;
    this.group.add(g);
    this.spin.push({
      mesh: g,
      how: (t) => {
        tail.rotation.z = Math.sin(t * 6) * 0.35 * Math.max(0, Math.sin(t * 0.4));
        head.rotation.z = Math.sin(t * 0.7) * 0.08;
        head.rotation.y = Math.sin(t * 0.31) > 0.5 ? 0.5 : 0;
      },
    });
  }

  private outside() {
    const top = CENTER.length * FLOOR_H;
    const k = new Kit();
    k.box(HALF_W * 2 + 0.5, 0.3, HALF_D * 2 + 0.5, 0, top - 0.06, 0, PAPER, { r: 0.08 }).box(HALF_W * 2 + 0.1, 0.05, HALF_D * 2 + 0.1, 0, top + 0.1, 0, '#c6cdeb', { r: 0 });
    // What the building is called after: a glass of everything
    k.cyl(0.95, 0.62, 1.7, 0, top + 1.0, -0.2, '#dff4ff', { seg: 28 }).cyl(0.9, 0.7, 0.32, 0, top + 0.42, -0.2, '#ea3355', { seg: 28 }).cyl(0.96, 0.82, 0.32, 0, top + 0.82, -0.2, '#59d98f', { seg: 28 }).cyl(1.0, 0.9, 0.32, 0, top + 1.22, -0.2, '#ffc93c', { seg: 28 });
    k.ball(0.55, -0.25, top + 2.0, -0.1, '#8a5bd6').ball(0.42, 0.4, top + 1.95, 0.0, PAPER).ball(0.12, 0.0, top + 2.6, -0.1, RED).cyl(0.05, 0.05, 1.9, 0.75, top + 2.2, -0.5, WIRE.orange, { rz: -0.35 });
    for (const x of [-3.0, 3.0]) k.box(0.1, 0.55, 0.1, x, top + 0.35, 1.8, INK, { r: 0 });
    k.box(7.4, 0.95, 0.16, 0, top + 0.95, 1.8, INK, { r: 0.08 });
    // Street, trees, and a jeepney that is always full
    k.box(13, 0.3, 6.4, 0, -0.4, 0.2, '#a7dd8f', { r: 0.06 }).box(13, 0.06, 1.7, 0, -0.24, 3.0, '#8a92b8', { r: 0 });
    for (let i = 0; i < 6; i++) k.box(1.0, 0.02, 0.1, -5.5 + i * 2.2, -0.2, 3.0, PAPER, { r: 0 });
    for (const [x, z, s] of [[-5.4, -1.0, 1.0], [5.5, -0.6, 1.15], [5.6, 1.4, 0.7]] as const) k.cyl(0.1 * s, 0.14 * s, 1.1 * s, x, 0.3 * s, z, '#94613f').ball(0.62 * s, x, 1.25 * s, z, '#5cc98d').ball(0.45 * s, x + 0.35 * s, 1.0 * s, z + 0.2, '#74d99f');
    const glow: Glow = { value: new Color(0.08, 0.08, 0.08) };
    const material = roomMaterial(glow);
    this.group.add(k.bake(material));
    const jeep = new Group();
    const j = new Kit();
    j.box(2.3, 0.62, 0.86, 0, 0.62, 0, RED, { r: 0.08 }).box(1.7, 0.5, 0.82, -0.2, 1.12, 0, '#ffd45c', { r: 0.06 }).box(1.9, 0.09, 0.94, -0.18, 1.42, 0, PAPER, { r: 0.03 }).box(0.7, 0.46, 0.8, 1.4, 0.56, 0, '#c9cfe8', { r: 0.08 }).box(2.32, 0.08, 0.9, 0, 0.72, 0, WIRE.blue, { r: 0 });
    for (const x of [-0.75, 1.25]) for (const z of [-0.42, 0.42]) j.cyl(0.24, 0.24, 0.16, x, 0.24, z, INK, { rx: Math.PI / 2, seg: 16 });
    for (let i = 0; i < 4; i++) j.box(0.28, 0.26, 0.86, -0.85 + i * 0.42, 1.16, 0, '#dff4ff', { r: 0 });
    jeep.add(j.bake(material));
    jeep.position.set(0, -0.2, 3.0);
    this.group.add(jeep);
    this.spin.push({ mesh: jeep, how: (t) => void ((jeep.position.x = ((t * 1.1) % 16) - 8), (jeep.position.y = -0.2 + Math.abs(Math.sin(t * 9)) * 0.02), (jeep.visible = Math.abs(jeep.position.x) < 6.2)) });
    const sign = label('HALO-HALO CENTER', 7.0, 0.76, { fg: '#ffffff', size: 0.74 });
    sign.position.set(0, top + 0.95, 1.89);
    this.group.add(sign);
  }

  /** Lamps follow the sky, the floor you are on a little brighter than the rest. */
  light(lamps: number) {
    for (const id of CENTER) this.levels[id].glow.value.set(id === 'security' ? '#ffd9f0' : '#fff2de').multiplyScalar(lamps * this.levels[id].power * (id === this.at ? 0.46 : 0.34));
  }
  cheer() {
    const crew = [...crewOf(this.at as CareerId).map((c) => c.id), `you:${this.at}`];
    crew.forEach((id, i) => gsap.delayedCall(i * 0.08, () => this.cast.get(id)?.hop()));
  }
}
