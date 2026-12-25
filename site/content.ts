import { CAREERS, CENTER, type CareerId, careerMeta, floorOf } from '../src/careers/meta';

/** Everything that the page says about one floor. */
export interface Stop {
  id: CareerId;
  floor: string;
  name: string;
  color: string;
  /** What you do there. */
  text: string;
  /** What the mentor calls out when the elevator stops. */
  says: string;
  /** What can be seen on the picture of the game. */
  screen: string;
}

const WORDS: Record<CareerId, [text: string, says: string, screen: string]> = {
  founder: ['You get an old cart with one good wheel, and 500 pesos. Find out what one turon really costs, get the permits without a fixer, and sell, also in the rain.', 'What does one turon cost you? Do not guess.', 'A food stand with a price, an amount, and the news of the day'],
  project: ['Sir Paeng wants a canteen on the roof, in five weeks. You draw the timeline, guard the money, and are the one who says how late it really is.', 'Green does not mean "I hope so".', 'A timeline with bars that wait for each other'],
  security: ['An alert in the middle of the night. A mail from a boss who is not the boss. One night with ransomware. You read the traces and decide what is real.', 'Read the header, not the name.', 'An alert from the X-ray room, with clues to open'],
  network: ['Switches, VLANs, routes and Wi-Fi, on devices with a real command line. If the ping does not arrive, you find out where it got stuck.', 'Show me the routing table.', 'A clinic network and the command line of its switch'],
  webdev: ['HTML, CSS and JavaScript until the page stands. Then React and Next.js, then a back end in C# or in Java. What you type really runs.', 'It works on my phone? That is not a test.', 'An editor with code, and next to it the page it makes'],
  qa: ['Here is an app that is broken on purpose. Find out where, describe it so that a developer can see it too, and teach a robot to check the rest.', 'So it works on your side. Show me.', 'A sign-up form with hidden bugs'],
  data: ['A database that answers. A spreadsheet that calculates. Charts that can lie, and how not to let them. Then Power BI and Apps Script.', 'Which question does this chart answer?', 'Half a year of sales as a line chart'],
  assistant: ['Three clients, three time zones, one inbox. You plan, sort, book, write, and learn to say no so that they stay.', 'It is 9 PM in Chicago. Here it is tomorrow.', 'A calendar with Manila time and Chicago time'],
  callcenter: ['Somebody has been without internet for three days, and now they have you. First who it is, then what it is. And keep your voice.', 'First who it is, then what it is.', 'A phone call with a customer and her mood'],
  books: ['Receipts, journal, bank, payroll, VAT. At the end of the month both sides agree to the last centavo, or you stay a little longer.', '"About" is not a number.', 'The book on the left, the bank statement on the right'],
  office: ['Read the handwriting of Sir Ernesto. Type without a mistake, write the minutes, plan the rooms, and always know who has the key.', 'Who has the key to the storage room?', 'A handwritten order and the form for it'],
  support: ['This is where it began. Tickets, printers, forgotten passwords, a command line, and a PC that you put together in 3D. If you do not know what a computer is: start here.', 'Yes. Off, and on again. It really helps.', 'The setup screen of a PC from 2016'],
};

export const stops: Stop[] = [...[...CENTER].reverse(), 'support' as const].map((id) => {
  const m = careerMeta(id);
  const [text, says, screen] = WORDS[id];
  return { id, floor: id === 'support' ? 'B' : String(floorOf(id)), name: m.name, color: m.color, text, says, screen };
});
if (stops.length !== CAREERS.length) throw new Error('A floor is missing on the page');

export interface Counts {
  lessons: number;
  questions: number;
  jobs: number;
  kinds: number;
}
const n = (x: number) => x.toLocaleString('en-US');

/** One day, from the jeepney to the pillow. */
export const day = (c: Counts): [time: string, what: string, text: string][] => [
  ['06:50', 'In the jeepney', `One lesson, about five minutes. There are ${n(c.lessons)} of them, and the first one explains what a computer is.`],
  ['08:00', 'You clock in', `Work lands on your desk: calls, receipts, code, a bride who wants 300 turon. ${n(c.jobs)} jobs were written by hand, and ${n(c.kinds)} more kinds are new every time.`],
  ['12:30', 'After lunch', 'One minute of a quick game. You against the words, the numbers, or the phishing mails.'],
  ['17:00', 'Your day is counted', 'Your mentor tells you what was good, what was missing, and why. Without shouting. Mostly.'],
  ['21:40', 'In bed', `What you got wrong today comes back, just before you forget it. ${n(c.questions)} questions are waiting, but never all at once.`],
  ['Friday', 'You sign', 'After the first week there is a contract, and you sign it with your finger. After that, there is always another week.'],
];

export const answers: [q: string, a: string][] = [
  ['What does it cost?', 'Nothing. No ads, nothing to buy, no account.'],
  ['Is it safe?', 'The whole code is open on GitHub, and the app is built there, where everybody can watch. It has no permission to use the internet, so nothing can leave your phone.'],
  ['Will I get a job with it?', 'No game can promise that. It shows you what job ads ask for and how much of it you can already do. And the lines for your resume say "simulated" where it was simulated, because somebody will ask.'],
  ['Is it a TESDA course?', 'No. Down in tech support there is a list of what TESDA wants to see for Computer Systems Servicing NC II, and where you can practise it. The certificate from the game is for your wall.'],
  ['And on an iPhone?', 'Not yet. It is an Android app, for Android 8 and newer.'],
  ['I have an older version.', 'Install the new one over it. Your progress stays.'],
];
