import type {
  Account,
  AppId,
  Bench,
  Channel,
  Level,
  MailView,
  NoteQuality,
  PersonId,
  RowAction,
  Shift,
  SkillId,
  TeamId,
  Ticket,
  Tone,
  VerifyHow,
  World,
} from './types';
import type { Rng } from './rng';

/** Helpers handed to ticket handlers. They only touch the current ticket. */
export interface Ctx {
  s: Shift;
  t: Ticket;
  w: World;
  arg: string;
  /** The requester speaks. */
  say(text: string, mood?: number): void;
  /** Someone else speaks (approver, network engineer...). */
  other(name: string, text: string): void;
  sys(text: string): void;
  mood(delta: number): void;
  clue(text: string): void;
  flag(key: string, value?: boolean | number | string): void;
  /** Park the ticket for some minutes, then run `then[key]`. */
  wait(minutes: number, note: string, key: string): void;
  /** A wrong turn: costs points once. */
  miss(id: string): void;
  /** Real damage: data loss, collateral outage. */
  harm(text: string): void;
  /** A policy or security violation. */
  strike(text: string): void;
  /** Restart the PC: a five-minute wait, and unsaved work is gone. */
  restart(): void;
  /** Credentials handed to an attacker. Ends the shift. */
  breach(text: string): void;
}

export type Handler = (c: Ctx) => void;

export interface Ask {
  id: string;
  say: string;
  reply: string | ((w: World, t: Ticket) => string);
  cost?: number;
  mood?: number;
  clue?: string;
  when?: (t: Ticket, w: World) => boolean;
  do?: Handler;
}

export interface NoteDef {
  text: string;
  q: NoteQuality;
  why: string;
}

export interface VerifyOverride {
  /** What the caller says before you do it anyway. */
  protest?: string;
  reply: string;
  /** Who answers, when it is not the caller. */
  name?: string;
  result: 'strong' | 'weak' | 'fail';
  clue?: string;
}

export interface TicketDef {
  id: string;
  who: PersonId;
  /** Whose account the work is about, when it is not the requester. */
  target?: PersonId;
  channel: Channel;
  subject: string;
  body: string;
  /** Shown instead of the phone number on file when a stranger calls. */
  callerId?: string;
  /** The camera must not give away where the caller really is. */
  unseen?: boolean;
  /** The caller is not who they say they are. */
  impostor?: boolean;
  /** Big enough to declare a major incident. */
  major?: boolean;
  /** "family/cause" on generated tickets. */
  variant?: string;
  kind: 'incident' | 'request';
  triage: [Level, Level];
  triageOk?: [Level, Level][];
  triageWhy: string;
  mood?: number;
  skills: SkillId[];
  kb: string[];
  /** Extra directory entries that are searchable on this ticket. */
  people?: PersonId[];
  /** Tickets sharing a key have the same cause and can be linked. */
  problem?: string;
  setup?: (w: World, rng: Rng) => void;
  asks: Ask[];
  /** Handlers keyed by "cmd:ipconfig /renew", "dir:unlock", "app:services/spooler/restart"... */
  on?: Record<string, Handler>;
  then?: Record<string, Handler>;
  verify?: Partial<Record<VerifyHow, VerifyOverride>>;
  /** The symptom is gone. */
  fixed: (w: World) => boolean;
  /** The cause is gone. Defaults to `fixed`. */
  root?: (w: World) => boolean;
  /** What happens later when only the symptom was fixed. */
  relapse?: string;
  works: string;
  broken: string | ((w: World) => string);
  /** There is nothing for the user to try (reports, leavers, hand-offs). */
  noTest?: boolean;
  /** Right ways to end the ticket. The first one is the best. */
  finish: ('resolve' | TeamId)[];
  /** Reply from the team when escalated correctly. */
  teamReply?: string;
  /** What a needless escalation looks like. */
  bounce?: string;
  notes: NoteDef[];
  hints: string[];
  debrief: { title: string; body: string };
  interview: { q: string; hits: string[] };
  /** Handle time a good tech needs, in minutes. */
  par: number;
}

export type { Account, AppId, Bench, MailView, RowAction, Tone };
