import type { CodeJob } from '../../work/types';

/* Real code with a real page next to it. Every goal is checked by looking at the page, not at the text,
   so there is more than one way to be right. */

const LINK = '<link rel="stylesheet" href="style.css">\n';

/* ------------------------------------------------------------- HTML */

export const hello: CodeJob = {
  kind: 'code',
  id: 'web-hello',
  title: "Lola Ising's first page",
  who: 'migs',
  brief: 'Lola Ising sells suman, rice cakes in banana leaves. Enzo has typed her text into a file. He is very proud of it. Make a proper page out of it, please.',
  minutes: 12,
  learn: 'web-tags',
  files: [{ name: 'index.html', text: '<h3>Lola Ising</h3>\n\nRice cakes, wrapped by hand since 1961.\n\n<p>Open until 5 PM</p>\n' }],
  goals: [
    { text: '"Lola Ising" is the main heading of the page', test: "text('h1') === 'Lola Ising' && !$('h3')", hint: 'The biggest level is h1. Change both tags, the opening one and the closing one.' },
    { text: 'The sentence about the rice cakes stands in a paragraph of its own', test: "$$('p').some((p) => /^Rice cakes, wrapped by hand since 1961\\.$/.test(p.textContent.trim()))", hint: '<p> in front, </p> behind.' },
    { text: '1961 is important: mark only the year as strong', test: "text('strong') === '1961'", hint: 'since <strong>1961</strong>.' },
    { text: 'At the end a link to /menu with the text "See the menu"', test: "$('a')?.getAttribute('href') === '/menu' && text('a') === 'See the menu'", hint: '<a href="/menu">See the menu</a>' },
  ],
  solution: { 'index.html': '<h1>Lola Ising</h1>\n\n<p>Rice cakes, wrapped by hand since <strong>1961</strong>.</p>\n\n<p>Open until 5 PM</p>\n\n<a href="/menu">See the menu</a>\n' },
  after: 'Lola has seen it on her tablet. She asked if it is real. It is real, Lola.',
};

export const prices: CodeJob = {
  kind: 'code',
  id: 'web-prices',
  title: 'Prices that can be read',
  who: 'f:Lola Ising',
  brief: 'Child, the prices are all in one line! My customers call and ask what twelve pieces cost. Can you make it like on my sign in the shop? With columns?',
  minutes: 14,
  learn: 'web-tables',
  files: [
    { name: 'index.html', text: `${LINK}\n<h2>Prices</h2>\n<p>6 pieces 95, 12 pieces 180, 24 pieces 340</p>\n` },
    { name: 'style.css', text: 'table {\n  width: 100%;\n  font-size: 1.2rem;\n}\nth {\n  text-align: left;\n}\n' },
  ],
  goals: [
    { text: 'A table with two headings: Size and Price', test: "$$('table th').map((x) => x.textContent.trim()).join() === 'Size,Price'", hint: '<table><tr><th>Size</th><th>Price</th></tr></table>' },
    { text: 'Three rows below: 6 pieces and 95, 12 pieces and 180, 24 pieces and 340', test: "$$('table tr').filter((r) => r.querySelector('td')).map((r) => [...r.querySelectorAll('td')].map((d) => d.textContent.trim()).join('|')).join(';') === '6 pieces|95;12 pieces|180;24 pieces|340'", hint: 'For each size a <tr> with two <td> in it.' },
    { text: 'The old line with the prices is gone', test: "!$$('p').some((p) => /95, 12/.test(p.textContent)) && $$('td').length === 6", hint: 'Delete the paragraph.' },
    { text: 'In style.css: the last cell of each row stands on the right', test: "css('td:last-child', 'textAlign') === 'right'", hint: 'td:last-child { text-align: right; }' },
  ],
  solution: {
    'index.html': `${LINK}\n<h2>Prices</h2>\n<table>\n  <tr><th>Size</th><th>Price</th></tr>\n  <tr><td>6 pieces</td><td>95</td></tr>\n  <tr><td>12 pieces</td><td>180</td></tr>\n  <tr><td>24 pieces</td><td>340</td></tr>\n</table>\n`,
    'style.css': 'table {\n  width: 100%;\n  font-size: 1.2rem;\n}\nth {\n  text-align: left;\n}\ntd:last-child,\nth:last-child {\n  text-align: right;\n}\n',
  },
  after: 'Like on my sign! Only without the fly on it.',
};

export const frame: CodeJob = {
  kind: 'code',
  id: 'web-frame',
  title: 'The page looks tiny',
  who: 'migs',
  brief: 'On the phone Lola\'s page looks as if you were standing on the other side of the street. And the peso sign is a hieroglyph. The page has no frame. Build one around it.',
  minutes: 10,
  learn: 'web-doc',
  files: [{ name: 'index.html', text: '<h1>Lola Ising</h1>\n<p>Six pieces, ₱95</p>\n' }],
  goals: [
    { text: 'The first line says that this is modern HTML', test: "/^\\s*<!doctype html>/i.test(SOURCE['index.html'])", hint: '<!doctype html>, before everything else.' },
    { text: 'The page has an html element with the language English', test: "/<html[^>]+lang=[\"']?en/i.test(code('index.html')) && /<\\/html>/i.test(code('index.html'))", hint: '<html lang="en"> at the beginning, </html> at the end.' },
    { text: 'In the head: charset utf-8 and a title', test: "/<head>[^]*<meta[^>]+charset=[\"']?utf-8[^]*<\\/head>/i.test(code('index.html')) && document.title.trim().length > 2", hint: '<head>, in it <meta charset="utf-8"> and <title>Lola Ising</title>, then </head>.' },
    { text: 'And the line that tells phones to use their real width', test: "/<meta[^>]+name=[\"']viewport[\"'][^>]+width=device-width/i.test(code('index.html'))", hint: '<meta name="viewport" content="width=device-width">' },
    { text: 'What people see stands in the body', test: "/<body>[^]*<h1>[^]*<\\/body>/i.test(code('index.html')) && text('h1') === 'Lola Ising'", hint: '<body> before the h1, </body> after the paragraph.' },
  ],
  solution: { 'index.html': '<!doctype html>\n<html lang="en">\n  <head>\n    <meta charset="utf-8">\n    <meta name="viewport" content="width=device-width">\n    <title>Lola Ising</title>\n  </head>\n  <body>\n    <h1>Lola Ising</h1>\n    <p>Six pieces, ₱95</p>\n  </body>\n</html>\n' },
  after: 'Now it is big, and the peso is a peso. You will write these ten lines so often that your fingers do it while you sleep.',
};

export const orderForm: CodeJob = {
  kind: 'code',
  id: 'web-form',
  title: 'Twelve pieces for Saturday',
  who: 'aya',
  brief: 'Here is a form without labels, and with a keyboard full of letters for a phone number. My thumb is crying. Can you make it nice to fill in?',
  minutes: 14,
  learn: 'web-forms',
  files: [{ name: 'order.html', text: '<h2>Order</h2>\n<form>\n  <input placeholder="Name">\n  <input placeholder="Mobile">\n  <input placeholder="How many?">\n  <button>Order</button>\n</form>\n' }],
  goals: [
    { text: 'The first field has a label "Your name", connected with for and id', test: "(() => { const l = $$('label').find((x) => /your name/i.test(x.textContent)); return !!l && l.control === $$('input')[0]; })()", hint: '<label for="name">Your name</label> and <input id="name">' },
    { text: 'The second one has a label "Mobile" and opens the keyboard for phone numbers', test: "(() => { const l = $$('label').find((x) => /mobile/i.test(x.textContent)); return !!l && l.control?.type === 'tel'; })()", hint: 'type="tel", and a label with for.' },
    { text: 'The third one: label "Pieces", only numbers, at least 6', test: "(() => { const l = $$('label').find((x) => /pieces/i.test(x.textContent)); return !!l && l.control?.type === 'number' && l.control.min === '6'; })()", hint: 'type="number" min="6"' },
    { text: 'All three have to be filled in, and each has a name attribute', test: "$$('input').length === 3 && $$('input').every((i) => i.required && i.name)", hint: 'required, and name="..." for each. Without a name nothing is sent.' },
  ],
  solution: { 'order.html': '<h2>Order</h2>\n<form>\n  <label for="name">Your name</label>\n  <input id="name" name="name" autocomplete="name" required>\n\n  <label for="mobile">Mobile</label>\n  <input id="mobile" name="mobile" type="tel" required>\n\n  <label for="pieces">Pieces</label>\n  <input id="pieces" name="pieces" type="number" min="6" required>\n\n  <button>Order</button>\n</form>\n' },
  after: 'Big number keys! And if I tap on the word, the field opens. My thumb is in love.',
};

/* -------------------------------------------------------------- CSS */

export const colors: CodeJob = {
  kind: 'code',
  id: 'web-colors',
  title: 'The order button',
  who: 'aya',
  brief: 'My design: orange #d95f02, white bold text, 16 pixels of air left and right, 12 above and below, corners 10 pixels round. Right now it looks like a button from a tax form.',
  minutes: 10,
  learn: 'web-rule',
  files: [
    { name: 'style.css', text: 'body {\n  background: #fffaf0;\n}\n\n.order {\n\n}\n' },
    { name: 'index.html', text: `${LINK}<h1>Lola Ising</h1>\n<button class="order">Call and order</button>\n`, lock: true },
  ],
  goals: [
    { text: 'The button is orange: #d95f02', test: "css('.order', 'backgroundColor') === 'rgb(217, 95, 2)'", hint: 'background: #d95f02;' },
    { text: 'White, bold text', test: "css('.order', 'color') === 'rgb(255, 255, 255)' && Number(css('.order', 'fontWeight')) >= 700", hint: 'color: white; and font-weight: bold;' },
    { text: 'Padding: 12px above and below, 16px left and right', test: "css('.order', 'paddingTop') === '12px' && css('.order', 'paddingBottom') === '12px' && css('.order', 'paddingLeft') === '16px' && css('.order', 'paddingRight') === '16px'", hint: 'padding: 12px 16px;' },
    { text: 'Corners with 10px, and no border', test: "css('.order', 'borderTopLeftRadius') === '10px' && css('.order', 'borderTopWidth') === '0px'", hint: 'border-radius: 10px; border: 0;' },
  ],
  solution: { 'style.css': 'body {\n  background: #fffaf0;\n}\n\n.order {\n  padding: 12px 16px;\n  border: 0;\n  border-radius: 10px;\n  background: #d95f02;\n  color: white;\n  font-weight: bold;\n}\n' },
  after: 'YES. That is it. Exactly that orange. Not nearly that orange. I want to press it all day.',
};

export const bar: CodeJob = {
  kind: 'code',
  id: 'web-bar',
  title: 'Logo left, menu right',
  who: 'aya',
  brief: 'The header: logo on the left, the links on the right, everything in the middle of the bar. And it should stay at the top when you scroll. Now everything stands below each other like in a shopping list.',
  minutes: 14,
  learn: 'web-flex',
  files: [
    { name: 'style.css', text: 'body {\n  margin: 0;\n}\n\nheader {\n  background: #ffe9cc;\n  padding: 12px 16px;\n}\n\nnav {\n\n}\n' },
    { name: 'index.html', text: `${LINK}<header>\n  <b class="logo">Lola Ising</b>\n  <nav>\n    <a href="/menu">Menu</a>\n    <a href="/call">Call</a>\n  </nav>\n</header>\n<main style="height: 1400px; padding: 16px">Suman, suman, suman</main>\n`, lock: true },
  ],
  goals: [
    { text: 'Logo and menu stand next to each other', test: "css('header', 'display') === 'flex' && Math.abs(box('.logo').top - box('nav').top) < 14", hint: 'header { display: flex; }' },
    { text: 'The logo is on the left, the menu at the very right', test: "innerWidth - box('nav a:last-child').right < 24 && box('.logo').left < 20", hint: 'justify-content: space-between;' },
    { text: 'Both in the middle of the bar, seen from above', test: "Math.abs((box('.logo').top + box('.logo').bottom) - (box('nav').top + box('nav').bottom)) < 3 && css('header', 'alignItems') === 'center'", hint: 'align-items: center;' },
    { text: 'Between the two links there are 16 pixels', test: "(() => { const [a, b] = $$('nav a').map((x) => x.getBoundingClientRect()); return Math.abs(b.left - a.right - 16) < 1; })()", hint: 'nav { display: flex; gap: 16px; }' },
    { text: 'The bar stays at the top when somebody scrolls', test: "(async () => { if (!['sticky', 'fixed'].includes(css('header', 'position'))) return false; scrollTo(0, 600); await tick(); return Math.abs(box('header').top) < 2; })()", hint: 'position: sticky; and top: 0;' },
  ],
  solution: { 'style.css': 'body {\n  margin: 0;\n}\n\nheader {\n  position: sticky;\n  top: 0;\n  display: flex;\n  justify-content: space-between;\n  align-items: center;\n  background: #ffe9cc;\n  padding: 12px 16px;\n}\n\nnav {\n  display: flex;\n  gap: 16px;\n}\n' },
  after: 'It sticks! I have been scrolling up and down for two minutes. Nobody can stop me.',
};

export const cards: CodeJob = {
  kind: 'code',
  id: 'web-cards',
  title: 'Six kinds of suman',
  who: 'aya',
  brief: 'Six products, one below the other. You scroll until next week. I want cards in columns, as many as fit. And please, no media query for every phone in the world.',
  minutes: 12,
  learn: 'web-grid',
  files: [
    { name: 'style.css', text: '* {\n  box-sizing: border-box;\n}\n\n.menu {\n\n}\n\n.card {\n  padding: 14px;\n  border-radius: 12px;\n  background: #ffe9cc;\n}\n' },
    { name: 'index.html', text: `${LINK}<div class="menu">\n  <div class="card">Ibos</div>\n  <div class="card">Lihiya</div>\n  <div class="card">Moron</div>\n  <div class="card">Antala</div>\n  <div class="card">Inantala</div>\n  <div class="card">Bulagta</div>\n</div>\n`, lock: true },
  ],
  goals: [
    { text: 'The menu is a grid', test: "css('.menu', 'display') === 'grid'", hint: 'display: grid;' },
    { text: '12 pixels between the cards', test: "css('.menu', 'rowGap') === '12px' && css('.menu', 'columnGap') === '12px'", hint: 'gap: 12px;' },
    { text: 'At this width there are at least two columns, all equally wide', test: "(() => { const w = css('.menu', 'gridTemplateColumns').split(' ').map(parseFloat); return w.length >= 2 && Math.max(...w) - Math.min(...w) < 1; })()", hint: 'grid-template-columns: repeat(auto-fit, minmax(130px, 1fr));' },
    { text: 'As many columns as fit: with 600 pixels there are more than with 300', test: "(async () => { const m = $('.menu'); const count = async (w) => { m.style.width = w + 'px'; await tick(); return css('.menu', 'gridTemplateColumns').split(' ').length; }; return (await count(600)) > (await count(300)); })()", hint: 'Not a fixed number, but repeat(auto-fit, minmax(130px, 1fr)).' },
  ],
  solution: { 'style.css': '* {\n  box-sizing: border-box;\n}\n\n.menu {\n  display: grid;\n  grid-template-columns: repeat(auto-fit, minmax(130px, 1fr));\n  gap: 12px;\n}\n\n.card {\n  padding: 14px;\n  border-radius: 12px;\n  background: #ffe9cc;\n}\n' },
  after: 'One line. ONE line! Do you know how many I used to need for that? I do not want to talk about it.',
};

export const phone: CodeJob = {
  kind: 'code',
  id: 'web-phone',
  title: 'It can be pushed sideways',
  who: 'enzo',
  brief: 'The client has shown the page to his wife. On her phone you can push it left and right, and the text is behind the photo. He was not amused. She was, a little. Can you repair that?',
  minutes: 14,
  level: 2,
  learn: 'web-fit',
  files: [
    { name: 'style.css', text: '.photo {\n  width: 900px;\n}\n\n.about {\n  display: grid;\n  grid-template-columns: 1fr 1fr;\n  gap: 16px;\n}\n\n.call {\n  padding: 4px;\n  font-size: 12px;\n}\n' },
    { name: 'index.html', text: `${LINK}<svg class="photo" viewBox="0 0 900 500" role="img" aria-label="Suman"><rect width="900" height="500" fill="#ffb36b"/><circle cx="450" cy="250" r="140" fill="#2f7d4f"/></svg>\n<div class="about">\n  <p>We cook at four in the morning, every day, since 1961.</p>\n  <p>Call before noon, and it is ready at five.</p>\n</div>\n<button class="call">Call Lola</button>\n`, lock: true },
  ],
  goals: [
    { text: 'The photo is never wider than the page', test: "box('.photo').width <= innerWidth && document.documentElement.scrollWidth <= innerWidth + 1", hint: 'max-width: 100%; for .photo' },
    { text: 'On the phone the two texts stand below each other', test: "innerWidth >= 700 || css('.about', 'gridTemplateColumns').split(' ').length === 1", hint: 'Without a media query: grid-template-columns: 1fr;' },
    { text: 'From 700 pixels on they stand next to each other, with a media query', test: "[...document.styleSheets].flatMap((s) => [...s.cssRules]).some((r) => r.media && /min-width:\\s*700px/.test(r.media.mediaText) && [...r.cssRules].some((x) => /about/.test(x.selectorText) && x.style.gridTemplateColumns.split(' ').length === 2))", hint: '@media (min-width: 700px) { .about { grid-template-columns: 1fr 1fr; } }' },
    { text: 'The button is at least 48 pixels high, with text of at least 16 pixels', test: "box('.call').height >= 48 && parseFloat(css('.call', 'fontSize')) >= 16", hint: 'min-height: 48px; font-size: 1rem;' },
  ],
  solution: { 'style.css': '.photo {\n  width: 900px;\n  max-width: 100%;\n}\n\n.about {\n  display: grid;\n  grid-template-columns: 1fr;\n  gap: 16px;\n}\n\n@media (min-width: 700px) {\n  .about {\n    grid-template-columns: 1fr 1fr;\n  }\n}\n\n.call {\n  min-height: 48px;\n  padding: 4px 16px;\n  font-size: 1rem;\n}\n' },
  after: 'His wife says that it is much better now. He says that he always knew it.',
};

/* ------------------------------------------------------- JavaScript */

export const total: CodeJob = {
  kind: 'code',
  id: 'web-total',
  title: 'What does it cost?',
  who: 'migs',
  brief: 'The first function for the cart. From 24 pieces on there are 10 percent off. Write it so that I can use it everywhere. The page below only shows what your function says.',
  minutes: 14,
  learn: 'web-js-fn',
  files: [
    { name: 'app.js', text: 'function total(pieces, price) {\n\n}\n' },
    { name: 'index.html', text: '<h2>Prices from your function</h2>\n<ul id="out"></ul>\n<script src="app.js"></script>\n<script>\n  for (const n of [1, 12, 23, 24, 50]) {\n    const li = document.createElement(\'li\');\n    li.textContent = `${n} x 10 = ${total(n, 10)}`;\n    document.querySelector(\'#out\').append(li);\n  }\n</script>\n', lock: true },
  ],
  goals: [
    { text: 'total(2, 95) gives 190', test: 'total(2, 95) === 190 && total(1, 10) === 10', hint: 'return pieces * price;' },
    { text: 'From 24 pieces on 10 percent less: total(24, 10) gives 216', test: 'Math.abs(total(24, 10) - 216) < 0.001 && Math.abs(total(100, 1) - 90) < 0.001', hint: 'if (pieces >= 24) return pieces * price * 0.9;' },
    { text: 'With 23 pieces there is no discount yet', test: 'total(23, 10) === 230 && Math.abs(total(24, 10) - 216) < 0.001', hint: 'At least 24: >= 24' },
    { text: 'With 0 pieces, or fewer, it costs 0', test: 'total(0, 95) === 0 && total(-3, 95) === 0', hint: 'if (pieces <= 0) return 0;' },
  ],
  solution: { 'app.js': 'function total(pieces, price) {\n  if (pieces <= 0) return 0;\n  if (pieces >= 24) return pieces * price * 0.9;\n  return pieces * price;\n}\n' },
  after: 'Minus three suman cost nothing. You would not believe how often that saves somebody.',
};

export const filterMenu: CodeJob = {
  kind: 'code',
  id: 'web-filter',
  title: 'Only without coconut',
  who: 'f:Lola Ising',
  brief: 'My neighbour cannot eat coconut. She asks me every time which ones she can have. Can the page tell her?',
  minutes: 16,
  learn: 'web-js-list',
  files: [
    { name: 'app.js', text: "const menu = [\n  { name: 'Ibos', price: 95, coconut: true },\n  { name: 'Lihiya', price: 110, coconut: false },\n  { name: 'Moron', price: 120, coconut: true },\n  { name: 'Antala', price: 80, coconut: false },\n];\n\n// only what is without coconut\nconst safe = menu;\n\n// only the names of these\nconst names = [];\n\n// what they cost together\nconst sum = 0;\n\n// show the names in the list\nconst list = document.querySelector('#list');\n" },
    { name: 'index.html', text: '<h2>Without coconut</h2>\n<ul id="list"></ul>\n<script src="app.js"></script>\n', lock: true },
  ],
  goals: [
    { text: 'safe contains only what is without coconut', test: "safe.length === 2 && safe.every((x) => x.coconut === false)", hint: 'menu.filter((x) => !x.coconut)' },
    { text: 'names is a list of only the names of these', test: "names.join() === 'Lihiya,Antala'", hint: 'safe.map((x) => x.name)' },
    { text: 'sum is what they cost together: 190', test: 'sum === 190', hint: 'safe.reduce((s, x) => s + x.price, 0)' },
    { text: 'Every name stands as an li in the list on the page', test: "$$('#list li').map((x) => x.textContent.trim()).join() === 'Lihiya,Antala'", hint: "for (const n of names) { const li = document.createElement('li'); li.textContent = n; list.append(li); }" },
  ],
  solution: { 'app.js': "const menu = [\n  { name: 'Ibos', price: 95, coconut: true },\n  { name: 'Lihiya', price: 110, coconut: false },\n  { name: 'Moron', price: 120, coconut: true },\n  { name: 'Antala', price: 80, coconut: false },\n];\n\n// only what is without coconut\nconst safe = menu.filter((x) => !x.coconut);\n\n// only the names of these\nconst names = safe.map((x) => x.name);\n\n// what they cost together\nconst sum = safe.reduce((s, x) => s + x.price, 0);\n\n// show the names in the list\nconst list = document.querySelector('#list');\nfor (const n of names) {\n  const li = document.createElement('li');\n  li.textContent = n;\n  list.append(li);\n}\n" },
  after: 'She has ordered both. Twice. And she says that your page is very polite.',
};

export const counter: CodeJob = {
  kind: 'code',
  id: 'web-counter',
  title: 'Plus and minus',
  who: 'aya',
  brief: 'Two buttons and a number. Plus, minus, not below six, because Lola does not wrap fewer than six. The total should follow by itself. A suman costs 15 pesos.',
  minutes: 16,
  learn: 'web-event',
  files: [
    { name: 'app.js', text: "let count = 6;\nconst out = document.querySelector('#count');\nconst total = document.querySelector('#total');\n\nfunction draw() {\n  out.textContent = count;\n}\n\ndraw();\n" },
    { name: 'index.html', text: '<h2>How many?</h2>\n<button id="minus" type="button">-</button>\n<output id="count"></output>\n<button id="plus" type="button">+</button>\n<p>Total: <b id="total">?</b> pesos</p>\n<script src="app.js"></script>\n<style>button { width: 48px; height: 48px; font-size: 1.4rem }\noutput { display: inline-block; width: 3rem; text-align: center; font-size: 1.4rem }</style>\n', lock: true },
  ],
  goals: [
    { text: 'A tap on plus makes it one more', test: "(async () => { await tap('#plus'); await tap('#plus'); return text('#count') === '8'; })()", hint: "document.querySelector('#plus').addEventListener('click', () => { count = count + 1; draw(); });" },
    { text: 'A tap on minus makes it one less', test: "(async () => { await tap('#plus'); await tap('#plus'); await tap('#minus'); return text('#count') === '7'; })()", hint: 'The same for #minus, with count - 1.' },
    { text: 'It never goes below 6', test: "(async () => { await tap('#minus'); await tap('#minus'); const low = text('#count'); await tap('#plus'); return low === '6' && text('#count') === '7'; })()", hint: 'if (count > 6) count = count - 1;' },
    { text: 'The total is always right: 15 pesos for each', test: "(async () => { const a = text('#total'); await tap('#plus'); return a === '90' && text('#total') === '105'; })()", hint: 'In draw: total.textContent = count * 15;' },
  ],
  solution: { 'app.js': "let count = 6;\nconst out = document.querySelector('#count');\nconst total = document.querySelector('#total');\n\nfunction draw() {\n  out.textContent = count;\n  total.textContent = count * 15;\n}\n\ndocument.querySelector('#plus').addEventListener('click', () => {\n  count = count + 1;\n  draw();\n});\ndocument.querySelector('#minus').addEventListener('click', () => {\n  if (count > 6) count = count - 1;\n  draw();\n});\n\ndraw();\n" },
  after: 'I have just ordered 214 pieces. For testing. Can somebody cancel that? Hello?',
};

export const checkForm: CodeJob = {
  kind: 'code',
  id: 'web-check',
  title: 'Orders without a name',
  who: 'f:Lola Ising',
  brief: 'Somebody has ordered 40 pieces, and under name stands nothing. And under pieces somebody wrote 2. Child, I do not wrap 2! Can the page say that before it reaches me?',
  minutes: 18,
  level: 2,
  learn: 'web-event',
  files: [
    { name: 'app.js', text: "const form = document.querySelector('form');\nconst error = document.querySelector('#error');\nconst done = document.querySelector('#done');\n\nform.addEventListener('submit', (e) => {\n\n});\n" },
    { name: 'index.html', text: '<h2>Order</h2>\n<form>\n  <label>Name <input name="name" id="name"></label><br>\n  <label>Pieces <input name="pieces" id="pieces" inputmode="numeric"></label><br>\n  <button>Order</button>\n</form>\n<p id="error" role="alert" style="color:#b3261e"></p>\n<p id="done"></p>\n<script src="app.js"></script>\n', lock: true },
  ],
  goals: [
    { text: 'The page does not reload when the form is sent', test: "(async () => { let kept = false; addEventListener('submit', (e) => { kept = e.defaultPrevented; e.preventDefault(); }); await send('form'); return kept; })()", hint: 'e.preventDefault(); as the first line.' },
    { text: 'Without a name, #error says: Please tell us your name', test: "(async () => { addEventListener('submit', (e) => e.preventDefault()); await fill('#pieces', '12'); await send('form'); return /please tell us your name/i.test(text('#error')) && !text('#done'); })()", hint: "Read it with new FormData(form).get('name') or document.querySelector('#name').value, and use .trim()." },
    { text: 'With fewer than 6 pieces, #error says: At least 6 pieces, please', test: "(async () => { addEventListener('submit', (e) => e.preventDefault()); await fill('#name', 'Tess'); await fill('#pieces', '2'); await send('form'); return /at least 6 pieces/i.test(text('#error')) && !text('#done'); })()", hint: 'Number(...) first, then compare: if (pieces < 6)' },
    { text: 'If everything is fine: #error is empty, and #done says "Thank you, Tess! 12 pieces"', test: "(async () => { addEventListener('submit', (e) => e.preventDefault()); await send('form'); await fill('#name', 'Tess'); await fill('#pieces', '12'); await send('form'); return text('#error') === '' && text('#done') === 'Thank you, Tess! 12 pieces'; })()", hint: "error.textContent = ''; done.textContent = `Thank you, ${name}! ${pieces} pieces`;" },
  ],
  solution: { 'app.js': "const form = document.querySelector('form');\nconst error = document.querySelector('#error');\nconst done = document.querySelector('#done');\n\nform.addEventListener('submit', (e) => {\n  e.preventDefault();\n  const data = new FormData(form);\n  const name = data.get('name').trim();\n  const pieces = Number(data.get('pieces'));\n  done.textContent = '';\n\n  if (!name) {\n    error.textContent = 'Please tell us your name';\n    return;\n  }\n  if (!(pieces >= 6)) {\n    error.textContent = 'At least 6 pieces, please';\n    return;\n  }\n  error.textContent = '';\n  done.textContent = `Thank you, ${name}! ${pieces} pieces`;\n});\n" },
  after: 'Now they are all called something, and nobody orders 2 any more. You are a good child.',
};

export const load: CodeJob = {
  kind: 'code',
  id: 'web-load',
  title: 'The menu comes from the server',
  who: 'migs',
  brief: 'The menu is on the server now, under /api/menu. I have built a small pretend server for you. Load the menu and show it. And do not forget: one day it will not answer.',
  minutes: 18,
  level: 2,
  learn: 'web-async',
  files: [
    { name: 'app.js', text: "const list = document.querySelector('#list');\nconst state = document.querySelector('#state');\n\nasync function loadMenu() {\n\n}\n\nloadMenu();\n" },
    { name: 'server.js', text: "// This pretends to be the server. Only for practice.\nwindow.broken = false;\nwindow.fetch = async (address) => {\n  await new Promise((r) => setTimeout(r, 30));\n  if (window.broken) return new Response('Oh no', { status: 500 });\n  if (address !== '/api/menu') return new Response('Not found', { status: 404 });\n  return Response.json([\n    { id: 1, name: 'Ibos', price: 95 },\n    { id: 2, name: 'Lihiya', price: 110 },\n  ]);\n};\n", lock: true },
    { name: 'index.html', text: '<h2>Menu</h2>\n<p id="state"></p>\n<ul id="list"></ul>\n<script src="server.js"></script>\n<script src="app.js"></script>\n', lock: true },
  ],
  goals: [
    { text: 'While it is loading, #state says "Loading"', test: "(async () => { let seen = false; const s = $('#state'); const real = window.fetch; window.fetch = (...a) => { seen = /loading/i.test(s.textContent); return real(...a); }; await loadMenu(); return seen; })()", hint: "state.textContent = 'Loading'; as the first line in loadMenu." },
    { text: 'The names from the server stand as li in the list: Ibos and Lihiya', test: "(async () => { $('#list').innerHTML = ''; await loadMenu(); return $$('#list li').length === 2 && /Ibos/.test(text('#list')) && /Lihiya/.test(text('#list')); })()", hint: "const res = await fetch('/api/menu'); const menu = await res.json(); then one li for each." },
    { text: 'When everything is there, #state is empty', test: "(async () => { await loadMenu(); return text('#state') === '' && $$('#list li').length > 0; })()", hint: "state.textContent = ''; after the list has been drawn." },
    { text: 'If the server answers with an error, #state says "Sorry, please try again"', test: "(async () => { $('#list').innerHTML = ''; window.broken = true; try { await loadMenu(); } catch {} return /sorry, please try again/i.test(text('#state')) && $$('#list li').length === 0; })()", hint: "if (!res.ok) { state.textContent = 'Sorry, please try again'; return; }" },
  ],
  solution: { 'app.js': "const list = document.querySelector('#list');\nconst state = document.querySelector('#state');\n\nasync function loadMenu() {\n  state.textContent = 'Loading';\n  const res = await fetch('/api/menu');\n  if (!res.ok) {\n    state.textContent = 'Sorry, please try again';\n    return;\n  }\n  const menu = await res.json();\n  list.innerHTML = '';\n  for (const item of menu) {\n    const li = document.createElement('li');\n    li.textContent = `${item.name}, ${item.price} pesos`;\n    list.append(li);\n  }\n  state.textContent = '';\n}\n\nloadMenu();\n" },
  after: 'You have thought of the bad day. Most people think of it on the bad day.',
};

export const cartBug: CodeJob = {
  kind: 'code',
  id: 'web-bug',
  title: 'The cart that cannot count',
  who: 'enzo',
  brief: 'A customer has ordered 6 Ibos and 12 Lihiya, and the page says that this makes 612 pieces. And the last one in the cart is never shown. And the button does nothing. The rest is perfect, I think.',
  minutes: 18,
  level: 2,
  learn: 'web-debug',
  files: [
    { name: 'cart.js', text: "const items = [\n  { name: 'Ibos', pieces: '6', price: 15 },\n  { name: 'Lihiya', pieces: '12', price: 18 },\n];\n\nfunction countPieces() {\n  let sum = '';\n  for (const x of items) sum = sum + x.pieces;\n  return sum;\n}\n\nfunction draw() {\n  const list = document.querySelector('#items');\n  list.innerHTML = '';\n  for (let i = 0; i < items.length - 1; i++) {\n    const li = document.createElement('li');\n    li.textContent = items[i].name;\n    list.append(li);\n  }\n  document.querySelector('#pieces').textContent = countPieces();\n}\n\nfunction clear() {\n  items.length = 0;\n  draw();\n}\n\ndocument.querySelector('#clear').addEventListener('click', clear());\ndraw();\n" },
    { name: 'index.html', text: '<h2>Your cart</h2>\n<ul id="items"></ul>\n<p><b id="pieces"></b> pieces</p>\n<button id="clear" type="button">Empty the cart</button>\n<script src="cart.js"></script>\n', lock: true },
  ],
  goals: [
    { text: 'The cart is not emptied before anybody taps the button', test: "$$('#items li').length > 0", hint: 'addEventListener wants the function, not its result. Two brackets too many.' },
    { text: 'All items are shown, also the last one', test: "$$('#items li').map((x) => x.textContent).join() === 'Ibos,Lihiya'", hint: 'i < items.length, without the minus one.' },
    { text: '6 and 12 are 18', test: "text('#pieces') === '18'", hint: 'Begin with 0 and not with an empty text, and make numbers: Number(x.pieces).' },
    { text: 'The button empties the cart: no items, 0 pieces', test: "(async () => { const before = $$('#items li').length; await tap('#clear'); return before === 2 && $$('#items li').length === 0 && text('#pieces') === '0'; })()", hint: "document.querySelector('#clear').addEventListener('click', clear);" },
  ],
  solution: { 'cart.js': "const items = [\n  { name: 'Ibos', pieces: '6', price: 15 },\n  { name: 'Lihiya', pieces: '12', price: 18 },\n];\n\nfunction countPieces() {\n  let sum = 0;\n  for (const x of items) sum = sum + Number(x.pieces);\n  return sum;\n}\n\nfunction draw() {\n  const list = document.querySelector('#items');\n  list.innerHTML = '';\n  for (let i = 0; i < items.length; i++) {\n    const li = document.createElement('li');\n    li.textContent = items[i].name;\n    list.append(li);\n  }\n  document.querySelector('#pieces').textContent = countPieces();\n}\n\nfunction clear() {\n  items.length = 0;\n  draw();\n}\n\ndocument.querySelector('#clear').addEventListener('click', clear);\ndraw();\n" },
  after: '18! I would have delivered 612. We do not even have a van that big.',
};
