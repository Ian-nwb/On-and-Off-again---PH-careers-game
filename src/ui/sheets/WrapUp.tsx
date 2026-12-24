import { useState } from 'react';
import { TEAM_NAMES } from '../../game/content/people';
import { ticketById } from '../../game/content/tickets';
import type { TeamId, Ticket } from '../../game/engine/types';
import { act, haptic, set } from '../../game/store';
import { sound } from '../../audio/sound';
import { Key, SheetFrame } from '../bits';

const TEAM_LINES: Record<TeamId, string> = {
  network: 'Switches, Wi-Fi, internet',
  security: 'Attacks, stolen accounts, lost devices',
  systems: 'Servers, updates, Microsoft 365',
  facilities: 'Desks, doors, coffee machines',
};

/** Close it or hand it over. Either way somebody has to write a note. */
export function WrapUp({ ticket }: { ticket: Ticket }) {
  const def = ticketById(ticket.id);
  const [how, setHow] = useState<'resolve' | 'escalate' | null>(null);
  const [team, setTeam] = useState<TeamId | null>(null);
  const [note, setNote] = useState<number | null>(null);
  const close = () => (sound.key(), set({ sheet: null }));
  const untested = !def.noTest && ticket.tested !== 'pass';
  const ready = note !== null && (how === 'resolve' || (how === 'escalate' && team));

  const send = () => {
    if (!ready) return;
    sound.stamp();
    haptic(35);
    if (how === 'resolve') act({ t: 'resolve', note: note! });
    else act({ t: 'escalate', team: team!, note: note! });
  };

  return (
    <SheetFrame title="Finish the ticket" onClose={close} tall>
      <h2>Finish the ticket</h2>
      <div className="choice" role="radiogroup" aria-label="How does it end?">
        <Key data-guide="solved" role="radio" aria-checked={how === 'resolve'} aria-pressed={how === 'resolve'} onClick={() => (sound.key(), setHow('resolve'))}>
          It is solved
        </Key>
        <Key role="radio" aria-checked={how === 'escalate'} aria-pressed={how === 'escalate'} onClick={() => (sound.key(), setHow('escalate'))}>
          Pass it on
        </Key>
      </div>

      {how === 'resolve' && untested && (
        <p className="note bad">
          {ticket.tested === 'fail' ? 'It did not work when they tried it.' : 'Nobody has tried it yet.'} You can still close it. People who do that get called back.
        </p>
      )}

      {how === 'escalate' && (
        <div className="teams" role="radiogroup" aria-label="Which team?">
          {(Object.keys(TEAM_NAMES) as TeamId[]).map((t) => (
            <button key={t} type="button" role="radio" aria-checked={team === t} onClick={() => (sound.key(), setTeam(t))}>
              <b>{TEAM_NAMES[t]}</b>
              <span>{TEAM_LINES[t]}</span>
            </button>
          ))}
        </div>
      )}

      {how && (
        <>
          <h3>Which note do you leave?</h3>
          <div className="notes" data-guide="notes" role="radiogroup" aria-label="Ticket note">
            {ticket.noteOrder.map((i) => (
              <button key={i} type="button" role="radio" aria-checked={note === i} onClick={() => (sound.key(), setNote(i))}>
                {def.notes[i]!.text}
              </button>
            ))}
          </div>
          <div className="stick">
            <Key data-guide="close" look="go" wide disabled={!ready} onClick={send}>
              {how === 'resolve' ? 'Close the ticket' : team ? `Send it to ${TEAM_NAMES[team]}` : 'Choose a team'}
            </Key>
          </div>
        </>
      )}
    </SheetFrame>
  );
}
