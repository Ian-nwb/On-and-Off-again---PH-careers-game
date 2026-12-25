import type { ThingId } from '../school/types';

export type CareerId = 'support' | 'callcenter' | 'assistant' | 'webdev' | 'network' | 'books' | 'security' | 'office' | 'data' | 'qa';

/** What the game needs to know about a job before its lessons are loaded. */
export interface CareerMeta {
  id: CareerId;
  /** "You are a ..." */
  name: string;
  short: string;
  /** What you do all day, in one line. */
  line: string;
  /** Where you do it. */
  firm: string;
  firmLine: string;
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
export type MentorId = 'mags' | 'tin' | 'rowena' | 'migs' | 'badong' | 'cely' | 'dax' | 'luz' | 'kat' | 'vangie';

/** In the order in which they are shown. The first one is where the game began. */
export const CAREERS: CareerMeta[] = [
  {
    id: 'support',
    name: 'Tech support',
    short: 'Tech support',
    line: 'Fix computers, accounts and printers, and calm the people in front of them',
    firm: 'Mostly Freight',
    firmLine: 'A shipping company with fifteen colleagues, one basement and one printer.',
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
    firm: 'Kumusta Contact Center',
    firmLine: 'You answer for Lantern Internet. Their customers think that you sit in Ohio.',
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
    line: 'Keep the inbox, the calendar and the nerves of clients abroad in order, from home',
    firm: 'Your own little office',
    firmLine: 'Three clients on three continents, and a desk at the Kapihan co-working place.',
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
    firm: 'Three Dots Studio',
    firmLine: 'A small web studio. The clients want it bigger, bluer, and by Friday.',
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
    firm: 'Koneksyon Networks',
    firmLine: 'You look after the networks of other companies. They only call when it is dark.',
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
    firm: 'Resibo & Daughters',
    firmLine: 'Bookkeeping for small shops since 1987. They keep every receipt. Every one.',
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
    firm: 'Bantay Security',
    firmLine: 'A security operations center with big screens and a dog called Bantay.',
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
    firm: 'Tabo & Timba Trading',
    firmLine: 'They sell dippers and pails to half the country. On paper, all of it.',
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
    firm: 'Suki Stores',
    firmLine: 'Twelve small supermarkets, one database, and a boss who wants a chart by noon.',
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
    firm: 'Baon',
    firmLine: 'An app that sells packed lunches. You are the last person between a bug and lunch.',
    fits: 'you always press the button that nobody was supposed to press',
    also: 'software tester, test engineer, QA analyst',
    mentor: 'vangie',
    color: '#d98a00',
    thing: 'bug',
    hours: [540, 1080],
  },
];

export const careerMeta = (id: string): CareerMeta => CAREERS.find((c) => c.id === id) ?? CAREERS[0]!;
export const isCareer = (id: string): id is CareerId => CAREERS.some((c) => c.id === id);

/** The Halo-Halo Center, from the street to the roof. Tech support stays in its basement next door. */
export const CENTER: Exclude<CareerId, 'support'>[] = ['office', 'books', 'callcenter', 'assistant', 'data', 'qa', 'webdev', 'network', 'security'];

/** Lessons, jobs and exercises of a career begin with these letters. */
export const PREFIX: Record<CareerId, string> = { support: 'it', callcenter: 'cc', assistant: 'va', webdev: 'web', network: 'nw', books: 'bk', security: 'sec', office: 'of', data: 'da', qa: 'qa' };
