import type { TicketDef } from '../../engine/def';
import type { PersonId } from '../../engine/types';
import { PEOPLE } from '../people';
import { bench, mail, meeting, slow } from './desk';
import { INCIDENTS, buildIncident } from './incidents';
import { type Family, buildTicket } from './kit';
import { net, print, signin } from './office';
import { caller, phish } from './trust';

export const FAMILIES: Family[] = [net, signin, print, mail, slow, meeting, bench, phish, caller];
export { INCIDENTS };

const byId = new Map(FAMILIES.map((f) => [f.id, f]));

/** gen:<family>:<cause>:<person>:<salt> */
const GENERATED = /^gen:([a-z]+):([a-z0-9-]+):([a-z]+):([a-z0-9-]+)$/;
export const generatedId = (family: string, cause: string, who: PersonId, salt: string) => `gen:${family}:${cause}:${who}:${salt}`;

const cache = new Map<string, TicketDef>();

function build(id: string): TicketDef | null {
  const [, family = '', cause = '', person = '', salt = ''] = GENERATED.exec(id) ?? [];
  if (!Object.hasOwn(PEOPLE, person)) return null;
  const who = person as PersonId;
  const incident = Object.hasOwn(INCIDENTS, family) ? INCIDENTS[family]! : null;
  if (incident) return incident.variants.includes(cause) && incident.reporters(cause).includes(who) ? buildIncident(incident, cause, who, salt, id) : null;
  const f = byId.get(family);
  const c = f?.causes.find((x) => x.id === cause);
  return f && c && (c.who ?? f.who).includes(who) ? buildTicket(f, c, who, id) : null;
}

/** The same id always gives the same ticket, on the phone and on the server. */
export function generate(id: string): TicketDef | null {
  const known = cache.get(id);
  if (known) return known;
  const def = build(id);
  if (!def) return null;
  if (cache.size > 400) cache.clear();
  cache.set(id, def);
  return def;
}
