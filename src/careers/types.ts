import type { Rng } from '../game/engine/rng';
import type { Progress } from '../game/progress';
import type { Course } from '../school/types';
import type { Job } from '../work/types';
import type { CareerId } from './meta';

/** One of two roads through the same part of a career. The player walks one and may change any time. */
export interface Road {
  id: string;
  name: string;
  line: string;
}
/** What belongs to one road only. Without it, it belongs to both. */
interface OnRoad {
  road?: string;
}
export interface Stage {
  name: string;
  line: string;
}
/** Makes a new job every time, so that there is always another day. */
export interface Family extends OnRoad {
  id: string;
  name: string;
  line: string;
  /** Shows up from this week on. */
  from?: number;
  make: (r: Rng, level: 1 | 2 | 3) => Job;
}
export interface Day {
  title: string;
  line: string;
  /** Minutes after the start of the day, and what lands on the desk. */
  jobs: [at: number, job: Job][];
}
export interface Twist {
  id: string;
  name: string;
  line: string;
  /** More jobs than usual, or less time for each. */
  more?: number;
  quick?: number;
}
export interface CareerRank {
  id: string;
  at: number;
  title: string;
  short: string;
  line: string;
  real: string;
}
export interface PracticeSet extends OnRoad {
  title: string;
  line: string;
  jobs: Job[];
}
/** One minute, as many cards as you can. */
export interface Deck {
  id: string;
  name: string;
  line: string;
  ask: string;
  /** What is shown, what is right, why. The wrong answers come from the other cards or from `others`. */
  cards: { show: string; right: string; why: string; others?: string[] }[];
  /** The same answers every time, in this order. */
  fixed?: string[];
  mono?: boolean;
}
export interface PackArea extends OnRoad {
  id: string;
  name: string;
  /** How a job ad says it. */
  ad: string;
  courses: string[];
  /** Jobs and families that count as practice, by id. */
  jobs: string[];
  game?: [id: string, need: number];
}
export interface CheatSheet extends OnRoad {
  title: string;
  line: string;
  rows: [string, string][];
}
export interface PackQuestion extends OnRoad {
  id: string;
  q: string;
  hits: string[];
  topic: 'you' | 'people' | 'tech' | 'tickets';
}

/** Other words for the pages about applying, for somebody who does not apply anywhere. */
export interface OwnWords {
  /** What stands on the board in the classroom. */
  path: string;
  ready: string;
  readyLine: string;
  /** From this percentage on. The highest first. */
  verdicts: [at: number, title: string, line: string][];
  before: string;
  answers: string;
  lines: string;
  linesNote: string;
  linesNone: string;
  copied: string;
  quiet: string;
  talk: string;
  talkGo: string;
  stories: string;
  paper: string;
  /** Instead of the questions that come up in every interview. */
  always: { id: string; q: string; hits: string[] }[];
}

/** Everything that makes one career different from the others. */
export interface Pack {
  id: CareerId;
  /** What the mentor says on your first day. */
  hello: string[];
  stages: Stage[];
  courses: Course[];
  /** A choice between two roads, and the stage where they part. */
  roads?: { stage: number; title: string; line: string; list: Road[] };
  /** The one that is open right now. */
  road?: string;
  week: Day[];
  families: Family[];
  practice: PracticeSet[];
  decks: Deck[];
  /** Games from the breakroom downstairs that fit here as well. */
  games?: string[];
  twists: Twist[];
  ranks: CareerRank[];
  areas: PackArea[];
  sheets: CheatSheet[];
  questions: PackQuestion[];
  /** Names for the topics in the interview, if "tech" and "tickets" do not fit. */
  topics?: { tech: string; tickets: string };
  /** What the last page of the trial week says. */
  contract: { by: string; role: string; rows: [string, string][] };
  resume: (p: Progress, solved: number) => string[];
  /** One sentence about what to do outside of this game. */
  real: string;
  own?: OwnWords;
}
