import { type CareerId, careerMeta } from '../careers/meta';
import { GAMES } from '../games';
import { COURSES, LESSONS } from '../school';
import { STORIES, storyDone } from '../school/interview';
import { UNITS, partsOf, shareOf } from '../school/tesda';
import { BROKEN } from '../lab/build';
import { FAULTS } from '../lab/faults';
import { MISSIONS } from '../lab/missions';
import { LAST_BOX } from './cards';
import { streak } from './days';
import type { Progress } from './progress';
import { readiness, scores } from './ready';

/** Shapes a sticker can be cut in. */
export type Cut = 'round' | 'tag' | 'burst' | 'pill' | 'shield' | 'square';
export interface Sticker {
  id: string;
  name: string;
  /** What you did for it. */
  how: string;
  cut: Cut;
  color: string;
  /** Word or number printed on it. */
  mark: string;
  /** How far along you are, from 0 to 1. */
  got: (p: Progress) => number;
  /** The floor it comes from. */
  of?: CareerId;
}

const RED = '#ea3355';
const BLUE = '#2f6bff';
const GREEN = '#2fb36b';
const ORANGE = '#ff8a1f';
const BROWN = '#94613f';
const VIOLET = '#7b5cff';
const INK = '#1b1e3c';
const SUN = '#ffc93c';

const part = (have: number, need: number) => Math.min(1, have / need);
/** From every career. */
const lessons = (p: Progress) => Object.keys(p.lessons).length;
/** Exams of a career are called "books:final" and so on. Course tests have no colon. */
const EXAM = /(^|:)(mock|final|place)$/;
const tested = (p: Progress) => Object.entries(p.tests).filter(([id]) => !EXAM.test(id));
const cases = (p: Progress) => Object.keys(p.tickets).length;
const solved = (p: Progress) => Object.values(p.tickets).reduce((n, t) => n + t.times, 0);
const missions = (p: Progress) => MISSIONS.filter((m) => p.missions[m.id]).length;
const passed = (p: Progress) => COURSES.filter((c) => p.tests[c.id]?.passed).length;
const game = (p: Progress, id: string, need: number) => part(p.games[id]?.best ?? 0, need);
const course = (id: string) => (p: Progress) => {
  const c = COURSES.find((x) => x.id === id);
  return c ? part(c.lessons.filter((l) => p.lessons[l.id]).length, c.lessons.length) : 0;
};

const with5 = (p: Progress, id: string) => ((p.jobs[id]?.stars ?? 0) >= 5 ? 1 : 0);

export const STICKERS: Sticker[] = [
  { id: 'hello', name: 'Hello, world', how: 'Finish the tutorial', cut: 'round', color: SUN, mark: 'Hi', got: (p) => (p.tickets['black-screen'] ? 1 : 0) },
  { id: 'lesson1', name: 'Page one', how: 'Finish your first lesson', cut: 'tag', color: BLUE, mark: '1', got: (p) => part(lessons(p), 1) },
  { id: 'lesson10', name: 'Bookworm', how: 'Finish 10 lessons', cut: 'tag', color: GREEN, mark: '10', got: (p) => part(lessons(p), 10) },
  { id: 'lesson40', name: 'Walking manual', how: 'Finish 40 lessons', cut: 'tag', color: ORANGE, mark: '40', got: (p) => part(lessons(p), 40) },
  { id: 'lesson80', name: 'Overtime', how: 'Finish 80 lessons', cut: 'tag', color: VIOLET, mark: '80', got: (p) => part(lessons(p), 80) },
  { id: 'lessons', name: 'Read the whole manual', how: 'Finish every lesson in tech support', cut: 'burst', color: RED, mark: 'All', got: (p) => part(LESSONS.filter((l) => p.lessons[l.id]).length, LESSONS.length) },
  { id: 'stars', name: 'Clean sheet', how: 'Get three stars in 15 lessons', cut: 'burst', color: SUN, mark: '3★', got: (p) => part(Object.values(p.lessons).filter((l) => l.stars === 3).length, 15) },
  { id: 'zero', name: 'No longer zero', how: 'Finish the course Computers from zero', cut: 'round', color: BLUE, mark: '0+', got: course('zero') },
  { id: 'dns', name: 'It was DNS', how: 'Finish the course Networks', cut: 'pill', color: INK, mark: 'DNS', got: course('net') },
  { id: 'deep', name: 'Down the rabbit hole', how: 'Finish the course Deep dives', cut: 'round', color: INK, mark: 'ACK', got: course('deep') },
  { id: 'test1', name: 'Certified', how: 'Pass a course test', cut: 'shield', color: GREEN, mark: 'OK', got: (p) => (tested(p).some(([, t]) => t.passed) ? 1 : 0) },
  { id: 'tests', name: 'Wall of paper', how: 'Pass every course test in tech support', cut: 'shield', color: SUN, mark: 'All', got: (p) => part(passed(p), COURSES.length) },
  { id: 'perfect', name: 'Show-off', how: 'Pass a course test without a single mistake', cut: 'burst', color: GREEN, mark: '100', got: (p) => (tested(p).some(([, t]) => t.best === 100) ? 1 : 0) },
  { id: 'final', name: 'The big one', how: 'Pass the full exam of any career', cut: 'burst', color: VIOLET, mark: '60', got: (p) => (Object.entries(p.tests).some(([id, t]) => /(^|:)final$/.test(id) && t.passed) ? 1 : 0) },
  { id: 'cards', name: 'Sticky memory', how: 'Get 25 cards into the last box', cut: 'square', color: VIOLET, mark: '25', got: (p) => part(Object.values(p.cards).filter((c) => c.box >= LAST_BOX).length, 25) },
  { id: 'monday', name: 'Survived Monday', how: 'Finish your first shift', cut: 'pill', color: ORANGE, mark: 'Mon', got: (p) => (p.best.mon ? 1 : 0) },
  { id: 'week', name: 'Trial week', how: 'Finish Friday of week 1', cut: 'pill', color: GREEN, mark: 'Fri', got: (p) => (p.best.fri && p.best.fri.grade !== 'news' ? 1 : 0) },
  { id: 'five', name: 'Five of five', how: 'Close 20 different cases with five stars', cut: 'burst', color: SUN, mark: '5★', got: (p) => part(Object.values(p.tickets).filter((t) => t.stars === 5).length, 20) },
  { id: 'cases', name: 'Seen it before', how: 'Meet 40 different causes', cut: 'square', color: BLUE, mark: '40', got: (p) => part(cases(p), 40) },
  { id: 'hundred', name: 'Ticket machine', how: 'Work 100 tickets', cut: 'tag', color: RED, mark: '100', got: (p) => part(solved(p), 100) },
  { id: 'month', name: 'Lifer', how: 'Finish week 4', cut: 'pill', color: VIOLET, mark: 'W4', got: (p) => (p.best['week:4:fri'] ? 1 : 0) },
  { id: 'root', name: 'C:\\>', how: 'Finish your first mission in the lab', cut: 'square', color: INK, mark: 'C:\\', got: (p) => part(missions(p), 1) },
  { id: 'shell', name: 'Shell yeah', how: 'Finish 12 missions', cut: 'square', color: GREEN, mark: 'PS', got: (p) => part(missions(p), 12) },
  { id: 'admin', name: 'Run as administrator', how: 'Finish every mission', cut: 'shield', color: RED, mark: 'Root', got: (p) => part(missions(p), MISSIONS.length) },
  { id: 'nohints', name: 'No help needed', how: 'Finish 8 missions without a hint', cut: 'burst', color: BLUE, mark: '8', got: (p) => part(Object.values(p.missions).filter((m) => m.clean).length, 8) },
  { id: 'faults', name: 'Gremlin hunter', how: 'Repair the practice PC after all 12 faults', cut: 'pill', color: RED, mark: 'Zap', got: (p) => part(FAULTS.filter((f) => p.missions[`fault:${f.id}`]).length, FAULTS.length) },
  { id: 'build', name: 'It posted', how: 'Build a PC', cut: 'square', color: ORANGE, mark: 'PC', got: (p) => part(p.builds.guided + p.builds.alone, 1) },
  { id: 'blind', name: 'From memory', how: 'Build a PC without help', cut: 'square', color: BROWN, mark: 'RAM', got: (p) => part(p.builds.alone, 1) },
  { id: 'doctor', name: 'PC doctor', how: 'Fix every broken PC on the bench', cut: 'round', color: GREEN, mark: '+', got: (p) => part(p.builds.cases.length, BROKEN.length) },
  { id: 'phish', name: 'Gone phishing', how: 'Score 1,000 in Phish or fine', cut: 'round', color: BLUE, mark: 'Phish', got: (p) => game(p, 'phish', 1000) },
  { id: 'crimp', name: 'Orange, blue, green', how: 'Score 1,000 in Crimp it', cut: 'pill', color: ORANGE, mark: 'B', got: (p) => game(p, 'crimp', 1000) },
  { id: 'ports', name: 'Port authority', how: 'Score 1,500 in Port sprint', cut: 'tag', color: GREEN, mark: '443', got: (p) => game(p, 'ports', 1500) },
  { id: 'subnet', name: 'Slash twenty-four', how: 'Score 1,200 in Same network?', cut: 'tag', color: VIOLET, mark: '/24', got: (p) => game(p, 'subnet', 1200) },
  { id: 'arcade', name: 'Long lunch', how: 'Play every game in the breakroom', cut: 'round', color: SUN, mark: 'Go', got: (p) => part(GAMES.filter((g) => p.games[g.id]).length, GAMES.length) },
  { id: 'streak3', name: 'Showed up', how: 'Learn three days in a row', cut: 'round', color: GREEN, mark: '3', got: (p) => part(streak(p.days), 3) },
  { id: 'streak7', name: 'A whole week', how: 'Learn seven days in a row', cut: 'round', color: ORANGE, mark: '7', got: (p) => part(streak(p.days), 7) },
  { id: 'streak30', name: 'Uptime 30 days', how: 'Learn thirty days in a row', cut: 'burst', color: RED, mark: '30', got: (p) => part(streak(p.days), 30) },
  { id: 'shop', name: 'Home improvement', how: 'Put 5 things in the basement', cut: 'tag', color: BROWN, mark: '5', got: (p) => part(p.owned.length, 5) },
  { id: 'rich', name: 'Petty cash', how: 'Earn 1,000 coins', cut: 'round', color: SUN, mark: '1k', got: (p) => part(p.earned, 1000) },
  { id: 'talker', name: 'Hire me', how: 'Know 30 interview answers', cut: 'shield', color: BLUE, mark: '30', got: (p) => part(Object.values(p.interview).filter((x) => x === 'got').length, 30) },
  { id: 'stories', name: 'Once upon a ticket', how: 'Write 4 stories for the interview', cut: 'square', color: RED, mark: 'STAR', got: (p) => part(STORIES.filter((s) => storyDone(p.stories[s.id])).length, 4) },
  { id: 'bench', name: 'It lives', how: 'Get five stars in the job "Windows, from the first page"', cut: 'square', color: BLUE, mark: 'BIOS', got: (p) => with5(p, 'it-install') },
  { id: 'wire', name: 'Patch me in', how: 'Finish the course Building a small network', cut: 'pill', color: GREEN, mark: '568B', got: course('wire') },
  { id: 'serve', name: 'Boss of all names', how: 'Finish the course Your first server', cut: 'round', color: VIOLET, mark: 'AD', got: course('serve') },
  { id: 'care', name: 'Before it breaks', how: 'Finish the course Before it breaks', cut: 'tag', color: BROWN, mark: '5S', got: course('care') },
  { id: 'bench10', name: 'Ten machines, no curse words', how: 'Get five stars in 10 jobs on the setup bench', cut: 'burst', color: ORANGE, mark: '10', got: (p) => part(Object.keys(p.jobs).filter((k) => k.startsWith('it-') && with5(p, k)).length, 10) },
  { id: 'tesda', name: 'Four out of four', how: 'Tick everything on the TESDA list', cut: 'shield', color: INK, mark: '4/4', got: (p) => shareOf(UNITS.flatMap((u) => u.skills.flatMap((s) => partsOf(s, p)))) },
  { id: 'hired', name: 'Papers in order', how: 'Finish the course Getting hired', cut: 'tag', color: RED, mark: 'CV', got: course('job') },
  { id: 'ready', name: 'They should call you', how: 'Reach 85 % on the job ready dial', cut: 'shield', color: SUN, mark: 'Job', got: (p) => part(readiness(scores(p)), 85) },
];

/* ------------------------------------------------------ the second laptop */

/** What the lessons and jobs of a career start with. */
export const TAGS: Record<Exclude<CareerId, 'support'>, string> = { callcenter: 'cc', assistant: 'va', webdev: 'web', network: 'nw', books: 'bk', security: 'sec', office: 'of', data: 'da', qa: 'qa', project: 'pm', founder: 'biz' };
type Upstairs = keyof typeof TAGS;
const UPSTAIRS = Object.keys(TAGS) as Upstairs[];
const workedAt = (p: Progress, id: Upstairs) => !!p.work[`${id}:1:0`];

/** Name and what is printed on it: first day, lessons, ten good jobs, contract, and one job that people talk about. */
type Set = [day: [string, string], read: [string, string, number], ten: [string, string], signed: [string, string], one: [string, string, string, ...string[]]];
const SETS: Record<Upstairs, Set> = {
  callcenter: [['First headset', 'Hello'], ['Please hold', '20', 20], ['Zero dead air', 'AHT'], ['Night shift, plus 10 percent', '+10%'], ['Survived Mr. Brandt', 'Ch. 5', 'Mr. Brandt, chapter five', 'cc-brandt']],
  assistant: [['Good morning, Chicago', '9 pm'], ['Inbox zero', '0', 20], ['I read minds', 'Done'], ['Hired by three at once', '3 in 1'], ['Brownout', '21:04', 'Darkness, 21:04', 'va-brownout']],
  webdev: [['Lola is online', '<h1>'], ['It works on my machine', 'npm', 40], ['Centered a div', 'div'], ['Paid in commits', 'git'], ['The last seat on the boat', '201', 'The boat with the last seat', 'web-cs-test', 'web-jv-test']],
  network: [['Link is up', 'Up'], ['It is always the cable', 'L1', 20], ['Zero packets lost', 'Ping'], ['On call', '24/7'], ['Router on a stick', 'dot1q', 'A door in the wall', 'nw-stick']],
  books: [['The shoebox', 'Box'], ['Debit is on the left', 'DR', 20], ['To the last centavo', '0.00'], ['They trust you with money', 'Php'], ['It balances', 'DR=CR', 'It does not balance', 'bk-trial']],
  security: [['Good evening, alerts', 'Beep'], ['Trust nobody', 'MFA', 20], ['Not a false alarm', 'True'], ['Night watch', 'SOC'], ['Did you hear that?', 'Shh', 'The quiet one', 'sec-final']],
  office: [['Which key is it?', 'Key'], ['Home row', 'ASDF', 20], ['No typos', '100%'], ['Ask the admin', 'Ask'], ['Everybody got home', 'No. 3', 'Signal number 3', 'of-typhoon']],
  data: [['Hello, rows', 'A1'], ['It depends', 'n=1', 20], ['Friend of the median', 'p50'], ['One source of truth', 'SQL'], ['The report sends itself', '07:00', 'Every Monday at seven', 'da-gsmail']],
  qa: [['It broke immediately', 'Oops'], ['And if I press it twice?', '2x', 20], ['Steps to reproduce', '1 2 3'], ['Nothing ships without you', 'Go'], ['Red, then green', 'Pass', 'Your first robot', 'qa-first-robot']],
  project: [['Quiet on set', 'Take 1'], ['It is on the critical path', '0 float', 20], ['Who, what, by when', '3W'], ['Nobody else wanted the list', 'List'], ['Rain on opening day', 'Plan B', 'Rain on opening day', 'pm-rain']],
  founder: [['Open for business', 'Open'], ['I know my cost per piece', 'P/pc', 20], ['The till is right', '=0.00'], ['The cart is mine', 'Cart'], ['Sold out by noon', 'Ubos', 'Payday Friday', 'biz-payday']],
};
const setOf = (id: Upstairs): Sticker[] => {
  const { color, dept } = careerMeta(id);
  const tag = `${TAGS[id]}-`;
  const [day, read, ten, signed, one] = SETS[id];
  const mine = (all: Record<string, unknown>) => Object.keys(all).filter((k) => k.startsWith(tag));
  return [
    { id: `${tag}day`, name: day[0], how: `Finish your first day in ${dept}`, cut: 'round', color, mark: day[1], of: id, got: (p) => (workedAt(p, id) ? 1 : 0) },
    { id: `${tag}read`, name: read[0], how: `Finish ${read[2]} lessons that are only taught in ${dept}`, cut: 'tag', color, mark: read[1], of: id, got: (p) => part(mine(p.lessons).length, read[2]) },
    { id: `${tag}ten`, name: ten[0], how: `Get five stars in 10 different jobs in ${dept}`, cut: 'burst', color, mark: ten[1], of: id, got: (p) => part(mine(p.jobs).filter((k) => with5(p, k)).length, 10) },
    { id: `${tag}sign`, name: signed[0], how: `Finish the trial week in ${dept} and sign`, cut: 'shield', color, mark: signed[1], of: id, got: (p) => (p.signed[id] ? 1 : 0) },
    { id: `${tag}one`, name: one[0], how: `Get five stars in the job "${one[2]}"`, cut: 'pill', color, mark: one[1], of: id, got: (p) => Math.max(...one.slice(3).map((k) => with5(p, k))) },
  ];
};
/** Everything from the eleven floors of the Halo-Halo Center. It goes on a laptop of its own. */
export const MORE: Sticker[] = [
  { id: 'floors3', name: 'Open to work', how: 'Go in on three floors of the Halo-Halo Center', cut: 'pill', color: SUN, mark: 'Open', got: (p) => part(UPSTAIRS.filter((id) => p.begun[id]).length, 3) },
  { id: 'days5', name: 'Job hopper', how: 'Finish a first day in five careers upstairs', cut: 'round', color: INK, mark: 'Hop', got: (p) => part(UPSTAIRS.filter((id) => workedAt(p, id)).length, 5) },
  ...UPSTAIRS.flatMap(setOf),
  { id: 'signed3', name: 'Too many offers', how: 'Sign three contracts', cut: 'shield', color: SUN, mark: '3x', got: (p) => part(Object.keys(p.signed).length, 3) },
  { id: 'days9', name: 'Elevator operator', how: 'Finish a first day on all eleven floors', cut: 'burst', color: INK, mark: '1-11', got: (p) => part(UPSTAIRS.filter((id) => workedAt(p, id)).length, UPSTAIRS.length) },
];
export const ALL_STICKERS: Sticker[] = [...STICKERS, ...MORE];

/** Stickers that are earned but not on the laptop yet. */
export const newStickers = (p: Progress): Sticker[] => ALL_STICKERS.filter((s) => !p.stickers[s.id] && s.got(p) >= 1);
