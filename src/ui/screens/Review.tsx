import gsap from 'gsap';
import { useLayoutEffect, useRef } from 'react';
import { contractDue, nextShift } from '../../game/career';
import { DAYS, daysOf, weekOf } from '../../game/content/shifts';
import { ticketById } from '../../game/content/tickets';
import { GRADES, type ShiftSummary } from '../../game/engine/score';
import { go, shiftName, startShift, useApp } from '../../game/store';
import { sound } from '../../audio/sound';
import { Badge } from '../Badge';
import { Coins, Key, Stars, Wires } from '../bits';
import { Tip } from '../Mags';

/** What Mags picks from your worst number. */
function advice(s: ShiftSummary): string {
  if (s.grade === 'news') return 'We are going to talk about calling people back on the number we have. For about an hour. Then you go again.';
  if (s.strikes) return 'Before the numbers: there was a policy strike. Speed never excuses that. Check who it is, get the approval, then click.';
  const weak = (
    [
      ['notes', s.notes, 'Your fixes are better than your notes. Write down what you saw, what you changed and who confirmed it. The next tech is often you.'],
      ['triage', s.triage, 'Work on your triage. How many people, and can they still work? Loud people and important people are not automatically P1.'],
      ['first', s.firstContact, 'Some of these came back. Ask yourself if you fixed the symptom or the cause, and have them try it before you hang up.'],
      ['sla', s.sla, 'Too many clocks ran out. Set the priorities first, then take the most urgent one. And never sit and watch a restart.'],
      ['csat', s.csat * 20, 'The fixes were fine, the calls were bumpy. A sentence like "I will find out what is doing this" costs a minute and saves a mood.'],
    ] as const
  ).reduce((a, b) => (b[1] < a[1] ? b : a));
  return weak[1] >= 95 ? 'I have nothing. Honestly. Do you want my job?' : weak[2];
}

export function Review({ summary }: { summary: ShiftSummary }) {
  const { progress, promoted, pay } = useApp();
  const root = useRef<HTMLElement>(null);
  const grade = GRADES[summary.grade];
  const at = weekOf(summary.shift);
  const following = at ? nextShift(progress, at.week, DAYS.findIndex((d) => d.id === at.day)) : null;
  const next = following ? daysOf(following.week)[following.index]! : null;

  useLayoutEffect(() => {
    if (!root.current || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const c = gsap.context(() => {
      gsap.from('.review-paper', { yPercent: 40, opacity: 0, duration: 0.6, ease: 'power3.out' });
      gsap.fromTo('.grade', { scale: 2.6, opacity: 0, rotate: 6 }, { scale: 1, opacity: 1, rotate: -2, duration: 0.26, ease: 'power4.in', delay: 0.6, onComplete: () => sound.stamp() });
      gsap.from('.metric', { x: -16, opacity: 0, duration: 0.3, stagger: 0.07, delay: 0.95 });
    }, root);
    return () => c.revert();
  }, []);

  const metrics: { label: string; value: string; note?: string }[] = [
    { label: 'Customer rating', value: `${summary.csat.toFixed(1)} of 5` },
    { label: 'Solved at first contact', value: `${summary.firstContact}%`, note: 'Real desks average about 70%' },
    { label: 'SLA met', value: `${summary.sla}%` },
    { label: 'Handle time', value: `${summary.handleTime} min`, note: 'Real desks average about 11 on the phone' },
    { label: 'Triage', value: `${summary.triage}%` },
    { label: 'Ticket notes', value: `${summary.notes}%` },
    ...(summary.strikes ? [{ label: 'Policy strikes', value: String(summary.strikes) }] : []),
  ];

  return (
    <main ref={root} className="review">
      <div className="review-paper">
        <p>Performance review, {shiftName(summary.shift)}</p>
        <h2 className={`grade ${summary.grade}`}>{grade.label}</h2>
        <p>{grade.line}</p>
        <p className="review-total">
          <b>{summary.points.toLocaleString('en-US')}</b> of {summary.max.toLocaleString('en-US')} points
        </p>
        {pay > 0 && <Coins n={pay} plus />}
        {promoted && (
          <section className="promoted" aria-label="Promotion">
            <Badge title={promoted.title} at={promoted.at} fresh />
            <div>
              <h3>New badge: {promoted.title}</h3>
              <p>{promoted.line}</p>
              {promoted.present && (
                <p>
                  <b>New in the basement:</b> {promoted.present.toLowerCase()}.
                </p>
              )}
              <p className="quiet">
                <b>In real life:</b> {promoted.real}
              </p>
            </div>
          </section>
        )}
        <Wires />
        <ul className="metrics">
          {metrics.map((m) => (
            <li key={m.label} className="metric">
              <span>
                {m.label}
                {m.note && <small>{m.note}</small>}
              </span>
              <b>{m.value}</b>
            </li>
          ))}
        </ul>
        <Tip text={advice(summary)} />
        <ul className="review-tickets">
          {summary.tickets.map((t) => (
            <li key={t.id}>
              <span>{ticketById(t.id).subject}</span>
              <Stars value={t.stars} size={14} />
              <b className="mono">{t.points}</b>
            </li>
          ))}
        </ul>

        <div className="stack">
          {contractDue(progress) && (
            <Key look="go" wide onClick={() => (sound.punch(), go('contract'))}>
              Nina has a contract for you
            </Key>
          )}
          {next && (
            <Key look="go" wide onClick={() => startShift(next.shift, next.title, next.line)}>
              On to {shiftName(next.shift)}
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
