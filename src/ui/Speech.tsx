'use client';

import { useEffect, useState } from 'react';
import { sound } from '../audio/sound';
import { ticketById } from '../game/content/tickets';
import { PEOPLE } from '../game/content/people';
import type { Ticket } from '../game/engine/types';
import { stage } from '../game/stage';
import { set } from '../game/store';

const SPEED = 46; // characters per second

/** What was said last, typed out with a voice. Tap for the whole conversation. */
export function Speech({ ticket }: { ticket: Ticket }) {
  const index = ticket.log.findLastIndex((l) => l.who === 'user' || l.who === 'other');
  const line = ticket.log[index]!;
  const def = ticketById(ticket.id);
  const person = PEOPLE[def.who];
  /** Whoever is talking, it is not the person on file. */
  const stranger = !!def.impostor || (!!def.unseen && ticket.verified !== 'strong');
  const [shown, setShown] = useState(0);
  const key = `${ticket.id}:${index}`;

  useEffect(() => {
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (calm) {
      setShown(line.text.length);
      return;
    }
    setShown(0);
    // A stranger's voice does not move Arturo's mouth. Sharp eyes will notice.
    const onStage = line.who === 'user' ? !stranger : !!line.name?.startsWith(person.name);
    if (onStage) stage.world?.talk(def.who, line.text.length / SPEED);
    const from = performance.now();
    let frame = 0;
    let voiced = 0;
    const tick = (now: number) => {
      const n = Math.min(line.text.length, Math.max(0, Math.floor(((now - from) / 1000) * SPEED)));
      setShown(n);
      if (n - voiced >= 4) {
        voiced = n;
        if (/[a-z0-9]/i.test(line.text[n - 1] ?? '')) sound.blip(line.who === 'user' ? person.voice * (stranger ? 0.8 : 1) : 170);
      }
      if (n < line.text.length) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(frame);
      stage.world?.hush(def.who);
    };
    // Lines are only ever added, so the key says it all.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  const lastSys = ticket.log.slice(index + 1).findLast((l) => l.who === 'sys') ?? (ticket.log.at(-1)?.who === 'sys' ? ticket.log.at(-1) : null);
  const who = line.who === 'other' ? line.name : stranger ? 'Caller, unknown number' : person.name;

  return (
    <div className="speech">
      <button type="button" className={`bubble${line.who === 'other' ? ' other' : stranger ? ' stranger' : ''}`} onClick={() => set({ sheet: { kind: 'log' } })} aria-label="Open the whole conversation">
        <b>{who}</b>
        <span aria-live="polite">
          {line.text.slice(0, shown)}
          <span className="unsaid" aria-hidden="true">
            {line.text.slice(shown)}
          </span>
        </span>
      </button>
      {lastSys && (
        <p className="ledger" role="status">
          {lastSys.text}
        </p>
      )}
    </div>
  );
}
