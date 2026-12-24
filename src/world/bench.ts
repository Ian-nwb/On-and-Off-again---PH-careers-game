import gsap from 'gsap';
import {
  CatmullRomCurve3,
  CylinderGeometry,
  Group,
  Mesh,
  MeshLambertMaterial,
  type Raycaster,
  SphereGeometry,
  TubeGeometry,
  Vector3,
} from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import type { Bench } from '../game/engine/types';
import { LOOSE, PC_PORTS, WALL_COLORS } from './bench-data';
import { label } from './building';
import { INK, PAPER, RED, WIRE } from './palette';
import type { Shot } from './rig';

/** Far away from the tower, same lights. */
const HOME = new Vector3(60, 0, 0);

const jackAt = (id: string) => new Vector3(-1.75 + (Number(id.slice(4)) - 10) * 0.5, 2.55, 0.1);

interface Cable {
  id: string;
  group: Group;
  tube: Mesh;
  color: string;
  points: Vector3[];
  radius: number;
}

const plastic = (color: string) => new MeshLambertMaterial({ color });

export class BenchScene {
  readonly group = new Group();
  private readonly content = new Group();
  private cables = new Map<string, Cable>();
  private ports: Mesh[] = [];
  private kind: Bench['kind'] | null = null;
  private last = '';
  private selected: string | null = null;

  constructor() {
    this.group.position.copy(HOME);
    this.group.add(this.content);
    this.group.visible = false;
  }

  shot(): Shot {
    const pc = this.kind !== 'wall';
    return { x: HOME.x, y: pc ? 2.15 : 2.05, z: 0, az: pc ? -0.42 : -0.22, el: pc ? 0.12 : 0.1, h: pc ? 4.7 : 4.1, w: pc ? 3.2 : 4.9, cy: pc ? 0.24 : 0.29, ch: pc ? 0.42 : 0.36 };
  }

  set(bench: Bench | null) {
    const key = JSON.stringify(bench);
    if (key === this.last) return;
    this.last = key;
    if (!bench) return this.clear();
    if (this.kind !== bench.kind) {
      this.clear();
      this.kind = bench.kind;
      if (bench.kind === 'pc') this.buildPc();
      else this.buildWall(bench.room ?? 'Meeting room 201');
    }
    if (bench.kind === 'pc') for (const [id, port] of Object.entries(bench.cables)) this.plug(id, port);
    else for (const [id, c] of Object.entries(bench.cables)) this.run(id, c.a, c.b, c.pulled);
  }

  highlight(id: string | null) {
    this.selected = id;
  }

  /** With a cable in hand only the ports react, otherwise only the cables. */
  pick(ray: Raycaster): { port?: string; cable?: string } | null {
    if (!this.group.visible) return null;
    const cables = [...this.cables.values()].flatMap((c) => c.group.children);
    const holding = this.kind === 'pc' && this.selected !== null;
    const hit = ray.intersectObjects(holding ? this.ports : cables, false)[0];
    if (!hit) return null;
    return hit.object.userData as { port?: string; cable?: string };
  }

  update(t: number) {
    if (!this.group.visible) return;
    for (const c of this.cables.values()) {
      const on = c.id === this.selected;
      c.group.traverse((o) => {
        if (o instanceof Mesh && o.material instanceof MeshLambertMaterial) o.material.emissive.set(on ? c.color : '#000000').multiplyScalar(on ? 0.35 + Math.sin(t * 7) * 0.2 : 0);
      });
    }
  }

  private clear() {
    this.kind = null;
    this.selected = null;
    this.cables.clear();
    this.ports = [];
    this.content.clear();
  }

  private box(w: number, h: number, d: number, x: number, y: number, z: number, color: string, r = 0.04) {
    const mesh = new Mesh(new RoundedBoxGeometry(w, h, d, 2, Math.min(r, w / 2.05, h / 2.05, d / 2.05)), plastic(color));
    mesh.position.set(x, y, z);
    mesh.castShadow = mesh.receiveShadow = true;
    this.content.add(mesh);
    return mesh;
  }

  /* ------------------------------------------------------------ PC back */

  private buildPc() {
    this.box(5.2, 0.2, 3.6, 0, -0.1, -0.4, WIRE.orange, 0.08);
    this.box(2.3, 4.15, 3.0, 0, 2.12, -1.5, '#3a4384', 0.1);
    this.box(2.12, 3.96, 0.08, 0, 2.12, 0.0, '#4b5599', 0.05);
    // Power supply
    this.box(1.95, 0.72, 0.06, 0, 3.52, 0.04, '#2b3268', 0.03);
    for (let i = 0; i < 5; i++) this.box(0.72, 0.035, 0.03, 0.46, 3.3 + i * 0.11, 0.08, '#6d78bd', 0.01);
    // Motherboard plate and case fan
    this.box(1.42, 0.62, 0.05, -0.28, 2.64, 0.045, '#c9cfe8', 0.02);
    const fan = new Mesh(new CylinderGeometry(0.33, 0.33, 0.05, 28), plastic('#2b3268'));
    fan.rotation.x = Math.PI / 2;
    fan.position.set(0.72, 2.64, 0.05);
    this.content.add(fan);
    for (let i = 0; i < 3; i++) {
      const blade = this.box(0.56, 0.07, 0.02, 0.72, 2.64, 0.085, '#6d78bd', 0.01);
      blade.rotation.z = (i / 3) * Math.PI;
    }
    // Expansion slots, the second one holds the graphics card
    for (let i = 0; i < 6; i++) this.box(1.62, 0.17, 0.04, -0.16, 1.88 - i * 0.24, 0.045, i === 1 || i === 2 ? '#e6eafb' : '#39417e', 0.015);
    this.box(1.62, 0.41, 0.05, -0.16, 1.5, 0.05, '#e6eafb', 0.02);
    for (const [id, p] of Object.entries(PC_PORTS)) this.port(id, p.x, p.y, p.kind);
    // The monitor that says no
    this.box(0.5, 0.05, 0.4, 1.95, 0.03, -0.2, INK).position.z = -0.1;
  }

  private port(id: string, x: number, y: number, kind: string) {
    const size: Record<string, [number, number]> = { power: [0.34, 0.24], hdmi: [0.24, 0.09], dp: [0.25, 0.1], lan: [0.21, 0.19], usb: [0.19, 0.08], audio: [0.11, 0.11] };
    const [w, h] = size[kind]!;
    const rim = this.box(w + 0.06, h + 0.06, 0.04, x, y, 0.075, kind === 'usb' ? '#8fa6ff' : '#8a93c2', 0.02);
    const hole = this.box(w, h, 0.03, x, y, 0.092, '#0d0f24', kind === 'audio' ? 0.05 : 0.012);
    if (kind === 'audio') hole.material = plastic('#7fe0c3');
    // Fat invisible target for thumbs
    const target = new Mesh(new RoundedBoxGeometry(w + 0.16, Math.max(h + 0.1, 0.21), 0.2, 1, 0.02), plastic('#ffffff'));
    target.position.set(x, y, 0.1);
    target.visible = true;
    (target.material as MeshLambertMaterial).transparent = true;
    (target.material as MeshLambertMaterial).opacity = 0;
    (target.material as MeshLambertMaterial).depthWrite = false;
    target.userData = { port: id };
    rim.userData = hole.userData = { port: id };
    this.content.add(target);
    this.ports.push(target);
  }

  private plug(id: string, port: string) {
    const p = PC_PORTS[port];
    const color = id === 'monitor' ? RED : id === 'net' ? WIRE.blue : '#20254f';
    const rest = LOOSE[id]!;
    const at = p ? new Vector3(p.x, p.y, 0.12) : new Vector3(rest.x, rest.y, rest.z);
    let cable = this.cables.get(id);
    if (!cable) {
      const group = new Group();
      const plugSize: Record<string, [number, number, number]> = { monitor: [0.27, 0.13, 0.3], net: [0.19, 0.17, 0.26], power: [0.36, 0.26, 0.3] };
      const [w, h, d] = plugSize[id] ?? [0.2, 0.14, 0.26];
      const head = new Mesh(new RoundedBoxGeometry(w, h, d, 2, 0.035), plastic(color));
      head.castShadow = true;
      head.position.z = d / 2;
      head.name = 'plug';
      const tube = new Mesh(undefined, plastic(color));
      tube.castShadow = true;
      group.add(head, tube);
      for (const m of [head, tube]) m.userData = { cable: id };
      this.content.add(group);
      cable = { id, group, tube, color, points: [], radius: id === 'power' ? 0.065 : 0.05 };
      this.cables.set(id, cable);
      this.shape(cable, at);
      return;
    }
    const from = cable.group.children[0]!.position;
    const c = cable;
    const v = { x: from.x, y: from.y, z: from.y < 0.6 ? rest.z : 0.12 };
    gsap
      .timeline({ onUpdate: () => this.shape(c, new Vector3(v.x, v.y, v.z)) })
      .to(v, { z: 0.75, duration: 0.22, ease: 'power2.out' })
      .to(v, { x: at.x, y: at.y, duration: 0.45, ease: 'power2.inOut' })
      .to(v, { z: at.z, duration: 0.16, ease: 'power3.in' });
  }

  private shape(c: Cable, at: Vector3) {
    const head = c.group.children[0] as Mesh;
    const depth = c.id === 'monitor' ? 0.3 : 0.28;
    head.position.set(at.x, at.y, at.z + depth / 2 - 0.02);
    const plug = new Vector3(at.x, at.y, at.z + depth - 0.04);
    const out = new Vector3(at.x, at.y - 0.05, at.z + depth + 0.24);
    if (at.y < 0.6) {
      // Lying on the counter, waiting for somebody to notice.
      const side = Math.sign(at.x) || 1;
      return this.tube(c, [plug, new Vector3(at.x + 0.05 * side, 0.12, at.z + depth + 0.25), new Vector3(at.x + 0.5 * side, 0.06, at.z + depth + 0.1), new Vector3(at.x + 0.9 * side, 0.05, at.z + 0.2)]);
    }
    // Power and network leave sideways so they never cover the video ports.
    if (c.id === 'power') return this.tube(c, [plug, out, new Vector3(-1.35, 3.1, 0.55), new Vector3(-1.55, 1.4, 0.4), new Vector3(-1.7, 0.1, 0.5), new Vector3(-2.3, 0.05, 0.9)]);
    if (c.id === 'net') return this.tube(c, [plug, out, new Vector3(0.75, 2.2, 0.6), new Vector3(1.38, 1.5, 0.5), new Vector3(1.45, 0.2, 0.35), new Vector3(2.3, 0.05, 0.1)]);
    const end = new Vector3(1.9, 0.05, 1.25);
    this.tube(c, [plug, out, new Vector3(at.x + (end.x - at.x) * 0.3, Math.max(0.55, at.y - 1.0), at.z + 0.95), new Vector3(at.x + (end.x - at.x) * 0.7, 0.25, 1.25), end]);
  }

  private tube(c: Cable, points: Vector3[]) {
    c.tube.geometry?.dispose();
    c.tube.geometry = new TubeGeometry(new CatmullRomCurve3(points, false, 'catmullrom', 0.4), 40, c.radius, 8);
    c.points = points;
  }

  /* --------------------------------------------------- meeting room wall */

  private buildWall(name: string) {
    this.box(6.4, 4.6, 0.16, 0, 2.2, -0.1, '#ffe083', 0.04);
    this.box(6.4, 0.16, 3.4, 0, -0.1, 1.4, '#e9a83c', 0.04);
    this.box(6.4, 0.18, 0.08, 0, 0.09, 0.02, PAPER, 0.01);
    this.box(4.35, 0.62, 0.08, 0, 2.55, 0.02, PAPER, 0.05);
    for (let n = 10; n <= 17; n++) {
      const p = jackAt(`jack${n}`);
      this.box(0.22, 0.2, 0.03, p.x, p.y, 0.065, '#c9cfe8', 0.02);
      this.box(0.16, 0.14, 0.03, p.x, p.y, 0.078, '#0d0f24', 0.01);
      const text = label(String(n), 0.24, 0.16, { size: 0.95 });
      text.position.set(p.x, p.y + 0.2, 0.072);
      this.content.add(text);
    }
    const room = label(name, 2.6, 0.32, { size: 0.86 });
    room.position.set(-1.0, 3.85, 0.0);
    this.content.add(room);
    // Things that belong to the good cables
    this.box(0.62, 0.16, 0.5, -2.1, 3.55, 0.2, PAPER, 0.07);
    const dot = new Mesh(new SphereGeometry(0.03, 8, 6), plastic(WIRE.green));
    dot.position.set(-2.1, 3.5, 0.47);
    this.content.add(dot);
    this.box(4.2, 0.12, 1.2, 0.2, 0.78, 1.25, PAPER, 0.05);
    for (const x of [-1.6, 2.0]) this.box(0.12, 0.76, 0.9, x, 0.38, 1.25, '#8088b5', 0.02);
    this.box(0.52, 0.16, 0.46, -1.0, 0.92, 1.3, INK, 0.05);
    this.box(0.9, 0.54, 0.06, 0.55, 1.24, 0.95, INK, 0.03);
    this.box(0.3, 0.1, 0.2, 0.55, 0.89, 1.0, INK, 0.03);
    this.box(0.66, 0.07, 0.46, 1.75, 0.88, 1.3, '#9aa5d3', 0.03);
  }

  private run(id: string, a: string, b: string, pulled: boolean) {
    const style = WALL_COLORS[id]!;
    let c = this.cables.get(id);
    if (!c) {
      const group = new Group();
      const tube = new Mesh(undefined, plastic(style.color));
      tube.castShadow = true;
      tube.userData = { cable: id };
      group.add(tube);
      const ends = [a, b].filter((x) => x.startsWith('jack'));
      for (const jack of ends) {
        const plug = new Mesh(new RoundedBoxGeometry(0.16, 0.14, 0.24, 2, 0.03), plastic(style.color));
        plug.position.copy(jackAt(jack)).setZ(0.2);
        plug.userData = { cable: id };
        plug.castShadow = true;
        group.add(plug);
      }
      this.content.add(group);
      c = { id, group, tube, color: style.color, points: [], radius: 0.045 };
      this.cables.set(id, c);
      this.tube(c, this.route(a, b));
    }
    if (pulled) {
      const g = c.group;
      gsap
        .timeline()
        .to(g.position, { z: 0.9, duration: 0.25, ease: 'power3.out' })
        .to(g.position, { y: -3.2, duration: 0.5, ease: 'power2.in' })
        .to(g.rotation, { z: 0.35, duration: 0.5 }, '<')
        .call(() => void (g.visible = false));
    }
  }

  private route(a: string, b: string): Vector3[] {
    const start = jackAt(a).setZ(0.3);
    const out = start.clone().add(new Vector3(0, -0.12, 0.22));
    const ends: Record<string, Vector3[]> = {
      wifi: [new Vector3(-2.35, 2.9, 0.42), new Vector3(-2.1, 3.42, 0.3)],
      phone: [new Vector3(-0.6, 1.5, 0.75), new Vector3(-0.2, 1.05, 0.95), new Vector3(-0.95, 0.96, 1.1)],
      screen: [new Vector3(-0.1, 1.6, 0.6), new Vector3(0.9, 1.35, 0.6), new Vector3(0.6, 0.95, 0.85)],
      dock: [new Vector3(0.7, 1.75, 0.8), new Vector3(1.1, 1.2, 0.8), new Vector3(1.7, 0.95, 1.1)],
    };
    if (b.startsWith('jack')) {
      const finish = jackAt(b).setZ(0.3);
      return [
        start,
        out,
        new Vector3(-0.7, 1.75, 0.62),
        new Vector3(0.1, 1.28, 0.78),
        new Vector3(1.45, 1.5, 0.68),
        new Vector3(1.6, 2.05, 0.6),
        finish.clone().add(new Vector3(0.12, -0.16, 0.24)),
        finish,
      ];
    }
    return [start, out, ...(ends[b] ?? [new Vector3(0, 1, 1)])];
  }
}
