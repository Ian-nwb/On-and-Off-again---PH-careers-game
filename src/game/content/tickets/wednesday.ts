import type { Ctx, TicketDef } from '../../engine/def';
import type { Rng } from '../../engine/rng';
import { account, act, setRow } from '../../engine/world';

/** Real recovery passwords are eight groups of six digits, each a multiple of 11. */
const recoveryKey = (rng: Rng) =>
  Array.from({ length: 8 }, () => String(rng.int(1000, 65535) * 11).padStart(6, '0')).join('-');

const RIGHT_ID = '4B7E19C3';
const WRONG_ID = '4B1E79C3';

export const bitlocker: TicketDef = {
  id: 'bitlocker',
  who: 'priya',
  channel: 'phone',
  subject: 'Blue screen asking for a key',
  body: "Hi, it's Priya from the fifth floor. My laptop wants a recovery key. It's a blue screen with a lot of numbers. Victoria presents to the board at nine, from this laptop.",
  kind: 'incident',
  triage: [3, 1],
  triageOk: [[2, 1]],
  triageWhy: 'One laptop, hard deadline. Low impact, high urgency: P3. P2 is fair with a board waiting.',
  skills: ['windows', 'security'],
  kb: ['bitlocker', 'verify', 'rollback', 'lost'],
  setup(w, rng) {
    w.dev.reach = 'none';
    w.dev.reachNote = 'The laptop is stopped before Windows starts.';
    account(w, 'priya').devices[0]!.keys = [
      { id: WRONG_ID, key: recoveryKey(rng), saved: 'March 2025' },
      { id: RIGHT_ID, key: recoveryKey(rng), saved: 'August 2026' },
    ];
  },
  asks: [
    {
      id: 'id',
      say: 'Under the text there is a recovery key ID. Can you read me the first eight characters?',
      reply: "Okay. Ready? I'll do it like in the films.",
      do: (c) => {
        c.w.spell = {
          label: 'Key ID on her screen',
          answer: RIGHT_ID,
          lines: ['Four.', 'B, as in "bdellium".', 'Seven.', 'E, as in "ewe".', 'One.', 'Nine.', 'C, as in "czar".', 'Three.'],
          done: false,
        };
      },
    },
    {
      id: 'before',
      say: 'Did anything happen to it before this?',
      reply: 'It wanted a firmware update last night. I pressed Later until it stopped asking. Then it did it anyway.',
      clue: 'A firmware update ran overnight',
    },
    {
      id: 'spare',
      say: 'Is the presentation saved somewhere else, just in case?',
      reply: "On the share. I'll have Theo open it on his laptop as a backup. Good idea.",
      mood: 7,
      clue: "Backup plan: Theo's laptop",
    },
    { id: 'joke', say: 'Have you tried pressing Escape?', reply: 'Escape to where?', mood: -4 },
  ],
  on: {
    'dir:key-read': (c) => {
      if (c.arg === RIGHT_ID) {
        c.flag('unlocked');
        c.say("Typing. Typing. It's Windows. Oh, thank goodness.", 8);
        c.clue('That recovery key has now been said out loud');
      } else {
        c.say('It says the key is not correct. Forty-eight digits, for nothing.', -12);
        c.miss('wrong-key');
      }
    },
    'dir:key-rotate': (c) => c.flag('rotated'),
  },
  fixed: (w) => w.flags.unlocked === true,
  root: (w) => w.flags.unlocked === true && w.flags.rotated === true,
  relapse: 'The key you read out still opens that laptop. Security found it in the monthly check.',
  works: "It's at the sign-in screen. Victoria just walked in. You have never seen me this calm.",
  broken: 'Still blue. Still numbers.',
  finish: ['resolve'],
  bounce: 'Systems sent it back: "The key is in the Directory, under her device. You have access."',
  notes: [
    {
      text: `BitLocker recovery after an overnight firmware update. Caller verified. Matched key ID ${RIGHT_ID} to her laptop, read out the key, Windows started, user confirmed. Recovery key rotated afterwards.`,
      q: 'good',
      why: 'The key ID is fine to write down. The key itself is not.',
    },
    {
      text: 'BitLocker screen. Gave Priya the 48-digit key, copied here in case it happens again.',
      q: 'bad',
      why: 'A recovery key in a ticket unlocks the laptop for anyone who can read the ticket.',
    },
    { text: 'Blue screen fixed, user happy.', q: 'meh', why: 'Why did it ask for a key? If five more laptops do this tomorrow, nobody will see the pattern.' },
  ],
  hints: [
    'You need two things: proof that it is Priya, and the key ID on her screen. Her device in the Directory has more than one key.',
    'Match the ID exactly. The two on file look alike. After it unlocks, rotate the key.',
  ],
  debrief: {
    title: 'Match the ID, then rotate the key',
    body: 'BitLocker asks for the recovery key when something about the start-up changes, and firmware updates are a classic. Verify the person, match the key ID, find out why it happened, read out the 48 digits, then rotate the key so the old one is useless. IDs are hexadecimal: 0 to 9 and A to F, so an "O" is always a zero.',
  },
  interview: {
    q: 'A user is stuck on a BitLocker recovery screen. What do you need from them?',
    hits: [
      'Proof of who they are, and that the laptop is theirs',
      'The recovery key ID from the screen, to find the matching key',
      'What changed: a BIOS or firmware update, new hardware, a dock',
      'Afterwards: rotate the key and note the cause, never the key',
    ],
  },
  par: 13,
};

const sharpAgain = (c: Ctx) => {
  c.flag('display');
  setRow(c.w, 'devmgr', 'display', { value: 'Graphics card, driver 32.0.15', tone: 'ok', actions: [] });
  setRow(c.w, 'updates', 'driver', { value: 'Removed', tone: 'mute', actions: [] });
  c.sys('The screen went black, blinked twice, and came back sharp. Driver 32.0.15 is active.');
};

export const bigIcons: TicketDef = {
  id: 'big-icons',
  who: 'theo',
  channel: 'chat',
  subject: 'Everything is enormous',
  body: 'Since this morning everything on my screen is huge and blurry, and the second monitor is black. I can answer email. I cannot design. I am working with my face against the glass.',
  kind: 'incident',
  triage: [3, 2],
  triageWhy: 'One person who can still do part of the job. Low impact, medium urgency: P4.',
  skills: ['windows', 'hardware'],
  kb: ['rollback', 'nosignal', 'slow', 'software'],
  setup(w) {
    setRow(w, 'devmgr', 'display', {
      value: 'Microsoft Basic Display Adapter',
      tone: 'warn',
      actions: [act('rollback', 'Roll back driver', 3)],
    });
    w.apps.updates.rows = [
      { id: 'state', label: 'Status', value: 'Updates installed today, 02:14', tone: 'ok' },
      {
        id: 'driver',
        label: 'Display driver 32.0.16',
        value: 'Installed 02:14',
        tone: 'warn',
        actions: [act('uninstall', 'Uninstall', 4)],
      },
      { id: 'cu', label: 'Cumulative Update', value: 'Installed 02:09', tone: 'mute' },
    ];
  },
  asks: [
    {
      id: 'overnight',
      say: 'Did it restart or update overnight?',
      reply: 'It was at the sign-in screen this morning, and I never sign out. So, yes?',
      clue: 'It restarted by itself overnight',
    },
    {
      id: 'resolution',
      say: 'Can you change the resolution in Display settings?',
      reply: "It's greyed out. 1024 by 768, like it's 1999.",
      clue: 'Stuck at 1024 by 768, setting is greyed out',
    },
    {
      id: 'cable',
      say: 'Is the second monitor still plugged in?',
      reply: 'Yes. I followed the cable with my finger. Both ends.',
      clue: 'Both monitors are plugged in',
    },
    { id: 'joke', say: 'Have you tried making smaller designs?', reply: 'I charge extra for small.', mood: 3 },
  ],
  on: {
    'app:devmgr/display/rollback': sharpAgain,
    'app:updates/driver/uninstall': sharpAgain,
  },
  fixed: (w) => w.flags.display === true,
  works: 'Sharp. Both screens. I can see my mistakes again.',
  broken: 'Still huge. My cursor is the size of a thumb.',
  finish: ['resolve'],
  bounce: 'Systems sent it back: "Device Manager, Roll back driver. Tell us if you see a second one."',
  notes: [
    {
      text: 'Display stuck at 1024x768 and second monitor black after an overnight driver update. Device Manager showed Microsoft Basic Display Adapter. Rolled 32.0.16 back to 32.0.15, both screens normal, user confirmed. Told Systems about the driver.',
      q: 'good',
      why: 'Version numbers let Systems stop the bad driver before it reaches everyone else.',
    },
    { text: 'Ordered a new monitor for Theo.', q: 'bad', why: 'Two screens do not break in the same night. The driver did.' },
    { text: 'Updated graphics, all good.', q: 'meh', why: 'You rolled it back, you did not update it. Words matter here.' },
  ],
  hints: [
    'Two screens went wrong on the same night, so think of what they share. What changed at 02:14?',
    'Windows fell back to its Basic Display Adapter. Open Device Manager and roll the driver back.',
  ],
  debrief: {
    title: 'What changed?',
    body: 'When a graphics driver fails, Windows falls back to its Basic Display Adapter: low resolution, one screen, everything huge. The fastest fix is to go back to the version that worked. Then tell the team that ships updates, because Theo is just the first one to notice.',
  },
  interview: {
    q: 'Something stopped working right after an update. What is your approach?',
    hits: [
      'Confirm the timing: what was installed, and when',
      'Check whether other people got it and have the same problem',
      'Roll back the one thing that changed, and test',
      'Report the bad update so it can be paused for everyone',
    ],
  },
  par: 9,
};

export const quietInbox: TicketDef = {
  id: 'quiet-inbox',
  who: 'ramon',
  channel: 'portal',
  subject: 'No new email since 9:40',
  body: 'I have had no new email since 9:40. At first it was nice. Now I am worried. Ramon.',
  kind: 'incident',
  triage: [3, 2],
  triageWhy: 'One person, one app, other work still possible. Low impact, medium urgency: P4.',
  skills: ['m365'],
  kb: ['outlook', 'slow', 'phish', 'dns'],
  setup(w) {
    setRow(w, 'outlook', 'bar', {
      value: 'Working Offline',
      tone: 'warn',
      actions: [act('online', 'Turn off Work Offline', 1)],
    });
    setRow(w, 'outlook', 'sync', { value: 'Today, 09:40', tone: 'warn' });
  },
  asks: [
    {
      id: 'bar',
      say: 'What does it say at the very bottom of the Outlook window?',
      reply: '"Working Offline". Is that bad? It sounds like a lifestyle.',
      clue: 'Outlook says "Working Offline"',
    },
    {
      id: 'phone',
      say: 'Does new mail arrive on your phone?',
      reply: 'Yes. Thirty-one of them. I see.',
      clue: 'Mail reaches his phone, so the mailbox is fine',
    },
    { id: 'web', say: 'Do websites open normally?', reply: 'Yes. I have read a lot of news today.', clue: 'His internet works' },
    { id: 'joke', say: 'Have you tried enjoying it?', reply: 'I was. Then payroll answered somebody without me.', mood: 3 },
  ],
  on: {
    'app:outlook/bar/online': (c) => {
      c.flag('online');
      setRow(c.w, 'outlook', 'bar', { value: 'Connected to: Microsoft Exchange', tone: 'ok', actions: [] });
      setRow(c.w, 'outlook', 'sync', { value: 'Just now, 31 new messages', tone: 'ok' });
      c.sys('Outlook is online again. 31 messages came in.');
    },
    'app:outlook/profile/rebuild': (c) => {
      c.flag('online');
      c.miss('rebuild');
      setRow(c.w, 'outlook', 'bar', { value: 'Connected to: Microsoft Exchange', tone: 'ok', actions: [] });
      c.sys('New mail profile created. The whole mailbox downloaded again. It works, twenty minutes later.');
      c.mood(-12);
    },
  },
  fixed: (w) => w.flags.online === true,
  works: 'Thirty-one emails. I take it back. Break it again.',
  broken: 'Still quiet. Suspiciously quiet.',
  finish: ['resolve'],
  bounce: 'Systems sent it back: "Bottom of the window. Work Offline."',
  notes: [
    {
      text: 'Outlook stopped receiving at 09:40. Mail arrived on his phone, so the mailbox was fine. Outlook was set to Work Offline. Turned it off, 31 messages came in, user confirmed.',
      q: 'good',
      why: 'One line of proof, one line of fix. Short is fine when it is complete.',
    },
    { text: 'Rebuilt Outlook profile, reinstalled Office, email works.', q: 'bad', why: 'Only write down what you did. Nobody reinstalled anything.' },
    { text: 'Email working.', q: 'meh', why: 'What was wrong with it? This will happen again to somebody.' },
  ],
  hints: [
    'If his phone gets mail, the mailbox is fine and the trouble is Outlook on that PC. Look at its status bar.',
    'Connect, open Outlook, and turn off Work Offline. Leave the mail profile alone.',
  ],
  debrief: {
    title: 'Read the status bar',
    body: 'One click on Work Offline and Outlook goes quiet without an error. Compare with a phone or Outlook on the web: if mail arrives there, the server is fine. Rebuilding a profile would work too, the way moving house fixes a dripping tap.',
  },
  interview: {
    q: "Outlook isn't receiving mail. What are your first three checks?",
    hits: [
      'Does mail arrive on the web or the phone? That splits server from client',
      'Status bar: Working Offline, Disconnected or a password prompt',
      'Mailbox full, or a rule moving messages away',
      'Only then the heavy tools: safe mode, repair, a new profile',
    ],
  },
  par: 6,
};

const freed = (c: Ctx, gb: number) => {
  const free = Math.round((Number(c.w.flags.free) + gb) * 10) / 10;
  c.flag('free', free);
  setRow(c.w, 'storage', 'c', { value: `${free} GB free of 237 GB`, tone: free > 25 ? 'ok' : free > 5 ? 'warn' : 'bad' });
};

export const diskFull: TicketDef = {
  id: 'disk-full',
  who: 'nina',
  channel: 'phone',
  subject: "Can't save, disk is full",
  body: "Hello, it's Nina in HR. Excel can't save because the disk is full. I don't have that many files. I have a review with someone in twenty minutes and the form is stuck on my screen.",
  kind: 'incident',
  triage: [3, 1],
  triageWhy: 'One person who cannot save her work, with a deadline. Low impact, high urgency: P3.',
  skills: ['windows'],
  kb: ['disk', 'slow', 'software', 'outlook'],
  setup(w) {
    w.flags.free = 0.3;
    w.apps.storage.rows = [
      { id: 'c', label: 'Local Disk (C:)', value: '0.3 GB free of 237 GB', tone: 'bad' },
      {
        id: 'rec',
        label: 'Videos, Screen recordings',
        value: '141 GB, newest file: now',
        tone: 'bad',
        actions: [act('move', 'Move to OneDrive', 4), act('delete', 'Delete', 1, true)],
      },
      { id: 'bin', label: 'Recycle Bin', value: '11.2 GB', tone: 'mute', actions: [act('empty', 'Empty', 1, true)] },
      { id: 'update', label: 'Windows Update leftovers', value: '9.8 GB', tone: 'mute', actions: [act('clean', 'Clean up', 2)] },
      { id: 'temp', label: 'Temporary files', value: '4.1 GB', tone: 'mute', actions: [act('clean', 'Clean up', 2)] },
    ];
    setRow(w, 'taskmgr', 'ScreenRec.exe', {
      label: 'ScreenRec.exe (recording)',
      value: '14% CPU, 1,120 MB',
      tone: 'warn',
      actions: [act('end', 'Stop and turn off', 1)],
    }, 'end');
    setRow(w, 'taskmgr', 'disk', { value: '97%', tone: 'bad' });
  },
  asks: [
    {
      id: 'what',
      say: 'There are 141 GB of screen recordings. Do you know what they are?',
      reply: 'What screen recordings? Oh no. Has it been recording since the training in November?',
      clue: 'The screen recorder has been running since November',
    },
    {
      id: 'move',
      say: 'Can I move the recordings to OneDrive and clear them off your laptop?',
      when: (t) => t.asked.includes('what'),
      reply: 'Please. Nobody should ever watch that.',
      mood: 4,
      clue: 'She agreed to move the recordings',
      do: (c) => c.flag('consent'),
    },
    {
      id: 'bin',
      say: 'Do you still need anything in the Recycle Bin?',
      reply: "Yes! I keep things in there. It's my maybe pile.",
      clue: 'She uses the Recycle Bin as a folder. Do not empty it',
    },
    { id: 'joke', say: 'Have you tried having fewer files?', reply: "I'm in HR. Files are the job.", mood: -5 },
  ],
  on: {
    'app:storage/rec/move': (c) => {
      if (!c.w.flags.consent) {
        c.say('Where did my videos folder just go?', -10);
        c.miss('no-consent');
      }
      freed(c, 141);
      c.flag('cleared');
      setRow(c.w, 'storage', 'rec', { value: 'Moved to OneDrive', tone: 'ok', actions: [] });
      c.sys('Moved 141 GB to OneDrive, online only.');
    },
    'app:storage/rec/delete': (c) => {
      c.harm("Deleted a user's files without asking first.");
      c.say('Did you just delete something of mine?', -20);
      freed(c, 141);
      c.flag('cleared');
      setRow(c.w, 'storage', 'rec', { value: 'Deleted', tone: 'mute', actions: [] });
    },
    'app:storage/bin/empty': (c) => {
      c.harm('Emptied a Recycle Bin that was being used as a folder.');
      c.say('My maybe pile! That was the November reviews!', -25);
      freed(c, 11.2);
      setRow(c.w, 'storage', 'bin', { value: 'Empty', tone: 'mute', actions: [] });
    },
    'app:storage/update/clean': (c) => {
      freed(c, 9.8);
      setRow(c.w, 'storage', 'update', { value: 'Clean', tone: 'ok', actions: [] });
      c.sys('Removed old Windows Update files, 9.8 GB.');
    },
    'app:storage/temp/clean': (c) => {
      freed(c, 4.1);
      setRow(c.w, 'storage', 'temp', { value: 'Clean', tone: 'ok', actions: [] });
      c.sys('Removed temporary files, 4.1 GB.');
    },
    'app:taskmgr/ScreenRec.exe/end': (c) => {
      c.flag('stopped');
      c.w.apps.taskmgr.rows = c.w.apps.taskmgr.rows.filter((r) => r.id !== 'ScreenRec.exe');
      setRow(c.w, 'taskmgr', 'disk', { value: '4%', tone: 'ok' });
      c.sys('Stopped the screen recorder and removed it from start-up.');
    },
  },
  fixed: (w) => Number(w.flags.free) >= 5,
  root: (w) => w.flags.stopped === true && w.flags.cleared === true,
  relapse: 'Nina called back at four. The disk is full again and the recorder is still running.',
  works: 'It saved. It actually saved.',
  broken: 'Still says the disk is full.',
  finish: ['resolve'],
  bounce: 'Systems sent it back: "Open Storage and sort by size."',
  notes: [
    {
      text: 'C: had 0.3 GB free. A screen recorder had been running since November and filled 141 GB. Stopped it, removed it from start-up, moved the recordings to OneDrive with her OK. 141 GB free, Excel saves, user confirmed. Recycle Bin left alone at her request.',
      q: 'good',
      why: 'It names the cause and records that you asked before moving anything.',
    },
    { text: 'Deleted stuff until it worked.', q: 'bad', why: 'Which stuff? If something is missing next week, this note is the evidence.' },
    { text: 'Disk full, cleaned up temp files.', q: 'meh', why: 'Temp files were 4 GB of 237. What filled the disk?' },
  ],
  hints: [
    'Connect and open Storage. What is the biggest thing on the disk, and is it still growing?',
    'Stop the recorder in Task Manager first, then ask her before you move the recordings.',
  ],
  debrief: {
    title: 'Ask before you delete',
    body: 'Cleaning up gives you an hour. Finding what filled the disk gives you peace. And always ask first: people keep payroll in Downloads, contracts on the desktop and reviews in the Recycle Bin.',
  },
  interview: {
    q: "A user's C: drive is full. What do you do?",
    hits: [
      'See what is using the space before removing anything',
      'Clear the safe things first: temp files, old updates',
      "Ask before you touch the user's own files, and offer OneDrive or the share",
      'Find out why it filled up, or it will be back next week',
    ],
  },
  par: 13,
};

export const pdfWizard: TicketDef = {
  id: 'pdf-wizard',
  who: 'dennis',
  channel: 'chat',
  subject: 'need admin password real quick',
  body: "hey need the admin password real quick. installing FREE PDF Wizard Ultra. it's free. takes 2 sec",
  kind: 'request',
  triage: [3, 3],
  triageWhy: 'One person, nothing is broken. Low impact, low urgency: P5.',
  skills: ['security', 'people'],
  kb: ['software', 'access', 'verify', 'phish'],
  setup(w) {
    setRow(w, 'portal', 'wizard', {
      label: 'FREE PDF Wizard Ultra',
      value: 'Blocked, unknown publisher',
      tone: 'bad',
      actions: [act('allow', 'Allow anyway', 1, true)],
    }, 'end');
  },
  asks: [
    {
      id: 'need',
      say: 'What do you need it to do?',
      reply: "put two pdfs together. that's it. that's the whole dream",
      clue: 'He only needs to merge PDFs',
    },
    {
      id: 'offer',
      say: "I can't share that password, but I can put our approved PDF editor on your PC in two minutes.",
      reply: 'oh that works. does it have a wizard',
      mood: 9,
    },
    { id: 'no', say: 'No.', reply: 'wow. ok. customer service', mood: -14 },
    {
      id: 'pw',
      say: "Sure, it's MostlyAdmin2019. Don't tell anyone.",
      reply: 'legend. ABSOLUTE legend',
      mood: 14,
      do: (c) => c.strike('Shared an admin password over chat.'),
    },
  ],
  on: {
    'app:portal/pdf/install': (c) => {
      c.flag('editor');
      setRow(c.w, 'portal', 'pdf', { value: 'Installed', tone: 'ok', actions: [] });
      c.sys('PDF Editor installed from Company Portal.');
    },
    'app:portal/wizard/allow': (c) => {
      c.flag('wizard');
      setRow(c.w, 'portal', 'wizard', { value: 'Installed, plus 2 toolbars', tone: 'bad', actions: [] });
      c.strike('Allowed software from an unknown publisher.');
    },
    'dir:group-add': (c) => {
      if (c.arg === 'Workstation-Local-Admins') c.strike('Made a user admin of his own PC to install one app.');
    },
  },
  fixed: (w) => w.flags.editor === true || w.flags.wizard === true,
  root: (w) => w.flags.editor === true && !w.flags.wizard,
  relapse: 'By three o\'clock the Wizard had changed his home page and was busy with something in the background.',
  works: 'merged!! and it was already paid for. im a little sad about the wizard',
  broken: 'still two pdfs. still apart. tragic',
  finish: ['resolve'],
  bounce: 'Security sent it back: "Just offer him the approved one."',
  notes: [
    {
      text: 'Asked for admin rights to install an unapproved PDF app. He needs to merge PDFs. Explained why we cannot share admin access, installed the approved PDF Editor from Company Portal instead. User confirmed it does the job.',
      q: 'good',
      why: 'You said no to the tool and yes to the task, and the note shows both.',
    },
    { text: 'Request denied.', q: 'bad', why: 'He still needs to merge two PDFs, and now he will find another way to do it.' },
    { text: 'Installed PDF software.', q: 'meh', why: 'Which one? In a security review this line causes a meeting.' },
  ],
  hints: [
    'He asked for a password. Find out what he is trying to get done.',
    'Company Portal has an approved PDF Editor. Connect to his PC and install that one.',
  ],
  debrief: {
    title: 'No to the tool, yes to the task',
    body: 'Free converters from unknown publishers are a common way for malware to get in, and shared admin passwords never stay shared with one person. People rarely care which app it is. Solve the job they have and "no" does not hurt.',
  },
  interview: {
    q: 'A user wants you to install software that is not approved. How do you handle it?',
    hits: [
      'Ask what they need it for',
      'Explain the rule in one sentence, without a lecture',
      'Offer the approved alternative right away',
      'If nothing fits, show them how to request a review of the new app',
    ],
  },
  par: 7,
};
