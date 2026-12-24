import gsap from 'gsap';
import {
  CanvasTexture,
  CircleGeometry,
  Color,
  DirectionalLight,
  Group,
  HemisphereLight,
  InstancedMesh,
  Mesh,
  MeshBasicMaterial,
  type Object3D,
  Object3D as Dummy,
  PCFShadowMap,
  PlaneGeometry,
  Raycaster,
  SRGBColorSpace,
  Scene,
  ShadowMaterial,
  SphereGeometry,
  Vector2,
  Vector3,
  WebGLRenderer,
} from 'three';
import type { Bench, FloorId, PersonId } from '../game/engine/types';
import { BenchScene } from './bench';
import { Center, type CenterId, LEVEL } from './center';
import { Classroom } from './classroom';
import type { Look } from '../careers/cast';
import { Decor } from './decor';
import { Guest } from './guest';
import { COUNTER, type Building, FLOOR_H, FLOOR_Y, HALF_D, HALF_W, SEATS, type Seat, buildBuilding } from './building';
import { INK, NIGHT, PAPER, PRIORITY_COLORS, RED, WIRE, isDark, mixSky, skyAt } from './palette';
import { type CastId, Character, type FaceId } from './people';
import { Rig, type Shot } from './rig';
import { type PartId, PcScene, type PcView, type SpotId, type WireId } from './pc';
import { PowerSwitch } from './switch';

export type Badge = 'new' | 1 | 2 | 3 | 4 | 5 | 'wait' | null;
export type ScreenState = 'ok' | 'bad' | 'off' | 'blue';

export interface PersonView {
  face: FaceId;
  badge: Badge;
  screen: ScreenState;
  calling: boolean;
  atCounter: boolean;
}

export type View =
  | { kind: 'title' }
  | { kind: 'hello' }
  | { kind: 'home' }
  /** `high` leaves room for the title of the day. */
  | { kind: 'tower'; high?: boolean }
  /** full: talking to them. small: a tool needs the room. slip: a strip above the receipt. */
  | { kind: 'person'; id: PersonId; frame: 'full' | 'small' | 'slip' }
  /** A caller nobody can see yet: you, at your desk, with the phone. */
  | { kind: 'line'; frame: 'full' | 'small' }
  | { kind: 'bench' }
  | { kind: 'review' }
  /** The training room with Mags. */
  | { kind: 'class'; frame: 'hub' | 'lesson' }
  /** The table with the PC. */
  | { kind: 'pc' }
  /** The basement, with everything you put there. */
  | { kind: 'den'; close?: boolean }
  /** One floor of the Halo-Halo Center. */
  | { kind: 'floor'; id: CenterId; frame: 'home' | 'pick' | 'splash' | 'work' | 'review' }
  /** Somebody at a desk there. */
  | { kind: 'crew'; id: string; floor: CenterId; frame: 'full' | 'small' | 'slip' }
  /** A customer, wherever they are. */
  | { kind: 'guest'; frame: 'full' | 'small' | 'slip' };

export interface WorldEvents {
  pickPerson(id: PersonId): void;
  pickPort(id: string): void;
  pickCable(id: string): void;
  pickPc(hit: { spot?: SpotId; part?: PartId | WireId }): void;
  sky(hex: string, dark: boolean): void;
  /** Pixels behind the clock and behind the buttons of the phone. */
  insets(): [number, number];
}

const SCREEN_COLORS: Record<ScreenState, string> = { ok: '#bfe6ff', bad: '#ff8f8f', off: '#20254f', blue: '#2f6bff' };
const PULSES = 7;
type FloorKey = Exclude<FloorId, 'remote'>;
const FLOORS: FloorKey[] = ['f1', 'f2', 'f3', 'f4', 'f5'];
const PIPE: Record<string, string> = { f1: WIRE.brown, f2: WIRE.green, f3: WIRE.blue, f4: WIRE.orange, f5: '#8b7bff' };

function badgeTexture(badge: Exclude<Badge, null>): CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 160;
  canvas.height = 176;
  const c = canvas.getContext('2d')!;
  const color = badge === 'new' ? PAPER : badge === 'wait' ? '#c9cfe8' : PRIORITY_COLORS[badge]!;
  const ink = badge === 'new' || badge === 'wait' ? INK : PAPER;
  // A ticket: notched card with a little pointer.
  c.fillStyle = color;
  c.beginPath();
  c.roundRect(6, 6, 148, 128, 22);
  c.fill();
  c.beginPath();
  c.moveTo(58, 128);
  c.lineTo(80, 168);
  c.lineTo(102, 128);
  c.fill();
  c.globalCompositeOperation = 'destination-out';
  for (const x of [4, 156]) {
    c.beginPath();
    c.arc(x, 70, 13, 0, Math.PI * 2);
    c.fill();
  }
  c.globalCompositeOperation = 'source-over';
  c.fillStyle = ink;
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  if (badge === 'wait') {
    for (const x of [48, 80, 112]) {
      c.beginPath();
      c.arc(x, 72, 9, 0, Math.PI * 2);
      c.fill();
    }
  } else {
    c.font = '400 92px "Bagel Fat One", "Arial Black", sans-serif';
    c.fillText(badge === 'new' ? '!' : `P${badge}`, 80, 76, 118);
  }
  const t = new CanvasTexture(canvas);
  t.colorSpace = SRGBColorSpace;
  return t;
}

/**
 * Owns the canvas. React tells it what the shift looks like through `set*`,
 * and it reports taps back. It knows nothing about rules or scoring.
 */
export class World {
  readonly renderer: WebGLRenderer;
  readonly rig = new Rig();
  private readonly scene = new Scene();
  private readonly building: Building;
  private readonly bench: BenchScene;
  readonly classroom = new Classroom();
  readonly pc = new PcScene();
  readonly center = new Center();
  readonly guest = new Guest();
  /** Everything that stands around the first tower, and disappears with it. */
  private readonly freight: Object3D[] = [];
  private readonly decor: Decor;
  readonly power: PowerSwitch;
  private readonly sun = new DirectionalLight('#ffffff', 2);
  private readonly fill = new HemisphereLight('#ffffff', '#c9b9ff', 1.7);
  private readonly disc: Mesh;
  private readonly clouds = new Group();
  private readonly stars: InstancedMesh;
  private readonly pulses: InstancedMesh;
  private readonly pipes: { material: MeshBasicMaterial; color: string }[] = [];
  private readonly badges = new Map<PersonId, { mesh: Mesh; value: Badge }>();
  private readonly badgeMaps = new Map<string, CanvasTexture>();
  private readonly people = new Map<PersonId, PersonView>();
  /** Standing doubles of people who came down to the counter. */
  private readonly visitors = new Map<PersonId, Character>();
  private readonly ray = new Raycaster();
  private readonly dummy = new Dummy();
  private readonly tint = new Color();

  private view: View = { kind: 'title' };
  private minutes = 480;
  private skyMix = 1; // 0 = lights out, 1 = daylight
  /** The floor that has lost its network (storm) or its power (dark). */
  private outage: { floor: FloorKey; storm: boolean } | null = null;
  private siren = false;
  private frozen = false;
  private time = 0;
  private last = 0;
  private frame = 0;
  private unpacked = false;
  private running = false;
  private slow = 0;
  private ratio: number;
  private readonly calm: boolean;
  private panel = 0;
  /** Where to look in the basement, and for how long. */
  private glance = { x: 0, until: 0 };

  constructor(
    private readonly canvas: HTMLCanvasElement,
    private readonly events: WorldEvents,
  ) {
    this.calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    this.renderer = new WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
    this.ratio = Math.min(devicePixelRatio || 1, 2);
    this.renderer.setPixelRatio(this.ratio);
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = PCFShadowMap;
    this.renderer.shadowMap.autoUpdate = false;
    this.scene.background = new Color(NIGHT.sky);

    this.building = buildBuilding();
    this.scene.add(this.building.group);
    this.decor = new Decor(this.building.floors.b1.material);
    this.scene.add(this.decor.group);
    this.bench = new BenchScene();
    this.scene.add(this.bench.group);
    this.scene.add(this.classroom.group, this.pc.group, this.center.group, this.guest.group);
    this.power = new PowerSwitch();
    this.rig.camera.add(this.power.group);
    this.scene.add(this.rig.camera);

    this.sun.castShadow = true;
    this.sun.shadow.mapSize.set(2048, 2048);
    const cam = this.sun.shadow.camera;
    cam.left = -12;
    cam.right = 12;
    cam.top = 14;
    cam.bottom = -12;
    cam.near = 1;
    cam.far = 70;
    this.sun.shadow.bias = -0.0006;
    this.sun.shadow.normalBias = 0.03;
    this.scene.add(this.sun, this.sun.target, this.fill);

    const floor = new Mesh(new PlaneGeometry(160, 160), new ShadowMaterial({ opacity: 0.16, color: '#2a1d5a' }));
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = -3.16;
    floor.receiveShadow = true;
    this.scene.add(floor);
    this.freight.push(floor, this.building.group, this.decor.group);

    this.disc = new Mesh(new CircleGeometry(5.4, 56), new MeshBasicMaterial({ toneMapped: false, transparent: true, opacity: 0.9 }));
    this.scene.add(this.disc);
    this.scene.add(this.clouds);
    this.makeClouds();

    this.stars = new InstancedMesh(new CircleGeometry(0.1, 6), new MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0, toneMapped: false }), 90);
    for (let i = 0; i < 90; i++) {
      const a = Math.sin(i * 91.7) * 43758.5;
      const b = Math.sin(i * 47.3) * 24634.6;
      this.dummy.position.set((a - Math.floor(a)) * 70 - 35, (b - Math.floor(b)) * 46 - 8, -30);
      this.dummy.scale.setScalar(0.5 + ((i * 7) % 5) * 0.22);
      this.dummy.updateMatrix();
      this.stars.setMatrixAt(i, this.dummy.matrix);
    }
    this.dummy.scale.setScalar(1);
    this.stars.frustumCulled = false;
    this.scene.add(this.stars);

    this.makePipes();
    this.pulses = new InstancedMesh(new SphereGeometry(0.075, 8, 6), new MeshBasicMaterial({ toneMapped: false }), FLOORS.length * PULSES);
    this.pulses.frustumCulled = false;
    for (let i = 0; i < this.pulses.count; i++) this.pulses.setColorAt(i, new Color('#ffffff'));
    this.scene.add(this.pulses);
    this.freight.push(this.pulses);

    this.applySky();
    this.frameView(0);
  }

  /* ------------------------------------------------------------- set-up */

  private makeClouds() {
    // Cardboard clouds. They drift, nothing else.
    const material = new MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.75, toneMapped: false });
    const circle = new CircleGeometry(1, 24);
    for (const [x, y, s] of [[-9, 15, 1.3], [8, 12, 1], [-11, 4, 0.9], [11, 5.5, 1.25], [3, 18.5, 0.85]] as const) {
      const cloud = new Group();
      for (const [dx, dy, r] of [[-1.3, 0, 0.8], [0, 0.4, 1.15], [1.35, 0.05, 0.9], [0.4, -0.25, 0.9]] as const) {
        const puff = new Mesh(circle, material);
        puff.position.set(dx, dy, 0);
        puff.scale.setScalar(r);
        cloud.add(puff);
      }
      cloud.position.set(x, y, -13);
      cloud.scale.setScalar(s);
      cloud.userData.x = x;
      this.clouds.add(cloud);
    }
  }

  /** One coloured cable per floor, from the rack up the back wall. */
  private makePipes() {
    FLOORS.forEach((id, i) => {
      const material = new MeshBasicMaterial({ color: PIPE[id], toneMapped: false });
      this.pipes.push({ material, color: PIPE[id]! });
      const x = -HALF_W + 0.32 + i * 0.1;
      const z = -HALF_D + 0.13;
      const y0 = FLOOR_Y.b1 + 0.18 + i * 0.05;
      const y1 = FLOOR_Y[id] + 0.24;
      const bar = (w: number, h: number, px: number, py: number) => {
        const mesh = new Mesh(new PlaneGeometry(w, h), material);
        mesh.position.set(px, py, z);
        this.scene.add(mesh);
        this.freight.push(mesh);
      };
      bar(0.055, y1 - y0, x, (y0 + y1) / 2);
      bar(2.75 - x, 0.055, (2.75 + x) / 2, y0);
      bar(3.5 - x, 0.055, (3.5 + x) / 2, y1);
    });
  }

  /* -------------------------------------------------------- outside API */

  resize(width: number, height: number, panel = 0) {
    this.panel = panel;
    this.renderer.setSize(width, height, false);
    this.rig.resize(width, height, panel);
    this.frameView(0);
  }

  start() {
    if (this.running) return;
    this.running = true;
    this.last = performance.now();
    this.renderer.setAnimationLoop((now) => this.tick(now));
  }

  stop() {
    this.running = false;
    this.renderer.setAnimationLoop(null);
  }

  dispose() {
    this.stop();
    this.renderer.dispose();
  }

  /** For phones that get warm: no shadows and one pixel per pixel. */
  setLight(on: boolean) {
    this.renderer.shadowMap.enabled = !on;
    this.sun.castShadow = !on;
    this.ratio = on ? 1 : Math.min(devicePixelRatio || 1, 2);
    this.renderer.setPixelRatio(this.ratio);
    this.scene.traverse((o) => {
      if (o instanceof Mesh) for (const m of [o.material].flat()) m.needsUpdate = true;
    });
  }

  setClock(minutes: number, seconds = 0.8) {
    gsap.to(this, { minutes, duration: this.calm ? 0 : seconds, ease: 'power2.inOut', overwrite: 'auto', onUpdate: () => this.applySky() });
  }

  setView(view: View, seconds = 1.15) {
    this.view = view;
    this.power.group.visible = view.kind === 'title' || view.kind === 'hello';
    this.bench.group.visible = view.kind === 'bench';
    this.classroom.group.visible = view.kind === 'class';
    this.pc.group.visible = view.kind === 'pc';
    this.guest.group.visible = view.kind === 'guest';
    const uptown = view.kind === 'floor' || view.kind === 'crew';
    if (uptown) this.center.focus(view.kind === 'floor' ? view.id : view.floor, this.center.group.visible && !this.calm ? Math.max(0.5, seconds) : 0);
    this.center.group.visible = uptown;
    for (const o of this.freight) o.visible = !uptown;
    for (const v of this.visitors.values()) if (uptown) v.group.visible = false;
    // The floating rooms only throw shadows when you are in them, not across the lawn.
    const away = view.kind === 'person' && SEATS[view.id as keyof typeof SEATS]?.floor === 'remote';
    for (const o of this.building.pods) o.traverse((m) => void (m.castShadow = away));
    this.frameView(this.calm ? 0 : seconds);
  }

  /** Walks around the PC on the table. */
  viewPc(view: PcView, seconds = 0.8) {
    this.pc.view(view);
    if (this.view.kind === 'pc') this.frameView(this.calm ? 0 : seconds);
  }

  setBench(bench: Bench | null) {
    this.bench.set(bench);
  }

  highlightCable(id: string | null) {
    this.bench.highlight(id);
  }

  setPeople(next: Partial<Record<PersonId, PersonView>>) {
    for (const [id, character] of this.building.cast) {
      if (id === 'mags' || id === 'you') continue;
      const person = id as PersonId;
      const v: PersonView = next[person] ?? { face: 2, badge: null, screen: 'ok', calling: false, atCounter: false };
      const before = this.people.get(person);
      character.setFace(v.face);
      this.visitors.get(person)?.setFace(v.face);
      character.calling = v.calling;
      character.busy = !v.badge;
      if (!before || before.screen !== v.screen) this.paintScreen(person, v.screen);
      if (!before || before.badge !== v.badge) this.setBadge(person, v.badge);
      if ((before?.atCounter ?? false) !== v.atCounter) this.walk(person, v.atCounter);
      this.people.set(person, v);
    }
  }

  /** Unpacks one present per promotion. A new one arrives with a hop. */
  setPresents(count: number) {
    this.building.presents.forEach((mesh, i) => {
      const show = i < count;
      if (mesh.visible === show) return;
      mesh.visible = show;
      if (show && this.unpacked && !this.calm) gsap.from(mesh.scale, { x: 0.01, y: 0.01, z: 0.01, duration: 0.9, ease: 'elastic.out(1, 0.45)', delay: 0.5 });
    });
    this.unpacked = true;
  }

  /** What you bought and put up in the basement. */
  setDecor(ids: readonly string[]) {
    this.decor.set(ids, this.calm);
  }
  /** Turns to a new thing for a few seconds. */
  showDecor(id: string) {
    this.glance = { x: this.decor.whereIs(id), until: this.time + 4 };
  }

  /** Whoever is on stage for this person right now. */
  private actor(id: PersonId): Character | undefined {
    return this.people.get(id)?.atCounter ? this.visitors.get(id) : this.building.cast.get(id);
  }

  talk(id: PersonId, seconds: number) {
    this.actor(id)?.talk(seconds);
  }

  hush(id: PersonId) {
    this.actor(id)?.hush();
  }

  react(id: PersonId, kind: 'hop' | 'shake') {
    if (!this.calm) this.actor(id)?.[kind]();
  }

  /** What Mags does in the training room. */
  teach(what: 'hop' | 'shake' | number) {
    const { teacher } = this.classroom;
    if (typeof what === 'number') return what > 0 ? teacher.talk(what) : teacher.hush();
    teacher.setFace(what === 'hop' ? 4 : 5);
    gsap.delayedCall(1.6, () => teacher.setFace(3));
    if (!this.calm) teacher[what]();
  }

  /** Who sits across from you: a stranger at home, or somebody at the counter. */
  setGuest(id: string, look: Look, desk = false) {
    this.guest.set(id, look, desk);
  }
  private get partner(): Character | undefined {
    return this.view.kind === 'crew' ? this.center.actor(this.view.id) : (this.guest.actor ?? undefined);
  }
  /** From furious to delighted, from 0 to 100. */
  moodGuest(mood: number) {
    this.partner?.setFace(mood < 22 ? 0 : mood < 42 ? 1 : mood < 62 ? 2 : mood < 82 ? 3 : 4);
  }
  talkGuest(seconds: number) {
    this.partner?.talk(seconds);
  }
  reactGuest(how: 'good' | 'fine' | 'bad') {
    const p = this.partner;
    if (!p) return;
    p.setFace(how === 'good' ? 4 : how === 'fine' ? 2 : 1);
    if (!this.calm && how !== 'fine') p[how === 'good' ? 'hop' : 'shake']();
  }

  cheer() {
    if (this.calm) return;
    if (this.center.group.visible) return this.center.cheer();
    let i = 0;
    for (const c of this.building.cast.values()) gsap.delayedCall(i++ * 0.045, () => c.hop());
  }

  shake(power?: number) {
    if (!this.calm) this.rig.shake(power);
  }

  setOutage(next: { floor: FloorKey; storm: boolean } | null) {
    if (this.outage?.floor === next?.floor && this.outage?.storm === next?.storm) return;
    const before = this.outage;
    this.outage = next;
    const light = (floor: FloorKey, on: boolean) => {
      for (const [id, s] of Object.entries(SEATS) as [CastId, Seat][]) if (s.floor === floor) this.paintScreen(id, on ? 'ok' : 'off');
      gsap.to(this.building.floors[floor], { power: on ? 1 : -0.6, duration: on ? 0.9 : 0.5, ease: on ? 'power2.out' : 'rough({strength: 3, points: 14})', onUpdate: () => this.applySky() });
    };
    if (before && before.floor !== next?.floor) light(before.floor, true);
    if (next) light(next.floor, false);
  }

  setSiren(on: boolean) {
    this.siren = on;
    if (!on) this.applySky();
  }

  /** The title gag: the whole world has stopped responding. */
  freeze(on: boolean) {
    this.frozen = on;
    for (const c of this.building.cast.values()) c.frozen = on;
  }

  blackout(): Promise<void> {
    return new Promise((resolve) => {
      gsap.to(this, { skyMix: 0, duration: 0.18, ease: 'power4.out', onUpdate: () => this.applySky(), onComplete: () => resolve() });
      for (const f of Object.values(this.building.floors)) f.power = 0;
      for (const id of this.building.cast.keys()) this.paintScreen(id, 'off');
      this.applySky();
    });
  }

  boot(): Promise<void> {
    return new Promise((resolve) => {
      const tl = gsap.timeline({ onComplete: () => resolve() });
      tl.to(this, { skyMix: 1, duration: 1.5, ease: 'power2.inOut', onUpdate: () => this.applySky() }, 0.25);
      (['b1', 'f1', 'f2', 'f3', 'f4', 'f5', 'remote'] as FloorId[]).forEach((id, i) => {
        tl.to(this.building.floors[id], { power: 1, duration: 0.35, ease: 'steps(3)' }, 0.1 + i * 0.13);
        tl.call(
          () => {
            for (const [who, c] of this.building.cast) {
              const s = SEATS[who as keyof typeof SEATS];
              if (s?.floor !== id) continue;
              this.paintScreen(who, 'ok');
              c.setFace(4);
              if (!this.calm) c.hop();
            }
          },
          [],
          0.2 + i * 0.13,
        );
      });
    });
  }

  /* -------------------------------------------------------------- input */

  /** `x`, `y` in CSS pixels relative to the canvas. */
  tap(x: number, y: number) {
    const rect = this.canvas.getBoundingClientRect();
    this.ray.setFromCamera(new Vector2((x / rect.width) * 2 - 1, -(y / rect.height) * 2 + 1), this.rig.camera);
    if (this.view.kind === 'bench') {
      const hit = this.bench.pick(this.ray);
      if (hit?.port) this.events.pickPort(hit.port);
      else if (hit?.cable) this.events.pickCable(hit.cable);
      return;
    }
    if (this.view.kind === 'pc') {
      const near = this.pc.near(
        (v) => {
          v.project(this.rig.camera);
          return { x: ((v.x + 1) / 2) * rect.width, y: ((1 - v.y) / 2) * rect.height };
        },
        x,
        y,
        46,
      );
      const hit = near ? { spot: near } : this.pc.pick(this.ray);
      if (hit) this.events.pickPc(hit);
      return;
    }
    if (this.view.kind !== 'tower') return;
    // Generous, screen-space picking: thumbs are not mice.
    let best: PersonId | null = null;
    let bestDistance = 44;
    const p = new Vector3();
    for (const [id, badge] of this.badges) {
      if (!badge.value) continue;
      for (const o of [badge.mesh, this.actor(id)!.group] as Object3D[]) {
        o.getWorldPosition(p);
        if (o !== badge.mesh) p.y += 1;
        p.project(this.rig.camera);
        const d = Math.hypot(((p.x + 1) / 2) * rect.width - x, ((1 - p.y) / 2) * rect.height - y);
        if (d < bestDistance) {
          best = id;
          bestDistance = d;
        }
      }
    }
    if (best) this.events.pickPerson(best);
  }

  orbit(dx: number, dy: number) {
    const limit = this.view.kind === 'bench' || this.view.kind === 'pc' ? 0.75 : this.view.kind === 'person' ? 0.4 : 0.62;
    const d = this.rig.drag;
    gsap.killTweensOf(d);
    d.az = Math.max(-limit, Math.min(limit, d.az - dx * 0.006));
    d.el = Math.max(-0.12, Math.min(0.45, d.el + dy * 0.004));
  }

  release() {
    if (this.view.kind === 'bench') return;
    gsap.to(this.rig.drag, { az: 0, el: 0, duration: 1.4, ease: 'power3.out', delay: 1.2 });
  }

  /* ------------------------------------------------------------ details */

  private paintScreen(id: CastId, state: ScreenState) {
    const i = this.building.screenOf.get(id);
    if (i === undefined) return;
    this.building.screens.setColorAt(i, this.tint.set(SCREEN_COLORS[state]));
    this.building.screens.instanceColor!.needsUpdate = true;
  }

  private setBadge(id: PersonId, value: Badge) {
    let badge = this.badges.get(id);
    if (!badge) {
      const mesh = new Mesh(new PlaneGeometry(0.8, 0.88), new MeshBasicMaterial({ transparent: true, toneMapped: false, depthTest: false }));
      mesh.renderOrder = 10;
      this.scene.add(mesh);
      badge = { mesh, value: null };
      this.badges.set(id, badge);
    }
    const fresh = !badge.value && value;
    badge.value = value;
    badge.mesh.visible = !!value;
    if (!value) return;
    const key = String(value);
    let map = this.badgeMaps.get(key);
    if (!map) {
      map = badgeTexture(value);
      this.badgeMaps.set(key, map);
    }
    const material = badge.mesh.material as MeshBasicMaterial;
    material.map = map;
    material.needsUpdate = true;
    if (fresh && !this.calm) gsap.fromTo(badge.mesh.scale, { x: 0, y: 0, z: 0 }, { x: 1, y: 1, z: 1, duration: 0.7, ease: 'elastic.out(1, 0.5)' });
    else if (!this.calm) gsap.fromTo(badge.mesh.scale, { x: 1.4, y: 1.4, z: 1.4 }, { x: 1, y: 1, z: 1, duration: 0.4, ease: 'back.out(2)' });
  }

  /** Walk-ups come down to the IT counter: the chair empties, a standing double appears. */
  private walk(id: PersonId, toCounter: boolean) {
    const seated = this.building.cast.get(id);
    if (!seated) return;
    let visitor = this.visitors.get(id);
    if (!visitor) {
      if (!toCounter) return;
      visitor = new Character(id, this.building.floors.b1.material, true);
      visitor.group.position.copy(COUNTER.pos);
      visitor.group.rotation.y = COUNTER.turn;
      this.scene.add(visitor.group);
      this.visitors.set(id, visitor);
    }
    const [leaving, arriving] = toCounter ? [seated, visitor] : [visitor, seated];
    leaving.group.visible = false;
    arriving.group.visible = true;
    if (!this.calm) gsap.fromTo(arriving.group.scale, { x: 0.01, y: 0.01, z: 0.01 }, { x: 1, y: 1, z: 1, duration: 0.7, ease: 'elastic.out(1, 0.55)', delay: 0.2 });
  }

  private frameView(seconds: number) {
    const v = this.view;
    const wide = this.panel > 0;
    this.rig.inset(...this.events.insets());
    if (v.kind === 'title') this.power.fit(this.rig.free);
    let shot: Partial<Shot>;
    if (v.kind === 'title') shot = { x: 0, y: 5.2, z: 0, az: -0.5, el: 0.13, h: 18.5, w: 13.4, cy: 0.45, ch: wide ? 0.62 : 0.5 };
    else if (v.kind === 'hello') shot = { x: 0, y: 5.4, z: 0, az: -0.5, el: 0.13, h: 18.5, w: 12.6, cy: wide ? 0.6 : 0.535, ch: wide ? 0.62 : 0.5 };
    else if (v.kind === 'home') shot = wide ? { x: 0, y: 5.6, z: 0, az: -0.5, el: 0.15, h: 19, w: 11.2, cy: 0.5, ch: 0.94 } : { x: 0, y: 10.1, z: 0, az: -0.5, el: 0.13, h: 9, w: 13.8, cy: 0.32, ch: 0.3 };
    else if (v.kind === 'tower') shot = { x: 0, y: 5.6, z: 0, az: -0.5, el: 0.15, h: 19, w: 11.7, cy: wide ? 0.5 : v.high ? 0.345 : 0.425, ch: wide ? 0.94 : v.high ? 0.56 : 0.66 };
    else if (v.kind === 'review') shot = { x: 0, y: 9.5, z: 0, az: -0.62, el: 0.24, h: 11, w: 9.5, cy: wide ? 0.5 : 0.16, ch: wide ? 0.8 : 0.32 };
    else if (v.kind === 'class') shot = this.classroom.shot(v.frame);
    else if (v.kind === 'pc') shot = this.pc.shot();
    else if (v.kind === 'den') shot = { x: 0, y: FLOOR_Y.b1 + 1.18, z: 0, az: -0.34, el: 0.11, h: 2.5, w: 5.7, cy: 0.185, ch: 0.21 };
    else if (v.kind === 'floor') {
      const mid = LEVEL + 1.16;
      shot = {
        home: wide ? { x: 0, y: mid, z: 0, az: -0.45, el: 0.12, h: 6.4, w: 10.4, cy: 0.5, ch: 0.8 } : { x: 0, y: mid + 0.1, z: 0, az: -0.42, el: 0.12, h: 2.7, w: 9.5, cy: 0.2, ch: 0.215 },
        pick: wide ? { x: 0, y: mid, z: 0, az: -0.45, el: 0.12, h: 6.4, w: 10.4, cy: 0.5, ch: 0.8 } : { x: 0, y: mid, z: 0, az: -0.45, el: 0.11, h: 5.6, w: 9.4, cy: 0.245, ch: 0.4 },
        splash: { x: 0, y: mid + 0.4, z: 0, az: -0.5, el: 0.13, h: 10, w: 10.4, cy: wide ? 0.5 : 0.4, ch: wide ? 0.9 : 0.6 },
        work: wide ? { x: 0, y: mid, z: 0, az: -0.45, el: 0.12, h: 6.4, w: 10.4, cy: 0.5, ch: 0.8 } : { x: 0, y: mid + 0.15, z: 0, az: -0.42, el: 0.12, h: 3.4, w: 8.8, cy: 0.43, ch: 0.3 },
        review: { x: 0, y: mid + 0.3, z: 0, az: -0.55, el: 0.2, h: 5, w: 9, cy: wide ? 0.5 : 0.14, ch: wide ? 0.8 : 0.26 },
      }[v.frame];
    } else if (v.kind === 'crew') {
      const p = this.center.whereIs(v.id);
      const area = wide ? { cy: 0.46, ch: 0.55 } : { full: { cy: 0.17, ch: 0.25 }, small: { cy: 0.12, ch: 0.155 }, slip: { cy: 0.115, ch: 0.2 } }[v.frame];
      shot = { x: p.x + 0.12, y: p.y + 1.18, z: p.z + 0.15, az: -0.3, el: 0.1, h: 1.55, w: 2.05, ...area };
    } else if (v.kind === 'guest') shot = this.guest.shot(v.frame, wide);
    else if (v.kind === 'bench') shot = { ...this.bench.shot(), ...(wide ? { cy: 0.5, ch: 0.8 } : {}) };
    else {
      const seat = v.kind === 'line' ? SEATS.you : (SEATS[v.id as keyof typeof SEATS] ?? SEATS.fe);
      const p = v.kind === 'person' && this.people.get(v.id)?.atCounter ? COUNTER.pos : seat.pos;
      const area = wide ? { cy: 0.46, ch: 0.55 } : { full: { cy: 0.19, ch: 0.3 }, small: { cy: 0.145, ch: 0.205 }, slip: { cy: 0.115, ch: 0.2 } }[v.frame];
      shot = { x: p.x + 0.12, y: p.y + 1.16, z: p.z + 0.15, az: -0.3, el: 0.1, h: 1.75, w: 2.05, ...area };
    }
    this.rig.to(shot, seconds);
  }

  private applySky() {
    const s = mixSky(NIGHT, skyAt(this.minutes), this.skyMix);
    (this.scene.background as Color).set(s.sky);
    this.sun.color.set(s.sun);
    this.sun.intensity = s.sunPower;
    this.fill.intensity = s.fill;
    this.fill.color.set('#ffffff').lerp(this.tint.set(s.sky), 0.35);
    for (const f of Object.values(this.building.floors)) f.glow.value.set('#fff2de').multiplyScalar(s.lamps * f.power * 0.42);
    this.center.light(s.lamps);
    // 07:30 is far left, 18:30 far right.
    const k = Math.max(0, Math.min(1, (this.minutes - 450) / 660));
    const arc = Math.sin(k * Math.PI);
    this.disc.position.set(-11 + k * 22, 6 + arc * 11, -26);
    (this.disc.material as MeshBasicMaterial).color.set(s.sky).lerp(this.tint.set('#ffffff'), 0.55);
    this.sun.position.set(-15 + k * 26, 15 + arc * 9, 17);
    const dark = isDark(s.sky);
    (this.stars.material as MeshBasicMaterial).opacity = Math.max(0, 1 - this.skyMix) * 0.9 + (dark ? 0.6 * this.skyMix : 0);
    this.clouds.visible = this.skyMix > 0.4;
    for (const p of this.pipes) p.material.color.set(p.color).multiplyScalar(0.12 + 0.88 * this.skyMix);
    this.events.sky(s.sky, dark);
  }

  private tick(now: number) {
    const dt = Math.min(0.05, (now - this.last) / 1000);
    this.adapt(now - this.last);
    this.last = now;
    if (!this.frozen) this.time += dt;
    const t = this.time;
    this.frame++;

    const clock = now / 1000;
    for (const c of this.building.cast.values()) c.update(t, clock);
    for (const c of this.visitors.values()) if (c.group.visible) c.update(t, clock);
    for (const cloud of this.clouds.children) cloud.position.x = (cloud.userData.x as number) + Math.sin(t * 0.05 + (cloud.userData.x as number)) * 1.6;

    this.movePulses(t);
    this.blink(t);
    this.moveBadges(t);
    if (this.siren) {
      const k = Math.sin(clock * 6) > 0 ? 1 : 0.15;
      for (const f of Object.values(this.building.floors)) f.glow.value.set(RED).multiplyScalar(0.9 * k);
      for (let i = 0; i < this.building.screens.count; i++) this.building.screens.setColorAt(i, this.tint.set(k > 0.5 ? '#ff2b4d' : '#3a0a1c'));
      this.building.screens.instanceColor!.needsUpdate = true;
    }
    this.power.update(t);
    this.bench.update(t);
    this.classroom.update(t, clock);
    this.center.update(t, clock);
    this.guest.update(t, clock);
    this.pc.update(t);
    this.decor.update(t);
    // The basement is wider than a phone, so the view strolls through it.
    const stroll = this.view.kind !== 'den' ? 0 : t < this.glance.until ? this.glance.x : this.calm ? 0 : Math.sin(t * 0.22) * 1.55;
    this.rig.pan += (Math.max(-1.6, Math.min(1.6, stroll)) - this.rig.pan) * Math.min(1, dt * 2.2);
    this.rig.apply();
    // Shadows are half the triangles. They can lag a frame or two behind.
    if (this.frame % (this.slow > 22 ? 8 : 3) === 1) this.renderer.shadowMap.needsUpdate = true;
    this.renderer.render(this.scene, this.rig.camera);
  }

  /** Drop resolution on phones that cannot keep up. */
  private adapt(ms: number) {
    if (document.hidden || ms > 400) return;
    this.slow = this.slow * 0.95 + ms * 0.05;
    if (this.frame > 90 && this.frame % 60 === 0 && this.slow > 26 && this.ratio > 1) {
      this.ratio = Math.max(1, this.ratio - 0.35);
      this.renderer.setPixelRatio(this.ratio);
      this.rig.resize(this.canvas.clientWidth, this.canvas.clientHeight, this.panel);
    }
  }

  private movePulses(t: number) {
    const z = -HALF_D + 0.17;
    let i = 0;
    FLOORS.forEach((id, f) => {
      const x = -HALF_W + 0.32 + f * 0.1;
      const y0 = FLOOR_Y.b1 + 0.18 + f * 0.05;
      const y1 = FLOOR_Y[id] + 0.24;
      const a = 2.75 - x;
      const b = y1 - y0;
      const c = 3.5 - x;
      const total = a + b + c;
      const mad = !!this.outage?.storm && id === this.outage.floor;
      const alive = mad || this.building.floors[id].power > 0.05;
      for (let n = 0; n < PULSES; n++, i++) {
        const speed = mad ? 11 : 1.9;
        let d = (t * speed + (n / PULSES) * total + f * 1.7) % total;
        // A looped floor keeps its packets for itself.
        if (mad) d = a + b + (d % c);
        if (d < a) this.dummy.position.set(2.75 - d, y0, z);
        else if (d < a + b) this.dummy.position.set(x, y0 + (d - a), z);
        else this.dummy.position.set(x + (d - a - b), y1, z);
        this.dummy.scale.setScalar(alive ? (mad ? 1.5 : 1) : 0);
        this.dummy.updateMatrix();
        this.pulses.setMatrixAt(i, this.dummy.matrix);
        this.pulses.setColorAt(i, this.tint.set(mad ? RED : '#ffffff'));
      }
    });
    this.dummy.scale.setScalar(1);
    this.pulses.instanceMatrix.needsUpdate = true;
    this.pulses.instanceColor!.needsUpdate = true;
  }

  private blink(t: number) {
    if (this.frame % 6 || this.frozen) return;
    const { leds, floors } = this.building;
    const on = floors.b1.power > 0.05;
    for (let i = 0; i < leds.count; i++) {
      const beat = Math.sin(t * (3 + (i % 5)) + i * 2.1) > (i % 3 ? 0.2 : -0.6);
      const color = !on ? '#0c0e24' : this.siren || (this.outage?.storm && i % 2) ? (beat ? RED : '#40101f') : beat ? (i % 7 === 0 ? WIRE.orange : '#59e39a') : '#1c5a44';
      leds.setColorAt(i, this.tint.set(color));
    }
    leds.instanceColor!.needsUpdate = true;
  }

  private moveBadges(t: number) {
    const show = this.view.kind === 'tower';
    const p = new Vector3();
    for (const [id, badge] of this.badges) {
      badge.mesh.visible = show && !!badge.value;
      if (!badge.mesh.visible) continue;
      const seat = SEATS[id as keyof typeof SEATS];
      p.copy(this.actor(id)!.group.position);
      // People who work elsewhere show up at the antenna on the roof.
      if (seat?.floor === 'remote' && !this.panel) p.set(-3.1, FLOOR_Y.f5 + FLOOR_H - 0.35, 0.4);
      badge.mesh.position.set(p.x, p.y + 2.05 + Math.sin(t * 3 + p.x) * 0.06, p.z + 0.4);
      badge.mesh.quaternion.copy(this.rig.camera.quaternion);
      const m = badge.mesh.scale;
      if (badge.value === 1) m.setScalar(1.08 + Math.sin(t * 9) * 0.08);
    }
  }
}
