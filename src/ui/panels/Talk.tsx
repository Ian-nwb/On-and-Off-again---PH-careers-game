import { useState } from 'react';
import { ticketById } from '../../game/content/tickets';
import { PEOPLE } from '../../game/content/people';
import type { Shift, Ticket, VerifyHow } from '../../game/engine/types';
import { act, haptic, isOpen, nameOf } from '../../game/store';
import { sound } from '../../audio/sound';
import { Icon } from '../icons';
import { Key } from '../bits';
import { SpellPad } from './Spell';

const press = (f: () => void) => () => {
  sound.key();
  haptic(8);
  f();
};

export function Talk({ shift, ticket }: { shift: Shift; ticket: Ticket }) {
  const def = ticketById(ticket.id);
  const person = PEOPLE[def.who];
  const [checking, setChecking] = useState(false);
  const [linking, setLinking] = useState(false);
  const spell = ticket.world.spell;
  if (spell && !spell.done) return <SpellPad spell={spell} voice={person.voice} who={def.who} />;

  const asks = def.asks.filter((a) => !ticket.asked.includes(a.id) && (!a.when || a.when(ticket, ticket.world)));
  const others = shift.tickets.filter((t) => t.id !== ticket.id && isOpen(t) && !t.parent);
  const settled = ticket.verified === 'strong' || ticket.verified === 'fail';
  const checks: { how: VerifyHow; text: string; cost: number }[] = [
    { how: 'callback', text: `Call back ${person.phone}, the number on file`, cost: 2 },
    { how: 'push', text: 'Send a prompt to their authenticator app', cost: 1 },
    { how: 'manager', text: person.manager ? `Ask ${PEOPLE[person.manager].name}, their manager` : 'Ask someone who is with them', cost: 8 },
    { how: 'facts', text: 'Ask for employee number and birthday', cost: 1 },
  ];

  return (
    <div className="talk">
      <div className="asks">
        {asks.map((a) => (
          <Key key={a.id} data-guide={`ask-${a.id}`} look="soft" wide cost={a.cost ?? 1} onClick={press(() => act({ t: 'ask', q: a.id }))}>
            {a.say}
          </Key>
        ))}
        {asks.length === 0 && <p className="quiet">You have asked everything you can think of.</p>}
      </div>

      <div className={`verify ${ticket.verified}`}>
        <Icon name="shield" />
        {ticket.verified === 'strong' && <p>{def.channel === 'walkup' ? `${person.first} is standing in front of you.` : `This is ${person.first}. Checked.`}</p>}
        {ticket.verified === 'fail' && <p>The caller is not {person.name}.</p>}
        {!settled && (
          <>
            <p>{ticket.verified === 'weak' ? 'Weak check only. Not enough for passwords or MFA.' : `You have not checked that this is ${person.first}.`}</p>
            <Key onClick={press(() => setChecking(!checking))} aria-expanded={checking}>
              {checking ? 'Not now' : 'Check'}
            </Key>
          </>
        )}
      </div>
      {checking && !settled && (
        <div className="asks inset">
          {checks
            .filter((c) => !ticket.asked.includes(`verify:${c.how}`))
            .map((c) => (
              <Key key={c.how} look="soft" wide cost={c.cost} onClick={press(() => act({ t: 'verify', how: c.how }))}>
                {c.text}
              </Key>
            ))}
        </div>
      )}

      {ticket.clues.length > 0 && (
        <section className="known">
          <h3>What you know</h3>
          <ul>
            {ticket.clues.map((c) => (
              <li key={c}>{c}</li>
            ))}
          </ul>
        </section>
      )}

      <div className="row">
        {shift.twist !== 'no-mags' && (
          <Key icon="bulb" cost={2} onClick={press(() => act({ t: 'hint' }))}>
            Ask Mags
          </Key>
        )}
        {others.length > 0 && (
          <Key icon="link" onClick={press(() => setLinking(!linking))} aria-expanded={linking}>
            Same problem as...
          </Key>
        )}
      </div>
      {linking && (
        <div className="asks inset">
          {others.map((t) => (
            <Key
              key={t.id}
              look="soft"
              wide
              cost={1}
              onClick={press(() => {
                act({ t: 'link', id: t.id });
                setLinking(false);
              })}
            >
              {nameOf(t.id).first}: {ticketById(t.id).subject}
            </Key>
          ))}
        </div>
      )}
    </div>
  );
}
