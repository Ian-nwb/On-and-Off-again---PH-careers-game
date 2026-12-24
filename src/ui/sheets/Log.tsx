'use client';

import { useEffect, useRef } from 'react';
import { PEOPLE } from '../../game/content/people';
import { ticketById } from '../../game/content/tickets';
import type { Ticket } from '../../game/engine/types';
import { set } from '../../game/store';
import { sound } from '../../audio/sound';
import { Key, SheetFrame, time } from '../bits';

export function Log({ ticket }: { ticket: Ticket }) {
  const end = useRef<HTMLDivElement>(null);
  const def = ticketById(ticket.id);
  const close = () => (sound.key(), set({ sheet: null }));
  // The braces matter: scrolling returns a promise since Chrome 150, and React would call it as a cleanup.
  useEffect(() => {
    end.current?.scrollIntoView({ block: 'end' });
  }, []);
  return (
    <SheetFrame title="Conversation" onClose={close} tall>
      <h2>Conversation</h2>
      <ol className="log">
        {ticket.log.map((l, i) => (
          <li key={i} className={l.who}>
            <small>
              {time(l.at)} {l.who === 'user' ? (def.impostor || (def.unseen && ticket.verified !== 'strong') ? 'Caller' : PEOPLE[def.who].first) : l.who === 'you' ? 'You' : l.who === 'other' ? l.name : ''}
            </small>
            <p>{l.text}</p>
          </li>
        ))}
      </ol>
      <div ref={end} />
      <div className="stick">
        <Key wide onClick={close}>
          Back to work
        </Key>
      </div>
    </SheetFrame>
  );
}
