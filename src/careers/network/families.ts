import type { Rng } from '../../game/engine/rng';
import { type Net, maskOf, netOf, pings, toInt, toIp } from '../../work/net';
import type { CountJob, HuntJob, InboxJob, LogRow, LogsJob, NetJob, WriteJob } from '../../work/types';
import { filipino, some } from '../shared/names';
import type { Family } from '../types';
import { access, addr, gi, kept, names, pc, port, server } from './labs';

type Level = 1 | 2 | 3;
const two = (n: number) => String(n).padStart(2, '0');
const n0 = (n: number) => n.toLocaleString('en-US');
const thanks = (r: Rng) => r.pick(['Runs. I will tell them that it was difficult.', 'Found, repaired, saved. I like the third one best.', 'It is quiet on the phone. The best sound there is.', 'Put it into the documentation. Yes, now.', 'Sir Badong has nodded. That is his highest award.']);
interface Client {
  name: string;
  short: string;
  net: number;
}
const CLIENTS: Client[] = [
  { name: 'Klinika Mabuti', short: 'CLINIC', net: 7 },
  { name: 'Bukid Fresh Eggs', short: 'EGGS', net: 9 },
  { name: 'Suki Stores', short: 'SUKI', net: 12 },
  { name: 'Baon', short: 'BAON', net: 6 },
  { name: 'Mabuhay Printing', short: 'PRINT', net: 15 },
  { name: 'San Roque School', short: 'SCHOOL', net: 20 },
  { name: 'Isla Dive Shop', short: 'DIVE', net: 23 },
  { name: 'Tabo and Timba', short: 'TIMBA', net: 31 },
];
const PEOPLE = ['Counter', 'Office', 'Stock', 'Reception', 'Kitchen', 'Archive', 'Boss', 'Studio'];
const SERVERS = ['Files', 'Printer', 'Cash desk', 'Camera disk'];

/* ------------------------------------------------------------- subnets */

const subnet = (r: Rng, level: Level): CountJob => {
  const bits = level === 1 ? r.int(25, 28) : level === 2 ? r.int(25, 30) : r.int(21, 29);
  const size = 2 ** (32 - bits);
  const base = r.pick([`10.${r.int(1, 99)}.${r.int(0, 250)}`, `192.168.${r.int(0, 250)}`, `172.${r.int(16, 31)}.${r.int(0, 250)}`]);
  // Neither the name nor the broadcast, that would be too easy to see.
  const inside = toIp(toInt(netOf(`${base}.${r.int(0, 255)}`, bits)) + r.int(1, size - 2));
  const net = netOf(inside, bits);
  const start = toInt(net);
  const last = (ip: string) => ip.split('.')[3]!;
  const third = (ip: string) => ip.split('.')[2]!;
  const wide = bits < 24;
  const asks: CountJob['asks'] = [
    { q: `How many addresses does a /${bits} have?`, is: size, hint: `2 to the power of ${32 - bits}. Or count: /24 has 256, and with every step it is ${wide ? 'double' : 'half'}.`, why: `${n0(size)} addresses` },
    { q: 'How many of them can devices use?', is: size - 2, hint: 'Minus the first and the last.', why: `${n0(size)} - 2 = ${n0(size - 2)}` },
    wide
      ? { q: `In which network is ${inside}? The third number of it: ${net.split('.').slice(0, 2).join('.')}.?.0`, is: Number(third(net)), hint: `A /${bits} goes up in steps of ${2 ** (24 - bits)} in the third number.`, why: `${net}/${bits}` }
      : { q: `In which network is ${inside}? Only the last number`, is: Number(last(net)), hint: `Steps of ${size}: 0, ${size}, ${size * 2} ... The biggest one that is not bigger than ${last(inside)}.`, why: `${net}/${bits}` },
    wide
      ? { q: 'And the broadcast address? The third number, the last one is 255', is: Number(third(toIp(start + size - 1))), hint: `The next network begins ${2 ** (24 - bits)} further up. One before that.`, why: toIp(start + size - 1) }
      : { q: 'What is the last number of the broadcast address?', is: Number(last(toIp(start + size - 1))), hint: 'One before the next network.', why: `${toIp(start + size - 1)}` },
  ];
  if (level > 1) asks.push({ q: `The mask, written out. The ${wide ? 'third' : 'last'} number of it`, is: Number(maskOf(bits).split('.')[wide ? 2 : 3]), hint: `256 minus ${wide ? 2 ** (24 - bits) : size}.`, why: maskOf(bits) });
  return {
    kind: 'count',
    id: 'nw-f',
    title: `${inside}/${bits}`,
    who: r.pick(['badong', 'badong', 'marge'] as const),
    brief: r.pick(['No calculator. Well, all right. But only in secret.', 'A customer has written this address on a sticky note. Tell me everything about it.', 'I need this for the plan. In your head, please, then you will be faster in the exam.', 'Next to the coffee machine lies a napkin. You know what that means.']),
    minutes: 4 + level,
    learn: bits < 24 ? 'nw-mask' : 'nw-find',
    paper: { look: 'note', head: 'Address', rows: [['Address', inside], ['Mask', `/${bits}`]] },
    asks,
    after: r.pick(['Correct. The napkin may go into the bin.', 'Right. When I was young we did that with an abacus. No, I am joking. With our fingers.', 'I have checked it. You are faster than me now. Do not tell anybody.']),
  };
};

/* ----------------------------------------------- which mask is enough? */

const MASKS: [bits: number, places: number][] = [[28, 14], [27, 30], [26, 62], [25, 126], [24, 254]];
const masks = (r: Rng, level: Level): InboxJob => {
  const places = some(r, ['The computer room', 'The phones', 'The cameras', 'The guests', 'The warehouse', 'The office', 'The printers', 'The servers', 'The second floor', 'The cash desks', 'The access points', 'The teachers'], 4 + level);
  return {
    kind: 'inbox',
    id: 'nw-f',
    title: `${places.length} networks to cut`,
    who: 'badong',
    brief: r.pick(['Everybody gets a piece. As small as possible, but it has to fit. And remember: the gateway needs a place as well.', 'I will put them in order afterwards. You only say how big.', 'Not too big, not too small. Like shoes.']),
    minutes: 3 + level,
    learn: 'nw-plan',
    rules: ['/28: 14 places. /27: 30. /26: 62. /25: 126. /24: 254', 'The gateway needs one place as well', 'The smallest one that fits'],
    acts: MASKS.map(([b]) => `/${b}`),
    mails: places.map((name) => {
      const i = r.int(0, 4);
      const [bits, room] = MASKS[i]!;
      const under = i ? MASKS[i - 1]![1] : 1;
      // Sometimes exactly at the border, where the gateway decides.
      const n = r.next() < 0.35 ? (r.next() < 0.5 || i === 0 ? room - 1 : under) : r.int(under + 1, room - 1);
      return { from: 'Plan', subject: name, body: `${n} devices, plus the gateway.`, act: `/${bits}`, why: `${n} + 1 = ${n + 1}. ${i ? `/${MASKS[i - 1]![0]} has only ${under} places, ` : ''}/${bits} has ${room}.` };
    }),
    after: r.pick(['Fits. Everybody can still breathe.', 'I would have made the same cuts. That worries me a little.', 'Good. And a bit is left over. I love leftovers.']),
  };
};

/* ------------------------------------------------- where does it live? */

type Sick = [subject: string, body: string, act: number, why: string, also?: number];
const FLOORS = ['Cable or port', 'VLAN', 'Address or route', 'DNS', 'Not the network'];
const SICK: Sick[] = [
  ['No light', 'The PC is on, but at the plug nothing is blinking. On the switch the port says "notconnect".', 0, 'No light, no signal. Cable, plug, socket.'],
  ['Slow, and 9,000 CRC errors', 'Everything works, but terribly slowly. The port counts CRC errors.', 0, 'Damage on the way. New cable.'],
  ['Port is "disabled"', 'A new desk, nothing works. The switch says "disabled".', 0, 'Somebody has switched it off. no shutdown.'],
  ['Dark after the painters', 'Two desks have been dead since the painters were there.', 0, 'Painters move desks. Desks have cables.'],
  ['Works if I hold the cable', 'If I bend the plug to the left, I am online. If I let go, I am not.', 0, 'The clip is broken. New cable.'],
  ['Moved, now nothing', 'She has moved into another room. Light is on, address begins with 169.254. All others there work.', 1, 'Light yes, DHCP no: the new port is in the wrong VLAN.', 2],
  ['Only the second floor cannot reach the cameras', 'On the first floor the cameras work, on the second they do not. Same VLAN on paper.', 1, 'It is probably not allowed on the trunk between the floors.'],
  ['Phone gets an address of the PCs', 'The new phone has an address from the network of the PCs.', 1, 'It sits in the VLAN of the PCs.'],
  ['The printer sees the guests', 'Somebody in the guest WiFi prints on the printer in the office.', 1, 'The guests land in the VLAN of the office.', 2],
  ['Next door yes, outside no', 'The printer next door works. Everything outside of the building does not. The gateway field is empty.', 2, 'Without a gateway no way out of the street.'],
  ['Two have the same', 'Windows says that another device on the network has the same IP address.', 2, 'One of them was typed in by hand.'],
  ['Ping goes there, nothing comes back', 'We reach the router of the branch. Their server gets our packets, but no answer comes.', 2, 'The way back is missing over there.'],
  ['Everybody has 169.254', 'Since this morning a whole floor has addresses that begin with 169.254.', 2, 'Nobody hands out addresses. DHCP, or the way to it.', 1],
  ['Mask 255.255.0.0', 'He reaches the printer, but not the server in the other network. His mask is different from that of the others.', 2, 'With this mask he believes that the server lives next door.'],
  ['8.8.8.8 yes, names no', 'ping 8.8.8.8 works. ping example.com does not.', 3, 'Numbers yes, names no: DNS.'],
  ['Intranet not found', 'All websites work. Only "intranet" cannot be found. He has set 1.1.1.1 as his DNS server.', 3, 'The whole world does not know our intranet. Only our own DNS does.'],
  ['Old address of the server', 'The server moved yesterday. One PC still goes to the old address.', 3, 'It remembers the old answer. ipconfig /flushdns.'],
  ['Everybody: "the internet is gone"', 'All of them. But the ticker with the IP address of the news server is still running.', 3, 'By number it works. Nobody can look up names.'],
  ['One program is slow', 'The booking program takes 20 seconds. Everything else is quick, and the ping to the server takes 1 ms.', 4, '1 millisecond. The network is awake. The program is not.'],
  ['Wrong password', 'The login says: wrong password. For the third time.', 4, 'The network has delivered the wrong password. Perfectly.'],
  ['Website says "Error 500"', 'One single page shows "500 Internal Server Error". All others work.', 4, '500 is the voice of the server. So the way there is fine.'],
  ['Printer: paper is missing', '"The network printer does not print!" On its display it says: load paper in tray 2.', 4, 'Tray 2. It was not even lying.'],
  ['Excel hangs', 'Since the update Excel freezes, also with files on the desktop.', 4, 'The desktop does not need a network.'],
];
const layers = (r: Rng, level: Level): InboxJob => {
  const first = [0, 1, 2, 3, 4].map((k) => r.pick(SICK.filter((x) => x[2] === k)));
  const list = r.shuffle([...first, ...some(r, SICK.filter((x) => !first.includes(x)), level)]);
  return {
    kind: 'inbox',
    id: 'nw-f',
    title: `${list.length} calls: where does it live?`,
    who: 'marge',
    brief: r.pick(['Everybody says: "the network is broken". Sort them. Whom do I send where?', 'Before you touch anything: on which floor of the house does the problem live?', 'I have written down what they said. You tell me what they meant.']),
    minutes: 4 + level,
    learn: r.pick(['nw-floors', 'nw-clues']),
    rules: ['Cable or port: no light, errors, switched off', 'VLAN: light is on, but in the wrong street', 'Address or route: IP, mask, gateway, the way there and back', 'DNS: numbers work, names do not', 'Not the network: it has done its job'],
    acts: FLOORS,
    mails: list.map(([subject, body, act, why, also]) => ({ from: r.pick(CLIENTS).name, subject, body, act: FLOORS[act]!, ...(also !== undefined ? { also: [FLOORS[also]!] } : {}), why })),
    after: r.pick(['So one of them really only needs paper. I will let Lito have it. He likes easy ones on Mondays.', 'Sorted. Half of the job is asking the right question.', 'You have saved me four trips. With that traffic, that is a whole life.']),
  };
};

/* ------------------------------------------------- something is broken */

/** One switch, one router, two VLANs. The packet has to get from the PC to the server. */
const stickLab = (r: Rng, c: Client, level: Level) => {
  const [a, b] = some(r, [10, 20, 30, 40, 50, 60], 2) as [number, number];
  const [who, target] = [r.pick(PEOPLE), r.pick(SERVERS)];
  const p = some(r, [1, 2, 3, 4, 5, 6], 2) as [number, number];
  const other = r.pick(PEOPLE.filter((x) => x !== who));
  const free = [1, 2, 3, 4, 5, 6].find((x) => !p.includes(x))!;
  const ip = (v: number, h: number) => `10.${c.net}.${v}.${h}`;
  const lines = {
    sw: [`vlan ${a}`, 'name PCS', `vlan ${b}`, 'name SERVERS', `interface gi1/0/${p[0]}`, `description ${who}`, 'switchport mode access', `switchport access vlan ${a}`, `interface gi1/0/${free}`, `description ${other}`, 'switchport mode access', `switchport access vlan ${a}`, `interface gi1/0/${p[1]}`, `description ${target}`, 'switchport mode access', `switchport access vlan ${b}`, 'interface gi1/0/8', 'description Router', 'switchport mode trunk', `switchport trunk allowed vlan ${Math.min(a, b)},${Math.max(a, b)}`],
    r: ['interface gi0/0', 'no shutdown', `interface gi0/0.${a}`, `encapsulation dot1q ${a}`, `ip address ${ip(a, 1)} 255.255.255.0`, `interface gi0/0.${b}`, `encapsulation dot1q ${b}`, `ip address ${ip(b, 1)} 255.255.255.0`],
  };
  const faults: { where: 'sw' | 'r'; add: string[]; hint: string; fix: string[]; why: string; hard: number }[] = [
    { where: 'sw', add: [`interface gi1/0/${p[0]}`, 'switchport access vlan 1'], hint: `show vlan brief. In which VLAN is the port of "${who}"? It should be ${a}.`, fix: [`interface gi1/0/${p[0]}`, `switchport access vlan ${a}`], why: 'The port was in VLAN 1.', hard: 1 },
    { where: 'sw', add: [`interface gi1/0/${p[0]}`, 'shutdown'], hint: `show interfaces status. The port of "${who}" is disabled.`, fix: [`interface gi1/0/${p[0]}`, 'no shutdown'], why: 'The port was switched off.', hard: 1 },
    { where: 'r', add: ['interface gi0/0', 'shutdown'], hint: 'show ip interface brief on the router: administratively down.', fix: ['interface gi0/0', 'no shutdown'], why: 'The router had its only port switched off.', hard: 1 },
    { where: 'sw', add: ['interface gi1/0/8', `switchport trunk allowed vlan ${b}`], hint: `show interfaces trunk. Is VLAN ${a} allowed there?`, fix: ['interface gi1/0/8', `switchport trunk allowed vlan add ${a}`], why: `VLAN ${a} was not allowed on the trunk.`, hard: 2 },
    { where: 'sw', add: ['interface gi1/0/8', 'switchport mode access'], hint: 'show interfaces trunk shows nothing. Port 8 to the router has to be a trunk.', fix: ['interface gi1/0/8', 'switchport mode trunk'], why: 'Port 8 was no longer a trunk.', hard: 2 },
    { where: 'r', add: [`interface gi0/0.${a}`, `encapsulation dot1q ${a + 1}`], hint: `show running-config on the router. Which number stands behind dot1Q at Gi0/0.${a}?`, fix: [`interface gi0/0.${a}`, `encapsulation dot1q ${a}`], why: `The router was listening to VLAN ${a + 1} instead of ${a}.`, hard: 2 },
    { where: 'sw', add: [`no vlan ${b}`], hint: `show vlan brief. VLAN ${b} does not exist any more.`, fix: [`vlan ${b}`, 'name SERVERS'], why: `VLAN ${b} was missing on the switch.`, hard: 2 },
    { where: 'r', add: [`interface gi0/0.${a}`, `ip address ${ip(a, 254)} 255.255.255.0`], hint: `The PCs have the gateway ${ip(a, 1)}. Which address does the router have there?`, fix: [`interface gi0/0.${a}`, `ip address ${ip(a, 1)} 255.255.255.0`], why: `The router was .254, but the PCs look for .1.`, hard: 2 },
    { where: 'r', add: [`access-list 110 deny ip ${ip(a, 0)} 0.0.0.255 host ${ip(b, 20)}`, 'access-list 110 permit ip any any', `interface gi0/0.${a}`, 'ip access-group 110 in'], hint: `show access-lists on the router. Somebody forbids the way to ${ip(b, 20)}. Take the list off the port: no ip access-group 110 in`, fix: [`interface gi0/0.${a}`, 'no ip access-group 110 in'], why: 'A forgotten access list stood in the way.', hard: 3 },
  ];
  const f = r.pick(faults.filter((x) => x.hard <= level && x.hard >= level - 1));
  const lab: NetJob['lab'] = {
    devices: [
      { id: 'r', kind: 'router', name: `R-${c.short}`, ports: ['Gi0/0'], x: 50, y: 0, run: [...lines.r, ...(f.where === 'r' ? ['exit', ...f.add] : [])] },
      { id: 'sw', kind: 'switch', name: `SW-${c.short}`, ports: gi(), x: 50, y: 34, run: [...lines.sw, ...(f.where === 'sw' ? ['exit', ...f.add] : [])] },
      pc('p', who, 14, 66, `${ip(a, 11)}/24`, ip(a, 1)),
      pc('q', other, 50, 72, `${ip(a, 12)}/24`, ip(a, 1)),
      server('s', target, 86, 66, `${ip(b, 20)}/24`, ip(b, 1)),
    ],
    links: [['r:gi0/0', 'sw:gi1/0/8'], ['p', `sw:gi1/0/${p[0]}`], ['q', `sw:gi1/0/${free}`], ['s', `sw:gi1/0/${p[1]}`]],
  };
  return { lab, f, who, target, goalIp: ip(b, 20), plan: [`${who}, ${other}: VLAN ${a}, 10.${c.net}.${a}.0/24`, `${target}: VLAN ${b}, 10.${c.net}.${b}.0/24`, 'Gateway is always .1', 'Port 8 leads to the router, as a trunk'], from: 'p', to: 's' };
};
/** Two sites, and a line between them. */
const siteLab = (r: Rng, c: Client, level: Level) => {
  const [x, y] = some(r, ['MANILA', 'CEBU', 'DAVAO', 'ILOILO', 'BAGUIO', 'LEGAZPI'], 2) as [string, string];
  const [a, b] = some(r, [1, 2, 3, 4, 5, 6, 7, 8], 2) as [number, number];
  const net = (s: number) => `10.${c.net}.${s}`;
  const wan = `10.${c.net}.250`;
  const dynamic = level === 3 && r.next() < 0.55;
  const who = r.pick(PEOPLE);
  const target = r.pick(SERVERS);
  const side = (lan: number, me: number, other: number, far: number) => [
    'interface gi0/0', 'description Office', `ip address ${net(lan)}.1 255.255.255.0`, 'no shutdown', 'interface gi0/1', 'description Line', `ip address ${wan}.${me} 255.255.255.252`, 'no shutdown', 'exit',
    ...(dynamic ? ['router ospf 1', `network 10.${c.net}.0.0 0.0.255.255 area 0`, 'passive-interface gi0/0', 'exit'] : [`ip route ${net(far)}.0 255.255.255.0 ${wan}.${other}`]),
  ];
  const faults: { where: 'r' | 'r2'; add: string[]; hint: string; fix: string[]; why: string }[] = dynamic
    ? [
        { where: 'r2', add: ['router ospf 1', 'passive-interface gi0/1'], hint: `show running-config on R-${y}. It is not allowed to talk on the line: passive-interface Gi0/1.`, fix: ['router ospf 1', 'no passive-interface gi0/1'], why: 'OSPF was silent on the line.' },
        { where: 'r', add: ['router ospf 1', `network 10.${c.net}.0.0 0.0.255.255 area 1`], hint: 'show running-config on both routers. Look at the number behind "area".', fix: ['router ospf 1', `network 10.${c.net}.0.0 0.0.255.255 area 0`], why: 'One router was in area 1, the other one in area 0.' },
        { where: 'r2', add: ['no router ospf 1'], hint: `show ip ospf neighbor on R-${y} stays empty. OSPF is missing there.`, fix: ['router ospf 1', `network 10.${c.net}.0.0 0.0.255.255 area 0`, 'passive-interface gi0/0'], why: 'OSPF was missing on the other side.' },
      ]
    : [
        { where: 'r2', add: [`no ip route ${net(a)}.0 255.255.255.0 ${wan}.1`], hint: `The way there exists. And back? show ip route on R-${y}.`, fix: [`ip route ${net(a)}.0 255.255.255.0 ${wan}.1`], why: 'The way back was missing.' },
        { where: 'r', add: [`no ip route ${net(b)}.0 255.255.255.0 ${wan}.2`], hint: `show ip route on R-${x}: does it know ${net(b)}.0?`, fix: [`ip route ${net(b)}.0 255.255.255.0 ${wan}.2`], why: 'The router did not know the way.' },
        { where: 'r', add: [`no ip route ${net(b)}.0 255.255.255.0 ${wan}.2`, `ip route ${net(b)}.0 255.255.255.0 ${net(a)}.254`], hint: `show running-config on R-${x}. Where does the route lead? The neighbor is ${wan}.2.`, fix: [`no ip route ${net(b)}.0 255.255.255.0 ${net(a)}.254`, `ip route ${net(b)}.0 255.255.255.0 ${wan}.2`], why: 'The signpost pointed into the own office.' },
        { where: 'r2', add: ['interface gi0/1', 'shutdown'], hint: `show ip interface brief on R-${y}.`, fix: ['interface gi0/1', 'no shutdown'], why: 'The line was switched off on the other side.' },
      ];
  const f = r.pick(faults);
  const lab: NetJob['lab'] = {
    devices: [
      { id: 'r', kind: 'router', name: `R-${x}`, ports: ['Gi0/0', 'Gi0/1'], x: 26, y: 2, run: [...side(a, 1, 2, b), ...(f.where === 'r' ? f.add : [])] },
      { id: 'r2', kind: 'router', name: `R-${y}`, ports: ['Gi0/0', 'Gi0/1'], x: 74, y: 2, run: [...side(b, 2, 1, a), ...(f.where === 'r2' ? f.add : [])] },
      pc('p', who, 18, 42, `${net(a)}.11/24`, `${net(a)}.1`),
      server('s', target, 82, 42, `${net(b)}.20/24`, `${net(b)}.1`),
    ],
    links: [['r:gi0/1', 'r2:gi0/1'], ['p', 'r:gi0/0'], ['s', 'r2:gi0/0']],
  };
  return { lab, f, who, target, goalIp: `${net(b)}.20`, plan: [`${x}: ${net(a)}.0/24`, `${y}: ${net(b)}.0/24`, `Between them: ${wan}.1 and ${wan}.2`, dynamic ? 'OSPF, everything in area 0' : 'Static routes on both sides'], from: 'p', to: 's' };
};
const fault = (r: Rng, level: Level): NetJob => {
  const c = r.pick(CLIENTS);
  const t = level === 1 || r.next() < 0.5 ? stickLab(r, c, level) : siteLab(r, c, level);
  const name = t.lab.devices.find((d) => d.id === t.f.where)!.name!;
  const works = (n: Net) => pings(n, t.from, t.to);
  const boxes = t.lab.devices.filter((d) => d.kind === 'switch' || d.kind === 'router').map((d) => d.name!);
  return {
    kind: 'net',
    id: 'nw-f',
    title: r.pick([`${t.who} cannot reach "${t.target}"`, `${c.name}: something is stuck`, `It worked yesterday, says "${t.who}"`]).slice(0, 48),
    who: r.pick(['marge', 'marge', 'badong', 'lito'] as const),
    brief: `${c.name}. The PC "${t.who}" does not reach "${t.target}" on ${t.goalIp}. ${r.pick(['"Nothing was changed." Sure.', 'Somebody "only quickly" did something there last night.', 'Since the last change, they say. Nobody wants to have made it.', 'Lito swears that the cables are fine. For once he is right.'])} The plan says: ${t.plan.join('. ')}.`,
    minutes: 6 + level * 2,
    level,
    learn: 'nw-clues',
    lab: t.lab,
    goals: [
      { text: `Look around. On which device is the mistake? ${boxes.join(' or ')}`, hint: `Begin at the PC: ping its gateway, then ${t.goalIp}. ${t.f.hint}`, is: [name, name.toLowerCase().replace(/-/g, ' ')] },
      { text: `Repair it. In the end "${t.who}" can ping ${t.goalIp}`, hint: t.f.hint, done: works },
      { text: `Save on ${name}`, hint: 'end, write', done: (n) => works(n) && kept(n, t.f.where) },
    ],
    solution: [[t.f.where, 'enable', 'show running-config', 'configure terminal', ...t.f.fix, 'end', 'write'], [t.from, `ping ${t.goalIp}`]],
    after: `${t.f.why} ${thanks(r)}`,
  };
};

/* --------------------------------------------------- build something new */

const build = (r: Rng, level: Level): NetJob => {
  const c = r.pick(CLIENTS);
  const base = { kind: 'net' as const, id: 'nw-f', who: r.pick(['badong', 'marge'] as const), minutes: 6 + level * 2, level, after: thanks(r) };
  const kind = level === 1 ? r.int(0, 2) : r.int(0, 5);
  const save = (dev: string, name = ''): NetJob['goals'][number] => ({ text: `Save${name ? ` on ${name}` : ''}`, hint: 'end, write', done: (n) => kept(n, dev) });
  if (kind === 0) {
    const [v, name] = r.pick([[30, 'PRINTERS'], [40, 'CAMERAS'], [50, 'PHONES'], [60, 'GUESTS'], [70, 'CASH'], [80, 'STUDIO'], [35, 'WAREHOUSE'], [45, 'KITCHEN']] as [number, string][]);
    const from = r.int(1, 4);
    const to = from + r.int(1, 3);
    const list = Array.from({ length: to - from + 1 }, (_, i) => from + i);
    return {
      ...base,
      title: `${c.name}: VLAN ${v}`,
      brief: `${c.name} wants the ${name.toLowerCase()} in a network of their own. ${r.pick(['Ports are free, the switch is patient.', 'They have read about it somewhere. They are right.', 'By lunch, if you can.'])}`,
      learn: 'nw-vlan',
      lab: { devices: [{ id: 'sw', kind: 'switch', name: `SW-${c.short}`, ports: gi(), x: 50, y: 2 }, pc('a', 'Device 1', 24, 40, `10.${c.net}.${v}.11/24`), pc('b', 'Device 2', 76, 40, `10.${c.net}.${v}.12/24`)], links: [['a', `sw:gi1/0/${from}`], ['b', `sw:gi1/0/${to}`]] },
      goals: [
        { text: `VLAN ${v} with the name ${name}`, hint: `vlan ${v}, name ${name}`, done: (n) => (n.devices.sw!.vlans[v] ?? '').toUpperCase() === name },
        { text: `Ports ${from} to ${to} belong to it, as access ports`, hint: `interface range gi1/0/${from}-${to}, switchport mode access, switchport access vlan ${v}`, done: (n) => list.every((p) => access(n, 'sw', p, v)) },
        ...(level > 1 ? [{ text: 'PortFast on these ports, so that they are there at once', hint: 'In the same interface range: spanning-tree portfast', done: (n: Net) => list.every((p) => port(n, 'sw', p).fast) }] : []),
        save('sw'),
      ],
      solution: [['sw', 'enable', 'configure terminal', `vlan ${v}`, `name ${name}`, `interface range gi1/0/${from}-${to}`, 'switchport mode access', `switchport access vlan ${v}`, ...(level > 1 ? ['spanning-tree portfast'] : []), 'end', 'write']],
    };
  }
  if (kind === 1) {
    const used = some(r, [1, 2, 3, 4, 5, 6, 7, 8], 2).sort((a, b) => a - b);
    const who = filipino(r).first;
    const free = [1, 2, 3, 4, 5, 6, 7, 8].filter((x) => !used.includes(x));
    const [x, y] = [free[0]!, free[1]!];
    return {
      ...base,
      title: `Tidy up at ${c.name}`.slice(0, 48),
      brief: `Nobody has ever given the ports at ${c.name} a name. ${who} works there and has drawn me a map: port ${used[0]} is "Office ${who}", port ${used[1]} is "Copier". And two ports that nobody uses are open.`,
      learn: 'nw-base',
      lab: { devices: [{ id: 'sw', kind: 'switch', name: `SW-${c.short}`, ports: gi(), x: 50, y: 2 }, pc('a', who, 24, 40, `10.${c.net}.1.11/24`), pc('b', 'Copier', 76, 40, `10.${c.net}.1.12/24`)], links: [['a', `sw:gi1/0/${used[0]}`], ['b', `sw:gi1/0/${used[1]}`]] },
      goals: [
        { text: `Port ${used[0]} gets the description "Office ${who}"`, hint: `interface gi1/0/${used[0]}, description Office ${who}`, done: (n) => (port(n, 'sw', used[0]!).desc ?? '').toLowerCase().includes(who.toLowerCase()) },
        { text: `Port ${used[1]} gets the description "Copier"`, hint: `interface gi1/0/${used[1]}, description Copier`, done: (n) => /copier/i.test(port(n, 'sw', used[1]!).desc ?? '') },
        { text: `Switch the ports ${x} and ${y} off`, hint: `interface range gi1/0/${x},gi1/0/${y}, shutdown. Or one after the other`, done: (n) => !port(n, 'sw', x).up && !port(n, 'sw', y).up && used.every((p) => port(n, 'sw', p).up) },
        save('sw'),
      ],
      solution: [['sw', 'enable', 'configure terminal', `interface gi1/0/${used[0]}`, `description Office ${who}`, `interface gi1/0/${used[1]}`, 'description Copier', `interface gi1/0/${x}`, 'shutdown', `interface gi1/0/${y}`, 'shutdown', 'end', 'write']],
    };
  }
  if (kind === 2) {
    const v = r.pick([10, 20, 30, 40]);
    const last = r.int(11, 60);
    const ip = `10.${c.net}.${v}`;
    return {
      ...base,
      title: `An address for SW-${c.short}`,
      brief: `The switch at ${c.name} can only be reached with a cable and a ladder. Give it an address in VLAN ${v}. Then we can look at it from here.`,
      learn: 'nw-base',
      lab: { devices: [{ id: 'sw', kind: 'switch', name: `SW-${c.short}`, ports: gi(), x: 50, y: 34, run: [`vlan ${v}`, 'name OFFICE', 'interface range gi1/0/1-8', 'switchport mode access', `switchport access vlan ${v}`] }, { id: 'r', kind: 'router', name: `R-${c.short}`, ports: ['Gi0/0', 'Gi0/1'], x: 50, y: 0, run: ['interface gi0/0', `ip address ${ip}.1 255.255.255.0`, 'no shutdown', 'interface gi0/1', `ip address 10.99.${c.net}.1 255.255.255.0`, 'no shutdown'] }, pc('m', 'Marge', 14, 6, `10.99.${c.net}.50/24`, `10.99.${c.net}.1`), pc('a', 'Office', 86, 40, `${ip}.${last + 100}/24`, `${ip}.1`)], links: [['r:gi0/0', 'sw:gi1/0/8'], ['m', 'r:gi0/1'], ['a', 'sw:gi1/0/1']] },
      goals: [
        { text: `The switch gets the address ${ip}.${last} with the mask 255.255.255.0 in VLAN ${v}`, hint: `interface vlan ${v}, ip address ${ip}.${last} 255.255.255.0, no shutdown`, done: (n) => port(n, 'sw', `Vlan${v}`)?.ip === `${ip}.${last}` && port(n, 'sw', `Vlan${v}`)?.mask === 24 },
        { text: 'Marge sits in another network. Tell the switch the way out, so that she can ping it', hint: `ip default-gateway ${ip}.1`, done: (n) => pings(n, 'm', `${ip}.${last}`) },
        save('sw'),
      ],
      solution: [['sw', 'enable', 'configure terminal', `interface vlan ${v}`, `ip address ${ip}.${last} 255.255.255.0`, 'no shutdown', 'exit', `ip default-gateway ${ip}.1`, 'end', 'write'], ['m', `ping ${ip}.${last}`]],
    };
  }
  if (kind === 3) {
    const net = `10.${c.net}.${r.int(1, 90)}`;
    const keep = r.pick([10, 20, 30, 50]);
    const name = r.pick(['OFFICE', 'GUESTS', 'PHONES', 'SHOP']);
    return {
      ...base,
      title: `${c.name}: addresses, please`.slice(0, 48),
      brief: `${c.name} has a new router, and nobody hands out addresses. Let the router do it. The first ${keep} stay free, for printers and such.`,
      learn: 'nw-lease',
      lab: { devices: [{ id: 'r', kind: 'router', name: `R-${c.short}`, ports: ['Gi0/0'], x: 50, y: 0, run: ['interface gi0/0', `ip address ${net}.1 255.255.255.0`, 'no shutdown'] }, { id: 'sw', kind: 'switch', name: `SW-${c.short}`, ports: gi(), x: 50, y: 32 }, pc('a', r.pick(PEOPLE), 50, 68)], links: [['r:gi0/0', 'sw:gi1/0/8'], ['a', 'sw:gi1/0/1']] },
      goals: [
        { text: `Keep ${net}.1 to ${net}.${keep} free`, hint: `ip dhcp excluded-address ${net}.1 ${net}.${keep}`, done: (n) => n.devices.r!.excluded.some(([a, b]) => a === `${net}.1` && b === `${net}.${keep}`) },
        { text: `Pool ${name}: network ${net}.0 /24, gateway and DNS are ${net}.1`, hint: `ip dhcp pool ${name}, network ${net}.0 255.255.255.0, default-router ${net}.1, dns-server ${net}.1`, done: (n) => n.devices.r!.pools.some((p) => p.net === `${net}.0` && p.mask === 24 && p.router === `${net}.1` && p.dns === `${net}.1`) },
        { text: 'The PC asks again and gets one', hint: 'On the PC: ipconfig /renew', done: (n) => addr(n, 'a').startsWith(`${net}.`) },
        save('r'),
      ],
      solution: [['r', 'enable', 'configure terminal', `ip dhcp excluded-address ${net}.1 ${net}.${keep}`, `ip dhcp pool ${name}`, `network ${net}.0 255.255.255.0`, `default-router ${net}.1`, `dns-server ${net}.1`, 'end'], ['a', 'ipconfig /renew'], ['r', 'write']],
    };
  }
  if (kind === 4) {
    const v = r.pick([30, 40, 50, 60]);
    const old = some(r, [10, 20, 25], 2).sort((a, b) => a - b);
    return {
      ...base,
      title: `VLAN ${v} has to go upstairs`,
      brief: `At ${c.name}, VLAN ${v} exists on both floors, but on the trunk only ${old.join(' and ')} are allowed. Add it. And think of the most expensive missing word in this job.`,
      learn: 'nw-trunk',
      lab: {
        devices: [
          { id: 's1', kind: 'switch', name: 'FLOOR-1', ports: gi(), x: 26, y: 2, run: [`vlan ${old.join(',')},${v}`, 'interface gi1/0/8', 'switchport mode trunk', `switchport trunk allowed vlan ${old.join(',')}`, 'interface gi1/0/1', 'switchport mode access', `switchport access vlan ${v}`, 'interface gi1/0/2', 'switchport mode access', `switchport access vlan ${old[0]}`] },
          { id: 's2', kind: 'switch', name: 'FLOOR-2', ports: gi(), x: 74, y: 2, run: [`vlan ${old.join(',')},${v}`, 'interface gi1/0/8', 'switchport mode trunk', `switchport trunk allowed vlan ${old.join(',')}`, 'interface gi1/0/1', 'switchport mode access', `switchport access vlan ${v}`, 'interface gi1/0/2', 'switchport mode access', `switchport access vlan ${old[0]}`] },
          pc('a', 'New 1', 10, 42, `10.${c.net}.${v}.11/24`),
          pc('o', 'Old 1', 36, 52, `10.${c.net}.${old[0]}.11/24`),
          pc('b', 'New 2', 64, 52, `10.${c.net}.${v}.12/24`),
          pc('u', 'Old 2', 90, 42, `10.${c.net}.${old[0]}.12/24`),
        ],
        links: [['s1:gi1/0/8', 's2:gi1/0/8'], ['a', 's1:gi1/0/1'], ['o', 's1:gi1/0/2'], ['b', 's2:gi1/0/1'], ['u', 's2:gi1/0/2']],
      },
      goals: [
        { text: `Allow VLAN ${v} on the trunk, on both sides, without throwing out the others`, hint: `On both: interface gi1/0/8, switchport trunk allowed vlan add ${v}`, done: (n) => ['s1', 's2'].every((s) => [...old, v].every((x) => { const a = port(n, s, 8).allowed; return a !== 'all' && a.includes(x); })) },
        { text: '"New 1" reaches "New 2", and "Old 1" still reaches "Old 2"', hint: `ping 10.${c.net}.${v}.12 from New 1. If the old ones are gone, you have forgotten "add".`, done: (n) => pings(n, 'a', 'b') && pings(n, 'o', 'u') },
        { text: 'Save on both', hint: 'end, write, twice', done: (n) => kept(n, 's1', 's2') },
      ],
      solution: [['s1', 'enable', 'configure terminal', 'interface gi1/0/8', `switchport trunk allowed vlan add ${v}`, 'end', 'write'], ['s2', 'enable', 'configure terminal', 'interface gi1/0/8', `switchport trunk allowed vlan add ${v}`, 'end', 'write'], ['a', `ping 10.${c.net}.${v}.12`]],
    };
  }
  const [x, y] = some(r, ['CEBU', 'DAVAO', 'ILOILO', 'BAGUIO', 'BACOLOD'], 2) as [string, string];
  const [a, b] = some(r, [1, 2, 3, 4, 5, 6, 7], 2) as [number, number];
  const lan = (s: number) => `10.${c.net}.${s}`;
  const wan = `10.${c.net}.200`;
  const side = (l: number, me: number) => ['interface gi0/0', `ip address ${lan(l)}.1 255.255.255.0`, 'no shutdown', 'interface gi0/1', `ip address ${wan}.${me} 255.255.255.252`, 'no shutdown'];
  return {
    ...base,
    title: `${x} and ${y}, connected`,
    brief: `${c.name} has a line between ${x} and ${y}. ${lan(a)}.0/24 is in ${x}, ${lan(b)}.0/24 in ${y}. The routers do not know that yet.`,
    learn: 'nw-static',
    lab: { devices: [{ id: 'r1', kind: 'router', name: `R-${x}`, ports: ['Gi0/0', 'Gi0/1'], x: 26, y: 2, run: side(a, 1) }, { id: 'r2', kind: 'router', name: `R-${y}`, ports: ['Gi0/0', 'Gi0/1'], x: 74, y: 2, run: side(b, 2) }, pc('p', `PC ${x[0]}${x.slice(1).toLowerCase()}`, 18, 42, `${lan(a)}.10/24`, `${lan(a)}.1`), pc('q', `PC ${y[0]}${y.slice(1).toLowerCase()}`, 82, 42, `${lan(b)}.10/24`, `${lan(b)}.1`)], links: [['r1:gi0/1', 'r2:gi0/1'], ['p', 'r1:gi0/0'], ['q', 'r2:gi0/0']] },
    goals: [
      { text: `R-${x}: the network ${lan(b)}.0 /24 lies behind ${wan}.2`, hint: `ip route ${lan(b)}.0 255.255.255.0 ${wan}.2`, done: (n) => n.devices.r1!.routes.some((k) => k.net === `${lan(b)}.0` && k.mask === 24 && k.via === `${wan}.2`) },
      { text: `And the way back on R-${y}. Then the PCs reach each other`, hint: `ip route ${lan(a)}.0 255.255.255.0 ${wan}.1`, done: (n) => pings(n, 'p', 'q') && pings(n, 'q', 'p') },
      { text: 'Save on both', hint: 'end, write, twice', done: (n) => kept(n, 'r1', 'r2') },
    ],
    solution: [['r1', 'enable', 'configure terminal', `ip route ${lan(b)}.0 255.255.255.0 ${wan}.2`, 'end', 'write'], ['r2', 'enable', 'configure terminal', `ip route ${lan(a)}.0 255.255.255.0 ${wan}.1`, 'end', 'write'], ['p', `ping ${lan(b)}.10`]],
  };
};

/* ------------------------------------------------------------ cables */

const cables = (r: Rng, level: Level): HuntJob => {
  const n = 5 + level * 2;
  const bad = some(r, Array.from({ length: n }, (_, i) => i), 1 + level);
  const labels = some(r, ['Desk 1', 'Desk 2', 'Desk 3', 'Desk 4', 'Desk 5', 'Printer', 'Camera 1', 'Camera 2', 'Phone 1', 'Phone 2', 'Door', 'TV', 'Copier', 'Boss'], n);
  const COLOR = ['', 'white-orange', 'orange', 'white-green', 'blue', 'white-blue', 'green', 'white-brown', 'brown'];
  const lines: string[] = [];
  const wrong: HuntJob['wrong'] = [];
  labels.forEach((l, i) => {
    const w = [1, 2, 3, 4, 5, 6, 7, 8] as (number | null)[];
    if (bad.includes(i)) {
      if (r.next() < 0.45) {
        const k = r.int(1, 8);
        w[k - 1] = null;
        wrong.push({ at: i, why: `${l}: wire ${k}, ${COLOR[k]}, does not arrive.` });
      } else {
        const [a, b] = r.pick([[1, 2], [3, 6], [4, 5], [7, 8], [2, 3], [5, 6]] as [number, number][]);
        w[a - 1] = b;
        w[b - 1] = a;
        wrong.push({ at: i, why: `${l}: ${COLOR[a]} and ${COLOR[b]} are swapped.` });
      }
    }
    lines.push(`${`${l}:`.padEnd(10)}${w.map((x, k) => `${k + 1}-${x ?? ' '}`).join(' ')}`.trimEnd());
  });
  return {
    kind: 'hunt',
    id: 'nw-f',
    title: `${n} cables from Lito`,
    who: 'lito',
    brief: r.pick(['Freshly made, straight from my hands. Which ones do I have to do again?', 'The tester has been quicker than my eyes. What does it say?', 'I made them during the basketball game. We lost. So look closely.']),
    minutes: 3 + level,
    learn: 'nw-copper',
    ask: `${wrong.length === 1 ? 'One cable is' : `${wrong.length} cables are`} not one to one. Tap ${wrong.length === 1 ? 'it' : 'them'}.`,
    lines,
    wrong,
    after: r.pick(['Okay. Pliers. Again.', 'I knew it. When I made that one, somebody scored.', 'In my defense: it was dark, and there was a cockroach.']),
  };
};

/* ------------------------------------------------------- a strange config */

const config = (r: Rng, level: Level): HuntJob => {
  const c = r.pick(CLIENTS);
  const good = [`hostname SW-${c.short}`, 'service password-encryption', 'username marge secret 9 $9$Wq8t...', 'ip domain-name koneksyon.example', `ntp server 10.${c.net}.0.5`, `logging host 10.${c.net}.0.6`, 'spanning-tree mode rapid-pvst', 'ip ssh version 2', 'no ip domain-lookup', 'banner motd Only for authorized people'];
  const evil: [string[], number, string][] = [
    [['enable password ' + r.pick(['cisco', 'admin', '12345', 'koneksyon'])], 0, 'Readable for everybody, and the first thing that everybody tries. enable secret.'],
    [['snmp-server community public RW'], 0, 'Whoever knows the word "public" may change everything.'],
    [['line vty 0 15', ' transport input telnet'], 1, 'Telnet. The password goes through the building in plain text.'],
    [['line vty 0 15', ' transport input all'], 1, '"all" includes Telnet.'],
    [['line con 0', ' no login'], 1, 'Whoever has a cable is in.'],
    [[`interface range Gi1/0/${r.int(9, 14)}-24`, ' description free', ' no shutdown'], 2, 'Free ports, switched on. An invitation.'],
    [['interface Gi1/0/8', ' description Uplink', ' spanning-tree portfast'], 2, 'PortFast on the line to another switch. That is how loops are made.'],
    [[`interface Gi1/0/${r.int(1, 7)}`, ' description Reception', ' switchport mode trunk'], 2, 'A trunk at the reception. With the right laptop one sees all VLANs there.'],
    [['ip http server'], 0, 'The web page of the switch, unencrypted. Nobody uses it, only thieves.'],
    [['username admin secret admin'], 0, 'admin and admin. Then you can also leave it out.'],
    [['access-list 10 permit any', 'line vty 0 15', ' access-class 10 in'], 0, 'A lock with a list that lets everybody in.'],
  ];
  const seenHead = new Set<string>();
  const take: typeof evil = [];
  for (const e of r.shuffle(evil)) {
    const heads = e[0].filter((l) => !l.startsWith(' '));
    if (take.length < 1 + level && !heads.some((h) => seenHead.has(h.split(' ').slice(0, 2).join(' ')))) take.push(e), heads.forEach((h) => seenHead.add(h.split(' ').slice(0, 2).join(' ')));
  }
  const blocks: { lines: string[]; bad?: number; why?: string }[] = [...some(r, good, 4 + level).map((l) => ({ lines: [l] })), ...take.map(([lines, bad, why]) => ({ lines, bad, why }))];
  // Single lines on top, blocks with more lines at the bottom, like on a real device.
  const order = [...r.shuffle(blocks.filter((b) => b.lines.length === 1)), ...r.shuffle(blocks.filter((b) => b.lines.length > 1))];
  const lines: string[] = [];
  const wrong: HuntJob['wrong'] = [];
  for (const b of order) {
    if (b.why) wrong.push({ at: lines.length + b.bad!, why: b.why });
    lines.push(...b.lines);
  }
  return {
    kind: 'hunt',
    id: 'nw-f',
    title: `The switch at ${c.name}`.slice(0, 48),
    who: 'badong',
    brief: r.pick(['We are taking this one over. Read it before I connect it to anything.', 'Somebody has set this up in a hurry. In 2014. Nobody has looked at it since.', 'Before Dax from upstairs sees this: what do we have to change?']),
    minutes: 4 + level,
    learn: 'nw-base',
    ask: `${wrong.length === 2 ? 'Two' : wrong.length === 3 ? 'Three' : 'Four'} lines are dangerous. Tap them.`,
    lines,
    wrong,
    after: r.pick(['Changed. And I have changed my opinion about the last company.', 'Better. Now it looks like a switch, not like an open window.', 'I will sleep tonight. Thank you.']),
  };
};

/* ------------------------------------------------------------ in the log */

const logs = (r: Rng, level: Level): LogsJob => {
  const c = r.pick(CLIENTS);
  const sw = [`SW-${c.short}-1`, `SW-${c.short}-2`];
  const rt = `R-${c.short}`;
  const flap = { dev: r.pick(sw), port: `Gi1/0/${r.int(2, 22)}` };
  let t = r.int(6, 20) * 3600 + r.int(0, 3000);
  const rows: LogRow[] = [];
  const put = (device: string, tag: string, prt: string, msg: string) => {
    t += r.int(7, 240);
    rows.push({ time: `${two(Math.floor(t / 3600) % 24)}:${two(Math.floor(t / 60) % 60)}:${two(t % 60)}`, device, tag, port: prt, msg });
  };
  const person = r.pick(['marge', 'lito', 'badong', 'admin']);
  const noise = () =>
    r.pick([
      () => { const p = `Gi1/0/${r.int(2, 22)}`; const d = r.pick(sw); if (d !== flap.dev || p !== flap.port) put(d, 'LINK-3-UPDOWN', p, 'changed state to up'); else put(rt, 'SYS-6-CLOCKUPDATE', '-', 'clock synchronized'); },
      () => put(rt, 'SEC-6-IPACCESSLOGP', '-', `list GUESTS denied tcp 10.${c.net}.99.${r.int(10, 200)}`),
      () => put(rt, 'DHCPD-4-PING', '-', `address 10.${c.net}.1.${r.int(20, 200)} is already in use`),
      () => put(r.pick(sw), 'ILPOWER-5-GRANTED', `Gi1/0/${r.int(23, 24)}`, 'power granted'),
    ])();
  const times = 2 + level;
  noise();
  put(r.pick(sw), 'SYS-5-CONFIG_I', '-', `configured from console by ${person}`);
  for (let i = 0; i < times; i++) {
    noise();
    put(flap.dev, 'LINK-3-UPDOWN', flap.port, 'changed state to down');
    if (r.next() < 0.4) noise();
    put(flap.dev, 'LINK-3-UPDOWN', flap.port, 'changed state to up');
  }
  noise();
  const first = rows.find((x) => x.device === flap.dev && x.port === flap.port && x.msg.endsWith('down'))!;
  const p = flap.port.replace('Gi1/0/', '');
  const goals: LogsJob['goals'] = [
    { text: 'One port keeps going down and up again. Which port?', is: names(p), hint: 'msg="changed state to down". Which port appears again and again?', why: `${flap.port}. That is called flapping` },
    { text: 'On which device?', is: [flap.dev, flap.dev.toLowerCase()], hint: 'The column "device" in the same rows.', why: flap.dev },
    { text: 'How many times did it go down?', is: [String(times)], hint: `port=${flap.port} msg="changed state to down", and count.`, why: `${times} times. A loose plug, or a device that keeps restarting` },
  ];
  if (level > 1) goals.push({ text: 'When was the first time? Like 09:14', is: [first.time.slice(0, 5), first.time], hint: 'The first row with "down" for this port.', why: `${first.time}. What else happened around that time?` });
  if (level > 2) goals.push({ text: 'Who configured something shortly before that?', is: [person], hint: 'tag=SYS-5-CONFIG_I', why: `${person}. That does not have to be the reason. But ask, friendly` });
  return {
    kind: 'logs',
    id: 'nw-f',
    title: r.pick([`${c.name}: on and off`, 'The port that cannot decide', `What the boxes at ${c.short} wrote`, 'Down, up, down, up']).slice(0, 48),
    who: r.pick(['marge', 'badong'] as const),
    brief: r.pick(['"Sometimes it is gone for a moment", they say. Look at what the devices have written down.', 'Somewhere a port is going up and down. And with it somebody\'s mood.', 'Too much text. You find the one thing that keeps coming back.']),
    minutes: 4 + level,
    level,
    learn: 'nw-eyes',
    fields: ['device', 'tag', 'port', 'msg'],
    rows,
    goals,
    after: r.pick(['Lito was there. The plug had no clip any more, somebody had stuck it in with chewing gum.', 'It was the power strip. It gets switched off together with the light.', 'A phone that restarts when it rains. Do not ask. It has been replaced.']),
  };
};

/* -------------------------------------------------------------- the air */

const wifi = (r: Rng, level: Level): HuntJob => {
  const rooms = some(r, ['Room 1', 'Room 2', 'Hall', 'Library', 'Office', 'Yard', 'Canteen', 'Stairs', 'Studio', 'Archive', 'Gym', 'Chapel'], 5 + level);
  const rows = rooms.map((x) => [x, r.pick(['1', '6', '11']), 'medium', r.pick(['WPA2', 'WPA3']), String(r.int(8, 28))]);
  const wrong: HuntJob['wrong'] = [];
  const kinds = r.shuffle([0, 1, 2, 3]).slice(0, 1 + level);
  const at = some(r, rows.map((_, i) => i), kinds.length);
  kinds.forEach((k, i) => {
    const y = at[i]!;
    const row = rows[y]!;
    if (k === 0) (row[1] = r.pick(['2', '3', '4', '8', '9'])), wrong.push({ at: y, why: `Channel ${row[1]} disturbs two of the good ones at the same time. Only 1, 6 and 11.` });
    if (k === 1) (row[2] = 'maximum'), wrong.push({ at: y, why: 'Maximum power. It shouts, but the phones cannot shout back.' });
    if (k === 2) (row[3] = r.pick(['WEP', 'open'])), wrong.push({ at: y, why: row[3] === 'WEP' ? 'WEP was cracked more than twenty years ago.' : 'Open, without a password. For everybody in the street.' });
    if (k === 3) (row[4] = String(r.int(74, 130))), wrong.push({ at: y, why: `${row[4]} devices on one access point. They are all waiting for each other. It needs a second one.` });
  });
  const c = r.pick(CLIENTS);
  return {
    kind: 'hunt',
    id: 'nw-f',
    title: `The air at ${c.name}`,
    who: 'lito',
    brief: r.pick(['I walked through the building with my phone in my hand. People thought that I was looking for ghosts. Here is my list.', 'WiFi complaints. All of it from the same building. What is set up badly?', 'I can only climb ladders. You can read. So: which ones?']),
    minutes: 3 + level,
    level,
    learn: 'nw-wifi',
    ask: `${wrong.length === 2 ? 'Two' : wrong.length === 3 ? 'Three' : 'Four'} access points are set up badly. Tap their rows.`,
    source: { look: 'note', head: 'How it should be', rows: [['Channel', '1, 6 or 11'], ['Power', 'medium'], ['Lock', 'WPA2 or WPA3'], ['Devices', 'up to 40 or so']] },
    table: { head: ['Where', 'Channel', 'Power', 'Lock', 'Devices'], rows },
    wrong: wrong.sort((a, b) => (a.at as number) - (b.at as number)),
    after: r.pick(['Changed. The ghosts are gone as well.', 'Now it is fast. They have already asked if we could do the coffee machine next.', 'I have been up the ladder four times. I count that as sports.']),
  };
};

/* ------------------------------------------------------- tell the people */

const notice = (r: Rng, level: Level): WriteJob => {
  const c = r.pick(CLIENTS);
  const planned = r.next() < 0.5;
  const from = r.pick([19, 20, 21, 22]);
  const len = r.pick([1, 2]);
  const gone = r.pick([5, 10, 15, 20]);
  const h = r.int(8, 15);
  const m = r.int(1, 5) * 10;
  const next = `${m >= 30 ? h + 1 : h}:${two((m + 30) % 60)}`;
  const what = r.pick([['a new switch', 'the internet and the phones'], ['new software for the router', 'the internet'], ['a faster line', 'the internet and the card terminals']] as [string, string][]);
  const lost = r.pick(['the internet', 'the phones', 'the line to the warehouse', 'the WiFi']);
  const slots: WriteJob['slots'] = planned
    ? [
        { ask: 'How do you begin?', options: [[`On Tuesday between ${from}:00 and ${from + len}:00 you will get ${what[0]}. In this time ${what[1]} will be gone once, for about ${gone} minutes.`, 1, 'What, when, how long.'], ['Due to maintenance on core components, limitations are possible.', 0.1, 'Which ones, when, for whom?'], ['Short info: maintenance soon!', 0.2, 'Soon is not a time.']] },
        { ask: 'What should they do?', options: [['Please save your work before that and leave the devices switched on. You do not have to do anything else.', 1, 'Clear, and it is not much.'], ['Please take the necessary precautions.', 0.1, 'Which ones? Sandbags?'], ['Do not worry.', 0.2, 'They were not worried until just now.']] },
        { ask: 'And if something is wrong the next day?', options: [['If something does not work on Wednesday morning, call us at 555 0100, from 7:00 on.', 1, 'Where and from when.'], ['Problems can be reported in the portal.', 0.3, 'Which they reach over ... the network.'], ['Everything will work.', 0, 'You have said it aloud. Now it will not.']] },
      ]
    : [
        { ask: 'How do you begin?', options: [[`Since ${h}:${two(m - 6)} ${lost} at ${c.name} ${lost.endsWith('s') ? 'have' : 'has'} been down. We have seen it and are working on it.`, 1, 'What, since when, and: we know it.'], ['We are sorry for any inconvenience this may cause.', 0.2, 'They would first like to know what is going on.'], ['There is a problem with a device.', 0.2, 'Which one? For whom?']] },
        { ask: 'What still works?', options: [['Everything inside of the building still works: files, printers, cash desks. Card payments run over the mobile line.', 1, 'Now they can go on working.'], ['Other things may be affected as well.', 0.2, 'That sounds like a threat.'], ['No idea yet.', 0.1, 'Honest. But find out before you write.']] },
        { ask: 'And when is it over?', options: [[`We do not know yet. The next message comes at ${next}, also if there is nothing new.`, 1, 'Honest, and with a time.'], ['It will be over soon.', 0.1, 'Soon is the most dangerous word in this job.'], [`At ${next} everything will be back.`, 0.1, 'And if not? Then you have lied, and it is still dark.']] },
      ];
  if (level > 1) slots.push({ ask: 'The end', options: [['Alex, Koneksyon Networks, 555 0100', 1, 'A name and a number. Somebody is there.'], ['Your network team', 0.5, 'Who is that, and how do I reach them?'], ['This is an automatic message, please do not reply.', 0, 'Then they really feel alone.']] });
  return {
    kind: 'write',
    id: 'nw-f',
    title: planned ? `${c.name}: Tuesday evening`.slice(0, 48) : `${c.name} is waiting for news`.slice(0, 48),
    who: 'marge',
    brief: planned ? `On Tuesday ${c.name} gets ${what[0]}. They have to know about it. They bake bread, treat people or sell eggs. They do not know what a trunk is.` : `At ${c.name} ${lost} ${lost.endsWith('s') ? 'are' : 'is'} down, and the phone is ringing. Write to all of them at once, then it will be quieter. Only what we really know.`,
    minutes: 3 + level,
    learn: planned ? 'nw-change' : 'nw-dark',
    medium: 'mail',
    to: `${c.name}, everybody`,
    subject: planned ? `Tuesday, ${from}:00: a short break for ${what[0]}` : `${lost[0]!.toUpperCase()}${lost.slice(1)}: what we know right now`,
    slots,
    after: r.pick(['Two people have written back. Both of them said thank you. I have to sit down.', 'Since your mail nobody has called. NOBODY.', 'Clear, short, honest. Can you write to my landlord as well?']),
  };
};

const fam = (id: string, name: string, line: string, make: Family['make'], from?: number): Family => ({ id: `nw-f-${id}`, name, line, ...(from ? { from } : {}), make: (r, level) => ({ ...make(r, level), id: `nw-f-${id}` }) });
export const families: Family[] = [
  fam('fault', 'Something is stuck', 'A broken network, and you find out where', fault),
  fam('build', 'Build it', 'VLANs, addresses, routes: small jobs on real devices', build),
  fam('subnet', 'On the napkin', 'Networks, masks and borders in your head', subnet),
  fam('layer', 'Where does it live?', 'Calls, and which floor of the house they belong to', layers),
  fam('mask', 'Cut the cake', 'Which network is just big enough?', masks),
  fam('cable', 'Cables from Lito', 'What the tester says', cables),
  fam('config', 'Read a configuration', 'Lines that let thieves in', config, 2),
  fam('logs', 'In the log', 'The port that cannot decide', logs, 2),
  fam('wifi', 'In the air', 'Channels, power, locks', wifi, 2),
  fam('notice', 'Tell the people', 'Outages and evenings with a plan', notice, 3),
];
