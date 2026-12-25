import type { Outcome, ShopJob } from './types';

export interface ShopMove {
  price: number;
  make: number;
  /** Bought this morning. */
  buy: string[];
}
export interface ShopDay extends ShopMove {
  wanted: number;
  sold: number;
  left: number;
  /** People who went home without one. */
  away: number;
  income: number;
  costs: number;
  profit: number;
  cash: number;
}

export const costOf = (job: ShopJob, day: number) => job.days[day]!.cost ?? job.cost;
export const wants = (job: ShopJob, day: number, price: number, have: string[]): number => {
  const lift = (job.extras ?? []).filter((e) => have.includes(e.id)).reduce((s, e) => s + e.lift, 0);
  return Math.max(0, Math.round(job.crowd * job.days[day]!.rush * (1 + lift) * Math.max(0, 1 - (job.care * (price - job.usual)) / job.usual)));
};
export const extraCosts = (job: ShopJob, ids: string[]) => (job.extras ?? []).filter((e) => ids.includes(e.id)).reduce((s, e) => s + e.price, 0);
/** What has to be paid before the first customer comes. */
export const upfront = (job: ShopJob, day: number, m: ShopMove) => m.make * costOf(job, day) + job.fixed + extraCosts(job, m.buy);

export function openShop(job: ShopJob, day: number, cash: number, have: string[], m: ShopMove): ShopDay {
  const wanted = wants(job, day, m.price, [...have, ...m.buy]);
  const sold = Math.min(wanted, m.make);
  const costs = upfront(job, day, m);
  const income = sold * m.price;
  return { ...m, wanted, sold, left: m.make - sold, away: wanted - sold, income, costs, profit: income - costs, cash: cash + income - costs };
}

const list = (from: number, to: number, step: number) => Array.from({ length: Math.floor((to - from) / step + 1e-6) + 1 }, (_, i) => Math.round((from + i * step) * 100) / 100);
/** The best day for somebody who knows everything in advance. */
function bestDay(job: ShopJob, day: number, cash: number, have: string[], buy: string[]): ShopDay | null {
  let best: ShopDay | null = null;
  for (const price of list(...job.price))
    for (const make of list(0, job.make[0], job.make[1])) {
      const m = { price, make, buy };
      if (upfront(job, day, m) > cash + 1e-6) break;
      const d = openShop(job, day, cash, have, m);
      if (!best || d.profit > best.profit) best = d;
    }
  return best;
}
/** Extras pay off the longer you have them, so the only question is which ones, and when there is money for them. */
export function bestShop(job: ShopJob): ShopDay[] {
  const ids = (job.extras ?? []).map((e) => e.id);
  let top: ShopDay[] = [];
  for (let mask = 0; mask < 1 << ids.length; mask++) {
    const want = ids.filter((_, i) => mask & (1 << i));
    let cash = job.cash;
    const have: string[] = [];
    const days: ShopDay[] = [];
    for (let i = 0; i < job.days.length; i++) {
      const buy = want.filter((x) => !have.includes(x));
      const d = (buy.length ? bestDay(job, i, cash, have, buy) : null) ?? bestDay(job, i, cash, have, []);
      if (!d) break;
      have.push(...d.buy);
      cash = d.cash;
      days.push(d);
    }
    if (days.length === job.days.length && total(days) > total(top)) top = days;
  }
  return top;
}
const total = (days: ShopDay[]) => (days.length ? days.reduce((s, d) => s + d.profit, 0) : -Infinity);

export function scoreShop(job: ShopJob, days: ShopDay[]): Outcome {
  const best = total(bestShop(job));
  const mine = days.length ? total(days) : -Infinity;
  const peso = (n: number) => `${Math.round(n).toLocaleString('en-US')} pesos`;
  const broke = days.length < job.days.length;
  // Nobody can know the weather of tomorrow, so 85 percent of the possible is perfect.
  const share = Number.isFinite(mine) ? mine / best : 0;
  const score = broke ? Math.min(20, Math.max(0, Math.round(share * 100))) : Math.round(100 * Math.max(0, Math.min(1, (share - 0.1) / 0.75)));
  const left = days.reduce((s, d) => s + d.left, 0);
  const made = days.reduce((s, d) => s + d.make, 0);
  const away = days.reduce((s, d) => s + d.away, 0);
  const sold = days.reduce((s, d) => s + d.sold, 0);
  const good = [...(mine > 0 ? [`${peso(mine)} earned after all costs`] : []), ...(made && left / made < 0.08 ? ['Hardly anything was thrown away'] : []), ...(days.every((d) => d.price > costOf(job, 0)) && days.length ? ['Never sold below cost'] : [])];
  const bad = [
    ...(broke ? ['The box was empty before the end. Rent and ingredients come first'] : []),
    ...(!broke && share < 0.85 ? [`${peso(best)} would have been possible with the same people`] : []),
    ...(made && left / made > 0.2 ? [`${left} ${job.goods[1]} left over, that is ${peso(left * job.cost)} in the bin`] : []),
    ...(sold && away / (sold + away) > 0.25 ? [`${away} people wanted one and went home without it`] : []),
    ...(days.some((d) => d.price < costOf(job, 0)) ? ['Some days the price was below the cost. Every customer cost you money'] : []),
  ];
  return { score, good, bad };
}
