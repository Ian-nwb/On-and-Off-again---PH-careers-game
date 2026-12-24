import gsap from 'gsap';
import { useLayoutEffect, useRef } from 'react';
import { PEOPLE, floorLabel } from '../../game/content/people';
import { ticketById } from '../../game/content/tickets';
import { IMPACT_NAMES, MATRIX, PRIORITY_NAMES, URGENCY_NAMES } from '../../game/engine/rules';
import type { Level, Shift, Ticket } from '../../game/engine/types';
import { stage } from '../../game/stage';
import { act, pickUp, set } from '../../game/store';
import { sound } from '../../audio/sound';
import { CHANNELS, Key, SheetFrame, Sla, time } from '../bits';
import { Icon } from '../icons';

const LEVELS: Level[] = [1, 2, 3];

/** The paper ticket: read it, stamp a priority on it, pick it up. */
export function TicketSheet({ shift, ticket }: { shift: Shift; ticket: Ticket }) {
  const def = ticketById(ticket.id);
  const p = PEOPLE[def.who];
  const channel = CHANNELS[def.channel];
  const stamp = useRef<HTMLDivElement>(null);
  const paper = useRef<HTMLDivElement>(null);
  const close = () => (sound.key(), set({ sheet: null }));

  const press = (impact: Level, urgency: Level) => {
    if (!act({ t: 'triage', id: ticket.id, impact, urgency })) return;
    stage.world?.shake(0.05);
  };

  useLayoutEffect(() => {
    if (!ticket.triage || !stamp.current || !paper.current) return;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    gsap.fromTo(stamp.current, { scale: 3.2, opacity: 0, rotate: 8 }, { scale: 1, opacity: 1, rotate: -9, duration: 0.24, ease: 'power4.in' });
    gsap.fromTo(paper.current, { y: 0 }, { y: 7, duration: 0.06, delay: 0.23, yoyo: true, repeat: 1 });
  }, [ticket.triage]);

  return (
    <SheetFrame title={`Ticket ${ticket.no}`} onClose={close} tall={!ticket.triage}>
      <div ref={paper} className={`paper${ticket.triage ? ' stamped' : ''}`}>
        <div className="paper-top">
          <span className="mono">#{ticket.no}</span>
          <span className="with-icon">
            <Icon name={channel.icon} size={17} /> {channel.label}
          </span>
          <span className="mono">{time(ticket.arrivedAt)}</span>
        </div>
        <h2>{def.subject}</h2>
        <p className="body">{def.body}</p>
        <p className="from">
          <b>{def.impostor || def.unseen ? `Says: ${p.name}` : p.name}</b>
          <span>{def.callerId ? `Calling from ${def.callerId.toLowerCase()}` : `${p.role}, ${floorLabel(p.floor)}`}</span>
        </p>
        {ticket.triage && (
          <div ref={stamp} className={`stamp p${ticket.triage.priority}`}>
            P{ticket.triage.priority}
            <small>{PRIORITY_NAMES[ticket.triage.priority]}</small>
          </div>
        )}
      </div>

      {!ticket.triage ? (
        <div className="matrix" data-guide="matrix" role="group" aria-label="Set the priority">
          <span className="axis-y">How many people?</span>
          <span className="axis-x">How bad is it for them?</span>
          {LEVELS.map((u) => (
            <span key={u} className="col">
              {URGENCY_NAMES[u]}
            </span>
          ))}
          {LEVELS.map((i) => (
            <div key={i} className="matrix-row">
              <span className="rowname">{IMPACT_NAMES[i]}</span>
              {LEVELS.map((u) => (
                <button key={u} type="button" className={`cell p${MATRIX[i][u]}`} onClick={() => press(i, u)} aria-label={`${IMPACT_NAMES[i]}, ${URGENCY_NAMES[u]}: priority ${MATRIX[i][u]}`}>
                  P{MATRIX[i][u]}
                </button>
              ))}
            </div>
          ))}
        </div>
      ) : (
        <>
          <p className={`verdict ${ticket.triage.right}`}>
            <b>{ticket.triage.right === 'yes' ? 'Right call.' : ticket.triage.right === 'near' ? 'Close.' : 'Not quite.'}</b> {def.triageWhy}
          </p>
          <Sla shift={shift} ticket={ticket} />
          {ticket.parent ? (
            <p className="note">Linked to another ticket. It closes together with that one.</p>
          ) : (
            <div className="row stick">
              <Key onClick={close}>Back to the queue</Key>
              <Key look="go" data-guide="pickup" icon={def.channel === 'phone' ? 'phone' : undefined} onClick={() => pickUp(ticket.id)}>
                {def.channel === 'phone' ? 'Pick up' : def.channel === 'walkup' ? 'Say hello' : 'Reply'}
              </Key>
            </div>
          )}
        </>
      )}
    </SheetFrame>
  );
}
