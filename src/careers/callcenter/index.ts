import { zero } from '../../school/courses/zero';
import type { Pack } from '../types';
import { eng } from '../shared/eng';
import { job } from '../shared/job';
import { tools } from '../shared/tools';
import { cheats, decks, questions, ranks, twists } from './extra';
import { families } from './families';
import { more } from './families2';
import { HAND as H } from './jobs';
import { ahtMath, cardChat, closeNow, codesMatch, deadBox, goodNotes, lateChat, moving, names, slowSenior } from './jobs2';
import { cccall, ccfloor } from './lessons1';
import { cchard, ccknow } from './lessons2';
import { HEALTH as B, POSTS as M } from './jobs3';
import { ccdeep, ccsafe, ccwrite } from './lessons3';
import { cchealth, ccmod } from './lessons4';

export const pack: Pack = {
  id: 'callcenter',
  hello: [
    'I am your team leader. We answer the phone for Lantern Internet, and their customers are awake when we are not. So: coffee.',
    'You will learn to listen, to solve, and to stay nice at 4 in the morning. Nobody is born with that. I cried after my first shift, and look at me now.',
  ],
  stages: [
    { name: 'From zero', line: 'Computers and office basics. Skip it if you know it, nobody checks' },
    { name: 'On the floor', line: 'How a call center lives, and the English you need' },
    { name: 'On the phone', line: 'The perfect call, and the ones that are not' },
    { name: 'Knowing your stuff', line: 'Internet, bills, health insurance, and who is really calling' },
    { name: 'Job ready', line: 'Chat, mail, selling, posts, and the way to your first contract' },
    { name: 'And deeper', line: 'For the time after your first year' },
  ],
  courses: [zero, tools, ccfloor, eng, cccall, cchard, ccknow, ccsafe, cchealth, ccwrite, ccmod, job, ccdeep],
  week: [
    { title: 'First headset', line: 'Tin sits next to you. Breathe, smile, pick up.', jobs: [[0, H.cat], [14, H.dictation], [30, H.firstBill], [48, H.whenChat], [58, H.email]] },
    { title: 'Voices', line: 'Not everybody on the phone is who they say they are.', jobs: [[0, H.fishtank], [16, H.husband], [30, H.colleague], [42, H.double], [60, H.listen]] },
    { title: 'Rain over Ohio', line: 'A truck, a pole, and 3,000 dark homes.', jobs: [[0, H.outage], [12, H.chats], [28, H.homeoffice], [44, H.rick], [56, H.creditMath]] },
    { title: 'Please stay', line: 'People who move, people who leave, and one who left too early.', jobs: [[0, H.baird], [16, moving], [32, lateChat], [46, H.widow], [62, goodNotes]] },
    { title: 'Mr. Brandt', line: 'The client is listening today. No pressure.', jobs: [[0, H.wifiPass], [12, H.baby], [24, H.lateFee], [38, H.insults], [54, H.brandt]] },
  ],
  families: [...families, ...more],
  practice: [
    { title: 'First calls', line: 'Easy people, clear problems. Take your time.', jobs: [H.cat, H.wifiPass, slowSenior, H.email] },
    { title: 'Ears and fingers', line: 'Listen, type, file.', jobs: [names, H.dictation, codesMatch, goodNotes] },
    { title: 'Things that break', line: 'Outside, in the box, or in the air?', jobs: [H.fishtank, deadBox, moving, H.outage] },
    { title: 'Money', line: 'Bills, credits, and people who count every cent.', jobs: [H.firstBill, H.double, H.creditMath, H.lateFee, ahtMath] },
    { title: 'Without a voice', line: 'Chat, mail, and a thousand people who read along.', jobs: [H.whenChat, lateChat, H.rick, H.chats] },
    { title: 'Careful now', line: 'Tricks, cards, and things you must not do.', jobs: [H.husband, H.baby, cardChat, H.colleague, closeNow] },
    { title: 'The hard ones', line: 'Anger, grief, goodbye.', jobs: [H.homeoffice, H.baird, H.widow, H.insults, H.brandt] },
    { title: 'Bluebird: the first night', line: 'US health insurance. A bird, a letter, and a lot of numbers.', jobs: [B.words, B.eob, B.clinic, B.shares, B.letters] },
    { title: 'Bluebird: the careful one', line: 'Private data, a "denied", and ninety seconds that count.', jobs: [B.dad, B.denied, B.plain, B.chest] },
    { title: 'Behind the frosted glass', line: 'Content moderation. Not your taste, the rules.', jobs: [M.queue, M.comments, M.nest, M.appeal] },
  ],
  decks,
  games: ['phish'],
  twists,
  ranks,
  areas: [
    { id: 'talk', name: 'Handling a call', ad: 'Excellent customer service skills, active listening', courses: ['cccall'], jobs: ['cc-cat', 'cc-newmail', 'cc-senior', 'cc-transcript', 'cc-f-line'] },
    { id: 'hard', name: 'Difficult customers', ad: 'Able to handle irate customers and work under pressure', courses: ['cchard'], jobs: ['cc-lostday', 'cc-widow', 'cc-insult', 'cc-brandt', 'cc-f-bill'], game: ['callcenter:say', 1200] },
    { id: 'english', name: 'English', ad: 'Good oral and written communication skills', courses: ['eng'], jobs: ['cc-dictate', 'cc-names', 'cc-f-dict'], game: ['callcenter:abc', 1500] },
    { id: 'know', name: 'Product knowledge', ad: 'Basic technical and billing knowledge an advantage', courses: ['ccknow'], jobs: ['cc-fish', 'cc-firstbill', 'cc-technician', 'cc-moving', 'cc-creditmath', 'cc-f-credit'] },
    { id: 'safe', name: 'Data and security', ad: 'Handles confidential information with care', courses: ['ccsafe'], jobs: ['cc-husband', 'cc-baby', 'cc-cardchat', 'cc-colleague', 'cc-f-who'] },
    { id: 'write', name: 'Chat, mail, sales', ad: 'Chat support, email support, upselling', courses: ['ccwrite'], jobs: ['cc-whenchat', 'cc-nochat', 'cc-rick', 'cc-chatqueue', 'cc-baird', 'cc-f-reply', 'cc-f-chats'] },
    { id: 'health', name: 'Healthcare account', ad: 'Healthcare or insurance account experience is a plus, HIPAA', courses: ['cchealth'], jobs: ['cc-clinic', 'cc-eob', 'cc-dad', 'cc-shares', 'cc-letters', 'cc-denied', 'cc-chest', 'cc-plain', 'cc-hwords', 'cc-f-health', 'cc-f-share'], game: ['callcenter:plan', 1200] },
    { id: 'mod', name: 'Content moderation', ad: 'Reviews user content against policies, high accuracy', courses: ['ccmod'], jobs: ['cc-queue', 'cc-comments', 'cc-nest', 'cc-appeal', 'cc-f-posts'], game: ['callcenter:post', 1200] },
    { id: 'floor', name: 'Life on the floor', ad: 'Willing to work on shifting schedules, meets KPIs', courses: ['ccfloor', 'tools'], jobs: ['cc-aht', 'cc-break', 'cc-codes'], game: ['callcenter:words', 1200] },
    { id: 'job', name: 'Getting the job', ad: 'What happens before the first call', courses: ['job'], jobs: [] },
  ],
  sheets: cheats,
  questions,
  topics: { tech: 'The craft', tickets: 'What if' },
  contract: {
    by: 'Kristine Alcaraz',
    role: 'Customer service agent for Lantern Internet. The trial week went better than the outage.',
    rows: [
      ['Hours', '10 PM to 7 AM, one hour for a meal, two free days after five nights'],
      ['On top', '10 percent more for every hour between 10 PM and 6 AM'],
      ['Duties', 'The phone, the chat, and being kind in both'],
      ['Term', 'Six months of probation, then for as long as people have modems'],
    ],
  },
  resume: (p, solved) => {
    const out: string[] = [];
    const lessons = [ccfloor, cccall, cchard, ccknow, ccsafe, cchealth, ccwrite, ccmod].flatMap((c) => c.lessons).filter((l) => p.lessons[l.id]).length;
    if (lessons >= 10) out.push(`Self-taught customer service fundamentals: ${lessons} structured lessons on call handling, de-escalation, verification and data privacy`);
    if (solved >= 15) out.push(`Handled ${solved} simulated calls, chats and emails for an internet provider, including billing disputes, outages and cancellations`);
    if ((p.jobs['cc-f-who']?.times ?? 0) + (p.jobs['cc-husband']?.times ?? 0) >= 4) out.push('Trained in caller verification and in recognising social engineering');
    if ((p.jobs['cc-f-dict']?.stars ?? 0) >= 4) out.push('Accurate data capture by ear, using the international spelling alphabet');
    if (['cc-clinic', 'cc-eob', 'cc-dad', 'cc-denied', 'cc-plain'].filter((id) => p.jobs[id]?.times).length >= 3) out.push('US healthcare account basics: eligibility and benefits, claims, prior authorization, HIPAA');
    if ((p.jobs['cc-queue']?.times ?? 0) + (p.jobs['cc-nest']?.times ?? 0) + (p.jobs['cc-f-posts']?.times ?? 0) >= 4) out.push('Content moderation practice: policy decisions, context, fake account networks');
    if (p.signed.callcenter) out.push('Completed a simulated five-day work week in a night-shift contact center');
    return out;
  },
  real: 'Add something real as soon as you can: help out in a store, answer the messages of a small online shop, read a page out loud every day and record it.',
};
