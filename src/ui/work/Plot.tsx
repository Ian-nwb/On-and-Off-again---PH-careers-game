import { useState } from 'react';
import type { ChartKind } from '../../work/types';

/** Four colours that everybody can tell apart, in a fixed order. */
export const SERIES = ['#2f6bff', '#e07000', '#0e9f7a', '#b13cc4'];
const W = 320;
const H = 210;
const L = 42;
const R = 12;
const T = 14;
const B = 34;

const short = (n: number) => (Math.abs(n) >= 1e6 ? `${Number((n / 1e6).toFixed(1))}M` : Math.abs(n) >= 1e4 ? `${Number((n / 1e3).toFixed(n >= 1e5 ? 0 : 1))}K` : n.toLocaleString('en-US'));
function ticks(max: number): number[] {
  const raw = max / 4;
  const mag = 10 ** Math.floor(Math.log10(raw || 1));
  const step = [1, 2, 2.5, 5, 10].map((k) => k * mag).find((k) => k >= raw) ?? mag * 10;
  const out: number[] = [];
  for (let v = 0; v <= max + step * 0.999; v += step) out.push(Number(v.toPrecision(10)));
  return out;
}

export interface PlotData {
  x: string[];
  series: { name: string; values: number[] }[];
  unit?: string;
}

/** One chart, five ways to draw it. Tap a mark to read its number. */
export function Plot({ kind, data }: { kind: ChartKind; data: PlotData }) {
  const [at, setAt] = useState<number | null>(null);
  const [asTable, setAsTable] = useState(false);
  const { x, series, unit } = data;
  const value = (n: number) => `${unit === 'pesos' ? '\u20b1' : ''}${n.toLocaleString('en-US')}${unit && unit !== 'pesos' ? ` ${unit}` : ''}`;
  const legend = (kind === 'pie' ? false : series.length > 1) && (
    <ul className="plot-legend">
      {series.map((s, i) => (
        <li key={s.name}>
          <i style={{ background: SERIES[i % 4] }} />
          {s.name}
        </li>
      ))}
    </ul>
  );
  const tip = at !== null && (
    <p className="plot-tip" role="status">
      <b>{x[at]}</b> {series.map((s) => `${series.length > 1 ? `${s.name}: ` : ''}${value(s.values[at]!)}`).join(', ')}
    </p>
  );
  const foot = (
    <div className="plot-foot">
      {tip || <p className="quiet">Tap the chart to read a number.</p>}
      <button type="button" className="text-link" onClick={() => setAsTable(!asTable)}>
        {asTable ? 'As a chart' : 'As a table'}
      </button>
    </div>
  );
  if (asTable)
    return (
      <figure className="plot">
        <div className="s-table">
          <table>
            <thead>
              <tr>
                <th />
                {series.map((s) => (
                  <th key={s.name}>{s.name}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {x.map((n, i) => (
                <tr key={n}>
                  <td>{n}</td>
                  {series.map((s) => (
                    <td key={s.name}>{value(s.values[i]!)}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {foot}
      </figure>
    );

  if (kind === 'pie') {
    const s = series[0]!;
    const total = s.values.reduce((a, b) => a + b, 0) || 1;
    let turn = -Math.PI / 2;
    const [cx, cy, r] = [104, 104, 88];
    return (
      <figure className="plot">
        <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Pie chart of ${s.name}`}>
          {s.values.map((v, i) => {
            const angle = (v / total) * Math.PI * 2;
            const [a, b] = [turn, turn + angle];
            turn = b;
            const p = (t: number) => `${cx + Math.cos(t) * r} ${cy + Math.sin(t) * r}`;
            return <path key={x[i]} d={angle > 6.28 ? `M${cx - r} ${cy}a${r} ${r} 0 1 0 ${r * 2} 0a${r} ${r} 0 1 0 ${-r * 2} 0` : `M${cx} ${cy}L${p(a)}A${r} ${r} 0 ${angle > Math.PI ? 1 : 0} 1 ${p(b)}Z`} fill={i < 4 ? SERIES[i] : ['#8a92b8', '#a9b0cf', '#c3c9e0', '#d9ddec', '#6b7299', '#4d5380', '#b3b9d6', '#979ec2'][(i - 4) % 8]} stroke="#fff" strokeWidth={2} opacity={at === null || at === i ? 1 : 0.45} onClick={() => setAt(i)} />;
          })}
          {x.slice(0, 9).map((n, i) => (
            <g key={n} transform={`translate(212 ${20 + i * 20})`}>
              <rect width={10} height={10} rx={2} y={-8} fill={i < 4 ? SERIES[i] : ['#8a92b8', '#a9b0cf', '#c3c9e0', '#d9ddec', '#6b7299'][(i - 4) % 5]} />
              <text x={15} className="plot-name">
                {n.length > 13 ? `${n.slice(0, 12)}.` : n}
              </text>
            </g>
          ))}
        </svg>
        {foot}
      </figure>
    );
  }

  if (kind === 'scatter') {
    // The first series goes along the bottom, the second one up the side.
    const [a, b] = [series[0]!, series[1] ?? { name: 'number', values: series[0]!.values.map((_, i) => i + 1) }];
    const [tx, ty] = [ticks(Math.max(...a.values)), ticks(Math.max(...b.values))];
    const px = (v: number) => L + (v / tx.at(-1)!) * (W - L - R);
    const py = (v: number) => H - B - (v / ty.at(-1)!) * (H - T - B);
    return (
      <figure className="plot">
        <svg viewBox={`0 -14 ${W} ${H + 14}`} role="img" aria-label={`${b.name} against ${a.name}`}>
          <Grid list={ty} y={py} />
          {tx.map((v) => (
            <text key={v} x={px(v)} y={H - B + 14} textAnchor="middle" className="plot-tick">
              {short(v)}
            </text>
          ))}
          <text x={W - R} y={H - 4} textAnchor="end" className="plot-name">
            {a.name}
          </text>
          <text x={4} y={-3} className="plot-name">
            {b.name}
          </text>
          {a.values.map((v, i) => (
            <circle key={i} cx={px(v)} cy={py(b.values[i]!)} r={at === i ? 7 : 5} fill={SERIES[0]} stroke="#fff" strokeWidth={2} onClick={() => setAt(i)} />
          ))}
        </svg>
        {foot}
      </figure>
    );
  }

  const stacked = kind === 'stack';
  const top = Math.max(...x.map((_, i) => (stacked ? series.reduce((s, k) => s + Math.max(0, k.values[i]!), 0) : Math.max(...series.map((k) => k.values[i]!)))), 1);
  const list = ticks(top);
  const py = (v: number) => H - B - (v / list.at(-1)!) * (H - T - B);
  const band = (W - L - R) / x.length;
  const cx = (i: number) => L + band * (i + 0.5);
  const every = Math.ceil(x.length / 7);
  const bars = kind === 'bar' || stacked;
  const n = stacked ? 1 : series.length;
  const thick = Math.min(24, (band * 0.72 - (n - 1) * 2) / n);
  const rounded = (X: number, y: number, w: number, h: number) => {
    const r = Math.min(4, h, w / 2);
    return `M${X} ${y + h}V${y + r}Q${X} ${y} ${X + r} ${y}H${X + w - r}Q${X + w} ${y} ${X + w} ${y + r}V${y + h}Z`;
  };
  return (
    <figure className="plot">
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`${kind} chart of ${series.map((s) => s.name).join(', ')}`}>
        <Grid list={list} y={py} />
        {bars &&
          x.map((name, i) => {
            let base = 0;
            return (
              <g key={name} opacity={at === null || at === i ? 1 : 0.5}>
                {series.map((s, k) => {
                  const v = s.values[i]!;
                  if (stacked) {
                    const [y0, y1] = [py(base), py(base + v)];
                    base += v;
                    const last = k === series.length - 1;
                    const h = Math.max(0, y0 - y1 - (last ? 0 : 0) - (k ? 2 : 0));
                    return <path key={s.name} d={last ? rounded(cx(i) - thick / 2, y1, thick, h) : `M${cx(i) - thick / 2} ${y1}h${thick}v${h}h${-thick}Z`} fill={SERIES[k % 4]} />;
                  }
                  const left = cx(i) - (n * thick + (n - 1) * 2) / 2 + k * (thick + 2);
                  return <path key={s.name} d={rounded(left, py(v), thick, H - B - py(v))} fill={SERIES[k % 4]} />;
                })}
              </g>
            );
          })}
        {!bars &&
          series.map((s, k) => (
            <g key={s.name}>
              <polyline points={s.values.map((v, i) => `${cx(i)},${py(v)}`).join(' ')} fill="none" stroke={SERIES[k % 4]} strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" />
              {s.values.map((v, i) => (i === s.values.length - 1 || i === at || x.length < 9 ? <circle key={i} cx={cx(i)} cy={py(v)} r={at === i ? 5.500 : 4} fill={SERIES[k % 4]} stroke="#fff" strokeWidth={2} /> : null))}
            </g>
          ))}
        {x.map((name, i) =>
          i % every === 0 ? (
            <text key={name} x={cx(i)} y={H - B + 14} textAnchor="middle" className="plot-tick">
              {name.length > (x.length > 5 ? 7 : 11) ? `${name.slice(0, x.length > 5 ? 6 : 10)}.` : name}
            </text>
          ) : null,
        )}
        {x.map((name, i) => (
          <rect key={name} x={cx(i) - band / 2} y={0} width={band} height={H} fill="transparent" onClick={() => setAt(i)} />
        ))}
      </svg>
      {legend}
      {foot}
    </figure>
  );
}
function Grid({ list, y }: { list: number[]; y: (v: number) => number }) {
  return (
    <>
      {list.map((v) => (
        <g key={v}>
          <line x1={L} x2={W - R} y1={y(v)} y2={y(v)} stroke={v ? '#e6eaf6' : '#b9c1dd'} strokeWidth={1} />
          <text x={L - 5} y={y(v) + 3.500} textAnchor="end" className="plot-tick">
            {short(v)}
          </text>
        </g>
      ))}
    </>
  );
}
