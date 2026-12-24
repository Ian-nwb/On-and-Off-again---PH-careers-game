import { beforeEach, describe, expect, it } from 'vitest';
import { GET as getBoard } from '../src/app/api/leaderboard/route';
import { OPTIONS, POST } from '../src/app/api/shifts/route';
import { GET as getStats } from '../src/app/api/stats/route';
import type { Board, Submitted } from '../src/game/api';
import { dailyId, weekId } from '../src/game/content/shifts';
import { ENGINE_VERSION } from '../src/game/engine/replay';
import type { Action } from '../src/game/engine/types';
import { type Db, useDb } from '../src/server/lib/db';
import { openLocal } from '../src/server/lib/db.local';
import { submit } from '../src/server/services/scores';
import { goodNote, playPerfect } from './solutions';

const IAN = '3f1c2b5e-8a51-4c57-9d0b-0a1b2c3d4e5f';
const ANA = '9b2d7f60-1111-4222-8333-444455556666';
const perfect = Object.fromEntries(['mon', 'tue', 'fri', weekId(2, 'mon')].map((id) => [id, playPerfect(id).actions])) as Record<string, Action[]>;

/** Monday, done badly: every ticket is closed on sight. */
function lazy(): Action[] {
  const out: Action[] = [];
  for (const a of perfect.mon!) {
    if (a.t === 'triage' || a.t === 'open' || a.t === 'resolve') out.push(a);
  }
  // The later tickets only arrive after lunch.
  return out.flatMap((a) => (a.t === 'triage' ? [{ t: 'skip' } as Action, { t: 'skip' } as Action, a] : [a]));
}

let store: Db;
beforeEach(async () => {
  store = await openLocal();
  useDb(store);
});

const send = (over: Record<string, unknown> = {}, headers: Record<string, string> = {}) =>
  POST(
    new Request('http://x/api/shifts', {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-real-ip': '203.0.113.9', ...headers },
      body: JSON.stringify({ player: IAN, initials: 'IAN', shift: 'mon', engine: ENGINE_VERSION, actions: perfect.mon, ...over }),
    }),
  );
const board = async (shift: string, player?: string) =>
  (await getBoard(new Request(`http://x/api/leaderboard?shift=${encodeURIComponent(shift)}`, { headers: player ? { 'x-player': player } : {} }))).json() as Promise<Board>;
const code = async (r: Response) => ((await r.json()) as { error: { code: string } }).error.code;

describe('handing in a shift', () => {
  it('plays it again on the server and gives you a number', async () => {
    const res = await send();
    expect(res.status).toBe(200);
    const got = (await res.json()) as Submitted;
    expect(got.points).toBeGreaterThan(3800);
    expect(got).toMatchObject({ rank: 1, players: 1, employee: 40213 });
  });

  it('ranks players and marks your own row, without giving away anybody\'s id', async () => {
    const bad = lazy();
    expect((await send({ player: ANA, initials: 'ANA', actions: bad })).status).toBe(200);
    await send();
    const b = await board('mon', ANA);
    expect(b.rows.map((r) => r.initials)).toEqual(['IAN', 'ANA']);
    expect(b.rows.map((r) => r.you)).toEqual([false, true]);
    expect(b.you).toMatchObject({ rank: 2, initials: 'ANA' });
    expect(JSON.stringify(b)).not.toContain(IAN);
    const [row] = await store.query<{ key: string }>('select key from players limit 1');
    expect([IAN, ANA]).not.toContain(row!.key);
  });

  it('keeps your best run, whatever order they arrive in', async () => {
    await send();
    const best = (await board('mon')).rows[0]!.points;
    const again = (await (await send({ actions: lazy() })).json()) as Submitted;
    expect(again.points).toBe(best);
    expect((await board('mon')).rows).toHaveLength(1);
  });

  it('adds shifts up on the career board', async () => {
    const mon = ((await (await send()).json()) as Submitted).points;
    const week2 = ((await (await send({ shift: weekId(2, 'mon'), actions: perfect[weekId(2, 'mon')] })).json()) as Submitted).points;
    expect((await board('career')).rows[0]).toMatchObject({ initials: 'IAN', points: mon + week2 });
  });

  it('counts the first try of a daily shift, on time', async () => {
    const now = Date.UTC(2026, 11, 24, 12);
    const id = dailyId(new Date(now));
    const { actions } = playPerfect(id);
    const input = { player: IAN, initials: 'IAN', shift: id, engine: ENGINE_VERSION, actions };
    const first = await submit(store, input, now);
    expect(first.rank).toBe(1);
    await expect(submit(store, input, now + 4 * 86_400_000)).rejects.toMatchObject({ code: 'late' });
    await expect(submit(store, input, now - 2 * 86_400_000)).rejects.toMatchObject({ code: 'late' });
  });

  it('counts how often tickets get solved', async () => {
    await send();
    await send({ player: ANA, initials: 'ANA', actions: lazy() });
    const { tickets } = (await (await getStats(new Request('http://x/api/stats'))).json()) as { tickets: Record<string, { plays: number; solved: number }> };
    expect(tickets['slow-pc']).toEqual({ plays: 2, solved: 1 });
  });
});

describe('things people will try', () => {
  it('ignores a score the phone claims to have', async () => {
    expect((await send({ points: 999_999 })).status).toBe(400);
  });

  it('refuses shifts that are unfinished, breached, unknown or from an old version', async () => {
    expect(await code(await send({ actions: perfect.mon!.slice(0, 4) }))).toBe('unfinished');
    expect(await code(await send({ shift: 'practice:slow-pc' }))).toBe('invalid');
    expect(await code(await send({ shift: 'week:0:mon' }))).toBe('invalid');
    expect(await code(await send({ engine: ENGINE_VERSION - 1 }))).toBe('outdated');
    const breach: Action[] = [
      { t: 'skip' }, { t: 'triage', id: 'is-this-real', impact: 2, urgency: 1 }, { t: 'open', id: 'is-this-real' }, { t: 'resolve', note: goodNote('is-this-real') },
      { t: 'skip' }, { t: 'triage', id: 'hypothetically', impact: 2, urgency: 1 }, { t: 'open', id: 'hypothetically' }, { t: 'resolve', note: goodNote('hypothetically') },
      { t: 'skip' }, { t: 'triage', id: 'cfo-airport', impact: 3, urgency: 1 }, { t: 'open', id: 'cfo-airport' }, { t: 'tool', tool: 'directory' }, { t: 'dir', who: 'arturo', do: 'mfa-reset' },
    ];
    expect(await code(await send({ shift: 'thu', actions: breach }))).toBe('news');
  });

  it('refuses nonsense without falling over', async () => {
    for (const over of [
      { actions: [] },
      { actions: [{ t: 'win' }] },
      { actions: [{ t: 'open', id: 'x', extra: 1 }] },
      { actions: Array.from({ length: 501 }, () => ({ t: 'leave' })) },
      { actions: [{ t: 'cmd', line: 'x'.repeat(201) }] },
      { player: 'me' },
      { initials: 'ian' },
      { initials: "I'N" },
    ]) {
      const res = await send(over);
      expect(res.status, JSON.stringify(over).slice(0, 80)).toBe(400);
    }
    // Well-formed actions that make no sense are skipped by the engine, like a tap on nothing.
    const odd: Action[] = [{ t: 'dir', who: '__proto__' as never, do: 'constructor' as never }, { t: 'app', app: '__proto__' as never, row: 'x', do: 'y' }, { t: 'open', id: 'toString' }];
    expect((await send({ actions: [...odd, ...perfect.mon!.slice(0, 3), ...odd, ...perfect.mon!.slice(3)] })).status).toBe(200);
  });

  it('asks for other letters when they spell trouble', async () => {
    expect(await code(await send({ initials: 'FUK' }))).toBe('initials');
  });

  it('refuses a body that is far too big, even when it lies about its size', async () => {
    const res = await POST(new Request('http://x/api/shifts', { method: 'POST', body: 'x'.repeat(90_000), headers: { 'content-length': '10' } }));
    expect(res.status).toBe(413);
  });

  it('slows down whoever sends too much', async () => {
    let last = 200;
    for (let i = 0; i < 61; i++) last = (await send({ actions: perfect.mon!.slice(0, 2) })).status;
    expect(last).toBe(429);
    expect((await send({}, { 'x-real-ip': '203.0.113.10' })).status).toBe(200);
  });

  it('is safe against SQL in every field that reaches the database', async () => {
    await send();
    const res = await getBoard(new Request(`http://x/api/leaderboard?shift=${encodeURIComponent("mon' or '1'='1")}`));
    expect(res.status).toBe(404);
    expect((await board('mon', "x' or 1=1 --")).you).toBeNull();
  });

  it('lets the Android app in from another origin', () => {
    const res = OPTIONS();
    expect(res.status).toBe(204);
    expect(res.headers.get('access-control-allow-origin')).toBe('*');
    expect(res.headers.get('access-control-allow-headers')).toContain('x-player');
  });
});

it('says so when there is no database in production', async () => {
  useDb(null);
  const before = { ...process.env };
  Object.assign(process.env, { NODE_ENV: 'production', DATABASE_URL: '' });
  try {
    const res = await send();
    expect(res.status).toBe(503);
    expect(await code(res)).toBe('not_configured');
  } finally {
    Object.assign(process.env, before);
  }
});
