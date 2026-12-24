import { today } from './days';

/** Spaced repetition with six boxes. A card moves up when you know it and falls back when you do not. */
export interface CardState {
  box: number;
  /** Day number from which it is asked again. */
  due: number;
  right: number;
  wrong: number;
}
export type Deck = Record<string, CardState>;

const WAIT = [0, 1, 3, 7, 16, 35];
export const LAST_BOX = WAIT.length - 1;

/**
 * First meeting in a lesson: known cards start a little higher, so nobody drowns in reviews.
 * After that it is one box up, or back to the start.
 */
export function answerCard(deck: Deck, id: string, right: boolean, day = today()): Deck {
  const old = deck[id];
  const box = right ? Math.min(LAST_BOX, old ? old.box + 1 : 2) : 0;
  return {
    ...deck,
    [id]: { box, due: day + (right ? WAIT[box]! : 0), right: (old?.right ?? 0) + (right ? 1 : 0), wrong: (old?.wrong ?? 0) + (right ? 0 : 1) },
  };
}

/** Due cards, the shakiest first. */
export const dueCards = (deck: Deck, known: (id: string) => boolean, day = today()): string[] =>
  Object.entries(deck)
    .filter(([id, c]) => c.due <= day && known(id))
    .sort(([, a], [, b]) => a.box - b.box || a.due - b.due)
    .map(([id]) => id);

/** Share of cards that sit in the upper boxes, from 0 to 1. */
export function grip(deck: Deck, ids: string[]): number {
  if (!ids.length) return 0;
  return ids.reduce((sum, id) => sum + Math.min(1, (deck[id]?.box ?? 0) / 3), 0) / ids.length;
}
