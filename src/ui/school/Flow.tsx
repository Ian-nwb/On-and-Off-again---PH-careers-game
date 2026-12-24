import gsap from 'gsap';
import { useLayoutEffect, useRef, useState } from 'react';
import { sound } from '../../audio/sound';
import type { Scene } from '../../school/types';
import { Key } from '../bits';
import { Thing } from './Thing';

const W = 340;
const H = 236;
const X = (x: number) => 26 + (x / 100) * (W - 52);
const Y = (y: number) => 24 + (y / 100) * (H - 66);

/** Splits a label over two lines, because phones are narrow. */
function lines(label: string): string[] {
  if (label.length <= 12 || !label.includes(' ')) return [label];
  const words = label.split(' ');
  let best = 1;
  for (let i = 1; i < words.length; i++) {
    const [a, b] = [words.slice(0, i).join(' ').length, words.slice(i).join(' ').length];
    const [c, d] = [words.slice(0, best).join(' ').length, words.slice(best).join(' ').length];
    if (Math.max(a, b) < Math.max(c, d)) best = i;
  }
  return [words.slice(0, best).join(' '), words.slice(best).join(' ')];
}

/**
 * A diagram that tells its story one message at a time. Packets travel along the lines,
 * and the text under it says what just happened.
 */
export function Flow({ scene, onDone }: { scene: Scene; onDone: () => void }) {
  const [at, setAt] = useState(0);
  const [seen, setSeen] = useState(0);
  const root = useRef<SVGSVGElement>(null);
  const beat = scene.beats[at]!;
  const last = at === scene.beats.length - 1;
  const thingAt = (id: string) => scene.things.find((t) => t.id === id)!;
  const from = thingAt(beat.from);
  const to = thingAt(beat.to);
  // Flat scenes get a flat picture.
  const top = Math.min(...scene.things.map((t) => Y(t.y))) - 24;
  const bottom = Math.max(...scene.things.map((t) => Y(t.y) + (lines(t.label).length > 1 ? 52 : 40)));
  const tall = Math.max(bottom - top, 118);
  const width = Math.max(34, beat.label.length * 7.1 + 18);
  const clamp = (x: number) => Math.max(width / 2 + 3, Math.min(W - width / 2 - 3, x));

  useLayoutEffect(() => {
    const el = root.current;
    if (!el) return;
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const packet = el.querySelector('.packet');
    const start = { x: clamp(X(from.x)), y: Y(from.y) };
    const end = { x: clamp(X(to.x)), y: Y(to.y) };
    const still = beat.from === beat.to;
    const rest = still ? end : { x: clamp(start.x + (end.x - start.x) * 0.5), y: start.y + (end.y - start.y) * 0.5 };
    const above = still ? -36 : 0;
    if (calm) {
      gsap.set(packet, { x: rest.x, y: rest.y + above, scale: 1, opacity: 1 });
      return;
    }
    const scope = gsap.context(() => {
      const target = `[data-thing="${beat.to}"]`;
      const tl = gsap.timeline({ defaults: { ease: 'power2.inOut' } });
      if (still) {
        tl.fromTo(packet, { x: end.x, y: end.y, scale: 0, opacity: 0 }, { y: end.y - 36, scale: 1, opacity: 1, duration: 0.5, ease: 'back.out(2)' });
      } else {
        tl.fromTo(packet, { x: start.x, y: start.y, scale: 0, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.25, ease: 'back.out(2)' })
          .to(packet, { x: end.x, y: end.y, duration: 0.85 })
          // Comes back to the middle of the line, where it can be read next to both ends.
          .to(packet, { x: rest.x, y: rest.y, duration: 0.4, ease: 'power2.out' }, '+=0.1');
      }
      if (beat.mood === 'bad') tl.fromTo(target, { x: -4 }, { x: 0, duration: 0.6, ease: 'elastic.out(2, 0.2)' }, still ? 0.1 : 1.05);
      else tl.fromTo(target, { scale: 1 }, { scale: 1.16, duration: 0.16, yoyo: true, repeat: 1, transformOrigin: '50% 50%' }, still ? 0.1 : 1.0);
    }, el);
    return () => scope.revert();
    // Everything else follows from the beat.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [at, scene]);

  const step = (to: number) => {
    sound.whoosh();
    setAt(to);
    setSeen(Math.max(seen, to));
  };

  return (
    <div className="flow">
      <svg ref={root} viewBox={`0 ${(top + bottom) / 2 - tall / 2} ${W} ${tall}`} role="img" aria-label={`${from.label} to ${to.label}: ${beat.label}`}>
        {scene.links.map(([a, b]) => {
          const [p, q] = [thingAt(a), thingAt(b)];
          const live = (beat.from === a && beat.to === b) || (beat.from === b && beat.to === a);
          return <line key={`${a}${b}`} x1={X(p.x)} y1={Y(p.y)} x2={X(q.x)} y2={Y(q.y)} className={live ? `live ${beat.mood ?? ''}` : ''} />;
        })}
        {scene.things.map((t) => (
          <g key={t.id} transform={`translate(${X(t.x)} ${Y(t.y)})`} className={t.id === beat.from || t.id === beat.to ? 'on' : ''}>
            <g data-thing={t.id}>
              <g transform="translate(-20 -20)">
                <Thing id={t.thing} size={40} />
              </g>
            </g>
            {lines(t.label).map((l, i) => (
              <text key={l} y={33 + i * 12.5}>
                {l}
              </text>
            ))}
          </g>
        ))}
        <g className={`packet ${beat.mood ?? ''}`}>
          <rect x={-width / 2} y={-12} width={width} height={24} rx={8} />
          <text y={4.4}>{beat.label}</text>
        </g>
      </svg>
      <p className="flow-text" aria-live="polite">
        {beat.text}
      </p>
      <div className="flow-foot">
        <button type="button" className="round" aria-label="One step back" disabled={at === 0} onClick={() => step(at - 1)}>
          ‹
        </button>
        <ol className="pips" aria-label={`Step ${at + 1} of ${scene.beats.length}`}>
          {scene.beats.map((_, i) => (
            <li key={i} className={i === at ? 'now' : i <= seen ? 'seen' : ''} />
          ))}
        </ol>
        <Key look="go" onClick={() => (last ? (sound.key(), onDone()) : step(at + 1))}>
          {last ? 'Got it' : 'Next'}
        </Key>
      </div>
    </div>
  );
}
