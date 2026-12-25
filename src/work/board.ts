import type { BoardJob, Card, Outcome } from './types';

/** Which card hangs in which column. */
export type Board = Record<string, string>;
export const newBoard = (job: BoardJob): Board => Object.fromEntries(job.cards.map((c) => [c.id, c.col]));
export const inCol = (job: BoardJob, b: Board, col: string): Card[] => job.cards.filter((c) => b[c.id] === col);
export const sizeOf = (list: Card[]) => list.reduce((s, c) => s + (c.size ?? 0), 0);
const worthOf = (list: Card[]) => list.reduce((s, c) => s + (c.worth ?? 0), 0);
const lacks = (list: Card[]) => list.flatMap((c) => (c.needs ?? []).filter((n) => !list.some((x) => x.id === n)).map((n) => [c, n] as const));

/** The most valuable set that fits. Up to fourteen cards, that is no work for a phone. */
export function bestFill(job: BoardJob): Card[] {
  const { limit } = job.fill!;
  let best: Card[] = [];
  let most = -1;
  for (let mask = 0; mask < 1 << job.cards.length; mask++) {
    const list = job.cards.filter((_, i) => mask & (1 << i));
    if (sizeOf(list) > limit || lacks(list).length || job.cards.some((c) => c.must && !list.includes(c))) continue;
    if (worthOf(list) > most) [best, most] = [list, worthOf(list)];
  }
  return best;
}
export const solvedBoard = (job: BoardJob): Board => {
  if (job.is) return { ...newBoard(job), ...job.is };
  const best = bestFill(job);
  const away = job.cols.find((c) => c.id !== job.fill!.into)!.id;
  return Object.fromEntries(job.cards.map((c) => [c.id, best.includes(c) ? job.fill!.into : away]));
};

export function scoreBoard(job: BoardJob, b: Board): Outcome {
  const name = (col: string) => job.cols.find((c) => c.id === col)!.name;
  const good: string[] = [];
  const bad: string[] = [];
  let score = 0;
  if (job.is) {
    const wrong = job.cards.filter((c) => b[c.id] !== job.is![c.id]);
    for (const c of wrong) bad.push(`"${c.text}" belongs to ${name(job.is[c.id]!)}. ${c.why ?? ''}`.trim());
    // Cards that nobody had to move are not worth a prize.
    const moved = job.cards.filter((c) => job.is![c.id] !== c.col).length;
    score = Math.max(0, 1 - wrong.length / Math.max(1, moved));
    good.push(wrong.length ? `${job.cards.length - wrong.length} of ${job.cards.length} cards hang in the right place` : 'Every card hangs where it belongs');
    for (const c of job.cols) if (c.max && inCol(job, b, c.id).length > c.max) (score -= 0.1), bad.push(`${c.name}: more than ${c.max} at the same time.`);
  } else {
    const f = job.fill!;
    const list = inCol(job, b, f.into);
    const best = worthOf(bestFill(job));
    const size = sizeOf(list);
    const share = best ? worthOf(list) / best : 0;
    const unit = (n: number) => `${n.toLocaleString('en-US')} ${n === 1 ? f.unit[0] : f.unit[1]}`;
    score = Math.max(0, 1 - Math.max(0, 1 - share) * 2.2);
    if (share >= 0.999 && size <= f.limit) good.push(`Nothing better fits into ${unit(f.limit)}`);
    else if (size <= f.limit) bad.push(`${worthOf(list)} ${f.worth}, and ${best} would have been possible.`);
    if (size > f.limit) (score = Math.min(score, 0.35)), bad.push(`${unit(size)}, and only ${unit(f.limit)} fit. In the end nothing of it is finished.`);
    for (const c of job.cards) if (c.must && !list.includes(c)) (score -= 0.35), bad.push(`"${c.text}" had to be in there. ${c.why ?? ''}`.trim());
    for (const [c, n] of lacks(list)) (score -= 0.25), bad.push(`"${c.text}" is no use without "${job.cards.find((x) => x.id === n)!.text}".`);
    if (size <= f.limit && !lacks(list).length && list.length) good.push('It fits, and nothing is missing');
  }
  return { score: Math.round(100 * Math.max(0, Math.min(1, score))), good, bad: bad.slice(0, 5) };
}
