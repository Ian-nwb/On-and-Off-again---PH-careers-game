import { SUPPORT_SCHOOL, type School, enterSchool, makeSchool } from '../school';
import type { Job } from '../work/types';
import { type CareerId, isCareer } from './meta';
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
/** Opens a career: from now on lessons, cards and exams come from there. */
export async function openPack(id: string): Promise<CareerId> {
  if (!isCareer(id) || id === 'support') {
    now = null;
    enterSchool(SUPPORT_SCHOOL);
    return 'support';
  }
  const got = await loadPack(id);
  if (!got) return openPack('support');
  now = got.pack;
  enterSchool(got.school);
  return id;
}

/** All jobs that somebody wrote by hand, from the lab and from the first week. */
export function jobsOf(p: Pack): Job[] {
  return [...new Map([...p.practice.flatMap((s) => s.jobs), ...p.week.flatMap((d) => d.jobs.map(([, j]) => j))].map((j) => [j.id, j])).values()];
}
export const jobById = (id: string): Job | undefined => (now ? jobsOf(now).find((j) => j.id === id) : undefined);
export const familyById = (id: string): Family | undefined => now?.families.find((f) => f.id === id);
