import { type Course, chat, flow, many, match, note, order, pick, read, sort, spot, stack, table, talk, words } from '../types';

export const desk: Course = {
  id: 'desk',
  stage: 0,
  title: 'The help desk',
  line: 'What the job is, what a ticket is, and what comes first',
  thing: 'desk',
  color: '#ff8a1f',
  lessons: [
    {
      id: 'desk-what',
      title: 'What a help desk does',
      goal: 'explain the job, and who picks up what you cannot fix',
      steps: [
        read('People first, computers second', ['A help desk is where everybody in a company goes when something with a computer stops them from working.', 'You listen, find out what is wrong, fix it or pass it to someone who can, and write down what happened. All day. With people who would rather be doing something else.']),
        read('Levels', 'Most IT teams are built in layers. You start on the first one, and most problems never need to go further.', {
          show: stack(['Level 0', 'Self-service: the help pages and the reset button'], ['Level 1', 'You. First contact, sign-ins, printers, mail, a first look at everything'], ['Level 2', 'Harder cases, more rights, more time per ticket'], ['Level 3', 'Specialists: network, servers, security, applications'], ['Vendor', 'The company that built the thing']),
        }),
        pick('A user cannot print. You try the usual things, and it turns out the print server itself is broken. What now?', ['Pass it to the team that runs the servers, with everything you found', 'You did the first level properly: you found out where the problem really is. Handing it over with good notes is not losing.'], [
          ['Keep trying until it works', 'You do not have the rights or the training for that server. Meanwhile the whole floor waits.'],
          ['Tell the user it is not your job', 'It is your job to make sure somebody fixes it.'],
          ['Close the ticket, it is not the PC', 'The user still cannot print.'],
        ]),
        read('How they reach you', ['Phone, chat, email, a form on the intranet, or they simply stand in front of you. Each one is different.', 'On the phone you have their voice and nothing else. In chat you may have three people at once. An email gives you time to think. And somebody at your desk has already lost patience on the way.']),
        sort('Which level?', { 'Level 1, that is you': ['Unlock an account', 'Explain how to connect to the Wi-Fi', 'Replace a broken mouse'], 'Level 2 or 3': ['Rebuild a mail server', 'Change the firewall for the whole company', 'Find out why every PC crashes after an update'] }, 'Rule of thumb: one person and a known fix is yours. Many people or a system you have no rights on goes up.'),
        read('Two kinds of employers', ['An internal help desk works for one company. You know the building, the people and their printers.', 'An MSP, a managed service provider, looks after many companies at once. More variety, more speed, and you learn a lot in a year. Many first jobs are there.']),
        words('Words you will hear on day one', {
          'Service desk': 'Another name for the help desk, often with requests and approvals on top.',
          'End user': 'The person who uses the computer. Your customer, even if you both work here.',
          Tier: 'Same as level. Tier 1 is L1.',
          Escalation: 'Passing a ticket to somebody with more rights, more knowledge or more power to decide.',
          MSP: 'Managed service provider. IT for other companies.',
          'Field support': 'The people who go there in person, with a screwdriver.',
        }),
        pick('What matters most in your first months?', ['Being friendly, asking good questions and writing good notes', 'The technical part you learn every day. Teams keep the people whom users like to call and whose tickets others can read.'], [
          ['Knowing every command by heart', 'Nobody does. Knowing where to look is enough.'],
          ['Never escalating', 'Then your users wait for you to learn something somebody else already knows.'],
          ['Closing the most tickets', 'It helps nobody if half of them come back.'],
        ]),
      ],
      ask: { q: 'What do you think a help desk technician does all day?', hits: ['Listens, finds the cause, fixes or passes on', 'Keeps the user informed', 'Writes it down so that the next person can use it', 'A sentence about why you like helping people'] },
    },
    {
      id: 'desk-ticket',
      title: 'The life of a ticket',
      goal: 'read a ticket and always know what its status means',
      steps: [
        read('One problem, one ticket', ['A ticket is the story of one problem: who has it, what it is, what was done, and how it ended. It lives in a system like ServiceNow, Jira, Zendesk or Freshservice.', 'If it is not in the ticket, it did not happen. Not for your colleague, not for your boss, and not for you in three weeks.']),
        flow(
          'From hello to closed',
          [
            ['user', 'user', 'User', 6, 20],
            ['new', 'ticket', 'New', 34, 20],
            ['work', 'desk', 'In progress', 66, 20],
            ['wait', 'clock', 'Pending', 94, 20],
            ['done', 'app', 'Resolved', 66, 88],
            ['shut', 'lock', 'Closed', 20, 88],
          ],
          'user-new new-work work-wait work-done done-shut done-user',
          [
            ['user>new', 'help!', 'Somebody calls or writes. A ticket is made. Nobody works on it yet, but the clock is already running.'],
            ['new>work', 'mine', 'You take it. Now it has an owner, and everybody can see that.'],
            ['work>wait', 'your turn', 'You need something from the user, so you set it to Pending. In most systems the clock stops until they answer.'],
            ['wait>work', 'here it is', 'They send you the screenshot. Back to In progress, and the clock runs again.'],
            ['work>done', 'fixed', 'You fixed it, they tried it, and you wrote the note. Resolved.', 'ok'],
            ['done>shut', '3 days', 'If nobody complains for a few days, the system closes it. If it comes back before that, it opens again with the whole story in it.'],
          ],
        ),
        order('Put the life of a ticket in order', ['New', 'Assigned to somebody', 'In progress', 'Pending, waiting for the user', 'Resolved', 'Closed'], 'Pending is a detour. Many tickets never need it.'),
        pick('You asked for a screenshot and the user has gone to lunch. Which status is right?', ['Pending', 'You cannot go on without them, and it is not your fault. Pending shows that and stops the clock.'], [
          ['In progress', 'The clock keeps running while you wait, and it looks as if you were slow.'],
          ['Resolved', 'Nothing is resolved.'],
          ['New', 'Then somebody else might start all over again.'],
        ]),
        pick('Why is it bad to use Pending just to stop the clock?', ['The user waits and nobody is doing anything', 'It looks fine in the statistics and terrible from the outside. Team leads check for exactly this.'], [
          ['The system does not allow it', 'It does. That is the problem.'],
          ['It costs money', 'Not directly. It costs trust.'],
          ['It deletes the notes', 'The notes stay.'],
        ]),
        read('What belongs in it', 'You will see these fields in every system, whatever they are called there.', {
          show: table(['Field', 'What to put in'], ['Caller', 'Who has the problem. Not always who calls'], ['Short description', 'One line that a stranger understands'], ['Category', 'Hardware, software, network, access'], ['Impact, urgency', 'How many people, how bad. They make the priority'], ['Assigned to', 'Who owns it right now'], ['Work notes', 'For IT only. The user does not see them'], ['Comments', 'The user reads these. Check twice before you send']),
        }),
        spot('Which short description helps the next person most?', ['Computer problem', 'URGENT!!! please call', 'Outlook asks for password again and again since this morning', 'Issue from Cora, see email'], 2, 'What, how, and since when, in one line. You could find it again in a year.'),
        pick('Work note or comment: "User seems confused, third time this week."', ['Neither. Leave it out', 'It does not help anybody fix anything, and the caller can ask to see what is written about them. Write facts: "Third reset this week. Checking for old passwords on other devices."'], [
          ['Work note, only IT reads it', 'Notes get forwarded, printed and read out in meetings.'],
          ['Comment, so they know', 'They would. And so would their boss.'],
        ]),
      ],
      ask: { q: 'Walk me through what you do with a new ticket.', hits: ['Read it and set impact and urgency', 'Contact the user and confirm the problem', 'Find the cause, fix it, have them test it', 'Write the note, resolve, watch if it comes back'] },
    },
    {
      id: 'desk-first',
      title: 'What comes first',
      goal: 'set the right priority, even when somebody is shouting',
      steps: [
        read('Two questions', ['Ten tickets, one of you. Which one first? Not the loudest, and not the oldest.', 'Impact: how many people have this problem? Urgency: can they still work? Those two answers give you the priority.']),
        read('The square', 'Nearly every company uses a table like this one. It is the same one you use on your shifts here.', {
          show: table(['', 'Work has stopped', 'Slowed down', 'Can wait'], ['Whole company', 'P1', 'P2', 'P3'], ['Team or floor', 'P2', 'P3', 'P4'], ['One person', 'P3', 'P4', 'P5']),
        }),
        pick('The whole second floor lost its network. Nobody there can work.', ['P2, a team is stopped', 'Many people, no work at all. In many companies this starts a major incident right away.'], [
          ['P4, it will come back', 'Maybe. In the meantime twenty people look at the wall.'],
          ['P5, the other floors are fine', 'Tell that to the second floor.'],
        ]),
        pick('One person cannot open one spreadsheet. She can do other work until tomorrow.', ['P5 or P4, one person and it can wait', 'Kind and quick, but after the people who are stopped.'], [
          ['P1, she wrote URGENT in capitals', 'Capitals are not a priority.'],
          ['P2, it is finance', 'The department does not decide. The number of people and what they can still do does.'],
        ]),
        read('Loud is not urgent', ['Some people shout because their screen is one shade too blue. Some write "small issue, no hurry" while a truck cannot leave the yard.', 'So never take the word of the ticket. Ask: "What can you not do right now?"'], { tip: 'And read the quiet tickets first. Dong from dispatch says "a bit slow" and means that nothing has moved for an hour.' }),
        sort('Sort by the square', { 'P1 or P2, now': ['Nobody in the company can sign in', 'The warehouse cannot print any labels', 'Files are being renamed with a strange ending'], 'P3, today': ['One person cannot start her PC', 'The payroll officer is locked out'], 'P4 or P5, in turn': ['A second monitor would be nice', 'The mouse wheel squeaks'] }, 'Strange file endings are a security incident. One PC today, everybody tomorrow, so it goes to the top.'),
        read('And the boss?', ['A blocked account is a P3, for the intern and for the CEO. Some companies have a VIP rule that gives a few people a faster answer. If there is one, follow it. If there is none, do not invent it.', 'What you can always do is tell them when you will get to it.']),
        talk('The CFO wants it now', 'arturo', 'Arturo is the CFO. His second monitor flickers. The whole second floor just lost its network.', [
          {
            they: 'My monitor flickers. I need somebody up here right away.',
            you: [
              ['That is annoying, and I will sort it out. Right now a whole floor is offline, so I can be with you at eleven.', 22, 'Honest, with a reason and a time. He can plan with that.'],
              ['There are more important things than your monitor.', -25, 'True. And now he is your problem as well.'],
              ['Of course, I am on my way!', 5, 'He is happy. Twenty people on the second floor are not, and you will explain that later.'],
            ],
          },
          {
            they: 'Eleven? I have a call at half past ten.',
            you: [
              ['Can you use the laptop screen for the call? I will write to you as soon as the floor is back.', 20, 'You solved what he needs, which is the call, and not what he asked for.'],
              ['Then you have to wait.', -18, 'It leaves him with nothing.'],
              ['I will see what I can do.', -5, 'He knows what that sentence means. Everybody does.'],
            ],
          },
          {
            they: 'Fine. Eleven, then.',
            you: [
              ['Eleven. It is in the ticket, and I will call if anything changes.', 18, 'Now keep it. A promise in a ticket is worth more than three apologies.'],
              ['Probably eleven.', -12, 'You had him, and then you let go.'],
              ['Great, bye.', 2, 'Fine. A bit of proof that you wrote it down would have been better.'],
            ],
          },
        ], 'He was never angry about the monitor. He was worried that nobody would come.'),
      ],
      ask: { q: 'You have five open tickets and one of them is from the CEO. How do you decide?', hits: ['Impact and urgency first, not the title', 'Check if there is a VIP rule and follow it', 'Tell everybody who waits when you will be there', 'Call for help if two things are critical at once'] },
    },
    {
      id: 'desk-kinds',
      title: 'Incident, request, problem, change',
      goal: 'use the four words that every IT team uses, and mean the right thing',
      steps: [
        read('Four words, four different jobs', ['They come from ITIL, a collection of good practice that most IT teams have borrowed from. You do not need the certificate to use the words.', 'You need them in the first week, because every form asks which one it is.'], {
          show: stack(['Incident', 'Something is broken or slow. Get it working again, fast'], ['Request', 'Somebody wants something: access, a laptop, an answer'], ['Problem', 'The cause behind one or many incidents. Find it for good'], ['Change', 'Altering something that works, on purpose, with a plan']),
        }),
        sort('Broken, or wanted?', { Incident: ['Teams has no sound since this morning', 'The printer on 3F prints empty pages', 'I cannot open my mailbox', 'The website shows an error'], Request: ['I need access to the finance folder', 'A new colleague starts on Monday', 'Can I have a second monitor?', 'Please install the drawing app'] }, 'It worked and now it does not: incident. It never was, and somebody wants it: request.'),
        read('Incident and problem are not the same', ['Outlook crashes for Cora. You repair it. That was an incident, and it is over.', 'The next day it crashes for Ramon, then for Hana. Now there is a problem: something makes Outlook crash. Somebody has to find it, or you will repair Outlook until you retire.']),
        pick('Seven people had the same crash this week. You fixed all seven. What is still missing?', ['Tell the team, so that a problem ticket is opened and the cause gets found', 'Seven incidents, one cause. You are the first person who can see the pattern, because you took the calls.'], [
          ['Nothing, they are all closed', 'Number eight calls tomorrow.'],
          ['A longer note in ticket seven', 'Nobody reads ticket seven. They read a problem ticket.'],
          ['Seven apologies', 'Polite. It will still crash.'],
        ]),
        read('A workaround is allowed', ['Sometimes you cannot fix the cause today, but you can get the person working. Printer dead? Send it to the one next door.', 'That is called a workaround. It counts, as long as you write that it is one.']),
        read('Changes have manners', ['Most big outages start with somebody who changed something. So changes get a plan: what, when, who approved it, and how to undo it.', 'Small, safe, everyday changes are approved in advance. Unlocking an account needs no meeting. Updating every PC in the building does.']),
        pick('It is Friday, 16:30. A colleague wants to quickly update the driver on the print server. What do you think?', ['It should wait for a planned time, with a way back', 'If it goes wrong, nobody prints on Monday and everybody who could help is at home. There is a reason for the Friday jokes.'], [
          ['Go ahead, it is only a driver', 'The most famous last words in IT.'],
          ['Do it, but tell nobody', 'Then nobody knows where to look on Monday.'],
        ]),
        match('One word each', { 'Account locked': 'Incident', 'New starter needs a laptop': 'Request', 'Why does it lock every Monday?': 'Problem', 'Move all mailboxes on Saturday': 'Change' }, 'If you get these four right in an interview, they know you have done your homework.'),
      ],
      ask: { q: 'What is the difference between an incident and a problem?', hits: ['Incident: something is broken now, get it working', 'Problem: the cause behind it, find it so it does not return', 'Many incidents can have one problem', 'An example of your own'] },
    },
    {
      id: 'desk-notes',
      title: 'Notes that save somebody an hour',
      goal: 'write a ticket note that the next person can use without calling you',
      steps: [
        read('Who reads it', ['A colleague on the late shift. The person two levels up. An auditor. And most of all you, in four months, when Cora calls with the same thing and you have no idea what you did.', 'Write for somebody who was not there.']),
        read('Five lines are enough', 'You do not need prose. You need these five, and you will never write a bad note again.', {
          show: note('The five lines', { Problem: 'What the user saw, in their words, and the exact error', Scope: 'Who and what is affected, since when', Cause: 'What was behind it, and how you know', Fix: 'What you changed', Proof: 'Who tried it, and that it works' }),
        }),
        read('A real one', 'Same ticket, two notes. Which one would you like to find at 23:00?', {
          show: note('Good', { Problem: 'Fe cannot print since 09:00. Jobs stay in the queue, no error on the PC', Scope: 'All of 1F, same printer', Cause: 'One damaged PDF at the front of the queue on print01', Fix: 'Deleted that job, restarted the Print Spooler service', Proof: 'Fe printed two pages at 09:25' }),
        }),
        pick('And the other one: "Fixed printer." What is wrong with it?', ['Nobody can tell what was broken, what you did, or if it works', 'When it happens again tomorrow, everybody starts from zero. You as well.'], [
          ['It is too short', 'Short is fine. Empty is not.'],
          ['It has no greeting', 'Notes do not need one.'],
          ['Nothing', 'Imagine reading it at 23:00.'],
        ]),
        many('Which of these belong in a note?', ['The exact error text', 'What you tried that did not help', 'Who confirmed that it works', 'Name of the PC or the printer'], ['The password you set', 'That the caller was rude', 'What you had for lunch'], 'What did not help is worth gold: it saves the next person from trying it again. Passwords never go into a ticket.'),
        order('Build the note', ['Hana cannot reach the file server since she moved to a new flat', 'Only her, all other sites work for her', 'Her VPN was not connected after the move', 'Set VPN to connect automatically', 'Hana opened two files, works'], 'Problem, scope, cause, fix, proof. Every time.'),
        read('Copy, do not type', ['Error codes, PC names and addresses get copied and pasted. 0x80070035 and 0x80070053 are two different problems.', 'And write times. "Since 09:10" can be compared with a log. "Since this morning" cannot.']),
        spot('Which line will cause trouble later?', ['Reset at 10:42 after callback to ext. 3131', 'New password is Winter2026, told her by phone', 'Must change at next sign-in: yes', 'She signed in at 10:47'], 1, 'Everybody who can read tickets can now read her password. Write that you reset it. Never write what it is.'),
      ],
      ask: { q: 'Why is documentation important in this job?', hits: ['The next person starts where you stopped', 'Patterns only show when tickets are readable', 'Proof of what was done and who agreed', 'Your own memory is not a system'] },
    },
    {
      id: 'desk-up',
      title: 'Passing it on',
      goal: 'escalate at the right moment, so that nobody has to ask you twice',
      steps: [
        read('Escalating is a skill', ['New people wait too long, because it feels like giving up. Then the user has lost three hours and the other team starts from nothing.', 'Good people know when they have reached the end of their road, and they hand over a map.']),
        read('Two directions', ['Sideways and up in knowledge: the network team, the server team, the vendor. They can do something you cannot.', 'Up in power: your team lead, the manager on duty. They can decide something you cannot, for example to wake somebody up.']),
        many('When do you pass it on?', ['You have no rights on that system', 'It smells like a security incident', 'You are stuck and the time box is over', 'More and more people report the same thing'], ['The caller is annoying', 'It is nearly lunch', 'You did not read the runbook yet'], 'A time box is a promise to yourself: twenty minutes, then I ask. Security is different. That goes up at once, without trying anything first.'),
        read('What goes with it', 'The other team should be able to start working, not start asking.', {
          show: note('Handover', { What: 'Exact symptom and error', Who: 'Who and how many, which site', When: 'Since when, and what changed around then', Tried: 'What you did and what came out', Need: 'What you want from them', Contact: 'How to reach the user, and until when' }),
        }),
        pick('Which handover would the network team love you for?', ['"3F, all 14 PCs, 169.254 addresses since 09:10, other floors fine. DHCP server answers ping. Switch 3F-SW1 lights all green. Can you look at the DHCP scope? Contact: Ramon, ext. 3132."', 'They can start in the first minute, and they know what is not worth trying.'], [
          ['"Network broken on 3F, please check asap."', 'They will call you and ask the five questions you should have answered.'],
          ['"User says internet slow."', 'Which user? How slow? Since when? Compared to what?'],
          ['"See attached screenshots (14)."', 'A picture book is not an explanation.'],
        ]),
        read('Warm and cold', ['A cold handover: you put the ticket in their queue and hope. Fine for normal things.', 'A warm handover: you call, tell the story in thirty seconds, and stay on the line until they have it. Do that for anything that is stopping people right now.']),
        pick('You passed it to the network team. What is still yours?', ['Telling the user what is happening and when they will hear something', 'For the user, you are IT. Until somebody else has spoken to them, they are waiting for you.'], [
          ['Nothing, it is their ticket now', 'The user does not know that team exists.'],
          ['Checking every five minutes if it is done', 'Kind, but let them work.'],
          ['Trying to fix it in parallel', 'Two people changing the same thing at the same time is how small outages become big.'],
        ]),
        read('One last sentence', ['When you ask for help, say what you think it is. "I think it is DHCP, because..." You will be wrong sometimes. You will also learn three times as fast.']),
      ],
      then: { drill: 'net' },
      ask: { q: 'Tell me about a time when you had to ask for help.', hits: ['What you had tried first', 'Why that was the right moment to stop', 'What you handed over', 'What you learned so you could do it yourself next time'] },
    },
    {
      id: 'desk-numbers',
      title: 'The numbers on the wall',
      goal: 'explain how a help desk is measured, and not be ruled by it',
      steps: [
        read('Somebody is counting', ['Most help desks have a screen with numbers. They are not there to scare you. They show if there are enough people, if the tools work, and where it hurts.', 'You should know them, because your boss does.']),
        words('The usual ones', {
          SLA: 'Service level agreement. What was promised: answer within 15 minutes, solve a P2 within 4 hours.',
          FCR: 'First contact resolution. Solved in the first call, no call back, no handover. Around 70 percent is common.',
          AHT: 'Average handle time. How long one contact takes, including the note.',
          CSAT: 'Customer satisfaction. The stars people give you afterwards.',
          MTTR: 'Mean time to resolve. From open to solved, on average.',
          Backlog: 'Open tickets that are piling up.',
          'Reopen rate': 'How many come back after you said they were done.',
        }),
        match('What does it tell you?', { FCR: 'Solved in the first contact', CSAT: 'Were people happy', AHT: 'Minutes per contact', Backlog: 'How much is waiting', 'Reopen rate': 'Fixes that did not hold' }, 'FCR and reopen rate belong together. The first is easy to fake, the second gives it away.'),
        pick('Your handle time is the lowest in the team. Your reopen rate is the highest. What does that say?', ['You close too early', 'Fast and wrong costs more than slow and right. One more minute, "please try it now", and the number fixes itself.'], [
          ['You are the best', 'You are the fastest. Not the same thing.'],
          ['The users are difficult', 'All of them, and only yours?'],
          ['The measurement is broken', 'Tempting, and rarely true.'],
        ]),
        read('The clock and the user', ['Two clocks run in most tickets: time until somebody answers, and time until it is solved. Users feel the first one most.', 'A quick "I have your ticket, I will call you at ten" costs you ten seconds and changes everything about the next two hours.']),
        pick('You cannot solve it within the promised time. When do you say so?', ['Before the time is over', 'An early warning is service. The same sentence ten minutes too late is an excuse.'], [
          ['When they ask', 'Then they have been waiting without knowing.'],
          ['Never, it makes us look bad', 'Silence makes you look worse.'],
          ['In the monthly report', 'They will have found out.'],
        ]),
        sort('Good for the number, or good for the user?', { 'Good for both': ['Have them test before you hang up', 'Write a note that others can search', 'Offer a workaround while you look for the cause'], 'Only good for the number': ['Close it and ask them to open a new one', 'Hang up at nine minutes and call back', 'Set it to Pending without a question'] }, 'Every team has somebody who plays the numbers. Everybody knows who it is.'),
      ],
      ask: { q: 'What does first contact resolution mean and why does it matter?', hits: ['Solved in the first call or chat', 'Saves the user time and the desk money', 'Do not force it: a wrong fix comes back', 'Good notes and a runbook raise it'] },
    },
    {
      id: 'desk-shift',
      title: 'A shift, start to end',
      goal: 'get through a day in the queue without losing a ticket or your temper',
      steps: [
        read('Before the first call', ['Ten quiet minutes at the start are worth an hour later. Check the status page and the team chat. Did something break last night? Is something being changed today?', 'Then look at your own open tickets. Who did you promise something for this morning?']),
        order('A good first half hour', ['Read the handover from the last shift', 'Check the status page for outages', 'Call back the people you promised to', 'Look for P1 and P2 in the queue', 'Take the next ticket in order'], 'Promises come before new things. A forgotten promise is the fastest way to a one star rating.'),
        read('One at a time, nearly', ['In chat you may have two or three people at once. That works, because there is waiting in it: a restart, a download, somebody looking for a cable.', 'On the phone it does not. When you talk to somebody, you talk to them.']),
        pick('A PC you are helping with restarts for four minutes. What do you do?', ['Set the ticket to waiting and answer the next chat', 'Never watch a loading bar. But tell the first person that you are still there.'], [
          ['Watch the progress bar', 'It does not go faster.'],
          ['Close the ticket, it will work', 'And if it does not?'],
          ['Start a second phone call', 'Both will hear that you are not listening.'],
        ]),
        read('Every company has a runbook', ['A knowledge base, a wiki, a folder with documents. Search it before you search the web. It knows your printers and the strange thing with the door system.', 'If you find a gap, fill it. Three steps and a title are enough.'], { tip: 'Ours has no spelling mistakes left. We were very bored one Christmas.' }),
        pick('The queue is long and everybody waits. What helps most?', ['Look for tickets that are the same thing', 'Twelve people without internet are not twelve tickets. They are one, with eleven copies. Link them, solve one, tell everybody.'], [
          ['Work faster', 'You will make mistakes, and they come back as tickets.'],
          ['Answer the friendly ones first', 'Human, and unfair.'],
          ['Switch the phone off', 'It gets quiet. Then it gets loud.'],
        ]),
        read('Handing over', 'Before you go home, somebody has to know what is still burning.', {
          show: chat(['You', 'Handover: P2 on 2F is fixed since 15:20, network team is watching it until 18:00.'], ['You', 'Cora gets her new laptop at 17:00, box is on the counter, ticket 4412.'], ['Late shift', 'Got it. Anything strange?'], ['You', 'Three calls about slow Teams since four. Could be nothing. Could be the start of something.']),
        }),
        read('And take your break', ['People who help people all day get empty. Drink something. Look out of a window, if you have one. After a bad call, stand up for a minute before you take the next.', 'The next person has done nothing to you.']),
        pick('Somebody just shouted at you for five minutes. What is the best next step?', ['Finish the note, take a short break, then the next call', 'The note first, while it is fresh. Then a moment for you, so that you do not carry it into the next call.'], [
          ['Take the next call at once', 'The next caller will hear the last one in your voice.'],
          ['Write down exactly what you think of them', 'In a ticket? Forever? No.'],
          ['Shout back at the next one', 'It does feel fair for a second.'],
        ]),
      ],
      ask: { q: 'How do you stay calm on a busy day?', hits: ['Sort by impact and urgency, then one after the other', 'Tell people when you will get to them', 'Look for repeats and link them', 'Ask for help early, and take the break'] },
    },
  ],
};
