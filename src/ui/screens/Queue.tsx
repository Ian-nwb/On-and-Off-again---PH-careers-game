import gsap from 'gsap';
import { useLayoutEffect, useRef } from 'react';
import { PEOPLE, floorLabel } from '../../game/content/people';
import { ticketById } from '../../game/content/tickets';
import type { Shift } from '../../game/engine/types';
import { act, beginShift, isOpen, openTicket, set, shiftName, useApp } from '../../game/store';
import { sound } from '../../audio/sound';
import { CHANNELS, Key, PriorityChip, Sla, time } from '../bits';
import { Icon } from '../icons';
import { Tip } from '../Mags';
import { coach } from '../coach';

export function Hud({ shift }: { shift: Shift }) {
  const el = useRef<HTMLElement>(null);
  const shown = useRef(shift.clock);
  useLayoutEffect(() => {
    if (!el.current) return;
    const v = { m: shown.current };
    const jump = Math.abs(shift.clock - v.m);
    const t = gsap.to(v, {
      m: shift.clock,
      duration: Math.min(1.8, 0.25 + jump * 0.03),
      ease: 'power2.inOut',
      onUpdate: () => {
        shown.current = v.m;
        if (el.current) el.current.textContent = time(v.m);
      },
    });
    return () => void t.kill();
  }, [shift.clock]);
  return (
    <div className="hud">
      <div className="hud-clock">
        <b ref={el}>{time(shown.current)}</b>
        <span>{shiftName(shift.shift)}</span>
      </div>
      <button type="button" className="round" aria-label="Pause" onClick={() => (sound.key(), set({ sheet: { kind: 'menu' } }))}>
        <Icon name="menu" />
      </button>
    </div>
  );
}

function Splash() {
  const { intro, shift } = useApp();
  if (!intro || !shift) return null;
  return (
    <div className="splash">
      <p>{shiftName(shift.shift)}</p>
      <h2>{intro.title}</h2>
      <p>{intro.line}</p>
      {intro.twist && (
        <p className="twist">
          <b>{intro.twist.name}</b> {intro.twist.line}
        </p>
      )}
      <Key look="go" onClick={() => (sound.key(), beginShift())}>
        Sit down
      </Key>
    </div>
  );
}

/** The tower and the pile of paper under it. */
export function Queue({ shift }: { shift: Shift }) {
  const app = useApp();
  const rail = useRef<HTMLDivElement>(null);
  const open = shift.tickets.filter((t) => isOpen(t) && !t.parent);
  const ready = open.filter((t) => !t.waiting);
  const rank = (id: string) => {
    const t = open.find((x) => x.id === id)!;
    return t.waiting ? 90 : t.triage ? t.triage.priority : 0;
  };
  const sorted = [...open].sort((a, b) => rank(a.id) - rank(b.id) || a.arrivedAt - b.arrivedAt);
  const next = Math.min(...shift.upcoming.map((u) => u.at), ...open.filter((t) => t.waiting).map((t) => t.waiting!.until));
  const tip = coach(app);
  const count = open.length;

  useLayoutEffect(() => {
    if (!rail.current || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const last = rail.current.querySelector('.ticket-card.fresh');
    if (last) gsap.from(last, { y: 90, rotate: 5, opacity: 0, duration: 0.55, ease: 'back.out(1.7)' });
    rail.current.scrollTo({ left: 0, behavior: 'smooth' });
  }, [count]);

  if (app.intro) {
    return (
      <main className="queue">
        <Splash />
      </main>
    );
  }

  return (
    <main className="queue">
      <Hud shift={shift} />
      <div className="queue-foot">
        {tip && <Tip text={tip} />}
        {ready.length === 0 && shift.upcoming.length + open.length > 0 && (
          <div className="calm">
            <Icon name="coffee" size={30} />
            <p>
              <b>{open.length ? 'Everything is waiting on somebody else.' : 'The queue is empty.'}</b>
              {open.length ? 'Use the time, or let it pass.' : 'Enjoy it. It never lasts.'}
            </p>
            <Key look="go" onClick={() => (sound.whoosh(), act({ t: 'skip' }))}>
              Skip to {time(next)}
            </Key>
          </div>
        )}
        <div ref={rail} className="rail" aria-label="Ticket queue">
          {sorted.map((t) => {
            const def = ticketById(t.id);
            const p = PEOPLE[def.who];
            return (
              <button key={t.id} type="button" data-guide="card" className={`ticket-card${t.triage ? ` p${t.triage.priority}` : ' fresh'}${t.waiting ? ' waiting' : ''}`} onClick={() => openTicket(t.id)}>
                <span className="card-top">
                  <Icon name={CHANNELS[def.channel].icon} size={18} />
                  <b>{def.impostor || def.unseen ? 'Unknown caller' : p.name}</b>
                  <span>{def.unseen ? '' : p.floor === 'remote' ? 'Remote' : floorLabel(p.floor).split(' ')[0]}</span>
                </span>
                <strong>{def.subject}</strong>
                <span className="card-foot">
                  {t.waiting ? (
                    <span className="quiet">
                      {t.waiting.note}, {Math.max(1, t.waiting.until - shift.clock)} min
                    </span>
                  ) : t.triage ? (
                    <>
                      <PriorityChip priority={t.triage.priority} />
                      <Sla shift={shift} ticket={t} />
                    </>
                  ) : (
                    <span className="new">New. Read it and set the priority</span>
                  )}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </main>
  );
}
