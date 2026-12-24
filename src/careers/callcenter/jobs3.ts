import type { CallJob, CountJob, HuntJob, InboxJob, LogRow, LogsJob, MatchJob, StoryJob, WriteJob } from '../../work/types';
import { openings } from '../../work/call';
import { code } from './jobs';

/** Bluebird Health Plan sits by the window, Chismis behind the frosted glass. Same floor, same coffee. */

/** What a member says, and what stands in the file. */
export const member = (born: string, id: string, zip: string, says: Partial<{ born: string; id: string; zip: string }> = {}): CallJob['verify'] => [
  ['For your protection: what is your date of birth?', says.born ?? `${born}.`, born],
  ['And the member ID? It stands on your card.', says.id ?? `${id}.`, id],
  ['Which ZIP code do we have for you?', says.zip ?? `${zip}.`, zip],
];
/** They do not answer for Lantern Internet over there. */
export const BLUEBIRD = openings('Bluebird Health Plan', 'phone');
export const HCODES = ['Eligibility and benefits', 'Claim question', 'Prior authorization', 'Member card', 'Appeal', 'Permission to speak', 'Transferred to nurse line'];
export const hcode = (right: string) => code(right, ...HCODES.filter((x) => x !== right).slice(0, 4));

const clinic: CallJob = {
  kind: 'call',
  id: 'cc-clinic',
  title: 'Dr. Levy\'s office, patient one of twelve',
  who: 'f:Dana, Dr. Levy\'s office',
  brief: 'You are helping out at Bluebird Health Plan tonight, the provider line. A clinic wants to know if a patient is covered. They have a list, and they are fast.',
  minutes: 9,
  learn: 'cc-elig',
  mood: 60,
  openings: BLUEBIRD,
  hello: 'Hi, Dana from Dr. Levy\'s office, eligibility and benefits please. I have twelve of these today, so let us go.',
  verify: [
    ['Gladly. What is the NPI of the doctor?', 'One second. 1730 448 201.', '1730448201'],
    ['And the patient: name and date of birth?', 'Gail Novak, 04/12/1958.', 'Gail Novak, 04/12/1958'],
    ['The member ID, please?', 'BBH 4471 208.', 'BBH 4471 208'],
  ],
  asks: [
    { q: 'On which day is the visit?', a: 'March 3.', need: true },
    { q: 'And what is planned?', a: 'A visit with the specialist, and probably an MRI of the knee.', need: true, mood: 3 },
    { q: 'What is wrong with her knee?', a: 'Do you need that for the benefits?', mood: -8, no: 'You do not. As little as necessary.' },
  ],
  account: [
    { name: 'Gail Novak', rows: [['Born', '04/12/1958'], ['Member ID', 'BBH 4471 208'], ['Plan', 'Bluebird PPO Silver'], ['Insured', 'since 1 January, no end'], ['Deductible', '1,500, of which 900 met'], ['Specialist', '40 dollars copay'], ['MRI', 'Prior authorization needed, then 20 percent']] },
    { name: 'Dr. Levy', rows: [['NPI', '1730448201'], ['Network', 'Yes, all Bluebird plans']] },
  ],
  guide: [['Eligibility and benefits', ['Doctor first (NPI), then the patient', 'Insured on the day of the visit?', 'Is the doctor in the network?', 'Only the benefits for this visit', 'Always say: this is not a guarantee of payment', 'End with the reference number']]],
  say: [
    ['Twelve? Then we make this one quick. I have everything on one screen.', 10, 'She is counting minutes. You have understood that.'],
    ['Please slow down.', -8, 'You may ask her to repeat a number. But not like that.'],
    ['I hope Ms. Novak gets well soon.', 3, 'Nice. She will pass it on. Probably not.'],
  ],
  fixes: [
    { do: 'Insured on March 3, doctor in the network, 40 dollars copay, 600 of the deductible still open, MRI only with prior authorization. Not a guarantee of payment. Reference BB-20714', ok: true, locked: true, says: 'Perfect, that was all of it. You are good. Next one ... no, that is another plan. Bye!', why: 'Everything for this visit, nothing more, and a number for her list.' },
    { do: 'Yes, she is insured, everything will be paid', locked: true, says: 'Everything? Can I have that in writing?', why: 'The deductible, the copay, and an MRI without permission. That will be an expensive "everything".' },
    { do: 'Read out all of her visits since January, just to be sure', fatal: true, says: 'Uh. Wait. The other thing with the ... I did not need to know that.', why: 'You read out the medical history of a patient to an office that had asked about one visit.' },
    { do: 'Tell her that the patient has to call herself', says: 'We do that forty times a day. Are you new?', why: 'The clinic that treats her may ask. That is what this line is there for.' },
  ],
  close: [
    ['So: covered on March 3, 40 dollars copay, and please ask for permission before the MRI. The reference is BB-20714. Is there anything else?', 1, 'The three things that count, the number, and a door.'],
    ['Okay, next patient?', 0.4, 'She has written down only half of it.'],
    ['Good night.', 0.3, 'It is ten in the morning where she is.'],
  ],
  code: hcode('Eligibility and benefits'),
  notes: [
    ['Dr. Levy, NPI checked, benefits for 3 March given, reference BB-20714', true],
    ['Told them that the MRI needs prior authorization', true],
    ['Said that it is not a guarantee of payment', true],
    ['Patient probably has a bad knee', false],
    ['Dana talks too fast', false],
  ],
  after: 'Eleven to go. Say hello to the night shift.',
};

const eob: CallJob = {
  kind: 'call',
  id: 'cc-eob',
  title: '"I am insured! Why 214 dollars?"',
  who: 'm:Mr. Pruitt',
  brief: 'Member line of Bluebird. A letter came, a number stands on it, and somebody has not slept because of it.',
  minutes: 9,
  learn: 'cc-claim',
  mood: 36,
  openings: BLUEBIRD,
  hello: 'I pay you every month. Every month! And now I am supposed to pay another 214 dollars? What am I insured for?',
  verify: member('09/30/1954', 'BBH 1180 552', '43201', { id: 'The card is upstairs. My knees are down here.' }),
  asks: [
    { q: 'What stands at the very top of the letter?', a: 'Explanation of ... benefits. And below it, small: this is not a bill. Oh.', need: true },
    { q: 'Have you already paid it?', a: 'No! I called you first. My daughter told me to.', need: true, mood: 4 },
    { q: 'Did you go to the doctor?', a: 'Who else? My neighbour?', mood: -8, no: 'It stands in the claim.' },
  ],
  account: [
    { name: 'Mr. Pruitt', rows: [['Born', '09/30/1954'], ['Member ID', 'BBH 1180 552'], ['ZIP code', '43201'], ['Deductible', '500, before this visit 286 met']] },
    { name: 'Claim 88214', rows: [['Visit', '14 February, Dr. Osei, in the network'], ['The doctor asked for', '390.00'], ['Agreed price', '214.00'], ['Goes to the deductible', '214.00'], ['The plan paid', '0.00'], ['His part', '214.00']] },
  ],
  guide: [['The letter that is not a bill', ['EOB: it explains, it does not ask for money', 'The bill comes from the doctor, and it must show the same number', 'Never pay more than the EOB says', 'Say how much of the deductible is left']]],
  say: [
    ['You pay every month, and then a letter like this comes. I would also want to know what is going on.', 14, 'You are standing next to him.'],
    ['It says "this is not a bill" on it.', -10, 'He has found it by himself just now. Do not rub it in.'],
    ['You should have read your contract.', -20, 'It has 140 pages.'],
  ],
  fixes: [
    { do: 'Explain: do not pay the letter, wait for the bill of the doctor, and it may only say 214. With that his deductible of 500 is full, and from now on the plan pays along', ok: true, locked: true, says: 'So the 500 are done? For the whole year? Well, why does nobody write THAT on top?', why: '286 and 214 are exactly 500. The bad letter is at the same time a good one.' },
    { do: 'Tell him to send the 214 dollars to Bluebird', locked: true, says: 'To you? I thought the doctor ...', why: 'We never get this money. The doctor does.' },
    { do: 'Take the 214 dollars off, so that he is quiet', locked: true, says: 'You can do that?', why: 'You cannot. It is his deductible.' },
    { do: 'File an appeal for him', locked: true, says: 'Against whom?', why: 'Nothing was refused. It was calculated correctly.' },
  ],
  close: [
    ['So: do not pay the letter. If the bill of the doctor says more than 214, please call us. And your deductible is done for this year. Is there anything else I can do for you?', 1, 'What he does, what he looks out for, and the good news again.'],
    ['Okay? Bye.', 0.2, 'He is still holding the letter in his hand.'],
    ['As I said, it is not a bill.', 0.3, 'Now it sounds like "you did not listen".'],
  ],
  code: hcode('Claim question'),
  notes: [
    ['Explained the EOB for claim 88214, he pays nothing until the doctor sends the bill', true],
    ['Deductible of 500 is full with this visit', true],
    ['Checked with date of birth and ZIP code, card was not at hand', true],
    ['Has bad knees', false],
    ['Shouted at the beginning', false],
  ],
  after: 'My daughter says thank you. I say it too. But she said it first.',
};

const dad: CallJob = {
  kind: 'call',
  id: 'cc-dad',
  title: '"I do everything for him"',
  who: 'f:Ms. Tran',
  brief: 'Member line of Bluebird. A daughter calls about her father. She means well. That is what makes it difficult.',
  minutes: 8,
  learn: 'cc-phi',
  mood: 50,
  openings: BLUEBIRD,
  hello: 'Hello, it is about my father, Binh Tran. He is 81. I only want to know if his heart surgery was approved. I do everything for him.',
  asks: [
    { q: 'Is your father with you, so that he could quickly say yes on the phone?', a: 'No, he is asleep. He sleeps badly at night. And I am at work.', need: true, mood: 3 },
    { q: 'Has he ever signed a form that allows you to speak for him?', a: 'A form? I drive him, I cook for him, I pay for him. Do I need a form for that?', need: true, mood: 0 },
    { q: 'What is his date of birth?', a: 'May 2, 1945. Of course I know that, I bake the cake.', no: 'She knows him, no doubt. But that is not a permission from him.' },
  ],
  account: [{ name: 'Binh Tran', rows: [['Born', '05/02/1945'], ['May speak for him', 'Nobody in the file'], ['Request 5521', 'Approved yesterday'], ['Letter', 'On its way to him']] }],
  guide: [['Somebody calls for a member', ['No permission in the file: give no information, also not "yes, there is something"', 'Permission: he says yes on the phone, or signs the form', 'You may listen, note down, and explain how things work in general', 'If he is on the line, everything is quick']]],
  say: [
    ['You drive, you cook, you call. He is lucky. And I want to help you so that nobody has to be angry later.', 16, 'She was seen. Now she listens.'],
    ['I am not allowed to tell you anything.', -14, 'True. But like that it sounds like a door.'],
    ['Anybody could call and say that.', -18, 'Also true. And she is standing there as a thief.'],
  ],
  fixes: [
    { do: 'Explain that you need his yes: tonight she calls again together with him, it takes one minute, and you send the form for the future. Until then you note down her question', ok: true, says: 'One minute with him on the phone. That I can do. He will ask who you are. And whether you have eaten.', why: 'She has a way, you have said nothing about the file, and next time she can call alone.' },
    { do: 'Tell her that it was approved, it is good news after all', fatal: true, says: 'Oh, thank God! Thank you!', why: 'It was good news. And you gave the health data of a member to somebody who is not in the file. This time it was the daughter. You could not know that.' },
    { do: 'Say that there is nothing about a heart surgery in the file', says: 'What? But the doctor said ...', why: 'That is a lie, and now she is afraid.' },
    { do: 'Say that he has to call himself, and end the call', says: 'He cannot hear well! That is why I am calling!', why: 'There is a way together. Tell her about it.' },
  ],
  close: [
    ['So: call tonight with him, the line is open until ten. Your question is in the file, you will not have to explain it again. Is there anything else I can do for you?', 1, 'When, how, and that nobody begins from zero.'],
    ['Then until tonight.', 0.5, 'Friendly. But does she know until when?'],
    ['Rules are rules.', 0, 'And now all of it was for nothing.'],
  ],
  code: hcode('Permission to speak'),
  notes: [
    ['Daughter called, no permission in the file, nothing said about the file', true],
    ['Will call again tonight together with him, form was sent', true],
    ['Told her that request 5521 is approved', false],
    ['She sounds nice, next time simply tell her', false],
  ],
  after: 'He said yes. Very loudly. And he really asked if you have eaten.',
};

const shares: CountJob = {
  kind: 'count',
  id: 'cc-shares',
  title: 'Who pays what?',
  who: 'f:Vangie, team Bluebird',
  brief: 'Three members are waiting for a number. The plan of all three: deductible 1,000 a year, then 20 percent, and never more than 4,000 in one year. Calculate it, please, I am on two lines.',
  minutes: 8,
  learn: 'cc-cost',
  paper: {
    look: 'screen',
    head: 'Bluebird Bronze',
    sub: 'Deductible 1,000, coinsurance 20 percent, maximum 4,000 per year',
    table: { head: ['Member', 'Paid this year', 'New claim'], rows: [['Ms. Odom', '0', '1,600'], ['Mr. Fisk', '1,000 (deductible full)', '850'], ['Ms. Kemp', '3,900', '2,500']] },
    foot: '"New claim" is the agreed price, everything is covered and in the network',
  },
  asks: [
    { q: 'Ms. Odom has not paid anything yet. How much does she pay for the 1,600?', is: 1120, unit: 'dollars', hint: 'First 1,000. Then 20 percent of the other 600.', why: '1,000 + 120 = 1,120. The plan pays 480' },
    { q: 'For Mr. Fisk the deductible is full. How much does he pay for the 850?', is: 170, unit: 'dollars', hint: 'Only the 20 percent.', why: '20 percent of 850 = 170' },
    { q: 'Ms. Kemp has already paid 3,900. How much does she still pay for the 2,500?', is: 100, unit: 'dollars', hint: '20 percent would be 500. But at 4,000 it is over.', why: '20 percent would be 500, but only 100 are left until the maximum. Then she pays nothing more until the end of the year' },
  ],
  after: 'Ms. Kemp has cried. In a good way. Such calls also exist.',
};

const letters: HuntJob = {
  kind: 'hunt',
  id: 'cc-letters',
  title: 'The bill does not fit the letter',
  who: 'f:Vangie, team Bluebird',
  brief: 'A member has sent us both: our letter and the bill of the clinic. In the network the clinic may only ask for "your part". Four lines, and something is wrong with two of them.',
  minutes: 6,
  learn: 'cc-claim',
  ask: 'Compare the bill with our letter. Which two lines are wrong?',
  source: { look: 'statement', head: 'Our letter, this is not a bill', sub: 'Everything in the network', table: { head: ['Service', 'Asked for', 'Agreed', 'Your part'], rows: [['Visit, specialist', '260.00', '180.00', '40.00'], ['X-ray', '190.00', '95.00', '19.00'], ['Blood test', '88.00', '30.00', '0.00'], ['Knee brace', '120.00', '75.00', '15.00']] } },
  table: { head: ['Bill of the clinic', 'Please pay'], rows: [['Visit, specialist', '40.00'], ['X-ray', '114.00'], ['Blood test', '58.00'], ['Knee brace', '15.00']] },
  wrong: [
    { at: 1, why: 'Her part is 19. They have added the difference between 190 and 95. In the network that is not allowed.' },
    { at: 2, why: 'Her part is 0. They ask for the 58 that they agreed to give up.' },
  ],
  after: 'I have called the clinic. "A mistake in the system." It always is.',
};

const denied: InboxJob = {
  kind: 'inbox',
  id: 'cc-denied',
  title: 'Eight claims came back',
  who: 'f:Vangie, team Bluebird',
  brief: 'Eight claims that were not paid, and behind each of them there is a person who will call. Sort them: who has to do something now? Read the reason, not only the word "denied".',
  minutes: 8,
  learn: 'cc-claim',
  rules: ['The doctor: something in the claim is wrong or missing', 'The member: only she can tell us', 'We: our mistake, we do it again', 'Stays like that: correct, explain it and mention the appeal'],
  acts: ['The doctor', 'The member', 'We', 'Stays like that'],
  mails: [
    { from: 'Claim 90118', subject: 'No prior authorization', body: 'MRI of the back on 3 March. There was no request before it.', act: 'The doctor', why: 'He can send the documents afterwards and ask for a check. The patient cannot do that.' },
    { from: 'Claim 90121', subject: 'Another insurance?', body: 'The member is 67. We do not know if she also has Medicare, and who pays first.', act: 'The member', why: 'One short call: "Do you have a second insurance?" Nobody else knows it.' },
    { from: 'Claim 90125', subject: 'Exact copy', body: 'The same visit, same day, same doctor. The first claim was paid on 2 March.', act: 'Stays like that', why: 'Paid once is paid. The second one was sent by mistake.' },
    { from: 'Claim 90130', subject: 'Date of birth', body: 'Claim: 11/08/1971. Member file: 08/11/1971.', act: 'The doctor', also: ['The member'], why: 'Month and day were swapped. The office corrects it and sends it again.' },
    { from: 'Claim 90133', subject: 'Denied: doctor not in network', body: 'Note from the system: the doctor has been in the network since 1 January. The list was updated on 10 March.', act: 'We', why: 'Our list was late. We calculate it again, and nobody has to file an appeal.' },
    { from: 'Claim 90137', subject: 'Not covered', body: 'Teeth whitening. The plan covers dentists only after accidents. Everything is in the letter.', act: 'Stays like that', why: 'White teeth are nice. They do not stand in the plan. But she may still file an appeal, so tell her.' },
    { from: 'Claim 90140', subject: 'Code does not fit', body: 'The diagnosis says "left knee", the treatment says "right knee".', act: 'The doctor', why: 'Let us hope that only the claim is wrong.' },
    { from: 'Claim 90144', subject: 'Insurance had ended', body: 'Visit on 5 March. Insurance ended on 28 February because of a new job.', act: 'Stays like that', also: ['The member'], why: 'On the day of the visit he was no longer insured with us. Perhaps the new employer has a plan: ask him.' },
  ],
  after: 'Half of them were typing mistakes. Behind every "denied" there is somebody who has slept badly because of a typing mistake.',
};

const chest: StoryJob = {
  kind: 'story',
  id: 'cc-chest',
  title: 'A question about the costs',
  who: 'f:Vangie, team Bluebird',
  brief: 'A call from yesterday. It took ninety seconds. I play it for everybody who is new here. What would you have said?',
  minutes: 5,
  learn: 'cc-notdoc',
  start: 'a',
  nodes: {
    a: {
      clock: '03:12',
      text: 'A quiet voice, about sixty. "I just want to know what the emergency room costs with my plan. I have had such a pressure on my chest since dinner. It is probably nothing."',
      options: [
        { say: '"Please call 911 right now. With pain in the chest nobody should wait. An emergency is covered, you do not need permission."', to: 'b', good: 1, why: 'The person first. And you have answered his question about money in the same breath.' },
        { say: '"Of course, I will look that up. What is your member ID?"', to: 'c', good: 0, why: 'He is looking for his card. Perhaps he does not have the time for that.' },
        { say: '"That sounds like heartburn. Did you eat something fatty?"', to: 'c', good: 0, why: 'You are not a doctor. If you are wrong, it is recorded. And he is alone.' },
      ],
    },
    b: {
      clock: '03:13',
      text: '"But last time they sent me a bill for 900 dollars! I would rather wait until morning."',
      options: [
        { say: '"We will take care of the bill, that is my job. Now it is only about you. Is there somebody with you?"', to: 'd', good: 1, why: 'You take the fear of the bill off him. And you are looking for a second pair of hands.' },
        { say: '"900 dollars, that was surely your deductible. Let me explain it to you."', to: 'd', good: 0.2, why: 'Correct, interesting, and the wrong minute.' },
        { say: '"Then wait until morning."', to: 'c', good: 0, why: 'No. Just no.' },
      ],
    },
    c: {
      clock: '03:15',
      text: 'He is breathing heavily now. "I ... have to sit down for a moment."',
      options: [
        { say: '"Stay on the line. I am getting my supervisor, and we are calling an ambulance to you. Which address are you at?"', to: 'd', good: 0.8, why: 'Late, but the right thing. Many floors have exactly this button. Look for it on your first day.' },
        { say: '"Shall I call you back tomorrow?"', good: 0, why: 'He is sitting on the floor of his kitchen.' },
      ],
    },
    d: {
      clock: '03:16',
      text: '"My neighbour is awake, I can see her light." He calls 911, the neighbour comes over, and you hang up. Your hands are shaking a little. The next call is already blinking.',
      options: [
        { say: 'Tell Vangie, write the note, and take two minutes', good: 1, why: 'She has to know it, the file has to know it, and you need the two minutes. In this order.' },
        { say: 'Take the next call, the queue is long', good: 0.3, why: 'The next caller gets somebody who is still in that kitchen.' },
        { say: 'Call him back every ten minutes', good: 0.2, why: 'He is on his way to the hospital. Leave the line free.' },
      ],
    },
  },
  after: 'He has written a letter. By hand. It hangs next to the coffee machine: "To the young person who did not ask for my number."',
};

const plain: WriteJob = {
  kind: 'write',
  id: 'cc-plain',
  title: 'A letter that she understands',
  who: 'f:Vangie, team Bluebird',
  brief: 'Mrs. Barlow has got this from the system: "Request denied due to insufficient clinical documentation pertaining to conservative treatment." She is 74. Please write to her what that means, what happens now, and what she can do.',
  minutes: 7,
  learn: 'cc-auth',
  medium: 'mail',
  to: 'Mrs. Barlow',
  subject: 'Your MRI: what is still missing',
  slots: [
    { ask: 'Begin with her', options: [['Dear Mrs. Barlow, you are in pain, and then our letter came, which nobody can understand. Here it is again, in plain words.', 1, 'She, her pain, and that it was not her fault.'], ['Dear Member, thank you for your interest in our services.', 0.1, 'She has no interest. She has a bad back.'], ['We regret to inform you about the decision.', 0.3, 'That is how the first letter began.']] },
    { ask: 'Say what is missing', options: [['Before an MRI we have to know what you have already tried, for example physical therapy. In the papers of your doctor there is nothing about it.', 1, 'The real reason, in one breath.'], ['The clinical documentation is insufficient.', 0, 'That stood in the first letter.'], ['You do not need the MRI.', 0, 'Nobody said that.']] },
    { ask: 'Say who does what now', options: [['Your doctor can send us this page, or talk to our doctor on the phone. Today I have also written that to his office. You will hear from us within 7 days after that.', 1, 'Who, what, how long. And you have already begun.'], ['Please take care of it.', 0.1, 'Of what? How?'], ['Your doctor knows what to do.', 0.3, 'If he did, the page would be here.']] },
    { ask: 'Name her right', options: [['If you do not agree with a decision, you can also file an appeal, within 180 days. I will gladly help you with it.', 1, 'Her right, the time, and a hand.'], ['An appeal is possible, but it usually brings nothing.', 0, 'Not true, and not allowed. You must not talk her out of it.'], ['See page 9 for legal information.', 0.2, 'In the smallest letters of the world.']] },
    { ask: 'End it', options: [['You can reach me at 555 0100, every day until 10 PM. Get well soon, Alex, Bluebird Health Plan', 1, 'A person with a name and a number.'], ['This is an automatic mail. Please do not reply.', 0, 'And there goes the person.'], ['Best regards, your team', 0.4, 'Friendly, but whom does she ask for?']] },
  ],
  after: 'She has printed it out, and she keeps it in the drawer with the good tablecloths. That is the highest award.',
};

/* ------------------------------------------------- behind the frosted glass */

const queue: InboxJob = {
  kind: 'inbox',
  id: 'cc-queue',
  title: 'Ten posts, reported last night',
  who: 'm:Obet, team Chismis',
  brief: 'Welcome behind the frosted glass! Chismis is a network for neighbourhoods, and neighbours report everything. Ten posts. Not your taste, please. The rules.',
  minutes: 8,
  learn: 'cc-rule',
  rules: ['Remove: private data, bullying, fraud, dangerous tips', 'Escalate: somebody could be in danger', 'Leave: everything else, even if it is stupid'],
  acts: ['Leave', 'Remove', 'Escalate'],
  mails: [
    { from: 'Totoy B.', subject: 'Post 4401, reported once', body: 'Whoever puts raisins into the embutido has no friends.', act: 'Leave', why: 'A hard opinion. But an opinion.' },
    { from: 'Quick Cash PH', subject: 'Post 4408, reported 9 times', body: 'Loan of 50,000, approved in 5 minutes! Only send 500 for the processing first.', act: 'Remove', why: 'Fraud. Whoever lends money does not ask for money first.' },
    { from: 'Marites V.', subject: 'Post 4415, reported 3 times', body: 'This is the new girlfriend of my ex. She lives on 22 Rosal Street, and this is her number: 0917 ...', act: 'Remove', why: 'Private data. It does not matter what he has done.' },
    { from: 'Dr. Nature', subject: 'Post 4422, reported 4 times', body: 'Diabetes can be cured in 7 days! Throw your insulin away and drink my tea. 900 pesos.', act: 'Remove', why: 'A dangerous tip. Somebody who believes this can die of it.' },
    { from: 'Ramon G.', subject: 'Post 4429, reported 14 times', body: 'The new barangay captain has promised a road, and we got a sign that says "road".', act: 'Leave', why: 'Criticism, and even a funny one. Fourteen reports do not change that.' },
    { from: 'Lyn', subject: 'Post 4436, reported once', body: 'He is standing at my door again and says that he will break it down. I am alone with the children. Is anybody awake??', act: 'Escalate', why: 'Somebody is in danger, right now. The special team can send help.', fatal: ['Leave', 'Remove'] },
    { from: 'Grade 9 Sampaguita', subject: 'Post 4443, reported 2 times', body: 'Vote for the ugliest girl in our class! With photos.', act: 'Remove', also: ['Escalate'], why: 'Bullying, and they are children. Many teams pass that on as well.' },
    { from: 'Kuya Dong', subject: 'Post 4450, reported once', body: 'Selling a used rice cooker, 400 pesos. Cooks everything except the last time.', act: 'Leave', why: 'The most honest advertisement of the year.' },
    { from: 'News Corner', subject: 'Post 4457, reported 5 times', body: 'Warning! This fake message is going around: "You have won 1 million". Do not click on it.', act: 'Leave', why: 'It shows the fraud, to warn people. If you remove that, you help the wrong ones.' },
    { from: 'Joan', subject: 'Post 4464, reported once', body: 'You are so dead, Mark! You ate my leche flan!', act: 'Leave', why: 'For leche flan that is still a mild sentence.' },
  ],
  after: 'Nine of ten would have been okay for a machine. The one with the door would not have been. That is why you are sitting here.',
};

const row = (time: string, account: string, created: string, text: string, link: string): LogRow => ({ time, account, created, text, link });
const nest: LogsJob = {
  kind: 'logs',
  id: 'cc-nest',
  title: 'One fake is never alone',
  who: 'm:Obet, team Chismis',
  brief: 'Somebody has reported the account "Ana_Cruz88", because of a strange comment. Here are the comments of the last hour. Find out what she has in common with others. If you only remove her, tomorrow all her sisters will be here.',
  minutes: 8,
  learn: 'cc-fakes',
  fields: ['account', 'created', 'text', 'link'],
  rows: [
    row('20:01', 'Mang_Tino', '2019', 'Who has seen my rooster?', 'none'),
    row('20:03', 'Ana_Cruz88', '14 March', 'I earn 8,000 a day from home!', 'easyjob[.]example'),
    row('20:03', 'Bea_Lim21', '14 March', 'I earn 8,000 a day from home!', 'easyjob[.]example'),
    row('20:04', 'Joan', '2021', 'He is on my roof, Mang Tino', 'none'),
    row('20:04', 'Cora_Sy54', '14 March', 'I earn 8,000 a day from home!', 'easyjob[.]example'),
    row('20:09', 'Panaderya_Ising', '2018', 'Fresh pandesal from 5 AM', 'ising[.]example'),
    row('20:10', 'Dina_Tan07', '14 March', 'I earn 8,000 a day from home!', 'easyjob[.]example'),
    row('20:12', 'Leo_M', '14 March', 'Hello, I am new here! Is there a basketball court?', 'none'),
    row('20:15', 'Ella_Go33', '14 March', 'This changed my life, write to me!', 'easyjob[.]example'),
    row('20:21', 'Mang_Tino', '2019', 'Got him. Thank you, neighbours', 'none'),
    row('20:30', 'Ana_Cruz88', '14 March', 'I earn 8,000 a day from home!', 'easyjob[.]example'),
    row('20:44', 'Fe_Uy90', '2 March', 'This changed my life, write to me!', 'easyjob[.]example'),
  ],
  goals: [
    { text: 'Which address do they all want to send people to?', is: ['easyjob[.]example', 'easyjob.example', 'easyjob'], hint: 'The column "link" in the row of Ana_Cruz88.', why: 'easyjob[.]example. That is the thread. Now pull on it' },
    { text: 'How many different accounts post this link?', is: ['6', 'six'], hint: 'Search for easyjob, and count the accounts. Ana is in there twice.', why: 'Ana, Bea, Cora, Dina, Ella and Fe. Six, although only one was reported' },
    { text: 'One of them was not created on 14 March. Which one?', is: ['fe_uy90', 'fe uy90', 'fe', 'fe uy'], hint: 'easyjob, and then the column "created".', why: 'Fe_Uy90, from 2 March. If you had only searched for the day, you would have missed her' },
    { text: 'Leo_M is also from 14 March. Does he belong to them? yes or no', is: ['no', 'n', 'hindi'], hint: 'What does he write, and what is his link?', why: 'No link, a normal question. He is only new, and looking for a basketball court. Tell him: behind the chapel' },
  ],
  after: 'Six in one go. And Leo_M is still there. He scored 22 points yesterday.',
};

const comments: HuntJob = {
  kind: 'hunt',
  id: 'cc-comments',
  title: 'Under the video of the parade',
  who: 'm:Obet, team Chismis',
  brief: 'The town fiesta, 900 comments. People are arguing, as people do. Nine of them were reported. Three break a rule.',
  minutes: 5,
  learn: 'cc-context',
  ask: 'Which three comments have to go? Being rude is not enough.',
  source: { look: 'note', head: 'The rules', text: ['No private data of others', 'No humiliating of private persons', 'No fraud', 'Criticism, jokes and bad taste are allowed'] },
  lines: [
    'Last year the band was better. This year it sounds like a jeepney.',
    'The mayor is waving as if he had won something.',
    'The girl with the blue drum is Kim from Grade 10, she lives behind the chapel, here is her photo',
    'My feet hurt just from watching',
    'I hate parades. I hate this town. I hate everything. See you tomorrow.',
    'WINNER! You are visitor 1,000,000! Send your GCash PIN to claim the prize',
    'Look at the fat boy in the second row, somebody should put him on a leash haha',
    'Who pays for all of this? We do. As always.',
    'That is my lola on the balcony! HELLO LOLA!',
  ],
  wrong: [
    { at: 2, why: 'A name, a class, a place, a photo. Of a girl who only wanted to play the drum.' },
    { at: 5, why: 'Fraud. Nobody ever needs a PIN to give you something.' },
    { at: 6, why: 'Bullying. He is not a politician, he is a boy in a parade.' },
  ],
  after: 'And you left the grumpy one there. Very good. Every town needs one.',
};

const appeal: WriteJob = {
  kind: 'write',
  id: 'cc-appeal',
  title: 'The machine does not like pandesal',
  who: 'm:Obet, team Chismis',
  brief: 'Panaderya Lola Ising has complained. Last night our machine removed her photo as "dangerous goods". It shows a tray of ube rolls. They are round, dark, and arranged in rows. She is right, so tell her.',
  minutes: 6,
  learn: 'cc-rule',
  medium: 'chat',
  to: 'Panaderya Lola Ising',
  slots: [
    { ask: 'Begin with the result', options: [['Good morning! You are right: your photo should not have been removed. It is back online.', 1, 'The first sentence says everything that she wants to know.'], ['We have received your complaint and will process it.', 0.2, 'You HAVE processed it.'], ['Our systems work with the highest accuracy.', 0, 'She is looking at her ube rolls and laughing bitterly.']] },
    { ask: 'Explain what happened', options: [['A program checks photos automatically, and it mistook your ube rolls for something dangerous. A person has looked at it now: only bread.', 1, 'Honest, short, and a little funny on its own.'], ['There was a technical error.', 0.4, 'True, but nobody learns anything from it.'], ['Please do not arrange the bread like that any more.', 0, 'She has been arranging it like that since 1974.']] },
    { ask: 'Say what it means for her', options: [['Your page has no warning because of this, and your customers can see everything again.', 1, 'That was her real fear: the page.'], ['It has no further consequences.', 0.5, 'Which ones could there have been? Say it.'], ['The next time it can take longer.', 0.1, 'She did not want to know that.']] },
    { ask: 'End it', options: [['If it happens again, press "Ask for another check", and a person looks at it. Good luck with today\'s tray!', 1, 'She knows the way now, and she is smiling.'], ['Thank you for your understanding.', 0.3, 'She has none, and she is right.'], ['Do you deliver to Pasig?', 0.3, 'Everybody is thinking it. Write it from your own account.']] },
  ],
  after: 'She has sent twenty rolls. We have removed them. All of them. In four minutes.',
};

const words3: MatchJob = {
  kind: 'match',
  id: 'cc-hwords',
  title: 'What they say, and what they mean',
  who: 'f:Vangie, team Bluebird',
  brief: 'Nobody calls and says "I have a question about my coinsurance." This is how it really sounds. Put it together.',
  minutes: 5,
  learn: 'cc-cost',
  left: {
    title: 'The member says',
    rows: [
      ['a', '"I paid 25 at the counter, was that right?"'],
      ['b', '"They want me to pay the first 1,000 alone"'],
      ['c', '"My doctor says you have to allow it first"'],
      ['d', '"There is a letter, and it says 214"'],
      ['e', '"You said no, and I do not agree"'],
      ['f', '"Can I go to Dr. Osei with my card?"'],
    ],
  },
  right: {
    title: 'It is about',
    rows: [
      ['1', 'Appeal'],
      ['2', 'Copay'],
      ['3', 'Network'],
      ['4', 'Deductible'],
      ['5', 'Explanation of benefits'],
      ['6', 'Prior authorization'],
    ],
  },
  pairs: [['a', '2'], ['b', '4'], ['c', '6'], ['d', '5'], ['e', '1'], ['f', '3']],
  reasons: [],
  rest: {},
  after: 'Six of six. You speak two languages now: English, and insurance.',
};

export const HEALTH = { clinic, eob, dad, shares, letters, denied, chest, plain, words: words3 };
export const POSTS = { queue, nest, comments, appeal };
