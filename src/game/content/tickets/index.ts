import type { TicketDef } from '../../engine/def';
import { generate } from '../generated';
import * as friday from './friday';
import * as monday from './monday';
import * as thursday from './thursday';
import * as tour from './tour';
import * as tuesday from './tuesday';
import * as wednesday from './wednesday';

const all: TicketDef[] = [tour, monday, tuesday, wednesday, thursday, friday].flatMap((day) => Object.values(day));

export const TICKETS: Record<string, TicketDef> = Object.fromEntries(all.map((t) => [t.id, t]));

/** Every ticket in the game, hand-written or generated, is found through here. */
export function ticketById(id: string): TicketDef {
  const def = Object.hasOwn(TICKETS, id) ? TICKETS[id] : generate(id);
  if (!def) throw new Error(`unknown ticket: ${id}`);
  return def;
}
