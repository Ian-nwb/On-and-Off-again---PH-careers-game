import { STICKERS, type Sticker as Info } from '../game/stickers';

const SHAPES: Record<Info['cut'], string> = {
  round: 'M50 4a46 46 0 1 1 0 92a46 46 0 1 1 0-92z',
  tag: 'M12 20h56l24 30-24 30H12a8 8 0 0 1-8-8V28a8 8 0 0 1 8-8z',
  burst: 'M50 3l10 12 15-6 4 16 16 3-3 16 12 10-12 10 3 16-16 3-4 16-15-6-10 12-10-12-15 6-4-16-16-3 3-16L-4 54l12-10-3-16 16-3 4-16 15 6z',
  pill: 'M28 24h44a26 26 0 0 1 0 52H28a26 26 0 0 1 0-52z',
  shield: 'M50 4c14 9 28 12 42 12v30c0 26-18 42-42 50C26 88 8 72 8 46V16c14 0 28-3 42-12z',
  square: 'M18 8h64a10 10 0 0 1 10 10v64a10 10 0 0 1-10 10H18a10 10 0 0 1-10-10V18A10 10 0 0 1 18 8z',
};
const DARK = new Set(['#1b1e3c', '#ea3355', '#2f6bff', '#94613f', '#7b5cff', '#2fb36b']);

/** Die-cut, with the white edge that every good sticker has. */
export function Sticker({ info, size = 72, blank }: { info: Info; size?: number; blank?: boolean }) {
  const len = info.mark.length;
  const font = info.cut === 'pill' ? (len > 3 ? 26 : 32) : len >= 5 ? 23 : len === 4 ? 27 : len === 3 ? 33 : 44;
  const x = info.cut === 'tag' ? 40 : 50;
  return (
    <svg width={size} height={size} viewBox="-8 -8 116 116" role="img" aria-label={info.name} className={blank ? 'sticker blank' : 'sticker'}>
      <path d={SHAPES[info.cut]} fill={blank ? '#d3daf1' : info.color} stroke="#ffffff" strokeWidth={9} strokeLinejoin="round" paintOrder="stroke" />
      {info.cut === 'tag' && <circle cx={79} cy={50} r={5} fill="#ffffff" />}
      <text x={x} y={info.cut === 'shield' ? 48 : 51} fontSize={font} textAnchor="middle" dominantBaseline="central" fill={blank ? '#ffffff' : DARK.has(info.color) ? '#ffffff' : '#1b1e3c'}>
        {blank ? '?' : info.mark}
      </text>
    </svg>
  );
}

/** Where each one ends up on the lid. Always the same place, a bit crooked. */
const PLACE = STICKERS.map((_, i) => {
  const r = (n: number) => {
    const x = Math.sin((i + 1) * n) * 43758.5453;
    return x - Math.floor(x);
  };
  const [col, row] = [i % 7, Math.floor(i / 7)];
  return { x: 9.5 + col * 13.5 + (r(12.9) - 0.5) * 4, y: 11 + row * 15.8 + (r(78.2) - 0.5) * 7, turn: (r(37.7) - 0.5) * 44, size: 16 + r(5.3) * 3.5 };
});

/** Your laptop, from the side that everybody else sees. */
export function Lid({ have, onPick }: { have: Record<string, number>; onPick?: (s: Info) => void }) {
  // Newest on top.
  const list = STICKERS.map((s, i) => ({ s, i })).filter(({ s }) => have[s.id]).sort((a, b) => have[a.s.id]! - have[b.s.id]!);
  return (
    <div className="lid" role="group" aria-label={`Your laptop with ${list.length} stickers`}>
      <span className="lid-logo" aria-hidden="true" />
      {list.map(({ s, i }) => {
        const p = PLACE[i]!;
        const style = { left: `${p.x}%`, top: `${p.y}%`, width: `${p.size}%`, transform: `translate(-50%, -50%) rotate(${p.turn}deg)` };
        return onPick ? (
          <button key={s.id} type="button" style={style} onClick={() => onPick(s)} aria-label={s.name}>
            <Sticker info={s} />
          </button>
        ) : (
          <span key={s.id} style={style}>
            <Sticker info={s} />
          </span>
        );
      })}
    </div>
  );
}
