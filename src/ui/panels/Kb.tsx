'use client';

import { useState } from 'react';
import { KB, KB_ORDER } from '../../game/content/kb';
import { ticketById } from '../../game/content/tickets';
import type { Ticket } from '../../game/engine/types';
import { act } from '../../game/store';
import { sound } from '../../audio/sound';
import { Icon } from '../icons';

export function ArticleView({ id }: { id: string }) {
  const a = KB[id]!;
  return (
    <article className="article">
      <h3>{a.title}</h3>
      <ol>
        {a.steps.map((s) => (
          <li key={s}>{s}</li>
        ))}
      </ol>
      {a.tip && <p className="tip">{a.tip}</p>}
      {a.commands && (
        <ul className="mono commands">
          {a.commands.map((c) => (
            <li key={c}>{c}</li>
          ))}
        </ul>
      )}
    </article>
  );
}

/** Search results are what a real knowledge base gives you: one right answer and three neighbours. */
export function Kb({ ticket }: { ticket: Ticket }) {
  const [open, setOpen] = useState<string | null>(null);
  const [all, setAll] = useState(false);
  const def = ticketById(ticket.id);
  // Sorted by title, so the order gives nothing away.
  const hits = [...def.kb].sort((a, b) => KB[a]!.title.localeCompare(KB[b]!.title));
  const list = all ? KB_ORDER : hits;

  if (open) {
    return (
      <div className="kb">
        <button type="button" className="crumb" onClick={() => (sound.key(), setOpen(null))}>
          <Icon name="back" size={18} /> All results
        </button>
        <ArticleView id={open} />
      </div>
    );
  }
  return (
    <div className="kb">
      <p className="quiet">{all ? `${list.length} articles` : `4 results for "${def.subject.toLowerCase()}"`}</p>
      <ul className="results">
        {list.map((id) => (
          <li key={id}>
            <button
              type="button"
              onClick={() => {
                sound.key();
                act({ t: 'kb', id });
                setOpen(id);
              }}
            >
              <b>{KB[id]!.title}</b>
              <span>{KB[id]!.when}</span>
              {!ticket.read.includes(id) && <i>1 min to read</i>}
            </button>
          </li>
        ))}
      </ul>
      <button type="button" className="crumb" onClick={() => (sound.key(), setAll(!all))}>
        {all ? 'Back to the search results' : 'Browse the whole runbook'}
      </button>
    </div>
  );
}
