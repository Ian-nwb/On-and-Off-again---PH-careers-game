import type { Pack } from '../careers/types';
import { FAMILIES, INCIDENTS } from '../game/content/generated';
import { TICKETS } from '../game/content/tickets';
import { COURSES } from './index';

export interface Question {
  id: string;
  q: string;
  hits: string[];
  topic: Topic;
}
export type Topic = 'you' | 'people' | 'tech' | 'tickets';
export const TOPICS: { id: Topic; name: string }[] = [
  { id: 'you', name: 'About you' },
  { id: 'people', name: 'People' },
  { id: 'tech', name: 'Technology' },
  { id: 'tickets', name: 'From tickets' },
];

const OF: Record<string, Topic> = { hired: 'you', people: 'people', desk: 'people', ops: 'people', cause: 'people' };

/** The ones that come up in nearly every interview, whatever the job is. */
const always = (career: string): Omit<Question, 'topic'>[] => {
  const it = career === 'support';
  return [
  { id: 'x:strength', q: 'What are you good at?', hits: ['One thing that this job needs', 'A short story that proves it', 'Not a list of nice words'] },
  { id: 'x:weakness', q: 'What is your biggest weakness?', hits: ['A real one that does not rule you out', 'What you already do about it', 'Never "I work too hard"'] },
  { id: 'x:five', q: 'Where do you see yourself in five years?', hits: [it ? 'Deeper into IT: L2, systems, network or security' : 'Deeper into this job: harder cases, more responsibility, maybe a small team', 'You want to grow from this desk, not away from it next month', 'It is fine to say that you are still finding out'] },
  { id: 'x:leave', q: 'Why are you leaving your current job?', hits: ['Talk about where you want to go', 'Nothing bad about anybody', 'Short, and then back to this job'] },
  { id: 'x:pay', q: 'What salary do you expect?', hits: [it ? 'You looked up what is usual for entry-level support where you live' : 'You looked up what is usual for this job and your experience, where you live', 'Name a range, not one number', 'You may ask what they planned', 'You stay open: shifts, training and benefits count too'] },
  { id: 'x:shifts', q: 'Could you work nights, weekends or holidays?', hits: ['An honest answer, before you sign', 'What is possible and what is not', 'Ask how the shifts are planned'] },
  ...(it ? [{ id: 'x:repeat', q: 'How do you feel about answering the same question twenty times a day?', hits: ['For the caller it is the first time', 'You write an article, so that it becomes fewer', 'If it comes up twenty times, there is a cause to find'] }] : []),
  { id: 'x:dontknow', q: 'What do you do if you have no idea what the problem is?', hits: ['Say so, without panic', it ? 'Gather facts, search the knowledge base and the exact message' : 'Gather facts, and look at how it was done before', 'Hand it over with notes before the time is up', 'Find out later what it was'] },
  { id: 'x:learn', q: it ? 'How do you keep up with technology?' : 'How do you keep learning?', hits: ['What you really read, watch or build', 'Something you learned in the last month', 'How you wrote it down'] },
  { id: 'x:ask', q: 'Do you have any questions for us?', hits: ['Always yes', it ? 'What do your tickets look like on a normal day?' : 'What does a normal day look like here?', 'How do new people learn here?', 'What would make you say after three months: good choice?'] },
  ];
};

/** Everything somebody might ask you across a table for a help desk job, once. */
export const QUESTIONS: Question[] = [
  ...new Map(
    [
      ...always('support').map((x) => ({ ...x, topic: 'you' as Topic })),
      ...Object.values(TICKETS).map((t) => ({ ...t.interview, id: t.id, topic: 'tickets' as Topic })),
      ...FAMILIES.map((f) => ({ ...f.interview, id: f.id, topic: 'tickets' as Topic })),
      ...Object.values(INCIDENTS).map((x) => ({ ...x.interview, id: x.id, topic: 'tickets' as Topic })),
      ...COURSES.flatMap((c) => c.lessons.flatMap((l) => (l.ask ? [{ ...l.ask, id: `lesson:${l.id}`, topic: OF[c.id] ?? ('tech' as Topic) }] : []))),
    ].map((x) => [x.q, x]),
  ).values(),
];

const made = new Map<string, Question[]>();
/** The same for the career that is open right now. */
export function questionsOf(pack: Pack | null): Question[] {
  if (!pack) return QUESTIONS;
  const have = made.get(pack.id);
  if (have) return have;
  const list = [
    ...(pack.own?.always ?? always(pack.id)).map((x) => ({ ...x, topic: 'you' as Topic })),
    ...pack.questions,
    ...pack.courses.flatMap((c) => c.lessons.flatMap((l) => (l.ask ? [{ ...l.ask, id: `lesson:${l.id}`, topic: c.id === 'job' ? ('you' as Topic) : ('tech' as Topic) }] : []))),
  ];
  const unique = [...new Map(list.map((x) => [x.q, x])).values()];
  made.set(pack.id, unique);
  return unique;
}
export function topicsOf(pack: Pack | null) {
  if (!pack) return TOPICS;
  return TOPICS.map((t) => ({ ...t, name: t.id === 'tech' ? (pack.topics?.tech ?? 'The craft') : t.id === 'tickets' ? (pack.topics?.tickets ?? 'What if') : t.name }));
}

/** Questions that want a story. The answers are written by the player. */
export const STORIES: { id: string; q: string; idea: string }[] = [
  { id: 'upset', q: 'Tell me about a time you dealt with somebody who was upset.', idea: 'A customer in a shop, a neighbour, a classmate. It does not have to be about computers.' },
  { id: 'cause', q: 'Tell me about a problem you had to track down step by step.', idea: 'The Wi-Fi at home, a printer, a bike that made a noise. What did you try first, and why?' },
  { id: 'mistake', q: 'Tell me about a mistake you made.', idea: 'A real one, not "I work too much". What did you do in the first hour after it?' },
  { id: 'taught', q: 'Tell me about something you taught yourself.', idea: 'You are doing it right now. What was hard, and what helped?' },
  { id: 'busy', q: 'Tell me about a time when everything came at once.', idea: 'Exams and a job, a full counter, three people calling. How did you decide what comes first?' },
  { id: 'team', q: 'Tell me about a time you worked with a difficult person.', idea: 'Say something fair about them. The question is about you, not about them.' },
];
export const STAR: { id: 's' | 't' | 'a' | 'r'; name: string; hint: string }[] = [
  { id: 's', name: 'Situation', hint: 'Where were you, and what was going on? Two sentences.' },
  { id: 't', name: 'Task', hint: 'What was your part in it?' },
  { id: 'a', name: 'Action', hint: 'What did you do, step by step? Say "I", not "we". This is the longest part.' },
  { id: 'r', name: 'Result', hint: 'How did it end? A number is great. What do you do differently since then?' },
];
export const storyDone = (s: { s: string; t: string; a: string; r: string } | undefined) => !!s && [s.s, s.t, s.a, s.r].every((x) => x.trim().length >= 12);
