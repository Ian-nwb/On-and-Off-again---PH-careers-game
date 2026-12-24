import { type Course, many, match, note, order, pick, read, sort, spot, stack, table, talk, type } from '../../school/types';

/** For everybody who works for clients instead of a company. */
export const boss: Course = {
  id: 'boss',
  stage: 4,
  title: 'Your own boss',
  line: 'Finding clients, prices, contracts, invoices and the tax office',
  thing: 'boss',
  color: '#94613f',
  lessons: [
    {
      id: 'boss-find',
      title: 'The first client',
      goal: 'find the first person who pays you, and write a proposal that gets read',
      steps: [
        read('Where they are', ['Three ponds. Platforms, where clients post jobs and take a cut from you. People you know, and people they know. And businesses you like, to whom you write directly.', 'Most first jobs come from the second pond. So tell everybody what you do, in one sentence.']),
        type('Finish the sentence for a virtual assistant who loves order: "I help busy bakery owners to keep their ____ empty." One word: the place where mails pile up.', ['inbox', 'inboxes', 'mailbox', 'in-box'], 'Who you help, and with what. "I do everything" is remembered by nobody.', { prompt: 'Word:', hint: 'Five letters, it is full of unread mail' }),
        read('A profile is about them', ['"I am a hardworking individual seeking opportunities" is about you. "I answer your customer mails while you sleep" is about them.', 'Then show it: two or three samples of work. If you have no clients yet, make samples for an invented shop, and say so.']),
        pick('Which first line of a proposal makes a client read on?', ['You wrote that orders get lost between your mail and your calendar. Here is how I would fix that in the first week.', 'You read the post, you understood the problem, and you have a plan.'], [
          ['Dear Sir or Madam, I am very interested in your job post.', 'So are the other 48 people.'],
          ['I can do anything, just tell me what you need.', 'He already did, in the post.'],
          ['Check my profile and message me.', 'Now you are giving him homework.'],
        ]),
        read('Short, and one question', 'Clients read proposals on their phone, standing up.', {
          show: note('Proposal', { 'Their problem': 'Orders arrive by mail, phone and Instagram, and some get lost.', 'What I would do': 'One list for all orders, checked twice a day, with a reply within two hours.', Proof: 'I did that for a flower shop in school, 40 orders a week. Sample attached.', Price: '8 dollars an hour, 10 hours a week to start.', Question: 'Which channel brings most of your orders?' }),
        }),
        spot('One of these clients is trouble. Which one?', ['Looking for a VA, 10 hours a week, long term', 'We pay every Friday through the platform', 'Do a free test week first, then we will see', 'We need somebody for our inbox and calendar', 'Please tell us about a similar project'], 2, 'A small paid test is fine. A free week is a week of work. Some people live from free test weeks.'),
        read('Reviews are your resume', ['The first five clients pay you twice: once in money, once in stars. Deliver a bit earlier than promised, tell them what you did, and ask for a review when they are happy.', 'Ask right then. In a month they will have forgotten your name.']),
        many('What helps you to get the second job from the same client?', ['A short report at the end of the week', 'Telling them early when something will be late', 'An idea that saves them time'], ['Raising the price after three days', 'Being online 24 hours a day'], 'Keeping a client is ten times easier than finding one.'),
      ],
      ask: { q: 'Why should I hire you and not somebody cheaper?', hits: ['What it costs when things go wrong or late', 'One example of how you work: reports, answers within a time', 'A small paid test to see it for themselves'] },
    },
    {
      id: 'boss-price',
      title: 'What do you cost?',
      goal: 'calculate a price you can live on, and say it without blushing',
      steps: [
        read('You are not an employee', ['Nobody pays your sick days, your holidays, your 13th month, your internet or the other half of your SSS. All of that has to be in your price.', 'So the hourly rate of a freelancer has to be higher than the hourly pay of an employee. Clients know that. The good ones do.']),
        read('Backwards', 'Start with what you need, and divide by the hours that somebody really pays.', {
          show: table(['Step', 'Example'], ['What you need a month', '35,000 pesos'], ['Taxes, contributions, tools', '+ 10,000'], ['Together', '45,000'], ['Paid hours, not all hours', '100 a month'], ['Your rate', '450 an hour, about 8 dollars']),
        }),
        type('You need 48,000 pesos a month, and clients pay you for 120 hours. What is your hourly rate in pesos?', ['400', '400 pesos', '₱400'], '48,000 divided by 120. Everything below that comes out of your own pocket.', { prompt: 'Pesos:', hint: 'Divide the money by the hours' }),
        sort('Which price fits the work?', { 'By the hour': ['Answering mails, a different amount every week'], 'Fixed price': ['A website with five pages', 'Moving 300 contacts into a new system'], 'Monthly package': ['Inbox and calendar, 20 hours every month'] }, 'Fixed prices are great when you know exactly what is in the box. If you do not, take the hour.'),
        read('Say it and stop talking', ['"It is 8 dollars an hour." And then silence. Do not explain, do not say sorry, do not offer a discount that nobody asked for.', 'If they swallow, wait. The first one to fill the silence usually pays for it.']),
        pick('"That is a bit high for us." What do you say?', ['We could start with fewer hours, just the inbox. What would help you most?', 'You keep your price and change the amount of work. That is fair to both.'], [
          ['Okay, then half of it.', 'So before, you asked for double the price?'],
          ['Then find somebody else.', 'They might.'],
          ['But I have to pay rent!', 'True. It is still not their reason to buy.'],
        ]),
        read('Raising it', ['Once a year, or when the work grows. Tell them early: "From 1 July my rate is 9 dollars. Until then everything stays as it is."', 'Good clients nod. They were already wondering when you would ask.']),
        many('What has to be in your price?', ['Sick days and holidays', 'Internet, laptop, software', 'Time for mails and meetings'], ['The shoes of your cousin', 'A punishment for difficult clients'], 'If you forget the first three, you work for less than minimum wage without noticing.'),
      ],
    },
    {
      id: 'boss-deal',
      title: 'Put it in writing',
      goal: 'agree on the work so clearly that nobody has to argue later',
      steps: [
        read('Friends and paper', ['A contract is not a sign of distrust. It is a list of things that you will not have to argue about.', 'One page is enough. Even a mail that says "here is what we agreed on" and an answer that says "yes" is much better than a nice phone call.']),
        read('Six points', 'If these six are clear, almost nothing can go wrong.', {
          show: stack(['What', 'Five pages, the client sends the texts'], ['What not', 'No photos, no translation'], ['When', 'First draft on 12 March, online on 2 April'], ['How much', '900 dollars'], ['When to pay', 'Half before the start, half before it goes online'], ['Changes', 'Two rounds are included, then by the hour']),
        }),
        pick('Why is "what not" in the list?', ['Because most fights are about things that nobody mentioned', '"I thought the photos were included" is the start of a long evening.'], [
          ['To sound strict', 'It sounds professional, and that is something else.'],
          ['Because the law wants it', 'It does not.'],
          ['To fill the page', 'The page would be happy without it. You would not.'],
        ]),
        read('It grows like mold', ['"Could you also just quickly ..." Every time only ten minutes. After a month you work double for the same money. That is called scope creep.', 'You do not have to say no. Say: "Gladly. That is about two hours extra. Shall I start?"']),
        talk('Just quickly', 'm:Greg', 'Greg pays you for his inbox and calendar, 10 hours a week. It is Thursday evening.', [
          { they: 'Hey! Could you just quickly redo my whole price list as well? Should not take long.', you: [['Gladly. That is outside of our 10 hours, about 3 hours extra. Shall I start tomorrow?', 24, 'Friendly, clear, with a number.'], ['Sure, no problem!', -14, 'It is no problem for him. That is right.'], ['That is not my job.', -18, 'It is not. But he only wanted to ask.']] },
          { they: 'Three hours? Can we not just take it from this week?', you: [['We can. Then your inbox waits until Monday. Which one is more important?', 24, 'His time, his choice. You did not work for free.'], ['Okay, I will do it at night.', -12, 'And next week there will be another night.'], ['No.', -14, 'It is an answer, but not a solution.']] },
          { they: 'Fair enough. Do it as extra hours. I need it by Tuesday.', you: [['Done by Monday evening your time. I will write it into the invoice as 3 extra hours.', 22, 'A date, and no surprise on the bill.'], ['I will try.', -8, 'Is that a yes?'], ['Next time ask earlier.', -14, 'He was nice until now.']] },
        ], 'Greg is not a bad client. Nobody had ever told him where the fence was.'),
        read('Half before you start', ['For a project, take a part before you begin. Clients who want to pay do not mind. Clients who mind were never going to pay.', 'And the last part comes before you hand over the keys: before the site goes online, before the files move to their account.']),
        order('A project, from hello to goodbye', ['Talk about what they need', 'Send the offer with the six points', 'Get a written yes and the first payment', 'Work, and show something early', 'Get the last payment', 'Hand over everything, and ask for a review'], 'If you work before the written yes, you are volunteering.'),
        spot('Which sentence in this offer will cause a fight?', ['Five pages: home, menu, about, contact, blog', 'First draft on 12 March', 'Changes until the client is happy', '900 dollars, half before the start', 'The client sends all texts by 5 March'], 2, 'Some clients are never happy. Two rounds are included, after that by the hour.'),
        many('Reasons to stop working for a client', ['Two invoices are unpaid', 'They shout at you', 'They want you to lie to their customers'], ['They ask questions', 'They live in another time zone'], 'You are allowed to fire clients. It is one of the few luxuries of this life.'),
      ],
    },
    {
      id: 'boss-invoice',
      title: 'Getting paid',
      goal: 'write an invoice that gets paid on time, and choose how the money travels',
      steps: [
        read('An invoice is a polite alarm clock', ['It says who, for what, how much, until when, and where to send it. If one of these is missing, it lies in a drawer and waits.', 'Send it on the same day each month. Clients get used to it, like to rent.']),
        read('What is on it', 'Keep a template, and change four lines.', {
          show: note('Invoice 2026-014', { From: 'Alex Reyes, Antipolo', To: 'Hollowell Roofing, Chicago', Work: 'Inbox and calendar, March 2026, 40 hours at 8 dollars', Total: '320 dollars', 'Pay by': '14 April 2026', How: 'Account details below' }),
        }),
        type('You worked 36 hours at 9 dollars. What is the total on the invoice, in dollars?', ['324', '$324', '324 dollars', '324.00'], '36 times 9. Check it twice. An invoice with a wrong total comes back, and starts again from zero.', { prompt: 'Total:', hint: '36 times 9' }),
        read('How money crosses an ocean', ['Three things eat a part of it: a fee for sending, a fee for receiving, and a bad exchange rate. The last one is the biggest and the best hidden.', 'So do not ask "what is the fee?". Ask: "If they send 320 dollars, how many pesos land in my account?"']),
        pick('Service A has no fee and pays 54 pesos for a dollar. Service B takes 4 dollars and pays 57. Which one is better for 320 dollars?', ['Service B', 'A: 320 times 54 is 17,280. B: 316 times 57 is 18,012. "No fee" cost you 732 pesos.'], [
          ['Service A, because it is free', 'It hid its fee in the exchange rate.'],
          ['They are the same', '732 pesos are a nice dinner.'],
          ['Whichever has the better logo', 'That is how they earn their money.'],
        ]),
        read('When nobody pays', 'Friendly, then clear, then stop. Most late payers forgot. A few hope that you will.', {
          show: stack(['Day 1 late', 'Hi Greg, a quick reminder: invoice 14 was due yesterday.'], ['Day 7', 'Is there a problem with invoice 14? I will need it by Friday.'], ['Day 14', 'I am pausing the work until invoice 14 is paid.']),
        }),
        order('A client does not pay. What comes first?', ['Check that the invoice really went out, to the right person', 'Send a friendly reminder', 'Call or write and ask if something is wrong', 'Pause the work, and say so'], 'The first point has saved many people from an embarrassing phone call.'),
        many('What do you keep, every month?', ['A copy of every invoice you sent', 'Receipts for what you bought for work', 'A list of who paid and when'], ['Screenshots of nice compliments only', 'Every coffee receipt of your brother'], 'Once a year somebody will ask. It is the tax office, and they do not like stories.'),
      ],
    },
    {
      id: 'boss-tax',
      title: 'The tax office and you',
      goal: 'know what a freelancer has to register, pay and keep',
      steps: [
        read('Yes, you too', ['Work for a client in Chicago from your room in Antipolo is income in the Philippines. You are self-employed, and the BIR wants to know you.', 'It sounds scary and is mostly paper. Do it early: it is cheaper than doing it late.']),
        order('Register as a freelancer, step by step', ['Get your papers together: ID, address, perhaps a contract with a client', 'Register with the BIR as self-employed, with your TIN', 'Get your invoices approved, on paper or from a registered system', 'Keep a simple book: what came in, what went out', 'File your returns, every quarter and once a year'], 'Many of these steps work online now. The annual registration fee of 500 pesos is gone since 2024.'),
        read('Two ways to pay income tax', 'If you earn up to 3 million pesos a year from your work, you can choose once a year.', {
          show: table(['The way', 'How it works'], ['8%', '8% of everything above 250,000 pesos a year. No percentage tax, no list of expenses'], ['Graduated', '0% to 35% on what is left after expenses, plus 3% percentage tax on sales']),
        }),
        type('You earned 450,000 pesos this year, only from clients, and chose the 8% way. How much income tax is that? The first 250,000 are free.', ['16000', '16,000', '16,000 pesos', '₱16,000', '16000.00', '16,000.00'], '450,000 minus 250,000 is 200,000. 8% of that is 16,000. On paper it takes five minutes a year.', { prompt: 'Pesos:', hint: '8% of the part above 250,000' }),
        pick('For whom is the 8% way usually the better one?', ['For somebody who works at home and has few costs', 'You only need a laptop and internet, so there is little to take off anyway.'], [
          ['For a shop that buys goods for 80% of its sales', 'It would pay 8% on money that it already gave away.'],
          ['For somebody who sells 5 million a year', 'Above 3 million it is not allowed. Then VAT comes in.'],
          ['For everybody', 'If your costs are high, calculate both.'],
        ]),
        read('Nobody pays the other half', ['As an employee, the company pays a big part of SSS and half of PhilHealth. As a freelancer you pay all of it yourself: 15% and 5% of the income that you declare, plus Pag-IBIG.', 'Do not skip it. It is your sick pay, your maternity benefit and your pension. The nice thing about it is that you will need it. The bad thing as well.']),
        read('A jar for the tax', ['Every time a client pays, put 10 to 15 percent into another account and do not look at it. Four times a year, you will be the calmest person in the queue.']),
        match('What is it for?', { TIN: 'Your tax number, one for your whole life', Invoice: 'The paper your client gets, and the BIR may ask for', 'Quarterly return': 'What you earned in the last three months', 'BIR Form 2307': 'A client here already paid a part of your tax for you' }, 'Form 2307 is worth money: you take it off your own tax. Ask Philippine clients for it.'),
        many('What is true for freelancers?', ['Foreign clients do not make you tax free', 'Up to 3 million a year, you can choose the 8% way', 'You pay SSS and PhilHealth yourself'], ['Money in dollars does not count', 'Registration can wait until you are rich'], 'Rules change. Once a year, spend an hour on the website of the BIR, or a coffee on a bookkeeper.'),
      ],
    },
  ],
};
