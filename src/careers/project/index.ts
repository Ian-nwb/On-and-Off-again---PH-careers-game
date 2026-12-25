import { zero } from '../../school/courses/zero';
import { eng } from '../shared/eng';
import { job } from '../shared/job';
import { sheets } from '../shared/sheets';
import { SHEET_GYM } from '../shared/sheet-jobs';
import { tools } from '../shared/tools';
import type { Pack } from '../types';
import { cheats, decks, questions, ranks, twists } from './extra';
import { families } from './families';
import { HAND as H } from './jobs';
import * as M from './jobs2';
import { pmday, pmplan } from './lessons1';
import { pmrisk, pmrun } from './lessons2';
import { pmagile, pmdeep, pmpro } from './lessons3';

export const pack: Pack = {
  id: 'project',
  hello: [
    'Quiet on set! ... Sorry. Old habit. Monching. The others say Direk, because I used to plan film shoots. Twelve years, four hundred scenes, one horse in a kitchen.',
    'Up here we take care that things get finished. We do not paint, we do not program. We know who does, what they need, and what happens if it rains. You get a real project right away: Sir Paeng wants a canteen on the roof. Five weeks. The first lessons are over there, the coffee is over here.',
  ],
  stages: [
    { name: 'From zero', line: 'Computers and office basics. Skip what you know' },
    { name: 'Take one', line: 'What a project is, clear English, your first spreadsheets' },
    { name: 'The plan', line: 'Cut it, estimate it, put it on a line, and think of the rain' },
    { name: 'Camera runs', line: 'Meetings, reports, changes, and working in small rounds' },
    { name: 'Job ready', line: 'Go-live, bad news, certificates, and your application' },
    { name: 'And deeper', line: 'Forecasts, many projects, negotiating, AI, leading' },
  ],
  courses: [zero, tools, pmday, eng, sheets, pmplan, pmrisk, pmrun, pmagile, pmpro, job, pmdeep],
  week: [
    { title: 'Five weeks to go', line: 'Sir Paeng has an idea. Find out what it is, before it grows.', jobs: [[0, H.ask], [12, H.charter], [24, H.wishes], [36, H.raci], [46, H.invite]] },
    { title: 'Four weeks to go', line: 'Cut the elephant, put it on a line, and calculate it.', jobs: [[0, H.wbs], [12, H.three], [24, H.line], [44, H.budget], [62, H.quotes]] },
    { title: 'Two weeks to go', line: 'Broken tiles, a hole in the wall, and "only a small stage".', jobs: [[0, H.small], [12, H.risks], [24, H.tiles], [42, H.two], [54, H.minutes]] },
    { title: 'One week to go', line: 'Everybody says ninety percent. You say how much it is.', jobs: [[0, H.standup], [12, H.lights], [22, H.earned], [36, H.rain], [50, H.status]] },
    { title: 'Opening day', line: 'At eleven somebody cuts a ribbon. Hopefully the right one.', jobs: [[0, H.gate], [10, H.caterer], [24, H.accept], [36, H.closing]] },
  ],
  families,
  practice: [
    { title: 'Before it begins', line: 'Ask, write down, get a signature.', jobs: [H.ask, H.charter, H.raci, H.wishes] },
    { title: 'Timelines', line: 'What waits for what, by day and by hour.', jobs: [H.line, H.tiles, M.phones] },
    { title: 'Cut and estimate', line: 'Elephants, guesses, chairs.', jobs: [H.wbs, H.three, H.quotes, H.budget] },
    { title: 'Bad luck, prepared', line: 'Risks, rain, and a story without a name.', jobs: [H.risks, H.rain, H.gate, H.accept] },
    { title: 'In small rounds', line: 'Sprints, stories, boards.', jobs: [M.stories, M.sprintplan, M.velocity, M.burndown, M.wip, H.standup] },
    { title: 'In the tracker', line: 'Create, link, plan, search. The tool that stands in every ad.', jobs: [M.tracker] },
    { title: 'Reports', line: 'Colours, five lines, and minutes that somebody reads.', jobs: [H.lights, H.status, H.minutes, M.aicheck, M.wake] },
    { title: 'People', line: 'Holes in walls, cakes on EDSA, and one Lito for two.', jobs: [H.two, H.caterer, M.escalate, H.invite, H.small, M.late] },
    { title: 'Money', line: 'Is it worth it, and where will it end?', jobs: [H.earned, M.forecastjob, M.payback, M.party] },
    { title: 'The big one', line: 'The light goes off, the list is closed.', jobs: [H.closing] },
    { title: 'The spreadsheet gym', line: 'Six exercises that every plan needs one day.', jobs: [...SHEET_GYM] },
  ],
  decks,
  twists,
  ranks,
  areas: [
    { id: 'base', name: 'What it is all about', ad: 'Understands project life cycle, scope, time, cost', courses: ['pmday'], jobs: ['pm-ask', 'pm-charter', 'pm-wishes', 'pm-tracker'], game: ['project:words', 1200] },
    { id: 'plan', name: 'Planning', ad: 'Project planning, scheduling, budgeting', courses: ['pmplan', 'sheets'], jobs: ['pm-wbs', 'pm-three', 'pm-line', 'pm-tiles', 'pm-budget', 'pm-quotes', 'pm-raci', 'pm-f-plan', 'pm-f-count', 'pm-f-raci'], game: ['project:math', 1200] },
    { id: 'risk', name: 'Risks and suppliers', ad: 'Risk management, vendor management, quality', courses: ['pmrisk'], jobs: ['pm-risks', 'pm-rain', 'pm-gate', 'pm-accept', 'pm-phones', 'pm-f-inbox'], game: ['project:where', 1200] },
    { id: 'run', name: 'Keeping it moving', ad: 'Status reports, stakeholder communication, follow-up', courses: ['pmrun', 'eng'], jobs: ['pm-status', 'pm-lights', 'pm-minutes', 'pm-small', 'pm-two', 'pm-earned', 'pm-f-status', 'pm-f-actions', 'pm-f-value', 'pm-f-meet'], game: ['project:light', 1200] },
    { id: 'agile', name: 'Agile and Scrum', ad: 'Agile, Scrum or Kanban, Jira', courses: ['pmagile'], jobs: ['pm-stories', 'pm-sprintplan', 'pm-velocity', 'pm-burndown', 'pm-wip', 'pm-standup', 'pm-f-sprint', 'pm-f-standup'], game: ['project:scrum', 1200] },
    { id: 'end', name: 'Going live and closing', ad: 'Delivers on time, handles pressure, handover', courses: ['pmpro'], jobs: ['pm-caterer', 'pm-closing', 'pm-late', 'pm-wake', 'pm-escalate'] },
    { id: 'job', name: 'Getting the job', ad: 'What happens before the first kick-off', courses: ['job'], jobs: [] },
  ],
  sheets: cheats,
  questions,
  topics: { tech: 'The craft', tickets: 'What if' },
  contract: {
    by: 'Simon Avelino',
    role: 'Project coordinator at Halo-Halo. Has opened a canteen on the planned day, below budget, with a leaning cake.',
    rows: [
      ['Hours', '9 AM to 6 PM. On opening days until the last chair is up'],
      ['Duties', 'The list, the line, the reports, and asking "until when?" in a friendly voice'],
      ['On top', 'SSS, PhilHealth, Pag-IBIG, 13th month, HMO, and lunch with a view'],
      ['Term', 'Six months of probation, then regular. Yes, that is a project as well'],
    ],
  },
  resume: (p, solved) => {
    const out: string[] = [];
    const lessons = [pmday, pmplan, pmrisk, pmrun, pmagile, pmpro, pmdeep, sheets].flatMap((c) => c.lessons).filter((l) => p.lessons[l.id]).length;
    if (lessons >= 10) out.push(`Self-taught project management: ${lessons} structured lessons on planning, scheduling, risk, reporting, Scrum and Kanban`);
    if (solved >= 15) out.push(`Completed ${solved} simulated project tasks: charters, timelines, sprint plans, budgets and status reports`);
    if (['pm-line', 'pm-tiles', 'pm-phones', 'pm-f-plan'].filter((id) => p.jobs[id]?.times).length >= 2) out.push('Practised scheduling with dependencies, critical path and resource conflicts');
    if ((p.jobs['pm-tracker']?.stars ?? 0) >= 4) out.push('Set up issues, links, a sprint and JQL searches in a simulated issue tracker');
    if (['pm-earned', 'pm-forecastjob', 'pm-f-value'].filter((id) => p.jobs[id]?.times).length >= 2) out.push('Calculated earned value: SPI, CPI and cost forecasts');
    if (p.signed.project) out.push('Completed a simulated project from charter to closing, including a budget, a change request and a go/no-go decision');
    return out;
  },
  real: 'Organize one real thing in the next four weeks: a basketball game, a clean-up, a birthday. Write a one-page charter, a timeline and one status report for it. Those three pages are your portfolio.',
};
