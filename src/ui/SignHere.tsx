import { type PointerEvent, useRef, useState } from 'react';
import { sound } from '../audio/sound';
import { Key } from './bits';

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

/** A line to sign on, with a finger or by typing the name. */
export function SignHere({ signed, stamp, onSign, onLater }: { signed: boolean; stamp: string; onSign: (signature: string) => void; onLater: () => void }) {
  const [strokes, setStrokes] = useState<Point[][]>([]);
  const [typed, setTyped] = useState('');
  const drawing = useRef(false);
  const path = ink(strokes);
  const ready = path.length > 40 || typed.trim().length > 1;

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

  return (
    <>
      <div className="sign-here">
        <svg viewBox={`0 0 ${W} ${H}`} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} role="img" aria-label="Signature field. You can also type your name below.">
          <path d={path} />
        </svg>
        {!path && typed.trim() && <span className="signed-text">{typed}</span>}
        {!path && !typed && <span className="hint">Sign here with your finger</span>}
        {signed && <div className="stamp p4 pop">{stamp}</div>}
      </div>
      {!signed && (
        <>
          <div className="row">
            <input aria-label="Or type your name" placeholder="Or type your name" value={typed} maxLength={24} onChange={(e) => (setTyped(e.target.value), setStrokes([]))} />
            {path && <Key onClick={() => (sound.key(), setStrokes([]))}>Clear</Key>}
          </div>
          <Key look="go" wide disabled={!ready} onClick={() => onSign(path.length > 40 ? path : `text:${typed.trim()}`)}>
            Sign it
          </Key>
          <Key wide onClick={onLater}>
            Sleep on it
          </Key>
        </>
      )}
    </>
  );
}
