import { describe, expect, it } from 'vitest';
import { answerCard, dueCards, grip } from '../src/game/cards';
import { planDone, streak } from '../src/game/days';
import { CARDS, COURSES, LESSONS, cardId, nextLesson } from '../src/school';
import { checkLesson } from './rules';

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
    checkLesson(l);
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
