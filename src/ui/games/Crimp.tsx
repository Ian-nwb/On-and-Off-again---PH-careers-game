import gsap from 'gsap';
import { useEffect, useRef, useState } from 'react';
import { sound } from '../../audio/sound';
import { haptic } from '../../game/store';
import { Key } from '../bits';
import { type Miss, Result } from './Result';

const WIRES = [
  { name: 'White and orange', color: '#ff8a1f', striped: true },
  { name: 'Orange', color: '#ff8a1f', striped: false },
  { name: 'White and green', color: '#2fb36b', striped: true },
  { name: 'Blue', color: '#2f6bff', striped: false },
  { name: 'White and blue', color: '#2f6bff', striped: true },
  { name: 'Green', color: '#2fb36b', striped: false },
  { name: 'White and brown', color: '#94613f', striped: true },
  { name: 'Brown', color: '#94613f', striped: false },
];
const PLUGS = 3;
const W = 340;
const H = 420;
const loose = (i: number) => 26 + i * 41;
const lane = (i: number) => 86 + i * 24;
const LOOSE_TOP = 262;
const LANE_TOP = 92;
const JACKET = { x: W / 2, y: H - 22 };

const shape = (x: number, top: number) => `M ${JACKET.x + (x - JACKET.x) * 0.16} ${JACKET.y} C ${JACKET.x + (x - JACKET.x) * 0.4} ${JACKET.y - 46}, ${x} ${Math.max(top + 90, JACKET.y - 96)}, ${x} ${Math.max(top + 40, 0)} L ${x} ${top}`;

const shuffled = () => {
  let list = [0, 1, 2, 3, 4, 5, 6, 7];
  do list = list.map((x) => [Math.random(), x] as const).sort((a, b) => a[0] - b[0]).map(([, x]) => x);
  while (list.every((x, i) => x === i));
  return list;
};

export function Crimp() {
  const [run, setRun] = useState(0);
  return <Bench key={run} onAgain={() => setRun(run + 1)} />;
}

function Bench({ onAgain }: { onAgain: () => void }) {
  const [plug, setPlug] = useState(0);
  const [points, setPoints] = useState(0);
  const [misses, setMisses] = useState(0);
  if (plug === PLUGS)
    return <Result id="crimp" points={points} missed={misses ? ORDER : []} onAgain={onAgain} line="Three cables that work. Label them." />;
  return <One key={plug} n={plug} points={points} onDone={(plus, wrong) => (setPoints(points + plus), setMisses(misses + wrong), setPlug(plug + 1))} />;
}
const ORDER: Miss[] = [{ title: 'T568B, from left to right with the clip at the back', why: 'White and orange, orange, white and green, blue, white and blue, green, white and brown, brown. Blue sits in the middle, and green is split around it.' }];

function One({ n, points, onDone }: { n: number; points: number; onDone: (plus: number, wrong: number) => void }) {
  const [order] = useState(shuffled);
  const [placed, setPlaced] = useState(0);
  const [wrong, setWrong] = useState(0);
  const [note, setNote] = useState('');
  const [done, setDone] = useState<number | null>(null);
  const [lit, setLit] = useState(0);
  const root = useRef<SVGSVGElement>(null);
  const since = useRef(0);

  const at = (w: number) => order.indexOf(w);
  const tap = (w: number) => {
    if (done !== null || w < placed) return;
    if (!since.current) since.current = performance.now();
    const g = root.current?.querySelector(`[data-wire="${w}"]`);
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (w !== placed) {
      setWrong(wrong + 1);
      setNote(placed === 0 ? 'Start with white and orange, on the left.' : `Not yet. After ${WIRES[placed - 1]!.name.toLowerCase()} comes another one.`);
      sound.bad();
      haptic([40, 50, 40]);
      if (g && !calm) gsap.fromTo(g, { x: -5 }, { x: 0, duration: 0.4, ease: 'elastic.out(1.6, 0.2)' });
      return;
    }
    setNote('');
    setPlaced(placed + 1);
    sound.note(placed);
    haptic(12);
    const v = { x: loose(at(w)), top: LOOSE_TOP };
    const paint = () => g?.querySelectorAll('path').forEach((p) => p.setAttribute('d', shape(v.x, v.top)));
    if (calm) {
      Object.assign(v, { x: lane(w), top: LANE_TOP });
      paint();
    } else gsap.timeline({ onUpdate: paint }).to(v, { x: lane(w), top: LANE_TOP + 70, duration: 0.16, ease: 'power2.inOut' }).to(v, { top: LANE_TOP, duration: 0.12, ease: 'power3.in' });
  };
  const crimp = () => {
    const seconds = (performance.now() - since.current) / 1000;
    sound.stamp();
    haptic([30, 30, 70]);
    setDone(Math.max(50, Math.round(500 - seconds * 12 - wrong * 40)));
    if (root.current && !matchMedia('(prefers-reduced-motion: reduce)').matches) gsap.fromTo(root.current, { scale: 1.06 }, { scale: 1, duration: 0.5, ease: 'elastic.out(1.2, 0.35)' });
  };
  // The cable tester walks through the eight wires.
  useEffect(() => {
    if (done === null || lit === 8) return;
    const t = setTimeout(() => {
      setLit(lit + 1);
      sound.note(lit + 2);
    }, 90);
    return () => clearTimeout(t);
  }, [done, lit]);

  return (
    <div className="crimp">
      <p className="sprint-top">
        <b className="mono">{points.toLocaleString('en-US')}</b>
        <span>
          Plug {n + 1} of {PLUGS}
        </span>
      </p>
      <svg ref={root} viewBox={`0 0 ${W} ${H}`} role="group" aria-label="Network plug">
        <rect x={58} y={40} width={224} height={168} rx={14} fill="#dbe7ff" opacity={0.95} />
        <rect x={58} y={40} width={224} height={42} rx={14} fill="#c3d6ff" />
        {WIRES.map((_, i) => (
          <g key={i}>
            <rect x={lane(i) - 9} y={84} width={18} height={116} rx={4} fill="#ffffff" opacity={0.75} />
            <rect x={lane(i) - 6} y={48} width={12} height={40} rx={3} fill={done !== null && lit > i ? '#59e39a' : '#ffc93c'} />
          </g>
        ))}
        {order.map((w, i) => {
          const wire = WIRES[w]!;
          const d = w < placed ? shape(lane(w), LANE_TOP) : shape(loose(i), LOOSE_TOP);
          return (
            <g key={w} data-wire={w} className={w < placed ? 'in' : ''} role="button" aria-label={wire.name} onPointerDown={() => tap(w)}>
              <path d={d} stroke="#1b1e3c" strokeWidth={15} />
              <path d={d} stroke={wire.striped ? '#ffffff' : wire.color} strokeWidth={11} />
              {wire.striped && <path d={d} stroke={wire.color} strokeWidth={11} strokeDasharray="9 11" strokeLinecap="butt" />}
              {w >= placed && <rect x={loose(i) - 20} y={LOOSE_TOP - 14} width={40} height={130} fill="transparent" />}
            </g>
          );
        })}
        <path d={`M ${JACKET.x - 44} ${H + 4} L ${JACKET.x - 36} ${JACKET.y - 16} L ${JACKET.x + 36} ${JACKET.y - 16} L ${JACKET.x + 44} ${H + 4} Z`} fill="#4a55a8" />
        {done !== null && <rect x={48} y={150} width={244} height={34} rx={8} fill="#8b96c4" />}
      </svg>
      {n === 0 && done === null && (
        <p className="crimp-guide">
          {WIRES.map((w, i) => (
            <span key={w.name} className={i < placed ? 'in' : i === placed ? 'now' : ''}>
              <i style={{ background: w.striped ? `repeating-linear-gradient(90deg, #fff 0 5px, ${w.color} 5px 10px)` : w.color }} />
            </span>
          ))}
          <b>{WIRES[Math.min(placed, 7)]!.name}</b>
        </p>
      )}
      {n > 0 && done === null && <p className="crimp-note">{note || (placed === 0 ? 'No help this time. Left to right.' : ' ')}</p>}
      {n === 0 && note && <p className="crimp-note">{note}</p>}
      {done === null ? (
        <Key look="go" wide disabled={placed < 8} onClick={crimp}>
          Crimp
        </Key>
      ) : (
        <Key look="go" wide disabled={lit < 8} onClick={() => (sound.key(), onDone(done, wrong))}>
          {lit < 8 ? 'Testing' : `All eight. +${done}`}
        </Key>
      )}
    </div>
  );
}
