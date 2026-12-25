import { zero } from '../../school/courses/zero';
import { at } from '../shared/at';
import { eng } from '../shared/eng';
import { git } from '../shared/git';
import { GIT, GIT_GYM } from '../shared/git-jobs';
import { job } from '../shared/job';
import { sql } from '../shared/sql';
import { SQL_GYM } from '../shared/sql-jobs';
import { tools } from '../shared/tools';
import type { Pack } from '../types';
import { cheats, decks, questions, ranks, twists } from './extra';
import { families } from './families';
import { HAND as H } from './jobs';
import { MORE as M } from './jobs2';
import { qabug, qaday } from './lessons1';
import { qacase, qaweb } from './lessons2';
import { qaauto, qadeep, qateam } from './lessons3';

const data = at(sql, 3);
const repo = at(git, 4);

export const pack: Pack = {
  id: 'qa',
  hello: [
    'Hello! I am Vangie, I lead the testing here. That sounds big. We are two people and a drawer full of phones.',
    'Baon is our own app. It sells packed lunches. Nico builds it, Carla decides what it should do. And you will find out what it really does. You will learn to look, to write it down so that it gets repaired, and to build robots that look for you at night.',
  ],
  stages: [
    { name: 'From zero', line: 'Computers and office basics. Skip what you know' },
    { name: 'Look closely', line: 'What testers do, how to read a spec, and clear English' },
    { name: 'The craft', line: 'Bug reports, test cases, borders and states' },
    { name: 'Behind the page', line: 'Developer tools, APIs, phones, logs and databases' },
    { name: 'Job ready', line: 'Robots with Playwright, Git, releases, portfolio, applying' },
    { name: 'And deeper', line: 'Load, security, AI, and numbers that lie' },
  ],
  courses: [zero, tools, qaday, eng, qabug, qacase, qaweb, data, qaauto, repo, qateam, job, qadeep],
  week: [
    { title: 'Nico has finished something', line: 'Read what it should do. Then find out what it does.', jobs: [[0, H.hello], [12, H.spec], [22, H.report], [34, H.border], [46, H.nico]] },
    { title: 'The heart of the shop', line: 'The cart. If it miscalculates, everybody notices.', jobs: [[0, H.cart], [14, H.classes], [24, H.severity], [36, H.doubles], [48, H.phones]] },
    { title: 'Under the hood', line: 'The page smiles. What does the server say?', jobs: [[0, H.orders], [18, H.post], [30, H.logs], [44, H.wallet], [60, H.tunnel]] },
    { title: 'Robots', line: 'Somebody has to do it every night. Not you.', jobs: [[0, M.robot], [12, M.flaky], [24, M.search], [38, M.night], [52, GIT.branch]] },
    { title: 'Baon 2.4', line: 'At three it goes out. Or not. Everybody looks at you.', jobs: [[0, M.regress], [12, M.booking], [28, M.go], [42, M.release]] },
  ],
  families,
  practice: [
    { title: 'Find the bugs', line: 'Five little apps. All of them say that they are finished.', jobs: [H.hello, H.cart, M.search, M.booking, H.wallet] },
    { title: 'Read closely', line: 'Bugs that are still sentences.', jobs: [H.spec, M.words, M.states] },
    { title: 'Few tests, good tests', line: 'Classes, borders, tables, risk.', jobs: [H.classes, H.border, M.table, H.phones, M.regress] },
    { title: 'Write and sort', line: 'Reports, severity, duplicates.', jobs: [H.report, H.severity, H.doubles] },
    { title: 'Behind the page', line: 'Database, API, logs.', jobs: [H.orders, H.post, H.logs, M.night] },
    { title: 'Your robots', line: 'Playwright, from the first test to page objects.', jobs: [M.robot, M.flaky, M.apiRobot, M.pageObject] },
    { title: 'People', line: 'Nico, a tunnel, and a room that looks at you.', jobs: [H.nico, H.tunnel, M.go, M.stranger] },
    { title: 'Bigger things', line: 'Plans, load, and a helper that makes things up.', jobs: [M.estimate, M.slow, M.helper] },
    { title: 'The database gym', line: 'Eight exercises, from SELECT to a question in a question.', jobs: [...SQL_GYM] },
    { title: 'The Git gym', line: 'Six exercises. For your robots, and for your portfolio.', jobs: [...GIT_GYM] },
  ],
  decks,
  twists,
  ranks,
  areas: [
    { id: 'look', name: 'Finding bugs', ad: 'Manual and exploratory testing, eye for detail', courses: ['qaday'], jobs: ['qa-hello', 'qa-cart', 'qa-search', 'qa-booking', 'qa-wallet', 'qa-spec', 'qa-words', 'qa-f-bugs', 'qa-f-spec'], game: ['qa:idea', 1200] },
    { id: 'write', name: 'Bug reports', ad: 'Writes clear, reproducible bug reports in Jira', courses: ['qabug', 'eng'], jobs: ['qa-report', 'qa-severity', 'qa-doubles', 'qa-nico', 'qa-f-report', 'qa-f-sev'], game: ['qa:sev', 1200] },
    { id: 'design', name: 'Test cases', ad: 'Test design: equivalence classes, boundary values', courses: ['qacase'], jobs: ['qa-classes', 'qa-border', 'qa-table', 'qa-state', 'qa-regress', 'qa-phones', 'qa-f-cases', 'qa-f-border'], game: ['qa:words', 1200] },
    { id: 'api', name: 'APIs, logs and phones', ad: 'API testing with Postman, reads logs', courses: ['qaweb'], jobs: ['qa-post', 'qa-logs', 'qa-tunnel', 'qa-ci', 'qa-f-codes', 'qa-f-logs'], game: ['qa:code', 1200] },
    { id: 'sql', name: 'SQL', ad: 'Basic SQL to verify data', courses: ['sql'], jobs: ['qa-orders', 'qa-f-sql', 'sq-first', 'sq-where', 'sq-sort', 'sq-group', 'sq-join', 'sq-left'] },
    { id: 'auto', name: 'Automation', ad: 'Playwright, Cypress or Selenium, and Git', courses: ['qaauto', 'git'], jobs: ['qa-first-robot', 'qa-flaky', 'qa-api-robot', 'qa-page', 'qa-f-robot', 'gt-first', 'gt-branch', 'gt-push', 'gt-conflict'], game: ['qa:pw', 1200] },
    { id: 'team', name: 'Releases and people', ad: 'Works closely with developers and product owners', courses: ['qateam'], jobs: ['qa-go', 'qa-estimate', 'qa-release', 'qa-stranger', 'qa-helper', 'qa-slow'] },
    { id: 'job', name: 'Getting the job', ad: 'What happens before the first day', courses: ['job'], jobs: [] },
  ],
  sheets: cheats,
  questions,
  topics: { tech: 'The craft', tickets: 'What if' },
  contract: {
    by: 'Evangeline Rosario',
    role: 'QA tester at Halo-Halo. Has saved ten thousand lunches, and one ex of Nico.',
    rows: [
      ['Hours', '9 AM to 6 PM, three days a week from home'],
      ['Duties', 'Press everything, write it down, train robots, and say "not tested" aloud'],
      ['On top', 'SSS, PhilHealth, Pag-IBIG, 13th month, HMO, and one free lunch a day. After the test'],
      ['Term', 'Six months of probation, then regular. With a proper test plan'],
    ],
  },
  resume: (p, solved) => {
    const out: string[] = [];
    const lessons = [qaday, qabug, qacase, qaweb, qaauto, qateam, qadeep, sql, git].flatMap((c) => c.lessons).filter((l) => p.lessons[l.id]).length;
    if (lessons >= 10) out.push(`Self-taught software testing: ${lessons} structured lessons on test design, bug reports, APIs, SQL and automation`);
    if (solved >= 15) out.push(`Completed ${solved} simulated testing tasks for a food ordering app, from the spec to the release`);
    if (qacase.lessons.filter((l) => p.lessons[l.id]).length >= 4) out.push('Test design: equivalence classes, boundary values, decision tables, state transitions, exploratory charters');
    if (qaauto.lessons.filter((l) => p.lessons[l.id]).length >= 3) out.push('Reads and completes automated tests in Playwright, versioned with Git');
    if (p.signed.qa) out.push('Completed a simulated five-day work week as a QA tester, including a go or no-go decision');
    return out;
  },
  real: 'Search for "practice website for testing", pick one, and give yourself two evenings. Write three perfect bug reports and one test plan on one page. Then let Playwright click through it with "npx playwright codegen", and put it on GitHub. That is a portfolio.',
};
