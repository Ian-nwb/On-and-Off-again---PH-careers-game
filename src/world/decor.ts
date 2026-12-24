import gsap from 'gsap';
import { BoxGeometry, Color, Group, Mesh, MeshBasicMaterial, type MeshLambertMaterial, SphereGeometry } from 'three';
import type { DecorId } from '../game/content/shop';
import { FLOOR_Y, HALF_D, HALF_W, label } from './building';
import { Kit } from './kit';
import { INK, PAPER, RED, WIRE } from './palette';

const Y = FLOOR_Y.b1;
const FOUR = [WIRE.orange, WIRE.green, WIRE.blue, WIRE.brown];

interface Thing {
  group: Group;
  tick?: (t: number) => void;
}

/** Everything from the shop, standing around in the basement. */
export class Decor {
  readonly group = new Group();
  private readonly things = new Map<DecorId, Thing>();
  private shown = new Set<string>();
  private first = true;

  constructor(private readonly material: MeshLambertMaterial) {
    for (const [id, make] of Object.entries(this.models())) {
      const thing = make();
      thing.group.visible = false;
      this.group.add(thing.group);
      this.things.set(id as DecorId, thing);
    }
  }

  /** New things arrive with a hop, unless they were there from the start. */
  set(ids: readonly string[], calm: boolean) {
    for (const [id, { group }] of this.things) {
      const on = ids.includes(id);
      if (on && !this.shown.has(id) && !this.first && !calm) gsap.from(group.scale, { x: 0.01, y: 0.01, z: 0.01, duration: 0.9, ease: 'elastic.out(1, 0.45)' });
      group.visible = on;
    }
    this.shown = new Set(ids);
    this.first = false;
  }

  whereIs(id: string): number {
    return this.things.get(id as DecorId)?.group.position.x ?? 0;
  }

  update(t: number) {
    for (const { group, tick } of this.things.values()) if (group.visible) tick?.(t);
  }

  private at(x: number, y: number, z: number, turn = 0): Group {
    const g = new Group();
    g.position.set(x, Y + y, z);
    g.rotation.y = turn;
    return g;
  }
  private bake(parent: Group, build: (k: Kit) => void): Mesh {
    const k = new Kit();
    build(k);
    const mesh = k.bake(this.material);
    parent.add(mesh);
    return mesh;
  }
  private light(parent: Group, w: number, h: number, d: number, x: number, y: number, z: number, color: string): MeshBasicMaterial {
    const m = new MeshBasicMaterial({ color, toneMapped: false });
    const mesh = new Mesh(new BoxGeometry(w, h, d), m);
    mesh.position.set(x, y, z);
    parent.add(mesh);
    return m;
  }

  private models(): Record<DecorId, () => Thing> {
    return {
      duck: () => {
        const group = this.at(-2.14, 1.0, -0.62, -0.3);
        const yellow = '#ffd23c';
        this.bake(group, (k) => k.ball(0.17, 0, 0.14, 0, yellow, 1.25, 0.85, 1).ball(0.12, 0.12, 0.33, 0.02, yellow).box(0.1, 0.035, 0.09, 0.25, 0.31, 0.02, WIRE.orange, { r: 0 }).ball(0.02, 0.19, 0.37, 0.1, INK).cyl(0, 0.07, 0.12, -0.22, 0.22, 0, yellow, { rz: 1.1, seg: 6 }));
        return { group, tick: (t) => void (group.rotation.z = Math.sin(t * 1.4) * 0.05) };
      },
      poster: () => {
        const group = this.at(0.74, 1.2, -HALF_D + 0.09);
        this.bake(group, (k) => k.box(0.96, 1.12, 0.04, 0, 0, 0, PAPER, { r: 0 }).box(0.84, 0.66, 0.02, 0, 0.17, 0.025, RED, { r: 0 }));
        for (const [text, y, w, h, fg] of [['It was', 0.32, 0.6, 0.2, '#ffffff'], ['DNS', 0.09, 0.78, 0.34, '#ffffff'], ['it always is', -0.34, 0.7, 0.16, INK]] as const) {
          const l = label(text, w, h, { fg, size: 0.95 });
          l.position.set(0, y, 0.045);
          group.add(l);
        }
        return { group };
      },
      lights: () => {
        const group = this.at(0, 2.32, HALF_D - 0.02);
        const bulbs: MeshBasicMaterial[] = [];
        const ball = new SphereGeometry(0.055, 8, 6);
        for (let i = 0; i < 24; i++) {
          const x = -HALF_W + 0.35 + i * 0.335;
          const m = new MeshBasicMaterial({ color: FOUR[i % 4], toneMapped: false });
          const mesh = new Mesh(ball, m);
          mesh.position.set(x, -Math.abs(Math.sin((i / 6) * Math.PI)) * 0.16, 0);
          group.add(mesh);
          bulbs.push(m);
        }
        const c = new Color();
        return {
          group,
          tick: (t) => bulbs.forEach((m, i) => m.color.set(i % 2 ? PAPER : FOUR[(i / 2) % 4]!).multiply(c.setScalar(0.55 + 0.45 * Math.max(0, Math.sin(t * 2.2 + i * 1.3))))),
        };
      },
      beanbag: () => {
        const group = this.at(-1.5, 0, 1.45, 0.3);
        this.bake(group, (k) => k.ball(0.52, 0, 0.27, 0, '#7b5cff', 1.15, 0.58, 1.05).ball(0.36, -0.05, 0.56, -0.24, '#8f74ff', 1.15, 0.85, 0.6).ball(0.05, -0.05, 0.86, -0.28, '#5a3df0'));
        return { group };
      },
      cat: () => {
        const group = this.at(3.05, 0.8, 1.62, -0.25);
        const fur = '#4d5380';
        const body = this.bake(group, (k) => k.ball(0.2, 0, 0.15, 0, fur, 1.5, 0.85, 1).ball(0.05, 0.27, 0.05, 0.14, PAPER).ball(0.05, 0.12, 0.05, 0.19, PAPER));
        const head = new Group();
        head.position.set(0.28, 0.27, 0.05);
        this.bake(head, (k) => k.ball(0.145, 0, 0, 0, fur, 1.05, 0.95, 1).cyl(0, 0.055, 0.11, -0.07, 0.14, 0, fur, { seg: 4 }).cyl(0, 0.055, 0.11, 0.08, 0.14, 0, fur, { seg: 4 }).ball(0.022, -0.045, 0.02, 0.135, '#ffe45c').ball(0.022, 0.05, 0.02, 0.135, '#ffe45c').ball(0.055, 0, -0.045, 0.11, PAPER, 1.1, 0.7, 0.7).ball(0.014, 0, -0.02, 0.152, '#ff8fab'));
        const tail = new Group();
        tail.position.set(-0.26, 0.12, 0);
        this.bake(tail, (k) => k.pill(0.035, 0.26, -0.1, 0.1, 0.05, fur, { rz: 0.8 }).ball(0.04, -0.2, 0.2, 0.05, PAPER));
        group.add(head, tail);
        return {
          group,
          tick: (t) => {
            body.scale.y = 1 + Math.sin(t * 1.7) * 0.03;
            tail.rotation.x = Math.sin(t * 1.3) * 0.5;
            // Looks at you now and then, and away again before it gets friendly.
            head.rotation.y = Math.sin(t * 0.37) > 0.4 ? -0.45 : 0.25;
            head.rotation.z = Math.sin(t * 0.9) * 0.07;
          },
        };
      },
      vacuum: () => {
        const group = this.at(0.4, 0, 1.75);
        this.bake(group, (k) => k.cyl(0.24, 0.26, 0.11, 0, 0.08, 0, PAPER, { seg: 24 }).cyl(0.09, 0.1, 0.05, 0, 0.16, 0, INK, { seg: 16 }).box(0.03, 0.02, 0.12, 0, 0.145, 0.17, WIRE.green, { r: 0 }));
        return {
          group,
          tick: (t) => {
            // A lazy figure of eight between the furniture.
            const a = t * 0.32;
            const [x, z] = [0.45 + Math.cos(a) * 1.5, 1.72 + Math.sin(a * 2) * 0.24];
            const [dx, dz] = [-Math.sin(a) * 1.5, Math.cos(a * 2) * 0.48];
            group.position.set(x, Y, z);
            group.rotation.y = Math.atan2(dx, dz);
          },
        };
      },
      parol: () => {
        const group = this.at(-2.95, 1.78, 1.35);
        const star = new Group();
        this.bake(star, (k) => {
          k.box(0.012, 0.36, 0.012, 0, 0.5, 0, INK, { r: 0 });
          for (const s of [-1, 1]) for (let i = 0; i < 5; i++) k.box(0.03, 0.2, 0.012, s * 0.16 + (i - 2) * 0.03, -0.42 - (i % 2) * 0.03, 0, FOUR[i % 4]!, { r: 0 });
        });
        const petals: MeshBasicMaterial[] = [];
        for (let i = 0; i < 5; i++) {
          const a = Math.PI / 2 + (i * Math.PI * 2) / 5;
          const m = new MeshBasicMaterial({ color: FOUR[i % 4], toneMapped: false });
          // Two thin triangles per ray, made of flattened cones.
          const k = new Kit();
          k.cyl(0, 0.13, 0.27, Math.cos(a) * 0.2, Math.sin(a) * 0.2, 0, PAPER, { rz: a - Math.PI / 2, seg: 4 });
          const ray = k.bake(this.material, false);
          ray.material = m;
          ray.scale.z = 0.4;
          star.add(ray);
          petals.push(m);
        }
        const middle = this.light(star, 0.17, 0.17, 0.08, 0, 0, 0, '#ffe45c');
        group.add(star);
        const c = new Color();
        const colors = ['#ff5f6d', '#ffd23c', '#59e39a', '#6f9bff', '#ff8fd0'];
        return {
          group,
          tick: (t) => {
            star.rotation.z = Math.sin(t * 0.8) * 0.06;
            star.rotation.y = Math.sin(t * 0.5) * 0.35;
            petals.forEach((m, i) => m.color.set(colors[(i + Math.floor(t * 1.5)) % 5]!).multiply(c.setScalar(0.85 + Math.sin(t * 5 + i) * 0.15)));
            middle.color.set('#ffe45c').multiply(c.setScalar(0.85 + Math.sin(t * 3) * 0.15));
          },
        };
      },
      fish: () => {
        const group = this.at(-3.62, 0, 0.42, 0.35);
        this.bake(group, (k) => {
          k.box(0.95, 0.62, 0.46, 0, 0.31, 0, '#8b5e3c', { r: 0.03 }).box(0.93, 0.05, 0.44, 0, 1.17, 0, INK, { r: 0.01 }).box(0.93, 0.07, 0.44, 0, 0.66, 0, '#ffd9a0', { r: 0.01 });
          for (let i = 0; i < 3; i++) k.pill(0.03, 0.22 + i * 0.05, -0.3 + i * 0.09, 0.82, -0.05, '#2fb36b', { rz: (i - 1) * 0.2 });
          k.box(0.16, 0.16, 0.12, 0.26, 0.76, -0.04, '#dfe4f7', { r: 0.02 }).box(0.08, 0.03, 0.02, 0.26, 0.78, 0.03, WIRE.green, { r: 0 });
        });
        const water = new Mesh(new BoxGeometry(0.88, 0.48, 0.4), new MeshBasicMaterial({ color: '#58c7f3', transparent: true, opacity: 0.5, toneMapped: false }));
        water.position.y = 0.92;
        group.add(water);
        const fish = ([['#ff8a1f', 1], ['#ff5f8f', 0.42]] as const).map(([color, speed], n) => {
          const f = new Group();
          this.bake(f, (k) => k.ball(0.06, 0, 0, 0, color, 1.5, 0.9, 0.6).cyl(0, 0.05, 0.08, -0.11, 0, 0, color, { rz: -Math.PI / 2, seg: 4 }).ball(0.012, 0.05, 0.015, 0.035, INK));
          group.add(f);
          return (t: number) => {
            const a = t * speed + n * 2;
            f.position.set(Math.sin(a) * 0.3, 0.88 + n * 0.12 + Math.sin(t * 1.3 + n) * 0.03, 0.05 + Math.cos(a) * 0.08);
            f.rotation.y = Math.cos(a) > 0 ? 0 : Math.PI;
          };
        });
        return { group, tick: (t) => fish.forEach((f) => f(t)) };
      },
      neon: () => {
        const group = this.at(HALF_W - 0.14, 1.42, -0.42, -Math.PI / 2);
        const make = (text: string, x: number, color: string) => {
          const l = label(text, 0.95, 0.5, { fg: '#ffffff', size: 0.92 });
          l.position.set(x, 0, 0.03);
          group.add(l);
          const m = l.material as MeshBasicMaterial;
          return (on: boolean) => m.color.set(on ? color : '#2a3170');
        };
        this.bake(group, (k) => k.box(2.05, 0.72, 0.05, 0, 0, 0, '#20254f', { r: 0.02 }));
        const off = make('OFF', -0.5, '#ff5f7d');
        const on = make('ON', 0.5, '#59ffa8');
        return {
          group,
          tick: (t) => {
            const lit = Math.floor(t * 0.7) % 2 === 0;
            // A real one flickers a little when it changes.
            const buzz = (t * 0.7) % 1 < 0.12 && Math.sin(t * 90) > 0;
            off(!lit && !buzz);
            on(lit && !buzz);
          },
        };
      },
      karaoke: () => {
        const group = this.at(1.05, 0, 1.62, -0.3);
        this.bake(group, (k) => {
          k.box(0.56, 0.78, 0.4, 0, 0.43, 0, '#ea3355', { r: 0.05 }).box(0.6, 0.06, 0.44, 0, 0.03, 0, INK, { r: 0.01 });
          k.cyl(0.17, 0.17, 0.03, 0, 0.24, 0.2, INK, { rx: Math.PI / 2, seg: 20 }).cyl(0.07, 0.07, 0.04, 0, 0.24, 0.205, '#8088b5', { rx: Math.PI / 2, seg: 16 });
          k.pill(0.03, 0.3, 0.42, 0.62, 0.02, INK).ball(0.065, 0.42, 0.85, 0.02, '#dfe4f7').cyl(0.12, 0.13, 0.03, 0.42, 0.02, 0.02, INK).cyl(0.015, 0.015, 0.45, 0.42, 0.24, 0.02, INK, { seg: 6 });
        });
        const screen = this.light(group, 0.42, 0.24, 0.02, 0, 0.6, 0.2, '#ffd23c');
        const c = new Color();
        return { group, tick: (t) => void screen.color.set(['#ffd23c', '#59e39a', '#6f9bff', '#ff8fd0'][Math.floor(t * 1.1) % 4]!).multiply(c.setScalar(0.85 + Math.sin(t * 7) * 0.15)) };
      },
      arcade: () => {
        const group = this.at(-1.72, 0, -1.72, 0.1);
        this.bake(group, (k) => {
          k.box(0.72, 1.62, 0.55, 0, 0.83, 0, '#7b5cff', { r: 0.04 }).box(0.6, 0.56, 0.03, 0, 1.12, 0.28, INK, { r: 0 }).box(0.76, 0.2, 0.3, 0, 0.74, 0.32, '#ffd23c', { r: 0.03, rx: 0.2 });
          k.cyl(0.018, 0.018, 0.13, -0.18, 0.9, 0.36, INK, { seg: 6 }).ball(0.045, -0.18, 0.97, 0.36, RED);
          for (const [x, c] of [[0.06, RED], [0.17, WIRE.blue], [0.28, WIRE.green]] as const) k.cyl(0.035, 0.035, 0.03, x, 0.855, 0.36, c, { seg: 12 });
          k.box(0.12, 0.16, 0.02, 0, 0.4, 0.28, INK, { r: 0 });
        });
        const top = this.light(group, 0.66, 0.16, 0.04, 0, 1.53, 0.28, '#ffd23c');
        const dots = [0, 1, 2, 3, 4].map((i) => this.light(group, 0.06, 0.06, 0.01, -0.2 + i * 0.1, 1.25, 0.3, FOUR[i % 4]!));
        const ship = this.light(group, 0.09, 0.05, 0.01, 0, 0.93, 0.3, '#ffffff');
        const shipMesh = group.children.at(-1)!;
        const row = group.children.slice(2, 7);
        return {
          group,
          tick: (t) => {
            top.color.set(Math.floor(t * 2) % 2 ? '#ffd23c' : '#ff8fd0');
            ship.color.set('#ffffff');
            shipMesh.position.x = Math.sin(t * 1.7) * 0.2;
            row.forEach((d, i) => {
              d.position.x = -0.2 + i * 0.1 + Math.sin(t * 1.1) * 0.05;
              d.position.y = 1.28 - ((t * 0.05) % 0.2);
              dots[i]!.color.set(FOUR[i % 4]!);
            });
          },
        };
      },
      disco: () => {
        const group = this.at(0.5, 1.86, 0.35);
        const ball = new Group();
        this.bake(ball, (k) => {
          k.ball(0.2, 0, 0, 0, '#aab4e6');
          for (let r = 0; r < 5; r++)
            for (let i = 0; i < 12; i++) {
              const [a, b] = [(i / 12) * Math.PI * 2 + r * 0.26, ((r - 2) / 5) * 2.6];
              k.box(0.055, 0.055, 0.02, Math.sin(a) * Math.cos(b) * 0.205, Math.sin(b) * 0.205, Math.cos(a) * Math.cos(b) * 0.205, (i + r) % 3 === 0 ? PAPER : (i + r) % 3 === 1 ? '#dfe4f7' : '#8f9bf0', { ry: a, r: 0 });
            }
        });
        this.bake(group, (k) => k.box(0.012, 0.32, 0.012, 0, 0.34, 0, INK, { r: 0 }));
        group.add(ball);
        // Spots that wander over the back wall
        const spots = [0, 1, 2, 3, 4, 5, 6, 7].map((i) => {
          const m = new MeshBasicMaterial({ color: FOUR[i % 4], transparent: true, opacity: 0.55, toneMapped: false });
          const mesh = new Mesh(new BoxGeometry(0.22, 0.16, 0.01), m);
          group.add(mesh);
          return mesh;
        });
        return {
          group,
          tick: (t) => {
            ball.rotation.y = t * 0.9;
            spots.forEach((s, i) => s.position.set(-0.5 + (((t * 0.45 + i * 1.05) % 8.4) - 4.2), -0.4 - (i % 3) * 0.42, -0.35 - HALF_D + 0.1));
          },
        };
      },
      trophy: () => {
        const group = this.at(-2.62, -0.5, 1.85);
        const GOLD = '#ffc93c';
        this.bake(group, (k) => k.box(0.42, 0.95, 0.42, 0, 0.48, 0, '#8fa0e8', { r: 0.03 }).box(0.3, 0.12, 0.26, 0, 1.01, 0, INK, { r: 0 }).cyl(0.05, 0.09, 0.12, 0, 1.12, 0, GOLD).cyl(0.19, 0.08, 0.26, 0, 1.3, 0, GOLD, { seg: 18 }).ring(0.09, 0.022, -0.2, 1.32, 0, '#d99a12').ring(0.09, 0.022, 0.2, 1.32, 0, '#d99a12'));
        return { group };
      },
    };
  }
}
