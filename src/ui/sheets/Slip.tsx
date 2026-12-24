'use client';

import gsap from 'gsap';
import { useLayoutEffect, useRef } from 'react';
import { PEOPLE } from '../../game/content/people';
import { ticketById } from '../../game/content/tickets';
import type { Outcome, Shift, Ticket } from '../../game/engine/types';
import { dismissSlip, useApp } from '../../game/store';
import { sound } from '../../audio/sound';
import { Key, SheetFrame, Stars, Wires } from '../bits';
import { Icon } from '../icons';

const HEADLINES: Record<Outcome, string> = {
  solved: 'Solved',
  symptom: 'Solved, for now',
  unsolved: 'Not solved',
  escalated: 'In good hands',
  misrouted: 'Wrong team',
  needless: 'It came back',
  linked: 'Solved with the other one',
  handover: 'Left for the night shift',
  breach: 'You let them in',
};

const BREACH =
  'Twenty minutes later the caller was in payroll. An hour later every supplier had been sent a new bank account. The first question in the investigation was: who moved the MFA?';

/** The receipt after every ticket: what it scored, what happened, what to take to the real job. */
export function Slip({ shift, ticket }: { shift: Shift; ticket: Ticket }) {
  const { stats } = useApp();
  const root = useRef<HTMLDivElement>(null);
  const def = ticketById(ticket.id);
  const r = ticket.result!;
  const first = PEOPLE[def.who].first;
  const crowd = stats?.[def.variant ?? ticket.id];
  const breach = r.outcome === 'breach';

  useLayoutEffect(() => {
    const el = root.current;
    if (!el || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    sound.print();
    const scope = gsap.context(() => {
      const total = { n: 0 };
      const counter = el.querySelector('.slip-total b')!;
      gsap
        .timeline()
        .from('.slip-star .star', { scale: 0, rotate: -90, duration: 0.4, ease: 'back.out(3)', stagger: 0.11 }, 0.25)
        .from('.slip-lines li', { x: -14, opacity: 0, duration: 0.22, stagger: 0.05 }, 0.45)
        .to(total, { n: r.points, duration: 0.9, ease: 'power2.out', onUpdate: () => void (counter.textContent = Math.round(total.n).toLocaleString('en-US')) }, 0.35);
      for (let i = 0; i < r.stars; i++) gsap.delayedCall(0.3 + i * 0.11, () => sound.star(i));
    }, el);
    return () => scope.revert();
  }, [ticket.id, r.points, r.stars]);

  return (
    <SheetFrame title={HEADLINES[r.outcome]} tall className={breach ? 'breach' : ''}>
      <div ref={root} className="slip">
        <p className="mono">
          #{ticket.no} {def.subject}
        </p>
        <h2>{HEADLINES[r.outcome]}</h2>
        <div className="slip-top">
          <span className="slip-star">
            <Stars value={r.stars} size={28} />
          </span>
          <span className="slip-total">
            <b>{r.points.toLocaleString('en-US')}</b> of 1,000
          </span>
        </div>
        {breach && <p className="aftermath">{BREACH}</p>}
        {!breach && r.aftermath && <p className="aftermath">{r.aftermath}</p>}

        {!breach && (
          <ul className="slip-lines">
            {r.lines.map((l) => (
              <li key={l.label} className={l.points < 0 ? 'minus' : l.points >= l.max ? 'full' : l.points === 0 ? 'zero' : ''}>
                <span>{l.label}</span>
                <b className="mono">
                  {l.points > 0 ? '+' : ''}
                  {l.points}
                </b>
                {l.note && <small>{l.note}</small>}
              </li>
            ))}
          </ul>
        )}
        {crowd && crowd.plays >= 10 && (
          <p className="quiet">
            {Math.round((crowd.solved / crowd.plays) * 100)}% of players get this one right.
          </p>
        )}

        <Wires />
        <section className="lesson">
          <h3>{def.debrief.title}</h3>
          <p>{def.debrief.body}</p>
        </section>
        <details className="section ask-you">
          <summary>
            <Icon name="mic" size={20} />
            {def.interview.q}
            <Icon name="chevron" size={18} />
          </summary>
          <p className="quiet">An interviewer wants to hear:</p>
          <ul>
            {def.interview.hits.map((h) => (
              <li key={h}>{h}</li>
            ))}
          </ul>
        </details>
      </div>
      <div className="stick">
        <Key look="go" wide onClick={dismissSlip}>
          {shift.over ? 'See your review' : r.outcome === 'solved' ? `Bye, ${first}` : 'Back to the queue'}
        </Key>
      </div>
    </SheetFrame>
  );
}
