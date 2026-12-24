import type { Db } from '../lib/db';

export async function addTicketStats(db: Db, tickets: { id: string; solved: boolean }[]) {
  if (!tickets.length) return;
  await db.query(
    `insert into ticket_stats (ticket, plays, solved)
     select ticket, count(*), count(*) filter (where solved) from unnest($1::text[], $2::boolean[]) as t (ticket, solved) group by ticket
     on conflict (ticket) do update set plays = ticket_stats.plays + excluded.plays, solved = ticket_stats.solved + excluded.solved`,
    [tickets.map((t) => t.id), tickets.map((t) => t.solved)],
  );
}

export const allTicketStats = (db: Db) => db.query<{ ticket: string; plays: number; solved: number }>('select ticket, plays, solved from ticket_stats');
