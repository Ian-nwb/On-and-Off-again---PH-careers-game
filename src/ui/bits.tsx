import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { useEffect, useRef } from 'react';
import { MATRIX, PRIORITY_NAMES, SLA } from '../game/engine/rules';
import { ticketById } from '../game/content/tickets';
import type { Channel, Priority, Shift, Ticket } from '../game/engine/types';
import { Icon, type IconName, Star } from './icons';

export const time = (minutes: number) => `${String(Math.floor(minutes / 60)).padStart(2, '0')}:${String(Math.floor(minutes) % 60).padStart(2, '0')}`;

type KeyProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  look?: 'plain' | 'go' | 'warn' | 'ink' | 'soft';
  icon?: IconName;
  /** In-game minutes this will cost. */
  cost?: number;
  wide?: boolean;
};

/** Every action in the game is a keycap: it has a side, and it goes down. */
export function Key({ look = 'plain', icon, cost, wide, children, className = '', ...rest }: KeyProps) {
  return (
    <button type="button" className={`key ${look}${wide ? ' wide' : ''} ${className}`} {...rest}>
      {icon && <Icon name={icon} size={20} />}
      <span className="key-text">{children}</span>
      {cost !== undefined && cost > 0 && <span className="key-cost">{cost} min</span>}
    </button>
  );
}

export function Stars({ value, size, of = 5 }: { value: number; size?: number; of?: number }) {
  return (
    <span className="stars" role="img" aria-label={`${value} of ${of} stars`}>
      {[1, 2, 3, 4, 5].slice(0, of).map((n) => (
        <Star key={n} on={n <= value} size={size} />
      ))}
    </span>
  );
}

export function PriorityChip({ priority }: { priority: Priority }) {
  return (
    <span className={`chip p${priority}`}>
      P{priority}
      <i>{PRIORITY_NAMES[priority]}</i>
    </span>
  );
}

export const CHANNELS: Record<Channel, { icon: IconName; label: string }> = {
  phone: { icon: 'phone', label: 'On the phone' },
  chat: { icon: 'talk', label: 'Chat' },
  email: { icon: 'mail', label: 'Email' },
  portal: { icon: 'portal', label: 'Web form' },
  walkup: { icon: 'walkup', label: 'At your counter' },
};

/** Time left before the SLA breaks, based on the priority the player set. */
export function slaLeft(s: Shift, t: Ticket): { left: number; of: number; what: string } | null {
  if (!t.triage) return null;
  const rule = SLA[t.triage.priority];
  if (t.touchedAt === null) return { left: rule.respond - (s.clock - t.arrivedAt), of: rule.respond, what: 'to pick up' };
  return { left: rule.resolve - (s.clock - t.arrivedAt - t.waitedMinutes), of: rule.resolve, what: 'to solve' };
}

export function Sla({ shift, ticket, short }: { shift: Shift; ticket: Ticket; short?: boolean }) {
  const sla = slaLeft(shift, ticket);
  if (!sla) return null;
  const k = Math.max(0, Math.min(1, sla.left / sla.of));
  const late = sla.left < 0;
  return (
    <span className={`sla${late ? ' late' : k < 0.34 ? ' hot' : ''}`}>
      <span className="sla-bar">
        <span style={{ transform: `scaleX(${late ? 1 : k})` }} />
      </span>
      {late ? `${-sla.left} min late` : short ? `${sla.left} min` : `${sla.left} min ${sla.what}`}
    </span>
  );
}

export const priorityOf = (id: string): Priority => MATRIX[ticketById(id).triage[0]][ticketById(id).triage[1]];

/** Bottom sheet with focus handling. */
export function SheetFrame({ title, onClose, children, tall, className = '' }: { title: string; onClose?: () => void; children: ReactNode; tall?: boolean; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const before = document.activeElement as HTMLElement | null;
    ref.current?.focus();
    return () => before?.focus?.();
  }, []);
  return (
    <div className="sheet-wrap">
      {onClose && <button type="button" className="scrim" aria-label="Close" onClick={onClose} />}
      <div ref={ref} className={`sheet${tall ? ' tall' : ''} ${className}`} role="dialog" aria-modal="true" aria-label={title} tabIndex={-1}>
        {children}
      </div>
    </div>
  );
}

/** Petty cash. */
export function Coins({ n, plus }: { n: number; plus?: boolean }) {
  return (
    <span className="coins" aria-label={`${n} coins`}>
      <svg width="18" height="18" viewBox="0 0 20 20" aria-hidden="true">
        <circle cx="10" cy="10" r="9" fill="#e39a0c" />
        <circle cx="10" cy="9.2" r="8.2" fill="#ffc93c" />
        <path d="M8.200 5.700v7M11.800 5.700a3.500 3.500 0 1 1 0 7" fill="none" stroke="#b36f00" strokeWidth="1.700" strokeLinecap="round" />
      </svg>
      {plus ? '+' : ''}
      {n.toLocaleString('en-US')}
    </span>
  );
}

/** Eight wires in T568B order: the brand mark, and the only divider in the game. */
export function Wires({ label }: { label?: string }) {
  return (
    <div className="wires" role={label ? 'img' : undefined} aria-label={label} aria-hidden={label ? undefined : true}>
      {['wo', 'o', 'wg', 'b', 'wb', 'g', 'wn', 'n'].map((w) => (
        <span key={w} className={w} />
      ))}
    </div>
  );
}
