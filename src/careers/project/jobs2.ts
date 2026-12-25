import type { BoardJob, ChartJob, CountJob, HuntJob, PlanJob, SetupJob, StoryJob, WriteJob } from '../../work/types';
import { sprintPoints } from '../../work/rigs2';

export const tracker: SetupJob = {
  kind: 'setup',
  id: 'pm-tracker',
  title: 'Sprint 14 in the tracker',
  who: 'carla',
  brief: 'Hi, sixth floor here, the lunch app. Our Scrum Master is on her honeymoon. Could you set up the next sprint for us? The wallet has to be in it: pay with it, 5 points, Nico. Everything else as you think it makes sense.',
  minutes: 12,
  level: 2,
  learn: 'pm-jira',
  rig: 'tracker',
  paper: { look: 'note', head: 'From Carla', rows: [['New story', 'Customer can pay with the wallet'], ['Epic', 'Payments'], ['Who', 'Nico, high priority, 5 points'], ['Waits for', 'BAON-311, account with a balance'], ['Sprint', '2 weeks, at most 20 points']] },
  goals: [
    { text: 'Create the story: with criteria, epic Payments, Nico, high, 5 points', hint: 'Page "Create". A story, not a task: a customer gets something out of it.', done: (v) => !!v.made && v.kind === 'story' && v.epicOf === 'pay' && v.owner === 'Nico' && !!v.high && Number(v.points) === 5 },
    { text: 'Show that it has to wait for BAON-311', hint: 'Same page, "is blocked by".', done: (v) => !!v.blocked },
    { text: 'Fill the sprint: the wallet and what it needs, 20 points at most', hint: 'Page "Sprint". 318 and 311 belong together. Then look what still fits.', done: (v) => !!v.s318 && !!v.s311 && sprintPoints(v) <= 20 && sprintPoints(v) >= 13 },
    { text: 'Two weeks, a goal, and start', hint: 'The goal in one sentence: what can customers do afterwards?', done: (v) => !!v.running },
    { text: 'Search: everything of Nico that is not done', hint: 'project = BAON AND assignee = nico AND status != Done', done: (v) => String(v.found).startsWith('3 results') },
  ],
  solution: ['set:type=story', 'set:sum=Customer can pay with the wallet', 'set:crit=true', 'set:epic=pay', 'set:who=Nico', 'set:prio=high', 'set:pts=5', 'do:create', 'set:link=by', 'do:link', 'page:plan', 'set:s318=true', 'set:s311=true', 'set:s314=true', 'set:s316=true', 'set:len=2', 'set:goal=Customers can pay with the wallet', 'do:start', 'page:find', 'set:jql=project = BAON AND assignee = nico AND status != Done', 'do:search'],
  after: 'Perfect. Dark mode has to wait. Nico will be sad, he had already drawn a moon.',
};

export const stories: HuntJob = {
  kind: 'hunt',
  id: 'pm-stories',
  title: 'As a user I want a button',
  who: 'carla',
  brief: 'I had ten minutes and a bad night, and this is what came out. Which of these stories should not go to the team like this? I can take it.',
  minutes: 5,
  learn: 'pm-story',
  ask: 'Four stories are not ready. Tap them.',
  lines: [
    'As a customer with an allergy I want to hide dishes with shrimp, so that I stay healthy.',
    'As a user I want a button.',
    'As a customer I want to see when my lunch arrives, so that I can plan my break.',
    'Make everything faster.',
    'As the kitchen I want to see all orders until 11 on one page, so that I know how much rice to cook.',
    'As a customer I want to order, pay, rate, share, cancel and pick a gift wrap, so that it is all in one place.',
    'As a developer I want to use a new database, because the old one is boring.',
  ],
  wrong: [
    { at: 1, why: 'A button for what? The "so that" is missing, and with it the whole story.' },
    { at: 3, why: 'What is slow, for whom, and how fast is fast enough? Nobody can test that.' },
    { at: 5, why: 'Six stories in a trench coat. That is an epic, cut it.' },
    { at: 6, why: 'No customer gets anything out of it. If the old database really hurts, write down what hurts.' },
  ],
  after: 'Number two was the bad night. The button would have been green, by the way.',
};

export const sprintplan: BoardJob = {
  kind: 'board',
  id: 'pm-sprintplan',
  title: 'What fits into two weeks?',
  who: 'carla',
  brief: 'The team finishes about 20 points. I have 38 on the list, and I love all of them. On the right you see what each one brings us. Please choose for me, I am too close to it.',
  minutes: 8,
  level: 2,
  learn: 'pm-sprint',
  cols: [{ id: 'log', name: 'Backlog' }, { id: 'sprint', name: 'This sprint' }],
  fill: { into: 'sprint', limit: 20, unit: ['point', 'points'], worth: 'value' },
  rules: ['Not more than 20 points', 'The law wants the invoices to have a number from 1 July on: that one has to be in'],
  cards: [
    { id: 'invoice', text: 'Every invoice has a running number', col: 'log', size: 3, worth: 6, must: true, why: 'The law does not wait for the sprint after next.' },
    { id: 'balance', text: 'An account with a balance', col: 'log', size: 5, worth: 4 },
    { id: 'wallet', text: 'Pay with the wallet', col: 'log', size: 5, worth: 14, needs: ['balance'] },
    { id: 'dark', text: 'Dark mode', col: 'log', size: 8, worth: 5 },
    { id: 'again', text: 'Order again with one tap', col: 'log', size: 5, worth: 9 },
    { id: 'search', text: 'Search ignores capital letters', col: 'log', size: 2, worth: 6 },
    { id: 'emoji', text: 'Rate with an emoji', col: 'log', size: 3, worth: 3 },
    { id: 'gift', text: 'Gift wrap', col: 'log', size: 7, worth: 4 },
  ],
  after: 'No dark mode, no gift wrap. It hurts, and it is right. I will tell Nico. You will tell Nico. Please.',
};

export const velocity: CountJob = {
  kind: 'count',
  id: 'pm-velocity',
  title: 'When will version 3 be finished?',
  who: 'carla',
  brief: 'Sir Paeng wants a date for version 3. Nico says "soon", Vangie says "ha". I have the last sprints here. Can you make a date out of them that I will not regret?',
  minutes: 7,
  learn: 'pm-points',
  paper: { look: 'note', head: 'Baon, version 3', rows: [['Sprint 10', '17 points finished'], ['Sprint 11', '21'], ['Sprint 12', '16, two were ill'], ['Sprint 13', '22'], ['Still in the backlog', '95 points'], ['One sprint', '2 weeks']] },
  asks: [
    { q: 'What is the average velocity?', is: 19, unit: 'points', hint: '(17 + 21 + 16 + 22) / 4', why: '76 / 4 = 19. Do not leave out the bad sprint. Somebody is always ill' },
    { q: 'How many sprints do 95 points take?', is: 5, unit: 'sprints', hint: '95 divided by your average.', why: '95 / 19 = 5' },
    { q: 'How many weeks is that?', is: 10, unit: 'weeks', hint: 'Two weeks per sprint.', why: '10 weeks' },
    { q: 'Experience says: per sprint, 4 new points come on top. How many sprints then? Round up', is: 7, unit: 'sprints', hint: 'Then only 19 - 4 = 15 points per sprint really get smaller.', why: '95 / 15 = 6.3, so 7 sprints, 14 weeks. This is the date that you say aloud' },
  ],
  after: 'Fourteen weeks. I have told him "in the autumn, and every two weeks you may look at something". He liked the looking part.',
};

export const burndown: ChartJob = {
  kind: 'chart',
  id: 'pm-burndown',
  title: 'A staircase that does not go down',
  who: 'issa',
  brief: 'This is sprint 13: how many points were still open on each day. In the retrospective I want to show what happened. Which picture, and which sentence above it?',
  minutes: 5,
  learn: 'pm-sprint',
  ask: 'How did the open points go down over the ten days, compared with the plan?',
  x: ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9', '10'],
  series: [{ name: 'Plan', values: [22, 20, 18, 15, 13, 11, 9, 7, 4, 2, 0] }, { name: 'Really open', values: [22, 22, 21, 21, 20, 20, 18, 14, 9, 4, 0] }],
  unit: 'points',
  right: ['line'],
  not: { pie: 'A pie cannot show time. And who would eat day 6?', bar: 'Twenty-two bars next to each other. The two lines show it in a second.', stack: 'Plan and reality do not belong on top of each other.', scatter: 'Dots show how two numbers belong together. Here it is about time.' },
  says: [
    ['Nothing was finished for five days, then everything at once: we begin too much at the same time', 1, 'You say what one can see, and what is behind it.'],
    ['Sprint 13, burndown chart', 0.3, 'True. And what should we do with it?'],
    ['The sprint was a complete success', 0.2, 'At the end, yes. But look at days 1 to 5.'],
    ['Nico was slow', 0, 'You can see points, not Nico.'],
  ],
  after: 'When I showed it, it was quiet for a moment. Then Vangie said: "That is why my Thursdays look like that."',
};

export const wip: BoardJob = {
  kind: 'board',
  id: 'pm-wip',
  title: 'Everything has begun, nothing is finished',
  who: 'migs',
  brief: 'Seventh floor. We have eleven cards and four people, and everybody has begun three things. I have written down what each card really needs. Make the board honest again. And yes, the numbers in the columns are meant seriously.',
  minutes: 8,
  level: 2,
  learn: 'pm-kanban',
  heard: [
    ['Migs', 'I only work on the boat tickets. The bakery I have not touched for two weeks, put it back.'],
    ['Aya', 'The logo is finished, the client has said yes by mail. The photos for the bakery cannot go on, she does not send them.'],
    ['Enzo', 'The clinic page is built. Somebody has to look at it on a phone. I am at the footer of the resort now.'],
    ['Aya', 'And the poster? I have not even begun with it. It only sounds as if.'],
  ],
  cols: [{ id: 'todo', name: 'To do' }, { id: 'doing', name: 'Doing', max: 2 }, { id: 'stuck', name: 'Waiting for the client' }, { id: 'test', name: 'Testing', max: 2 }, { id: 'done', name: 'Done' }],
  cards: [
    { id: 'boat', text: 'Boat tickets, payment', who: 'Migs', col: 'doing', why: 'He is working on it.' },
    { id: 'bakery', text: 'Bakery, order form', who: 'Migs', col: 'doing', why: 'Untouched for two weeks. Honest is: to do.' },
    { id: 'logo', text: 'Logo for the resort', who: 'Aya', col: 'doing', why: 'The client has said yes. Finished!' },
    { id: 'photos', text: 'Bakery, photos', who: 'Aya', col: 'doing', why: 'Without the photos of the client nothing goes on.' },
    { id: 'clinic', text: 'Clinic page on phones', who: 'Enzo', col: 'doing', why: 'Built. Now it has to be tested.' },
    { id: 'footer', text: 'Resort, footer', who: 'Enzo', col: 'todo', why: 'He is at it right now.' },
    { id: 'poster', text: 'Poster for the fiesta', who: 'Aya', col: 'doing', why: 'Not begun, so: to do.' },
  ],
  is: { boat: 'doing', bakery: 'todo', logo: 'done', photos: 'stuck', clinic: 'test', footer: 'doing', poster: 'todo' },
  after: 'Two in "Doing". Two! I feel naked. ... But yesterday something was finished. That was new.',
};

export const phones: PlanJob = {
  kind: 'plan',
  id: 'pm-phones',
  title: 'Forty phones in one night',
  who: 'marge',
  brief: 'On Saturday night the call center changes to the new phone lines. At six in the morning the first shift picks up. If it does not work, we have to be able to go back. Make me the plan for the night, hour by hour. I will bring the thermos.',
  minutes: 11,
  level: 3,
  learn: 'pm-golive',
  unit: ['hour', 'hours'],
  days: ['8 PM', '9 PM', '10 PM', '11 PM', '12 AM', '1 AM', '2 AM', '3 AM', '4 AM', '5 AM'],
  deadline: 9,
  tasks: [
    { id: 'backup', name: 'Save the old settings', len: 1, who: 'Marge' },
    { id: 'last', name: 'Last calls over the old line', len: 2, who: 'Tin', at: 0 },
    { id: 'switch', name: 'Switch over', len: 2, who: 'Marge', needs: ['backup', 'last'] },
    { id: 'numbers', name: 'Move the numbers', len: 2, who: 'Provider', needs: ['last'], from: [3, 'The provider only does that from 11 PM on.'] },
    { id: 'test', name: 'Forty test calls', len: 2, who: 'Tin', needs: ['switch', 'numbers'] },
    { id: 'fix', name: 'Repair what we find', len: 1, who: 'Marge', needs: ['test'] },
    { id: 'go', name: 'Go or back: decide', len: 1, who: 'You', needs: ['fix'], by: [8, 'Going back takes an hour, and at six the shift begins.'] },
  ],
  then: [
    { q: 'At 3 AM four of forty phones do not ring. Marge needs one more hour. What do you say?', options: [['Go ahead with 36, and four people sit at the spare desks. Repair them tomorrow', 1, 'It hurts four desks, not the customers. That is what the word "go" is for.'], ['We go back to the old line', 0.3, 'Because of four phones? Then you do the whole night again next week.'], ['Repair until everything works', 0.1, 'At six they pick up. With what?']] },
    { q: 'What has to stand in the plan so that you can go back at all?', options: [['The old settings are saved, somebody knows how to load them, and until when that is possible', 1, 'What, who, until when. Even at four in the morning.'], ['The number of the provider', 0.4, 'Useful. He sleeps from two on.'], ['A prayer', 0.2, 'Additionally, gladly.']] },
  ],
  after: '5:58 AM. The first call. "Thank you for calling Lantern Internet." Tin cried a little. She says it was the coffee.',
};

export const late: WriteJob = {
  kind: 'write',
  id: 'pm-late',
  title: 'Not on Friday',
  who: 'enzo',
  brief: 'The ticket shop for the fiesta in Cebu does not get finished by Friday. The payment service needs until the 14th. Program and map are ready. I promised her Friday. On the radio, she says. Please, you write to her. She is angry in very beautiful sentences.',
  minutes: 6,
  learn: 'pm-bad',
  medium: 'mail',
  to: 'Attorney Ouano, Cebu',
  subject: 'Friday: program yes, tickets from the 14th',
  slots: [
    { ask: 'First sentence', options: [['On Friday, the website goes online with the program and the map. The ticket shop will be ready on the 14th.', 1, 'Everything she needs to know, before she has to ask'], ['We hope that this mail finds you well.', 0.1, 'It finds her on the radio'], ['Unfortunately there have been some delays.', 0.3, 'With what, and until when?']] },
    { ask: 'Why?', options: [['The payment service rejected our test yesterday and needs five working days for a second one.', 1, 'One reason, and you can check it'], ['For technical reasons.', 0.1, 'That is what the airline says as well'], ['Enzo promised it without asking us.', 0, 'True. And now she has two problems and no trust']] },
    { ask: 'What can she do now?', options: [['Until then people can reserve on the page and pay from the 14th on. For the radio: "Reserve from Friday, pay from the 14th."', 1, 'She has a sentence that she can say today'], ['Please inform your listeners.', 0.2, 'About what? With which words?'], ['Please be patient.', 0.1, 'She is a lawyer']] },
    { ask: 'What do you do?', options: [['I check with them every morning and will write to you on Monday, 13 July, at noon, whatever I know by then.', 1, 'She does not have to run after you'], ['We are doing our best.', 0.2, 'And if the best is not enough?'], ['It will definitely work out.', 0.1, 'That is what Enzo said']] },
    { ask: 'The end', options: [['Sorry for the surprise. If you would like to talk: I am here until 6. Alex, Halo-Halo', 1, 'Short, honest, and somebody to talk to'], ['We apologize for any inconvenience.', 0.3, 'Any? She knows exactly which one'], ['Thank you for your understanding!', 0.2, 'She has not said yet that she has any']] },
  ],
  after: 'She answered: "Clear, prompt, and grammatically sound." Enzo has printed it out. I think he wants to have it framed.',
};

export const forecastjob: CountJob = {
  kind: 'count',
  id: 'pm-forecastjob',
  title: 'Where will this end?',
  who: 'paeng',
  brief: 'The new clinic building. A third is done, and somebody says "we will catch up". I have heard that sentence before. I bought a boat because of it. Tell me what it will cost in the end.',
  minutes: 8,
  level: 3,
  learn: 'pm-forecast',
  paper: { look: 'statement', head: 'Clinic, after 4 of 12 months', rows: [['Whole budget (BAC)', '1,200,000'], ['Planned by now (PV)', '400,000'], ['Really done (EV)', '360,000'], ['Spent (AC)', '450,000']] },
  asks: [
    { q: 'CPI: EV divided by AC', is: 0.8, off: 0.006, hint: '360,000 / 450,000', why: '0.8. For every peso there is work for 80 centavos' },
    { q: 'If it goes on like this: the cost in the end?', is: 1500000, unit: 'pesos', hint: 'Budget divided by CPI: 1,200,000 / 0.8.', why: '1,500,000' },
    { q: 'How much above the budget is that?', is: 300000, unit: 'pesos', hint: 'The forecast minus the budget.', why: '300,000. That is not a boat, that is a small harbour' },
    { q: 'And if it was only one broken delivery for 90,000, and the rest runs as planned?', is: 1290000, unit: 'pesos', hint: 'Then only the damage is added: spent 450,000, plus the rest of the work at the normal price: 1,200,000 - 360,000.', why: '450,000 + 840,000 = 1,290,000. So first find out: bad luck once, or every week?' },
  ],
  after: 'So the question is not "how much", but "why". I will go there tomorrow, at seven, without telling anybody. My father used to do that.',
};

export const payback: CountJob = {
  kind: 'count',
  id: 'pm-payback',
  title: 'Three ideas, money for one',
  who: 'paeng',
  brief: 'Everybody wants money from me. Dishwasher for the canteen, solar panels, or a new coffee machine for the lobby. I will pay for one of them. The one that pays me back first. Calculate.',
  minutes: 7,
  learn: 'pm-value',
  paper: { look: 'note', head: 'Three ideas', table: { head: ['', 'Costs once', 'Saves a month'], rows: [['Dishwasher', '72,000', '9,000'], ['Solar panels', '95,000', '5,000'], ['Coffee machine', '40,000', '2,000']] } },
  asks: [
    { q: 'After how many months has the dishwasher paid for itself?', is: 8, unit: 'months', hint: '72,000 / 9,000', why: '8 months' },
    { q: 'The solar panels?', is: 19, unit: 'months', hint: '95,000 / 5,000', why: '19 months. But they last for twenty years' },
    { q: 'The coffee machine?', is: 20, unit: 'months', hint: '40,000 / 2,000', why: '20 months, if nobody drops it' },
    { q: 'How much have the solar panels brought after 5 years, after their price is paid?', is: 205000, unit: 'pesos', hint: '60 months x 5,000, minus 95,000.', why: '300,000 - 95,000 = 205,000' },
    { q: 'And the dishwasher, if it lasts 3 years?', is: 252000, unit: 'pesos', hint: '36 months x 9,000, minus 72,000.', why: '324,000 - 72,000 = 252,000. First, and also the most. An easy decision for once' },
  ],
  after: 'The dishwasher. The lady with the dishes will cry. For joy, I hope. She will get another job in the canteen, I promised her that.',
};

export const aicheck: HuntJob = {
  kind: 'hunt',
  id: 'pm-aicheck',
  title: 'The machine has taken the minutes',
  who: 'issa',
  brief: 'I let an AI write the summary from my notes. It sounds much better than me. Too good. My notes are on top. What has it invented?',
  minutes: 7,
  learn: 'pm-ai',
  ask: 'Four lines are not what stands in the notes. Tap them.',
  source: { look: 'note', head: 'My notes, 16 June', hand: ['Lito: cable list Wed', 'Gigi: permit, waiting for drawing', 'chairs blue, Paeng says ok', 'cook wants 2nd sink, 7,500, Alex says yes', 'next meeting Fri 9:00'] },
  lines: [
    'Lito will deliver the cable list on Wednesday.',
    'Gigi has received the permit.',
    'Sir Paeng has agreed to the blue chairs.',
    'The team was enthusiastic about the progress of the project.',
    'The cook would like a second sink for 7,500 pesos. Alex has agreed.',
    'Sir Paeng has agreed to the second sink as well.',
    'The next meeting is on Friday at 9:30.',
  ],
  wrong: [
    { at: 1, why: 'She is waiting for a drawing. "Received" would have been nice.' },
    { at: 3, why: 'Nobody has written that. An AI likes to end on a good mood.' },
    { at: 5, why: 'Alex said yes, not Sir Paeng. Below 10,000 he does not even have to know.' },
    { at: 6, why: '9:00, not 9:30. Then everybody comes half an hour late, and says: "But it stands in the minutes!"' },
  ],
  after: '"Enthusiastic"! Boyet fell asleep. I will write it myself, and let the machine do the commas.',
};

export const party: BoardJob = {
  kind: 'board',
  id: 'pm-party',
  title: 'A Christmas party for 200',
  who: 'luz',
  brief: 'December. 90,000 pesos, and everybody wants something different. I have asked how much joy each thing brings, and counted the hands. Put together a party that people still talk about in March. For good reasons.',
  minutes: 8,
  learn: 'pm-budget',
  cols: [{ id: 'wish', name: 'Wish list' }, { id: 'buy', name: 'We do it' }],
  fill: { into: 'buy', limit: 90000, unit: ['peso', 'pesos'], worth: 'hands' },
  rules: ['Food and water have to be in there', 'The band needs the sound system'],
  cards: [
    { id: 'food', text: 'Food and water for 200', col: 'wish', size: 38000, worth: 60, must: true, why: 'Hungry people do not sing.' },
    { id: 'lechon', text: 'Two lechon', col: 'wish', size: 22000, worth: 48 },
    { id: 'sound', text: 'Sound system', col: 'wish', size: 8000, worth: 12 },
    { id: 'band', text: 'The band of Jepoy\'s cousin', col: 'wish', size: 12000, worth: 25, needs: ['sound'] },
    { id: 'raffle', text: 'Raffle with a rice cooker, a fan and a bicycle', col: 'wish', size: 9500, worth: 44 },
    { id: 'photo', text: 'Photo corner with funny hats', col: 'wish', size: 3500, worth: 20 },
    { id: 'ice', text: 'An ice sculpture of Sir Paeng', col: 'wish', size: 15000, worth: 9 },
    { id: 'snow', text: 'Snow machine', col: 'wish', size: 11000, worth: 14 },
    { id: 'shirts', text: 'T-shirts for everybody', col: 'wish', size: 34000, worth: 38 },
  ],
  after: 'No ice sculpture. Thank God. He would have melted into the lumpia at half past nine.',
};

export const wake: WriteJob = {
  kind: 'write',
  id: 'pm-wake',
  title: 'He wakes up when you go to bed',
  who: 'migs',
  brief: 'The new developer lives in Lisbon. If I go to sleep, he begins to work. The boat page: the price list on page 3 is the old one. He has never seen the project. Write to him in such a way that he does not have to wait a day for an answer.',
  minutes: 5,
  learn: 'pm-remote',
  medium: 'chat',
  to: 'Tiago, Lisbon',
  slots: [
    { ask: 'Begin', options: [['Good morning, Tiago! One thing for today: the price list on the page "Boats" is the old one.', 1, 'He wakes up, and knows what it is about'], ['Hi', 0, 'He answers "Hi". That was day one'], ['Are you there?', 0, 'In eight hours']] },
    { ask: 'What exactly?', options: [['Please replace it with the prices from the file "boats-july.csv" in the folder "Prices 2026". It is the table with the class "fares".', 1, 'Where, with what, and where to find it'], ['Please update the prices.', 0.3, 'Which ones? To what?'], ['You will see it.', 0.1, 'He sees forty tables']] },
    { ask: 'How does he know that it is right?', options: [['Done when: Batangas to Puerto Galera costs 480, children 240, and it looks good on a phone.', 1, 'Two numbers to check, and he does not need you for it'], ['Please test it.', 0.3, 'Against what?'], ['Make it nice.', 0, 'Nice is not a price']] },
    { ask: 'And if something is unclear?', options: [['If something is missing: Aya is online until 6 PM Manila, that is 11 AM for you. Otherwise write down your question and go on with the footer.', 1, 'He never has to sit there and wait'], ['Call me any time.', 0.3, 'At three at night? He will not. He is polite'], ['Ask in the meeting next week.', 0.1, 'Then he sits there until next week']] },
    { ask: 'Until when?', options: [['I need it by Thursday, 9 AM Manila time (2 AM in Lisbon), so please finish on Wednesday.', 1, 'With a time zone, and already converted'], ['By Thursday.', 0.4, 'Whose Thursday?'], ['ASAP', 0.1, 'In which century?']] },
  ],
  after: 'When I woke up, it was finished. And there was a photo of his breakfast. I believe I like time zones.',
};

export const escalate: StoryJob = {
  kind: 'story',
  id: 'pm-escalate',
  title: 'Lito is needed twice',
  who: 'badong',
  brief: 'You want Lito on Tuesday. I need him on Tuesday as well, the clinic has an outage planned. There is only one of him. I am his boss, you have the birthday. So?',
  minutes: 7,
  level: 2,
  learn: 'pm-conflict',
  start: 'a',
  nodes: {
    a: {
      text: 'Sir Badong puts down his mug. What do you say first?',
      options: [
        { say: '"What exactly do you need him for at the clinic, and for how long?"', to: 'b', good: 1, why: 'First understand it. Perhaps it is not a whole day.' },
        { say: '"Sir Paeng has said that the canteen comes first"', to: 'c', good: 0.2, why: 'Perhaps he has. And Sir Badong will remember for a long time that you said it.' },
        { say: '"Then we do not open"', to: 'c', good: 0.1, why: 'A threat as an opening. He has been doing this for forty years.' },
      ],
    },
    b: {
      text: '"From eight until noon. The old switch comes out, the new one goes in. Nobody else knows the closet." And you need Lito for six hours.',
      options: [
        { say: '"Then he comes to me at one and stays until seven. I will ask him if that is all right, and he gets Wednesday morning off"', to: 'e', good: 1, why: 'Both of you get what you need. And somebody has asked Lito.' },
        { say: '"Could he do the clinic at night?"', to: 'd', good: 0.4, why: 'Possible, but then he is of no use on Tuesday. To nobody.' },
        { say: '"Four hours is enough for me"', to: 'd', good: 0.3, why: 'You need six. In the evening you will be missing two, and nobody will know why.' },
      ],
    },
    c: {
      text: 'He folds his arms. "Then go to Sir Paeng." What do you do?',
      options: [
        { say: '"I would rather find something with you. What do you need him for on Tuesday, and how long?"', to: 'b', good: 0.8, why: 'A step back, and now the right question.' },
        { say: 'Go to Sir Paeng: "Badong does not give me Lito"', to: 'd', good: 0.1, why: 'He will ask: "What have you tried?" Nothing.' },
      ],
    },
    d: {
      text: 'You cannot agree. The opening moves, or the clinic waits. That is above the two of you. How do you go to Sir Paeng?',
      options: [
        { say: 'Together with Sir Badong: what is the matter, two ways, and which one we both suggest', to: 'e', good: 1, why: 'One floor up, without anybody losing face.' },
        { say: 'Alone, quickly, before Badong does it', to: 'e', good: 0.1, why: 'You win the Tuesday, and lose the eighth floor.' },
        { say: 'By mail, with eleven people in copy', to: 'e', good: 0, why: 'Now it is theatre.' },
      ],
    },
    e: {
      clock: 'Tuesday, 7:10 PM',
      text: 'Everything runs. Lito is sitting on a cable drum and eating a banana. What is still missing?',
      options: [
        { say: 'Thank him, tell Sir Badong how good he was, and put his free morning into the calendar', good: 1, why: 'What you promised, you do. Today.' },
        { say: 'Ask him if he could also do the lamps now', good: 0.2, why: 'He could. He would also never come again.' },
        { say: 'Nothing, it was his job', good: 0.2, why: 'It was. For eleven hours.' },
      ],
    },
  },
  after: 'You asked what I need him for. Nobody ever asks that. Here, you may touch my mug. Once.',
};
