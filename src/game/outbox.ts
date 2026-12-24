import { ApiError, type Submitted, submitShift } from './api';
import type { Action } from './engine/types';
import { read, write } from './progress';

const KEY = 'off-and-on:outbox';
/** Plenty for a week without a connection, small enough for any phone. */
const LIMIT = 30;

interface Letter {
  shift: string;
  engine: number;
  actions: Action[];
  points: number;
}

export type Sent = { state: 'sending' } | { state: 'sent'; result: Submitted } | { state: 'waiting'; why: string } | { state: 'refused'; why: string };

const load = () => read<Letter[]>(KEY) ?? [];

/** Keep the best run of every shift until the scoreboard has it. A daily counts once, so there the first one stays. */
export function enqueue(letter: Letter) {
  const box = load();
  const old = box.find((x) => x.shift === letter.shift);
  if (old && (letter.shift.startsWith('daily:') || old.points >= letter.points)) return;
  write(KEY, [...box.filter((x) => x !== old), letter].slice(-LIMIT));
}

let busy = false;

/** Returns the code of the error that stopped it, if one did. */
export async function flush(who: { player: string; initials: string }, tell: (shift: string, sent: Sent) => void): Promise<ApiError['code'] | null> {
  if (busy) return null;
  busy = true;
  try {
    for (const letter of load()) {
      tell(letter.shift, { state: 'sending' });
      try {
        const result = await submitShift({ ...who, shift: letter.shift, engine: letter.engine, actions: letter.actions });
        tell(letter.shift, { state: 'sent', result });
      } catch (e) {
        const why = e instanceof ApiError ? e.message : 'The scoreboard did not answer.';
        if (!(e instanceof ApiError) || e.code !== 'rejected') {
          for (const x of load()) tell(x.shift, { state: 'waiting', why });
          return e instanceof ApiError ? e.code : 'offline';
        }
        tell(letter.shift, { state: 'refused', why });
      }
      write(KEY, load().filter((x) => x.shift !== letter.shift || x.points !== letter.points));
    }
    return null;
  } finally {
    busy = false;
  }
}
