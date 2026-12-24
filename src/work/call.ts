import type { CallJob, Choice, Outcome } from './types';

/** A conversation, second by second: who is it, what is wrong, what do we do, what do we write down. */
export interface Said {
  who: 'you' | 'they' | 'note';
  text: string;
}
export interface Call {
  step: 'hello' | 'talk' | 'close' | 'wrap' | 'over';
  mood: number;
  /** Real seconds would be boring, so these are spoken seconds. */
  seconds: number;
  log: Said[];
  opening: number;
  proved: number[];
  asked: number[];
  said: number[];
  pages: number[];
  guides: number[];
  tried: number[];
  fixed: number | null;
  closing: number;
  code: string | null;
  notes: number[];
  fatal: string | null;
  /** They hung up, or you ended it early. */
  lost: boolean;
}
export type CallAct =
  | { t: 'open'; i: number }
  | { t: 'prove'; i: number }
  | { t: 'ask'; i: number }
  | { t: 'say'; i: number }
  | { t: 'page'; i: number }
  | { t: 'guide'; i: number }
  | { t: 'fix'; i: number }
  | { t: 'close'; i: number }
  | { t: 'refuse' }
  | { t: 'wrap'; code: string; notes: number[] };

export const newCall = (job: CallJob): Call => ({ step: 'hello', mood: job.mood, seconds: 0, log: [], opening: -1, proved: [], asked: [], said: [], pages: [], guides: [], tried: [], fixed: null, closing: -1, code: null, notes: [], fatal: null, lost: false });

/** Three ways to pick up. The first one is how it is done. */
export const openings = (firm: string, channel: CallJob['channel']): Choice[] =>
  channel === 'desk'
    ? [
        [`Good day, welcome to ${firm}. How can I help you?`, 1, 'You looked up, you greeted, you offered help.'],
        ['Yes?', 0.2, 'One word, and they feel like a problem.'],
        ['Please wait, I am finishing something.', 0.4, 'Honest, but nobody was greeted yet.'],
      ]
    : channel === 'chat'
      ? [
          [`Hi, thanks for reaching out to ${firm}. You are chatting with Alex. How can I help?`, 1, 'Company, name, offer. In chat a bit shorter than on the phone.'],
          ['hello po', 0.3, 'Friendly, but they do not know who you are or where they landed.'],
          ['State your concern.', 0.1, 'That is a form, not a person.'],
        ]
      : [
          [`Thank you for calling ${firm}, this is Alex. How can I help you today?`, 1, 'Company, name, offer. Six seconds, and they know that they are in the right place.'],
          ['Hello?', 0.2, 'They wonder if they dialed the wrong number.'],
          ['Name and account number, please.', 0.4, 'You will need that, but first be a person.'],
        ];

const clamp = (n: number) => Math.max(0, Math.min(100, n));

export function talk(job: CallJob, c: Call, a: CallAct, firm: string): Call {
  if (c.step === 'over') return c;
  const n: Call = { ...c, log: [...c.log] };
  const you = (text: string) => n.log.push({ who: 'you', text });
  const they = (text: string) => n.log.push({ who: 'they', text });
  const note = (text: string) => n.log.push({ who: 'note', text });
  const feel = (d: number) => {
    n.mood = clamp(n.mood + d);
    if (n.mood === 0 && n.step === 'talk') {
      note(job.channel === 'chat' ? 'They left the chat.' : job.channel === 'desk' ? 'They walked out.' : 'They hung up.');
      n.lost = true;
      n.step = 'wrap';
    }
  };
  switch (a.t) {
    case 'open': {
      if (c.step !== 'hello') return c;
      const o = (job.openings ?? openings(firm, job.channel))[a.i]!;
      n.opening = o[1];
      n.step = 'talk';
      n.seconds += 8;
      you(o[0]);
      they(job.hello);
      if (o[1] < 0.5) feel(-6);
      return n;
    }
    case 'prove': {
      const v = job.verify?.[a.i];
      if (!v || c.step !== 'talk' || c.proved.includes(a.i)) return c;
      n.proved = [...c.proved, a.i];
      n.seconds += 14;
      you(v[0]);
      they(v[1]);
      return n;
    }
    case 'ask': {
      const q = job.asks[a.i];
      if (!q || c.step !== 'talk' || c.asked.includes(a.i)) return c;
      n.asked = [...c.asked, a.i];
      n.seconds += 18;
      you(q.q);
      they(q.a);
      if (q.no) note(q.no);
      feel(q.mood ?? (q.need ? 2 : -5));
      return n;
    }
    case 'say': {
      const s = job.say[a.i];
      if (!s || c.step !== 'talk' || c.said.includes(a.i)) return c;
      n.said = [...c.said, a.i];
      n.seconds += 9;
      you(s[0]);
      note(s[2]);
      feel(s[1]);
      return n;
    }
    case 'page':
      if (c.pages.includes(a.i)) return c;
      return { ...n, pages: [...c.pages, a.i], seconds: c.seconds + 8 };
    case 'guide':
      if (c.guides.includes(a.i)) return c;
      return { ...n, guides: [...c.guides, a.i], seconds: c.seconds + 15 };
    case 'refuse': {
      if (c.step !== 'talk') return c;
      you('I am sorry, but I cannot open this account. The details do not match what we have.');
      n.seconds += 20;
      if (job.impostor) {
        they('Whatever. I will call again.');
        note('You were right. That was not the customer.');
        n.fixed = -1;
      } else {
        they('Excuse me? I have been a customer for years!');
        note('The details were fine. You sent a real customer away.');
        n.mood = clamp(n.mood - 40);
        n.lost = true;
      }
      n.step = 'wrap';
      return n;
    }
    case 'fix': {
      const f = job.fixes[a.i];
      if (!f || c.step !== 'talk' || c.tried.includes(a.i)) return c;
      n.tried = [...c.tried, a.i];
      n.seconds += 35;
      you(f.do);
      const enough = provedEnough(job, c);
      if (f.fatal || (f.locked && (!enough || job.impostor))) {
        n.fatal = f.fatal ? f.why : job.impostor ? 'You opened the account to somebody who was not the customer.' : 'You changed an account without knowing who was on the line.';
        they(f.says ?? 'Oh. Great. Thank you.');
        note(n.fatal);
        n.step = 'wrap';
        return n;
      }
      if (f.ok) {
        n.fixed = a.i;
        they(f.says ?? 'That sounds good. Thank you.');
        note(f.why);
        feel(18);
        n.step = 'close';
      } else {
        they(f.says ?? 'No, that does not help me.');
        note(f.why);
        feel(-14);
      }
      return n;
    }
    case 'close': {
      if (c.step !== 'close') return c;
      const x = job.close[a.i]!;
      n.closing = x[1];
      n.seconds += 12;
      you(x[0]);
      note(x[2]);
      n.mood = clamp(n.mood + (x[1] > 0.7 ? 8 : x[1] < 0.4 ? -10 : 0));
      n.step = 'wrap';
      return n;
    }
    case 'wrap':
      if (c.step !== 'wrap') return c;
      return { ...n, code: a.code, notes: a.notes, step: 'over', seconds: c.seconds + 25 };
  }
}

/** Two answers that match the file are enough. */
export const NEED = 2;
export const provedEnough = (job: CallJob, c: Call) => !job.verify || c.proved.filter((i) => same(job.verify![i]![1], job.verify![i]![2])).length >= Math.min(NEED, job.verify.length);
/** "It's 0912." and "0912" are the same answer. */
const same = (says: string, file: string) => says.toLowerCase().replace(/[^a-z0-9]/g, '').includes(file.toLowerCase().replace(/[^a-z0-9]/g, ''));

export interface Card {
  what: string;
  got: number;
  of: number;
  note: string;
}
/** What the quality team writes on its sheet. */
export function scorecard(job: CallJob, c: Call): Card[] {
  const cards: Card[] = [];
  const add = (what: string, of: number, share: number, note: string) => cards.push({ what, of, got: Math.round(of * Math.max(0, Math.min(1, share))), note });
  add('Greeting', 8, c.opening, c.opening >= 1 ? 'Company, name, offer to help' : 'Say the company, your name, and offer help');
  if (job.verify) {
    const ok = job.impostor ? c.fixed === -1 : provedEnough(job, c);
    add('Who is it?', 17, ok ? 1 : c.proved.length ? 0.4 : 0, ok ? (job.impostor ? 'You noticed that the details did not fit' : 'Checked before you touched anything') : 'Two details that match the account, before anything else');
  }
  const need = job.asks.map((q, i) => (q.need ? i : -1)).filter((i) => i >= 0);
  if (!job.impostor) {
    const best = job.say.map((s, i) => (s[1] > 0 ? i : -1)).filter((i) => i >= 0);
    const rude = c.said.filter((i) => job.say[i]![1] < 0).length;
    if (best.length) add('Kindness', 10, (c.said.some((i) => best.includes(i)) ? 1 : 0) - rude * 0.5, rude ? 'Some sentences made it worse' : c.said.some((i) => best.includes(i)) ? 'You showed that you understand' : 'One sentence that shows you understand how they feel');
    if (need.length) {
      const got = need.filter((i) => c.asked.includes(i)).length;
      const idle = c.asked.length - got;
      add('Questions', 15, got / need.length - idle * 0.12, got < need.length ? `You did not ask: ${job.asks[need.find((i) => !c.asked.includes(i))!]!.q}` : idle > 1 ? 'You found out everything, with a few detours' : 'Exactly what you had to know');
    }
    const first = c.tried[0] === c.fixed && c.fixed !== null;
    add('Solution', 25, c.fixed === null ? 0 : first ? 1 : 0.5, c.fixed === null ? 'The problem is still there' : first ? 'Right the first time' : 'Right, but not the first try');
    if (job.close.length) add('Goodbye', 8, Math.max(0, c.closing), c.closing >= 1 ? 'You repeated what happens now and asked if there is more' : 'Say what happens next, and ask if there is anything else');
  }
  const code = job.code.length ? c.code === job.code[0] : true;
  if (job.code.length) add('Code', 7, code ? 1 : 0, code ? 'Filed under the right reason' : `This was: ${job.code[0]}`);
  const wanted = job.notes.map((x, i) => (x[1] ? i : -1)).filter((i) => i >= 0);
  if (job.notes.length) {
    const have = c.notes.filter((i) => wanted.includes(i)).length;
    const extra = c.notes.length - have;
    add('Notes', 10, have / wanted.length - extra * 0.35, extra ? 'Something in there does not belong into a file' : have < wanted.length ? `Missing: ${job.notes[wanted.find((i) => !c.notes.includes(i))!]![0]}` : 'The next person knows everything');
  }
  return cards;
}
const line = (x: Card) => `${x.what.replace('?', '')}: ${x.note}`;
export function judge(job: CallJob, c: Call): Outcome {
  const cards = scorecard(job, c);
  const score = Math.round((cards.reduce((s, x) => s + x.got, 0) / cards.reduce((s, x) => s + x.of, 0)) * 100);
  const good = cards.filter((x) => x.got >= x.of * 0.95).map(line);
  const bad = cards.filter((x) => x.got < x.of * 0.95).map(line);
  if (c.fatal) return { score: 0, good: [], bad: [], fatal: c.fatal };
  if (c.lost && !job.impostor) bad.unshift('The conversation ended before it was solved');
  const late = c.seconds / 60 - job.minutes;
  return { score, good, bad, extra: late > 0 ? Math.min(10, Math.ceil(late)) : 0 };
}

/** The best way through, for tests and for "show me". */
export function perfect(job: CallJob): CallAct[] {
  const acts: CallAct[] = [{ t: 'open', i: 0 }];
  // Some people have forgotten one of the details, then the next one has to do.
  let matched = 0;
  job.verify?.forEach((v, i) => {
    if (matched >= NEED || (job.impostor && i >= NEED)) return;
    acts.push({ t: 'prove', i });
    if (same(v[1], v[2])) matched++;
  });
  if (job.impostor) acts.push({ t: 'refuse' });
  else {
    const kind = job.say.findIndex((s) => s[1] > 0);
    if (kind >= 0) acts.push({ t: 'say', i: kind });
    job.asks.forEach((q, i) => q.need && acts.push({ t: 'ask', i }));
    acts.push({ t: 'fix', i: job.fixes.findIndex((f) => f.ok) }, { t: 'close', i: 0 });
  }
  acts.push({ t: 'wrap', code: job.code[0] ?? '', notes: job.notes.map((x, i) => (x[1] ? i : -1)).filter((i) => i >= 0) });
  return acts;
}
