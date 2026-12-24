import { type ReactNode, useRef, useState } from 'react';
import { sound } from '../../audio/sound';
import { haptic } from '../../game/store';
import type { AppId } from '../../work/types';

/** Five small apps that really work, apart from the things that somebody broke on purpose. */
type Has = (bug: string) => boolean;
const peso = (n: number) => `\u20b1${n.toLocaleString('en-US')}`;
const tick = () => {
  sound.key();
  haptic(6);
};

function Phone({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="phone-app" aria-label={`Baon: ${title}`}>
      <header>
        <b>baon</b>
        <span>{title}</span>
      </header>
      <div className="phone-body">{children}</div>
    </section>
  );
}

function SignUp({ has }: { has: Has }) {
  const [f, setF] = useState({ name: '', mail: '', pass: '', again: '', age: '', terms: false });
  const [error, setError] = useState('');
  const [done, setDone] = useState(false);
  const put = (k: keyof typeof f, v: string | boolean) => setF({ ...f, [k]: v });
  const go = () => {
    tick();
    const age = Number(f.age);
    const wrong = !(has('name') ? f.name : f.name.trim())
      ? 'Please tell us your name.'
      : !(has('mail') ? /^[^\s@]+@[^\s@]+$/ : /^[^\s@]+@[^\s@]+\.[^\s@]+$/).test(f.mail)
        ? 'That is not an email address.'
        : f.pass.length < (has('short') ? 7 : 8)
          ? 'The password needs 8 characters.'
          : f.pass !== f.again && !has('same')
            ? 'The passwords are not the same.'
            : !f.age || !Number.isFinite(age) || (has('eighteen') ? age <= 18 : age < (has('age') ? 17 : 18))
              ? 'You have to be 18 or older.'
              : !f.terms && !has('terms')
                ? 'Please accept the terms.'
                : '';
    setError(wrong);
    if (!wrong) setDone(true);
  };
  if (done)
    return (
      <Phone title="Sign up">
        <p className="big">Welcome, {has('welcome') ? f.mail : f.name}!</p>
        <button type="button" className="app-key" onClick={() => (tick(), setDone(false), setF({ name: '', mail: '', pass: '', again: '', age: '', terms: false }))}>
          Back to the form
        </button>
      </Phone>
    );
  const field = (k: 'name' | 'mail' | 'pass' | 'again' | 'age', label: string, more: object = {}) => (
    <label>
      {label}
      <input value={f[k]} onChange={(e) => put(k, e.target.value)} autoCapitalize="none" autoCorrect="off" autoComplete="off" spellCheck={false} {...more} />
    </label>
  );
  return (
    <Phone title="Sign up">
      {field('name', 'Name')}
      {field('mail', 'Email', { inputMode: 'email' })}
      {field('pass', 'Password')}
      {field('again', 'Password again')}
      {field('age', 'Age', { inputMode: 'numeric' })}
      <label className="tick">
        <input type="checkbox" checked={f.terms} onChange={(e) => put('terms', e.target.checked)} /> I accept the terms
      </label>
      {error && <p className="app-error">{error}</p>}
      <button type="button" className="app-key" onClick={go}>
        Sign up
      </button>
    </Phone>
  );
}

const MENU = [
  { id: 'adobo', name: 'Chicken adobo', price: 95 },
  { id: 'tapsi', name: 'Tapsilog', price: 89 },
  { id: 'kare', name: 'Kare-kare', price: 129 },
];
function Cart({ has }: { has: Has }) {
  const none = { adobo: 0, tapsi: 0, kare: 0 } as Record<string, number>;
  const [n, setN] = useState(none);
  const [peak, setPeak] = useState(none);
  const [code, setCode] = useState('');
  const [used, setUsed] = useState(0);
  const [note, setNote] = useState('');
  const change = (id: string, d: number) => {
    tick();
    const v = n[id]! + d;
    if (v > (has('eleven') ? 11 : 10) || (v < 0 && !has('negative'))) return;
    setNote('');
    setN({ ...n, [id]: v });
    setPeak({ ...peak, [id]: Math.max(peak[id]!, v) });
  };
  const count = Object.values(n).reduce((a, b) => a + b, 0);
  const basis = has('sum') ? peak : n;
  const food = MENU.reduce((s, m) => s + basis[m.id]! * m.price, 0);
  const off = Math.round(food * (1 - 0.9 ** used));
  const delivery = food === 0 ? 0 : food >= 500 && !has('delivery') ? 0 : 39;
  const use = () => {
    tick();
    if (code.trim().toUpperCase() !== 'BAON10') return setNote('We do not know that voucher.');
    if (used && !has('voucher')) return setNote('You have already used it.');
    setUsed(used + 1);
    setNote('10 percent off!');
  };
  const order = () => {
    tick();
    if (count <= 0 && !(has('empty') && count === 0)) return setNote('Your cart is empty.');
    setNote(`Thank you! We are cooking. You paid ${peso(food - off + delivery)}.`);
    setUsed(0);
    setCode('');
    if (!has('stay')) {
      setN(none);
      setPeak(none);
    }
  };
  return (
    <Phone title="Cart">
      {MENU.map((m) => (
        <div key={m.id} className="app-row">
          <span>
            {m.name}
            <small>{peso(m.price)}</small>
          </span>
          <span className="stepper">
            <button type="button" aria-label={`Less ${m.name}`} onClick={() => change(m.id, -1)}>
              -
            </button>
            <b className="mono">{n[m.id]}</b>
            <button type="button" aria-label={`More ${m.name}`} onClick={() => change(m.id, 1)}>
              +
            </button>
          </span>
        </div>
      ))}
      <div className="app-row">
        <input value={code} onChange={(e) => setCode(e.target.value)} placeholder="Voucher" aria-label="Voucher" autoCapitalize="characters" autoCorrect="off" autoComplete="off" spellCheck={false} />
        <button type="button" className="app-key small" onClick={use}>
          Use
        </button>
      </div>
      <dl>
        <div>
          <dt>Food</dt>
          <dd>{peso(food)}</dd>
        </div>
        {used > 0 && (
          <div>
            <dt>Voucher</dt>
            <dd>-{peso(off)}</dd>
          </div>
        )}
        <div>
          <dt>Delivery</dt>
          <dd>{delivery ? peso(delivery) : food ? 'free' : peso(0)}</dd>
        </div>
        <div className="total">
          <dt>Total</dt>
          <dd>{peso(food - off + delivery)}</dd>
        </div>
      </dl>
      {note && <p className="app-note">{note}</p>}
      <button type="button" className="app-key" onClick={order}>
        Order
      </button>
    </Phone>
  );
}

const DAYS = ['Thu 4', 'Fri 5', 'Sat 6', 'Sun 7', 'Mon 8', 'Tue 9', 'Wed 10'];
const at = (i: number) => `${10 + Math.floor(i / 2)}:${i % 2 ? '30' : '00'}`;
function Booking({ has }: { has: Has }) {
  const [day, setDay] = useState<number | null>(null);
  const [time, setTime] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  const all = [...(has('early') ? ['9:30'] : []), ...Array.from({ length: has('late') ? 8 : 9 }, (_, i) => at(i))];
  const full = (t: string) => day !== null && ((t.charCodeAt(0) * 7 + t.charCodeAt(t.length - 2) * 3 + day * 5) % 4 === 0 || t === '12:00');
  const later = (t: string) => {
    const [h, m] = t.split(':').map(Number);
    return m ? `${h! + 1}:00` : `${h}:30`;
  };
  if (done)
    return (
      <Phone title="Pick-up time">
        <p className="big">See you on {DAYS[day!]}</p>
        <p className="app-note">Your lunch is ready at {has('other') ? later(time!) : time}.</p>
        <button type="button" className="app-key" onClick={() => (tick(), setDone(false), setDay(null), setTime(null))}>
          Choose another time
        </button>
      </Phone>
    );
  return (
    <Phone title="Pick-up time">
      <p className="app-note">Today is Thursday, 4 March</p>
      <div className="app-chips">
        {DAYS.map((d, i) => (
          <button key={d} type="button" aria-pressed={day === i} disabled={d.startsWith('Sun') && !has('sunday')} onClick={() => (tick(), setDay(i), setTime(null))}>
            {d}
          </button>
        ))}
      </div>
      {day !== null && (
        <div className="app-chips times">
          {all.map((t) => (
            <button key={t} type="button" aria-pressed={time === t} className={full(t) ? 'full' : ''} disabled={full(t) && !has('full')} onClick={() => (tick(), (!time || !has('stuck')) && setTime(t))}>
              {t}
            </button>
          ))}
        </div>
      )}
      {day !== null && time && (
        <p className="app-note">
          {DAYS[day]}, {time}
        </p>
      )}
      <button type="button" className="app-key" disabled={!time} onClick={() => (tick(), setDone(true))}>
        Confirm
      </button>
    </Phone>
  );
}

function Wallet({ has }: { has: Has }) {
  const [balance, setBalance] = useState(1200);
  const [to, setTo] = useState('');
  const [amount, setAmount] = useState('');
  const [list, setList] = useState<{ id: number; to: string; amount: number }[]>([{ id: 1, to: '09171234567', amount: 150 }]);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const last = useRef(1);
  const send = () => {
    tick();
    if (busy && !has('twice')) return;
    const n = Number(amount.replace(/,/g, ''));
    const digits = to.replace(/\s/g, '');
    const wrong = !(has('digits') ? /^09\d{8,9}$/ : /^09\d{9}$/).test(digits)
      ? 'The number needs 11 digits and starts with 09.'
      : !amount.trim() || !Number.isFinite(n) || (n < 0 && !has('minus')) || (n === 0 && !has('zero')) || (n > 0 && n < 1)
        ? 'Send at least 1 peso.'
        : n > 5000 && !has('limit')
          ? 'No more than 5,000 at once.'
          : n > balance && !has('more')
            ? 'You do not have that much.'
            : '';
    setError(wrong);
    if (wrong) return;
    setBusy(true);
    setTimeout(() => {
      setBalance((b) => b - n);
      const item = { id: ++last.current, to: digits, amount: n };
      setList((l) => (has('list') ? [...l, item] : [item, ...l]));
      setBusy(false);
    }, 650);
  };
  return (
    <Phone title="Wallet">
      <p className="big mono">{peso(balance)}</p>
      <button type="button" className="app-key small" onClick={() => (tick(), setBalance(balance + 3000))}>
        Load {peso(3000)}
      </button>
      <label>
        Number of your friend
        <input value={to} onChange={(e) => setTo(e.target.value)} inputMode="numeric" placeholder="09" autoComplete="off" />
      </label>
      <label>
        Amount
        <input value={amount} onChange={(e) => setAmount(e.target.value)} inputMode="text" placeholder="0" autoComplete="off" />
      </label>
      {error && <p className="app-error">{error}</p>}
      <button type="button" className="app-key" onClick={send}>
        {busy ? 'Sending' : 'Send'}
      </button>
      <ul className="app-list">
        {list.map((x) => (
          <li key={x.id}>
            <span className="mono">{x.to}</span>
            <b className="mono">{peso(-x.amount)}</b>
          </li>
        ))}
      </ul>
    </Phone>
  );
}

const DISHES = [
  { name: 'Chicken adobo', price: 95, meat: true, sold: false },
  { name: 'Pinakbet', price: 75, meat: false, sold: false },
  { name: 'Kare-kare', price: 129, meat: true, sold: false },
  { name: 'Tofu sisig', price: 85, meat: false, sold: true },
  { name: 'Lumpia box', price: 69, meat: true, sold: false },
  { name: 'Party tray pancit', price: 1250, meat: false, sold: false },
  { name: 'Ginataang kalabasa', price: 80, meat: false, sold: false },
];
function Search({ has }: { has: Has }) {
  const [q, setQ] = useState('');
  const [veg, setVeg] = useState(false);
  const [sort, setSort] = useState(false);
  const [cart, setCart] = useState<string[]>([]);
  const wanted = has('case') ? q.trim() : q.trim().toLowerCase();
  let list = DISHES.filter((d) => {
    const name = has('case') ? d.name : d.name.toLowerCase();
    return !wanted || (has('part') ? name === wanted || name.split(' ').includes(wanted) : name.includes(wanted));
  }).filter((d) => !veg || !d.meat || (has('meat') && d.name === 'Lumpia box'));
  if (sort) list = [...list].sort((a, b) => (has('sort') ? (String(a.price) < String(b.price) ? -1 : 1) : a.price - b.price));
  return (
    <Phone title="Search">
      <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="What are you hungry for?" aria-label="Search" autoCapitalize="none" autoCorrect="off" autoComplete="off" spellCheck={false} />
      <div className="app-chips">
        <button type="button" aria-pressed={veg} onClick={() => (tick(), setVeg(!veg))}>
          No meat
        </button>
        <button type="button" aria-pressed={sort} onClick={() => (tick(), setSort(!sort))}>
          Cheapest first
        </button>
      </div>
      <ul className="app-list dishes">
        {list.map((d) => (
          <li key={d.name}>
            <span>
              {d.name}
              <small>
                {peso(d.price)}
                {d.sold ? ', sold out' : ''}
              </small>
            </span>
            <button type="button" className="app-key small" disabled={d.sold && !has('sold')} onClick={() => (tick(), setCart([...cart, d.name]))}>
              Add
            </button>
          </li>
        ))}
      </ul>
      {!list.length && !has('nothing') && <p className="app-note">Nothing fits. Try another word.</p>}
      {cart.length > 0 && <p className="app-note">In the cart: {cart.join(', ')}</p>}
    </Phone>
  );
}

export function AppUnderTest({ app, bugs }: { app: AppId; bugs: string[] }) {
  const has: Has = (b) => bugs.includes(b);
  const App = { signup: SignUp, cart: Cart, booking: Booking, wallet: Wallet, search: Search }[app];
  return <App has={has} />;
}
