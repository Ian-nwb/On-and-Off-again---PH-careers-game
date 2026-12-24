import { describe, expect, it } from 'vitest';
import { answerCard, dueCards, grip } from '../src/game/cards';
import { FAMILIES } from '../src/game/content/generated';
import { planDone, streak } from '../src/game/days';
import { GAMES } from '../src/games';
import { BROKEN } from '../src/lab/build';
import { MISSIONS } from '../src/lab/missions';
import { CARDS, COURSES, LESSONS, cardId, isQuestion, minutesOf, nextLesson } from '../src/school';

const text = (x: unknown) => JSON.stringify(x);

describe('the school', () => {
  it('has unique lessons and questions', () => {
    expect(new Set(LESSONS.map((l) => l.id)).size).toBe(LESSONS.length);
    const seen = new Map<string, string>();
    for (const c of CARDS) {
      expect(seen.get(c.id), `${c.question.q} (${c.lesson})`).toBeUndefined();
      seen.set(c.id, c.lesson);
    }
    expect(LESSONS.length).toBeGreaterThan(90);
    expect(CARDS.length).toBeGreaterThan(400);
  });

  it.each(LESSONS.map((l) => [l.id, l] as const))('%s is well formed', (_, l) => {
    expect(l.steps.length, 'steps').toBeGreaterThanOrEqual(7);
    expect(l.steps.filter(isQuestion).length, 'questions').toBeGreaterThanOrEqual(3);
    expect(minutesOf(l)).toBeLessThan(16);
    expect(l.goal, 'goal continues a sentence').toMatch(/^[a-z]/);
    expect(l.goal.endsWith('.')).toBe(false);
    if (l.then?.drill) expect(FAMILIES.map((f) => f.id)).toContain(l.then.drill);
    if (l.then?.mission) expect(MISSIONS.map((m) => m.id)).toContain(l.then.mission);
    if (l.then?.build) expect(['guided', 'alone', ...BROKEN.map((b) => `case:${b.id}`)]).toContain(l.then.build);
    if (l.then?.game) expect(GAMES.map((g) => g.id)).toContain(l.then.game);

    for (const s of l.steps) {
      const distinct = (list: string[], what: string) => expect(new Set(list).size, `${what} in ${text(s).slice(0, 90)}`).toBe(list.length);
      switch (s.t) {
        case 'pick':
          expect(s.options.filter((o) => o.ok).length, s.q).toBe(1);
          expect(s.options.length, s.q).toBeGreaterThanOrEqual(3);
          for (const o of s.options) expect(o.why.length, `why of ${o.text}`).toBeGreaterThan(1);
          distinct(s.options.map((o) => o.text), 'options');
          break;
        case 'many':
          expect(s.yes.length, s.q).toBeGreaterThanOrEqual(2);
          expect(s.no.length, s.q).toBeGreaterThanOrEqual(1);
          distinct([...s.yes, ...s.no], 'options');
          break;
        case 'order':
          expect(s.items.length, s.q).toBeGreaterThanOrEqual(3);
          distinct(s.items, 'items');
          break;
        case 'match':
          expect(s.pairs.length, s.q).toBeGreaterThanOrEqual(4);
          distinct(s.pairs.map((p) => p[0]), 'left');
          break;
        case 'sort':
          expect(s.bins.length, s.q).toBeGreaterThanOrEqual(2);
          distinct(s.bins.flatMap((b) => b[1]), 'items');
          break;
        case 'type':
          expect(s.accept[0]!.length, s.q).toBeGreaterThan(1);
          expect(s.hint, `hint for ${s.q}`).toBeTruthy();
          break;
        case 'spot':
          for (const i of s.at) expect(s.lines[i]?.trim(), s.q).toBeTruthy();
          expect(s.lines.filter((x) => x.trim()).length).toBeGreaterThanOrEqual(3);
          break;
        case 'flow': {
          const { things, links, beats } = s.scene;
          const at = new Map(things.map((t) => [t.id, t]));
          expect(at.size).toBe(things.length);
          for (const t of things) {
            expect(t.x, t.id).toBeGreaterThanOrEqual(0);
            expect(t.x, t.id).toBeLessThanOrEqual(100);
            expect(t.y, t.id).toBeGreaterThanOrEqual(0);
            expect(t.y, t.id).toBeLessThanOrEqual(100);
          }
          const joined = (a: string, b: string) => links.some(([x, y]) => (x === a && y === b) || (x === b && y === a));
          for (const [a, b] of links) expect(at.has(a) && at.has(b), `${a}-${b}`).toBe(true);
          for (const b of beats) {
            expect(at.has(b.from) && at.has(b.to), `${b.from}>${b.to}`).toBe(true);
            if (b.from !== b.to) expect(joined(b.from, b.to), `no line for ${b.from}>${b.to} in ${s.title}`).toBe(true);
            expect(b.label.length, b.label).toBeLessThanOrEqual(20);
          }
          for (const a of things) for (const b of things) if (a !== b) expect(Math.hypot((a.x - b.x) * 2.9, (a.y - b.y) * 1.7), `${a.id} and ${b.id} overlap in ${s.title}`).toBeGreaterThan(52);
          break;
        }
        case 'talk':
          for (const t of s.turns) {
            expect(t.you.length).toBeGreaterThanOrEqual(3);
            expect(t.you[0]![1], t.they).toBe(Math.max(...t.you.map((y) => y[1])));
          }
          // The good answers have to be enough to win.
          expect(s.turns.reduce((m, t) => Math.min(100, m + t.you[0]![1]), 45), s.title).toBeGreaterThanOrEqual(70);
          break;
      }
    }
  });

  it('keeps to the house style', () => {
    for (const l of LESSONS) {
      const all = text(l);
      expect(all, l.id).not.toMatch(/[\u2013\u2014]/);
      expect(all, l.id).not.toMatch(/ {2,}[a-z]+ {2,}[a-z]+\s*undefined/);
      expect(all, `${l.id}: real names in links`).not.toMatch(/https?:\/\/(?![^"\s]*example)[^"\s]+\.com/);
    }
  });

  it('walks from the first lesson to the last', () => {
    const done: Record<string, true> = {};
    for (const l of LESSONS) {
      expect(nextLesson(done)?.id).toBe(l.id);
      done[l.id] = true;
    }
    expect(nextLesson(done)).toBeNull();
    expect(COURSES.map((c) => c.stage)).toEqual([...COURSES.map((c) => c.stage)].sort());
  });

  it('names questions by their text', () => {
    const q = CARDS[0]!.question;
    expect(cardId(q)).toBe(cardId({ ...q }));
    expect(cardId({ ...q, q: `${q.q}?` })).not.toBe(cardId(q));
  });
});

describe('cards and days', () => {
  it('asks known cards rarely and missed cards at once', () => {
    let deck = answerCard({}, 'a', true, 100);
    expect(deck.a!.due).toBe(103);
    deck = answerCard(deck, 'a', true, 103);
    expect(deck.a!.due).toBe(110);
    deck = answerCard(deck, 'a', false, 110);
    expect(deck.a).toMatchObject({ box: 0, due: 110, right: 2, wrong: 1 });
    deck = answerCard(deck, 'b', true, 109);
    expect(dueCards(deck, () => true, 112)).toEqual(['a', 'b']);
    expect(dueCards(deck, (id) => id === 'b', 112)).toEqual(['b']);
    expect(grip(deck, ['a', 'b'])).toBeCloseTo(1 / 3);
  });

  it('counts days in a row', () => {
    const days = { 10: { lesson: 1 }, 11: { cards: 1 }, 12: { shift: 1 }, 14: { game: 1 } };
    expect(streak(days, 12)).toBe(3);
    expect(streak(days, 13)).toBe(3);
    expect(streak(days, 14)).toBe(1);
    expect(streak(days, 16)).toBe(0);
    expect(planDone({ 5: { lesson: 1, cards: 2, shift: 1 } }, 5)).toBe(true);
    expect(planDone({ 5: { lesson: 1, shift: 1 } }, 5)).toBe(false);
  });
});
