import gsap from 'gsap';
import { Color, Group, Mesh, MeshBasicMaterial, MeshLambertMaterial } from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { label } from './building';
import { INK, PAPER, RED } from './palette';

const TILT = 0.2;

/** The big rocker switch on the title screen, fixed in front of the camera. */
export class PowerSwitch {
  readonly group = new Group();
  private readonly rocker = new Group();
  private readonly lens: MeshLambertMaterial;
  private readonly lit = { value: 1 };
  private readonly on = new Color('#ff3d5e');
  private readonly off = new Color('#5a1730');

  constructor() {
    const frame = new Mesh(new RoundedBoxGeometry(2.5, 1.5, 0.5, 4, 0.2), new MeshLambertMaterial({ color: INK }));
    const well = new Mesh(new RoundedBoxGeometry(2.2, 1.2, 0.3, 3, 0.12), new MeshLambertMaterial({ color: '#0d0f24' }));
    well.position.z = 0.16;
    this.lens = new MeshLambertMaterial({ color: RED, emissive: RED, emissiveIntensity: 0.9 });
    const key = new Mesh(new RoundedBoxGeometry(2.04, 1.04, 0.52, 4, 0.12), this.lens);
    const one = label('I', 0.5, 0.62, { fg: PAPER, size: 0.95 });
    const zero = label('O', 0.7, 0.62, { fg: PAPER, size: 0.95 });
    one.position.set(-0.52, 0, 0.268);
    zero.position.set(0.52, 0, 0.268);
    this.rocker.add(key, one, zero);
    this.rocker.position.z = 0.3;
    this.rocker.rotation.y = TILT;
    this.group.add(frame, well, this.rocker);
    // In camera space: low centre, close enough to feel physical.
    this.group.position.set(0, -2.02, -13);
    this.group.rotation.x = -0.34;
    this.fit(1);
    this.group.traverse((o) => {
      if (o instanceof Mesh && o.material instanceof MeshBasicMaterial) o.renderOrder = 6;
    });
  }

  set(on: boolean) {
    gsap.to(this.rocker.rotation, { y: on ? TILT : -TILT, duration: 0.09, ease: 'power4.in' });
    gsap.to(this.lit, { value: on ? 1 : 0, duration: on ? 0.25 : 0.08 });
    gsap.fromTo(this.group.position, { z: -13.35 }, { z: -13, duration: 0.5, ease: 'elastic.out(1, 0.4)' });
  }

  drop() {
    return gsap.to(this.group.position, { y: -5.4, duration: 0.7, ease: 'back.in(1.6)' });
  }

  /** Smaller and higher up when a part of the screen belongs to the phone. */
  fit(free: number) {
    this.group.position.y = -2.02 * free;
    this.group.scale.setScalar(0.62 * free);
  }

  update(t: number) {
    const k = this.lit.value;
    this.lens.color.copy(this.off).lerp(this.on, k);
    this.lens.emissive.copy(this.lens.color);
    this.lens.emissiveIntensity = 0.15 + k * (0.7 + Math.sin(t * 4) * 0.08);
  }
}
