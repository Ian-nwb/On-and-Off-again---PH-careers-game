import { isRanked } from '../../game/content/shifts';
import { ticketById } from '../../game/content/tickets';
import { ENGINE_VERSION, replay, summaryOf } from '../../game/engine/replay';
import type { Board, Submitted } from '../../game/api';
import type { Db } from '../lib/db';
import { HttpError } from '../lib/errors';
import { sha } from '../lib/hash';
import { findPlayer, refreshCareer, upsertPlayer } from '../repositories/players';
import { type BoardRow, countOf, placeOf, saveRun, topOf } from '../repositories/runs';
import { addTicketStats, allTicketStats } from '../repositories/stats';
import type { Submission } from '../validators/shift';

const DAY = 86_400_000;
const isDaily = (shift: string) => shift.startsWith('daily:');

/** A daily can be handed in late, for shifts played on a plane, but not early. */
function inTime(shift: string, now: number) {
  const age = (now - Date.parse(`${shift.slice(6)}T00:00:00Z`)) / DAY;
  return age >= -0.6 && age < 3;
}

/**
 * The phone sends what the player did, never a score. The shift is played again here,
 * with the same engine, and whatever comes out is what counts.
 */
export async function submit(db: Db, input: Submission, now = Date.now()): Promise<Submitted> {
  if (input.engine !== ENGINE_VERSION) throw new HttpError(409, 'outdated', 'The game was updated while you played. Reload it, and the next shift counts again.');
  if (!isRanked(input.shift)) throw new HttpError(400, 'invalid', 'Practice shifts stay on your phone.');
  if (isDaily(input.shift) && !inTime(input.shift, now)) throw new HttpError(400, 'late', 'That daily shift is over.');

  const end = replay(input.shift, input.actions);
  if (!end) throw new HttpError(400, 'invalid', 'That was not a shift.');
  if (!end.over) throw new HttpError(422, 'unfinished', 'That shift is not finished.');
  if (end.over === 'breach') throw new HttpError(422, 'news', 'That shift ended on the evening news. It does not count.');
  const sum = summaryOf(end);

  const player = await upsertPlayer(db, sha(input.player), input.initials);
  const better = await saveRun(db, player.id, { shift: input.shift, points: sum.points, percent: sum.percent, grade: sum.grade, engine: input.engine }, isDaily(input.shift));
  if (better) {
    await refreshCareer(db, player.id);
    await addTicketStats(
      db,
      sum.tickets.map((t) => ({ id: ticketById(t.id).variant ?? t.id, solved: ['solved', 'escalated', 'linked'].includes(t.outcome) })),
    );
  }
  const [place, players] = await Promise.all([placeOf(db, input.shift, player.id), countOf(db, input.shift)]);
  return { points: place!.points, percent: sum.percent, rank: place!.rank, players, employee: player.employee };
}

export async function board(db: Db, shift: string, player: string | null): Promise<Board> {
  if (shift !== 'career' && !isRanked(shift)) throw new HttpError(404, 'unknown', 'There is no scoreboard for that shift.');
  const me = player ? await findPlayer(db, sha(player)) : null;
  const [rows, players, mine] = await Promise.all([topOf(db, shift, 50), countOf(db, shift), me ? placeOf(db, shift, me.id) : null]);
  const mark = (r: BoardRow) => ({ ...r, you: r.employee === me?.employee });
  return { shift, players, rows: rows.map(mark), you: mine && mark(mine) };
}

export async function stats(db: Db) {
  const rows = await allTicketStats(db);
  return { tickets: Object.fromEntries(rows.map((r) => [r.ticket, { plays: r.plays, solved: r.solved }])) };
}
