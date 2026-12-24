import { type Lesson, type School, LESSONS, school } from './index';

export interface Word {
  word: string;
  meaning: string;
  lesson: Lesson;
}

const collect = (lessons: Lesson[]): Word[] =>
  [...new Map(lessons.flatMap((l) => l.steps.flatMap((s) => (s.t === 'words' ? s.words.map(([word, meaning]) => [word.toLowerCase(), { word, meaning, lesson: l }] as const) : [])))).values()].sort((a, b) => a.word.localeCompare(b.word));

/** Every word that a lesson of tech support explains, once, from A to Z. */
export const GLOSSARY: Word[] = collect(LESSONS);

const made = new Map<School, Word[]>();
/** The same for the career that is open right now. */
export function glossary(): Word[] {
  const s = school();
  if (s.id === 'support') return GLOSSARY;
  const list = made.get(s) ?? collect(s.lessons);
  made.set(s, list);
  return list;
}
