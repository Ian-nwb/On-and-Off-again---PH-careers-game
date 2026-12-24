import type { CareerRank } from '../careers/types';
import type { Progress } from './progress';

/** Weeks, points and promotions in every career apart from tech support, which counts for itself. */
export const pointsIn = (p: Progress, career: string): number => Object.entries(p.work).reduce((s, [id, w]) => s + (id.startsWith(`${career}:`) && !id.includes(':daily:') ? w.points : 0), 0);
export const rankIn = (list: CareerRank[], points: number): CareerRank => list.findLast((r) => points >= r.at) ?? list[0]!;
export const nextRankIn = (list: CareerRank[], points: number): CareerRank | null => list.find((r) => r.at > points) ?? null;

/** The week you are in: the first one whose Friday is still ahead of you. */
export function weekIn(p: Progress, career: string): number {
  let week = 1;
  while (p.work[`${career}:${week}:4`] && (week > 1 || p.signed[career])) week++;
  return week;
}
/** The trial week is over, and somebody is waiting with a pen. */
export const offerDue = (p: Progress, career: string) => !!p.work[`${career}:1:4`] && !p.signed[career];
export function openDay(p: Progress, career: string, week: number, day: number): boolean {
  if (p.work[`${career}:${week}:${day}`]) return true;
  if (day > 0) return !!p.work[`${career}:${week}:${day - 1}`];
  return week === 1 || (!!p.work[`${career}:${week - 1}:4`] && !!p.signed[career]);
}
