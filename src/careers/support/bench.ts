import type { Values } from '../../work/rig';
import { goodSecret } from '../../work/rig';
import type { CasesJob, ChainJob, EncodeJob, HuntJob, InboxJob, Job, LogRow, LogsJob, MatchJob, SetupJob, WriteJob } from '../../work/types';

/** The bench in the basement: everything that has to be installed, connected and looked after. */

const has = (v: Values, key: string, part: string) => String(v[key]).split(/,\s*/).includes(part);

/* ------------------------------------------------------ one single PC */

export const stick: SetupJob = {
  kind: 'setup',
  id: 'it-stick',
  title: 'Read the names of the drives',
  who: 'mags',
  brief: 'We are installing a PC from scratch today. First we need a stick from which it can start. Look at the names of the drives. Really look at them. I say that every time, and there is a reason for it.',
  minutes: 6,
  learn: 'set-stick',
  rig: 'stick',
  goals: [
    { text: 'Choose the image for Windows 11', hint: 'The first list. An image ends in .iso.', done: (v) => v.image === 'win' },
    { text: 'Check that nobody has changed the file', hint: '"Compare the checksum".', done: (v) => !!v.sum },
    { text: 'Choose the USB stick', hint: '16 GB, letter E:. Not the big one with a name.', done: (v) => v.device === 'e' },
    { text: 'The PC has UEFI. Choose the right kind', hint: 'GPT belongs to UEFI, MBR to the old BIOS.', done: (v) => v.scheme === 'gpt' },
    { text: 'Write the stick', hint: '"Start", then read the warning, then "Yes".', done: (v) => v.done === 'Windows 11, GPT for UEFI' },
  ],
  solution: ['set:image=win', 'do:sum', 'set:device=e', 'set:scheme=gpt', 'do:start', 'do:yes'],
  after: 'Pull it out safely, and put a label on it. In a month there will be nine sticks in this drawer, and nobody will know anything about any of them.',
};

export const boot: SetupJob = {
  kind: 'setup',
  id: 'it-boot',
  title: 'A PC from the year 2016',
  who: 'mags',
  brief: 'This PC got a new little battery today, so it has forgotten everything. It thinks it is January 2016. Set the clock, and make it start from the stick. Without the right time no secure website works, by the way. Certificates look at the date.',
  minutes: 5,
  learn: 'set-uefi',
  rig: 'bios',
  start: { date: '2016-01-01', time: '00:02' },
  goals: [
    { text: 'Today is 2026-03-14', hint: 'Page "Main", in this order: year, month, day.', done: (v) => v.date === '2026-03-14' },
    { text: 'And it is 08:14', hint: 'Page "Main", the field "Time".', done: (v) => v.time === '08:14' },
    { text: 'The USB stick comes first', hint: 'Page "Boot". Move the stick up.', done: (v) => String(v.order).startsWith('usb') },
    { text: 'Save and restart', hint: 'Page "Exit".', done: (v) => !!v.saved && !!v.secure },
  ],
  solution: ['set:date=2026-03-14', 'set:time=08:14', 'page:boot', 'up:order:usb', 'page:exit', 'do:save'],
  after: 'It starts from the stick. And when you are finished, the SSD goes back to the first place. Otherwise somebody leaves a stick in it one day, and calls you.',
};

export const eleven: SetupJob = {
  kind: 'setup',
  id: 'it-eleven',
  title: '"This PC cannot run Windows 11"',
  who: 'mags',
  brief: 'It can, it only does not know it. Somebody has set it up like in 2009. The disk has already been converted to GPT, I did that this morning. Without that it would not start any more after what you are about to do.',
  minutes: 6,
  learn: 'set-uefi',
  rig: 'bios',
  start: { tpm: false, secure: false, csm: true },
  goals: [
    { text: 'Switch on the security chip', hint: 'Page "Security": TPM 2.0.', done: (v) => !!v.tpm },
    { text: 'Switch off the mode for very old systems', hint: 'Page "Boot": CSM.', done: (v) => !v.csm },
    { text: 'Switch on Secure Boot', hint: 'Page "Boot". It only works without CSM.', done: (v) => !!v.secure && !v.csm },
    { text: 'Theo needs virtual machines. Switch on what they need', hint: 'Page "Advanced": Virtualization.', done: (v) => !!v.virt },
    { text: 'Save it', hint: 'Page "Exit".', done: (v) => !!v.saved },
  ],
  solution: ['page:sec', 'set:tpm=true', 'page:boot', 'set:csm=false', 'set:secure=true', 'page:adv', 'set:virt=true', 'page:exit', 'do:save'],
  after: 'And suddenly it can. Half of all PCs that "cannot" only have a switch in the wrong place.',
};

export const install: SetupJob = {
  kind: 'setup',
  id: 'it-install',
  title: 'Windows, from the first page',
  who: 'mags',
  brief: 'Your first installation, with everything that belongs to it. The old Windows on it may go, there is nothing else on this PC. I have checked that. Twice.',
  minutes: 14,
  learn: 'set-windows',
  rig: 'setup',
  start: { d0: 'efi,msr,win,rec' },
  paper: { look: 'note', head: 'Order 307', rows: [['For', 'Cora, Finance'], ['Windows', '11, has to join the domain'], ['Name', 'HH-DT-0307'], ['Old data', 'none, checked']] },
  goals: [
    { text: 'Language, time and currency: Philippines', hint: 'The first list on the first page.', done: (v) => v.lang === 'ph' },
    { text: 'It has to join the domain. Choose the edition that can do that', hint: 'Home cannot do it. Pro can.', done: (v) => v.edition === 'pro' },
    { text: 'Accept the terms, and choose the installation from scratch', hint: '"Custom". An upgrade does not work from a stick.', done: (v) => v.kind === 'custom' },
    { text: 'Delete all old partitions of disk 0', hint: 'Tap one, then "Delete". Four times.', done: (v) => v.kind === 'custom' && v.d0 === '' },
    { text: 'Install Windows into the empty space', hint: 'Tap the unallocated space, then "Next".', done: (v) => !!v.installed },
    { text: 'Restart it so that the setup does not begin again', hint: 'What is still in the PC?', done: (v) => !!v.installed && !v.stickIn },
    { text: 'Country, and the name from the order', hint: 'HH-DT-0307, exactly like that.', done: (v) => v.region === 'ph' && v.pcname === 'HH-DT-0307' },
    { text: 'It belongs to the company', hint: 'Set up for work or school.', done: (v) => v.account === 'work' },
    { text: 'No advertising ID, no optional data. Then on to the desktop', hint: 'Two of the three switches go off.', done: (v) => !!v.ready && !v.ads && !v.diag },
  ],
  solution: ['set:lang=ph', 'do:next', 'set:edition=pro', 'do:next', 'set:terms=true', 'do:next', 'do:custom', 'set:row=efi', 'do:del', 'set:row=msr', 'do:del', 'set:row=win', 'do:del', 'set:row=rec', 'do:del', 'set:row=free', 'do:next', 'do:pull', 'set:region=ph', 'do:next', 'set:pcname=HH-DT-0307', 'do:next', 'do:work', 'set:diag=false', 'set:ads=false', 'do:next'],
  after: 'That was one. For four hundred there is a system that does it by itself. But you have to have done it by hand once, otherwise you do not know what it is doing.',
};

export const photos: SetupJob = {
  kind: 'setup',
  id: 'it-photos',
  title: 'Everything new, but not the photos',
  who: 'f:Fe Villanueva',
  brief: 'It is my own PC from home, Mags said that you may practise on it. Windows is broken. But on the second disk there are all our photos! The wedding, the baptism, my father. There is no copy. I know. I KNOW.',
  minutes: 6,
  learn: 'set-windows',
  rig: 'setup',
  start: { page: 'disk', lang: 'ph', edition: 'home', terms: true, kind: 'custom', d0: 'efi,msr,win,rec', d1: 'photos' },
  goals: [
    { text: 'Delete the four partitions of disk 0. Only those', hint: 'Read the name of the disk before every single "Delete".', done: (v) => v.d0 === '' && v.d1 === 'photos' },
    { text: 'Install Windows into the empty space of disk 0', hint: 'Tap "unallocated space", then "Next".', done: (v) => !!v.installed },
    { text: 'Pull out the stick and restart', hint: 'Otherwise it begins again.', done: (v) => !v.stickIn },
  ],
  solution: ['set:row=efi', 'do:del', 'set:row=msr', 'do:del', 'set:row=win', 'do:del', 'set:row=rec', 'do:del', 'set:row=free', 'do:next', 'do:pull'],
  after: 'They are all there! And I have bought a second disk on the way home. For a copy. Mags has looked at me for a very long time.',
};

export const drivers: SetupJob = {
  kind: 'setup',
  id: 'it-drivers',
  title: 'Four yellow triangles',
  who: 'mags',
  brief: 'Windows is on it, but half of the PC is still a stranger to it. No network, no sound, a blurry picture. Think about which one has to come first. There is a stick with drivers in the PC.',
  minutes: 8,
  learn: 'set-drivers',
  rig: 'devices',
  goals: [
    { text: 'First the one without which nothing can be downloaded', hint: 'The network card. Its driver is on the stick, the hardware ID says which folder.', done: (v) => !!v.lan },
    { text: 'Now the chipset', hint: 'SM Bus Controller. With internet it also works automatically.', done: (v) => !!v.chip },
    { text: 'The sound', hint: 'Multimedia Audio Controller.', done: (v) => !!v.audio },
    { text: 'The graphics card', hint: 'Until now it is only a "Basic Display Adapter".', done: (v) => !!v.gpu },
    { text: 'All updates, and then a restart', hint: 'Two buttons at the bottom. In this order.', done: (v) => !!v.updated && !!v.restarted },
  ],
  solution: ['set:dev=lan', 'set:from=stick', 'set:folder=lan', 'do:install', 'set:dev=chip', 'set:from=auto', 'do:install', 'set:dev=audio', 'do:install', 'set:dev=gpu', 'do:install', 'do:update', 'do:restart'],
  after: 'No more yellow. Now write down which drivers it needs. There are thirty of the same kind standing in the storage room.',
};

export const vendors: MatchJob = {
  kind: 'match',
  id: 'it-vendors',
  title: 'Who made you?',
  who: 'mags',
  brief: 'Every device in a PC carries two numbers: VEN for the maker, DEV for the model. With them you find any driver, also if the sticker has been gone for ten years. These six makers you will meet every week.',
  minutes: 4,
  learn: 'set-drivers',
  left: { title: 'Hardware ID', rows: [['a', 'PCI\\VEN_8086'], ['b', 'PCI\\VEN_10EC'], ['c', 'PCI\\VEN_10DE'], ['d', 'PCI\\VEN_1002'], ['e', 'PCI\\VEN_14E4'], ['f', 'PCI\\VEN_168C']] },
  right: { title: 'Maker', rows: [['1', 'NVIDIA'], ['2', 'Broadcom'], ['3', 'Intel'], ['4', 'Qualcomm Atheros'], ['5', 'Realtek'], ['6', 'AMD']] },
  pairs: [['a', '3'], ['b', '5'], ['c', '1'], ['d', '6'], ['e', '2'], ['f', '4']],
  reasons: [],
  rest: {},
  after: '8086, like the old processor. Intel has a sense of humor. A small one.',
};

const heat = (min: number, temp: number, clock: number, fan: number): LogRow => ({ time: `${min} min`, temp: String(temp), ghz: clock.toFixed(1), fan: String(fan), load: min === 0 ? '4' : '100' });
export const stress: LogsJob = {
  kind: 'logs',
  id: 'it-stress',
  title: 'Twenty minutes at full power',
  who: 'mags',
  brief: 'Before a PC leaves the bench, it has to sweat. All cores at 100 percent, for twenty minutes, and a program writes down what happens. Read it. This one is not allowed to go to Dong like that.',
  minutes: 6,
  learn: 'set-test',
  fields: ['load', 'temp', 'ghz', 'fan'],
  rows: [heat(0, 38, 1.2, 620), heat(1, 61, 4.4, 1450), heat(2, 72, 4.4, 1980), heat(4, 84, 4.4, 2010), heat(6, 93, 4.3, 2015), heat(8, 99, 3.1, 2012), heat(10, 100, 2.6, 2014), heat(14, 100, 2.4, 2011), heat(20, 100, 2.4, 2013)],
  goals: [
    { text: 'How hot does the processor get, in degrees?', is: ['100', '100 degrees', '100 c'], hint: 'The highest number under "temp".', why: '100 degrees. From there on it protects itself' },
    { text: 'The protection: it works slower. At which minute does the speed fall below 4 GHz for the first time?', is: ['8', '8 min', 'minute 8'], hint: 'The column "ghz", from the top.', why: 'In minute 8, from 4.3 to 3.1. That is called throttling' },
    { text: 'Does the fan turn? yes or no', is: ['yes', 'y', 'oo'], hint: 'The column "fan": turns per minute.', why: 'About 2,000 per minute. So the fan is not to blame' },
    { text: 'The fan turns, the cooler is screwed on, and still the heat does not get away. What was forgotten between processor and cooler? Thermal ____', is: ['paste', 'thermal paste', 'grease', 'thermal grease', 'compound'], hint: 'Gray, in a small tube, as much as a pea.', why: 'Paste. Without it there is air in between, and air does not carry any heat away' },
  ],
  after: 'It was me. I have forgotten it. That is why we test everything, also what the boss has built.',
};

/* ----------------------------------------------------- a small network */

export const cables: HuntJob = {
  kind: 'hunt',
  id: 'it-cables',
  title: 'The electrician has drawn a plan',
  who: 'f:Dong Abad',
  brief: 'The new hall gets a network. The electrician has drawn where the cables should run. He is good at electricity. Look over it, please, before the walls are closed. After that it becomes expensive.',
  minutes: 5,
  learn: 'net-route',
  ask: 'Three of these lines will cause trouble. Which ones?',
  source: { look: 'note', head: 'Cat6, all lines from the cabinet', text: ['Copper: at most 90 m in the wall, 100 m altogether', 'Keep away from power cables, cross them at a right angle', 'No tight bends, nothing across a doorway'] },
  lines: [
    'Office 1: 24 m, in the raceway along the ceiling',
    'Office 2: 31 m, in the raceway, two sockets',
    'Gate: 118 m, along the fence',
    'Printer corner: 40 m, through the wall, label P1',
    'Forklift terminal: 55 m, in the same pipe as the 400 volt line',
    'Meeting room: 28 m, across the doorway, with tape over it',
    'Access point: 35 m, ceiling, 3 m reserve in a loose loop',
  ],
  wrong: [
    { at: 2, why: '118 m is too far for copper. Fiber, or a cabinet halfway.' },
    { at: 4, why: 'Power next to data: it hums into the cable. And in one pipe it is simply dangerous.' },
    { at: 5, why: 'On the first day a cart rolls over it, on the second day somebody falls over it.' },
  ],
  after: 'He was offended for five minutes. Then he brought coffee.',
};

export const bag: CasesJob = {
  kind: 'cases',
  id: 'it-bag',
  title: 'What goes into the bag?',
  who: 'mags',
  brief: 'You are driving to Malabon and running four cables there, from the wall to the cabinet. The bag is small, and the next hardware store is closed on Sundays.',
  minutes: 4,
  learn: 'net-route',
  rule: 'You will strip cables, put on plugs and sockets, test them and label them. In an old building with dusty ceilings.',
  noun: ['thing', 'things'],
  need: { cut: 'something to strip the cable', plug: 'something to press on the plugs', socket: 'something for the sockets in the wall', test: 'something that tells you if all eight wires arrive', label: 'something to write on it which cable it is', safe: 'something for your eyes and hands' },
  options: [
    ['Cable stripper', 'cut'],
    ['Crimping pliers', 'plug'],
    ['Punch down tool', 'socket'],
    ['Cable tester', 'test'],
    ['Label maker', 'label'],
    ['Safety glasses and gloves', 'safe'],
    ['Hammer, 2 kg', ''],
    ['A second crimping tool', 'plug'],
    ['Soldering iron', ''],
  ],
  max: 6,
  why: 'One thing for each step, and something for you.',
  after: 'And a sandwich. The sandwich always stands on the list, it is only never on the paper.',
};

const PROVIDER: Values = { ispuser: 'halohalo-malabon@koneksyon', isppass: 'Tilapia-77-Rain' };
export const router: SetupJob = {
  kind: 'setup',
  id: 'it-router',
  title: 'Internet for Malabon',
  who: 'mags',
  brief: 'The new branch has a router. It is still in the state in which it came out of the box: open for the whole street, and the password is "admin". Make something decent out of it.',
  minutes: 12,
  learn: 'net-router',
  rig: 'router',
  start: PROVIDER,
  paper: { look: 'letter', head: 'Letter from the provider', rows: [['Connection', 'PPPoE'], ['User name', 'halohalo-malabon@koneksyon'], ['Password', 'Tilapia-77-Rain']], foot: 'Sticker on the router: admin, admin' },
  goals: [
    { text: 'Sign in to the router', hint: 'User name and password stand on the sticker: admin, admin.', done: (v) => !!v.in },
    { text: 'Connect it with the data from the letter', hint: 'Page "Internet": PPPoE, user name, password, save.', done: (v) => !!v.online },
    { text: 'Wi-Fi: name HaloHalo-Malabon, WPA2 and WPA3, a password with at least 14 characters', hint: 'Page "Wi-Fi". Then save.', done: (v) => v.ssid === 'HaloHalo-Malabon' && (v.wpa === 'mix' || v.wpa === 'wpa3') && goodSecret(v.wifipw, 14) },
    { text: 'Switch off WPS', hint: 'Page "Wi-Fi", right at the bottom. Eight digits can be guessed.', done: (v) => !v.wps },
    { text: 'A new password for the router itself, at least 12 characters', hint: 'Page "Administration".', done: (v) => goodSecret(v.adminpw) },
    { text: 'Nobody may open this page from the internet', hint: 'Page "Administration", the switch.', done: (v) => !v.remote },
    { text: 'New firmware', hint: 'Page "Administration": look for a new firmware.', done: (v) => v.fw === '1.2.0' },
  ],
  solution: ['set:user=admin', 'set:pass=admin', 'do:login', 'page:wan', 'set:wan=ppp', 'set:pppuser=halohalo-malabon@koneksyon', 'set:ppppass=Tilapia-77-Rain', 'do:save', 'page:wifi', 'set:ssid=HaloHalo-Malabon', 'set:wpa=mix', 'set:wifipw=Bangus-sa-Umaga-9', 'set:wps=false', 'do:save', 'page:admin', 'set:newpw=Nobody-Guesses-This-7', 'set:remote=false', 'do:save', 'do:update'],
  after: 'Now write the new password down. Not on the router. In the password manager. The number of times I have typed "admin, admin" somewhere, and it worked ...',
};

const READY: Values = { in: true, wan: 'ppp', pppuser: 'halohalo-malabon@koneksyon', ppppass: 'Tilapia-77-Rain', online: true, ssid: 'HaloHalo-Malabon', wpa: 'mix', wifipw: 'Bangus-sa-Umaga-9', wps: false, adminpw: 'Nobody-Guesses-This-7', remote: false, fw: '1.2.0' };
export const guests: SetupJob = {
  kind: 'setup',
  id: 'it-guests',
  title: 'Drivers want Wi-Fi',
  who: 'm:Jonas Weber',
  brief: 'Every driver who waits at the gate asks for the Wi-Fi. I have given them ours, and now a tablet of a stranger has printed 40 pages of anime. And the printer has a new address every week, so that nobody finds it any more. Can you do something?',
  minutes: 8,
  learn: 'net-router',
  rig: 'router',
  start: { ...PROVIDER, ...READY },
  goals: [
    { text: 'A guest Wi-Fi called HaloHalo-Guests, with a password of its own', hint: 'Page "Guests". The password needs at least 8 characters. Then save.', done: (v) => !!v.guest && v.gssid === 'HaloHalo-Guests' && String(v.gpw).length >= 8 && v.gpw !== v.wifipw },
    { text: 'Guests only get the internet, nothing else', hint: 'Page "Guests", the second switch.', done: (v) => !!v.giso },
    { text: 'Hand out addresses only from 192.168.1.100 to 192.168.1.199', hint: 'Page "Home network": from, to.', done: (v) => v.from === '192.168.1.100' && v.to === '192.168.1.199' },
    { text: 'The printer always gets 192.168.1.20', hint: 'Page "Home network". 20 lies outside of the area, that is right.', done: (v) => !!v.res && v.resip === '192.168.1.20' },
  ],
  solution: ['page:guest', 'set:guest=true', 'set:gssid=HaloHalo-Guests', 'set:gpw=halohalo-2026', 'set:giso=true', 'do:save', 'page:lan', 'set:from=192.168.1.100', 'set:to=192.168.1.199', 'set:resip=192.168.1.20', 'do:save'],
  after: 'No more anime. The drivers are happy. One of them has asked if there is a printer.',
};

export const point: SetupJob = {
  kind: 'setup',
  id: 'it-point',
  title: 'The dead corner upstairs',
  who: 'm:Jonas Weber',
  brief: 'Upstairs there is no Wi-Fi at all. There was still a second router lying around in the storage room, so I have simply plugged it in. Since then nobody has internet. Neither upstairs nor downstairs.',
  minutes: 9,
  learn: 'net-ap',
  rig: 'router',
  start: { ...PROVIDER },
  paper: { look: 'note', head: 'Downstairs', rows: [['Address', '192.168.1.1'], ['Wi-Fi', 'HaloHalo-Malabon'], ['Security', 'WPA2 and WPA3'], ['Password', 'Bangus-sa-Umaga-9'], ['Channel', '1'], ['Addresses', '.100 to .199']] },
  goals: [
    { text: 'Sign in to the second box', hint: 'It has never been set up: admin, admin.', done: (v) => !!v.in },
    { text: 'It should not be a router any more, only an access point', hint: 'Page "Status", the list at the bottom. Then save.', done: (v) => v.mode === 'ap' },
    { text: 'It must not hand out addresses, and it gets 192.168.1.2 itself', hint: 'Page "Home network". Two boxes with .1 is one too many.', done: (v) => !v.dhcp && v.lanip === '192.168.1.2' },
    { text: 'The same Wi-Fi as downstairs: name, security, password', hint: 'The note. Exactly the same, then the phones change over by themselves.', done: (v) => v.ssid === 'HaloHalo-Malabon' && v.wpa === 'mix' && v.wifipw === 'Bangus-sa-Umaga-9' },
    { text: 'But on another channel that does not touch channel 1', hint: 'In the 2.4 GHz band only 1, 6 and 11 leave each other alone.', done: (v) => v.chan === '6' || v.chan === '11' },
  ],
  solution: ['set:user=admin', 'set:pass=admin', 'do:login', 'set:mode=ap', 'do:save', 'page:lan', 'set:dhcp=false', 'set:lanip=192.168.1.2', 'do:save', 'page:wifi', 'set:ssid=HaloHalo-Malabon', 'set:wpa=mix', 'set:wifipw=Bangus-sa-Umaga-9', 'set:chan=6', 'do:save'],
  after: 'Works upstairs and downstairs. I will not plug anything in by myself any more. This week.',
};

/* ----------------------------------------- the first server of your life */

const SRV: Values = { name: 'SRV01', ipmode: 'static', ip: '192.168.10.5', mask: '255.255.255.0', gw: '192.168.10.1', dns: '192.168.10.5', net: '192.168.10.5', zone: 'mnl', updated: true };
const DC: Values = { ...SRV, r_ad: true, r_dns: true, roles: 'r_ad,r_dns', dc: true, domain: 'corp.kariton.example', dsrm: 'Safe-In-The-Safe-1' };
const FULL: Values = { ...DC, r_dhcp: true, roles: 'r_ad,r_dns,r_dhcp', routerdhcp: false, authorized: true, from: '192.168.10.50', to: '192.168.10.200', sgw: '192.168.10.1', sdns: '192.168.10.5', scope: true };
const STAFF: Values = { ...FULL, ou: 'Sales', users: 'jdelrosario', lastuser: 'jdelrosario', groups: 'G-Sales', member: 'jdelrosario' };

export const srv1: SetupJob = {
  kind: 'setup',
  id: 'it-srv1',
  title: 'A name and an address',
  who: 'mags',
  brief: 'Welcome to the training room. This rack belongs to Kariton Supply, a company that does not exist. So you may break everything here. The server has just been installed, its name is a cough, and its address changes. Nobody can rely on something like that.',
  minutes: 8,
  learn: 'srv-first',
  rig: 'server',
  paper: { look: 'note', head: 'Plan for the training room', rows: [['Network', '192.168.10.0, mask 255.255.255.0'], ['Router', '192.168.10.1'], ['Server', 'SRV01, 192.168.10.5'], ['DNS', 'the server itself']] },
  goals: [
    { text: 'Give it the fixed address from the plan: address, mask, gateway, DNS', hint: 'Address: "Fixed". Four fields, then "Apply". DNS is its own address.', done: (v) => v.net === '192.168.10.5' && v.mask === '255.255.255.0' && v.gw === '192.168.10.1' && v.dns === '192.168.10.5' },
    { text: 'And the name SRV01', hint: 'The field "New name", then "Apply".', done: (v) => v.pending === 'SRV01' || v.name === 'SRV01' },
    { text: 'Manila time', hint: 'UTC+08:00. If the clock is wrong, logins fail later.', done: (v) => v.zone === 'mnl' },
    { text: 'Look for updates', hint: 'Before it gets a job. Afterwards every restart hurts.', done: (v) => !!v.updated },
    { text: 'Restart', hint: 'Only after that the name counts.', done: (v) => v.name === 'SRV01' && !v.wait },
  ],
  solution: ['set:ipmode=static', 'set:ip=192.168.10.5', 'set:mask=255.255.255.0', 'set:gw=192.168.10.1', 'set:dns=192.168.10.5', 'do:apply', 'set:newname=SRV01', 'do:apply', 'set:zone=mnl', 'do:updates', 'do:restart'],
  after: 'Name, number, time, updates. The four boring things. Whoever skips them does them later, at night.',
};

export const srv2: SetupJob = {
  kind: 'setup',
  id: 'it-srv2',
  title: 'One address book for everybody',
  who: 'mags',
  brief: 'Now SRV01 gets its first job: it will be the one who knows everybody in this company. Then one login is enough, on every PC. For that it needs two roles, and a password that you hopefully never need.',
  minutes: 8,
  learn: 'srv-domain',
  rig: 'server',
  start: SRV,
  goals: [
    { text: 'Install the directory (AD DS) and DNS', hint: 'Page "Roles": switch on two of them, then install.', done: (v) => has(v, 'roles', 'r_ad') && has(v, 'roles', 'r_dns') },
    { text: 'Make it the first domain controller of corp.kariton.example', hint: 'New fields have appeared at the bottom of the page. The DSRM password needs at least 12 characters.', done: (v) => !!v.dc && v.domain === 'corp.kariton.example' },
    { text: 'A folder (OU) called Sales', hint: 'Page "Users".', done: (v) => has(v, 'ou', 'Sales') },
    { text: 'A user jdelrosario. The first password has to be changed at the first login', hint: 'First password with at least 8 characters, then the switch, then create.', done: (v) => has(v, 'users', 'jdelrosario') && !!v.lastmust },
    { text: 'A group G-Sales, with the new user in it', hint: 'Rights always go to groups. Never to people.', done: (v) => has(v, 'groups', 'G-Sales') && v.member === 'jdelrosario' },
  ],
  solution: ['page:roles', 'set:r_ad=true', 'set:r_dns=true', 'do:addroles', 'set:newdomain=corp.kariton.example', 'set:dsrm=Safe-In-The-Safe-1', 'do:promote', 'page:users', 'set:newou=Sales', 'do:mkou', 'set:uname=jdelrosario', 'set:upw=Welcome-to-Kariton-1', 'set:must=true', 'do:mkuser', 'set:gname=G-Sales', 'do:mkgroup'],
  after: 'Juana can log in on every PC in this room now. She does not exist, but she can log in.',
};

export const srv3: SetupJob = {
  kind: 'setup',
  id: 'it-srv3',
  title: 'Two of them are handing out numbers',
  who: 'mags',
  brief: 'SRV01 should hand out the addresses from now on, because then every PC learns at the same time where DNS is. But the router is still doing it, too. Two who hand out numbers: that is like two people who sell the same seat.',
  minutes: 8,
  learn: 'srv-dhcp',
  rig: 'server',
  start: DC,
  paper: { look: 'note', head: 'Plan', rows: [['Addresses', '192.168.10.50 to 192.168.10.200'], ['Gateway', '192.168.10.1'], ['DNS', '192.168.10.5, the server']] },
  goals: [
    { text: 'Install the role DHCP', hint: 'Page "Roles".', done: (v) => has(v, 'roles', 'r_dhcp') },
    { text: 'Stop the other one: no DHCP on the router any more', hint: 'Page "DHCP", the switch at the top.', done: (v) => !v.routerdhcp },
    { text: 'The directory has to allow it', hint: 'Authorize. That way nobody can simply put up a server of his own.', done: (v) => !!v.authorized },
    { text: 'Create the scope from the plan and activate it', hint: 'Four fields: from, to, gateway, DNS.', done: (v) => !!v.scope && v.from === '192.168.10.50' && v.to === '192.168.10.200' && v.sgw === '192.168.10.1' && v.sdns === '192.168.10.5' },
  ],
  solution: ['page:roles', 'set:r_dhcp=true', 'do:addroles', 'page:dhcp', 'set:routerdhcp=false', 'do:authorize', 'set:from=192.168.10.50', 'set:to=192.168.10.200', 'set:sgw=192.168.10.1', 'set:sdns=192.168.10.5', 'do:scope'],
  after: 'One who hands out numbers, and everybody knows where the address book is. That is how a small network becomes a quiet network.',
};

export const srv4: SetupJob = {
  kind: 'setup',
  id: 'it-srv4',
  title: 'A folder for Sales, and only for Sales',
  who: 'mags',
  brief: 'Sales wants a folder in which everybody can write. The others must not even be able to look inside. There are two doors, one at the entrance and one at the room, and the stricter one always wins.',
  minutes: 7,
  learn: 'srv-share',
  rig: 'server',
  start: STAFF,
  goals: [
    { text: 'Install the file services', hint: 'Page "Roles".', done: (v) => has(v, 'roles', 'r_file') },
    { text: 'Share D:\\Shares\\Sales under the name Sales. Only G-Sales may read and write', hint: 'At the entrance "change" is enough. In the room: G-Sales, modify. With "Everyone: read" at the entrance nobody can write.', done: (v) => v.share === 'Sales' && v.folder === 'D:\\Shares\\Sales' && (v.rights === 'auth/sales' || v.rights === 'efull/sales') },
    { text: 'The documents of the OU Sales should lie on the server from now on: \\\\SRV01\\Home$', hint: 'Page "Policies": folder redirection, linked to OU Sales.', done: (v) => !!v.gpo && v.redir === '\\\\SRV01\\Home$' && v.rlink === 'sales' },
  ],
  solution: ['page:roles', 'set:r_file=true', 'do:addroles', 'page:shares', 'set:folder=D:\\Shares\\Sales', 'set:sname=Sales', 'set:sperm=auth', 'set:nperm=sales', 'do:mkshare', 'page:policy', 'set:redir=\\\\SRV01\\Home$', 'set:rlink=sales', 'do:mkgpo'],
  after: 'If a laptop falls into the sea now, the documents stay dry. Only the laptop is wet.',
};

export const srv5: SetupJob = {
  kind: 'setup',
  id: 'it-srv5',
  title: 'One printer, and nobody installs it',
  who: 'mags',
  brief: 'A printer for Sales, second floor. You can walk to nine PCs and install it nine times. Or you install it once, here, and tomorrow it is simply there. Guess what I am doing.',
  minutes: 7,
  learn: 'srv-print',
  rig: 'server',
  start: { ...STAFF, r_file: true, roles: 'r_ad,r_dns,r_dhcp,r_file' },
  paper: { look: 'note', head: 'The printer', rows: [['Model', 'Lasero 5100'], ['Address', '192.168.10.20'], ['Place', 'second floor, Sales']] },
  goals: [
    { text: 'Install the print services', hint: 'Page "Roles".', done: (v) => has(v, 'roles', 'r_print') },
    { text: 'Add the printer at 192.168.10.20, with the right driver and the name 2F-Sales, shared', hint: 'Page "Printers". PCL 6 is the driver for printing.', done: (v) => v.printer === '2F-Sales' && v.pip === '192.168.10.20' && !!v.pshare },
    { text: 'Everybody in the OU Sales gets it by policy', hint: 'The second switch, then add it.', done: (v) => v.printer === '2F-Sales' && !!v.pdeploy },
    { text: 'And a test page', hint: 'The last button. Never leave without one.', done: (v) => !!v.tested },
  ],
  solution: ['page:roles', 'set:r_print=true', 'do:addroles', 'page:print', 'set:pip=192.168.10.20', 'set:pdriver=pcl', 'set:pname=2F-Sales', 'set:pshare=true', 'set:pdeploy=true', 'do:mkprinter', 'do:testpage'],
  after: 'Nine PCs, one walk. To the printer, for the test page. And because there is a cake in Sales.',
};

export const srv6: SetupJob = {
  kind: 'setup',
  id: 'it-srv6',
  title: 'The whole world is knocking',
  who: 'mags',
  brief: 'The one before you wanted to work from home and simply opened Remote Desktop to the whole internet. Look at the log: 14,000 wrong logins since yesterday. Working from home is fine. But not like this.',
  minutes: 6,
  learn: 'srv-remote',
  rig: 'server',
  start: { ...STAFF, page: 'remote', rdp: true, open3389: true, rwho: 'every', nla: false },
  goals: [
    { text: 'Close the port in the router', hint: 'The last switch. Whoever works from home comes over the VPN.', done: (v) => !v.open3389 },
    { text: 'First the login, then the picture', hint: 'NLA: whoever has no login does not even get to see the screen.', done: (v) => !!v.nla },
    { text: 'Only administrators and the group G-Remote', hint: 'The list "Who may do it?".', done: (v) => v.rwho === 'group' },
    { text: 'Remote Desktop itself stays on. Apply it', hint: 'The button at the bottom.', done: (v) => !!v.rsaved && !!v.rdp && !v.open3389 && !!v.nla && v.rwho === 'group' },
  ],
  solution: ['set:open3389=false', 'set:nla=true', 'set:rwho=group', 'do:saveremote'],
  after: 'Silence in the log. The most beautiful sound that a server can make.',
};

/* ------------------------------------------------- looking after things */

export const shop: InboxJob = {
  kind: 'inbox',
  id: 'it-shop',
  title: 'The workshop after Friday',
  who: 'mags',
  brief: 'Eight things are lying on the bench. Sort them. What still has a value gets a place, what nobody needs any more goes to the right bin. "Somewhere" is not a place.',
  minutes: 5,
  learn: 'care-5s',
  rules: ['Its place: works, and is needed', 'Use again: a part of it is still good', 'E-waste: electronics that are finished', 'Special box: can burn, leak, or contains data'],
  acts: ['Its place', 'Use again', 'E-waste', 'Special box'],
  mails: [
    { from: 'Bench', subject: 'Crimping pliers', body: 'Works. Is always lying somewhere else.', act: 'Its place', why: 'Draw its outline on the board. Then everybody sees when it is missing.' },
    { from: 'Bench', subject: 'Laptop battery, round like a pillow', body: 'From the laptop of Bea.', act: 'Special box', why: 'It can catch fire. In sand, outside, and to the collection point.', fatal: ['E-waste', 'Its place', 'Use again'] },
    { from: 'Bench', subject: 'PC with a dead mainboard', body: 'RAM, SSD and power supply were tested: all good.', act: 'Use again', why: 'Three good parts. Label them with the date of the test.' },
    { from: 'Bench', subject: 'Hard disk that clicks', body: 'From the PC of the payroll office.', act: 'Special box', why: 'Broken for us, but there are still salaries on it. First destroy it, then recycle it.' },
    { from: 'Bench', subject: 'Keyboard, coffee, 2019', body: 'Every third key works.', act: 'E-waste', why: 'It has lived long enough.' },
    { from: 'Bench', subject: 'Toner, half full', body: 'Fits the printer on the second floor.', act: 'Its place', also: ['Use again'], why: 'Storage room, lying flat, with a date on it.' },
    { from: 'Bench', subject: 'Box with 40 VGA cables', body: 'Nobody has needed one since 2021.', act: 'E-waste', also: ['Use again'], why: 'Keep two of them. The copper of the others is waiting for a new life.' },
    { from: 'Bench', subject: 'Cable tester', body: 'Works, the battery inside is new.', act: 'Its place', why: 'Next to the pliers. They belong together.' },
  ],
  after: 'I can see the bench! It is made of wood! Who would have thought that.',
};

export const plan: InboxJob = {
  kind: 'inbox',
  id: 'it-plan',
  title: 'Before it breaks',
  who: 'mags',
  brief: 'We always come when something is broken. This year we want to come once BEFORE that. Which work how often? Put it in the calendar, and then I will hang it up next to the kitchen.',
  minutes: 5,
  learn: 'care-plan',
  rules: ['Every week: quick looks that find trouble early', 'Every month: updates and lists', 'Twice a year: cleaning, testing, opening things', 'Only when needed: never touch it "just because"'],
  acts: ['Every week', 'Every month', 'Twice a year', 'Only when needed'],
  mails: [
    { from: 'List', subject: 'Did the backup run?', body: 'Read the log, look for red.', act: 'Every week', why: 'Even better every day. A backup that has not run for a month is only a feeling.' },
    { from: 'List', subject: 'Load a file back from the backup', body: 'To see if it really works.', act: 'Twice a year', also: ['Every month'], why: 'Nobody needs a backup. Everybody needs a restore.' },
    { from: 'List', subject: 'Windows updates on all PCs', body: 'And look who has not been there for a long time.', act: 'Every month', why: 'They come out on the second Tuesday of the month.' },
    { from: 'List', subject: 'Blow out the dust', body: 'PCs in the hall, with the power off.', act: 'Twice a year', why: 'In the hall perhaps more often. In the office once is enough.' },
    { from: 'List', subject: 'Test the batteries of the UPS', body: 'Pull the plug, on purpose.', act: 'Twice a year', why: 'They last three to five years. And they always die on the day of the typhoon.' },
    { from: 'List', subject: 'Free space on the servers', body: 'Is a disk over 85 percent?', act: 'Every week', why: 'A full disk does not come suddenly. Only nobody has looked.' },
    { from: 'List', subject: 'New BIOS version', body: 'The maker writes: "Improves stability".', act: 'Only when needed', why: 'If it closes a hole or solves your problem: yes. Otherwise leave it alone.' },
    { from: 'List', subject: 'Compare the list of devices with reality', body: 'Who has what, and does it still exist?', act: 'Twice a year', also: ['Every month'], why: 'There is always one laptop that nobody has. And one that nobody knows.' },
  ],
  after: 'It is hanging next to the kitchen. Somebody has already written "cake" into the column "Every week".',
};

export const report: WriteJob = {
  kind: 'write',
  id: 'it-report',
  title: 'Sign here, please',
  who: 'mags',
  brief: 'The PC of Cora is finished. Before you hand it over, write the report. In a year somebody will stand in front of this PC and ask himself what you have done. It could be you.',
  minutes: 6,
  learn: 'care-report',
  medium: 'report',
  to: 'Service report, HH-DT-0307',
  slots: [
    { ask: 'What was the order?', options: [['New installation for Cora Dizon, Finance. The old Windows did not start any more, no old data on it.', 1, 'Who, why, and what was checked before.'], ['PC repaired.', 0.2, 'Which one, for whom, and what was wrong?'], ['Cora wanted a new PC.', 0.1, 'Everybody wants a new PC.']] },
    { ask: 'What did you do?', options: [['Windows 11 Pro installed from scratch, 4 drivers, all updates until 14 March, joined the domain, Office and printer 3F-Finance set up.', 1, 'With versions and a date. That can be repeated.'], ['Everything installed.', 0.2, '"Everything" is something else for everybody.'], ['Windows, some drivers and so on.', 0.1, 'And so on?']] },
    { ask: 'How was it tested?', options: [['20 minutes of full load, at most 74 degrees. Network, sound, printing and login tested together with Cora.', 1, 'A number, a list, and a witness.'], ['It starts.', 0.2, 'So does a jeepney without brakes.'], ['No problems.', 0.3, 'Which ones were you looking for?']] },
    { ask: 'What should the next one know?', options: [['The second memory slot is loose. If it beeps: first look there. Warranty until June 2027.', 1, 'That is worth more than all the rest.'], ['Nothing special.', 0.3, 'Really? You have cursed at the memory slot for ten minutes.'], ['Good luck!', 0, 'Now everybody is afraid of this PC.']] },
    { ask: 'And how does it end?', options: [['Handed over on 14 March, 10:20, Cora has tried everything and signed.', 1, 'When, to whom, and she has seen it herself.'], ['Put it under her desk.', 0.2, 'And the next morning: "It has never worked."'], ['Done!', 0.1, 'Says who?']] },
  ],
  after: 'Cora has signed. With a heart. Finance has never given us a heart before.',
};

export const sheet: EncodeJob = {
  kind: 'encode',
  id: 'it-sheet',
  title: 'Three PCs, checked by Lito',
  who: 'mags',
  brief: 'Lito was in Malabon and checked three PCs. He is good with his hands. With a pen less so. Type it into the list. What nobody can read, you do not guess.',
  minutes: 7,
  learn: 'care-report',
  form: [
    { id: 'tag', label: 'Asset tag' },
    { id: 'serial', label: 'Serial number' },
    { id: 'ram', label: 'Memory in GB', type: 'number' },
    { id: 'disk', label: 'Health of the SSD in percent', type: 'number' },
    { id: 'state', label: 'Result', type: 'pick', options: ['Good', 'Repair', 'Replace'] },
  ],
  records: [
    { paper: { look: 'form', head: 'Check, Malabon, gate', hand: ['HH-DT-0288', 'S/N 7KQ20B3', '8 GB RAM', 'SSD 91 %', 'clean, runs well -> good'] }, is: { tag: 'HH-DT-0288', serial: '7KQ20B3', ram: '8', disk: '91', state: 'Good' } },
    { paper: { look: 'form', head: 'Check, Malabon, office', hand: ['HH-DT-0291', 'S/N 7KQ21(coffee stain)', '16 GB RAM', 'SSD 64 %', 'fan is loud, needs a new one -> repair'] }, is: { tag: 'HH-DT-0291', serial: '?', ram: '16', disk: '64', state: 'Repair' } },
    { paper: { look: 'form', head: 'Check, Malabon, storage room', hand: ['HH-DT-0144', 'S/N 2BX90A8', '4 GB RAM', 'SSD 7 %', 'from 2015, almost dead -> replace'] }, is: { tag: 'HH-DT-0144', serial: '2BX90A8', ram: '4', disk: '7', state: 'Replace' } },
  ],
  rules: ['Exactly as it stands there, with all hyphens', 'Cannot be read? Flag it. Lito will look again'],
  after: 'The coffee was his. He admits it.',
};

export const day: ChainJob = {
  kind: 'chain',
  id: 'it-day',
  title: 'One whole day on the bench',
  who: 'mags',
  brief: 'This is how a practical exam feels: a PC, a network, a server, and in the end somebody asks you why. Take your time, talk while you work, and read everything twice that begins with "delete".',
  minutes: 40,
  learn: 'care-exam',
  parts: [stick, install, stress, router, srv1, srv2, report],
  after: 'Seven stations. If you can do that without looking anything up, then go and get your certificate. I will buy the cake.',
};

/** The same shape as in the other careers, only without customers. */
export const BENCH: { title: string; line: string; jobs: Job[] }[] = [
  { title: 'A PC from nothing', line: 'Stick, switches, Windows, drivers, and then it has to sweat.', jobs: [stick, boot, eleven, install, photos, vendors, drivers, stress] },
  { title: 'A small network', line: 'Cables, a router out of the box, Wi-Fi up to the last corner.', jobs: [cables, bag, router, guests, point] },
  { title: 'Your first server', line: 'In the training room. You may break everything.', jobs: [srv1, srv2, srv3, srv4, srv5, srv6] },
  { title: 'So that it stays like that', line: 'Order, plans, lists, reports.', jobs: [shop, plan, sheet, report] },
  { title: 'The dress rehearsal', line: 'Seven stations in a row, like in a practical exam.', jobs: [day] },
];
export const BENCH_JOBS: Job[] = BENCH.flatMap((s) => s.jobs);
