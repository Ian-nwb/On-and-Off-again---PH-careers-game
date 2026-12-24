import { neon } from '@neondatabase/serverless';
import { HttpError } from './errors';

export interface Db {
  query<T>(text: string, params?: unknown[]): Promise<T[]>;
}

let current: Promise<Db> | null = null;

/** Neon speaks HTTP, so there is no pool to exhaust and nothing to close. */
function onNeon(url: string): Db {
  const sql = neon(url);
  return { query: async <T>(text: string, params: unknown[] = []) => (await sql.query(text, params)) as T[] };
}

/** `npm run dev` without a DATABASE_URL: a real Postgres in a folder, no install needed. */
async function local(): Promise<Db> {
  const { openLocal } = await import('./db.local');
  return openLocal('.pglite');
}

export function db(): Promise<Db> {
  if (current) return current;
  const url = process.env.DATABASE_URL;
  if (url) current = Promise.resolve(onNeon(url));
  else if (process.env.NODE_ENV === 'production') {
    return Promise.reject(new HttpError(503, 'not_configured', 'The scoreboard is not switched on yet. Your score is saved on this phone.'));
  } else current = local();
  current.catch(() => (current = null));
  return current;
}

/** Tests bring their own. */
export function useDb(next: Db | null) {
  current = next && Promise.resolve(next);
}
