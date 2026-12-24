import type { Db } from '../lib/db';

/** Counts one request and returns how many there were in this slot. */
export async function hit(db: Db, key: string, slot: number): Promise<number> {
  const [row] = await db.query<{ count: number }>(
    `insert into hits (key, slot) values ($1, $2)
     on conflict (key, slot) do update set count = hits.count + 1
     returning count`,
    [key, slot],
  );
  return row!.count;
}

export const forgetHits = (db: Db, before: number) => db.query('delete from hits where slot < $1', [before]);
