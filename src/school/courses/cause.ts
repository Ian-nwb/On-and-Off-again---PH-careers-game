import { type Course, chat, flow, many, match, note, order, pick, read, sort, spot, stack, table, term, words } from '../types';

export const cause: Course = {
  id: 'cause',
  stage: 1,
  title: 'Finding the cause',
  line: 'A method, so that you never just guess',
  thing: 'gear',
  color: '#94613f',
  lessons: [
    {
      id: 'cause-six',
      title: 'Six steps',
      goal: 'work through any problem, including ones you have never seen',
      steps: [
        read('You do not have to know the answer', ['That is the secret of this job. Nobody knows all the answers. Good technicians have a way of getting to them.', 'The one below is from CompTIA, the people behind the A+ certificate. Every interviewer knows it.'], {
          show: stack(['1 Identify', 'What exactly is wrong? Ask, look, ask again'], ['2 Theory', 'What could be the reason? Start with the obvious'], ['3 Test', 'Is the theory right? If not, next theory'], ['4 Plan and act', 'Fix it, and know what else it touches'], ['5 Verify', 'The user tries it. Does everything else still work?'], ['6 Document', 'Write down what it was and what you did']),
        }),
        order('The six steps in order', ['Identify the problem', 'Think of a likely cause', 'Test that idea', 'Make a plan and fix it', 'Check that everything works', 'Write it down'], 'If you only remember two: identify comes first, and writing it down is part of the fix.'),
        read('Let us run it once', 'Ramon: "I cannot print." Watch the steps.', {
          show: chat(['You', 'What happens when you print? (1)'], ['Ramon', 'Nothing. No error either.'], ['You', 'Does it work for the others up there? (1)'], ['Ramon', 'Nina just printed.'], ['You', 'So the printer is fine. Maybe your PC sends it somewhere else. (2) Which printer name does it show? (3)'], ['Ramon', 'Microsoft Print to PDF.'], ['You', 'There it is. Pick Gerald instead. (4) Try one page, please. (5)']),
        }),
        pick('In that call, which question cut the problem in half?', ['"Does it work for the others up there?"', 'One answer, and the printer, the server and the network were all off the list.'], [
          ['"What happens when you print?"', 'Important, but it did not rule anything out yet.'],
          ['"Which printer name does it show?"', 'That one proved the theory. The halving happened before.'],
        ]),
        read('Start with the boring theory', ['Doctors say: when you hear hooves, think of horses, not zebras. Loose cable. Caps Lock. Wrong printer. Not connected. Not switched on.', 'It feels silly to ask. It is right so often that it would be silly not to.']),
        many('Which are good first theories for "my screen is black"?', ['The monitor is off or in standby', 'The cable is loose', 'It is set to another input'], ['The graphics card has died', 'A hacker has turned it off', 'The motherboard has a design flaw'], 'Cheap, quick and likely comes first. Expensive, slow and rare comes last.'),
        pick('Your theory was wrong. What now?', ['Good, one less. Next theory', 'A wrong theory that you tested is progress. A wrong theory that you believe in is a lost afternoon.'], [
          ['Try the same thing again, harder', 'It will be wrong again.'],
          ['Reinstall Windows', 'That is not a theory. That is giving up with extra steps.'],
          ['Tell the user it cannot be fixed', 'You have tested one idea.'],
        ]),
      ],
      ask: { q: 'How do you troubleshoot a problem you have never seen before?', hits: ['Identify, theory, test, fix, verify, document', 'Ask what changed and who else has it', 'Simple causes first, one change at a time', 'Say when you would escalate'] },
    },
    {
      id: 'cause-ask',
      title: 'Questions that cut in half',
      goal: 'ask five questions that solve most tickets',
      steps: [
        read('People tell you what they noticed', ['"The internet is broken" can mean: one website, the Wi-Fi, a cable, the browser, the whole building, or the mouse.', 'They are not lying and they are not stupid. They describe what they see. Your questions turn that into something you can work with.']),
        read('The big five', 'Learn these by heart. Say them in your own words.', {
          show: stack(['What', 'What exactly happens? What does the message say, word for word?'], ['Who', 'Only you, or others too?'], ['When', 'Since when? Always, or sometimes?'], ['Where', 'One app, one website, one place, or everything?'], ['Change', 'What was different right before? New password, update, desk, cable?']),
        }),
        sort('Which question does this answer?', { Who: ['Nina has it too', 'My neighbour can print'], When: ['Since the update last night', 'Every day around noon'], Where: ['Only in Excel', 'Only in meeting room 2'] }, 'Who tells you if you look at a person or at a system. When points at the trigger. Where points at the part.'),
        pick('"Every day around noon the Wi-Fi in the kitchen gets terrible." What is your best guess?', ['The microwave', 'Microwave ovens leak on 2.4 GHz, the same band as older Wi-Fi. The time and the place gave it away.'], [
          ['The router restarts at noon', 'Possible, but then it would hit everybody, not the kitchen.'],
          ['Too many people eat', 'Closer than you think, and still not the reason.'],
          ['A virus that sleeps in the morning', 'Zebras.'],
        ]),
        read('What changed?', ['Things that work do not stop by themselves very often. Something was different. But people will say "nothing", because they do not think of it as a change.', 'So offer them choices: "New password? Update last night? Moved the desk? Somebody cleaned here?"'], { tip: 'The cleaner is innocent most of the time. The vacuum cleaner is not.' }),
        pick('A user says "I did not change anything". How do you go on?', ['"Sure. Did Windows ask for a restart lately, or did you get a new password?"', 'No blame, and two easy things to say yes to.'], [
          ['"You must have done something."', 'Now it is an argument.'],
          ['"Okay, then it cannot be a change."', 'It nearly always is. They just do not know about it.'],
          ['"Are you sure? Really?"', 'It sounds like a police interview.'],
        ]),
        read('Open first, closed later', ['Open questions let people talk: "What happens when you try?" Closed ones have a yes or a no: "Is the light on?"', 'Start open, to hear the story. Then go closed, to pin it down. And let them finish. The useful part is usually in the last sentence.']),
        match('Open or closed?', { 'What do you see now?': 'Open', 'Is the green light on?': 'Closed', 'What were you doing when it happened?': 'Open, about the trigger', 'Does it happen in Edge too?': 'Closed, about the place' }, 'If somebody talks for ten minutes, close. If somebody says only yes and no, open.'),
        read('Repeat it back', ['Before you start fixing, say it in one sentence: "So Outlook works on your phone, but on the laptop it asks for the password since this morning. Right?"', 'Half of the time they will add the one detail that solves it.']),
      ],
      then: { drill: 'net' },
      ask: { q: 'What questions do you ask when a user says "the internet is down"?', hits: ['What exactly do you see, which site or app', 'Only you or others as well', 'Since when, what changed', 'Wi-Fi or cable, other device on the same network'] },
    },
    {
      id: 'cause-one',
      title: 'One change at a time',
      goal: 'test an idea without making things worse',
      steps: [
        read('Three changes and one success', ['You update the driver, change the cable and restart. It works. Wonderful. What was it?', 'You have no idea. So you cannot tell the user, cannot write it down, and cannot fix it for the next person. Change one thing, test, then the next.']),
        order('How to test one idea', ['Note how it is now', 'Change one thing', 'Test it', 'If it did not help, put it back', 'Try the next idea'], 'Putting it back is the step everybody skips. Then three half-changes pile up and a new problem is born.'),
        pick('You turned off the firewall to see if that is the reason. It is not. What now?', ['Turn it back on right now', 'A test that stays is a hole. Six months later somebody finds a PC without a firewall, and your name in the ticket.'], [
          ['Leave it, it does not hurt', 'It does, just not today.'],
          ['Leave it and write a note', 'Better, and still an open door.'],
          ['Turn off the antivirus too', 'Now you have two holes and no answer.'],
        ]),
        read('Swap it', ['The fastest test of all: swap a part with one that works. Other cable. Other port. Other user on this PC. This user on another PC.', 'If the problem moves with the part, you found the part.'], {
          show: table(['Swap', 'If the problem moves along'], ['The cable', 'The cable is broken'], ['Same user, other PC', 'It is the account'], ['Other user, same PC', 'If it is gone, it is the first user\'s profile'], ['Same PC, other network', 'If it is gone, it is the network']),
        }),
        pick('Bea cannot open Photoshop on her PC. A colleague signs in on the same PC and it opens. What does that tell you?', ["The program is fine. Something in Bea's profile is wrong", 'Same machine, other person, no problem. So it is not the installation, not the hardware, not the licence server.'], [
          ['The PC is broken', 'It just worked for somebody else.'],
          ['The licence has expired', 'Then it would fail for the colleague too, in most cases.'],
          ['Bea is doing it wrong', 'Opening a program is hard to do wrong.'],
        ]),
        pick('And if she signs in on another PC and it fails there too?', ['Then it follows the person: account, licence or a setting that travels with her', 'Two swaps, and you know more than after an hour of clicking around.'], [
          ['Then both PCs are broken', 'Two at once, only for her? Hooves, not zebras.'],
          ['Then it is the network', 'Other programs work fine.'],
        ]),
        read('Can I undo this?', ['Before every change, ask yourself that question. Rename a folder instead of deleting it. Export a setting before you change it. Take a photo of the cables before you pull one.', 'If the answer is no, stop and ask somebody.'], { tip: 'Rename to something.old. It has saved me more often than any backup.' }),
        many('Which of these can you easily undo?', ['Rename a folder to profile.old', 'Unplug a cable after taking a photo', 'Turn off a start-up app'], ['Delete the user profile', 'Format the disk', 'Reset the phone to factory settings'], 'The first three have a way back. The others only have a backup, if you are lucky.'),
      ],
      ask: { q: 'Why is it important to change only one thing at a time?', hits: ['Otherwise you do not know what helped', 'You cannot document or repeat the fix', 'Side effects pile up', 'Always undo what did not help'] },
    },
    {
      id: 'cause-layers',
      title: 'Bottom to top',
      goal: 'pick a place to start, instead of clicking around',
      steps: [
        read('Everything stands on something', ['A web page needs a browser. The browser needs a name to become an address. The address needs a network. The network needs a cable. The cable needs to be in.', 'If a lower floor is missing, it is no use painting the upper one.'], {
          show: stack(['App', 'Does only this program fail?'], ['Sign-in', 'Does it know who you are?'], ['Name', 'Can it find the server by name?'], ['Address', 'Does the PC have a proper IP address?'], ['Link', 'Cable in, Wi-Fi connected, light on?']),
        }),
        read('Three ways to walk', ['Bottom up: start with power and cable. Good when nothing works at all.', 'Top down: start with the app. Good when everything else works.', 'Middle out: test the middle first. If that works, the problem is above. If not, below. One test, half the building gone.']),
        pick('Everything works except one website. Where do you start?', ['At the top, with the browser and that website', 'If other pages open, then cable, address and names are all fine. No need to crawl under the desk.'], [
          ['With the network cable', 'It is carrying all those other pages right now.'],
          ['With the router', 'Same.'],
          ['With a new laptop', 'A brave plan.'],
        ]),
        pick('Nothing works: no web, no mail, no shared drive. Where do you start?', ['At the bottom, with the cable or the Wi-Fi', 'When everything on the upper floors is dark, look at the ground floor.'], [
          ['With Outlook', 'It is one of the victims, not the cause.'],
          ['With the browser cache', 'That explains one page, not everything.'],
          ['With the password', 'You would get an error about a password.'],
        ]),
        flow(
          'One ping in the middle',
          [
            ['pc', 'pc', 'PC', 6, 50],
            ['gw', 'router', 'Gateway', 50, 50],
            ['web', 'web', 'Website', 94, 50],
          ],
          'pc-gw gw-web pc-web',
          [
            ['pc>gw', 'ping', 'Ping the gateway, which is the way out of your network. It is right in the middle.'],
            ['gw>pc', 'reply', 'It answers. So cable, port and address are fine. Everything below is done, and you never touched it.', 'ok'],
            ['pc>web', 'by name', 'Now try something further out, by name.'],
            ['web>pc', 'not found', 'No answer. So the trouble is between here and there: names, the line, or the website.', 'bad'],
          ],
        ),
        sort('Where would you begin?', { 'Bottom up': ['PC is completely dead', 'No network at all, and the light on the port is off'], 'Top down': ['Only Excel crashes', 'One web app says "access denied"'] }, 'Total silence: start at the plug. One picky program: start with the program.'),
        read('Say it out loud', ['When you are stuck, tell somebody what you know in order, from the cable to the app. Or tell a rubber duck. Many programmers have one on the desk for exactly that.', 'Halfway through the sentence you will hear the floor you skipped.']),
      ],
      then: { drill: 'net', mission: 'halves' },
    },
    {
      id: 'cause-errors',
      title: 'Read the message',
      goal: 'take an error message apart and find the answer in a minute',
      steps: [
        read('Nobody reads them', ['People click error messages away faster than cookie banners. Then they call and say "there was a message". Your superpower is reading the message.', 'Ask them to do it again and to read it out, or to press Win + Shift + S and send you the picture.']),
        read('What is in it', 'Most messages have three parts: what failed, why, and a code. The code is what you search for.', { show: { k: 'dialog', title: 'Network Error', text: 'Windows cannot access \\\\files01\\finance\n\nError code: 0x80070035\nThe network path was not found.', buttons: ['Diagnose', 'Cancel'] } }),
        pick('What does this one tell you?', ['The PC could not find the server or the path at all', '"Path was not found" is about finding, not about permission. So check the name, the network and the VPN, not the rights.'], [
          ['The user has no permission', 'Then it would say "Access is denied".'],
          ['The file is damaged', 'It never got as far as a file.'],
          ['The disk is full', 'That is another message.'],
        ]),
        match('Messages you will meet every week', { 'Access is denied': 'It is there, but you may not', 'The path was not found': 'It cannot even find it', 'The trust relationship failed': 'PC and domain no longer know each other', 'No signal': 'The monitor gets no picture', 'Your organization requires...': 'A company rule blocks it' }, 'Two families: "I cannot find it" and "I am not allowed". They have completely different fixes, so listen for which one it is.'),
        order('How to search well', ['Copy the exact code or sentence', 'Take out names that only you have', 'Add the program and the version', 'Read the maker\'s own page first', 'Then forums, and check the date'], 'Put the sentence in quotation marks to find exactly those words. Never paste passwords, names of colleagues or internal server names into a search.'),
        pick('You find a forum answer from 2014: "Delete this key in the registry." What do you do?', ['Look for a newer or official source, and never run what you do not understand', 'That was for another Windows. If you do not know what a command does, it does not run on a user\'s PC.'], [
          ['Do it, it has 200 likes', 'From people with Windows 7.'],
          ['Do it on the user\'s PC first, to see', 'That is the one place where you do not experiment.'],
          ['Ignore everything on the internet', 'Then you would have to know everything yourself.'],
        ]),
        read('Windows keeps a diary', ['Event Viewer writes down what went wrong, with a time. Reliability Monitor shows the same as a calendar with red crosses, which is much easier to read.', 'Search the Start menu for "reliability". You will love it.']),
        spot('Outlook crashed at 10:14. Which line is about it?', ['09:58  Information  Windows Update: installation started', '10:02  Warning      Disk C: 11 % free', '10:14  Error        Application Error: OUTLOOK.EXE, module printaddin.dll', '10:31  Information  Service Print Spooler entered the running state'], 2, 'Time first, then the name. And look at the module: an add-in called printaddin.dll. You have a theory.'),
      ],
      ask: { q: 'A user has an error you have never seen. What do you do?', hits: ['Get the exact text or a screenshot', 'Check the knowledge base, then the vendor, then the web', 'Compare the time with the event log', 'Test on one device, write down what worked'] },
    },
    {
      id: 'cause-stop',
      title: 'When to stop',
      goal: 'tell a fix from a workaround, and know when to let go',
      steps: [
        read('Set a timer', ['There is no bravery medal for three hours on one ticket. Give yourself a time box. Twenty minutes on a normal ticket. Five if a whole team is stopped.', 'When it rings and you have no strong theory, ask somebody.']),
        words('Three words that sound alike', {
          Symptom: 'What the user sees. Outlook will not open.',
          Workaround: 'A way to keep working. Use Outlook in the browser for now.',
          'Root cause': 'Why it really happened. A broken add-in loads at every start.',
          Fix: 'Removes the root cause. The add-in is gone, and so are the crashes.',
        }),
        sort('Fix or workaround?', { Workaround: ['Restart it every morning', 'Print to the other floor', 'Use the web version for today'], Fix: ['Replace the swollen battery', 'Remove the broken add-in', 'Give the PC the right DNS server'] }, 'Both are fine. Only write down which one it was, so that somebody comes back for the cause.'),
        pick('An app crashes every morning. A restart helps until the next day. What do you do with the ticket?', ['Give them the workaround, and keep looking for the cause', 'The user can work, and you have time. Closing it now means the same call tomorrow at nine.'], [
          ['Close it, restart helps', 'For how many mornings?'],
          ['Tell them to live with it', 'People do. And then they tell everybody what IT is like.'],
          ['Reinstall Windows today', 'Maybe one day. First look at what crashes.'],
        ]),
        read('Ask why, a few times', 'The printer stopped. Why? Queue was stuck. Why? One file was damaged. Why? It came from the old scanner app. Now you can fix something that matters.', {
          show: term('Fe cannot print', '  because the queue is stuck', '    because one PDF is damaged', '      because the scanner app writes bad PDFs', '        because it was never updated'),
        }),
        pick('How do you know that it is really fixed?', ['The user does what failed before, and it works', 'Not "it should work now". They try it, you wait, they say yes. Then you write it down.'], [
          ['The error is gone from your screen', 'It was never on your screen.'],
          ['You are sure', 'We are all sure. All the time.'],
          ['Nobody has called back', 'Maybe they have given up.'],
        ]),
        read('And if nothing helps', 'Then the last good thing you can do is a note that makes the next person fast.', {
          show: note('Not solved, but not wasted', { Symptom: 'Excel closes without a message when opening budget.xlsx', Scope: 'Only Ramon, only this file, since the update on Tuesday', 'Not the cause': 'Add-ins (safe mode, same crash), profile (new one, same crash)', 'Next idea': 'File from yesterday\'s backup opens fine, so compare the two' }),
        }),
        many('What are good reasons to stop and hand over?', ['The time box is over and you have no new theory', 'You would have to change something you do not understand', 'It could be a security incident'], ['The user is boring', 'You are nearly there and it is fun', 'It is a printer'], 'Fun is a warning sign as well. If you catch yourself exploring instead of helping, look at the clock.'),
      ],
      ask: { q: 'What is a root cause, and why not just use the workaround?', hits: ['Symptom, workaround, root cause, fix', 'Workaround gets people working now', 'Without the cause it returns, and it costs every time', 'Problem ticket if it hits many'] },
    },
  ],
};
