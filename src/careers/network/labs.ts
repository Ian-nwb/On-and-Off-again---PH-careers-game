import { type Net, type NetLab, bitsOf, has, pings, saved, tree, web } from '../../work/net';
import type { NetJob } from '../../work/types';

type Dev = NetLab['devices'][number];
/** Eight ports of a switch, or as many as you like. */
export const gi = (n = 8) => Array.from({ length: n }, (_, i) => `Gi1/0/${i + 1}`);
const long = (n: number | string) => `GigabitEthernet1/0/${n}`;
export const pc = (id: string, name: string, x: number, y: number, ip?: string, gw?: string): Dev => ({ id, kind: 'pc', name, x, y, ...(ip ? { ip, gw } : { dhcp: true }) });
export const server = (id: string, name: string, x: number, y: number, ip: string, gw: string, open?: number[]): Dev => ({ id, kind: 'server', name, x, y, ip, gw, open });
export const names = (n: number | string) => [`Gi1/0/${n}`, `1/0/${n}`, `${n}`, `port ${n}`, `GigabitEthernet1/0/${n}`, `gi 1/0/${n}`];
export const port = (n: Net, dev: string, p: number | string) => n.devices[dev]!.ports[typeof p === 'number' ? long(p) : p]!;
export const access = (n: Net, dev: string, p: number, v: number) => port(n, dev, p).vlan === v && port(n, dev, p).mode === 'access';
export const ipOn = (n: Net, dev: string, p: string, ip: string, bits: number) => port(n, dev, p)?.ip === ip && port(n, dev, p)?.mask === bits && port(n, dev, p)!.up;
/** The address of a PC, or nothing. */
export const addr = (n: Net, id: string) => Object.values(n.devices[id]!.ports)[0]!.ip ?? '';
export const kept = (n: Net, ...devs: string[]) => devs.every((d) => saved(n, d));

/* ------------------------------------------------------------ Monday */

export const hello: NetJob = {
  kind: 'net',
  id: 'nw-hello',
  title: 'Good morning, switch',
  who: 'badong',
  brief: 'This is the switch in the closet of the clinic. It has been hanging there for six years and has never complained. Look around. You cannot break anything as long as you only look. And at the end you may change one tiny thing.',
  minutes: 10,
  learn: 'nw-cli',
  lab: {
    devices: [
      { id: 'sw', kind: 'switch', name: 'SW-CLINIC-1', ports: gi(), x: 50, y: 32, run: ['vlan 10', 'name CLINIC', 'interface range gi1/0/1-7', 'switchport mode access', 'switchport access vlan 10', 'interface gi1/0/1', 'description Reception', 'interface gi1/0/2', 'description Dr. Cruz', 'interface gi1/0/5', 'description X-ray', 'interface gi1/0/8', 'description Uplink router', 'switchport mode access', 'switchport access vlan 10'] },
      { id: 'r', kind: 'router', name: 'Router', ports: ['Gi0/0'], x: 50, y: 0, run: ['interface gi0/0', 'ip address 10.7.10.1 255.255.255.0', 'no shutdown'] },
      pc('rec', 'Reception', 14, 64, '10.7.10.21/24', '10.7.10.1'),
      pc('cruz', 'Dr. Cruz', 40, 74, '10.7.10.22/24', '10.7.10.1'),
      pc('xray', 'X-ray', 66, 74, '10.7.10.30/24', '10.7.10.1'),
      pc('cof', 'Coffee', 90, 50, '10.7.10.40/24', '10.7.10.1'),
    ],
    links: [['r:gi0/0', 'sw:gi1/0/8'], ['rec', 'sw:gi1/0/1'], ['cruz', 'sw:gi1/0/2'], ['xray', 'sw:gi1/0/5', 'dead'], ['cof', 'sw:gi1/0/6']],
  },
  goals: [
    { text: 'Behind the name there is a > sign. That means: only looking. Get to the # sign', hint: 'Type: enable', done: (n) => n.mode.sw!.at !== 'user' },
    { text: 'On which port is the router?', hint: 'show interfaces status. In the column "Name" somebody has been tidy.', is: names(8) },
    { text: 'One device has a name, but no connection. Which one?', hint: 'show interfaces status. Look for "notconnect" in a row with a name.', is: ['X-ray', 'xray', 'the X-ray', ...names(5)] },
    { text: 'In which VLAN is the reception?', hint: 'show vlan brief, or the column "Vlan" from before.', is: ['10', 'VLAN 10', 'CLINIC'] },
    { text: 'Port 6 has no name. The coffee machine hangs there. Give the port the description "Coffee machine"', hint: 'configure terminal, interface gi1/0/6, description Coffee machine', done: (n) => /coffee/i.test(port(n, 'sw', 6).desc ?? '') },
    { text: 'Save, so that it is still there after a power cut', hint: 'end, then write', done: (n) => kept(n, 'sw') },
  ],
  solution: [['sw', 'enable', 'show interfaces status', 'show vlan brief', 'configure terminal', 'interface gi1/0/6', 'description Coffee machine', 'end', 'write']],
  after: 'You have been on a real switch, and the clinic is still standing. The X-ray has no link, by the way. I am sending Lito. He likes to go there, there is coffee.',
};

export const desk: NetJob = {
  kind: 'net',
  id: 'nw-desk',
  title: 'Dr. Reyes has moved',
  who: 'marge',
  brief: 'Over the weekend Dr. Reyes moved into another room, with plant and computer. Now she reaches nobody. Everything else works. She says that it is your fault. You were not even here on the weekend.',
  minutes: 9,
  learn: 'nw-vlan',
  lab: {
    devices: [
      server('files', 'Files', 88, 2, '10.7.10.5/24', '10.7.10.1'),
      { id: 'sw', kind: 'switch', name: 'SW-CLINIC-1', ports: gi(), x: 50, y: 16, run: ['vlan 10', 'name CLINIC', 'interface range gi1/0/1-4', 'switchport mode access', 'switchport access vlan 10', 'interface gi1/0/4', 'description Dr. Reyes', 'interface gi1/0/1', 'description Reception', 'interface gi1/0/2', 'description Dr. Cruz', 'interface gi1/0/3', 'description Files'] },
      pc('rec', 'Reception', 14, 50, '10.7.10.21/24', '10.7.10.1'),
      pc('cruz', 'Dr. Cruz', 44, 54, '10.7.10.22/24', '10.7.10.1'),
      pc('reyes', 'Dr. Reyes', 80, 50, '10.7.10.23/24', '10.7.10.1'),
    ],
    links: [['files', 'sw:gi1/0/3'], ['rec', 'sw:gi1/0/1'], ['cruz', 'sw:gi1/0/2'], ['reyes', 'sw:gi1/0/7']],
  },
  goals: [
    { text: 'On which port does she hang now?', hint: 'show interfaces status. Which port is connected, but has no name?', is: names(7) },
    { text: 'In which VLAN is this port?', hint: 'The column "Vlan" in the same row.', is: ['1', 'VLAN 1', 'default'] },
    { text: 'Bring her into the network of the clinic. Then the PC of Dr. Reyes can ping the files on 10.7.10.5', hint: 'configure terminal, interface gi1/0/7, switchport mode access, switchport access vlan 10', done: (n) => pings(n, 'reyes', 'files') && access(n, 'sw', 7, 10) },
    { text: 'Port 7 is now called "Dr. Reyes", and port 4 is not any more. "Free" would be good', hint: 'interface gi1/0/7, description Dr. Reyes, interface gi1/0/4, description Free', done: (n) => /reyes/i.test(port(n, 'sw', 7).desc ?? '') && !/reyes/i.test(port(n, 'sw', 4).desc ?? 'reyes') },
    { text: 'Save', hint: 'end, write', done: (n) => kept(n, 'sw') },
  ],
  solution: [['sw', 'enable', 'show interfaces status', 'configure terminal', 'interface gi1/0/7', 'switchport mode access', 'switchport access vlan 10', 'description Dr. Reyes', 'interface gi1/0/4', 'description Free', 'end', 'write']],
  after: 'She says thank you. And the plant is doing well. And you have changed the names as well. Do you know how many people do that? Two. You and me.',
};

/* ------------------------------------------------------------ Tuesday */

export const base: NetJob = {
  kind: 'net',
  id: 'nw-base',
  title: 'Fresh out of the box',
  who: 'badong',
  brief: 'A new switch for the second floor. Right now it is called "Switch", everybody may do everything, and you would have to stand in front of it for every change. Give it a name, a lock and an address. Then you never have to climb that ladder again.',
  minutes: 14,
  learn: 'nw-base',
  lab: {
    devices: [
      pc('marge', 'Marge', 16, 2, '10.7.99.50/24', '10.7.99.1'),
      { id: 'sw', kind: 'switch', name: 'Switch', ports: gi(), x: 56, y: 40 },
      { id: 'core', kind: 'switch', name: 'SW-CORE', ports: gi(4), x: 56, y: 2, run: ['vlan 99', 'name MANAGEMENT', 'interface gi1/0/2', 'switchport mode access', 'switchport access vlan 99', 'interface gi1/0/1', 'switchport mode trunk'] },
    ],
    links: [['marge', 'core:gi1/0/2'], ['core:gi1/0/1', 'sw:gi1/0/8']],
  },
  goals: [
    { text: 'Its name: SW-CLINIC-2', hint: 'enable, configure terminal, hostname SW-CLINIC-2', done: (n) => n.devices.sw!.name.toUpperCase() === 'SW-CLINIC-2' },
    { text: 'A password for enable, stored encrypted. Choose one yourself', hint: 'enable secret and a password. Not "enable password".', done: (n) => has(n, 'sw', /^enable secret/) },
    { text: 'An account for Marge: username marge, with a secret', hint: 'username marge secret and a password', done: (n) => has(n, 'sw', /^username marge .*secret/i) },
    { text: 'VLAN 99 with the name MANAGEMENT', hint: 'vlan 99, then name MANAGEMENT', done: (n) => /^management$/i.test(n.devices.sw!.vlans[99] ?? '') },
    { text: 'The switch gets an address there: 10.7.99.12 with the mask 255.255.255.0. Then Marge can ping it', hint: 'interface vlan 99, ip address 10.7.99.12 255.255.255.0, no shutdown', done: (n) => ipOn(n, 'sw', 'Vlan99', '10.7.99.12', 24) && pings(n, 'marge', '10.7.99.12') },
    { text: 'SSH: a domain (koneksyon.example), a key, and only SSH on the lines vty 0 15, with login local', hint: 'ip domain-name koneksyon.example, crypto key generate rsa modulus 2048, line vty 0 15, transport input ssh, login local', done: (n) => has(n, 'sw', /^ip domain-name/) && has(n, 'sw', /^crypto key/) && Object.entries(n.devices.sw!.lines).some(([k, l]) => k.startsWith('vty') && l.includes('transport input ssh') && l.includes('login local')) },
    { text: 'Save', hint: 'end, write', done: (n) => kept(n, 'sw') },
  ],
  solution: [['sw', 'enable', 'configure terminal', 'hostname SW-CLINIC-2', 'enable secret Mango-42-tree', 'username marge secret Kape-77-rain', 'vlan 99', 'name MANAGEMENT', 'exit', 'interface vlan 99', 'ip address 10.7.99.12 255.255.255.0', 'no shutdown', 'exit', 'ip domain-name koneksyon.example', 'crypto key generate rsa modulus 2048', 'line vty 0 15', 'transport input ssh', 'login local', 'end', 'write']],
  after: 'I am on it. From my chair. Without shoes. You do not know how happy that makes me.',
};

export const vlan: NetJob = {
  kind: 'net',
  id: 'nw-vlan',
  title: 'The cameras can see the doctors',
  who: 'badong',
  brief: 'Four cameras have been put up in the clinic. In the same network as the patient files. The cameras come from a maker that I cannot even pronounce, and nobody knows with whom they talk at night. Build a wall between them.',
  minutes: 12,
  learn: 'nw-vlan',
  lab: {
    devices: [
      { id: 'sw', kind: 'switch', name: 'SW-CLINIC-1', ports: gi(), x: 50, y: 2 },
      pc('cruz', 'Dr. Cruz', 13, 36, '10.7.10.11/24'),
      server('files', 'Files', 38, 46, '10.7.10.5/24', '10.7.10.1'),
      pc('cam', 'Camera', 63, 46, '10.7.50.11/24'),
      server('rec', 'Recorder', 88, 36, '10.7.50.5/24', '10.7.50.1'),
    ],
    links: [['cruz', 'sw:gi1/0/1'], ['files', 'sw:gi1/0/2'], ['cam', 'sw:gi1/0/5'], ['rec', 'sw:gi1/0/6']],
  },
  goals: [
    { text: 'Make VLAN 10 with the name CLINIC', hint: 'enable, configure terminal, vlan 10, name CLINIC', done: (n) => /^clinic$/i.test(n.devices.sw!.vlans[10] ?? '') },
    { text: 'And VLAN 50 with the name CAMERAS', hint: 'vlan 50, name CAMERAS', done: (n) => /^cameras$/i.test(n.devices.sw!.vlans[50] ?? '') },
    { text: 'Ports 1 to 4 belong to VLAN 10, as access ports', hint: 'interface range gi1/0/1-4, switchport mode access, switchport access vlan 10', done: (n) => [1, 2, 3, 4].every((p) => access(n, 'sw', p, 10)) },
    { text: 'Ports 5 to 8 belong to VLAN 50', hint: 'interface range gi1/0/5-8, switchport mode access, switchport access vlan 50', done: (n) => [5, 6, 7, 8].every((p) => access(n, 'sw', p, 50)) && pings(n, 'cruz', 'files') && pings(n, 'cam', 'rec') },
    { text: 'Sit down at the PC of Dr. Cruz: does it still reach the files on 10.7.10.5? yes or no', hint: 'Tap Dr. Cruz on the map, then: ping 10.7.10.5', is: ['yes', 'y', 'oo'] },
    { text: 'Save on the switch', hint: 'Tap the switch, end, write', done: (n) => kept(n, 'sw') },
  ],
  solution: [['sw', 'enable', 'configure terminal', 'vlan 10', 'name CLINIC', 'vlan 50', 'name CAMERAS', 'interface range gi1/0/1-4', 'switchport mode access', 'switchport access vlan 10', 'interface range gi1/0/5-8', 'switchport mode access', 'switchport access vlan 50', 'end', 'write'], ['cruz', 'ping 10.7.10.5']],
  after: 'Now the cameras can only talk to their recorder. What they wanted from the patient files, we will never find out. I can live with that.',
};

export const trunk: NetJob = {
  kind: 'net',
  id: 'nw-trunk',
  title: 'Two floors, one cable',
  who: 'marge',
  brief: 'The new switch on the second floor is up. Lito has pulled one cable. Doctors and phones are on both floors, but nobody reaches the other floor. Lito says: "The light is green, so it is not me."',
  minutes: 13,
  level: 2,
  learn: 'nw-trunk',
  lab: {
    devices: [
      { id: 'f1', kind: 'switch', name: 'FLOOR-1', ports: gi(), x: 26, y: 2, run: ['vlan 10', 'name CLINIC', 'vlan 20', 'name PHONES', 'interface gi1/0/1', 'switchport mode access', 'switchport access vlan 10', 'interface gi1/0/2', 'switchport mode access', 'switchport access vlan 20'] },
      { id: 'f2', kind: 'switch', name: 'FLOOR-2', ports: gi(), x: 74, y: 2, run: ['vlan 10', 'name CLINIC', 'interface gi1/0/1', 'switchport mode access', 'switchport access vlan 10', 'interface gi1/0/2', 'switchport mode access'] },
      pc('d1', 'Doctor 1', 12, 42, '10.7.10.11/24'),
      pc('p1', 'Phone 1', 37, 52, '10.7.20.11/24'),
      pc('d2', 'Doctor 2', 63, 52, '10.7.10.12/24'),
      pc('p2', 'Phone 2', 88, 42, '10.7.20.12/24'),
    ],
    links: [['f1:gi1/0/8', 'f2:gi1/0/8'], ['d1', 'f1:gi1/0/1'], ['p1', 'f1:gi1/0/2'], ['d2', 'f2:gi1/0/1'], ['p2', 'f2:gi1/0/2']],
  },
  goals: [
    { text: 'Port 8 connects the two switches. Turn it into a trunk, on both sides', hint: 'On FLOOR-1 and on FLOOR-2: interface gi1/0/8, switchport mode trunk', done: (n) => port(n, 'f1', 8).mode === 'trunk' && port(n, 'f2', 8).mode === 'trunk' && pings(n, 'd1', 'd2') },
    { text: 'The doctors can hear each other now. The phones cannot. On which switch is VLAN 20 missing?', hint: 'show vlan brief on both of them', is: ['FLOOR-2', 'floor 2', 'floor2', 'the second', '2'] },
    { text: 'Create VLAN 20 there, call it PHONES, and put port 2 into it. Then the phones reach each other', hint: 'vlan 20, name PHONES, interface gi1/0/2, switchport access vlan 20', done: (n) => /^phones$/i.test(n.devices.f2!.vlans[20] ?? '') && pings(n, 'p1', 'p2') },
    { text: 'Tidy: only VLAN 10 and 20 may use the trunk, on both sides', hint: 'interface gi1/0/8, switchport trunk allowed vlan 10,20', done: (n) => ['f1', 'f2'].every((s) => String(port(n, s, 8).allowed) === '10,20') && pings(n, 'p1', 'p2') && pings(n, 'd1', 'd2') },
    { text: 'Save on both', hint: 'end and write, on FLOOR-1 and FLOOR-2', done: (n) => kept(n, 'f1', 'f2') },
  ],
  solution: [
    ['f1', 'enable', 'configure terminal', 'interface gi1/0/8', 'switchport mode trunk'],
    ['f2', 'enable', 'show vlan brief', 'configure terminal', 'interface gi1/0/8', 'switchport mode trunk', 'vlan 20', 'name PHONES', 'interface gi1/0/2', 'switchport access vlan 20', 'interface gi1/0/8', 'switchport trunk allowed vlan 10,20', 'end', 'write'],
    ['f1', 'switchport trunk allowed vlan 10,20', 'end', 'write'],
  ],
  after: 'The two doctors are on the phone. About lunch, but still. And Lito wants it in writing that it was not the cable.',
};

/* ------------------------------------------------------------ Wednesday */

export const stick: NetJob = {
  kind: 'net',
  id: 'nw-stick',
  title: 'A door in the wall',
  who: 'badong',
  brief: 'You have built a wonderful wall. Now the doctors cannot get to the X-ray server, because it lives behind it. So we need a door. One router, one cable, two VLANs. The old people call it a router on a stick.',
  minutes: 14,
  level: 2,
  learn: 'nw-stick',
  lab: {
    devices: [
      { id: 'sw', kind: 'switch', name: 'SW-CLINIC-1', ports: gi(), x: 50, y: 34, run: ['vlan 10', 'name CLINIC', 'vlan 20', 'name SERVERS', 'interface gi1/0/1', 'switchport mode access', 'switchport access vlan 10', 'interface gi1/0/2', 'switchport mode access', 'switchport access vlan 20'] },
      { id: 'r', kind: 'router', name: 'R-CLINIC', ports: ['Gi0/0'], x: 50, y: 0 },
      pc('cruz', 'Dr. Cruz', 16, 66, '10.7.10.11/24', '10.7.10.1'),
      server('xray', 'X-ray', 84, 66, '10.7.20.20/24', '10.7.20.1'),
    ],
    links: [['r:gi0/0', 'sw:gi1/0/8'], ['cruz', 'sw:gi1/0/1'], ['xray', 'sw:gi1/0/2']],
  },
  goals: [
    { text: 'On the switch: port 8 to the router becomes a trunk', hint: 'interface gi1/0/8, switchport mode trunk', done: (n) => port(n, 'sw', 8).mode === 'trunk' },
    { text: 'On the router: switch the port Gi0/0 on', hint: 'Tap the router. enable, configure terminal, interface gi0/0, no shutdown', done: (n) => port(n, 'r', 'GigabitEthernet0/0').up },
    { text: 'A small port for VLAN 10: Gi0/0.10 with the address 10.7.10.1 /24', hint: 'interface gi0/0.10, encapsulation dot1q 10, ip address 10.7.10.1 255.255.255.0', done: (n) => ipOn(n, 'r', 'GigabitEthernet0/0.10', '10.7.10.1', 24) && port(n, 'r', 'GigabitEthernet0/0.10').tag === 10 },
    { text: 'The same for VLAN 20: Gi0/0.20 with 10.7.20.1 /24', hint: 'interface gi0/0.20, encapsulation dot1q 20, ip address 10.7.20.1 255.255.255.0', done: (n) => ipOn(n, 'r', 'GigabitEthernet0/0.20', '10.7.20.1', 24) && port(n, 'r', 'GigabitEthernet0/0.20').tag === 20 },
    { text: 'Dr. Cruz pings the X-ray server, 10.7.20.20. Does it answer? yes or no', hint: 'Tap Dr. Cruz, then ping 10.7.20.20. If not: is the trunk there, is Gi0/0 on?', is: ['yes', 'y', 'oo'] },
    { text: 'It really works, and both devices are saved', hint: 'end and write, on the router and on the switch', done: (n) => pings(n, 'cruz', 'xray') && kept(n, 'r', 'sw') },
  ],
  solution: [
    ['sw', 'enable', 'configure terminal', 'interface gi1/0/8', 'switchport mode trunk', 'end', 'write'],
    ['r', 'enable', 'configure terminal', 'interface gi0/0', 'no shutdown', 'interface gi0/0.10', 'encapsulation dot1q 10', 'ip address 10.7.10.1 255.255.255.0', 'interface gi0/0.20', 'encapsulation dot1q 20', 'ip address 10.7.20.1 255.255.255.0', 'end', 'write'],
    ['cruz', 'ping 10.7.20.20'],
  ],
  after: 'She can see the X-rays. I can see them as well, she has just sent me one. That is a foot. I did not want that. But the door works.',
};

export const dhcp: NetJob = {
  kind: 'net',
  id: 'nw-dhcp',
  title: 'Everybody has 169.254',
  who: 'marge',
  brief: 'A small branch of Bukid Fresh Eggs, brand-new. Two PCs, a printer, a router. Somebody has forgotten that addresses do not grow on trees. The router can hand them out. It only has to be told.',
  minutes: 11,
  learn: 'nw-lease',
  lab: {
    devices: [
      { id: 'r', kind: 'router', name: 'R-EGGS', ports: ['Gi0/0'], x: 50, y: 0, run: ['interface gi0/0', 'ip address 10.9.1.1 255.255.255.0', 'no shutdown'] },
      { id: 'sw', kind: 'switch', name: 'SW-EGGS', ports: gi(), x: 50, y: 32 },
      pc('a', 'Counter', 14, 62),
      pc('b', 'Office', 50, 70),
      server('prn', 'Printer', 86, 62, '10.9.1.5/24', '10.9.1.1', [80]),
    ],
    links: [['r:gi0/0', 'sw:gi1/0/8'], ['a', 'sw:gi1/0/1'], ['b', 'sw:gi1/0/2'], ['prn', 'sw:gi1/0/3']],
  },
  goals: [
    { text: 'Look at the PC "Counter": how do the first two numbers of its address begin? Like 10.9', hint: 'Tap Counter, then: ipconfig', is: ['169.254', '169.254.'] },
    { text: 'On the router: 10.9.1.1 to 10.9.1.20 must not be handed out. The printer lives there', hint: 'ip dhcp excluded-address 10.9.1.1 10.9.1.20', done: (n) => n.devices.r!.excluded.some(([a, b]) => a === '10.9.1.1' && b === '10.9.1.20') },
    { text: 'A pool with the name EGGS: network 10.9.1.0 /24, gateway 10.9.1.1, DNS 10.9.1.1', hint: 'ip dhcp pool EGGS, network 10.9.1.0 255.255.255.0, default-router 10.9.1.1, dns-server 10.9.1.1', done: (n) => n.devices.r!.pools.some((p) => /^eggs$/i.test(p.name) && p.net === '10.9.1.0' && p.mask === 24 && p.router === '10.9.1.1' && p.dns === '10.9.1.1') },
    { text: 'Both PCs ask again and get an address', hint: 'On Counter and on Office: ipconfig /renew', done: (n) => ['a', 'b'].every((x) => /^10\.9\.1\./.test(addr(n, x))) },
    { text: 'What does the first address look like that was handed out? All four numbers', hint: 'On the router: show ip dhcp binding. The lowest one.', is: ['10.9.1.21'] },
    { text: 'Save', hint: 'end, write on the router', done: (n) => kept(n, 'r') },
  ],
  solution: [
    ['a', 'ipconfig'],
    ['r', 'enable', 'configure terminal', 'ip dhcp excluded-address 10.9.1.1 10.9.1.20', 'ip dhcp pool EGGS', 'network 10.9.1.0 255.255.255.0', 'default-router 10.9.1.1', 'dns-server 10.9.1.1', 'end', 'write'],
    ['a', 'ipconfig /renew'],
    ['b', 'ipconfig /renew'],
    ['r', 'show ip dhcp binding', 'write'],
  ],
  after: '.21 and .22, like in the textbook. The first thing that they printed is a photo of a chicken. She is called Beyonce, I am told.',
};

export const statics: NetJob = {
  kind: 'net',
  id: 'nw-static',
  title: 'Cebu and Davao do not know each other',
  who: 'badong',
  brief: 'Tabo and Timba Trading has two warehouses and a line between them. The line is up, the routers see each other. But the people do not reach each other. Tell the routers the way. Both of them, please.',
  minutes: 11,
  learn: 'nw-static',
  lab: {
    devices: [
      { id: 'ceb', kind: 'router', name: 'R-CEBU', ports: ['Gi0/0', 'Gi0/1'], x: 28, y: 2, run: ['interface gi0/0', 'ip address 10.1.0.1 255.255.255.0', 'no shutdown', 'interface gi0/1', 'ip address 10.0.0.1 255.255.255.252', 'no shutdown'] },
      { id: 'dav', kind: 'router', name: 'R-DAVAO', ports: ['Gi0/0', 'Gi0/1'], x: 72, y: 2, run: ['interface gi0/0', 'ip address 10.2.0.1 255.255.255.0', 'no shutdown', 'interface gi0/1', 'ip address 10.0.0.2 255.255.255.252', 'no shutdown'] },
      pc('a', 'PC Cebu', 20, 42, '10.1.0.10/24', '10.1.0.1'),
      server('b', 'Stock Davao', 78, 42, '10.2.0.20/24', '10.2.0.1'),
    ],
    links: [['ceb:gi0/1', 'dav:gi0/1'], ['a', 'ceb:gi0/0'], ['b', 'dav:gi0/0']],
  },
  goals: [
    { text: 'Which networks does R-CEBU know? How many lines begin with a C?', hint: 'show ip route on R-CEBU', is: ['2', 'two'] },
    { text: 'Tell R-CEBU: the network 10.2.0.0 /24 lies behind 10.0.0.2', hint: 'ip route 10.2.0.0 255.255.255.0 10.0.0.2', done: (n) => n.devices.ceb!.routes.some((r) => r.net === '10.2.0.0' && r.mask === 24 && r.via === '10.0.0.2') },
    { text: 'Now PC Cebu pings 10.2.0.20. Does an answer come back? yes or no', hint: 'Tap PC Cebu, then ping 10.2.0.20', is: ['no', 'n', 'hindi'] },
    { text: 'Of course not: Davao does not know the way back. Tell R-DAVAO as well', hint: 'On R-DAVAO: ip route 10.1.0.0 255.255.255.0 10.0.0.1', done: (n) => pings(n, 'a', 'b') },
    { text: 'Save on both routers', hint: 'end and write, twice', done: (n) => kept(n, 'ceb', 'dav') },
  ],
  solution: [
    ['ceb', 'enable', 'show ip route', 'configure terminal', 'ip route 10.2.0.0 255.255.255.0 10.0.0.2'],
    ['a', 'ping 10.2.0.20'],
    ['dav', 'enable', 'configure terminal', 'ip route 10.1.0.0 255.255.255.0 10.0.0.1', 'end', 'write'],
    ['a', 'ping 10.2.0.20'],
    ['ceb', 'end', 'write'],
  ],
  after: 'There and back. Half of all people forget the way back. The other half forgets to save. You have done both. Take a pan de sal.',
};

/* ------------------------------------------------------------ Thursday */

export const crc: NetJob = {
  kind: 'net',
  id: 'nw-crc',
  title: 'Green light, slow like honey',
  who: 'marge',
  brief: 'The X-ray needs eleven minutes to send one picture. The light on the switch is green. The maker of the X-ray says that it is the network. We say that it is the X-ray. Find out who has to apologize.',
  minutes: 9,
  level: 2,
  learn: 'nw-clues',
  lab: {
    devices: [
      { id: 'sw', kind: 'switch', name: 'SW-CLINIC-1', ports: gi(), x: 50, y: 4, noisy: ['Gi1/0/5'], run: ['vlan 10', 'name CLINIC', 'vlan 30', 'name XRAY', 'interface gi1/0/1', 'description Reception', 'switchport mode access', 'switchport access vlan 10', 'interface gi1/0/2', 'description Dr. Cruz', 'switchport mode access', 'switchport access vlan 10', 'interface gi1/0/5', 'description X-ray', 'switchport mode access', 'switchport access vlan 30', 'interface gi1/0/3', 'description Archive', 'switchport mode access', 'switchport access vlan 30'] },
      pc('rec', 'Reception', 12, 42, '10.7.10.21/24', '10.7.10.1'),
      pc('cruz', 'Dr. Cruz', 38, 52, '10.7.10.22/24', '10.7.10.1'),
      server('arch', 'Archive', 63, 52, '10.7.30.5/24', '10.7.30.1'),
      pc('xray', 'X-ray', 88, 42, '10.7.30.30/24', '10.7.30.1'),
    ],
    links: [['rec', 'sw:gi1/0/1'], ['cruz', 'sw:gi1/0/2'], ['arch', 'sw:gi1/0/3'], ['xray', 'sw:gi1/0/5']],
  },
  goals: [
    { text: 'One port is different from the others: it only runs with a-100 instead of a-1000. Which one?', hint: 'show interfaces status, the column "Speed"', is: names(5) },
    { text: 'Look at this port more closely. How many CRC errors does it have?', hint: 'show interfaces gi1/0/5. The last line.', is: ['18423', '18,423'] },
    { text: 'CRC errors are damage on the way. What does Lito have to change? One word', hint: 'It runs from the wall to the X-ray', is: ['cable', 'the cable', 'cables', 'kable', 'patch cable', 'network cable'] },
    { text: 'Lito comes at three. Until then, a patient is waiting. Prepare port 6 so that the X-ray can use it with another cable: VLAN 30, access, description "X-ray"', hint: 'interface gi1/0/6, switchport mode access, switchport access vlan 30, description X-ray', done: (n) => access(n, 'sw', 6, 30) && /x-?ray/i.test(port(n, 'sw', 6).desc ?? '') },
    { text: 'So that nobody uses the bad port in the meantime: write "Bad cable" on port 5, and save', hint: 'interface gi1/0/5, description Bad cable, end, write', done: (n) => /bad|cable|broken/i.test(port(n, 'sw', 5).desc ?? '') && kept(n, 'sw') },
  ],
  solution: [['sw', 'enable', 'show interfaces status', 'show interfaces gi1/0/5', 'configure terminal', 'interface gi1/0/6', 'switchport mode access', 'switchport access vlan 30', 'description X-ray', 'interface gi1/0/5', 'description Bad cable', 'end', 'write']],
  after: 'The bed was standing on the cable. For a year. So we have to apologize. I will send Lito, he can do that better, and he has the cable.',
};

export const loop: NetJob = {
  kind: 'net',
  id: 'nw-loop',
  title: 'Who is the boss here?',
  who: 'badong',
  brief: 'Three switches in a ring, so that one cable may break. Good. But who is the root? Nobody has ever decided that, so they have voted among themselves. And then please make sure that the next cable under a desk does not take down the whole building.',
  minutes: 13,
  level: 2,
  learn: 'nw-loop',
  lab: {
    devices: [
      { id: 'core', kind: 'switch', name: 'CORE', ports: gi(4), x: 50, y: 0 },
      { id: 'f1', kind: 'switch', name: 'FLOOR-1', ports: gi(), x: 18, y: 42 },
      { id: 'f2', kind: 'switch', name: 'FLOOR-2', ports: gi(), x: 82, y: 42 },
    ],
    links: [['core:gi1/0/1', 'f1:gi1/0/7'], ['core:gi1/0/2', 'f2:gi1/0/7'], ['f1:gi1/0/8', 'f2:gi1/0/8']],
  },
  goals: [
    { text: 'Which switch is the root right now? Its name', hint: 'show spanning-tree on each of them. One of them says: "This bridge is the root".', is: ['FLOOR-1', 'floor 1', 'floor1'] },
    { text: 'One port in the ring is asleep: BLK. On which switch?', hint: 'show spanning-tree on CORE and on FLOOR-2. Look for "Altn BLK".', is: ['CORE', 'the core', 'on core'] },
    { text: 'The strong one in the middle should be the root: CORE, with the priority 4096', hint: 'On CORE: spanning-tree vlan 1 priority 4096', done: (n) => tree(n).root === 'core' && n.devices.core!.priority === 4096 },
    { text: 'On FLOOR-1, ports 1 to 6 are for people. PortFast, and BPDU guard against switches under the desk', hint: 'interface range gi1/0/1-6, spanning-tree portfast, spanning-tree bpduguard enable', done: (n) => [1, 2, 3, 4, 5, 6].every((p) => port(n, 'f1', p).fast && port(n, 'f1', p).guard) && !port(n, 'f1', 7).guard && !port(n, 'f1', 8).guard },
    { text: 'Save on CORE and on FLOOR-1', hint: 'end, write, twice', done: (n) => kept(n, 'core', 'f1') },
  ],
  solution: [
    ['f1', 'enable', 'show spanning-tree'],
    ['f2', 'enable', 'show spanning-tree'],
    ['core', 'enable', 'show spanning-tree', 'configure terminal', 'spanning-tree vlan 1 priority 4096', 'end', 'write'],
    ['f1', 'configure terminal', 'interface range gi1/0/1-6', 'spanning-tree portfast', 'spanning-tree bpduguard enable', 'end', 'write'],
  ],
  after: 'So the switch in the reception was the boss of the whole building. For six years. That explains a lot. Not everything.',
};

/* ------------------------------------------------------------ Friday */

export const acl: NetJob = {
  kind: 'net',
  id: 'nw-acl',
  title: 'Guests only get the internet',
  who: 'badong',
  brief: 'In the waiting room there is a WiFi for guests now. A twelve-year-old with a cough has just printed "HELLO DOCTOR" on the printer in the operating room. Funny. And very bad. Guests may go to the internet, and nowhere else.',
  minutes: 13,
  level: 2,
  learn: 'nw-acl',
  lab: {
    devices: [
      { id: 'web', kind: 'server', name: 'Website', x: 88, y: 0, ip: '198.51.100.10/24', gw: '198.51.100.1' },
      { id: 'isp', kind: 'cloud', name: 'Internet', ports: ['Gi0/0', 'Gi0/1'], x: 50, y: 0, run: ['interface gi0/0', 'ip address 203.0.113.6 255.255.255.252', 'interface gi0/1', 'ip address 198.51.100.1 255.255.255.0', 'ip route 10.7.0.0 255.255.0.0 203.0.113.5'] },
      { id: 'r', kind: 'router', name: 'R-CLINIC', ports: ['Gi0/0', 'Gi0/1', 'Gi0/2', 'Gi0/3'], x: 50, y: 36, run: ['interface gi0/0', 'description Clinic', 'ip address 10.7.10.1 255.255.255.0', 'no shutdown', 'interface gi0/1', 'description Guests', 'ip address 10.7.99.1 255.255.255.0', 'no shutdown', 'interface gi0/2', 'description Servers', 'ip address 10.7.20.1 255.255.255.0', 'no shutdown', 'interface gi0/3', 'description Internet', 'ip address 203.0.113.5 255.255.255.252', 'no shutdown', 'exit', 'ip route 0.0.0.0 0.0.0.0 203.0.113.6'] },
      pc('cruz', 'Dr. Cruz', 14, 40, '10.7.10.11/24', '10.7.10.1'),
      pc('kid', 'Guest', 34, 76, '10.7.99.33/24', '10.7.99.1'),
      server('files', 'Files', 72, 76, '10.7.20.20/24', '10.7.20.1'),
    ],
    links: [['r:gi0/3', 'isp:gi0/0'], ['isp:gi0/1', 'web'], ['cruz', 'r:gi0/0'], ['kid', 'r:gi0/1'], ['files', 'r:gi0/2']],
  },
  goals: [
    { text: 'Sit down at the guest: does it reach the files on 10.7.20.20? yes or no', hint: 'Tap Guest, then ping 10.7.20.20', is: ['yes', 'y', 'oo'] },
    { text: 'On the router: a list called GUESTS that forbids everything to 10.0.0.0 with the wildcard 0.255.255.255, and allows the rest', hint: 'ip access-list extended GUESTS, deny ip any 10.0.0.0 0.255.255.255, permit ip any any', done: (n) => { const a = n.devices.r!.acls.GUESTS ?? n.devices.r!.acls.guests; return !!a && a.rules.length >= 2 && a.rules.some((x) => !x.ok) && a.rules.at(-1)!.ok; } },
    { text: 'Put the list at the port of the guests, Gi0/1, for everything that comes in', hint: 'interface gi0/1, ip access-group GUESTS in', done: (n) => !pings(n, 'kid', 'files') && !pings(n, 'kid', 'cruz') },
    { text: 'The guest still gets to the website, and Dr. Cruz still gets to the files. Check it from both', hint: 'On the guest: curl https://198.51.100.10. On Dr. Cruz: ping 10.7.20.20', done: (n, typed) => web(n, 'kid', '198.51.100.10', 443) && pings(n, 'cruz', 'files') && typed.some((t) => /^kid: (curl|ping)/i.test(t) && /198\.51/.test(t)) && typed.some((t) => /^cruz: ping/i.test(t)) },
    { text: 'Save', hint: 'end, write', done: (n) => kept(n, 'r') },
  ],
  solution: [
    ['kid', 'ping 10.7.20.20'],
    ['r', 'enable', 'configure terminal', 'ip access-list extended GUESTS', 'deny ip any 10.0.0.0 0.255.255.255', 'permit ip any any', 'interface gi0/1', 'ip access-group GUESTS in', 'end', 'write'],
    ['kid', 'ping 10.7.20.20', 'curl https://198.51.100.10'],
    ['cruz', 'ping 10.7.20.20'],
  ],
  after: 'The printer is silent. The boy came out and asked who did that. He wants to know how it works. I gave him your number. He can start in six years.',
};

export const nat: NetJob = {
  kind: 'net',
  id: 'nw-nat',
  title: 'Everybody out through one door',
  who: 'marge',
  brief: 'The new line for the eggs is there. The router has a public address, 203.0.113.5. The PCs have private ones, and nobody out there knows them. Without translation no answer finds its way home.',
  minutes: 13,
  level: 2,
  learn: 'nw-nat',
  lab: {
    devices: [
      { id: 'web', kind: 'server', name: 'Website', x: 86, y: 0, ip: '198.51.100.10/24', gw: '198.51.100.1' },
      { id: 'isp', kind: 'cloud', name: 'Internet', ports: ['Gi0/0', 'Gi0/1'], x: 50, y: 0, run: ['interface gi0/0', 'ip address 203.0.113.6 255.255.255.252', 'interface gi0/1', 'ip address 198.51.100.1 255.255.255.0'] },
      { id: 'r', kind: 'router', name: 'R-EGGS', ports: ['Gi0/0', 'Gi0/1'], x: 50, y: 36, run: ['interface gi0/0', 'description Office', 'ip address 10.9.1.1 255.255.255.0', 'no shutdown', 'interface gi0/1', 'description Internet', 'ip address 203.0.113.5 255.255.255.252', 'no shutdown'] },
      { id: 'sw', kind: 'switch', name: 'SW-EGGS', ports: gi(), x: 50, y: 70 },
      pc('a', 'Counter', 14, 74, '10.9.1.21/24', '10.9.1.1'),
      pc('b', 'Office', 86, 74, '10.9.1.22/24', '10.9.1.1'),
    ],
    links: [['r:gi0/1', 'isp:gi0/0'], ['isp:gi0/1', 'web'], ['r:gi0/0', 'sw:gi1/0/8'], ['a', 'sw:gi1/0/1'], ['b', 'sw:gi1/0/2']],
  },
  goals: [
    { text: 'The router does not know the way out yet. Everything unknown goes to the provider, 203.0.113.6', hint: 'ip route 0.0.0.0 0.0.0.0 203.0.113.6', done: (n) => n.devices.r!.routes.some((r) => r.mask === 0 && r.via === '203.0.113.6') },
    { text: 'Which side is which? Gi0/0 is "inside", Gi0/1 is "outside"', hint: 'interface gi0/0, ip nat inside, interface gi0/1, ip nat outside', done: (n) => port(n, 'r', 'GigabitEthernet0/0').nat === 'inside' && port(n, 'r', 'GigabitEthernet0/1').nat === 'outside' },
    { text: 'Access list 1 says who may be translated: 10.9.1.0 with the wildcard 0.0.0.255', hint: 'access-list 1 permit 10.9.1.0 0.0.0.255', done: (n) => !!n.devices.r!.acls['1']?.rules.some((x) => x.ok && x.src[0] === '10.9.1.0' && x.src[1] === 24) },
    { text: 'And now: translate list 1 to the address of Gi0/1, for many at the same time. Then both PCs reach the website', hint: 'ip nat inside source list 1 interface gi0/1 overload', done: (n) => web(n, 'a', '198.51.100.10', 443) && web(n, 'b', '198.51.100.10', 443) },
    { text: 'Which address does the website see, when the PC "Counter" calls?', hint: 'show ip nat translations. The column "Inside global".', is: ['203.0.113.5'] },
    { text: 'Save', hint: 'end, write', done: (n) => kept(n, 'r') },
  ],
  solution: [
    ['r', 'enable', 'configure terminal', 'ip route 0.0.0.0 0.0.0.0 203.0.113.6', 'interface gi0/0', 'ip nat inside', 'interface gi0/1', 'ip nat outside', 'exit', 'access-list 1 permit 10.9.1.0 0.0.0.255', 'ip nat inside source list 1 interface gi0/1 overload', 'end', 'write'],
    ['a', 'curl https://198.51.100.10'],
    ['r', 'show ip nat translations'],
  ],
  after: 'They are online. The first thing they opened was a video of a rooster. I do not ask any more.',
};

/* ------------------------------------------------- when it gets quiet */

export const ospf: NetJob = {
  kind: 'net',
  id: 'nw-ospf',
  title: 'The third one is silent',
  who: 'badong',
  brief: 'Tabo and Timba has a third warehouse now, in Iloilo. Three routers in a triangle. Cebu and Davao already talk to each other with OSPF. Iloilo stands in the corner and says nothing. Introduce it.',
  minutes: 13,
  level: 3,
  learn: 'nw-ospf',
  lab: {
    devices: [
      { id: 'ceb', kind: 'router', name: 'R-CEBU', ports: ['Gi0/0', 'Gi0/1', 'Gi0/2'], x: 22, y: 34, run: ['interface gi0/0', 'ip address 10.1.0.1 255.255.255.0', 'no shutdown', 'interface gi0/1', 'ip address 10.0.0.1 255.255.255.252', 'no shutdown', 'interface gi0/2', 'ip address 10.0.0.9 255.255.255.252', 'no shutdown', 'router ospf 1', 'network 10.0.0.0 0.255.255.255 area 0', 'passive-interface gi0/0'] },
      { id: 'dav', kind: 'router', name: 'R-DAVAO', ports: ['Gi0/0', 'Gi0/1', 'Gi0/2'], x: 78, y: 34, run: ['interface gi0/0', 'ip address 10.2.0.1 255.255.255.0', 'no shutdown', 'interface gi0/1', 'ip address 10.0.0.2 255.255.255.252', 'no shutdown', 'interface gi0/2', 'ip address 10.0.0.5 255.255.255.252', 'no shutdown', 'router ospf 1', 'network 10.0.0.0 0.255.255.255 area 0', 'passive-interface gi0/0'] },
      { id: 'ilo', kind: 'router', name: 'R-ILOILO', ports: ['Gi0/0', 'Gi0/1', 'Gi0/2'], x: 50, y: 0, run: ['interface gi0/0', 'ip address 10.3.0.1 255.255.255.0', 'no shutdown', 'interface gi0/1', 'ip address 10.0.0.10 255.255.255.252', 'no shutdown', 'interface gi0/2', 'ip address 10.0.0.6 255.255.255.252', 'no shutdown'] },
      pc('pi', 'PC Iloilo', 88, 2, '10.3.0.10/24', '10.3.0.1'),
      pc('pc', 'PC Cebu', 14, 74, '10.1.0.10/24', '10.1.0.1'),
      server('sd', 'Stock Davao', 82, 74, '10.2.0.20/24', '10.2.0.1'),
    ],
    links: [['ceb:gi0/1', 'dav:gi0/1'], ['ceb:gi0/2', 'ilo:gi0/1'], ['dav:gi0/2', 'ilo:gi0/2'], ['pi', 'ilo:gi0/0'], ['pc', 'ceb:gi0/0'], ['sd', 'dav:gi0/0']],
  },
  goals: [
    { text: 'How many OSPF neighbors does R-CEBU have at the moment?', hint: 'show ip ospf neighbor on R-CEBU', is: ['1', 'one'] },
    { text: 'On R-ILOILO: start OSPF with the number 1, and let all interfaces in 10.0.0.0 with the wildcard 0.255.255.255 take part, area 0', hint: 'router ospf 1, network 10.0.0.0 0.255.255.255 area 0', done: (n) => !!n.devices.ilo!.ospf?.nets.some((k) => k.net === '10.0.0.0' && k.wild === 8 && k.area === 0) && pings(n, 'pi', 'pc') && pings(n, 'pi', 'sd') },
    { text: 'There are only PCs on Gi0/0 of Iloilo. Announce the network, but do not talk there', hint: 'In router ospf 1: passive-interface gi0/0', done: (n) => !!n.devices.ilo!.ospf?.passive.includes('GigabitEthernet0/0') && pings(n, 'pi', 'pc') },
    { text: 'Which letter stands in front of 10.2.0.0 in the routing table of Iloilo?', hint: 'show ip route on R-ILOILO', is: ['O', 'o'] },
    { text: 'Now the test. An excavator has torn the line between Cebu and Davao: on R-CEBU switch Gi0/1 off. Do the PC in Cebu and the server in Davao still find each other? yes or no', hint: 'On R-CEBU: interface gi0/1, shutdown. Then on PC Cebu: ping 10.2.0.20', is: ['yes', 'y', 'oo'] },
    { text: 'Repair the line again, and save on R-ILOILO', hint: 'On R-CEBU: interface gi0/1, no shutdown. On R-ILOILO: end, write', done: (n) => port(n, 'ceb', 'GigabitEthernet0/1').up && kept(n, 'ilo') && pings(n, 'pc', 'sd') },
  ],
  solution: [
    ['ceb', 'enable', 'show ip ospf neighbor'],
    ['ilo', 'enable', 'configure terminal', 'router ospf 1', 'network 10.0.0.0 0.255.255.255 area 0', 'passive-interface gi0/0', 'end', 'show ip route', 'write'],
    ['ceb', 'configure terminal', 'interface gi0/1', 'shutdown'],
    ['pc', 'ping 10.2.0.20', 'tracert 10.2.0.20'],
    ['ceb', 'no shutdown', 'end'],
  ],
  after: 'It took the way over Iloilo. All by itself. When I began, I would have had to get up at night for that. Now the network does it. I am a bit jealous of it.',
};

export const helper: NetJob = {
  kind: 'net',
  id: 'nw-helper',
  title: 'Nobody hears the shout',
  who: 'marge',
  brief: 'The addresses for all branches come from the head office, from one DHCP server. In the new branch every PC gets 169.254. The server has a pool for them. It just never hears them. Think: where does a shout end?',
  minutes: 10,
  level: 3,
  learn: 'nw-lease',
  lab: {
    devices: [
      { id: 'br', kind: 'router', name: 'BRANCH', ports: ['Gi0/0', 'Gi0/1'], x: 76, y: 2, run: ['interface gi0/1', 'ip address 10.0.0.2 255.255.255.252', 'no shutdown', 'interface gi0/0', 'description PCs', 'ip address 10.7.30.1 255.255.255.0', 'no shutdown', 'exit', 'ip route 0.0.0.0 0.0.0.0 10.0.0.1'] },
      { id: 'hq', kind: 'router', name: 'HEAD-OFFICE', ports: ['Gi0/0', 'Gi0/1'], x: 26, y: 2, run: ['interface gi0/0', 'ip address 10.7.0.10 255.255.255.0', 'no shutdown', 'interface gi0/1', 'ip address 10.0.0.1 255.255.255.252', 'no shutdown', 'exit', 'ip route 10.7.30.0 255.255.255.0 10.0.0.2', 'ip dhcp excluded-address 10.7.30.1 10.7.30.20', 'ip dhcp pool BRANCH', 'network 10.7.30.0 255.255.255.0', 'default-router 10.7.30.1', 'dns-server 10.7.0.53'] },
      server('dns', 'Files', 14, 44, '10.7.0.53/24', '10.7.0.10'),
      pc('a', 'New PC', 82, 44),
    ],
    links: [['hq:gi0/1', 'br:gi0/1'], ['dns', 'hq:gi0/0'], ['a', 'br:gi0/0']],
  },
  goals: [
    { text: 'The branch reaches the head office: ping 10.7.0.10 from the router BRANCH. Does it answer? yes or no', hint: 'On BRANCH: ping 10.7.0.10. Five exclamation marks are a yes.', is: ['yes', 'y', 'oo'] },
    { text: 'So the line is fine. Tell BRANCH to pass the shouts of the PCs on to 10.7.0.10', hint: 'At the port where the PCs shout: interface gi0/0, ip helper-address 10.7.0.10', done: (n) => port(n, 'br', 'GigabitEthernet0/0').helper === '10.7.0.10' },
    { text: 'The new PC asks again and gets an address from 10.7.30', hint: 'On New PC: ipconfig /renew', done: (n) => /^10\.7\.30\./.test(addr(n, 'a')) },
    { text: 'It reaches the files at the head office, 10.7.0.53. And everything is saved', hint: 'On New PC: ping 10.7.0.53. On BRANCH: end, write', done: (n, typed) => pings(n, 'a', 'dns') && kept(n, 'br') && typed.some((t) => /^a: ping 10\.7\.0\.53/.test(t)) },
  ],
  solution: [
    ['br', 'enable', 'ping 10.7.0.10', 'configure terminal', 'interface gi0/0', 'ip helper-address 10.7.0.10', 'end', 'write'],
    ['a', 'ipconfig /renew', 'ping 10.7.0.53'],
  ],
  after: 'One line. I have been looking for the mistake at the server for two hours. Do not tell Badong. He says that shouting never helps.',
};

export const ports: NetJob = {
  kind: 'net',
  id: 'nw-ports',
  title: 'The socket in the waiting room',
  who: 'badong',
  brief: 'In the waiting room there is a network socket, right next to the aquarium. Port 3. It leads directly into the network of the clinic. Only the info screen may use it. And there are five ports that nobody uses. Shut them.',
  minutes: 10,
  level: 2,
  learn: 'nw-base',
  lab: {
    devices: [
      { id: 'sw', kind: 'switch', name: 'SW-CLINIC-1', ports: gi(), x: 50, y: 2, run: ['vlan 10', 'name CLINIC', 'interface range gi1/0/1-8', 'switchport mode access', 'switchport access vlan 10', 'interface gi1/0/1', 'description Reception', 'interface gi1/0/2', 'description Dr. Cruz', 'interface gi1/0/3', 'description Info screen'] },
      pc('rec', 'Reception', 16, 42, '10.7.10.21/24', '10.7.10.1'),
      pc('cruz', 'Dr. Cruz', 50, 48, '10.7.10.22/24', '10.7.10.1'),
      pc('info', 'Info screen', 84, 42, '10.7.10.60/24', '10.7.10.1'),
    ],
    links: [['rec', 'sw:gi1/0/1'], ['cruz', 'sw:gi1/0/2'], ['info', 'sw:gi1/0/3']],
  },
  goals: [
    { text: 'Switch the ports 4 to 8 off', hint: 'interface range gi1/0/4-8, shutdown', done: (n) => [4, 5, 6, 7, 8].every((p) => !port(n, 'sw', p).up) && [1, 2, 3].every((p) => port(n, 'sw', p).up) },
    { text: 'Give them a VLAN that leads nowhere: 999, with the name NOWHERE', hint: 'vlan 999, name NOWHERE, interface range gi1/0/4-8, switchport access vlan 999', done: (n) => /^nowhere$/i.test(n.devices.sw!.vlans[999] ?? '') && [4, 5, 6, 7, 8].every((p) => access(n, 'sw', p, 999)) },
    { text: 'Port 3: only one single device, and it remembers which one (sticky)', hint: 'interface gi1/0/3, switchport port-security, switchport port-security maximum 1, switchport port-security mac-address sticky', done: (n) => ['switchport port-security', 'switchport port-security maximum 1', 'switchport port-security mac-address sticky'].every((x) => port(n, 'sw', 3).misc.includes(x)) },
    { text: 'If somebody plugs in another device, the port should switch itself off', hint: 'switchport port-security violation shutdown', done: (n) => port(n, 'sw', 3).misc.includes('switchport port-security violation shutdown') },
    { text: 'The info screen still works, and everything is saved', hint: 'end, write', done: (n) => pings(n, 'info', 'rec') && kept(n, 'sw') },
  ],
  solution: [['sw', 'enable', 'configure terminal', 'interface range gi1/0/4-8', 'shutdown', 'vlan 999', 'name NOWHERE', 'interface range gi1/0/4-8', 'switchport access vlan 999', 'interface gi1/0/3', 'switchport port-security', 'switchport port-security maximum 1', 'switchport port-security mac-address sticky', 'switchport port-security violation shutdown', 'end', 'write']],
  after: 'On Tuesday somebody plugged in his laptop there. The port has shut itself. The fish saw everything, but they say nothing.',
};

/** The big one on Friday, second part. */
export const wing: NetJob = {
  kind: 'net',
  id: 'nw-move-2',
  title: 'The new wing gets a network',
  who: 'badong',
  brief: 'VLAN 60, the network 10.7.60.0 with /26, the gateway is the first address. The switch in the new wing already hangs on the trunk. The rest is yours.',
  minutes: 16,
  level: 3,
  lab: {
    devices: [
      { id: 'core', kind: 'switch', name: 'CORE', ports: gi(4), x: 54, y: 2, run: ['vlan 20', 'name SERVERS', 'interface gi1/0/1', 'description Router', 'switchport mode trunk', 'interface gi1/0/2', 'description New wing', 'switchport mode trunk', 'switchport trunk allowed vlan 20', 'interface gi1/0/3', 'description Files', 'switchport mode access', 'switchport access vlan 20'] },
      { id: 'r', kind: 'router', name: 'R-CLINIC', ports: ['Gi0/0'], x: 18, y: 2, run: ['interface gi0/0', 'no shutdown', 'interface gi0/0.20', 'encapsulation dot1q 20', 'ip address 10.7.20.1 255.255.255.0'] },
      { id: 'wing', kind: 'switch', name: 'NEW-WING', ports: gi(), x: 54, y: 44, run: ['interface gi1/0/8', 'description Core', 'switchport mode trunk'] },
      server('files', 'Files', 90, 2, '10.7.20.20/24', '10.7.20.1'),
      pc('a', 'Nurse 1', 16, 50),
      pc('b', 'Nurse 2', 90, 50),
    ],
    links: [['r:gi0/0', 'core:gi1/0/1'], ['core:gi1/0/2', 'wing:gi1/0/8'], ['files', 'core:gi1/0/3'], ['a', 'wing:gi1/0/1'], ['b', 'wing:gi1/0/2']],
  },
  goals: [
    { text: 'VLAN 60 with the name NEWWING, on CORE and on NEW-WING', hint: 'On both: vlan 60, name NEWWING', done: (n) => ['core', 'wing'].every((s) => /^newwing$/i.test(n.devices[s]!.vlans[60] ?? '')) },
    { text: 'Ports 1 to 6 in the new wing belong to it', hint: 'On NEW-WING: interface range gi1/0/1-6, switchport mode access, switchport access vlan 60', done: (n) => [1, 2, 3, 4, 5, 6].every((p) => access(n, 'wing', p, 60)) },
    { text: 'On CORE port 2, only VLAN 20 is allowed. 60 has to be added. Added, not replaced!', hint: 'On CORE: interface gi1/0/2, switchport trunk allowed vlan add 60', done: (n) => String(port(n, 'core', 2).allowed) === '20,60' },
    { text: 'On the router: the gateway for VLAN 60, Gi0/0.60 with 10.7.60.1 and the mask for /26', hint: 'interface gi0/0.60, encapsulation dot1q 60, ip address 10.7.60.1 255.255.255.192', done: (n) => ipOn(n, 'r', 'GigabitEthernet0/0.60', '10.7.60.1', bitsOf('255.255.255.192')) && port(n, 'r', 'GigabitEthernet0/0.60').tag === 60 },
    { text: 'Addresses for the PCs: keep .1 to .10 free, pool NEWWING with network, gateway, and 10.7.20.20 as DNS', hint: 'ip dhcp excluded-address 10.7.60.1 10.7.60.10, ip dhcp pool NEWWING, network 10.7.60.0 255.255.255.192, default-router 10.7.60.1, dns-server 10.7.20.20', done: (n) => n.devices.r!.excluded.some(([a, b]) => a === '10.7.60.1' && b === '10.7.60.10') && n.devices.r!.pools.some((p) => p.net === '10.7.60.0' && p.mask === 26 && p.router === '10.7.60.1' && p.dns === '10.7.20.20') },
    { text: 'Both nurses get an address and reach the files on 10.7.20.20', hint: 'ipconfig /renew on both, then ping 10.7.20.20', done: (n) => pings(n, 'a', 'files') && pings(n, 'b', 'files') },
    { text: 'Save, on all three', hint: 'end, write on R-CLINIC, CORE and NEW-WING', done: (n) => kept(n, 'r', 'core', 'wing') },
  ],
  solution: [
    ['core', 'enable', 'configure terminal', 'vlan 60', 'name NEWWING', 'interface gi1/0/2', 'switchport trunk allowed vlan add 60', 'end', 'write'],
    ['wing', 'enable', 'configure terminal', 'vlan 60', 'name NEWWING', 'interface range gi1/0/1-6', 'switchport mode access', 'switchport access vlan 60', 'end', 'write'],
    ['r', 'enable', 'configure terminal', 'interface gi0/0.60', 'encapsulation dot1q 60', 'ip address 10.7.60.1 255.255.255.192', 'exit', 'ip dhcp excluded-address 10.7.60.1 10.7.60.10', 'ip dhcp pool NEWWING', 'network 10.7.60.0 255.255.255.192', 'default-router 10.7.60.1', 'dns-server 10.7.20.20', 'end'],
    ['a', 'ipconfig /renew', 'ping 10.7.20.20'],
    ['b', 'ipconfig /renew', 'ping 10.7.20.20'],
    ['r', 'write'],
  ],
};

export const LABS = { hello, desk, base, vlan, trunk, stick, dhcp, statics, crc, loop, acl, nat, ospf, helper, ports };
