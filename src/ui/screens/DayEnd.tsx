import gsap from 'gsap';
import { useLayoutEffect, useRef } from 'react';
import { sound } from '../../audio/sound';
import { careerMeta } from '../../careers';
import { GRADES } from '../../game/engine/score';
import { offerDue } from '../../game/ladder';
import { go, useApp } from '../../game/store';
import { followingDay, startWork } from '../../game/work';
import type { DaySummary } from '../../work/day';
import { KIND_NAMES } from '../../work/types';
import { Badge } from '../Badge';
import { Coins, Key, Stars, Wires } from '../bits';
import { WhoFace } from '../Face';
import { dayName } from './TimeCard';

const LINES: Record<DaySummary['grade'], string> = {
  exceeds: 'Somebody will talk about this day. In a good way.',
  meets: 'That is what a good day looks like. Nobody noticed, and that is the point.',
  mostly: 'Most of it was right. The rest is what tomorrow is for.',
  improve: 'You came through. Have a look at what went wrong while it is fresh.',
  hr: 'Everybody has such a day once. Read the slips, take a lesson, and come back.',
  news: '',
};
/** What the mentor picks out of a long day. */
function advice(s: DaySummary): string {
  if (s.fatal) return `One thing outweighs all the numbers today. ${s.fatal} Remember that one, and forget the rest.`;
  const worst = [...s.jobs].sort((a, b) => a.result.score - b.result.score)[0];
  if (s.late >= 2) return 'Your work was fine, but too much of it was late. Look at the times on the cards before you pick one, and take the tightest first.';
  if (!worst || worst.result.score >= 95) return 'I looked for something to complain about. I did not find anything. Go home.';
  return worst.result.bad[0] ? `Look at "${worst.job.title}" again. ${worst.result.bad[0]}${/[.!?]$/.test(worst.result.bad[0]) ? '' : '.'}` : `"${worst.job.title}" was the weak one today. Practise that kind once in the lab.`;
}

export function DayEnd({ sum }: { sum: DaySummary }) {
  const { progress, pack, risen, pay } = useApp();
  const root = useRef<HTMLElement>(null);
  const grade = GRADES[sum.grade];
  const next = pack ? followingDay(pack, sum.id) : null;
  const due = pack ? offerDue(progress, pack.id) : false;
  useLayoutEffect(() => {
    if (!root.current || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const c = gsap.context(() => {
      gsap.from('.review-paper', { yPercent: 40, opacity: 0, duration: 0.6, ease: 'power3.out' });
      gsap.fromTo('.grade', { scale: 2.6, opacity: 0, rotate: 6 }, { scale: 1, opacity: 1, rotate: -2, duration: 0.26, ease: 'power4.in', delay: 0.6, onComplete: () => sound.stamp() });
    }, root);
    return () => c.revert();
  }, []);
  return (
    <main ref={root} className="review">
      <div className="review-paper">
        <p>
          {careerMeta(progress.career).firm}, {dayName(sum.id)}
        </p>
        <h2 className={`grade ${sum.grade}`}>{grade.label}</h2>
        <p>{LINES[sum.grade]}</p>
        <p className="review-total">
          <b>{sum.points.toLocaleString('en-US')}</b> of {sum.max.toLocaleString('en-US')} points
        </p>
        {pay > 0 && <Coins n={pay} plus />}
        {risen && (
          <section className="promoted" aria-label="Promotion">
            <Badge title={risen.title} at={risen.at} fresh />
            <div>
              <h3>New badge: {risen.title}</h3>
              <p>{risen.line}</p>
              <p className="quiet">
                <b>In real life:</b> {risen.real}
              </p>
            </div>
          </section>
        )}
        <Wires />
        <div className="tip-bubble">
          <WhoFace who={careerMeta(progress.career).mentor} size={44} />
          <p>{advice(sum)}</p>
        </div>
        <ul className="review-tickets">
          {sum.jobs.map(({ job, result }) => (
            <li key={job.id}>
              <span>
                {job.title}
                <small>
                  {KIND_NAMES[job.kind]}
                  {result.late ? ', late' : ''}
                </small>
              </span>
              <Stars value={result.stars} size={14} />
              <b className="mono">{result.points}</b>
            </li>
          ))}
        </ul>
        <div className="stack">
          {due && (
            <Key look="go" wide onClick={() => (sound.punch(), go('offer'))}>
              Read the contract
            </Key>
          )}
          {next && !due && (
            <Key look="go" wide onClick={() => startWork(next)}>
              On to {dayName(next)}
            </Key>
          )}
          <Key wide onClick={() => (sound.key(), go('home'))}>
            Time card
          </Key>
        </div>
      </div>
    </main>
  );
}
