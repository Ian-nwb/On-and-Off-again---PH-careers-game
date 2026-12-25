import type { Ask, TicketDef } from '../../engine/def';
import type { World } from '../../engine/types';
import { account, act, setRow, setStatus } from '../../engine/world';

export const canYouHearMe: TicketDef = {
  id: 'can-you-hear-me',
  who: 'marco',
  channel: 'chat',
  subject: 'NOBODY CAN HEAR ME',
  body: "I'm presenting to a client in two minutes and nobody can hear me. I can hear them. They are pointing at their ears. One of them is doing a dance.",
  kind: 'incident',
  triage: [3, 1],
  triageOk: [[2, 1]],
  triageWhy: 'One person, and it is happening right now. Low impact, high urgency: P3.',
  mood: 58,
  skills: ['m365', 'people'],
  kb: ['teams', 'outlook', 'rollback', 'slow'],
  setup(w) {
    w.apps.teams.rows = [
      {
        id: 'mic',
        label: 'Microphone',
        value: 'Monitor webcam microphone',
        tone: 'warn',
        actions: [act('headset', 'Use USB headset', 1), act('laptop', 'Use laptop microphone', 1)],
      },
      { id: 'spk', label: 'Speaker', value: 'USB headset', tone: 'ok' },
      { id: 'cam', label: 'Camera', value: 'Monitor webcam (cover closed)', tone: 'mute' },
    ];
  },
  asks: [
    {
      id: 'new',
      say: 'Did you plug in anything new today?',
      reply: "A new monitor. It's gorgeous. It's curved.",
      clue: 'New monitor with a built-in webcam, plugged in this morning',
    },
    {
      id: 'mute',
      say: 'Is there a red mute light on your headset?',
      reply: 'No light.',
      clue: 'The headset is not muted',
    },
    {
      id: 'chat',
      say: 'Type in the meeting chat that your audio is back in one minute.',
      reply: 'Done. They sent a thumbs up. The dancing stopped.',
      mood: 9,
      clue: 'The client knows it is being fixed',
    },
    {
      id: 'restart',
      say: 'Can you restart your laptop?',
      reply: 'I AM PRESENTING.',
      mood: -20,
      do: (c) => c.miss('restart'),
    },
  ],
  on: {
    'app:teams/mic/headset': (c) => {
      c.flag('mic', 'headset');
      setRow(c.w, 'teams', 'mic', { value: 'USB headset', tone: 'ok', actions: [] });
      c.sys('Microphone switched to the USB headset. The level bar is moving.');
    },
    'app:teams/mic/laptop': (c) => {
      c.flag('mic', 'laptop');
      setRow(c.w, 'teams', 'mic', { value: 'Laptop microphone', tone: 'ok', actions: [act('headset', 'Use USB headset', 1)] });
      c.sys('Microphone switched to the laptop. The level bar is moving, mostly from his keyboard.');
    },
  },
  fixed: (w) => !!w.flags.mic,
  works: 'They can hear me. They heard me say that.',
  broken: 'Still pointing at their ears.',
  finish: ['resolve'],
  bounce: 'Systems sent it back: "Teams, device settings, microphone. He is still presenting, by the way."',
  notes: [
    {
      text: 'No outgoing audio in Teams. A new monitor with a webcam was plugged in and Teams had switched to its microphone. Set the microphone to the USB headset, client confirmed they can hear him. Showed him where the setting is.',
      q: 'good',
      why: 'The cause is the new monitor. Everyone who gets that model will call you.',
    },
    { text: 'Teams audio problem, solved.', q: 'meh', why: 'There are forty kinds of Teams audio problems. Which one?' },
    { text: 'User was on mute.', q: 'bad', why: 'He was not. He told you there was no light.' },
  ],
  hints: [
    'He hears them, they do not hear him. So it is his microphone. Which one is Teams using?',
    'Connect, open Teams devices, and switch the microphone to his headset. Do not restart anything during a meeting.',
  ],
  debrief: {
    title: 'New screen, new microphone',
    body: 'Docks, monitors and webcams all bring their own microphone, and apps like to switch to the newest one. In a live meeting, fix first and explain later. Thirty seconds of "tell them you are back in a minute" buys you all the time you need.',
  },
  interview: {
    q: "Someone is in a live meeting and nobody can hear them. What's your order of steps?",
    hits: [
      'Buy time: have them say so in the meeting chat',
      'Mute first, both in the app and on the headset',
      'Check which microphone the app is using, and ask what is new',
      'Offer a fallback: dial in by phone. No restarts mid-meeting',
    ],
  },
  par: 6,
};

const ROOM_PC = 'MTG-201';

export const againAndAgain: TicketDef = {
  id: 'again-and-again',
  who: 'jaz',
  channel: 'phone',
  subject: 'Account locked again',
  body: "Hi, it's Jaz. My account is locked. Again. You unlocked it yesterday. Twice. I'm starting to take it personally.",
  kind: 'incident',
  triage: [3, 1],
  triageWhy: 'One person who cannot work, for the third time. Low impact, high urgency: P3.',
  mood: 60,
  skills: ['accounts'],
  kb: ['lockouts', 'unlock', 'verify', 'clock'],
  setup(w) {
    const a = account(w, 'jaz');
    a.locked = true;
    a.badPwd = 5;
    a.pwdSet = 'Tuesday, 09:15';
    a.lockouts = [
      { time: 'Today, 09:07', caller: ROOM_PC },
      { time: 'Today, 08:41', caller: ROOM_PC },
      { time: 'Yesterday, 16:20', caller: ROOM_PC },
    ];
    a.signins = [
      { time: 'Today, 09:07', place: 'Office network', app: `${ROOM_PC}, saved password`, ok: false, note: 'Wrong password, 5 times' },
      { time: 'Today, 08:44', place: 'Office network', app: 'Windows sign-in', ok: true },
    ];
    w.dev.reach = 'none';
    w.dev.reachNote = 'She is locked out of that laptop.';
  },
  asks: [
    {
      id: 'changed',
      say: 'When did you last change your password?',
      reply: 'Tuesday. The computer bullied me into it.',
      clue: 'New password since Tuesday',
    },
    {
      id: 'elsewhere',
      say: 'Are you signed in anywhere else? A phone, a tablet, a meeting room?',
      reply: "The big screen in 201, for Monday's pitch. Is that... still me in there?",
      clue: 'Still signed in on the meeting room PC since Monday',
    },
    {
      id: 'typo',
      say: "Maybe you're typing it wrong?",
      reply: "I'm not typing anything. I look at it, and it locks.",
      mood: -9,
      clue: 'It locks while she is not typing',
    },
    {
      id: 'sorry',
      say: "Third time is not okay. This time I'll find out what's doing it.",
      reply: 'Thank you. Honestly, just hearing that helps.',
      mood: 10,
    },
  ],
  on: {
    'tool:directory': (c) => c.clue(`Every lockout comes from ${ROOM_PC}`),
    [`dir:signout-host:${ROOM_PC}`]: (c) => c.flag('out'),
    'dir:reset': (c) => {
      c.say("Another password? The last one is what started this.", -10);
      c.miss('reset');
    },
  },
  fixed: (w) => !account(w, 'jaz').locked,
  root: (w) => !account(w, 'jaz').locked && w.flags.out === true,
  relapse: 'Locked again at 10:02. And at 10:28. And at 10:54.',
  works: "I'm in. I'm not going to move until I trust it.",
  broken: 'Still locked.',
  finish: ['resolve'],
  bounce: 'Systems sent it back: "Event 4740, caller computer. It tells you which machine."',
  notes: [
    {
      text: 'Third lockout since Tuesday. Event 4740 shows caller computer MTG-201 every time: she was still signed in there from Monday with the old password. Caller verified, signed her out of MTG-201, unlocked the account, no further bad attempts.',
      q: 'good',
      why: 'The first two tickets said "unlocked". This one says why.',
    },
    { text: 'Unlocked account.', q: 'bad', why: 'So did the last two people. That is why she called a third time.' },
    { text: 'Account keeps locking, probably her phone. Unlocked.', q: 'meh', why: '"Probably" was one click away from "certainly". The log names the machine.' },
  ],
  hints: [
    'Unlocking it is easy. Finding what locks it is the job. Look at the lockout events in the Directory.',
    `${ROOM_PC} keeps trying her old password. Sign her out of it, then unlock the account.`,
  ],
  debrief: {
    title: 'Event 4740 names the culprit',
    body: 'Every lockout writes event 4740 on the domain controller, with the name of the computer that sent the wrong password. The usual suspects after a password change: a phone with old mail settings, a second PC still signed in, a saved credential, a mapped drive, a service.',
  },
  interview: {
    q: 'An account keeps getting locked out. How do you find the cause?',
    hits: [
      'Ask when the password changed and where else they are signed in',
      'Find event 4740 on the domain controller and read Caller Computer Name',
      'Clear the old password there: sessions, Credential Manager, phone mail, services',
      'Unlock last, then watch it for a while',
    ],
  },
  par: 11,
};

export const timeTraveler: TicketDef = {
  id: 'time-traveler',
  who: 'dong',
  channel: 'phone',
  subject: 'Dispatch PC refuses to sign in',
  body: "Boss, it's Dong. The old dispatch PC won't let anybody sign in to anything. It says something about time. I also feel something about time.",
  kind: 'incident',
  triage: [3, 1],
  triageOk: [[2, 1]],
  triageWhy: 'One shared PC that nobody can use. Low impact, high urgency: P3.',
  skills: ['hardware', 'windows'],
  kb: ['clock', 'unlock', 'ipconfig', 'slow'],
  setup(w) {
    w.dev.host = 'HH-DT-0190';
    w.dev.model = 'Old desktop, 9 years in service';
    w.dev.wrongClock = 'Tue 01/01/2019 00:14';
    w.dev.reach = 'voice';
    w.dev.reachNote = 'The remote tool refuses: every certificate looks like it comes from the future.';
  },
  asks: [
    {
      id: 'message',
      say: 'What does the message say, word for word?',
      reply: '"There is a time and/or date difference between the client and server." Is that a riddle?',
      clue: 'Error: time difference between client and server',
    },
    {
      id: 'date',
      say: 'What date is in the corner of the screen?',
      reply: 'First of January, 2019. Honestly? Take me back.',
      clue: 'The PC thinks it is 1 January 2019',
    },
    {
      id: 'power',
      say: 'Was it unplugged recently?',
      reply: 'The whole weekend. They polished the floor under it.',
      clue: 'It had no power all weekend',
    },
    {
      id: 'battery',
      say: "I'll come down with a new clock battery. It's a coin cell, a CR2032.",
      when: (t) => t.asked.includes('date') || t.clues.some((x) => x.includes('2019')),
      cost: 6,
      reply: 'You just carry those around? Respect.',
      mood: 7,
      clue: 'New CMOS battery fitted',
      do: (c) => c.flag('battery'),
    },
    {
      id: 'joke',
      say: 'Do you remember any lottery numbers from 2019?',
      reply: 'I would not be calling you from dispatch.',
      mood: 3,
    },
  ],
  on: {
    'cmd:date': (c) => {
      if (c.w.dev.wrongClock) c.clue('The PC thinks it is 1 January 2019');
    },
    'cmd:w32tm /resync': (c) => {
      c.w.dev.reach = 'remote';
      c.w.dev.reachNote = '';
      c.say('It jumped! It says today. I aged seven years.', 4);
    },
  },
  fixed: (w) => w.dev.wrongClock === null,
  root: (w) => w.dev.wrongClock === null && w.flags.battery === true,
  relapse: 'Somebody unplugged it for the vacuum cleaner. It is 2019 again.',
  works: 'We are in. Welcome back to the present, everybody.',
  broken: 'Same riddle.',
  finish: ['resolve'],
  bounce: 'Systems sent it back: "Kerberos wants the clocks within five minutes. Set the time."',
  notes: [
    {
      text: 'Nobody could sign in on HH-DT-0190: "time difference between the client and server". PC clock was at 1 Jan 2019 after a weekend without power. Resynced with w32tm, replaced the CMOS battery (CR2032), sign-in works, Dong confirmed.',
      q: 'good',
      why: 'It names the error, the cause and the part. Next time takes two minutes.',
    },
    { text: 'Fixed the clock.', q: 'meh', why: 'Why was it wrong? Without the battery it will be wrong again after the next power cut.' },
    { text: 'Domain controller was down, waited until it came back.', q: 'bad', why: 'It was up the whole time. Everyone else was signed in.' },
  ],
  hints: [
    'The error is about time, so ask the PC what time it is. Have him type date.',
    'Resync with w32tm /resync. Then ask why it forgot: old PC, no power all weekend, tired clock battery.',
  ],
  debrief: {
    title: 'Five minutes',
    body: 'Windows domains sign you in with Kerberos, and Kerberos refuses when your clock and the server differ by more than five minutes. A wrong date also breaks secure websites. If an old PC loses the time whenever it loses power, the coin cell on the motherboard is empty.',
  },
  interview: {
    q: 'A PC says there is a time difference between client and server. What is going on?',
    hits: [
      'Kerberos allows five minutes of clock difference by default',
      'Check date, time and time zone, then w32tm /resync',
      'If it comes back after a power loss, replace the CMOS battery',
      'If many PCs have it, look at the time source of the domain',
    ],
  },
  par: 14,
};

export const taxiLaptop: TicketDef = {
  id: 'taxi-laptop',
  who: 'owen',
  channel: 'phone',
  subject: 'Laptop left in a taxi',
  body: "Hey, Owen again. So. You know that laptop? It's in a taxi. I am not. The taxi is moving.",
  kind: 'incident',
  triage: [3, 1],
  triageOk: [[2, 1]],
  triageWhy: 'One device, but company data is driving around town. Low impact, high urgency: P3. P2 is fine too.',
  mood: 62,
  skills: ['security'],
  kb: ['lost', 'verify', 'leaver', 'bitlocker'],
  setup(w) {
    w.dev.reach = 'none';
    w.dev.reachNote = 'The laptop is offline, somewhere in traffic.';
    const a = account(w, 'owen');
    a.sessions = 2;
    a.devices[0]!.seen = 'Today, 12:48, mobile network';
  },
  asks: [
    {
      id: 'locked',
      say: 'Was it locked when you last saw it?',
      reply: 'Lid closed. It wants my face when it opens.',
      clue: 'Lid was closed, sign-in needed to open it',
    },
    {
      id: 'data',
      say: 'Is anything saved only on that laptop?',
      reply: 'The demo is on the share. My fantasy league is not. I will live.',
      clue: 'Nothing important exists only on the laptop',
      do: (c) => c.flag('consent'),
    },
    {
      id: 'taxi',
      say: 'Did you book it in an app? Message the driver now.',
      reply: 'Done. He sent a thumbs up and nothing else.',
      clue: 'The driver has been messaged',
      mood: 4,
    },
    { id: 'blame', say: 'How do you lose a laptop?', reply: 'Quickly.', mood: -9 },
  ],
  on: {
    'dir:device-wipe': (c) => {
      if (!c.w.flags.consent) {
        c.say('Wait, wiped? Everything? You could have asked.', -10);
        c.miss('wipe-first');
      }
    },
    'dir:reset': (c) => c.clue('Password reset as well'),
  },
  fixed: (w) => {
    const a = account(w, 'owen');
    return a.sessions === 0 && a.devices.some((d) => d.state !== 'ok');
  },
  works: '',
  broken: '',
  noTest: true,
  finish: ['security'],
  teamReply: 'Security: "Logged. Disk was encrypted and the sessions were dead in minutes, so this stays small. He gets the spare laptop with the sticky E."',
  notes: [
    {
      text: 'Owen Clarke left his laptop in a taxi at about 12:45. Verified by callback. Disk is encrypted, lid was closed. Ended all sessions, sent the wipe/lock command, no files exist only on the device. Driver contacted through the app. Passed to Security as a lost device.',
      q: 'good',
      why: 'When, where, encrypted or not, what you did. That is the whole form Security has to fill in.',
    },
    { text: 'Owen lost his laptop, ordered a new one.', q: 'bad', why: 'The new laptop is the easy half. Who can open the old one?' },
    { text: 'Lost device, locked.', q: 'meh', why: 'Which device, when, and was the disk encrypted?' },
  ],
  hints: [
    'Think like the person who finds it. Which accounts are still signed in on it? Look him up in the Directory.',
    'Verify him, end all sessions, then lock or wipe the device. After that it is a case for Security.',
  ],
  debrief: {
    title: 'A lost laptop is a security incident',
    body: 'Encryption protects the disk, ending the sessions protects the accounts, and a remote lock or wipe waits for the moment it comes online. Report it even if it turns up in an hour. Speed matters more than embarrassment.',
  },
  interview: {
    q: 'A user calls because their laptop was stolen. What are your first steps?',
    hits: [
      'Verify the caller, then get when, where and which device',
      'Revoke sessions, reset the password, lock or wipe the device remotely',
      'Check that the disk was encrypted and what data was on it',
      'Report it to Security, then get the user working again',
    ],
  },
  par: 11,
};

/* ------------------------------------------------------------ 16:55, Friday */

const loopSetup = (w: World) => {
  w.flags.storm = true;
  w.dev.reach = 'voice';
  w.dev.reachNote = 'Nothing on the second floor can be reached.';
  setStatus(w, 'sw2', { tone: 'bad', text: 'CPU 99%. Broadcast storm. Ports 14 and 15 see the same devices' });
  w.bench = {
    kind: 'wall',
    cables: {
      ap: { a: 'jack10', b: 'wifi', pulled: false },
      phone: { a: 'jack11', b: 'phone', pulled: false },
      screen: { a: 'jack12', b: 'screen', pulled: false },
      loose: { a: 'jack14', b: 'jack15', pulled: false },
      dock: { a: 'jack16', b: 'dock', pulled: false },
    },
  };
};

const loopAsks = (scope: string): Ask[] => [
  { id: 'scope', say: 'Is it only you, or the whole floor?', reply: scope, clue: 'The whole second floor is down, Wi-Fi and cable' },
  {
    id: 'before',
    say: 'What happened just before it stopped?',
    reply: 'Nothing. Somebody was tidying up meeting room 201 for Monday.',
    clue: 'Meeting room 201 was being tidied at about 16:50',
  },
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
];

const loopBase = {
  kind: 'incident',
  skills: ['network', 'people'],
  kb: ['major', 'rogue', 'ipconfig', 'verify'],
  problem: 'loop',
  major: true,
  setup: loopSetup,
  on: {
    major: (c) => {
      c.other(
        'Sol Amari, Network',
        "I'm on the train, twenty minutes out. Switch 2F is drowning, and ports 14 and 15 are hearing each other. Somebody looped a cable. Can you be my hands?",
      );
      c.clue('Sol: ports 14 and 15 are looped');
      c.sys('Major incident declared. Status page updated, every 2F ticket is linked to this one.');
    },
    'tool:status': (c) => c.clue('Switch 2F: broadcast storm, ports 14 and 15'),
    'bench:loop': (c) => {
      c.flag('storm', false);
      setStatus(c.w, 'sw2', { tone: 'ok', text: 'Healthy, CPU 7%' });
      c.w.dev.reach = 'remote';
      c.w.dev.reachNote = '';
      c.sys('You pull the cable. Every light on the switch blinks once, then goes calm.');
      c.other('Dennis Kowalski', "oh, that one? it was just hanging there. i plugged it in so nobody would trip");
      c.clue('One patch cable was plugged into two wall jacks');
    },
    'bench:wrong': (c) => {
      c.sys('Something in the room goes dark and somebody says "Hey!". You plug it back in.');
      c.miss('wrong-cable');
    },
    shared: (c) => {
      c.flag('storm', false);
      c.w.dev.reach = 'remote';
      setStatus(c.w, 'sw2', { tone: 'ok', text: 'Healthy, CPU 7%' });
    },
  },
  then: {
    restarted: (c) => c.sys(`${c.w.dev.host} is back. The network is not.`),
  },
  fixed: (w) => !w.flags.storm,
  finish: ['resolve', 'network'],
  teamReply: 'Sol, Network: "Thanks for the port numbers. I would have started with the wrong switch."',
  notes: [
    {
      text: 'Major incident: 2F lost Wi-Fi and cable at about 16:50. Switch 2F showed a broadcast storm on ports 14 and 15. Found one patch cable plugged into two wall jacks in room 201 and removed it. Network back, confirmed with users. Sol to turn on loop protection.',
      q: 'good',
      why: 'Start time, evidence, cause, fix, and what stops it from happening again.',
    },
    { text: 'Dennis broke the internet.', q: 'bad', why: 'He was being tidy. A network that dies from one cable is the real finding.' },
    { text: '2F network was down, now up.', q: 'meh', why: 'After a major incident people will read this note. Give them the cause.' },
  ],
  hints: [
    'Three calls, one floor, one minute apart. That is not three problems. Open the Status board.',
    'Declare a major incident so everything is linked, then go to room 201 and find the cable with both ends in the wall.',
  ],
  debrief: {
    title: 'Many tickets, one cause',
    body: 'A cable with both ends in the wall makes a loop. Broadcasts go round forever and drown the switch in seconds. Your part is to see the pattern early, declare it, link the tickets, keep people informed and bring the network team facts. Spanning tree and loop protection exist because somebody always tidies up.',
  },
  interview: {
    q: 'Ten people from one floor call within five minutes. What do you do?',
    hits: [
      'Treat it as one major incident, not ten tickets, and link them',
      'Check the monitoring, get the start time and what changed',
      'Escalate to the network team with evidence, stay available as hands on site',
      'Send regular updates, and confirm with users when it is back',
    ],
  },
  par: 12,
} satisfies Partial<TicketDef>;

export const loopDennis: TicketDef = {
  ...loopBase,
  id: 'loop-dennis',
  who: 'dennis',
  channel: 'chat',
  subject: 'is it me',
  body: "wifi is dead. cable is dead. is it me? it's usually me",
  triage: [3, 1],
  triageOk: [[2, 1]],
  triageWhy: 'Taken alone it is one person who cannot work: P3. If you already saw the pattern, P2 is right too.',
  asks: loopAsks('everyone. people are talking to each other. its awful'),
  works: "we're back!! and it wasnt me. wait. was it me",
  broken: 'still dead',
};

export const loopMarco: TicketDef = {
  ...loopBase,
  id: 'loop-marco',
  who: 'marco',
  channel: 'phone',
  subject: 'Whole floor is down',
  body: "Marco. Nothing works up here. Wi-Fi, cable, the desk phones. I'm on my mobile. Everyone is looking at me as if I did something.",
  triage: [2, 1],
  triageOk: [[1, 1]],
  triageWhy: 'A whole floor has stopped. Medium impact, high urgency: P2, and a candidate for a major incident.',
  asks: loopAsks('The whole floor. Even the coffee machine has a message on it.'),
  works: 'Everything is back. They clapped. I let them think it was me.',
  broken: 'Still nothing. Someone has started packing.',
};

export const loopJaz: TicketDef = {
  ...loopBase,
  id: 'loop-jaz',
  who: 'jaz',
  channel: 'portal',
  subject: '2F: no network for anyone since about 16:50',
  body: 'Second floor has no network at all, Wi-Fi or cable, since about ten to five. Phones too. Sent from my mobile. Jaz.',
  triage: [2, 1],
  triageOk: [[1, 1]],
  triageWhy: 'A whole floor has stopped. Medium impact, high urgency: P2.',
  asks: loopAsks('All of us. Dennis is fanning the router with a folder.'),
  works: 'All good up here. Have a nice weekend!!',
  broken: 'Still nothing for anyone.',
};
