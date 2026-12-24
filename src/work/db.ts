import { makeRng } from '../game/engine/rng';
import type { Cell, Db } from './sql';

/** Two databases to ask questions to. They look the same on every phone. */
export type DbId = 'suki' | 'baon';

export interface TableInfo {
  name: string;
  about: string;
  cols: [name: string, about: string][];
}
export interface DbInfo {
  id: DbId;
  name: string;
  tables: TableInfo[];
}

export const DBS: Record<DbId, DbInfo> = {
  suki: {
    id: 'suki',
    name: 'Suki Stores',
    tables: [
      { name: 'stores', about: 'The twelve supermarkets', cols: [['id', 'number of the store'], ['name', 'name of the store'], ['city', 'where it is'], ['region', 'Luzon, Visayas or Mindanao'], ['opened', 'day of the opening'], ['size_sqm', 'size in square meters']] },
      { name: 'products', about: 'What is on the shelves', cols: [['id', 'number of the product'], ['name', 'what it is'], ['category', 'Drinks, Snacks, Rice ...'], ['price', 'what the customer pays'], ['cost', 'what Suki pays']] },
      { name: 'customers', about: 'People with a Suki card', cols: [['id', 'number of the card'], ['name', 'name'], ['city', 'may be empty'], ['joined', 'since when'], ['points', 'points on the card']] },
      { name: 'sales', about: 'One line for every product on a receipt', cols: [['id', 'number of the line'], ['day', 'like 2026-03-15'], ['store_id', 'belongs to stores.id'], ['product_id', 'belongs to products.id'], ['customer_id', 'belongs to customers.id, empty without a card'], ['qty', 'how many'], ['amount', 'pesos for this line']] },
      { name: 'targets', about: 'What every store should sell in a month', cols: [['store_id', 'belongs to stores.id'], ['month', 'like 2026-03'], ['target', 'pesos']] },
    ],
  },
  baon: {
    id: 'baon',
    name: 'Baon, test server',
    tables: [
      { name: 'users', about: 'Everybody with an account', cols: [['id', 'number'], ['name', 'name'], ['email', 'address'], ['city', 'city'], ['created', 'day of the sign-up'], ['active', '1 yes, 0 no']] },
      { name: 'lunches', about: 'The menu', cols: [['id', 'number'], ['name', 'what is in the box'], ['price', 'pesos'], ['stock', 'how many are left'], ['active', '1 yes, 0 no']] },
      { name: 'orders', about: 'Who ordered what', cols: [['id', 'number'], ['user_id', 'belongs to users.id'], ['lunch_id', 'belongs to lunches.id'], ['qty', 'how many'], ['total', 'pesos'], ['status', 'new, paid, delivered or cancelled'], ['created', 'day']] },
      { name: 'payments', about: 'Money that came in', cols: [['id', 'number'], ['order_id', 'belongs to orders.id'], ['amount', 'pesos'], ['status', 'ok, failed or refunded']] },
    ],
  },
};

const iso = (n: number) => new Date(Date.UTC(2026, 0, 1 + n)).toISOString().slice(0, 10);

function suki(): Db {
  const r = makeRng(20260101);
  const stores: Cell[][] = [
    [1, 'Suki Quiapo', 'Manila', 'Luzon', '2009-05-02', 420],
    [2, 'Suki Cubao', 'Quezon City', 'Luzon', '2011-08-15', 510],
    [3, 'Suki Baguio', 'Baguio', 'Luzon', '2013-03-01', 300],
    [4, 'Suki Legazpi', 'Legazpi', 'Luzon', '2016-11-20', 260],
    [5, 'Suki Colon', 'Cebu City', 'Visayas', '2012-01-14', 480],
    [6, 'Suki Mandaue', 'Mandaue', 'Visayas', '2018-06-30', 350],
    [7, 'Suki Iloilo', 'Iloilo City', 'Visayas', '2015-09-09', 330],
    [8, 'Suki Tacloban', 'Tacloban', 'Visayas', '2019-02-11', 240],
    [9, 'Suki Davao', 'Davao City', 'Mindanao', '2010-10-10', 530],
    [10, 'Suki CDO', 'Cagayan de Oro', 'Mindanao', '2017-04-22', 310],
    [11, 'Suki GenSan', 'General Santos', 'Mindanao', '2020-07-07', 280],
    [12, 'Suki Zamboanga', 'Zamboanga City', 'Mindanao', '2026-05-15', 260],
  ];
  const products: Cell[][] = [
    [1, 'Rice 5 kg', 'Rice', 285, 238],
    [2, 'Rice 25 kg', 'Rice', 1380, 1190],
    [3, 'Canned sardines', 'Canned', 24.5, 18],
    [4, 'Corned beef', 'Canned', 42, 31],
    [5, 'Instant noodles', 'Snacks', 14, 9.5],
    [6, 'Banana chips', 'Snacks', 35, 21],
    [7, 'Pan de sal, 10', 'Bread', 45, 24],
    [8, 'Calamansi juice', 'Drinks', 28, 16],
    [9, 'Bottled water', 'Drinks', 18, 7],
    [10, 'Barako coffee', 'Drinks', 120, 74],
    [11, 'Laundry soap', 'Household', 32, 22],
    [12, 'Dishwashing liquid', 'Household', 65, 43],
    [13, 'Shampoo sachet', 'Care', 8, 5],
    [14, 'Toothpaste', 'Care', 78, 52],
    [15, 'Dried mangoes', 'Snacks', 95, 61],
    [16, 'Halo-halo kit', 'Snacks', 149, 88],
  ];
  const first = ['Ana', 'Ben', 'Carlo', 'Dina', 'Edgar', 'Fatima', 'Gina', 'Hector', 'Isay', 'Jun', 'Karen', 'Lando', 'Mila', 'Noel', 'Olive', 'Paolo', 'Queenie', 'Rico', 'Selma', 'Tomas'];
  const last = ['Abad', 'Bautista', 'Castro', 'Domingo', 'Estrella', 'Flores', 'Garcia', 'Hilario', 'Ignacio', 'Javier'];
  const cities = stores.slice(0, 11).map((s) => s[2] as string);
  const customers: Cell[][] = Array.from({ length: 40 }, (_, i) => [i + 1, `${first[i % 20]} ${last[(i * 7 + Math.floor(i / 20)) % 10]}`, i % 9 === 4 ? null : cities[(i * 5) % 11]!, `202${2 + (i % 4)}-${String(1 + ((i * 5) % 12)).padStart(2, '0')}-${String(1 + ((i * 11) % 28)).padStart(2, '0')}`, (i * 137) % 900]);
  // Bigger stores sell more, Baguio gets weaker from March on, Iloilo was closed for two weeks in April.
  const weight = [9, 10, 6, 4, 9, 6, 6, 4, 10, 5, 4, 0];
  const sales: Cell[][] = [];
  let id = 1000;
  for (let day = 0; day < 181; day++) {
    const month = new Date(Date.UTC(2026, 0, 1 + day)).getUTCMonth();
    const date = new Date(Date.UTC(2026, 0, 1 + day)).getUTCDate();
    const payday = date === 15 || date >= 30;
    for (let k = 0; k < (payday ? 5 : 2); k++) {
      const bag = stores.flatMap((s, i) => {
        let w = weight[i]!;
        if (i === 2 && month >= 2) w = Math.max(1, w - month);
        if (i === 6 && day >= 95 && day < 109) w = 0;
        if (i === 11) w = day >= 134 ? 7 : 0;
        return Array<number>(w).fill(s[0] as number);
      });
      const store = r.pick(bag);
      const p = r.pick(products);
      const small = (p[3] as number) < 60;
      const qty = small ? r.int(1, 12) : (p[3] as number) > 1000 ? 1 : r.int(1, 4);
      sales.push([++id, iso(day), store, p[0]!, r.next() < 0.45 ? r.int(1, 40) : null, qty, Number((qty * (p[3] as number)).toFixed(2))]);
    }
  }
  // One evening somebody uploaded the file twice.
  const twice = sales.filter((s) => s[1] === '2026-05-30').map((s) => [...s]);
  for (const s of twice) sales.push([++id, ...s.slice(1)]);
  // And one cashier leaned on the zero key.
  const odd = sales.find((s) => s[1] === '2026-02-15')!;
  odd[5] = (odd[5] as number) * 100;
  odd[6] = Number(((odd[6] as number) * 100).toFixed(2));
  const targets: Cell[][] = [];
  for (const s of stores) for (let m = 1; m <= 6; m++) if (s[0] !== 12 || m > 4) targets.push([s[0]!, `2026-0${m}`, 800 + weight[(s[0] as number) - 1]! * 90 + (m >= 5 ? 100 : 0) + (s[0] === 12 ? 700 : 0)]);
  return {
    stores: { cols: ['id', 'name', 'city', 'region', 'opened', 'size_sqm'], rows: stores },
    products: { cols: ['id', 'name', 'category', 'price', 'cost'], rows: products },
    customers: { cols: ['id', 'name', 'city', 'joined', 'points'], rows: customers },
    sales: { cols: ['id', 'day', 'store_id', 'product_id', 'customer_id', 'qty', 'amount'], rows: sales },
    targets: { cols: ['store_id', 'month', 'target'], rows: targets },
  };
}

function baon(): Db {
  const r = makeRng(77);
  const lunches: Cell[][] = [
    [1, 'Chicken adobo', 95, 40, 1],
    [2, 'Tapsilog', 89, 25, 1],
    [3, 'Pinakbet', 75, 18, 1],
    [4, 'Sinigang', 99, 0, 1],
    [5, 'Lumpia box', 69, -3, 1],
    [6, 'Kare-kare', 129, 12, 1],
    [7, 'Test lunch DO NOT ORDER', 1, 999, 1],
    [8, 'Pancit', 79, 30, 0],
  ];
  const names = ['Alma Cruz', 'Ben Uy', 'Cora Diaz', 'Dan Lim', 'Ella Ramos', 'Fred Tan', 'Gigi Soriano', 'Hans Mercado', 'Ina Flores', 'Joey Santos', 'Kim Velasco', 'Leo Aquino'];
  const users: Cell[][] = names.map((n, i) => [i + 1, n, `${n.split(' ')[0]!.toLowerCase()}@mail.example`, ['Manila', 'Cebu', 'Davao'][i % 3]!, `2026-0${1 + (i % 6)}-${String(3 + i * 2).padStart(2, '0')}`, i === 7 ? 0 : 1]);
  // Somebody could sign up twice with the same address. That is a bug.
  users.push([13, 'Ella Ramos', 'ella@mail.example', 'Manila', '2026-06-20', 1]);
  users.push([14, 'Nobody', null, 'Cebu', '2026-06-21', 1]);
  const orders: Cell[][] = [];
  const payments: Cell[][] = [];
  let pay = 500;
  for (let i = 1; i <= 48; i++) {
    const l = lunches[r.pick([0, 0, 1, 1, 2, 3, 4, 5])]!;
    const qty = r.int(1, 5);
    const status = i % 11 === 0 ? 'cancelled' : i % 13 === 0 ? 'new' : i > 40 ? 'paid' : 'delivered';
    const total = qty * (l[2] as number);
    orders.push([100 + i, r.int(1, 12), l[0]!, qty, total, status, `2026-06-${String(1 + Math.floor((i * 28) / 48)).padStart(2, '0')}`]);
    if (status !== 'new') payments.push([++pay, 100 + i, total, status === 'cancelled' ? 'refunded' : 'ok']);
  }
  // Four planted problems: a wrong total, an order of nobody, a cancelled one that was never refunded, and a double payment.
  orders[9]![4] = (orders[9]![4] as number) - 10;
  orders[20]![1] = 99;
  payments.find((p) => p[1] === 122)![3] = 'ok';
  payments.push([++pay, 130, orders[29]![4]!, 'ok']);
  return {
    users: { cols: ['id', 'name', 'email', 'city', 'created', 'active'], rows: users },
    lunches: { cols: ['id', 'name', 'price', 'stock', 'active'], rows: lunches },
    orders: { cols: ['id', 'user_id', 'lunch_id', 'qty', 'total', 'status', 'created'], rows: orders },
    payments: { cols: ['id', 'order_id', 'amount', 'status'], rows: payments },
  };
}

const made: Partial<Record<DbId, Db>> = {};
export const database = (id: DbId): Db => (made[id] ??= id === 'suki' ? suki() : baon());
