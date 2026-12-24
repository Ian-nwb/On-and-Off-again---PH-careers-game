import { CanvasTexture, Color, Group, Mesh, MeshBasicMaterial, PlaneGeometry, SRGBColorSpace, Vector3 } from 'three';
import { type Glow, Kit, roomMaterial } from './kit';
import { INK, PAPER, RED, WIRE } from './palette';
import type { Look } from '../careers/cast';
import { Character } from './people';
import type { Shot } from './rig';

/** Far away from the tower, on the other side of the workbench. */
const HOME = new Vector3(-60, 0, 0);

/** The training room: Mags, a whiteboard, and a chair for you. */
export class Classroom {
  readonly group = new Group();
  /** Mags in the basement, somebody else on every other floor. */
  teacher!: Character;
  private readonly material;
  private readonly glow: Glow = { value: new Color('#fff2de').multiplyScalar(0.36) };
  private readonly canvas = document.createElement('canvas');
  private readonly texture: CanvasTexture;
  private written = '';

  constructor() {
    this.group.position.copy(HOME);
    this.group.visible = false;
    this.material = roomMaterial(this.glow);
    const material = this.material;
    const k = new Kit();
    k.box(16, 0.2, 6, 0, -0.1, 1.4, '#3e8f86', { r: 0 }).box(16, 12, 0.14, 0, 6, -1.4, '#9be3d0', { r: 0 });
    k.box(16, 0.16, 0.06, 0, 0.09, -1.31, PAPER, { r: 0 });
    // The board
    k.box(2.94, 1.72, 0.08, -0.82, 1.76, -1.3, INK, { r: 0.05 }).box(2.9, 0.07, 0.16, -0.82, 0.87, -1.24, '#8088b5', { r: 0.02 });
    for (const [i, c] of [RED, WIRE.blue, WIRE.green].entries()) k.pill(0.025, 0.14, -1.6 + i * 0.22, 0.93, -1.2, c, { rz: Math.PI / 2 });
    k.box(0.22, 0.06, 0.09, -0.4, 0.93, -1.2, '#ffd45c', { r: 0.02 });
    // A shelf with things that were in tickets
    k.box(1.3, 0.05, 0.3, 3.2, 1.72, -1.2, PAPER, { r: 0 });
    for (let i = 0; i < 5; i++) k.box(0.12, 0.36 + (i % 3) * 0.05, 0.22, 2.74 + i * 0.14, 1.93, -1.2, ['#ff8fab', '#7fb7ff', '#ffd45c', '#ffffff', '#7b5cff'][i]!, { r: 0.01, rz: i === 4 ? -0.14 : 0 });
    k.ball(0.13, 3.62, 1.87, -1.18, '#59d98f', 1, 1.2, 1).cyl(0.09, 0.07, 0.12, 3.62, 1.78, -1.18, WIRE.orange);
    // Table with the laptop you follow along on
    k.box(1.5, 0.07, 0.62, -2.6, 0.78, -0.1, PAPER).box(0.08, 0.76, 0.5, -3.2, 0.38, -0.1, '#8088b5').box(0.08, 0.76, 0.5, -2.0, 0.38, -0.1, '#8088b5');
    k.box(0.52, 0.03, 0.36, -2.6, 0.83, -0.08, '#9aa5d3', { r: 0.01 }).box(0.52, 0.36, 0.03, -2.6, 1.0, -0.27, INK, { rx: -0.2, r: 0.01 });
    k.cyl(0.05, 0.045, 0.12, -2.12, 0.87, 0.02, RED);
    // Plant
    k.cyl(0.2, 0.15, 0.3, 2.3, 0.15, -0.9, PAPER);
    for (let i = 0; i < 7; i++) k.ball(0.19, 2.3 + Math.cos(i * 0.9) * 0.16, 0.52 + (i % 4) * 0.15, -0.9 + Math.sin(i * 0.9) * 0.12, i % 2 ? '#2fb36b' : '#259a5b', 0.8, 1.5, 0.6);
    this.group.add(k.bake(material));

    this.canvas.width = 720;
    this.canvas.height = 410;
    this.texture = new CanvasTexture(this.canvas);
    this.texture.colorSpace = SRGBColorSpace;
    this.texture.anisotropy = 4;
    const board = new Mesh(new PlaneGeometry(2.78, 1.56), new MeshBasicMaterial({ map: this.texture, toneMapped: false }));
    board.position.set(-0.82, 1.76, -1.25);
    this.group.add(board);

    this.setTeacher('mags');
    this.write('Hello', '');
  }

  setTeacher(id: string, look?: Look) {
    if (this.teacher?.id === id) return;
    this.teacher?.dispose();
    this.teacher = new Character(id, this.material, true, look);
    this.teacher.group.position.set(1.28, 0, -0.55);
    this.teacher.group.rotation.y = -0.22;
    this.teacher.setFace(3);
    this.group.add(this.teacher.group);
  }

  shot(frame: 'hub' | 'lesson'): Shot {
    return frame === 'hub'
      ? { x: HOME.x - 0.12, y: 1.5, z: -0.6, az: 0.08, el: 0.05, h: 2.3, w: 4.5, cy: 0.2, ch: 0.27 }
      : { x: HOME.x - 0.05, y: 1.62, z: -0.6, az: 0.08, el: 0.03, h: 1.75, w: 4.2, cy: 0.136, ch: 0.155 };
  }

  /** Puts a title on the board, as large as it will go. */
  write(title: string, sub: string) {
    const key = `${title}|${sub}`;
    if (key === this.written) return;
    this.written = key;
    const c = this.canvas.getContext('2d')!;
    const { width: w, height: h } = this.canvas;
    c.fillStyle = '#fdfdff';
    c.fillRect(0, 0, w, h);
    c.strokeStyle = '#e6ebfa';
    c.lineWidth = 3;
    for (let x = 60; x < w; x += 60) c.strokeRect(x, -5, 0.1, h + 10);
    for (let y = 50; y < h; y += 60) c.strokeRect(-5, y, w + 10, 0.1);
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillStyle = INK;
    let size = 118;
    let rows: string[] = [];
    const words = title.split(' ');
    for (; size > 44; size -= 6) {
      c.font = `400 ${size}px "Bagel Fat One", "Arial Black", sans-serif`;
      rows = [''];
      for (const word of words) {
        const next = `${rows.at(-1)} ${word}`.trim();
        if (c.measureText(next).width < w * 0.88 || !rows.at(-1)) rows[rows.length - 1] = next;
        else rows.push(word);
      }
      if (rows.length * size * 1.02 < h * (sub ? 0.66 : 0.86) && rows.every((r) => c.measureText(r).width < w * 0.92)) break;
    }
    const top = (sub ? h * 0.44 : h * 0.52) - ((rows.length - 1) * size * 1.02) / 2;
    rows.forEach((r, i) => c.fillText(r, w / 2, top + i * size * 1.02));
    if (sub) {
      c.font = '600 40px "Atkinson Next", sans-serif';
      c.fillStyle = '#505680';
      c.fillText(sub, w / 2, h * 0.88, w * 0.9);
    }
    this.texture.needsUpdate = true;
  }

  update(t: number, now: number) {
    if (this.group.visible) this.teacher.update(t, now);
  }
}
