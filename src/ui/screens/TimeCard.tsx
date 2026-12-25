import gsap from 'gsap';
import { useMemo, useRef } from 'react';
import { sound } from '../../audio/sound';
import { CENTER, COMPANY, careerMeta } from '../../careers';
import { dailyNumber } from '../../game/content/shifts';
import { GRADES } from '../../game/engine/score';
import { nextRankIn, offerDue, openDay, pointsIn, rankIn, weekIn } from '../../game/ladder';
import { go, set, useApp } from '../../game/store';
import { resumeWork, startWork } from '../../game/work';
import { DAY_LONG, WEEKDAYS, dailyKey, dayKey, planOf } from '../../work/day';
import { Wires } from '../bits';
import { WhoFace } from '../Face';
import { Icon } from '../icons';
import { Purse } from '../Tabs';

/** The way to the other floors, on every home screen. */
export function CareerKey({ news, dept }: { news?: boolean; dept?: boolean }) {
  const { progress } = useApp();
  const m = careerMeta(progress.career);
  return (
    <button type="button" className="career-key" onClick={() => (sound.key(), go('careers'))}>
      <Icon name="floors" size={20} />
      <span>
        {m.name}
        {dept && <small>{m.dept}</small>}
      </span>
      {news && <b>{CENTER.length} new</b>}
    </button>
  );
}

export function dayName(id: string): string {
  const [, week, day] = id.split(':');
  if (week === 'daily') return "Today's jobs";
  return week === '1' ? DAY_LONG[Number(day)]! : `${DAY_LONG[Number(day)]}, week ${week}`;
}

/** The time card of every career on the upper floors. */
export function TimeCard() {
  const { progress, pack, pausedDay, week } = useApp();
  const card = useRef<HTMLDivElement>(null);
  const id = pack!.id;
  const now = weekIn(progress, id);
  const points = pointsIn(progress, id);
  const rank = rankIn(pack!.ranks, points);
  const next = nextRankIn(pack!.ranks, points);
  const meta = careerMeta(id);
  const today = dailyKey(id, new Date());
  const daily = progress.work[today];
  const first = !!progress.work[dayKey(id, 1, 0)];
  const plans = useMemo(() => WEEKDAYS.map((_, d) => planOf(pack!, dayKey(id, week, d))!), [pack, id, week]);
  const lessons = pack!.courses.flatMap((c) => c.lessons).filter((l) => progress.lessons[l.id]).length;

  const turn = (to: number) => {
    sound.whoosh();
    set({ week: to });
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    gsap.fromTo('.days .week-day', { x: to > week ? 40 : -40, opacity: 0 }, { x: 0, opacity: 1, duration: 0.26, stagger: 0.025, ease: 'power2.out', clearProps: 'transform,opacity' });
  };
  const punch = (day: string) => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches || !card.current) return startWork(day);
    sound.whoosh();
    gsap
      .timeline({ onComplete: () => startWork(day) })
      .to(card.current, { y: 46, duration: 0.18, ease: 'power3.in' })
      .to(card.current, { y: -14, duration: 0.1, ease: 'power2.out' })
      .to(card.current, { y: '110%', duration: 0.28, ease: 'power2.in' });
  };

  return (
    <main className="home up">
      <header className="home-top">
        <h1 className="sr">Off &amp; On Again</h1>
        <CareerKey dept />
        <Purse />
      </header>
      <div ref={card} className="timecard">
        <Wires />
        {pausedDay && (
          <button type="button" className="resume" onClick={() => (sound.punch(), resumeWork())}>
            <Icon name="play" />
            <span>
              <b>Back to {dayName(pausedDay.id)}</b>
              Your day is saved where you left it
            </span>
          </button>
        )}
        {offerDue(progress, id) && (
          <button type="button" className="resume offer" onClick={() => (sound.punch(), go('offer'))}>
            <Icon name="mail" />
            <span>
              <b>{COMPANY} wants to keep you</b>
              Read the contract and sign it
            </span>
          </button>
        )}
        <div className="week-bar">
          {now > 1 ? (
            <div className="weeks">
              <button type="button" aria-label="Previous week" disabled={week <= 1} onClick={() => turn(week - 1)}>
                <Icon name="back" size={18} />
              </button>
              <h2 aria-live="polite">Week {week}</h2>
              <button type="button" aria-label="Next week" className="fwd" disabled={week >= now} onClick={() => turn(week + 1)}>
                <Icon name="back" size={18} />
              </button>
            </div>
          ) : (
            <h2>Week 1</h2>
          )}
          <button type="button" className="rank" onClick={() => (sound.key(), set({ sheet: { kind: 'badge' } }))}>
            <b>{rank.short}</b>
            <span className="rank-bar" aria-hidden="true">
              <i style={{ transform: `scaleX(${next ? (points - rank.at) / (next.at - rank.at) : 1})` }} />
            </span>
            <small>{next ? `${(next.at - points).toLocaleString('en-US')} to go` : 'Top floor'}</small>
          </button>
        </div>
        {!first && lessons < 4 && (
          <button type="button" className="advice" onClick={() => (sound.key(), go('learn'))}>
            <WhoFace who={meta.mentor} size={34} />
            <span>New here? Take a few lessons first. Monday can wait, Monday always can.</span>
          </button>
        )}
        <ol className="days">
          {plans.map((d, i) => {
            const best = progress.work[d.id];
            const open = openDay(progress, id, week, i);
            return (
              <li key={d.id} className="week-day">
                <button type="button" disabled={!open} onClick={() => punch(d.id)}>
                  <b className="day">{WEEKDAYS[i]}</b>
                  <span className="what">
                    {d.title}
                    <small>{best ? GRADES[best.grade].label : open ? (d.twist?.name ?? d.line) : i ? `Finish ${WEEKDAYS[i - 1]} first` : 'Sign your contract first'}</small>
                  </span>
                  {best ? <span className="mono score">{best.points.toLocaleString('en-US')}</span> : open ? <span className="punch">Clock in</span> : null}
                </button>
              </li>
            );
          })}
          <li className="daily">
            <button type="button" disabled={!first} onClick={() => punch(today)}>
              <b className="day">
                <Icon name="clock" size={26} />
              </b>
              <span className="what">
                Daily #{dailyNumber(`daily:${today.split(':')[2]}`)}
                <small>{first ? 'Four jobs, new every morning' : 'Finish Mon first'}</small>
              </span>
              {daily ? <span className="mono score">{daily.points.toLocaleString('en-US')}</span> : first ? <span className="punch">Clock in</span> : null}
            </button>
          </li>
        </ol>
      </div>
    </main>
  );
}
