import { CAREERS, jobsOf, loadPack } from '../src/careers';
import { BENCH_JOBS } from '../src/careers/support/bench';
import { BENCH_FAMILIES } from '../src/careers/support/families';
import { SUPPORT_SCHOOL } from '../src/school';
import type { Counts } from './content';

/** The numbers on the page are counted while it is built, so they are never old. */
const lessons = new Set(SUPPORT_SCHOOL.lessons.map((l) => l.id));
const questions = new Set(SUPPORT_SCHOOL.cards.map((c) => c.id));
const jobs = new Set(BENCH_JOBS.map((j) => j.id));
let kinds = BENCH_FAMILIES.length;
for (const c of CAREERS) {
  const got = c.id === 'support' ? null : await loadPack(c.id);
  if (!got) continue;
  for (const l of got.school.lessons) lessons.add(l.id);
  for (const q of got.school.cards) questions.add(q.id);
  for (const j of jobsOf(got.pack)) jobs.add(j.id);
  kinds += got.pack.families.length;
}
export const counts: Counts = { lessons: lessons.size, questions: questions.size, jobs: jobs.size, kinds };
