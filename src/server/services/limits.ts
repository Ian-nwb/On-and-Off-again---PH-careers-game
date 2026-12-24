import type { Db } from '../lib/db';
import { HttpError } from '../lib/errors';
import { sha } from '../lib/hash';
import { forgetHits, hit } from '../repositories/hits';

const SLOT = 10 * 60_000;

/** At most `max` requests from one address in ten minutes. */
export async function limit(db: Db, what: string, address: string, max: number, now = Date.now()) {
  const slot = Math.floor(now / SLOT);
  const day = new Date(now).toISOString().slice(0, 10);
  const count = await hit(db, sha(what, address, day, process.env.DATABASE_URL ?? 'local').slice(0, 32), slot);
  // The first request of a slot takes out the trash.
  if (count === 1) await forgetHits(db, slot - 6);
  if (count > max) throw new HttpError(429, 'busy', 'That was a lot of requests. Take a coffee break and try again in ten minutes.');
}
