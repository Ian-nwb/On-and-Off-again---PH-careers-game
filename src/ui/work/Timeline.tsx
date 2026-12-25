import { type KeyboardEvent, type PointerEvent, useMemo, useRef, useState } from 'react';
import { type Starts, bestPlan, clashes, critical, endOf, scorePlan, startOf } from '../../work/plan';
import type { PlanTask } from '../../work/types';
import { Key } from '../bits';
import { Icon } from '../icons';
import { type ProgramProps, mixed, rightSound, tapSound, wrongSound } from './kit';

const TEAM = ['#2f6bff', '#ff8a1f', '#2fb36b', '#b13fb8', '#ea3355', '#94613f', '#1d9bd1', '#7ea31a'];

/** Bars that wait for each other. Tap a day, or push the bar. */
export function Timeline({ job, onDone, calm }: ProgramProps<'plan'>) {
  const [starts, setStarts] = useState<Starts>({});
  const [checked, setChecked] = useState<{ clash: Map<string, string[]>; whole?: string } | null>(null);
  const [slips, setSlips] = useState(0);
  const [holds, setHolds] = useState(false);
  const [shown, setShown] = useState(false);
  const [picks, setPicks] = useState<number[]>([]);
  const names = useMemo(() => [...new Set(job.tasks.map((t) => t.who).filter(Boolean))] as string[], [job]);
  const color = (t: PlanTask) => (t.who ? TEAM[names.indexOf(t.who) % TEAM.length]! : '#505680');
  const by = new Map(job.tasks.map((t) => [t.id, t]));
  const placed = job.tasks.filter((t) => startOf(t, starts) !== undefined).length;
  const watch = useMemo(() => (holds ? critical(job) : []), [holds, job]);
  const then = job.then ?? [];
  const unit = job.unit ?? ['day', 'days'];

  const move = (t: PlanTask, day: number) => {
    if (holds || t.at !== undefined) return;
    const at = Math.max(0, Math.min(job.days.length - t.len, day));
    if (starts[t.id] === at) return;
    tapSound();
    const next = { ...starts, [t.id]: at };
    setStarts(next);
    // In the lab somebody looks over your shoulder, on a work day you find out when you check.
    if (!calm) return setChecked(null);
    const mine = clashes(job, next).filter((c) => next[c.task] !== undefined);
    setChecked(mine.length ? { clash: group(mine) } : null);
  };
  const check = () => {
    const list = clashes(job, starts);
    if (!list.length) {
      rightSound();
      setHolds(true);
      setChecked(null);
      return;
    }
    wrongSound();
    setSlips(slips + 1);
    setChecked({ clash: group(list), whole: list.find((c) => !c.task)?.text });
  };
  const show = () => {
    const best = bestPlan(job);
    if (!best) return;
    tapSound();
    setStarts(best);
    setShown(true);
    setHolds(true);
    setChecked(null);
  };
  const ask = holds ? then[picks.length] : undefined;
  const over = holds && !ask;

  return (
    <div className="program">
      <p className="quiet">
        {holds ? `Everything is done: ${job.days[endOf(job, starts) - 1]}.` : `Tap the ${unit[0]} on which it begins. The end of everything: ${job.days[job.deadline]} at the latest.`}
      </p>
      <section className="gantt" style={{ '--days': job.days.length } as React.CSSProperties} aria-label="Timeline">
        <div className="gantt-head" aria-hidden="true">
          {job.days.map((d, i) => {
            const [a = '', b = ''] = d.split(' ');
            return (
              <span key={d} className={i === job.deadline ? 'end' : ''}>
                {job.days.length > 8 && !/\d/.test(a) ? a[0] : a}
                <b>{b}</b>
              </span>
            );
          })}
        </div>
        <ol>
          {job.tasks.map((t) => {
            const at = startOf(t, starts);
            const bad = checked?.clash.get(t.id);
            return (
              <li key={t.id} className={`${bad ? 'bad' : ''}${watch.includes(t.id) ? ' critical' : ''}`}>
                <div className="gantt-name">
                  <b>{t.name}</b>
                  <small>
                    {t.who && <i style={{ background: color(t) }} />}
                    {[t.who, `${t.len} ${unit[t.len === 1 ? 0 : 1]}`].filter(Boolean).join(', ')}
                    {t.needs?.length ? `, after ${t.needs.map((n) => `"${by.get(n)!.name}"`).join(' and ')}` : ''}
                  </small>
                </div>
                <Strip task={t} at={at} days={job.days} end={job.deadline} color={color(t)} locked={holds || t.at !== undefined} onMove={(d) => move(t, d)} />
                {bad?.map((x) => (
                  <p key={x} className="gantt-why">
                    {x}
                  </p>
                ))}
              </li>
            );
          })}
        </ol>
      </section>
      {checked?.whole && (
        <p className="landed no" role="status">
          {checked.whole}
        </p>
      )}
      {!holds && (
        <>
          <Key look={placed === job.tasks.length ? 'go' : 'plain'} wide disabled={placed < job.tasks.length} onClick={check}>
            {placed < job.tasks.length ? `${job.tasks.length - placed} still without a place` : 'Check the plan'}
          </Key>
          {slips > 1 && (
            <button type="button" className="text-link" onClick={show}>
              I give up. Show me a plan that works
            </button>
          )}
        </>
      )}
      {holds && watch.length > 0 && (
        <p className="landed ok">
          <b>On the critical path:</b> {watch.map((id) => by.get(id)!.name).join(', ')}. If one of these takes one {unit[0]} longer, the end moves as well.
        </p>
      )}
      {ask && <Then key={picks.length} q={ask.q} options={ask.options} onPick={(i) => setPicks([...picks, i])} />}
      {over && (
        <Key look="go" wide onClick={() => onDone(scorePlan(job, starts, slips, shown, picks))}>
          Hand it in
        </Key>
      )}
    </div>
  );
}
const group = (list: { task: string; text: string }[]) => {
  const m = new Map<string, string[]>();
  for (const c of list) if (c.task) m.set(c.task, [...(m.get(c.task) ?? []), c.text]);
  return m;
};

/** One row of days with a bar on it. The bar can be pushed with a finger. */
function Strip({ task, at, days, end, color, locked, onMove }: { task: PlanTask; at?: number; days: string[]; end: number; color: string; locked: boolean; onMove: (day: number) => void }) {
  const row = useRef<HTMLDivElement>(null);
  const grip = useRef(0);
  const dayAt = (x: number) => {
    const r = row.current!.getBoundingClientRect();
    return Math.floor(((x - r.left) / r.width) * days.length);
  };
  const down = (e: PointerEvent<HTMLSpanElement>) => {
    if (locked || at === undefined) return;
    grip.current = dayAt(e.clientX) - at;
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const drag = (e: PointerEvent<HTMLSpanElement>) => {
    if (e.currentTarget.hasPointerCapture(e.pointerId)) onMove(dayAt(e.clientX) - grip.current);
  };
  const keys = (e: KeyboardEvent) => {
    if (at === undefined || (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight')) return;
    e.preventDefault();
    onMove(at + (e.key === 'ArrowLeft' ? -1 : 1));
  };
  return (
    <div ref={row} className="gantt-row" onKeyDown={keys}>
      {days.map((d, i) => (
        <button key={d} type="button" className={i > end ? 'late' : ''} disabled={locked} aria-label={`${task.name}: begin on ${d}`} aria-pressed={at === i} onClick={() => onMove(i)} />
      ))}
      {at !== undefined && (
        <span className={`gantt-bar${locked ? ' locked' : ''}`} style={{ left: `calc(${at} * 100% / var(--days))`, width: `calc(${task.len} * 100% / var(--days))`, background: color }} onPointerDown={down} onPointerMove={drag}>
          {task.at !== undefined && <Icon name="shield" size={14} />}
        </span>
      )}
    </div>
  );
}

/** What somebody asks when the plan is on the wall. */
export function Then({ q, options, onPick }: { q: string; options: [string, number, string][]; onPick: (i: number) => void }) {
  const order = useMemo(() => mixed(options.map((_, i) => i)), [options]);
  const [got, setGot] = useState<number | null>(null);
  return (
    <section className="then">
      <h3 className="ask-now">{q}</h3>
      <div className="options">
        {order.map((i) => (
          <button
            key={i}
            type="button"
            disabled={got !== null}
            className={`option${got === i ? (options[i]![1] >= 0.95 ? ' right' : ' wrong') : got !== null && options[i]![1] >= 0.95 ? ' right' : ''}`}
            onClick={() => {
              setGot(i);
              if (options[i]![1] >= 0.95) rightSound();
              else wrongSound();
            }}
          >
            {options[i]![0]}
          </button>
        ))}
      </div>
      {got !== null && (
        <>
          <p className={`landed ${options[got]![1] >= 0.95 ? 'ok' : 'no'}`}>{options[got]![2]}</p>
          <Key look="go" wide onClick={() => (tapSound(), onPick(got))}>
            Go on
          </Key>
        </>
      )}
    </section>
  );
}
