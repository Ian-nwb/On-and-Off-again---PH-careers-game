import { COURSES, LESSONS } from '../school';
import { STORIES, storyDone } from '../school/interview';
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
const lessons = (p: Progress) => LESSONS.filter((l) => p.lessons[l.id]).length;
const cases = (p: Progress) => Object.keys(p.tickets).length;
const solved = (p: Progress) => Object.values(p.tickets).reduce((n, t) => n + t.times, 0);
const missions = (p: Progress) => MISSIONS.filter((m) => p.missions[m.id]).length;
const passed = (p: Progress) => COURSES.filter((c) => p.tests[c.id]?.passed).length;
const game = (p: Progress, id: string, need: number) => part(p.games[id]?.best ?? 0, need);
const course = (id: string) => (p: Progress) => {
  const c = COURSES.find((x) => x.id === id);
  return c ? part(c.lessons.filter((l) => p.lessons[l.id]).length, c.lessons.length) : 0;
};

export const STICKERS: Sticker[] = [
  { id: 'hello', name: 'Hello, world', how: 'Finish the tutorial', cut: 'round', color: SUN, mark: 'Hi', got: (p) => (p.tickets['black-screen'] ? 1 : 0) },
  { id: 'lesson1', name: 'Page one', how: 'Finish your first lesson', cut: 'tag', color: BLUE, mark: '1', got: (p) => part(lessons(p), 1) },
  { id: 'lesson10', name: 'Bookworm', how: 'Finish 10 lessons', cut: 'tag', color: GREEN, mark: '10', got: (p) => part(lessons(p), 10) },
  { id: 'lesson40', name: 'Walking manual', how: 'Finish 40 lessons', cut: 'tag', color: ORANGE, mark: '40', got: (p) => part(lessons(p), 40) },
  { id: 'lesson80', name: 'Overtime', how: 'Finish 80 lessons', cut: 'tag', color: VIOLET, mark: '80', got: (p) => part(lessons(p), 80) },
  { id: 'lessons', name: 'Read the whole manual', how: 'Finish every lesson', cut: 'burst', color: RED, mark: 'All', got: (p) => part(lessons(p), LESSONS.length) },
  { id: 'stars', name: 'Clean sheet', how: 'Get three stars in 15 lessons', cut: 'burst', color: SUN, mark: '3★', got: (p) => part(Object.values(p.lessons).filter((l) => l.stars === 3).length, 15) },
  { id: 'zero', name: 'No longer zero', how: 'Finish the course Computers from zero', cut: 'round', color: BLUE, mark: '0+', got: course('zero') },
  { id: 'dns', name: 'It was DNS', how: 'Finish the course Networks', cut: 'pill', color: INK, mark: 'DNS', got: course('net') },
  { id: 'deep', name: 'Down the rabbit hole', how: 'Finish the course Deep dives', cut: 'round', color: INK, mark: 'ACK', got: course('deep') },
  { id: 'test1', name: 'Certified', how: 'Pass a course test', cut: 'shield', color: GREEN, mark: 'OK', got: (p) => part(passed(p), 1) },
  { id: 'tests', name: 'Wall of paper', how: 'Pass every course test', cut: 'shield', color: SUN, mark: 'All', got: (p) => part(passed(p), COURSES.length) },
  { id: 'perfect', name: 'Show-off', how: 'Pass a course test without a single mistake', cut: 'burst', color: GREEN, mark: '100', got: (p) => (COURSES.some((c) => p.tests[c.id]?.best === 100) ? 1 : 0) },
  { id: 'final', name: 'The big one', how: 'Pass the full mock exam', cut: 'burst', color: VIOLET, mark: '60', got: (p) => (p.tests.final?.passed ? 1 : 0) },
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
  { id: 'arcade', name: 'Long lunch', how: 'Play every game in the breakroom', cut: 'round', color: SUN, mark: 'Go', got: (p) => part(Object.keys(p.games).length, 7) },
  { id: 'streak3', name: 'Showed up', how: 'Learn three days in a row', cut: 'round', color: GREEN, mark: '3', got: (p) => part(streak(p.days), 3) },
  { id: 'streak7', name: 'A whole week', how: 'Learn seven days in a row', cut: 'round', color: ORANGE, mark: '7', got: (p) => part(streak(p.days), 7) },
  { id: 'streak30', name: 'Uptime 30 days', how: 'Learn thirty days in a row', cut: 'burst', color: RED, mark: '30', got: (p) => part(streak(p.days), 30) },
  { id: 'shop', name: 'Home improvement', how: 'Put 5 things in the basement', cut: 'tag', color: BROWN, mark: '5', got: (p) => part(p.owned.length, 5) },
  { id: 'rich', name: 'Petty cash', how: 'Earn 1,000 coins', cut: 'round', color: SUN, mark: '1k', got: (p) => part(p.earned, 1000) },
  { id: 'talker', name: 'Hire me', how: 'Know 30 interview answers', cut: 'shield', color: BLUE, mark: '30', got: (p) => part(Object.values(p.interview).filter((x) => x === 'got').length, 30) },
  { id: 'stories', name: 'Once upon a ticket', how: 'Write 4 stories for the interview', cut: 'square', color: RED, mark: 'STAR', got: (p) => part(STORIES.filter((s) => storyDone(p.stories[s.id])).length, 4) },
  { id: 'ready', name: 'They should call you', how: 'Reach 85 % on the job ready dial', cut: 'shield', color: SUN, mark: 'Job', got: (p) => part(readiness(scores(p)), 85) },
];

/** Stickers that are earned but not on the laptop yet. */
export const newStickers = (p: Progress): Sticker[] => STICKERS.filter((s) => !p.stickers[s.id] && s.got(p) >= 1);
