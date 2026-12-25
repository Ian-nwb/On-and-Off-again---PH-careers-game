import { chat, note, table, term } from '../../school/types';
import type { AlertJob, BlankJob, CasesJob, ChainJob, CountJob, HuntJob, InboxJob, LogRow, LogsJob, StoryJob, WriteJob } from '../../work/types';

/* ------------------------------------------------------------ Thursday */

export const ransom: StoryJob = {
  kind: 'story',
  id: 'sec-ransom',
  title: '07:10, everything ends in .locked',
  who: 'dax',
  brief: 'Suki, the branch in Davao. On all screens there is a red page. The store opens at nine. I am on the way, but I am stuck on EDSA. Until I am there, you are in charge. You know the order. Breathe.',
  minutes: 9,
  level: 2,
  learn: 'sec-ransom',
  start: 'a',
  nodes: {
    a: {
      clock: '07:10',
      text: 'The manager in Davao: "Should I switch everything off? The files are getting more and more!" Fourteen PCs, one server. What do you say?',
      options: [
        { say: '"Pull the network cables out, of all of them, and the line to the outside. But leave the PCs switched on"', to: 'b', good: 1, why: 'Without a network it cannot go any further. And the memory stays.' },
        { say: '"Switch everything off!"', to: 'b', good: 0.5, why: 'It stops as well. But whatever was in the memory is gone, perhaps even the key.' },
        { say: '"Send me an e-mail with screenshots"', to: 'b', good: 0, why: 'On which of the locked computers should she write it?' },
      ],
    },
    b: {
      clock: '07:14',
      text: 'It is standing still. The other eleven stores hang on the same head office, and so does the backup. What is next?',
      options: [
        { say: 'Disconnect the backup from the network, right now. Then cut Davao off from the head office and look for the red page in the other stores', to: 'c', good: 1, why: 'The backup stands on his list as well. You were faster.' },
        { say: 'Quickly load the backup back in Davao', to: 'c', good: 0.1, why: 'He is still in there. He locks it a second time, together with the backup.' },
        { say: 'Read the note very carefully', to: 'c', good: 0.2, why: 'It says what they always say. The backup first.' },
      ],
    },
    c: {
      clock: '07:40',
      text: 'Ruben is on the phone. He is loud. "40,000 dollars, they write! In 72 hours! Then I will pay, the store has to open!"',
      options: [
        { say: '"The backup is safe, it is from 1:00. Give us until noon, then we know if we need them at all. And please nobody answers them until then"', to: 'd', good: 1, why: 'A fact, a time, and a reason not to be hasty. The decision stays his.' },
        { say: '"Never pay!"', to: 'd', good: 0.5, why: 'Good advice. But he has a store that opens at nine. Offer him something.' },
        { say: '"That is your decision"', to: 'd', good: 0.2, why: 'It is. And he is asking you because he does not know what is possible.' },
      ],
    },
    d: {
      clock: '08:30',
      text: 'Mika has found something: last night 210 GB went from Davao to an unknown address. In it: applications, copies of IDs, salaries. What does that mean?',
      options: [
        { say: '"It is a data leak as well. The 72 hours for the National Privacy Commission are running since now. Sol has to get the data protection officer of Suki out of bed"', to: 'e', good: 1, why: 'Locked is one thing. Stolen is another, with a deadline.' },
        { say: '"We will look at that when everything is running again"', to: 'e', good: 0.1, why: 'The clock is running, also while you are loading back.' },
        { say: '"Let us not mention it"', to: 'e', good: 0, why: 'In 40 hours they will mention it. On their website.' },
      ],
    },
    e: {
      clock: '11:50',
      text: 'The door is found: a remote access without a second factor, account "davao-old". In what order do you go on?',
      options: [
        { say: 'Close the access, new passwords, reinstall the PCs, then load the backup, first onto one PC. Watch it for an hour. Then the others', good: 1, why: 'First the door, then the furniture.' },
        { say: 'Load the backup everywhere, then close the access', good: 0.2, why: 'He is standing on the other side, waiting for exactly that.' },
        { say: 'Load the backup and hope that he is satisfied', good: 0, why: 'He is not a customer.' },
      ],
    },
  },
  after: 'At 14:10 Davao opened, with handwritten receipts for the morning. Nobody has paid anything. I was stuck on EDSA until ten, and you did not need me. I do not know if I should be happy or sad about that.',
};

const G = (time: string, src: string, ask: string, code: string, size: string): LogRow => ({ time, src, ask, code, size });
export const web: LogsJob = {
  kind: 'logs',
  id: 'sec-web',
  title: 'Who wants more than adobo?',
  who: 'mika',
  brief: 'The website of Baon, the last few minutes. Between the hungry ones there is somebody who does not want lunch. What did he try? And the only question that counts: did any of it work?',
  minutes: 9,
  learn: 'sec-web',
  fields: ['src', 'ask', 'code', 'size'],
  rows: [
    G('11:40:02', '203.0.113.7', '/menu', '200', '14 KB'),
    G('11:40:10', '198.51.100.44', '/wp-login.php', '404', '1 KB'),
    G('11:40:11', '198.51.100.44', '/admin', '403', '1 KB'),
    G('11:40:13', '198.51.100.44', "/lunch?id=1' OR '1'='1", '400', '1 KB'),
    G('11:40:15', '203.0.113.21', '/lunch/adobo', '200', '9 KB'),
    G('11:40:16', '198.51.100.44', '/../../etc/passwd', '400', '1 KB'),
    G('11:40:18', '198.51.100.44', '/backup.zip', '404', '1 KB'),
    G('11:40:19', '198.51.100.44', '/old.zip', '404', '1 KB'),
    G('11:40:21', '198.51.100.44', '/orders-export.zip', '200', '48,120 KB'),
    G('11:40:30', '203.0.113.7', '/lunch/tapsilog', '200', '9 KB'),
    G('11:40:41', '203.0.113.21', '/order', '201', '1 KB'),
    G('11:41:02', '198.51.100.44', '/orders-export-2025.zip', '404', '1 KB'),
    G('11:41:20', '203.0.113.90', '/menu', '200', '14 KB'),
    G('11:41:44', '198.51.100.44', '/orders-export.zip', '200', '48,120 KB'),
  ],
  goals: [
    { text: 'Which address is not looking for lunch?', is: ['198.51.100.44'], hint: 'Count by "src", or look who asks for /wp-login.php.', why: '198.51.100.44. Nine questions, not one about food' },
    { text: 'How many of his questions got the answer 200?', is: ['2', 'two'], hint: 'src=198.51.100.44 code=200', why: 'Two. And both times the same file' },
    { text: 'What did he get? The name of the file', is: ['orders-export.zip', '/orders-export.zip'], hint: 'The rows with 200. Look at the size as well.', why: '48 megabytes. All orders, with names and addresses' },
    { text: 'The question with "etc/passwd": did it work? yes or no', is: ['no', 'n', 'hindi'], hint: 'Which number did he get as an answer?', why: '400. The server did not fall for it' },
    { text: 'At what time was the file gone for the first time? Like 11:40', is: ['11:40', '11:40:21'], hint: 'The first 200.', why: '11:40:21. That is the time for the report. And for the 72 hours' },
  ],
  after: 'Nico had made this export "only quickly" for Carla and forgotten it. He is very quiet now. The file is gone from the server, but not from the world. I have called Sol.',
};

export const patch: InboxJob = {
  kind: 'inbox',
  id: 'sec-patch',
  title: 'Eight holes, two hands',
  who: 'dax',
  brief: 'The scan at the clinic is finished. 412 findings, I have picked out eight. Marge has time for two today, and some more this week. What comes first? And do not simply sort by the number.',
  minutes: 8,
  level: 2,
  learn: 'sec-patch',
  rules: ['Today: already used by attackers, and reachable from the internet', 'This week: severe and important, but not reachable directly', 'With the next monthly update: everything else', 'Switch it off: nobody needs it any more'],
  acts: ['Today', 'This week', 'Next monthly update', 'Switch it off'],
  mails: [
    { from: 'Scan', subject: 'VPN gateway, 8.8', body: 'Reachable from the internet. On the KEV list since Monday: is being attacked worldwide. Update available.', act: 'Today', why: 'On the internet, and the thieves have the manual. Everything else can wait.' },
    { from: 'Scan', subject: 'File server, 9.1', body: 'Only reachable from inside. Update available. No attacks known so far. The patient files are on it.', act: 'This week', also: ['Today'], why: 'Severe, and important data. But first he has to get into the house.' },
    { from: 'Scan', subject: 'Printer in the kitchen, 5.4', body: 'Old software, internal network, no known attacks.', act: 'Next monthly update', why: 'It prints the menu. It can wait for four weeks.' },
    { from: 'Scan', subject: 'Web server for the appointments, 7.5', body: 'On the internet. Instructions for an attack have been public since yesterday. Update available.', act: 'Today', why: 'Public since yesterday means: tonight somebody will try it.' },
    { from: 'Scan', subject: 'Server "test-2019", 9.8', body: 'Nobody knows what it is for. Last login: 2021. No more updates from the maker.', act: 'Switch it off', why: 'The best update is the off switch. Ask around for a day first, and keep a copy.' },
    { from: 'Scan', subject: 'PDF reader on 30 PCs, 7.8', body: 'An attacker would have to send a prepared file. No attacks known. Update available.', act: 'This week', also: ['Next monthly update'], why: 'People open PDF files all day long. Not today, but soon.' },
    { from: 'Scan', subject: 'Screen in the waiting room, 4.3', body: 'Shows fish. Is in a network of its own.', act: 'Next monthly update', also: ['Switch it off'], why: 'Whoever takes it over can change the fish.' },
    { from: 'Scan', subject: 'Old fax server, 8.1', body: 'On since 2012. The fax was abolished in 2023.', act: 'Switch it off', why: 'Nobody has sent a fax for years. It is only still there because nobody has pulled the plug.' },
  ],
  after: 'Two today, two this week, two in the bin. And Marge has asked if she may keep the fax server. As a flowerpot. I do not understand network people.',
};

export const breach: WriteJob = {
  kind: 'write',
  id: 'sec-breach',
  title: '214 patients have to know it',
  who: 'sol',
  brief: 'The mailbox of the clinic had been open for two days. Names and appointments of 214 patients. The data protection officer has decided: they have to be told, and so does the National Privacy Commission. Dr. Salonga has asked us to write the letter. Please write it so that my grandmother would understand it. She is one of them.',
  minutes: 7,
  learn: 'sec-tell',
  medium: 'mail',
  to: '214 patients of Klinika Mabuti',
  subject: 'Your data at Klinika Mabuti: what happened, and what you can do',
  slots: [
    {
      ask: 'What happened?',
      options: [
        ['Dear patients, between 10 and 12 March a stranger was able to read the mailbox of our reception. On 12 March we noticed it and locked him out.', 1, 'What, when, and that it is over. In two sentences.'],
        ['We take the protection of your data very seriously.', 0.1, 'That is how all of these letters begin. And then nobody reads on.'],
        ['There was a security-relevant incident in connection with our IT infrastructure.', 0.1, 'Grandmother is asking if there was a fire.'],
      ],
    },
    {
      ask: 'What does it mean for them?',
      options: [
        ['He could see your name and your appointments. NOT affected: your medical results, your address, and payment data.', 1, 'Exactly what, and exactly what not. Now everybody can breathe out.'],
        ['It cannot be ruled out that data was affected.', 0.2, 'Which data? Mine?'],
        ['Unfortunately your data has been stolen.', 0.2, 'All of it? Now she cannot sleep.'],
      ],
    },
    {
      ask: 'What should they do?',
      options: [
        ['If somebody calls you about an appointment and asks for money or a code: hang up. Then call us at 555 0110. You do not have to do anything else.', 1, 'One single thing, very concrete. She can manage that.'],
        ['Please be vigilant.', 0.1, 'How does one do that?'],
        ['Please change all of your passwords.', 0.2, 'Which ones? No passwords were in it. That only frightens people.'],
      ],
    },
    {
      ask: 'And what does the clinic do?',
      options: [
        ['We have informed the National Privacy Commission and the police. Since yesterday nobody can log in here with a password alone any more. I am sorry. Dr. Imelda Salonga', 1, 'Done, changed, and a person who apologizes, with her name.'],
        ['We are continuously improving our processes.', 0.1, 'That does not help anybody, and everybody knows it.'],
        ['The employee responsible has been warned.', 0, 'She reported it. Without her nobody would have known anything.'],
      ],
    },
  ],
  after: 'Grandmother has called. Not because she was angry. She wanted to know if I am eating enough. And she said: "That doctor of yours writes nicely."',
};

export const dog: AlertJob = {
  kind: 'alert',
  id: 'sec-dog',
  title: 'Somebody is in our server room',
  who: 'dax',
  brief: 'It is 2:14 at night, and the alert is about US. Motion in our own server room. Nobody should be there. Do not go in alone. Look at it from here first.',
  minutes: 6,
  learn: 'sec-triage',
  source: 'Building, motion sensor',
  rows: [
    ['place', 'Halo-Halo Center, 9th floor, server room'],
    ['time', '02:14:09'],
    ['door', 'opened 02:13:51, badge 0007'],
    ['badge 0007', 'cleaning'],
    ['height of the motion', '40 cm'],
  ],
  clues: [
    { name: 'Camera at the door', key: true, show: term('02:13:40  Aling Baby, cleaning, with bucket', '02:13:51  opens the door, props it open with the bucket', '02:14:02  something small, brown, quick, runs in', '02:14:09  lies down in front of the warm server') },
    { name: 'Who has badge 0007?', key: true, show: note('Badge list', { '0007': 'Aling Baby, cleaning', Allowed: 'every night, 2 to 4', Since: '2019' }) },
    { name: 'Chat of the night shift', show: chat(['Dax', 'Has anybody seen Bantay?'], ['Mika', 'He was under my table until just now.'], ['Mika', 'My sandwich is gone as well.']) },
  ],
  verdict: 'benign',
  acts: [
    ['Close it: cleaning and dog, both known, note the times', true, 'Even a dog deserves a proper note.'],
    ['Tell Aling Baby in a friendly way that the door has to stay shut, and get Bantay out of there', true, 'This time it was a dog. An open door does not ask.'],
    ['Lock badge 0007', false, 'And who mops tomorrow?'],
    ['Switch off all servers', false, 'Because of a sandwich.'],
  ],
  why: 'Aling Baby is allowed to be there. And the thing at a height of 40 centimeters is called Bantay. He has got the sandwich with him.',
  after: 'He likes it there because it is warm and hums. I have written into the ticket: "Intruder known. Tail." The auditor asked me about it. I showed him the video. He has watched it three times.',
};

/* ------------------------------------------------------------ Friday */

export const rights: HuntJob = {
  kind: 'hunt',
  id: 'sec-rights',
  title: 'Who has a key to everything?',
  who: 'sol',
  brief: 'On Monday the auditor comes to the clinic. This is the list of all accounts with administrator rights. Dr. Salonga says: "They are all correct." Dr. Salonga says that about everything. Which ones do we have to talk about?',
  minutes: 7,
  learn: 'sec-access',
  ask: 'Four accounts must not be like this. Tap their rows.',
  source: { look: 'note', head: 'What we know', rows: [['Marge', 'administrator, our 8th floor'], ['Joey', 'left in March 2025'], ['Lina', 'intern, until June'], ['Today', '12 March 2026']] },
  table: {
    head: ['Account', 'Who', 'Last login', 'Second factor'],
    rows: [
      ['marge.adm', 'Marge', 'yesterday', 'yes'],
      ['joey', 'Joey', 'yesterday, 02:14', 'no'],
      ['admin', 'reception, doctors, painter', 'today', 'no'],
      ['backup-svc', 'backup program', 'tonight, 01:00', 'key'],
      ['l.intern', 'Lina', 'today', 'yes'],
      ['emergency', 'sealed envelope in the safe', 'never', 'key'],
      ['test', 'nobody knows', '3 years ago', 'no'],
    ],
  },
  wrong: [
    { at: 1, why: 'Joey has been gone for a year. And last night somebody logged in with his name. That is not for Monday, that is for now.' },
    { at: 2, why: 'One account for everybody, even for the painter. If something happens, "admin" did it.' },
    { at: 4, why: 'An intern does not need administrator rights. Not because she is bad, but because she gets phishing mails, too.' },
    { at: 6, why: 'Nobody knows it, nobody uses it. A forgotten key in the lock.' },
  ],
  after: 'The painter! He wanted to listen to the radio, and that was the only way it worked. And I am looking into Joey with Mika right now. Joey is in Dubai. He says that he was asleep.',
};

export const ruleJob: BlankJob = {
  kind: 'blank',
  id: 'sec-rule',
  title: 'So that nobody has to notice it by chance',
  who: 'mika',
  brief: 'On Tuesday Word started PowerShell, and you noticed it. I do not want that to depend on who is sitting there. Write a rule. I have begun it and then had to go and look for the dog.',
  minutes: 9,
  level: 2,
  learn: 'sec-write',
  lang: 'YAML',
  file: 'office-starts-shell.yml',
  code: "title: Office starts a command line\nstatus: test\nlogsource:\n  category: {{1}}\n  product: windows\ndetection:\n  office:\n    ParentImage|{{2}}:\n      - '\\winword.exe'\n      - '\\excel.exe'\n      - '\\outlook.exe'\n  shell:\n    Image|endswith:\n      - '\\{{3}}'\n      - '\\cmd.exe'\n  known:\n    CommandLine|contains: 'printer-setup'\n  condition: office {{4}} shell and not {{5}}\nlevel: {{6}}",
  gaps: [
    { hint: 'In which kind of log do new programs stand?', options: [['process_creation', 1, 'A process is created: exactly that'], ['dns_query', 0, 'There stand the names of websites'], ['mail', 0, 'The mail has already been opened']] },
    { hint: 'The path in front of it may be different everywhere. Only the end counts', options: [['endswith', 1, 'C:\\Program Files\\...\\winword.exe, no matter where'], ['startswith', 0, 'It always begins with C:\\. That does not help'], ['sounds_like', 0, 'It would be nice']] },
    { hint: 'The program that Word started on Tuesday', accept: ['powershell.exe'], why: 'powershell.exe, the tool of the house' },
    { hint: 'Both have to be true at the same time', options: [['and', 1, 'Parent is Office AND child is a command line'], ['or', 0, 'Then it shouts at every letter that is opened'], ['but', 0, 'Computers do not know "but"']] },
    { hint: 'The printer program of the clinic also does that, and it is harmless. How is this block called?', accept: ['known'], why: 'and not known: except for what we know' },
    { hint: 'How bad is it if this rule shouts?', options: [['high', 1, 'It hardly ever happens in normal life'], ['low', 0, 'Then nobody looks before lunch'], ['informational', 0, 'That would be: just so you know']] },
  ],
  runs: [
    { ask: 'test: case of Tuesday', out: '1 match\n10:41:20  PC-XRAY-2\n  winword.exe > powershell.exe', gaps: [1, 2, 3, 4], bad: '0 matches. It would have missed Tuesday.' },
    { ask: 'test: last 30 days, all customers', out: '2 matches\n1 x Tuesday\n1 x Tabo and Timba, look at it!', gaps: [1, 2, 3, 4, 5, 6], bad: '412 matches, 410 of them printers.' },
  ],
  after: 'Two matches in 30 days. One is Tuesday. And the other one is at Tabo and Timba, last Friday, and NOBODY has seen it. Good that we wrote it. Bad that we needed it. I am on my way.',
};

export const walls: CasesJob = {
  kind: 'cases',
  id: 'sec-walls',
  title: '60,000 pesos against evil',
  who: 'sol',
  brief: 'Mabuhay Printing: one owner, one daughter, four PCs, one server. They have 60,000 pesos and are afraid of ransomware. A salesman wants to sell them a box for 400,000, with a blue light. What do you recommend instead?',
  minutes: 6,
  learn: 'sec-frame',
  rule: 'The most common ways in: stolen passwords, phishing, old software, open remote access. And if it happens anyway: they have to be able to work again the next day.',
  need: { login: 'A stolen password must not be enough', update: 'Known holes get closed', door: 'Nobody gets in from the internet', backup: 'Everything can be brought back', people: 'They know whom to call and what to look out for' },
  options: [
    ['Second factor for all accounts', 'login'],
    ['Automatic updates on everything', 'update'],
    ['Switch off Remote Desktop to the internet, use a VPN', 'door'],
    ['A backup that nobody can delete, tested once a quarter', 'backup'],
    ['One hour of training, and a number that they can call', 'people'],
    ['The box with the blue light, 400,000', ''],
    ['A new password every 30 days', ''],
    ['A poster with a hacker in a hoodie', ''],
    ['A second antivirus next to the first one', ''],
    ['Hide the name of the WiFi', ''],
  ],
  max: 5,
  noun: ['measure', 'measures'],
  why: 'Five boring things. Together they stop most of what is out there.',
  after: 'It came to 41,000. With the rest they have bought a real door for the room with the server. The salesman was a little sad. He said that the light is really very blue.',
};

export const bucket: AlertJob = {
  kind: 'alert',
  id: 'sec-bucket',
  title: 'The star in the rule',
  who: 'mika',
  brief: 'San Roque School. A storage in the cloud, and in its settings there is a star. Perhaps it is only the lunch menu. Perhaps not. Look at what is in it, and who has been there.',
  minutes: 8,
  level: 2,
  learn: 'sec-cloud',
  source: 'Cloud, storage is public',
  rows: [
    ['storage', 'sanroque-export'],
    ['who may read', '*'],
    ['since', '3 March, 16:20'],
    ['changed by', 'it-helper'],
    ['files', '1,204'],
  ],
  clues: [
    { name: 'What is in it?', key: true, show: table(['File', 'Content'], ['enrolment_2026.csv', 'names, addresses, birthdays'], ['medical_notes.pdf', 'allergies, medicines'], ['photos_id/', '1,190 pictures']) },
    { name: 'Who has been there?', key: true, show: table(['Date', 'Address', 'Files'], ['3 March', 'school', '12'], ['5 March', '203.0.113.90', '1,204'], ['5 March', '198.51.100.7', '1,204']) },
    { name: 'Why is it open?', show: chat(['it-helper', 'The printing company could not get to the photos. I set it to * for a moment, then it worked.'], ['it-helper', 'I wanted to change it back.']) },
  ],
  verdict: 'true',
  severity: 'critical',
  acts: [
    ['Close the storage right now', true, 'Every minute somebody else can take a copy.'],
    ['Save the access logs before they are deleted', true, 'They are the only ones who know who has been there.'],
    ['Tell the data protection officer of the school today: the 72 hours are running', true, 'Children, medical data, birthdays. It cannot be more sensitive.'],
    ['Delete the storage, then it never happened', false, 'It did happen. And now the evidence is gone as well.'],
    ['Wait until the printing company is finished', false, 'Two strangers have everything already. The third one does not have to.'],
  ],
  why: 'Two unknown addresses have downloaded all 1,204 files. Data of children is out in the world, because of a star.',
  after: 'Closed at 11:02. The helper is 19 years old and has not slept. I told him about my own star, in 2017. And then we built a rule: if somebody types a star, a person has to press a second button.',
};

const F = (time: string, src: string, dst: string, mb: string, what: string): LogRow => ({ time, src, dst, mb, what });
export const final: ChainJob = {
  kind: 'chain',
  id: 'sec-final',
  title: 'The quiet one',
  who: 'mika',
  brief: 'Your rule has found something at Tabo and Timba. Last Friday, and nobody has seen it. First look at the alert, then find out where he has been in the meantime, and then write it down for Sir Ernesto. He does not like long letters.',
  minutes: 32,
  due: 120,
  level: 3,
  learn: 'sec-path',
  parts: [
    {
      kind: 'alert',
      id: 'sec-final-1',
      title: 'Seven days late',
      who: 'mika',
      brief: 'PC of Berto, sales. Excel started a command line. Last Friday, 17:52. Is he still in there?',
      minutes: 9,
      source: 'Rule "Office starts a command line", looked at afterwards',
      rows: [
        ['device', 'TIMBA-LT-11, Berto'],
        ['time', 'Fri 6 March, 17:52'],
        ['parent', 'excel.exe "fair-visitors.xlsm"'],
        ['child', 'cmd.exe'],
      ],
      clues: [
        { name: 'What happened after that?', key: true, show: term('excel.exe  "fair-visitors.xlsm"', '  cmd.exe', '    schtasks /create  "TimbaUpdate"  every 60 min', '      sync-helper.exe', '        connects to 198.51.100.77 every hour, until today') },
        { name: 'Does the IT of Timba know "TimbaUpdate"?', key: true, show: chat(['You', 'Did you set up a task called TimbaUpdate?'], ['Marge', 'No. Our updates run on Wednesdays, and they are not called that.']) },
        { name: 'Where did Berto get the file?', show: note('Call with Berto', { File: 'from a nice man at the fair, on a USB stick', Content: 'a list of visitors, really', Macro: '"It asked if I want to activate something. Sure"' }) },
      ],
      verdict: 'true',
      severity: 'high',
      acts: [
        ['Isolate TIMBA-LT-11, leave it on', true, 'After seven days one more minute does not matter. Yes, it does.'],
        ['Block 198.51.100.77 for everybody, and look who else talks to it', true, 'Berto may not be the only one.'],
        ['Delete only the task "TimbaUpdate"', false, 'sync-helper.exe is still running.'],
        ['Tell Berto that it is his fault', false, 'He was at a fair and was friendly. Tell him what he will notice next time.'],
      ],
      why: 'A macro set up a task that calls a known control server every hour. For seven days.',
    },
    {
      kind: 'logs',
      id: 'sec-final-2',
      title: 'Where has he been?',
      who: 'mika',
      brief: 'The firewall and the logins of the week. He sat on the laptop of Berto. 10.31.1.11. Where did he go from there, and what did he take with him?',
      minutes: 10,
      fields: ['src', 'dst', 'mb', 'what'],
      rows: [
        F('Fri 17:55', '10.31.1.11', '198.51.100.77', '1', 'https'),
        F('Fri 18:55', '10.31.1.11', '198.51.100.77', '1', 'https'),
        F('Mon 02:10', '10.31.1.11', '10.31.0.0/16', '0', 'knocks on 240 devices'),
        F('Mon 09:01', '10.31.1.14', '10.31.0.20', '12', 'file share'),
        F('Tue 02:12', '10.31.1.11', '10.31.0.20', '0', 'login fail, ernesto'),
        F('Tue 02:13', '10.31.1.11', '10.31.0.20', '0', 'login ok, scan-user'),
        F('Tue 02:20', '10.31.0.20', '10.31.1.11', '3,400', 'file share'),
        F('Wed 01:00', '10.31.0.20', '10.31.0.9', '80,000', 'backup'),
        F('Wed 02:30', '10.31.1.11', '198.51.100.77', '3,400', 'https'),
        F('Thu 10:15', '10.31.1.14', '10.31.0.20', '30', 'file share'),
        F('Thu 11:55', '10.31.1.11', '198.51.100.77', '1', 'https'),
      ],
      goals: [
        { text: 'On which day did he begin to look around in the network?', is: ['monday', 'mon', 'mon 02:10'], hint: 'src=10.31.1.11: he knocks on many devices.', why: 'Monday, 2:10 at night. He waited over the weekend' },
        { text: 'With which account did he get into the server 10.31.0.20?', is: ['scan-user', 'scan user'], hint: 'login ok, at night.', why: 'scan-user, the account of the copier. With the password "scan"' },
        { text: 'How many MB did he carry outside on Wednesday?', is: ['3400', '3,400', '3,400 MB', '3400 MB'], hint: 'dst=198.51.100.77 on Wednesday.', why: '3,400 MB. Exactly as much as he had taken from the server the night before' },
        { text: 'On Wednesday at 1:00 there are 80,000 MB. Is that him as well? yes or no', is: ['no', 'n', 'hindi'], hint: 'What stands in the last column?', why: 'That is the backup, like every night. The biggest number is not always the bad one' },
      ],
    },
    {
      kind: 'write',
      id: 'sec-final-3',
      title: 'For Sir Ernesto, one page',
      who: 'sol',
      brief: 'He will read it standing up, with his glasses on his forehead. What happened, how bad, what does he have to decide?',
      minutes: 6,
      medium: 'report',
      to: 'Ernesto Tabo',
      slots: [
        {
          ask: 'In short',
          options: [
            ['From 6 to 12 March a stranger was in your network. He copied 3.4 GB from the file server. Today at 13:20 we locked him out. The business was never standing still.', 1, 'Since when, what, over, and how it looks today.'],
            ['There was a multi-stage compromise via a macro-enabled document.', 0.1, 'The glasses stay on his forehead.'],
            ['Everything is under control again.', 0.3, 'Again? What was it?'],
          ],
        },
        {
          ask: 'How did he get in?',
          options: [
            ['Through a file on a USB stick from the fair. And then further through the account of the copier, whose password was very easy.', 1, 'Understandable, without a name. And the copier is the real problem.'],
            ['Berto plugged in a USB stick.', 0.2, 'Now there is one single guilty person, and nothing changes.'],
            ['Through a sophisticated attack.', 0.1, 'The password was "scan".'],
          ],
        },
        {
          ask: 'What does he have to decide?',
          options: [
            ['1. Today: does the data protection officer report it? In the 3.4 GB there were copies of IDs. 2. This week: second factor and new passwords for all service accounts, 2 days, Marge does it.', 1, 'Two decisions, with a time. He can sign that standing up.'],
            ['We recommend a holistic security strategy.', 0, 'He is putting his glasses back into the case.'],
            ['Nothing for the moment.', 0.1, 'The 72 hours are running.'],
          ],
        },
      ],
    },
  ],
  after: 'Sir Ernesto signed it standing up. Then he asked who found it. Sol said: "A rule." And he said: "Then give the rule a raise." Mika has laughed so much that Bantay woke up. By the way: it was YOUR rule.',
};

/* ------------------------------------------------- when it gets quiet */

export const backup: CountJob = {
  kind: 'count',
  id: 'sec-backup',
  title: 'And how long would it take?',
  who: 'sol',
  brief: 'Dr. Salonga says: "We have a backup, so nothing can happen to us." I would like to answer her with numbers. If everything is locked on Wednesday at 5 PM: how much is gone, and when can she work again?',
  minutes: 7,
  learn: 'sec-backup',
  paper: { look: 'note', head: 'Klinika Mabuti', rows: [['Backup', 'every night at 1:00'], ['Amount', '1,800 GB'], ['Speed when loading back', '150 GB per hour'], ['Before that: clean and reinstall', '10 hours'], ['After that: check', '2 hours'], ['One day without work', 'costs 90,000 pesos']] },
  asks: [
    { q: 'Locked at 17:00, last backup at 1:00. How many hours of work are gone?', is: 16, unit: 'hours', hint: 'From 1:00 to 17:00.', why: '16 hours. Everything that was typed in on this day' },
    { q: 'How many hours does the loading back take?', is: 12, unit: 'hours', hint: '1,800 divided by 150.', why: '1,800 / 150 = 12 hours' },
    { q: 'And altogether, with cleaning and checking?', is: 24, unit: 'hours', hint: '10 + 12 + 2.', why: '10 + 12 + 2 = 24 hours, if nothing goes wrong. Plan for twice that' },
    { q: 'If it takes two days: what does that cost?', is: 180000, unit: 'pesos', hint: '2 x 90,000.', why: '180,000 pesos. The disk with the lock against deleting costs 25,000' },
  ],
  after: 'She has looked at the paper for a long time. Then she said: "And if I save every four hours?" Now we are talking.',
};

const T = (host: string, service: string, count: string, path: string, since: string): LogRow => ({ time: since, host, service, count, path });
export const huntJob: LogsJob = {
  kind: 'logs',
  id: 'sec-hunt',
  title: 'Nothing is shouting. Go and look',
  who: 'mika',
  brief: 'A quiet hour. Let us hunt! My suspicion: somebody has left something behind so that he can come back. I have listed all services at our customers and counted on how many PCs each of them runs. Look at the rare ones.',
  minutes: 8,
  level: 3,
  learn: 'sec-hunt',
  fields: ['service', 'count', 'host', 'path'],
  rows: [
    T('all', 'Spooler', '412', 'C:\\Windows\\System32\\spoolsv.exe', '2021'),
    T('all', 'WindowsUpdate', '412', 'C:\\Windows\\System32\\svchost.exe', '2021'),
    T('all', 'BantaySensor', '409', 'C:\\Program Files\\Bantay\\sensor.exe', '2024'),
    T('clinic', 'KlinikaBooking', '34', 'C:\\Program Files\\Booking\\srv.exe', '2023'),
    T('suki', 'CashDesk', '88', 'C:\\Program Files\\Suki\\cash.exe', '2022'),
    T('timba', 'LabelPrinter', '6', 'C:\\Program Files\\Label\\lp.exe', '2020'),
    T('PC-ACC-2', 'WindowsUpdater32', '1', 'C:\\Users\\Public\\wu32.exe', '2 March'),
    T('SRV-FILES', 'NightlyBackup', '1', 'C:\\Program Files\\Backup\\nb.exe', '2019'),
    T('baon', 'KitchenScreen', '3', 'C:\\Program Files\\Baon\\ks.exe', '2025'),
  ],
  goals: [
    { text: 'How many services exist on only one single computer?', is: ['2', 'two'], hint: 'count=1', why: 'NightlyBackup and WindowsUpdater32' },
    { text: 'One of the two is fine: a server that does the backup. Which one is strange?', is: ['WindowsUpdater32', 'windowsupdater32', 'windows updater 32'], hint: 'Look at the path. Where do real programs live?', why: 'Windows does not call itself that. And C:\\Users\\Public is a folder in which everybody may write' },
    { text: 'On which PC is it?', is: ['PC-ACC-2', 'pc acc 2', 'acc-2'], hint: 'The same row, column "host".', why: 'PC-ACC-2. Bookkeeping, of all places' },
    { text: 'BantaySensor should be on all 412. On how many is our sensor missing?', is: ['3', 'three'], hint: '412 minus 409.', why: 'Three PCs that we do not see. We have to look at them today as well. Perhaps somebody switched it off on purpose' },
  ],
  after: 'You see? Nothing had shouted. And now we have a visitor in the bookkeeping and three blind spots. This is my favorite hour of the week. Bantay thinks so too, he gets biscuits while we do it.',
};

export const deep: StoryJob = {
  kind: 'story',
  id: 'sec-deep',
  title: 'The boss in the video call',
  who: 'sol',
  brief: 'Faye from Suki has called. She was in a video meeting with Ruben and two people from the bank. Ruben wanted her to approve a payment. She says that he looked like Ruben, sounded like Ruben, and still something was odd. She is sitting in a corner now and does not know what to do.',
  minutes: 7,
  level: 2,
  learn: 'sec-think',
  start: 'a',
  nodes: {
    a: {
      text: 'Faye whispers: "The meeting is still going on. They are waiting for my click. Three million." What do you tell her?',
      options: [
        { say: '"Do not click on anything. Say that your connection is bad, and leave. You may do that. Always"', to: 'b', good: 1, why: 'Out of the pressure. Nobody can blame her for a bad connection.' },
        { say: '"Ask him something that only Ruben knows"', to: 'b', good: 0.6, why: 'A good idea. But every minute in there is a minute of pressure. Out first.' },
        { say: '"Look if his mouth moves strangely"', to: 'b', good: 0.2, why: 'Last year that still helped sometimes. Do not rely on it.' },
      ],
    },
    b: {
      text: '"I am out. And now? What if it WAS Ruben? He hates it when somebody hangs up on him."',
      options: [
        { say: '"Call him at his own number. The one that you have had for years. I will stay on the line"', to: 'c', good: 1, why: 'Another way, one that she chooses herself. Then we know it.' },
        { say: '"Write to him in the same chat"', to: 'c', good: 0.1, why: 'The chat belongs to whoever set up the meeting.' },
        { say: '"Then you will have to live with that"', to: 'c', good: 0, why: 'She is sitting in a corner with three million on her shoulders.' },
      ],
    },
    c: {
      text: 'Ruben picks up. In the background a rooster. He is at his mother\'s. "What meeting?" Faye is silent. Then she begins to cry. What do you say?',
      options: [
        { say: '"Faye, you have just saved three million, because you trusted your feeling. Ruben, she did everything right"', to: 'd', good: 1, why: 'He should hear that. From somebody else. While she is listening.' },
        { say: '"So it was a fake. As I had suspected"', to: 'd', good: 0.2, why: 'It is not about you at the moment.' },
        { say: '"Now quickly write a report"', to: 'd', good: 0.3, why: 'In ten minutes. First breathe.' },
      ],
    },
    d: {
      text: 'Ruben: "How do they know my face?" You think of the 40 videos on the page of Suki. What do you suggest to the two of them?',
      options: [
        { say: '"Leave the videos. But from today on: payments over 100,000 need a call back and a second person. No matter who is asking, and how he looks"', good: 1, why: 'You cannot hide a face. But you can build a rule that does not care about faces.' },
        { say: '"Delete all videos"', good: 0.3, why: 'They have copies. And Ruben likes his videos.' },
        { say: '"Buy a program that recognizes fakes"', good: 0.4, why: 'There are some. They win some, they lose some. The rule always wins.' },
      ],
    },
  },
  after: 'Ruben has given Faye a week off. And a mango tree. A real one, with roots. It is standing in the office now and blocks the fire exit. We will have to talk about that as well.',
};

export const tune: HuntJob = {
  kind: 'hunt',
  id: 'sec-tune',
  title: 'Exceptions that nobody remembers',
  who: 'dax',
  brief: 'Every rule has exceptions, "because it was too loud". Nobody ever looks at them again. I have printed them all out. Which ones are so wide that a truck fits through?',
  minutes: 6,
  level: 2,
  learn: 'sec-tune',
  ask: 'Four exceptions have to go today. Tap them.',
  lines: [
    'Port scan: not from 10.31.4.9, Mondays 6 to 8. Reason: our scanner',
    'Night login: not for the group "Customer care, nights". Reason: night shift',
    'PowerShell: never. Reason: "annoying", 2022',
    'New admin: not if created by "marge.adm". Reason: she is allowed to',
    'Big upload: not for BACKUP-SRV to 10.4.0.20, 1 to 3 AM',
    'Login from abroad: not for * . Reason: "Ana was at a fair"',
    'Encrypted files: not in the folder C:\\Users. Reason: too many alerts',
    'Failed logins: not under 5 in 10 minutes. Reason: Mondays',
  ],
  wrong: [
    { at: 2, why: 'Never, for anybody. The most important tool of attackers, and we look away.' },
    { at: 3, why: 'And if somebody steals exactly her account? That has happened, by the way.' },
    { at: 5, why: 'Ana was at the fair for four days. The star has been there for months, for everybody.' },
    { at: 6, why: 'In C:\\Users lie the files of all people. That is where ransomware begins.' },
  ],
  after: 'Four trucks. And the one with Ana was from ME. I wanted to take it out on Friday. I did not say which Friday. From now on every exception gets an end date.',
};

export const query: BlankJob = {
  kind: 'blank',
  id: 'sec-query',
  title: 'From a million lines to one name',
  who: 'mika',
  brief: 'On our third floor somebody has probably got in with a sprayed password. Here is my search. I spilled coffee over it, and now there are holes. Complete it, before the next customer calls.',
  minutes: 8,
  level: 2,
  learn: 'sec-query',
  lang: 'Search',
  file: 'spray.txt',
  code: '# 1. One address, many different users\nindex=logins customer=floor3 {{1}}=fail earliest=-24h\n| stats distinct_count({{2}}) as users by src\n| where users {{3}} 5\n| sort - users\n\n# 2. Did this address get in anywhere?\nindex=logins src=203.0.113.66 result={{4}}\n| table _time, user, agent\n\n# 3. And what did this account do then?\nindex=* user={{5}} earliest="14:02"\n| sort _time',
  gaps: [
    { hint: 'The field that says if it worked', accept: ['result'], why: 'result=fail: only the failed ones' },
    { hint: 'What do you want to count? Different ...', options: [['user', 1, 'Many different users from one address'], ['src', 0, 'That is what you group by already'], ['password', 0, 'It hopefully does not stand in there']] },
    { hint: 'More than five', options: [['>', 1, 'Whoever only mistyped his own name has one'], ['<', 0, 'Then you get all the harmless ones'], ['=', 0, 'Exactly five? And with eight you look away?']] },
    { hint: 'Now only the ones that worked', accept: ['success', 'ok'], why: 'After a hundred times "no", the single "yes" counts' },
    { hint: 'Search no. 2 has found somebody. Look at what came out of it', options: [['f.diaz', 1, 'The account that he got into'], ['k.tan', 0, 'He only mistyped, from the office'], ['*', 0, 'Then you see everybody, again a million lines']] },
  ],
  runs: [
    { ask: 'search 1', out: 'src             users\n203.0.113.66       38\n198.51.100.7        9', gaps: [1, 2, 3], bad: '0 results, or far too many. Read the hint of the gap that is marked.' },
    { ask: 'search 2', out: '_time     user     agent\n14:02:36  f.diaz   python\n14:09:12  f.diaz   Firefox', gaps: [4], bad: 'No results.' },
    { ask: 'search 3', out: '14:09  login ok\n14:11  new mail rule "del"\n14:15  opened: customers.xlsx', gaps: [5], bad: 'The wrong person. Or everybody.' },
  ],
  after: '38 users, one hit, and at 14:15 the customer list. Three searches, forty seconds. The coffee is still warm. What is left of it.',
};

export const thesis: AlertJob = {
  kind: 'alert',
  id: 'sec-thesis',
  title: '"Ransomware" on a USB stick',
  who: 'dax',
  brief: 'San Roque School. The machine has found the word "ransomware" and is beside itself. Let us see if there is more to it than a word.',
  minutes: 5,
  learn: 'sec-triage',
  source: 'Antivirus, keyword rule',
  rows: [
    ['device', 'PC-LIBRARY-3'],
    ['file', 'E:\\Ransomware_FINAL_final2.docx'],
    ['time', '15:20'],
    ['rule', 'File name contains "ransomware"'],
  ],
  clues: [
    { name: 'What is in the file?', key: true, show: note('Ransomware_FINAL_final2.docx', { Title: 'Ransomware and small businesses in Laguna', By: 'Grade 12, research paper', Macros: 'none', Pages: '24' }) },
    { name: 'What does the scan of the content say?', key: true, show: table(['Check', 'Result'], ['Known malware', 'no'], ['Macros', 'none'], ['Programs started', 'none']) },
    { name: 'Were there other alerts on this PC?', show: table(['Date', 'Alert'], ['last week', '"Trojan" in "Trojan_War_Homer.pptx"']) },
  ],
  verdict: 'false',
  acts: [
    ['Close it as a false alarm', true, 'A Word file without macros, with 24 pages of text.'],
    ['Suggest: the rule should look at the content, not at the name', true, 'Otherwise next week we will arrest Homer.'],
    ['Isolate the PC in the library', false, 'Three pupils are waiting for it. It is the day before the deadline.'],
    ['Delete the file', false, 'You have just deleted a grade. On the day before the deadline.'],
  ],
  why: 'A research paper about ransomware. The rule only reads file names.',
  after: 'I read it, by the way. The whole thing. It is really good! I have written to the school if she would like to do an internship with us. She has asked if there is a dog.',
};

export const admin: AlertJob = {
  kind: 'alert',
  id: 'sec-admin',
  title: 'A new administrator at ten at night',
  who: 'dax',
  brief: 'At Bukid Fresh Eggs somebody has been made an administrator. At 22:10. On a server. That can be the end, or an ordinary Tuesday. Find out which one of them it is.',
  minutes: 7,
  learn: 'sec-normal',
  source: 'Windows, event 4732',
  rows: [
    ['server', 'EGGS-SRV-1'],
    ['event', '4732, added to Administrators'],
    ['who', 'lito.adm'],
    ['by whom', 'marge.adm'],
    ['time', 'Tue, 22:10'],
  ],
  clues: [
    { name: 'Changes at this customer', key: true, show: note('Change 2304', { What: 'Move the server to new hardware', When: 'Tuesday, 21:00 to 23:30', Who: 'Marge and Lito, 8th floor', 'Approved by': 'Farm manager' }) },
    { name: 'From where did marge.adm work?', key: true, show: table(['Field', 'Value'], ['Address', 'our 8th floor'], ['Device', 'her laptop, known'], ['Second factor', 'security key']) },
    { name: 'What did lito.adm do?', show: table(['Time', 'What'], ['22:14', 'login at the server room'], ['22:20', 'copied the disk, as planned'], ['22:41', 'photo of a chicken, sent to Marge']) },
  ],
  verdict: 'benign',
  acts: [
    ['Close it, with the number of the change', true, 'Change 2304. With this number everybody can understand it in a year.'],
    ['Ask tomorrow if lito.adm still needs the rights', true, 'For the move, yes. For ever, no.'],
    ['Lock both accounts', false, 'In the middle of the move, with an open server and 4,000 chickens.'],
    ['Set all night work to "ignore"', false, 'The next one at ten at night may not have a number.'],
  ],
  why: 'A planned move, approved, from a known device with a security key.',
  after: 'An ordinary Tuesday. They announced it, and we looked. This is how I like it. The chicken is called Beyonce, by the way. She has a file with us now.',
};

export const usb: StoryJob = {
  kind: 'story',
  id: 'sec-usb',
  title: 'A present in the parking lot',
  who: 'f:Lina Tan',
  brief: 'Hello, I am the intern at the clinic. I have found a USB stick in the parking lot. It says "Salaries 2026" on it. I wanted to look whose it is, so that I can give it back. But then I thought I would rather ask.',
  minutes: 6,
  learn: 'sec-people',
  start: 'a',
  nodes: {
    a: {
      text: 'She has the stick in her hand and is standing in front of her PC. What do you say?',
      options: [
        { say: '"Very good that you are asking. Please do not plug it in. Put it into an envelope and write down where and when you found it"', to: 'b', good: 1, why: 'She did the most important thing: she asked. Now it is evidence.' },
        { say: '"Plug it in, then we will see what it is"', to: 'c', good: 0, why: 'That is exactly what the person hopes who put it there.' },
        { say: '"Throw it away"', to: 'b', good: 0.5, why: 'Safe. But then we do not know if there are more lying around, and what is on it.' },
      ],
    },
    b: {
      text: '"But what if somebody has really lost it? With all the salaries?" What do you think?',
      options: [
        { say: '"Then he will ask for it at the reception. And why does it say exactly what makes everybody curious?"', to: 'd', good: 1, why: '"Salaries 2026". Nobody writes that on it. Unless you are supposed to look.' },
        { say: '"Then it is his own fault"', to: 'd', good: 0.2, why: 'Perhaps. But she wanted to help. Show her why it is suspicious.' },
        { say: '"Salaries are boring"', to: 'd', good: 0.1, why: 'Nobody in the world thinks so.' },
      ],
    },
    c: {
      clock: 'Eight seconds later',
      text: '"A black window came up for a moment, and then it was gone. Is that bad?" On your screen a red box appears.',
      options: [
        { say: '"Thank you for telling me at once. Pull out the network cable now, but leave the PC on. It was my mistake, not yours"', to: 'd', good: 0.8, why: 'You said it, so you take it on yourself. And the cable is out.' },
        { say: '"Why did you plug it in?"', to: 'd', good: 0, why: 'Because you told her to.' },
      ],
    },
    d: {
      text: 'You ask at the reception. Three more sticks have been found today, all with the same label. What do you do?',
      options: [
        { say: 'Collect all of them, look at one of them on a PC without a network, and warn everybody in the building in two sentences, with a photo', good: 1, why: 'Four sticks are not lost property. That is an attack with a sense of humor.' },
        { say: 'Write a mail: "Lost something?"', good: 0.1, why: 'And then everybody comes and gets one.' },
        { say: 'Switch off all USB sockets, and that is it', good: 0.5, why: 'A good idea for next week. But today people have to know it.' },
      ],
    },
  },
  after: 'On all four there was the same program. It would have opened a door. Lina has got a mango and a sticker: "I ask first". She has stuck it on her laptop. Dr. Salonga wants one, too.',
};

export const MORE = { ransom, web, patch, breach, dog, rights, rule: ruleJob, walls, bucket, final, backup, hunt: huntJob, deep, tune, query, thesis, admin, usb };
