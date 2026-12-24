import type { Ask, Ctx, TicketDef } from '../../engine/def';
import type { PersonId, World } from '../../engine/types';
import { setRow, setStatus } from '../../engine/world';
import { PEOPLE } from '../people';
import { type Opening, fill } from './kit';

/** One cause, several tickets. The skill is to notice. */
export interface Incident {
  id: string;
  days: { title: string; line: string }[];
  /** For the case book. */
  title: string;
  interview: TicketDef['interview'];
  /** When the first call comes in. Some of the evidence quotes a time. */
  at: string;
  /** Variants are picked by the shift: a floor, a cable, or nothing. */
  variants: string[];
  /** Who reports it, first caller first. */
  reporters: (variant: string) => PersonId[];
  openings: Opening[];
  build: (variant: string, who: PersonId, nth: number) => Omit<TicketDef, 'id' | 'who' | 'channel' | 'subject' | 'body' | 'kind' | 'problem' | 'major' | 'interview' | 'works' | 'broken'> &
    Partial<Pick<TicketDef, 'works' | 'broken'>>;
}

const SOL = 'Sol Amari, Network';
const WREN = 'Wren Okafor, Systems';
const IRIS = 'Iris Vale, Security';

/* ------------------------------------------------------------------- loop */

const ROOMS: Record<string, { room: string; tidy: PersonId; sw: string; n: string }> = {
  f5: { room: 'Boardroom 501', tidy: 'priya', sw: 'sw5', n: '5F' },
  f4: { room: 'Studio 401', tidy: 'theo', sw: 'sw4', n: '4F' },
  f3: { room: 'Meeting room 301', tidy: 'nina', sw: 'sw3', n: '3F' },
  f2: { room: 'Meeting room 201', tidy: 'dennis', sw: 'sw2', n: '2F' },
  f1: { room: 'Break room 101', tidy: 'fe', sw: 'sw1', n: '1F' },
};
const ON_FLOOR: Record<string, PersonId[]> = {
  f5: ['priya', 'arturo', 'victoria'],
  f4: ['theo', 'bea'],
  f3: ['cora', 'ramon', 'nina'],
  f2: ['jaz', 'dennis', 'marco'],
  f1: ['fe', 'dong'],
};
/** What the honest cables lead to. The looped one takes over jacks 14 and 15. */
const RUNS: [string, string][] = [
  ['jack10', 'wifi'],
  ['jack11', 'phone'],
  ['jack12', 'screen'],
  ['jack16', 'dock'],
];
const CABLES = ['ap', 'phone', 'screen', 'loose', 'dock'];

const calmSwitch = (w: World, sw: string) => setStatus(w, sw, { tone: 'ok', text: 'Healthy, CPU 7%' });

export const loop: Incident = {
  id: 'loop',
  at: '16:48',
  title: 'Many tickets, one cause',
  interview: {
    q: 'Ten people from one floor call within five minutes. What do you do?',
    hits: [
      'Treat it as one major incident, not ten tickets, and link them',
      'Check the monitoring, get the start time and what changed',
      'Escalate to the network team with evidence, stay available as hands on site',
      'Send regular updates, and confirm with users when it is back',
    ],
  },
  days: [
    { title: 'Somebody tidied up', line: 'A whole floor, all at once. You have seen this before.' },
    { title: 'Both ends', line: 'One cable, two jacks, and a very busy switch.' },
  ],
  variants: ['f5', 'f3', 'f2', 'f1', 'f4'].flatMap((floor) => CABLES.map((c) => `${floor}-${c}`)),
  reporters: (v) => ON_FLOOR[v.split('-')[0]!]!,
  openings: [
    { channel: 'phone', subject: 'Nothing works up here', body: 'Hi, {first}. Everything just stopped. Wi-Fi, cable, the desk phones. I am calling from my mobile, by the window.' },
    { channel: 'portal', subject: 'No network for the whole floor', body: 'No network on our floor, Wi-Fi or cable, for the last few minutes. Sent from my phone. {name}.' },
    { channel: 'chat', subject: 'is the internet broken', body: 'is it just me or did the internet die. {first}, from my phone' },
  ],
  build(variant) {
    const [floor = 'f2', culprit = 'loose'] = variant.split('-');
    const { room, tidy, sw, n } = ROOMS[floor]!;
    return {
      triage: [2, 1],
      triageOk: [[1, 1], [3, 1], [2, 2]],
      triageWhy: 'A whole floor has stopped. Medium impact, high urgency: P2, and a candidate for a major incident.',
      skills: ['network', 'people'],
      kb: ['major', 'rogue', 'ipconfig', 'verify'],
      setup(w) {
        w.flags.storm = true;
        w.dev.reach = 'voice';
        w.dev.reachNote = `Nothing on ${n} can be reached.`;
        setStatus(w, sw, { tone: 'bad', text: 'CPU 99%. Broadcast storm. Ports 14 and 15 see the same devices' });
        const runs = [...RUNS];
        w.bench = {
          kind: 'wall',
          room,
          cables: Object.fromEntries(
            CABLES.map((c) => {
              const [a, b] = c === culprit ? ['jack14', 'jack15'] : runs.shift()!;
              return [c, { a: a!, b: b!, pulled: false }];
            }),
          ),
        };
      },
      asks: [
        { id: 'scope', say: 'Is it only you, or the whole floor?', reply: 'Everybody. We have started talking to each other.', clue: `All of ${n} is down, Wi-Fi and cable` },
        { id: 'before', say: 'What happened just before it stopped?', reply: `Nothing. Somebody was tidying up in ${room}.`, clue: `${room} was being tidied just before` },
        {
          id: 'restart',
          say: 'Can you restart your PC?',
          reply: 'If you say so.',
          do: (c) => {
            c.miss('restart');
            c.restart();
          },
        },
        {
          id: 'update',
          say: "It's the whole floor, and we're on it. I'll call you back in fifteen minutes with news.",
          reply: "Good. I'll tell the others. They were about to come down there.",
          mood: 11,
          clue: 'The floor knows you are working on it',
        },
      ],
      on: {
        major: (c) => {
          c.other(SOL, `I'm twenty minutes away. The ${n} switch is drowning, and ports 14 and 15 are hearing each other. That's a loop. Can you be my hands?`);
          c.clue('Sol: ports 14 and 15 are looped');
          c.sys(`Major incident declared. Status page updated, every ${n} ticket is linked to this one.`);
        },
        'tool:status': (c) => c.clue(`Switch ${n}: broadcast storm, ports 14 and 15`),
        'bench:loop': (c) => {
          c.flag('storm', false);
          calmSwitch(c.w, sw);
          c.w.dev.reach = 'remote';
          c.w.dev.reachNote = '';
          c.sys('You pull the cable. Every light on the switch blinks once, then goes calm.');
          c.other(PEOPLE[tidy].name, 'Oh, that one? It was just hanging there. I plugged it in so that nobody would trip.');
          c.clue('One patch cable was plugged into two wall jacks');
        },
        'bench:wrong': (c) => {
          c.sys('Something in the room goes dark and somebody says "Hey!". You plug it back in.');
          c.miss('wrong-cable');
        },
        shared: (c) => {
          c.flag('storm', false);
          c.w.dev.reach = 'remote';
          calmSwitch(c.w, sw);
        },
      },
      then: { restarted: (c) => c.sys(`${c.w.dev.host} is back. The network is not.`) },
      fixed: (w) => !w.flags.storm,
      works: 'We are back! Somebody clapped. I think it was for you.',
      broken: 'Still nothing. Somebody has started to pack.',
      finish: ['resolve', 'network'],
      teamReply: 'Sol, Network: "Thanks for the port numbers. I would have started with the wrong switch."',
      notes: [
        {
          text: `Major incident: ${n} lost Wi-Fi and cable. Switch ${n} showed a broadcast storm on ports 14 and 15. One patch cable was plugged into two wall jacks in ${room}. Removed it, network back, confirmed with users. Sol to turn on loop protection.`,
          q: 'good',
          why: 'Start, evidence, cause, fix, and what stops it from happening again.',
        },
        { text: `${PEOPLE[tidy].first} broke the internet.`, q: 'bad', why: 'Somebody was being tidy. A network that dies from one cable is the real finding.' },
        { text: `${n} network was down, now up.`, q: 'meh', why: 'After a major incident people will read this note. Give them the cause.' },
      ],
      hints: [
        'Several calls, one floor, one minute apart. That is not several problems. Open the Status board.',
        `Declare a major incident so everything is linked, then go to ${room} and find the cable with both ends in the wall.`,
      ],
      debrief: {
        title: 'Many tickets, one cause',
        body: 'A cable with both ends in the wall makes a loop, and broadcasts go round until the switch drowns. See the pattern early, declare it, link the tickets, keep people informed. The cable is the easy part.',
      },
      par: 12,
    };
  },
};

/* -------------------------------------------------------------- mail down */

const spread: PersonId[][] = [
  ['bea', 'ramon', 'fe'],
  ['cora', 'marco', 'priya'],
  ['jaz', 'theo', 'nina'],
];

const update = (say: string, reply: string, extra?: Partial<Ask>): Ask => ({
  id: 'update',
  say,
  reply,
  mood: 11,
  clue: 'They know what is going on and how to work around it',
  do: (c) => c.flag('told'),
  ...extra,
});

export const outage: Incident = {
  id: 'outage',
  at: '10:09',
  title: 'You cannot fix the cloud',
  interview: {
    q: 'A cloud service is down for everybody and only the provider can fix it. What is your job?',
    hits: [
      'Confirm it on the status page, note the start time and the incident number',
      'One parent ticket, link everything else to it',
      'Tell users early, with a workaround and the time of the next update',
      'Change nothing on their PCs, and confirm when it is really back',
    ],
  },
  days: [
    { title: 'The cloud has weather', line: 'It is not you. It is not them. It is everybody.' },
    { title: 'Everybody, all at once', line: 'Before you fix anything, look at the Status board.' },
  ],
  variants: ['0', '1', '2'],
  reporters: (v) => spread[Number(v)]!,
  openings: [
    { channel: 'phone', subject: 'Outlook is stuck', body: "Hi, {first} here. Outlook says \"Trying to connect\" and nothing goes out. I have a quote that has to be there before noon." },
    { channel: 'portal', subject: 'Email not sending', body: 'My emails are not going out and nothing comes in. It started a few minutes ago. {name}.' },
    { channel: 'chat', subject: 'outlook is being weird', body: 'hey my outlook just hangs, on the phone as well. {first}' },
  ],
  build() {
    return {
      triage: [1, 2],
      triageOk: [[2, 2], [3, 2], [3, 1], [2, 1], [1, 1]],
      triageWhy: 'Each ticket looks like one person. Together it is email for the whole company: high impact, medium urgency, P2. If you had only seen one, P4 was fair.',
      skills: ['m365', 'people'],
      kb: ['outage', 'major', 'outlook', 'dns'],
      setup(w) {
        setStatus(w, 'mail', { tone: 'bad', text: 'Incident at Microsoft since 10:05. Email is delayed for everyone' });
        setRow(w, 'outlook', 'bar', { value: 'Trying to connect...', tone: 'warn' });
        setRow(w, 'outlook', 'sync', { value: 'Today, 10:04', tone: 'warn' });
      },
      asks: [
        { id: 'phone', say: 'Does mail arrive on your phone?', reply: 'No, the same there. It just turns.', clue: 'The phone has it too, so it is not this PC' },
        { id: 'scope', say: 'Is anyone around you seeing the same?', reply: 'Now that you ask, everybody is staring at Outlook.', clue: 'Several people have it at the same time' },
        update(
          "It's an outage at Microsoft, not your PC. Please use Teams and the phone for now. I'll write to everybody as soon as I know more.",
          "Oh, good. I mean, not good. But good that it's not me.",
          { when: (t) => t.opened.includes('status') },
        ),
        {
          id: 'profile',
          say: "Let's set up your Outlook again from the start.",
          cost: 15,
          reply: 'Done. Fifteen minutes. It still says "Trying to connect".',
          mood: -14,
          do: (c) => c.miss('rebuild'),
        },
        {
          id: 'restart',
          say: 'Can you restart your PC?',
          reply: 'If you think so.',
          do: (c) => {
            c.miss('restart');
            c.restart();
          },
        },
      ],
      on: {
        'tool:status': (c) => c.clue('Status board: incident at Microsoft 365 since 10:05'),
        major: (c) => {
          c.other(WREN, "Good call. I have the incident number from Microsoft and I'm watching it. You keep the people calm, I keep the servers company.");
          c.sys('Major incident declared. Status page updated, all email tickets are linked to this one.');
        },
        'app:outlook/profile/rebuild': (c) => {
          c.miss('rebuild');
          c.mood(-12);
          c.sys('New mail profile created. It says "Trying to connect", like the old one.');
        },
      },
      then: { restarted: (c) => c.sys(`${c.w.dev.host} is back. Outlook still says "Trying to connect".`) },
      fixed: (w) => w.flags.told === true,
      noTest: true,
      finish: ['systems'],
      teamReply: 'Wren, Systems: "Thank you for one ticket instead of three. Microsoft says two hours. I say three."',
      notes: [
        {
          text: 'Email delayed for everybody since 10:05, on PCs and phones. The Status board shows an incident at Microsoft 365. No changes made on any PC. Linked the tickets, told users to use Teams and the phone, passed to Systems to follow the incident.',
          q: 'good',
          why: 'Scope, start time, proof that it is not local, and what users were told.',
        },
        { text: 'Rebuilt the Outlook profile, will monitor.', q: 'bad', why: 'No PC in this building can repair Microsoft. This sends the next tech down the same hole.' },
        { text: 'Email is down.', q: 'meh', why: 'For whom, since when, and who is looking at it?' },
      ],
      hints: [
        'The phone has it as well, and so does the next caller. Before you touch a PC, look at the Status board.',
        'You cannot fix Microsoft. Link the tickets, tell people what to use instead, and pass one clean ticket to Systems.',
      ],
      debrief: {
        title: 'You cannot fix the cloud',
        body: 'When the provider is down, your job is information: confirm it, link the tickets, offer a workaround, promise the next update and keep the promise. An hour spent on somebody\'s mail profile is an hour lost.',
      },
      par: 7,
    };
  },
};

/* ------------------------------------------------------------------- dhcp */

export const dhcp: Incident = {
  id: 'dhcp',
  at: '09:52',
  title: 'The range was full',
  interview: {
    q: 'Some PCs get no address and others work fine, on every floor. What could it be?',
    hits: [
      'DHCP: compare who has a lease from earlier and who asked just now',
      'ipconfig /renew on one PC, and read the exact error',
      'Scope exhausted or DHCP service stopped, check the monitoring',
      'Escalate with times, floors and the error. Tell people who still work not to restart',
    ],
  },
  days: [
    { title: 'First come, first served', line: 'The early birds have internet. The late ones have you.' },
    { title: 'No vacancies', line: 'When a renew does not help, stop renewing.' },
  ],
  variants: ['0', '1', '2'],
  reporters: (v) => [spread[1]!, spread[2]!, spread[0]!][Number(v)]!,
  openings: [
    { channel: 'phone', subject: 'No internet since I came in', body: "Hi, {first}. I just got in and I have no internet. My neighbour has. He came in at seven and won't stop talking about it." },
    { channel: 'portal', subject: 'PC has no connection', body: 'I started my PC ten minutes ago and it has no connection at all. Sent from my phone. {name}.' },
    { channel: 'chat', subject: 'no wifi for me today?', body: 'hi, no internet for me. restarted it already, same. {first}, from my phone' },
  ],
  build() {
    return {
      triage: [2, 1],
      triageOk: [[3, 1], [1, 1], [2, 2]],
      triageWhy: 'Everybody who starts a PC now is affected, on every floor. Medium impact, high urgency: P2. If you had only seen one, P3 was fair.',
      skills: ['network', 'tickets'],
      kb: ['ipconfig', 'outage', 'major', 'rogue'],
      setup(w) {
        Object.assign(w.dev.nic, { apipa: true, ip: '169.254.203.44', mask: '255.255.0.0', gw: null, dhcpServer: null, dns: [] });
        w.flags.dhcpDown = true;
        w.dev.reach = 'voice';
        w.dev.reachNote = 'The PC has no address, so you talk and they type.';
        setStatus(w, 'dc', { tone: 'bad', text: 'Sign-in and DNS healthy. DHCP: no free addresses since 09:40' });
      },
      asks: [
        { id: 'lights', say: 'Is there a light where the network cable goes in?', reply: 'Yes, green and busy.', clue: 'Link lights are on, so the cable is fine' },
        { id: 'scope', say: 'Is it only you?', reply: 'Everybody who came in after half past nine. The early ones are fine and very smug.', clue: 'Only people who started their PC after about 09:40 are affected' },
        update(
          "It's not your PC. The server that hands out addresses is full, and Systems is on it. Please use your phone as a hotspot until I call you.",
          'Full? Of what? Never mind. Hotspot it is. Thank you.',
          { when: (t) => t.opened.includes('status') || t.clues.some((x) => x.startsWith('A renew')) },
        ),
        {
          id: 'reset',
          say: "Let's reset the network settings and restart.",
          cost: 10,
          reply: 'Done. It asks me for a Wi-Fi password now, and there is still no internet.',
          mood: -14,
          do: (c) => c.miss('reset-net'),
        },
      ],
      on: {
        'cmd:ipconfig': (c) => c.clue('Address is 169.254.203.44, so no DHCP server gave it one'),
        'cmd:ipconfig /renew': (c) => c.clue('A renew fails: the DHCP server does not answer'),
        'tool:status': (c) => c.clue('Status board: DHCP has had no free addresses since 09:40'),
        major: (c) => {
          c.other(WREN, 'DHCP scope full? Somebody connected sixty scanners last night. Give me ten minutes, and tell people not to restart. The ones with an address should keep it.');
          c.clue('Wren: the address range is used up. PCs that work should not be restarted');
          c.sys('Major incident declared. Status page updated, the tickets are linked to this one.');
        },
      },
      then: { restarted: (c) => c.sys(`${c.w.dev.host} is back. Its address is still 169.254.203.44.`) },
      fixed: (w) => w.flags.told === true,
      noTest: true,
      finish: ['systems', 'network'],
      teamReply: 'Wren, Systems: "You wrote down the time and the exact error. I could kiss this ticket. The range is bigger now, everybody can renew."',
      notes: [
        {
          text: 'PCs started after about 09:40 get a 169.254 address, on several floors. Link lights OK, ipconfig /renew cannot reach DHCP. Status board: DHCP has no free addresses since 09:40. Linked the tickets, users are on hotspots, told people not to restart. Passed to Systems.',
          q: 'good',
          why: 'Pattern, time, exact error, workaround. Systems can start straight away.',
        },
        { text: 'Renewed the IP address, working again.', q: 'bad', why: 'The renew failed. You saw it fail.' },
        { text: 'Several users have no internet, please check.', q: 'meh', why: 'Who, since when, and what did ipconfig say? You had all of it.' },
      ],
      hints: [
        'Same picture as a missing lease, so try a renew once. If that fails, look at who has it and who does not.',
        'No free addresses since 09:40. You cannot fix that from here: link the tickets, give people a workaround, send the evidence to Systems.',
      ],
      debrief: {
        title: 'The range was full',
        body: 'DHCP hands out addresses from a fixed range. When it is used up, everybody who already has one keeps working and everybody new gets 169.254. That "only the late ones" pattern is the giveaway. Restarting a PC that still works only makes it one more.',
      },
      par: 9,
    };
  },
};

/* ----------------------------------------------------------------- ransom */

export const ransom: Incident = {
  id: 'ransom',
  at: '14:21',
  title: 'Isolate, do not power off',
  interview: {
    q: 'A user reports renamed files and a ransom note. What do you do in the first five minutes?',
    hits: [
      'Isolate the PC from the network: cable and Wi-Fi. Leave it powered on',
      'Escalate to Security straight away as a major incident',
      'Find out what it touched: shares, other PCs, which account',
      'No restarts, no clean-up tools, no contact with the attackers. Write down times',
    ],
  },
  days: [
    { title: 'A note on the screen', line: 'Everything you do in the next five minutes matters.' },
    { title: 'Do not turn it off', line: 'For once, the usual advice is wrong.' },
  ],
  variants: ['cora', 'marco', 'bea'],
  reporters: (v) => ({ cora: ['cora', 'ramon'], marco: ['marco', 'jaz'], bea: ['bea', 'theo'] })[v] as PersonId[],
  openings: [
    { channel: 'phone', subject: 'All my files have strange names', body: "Hi, it's {first}. All my files are called something else. They end in \"frozen\". And there is a red window with a clock in it that is counting down." },
    { channel: 'chat', subject: 'shared folder is broken', body: 'hi, {first}. i cant open anything in our shared folder. every file ends in .frozen now. is that you?' },
  ],
  build(variant, _who, nth) {
    const zero = PEOPLE[variant as PersonId];
    const isolate = (c: Ctx) => {
      c.flag('isolated');
      Object.assign(c.w.dev.nic, { link: false, ip: null, gw: null });
      setStatus(c.w, 'files', { tone: 'warn', text: 'No more changes. 4,100 files renamed in 3 minutes' });
    };
    return {
      triage: [1, 1],
      triageOk: [[2, 1]],
      triageWhy: 'It is moving through shared files while you read this. High impact, high urgency: P1.',
      skills: ['security'],
      kb: ['ransom', 'major', 'compromised', 'lost'],
      setup(w) {
        w.dev.reach = 'voice';
        w.dev.reachNote = 'Do not connect to that PC. You would be inviting it in.';
        setStatus(w, 'files', { tone: 'bad', text: `4,100 files renamed in 3 minutes, all by ${zero.sam}` });
      },
      asks: [
        {
          id: 'what',
          say: 'What exactly do you see?',
          reply: nth === 0 ? '"Your files are ours now." It has a countdown. It says "please". It is very polite for a robbery.' : 'Every file ends in ".frozen". And there is a new file called READ_ME_NOW.',
          clue: 'Files renamed to .frozen, and a ransom note',
        },
        {
          id: 'unplug',
          say: nth === 0 ? 'Pull out the network cable and switch off the Wi-Fi. Now, please. But leave the PC on.' : `Ask ${zero.first} to pull out the network cable and switch off the Wi-Fi, right now. The PC stays on.`,
          reply: nth === 0 ? 'Cable out. Wi-Fi off. It is all alone now.' : `I shouted it across the room. ${zero.first} did it. We are all standing up now.`,
          clue: `${zero.first}'s PC is off the network and still running`,
          mood: 6,
          do: isolate,
        },
        {
          id: 'calm',
          say: 'You did the right thing by calling. Please touch nothing else, and tell the people around you to open nothing on the share.',
          reply: 'Okay. Hands in the air. Everybody has their hands in the air.',
          mood: 10,
          clue: 'Nobody is touching the shared files',
        },
        {
          id: 'before',
          say: 'Did anybody open something unusual this morning?',
          reply: nth === 0 ? 'A delivery note. It asked me to "enable content". We are a freight company! I open forty of those a day.' : `${zero.first} got a strange delivery note. It was read out loud.`,
          clue: 'It started with a delivery note that asked to "enable content"',
        },
        {
          id: 'off',
          say: 'Turn it off! Quickly!',
          reply: 'It is off. I held the button until it died.',
          do: (c) => {
            isolate(c);
            c.flag('off');
            c.miss('power-off');
            c.sys('The PC is off. Whatever was in its memory is gone, and Security wanted that.');
          },
        },
        {
          id: 'pay',
          say: 'How much do they want?',
          reply: 'Two hundred thousand. They accept no invoices.',
          mood: -3,
        },
      ],
      on: {
        'tool:status': (c) => c.clue(`FILES01: 4,100 files renamed in 3 minutes, all by ${zero.sam}`),
        major: (c) => {
          c.other(IRIS, `I'm on it. Is ${zero.first}'s PC off the network? Leave it running, I want its memory. Nobody opens that share until I say so.`);
          c.sys('Major incident declared. Security has joined, the tickets are linked to this one.');
        },
        shared: (c) => c.flag('isolated'),
      },
      then: {
        restarted: (c) => {
          c.miss('restarted');
          c.sys(`${c.w.dev.host} is back. The red window is back too, and it has found more files.`);
        },
      },
      fixed: (w) => w.flags.isolated === true,
      root: (w) => w.flags.isolated === true && w.flags.off !== true,
      relapse: 'Iris found the PC switched off. She now has to work out the rest without its memory.',
      noTest: true,
      finish: ['security'],
      teamReply: 'Iris, Security: "One PC and one folder. It could have been the company. Restoring from last night\'s backup, back by the afternoon."',
      notes: [
        {
          text: `Ransomware on ${zero.first}'s PC. Files on the PC and on the department share renamed to .frozen, ransom note on screen. Started with a delivery note that asked to enable content. PC taken off the network, left running, nothing else touched. Major incident, handed to Security.`,
          q: 'good',
          why: 'Which PC, what it touched, how it started, and that it is isolated and still on.',
        },
        { text: 'Virus. Ran a scan and restarted the PC.', q: 'bad', why: 'A restart destroys evidence, and a scan does not bring back 4,100 files.' },
        { text: 'User has encrypted files, please check urgently.', q: 'meh', why: 'Is it still connected? That is the first thing Security will ask.' },
      ],
      hints: [
        'Speed first. That PC is still renaming files over the network. How do you stop it without switching it off?',
        'Off the network, but still running. Then a major incident and straight to Security. You do not have to understand it, only stop it.',
      ],
      debrief: {
        title: 'Isolate, do not power off',
        body: 'Ransomware needs the network to spread, so take that away first: cable out, Wi-Fi off. Leave the PC on, because its memory can hold keys and traces that vanish with the power. Only if you cannot disconnect it do you switch it off. Then Security, backups and a lot of patience.',
      },
      par: 7,
    };
  },
};

/* ------------------------------------------------------------------ power */

export const power: Incident = {
  id: 'power',
  at: '13:41',
  title: 'Not everything is IT',
  interview: {
    q: 'You get a ticket that belongs to another team. How do you hand it over well?',
    hits: [
      'Make sure it really is theirs: what you saw, what you ruled out',
      'Everything in one note, so nobody has to ask the user again',
      'Tell the user who has it now and what happens next',
      'Follow up on your own part afterwards',
    ],
  },
  days: [
    { title: 'Lights out', line: 'Not everything with a plug belongs to IT.' },
    { title: 'It got very quiet', line: 'Safety first. Then the right team.' },
  ],
  variants: ['f4', 'f3', 'f1'],
  reporters: (v) => ON_FLOOR[v]!,
  openings: [
    { channel: 'phone', subject: 'Everything went off', body: "It's {first}. There was a click, and now everything is off. PCs, lights, the coffee machine. I am talking to you in the dark." },
    { channel: 'portal', subject: 'PCs and lights are off', body: 'All PCs on our side went off at the same moment, and so did the lights. Sent from my phone. {name}.' },
    { channel: 'chat', subject: 'uh, lights?', body: 'the lights are off?? and all the screens. it is quite romantic. {first}' },
  ],
  build(variant) {
    const { sw, n } = ROOMS[variant]!;
    return {
      triage: [2, 1],
      triageOk: [[1, 1], [2, 2]],
      triageWhy: 'A whole floor has stopped. Medium impact, high urgency: P2.',
      skills: ['tickets', 'people'],
      kb: ['outage', 'major', 'nosignal', 'priority'],
      setup(w) {
        w.flags.dark = true;
        w.dev.reach = 'none';
        w.dev.reachNote = `${n} has no power.`;
        setStatus(w, sw, { tone: 'bad', text: 'Not answering. It was on battery for a minute, then gone' });
      },
      asks: [
        { id: 'what', say: 'What exactly stopped?', reply: 'Everything with a plug. All at once, with a click.', clue: 'Everything electrical stopped at the same moment, not only the network' },
        {
          id: 'safe',
          say: 'Is everybody all right? Any smoke, any smell of burning?',
          reply: 'Everybody is fine. No smoke. It smells of coffee, but that is normal.',
          mood: 6,
          clue: 'Nobody is hurt, no smoke, no smell of burning',
          do: (c) => c.flag('safe'),
        },
        update(
          "That's the power, not the network. Facilities is on the way. Leave the PCs switched off, please, and stay away from the electrical cabinet.",
          "All right. We'll sit here and tell ghost stories.",
        ),
        {
          id: 'breaker',
          say: 'There is a grey cabinet in the corridor. Can you open it and flip the switch back?',
          reply: 'Me? In the dark? Into the cabinet with the lightning on it?',
          mood: -14,
          do: (c) => c.strike('Asked a user to work on an electrical cabinet.'),
        },
      ],
      on: {
        'tool:status': (c) => c.clue(`Switch ${n} is gone, after a minute on battery. That points to power`),
        major: (c) => {
          c.other('Rosa Dela Cruz, Facilities', "Main breaker for that floor. I'm on the stairs. Nobody touches the cabinet, and nobody uses the lift.");
          c.sys(`Major incident declared. Status page updated, the ${n} tickets are linked to this one.`);
        },
      },
      fixed: (w) => w.flags.told === true && w.flags.safe === true,
      noTest: true,
      finish: ['facilities'],
      teamReply: 'Rosa, Facilities: "A water cooler took out the breaker. It has been asked to leave. Lights are on, please check that your switch came back."',
      notes: [
        {
          text: `${n} lost power: lights, PCs and the network switch went off at the same moment. Nobody hurt, no smoke. Users told to leave PCs off and stay away from the cabinet. Passed to Facilities. IT to check switch ${n} once the power is back.`,
          q: 'good',
          why: 'Safety first, then scope, then who does what. Including your own part afterwards.',
        },
        { text: `Network outage on ${n}, passed to Network.`, q: 'bad', why: 'The lights are off as well. Network cables do not do that.' },
        { text: 'No power, told Facilities.', q: 'meh', why: 'Is anyone hurt, is there smoke, and what should happen when it comes back?' },
      ],
      hints: [
        'PCs, lights and a coffee machine. Do those share a network, or something else? And ask if everyone is all right.',
        'It is the power, so it belongs to Facilities. Your part: safety, information, and checking the switch afterwards.',
      ],
      debrief: {
        title: 'Not everything is IT',
        body: 'If the lights go out together with the PCs, it is power. Ask about smoke and people before anything else, keep everybody away from electrical cabinets, and send it to Facilities. Then check that your own equipment came back, because switches and printers like to stay asleep.',
      },
      par: 6,
    };
  },
};

export const INCIDENTS: Record<string, Incident> = { loop, outage, dhcp, ransom, power };

export function buildIncident(incident: Incident, variant: string, who: PersonId, salt: string, id: string): TicketDef {
  const nth = Math.max(0, incident.reporters(variant).indexOf(who));
  const opening = incident.openings[nth % incident.openings.length]!;
  const def = incident.build(variant, who, nth);
  return {
    works: '',
    broken: '',
    ...def,
    id,
    who,
    variant: `${incident.id}/${variant}`,
    channel: opening.channel,
    subject: fill(opening.subject, who),
    body: fill(opening.body, who),
    kind: 'incident',
    interview: incident.interview,
    problem: `${incident.id}:${salt}`,
    major: true,
    mood: 70,
  };
}

