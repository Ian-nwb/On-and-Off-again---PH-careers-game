import {
  CircleGeometry,
  Color,
  DirectionalLight,
  Group,
  HemisphereLight,
  InstancedMesh,
  Matrix4,
  Mesh,
  MeshBasicMaterial,
  Object3D,
  PCFShadowMap,
  PlaneGeometry,
  Scene,
  Vector3,
  WebGLRenderer,
} from 'three';
import { careerMeta } from '../src/careers/meta';
import { FLOOR_H, HALF_D, HALF_W, Room, screenTexture } from '../src/world/building';
import { CENTER, Center, type CenterId, LEVEL } from '../src/world/center';
import { type Glow, Kit, roomMaterial } from '../src/world/kit';
import { INK, NIGHT, PAPER, RED, WIRE, isDark, mixSky, skyAt } from '../src/world/palette';
import { Character } from '../src/world/people';
import { Rig, type Shot } from '../src/world/rig';

export type StopId = CenterId | 'support';
/** Counted from the street: 0 is the first floor, 10 the eleventh. */
export const TOP = CENTER.length - 1;
export const ROOF = TOP + 1.12;
/** The basement lies under the lawn. */
const CELLAR_Y = -3.42;
export const CELLAR = CELLAR_Y / FLOOR_H;
export const levelOf = (id: StopId) => (id === 'support' ? CELLAR : CENTER.indexOf(id));

const CAB_X = -HALF_W - 1.62;

interface Lit {
  glow: Glow;
  power: number;
}

/** The building of the game, with an elevator on its side and a basement under it. */
export class House {
  readonly renderer: WebGLRenderer;
  readonly rig = new Rig();
  readonly scene = new Scene();
  readonly center = new Center();
  /** The height at which every floor stops. */
  readonly LEVEL_Y = LEVEL;
  /** Where the elevator is right now. */
  level = ROOF;
  /** Minutes since midnight, and how much of the day is there. 0 is the middle of the night. */
  minutes = 470;
  day = 0;
  readonly lit = {} as Record<StopId, Lit>;
  /** No shadows, and only the people next to you move. For phones that sweat. */
  light = false;

  private readonly cellar = new Group();
  private readonly cab = new Group();
  private readonly wheel: Object3D;
  private readonly ropes = new Group();
  private readonly crew = new Map<string, { who: Character; level: number }>();
  private readonly sun = new DirectionalLight('#ffffff', 2);
  private readonly fill = new HemisphereLight('#ffffff', '#c9b9ff', 1.7);
  private readonly disc: Mesh;
  private readonly clouds = new Group();
  private readonly stars: InstancedMesh;
  private readonly leds: InstancedMesh;
  private readonly tint = new Color();
  private readonly spot = new Vector3();
  private lastPower = '';
  private frames = 0;
  private time = 0;

  constructor(readonly canvas: HTMLCanvasElement, options: { keep?: boolean } = {}) {
    this.renderer = new WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance', preserveDrawingBuffer: !!options.keep });
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = PCFShadowMap;
    this.renderer.shadowMap.autoUpdate = false;
    this.scene.background = new Color(NIGHT.sky);

    const { center } = this;
    center.group.visible = true;
    this.scene.add(center.group);
    for (const id of CENTER) this.lit[id] = { glow: center.levels[id].glow, power: 0 };
    for (const [id, who] of center.cast) this.crew.set(id, { who, level: CENTER.indexOf(center.seats.get(id)!.floor) });

    this.leds = this.dig();
    center.group.add(this.cellar);
    this.wheel = this.shaft();

    this.sun.castShadow = true;
    this.sun.shadow.mapSize.set(2048, 2048);
    Object.assign(this.sun.shadow.camera, { left: -13, right: 12, top: 14, bottom: -12, near: 1, far: 70 });
    this.sun.shadow.bias = -0.0006;
    this.sun.shadow.normalBias = 0.03;
    this.scene.add(this.sun, this.sun.target, this.fill);

    this.disc = new Mesh(new CircleGeometry(5.4, 56), new MeshBasicMaterial({ toneMapped: false, transparent: true, opacity: 0.9 }));
    // Softer than the letters in front of them, or they look like crumbs on the title.
    this.stars = new InstancedMesh(new CircleGeometry(0.1, 10), new MeshBasicMaterial({ color: '#757eba', transparent: true, opacity: 0, toneMapped: false }), 130);
    this.stars.frustumCulled = false;
    const dummy = new Object3D();
    for (let i = 0; i < 130; i++) {
      const a = Math.sin(i * 91.7) * 43758.5;
      const b = Math.sin(i * 47.3) * 24634.6;
      dummy.position.set((a - Math.floor(a)) * 84 - 42, (b - Math.floor(b)) * 56 - 14, -30);
      dummy.scale.setScalar(0.5 + ((i * 7) % 5) * 0.22);
      dummy.updateMatrix();
      this.stars.setMatrixAt(i, dummy.matrix);
    }
    this.scene.add(this.disc, this.stars, this.clouds);
    const puff = new MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.75, toneMapped: false });
    const circle = new CircleGeometry(1, 24);
    for (const [x, y, s] of [[-11, 13.5, 1.25], [9.5, 12, 1], [-13, 3.4, 0.9], [12.5, 5.2, 1.25], [2, 17.5, 0.85], [16, -1.5, 0.9]] as const) {
      const cloud = new Group();
      for (const [dx, dy, r] of [[-1.3, 0, 0.8], [0, 0.4, 1.15], [1.35, 0.05, 0.9], [0.4, -0.25, 0.9]] as const) {
        const p = new Mesh(circle, puff);
        p.position.set(dx, dy, 0);
        p.scale.setScalar(r);
        cloud.add(p);
      }
      cloud.position.set(x, y, -13);
      cloud.scale.setScalar(s);
      cloud.userData = { x, y };
      this.clouds.add(cloud);
    }
  }

  /** The IT room, where everything began. */
  private dig(): InstancedMesh {
    const theme = { wall: '#4a55a0', side: '#3f4990', carpet: '#2e3672', desk: '#8fa0e8' };
    const glow: Glow = { value: new Color(0, 0, 0) };
    const material = roomMaterial(glow);
    this.lit.support = { glow, power: 0 };
    const y = CELLAR_Y;
    const h = FLOOR_H + 0.2;
    const r = new Room(theme);
    const { kit } = r;
    kit.box(HALF_W * 2 + 0.36, 0.24, HALF_D * 2 + 0.36, 0, y - 0.12, 0, '#dfe3f7', { r: 0.07 }).box(HALF_W * 2 - 0.06, 0.03, HALF_D * 2 - 0.06, 0, y + 0.012, 0, theme.carpet, { r: 0 });
    kit.box(HALF_W * 2, h, 0.14, 0, y + h / 2, -HALF_D, theme.wall, { r: 0.02 }).box(0.14, h, HALF_D * 2, HALF_W, y + h / 2, 0, theme.side, { r: 0.02 });
    for (const x of [-2.4, 0.2, 2.8]) kit.cyl(0.01, 0.01, 0.3, x, y + h - 0.2, 0.55, INK, { seg: 5 }).cyl(0.1, 0.24, 0.13, x, y + h - 0.42, 0.55, '#ffd45c');
    const you = { pos: new Vector3(-0.55, y, -0.55), turn: -0.42 };
    const mags = { pos: new Vector3(1.55, y, -0.6), turn: -0.42 };
    r.desk(you, 'you', { wide: true, second: true, clutter: 0 });
    r.desk(mags, 'mags', { clutter: 1 });
    kit.at(-2.95, y, -0.55, 0.25).box(1.9, 0.92, 0.5, 0, 0.47, 0, WIRE.orange).box(2.0, 0.08, 0.62, 0, 0.96, 0, PAPER).at(0, 0, 0);
    for (const x of [2.95, 3.68]) {
      kit.box(0.66, 2.05, 0.72, x, y + 1.05, -1.72, '#1f2450');
      for (let i = 0; i < 8; i++) kit.box(0.54, 0.16, 0.03, x, y + 0.32 + i * 0.22, -1.35, i % 3 ? '#3a4384' : '#525da6', { r: 0 });
    }
    kit.box(1.5, 0.34, 0.66, 3.1, y + 0.24, 1.35, RED).box(1.5, 0.5, 0.2, 3.1, y + 0.55, 1.62, RED).box(0.2, 0.46, 0.66, 2.34, y + 0.34, 1.35, RED).box(0.2, 0.46, 0.66, 3.86, y + 0.34, 1.35, RED);
    kit.box(1.6, 0.05, 0.36, -2.8, y + 1.55, -2.05, PAPER, { r: 0 });
    for (let i = 0; i < 5; i++) kit.box(0.22, 0.26, 0.26, -3.4 + i * 0.3, y + 1.71, -2.05, ['#ffd45c', '#7fe0c3', '#ff8fab', '#7fb7ff', '#ffffff'][i]!, { r: 0.02 });
    r.frame(0.35, y + 1.62, 1.5, 0.84, '#0d0f24', INK);
    [WIRE.orange, WIRE.green, WIRE.blue, WIRE.brown].forEach((c, i) => kit.box(1.24, 0.07, 0.03, 0.35, y + 1.86 - i * 0.16, -HALF_D + 0.15, c, { r: 0 }));
    // Four cables along the ceiling, down into the rack
    [WIRE.orange, WIRE.green, WIRE.blue, WIRE.brown].forEach((c, i) => kit.box(6.4, 0.05, 0.05, 0.1, y + 2.34 - i * 0.07, -HALF_D + 0.16, c, { r: 0 }));
    this.cellar.add(kit.bake(material));

    for (const [id, seat] of [['you', you], ['mags', mags]] as const) {
      const who = new Character(id, material);
      who.group.position.copy(seat.pos);
      who.group.rotation.y = seat.turn;
      this.cellar.add(who.group);
      this.crew.set(`cellar:${id}`, { who, level: CELLAR });
    }
    const screens = new InstancedMesh(new PlaneGeometry(0.7, 0.42), new MeshBasicMaterial({ map: screenTexture(), toneMapped: false }), r.screens.length);
    const dummy = new Object3D();
    r.screens.forEach((s, i) => {
      dummy.position.copy(s.at);
      dummy.rotation.set(0, s.turn, 0);
      dummy.updateMatrix();
      screens.setMatrixAt(i, dummy.matrix);
      screens.setColorAt(i, new Color('#bfe6ff'));
    });
    this.cellar.add(screens);
    const leds = new InstancedMesh(new PlaneGeometry(0.045, 0.045), new MeshBasicMaterial({ toneMapped: false }), 48);
    const m = new Matrix4();
    for (let i = 0; i < 48; i++) {
      const n = i % 24;
      leds.setMatrixAt(i, m.makeTranslation((i < 24 ? 2.95 : 3.68) - 0.2 + (n % 3) * 0.09, y + 0.32 + Math.floor(n / 3) * 0.22, -1.33));
      leds.setColorAt(i, new Color(WIRE.green));
    }
    this.cellar.add(leds);

    // Earth on both sides and behind it, so that a basement is one
    const earth = new Kit();
    const soil = ['#8a6a5a', '#7a5a50', '#6b4c48', '#5d4140'];
    soil.forEach((c, i) => {
      const at = -0.95 - i * 0.82;
      earth.box(1.95, 0.84, 5.8, 5.4, at, 0.1, c, { r: 0.03 }).box(13, 0.84, 0.5, 0, at, -2.85, c, { r: 0.02 }).box(0.5, 0.84, 5.4, -7.6, at, 0.0, c, { r: 0.03 });
    });
    earth.box(2.6, 0.3, 6.4, -6.9, -0.4, 0.2, '#a7dd8f', { r: 0.06 });
    ['#4a3338', '#3f2c36', '#352736', '#2b2237', '#231f39', '#1e1e3b'].forEach((c, i) => earth.box(15.2, 1.3, 6.0, -0.9, y - 0.9 - i * 1.28, 0.1, c, { r: 0.03 }));
    earth.box(15.2, 14, 6.0, -0.9, y - 15.0, 0.1, INK, { r: 0 });
    for (const [x, at, s] of [[5.9, -1.5, 0.12], [5.0, -2.9, 0.16], [5.7, -3.5, 0.09], [-4.4, y - 1.1, 0.16], [3.4, y - 2.4, 0.2], [-0.6, y - 3.0, 0.12], [5.2, y - 1.2, 0.13], [0.9, y - 1.3, 0.09]] as const) earth.ball(s, x, at, 3.08, '#8d7a78', 1.3, 0.9, 0.3);
    // What people threw away: a floppy disk, a mouse, and a wig from 1985
    earth.box(0.62, 0.62, 0.05, -2.1, y - 1.5, 3.12, WIRE.blue, { r: 0.02, rz: 0.4 }).box(0.36, 0.2, 0.06, -2.02, y - 1.7, 3.13, PAPER, { r: 0, rz: 0.4 }).box(0.26, 0.2, 0.06, -2.2, y - 1.28, 3.13, '#c6cdeb', { r: 0, rz: 0.4 });
    earth.ball(0.2, 2.2, y - 1.55, 3.1, '#c6cdeb', 0.8, 1.2, 0.3).ring(0.42, 0.02, 2.45, y - 1.02, 3.1, '#c6cdeb', { arc: 2.6, rz: 1.2 });
    earth.ball(0.3, 4.3, y - 3.4, 3.08, '#8a5bd6', 1.1, 0.9, 0.3).ball(0.17, 4.05, y - 3.68, 3.1, '#8a5bd6', 1, 1.2, 0.3).ball(0.17, 4.58, y - 3.66, 3.1, '#8a5bd6', 1, 1.2, 0.3);
    this.cellar.add(earth.bake(roomMaterial({ value: new Color(0.06, 0.06, 0.06) })));
    return leds;
  }

  /** Rails on the house, a cab that stays with you, and four ropes. */
  private shaft(): Object3D {
    const material = roomMaterial({ value: new Color(0.1, 0.1, 0.1) });
    const top = CENTER.length * FLOOR_H;
    const height = top - CELLAR_Y + 1.6;
    const rails = new Kit();
    for (const dx of [-0.86, 0.86]) rails.box(0.12, height, 0.12, CAB_X + dx, CELLAR_Y + height / 2, -0.86, '#c6cdeb', { r: 0 });
    for (let i = -1; i <= CENTER.length; i++) rails.box(1.84, 0.09, 0.1, CAB_X, i < 0 ? CELLAR_Y : i * FLOOR_H - 0.05, -0.86, '#c6cdeb', { r: 0 });
    // Everybody has to get from the cab into the room
    for (let i = 0; i < CENTER.length; i++) rails.box(0.7, 0.1, 1.3, -HALF_W - 0.45, i * FLOOR_H - 0.06, 0.1, PAPER, { r: 0.02 });
    rails.box(0.7, 0.1, 1.3, -HALF_W - 0.45, CELLAR_Y - 0.06, 0.1, '#dfe3f7', { r: 0.02 });
    rails.box(2.3, 0.2, 2.2, CAB_X, top + 1.45, -0.1, PAPER, { r: 0.05 }).box(0.14, 1.3, 0.14, CAB_X - 0.95, top + 0.75, 0.85, '#c6cdeb', { r: 0 }).box(0.14, 1.3, 0.14, CAB_X + 0.95, top + 0.75, 0.85, '#c6cdeb', { r: 0 });
    this.center.group.add(rails.bake(material));
    const wheel = new Group();
    wheel.add(new Kit().ring(0.5, 0.09, 0, 0, 0, INK).cyl(0.1, 0.1, 0.3, 0, 0, 0, WIRE.orange, { rx: Math.PI / 2 }).box(0.9, 0.07, 0.06, 0, 0, 0, INK, { r: 0 }).box(0.07, 0.9, 0.06, 0, 0, 0, INK, { r: 0 }).bake(material));
    wheel.position.set(CAB_X, top + 2.0, 0.3);
    this.center.group.add(wheel);

    const k = new Kit();
    k.box(1.56, 0.14, 1.56, 0, -0.07, 0, INK, { r: 0.04 }).box(1.5, 0.04, 1.5, 0, 0.02, 0, '#c98f5a', { r: 0 });
    k.box(1.56, 0.12, 1.56, 0, 2.12, 0, INK, { r: 0.04 }).box(1.44, 2.04, 0.06, 0, 1.03, -0.74, '#ffe08a', { r: 0 }).box(1.3, 0.05, 0.05, 0, 0.92, -0.68, '#94613f', { r: 0 });
    for (const [x, z] of [[-0.72, -0.72], [0.72, -0.72], [-0.72, 0.72], [0.72, 0.72]] as const) k.box(0.09, 2.1, 0.09, x, 1.03, z, RED, { r: 0 });
    k.box(0.05, 0.5, 1.4, -0.72, 0.42, 0, RED, { r: 0 }).box(0.26, 0.5, 0.05, 0.42, 1.3, -0.69, PAPER, { r: 0.01 });
    for (let i = 0; i < 6; i++) k.ball(0.035, 0.36 + (i % 2) * 0.12, 1.45 - Math.floor(i / 2) * 0.14, -0.65, [WIRE.orange, WIRE.blue, WIRE.green][i % 3]!, 1, 1, 0.4);
    k.cyl(0.22, 0.3, 0.1, 0, 2.02, 0, '#fff6d8');
    const cabGlow: Glow = { value: new Color(0.24, 0.22, 0.16) };
    const cabMaterial = roomMaterial(cabGlow);
    this.cab.add(k.bake(cabMaterial));
    const ropes = new Kit();
    [WIRE.orange, WIRE.green, WIRE.blue, WIRE.brown].forEach((c, i) => ropes.cyl(0.024, 0.024, 1, -0.18 + i * 0.12, 0.5, 0, c, { seg: 6 }));
    this.ropes.add(ropes.bake(cabMaterial, false));
    this.ropes.position.y = 2.15;
    this.cab.add(this.ropes);
    const lift = new Character('lift', cabMaterial, true, { skin: '#b9805a', hair: '#ea3355', style: 'cap', top: '#ea3355', extra: ['beard', 'lanyard'] });
    lift.group.position.set(-0.12, 0.03, 0.1);
    lift.group.rotation.y = -0.25;
    lift.setFace(3);
    this.cab.add(lift.group);
    this.cab.position.set(CAB_X, LEVEL, 0.3);
    this.crew.set('lift', { who: lift, level: Number.NaN });
    this.scene.add(this.cab);
    return wheel;
  }

  resize(width: number, height: number, ratio: number, right = 0) {
    this.renderer.setPixelRatio(ratio);
    this.renderer.setSize(width, height, false);
    this.rig.resize(width, height, right);
  }

  who(id: string): Character | undefined {
    return this.crew.get(id)?.who;
  }
  /** The mentor of a floor, and everybody around them. */
  mentor(stop: StopId): Character | undefined {
    return stop === 'support' ? this.who('cellar:mags') : this.who(careerMeta(stop).mentor);
  }
  crowd(stop: StopId): Character[] {
    const level = levelOf(stop);
    return [...this.crew.values()].filter((c) => c.level === level).map((c) => c.who);
  }

  /** Moves the mouth of somebody, counted in the time of `draw`. */
  say(who: Character | undefined, seconds: number) {
    if (who) (who as unknown as { talkUntil: number }).talkUntil = this.time + seconds;
  }

  /** Where a head is on the screen, in pixels, and if it is in sight at all. */
  headOf(id: string): { x: number; y: number } | null {
    const c = this.crew.get(id);
    if (!c) return null;
    c.who.group.getWorldPosition(this.spot);
    this.spot.y += 1.86;
    this.spot.project(this.rig.camera);
    const { clientWidth: w, clientHeight: h } = this.canvas;
    return { x: ((this.spot.x + 1) / 2) * w, y: ((1 - this.spot.y) / 2) * h };
  }

  shot(s: Partial<Shot>) {
    Object.assign(this.rig.shot, s);
  }

  private paint() {
    const s = mixSky(NIGHT, skyAt(this.minutes), this.day);
    (this.scene.background as Color).set(s.sky);
    this.sun.color.set(s.sun);
    this.sun.intensity = s.sunPower;
    this.fill.intensity = s.fill;
    this.fill.color.set('#ffffff').lerp(this.tint.set(s.sky), 0.35);
    const lamps = 0.35 + 0.65 * this.day;
    let power = '';
    for (const [id, l] of Object.entries(this.lit) as [StopId, Lit][]) {
      const near = Math.abs(levelOf(id) - this.level) < 0.5;
      l.glow.value.set(id === 'security' ? '#ffd9f0' : '#fff2de').multiplyScalar(Math.max(s.lamps, lamps) * l.power * (id === 'support' ? 0.5 : near ? 0.46 : 0.34));
      power += l.power > 0.5 ? 1 : 0;
    }
    if (power !== this.lastPower) {
      // Screens go dark with their floor.
      this.lastPower = power;
      const { screens, screenFloor } = this.center as unknown as { screens: InstancedMesh; screenFloor: CenterId[] };
      screenFloor.forEach((id, i) => screens.setColorAt(i, this.tint.set(this.lit[id].power <= 0.5 ? '#20254f' : id === 'security' ? '#9dffcf' : id === 'webdev' ? '#d5c8ff' : '#bfe6ff')));
      screens.instanceColor!.needsUpdate = true;
    }
    const k = Math.max(0, Math.min(1, (this.minutes - 450) / 660));
    const arc = Math.sin(k * Math.PI);
    this.disc.position.set(-11 + k * 22, 6 + arc * 11, -26);
    (this.disc.material as MeshBasicMaterial).color.set(s.sky).lerp(this.tint.set('#ffffff'), 0.55);
    this.sun.position.set(-15 + k * 26, 15 + arc * 9, 17);
    const dark = isDark(s.sky);
    (this.stars.material as MeshBasicMaterial).opacity = Math.max(0, 1 - this.day) * 0.9 + (dark ? 0.6 * this.day : 0);
    this.clouds.visible = this.day > 0.4;
    return { sky: s.sky, dark };
  }

  /** One picture. Everything that moves depends on `t`, so a film can be made of it. */
  draw(t: number): { sky: string; dark: boolean } {
    this.frames++;
    this.time = t;
    const { center } = this;
    center.group.position.y = LEVEL - this.level * FLOOR_H;
    this.wheel.rotation.z = this.level * 2.4;
    // From the cab up to the wheel on the roof, however far that is
    this.ropes.scale.y = Math.max(0.01, center.group.position.y + this.wheel.position.y - LEVEL - 2.6);
    this.cellar.visible = this.level < 3.2;
    for (const { who, level } of this.crew.values()) {
      const far = Number.isNaN(level) ? 0 : Math.abs(level - this.level);
      // Looking down the house you see further than looking up.
      who.group.visible = far < (level > this.level ? 2.6 : 5.6);
      if (far < (this.light ? 0.7 : 1.7)) who.update(t, t);
    }
    const { spin } = center as unknown as { spin: { how: (t: number) => void }[] };
    for (const s of spin) s.how(t);
    for (const cloud of this.clouds.children) {
      cloud.position.x = cloud.userData.x + Math.sin(t * 0.05 + cloud.userData.x) * 1.6;
      // Clouds are far away, so they move less than the house.
      cloud.position.y = cloud.userData.y + (TOP - this.level) * 0.32;
    }
    if (this.cellar.visible && this.frames % 4 === 0) {
      const on = this.lit.support.power > 0.05;
      for (let i = 0; i < 48; i++) {
        const beat = Math.sin(t * (3 + (i % 5)) + i * 2.1) > (i % 3 ? 0.2 : -0.6);
        this.leds.setColorAt(i, this.tint.set(!on ? '#0c0e24' : beat ? (i % 7 === 0 ? WIRE.orange : '#59e39a') : '#1c5a44'));
      }
      this.leds.instanceColor!.needsUpdate = true;
    }
    const look = this.paint();
    this.rig.apply();
    if (!this.light && this.frames % 2 === 1) this.renderer.shadowMap.needsUpdate = true;
    this.renderer.render(this.scene, this.rig.camera);
    return look;
  }

  /** For phones that get warm. */
  save() {
    if (this.light) return;
    this.light = true;
    this.renderer.shadowMap.enabled = false;
    this.sun.castShadow = false;
    this.scene.traverse((o) => {
      if (o instanceof Mesh) for (const m of [o.material].flat()) m.needsUpdate = true;
    });
  }
}
