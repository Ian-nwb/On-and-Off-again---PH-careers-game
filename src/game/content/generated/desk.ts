import type { Ctx } from '../../engine/def';
import type { PcBench, PersonId, World } from '../../engine/types';
import { act, setRow } from '../../engine/world';
import type { Family } from './kit';
import { LAPTOPS, TOWER } from './office';

/* ------------------------------------------------------------------- mail */

const mailBack = (c: Ctx, text: string) => {
  c.flag('mail');
  setRow(c.w, 'outlook', 'bar', { value: 'Connected to: Microsoft Exchange', tone: 'ok', actions: [] });
  setRow(c.w, 'outlook', 'sync', { value: 'Just now, 26 new messages', tone: 'ok' });
  c.sys(text);
};

const rebuild = (helps: boolean) => (c: Ctx) => {
  c.miss('rebuild');
  if (helps) mailBack(c, 'New mail profile created, the whole mailbox downloaded again. It works, twenty minutes later.');
  else c.sys('New mail profile created, the whole mailbox downloaded again. Twenty minutes later it looks exactly the same.');
  c.mood(-12);
};

export const mail: Family = {
  id: 'mail',
  name: 'No new email',
  who: TOWER,
  openings: [
    { channel: 'portal', subject: 'No new email', body: 'I have had no new email for a while. Either everybody has stopped working or something is wrong. {name}.' },
    { channel: 'phone', subject: 'My inbox stopped', body: "Hi, {first} here. My inbox has gone quiet. It's never quiet. It's making me nervous." },
    { casual: true, channel: 'chat', subject: 'is email down?', body: 'hi, is email down? mine is just sitting there. {first}' },
  ],
  triage: [3, 2],
  triageOk: [[3, 1]],
  triageWhy: 'One person, one app, other work still possible. Low impact, medium urgency: P4.',
  skills: ['m365'],
  kb: ['outlook', 'slow', 'compromised', 'dns'],
  setup(w) {
    setRow(w, 'outlook', 'sync', { value: 'Today, 07:58', tone: 'warn' });
    setRow(w, 'outlook', 'size', { label: 'Mailbox size', value: '14.2 of 50 GB', tone: 'ok' }, 'end');
    setRow(w, 'outlook', 'rules', { label: 'Inbox rules', value: 'None', tone: 'ok' }, 'end');
  },
  questions: [
    { id: 'bar', say: 'What does it say at the very bottom of the Outlook window?' },
    { id: 'phone', say: 'Does new mail arrive on your phone?' },
    { id: 'send', say: 'Can you still send email?' },
    { id: 'change', say: 'Did you change anything before it went quiet?' },
    {
      id: 'empty',
      say: 'Is there anything in Deleted Items that you still need?',
      text: 'No. That is why it is in there.',
      do: (c) => c.flag('consent'),
    },
  ],
  joke: { say: 'Have you tried enjoying the silence?', replies: ['For an hour. Then I got suspicious.', 'I am a professional. I need to be interrupted.'], mood: 2 },
  works: ['There it all is. I take it back, please break it again.', 'They are coming in. So many. Why did I call you?'],
  broken: ['Still nothing new.', 'Quiet. Suspiciously quiet.'],
  vague: { text: 'Outlook problem, email works again.', why: 'Offline, full, a rule and a password all look like "no email". Say which one it was.' },
  firstHint: 'Split it in two: does mail arrive on the phone? If yes, the mailbox is fine and the trouble is Outlook on that PC.',
  interview: {
    q: '"I am not getting any email." How do you narrow it down?',
    hits: [
      'Phone or Outlook on the web: does mail arrive there? That splits server from PC',
      'Status bar: Working Offline, Need Password or Disconnected',
      'Mailbox size, and rules that move messages away',
      'Status page, to see whether everybody has it',
    ],
  },
  days: [
    { title: 'You have no mail', line: 'It is a lovely feeling. It never lasts.' },
    { title: 'Regarding my last email', line: 'It is somewhere. Find out where.' },
  ],
  causes: [
    {
      id: 'offline',
      setup(w) {
        setRow(w, 'outlook', 'bar', { value: 'Working Offline', tone: 'warn', actions: [act('online', 'Turn off Work Offline', 1)] });
      },
      replies: {
        bar: { text: '"Working Offline". It sounds like a lifestyle.', clue: 'Outlook says "Working Offline"' },
        phone: { text: 'Yes. Twenty-six of them. I see.', clue: 'Mail reaches the phone, so the mailbox is fine' },
        send: { text: 'It all sits in the Outbox, waiting for courage.', clue: 'Sent mail is stuck in the Outbox' },
        change: { text: 'I pressed something at the top by accident. It had a little globe on it.', clue: 'A button in the ribbon was pressed by accident' },
      },
      on: { 'app:outlook/bar/online': (c) => mailBack(c, 'Outlook is online again. 26 messages came in.'), 'app:outlook/profile/rebuild': rebuild(true) },
      fixed: (w) => w.flags.mail === true,
      note: 'Outlook got no new mail, but the phone did, so the mailbox was fine. Outlook on the PC was set to Work Offline. Turned it off, 26 messages came in, {first} confirmed.',
      hint: 'Look at the status bar of Outlook. One click too many, and it works offline.',
      debrief: { title: 'The quiet button', body: 'Work Offline is one click in the Send/Receive tab and gives no error at all. The status bar says it, the phone proves it. Leave the mail profile alone.' },
      par: 7,
    },
    {
      id: 'full',
      setup(w) {
        setRow(w, 'outlook', 'size', {
          value: '50 of 50 GB, full. Deleted Items: 21 GB',
          tone: 'bad',
          actions: [act('empty', 'Empty Deleted Items', 1, true)],
        });
      },
      replies: {
        bar: { text: '"Your mailbox is full. You may not be able to send or receive messages." It says it at the top, too. In yellow.', clue: 'Outlook says the mailbox is full' },
        phone: { text: 'No. Nothing new there either.', clue: 'No new mail on the phone either, so it is the mailbox, not the PC' },
        send: { text: 'It refuses. A customer called and said her mail to me bounced.', clue: 'Sending fails, and mail from outside bounces' },
        change: { text: 'No. Theo sent me the raw video files last week. All of them. As attachments.', clue: 'Very large attachments came in last week' },
        empty: { text: 'In there? No. That is 21 gigabytes of newsletters and Theo.', clue: 'Nothing in Deleted Items is needed', do: (c) => c.flag('consent') },
      },
      on: {
        'app:outlook/size/empty': (c) => {
          if (!c.w.flags.consent) {
            c.say('Did you just empty that? You could have asked. I had to think for a second whether I needed it.', -16);
            c.miss('no-consent');
          }
          setRow(c.w, 'outlook', 'size', { value: '29 of 50 GB', tone: 'ok', actions: [] });
          mailBack(c, 'Deleted Items is empty, 21 GB are free. 26 waiting messages came in.');
        },
        'app:outlook/profile/rebuild': rebuild(false),
      },
      fixed: (w) => w.flags.mail === true,
      note: 'No new mail on the PC or the phone, senders got bounces. Mailbox was full: 50 of 50 GB, 21 GB of it in Deleted Items. Emptied that folder after asking, mail is flowing, {first} confirmed. Suggested sharing big files by link.',
      hint: 'No mail on the phone either, so it is not the PC. How full is the mailbox? And ask before you empty anything.',
      debrief: { title: 'Full is full', body: 'A full mailbox stops receiving, and outside senders get a bounce. Deleted Items counts until it is emptied, but some people use it as a filing cabinet, so ask first. Then teach them to send links instead of attachments.' },
      par: 8,
    },
    {
      id: 'rule',
      setup(w) {
        setRow(w, 'outlook', 'sync', { value: 'Just now, 0 new in Inbox', tone: 'ok' });
        setRow(w, 'outlook', 'rules', {
          value: '1 rule: move all new messages to "Read later"',
          tone: 'warn',
          actions: [act('off', 'Turn this rule off', 1)],
        });
      },
      replies: {
        bar: { text: '"Connected". It says everything is wonderful.', clue: 'Outlook is connected' },
        phone: { text: 'It buzzes. Then I look, and there is nothing in the inbox.', clue: 'The phone announces mail that is not in the inbox' },
        send: { text: 'Yes. People even answer. I just never see it.', clue: 'Sending works' },
        change: { text: 'I made a rule for the newsletters. I felt very organised.', clue: 'A new inbox rule was made just before' },
      },
      on: {
        'app:outlook/rules/off': (c) => {
          setRow(c.w, 'outlook', 'rules', { value: '1 rule, turned off', tone: 'ok', actions: [] });
          mailBack(c, 'The rule is off. You moved 26 messages from "Read later" back to the inbox.');
        },
        'app:outlook/profile/rebuild': rebuild(false),
      },
      fixed: (w) => w.flags.mail === true,
      note: 'Inbox stayed empty although Outlook was connected. A new inbox rule moved every message to the folder "Read later". {first} made it by accident, for newsletters. Turned it off, moved 26 messages back, confirmed.',
      hint: 'Connected, but the inbox stays empty. Something moves the mail away the moment it lands.',
      debrief: { title: 'It did arrive', body: 'A rule with one condition missing moves everything. Rules run on the server, so the phone sees the same empty inbox. If the user did not make the rule themselves, stop and think: attackers hide mail exactly this way.' },
      par: 8,
    },
    {
      id: 'password',
      setup(w) {
        setRow(w, 'outlook', 'bar', {
          value: 'Need Password',
          tone: 'warn',
          actions: [act('signin', 'Clear the old password and let them sign in', 1)],
        });
      },
      replies: {
        bar: { text: '"Need Password". But I gave it one! Years ago!', clue: 'Outlook says "Need Password"' },
        phone: { text: 'No. The phone keeps asking me something and I keep closing it.', clue: 'The phone is asking for a sign-in as well' },
        send: { text: 'It sits in the Outbox.', clue: 'Sent mail is stuck in the Outbox' },
        change: { text: 'My password, last night. Windows made me.', clue: 'New password since last night' },
      },
      on: {
        'app:outlook/bar/signin': (c) => {
          c.clue('Signed in to Outlook with the new password');
          mailBack(c, 'The old saved password is gone. They typed the new one themselves, and 26 messages came in.');
        },
        'app:outlook/profile/rebuild': rebuild(true),
      },
      fixed: (w) => w.flags.mail === true,
      note: 'No new mail after a password change last night. Outlook showed "Need Password" and was still using the old one. Cleared the saved password, {first} signed in with the new one, mail is back. Told them to do the same on the phone before it locks the account.',
      hint: 'The status bar asks for something. What changed last night?',
      debrief: { title: 'New password, old Outlook', body: 'After a password change, everything that saved the old one keeps trying it: Outlook, the phone, a tablet at home. Fix them all in one call, or the next ticket is a locked account.' },
      par: 7,
    },
  ],
};

/* ------------------------------------------------------------------- slow */

const fast = (c: Ctx, text: string) => {
  c.flag('fast');
  setRow(c.w, 'taskmgr', 'cpu', { value: '9%', tone: 'ok' });
  setRow(c.w, 'taskmgr', 'mem', { value: '6.0 of 16 GB (38%)', tone: 'ok' });
  setRow(c.w, 'taskmgr', 'disk', { value: '3%', tone: 'ok' });
  c.sys(text);
};
const isLaptop = (w: World) => w.dev.host.startsWith('MF-LT');
const stillSlow = (c: Ctx) => c.sys(`${c.w.dev.host} is back up. It is still slow.`);

export const slow: Family = {
  id: 'slow',
  name: 'Slow computer',
  who: TOWER,
  openings: [
    { channel: 'phone', subject: 'Computer is very slow', body: 'Hi, {first} here. My computer is so slow that I can see it draw the windows. Line by line. Like a painter.' },
    { channel: 'portal', subject: 'PC takes forever', body: 'Everything takes forever today. I click, I wait, I forget what I clicked. {name}.' },
    { casual: true, channel: 'chat', subject: 'laggy laggy laggy', body: 'hi its {first}. my pc is sooo slow. i typed this message a while ago' },
  ],
  triage: [3, 2],
  triageOk: [[3, 1]],
  triageWhy: 'One person, still working but slowed down. Low impact, medium urgency: P4.',
  skills: ['windows'],
  kb: ['slow', 'disk', 'rollback', 'software'],
  setup(w) {
    w.flags.unsaved = true;
    setRow(w, 'storage', 'update', { label: 'Windows Update leftovers', value: '1.9 GB', tone: 'mute' }, 'end');
    setRow(w, 'storage', 'downloads', { label: 'Downloads', value: '11 GB', tone: 'mute', actions: [act('delete', 'Delete', 1, true)] }, 'end');
    setRow(w, 'power', 'battery', isLaptop(w) ? { label: 'Battery', value: '100%, charging', tone: 'ok' } : { label: 'Power', value: 'Plugged in', tone: 'ok' });
  },
  on: {
    'app:storage/downloads/delete': (c) => {
      c.harm("Deleted a user's files without asking first.");
      c.say('Where are my downloads? Did you delete my downloads?', -20);
      setRow(c.w, 'storage', 'downloads', { value: 'Empty', actions: [] });
    },
  },
  questions: [
    { id: 'since', say: 'Since when has it been slow?' },
    { id: 'scope', say: 'Is it one program, or everything?' },
    { id: 'last', say: 'When did you last restart it?' },
    { id: 'fan', say: 'Can you hear the fan?' },
    {
      id: 'save',
      say: 'Please save your work and close your files.',
      text: 'Saving. Still saving. Saved. That took a while, as you can imagine.',
      mood: 3,
      clue: 'The work is saved',
      do: (c) => c.flag('unsaved', false),
    },
    {
      id: 'charger',
      say: 'Is the power plugged in, at both ends?',
      text: (w) => (isLaptop(w) ? 'Both ends. I followed the cable with my finger.' : 'It is a box under the desk. If it had no power, we would not be talking about slow.'),
    },
  ],
  joke: { say: 'Have you tried clicking more slowly?', replies: ['Any slower and I would be a statue.', 'Is there someone else I can talk to?'], mood: -8 },
  works: ['Oh! It opens before I am ready. I need to get used to this.', 'It is quick again. I had forgotten that it could be quick.'],
  broken: ['Still slow.', 'The little circle is still turning.'],
  vague: { text: 'PC was slow. Faster now.', why: 'What made it slow? Without the cause, the next tech starts from zero.' },
  firstHint: 'Do not guess and do not restart yet. Connect, open Task Manager and see which number is red.',
  interview: {
    q: 'What does Task Manager tell you about a slow PC?',
    hits: [
      'CPU, memory and disk: which one is at its limit',
      'Which process is using it, and whether it should be there',
      'Up time, to see if it has been running for weeks',
      'CPU speed: far below normal on a laptop points to power or heat',
    ],
  },
  days: [
    { title: 'Slow Monday, any day', line: 'Everything is slow. Four reasons, one complaint.' },
    { title: 'Please wait', line: 'Look at the numbers before you touch anything.' },
  ],
  causes: [
    {
      id: 'uptime',
      setup(w) {
        w.dev.uptime = '33:04:51:20';
        w.dev.bootedAt = '33 days ago, 08:02';
        setRow(w, 'taskmgr', 'cpu', { value: '36%', tone: 'warn' });
        setRow(w, 'taskmgr', 'mem', { value: '15.2 of 16 GB (95%)', tone: 'bad' });
        setRow(w, 'taskmgr', 'uptime', { value: '33:04:51:20', tone: 'warn' });
      },
      replies: {
        since: { text: 'It has been creeping up on me for weeks.', clue: 'Slower for weeks' },
        scope: { text: 'Everything. The clock looks tired.', clue: 'Everything is slow, not one program' },
        last: { text: 'I close it every evening. The lid. Or the screen. One of those.', clue: 'It gets closed every evening, but never restarted' },
        fan: { text: 'A little. It sounds like it is sighing.' },
      },
      on: { 'cmd:systeminfo': (c) => c.clue('Last start was 33 days ago') },
      then: { restarted: (c) => fast(c, `${c.w.dev.host} is back after a real restart. Memory use is down to 38%.`) },
      fixed: (w) => w.flags.fast === true,
      note: 'Everything slow for weeks. Up time was 33 days and memory at 95%. Work saved, PC restarted, speed back to normal, {first} confirmed. Explained the difference between closing the lid and restarting.',
      hint: 'Memory is full and the up time is over a month. Have them save, then restart it.',
      debrief: { title: 'Thirty-three days', body: 'Closing the lid is a nap, not a night. After weeks of naps, memory fills up with leftovers. Restart, not Shut down, gives Windows a clean start.' },
      par: 8,
    },
    {
      id: 'runaway',
      setup(w) {
        w.dev.procs = w.dev.procs.map((p) => (p.name === 'msedge.exe' ? { ...p, cpu: 88, mem: '3,940 MB' } : p));
        setRow(w, 'taskmgr', 'cpu', { value: '97%', tone: 'bad' });
        setRow(w, 'taskmgr', 'mem', { value: '10.8 of 16 GB (68%)', tone: 'warn' });
        setRow(w, 'taskmgr', 'msedge.exe', { label: 'msedge.exe (tab: FREE FOOTBALL LIVE HD)', value: '88% CPU, 3,940 MB', tone: 'bad' });
      },
      replies: {
        since: { text: 'Since lunch. The morning was fine.', clue: 'It started around lunch' },
        scope: { text: 'Everything, all of a sudden.', clue: 'Everything got slow at once' },
        last: { text: 'This morning. I am a good citizen.', clue: 'Restarted this morning' },
        fan: { text: 'Hear it? I can feel it. My papers are moving.', clue: 'The fan is running at full speed' },
      },
      on: {
        'app:taskmgr/msedge.exe/end': (c) => {
          c.flag('ended');
          c.w.dev.procs = c.w.dev.procs.map((p) => (p.name === 'msedge.exe' ? { ...p, cpu: 2, mem: '610 MB' } : p));
          setRow(c.w, 'taskmgr', 'msedge.exe', { label: 'msedge.exe', value: '2% CPU, 610 MB', tone: 'mute', actions: [] });
          fast(c, 'You ended that one tab. The fan went quiet.');
          c.clue('One browser tab was using 88% of the CPU');
        },
        'cmd:tasklist': (c) => {
          if (!c.w.flags.ended) c.clue('msedge.exe is using 88% of the CPU');
        },
      },
      then: { restarted: (c) => fast(c, `${c.w.dev.host} is back. It is quick, for as long as the browser stays closed.`) },
      fixed: (w) => w.flags.fast === true,
      root: (w) => w.flags.ended === true,
      relapse: '{first} opened the browser, and it opened every tab from before. All of them.',
      note: 'PC slow since lunch, CPU at 97%. One browser tab (a streaming site) was using 88%. Ended that tab, CPU back to 9%, {first} confirmed. Asked them to stay off that site, no other software was installed.',
      hint: 'CPU at 97%, and one line in the list is responsible for nearly all of it. End that one.',
      debrief: { title: 'One tab', body: 'A runaway process pushes the CPU to the limit. Find out what it is before you end it: a browser tab is safe to close, an update in progress is not. Streaming sites like that one also run things you did not ask for.' },
      par: 7,
    },
    {
      id: 'disk',
      setup(w) {
        setRow(w, 'taskmgr', 'disk', { value: '100%', tone: 'bad' });
        setRow(w, 'taskmgr', 'cpu', { value: '14%', tone: 'ok' });
        setRow(w, 'storage', 'c', { value: '0.6 GB free of 237 GB', tone: 'bad' });
        setRow(w, 'storage', 'update', { value: '38 GB', tone: 'warn', actions: [act('clean', 'Clean up', 2)] });
      },
      replies: {
        since: { text: 'Since the big update. Two days, maybe.', clue: 'Slow since a large Windows update' },
        scope: { text: 'Everything. Saving is the worst.', clue: 'Saving files is the slowest part' },
        last: { text: 'Yesterday, and again this morning. It did not help.', clue: 'Two restarts did not help' },
        fan: { text: 'No. It is very quiet. It is just thinking.', clue: 'The fan is quiet' },
      },
      on: {
        'app:storage/update/clean': (c) => {
          setRow(c.w, 'storage', 'c', { value: '38.6 GB free of 237 GB', tone: 'ok' });
          setRow(c.w, 'storage', 'update', { value: 'Clean', tone: 'ok', actions: [] });
          fast(c, 'Removed 38 GB of old Windows Update files. The disk is calm again.');
          c.clue('The C: drive had less than 1 GB free');
        },
      },
      then: { restarted: stillSlow },
      fixed: (w) => w.flags.fast === true,
      note: 'Slow since a large Windows update, restarts did not help. C: had 0.6 GB free, disk at 100%. Cleaned up 38 GB of Windows Update leftovers, no user files touched. Speed is back, {first} confirmed.',
      hint: 'The disk is at 100%, not the CPU. How much room is left on C:, and what is safe to remove?',
      debrief: { title: 'No room to breathe', body: 'Windows needs free space for memory and temporary files. Below a few gigabytes everything drags. Old update files are safe to clean. The Downloads folder belongs to the user, so you ask.' },
      par: 8,
    },
    {
      id: 'charger',
      who: LAPTOPS,
      setup(w) {
        setRow(w, 'taskmgr', 'cpu', { value: '100%, running at 0.4 GHz', tone: 'bad' });
        setRow(w, 'power', 'battery', { label: 'Battery', value: '4%, not charging', tone: 'bad' });
      },
      replies: {
        since: { text: 'About an hour. It got slower and slower, like a toy.', clue: 'It got slower over the last hour' },
        scope: { text: 'Everything. Even the mouse.', clue: 'Everything is slow, not one program' },
        last: { text: 'This morning. I am a good citizen.', clue: 'Restarted this morning' },
        fan: { text: 'No. It is very quiet. The screen is a bit dark, too.', clue: 'Fan is quiet and the screen is dim' },
        charger: {
          text: 'In the laptop, yes. The other end is... on the floor. I see. I will be quiet now.',
          clue: 'The charger was not plugged into the wall',
          mood: 6,
          do: (c) => {
            setRow(c.w, 'power', 'battery', { value: '5%, charging', tone: 'ok' });
            fast(c, 'It is charging. The CPU went from 0.4 to 3.1 GHz.');
          },
        },
      },
      then: { restarted: stillSlow },
      fixed: (w) => w.flags.fast === true,
      note: 'Laptop got slower over an hour. CPU was held at 0.4 GHz, battery at 4% and not charging: the charger was not in the wall. Plugged in, full speed again, {first} confirmed.',
      hint: 'The CPU is at 100% but runs at 0.4 GHz. What makes a laptop hold back? Look at Power.',
      debrief: { title: '0.4 GHz', body: 'A laptop that is nearly empty slows itself down on purpose. 100% CPU at a tiny clock speed means no power or too much heat, not too much work. A charger that is too weak does the same.' },
      par: 7,
    },
  ],
};

/* ---------------------------------------------------------------- meeting */

const heard = (c: Ctx, text: string) => {
  c.flag('heard');
  setRow(c.w, 'teams', 'level', { value: 'Moving', tone: 'ok' });
  c.sys(text);
};

export const meeting: Family = {
  id: 'meeting',
  name: 'Nobody can hear me',
  who: LAPTOPS,
  openings: [
    { casual: true, channel: 'chat', subject: 'nobody can hear me', body: 'hi!! i am in a call RIGHT NOW and nobody can hear me. i can hear them. they are saying "you are on mute". i am not on mute. {first}' },
    { channel: 'phone', subject: 'No sound in my meeting', body: "It's {first}. I'm talking to six people and none of them can hear me. I can hear them fine. They are being very patient about it." },
  ],
  triage: [3, 1],
  triageOk: [[2, 1]],
  triageWhy: 'One person, and it is happening right now. Low impact, high urgency: P3.',
  skills: ['m365', 'people'],
  kb: ['teams', 'outlook', 'rollback', 'slow'],
  setup(w) {
    w.apps.teams.rows = [
      { id: 'mic', label: 'Microphone', value: 'USB headset', tone: 'ok' },
      { id: 'level', label: 'Input level', value: 'No signal', tone: 'bad' },
      { id: 'spk', label: 'Speaker', value: 'USB headset', tone: 'ok' },
      { id: 'privacy', label: 'Microphone access for apps', value: 'On', tone: 'ok' },
      { id: 'cam', label: 'Camera', value: 'Laptop camera', tone: 'ok' },
    ];
  },
  questions: [
    {
      id: 'chat',
      say: 'Type in the meeting chat that your audio is back in one minute.',
      text: 'Done. Everybody relaxed. One of them sent a coffee.',
      mood: 9,
      clue: 'The meeting knows it is being fixed',
    },
    { id: 'light', say: 'Is there a light on the headset?' },
    { id: 'change', say: 'Did anything change since your last call?' },
    {
      id: 'button',
      say: 'Press the mute button on the headset once.',
      text: 'It said "mute on". I pressed it again. "Mute off." They still cannot hear me.',
    },
    {
      id: 'bluetooth',
      say: 'Turn off Bluetooth on your phone for a moment.',
      text: 'Off. My watch is upset. Nothing else happened.',
    },
    { id: 'restart', say: 'Can you restart the laptop?', text: 'I am IN the MEETING.', mood: -20, do: (c) => c.miss('restart') },
  ],
  joke: { say: 'Have you tried mime?', replies: ['I have been doing mime for four minutes.', 'They have started guessing. It is a nice guessing game.'], mood: 1 },
  works: ['They can hear me! They heard me say that. And the thing I said before that.', 'Sound! We are back. Thank you, I owe you a biscuit.'],
  broken: ['They are shaking their heads.', 'Still nothing. Somebody is writing on paper now.'],
  vague: { text: 'Teams sound problem, solved.', why: 'Mute, the wrong microphone, a privacy setting or Bluetooth? Say which.' },
  firstHint: 'First buy time: have them say so in the meeting chat. Then, which microphone is Teams listening to, and is anything coming in?',
  interview: {
    q: 'They can hear the meeting, but the meeting cannot hear them. What do you check, in order?',
    hits: [
      'Buy time in the chat first, the meeting is live',
      'Mute: in the app, and the button on the headset itself',
      'Which microphone is selected, and does the input level move',
      'Windows privacy settings: microphone access for apps',
    ],
  },
  days: [
    { title: 'You are on mute', line: 'The four most spoken words of the decade.' },
    { title: 'Can everybody see my screen', line: 'Live calls first. Everything else can wait a minute.' },
  ],
  causes: [
    {
      id: 'wrong-mic',
      setup(w) {
        setRow(w, 'teams', 'mic', {
          value: 'Monitor webcam microphone',
          tone: 'warn',
          actions: [act('headset', 'Use USB headset', 1), act('laptop', 'Use laptop microphone', 1)],
        });
      },
      replies: {
        light: { text: 'A green one. Green is good, no?', clue: 'The headset is not muted' },
        change: { text: 'I got a new monitor. It has a camera that follows me with its eye.', clue: 'New monitor with a built-in webcam' },
      },
      on: {
        'app:teams/mic/headset': (c) => {
          setRow(c.w, 'teams', 'mic', { value: 'USB headset', tone: 'ok', actions: [] });
          heard(c, 'Microphone switched to the USB headset. The level bar is moving.');
        },
        'app:teams/mic/laptop': (c) => {
          setRow(c.w, 'teams', 'mic', { value: 'Laptop microphone', tone: 'ok', actions: [] });
          heard(c, 'Microphone switched to the laptop. The level bar is moving, mostly from the keyboard.');
        },
      },
      fixed: (w) => w.flags.heard === true,
      note: 'No outgoing sound in a live Teams call. Teams was using the microphone of a new monitor webcam. Switched it to the USB headset, the meeting confirmed they can hear {first}.',
      hint: 'Teams is listening to the wrong device. Something with a microphone was plugged in recently.',
      debrief: { title: 'New screen, new microphone', body: 'Every dock, monitor and webcam brings its own microphone, and apps like the newest one. Check the device before you check anything else, and fix it while the meeting goes on.' },
      par: 6,
    },
    {
      id: 'mute',
      setup() {},
      replies: {
        light: { text: 'A red one, on the cable. Is red bad?', clue: 'Red light on the headset: it is muted' },
        change: { text: 'No. I put the headset on in a hurry. The cable got caught on my chair.', clue: 'The headset cable got caught on the chair' },
        button: {
          text: 'It said "mute off". Oh no. Did I do this to myself?',
          mood: 5,
          clue: 'The headset was muted with its own button',
          do: (c) => heard(c, 'The red light is off and the level bar is moving.'),
        },
      },
      fixed: (w) => w.flags.heard === true,
      note: 'No outgoing sound in a live call. Right microphone, no input level, red light on the headset: it was muted with the button on its cable. Unmuted, the meeting can hear {first}.',
      hint: 'Right microphone, but no level at all. Headsets have a mute of their own, and a light for it.',
      debrief: { title: 'Two mutes', body: 'The app has a mute button and so does the headset, and they do not always know about each other. The light on the cable tells you. Ask about the light, not "are you on mute", and nobody has to defend themselves.' },
      par: 5,
    },
    {
      id: 'privacy',
      setup(w) {
        setRow(w, 'teams', 'privacy', { value: 'Off for all apps', tone: 'bad', actions: [act('allow', 'Turn on microphone access', 1)] });
      },
      replies: {
        light: { text: 'A green one. Green is good, no?', clue: 'The headset is not muted' },
        change: { text: 'I went through my privacy settings last night. A podcast told me to.', clue: 'Privacy settings were changed last night' },
      },
      on: {
        'app:teams/privacy/allow': (c) => {
          setRow(c.w, 'teams', 'privacy', { value: 'On', tone: 'ok', actions: [] });
          heard(c, 'Windows lets apps use the microphone again. The level bar is moving.');
        },
      },
      fixed: (w) => w.flags.heard === true,
      note: 'No outgoing sound in a live call. Right microphone, not muted, no input level. Windows privacy setting "Microphone access" was off for all apps since last night. Turned it on, the meeting can hear {first}.',
      hint: 'Right device, not muted, still silent. Is Windows allowing any app to listen at all?',
      debrief: { title: 'Windows said no', body: 'Windows can block the microphone for every app at once, under Privacy and security. The app then looks perfectly normal and hears nothing. Good to know after updates and after podcasts.' },
      par: 7,
    },
    {
      id: 'bluetooth',
      setup(w) {
        setRow(w, 'teams', 'mic', {
          value: 'Wireless earbuds (connected to another device)',
          tone: 'warn',
          actions: [act('laptop', 'Use laptop microphone', 1)],
        });
      },
      replies: {
        light: { text: 'I am using my earbuds. They blink blue.', clue: 'The user is on wireless earbuds, not on the headset' },
        change: { text: 'I took a call on my phone just before this. On the same earbuds.', clue: 'The earbuds were in a phone call just before' },
        bluetooth: {
          text: 'Off. Oh! A little "ding". Now they can hear me breathing.',
          mood: 5,
          clue: 'The earbuds were still connected to the phone',
          do: (c) => {
            setRow(c.w, 'teams', 'mic', { value: 'Wireless earbuds', tone: 'ok', actions: [] });
            heard(c, 'The earbuds let go of the phone and connected to the laptop.');
          },
        },
      },
      on: {
        'app:teams/mic/laptop': (c) => {
          setRow(c.w, 'teams', 'mic', { value: 'Laptop microphone', tone: 'ok', actions: [] });
          heard(c, 'Microphone switched to the laptop. The level bar is moving.');
        },
      },
      fixed: (w) => w.flags.heard === true,
      note: 'No outgoing sound in a live call. {first} uses wireless earbuds that were still connected to a phone after another call. Freed them from the phone, microphone works, the meeting confirmed.',
      hint: 'The microphone is busy with somebody else. What was it connected to before this call?',
      debrief: { title: 'Loyal to the phone', body: 'Wireless earbuds can hold on to the last device they talked to. Turn off Bluetooth there for a second, or switch to the laptop microphone and sort it out after the meeting.' },
      par: 6,
    },
  ],
};

/* ------------------------------------------------------------------ bench */

const cables = (w: World) => (w.bench as PcBench).cables;

/** Moves that make no sense go back to where they were, and cost a wrong turn. */
const putBack = (c: Ctx, cable: string, text: string) => {
  cables(c.w)[cable] = String(c.w.flags[`was-${cable}`]);
  c.sys(text);
  c.miss(cable);
};

const onBench = (start: Record<string, string>) => (w: World) => {
  w.dev.model = 'Tower PC with a graphics card';
  w.dev.reach = 'none';
  w.dev.reachNote = 'The PC is on your counter, not on the network.';
  w.bench = { kind: 'pc', cables: { ...start } };
  for (const [id, port] of Object.entries(start)) w.flags[`was-${id}`] = port;
};

export const bench: Family = {
  id: 'bench',
  name: 'Black screen',
  who: ['theo', 'cora', 'ramon', 'dennis', 'fe', 'dong'] satisfies PersonId[],
  openings: [
    { channel: 'walkup', subject: 'Black screen', body: 'Hello. I carried it down here because the screen stays black. I pressed the button. I pressed it for a long time. Then I pressed it kindly.' },
    { channel: 'walkup', subject: 'PC shows nothing', body: "Hi, it's {first}. My screen is black and I don't know what else to tell you, so I brought you everything. Even the plant. The plant is fine." },
  ],
  triage: [3, 1],
  triageWhy: 'One person who cannot work at all. Low impact, high urgency: P3.',
  skills: ['hardware'],
  kb: ['nosignal', 'rollback', 'slow', 'ipconfig'],
  questions: [
    { id: 'lights', say: 'Do the lights and fans come on?' },
    { id: 'screen', say: 'What does the monitor say, if anything?' },
    { id: 'before', say: 'What happened before it went black?' },
  ],
  joke: { say: 'Did you try turning it off and on again?', replies: ['I tried on. On is the problem.', 'Yes. Off works perfectly.'], mood: 2 },
  on: {
    'bench:monitor': (c) => {
      if (c.arg.startsWith('gpu-dp')) {
        c.w.flags['was-monitor'] = c.arg;
        c.sys('Click. That is a good sound.');
      } else if (c.arg.endsWith('hdmi')) putBack(c, 'monitor', 'DisplayPort plug, HDMI hole. It does not go in, and it should not.');
      else if (c.arg === 'mb-dp') putBack(c, 'monitor', 'It fits, and the screen stays black. That row is switched off when there is a graphics card.');
      else putBack(c, 'monitor', 'That is not a video port.');
    },
    'bench:power': (c) => {
      if (c.arg === 'psu') {
        c.w.flags['was-power'] = 'psu';
        c.sys('Click. The fans start to turn.');
      } else putBack(c, 'power', 'That is not where the power goes. Nothing broke. This time.');
    },
    'bench:net': (c) => putBack(c, 'net', 'The network cable was fine where it was. You put it back.'),
  },
  works: ['Picture! Colours! My wallpaper! I missed that dog.', 'It lives. I will carry it back up now. Slowly.'],
  broken: ['Black. Very elegant, but no.', 'Nothing.'],
  vague: { text: 'PC had no picture. Works now.', why: 'Which cable, which port? They are moving forty more desks this month.' },
  firstHint: 'It is on your counter, so look at the back of it. Do the fans turn? Then it has power, and you follow the picture.',
  interview: {
    q: 'A PC will not show a picture. How do you tell power, video and monitor problems apart?',
    hits: [
      'Lights and fans: no sign of life points to power',
      'Fans but "No signal": the cable or the wrong video port',
      'Reseat both ends, use the ports on the graphics card',
      'Swap one thing at a time with a part you know is good',
    ],
  },
  days: [
    { title: 'Bring it downstairs', line: 'Some problems can be carried. So can the PC.' },
    { title: 'Desk moves', line: 'Facilities moved forty desks. Guess what they unplugged.' },
  ],
  causes: [
    {
      id: 'port',
      setup: onBench({ power: 'psu', net: 'lan', monitor: 'mb-dp' }),
      replies: {
        lights: { text: 'Yes. It hums. It sounds almost happy.', clue: 'The PC itself starts' },
        screen: { text: '"No signal". Then it goes to sleep. I envy it.', clue: 'The monitor has power but gets no signal' },
        before: { text: 'They moved my desk on Friday. I plugged everything back in where it fit.', clue: 'Everything was unplugged and plugged in again' },
      },
      fixed: (w) => cables(w).monitor!.startsWith('gpu-dp') && cables(w).power === 'psu',
      note: '"No signal" after a desk move. PC started normally. The DisplayPort cable was in the motherboard instead of the graphics card. Moved it, picture is back, {first} confirmed.',
      hint: 'There are two rows of video ports. The one low down, on the graphics card, is the one that works.',
      debrief: { title: 'Two rows of holes', body: 'With a graphics card in the PC, the video ports on the motherboard are usually off. The cable fits, the screen stays black. Always use the row further down.' },
      par: 7,
    },
    {
      id: 'power',
      setup: onBench({ power: 'out', net: 'lan', monitor: 'gpu-dp1' }),
      replies: {
        lights: { text: 'Nothing. Not a light, not a sound. It is very peaceful.', clue: 'No lights, no fans: the PC gets no power' },
        screen: { text: '"No signal". Then it goes to sleep. I envy it.', clue: 'The monitor has power but gets no signal' },
        before: { text: 'I moved it ten centimetres to the left. For the plant.', clue: 'The PC was moved a little' },
      },
      fixed: (w) => cables(w).power === 'psu' && cables(w).monitor!.startsWith('gpu-dp'),
      note: 'PC had no lights and no fans. The power cable had come out of the power supply when the PC was moved. Pushed it back in until it was firm, PC starts, picture is back, {first} confirmed.',
      hint: 'No lights and no fans. Forget the screen, find the power cable first.',
      debrief: { title: 'Power first', body: 'No lights and no fans means no power, so the monitor is not your problem yet. The cable at the back slides out by a few millimetres and still looks plugged in. Push it until it stops.' },
      par: 6,
    },
    {
      id: 'loose',
      setup: onBench({ power: 'psu', net: 'lan', monitor: 'out' }),
      replies: {
        lights: { text: 'Yes. It hums. It sounds almost happy.', clue: 'The PC itself starts' },
        screen: { text: '"Check signal cable". It is quite bossy for a monitor.', clue: 'The monitor says: check signal cable' },
        before: { text: 'I vacuumed behind the desk. I am very thorough.', clue: 'Somebody vacuumed behind the desk' },
      },
      fixed: (w) => cables(w).monitor!.startsWith('gpu-dp') && cables(w).power === 'psu',
      note: 'Monitor said "Check signal cable", PC was running. The DisplayPort cable had been pulled out while vacuuming. Plugged it into the graphics card, picture is back, {first} confirmed.',
      hint: 'The PC runs and the monitor asks for a cable. One of them is lying there with nothing to do.',
      debrief: { title: 'Believe the monitor', body: '"No signal" means connected but silent. "Check signal cable" means there is nothing there at all. The exact words save you half the search.' },
      par: 6,
    },
  ],
};
