import { chat, note, table, term } from '../../school/types';
import type { AlertJob, CallJob, HuntJob, InboxJob, LogRow, LogsJob, StoryJob, WriteJob } from '../../work/types';

/* ------------------------------------------------------------ Monday */

const hello: AlertJob = {
  kind: 'alert',
  id: 'sec-hello',
  title: 'Ana is suddenly in Singapore',
  who: 'dax',
  brief: 'Your first one. Do not be frightened of the red box, it is always red. Somebody at Tabo and Timba has logged in from abroad. Look at everything, then decide. There is no prize for being fast.',
  minutes: 7,
  learn: 'sec-triage',
  source: 'Microsoft 365, login from a new country',
  rows: [
    ['user', 'ana.lim@timba.example'],
    ['time', '09:12 Manila'],
    ['from', 'Singapore, 198.51.100.23'],
    ['device', 'TIMBA-LT-07, known since 2024'],
    ['second factor', 'confirmed in the app'],
  ],
  clues: [
    { name: 'What does she usually do?', show: note('Portrait: Ana Lim', { Works: 'Mon to Fri, 8 to 18', 'Usually from': 'Manila', Job: 'Sales, goes to fairs', Device: 'always TIMBA-LT-07' }) },
    { name: 'Calendar of the company', key: true, show: note('Tabo and Timba, this week', { 'Tue to Fri': 'Household Fair Singapore: Ana, Berto', Thu: 'Sir Ernesto at the dentist' }) },
    { name: 'What did the account do afterwards?', key: true, show: table(['Time', 'What'], ['09:13', 'opened the inbox'], ['09:20', 'opened "price-list-2026.xlsx"'], ['09:41', 'mail to Berto: "Booth 14, bring the blue basins"']) },
  ],
  verdict: 'benign',
  acts: [
    ['Close it, and write down why: fair in Singapore, own laptop, second factor', true, 'Who, why, how you know it. In three weeks somebody will ask.'],
    ['Lock her account', false, 'She is standing at booth 14 and cannot open the price list any more.'],
    ['Call the police in Singapore', false, 'And tell them what? That she is selling basins?'],
    ['Note the trip until Friday, so that the next logins do not shout again', true, 'Berto is there as well. In ten minutes it would be his turn.'],
  ],
  why: 'Her own laptop, her second factor, and a fair in the calendar. It happened, and it was allowed.',
  after: 'Good. You have looked into the calendar. Do you know how many people lock the account first? Me, for example. On my first day. It was the boss.',
};

const sortAlerts: InboxJob = {
  kind: 'inbox',
  id: 'sec-sort',
  title: 'What is left of the night',
  who: 'dax',
  brief: 'Eight small ones from the night. For each of them you have one line, more is not needed. Real attack, harmless, or false alarm? If you are not sure, look at what is strange for exactly this person.',
  minutes: 8,
  learn: 'sec-triage',
  rules: ['Real attack: somebody is doing something bad', 'Real, but harmless: it happened, and it was allowed', 'False alarm: the rule was wrong, nothing happened'],
  acts: ['Real attack', 'Real, but harmless', 'False alarm'],
  mails: [
    { from: 'Suki', subject: 'File name contains "virus"', body: 'influenza-virus-poster-staff-room.pdf, opened by the manager in Iloilo.', act: 'False alarm', why: 'It is about washing hands. The rule only reads the name.' },
    { from: 'Klinika', subject: 'Many failed logins', body: '312 failed logins for 34 users within 10 minutes, all from one address in another country. Then one success: archive.', act: 'Real attack', why: 'One address, all users, and one that worked. The account "archive" is open now.' },
    { from: 'Baon', subject: 'New administrator', body: '"nico-adm" was created at 22:10 by "nico". In the ticket system: change 2291, approved by Carla.', act: 'Real, but harmless', why: 'A new administrator, but announced and approved.' },
    { from: 'Our third floor', subject: '400 logins at night', body: '21:00 to 21:15, 400 logins, all from the building, own devices.', act: 'Real, but harmless', why: 'It is the call center. In Ohio it is morning now.' },
    { from: 'Our second floor', subject: 'New mail rule', body: 'Rule of pia@halohalo.example: everything with "invoice" or "payment" goes into the folder RSS. Created at 03:22 from a new device.', act: 'Real attack', why: 'A rule that hides invoices, at night, from a strange device. Somebody is sitting in her mailbox.' },
    { from: 'Tabo and Timba', subject: 'Port scan', body: '10.31.4.9 knocks on all doors of the network. Name of the device: SCANNER-BANTAY. Every Monday at 6.', act: 'Real, but harmless', why: 'That is us. Every Monday we test the locks.' },
    { from: 'Suki', subject: 'Program encrypts files', body: 'SUKI-SRV-2: 4,100 files renamed to .locked within 3 minutes.', act: 'Real attack', why: 'Stop reading, get Dax.' },
    { from: 'Baon', subject: 'Password in plain text', body: 'The word "password" was found in a mail: "Please change your password every now and then. Your IT."', act: 'False alarm', why: 'There is no password in it, only the word.' },
  ],
  after: 'Three real ones in one night. Mika is already on Suki. And I like that you did not fall for the hand washing.',
};

const travel: AlertJob = {
  kind: 'alert',
  id: 'sec-travel',
  title: 'Two places in six minutes',
  who: 'dax',
  brief: 'Now one without a fair. Tess from the clinic, two logins, 9,000 kilometers in between. Look at what the account did afterwards. That usually tells you more than the map.',
  minutes: 9,
  level: 2,
  learn: 'sec-sign',
  source: 'Microsoft 365, impossible travel',
  rows: [
    ['user', 'tess@klinikamabuti.example'],
    ['login 1', '09:15 Manila, PC-REC-1'],
    ['login 2', '09:21 Bucharest, 203.0.113.66'],
    ['device 2', 'unknown, Linux, Firefox'],
    ['second factor', 'not set up'],
  ],
  clues: [
    { name: 'What does the clinic know about her?', show: note('Portrait: Tess', { Works: 'Reception, Mon to Sat, 7 to 16', From: 'always PC-REC-1', Travels: 'never. "To my mother in Lipa"' }) },
    { name: 'What did login 2 do?', key: true, show: table(['Time', 'What'], ['09:22', 'search in the mailbox: "invoice", "payment"'], ['09:24', 'new rule: "invoice" goes to RSS'], ['09:26', 'forwarding to jan.k@mailbox.example']) },
    { name: 'What did Tess do shortly before?', key: true, show: table(['Time', 'What'], ['09:12', 'mail: "Your mailbox is full"'], ['09:20', 'opened: m365-mailbox[.]example'], ['09:21', 'login from Bucharest']) },
    { name: 'Company VPN?', show: note('Klinika Mabuti', { VPN: 'does not exist', 'Branches abroad': 'none' }) },
  ],
  verdict: 'true',
  severity: 'high',
  acts: [
    ['End all sessions of Tess and give her a new password, by phone', true, 'Only a new password is not enough. Whoever is already in stays in.'],
    ['Delete the mail rule and the forwarding', true, 'Otherwise he keeps reading, also without a password.'],
    ['Block the fake page, and look who else got the mail', true, 'Tess is hardly the only one.'],
    ['Write a mail to Tess: "Your account was hacked"', false, 'He is reading along. He will be pleased about the warning.'],
    ['Wait and see what he does next', false, 'He is looking for invoices. He will find some.'],
  ],
  why: 'Fake page at 9:20, strange login at 9:21, and then a rule that hides invoices. Somebody is sitting in her mailbox.',
  after: 'Seven minutes from the first click to the end of the party. He has not read a single invoice. That was really good.',
};

const noteJob: WriteJob = {
  kind: 'write',
  id: 'sec-note',
  title: 'So that others can sleep',
  who: 'mika',
  brief: 'My shift begins in ten minutes, and I will take over the case of Tess. Write it down for me. Last week I got a ticket that only said "weird". Weird! I am weird. That is not a description.',
  minutes: 5,
  learn: 'sec-esc',
  medium: 'note',
  to: 'Mika, level 2',
  slots: [
    {
      ask: 'First sentence',
      options: [
        ['Mailbox of tess@klinikamabuti.example was taken over at 09:21 Manila, from 203.0.113.66 (Bucharest). Thrown out at 09:28.', 1, 'What, who, since when, from where, and: it is over.'],
        ['There was something with Tess.', 0.1, 'There is always something with Tess.'],
        ['Impossible travel alert, see link.', 0.3, 'She wants to know what it was. Not what the machine said.'],
      ],
    },
    {
      ask: 'How did he get in?',
      options: [
        ['Through a fake login page, link from the mail "Your mailbox is full" (09:12). Opened by Tess at 09:20. No second factor.', 1, 'The door, with a time. And why it was not locked.'],
        ['Probably phishing or something.', 0.3, 'You know it more exactly.'],
        ['Tess clicked on everything again.', 0, 'That helps nobody. And it is not even true.'],
      ],
    },
    {
      ask: 'What have you done?',
      options: [
        ['Sessions ended, new password by phone, rule and forwarding deleted, page blocked for all customers.', 1, 'She knows what she no longer has to do.'],
        ['Everything necessary.', 0.1, 'And what was that?'],
        ['Password changed.', 0.4, 'And the forwarding? She has to check it now.'],
      ],
    },
    {
      ask: 'What is still open?',
      options: [
        ['Not checked: who else got the mail (sender hr@mail-info[.]example), and if he downloaded attachments between 09:22 and 09:28.', 1, 'That is the most valuable line in the whole note.'],
        ['Nothing.', 0, 'That would be nice.'],
        ['The rest.', 0.1, 'Which rest?'],
      ],
    },
  ],
  after: 'I have read it once, and I know everything. ONCE. I have hung it up next to the coffee machine as an example. With your name on it. Is that okay?',
};

const tess: CallJob = {
  kind: 'call',
  id: 'sec-tess',
  title: '"I have read out a code"',
  who: 'f:Tess Marquez',
  channel: 'phone',
  brief: 'Tess again. This time she is calling us herself. She is crying. Be careful with her: if this call goes badly, nobody from the clinic will ever tell us anything again.',
  minutes: 8,
  learn: 'sec-voice',
  mood: 34,
  hello: 'I ... I have done something stupid. Somebody from IT called, very friendly, and he needed a code from my phone. And I read it out to him. And then I thought: we do not have an IT.',
  openings: [
    ['This is Alex from Halo-Halo Security. Thank you for calling right away, that is exactly right. We will sort it out together now.', 1, 'First thank you. Then together.'],
    ['Oh no. Which code?', 0.3, 'The question comes too early, and the "oh no" was not necessary.'],
    ['We had told you that you must not do that.', 0, 'She knows that. That is why she is crying.'],
  ],
  asks: [
    { q: 'When exactly was the call?', a: 'Just now. Maybe ... ten minutes ago. At twenty past two.', need: true, mood: 4 },
    { q: 'What stood in the message with the code?', a: 'From the mailbox. "Your code for logging in is", and then six numbers.', need: true },
    { q: 'Did he want anything else? A program, a payment, another colleague?', a: 'He asked who does the bookkeeping. I told him: Dr. Salonga\'s sister. Oh no. Was that also wrong?', need: true },
    { q: 'What did his voice sound like?', a: 'Nice! That is the worst thing about it. Like a radio.', no: 'It does not help you to catch him, and it makes her feel worse.' },
  ],
  account: [{ name: 'tess@klinikamabuti.example', rows: [['14:20', 'login from 203.0.113.90, new device'], ['14:21', 'second factor: code accepted'], ['14:23', 'new phone registered as second factor'], ['14:30', 'still logged in']] }],
  guide: [
    ['Account was taken over', ['End all sessions', 'New password, over the phone', 'Remove unknown second factors', 'Check mail rules and forwarding']],
    ['Somebody asks for names', ['He will call these people next', 'Warn them now, by phone']],
  ],
  say: [
    ['He does this forty times a day, it is his job. And you noticed it after ten minutes. Most people never call.', 16, 'It is true, and she can breathe again.'],
    ['It is not that bad.', -4, 'She can hear that you do not mean it.'],
    ['How could you believe him?', -24, 'Because he is good at it. He earns his living with it.'],
  ],
  fixes: [
    { do: 'End all sessions, new password by phone, and remove the strange phone from her account', ok: true, says: 'Okay ... I have written it down. On paper. And now I am in again. And he?', why: 'In the account there was a second phone since 14:23. Without this step he comes back with it.' },
    { do: 'Only give her a new password', says: 'And that is enough?', why: 'His phone is still registered. He simply logs in again.' },
    { do: 'Tell her to block the number that called', says: 'I have done that already.', why: 'He is not in the phone. He is in the mailbox.' },
    { do: 'Reinstall her PC', says: 'The whole PC? Because of a code?', why: 'Nothing was installed on it. It is about the account.' },
  ],
  close: [
    ['He is out. I am calling Dr. Salonga\'s sister now, before he does. And Tess: because of you we can warn the others. Thank you.', 1, 'What is done, what comes next, and the most important sentence at the end.'],
    ['Okay, he is out. Be more careful next time.', 0.1, 'You had nearly made it.'],
    ['Done. Bye.', 0.3, 'And the sister? And how is Tess?'],
  ],
  code: ['Account taken over', 'Malware', 'Scam without damage', 'Lost device'],
  notes: [
    ['Vishing, caller pretended to be IT, code read out at 14:20', true],
    ['Sessions ended, new password, unknown phone removed at 14:34', true],
    ['He asked about the bookkeeping: warn Dr. Salonga\'s sister', true],
    ['User is naive', false],
    ['Voice like a radio', false],
  ],
  after: 'He really did call the sister. At 15:05. She said: "How nice, we have been waiting for you", and held the phone next to the drill of the dentist. For four minutes.',
};

/* ------------------------------------------------------------ Tuesday */

const E = (time: string, host: string, id: string, user: string, src: string, msg: string): LogRow => ({ time, host, id, user, src, msg });
const events: LogsJob = {
  kind: 'logs',
  id: 'sec-events',
  title: 'The night of the seven numbers',
  who: 'mika',
  brief: 'A server on our own second floor, with the bookkeepers. Pia says that this morning there was a user that she does not know. Here is what Windows has written down during the night. Read the numbers. They tell a whole story.',
  minutes: 10,
  learn: 'sec-win',
  fields: ['host', 'id', 'user', 'src', 'msg'],
  rows: [
    E('19:02:11', 'RES-SRV', '4634', 'cely', '10.3.1.21', 'logged off'),
    E('01:00:03', 'RES-SRV', '4624', 'backup', '10.3.1.9', 'login ok, type 3'),
    E('01:40:12', 'RES-SRV', '4634', 'backup', '10.3.1.9', 'logged off'),
    E('02:41:07', 'RES-SRV', '4625', 'administrator', '203.0.113.90', 'login failed, type 10'),
    E('02:41:09', 'RES-SRV', '4625', 'administrator', '203.0.113.90', 'login failed, type 10'),
    E('02:41:12', 'RES-SRV', '4625', 'cely', '203.0.113.90', 'login failed, type 10'),
    E('02:41:15', 'RES-SRV', '4625', 'pia', '203.0.113.90', 'login failed, type 10'),
    E('02:41:19', 'RES-SRV', '4624', 'pia', '203.0.113.90', 'login ok, type 10'),
    E('02:44:50', 'RES-SRV', '4720', 'pia', '-', 'new account: support2'),
    E('02:45:02', 'RES-SRV', '4732', 'pia', '-', 'support2 added to Administrators'),
    E('02:51:33', 'RES-SRV', '7045', 'support2', '-', 'new service: RemoteHelpX'),
    E('03:10:40', 'RES-SRV', '1102', 'support2', '-', 'security log cleared'),
    E('07:58:20', 'RES-SRV', '4624', 'cely', '10.3.1.21', 'login ok, type 2'),
    E('08:04:41', 'RES-SRV', '4624', 'pia', '10.3.1.22', 'login ok, type 2'),
  ],
  goals: [
    { text: 'From which address did the strange logins come?', is: ['203.0.113.90'], hint: 'All others begin with 10.3.1.', why: 'An address from the internet. Type 10 means Remote Desktop, so it was open to the whole world' },
    { text: 'Whose password worked in the end?', is: ['pia'], hint: 'After the four times 4625 comes one 4624.', why: 'Pia. The same password as at a shop that was robbed last year, as she says later' },
    { text: 'Which new account did he create for himself?', is: ['support2'], hint: 'Event 4720.', why: 'support2. A name that you overlook' },
    { text: 'Which number says that this account became an administrator?', is: ['4732'], hint: 'Somebody was added to a group.', why: '4732, twelve seconds later' },
    { text: 'Which service did he leave behind to come back?', is: ['RemoteHelpX', 'remotehelpx'], hint: 'Event 7045: a new service was installed.', why: 'RemoteHelpX. If you only delete support2, he comes back through this one' },
    { text: 'And with which number did he try to wipe his footprints?', is: ['1102'], hint: 'The last thing at night.', why: '1102: log deleted. But the SIEM had already got the lines. That is why one sends them away at once' },
  ],
  after: 'From the first try to the wiping: 29 minutes. And he has forgotten that our copy was somewhere else. I love it when they forget that.',
};

const S = (time: string, src: string, user: string, result: string, how: string): LogRow => ({ time, src, user, result, how });
const brute: LogsJob = {
  kind: 'logs',
  id: 'sec-brute',
  title: 'Somebody is rattling at the penguin',
  who: 'dax',
  brief: 'The web server of Baon runs on Linux. Of course the whole world is trying to log in there. That is normal. The only question is: did one of them get in? Do not count the wrong ones. Look for the right one.',
  minutes: 8,
  learn: 'sec-linux',
  fields: ['src', 'user', 'result', 'how'],
  rows: [
    S('02:10:01', '203.0.113.12', 'root', 'Failed', 'password'),
    S('02:10:03', '203.0.113.12', 'admin', 'Failed', 'password'),
    S('02:10:05', '203.0.113.12', 'test', 'Failed', 'password'),
    S('02:10:44', '198.51.100.7', 'root', 'Failed', 'password'),
    S('02:11:02', '198.51.100.7', 'deploy', 'Failed', 'password'),
    S('02:11:20', '198.51.100.7', 'deploy', 'Failed', 'password'),
    S('02:11:41', '198.51.100.7', 'backup', 'Failed', 'password'),
    S('02:12:03', '198.51.100.7', 'backup', 'Accepted', 'password'),
    S('02:14:30', '203.0.113.12', 'oracle', 'Failed', 'password'),
    S('02:14:33', '203.0.113.12', 'guest', 'Failed', 'password'),
    S('02:15:00', '10.6.0.4', 'deploy', 'Accepted', 'publickey'),
    S('02:20:17', '203.0.113.12', 'mysql', 'Failed', 'password'),
    S('02:20:20', '203.0.113.12', 'ftp', 'Failed', 'password'),
    S('02:31:09', '203.0.113.45', 'root', 'Failed', 'password'),
    S('02:33:52', '198.51.100.7', 'backup', 'Accepted', 'password'),
    S('03:00:00', '10.6.0.9', 'backup', 'Accepted', 'publickey'),
  ],
  goals: [
    { text: 'Which address has the most failed tries?', is: ['203.0.113.12'], hint: 'result=Failed, and then count by "src".', why: '203.0.113.12, the loudest one. And the most harmless one: nothing worked' },
    { text: 'And which address from outside got in?', is: ['198.51.100.7'], hint: 'result=Accepted. Which of these addresses does not begin with 10?', why: '198.51.100.7. Only five tries, and nobody noticed it' },
    { text: 'With which account?', is: ['backup'], hint: 'The same row.', why: 'backup. The password was "backup"' },
    { text: 'The real backup also logs in, at 3:00. What does it use instead of a password?', is: ['publickey', 'public key', 'key', 'a key'], hint: 'The column "how" at 03:00:00.', why: 'A key. So passwords could be switched off altogether, and nobody would miss them' },
    { text: 'When did the stranger come in for the first time? Like 02:10', is: ['02:12', '2:12', '02:12:03'], hint: 'src=198.51.100.7 result=Accepted, the first one.', why: '02:12:03. From here on you look at everything that "backup" did' },
  ],
  after: 'The loud one was a machine. The quiet one was a person. Remember that. And Nico has switched off passwords. He says that he wanted to do that anyway. Since March.',
};

const scan: AlertJob = {
  kind: 'alert',
  id: 'sec-scan',
  title: 'Somebody presses every door handle',
  who: 'dax',
  brief: 'At Tabo and Timba a device is going through the whole network and knocking on every door. 4,000 connections in three minutes. It looks terrible. Look closely.',
  minutes: 6,
  learn: 'sec-normal',
  source: 'Firewall, port scan from inside',
  rows: [
    ['from', '10.31.4.9'],
    ['to', '10.31.0.0/16, all devices'],
    ['ports', '1 to 1024'],
    ['time', 'Monday, 06:00'],
    ['connections', '4,112 in 3 minutes'],
  ],
  clues: [
    { name: 'Who is 10.31.4.9?', key: true, show: note('Device list of Timba', { '10.31.4.9': 'SCANNER-BANTAY', Owner: 'Halo-Halo Security', Since: 'February 2025' }) },
    { name: 'Was it like that before?', key: true, show: table(['Date', 'Time', 'Connections'], ['Mon, 2 March', '06:00', '4,098'], ['Mon, 23 February', '06:00', '4,120'], ['Mon, 16 February', '06:00', '4,101']) },
    { name: 'Contract with the customer', show: note('Agreed', { 'Weekly test of the locks': 'Mondays, 6:00 to 8:00', Signed: 'Sir Ernesto' }) },
  ],
  verdict: 'benign',
  acts: [
    ['Close it, and suggest an exception: only this address, only Mondays from 6 to 8', true, 'Narrow, with a time and a reason. If the same device does it on a Thursday, it should shout.'],
    ['Isolate 10.31.4.9 at once', false, 'You would be arresting our own night watchman.'],
    ['Exception for the whole network 10.31.0.0/16', false, 'Then a real burglar may scan as much as he likes.'],
    ['Switch off the rule for scans', false, 'It is one of the best ones that we have.'],
  ],
  why: 'It is our own scanner, every Monday at six, agreed with the customer.',
  after: 'That was us. We knock on their doors once a week and see if one is open. In January it was the toilet. It has a network connection. Do not ask.',
};

const word: AlertJob = {
  kind: 'alert',
  id: 'sec-word',
  title: 'Word has given birth to something',
  who: 'mika',
  brief: 'Klinika, the PC in the X-ray room. The EDR is shouting. Look at the family tree, and then be quick. But quick in the right order, please.',
  minutes: 9,
  level: 2,
  learn: 'sec-edr',
  source: 'EDR, suspicious child process',
  rows: [
    ['device', 'PC-XRAY-2'],
    ['user', 'jun'],
    ['time', '10:41:20'],
    ['parent', 'winword.exe'],
    ['child', 'powershell.exe -w hidden -enc SQBFAFgA...'],
  ],
  clues: [
    { name: 'The whole family tree', key: true, show: term('outlook.exe', '  winword.exe  "Invoice_4471.docm"', '    powershell.exe -w hidden -enc ...', '      connects to 198.51.100.77:443', '      writes C:\\Users\\jun\\AppData\\upd.exe', '        upd.exe  started 10:41:31') },
    { name: 'Is that normal for Jun?', show: note('Portrait: Jun', { Job: 'X-ray, no computer person', 'PowerShell so far': 'never', Programs: 'X-ray viewer, mail, browser' }) },
    { name: 'Where did the file come from?', key: true, show: table(['Field', 'Value'], ['Mail from', 'billing@inv0ice-center[.]example'], ['Subject', 'Invoice 4471, overdue'], ['Received', '10:38'], ['Also sent to', '11 others at the clinic']) },
    { name: 'What do others say about 198.51.100.77?', show: table(['Source', 'Says'], ['Reputation', 'known as a control server, 64 reports'], ['First seen', '3 days ago']) },
  ],
  verdict: 'true',
  severity: 'high',
  acts: [
    ['Isolate PC-XRAY-2 in the EDR, leave it switched on', true, 'Door shut, light on. In the memory there is what we need.'],
    ['Block 198.51.100.77 and the sender for all customers', true, 'The same mail is lying in other inboxes.'],
    ['Take the mail out of the other 11 inboxes', true, 'Eleven invoices that nobody has opened yet. Hopefully.'],
    ['Restart the PC, maybe it goes away', false, 'upd.exe has surely made sure that it comes back. And the memory is gone.'],
    ['Delete upd.exe and close the ticket', false, 'You have pulled out the weed without the root. And the evidence is gone.'],
  ],
  why: 'A macro started PowerShell, it fetched a program from a known control server and ran it.',
  after: 'Isolated after two minutes. Two of the eleven had already moved the mouse over it. Jun has sent us a photo of an X-ray. Of his heart. He says that it stopped for a moment.',
};

const timeline: HuntJob = {
  kind: 'hunt',
  id: 'sec-timeline',
  title: 'Somebody has calculated the time wrongly',
  who: 'mika',
  brief: 'The report about the clinic goes out at five. The intern has converted all times to Manila. UTC plus 8. Some of them are wrong, and then the whole story no longer makes sense: he deletes the log before he even comes in. Find them.',
  minutes: 7,
  learn: 'sec-clock',
  ask: 'Three times were converted wrongly. Tap the rows.',
  source: { look: 'note', head: 'A little help', rows: [['Manila', 'UTC + 8'], ['16:30 UTC', '00:30, the NEXT day']] },
  table: {
    head: ['Source', 'UTC', 'Manila', 'What'],
    rows: [
      ['Mail', '10 March 01:12', '10 March 09:12', 'phishing mail arrives'],
      ['Proxy', '10 March 01:20', '10 March 09:20', 'fake page opened'],
      ['M365', '10 March 01:21', '10 March 17:21', 'login from Bucharest'],
      ['M365', '10 March 01:24', '10 March 09:24', 'mail rule created'],
      ['Mail', '10 March 17:40', '10 March 01:40', '212 mails sent'],
      ['Firewall', '11 March 02:05', '11 March 10:05', '300 MB to 198.51.100.77'],
      ['M365', '11 March 20:15', '11 March 04:15', 'second login'],
      ['Phone', '12 March 01:00', '12 March 09:00', 'Tess reports it'],
    ],
  },
  wrong: [
    { at: 2, why: '01:21 plus 8 is 09:21, one minute after the fake page. Not 17:21.' },
    { at: 4, why: '17:40 plus 8 is 01:40, but on 11 March, the next day.' },
    { at: 6, why: '20:15 plus 8 is 04:15, on 12 March. Over midnight the date changes as well.' },
  ],
  after: 'Now it tells a story: in, hide, wait, send at night, take, and thrown out in the morning. The intern has apologized. I have told him what I once did with a time zone. Now he feels better.',
};

/* ------------------------------------------------------------ Wednesday */

const head: HuntJob = {
  kind: 'hunt',
  id: 'sec-head',
  title: 'The back of the envelope',
  who: 'dax',
  brief: 'Aling Cely has forwarded a mail to us. "From the bank", it says. She has a strange feeling. Strange feelings are free, and often right. What in this header proves it?',
  minutes: 6,
  learn: 'sec-head',
  ask: 'Five lines give the forger away. Tap them.',
  lines: [
    'Received: by mx.halohalo.example, 12 Mar 09:14',
    'Received: from unknown (203.0.113.44)',
    'Authentication-Results: spf=fail dkim=none dmarc=fail',
    'From: "BDP Bank Security" <alert@bdp-bank.verify-login.example>',
    'Reply-To: bdp.helpdesk@mailbox.example',
    'To: cely@halohalo.example',
    'Date: Thu, 12 Mar 2026 09:13:58 +0800',
    'Subject: Your account will be closed in 24 hours',
    'MIME-Version: 1.0',
    'Link: https://bdp-bank.verify-login.example/unlock',
  ],
  wrong: [
    { at: 1, why: 'A server without a name. Banks have names.' },
    { at: 2, why: 'Not allowed to send for this domain, no seal, all three bad.' },
    { at: 3, why: 'What counts is the end: verify-login.example. "bdp-bank" in front of it is only decoration.' },
    { at: 4, why: 'The answer would go to a free mailbox.' },
    { at: 9, why: 'The link leads to the same wrong domain. Real banks do not send links for unlocking.' },
  ],
  after: 'Five of five. I have told Cely. She said: "I knew it. The real bank has never been that polite."',
};

const W = (time: string, source: string, user: string, what: string, detail: string): LogRow => ({ time, source, user, what, detail });
const wave: LogsJob = {
  kind: 'logs',
  id: 'sec-wave',
  title: 'Who else got the parcel?',
  who: 'mika',
  brief: 'Faye from Suki has reported a mail: "Your parcel is waiting", link to parcel-ph[.]example. Good Faye! But she was certainly not the only one. I have put mail server, DNS and logins together for you. Who got it, who clicked, whose account is burning?',
  minutes: 11,
  level: 2,
  learn: 'sec-wave',
  fields: ['source', 'user', 'what', 'detail'],
  rows: [
    W('10:02', 'mail', 'faye', 'delivered', 'Your parcel is waiting'),
    W('10:02', 'mail', 'ruben', 'delivered', 'Your parcel is waiting'),
    W('10:02', 'mail', 'kat', 'delivered', 'Your parcel is waiting'),
    W('10:02', 'mail', 'lina', 'delivered', 'Your parcel is waiting'),
    W('10:02', 'mail', 'omar', 'spam folder', 'Your parcel is waiting'),
    W('10:05', 'mail', 'kat', 'delivered', 'Meeting moved to 3'),
    W('10:06', 'dns', 'ruben', 'asked for', 'parcel-ph[.]example'),
    W('10:07', 'dns', 'kat', 'asked for', 'weather.example'),
    W('10:09', 'dns', 'lina', 'asked for', 'parcel-ph[.]example'),
    W('10:09', 'proxy', 'lina', 'sent a form', 'parcel-ph[.]example/login'),
    W('10:10', 'proxy', 'ruben', 'left the page', 'parcel-ph[.]example'),
    W('10:12', 'login', 'lina', 'ok', 'from 203.0.113.90, new device'),
    W('10:13', 'login', 'kat', 'ok', 'from the office'),
    W('10:14', 'mail', 'lina', 'new rule', 'delete everything from "it@suki"'),
    W('10:20', 'mail', 'faye', 'reported', 'Your parcel is waiting'),
  ],
  goals: [
    { text: 'How many people got this mail into their inbox? Not the spam folder', is: ['4', 'four'], hint: 'source=mail what=delivered, and only the parcel.', why: 'Faye, Ruben, Kat, Lina. For Omar the filter was awake' },
    { text: 'How many of them opened the fake page?', is: ['2', 'two'], hint: 'source=dns, asked for parcel-ph.', why: 'Ruben and Lina' },
    { text: 'Who typed in a password?', is: ['lina'], hint: 'source=proxy: sent a form.', why: 'Lina. Ruben had a look and then left the page. The boss! I will tell him that he did it right' },
    { text: 'How many minutes later was her account used from somewhere else? From sending the form to the strange login', is: ['3', 'three', '3 minutes'], hint: '10:09 to 10:12.', why: 'Three minutes. They are fast' },
    { text: 'What did the stranger do so that Lina does not see our warning? He made a new ...', is: ['rule', 'a rule', 'mail rule', 'new rule'], hint: 'The row at 10:14.', why: 'A rule that deletes everything from IT. So call her. Do not write' },
  ],
  after: 'Lina is out of danger, the page is blocked, and four mails are gone. Faye gets a mango. She has already asked if one can report more mails.',
};

const boss: StoryJob = {
  kind: 'story',
  id: 'sec-boss',
  title: 'Mama is in a meeting',
  who: 'pia',
  brief: 'Hello, this is Pia, second floor, the bookkeepers. Mama has just written to me. I should transfer 480,000 to a new supplier, today, and tell nobody. She is really in a meeting right now. It is probably fine. I only wanted to ask quickly.',
  minutes: 7,
  learn: 'sec-boss',
  start: 'a',
  nodes: {
    a: {
      text: 'She has the bank page open already. What is your first sentence?',
      options: [
        { say: '"Good that you are asking. Please do not transfer anything until we have talked to your mother herself. It will take five minutes"', to: 'b', good: 1, why: 'First stop, without drama. Then look.' },
        { say: '"Forward the mail to me, I will have a look at it"', to: 'b', good: 0.5, why: 'Right, but what is she doing in the meantime? Say "wait" first.' },
        { say: '"If your mother says so ..."', to: 'c', good: 0, why: 'That is exactly the question.' },
      ],
    },
    b: {
      text: '"But she writes that she cannot be reached by phone, and that it is urgent." What do you suggest?',
      options: [
        { say: '"Where is the meeting? Knock on the door, or call the client where she is. The number that you already have"', to: 'd', good: 1, why: 'Another way, chosen by you, not by the mail.' },
        { say: '"Reply to the mail and ask if it is really her"', to: 'd', good: 0.1, why: 'He will write back: "Of course it is me, dear."' },
        { say: '"Look if there are spelling mistakes in it"', to: 'd', good: 0.2, why: 'There are none. There have not been any for years.' },
      ],
    },
    c: {
      clock: 'Ten minutes later',
      text: '"I have transferred it now. And Mama has just come out of her meeting. She knows nothing about it." It is very quiet on the line.',
      options: [
        { say: '"Call the bank right now, the emergency number: fraud, recall. I will stay on the line. Ten minutes is still very little"', to: 'e', good: 0.8, why: 'The mistake was ours. Now it is about minutes.' },
        { say: '"Oh"', to: 'e', good: 0, why: 'She needs more than that now.' },
      ],
    },
    d: {
      text: 'You hear steps, a door, voices. Then Aling Cely herself is on the phone: "WHAT am I supposed to have written?" What do you do now?',
      options: [
        { say: '"Do not delete the mail, please send it to us as an attachment. And I would like to check if somebody is in your mailbox: he knew about the meeting"', to: 'e', good: 1, why: 'How did he know about the meeting? That is the most interesting question of the day.' },
        { say: '"Then delete it, everything is fine"', to: 'e', good: 0.1, why: 'And next week he writes to the next daughter.' },
        { say: '"Congratulations, a classic!"', to: 'e', good: 0.2, why: 'She is not in the mood for a prize.' },
      ],
    },
    e: {
      text: 'In the mailbox of Aling Cely you find a login from abroad, since nine days, and a calendar that somebody has been reading. After cleaning up: which one rule do you suggest to the two of them?',
      options: [
        { say: '"Every new account number is confirmed by phone, at the number that we already have. Without exception, also if Mama is angry"', good: 1, why: 'A rule that is stronger than a voice. Now Pia no longer has to be brave.' },
        { say: '"Be more careful with mails"', good: 0.1, why: 'She was careful. She called.' },
        { say: '"Only transfer money on Thursdays"', good: 0.2, why: 'Then he writes on Thursday.' },
      ],
    },
  },
  after: 'Mama has hung up a sign. NEW ACCOUNT? CALL! In red. And second factors we have now as well. She says that she was not born yesterday, but that this man was very polite.',
};

const mfa: AlertJob = {
  kind: 'alert',
  id: 'sec-mfa',
  title: 'Eleven times "Was that you?"',
  who: 'dax',
  brief: 'Marge from the eighth floor, an administrator with keys for twenty companies. At night her phone went off eleven times. And the twelfth time somebody said yes. If this is what I think it is, nobody is going to lunch today.',
  minutes: 9,
  level: 3,
  learn: 'sec-sign',
  source: 'Login service, many MFA requests',
  rows: [
    ['user', 'marge.adm@halohalo.example'],
    ['time', '03:02 to 03:19'],
    ['requests', '12, rejected 11, accepted 1'],
    ['from', '203.0.113.66, never seen before'],
    ['role', 'administrator, 20 customers'],
  ],
  clues: [
    { name: 'The requests one by one', key: true, show: table(['Time', 'Answer'], ['03:02', 'no'], ['03:03', 'no'], ['03:04', 'no'], ['...', '8 more, no'], ['03:19', 'yes']) },
    { name: 'What happened after 03:19?', key: true, show: table(['Time', 'What'], ['03:20', 'opened the list of all customers'], ['03:24', 'new account "svc-monitor" with admin rights'], ['03:26', 'downloaded: router-configs.zip']) },
    { name: 'Call Marge', show: chat(['You', 'Did you confirm a login at 03:19?'], ['Marge', 'It kept ringing. I thought it was the update. I pressed yes so that it would stop. Why?']) },
    { name: 'Is she on duty?', show: note('Shift plan', { Marge: 'early shift, from 06:00', 'At 03:19': 'asleep' }) },
  ],
  verdict: 'true',
  severity: 'critical',
  acts: [
    ['End the sessions of marge.adm, lock the account', true, 'With this key he gets into twenty companies.'],
    ['Lock "svc-monitor" as well', true, 'That is his own key. He made it five minutes after he came in.'],
    ['Wake up Mika and Sir Badong: twenty customers may be affected', true, 'An administrator with keys for others. This is bigger than one ticket.'],
    ['Only give Marge a new password', false, 'And svc-monitor keeps working.'],
    ['Write into the ticket that Marge should sleep better', false, 'It is not her fault that a system lets somebody ring eleven times.'],
  ],
  why: 'He had her password and rang until she gave up. Then he made himself a key of his own and took the configurations.',
  after: 'Nobody went to lunch. All passwords in these configurations have been changed, for twenty customers. And Marge now has a small key on her key ring. It does not ring at night.',
};

const spray: LogsJob = {
  kind: 'logs',
  id: 'sec-spray',
  title: 'One password for everybody',
  who: 'mika',
  brief: 'On our third floor, in the call center, nobody has been locked out, and nobody has complained. No alert. But I do not like the look of it. Count by address, not by user. Then you will see it.',
  minutes: 9,
  level: 2,
  learn: 'sec-query',
  fields: ['src', 'user', 'result', 'agent'],
  rows: [
    { time: '14:00:01', src: '203.0.113.66', user: 'a.reyes', result: 'fail', agent: 'python' },
    { time: '14:00:32', src: '203.0.113.66', user: 'b.santos', result: 'fail', agent: 'python' },
    { time: '14:01:03', src: '203.0.113.66', user: 'c.uy', result: 'fail', agent: 'python' },
    { time: '14:01:20', src: '10.3.8.14', user: 'c.uy', result: 'success', agent: 'Edge' },
    { time: '14:01:34', src: '203.0.113.66', user: 'd.lim', result: 'fail', agent: 'python' },
    { time: '14:02:05', src: '203.0.113.66', user: 'e.cruz', result: 'fail', agent: 'python' },
    { time: '14:02:11', src: '10.3.8.77', user: 'k.tan', result: 'fail', agent: 'Edge' },
    { time: '14:02:18', src: '10.3.8.77', user: 'k.tan', result: 'fail', agent: 'Edge' },
    { time: '14:02:36', src: '203.0.113.66', user: 'f.diaz', result: 'success', agent: 'python' },
    { time: '14:02:40', src: '10.3.8.77', user: 'k.tan', result: 'success', agent: 'Edge' },
    { time: '14:03:07', src: '203.0.113.66', user: 'g.ramos', result: 'fail', agent: 'python' },
    { time: '14:03:38', src: '203.0.113.66', user: 'h.flores', result: 'fail', agent: 'python' },
    { time: '14:09:12', src: '203.0.113.66', user: 'f.diaz', result: 'success', agent: 'Firefox' },
    { time: '14:11:55', src: '10.3.8.20', user: 'a.reyes', result: 'success', agent: 'Edge' },
  ],
  goals: [
    { text: 'Which address tries many different users?', is: ['203.0.113.66'], hint: 'result=fail, count by src. And then look: is it always the same user or a different one?', why: 'One try for each account. So nobody gets locked, and nobody notices' },
    { text: 'k.tan failed twice as well. Is that part of the attack? yes or no', is: ['no', 'n', 'hindi'], hint: 'Look at the address and the program.', why: 'From the office, with Edge, the third time it worked. He has fat fingers. Or a new keyboard' },
    { text: 'With whom did it work for the attacker?', is: ['f.diaz', 'diaz', 'f diaz'], hint: 'src=203.0.113.66 result=success', why: 'f.diaz. One of eight. That is enough for him' },
    { text: 'What shows that a machine is trying, and not a person? The value in "agent"', is: ['python'], hint: 'What stands there instead of a browser?', why: 'python, a try every 31 seconds. At 14:09 he comes back himself, with Firefox' },
    { text: 'What is this method called? Password ____', is: ['spraying', 'password spraying', 'spray'], hint: 'As with a can: a little on everybody.', why: 'Password spraying. The password was "HaloHalo2026!". Everybody\'s first idea' },
  ],
  after: 'f.diaz has a new password. And we have a new rule: one address, more than five users, ten minutes. If it had existed yesterday, I could have eaten my noodles.',
};

export const HAND = { hello, sortAlerts, travel, note: noteJob, tess, events, brute, scan, word, timeline, head, wave, boss, mfa, spray };
