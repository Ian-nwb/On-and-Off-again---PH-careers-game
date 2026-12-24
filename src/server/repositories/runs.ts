import type { Db } from '../lib/db';

export interface Run {
  shift: string;
  points: number;
  percent: number;
  grade: string;
  engine: number;
}

/** Stores a run if it beats the one that is there. Returns whether it did. */
export async function saveRun(db: Db, playerId: string, run: Run, firstCounts: boolean): Promise<boolean> {
  const rows = await db.query(
    `insert into runs (player_id, shift, points, percent, grade, engine) values ($1, $2, $3, $4, $5, $6)
     on conflict (player_id, shift) do update
       set points = excluded.points, percent = excluded.percent, grade = excluded.grade, engine = excluded.engine, played_at = now()
       where not $7::boolean and excluded.points > runs.points
     returning points`,
    [playerId, run.shift, run.points, run.percent, run.grade, run.engine, firstCounts],
  );
  return rows.length > 0;
}

export interface BoardRow {
  rank: number;
  initials: string;
  employee: number;
  points: number;
}

const COLUMNS = 'rank::int, initials, employee, points';

const SHIFT_BOARD = `
  select p.id, p.initials, p.employee, r.points,
         row_number() over (order by r.points desc, r.played_at, r.player_id) as rank
  from runs r join players p on p.id = r.player_id
  where r.shift = $1`;
const CAREER_BOARD = `
  select id, initials, employee, career as points,
         row_number() over (order by career desc, updated_at, id) as rank
  from players
  where career > 0 and $1 = 'career'`;

const source = (board: string) => (board === 'career' ? CAREER_BOARD : SHIFT_BOARD);

export const topOf = (db: Db, board: string, limit: number) =>
  db.query<BoardRow>(`select ${COLUMNS} from (${source(board)}) b order by rank limit $2`, [board, limit]);

export async function placeOf(db: Db, board: string, playerId: string): Promise<BoardRow | null> {
  const [row] = await db.query<BoardRow>(`select ${COLUMNS} from (${source(board)}) b where id = $2`, [board, playerId]);
  return row ?? null;
}

export async function countOf(db: Db, board: string): Promise<number> {
  const [row] = await db.query<{ n: number }>(
    board === 'career' ? 'select count(*)::int as n from players where career > 0' : 'select count(*)::int as n from runs where shift = $1',
    board === 'career' ? [] : [board],
  );
  return row!.n;
}
