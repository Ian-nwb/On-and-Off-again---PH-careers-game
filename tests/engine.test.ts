import { describe, expect, it } from 'vitest';
import { KB } from '../src/game/content/kb';
import { FAMILIES, INCIDENTS, generatedId } from '../src/game/content/generated';
import { DAYS, dailyId, daysOf, shiftById, weekId } from '../src/game/content/shifts';
import { TICKETS, ticketById } from '../src/game/content/tickets';
import { apply, createShift } from '../src/game/engine/engine';
import { makeRng } from '../src/game/engine/rng';
import { summarize } from '../src/game/engine/score';
import type { Action, Shift } from '../src/game/engine/types';
import { finish, goodNote, playPerfect, solutionOf, triageRight } from './solutions';

/** One ticket on its own, triaged and picked up. */
function solo(id: string): Shift {
  let s = createShift({ id: `solo:${id}`, startsAt: 480, endsAt: 1020, arrivals: [{ id, at: 480 }] }, ticketById);
  s = apply(s, triageRight(id), ticketById);
  return apply(s, { t: 'open', id }, ticketById);
}
const run = (s: Shift, ...actions: Action[]) => actions.reduce((acc, a) => apply(acc, a, ticketById), s);
const result = (s: Shift, id: string) => s.tickets.find((t) => t.id === id)!.result!;

/** Follow the model solution step by step. Every step has to count. */
function solve(id: string) {
  let s = solo(id);
  for (const a of solutionOf(id).filter((x) => x.t !== 'link')) {
    const next = apply(s, a, ticketById);
    expect(next, `${id}: ignored ${JSON.stringify(a)}`).not.toBe(s);
    s = next;
  }
  s = run(s, finish(id));
  const r = result(s, id);
  expect(['solved', 'escalated'], id).toContain(r.outcome);
  expect(r.noteQuality).toBe('good');
  expect(r.stars, `${id} ${JSON.stringify(r.lines)}`).toBeGreaterThanOrEqual(4);
  expect(r.points, `${id} ${JSON.stringify(r.lines)}`).toBeGreaterThanOrEqual(930);
  expect(s.tickets[0]!.strikes, id).toEqual([]);
  expect(s.tickets[0]!.misses, id).toEqual([]);
  expect(s.over).toBe('done');
}

function closeAtOnce(id: string) {
  const s = run(solo(id), { t: 'resolve', note: goodNote(id) });
  expect(['unsolved', 'symptom'], id).toContain(result(s, id).outcome);
  expect(result(s, id).points, id).toBeLessThan(600);
}

/** Every piece of text a player can see on this ticket. */
function textsOf(id: string): string[] {
  const def = ticketById(id);
  const s = solo(id);
  const { world, ...t } = s.tickets[0]!;
  return [
    def.subject,
    def.body,
    def.triageWhy,
    def.works,
    typeof def.broken === 'string' ? def.broken : def.broken(world),
    def.relapse ?? '',
    def.teamReply ?? '',
    def.bounce ?? '',
    ...def.asks.flatMap((a) => [a.say, typeof a.reply === 'string' ? a.reply : a.reply(world, s.tickets[0]!), a.clue ?? '']),
    ...Object.values(def.verify ?? {}).flatMap((v) => [v.reply, v.name ?? '', v.clue ?? '', v.protest ?? '']),
    ...def.notes.flatMap((n) => [n.text, n.why]),
    ...def.hints,
    def.debrief.title,
    def.debrief.body,
    def.interview.q,
    ...def.interview.hits,
    ...(world.mail?.parts.flatMap((p) => [p.text, p.reveal]) ?? []),
    ...Object.values(world.apps).flatMap((a) => a.rows.flatMap((r) => [r.label, r.value ?? ''])),
    ...world.status.map((r) => r.text),
    ...t.log.map((l) => l.text),
  ];
}

function complete(id: string) {
  const def = ticketById(id);
  expect(def.notes.filter((n) => n.q === 'good'), id).toHaveLength(1);
  expect(new Set(def.notes.map((n) => n.text)).size, id).toBe(def.notes.length);
  expect(def.hints.length).toBeGreaterThanOrEqual(2);
  expect(def.kb).toHaveLength(4);
  for (const k of def.kb) expect(KB[k], k).toBeDefined();
  expect(def.interview.hits.length).toBeGreaterThanOrEqual(3);
  expect(new Set(def.asks.map((a) => a.id)).size).toBe(def.asks.length);
  for (const text of textsOf(id)) {
    expect(text, id).not.toMatch(/\{(first|name|role)\}|undefined|\[object/);
    expect(text, id).not.toContain('\u2014');
  }
}

describe('every written ticket', () => {
  for (const id of Object.keys(TICKETS)) {
    it(`${id}: the ideal path solves it`, () => solve(id));
    it(`${id}: closing it straight away is not a solution`, () => closeAtOnce(id));
    it(`${id}: content is complete`, () => complete(id));
  }
});

describe('every generated ticket', () => {
  for (const f of FAMILIES) {
    for (const c of f.causes) {
      it(`${f.id}/${c.id}: solvable for everybody it can happen to`, () => {
        for (const who of c.who ?? f.who) {
          for (const salt of ['a', 'b', 'c']) {
            const id = generatedId(f.id, c.id, who, salt);
            solve(id);
            closeAtOnce(id);
            complete(id);
          }
        }
      });
    }

    it(`${f.id}: the list of questions does not give the cause away`, () => {
      const lists = f.causes.map((c) => ticketById(generatedId(f.id, c.id, (c.who ?? f.who)[0]!, 'a')));
      expect(new Set(lists.map((d) => d.asks.map((a) => a.say).join('|'))).size).toBe(1);
      // The "Have them try it" button is there for all of them or for none.
      expect(new Set(lists.map((d) => !d.noTest || !!d.unseen)).size).toBe(1);
      expect(new Set(lists.map((d) => JSON.stringify([d.triage, d.triageOk, d.kb, d.hints[0]]))).size).toBe(1);
      for (const c of f.causes) for (const id of Object.keys(c.replies)) expect(f.questions.some((q) => q.id === id), `${c.id}: ${id}`).toBe(true);
    });
  }

  for (const inc of Object.values(INCIDENTS)) {
    it(`${inc.id}: every caller can be helped, and the tickets belong together`, () => {
      for (const v of inc.variants) {
        const ids = inc.reporters(v).map((who) => generatedId(inc.id, v, who, 'x'));
        expect(ids.length).toBeGreaterThanOrEqual(2);
        expect(new Set(ids.map((id) => ticketById(id).problem)).size).toBe(1);
        for (const id of ids) {
          solve(id);
          closeAtOnce(id);
          complete(id);
        }
      }
    });
  }
});

describe('shifts', () => {
  for (const day of DAYS) {
    it(`${day.id}: a perfect run exceeds expectations and meets every SLA`, () => {
      const { state } = playPerfect(day.id);
      const sum = summarize(state, ticketById, shiftById(day.id)!.arrivals.length);
      expect(state.over).toBe('done');
      expect(sum.sla, JSON.stringify(state.tickets.map((t) => [t.id, t.result?.responseMet, t.result?.resolveMet]))).toBe(100);
      expect(sum.grade).toBe('exceeds');
    });
  }

  it('is deterministic: the same actions give the same shift', () => {
    const { state, actions } = playPerfect('fri');
    const again = actions.reduce((s, a) => apply(s, a, ticketById), createShift(shiftById('fri')!, ticketById));
    expect(again).toEqual(state);
  });

  it('builds a solvable daily shift for every day of a year', () => {
    for (let i = 0; i < 366; i++) {
      const id = dailyId(new Date(Date.UTC(2026, 11, 24 + i)));
      const def = shiftById(id)!;
      expect(new Set(def.arrivals.map((a) => a.id)).size).toBe(5);
      const { state } = playPerfect(id);
      const sum = summarize(state, ticketById, 5);
      expect(state.over, id).toBe('done');
      expect(sum.percent, `${id} ${def.twist}`).toBeGreaterThanOrEqual(85);
    }
  });
});

describe('after Friday', () => {
  const WEEKS = Array.from({ length: 80 }, (_, i) => i + 2);

  it('deals five days for every week, with no person and no cause twice', () => {
    for (const week of WEEKS) {
      const days = daysOf(week);
      expect(days).toHaveLength(5);
      expect(new Set(days.map((d) => d.title)).size, `week ${week}`).toBe(5);
      const causes: string[] = [];
      for (const d of days) {
        const def = shiftById(d.shift)!;
        const defs = def.arrivals.map((a) => ticketById(a.id));
        expect(new Set(defs.map((t) => t.who)).size, d.shift).toBe(defs.length);
        expect(def.arrivals.every((a) => a.at >= def.startsAt && a.at < def.endsAt), d.shift).toBe(true);
        expect(defs.length).toBeGreaterThanOrEqual(4);
        causes.push(...defs.filter((t) => !t.major).map((t) => t.variant!));
      }
      expect(new Set(causes).size, `week ${week}`).toBe(causes.length);
    }
  });

  it('ends every week with an incident, and starts with a different one each time', () => {
    const kinds = WEEKS.slice(0, 5).map((w) => ticketById(shiftById(weekId(w, 'fri'))!.arrivals.at(-1)!.id).problem!.split(':')[0]);
    expect(new Set(kinds).size).toBe(5);
  });

  it('gets busier, and stays winnable', { timeout: 60_000 }, () => {
    const size = (w: number) => DAYS.reduce((n, d) => n + shiftById(weekId(w, d.id))!.arrivals.length, 0);
    expect(size(2)).toBeLessThan(size(6));
    expect(size(6)).toBeLessThanOrEqual(size(20));
    for (const week of WEEKS) {
      for (const d of DAYS) {
        const id = weekId(week, d.id);
        const { state } = playPerfect(id);
        const sum = summarize(state, ticketById, shiftById(id)!.arrivals.length);
        expect(state.over, id).toBe('done');
        expect(sum.percent, `${id} ${shiftById(id)!.twist} ${JSON.stringify(sum)}`).toBeGreaterThanOrEqual(90);
      }
    }
  });

  it('refuses weeks and drills that do not exist', () => {
    for (const id of ['week:0:mon', 'week:1:mon', 'week:01:mon', 'week:2:sat', 'week:1000:mon', 'practice:net:x', 'practice:nope:1', 'practice:__proto__:1', '__proto__']) expect(shiftById(id), id).toBeNull();
    expect(shiftById('practice:net:7')!.arrivals).toHaveLength(1);
  });
});

describe('whatever anybody taps', () => {
  it('never crashes and never earns more than a perfect run', { timeout: 60_000 }, () => {
    const rng = makeRng(20261224);
    const words = ['', '__proto__', 'constructor', 'toString', 'app', 'zz', 'jack14', 'psu', 'gpu-dp1', 'power', 'monitor', 'loose', 'from', 'link', 'GO', '🙃'];
    for (const id of ['mon', 'tue', 'wed', 'thu', 'fri', 'week:3:thu', 'week:4:fri', 'week:5:fri', 'week:7:wed', 'daily:2027-02-11']) {
      const def = shiftById(id)!;
      for (let round = 0; round < 8; round++) {
        let s = createShift(def, ticketById);
        for (let i = 0; i < 160 && !s.over; i++) {
          const t = s.tickets.length ? rng.pick(s.tickets) : null;
          const d = t && ticketById(t.id);
          const app = t && rng.pick(Object.values(t.world.apps));
          const row = app && rng.pick(app.rows);
          const w = () => rng.pick(words);
          const level = () => rng.int(1, 3) as 1 | 2 | 3;
          const options = [
            { t: 'skip' },
            { t: 'leave' },
            { t: 'hint' },
            { t: 'test' },
            { t: 'major' },
            { t: 'mail-report' },
            { t: 'kb', id: w() },
            { t: 'mail', part: w() },
            { t: 'spell', text: w() },
            { t: 'cmd', line: rng.pick(['ipconfig', 'ipconfig /all', 'ipconfig /renew', 'ipconfig /release', 'ping', 'ping __proto__', 'nslookup constructor', 'tracert 8.8.8.8', 'net user __proto__', 'shutdown /s', 'arp -a', '   ', w()]) },
            { t: 'tool', tool: rng.pick(['directory', 'remote', 'status', 'mail', 'bench']) },
            { t: 'verify', how: rng.pick(['callback', 'push', 'manager', 'facts']) },
            { t: 'bench', cable: w(), port: w() },
            { t: 'dir', who: rng.pick(['fe', 'arturo', 'dennis', w()]), do: rng.pick(['unlock', 'reset', 'enable', 'disable', 'revoke', 'mfa-remove', 'group-add', 'key-read', w()]), arg: w() },
            { t: 'app', app: w(), row: w(), do: w() },
            ...(t && d
              ? [
                  { t: 'triage', id: t.id, impact: level(), urgency: level() },
                  { t: 'open', id: t.id },
                  { t: 'open', id: t.id },
                  { t: 'link', id: t.id },
                  { t: 'ask', q: rng.pick(d.asks).id },
                  { t: 'ask', q: rng.pick(d.asks).id },
                  { t: 'dir', who: d.who, do: rng.pick(['unlock', 'revoke', 'rule-remove', 'signout-host', 'device-lock']), arg: w() },
                  { t: 'app', app: app!.id, row: row!.id, do: rng.pick((row!.actions ?? []).map((x) => x.do).concat('x')) },
                  { t: 'resolve', note: rng.int(0, 3) },
                  { t: 'escalate', team: rng.pick(['network', 'security', 'systems', 'facilities']), note: rng.int(0, 2) },
                ]
              : []),
          ] as Action[];
          s = apply(s, rng.pick(options), ticketById);
          for (const x of s.tickets) expect(x.mood >= 0 && x.mood <= 100).toBe(true);
        }
        const sum = summarize(s, ticketById, def.arrivals.length);
        expect(sum.points).toBeLessThanOrEqual(sum.max);
        expect(JSON.parse(JSON.stringify(s))).toEqual(s);
      }
    }
  });
});

describe('consequences', () => {
  it('believing a charming stranger ends the shift on the news', () => {
    const id = generatedId('caller', 'charming', 'theo', 'x');
    const s = run(solo(id), { t: 'verify', how: 'facts' }, { t: 'tool', tool: 'directory' }, { t: 'dir', who: 'theo', do: 'mfa-reset' });
    expect(s.over).toBe('breach');
  });

  it('calling a real email a fake is a wrong turn, not a solution', () => {
    const id = generatedId('phish', 'real-hr', 'theo', 'x');
    const s = run(solo(id), { t: 'tool', tool: 'mail' }, { t: 'mail', part: 'from' }, { t: 'mail-report' }, { t: 'ask', q: 'fake' }, { t: 'escalate', team: 'security', note: goodNote(id) });
    expect(s.tickets[0]!.misses).toHaveLength(2);
    expect(result(s, id).outcome).toBe('needless');
  });

  it('turning a PC off during a ransomware attack costs evidence', () => {
    const id = generatedId('ransom', 'cora', 'cora', 'x');
    const s = run(solo(id), { t: 'ask', q: 'off' }, finish(id));
    expect(result(s, id).points).toBeLessThan(900);
    expect(s.tickets[0]!.misses).toContain('power-off');
  });

  it('moving MFA for the fake CFO ends the shift on the news', () => {
    const s = run(solo('cfo-airport'), { t: 'verify', how: 'facts' }, { t: 'tool', tool: 'directory' }, { t: 'dir', who: 'arturo', do: 'mfa-reset' });
    expect(s.over).toBe('breach');
    expect(result(s, 'cfo-airport').points).toBe(0);
    expect(summarize(s, ticketById, 1).grade).toBe('news');
  });

  it('resetting the real CEO without a check is a policy strike', () => {
    const s = run(solo('ceo-phone'), { t: 'tool', tool: 'directory' }, { t: 'dir', who: 'victoria', do: 'mfa-reset' }, { t: 'test' }, finish('ceo-phone'));
    expect(s.tickets[0]!.strikes).toHaveLength(1);
    expect(result(s, 'ceo-phone').points).toBeLessThan(760);
  });

  it('unlocking without removing the old session relapses', () => {
    const s = run(solo('again-and-again'), { t: 'verify', how: 'callback' }, { t: 'tool', tool: 'directory' }, { t: 'dir', who: 'jaz', do: 'unlock' }, { t: 'test' }, finish('again-and-again'));
    expect(result(s, 'again-and-again').outcome).toBe('symptom');
    expect(result(s, 'again-and-again').aftermath).toMatch(/10:02/);
  });

  it('restarting with unsaved work loses it', () => {
    const s = run(solo('slow-pc'), { t: 'tool', tool: 'remote' }, { t: 'app', app: 'power', row: 'restart', do: 'go' });
    expect(s.tickets[0]!.harms).toHaveLength(1);
  });

  it('restarting the spooler before cancelling the job does not help', () => {
    const s = run(solo('gerald'), { t: 'tool', tool: 'remote' }, { t: 'app', app: 'services', row: 'spooler', do: 'restart' }, { t: 'test' });
    expect(s.tickets[0]!.tested).toBe('fail');
  });

  it('a new group only works after signing in again', () => {
    const s = run(solo('finance-share'), { t: 'ask', q: 'approve' }, { t: 'skip' }, { t: 'tool', tool: 'directory' }, { t: 'dir', who: 'hana', do: 'group-add', arg: 'SG-Finance-Invoices-RW' }, { t: 'test' });
    expect(s.tickets[0]!.tested).toBe('fail');
    expect(s.tickets[0]!.strikes).toEqual([]);
  });

  it('time is the currency: every step moves the clock and other tickets age', () => {
    let s = createShift(shiftById('tue')!, ticketById);
    s = run(s, { t: 'skip' }, triageRight('no-lease'), { t: 'open', id: 'no-lease' });
    const before = s.clock;
    s = run(s, { t: 'cmd', line: 'ipconfig' });
    expect(s.clock).toBe(before + 2); // one minute for the command, one because Dong types it
  });

  it('linking the wrong ticket annoys its owner', () => {
    let s = createShift(shiftById('mon')!, ticketById);
    s = run(s, { t: 'skip' }, triageRight('slow-pc'), { t: 'open', id: 'slow-pc' }, { t: 'ask', q: 'since' }, { t: 'ask', q: 'last' }, { t: 'ask', q: 'scope' }, { t: 'tool', tool: 'remote' }, { t: 'ask', q: 'save' }, { t: 'cmd', line: 'systeminfo' }, { t: 'cmd', line: 'tasklist' }, { t: 'kb', id: 'slow' }, { t: 'kb', id: 'disk' });
    expect(s.tickets).toHaveLength(2);
    const mood = s.tickets[1]!.mood;
    s = run(s, { t: 'link', id: 'locked-out' });
    expect(s.tickets[1]!.parent).toBeNull();
    expect(s.tickets[1]!.mood).toBeLessThan(mood);
  });
});
