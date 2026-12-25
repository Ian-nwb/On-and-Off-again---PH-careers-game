import { net } from '../../school/courses/net';
import { security } from '../../school/courses/security';
import { zero } from '../../school/courses/zero';
import { at } from '../shared/at';
import { eng } from '../shared/eng';
import { job } from '../shared/job';
import { tools } from '../shared/tools';
import type { Pack } from '../types';
import { cheats, decks, questions, ranks, twists } from './extra';
import { families } from './families';
import { HAND as H } from './jobs';
import { MORE as M } from './jobs2';
import { secday, seclog } from './lessons1';
import { secalert, secmail } from './lessons2';
import { secact, secdeep, sechard } from './lessons3';

const basics = at(security, 1);
const lines = at(net, 1);

export const pack: Pack = {
  id: 'security',
  hello: [
    'Hey. Dax, shift lead. The one under the table is Bantay. He is the only one of us with a perfect record: he has never closed a real alert as a false alarm.',
    'We watch over all eleven floors of this building, and over a few companies that sleep better if somebody else is awake. The machine shouts a hundred times a day. Most of it is nothing. You will learn to find the one that is something, to stop it without destroying the evidence, and to explain it to people who are frightened. And one rule stands above all: we only ever do anything with permission.',
  ],
  stages: [
    { name: 'From zero', line: 'Computers and office basics. Skip what you know' },
    { name: 'Suspicious, but friendly', line: 'What a SOC does, who attacks, how networks work, and the law' },
    { name: 'Footprints and alarms', line: 'Read logs, sort alerts, decide' },
    { name: 'Mails and fires', line: 'Phishing, fraud, and what to do when it burns' },
    { name: 'Job ready', line: 'Prevent it, explain it, apply' },
    { name: 'And deeper', line: 'Rules of your own, hunting, cloud, AI, certificates' },
  ],
  courses: [zero, tools, secday, basics, lines, eng, seclog, secalert, secmail, secact, sechard, job, secdeep],
  week: [
    { title: 'The wall of screens', line: 'Red does not mean bad. It means: look at it.', jobs: [[0, H.hello], [10, H.sortAlerts], [22, H.travel], [34, H.note], [44, H.tess]] },
    { title: 'Footprints', line: 'Somebody was here during the night. The numbers know who.', jobs: [[0, H.events], [14, H.brute], [26, H.scan], [36, H.word], [50, H.timeline]] },
    { title: 'You have mail', line: 'From the bank, from the boss, from the parcel service. From none of them.', jobs: [[0, H.head], [10, H.wave], [24, H.boss], [36, H.mfa], [50, H.spray]] },
    { title: 'It burns', line: 'Dax is stuck on EDSA. You are not.', jobs: [[0, M.ransom], [14, M.web], [28, M.patch], [40, M.breach], [50, M.dog]] },
    { title: 'The quiet one', line: 'The auditor comes on Monday. And your rule finds something.', jobs: [[0, M.rights], [10, M.rule], [22, M.walls], [32, M.bucket], [46, M.final]] },
  ],
  families,
  practice: [
    { title: 'First alerts', line: 'A trip, a scanner, a dog, and a research paper.', jobs: [H.hello, H.scan, M.dog, M.thesis, M.admin] },
    { title: 'Now it is real', line: 'Accounts, macros, and a star in a rule.', jobs: [H.travel, H.word, H.mfa, M.bucket] },
    { title: 'Read the logs', line: 'Windows, Linux, web servers, and mails.', jobs: [H.events, H.brute, M.web, H.wave, H.spray] },
    { title: 'Mail detectives', line: 'Headers, bosses, voices.', jobs: [H.head, H.boss, H.tess, M.deep] },
    { title: 'When it burns', line: 'The first hour, and the letter afterwards.', jobs: [M.ransom, M.breach, M.backup] },
    { title: 'Prevent it', line: 'Rights, holes, and 60,000 pesos.', jobs: [M.rights, M.patch, M.walls, M.usb] },
    { title: 'Write it down', line: 'Tickets, times, and exceptions that nobody remembers.', jobs: [H.note, H.timeline, M.tune, H.sortAlerts] },
    { title: 'Rules and hunts', line: 'So that nobody has to notice it by chance.', jobs: [M.rule, M.query, M.hunt] },
  ],
  decks,
  games: ['phish'],
  twists,
  ranks,
  areas: [
    { id: 'base', name: 'Basics', ad: 'Security fundamentals, networks, ethics', courses: ['secday', 'security', 'net'], jobs: ['sec-hello', 'sec-usb', 'sec-tess', 'sec-f-fake'], game: ['security:scam', 1200] },
    { id: 'log', name: 'Reading logs', ad: 'Log analysis in a SIEM: Splunk, Sentinel or similar', courses: ['seclog'], jobs: ['sec-events', 'sec-brute', 'sec-web', 'sec-timeline', 'sec-spray', 'sec-query', 'sec-hunt', 'sec-f-doors', 'sec-f-query'], game: ['security:event', 1200] },
    { id: 'alert', name: 'Alerts', ad: 'Alert triage, escalation, EDR tools', courses: ['secalert'], jobs: ['sec-sort', 'sec-travel', 'sec-word', 'sec-scan', 'sec-mfa', 'sec-dog', 'sec-thesis', 'sec-admin', 'sec-f-login', 'sec-f-edr'], game: ['security:step', 1200] },
    { id: 'mail', name: 'Phishing and fraud', ad: 'Email analysis, SPF, DKIM, DMARC', courses: ['secmail'], jobs: ['sec-head', 'sec-wave', 'sec-boss', 'sec-deep', 'sec-f-mail', 'sec-f-head'] },
    { id: 'act', name: 'Incident response', ad: 'Containment, evidence, reporting', courses: ['secact', 'eng'], jobs: ['sec-ransom', 'sec-breach', 'sec-note', 'sec-bucket', 'sec-final', 'sec-f-note'], game: ['security:first', 1200] },
    { id: 'hard', name: 'Prevention', ad: 'Vulnerability management, access control, awareness', courses: ['sechard'], jobs: ['sec-patch', 'sec-rights', 'sec-backup', 'sec-walls', 'sec-tune', 'sec-rule', 'sec-f-patch'] },
    { id: 'job', name: 'Getting the job', ad: 'What happens before the first day', courses: ['job'], jobs: [] },
  ],
  sheets: cheats,
  questions,
  topics: { tech: 'The craft', tickets: 'It burns' },
  contract: {
    by: 'Dax Villaruel',
    role: 'SOC analyst, level 1, at Halo-Halo. Has found the quiet one. With a rule of your own.',
    rows: [
      ['Hours', 'Shifts: early, late, and every fourth week at night'],
      ['Duties', 'Look, check, decide, write it down. And only with permission'],
      ['On top', 'SSS, PhilHealth, Pag-IBIG, 13th month, HMO, night differential, one dog'],
      ['Term', 'Six months of probation, then regular. Bantay has already agreed'],
    ],
  },
  resume: (p, solved) => {
    const out: string[] = [];
    const own = [secday, basics, seclog, secalert, secmail, secact, sechard, secdeep];
    const lessons = own.flatMap((c) => c.lessons).filter((l) => p.lessons[l.id]).length;
    if (lessons >= 10) out.push(`Self-taught cybersecurity: ${lessons} structured lessons on log analysis, alert triage, phishing, incident response and hardening`);
    if (solved >= 15) out.push(`Completed ${solved} simulated SOC tasks: alerts, log investigations, phishing waves and incident reports`);
    if (['sec-events', 'sec-brute', 'sec-web', 'sec-wave', 'sec-spray'].filter((id) => p.jobs[id]?.times).length >= 3) out.push('Investigated login, web and mail logs: brute force, password spraying, phishing and data leaks');
    if (p.jobs['sec-rule']?.times) out.push('Wrote and tested a detection rule in Sigma format');
    if (p.signed.security) out.push('Completed a simulated five-day work week in a security operations center, including a ransomware case');
    return out;
  },
  real: 'Build a small lab at home: two virtual machines, one of them runs a free SIEM such as Wazuh and collects the logs of the other one. Mistype your password ten times on purpose, find it in the logs, and write a rule for it. Then describe it on one page. And practise only on your own things, or on websites that were made for it.',
};
