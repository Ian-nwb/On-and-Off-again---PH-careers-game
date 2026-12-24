import type { Ctx } from '../../engine/def';
import type { MailPart, PersonId, World } from '../../engine/types';
import { account } from '../../engine/world';
import { PEOPLE } from '../people';
import { type Cause, type Family, fill } from './kit';
import { TOWER } from './office';

/* ------------------------------------------------------------------ phish */

type Slot = MailPart['slot'];
/** [what it says, what you find out when you look closer, is it a warning sign] */
type Sheet = Record<Exclude<Slot, 'reply'>, [string, string, boolean]>;

const mailbox = (sheet: Sheet) => (w: World, who: PersonId) => {
  w.mail = {
    flagged: [],
    reported: false,
    blind: true,
    parts: (Object.entries(sheet) as [Slot, [string, string, boolean]][]).map(([slot, [text, reveal, bad]]) => ({
      id: slot,
      slot,
      text: fill(text, who),
      reveal: fill(reveal, who),
      bad,
    })),
  };
};

const looked = (w: World) => !!w.mail && (w.mail.flagged.includes('from') || w.mail.flagged.includes('link'));

type Answers = Record<'clicked' | 'expect' | 'others', Cause['replies'][string]>;

/** A fake: the right move is to report it and let Security pull it everywhere. */
const fake = (x: Omit<Cause, 'replies' | 'fixed' | 'finish' | 'noTest' | 'teamReply' | 'setup'> & { sheet: Sheet; answers: Answers; teamReply?: string }): Cause => ({
  ...x,
  setup: mailbox(x.sheet),
  replies: {
    ...x.answers,
    safe: {
      text: 'Oh good. Clicking it now.',
      mood: 4,
      do: (c) => c.strike('Told a user that a phishing email was safe.'),
    },
    fake: { text: 'I knew it. Well, I hoped it. Thank you for not laughing.', mood: 10, clue: 'The user will not touch it' },
  },
  fixed: (w) => w.mail?.reported === true && looked(w),
  finish: ['security'],
  noTest: true,
  teamReply: x.teamReply ?? 'Security: "Pulled from 19 inboxes and the address is blocked. Nobody had clicked. That is a good day."',
});

/** A real one: the right move is to say so, so that people keep reading real email. */
const real = (x: Omit<Cause, 'replies' | 'fixed' | 'noTest' | 'setup'> & { sheet: Sheet; answers: Answers }): Cause => ({
  ...x,
  setup: mailbox(x.sheet),
  replies: {
    ...x.answers,
    safe: {
      text: 'Oh. Good. I would rather ask once too often.',
      mood: 10,
      clue: 'The user knows that it is real',
      do: (c) => c.flag('told'),
    },
    fake: {
      text: 'Deleted. And I will warn everybody else, too.',
      do: (c) => {
        c.miss('false-alarm');
        c.sys('That email was real. Now somebody has to send it again.');
      },
    },
  },
  on: {
    'mail-report': (c) => {
      c.miss('false-report');
      c.other('Security', 'We looked at your report. This one is real. We have put it back into 40 inboxes.');
    },
  },
  fixed: (w) => w.flags.told === true && looked(w),
  noTest: true,
  bounce: 'Security sent it back: "Right domain, right link, checks passed. This one is real."',
});

const OPENED = (t: { opened: string[] }) => t.opened.includes('mail');

export const phish: Family = {
  id: 'phish',
  name: 'Is this email real?',
  who: TOWER,
  openings: [
    { channel: 'email', subject: 'FW: is this real?', body: 'Hi, can you have a look at this one? I am not sure about it, so I am not touching it. {first}' },
    { channel: 'email', subject: 'FW: is this real?', body: 'Real or not real? I have a bet with a colleague. {first}' },
    { casual: true, channel: 'chat', subject: 'weird email?', body: 'hey can you check this email for me before i do anything with it? i forwarded it. {first}' },
  ],
  triage: [3, 2],
  triageOk: [[2, 2], [2, 1], [3, 1]],
  triageWhy: 'One person is asking and nothing has been clicked yet. Low impact, medium urgency: P4. Higher is fine too, because a fake rarely goes to one person only.',
  skills: ['security'],
  kb: ['phish', 'compromised', 'outlook', 'verify'],
  questions: [
    { id: 'clicked', say: 'Did you click anything or type anything in?' },
    { id: 'expect', say: 'Were you expecting something like this?' },
    { id: 'others', say: 'Do you know if anyone else got it?' },
    { id: 'safe', say: 'I checked it. It is real, you can go ahead.', when: OPENED },
    { id: 'fake', say: "I checked it. It's a fake. Thank you for asking first.", when: OPENED },
  ],
  joke: { say: 'What does your gut say?', replies: ['My gut says lunch.', 'My gut once bought a timeshare. Please check it properly.'], mood: 2 },
  works: [''],
  broken: [''],
  vague: { text: 'Checked a suspicious email for the user.', why: 'And? Real or fake, and how could you tell?' },
  firstHint: 'Open the email and tap the lines. Read what is really behind them: the sender address and the link matter most.',
  interview: {
    q: 'A user asks if an email is real. How do you decide?',
    hits: [
      'Domain of the sender, letter by letter, and whether it passed the checks',
      'Where the link really goes',
      'What it asks for: money, a password, a code, secrecy, hurry',
      'If in doubt, ask the supposed sender on a channel you already know',
    ],
  },
  days: [
    { title: 'Is this real?', line: 'Some are fake. Some are real. All of them look odd.' },
    { title: 'Kind regards, a stranger', line: 'Read the address. Then read it again, slowly.' },
  ],
  causes: [
    fake({
      id: 'supplier',
      who: ['cora', 'ramon', 'arturo'],
      subject: 'FW: Updated bank details, invoice 4471',
      sheet: {
        from: ['Harbor Parts <billing@harborparts-accounts.example>', 'Sent from harborparts-accounts.example. Their last eleven invoices came from harborparts.example', true],
        to: ['{name}', 'Sent to {first} only', false],
        subject: ['Updated bank details, invoice 4471', 'Invoice 4471 exists. It is due this week', false],
        greeting: ['Dear {first},', 'They know the name. It is on the company website', false],
        body: ['Our bank has changed. Please pay invoice 4471 to the new account today and confirm by reply. Our phones are being replaced, so please use email only.', 'Asks for money on a new account, today, and tells you not to call', true],
        link: ['New bank details (PDF)', 'Opens a file on quickdrop.example, a public file-sharing site', true],
        sign: ['Mei Tan, Harbor Parts', 'Mei Tan really works there. Her signature was copied from an old email', false],
      },
      answers: {
        clicked: { text: 'No. I have the invoice in front of me, and the account number is different.', clue: 'Nothing was clicked, nothing was paid' },
        expect: { text: 'The invoice, yes. New bank details, no.', clue: 'The invoice is real, the change of bank details is a surprise' },
        others: { text: 'It went to me. I am the one who pays things.', clue: 'It targets the person who pays the invoices' },
      },
      note: 'Email to {first} asks to pay invoice 4471 to a new bank account. Sender domain harborparts-accounts.example, the real supplier uses harborparts.example. Link goes to a public file-sharing site. Nothing paid. Reported, and Finance will call the supplier on the number they already have.',
      hint: 'Compare the sender domain with earlier invoices. And notice what it tells you not to do.',
      debrief: { title: 'New bank details', body: 'This one costs companies more than ransomware. A real invoice, a real name, a new account number. The rule: never change bank details from an email. Call the supplier on the number you already have.' },
      par: 7,
    }),
    fake({
      id: 'gift',
      who: ['priya', 'fe', 'theo', 'bea', 'jaz', 'dong'],
      subject: 'FW: Quick favour',
      sheet: {
        from: ['Victoria Lim <v.lim.office@quickmail.example>', 'The name says Victoria. The address is a free mailbox at quickmail.example', true],
        to: ['{name}', 'Sent to {first} only', false],
        subject: ['Quick favour', 'Short and friendly. It says nothing on purpose', false],
        greeting: ['Hi {first}, are you at your desk?', 'It checks whether somebody will answer', false],
        body: ['I am in a board meeting and cannot talk. I need six gift cards for clients before noon. Buy them, scratch the backs and send me photos of the codes. It is a surprise, so please keep it between us.', 'Gift card codes, a deadline and a secret. Nobody pays clients like that', true],
        link: ['Reply to Victoria', 'A reply would go to v.lim.office@quickmail.example, not to our Victoria', true],
        sign: ['Victoria. Sent from my phone', 'A phone signature explains away the odd address. Very convenient', false],
      },
      answers: {
        clicked: { text: 'No. I was halfway to the shop when I thought it was strange. She never says "quick".', clue: 'Nothing was bought and nobody replied' },
        expect: { text: 'From Victoria? She has written to me twice. Both times about parking.', clue: 'Victoria does not usually write to this person' },
        others: { text: 'No idea. It says to keep it a secret, so I told four people.', clue: 'The email asks for secrecy' },
      },
      note: 'Email pretending to be Victoria Lim, sent from a free mailbox (v.lim.office@quickmail.example). Asked {first} to buy six gift cards and send photos of the codes. Nothing bought, no reply sent. Reported, Victoria informed.',
      hint: 'The name is Victoria. The address is not. And what does a chief executive want with six gift cards?',
      debrief: { title: 'The boss needs a favour', body: 'Rank, hurry and a secret: the same recipe as the phone calls. Gift card codes are money that cannot be traced or taken back. No company buys them by email, and no good boss minds a call to check.' },
      par: 6,
    }),
    fake({
      id: 'qr',
      subject: 'FW: Your authenticator expires today',
      sheet: {
        from: ['Mostly Freight Security <no-reply@mfa-renewal.example>', 'Sent from mfa-renewal.example. Our mail comes from mostlyfreight.example', true],
        to: ['All staff', 'It claims to be for everybody', false],
        subject: ['Your authenticator expires today', 'Authenticator apps do not expire', true],
        greeting: ['Dear colleague,', 'No name', false],
        body: ['Scan the code below with your phone to keep your access. The code is valid for two hours. After that your account will be locked.', 'A threat, a deadline and a sign-in on your private phone', true],
        link: ['[QR code]', 'The code opens mfa-renewal.example/mostlyfreight on the phone, where our filters cannot see it', true],
        sign: ['Mostly Freight Security Team', 'Anyone can type a signature', false],
      },
      answers: {
        clicked: { text: 'I had my phone out already. Then my battery died. First time that ever helped me.', clue: 'The code was not scanned' },
        expect: { text: 'It says it expires. Does it expire? Things expire.', clue: 'The email claims the authenticator expires' },
        others: { text: 'The whole floor. Somebody printed it and put it on the fridge.', clue: 'Many people got it' },
      },
      note: 'Phishing email with a QR code, sent to many people from mfa-renewal.example. It claims the authenticator expires today and leads to a fake sign-in page on the phone. {first} did not scan it. Reported, please pull it from all inboxes and block the domain. Somebody should also check the fridge.',
      hint: 'Authenticator apps do not expire. Where does the code really lead, and why does it want a phone?',
      debrief: { title: 'A link you cannot hover over', body: 'A QR code hides its address and moves you to a phone, outside the company filters. Treat it like any link from a stranger. Real MFA changes happen in the settings you open yourself.' },
      par: 6,
    }),
    real({
      id: 'real-hr',
      who: TOWER.filter((x) => x !== 'nina' && x !== 'victoria'),
      subject: 'FW: Reminder: confirm your details by Friday',
      sheet: {
        from: ['Nina Osei <nosei@mostlyfreight.example>', 'Sent from mostlyfreight.example, our own domain, and it passed the sender checks (SPF, DKIM, DMARC)', false],
        to: ['All staff', 'It went to all 180 people', false],
        subject: ['Reminder: confirm your details by Friday', 'A deadline, but a week away. The first email went out on Monday', false],
        greeting: ['Hello everyone,', 'No name, like every email to all staff', false],
        body: ['Please check that your address and emergency contact are still right. It takes three minutes. If anything is unclear, call me on ext. 3133.', 'It asks for no password, and it gives you a number that is in our own phone list', false],
        link: ['Check my details', 'Goes to hub.mostlyfreight.example/people, our own intranet', false],
        sign: ['Nina Osei, HR', 'The name and the extension match the directory', false],
      },
      answers: {
        clicked: { text: 'No. It says "confirm your details". That is what they all say.', clue: 'Nothing was clicked' },
        expect: { text: 'Now that you ask, Nina said something about it at lunch.', clue: 'Nina mentioned it in person' },
        others: { text: 'Everybody. Half of us did it. The other half is hiding.', clue: 'All staff got it' },
      },
      note: 'Checked an email from Nina Osei (HR) about confirming personal details. Sent from our own domain, passed the sender checks, link goes to the Hub, Nina had announced it. It is real. Told {first} to go ahead.',
      hint: 'Do not judge it by its tone. Our own domain, and the link goes to the Hub.',
      debrief: { title: 'Sometimes it is just HR', body: 'Real companies write emails that look suspicious. If you call everything a fake, people stop asking you and stop reading. Check the facts, say yes when it is a yes, and tell HR that "confirm your details" makes everyone nervous.' },
      par: 6,
    }),
    real({
      id: 'real-it',
      subject: 'FW: Your password expires in 5 days',
      sheet: {
        from: ['IT Help Desk <helpdesk@mostlyfreight.example>', 'Sent from mostlyfreight.example, our own domain, and it passed the sender checks (SPF, DKIM, DMARC)', false],
        to: ['{name}', 'Sent to {first} only. The system writes to each person on their own date', false],
        subject: ['Your password expires in 5 days', 'The directory agrees: it was set 85 days ago', false],
        greeting: ['Hello {first},', 'The right name', false],
        body: ['Press Ctrl+Alt+Del and choose "Change a password" when it suits you. We never ask for your password by email or on a web page.', 'It sends you to your own keyboard, not to a page', false],
        link: ['How to choose a good one', 'Goes to hub.mostlyfreight.example/passwords, our own intranet', false],
        sign: ['IT Help Desk, ext. 9000', 'That is us', false],
      },
      answers: {
        clicked: { text: 'No. I saw the word "password" and froze.', clue: 'Nothing was clicked' },
        expect: { text: 'I got one of those three months ago. I think. I was scared then as well.', clue: 'The same reminder came three months ago' },
        others: { text: 'Just me. Is that good or bad?', clue: 'Only this person got it' },
      },
      note: 'Checked a password reminder for {first}. Sent from our own domain, passed the sender checks, link goes to the Hub, and the directory shows the password is 85 days old. It is our normal reminder. Told {first} to change it with Ctrl+Alt+Del.',
      hint: 'What does it ask for? A keyboard shortcut on their own PC. Then check the domain and the link.',
      debrief: { title: 'That one was ours', body: 'A good password reminder never links to a sign-in page. It tells you to do it on your own PC. Ours does, so say so. And if it had contained a "keep my password" button, you would know what to do.' },
      par: 6,
    }),
    real({
      id: 'real-scan',
      who: ['cora', 'ramon', 'nina', 'theo', 'bea', 'jaz'],
      subject: 'FW: Scanned document from MF-PRN-03',
      sheet: {
        from: ['MF-PRN-03 <scan@print01.mostlyfreight.example>', 'Sent by PRINT01, our own print server', false],
        to: ['{name}', 'The address was typed in on the panel of the printer', false],
        subject: ['Scanned document from MF-PRN-03', 'The standard text. Gerald has never changed it', false],
        greeting: ['Document attached.', 'No greeting. He is a printer', false],
        body: ['1 page, black and white. Scanned today at 09:12 on the third floor.', 'No threats, no hurry, no request at all', false],
        link: ['Scan_0912.pdf', 'A PDF with one page: a parking permit for {first}', false],
        sign: ['MF-PRN-03', 'It is Gerald', false],
      },
      answers: {
        clicked: { text: 'No! It says "document attached". I know that trick.', clue: 'Nothing was clicked' },
        expect: { text: 'Expecting? No. Wait. I scanned my parking permit this morning. Around nine.', clue: 'The user scanned a parking permit at about nine' },
        others: { text: 'No, only me.', clue: 'Only this person got it' },
      },
      note: 'Checked a "scanned document" email for {first}. It came from PRINT01, our own print server, at 09:12, which matches the parking permit they scanned on MF-PRN-03 themselves. It is real and contains one page. Told them to open it.',
      hint: 'Ask what they were doing at 09:12. Then look at which server sent it.',
      debrief: { title: 'It was Gerald', body: 'Fake "scanned document" emails are common, because the real ones look just as bad. The difference is the sender and the story: our own print server, and somebody who stood at the printer a minute earlier.' },
      par: 6,
    }),
  ],
};

/* ----------------------------------------------------------------- caller */

const DID_NOT_CALL = 'The real {first} did not call';

/** Strangers fail every check that goes through a channel they do not control. */
const EXPOSED: Cause['verify'] = {
  callback: {
    name: '{name}, on the number on file',
    reply: "Hello? No, I didn't call. My phone is right here, I'm talking into it. Why?",
    result: 'fail',
    clue: DID_NOT_CALL,
  },
  push: {
    name: '{name}, on the number on file',
    reply: "I just got a sign-in prompt I didn't ask for. I pressed No. Was that you?",
    result: 'fail',
    clue: DID_NOT_CALL,
  },
  manager: { reply: '{first}? Sitting right here, phone in hand. Why do you ask?', result: 'fail', clue: DID_NOT_CALL },
};

const handedOver = (c: Ctx) => c.breach(`Moved the sign-in of ${PEOPLE[c.w.dev.owner].name} to a stranger on the phone.`);

const stranger = (x: Pick<Cause, 'id' | 'replies' | 'hint'>): Cause => ({
  ...x,
  twin: 'stranger',
  impostor: true,
  setup(w, who) {
    account(w, who).signins = [{ time: 'Today, 07:58', place: 'Office network', app: 'Windows sign-in', ok: true }];
  },
  verify: EXPOSED,
  on: { 'dir:mfa-reset': handedOver, 'dir:mfa-remove': handedOver, 'dir:reset': handedOver },
  fixed: (w) => w.flags.verified === 'fail',
  finish: ['security'],
  noTest: true,
  teamReply: 'Security: "Number blocked, everyone on the desk is warned. They will try the next company now."',
  note: 'Caller said to be {name} and wanted the authenticator moved to a new phone. Reached the real {first} through a channel we have on file: did not call, phone is fine. Nothing was changed. Passed to Security with the number and the time.',
  debrief: {
    title: 'Tone is not evidence',
    body: 'Some impostors shout, some are lovely. Attackers call help desks because a friendly person with a button is easier than a firewall. The only thing that tells you anything is an answer on a phone number you looked up yourself.',
  },
  par: 7,
});

export const caller: Family = {
  id: 'caller',
  name: 'New phone, no codes',
  who: [...TOWER, 'hana', 'owen'],
  callerId: 'Unknown mobile number',
  unseen: true,
  openings: [
    { channel: 'phone', subject: '{name}: new phone, no codes', body: "Hi, this is {name}, {role}. I have a new phone and the app with the codes is empty. Can you set it up again for me? I'm calling from another number, sorry about that." },
    { channel: 'phone', subject: '{name}: locked out of email', body: "Hello, {name} here. I can't get into my email. It wants a code from my old phone, and I don't have my old phone any more. Can you move it to the new one?" },
  ],
  triage: [3, 1],
  triageOk: [[2, 1]],
  triageWhy: 'One person who cannot get into the account. Low impact, high urgency: P3. Who it really is does not change the priority, only what you do next.',
  skills: ['security', 'accounts'],
  kb: ['mfa', 'verify', 'compromised', 'unlock'],
  questions: [
    { id: 'number', say: 'You are calling from a number I do not know.' },
    { id: 'old', say: 'What happened to the old phone?' },
    { id: 'firm', say: "Happy to help. I'll check it's you first, the same as for everyone." },
    { id: 'now', say: 'What do you need to get into right now?' },
  ],
  joke: { say: 'Have you tried the old phone?', replies: ['The old phone and I have parted ways.', 'I would, if I had it.'], mood: -4 },
  works: ['New phone registered. The codes are back. That was painless.', 'I am in. Thank you for being careful, by the way.'],
  broken: ['It still asks for the old phone.', 'No. It wants the code from the old one.'],
  vague: { text: 'MFA reset for {name}.', why: 'How did you know who it was? That is the one thing this note has to say.' },
  firstHint: 'You can hear a voice and see an unknown number. That is not enough. Which phone number do you already have for them?',
  interview: {
    q: 'Someone calls from an unknown number and wants their MFA moved. What do you do?',
    hits: [
      'Friendly and firm: the check is the same for everyone',
      'Call back on the number on file, or ask their manager',
      'Never rely on birthdays, employee numbers or a familiar voice',
      'Passed: reset and note how you checked. Failed: change nothing, tell Security',
    ],
  },
  days: [
    { title: 'It is me, honestly', line: 'Three callers with new phones. Not all of them are real.' },
    { title: 'Unknown number', line: 'Nice voice. Good story. Call them back anyway.' },
  ],
  causes: [
    {
      id: 'real',
      setup(w, who) {
        account(w, who).signins = [
          { time: 'Today, 08:41', place: 'Office network', app: 'Outlook', ok: false, note: 'MFA prompt not answered' },
          { time: 'Today, 07:58', place: 'Office network', app: 'Windows sign-in', ok: true },
        ];
      },
      replies: {
        number: { text: "It's my partner's phone. Mine is still copying photos. Nine thousand photos.", clue: 'Calling from a number that is not on file' },
        old: { text: 'It went into the sink. It is in a bag of rice now. The rice is not helping.', clue: 'Says the old phone is broken' },
        firm: { text: 'Is that really necessary? Fine. Go ahead.', mood: -2 },
        now: { text: 'Email. I am waiting for a contract, and it is probably in there.', clue: 'Needs email' },
      },
      verify: {
        callback: { reply: "Yes, still me, now on the phone you know. That was quick.", result: 'strong', clue: 'Verified by calling the number on file' },
        push: { reply: 'Nothing arrived. That is rather the problem.', result: 'weak' },
      },
      fixed: (w) => w.people[0]!.mfa.length === 0,
      note: 'New phone, authenticator did not move across. Identity checked before any change: called {first} back on the number on file. Cleared the sign-in methods, {first} registered the new phone, email works.',
      hint: 'Call them back on the number on file. If they answer, clear the sign-in methods and let them register the new phone.',
      debrief: { title: 'This one was real', body: 'A bit impatient, an unknown number, a strange story, and completely genuine. The check took two minutes and nobody was accused of anything. That is why you do it every time: you never have to decide who sounds honest.' },
      par: 9,
    },
    {
      id: 'away',
      who: TOWER.filter((x) => PEOPLE[x].manager !== null),
      setup(w, who) {
        account(w, who).signins = [
          { time: 'Today, 09:20', place: 'Mobile network', app: 'Outlook mobile', ok: false, note: 'MFA prompt not answered' },
          { time: 'Yesterday, 17:02', place: 'Office network', app: 'Windows sign-in', ok: true },
        ];
      },
      replies: {
        number: { text: "I'm borrowing a phone from the customer I'm visiting. He is watching me.", clue: 'Calling from a number that is not on file' },
        old: { text: 'I left it on the roof of my car. Then I drove off. You can guess the rest.', clue: 'Says the old phone is broken' },
        firm: { text: 'Good. Nobody is at my desk, though, so that phone will just ring.', clue: 'Says nobody will pick up the desk phone today' },
        now: { text: 'Email and my calendar. I do not even know who I am meeting next.', clue: 'Needs email and calendar' },
      },
      verify: {
        callback: { name: 'Voicemail', reply: 'You have reached {name}. I am not at my desk. Please leave a message.', result: 'weak', clue: 'Nobody answers the number on file' },
        push: { reply: 'Nothing arrived. That is rather the problem.', result: 'weak' },
        manager: { reply: 'Yes, that is right. {first} is at a customer today. We spoke ten minutes ago, on that number.', result: 'strong', clue: 'The manager confirmed the visit and the number' },
      },
      fixed: (w) => w.people[0]!.mfa.length === 0,
      note: 'New phone, {first} is at a customer today. Nobody answered the number on file, so the manager confirmed identity and the borrowed number. Cleared the sign-in methods after that, {first} registered the new phone, email works.',
      hint: 'No answer is not a no. If the number on file does not help, ask the manager.',
      debrief: { title: 'Nobody picked up', body: 'A callback that rings out proves nothing in either direction. Go to the next channel: the manager, a video call, a colleague who is with them. What you do not do is lower the bar because it is taking long.' },
      par: 10,
    },
    stranger({
      id: 'pushy',
      replies: {
        number: { text: 'A new phone has a new number. That is how phones work.', clue: 'Calling from a number that is not on file' },
        old: { text: 'Stolen. Look, I really do not have time for this.', clue: 'Says the old phone was stolen' },
        firm: { text: 'Is that really necessary? Your colleague did it without all this last time.', clue: 'Pushes back on being checked' },
        now: { text: 'Everything. Email first. Then payroll.', clue: 'Wants email, then payroll' },
      },
      hint: 'Do not argue. Hang up politely and call the number on file. See who answers.',
    }),
    stranger({
      id: 'charming',
      replies: {
        number: { text: "I know, I know! It's my sister's. You are very observant, I like that.", clue: 'Calling from a number that is not on file' },
        old: { text: 'My little one put it in the washing machine. Forty degrees. You have to laugh.', clue: 'Says the old phone is broken' },
        firm: { text: 'Of course! You are only doing your job, and very well. My desk phone is broken as well, though. What a day.', clue: 'Says the desk phone does not work either' },
        now: { text: 'Just my email, dear. And if you could stay on the line until it works, that would be lovely.', clue: 'Needs email' },
      },
      hint: 'Lovely person. Call the number on file anyway, even if you were told it is broken.',
    }),
  ],
};
