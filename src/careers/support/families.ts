import type { Rng } from '../../game/engine/rng';
import { goodSecret } from '../../work/rig';
import type { EncodeJob, InboxJob, LogRow, LogsJob, MatchJob, SetupJob } from '../../work/types';
import { digits, filipino, some } from '../shared/names';
import type { Family } from '../types';

type Level = 1 | 2 | 3;
const PLACES = ['Malabon', 'Pasig', 'Cebu', 'Davao', 'Iloilo', 'Baguio', 'Laguna', 'Batangas', 'Tarlac', 'Bacolod'];

/* --------------------------------------------------------------- router */

const router = (r: Rng, level: Level): SetupJob => {
  const place = r.pick(PLACES);
  const user = `halohalo-${place.toLowerCase()}@koneksyon`;
  const pass = `${r.pick(['Tilapia', 'Kamote', 'Bangus', 'Calamansi', 'Pandesal', 'Jeepney'])}-${digits(r, 2)}-${r.pick(['Rain', 'Moon', 'Rice', 'Stone', 'Wind'])}`;
  const ssid = `HaloHalo-${place}`;
  const from = r.pick([50, 100, 120]);
  const to = from + r.pick([50, 79, 99]);
  const printer = r.int(5, 40);
  const goals: SetupJob['goals'] = [
    { text: 'Sign in to the router', hint: 'The sticker: admin, admin.', done: (v) => !!v.in },
    { text: 'Connect it with the data of the provider', hint: 'Page "Internet": PPPoE, user name, password, save.', done: (v) => !!v.online },
    { text: `Wi-Fi: name ${ssid}, WPA2 and WPA3, at least 14 characters as a password`, hint: 'Page "Wi-Fi". Then save.', done: (v) => v.ssid === ssid && (v.wpa === 'mix' || v.wpa === 'wpa3') && goodSecret(v.wifipw, 14) },
  ];
  const solution = ['set:user=admin', 'set:pass=admin', 'do:login', 'page:wan', 'set:wan=ppp', `set:pppuser=${user}`, `set:ppppass=${pass}`, 'do:save', 'page:wifi', `set:ssid=${ssid}`, 'set:wpa=mix', 'set:wifipw=Monsoon-over-Manila-7'];
  if (level > 1) {
    goals.push({ text: 'WPS off', hint: 'Page "Wi-Fi", at the bottom.', done: (v) => !v.wps });
    solution.push('set:wps=false');
  }
  solution.push('do:save');
  if (level > 1) {
    goals.push({ text: `Hand out 192.168.1.${from} to 192.168.1.${to}, and the printer always gets 192.168.1.${printer}`, hint: 'Page "Home network".', done: (v) => v.from === `192.168.1.${from}` && v.to === `192.168.1.${to}` && !!v.res && v.resip === `192.168.1.${printer}` });
    solution.push('page:lan', `set:from=192.168.1.${from}`, `set:to=192.168.1.${to}`, `set:resip=192.168.1.${printer}`, 'do:save');
  }
  if (level > 2) {
    goals.push({ text: `A guest Wi-Fi "${place}-Guests" that only gets the internet`, hint: 'Page "Guests": switch, name, password, second switch, save.', done: (v) => !!v.guest && v.gssid === `${place}-Guests` && !!v.giso });
    solution.push('page:guest', 'set:guest=true', `set:gssid=${place}-Guests`, 'set:gpw=buko-pandan-88', 'set:giso=true', 'do:save');
  }
  goals.push({ text: 'A new password for the router, at least 12 characters, and no access from the internet', hint: 'Page "Administration".', done: (v) => goodSecret(v.adminpw) && !v.remote });
  solution.push('page:admin', 'set:newpw=Three-Roosters-And-A-Dog', 'set:remote=false', 'do:save');
  return {
    kind: 'setup',
    id: 'it-f',
    title: `A router for ${place}`,
    who: 'mags',
    brief: r.pick([`${place} opens on Monday. The box is on the table, straight from the factory.`, `The old router in ${place} was hit by lightning. Here is the new one.`, `${place} has moved. New place, new line, new router, same people.`]),
    minutes: 8 + level * 2,
    level,
    learn: 'net-router',
    rig: 'router',
    start: { ispuser: user, isppass: pass },
    paper: { look: 'letter', head: 'Letter from the provider', rows: [['Connection', 'PPPoE'], ['User name', user], ['Password', pass]], foot: 'Sticker on the router: admin, admin' },
    goals,
    solution,
    after: r.pick([`${place} is online. They have sent a photo of the whole team, with thumbs up.`, 'Password into the password manager, then you are finished.', 'You are getting faster. I have hardly finished my coffee.']),
  };
};

/* --------------------------------------------------------------- server */

const server = (r: Rng, level: Level): SetupJob => {
  const lan = `192.168.${r.int(11, 60)}`;
  const own = r.int(2, 9);
  const name = `${r.pick(['SRV', 'HUB', 'BOX', 'CORE'])}0${r.int(1, 9)}`;
  const from = r.pick([50, 60, 100]);
  const to = from + r.pick([50, 100, 120]);
  const ip = `${lan}.${own}`;
  const firm = r.pick(['kariton', 'bayong', 'salakot', 'tsinelas', 'kalabaw', 'bahaykubo']);
  const domain = `corp.${firm}.example`;
  const goals: SetupJob['goals'] = [
    { text: `Fixed address ${ip}, mask 255.255.255.0, gateway ${lan}.1, DNS is the server itself`, hint: 'Page "This server": address "Fixed", four fields, "Apply".', done: (v) => v.net === ip && v.mask === '255.255.255.0' && v.gw === `${lan}.1` && v.dns === ip },
    { text: `The name ${name}, and a restart`, hint: 'New name, "Apply", "Restart".', done: (v) => v.name === name },
    { text: level > 1 ? 'Roles: directory, DNS and DHCP' : 'Roles: directory and DNS', hint: 'Page "Roles".', done: (v) => ['r_ad', 'r_dns', ...(level > 1 ? ['r_dhcp'] : [])].every((x) => String(v.roles).includes(x)) },
    { text: `First domain controller of ${domain}`, hint: 'At the bottom of the page "Roles". The DSRM password needs 12 characters.', done: (v) => !!v.dc && v.domain === domain },
  ];
  const solution = ['set:ipmode=static', `set:ip=${ip}`, 'set:mask=255.255.255.0', `set:gw=${lan}.1`, `set:dns=${ip}`, `set:newname=${name}`, 'do:apply', 'do:restart', 'page:roles', 'set:r_ad=true', 'set:r_dns=true', ...(level > 1 ? ['set:r_dhcp=true'] : []), 'do:addroles', `set:newdomain=${domain}`, 'set:dsrm=Only-In-The-Safe-22', 'do:promote'];
  if (level > 1) {
    goals.push({ text: `DHCP: no longer on the router, from ${lan}.${from} to ${lan}.${to}`, hint: 'Page "DHCP": router off, authorize, four fields, create.', done: (v) => !!v.scope && !v.routerdhcp && v.from === `${lan}.${from}` && v.to === `${lan}.${to}` });
    solution.push('page:dhcp', 'set:routerdhcp=false', 'do:authorize', `set:from=${lan}.${from}`, `set:to=${lan}.${to}`, `set:sgw=${lan}.1`, `set:sdns=${ip}`, 'do:scope');
  }
  if (level > 2) {
    const p = filipino(r);
    const login = `${p.first[0]}${p.last}`.toLowerCase();
    const team = r.pick(['Finance', 'Sales', 'Office', 'Warehouse']);
    goals.push({ text: `OU ${team}, user ${login} with a first password that has to be changed`, hint: 'Page "Users".', done: (v) => String(v.ou).includes(team) && String(v.users).includes(login) && !!v.lastmust });
    solution.push('page:users', `set:newou=${team}`, 'do:mkou', `set:uname=${login}`, 'set:upw=First-Day-2026', 'set:must=true', 'do:mkuser');
  }
  return {
    kind: 'setup',
    id: 'it-f',
    title: `Training room: ${name}`,
    who: 'mags',
    brief: r.pick(['I have wiped the rack in the training room. Again. From the beginning, please.', 'New company, new network, same order. By now you should be able to do it without me.', 'Somebody has renamed a domain controller. So now we begin again. It was not me.']),
    minutes: 9 + level * 2,
    level,
    learn: 'srv-first',
    rig: 'server',
    start: { lan },
    paper: { look: 'note', head: 'Plan', rows: [['Network', `${lan}.0, mask 255.255.255.0`], ['Router', `${lan}.1`], ['Server', `${name}, ${ip}`], ['Domain', domain], ...(level > 1 ? ([['Addresses', `${lan}.${from} to ${lan}.${to}`]] as [string, string][]) : [])] },
    goals,
    solution,
    after: r.pick(['Order kept, nothing forgotten. That is the whole secret.', 'And now I wipe it again. Sorry.', 'Name, number, role, domain. You could sing it.']),
  };
};

/* ----------------------------------------------------------------- heat */

const heat = (r: Rng, level: Level): LogsJob => {
  const kind = r.pick(['paste', 'fan', 'dust', 'fine'] as const);
  const base = r.int(33, 41);
  const top = { paste: 100, fan: 100, dust: 96, fine: r.int(68, 78) }[kind];
  const minutes = [0, 1, 2, 4, 6, 8, 10, 15, 20];
  const limit = kind === 'fine' ? 99 : r.pick(kind === 'fan' ? [2, 4] : [4, 6, 8]);
  const speed = r.pick([4.2, 4.4, 4.6, 4.7]);
  const rows: LogRow[] = minutes.map((m) => {
    const hot = m >= limit;
    const k = Math.min(1, m / (kind === 'fine' ? 8 : limit));
    const temp = hot ? top : Math.round(base + (top - base - (kind === 'fine' ? 0 : 6)) * Math.sqrt(k));
    return { time: `${m} min`, temp: String(m === 0 ? base : temp), ghz: (m === 0 ? 1.2 : hot ? Math.max(1.8, speed - 1.4 - (m - limit) * 0.05) : speed).toFixed(1), fan: String(kind === 'fan' ? 0 : m === 0 ? r.int(580, 720) : kind === 'dust' ? 2900 + r.int(0, 90) : 1900 + r.int(0, 180)), load: m === 0 ? '4' : '100' };
  });
  const max = String(Math.max(...rows.map((x) => Number(x.temp))));
  const goals: LogsJob['goals'] = [
    { text: 'The highest temperature, in degrees?', is: [max, `${max} degrees`], hint: 'The biggest number under "temp".', why: `${max} degrees. ${Number(max) >= 95 ? 'Too much' : 'That is good for full load'}` },
    { text: 'Does the fan turn? yes or no', is: kind === 'fan' ? ['no', 'n', 'hindi'] : ['yes', 'y', 'oo'], hint: 'The column "fan".', why: kind === 'fan' ? 'Zero turns, for the whole time' : kind === 'dust' ? 'At full speed, all the time, and it still does not help' : 'Calmly, as it should' },
    { text: 'Does the processor work slower at some point to protect itself? yes or no', is: kind === 'fine' ? ['no', 'n', 'hindi'] : ['yes', 'y', 'oo'], hint: 'The column "ghz" during full load.', why: kind === 'fine' ? 'The same speed until the end' : `From minute ${limit} on. That is called throttling` },
  ];
  if (level > 1 && kind !== 'fine') goals.push({ text: 'From which minute on does it get slower?', is: [String(limit), `${limit} min`, `minute ${limit}`], hint: 'The first line in which "ghz" falls although "load" is 100.', why: `Minute ${limit}` });
  goals.push({
    text: 'What do you do? Type: hand over, connect fan, clean, or new paste',
    is: { fine: ['hand over', 'handover', 'nothing'], fan: ['connect fan', 'connect the fan', 'fan'], dust: ['clean', 'clean it', 'dust'], paste: ['new paste', 'paste', 'thermal paste'] }[kind],
    hint: kind === 'fan' ? 'A fan with zero turns: is the plug in?' : kind === 'dust' ? 'It is not a new PC. The fan is blowing with all its power, but nothing gets through.' : kind === 'paste' ? 'A new PC. The fan turns normally, but the heat does not get from the chip into the cooler.' : 'Is there anything wrong with it at all?',
    why: { fine: 'Below 80 at full load, no throttling. It is ready', fan: 'The plug of the fan was not on the board. Happens to everybody, once', dust: 'Three years of dust in the cooler. Power off, compressed air, outside', paste: 'Between chip and cooler the paste is missing or dry' }[kind],
  });
  const old = kind === 'dust' || (kind === 'fine' && r.next() < 0.4);
  const pc = `HH-DT-0${r.int(100, 399)}`;
  return {
    kind: 'logs',
    id: 'it-f',
    title: `${pc} has to sweat`,
    who: 'mags',
    brief: `${old ? `${pc}, three years in the hall, back for a check.` : `${pc}, built yesterday, brand new.`} ${r.pick(['Full load for 20 minutes. What do you read?', 'Is it allowed to leave the bench?', 'Read the log, then decide.'])}`,
    minutes: 4 + level,
    level,
    learn: 'set-test',
    fields: ['load', 'temp', 'ghz', 'fan'],
    rows,
    goals,
    after: r.pick(['Sweat now, or tears later. That is what my father said. He was a baker.', 'And that is exactly why nothing leaves this bench without a test.', 'Write the number into the report. In a year you can compare.']),
  };
};

/* ---------------------------------------------------- the list of things */

const list = (r: Rng, level: Level): EncodeJob => {
  const used = new Set<string>();
  const records = Array.from({ length: 1 + level }, () => {
    let tag = '';
    do tag = `${r.pick(['HH-DT', 'HH-LT'])}-0${r.int(100, 499)}`;
    while (used.has(tag));
    used.add(tag);
    const serial = Array.from({ length: 7 }, (_, i) => (i % 3 === 1 ? r.pick('BCDFGHJKLMNPQRTVWXZ'.split('')) : String(r.int(2, 9)))).join('');
    const ram = r.pick([8, 16, 16, 32]);
    const disk = r.int(4, 99);
    const bad = disk < 15;
    const loud = !bad && r.next() < 0.35;
    const lost = level > 1 && r.next() < 0.3;
    const state = bad ? 'Replace' : loud ? 'Repair' : 'Good';
    return {
      paper: { look: 'form' as const, head: `Check, ${r.pick(['1F, dispatch', '2F, sales', '3F, finance', 'gate', 'storage room'])}`, hand: [tag, `S/N ${lost ? `${serial.slice(0, 5)}(${r.pick(['coffee stain', 'torn off', 'smudged'])})` : serial}`, `${ram} GB RAM`, `SSD ${disk} %`, bad ? 'SSD almost dead -> replace' : loud ? `${r.pick(['fan is loud', 'key E is missing', 'loose hinge'])} -> repair` : 'everything fine -> good'] },
      is: { tag, serial: lost ? '?' : serial, ram: String(ram), disk: String(disk), state },
    };
  });
  return {
    kind: 'encode',
    id: 'it-f',
    title: `${records.length} devices for the list`,
    who: 'mags',
    brief: r.pick(['A walk through the house, with a pen. Now into the list with it.', 'The list and reality have not met for a long time. Help them.', 'Exactly as it stands there. A wrong digit, and we look for a laptop that does not exist.']),
    minutes: 3 + records.length * 2,
    level,
    learn: 'care-report',
    form: [
      { id: 'tag', label: 'Asset tag' },
      { id: 'serial', label: 'Serial number' },
      { id: 'ram', label: 'Memory in GB', type: 'number' },
      { id: 'disk', label: 'Health of the SSD in percent', type: 'number' },
      { id: 'state', label: 'Result', type: 'pick', options: ['Good', 'Repair', 'Replace'] },
    ],
    records,
    rules: ['Exactly as it stands there, with all hyphens', 'Cannot be read? Flag it'],
  };
};

/* ------------------------------------------------------ which bin is it */

const THINGS: [string, string, 0 | 1 | 2 | 3, string, (0 | 1 | 2 | 3)?][] = [
  ['Cable tester', 'Works.', 0, 'On the board, next to the pliers.'],
  ['Screwdriver set, complete', 'All 24 bits are there. A miracle.', 0, 'Quickly to its place, before one is missing.'],
  ['New patch cables, 2 m', 'Still in the bag, 20 of them.', 0, 'Sorted by length. Labels outward.'],
  ['Spare power supply for ThinkPads', 'Tested today.', 0, 'Drawer with the label "power supplies".'],
  ['PC with a dead mainboard', 'RAM and SSD are good.', 1, 'Take out the good parts, with the date of the test.'],
  ['Monitor with a broken stand', 'The picture is perfect.', 1, 'With a wall mount it lives on.'],
  ['Laptop with a broken screen', 'Everything else works.', 1, 'With a monitor it becomes the PC of the training room.'],
  ['Old office PC, 8 GB', 'Slow, but healthy. Wiped yesterday.', 1, 'A school would be happy about it. With a new SSD it even flies.'],
  ['Mouse without a left button', 'Nobody knows where it is.', 2, 'E-waste.'],
  ['Router from 2009', 'No updates since 2013.', 2, 'It still works, and that is exactly the danger.'],
  ['Power supply, smells burnt', 'Do not plug it in again.', 2, 'E-waste. And never open it.'],
  ['Three broken headsets', 'All of them only on the right ear.', 2, 'Three right ears do not make a left one.'],
  ['Phone battery, swollen', 'It lifts the display.', 3, 'It can catch fire. Sand, outside, collection point.'],
  ['Hard disk from Payroll, broken', 'Clicks.', 3, 'There are still salaries on it. Destroy it first.'],
  ['USB stick without a label', 'Lay in the elevator.', 3, 'Nobody plugs it in. Never.'],
  ['Toner cartridge that leaks', 'Black fingers, black table, black cat.', 3, 'Into a bag, special waste. And wipe it up with cold water.'],
];
const BINS = ['Its place', 'Use again', 'E-waste', 'Special box'];
const bins = (r: Rng, level: Level): InboxJob => {
  const first = [0, 1, 2, 3].map((k) => r.pick(THINGS.filter((x) => x[2] === k)));
  const all = r.shuffle([...first, ...some(r, THINGS.filter((x) => !first.includes(x)), 1 + level)]);
  return {
    kind: 'inbox',
    id: 'it-f',
    title: `${all.length} things on the bench`,
    who: 'mags',
    brief: r.pick(['Friday, five o\'clock. The bench has disappeared under things.', 'The auditor is coming. She loves empty tables.', 'I was gone for two days. TWO DAYS. What is all of this?']),
    minutes: 3 + level,
    learn: 'care-5s',
    rules: ['Its place: works, and is needed', 'Use again: a part of it is still good', 'E-waste: electronics that are finished', 'Special box: can burn, leak, or contains data'],
    acts: BINS,
    mails: all.map(([subject, body, act, why]) => ({ from: 'Bench', subject, body, act: BINS[act]!, why })),
    after: r.pick(['A place for everything. Even for the cat. She sits on the router, it is warm there.', 'I can see wood again.', 'Now it only has to stay like that until Monday.']),
  };
};

/* --------------------------------------------------------- which driver */

const MAKERS: [string, string, string[]][] = [
  ['VEN_8086', 'Intel', ['network card', 'chipset', 'Wi-Fi card']],
  ['VEN_10EC', 'Realtek', ['sound', 'network card', 'card reader']],
  ['VEN_10DE', 'NVIDIA', ['graphics card']],
  ['VEN_1002', 'AMD', ['graphics card']],
  ['VEN_14E4', 'Broadcom', ['network card of a server']],
  ['VEN_168C', 'Qualcomm Atheros', ['Wi-Fi card']],
  ['VEN_1022', 'AMD', ['chipset']],
  ['VEN_144D', 'Samsung', ['SSD']],
  ['VEN_15B7', 'SanDisk', ['SSD']],
];
const ids = (r: Rng, level: Level): MatchJob => {
  const pool = r.shuffle(MAKERS).filter((m, i, a) => a.findIndex((x) => x[1] === m[1]) === i).slice(0, 4 + (level > 1 ? 1 : 0));
  const right = r.shuffle(pool.map((_, i) => i));
  return {
    kind: 'match',
    id: 'it-f',
    title: 'Unknown device, unknown maker',
    who: 'mags',
    brief: r.pick(['Yellow triangles everywhere. Which driver belongs to which number?', 'The sticker is gone, but the number is always there. Who made what?', 'Before you download anything: who is it at all?']),
    minutes: 3 + level,
    learn: 'set-drivers',
    left: { title: 'Hardware ID', rows: pool.map((m, i) => [`l${i}`, `PCI\\${m[0]}&DEV_${Array.from({ length: 4 }, () => r.pick('0123456789ABCDEF'.split(''))).join('')}`]) },
    right: { title: 'Driver', rows: right.map((i) => [`r${i}`, `${pool[i]![1]}, ${r.pick(pool[i]![2])}`]) },
    pairs: pool.map((_, i) => [`l${i}`, `r${i}`]),
    reasons: [],
    rest: {},
    after: 'VEN is the family name, DEV is the first name. That is how I remember it.',
  };
};

const fam = (id: string, name: string, line: string, make: Family['make']): Family => ({ id: `it-f-${id}`, name, line, make: (r, level) => ({ ...make(r, level), id: `it-f-${id}` }) });
export const BENCH_FAMILIES: Family[] = [
  fam('router', 'Fresh from the box', 'A router becomes a decent one', router),
  fam('server', 'The rack is empty again', 'Name, address, roles, domain', server),
  fam('heat', 'Twenty minutes of sweat', 'Read a stress test and decide', heat),
  fam('ids', 'Unknown device', 'Find the maker by its number', ids),
  fam('list', 'A walk with a pen', 'Notes into the list of devices', list),
  fam('bins', 'Friday on the bench', 'Its place, use again, or away with it', bins),
];
