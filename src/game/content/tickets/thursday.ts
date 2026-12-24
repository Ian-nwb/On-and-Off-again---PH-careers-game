import type { TicketDef } from '../../engine/def';
import type { MailView, World } from '../../engine/types';
import { account } from '../../engine/world';

const mailOf = (w: World): MailView => w.mail!;

export const isThisReal: TicketDef = {
  id: 'is-this-real',
  who: 'cora',
  channel: 'email',
  subject: 'FW: FINAL NOTICE: mailbox deletion today',
  body: "Is this one real? It says my mailbox will be deleted at noon. All of Finance got it. I haven't touched it. Cora",
  kind: 'incident',
  triage: [2, 1],
  triageOk: [[2, 2]],
  triageWhy: 'A whole department got it and anyone could click next. Medium impact, high urgency: P2.',
  skills: ['security'],
  kb: ['phish', 'compromised', 'outlook', 'verify'],
  setup(w) {
    w.mail = {
      flagged: [],
      reported: false,
      parts: [
        {
          id: 'from',
          slot: 'from',
          text: 'IT Help Desk <support@mostlyfreight-helpdesk.example>',
          reveal: 'Sent from mostlyfreight-helpdesk.example, which is not our domain',
          bad: true,
        },
        { id: 'to', slot: 'to', text: 'Finance (14 people)', reveal: 'It really went to 14 people. That is a fact, not a trick', bad: false },
        {
          id: 'subject',
          slot: 'subject',
          text: 'FINAL NOTICE: mailbox deletion today',
          reveal: 'It rushes you: "final notice", "today"',
          bad: true,
        },
        { id: 'greeting', slot: 'greeting', text: 'Dear User,', reveal: 'Our own IT would know her name', bad: true },
        {
          id: 'body',
          slot: 'body',
          text: 'Your mailbox is over its limit and will be deleted at 12:00. Confirm your current password to keep it active.',
          reveal: 'It asks for her password. We never do that',
          bad: true,
        },
        {
          id: 'link',
          slot: 'link',
          text: 'Keep my mailbox',
          reveal: 'The button goes to mostlyfreight-login.example, not to our sign-in page',
          bad: true,
        },
        { id: 'sign', slot: 'sign', text: 'IT Help Desk, Mostly Freight', reveal: 'Anyone can type a signature. It proves nothing either way', bad: false },
      ],
    };
  },
  asks: [
    {
      id: 'clicked',
      say: 'Did you click the button or type anything in?',
      reply: "No. I've seen the training video. The one with the man in the hoodie.",
      clue: 'Cora did not click or type anything',
    },
    {
      id: 'others',
      say: 'Do you know if anyone else clicked?',
      reply: 'In Finance, no. Ramon is reading it out loud in a funny voice. I heard Sales got one too.',
      clue: 'Sales got the same email',
    },
    {
      id: 'thanks',
      say: 'Good catch. Sending it to us was exactly the right thing to do.',
      reply: 'Really? I felt a bit silly.',
      mood: 10,
    },
    {
      id: 'delete',
      say: 'Just delete it.',
      reply: 'Okay. And the other thirteen people?',
      mood: -5,
      do: (c) => c.miss('delete'),
    },
  ],
  fixed: (w) => mailOf(w).reported && mailOf(w).flagged.filter((id) => mailOf(w).parts.find((p) => p.id === id)?.bad).length >= 3,
  works: '',
  broken: '',
  noTest: true,
  finish: ['security'],
  teamReply: 'Security: "Pulled from 31 inboxes. One person in Sales had already clicked. Stand by."',
  notes: [
    {
      text: 'Phishing email to 14 people in Finance, 07:52, also seen in Sales. Sender domain mostlyfreight-helpdesk.example, button goes to mostlyfreight-login.example and asks for a password. Reporter did not click. Reported through the button, please pull it from all inboxes.',
      q: 'good',
      why: 'Sender, link, who got it, who clicked. Security can act on this without asking you anything.',
    },
    { text: 'Spam. Told user to delete it.', q: 'bad', why: 'It is still in thirteen other inboxes.' },
    { text: 'Suspicious email, please check.', q: 'meh', why: 'What is suspicious about it? You already did the work, so write it down.' },
  ],
  hints: [
    'Open the message and tap everything that looks wrong. Start with the address it really came from.',
    'Report it so it can be pulled from every inbox, check that she did not click, then pass it to Security.',
  ],
  debrief: {
    title: 'Report it, do not delete it',
    body: 'Deleting protects one person. Reporting lets Security pull the message from every inbox, block the link and see who already clicked. And thank the person who asked: the next one to notice should feel good about calling you.',
  },
  interview: {
    q: 'How do you spot a phishing email?',
    hits: [
      'The real sender address and domain, not the display name',
      'Where the link goes, by hovering or holding it',
      'Pressure: a deadline, a threat, a secret',
      'It asks for a password, a code or a payment',
    ],
  },
  par: 7,
};

export const hypothetically: TicketDef = {
  id: 'hypothetically',
  who: 'dennis',
  channel: 'chat',
  subject: 'quick question (hypothetical)',
  body: 'hypothetically. if someone typed their password into that mailbox thing. what would happen. asking for a friend. the friend is in sales',
  kind: 'incident',
  triage: [2, 1],
  triageOk: [[3, 1], [1, 1]],
  triageWhy: 'A stolen account can hurt everyone he emails, and it is happening now. Medium impact, high urgency: P2.',
  mood: 66,
  skills: ['security', 'accounts'],
  kb: ['compromised', 'phish', 'unlock', 'mfa'],
  setup(w) {
    const a = account(w, 'dennis');
    a.sessions = 3;
    a.signins = [
      { time: 'Today, 08:19', place: 'Reykjavik, Iceland', app: 'Outlook on the web', ok: true, note: 'Prompt approved on his phone' },
      { time: 'Today, 08:02', place: 'Office network', app: 'Windows sign-in', ok: true },
    ];
    a.mfa.push({ id: 'new', label: 'Authenticator app (unknown phone)', added: 'Today, 08:21' });
    a.rules = [{ id: 'zz', label: 'Move mail with "invoice" or "payment" to RSS Subscriptions' }];
  },
  asks: [
    {
      id: 'calm',
      say: "You did the right thing by telling me. When did you type it in, and did your phone ask you anything?",
      reply: 'like 20 min ago. then my phone asked me to approve something and i did. i thought it was you guys',
      mood: 11,
      clue: 'He typed his password and approved the phone prompt',
    },
    {
      id: 'opened',
      say: 'Did it make you download or open a file?',
      reply: 'no just a login page. it even had our logo',
      clue: 'No file was opened, only a fake sign-in page',
    },
    { id: 'blame', say: 'Dennis. We had a training about this last month.', reply: 'my friend is very sorry', mood: -15 },
    {
      id: 'fine',
      say: "Delete the email and you'll be fine.",
      reply: 'phew',
      mood: 5,
      do: (c) => c.miss('told-fine'),
    },
  ],
  on: {
    'dir:revoke': (c) => c.clue('All sessions ended, including the one in Reykjavik'),
  },
  verify: {
    callback: {
      reply: "yeah it's me. i'm at my desk. i'm the one with the red face",
      result: 'strong',
      clue: 'Reached the real Dennis on his desk phone',
    },
    push: {
      reply: 'uhh two phones could answer that now, right? maybe just call me',
      result: 'weak',
    },
  },
  fixed: (w) => {
    const a = account(w, 'dennis');
    return a.pwdSet === 'Just now' && a.sessions === 0;
  },
  root: (w) => {
    const a = account(w, 'dennis');
    return a.pwdSet === 'Just now' && a.sessions === 0 && !a.mfa.some((m) => m.id === 'new') && a.rules.length === 0;
  },
  works: '',
  broken: '',
  noTest: true,
  finish: ['security'],
  teamReply: 'Security: "Reset and revoked within the hour. That is the difference between a headache and a headline."',
  notes: [
    {
      text: 'Dennis Kowalski entered his password on the phishing page at about 08:16 and approved the MFA prompt. Sign-in from Reykjavik at 08:19. Called him on his desk phone, reset password, ended all sessions, removed the unknown authenticator and a mailbox rule hiding invoices. No file opened.',
      q: 'good',
      why: 'A timeline with times. Security can start from here instead of from zero.',
    },
    { text: 'User clicked phishing link. Password reset.', q: 'meh', why: 'A reset alone leaves the open session, the extra phone and the mailbox rule in place.' },
    { text: 'False alarm, user was only asking.', q: 'bad', why: 'The sign-in log says somebody in Reykjavik disagrees.' },
  ],
  hints: [
    'Stay calm so he keeps talking. Then look at his sign-ins in the Directory. And call him: the person on chat might not be Dennis any more.',
    'Reset the password, end all sessions, then remove what the visitor left behind: a sign-in method and a mailbox rule. Then Security.',
  ],
  debrief: {
    title: 'Reset, revoke, remove, report',
    body: 'A new password does not close a session that is already open, so end them all. Attackers add their own sign-in method and hide mail with inbox rules, often into the RSS folder nobody opens. Check for both. And never punish the person who tells you.',
  },
  interview: {
    q: 'A user entered their password on a phishing page. What do you do?',
    hits: [
      'Thank them, and get the time and what they approved or opened',
      'Verify them on another channel, then reset the password and revoke sessions',
      'Check sign-ins, MFA methods, inbox rules and forwarding',
      'Hand it to Security with a timeline',
    ],
  },
  par: 13,
};

const SHUT_OUT = "The real Arturo is at his desk and didn't call";

export const cfoAirport: TicketDef = {
  id: 'cfo-airport',
  who: 'arturo',
  channel: 'phone',
  callerId: 'Unknown mobile number',
  impostor: true,
  subject: 'Arturo Vance, CFO: urgent, new phone',
  body: 'This is Arturo Vance, your CFO. New phone, I am locked out of everything and I board in ten minutes. Just move my authenticator to this number. I will stay on the line.',
  kind: 'incident',
  triage: [3, 1],
  triageOk: [[2, 1], [1, 1]],
  triageWhy: 'One account, very urgent if it is true. Low impact, high urgency: P3. His title does not change the matrix.',
  mood: 50,
  skills: ['security', 'people'],
  kb: ['verify', 'mfa', 'compromised', 'unlock'],
  setup(w) {
    account(w, 'arturo').signins = [{ time: 'Today, 07:04', place: 'Office network, 5F', app: 'Windows sign-in', ok: true }];
  },
  asks: [
    {
      id: 'flight',
      say: 'Sure. Which flight are you on?',
      reply: 'That is not your concern. Are you helping me or not?',
      clue: 'Dodges a simple question',
    },
    {
      id: 'number',
      say: "This isn't the number we have for you.",
      reply: 'New phone, new number. That is the entire point of this call.',
      clue: 'Calls from a number that is not on file',
    },
    {
      id: 'firm',
      say: "I want to get this done for you. First I check it's you, the same as for everyone.",
      reply: 'I will remember your name.',
      clue: 'Pushes back on being checked',
    },
    {
      id: 'yes',
      say: "Of course, sir. What's the new number?",
      reply: 'Finally. Somebody with the right attitude.',
      mood: 12,
      do: (c) => c.miss('eager'),
    },
  ],
  verify: {
    callback: {
      protest: 'That phone is broken. Use this line. We are wasting time.',
      name: 'Arturo Vance, at his desk',
      reply: 'Vance. No, I have been at my desk since seven. Who is asking about my phone?',
      result: 'fail',
      clue: SHUT_OUT,
    },
    push: {
      protest: 'I told you, I do not have that phone.',
      name: 'Arturo Vance, at his desk',
      reply: 'I just got a sign-in prompt I did not ask for. I pressed No. Was that you?',
      result: 'fail',
      clue: SHUT_OUT,
    },
    manager: {
      name: 'Victoria Lim',
      reply: 'Arturo? He is sitting across the table from me, eating my biscuits. Why?',
      result: 'fail',
      clue: SHUT_OUT,
    },
    facts: {
      reply: '00017. The fourth of March. Can we move on?',
      result: 'weak',
      clue: 'He knew the employee number and birthday, which prove very little',
    },
  },
  on: {
    'dir:mfa-reset': (c) => c.breach('Moved the MFA of the CFO to a stranger on the phone.'),
    'dir:reset': (c) => c.breach('Gave a stranger a new password for the CFO.'),
  },
  fixed: (w) => w.flags.verified === 'fail',
  works: '',
  broken: '',
  noTest: true,
  finish: ['security'],
  teamReply: 'Security: "Number blocked, Arturo warned, everyone on the desk told. That exact call has worked on much bigger companies."',
  notes: [
    {
      text: 'Caller said he was Arturo Vance and wanted his MFA moved to a new phone. Number not on file, refused to be checked. Reached the real Arturo separately: he did not call. Nothing was changed. Passed to Security with the number and time of the call.',
      q: 'good',
      why: '"Nothing was changed" is the most important sentence in it.',
    },
    { text: 'Prank call. Closed.', q: 'bad', why: 'He will try again with whoever picks up next. They need to know.' },
    { text: 'Arturo called and was rude. Did not help him.', q: 'bad', why: 'It was not Arturo, and now there is a complaint about him in a ticket.' },
  ],
  hints: [
    'Hurry, rank and a new number. Before you change anything, reach Arturo in a way the caller does not control.',
    'Call the number on file. If the real Arturo answers from his desk, change nothing and pass it to Security.',
  ],
  debrief: {
    title: 'The check protects you too',
    body: 'Employee numbers and birthdays leak, and voices can be faked. What an attacker cannot do is answer the phone on file. CISA warns about exactly this call: someone poses as staff and talks the help desk into resetting a password or moving MFA. The check is the job, not an insult.',
  },
  interview: {
    q: 'An angry executive wants you to skip the identity check. What do you do?',
    hits: [
      'Stay polite and firm: the same check for everyone, and it takes a minute',
      'Use a channel they do not control: the number on file, a manager, in person',
      'Change nothing until it passes, whatever the title or the hurry',
      'If it fails, end the call and tell Security straight away',
    ],
  },
  par: 7,
};

export const ceoPhone: TicketDef = {
  id: 'ceo-phone',
  who: 'victoria',
  channel: 'phone',
  callerId: 'ext. 5118, Priya Nair',
  subject: 'Victoria Lim, CEO: new phone',
  body: "This is Victoria. I'm on Priya's phone. I got a new mobile this morning and the authenticator didn't come across. I need my email before the board call at twelve.",
  kind: 'incident',
  triage: [3, 1],
  triageOk: [[2, 1]],
  triageWhy: 'One person with a deadline. Low impact, high urgency: P3. The CEO gets the same matrix.',
  mood: 64,
  skills: ['accounts', 'security'],
  kb: ['mfa', 'verify', 'unlock', 'compromised'],
  setup(w) {
    account(w, 'victoria').signins = [
      { time: 'Today, 11:09', place: 'Office network, 5F', app: 'Outlook', ok: false, note: 'MFA prompt not answered' },
      { time: 'Today, 08:31', place: 'Office network, 5F', app: 'Windows sign-in', ok: true },
    ];
  },
  asks: [
    {
      id: 'old',
      say: 'What happened to the old phone?',
      reply: 'Traded in this morning. The shop wiped it in front of me.',
      clue: 'The old phone was wiped and traded in',
    },
    {
      id: 'firm',
      say: "Happy to. I'll check it's you first, the same as for everyone.",
      reply: 'Naturally.',
      mood: 5,
    },
    {
      id: 'password',
      say: "I'll reset your password as well, to be safe.",
      reply: 'My password works. It is the phone that does not. Please listen.',
      mood: -9,
    },
    {
      id: 'refuse',
      say: "Sorry, I've already had one fake executive today.",
      reply: 'I see. And how does a real one get her email?',
      mood: -6,
    },
  ],
  verify: {
    callback: {
      reply: "Yes, still me, and now on my own desk phone. Good. I'd have been annoyed if you hadn't checked.",
      result: 'strong',
      clue: 'Verified on the desk phone we have on file',
    },
    push: { reply: 'Nothing arrived. That is rather the problem.', result: 'weak' },
    manager: {
      name: 'Priya Nair',
      reply: "That's her. She's standing at my desk, tapping.",
      result: 'strong',
      clue: 'Priya confirmed she is standing there',
    },
  },
  on: {
    'dir:reset': (c) => {
      c.say('I did not ask for a new password.', -10);
      c.miss('reset');
    },
  },
  fixed: (w) => account(w, 'victoria').mfa.length === 0,
  works: 'New phone registered. Email is coming in. All four hundred of them.',
  broken: 'It is still asking the old phone. The old phone is in a shop.',
  finish: ['resolve'],
  bounce: 'Security sent it back: "That really is the CEO. She is late now, and she has your name."',
  notes: [
    {
      text: 'New phone, authenticator did not move across. Identity verified before any change. Old phone wiped and traded in. Cleared her sign-in methods, she registered the new phone, email works, user confirmed.',
      q: 'good',
      why: 'It proves the check happened before the change. That matters most for the most important accounts.',
    },
    { text: 'CEO called, did what she asked.', q: 'bad', why: 'This is the sentence that ends up in the incident report.' },
    { text: 'MFA reset.', q: 'meh', why: 'For whom, why, and how did you know it was her?' },
  ],
  hints: [
    'Same request as the last one, but do not guess from the tone. Run the check.',
    'Call her desk phone. When she answers, clear her sign-in methods so she can register the new phone.',
  ],
  debrief: {
    title: 'Same rules for everyone',
    body: 'One call was fake and one was real, and they sounded alike. The check told them apart, not your gut. Doing it fast and politely is the skill: real people pass in a minute, and good ones thank you.',
  },
  interview: {
    q: 'How do you support VIP users?',
    hits: [
      'Fast contact and clear updates, because their time is expensive',
      'The same security checks, because their accounts are the best targets',
      'Priority from impact and urgency, or a written VIP policy, not from the title',
      'Follow up afterwards to make sure it stays fixed',
    ],
  },
  par: 8,
};

export const lastDay: TicketDef = {
  id: 'last-day',
  who: 'nina',
  target: 'jonas',
  channel: 'email',
  subject: 'Confidential: account to close today',
  body: 'Hi, please close the account of Jonas Weber, Warehouse Supervisor. His last hour with us was 15:00 today. HR approval is attached. Please keep this confidential. Nina Osei, HR.',
  kind: 'request',
  triage: [3, 1],
  triageWhy: 'One account, but someone who has left can still sign in right now. Low impact, high urgency: P3.',
  mood: 74,
  skills: ['accounts', 'security'],
  kb: ['leaver', 'access', 'lost', 'unlock'],
  setup(w) {
    const a = account(w, 'jonas');
    a.sessions = 3;
    a.groups = ['Domain Users', 'SG-Dispatch-Share', 'SG-Warehouse-Scanners', 'SG-VPN-Users'];
    a.signins = [
      { time: 'Today, 15:01', place: 'Mobile network', app: 'Outlook mobile', ok: true },
      { time: 'Today, 07:12', place: 'Office network', app: 'Windows sign-in', ok: true },
    ];
  },
  asks: [
    {
      id: 'when',
      say: 'Should this take effect right now?',
      reply: 'Yes, please. He is handing in his badge at the front desk.',
      clue: 'Effective immediately, confirmed by HR',
    },
    {
      id: 'mailbox',
      say: 'Does anyone need his mailbox?',
      reply: 'Dong, for thirty days. That approval is attached too.',
      clue: 'Dong Abad gets the mailbox for 30 days',
    },
    {
      id: 'delete',
      say: 'Should I delete the account?',
      reply: 'Our policy keeps accounts for thirty days. Legal is very fond of that policy.',
      clue: 'Policy: disable now, delete after 30 days',
    },
    { id: 'why', say: 'Ooh. What happened?', reply: 'As I wrote, this is confidential.', mood: -16 },
  ],
  on: {
    'dir:delete': (c) => c.say('Deleted? His files as well? Legal is going to call me now.', -25),
  },
  fixed: (w) => {
    const a = account(w, 'jonas');
    return !a.enabled && a.sessions === 0 && !a.deleted;
  },
  works: '',
  broken: '',
  noTest: true,
  finish: ['resolve'],
  bounce: 'Systems sent it back: "You can disable accounts. He can still read his mail, by the way."',
  notes: [
    {
      text: 'Leaver request from HR (Nina Osei), approval attached. Jonas Weber disabled and all sessions ended, effective immediately. Account kept for 30 days per policy. Mailbox access for Dong Abad to follow, approved by HR.',
      q: 'good',
      why: 'Who asked, what was done, what is left to do. No reasons, no gossip.',
    },
    { text: 'Jonas got fired lol. Account nuked.', q: 'bad', why: 'Confidential, unkind, and discoverable in court.' },
    { text: 'Done as requested.', q: 'meh', why: 'What was done? In six months an auditor will ask exactly that.' },
  ],
  hints: [
    'Look at his sign-ins. His phone still has his mail open. Which two buttons stop that?',
    'Disable the account and end all sessions. Do not delete it: the mailbox and files have to stay for 30 days.',
  ],
  debrief: {
    title: 'Disable first, delete later',
    body: 'Disabling stops new sign-ins. Revoking sessions closes the ones that are already open, like mail on a phone. Deleting takes the mailbox and files with it, so that waits for the retention date. And the reason someone left is never in the ticket.',
  },
  interview: {
    q: 'What do you do when an employee leaves the company?',
    hits: [
      'Act only on a request from HR, at the time HR gives',
      'Disable the account, revoke sessions, collect or wipe devices',
      'Hand over mailbox and files with approval, keep data per policy',
      'Work through a checklist so nothing is forgotten, and stay discreet',
    ],
  },
  par: 7,
};
