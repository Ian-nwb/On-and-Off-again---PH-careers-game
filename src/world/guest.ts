import { Color, Group, type Mesh, Vector3 } from 'three';
import type { Look } from '../careers/cast';
import { type Glow, Kit, roomMaterial } from './kit';
import { INK, PAPER, RED, WIRE } from './palette';
import { Character } from './people';
import type { Shot } from './rig';

/** On the other side of the classroom: wherever the person lives who is talking to you. */
const HOME = new Vector3(-120, 0, 0);
const WALLS = [
  ['#ffd9a8', '#c98f5a'],
  ['#bfe0ff', '#5b8fc4'],
  ['#d9ccff', '#7b67c9'],
  ['#ffc8dc', '#c96b8f'],
  ['#c2ecd2', '#5aa57c'],
  ['#fff0b8', '#c9a23f'],
] as const;

const hash = (s: string) => [...s].reduce((h, c) => Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0, 2166136261);

export class Guest {
  readonly group = new Group();
  actor: Character | null = null;
  private who = '';
  private room: Mesh | null = null;
  private readonly glow: Glow = { value: new Color('#fff2de').multiplyScalar(0.36) };
  private readonly material = roomMaterial(this.glow);

  constructor() {
    this.group.position.copy(HOME);
    this.group.visible = false;
  }

  /** The same name always sits in the same room. */
  set(id: string, look: Look, desk: boolean) {
    const key = `${id}${desk}`;
    if (key === this.who) return;
    this.who = key;
    this.actor?.dispose();
    if (this.room) {
      this.room.geometry.dispose();
      this.room.removeFromParent();
    }
    const h = hash(id);
    const [wall, floor] = WALLS[h % WALLS.length]!;
    const k = new Kit();
    k.box(16, 0.2, 6, 0, -0.1, 1.4, floor, { r: 0 }).box(16, 12, 0.14, 0, 6, -1.4, desk ? '#ffe3b8' : wall, { r: 0 }).box(16, 0.16, 0.06, 0, 0.09, -1.31, PAPER, { r: 0 });
    // Something on the wall, something in the corner
    if (h % 3 === 0) k.box(1.3, 1.1, 0.06, -1.7, 1.75, -1.3, PAPER).box(0.56, 0.96, 0.03, -2.0, 1.75, -1.26, '#dff4ff', { r: 0 }).box(0.56, 0.96, 0.03, -1.4, 1.75, -1.26, '#dff4ff', { r: 0 });
    else if (h % 3 === 1) k.box(0.9, 0.7, 0.06, -1.7, 1.75, -1.3, INK).box(0.76, 0.56, 0.03, -1.7, 1.75, -1.26, '#ff8fab', { r: 0 }).ball(0.14, -1.6, 1.8, -1.25, '#ffd45c', 1, 1, 0.1);
    else k.box(1.4, 0.05, 0.3, -1.7, 1.5, -1.2, PAPER, { r: 0 }).box(0.14, 0.4, 0.22, -2.1, 1.72, -1.2, WIRE.blue, { r: 0 }).box(0.12, 0.34, 0.22, -1.94, 1.69, -1.2, WIRE.orange, { r: 0 }).ball(0.13, -1.4, 1.65, -1.2, WIRE.green, 1, 1.2, 1);
    k.cyl(0.2, 0.15, 0.3, 1.7, 0.15, -0.8, PAPER);
    for (let i = 0; i < 7; i++) k.ball(0.2, 1.7 + Math.cos(i * 0.9) * 0.18, 0.56 + (i % 4) * 0.17, -0.8 + Math.sin(i * 0.9) * 0.12, i % 2 ? '#2fb36b' : '#259a5b', 0.8, 1.5, 0.6);
    if (!desk) {
      // A chair and a small table with a phone on it
      k.box(0.56, 0.09, 0.5, 0, 0.38, -0.02, INK).box(0.56, 0.62, 0.08, 0, 0.8, -0.32, INK, { rx: -0.1 });
      k.box(1.5, 0.07, 0.6, 0.1, 0.72, 0.66, '#fff4e8').box(0.07, 0.7, 0.5, -0.55, 0.36, 0.66, '#8088b5').box(0.07, 0.7, 0.5, 0.75, 0.36, 0.66, '#8088b5');
      k.box(0.16, 0.025, 0.28, 0.42, 0.77, 0.66, INK, { r: 0.01, ry: 0.3 }).cyl(0.05, 0.045, 0.12, -0.42, 0.82, 0.62, RED);
    } else k.box(2.4, 0.9, 0.4, 0.1, 0.46, 0.72, '#a86a3d').box(2.5, 0.07, 0.52, 0.1, 0.94, 0.72, PAPER).ball(0.07, 0.85, 1.0, 0.72, '#ffc23d', 1, 0.7, 1);
    this.room = k.bake(this.material);
    this.group.add(this.room);
    this.actor = new Character(id, this.material, desk, look);
    this.actor.group.rotation.y = -0.22;
    this.group.add(this.actor.group);
  }

  shot(frame: 'full' | 'small' | 'slip', wide: boolean): Partial<Shot> {
    const area = wide ? { cy: 0.46, ch: 0.55 } : { full: { cy: 0.17, ch: 0.25 }, small: { cy: 0.12, ch: 0.155 }, slip: { cy: 0.115, ch: 0.2 } }[frame];
    return { x: HOME.x + 0.05, y: 1.2, z: 0, az: -0.12, el: 0.05, h: 1.5, w: 2.05, ...area };
  }

  update(t: number, clock: number) {
    if (this.group.visible) this.actor?.update(t, clock);
  }
}
