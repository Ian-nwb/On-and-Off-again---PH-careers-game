import type { ShopJob } from '../src/work/types';
import { bestShop, openShop } from '../src/work/shop';

/** One day at the stand, with the same rules as in the game. */
const job = {
  kind: 'shop',
  id: 'site',
  title: '',
  who: '',
  brief: '',
  minutes: 1,
  goods: ['turon', 'turon'],
  cost: 9,
  fixed: 220,
  cash: 5000,
  price: [12, 36, 1],
  make: [200, 10],
  crowd: 66,
  usual: 20,
  care: 1.5,
  days: [{ name: 'Friday', news: '', rush: 1.8 }],
} satisfies ShopJob;
const best = bestShop(job)[0]!.profit;
const n = (x: number) => Math.round(Math.abs(x)).toLocaleString('en-US');

export function openStand(after: (sold: number, how: number) => void) {
  const form = document.querySelector<HTMLFormElement>('#stand')!;
  const out = document.querySelector('#said')!;
  const range = { price: form.querySelector<HTMLInputElement>('#r-price')!, make: form.querySelector<HTMLInputElement>('#r-make')! };
  const write = () => {
    form.querySelector('#price')!.textContent = `${range.price.value} pesos`;
    form.querySelector('#make')!.textContent = `${range.make.value} turon`;
  };
  for (const r of Object.values(range)) r.addEventListener('input', write);
  form.addEventListener('click', (e) => {
    const step = (e.target as Element).closest<HTMLElement>('[data-step]')?.dataset.step;
    if (!step) return;
    const [which, way] = step.split(':') as ['price' | 'make', string];
    if (way === '1') range[which].stepUp();
    else range[which].stepDown();
    write();
  });
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const d = openShop(job, 0, job.cash, [], { price: Number(range.price.value), make: Number(range.make.value), buy: [] });
    const how = d.profit / best;
    const line =
      d.make === 0
        ? 'Nothing in the pan, nothing in the box. But a very calm Friday.'
        : d.profit < 0
          ? 'You paid people to eat. That is a party, not a business.'
          : d.away > d.make * 0.12
            ? `${d.away} people went home hungry. It is payday, dear. Make more.`
            : d.left > d.make * 0.15
              ? `${d.left} are left over. Buboy is happy. The box is not.`
              : how < 0.9
                ? 'Good. There was a bit more in it. Look at the price.'
                : 'In 1979 I would have danced on the cart.';
    out.innerHTML = '';
    const b = document.createElement('b');
    b.textContent = `${d.sold} sold, ${n(d.profit)} pesos ${d.profit < 0 ? 'lost' : 'earned'}. `;
    out.append(b, line);
    after(d.sold, how);
  });
  write();
}
