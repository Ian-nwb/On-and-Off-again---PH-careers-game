import type { Ask, Ctx, TicketDef } from '../../engine/def';
import type { World } from '../../engine/types';
import { DC1, DC2, HUB, account, act, lease, setRow, setStatus } from '../../engine/world';

const gotLease = (c: Ctx) => {
  const nic = c.w.dev.nic;
  if (nic.apipa || !nic.ip?.startsWith('10.20.')) return;
  c.w.dev.reach = 'remote';
  c.w.dev.reachNote = '';
  c.clue(`New address ${nic.ip} from our DHCP server`);
};

export const noLease: TicketDef = {
  id: 'no-lease',
  who: 'dong',
  channel: 'phone',
  subject: 'No internet in dispatch',
  body: 'Boss, my PC has no internet. The one next to me works. I have three trucks waiting for their manifests and the drivers are starting to sing.',
  kind: 'incident',
  triage: [3, 1],
  triageWhy: 'One PC, but the work has stopped. Low impact, high urgency: P3.',
  skills: ['network'],
  kb: ['ipconfig', 'dns', 'rogue', 'vpn'],
  setup(w) {
    Object.assign(w.dev.nic, {
      apipa: true,
      ip: '169.254.77.12',
      mask: '255.255.0.0',
      gw: null,
      dhcpServer: null,
      dns: [],
    });
    w.dev.reach = 'voice';
    w.dev.reachNote = 'His PC is offline, so Dong types the commands for you.';
    setStatus(w, 'dc', { text: 'Healthy. DHCP maintenance 07:40 to 08:01, finished' });
  },
  asks: [
    {
      id: 'light',
      say: 'Is there a light where the network cable goes in?',
      reply: 'Green one, blinking. Orange one too. Very festive.',
      clue: 'Link lights are on, so the cable is fine',
    },
    {
      id: 'when',
      say: 'What time did you switch it on?',
      reply: 'Ten to eight. I was early. Please write that down somewhere.',
      clue: 'PC was switched on at 07:50',
    },
    {
      id: 'icon',
      say: 'What does the network icon look like?',
      reply: 'A little globe with a "no entry" sign on it.',
      clue: 'Windows says: no internet access',
    },
    {
      id: 'joke',
      say: 'Can you use the PC next to you?',
      reply: "Jun is watching basketball on it. He says after this quarter.",
      mood: 1,
    },
  ],
  on: {
    'cmd:ipconfig': (c) => {
      if (c.w.dev.nic.apipa) c.clue('IP address is 169.254.77.12, no gateway');
    },
    'cmd:ipconfig /renew': gotLease,
  },
  then: {
    restarted(c) {
      Object.assign(c.w.dev.nic, lease(1, 'dong'));
      c.sys(`${c.w.dev.host} is back and it has an address.`);
      gotLease(c);
    },
  },
  fixed: (w) => !w.dev.nic.apipa && !!w.dev.nic.ip?.startsWith('10.20.'),
  works: 'Manifests are printing. Trucks are moving. The singing has stopped.',
  broken: 'Still the globe. Still the sign.',
  finish: ['resolve'],
  bounce: 'Network sent it back: "169.254 means no lease. Did you try a renew?"',
  notes: [
    {
      text: 'One PC in dispatch had no network. Link lights OK, ipconfig showed 169.254.77.12, so no DHCP lease. PC was started during DHCP maintenance (07:40 to 08:01). ipconfig /renew gave it a 10.20.1 address. Dong confirmed.',
      q: 'good',
      why: 'The address in the note proves the cause. Network can match it to the maintenance window.',
    },
    { text: 'Internet was down, now it is up.', q: 'bad', why: 'The internet was never down. One PC had no address.' },
    {
      text: 'Replaced the network cable.',
      q: 'bad',
      why: 'The lights were on and nothing was replaced. This sends the next tech the wrong way.',
    },
  ],
  hints: [
    'The cable has lights, so go one step up: what address does the PC have? Have him type ipconfig.',
    '169.254 means no DHCP server answered. Maintenance is over now, so ask again: ipconfig /renew.',
  ],
  debrief: {
    title: '169.254 means nobody answered',
    body: 'Windows gives itself a 169.254 address when it asks for one and no DHCP server replies. The cable is fine, the lease is missing. "Media disconnected" is the other one: that is the cable. Windows does retry by itself every few minutes, but trucks do not wait.',
  },
  interview: {
    q: 'ipconfig shows 169.254.x.x. What does that tell you?',
    hits: [
      'The PC could not reach a DHCP server and gave itself an address (APIPA)',
      'The link is up, because a dead cable shows "Media disconnected"',
      'Check whether others are affected, then ipconfig /release and /renew',
      'If it comes back, look at the switch port, the VLAN or the DHCP server',
    ],
  },
  par: 9,
};

export const wrongDns: TicketDef = {
  id: 'wrong-dns',
  who: 'bea',
  channel: 'chat',
  subject: "Hub won't open",
  body: "heyy the Hub is down again?? hub.mostlyfreight.example can't be reached. youtube works, google works, all the important stuff works. theo's laptop opens it fine, he's being smug about it",
  kind: 'incident',
  triage: [3, 2],
  triageWhy: 'One laptop, and she can still work. Low impact, medium urgency: P4.',
  skills: ['network'],
  kb: ['dns', 'ipconfig', 'vpn', 'slow'],
  setup(w) {
    w.dev.nic.dnsManual = true;
    w.dev.nic.dns = ['8.8.8.8', '8.8.4.4'];
    setRow(w, 'network', 'dns', {
      value: 'Manual: 8.8.8.8, 8.8.4.4',
      tone: 'warn',
      actions: [act('auto', 'Set to automatic', 1)],
    });
  },
  asks: [
    {
      id: 'error',
      say: 'What does the error say, exactly?',
      reply: '"This site can\'t be reached. DNS_PROBE_FINISHED_NXDOMAIN". so helpful',
      clue: 'Error is NXDOMAIN: the name was not found',
    },
    {
      id: 'change',
      say: 'Did you change anything on the laptop lately?',
      reply: 'nooo\n\nok so a video said if you put 8.8.8.8 in the settings the internet gets faster',
      clue: 'She typed 8.8.8.8 into the network settings',
    },
    {
      id: 'others',
      say: 'Is it only the Hub, or the shared drive too?',
      reply: "oh. yeah files01 is gone too. i thought that was just tuesday",
      clue: 'Everything internal is gone by name, everything public works',
    },
    { id: 'joke', say: 'Have you tried using the Hub less?', reply: 'i would LOVE to', mood: 3 },
  ],
  on: {
    'cmd:ipconfig /all': (c) => {
      if (c.w.dev.nic.dnsManual) c.clue('DNS servers are 8.8.8.8 and 8.8.4.4');
    },
    'cmd:nslookup hub.mostlyfreight.example': (c) => {
      if (c.w.dev.nic.dnsManual) c.clue('Her laptop asks 8.8.8.8 for the Hub, and 8.8.8.8 has never heard of it');
    },
    'cmd:nslookup hub': (c) => {
      if (c.w.dev.nic.dnsManual) c.clue('Her laptop asks 8.8.8.8 for the Hub, and 8.8.8.8 has never heard of it');
    },
    [`cmd:ping ${HUB}`]: (c) => c.clue('The Hub answers by IP address, so the server is up'),
    'app:network/dns/auto': (c) => {
      c.w.dev.nic.dnsManual = false;
      c.w.dev.nic.dns = [DC1, DC2];
      setRow(c.w, 'network', 'dns', { value: 'Automatic (DHCP)', tone: 'ok', actions: [] });
      c.sys(`DNS is automatic again: ${DC1}, ${DC2}.`);
    },
  },
  fixed: (w) => w.dev.nic.dns.includes(DC1),
  works: 'omg its back. now i have to read the policy thing nina sent',
  broken: "nope. can't be reached",
  finish: ['resolve'],
  bounce: 'Network sent it back: "Works for everyone else. Check her DNS settings."',
  notes: [
    {
      text: 'Internal sites failed on one laptop only. nslookup showed it was using 8.8.8.8, which does not know our internal names. User had set DNS by hand. Set it back to automatic, Hub and FILES01 open, user confirmed.',
      q: 'good',
      why: 'Scope, proof, cause, fix. This is what a searchable note looks like.',
    },
    { text: 'DNS issue, fixed.', q: 'meh', why: 'It usually is. Which DNS issue, on what, and how did you fix it?' },
    { text: 'Restarted the Hub server.', q: 'bad', why: 'You did not, and the Hub was never down.' },
  ],
  hints: [
    'It works for Theo, so the Hub is fine. Ask her laptop where it looks names up: nslookup hub.mostlyfreight.example.',
    'Public DNS cannot know our internal names. In her network settings, put DNS back to automatic.',
  ],
  debrief: {
    title: 'It was DNS',
    body: 'If the IP address answers and the name does not, the problem is name lookup. Internal names only exist on the company DNS servers. A laptop pointed at 8.8.8.8 can find the whole world except its own office.',
  },
  interview: {
    q: 'You can ping a server by IP but not by name. What is wrong?',
    hits: [
      'Name resolution, so DNS. The network path is fine',
      'nslookup the name and look at which server answers',
      'Compare the DNS servers in ipconfig /all with a working PC',
      'Fix the DNS setting, flush the cache, test by name',
    ],
  },
  par: 9,
};

export const hotelWifi: TicketDef = {
  id: 'hotel-wifi',
  who: 'owen',
  channel: 'phone',
  subject: "VPN won't connect",
  body: "Hey, it's Owen. I'm at a hotel and the VPN says it can't reach the server. I've got a client demo in forty minutes and the deck is on the share.",
  kind: 'incident',
  triage: [3, 1],
  triageWhy: 'One person, with a demo in forty minutes. Low impact, high urgency: P3.',
  skills: ['network', 'people'],
  kb: ['vpn', 'ipconfig', 'dns', 'verify'],
  setup(w) {
    Object.assign(w.dev.nic, {
      name: 'Wi-Fi',
      ip: '172.16.40.23',
      mask: '255.255.248.0',
      gw: '172.16.40.1',
      dhcpServer: '172.16.40.1',
      dns: ['172.16.40.1'],
    });
    w.flags.captive = true;
    w.dev.reach = 'voice';
    w.dev.reachNote = 'No internet on his side, so the remote tool cannot find him.';
  },
  asks: [
    {
      id: 'web',
      say: 'Can you open any normal website?',
      reply: 'Hang on. No. Nothing opens. It says "Connected, no internet".',
      clue: 'No website opens, so it is not only the VPN',
    },
    {
      id: 'popup',
      say: 'Did the hotel Wi-Fi ask for a room number or a login?',
      reply: 'Something popped up earlier. I closed it, it looked like an ad.',
      clue: "He closed the hotel's sign-in page",
    },
    {
      id: 'portal',
      say: 'Open a browser, go to http://example.com and see if the hotel page comes back.',
      when: (t) => t.asked.includes('popup'),
      reply: "There it is. Room number, surname, and it wants to send me offers. Fine. I'm online. VPN is connecting.",
      mood: 6,
      do: (c) => {
        c.flag('captive', false);
        c.flag('online');
        c.flag('portal');
        c.w.dev.reach = 'remote';
        c.w.dev.reachNote = '';
      },
    },
    {
      id: 'hotspot',
      say: 'Can you use your phone as a hotspot for now?',
      reply: 'One bar and a prayer. Okay, VPN is up. It is slow, but it is up.',
      do: (c) => c.flag('online'),
      clue: 'Phone hotspot works, barely',
    },
    {
      id: 'reinstall',
      say: "Let's uninstall the VPN client and install it again.",
      cost: 12,
      reply: 'It wants to download the installer. With what internet?',
      mood: -14,
      do: (c) => c.miss('reinstall'),
    },
  ],
  fixed: (w) => w.flags.online === true,
  root: (w) => w.flags.portal === true,
  relapse: "Owen's phone ran out of data on slide four.",
  works: 'Deck is open. You just saved a very boring demo.',
  broken: "Still can't reach the server.",
  finish: ['resolve'],
  bounce: 'Network sent it back: "61 people are on the VPN right now. It is something at his end."',
  notes: [
    {
      text: "VPN failed from a hotel. No website opened either. User had closed the hotel's Wi-Fi sign-in page. Reopened it in a browser, signed in, VPN connected, share opens, user confirmed.",
      q: 'good',
      why: 'It shows the VPN was never the problem, which saves the Network team a look.',
    },
    { text: 'Hotel internet is bad. Not our problem.', q: 'bad', why: 'He is our user, so it is our problem until he can work.' },
    { text: 'Reset his VPN account.', q: 'bad', why: 'You did not, and it would not have helped.' },
  ],
  hints: [
    'The VPN needs internet first. Find out if he can open anything at all.',
    'Hotels make you sign in on a web page. He closed it. Get it back by opening any plain http page.',
  ],
  debrief: {
    title: 'Check the layer below',
    body: '"VPN is broken" often means "there is no internet yet". Hotels, airports and cafes hold you on a sign-in page (a captive portal) until you accept it. No remote tool can help here. Good questions can.',
  },
  interview: {
    q: "A remote user can't connect to the VPN. What do you ask first?",
    hits: [
      'Do normal websites open? Internet first, VPN second',
      'Where are you, and does that Wi-Fi need a sign-in page',
      'What is the exact error, and did it work yesterday',
      'Is it one person or everyone? Check the VPN status page',
    ],
  },
  par: 7,
};

const APPROVED = 'Arturo approved Invoices, read and write. Not payroll';

export const financeShare: TicketDef = {
  id: 'finance-share',
  who: 'hana',
  channel: 'portal',
  subject: 'Access to the Finance folder',
  body: 'Hello. I am helping with month end from next week. Please give me the same access as Ramon. I need the Invoices folder by Thursday. Thank you. Hana Sato, Bookkeeper.',
  kind: 'request',
  triage: [3, 3],
  triageWhy: 'One person, needed later this week. Low impact, low urgency: P5.',
  skills: ['accounts', 'tickets'],
  kb: ['access', 'unlock', 'software', 'leaver'],
  people: ['ramon'],
  setup(w) {
    account(w, 'hana').groups = ['Domain Users', 'SG-VPN-Users'];
    account(w, 'ramon').groups = ['Domain Users', 'SG-Finance-Invoices-RO', 'SG-Finance-Payroll-RW', 'SG-HRIS-Users'];
  },
  asks: [
    {
      id: 'need',
      say: 'Which folder do you need, and do you only read or also save files there?',
      reply: 'Invoices. I have to save the month-end files there.',
      clue: 'Needs Invoices, read and write',
    },
    {
      id: 'approve',
      say: "That folder belongs to Arturo. I'll ask him to approve it.",
      reply: 'Of course. He is quicker before lunch.',
      do: (c) => c.wait(12, 'Waiting for Arturo to approve', 'approved'),
    },
    {
      id: 'why',
      say: 'Why the same as Ramon?',
      reply: 'Things open when he clicks them. That was the whole theory.',
      mood: 2,
    },
    {
      id: 'signout',
      say: 'Can you sign out and back in, so Windows picks up the new group?',
      when: (_, w) => account(w, 'hana').groups.includes('SG-Finance-Invoices-RW'),
      reply: 'Done. That was quick.',
      do: (c) => c.flag('fresh'),
    },
  ],
  on: {
    'dir:group-add': (c) => {
      const right = c.arg === 'SG-Finance-Invoices-RW';
      if (!c.w.flags.approved) c.strike('Gave access before the owner of the folder approved it.');
      if (!right && c.arg !== 'SG-Finance-Invoices-RO') c.strike('Gave more access than the request needed.');
      c.clue(`Added to ${c.arg}`);
    },
  },
  then: {
    approved(c) {
      c.flag('approved');
      c.other('Arturo Vance', 'Approved for Invoices, read and write. Not payroll.');
      c.clue(APPROVED);
    },
  },
  fixed: (w) => account(w, 'hana').groups.includes('SG-Finance-Invoices-RW') && w.flags.fresh === true,
  works: 'I can open Invoices and save a file. That was painless, thank you.',
  broken: (w) =>
    account(w, 'hana').groups.includes('SG-Finance-Invoices-RW')
      ? 'It still says access denied. Do I need to do something on my side?'
      : 'Access denied.',
  finish: ['resolve'],
  bounce: 'Systems sent it back: "Group membership is a desk job. Is there an approval?"',
  notes: [
    {
      text: 'Hana Sato needs to save month-end files in Finance Invoices. Approved by the folder owner, Arturo Vance. Added to SG-Finance-Invoices-RW only. She signed out and in, access confirmed.',
      q: 'good',
      why: 'Who asked, who approved, exactly what was given. An auditor could stop reading here.',
    },
    { text: "Copied Ramon's access to Hana.", q: 'bad', why: 'Ramon can open payroll and HR files. Never copy a colleague.' },
    { text: 'Gave access to Finance as requested.', q: 'meh', why: 'Which folder, which group, and who said yes?' },
  ],
  hints: [
    'This is a request, not a fault. The person who owns the folder has to approve it before you touch a group.',
    'Look at what Ramon can open. She needs Invoices with write access and nothing else, and then a fresh sign-in.',
  ],
  debrief: {
    title: 'Never copy a colleague',
    body: 'Give the smallest access that does the job, after the data owner approves it, through a group and not directly. New groups only count from the next sign-in, which is why "it still doesn\'t work" is the normal first answer.',
  },
  interview: {
    q: 'A user wants the same access as a teammate. What do you do?',
    hits: [
      'Ask what they need to do, not who they want to be',
      'Get approval from the owner of the data, in the ticket',
      'Add them to the one group that fits: least privilege',
      'Have them sign out and in, then confirm it works',
    ],
  },
  par: 8,
};

/* ------------------------------------------------ two tickets, one cause */

const rogueSetup = (ip: string) => (w: World) => {
  Object.assign(w.dev.nic, {
    ip,
    mask: '255.255.255.0',
    gw: '192.168.0.1',
    dhcpServer: '192.168.0.1',
    dns: ['192.168.0.1'],
  });
  w.flags.rogue = true;
  w.dev.reach = 'voice';
  w.dev.reachNote = 'The remote tool cannot reach that PC, so the user types for you.';
};

const rogueAsks = (scopeReply: string): Ask[] => [
  { id: 'scope', say: 'Is it only you?', reply: scopeReply, clue: 'Only one corner of 2F is affected' },
  {
    id: 'new',
    say: 'Has anyone plugged in anything new up there?',
    reply: 'Dennis brought a Wi-Fi box from home this morning. He says the office Wi-Fi is for peasants.',
    clue: 'Dennis plugged a home router into the wall',
  },
  {
    id: 'unplug',
    say: 'Can you ask Dennis to unplug it and put it back in his bag?',
    when: (t) => t.asked.includes('new'),
    reply: "DENNIS. Okay, it's out of the wall. He's sulking.",
    mood: 4,
    clue: 'The home router is unplugged',
    do: (c) => c.flag('rogue', false),
  },
  {
    id: 'restart',
    say: 'Can you restart your PC?',
    reply: 'Fine. Restarting.',
    do: (c) => c.restart(),
  },
];

const rogueOn: TicketDef['on'] = {
  'cmd:ipconfig': (c) => {
    const ip = c.w.dev.nic.ip ?? '';
    if (ip.startsWith('192.168.')) c.clue(`Address is ${ip}. Ours all start with 10.20`);
  },
  'cmd:ipconfig /all': (c) => {
    if (c.w.dev.nic.dhcpServer?.startsWith('192.168.')) c.clue('DHCP server is 192.168.0.1. Ours is 10.20.0.10');
  },
  'cmd:ipconfig /renew': gotLease,
  shared: (c) => c.flag('rogue', false),
};

const rogueThen: TicketDef['then'] = {
  restarted(c) {
    if (c.w.flags.rogue) {
      c.w.dev.nic.ip = '192.168.0.105';
      return c.sys(`${c.w.dev.host} is back. Its address is 192.168.0.105.`);
    }
    Object.assign(c.w.dev.nic, lease(2, c.w.dev.owner));
    c.sys(`${c.w.dev.host} is back with a proper address.`);
    gotLease(c);
  },
};

const rogueBase = {
  kind: 'incident',
  skills: ['network'],
  kb: ['rogue', 'ipconfig', 'dns', 'major'],
  problem: 'rogue',
  on: rogueOn,
  then: rogueThen,
  fixed: (w) => !!w.dev.nic.ip?.startsWith('10.20.'),
  root: (w) => !w.flags.rogue && !!w.dev.nic.ip?.startsWith('10.20.'),
  finish: ['resolve', 'network'],
  teamReply: 'Sol, Network: "Good catch with the DHCP server address. I am turning on DHCP snooping for 2F."',
  notes: [
    {
      text: 'Two PCs in one corner of 2F got 192.168.0.x addresses. ipconfig /all showed DHCP server 192.168.0.1, not ours. A home router was plugged into a wall jack. Unplugged it, renewed the addresses, users confirmed. Network informed.',
      q: 'good',
      why: 'The DHCP server address is the evidence. Network can now protect the ports.',
    },
    { text: 'Dennis broke the network with his toy router.', q: 'bad', why: 'Accurate, and still not a ticket note. What did you see, and what did you do?' },
    { text: 'Users had wrong IP. Renewed.', q: 'meh', why: 'It works today. Where did the wrong address come from?' },
  ],
  hints: [
    'Same floor, same time, same trouble. Look at the address first: ipconfig /all, and read the DHCP server line.',
    '192.168.0.1 is not ours. Something up there is handing out addresses. Ask what was plugged in, get it unplugged, then ipconfig /renew.',
  ],
  debrief: {
    title: 'Two DHCP servers enter',
    body: 'A home router plugged into the office network answers DHCP requests too. Whoever answers first wins, so only some people break, which looks random. The DHCP Server line in ipconfig /all gives it away.',
  },
  interview: {
    q: 'Several people in one area lose the network at the same time. How do you approach it?',
    hits: [
      'Look for what they share: floor, switch, time, a change',
      'Compare ipconfig /all from a broken PC and a working one',
      'Link the tickets so everyone gets the same update',
      'Bring evidence when you escalate: addresses, ports, start time',
    ],
  },
  par: 11,
} satisfies Partial<TicketDef>;

export const rogueMarco: TicketDef = {
  ...rogueBase,
  id: 'rogue-marco',
  who: 'marco',
  channel: 'phone',
  subject: 'Everything is offline in our corner',
  body: "Marco, second floor. The Hub is gone, the share is gone, the internet is gone. It's me and Jaz. The far end of the floor is fine, which feels personal.",
  triage: [2, 2],
  triageOk: [[2, 1]],
  triageWhy: 'More than one person on the same floor, partly stopped. Medium impact, medium urgency: P3. High urgency is fine too.',
  setup: rogueSetup('192.168.0.104'),
  asks: rogueAsks('Me and Jaz. Everyone past the coffee machine is fine.'),
  works: 'Hub is back. Share is back. Dennis is not speaking to me, so that is three wins.',
  broken: 'Still nothing.',
};

export const rogueJaz: TicketDef = {
  ...rogueBase,
  id: 'rogue-jaz',
  who: 'jaz',
  channel: 'chat',
  subject: 'no wifi no wired no nothing',
  body: "hi it's jaz, 2F. nothing loads on my laptop, wifi or cable. marco next to me has the same thing. sending this from my phone",
  triage: [2, 2],
  triageOk: [[3, 1], [2, 1]],
  triageWhy: 'She says Marco has it too, so it is more than one person. Medium impact, medium urgency: P3.',
  setup: rogueSetup('192.168.0.106'),
  asks: rogueAsks("marco too. we're sharing one hotspot like animals"),
  works: "it's back!! i can stop pretending to read a book",
  broken: 'nope',
};
