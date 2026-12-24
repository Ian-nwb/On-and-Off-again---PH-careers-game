import { ticketById } from './content/tickets';
import type { GradeId, ShiftSummary } from './engine/score';
import type { Action, SkillId } from './engine/types';

const KEY = 'off-and-on:progress';
const SHIFT_KEY = 'off-and-on:shift';

export interface Progress {
  v: 1;
  /** Random id for this phone. It never leaves it, except to own a leaderboard row. */
  player: string;
  initials: string;
  seenIntro: boolean;
  best: Record<string, { points: number; percent: number; grade: GradeId }>;
  /** Your case book: ticket ids, or "family/cause" for generated ones. */
  tickets: Record<string, { points: number; stars: number; times: number }>;
  skills: Partial<Record<SkillId, { got: number; max: number }>>;
  interview: Record<string, 'got' | 'again'>;
  /** Drawn with a finger as an SVG path, or "text:" and a name. */
  signature: string;
  settings: { sound: boolean; music: boolean; haptics: boolean; share: boolean };
}

const uuid = () =>
  typeof crypto !== 'undefined' && 'randomUUID' in crypto
    ? crypto.randomUUID()
    : 'xxxxxxxx-xxxx-4xxx-8xxx-xxxxxxxxxxxx'.replace(/x/g, () => Math.floor(Math.random() * 16).toString(16));

/** Safe to use on the server, where there is no phone to give an id to. */
export const blank = (): Progress => ({
  v: 1,
  player: '',
  initials: '',
  seenIntro: false,
  best: {},
  tickets: {},
  skills: {},
  interview: {},
  signature: '',
  settings: { sound: true, music: true, haptics: true, share: true },
});
const fresh = (): Progress => ({ ...blank(), player: uuid() });

/** Private windows and embedded previews can refuse storage. The game still runs. */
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

export function loadProgress(): Progress {
  const saved = read<Progress>(KEY);
  if (!saved || saved.v !== 1) return fresh();
  const base = fresh();
  return { ...base, ...saved, settings: { ...base.settings, ...saved.settings } };
}

export const saveProgress = (p: Progress) => write(KEY, p);

export interface SavedShift {
  v: number;
  shift: string;
  actions: Action[];
}
export const loadShift = () => read<SavedShift>(SHIFT_KEY);
export const saveShift = (s: SavedShift | null) => write(SHIFT_KEY, s);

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
    best: beats(sum, best) ? { ...p.best, [sum.shift]: { points: sum.points, percent: sum.percent, grade: sum.grade } } : p.best,
  };
}
