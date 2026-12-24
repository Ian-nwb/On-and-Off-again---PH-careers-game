'use client';

import gsap from 'gsap';
import { useLayoutEffect, useRef, useState } from 'react';
import { hasServer, homepage } from '../../game/api';
import { contractDue, nextShift } from '../../game/career';
import { DAYS, daysOf, isRanked, weekOf } from '../../game/content/shifts';
import { ticketById } from '../../game/content/tickets';
import { GRADES, type ShiftSummary } from '../../game/engine/score';
import { getState, go, sendScores, setProgress, shiftName, startShift, toast, useApp } from '../../game/store';
import { sound } from '../../audio/sound';
import { Badge } from '../Badge';
import { Key, Stars, Wires } from '../bits';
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
  const { progress, promoted, sent: scores } = useApp();
  const root = useRef<HTMLElement>(null);
  const [initials, setInitials] = useState(progress.initials);
  const sent = scores[summary.shift];
  const grade = GRADES[summary.grade];
  const ranked = isRanked(summary.shift);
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

  const send = () => {
    const tag = initials.toUpperCase();
    if (tag.length !== 3) return;
    sound.punch();
    setProgress({ initials: tag, settings: { ...getState().progress.settings, share: true } });
    void sendScores();
  };

  const share = async () => {
    const row = summary.tickets.map((t) => (t.points >= 850 ? '🟩' : t.points >= 500 ? '🟨' : '🟥')).join('');
    const text = `Off & On Again, ${shiftName(summary.shift)}\n${grade.label}, ${summary.points.toLocaleString('en-US')} points\n${row}`;
    const url = homepage() || undefined;
    const all = url ? `${text}\n${url}` : text;
    try {
      if (navigator.share) return await navigator.share({ text, url });
    } catch (e) {
      // Closed by the player. Anything else means there is no share sheet here.
      if ((e as Error).name === 'AbortError') return;
    }
    try {
      await navigator.clipboard.writeText(all);
      toast('Copied', 'Paste it wherever you like.', 'good');
    } catch {
      toast('Could not copy that', 'A screenshot works as well.', 'bad');
    }
  };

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
        {promoted && (
          <section className="promoted" aria-label="Promotion">
            <Badge rank={promoted} fresh />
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

        {ranked && summary.grade !== 'news' && hasServer() && (
          <div className="initials">
            {progress.initials && progress.settings.share ? (
              <p role="status">
                {sent?.state === 'sent' ? (
                  <>
                    <b>
                      Place {sent.result.rank} of {sent.result.players}
                    </b>
                    {sent.result.points < summary.points || summary.shift.startsWith('daily:') ? `Your ${sent.result.points.toLocaleString('en-US')} points count.` : 'Checked and on the scoreboard'} as {progress.initials}, No. {sent.result.employee}.
                  </>
                ) : sent?.state === 'waiting' || sent?.state === 'refused' ? (
                  sent.why
                ) : (
                  'Sending your score.'
                )}
              </p>
            ) : (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  send();
                }}
              >
                <label htmlFor="initials">Three letters for the scoreboard</label>
                <div className="row">
                  <input
                    id="initials"
                    value={initials}
                    onChange={(e) => setInitials(e.target.value.toUpperCase().replace(/[^A-Z]/g, '').slice(0, 3))}
                    placeholder="AAA"
                    autoComplete="off"
                    autoCapitalize="characters"
                    spellCheck={false}
                    maxLength={3}
                  />
                  <Key type="submit" look="ink" disabled={initials.length !== 3}>
                    Send score
                  </Key>
                </div>
              </form>
            )}
          </div>
        )}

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
          <div className="row">
            <Key icon="share" onClick={() => void share()}>
              Share
            </Key>
            <Key onClick={() => (sound.key(), go('home'))}>Time card</Key>
          </div>
        </div>
      </div>
    </main>
  );
}
