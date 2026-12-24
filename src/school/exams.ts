import { type Card, type Course, type School, EXTRA_STAGE, courseById, school } from './index';

export interface Paper {
  title: string;
  line: string;
  minutes: number;
  pass: number;
  cards: Card[];
}
export type ExamId = 'mock' | 'final' | 'place';

/** Tech support came first, so its exams have the short names. */
export const examId = (kind: ExamId, career = school().id) => (career === 'support' ? kind : `${career}:${kind}`);
const kindOf = (id: string): ExamId | null => {
  const kind = id.split(':').at(-1)!;
  return kind === 'mock' || kind === 'final' || kind === 'place' ? kind : null;
};
export const isPlacement = (id: string) => kindOf(id) === 'place';

const mix = <T,>(items: readonly T[]) =>
  items
    .map((x) => [Math.random(), x] as const)
    .sort((a, b) => a[0] - b[0])
    .map((x) => x[1]);

/** Pairs and sorting tell you on the way whether you are right, so they are no use in an exam. */
const examCards = (s: School): Card[] => s.cards.filter((c) => c.question.t !== 'match' && c.question.t !== 'sort');
/** Everything up to job ready. The deep dives are extra, so no exam asks for them. */
const core = (s: School): Course[] => s.courses.filter((c) => c.stage < EXTRA_STAGE);

/** The same number from every course, topped up at random. */
function spread(s: School, count: number): Card[] {
  const cards = examCards(s);
  const courses = core(s);
  const each = Math.floor(count / courses.length);
  const first = courses.flatMap((c) => mix(cards.filter((x) => x.course === c.id)).slice(0, each));
  const rest = mix(cards.filter((x) => courses.some((c) => c.id === x.course) && !first.includes(x))).slice(0, count - first.length);
  return mix([...first, ...rest]);
}

export function paperOf(id: string): Paper | null {
  const s = school();
  const kind = kindOf(id);
  if (kind === 'final') return { title: 'Full mock exam', line: '60 questions from everywhere, 60 minutes, no feedback until the end. 75% passes.', minutes: 60, pass: 75, cards: spread(s, 60) };
  if (kind === 'mock') return { title: 'Short mock exam', line: '20 questions from everywhere, 15 minutes. 75% passes.', minutes: 15, pass: 75, cards: spread(s, 20) };
  if (kind === 'place')
    return {
      title: 'Find your level',
      line: 'One question per course, from easy to hard. Guess nothing: if you do not know, pick anything and move on.',
      minutes: 0,
      pass: 101,
      cards: core(s)
        .map((c) => mix(examCards(s).filter((x) => x.course === c.id && x.question.t === 'pick'))[0])
        .filter((c): c is Card => !!c),
    };
  const course = courseById(id);
  return course ? { title: `${course.title}, the test`, line: 'Ten questions, no feedback until the end. 80% passes.', minutes: 0, pass: 80, cards: mix(examCards(s).filter((x) => x.course === id)).slice(0, 10) } : null;
}
