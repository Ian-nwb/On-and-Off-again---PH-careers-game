import gsap from 'gsap';
import {
  CanvasTexture,
  Group,
  LinearFilter,
  type Mesh,
  MeshBasicMaterial,
  Mesh as ThreeMesh,
  type MeshLambertMaterial,
  SRGBColorSpace,
  SphereGeometry,
  type Texture,
} from 'three';
import type { Look } from '../careers/cast';
import type { PersonId } from '../game/engine/types';
import { Kit } from './kit';
import { INK, RED } from './palette';

export type CastId = PersonId | 'mags' | 'you';
/** 0 furious, 1 annoyed, 2 neutral, 3 pleased, 4 delighted, 5 worried, 6 blink, 7 shocked */
export type FaceId = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7;

const LOOKS: Record<CastId, Look> = {
  victoria: { skin: '#f3cdb0', hair: '#2b2238', style: 'bob', top: '#7b5cff', extra: ['pearls'] },
  arturo: { skin: '#d9a47e', hair: '#c9c6d6', style: 'side', top: '#3b4170', extra: ['tie', 'glasses'] },
  priya: { skin: '#b97a56', hair: '#201a2b', style: 'long', top: '#ff7fa3', extra: ['lanyard'] },
  theo: { skin: '#f0c7a4', hair: '#3a3a52', style: 'curly', top: '#2d2f45', extra: ['glasses'] },
  bea: { skin: '#e2ab84', hair: '#ff6f91', style: 'tail', top: '#ffd45c' },
  cora: { skin: '#e6b48f', hair: '#4a2f2a', style: 'bun', top: '#2fb36b', extra: ['glasses'] },
  ramon: { skin: '#c98f66', hair: '#241d25', style: 'short', top: '#7fb7ff', extra: ['beard'] },
  nina: { skin: '#7d4f3a', hair: '#1c1720', style: 'curly', top: '#ff9a4d', extra: ['scarf'] },
  dennis: { skin: '#f6d2b8', hair: '#d98a3d', style: 'spiky', top: '#ff5f6d', extra: ['tie'] },
  jaz: { skin: '#d59d76', hair: '#3d2b6b', style: 'long', top: '#7fe0c3' },
  marco: { skin: '#e3ae86', hair: '#33283a', style: 'side', top: '#4f6bff', extra: ['tie', 'headset'] },
  fe: { skin: '#e7b999', hair: '#e8e4ee', style: 'bun', top: '#c58cff', extra: ['pearls', 'glasses'] },
  dong: { skin: '#b9805a', hair: '#ff8a1f', style: 'cap', top: '#ffb24d', extra: ['beard'] },
  jonas: { skin: '#efc6a6', hair: '#8b5e3c', style: 'short', top: '#ffb24d' },
  hana: { skin: '#f7d9c0', hair: '#1f1b2e', style: 'bob', top: '#a9c8ff', extra: ['headset'] },
  owen: { skin: '#f4ccb0', hair: '#a4552f', style: 'short', top: '#ffffff', extra: ['beard'] },
  mags: { skin: '#c58a63', hair: '#5a3df0', style: 'side', top: '#ffffff', extra: ['headset', 'lanyard'] },
  you: { skin: '#e8bd98', hair: '#2c2f5e', style: 'spiky', top: '#2f6bff', extra: ['headset', 'lanyard'] },
};

/* ------------------------------------------------------------------ faces */

const CELL = 192;
const COLUMNS = 8;

function drawFace(ctx: CanvasRenderingContext2D, column: number, talking: boolean) {
  const x = column * CELL;
  const y = talking ? CELL : 0;
  ctx.save();
  ctx.translate(x + CELL / 2, y + CELL / 2);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.strokeStyle = INK;
  ctx.fillStyle = INK;

  const eye = (sx: number, kind: 'dot' | 'closed' | 'smile' | 'narrow' | 'wide') => {
    const ex = sx * 34;
    ctx.lineWidth = 9;
    ctx.beginPath();
    if (kind === 'dot' || kind === 'narrow') {
      ctx.ellipse(ex, -6, 9.5, kind === 'dot' ? 14 : 8, 0, 0, Math.PI * 2);
      ctx.fill();
      if (kind === 'dot') {
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(ex + 3, -12, 3.6, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = INK;
      }
    } else if (kind === 'wide') {
      ctx.fillStyle = '#ffffff';
      ctx.arc(ex, -8, 19, 0, Math.PI * 2);
      ctx.fill();
      ctx.lineWidth = 6;
      ctx.stroke();
      ctx.fillStyle = INK;
      ctx.beginPath();
      ctx.arc(ex, -8, 6, 0, Math.PI * 2);
      ctx.fill();
    } else if (kind === 'closed') {
      ctx.moveTo(ex - 12, -4);
      ctx.quadraticCurveTo(ex, 5, ex + 12, -4);
      ctx.stroke();
    } else {
      ctx.moveTo(ex - 13, 0);
      ctx.quadraticCurveTo(ex, -18, ex + 13, 0);
      ctx.stroke();
    }
  };
  const brow = (sx: number, inner: number, outer: number) => {
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(sx * 21, inner);
    ctx.lineTo(sx * 48, outer);
    ctx.stroke();
  };
  const cheeks = (color: string, alpha: number) => {
    ctx.globalAlpha = alpha;
    ctx.fillStyle = color;
    for (const sx of [-1, 1]) {
      ctx.beginPath();
      ctx.ellipse(sx * 56, 18, 13, 8, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    ctx.fillStyle = INK;
  };
  const curve = (w: number, h: number, my = 30) => {
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(-w, my);
    ctx.quadraticCurveTo(0, my + h, w, my);
    ctx.stroke();
  };
  const open = (w: number, h: number, my = 34, fill = '#a8324a') => {
    ctx.beginPath();
    ctx.ellipse(0, my, w, h, 0, 0, Math.PI * 2);
    ctx.fillStyle = fill;
    ctx.fill();
    ctx.lineWidth = 6;
    ctx.stroke();
    ctx.fillStyle = INK;
  };

  switch (column) {
    case 0:
      cheeks(RED, 0.75);
      eye(-1, 'narrow');
      eye(1, 'narrow');
      brow(-1, -18, -36);
      brow(1, -18, -36);
      if (talking) open(17, 15, 38);
      else curve(17, -16, 44);
      break;
    case 1:
      cheeks('#ff8fa3', 0.6);
      eye(-1, 'narrow');
      eye(1, 'narrow');
      brow(-1, -26, -30);
      brow(1, -26, -30);
      if (talking) open(12, 9, 36);
      else curve(14, -7, 38);
      break;
    case 2:
      cheeks('#ff8fa3', 0.5);
      eye(-1, 'dot');
      eye(1, 'dot');
      if (talking) open(11, 10, 32);
      else curve(9, 5, 31);
      break;
    case 3:
      cheeks('#ff8fa3', 0.65);
      eye(-1, 'dot');
      eye(1, 'dot');
      if (talking) open(14, 12, 33);
      else curve(16, 15, 26);
      break;
    case 4:
      cheeks('#ff7f98', 0.8);
      eye(-1, 'smile');
      eye(1, 'smile');
      open(talking ? 17 : 19, talking ? 15 : 12, 31);
      break;
    case 5:
      cheeks('#9fc3ff', 0.55);
      eye(-1, 'dot');
      eye(1, 'dot');
      brow(-1, -40, -30);
      brow(1, -40, -30);
      if (talking) open(10, 12, 36);
      else curve(11, -8, 37);
      break;
    case 6:
      cheeks('#ff8fa3', 0.5);
      eye(-1, 'closed');
      eye(1, 'closed');
      curve(9, 4, 31);
      break;
    case 7:
      eye(-1, 'wide');
      eye(1, 'wide');
      brow(-1, -44, -42);
      brow(1, -44, -42);
      open(12, talking ? 20 : 16, 40);
      break;
  }
  ctx.restore();
}

let atlas: CanvasTexture | null = null;
function faceAtlas(): CanvasTexture {
  if (atlas) return atlas;
  const canvas = document.createElement('canvas');
  canvas.width = CELL * COLUMNS;
  canvas.height = CELL * 2;
  const ctx = canvas.getContext('2d')!;
  for (let i = 0; i < COLUMNS; i++) {
    drawFace(ctx, i, false);
    drawFace(ctx, i, true);
  }
  atlas = new CanvasTexture(canvas);
  atlas.colorSpace = SRGBColorSpace;
  atlas.minFilter = LinearFilter;
  atlas.generateMipmaps = false;
  return atlas;
}

const HEAD = 0.36;
const HEAD_Y = 1.3;
const patch = () => new SphereGeometry(HEAD + 0.006, 18, 12, Math.PI / 2 - 0.98, 1.96, 0.85, 1.42);

/* ----------------------------------------------------------------- bodies */

function buildHead(look: Look): Kit {
  const k = new Kit();
  k.ball(HEAD, 0, 0, 0, look.skin, 1, 0.96, 0.96);
  k.ball(0.055, -HEAD * 0.98, -0.02, 0, look.skin).ball(0.055, HEAD * 0.98, -0.02, 0, look.skin);
  const shell = (r: number, theta: number, tilt: number, color = look.hair) =>
    k.add(new SphereGeometry(r, 18, 10, 0, Math.PI * 2, 0, theta), color, 0, 0.012, -0.012, { rx: tilt });

  switch (look.style) {
    case 'short':
      shell(HEAD + 0.03, 1.42, -0.5);
      break;
    case 'side':
      shell(HEAD + 0.03, 1.45, -0.55);
      k.ball(0.15, 0.12, 0.3, 0.17, look.hair, 1.5, 0.6, 0.9);
      break;
    case 'bob':
      shell(HEAD + 0.045, 1.6, -0.42);
      for (const s of [-1, 1]) k.pill(0.1, 0.2, s * 0.33, -0.1, -0.02, look.hair);
      k.ball(0.33, 0, -0.08, -0.13, look.hair, 1.08, 1, 0.8);
      break;
    case 'long':
      shell(HEAD + 0.045, 1.6, -0.45);
      for (const s of [-1, 1]) k.pill(0.1, 0.42, s * 0.32, -0.22, -0.05, look.hair);
      k.pill(0.26, 0.4, 0, -0.24, -0.18, look.hair);
      break;
    case 'bun':
      shell(HEAD + 0.035, 1.5, -0.5);
      k.ball(0.16, 0, 0.42, -0.08, look.hair);
      break;
    case 'tail':
      shell(HEAD + 0.035, 1.5, -0.48);
      k.ball(0.12, 0.05, 0.34, -0.24, look.hair).pill(0.1, 0.34, 0.08, 0.1, -0.42, look.hair, { rx: 0.5 });
      break;
    case 'curly':
      for (const [x, y, z, r] of [
        [0, 0.33, 0, 0.17],
        [-0.2, 0.26, 0.05, 0.15],
        [0.2, 0.26, 0.05, 0.15],
        [-0.31, 0.1, -0.05, 0.14],
        [0.31, 0.1, -0.05, 0.14],
        [-0.14, 0.26, -0.2, 0.17],
        [0.14, 0.26, -0.2, 0.17],
        [-0.26, 0.02, -0.2, 0.15],
        [0.26, 0.02, -0.2, 0.15],
        [0, 0.08, -0.3, 0.19],
        [-0.1, 0.33, 0.15, 0.12],
        [0.1, 0.33, 0.15, 0.12],
      ] as const)
        k.ball(r, x, y, z, look.hair);
      break;
    case 'spiky':
      shell(HEAD + 0.025, 1.35, -0.45);
      for (let i = 0; i < 6; i++) {
        const a = (i / 5 - 0.5) * 1.9;
        k.cyl(0, 0.1, 0.24, Math.sin(a) * 0.3, 0.3 + Math.cos(a) * 0.09, 0.06, look.hair, { rz: -a * 0.8, rx: 0.25, seg: 8 });
      }
      break;
    case 'cap':
      shell(HEAD + 0.045, 1.42, -0.32);
      k.cyl(0.27, 0.27, 0.035, 0, 0.14, 0.27, look.hair, { rx: 0.12, seg: 18 });
      break;
    case 'bald':
      break;
  }

  for (const extra of look.extra ?? []) {
    if (extra === 'headset') {
      for (const s of [-1, 1]) k.cyl(0.1, 0.1, 0.08, s * (HEAD + 0.02), 0, 0, INK, { rz: Math.PI / 2 });
      k.ring(HEAD + 0.065, 0.028, 0, 0, 0, INK, { arc: Math.PI });
      k.pill(0.018, 0.2, -0.3, -0.13, 0.2, INK, { rx: Math.PI / 2, ry: 0.5 }).ball(0.04, -0.2, -0.15, 0.32, RED);
    }
    if (extra === 'beard') k.ball(0.25, 0, -0.17, 0.1, look.style === 'cap' ? '#3a2c2c' : look.hair, 1.08, 0.72, 0.86);
  }
  return k;
}

function buildBody(look: Look, standing: boolean): Kit {
  const k = new Kit();
  const legs = '#39406d';
  if (standing) {
    for (const s of [-1, 1]) k.pill(0.1, 0.34, s * 0.12, 0.27, 0, legs).box(0.17, 0.1, 0.27, s * 0.12, 0.05, 0.05, INK);
  } else {
    for (const s of [-1, 1]) k.pill(0.1, 0.3, s * 0.13, 0.46, 0.18, legs, { rx: Math.PI / 2 }).pill(0.09, 0.26, s * 0.13, 0.24, 0.38, legs);
  }
  k.pill(0.255, 0.26, 0, 0.72, 0, look.top);
  k.cyl(0.1, 0.12, 0.1, 0, 1.0, 0, look.skin);
  for (const extra of look.extra ?? []) {
    if (extra === 'tie') k.box(0.08, 0.3, 0.03, 0, 0.74, 0.25, RED, { rx: -0.1 }).box(0.24, 0.05, 0.06, 0, 0.95, 0.2, PAPERISH);
    if (extra === 'lanyard') k.box(0.03, 0.3, 0.02, -0.07, 0.84, 0.245, '#ff8a1f', { rz: 0.22 }).box(0.03, 0.3, 0.02, 0.07, 0.84, 0.245, '#ff8a1f', { rz: -0.22 }).box(0.13, 0.17, 0.02, 0, 0.64, 0.265, PAPERISH);
    if (extra === 'pearls') for (let i = -3; i <= 3; i++) k.ball(0.028, i * 0.05, 0.96 - (9 - i * i) * 0.006, 0.2, PAPERISH);
    if (extra === 'scarf') k.cyl(0.2, 0.22, 0.12, 0, 0.99, 0.01, RED);
  }
  return k;
}

const PAPERISH = '#fbfbff';

function buildArms(look: Look, standing: boolean): Kit {
  const k = new Kit();
  for (const s of [-1, 1]) {
    if (standing) {
      k.pill(0.075, 0.32, s * 0.31, 0.68, 0.02, look.top, { rz: s * 0.16 }).ball(0.08, s * 0.36, 0.45, 0.04, look.skin);
    } else {
      k.pill(0.075, 0.2, s * 0.29, 0.8, 0.08, look.top, { rx: 0.5, rz: s * 0.2 });
      k.pill(0.07, 0.24, s * 0.24, 0.76, 0.32, look.top, { rx: Math.PI / 2 - 0.05, rz: s * -0.3 }).ball(0.08, s * 0.17, 0.78, 0.5, look.skin);
    }
  }
  return k;
}

function buildGlasses(): Kit {
  const k = new Kit();
  for (const s of [-1, 1]) k.ring(0.088, 0.0125, s * 0.128, 0.02, 0.345, INK, { ry: s * 0.34 });
  k.box(0.07, 0.018, 0.018, 0, 0.04, 0.368, INK);
  return k;
}

export class Character {
  readonly group = new Group();
  private readonly headGroup = new Group();
  private readonly body: Mesh;
  private readonly arms: Mesh;
  private readonly map: Texture;
  private face: FaceId = 2;
  private talkUntil = 0;
  private blinkAt: number;
  private readonly phase: number;
  /** Paused characters freeze mid-blink on the "not responding" title screen. */
  frozen = false;
  busy = true;
  calling = false;

  constructor(
    readonly id: string,
    material: MeshLambertMaterial,
    readonly standing = false,
    look: Look = LOOKS[id as CastId],
  ) {
    this.phase = [...id].reduce((n, ch) => n + ch.charCodeAt(0), 0) * 0.37;
    this.blinkAt = 1 + (this.phase % 4);
    this.body = buildBody(look, standing).bake(material);
    this.arms = buildArms(look, standing).bake(material);
    const head = buildHead(look).bake(material);
    this.map = faceAtlas().clone();
    this.map.repeat.set(1 / COLUMNS, 1 / 2);
    const face = new ThreeMesh(patch(), new MeshBasicMaterial({ map: this.map, transparent: true, depthWrite: false, toneMapped: false }));
    face.renderOrder = 2;
    this.headGroup.add(head, face);
    if (look.extra?.includes('glasses')) this.headGroup.add(buildGlasses().bake(material, false));
    this.headGroup.position.y = HEAD_Y;
    this.group.add(this.body, this.arms, this.headGroup);
    this.show(2, false);
  }

  /** For guests who leave: gives the memory of the phone back. */
  dispose() {
    this.group.traverse((o) => {
      if (o instanceof ThreeMesh) o.geometry.dispose();
    });
    this.map.dispose();
    this.group.removeFromParent();
  }

  get headHeight() {
    return HEAD_Y * this.group.scale.y;
  }

  setFace(face: FaceId) {
    this.face = face;
  }

  talk(seconds: number) {
    this.talkUntil = performance.now() / 1000 + seconds;
  }

  hush() {
    this.talkUntil = 0;
  }

  private show(face: FaceId, talking: boolean) {
    this.map.offset.set(face / COLUMNS, talking ? 0 : 0.5);
  }

  hop() {
    gsap
      .timeline()
      .to(this.group.scale, { y: 0.86, x: 1.08, z: 1.08, duration: 0.1 })
      .to(this.group.position, { y: '+=0.34', duration: 0.2, ease: 'power2.out' }, '<0.06')
      .to(this.group.scale, { y: 1.08, x: 0.95, z: 0.95, duration: 0.16 }, '<')
      .to(this.group.position, { y: '-=0.34', duration: 0.22, ease: 'power2.in' })
      .to(this.group.scale, { y: 1, x: 1, z: 1, duration: 0.5, ease: 'elastic.out(1, 0.4)' });
  }

  shake() {
    gsap.fromTo(this.group.rotation, { z: -0.07 }, { z: 0.07, duration: 0.055, repeat: 7, yoyo: true, onComplete: () => void (this.group.rotation.z = 0) });
  }

  update(t: number, now: number) {
    if (this.frozen) return;
    const p = t + this.phase;
    const talking = now < this.talkUntil;
    if (t > this.blinkAt + 0.13) this.blinkAt = t + 2 + (Math.sin(p * 12.7) + 1) * 2;
    const blinking = t > this.blinkAt && this.face !== 4 && this.face !== 7 && !talking;
    this.show(blinking ? 6 : this.face, talking && Math.sin(now * 21) > -0.15);

    this.headGroup.rotation.z = Math.sin(p * 0.8) * 0.05 + (talking ? Math.sin(now * 9) * 0.035 : 0);
    this.headGroup.rotation.x = talking ? Math.sin(now * 7) * 0.04 : Math.sin(p * 0.5) * 0.02;
    this.headGroup.position.y = HEAD_Y + Math.sin(p * 1.7) * 0.008;
    if (this.calling) {
      this.arms.position.y = 0.03 + Math.abs(Math.sin(now * 7)) * 0.09;
      this.arms.rotation.x = -0.12 - Math.abs(Math.sin(now * 7)) * 0.18;
    } else {
      this.arms.position.y = this.busy && !this.standing ? Math.max(0, Math.sin(now * 13 + this.phase) * Math.sin(p * 0.9)) * 0.03 : 0;
      this.arms.rotation.x = 0;
    }
  }
}
