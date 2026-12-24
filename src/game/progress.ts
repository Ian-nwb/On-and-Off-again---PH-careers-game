import { ticketById } from './content/tickets';
import type { Deck } from './cards';
import { type DayLog, logDay } from './days';
import type { GradeId, ShiftSummary } from './engine/score';
import type { Action, SkillId } from './engine/types';
import type { DayRun } from '../work/day';

const KEY = 'off-and-on:progress';
const SHIFT_KEY = 'off-and-on:shift';
const DAY_KEY = 'off-and-on:day';

export interface Settings {
  sound: boolean;
  music: boolean;
  haptics: boolean;
  /** Fewer pixels, no shadows: for phones that get warm. */
  light: boolean;
  text: 'm' | 'l' | 'xl';
  /** Time of the daily reminder, or empty. */
  remind: string;
}

export interface Progress {
  v: 1;
  seenIntro: boolean;
  /** Finished or skipped the tutorial. */
  toured: boolean;
  best: Record<string, { points: number; percent: number; grade: GradeId }>;
  /** Your case book: ticket ids, or "family/cause" for generated ones. */
  tickets: Record<string, { points: number; stars: number; times: number }>;
  skills: Partial<Record<SkillId, { got: number; max: number }>>;
  interview: Record<string, 'got' | 'again'>;
  /** Drawn with a finger as an SVG path, or "text:" and a name. */
  signature: string;
  lessons: Record<string, { stars: number; times: number; day: number }>;
  tests: Record<string, { best: number; passed: boolean; times: number; day: number }>;
  cards: Deck;
  missions: Record<string, { times: number; clean: boolean }>;
  games: Record<string, { best: number; times: number }>;
  builds: { guided: number; alone: number; best: number; cases: string[] };
  coins: number;
  /** Everything ever earned, so stickers do not disappear when you go shopping. */
  earned: number;
  owned: string[];
  placed: string[];
  stickers: Record<string, number>;
  days: Record<string, DayLog>;
  /** Day on which the plan was paid out last. */
  planned: number;
  /** Your STAR stories, in your own words. They stay on this phone. */
  stories: Record<string, { s: string; t: string; a: string; r: string }>;
  /** The job you are learning right now. */
  career: string;
  /** Careers you have looked into, and since when. */
  begun: Record<string, number>;
  /** Contracts you signed, by career. */
  signed: Record<string, number>;
  /** Best run of every work day in the other careers, like "books:1:0". */
  work: Record<string, { points: number; percent: number; grade: GradeId }>;
  /** Jobs and practice in the other careers, by id. */
  jobs: Record<string, { stars: number; times: number }>;
  /** Which of two roads you walk, in careers that have them. */
  roads: Record<string, string>;
  settings: Settings;
}

export const blank = (): Progress => ({
  v: 1,
  seenIntro: false,
  toured: false,
  best: {},
  tickets: {},
  skills: {},
  interview: {},
  signature: '',
  lessons: {},
  tests: {},
  cards: {},
  missions: {},
  games: {},
  builds: { guided: 0, alone: 0, best: 0, cases: [] },
  coins: 0,
  earned: 0,
  owned: [],
  placed: [],
  stickers: {},
  days: {},
  planned: 0,
  stories: {},
  career: 'support',
  begun: {},
  signed: {},
  work: {},
  jobs: {},
  roads: {},
  settings: { sound: true, music: true, haptics: true, light: false, text: 'm', remind: '' },
});

/** Embedded previews can refuse storage. The game still runs. */
export function read<T>(key: string): T | null {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

export function write(key: string, value: unknown) {
  try {
    if (value === null) localStorage.removeItem(key);
    else localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* Nothing to do: progress lives in memory for this visit. */
  }
}

/**
 * Takes whatever is stored and makes it fit. Saves from version 1 lack most fields, and a
 * backup may have been typed by hand, so every field has to have the right shape or it is dropped.
 */
export function mend(saved: unknown): Progress {
  const base = blank();
  if (!saved || typeof saved !== 'object' || (saved as Progress).v !== 1) return base;
  const from = saved as Record<string, unknown>;
  const out = { ...base } as unknown as Record<string, unknown>;
  for (const [key, fallback] of Object.entries(base)) {
    const value = from[key];
    if (value === undefined || value === null) continue;
    if (Array.isArray(fallback)) {
      if (Array.isArray(value)) out[key] = value.filter((x) => typeof x === 'string');
    } else if (typeof fallback === 'object') {
      if (typeof value === 'object' && !Array.isArray(value)) out[key] = { ...fallback, ...value };
    } else if (typeof value === typeof fallback && (typeof value !== 'number' || Number.isFinite(value))) out[key] = value;
  }
  const p = out as unknown as Progress;
  // Until version 3 there was only one contract, and the signature was the proof.
  if (p.signature && !from.signed) p.signed = { support: 1 };
  return p;
}

export const loadProgress = (): Progress => mend(read(KEY));
export const saveProgress = (p: Progress) => write(KEY, p);

export interface SavedShift {
  v: number;
  shift: string;
  actions: Action[];
}
export const loadShift = () => read<SavedShift>(SHIFT_KEY);
export const saveShift = (s: SavedShift | null) => write(SHIFT_KEY, s);

/** A work day in one of the other careers that was left in the middle. */
export const loadDay = () => read<DayRun>(DAY_KEY);
export const saveDay = (d: DayRun | null) => write(DAY_KEY, d);

/** A shift that ended on the news never replaces one that did not. */
const beats = (sum: ShiftSummary, best: Progress['best'][string] | undefined) => {
  if (!best) return true;
  const [now, then] = [sum.grade === 'news', best.grade === 'news'];
  return now === then ? sum.points > best.points : then;
};

/** Fold a finished shift into the running totals. */
export function record(p: Progress, sum: ShiftSummary): Progress {
  const best = p.best[sum.shift];
  const tickets = { ...p.tickets };
  for (const t of sum.tickets) {
    const key = ticketById(t.id).variant ?? t.id;
    const old = tickets[key];
    tickets[key] = {
      points: Math.max(old?.points ?? 0, t.points),
      stars: Math.max(old?.stars ?? 0, t.stars),
      times: (old?.times ?? 0) + 1,
    };
  }
  const skills = { ...p.skills };
  for (const [id, s] of Object.entries(sum.skills) as [SkillId, { got: number; max: number }][]) {
    const old = skills[id] ?? { got: 0, max: 0 };
    // Recent shifts count more, so practice shows.
    skills[id] = { got: old.got * 0.6 + s.got, max: old.max * 0.6 + s.max };
  }
  return {
    ...p,
    tickets,
    skills,
    days: logDay(p.days, 'shift'),
    best: beats(sum, best) ? { ...p.best, [sum.shift]: { points: sum.points, percent: sum.percent, grade: sum.grade } } : p.best,
  };
}

/* --------------------------------------------------------------- backup */

const HEAD = 'OFFON2:';

const toText = (bytes: Uint8Array) => btoa(Array.from(bytes, (b) => String.fromCharCode(b)).join(''));
const toBytes = (text: string) => Uint8Array.from(atob(text), (c) => c.charCodeAt(0));
const pipe = async (bytes: Uint8Array<ArrayBuffer>, through: CompressionStream | DecompressionStream) =>
  new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(through)).arrayBuffer());

/** Everything you have done, as one long word. */
export async function exportProgress(p: Progress): Promise<string> {
  const packed = await pipe(new TextEncoder().encode(JSON.stringify(p)), new CompressionStream('gzip'));
  return HEAD + toText(packed);
}

export async function importProgress(code: string): Promise<Progress | null> {
  try {
    const text = code.replace(/\s+/g, '');
    if (!text.startsWith(HEAD)) return null;
    const plain = await pipe(toBytes(text.slice(HEAD.length)) as Uint8Array<ArrayBuffer>, new DecompressionStream('gzip'));
    const saved = JSON.parse(new TextDecoder().decode(plain)) as unknown;
    return saved && typeof saved === 'object' && (saved as Progress).v === 1 ? { ...mend(saved), seenIntro: true } : null;
  } catch {
    return null;
  }
}
