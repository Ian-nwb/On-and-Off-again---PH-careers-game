import { db } from '../lib/db';
import { addressOf, body, json } from '../lib/http';
import { limit } from '../services/limits';
import { board, stats, submit } from '../services/scores';
import { parsePlayer, parseSubmission } from '../validators/shift';

/** 500 actions with long ids stay well below this. */
const MAX_BYTES = 80_000;

export async function postShift(req: Request) {
  const input = parseSubmission(await body(req, MAX_BYTES));
  const store = await db();
  await limit(store, 'submit', addressOf(req), 60);
  return json(await submit(store, input));
}

export async function getBoard(req: Request) {
  const store = await db();
  await limit(store, 'board', addressOf(req), 300);
  const shift = new URL(req.url).searchParams.get('shift') ?? 'career';
  return json(await board(store, shift, parsePlayer(req.headers.get('x-player'))));
}

/** The same for everybody, so Vercel may keep it for five minutes. */
export async function getStats() {
  return json(await stats(await db()), { cache: 'public, max-age=60, s-maxage=300, stale-while-revalidate=3600' });
}

export async function getHealth() {
  const store = await db();
  await store.query('select 1');
  return json({ ok: true });
}
