import type { Course, Lesson, Question, Step } from './types';
import { COURSES } from './courses';

export { COURSES };
export * from './types';

export const LESSONS: Lesson[] = COURSES.flatMap((c) => c.lessons);
const byId = new Map(LESSONS.map((l) => [l.id, l]));
const home = new Map(COURSES.flatMap((c) => c.lessons.map((l) => [l.id, c] as const)));
export const lessonById = (id: string | null): Lesson | null => (id ? (byId.get(id) ?? null) : null);
export const courseById = (id: string | null): Course | null => COURSES.find((c) => c.id === id) ?? null;
export const courseOf = (lesson: string): Course => home.get(lesson)!;

const QUESTIONS = new Set(['pick', 'many', 'order', 'match', 'sort', 'type', 'spot']);
export const isQuestion = (s: Step): s is Question => QUESTIONS.has(s.t);

/** Stable name for a question, so its review history survives when lessons around it change. */
export function cardId(q: Question): string {
  let h = 2166136261;
  for (let i = 0; i < q.q.length; i++) h = Math.imul(h ^ q.q.charCodeAt(i), 16777619);
  return `${q.t}${(h >>> 0).toString(36)}`;
}

export interface Card {
  id: string;
  question: Question;
  lesson: string;
  course: string;
}
export const CARDS: Card[] = COURSES.flatMap((c) => c.lessons.flatMap((l) => l.steps.filter(isQuestion).map((question) => ({ id: cardId(question), question, lesson: l.id, course: c.id }))));
const cards = new Map(CARDS.map((c) => [c.id, c]));
export const cardById = (id: string): Card | undefined => cards.get(id);

/** About how long a lesson takes, from the amount to read and the number of things to do. */
export function minutesOf(l: Lesson): number {
  const text = l.steps.map((s) => JSON.stringify(s)).join('').length;
  return Math.max(3, Math.round(text / 1300 + l.steps.filter(isQuestion).length * 0.35));
}

/** The next lesson on the way from zero to job ready. */
export const nextLesson = (done: Record<string, unknown>): Lesson | null => LESSONS.find((l) => !done[l.id]) ?? null;
