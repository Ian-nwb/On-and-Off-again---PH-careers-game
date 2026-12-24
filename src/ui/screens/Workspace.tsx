import gsap from 'gsap';
import { useEffect, useLayoutEffect, useRef } from 'react';
import { ticketById } from '../../game/content/tickets';
import type { Shift, Ticket } from '../../game/engine/types';
import { type Tool, act, isOpen, openTool, set, useApp } from '../../game/store';
import { sound } from '../../audio/sound';
import { Key, PriorityChip, Sla, time } from '../bits';
import { Icon, type IconName } from '../icons';
import { Tip } from '../Mags';
import { Speech } from '../Speech';
import { coach } from '../coach';
import { BenchPanel } from '../panels/Bench';
import { Directory } from '../panels/Directory';
import { Kb } from '../panels/Kb';
import { Mail } from '../panels/Mail';
import { Remote } from '../panels/Remote';
import { Status } from '../panels/Status';
import { Talk } from '../panels/Talk';
import { Terminal } from '../panels/Terminal';

/** One ticket: the person above, your tools below. */
export function Workspace({ shift, ticket }: { shift: Shift; ticket: Ticket }) {
  const app = useApp();
  const def = ticketById(ticket.id);
  const panel = useRef<HTMLDivElement>(null);
  const others = shift.tickets.filter((t) => t.id !== ticket.id && isOpen(t) && !t.parent && !t.waiting).length;
  const tip = coach(app);

  const tools: { id: Tool; icon: IconName; label: string }[] = [
    { id: 'talk', icon: 'talk', label: 'Talk' },
    ...(ticket.world.mail ? [{ id: 'mail' as const, icon: 'mail' as const, label: 'Email' }] : []),
    ...(ticket.world.bench ? [{ id: 'bench' as const, icon: 'bench' as const, label: ticket.world.bench.kind === 'pc' ? 'Bench' : 'On site' }] : []),
    { id: 'remote', icon: 'remote', label: 'PC' },
    { id: 'terminal', icon: 'terminal', label: 'Terminal' },
    { id: 'directory', icon: 'directory', label: 'Directory' },
    { id: 'status', icon: 'status', label: 'Status' },
    { id: 'kb', icon: 'kb', label: 'Runbook' },
  ];

  useEffect(() => {
    panel.current?.scrollTo({ top: 0 });
  }, [app.tool, ticket.id]);

  useLayoutEffect(() => {
    if (!panel.current || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    gsap.fromTo(panel.current, { y: 14, opacity: 0.4 }, { y: 0, opacity: 1, duration: 0.24, ease: 'power2.out', clearProps: 'transform' });
  }, [app.tool]);

  const waiting = ticket.waiting;
  return (
    <main className={`work${app.tool === 'bench' ? ' at-bench' : app.tool === 'talk' || waiting ? '' : ' at-tool'}`}>
      <div className="work-top">
        <button type="button" className="round" aria-label="Back to the queue" onClick={() => (sound.whoosh(), act({ t: 'leave' }))}>
          <Icon name="back" />
          {others > 0 && <span className="count">{others}</span>}
        </button>
        <span className="work-meta">
          <b className="mono">{time(shift.clock)}</b>
          {ticket.triage && <PriorityChip priority={ticket.triage.priority} />}
          <Sla shift={shift} ticket={ticket} short />
        </span>
        <button type="button" className="round" aria-label="Pause" onClick={() => (sound.key(), set({ sheet: { kind: 'menu' } }))}>
          <Icon name="menu" />
        </button>
      </div>

      <div className="work-stage" aria-hidden="true" />

      <div className="work-body">
        {app.tool !== 'bench' && <Speech key={ticket.id} ticket={ticket} />}
        <nav className="dock" data-guide="dock" aria-label="Tools">
          {tools.map((t) => (
            <button key={t.id} type="button" aria-pressed={app.tool === t.id} onClick={() => openTool(t.id)}>
              <Icon name={t.icon} />
              {t.label}
            </button>
          ))}
        </nav>
        {tip && <Tip text={tip} />}
        <div ref={panel} className="panel" tabIndex={-1}>
          {waiting ? (
            <div className="connect">
              <Icon name="clock" size={52} />
              <h3>{waiting.note}</h3>
              <p>
                {waiting.until - shift.clock} min left. {others > 0 ? 'Somebody else needs you in the meantime.' : 'Nobody else is waiting for you right now.'}
              </p>
              {others > 0 && (
                <Key look="go" onClick={() => (sound.whoosh(), act({ t: 'leave' }))}>
                  Take another ticket
                </Key>
              )}
              <Key look={others > 0 ? 'plain' : 'go'} onClick={() => (sound.key(), act({ t: 'skip' }))}>
                Wait {waiting.until - shift.clock} min
              </Key>
            </div>
          ) : (
            <>
              {app.tool === 'talk' && <Talk key={ticket.id} shift={shift} ticket={ticket} />}
              {app.tool === 'directory' && <Directory key={ticket.id} ticket={ticket} />}
              {app.tool === 'terminal' && <Terminal key={ticket.id} ticket={ticket} />}
              {app.tool === 'remote' && <Remote key={ticket.id} ticket={ticket} />}
              {app.tool === 'status' && <Status ticket={ticket} />}
              {app.tool === 'kb' && <Kb key={ticket.id} ticket={ticket} />}
              {app.tool === 'mail' && ticket.world.mail && <Mail ticket={ticket} />}
              {app.tool === 'bench' && ticket.world.bench && <BenchPanel ticket={ticket} />}
            </>
          )}
        </div>
        {!waiting && (
          <div className="work-foot">
            {(!def.noTest || (def.unseen && ticket.verified !== 'fail')) && (
              <Key data-guide="test" cost={1} onClick={() => (sound.key(), set({ tool: app.tool === 'bench' ? 'talk' : app.tool }), act({ t: 'test' }))}>
                Have them try it
              </Key>
            )}
            <Key data-guide="finish" look={ticket.tested === 'pass' || (def.noTest && !def.unseen) || ticket.verified === 'fail' ? 'go' : 'plain'} onClick={() => (sound.key(), set({ sheet: { kind: 'wrap' } }))}>
              Finish
            </Key>
          </div>
        )}
      </div>
    </main>
  );
}
