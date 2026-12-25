import type { Rng } from '../../game/engine/rng';
import { note, table, term } from '../../school/types';
import type { AlertJob, BlankJob, HuntJob, InboxJob, LogRow, LogsJob, WriteJob } from '../../work/types';
import { filipino, some } from '../shared/names';
import type { Family } from '../types';

type Level = 1 | 2 | 3;
const two = (n: number) => String(n).padStart(2, '0');
const clock = (m: number) => `${two(Math.floor(m / 60) % 24)}:${two(m % 60)}`;
const thanks = (r: Rng) => r.pick(['Clean. The way I like it.', 'I would have decided the same. Two minutes later.', 'Bantay has wagged his tail. That is an award.', 'Written down well. The night shift will love you.', 'Next one, please. No, first some water.']);
interface Client {
  name: string;
  domain: string;
  short: string;
  net: number;
}
const CLIENTS: Client[] = [
  { name: 'Klinika Mabuti', domain: 'klinikamabuti.example', short: 'KLIN', net: 7 },
  { name: 'Suki Stores', domain: 'suki.example', short: 'SUKI', net: 12 },
  { name: 'Baon', domain: 'baon.example', short: 'BAON', net: 6 },
  { name: 'Tabo and Timba', domain: 'timba.example', short: 'TIMBA', net: 31 },
  { name: 'Our second floor', domain: 'halohalo.example', short: 'BOOKS', net: 3 },
  { name: 'San Roque School', domain: 'sanroque.example', short: 'SCH', net: 20 },
  { name: 'Bukid Fresh Eggs', domain: 'bukideggs.example', short: 'EGGS', net: 9 },
];
/** Addresses from the ranges that are reserved for examples in books. */
const badIp = (r: Rng) => r.pick([`203.0.113.${r.int(10, 240)}`, `198.51.100.${r.int(10, 240)}`]);
const FAR = ['Bucharest', 'Lagos', 'Lima', 'Vilnius', 'Baku', 'Oslo', 'Quito', 'Riga'];

/* ------------------------------------------------------------- logins */

const signin = (r: Rng, level: Level): AlertJob => {
  const c = r.pick(CLIENTS);
  const p = filipino(r);
  const user = `${p.first.toLowerCase()}@${c.domain}`;
  const she = p.she ? 'she' : 'he';
  const her = p.she ? 'her' : 'his';
  const kind = r.pick(level === 1 ? ['fair', 'fake', 'vpn'] : ['fair', 'fake', 'vpn', 'phone', 'mfa', 'fake']);
  const m = r.int(8 * 60, 17 * 60);
  const own = `${c.short}-LT-${two(r.int(1, 40))}`;
  const job = r.pick(['bookkeeping', 'sales', 'purchasing', 'reception', 'personnel']);
  const base = { kind: 'alert' as const, id: 'sec-f', who: r.pick(['dax', 'dax', 'mika'] as const), minutes: 5 + level, level, learn: 'sec-sign' };
  const portrait = (more: Record<string, string>) => note(`Portrait: ${p.first}, ${job}`, { Works: r.pick(['Mon to Fri, 8 to 17', 'Mon to Fri, 7 to 16', 'Mon to Sat, 9 to 18']), Device: own, ...more });
  const good = r.pick(['Close it, and write down why', 'Close it with a sentence that explains it']);
  if (kind === 'fair') {
    const place = r.pick(['Singapore', 'Tokyo', 'Hong Kong', 'Kuala Lumpur', 'Bangkok', 'Seoul']);
    const why = r.pick([['Trade fair', 'fair'], ['Family visit, works remotely', 'visit'], ['Training of the maker', 'training']] as [string, string][]);
    return {
      ...base,
      title: `${p.first} logs in from ${place}`,
      brief: `${c.name}. A login from a country that we have never seen with ${p.first}. ${r.pick(['Holiday or thief?', 'Look at the calendar before you do anything.', 'It could be both. Look closely.'])}`,
      source: 'Microsoft 365, login from a new country',
      rows: [['user', user], ['time', `${clock(m)} Manila`], ['from', `${place}, ${badIp(r)}`], ['device', `${own}, known`], ['second factor', 'confirmed in the app']],
      clues: [
        { name: 'Calendar', key: true, show: note(`${c.name}, this week`, { [p.first]: `${why[0]}, ${place}, until Friday`, Others: 'nothing special' }) },
        { name: 'What did the account do afterwards?', key: true, show: table(['Time', 'What'], [clock(m + 1), 'opened the inbox'], [clock(m + 6), `answered 2 mails about the ${why[1]}`], [clock(m + 30), 'opened the usual price list']) },
        { name: 'Portrait', show: portrait({ Usually: 'from Manila' }) },
      ],
      verdict: 'benign',
      acts: [
        [good, true, `${why[0]} in ${place}, ${her} own device, second factor. That is enough.`],
        [`Lock ${her} account`, false, `${p.first} is standing in ${place} and cannot work any more.`],
        ['Switch off the rule for foreign countries', false, 'It has done its job. It only does not know the calendar.'],
        ...(level > 1 ? ([[`Note the trip until Friday`, true, 'Then the next login does not shout again.']] as [string, boolean, string][]) : []),
      ],
      why: `${why[0]} in ${place}, known device, and only normal work afterwards.`,
      after: thanks(r),
    };
  }
  if (kind === 'vpn' || kind === 'phone') {
    const vpn = kind === 'vpn';
    const place = vpn ? r.pick(['Frankfurt', 'Amsterdam', 'Singapore', 'Dallas']) : r.pick(['Singapore', 'Hong Kong']);
    return {
      ...base,
      title: vpn ? `${p.first}: Manila and ${place}` : `${p.first}'s phone is in ${place}`,
      brief: `Two places within four minutes, ${c.name}. ${r.pick(['Impossible, says the machine.', 'Nobody flies that fast.', 'The map says one thing. What do the details say?'])}`,
      source: 'Microsoft 365, impossible travel',
      rows: [['user', user], ['login 1', `${clock(m)} Manila, ${own}`], ['login 2', `${clock(m + 4)} ${place}, ${vpn ? own : `phone of ${p.first}`}`], ['device 2', vpn ? 'the same laptop' : 'known since last year'], ['second factor', 'ok']],
      clues: [
        { name: `Who does the address in ${place} belong to?`, key: true, show: note('Address', vpn ? { Owner: `VPN of ${c.name}`, 'Exit point': place, 'Seen before': 'every day, 14 people' } : { Owner: 'mobile provider from the Philippines', 'Exit point': place, 'Seen before': 'every day, hundreds of phones' }) },
        { name: `Has ${she} had this before?`, key: true, show: table(['Date', 'From'], ['yesterday', place], ['last Tuesday', place], ['last Monday', place]) },
        { name: 'What did the account do afterwards?', show: table(['Time', 'What'], [clock(m + 5), vpn ? 'opened a folder on the server' : 'read 3 mails'], [clock(m + 9), 'nothing special']) },
      ],
      verdict: 'benign',
      acts: [
        [good, true, vpn ? `The VPN of the company comes out in ${place}. The laptop has not moved an inch.` : `The mobile provider sends its traffic over ${place}. The phone is in ${her} pocket, in Manila.`],
        ['End all sessions and a new password', false, `Nothing has happened. ${p.first} only gets annoyed, and next time ${she} does not pick up.`],
        [`Tell ${p.first} not to use ${vpn ? 'the VPN' : 'the phone'} any more`, false, vpn ? 'The VPN protects them. It is supposed to be used.' : 'It is a phone.'],
        ...(level > 1 ? ([['Suggest: add this address to the known ones, with a note', true, 'Only this one. Then it will be quieter tomorrow.']] as [string, boolean, string][]) : []),
      ],
      why: vpn ? 'It is the VPN of the company, the same device, every day.' : 'It is the network of the mobile provider, every day the same.',
      after: thanks(r),
    };
  }
  const place = r.pick(FAR);
  const ip = badIp(r);
  const mfa = kind === 'mfa';
  const n = r.int(7, 14);
  const night = r.int(1 * 60, 4 * 60);
  const t = mfa ? night : m;
  const word = r.pick(['invoice', 'payment', 'bank', 'salary']);
  const gap = r.int(5, 9);
  const next = r.pick([['a new mail rule: hide everything with "' + word + '"', 'Delete the mail rule'], ['forwarding to an address outside', 'Remove the forwarding'], ['a second phone as a new second factor', 'Remove the unknown phone from the account']] as [string, string][]);
  return {
    ...base,
    title: mfa ? `${n} times "Was that you?"` : `${p.first}: Manila, then ${place}`,
    brief: mfa ? `${c.name}. The phone of ${p.first} rang ${n} times at night. And then somebody pressed yes.` : `${c.name}, ${job}. Two logins, ${gap} minutes and a whole ocean in between.`,
    source: mfa ? 'Login service, many MFA requests' : 'Microsoft 365, impossible travel',
    rows: mfa
      ? [['user', user], ['time', `${clock(t)} to ${clock(t + n + 2)}`], ['requests', `${n}, the last one accepted`], ['from', `${place}, ${ip}`], ['device', 'unknown']]
      : [['user', user], ['login 1', `${clock(t - gap)} Manila, ${own}`], ['login 2', `${clock(t)} ${place}, ${ip}`], ['device 2', 'unknown'], ['second factor', 'none set up']],
    clues: [
      { name: 'What did the new login do?', key: true, show: table(['Time', 'What'], [clock(t + (mfa ? n + 3 : 1)), `searched the mailbox for "${word}"`], [clock(t + (mfa ? n + 5 : 3)), next[0]], [clock(t + (mfa ? n + 9 : 6)), 'downloaded 3 attachments']) },
      { name: 'Portrait', key: true, show: portrait({ Usually: 'only from Manila', ...(mfa ? { [`At ${clock(t)}`]: 'asleep' } : {}) }) },
      { name: 'Calendar', show: note(`${c.name}, this week`, { [p.first]: 'in the office, no trip' }) },
      { name: mfa ? `Call ${p.first}` : 'Shortly before that', show: mfa ? note(`${p.first} says`, { '': `"It would not stop. I pressed yes so that I could sleep"` }) : table(['Time', 'What'], [clock(t - gap + 2), 'mail: "Your storage is full"'], [clock(t - 1), `opened: login-${r.int(10, 99)}-mail[.]example`]) },
    ],
    verdict: 'true',
    severity: 'high',
    acts: [
      [`End all sessions of ${p.first}, new password by phone`, true, 'Whoever is already in stays in, if you only change the password.'],
      [next[1], true, 'This is his back door. He set it up within a few minutes.'],
      ...(level > 1 ? ([[`Block ${ip} and look for it at all other customers`, true, 'He goes from door to door.']] as [string, boolean, string][]) : []),
      [`Write a mail to ${p.first} about it`, false, 'He is reading along.'],
      ['Close it, probably a trip', false, 'The calendar says: in the office.'],
    ],
    why: mfa ? `Somebody had the password and rang until ${p.first} gave in. Then he looked for "${word}".` : `${p.first} was in Manila the whole time. Somebody else was looking for "${word}".`,
    after: thanks(r),
  };
};

/* ------------------------------------------------------------- programs */

const edr = (r: Rng, level: Level): AlertJob => {
  const c = r.pick(CLIENTS);
  const p = filipino(r);
  const pcName = `${c.short}-PC-${two(r.int(1, 60))}`;
  const t = r.int(8 * 60, 18 * 60);
  const ip = badIp(r);
  const no = r.int(1000, 9999);
  const base = { kind: 'alert' as const, id: 'sec-f', who: r.pick(['mika', 'dax'] as const), minutes: 5 + level, level, learn: 'sec-edr' };
  const kind = r.pick(level === 1 ? ['macro', 'admin', 'name'] : ['macro', 'web', 'admin', 'name', 'lock', 'macro']);
  if (kind === 'admin') {
    const tool = r.pick([['powershell.exe -File inventory.ps1', 'Inventory of all PCs'], ['msiexec.exe /i viewer-7.2.msi', 'New version of the viewer'], ['reg.exe add HKLM\\...\\Printers', 'New printer for everybody']] as [string, string][]);
    const change = r.int(2200, 2999);
    return {
      ...base,
      title: `Commands on ${pcName}`,
      brief: `${c.name}. A command line has started, by itself, without anybody sitting in front of it. ${r.pick(['Ghost or administrator?', 'Who called it?', 'Look at the parents first.'])}`,
      source: 'EDR, command line in the background',
      rows: [['device', pcName], ['user', 'SYSTEM'], ['time', clock(t)], ['parent', 'services.exe > update-agent.exe'], ['child', tool[0]]],
      clues: [
        { name: 'Planned changes', key: true, show: note(`Change ${change}`, { What: tool[1], When: `today, ${clock(t - 20)} to ${clock(t + 100)}`, Who: 'Marge, 8th floor, networks' }) },
        { name: 'Where else did it run?', key: true, show: table(['Device', 'Time'], [pcName, clock(t)], [`${c.short}-PC-61`, clock(t + 1)], [`${c.short}-PC-62`, clock(t + 1)], ['38 others', 'the same']) },
        { name: 'Does it connect to the outside?', show: table(['To', 'What'], ['the own update server', 'yes'], ['the internet', 'no']) },
      ],
      verdict: 'benign',
      acts: [
        [`Close it, with the number ${change}`, true, 'Planned, announced, and on all PCs at the same time.'],
        ['Isolate the PC', false, 'And the other 40 as well? Then nobody works today.'],
        ['Delete update-agent.exe', false, 'With it all the updates come. That would be a nice present for the next thief.'],
      ],
      why: `${tool[1]}, change ${change}, from the update program of the company.`,
      after: thanks(r),
    };
  }
  if (kind === 'name') {
    const w = r.pick([['trojan', 'Trojan_War_grade8.pptx', 'a presentation about Homer'], ['virus', 'virus-and-bacteria.pdf', 'a poster for the staff room'], ['keylogger', 'invoice_KEYLOGGER_brand_keyboards.pdf', 'an invoice for keyboards of a brand with a silly name'], ['exploit', 'how_to_exploit_your_garden.docx', 'an article about vegetables'], ['worm', 'earthworm_farm_plan.xlsx', 'a plan for compost']] as [string, string, string][]);
    return {
      ...base,
      title: `The word "${w[0]}"`,
      brief: `${c.name}, ${p.first}. The machine has read a word and got a fright. ${r.pick(['Is there more to it?', 'Look at what is really in it.'])}`,
      source: 'Antivirus, keyword rule',
      rows: [['device', pcName], ['file', w[1]], ['time', clock(t)], ['rule', `file name contains "${w[0]}"`]],
      clues: [
        { name: 'What is in the file?', key: true, show: note(w[1], { Content: w[2], Macros: 'none' }) },
        { name: 'What does the check of the content say?', key: true, show: table(['Check', 'Result'], ['known malware', 'no'], ['starts programs', 'no'], ['connects to the internet', 'no']) },
        { name: 'Alerts on this PC in the last 30 days', show: table(['Date', 'Alert'], ['none', '']) },
      ],
      verdict: 'false',
      acts: [
        ['Close it as a false alarm', true, `It is ${w[2]}.`],
        ['Suggest: look at the content, not at the name', true, 'Then the rule becomes useful.'],
        ['Isolate the PC', false, `Because of ${w[2]}?`],
        ['Delete the file', false, `${p.first} still needs it.`],
      ],
      why: `The rule only reads names. It is ${w[2]}.`,
      after: thanks(r),
    };
  }
  const lock = kind === 'lock';
  const webby = kind === 'web';
  const file = `${r.pick(['Invoice', 'Order', 'Delivery', 'Quotation'])}_${no}.${r.pick(['docm', 'xlsm'])}`;
  const app = file.endsWith('docm') ? 'winword.exe' : 'excel.exe';
  const drop = r.pick(['upd.exe', 'helper32.exe', 'sync.exe', 'svc1.exe']);
  const files = r.int(12, 60) * 100;
  return {
    ...base,
    title: lock ? `${files.toLocaleString('en-US')} files in 3 minutes` : webby ? 'The website gives orders' : `${app === 'winword.exe' ? 'Word' : 'Excel'} opens a black window`,
    brief: lock ? `${c.name}. A program is renaming files, one after the other, very fast. ${r.pick(['Do not read for too long.', 'You know what that is. Quick, but in the right order.'])}` : webby ? `${c.name}. The web server has started a command line. Since when does a website do that?` : `${c.name}, PC of ${p.first}. ${r.pick(['Letters do not need a command line.', 'Look at the family tree, then act.', 'It began with an invoice. It always begins with an invoice.'])}`,
    source: lock ? 'EDR, mass encryption' : 'EDR, suspicious child process',
    rows: lock
      ? [['device', pcName], ['program', drop], ['time', clock(t)], ['files', `${files.toLocaleString('en-US')} renamed to .locked`], ['network drives', 'F: and S: as well']]
      : webby
        ? [['device', `${c.short}-WEB-1`], ['parent', 'w3wp.exe (web server)'], ['child', 'cmd.exe /c whoami'], ['time', clock(t)]]
        : [['device', pcName], ['parent', `${app} "${file}"`], ['child', 'powershell.exe -w hidden -enc ...'], ['time', clock(t)]],
    clues: [
      { name: 'The family tree', key: true, show: lock ? term('explorer.exe', `  ${drop}`, '    reads F:\\, writes F:\\*.locked', '    deletes the shadow copies') : webby ? term('w3wp.exe', '  cmd.exe /c whoami', '  cmd.exe /c dir', `  powershell.exe  loads from ${ip}`) : term('outlook.exe', `  ${app}  "${file}"`, '    powershell.exe -w hidden', `      connects to ${ip}`, `      writes ${drop}, starts it`) },
      { name: `Who is ${ip}?`, key: !lock, show: table(['Source', 'Says'], ['Reputation', `bad, ${r.int(12, 90)} reports`], ['Known to us', 'no']) },
      { name: 'Is something planned?', key: lock, show: note('Changes today', { [c.name]: 'none' }) },
      ...(lock ? [{ name: 'Does it also happen on other PCs?', show: table(['Device', 'Files'], [pcName, String(files)], ['all others', '0, so far']) }] : [{ name: 'Who else?', show: table(['What', 'Where'], webby ? ['the same page', 'only here'] : ['the same mail', `${r.int(3, 15)} others`]) }]),
    ],
    verdict: 'true',
    severity: lock ? 'critical' : 'high',
    acts: [
      [`Isolate ${webby ? 'the server' : 'the PC'}, leave it switched on`, true, 'Door shut, light on.'],
      lock ? ['Disconnect the backup, and wake up level 2', true, 'The backup stands on his list as well.'] : [`Block ${ip} for all customers`, true, 'It will not be the only one that calls there.'],
      ...(level > 1 ? ([lock ? ['Check the network drives F: and S: from another device', true, 'They hang on the server, and others work with them.'] : webby ? ['Tell the customer: the website is off until the hole is found', true, 'He would rather hear it from you than from his customers.'] : ['Take the mail out of the other inboxes', true, 'Before the next one opens it.']] as [string, boolean, string][]) : []),
      ['Restart and see if it is gone', false, 'It comes back, and the memory is empty.'],
      [`Delete ${lock || !webby ? drop : 'cmd.exe'} and close it`, false, 'That is only the fruit, not the tree. And the evidence is gone.'],
    ],
    why: lock ? 'A program is locking files and deleting the copies. That is ransomware.' : webby ? 'Through a hole in the website somebody is giving commands on the server.' : `The macro in ${file} fetched a program and started it.`,
    after: thanks(r),
  };
};

/* --------------------------------------------------------------- mails */

type Post = [from: string, address: string, subject: string, body: string, act: 'Phishing' | 'Spam' | 'Fine', why: string];
const mails = (r: Rng, level: Level): InboxJob => {
  const c = r.pick(CLIENTS);
  const p = filipino(r);
  let boss = filipino(r);
  while (boss.first === p.first) boss = filipino(r);
  let seller = filipino(r);
  while (seller.first === p.first || seller.first === boss.first) seller = filipino(r);
  const n = r.int(1000, 9999);
  const pool: Post[] = [
    ['Microsoft 365', `no-reply@micros0ft-${r.pick(['help', 'team', 'login'])}.example`, 'Your password expires today', 'Click here to keep your current password. Otherwise your mailbox will be deleted at 18:00.', 'Phishing', 'A zero in the name, hurry, and a link to keep something that never expires.'],
    [boss.name, `${boss.first.toLowerCase()}.${boss.last.toLowerCase()}.office@mailbox.example`, 'Are you at your desk?', 'I need your help with something discreet. Please do not call, I am in a meeting. Reply here.', 'Phishing', 'A free mailbox, secrecy, and "do not call". There is no link in it, and still it is the most expensive one.'],
    ['Bilis Parcel', `track@parcel-${r.int(10, 99)}.example`, 'Your parcel is on hold', `A fee of 48 pesos is open. Pay here within 12 hours. No. PH${n}`, 'Phishing', 'It is not about the 48 pesos. It is about your card number.'],
    [`${seller.name}, supplier`, `${seller.first.toLowerCase()}@sugbo-paper.example`, 'New bank account', 'Please note: from today we have a new account. Kindly use only this one for the open invoices.', 'Phishing', 'The address is real, perhaps the mailbox was taken over. New account? Call, at the known number.'],
    ['HR', `hr@${c.domain.replace('.example', '-hr.example')}`, 'Salary table 2026', 'The new salary table for all employees is attached: Salaries_2026.xlsm', 'Phishing', 'Another domain than yours, a file with macros, and curiosity.'],
    ['IT Service', `service@${c.domain}.secure-check.example`, 'Security check', `Dear employee, please confirm your account: https://${c.domain}.secure-check.example/login`, 'Phishing', 'Your name stands in front, but the domain is secure-check.example.'],
    ['Coffee Paradise', 'news@coffee-paradise.example', '20 percent off all beans', 'Only this week! You receive this mail because you ordered from us in 2023. Unsubscribe at the bottom.', 'Spam', 'Annoying, but honest. Advertising from a shop that you know.'],
    ['Webinar World', 'hello@webinar-world.example', 'Last seats: become a leader in 3 days!', 'Hi! Your future begins now. Register for our free webinar.', 'Spam', 'Nobody is trying to break in. They only want your attention.'],
    ['Golden Luck', 'win@golden-luck.example', 'You could be a winner', 'Play now and get 100 free spins!!!', 'Spam', 'Advertising for gambling. Into the bin.'],
    [boss.name, `${boss.first.toLowerCase()}@${c.domain}`, 'Minutes from yesterday', 'Hi all, here are the minutes. The next meeting is on Thursday at 10, room 2.', 'Fine', 'The own domain, expected, no hurry, no link.'],
    ['Marge, Halo-Halo Networks', 'marge@halohalo.example', 'Tuesday, 21:00: short break', 'On Tuesday evening the internet will be gone for ten minutes. You do not have to do anything. Questions: 555 0100.', 'Fine', 'Announced, wants nothing from you, and there is a number that you know.'],
    [p.name, `${p.first.toLowerCase()}@${c.domain}`, 'Cake in the kitchen', 'It is my birthday! First come, first served.', 'Fine', 'The most genuine mail of the day. Run.'],
    ['Suki Stores', 'orders@suki.example', `Your order ${n}`, 'Thank you for your order. It will arrive on Friday between 9 and 12. You can find the invoice in your customer account.', 'Fine', 'No link to log in, no attachment. If you are not sure: open the account yourself.'],
    ['Bank', 'info@bdp-bank.example', 'Your monthly statement is ready', 'Your statement for March is in the app. We never send links to log in.', 'Fine', 'It wants nothing. And it even says what a real bank never does.'],
    ['Pirma Online', `sign@pirma-online-${r.int(100, 999)}.example`, 'You have a document to sign', 'Contract_final.pdf is waiting for your signature. It expires in 2 hours.', 'Phishing', 'Nobody has announced a contract, and the number in the domain does not belong there.'],
  ];
  const first = (['Phishing', 'Spam', 'Fine'] as const).map((k) => r.pick(pool.filter((x) => x[4] === k)));
  const list = r.shuffle([...first, ...some(r, pool.filter((x) => !first.includes(x)), 2 + level)]);
  return {
    kind: 'inbox',
    id: 'sec-f',
    title: `${list.length} mails that somebody found strange`,
    who: r.pick(['dax', 'sol'] as const),
    brief: r.pick([`People at ${c.name} have pressed the button "This is strange". That is great. Now somebody has to say what it was.`, `${c.name} has reported mails. Look at the address behind the name, always.`, 'Real, annoying or dangerous? For each one a person is waiting for an answer.']),
    minutes: 3 + level,
    learn: 'sec-head',
    rules: ['Phishing: somebody wants a password, money, or to get in', 'Spam: annoying advertising', `Fine: real. The own domain is ${c.domain}`],
    acts: ['Phishing', 'Spam', 'Fine'],
    mails: list.map(([from, address, subject, body, act, why]) => ({ from, address, subject, body, act, why })),
    after: r.pick(['I have answered all of them. With "thank you" at the beginning. Always.', 'One of them has asked if the cake is real. It was. It is gone.', 'If they keep reporting like this, we can go home at some point.']),
  };
};

/* ------------------------------------------------------ rattling doors */

const doors = (r: Rng, level: Level): LogsJob => {
  const c = r.pick(CLIENTS);
  const users = some(r, ['ana', 'ben', 'cora', 'dan', 'ella', 'fred', 'gina', 'hans', 'ina', 'jun', 'kim', 'leo', 'mila', 'noel'], 9);
  const spray = r.next() < 0.5;
  const bad = badIp(r);
  let other = badIp(r);
  while (other === bad) other = badIp(r);
  const victim = r.pick(users);
  const inside = (i: number) => `10.${c.net}.1.${20 + i}`;
  let t = r.int(0, 22 * 60) * 60 + r.int(0, 59);
  const rows: LogRow[] = [];
  const put = (src: string, user: string, result: string, agent: string) => {
    t += r.int(4, 40);
    rows.push({ time: `${two(Math.floor(t / 3600) % 24)}:${two(Math.floor(t / 60) % 60)}:${two(t % 60)}`, src, user, result, agent });
  };
  const n = 5 + level;
  const noise = () => {
    const i = r.int(0, users.length - 1);
    put(inside(i), users[i]!, 'success', r.pick(['Edge', 'Chrome']));
  };
  // Somebody who has only mistyped, so that not every "fail" counts.
  const clumsy = r.pick(users.filter((u) => u !== victim));
  const k = users.indexOf(clumsy);
  noise();
  const order = r.shuffle(users.filter((u) => u !== victim)).slice(0, n - 1);
  const tries = spray ? [...order.slice(0, -1), victim, order.at(-1)!] : Array.from({ length: n }, () => victim);
  tries.forEach((u, i) => {
    const hit = spray ? u === victim : i === n - 1;
    put(bad, u, hit ? 'success' : 'fail', 'python');
    if (r.next() < 0.3) noise();
    if (i === 2) put(inside(k), clumsy, 'fail', 'Edge'), put(inside(k), clumsy, 'success', 'Edge');
    if (level > 1 && i === 3) put(other, users[0]!, 'fail', 'curl');
  });
  if (level > 1) noise();
  const good = rows.find((x) => x.src === bad && x.result === 'success')!;
  const fails = rows.filter((x) => x.src === bad && x.result === 'fail').length;
  const goals: LogsJob['goals'] = [
    { text: 'Which address is trying again and again?', is: [bad], hint: 'result=fail, and count by "src".', why: `${bad}, with a program instead of a browser` },
    { text: 'With which account did it get in?', is: [victim], hint: `src=${bad} result=success`, why: `${victim}. Now everything that this account does is suspicious` },
    { text: 'How many failed tries does this address have?', is: [String(fails)], hint: `src=${bad} result=fail, count the lines.`, why: `${fails}. And one that worked` },
    { text: 'One account many times, or many accounts once each? one or many', is: spray ? ['many', 'many accounts'] : ['one', 'one account'], hint: 'Look at the column "user" of this address.', why: spray ? 'Many accounts, one password: password spraying. Nobody gets locked, nobody notices' : 'One account, many passwords: brute force. A second factor would have stopped it' },
  ];
  if (level > 1) goals.push({ text: `${clumsy} failed once as well. Is that part of the attack? yes or no`, is: ['no', 'n', 'hindi'], hint: 'From where, with which program, and did it work right afterwards?', why: 'From the office, with Edge, and the next try was right. Fat fingers' });
  if (level > 2) goals.push({ text: 'At what time did the stranger get in? Like 09:14', is: [good.time.slice(0, 5), good.time], hint: 'The row with success for this address.', why: `${good.time}. From here on you look at everything` });
  return {
    kind: 'logs',
    id: 'sec-f',
    title: r.pick([`${c.name}: somebody is rattling`, 'Many wrong ones, one right one', `Logins at ${c.name}`, 'The one line that counts']).slice(0, 48),
    who: r.pick(['mika', 'dax'] as const),
    brief: r.pick(['No alert, only a bad feeling. Count by address, then you see it.', `${c.name}, the logins of the last minutes. Did somebody get in who should not?`, 'Do not count the wrong ones. Look for the right one from the wrong place.']),
    minutes: 4 + level,
    level,
    learn: spray ? 'sec-query' : 'sec-linux',
    fields: ['src', 'user', 'result', 'agent'],
    rows,
    goals,
    after: r.pick([`${victim} has a new password and a second factor now.`, 'Address blocked, account cleaned. He will try next door. So I have told next door.', 'One line out of all of them. You have found it. That is the whole job.']),
  };
};

/* ------------------------------------------------- the back of a mail */

const header = (r: Rng, level: Level): HuntJob => {
  const c = r.pick(CLIENTS);
  const p = filipino(r);
  const brand = r.pick([['BDP Bank', 'bdp-bank'], ['Bilis Parcel', 'bilisparcel'], ['Microsoft', 'microsoft'], ['Lantern Internet', 'lantern'], ['Suki Stores', 'suki']] as [string, string][]);
  const real = `${brand[1]}.example`;
  const evil = r.pick([`${brand[1]}.verify-${r.int(10, 99)}.example`, `${brand[1]}-support-${r.int(10, 99)}.example`, `${brand[1]}.account-help.example`]);
  const end = evil.split('.').slice(-2).join('.');
  const free = `${brand[1]}.desk${r.int(10, 99)}@mailbox.example`;
  const time = `${two(r.int(8, 17))}:${two(r.int(10, 59))}`;
  // Two kinds of forgers: one has bought a domain that looks right, the other writes the real address on the envelope.
  const forged = r.next() < 0.5;
  const parts: [line: string, why?: string][] = [
    [`Received: by mx.${c.domain}, ${time}`],
    forged ? [`Received: from unknown (${badIp(r)})`, `A server without a name. ${brand[0]} has a proper one.`] : [`Received: from mail.${evil} (${badIp(r)})`, `The server belongs to ${end}, not to ${real}.`],
    forged ? [`Authentication-Results: ${r.pick(['spf=fail dkim=none dmarc=fail', 'spf=softfail dkim=fail dmarc=fail'])}`, 'The checks for forged senders have failed. Somebody has only written the address on it.'] : ['Authentication-Results: spf=pass dkim=pass dmarc=pass'],
    forged ? [`From: "${brand[0]}" <alert@${real}>`] : [`From: "${brand[0]} Security" <alert@${evil}>`, `The name can be anything. The domain is ${end}.`],
    ...(forged || level > 1 ? ([[`Reply-To: ${free}`, 'The answer goes to a free mailbox.']] as [string, string][]) : []),
    [`To: ${p.first.toLowerCase()}@${c.domain}`],
    [`Subject: ${r.pick(['Unusual activity', 'Your account', 'Action required', 'Document for you'])}`],
    ['MIME-Version: 1.0'],
    ['Content-Type: text/html; charset=utf-8'],
    ...(level > 2 ? ([[`Attachment: ${r.pick(['statement', 'invoice', 'form'])}_${r.int(100, 999)}.${r.pick(['pdf.exe', 'docm', 'html'])}`, 'A program, a file with macros, or a page to log in, dressed up as a document.']] as [string, string][]) : []),
    [`Link: https://${evil}/${r.pick(['login', 'unlock', 'confirm'])}`, `The link leads to ${end}.`],
  ];
  return {
    kind: 'hunt',
    id: 'sec-f',
    title: `"${brand[0]}" writes to ${p.first}`.slice(0, 48),
    who: r.pick(['dax', 'sol'] as const),
    brief: `${r.pick([`${p.first} from ${c.name} has a strange feeling. What in the header proves it?`, 'Read the back of the envelope. Which lines give it away?', `Real or not? ${p.first} would like to know it exactly, with reasons.`])} The real domain of ${brand[0]} is ${real}.`,
    minutes: 3 + level,
    learn: forged ? 'sec-three' : 'sec-head',
    ask: `${['', '', '', 'Three', 'Four', 'Five', 'Six'][parts.filter((x) => x[1]).length]} lines give the forger away. Tap them.`,
    lines: parts.map((x) => x[0]),
    wrong: parts.flatMap(([, why], i) => (why ? [{ at: i, why }] : [])),
    after: forged
      ? r.pick(['The address in front was right, and still it was forged. That is what the three checks are for.', `I have written to ${p.first}: "Your feeling was right." Now ${p.she ? 'she' : 'he'} reports everything.`, `And ${brand[0]} should finally tell the world to throw forged ones away. I will write to them.`])
      : r.pick(['"pass" only says: it really comes from this domain. Only it is the wrong domain.', 'Blocked for all customers. Next envelope.', 'With reasons, like in a textbook. I will use it for the training.']),
  };
};

/* ----------------------------------------------------- what comes first */

type Hole = [subject: string, body: string, act: 0 | 1 | 2 | 3, why: string, also?: 0 | 1 | 2 | 3];
const HOLES: Hole[] = [
  ['Firewall, 9.8', 'On the internet. On the KEV list since yesterday. Update available.', 0, 'The thieves already have the manual, and it stands at the street.'],
  ['VPN gateway, 7.5', 'On the internet. Is being attacked worldwide. Update available.', 0, 'Not the highest number, but the one with somebody at the door.'],
  ['Mail server, 8.8', 'On the internet. Instructions for the attack are public. Update available.', 0, 'Public instructions, reachable. Tonight somebody tries it.'],
  ['Web shop, 9.1', 'On the internet. Already used by attackers against other shops.', 0, 'If the shop next door was hit yesterday, it is your turn today.'],
  ['File server, 8.8', 'Only reachable from inside. Update available. No attacks known.', 1, 'Severe and important. But first he has to get into the house.', 0],
  ['PDF reader on all PCs, 7.8', 'Needs a prepared file. No attacks known so far.', 1, 'People open PDFs all day. Soon, but not tonight.', 2],
  ['Domain controller, 8.1', 'Only internal. Update available, needs a restart.', 1, 'The heart of the network. This week, in the evening, with a plan.', 0],
  ['Browser on all PCs, 8.3', 'Update available, installs itself after a restart. No attacks known.', 1, 'Everybody uses it all day. Ask them to restart, this week.', 0],
  ['Printer on the second floor, 5.3', 'Internal, old software, no attacks known.', 2, 'With the next monthly update.'],
  ['Screen in the lobby, 4.8', 'In its own network, shows the weather.', 2, 'The worst that can happen is wrong weather.', 3],
  ['Phone system, 6.1', 'Internal, only with a login. Update available.', 2, 'Medium, internal, with a login. It can wait for the monthly date.', 1],
  ['Coffee machine with WiFi, 4.0', 'In the network for guests.', 2, 'As long as it makes coffee and sees nothing.', 3],
  ['Server "old-crm", 9.8', 'Last login 2021. The maker does not exist any more.', 3, 'Nobody needs it, nobody repairs it. Off.'],
  ['Fax server, 8.1', 'The fax was abolished two years ago.', 3, 'It is only still running because nobody has pulled the plug.'],
  ['Test server, 7.2', 'Nobody knows what it was tested for.', 3, 'Ask around for a day, then off.'],
  ['Windows 7 PC in the storage, 9.3', 'Is switched on, nobody uses it. No updates since 2020.', 3, 'Unused and full of holes. Off, and out of the network.'],
];
const PLAN = ['Today', 'This week', 'Next monthly update', 'Switch it off'];
const patches = (r: Rng, level: Level): InboxJob => {
  const c = r.pick(CLIENTS);
  const first = [0, 1, 2, 3].map((k) => r.pick(HOLES.filter((x) => x[2] === k)));
  const list = r.shuffle([...first, ...some(r, HOLES.filter((x) => !first.includes(x)), level)]);
  return {
    kind: 'inbox',
    id: 'sec-f',
    title: `Scan at ${c.name}: ${list.length} of ${r.int(80, 900)}`.slice(0, 48),
    who: r.pick(['dax', 'sol'] as const),
    brief: r.pick(['The scan is finished. Marge cannot do everything today. What comes first? And do not just sort by the number.', `${c.name} asks: "What do we have to do first?" They do not want a list. They want an answer.`, 'Holes, holes, holes. Who is standing in front of which one?']),
    minutes: 3 + level,
    learn: 'sec-patch',
    rules: ['Today: reachable from the internet, and already used by attackers', 'This week: severe and important, but only from inside', 'Next monthly update: everything else', 'Switch it off: nobody needs it any more'],
    acts: PLAN,
    mails: list.map(([subject, body, act, why, also]) => ({ from: 'Scan', subject, body, act: PLAN[act]!, ...(also !== undefined ? { also: [PLAN[also]!] } : {}), why })),
    after: r.pick(['Marge has said: "Finally an order that I can live with."', 'And one thing less that uses electricity.', 'In the right order, with a reason for each one. And Marge can go home on time.']),
  };
};

/* ----------------------------------------------------- lookalikes */

const REAL = ['klinikamabuti', 'suki', 'halohalo', 'mabuhayprint', 'baonlunch', 'isladive', 'timbatrading', 'bukideggs', 'bilisparcel', 'lantern', 'sanroque', 'microsoft'];
const lookalike = (r: Rng, level: Level): HuntJob => {
  const n = 5 + level;
  const base = some(r, REAL, n);
  const bad = some(r, base, 1 + level);
  const wrong: { at: number; why: string }[] = [];
  const lines = base.map((x, i) => {
    if (!bad.includes(x)) return r.pick([`https://${x}.example`, `https://www.${x}.example/help`, `https://${x}.example/login`, `https://shop.${x}.example`]);
    const tricks: [string, string][] = [
      [`https://${x}.example.${r.pick(['login-check', 'secure-page', 'my-account'])}.example`, 'The real name stands in front. What counts is the end.'],
      [`https://${x.slice(0, 4)}-${x.slice(4) || 'ph'}.example/login`, 'A hyphen that does not belong there. Another domain, another owner.'],
      [`https://${x}-${r.pick(['support', 'verify', 'online', 'bonus'])}.example`, 'A word glued to the name. Everybody can register that.'],
      ...(/[oil]/.test(x) ? ([[`https://${x.replace(/o/, '0').replace(/^([^0]*)[il]/, (m) => (x.includes('o') ? m : m.slice(0, -1) + '1'))}.example`, 'A digit instead of a letter.']] as [string, string][]) : []),
      ...(x.includes('m') ? ([[`https://${x.replace('m', 'rn')}.example`, 'r and n, close together, look like an m.']] as [string, string][]) : []),
    ];
    const [t, why] = r.pick(tricks.filter(([a]) => a !== `https://${x}.example`));
    wrong.push({ at: i, why });
    return t;
  });
  return {
    kind: 'hunt',
    id: 'sec-f',
    title: `${n} addresses, some of them lie`,
    who: r.pick(['dax', 'sol'] as const),
    brief: r.pick(['From the log of today. The real companies all have one simple name and .example at the end. Which ones are only dressed up?', 'For the training next week: which of these would you not click?', 'Letter by letter, please. He is counting on you being in a hurry.']),
    minutes: 3 + (level > 1 ? 1 : 0),
    learn: 'sec-head',
    ask: `${['', '', 'Two', 'Three', 'Four'][wrong.length]} of them are fakes. Tap them.`,
    source: { look: 'note', head: 'The real names', text: [some(r, base, n).map((x) => `${x}.example`).join(', ')] },
    lines,
    wrong,
    after: r.pick(['Blocked. And tomorrow he will register new ones. It costs him 200 pesos.', 'You read like my old English teacher. That is a compliment.', 'I would have fallen for one of them. I will not say which one.']),
  };
};

/* ---------------------------------------------------- searches with holes */

const query = (r: Rng, level: Level): BlankJob => {
  const c = r.pick(CLIENTS);
  const id = c.domain.split('.')[0]!;
  const user = filipino(r).first.toLowerCase();
  const ip = badIp(r);
  const n = r.pick([5, 8, 10, 15, 20]);
  const count = (x: string, hint: string): BlankJob['gaps'][number] => ({ hint, options: [[x, 1, 'One line for each'], ['colour', 0, 'There is no such field'], ['everything', 0, 'Then you have a million lines again']] });
  const more: BlankJob['gaps'][number] = { hint: `More than ${n}`, options: [['>', 1, 'Only the big ones stay'], ['<', 0, 'Then only the harmless ones stay'], ['=', 0, `Exactly ${n}, and with ${n + 1} you look away?`]] };
  const [title, file, code, gaps, runs, brief, learn] = r.pick([
    ['Who fails the most?', 'fails.txt', `index=logins customer=${id} result={{1}}\n| stats count by {{2}}\n| where count {{3}} ${n}\n| {{4}} - count`, [{ hint: 'Only the ones that did not work', accept: ['fail'], why: 'result=fail' }, count('src', 'One line for each address'), more, { hint: 'The biggest one on top', accept: ['sort'], why: 'sort - count: from big to small' }], [[`last 24 hours`, `src            count\n${ip}     ${n * 9}\n10.${c.net}.1.31      ${n + 1}`]], 'I want to know from where somebody is trying to get in. In one table, the biggest on top.', 'sec-query'],
    [`What did "${user}" do?`, 'user.txt', `index=* {{1}}=${user} earliest="{{2}}"\n| table _time, src, {{3}}\n| sort {{4}}`, [{ hint: 'The field with the name of the account', accept: ['user'], why: `user=${user}` }, { hint: 'The account was taken over at 09:21. From when on do you look?', options: [['09:21', 1, 'From the moment that he was inside'], ['17:00', 0, 'Then you miss the best part'], ['tomorrow', 0, 'The log does not know the future']] }, { hint: 'What exactly was done?', options: [['action', 1, 'login, rule, download ...'], ['weather', 0, 'Interesting, but not here'], ['password', 0, 'It does not stand there, and that is good']] }, { hint: 'In the order in which it happened', options: [['_time', 1, 'From the first to the last step'], ['- src', 0, 'Sorted by address the story falls to pieces'], ['random', 0, 'Please not']] }], [['since the takeover', `09:21  login ok      ${ip}\n09:24  new mail rule ${ip}\n09:30  212 mails     ${ip}`]], 'His account was taken over at 09:21. I need the story, line by line, from that moment on.', 'sec-clock'],
    ['One address, many people', 'spray.txt', `index=logins customer=${id} result=fail\n| stats distinct_count({{1}}) as people {{2}} src\n| where people {{3}} ${n}\n\n# Did it get in?\nindex=logins src=${ip} result={{4}}`, [{ hint: 'Different ... from the same address', options: [['user', 1, 'Many different users, one try each'], ['src', 0, 'That is what you group by'], ['result', 0, 'There are only two of them']] }, { hint: 'One line for each address', accept: ['by'], why: 'by src, like GROUP BY' }, more, { hint: 'And now the ones that worked', accept: ['success', 'ok'], why: 'The single yes after all the no' }], [['last 24 hours', `src            people\n${ip}     ${n * 4}\n\n1 result: ${user}, 14:02`]], 'Nobody was locked out, and still I have a bad feeling. Count people, not tries.', 'sec-query'],
    ['Who has called there?', 'dns.txt', `index={{1}} query="*parcel-ph.example"\n| stats count, min(_time) as {{2}} by src\n\n# And who has typed something in?\nindex=proxy url="*parcel-ph.example*" {{3}}=POST\n| table _time, src, {{4}}`, [{ hint: 'In which log stand the questions for names?', options: [['dns', 1, 'Whoever wanted to go there asked for the address first'], ['printer', 0, 'It prints'], ['badge', 0, 'That is the door of the building']] }, { hint: 'The earliest time. How do you want to call this column?', options: [['first', 1, 'min(_time): when it happened for the first time'], ['last', 0, 'That would be max(_time)'], ['maybe', 0, 'A search does not know maybe']] }, { hint: 'Whoever sends a form uses POST. Which field is that?', options: [['method', 1, 'GET looks, POST sends something'], ['mood', 0, 'Bad, probably'], ['size', 0, 'That is a number']] }, { hint: 'Whom do you have to call?', accept: ['user'], why: 'The name of the person' }], [['today', `src          count first\n10.${c.net}.1.24      3 10:06\n10.${c.net}.1.40      1 10:09\n\n10:09  10.${c.net}.1.40  ${user}`]], `The fake parcel page. Who was there, and who has typed something in? ${c.name} is waiting.`, 'sec-wave'],
  ] as [string, string, string, BlankJob['gaps'], [string, string][], string, string][]);
  return {
    kind: 'blank',
    id: 'sec-f',
    title,
    who: 'mika',
    brief,
    minutes: 4 + level,
    level,
    learn,
    lang: 'Search',
    file,
    code,
    gaps,
    runs: runs.map(([ask, out]) => ({ ask, out, gaps: [1, 2, 3, 4], bad: 'Nothing, or far too much. Read the hint of the gap that is marked.' })),
    after: r.pick(['Forty seconds. By hand it would have been Friday.', 'I will save this search. With your name on it.', 'From a million lines to three. That is what I call a diet.']),
  };
};

/* -------------------------------------------------------- write it down */

const noteFor = (r: Rng, level: Level): WriteJob => {
  const c = r.pick(CLIENTS);
  const p = filipino(r);
  const ip = badIp(r);
  const t = r.int(8 * 60, 20 * 60);
  const k = r.int(0, 2);
  const user = `${p.first.toLowerCase()}@${c.domain}`;
  const pcName = `${c.short}-PC-${two(r.int(1, 60))}`;
  const cases = [
    { what: `Mailbox ${user} taken over at ${clock(t)} Manila, from ${ip}. Thrown out at ${clock(t + 9)}.`, bad: `Something with ${p.first}'s mail.`, how: `Password typed into a fake page at ${clock(t - 2)}. No second factor.`, done: 'Sessions ended, new password by phone, mail rule deleted, page blocked.', open: 'Who else got the mail? And were attachments downloaded?', say: `The mailbox of ${p.first} was taken over, and you have already thrown him out` },
    { what: `${pcName} (${p.first}): macro started PowerShell at ${clock(t)} Manila, contact to ${ip}. Isolated at ${clock(t + 3)}, still switched on.`, bad: 'Virus on a PC.', how: `Attachment "Invoice_${r.int(1000, 9999)}.docm" from a mail, received at ${clock(t - 6)}.`, done: `PC isolated, ${ip} blocked for all customers, mail removed from the other inboxes.`, open: 'The memory has not been saved yet. Did it already move on to other devices?', say: `On the PC of ${p.first} a macro started PowerShell. The PC is isolated` },
    { what: `${r.int(200, 900)} failed logins from ${ip} between ${clock(t)} and ${clock(t + 20)} Manila. One success at ${clock(t + 14)}: ${user}.`, bad: 'Many failed logins, one ok.', how: 'Password spraying: one password for all accounts. The account had no second factor.', done: `Account locked, ${ip} blocked, ${p.first} informed by phone.`, open: `What did the account do between ${clock(t + 14)} and ${clock(t + 25)}?`, say: `Somebody tried one password on everybody and got into the account of ${p.first}` },
  ] as const;
  const x = cases[k]!;
  const slots: WriteJob['slots'] = [
    { ask: 'What happened?', options: [[x.what, 1, 'What, who, when, from where, and how it stands now.'], [x.bad, 0.1, 'In three weeks nobody knows any more what that was.'], ['See alert.', 0.2, 'The alert says what the machine thought. Not what you found out.']] },
    { ask: 'How did he get in?', options: [[x.how, 1, 'The door, and why it was open.'], [`${p.first} was careless.`, 0, 'That is a judgment, not a cause.'], ['Unknown.', 0.3, 'You do know it. If you really did not: then it would be the right word.']] },
    { ask: 'What have you done?', options: [[x.done, 1, 'The next one does not have to do it again.'], ['Everything according to the plan.', 0.2, 'Which steps?'], ['Closed.', 0.1, 'What exactly?']] },
    ...(level > 1 ? [{ ask: 'What is still open?', options: [[x.open, 1, 'The most valuable line. That is where Mika begins.'], ['Nothing.', 0.1, 'Are you sure? There is always something.'], ['I do not know.', 0.3, 'Then write WHAT you do not know.']] as [string, number, string][] }] : []),
    ...(level > 2 ? [{ ask: 'What does the customer hear?', options: [['We noticed it, stopped it, and are checking what was seen. Next message at the end of the hour.', 1, 'Honest, short, with a time.'], ['Everything is fine.', 0, 'You do not know that yet.'], ['There was a T1078 with initial access over T1566.', 0.1, 'Mika understands that. The customer hangs up.']] as [string, number, string][] }] : []),
  ];
  return {
    kind: 'write',
    id: 'sec-f',
    title: `Ticket for ${c.name}`,
    who: r.pick(['mika', 'dax'] as const),
    brief: `${c.name}. ${x.say}. ${r.pick(['Now write it down, so that others can go on with it.', 'My shift begins in five minutes. I only read, I do not ask.', 'If it does not stand in the ticket, it did not happen.'])}`,
    minutes: 3 + level,
    learn: 'sec-esc',
    medium: 'note',
    to: 'Ticket, level 2',
    slots,
    after: r.pick(['Read once, understood everything.', 'I knew where to go on right away. Thank you.', 'I have used it for the report. Word for word.']),
  };
};

const fam = (id: string, name: string, line: string, make: Family['make'], from?: number): Family => ({ id: `sec-f-${id}`, name, line, ...(from ? { from } : {}), make: (r, level) => ({ ...make(r, level), id: `sec-f-${id}` }) });
export const families: Family[] = [
  fam('login', 'Is that really her?', 'Strange logins: a trip, a VPN, or a thief', signin),
  fam('mail', 'This is strange', 'Mails that people have reported', mails),
  fam('edr', 'Who has started whom?', 'Programs with strange parents', edr),
  fam('doors', 'Rattling at the door', 'Many wrong passwords, one right one', doors),
  fam('fake', 'Letter by letter', 'Addresses that are only dressed up', lookalike),
  fam('head', 'The back of the envelope', 'Headers that give the forger away', header),
  fam('patch', 'What comes first?', 'Holes, and too few hands', patches, 2),
  fam('note', 'Write it down', 'Tickets that others can work with', noteFor, 2),
  fam('query', 'Ask the haystack', 'Searches with holes in them', query, 3),
];
