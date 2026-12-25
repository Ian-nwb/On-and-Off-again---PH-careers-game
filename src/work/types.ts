import type { Show } from '../school/types';
import type { NetLab, Net } from './net';
import type { Repo } from './git';
import type { Sheet, SheetAct } from './sheet';
import type { DbId } from './db';
import type { RigId, Values } from './rig';

/** A document on the desk: a receipt, an invoice, a form somebody filled in. */
export interface Paper {
  look: 'receipt' | 'invoice' | 'form' | 'letter' | 'note' | 'card' | 'statement' | 'screen';
  head: string;
  sub?: string;
  rows?: [string, string][];
  table?: { head: string[]; rows: string[][] };
  total?: [string, string][];
  text?: string[];
  /** Written by hand. */
  hand?: string[];
  foot?: string;
}

export interface JobBase {
  id: string;
  title: string;
  /** Who wants it: a colleague by id, or a customer by name. */
  who: string;
  /** What they say when they put it on your desk. */
  brief: string;
  /** Game minutes it takes if nothing goes wrong. */
  minutes: number;
  /** Has to be done this many game minutes after it came in. */
  due?: number;
  level?: 1 | 2 | 3;
  /** Only for one of two roads, see careers/types.ts. */
  road?: string;
  /** The lesson that explains it. */
  learn?: string;
  /** What they say when it went well. */
  after?: string;
}

/** Text, how good it is from 0 to 1, and why. The first one is the best one. */
export type Choice = [text: string, good: number, why: string];

/* ------------------------------------------------------------- talking */

export interface CallJob extends JobBase {
  kind: 'call';
  channel?: 'phone' | 'chat' | 'desk';
  /** How they feel at the start, from 0 to 100. */
  mood: number;
  hello: string;
  /** Your ways to begin. The game knows three for every company. */
  openings?: Choice[];
  /** Questions that prove who it is: what they say, and what stands in the file. */
  verify?: [ask: string, says: string, file: string][];
  /** Somebody who is not who they say they are. */
  impostor?: boolean;
  asks: { q: string; a: string; need?: boolean; mood?: number; /** Said when it was a waste of time. */ no?: string }[];
  account?: { name: string; rows: [string, string][] }[];
  guide?: [title: string, lines: string[]][];
  say: [text: string, mood: number, why: string][];
  fixes: { do: string; ok?: boolean; says?: string; why: string; /** Not without knowing who it is. */ locked?: boolean; /** This one ends careers. */ fatal?: boolean }[];
  close: Choice[];
  code: string[];
  notes: [text: string, wanted: boolean][];
}

export interface WriteJob extends JobBase {
  kind: 'write';
  medium: 'mail' | 'chat' | 'note' | 'report' | 'post';
  to: string;
  subject?: string;
  slots: { ask: string; options: Choice[] }[];
}

export interface StoryNode {
  text: string;
  show?: Show;
  clock?: string;
  options: { say: string; to?: string; good: number; why: string }[];
}
export interface StoryJob extends JobBase {
  kind: 'story';
  start: string;
  nodes: Record<string, StoryNode>;
}

/* --------------------------------------------------------- office things */

export interface SheetJob extends JobBase {
  kind: 'sheet';
  name: string;
  cols: string[];
  rows: (string | number)[][];
  /** Columns with money in them, by letter. */
  money?: string;
  tools?: ('fill' | 'sort' | 'dupes' | 'replace')[];
  goals: { text: string; hint: string; done: (s: Sheet) => boolean; solve: SheetAct[] }[];
}

export interface EncodeJob extends JobBase {
  kind: 'encode';
  form: { id: string; label: string; type?: 'text' | 'number' | 'pick'; options?: string[] }[];
  /** What stands in a record. A question mark means: do not guess, flag it. */
  records: { paper?: Paper; voice?: string[]; is: Record<string, string> }[];
  rules?: string[];
}

export interface InboxJob extends JobBase {
  kind: 'inbox';
  rules: string[];
  acts: string[];
  mails: { from: string; address?: string; subject: string; body: string; file?: string; act: string; also?: string[]; why: string; fatal?: string[] }[];
}

export interface CalendarJob extends JobBase {
  kind: 'calendar';
  days: string[];
  from: number;
  to: number;
  busy: { day: number; at: number; len: number; title: string }[];
  asks: {
    title: string;
    len: number;
    note: string;
    /** Everybody who has to be there. Minutes to add to Manila time, and when they work. */
    zones: { who: string; city: string; shift: number; from: number; to: number }[];
    lastDay?: number;
    firstDay?: number;
    /** Minutes that have to stay free before and after. */
    gap?: number;
  }[];
}

export interface CountJob extends JobBase {
  kind: 'count';
  paper?: Paper;
  show?: Show;
  asks: { q: string; is: number; off?: number; unit?: string; hint: string; why: string }[];
}

export interface HuntJob extends JobBase {
  kind: 'hunt';
  ask: string;
  source?: Paper;
  table?: { head: string[]; rows: string[][] };
  lines?: string[];
  /** Row, or row and column. */
  wrong: { at: number | [number, number]; why: string }[];
}

export interface MatchJob extends JobBase {
  kind: 'match';
  left: { title: string; rows: [id: string, text: string, amount?: string][] };
  right: { title: string; rows: [id: string, text: string, amount?: string][] };
  pairs: [string, string][];
  /** What to do with the ones that have no partner. */
  reasons: string[];
  rest: Record<string, string>;
  end?: { q: string; is: number; hint: string; why: string };
}

export interface JournalJob extends JobBase {
  kind: 'journal';
  accounts: string[];
  papers: { paper: Paper; dr: [account: string, amount: number][]; cr: [account: string, amount: number][]; why: string }[];
}

/** A real machine with real switches: a BIOS, a router, a server. */
export interface SetupJob extends JobBase {
  kind: 'setup';
  rig: RigId;
  /** What is different from the factory settings. */
  start?: Values;
  /** The note with the names and numbers. */
  paper?: Paper;
  goals: { text: string; hint: string; done: (v: Values) => boolean }[];
  /** "page:boot", "set:secure=true", "up:order:usb", "do:save" */
  solution: string[];
}

/* ---------------------------------------------------------- computer work */

export interface CodeJob extends JobBase {
  kind: 'code';
  /** A plain page, React components, or a little Next.js app with folders as addresses. */
  flavor?: 'page' | 'react' | 'next';
  files: { name: string; text: string; lock?: boolean; /** Belongs to it, but nobody has to see it. */ hidden?: boolean }[];
  /** What stands in the address bar, if it is not a web page. */
  place?: string;
  /** Runs inside the page and has to be true. May wait: "await tap('#add'), text('#n') === '1'". */
  goals: { text: string; test: string; hint: string }[];
  solution: Record<string, string>;
}

/** Code with gaps, and what comes out when somebody calls it. */
export interface BlankJob extends JobBase {
  kind: 'blank';
  lang: string;
  file: string;
  /** Gaps are written as {{1}}, {{2}} and so on. */
  code: string;
  /** Either things to choose from, the first one is right, or words to type. */
  gaps: { options?: Choice[]; accept?: string[]; hint: string; why?: string }[];
  runs: { ask: string; out: string; gaps: number[]; bad: string }[];
}

export interface GitJob extends JobBase {
  kind: 'git';
  repo: () => Repo;
  goals: { text: string; hint: string; done: (r: Repo, typed: string[]) => boolean }[];
  solution: string[];
}

export interface SqlJob extends JobBase {
  kind: 'sql';
  db: DbId;
  goals: { text: string; answer: string; hint: string; ordered?: boolean; why?: string }[];
}

export type ChartKind = 'line' | 'bar' | 'pie' | 'scatter' | 'stack';
export interface ChartJob extends JobBase {
  kind: 'chart';
  ask: string;
  x: string[];
  series: { name: string; values: number[] }[];
  unit?: string;
  right: ChartKind[];
  not?: Partial<Record<ChartKind, string>>;
  /** What you would write above it. The first one is right. */
  says: Choice[];
}

export interface BugsJob extends JobBase {
  kind: 'bugs';
  app: AppId;
  /** Ids of the bugs that are in there today. */
  bugs: string[];
}
export type AppId = 'signup' | 'cart' | 'booking' | 'wallet' | 'search';

export interface CasesJob extends JobBase {
  kind: 'cases';
  rule: string;
  /** What has to be covered, and what it is called. */
  need: Record<string, string>;
  options: [test: string, covers: string][];
  max: number;
  why: string;
  /** What you choose, if it is not tests: one number, two numbers. */
  noun?: [one: string, many: string];
}

export interface AlertJob extends JobBase {
  kind: 'alert';
  source: string;
  rows: [string, string][];
  clues: { name: string; show: Show; /** Needed to decide. */ key?: boolean; minutes?: number }[];
  verdict: 'true' | 'benign' | 'false';
  /** Only for real ones. */
  severity?: 'low' | 'medium' | 'high' | 'critical';
  acts: [text: string, wanted: boolean, why: string][];
  why: string;
}

export interface LogRow {
  time: string;
  [field: string]: string;
}
export interface LogsJob extends JobBase {
  kind: 'logs';
  fields: string[];
  rows: LogRow[];
  goals: { text: string; is: string[]; hint: string; why: string }[];
}

export interface NetJob extends JobBase {
  kind: 'net';
  lab: NetLab;
  /** Something that has to work, or a question with an answer. */
  goals: { text: string; hint: string; done?: (n: Net, typed: string[]) => boolean; is?: string[] }[];
  /** Device and command, in order. */
  solution: [device: string, ...lines: string[]][];
}

/* ---------------------------------------------------------- plans and shops */

/** One bar in a timeline. */
export interface PlanTask {
  id: string;
  name: string;
  /** Columns it takes. */
  len: number;
  /** One person or team. Nobody can be in two places. */
  who?: string;
  /** What has to be finished before. */
  needs?: string[];
  /** Stands there already and cannot be moved. */
  at?: number;
  /** Not before this column, and why. */
  from?: [day: number, why: string];
  /** Done by the end of this column, and why. */
  by?: [day: number, why: string];
}
/** Who does what, from when to when, and what has to wait for what. */
export interface PlanJob extends JobBase {
  kind: 'plan';
  /** Names of the columns: "Mon 2", "Tue 3". Days on which nobody works are not in there. */
  days: string[];
  /** What one column is, if it is not a day. */
  unit?: [one: string, many: string];
  /** The last column that is allowed. */
  deadline: number;
  tasks: PlanTask[];
  /** Somebody is not there. */
  off?: { who: string; day: number; why: string }[];
  /** What they ask you as soon as the plan holds. The first answer is the best one. */
  then?: { q: string; options: Choice[] }[];
}

export interface Card {
  id: string;
  text: string;
  /** Where it hangs in the beginning. */
  col: string;
  who?: string;
  tag?: string;
  /** What it costs: points, hours, pesos. */
  size?: number;
  /** What it is worth, if you have to choose. */
  worth?: number;
  /** Is no use without these. */
  needs?: string[];
  /** Has to be in there, whatever it costs. */
  must?: boolean;
  /** Said at the end, if it hung in the wrong place. */
  why?: string;
}
/** A board with cards. Either every card has one right place, or not everything fits and you have to choose. */
export interface BoardJob extends JobBase {
  kind: 'board';
  cols: { id: string; name: string; max?: number }[];
  cards: Card[];
  /** What you know: from the stand-up, from a mail, from the corridor. */
  heard?: [who: string, text: string][];
  rules?: string[];
  /** Where every card belongs. */
  is?: Record<string, string>;
  /** Or: put into this column whatever is worth the most, without going over the limit. */
  fill?: { into: string; limit: number; unit: [one: string, many: string]; worth: string };
}

/** A stand, a price, and people who come or do not come. */
export interface ShopJob extends JobBase {
  kind: 'shop';
  goods: [one: string, many: string];
  /** Costs of one piece. */
  cost: number;
  /** Has to be paid every day, even if nobody comes. */
  fixed: number;
  /** Money in the box when you begin. */
  cash: number;
  price: [from: number, to: number, step: number];
  make: [most: number, step: number];
  /** So many come on a normal day, at the usual price. */
  crowd: number;
  usual: number;
  /** 1 means: ten percent more expensive, ten percent fewer people. */
  care: number;
  days: { name: string; news: string; /** What the news really means, 1 is a normal day. */ rush: number; cost?: number }[];
  /** Bought once, helps on every day that is left. */
  extras?: { id: string; name: string; price: number; lift: number; why: string }[];
}

/** Several things in a row, for Fridays. */
export interface ChainJob extends JobBase {
  kind: 'chain';
  parts: Job[];
}

export type Job =
  | CallJob
  | WriteJob
  | StoryJob
  | SheetJob
  | EncodeJob
  | InboxJob
  | CalendarJob
  | CountJob
  | HuntJob
  | MatchJob
  | JournalJob
  | CodeJob
  | BlankJob
  | GitJob
  | SqlJob
  | ChartJob
  | BugsJob
  | CasesJob
  | AlertJob
  | LogsJob
  | NetJob
  | SetupJob
  | PlanJob
  | BoardJob
  | ShopJob
  | ChainJob;
export type JobKind = Job['kind'];
export type JobOf<K extends JobKind> = Extract<Job, { kind: K }>;

/** What comes out of a job, whatever it was. */
export interface Outcome {
  /** From 0 to 100. */
  score: number;
  good: string[];
  bad: string[];
  /** The one mistake that makes everything else unimportant. */
  fatal?: string;
  /** Game minutes on top, because it took longer. */
  extra?: number;
}

/** How a program is called in lists. */
export const KIND_NAMES: Record<JobKind, string> = {
  call: 'Conversation',
  write: 'Writing',
  story: 'Decision',
  sheet: 'Spreadsheet',
  encode: 'Encoding',
  inbox: 'Inbox',
  calendar: 'Calendar',
  count: 'Calculator',
  hunt: 'Find the mistake',
  match: 'Compare',
  journal: 'Journal',
  code: 'Code',
  blank: 'Code with gaps',
  git: 'Git',
  sql: 'Database',
  chart: 'Chart',
  bugs: 'App under test',
  cases: 'Test cases',
  alert: 'Alert',
  logs: 'Logs',
  net: 'Network',
  setup: 'Settings',
  plan: 'Timeline',
  board: 'Board',
  shop: 'Shop',
  chain: 'The big one',
};
/** The same, for jobs that use a program in an unusual way. */
export const kindName = (job: Job): string => (job.kind === 'cases' && job.noun ? 'Selection' : job.kind === 'blank' && job.lang === 'Letter' ? 'Letter with gaps' : KIND_NAMES[job.kind]);
