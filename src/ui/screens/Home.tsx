'use client';

import gsap from 'gsap';
import { useRef } from 'react';
import { careerPoints, cleared, contractDue, currentWeek, dayOpen, nextRank, rankAt } from '../../game/career';
import { DAYS, TWISTS, dailyId, dailyNumber, daysOf, shiftById } from '../../game/content/shifts';
import { GRADES } from '../../game/engine/score';
import { go, resumeShift, set, shiftName, startShift, useApp } from '../../game/store';
import { sound } from '../../audio/sound';
import { Key, Wires } from '../bits';
import { Icon } from '../icons';

/** The time card: pick a day, punch in. */
export function Home() {
  const { progress, paused, week } = useApp();
  const card = useRef<HTMLDivElement>(null);
  const today = dailyId(new Date());
  const dailyDef = shiftById(today)!;
  const daily = progress.best[today];
  const now = currentWeek(progress);
  const points = careerPoints(progress);
  const rank = rankAt(points);
  const next = nextRank(points);
  const turn = (to: number) => {
    sound.whoosh();
    set({ week: to });
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    gsap.fromTo('.days .week-day', { x: to > week ? 40 : -40, opacity: 0 }, { x: 0, opacity: 1, duration: 0.26, stagger: 0.025, ease: 'power2.out', clearProps: 'transform,opacity' });
  };

  const punch = (id: string, title: string, line: string) => {
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (calm || !card.current) return startShift(id, title, line);
    sound.whoosh();
    // The card drops into the time clock and comes back stamped.
    gsap
      .timeline({ onComplete: () => startShift(id, title, line) })
      .to(card.current, { y: 46, duration: 0.18, ease: 'power3.in' })
      .to(card.current, { y: -14, duration: 0.1, ease: 'power2.out' })
      .to(card.current, { y: '110%', duration: 0.28, ease: 'power2.in' });
  };

  return (
    <main className="home">
      <header className="home-top">
        <h1>
          Off &amp; On
          <br />
          Again
        </h1>
        <button type="button" className="round" aria-label="Settings" onClick={() => (sound.key(), set({ sheet: { kind: 'menu' } }))}>
          <Icon name="sound" />
        </button>
      </header>

      <div ref={card} className="timecard">
        <Wires />
        {paused && (
          <button type="button" className="resume" onClick={() => (sound.punch(), resumeShift())}>
            <Icon name="play" />
            <span>
              <b>Back to {shiftName(paused.shift)}</b>
              Your shift is saved where you left it
            </span>
          </button>
        )}
        {contractDue(progress) && (
          <button type="button" className="resume offer" onClick={() => (sound.punch(), go('contract'))}>
            <Icon name="mail" />
            <span>
              <b>Nina has a contract for you</b>
              Sign it and week 2 begins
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
        <ol className="days">
          {daysOf(week).map((d, i) => {
            const best = progress.best[d.shift];
            const open = dayOpen(progress, week, i);
            return (
              <li key={`${week}${d.id}`} className="week-day">
                <button type="button" disabled={!open} onClick={() => punch(d.shift, d.title, d.line)}>
                  <b className="day">{d.label}</b>
                  <span className="what">
                    {d.title}
                    <small>{best ? GRADES[best.grade].label : open ? (d.twist ? TWISTS[d.twist].name : d.line) : i ? `Finish ${DAYS[i - 1]!.label} first` : 'Sign your contract first'}</small>
                  </span>
                  {best ? <span className="mono score">{best.points.toLocaleString('en-US')}</span> : open ? <span className="punch">Punch in</span> : null}
                </button>
              </li>
            );
          })}
          <li className="daily">
            <button type="button" disabled={!cleared(progress, 'mon')} onClick={() => punch(today, `Daily #${dailyNumber(today)}`, 'Five tickets, the same ones for everybody today.')}>
              <b className="day">
                <Icon name="clock" size={26} />
              </b>
              <span className="what">
                Daily #{dailyNumber(today)}
                <small>{!cleared(progress, 'mon') ? 'Finish Mon first' : dailyDef.twist ? TWISTS[dailyDef.twist].name : 'Same five tickets for everybody'}</small>
              </span>
              {daily ? <span className="mono score">{daily.points.toLocaleString('en-US')}</span> : cleared(progress, 'mon') ? <span className="punch">Punch in</span> : null}
            </button>
          </li>
        </ol>
        <div className="row home-keys">
          <Key icon="kb" onClick={() => (sound.key(), go('runbook'))}>
            Runbook
          </Key>
          <Key icon="mic" onClick={() => (sound.key(), go('interview'))}>
            Interview
          </Key>
          <Key icon="cup" onClick={() => (sound.key(), go('board'))}>
            Scores
          </Key>
        </div>
      </div>
    </main>
  );
}
