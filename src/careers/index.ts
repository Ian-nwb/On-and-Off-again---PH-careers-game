import { SUPPORT_SCHOOL, type School, enterSchool, makeSchool } from '../school';
import type { Job } from '../work/types';
import { type CareerId, isCareer } from './meta';
import { BENCH_JOBS } from './support/bench';
import { BENCH_FAMILIES } from './support/families';
import type { Family, Pack } from './types';

export * from './meta';
export type { Pack } from './types';

/** Every career comes in its own file, so that the phone only reads the one you work in. */
const PACKS: Partial<Record<CareerId, () => Promise<{ pack: Pack }>>> = {
  callcenter: () => import('./callcenter'),
  assistant: () => import('./assistant'),
  books: () => import('./books'),
  office: () => import('./office'),
  data: () => import('./data'),
  webdev: () => import('./webdev'),
  qa: () => import('./qa'),
  network: () => import('./network'),
  security: () => import('./security'),
  project: () => import('./project'),
  founder: () => import('./founder'),
};

const loaded = new Map<CareerId, { pack: Pack; school: School }>();
let now: Pack | null = null;
/** The open career, or nothing in tech support, which has rooms of its own. */
export const pack = (): Pack | null => now;

export async function loadPack(id: CareerId): Promise<{ pack: Pack; school: School } | null> {
  const have = loaded.get(id);
  if (have) return have;
  const file = await PACKS[id]?.();
  if (!file) return null;
  const made = { pack: file.pack, school: makeSchool(id, file.pack.stages, file.pack.courses) };
  loaded.set(id, made);
  return made;
}
const views = new Map<string, { pack: Pack; school: School }>();
/** A career with one of its two roads, as if the other one did not exist. */
export function onRoad(got: { pack: Pack; school: School }, road?: string): { pack: Pack; school: School } {
  const { pack: p } = got;
  if (!p.roads) return got;
  const pick = p.roads.list.find((r) => r.id === road) ?? p.roads.list[0]!;
  const key = `${p.id}:${pick.id}`;
  const have = views.get(key);
  if (have) return have;
  const on = (x: { road?: string }) => !x.road || x.road === pick.id;
  const view: Pack = {
    ...p,
    road: pick.id,
    courses: p.courses.filter(on),
    week: p.week.map((d) => ({ ...d, jobs: d.jobs.filter(([, j]) => on(j)) })),
    families: p.families.filter(on),
    practice: p.practice.filter(on).map((s) => ({ ...s, jobs: s.jobs.filter(on) })),
    areas: p.areas.filter(on),
    sheets: p.sheets.filter(on),
    questions: p.questions.filter(on),
  };
  const made = { pack: view, school: makeSchool(p.id, view.stages, view.courses) };
  views.set(key, made);
  return made;
}
/** Opens a career: from now on lessons, cards and exams come from there. */
export async function openPack(id: string, road?: string): Promise<CareerId> {
  if (!isCareer(id) || id === 'support') {
    now = null;
    enterSchool(SUPPORT_SCHOOL);
    return 'support';
  }
  const got = await loadPack(id);
  if (!got) return openPack('support');
  const view = onRoad(got, road);
  now = view.pack;
  enterSchool(view.school);
  return id;
}

/** All jobs that somebody wrote by hand, from the lab and from the first week. */
export function jobsOf(p: Pack): Job[] {
  return [...new Map([...p.practice.flatMap((s) => s.jobs), ...p.week.flatMap((d) => d.jobs.map(([, j]) => j))].map((j) => [j.id, j])).values()];
}
/** Down in tech support there is a bench with jobs as well. */
export const jobById = (id: string): Job | undefined => (now ? jobsOf(now) : BENCH_JOBS).find((j) => j.id === id);
export const familyById = (id: string): Family | undefined => (now?.families ?? BENCH_FAMILIES).find((f) => f.id === id);
