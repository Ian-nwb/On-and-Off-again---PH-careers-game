import { zero } from '../../school/courses/zero';
import { at } from '../shared/at';
import { boss } from '../shared/boss';
import { git } from '../shared/git';
import { GIT, GIT_GYM } from '../shared/git-jobs';
import { job } from '../shared/job';
import { sql } from '../shared/sql';
import { SQL_GYM } from '../shared/sql-jobs';
import { tools } from '../shared/tools';
import type { Pack } from '../types';
import * as B from './backend';
import * as D from './desk';
import { cheats, decks, questions, ranks, twists } from './extra';
import { families } from './families';
import { webcs } from './lessons-cs';
import { webjava } from './lessons-java';
import { webday, webhtml } from './lessons1';
import { webcss } from './lessons2';
import { webjs } from './lessons3';
import { webnext, webreact } from './lessons4';
import { webapi, webwork } from './lessons5';
import { webdeep } from './lessons6';
import * as P from './pages';
import * as R from './react';

export const pack: Pack = {
  id: 'webdev',
  hello: [
    'Welcome to Three Dots Studio! Migs, lead developer. That is Aya, she draws. That is Enzo, he promises things.',
    'You will begin with a heading and end with a whole app: HTML, CSS, JavaScript, then React and Next.js, and behind it a server in C# or in Java. You choose which one. Everything you type in here runs for real, on a small page right below your code. Break it. That is what it is for.',
  ],
  stages: [
    { name: 'From zero', line: 'Computers and office basics. Skip what you know' },
    { name: 'The page', line: 'HTML and CSS: things that people can see' },
    { name: 'It moves', line: 'JavaScript, and Git, so that nothing gets lost' },
    { name: 'React and Next.js', line: 'Big apps out of small pieces' },
    { name: 'The back end', line: 'APIs, databases, C# or Java, and your application' },
    { name: 'And deeper', line: 'Speed, security, shipping, and being your own boss' },
  ],
  courses: [zero, tools, webday, webhtml, webcss, webjs, git, webreact, webnext, webapi, at(sql, 4), webcs, webjava, webwork, job, webdeep, at(boss, 5)],
  roads: {
    stage: 4,
    title: 'C# or Java?',
    line: 'Both build the same servers, and both are on job ads everywhere. Pick one and learn it properly. You can change any time, and nothing you did gets lost.',
    list: [
      { id: 'cs', name: 'C#', line: 'ASP.NET Core, Entity Framework' },
      { id: 'java', name: 'Java', line: 'Spring Boot, JPA' },
    ],
  },
  week: [
    { title: 'Lola Ising wants a website', line: 'A heading, a table, a button in the right orange.', jobs: [[0, D.brief], [10, P.hello], [26, P.prices], [44, D.logo], [54, P.colors]] },
    { title: 'On the phone it looks terrible', line: 'Frames, bars and cards. And who cannot get in.', jobs: [[0, P.frame], [14, P.bar], [32, P.cards], [48, D.barriers], [58, GIT.first]] },
    { title: 'It should do something', line: 'JavaScript: the total, the plus button, and a cart that cannot count.', jobs: [[0, P.total], [16, P.counter], [34, P.checkForm], [54, P.cartBug], [74, D.late]] },
    { title: 'Kanto Barbers', line: 'React. Three barbers, five heads, one conflict.', jobs: [[0, R.propcard], [16, R.stepper], [32, R.search], [50, GIT.conflict], [64, D.scope]] },
    { title: 'At four it goes live', line: 'Next.js in front, a server behind it, and a boat that leaves tomorrow.', jobs: [[0, D.status], [8, B.csGet], [8, B.jvGet], [24, R.tour], [44, D.golive]] },
  ],
  families,
  practice: [
    { title: 'HTML', line: 'Real pages. The check looks at the page, not at your spaces.', jobs: [P.hello, P.prices, P.frame, P.orderForm, D.barriers] },
    { title: 'CSS', line: 'Colours, boxes, columns, and one sideways page.', jobs: [P.colors, D.boxmath, P.bar, P.cards, P.phone] },
    { title: 'JavaScript', line: 'Functions, taps, forms, data from a server.', jobs: [P.total, P.filterMenu, P.counter, P.checkForm, P.load, P.cartBug] },
    { title: 'Git', line: 'Six rescues, from the first commit to "Quickly!"', jobs: [...GIT_GYM] },
    { title: 'React', line: 'Small components with a live page.', jobs: [R.propcard, R.stepper, R.search, R.booking, R.cart, R.clock] },
    { title: 'Next.js', line: 'Folders as addresses, and a server in the same house.', jobs: [R.pages, R.tour, R.island, R.action] },
    { title: 'Before the back end', line: 'Numbers and layers. The same in every language.', jobs: [D.status, D.layer] },
    { title: 'The back end in C#', line: 'Nine tasks, from the first line to the last test.', road: 'cs', jobs: [B.csHello, B.csFirst, B.csGet, B.csPost, B.csDi, B.csEf, B.csBug, B.csAuth, B.csTest] },
    { title: 'The back end in Java', line: 'Nine tasks, from the first line to the last test.', road: 'java', jobs: [B.jvHello, B.jvFirst, B.jvGet, B.jvPost, B.jvDi, B.jvJpa, B.jvBug, B.jvAuth, B.jvTest] },
    { title: 'Ask the database', line: 'Eight queries. Every back end needs them.', jobs: [...SQL_GYM] },
    { title: 'Clients and colleagues', line: 'What they say, what they mean, and what it costs.', jobs: [D.brief, D.logo, D.scope, D.estimate, D.late, D.review, D.down] },
  ],
  decks,
  games: ['typing'],
  twists,
  ranks,
  areas: [
    { id: 'page', name: 'HTML and CSS', ad: 'HTML5, CSS3, responsive design', courses: ['webday', 'webhtml', 'webcss'], jobs: ['web-hello', 'web-prices', 'web-form', 'web-colors', 'web-bar', 'web-cards', 'web-phone', 'web-f-html', 'web-f-css', 'web-f-box'], game: ['webdev:css', 1200] },
    { id: 'js', name: 'JavaScript', ad: 'Strong JavaScript (ES6+), TypeScript is a plus', courses: ['webjs'], jobs: ['web-total', 'web-filter', 'web-counter', 'web-check', 'web-load', 'web-bug', 'web-f-js', 'web-f-bug'], game: ['webdev:out', 1200] },
    { id: 'git', name: 'Git and teamwork', ad: 'Git, code reviews, agile teams', courses: ['git'], jobs: ['gt-first', 'gt-branch', 'gt-push', 'gt-conflict', 'gt-undo', 'web-review', 'web-f-git'] },
    { id: 'react', name: 'React and Next.js', ad: 'React, Next.js, component libraries', courses: ['webreact', 'webnext'], jobs: ['web-propcard', 'web-pieces', 'web-search', 'web-order', 'web-cart', 'web-pages', 'web-tour', 'web-island', 'web-booking', 'web-f-react'] },
    { id: 'cs', name: 'C# and ASP.NET Core', ad: 'C#, ASP.NET Core Web API, Entity Framework', road: 'cs', courses: ['webapi', 'webcs'], jobs: ['web-status', 'web-layer', 'web-cs-hello', 'web-cs-first', 'web-cs-get', 'web-cs-post', 'web-cs-di', 'web-cs-ef', 'web-cs-auth', 'web-f-cs', 'web-f-status'] },
    { id: 'java', name: 'Java and Spring Boot', ad: 'Java, Spring Boot, JPA, REST APIs', road: 'java', courses: ['webapi', 'webjava'], jobs: ['web-status', 'web-layer', 'web-jv-hello', 'web-jv-first', 'web-jv-get', 'web-jv-post', 'web-jv-di', 'web-jv-jpa', 'web-jv-auth', 'web-f-java', 'web-f-status'] },
    { id: 'sql', name: 'Databases', ad: 'SQL, PostgreSQL, MySQL or SQL Server', courses: ['sql'], jobs: ['sq-first', 'sq-where', 'sq-group', 'sq-join', 'sq-left', 'sq-sub'] },
    { id: 'work', name: 'Working with clients', ad: 'Communication, estimates, ownership', courses: ['webwork'], jobs: ['web-brief', 'web-logo', 'web-scope', 'web-estimate', 'web-late', 'web-launch', 'web-f-ticket', 'web-f-client'] },
    { id: 'job', name: 'Getting the job', ad: 'What happens before the first day', courses: ['job'], jobs: [] },
  ],
  sheets: cheats,
  questions,
  topics: { tech: 'The craft', tickets: 'What if' },
  contract: {
    by: 'Miguel Tuazon',
    role: 'Junior web developer at Three Dots Studio. Has put a boat online on a Friday, and nothing burned.',
    rows: [
      ['Hours', '9 AM to 6 PM, two days a week from home'],
      ['Duties', 'Pages, components, a server behind them, and asking Enzo what he has promised'],
      ['On top', 'SSS, PhilHealth, Pag-IBIG, 13th month, HMO, and a chair that does not squeak'],
      ['Term', 'Six months of probation, then regular. Aya has already drawn your avatar'],
    ],
  },
  resume: (p, solved) => {
    const out: string[] = [];
    const count = (...list: { lessons: { id: string }[] }[]) => list.flatMap((c) => c.lessons).filter((l) => p.lessons[l.id]).length;
    if (count(webhtml, webcss, webjs) >= 12) out.push('Front end: semantic HTML, responsive CSS with Flexbox and Grid, modern JavaScript with fetch and modules');
    if (count(webreact, webnext) >= 8) out.push('React and Next.js: components, state, forms, dynamic routes, server components and server actions');
    if (count(webcs) >= 5) out.push('Back end in C#: ASP.NET Core Web API, validation, dependency injection, Entity Framework Core, JWT, xUnit');
    if (count(webjava) >= 5) out.push('Back end in Java: Spring Boot REST APIs, validation, dependency injection, Spring Data JPA, Spring Security, JUnit');
    if (solved >= 15) out.push(`Completed ${solved} hands-on web tasks with automatic checks, from single components to a page that goes live`);
    if (count(git) >= 4) out.push('Git: branches, pull requests, conflicts, reverting changes safely');
    if (p.signed.webdev) out.push('Completed a simulated five-day work week in a web studio, including estimates, reviews and a release');
    return out;
  },
  real: 'Build one page for somebody you know: the carinderia of your aunt, your team, your barangay. Put it online for free, put the code on GitHub, and write three sentences about what was difficult. Then a second one with a back end in the language that you chose here.',
};
