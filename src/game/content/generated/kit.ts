import type { Ask, NoteDef, TicketDef, VerifyOverride } from '../../engine/def';
import { type Rng, hash, makeRng } from '../../engine/rng';
import type { Channel, Level, PersonId, SkillId, World } from '../../engine/types';
import { PEOPLE } from '../people';

/** What the requester answers to one of the family's questions. */
export interface Reply {
  text: string | ((w: World) => string);
  clue?: string;
  mood?: number;
  do?: Ask['do'];
}

/**
 * A question or an instruction. Every cause in a family offers the same list,
 * because a line that only shows up when it is the answer would be the answer.
 */
export interface Question extends Partial<Reply> {
  id: string;
  say: string;
  cost?: number;
  when?: Ask['when'];
}

export interface Cause {
  id: string;
  /** Who this can happen to. Defaults to the family's list. */
  who?: PersonId[];
  /** Overrides the opening's subject, for tickets that are about one document. */
  subject?: string;
  setup: (w: World, who: PersonId, rng: Rng) => void;
  replies: Record<string, Reply>;
  on?: TicketDef['on'];
  then?: TicketDef['then'];
  verify?: TicketDef['verify'];
  fixed: (w: World) => boolean;
  root?: (w: World) => boolean;
  relapse?: string;
  finish?: TicketDef['finish'];
  noTest?: boolean;
  impostor?: boolean;
  teamReply?: string;
  bounce?: string;
  works?: string;
  note: string;
  /** Causes that share this key have the same right note, so they never serve as each other's wrong one. */
  twin?: string;
  hint: string;
  debrief: { title: string; body: string };
  par: number;
}

export interface Opening {
  /** Only for people who would write like this. */
  casual?: boolean;
  channel: Channel;
  subject: string;
  body: string;
}

export interface Family {
  id: string;
  /** What the user says, in three words. */
  name: string;
  who: PersonId[];
  kind?: 'incident' | 'request';
  openings: Opening[];
  triage: [Level, Level];
  triageOk?: [Level, Level][];
  triageWhy: string;
  skills: SkillId[];
  kb: string[];
  /** Runs before the cause's own setup. */
  setup?: (w: World, who: PersonId) => void;
  questions: Question[];
  joke: { say: string; replies: string[]; mood: number };
  on?: TicketDef['on'];
  works: string[];
  broken: string[];
  vague: { text: string; why: string };
  firstHint: string;
  interview: TicketDef['interview'];
  callerId?: string;
  unseen?: boolean;
  /** Shift titles for a day that leans on this family. */
  days: { title: string; line: string }[];
  causes: Cause[];
}

export const fill = (text: string, who: PersonId) =>
  text.replace(/\{(first|name|role)\}/g, (_, key: 'first' | 'name' | 'role') => PEOPLE[who][key]);

/** Names in the answers to an identity check depend on who the ticket is about. */
function checks(verify: Cause['verify'], who: PersonId): TicketDef['verify'] {
  if (!verify) return undefined;
  const named = (x: VerifyOverride): VerifyOverride => ({
    ...x,
    reply: fill(x.reply, who),
    name: x.name && fill(x.name, who),
    clue: x.clue && fill(x.clue, who),
  });
  return Object.fromEntries(Object.entries(verify).map(([how, x]) => [how, named(x)]));
}

const CASUAL: PersonId[] = ['bea', 'jaz', 'dennis', 'theo', 'dong', 'owen'];

const sameIn = (a: Cause, b: Cause) => a === b || (a.twin !== undefined && a.twin === b.twin);

/**
 * Same complaint, different cause. Who calls, how they put it and what is
 * wrong are independent, so nothing they say first gives the answer away.
 */
export function buildTicket(family: Family, cause: Cause, who: PersonId, id: string): TicketDef {
  const rng = makeRng(hash(id));
  const opening = rng.pick(family.openings.filter((o) => !o.casual || CASUAL.includes(who)));
  const wrong = rng.pick(family.causes.filter((c) => !sameIn(c, cause)));
  const notes: NoteDef[] = [
    { text: fill(cause.note, who), q: 'good', why: 'It matches what you saw, and the next tech can search for it.' },
    { text: fill(wrong.note, who), q: 'bad', why: 'That is somebody else\'s ticket. The evidence on this one says something different.' },
    { text: fill(family.vague.text, who), q: 'meh', why: family.vague.why },
  ];
  const asks: Ask[] = family.questions.map((q) => {
    const r: Partial<Reply> = cause.replies[q.id] ?? q;
    const text = r.text ?? 'I am not sure what you mean.';
    return {
      id: q.id,
      say: q.say,
      reply: typeof text === 'string' ? fill(text, who) : (w) => fill(text(w), who),
      clue: r.clue,
      mood: r.mood,
      cost: q.cost,
      when: q.when,
      do: r.do,
    };
  });
  asks.push({ id: 'joke', say: family.joke.say, reply: rng.pick(family.joke.replies), mood: family.joke.mood });
  return {
    id,
    who,
    variant: `${family.id}/${cause.id}`,
    channel: opening.channel,
    subject: fill(cause.subject ?? opening.subject, who),
    body: fill(opening.body, who),
    callerId: family.callerId,
    unseen: family.unseen,
    impostor: cause.impostor,
    kind: family.kind ?? 'incident',
    triage: family.triage,
    triageOk: family.triageOk,
    triageWhy: family.triageWhy,
    mood: 66 + rng.int(0, 10),
    skills: family.skills,
    kb: family.kb,
    setup: (w, r) => {
      family.setup?.(w, who);
      cause.setup(w, who, r);
    },
    asks,
    on: { ...family.on, ...cause.on },
    then: cause.then,
    verify: checks(cause.verify, who),
    fixed: cause.fixed,
    root: cause.root,
    relapse: cause.relapse ? fill(cause.relapse, who) : undefined,
    works: fill(cause.works ?? rng.pick(family.works), who),
    broken: fill(rng.pick(family.broken), who),
    noTest: cause.noTest,
    finish: cause.finish ?? ['resolve'],
    teamReply: cause.teamReply ? fill(cause.teamReply, who) : undefined,
    bounce: cause.bounce,
    notes,
    hints: [family.firstHint, cause.hint],
    debrief: cause.debrief,
    interview: family.interview,
    par: cause.par,
  };
}
