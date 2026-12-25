import gsap from 'gsap';
import { DrawSVGPlugin } from 'gsap/DrawSVGPlugin';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { CAREERS } from '../src/careers/meta';
import { stops } from './content';
import { release } from './release';
import type { House, StopId } from './scene';
import { ding, click } from './sound';
import { openStand } from './stand';

gsap.registerPlugin(ScrollTrigger, DrawSVGPlugin);
const $ = <T extends Element = HTMLElement>(s: string) => document.querySelector<T>(s)!;
const root = document.documentElement;
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const wide = matchMedia('(min-width: 900px)');
const clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const smooth = (a: number, b: number, x: number) => {
  const k = clamp((x - a) / (b - a));
  return k * k * (3 - 2 * k);
};

/* ----------------------------------------------------- where is the elevator */

interface Halt {
  el: HTMLElement;
  /** Scroll position at which you have arrived. */
  y: number;
  level: number;
  stop: StopId | 'roof' | 'street' | 'deep';
}
let halts: Halt[] = [];
let house: House | null = null;
let ROOF = 11.12;
let CELLAR = -1.315;
let levelOf: (id: StopId) => number = () => 0;

/** Where the pictures of the page and the floors of the house meet. */
function measure() {
  const y = (el: HTMLElement) => el.getBoundingClientRect().top + scrollY;
  halts = [
    { el: $('#top'), y: 0, level: ROOF, stop: 'roof' },
    ...[...document.querySelectorAll<HTMLElement>('.stop')].map((el): Halt => {
      const id = el.dataset.stop as StopId | 'street';
      return { el, y: y(el), level: id === 'street' ? -0.45 : levelOf(id), stop: id };
    }),
    { el: $('#get'), y: y($('#get')) - innerHeight * 0.1, level: CELLAR - 1.5, stop: 'deep' },
  ];
}
function levelAt(s: number): number {
  const i = halts.findIndex((h) => h.y > s);
  if (i <= 0) return i === 0 ? ROOF : halts.at(-1)!.level;
  const [a, b] = [halts[i - 1]!, halts[i]!];
  const t = (s - a.y) / (b.y - a.y);
  // It stops at every floor for a moment, like a real one.
  return a.level + (b.level - a.level) * (wide.matches ? smooth(0.12, 0.88, t) : smooth(0.2, 0.96, t));
}

/* ------------------------------------------------------------- the light */

const state = { level: ROOF, day: 0, trip: false, lit: false };
const hint = $('#hint');
const power = $<HTMLButtonElement>('#power');
let show: gsap.core.Timeline | null = null;

const lamp = (id: StopId, on: boolean, late = 0) => {
  if (!house) return;
  const l = house.lit[id];
  gsap.killTweensOf(l);
  gsap.to(l, { power: on ? 1 : 0, duration: on ? 0.42 : 0.1, delay: late, ease: on ? 'steps(3)' : 'none' });
  if (on && !calm)
    gsap.delayedCall(late + 0.1, () => {
      for (const c of house!.crowd(id)) {
        c.setFace(4);
        gsap.delayedCall(Math.random() * 0.2, () => c.hop());
        gsap.delayedCall(1.6, () => c.setFace(3));
      }
    });
};
const trip = (on: boolean) => {
  state.trip = on;
  root.classList.toggle('trip', on);
};
/** Off is quick. On goes floor by floor, and if you did it yourself, you get to see all of them. */
function light(on: boolean, tour = false) {
  if (state.lit === on) return;
  state.lit = on;
  root.classList.toggle('lit', on);
  power.setAttribute('aria-checked', String(on));
  hint.textContent = on ? 'Good. The elevator goes down.' : 'And now the other half.';
  show?.kill();
  trip(false);
  const ids = stops.map((s) => s.id as StopId);
  if (!on) {
    ids.forEach((id) => lamp(id, false));
    gsap.to(state, { day: 0, duration: 0.25, overwrite: 'auto' });
    return;
  }
  gsap.fromTo('h1 .on', { opacity: 0.2 }, { opacity: 1, duration: 0.5, ease: 'steps(4)' });
  if (!tour || calm || !house) {
    ids.forEach((id, i) => lamp(id, true, calm ? 0 : i * 0.09));
    gsap.to(state, { day: 1, duration: calm ? 0 : 1.2, ease: 'power2.inOut', overwrite: 'auto' });
    return;
  }
  // Down in the dark, and up again with the light.
  const dark = new Set(ids);
  trip(true);
  show = gsap
    .timeline({ onComplete: () => trip(false) })
    .to(state, { level: -0.2, duration: 0.95, ease: 'power3.in' })
    .add(() => lamp('support', true))
    .to(state, {
      level: ROOF,
      duration: 3.1,
      ease: 'power1.inOut',
      onUpdate: () => {
        for (const id of [...dark]) if (levelOf(id) < state.level + 0.9) (dark.delete(id), lamp(id, true));
      },
    }, '+=0.05')
    .to(state, { day: 1, duration: 2.6, ease: 'power1.inOut' }, '<0.3');
}
/** Whoever just scrolls should not ride through the dark. */
function hurry() {
  if (!state.lit) return light(true);
  if (!state.trip) return;
  show?.kill();
  trip(false);
  for (const s of stops) if (house && house.lit[s.id as StopId].power < 1) lamp(s.id as StopId, true);
  gsap.to(state, { day: 1, duration: 0.6 });
}
power.addEventListener('click', () => {
  click();
  light(!state.lit, scrollY < 60);
});

/* ------------------------------------------------- the dial above the door */

const needle = $('.needle');
const dots = [...stops.map((s) => s.floor).reverse(), 'R'];
$('.ticks').innerHTML = dots
  .map((_, i) => {
    const a = Math.PI - ((i + 0.7) / (dots.length + 0.4)) * Math.PI;
    return `<circle cx="${(60 + Math.cos(a) * 47).toFixed(1)}" cy="${(60 - Math.sin(a) * 47).toFixed(1)}" r="2.6"/>`;
  })
  .join('');
const lights = [...document.querySelectorAll('.ticks circle')];
let shown = '';
function dial(level: number) {
  // Position in the row: the basement is 0, the roof the last one.
  const pos = level < 0 ? 1 + level / -CELLAR : level > 10 ? 11 + clamp((level - 10) / (ROOF - 10)) : 1 + level;
  const k = (clamp(pos, 0, dots.length - 1) + 0.7) / (dots.length + 0.4);
  needle.setAttribute('transform', `rotate(${(-90 + k * 180).toFixed(1)} 60 60)`);
  const i = clamp(Math.round(pos), 0, dots.length - 1);
  if (shown === dots[i]) return;
  shown = dots[i]!;
  $('#now').textContent = shown;
  lights.forEach((l, n) => l.classList.toggle('at', n === i));
  const stop = stops.find((s) => s.floor === shown);
  $('#dial').setAttribute('aria-label', `${stop ? `Floor ${stop.floor}, ${stop.name}` : 'The roof'}. Choose another floor`);
  for (const a of document.querySelectorAll('.panel a')) a.toggleAttribute('aria-current', a.getAttribute('href') === `#floor-${shown.toLowerCase()}`);
}

/* ------------------------------------------------------- long ways: doors */

const doors = $('#doors');
const [left, right] = doors.querySelectorAll('div');
let moving = false;
function ride(to: HTMLElement, sign: string) {
  const go = () => {
    const h = halts.find((x) => x.el === to);
    scrollTo({ top: to.id === 'get' ? to.getBoundingClientRect().top + scrollY - innerHeight * 0.12 : (h?.y ?? 0), behavior: 'instant' });
    if (h) state.level = h.level;
    if (h && h.stop !== 'roof') hurry();
    history.replaceState(null, '', to.id === 'top' ? location.pathname : `#${to.id}`);
    to.querySelector<HTMLElement>('h2, h1')?.setAttribute('tabindex', '-1');
    to.querySelector<HTMLElement>('h2, h1')?.focus({ preventScroll: true });
  };
  if (calm || moving) return go();
  moving = true;
  $('.doors b').textContent = sign;
  gsap
    .timeline({ onComplete: () => void (moving = false) })
    .set(doors, { visibility: 'visible' })
    .fromTo('.doors b', { opacity: 0, scale: 0.6 }, { opacity: 1, scale: 1, duration: 0.3, ease: 'back.out(2)' }, 0.26)
    .to([left!, right!], { x: 0, xPercent: 0, duration: 0.42, ease: 'power3.in' }, 0)
    .add(() => (go(), ding()), 0.62)
    .to('.doors b', { opacity: 0, duration: 0.16 }, 1.0)
    .to(left!, { xPercent: -101, duration: 0.62, ease: 'power3.inOut' }, 1.02)
    .to(right!, { xPercent: 101, duration: 0.62, ease: 'power3.inOut' }, 1.02)
    .set(doors, { visibility: 'hidden' });
}
gsap.set(left!, { x: 0, xPercent: -101 });
gsap.set(right!, { x: 0, xPercent: 101 });

const panel = $<HTMLDialogElement>('#panel');
$('#dial').addEventListener('click', () => (click(), panel.showModal()));
document.addEventListener('click', (e) => {
  const a = (e.target as Element).closest<HTMLAnchorElement>('a[href^="#"]');
  if (a) {
    const to = document.getElementById(a.getAttribute('href')!.slice(1));
    if (!to) return;
    e.preventDefault();
    if (panel.open) panel.close();
    ride(to, a.querySelector('i')?.textContent ?? (to.id === 'top' ? 'R' : 'B'));
  } else if (e.target instanceof HTMLDialogElement) e.target.close();
});
$('#last').addEventListener('click', () => {
  click();
  ride($('#top'), 'R');
  gsap.delayedCall(calm ? 0 : 1.9, () => light(false));
});
const cinema = $<HTMLDialogElement>('#cinema');
$('#film').addEventListener('click', () => {
  cinema.showModal();
  void cinema.querySelector('video')!.play().catch(() => undefined);
});
cinema.addEventListener('close', () => cinema.querySelector('video')!.pause());

/* ----------------------------------------------------------- what they say */

const bubble = $('#bubble');
const words = bubble.querySelector('p')!;
let talking: string | null = null;
function speak(stop: Halt['stop'] | null) {
  if (talking === stop) return;
  talking = stop;
  const s = stops.find((x) => x.id === stop);
  const text = s?.says ?? (stop === 'roof' ? 'Good morning! Going down?' : stop === 'street' ? 'Ground floor. Jeepneys, dinner, home.' : '');
  if (!text || !house) return void gsap.set(bubble, { visibility: 'hidden' });
  words.textContent = text;
  gsap.set(bubble, { visibility: 'visible' });
  if (!calm) gsap.fromTo(words, { scale: 0.3, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.42, ease: 'back.out(2)', overwrite: true });
  const who = s ? house.mentor(s.id as StopId) : house.who('lift');
  who?.setFace(3);
  house.say(who, 0.6 + text.length * 0.035);
}
const speaker = (stop: Halt['stop']) => (stop === 'roof' || stop === 'street' ? 'lift' : stop === 'support' ? 'cellar:mags' : stop === 'deep' ? '' : MENTORS[stop]!);
let MENTORS: Partial<Record<StopId, string>> = {};
function place(stop: Halt['stop']) {
  const at = house!.headOf(speaker(stop));
  if (!at) return;
  const [w, h] = [bubble.offsetWidth, bubble.offsetHeight];
  const x = clamp(at.x - w * 0.72, 8, (wide.matches ? innerWidth * 0.52 : innerWidth) - w - 8);
  const tail = clamp((at.x - x) / w, 0.1, 0.9);
  words.style.setProperty('--tail', `${(tail * 100).toFixed(1)}%`);
  bubble.style.transform = `translate(${x.toFixed(1)}px, ${Math.max(wide.matches ? 20 : 66, at.y - h - 6).toFixed(1)}px)`;
}

/* -------------------------------------------------------------- the picture */

/** The camera looks through the window of the page, wherever that is on this screen. */
function aim(s: number) {
  if (!house) return;
  const { LEVEL_Y } = house;
  const H = house.canvas.clientHeight;
  const deep = smooth(0.4, CELLAR, state.level);
  const el = 0.11 - deep * 0.05;
  const sway = calm ? 0 : Math.sin(clock * 0.22) * 0.025;
  if (wide.matches) return house.shot({ x: -0.75, y: LEVEL_Y + 1.16, z: 0, az: -0.45 + sway + mouse * 0.07, el, h: 8.6, w: 12.8, cy: 0.5, ch: 0.8 });
  const win = innerHeight * 0.47;
  const top = 62;
  const units = 10.9;
  const px = innerWidth / units;
  // On the roof there is only the part below the text.
  const free = $('.intro').getBoundingClientRect().bottom + scrollY + 14;
  const roof = { cy: (free + innerHeight) / 2 / H, y: LEVEL_Y + 2.9 - (innerHeight - free) / 2 / px };
  const k = smooth(0.1, 0.9, s / (halts[1]?.y || 1));
  const cy = (top + win) / 2 / H;
  house.shot({ x: -0.95, y: roof.y + (LEVEL_Y + 1.16 - roof.y) * k, z: 0, az: -0.45 + sway, el, h: 3.4, w: units, cy: roof.cy + (cy - roof.cy) * k, ch: (win - top) / H });
}

let clock = 0;
let mouse = 0;
let slow = 16;
let ratio = 1;
let sky = '';
let quiet = 0;
let last = -1;
function tick(_: number, ms: number) {
  if (!house || document.hidden) return;
  const dt = Math.min(0.06, ms / 1000);
  const s = scrollY;
  if (!state.trip) {
    const to = levelAt(s);
    const far = Math.abs(to - state.level);
    state.level = calm || far < 0.0005 ? to : state.level + (to - state.level) * (1 - Math.exp(-dt * 9));
  }
  // Far below there is nothing to see any more.
  if ($('#get').getBoundingClientRect().top < -40) return;
  // Phones that sweat rest between two scrolls.
  const still = last === s && !state.trip && Math.abs(levelAt(s) - state.level) < 0.002;
  last = s;
  if (still && slow > 34 && quiet++ % 3) return;
  clock += dt;
  adapt(ms);
  dial(state.level);
  aim(s);
  const p = clamp((ROOF - state.level) / (ROOF - CELLAR));
  house.level = state.level;
  house.minutes = 468 + p * 628;
  house.day = state.day;
  const look = house.draw(clock);
  if (look.sky !== sky) {
    sky = look.sky;
    root.style.setProperty('--sky', sky);
    root.style.setProperty('--on-sky', look.dark ? '#ffffff' : '#1b1e3c');
    $('meta[name="theme-color"]').setAttribute('content', sky);
  }
  const here = halts.reduce((a, b) => (Math.abs(b.level - state.level) < Math.abs(a.level - state.level) ? b : a));
  speak(state.lit && !state.trip && state.day > 0.8 && Math.abs(here.level - state.level) < 0.2 && here.stop !== 'deep' ? here.stop : null);
  if (talking) place(here.stop);
}
/** First fewer pixels, then no shadows. */
function adapt(ms: number) {
  if (ms > 300) return;
  slow = slow * 0.95 + ms * 0.05;
  if (clock < 2.5 || Math.floor(clock * 60) % 45) return;
  if (slow > 27 && ratio > 1) (ratio = Math.max(1, ratio - 0.35)), fit(true);
  else if (slow > 42 && !house!.light) house!.save();
}

let size = '';
function fit(force = false) {
  if (!house) return;
  const { clientWidth: w, clientHeight: h } = house.canvas;
  // The address bar comes and goes, and that is no reason to begin again.
  const now = `${w} ${wide.matches ? h : Math.round(h / 160)}`;
  if (now === size && !force) return;
  size = now;
  house.resize(w, h, ratio, wide.matches ? w * 0.46 : 0);
  measure();
}

async function build() {
  const canvas = $<HTMLCanvasElement>('#house');
  try {
    const probe = document.createElement('canvas').getContext('webgl2');
    if (!probe) throw new Error('no WebGL');
    probe.getExtension('WEBGL_lose_context')?.loseContext();
    const [scene] = await Promise.all([import('./scene'), document.fonts.load('64px "Bagel Fat One"')]);
    ({ ROOF, CELLAR, levelOf } = scene);
    MENTORS = Object.fromEntries(CAREERS.map((c) => [c.id, c.mentor]));
    house = new scene.House(canvas);
  } catch {
    // Then the floors are pictures, and everything else stays the same.
    root.classList.add('flat', 'lit');
    for (const i of document.querySelectorAll<HTMLImageElement>('.still')) (i.src = i.dataset.src!), (i.hidden = false);
    for (const q of document.querySelectorAll<HTMLElement>('.quote')) q.hidden = false;
    return;
  }
  ratio = Math.min(devicePixelRatio || 1, wide.matches ? 2 : 1.75);
  fit(true);
  state.level = levelAt(scrollY);
  gsap.ticker.add(tick);
  root.classList.add('ready');
  if (scrollY > 80) hurry();
  addEventListener('scroll', () => scrollY > 80 && hurry(), { passive: true });
  if (wide.matches) addEventListener('pointermove', (e) => gsap.to({ v: mouse }, { v: (e.clientX / innerWidth) * 2 - 1, duration: 0.8, ease: 'power2.out', onUpdate() { mouse = this.targets()[0].v; } }), { passive: true });
  if (import.meta.env.DEV) Object.assign(window, { house, state, light, ride });
}

/* --------------------------------------------------------------- the paper */

function paper() {
  // The dial goes when the elevator has arrived, and later the bar at the top closes.
  for (const [trigger, start, name] of [['#get', 'top 45%', 'deep'], ['.below', 'top 80px', 'read']] as const)
    ScrollTrigger.create({ trigger, start, onEnter: () => root.classList.add(name), onLeaveBack: () => root.classList.remove(name) });
  if (calm) return;
  gsap.matchMedia().add({ big: '(min-width: 900px)', small: '(max-width: 899px)' }, ({ conditions }) => {
    for (const el of document.querySelectorAll<HTMLElement>('.phone')) {
      const from = conditions!.big ? { rotateY: -42, rotateX: 10, z: -160 } : { rotateX: -38, y: 46 };
      const slab = el.parentElement!;
      gsap.fromTo(el, { ...from, transformPerspective: 900, transformOrigin: conditions!.big ? '100% 50%' : '50% 0%' }, { rotateX: 0, rotateY: 0, y: 0, z: 0, ease: 'none', scrollTrigger: { trigger: slab, start: conditions!.big ? 'top 95%' : 'top 88%', end: conditions!.big ? 'top 38%' : 'top 52%', scrub: 0.5 } });
    }
  });
  const wires = gsap.timeline({ scrollTrigger: { trigger: '#get', start: 'top 88%', end: 'top 18%', scrub: 0.6 } });
  wires.fromTo('.wires path', { drawSVG: '0%' }, { drawSVG: '100%', stagger: 0.12, ease: 'none' }).fromTo('.pack img', { scale: 0.55, rotate: -14 }, { scale: 1, rotate: 0, duration: 0.4, ease: 'back.out(2.4)' }, '>-0.12');
}

openStand((sold, how) => {
  if (!house || !sold) return;
  const nanay = house.mentor('founder');
  nanay?.setFace(how >= 0.85 ? 4 : how > 0 ? 3 : 1);
  house.say(nanay, 1.4);
  if (!calm && how > 0) for (const c of house.crowd('founder')) gsap.delayedCall(Math.random() * 0.4, () => c.hop());
});
void release();
paper();
void build();
addEventListener('resize', () => (fit(), house || measure()));
addEventListener('load', () => (measure(), ScrollTrigger.refresh()));
new ResizeObserver(() => measure()).observe($('main'));
