import type { ThingId } from '../school/types';

export type CareerId = 'support' | 'callcenter' | 'assistant' | 'webdev' | 'network' | 'books' | 'security' | 'office' | 'data' | 'qa' | 'project' | 'founder';

/** Everybody works here. It began with one cart, and by now it does a bit of everything for everybody. */
export const COMPANY = 'Halo-Halo';

/** What the game needs to know about a job before its lessons are loaded. */
export interface CareerMeta {
  id: CareerId;
  /** "You are a ..." */
  name: string;
  short: string;
  /** What you do all day, in one line. */
  line: string;
  /** Your floor in the company, and what is going on there. */
  dept: string;
  deptLine: string;
  /** The name you say on the phone, if it is not just the name of the company. */
  phone?: string;
  /** Good for you if ... */
  fits: string;
  /** What the same work is called in job ads. */
  also: string;
  /** Who teaches you. */
  mentor: MentorId;
  color: string;
  thing: ThingId;
  /** Start and end of a normal work day, in minutes since midnight. */
  hours: [number, number];
}
export type MentorId = 'mags' | 'tin' | 'rowena' | 'migs' | 'badong' | 'cely' | 'dax' | 'luz' | 'kat' | 'vangie' | 'monching' | 'charing';

/** In the order in which they are shown. The first one is where the game began. */
export const CAREERS: CareerMeta[] = [
  {
    id: 'support',
    name: 'Tech support',
    short: 'Tech support',
    line: 'Fix computers, accounts and printers, and calm the people in front of them',
    dept: 'IT help desk',
    deptLine: 'The basement of the head office: fifteen colleagues above you, and one printer.',
    phone: 'the Halo-Halo help desk',
    fits: 'you like riddles and do not mind the phone',
    also: 'IT helpdesk, service desk analyst, desktop support',
    mentor: 'mags',
    color: '#ff8a1f',
    thing: 'pc',
    hours: [480, 1020],
  },
  {
    id: 'callcenter',
    name: 'Call center agent',
    short: 'Call center',
    line: 'Help customers on the phone and in chat, one after another, and stay kind',
    dept: 'Customer care',
    deptLine: 'You answer for Lantern Internet. Their customers think that you sit in Ohio.',
    phone: 'Lantern Internet',
    fits: 'you can talk to anybody and stay calm while they do not',
    also: 'customer service representative, customer support associate',
    mentor: 'tin',
    color: '#12a5a0',
    thing: 'phone',
    hours: [1320, 1860],
  },
  {
    id: 'assistant',
    name: 'Virtual assistant',
    short: 'Virtual assistant',
    line: 'Keep the inbox, the calendar and the nerves of clients abroad in order, mostly from home',
    dept: 'Virtual assistance',
    deptLine: 'Three clients on three continents, and you know what time it is at all of them.',
    fits: 'you are organized and like to work on your own',
    also: 'executive assistant, general VA, online assistant',
    mentor: 'rowena',
    color: '#f0568c',
    thing: 'mail',
    hours: [540, 1080],
  },
  {
    id: 'webdev',
    name: 'Web developer',
    short: 'Web developer',
    line: 'Build websites from the first tag to React, Next.js and a backend in C# or Java',
    dept: 'Web studio',
    deptLine: 'Three people and you. The clients want it bigger, bluer, and by Friday.',
    fits: 'you like to make things and can look at one comma for an hour',
    also: 'full stack developer, front end developer, software engineer',
    mentor: 'migs',
    color: '#7b5cff',
    thing: 'web',
    hours: [540, 1080],
  },
  {
    id: 'network',
    name: 'Network engineer',
    short: 'Network engineer',
    line: 'Connect offices with switches and routers, and find out where the packets went',
    dept: 'Networks',
    deptLine: 'You look after the networks of the house and of other companies. They only call when it is dark.',
    phone: 'Halo-Halo Networks',
    fits: 'you think in lines and boxes and like to know why',
    also: 'network administrator, NOC engineer, field engineer',
    mentor: 'badong',
    color: '#2f6bff',
    thing: 'router',
    hours: [480, 1020],
  },
  {
    id: 'books',
    name: 'Bookkeeper',
    short: 'Bookkeeper',
    line: 'Turn a shoebox of receipts into books that balance to the last centavo',
    dept: 'Bookkeeping',
    deptLine: 'Aling Cely and her daughters look after small shops. They keep every receipt. Every one.',
    fits: 'you are exact and cannot sleep when 270 pesos are missing',
    also: 'accounting staff, accounting clerk, accounts payable associate',
    mentor: 'cely',
    color: '#2fb36b',
    thing: 'file',
    hours: [480, 1020],
  },
  {
    id: 'security',
    name: 'Cybersecurity analyst',
    short: 'Cybersecurity',
    line: 'Watch the alerts, find the real attack among a hundred false ones, and stop it',
    dept: 'Security operations',
    deptLine: 'Big screens, long nights, and a dog called Bantay.',
    phone: 'Halo-Halo Security',
    fits: 'you are suspicious in a friendly way and stay cool at night',
    also: 'SOC analyst, information security analyst',
    mentor: 'dax',
    color: '#ea3355',
    thing: 'shield',
    hours: [420, 960],
  },
  {
    id: 'office',
    name: 'Office admin and data encoder',
    short: 'Office admin',
    line: 'Type without mistakes, file so that others find it, and hold the office together',
    dept: 'Office services',
    deptLine: 'The office of companies that have none. The biggest one sells dippers and pails.',
    phone: 'Tabo and Timba',
    fits: 'you type fast, notice small mistakes and like people',
    also: 'administrative assistant, data entry clerk, encoder',
    mentor: 'luz',
    color: '#a86a3d',
    thing: 'folder',
    hours: [480, 1020],
  },
  {
    id: 'data',
    name: 'Data analyst',
    short: 'Data analyst',
    line: 'Ask the numbers a good question, and explain the answer to people in a hurry',
    dept: 'Data',
    deptLine: 'Twelve supermarkets, one database, and a client who wants a chart by noon.',
    fits: 'you are curious and do not believe a number just because it is big',
    also: 'reports analyst, MIS analyst, BI analyst',
    mentor: 'kat',
    color: '#1d9bd1',
    thing: 'server',
    hours: [540, 1080],
  },
  {
    id: 'qa',
    name: 'QA tester',
    short: 'QA tester',
    line: 'Break an app on purpose before the customers do it by accident',
    dept: 'Quality',
    deptLine: 'Our own app sells packed lunches. You are the last person between a bug and lunch.',
    fits: 'you always press the button that nobody was supposed to press',
    also: 'software tester, test engineer, QA analyst',
    mentor: 'vangie',
    color: '#d98a00',
    thing: 'bug',
    hours: [540, 1080],
  },
  {
    id: 'project',
    name: 'Project manager',
    short: 'Project manager',
    line: 'Plan who does what until when, and stay calm when it rains on the plan',
    dept: 'Project office',
    deptLine: 'Everybody in this building is busy. You know with what, until when, and who is waiting for whom.',
    fits: 'you like lists, talk to everybody, and can remind people without making enemies',
    also: 'project coordinator, scrum master, PMO analyst',
    mentor: 'monching',
    color: '#b13fb8',
    thing: 'clock',
    hours: [540, 1080],
  },
  {
    id: 'founder',
    name: 'Entrepreneur',
    short: 'Entrepreneur',
    line: 'Start a small business: idea, price, permits, taxes, customers, and money that is left over',
    dept: 'New business',
    deptLine: 'The founder still sits on the top floor. She lends you her first cart, and all of her patience.',
    fits: 'you see what is missing in your street and cannot stop thinking about it',
    also: 'small business owner, founder, online seller',
    mentor: 'charing',
    color: '#7ea31a',
    thing: 'box',
    hours: [420, 960],
  },
];

export const careerMeta = (id: string): CareerMeta => CAREERS.find((c) => c.id === id) ?? CAREERS[0]!;
export const isCareer = (id: string): id is CareerId => CAREERS.some((c) => c.id === id);

/** The Halo-Halo Center, from the street to the roof. Tech support stays in its basement next door. */
export const CENTER: Exclude<CareerId, 'support'>[] = ['office', 'books', 'callcenter', 'assistant', 'data', 'qa', 'webdev', 'network', 'security', 'project', 'founder'];
/** 0 is the basement. */
export const floorOf = (id: CareerId): number => CENTER.indexOf(id as (typeof CENTER)[number]) + 1;

/** Lessons, jobs and exercises of a career begin with these letters. */
export const PREFIX: Record<CareerId, string> = { support: 'it', callcenter: 'cc', assistant: 'va', webdev: 'web', network: 'nw', books: 'bk', security: 'sec', office: 'of', data: 'da', qa: 'qa', project: 'pm', founder: 'biz' };
