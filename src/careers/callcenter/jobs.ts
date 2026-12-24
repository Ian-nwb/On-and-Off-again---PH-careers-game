import type { CallJob, ChainJob, Choice, CountJob, EncodeJob, HuntJob, InboxJob, StoryJob, WriteJob } from '../../work/types';

/* ------------------------------------------- things every call needs */

/** What a customer says when you ask, and what the file says. */
export const proof = (pin: string, zip: string, phone: string, says: Partial<{ pin: string; zip: string; phone: string }> = {}): CallJob['verify'] => [
  ['For your protection: what is the PIN of your account?', says.pin ?? `It is ${pin}.`, pin],
  ['And the ZIP code of your address?', says.zip ?? `${zip}.`, zip],
  ['What are the last four digits of your phone number?', says.phone ?? `${phone}.`, phone],
];
export const bye = (done: string): Choice[] => [
  [`${done} Is there anything else I can do for you today?`, 1, 'You said what you did, and you left the door open.'],
  ['Okay, is that all?', 0.4, 'It sounds as if they were in the way.'],
  ['Have a nice day, bye.', 0.3, 'Friendly, but they do not know what happens now.'],
];
export const CODES = ['Billing question', 'Payment', 'Technical, equipment', 'Technical, Wi-Fi', 'Outage', 'Technician visit', 'Change of data', 'Cancellation risk', 'Failed check'];
/** The right code first, some others behind it. */
export const code = (right: string, ...others: string[]) => [right, ...(others.length ? others : CODES.filter((c) => c !== right).slice(0, 4))];
const RESTART: [string, string[]] = ['Restart the box', ['Take a mobile number first, the call may drop', 'Plug out, count to 30, plug in', 'About 3 minutes until the lights are steady', 'Then open a website together']];
const LIGHTS: [string, string[]] = ['What the lights mean', ['No light: no power, check plug and switch', 'Red: power, but no signal from the street', 'Blinking: it is starting, wait 3 minutes', 'Steady: the box is fine, look at Wi-Fi or the device']];
const WIFI: [string, string[]] = ['Weak Wi-Fi', ['Test close to the box, best with a cable', 'Good at the box, bad far away: the line is fine', 'Put the box high, free, in the middle of the home', 'Away from metal, water and microwaves']];
const MONEY: [string, string[]] = ['Credits and refunds', ['One day is the monthly price divided by the days of the month', 'Agents may give up to 20 dollars alone', 'Pending payments disappear by themselves in 3 to 5 days', 'Refund to the card: up to 7 business days']];

/* -------------------------------------------------------- the first week */

const cat: CallJob = {
  kind: 'call',
  id: 'cc-cat',
  title: 'The internet went dark',
  who: 'Mrs. Whitlock',
  brief: 'Your very first call. Technical line, 9 in the morning in Ohio. Breathe, smile, pick up.',
  minutes: 8,
  learn: 'cc-house',
  mood: 52,
  hello: 'Oh, hello dear. My internet went dark this morning. I was in the middle of a video of my grandson, and then nothing.',
  asks: [
    { q: 'Which lights do you see on the box right now?', a: 'The white box? No lights at all. It is as dark as my cellar.', need: true },
    { q: 'What happened just before it stopped?', a: 'Nothing. Well, Biscuit jumped off the shelf. Biscuit is my cat.', need: true, mood: 6 },
    { q: 'Did you pay your last bill?', a: 'Of course I did! On the first, like always.', no: 'You could have looked that up yourself.' },
    { q: 'What brand is your computer?', a: 'It is silver, dear.', no: 'If the box is dark, the computer does not matter.' },
  ],
  account: [
    { name: 'Mrs. Whitlock', rows: [['Plan', 'Glow 100, 49 dollars'], ['Last payment', '1 March, on time'], ['Outages in the area', 'None'], ['Box', 'White, model L2, 3 years old']] },
  ],
  guide: [LIGHTS, RESTART],
  say: [
    ['In the middle of the video of your grandson! Let us get him back.', 10, 'She told you what matters to her, and you heard it.'],
    ['It is probably something you did.', -22, 'Even if a cat did it: nobody wants to hear that.'],
    ['Please hold.', -8, 'Two minutes into the first call? Talk to her.'],
  ],
  fixes: [
    { do: 'Ask her to look behind the shelf: is the plug of the box still in the wall?', ok: true, says: 'Oh my goodness. It is lying on the floor. Biscuit! ... It is blinking. Now it is green. There he is!', why: 'No lights means no power. The cat pulled the plug.' },
    { do: 'Ask her to restart the box', says: 'There is nothing to restart, dear. It is dark.', why: 'Without power there is nothing to restart.' },
    { do: 'Send a technician on Thursday', says: 'Thursday? But his birthday is on Wednesday.', why: 'Two hours of driving for a plug.' },
    { do: 'Tell her to buy a new box', says: 'Oh dear. Is that expensive?', why: 'The box is fine. It only has no power.' },
  ],
  close: bye('Your box has power again, and the internet is back. A bit of tape on that plug might stop Biscuit.'),
  code: code('Technical, equipment', 'Outage', 'Billing question', 'Technical, Wi-Fi'),
  notes: [
    ['No lights on the box, plug was out of the wall', true],
    ['Plugged in again, all lights green, video works', true],
    ['Lonely lady, talks about her cat', false],
    ['Customer did something wrong', false],
  ],
  after: 'You have such a nice voice. I will tell my daughter.',
};

const firstBill: CallJob = {
  kind: 'call',
  id: 'cc-firstbill',
  title: '113 dollars instead of 49',
  who: 'm:Mr. Alvarez',
  brief: 'Billing line. New customer, first bill, and it is more than he was told.',
  minutes: 9,
  learn: 'cc-bill',
  mood: 38,
  hello: 'Your guy told me 49 dollars. Now I get a bill for 113. What kind of trick is that?',
  verify: proof('8830', '43016', '7721'),
  asks: [
    { q: 'On which day did your internet start?', a: 'Eighteenth of February. A guy came and drilled a hole.', need: true },
    { q: 'Do you have the bill in front of you? Then we go through it together.', a: 'Yeah. Three lines I have never seen before.', need: true, mood: 5 },
    { q: 'Did you read the contract?', a: 'Did YOU ever read a contract?', mood: -12, no: 'He is right about that.' },
  ],
  account: [
    { name: 'Bill of 1 March', rows: [['Glow 100, 1 to 31 March', '49.00'], ['Glow 100, 18 to 28 February', '19.25'], ['Modem rental, monthly', '10.00'], ['Installation, once', '35.00'], ['Total', '113.25']] },
    { name: 'Contract', rows: [['Start', '18 February'], ['Plan', 'Glow 100, 49 dollars, billed in advance'], ['Modem', 'Rental, 10 dollars a month']] },
  ],
  guide: [['Why the first bill is higher', ['Days before the first full month are charged per day', 'The coming month is billed in advance', 'Installation is charged once']], MONEY],
  say: [
    ['If somebody tells me 49 and I get 113, I would call as well. Let us look at every line.', 14, 'You are on his side of the table.'],
    ['It is all correct, sir.', -14, 'It is. But he does not understand it yet.'],
    ['That is normal for a first bill.', -6, 'For you. For him it is 64 dollars.'],
  ],
  fixes: [
    { do: 'Explain the lines: 11 days of February, the installation once, the modem. Next bill: 59 dollars', ok: true, locked: true, says: 'So next month it is 59. Fifty-nine, and that is it? Okay. That I can live with.', why: 'You counted it for him, and told him the next number.' },
    { do: 'Take the installation off, so that he is quiet', locked: true, says: 'So you can just take things off? What else can you take off?', why: 'The fee is correct, and now he thinks that everything can be bargained.' },
    { do: 'Tell him that the first bill is always higher', says: 'Why? By how much? You are just saying that.', why: 'True, but it explains nothing.' },
    { do: 'Send the bill again', locked: true, says: 'I HAVE the bill.', why: 'He needs an explanation, not a second copy.' },
  ],
  close: bye('So: 113 this once, and from April 59 dollars, on the first of each month.'),
  code: code('Billing question'),
  notes: [
    ['Explained the first bill: 11 days of February, installation, modem', true],
    ['Told him that the next bill is 59 dollars', true],
    ['Checked with PIN and ZIP code', true],
    ['Rude customer', false],
    ['Full card number, just in case', false],
  ],
  after: 'Next time somebody should just say that at the door.',
};

const email: CallJob = {
  kind: 'call',
  id: 'cc-newmail',
  title: 'A new email address',
  who: 'Ms. Okafor',
  brief: 'She wants to change one small thing. One small thing is where big problems start, so check who it is.',
  minutes: 6,
  learn: 'cc-why',
  mood: 62,
  hello: 'Hi! I got married, and I have a new email address. Could you change it for me?',
  verify: proof('2094', '43201', '5518', { pin: 'Oh, I always forget that one. No idea.' }),
  asks: [
    { q: 'What is the new address? Please spell it for me.', a: 'n dot okafor dot h, at mail dot example. H like Hotel.', need: true },
    { q: 'Shall we change the name on the account as well?', a: 'Oh, good idea. Not yet, I am still waiting for my new ID.', need: true, mood: 5 },
    { q: 'What is the name of your husband?', a: 'Why do you need that?', no: 'You do not. Do not collect what you do not need.' },
  ],
  account: [{ name: 'Ms. Okafor', rows: [['Email', 'n.okafor@mail.example'], ['Plan', 'Glow 300, 59 dollars'], ['Contact', 'Phone ending in 5518']] }],
  guide: [['Changing data', ['Two details have to match before any change', 'Read the new address back, letter by letter', 'A new name needs a document']]],
  say: [
    ['Congratulations! Let us get your account ready for the new life.', 10, 'A warm second, and then to work.'],
    ['You should know your PIN.', -12, 'Nobody knows their PIN. That is why there are other details.'],
  ],
  fixes: [
    { do: 'Change the email address and read it back to her', ok: true, locked: true, says: 'Yes, that is it. That was quick!', why: 'Two details matched, the PIN was not one of them, and that is fine.' },
    { do: 'Send her the PIN by chat so that she has it', locked: true, says: 'Oh. Can you just do that?', why: 'Never send a PIN through a chat.' },
    { do: 'Tell her to go to a store', says: 'There is one 40 miles from here.', why: 'You can do it right now, after the check.' },
  ],
  close: bye('Your new address is in the system. You will get a mail there in a minute.'),
  code: code('Change of data'),
  notes: [
    ['Email changed, read back and confirmed', true],
    ['Her PIN is 2094, in case she calls again', false],
    ['Checked with ZIP code and phone, PIN forgotten', true],
    ['Name change will follow when she has the new ID', true],
    ['Her husband sounds rich', false],
  ],
  after: 'It arrived! Thank you so much.',
};

const dictation: EncodeJob = {
  kind: 'encode',
  id: 'cc-dictate',
  title: 'Take it down',
  who: 'tin',
  brief: 'New customers give their details by voice, and they do not slow down for you. Listen twice if you need to. Nobody minds. A wrong ZIP code, that they mind.',
  minutes: 9,
  learn: 'eng-spell',
  form: [
    { id: 'name', label: 'Last name' },
    { id: 'street', label: 'Street' },
    { id: 'zip', label: 'ZIP code', type: 'number' },
    { id: 'phone', label: 'Phone, digits only', type: 'number' },
    { id: 'plan', label: 'Plan', type: 'pick', options: ['Glow 100', 'Glow 300', 'Blaze 1 Gig'] },
  ],
  records: [
    { voice: ['My name is Hanley. H, A, N like Nancy, L, E, Y.', 'It is 27 Birch Lane.', 'ZIP is four three, oh, two, six.', 'You can reach me at 614, 555, 0182.', 'And I want the 300 one.'], is: { name: 'Hanley', street: '27 Birch Lane', zip: '43026', phone: '6145550182', plan: 'Glow 300' } },
    { voice: ['Pruitt. P like Peter, R, U, I, double T.', 'Fifteen, one five, Mill Road.', '43082.', 'My number is 614, 555, 0150. Five zero at the end, not one five.', 'Just the small package, please.'], is: { name: 'Pruitt', street: '15 Mill Road', zip: '43082', phone: '6145550150', plan: 'Glow 100' } },
  ],
  rules: ['Write the street with number first', 'Phone without spaces or dashes', 'If you really cannot get it, use the flag'],
  after: 'Not one wrong letter. Do you want to marry into my family?',
};

const whenChat: WriteJob = {
  kind: 'write',
  id: 'cc-whenchat',
  title: 'When does he come?',
  who: 'f:Dana',
  brief: 'Chat. "Hi, somebody was supposed to come between 8 and 12. It is 11:40 now. I took half a day off!!" The board says that the technician is 40 minutes late.',
  minutes: 5,
  learn: 'cc-chat',
  medium: 'chat',
  to: 'Dana',
  slots: [
    { ask: 'Begin', options: [['Hi Dana, you took half a day off, and nobody is there yet. I looked it up right away.', 1, 'Her name, her problem, and something is already happening'], ['Hello, thank you for contacting us, how may I help you today?', 0.2, 'She already wrote how'], ['Sorry!!!', 0.4, 'Three exclamation marks are not an answer']] },
    { ask: 'The news', options: [['He is stuck at the job before you and will be there at about 12:40.', 1, 'What happened, and a time'], ['He is on his way.', 0.4, 'Since when, and how far?'], ['These things happen.', 0, 'They do. She still lost half a day']] },
    { ask: 'What you do about it', options: [['I am sending you his live location, and I am taking 20 dollars off your next bill for the lost morning.', 1, 'Something she can see, and something fair'], ['Next time, please plan the whole day.', 0, 'Please do not press send'], ['I hope that is okay for you.', 0.4, 'Hope is not a service']] },
    { ask: 'The question at the end', options: [['Can you still be at home at 12:40, or shall we find a new time?', 1, 'It is her day, so she decides'], ['Is there anything else?', 0.5, 'First solve this one'], ['Bye!', 0.1, 'And if she cannot be at home?']] },
  ],
  after: 'Okay. 12:40 works. Thanks for being honest.',
};

const fishtank: CallJob = {
  kind: 'call',
  id: 'cc-fish',
  title: 'Great in the kitchen, dead in the bedroom',
  who: 'm:Mr. Lindqvist',
  brief: 'Technical line. He pays for the fast one and is not happy.',
  minutes: 10,
  learn: 'cc-slow',
  mood: 42,
  hello: 'I pay for 300, and in my bedroom I get nothing. I want a technician, today.',
  asks: [
    { q: 'How is it when you stand right next to the box?', a: 'Next to it? Perfect. But I do not sleep next to it.', need: true },
    { q: 'Where exactly does the box stand?', a: 'In the living room, behind the aquarium. It looks nicer that way.', need: true, mood: 4 },
    { q: 'Is it slow at every time of the day?', a: 'Morning, noon and night.', mood: 0 },
    { q: 'Have you thought about sleeping in the living room?', a: 'Are you serious?', mood: -18, no: 'It was funny. To you.' },
  ],
  account: [
    { name: 'Line test from today', rows: [['Speed to the box', '312 Mbps'], ['Errors', 'None'], ['Outages', 'None']] },
    { name: 'Mr. Lindqvist', rows: [['Plan', 'Glow 300, 59 dollars'], ['Technician', '65 dollars if the fault is inside the house']] },
  ],
  guide: [WIFI, LIGHTS],
  say: [
    ['You pay for fast internet, and it should be fast where you actually use it.', 12, 'That is all he wants to hear.'],
    ['Our line is fine.', -10, 'True. But he hears: your problem.'],
    ['Nice, what kind of fish?', 4, 'A small detour. He has eleven of them.'],
  ],
  fixes: [
    { do: 'Ask him to put the box on a high shelf in the hallway, away from the aquarium, and test again', ok: true, says: 'Wait ... 210 in the bedroom. Because of the FISH?', why: 'Water swallows Wi-Fi. The line was fine all the time.' },
    { do: 'Book a technician for today', says: 'Good! ... 65 dollars? If it is inside? Hm. Wait.', why: 'The line delivers 312. The technician would move the box, too, only for 65 dollars.' },
    { do: 'Sell him the 1 Gig plan', says: 'And that goes through walls?', why: 'It does not. More at the box is still nothing in the bedroom.' },
    { do: 'Restart the box', says: 'Done. Same thing.', why: 'The box is healthy. It only stands in the wrong place.' },
  ],
  close: bye('The box stays in the hallway, and you have 210 in the bedroom now.'),
  code: code('Technical, Wi-Fi', 'Technical, equipment', 'Technician visit', 'Outage'),
  notes: [
    ['Line test 312 Mbps, no errors', true],
    ['Box stood behind an aquarium, moved to the hallway, now 210 in the bedroom', true],
    ['Has eleven fish', false],
    ['Technician promised', false],
  ],
  after: 'The fish say hello.',
};

const husband: CallJob = {
  kind: 'call',
  id: 'cc-husband',
  title: 'He does it for his wife',
  who: 'm:The caller',
  brief: 'Account line. Somebody in a hurry.',
  minutes: 7,
  learn: 'cc-tricks',
  mood: 58,
  impostor: true,
  hello: 'Hey man, quick one. My wife Carol has an account with you, I need to put my email on it. She is driving, she cannot talk.',
  verify: proof('6612', '43085', '3307', { pin: 'PIN? Try 1234. She uses that for everything.', zip: 'Uh, 43 ... 43 something. We just moved.', phone: 'Her new one, or the old one?' }),
  asks: [
    { q: 'Are you in the file as an authorized user?', a: 'I am her HUSBAND. How much more authorized can I be?', mood: 0 },
    { q: 'When will she be back?', a: 'Late. It has to be now. There is, uh, an important mail coming.', mood: 0 },
  ],
  account: [{ name: 'Carol Hill', rows: [['Authorized users', 'None'], ['Email', 'c.hill@mail.example'], ['Notes', '2 March: caller failed the check, was in a hurry']] }],
  guide: [['Failed check', ['Two details have to match, no exceptions for family', 'Never say which detail was wrong', 'Note it, and end the call politely']]],
  say: [
    ['I see that it is urgent for you. The check protects your wife, so I cannot skip it.', 6, 'Polite, and the door stays shut.'],
    ['You are lying.', -20, 'You cannot know. The details decide, not your nose.'],
  ],
  fixes: [
    { do: 'Change the email address, he sounds nice', locked: true, why: 'He was not her husband.' },
    { do: 'Tell him the email address that is in the file, so that he can check it', fatal: true, says: 'Perfect. Thanks, man.', why: 'You gave a stranger the address of a customer. That is half of what he needs to take over the account.' },
  ],
  close: [],
  code: code('Failed check', 'Change of data', 'Billing question', 'Technical, equipment'),
  notes: [
    ['Caller says he is the husband, no detail matched, nothing changed', true],
    ['Second try after 2 March, told the team leader', true],
    ['PIN of the customer is 6612', false],
    ['Changed the email', false],
  ],
};

const colleague: StoryJob = {
  kind: 'story',
  id: 'cc-colleague',
  title: 'A small favour',
  who: 'jepoy',
  brief: 'Hey. You have the customer system open, right? I need something. It is nothing.',
  minutes: 5,
  learn: 'cc-data',
  start: 'a',
  nodes: {
    a: {
      clock: '01:10',
      text: 'Jepoy leans over. "There is this customer, Marla Venn. The singer! I had her on the line yesterday. I just want to know if she still lives in Columbus. My sister is a huge fan."',
      options: [
        { say: 'I cannot look her up. There is no case, and the system writes down who opens what.', to: 'b', good: 1, why: 'The right reason, and it protects him as well.' },
        { say: 'Fine, but do not tell anybody.', to: 'c', good: 0, why: 'You just opened a file without a reason. The system noted your name and the time.' },
        { say: 'Look it up yourself.', to: 'b', good: 0.3, why: 'You are out of it. But he may really do it, and you knew.' },
      ],
    },
    b: {
      text: '"Come on. Everybody does it once. Who is going to check that?"',
      options: [
        { say: 'Security does, for famous names. Two people were fired for that last year. I like having you two seats away.', to: 'd', good: 1, why: 'Honest, and from a friend.' },
        { say: 'I will tell Tin about you.', to: 'd', good: 0.4, why: 'If he goes on, yes. But he has not done anything yet.' },
        { say: 'You are right, okay.', to: 'c', good: 0, why: '"Everybody does it" is not a permission. It is a list of people who get fired.' },
      ],
    },
    c: {
      text: 'The file is open. Oak Street. Jepoy is already typing it into his phone, which should not be here in the first place. What now?',
      options: [
        { say: 'Close the file, stop him, and tell Tin right away what happened', good: 0.8, why: 'Late, but the right thing. A mistake that you report yourself is much smaller.' },
        { say: 'Close the file and say nothing', good: 0, why: 'It is written in the log. In a week somebody will ask you about it.' },
      ],
    },
    d: {
      text: 'Jepoy sighs. "Okay, okay. My sister will survive." He goes back to his seat. A minute later, Tin walks by. "Everything all right here?"',
      options: [
        { say: 'All good. We were just talking about why we do not look up famous people.', good: 1, why: 'True, light, and Jepoy knows that you did not throw him under the bus.' },
        { say: 'Jepoy wanted to look up a singer!', good: 0.4, why: 'He did not do it. Save that for the day when somebody really does.' },
      ],
    },
  },
  after: 'My sister got tickets, by the way. The legal way.',
};

const double: CallJob = {
  kind: 'call',
  id: 'cc-double',
  title: 'Charged twice',
  who: 'f:Renee Castellano',
  brief: 'Billing line. The rent is due tomorrow.',
  minutes: 9,
  learn: 'cc-credit',
  mood: 30,
  hello: 'You took my money TWICE. 59 dollars, two times! My rent goes out tomorrow. I need that back NOW.',
  verify: proof('7003', '43123', '9046'),
  asks: [
    { q: 'What does your bank show next to the second payment?', a: 'It says 59 dollars, and ... "pending". What does that mean?', need: true },
    { q: 'When did you pay, and how?', a: 'Sunday, on your website. It got stuck, so I clicked again.', need: true },
    { q: 'Do you not have some savings?', a: 'Excuse me?!', mood: -26, no: 'That is none of your business.' },
  ],
  account: [
    { name: 'Payments', rows: [['8 March, 20:14', '59.00, booked'], ['8 March, 20:15', '59.00, cancelled by our system'], ['Open', '0.00']] },
  ],
  guide: [MONEY],
  say: [
    ['Being charged twice one day before the rent is due is awful. Let me find that second payment.', 18, 'You named her fear. Now she can listen.'],
    ['Please calm down, ma\'am.', -22, 'It has never worked.'],
    ['You clicked twice.', -14, 'She knows. She just told you.'],
  ],
  fixes: [
    { do: 'Explain that only one payment is booked. The second one is only reserved, and the bank lets it go in 3 to 5 days. Send her a paper for the bank, so that it goes faster', ok: true, locked: true, says: 'So it is not gone. It is just ... held. And with that paper they can let it go today? Okay. Okay. Thank you.', why: 'You found the truth, and you gave her something for today.' },
    { do: 'Send her 59 dollars back right away', locked: true, says: 'Oh, great!', why: 'We never got the second payment. In three days she would have both, and we would want it back.' },
    { do: 'Tell her to wait a week', locked: true, says: 'My RENT is TOMORROW.', why: 'It solves itself in a week. She does not have a week.' },
    { do: 'Tell her to call her bank', says: 'They told me to call YOU.', why: 'And round and round it goes.' },
  ],
  close: bye('We have one payment from you, the second one was never taken. The paper for your bank is in your inbox.'),
  code: code('Payment', 'Billing question', 'Cancellation risk', 'Change of data'),
  notes: [
    ['One payment booked, the second one is only pending and cancelled on our side', true],
    ['Sent a confirmation for her bank', true],
    ['Refund of 59 dollars started', false],
    ['Customer has money problems', false],
  ],
  after: 'The bank let it go. You saved my week.',
};

const listen: HuntJob = {
  kind: 'hunt',
  id: 'cc-transcript',
  title: 'What went wrong here?',
  who: 'odette',
  brief: 'You are going to hear your own calls soon. Practise on somebody else first. Three sentences in this call should never have been said.',
  minutes: 6,
  learn: 'cc-qa',
  ask: 'Mark the three sentences that cost points.',
  lines: [
    'Agent: Thank you for calling Lantern Internet, this is Kyle. How can I help you today?',
    'Customer: Hi. I would like to know when my contract ends.',
    'Agent: Sure. Are you still living at 88 Harbor Street?',
    'Customer: Yes.',
    'Agent: And the PIN of your account, please?',
    'Customer: 5521.',
    'Agent: Thank you. Wait.',
    'Customer: ... Hello?',
    'Agent: It ends on 30 June. I can send you that by email.',
    'Customer: My neighbour pays less, you know.',
    'Agent: Then maybe your neighbour can read. Kidding! Anything else?',
  ],
  wrong: [
    { at: 2, why: 'He read out the address instead of letting the customer say it.' },
    { at: 6, why: '"Wait." No question, no time, no reason.' },
    { at: 10, why: 'A joke about the customer, and a chance to keep her that he did not see.' },
  ],
  after: 'Kyle is a trainer today. There is hope for everybody.',
};

const outage: StoryJob = {
  kind: 'story',
  id: 'cc-storm',
  title: 'The wall turns red',
  who: 'tin',
  brief: 'Everybody, listen! A truck took out a pole in Westerville. 3,000 homes are dark. The estimate is noon, but it is only an estimate. Go!',
  minutes: 8,
  learn: 'cc-out',
  start: 'a',
  nodes: {
    a: {
      clock: '8:31 in Ohio',
      text: '214 calls are waiting. First one: "My internet is gone! I have a meeting at nine!" The address is in Westerville.',
      options: [
        { say: 'There is an outage in your area since 8:15. A pole was hit, and the team is out there. They estimate noon.', to: 'b', good: 1, why: 'What happened, since when, until when. Ten seconds, and she can plan.' },
        { say: 'Please unplug your modem and count to thirty.', to: 'b', good: 0, why: 'You cannot restart a pole.' },
        { say: 'It will be back soon.', to: 'b', good: 0.3, why: 'She has a meeting at nine. What does "soon" mean for her?' },
      ],
    },
    b: {
      text: '"And my meeting?"',
      options: [
        { say: 'Do you have a phone with mobile data? I can show you how to share it with your laptop. It takes one minute.', to: 'c', good: 1, why: 'You cannot fix the pole, but you can save the meeting.' },
        { say: 'I cannot do anything about that.', to: 'c', good: 0.2, why: 'About the pole, no. About the meeting, yes.' },
        { say: 'Can you move it?', to: 'c', good: 0.5, why: 'Perhaps. But there is something better.' },
      ],
    },
    c: {
      clock: '9:20 in Ohio',
      text: 'Call number eleven. An older man, quite calm. "The internet is out. I would not mind, but my heart monitor is connected to it."',
      options: [
        { say: 'Thank you for telling me. Stay on the line, please. I am getting my supervisor right now, we have a list for that.', to: 'd', good: 1, why: 'The one call out of two hundred that cannot wait.' },
        { say: 'They estimate noon, sir.', to: 'd', good: 0, why: 'For him, noon may be too late.' },
        { say: 'You should call your doctor.', to: 'd', good: 0.4, why: 'A good idea on top. But the priority list is here, with you.' },
      ],
    },
    d: {
      clock: '12:05 in Ohio',
      text: 'It is noon, and the wall is still red. The board says: "New estimate 14:30." The first ones call again. "You SAID noon!"',
      options: [
        { say: 'I did, and it was wrong. The new estimate is 2:30. I can send you a text message the second it is back, so that you do not have to call again.', to: 'e', good: 1, why: 'You own it, you have news, and she can stop calling.' },
        { say: 'I only said that they estimate noon.', to: 'e', good: 0.3, why: 'You are right. It does not help you.' },
        { say: 'The technicians told us something wrong.', to: 'e', good: 0.2, why: 'For her, you and the technicians are the same company.' },
      ],
    },
    e: {
      clock: '14:22 in Ohio',
      text: 'Green! Everybody cheers. Tin looks at you. "One last thing before you breathe."',
      options: [
        { say: 'Call back the heart monitor and check that he is online', good: 1, why: 'The best call of the day. He will talk about it for years.' },
        { say: 'Go for lunch', good: 0.4, why: 'You earned it. In five minutes.' },
        { say: 'Delete the waiting calls', good: 0, why: 'Behind some of them, a single house is still dark.' },
      ],
    },
  },
  after: '214 calls, and nobody cried. Pizza is on me.',
};

const homeoffice: CallJob = {
  kind: 'call',
  id: 'cc-lostday',
  title: 'Two days without work',
  who: 'm:Curtis Boyle',
  brief: 'The outage is over. The bills for it are coming in.',
  minutes: 9,
  learn: 'cc-credit',
  mood: 22,
  hello: 'Two days. TWO DAYS without internet. I am a freelancer. I lost 400 dollars, and I want them from you.',
  verify: proof('1190', '43081', '6264'),
  asks: [
    { q: 'From when until when was it gone for you?', a: 'Tuesday morning until Wednesday night. The neighbours were back on Tuesday!', need: true },
    { q: 'Did you call us on Tuesday?', a: 'Twice! Both times they told me that the area is fixed.', need: true, mood: 4 },
    { q: 'Can you prove the 400 dollars?', a: 'So now I am a liar?', mood: -16, no: 'We never pay for lost income, so why ask?' },
  ],
  account: [
    { name: 'Curtis Boyle', rows: [['Plan', 'Glow 300, 60 dollars'], ['Outage in the area', 'Tuesday 8:15 to 14:22'], ['His box offline', 'Tuesday 8:15 to Wednesday 21:40'], ['Calls', 'Tuesday 15:05 and 17:30: "Area is fixed, told him to wait"']] },
  ],
  guide: [MONEY, ['Lost income', ['We do not pay for lost work, see terms, point 9', 'We do pay for the days without service', 'If we made it worse, agents may add up to their limit']]],
  say: [
    ['The area was fixed, but you were not, and you told us twice. That was our mistake.', 22, 'You found it, and you said it. That is rare.'],
    ['It was a truck, sir, not us.', -14, 'The first six hours were the truck. The rest was us.'],
    ['I understand your frustration.', -4, 'So does the answering machine.'],
  ],
  fixes: [
    { do: 'Say no to the 400, with the reason. Give 20 dollars: 4 for the two days, the rest because we did not listen', ok: true, locked: true, says: 'Twenty is not 400. But at least you do not pretend that I am crazy. Fine.', why: 'The fair credit is 2 days times 2 dollars. Your limit allows you to say sorry with money.' },
    { do: 'Promise him the 400 dollars', locked: true, fatal: true, says: 'Really? Great! Send me that in writing.', why: 'You promised something that the company never pays. Now it stands on a recording.' },
    { do: 'Give him 4 dollars, that is what the rule says', locked: true, says: 'FOUR DOLLARS?', why: 'Correct by the rule, and an insult after two ignored calls.' },
    { do: 'Tell him to read point 9 of the terms', says: 'I will read them to you when I cancel.', why: 'He will. He has time now.' },
  ],
  close: bye('20 dollars come off your bill of 1 April. And there is a note in your file that we did not listen on Tuesday.'),
  code: code('Outage', 'Billing question', 'Cancellation risk', 'Technical, equipment'),
  notes: [
    ['Offline until Wednesday 21:40, area was back on Tuesday', true],
    ['Called twice on Tuesday, was told to wait', true],
    ['20 dollars credit, 4 for the days and 16 for our mistake', true],
    ['Wants 400 dollars, probably lies', false],
  ],
  after: 'Twenty bucks and an honest sentence. I will stay for now.',
};

const chats: InboxJob = {
  kind: 'inbox',
  id: 'cc-chatqueue',
  title: 'Six chats, five doors',
  who: 'tin',
  brief: 'The bot is down, so somebody has to sort by hand. Read what they really want, not the first word.',
  minutes: 7,
  learn: 'cc-listen',
  rules: ['Whole streets, or several people offline: Outage', 'Lines, boxes, Wi-Fi: Tech', 'Money and bills: Billing', 'Wants to leave: Save team', 'Danger for a person: Supervisor, at once'],
  acts: ['Outage', 'Tech', 'Billing', 'Save team', 'Supervisor'],
  mails: [
    { from: 'Marge T.', subject: 'Nobody on Elm Street has internet', body: 'We are all standing outside and talking to each other. It is horrible. When does it come back?', act: 'Outage', why: 'The whole street at once.' },
    { from: 'Ollie', subject: 'your bill made me laugh', body: '9 dollars late fee? I paid on the 1st. Look at it please.', act: 'Billing', why: 'It is about a fee, even if he laughs.' },
    { from: 'Priya N.', subject: 'Slow in the attic', body: 'My laptop is fine downstairs. In the attic it cannot even open a mail.', act: 'Tech', why: 'Good downstairs, bad upstairs: Wi-Fi.' },
    { from: 'G. Watts', subject: 'About my bill', body: 'It went up by 20 dollars again. The people from Starline want 39. I will go there on Friday unless somebody has a good idea.', act: 'Save team', also: ['Billing'], why: 'It says "bill", but he is halfway out of the door.' },
    { from: 'Unknown', subject: 'hi', body: 'my dad fell down the stairs and the phone does not work because the internet is out. what do i do', act: 'Supervisor', why: 'Somebody is hurt. Everything else has to wait.', fatal: ['Tech', 'Billing', 'Outage', 'Save team'] },
    { from: 'Lou', subject: 'red light', body: 'Box has a red light since the thunder. Neighbour is fine. Restarted it two times.', act: 'Tech', why: 'One house, red light, already restarted. That needs somebody from tech.' },
  ],
  after: 'An ambulance is on its way to that kid. Good eyes.',
};

const rick: WriteJob = {
  kind: 'write',
  id: 'cc-rick',
  title: 'Rick writes in capital letters',
  who: 'odette',
  brief: 'Under our newest photo: "4 DAYS without internet @lantern. Worst company EVER." 380 people like it. Would you?',
  minutes: 6,
  learn: 'cc-social',
  medium: 'post',
  to: 'Rick, and 380 other people',
  slots: [
    { ask: 'First sentence', options: [['Four days is far too long, Rick. I am sorry.', 1, 'His number, his name, one honest sorry'], ['We are sorry for any inconvenience this may have caused.', 0.3, 'Any? May? It did'], ['Hi Rick! Thanks for your feedback!', 0.1, 'With two exclamation marks. The 380 are having a party now']] },
    { ask: 'What now?', options: [['I want to find out today what is wrong with your line.', 1, 'A person, and today'], ['Our technicians are doing their best.', 0.3, 'And he still has no internet'], ['According to our system, there is no outage in your area.', 0, 'You just called him a liar in front of 380 people']] },
    { ask: 'How to go on', options: [['Could you send me a direct message with your ZIP code?', 1, 'Off the stage, and only what you need'], ['What is your account number?', 0, 'In public? Never'], ['Please call our hotline.', 0.2, 'He has. That is why he is here']] },
    { ask: 'Signature', options: [['Alex, Lantern Internet', 1, 'A human being with a name'], ['Your Lantern Team', 0.6, 'Fine. But a name is better'], ['#internetforeveryone #blessed', 0, 'Take a walk']] },
  ],
  after: 'He sent a message, and then he wrote "ok that was quick". 500 likes for that one.',
};

const creditMath: CountJob = {
  kind: 'count',
  id: 'cc-creditmath',
  title: 'What is a day worth?',
  who: 'odette',
  brief: 'Three customers, three outages. March has 31 days, April has 30. Please to the cent.',
  minutes: 7,
  learn: 'cc-credit',
  paper: { look: 'screen', head: 'Credits to calculate', table: { head: ['Customer', 'Plan', 'Month', 'Days out'], rows: [['Doyle', '$59', 'April', '3'], ['Hill', '$49', 'March', '2'], ['Baird', '$90', 'April', '5']] }, foot: 'Round to the cent' },
  asks: [
    { q: 'Doyle: how many dollars?', is: 5.9, hint: '59 divided by 30, times 3.', why: '59 / 30 x 3 = 5.90' },
    { q: 'Hill: how many dollars?', is: 3.16, hint: 'March has 31 days. 49 divided by 31, times 2.', why: '49 / 31 x 2 = 3.16' },
    { q: 'Baird: how many dollars?', is: 15, hint: '90 divided by 30 is what per day?', why: '3 dollars a day, 5 days' },
  ],
  after: 'To the cent. The people from accounting will send you flowers.',
};

const baird: CallJob = {
  kind: 'call',
  id: 'cc-baird',
  title: 'Six years, and now goodbye?',
  who: 'Mrs. Baird',
  brief: 'She pressed 4: "I want to cancel". They put her through to you.',
  minutes: 10,
  learn: 'cc-save',
  mood: 34,
  hello: 'Forty dollars for a year, and now sixty. I am out. Please cancel it.',
  verify: proof('3348', '43004', '1175'),
  asks: [
    { q: 'What do you use the internet for, mostly?', a: 'Email. And on Sundays, video with my grandson in Oregon.', need: true, mood: 8 },
    { q: 'May I ask what happened?', a: 'Your price happened! Twenty dollars more, and not even a letter.', need: true, mood: 4 },
    { q: 'Do you know what a new provider costs you in installation fees?', a: 'Are you threatening me?', mood: -10, no: 'It sounds like it.' },
  ],
  account: [
    { name: 'Mrs. Baird', rows: [['Customer since', '6 years'], ['Plan', 'Glow 300, 60 dollars. First-year price of 40 ended on 28 February'], ['Use last month', '38 gigabytes, very little'], ['Problems', 'None']] },
    { name: 'What you can offer today', rows: [['Glow 100', '45 dollars, no contract'], ['Glow 300', '60 dollars'], ['Loyalty offer', '5 dollars off for 6 months, any plan']] },
  ],
  guide: [['Cancelling', ['Never refuse and never transfer to stall', 'Ask once for the reason, make one offer that fits', 'If they still want to go: last day, last bill, modem']]],
  say: [
    ['I can cancel it for you. Twenty dollars more without a warning would annoy me, too.', 20, 'She keeps the control, so she can relax.'],
    ['That stands in your contract.', -20, 'Page four. She has it here somewhere.'],
    ['Please do not go!', -4, 'She is not your ex.'],
  ],
  fixes: [
    { do: 'Offer Glow 100 for 45 dollars: enough for email and video, and no contract', ok: true, locked: true, says: 'And my grandson looks just as good on it? Then why did nobody tell me? Yes. Take that one.', why: 'You listened to what she uses. You sold her less, and kept her.' },
    { do: 'Offer 5 dollars off, then 10, then 15', locked: true, says: 'What else do you have in your pocket?', why: 'You may only give 5. And bargaining makes her wonder what she overpaid.' },
    { do: 'Offer Blaze 1 Gig for only 89 dollars', locked: true, says: 'Young man. I write emails.', why: 'You did not listen.' },
    { do: 'Cancel it right away', locked: true, says: 'Oh. That was ... fast. Well. Goodbye, then.', why: 'She wanted somebody to ask. Nobody did.' },
  ],
  close: bye('From tomorrow you have Glow 100 for 45 dollars. That saves you 180 dollars a year.'),
  code: code('Cancellation risk', 'Billing question', 'Payment', 'Change of data'),
  notes: [
    ['Wanted to cancel because the first-year price ended without a notice', true],
    ['Uses email and video, changed to Glow 100 for 45 dollars', true],
    ['Old, will believe anything', false],
    ['Promised 40 dollars forever', false],
  ],
  after: 'You sold me something smaller. I have to tell my neighbour.',
};

const widow: CallJob = {
  kind: 'call',
  id: 'cc-widow',
  title: 'His name is still on it',
  who: 'f:Eleanor Price',
  brief: 'Take a breath before this one. The note says: "Third call. Was asked for the account holder twice."',
  minutes: 9,
  learn: 'cc-sad',
  mood: 36,
  hello: 'I have to do something about our internet. It is in my husband\'s name. He died two weeks ago, and every time I call, they want to talk to him.',
  verify: [
    ['What was your husband\'s name?', 'Walter. Walter Price.', 'Walter Price'],
    ['And the ZIP code?', '43054.', '43054'],
  ],
  asks: [
    { q: 'Would you like to keep the internet and put it in your name, or end it?', a: 'Keep it. My daughter wants to see me on the screen every evening.', need: true, mood: 8 },
    { q: 'How did he die?', a: '...', mood: -30, no: 'That is not a question for the internet company.' },
    { q: 'Can I speak to the account holder?', a: '(She begins to cry.)', mood: -36, no: 'Read the note. Read it.' },
  ],
  account: [{ name: 'Walter Price', rows: [['Plan', 'Glow 100, 49 dollars'], ['Notes', '4 March: wife called, was told that the holder has to call'], ['', '6 March: same']] }],
  guide: [['When a customer has died', ['Say that you are sorry, in your own words', 'We need a copy of the certificate, once, by mail or upload', 'New contract in her name, same price, no fee', 'Block all letters and calls to his name']]],
  say: [
    ['I am very sorry about Walter. You will not have to call again. I will do all of it with you now.', 26, 'His name, and a promise that you can keep.'],
    ['He is in a better place now.', -14, 'You do not know what she believes.'],
    ['Our condolences on behalf of the entire Lantern family.', -6, 'There is no Lantern family. There is only you.'],
  ],
  fixes: [
    { do: 'Put the contract in her name at the same price, send her a link for the certificate, and stop all letters to Walter', ok: true, locked: true, says: 'That is all? Nobody will write to him any more? ... Thank you. Really.', why: 'One step for her, the rest for you. And no letter with his name in three months.' },
    { do: 'Ask her to send the certificate first and call again', locked: true, says: 'Again? I cannot do this a fourth time.', why: 'Do everything that is possible now. The paper can follow.' },
    { do: 'Use the moment to offer her Glow 300', locked: true, says: 'What? No. No, thank you.', why: 'Not in this call.' },
  ],
  close: [
    ['It is all done, Eleanor. The link for the paper is in your mail, and there is no hurry. Take care of yourself.', 1, 'Short, warm, and nothing more to do.'],
    ['Is there anything else exciting I can do for you today?', 0, 'Leave the script. Please.'],
    ['You will get a survey about this call.', 0, 'Turn it off.'],
  ],
  code: code('Change of data', 'Cancellation risk', 'Failed check', 'Billing question'),
  notes: [
    ['Holder has died, contract moved to Eleanor Price, same price', true],
    ['Link for the certificate sent, no hurry', true],
    ['All letters and calls to Walter Price are blocked', true],
    ['Cried on the phone', false],
  ],
  after: 'Tell your boss that you did that well.',
};

const wifiPass: CallJob = {
  kind: 'call',
  id: 'cc-password',
  title: 'The word on the sticker',
  who: 'f:Tamika',
  brief: 'Easy one, before Friday gets going.',
  minutes: 5,
  learn: 'cc-house',
  mood: 66,
  hello: 'Hi! My sister is visiting, and we cannot remember the Wi-Fi password. I know, I know.',
  asks: [
    { q: 'Did you ever change it, or is it still the one on the box?', a: 'Changed it? I did not know that one can.', need: true },
    { q: 'What is your sister\'s name?', a: 'Keisha? Why?', no: 'Friendly, but it opens no Wi-Fi.', mood: 0 },
  ],
  account: [{ name: 'Tamika Rhodes', rows: [['Box', 'White, model L2'], ['Password changed', 'Never']] }],
  guide: [['Wi-Fi password', ['Stands on the sticker under the box, unless somebody changed it', 'We cannot see it from here', 'Reset only if nobody knows it: it deletes all settings']]],
  say: [['Nobody remembers that one. Let us find it before your sister starts reading books.', 10, 'She laughs, and so do you.'], ['You should write it down.', -8, 'She should. Later.']],
  fixes: [
    { do: 'Ask her to turn the box over and read the sticker', ok: true, says: 'Oh! It is right there. "maple-otter-19". That is cute!', why: 'It was there all the time. It nearly always is.' },
    { do: 'Reset the box with a paper clip', says: 'Um. Now nothing works any more. Not even the TV.', why: 'A reset deletes everything, and the password was on the sticker.' },
    { do: 'Read her the password from the system', says: 'You can see my password?', why: 'You cannot. And if you could, it would be a problem.' },
  ],
  close: bye('So it is maple, otter, 19, with the little lines in between. Have fun with your sister.'),
  code: code('Technical, Wi-Fi', 'Technical, equipment', 'Change of data', 'Outage'),
  notes: [['Wi-Fi password was on the sticker under the box', true], ['Password is maple-otter-19', false], ['Everything works again', true]],
  after: 'Keisha says hi!',
};

const baby: CallJob = {
  kind: 'call',
  id: 'cc-baby',
  title: 'The baby on the line',
  who: 'f:The caller',
  brief: 'Account line, Friday evening in Ohio. You hear a baby, and a woman who is close to tears.',
  minutes: 7,
  learn: 'cc-tricks',
  mood: 40,
  impostor: true,
  hello: 'Please, please help me. (A baby cries.) My husband set all of this up, he is on a plane, and I am locked out of everything. I just need a new password. Shh, shh, baby.',
  verify: proof('4419', '43230', '8812', { pin: 'I do not know! He does all of that. Can you not see that I have a baby here?', zip: '43 ... 230?', phone: 'Is it the one that ends in 88 something? Just tell me.' }),
  asks: [
    { q: 'When does your husband land?', a: 'Tomorrow. That is too late! Please!', mood: 0 },
    { q: 'What do you need the internet for right now?', a: 'For the, the baby camera.', mood: 0 },
  ],
  account: [{ name: 'Daniel Moss', rows: [['Authorized users', 'None'], ['Status', 'Not married, one person in the household'], ['Notes', 'Yesterday: caller with a baby, failed the check']] }],
  guide: [['Failed check', ['Two details have to match, no exceptions', 'Never say which detail was right', 'Note it, and end the call politely']]],
  say: [
    ['That sounds like a terrible evening. I want to help, and I may only do it with two details that match.', 8, 'Kind and firm fit into one sentence.'],
    ['Nice try.', -20, 'If you are wrong, you just said that to a desperate mother.'],
  ],
  fixes: [
    { do: 'Send the new password to the email address that she gives you', locked: true, why: 'The baby was a recording. Daniel Moss has no wife.' },
    { do: 'Tell her that the ZIP code was right, only the PIN is missing', fatal: true, says: 'Oh, thank you! I will find the PIN.', why: 'You told her which detail was right. She calls your colleague in five minutes with one piece less to guess.' },
  ],
  close: [],
  code: code('Failed check', 'Change of data', 'Technical, Wi-Fi', 'Payment'),
  notes: [
    ['Caller with a crying baby, only the ZIP code matched, nothing changed', true],
    ['Second try after yesterday, told the team leader', true],
    ['Bad mother', false],
    ['Sent a new password', false],
  ],
};

const insults: CallJob = {
  kind: 'call',
  id: 'cc-insult',
  title: 'Somebody who only wants to shout',
  who: 'm:A customer',
  brief: 'It happens. You know the rule: warn, warn, end. You do not have to be a punching bag.',
  minutes: 6,
  learn: 'cc-abuse',
  mood: 45,
  hello: 'Finally! Are you as stupid as the last one? They only hire idiots over there, right?',
  asks: [
    { q: 'What happened with your internet?', a: 'It does not work, idiot, or why do you think I am calling a trash company with trash people?', need: true, mood: 0 },
    { q: 'What did I do to you?', a: 'You were born, haha.', mood: -12, no: 'Now it is about you, and he enjoys it.' },
  ],
  say: [
    ['I want to help you. I can only do that if we stay polite with each other.', 4, 'First warning. Calm, and with a way out.'],
    ['You are an idiot yourself.', -40, 'The recording only needs one sentence from you.'],
  ],
  fixes: [
    { do: 'Warn him a second time: if this goes on, you will end the call. Then end it, and tell him that he can call again at any time', ok: true, says: 'Whatever, you ...', why: 'Two warnings, a clear end, the door stays open. You did nothing wrong.' },
    { do: 'Put him on hold for 20 minutes', says: 'HELLO?! I will FIND you!', why: 'He does not cool down in there. And it is on the recording.' },
    { do: 'Just hang up', says: '(Click.)', why: 'Without a word it looks as if you ran away. Say it first.' },
    { do: 'Listen to it to the end', says: 'And your mother ...', why: 'Nobody pays you for that.' },
  ],
  close: [
    ['Breathe out, stand up for a minute, and tell Tin about it', 1, 'That is part of the job as well.'],
    ['Take the next call right away', 0.4, 'The next one gets the rest of your anger.'],
    ['Look up his address', 0, 'No. Never.'],
  ],
  code: code('Technical, equipment', 'Cancellation risk', 'Payment', 'Failed check'),
  notes: [
    ['Insulted me from the first sentence, two warnings, ended the call at 01:52', true],
    ['His words: "trash company with trash people"', true],
    ['Total psycho', false],
    ['Said that his internet does not work, no details', true],
  ],
};

const lateFee: HuntJob = {
  kind: 'hunt',
  id: 'cc-wrongbill',
  title: 'Three wrong lines',
  who: 'odette',
  brief: 'This bill goes to Mr. Brandt in an hour, and he counts every cent. The contract is on top. Which three lines are wrong?',
  minutes: 7,
  learn: 'cc-bill',
  ask: 'Compare the bill with the contract. Mark the three wrong lines.',
  source: { look: 'card', head: 'Contract Brandt', rows: [['Plan', 'Glow 300, 59 dollars'], ['Modem', 'His own, no rental'], ['Autopay discount', '5 dollars'], ['Paid the last bill', '1 March, due on 5 March'], ['Outage credit', '4 dollars for 2 days']] },
  table: {
    head: ['Bill of 1 April', 'Dollars'],
    rows: [
      ['Glow 300, 1 to 30 April', '59.00'],
      ['Modem rental', '10.00'],
      ['Autopay discount', '-5.00'],
      ['Late fee for March', '9.00'],
      ['Outage credit, 2 days', '-2.00'],
    ],
  },
  wrong: [
    { at: 1, why: 'He has his own modem, so there is no rental.' },
    { at: 3, why: 'He paid on the 1st, and it was due on the 5th.' },
    { at: 4, why: 'Two days are 4 dollars, not 2.' },
  ],
  after: 'If that had gone out, we would hear about it until Christmas.',
};

const brandt: ChainJob = {
  kind: 'chain',
  id: 'cc-brandt',
  title: 'Mr. Brandt, chapter five',
  who: 'tin',
  brief: 'This is the one. He has called four times, he knows a journalist, and the client is listening to the call. You are ready. I would not give it to you if you were not.',
  minutes: 22,
  due: 120,
  learn: 'cc-angry',
  parts: [
    {
      kind: 'call',
      id: 'cc-brandt-1',
      title: 'Call number five',
      who: 'm:Mr. Brandt',
      brief: 'He moved on 1 March. His internet did not move with him.',
      minutes: 11,
      mood: 16,
      hello: 'FIVE calls! Five! I moved three weeks ago, I pay for two addresses, I have internet at NEITHER of them, and every single one of you promised to call me back!',
      verify: proof('9071', '43017', '4402', { pin: '9071. I can say it in my sleep by now.' }),
      asks: [
        { q: 'What exactly did they promise you the last time?', a: 'A technician on Monday. I took the day off. NOBODY came.', need: true, mood: 5 },
        { q: 'Which of the two addresses is the one where you live now?', a: '212 Lakeview. For three weeks!', need: true, mood: 3 },
        { q: 'Did you call the right number?', a: 'I am going to pretend I did not hear that.', mood: -20, no: 'Five times, yes.' },
      ],
      account: [
        { name: 'Old: 9 Cedar Court', rows: [['Status', 'Active, billed until today'], ['Moved out', '1 March, noted on 2 March']] },
        { name: 'New: 212 Lakeview', rows: [['Order', 'Stuck since 2 March: "Old address still active"'], ['Technician', 'Never booked'], ['Billed since', '1 March']] },
      ],
      guide: [['Order is stuck', ['Two active addresses block each other', 'End the old one first, then the new order runs by itself', 'Then book the technician while the customer is on the line']], MONEY],
      say: [
        ['Five calls, three weeks, two bills, and a day off for nothing. I would be furious. I am not going to promise you a call. I am going to do it now.', 30, 'Every fact, and no more promises.'],
        ['I apologize for the inconvenience.', -8, 'An inconvenience is a slow elevator.'],
        ['The others made mistakes, not me.', -16, 'To him, you are all Lantern.'],
      ],
      fixes: [
        { do: 'End the old address as of 1 March, so that the new order can run, and book the technician for tomorrow 8 to 12 while he is on the line', ok: true, locked: true, says: 'It is in my mail? With a number? ... So that was all? One old address?', why: 'You found the reason that four people before you had missed.' },
        { do: 'Ask him to wait for a call from the technical team', locked: true, says: 'NO!', why: 'Number five.' },
        { do: 'Send a technician without looking at the order', locked: true, says: 'Like on Monday?', why: 'The order is stuck. Nobody would come, again.' },
      ],
      close: [
        ['Tomorrow, 8 to 12, 212 Lakeview, your number is LV-2207. I will call you at 12:15 to hear if it works. My name is Alex.', 1, 'A time, a place, a number, a name. And one promise that is yours alone.'],
        ['Somebody will take care of the rest.', 0, 'Somebody. Again.'],
        ['Is there anything else?', 0.4, 'He has two wrong bills. Yes, there is.'],
      ],
      code: code('Technician visit', 'Billing question', 'Cancellation risk', 'Change of data'),
      notes: [
        ['Order was stuck because the old address was still active, ended it as of 1 March', true],
        ['Technician booked, tomorrow 8 to 12, number LV-2207', true],
        ['I call him at 12:15 tomorrow', true],
        ['Knows a journalist, be careful', false],
      ],
    },
    {
      kind: 'count',
      id: 'cc-brandt-2',
      title: 'What do we owe him?',
      who: 'odette',
      brief: 'He paid for two addresses from 1 to 21 March, and had internet at none. Glow 300, 62 dollars a month. March has 31 days.',
      minutes: 4,
      paper: { look: 'note', head: 'Brandt, March', rows: [['Plan, each address', '62 dollars'], ['Days without service', '21'], ['Days in March', '31']] },
      asks: [
        { q: 'What does one day cost at one address?', is: 2, unit: 'dollars', hint: '62 divided by 31.', why: '62 / 31 = 2' },
        { q: '21 days, two addresses. How much does he get back?', is: 84, unit: 'dollars', hint: '2 dollars, times 21 days, times two addresses.', why: '2 x 21 x 2 = 84' },
      ],
    },
    {
      kind: 'write',
      id: 'cc-brandt-3',
      title: 'Put it in writing',
      who: 'odette',
      brief: 'He wants it in writing. So does the client. Four sentences.',
      minutes: 5,
      medium: 'mail',
      to: 'Mr. Brandt',
      subject: 'Your internet at 212 Lakeview, technician tomorrow, case LV-2207',
      slots: [
        { ask: 'Begin with what counts', options: [['Your technician comes tomorrow between 8 and 12, case number LV-2207.', 1, 'The one thing he wants to know, first'], ['Thank you for being a valued customer.', 0, 'Not this month'], ['As discussed on the phone, I am writing to you regarding the above-mentioned matter.', 0.2, 'He stopped reading at "regarding"']] },
        { ask: 'What went wrong', options: [['Your order was blocked because your old address was still active, and we should have seen that on 2 March.', 1, 'The reason, and whose mistake it was'], ['Due to a system error, there was a delay.', 0.3, 'It was not the system. Four people did not look'], ['There were some misunderstandings.', 0.1, 'He understood everything very well']] },
        { ask: 'The money', options: [['You get back 84 dollars for the 21 days. They come off your April bill.', 1, 'How much, for what, and where he sees it'], ['We will look into a possible compensation.', 0.2, 'Look into? Possible?'], ['The money will be refunded.', 0.5, 'How much, and when?']] },
        { ask: 'The end', options: [['I will call you tomorrow at 12:15. If anything happens before that, this mail reaches me directly. Alex', 1, 'One person, one time, one address'], ['Please do not reply to this mail.', 0, 'Oh no'], ['We hope to have been of service.', 0.2, 'Hope is not a service']] },
      ],
    },
  ],
  after: 'The client called. They want to use this call for training. YOUR call.',
};

export const HAND = { cat, dictation, firstBill, whenChat, email, fishtank, husband, colleague, double, listen, outage, chats, homeoffice, rick, creditMath, baird, widow, wifiPass, baby, lateFee, insults, brandt };
