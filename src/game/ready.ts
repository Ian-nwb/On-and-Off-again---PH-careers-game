import { FAMILIES } from './content/generated';
import { TICKETS } from './content/tickets';
import type { SkillId } from './engine/types';
import { BROKEN } from '../lab/build';
import { FAULTS } from '../lab/faults';
import { MISSIONS } from '../lab/missions';
import { COURSES, LESSONS, cardId, isQuestion, nextLesson } from '../school';
import { STORIES, storyDone } from '../school/interview';
import { grip } from './cards';
import type { Progress } from './progress';
import type { Screen } from './store';

const part = (have: number, need: number) => Math.max(0, Math.min(1, have / need));
const missions = (p: Progress, ids: string[]) => part(ids.filter((id) => p.missions[id]).length, ids.length);
const game = (p: Progress, id: string, need: number) => part(p.games[id]?.best ?? 0, need);
const skillsOf = (key: string): readonly SkillId[] => TICKETS[key]?.skills ?? FAMILIES.find((f) => key.startsWith(`${f.id}/`))?.skills ?? [];
/** Different causes that went well, of any kind or of these. */
const tickets = (p: Progress, need: number, ...skills: SkillId[]) => part(Object.entries(p.tickets).filter(([key, t]) => t.stars >= 3 && (!skills.length || skillsOf(key).some((s) => skills.includes(s)))).length, need);

export interface Area {
  id: string;
  name: string;
  /** How a job ad says it. */
  ad: string;
  courses: string[];
  /** Hands-on work, from 0 to 1. */
  practice: (p: Progress) => number;
  /** Where to practise. */
  go: { screen: Screen; param?: string; text: string };
}

export const AREAS: Area[] = [
  { id: 'people', name: 'People and tickets', ad: 'Customer service, communication, documentation', courses: ['desk', 'people'], practice: (p) => tickets(p, 15), go: { screen: 'home', text: 'Work a shift' } },
  { id: 'cause', name: 'Finding the cause', ad: 'Troubleshooting and problem solving', courses: ['cause'], practice: (p) => 0.6 * tickets(p, 20) + 0.4 * part(FAULTS.filter((f) => p.missions[`fault:${f.id}`]).length, 8), go: { screen: 'console', text: 'Let me break something' } },
  { id: 'windows', name: 'Windows and hardware', ad: 'Windows 10 and 11, hardware support', courses: ['zero', 'windows', 'hardware'], practice: (p) => 0.25 * part(p.builds.guided + p.builds.alone, 1) + 0.45 * part(p.builds.cases.length, BROKEN.length) + 0.3 * tickets(p, 6, 'windows', 'hardware'), go: { screen: 'build', param: 'guided', text: 'Build or repair a PC' } },
  { id: 'net', name: 'Networks', ad: 'TCP/IP, DNS, DHCP, VPN', courses: ['net'], practice: (p) => 0.55 * missions(p, ['address', 'halves', 'lonely', 'phonebook', 'hosts', 'knock', 'listen']) + 0.2 * game(p, 'ports', 1500) + 0.25 * tickets(p, 5, 'network'), go: { screen: 'lab', text: 'Network missions in the lab' } },
  { id: 'accounts', name: 'Accounts and cloud', ad: 'Active Directory, Entra ID, Microsoft 365', courses: ['accounts', 'cloud'], practice: (p) => 0.6 * missions(p, ['pslocked', 'leaver', 'admins', 'policy', 'drive']) + 0.4 * tickets(p, 6, 'accounts', 'm365'), go: { screen: 'lab', text: 'Account missions in the lab' } },
  { id: 'shell', name: 'Command line', ad: 'Command prompt, PowerShell', courses: ['shell'], practice: (p) => part(MISSIONS.filter((m) => p.missions[m.id]).length, 18), go: { screen: 'lab', text: 'Missions in the lab' } },
  { id: 'security', name: 'Security', ad: 'Security awareness, phishing, MFA', courses: ['security'], practice: (p) => 0.6 * game(p, 'phish', 1100) + 0.4 * tickets(p, 5, 'security'), go: { screen: 'game', param: 'phish', text: 'Phish or fine' } },
  { id: 'job', name: 'Getting the job', ad: 'What happens before all of that', courses: ['ops', 'hired'], practice: (p) => 0.5 * part(Object.values(p.interview).filter((x) => x === 'got').length, 30) + 0.5 * part(STORIES.filter((s) => storyDone(p.stories[s.id])).length, 4), go: { screen: 'interview', text: 'Interview practice' } },
];

const cardsOf = new Map(COURSES.map((c) => [c.id, c.lessons.flatMap((l) => l.steps.filter(isQuestion).map(cardId))]));

export interface Score {
  area: Area;
  lessons: number;
  test: number;
  cards: number;
  practice: number;
  total: number;
}
/** Reading counts for less than half. Doing, remembering and being tested make up the rest. */
export function scoreOf(p: Progress, area: Area): Score {
  const list = LESSONS.filter((l) => area.courses.some((c) => COURSES.find((x) => x.id === c)!.lessons.includes(l)));
  const lessons = part(list.filter((l) => p.lessons[l.id]).length, list.length);
  const test = area.courses.reduce((s, c) => s + (p.tests[c]?.passed ? 1 : 0), 0) / area.courses.length;
  const cards = grip(p.cards, area.courses.flatMap((c) => cardsOf.get(c) ?? []));
  const practice = area.practice(p);
  return { area, lessons, test, cards, practice, total: 0.4 * lessons + 0.15 * test + 0.2 * cards + 0.25 * practice };
}
export const scores = (p: Progress): Score[] => AREAS.map((a) => scoreOf(p, a));
export const readiness = (list: Score[]) => Math.round((list.reduce((s, x) => s + x.total, 0) / list.length) * 100);

export function verdict(percent: number): { title: string; line: string } {
  if (percent >= 85) return { title: 'They should call you', line: 'You know more than many people who already do this. Send the applications, and keep the cards warm.' };
  if (percent >= 70) return { title: 'Ready to apply', line: 'Really. Nobody meets every line of a job ad. Apply now, and learn the rest while you wait for answers.' };
  if (percent >= 50) return { title: 'You would survive a week', line: 'The basics sit. Start writing your resume now, because that takes longer than you think.' };
  if (percent >= 30) return { title: 'You can follow the conversation', line: 'You understand what they talk about. Now do more with your hands: tickets, missions, broken PCs.' };
  if (percent >= 10) return { title: 'On your way', line: 'A bit every day beats a lot on Sunday. The streak is there to remind you.' };
  return { title: 'Everybody starts here', line: 'Even Mags. She once called the help desk because her monitor was off.' };
}

/** The one thing that helps most right now. */
export function nextStep(p: Progress, list: Score[]): { text: string; screen: Screen; param: string | null } {
  const next = nextLesson(p.lessons);
  if (next && readiness(list) < 8) return { text: next.title, screen: 'lesson', param: next.id };
  const { area, lessons, practice } = [...list].sort((a, b) => a.total - b.total)[0]!;
  const courses = area.courses.map((id) => COURSES.find((c) => c.id === id)!);
  const lesson = courses.flatMap((c) => c.lessons).find((l) => !p.lessons[l.id]);
  if (lesson && lessons <= practice + 0.35) return { text: lesson.title, screen: 'lesson', param: lesson.id };
  if (practice < 0.8) return { text: area.go.text, screen: area.go.screen, param: area.go.param ?? null };
  const test = courses.find((c) => !p.tests[c.id]?.passed);
  return test ? { text: `The test of ${test.title}`, screen: 'test', param: test.id } : { text: 'Your cards for today', screen: 'cards', param: null };
}

/** Honest lines for a resume. Only what really happened, and always with the word that says where. */
export function resumeLines(p: Progress): string[] {
  const out: string[] = [];
  const lessons = LESSONS.filter((l) => p.lessons[l.id]).length;
  const passed = COURSES.filter((c) => p.tests[c.id]?.passed);
  if (lessons >= 10) out.push(`Self-taught IT support fundamentals: ${lessons} structured lessons on Windows, networking, accounts, hardware and security${passed.length ? `, with ${passed.length} course ${passed.length === 1 ? 'test' : 'tests'} passed` : ''}`);
  const solved = Object.values(p.tickets).reduce((n, t) => n + t.times, 0);
  if (solved >= 10) out.push(`Worked ${solved} simulated help desk tickets, including triage by impact and urgency, root cause analysis and ticket notes`);
  const done = MISSIONS.filter((m) => p.missions[m.id]).length;
  if (done >= 8) out.push(`Practised troubleshooting on the Windows command line and in PowerShell (${done} lab exercises: DNS, DHCP, services, event logs, Active Directory accounts)`);
  if (p.builds.guided + p.builds.alone > 0 && p.builds.cases.length >= 3) out.push(`Assembled a desktop PC in a 3D simulation and diagnosed ${p.builds.cases.length} typical hardware faults`);
  if ((p.games.phish?.best ?? 0) >= 900) out.push('Trained in recognising phishing and social engineering');
  return out;
}

