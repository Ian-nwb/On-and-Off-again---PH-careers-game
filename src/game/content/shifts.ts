import type { ShiftDef } from '../engine/engine';
import { type Rng, hash, makeRng } from '../engine/rng';
import type { PersonId, TwistId } from '../engine/types';
import { FAMILIES, INCIDENTS, generatedId } from './generated';
import type { Cause, Family } from './generated/kit';
import { TICKETS } from './tickets';

export interface Day {
  id: DayId;
  label: string;
  title: string;
  line: string;
}

export type DayId = 'mon' | 'tue' | 'wed' | 'thu' | 'fri';

export const DAYS: Day[] = [
  { id: 'mon', label: 'Mon', title: 'First day', line: 'Four tickets and a printer named Gerald.' },
  { id: 'tue', label: 'Tue', title: 'Something with the network', line: 'It is DNS. It is always DNS. Except twice.' },
  { id: 'wed', label: 'Wed', title: 'After the updates', line: 'Everything was patched last night. Good luck.' },
  { id: 'thu', label: 'Thu', title: 'Trust nobody, politely', line: 'Not everyone who calls is who they say they are.' },
  { id: 'fri', label: 'Fri', title: '16:55', line: 'Nothing ever happens at 16:55 on a Friday.' },
];

const at = (time: string) => {
  const [h, m] = time.split(':').map(Number);
  return h! * 60 + m!;
};

const OPENS = at('08:00');
const CLOSES = at('17:00');

const shift = (id: string, arrivals: [string, string][], twist?: TwistId): ShiftDef => ({
  id,
  startsAt: OPENS,
  endsAt: CLOSES,
  twist,
  arrivals: arrivals.map(([time, ticket]) => ({ id: ticket, at: at(time) })),
});

const CAMPAIGN: Record<DayId, ShiftDef> = {
  mon: shift('mon', [
    ['08:04', 'slow-pc'],
    ['08:14', 'locked-out'],
    ['13:10', 'gerald'],
    ['13:12', 'no-signal'],
  ]),
  tue: shift('tue', [
    ['08:03', 'no-lease'],
    ['08:08', 'wrong-dns'],
    ['10:30', 'hotel-wifi'],
    ['10:31', 'finance-share'],
    ['15:20', 'rogue-marco'],
    ['15:23', 'rogue-jaz'],
  ]),
  wed: shift('wed', [
    ['08:05', 'bitlocker'],
    ['08:12', 'big-icons'],
    ['10:10', 'quiet-inbox'],
    ['13:15', 'disk-full'],
    ['13:18', 'pdf-wizard'],
  ]),
  thu: shift('thu', [
    ['08:05', 'is-this-real'],
    ['08:36', 'hypothetically'],
    ['11:02', 'cfo-airport'],
    ['11:14', 'ceo-phone'],
    ['15:05', 'last-day'],
  ]),
  fri: shift('fri', [
    ['08:58', 'can-you-hear-me'],
    ['09:10', 'again-and-again'],
    ['13:05', 'time-traveler'],
    ['13:12', 'taxi-laptop'],
    ['16:52', 'loop-dennis'],
    ['16:53', 'loop-marco'],
    ['16:55', 'loop-jaz'],
  ]),
};

/** Tickets that stand on their own and can appear in a daily shift. */
const POOL = [
  'slow-pc',
  'locked-out',
  'gerald',
  'no-signal',
  'no-lease',
  'wrong-dns',
  'hotel-wifi',
  'finance-share',
  'bitlocker',
  'big-icons',
  'quiet-inbox',
  'disk-full',
  'pdf-wizard',
  'is-this-real',
  'hypothetically',
  'cfo-airport',
  'ceo-phone',
  'last-day',
  'can-you-hear-me',
  'again-and-again',
  'time-traveler',
  'taxi-laptop',
];

export const TWISTS: Record<TwistId, { name: string; line: string }> = {
  grumpy: { name: 'Bad coffee day', line: 'The coffee machine is broken. Everyone starts in a worse mood.' },
  'no-mags': { name: 'Mags is on leave', line: 'No hints today. You are the senior now.' },
  rush: { name: 'Everything at once', line: 'Every ticket lands in the first half hour. Pick the order well.' },
};

const SLOTS = ['08:04', '08:11', '10:40', '13:06', '13:14'];
const RUSH_SLOTS = ['08:03', '08:05', '08:09', '08:14', '08:19'];
const DAILY = /^daily:(\d{4}-\d{2}-\d{2})$/;

export const dailyId = (date: Date) => `daily:${date.toISOString().slice(0, 10)}`;

/** Days since launch, for "Daily #12". */
export const dailyNumber = (id: string) =>
  Math.floor((Date.parse(`${DAILY.exec(id)?.[1] ?? '2026-12-24'}T00:00:00Z`) - Date.UTC(2026, 11, 23)) / 86_400_000);

/** Everyone gets the same five tickets on the same day, worked out from the date. */
function daily(id: string): ShiftDef {
  const rng = makeRng(hash(`off-and-on:${id}`));
  const twist = rng.pick<TwistId | undefined>([undefined, undefined, 'grumpy', 'no-mags', 'rush']);
  const slots = twist === 'rush' ? RUSH_SLOTS : SLOTS;
  const picked = rng.shuffle(POOL).slice(0, slots.length);
  return shift(id, picked.map((ticket, i) => [slots[i]!, ticket]), twist);
}

/* ----------------------------------------------------------- after Friday */

const WEEK = /^week:([1-9]\d{0,2}):(mon|tue|wed|thu|fri)$/;
export const weekId = (week: number, day: DayId) => (week === 1 ? day : `week:${week}:${day}`);

export function weekOf(id: string): { week: number; day: DayId } | null {
  if (Object.hasOwn(CAMPAIGN, id)) return { week: 1, day: id as DayId };
  const m = WEEK.exec(id);
  return m && Number(m[1]) > 1 ? { week: Number(m[1]), day: m[2] as DayId } : null;
}

interface CareerDay {
  title: string;
  line: string;
  def: ShiftDef;
}

type Card = { family: Family; cause: Cause };

/** Week 2 starts gentle. The queue stops growing at eight, because the day does not get longer. */
const sizeOf = (week: number, day: number) => Math.min(8, (day === 2 ? 6 : 5) + Math.floor((week - 2) / 2));
const besideIncident = (week: number) => Math.min(4, 2 + Math.floor((week - 2) / 3));

const MORNING = at('08:03');
const LATE_MORNING = at('10:20');
const LUNCH = at('13:05');
const AFTERNOON = at('15:10');
/** An incident gets the stage to itself, so the other tickets keep out of its way. */
const wavesAround = (count: number, incident: number | null) =>
  incident === null ? [MORNING, LATE_MORNING, LUNCH, ...(count >= 7 ? [AFTERNOON] : [])] : incident < at('12:00') ? [MORNING, LUNCH] : [MORNING, LATE_MORNING];

/** Tickets come in waves, like on a real desk: after the start of the day, before and after lunch. */
function waves(count: number, week: number, rng: Rng, starts: number[]): number[] {
  const gap = Math.max(3, 9 - week);
  const out: number[] = [];
  starts.forEach((start, i) => {
    const share = Math.floor(count / starts.length) + (i < count % starts.length ? 1 : 0);
    let t = start + rng.int(0, 9);
    for (let k = 0; k < share; k++) {
      out.push(t);
      t += gap + rng.int(0, 4);
    }
  });
  return out;
}

/** The incidents of the first weeks come in a fixed order, so that nobody meets the hard one first. */
const FRIDAYS = ['outage', 'ransom', 'dhcp', 'loop', 'power'];
function incidentOf(week: number): string {
  const round = Math.floor((week - 2) / FRIDAYS.length);
  const order = round === 0 ? FRIDAYS : makeRng(hash(`fridays:${round}`)).shuffle(FRIDAYS);
  return order[(week - 2) % FRIDAYS.length]!;
}

/** The same list, starting somewhere else every week. */
const turned = <T>(list: T[], by: number): T[] => list.map((_, i) => list[(i + by) % list.length]!);

function dealWeek(week: number): Record<DayId, CareerDay> {
  const rng = makeRng(hash(`off-and-on:week:${week}`));
  // Every cause once, shuffled: nothing repeats within a week.
  let deck: Card[] = rng.shuffle(FAMILIES.flatMap((family) => family.causes.map((cause) => ({ family, cause }))));
  const titled = new Set<string>();
  const special = week >= 3 ? rng.int(0, 3) : -1;
  const out = {} as Record<DayId, CareerDay>;

  DAYS.forEach(({ id: day }, index) => {
    const friday = day === 'fri';
    const incident = friday ? INCIDENTS[incidentOf(week)]! : null;
    const variant = incident ? rng.pick(incident.variants) : '';
    const reporters = incident ? incident.reporters(variant) : [];
    const count = friday ? besideIncident(week) : sizeOf(week, index);
    const busy = new Set<PersonId>(reporters);
    const perFamily = new Map<string, number>();
    const tickets: { id: string; family: Family }[] = [];

    for (const card of deck) {
      if (tickets.length === count) break;
      const { family, cause } = card;
      if ((perFamily.get(family.id) ?? 0) >= 2) continue;
      const free = (cause.who ?? family.who).filter((p) => !busy.has(p));
      if (!free.length) continue;
      const who = rng.pick(free);
      busy.add(who);
      perFamily.set(family.id, (perFamily.get(family.id) ?? 0) + 1);
      tickets.push({ id: generatedId(family.id, cause.id, who, `${week}-${day}`), family });
    }
    deck = deck.filter((c) => !tickets.some((t) => t.id.startsWith(`gen:${c.family.id}:${c.cause.id}:`)));

    const twist = index === special ? rng.pick<TwistId>(count <= 6 ? ['grumpy', 'no-mags', 'rush'] : ['grumpy', 'no-mags']) : undefined;
    const times = twist === 'rush' ? tickets.map((_, i) => at('08:03') + i * 4 + rng.int(0, 2)) : waves(tickets.length, week, rng, wavesAround(tickets.length, incident ? at(incident.at) : null));
    const arrivals = tickets.map((t, i) => ({ id: t.id, at: times[i]! }));
    let t = incident ? at(incident.at) : 0;
    for (const who of reporters) {
      arrivals.push({ id: generatedId(incident!.id, variant, who, `${week}-${day}`), at: t });
      t += rng.int(1, 2);
    }

    // The day is named after what it is about, and no name comes up twice in a week.
    const themes = incident ? incident.days : [...tickets].sort((a, b) => perFamily.get(b.family.id)! - perFamily.get(a.family.id)!).flatMap((x) => turned(x.family.days, week));
    const theme = themes.find((x) => !titled.has(x.title)) ?? themes[0]!;
    const { title, line } = incident ? rng.pick(themes) : theme;
    titled.add(title);
    out[day] = { title, line, def: { id: weekId(week, day), startsAt: OPENS, endsAt: CLOSES, level: week, twist, arrivals } };
  });
  return out;
}

const dealt = new Map<number, Record<DayId, CareerDay>>();
function weekPlan(week: number) {
  let plan = dealt.get(week);
  if (!plan) {
    if (dealt.size > 40) dealt.clear();
    plan = dealWeek(week);
    dealt.set(week, plan);
  }
  return plan;
}

/** Five days for the time card. Week 1 is written by hand, everything after it is dealt. */
export function daysOf(week: number): (Day & { shift: string; twist?: TwistId })[] {
  if (week === 1) return DAYS.map((d) => ({ ...d, shift: d.id }));
  const plan = weekPlan(week);
  return DAYS.map((d) => ({ ...d, title: plan[d.id].title, line: plan[d.id].line, twist: plan[d.id].def.twist, shift: weekId(week, d.id) }));
}

/* -------------------------------------------------------------- practice */

const PRACTICE = /^practice:([a-z-]+)$/;
/** practice:<family>:<number> is a fresh ticket from one family, cause unknown. */
const DRILL = /^practice:([a-z]+):(\d{1,9})$/;

function drill(id: string, name: string, salt: string): ShiftDef | null {
  const family = FAMILIES.find((f) => f.id === name);
  if (!family) return null;
  const rng = makeRng(hash(`drill:${name}:${salt}`));
  const cause = rng.pick(family.causes);
  const who = rng.pick(cause.who ?? family.who);
  return shift(id, [['09:00', generatedId(name, cause.id, who, `p${salt}`)]]);
}

/** Practice runs stay on the phone. Campaign days, career weeks and daily shifts can be ranked. */
export const isRanked = (id: string) => weekOf(id) !== null || DAILY.test(id);

export function shiftById(id: string): ShiftDef | null {
  if (Object.hasOwn(CAMPAIGN, id)) return CAMPAIGN[id as DayId];
  const career = weekOf(id);
  if (career) return weekPlan(career.week)[career.day].def;
  const single = PRACTICE.exec(id)?.[1];
  if (single && Object.hasOwn(TICKETS, single)) return shift(id, [['09:00', single]]);
  const [, family, salt] = DRILL.exec(id) ?? [];
  if (family && salt) return drill(id, family, salt);
  if (DAILY.test(id) && !Number.isNaN(Date.parse(id.slice(6)))) return daily(id);
  return null;
}
