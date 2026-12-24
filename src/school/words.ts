import { LESSONS, type Lesson } from './index';

export interface Word {
  word: string;
  meaning: string;
  lesson: Lesson;
}

/** Every word that a lesson explains, once, from A to Z. */
export const GLOSSARY: Word[] = [
  ...new Map(LESSONS.flatMap((l) => l.steps.flatMap((s) => (s.t === 'words' ? s.words.map(([word, meaning]) => [word.toLowerCase(), { word, meaning, lesson: l }] as const) : [])))).values(),
].sort((a, b) => a.word.localeCompare(b.word));
