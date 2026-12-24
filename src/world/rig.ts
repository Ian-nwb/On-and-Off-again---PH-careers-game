import gsap from 'gsap';
import { PerspectiveCamera, Vector3 } from 'three';

export interface Shot {
  /** Point to look at. */
  x: number;
  y: number;
  z: number;
  /** Orbit angles in radians. */
  az: number;
  el: number;
  /** World height and width that must be visible inside the framed area. */
  h: number;
  w: number;
  /** Framed area of the screen: centre and height as fractions of the viewport. */
  cy: number;
  ch: number;
}

const FOV = 24;
const TAN = Math.tan((FOV * Math.PI) / 360);

/** Camera that frames a world-space box inside a part of the screen. */
export class Rig {
  readonly camera = new PerspectiveCamera(FOV, 1, 0.5, 400);
  readonly shot: Shot = { x: 0, y: 5, z: 0, az: -0.5, el: 0.16, h: 18, w: 11, cy: 0.42, ch: 0.8 };
  /** User drag, on top of the shot. */
  readonly drag = { az: 0, el: 0 };
  /** Slow walk to the side. */
  pan = 0;
  /** Impulse used for shakes. */
  readonly jolt = { x: 0, y: 0 };
  private width = 1;
  private height = 1;
  private right = 0;
  /** Behind the clock and behind the buttons of the phone, in pixels. */
  private top = 0;
  private bottom = 0;
  private tween: gsap.core.Tween | null = null;
  private readonly target = new Vector3();

  resize(width: number, height: number, right = 0) {
    this.width = width;
    this.height = height;
    this.right = right;
    this.camera.aspect = width / height;
    this.apply();
  }

  /** Shots are planned for the free part of the screen. What is behind the clock is only sky. */
  inset(top: number, bottom: number) {
    this.top = top;
    this.bottom = bottom;
  }

  /** How much of the height is free, from 0 to 1. */
  get free() {
    return Math.max(0.3, (this.height - this.top - this.bottom) / this.height);
  }

  to(shot: Partial<Shot>, seconds: number, ease = 'power3.inOut') {
    this.tween?.kill();
    gsap.to(this.drag, { az: 0, el: 0, duration: seconds, ease });
    if (seconds <= 0) {
      Object.assign(this.shot, shot);
      this.apply();
      return;
    }
    this.tween = gsap.to(this.shot, { ...shot, duration: seconds, ease });
  }

  shake(power = 0.25) {
    gsap.timeline().to(this.jolt, { x: power, y: -power * 0.6, duration: 0.04 }).to(this.jolt, { x: 0, y: 0, duration: 0.55, ease: 'elastic.out(1.2, 0.22)' });
  }

  apply() {
    const s = this.shot;
    const usable = this.width - this.right;
    const cy = this.top / this.height + s.cy * this.free;
    const distH = s.h / (s.ch * this.free) / (2 * TAN);
    const distW = (s.w * (this.height / usable)) / (2 * TAN);
    const dist = Math.max(distH, distW);
    const az = s.az + this.drag.az;
    const el = Math.max(-0.05, Math.min(1.2, s.el + this.drag.el));
    this.target.set(s.x + this.pan + this.jolt.x, s.y + this.jolt.y, s.z);
    this.camera.position.set(
      this.target.x + Math.sin(az) * Math.cos(el) * dist,
      this.target.y + Math.sin(el) * dist,
      this.target.z + Math.cos(az) * Math.cos(el) * dist,
    );
    this.camera.lookAt(this.target);
    // Shift the picture so the target sits in the free part of the screen.
    this.camera.setViewOffset(this.width, this.height, this.right / 2, (0.5 - cy) * this.height, this.width, this.height);
    this.camera.updateProjectionMatrix();
  }
}
