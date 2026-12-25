import gsap from 'gsap';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { sound } from '../../audio/sound';
import { haptic } from '../../game/store';
import { type ShopDay, costOf, extraCosts, openShop, scoreShop, upfront } from '../../work/shop';
import type { ShopJob } from '../../work/types';
import { Key } from '../bits';
import { type ProgramProps, tapSound } from './kit';

const n = (x: number) => Math.round(x).toLocaleString('en-US');
const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Price, amount, open. And then you see who comes. */
export function Stand({ job, onDone }: ProgramProps<'shop'>) {
  const [price, setPrice] = useState(job.usual);
  const [make, setMake] = useState(Math.round(job.make[0] / 2 / job.make[1]) * job.make[1]);
  const [buy, setBuy] = useState<string[]>([]);
  const [days, setDays] = useState<ShopDay[]>([]);
  const [open, setOpen] = useState<ShopDay | null>(null);
  const at = days.length;
  const day = job.days[at];
  const cash = days.at(-1)?.cash ?? job.cash;
  const have = days.flatMap((d) => d.buy);
  const move = { price, make, buy };
  const needs = day ? upfront(job, at, move) : 0;
  const short = needs > cash;
  const broke = !!day && job.fixed > cash;
  const over = !day || broke;
  const [many, one] = [job.goods[1], job.goods[0]];
  // A new morning, or the people are coming: bring that part of the page into view.
  const here = useRef<HTMLDivElement>(null);
  const first = useRef(true);
  useEffect(() => {
    if (first.current) return void (first.current = false);
    here.current?.scrollIntoView({ block: 'start', behavior: still() ? 'auto' : 'smooth' });
  }, [at, open]);

  const start = () => {
    if (short) return;
    sound.punch();
    haptic(20);
    setOpen(openShop(job, at, cash, have, move));
  };
  const close = () => {
    if (!open) return;
    tapSound();
    setDays([...days, open]);
    setOpen(null);
    setBuy([]);
  };
  return (
    <div className="program">
      <Log job={job} days={days} />
      <div ref={here} className="stand-here" />
      {open ? (
        <Opening key={at} job={job} d={open} name={day!.name} onDone={close} />
      ) : over ? (
        <section className="stand-end">
          <h3>{broke ? 'The box is empty.' : `${n(cash - job.cash)} pesos ${cash >= job.cash ? 'earned' : 'lost'} in ${job.days.length} days.`}</h3>
          <Key look="go" wide onClick={() => onDone(scoreShop(job, days))}>
            Count the box
          </Key>
        </section>
      ) : (
        <>
          <section className="stand-news">
            <h3>{day.name}</h3>
            <p>{day.news}</p>
            <p className="quiet">
              One {one} costs you {costOf(job, at)}. The place costs {n(job.fixed)} a day.
            </p>
          </section>
          <Stepper label="Price" unit="pesos" value={price} from={job.price[0]} to={job.price[1]} step={job.price[2]} onChange={setPrice} />
          <Stepper label={`How many ${many}`} value={make} from={0} to={job.make[0]} step={job.make[1]} onChange={setMake} />
          {job.extras
            ?.filter((e) => !have.includes(e.id))
            .map((e) => (
              <button key={e.id} type="button" className="rig-toggle stand-extra" role="switch" aria-checked={buy.includes(e.id)} onClick={() => (tapSound(), setBuy(buy.includes(e.id) ? buy.filter((x) => x !== e.id) : [...buy, e.id]))}>
                <span>
                  <b>
                    {e.name}, {n(e.price)}
                  </b>
                  <small>{e.why}</small>
                </span>
                <i aria-hidden="true" />
              </button>
            ))}
          <dl className="stand-sum">
            <div>
              <dt>In the box</dt>
              <dd>{n(cash)}</dd>
            </div>
            <div className={short ? 'no' : ''}>
              <dt>To pay this morning</dt>
              <dd>{n(needs)}</dd>
            </div>
            <div>
              <dt>Left over if everything is sold</dt>
              <dd>{n(make * price - needs + extraCosts(job, buy))}</dd>
            </div>
          </dl>
          <Key look={short ? 'plain' : 'go'} wide disabled={short} onClick={start}>
            {short ? 'There is not enough in the box for that' : 'Open the stand'}
          </Key>
        </>
      )}
    </div>
  );
}

function Stepper({ label, unit, value, from, to, step, onChange }: { label: string; unit?: string; value: number; from: number; to: number; step: number; onChange: (x: number) => void }) {
  const set = (x: number) => {
    const v = Math.max(from, Math.min(to, x));
    if (v !== value) tapSound();
    onChange(v);
  };
  return (
    <div className="adjust" role="group" aria-label={label}>
      <p>
        {label}
        <b>
          {value} {unit}
        </b>
      </p>
      <div className="adjust-row">
        <button type="button" aria-label={`${label}: less`} disabled={value <= from} onClick={() => set(value - step)}>
          -
        </button>
        <input type="range" min={from} max={to} step={step} value={value} aria-label={label} onChange={(e) => set(Number(e.target.value))} />
        <button type="button" aria-label={`${label}: more`} disabled={value >= to} onClick={() => set(value + step)}>
          +
        </button>
      </div>
    </div>
  );
}

/** What happened so far. The best teacher that a shop can have. */
function Log({ job, days }: { job: ShopJob; days: ShopDay[] }) {
  if (!days.length) return null;
  return (
    <div className="s-table stand-log">
      <table>
        <thead>
          <tr>
            <th>Day</th>
            <th>Price</th>
            <th>Sold</th>
            <th>Profit</th>
          </tr>
        </thead>
        <tbody>
          {days.map((d, i) => (
            <tr key={i}>
              <td>{job.days[i]!.name}</td>
              <td>{d.price}</td>
              <td>
                {d.sold} of {d.make}
              </td>
              <td className={d.profit < 0 ? 'minus' : ''}>{n(d.profit)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

const SHIRTS = ['#7b5cff', '#ff7fa3', '#ffd45c', '#7fb7ff', '#7fe0c3', '#ff9a4d', '#4f6bff', '#2fb36b'];
const SKIN = ['#f3cdb0', '#d59d76', '#c08a62', '#a87048', '#7d4f3a', '#e6b48f'];
const HAIR = ['#2b2238', '#4a2f2a', '#1c1720', '#8b5e3c', '#c9c6d6'];

/** Ten small people stand for everybody who comes by. */
function Opening({ job, d, name, onDone }: { job: ShopJob; d: ShopDay; name: string; onDone: () => void }) {
  const [over, setOver] = useState(still);
  const root = useRef<SVGSVGElement>(null);
  const crowd = Math.min(10, d.wanted);
  const happy = d.wanted ? Math.round((d.sold / d.wanted) * crowd) : 0;
  const run = useRef<gsap.core.Timeline | null>(null);
  useLayoutEffect(() => {
    if (still() || !root.current) return;
    const c = gsap.context(() => {
      const t = gsap.timeline({ onComplete: () => setOver(true) });
      run.current = t;
      gsap.utils.toArray<SVGGElement>('.guest').forEach((g, i) => {
        const ok = i < happy;
        const at = i * 0.34;
        t.fromTo(g, { x: 330, opacity: 1 }, { x: 176, duration: 0.7, ease: 'power1.out' }, at)
          .to(g, { y: -7, duration: 0.09, yoyo: true, repeat: ok ? 1 : 0, ease: 'power1.inOut' }, at + 0.7)
          .add(() => sound.blip(ok ? 520 + i * 26 : 150), at + 0.7)
          .set(g.querySelector('.got'), { opacity: ok ? 1 : 0 }, at + 0.75)
          .to(g, { x: 345, y: 0, duration: 0.75, ease: 'power1.in' }, at + 0.95)
          .set(g, { opacity: 0 }, at + 1.72);
        if (ok) t.fromTo(`.coin-${i}`, { opacity: 1, y: 0 }, { opacity: 0, y: -34, duration: 0.7, ease: 'power2.out' }, at + 0.72);
      });
      if (!crowd) t.to({}, { duration: 1.1 });
      t.to({}, { duration: 0.25 });
    }, root);
    return () => c.revert();
  }, [crowd, happy]);
  const skip = () => run.current?.progress(1);
  return (
    <section className="stand-day" aria-live="polite">
      <svg ref={root} viewBox="0 0 320 150" className="stand-scene" role="img" aria-label={`Your stand on ${name}`} onClick={skip}>
        <rect width="320" height="150" rx="14" fill="#bfe6ff" />
        <path d="M0 118h320v18a14 14 0 0 1-14 14H14a14 14 0 0 1-14-14z" fill="#a7dd8f" />
        <circle cx="34" cy="30" r="13" fill="#ffd45c" />
        <g className="cart">
          <path d="M54 44h4v44h-4zM140 44h4v44h-4z" fill="#94613f" />
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <path key={i} d={`M${44 + i * 18.400} 30h18.400v15a9.200 7 0 0 1-18.400 0z`} fill={i % 2 ? '#ffffff' : '#ea3355'} />
          ))}
          <rect x="46" y="84" width="106" height="34" rx="6" fill="#ea3355" />
          <rect x="42" y="78" width="114" height="9" rx="4" fill="#fff4e6" />
          <text x="99" y="107" textAnchor="middle" className="cart-price">
            {d.price}
          </text>
          <circle cx="66" cy="122" r="11" fill="#1b1e3c" />
          <circle cx="132" cy="122" r="11" fill="#1b1e3c" />
          <circle cx="66" cy="122" r="4" fill="#ffd45c" />
          <circle cx="132" cy="122" r="4" fill="#ffd45c" />
          {Array.from({ length: Math.min(9, Math.ceil(d.make / Math.max(1, job.make[0] / 9))) }, (_, i) => (
            <rect key={i} x={52 + (i % 9) * 10.500} y="70" width="8.500" height="9" rx="3" fill={['#c9803a', '#e0a04c'][i % 2]} />
          ))}
        </g>
        {Array.from({ length: crowd }, (_, i) => (
          <g key={i} className="guest" transform={`translate(${182 + (i % 5) * 26} 0)`} opacity={still() ? 1 : 0}>
            <rect x="-9" y="92" width="18" height="28" rx="8" fill={SHIRTS[(i * 3) % SHIRTS.length]} />
            <circle cx="0" cy="82" r="11" fill={SKIN[(i * 5 + 1) % SKIN.length]} />
            <path d="M-11 80c0-9 5-13 11-13s11 4 11 13c-4-5-7-6-11-6s-7 1-11 6z" fill={HAIR[(i * 2) % HAIR.length]} />
            <circle cx="-4" cy="83" r="1.400" fill="#1b1e3c" />
            <circle cx="4" cy="83" r="1.400" fill="#1b1e3c" />
            <path d={i < happy ? 'M-4 88q4 4 8 0' : 'M-4 90q4-4 8 0'} fill="none" stroke="#1b1e3c" strokeWidth="1.500" strokeLinecap="round" />
            <rect className="got" x="6" y="98" width="9" height="8" rx="2.500" fill="#c9803a" opacity="0" />
          </g>
        ))}
        {Array.from({ length: happy }, (_, i) => (
          <text key={i} className={`coin coin-${i}`} x="150" y="66" opacity="0">
            +{d.price}
          </text>
        ))}
      </svg>
      {!over ? (
        <button type="button" className="text-link" onClick={skip}>
          Skip to the evening
        </button>
      ) : (
        <>
          <ul className="stand-result">
            <li>
              <b>{d.sold}</b> sold
            </li>
            <li className={d.left ? 'no' : ''}>
              <b>{d.left}</b> left over
            </li>
            <li className={d.away ? 'no' : ''}>
              <b>{d.away}</b> went home without
            </li>
          </ul>
          <p className={`landed ${d.profit >= 0 ? 'ok' : 'no'}`}>
            {n(d.income)} came in, {n(d.costs)} went out. {d.profit >= 0 ? 'Profit' : 'Loss'}: <b>{n(Math.abs(d.profit))}</b>.
          </p>
          <Key look="go" wide onClick={onDone}>
            Close for today
          </Key>
        </>
      )}
    </section>
  );
}
