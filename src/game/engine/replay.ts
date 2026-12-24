import { shiftById } from '../content/shifts';
import { ticketById } from '../content/tickets';
import { ENGINE_VERSION, apply, createShift } from './engine';
import { type ShiftSummary, summarize } from './score';
import type { Action, Shift } from './types';

/** Far more than anyone needs, small enough to keep the server fast. */
export const MAX_ACTIONS = 500;

/** Rebuild a shift from its action list. Ignored actions are simply skipped. */
export function replay(shiftId: string, actions: Action[]): Shift | null {
  const def = shiftById(shiftId);
  if (!def || actions.length > MAX_ACTIONS) return null;
  let s = createShift(def, ticketById);
  for (const a of actions) {
    if (s.over) break;
    s = apply(s, a, ticketById);
  }
  return s;
}

export function summaryOf(s: Shift): ShiftSummary {
  return summarize(s, ticketById, shiftById(s.shift)?.arrivals.length ?? s.tickets.length);
}

export { ENGINE_VERSION };
