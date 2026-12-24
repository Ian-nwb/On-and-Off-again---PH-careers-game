import { type Course, many, match, note, order, pick, read, sort, spot, stack, table, talk, type, words } from '../../school/types';

/** Shared by all careers upstairs: from the job ad to the first payslip, the Philippine way. */
export const job: Course = {
  id: 'job',
  stage: 4,
  title: 'Getting hired',
  line: 'Ads, scams, resume, interview, papers and your first payslip',
  thing: 'desk',
  color: '#e8710a',
  lessons: [
    {
      id: 'ph-ad',
      title: 'How to read a job ad',
      goal: 'tell a wish list from a requirement, and an honest ad from a strange one',
      steps: [
        read('An ad is a wish list', ['Somebody in HR sat down and wrote the dream candidate. That person does not exist, and they know it.', 'If you can do more than half of what they list, and learn the rest, apply. The worst answer is the one you already have: none.']),
        words('Words you will meet', {
          BPO: 'Business process outsourcing. A company that does a part of the work of other companies, often from abroad.',
          'Graveyard shift': 'Night work, usually from about 10 in the evening until morning, because the customers are awake then.',
          Hybrid: 'Some days in the office, some days at home. Ask how many, and who decides.',
          'Entry level': 'No experience needed, at least on paper. Training is part of the deal.',
          'Fresh graduates are welcome': 'They mean it. So do not write "I have no experience" in the first line.',
        }),
        read('Must, should, nice', 'Read every line and ask: would they send me home without it? "Must" and "required" are real. "Preferred", "a plus" and "ideally" are not. Years of experience are somewhere in the middle, and school projects and practice count for a part of them.', {
          show: table(['The ad says', 'It means'], ['Must be able to work night shifts', 'Real. They will ask'], ['At least 1 year of experience preferred', 'Nice to have. Apply'], ['Can start immediately', 'They have an empty chair. Good for you'], ['Knowledge of Excel is a plus', 'If you have it, put it on top of your resume']),
        }),
        sort('Sort these lines from a real ad', { 'You need it': ['Must be willing to work on site in Pasig', 'Required: good spoken English'], 'It helps': ['Experience in a call center is a plus', 'College level preferred'] }, 'Must and required are walls. Plus and preferred are doors that are only half closed.'),
        pick('An ad asks for two years of experience. You have none, but you did a school project and practised a lot. What now?', ['Apply, and show what you did instead', 'The project and the practice go into the resume, with what came out of it. Let them say no, do not do it for them.'], [
          ['Write that you have two years of experience', 'They will ask one question about it, and the interview is over. So is your name at that company.'],
          ['Wait for two years', 'Everybody who has two years started with none.'],
          ['Write them that the ad is unfair', 'It may be. It still does not get you the chair.'],
        ]),
        read('What a good ad tells you', ['Name of the company, where you work, what you do, when, and how to apply. Many also say what they pay.', 'If one of these is missing, look the company up before you send anything about yourself. A name that nobody has ever heard of is a reason to search, not a reason to panic.']),
        many('What should you find out before you apply?', ['If the company exists, and what it does', 'Where and when you would work', 'What the first months look like: training, probation'], ['If your boss has a dog', 'How many people applied before you'], 'Ten minutes of reading saves you from three hours in traffic to the wrong place.'),
        spot('One line in this ad does not belong into an honest one. Which?', ['Office assistant, Quezon City', 'Monday to Friday, 8 to 5', 'You answer the phone, file papers and help the accountant', 'Bring 1,500 pesos for your uniform and ID to the interview', 'Send your resume to jobs@tabotimba.example'], 3, 'A company pays you, not the other way round. Money before the first day of work is the clearest warning sign there is.'),
      ],
    },
    {
      id: 'ph-scam',
      title: 'Jobs that do not exist',
      goal: 'spot a job scam before it costs you money or your identity',
      steps: [
        read('Hope is a good hook', ['People who look for work are in a hurry, and scammers know it. A fake job costs nothing to post, and it brings in money, IDs and sometimes people.', 'You do not need to be stupid to fall for one. You only need to be tired.']),
        read('The four signs', 'One of them is enough to stop and check. Two are enough to leave.', {
          show: stack(['Money', 'You pay first: training, uniform, medical, "processing", a starter kit'], ['Hurry', 'Today only, the slot is almost gone, answer within the hour'], ['Too good', 'Double the usual pay, no experience, no interview'], ['Hidden', 'Only on a chat app, no office, no company address, no real names']),
        }),
        read('The task job', ['A stranger writes: like some videos, rate some hotels, 50 pesos for each. The first payments are real. Then there is a "premium task" for which you have to put in your own money.', 'You will see your balance grow on a website that they made. You will never see the money.']),
        pick('Somebody pays you 300 pesos for liking ten videos, and now asks for 2,000 pesos to unlock better tasks. What is going on?', ['The 300 were bait, and the 2,000 are what they are after', 'It is the oldest trick there is: pay a little, ask for a lot. Real employers never ask workers to put money in.'], [
          ['A normal upgrade', 'No job has a price list for being allowed to work.'],
          ['They want to test if you are serious', 'They do. Serious enough to pay.'],
          ['A bank fee', 'Banks do not send you task links.'],
        ]),
        read('They also collect papers', ['A photo of your ID, a selfie holding it, your bank details, and a one-time code from your phone. With those, somebody can open a wallet or a loan in your name.', 'An employer needs your ID and your numbers, but after you are hired, on paper or in their own system. Nobody ever needs a code that was sent to you.']),
        sort('Before you are hired, or never?', { 'Fine to share now': ['Your resume', 'When you could start'], 'Only after you are hired': ['Your SSS and TIN numbers', 'Your bank account for the salary'], Never: ['A one-time code from your phone', 'The password of your email'] }, 'Your numbers have a time and a place. Your codes and passwords have neither.'),
        read('Abroad', ['If the job is in another country, the agency needs a license from the Department of Migrant Workers. You can look it up on their website, by name.', '"You travel as a tourist first, and the working visa comes later" is not a shortcut. It is how people end up locked in a building, forced to scam others.']),
        pick('A recruiter offers customer service work in another country. You should fly as a tourist, with a story for the immigration officer. What do you do?', ['Say no, and report it', 'Legal work abroad has a contract, a visa and a licensed agency before you fly. A prepared lie at the airport is a trafficking sign.'], [
          ['Go, because the pay is good', 'The pay is part of the trap.'],
          ['Ask for a better story', 'The story is not the problem. The missing papers are.'],
          ['Send a friend first', 'Then it happens to your friend.'],
        ]),
        many('How do you check a company you do not know?', ['Search its name together with the word "scam"', 'Look for a website and an address that fit together', 'Call the number on their official site, not the one in the chat'], ['Trust the logo in the message', 'Ask the recruiter if it is real'], 'A logo is a picture. Anybody can paste it.'),
      ],
    },
    {
      id: 'ph-resume',
      title: 'A resume without experience',
      goal: 'write one honest page that gets you invited',
      steps: [
        read('Ten seconds', ['The first person who sees your resume gives it about ten seconds. They look for three things: can this person do the job, can they start, how do I reach them.', 'So the best things go on top, on one page, in a file that opens everywhere: PDF.']),
        read('What goes on the page', 'In this order if you are new. If you already have work experience, put it above the school.', {
          show: stack(['Name and contact', 'Mobile, a serious email address, city. That is enough'], ['Two lines about you', 'What you can do, and for which job'], ['Skills', 'The ones from the ad that you really have, with examples'], ['Projects and practice', 'School, volunteering, family business, simulations'], ['School', 'The last one first, with the year']),
        }),
        read('What stays out', ['Religion, height, weight, names of your parents, civil status, a full home address, your SSS number. Nobody needs them to decide if you can do the job, and you do not know who reads the file.', 'A photo is common here, but you may leave it out. If you add one: light, plain background, no filter with ears.']),
        sort('Into the resume, or not?', { 'Goes in': ['Handled the cash box of the family store', 'Types 45 words a minute', 'Finished 40 lessons and 60 simulated cases in bookkeeping'], 'Stays out': ['Blood type', 'Name and work of your father', 'Watches a lot of series'] }, 'Everything on the page should help somebody to say yes.'),
        read('Say what came out of it', ['"Responsible for the store" says nothing. "Opened the store every morning and counted the cash, about 8,000 pesos a day" says that you are on time and can be trusted with money.', 'A verb, what you did, a number. Even small numbers are better than none.']),
        pick('Which line is the strongest?', ['Answered about 30 customer messages a day for my aunt\'s online shop', 'A verb, a number, a place. The reader sees you doing it.'], [
          ['Hardworking, flexible and a team player', 'Everybody writes that. It proves nothing.'],
          ['Was involved in customer things', 'What things? Involved how?'],
          ['Good at messages', 'Says who?'],
        ]),
        read('Honest about practice', ['What you did in a simulation or a school project is real practice, but it is not a job. Write the word: "simulated", "school project", "practice".', 'An honest line leads to a nice question. A dishonest line leads to a short interview.']),
        spot('Which line would you take out before you send it?', ['Maria Santos, Cavite, 0917 000 0000', 'Email: maria.santos@mail.example', 'Data encoder with 98.5% accuracy in 40 practice forms', 'SSS number: 34 1234567 8, TIN: 123 456 789', 'Senior High School, ABM, 2025'], 3, 'These numbers belong to you and to payroll. In a file that travels through ten inboxes they are a gift for thieves.'),
        type('Your email address is on top of the page. "cutiepie_02" makes a bad first impression. Type an address for Alex Reyes at mail.example that would work.', ['alex.reyes@mail.example', 'alexreyes@mail.example', 'alex_reyes@mail.example', 'areyes@mail.example', 'reyes.alex@mail.example'], 'First name, last name, done. It takes three minutes to make one, and you will use it for years.', { prompt: 'Email:', hint: 'First name, a dot, last name, then @mail.example' }),
      ],
      ask: { q: 'Your resume says "simulated". What does that mean?', hits: ['You say it openly: practice, not a paid job', 'What you did in it, with one concrete case', 'What you learned and would do the same way on the job'] },
    },
    {
      id: 'ph-apply',
      title: 'Sending it out',
      goal: 'apply in a way that people answer, and keep track of it',
      steps: [
        read('The mail around the resume', ['A resume without a word is like a stranger who puts a paper on your table and leaves. Four sentences are enough: which job, why you, what you can do, when you can start.', 'Write it into the mail itself, not into another file.'], {
          show: note('Application', { Subject: 'Application: Junior Bookkeeper, Alex Reyes', Greeting: 'Dear Ms. Cruz,', 'Which job': 'I am applying for the position of junior bookkeeper that you posted on 3 March.', 'Why you': 'I keep the books of a small family store and finished a course in bookkeeping with 60 practice cases.', End: 'I can start right away and would be glad to come in for an interview. My resume is attached.' }),
        }),
        pick('Which subject line gets opened?', ['Application: Data Encoder, Alex Reyes', 'Job and name. It can be found again with one search, even after three weeks.'], [
          ['Resume', 'There are 80 mails with that subject in the inbox.'],
          ['Hello po', 'Friendly, and nobody knows what it is about.'],
          ['PLEASE READ!!!', 'That is what spam looks like.'],
        ]),
        read('Before you press send', ['Is the attachment really attached? Is the file named like a person would name it: Reyes_Alex_Resume.pdf? Is the name of the company right? That one is wrong more often than you would believe.']),
        order('Put it in the right order', ['Read the ad and look up the company', 'Change the two lines on top of your resume to fit the job', 'Write four sentences and attach the PDF', 'Read it once more, out loud', 'Send it and write it into your list'], 'The list at the end is what most people skip. Then somebody calls, and they have no idea which job it is.'),
        read('Keep a list', 'Ten applications are too many for your head. A simple table is enough.', {
          show: table(['Company', 'Job', 'Sent', 'Answer'], ['Tabo & Timba', 'Office assistant', '3 March', 'Interview on the 11th'], ['Suki Stores', 'Data encoder', '4 March', 'Wrote again on the 12th'], ['Resibo & Daughters', 'Junior bookkeeper', '6 March', 'Waiting']),
        }),
        read('When nobody answers', ['Silence is normal, and it is rarely about you. After a week, write once: two friendly sentences, same subject, the date you applied.', 'Then move on. Five to ten good applications a week beat a hundred copies.']),
        pick('You applied nine days ago and heard nothing. What helps?', ['One short, friendly mail that asks if they need anything else from you', 'It puts you back on top of the inbox and shows that you follow things up. That is a job skill.'], [
          ['Call three times a day', 'They will remember you. Not in the way you want.'],
          ['Complain on their page', 'That is the last thing they will read from you.'],
          ['Send the same application again from another address', 'It looks like spam, or like you hide something.'],
        ]),
        read('The unknown number', ['From now on, strange numbers may be HR. Answer with your name, find a quiet corner, and have your list at hand.', 'If the jeepney is too loud, say so: "I am on the road. May I call you back in twenty minutes?" That is completely fine.']),
        many('HR calls while you are on the bus. What is a good reaction?', ['Say your name and thank them for calling', 'Ask if you may call back in twenty minutes', 'Write down the name and the number'], ['Shout your whole life story over the engine', 'Hang up and hope that they try again'], 'They do not test you with the bus. They only want to know how you handle it.'),
      ],
    },
    {
      id: 'ph-interview',
      title: 'The interview',
      goal: 'answer the usual questions calmly and ask good ones yourself',
      steps: [
        read('They want you to be good', ['The person across the table has an empty chair and too much work. They hope that you are the one. It is a talk between two people who both have to decide.', 'So prepare like you would for a visit: know where it is, be ten minutes early, know who they are.']),
        read('"Tell me about yourself"', 'It comes first, nearly always, and it is not a question about your childhood. One minute, three parts.', {
          show: stack(['Now', 'I finished senior high last year and help in our family store'], ['How I got here', 'I like it when numbers are right, so I started to learn bookkeeping'], ['Why this job', 'Your ad says small clients, many receipts. That is what I have practised']),
        }),
        pick('"Tell me about yourself." What is the best start?', ['I just finished a course in web development and built three small sites, one of them for a bakery.', 'It starts with today and with something that fits the job.'], [
          ['I was born in Iloilo, the third of five children.', 'Sweet, but it does not help them decide.'],
          ['It is all in my resume.', 'They know. They want to hear you talk.'],
          ['I am a perfectionist.', 'They have heard that four times today.'],
        ]),
        read('Stories beat promises', ['"I stay calm under pressure" is a promise. A story is proof. Use four steps: situation, task, action, result.', 'You have stories, even without a job: a full store on a Sunday, a group project that fell apart, a bill that did not add up. Write down four of them. You will need every one.']),
        order('Four steps of one good story. In which order?', ['On Saturdays, twenty people stood in front of our store', 'I had to serve them and answer online orders at the same time', 'I put the online orders in a list and did them every half hour', 'Nobody waited longer than ten minutes, and we lost no order'], 'Situation, task, action, result. The result is the part that people forget.'),
        read('The question about money', ['Look up before what this job pays in your area, and name a range: "Between 18,000 and 21,000, depending on the shifts and the benefits."', 'You may ask back: "What did you plan for this position?" That is not rude. It is normal.']),
        pick('"What salary do you expect?" You looked it up: people start with 17,000 to 20,000 here. What do you say?', ['I looked around, and 18,000 to 20,000 seems usual for this job. What did you have in mind?', 'A range, a reason, and the ball is back in their court.'], [
          ['Whatever you think is fair', 'Then it will be the smallest number that is fair.'],
          ['50,000', 'Fine if you can explain it. Can you?'],
          ['Money is not important to me', 'Nobody believes that, and it helps nobody.'],
        ]),
        talk('The last five minutes', 'f:Ms. Cruz', 'Ms. Cruz from HR closes her folder. It went well so far. Now it is about how you leave.', [
          { they: 'So, do you have any questions for us?', you: [['Yes. What would a normal day look like for me in the first month?', 25, 'You picture yourself in the job. So does she now.'], ['No, everything is clear.', -12, 'Polite, and a missed chance. Always have two questions ready.'], ['How many days of leave do I get?', -6, 'You may ask that. But not first.']] },
          { they: 'You would sit next to Pia and enter receipts. After two weeks, your own client. Anything else?', you: [['How do you decide after the trial months if somebody stays?', 25, 'Now you know what they look at, and she knows that you plan to stay.'], ['Is Pia nice?', -5, 'A fair question, in your head.'], ['Can I work from home from the first day?', -10, 'Maybe later. They want to get to know you first.']] },
          { they: 'Good. We will let you know next week.', you: [['Thank you for your time. If you need anything else from me, you have my number.', 20, 'Warm, short, done.'], ['When exactly? I have other offers.', -12, 'Pressure only works if it is true, and even then it leaves a taste.'], ['Do I have the job?', -8, 'She just said when you will know.']] },
        ], 'Send a thank you mail the same evening. Two sentences. Almost nobody does it.'),
        many('Which questions can you ask in an interview?', ['What does the training look like?', 'What do new people find hard in this job?', 'Who will I work with?'], ['What does your company do?', 'Did I get it?'], 'Asking what the company does tells them that you did not look.'),
      ],
      ask: { q: 'Tell me about yourself.', hits: ['One minute: now, how you got here, why this job', 'Something you built, learned or did, with a number', 'It ends with this company, not with your hobbies'] },
    },
    {
      id: 'ph-papers',
      title: 'The papers',
      goal: 'collect every document for your first day, most of them for free',
      steps: [
        read('Hired. Now the paper chase', ['HR will send you a list called pre-employment requirements. It looks long, but every paper has a reason, and most of them you need only once in your life.']),
        read('Your four numbers', 'They stay with you forever, whatever job you have. Never make a second one.', {
          show: stack(['SSS', 'Social security: sickness, maternity, unemployment, pension, loans'], ['PhilHealth', 'Health insurance: it pays a part of the hospital bill'], ['Pag-IBIG', 'Savings and home loans'], ['TIN', 'Your tax number. One person, one TIN']),
        }),
        match('Which number is for what?', { SSS: 'You are sick for two weeks and get a part of your pay', PhilHealth: 'The hospital takes something off the bill', 'Pag-IBIG': 'You want to borrow money for a small house', TIN: 'The tax office knows that it is you' }, 'All four start working for you with the first contribution, and the employer pays a part of three of them.'),
        read('The rest of the list', ['Usually: birth certificate from the PSA, NBI or police clearance, school records or diploma, valid ID, photos, a medical exam. If you had a job before: a certificate of employment and BIR Form 2316 from there.', 'Start with the NBI clearance. If somebody with the same name has a case, it takes some days longer. That is called a "hit", and it is not about you.']),
        read('First job? Then it is free', ['The First Time Jobseekers Assistance Act, Republic Act 11261, gives you many of these papers without a fee: clearances, birth certificate, medical certificate from a public hospital, and more.', 'You need one paper for it: a certificate from your barangay that says this is your first job. It works once, for one year.']),
        pick('What do you get first, if this is your first job?', ['The barangay certificate for first time jobseekers', 'Show it at the other offices, and they do not charge you. If you get it last, you have paid for everything.'], [
          ['A new laptop', 'Nice. But it is not on the list.'],
          ['A second TIN, to be safe', 'Having two TINs is against the law.'],
          ['The credit card', 'That offer will come by itself.'],
        ]),
        type('In which Republic Act do the free papers for first time jobseekers stand? Type the number.', ['11261', 'RA 11261', 'Republic Act 11261', 'R.A. 11261'], 'RA 11261. Write it down. Not every counter knows it by heart, and then it helps to know the number.', { prompt: 'RA', hint: 'It begins with 11, and five digits altogether' }),
        order('Which order saves you the most time?', ['Barangay certificate for first time jobseekers', 'Numbers online: SSS, PhilHealth, Pag-IBIG', 'NBI clearance, because it can take longest', 'Medical exam, where the company sends you', 'Everything in one folder, with a copy of each'], 'HR loves people with a folder.'),
        spot('One of these is not something HR may ask you for. Which one?', ['PSA birth certificate', 'NBI clearance', 'Two valid IDs', 'The PIN of your ATM card', 'Your TIN'], 3, 'For the salary they need the account number. The PIN is yours alone, at every bank, always.'),
      ],
    },
    {
      id: 'ph-contract',
      title: 'Contract and payslip',
      goal: 'understand what you sign, and check if your pay is right',
      steps: [
        read('Read it before you sign it', ['You may take it home for a night. Whoever does not allow that has a reason, and it is not a good one.', 'Look for five things: position, pay, place, working hours, and how long the probation lasts.']),
        words('Words in every contract', {
          Probation: 'The trial time. At most six months, and they have to tell you at the start what they expect.',
          'Regular employee': 'What you are after the probation. From then on they need a real reason and a fair process to let you go.',
          'Night shift differential': 'At least 10% on top for every hour between 10 PM and 6 AM.',
          Overtime: 'More than eight hours a day. At least 25% on top on a normal day.',
          '13th month pay': 'One twelfth of the basic pay you earned in the year, no later than 24 December.',
        }),
        pick('You started on 1 March, and it is 1 October. They still call you "probationary". What is true?', ['The six months are over, so you are a regular employee', 'Probation ends after six months. If they let you go on working, you are regular, even if nobody writes it down.'], [
          ['It lasts until they say so', 'It cannot. The law has a limit.'],
          ['You have to apply again', 'No. You already work there.'],
          ['It is always one year', 'Six months, with very few exceptions.'],
        ]),
        read('The payslip', 'You earn 20,000 a month. This is what comes off in 2026, and why.', {
          show: table(['Line', 'Pesos'], ['Basic pay', '20,000.00'], ['SSS, 5%', '- 1,000.00'], ['PhilHealth, half of 5%', '- 500.00'], ['Pag-IBIG', '- 200.00'], ['Withholding tax', '0.00'], ['Take-home pay', '18,300.00']),
          tip: 'The employer pays another 2,730 for you to the same three offices. It never appears in your pocket, but it is yours when you are sick or old.',
        }),
        type('Basic pay is 20,000. SSS 1,000, PhilHealth 500, Pag-IBIG 200, no tax. How much lands in your account?', ['18300', '18,300', '18,300.00', '18300.00', '₱18,300'], '20,000 minus 1,700 is 18,300. Do this once with your own first payslip.', { prompt: 'Pesos:', hint: 'Add up what comes off: 1,000 and 500 and 200' }),
        read('Why no tax?', ['The first 250,000 pesos of taxable income in a year are free. That is about 20,833 a month. Whoever earns the minimum wage pays no income tax at all, not even on overtime and night pay.', 'If you earn more, only the part above is taxed, starting with 15%.']),
        read('Two hundred percent', ['Regular holidays, like 1 January or 25 December: you get paid even if you stay at home. If you work, you get double.', 'Special days, like 1 November: no work, usually no pay. If you work, at least 30% on top.']),
        sort('What do they have to pay on top of your normal rate?', { 'Double pay': ['You work on 25 December'], '25% more': ['A ninth hour on a Tuesday'], '30% more': ['You work on your rest day', 'You work on 1 November, a special day'], '10% more': ['Each hour between 10 PM and 6 AM'] }, 'If two of them meet, both count. That is why night shifts in December can be worth it.'),
        pick('It is the 10th of January, and you have not seen your 13th month pay. When should it have come?', ['By 24 December at the latest', 'Everybody who worked at least one month in the year gets a share, also people who left in July.'], [
          ['With the January salary', 'Too late. The law names the day.'],
          ['Only after one full year', 'One month of work is enough for a share.'],
          ['When the company makes a profit', 'It is not a bonus. It is pay.'],
        ]),
      ],
      ask: { q: 'When could you start, and is anything unclear in our offer?', hits: ['A real date that you can keep', 'You read it: pay, hours, place, probation', 'One friendly question if something is missing, for example the night differential'] },
    },
    {
      id: 'ph-rights',
      title: 'Fair play, and leaving well',
      goal: 'stand up for yourself politely, and leave a job without burning it down',
      steps: [
        read('The normal day', ['Eight hours of work, one hour for your meal, one free day after six days of work. After a year you have at least five days of paid leave.', 'Many companies give more. None may give less, whatever the contract says.']),
        read('If something is missing', ['Start small and friendly. Most mistakes on payslips are mistakes. Write down the date, the hours and what you expected, and ask payroll.', 'If nothing happens, there is a free way: the Single Entry Approach at the Department of Labor and Employment. A neutral person sits down with both sides, and it has to be tried within 30 days.']),
        pick('Your payslip shows no pay for six hours of overtime. What do you do first?', ['Show payroll your record of the hours and ask them to look at it', 'Calm, with dates. In most cases it is fixed on the next payday.'], [
          ['Post it online', 'It feels good for an hour. Then you have two problems.'],
          ['Stop working', 'Now you are the one who did something wrong.'],
          ['Say nothing, you are new', 'Then it will happen again next month.'],
        ]),
        read('Leaving', ['Write a letter with your last day, at least 30 days ahead. You do not have to explain a lot: "I have decided to take a new position" is enough.', 'Then hand over your work like you would like to get it: lists, passwords in the right place, open things with a date.']),
        type('How many days ahead do you have to tell your employer that you leave?', ['30', '30 days', 'thirty', 'thirty days', 'one month', '1 month'], 'Thirty days, in writing. If you simply stay away, they can ask you for damages, and nobody will recommend you.', { prompt: 'Days:', hint: 'About one month' }),
        read('What they owe you', 'The last pay is not a favour. It is what you already earned.', {
          show: stack(['Last salary', 'Up to your last day'], ['13th month', 'The share for the months you worked this year'], ['Unused leave', 'If it can be paid out'], ['Papers', 'Certificate of employment, and BIR Form 2316 for the tax']),
        }),
        pick('How fast do you get your final pay and your certificate of employment?', ['Final pay within 30 days, the certificate within 3 days after you ask', 'That is what the labor department says. Ask for the certificate in writing, and keep the mail.'], [
          ['When they find somebody new', 'That is their problem, not yours.'],
          ['Only if you left as friends', 'You get it in any case. It only says when you worked there and what you did.'],
          ['Never, if you resigned', 'Resigning is your right.'],
        ]),
        read('The world is a village', ['The team leader of today is the hiring manager of tomorrow, at another company, on the same street. Say thank you, also to the guard.', 'And if it was terrible: say so to the people who can change it, not on the way out through the lobby.']),
        many('You leave next month. What belongs into your last weeks?', ['A list of open work with dates', 'Showing the new person around', 'Asking for your certificate of employment'], ['Deleting your files so that nobody finds mistakes', 'Copying the customer list for later'], 'The files and the customers belong to the company. Taking them along is theft, and with personal data it is a crime.'),
      ],
    },
  ],
};
