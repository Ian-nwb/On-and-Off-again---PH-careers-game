import gsap from 'gsap';
import { useLayoutEffect, useRef } from 'react';
import { sound } from '../../audio/sound';
import { speakerOf } from '../../careers/cast';
import { set, useApp } from '../../game/store';
import { beginDay, takeJob, waitForNext } from '../../game/work';
import { type DayPlan, type DayRun, dueOf, isOver, nextAt, waiting } from '../../work/day';
import { type Job, kindName } from '../../work/types';
import { Key, time } from '../bits';
import { WhoFace } from '../Face';
import { Icon, type IconName } from '../icons';
import { dayName } from './TimeCard';

export const KIND_ICONS: Record<Job['kind'], IconName> = {
  call: 'phone',
  write: 'mail',
  story: 'talk',
  sheet: 'calc',
  encode: 'kb',
  inbox: 'mail',
  calendar: 'clock',
  count: 'calc',
  hunt: 'search',
  match: 'link',
  journal: 'kb',
  code: 'code',
  blank: 'code',
  git: 'terminal',
  sql: 'db',
  chart: 'chart',
  bugs: 'eye',
  cases: 'check',
  alert: 'alert',
  logs: 'search',
  net: 'network',
  setup: 'services',
  plan: 'clock',
  board: 'floors',
  shop: 'shop',
  chain: 'flame',
};

function Hud({ plan, run }: { plan: DayPlan; run: DayRun }) {
  const el = useRef<HTMLElement>(null);
  const shown = useRef(run.clock);
  useLayoutEffect(() => {
    if (!el.current) return;
    const v = { m: shown.current };
    const t = gsap.to(v, {
      m: run.clock,
      duration: Math.min(1.8, 0.25 + Math.abs(run.clock - v.m) * 0.03),
      ease: 'power2.inOut',
      onUpdate: () => {
        shown.current = v.m;
        if (el.current) el.current.textContent = time(v.m % 1440);
      },
    });
    return () => void t.kill();
  }, [run.clock]);
  const done = Object.keys(run.results).length;
  return (
    <div className="hud">
      <div className="hud-clock">
        <b ref={el}>{time(shown.current % 1440)}</b>
        <span>
          {dayName(plan.id)}, {done} of {plan.jobs.length} done
        </span>
      </div>
      <button type="button" className="round" aria-label="Pause" onClick={() => (sound.key(), set({ sheet: { kind: 'menu' } }))}>
        <Icon name="menu" />
      </button>
    </div>
  );
}

/** A work day upstairs: jobs land on your desk, and you decide which one is first. */
export function Work() {
  const { day, splash } = useApp();
  const rail = useRef<HTMLDivElement>(null);
  const list = day ? waiting(day.plan, day.run) : [];
  const count = list.length;
  useLayoutEffect(() => {
    if (splash || !rail.current?.children.length || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const t = gsap.from(rail.current.children, { y: 70, rotate: 4, opacity: 0, duration: 0.45, stagger: 0.06, ease: 'back.out(1.6)', clearProps: 'transform,opacity' });
    return () => void t.kill();
  }, [splash, count]);
  if (!day) return null;
  const { plan, run } = day;

  if (splash)
    return (
      <main className="queue up">
        <div className="splash">
          <p>{dayName(plan.id)}</p>
          <h2>{plan.title}</h2>
          <p>{plan.line}</p>
          {plan.twist && (
            <p className="twist">
              <b>{plan.twist.name}</b> {plan.twist.line}
            </p>
          )}
          <Key look="go" onClick={() => (sound.key(), beginDay())}>
            Sit down
          </Key>
        </div>
      </main>
    );

  const later = nextAt(plan, run);
  // Whatever has to be done first stands first.
  const sorted = [...list].sort((a, b) => dueOf(plan, a.i) - dueOf(plan, b.i));
  return (
    <main className="queue up">
      <Hud plan={plan} run={run} />
      <div className="queue-foot">
        {!list.length && later !== null && !isOver(plan, run) && (
          <div className="calm">
            <Icon name="coffee" size={30} />
            <p>
              <b>Your desk is empty.</b>
              Enjoy it. It never lasts.
            </p>
            <Key look="go" onClick={waitForNext}>
              Skip to {time(later % 1440)}
            </Key>
          </div>
        )}
        <div ref={rail} className="rail" aria-label="On your desk">
          {sorted.map(({ job, i }) => {
            const s = speakerOf(job.who);
            const left = dueOf(plan, i) - run.clock;
            const tight = left < job.minutes;
            return (
              <button key={job.id} type="button" className={`ticket-card work-card${left < 0 ? ' p1' : tight ? ' p2' : ' p3'}`} onClick={() => takeJob(i)}>
                <span className="card-top">
                  <Icon name={KIND_ICONS[job.kind]} size={18} />
                  <b>{kindName(job)}</b>
                </span>
                <strong>
                  {job.title}
                  <span className="from">
                    <WhoFace who={job.who} size={26} /> {s.known ? s.first : s.name}
                  </span>
                </strong>
                <span className="card-foot">
                  <span>{left < 0 ? `${-left} min late` : `Until ${time(dueOf(plan, i) % 1440)}`}</span>
                  <span className="quiet">about {job.minutes} min</span>
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </main>
  );
}
