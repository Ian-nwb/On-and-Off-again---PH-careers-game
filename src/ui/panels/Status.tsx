'use client';

import type { Ticket } from '../../game/engine/types';
import { act } from '../../game/store';
import { sound } from '../../audio/sound';
import { Key } from '../bits';

const ORDER = { bad: 0, warn: 1, ok: 2, mute: 3 } as const;

/** The wallboard in the basement. Red things float to the top. */
export function Status({ ticket }: { ticket: Ticket }) {
  const rows = [...ticket.world.status].sort((a, b) => ORDER[a.tone] - ORDER[b.tone]);
  return (
    <div className="status">
      <ul>
        {rows.map((r) => (
          <li key={r.id} className={r.tone}>
            <b>{r.name}</b>
            <span>{r.text}</span>
          </li>
        ))}
      </ul>
      {ticket.major ? (
        <p className="note bad">Major incident declared. Updates go out from this ticket.</p>
      ) : (
        <Key
          look="warn"
          icon="alert"
          wide
          cost={1}
          onClick={() => {
            sound.key();
            act({ t: 'major' });
          }}
        >
          Declare a major incident
        </Key>
      )}
    </div>
  );
}
