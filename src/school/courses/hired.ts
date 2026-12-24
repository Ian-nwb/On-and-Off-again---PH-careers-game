import { type Course, chat, many, match, note, order, parts, pick, read, sort, spot, stack, table, talk, words } from '../types';

export const hired: Course = {
  id: 'hired',
  stage: 4,
  title: 'Getting the job',
  line: 'From "I can do this" to "You start on Monday"',
  thing: 'ticket',
  color: '#2fb36b',
  lessons: [
    {
      id: 'job-ads',
      title: 'Reading a job ad',
      goal: 'see what they really need, and apply although you do not have everything',
      steps: [
        read('It is a wish list', ['Somebody in HR wrote down everything a perfect person would have. That person does not exist. If you have about six out of ten, apply.', 'The first three lines are usually serious. The last five are dreams.']),
        parts('One ad, piece by piece', 'Tap the pieces.', [
          ['IT Service Desk Analyst (L1)', 'The title', 'Same as help desk technician, IT support specialist, technical support representative. Search for all of them.'],
          [' 0-2 years', 'Experience', 'They expect beginners. A home lab, a school project or customer service count as something.'],
          [' Windows, M365, AD', 'The core', 'What you will do every day. You know all three by now.'],
          [' ServiceNow or similar', 'The ticket system', '"Or similar" means: you know what a ticket is, and we show you the buttons.'],
          [' ITIL a plus', 'The dream', '"A plus" means nobody is out because of it. Know the four words and say them.'],
          [' Rotating shifts', 'The small print', 'Ask how the rota works, and how long in advance you get it.'],
        ]),
        match('What it says, and what it means', { 'Fast-paced environment': 'A lot of calls', 'Wear many hats': 'Small team, you do everything', 'Excellent communication skills': 'They care about this most', 'Self-starter': 'Nobody will hold your hand', 'Customer-facing': 'You talk to people all day' }, 'None of these is bad. You only want to know before you sign.'),
        pick('The ad asks for one year of experience. You have none, but a home lab, this course and two years in a shop. Do you apply?', ['Yes, and I show how the shop and the lab cover it', 'Two years of difficult customers are worth more on a help desk than one more certificate. Say so in the first three lines.'], [
          ['No, I do not have what they ask for', 'Then somebody with less than you will get it.'],
          ['Yes, and I write that I have one year', 'One question and it falls apart. IT people check things for a living.'],
        ]),
        many('What do nearly all of these ads ask for?', ['Windows and Office support', 'Active Directory or Entra ID', 'A ticketing system', 'Friendly, clear communication'], ['A degree in computer science', 'Programming in three languages', 'Ten years with one printer model'], 'Go through ten ads near you and make a list. What appears in seven of them is what you learn next.'),
        read('Where to look', ['The big job sites, of course. But also: companies that look after others (search for "MSP" or "managed services"), hospitals, schools, city offices, call centres with technical accounts.', 'And people. Tell everybody you know that you are looking. Many first jobs never appear on a website.']),
        sort('Good sign, or careful?', { 'Good sign': ['They describe the team and who trains you', 'They name the tools they use', 'They answer your question about shifts clearly'], Careful: ['You have to pay for the training', 'They want your bank data before an interview', 'Interview only by chat, offer within an hour'] }, 'The right side is not only strange, it is often a scam. A real employer never wants money from you.'),
      ],
      ask: { q: 'Why did you apply for this position?', hits: ['Something concrete from their ad or company', 'What you already do in that direction', 'What you want to learn there', 'Not only: I need a job'] },
    },
    {
      id: 'job-resume',
      title: 'A resume without a job in it',
      goal: 'fill one page with things that are true and useful',
      steps: [
        read('One page, thirty seconds', ['That is how long somebody looks at it first. So the top third has to say: I can help people with computers, here is why.', 'Not your life story. Not "hard-working team player". Facts.']),
        order('Build the page from the top', ['Name, city, phone, a serious email address', 'Three lines: who you are and what you can do', 'Skills, in the words of the ad', 'Projects and home lab', 'Work, also outside of IT', 'School and certificates'], 'With no IT job yet, projects go above work. With one, it is the other way round.'),
        read('Turn it into evidence', 'A verb, what you did, and what came out. Numbers if you have them.', {
          show: table(['Weak', 'Strong'], ['Good with computers', 'Built a Windows domain with 2 servers and 3 clients at home'], ['Customer service', 'Helped about 60 customers a day, handled complaints alone'], ['Know Active Directory', 'Create, unlock and reset users, manage groups and GPOs in my lab']),
        }),
        spot('Which line would make you call this person?', ['Passionate about technology since childhood', 'Set up and documented a ticket system for my school club, 40 users', 'Proficient in Microsoft Word', 'Able to work alone and in a team'], 1, 'They did something, for real people, and wrote it down. That is the job.'),
        read('Shop, restaurant, call centre', ['You think that it does not count. It counts double. You stayed friendly with angry people, handled several things at once, showed up on time.', 'Translate it: "Explained products to customers" becomes "Explained technical things in simple words, all day".']),
        pick('How do you write about what you learned here in the game?', ['As a skill, with how you practised it: "Ticket handling, troubleshooting and AD tasks, practised in simulations and a home lab"', 'True, and it opens a good conversation. Then show the lab.'], [
          ['"Two years at Mostly Freight, Manila"', 'They will call. Gerald will not answer.'],
          ['Not at all, it is only a game', 'You learned real things. Say how, and be ready to show them.'],
          ['"IT expert"', 'Experts never write that.'],
        ]),
        many('What does not belong on it?', ['A photo in a country where it is not usual', 'Your religion or marital status', 'A bar chart: Windows 80 percent', 'Five different fonts'], ['A link to your GitHub or lab notes', 'Languages you speak', 'Shifts you can work'], 'What on earth is 80 percent of Windows? Write what you can do with it instead.'),
        read('Match the words', ['Big companies use software that searches resumes for the words in the ad. If they write "Active Directory", write "Active Directory" and not only "AD".', 'Do not copy the ad. Use its words where they are true.']),
        read('And then let somebody else read it', ['After three hours you are blind. A friend finds the typo in the phone number in ten seconds. And save it as a PDF called Name-Surname-Resume.pdf, not resume_final_final2.docx.']),
      ],
      ask: { q: 'Tell me about yourself.', hits: ['Now: what you do and can do for them', 'Before: one or two things that led here', 'Next: why this job', 'Under ninety seconds, then stop'] },
    },
    {
      id: 'job-lab',
      title: 'A lab at home',
      goal: 'build a small company on your own PC, for free',
      steps: [
        read('The best answer in any interview', ['"I have not used that at work. But I built it at home, and this is what broke." Few applicants can say that. You will.', 'All you need is a PC with 16 GB of memory, some free space and a weekend.']),
        read('The shopping list', 'It costs nothing.', {
          show: stack(['VirtualBox', 'Free program that runs computers inside your computer'], ['Windows Server', 'Evaluation copy from Microsoft, good for 180 days'], ['Windows 11 Enterprise', 'Evaluation copy, 90 days. Your first "user"'], ['A notebook', 'Every step, every error, every fix']),
        }),
        order('Build your company', ['Install VirtualBox', 'Set up a server, give it a fixed address', 'Turn it into a domain controller with DNS', 'Create users and groups', 'Set up a Windows 11 PC and join it to the domain', 'Sign in as one of your users'], 'The first sign-in with a user you made yourself is a strangely wonderful moment.'),
        pick('The Windows 11 VM cannot find the domain. What is it, nine times out of ten?', ['Its DNS server is not set to the domain controller', 'You knew it. It is always DNS, even in a company with one employee.'], [
          ['VirtualBox is too old', 'Not the first guess.'],
          ['You need a licence', 'The evaluation copy is enough.'],
          ['The domain name is too short', 'It could be mouse.local for all it cares.'],
        ]),
        read('Then break it', 'This is the part that teaches you something. Make a snapshot first.', {
          show: stack(['1', 'Lock an account with wrong passwords, find event 4740, unlock it'], ['2', 'Share a folder, let one group read and another one write'], ['3', 'Set a wallpaper with a group policy, and find out why it does not arrive'], ['4', 'Set the wrong DNS server and look at what breaks'], ['5', 'Delete a user, and bring him back']),
        }),
        read('Write it up', ['Put your notes online, on GitHub or in a simple blog: what I built, what broke, how I fixed it, with two or three screenshots. Five short pages are plenty.', 'Now you have something to point at. "I can show you" beats "I know".'], {
          show: note('A page from a lab diary', { Goal: 'Finance can write to the folder, Sales can only read', Problem: 'User in the right group still got "Access is denied"', Cause: 'I had not signed out and in after adding him', Learned: 'Group membership is in the ticket from the sign-in' }),
        }),
        many('What is worth practising in the lab?', ['Unlock and reset accounts', 'Folder permissions with groups', 'DHCP and DNS', 'A simple group policy'], ['Overclocking', 'Mining coins', 'Building a data centre with forty servers'], 'Small and understood beats big and copied from a video.'),
        pick('Your PC only has 8 GB of memory. What now?', ['One server VM with 2 to 3 GB and one small client, and only what you need at the moment', 'It will be slow, and it will teach you the same. Or run only the server and manage it from your own PC.'], [
          ['No chance', 'Slow is not no.'],
          ['Buy a server', 'Not before you have outgrown the PC.'],
          ['Only watch videos', 'Watching somebody swim keeps you dry.'],
        ]),
      ],
      ask: { q: 'You have no work experience in IT. How do you know that you can do this?', hits: ['Home lab: what you built and what broke', 'Notes or GitHub they can look at', 'Customer experience from other jobs', 'How you learn new things, with an example'] },
    },
    {
      id: 'job-certs',
      title: 'Certificates',
      goal: 'pick the one that helps you, and skip the rest',
      steps: [
        read('What they are good for', ['A certificate gets you through the first filter, when somebody sorts two hundred applications. It does not get you the job. You do that yourself.', 'So one is good. Five without any practice look strange.']),
        read('The usual suspects', 'For a first job in support.', {
          show: table(['Certificate', 'Good to know'], ['CompTIA A+', 'The one that is named most often in help desk ads. Two exams'], ['Google IT Support', 'Online course, good start from zero, no exam centre'], ['Cisco CCST IT Support', 'Smaller and cheaper entry exam'], ['ITIL Foundation', 'Words and processes. New version 5 since 2026, version 4 still counts'], ['Network+, Security+', 'Next steps after A+']),
        }),
        read('A+ in numbers', ['Two exams, Core 1 (220-1201) and Core 2 (220-1202). Each has up to 90 questions in 90 minutes. You pass with 675 and 700 on a scale to 900. You need both.', 'Core 1 is hardware, networks, mobile devices, cloud. Core 2 is operating systems, security, troubleshooting software, and how to work properly.'], { tip: 'Everything in this school lines up with it. But read the official objectives too. This is a game, not a promise.' }),
        sort('Which half of the A+?', { 'Core 1': ['Printers and laser steps', 'Ports and cables', 'Wi-Fi standards', 'Virtual machines'], 'Core 2': ['Windows tools and commands', 'Malware removal', 'Safety and disposal', 'Permissions'] }, 'If it hurts when it falls on your foot, it is probably Core 1.'),
        pick('You have the money for one exam and no job yet. The ads near you all say "A+ is a plus". What do you do?', ['Put it on the resume as "CompTIA A+, in progress", book Core 1, and apply already', '"In progress" is honest if you really have a date. Do not wait for a year before you apply.'], [
          ['Do five certificates first', 'And meet the market in 2029.'],
          ['Write that you have it', 'It has a number that can be checked online.'],
          ['Ignore certificates', 'Possible. The lab has to speak louder then.'],
        ]),
        read('How to learn for an exam', ['Read the objectives and tick what you know. Learn a bit every day, not a lot on Sunday. Ask yourself questions instead of reading it again: that is why the cards in this app come back.', 'Then take practice exams under real conditions, until you pass three in a row.']),
        many('What helps you remember?', ['Testing yourself', 'A little every day', 'Explaining it to somebody else', 'Doing it in the lab'], ['Reading the same page five times', 'Underlining everything', 'One long night before'], 'Reading again feels like learning. Being asked is learning.'),
        pick('What are "brain dumps"?', ['Stolen exam questions, and using them can cost you the certificate', 'And in the interview somebody asks "why?", and there is nothing behind the answer.'], [
          ['A good summary', 'They call themselves that.'],
          ['Free official material', 'The official objectives are free. Those are not.'],
          ['A meditation exercise', 'I like yours better.'],
        ]),
      ],
      ask: { q: 'Do you have any certifications?', hits: ['What you have, or have booked', 'Why you chose it', 'One thing you learned that you use', 'What comes next and why'] },
    },
    {
      id: 'job-star',
      title: 'Tell it as a story',
      goal: 'answer "tell me about a time when..." without getting lost',
      steps: [
        read('They ask for stories', ['"Tell me about a difficult customer." "Tell me about a mistake." They believe that what you did before is what you will do next. It is not a bad idea.', 'Without a plan, you talk for five minutes and forget the end. So there is a plan.'], {
          show: stack(['S, situation', 'Where were you, what was going on? One or two sentences'], ['T, task', 'What was your job in it?'], ['A, action', 'What did YOU do? The longest part'], ['R, result', 'How did it end, and what did you learn?']),
        }),
        order('Put this story in order', ['I worked in a phone shop, on a Saturday in December.', 'A customer wanted his money back for a phone that he had dropped into water.', 'I let him talk, showed him the water mark, and offered him a repair at a discount.', 'He took it, and came back in January to buy a tablet.'], 'Situation, task, action, result. Forty seconds, and you know a lot about this person.'),
        spot('Somebody talks about a mistake. Which sentence would you hire?', ['I do not really make mistakes.', 'My colleague had forgotten to tell me.', 'I deleted the wrong folder, told my boss at once, we restored it, and since then I rename before I delete.', 'I am a perfectionist, that is my biggest mistake.'], 2, 'Said it, fixed it, changed something. Everybody makes mistakes. They want to know what happens afterwards.'),
        read('Five stories are enough', ['A difficult person. A mistake. Something you learned quickly. Working with a team. Something you are proud of. With five good ones you can answer thirty questions.', 'They do not have to be from IT. School, family, a shop, a sports club: all fine.'], { tip: 'Under Learn, Interview practice, you can write yours down. They stay on this phone.' }),
        match('Which story fits?', { 'How do you handle stress?': 'The Saturday in December', 'When did you have to learn something fast?': 'New cash system in two days', 'Tell me about a conflict': 'The colleague who never cleaned up', 'What are you proud of?': 'The school club computers' }, 'One story can answer several questions. You only turn it a bit, so that the right side is in front.'),
        pick('What do most people get wrong with STAR?', ['A lot of situation, and hardly any "I did"', 'Two sentences for the beginning, then go. And say "I", not "we". They cannot hire your team.'], [
          ['They are too honest', 'A bit of honesty is what makes it good.'],
          ['They are too short', 'Rarely a problem.'],
          ['They use real examples', 'They should.'],
        ]),
        talk('Practise on Nina', 'nina', 'Nina is the HR manager. She likes you already. She just needs to hear it.', [
          {
            they: 'Tell me about a time when somebody was really angry with you.',
            you: [
              ['In the phone shop, a customer shouted at me because his repair took a week longer. It was my job to tell him.', 18, 'Situation and task in two sentences. She wants to hear more.'],
              ['Oh, that happens all the time!', -14, 'She writes something down. You do not want to know what.'],
              ['I never have problems with people.', -12, 'Then you have not met Dennis.'],
            ],
          },
          {
            they: 'What did you do?',
            you: [
              ['I let him finish, said that I would be angry too, and called the workshop while he was standing there. Then I gave him a phone to use until it was done.', 24, 'You did three things, and all of them were yours.'],
              ['We looked for a solution together.', -6, 'Who is we? And which one?'],
              ['I got my boss.', -8, 'Can be right. But then tell her what you did before that.'],
            ],
          },
          {
            they: 'And how did it end?',
            you: [
              ['He said sorry when he picked it up. And since then we call people before a date slips, not after.', 22, 'Result, and something that changed. That is the sentence she will repeat to Mags.'],
              ['Well. He got his phone.', 2, 'Fine. What did you learn?'],
              ['He never came back.', -14, 'Honest. Then pick another story.'],
            ],
          },
        ], 'Under a minute, and Nina knows how you treat people. Say your stories out loud until they sound like you.'),
      ],
      ask: { q: 'Tell me about a mistake you made.', hits: ['A real one, not a hidden compliment', 'You told somebody early', 'How you fixed it', 'What you do differently since then'] },
    },
    {
      id: 'job-interview',
      title: 'The interview',
      goal: 'think out loud, and say "I do not know" in the right way',
      steps: [
        read('They want to hear you think', ['"A user cannot print. What do you do?" Nobody wants the right answer, because there is none yet. They want to see if you ask questions, and in which order.', 'So say every step out loud. Also the ones that seem obvious.']),
        read('Listen to this one', 'Question, theory, test, next step. And a person at the other end.', {
          show: chat(['Interviewer', 'A user says the internet is down. Go.'], ['You', 'First I would ask what exactly they see, and if colleagues have it too.'], ['Interviewer', 'Only her.'], ['You', 'Then it is her PC or her connection. Is it all websites, or one? I would ask her to run ipconfig, or look with her.'], ['Interviewer', 'Her address starts with 169.254.'], ['You', 'So she got no address from DHCP. Cable or Wi-Fi first, then release and renew. If that does not help, I test the port with another device.'], ['Interviewer', 'And if you still cannot fix it?'], ['You', 'I give it to the network team with everything I found, and tell her when she will hear from us.']),
        }),
        pick('They ask you something you have never heard of. What do you say?', ['"I do not know that one. I would look it up in the vendor documentation. From the name, I would guess it has to do with..."', 'Honest, and you show how you get to an answer. That is the real question behind it.'], [
          ['Something that sounds clever', 'They ask one more question, and it falls over.'],
          ['"No idea."', 'True. And the conversation is over.'],
          ['"I was going to learn that next."', 'Everybody says it.'],
        ]),
        order('On the day', ['Look up the way, or test camera and sound', 'Be there ten minutes early', 'Greet everybody, also at the reception', 'Answer, and think out loud', 'Ask your own questions', 'Send a short thank you the same day'], 'Fe from the front desk gets asked what she thought of you. Always.'),
        many('Good questions to ask them', ['"What does a normal day look like here?"', '"Who would train me in the first weeks?"', '"What are your three most common tickets?"', '"How do you know that somebody is doing well after three months?"'], ['"What does this company do?"', '"How fast can I get into another team?"', '"Do you check attendance?"'], 'If you have no questions, it looks as if you did not care. Two or three are perfect.'),
        read('The money question', ['Look up before the interview what people earn in this job, in your city, with your experience. Then name a range you can live with, and say it calmly: "From what I have seen, between X and Y. What did you have in mind?"', 'You may also say that you first want to understand the role. But not three times.']),
        match('What are they really asking?', { 'What is your weakness?': 'Do you know yourself?', 'Where do you see yourself in three years?': 'Will you stay, and grow?', 'Why did you leave your last job?': 'Do you talk badly about people?', 'A user is wrong and rude. What now?': 'Do you stay calm?' }, 'Answer the question behind the question, and stay with the truth. It is the only thing you can remember for a whole hour.'),
        sort('Say it, or leave it?', { 'Say it': ['"Can I think for a second?"', '"I practised that in my lab last week."', '"I got that wrong, let me start again."'], 'Leave it': ['"My last boss was an idiot."', '"I am basically a hacker."', '"To be honest, I hate phones."'] }, 'A pause feels like a year to you, and like two seconds to them. Take it.'),
        read('If it is a no', ['It will be, a few times. For everybody. Ask in one friendly line what you could do better. Some will answer, and it is worth more than ten articles.', 'Then write down all the questions you can remember. They will come again, and next time you will smile.']),
      ],
      ask: { q: 'A user calls and says "nothing works". Walk me through it.', hits: ['Calm them, ask what they see', 'One or many, since when, what changed', 'Power, screen, network, sign-in, app', 'Test, note, or hand over with details'] },
    },
    {
      id: 'job-first90',
      title: 'Your first ninety days',
      goal: 'start well, and be the one they want to keep',
      steps: [
        read('Nobody expects you to know it', ['They hired you knowing exactly what you cannot do yet. What they hope for: that you ask, that you listen, that you write things down, and that you do not ask the same thing four times.', 'You will feel stupid for about six weeks. Everybody does. It goes away on a Tuesday.']),
        read('Three chapters', 'A rough plan for the first months.', {
          show: stack(['Day 1 to 30', 'Listen in, learn names and tools, take the easy tickets. Write down everything'], ['Day 31 to 60', 'Your own queue. Ask before big steps. Fix one bad article a week'], ['Day 61 to 90', 'You help the next new one. Pick one thing you want to be good at']),
        }),
        order('A good question to a busy colleague', ['What I am trying to do', 'What happens instead', 'What I have already tried', 'What I think it is', 'The question'], 'Collect three small ones and ask them together. People love that.'),
        pick('You broke something. Nobody has noticed yet. What do you do?', ['Tell your lead right now, with what you did and when', 'In five minutes it is easy to undo. Tomorrow it is a mystery, and the log has your name in it. Teams forgive mistakes. They do not forgive hiding.'], [
          ['Fix it quietly', 'Maybe. And if it goes wrong, there are two mistakes.'],
          ['Wait and see', 'It will be seen.'],
          ['Close the laptop and go home', 'It is still broken tomorrow, and you slept badly.'],
        ]),
        many('What makes a new colleague great?', ['Notes that others can use', 'Says "I do not know, I will find out"', 'Is friendly to the cleaning staff and to the CEO in the same way', 'Shows up on time'], ['Never asks anything', 'Corrects everybody on day two', 'Knows the most acronyms'], 'You can teach somebody DNS in an hour. The rest takes twenty years, so they hire for it.'),
        read('Keep a list of wins', ['Every Friday, write down three things that went well. In a year, when you talk about money or apply for something else, you will have a hundred and fifty examples. Everybody else will say "well, I did tickets".']),
        words('Where it can go from here', {
          'L2 or desktop support': 'Harder cases, more rights, more hardware.',
          'Systems administrator': 'Servers, cloud, identity.',
          'Network engineer': 'Switches, routers, firewalls.',
          'Security analyst': 'Watches for attacks. Many started on a help desk.',
          'Cloud or DevOps engineer': 'Automation and infrastructure as code.',
          'Service manager': 'People, processes and numbers.',
        }),
        read('One last thing from me', ['You started with "what is a computer". Now you know what happens between a key and a screen, between a name and a number, and between an angry person and a happy one.', 'The rest you learn by doing it. Go and take the call.'], { tip: 'And say hello to your printer from me.' }),
        pick('A last question. The phone rings. What is your first sentence?', ['Name, team, and "How can I help?"', 'That is it. You are ready.'], [
          ['"Have you tried turning it off and on again?"', 'Second sentence. At the earliest.'],
          ['"Nobody is here."', 'They can hear you.'],
        ]),
      ],
      ask: { q: 'What would you do in your first month here?', hits: ['Learn people, tools and the top tickets', 'Listen in on calls, take notes', 'Take simple tickets early, ask before big steps', 'Improve one article or checklist'] },
    },
  ],
};
