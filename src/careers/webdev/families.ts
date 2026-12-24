import type { Rng } from '../../game/engine/rng';
import { emptyRepo, given, head, history, online, pushed, save } from '../../work/git';
import type { BlankJob, Choice, CodeJob, CountJob, GitJob, HuntJob, InboxJob, WriteJob } from '../../work/types';
import { filipino, some } from '../shared/names';
import type { Family } from '../types';

const SHOPS = ['Lola Ising', 'Kanto Barbers', 'Pulo Pulo Tours', 'Tita Baby Flowers', 'Halo-Halo Bar', 'Mang Tomas Bikes', 'Aling Nena Eatery', 'Isda Fish Market', 'Barangay Gym', 'Kape sa Kanto'];
const THINGS: [one: string, many: string, price: number][] = [['suman', 'Suman', 95], ['haircut', 'Haircuts', 150], ['tour', 'Tours', 1200], ['bouquet', 'Bouquets', 450], ['halo-halo', 'Halo-halo', 85], ['bike', 'Bikes', 7900], ['adobo', 'Adobo', 120], ['tilapia', 'Fresh fish', 180], ['membership', 'Memberships', 900], ['barako', 'Coffee', 75]];
const GOODS = ['Ibos', 'Lihiya', 'Moron', 'Antala', 'Roses', 'Orchids', 'Low fade', 'Buzz cut', 'Snake Island', 'Big Lagoon', 'Leche flan', 'Ube', 'Bangus', 'Tilapia', 'Barako', 'Kapeng gatas', 'Pan de sal', 'Ensaymada'];
const COLOURS: [name: string, hex: string, rgb: string][] = [['orange', '#d95f02', 'rgb(217, 95, 2)'], ['green', '#1b7f4b', 'rgb(27, 127, 75)'], ['blue', '#1c47ba', 'rgb(28, 71, 186)'], ['pink', '#c2185b', 'rgb(194, 24, 91)'], ['brown', '#6b3f1d', 'rgb(107, 63, 29)'], ['purple', '#5a3df0', 'rgb(90, 61, 240)'], ['black', '#1b1e3c', 'rgb(27, 30, 60)'], ['red', '#b3261e', 'rgb(179, 38, 30)']];
const team = (r: Rng) => r.pick(['migs', 'aya', 'enzo'] as const);
const cap = (s: string) => s.replace(/^./, (c) => c.toUpperCase());
const slug = (s: string) => s.toLowerCase().replace(/[^a-z]+/g, '-');
const LINK = '<link rel="stylesheet" href="style.css">\n';
const done = (r: Rng) => r.pick(['Looks good. Next.', 'I have tapped on everything. Nothing fell down.', 'Merged. That was quick.', 'The client has already seen it. She said "oh". A good oh.', 'Clean. I did not even have to scroll.']);

/* ------------------------------------------------------------- HTML */

type Goal = CodeJob['goals'][number];
interface Task {
  title: string;
  brief: string;
  goals: Goal[];
  start: string;
  end: string;
  learn: string;
}
const HTML: ((r: Rng, level: number) => Task)[] = [
  (r, level) => {
    const shop = r.pick(SHOPS);
    const items = some(r, GOODS, 2 + level);
    const kind = r.next() < 0.5 ? 'ul' : 'ol';
    return {
      title: `${shop}: a list`,
      brief: `${shop} has sent ${items.length} things in one line. ${kind === 'ol' ? 'It is a top list, so the order matters.' : 'The order does not matter.'}`,
      start: `<p>${items.join(', ')}</p>\n`,
      end: `<h2>${kind === 'ol' ? 'Our top' : 'What we have'}</h2>\n<${kind}>\n${items.map((x) => `  <li>${x}</li>`).join('\n')}\n</${kind}>\n`,
      learn: 'web-text',
      goals: [
        { text: `A heading (h2) that says "${kind === 'ol' ? 'Our top' : 'What we have'}"`, test: `text('h2') === ${JSON.stringify(kind === 'ol' ? 'Our top' : 'What we have')}`, hint: '<h2> ... </h2>' },
        { text: `Below it ${kind === 'ol' ? 'a list with numbers' : 'a list with points'}, with these ${items.length} things: ${items.join(', ')}`, test: `$$('${kind} > li').map((x) => x.textContent.trim()).join('|') === ${JSON.stringify(items.join('|'))}`, hint: `<${kind}>, and in it one <li> for each thing.` },
        { text: 'The old line is gone', test: `!$$('p').some((p) => p.textContent.includes(${JSON.stringify(items.slice(0, 2).join(', '))})) && !!$('${kind} > li')`, hint: 'Delete the paragraph.' },
      ],
    };
  },
  (r, level) => {
    const shop = r.pick(SHOPS);
    const items = some(r, GOODS, 1 + level).map((x) => [x, String(r.int(4, 60) * 5)] as const);
    return {
      title: `${shop}: prices`,
      brief: `The prices of ${shop}, as a proper table. Two columns, a heading for each.`,
      start: `<!-- ${items.map((x) => x.join(' ')).join(', ')} -->\n`,
      end: `<table>\n  <tr><th>What</th><th>Pesos</th></tr>\n${items.map(([a, b]) => `  <tr><td>${a}</td><td>${b}</td></tr>`).join('\n')}\n</table>\n`,
      learn: 'web-tables',
      goals: [
        { text: 'A table with the headings What and Pesos', test: "$$('table th').map((x) => x.textContent.trim()).join('|') === 'What|Pesos'", hint: '<table><tr><th>What</th><th>Pesos</th></tr></table>' },
        { text: `One row for each: ${items.map((x) => x.join(' ')).join(', ')}`, test: `$$('table tr').filter((x) => x.querySelector('td')).map((x) => [...x.querySelectorAll('td')].map((d) => d.textContent.trim()).join('|')).join(';') === ${JSON.stringify(items.map((x) => x.join('|')).join(';'))}`, hint: '<tr><td>name</td><td>price</td></tr>' },
      ],
    };
  },
  (r, level) => {
    const all: [label: string, id: string, type: string][] = [['Your name', 'name', 'text'], ['Mobile', 'mobile', 'tel'], ['Mail', 'mail', 'email'], ['Day', 'day', 'date'], ['How many', 'count', 'number']];
    const fields = some(r, all, 1 + level);
    return {
      title: `A form with ${fields.length} fields`,
      brief: `${r.pick(SHOPS)} wants to be contacted. With labels, and with the right keyboard on the phone, please.`,
      start: '<form>\n\n  <button>Send</button>\n</form>\n',
      end: `<form>\n${fields.map(([l, id, t]) => `  <label for="${id}">${l}</label>\n  <input id="${id}" name="${id}" type="${t}" required>`).join('\n')}\n  <button>Send</button>\n</form>\n`,
      learn: 'web-forms',
      goals: [
        ...fields.map(([l, , t]): Goal => ({ text: `A field "${l}"${t === 'text' ? '' : ` for ${{ tel: 'a phone number', email: 'a mail address', date: 'a date', number: 'a number' }[t]}`}, connected with its label`, test: `(() => { const l = $$('label').find((x) => x.textContent.trim() === ${JSON.stringify(l)}); return !!l && l.control?.type === '${t}'; })()`, hint: `<label for="x">${l}</label> <input id="x"${t === 'text' ? '' : ` type="${t}"`}>` })),
        { text: 'All of them are required and have a name', test: `$$('form input').length === ${fields.length} && $$('form input').every((i) => i.required && i.name)`, hint: 'name="..." and required for each input.' },
      ],
    };
  },
  (r, level) => {
    const shop = r.pick(SHOPS);
    const links = some(r, ['Menu', 'Prices', 'Contact', 'About', 'Gallery', 'News'], 1 + level);
    const year = r.int(1961, 2024);
    return {
      title: `${shop}: header and footer`,
      brief: `The frame for ${shop}: a menu at the top, the year at the bottom. Use the boxes that have a name.`,
      start: `<main>\n  <h1>${shop}</h1>\n</main>\n`,
      end: `<header>\n  <nav>\n${links.map((x) => `    <a href="/${x.toLowerCase()}">${x}</a>`).join('\n')}\n  </nav>\n</header>\n<main>\n  <h1>${shop}</h1>\n</main>\n<footer>Since ${year}</footer>\n`,
      learn: 'web-boxes',
      goals: [
        { text: `Above the main part: a header, in it a nav with links to ${links.map((x) => `/${x.toLowerCase()}`).join(' and ')}`, test: `$$('header nav a').map((a) => a.getAttribute('href')).join('|') === ${JSON.stringify(links.map((x) => `/${x.toLowerCase()}`).join('|'))} && !!($('header').compareDocumentPosition($('main')) & 4)`, hint: `<header><nav><a href="/${links[0]!.toLowerCase()}">${links[0]}</a> ...</nav></header>` },
        { text: `The links say: ${links.join(', ')}`, test: `$$('header nav a').map((a) => a.textContent.trim()).join('|') === ${JSON.stringify(links.join('|'))}`, hint: 'What people read stands between the tags.' },
        { text: `Below the main part a footer that says: Since ${year}`, test: `text('footer') === 'Since ${year}' && !!($('main').compareDocumentPosition($('footer')) & 4)`, hint: `<footer>Since ${year}</footer>` },
      ],
    };
  },
];
const html = (r: Rng, level: 1 | 2 | 3): CodeJob => {
  const t = r.pick(HTML)(r, level);
  return { kind: 'code', id: 'web-f', title: t.title.slice(0, 48), who: team(r), brief: t.brief, minutes: 6 + level * 2, learn: t.learn, files: [{ name: 'index.html', text: t.start }], goals: t.goals, solution: { 'index.html': t.end }, after: done(r) };
};

/* -------------------------------------------------------------- CSS */

const CSS: ((r: Rng, level: number) => Task & { html: string })[] = [
  (r, level) => {
    const [name, hex, rgb] = r.pick(COLOURS);
    const [y, x, round] = [r.int(4, 8) * 2, r.int(7, 14) * 2, r.int(2, 12) * 2];
    const goals: Goal[] = [
      { text: `The background of .button is ${name}: ${hex}`, test: `css('.button', 'backgroundColor') === '${rgb}'`, hint: `background: ${hex};` },
      { text: 'The text is white', test: "css('.button', 'color') === 'rgb(255, 255, 255)'", hint: 'color: white;' },
      { text: `Padding: ${y}px above and below, ${x}px left and right`, test: `css('.button', 'paddingTop') === '${y}px' && css('.button', 'paddingBottom') === '${y}px' && css('.button', 'paddingLeft') === '${x}px' && css('.button', 'paddingRight') === '${x}px'`, hint: `padding: ${y}px ${x}px;` },
    ];
    if (level > 1) goals.push({ text: `Round corners with ${round}px, and no border`, test: `css('.button', 'borderTopLeftRadius') === '${round}px' && css('.button', 'borderTopWidth') === '0px'`, hint: `border-radius: ${round}px; border: 0;` });
    return {
      title: `A ${name} button`,
      brief: 'A new button for the kit. Everything stands in my design, you only have to write it down.',
      html: `<button class="button">${r.pick(['Order', 'Book now', 'Call us', 'Send'])}</button>\n`,
      start: '.button {\n\n}\n',
      end: `.button {\n  padding: ${y}px ${x}px;\n  border: 0;\n  border-radius: ${round}px;\n  background: ${hex};\n  color: white;\n}\n`,
      learn: 'web-rule',
      goals,
    };
  },
  (r, level) => {
    const gap = r.int(3, 12) * 2;
    const [just, words, test] = r.pick([
      ['space-between', 'the first one at the very left, the last one at the very right', "Math.abs(k[0].left - box.left) < 1.5 && Math.abs(k.at(-1).right - box.right) < 1.5"],
      ['center', 'together in the middle', 'Math.abs((k[0].left - box.left) - (box.right - k.at(-1).right)) < 2 && k[0].left - box.left > 2'],
      ['flex-end', 'together on the right', 'Math.abs(k.at(-1).right - box.right) < 1.5 && k[0].left - box.left > 2'],
    ] as [string, string, string][]);
    const names = some(r, ['Home', 'Menu', 'Call', 'Map', 'Us'], 3);
    const goals: Goal[] = [
      { text: 'The three stand next to each other', test: "(() => { const k = $$('.row > *').map((x) => x.getBoundingClientRect()); return css('.row', 'display') === 'flex' && k[2].left > k[1].left && k[1].left > k[0].left && Math.abs(k[2].left - k[0].left) > 20; })()", hint: 'display: flex;' },
      { text: `They stand ${words}`, test: `(() => { const box = $('.row').getBoundingClientRect(); const k = $$('.row > *').map((x) => x.getBoundingClientRect()); return css('.row', 'display') === 'flex' && ${test}; })()`, hint: `justify-content: ${just};` },
    ];
    if (level > 1) goals.push({ text: `There are always at least ${gap}px between them`, test: `css('.row', 'columnGap') === '${gap}px'`, hint: `gap: ${gap}px;` });
    if (level > 2) goals.push({ text: 'Seen from above, all of them stand in the middle', test: "css('.row', 'alignItems') === 'center'", hint: 'align-items: center;' });
    return {
      title: `Three in a row, ${just === 'center' ? 'centered' : just === 'flex-end' ? 'on the right' : 'spread out'}`,
      brief: 'They stand below each other, like in a queue at the city hall. Next to each other, please.',
      html: `<div class="row">\n${names.map((n, i) => `  <div${i === 1 ? ' style="font-size: 1.6rem"' : ''}>${n}</div>`).join('\n')}\n</div>\n`,
      start: '.row {\n\n}\n',
      end: `.row {\n  display: flex;\n  justify-content: ${just};\n  align-items: center;\n  gap: ${gap}px;\n}\n`,
      learn: 'web-flex',
      goals,
    };
  },
  (r, level) => {
    const n = r.int(2, 4);
    const gap = r.int(2, 10) * 2;
    const items = some(r, GOODS, n * 2);
    const wide = level > 1;
    const goals: Goal[] = [
      { text: `${n} columns, all of them equally wide`, test: `(() => { const w = css('.grid', 'gridTemplateColumns').split(' ').map(parseFloat); return css('.grid', 'display') === 'grid' && w.length === ${n} && Math.max(...w) - Math.min(...w) < 1; })()`, hint: `display: grid; grid-template-columns: repeat(${n}, minmax(0, 1fr));` },
      { text: `${gap}px between the cards`, test: `css('.grid', 'rowGap') === '${gap}px' && css('.grid', 'columnGap') === '${gap}px'`, hint: `gap: ${gap}px;` },
    ];
    if (wide) goals.push({ text: 'The first card takes the whole first row', test: "Math.abs(box('.card').width - box('.grid').width) < 1.5 && css('.grid', 'display') === 'grid'", hint: '.card:first-child { grid-column: 1 / -1; }' });
    return {
      title: `A grid with ${n} columns`,
      brief: `${items.length} cards, and all of them below each other. My finger hurts from scrolling.`,
      html: `<div class="grid">\n${items.map((x) => `  <div class="card">${x}</div>`).join('\n')}\n</div>\n`,
      start: '.grid {\n\n}\n\n.card {\n  background: #ffe9cc;\n}\n',
      end: `.grid {\n  display: grid;\n  grid-template-columns: repeat(${n}, minmax(0, 1fr));\n  gap: ${gap}px;\n}\n${wide ? '\n.card:first-child {\n  grid-column: 1 / -1;\n}\n' : ''}\n.card {\n  background: #ffe9cc;\n}\n`,
      learn: 'web-grid',
      goals,
    };
  },
  (r, level) => {
    const [name, hex, rgb] = r.pick(COLOURS);
    const size = r.pick([1.25, 1.5, 1.75, 2]);
    const pad = r.int(5, 12) * 2;
    const line = r.pick([2, 3, 4]);
    const goals: Goal[] = [
      { text: `The heading is ${size}rem big and ${name} (${hex})`, test: `Math.abs(parseFloat(css('.card h3', 'fontSize')) - ${size} * 16) < 0.6 && css('.card h3', 'color') === '${rgb}'`, hint: `.card h3 { font-size: ${size}rem; color: ${hex}; }` },
      { text: `The card has ${pad}px of air inside`, test: `['Top', 'Right', 'Bottom', 'Left'].every((s) => css('.card', 'padding' + s) === '${pad}px')`, hint: `.card { padding: ${pad}px; }` },
    ];
    if (level > 1) goals.push({ text: `A frame: ${line}px, solid, ${name}`, test: `css('.card', 'borderTopWidth') === '${line}px' && css('.card', 'borderTopStyle') === 'solid' && css('.card', 'borderTopColor') === '${rgb}'`, hint: `border: ${line}px solid ${hex};` });
    if (level > 2) goals.push({ text: 'Everything in the card is centered', test: "css('.card', 'textAlign') === 'center'", hint: 'text-align: center;' });
    const [thing, , price] = r.pick(THINGS);
    return {
      title: `The card for ${thing}`.slice(0, 48),
      brief: 'One card, and then we use it forty times. So please make this one right.',
      html: `<div class="card">\n  <h3>${cap(thing)}</h3>\n  <p>${price} pesos</p>\n</div>\n`,
      start: '.card {\n\n}\n\n.card h3 {\n\n}\n',
      end: `.card {\n  padding: ${pad}px;\n  border: ${line}px solid ${hex};\n  text-align: center;\n}\n\n.card h3 {\n  font-size: ${size}rem;\n  color: ${hex};\n}\n`,
      learn: 'web-box',
      goals,
    };
  },
];
const css = (r: Rng, level: 1 | 2 | 3): CodeJob => {
  const t = r.pick(CSS)(r, level);
  return { kind: 'code', id: 'web-f', title: t.title, who: r.pick(['aya', 'aya', 'migs'] as const), brief: t.brief, minutes: 6 + level * 2, learn: t.learn, files: [{ name: 'style.css', text: t.start }, { name: 'index.html', text: `${LINK}${t.html}`, lock: true }], goals: t.goals, solution: { 'style.css': t.end }, after: done(r) };
};

/* ------------------------------------------------------- JavaScript */

interface Fn {
  name: string;
  args: string;
  what: string;
  cases: [args: string, result: string, note?: string][];
  body: string;
  hint: string;
  learn: string;
}
const FNS: ((r: Rng) => Fn)[] = [
  (r) => {
    const limit = r.int(5, 40) * 5;
    const a = Array.from({ length: 4 }, () => r.int(1, 60) * 5);
    a[0] = limit;
    const ok = a.filter((x) => x <= limit);
    return { name: 'cheap', args: 'prices', what: `gives back only the prices up to ${limit}, ${limit} included`, cases: [[`[${a.join(', ')}]`, `[${ok.join(', ')}]`], [`[${limit}, ${limit + 1}]`, `[${limit}]`, `exactly ${limit} is still in, ${limit + 1} is out`], ['[]', '[]', 'an empty list stays empty']], body: `return prices.filter((p) => p <= ${limit});`, hint: `filter, with p <= ${limit}`, learn: 'web-js-list' };
  },
  (r) => {
    const n = () => r.int(2, 30) * 5;
    const [a, b, c] = [n(), n(), n()];
    const [x, y, z] = [r.int(1, 5), r.int(1, 5), r.int(1, 5)];
    return { name: 'total', args: 'cart', what: 'adds up a cart: price times count for each item', cases: [[`[{ price: ${a}, count: ${x} }]`, String(a * x)], [`[{ price: ${b}, count: ${y} }, { price: ${c}, count: ${z} }]`, String(b * y + c * z)], ['[]', '0', 'an empty cart costs 0']], body: 'return cart.reduce((s, i) => s + i.price * i.count, 0);', hint: 'reduce, beginning with 0: (s, i) => s + i.price * i.count', learn: 'web-js-list' };
  },
  (r) => {
    const names = some(r, GOODS, 3);
    const word = r.pick(['pesos', 'PHP', 'each']);
    const p = [r.int(2, 50) * 5, r.int(2, 50) * 5];
    return { name: 'label', args: 'item', what: `makes a text out of an item, for example "${names[0]}: ${p[0]} ${word}"`, cases: [[`{ name: '${names[0]}', price: ${p[0]} }`, `'${names[0]}: ${p[0]} ${word}'`], [`{ name: '${names[1]}', price: ${p[1]} }`, `'${names[1]}: ${p[1]} ${word}'`], [`{ name: '${names[2]}', price: 0 }`, `'${names[2]}: free'`, 'if the price is 0, it says "free"']], body: `if (item.price === 0) return \`\${item.name}: free\`;\n  return \`\${item.name}: \${item.price} ${word}\`;`, hint: 'A text with backticks and ${...}. Check for the 0 first.', learn: 'web-js-value' };
  },
  (r) => {
    const from = r.int(6, 10);
    const to = r.int(16, 21);
    return { name: 'isOpen', args: 'hour', what: `says if the shop is open: from ${from}, until ${to}. At ${to} it is closed`, cases: [[String(r.int(from + 1, to - 1)), 'true'], [String(from - 1), 'false', `at ${from - 1} it is not open yet`], [String(from), 'true', `at ${from} sharp it is open`], [String(to), 'false', `at ${to} sharp it is closed`]], body: `return hour >= ${from} && hour < ${to};`, hint: `>= ${from} on one side, < ${to} on the other, and && between them`, learn: 'web-js-if' };
  },
  (r) => {
    const s = some(r, GOODS, 4);
    return { name: 'names', args: 'items', what: 'gives back the names of all items that are in stock, sorted by alphabet', cases: [[`[{ name: '${s[0]}', stock: ${r.int(1, 9)} }, { name: '${s[1]}', stock: 0 }]`, `['${s[0]}']`], [`[{ name: '${s[2]}', stock: ${r.int(1, 9)} }, { name: '${s[3]}', stock: ${r.int(1, 9)} }]`, `[${[s[2]!, s[3]!].sort().map((x) => `'${x}'`).join(', ')}]`, 'sorted by alphabet'], [`[{ name: '${s[0]}', stock: 0 }]`, '[]', 'nothing in stock, nothing in the list']], body: 'return items\n    .filter((x) => x.stock > 0)\n    .map((x) => x.name)\n    .sort();', hint: 'filter, then map, then sort()', learn: 'web-js-list' };
  },
  (r) => {
    const at = r.pick([10, 12, 20, 24]);
    const off = r.pick([5, 10, 15, 20]);
    const p = r.int(2, 20) * 10;
    return { name: 'price', args: 'pieces, each', what: `calculates the price. From ${at} pieces on it is ${off} percent less`, cases: [[`2, ${p}`, String(2 * p)], [`${at}, ${p}`, String(Math.round(at * p * (100 - off)) / 100), `${at} pieces already get the discount`], [`${at - 1}, ${p}`, String((at - 1) * p), `${at - 1} pieces do not get it yet`]], body: `const full = pieces * each;\n  return pieces >= ${at} ? full * (100 - ${off}) / 100 : full;`, hint: `pieces >= ${at} ? ... : ...`, learn: 'web-js-if' };
  },
  (r) => {
    const w = some(r, ['suman', 'boat', 'island', 'haircut', 'rice', 'coconut', 'lagoon', 'flower'], 5);
    return { name: 'countWords', args: 'text', what: 'counts the words in a text. Several spaces in a row do not count as words', cases: [[`'${w.slice(0, 3).join(' ')}'`, '3'], [`'  ${w[3]}   ${w[4]} '`, '2', 'spaces at the ends and in the middle do not matter'], ["''", '0', 'an empty text has 0 words']], body: "return text.split(' ').filter((w) => w !== '').length;", hint: "split(' ') and then filter out the empty ones", learn: 'web-js-list' };
  },
  (r) => {
    const v = Array.from({ length: 4 }, () => r.int(1, 5));
    while (v.reduce((a, b) => a + b, 0) % 4) v[r.int(0, 3)] = r.int(1, 5);
    return { name: 'average', args: 'stars', what: 'gives back the average of the stars. Without any stars it is 0', cases: [[`[${v.join(', ')}]`, String(v.reduce((a, b) => a + b, 0) / 4)], ['[5]', '5'], ['[]', '0', 'without stars 0, and not NaN']], body: 'if (stars.length === 0) return 0;\n  return stars.reduce((a, b) => a + b, 0) / stars.length;', hint: 'First the empty list: return 0. Then sum divided by length.', learn: 'web-js-fn' };
  },
];
const js = (r: Rng, level: 1 | 2 | 3): CodeJob => {
  const fns = r.shuffle(FNS).slice(0, level === 1 ? 1 : 2).map((f) => f(r));
  const goals = fns.flatMap((f) => f.cases.map(([a, out, noteText], i): Goal => ({ text: `${i === 0 ? `${f.name} ${f.what}: ` : noteText ? `${cap(noteText)}: ` : ''}${f.name}(${a}) gives ${out}`, test: `JSON.stringify(${f.name}(${a})) === JSON.stringify(${out})`, hint: f.hint })));
  const wrap = (body: string, f: Fn) => `function ${f.name}(${f.args}) {\n  ${body}\n}\n`;
  return {
    kind: 'code',
    id: 'web-f',
    title: fns.map((f) => f.name).join(' and '),
    who: r.pick(['migs', 'migs', 'enzo'] as const),
    brief: r.pick(['Small functions, please. They have to work with empty lists as well, because empty lists come on Mondays.', 'I need this in three places, so please write it once, and properly.', 'Do not only try the nice case. The nice case never calls at night.']),
    minutes: 7 + level * 3,
    learn: fns[0]!.learn,
    files: [
      { name: 'app.js', text: fns.map((f) => wrap('', f)).join('\n') },
      { name: 'index.html', text: `<h2>Your functions</h2>\n<ul id="out"></ul>\n<script src="app.js"></script>\n<script>\nfor (const line of [${fns.flatMap((f) => f.cases.map(([a]) => JSON.stringify(`${f.name}(${a})`))).join(', ')}]) {\n  const li = document.createElement('li');\n  let out;\n  try { out = JSON.stringify(eval(line)) ?? 'nothing yet'; } catch (e) { out = e.message; }\n  li.textContent = line + ' = ' + out;\n  document.querySelector('#out').append(li);\n}\n</script>\n`, lock: true },
    ],
    goals,
    solution: { 'app.js': fns.map((f) => wrap(f.body, f)).join('\n') },
    after: done(r),
  };
};

/* ------------------------------------------------------------ React */

type Comp = Pick<CodeJob, 'title' | 'brief' | 'goals' | 'learn'> & { start: string; end: string; data?: string };
const COMPS: ((r: Rng, level: number) => Comp)[] = [
  (r, level) => {
    const [from, step, steps] = [r.int(0, 6), level > 1 ? r.int(1, 3) : 1, r.int(3, 7)];
    const taps = steps + 2;
    const max = from + steps * step;
    const what = r.pick(['pieces', 'people', 'flowers', 'nights']);
    return {
      title: `A counter for ${what}`,
      brief: `Plus and minus for the number of ${what}. From ${from} to ${max}${step > 1 ? `, always in steps of ${step}` : ''}.`,
      learn: 'web-re-state',
      start: `import { useState } from 'react';\n\nexport default function App() {\n  return (\n    <main>\n      <button id="minus">-</button>\n      <b id="n">${from}</b> ${what}\n      <button id="plus">+</button>\n    </main>\n  );\n}\n`,
      end: `import { useState } from 'react';\n\nexport default function App() {\n  const [n, setN] = useState(${from});\n  return (\n    <main>\n      <button id="minus" disabled={n <= ${from}} onClick={() => setN(n - ${step})}>-</button>\n      <b id="n">{n}</b> ${what}\n      <button id="plus" disabled={n >= ${max}} onClick={() => setN(n + ${step})}>+</button>\n    </main>\n  );\n}\n`,
      goals: [
        { text: `Plus makes it ${step} more`, test: `(async () => { await tap('#plus'); return text('#n') === '${from + step}'; })()`, hint: `const [n, setN] = useState(${from}); and onClick={() => setN(n + ${step})}` },
        { text: `Minus makes it ${step} less, but never below ${from}`, test: `(async () => { await tap('#plus'); await tap('#plus'); await tap('#minus'); const a = text('#n'); await tap('#minus'); await tap('#minus'); await tap('#minus'); return a === '${from + step}' && text('#n') === '${from}'; })()`, hint: `disabled={n <= ${from}} on the minus button` },
        { text: `More than ${max} is not possible`, test: `(async () => { for (let i = 0; i < ${taps}; i++) await tap('#plus'); return text('#n') === '${max}'; })()`, hint: `disabled={n >= ${max}} on the plus button` },
      ],
    };
  },
  (r, level) => {
    const items = some(r, GOODS, 4).map((name, i) => ({ id: i + 1, name, price: r.int(4, 60) * 5, stock: i === 1 ? 0 : r.int(1, 20) }));
    const inStock = items.filter((x) => x.stock > 0);
    const goals: Goal[] = [
      { text: 'One li for each item, with name and price', test: `$$('li').length ${level > 1 ? '>= 3' : '=== 4'} && ${JSON.stringify([items[0], items[3]])}.every((x) => $$('li').some((l) => l.textContent.includes(x.name) && l.textContent.includes(x.price)))`, hint: '{items.map((x) => <li key={x.id}>{x.name}, {x.price}</li>)}' },
    ];
    if (level > 1) goals.push({ text: 'What has stock 0 is not shown', test: `$$('li').length === ${inStock.length} && !$$('li').some((l) => l.textContent.includes(${JSON.stringify(items[1]!.name)}))`, hint: 'items.filter((x) => x.stock > 0).map(...)' });
    goals.push({ text: `Above it stands how many there are: "${level > 1 ? inStock.length : 4} items"`, test: `text('h2') === '${level > 1 ? inStock.length : 4} items'`, hint: `<h2>{${level > 1 ? 'shown' : 'items'}.length} items</h2>` });
    return {
      title: 'A list out of data',
      brief: `The data of ${r.pick(SHOPS)} is in items.js. Show it. ${level > 1 ? 'But only what we really have.' : 'All of it.'}`,
      learn: 'web-re-list',
      data: `export const items = [\n${items.map((x) => `  { id: ${x.id}, name: '${x.name}', price: ${x.price}, stock: ${x.stock} },`).join('\n')}\n];\n`,
      start: "import { items } from './items';\n\nexport default function App() {\n  return (\n    <main>\n      <h2>Items</h2>\n      <ul>\n\n      </ul>\n    </main>\n  );\n}\n",
      end: `import { items } from './items';\n\nexport default function App() {\n  const shown = items${level > 1 ? '.filter((x) => x.stock > 0)' : ''};\n  return (\n    <main>\n      <h2>{shown.length} items</h2>\n      <ul>\n        {shown.map((x) => (\n          <li key={x.id}>{x.name}, {x.price} pesos</li>\n        ))}\n      </ul>\n    </main>\n  );\n}\n`,
      goals,
    };
  },
  (r) => {
    const [show, hide] = r.pick([['Show the address', 'Hide the address'], ['Open the menu', 'Close the menu'], ['More', 'Less']] as [string, string][]);
    const body = r.pick(['12 Mabini Street, Quezon', 'Open from 6 to 17', 'We deliver on Sundays', 'Cash and e-wallet']);
    return {
      title: `"${show}"`,
      brief: 'One button. A tap shows something, the next tap hides it. And the button should say what it is going to do.',
      learn: 'web-re-list',
      start: `import { useState } from 'react';\n\nexport default function App() {\n  return (\n    <main>\n      <button>${show}</button>\n      <p id="more">${body}</p>\n    </main>\n  );\n}\n`,
      end: `import { useState } from 'react';\n\nexport default function App() {\n  const [open, setOpen] = useState(false);\n  return (\n    <main>\n      <button aria-expanded={open} onClick={() => setOpen(!open)}>{open ? '${hide}' : '${show}'}</button>\n      {open && <p id="more">${body}</p>}\n    </main>\n  );\n}\n`,
      goals: [
        { text: 'At the beginning the text is not there', test: "!$('#more') && !!$('button')", hint: 'const [open, setOpen] = useState(false); and {open && <p id="more">...</p>}' },
        { text: 'A tap shows it, another tap hides it again', test: `(async () => { if ($('#more')) return false; await tap('button'); const a = text('#more') === ${JSON.stringify(body)}; await tap('button'); return a && !$('#more'); })()`, hint: 'onClick={() => setOpen(!open)}' },
        { text: `The button says "${hide}" while it is open, otherwise "${show}"`, test: `(async () => { const a = text('button'); await tap('button'); return a === ${JSON.stringify(show)} && text('button') === ${JSON.stringify(hide)}; })()`, hint: `{open ? '${hide}' : '${show}'}` },
      ],
    };
  },
  (r, level) => {
    const max = r.int(2, 6) * 10;
    const long = 'x'.repeat(max + 3);
    const goals: Goal[] = [
      { text: 'What you type appears in #card as well, letter by letter', test: "(async () => { await fill('input', 'Tess'); const a = text('#card') === 'Tess'; await fill('input', 'Tess and Ramon'); return a && text('#card') === 'Tess and Ramon' && $('input').value === 'Tess and Ramon'; })()", hint: "const [text, setText] = useState(''); value={text} onChange={(e) => setText(e.target.value)}, and <p id=\"card\">{text}</p>" },
      { text: `Below it stands how many letters are left: "${max - 4} left" after Tess`, test: `(async () => { const a = text('#left'); await fill('input', 'Tess'); return a === '${max} left' && text('#left') === '${max - 4} left'; })()`, hint: `<p id="left">{${max} - text.length} left</p>` },
    ];
    if (level > 1) goals.push({ text: 'If it is too long, the button is switched off. With one letter it works', test: `(async () => { await fill('input', '${long}'); const a = $('button').disabled; await fill('input', 'x'); return a && !$('button').disabled; })()`, hint: `disabled={text.length > ${max}}` });
    if (level > 2) goals.push({ text: 'And it is switched off as long as the field is empty', test: "(async () => { const a = $('button').disabled; await fill('input', 'x'); return a && !$('button').disabled; })()", hint: `disabled={!text.trim() || text.length > ${max}}` });
    return {
      title: `At most ${max} letters`,
      brief: `A field for ${r.pick(['a greeting card', 'a note to the driver', 'a review', 'a short message'])}. ${max} letters fit on it, not one more.`,
      learn: 'web-re-form',
      start: `import { useState } from 'react';\n\nexport default function App() {\n  return (\n    <main>\n      <input aria-label="Text" />\n      <p id="card"></p>\n      <p id="left">${max} left</p>\n      <button>Send</button>\n    </main>\n  );\n}\n`,
      end: `import { useState } from 'react';\n\nexport default function App() {\n  const [text, setText] = useState('');\n  return (\n    <main>\n      <input aria-label="Text" value={text} onChange={(e) => setText(e.target.value)} />\n      <p id="card">{text}</p>\n      <p id="left">{${max} - text.length} left</p>\n      <button disabled={!text.trim() || text.length > ${max}}>Send</button>\n    </main>\n  );\n}\n`,
      goals,
    };
  },
];
const react = (r: Rng, level: 1 | 2 | 3): CodeJob => {
  const c = r.pick(COMPS)(r, level);
  return { kind: 'code', flavor: 'react', id: 'web-f', title: c.title, who: team(r), brief: c.brief, minutes: 9 + level * 3, level, learn: c.learn, files: [{ name: 'App.jsx', text: c.start }, ...(c.data ? [{ name: 'items.js', text: c.data, lock: true }] : [])], goals: c.goals, solution: { 'App.jsx': c.end }, after: done(r) };
};

/* ---------------------------------------------------- spot the mistake */

type Slip = [bad: string, why: string, good: string];
const SLIPS: Record<string, { file: string; learn: string; fine: string[]; bad: Slip[] }> = {
  html: {
    file: 'HTML',
    learn: 'web-everyone',
    fine: ['<h1>Our tours</h1>', '<p>Open until <strong>5 PM</strong></p>', '<a href="/menu">See the menu</a>', '<label for="day">Day</label>', '<input id="day" type="date" name="day">', '<button type="button">Add one more</button>', '<nav><a href="/">Home</a></nav>', '<img src="leaf.svg" alt="">', '<footer>12 Mabini Street</footer>', '<li>Fresh every morning</li>', '<input type="tel" id="mobile" name="mobile">', '<main id="content">'],
    bad: [
      ['<img src="boat.jpg">', 'The alt text is missing.', ''],
      ['<p>Call <b>Lola</p></b>', 'The tags are closed in the wrong order: first b, then p.', ''],
      ['<a href="menu.html>Menu</a>', 'The closing quote of href is missing. It swallows half of the page.', ''],
      ['<div onclick="buy()">Buy</div>', 'That should be a button. A div cannot be reached with the keyboard.', ''],
      ['<label for="name">Name</label><input id="nam">', 'for says name, the id says nam. They do not find each other.', ''],
      ['<h2>Prices<h2>', 'The slash in the second tag is missing.', ''],
      ['<input type="number" name="mobile">', 'A phone number is no number: the zero at the front disappears. type="tel".', ''],
      ['<a href="/menu">Click here</a>', 'Where does it go? Say it on the link.', ''],
    ],
  },
  css: {
    file: 'CSS',
    learn: 'web-casc',
    fine: ['.card { padding: 16px; }', 'body { line-height: 1.5; }', '.menu { display: grid; gap: 12px; }', 'img { max-width: 100%; }', '@media (min-width: 700px) {', '.price { font-weight: bold; }', 'a:hover { color: orangered; }', 'h1 { font-size: 2rem; }', '.row { justify-content: space-between; }', '* { box-sizing: border-box; }'],
    bad: [
      ['.button { background: orange color: white; }', 'The semicolon between the two is missing. Neither of them works.', ''],
      ['price { color: green; }', 'The dot is missing. There is no element called price.', ''],
      ['.card { padding: 16 px; }', 'No space between number and unit.', ''],
      ['.title { font-color: black; }', 'It is called color. font-color does not exist.', ''],
      ['.menu { display: grid; grid-columns: 1fr 1fr; }', 'It is called grid-template-columns.', ''],
      ['button:focus { outline: none; }', 'People with a keyboard do not see any more where they are.', ''],
      ['.header { postion: sticky; top: 0; }', 'postion. A typo, and CSS does not say a word.', ''],
      ['.text { font-size: 10px; }', 'Nobody can read that. At least 16px for text.', ''],
    ],
  },
  js: {
    file: 'JavaScript',
    learn: 'web-debug',
    fine: ["const list = document.querySelector('#list');", 'const total = items.reduce((s, x) => s + x.price, 0);', "form.addEventListener('submit', send);", 'e.preventDefault();', 'const data = await res.json();', 'if (!res.ok) throw new Error(res.status);', 'const name = field.value.trim();', "li.textContent = item.name;", 'const cheap = items.filter((x) => x.price < 100);', 'return `${name}: ${price} pesos`;', 'let count = 0;', "localStorage.setItem('cart', JSON.stringify(cart));"],
    bad: [
      ["if (status = 'open') show();", 'One equals sign: it sets the status instead of comparing.', ''],
      ["button.addEventListener('click', add());", 'The brackets call add at once. Without them, please.', ''],
      ['for (let i = 0; i <= items.length; i++) {', 'One too many: the last one is undefined. i < items.length.', ''],
      ['const data = res.json();', 'json() gives a promise. await is missing.', ''],
      ['box.innerHTML = comment.text;', 'Text from a stranger as HTML: an open door for XSS. textContent.', ''],
      ["const total = '0' + price;", "'0' is a text, so it glues instead of adding.", ''],
      ['const price = 95; price = 80;', 'A const cannot get another value.', ''],
      ["localStorage.setItem('cart', cart);", 'Without JSON.stringify it saves the famous words "object Object".', ''],
      ['const names = items.map((x) => { x.name });', 'With curly brackets it needs a return. Like this the list is empty inside.', ''],
    ],
  },
  react: {
    file: 'React',
    learn: 'web-re-think',
    fine: ['const [open, setOpen] = useState(false);', '<button onClick={() => setOpen(!open)}>Menu</button>', 'setItems([...items, x]);', '{items.map((x) => <li key={x.id}>{x.name}</li>)}', '<input value={name} onChange={(e) => setName(e.target.value)} />', '{items.length > 0 && <List items={items} />}', 'export default function Card({ name, price }) {', 'return () => clearInterval(id);', '<img src={photo} alt="Suman" />', 'const total = items.reduce((s, x) => s + x.price, 0);'],
    bad: [
      ['<button onClick={add()}>Add</button>', 'add is called while drawing, not on the tap. Without the brackets.', ''],
      ['items.push(x); setItems(items);', 'The same list as before, so React sees no change. [...items, x].', ''],
      ['{items.map((x) => <li>{x.name}</li>)}', 'The key is missing.', ''],
      ['<div class="card">', 'In JSX it is called className.', ''],
      ['count = count + 1;', 'React does not notice that. setCount(count + 1).', ''],
      ['<input value={name} />', 'Without onChange nobody can type anything.', ''],
      ['if (open) { const [n, setN] = useState(0); }', 'A hook in an if. Hooks only stand at the top.', ''],
      ['useEffect(() => { fetch("/api").then(show); });', 'No list at the end: it loads again after every drawing.', ''],
      ['<li key={Math.random()}>{x.name}</li>', 'A new key every time. React builds everything again with every drawing.', ''],
    ],
  },
};
const bug = (r: Rng, level: 1 | 2 | 3): HuntJob => {
  const lang = r.pick(level === 1 ? ['html', 'css', 'js'] : ['html', 'css', 'js', 'react', 'react']);
  const s = SLIPS[lang]!;
  const n = 1 + level;
  const bad = some(r, s.bad, n);
  const fine = some(r, s.fine, 4 + level);
  const all = r.shuffle([...bad.map((b) => ({ line: b[0], why: b[1] })), ...fine.map((line) => ({ line, why: '' }))]);
  return {
    kind: 'hunt',
    id: 'web-f',
    title: `${n} mistakes in ${s.file}`,
    who: r.pick(['migs', 'aya'] as const),
    brief: r.pick(['It does not work, and nobody knows why. Read it line by line, the way a teacher reads.', 'Before this goes live: have a look at it, please. Single lines out of the project, not one file.', 'These lines come from last night. Last night was long.']),
    minutes: 3 + level,
    learn: s.learn,
    ask: `Single lines from a project in ${s.file}. ${n === 2 ? 'Two' : n === 3 ? 'Three' : 'Four'} of them are wrong.`,
    lines: all.map((x) => x.line),
    wrong: all.flatMap((x, at) => (x.why ? [{ at, why: x.why }] : [])),
    after: r.pick(['All of them. You read like a compiler, only friendlier.', 'I had only found one. We do not talk about that.', 'And I have been looking for that since yesterday.']),
  };
};

/* -------------------------------------------------------------- Git */

const git = (r: Rng, level: 1 | 2 | 3): GitJob => {
  const file = r.pick(['index.html', 'menu.html', 'prices.html', 'about.html']);
  const shop = r.pick(SHOPS);
  const old = `<h1>${shop}</h1>\n<p>Welcome</p>`;
  const [thing, , price] = r.pick(THINGS);
  const line = `<p>${cap(thing)}: ${price} pesos</p>`;
  const name = `${r.pick(['add', 'fix', 'new'])}-${slug(thing).replace(/-$/, '')}`;
  const neu = `${old}\n${line}`;
  const has = (t: Record<string, string> | undefined) => !!t && (t[file] ?? '').includes(`${price} pesos`);
  const base = given(emptyRepo(), 'Start page', { [file]: old });
  const kind = level === 1 ? r.pick(['commit', 'branch']) : level === 2 ? r.pick(['branch', 'push', 'undo']) : r.pick(['push', 'undo', 'stash']);
  const common = { kind: 'git' as const, id: 'web-f', who: team(r), minutes: 5 + level * 2, after: r.pick(['Clean history. I could read it to my children.', 'Merged, pushed, tidy. Coffee?', 'I have looked into the log. It tells a story. A short one, with a happy end.']) };
  if (kind === 'commit')
    return {
      ...common,
      title: `Save the price of ${thing}`.slice(0, 48),
      brief: `Somebody has written the price of ${thing} into ${file} and not saved it in Git. Do that. The file notes.txt is private, leave it out.`,
      learn: 'git-first',
      repo: () => save(save(base, file, neu), 'notes.txt', 'buy rice'),
      goals: [
        { text: `Put ${file} into the staging area, and only this file`, hint: `git add ${file}`, done: (x) => (x.index[file] ?? '').includes(`${price} pesos`) && x.index['notes.txt'] === undefined },
        { text: 'Commit it with a message that says something', hint: `git commit -m "Add price of ${thing}"`, done: (x) => has(head(x)?.tree) && head(x)!.msg.trim().length >= 6 && head(x)!.tree['notes.txt'] === undefined },
      ],
      solution: [`git add ${file}`, `git commit -m "Add price of ${thing}"`],
    };
  if (kind === 'branch')
    return {
      ...common,
      title: `A branch called ${name}`,
      brief: `The price of ${thing}, ${price} pesos, belongs into ${file}. But not directly on main, please.`,
      learn: 'git-branch',
      repo: () => base,
      goals: [
        { text: `Make a branch called ${name} and go there`, hint: `git switch -c ${name}`, done: (x) => name in x.heads },
        { text: `Add the line ${line} to ${file} and commit it on this branch`, hint: `Tap the file, change it, save. Then git add ${file} and git commit -m "..."`, done: (x) => has(x.commits[x.heads[name] ?? '']?.tree) || has(x.commits[x.heads.main ?? '']?.tree) },
        { text: 'Bring it into main', hint: `git switch main, then git merge ${name}`, done: (x) => has(x.commits[x.heads.main!]?.tree) },
      ],
      solution: [`git switch -c ${name}`, `edit ${file}\n${neu}`, `git add ${file}`, `git commit -m "Add price of ${thing}"`, 'git switch main', `git merge ${name}`],
    };
  if (kind === 'push') {
    const other = file === 'about.html' ? 'index.html' : 'about.html';
    const start = online(given(emptyRepo(), 'Start page', { [file]: old, [other]: '<h1>Us</h1>' }));
    return {
      ...common,
      title: 'Somebody was faster',
      brief: `The new price of ${thing} is in ${file}. Commit it and bring it to the server. Aya has been working as well this morning.`,
      learn: 'git-team',
      repo: () => pushed(save(start, file, neu), 'main', 'Write something about us', { [other]: '<h1>Us</h1>\n<p>Three people, one coffee machine</p>' }),
      goals: [
        { text: `Commit the change in ${file}`, hint: `git add ${file}, git commit -m "..."`, done: (x) => has(head(x)?.tree) },
        { text: 'Get what Aya has done', hint: 'git pull', done: (x) => /coffee machine/.test(head(x)?.tree[other] ?? '') },
        { text: 'Bring everything to the server', hint: 'git push', done: (x) => x.origin?.main === x.heads.main && has(head(x)?.tree) },
      ],
      solution: [`git add ${file}`, `git commit -m "Add price of ${thing}"`, 'git pull', 'git push'],
    };
  }
  if (kind === 'undo') {
    const oops = r.pick(['Make everything blink', 'Try comic font', 'Remove the menu', 'Turn page upside down']);
    const repo = () => online(given(given(base, oops, { 'extra.css': '* { rotate: 180deg }' }, 'Enzo'), 'Add opening hours', { 'hours.html': '<p>6 to 17</p>' }));
    const id = history(repo(), repo().heads.main).find((c) => c.msg === oops)!.id;
    return {
      ...common,
      title: `Take back "${oops}"`.slice(0, 48),
      brief: `Enzo has committed something: "${oops}". It is on the server already. Take back only that, with a new commit, and push it.`,
      learn: 'git-undo',
      repo,
      goals: [
        { text: 'Look for the number of this commit', hint: 'git log --oneline', done: (_, typed) => typed.some((t) => /^git log/.test(t)) },
        { text: 'Take it back with a new commit', hint: 'git revert and the number', done: (x) => head(x)?.msg === `Revert "${oops}"` && head(x)!.tree['hours.html'] !== undefined },
        { text: 'Push it', hint: 'git push', done: (x) => x.origin?.main === x.heads.main && head(x)?.msg === `Revert "${oops}"` },
      ],
      solution: ['git log --oneline', `git revert ${id}`, 'git push'],
    };
  }
  return {
    ...common,
    title: 'In the middle of something',
    brief: `You are on ${name}, half finished. And on main the price of ${thing} is missing in ${file}: ${price} pesos. Now. Quickly.`,
    learn: 'git-undo',
    repo: () => {
      const on = online(base);
      return save({ ...on, branch: name, heads: { ...on.heads, [name]: on.heads.main! } }, file, `<header>half finis\n${old}`);
    },
    goals: [
      { text: 'Put your half finished work away', hint: 'git stash', done: (_, typed) => typed.some((t) => /^git stash(\s+push.*)?$/.test(t.trim())) },
      { text: `On main: add ${line} to ${file} and commit it`, hint: 'git switch main, change the file, git add, git commit', done: (x) => has(x.commits[x.heads.main!]?.tree) },
      { text: `Back to ${name}, and get your work out again`, hint: `git switch ${name}, git stash pop`, done: (x) => x.branch === name && x.stash.length === 0 && (x.work[file] ?? '').startsWith('<header>') },
    ],
    solution: ['git stash', 'git switch main', `edit ${file}\n${neu}`, `git add ${file}`, `git commit -m "Add price of ${thing}"`, `git switch ${name}`, 'git stash pop'],
  };
};

/* ---------------------------------------------------------- tickets */

type Mail = Omit<InboxJob['mails'][number], 'from'>;
const TICKETS: Mail[] = [
  { subject: 'Phone number', body: 'We have a new mobile number: 0917 555 0188. Please change it on the page.', act: 'Small change', why: 'One line. Included.' },
  { subject: 'Button', body: 'The order button does nothing since this morning. Yesterday it worked.', act: 'Bug', why: 'It worked, now it does not.' },
  { subject: 'Online payment', body: 'Can customers also pay by e-wallet on the page?', act: 'New offer', why: 'That is a new part, with contracts, tests and money.' },
  { subject: 'It is strange', body: 'Something is strange on the page. Please look at it.', act: 'Ask back', why: 'What, where, since when, on which device?' },
  { subject: 'Holiday', body: 'We are closed from 24 to 26 December. Can you put that at the top?', act: 'Small change', why: 'One sentence, and it is gone again after Christmas.' },
  { subject: 'Mails', body: 'The messages from the contact form do not reach us. The last one came on Monday.', act: 'Bug', why: 'It was part of the contract, and it is broken. Maybe customers are waiting.' },
  { subject: 'App', body: 'My nephew says that we need an app as well. For both phones. Can you do that?', act: 'New offer', why: 'That is a project of its own. Perhaps they do not even need it.' },
  { subject: 'Photo', body: 'Attached is a nicer photo of our shop. Please replace the old one.', act: 'Small change', why: 'Swap a picture, check the size, done.' },
  { subject: 'Better', body: 'Could it be a bit better?', act: 'Ask back', why: 'Everything could. What exactly?' },
  { subject: 'On my phone', body: 'On my phone the menu covers the text, and I cannot close it.', act: 'Bug', why: 'It has to work on phones. That was agreed.' },
  { subject: 'English and Filipino', body: 'We would like to have the whole page in two languages.', act: 'New offer', why: 'All texts twice, a switch, new addresses. That has to be calculated.' },
  { subject: 'The other thing', body: 'Please do it like we talked about last time.', act: 'Ask back', why: 'Nobody here was there "last time". Write down what was said.' },
  { subject: 'Typo', body: 'On the page "About us" it says "we our a family". Can you correct that?', act: 'Small change', why: 'Two letters. And quickly, before the cousins see it.' },
  { subject: 'White page', body: 'If I tap on "Prices", the page becomes white.', act: 'Bug', why: 'A white page is always a bug.' },
  { subject: 'Members', body: 'Can customers have an account, with points for each order?', act: 'New offer', why: 'Login, database, data protection. A big and nice project.' },
  { subject: 'Colour', body: 'The green is not the right green.', act: 'Ask back', why: 'Which green is the right one? Do they have a number, or something printed?' },
];
const tickets = (r: Rng, level: 1 | 2 | 3): InboxJob => ({
  kind: 'inbox',
  id: 'web-f',
  title: `${4 + level} mails from clients`,
  who: 'enzo',
  brief: r.pick(['Everything is urgent, of course. Tell me what it really is.', 'If I sort them, everything lands under "Sure, no problem". You do it.', 'Bug, small change, new offer, or: what do you mean? You know the game.']),
  minutes: 4 + level,
  learn: 'web-guess',
  rules: ['Bug: something that was agreed does not work', 'Small change: texts and pictures, a few minutes', 'New offer: was never agreed on', 'Ask back: nobody can understand it'],
  acts: ['Bug', 'Small change', 'New offer', 'Ask back'],
  mails: some(r, TICKETS, 4 + level).map((m) => ({ ...m, from: r.pick(SHOPS), fatal: m.act === 'Bug' ? ['New offer'] : undefined })),
  after: r.pick(['And now I only have to answer them. In your words, please. Mine cost us money.', 'Two offers in there! I would have done both for free.', 'So much more relaxed than my way.']),
});

/* ----------------------------------------------------- status codes */

const REQUESTS: Mail[] = [
  { subject: 'GET /menu', body: 'Everybody may see it. It is there.', act: '200', why: 'Here you are.' },
  { subject: 'POST /orders', body: 'Logged in, all fields fine. The order has been saved.', act: '201', why: 'Something new was created.' },
  { subject: 'DELETE /orders/12', body: 'It was her own order. It is gone now. There is nothing to send back.', act: '204', why: 'Done, nothing to say.', also: ['200'] },
  { subject: 'POST /orders, half empty', body: 'Logged in. The number of pieces is missing.', act: '400', why: 'The request is not complete.' },
  { subject: 'GET /orders', body: 'No token. You have to be logged in for that.', act: '401', why: 'Who are you?' },
  { subject: 'GET /orders/7', body: 'The token ran out yesterday.', act: '401', why: 'Too old is like none. Please log in again.' },
  { subject: 'GET /admin/salaries', body: 'Logged in, but as a normal customer.', act: '403', why: 'I know you. And no.' },
  { subject: 'GET /tours/999', body: 'There are only 12 tours.', act: '404', why: 'It does not exist.' },
  { subject: 'POST /users', body: 'This mail address already has an account.', act: '409', why: 'It collides with something that is already there.', also: ['400'] },
  { subject: 'GET /reports', body: 'Everything is fine with the request. The program runs into null and falls over.', act: '500', why: 'The fault of the server.' },
  { subject: 'GET /old-menu', body: 'The menu has moved to /menu for good.', act: '301', why: 'Moved permanently. Please remember the new address.' },
  { subject: 'POST /login', body: 'The twentieth try within one minute.', act: '429', why: 'Too many requests. Have a glass of water.' },
];
const status = (r: Rng, level: 1 | 2 | 3): InboxJob => {
  const pool = REQUESTS.filter((x) => level > 1 || !['301', '429', '204', '409'].includes(x.act));
  const mails = some(r, pool, Math.min(pool.length, 4 + level));
  const acts = [...new Set(mails.flatMap((m) => [m.act, ...(m.also ?? [])]).concat(['200', '404', '400']))].sort();
  return {
    kind: 'inbox',
    id: 'web-f',
    title: `${mails.length} requests, ${mails.length} numbers`,
    who: 'migs',
    brief: r.pick(['You are the server. Answer with a number.', 'If you know these by heart, you find mistakes twice as fast.', 'Two hundred, four hundred, five hundred. Who is to blame?']),
    minutes: 3 + level,
    learn: 'web-http',
    rules: ['2: fine', '3: somewhere else', '4: the fault of the one who asks', '5: the fault of the server'],
    acts,
    mails: mails.map((m) => ({ ...m, from: r.pick(['A browser', 'The app', 'A phone in Cebu', 'A robot', 'Somebody curious']) })),
    after: r.pick(['Correct. The browser says thank you. With a 200.', 'You are a very decent server.', 'And nobody got a 418. That one means "I am a teapot". Really.']),
  };
};

/* ------------------------------------------------------ calculating */

const numbers = (r: Rng, level: 1 | 2 | 3): CountJob => {
  const page = r.pick([360, 390, 412]);
  const pad = r.int(4, 12) * 2;
  const cols = r.pick([2, 3]);
  let gap = r.int(3, 10) * 2;
  while ((page - 2 * pad - (cols - 1) * gap) % cols) gap += 2;
  const col = (page - 2 * pad - (cols - 1) * gap) / cols;
  const [w, p, b] = [r.int(8, 30) * 10, r.int(4, 14) * 2, r.int(1, 4)];
  const rem = r.pick([0.75, 1.25, 1.5, 1.75, 2.25, 2.5, 3]);
  const asks: CountJob['asks'] = [
    { q: `${rem}rem, if 1rem is 16 pixels?`, is: rem * 16, unit: 'px', hint: `${rem} times 16.`, why: `${rem} x 16 = ${rem * 16}` },
    { q: `A box without border-box: width ${w}, padding ${p}, border ${b}, on all sides. How wide is it really?`, is: w + 2 * p + 2 * b, unit: 'px', hint: 'Padding and border come on top, left and right.', why: `${w} + 2 x ${p} + 2 x ${b} = ${w + 2 * p + 2 * b}` },
    { q: `The page is ${page} wide, padding ${pad} on both sides, ${cols} equal columns with a gap of ${gap}. How wide is one column?`, is: col, unit: 'px', hint: `First take off the padding and ${cols === 2 ? 'the gap' : 'the two gaps'}, then divide by ${cols}.`, why: `(${page} - ${2 * pad} - ${(cols - 1) * gap}) / ${cols} = ${col}` },
  ];
  if (level > 1) {
    const [big, small] = r.pick([[4000, 800], [3000, 600], [2400, 800], [6000, 1200]] as [number, number][]);
    asks.push({ q: `A photo is ${big} pixels wide and is shown with ${small}. How many times too many pixels does it have, in width and height together?`, is: (big / small) ** 2, unit: 'times', hint: `${big} / ${small}, and that times itself.`, why: `${big / small} times too wide and ${big / small} times too high: ${(big / small) ** 2}` });
  }
  if (level > 2) {
    const [kb, mbit] = r.pick([[1500, 4], [2500, 8], [3000, 8], [1000, 2]] as [number, number][]);
    asks.push({ q: `The page weighs ${kb.toLocaleString('en-US')} kilobytes. The phone gets ${mbit} megabits per second, that is ${mbit * 125} kilobytes. How many seconds does it take at least?`, is: kb / (mbit * 125), off: 0.05, unit: 's', hint: `${kb} divided by ${mbit * 125}.`, why: `${kb} / ${mbit * 125} = ${kb / (mbit * 125)} seconds. In the best case` });
  }
  return {
    kind: 'count',
    id: 'web-f',
    title: `Pixels for a ${page} pixel phone`,
    who: r.pick(['aya', 'aya', 'migs'] as const),
    brief: r.pick(['My design does not fit, says the browser. Calculate it, and tell me who is right.', 'Before you try around for an hour: calculate for two minutes.', 'I have drawn it. You have to make it fit.']),
    minutes: 4 + level,
    learn: 'web-box',
    paper: { look: 'note', head: 'Design notes', rows: [['Page', `${page} px`], ['Padding of the page', `${pad} px left and right`], ['Columns', String(cols)], ['Gap', `${gap} px`], ['1rem', '16 px']] },
    asks,
    after: r.pick(['It fits! Nearly romantic.', 'So the browser was right. Again. I hate it when it is right.', 'I will frame this calculation. In a box with border-box.']),
  };
};

/* ------------------------------------------------ mails to clients */

const client = (r: Rng, level: 1 | 2 | 3): WriteJob => {
  const shop = r.pick(SHOPS);
  const who = filipino(r).first;
  const kind = r.pick(['fixed', 'late', 'no', 'live'] as const);
  const day = r.pick(['Tuesday', 'Wednesday', 'Thursday']);
  const what = r.pick(['the order form', 'the contact form', 'the gallery', 'the price list']);
  const sets: Record<typeof kind, { title: string; brief: string; subject: string; slots: { ask: string; options: Choice[] }[] }> = {
    fixed: {
      title: `${cap(what)} works again`,
      brief: `${cap(what)} of ${shop} was broken since yesterday evening. A wrong setting after an update. You have repaired it, and there is a test for it now. Tell ${who}.`,
      subject: `${cap(what)} works again`,
      slots: [
        { ask: 'First', options: [[`Hi ${who}, ${what} works again since 10 this morning.`, 1, 'The good news first, with a time'], [`Hi ${who}, regarding the incident of yesterday.`, 0.2, 'Is it repaired or not?'], [`Hi ${who}, it was not our fault.`, 0, 'And already the mood is gone']] },
        { ask: 'What was it?', options: [['After an update last evening a setting was missing. That is why it did not work.', 1, 'Short, true, and without Latin'], ['An environment variable was missing in the production container.', 0.1, 'And now once more, for human beings'], ['Computers do that sometimes.', 0, 'And tomorrow again?']] },
        { ask: 'And in the future?', options: [['From now on this is checked automatically before every update.', 1, 'It cannot happen again in the same way'], ['We will be more careful.', 0.3, 'Everybody always is'], ['Let us hope for the best.', 0, 'Nobody pays for hope']] },
      ],
    },
    late: {
      title: `Not ${day}`,
      brief: `${cap(what)} for ${shop} was promised for ${day}. It will be two days later, because the texts only arrived yesterday. ${who} likes it short.`,
      subject: `${cap(what)}: two days later`,
      slots: [
        { ask: 'First', options: [[`Hi ${who}, ${what} will be ready two days after ${day}.`, 1, 'One line, and it is clear'], [`Hi ${who}, just a quick update about the progress.`, 0.2, 'So is it ready?'], [`Hi ${who}, as you know, you were late.`, 0, 'Even if it is true']] },
        { ask: 'Why?', options: [['The texts reached us yesterday, and we want to test everything on phones as well.', 1, 'A fact, no blame'], ['Because you did not send the texts.', 0.1, 'Now you have a discussion'], ['There were delays.', 0.2, 'Yes. Which ones?']] },
        { ask: 'What can be seen already?', options: [['Here is a test page. Please have a look, and tell me what you would like to change.', 1, 'Something to do, and proof that you are working'], ['We are working on it with high pressure.', 0.3, 'Everybody writes that'], ['Nothing yet.', 0.2, 'There is something, though']] },
      ],
    },
    no: {
      title: 'Music that starts by itself',
      brief: `${who} from ${shop} wants music that starts as soon as somebody opens the page. Most browsers block it, and people leave. Offer something else.`,
      subject: 'Music on your page',
      slots: [
        { ask: 'First', options: [[`Hi ${who}, I like the idea that your page has a mood of its own.`, 1, 'You take the wish seriously. Only the way is wrong'], [`Hi ${who}, no.`, 0.1, 'Short. Too short'], [`Hi ${who}, that is a terrible idea.`, 0, 'It was meant well']] },
        { ask: 'Why not like this?', options: [['Phones block music that starts by itself, and many people close such pages at once.', 1, 'Two reasons that have to do with the customers'], ['That is bad UX.', 0.2, 'Bad what?'], ['We do not do that.', 0.1, 'Then somebody else does it']] },
        { ask: 'Your suggestion', options: [['I suggest a play button next to your photo: whoever wants it taps it. Shall I build that?', 1, 'The idea lives on, without the damage'], ['Think of something else.', 0, 'You are paid for thinking'], ['We could leave it out.', 0.4, 'And the mood?']] },
      ],
    },
    live: {
      title: `${cap(what)} is live`,
      brief: `${cap(what)} for ${shop} is online since noon. ${who} should try it once and tell you by ${day} if something is wrong. Paying online is not part of it.`,
      subject: `${cap(what)} is online`,
      slots: [
        { ask: 'First', options: [[`Hi ${who}, ${what} is online since noon.`, 1, 'What, and since when'], [`Hi ${who}, we have deployed to production.`, 0.2, 'Is that good?'], [`Hi ${who}, guess what!`, 0.2, 'Nobody wants to guess']] },
        { ask: 'What is there to do?', options: [[`Please try it once on your phone and tell me by ${day} if anything is wrong.`, 1, 'One task, one date'], ['Have a look when you have time.', 0.3, 'Nobody ever has time'], ['Please test all functions.', 0.2, 'Which ones are there?']] },
        { ask: 'What is not in it?', options: [['Paying online is not part of it, as agreed. If you want it, I will send you an offer.', 1, 'Said before anybody looks for it'], ['Some features may be missing.', 0.1, 'Now everybody looks for them'], ['(Say nothing)', 0.2, 'The question will come on Sunday']] },
      ],
    },
  };
  const s = sets[kind];
  return { kind: 'write', id: 'web-f', title: s.title.slice(0, 48), who: 'enzo', brief: s.brief, minutes: 3 + level, learn: 'web-client', medium: 'mail', to: `${who}, ${shop}`, subject: s.subject, slots: s.slots, after: r.pick(['The answer was a thumbs up. It does not get higher than that.', 'Perfect. I would have used four exclamation marks.', 'Sent. I have only corrected one comma. It was right before.']) };
};

/* ------------------------------------------------- back end, twice */

const RES: [one: string, many: string, field: string, min: number, max: number][] = [['Tour', 'tours', 'People', 1, 12], ['Booking', 'bookings', 'Seats', 1, 10], ['Order', 'orders', 'Pieces', 6, 200], ['Review', 'reviews', 'Stars', 1, 5], ['Course', 'courses', 'Places', 1, 30], ['Table', 'tables', 'Chairs', 2, 12], ['Ticket', 'tickets', 'Amount', 1, 8], ['Room', 'rooms', 'Beds', 1, 6]];
const cs = (r: Rng, level: 1 | 2 | 3): BlankJob => {
  const [one, list, field, min, max] = r.pick(RES);
  const svc = list;
  const post = level > 1 && r.next() < 0.6;
  const base = { kind: 'blank' as const, id: 'web-f', who: 'migs', minutes: 6 + level * 2, level, lang: 'C#', after: done(r) };
  if (post)
    return {
      ...base,
      title: `POST /api/${list} in C#`,
      brief: `A new ${one.toLowerCase()} comes in. ${field}: from ${min} to ${max}, and a name is needed. Everything else gets a 400.`,
      learn: 'web-cs-dto',
      file: `${cap(list)}Controller.cs`,
      code: `public record New${one}(\n    [{{1}}] string Name,\n    [{{2}}({{3}})] int ${field});\n\n[ApiController]\n[Route("api/${list}")]\npublic class ${cap(list)}Controller(\n    I${one}Service ${svc}) : ControllerBase\n{\n    [{{4}}]\n    public async Task<ActionResult<${one}Dto>>\n        Create(New${one} input)\n    {\n        var x = await ${svc}.Add(input);\n        return {{5}}(\n            nameof(One), new { id = x.Id }, x);\n    }\n}`,
      gaps: [
        { hint: 'The name must be there', options: [['Required', 1, 'Without a name: 400'], ['Optional', 0, 'The opposite'], ['Unique', 0, 'That is something for the database']] },
        { hint: 'From, to', accept: ['Range'], why: 'Both ends count' },
        { hint: `${field}: the smallest and the biggest that is allowed`, options: [[`${min}, ${max}`, 1, 'Exactly as agreed'], [`${min + 1}, ${max}`, 0, `Then ${min} would be refused`], [`${max}, ${min}`, 0, 'First the small one, then the big one']] },
        { hint: 'Something new comes in', options: [['HttpPost', 1, 'POST creates'], ['HttpGet', 0, 'GET never changes anything'], ['HttpPut', 0, 'PUT replaces something that is there already']] },
        { hint: '201 with the new address', options: [['CreatedAtAction', 1, 'Status 201 and the header Location'], ['Ok', 0, '200 does not say that something is new'], ['NoContent', 0, '204 says nothing at all']] },
      ],
      runs: [
        { ask: `POST /api/${list}  { "name": "Tess", "${field.toLowerCase()}": ${max} }`, out: `201 Created\nLocation: /api/${list}/${r.int(5, 90)}`, gaps: [3, 4, 5], bad: 'Another answer than 201.' },
        { ask: `POST /api/${list}  { "name": "Tess", "${field.toLowerCase()}": ${max + 1} }`, out: '400 Bad Request', gaps: [2, 3], bad: `201 Created. With ${max + 1}!` },
        { ask: `POST /api/${list}  { "${field.toLowerCase()}": ${min} }`, out: '400 Bad Request', gaps: [1], bad: '201 Created. Without a name.' },
      ],
    };
  return {
    ...base,
    title: `GET /api/${list} in C#`,
    brief: `The front end needs ${list}: all of them, and one by its id. If there is no such ${one.toLowerCase()}, say so with the right number.`,
    learn: 'web-cs-ctrl',
    file: `${cap(list)}Controller.cs`,
    code: `[ApiController]\n[Route("{{1}}")]\npublic class ${cap(list)}Controller(\n    I${one}Service ${svc}) : ControllerBase\n{\n    [{{2}}]\n    public async Task<IEnumerable<${one}Dto>> All()\n        => {{3}} ${svc}.All();\n\n    [HttpGet("{id:int}")]\n    public async Task<ActionResult<${one}Dto>>\n        One(int {{4}})\n    {\n        var x = await ${svc}.Find(id);\n        return x is null ? {{5}}() : x;\n    }\n}`,
    gaps: [
      { hint: 'Where does this class live?', options: [[`api/${list}`, 1, 'The beginning of all addresses in here'], [`${list}/{id}`, 0, 'Then the list needs an id as well'], [`get-${list}`, 0, 'No verbs in addresses']] },
      { hint: 'Only read', options: [['HttpGet', 1, 'Without brackets: the address of the class'], ['HttpPost', 0, 'POST is for new things'], ['Route', 0, 'Which method?']] },
      { hint: 'Wait for the service', accept: ['await'], why: 'Otherwise you send a promise and not the data' },
      { hint: 'The same name as in the address', options: [['id', 1, 'Then ASP.NET Core connects the two'], ['number', 0, 'Then it is always 0'], ['x', 0, 'The same problem, and it says nothing']] },
      { hint: 'Nothing found', options: [['NotFound', 1, '404'], ['Ok', 0, '200, with nothing in it'], ['Unauthorized', 0, 'Everybody may look']] },
    ],
    runs: [
      { ask: `GET /api/${list}`, out: `200 OK, a list of ${list}`, gaps: [1, 2, 3], bad: '404, or an error while building.' },
      { ask: `GET /api/${list}/7`, out: `200 OK, one ${one.toLowerCase()}`, gaps: [1, 4], bad: '404. The id does not arrive.' },
      { ask: `GET /api/${list}/999`, out: '404 Not Found', gaps: [1, 4, 5], bad: 'Another number than 404.' },
    ],
  };
};
const java = (r: Rng, level: 1 | 2 | 3): BlankJob => {
  const [one, list, field, min, max] = r.pick(RES);
  const f = field.toLowerCase();
  const post = level > 1 && r.next() < 0.6;
  const base = { kind: 'blank' as const, id: 'web-f', who: 'migs', minutes: 6 + level * 2, level, lang: 'Java', after: done(r) };
  if (post)
    return {
      ...base,
      title: `POST /api/${list} in Java`,
      brief: `A new ${one.toLowerCase()} comes in. ${field}: from ${min} to ${max}, and a name is needed. Everything else gets a 400.`,
      learn: 'web-jv-dto',
      file: `${cap(list)}Controller.java`,
      code: `record New${one}(\n    @{{1}} String name,\n    @Min({{2}}) @Max(${max}) int ${f}\n) {}\n\n@RestController\n@RequestMapping("/api/${list}")\nclass ${cap(list)}Controller {\n    // constructor with ${one}Service ${list}\n\n    @{{3}}\n    ResponseEntity<${one}Dto> create(\n            @{{4}} @RequestBody New${one} input) {\n        var x = ${list}.add(input);\n        return ResponseEntity\n            .{{5}}(URI.create(\n                "/api/${list}/" + x.id()))\n            .body(x);\n    }\n}`,
      gaps: [
        { hint: 'Not empty, not only spaces', options: [['NotBlank', 1, 'Without a name: 400'], ['Nullable', 0, 'The opposite'], ['Id', 0, 'That is for the entity']] },
        { hint: 'The smallest number that is allowed', options: [[String(min), 1, 'Exactly as agreed'], [String(min + 1), 0, `Then ${min} would be refused`], [String(max), 0, 'Then only one single number would work']] },
        { hint: 'Something new comes in', options: [['PostMapping', 1, 'POST creates'], ['GetMapping', 0, 'GET never changes anything'], ['PutMapping', 0, 'PUT replaces something that is there already']] },
        { hint: 'Without this nobody checks the rules', accept: ['Valid'], why: 'Now they count' },
        { hint: '201 with the new address', options: [['created', 1, 'Status 201 and the header Location'], ['ok', 0, '200 does not say that something is new'], ['noContent', 0, '204 says nothing at all']] },
      ],
      runs: [
        { ask: `POST /api/${list}  { "name": "Tess", "${f}": ${min} }`, out: `201 Created\nLocation: /api/${list}/${r.int(5, 90)}`, gaps: [2, 3, 5], bad: 'Another answer than 201.' },
        { ask: `POST /api/${list}  { "name": "Tess", "${f}": ${min - 1} }`, out: '400 Bad Request', gaps: [2, 4], bad: `201 Created. With ${min - 1}!` },
        { ask: `POST /api/${list}  { "${f}": ${min} }`, out: '400 Bad Request', gaps: [1, 4], bad: '201 Created. Without a name.' },
      ],
    };
  return {
    ...base,
    title: `GET /api/${list} in Java`,
    brief: `The front end needs ${list}: all of them, and one by its id. If there is no such ${one.toLowerCase()}, say so with the right number.`,
    learn: 'web-jv-ctrl',
    file: `${cap(list)}Controller.java`,
    code: `@{{1}}\n@RequestMapping("{{2}}")\nclass ${cap(list)}Controller {\n    // constructor with ${one}Service ${list}\n\n    @{{3}}\n    List<${one}Dto> all() {\n        return ${list}.all();\n    }\n\n    @GetMapping("/{id}")\n    ResponseEntity<${one}Dto> one(\n            @{{4}} long id) {\n        return ${list}.find(id)\n            .map(ResponseEntity::ok)\n            .orElse(ResponseEntity\n                .{{5}}().build());\n    }\n}`,
    gaps: [
      { hint: 'This class answers with data', options: [['RestController', 1, 'What comes back becomes JSON'], ['Entity', 0, 'That is a row in a table'], ['Service', 0, 'That is the cook']] },
      { hint: 'Where does this class live?', options: [[`/api/${list}`, 1, 'The beginning of all addresses in here'], [`/${list}/{id}`, 0, 'Then the list needs an id as well'], [`/get${cap(list)}`, 0, 'No verbs in addresses']] },
      { hint: 'Only read', options: [['GetMapping', 1, 'Without brackets: the address of the class'], ['PostMapping', 0, 'POST is for new things'], ['Bean', 0, 'That is something else']] },
      { hint: 'The {id} from the address', accept: ['PathVariable'], why: 'And it becomes a long by itself' },
      { hint: 'Nothing found', options: [['notFound', 1, '404'], ['ok', 0, '200, with nothing in it'], ['noContent', 0, '204: done, nothing to say']] },
    ],
    runs: [
      { ask: `GET /api/${list}`, out: `200 OK, a list of ${list}`, gaps: [1, 2, 3], bad: '404 Not Found' },
      { ask: `GET /api/${list}/7`, out: `200 OK, one ${one.toLowerCase()}`, gaps: [1, 2, 4], bad: '404 or 500. The id does not arrive.' },
      { ask: `GET /api/${list}/999`, out: '404 Not Found', gaps: [1, 2, 4, 5], bad: 'Another number than 404.' },
    ],
  };
};

export const families: Family[] = [
  { id: 'web-f-html', name: 'Small pages', line: 'HTML, checked by a real browser', make: html },
  { id: 'web-f-css', name: 'Dress it', line: 'CSS after a design by Aya', make: css },
  { id: 'web-f-js', name: 'One good function', line: 'Also with an empty list', make: js },
  { id: 'web-f-react', name: 'One component', line: 'React, with a live page', make: react },
  { id: 'web-f-cs', name: 'An address in C#', line: 'ASP.NET Core with gaps', road: 'cs', make: cs },
  { id: 'web-f-java', name: 'An address in Java', line: 'Spring Boot with gaps', road: 'java', make: java },
  { id: 'web-f-bug', name: 'Spot the mistake', line: 'Single lines, real slips', make: bug },
  { id: 'web-f-git', name: 'Git, quickly', line: 'Commit, branch, push, rescue', make: git },
  { id: 'web-f-ticket', name: 'What is it?', line: 'Bug, change, offer, or: pardon?', make: tickets },
  { id: 'web-f-client', name: 'Mails to clients', line: 'Human words for technical things', make: client },
  { id: 'web-f-status', name: 'You are the server', line: '200, 404 and their relatives', from: 2, make: status },
  { id: 'web-f-box', name: 'Pixels', line: 'Will it fit?', from: 2, make: numbers },
];
