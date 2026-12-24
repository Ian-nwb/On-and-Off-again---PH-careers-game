import {
  BoxGeometry,
  BufferAttribute,
  type BufferGeometry,
  CapsuleGeometry,
  Color,
  CylinderGeometry,
  Euler,
  Matrix4,
  Mesh,
  MeshLambertMaterial,
  Quaternion,
  SphereGeometry,
  TorusGeometry,
  Vector3,
} from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

export interface Glow {
  value: Color;
}

/**
 * Lambert plus a "lights are on in this room" term. Every floor owns one Glow,
 * so switching a floor off is a single uniform.
 */
export function roomMaterial(glow: Glow, options: { transparent?: boolean } = {}): MeshLambertMaterial {
  const material = new MeshLambertMaterial({ vertexColors: true, ...options });
  addGlow(material, glow);
  return material;
}

export function addGlow(material: MeshLambertMaterial, glow: Glow) {
  material.onBeforeCompile = (shader) => {
    shader.uniforms.uGlow = glow;
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', '#include <common>\nuniform vec3 uGlow;')
      .replace('#include <opaque_fragment>', 'outgoingLight += diffuseColor.rgb * uGlow;\n#include <opaque_fragment>');
  };
}

interface Turn {
  rx?: number;
  ry?: number;
  rz?: number;
}

const m = new Matrix4();
const q = new Quaternion();
const e = new Euler();
const one = new Vector3(1, 1, 1);

/** Collects small coloured shapes and bakes them into one mesh (one draw call). */
export class Kit {
  private parts: BufferGeometry[] = [];
  /** Offset applied to everything added after it is set. */
  origin = new Vector3();
  turn = 0;

  at(x: number, y: number, z: number, turn = 0): this {
    this.origin.set(x, y, z);
    this.turn = turn;
    return this;
  }

  add(geometry: BufferGeometry, color: string, x: number, y: number, z: number, t: Turn = {}, scale: Vector3 = one): this {
    const g = geometry.index ? geometry.toNonIndexed() : geometry;
    g.deleteAttribute('uv');
    m.compose(new Vector3(x, y, z), q.setFromEuler(e.set(t.rx ?? 0, t.ry ?? 0, t.rz ?? 0)), scale);
    g.applyMatrix4(m);
    if (this.turn) g.applyMatrix4(m.makeRotationY(this.turn));
    g.translate(this.origin.x, this.origin.y, this.origin.z);
    const c = new Color(color);
    const count = g.getAttribute('position').count;
    const colors = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) colors.set([c.r, c.g, c.b], i * 3);
    g.setAttribute('color', new BufferAttribute(colors, 3));
    this.parts.push(g);
    return this;
  }

  /** Rounded box, positioned by its centre. */
  box(w: number, h: number, d: number, x: number, y: number, z: number, color: string, t: Turn & { r?: number } = {}): this {
    // Bevels only where they catch light; small props stay twelve triangles.
    const big = Math.max(w, h, d) > 0.4 && Math.min(w, h, d) > 0.045;
    const r = Math.min(t.r ?? 0.05, w / 2.01, h / 2.01, d / 2.01);
    const g = big && r > 0.012 ? new RoundedBoxGeometry(w, h, d, 1, r) : new BoxGeometry(w, h, d);
    return this.add(g, color, x, y, z, t);
  }

  cyl(top: number, bottom: number, h: number, x: number, y: number, z: number, color: string, t: Turn & { seg?: number } = {}): this {
    return this.add(new CylinderGeometry(top, bottom, h, t.seg ?? 12), color, x, y, z, t);
  }

  ball(r: number, x: number, y: number, z: number, color: string, sx = 1, sy = 1, sz = 1): this {
    const seg = r < 0.07 ? 8 : r < 0.24 ? 12 : 18;
    return this.add(new SphereGeometry(r, seg, Math.round(seg * 0.7)), color, x, y, z, {}, new Vector3(sx, sy, sz));
  }

  /** Ring or arc (radians) standing in the XY plane. */
  ring(r: number, tube: number, x: number, y: number, z: number, color: string, t: Turn & { arc?: number } = {}): this {
    return this.add(new TorusGeometry(r, tube, 6, 22, t.arc ?? Math.PI * 2), color, x, y, z, t);
  }

  pill(r: number, h: number, x: number, y: number, z: number, color: string, t: Turn = {}): this {
    return this.add(new CapsuleGeometry(r, h, 3, 10), color, x, y, z, t);
  }

  bake(material: MeshLambertMaterial, shadows = true): Mesh {
    const geometry = mergeGeometries(this.parts, false)!;
    this.parts.forEach((p) => p.dispose());
    this.parts = [];
    geometry.computeBoundingSphere();
    const mesh = new Mesh(geometry, material);
    mesh.castShadow = shadows;
    mesh.receiveShadow = shadows;
    return mesh;
  }
}
