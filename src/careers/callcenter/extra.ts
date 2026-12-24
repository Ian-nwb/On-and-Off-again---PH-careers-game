import type { CareerRank, CheatSheet, Deck, PackQuestion, Twist } from '../types';

/** Words that also begin with the letter, but do not stand in the alphabet. */
const ALSO: Record<string, string[]> = {
  A: ['Adam', 'Apple', 'Anna'], B: ['Boston', 'Berlin', 'Baker'], C: ['Chicago', 'Canada', 'Candy'], D: ['Denver', 'David', 'Dallas'], E: ['Edward', 'Easy', 'Egypt'], F: ['Frank', 'Florida', 'Freddy'],
  G: ['George', 'Green', 'Germany'], H: ['Henry', 'House', 'Harry'], I: ['Ida', 'Italy', 'Indigo'], J: ['John', 'Jimmy', 'Jakarta'], K: ['King', 'Kevin', 'Kitchen'], L: ['London', 'Lincoln', 'Lion'],
  M: ['Mango', 'Madrid', 'Mary'], N: ['Nancy', 'Norway', 'Navy'], O: ['Ocean', 'Orange', 'Oliver'], P: ['Paris', 'Peter', 'Pilot'], Q: ['Queen', 'Quiet', 'Quick'], R: ['Robert', 'Roger', 'Rome'],
  S: ['Sugar', 'Sam', 'Sydney'], T: ['Tokyo', 'Tom', 'Texas'], U: ['Uncle', 'Union', 'Utah'], V: ['Vienna', 'Violet', 'Venus'], W: ['William', 'Water', 'Winter'], X: ['Xylophone', 'Xavier', 'Xenon'],
  Y: ['Yellow', 'York', 'Young'], Z: ['Zebra', 'Zero', 'Zoe'],
};

export const decks: Deck[] = [
  {
    id: 'say',
    name: 'Say it better',
    line: 'Water or petrol?',
    ask: 'Which sentence is better?',
    cards: [
      { show: 'You need to wait two minutes.', right: 'May I put you on hold for two minutes?', others: ['Hold on.', 'Wait.'], why: 'Ask, and say how long.' },
      { show: 'They shout.', right: 'I would be angry, too. Let me look at it.', others: ['Calm down.', 'There is no need to shout.'], why: 'Nobody ever calmed down because somebody told them to.' },
      { show: 'You do not know the answer.', right: 'I will find out for you.', others: ['I do not know.', 'I guess it is fine.'], why: 'Honest, and something happens.' },
      { show: 'It is not your department.', right: 'I will connect you with the right person.', others: ['That is not my job.', 'Please call another number.'], why: 'Take them by the hand.' },
      { show: 'The offer is over.', right: 'It ended on Sunday. What I can do is this.', others: ['Too late.', 'As the flyer clearly says ...'], why: 'No, and a door next to it.' },
      { show: 'They ask for your supervisor.', right: 'I will get her. Before that, may I try it myself?', others: ['She will tell you the same.', 'Why?'], why: 'No refusal, one honest offer.' },
      { show: 'The call is over.', right: 'Is there anything else I can do for you?', others: ['Is that all?', 'Okay, bye.'], why: 'An open door, not a closing one.' },
      { show: 'Our mistake.', right: 'That was our mistake. I am fixing it now.', others: ['There was a system error.', 'These things happen.'], why: 'Own it once, then repair it.' },
      { show: 'They talk and talk.', right: 'So it is the red light. Is it on right now?', others: ['Can we get back to the topic?', 'Sir, please.'], why: 'Use something they said as a bridge.' },
      { show: 'Somebody has died.', right: 'I am very sorry. I will take care of this for you.', others: ['May I speak to the account holder?', 'Everything happens for a reason.'], why: 'Simple words, and then take the work away.' },
      { show: 'The refund takes 5 to 7 days.', right: 'You will have it within 7 days.', others: ['It will be there on Friday, promised.', 'Soon.'], why: 'Promise what you can keep.' },
      { show: 'You did not understand the name.', right: 'I want to spell it right. Could you say it once more?', others: ['What?', 'Your name is strange.'], why: 'It is about you and your ears, not about them.' },
    ],
  },
  {
    id: 'abc',
    name: 'Alfa Bravo',
    line: 'The pilot alphabet, quickly',
    ask: 'Which word belongs to it?',
    cards: 'Alfa Bravo Charlie Delta Echo Foxtrot Golf Hotel India Juliett Kilo Lima Mike November Oscar Papa Quebec Romeo Sierra Tango Uniform Victor Whiskey X-ray Yankee Zulu'.split(' ').map((w) => ({ show: w[0]!, right: w, why: `${w[0]} as in ${w}.`, others: ALSO[w[0]!] })),
  },
  {
    id: 'codes',
    name: 'Which code?',
    line: 'What was the call about?',
    ask: 'File it.',
    fixed: ['Billing', 'Technical', 'Outage', 'Data', 'Save'],
    cards: [
      { show: 'It was 39 and now it is 59', right: 'Billing', why: 'The first-year price ended.' },
      { show: 'No light on the box', right: 'Technical', why: 'Equipment in one house.' },
      { show: 'Nobody on Elm Street is online', right: 'Outage', why: 'More than one house.' },
      { show: 'New email address', right: 'Data', why: 'Change of data, after a check.' },
      { show: 'I found somebody cheaper', right: 'Save', why: 'Somebody is about to leave.' },
      { show: 'What is a prorated charge?', right: 'Billing', why: 'A word on the bill.' },
      { show: 'Dead in the bedroom, great in the kitchen', right: 'Technical', why: 'Weak Wi-Fi.' },
      { show: 'I got married and have a new name', right: 'Data', why: 'Needs a document.' },
      { show: 'My neighbours are offline as well', right: 'Outage', why: 'Look at the board first.' },
      { show: 'Third failure this month. I am done', right: 'Save', why: 'The line needs a repair, but he is leaving now.' },
      { show: 'A late fee, although I paid in time', right: 'Billing', why: 'Look when the payment arrived.' },
      { show: 'The new TV does not find the Wi-Fi', right: 'Technical', why: 'One device.' },
      { show: 'I am moving on Saturday', right: 'Data', why: 'New address, end date for the old one.' },
      { show: 'A pole fell over, everything is dark', right: 'Outage', why: 'And tell them not to touch the cable.' },
      { show: 'How do I end my contract?', right: 'Save', why: 'Ask why, once.' },
    ],
  },
  {
    id: 'words',
    name: 'Floor talk',
    line: 'AHT, CSAT, SME ...',
    ask: 'What does it mean?',
    cards: [
      { show: 'AHT', right: 'Average handle time', why: 'Talk, hold and notes together.' },
      { show: 'CSAT', right: 'Customer satisfaction', why: 'What the customer gave you.' },
      { show: 'FCR', right: 'First call resolution', why: 'Solved the first time.' },
      { show: 'QA', right: 'Quality assurance', why: 'They listen to your calls.' },
      { show: 'ACW', right: 'After call work', why: 'The minute for your notes.' },
      { show: 'SME', right: 'Subject matter expert', why: 'The one who knows everything about the product.' },
      { show: 'TL', right: 'Team leader', why: 'Your first contact for everything.' },
      { show: 'CRM', right: 'Customer relationship management', why: 'The system with all the customers.' },
      { show: 'SLA', right: 'Service level agreement', why: 'What was promised to the client.' },
      { show: 'WFM', right: 'Workforce management', why: 'They plan your breaks.' },
      { show: 'IVR', right: 'Interactive voice response', why: 'Press 1 for billing.' },
      { show: 'BPO', right: 'Business process outsourcing', why: 'Doing a part of the work for other companies.' },
      { show: 'NPS', right: 'Net promoter score', why: 'Would you recommend us, from 0 to 10?' },
      { show: 'KPI', right: 'Key performance indicator', why: 'Any number that hangs on the wall.' },
    ],
  },
];

export const twists: Twist[] = [
  { id: 'rush', name: 'Red queue', line: 'Everybody calls at once today. A bit more work than usual.', more: 1 },
  { id: 'sick', name: 'Three people are sick', line: 'You take over some of their work.', more: 2 },
  { id: 'listen', name: 'The client is listening', line: 'Less time for everything, and somebody with a notebook.', quick: 8 },
  { id: 'news', name: 'New prices since midnight', line: 'Nobody has read the mail. The customers have.' },
  { id: 'rain', name: 'Storm over Ohio', line: 'It rains, and the box in the cellar does not like that.', quick: 5 },
];

export const ranks: CareerRank[] = [
  { id: 'trainee', at: 0, title: 'Trainee', short: 'Trainee', line: 'You have a headset and a transparent bottle.', real: 'Two to six weeks of training, then the first calls with a helper behind you.' },
  { id: 'agent', at: 4_000, title: 'Customer Service Agent', short: 'Agent', line: 'You are Lantern Internet now. At least from ten to seven.', real: 'Takes calls and chats, solves what can be solved, writes it down.' },
  { id: 'senior', at: 20_000, title: 'Senior Agent', short: 'Senior', line: 'The difficult ones land on your desk. That is a compliment.', real: 'Takes escalations and the tricky cases, sits next to new people.' },
  { id: 'sme', at: 45_000, title: 'Subject Matter Expert', short: 'SME', line: 'People walk over and ask. You know it without looking.', real: 'Helps the whole floor, writes the knowledge base, trains the new product.' },
  { id: 'qa', at: 90_000, title: 'Quality Analyst', short: 'QA', line: 'You hear other people\'s calls and still like people.', real: 'Listens to calls, scores them and coaches agents.' },
  { id: 'lead', at: 160_000, title: 'Team Leader', short: 'Team leader', line: 'Fifteen people, fifteen moods, one plan.', real: 'Leads a team of 10 to 20 agents: numbers, coaching, leave, and a lot of listening.' },
];

export const cheats: CheatSheet[] = [
  { title: 'The perfect call', line: 'From hello to the notes', rows: [['Greeting', 'Company, name, offer'], ['Check', 'Two details that match, they say them, you compare'], ['Listen', 'Let them finish, then repeat it in one sentence'], ['Ask', 'Since when? Everywhere? Always? What did you try?'], ['Solve', 'One step at a time, and try it together'], ['Close', 'What I did, what happens next, anything else?'], ['Notes', 'Who, why, what, next']] },
  { title: 'When they are angry', line: 'Four steps down', rows: [['1', 'Let them finish'], ['2', 'Say what you heard, with the facts'], ['3', 'Say that it should not have happened'], ['4', 'Say what you do right now, and do it'], ['Never', '"Calm down", "as I already told you", "that is our policy"'], ['Abuse', 'Warn, warn, end, note, tell your team leader']] },
  { title: 'Box and lights', line: 'What do they see?', rows: [['No light', 'No power: plug, switch, socket'], ['Red', 'No signal: outage? If not, one restart'], ['Blinking', 'Starting: wait 3 minutes'], ['Steady', 'Box is fine: Wi-Fi or the device'], ['Restart', 'Out, count to 30, in, 3 minutes'], ['Reset', 'Deletes everything. Only as a last way']] },
  { title: 'Money', line: 'Bills and credits', rows: [['One day', 'Monthly price divided by the days of the month'], ['Credit', 'One day times the days without service'], ['Prorated', 'Only for the days they had it'], ['Pending', 'Only reserved, goes away in 3 to 5 days'], ['Your limit', '20 dollars alone, more with your team leader']] },
  { title: 'Never, ever', line: 'Things that end careers', rows: [['Card data', 'Not in notes, chat, mail or on paper'], ['Hints', 'Never say which detail was right or wrong'], ['Curiosity', 'Never open an account without a case'], ['Selling data', 'It is a crime, and it is always found out'], ['Hanging up', 'Only after clear warnings']] },
  { title: 'Alphabet', line: 'For names on a bad line', rows: [['A to F', 'Alfa, Bravo, Charlie, Delta, Echo, Foxtrot'], ['G to L', 'Golf, Hotel, India, Juliett, Kilo, Lima'], ['M to R', 'Mike, November, Oscar, Papa, Quebec, Romeo'], ['S to Z', 'Sierra, Tango, Uniform, Victor, Whiskey, X-ray, Yankee, Zulu']] },
  { title: 'What time is it there?', line: 'When it is 10 PM in Manila', rows: [['New York, Ohio', '9 AM in winter, 10 AM in summer'], ['Chicago', '8 AM in winter, 9 AM in summer'], ['Los Angeles', '6 AM in winter, 7 AM in summer'], ['London', '2 PM in winter, 3 PM in summer'], ['Sydney', 'Midnight, or 1 AM during their summer. The next day already']] },
];

export const questions: PackQuestion[] = [
  { id: 'cc:busy', q: 'A customer is shouting, two chats are waiting, and your break begins now. What do you do?', hits: ['One thing at a time: the shouting customer first', 'A short sign of life to the two chats', 'Tell the team leader about the break, take it afterwards'], topic: 'tickets' },
  { id: 'cc:wrong', q: 'You notice after the call that you told a customer something wrong. What now?', hits: ['Call back the same day and correct it', 'Write it into the notes', 'Tell your team leader if money is involved'], topic: 'tickets' },
  { id: 'cc:night', q: 'How will you handle working at night?', hits: ['Sleep at fixed times, dark room', 'You talked about it with your family', 'You know that it is hard, and you have a plan for the way home'], topic: 'you' },
  { id: 'cc:good', q: 'What is good customer service for you?', hits: ['Solved the first time', 'Feeling heard', 'One example where you were the customer'], topic: 'people' },
  { id: 'cc:script', q: 'What do you do when the script does not fit?', hits: ['Rules about data and money always count', 'The words may change: say it like a person', 'If a rule makes no sense, tell the team leader after the call'], topic: 'people' },
  { id: 'cc:target', q: 'How do you feel about being measured all day?', hits: ['Numbers show where to get better', 'You know the most important ones', 'You would rather solve it than be fast, and you can explain why'], topic: 'tech' },
  { id: 'cc:accent', q: 'What if a customer does not want to talk to somebody in the Philippines?', hits: ['You do not take it personally', 'Offer help once more, quickly and well', 'Follow the rule of the company if they insist'], topic: 'tickets' },
  { id: 'cc:team', q: 'Your seat neighbour takes a photo of the screen. What do you do?', hits: ['Say something at once', 'Tell the team leader or security', 'Customer data comes before being friends'], topic: 'tickets' },
  { id: 'cc:sell', q: 'Are you comfortable with offering products?', hits: ['Yes, if it fits what the customer told you', 'An example: a bigger plan for a full house', 'You name the full price'], topic: 'tech' },
  { id: 'cc:learn', q: 'What did you do to get ready for this job?', hits: ['Practice calls, also difficult ones', 'Spelling alphabet, typing, listening', 'You can name one thing you got better at'], topic: 'you' },
];
