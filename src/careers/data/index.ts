import { zero } from '../../school/courses/zero';
import { job } from '../shared/job';
import { SHEET_GYM } from '../shared/sheet-jobs';
import { sheets } from '../shared/sheets';
import { sql } from '../shared/sql';
import { SQL_GYM } from '../shared/sql-jobs';
import { tools } from '../shared/tools';
import type { Pack } from '../types';
import { cheats, decks, questions, ranks, twists } from './extra';
import { families } from './families';
import { auto } from './families2';
import { HAND as H } from './jobs';
import { cohort, nightFile, pandas, regions, simpson, stacked } from './jobs2';
import { AUTO as A } from './jobs3';
import { daclean, daday } from './lessons1';
import { dachart, dastat } from './lessons2';
import { dadeep, dastory } from './lessons3';
import { daauto } from './lessons4';

export const pack: Pack = {
  id: 'data',
  hello: [
    'Hi! Kat, head of data. The head of two people and one database, so far.',
    'Our biggest client is Suki Stores: twelve small supermarkets, from Quiapo to Zamboanga. Every beep at a cash desk lands on this floor. You will learn to ask the numbers a good question, to clean them when they lie, and to explain the answer to Ruben while he is already standing in the door.',
  ],
  stages: [
    { name: 'From zero', line: 'Computers and office basics. Skip what you know' },
    { name: 'Good questions', line: 'What the job is, what a metric is, and your first spreadsheets' },
    { name: 'Into the database', line: 'SQL from the first word on, and how to clean data' },
    { name: 'Charts and statistics', line: 'The right picture, the right middle, a fair test' },
    { name: 'Job ready', line: 'Tell it, automate it with Power BI and Apps Script, apply' },
    { name: 'And deeper', line: 'Python, data models, forecasts, pipelines' },
  ],
  courses: [zero, tools, daday, sheets, sql, daclean, dachart, dastat, dastory, daauto, job, dadeep],
  week: [
    { title: 'Good morning, numbers', line: 'Look at the data, then at the people who want something from it.', jobs: [[0, H.hello], [14, H.question], [24, H.middle], [36, H.lineChart], [46, H.mail]] },
    { title: 'February is lying', line: 'One sneeze, one double click, one dirty file.', jobs: [[0, H.february], [16, H.twins], [32, H.dirt], [44, H.survey], [62, H.fixIt]] },
    { title: 'What is wrong with Baguio?', line: 'The database knows where and when. Not why.', jobs: [[0, H.baguio], [18, H.targets], [34, H.why], [44, H.slide], [54, H.bars]] },
    { title: 'Faye has an idea', line: 'Purple, mangoes, and 96 percent.', jobs: [[0, H.abtest], [12, H.dots], [22, H.surveyStory], [32, H.best], [52, H.privacy]] },
    { title: 'The board meets at three', line: 'Everybody wants a number. You have to stand at the front.', jobs: [[0, H.requests], [12, H.forecast], [26, H.dash], [38, H.board]] },
  ],
  families: [...families, ...auto],
  practice: [
    { title: 'Your first queries', line: 'Eight exercises, from SELECT to a question in a question.', jobs: [...SQL_GYM] },
    { title: 'Detective work', line: 'Something in the data is wrong. Find it.', jobs: [H.hello, H.february, H.twins, H.dirt, H.baguio] },
    { title: 'Bigger questions', line: 'Three tables, one answer.', jobs: [H.best, regions] },
    { title: 'Charts', line: 'The question decides, not your mood.', jobs: [H.lineChart, H.bars, H.dots, stacked, H.slide, H.dash] },
    { title: 'Numbers that trick you', line: 'Elephants, paradoxes, and too much hope.', jobs: [H.middle, H.abtest, simpson, H.forecast] },
    { title: 'People', line: 'What do you really want to know, and may you know it?', jobs: [H.question, H.why, H.surveyStory, H.privacy, H.requests, nightFile] },
    { title: 'Write it down', line: 'Short, true, and read at a red light.', jobs: [H.mail, H.fixIt] },
    { title: 'In the spreadsheet', line: 'Targets, visitors, and a pail with a hole.', jobs: [H.survey, H.targets, cohort] },
    { title: 'Robots for Mondays', line: 'What gets a robot, and what do you do when it breaks?', jobs: [A.tools, A.query, A.refresh, A.macro] },
    { title: 'Power BI', line: 'Measures, and a model that does not count twice.', jobs: [A.measures, A.model] },
    { title: 'Apps Script, for real', line: 'JavaScript in a spreadsheet. Your code really runs.', jobs: [A.reader, A.mailer, A.onedit] },
    { title: 'A little Python', line: 'Let a program do your Mondays.', jobs: [pandas] },
    { title: 'The spreadsheet gym', line: 'Six exercises. You will need them every day.', jobs: [...SHEET_GYM] },
  ],
  decks,
  twists,
  ranks,
  areas: [
    { id: 'ask', name: 'Good questions', ad: 'Translates business questions into analyses', courses: ['daday'], jobs: ['da-question', 'da-requests', 'da-privacy', 'da-f-percent'], game: ['data:trust', 1200] },
    { id: 'sql', name: 'SQL', ad: 'Strong SQL skills, joins and aggregations', courses: ['sql'], jobs: ['da-hello', 'da-baguio', 'da-best', 'da-regions', 'sq-first', 'sq-where', 'sq-group', 'sq-join', 'sq-left', 'sq-sub', 'da-f-sql'], game: ['data:sql', 1200] },
    { id: 'clean', name: 'Clean data', ad: 'Data cleaning and validation', courses: ['daclean'], jobs: ['da-feb', 'da-twins', 'da-dirt', 'da-sheet', 'da-night', 'da-f-dirt'] },
    { id: 'sheets', name: 'Spreadsheets', ad: 'Advanced Excel or Google Sheets, pivot tables', courses: ['sheets'], jobs: ['da-target', 'da-cohort', 'sh-lookup', 'sh-if', 'sh-clean', 'da-f-target', 'da-f-pivot'] },
    { id: 'charts', name: 'Charts and dashboards', ad: 'Data visualization, dashboards people really use', courses: ['dachart'], jobs: ['da-line', 'da-bars', 'da-dots', 'da-stack', 'da-slide', 'da-dash', 'da-f-chart'], game: ['data:chart', 1200] },
    { id: 'stats', name: 'Statistics', ad: 'Basic statistics, A/B testing', courses: ['dastat'], jobs: ['da-mean', 'da-abtest', 'da-survey', 'da-simpson', 'da-forecast', 'da-f-mean', 'da-f-ab'] },
    { id: 'auto', name: 'Power BI and automation', ad: 'Power BI, DAX, Power Query, Google Apps Script', courses: ['daauto'], jobs: ['da-tools', 'da-pquery', 'da-measures', 'da-star', 'da-refresh', 'da-gsread', 'da-gsmail', 'da-gsedit', 'da-macro', 'da-f-dax', 'da-f-gs', 'da-f-fresh'], game: ['data:robots', 1200] },
    { id: 'tell', name: 'Tell the story', ad: 'Presents insights to non-technical people', courses: ['dastory'], jobs: ['da-mail', 'da-fix', 'da-why', 'da-board', 'da-f-say'] },
    { id: 'job', name: 'Getting the job', ad: 'What happens before the first day', courses: ['job'], jobs: [] },
  ],
  sheets: cheats,
  questions,
  topics: { tech: 'The craft', tickets: 'What if' },
  contract: {
    by: 'Katrina Valdellon',
    role: 'Junior data analyst at Halo-Halo, for Suki Stores. Has found one sneeze, one double click and one landslide.',
    rows: [
      ['Hours', '9 AM to 6 PM, two days a week from home'],
      ['Duties', 'Queries, dashboards, clean data, and saying "it depends" in a friendly way'],
      ['On top', 'SSS, PhilHealth, Pag-IBIG, 13th month, HMO, and a mango in May'],
      ['Term', 'Six months of probation, then regular. The database has no objections'],
    ],
  },
  resume: (p, solved) => {
    const out: string[] = [];
    const lessons = [daday, sql, daclean, dachart, dastat, dastory, daauto, dadeep, sheets].flatMap((c) => c.lessons).filter((l) => p.lessons[l.id]).length;
    if (lessons >= 10) out.push(`Self-taught data analysis: ${lessons} structured lessons on SQL, data cleaning, charts and statistics`);
    if (solved >= 15) out.push(`Completed ${solved} simulated analysis tasks for a retail chain, from raw sales data to a recommendation`);
    if (sql.lessons.filter((l) => p.lessons[l.id]).length >= 6) out.push('SQL: filters, joins, aggregation, subqueries, practiced on a database with twelve stores');
    if ((p.jobs['da-feb']?.times ?? 0) + (p.jobs['da-twins']?.times ?? 0) >= 1) out.push('Found and documented outliers and duplicate records in a sales database');
    if (['da-pquery', 'da-measures', 'da-star', 'da-refresh'].filter((id) => p.jobs[id]?.times).length >= 3) out.push('Power BI basics: Power Query steps, star schema, DAX measures, scheduled refresh');
    if (['da-gsread', 'da-gsmail', 'da-gsedit'].filter((id) => p.jobs[id]?.times).length >= 2) out.push('Wrote and tested Google Apps Script: reading and writing sheets, e-mail reminders, triggers');
    if (p.signed.data) out.push('Completed a simulated five-day work week as a data analyst, including a presentation to the board');
    return out;
  },
  real: 'Take a free dataset about something you like: basketball, rainfall, your own expenses. Ask one question, answer it with SQL or a spreadsheet, draw one chart, and write ten sentences about it. Put it online. Three of these are a portfolio.',
};
