import { isFormula, near } from '../../work/sheet';
import type { BoardJob, CalendarJob, CallJob, CasesJob, ChainJob, CountJob, EncodeJob, HuntJob, InboxJob, PlanJob, SheetJob, StoryJob, WriteJob } from '../../work/types';

const h = (x: number) => x * 60;

/* ------------------------------------------- Monday, five weeks to go */

const ask: CallJob = {
  kind: 'call',
  id: 'pm-ask',
  title: 'A canteen. On the roof.',
  who: 'paeng',
  channel: 'desk',
  brief: 'Sir Paeng is standing in front of your desk, and he has a sparkle in his eyes. Ask him everything that you need for one page. He has five minutes. I will count.',
  minutes: 8,
  learn: 'pm-charter',
  mood: 62,
  hello: 'Alex! I want a canteen. Up there, on the roof. Every noon they all run down to the street, and they come back when they feel like it. You make that. Good?',
  openings: [
    ['Good morning, sir. A canteen with a view, that sounds good. May I ask you four questions, so that I build the right one?', 1, 'You are with him, and you say how long it takes.'],
    ['Good. (You walk away.)', 0.1, 'And what exactly will you build now?'],
    ['On the roof? Who pays for that?', 0.3, 'He does. That is why he is standing here.'],
  ],
  asks: [
    { q: 'What has to be there on the last day?', a: 'Sixty seats, a real kitchen, and a cover above it. I do not want rain in my sinigang.', need: true },
    { q: 'Is there a date that must not move?', a: 'Friday, 26 June. The company has its birthday. Nanay Charing cuts the ribbon, she has already bought the scissors.', need: true, mood: 4 },
    { q: 'How much money is there?', a: '480,000. With everything. And that is the end of the sentence.', need: true },
    { q: 'If something changes, who decides?', a: 'Above 10,000 pesos: me. Below that: you. Please do not call me about screws.', need: true, mood: 4 },
    { q: 'What is it good for? Why now?', a: 'An hour of lunch takes ninety minutes here. And my father used to say: people who eat together do not quarrel.', mood: 6 },
    { q: 'Which colour will the chairs have?', a: 'Do I look like somebody who knows that?', mood: -8, no: 'Much too early, and not his question.' },
  ],
  account: [{ name: 'The building', rows: [['Roof', '14 x 11 metres, empty, one very old antenna'], ['Below it', 'Floor 11, Nanay Charing'], ['Elevator', 'goes up to the roof, slowly']] }],
  say: [
    ['People will fight for the seats with the view.', 7, 'He sees it in front of him now'],
    ['That sounds really difficult.', -8, 'He has not even finished talking'],
    ['Whatever you want, sir!', -4, 'He does not need a fan. He needs somebody with a list'],
  ],
  fixes: [
    { do: 'Write it down on one page, and bring it tomorrow for his signature', ok: true, says: 'One page? With a signature? I think we will get along.', why: 'Now both of you have the same picture in your heads.' },
    { do: 'Order sixty chairs right away', says: 'Which ones?', why: 'You do not even know if they fit into the elevator.' },
    { do: 'Promise him that it will all work out', says: 'Of course it will. That is why I have you.', why: 'You have just signed something that you have not read.' },
    { do: 'Ask him to send you all of that by mail', says: 'I have just told you.', why: 'You have ears and a pencil. He has a meeting.' },
  ],
  close: [
    ['To sum up: 60 seats, kitchen, cover, open on 26 June, 480,000 pesos. You will have the page tomorrow at ten.', 1, 'He hears it once more, and can still say "stop".'],
    ['See you.', 0.3, 'When? With what?'],
    ['I hope that I have understood everything.', 0.2, 'He hopes so, too.'],
  ],
  code: ['New project', 'Repair', 'Complaint'],
  notes: [
    ['60 seats, kitchen, cover. Opens Friday, 26 June', true],
    ['480,000 pesos, he decides above 10,000', true],
    ['Reason: lunch takes 90 minutes', true],
    ['Sir Paeng had a new tie', false],
    ['Nanay Charing has scissors', false],
  ],
  after: 'Four questions, five minutes. My first producer talked for two hours, and in the end nobody knew if it was a love story.',
};

const charter: WriteJob = {
  kind: 'write',
  id: 'pm-charter',
  title: 'One page, one signature',
  who: 'monching',
  brief: 'Now write down what he said. One page. If somebody finds it in ten years, they should still understand what we were building up there, and what not.',
  minutes: 8,
  learn: 'pm-charter',
  medium: 'report',
  to: 'Sir Paeng, for his signature',
  subject: 'Project charter: the canteen on the roof',
  slots: [
    { ask: 'Why?', options: [['Lunch takes 90 minutes, because people leave the building. With a canteen upstairs they are back after 60.', 1, 'A reason that can be measured later'], ['Because Sir Paeng wants it.', 0.2, 'True. But next year nobody will know why any more'], ['Canteens are an important part of modern corporate culture.', 0.1, 'And what does that mean on a Tuesday?']] },
    { ask: 'The goal', options: [['From Friday, 26 June, 60 people can eat lunch on the roof between 11 and 2, dry and seated.', 1, 'What, when, how many. You can count it'], ['A beautiful canteen as soon as possible.', 0.1, 'Beautiful for whom? Possible when?'], ['Finish the roof in June.', 0.4, 'The month is right. Finish what?']] },
    { ask: 'What belongs to it?', options: [['Cover, floor, paint, power, kitchen, 60 seats, permits, first menu.', 1, 'Whoever looks for something finds it here, or does not'], ['Everything that is necessary.', 0, 'The most expensive word in the building trade'], ['Kitchen and seats.', 0.4, 'And what are they standing on?']] },
    { ask: 'What does not?', options: [['Not included: bar, music, a second staircase, weekends.', 1, 'Unfriendly today, priceless in week four'], ['Everything else.', 0.3, 'Then you will discuss "else" in week four'], ['(leave it out)', 0, 'Somebody will fill the gap. With a karaoke machine']] },
    { ask: 'Money and decisions', options: [['480,000 pesos, 44,000 of it as a reserve. Up to 10,000 Alex decides, above that Sir Paeng.', 1, 'Nobody has to ask twice'], ['The budget is sufficient.', 0, 'For whom?'], ['480,000 pesos.', 0.5, 'And who may spend them?']] },
  ],
  after: 'He has signed. He has even read it! And he said: "No music? Hm." Remember that "Hm".',
};

const wishes: BoardJob = {
  kind: 'board',
  id: 'pm-wishes',
  title: 'Eleven wishes before lunch',
  who: 'issa',
  brief: 'The news is out. These came in since nine. The page is signed, so let us sort them: what is in the project, what is not, and what does Sir Paeng have to decide?',
  minutes: 7,
  learn: 'pm-change',
  rules: ['In: cover, floor, paint, power, kitchen, 60 seats, permits, first menu', 'Not in: bar, music, second staircase, weekends', 'New, sensible, and it costs more than 10,000: Sir Paeng decides'],
  cols: [{ id: 'new', name: 'New' }, { id: 'in', name: 'In the project' }, { id: 'out', name: 'Not in it' }, { id: 'ask', name: 'Ask Sir Paeng' }],
  cards: [
    { id: 'rice', text: 'A socket for the big rice cooker', who: 'the cook', col: 'new', why: 'That is power and kitchen. In.' },
    { id: 'band', text: 'A small stage for a band', who: 'Jepoy', col: 'new', why: 'Music stands on the list of things that are not in it.' },
    { id: 'veg', text: 'One dish without meat every day', who: 'Aya', col: 'new', why: 'The first menu is in, and it costs nothing.' },
    { id: 'beer', text: 'Beer on Fridays', who: 'three signatures', col: 'new', why: 'No bar. It says so on the page.' },
    { id: 'ramp', text: 'A ramp, so that wheelchairs get over the step', who: "Ma'am Luz, 18,000", col: 'new', why: 'Nobody has thought of it, it is right, and it costs more than 10,000. So he decides. He will say yes.' },
    { id: 'fire', text: 'Two fire extinguishers, for the inspection', who: 'Gigi', col: 'new', why: 'Without them there is no permit. In.' },
    { id: 'sunday', text: 'Open on Sundays for families', who: 'Boyet', col: 'new', why: 'Weekends are not in it. Perhaps next year.' },
    { id: 'rain', text: 'A gutter, so that the cover does not drip onto the street', who: 'Lito', col: 'new', why: 'It belongs to the cover.' },
    { id: 'solar', text: 'Solar panels on the cover, 95,000', who: 'Sir Badong', col: 'new', why: 'Interesting, expensive, new. Not yours to decide.' },
  ],
  is: { rice: 'in', band: 'out', veg: 'in', beer: 'out', ramp: 'ask', fire: 'in', sunday: 'out', rain: 'in', solar: 'ask' },
  after: 'I have written to all of them. The beer people asked for a second round. Of voting, I mean.',
};

const raci: HuntJob = {
  kind: 'hunt',
  id: 'pm-raci',
  title: 'Who is it now?',
  who: 'issa',
  brief: 'I have made the table with the four letters. But something is odd in some of the rows, and I do not see it any more. Could you look?',
  minutes: 6,
  learn: 'pm-raci',
  ask: 'Three rows will cause trouble. Tap them.',
  source: { look: 'note', head: 'The letters', rows: [['R', 'does it, at least one'], ['A', 'answers for it, exactly one'], ['C', 'is asked before'], ['I', 'is told afterwards']] },
  table: {
    head: ['Task', 'Alex', 'Lito', 'Luz', 'Paeng', 'Cook'],
    rows: [
      ['Lay cables', 'A', 'R', '', 'I', 'C'],
      ['Buy the stove', 'A', '', '', 'A', 'R'],
      ['Permit', 'A', '', 'R', 'I', ''],
      ['Fire extinguishers', 'A', 'I', 'C', '', 'I'],
      ['Seats', 'R', '', 'C', 'A', ''],
      ['First menu', 'I', '', 'I', '', 'R, A'],
      ['Clean up', '', 'R', 'R', '', 'R'],
    ],
  },
  wrong: [
    { at: 1, why: 'Buy the stove: two As. If it is too small, each of them thinks that the other one has decided.' },
    { at: 3, why: 'Fire extinguishers: nobody has an R. Everybody will know about it, and nobody will buy them.' },
    { at: 6, why: 'Clean up: three people do it, and nobody answers for it. So nobody does it.' },
  ],
  after: 'The extinguishers! Without you we would have stood there with two informed people and a fire.',
};

const invite: CalendarJob = {
  kind: 'calendar',
  id: 'pm-invite',
  title: 'Everybody in one room',
  who: 'issa',
  brief: 'We need the kick-off, and a talk with the supplier of the roof cover. His boss sits in Singapore, same time as here, but he has lunch at sacred hours. And please, not over anybody\'s head.',
  minutes: 9,
  learn: 'pm-kick',
  days: ['Tue 26', 'Wed 27', 'Thu 28'],
  from: h(8),
  to: h(18),
  busy: [
    { day: 0, at: h(9), len: 120, title: 'Sir Paeng: board' },
    { day: 0, at: h(13), len: 60, title: 'Lito: clinic' },
    { day: 0, at: h(15), len: 60, title: 'Your dentist' },
    { day: 1, at: h(8), len: 120, title: 'Fire drill' },
    { day: 1, at: h(13), len: 120, title: 'Sir Paeng: bank' },
    { day: 2, at: h(10), len: 90, title: 'Meeting with the web studio' },
  ],
  asks: [
    {
      title: 'Kick-off',
      len: 60,
      note: 'With everybody. By Wednesday, because on Thursday Lito begins to measure.',
      lastDay: 1,
      zones: [
        { who: 'Sir Paeng', city: 'Head office', shift: 0, from: h(9), to: h(17) },
        { who: 'Lito', city: '8th floor', shift: 0, from: h(8), to: h(16) },
        { who: 'The cook', city: 'Quiapo', shift: 0, from: h(10), to: h(14) },
      ],
    },
    {
      title: 'Roof cover, supplier',
      len: 90,
      note: 'Only after the kick-off, so from Wednesday on. Half an hour of air before and after.',
      firstDay: 1,
      gap: 30,
      zones: [{ who: 'Mr. Koh', city: 'Singapore', shift: 0, from: h(14), to: h(18) }],
    },
  ],
  after: 'All of them have said yes. All! I have made a photo of my inbox.',
};

/* ------------------------------------------- Tuesday, four weeks to go */

const wbs: BoardJob = {
  kind: 'board',
  id: 'pm-wbs',
  title: 'An elephant on sticky notes',
  who: 'monching',
  brief: 'The team has written everything on notes and thrown them onto the table. Put each piece into the drawer where it belongs. And think: what is the thing that will be there at the end?',
  minutes: 7,
  learn: 'pm-wbs',
  cols: [{ id: 'pile', name: 'The pile' }, { id: 'space', name: 'Space' }, { id: 'kitchen', name: 'Kitchen' }, { id: 'paper', name: 'Papers' }, { id: 'people', name: 'People' }],
  cards: [
    { id: 'cover', text: 'Put up the roof cover', col: 'pile' },
    { id: 'gas', text: 'Connect the gas', col: 'pile', why: 'Gas is for the stove.' },
    { id: 'fire', text: 'Appointment with the fire department', col: 'pile', why: 'The result is a paper with a stamp.' },
    { id: 'tiles', text: 'Lay the floor', col: 'pile' },
    { id: 'cook', text: 'Contract with the cook', col: 'pile', why: 'It is a paper as well, true. But what is there at the end is a cook.' },
    { id: 'fridge', text: 'Buy the fridge', col: 'pile' },
    { id: 'health', text: 'Health certificates for those who cook', col: 'pile', why: 'The city health office wants to see them. A paper.' },
    { id: 'helper', text: 'Find a helper for the dishes', col: 'pile' },
    { id: 'light', text: 'Lamps above the tables', col: 'pile' },
    { id: 'test', text: 'Cooking test with ten people', col: 'pile', why: 'Afterwards you know that the kitchen works.' },
  ],
  is: { cover: 'space', gas: 'kitchen', fire: 'paper', tiles: 'space', cook: 'people', fridge: 'kitchen', health: 'paper', helper: 'people', light: 'space', test: 'kitchen' },
  after: 'Now it is no elephant any more. Now it is ten pieces of steak.',
};

const three: CountJob = {
  kind: 'count',
  id: 'pm-three',
  title: 'Three guesses, one number',
  who: 'issa',
  brief: 'I asked them all three times: if everything goes well, normally, and if it gets terrible. Now I have numbers, but no plan. Can you turn them into days?',
  minutes: 7,
  learn: 'pm-estimate',
  paper: { look: 'note', head: 'Days', table: { head: ['Task', 'Best', 'Normal', 'Worst'], rows: [['Cables', '1', '2', '3'], ['Floor', '2', '2', '8'], ['Paint', '1', '1', '7'], ['Kitchen', '1', '3', '5']] }, foot: '(best + 4 x normal + worst) / 6' },
  asks: [
    { q: 'How many days do we plan for the cables?', is: 2, hint: '(1 + 4 x 2 + 3) / 6', why: '12 / 6 = 2. Lito knows what he is doing: best and worst are close together' },
    { q: 'And for the floor?', is: 3, hint: '(2 + 4 x 2 + 8) / 6', why: '18 / 6 = 3. One day more than "normally", because tiles can break' },
    { q: 'The paint?', is: 2, hint: '(1 + 4 x 1 + 7) / 6', why: '12 / 6 = 2. In June paint dries when it wants to' },
    { q: 'And the kitchen?', is: 3, hint: '(1 + 4 x 3 + 5) / 6', why: '18 / 6 = 3. Good and bad luck are equally big here, so it stays the normal one' },
    { q: 'If all four came one after another: how many days together?', is: 10, hint: 'Add your four results.', why: '2 + 3 + 2 + 3 = 10. The timeline will show what can happen side by side' },
  ],
  after: 'So nobody has lied to me. They were only all thinking of a beautiful day.',
};

const line: PlanJob = {
  kind: 'plan',
  id: 'pm-line',
  title: 'The whole canteen on one line',
  who: 'monching',
  brief: 'Now comes my favourite part. Eight things, six people, one opening on Friday the 26th. On Thursday I want to have one day of air. The 12th is Independence Day, that one is not in there. Everything on its place, please.',
  minutes: 14,
  level: 2,
  learn: 'pm-depend',
  days: ['Mon 8', 'Tue 9', 'Wed 10', 'Thu 11', 'Mon 15', 'Tue 16', 'Wed 17', 'Thu 18', 'Fri 19', 'Mon 22', 'Tue 23', 'Wed 24', 'Thu 25'],
  deadline: 11,
  tasks: [
    { id: 'cables', name: 'Cables', len: 2, who: 'Lito' },
    { id: 'paint', name: 'Paint', len: 2, who: 'Painter', needs: ['cables'] },
    { id: 'floor', name: 'Floor', len: 3, who: 'Tiler', needs: ['paint'] },
    { id: 'gas', name: 'Gas and water', len: 2, who: 'Gas man', from: [2, 'Until then he is in Batangas.'] },
    { id: 'kitchen', name: 'Kitchen', len: 3, who: 'Lito', needs: ['floor', 'gas'] },
    { id: 'seats', name: 'Tables and chairs', len: 1, who: 'Boyet', needs: ['floor'] },
    { id: 'fire', name: 'Fire inspection', len: 1, who: 'City hall', needs: ['kitchen', 'seats'] },
    { id: 'test', name: 'Cooking test', len: 1, who: 'Cook', needs: ['fire'] },
  ],
  off: [{ who: 'Boyet', day: 7, why: 'Boyet picks up his wedding rings on Thu 18.' }],
  then: [
    { q: 'The tiler calls: he needs one day more. What do you tell Sir Paeng?', options: [['The opening on Friday holds, but our day of air is gone. From now on nothing else may be late', 1, 'The floor is on the critical path. One day more there is one day more at the end.'], ['Nothing, it is only one day', 0.2, 'It is THE day. And he will hear it from the tiler.'], ['The opening has to be moved', 0.1, 'It does not. You have planned a day of air, exactly for this.']] },
    { q: 'And the gas man would also like to have one day more.', options: [['He can have it. He has days of float', 1, 'The kitchen waits for the floor anyway. Be generous where it costs nothing.'], ['No! Not him, too!', 0.2, 'He does not hold anybody up. Save your voice for the tiler.'], ['Then we skip the gas', 0, 'And cook with what? With enthusiasm?']] },
  ],
  after: 'Look at that. Eight bars, and nobody stands on anybody\'s foot. I would hang it up in the elevator.',
};

const budget: SheetJob = {
  kind: 'sheet',
  id: 'pm-budget',
  title: '480,000 pesos, and not one more',
  who: 'cely',
  brief: 'Direk said you are making a budget. Good. I look at budgets the way other people look at fish. Show me: what does each thing cost, what is it together, and how much is left as a reserve?',
  minutes: 12,
  level: 2,
  learn: 'pm-budget',
  name: 'Budget, roof canteen',
  cols: ['What', 'Pieces', 'Price', 'Total'],
  rows: [
    ['Roof cover', 1, 118000],
    ['Tiles, m2', 90, 520],
    ['Chairs', 60, 1250],
    ['Kitchen', 1, 139500],
    ['Electrician, days', 5, 1400],
    ['Permits', 1, 6200],
    ['', '', ''],
    ['Together', '', ''],
    ['Reserve, 10 %', '', ''],
    ['Left of 480,000', '', ''],
  ],
  money: 'CD',
  tools: ['fill'],
  goals: [
    { text: 'D2: pieces times price for the roof cover', hint: '=B2*C2', done: (s) => near(s, 'D2', 118000) && isFormula(s, 'D2'), solve: [['set', 'D2', '=B2*C2']] },
    { text: 'Copy it down to the permits', hint: 'Copy D2 down to D7.', done: (s) => near(s, 'D3', 46800) && near(s, 'D7', 6200) && isFormula(s, 'D7'), solve: [['fill', 'D2', 'D7']] },
    { text: 'D9: everything together', hint: '=SUM(D2:D7)', done: (s) => near(s, 'D9', 392500) && isFormula(s, 'D9'), solve: [['set', 'D9', '=SUM(D2:D7)']] },
    { text: 'D10: a reserve of 10 percent of it', hint: '=D9*10%', done: (s) => near(s, 'D10', 39250) && isFormula(s, 'D10'), solve: [['set', 'D10', '=D9*10%']] },
    { text: 'D11: what is left of 480,000, after both', hint: '=480000-D9-D10', done: (s) => near(s, 'D11', 48250) && isFormula(s, 'D11'), solve: [['set', 'D11', '=480000-D9-D10']] },
  ],
  after: '48,250 left. That is the ramp of Ma\'am Luz, and it does not even scratch the reserve. This fish is fresh.',
};

const quotes: CountJob = {
  kind: 'count',
  id: 'pm-quotes',
  title: 'Three offers for sixty chairs',
  who: 'issa',
  brief: 'All three say that they are the cheapest. I have the feeling that they are not counting the same thing. What do sixty chairs really cost with each of them? And they have to be here by 19 June.',
  minutes: 9,
  learn: 'pm-buy',
  paper: { look: 'note', head: 'Sixty chairs', table: { head: ['', 'Price for one', 'And also', 'Here on'], rows: [['Upuan Depot', '1,300', 'everything included', '12 June'], ['Silya King', '1,080', 'plus 12 % VAT, delivery 4,500', '30 June'], ['Bangko Bros', '1,250', 'every 12th is free, delivery 6,000', '15 June']] } },
  asks: [
    { q: 'Upuan Depot: what do sixty chairs cost?', is: 78000, unit: 'pesos', hint: '60 x 1,300. Nothing is added.', why: '60 x 1,300 = 78,000' },
    { q: 'Silya King, with VAT and delivery?', is: 77076, unit: 'pesos', hint: '60 x 1,080, then times 1.12, then plus 4,500.', why: '64,800 x 1.12 = 72,576, and 4,500 on top: 77,076' },
    { q: 'Bangko Bros: how many of the sixty do we have to pay?', is: 55, unit: 'chairs', hint: 'Every 12th one is free. How often does 12 fit into 60?', why: '60 / 12 = 5 for free, so 55 to pay' },
    { q: 'And what does that cost with delivery?', is: 74750, unit: 'pesos', hint: '55 x 1,250 + 6,000.', why: '68,750 + 6,000 = 74,750, and it is here on time' },
    { q: 'How much do we save compared with Upuan Depot?', is: 3250, unit: 'pesos', hint: '78,000 minus the last number.', why: '3,250 pesos. And Silya King is out: on the 30th the party is over' },
  ],
  after: 'Bangko Bros it is! I have also asked them if five free chairs are free because something is missing. They laughed. I will count the legs.',
};

/* ------------------------------------------ Wednesday, two weeks to go */

const small: WriteJob = {
  kind: 'write',
  id: 'pm-small',
  title: 'Only a small stage',
  who: 'monching',
  brief: 'There is the "Hm". Sir Paeng wants a karaoke stage. "Only a small one." I have asked around: 62,000 pesos, 8 working days, a permit for noise, and Nanay Charing sleeps at two in the afternoon. Answer him. Not yes, not no. A choice.',
  minutes: 7,
  learn: 'pm-change',
  medium: 'mail',
  to: 'Sir Paeng',
  subject: 'The stage: two ways',
  slots: [
    { ask: 'How do you begin?', options: [['I have looked into the stage. It is possible. Here is what it means.', 1, 'He is still with you, and he knows what is coming'], ['As you may remember, music was explicitly excluded.', 0.1, 'He remembers. And now he is in a mood for discussions'], ['Great idea, sir!!!', 0.2, 'And in the next line you have to take it back']] },
    { ask: 'What does it cost?', options: [['62,000 pesos, 8 working days, and a permit for the noise.', 1, 'Three facts, no opinion'], ['Quite a lot.', 0.1, 'For you or for him?'], ['More than we have.', 0.3, 'How much more? He could give you some']] },
    { ask: 'What else moves?', options: [['If we do it now, the opening moves to 8 July. The electrician can only be in one place.', 1, 'That is the sentence for which you wrote this mail'], ['It could get a bit tight.', 0.2, 'He reads: "It will work out"'], ['Everything collapses.', 0, 'It does not. And he can feel that']] },
    { ask: 'What do you suggest?', options: [['My suggestion: we open on the 26th without a stage, and lay the cable for it now, for 2,400. The stage comes in August, as a project of its own.', 1, 'He gets his birthday and his microphone, only not on the same day'], ['Please decide.', 0.3, 'Between what and what?'], ['I suggest that we forget about it.', 0.2, 'He will not. He sings in the elevator']] },
    { ask: 'The end', options: [['Is that all right with you? I need a yes by Friday, then the wall will be closed.', 1, 'One question, one date, one reason'], ['I am looking forward to your feedback.', 0.3, 'When? About what?'], ['No answer means yes.', 0.2, 'With 62,000 pesos? Better not']] },
  ],
  after: 'He wrote back one word: "August!" with a dancing emoji. I did not know that he knows how to do that.',
};

const risks: BoardJob = {
  kind: 'board',
  id: 'pm-risks',
  title: '25,000 pesos against bad luck',
  who: 'issa',
  brief: 'We may spend 25,000 of the reserve so that less goes wrong. The number on the right says how much danger each one takes away. We cannot do everything. What do we take?',
  minutes: 8,
  level: 2,
  learn: 'pm-answer',
  cols: [{ id: 'maybe', name: 'We could' }, { id: 'do', name: 'We do' }],
  fill: { into: 'do', limit: 25000, unit: ['peso', 'pesos'], worth: 'danger gone' },
  cards: [
    { id: 'tent', text: 'Rent a tent for opening day', col: 'maybe', size: 6000, worth: 12, tag: 'against rain' },
    { id: 'tiles', text: 'Ten percent more tiles', col: 'maybe', size: 4500, worth: 8, tag: 'against broken ones' },
    { id: 'gig', text: 'Gigi goes to the city hall twice a week, by taxi', col: 'maybe', size: 2000, worth: 15, must: true, tag: 'against a late permit', why: 'Without the permit nothing opens at all.' },
    { id: 'cook2', text: 'A second cook on standby', col: 'maybe', size: 5000, worth: 7, tag: 'if the first one is ill' },
    { id: 'gen', text: 'Rent a generator for a week', col: 'maybe', size: 14000, worth: 9, tag: 'against brownouts' },
    { id: 'gold', text: 'Golden scissors, in case the others are lost', col: 'maybe', size: 3500, worth: 1 },
    { id: 'guard', text: 'A guard for the material at night', col: 'maybe', size: 7000, worth: 10, tag: 'against long fingers' },
    { id: 'poster', text: 'Posters: "Be careful"', col: 'maybe', size: 1500, worth: 1 },
  ],
  after: 'So no generator. If the power goes, we eat by candlelight. Sir Paeng will say that he planned it.',
};

const tiles: PlanJob = {
  kind: 'plan',
  id: 'pm-tiles',
  title: 'Half of the tiles are broken',
  who: 'monching',
  brief: 'The truck was here. Half of the tiles did not survive it. New ones come on Tuesday the 16th. Some things have already happened, others you can still move. Can we save the 26th? I have lost my voice, so you do it.',
  minutes: 12,
  level: 3,
  learn: 'pm-schedule',
  days: ['Thu 11', 'Mon 15', 'Tue 16', 'Wed 17', 'Thu 18', 'Fri 19', 'Sat 20', 'Mon 22', 'Tue 23', 'Wed 24', 'Thu 25'],
  deadline: 10,
  tasks: [
    { id: 'paint', name: 'Paint, second coat', len: 1, who: 'Painter', at: 0 },
    { id: 'half', name: 'Floor under the kitchen', len: 1, who: 'Tiler', needs: ['paint'] },
    { id: 'rest', name: 'Rest of the floor', len: 2, who: 'Tiler', needs: ['half'], from: [2, 'The new tiles come on that day.'] },
    { id: 'gas', name: 'Gas and water', len: 2, who: 'Gas man', needs: ['half'] },
    { id: 'kitchen', name: 'Kitchen', len: 2, who: 'Lito', needs: ['gas'] },
    { id: 'lamps', name: 'Lamps', len: 1, who: 'Lito', needs: ['rest'] },
    { id: 'seats', name: 'Tables and chairs', len: 1, who: 'Boyet', needs: ['rest'] },
    { id: 'fire', name: 'Fire inspection', len: 1, who: 'City hall', needs: ['kitchen', 'seats', 'lamps'], from: [8, 'The inspector is only free from then on.'] },
    { id: 'test', name: 'Cooking test', len: 1, who: 'Cook', needs: ['fire'] },
  ],
  off: [{ who: 'Lito', day: 4, why: 'Lito is at the clinic on Thu 18.' }, { who: 'Boyet', day: 6, why: 'Boyet has a wedding on Saturday. His own.' }],
  then: [
    { q: 'Why did it work out, although the tiles are late?', options: [['Because we laid the floor under the kitchen first, and the kitchen could go on', 1, 'You have split one big task in two, and taken the important half first. That is an old trick, and it is a very good one.'], ['Because everybody worked faster', 0.1, 'Nobody did. Look at the bars, they are as long as before.'], ['Because we were lucky', 0.3, 'A little, with the inspector. The rest was you.']] },
  ],
  after: 'It fits! I have my voice back. And tell Boyet that he will get his wedding, with a clean conscience and clean hands.',
};

const two: CallJob = {
  kind: 'call',
  id: 'pm-two',
  title: 'The hole in the new wall',
  who: 'lito',
  channel: 'desk',
  brief: 'Lito is standing in the door, and there is steam coming out of his ears. The painter is outside, with the same steam. Listen first. It was both of them, and it was the plan.',
  minutes: 7,
  learn: 'pm-conflict',
  mood: 28,
  hello: 'He painted over my cable! Over it! Now I have to open the wall again, and he says that I am a vandal!',
  openings: [
    ['Come in, Lito. That is really annoying. Tell me from the beginning, what happened?', 1, 'He sits down. The steam gets less.'],
    ['You both have to calm down now.', 0.2, 'Nobody has ever calmed down because of this sentence.'],
    ['The painter told me the other version.', 0.1, 'And now you are on his side.'],
  ],
  asks: [
    { q: 'Where exactly is the cable, and what is it for?', a: 'Kitchen wall, next to the door. The big fridge. Without it, no cold drinks for anybody.', need: true },
    { q: 'What do you need to finish it?', a: 'One hour, and an open wall as big as my hand. That is all.', need: true, mood: 6 },
    { q: 'What stood in the plan for Tuesday?', a: 'Hm. "Cables, kitchen." And below it "Paint, kitchen." Both on Tuesday.', need: true, mood: 5 },
    { q: 'Whose fault is it?', a: 'HIS! Did you not listen?', mood: -14, no: 'You have just poured fuel on it.' },
  ],
  say: [
    ['Both of you stood in the plan for Tuesday. That was my mistake, not yours and not his.', 18, 'It is even true. And the air goes out of it'],
    ['You could also have looked before you drill.', -12, 'He could have. But that was no help'],
    ['He is only a painter.', -8, 'Tomorrow you will need him'],
  ],
  fixes: [
    { do: 'All three at the wall, now: Lito opens a hand-sized piece at 2, the painter closes it tomorrow at 9. I write it down', ok: true, says: 'One hour. Fine. But he has to say sorry. ... Or I say it first. We will see.', why: 'What, who, when. And both of them do one thing for the other.' },
    { do: 'Lito may open the wall, the painter will not be asked', says: 'Ha!', why: 'Then the painter is standing here in ten minutes.' },
    { do: 'Complain to Sir Badong about Lito', says: '...', why: 'For one hour of work you have lost him for a year.' },
    { do: 'Leave the cable away', says: 'And the fridge?', why: 'Warm beer you may not sell, and warm milk nobody buys.' },
  ],
  close: [
    ['Two o\'clock at the wall, I will bring coffee. And I change the plan, so that this does not happen again.', 1, 'A time, a coffee, and you repair your own part'],
    ['Good that we talked about it.', 0.4, 'It is. And when?'],
    ['Next time please solve that among yourselves.', 0.1, 'They tried. That is how the hole was made.'],
  ],
  code: ['Conflict in the team', 'New wish', 'Accident'],
  notes: [
    ['Plan had both on Tuesday, corrected', true],
    ['Lito opens the wall at 2, painter closes it tomorrow at 9', true],
    ['Lito was rude', false],
    ['The painter paints too fast', false],
  ],
  after: 'They drank your coffee together. Then they complained about the plan together. That is team building.',
};

const minutes: EncodeJob = {
  kind: 'encode',
  id: 'pm-minutes',
  title: 'Who promised what?',
  who: 'issa',
  brief: 'I had to go out in the middle of the meeting. I have a recording on my phone, but it stops all the time. Listen to it, and write down who does what until when. If somebody did not say a day, mark it.',
  minutes: 9,
  learn: 'pm-meet',
  form: [
    { id: 'who', label: 'Who', type: 'pick', options: ['Alex', 'Boyet', 'Gigi', 'Issa', 'Lito', 'Luz'] },
    { id: 'what', label: 'What, one word', type: 'pick', options: ['cable list', 'chairs', 'cook', 'elevator', 'permit', 'plants'] },
    { id: 'day', label: 'Until', type: 'pick', options: ['Mon 15', 'Tue 16', 'Wed 17', 'Thu 18', 'Fri 19'] },
  ],
  records: [
    { voice: ['Lito here. The cable list, yes yes.', 'Not today. Not Tuesday, there I am at the clinic.', 'You will have it on Wednesday, the seventeenth.'], is: { who: 'Lito', what: 'cable list', day: 'Wed 17' } },
    { voice: ['Boyet, can you pick up the chairs?', 'Me? On Monday? I am getting married soon!', 'All right. Monday the fifteenth. But then no more.'], is: { who: 'Boyet', what: 'chairs', day: 'Mon 15' } },
    { voice: ['The plants? I love plants.', 'I will take care of the plants, says Ma\'am Luz.', 'And then everybody talked about orchids for ten minutes.'], is: { who: 'Luz', what: 'plants', day: '?' } },
    { voice: ['Gigi goes to the city hall for the permit.', 'They are closed on Friday afternoon.', 'So Thursday, the eighteenth, in the morning, first number.'], is: { who: 'Gigi', what: 'permit', day: 'Thu 18' } },
  ],
  rules: ['One name for each task', 'No day was mentioned: mark it, and we ask'],
  after: 'The orchids! I was wondering what the last ten minutes were. I will ask Ma\'am Luz for a date. Politely.',
};

/* --------------------------------------------- Thursday, one week to go */

const standup: BoardJob = {
  kind: 'board',
  id: 'pm-standup',
  title: 'Everybody has talked at once',
  who: 'issa',
  brief: 'Stand-up is over, everybody has run off. The board still looks like yesterday. Here is what they said. Please move the cards, and be strict with "done".',
  minutes: 7,
  learn: 'pm-kanban',
  heard: [
    ['Lito', 'Lamps are hanging and tested, you can sign it. I am at the stove now.'],
    ['Boyet', 'Chairs are up here. Sixty. I have not checked the legs yet.'],
    ['Gigi', 'The permit is stuck. They want a drawing of the exit, and I do not have one.'],
    ['Cook', 'The menu has been printed and everybody has seen it. The knives I will buy tomorrow.'],
  ],
  rules: ['Checking: it is finished, but somebody has to look at it', 'Stuck: it cannot go on without help'],
  cols: [{ id: 'todo', name: 'To do' }, { id: 'doing', name: 'Doing', max: 2 }, { id: 'stuck', name: 'Stuck' }, { id: 'check', name: 'Checking' }, { id: 'done', name: 'Done' }],
  cards: [
    { id: 'lamps', text: 'Lamps', who: 'Lito', col: 'doing', why: 'Hanging, and tested. That is done.' },
    { id: 'stove', text: 'Connect the stove', who: 'Lito', col: 'todo', why: 'He is at it right now.' },
    { id: 'chairs', text: 'Sixty chairs', who: 'Boyet', col: 'doing', why: 'They are there. But nobody has looked at the legs.' },
    { id: 'permit', text: 'Permit', who: 'Gigi', col: 'doing', why: 'She needs a drawing. That is where you come in.' },
    { id: 'menu', text: 'First menu', who: 'Cook', col: 'check', why: 'Printed, and seen by everybody.' },
    { id: 'knives', text: 'Buy knives', who: 'Cook', col: 'todo', why: 'Tomorrow is not today.' },
    { id: 'ramp', text: 'Ramp', who: 'Luz', col: 'todo', why: 'Nobody has said a word about it. So it stays, and you ask.' },
  ],
  is: { lamps: 'done', stove: 'doing', chairs: 'check', permit: 'stuck', menu: 'done', knives: 'todo', ramp: 'todo' },
  after: 'Better. And look: one card in the column "Stuck". That is your job for the next hour. The drawing is with Aya, on the seventh floor.',
};

const lights: InboxJob = {
  kind: 'inbox',
  id: 'pm-lights',
  title: 'Green, yellow, red',
  who: 'monching',
  brief: 'One week to go. Everybody has sent me a line. Give each of them a colour. And remember: green does not mean "I hope". Green means "it runs, and I have seen it".',
  minutes: 6,
  learn: 'pm-status',
  rules: ['Green: on time, nothing in the way', 'Yellow: something is wrong, but there is a plan', 'Red: it will not work like this, somebody has to decide'],
  acts: ['Green', 'Yellow', 'Red'],
  mails: [
    { from: 'Lito', subject: 'Kitchen', body: 'Stove connected, gas test passed at 11. The paper is hanging on the door. Fridge comes tomorrow, as planned.', act: 'Green', why: 'Tested, with a paper, and the rest is on time.' },
    { from: 'Gigi', subject: 'Permit', body: 'They needed a drawing of the exit. Aya made it, I handed it in at 2. They promised the stamp for Monday morning.', act: 'Yellow', why: 'There is a plan and a date. But without the stamp nothing opens, so keep an eye on it.' },
    { from: 'The cook', subject: 'My assistant', body: 'She has found a job in Dubai. I cannot do sixty lunches alone. I do not know anybody else.', act: 'Red', why: 'No plan, and nobody who has one. This needs you today.' },
    { from: 'Boyet', subject: 'Chairs', body: 'All sixty checked. Two had a loose leg, they have already been exchanged.', act: 'Green', why: 'Problem found, problem gone.' },
    { from: 'Aya', subject: 'Signs', body: 'The printer broke down. If I print them on the fifth floor tomorrow, they are ready on Monday instead of Friday. That is still enough.', act: 'Yellow', why: 'Late, with a way out, and it still fits.' },
    { from: 'Cely', subject: 'Money', body: 'Bills for 31,000 have come that nobody has ordered with me. With them we are 12,000 above the plan. Somebody has to tell Sir Paeng.', act: 'Red', why: 'Above 10,000 he decides. And you should be the one who tells him, not the bill.' },
  ],
  after: 'Two red ones. Good! I mean, not good. But better on Thursday than next Friday at eleven.',
};

const earned: CountJob = {
  kind: 'count',
  id: 'pm-earned',
  title: 'How much is done, in pesos?',
  who: 'cely',
  brief: 'Everybody tells me "ninety percent". I do not know any ninety percent. I know pesos. How are we really doing, on the 18th of June?',
  minutes: 8,
  level: 2,
  learn: 'pm-watch',
  paper: { look: 'statement', head: 'Canteen, 18 June', rows: [['Whole plan (BAC)', '436,000'], ['Should be done by today (PV)', '340,000'], ['Really done (EV)', '323,000'], ['Spent (AC)', '335,000']] },
  asks: [
    { q: 'SPI: are we fast enough? EV divided by PV', is: 0.95, off: 0.006, hint: '323,000 / 340,000', why: '0.95. For every twenty days of plan we have made nineteen. We can live with that' },
    { q: 'CPI: what do we get for one peso? EV divided by AC', is: 0.964, off: 0.006, hint: '323,000 / 335,000', why: '0.96. Four centavos of every peso go somewhere else' },
    { q: 'How many percent of all the work are done?', is: 74.1, off: 0.6, unit: 'percent', hint: 'EV divided by the whole plan: 323,000 / 436,000.', why: '74 percent. Not ninety. I knew it' },
    { q: 'If it goes on like this: what will it cost in the end? The whole plan divided by CPI', is: 452198, off: 2200, unit: 'pesos', hint: '436,000 / 0.964', why: 'About 452,000. So 16,000 more than planned, and the reserve of 44,000 is big enough for that' },
  ],
  after: 'Seventy-four. Now THAT is a number. I will frame it and hang it next to the receipt of 1991.',
};

const rain: StoryJob = {
  kind: 'story',
  id: 'pm-rain',
  title: 'Rain on opening day',
  who: 'monching',
  brief: 'PAGASA sees something east of Samar. It does not have a name yet. It could be over us on Friday, or over Taiwan. Sixty guests, a mayor, and a roof. What do we do?',
  minutes: 9,
  level: 2,
  learn: 'pm-answer',
  start: 'a',
  nodes: {
    a: {
      clock: 'Thursday, 18 June',
      text: 'A low pressure area, 60 percent chance that it becomes a tropical depression. The opening is in eight days. Issa asks: "Do we cancel?"',
      options: [
        { say: 'No. We prepare a plan B, and set a time at which we decide', to: 'b', good: 1, why: 'Too early for a cancellation, just right for a plan.' },
        { say: 'Yes, better safe than sorry', to: 'b', good: 0.2, why: 'On Monday the sun shines, and you have cancelled a mayor.' },
        { say: 'Do nothing, it always goes to Taiwan', to: 'b', good: 0.1, why: 'Always, until the one time that it does not.' },
      ],
    },
    b: {
      clock: 'An hour later',
      text: 'Plan B: the opening takes place on the third floor, in the training room. What do you need for that?',
      options: [
        { say: 'Reserve the room, ask Tin, tell the caterer that there are two addresses in one house, and write down who moves the chairs', to: 'c', good: 1, why: 'A plan B is only one if everybody who carries something knows about it.' },
        { say: 'It is enough if I know about it', to: 'c', good: 0.2, why: 'And on Friday at nine you tell twelve people at once?' },
        { say: 'Buy sixty umbrellas', to: 'c', good: 0.3, why: 'Good for the way to the bus. Not for the soup.' },
      ],
    },
    c: {
      text: 'Until when do you have to decide? The caterer sets up on Friday at 6 AM. The mayor\'s office wants to know the place one day before.',
      options: [
        { say: 'Wednesday, 5 PM. If there is a signal number 1 for Metro Manila by then, we go down', to: 'd', good: 1, why: 'A time, a condition that everybody can look up, and one night left for carrying chairs.' },
        { say: 'Friday, 6 AM, then we know exactly', to: 'd', good: 0.2, why: 'Then you know it exactly. And the mayor stands on the roof.' },
        { say: 'When it begins to rain', to: 'd', good: 0, why: 'That is not a decision. That is getting wet.' },
      ],
    },
    d: {
      clock: 'Wednesday, 4:50 PM',
      text: 'It has a name now: Tilapia. PAGASA: no signal for Metro Manila, but heavy rain is possible on Friday. Ten minutes left. Sir Paeng says: "I do not mind a few drops!"',
      options: [
        { say: 'No signal, so we stay on the roof. With the tent, and the kitchen crew has the plan for a move within 30 minutes', to: 'e', good: 1, why: 'You keep to your own rule, and you still have a towel ready.' },
        { say: 'We go down anyway, I have a bad feeling', to: 'e', good: 0.4, why: 'Possible. But then why did you make a rule?' },
        { say: 'We wait until tomorrow', to: 'e', good: 0.1, why: 'The mayor\'s office closes in ten minutes.' },
      ],
    },
    e: {
      clock: 'Friday, 11:20 AM',
      text: 'Nanay Charing lifts the scissors. The first drops fall. Everybody looks at you.',
      options: [
        { say: 'Nod to Boyet. The sides of the tent come down, the music gets louder, and she cuts', good: 1, why: 'You had thought of it eight days ago. Now it only looks easy.' },
        { say: 'Shout: "Everybody inside!"', good: 0.3, why: 'Because of eleven drops? The tent is there.' },
        { say: 'Look at your shoes', good: 0, why: 'They are getting wet as well.' },
      ],
    },
  },
  after: 'Rain on a wedding brings luck, they say. On a canteen as well, I have decided that just now. And Tilapia went to Taiwan.',
};

const status: WriteJob = {
  kind: 'write',
  id: 'pm-status',
  title: 'Five lines for the elevator',
  who: 'monching',
  brief: 'The report to Sir Paeng. What we know: the date holds. Permit comes on Monday. We are 12,000 above the plan, the reserve covers it. The cook has no assistant: Luz knows somebody, 610 a day. He has to say yes to that today.',
  minutes: 6,
  learn: 'pm-status',
  medium: 'mail',
  to: 'Sir Paeng',
  subject: 'Canteen, 18 June: YELLOW',
  slots: [
    { ask: 'First line', options: [['The opening on Friday, 26 June, holds. Two things need attention.', 1, 'He can breathe. And read on'], ['This week was very exciting.', 0, 'For you. He is in the elevator'], ['There are some problems.', 0.2, 'How big? He has just pressed the emergency button']] },
    { ask: 'What is done?', options: [['Done: kitchen with gas test, 60 chairs, lamps, menu.', 1, 'Things, not hours'], ['We have worked hard on many fronts.', 0.1, 'On which ones?'], ['74.1 percent.', 0.4, 'A nice number. What can one see?']] },
    { ask: 'What is wrong?', options: [['Permit: handed in, stamp on Monday. Money: 12,000 above the plan, the reserve covers it and has 32,000 left.', 1, 'Both problems with a date or a number'], ['The city hall is slow, as usual.', 0.2, 'And now what?'], ['Nothing, everything under control.', 0, 'A watermelon. Green outside']] },
    { ask: 'What do you need from him?', options: [['From you, today: a yes for a kitchen assistant, 610 pesos a day for two weeks. Ma\'am Luz knows somebody.', 1, 'He can answer with three letters'], ['We should think about more staff.', 0.2, 'We, should, think. So nobody will do anything'], ['It would be nice to get some support.', 0.2, 'What kind? From whom? Flowers?']] },
    { ask: 'Last line', options: [['Next report on Monday at noon, with the stamp or with plan B.', 1, 'He knows when he will hear from you again. So he does not call'], ['Best regards', 0.4, 'Polite. And when does the next one come?'], ['Please confirm that you have read this mail.', 0.1, 'He is the sponsor, not a parcel']] },
  ],
  after: 'Answer from Sir Paeng, 40 seconds later: "Yes. Good. Who is Luz?" Two out of three.',
};

/* --------------------------------------------------- Friday, opening day */

const gate: CasesJob = {
  kind: 'cases',
  id: 'pm-gate',
  title: 'Go or no go',
  who: 'monching',
  brief: 'Seven in the morning. At eleven the ribbon. You have time for six checks before you say "go". Which ones? A mistake with the napkins will not hurt anybody.',
  minutes: 6,
  learn: 'pm-golive',
  rule: 'Before you open: people must be safe, it must be allowed, there must be something to eat, everybody has to know what to do, and you must know the way back.',
  need: { safe: 'Nobody gets hurt', legal: 'It is allowed', food: 'There is something to eat', people: 'Everybody knows their place', back: 'There is a way out if it goes wrong', guests: 'The guests find the way' },
  options: [
    ['Walk to both exits: are they free?', 'safe'],
    ['Is the permit with the stamp hanging on the wall?', 'legal'],
    ['Ask the cook: is everything here for sixty people?', 'food'],
    ['Five minutes with the whole crew: who does what?', 'people'],
    ['Is the training room on the third floor open, in case of a storm?', 'back'],
    ['Signs in the lobby, and is the elevator working?', 'guests'],
    ['Do the napkins match the tablecloth?', ''],
    ['Is the timeline up to date?', ''],
    ['Does the speech of Sir Paeng have commas in it?', ''],
    ['Test the karaoke cable in the wall', ''],
  ],
  max: 6,
  why: 'Safe, allowed, food, people, way back, way there. Everything else is decoration, and may be wrong.',
  noun: ['check', 'checks'],
  after: 'Six ticks. The elevator was NOT working, by the way. Marge kicked it. Go!',
};

const caterer: CallJob = {
  kind: 'call',
  id: 'pm-caterer',
  title: 'The cake is on EDSA',
  who: 'f:Tita Baby',
  channel: 'phone',
  brief: 'Tita Baby Catering is calling. It is 8:40. She never calls when everything is fine.',
  minutes: 7,
  learn: 'pm-bad',
  mood: 34,
  hello: 'Alex, darling, do not be angry. We are standing on EDSA. Nothing is moving. Nothing! I have the cake on my lap, and the lumpia are in the back.',
  openings: [
    ['Good morning, Tita. Thank you for calling right away. I am not angry. Let us see what we can do.', 1, 'She was afraid of you. Now she thinks along with you'],
    ['What?! The opening is at eleven!', 0.1, 'She knows that. She has a cake on her lap'],
    ['You promised me eight o\'clock.', 0.2, 'She did. And EDSA promised nothing'],
  ],
  asks: [
    { q: 'Where exactly are you?', a: 'Below the footbridge at Guadalupe. I can see the river. I can see it for forty minutes now.', need: true },
    { q: 'What do you have with you, and what is still in the kitchen?', a: 'Cake, lumpia, fruit. The rice and the kare-kare are with my son, he comes from the other side. He is nearly with you!', need: true, mood: 8 },
    { q: 'When will you be here if nothing changes?', a: 'Half past eleven, if Mama Mary helps.', need: true },
    { q: 'Why did you not leave earlier?', a: 'We left at SIX!', mood: -14, no: 'True, and it does not move a single car.' },
  ],
  say: [
    ['Nobody will go hungry, Tita. Your son is coming, and we will manage the rest.', 12, 'She stops counting cars'],
    ['This is a catastrophe.', -10, 'It is a cake in a traffic jam'],
    ['We will have to talk about the price.', -14, 'Perhaps. But not while she holds the cake'],
  ],
  fixes: [
    { do: 'Boyet goes to meet her by motorcycle taxi and brings the cake, and the ribbon is cut at 11, the food comes at 11:45', ok: true, says: 'Boyet! That good boy. Tell him, he has to drive as if his grandmother was sitting behind him.', why: 'The most important thing first, the program a bit different, and nobody notices.' },
    { do: 'Move the opening to the afternoon', says: 'And the mayor?', why: 'The mayor has a basketball court to open at one.' },
    { do: 'Cancel her and order pizza', says: 'Pizza. For Nanay Charing.', why: 'Sixty pizzas, in the same traffic jam.' },
    { do: 'Wait and hope', says: 'Yes, darling. Pray.', why: 'She is already doing that. You have a motorcycle.' },
  ],
  close: [
    ['Boyet will be at the footbridge in 20 minutes, blue helmet. I will call you at 9:15. Keep that cake level, Tita!', 1, 'Who, where, when. And a smile'],
    ['Good luck.', 0.2, 'With what?'],
    ['We will talk about this later.', 0.1, 'Now she is afraid again'],
  ],
  code: ['Delivery late', 'Cancellation', 'Complaint'],
  notes: [
    ['Tita Baby stuck at Guadalupe, Boyet picks up the cake', true],
    ['Rice and kare-kare on the way with her son. Food at 11:45', true],
    ['EDSA is a disgrace', false],
    ['She calls everybody darling', false],
  ],
  after: 'The cake has arrived. It leans to the left, like Sir Paeng after the third song. Everybody thinks that it is supposed to be like that.',
};

const accept: HuntJob = {
  kind: 'hunt',
  id: 'pm-accept',
  title: 'He wants to sign everything',
  who: 'issa',
  brief: 'Sir Paeng is so happy that he would sign a napkin. Before he does: go through the list once more with me. What is not really finished? Then we write it down as open, with a date.',
  minutes: 6,
  learn: 'pm-close',
  ask: 'Three points are not really done. Tap them.',
  lines: [
    '60 seats: counted, all legs are firm',
    'Kitchen: gas test of 18 June passed, paper on the door',
    'Permit: stamped, hangs next to the entrance',
    'Gutter: "will be fine", nobody has tested it with water',
    'Ramp: finished, tried out with a wheelchair by Ma\'am Luz',
    'Manual for the stove: the supplier wants to send it',
    'Fire extinguishers: 2 pieces, checked in June 2026',
    'Bill of the painter: he says he will bring it some time',
  ],
  wrong: [
    { at: 3, why: 'The gutter: "will be fine" is not a test. Ten minutes and a hose.' },
    { at: 5, why: 'The manual: whoever runs the kitchen from tomorrow on needs it. Until when, and from whom?' },
    { at: 7, why: 'The bill: as long as it is missing, the project costs a sum that nobody knows.' },
  ],
  after: 'Three open points, with names and dates, and below them his signature. With a little heart. I will scan it quickly.',
};

const closing: ChainJob = {
  kind: 'chain',
  id: 'pm-closing',
  title: 'The light goes off, the list is closed',
  who: 'monching',
  brief: 'The guests have left. There is still cake. Now comes the part that nobody films: the money, the lessons, and thank you. Sit down. Then we are finished.',
  minutes: 20,
  level: 3,
  learn: 'pm-close',
  parts: [
    {
      kind: 'count',
      id: 'pm-closing-1',
      title: 'What did it cost?',
      who: 'cely',
      brief: 'Now I want the real numbers. No "about".',
      minutes: 6,
      paper: { look: 'statement', head: 'Canteen on the roof, final', rows: [['Budget with reserve', '480,000'], ['Planned without reserve', '436,000'], ['Paid', '441,300'], ['Bill of the painter, came at 5 PM', '14,700'], ['Lunches sold on day one', '52 at 85 pesos']] },
      asks: [
        { q: 'What did the canteen cost altogether?', is: 456000, unit: 'pesos', hint: 'What has been paid, plus the bill of the painter.', why: '441,300 + 14,700 = 456,000' },
        { q: 'How much of the budget is left?', is: 24000, unit: 'pesos', hint: '480,000 minus that.', why: '24,000 go back to Sir Paeng. He will not believe it' },
        { q: 'And how much of the reserve did we need?', is: 20000, unit: 'pesos', hint: 'Compare with the plan without a reserve: 436,000.', why: '456,000 - 436,000 = 20,000 of 44,000. The tiles, the assistant, the tent' },
        { q: 'What came into the till on the first day?', is: 4420, unit: 'pesos', hint: '52 x 85', why: '4,420. And eight people have eaten twice' },
      ],
    },
    {
      kind: 'inbox',
      id: 'pm-closing-2',
      title: 'What have we learned?',
      who: 'issa',
      brief: 'Everybody has written notes. Which ones help the next project, which ones only sound nice, and which ones do we settle in person?',
      minutes: 5,
      rules: ['Keep: somebody can do something differently with it', 'Too vague: sounds good, helps nobody', 'In person: it is about one human being'],
      acts: ['Keep', 'Too vague', 'In person'],
      mails: [
        { from: 'Gigi', subject: 'City hall', body: 'Bring the drawing of the exits right away. It would have saved us four days.', act: 'Keep', why: 'The next one who builds something here will thank her.' },
        { from: 'Somebody', subject: 'Communication', body: 'We should communicate more.', act: 'Too vague', why: 'Who, with whom, about what?' },
        { from: 'Lito', subject: 'Plan', body: 'Never put cables and paint into the same room on the same day.', act: 'Keep', why: 'A rule with a hole in the wall as proof.' },
        { from: 'The painter', subject: 'Him', body: 'Lito never closes the paint.', act: 'In person', why: 'Two people, one bucket, one coffee. Not for the archive.' },
        { from: 'Issa', subject: 'Tiles', body: 'Open the boxes while the driver is still there.', act: 'Keep', why: 'Exactly. You would have seen it on the same day.' },
        { from: 'Boyet', subject: 'All in all', body: 'Great project, great team!', act: 'Too vague', why: 'Nice, and true. Write it on the card for the team.' },
      ],
    },
    {
      kind: 'write',
      id: 'pm-closing-3',
      title: 'To everybody who was there',
      who: 'monching',
      brief: 'The last mail. Short. And please, real names.',
      minutes: 5,
      medium: 'mail',
      to: 'The team, in copy: their bosses',
      subject: 'The canteen is open',
      slots: [
        { ask: 'The result', options: [['Since today, 60 people can eat on our roof. On the planned day, and 24,000 pesos below the budget.', 1, 'One sentence, and everybody stands up straight'], ['The project has been closed.', 0.3, 'True, and as warm as a tax form'], ['We did it!!!!!!', 0.4, 'What? The bosses in copy were not there']] },
        { ask: 'The thanks', options: [['Lito gave up a Saturday, Gigi stood in line at the city hall five times, Issa saw every broken tile. Without you there would be no soup up there.', 1, 'Three names, three things that really happened'], ['Thanks to everybody.', 0.3, 'Who is everybody?'], ['Special thanks to Sir Paeng.', 0.2, 'He was in the elevator most of the time']] },
        { ask: 'What comes next', options: [['From Monday on, Ma\'am Luz is in charge of the canteen. Questions about the food: to the cook. I am working on a new project from now on.', 1, 'Now nobody calls you about the salt'], ['I am still there for you, any time!', 0.2, 'They will take you at your word. In August'], ['The end.', 0.3, 'Dramatic. And who has the key?']] },
      ],
    },
  ],
  after: 'And cut. That was it. You know what I liked best? That nobody noticed how much work it was. Come, there is still cake. It leans a little.',
};

export const HAND = { ask, charter, wishes, raci, invite, wbs, three, line, budget, quotes, small, risks, tiles, two, minutes, standup, lights, earned, rain, status, gate, caterer, accept, closing };
