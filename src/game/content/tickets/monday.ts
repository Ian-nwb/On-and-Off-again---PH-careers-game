import type { Ctx, TicketDef } from '../../engine/def';
import { account, act, rowOf, setRow, setStatus } from '../../engine/world';

export const slowPc: TicketDef = {
  id: 'slow-pc',
  who: 'cora',
  channel: 'phone',
  subject: 'Computer is very slow',
  body: 'Hi, is this IT? My computer is slow. Not normal slow. I clicked Excel, went to make coffee, and the coffee won.',
  kind: 'incident',
  triage: [3, 2],
  triageWhy: 'One person, still working but slowed down. Low impact, medium urgency: P4.',
  skills: ['windows'],
  kb: ['slow', 'disk', 'rollback', 'outlook'],
  setup(w) {
    w.flags.unsaved = true;
    w.dev.uptime = '47:06:12:33';
    w.dev.bootedAt = '47 days ago, 08:01';
    w.dev.procs = [
      { name: 'msedge.exe', cpu: 21, mem: '6,204 MB' },
      { name: 'EXCEL.EXE', cpu: 9, mem: '2,870 MB' },
      { name: 'OUTLOOK.EXE', cpu: 4, mem: '1,911 MB' },
      { name: 'ms-teams.exe', cpu: 6, mem: '1,530 MB' },
    ];
    setRow(w, 'taskmgr', 'cpu', { value: '42%', tone: 'warn' });
    setRow(w, 'taskmgr', 'mem', { value: '15.4 of 16 GB (96%)', tone: 'bad' });
    setRow(w, 'taskmgr', 'uptime', { value: '47:06:12:33', tone: 'mute' });
    setRow(w, 'taskmgr', 'msedge.exe', { label: 'msedge.exe (94 tabs)', value: '21% CPU, 6,204 MB' });
    setRow(w, 'taskmgr', 'EXCEL.EXE', { value: '9% CPU, 2,870 MB' });
    setRow(w, 'taskmgr', 'OUTLOOK.EXE', { value: '4% CPU, 1,911 MB' });
  },
  asks: [
    {
      id: 'since',
      say: 'When did it start?',
      reply: "It's been creeping up for weeks. Today it sat down and refused.",
      clue: 'Slower for weeks, worst today',
    },
    {
      id: 'last',
      say: 'When did you last restart it?',
      reply: 'I turn it off every single night. I press the button on the screen and it goes dark.',
      clue: 'Turns off the monitor every night, not the PC',
    },
    {
      id: 'scope',
      say: 'Is it only Excel, or everything?',
      reply: 'Everything. Even the little arrow looks tired.',
      clue: 'Everything is slow, not one app',
    },
    {
      id: 'save',
      say: 'Can you save your work and close your files for me?',
      reply: 'Saving. Saving. Still saving. Okay. Saved.',
      mood: 3,
      clue: 'Her work is saved',
      do: (c) => c.flag('unsaved', false),
    },
    {
      id: 'joke',
      say: 'Have you tried working slower?',
      reply: 'Is your manager there?',
      mood: -14,
    },
  ],
  on: {
    'cmd:systeminfo': (c) => c.clue('Last start was 47 days ago'),
  },
  then: {
    restarted(c) {
      c.flag('restarted');
      setRow(c.w, 'taskmgr', 'cpu', { value: '8%', tone: 'ok' });
      setRow(c.w, 'taskmgr', 'mem', { value: '5.1 of 16 GB (32%)', tone: 'ok' });
      c.sys(`${c.w.dev.host} is back. Sign-in took eleven seconds.`);
    },
  },
  fixed: (w) => w.flags.restarted === true,
  works: 'Oh. It opened before I finished clicking. What did you do?',
  broken: "It's thinking. I can hear it thinking.",
  finish: ['resolve'],
  bounce: 'Systems sent it back: "Up time 47 days. Did anyone restart it?"',
  notes: [
    {
      text: 'All apps slow for weeks. Up time was 47 days: user turns off the monitor, not the PC. Work saved, PC restarted, speed back to normal, user confirmed. Suggested a weekly restart.',
      q: 'good',
      why: 'Symptom, cause, fix, confirmed. Anyone can pick this up from here.',
    },
    {
      text: 'Slow PC. Restarted. OK now.',
      q: 'meh',
      why: 'True, but it leaves out the cause. If she calls again, the next tech starts from zero.',
    },
    {
      text: 'User does not know how to turn off a computer.',
      q: 'bad',
      why: 'Users, managers and auditors all read tickets. Write facts, not opinions.',
    },
  ],
  hints: [
    'Ask when it last restarted. Then check what the PC says: connect to it and open Task Manager.',
    'Up time says 47 days. Have her save her work first, then restart it from Power.',
  ],
  debrief: {
    title: 'Up time tells the truth',
    body: 'People say they turned it off. Task Manager says how long it has really been running. On Windows 11 even Shut down can carry part of the old session over (Fast Startup), so Restart is the one that gives a clean start.',
  },
  interview: {
    q: 'A user says their computer is slow. What do you do?',
    hits: [
      'Ask what is slow, since when, and what changed',
      'Check up time, memory, CPU and free disk space before touching anything',
      'Get their work saved, then restart if it has been up for weeks',
      'Confirm with the user and write down the cause',
    ],
  },
  par: 9,
};

export const lockedOut: TicketDef = {
  id: 'locked-out',
  who: 'fe',
  channel: 'phone',
  subject: 'It says I am locked',
  body: 'Good morning, dear. The computer says I am locked out. I typed my password correctly at least six times. There are visitors at my desk and I cannot sign them in.',
  kind: 'incident',
  triage: [3, 1],
  triageWhy: 'One person who cannot work at all. Low impact, high urgency: P3.',
  skills: ['accounts'],
  kb: ['unlock', 'verify', 'lockouts', 'clock'],
  setup(w) {
    const a = account(w, 'fe');
    a.locked = true;
    a.badPwd = 5;
    a.pwdSet = 'Friday, 17:52';
    a.lockouts = [{ time: 'Today, 08:06', caller: w.dev.host }];
    a.signins = [
      { time: 'Today, 08:06', place: 'Office network', app: 'Windows sign-in', ok: false, note: 'Wrong password, 5 times' },
      { time: 'Friday, 17:52', place: 'Office network', app: 'Password changed by user', ok: true },
    ];
    w.dev.reach = 'none';
    w.dev.reachNote = 'Nobody is signed in on that PC.';
  },
  asks: [
    {
      id: 'message',
      say: 'Can you read me the exact message on the screen?',
      reply: '"The referenced account is currently locked out and may not be logged on to." Very rude, I think.',
      clue: 'Message says locked out, not wrong password',
    },
    {
      id: 'change',
      say: 'Did anything change recently, like your password?',
      reply: 'It made me choose a new one on Friday, just as I was leaving. I was in a hurry, but I wrote it on my heart.',
      clue: 'New password since Friday',
    },
    {
      id: 'caps',
      say: 'Is there a light on for Caps Lock?',
      reply: 'There is a little light. Has there always been a little light? I pressed it. It is off now.',
      clue: 'Caps Lock was on',
      mood: 3,
    },
    {
      id: 'joke',
      say: 'Did you forget your password?',
      reply: 'Young person, I still know the phone numbers of people who no longer have phones.',
      mood: -7,
    },
  ],
  on: {
    'dir:reset': (c) => {
      c.say("Another new one? I only just learned Friday's.", -8);
      c.miss('reset');
    },
  },
  fixed: (w) => !account(w, 'fe').locked,
  works: 'I am in. Good. There is a gentleman here with a parcel the size of a cow.',
  broken: 'It still says locked. In the same tone.',
  finish: ['resolve'],
  bounce: 'Systems sent it back: "Unlocking an account is a desk job. You have the button."',
  notes: [
    {
      text: 'Account locked after 5 wrong attempts with Caps Lock on. Caller verified. Unlocked the account, no password reset needed. User signed in while on the phone.',
      q: 'good',
      why: 'It says who was verified, what was changed and what was not.',
    },
    {
      text: 'Unlocked. Her password is Sampaguita#95 in case she forgets it again.',
      q: 'bad',
      why: 'Never write a password in a ticket. Everyone with ticket access now has her account.',
    },
    {
      text: 'Account unlocked.',
      q: 'meh',
      why: 'Why was it locked, and did you check who was calling? The note should say.',
    },
  ],
  hints: [
    'Locked and forgotten are different problems. Look her up in the Directory, but check that it is really her first.',
    'Call her back on the number on file, then use Unlock account. She knows her password, so leave it alone.',
  ],
  debrief: {
    title: 'Locked is not forgotten',
    body: 'Unlock and reset are two different buttons. If the user knows the password, unlock it and look for the reason. A reset she did not need means a new password on every device, and probably another call tomorrow. A reset on its own does not always unlock the account either.',
  },
  interview: {
    q: 'What is the difference between a locked, a disabled and an expired account?',
    hits: [
      'Locked: too many wrong passwords. Unlock it and find out why',
      'Disabled: switched off by an admin, for example after someone leaves. Do not enable it without approval',
      'Expired password or account: a date has passed. Reset it or extend it, following policy',
      'Verify the caller before you change any of them',
    ],
  },
  par: 10,
};

const spoolerBack = (c: Ctx) => {
  if (c.w.flags.cancelled) {
    if (c.w.flags.flowing) return c.sys('Print Spooler restarted.');
    c.flag('flowing');
    const jobs = c.w.apps.printers;
    jobs.rows = jobs.rows.filter((r) => !r.id.startsWith('job'));
    setRow(c.w, 'printers', 'queue', { value: 'Printing, 2 jobs left', tone: 'ok' });
    setStatus(c.w, 'print', { tone: 'ok', text: 'Queue moving again' });
    c.sys('Print Spooler restarted. The stuck job is gone and the others are printing.');
  } else {
    c.sys('Print Spooler restarted. The handbook went straight back to the front and got stuck again.');
    c.clue('A restart alone brings the stuck job back');
  }
};

export const gerald: TicketDef = {
  id: 'gerald',
  who: 'ramon',
  channel: 'portal',
  subject: 'Printer broken AGAIN (Gerald)',
  body: 'Nothing prints on the third floor. Everyone sends jobs and they just sit there. Payslips have to be handed out at 15:00. This is the third time this month. Ramon, Payroll.',
  kind: 'incident',
  triage: [2, 1],
  triageWhy: 'A whole floor is stuck and payslips are due today. Medium impact, high urgency: P2.',
  mood: 60,
  skills: ['hardware', 'windows'],
  kb: ['printing', 'ipconfig', 'slow', 'major'],
  setup(w) {
    Object.assign(w.dev, {
      host: 'PRINT01',
      model: 'Windows Server, print server',
      user: 'mostly\\l1.helpdesk',
      uptime: '18:22:40:09',
      bootedAt: '18 days ago',
    });
    setStatus(w, 'print', { tone: 'warn', text: 'Queue HH-PRN-03: 13 jobs, oldest 2 h 10 min' });
    w.apps.printers.rows = [
      { id: 'default', label: 'HH-PRN-03 "Gerald"', value: 'Online, ready', tone: 'ok' },
      { id: 'queue', label: 'Print queue', value: '13 jobs, nothing moving', tone: 'bad' },
      {
        id: 'job1',
        label: 'Employee_Handbook_FINAL_v7.pdf',
        value: 'Ramon, 412 pages. Error, printing',
        tone: 'bad',
        actions: [act('cancel', 'Cancel job', 1)],
      },
      { id: 'job2', label: 'Payslips_December', value: 'Ramon, 48 pages. Waiting', tone: 'mute', actions: [act('cancel', 'Cancel job', 1, true)] },
      { id: 'job3', label: 'Invoice batch 1224', value: 'Cora, 22 pages. Waiting', tone: 'mute' },
      { id: 'job4', label: '10 more jobs', value: 'Waiting', tone: 'mute' },
    ];
    rowOf(w, 'power', 'restart').label = 'Restart PRINT01';
    rowOf(w, 'power', 'restart').value = 'Every floor prints through this server';
    rowOf(w, 'power', 'restart').actions![0]!.danger = true;
  },
  asks: [
    {
      id: 'scope',
      say: 'Is it only you, or the whole floor?',
      reply: 'The whole floor. Cora is standing next to it right now. Menacingly.',
      clue: 'Nobody on 3F can print',
    },
    {
      id: 'panel',
      say: "What does the printer's own screen say?",
      reply: '"Ready." It is lying.',
      clue: 'The printer thinks it is fine, so look at the queue',
    },
    {
      id: 'last',
      say: 'What was the last thing that printed?',
      reply: 'Around eleven. Then I sent the new handbook. It is only 412 pages.',
      clue: 'It stopped after a 412-page job',
    },
    {
      id: 'other',
      say: 'Can the payslips go to the 4F printer while I look?',
      reply: "Marketing's printer only has pink paper. As a backup, fine.",
      mood: 6,
      clue: 'Backup plan: 4F printer, pink paper',
    },
    {
      id: 'joke',
      say: 'Have you tried hitting it?',
      reply: 'Twice.',
      mood: 1,
    },
  ],
  on: {
    'app:printers/job1/cancel': (c) => {
      c.flag('cancelled');
      setRow(c.w, 'printers', 'job1', { value: 'Deleting...', tone: 'warn', actions: [] });
      c.sys('The job says "Deleting". It keeps saying "Deleting".');
      c.clue('The stuck job will not go away while the spooler holds it');
    },
    'app:printers/job2/cancel': (c) => {
      c.w.apps.printers.rows = c.w.apps.printers.rows.filter((r) => r.id !== 'job2');
      c.say('You cancelled the payslips. The PAYSLIPS.', -16);
      c.miss('payslips');
    },
    'app:services/spooler/restart': spoolerBack,
    'cmd:net start spooler': spoolerBack,
    'app:power/restart/go': (c) => {
      c.harm('You restarted a server that the whole building prints through, in working hours.');
      c.restart();
    },
    'cmd:ping 10.20.3.50': (c) => c.clue('Gerald answers ping, so the network is fine'),
    'cmd:ping gerald': (c) => c.clue('Gerald answers ping, so the network is fine'),
  },
  then: { restarted: spoolerBack },
  fixed: (w) => w.flags.flowing === true,
  works: "Gerald lives. The payslips are coming out. He's making the noise, but he's doing it.",
  broken: 'Nothing. He just sits there and says Ready.',
  finish: ['resolve'],
  bounce: 'Systems sent it back: "Queue is stuck behind one job. Clear it and restart the spooler."',
  notes: [
    {
      text: '3F printer HH-PRN-03 not printing for the whole floor. Printer online. A 412-page job was stuck in error at the front of the queue. Cancelled it, restarted Print Spooler on PRINT01, remaining jobs printed. Ramon confirmed.',
      q: 'good',
      why: 'The next time Gerald does this, a search for "stuck job" will find it.',
    },
    {
      text: 'Did some printer stuff on the server. Works now.',
      q: 'bad',
      why: 'What stuff? Changes on a shared server need to be written down exactly.',
    },
    {
      text: 'Replaced the toner in Gerald, printing OK.',
      q: 'bad',
      why: 'That never happened. A wrong note is worse than no note.',
    },
  ],
  hints: [
    'The printer says it is ready, so follow the job backwards. Connect to PRINT01 and open Printers.',
    'Cancel the 412-page job, then restart Print Spooler in Services. The order matters.',
  ],
  debrief: {
    title: 'Follow the job',
    body: 'PC, spooler, print server, printer. One broken job at the front holds up everyone behind it. When a job hangs on "Deleting", restarting the Print Spooler service lets go of it. By hand: stop the service, empty C:\\Windows\\System32\\spool\\PRINTERS, start the service.',
  },
  interview: {
    q: 'A whole floor cannot print. Where do you start?',
    hits: [
      'Scope first: one user, one printer or every printer',
      'Check the printer itself: power, network, error on the panel',
      'Check the queue on the print server for a stuck job',
      'Restart the spooler, offer another printer as a workaround, confirm with the floor',
    ],
  },
  par: 12,
};

export const noSignal: TicketDef = {
  id: 'no-signal',
  who: 'jaz',
  channel: 'walkup',
  subject: 'Monitor dead after desk move',
  body: 'Hi! Facilities moved my desk and now my monitor just says "No signal". I brought everything down with me. I took the stairs. I plugged it all back in up there. Probably.',
  kind: 'incident',
  triage: [3, 1],
  triageWhy: 'One person with no screen at all. Low impact, high urgency: P3.',
  skills: ['hardware'],
  kb: ['nosignal', 'rollback', 'slow', 'ipconfig'],
  setup(w) {
    w.dev.host = 'HH-DT-0256';
    w.dev.model = 'Tower PC with a graphics card';
    w.dev.reach = 'none';
    w.dev.reachNote = 'The PC is on your counter, not on the network.';
    w.bench = { kind: 'pc', cables: { power: 'psu', net: 'lan', monitor: 'mb-dp' } };
  },
  asks: [
    {
      id: 'screen',
      say: 'What exactly is on the screen?',
      reply: '"DisplayPort: No signal", and then it goes to sleep. Relatable.',
      clue: 'The monitor has power and is listening on DisplayPort',
    },
    {
      id: 'power',
      say: 'Do the lights and fans come on?',
      reply: "Yes. It sounds like it's trying its best.",
      clue: 'The PC itself starts',
    },
    {
      id: 'which',
      say: 'Where did you plug in the screen cable?',
      reply: 'In the hole it fits. There were two rows of holes. I chose with my heart.',
      clue: 'There are two sets of video ports',
    },
    {
      id: 'joke',
      say: "Are you sure it's plugged in?",
      reply: 'I carried it down four flights of stairs. Yes. It is plugged in.',
      mood: -8,
    },
  ],
  on: {
    'bench:monitor': (c) => {
      const cables = (c.w.bench as { cables: Record<string, string> }).cables;
      if (c.arg.startsWith('gpu-dp')) return c.sys('Click. That is a good sound.');
      cables.monitor = 'mb-dp';
      if (c.arg.endsWith('hdmi')) {
        c.sys('DisplayPort plug, HDMI hole. It does not go in, and it should not.');
        c.miss('hdmi');
      } else {
        c.sys('That is not a video port.');
        c.miss('port');
      }
    },
    'bench:power': (c) => {
      (c.w.bench as { cables: Record<string, string> }).cables.power = 'psu';
      c.sys('Power was fine where it was. You put it back.');
      c.miss('power');
    },
    'bench:net': (c) => {
      (c.w.bench as { cables: Record<string, string> }).cables.net = 'lan';
      c.sys('The network cable was fine where it was. You put it back.');
      c.miss('net');
    },
  },
  fixed: (w) => w.bench?.kind === 'pc' && w.bench.cables.monitor!.startsWith('gpu-dp'),
  works: "It's alive! It's very bright. I'd forgotten about bright.",
  broken: 'Still "No signal". Same, honestly.',
  finish: ['resolve'],
  bounce: 'Systems sent it back: "Which port is the cable in?"',
  notes: [
    {
      text: '"No signal" after a desk move. PC had power and started. The DisplayPort cable was in the motherboard instead of the graphics card. Moved it, picture is back, user confirmed.',
      q: 'good',
      why: 'Short, exact, and it will help with the other forty desks they are moving.',
    },
    {
      text: 'Monitor broken, replaced.',
      q: 'bad',
      why: 'Nothing was replaced. Someone will now look for a missing monitor in the asset list.',
    },
    {
      text: 'Jaz plugged it in wrong.',
      q: 'bad',
      why: 'Blame is not a fix. Say which cable was in which port.',
    },
  ],
  hints: [
    'It is on your counter, so have a look at the back of it. Open the Bench.',
    'There are two DisplayPort sockets. The one low down, on the graphics card, is the one that works.',
  ],
  debrief: {
    title: 'Two rows of holes',
    body: 'When a tower has a graphics card, the video ports on the motherboard are usually off. Asking "is it plugged in?" gets you a yes. Asking someone to unplug it and plug it back in gets you an answer, and nobody feels stupid.',
  },
  interview: {
    q: 'A monitor says "No signal". Walk me through it.',
    hits: [
      'Does the monitor have power, and is it on the right input',
      'Does the PC start: lights, fans, beeps',
      'Reseat the cable at both ends and check it is in the graphics card',
      'Swap one thing at a time: cable, port, monitor',
    ],
  },
  par: 7,
};
