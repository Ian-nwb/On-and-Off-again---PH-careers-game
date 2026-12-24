import type { Db } from '../lib/db';

export interface PlayerRow {
  id: string;
  employee: number;
  career: number;
}

/** First score: a new employee number. After that only the initials can change. */
export async function upsertPlayer(db: Db, key: string, initials: string): Promise<PlayerRow> {
  const back = 'returning id::text, employee, career';
  const [known] = await db.query<PlayerRow>(`update players set initials = $2 where key = $1 ${back}`, [key, initials]);
  if (known) return known;
  // Two requests at once can both get here. The second one finds the row of the first.
  const [fresh] = await db.query<PlayerRow>(
    `insert into players (key, initials) values ($1, $2) on conflict (key) do update set initials = excluded.initials ${back}`,
    [key, initials],
  );
  return fresh!;
}

export async function findPlayer(db: Db, key: string): Promise<PlayerRow | null> {
  const [row] = await db.query<PlayerRow>('select id::text, employee, career from players where key = $1', [key]);
  return row ?? null;
}

export async function refreshCareer(db: Db, id: string) {
  await db.query(
    `update players set career = (select coalesce(sum(points), 0) from runs where player_id = $1), updated_at = now()
     where id = $1`,
    [id],
  );
}
