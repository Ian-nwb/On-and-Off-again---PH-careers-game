import { PEOPLE, TEAM_NAMES } from '../content/people';
import type { TicketDef } from './def';
import { MATRIX, MAX_POINTS, POINTS, SLA } from './rules';
import type { Outcome, ScoreLine, Shift, SkillId, TeamId, Ticket, TicketResult } from './types';

export type Ending =
  | { outcome: 'resolve'; noteIndex: number }
  | { outcome: 'escalate'; team: TeamId; noteIndex: number }
  | { outcome: 'linked'; parent: Ticket }
  | { outcome: 'handover'; noteIndex: null }
  | { outcome: 'breach'; noteIndex: null };

const starsFor = (mood: number) => (mood >= 84 ? 5 : mood >= 66 ? 4 : mood >= 48 ? 3 : mood >= 28 ? 2 : 1);

export function scoreTicket(s: Shift, t: Ticket, def: TicketDef, how: Ending): TicketResult {
  const p = MATRIX[def.triage[0]][def.triage[1]];
  const fixed = def.fixed(t.world);
  const root = def.root ? def.root(t.world) : fixed;
  const first = PEOPLE[def.who].first;

  let outcome: Outcome;
  let cause = 0;
  let causeNote = '';
  let aftermath: string | null = null;
  let moodShift = 0;

  if (how.outcome === 'linked') {
    const parent = how.parent.result!;
    outcome = 'linked';
    cause = parent.lines.find((l) => l.label === 'Problem solved')?.points ?? 0;
    causeNote = 'Same cause as the ticket it was linked to';
    moodShift = 6;
  } else if (how.outcome === 'breach') {
    outcome = 'breach';
    causeNote = 'An attacker got in';
    moodShift = -100;
  } else if (how.outcome === 'handover') {
    outcome = 'handover';
    causeNote = 'Left for the night shift';
    aftermath = 'The night shift picked it up and asked who left it like this.';
    moodShift = -25;
  } else if (how.outcome === 'resolve') {
    if (!def.finish.includes('resolve') && fixed) {
      outcome = 'symptom';
      cause = POINTS.cause * 0.5;
      causeNote = 'This needed another team as well';
      aftermath = `${TEAM_NAMES[def.finish[0] as TeamId]} found out about it from someone else.`;
      moodShift = -4;
    } else if (fixed && root) {
      outcome = 'solved';
      cause = POINTS.cause;
      moodShift = 8;
    } else if (fixed) {
      outcome = 'symptom';
      cause = POINTS.cause * 0.5;
      causeNote = 'Symptom gone, cause still there';
      aftermath = def.relapse ?? `${first} called back later the same day. Same problem.`;
      moodShift = -14;
    } else {
      outcome = 'unsolved';
      causeNote = 'Closed while it was still broken';
      aftermath = `${first} reopened it four minutes later. In capital letters.`;
      moodShift = -35;
    }
  } else {
    const team = TEAM_NAMES[how.team];
    if (def.finish.includes(how.team)) {
      outcome = 'escalated';
      cause = fixed && root ? POINTS.cause : fixed ? POINTS.cause * 0.75 : POINTS.cause * 0.5;
      causeNote = fixed ? '' : 'Right team, but the first steps were skipped';
      moodShift = 6;
      aftermath = def.teamReply ?? null;
    } else if (def.finish.some((x) => x !== 'resolve')) {
      outcome = 'misrouted';
      cause = fixed ? POINTS.cause * 0.4 : POINTS.cause * 0.15;
      causeNote = 'Wrong team';
      aftermath = `${team} passed it on to ${TEAM_NAMES[def.finish.find((x) => x !== 'resolve') as TeamId]}. That took two hours.`;
      moodShift = -12;
    } else {
      outcome = 'needless';
      cause = fixed && root ? POINTS.cause * 0.7 : POINTS.cause * 0.2;
      causeNote = 'You could have fixed this one yourself';
      aftermath = def.bounce ?? `${team} sent it back: "Please try the basics first."`;
      moodShift = -10;
    }
  }

  const responseMet =
    t.touchedAt !== null
      ? t.touchedAt - t.arrivedAt <= SLA[p].respond
      : how.outcome === 'linked'
        ? (how.parent.touchedAt ?? s.clock) - t.arrivedAt <= SLA[p].respond
        : s.clock - t.arrivedAt <= SLA[p].respond;
  const resolveMet = how.outcome !== 'handover' && s.clock - t.arrivedAt - t.waitedMinutes <= SLA[p].resolve;

  const note = 'noteIndex' in how && how.noteIndex !== null ? def.notes[how.noteIndex]! : null;
  const inherited = how.outcome === 'linked' ? how.parent.result! : null;
  const noteQuality = inherited?.noteQuality ?? note?.q ?? 'bad';
  const noteWhy = inherited?.noteWhy ?? note?.why ?? 'No note was written.';

  const done = cause > 0;
  const triage = t.triage?.right === 'yes' ? 1 : t.triage?.right === 'near' ? 0.5 : !t.triage && how.outcome === 'linked' ? 1 : 0;
  const tested = def.noTest ? done : how.outcome === 'linked' ? how.parent.tested === 'pass' : t.tested === 'pass' && fixed;
  const pace = t.minutes / def.par;
  const speed = !done ? 0 : pace <= 1 ? 1 : Math.max(0, 1 - (pace - 1) / 1.5);

  t.mood = Math.max(0, Math.min(100, t.mood + moodShift + (tested && !def.noTest ? 4 : 0)));
  const stars = starsFor(t.mood) as TicketResult['stars'];

  const lines: ScoreLine[] = [
    { label: 'Problem solved', points: Math.round(cause), max: POINTS.cause, note: causeNote || undefined },
    { label: 'Triage', points: POINTS.triage * triage, max: POINTS.triage, note: triage < 1 ? def.triageWhy : undefined },
    {
      label: 'Confirmed with the user',
      points: tested ? POINTS.tested : 0,
      max: POINTS.tested,
      note: tested ? undefined : 'Always have them try it before you close',
    },
    {
      label: 'Ticket note',
      points: noteQuality === 'good' ? POINTS.notes : noteQuality === 'meh' ? POINTS.notes * 0.4 : 0,
      max: POINTS.notes,
      note: noteWhy,
    },
    {
      label: 'SLA',
      points: (responseMet ? POINTS.sla / 2 : 0) + (resolveMet ? POINTS.sla / 2 : 0),
      max: POINTS.sla,
      note: responseMet && resolveMet ? undefined : !responseMet ? 'Picked up too late' : 'Took too long to close',
    },
    { label: 'Speed', points: Math.round(POINTS.speed * speed), max: POINTS.speed, note: `${t.minutes} min handled, ${def.par} is quick` },
    { label: 'Customer rating', points: Math.round((POINTS.csat / 5) * stars), max: POINTS.csat },
  ];
  const penalty = (label: string, count: number, each: number, why?: string) => {
    if (count) lines.push({ label, points: count * each, max: 0, note: why });
  };
  penalty('Wrong turns', t.misses.length, POINTS.miss);
  penalty('Asked Mags', t.hints, POINTS.hint);
  penalty('Damage', t.harms.length, POINTS.harm, t.harms.join(' '));
  penalty('Policy', t.strikes.length, POINTS.strike, t.strikes.join(' '));

  const points = Math.max(0, Math.min(MAX_POINTS, lines.reduce((sum, l) => sum + l.points, 0)));

  return {
    outcome,
    points: how.outcome === 'breach' ? 0 : points,
    lines,
    stars,
    responseMet,
    resolveMet,
    firstContact: outcome === 'solved' || outcome === 'linked',
    noteQuality,
    noteWhy,
    aftermath,
    minutes: t.minutes,
    closedAt: s.clock,
  };
}

/* --------------------------------------------------------- shift summary */

export type GradeId = 'exceeds' | 'meets' | 'mostly' | 'improve' | 'hr' | 'news';

export const GRADES: Record<GradeId, { label: string; line: string }> = {
  exceeds: { label: 'Exceeds expectations', line: 'Somebody upstairs learned your name.' },
  meets: { label: 'Meets expectations', line: 'In a performance review, that is a love letter.' },
  mostly: { label: 'Mostly meets expectations', line: 'The building is standing. Some of it noticed.' },
  improve: { label: 'Needs improvement', line: 'Read the notes below. Tomorrow is a new queue.' },
  hr: { label: 'HR would like a word', line: 'Nina booked thirty minutes. The invite has no agenda.' },
  news: { label: 'On the evening news', line: 'You are described as "a person familiar with the matter".' },
};

export interface ShiftSummary {
  shift: string;
  points: number;
  max: number;
  percent: number;
  grade: GradeId;
  csat: number;
  sla: number;
  firstContact: number;
  handleTime: number;
  notes: number;
  triage: number;
  strikes: number;
  closed: number;
  total: number;
  skills: Partial<Record<SkillId, { got: number; max: number }>>;
  tickets: { id: string; points: number; stars: number; minutes: number; outcome: Outcome }[];
}

export function summarize(s: Shift, catalog: (id: string) => TicketDef, expected: number): ShiftSummary {
  const done = s.tickets.filter((t) => t.result);
  const results = done.map((t) => ({ t, r: t.result!, def: catalog(t.id) }));
  const total = Math.max(expected, s.tickets.length);
  const points = results.reduce((sum, x) => sum + x.r.points, 0);
  const max = total * MAX_POINTS;
  const percent = max ? Math.round((points / max) * 100) : 0;
  const share = (list: boolean[]) => (list.length ? Math.round((list.filter(Boolean).length / list.length) * 100) : 0);
  const mean = (list: number[]) => (list.length ? list.reduce((a, b) => a + b, 0) / list.length : 0);
  const line = (r: TicketResult, label: string) => r.lines.find((l) => l.label === label)!;

  const grade: GradeId =
    s.over === 'breach'
      ? 'news'
      : percent >= 90
        ? 'exceeds'
        : percent >= 75
          ? 'meets'
          : percent >= 58
            ? 'mostly'
            : percent >= 38
              ? 'improve'
              : 'hr';

  const skills: ShiftSummary['skills'] = {};
  const add = (id: SkillId, got: number, of: number) => {
    const cur = (skills[id] ??= { got: 0, max: 0 });
    cur.got += got;
    cur.max += of;
  };
  for (const { r, def } of results) {
    for (const id of def.skills) add(id, r.points, MAX_POINTS);
    const paper = ['Triage', 'Ticket note', 'SLA'].map((l) => line(r, l));
    add('tickets', paper.reduce((a, l) => a + l.points, 0), paper.reduce((a, l) => a + l.max, 0));
    add('people', r.stars * 20, 100);
  }

  const single = results.filter((x) => x.r.outcome !== 'linked');
  return {
    shift: s.shift,
    points,
    max,
    percent,
    grade,
    csat: Math.round(mean(results.map((x) => x.r.stars)) * 10) / 10,
    sla: share(results.flatMap((x) => [x.r.responseMet, x.r.resolveMet])),
    firstContact: share(results.filter((x) => x.def.finish.includes('resolve')).map((x) => x.r.firstContact)),
    handleTime: Math.round(mean(single.map((x) => x.r.minutes)) * 10) / 10,
    notes: Math.round(mean(results.map((x) => (line(x.r, 'Ticket note').points / line(x.r, 'Ticket note').max) * 100))),
    triage: Math.round(mean(results.map((x) => line(x.r, 'Triage').points))),
    strikes: results.reduce((sum, x) => sum + x.t.strikes.length, 0),
    closed: results.filter((x) => x.r.outcome !== 'handover' && x.r.outcome !== 'breach').length,
    total,
    skills,
    tickets: results.map(({ t, r }) => ({ id: t.id, points: r.points, stars: r.stars, minutes: r.minutes, outcome: r.outcome })),
  };
}
