import type { Item, Reply, Rig, Values } from './rig';

/** Web pages that people really have to fill in: a tracker, the name of a business, a shop. */
const text = (t: string, mood?: 'ok' | 'warn' | 'bad'): Item => ({ t: 'text', text: t, mood });
const info = (label: string, value: string): Item => ({ t: 'info', label, value });
const button = (id: string, label: string, look?: 'go' | 'bad'): Item => ({ t: 'do', id, label, look });
const toggle = (key: string, label: string, note?: string): Item => ({ t: 'toggle', key, label, note });
const field = (key: string, label: string, hint?: string): Item => ({ t: 'field', key, label, hint });
const pick = (key: string, label: string, options: [string, string][], note?: string): Item => ({ t: 'pick', key, label, options, note });
const has = (v: Values, key: string) => String(v[key] ?? '').trim() !== '';
const no = (say: string): Reply => ({ say, bad: true });
const peso = (n: number) => `${Math.round(n).toLocaleString('en-US')} pesos`;

/* --------------------------------------------------------------- tracker */

/** What waits in the backlog, with its points. */
const WAITING: [id: string, text: string, points: number][] = [
  ['311', 'BAON-311: Account with a balance', 5],
  ['312', 'BAON-312: Dark mode', 8],
  ['314', 'BAON-314: Search ignores capital letters', 3],
  ['315', 'BAON-315: Total is 1 peso too high', 2],
  ['316', 'BAON-316: Order again with one tap', 5],
];
export const sprintPoints = (v: Values) => WAITING.filter(([id]) => v[`s${id}`]).reduce((s, x) => s + x[2], 0) + (v.s318 ? Number(v.points) || 0 : 0);
const TYPES: Record<string, string> = { epic: 'Epic', story: 'Story', task: 'Task', bug: 'Bug' };

export const tracker: Rig = {
  id: 'tracker',
  look: 'web',
  nav: 'tabs',
  name: () => 'tracker.halohalo.example/BAON',
  start: {
    type: 'task', sum: '', crit: false, epic: '', who: '', prio: 'mid', pts: '', link: '', made: false, summary: '', kind: '', owner: '', points: 0, epicOf: '', high: false, blocked: false,
    s311: false, s312: false, s314: false, s315: false, s316: false, s318: false, sname: 'Sprint 14', len: '1', goal: '', running: false,
    jql: '', found: '',
  },
  pages: (v) => [
    {
      id: 'new',
      title: 'Create',
      items: v.made
        ? [text('BAON-318 is there.', 'ok'), info('Type', TYPES[String(v.kind)] ?? ''), info('Summary', String(v.summary)), info('Assignee', String(v.owner)), info('Points', String(v.points)), info('Linked', v.blocked ? 'is blocked by BAON-311' : 'nothing yet'), pick('link', 'Link to another issue', [['', 'Choose'], ['by', 'is blocked by BAON-311 (Account with a balance)'], ['blocks', 'blocks BAON-311 (Account with a balance)'], ['dup', 'duplicates BAON-311']]), button('link', 'Add the link', 'go')]
        : [
            pick('type', 'Issue type', Object.entries(TYPES)),
            field('sum', 'Summary', 'One line: who can do what?'),
            toggle('crit', 'Add the acceptance criteria', 'Carla has written three of them'),
            pick('epic', 'Epic', [['', 'None'], ['pay', 'Payments'], ['find', 'Search'], ['menu', 'Menu']]),
            pick('who', 'Assignee', [['', 'Nobody'], ['Nico', 'Nico, developer'], ['Vangie', 'Vangie, tester'], ['Carla', 'Carla, product owner']]),
            pick('prio', 'Priority', [['low', 'Low'], ['mid', 'Medium'], ['high', 'High']]),
            pick('pts', 'Story points', [['', 'Not estimated'], ...['1', '2', '3', '5', '8', '13'].map((x): [string, string] => [x, x])]),
            button('create', 'Create', 'go'),
          ],
    },
    {
      id: 'plan',
      title: 'Sprint',
      items: v.running
        ? [text(`${v.sname} is running: ${sprintPoints(v)} points in two weeks.`, 'ok'), info('Goal', String(v.goal))]
        : [
            field('sname', 'Name'),
            pick('len', 'Length', [['1', '1 week'], ['2', '2 weeks'], ['6', '6 weeks']]),
            field('goal', 'Sprint goal', 'What will be possible afterwards?'),
            info('Velocity of the last three sprints', '18, 23, 19 points'),
            ...(v.made ? [toggle('s318', `BAON-318: ${v.summary}`, `${v.points || 'no'} points`)] : []),
            ...WAITING.map(([id, t, p]) => toggle(`s${id}`, t, `${p} points`)),
            info('In the sprint', `${sprintPoints(v)} points`),
            button('start', 'Start the sprint', 'go'),
          ],
    },
    { id: 'find', title: 'Search', items: [field('jql', 'JQL', 'project = BAON AND assignee = nico'), button('search', 'Search', 'go'), ...(has(v, 'found') ? [text(String(v.found), 'ok')] : [])] },
  ],
  act: (id, v): Reply => {
    if (id === 'create') {
      if (String(v.sum).trim().length < 8) return no('A summary of one word? Tomorrow nobody knows what you meant.');
      if (!has(v, 'who')) return no('Created without a name, it belongs to nobody. Choose somebody.');
      if (v.type === 'story' && !v.crit) return no('A story without acceptance criteria comes back from Vangie with a question mark.');
      if (v.pts === '13') return no('13 points: that is too big for one sprint. The team wants to cut it first.');
      return { set: { made: true, summary: String(v.sum).trim(), kind: v.type!, owner: v.who!, points: Number(v.pts) || 0, epicOf: v.epic!, high: v.prio === 'high' }, say: 'BAON-318 has been created.' };
    }
    if (id === 'link') {
      if (v.link === 'by') return { set: { blocked: true }, say: 'Linked. Now everybody can see that 311 has to come first.' };
      return no(v.link ? 'Read it aloud: is that true? You cannot pay from a wallet that does not exist yet.' : 'Choose a link first.');
    }
    if (id === 'start') {
      const sum = sprintPoints(v);
      if (v.len !== '2') return no(v.len === '6' ? 'Six weeks is not a sprint. The guide says: one month at most.' : 'This team works in rounds of two weeks. The velocity only fits to that.');
      if (String(v.goal).trim().length < 10) return no('No goal: then at the end nobody knows if it was a good sprint.');
      if (!sum) return no('The sprint is empty.');
      if (sum > 20) return no(`${sum} points. The team finishes about 20. Take something out, before the team does it by crying.`);
      if (v.s318 && !v.s311) return no('BAON-318 is blocked by 311, and 311 is not in the sprint. Then nobody can begin with it.');
      return { set: { running: true }, say: 'Started. Good luck.' };
    }
    const q = String(v.jql).toLowerCase().replace(/["']/g, '').replace(/\s+/g, ' ').trim();
    if (!q) return no('Type a question first.');
    if (/^select\b/.test(q)) return no('That is SQL. In JQL you begin right away with the condition: project = BAON');
    const parts = q.split(/ and /).map((x) => x.replace(/\s*(!=|=|<>)\s*/, '$1'));
    const ok = (re: RegExp) => parts.some((x) => re.test(x));
    if (!parts.every((x) => /^(project=baon|assignee=nico|status(!=done|=(open|to do|in progress|doing)|( is)? not in \(done\))|statuscategory!=done|sprint=\S+|type=\w+|resolution=unresolved)$/.test(x))) return no('The search does not understand that. Pattern: field = value AND field != value');
    const nico = ok(/^assignee=nico$/);
    const open = ok(/^(status(?!=done)|statuscategory|resolution)/);
    return { set: { found: nico && open ? '3 results: BAON-311, BAON-314, BAON-318' : nico ? '41 results. All that Nico has ever done' : open ? '27 results, from everybody' : '318 results' }, say: nico && open ? 'That is exactly what is still open at Nico\'s.' : 'It works, but it finds too much.' };
  },
};

/* ------------------------------------------------- the name of a business */

/** Fees of the DTI in pesos, without the documentary stamp. Checked in December 2026. */
export const SCOPES: Record<string, [name: string, fee: number]> = { brgy: ['Barangay', 200], city: ['City or municipality', 500], region: ['Region', 1000], national: ['National', 2000] };
const STAMP = 30;
/** Names that somebody else has already registered. */
const TAKEN = ['turon king', 'turon queen', 'turon republic', 'the turon', 'banana king', 'saging king', 'aling nena'];

export const bnrs: Rig = {
  id: 'bnrs',
  look: 'web',
  nav: 'steps',
  name: () => 'Business name registration (practice page)',
  start: { nat: '', owner: '', scope: '', main: '', desc: '', free: false, addr: '', tel: '', truth: false, pay: '', done: false, full: '' },
  pages: (v) => [
    { id: 'who', title: 'Step 1: the owner', items: [text('A business name belongs to one person here. Two owners need the SEC.'), field('owner', 'Your full name', 'As on your ID'), pick('nat', 'Citizenship', [['', 'Choose'], ['ph', 'Filipino'], ['other', 'Other']]), button('next1', 'Next', 'go')] },
    { id: 'where', title: 'Step 2: where does the name count?', items: [text('The name is only protected in the area that you pay for.'), pick('scope', 'Territorial scope', [['', 'Choose'], ...Object.entries(SCOPES).map(([k, [n, fee]]): [string, string] => [k, `${n}, ${fee.toLocaleString('en-US')} pesos`])]), button('back1', 'Back'), button('next2', 'Next', 'go')] },
    { id: 'name', title: 'Step 3: the name', items: [text('A name has two parts: the one that you invent, and the one that says what you do.'), field('main', 'Your own part', 'Something that nobody else has'), pick('desc', 'What you do', [['', 'Choose'], ['Food Stand', 'Food Stand'], ['Trading', 'Trading'], ['Online Shop', 'Online Shop'], ['Lending', 'Lending'], ['Construction Services', 'Construction Services']]), button('check', 'Is it still free?'), ...(v.free ? [text(`"${v.full}" is free.`, 'ok' as const)] : []), button('back2', 'Back'), button('next3', 'Next', 'go')] },
    { id: 'addr', title: 'Step 4: address', items: [field('addr', 'Address of the business', 'Street, barangay, city'), field('tel', 'Mobile number', '0917 555 0110'), button('back3', 'Back'), button('next4', 'Next', 'go')] },
    { id: 'pay', title: 'Step 5: check and pay', items: [info('Name', String(v.full)), info('Owner', String(v.owner)), info('Counts in', SCOPES[String(v.scope)]?.[0] ?? ''), info('Fee', peso(SCOPES[String(v.scope)]?.[1] ?? 0)), info('Documentary stamp', peso(STAMP)), info('Together', peso((SCOPES[String(v.scope)]?.[1] ?? 0) + STAMP)), toggle('truth', 'Everything I wrote is true', 'You sign for it'), pick('pay', 'Pay with', [['', 'Choose'], ['wallet', 'E-wallet'], ['card', 'Card'], ['friend', 'Send it to "DTI Officer", private number']]), button('back4', 'Back'), button('submit', 'Pay and register', 'go')] },
    { id: 'paper', title: 'Your certificate', items: [text('Registered. Valid for 5 years.', 'ok'), info('Business name', String(v.full)), info('Owner', String(v.owner)), info('Counts in', SCOPES[String(v.scope)]?.[0] ?? ''), text('This certificate protects the name. It is not a permit. Next: barangay, city hall, BIR.', 'warn')] },
  ],
  act: (id, v): Reply => {
    const back: Record<string, string> = { back1: 'who', back2: 'where', back3: 'name', back4: 'addr' };
    if (back[id]) return { go: back[id] };
    switch (id) {
      case 'next1':
        if (String(v.owner).trim().split(/\s+/).length < 2) return no('First and last name, please, as on your ID.');
        if (!has(v, 'nat')) return no('Please choose your citizenship.');
        return { go: 'where' };
      case 'next2':
        return has(v, 'scope') ? { go: 'name' } : no('Choose the area first. The fee depends on it.');
      case 'check': {
        const main = String(v.main).trim();
        if (main.length < 3) return no('Too short. Think of something that people remember.');
        if (!has(v, 'desc')) return no('Without the second part nobody knows what you do. Choose one.');
        if (v.desc !== 'Food Stand') return no(`"${v.desc}"? You sell something to eat. The name has to fit.`);
        if (/\b(bank|national|republic|philippine|government|dti|bir)\b/i.test(main)) return no('Words like "National" or "Bank" sound like an office. They are not allowed just like that.');
        if (TAKEN.includes(main.toLowerCase())) return no(`"${main}" is already taken. You are not the first one who likes to be king.`);
        if (/^(turon|food|best|good|the best)$/i.test(main)) return no('Too general. A name has to be yours, not everybody\'s.');
        return { set: { free: true, full: `${main} ${v.desc}` }, say: 'Still free.' };
      }
      case 'next3':
        return v.free && v.full === `${String(v.main).trim()} ${v.desc}` ? { go: 'addr' } : no('First check if the name is free.');
      case 'next4':
        if (String(v.addr).trim().length < 12) return no('Street, barangay and city. The city hall will compare it later.');
        if (String(v.tel).replace(/\D/g, '').length < 10) return no('A number on which they can reach you.');
        return { go: 'pay' };
      default:
        if (!v.truth) return no('You have to confirm that everything is true.');
        if (!has(v, 'pay')) return no('Choose how you want to pay.');
        if (v.pay === 'friend') return { say: 'A private number is never the office. That money would be gone.', bad: true };
        return { set: { done: true }, go: 'paper', say: 'Paid. The certificate is ready to be downloaded.' };
    }
  },
};

/* ------------------------------------------------------- a shop in the app */

/** What the marketplace in the game keeps. Real ones have a table in their seller center. */
export const FEES = { share: 0.1, order: 5 };
export const payout = (price: number) => price - price * FEES.share - FEES.order;

export const store: Rig = {
  id: 'store',
  look: 'web',
  nav: 'tabs',
  saves: true,
  name: () => 'seller.tindahan.example',
  start: { title: '', cat: '', price: '', stock: '0', weight: '', photos: '0', about: '', live: false, days: '5', cod: true, pack: 'bag', phone: '', ret: 'none', decl: false, shopname: '', shopok: false, dirty: false, cost: 118 },
  pages: (v) => [
    { id: 'item', title: 'Product', items: [field('title', 'Name of the product', 'What it is, how much, which taste'), pick('cat', 'Category', [['', 'Choose'], ['snack', 'Food, snacks'], ['toy', 'Toys'], ['beauty', 'Beauty']]), pick('photos', 'Photos', [['0', 'None'], ['1', 'One, from the internet'], ['4', 'Four of your own: front, open, size, label']]), field('about', 'Description', 'Ingredients, weight, how long it keeps'), field('weight', 'Weight in grams, with the box'), field('stock', 'How many do you have?'), button('save', 'Save', 'go')] },
    { id: 'price', title: 'Price', items: [info('It costs you, with the box', peso(Number(v.cost))), info('The marketplace keeps', `${FEES.share * 100} % and ${FEES.order} pesos for each order`), field('price', 'Your price'), ...(Number(v.price) > 0 ? [info('You will receive', peso(payout(Number(v.price)))), info('That leaves you', peso(payout(Number(v.price)) - Number(v.cost)))] : []), button('save', 'Save', 'go')] },
    { id: 'ship', title: 'Shipping', items: [pick('days', 'You hand it to the courier within', [['1', '1 day'], ['2', '2 days'], ['5', '5 days'], ['10', '10 days']]), toggle('cod', 'Cash on delivery'), pick('pack', 'Packed in', [['bag', 'A plastic bag'], ['box', 'A box with padding, "Fragile"']]), button('save', 'Save', 'go')] },
    { id: 'shop', title: 'Shop', items: [field('shopname', 'Registered business name', 'As on your certificate'), field('phone', 'Phone or mail for customers'), pick('ret', 'If something is wrong', [['none', 'No return, no exchange'], ['yes', 'Broken or wrong: money back or a new one within 7 days'], ['any', 'Everything back, any time, we pay']]), toggle('decl', 'Declaration for the BIR handed in', 'Below 500,000 pesos a year nothing is withheld'), button('save', 'Save', 'go')] },
    { id: 'go', title: 'Go online', items: [info('Status', v.live ? 'Online' : 'Not visible'), button('live', 'Put it online', 'go')] },
  ],
  act: (id, v): Reply => {
    if (id === 'save') {
      const p = String(v.price).trim();
      if (p && !(Number(p) > 0)) return no('The price has to be a number.');
      if (p && payout(Number(p)) < Number(v.cost)) return no(`With ${p} pesos you pay for every single order out of your own pocket.`);
      if (has(v, 'weight') && !(Number(v.weight) > 0)) return no('The weight in grams, only the number.');
      return { set: { dirty: false, shopok: has(v, 'shopname') && has(v, 'phone') }, say: 'Saved.' };
    }
    if (v.dirty) return no('Save first.');
    if (String(v.title).trim().length < 10 || !has(v, 'cat')) return no('Page "Product": a real name and a category.');
    if (v.photos !== '4') return no('Nobody buys food without a real photo of it.');
    if (!(Number(v.price) > 0)) return no('Page "Price": there is none.');
    if (!(Number(v.stock) > 0) || !(Number(v.weight) > 0)) return no('Page "Product": stock and weight are missing.');
    if (!v.shopok) return no('Page "Shop": the law wants to see who is selling, with a name and a way to reach you.');
    if (v.ret === 'none') return no('"No return, no exchange" is not allowed. Whoever gets something broken has rights.');
    return { set: { live: true }, say: 'Online. The first one has already looked at it. It was your cousin.' };
  },
};
