'use client';

import gsap from 'gsap';
import { type PointerEvent, useLayoutEffect, useRef, useState } from 'react';
import { go, haptic, set, setProgress, startShift } from '../../game/store';
import { daysOf } from '../../game/content/shifts';
import { stage } from '../../game/stage';
import { sound } from '../../audio/sound';
import { Key, Wires } from '../bits';

const W = 320;
const H = 110;
type Point = [number, number];

/** Rounds the corners: every point is the control point between two midpoints. */
function ink(strokes: Point[][]): string {
  const r = (v: number) => Math.round(v * 10) / 10;
  return strokes
    .filter((s) => s.length > 0)
    .map((s) => {
      const [x, y] = s[0]!;
      if (s.length < 3) return `M${r(x)} ${r(y)}l0.1 0.1`;
      let d = `M${r(x)} ${r(y)}`;
      for (let i = 1; i < s.length - 1; i++) {
        const [cx, cy] = s[i]!;
        const [nx, ny] = s[i + 1]!;
        d += `Q${r(cx)} ${r(cy)} ${r((cx + nx) / 2)} ${r((cy + ny) / 2)}`;
      }
      return d;
    })
    .join('');
}

/** Friday is over and nobody fired you. Sign with your finger. */
export function Contract() {
  const [strokes, setStrokes] = useState<Point[][]>([]);
  const [typed, setTyped] = useState('');
  const [signed, setSigned] = useState(false);
  const drawing = useRef(false);
  const root = useRef<HTMLElement>(null);
  const path = ink(strokes);
  const ready = path.length > 40 || typed.trim().length > 1;

  useLayoutEffect(() => {
    if (!root.current || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const c = gsap.context(() => void gsap.from('.contract-paper', { yPercent: 60, rotate: 4, duration: 0.75, ease: 'power3.out' }), root);
    return () => c.revert();
  }, []);

  const at = (e: PointerEvent<SVGSVGElement>): Point => {
    const box = e.currentTarget.getBoundingClientRect();
    return [((e.clientX - box.left) / box.width) * W, ((e.clientY - box.top) / box.height) * H];
  };
  const down = (e: PointerEvent<SVGSVGElement>) => {
    if (signed) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    drawing.current = true;
    const p = at(e);
    setStrokes((s) => [...s, [p]]);
  };
  const move = (e: PointerEvent<SVGSVGElement>) => {
    if (!drawing.current) return;
    const p = at(e);
    setStrokes((s) => {
      const last = s.at(-1)!;
      const [x, y] = last.at(-1)!;
      if (Math.hypot(p[0] - x, p[1] - y) < 2.5 || s.reduce((n, k) => n + k.length, 0) > 260) return s;
      return [...s.slice(0, -1), [...last, p]];
    });
  };
  const up = () => (drawing.current = false);

  const sign = () => {
    const name = typed.trim();
    setProgress({ signature: path.length > 40 ? path : `text:${name}` });
    setSigned(true);
    sound.stamp();
    haptic([40, 60, 90]);
    set({ week: 2 });
    setTimeout(() => {
      sound.good();
      stage.world?.cheer();
      stage.world?.shake(0.08);
    }, 220);
  };
  const first = daysOf(2)[0]!;

  return (
    <main ref={root} className="contract">
      <div className="contract-paper">
        <Wires />
        <h1>Permanent contract</h1>
        <p>between Mostly Freight and the person in the basement.</p>
        <dl>
          <dt>Position</dt>
          <dd>Help desk. The trial week went better than the printer.</dd>
          <dt>Hours</dt>
          <dd>08:00 to 17:00. Fridays tend to run long.</dd>
          <dt>Duties</dt>
          <dd>The phone, the queue, and Gerald.</dd>
          <dt>Term</dt>
          <dd>Week after week, for as long as people have computers.</dd>
        </dl>
        <p className="by">
          <span>Nina Osei</span>
          <small>for the company</small>
        </p>
        <div className="sign-here">
          <svg viewBox={`0 0 ${W} ${H}`} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} role="img" aria-label="Signature field. You can also type your name below.">
            <path d={path} />
          </svg>
          {!path && typed.trim() && <span className="signed-text">{typed}</span>}
          {!path && !typed && <span className="hint">Sign here with your finger</span>}
          {signed && <div className="stamp p4 pop">Hired</div>}
        </div>
        {!signed ? (
          <>
            <div className="row">
              <input aria-label="Or type your name" placeholder="Or type your name" value={typed} maxLength={24} onChange={(e) => (setTyped(e.target.value), setStrokes([]))} />
              {path && <Key onClick={() => (sound.key(), setStrokes([]))}>Clear</Key>}
            </div>
            <Key look="go" wide disabled={!ready} onClick={sign}>
              Sign it
            </Key>
            <Key wide onClick={() => (sound.key(), go('home'))}>
              Sleep on it
            </Key>
          </>
        ) : (
          <>
            <p>
              Welcome to the building. From now on there is a new week whenever you finish the last one, a little busier each time. The complaints will sound familiar. The causes will not.
            </p>
            <Key look="go" wide onClick={() => startShift(first.shift, first.title, first.line)}>
              Start week 2
            </Key>
            <Key wide onClick={() => (sound.key(), go('home'))}>
              Time card
            </Key>
          </>
        )}
      </div>
    </main>
  );
}
