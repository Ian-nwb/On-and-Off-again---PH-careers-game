import type { CodeJob } from '../../work/types';

/* The same as pages.ts, but with React, and with folders as addresses for Next.js. */

/* ------------------------------------------------------------ React */

export const propcard: CodeJob = {
  kind: 'code',
  flavor: 'react',
  id: 'web-propcard',
  title: 'One card, three barbers',
  who: 'migs',
  brief: 'New client: Kanto Barbers, three chairs, a lot of gel. The page shows three barbers, and somebody has written the same card three times. Make one component out of it.',
  minutes: 14,
  learn: 'web-re-props',
  files: [
    { name: 'App.jsx', text: "import Barber from './Barber';\n\nexport default function App() {\n  return (\n    <main>\n      <h1>Kanto Barbers</h1>\n      <Barber name=\"Benjo\" years={12} />\n      <Barber name=\"Dodong\" years={3} />\n      <Barber name=\"Tisoy\" years={1} />\n    </main>\n  );\n}\n", lock: true },
    { name: 'Barber.jsx', text: 'export default function Barber() {\n  return (\n    <section className="barber">\n      <h2>Benjo</h2>\n      <p>12 years</p>\n    </section>\n  );\n}\n' },
    { name: 'style.css', text: '.barber {\n  margin-top: 10px;\n  padding: 10px 14px;\n  border-radius: 12px;\n  background: #e8ecfb;\n}\nh2, p { margin: 4px 0 }\n', lock: true },
  ],
  goals: [
    { text: 'Every card shows its own name', test: "$$('.barber h2').map((x) => x.textContent).join() === 'Benjo,Dodong,Tisoy'", hint: 'function Barber({ name, years }) and then <h2>{name}</h2>' },
    { text: 'And its own number of years', test: "/12/.test(text('.barber:nth-of-type(1) p')) && /3 years/.test(text('.barber:nth-of-type(2) p'))", hint: '<p>{years} years</p>' },
    { text: 'With one year it says "1 year", not "1 years"', test: "$$('.barber p')[2].textContent.trim() === '1 year' && $$('.barber p')[1].textContent.trim() === '3 years'", hint: "{years} {years === 1 ? 'year' : 'years'}" },
  ],
  solution: { 'Barber.jsx': "export default function Barber({ name, years }) {\n  return (\n    <section className=\"barber\">\n      <h2>{name}</h2>\n      <p>{years} {years === 1 ? 'year' : 'years'}</p>\n    </section>\n  );\n}\n" },
  after: 'Tisoy is happy. He was afraid that it would say "1 years" for ever. Next week he has two.',
};

export const stepper: CodeJob = {
  kind: 'code',
  flavor: 'react',
  id: 'web-pieces',
  title: 'How many heads?',
  who: 'aya',
  brief: 'Families book together: father, three sons, a grandfather. We need plus and minus, from 1 to 5. At the ends the buttons should be switched off, not just do nothing.',
  minutes: 14,
  learn: 'web-re-state',
  files: [
    { name: 'App.jsx', text: "import { useState } from 'react';\n\nexport default function App() {\n  const people = 1;\n\n  return (\n    <main>\n      <h1>How many of you?</h1>\n      <button id=\"minus\">-</button>\n      <b id=\"n\">{people}</b>\n      <button id=\"plus\">+</button>\n    </main>\n  );\n}\n" },
    { name: 'style.css', text: 'button { width: 48px; height: 48px; font-size: 1.4rem }\n#n { display: inline-block; width: 3rem; text-align: center; font-size: 1.4rem }\n', lock: true },
  ],
  goals: [
    { text: 'Plus makes it one more', test: "(async () => { await tap('#plus'); await tap('#plus'); return text('#n') === '3'; })()", hint: 'const [people, setPeople] = useState(1); and onClick={() => setPeople(people + 1)}' },
    { text: 'Minus makes it one less', test: "(async () => { await tap('#plus'); await tap('#plus'); await tap('#minus'); return text('#n') === '2'; })()", hint: 'onClick={() => setPeople(people - 1)}' },
    { text: 'At 1 the minus button is switched off', test: "(async () => { const off = $('#minus').disabled; await tap('#plus'); return off && !$('#minus').disabled; })()", hint: 'disabled={people === 1}' },
    { text: 'At 5 the plus button is switched off', test: "(async () => { for (let i = 0; i < 6; i++) await tap('#plus'); return text('#n') === '5' && $('#plus').disabled; })()", hint: 'disabled={people === 5}' },
  ],
  solution: { 'App.jsx': "import { useState } from 'react';\n\nexport default function App() {\n  const [people, setPeople] = useState(1);\n\n  return (\n    <main>\n      <h1>How many of you?</h1>\n      <button id=\"minus\" disabled={people === 1} onClick={() => setPeople(people - 1)}>-</button>\n      <b id=\"n\">{people}</b>\n      <button id=\"plus\" disabled={people === 5} onClick={() => setPeople(people + 1)}>+</button>\n    </main>\n  );\n}\n" },
  after: 'Five heads and no more. The sixth one is Tito Boy, and he has no hair anyway.',
};

export const search: CodeJob = {
  kind: 'code',
  flavor: 'react',
  id: 'web-search',
  title: 'Find the right haircut',
  who: 'm:Benjo',
  brief: 'I have 24 haircuts on the page. My customers scroll and scroll, and then they say: "the usual". Can they type something, and then only these are shown?',
  minutes: 16,
  learn: 'web-re-list',
  files: [
    { name: 'App.jsx', text: "import { useState } from 'react';\nimport { cuts } from './cuts';\n\nexport default function App() {\n  const [query, setQuery] = useState('');\n\n  return (\n    <main>\n      <h1>Haircuts</h1>\n      <input aria-label=\"Search\" />\n      <ul>\n\n      </ul>\n    </main>\n  );\n}\n" },
    { name: 'cuts.js', text: "export const cuts = [\n  { id: 1, name: 'Barber cut', price: 150 },\n  { id: 2, name: 'Low fade', price: 220 },\n  { id: 3, name: 'High fade', price: 220 },\n  { id: 4, name: 'Buzz cut', price: 120 },\n  { id: 5, name: 'Beard trim', price: 90 },\n];\n", lock: true },
  ],
  goals: [
    { text: 'All haircuts stand in the list, with their price', test: "$$('li').length === 5 && /Low fade/.test(text('li:nth-child(2)')) && /220/.test(text('li:nth-child(2)'))", hint: '{cuts.map((c) => <li key={c.id}>{c.name}, {c.price}</li>)}' },
    { text: 'If you type "fade", only these two are left', test: "(async () => { await fill('input', 'fade'); return $$('li').length === 2 && $('input').value === 'fade'; })()", hint: 'value={query} onChange={(e) => setQuery(e.target.value)}, and const found = cuts.filter((c) => c.name.includes(query))' },
    { text: 'Capital letters do not matter: "FADE" and "barber" work as well', test: "(async () => { await fill('input', 'FADE'); const a = $$('li').length; await fill('input', 'barber'); return a === 2 && $$('li').length === 1; })()", hint: 'c.name.toLowerCase().includes(query.toLowerCase())' },
    { text: 'If nothing fits, it says "Nothing found"', test: "(async () => { const before = /nothing found/i.test(document.body.innerText); await fill('input', 'mullet'); return !before && /nothing found/i.test(document.body.innerText) && !$$('li').some((x) => /fade|cut|trim/i.test(x.textContent)); })()", hint: '{found.length === 0 && <p>Nothing found</p>}' },
  ],
  solution: { 'App.jsx': "import { useState } from 'react';\nimport { cuts } from './cuts';\n\nexport default function App() {\n  const [query, setQuery] = useState('');\n  const found = cuts.filter((c) => c.name.toLowerCase().includes(query.toLowerCase()));\n\n  return (\n    <main>\n      <h1>Haircuts</h1>\n      <input aria-label=\"Search\" value={query} onChange={(e) => setQuery(e.target.value)} />\n      <ul>\n        {found.map((c) => (\n          <li key={c.id}>{c.name}, {c.price} pesos</li>\n        ))}\n      </ul>\n      {found.length === 0 && <p>Nothing found</p>}\n    </main>\n  );\n}\n" },
  after: 'Somebody has typed "mullet". Nothing found. And that is how it stays.',
};

export const booking: CodeJob = {
  kind: 'code',
  flavor: 'react',
  id: 'web-order',
  title: 'Book a chair',
  who: 'm:Benjo',
  brief: 'They book by SMS now, and I forget half of it. I want a form: name, time, done. And when it is done it should say so, otherwise they book three times.',
  minutes: 18,
  level: 2,
  learn: 'web-re-form',
  files: [
    { name: 'App.jsx', text: "import { useState } from 'react';\n\nexport default function App() {\n  const [bookings, setBookings] = useState([]);\n\n  return (\n    <main>\n      <h1>Book a chair</h1>\n      <form>\n        <input name=\"name\" placeholder=\"Your name\" aria-label=\"Your name\" />\n        <select name=\"time\" aria-label=\"Time\">\n          <option>9:00</option>\n          <option>10:00</option>\n          <option>11:00</option>\n        </select>\n        <button>Book</button>\n      </form>\n      <ul></ul>\n    </main>\n  );\n}\n" },
  ],
  goals: [
    { text: 'Without a name the button is switched off, with a name it works', test: "(async () => { const off = $('button').disabled; await fill('input', 'Ramon'); return off && !$('button').disabled; })()", hint: "Keep the name in state: value={name} onChange={...}, and disabled={!name.trim()}" },
    { text: 'After booking, the list shows: Ramon, 10:00', test: "(async () => { await fill('input', 'Ramon'); await fill('select', '10:00'); await send('form'); return $$('li').length === 1 && /Ramon/.test(text('li')) && /10:00/.test(text('li')); })()", hint: 'onSubmit={(e) => { e.preventDefault(); setBookings([...bookings, { name, time }]); }}, and time needs a state as well.' },
    { text: 'And the field for the name is empty again', test: "(async () => { await fill('input', 'Ramon'); await send('form'); return $('input').value === '' && $$('li').length === 1; })()", hint: "setName(''); at the end." },
    { text: 'Two bookings, two lines', test: "(async () => { await fill('input', 'Ramon'); await send('form'); await fill('input', 'Tess'); await fill('select', '11:00'); await send('form'); return $$('li').length === 2 && /Tess/.test(text('li:last-child')) && /11:00/.test(text('li:last-child')); })()", hint: 'A new list with the old ones in it: [...bookings, one more]' },
  ],
  solution: { 'App.jsx': "import { useState } from 'react';\n\nexport default function App() {\n  const [bookings, setBookings] = useState([]);\n  const [name, setName] = useState('');\n  const [time, setTime] = useState('9:00');\n\n  function book(e) {\n    e.preventDefault();\n    setBookings([...bookings, { name, time }]);\n    setName('');\n  }\n\n  return (\n    <main>\n      <h1>Book a chair</h1>\n      <form onSubmit={book}>\n        <input name=\"name\" placeholder=\"Your name\" aria-label=\"Your name\" value={name} onChange={(e) => setName(e.target.value)} />\n        <select name=\"time\" aria-label=\"Time\" value={time} onChange={(e) => setTime(e.target.value)}>\n          <option>9:00</option>\n          <option>10:00</option>\n          <option>11:00</option>\n        </select>\n        <button disabled={!name.trim()}>Book</button>\n      </form>\n      <ul>\n        {bookings.map((b, i) => (\n          <li key={i}>{b.name}, {b.time}</li>\n        ))}\n      </ul>\n    </main>\n  );\n}\n" },
  after: 'Nine bookings since this morning, and I did not forget one. I forgot lunch. But that is not your fault.',
};

export const cart: CodeJob = {
  kind: 'code',
  flavor: 'react',
  id: 'web-cart',
  title: 'The number at the top is wrong',
  who: 'aya',
  brief: 'Benjo also sells pomade. You tap "Add" and the button counts, but the bag at the top always says 0. They do not talk to each other. Can you make them talk?',
  minutes: 18,
  level: 2,
  learn: 'web-re-lift',
  files: [
    { name: 'App.jsx', text: "import Bar from './Bar';\nimport Product from './Product';\n\nexport default function App() {\n  return (\n    <main>\n      <Bar count={0} />\n      <Product name=\"Pomade\" price={180} />\n      <Product name=\"Comb\" price={40} />\n    </main>\n  );\n}\n" },
    { name: 'Product.jsx', text: "import { useState } from 'react';\n\nexport default function Product({ name, price }) {\n  const [n, setN] = useState(0);\n  return (\n    <section>\n      <h2>{name}, {price} pesos</h2>\n      <button onClick={() => setN(n + 1)}>Add</button>\n    </section>\n  );\n}\n" },
    { name: 'Bar.jsx', text: "export default function Bar({ count, total }) {\n  return (\n    <header>\n      Bag: <b id=\"count\">{count}</b>, <b id=\"total\">{total ?? 0}</b> pesos\n    </header>\n  );\n}\n", lock: true },
  ],
  goals: [
    { text: 'Every tap on "Add" makes the bag at the top one more', test: "(async () => { await tap($$('button')[0]); await tap($$('button')[1]); await tap($$('button')[1]); return text('#count') === '3'; })()", hint: 'The list belongs into App: const [items, setItems] = useState([]); and onAdd goes down to Product as a function.' },
    { text: 'The bar shows the total: a pomade and a comb are 220 pesos', test: "(async () => { await tap($$('button')[0]); await tap($$('button')[1]); return text('#total') === '220'; })()", hint: 'Do not store the total. Calculate it: items.reduce((s, x) => s + x.price, 0)' },
    { text: 'Product has no state of its own any more', test: "!/useState/.test(code('Product.jsx')) && /useState/.test(code('App.jsx'))", hint: 'function Product({ name, price, onAdd }) and onClick={onAdd}' },
  ],
  solution: {
    'App.jsx': "import { useState } from 'react';\nimport Bar from './Bar';\nimport Product from './Product';\n\nconst shop = [\n  { name: 'Pomade', price: 180 },\n  { name: 'Comb', price: 40 },\n];\n\nexport default function App() {\n  const [items, setItems] = useState([]);\n  const total = items.reduce((s, x) => s + x.price, 0);\n  return (\n    <main>\n      <Bar count={items.length} total={total} />\n      {shop.map((p) => (\n        <Product key={p.name} {...p} onAdd={() => setItems([...items, p])} />\n      ))}\n    </main>\n  );\n}\n",
    'Product.jsx': 'export default function Product({ name, price, onAdd }) {\n  return (\n    <section>\n      <h2>{name}, {price} pesos</h2>\n      <button onClick={onAdd}>Add</button>\n    </section>\n  );\n}\n',
  },
  after: 'They talk! And the bag is right. And Benjo has sold four combs to bald men. I do not ask.',
};

export const clock: CodeJob = {
  kind: 'code',
  flavor: 'react',
  id: 'web-clock',
  title: 'The timer that never stops',
  who: 'migs',
  brief: 'The hot towel stays on for a few seconds, and a timer shows it. If you hide it and show it again, it runs twice as fast. After five times it is a helicopter. You know why.',
  minutes: 16,
  level: 3,
  learn: 'web-re-effect',
  files: [
    { name: 'Timer.jsx', text: "import { useEffect, useState } from 'react';\nimport { start, stop } from './clockwork';\n\nexport default function Timer() {\n  const [seconds, setSeconds] = useState(0);\n\n  useEffect(() => {\n    start(() => setSeconds(seconds + 1));\n  });\n\n  return <p id=\"seconds\">{seconds}</p>;\n}\n" },
    { name: 'App.jsx', text: "import { useState } from 'react';\nimport Timer from './Timer';\n\nexport default function App() {\n  const [on, setOn] = useState(true);\n  return (\n    <main>\n      <button onClick={() => setOn(!on)}>{on ? 'Towel off' : 'Towel on'}</button>\n      {on && <Timer />}\n    </main>\n  );\n}\n", lock: true },
    { name: 'clockwork.js', text: "// start(f) calls f again and again and gives back a number.\n// stop(number) ends it.\nwindow.running = new Set();\n\nexport function start(f) {\n  const id = setInterval(f, 25);\n  window.running.add(id);\n  return id;\n}\nexport function stop(id) {\n  clearInterval(id);\n  window.running.delete(id);\n}\n", lock: true },
  ],
  goals: [
    { text: 'Only one clock is running, no matter how often it is drawn', test: '(async () => { await tick(200); return window.running.size === 1; })()', hint: 'The effect needs an empty list at the end: }, []);' },
    { text: 'And it really counts: after a moment it is more than 3', test: "(async () => { await tick(260); return window.running.size === 1 && Number(text('#seconds')) > 3; })()", hint: 'With the empty list, seconds is always 0 in there. Hand over a function: setSeconds((s) => s + 1)' },
    { text: 'If the towel is taken off, no clock is running any more', test: "(async () => { await tap('button'); await tick(60); return window.running.size === 0; })()", hint: 'const id = start(...); return () => stop(id);' },
  ],
  solution: { 'Timer.jsx': "import { useEffect, useState } from 'react';\nimport { start, stop } from './clockwork';\n\nexport default function Timer() {\n  const [seconds, setSeconds] = useState(0);\n\n  useEffect(() => {\n    const id = start(() => setSeconds((s) => s + 1));\n    return () => stop(id);\n  }, []);\n\n  return <p id=\"seconds\">{seconds}</p>;\n}\n" },
  after: 'Three lines, and three of the most common mistakes in React. Whoever can repair that has understood effects.',
};

/* ----------------------------------------------------------- Next.js */

const TOURS = "export const tours = [\n  { id: 'snake', name: 'Snake Island', price: 1200 },\n  { id: 'lagoon', name: 'Big Lagoon', price: 1500 },\n  { id: 'sunset', name: 'Sunset with squid', price: 900 },\n];\n\nexport async function getTour(id) {\n  return tours.find((t) => t.id === id) ?? null;\n}\n";

export const pages: CodeJob = {
  kind: 'code',
  flavor: 'next',
  id: 'web-pages',
  title: 'Islands with an address',
  who: 'migs',
  brief: 'Third client: Pulo Pulo Tours, boats and islands. The start page is there. We need a page "About us", and a header that stays on all pages. In Next.js that is three little files.',
  minutes: 16,
  learn: 'web-nx-link',
  files: [
    { name: 'app/page.jsx', text: 'export default function Home() {\n  return <h1>Pulo Pulo Tours</h1>;\n}\n' },
    { name: 'app/layout.jsx', text: 'export default function Layout({ children }) {\n  return (\n    <html lang="en">\n      <body>{children}</body>\n    </html>\n  );\n}\n' },
    { name: 'app/about/page.jsx', text: '' },
  ],
  goals: [
    { text: 'The address /about shows a page with the heading "About us"', test: "(async () => { await go('/about'); return text('h1') === 'About us'; })()", hint: 'export default function About() { return <h1>About us</h1>; }' },
    { text: 'On all pages there is a <header> with a Link to / and one to /about', test: "(async () => { const ok = () => !!$('header a[href=\"/\"]') && !!$('header a[href=\"/about\"]'); const a = ok(); await go('/about'); return a && ok() && /from 'next\\/link'/.test(code('app/layout.jsx').replace(/\"/g, \"'\")); })()", hint: "import Link from 'next/link'; and in the layout, above {children}: <header><Link href=\"/\">Home</Link> <Link href=\"/about\">About</Link></header>" },
    { text: 'A tap on the link to /about opens that page', test: "(async () => { await tap('header a[href=\"/about\"]'); await tick(60); return path() === '/about' && text('h1') === 'About us'; })()", hint: 'If both pages are there and you use Link, this works by itself.' },
    { text: 'The title of the start page is "Pulo Pulo Tours"', test: "document.title === 'Pulo Pulo Tours'", hint: "export const metadata = { title: 'Pulo Pulo Tours' }; in app/page.jsx" },
  ],
  solution: {
    'app/page.jsx': "export const metadata = { title: 'Pulo Pulo Tours' };\n\nexport default function Home() {\n  return <h1>Pulo Pulo Tours</h1>;\n}\n",
    'app/layout.jsx': "import Link from 'next/link';\n\nexport default function Layout({ children }) {\n  return (\n    <html lang=\"en\">\n      <body>\n        <header>\n          <Link href=\"/\">Home</Link> <Link href=\"/about\">About</Link>\n        </header>\n        {children}\n      </body>\n    </html>\n  );\n}\n",
    'app/about/page.jsx': 'export default function About() {\n  return <h1>About us</h1>;\n}\n',
  },
  after: 'No router settings, no list of addresses. A folder is an address. That is the whole trick.',
};

export const tour: CodeJob = {
  kind: 'code',
  flavor: 'next',
  id: 'web-tour',
  title: 'One page for every island',
  who: 'enzo',
  brief: 'They have three tours now, next month forty. I have promised that every tour gets its own page. With a price. And that nobody has to write forty pages. Was that okay?',
  minutes: 18,
  level: 2,
  learn: 'web-nx-slug',
  files: [
    { name: 'app/page.jsx', text: "import { tours } from '../tours';\n\nexport default function Home() {\n  return (\n    <main>\n      <h1>Our tours</h1>\n      <ul>\n\n      </ul>\n    </main>\n  );\n}\n" },
    { name: 'app/tours/[id]/page.jsx', text: "import { getTour } from '../../../tours';\n\nexport default async function TourPage({ params }) {\n  return <h1>Tour</h1>;\n}\n" },
    { name: 'tours.js', text: TOURS, lock: true },
  ],
  goals: [
    { text: 'The start page has a link for each tour, for example to /tours/snake', test: "$$('li a').map((a) => a.getAttribute('href')).join() === '/tours/snake,/tours/lagoon,/tours/sunset'", hint: "import Link from 'next/link'; {tours.map((t) => <li key={t.id}><Link href={`/tours/${t.id}`}>{t.name}</Link></li>)}" },
    { text: '/tours/lagoon shows the heading "Big Lagoon"', test: "(async () => { await go('/tours/lagoon'); return text('h1') === 'Big Lagoon'; })()", hint: 'const { id } = await params; const tour = await getTour(id); and then <h1>{tour.name}</h1>' },
    { text: 'And the price: 1500', test: "(async () => { await go('/tours/lagoon'); const a = /1,?500/.test(document.body.innerText); await go('/tours/sunset'); return a && /900/.test(document.body.innerText); })()", hint: '<p>{tour.price} pesos</p>' },
    { text: '/tours/atlantis does not exist: show the 404 page', test: "(async () => { await go('/tours/atlantis'); return /404|not be found/i.test(document.body.innerText) && !$('#crash'); })()", hint: "import { notFound } from 'next/navigation'; if (!tour) notFound();" },
  ],
  solution: {
    'app/page.jsx': "import Link from 'next/link';\nimport { tours } from '../tours';\n\nexport default function Home() {\n  return (\n    <main>\n      <h1>Our tours</h1>\n      <ul>\n        {tours.map((t) => (\n          <li key={t.id}>\n            <Link href={`/tours/${t.id}`}>{t.name}</Link>\n          </li>\n        ))}\n      </ul>\n    </main>\n  );\n}\n",
    'app/tours/[id]/page.jsx': "import { notFound } from 'next/navigation';\nimport { getTour } from '../../../tours';\n\nexport default async function TourPage({ params }) {\n  const { id } = await params;\n  const tour = await getTour(id);\n  if (!tour) notFound();\n  return (\n    <main>\n      <h1>{tour.name}</h1>\n      <p>{tour.price} pesos</p>\n    </main>\n  );\n}\n",
  },
  after: 'So it WAS okay! I have promised something, and it works! Migs, look! Migs?',
};

export const island: CodeJob = {
  kind: 'code',
  flavor: 'next',
  id: 'web-island',
  title: 'The heart that kills the page',
  who: 'aya',
  brief: 'I wanted a little heart on every tour that you can tap. Now the whole page is a red error about "use client". I only wanted a heart.',
  minutes: 14,
  level: 2,
  learn: 'web-nx-server',
  files: [
    { name: 'app/page.jsx', text: "import { useState } from 'react';\nimport { tours } from '../tours';\n\nexport default function Home() {\n  const [liked, setLiked] = useState(false);\n  return (\n    <main>\n      <h1>Our tours</h1>\n      {tours.map((t) => (\n        <section key={t.id}>\n          <h2>{t.name}</h2>\n          <button onClick={() => setLiked(!liked)}>{liked ? 'Liked' : 'Like'}</button>\n        </section>\n      ))}\n    </main>\n  );\n}\n" },
    { name: 'app/Heart.jsx', text: '' },
    { name: 'tours.js', text: TOURS, lock: true },
  ],
  goals: [
    { text: 'The page works again and shows three tours', test: "$$('section h2').length === 3 && !$('#crash')", hint: 'Take useState and the button out of the page. They move into Heart.jsx.' },
    { text: 'Every tour has its own heart: a tap on the first one does not change the second', test: "(async () => { const b = $$('section button'); if (b.length !== 3) return false; await tap(b[0]); return $$('section button')[0].textContent.trim() === 'Liked' && $$('section button')[1].textContent.trim() === 'Like'; })()", hint: "Heart.jsx: 'use client'; import useState, export default function Heart() with the state and the button. In the page: <Heart />" },
    { text: 'The page itself stays on the server: only Heart.jsx has "use client"', test: "!/use client/.test(code('app/page.jsx')) && /^\\s*[\"']use client[\"']/.test(code('app/Heart.jsx'))", hint: 'The line belongs to the very top of Heart.jsx, and only there.' },
  ],
  solution: {
    'app/page.jsx': "import { tours } from '../tours';\nimport Heart from './Heart';\n\nexport default function Home() {\n  return (\n    <main>\n      <h1>Our tours</h1>\n      {tours.map((t) => (\n        <section key={t.id}>\n          <h2>{t.name}</h2>\n          <Heart />\n        </section>\n      ))}\n    </main>\n  );\n}\n",
    'app/Heart.jsx': "'use client';\n\nimport { useState } from 'react';\n\nexport default function Heart() {\n  const [liked, setLiked] = useState(false);\n  return <button onClick={() => setLiked(!liked)}>{liked ? 'Liked' : 'Like'}</button>;\n}\n",
  },
  after: 'Now it is a small island in a big sea. Fitting, for an island website. I have liked all three.',
};

export const action: CodeJob = {
  kind: 'code',
  flavor: 'next',
  id: 'web-booking',
  title: 'Write it into the book',
  who: 'migs',
  brief: 'Bookings for the boats. The form is there, the "database" is a small file. Write the action that saves a booking, checks it, and shows the new list. No fetch, no API. Only a function that runs on the server.',
  minutes: 20,
  level: 3,
  learn: 'web-nx-action',
  files: [
    { name: 'app/page.jsx', text: "import { getBookings } from '../db';\nimport { book } from './actions';\n\nexport default async function Page() {\n  const list = await getBookings();\n  return (\n    <main>\n      <h1>Bookings</h1>\n      <form action={book}>\n        <input name=\"name\" aria-label=\"Name\" />\n        <input name=\"people\" type=\"number\" aria-label=\"People\" />\n        <button>Book</button>\n      </form>\n      <ul>\n        {list.map((b) => (\n          <li key={b.id}>{b.name}, {b.people}</li>\n        ))}\n      </ul>\n    </main>\n  );\n}\n", lock: true },
    { name: 'app/actions.js', text: "'use server';\n\nimport { revalidatePath } from 'next/cache';\nimport { addBooking } from '../db';\n\nexport async function book(data) {\n\n}\n" },
    { name: 'db.js', text: "// This pretends to be the database.\nconst rows = [{ id: 1, name: 'Tess', people: 2 }];\n\nexport async function getBookings() {\n  return [...rows];\n}\nexport async function addBooking({ name, people }) {\n  rows.push({ id: rows.length + 1, name, people });\n}\n", lock: true },
  ],
  goals: [
    { text: 'A new booking is saved and appears in the list', test: "(async () => { await fill('[name=name]', 'Ramon'); await fill('[name=people]', '4'); await send('form'); await tick(120); return $$('li').length === 2 && text('li:last-child') === 'Ramon, 4'; })()", hint: "const name = data.get('name'); const people = Number(data.get('people')); await addBooking({ name, people }); revalidatePath('/');" },
    { text: 'Without a name nothing is saved', test: "(async () => { await fill('[name=name]', '  '); await fill('[name=people]', '4'); await send('form'); await tick(120); const a = $$('li').length; await fill('[name=name]', 'Ramon'); await fill('[name=people]', '4'); await send('form'); await tick(120); return a === 1 && $$('li').length === 2; })()", hint: "const name = String(data.get('name') ?? '').trim(); if (!name) return;" },
    { text: 'Only 1 to 10 people fit on a boat. Everything else is not saved', test: "(async () => { for (const n of ['0', '11', '-2', '2.5']) { await fill('[name=name]', 'Ramon'); await fill('[name=people]', n); await send('form'); await tick(90); } const a = $$('li').length; await fill('[name=name]', 'Ramon'); await fill('[name=people]', '10'); await send('form'); await tick(120); return a === 1 && $$('li').length === 2; })()", hint: 'if (!Number.isInteger(people) || people < 1 || people > 10) return;' },
  ],
  solution: { 'app/actions.js': "'use server';\n\nimport { revalidatePath } from 'next/cache';\nimport { addBooking } from '../db';\n\nexport async function book(data) {\n  const name = String(data.get('name') ?? '').trim();\n  const people = Number(data.get('people'));\n  if (!name) return;\n  if (!Number.isInteger(people) || people < 1 || people > 10) return;\n\n  await addBooking({ name, people });\n  revalidatePath('/');\n}\n" },
  after: 'Two and a half people. You have really thought of two and a half people. Welcome to the club.',
};

/** Part of the Friday: the page that goes live at four. */
export const launch: CodeJob = {
  kind: 'code',
  flavor: 'next',
  id: 'web-launch-2',
  title: 'The last page',
  who: 'migs',
  brief: 'One page is missing: /contact, with a phone number that you can tap. And the start page should lead there.',
  minutes: 12,
  files: [
    { name: 'app/page.jsx', text: "import Link from 'next/link';\n\nexport default function Home() {\n  return (\n    <main>\n      <h1>Pulo Pulo Tours</h1>\n      <p>Four islands, one boat, no hurry.</p>\n    </main>\n  );\n}\n" },
    { name: 'app/contact/page.jsx', text: '' },
  ],
  goals: [
    { text: '/contact shows the heading "Call us"', test: "(async () => { await go('/contact'); return text('h1') === 'Call us'; })()", hint: 'export default function Contact() { return <h1>Call us</h1>; }' },
    { text: 'On it a link that calls +63 917 555 0163', test: "(async () => { await go('/contact'); const a = $('a[href^=\"tel:\"]'); return !!a && a.getAttribute('href').replace(/[^+\\d]/g, '') === '+639175550163'; })()", hint: '<a href="tel:+639175550163">+63 917 555 0163</a>' },
    { text: 'The start page has a Link to /contact, and it works', test: "(async () => { await go('/'); await tap('a[href=\"/contact\"]'); await tick(60); return path() === '/contact' && text('h1') === 'Call us'; })()", hint: '<Link href="/contact">Contact</Link>' },
  ],
  solution: {
    'app/page.jsx': "import Link from 'next/link';\n\nexport default function Home() {\n  return (\n    <main>\n      <h1>Pulo Pulo Tours</h1>\n      <p>Four islands, one boat, no hurry.</p>\n      <Link href=\"/contact\">Contact</Link>\n    </main>\n  );\n}\n",
    'app/contact/page.jsx': 'export default function Contact() {\n  return (\n    <main>\n      <h1>Call us</h1>\n      <a href="tel:+639175550163">+63 917 555 0163</a>\n    </main>\n  );\n}\n',
  },
};
