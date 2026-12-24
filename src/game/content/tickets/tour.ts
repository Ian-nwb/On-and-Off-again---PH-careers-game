import type { TicketDef } from '../../engine/def';

/** The very first call. Nothing can go wrong, and it still has everything that the real ones have. */
export const blackScreen: TicketDef = {
  id: 'black-screen',
  who: 'fe',
  channel: 'phone',
  subject: 'My screen is black',
  body: 'Good morning, dear. My screen has been black since I cleaned my desk. The computer hums, but I see nothing at all. And I have visitors!',
  kind: 'incident',
  triage: [3, 1],
  triageWhy: 'One person, and she cannot work at all. Low impact, high urgency: P3.',
  skills: ['hardware', 'people'],
  kb: ['nosignal', 'rollback', 'slow', 'ipconfig'],
  setup(w) {
    w.dev.reach = 'none';
    w.dev.reachNote = 'She sees nothing, so she cannot let you in. You have to do this one with words.';
  },
  asks: [
    {
      id: 'light',
      say: 'Is there a small light on the screen?',
      reply: 'Yes, an orange one. Usually it is white, I think.',
      clue: 'The screen has power, but it gets no picture',
    },
    {
      id: 'changed',
      say: 'What happened just before it went black?',
      reply: 'I dusted. Everywhere, dear. Behind the screen as well, it was terrible back there.',
      clue: 'She was cleaning behind the screen',
    },
    {
      id: 'cable',
      when: (t) => t.asked.includes('changed'),
      say: 'Could you follow the cable from the screen to the PC, and push it in at both ends?',
      reply: 'Oh! This one hangs there like a tail. I am pushing... There! There is my calendar! And my solitaire. Forget the solitaire.',
      clue: 'The cable was loose at the PC',
      mood: 10,
      do: (c) => c.flag('plugged'),
    },
    {
      id: 'joke',
      when: (t) => t.asked.includes('light') && !t.asked.includes('cable'),
      say: 'Have you tried opening your eyes?',
      reply: 'I have worked here for thirty-one years, young person.',
      mood: -14,
    },
  ],
  fixed: (w) => w.flags.plugged === true,
  works: 'Everything is there, and so much cleaner than before!',
  broken: 'Still black, dear. Black like my coffee.',
  finish: ['resolve'],
  bounce: 'Systems sent it back: "Is the cable in?"',
  notes: [
    {
      text: 'Screen black after cleaning the desk. PC ran, orange light on the screen. Video cable was loose at the PC. User pushed it back in, picture is back, user confirmed.',
      q: 'good',
      why: 'What it was, what you did, and that it works. The next person knows everything in ten seconds.',
    },
    {
      text: 'Screen works again.',
      q: 'meh',
      why: 'Nice. But why did it not work? If it happens again tomorrow, somebody starts from zero.',
    },
    {
      text: 'User broke it while cleaning.',
      q: 'bad',
      why: 'Fe can read her ticket, and so can her boss. Write facts, never blame.',
    },
  ],
  hints: ['Ask what happened just before. People leave out the interesting part, because they do not know that it is the interesting part.', 'She cleaned behind the screen. Something back there is loose.'],
  debrief: {
    title: 'What changed?',
    body: 'Things that worked yesterday and fail today usually have a reason, and somebody did something just before. So "What happened just before?" is the best question in this job. It costs one minute and saves an hour.',
  },
  interview: {
    q: 'What is the first thing you ask when something stops working?',
    hits: ['What exactly do you see', 'What changed just before', 'Is it only you, or others too', 'Then test the simplest cause first: power and cables'],
  },
  par: 5,
};
