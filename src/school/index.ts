import type { Course, Lesson, Question, Step } from './types';
import { STAGES } from './types';
import { COURSES } from './courses';

export { COURSES };
export * from './types';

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

/** The courses of one career, and everything that can be looked up in them. */
export interface School {
  id: string;
  stages: readonly { name: string; line: string }[];
  courses: Course[];
  lessons: Lesson[];
  cards: Card[];
  lesson: Map<string, Lesson>;
  home: Map<string, Course>;
  card: Map<string, Card>;
}
/** Stages from here on are extra. No exam asks for them. */
export const EXTRA_STAGE = 5;
export function makeSchool(id: string, stages: School['stages'], courses: Course[]): School {
  const lessons = courses.flatMap((c) => c.lessons);
  const cards = courses.flatMap((c) => c.lessons.flatMap((l) => l.steps.filter(isQuestion).map((question) => ({ id: cardId(question), question, lesson: l.id, course: c.id }))));
  return { id, stages, courses, lessons, cards, lesson: new Map(lessons.map((l) => [l.id, l])), home: new Map(courses.flatMap((c) => c.lessons.map((l) => [l.id, c] as const))), card: new Map(cards.map((c) => [c.id, c])) };
}

export const SUPPORT_SCHOOL = makeSchool('support', STAGES, COURSES);
/** Where the game began. The rest of the code asks for school(), which changes with the career. */
export const LESSONS: Lesson[] = SUPPORT_SCHOOL.lessons;
export const CARDS: Card[] = SUPPORT_SCHOOL.cards;

let open: School = SUPPORT_SCHOOL;
export const school = (): School => open;
export const enterSchool = (s: School) => void (open = s);

export const lessonById = (id: string | null): Lesson | null => (id ? (open.lesson.get(id) ?? null) : null);
export const courseById = (id: string | null): Course | null => open.courses.find((c) => c.id === id) ?? null;
export const courseOf = (lesson: string): Course => open.home.get(lesson)!;
export const cardById = (id: string): Card | undefined => open.card.get(id);

/** About how long a lesson takes, from the amount to read and the number of things to do. */
export function minutesOf(l: Lesson): number {
  const text = l.steps.map((s) => JSON.stringify(s)).join('').length;
  return Math.max(3, Math.round(text / 1300 + l.steps.filter(isQuestion).length * 0.35));
}

/** The next lesson on the way from zero to job ready. */
export const nextLesson = (done: Record<string, unknown>): Lesson | null => open.lessons.find((l) => !done[l.id]) ?? null;
