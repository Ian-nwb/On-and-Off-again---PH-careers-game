import { type Course, chat, flow, many, match, note, order, pick, read, sort, spot, stack, table, term, type, words } from '../types';

export const ops: Course = {
  id: 'ops',
  stage: 4,
  title: 'The bigger picture',
  line: 'How an IT department breathes, and where you fit in',
  thing: 'server',
  color: '#94613f',
  lessons: [
    {
      id: 'ops-major',
      title: 'The day everything is down',
      goal: 'be useful in a major incident, even on your second week',
      steps: [
        read('It has its own rules', ['When something stops a lot of people at once, the normal queue is over. Somebody says: major incident. From then on there is one person who leads, one place to talk, and a clock.', 'It looks like chaos from the outside. Good teams make it look boring.']),
        read('Who does what', 'The names differ, the jobs do not.', {
          show: stack(['Incident lead', 'Decides and coordinates. Does not repair'], ['Technicians', 'Look for the cause and fix it'], ['Communication', 'Tells users and bosses, at fixed times'], ['Service desk', 'You: collects reports, links tickets, passes on patterns']),
        }),
        pick('Phones are ringing non-stop, forty tickets in ten minutes. What helps the lead most?', ['"All reports are from 2F and 3F, the first one at 09:04. 1F is fine. Mail is dead, files work."', 'You see the pattern because you hear everybody. The technicians only see their server.'], [
          ['"It is terrible, everybody is calling!"', 'They know.'],
          ['"Is it fixed yet?"', 'The one sentence that everybody else is already asking.'],
          ['Forty separate tickets to the network team', 'Link them. One parent, thirty-nine children.'],
        ]),
        order('A major incident, from your chair', ['Notice that the reports belong together', 'Raise it: call the lead or the person on duty', 'Link all tickets to one', 'Give every caller the same short message', 'Check with some of them when it is said to be fixed'], '"It is fixed" is a sentence from the server room. "I can work again" is a sentence from the user. You need both.'),
        read('The same sentence for everybody', 'Write it once, read it out forty times. People relax when everybody hears the same thing.', { show: chat(['You', 'We know about it. Mail is down on the second and third floor since nine. Files and Teams work. The next update comes at half past.']) }),
        spot('One line in the incident chat is not helpful. Which one?', ['09:12  Desk: 23 reports, all 2F and 3F, 1F fine', '09:15  Net: switch 2F-SW1 does not answer, going there', '09:16  Sales: WHEN IS THIS DONE???', '09:31  Lead: power supply of the switch is dead, spare is on its way, back at about 10:00'], 2, 'Keep people like that out of the technical chat, and give them their own updates. That is a job for communication, or for you.'),
        read('And then the note', 'Everybody goes for coffee. Somebody writes the timeline. If it is you, people will remember it for a long time.', {
          show: note('Timeline', { '09:04': 'First report: mail down, 2F', '09:09': 'Major incident declared, lead: Mags', '09:15': 'Switch 2F-SW1 does not answer', '09:31': 'Cause: power supply of the switch', '10:02': 'Switch replaced, 2F and 3F confirm', '10:30': 'Closed. Follow-up: order a second power supply' }),
        }),
      ],
      ask: { q: 'What is your role in a major incident?', hits: ['See the pattern, raise it early', 'Link tickets, one clear message', 'Leave the lead and technicians in peace', 'Confirm with users, help with the timeline'] },
    },
    {
      id: 'ops-change',
      title: 'Why nobody touches it on Friday',
      goal: 'explain change management without yawning',
      steps: [
        read('Things break when people change them', ['Ask any admin what caused their worst day. It was hardly ever a hacker. It was a small change that somebody made quickly.', 'So changes are written down before they happen: what, why, when, who agreed, how to go back.']),
        words('Three kinds', {
          'Standard change': 'Small, safe, done a hundred times. Approved in advance: a new user, a normal driver.',
          'Normal change': 'Needs a plan and an approval: a new version of the mail system.',
          'Emergency change': 'It burns, and we act now. The paperwork comes afterwards, but it comes.',
          'Change window': 'The time in which changes may be made. Often at night or on weekends.',
          'Rollback plan': 'How to get back to how it was.',
          CAB: 'Change advisory board: the people who look at the big ones.',
        }),
        sort('Which kind?', { Standard: ['Unlock an account', 'Set up a prepared laptop', 'Replace toner'], Normal: ['Move all mailboxes to a new server', 'New firewall rules for a branch'], Emergency: ['Patch a hole that is being attacked right now', 'Replace the burning switch'] }, 'If you do it every week with a checklist, it is standard. If you have to think about how to undo it, it is not.'),
        pick('What is the most important part of a change plan?', ['How to go back, and how long that takes', 'Everybody plans for success. The plan for failure decides if it is a story or a disaster.'], [
          ['The title', 'It should be short.'],
          ['The cost', 'It matters to somebody.'],
          ['Who is to blame', 'If you need that line, something else is wrong.'],
        ]),
        read('Your part', ['You will not plan many changes in the first year. But you will hear the results. On Monday, look at what was changed on the weekend. Then the third call about the same thing takes you ten seconds.', 'Ask your team: "Where is the change calendar?" People will be impressed that you know there is one.']),
        pick('Monday, 08:10. Two people cannot open the accounting app. The change calendar says: "Sunday, new version of accounting app." What do you do?', ['Tell the person who made the change, with both cases', 'Two is enough. They can still go back while only a few people have noticed.'], [
          ['Reinstall the app on both PCs', 'You will be doing that all day.'],
          ['Wait for ten more', 'They are on their way.'],
          ['Blame Sunday', 'Fair, but not a fix.'],
        ]),
        order('A safe small change', ['Say what you will do and why', 'Check how it is now, take a copy', 'Do it for one person first', 'Test', 'Do it for the rest', 'Write it down'], 'One first. The first one is allowed to go wrong.'),
      ],
      ask: { q: 'Why do companies use change management?', hits: ['Most outages follow a change', 'Plan, approval, time window, rollback', 'Standard, normal, emergency', 'Service desk checks the calendar when tickets spike'] },
    },
    {
      id: 'ops-servers',
      title: 'What all those servers do',
      goal: 'know which server to blame, by its name',
      steps: [
        read('Server is a job, not a size', ['A server is a computer that waits for questions and answers them. It can be a big box in a rack, or a virtual one that shares the box with twenty others.', 'They mostly do one job each. If you know the jobs, you know who to call.']),
        match('Who does it?', { 'Domain controller': 'Checks who you are', 'File server': 'Keeps shared folders', 'Print server': 'Runs the queues', 'DHCP server': 'Hands out addresses', 'DNS server': 'Knows the names', 'Database server': 'Holds the data behind the apps', 'Web server': 'Delivers pages' }, 'Names help: dc01, files01, print01. If a company names its servers after planets, ask for the list.'),
        pick('Everybody is signed in and can use the web, but nobody can open the S: drive. Which server?', ['The file server', 'Sign-in works: domain controller fine. Web works: network and DNS fine. What is left has the folders on it.'], [
          ['The domain controller', 'It let everybody in this morning.'],
          ['The DHCP server', 'Everybody has an address.'],
          ['The web server', 'Nobody complained about pages.'],
        ]),
        pick('People who are signed in can work. People who come now cannot sign in at all. Which one?', ['The domain controller', 'The early ones still have their tickets. The late ones do not get one. That is why it is important to ask "since when are you signed in?"'], [
          ['The file server', 'It only shows up after signing in.'],
          ['The print server', 'Nobody needs a printer to sign in. Yet.'],
          ['The monitors', 'All of the late ones?'],
        ]),
        read('Never alone', ['Important things exist twice: two domain controllers, two disks, two power supplies, two lines to the internet. If one dies, the other goes on, and users notice nothing.', 'It is called redundancy. And it is why a red light on a server is not urgent for the users, but very urgent for the admin: now there is only one left.']),
        read('Watching machines', ['Monitoring asks every server every minute: are you okay? If one does not answer, somebody gets a message. Good monitoring calls you before the users do.', 'It has an ugly side. If it cries wolf fifty times a day, nobody looks any more.']),
        type('Is files01 alive? Ask it from your command line.', ['ping files01'], 'And if it does not answer, that is not proof. Look at the monitoring, or ask a colleague if they can open a folder.', { hint: 'Four letters, and the name', out: ['Reply from 10.20.0.30: bytes=32 time=1ms TTL=127'] }),
        sort('Do it, or leave it alone?', { 'Fine for you': ['Ping it', 'Look at the monitoring page', 'Tell the owner what users report'], 'Leave it to the owner': ['Restart it', 'Free up space by deleting logs', 'Install updates'] }, 'A server has an owner, like a dog. You may look at it. You ask before you touch it.'),
      ],
      ask: { q: 'What kinds of servers do you know and what do they do?', hits: ['Domain controller, file, print, DNS, DHCP, web, database', 'A symptom for each one', 'Virtual servers', 'You do not restart them without the owner'] },
    },
    {
      id: 'ops-other',
      title: 'Mac and Linux, survival kit',
      goal: 'help a Mac user and survive ten minutes on Linux',
      steps: [
        read('Same problems, other names', ['A Mac also needs an address, a name server, memory and a restart. You know the questions already. You only need to know where the things are.']),
        read('Where is it on a Mac?', 'Cmd + Space opens the search. Type what you want.', {
          show: table(['Windows', 'macOS'], ['Settings', 'System Settings'], ['Task Manager', 'Activity Monitor'], ['End task', 'Cmd + Option + Esc'], ['File Explorer', 'Finder'], ['Command prompt', 'Terminal'], ['Screenshot of an area', 'Cmd + Shift + 4'], ['Lock the screen', 'Ctrl + Cmd + Q']),
        }),
        match('Find the twin', { 'Task Manager': 'Activity Monitor', 'Ctrl + Shift + Esc': 'Cmd + Option + Esc', 'File Explorer': 'Finder', BitLocker: 'FileVault', 'System Restore': 'Time Machine, nearly' }, 'Time Machine is a real backup of everything, by the hour. In this case the Mac wins.'),
        pick('A program on a Mac hangs. What do you tell the user?', ['"Press Command, Option and Escape together, choose the program, Force Quit."', 'Works even if the program does not react at all.'], [
          ['"Ctrl, Alt, Delete."', 'They will look for Alt for a while. It says Option.'],
          ['"Pull the plug."', 'It has a battery.'],
          ['"I do not do Macs."', 'You do now.'],
        ]),
        read('Linux', ['Most of the internet runs on it. You will meet it on servers and in small boxes, usually as a text window. Nothing in there bites, as long as you only read.', 'Capital letters matter: File and file are two different things.'], {
          show: table(['Command', 'Does'], ['pwd', 'Where am I?'], ['ls -l', 'What is in here?'], ['cd /var/log', 'Go there'], ['cat notes.txt', 'Show the file'], ['tail -f syslog', 'Watch the end of a log, live'], ['grep error syslog', 'Only lines with "error"'], ['ip a', 'My addresses'], ['sudo', 'Do this as administrator']),
        }),
        match('Same thing on Linux', { 'dir': 'ls', 'type': 'cat', 'ipconfig': 'ip a', 'tasklist': 'ps aux', 'findstr': 'grep' }, 'The ideas are fifty years old and the same everywhere. Only the words are shorter.'),
        type('Show only the lines with "failed" from auth.log.', ['grep failed auth.log', 'grep "failed" auth.log', "grep 'failed' auth.log", 'grep -i failed auth.log'], 'Add -i and it ignores capital letters. This one command is why Linux people always look so relaxed.', { prompt: 'you@web01:~$ ', hint: 'grep, then the word, then the file', out: ['Dec 24 02:11:07 web01 sshd: Failed password for root from 203.0.113.9', 'Dec 24 02:11:09 web01 sshd: Failed password for root from 203.0.113.9'] }),
        pick('Somebody online says: run "sudo rm -rf /" to speed up Linux. What does it do?', ['It deletes everything', 'sudo: as administrator. rm: remove. -rf: everything inside, without asking. /: from the top. It is the oldest cruel joke there is.'], [
          ['It cleans up', 'Very thoroughly.'],
          ['It restarts faster', 'It will not restart at all.'],
          ['It is a game', 'With one player, and he loses.'],
        ]),
      ],
      ask: { q: 'Have you supported Macs or used Linux?', hits: ['Honest answer with an example', 'Same method: scope, layers, logs', 'Two or three tools or commands', 'Willing to learn, and how you do it'] },
    },
    {
      id: 'ops-script',
      title: 'Let the computer do it',
      goal: 'spot work that a script should do, and read a small one',
      steps: [
        read('Lazy in a good way', ['If you do the same thing for the tenth time, stop. Somebody has written a script for it, or you can.', 'A script is a list of commands in a file. The computer does them one after the other, at three in the morning, without typing mistakes.']),
        read('A small one', 'You can read it already.', {
          show: term('# Which PCs have less than 10 GB free?', '$pcs = Get-Content C:\\Lists\\pcs.txt', 'foreach ($pc in $pcs) {', '  $disk = Get-CimInstance Win32_LogicalDisk `', '    -ComputerName $pc -Filter "DeviceID=\'C:\'"', '  if ($disk.FreeSpace -lt 10GB) {', '    "$pc is nearly full"', '  }', '}'),
        }),
        match('Read the pieces', { '$pcs': 'A variable, a box with something in it', foreach: 'Do this for every one of them', 'if': 'Only when this is true', '#': 'A comment for humans', '-lt': 'Less than' }, 'Variables, loops, conditions. That is all programming is, in the end. The rest is patience.'),
        pick('What does that script do?', ['It looks at every PC in a list and tells which disks are nearly full', 'It only looks and changes nothing. That is the kind of script to start with.'], [
          ['It deletes files on full PCs', 'Where do you see a Remove?'],
          ['It restarts 10 PCs', '10GB is the limit, not a number of PCs.'],
          ['It buys new disks', 'One day.'],
        ]),
        sort('Script it, or do it by hand?', { 'Good for a script': ['Create twenty accounts from a table', 'Check a hundred PCs every morning', 'Rename four hundred files'], 'Better by hand': ['Calm down Dennis', 'One broken headset', 'Decide who may see the payroll folder'] }, 'Many times, always the same, no judgement: machine. Once, different every time, or people: you.'),
        read('File endings', 'You will see them in attachments, too. All of these can do something to a PC.', { show: table(['Ending', 'Language'], ['.ps1', 'PowerShell'], ['.bat .cmd', 'Old Windows command files'], ['.vbs', 'VBScript, being retired'], ['.py', 'Python'], ['.sh', 'Linux and macOS shell'], ['.js', 'JavaScript']) }),
        many('What do you check before you run a script that somebody gave you?', ['What every line does', 'Where it runs, on one PC or on all', 'If it can be undone', 'If your team knows about it'], ['How long it is', 'If it has a nice name'], 'If nobody can explain a line, it does not run.'),
        read('AI as a helper', ['An AI tool can write you a script in ten seconds. It can also invent a command that does not exist, or one that does something else. Treat it like a clever new colleague: check everything, test on one PC, never paste secrets.', 'The person who runs it is responsible. That is you.']),
      ],
      then: { mission: 'psfirst' },
      ask: { q: 'Have you automated something?', hits: ['What it was and how often it came up', 'What the script did, in one or two sentences', 'How you tested it safely', 'Time saved'] },
    },
    {
      id: 'ops-kb',
      title: 'Write it once',
      goal: 'write a help article that people really use',
      steps: [
        read('Your best tickets are the ones that never come', ['Every good article is a colleague who works at night, does not get tired and never gets impatient. If fifty people a month ask how to connect to the printer, one page can answer all fifty.', 'It is called shift left: from the expert to you, from you to the user.']),
        order('Build an article', ['A title in the words of the user', 'When does this help?', 'Steps, one action each', 'What you should see at the end', 'What to do if it does not work'], 'The last one is the part that is always missing. "If that does not help, call 1000" is enough.'),
        spot('Which title will be found?', ['Procedure 14b: peripheral output device mapping', 'Printer documentation (new) (final)', 'I cannot print: how to add the printer on your floor', 'PRN-FAQ-2024'], 2, 'People search with their words, not with yours. "I cannot print" is what they type.'),
        pick('Which step is written well?', ['"Click the blue button Connect. A small window opens."', 'One action, and what happens then. They know that they are still on the right path.'], [
          ['"Connect to the VPN and open the drive and check if the files are there."', 'Three steps in one trench coat.'],
          ['"The connection has to be established."', 'By whom?'],
          ['"Simply configure the client."', 'Simply!'],
        ]),
        read('Screenshots', ['One picture with a red frame around the button says more than a paragraph. But pictures get old faster than text. Use them where people get lost, and not for every click.', 'And check that there is nobody\'s name in it.']),
        many('What keeps a knowledge base alive?', ['A date and an owner on every page', 'Fix it when you notice a mistake', 'Delete what is wrong or old'], ['As many pages as possible', 'Only one person may write', 'Long introductions'], 'An old wrong page is worse than none, because people believe it.'),
        read('Your first article', ['In your first month you see what nobody else sees any more: everything that is not explained. Write it down. Ask "why do we do it like this?", and write down the answer as well.', 'New people are the best authors, because they still remember what it was like not to know.']),
      ],
      ask: { q: 'How would you reduce the number of repeating tickets?', hits: ['Find the repeats in the ticket data', 'Fix the cause where possible', 'Article or self-service for the rest', 'Check if the number really went down'] },
    },
    {
      id: 'ops-days',
      title: 'Vendors, sites and night shifts',
      goal: 'work with people you will never see',
      steps: [
        read('Calling somebody else\'s help desk', ['Sometimes you are the user. The internet provider, the printer company, Microsoft. Now you find out what a good caller sounds like.', 'Have everything ready before you call: contract number, serial number, what you tried, since when, and how to reach you.']),
        order('A good call to a vendor', ['Contract and serial number ready', 'Say how many people are affected', 'Tell what you have already tried', 'Ask for a ticket number and a time', 'Write name, time and number into your ticket'], 'If you say at the start "I have restarted it, swapped the cable and tested with another PC", you skip the first ten minutes.'),
        read('Follow the sun', ['Big companies have help desks in Manila, Cracow and Costa Rica, and hand over to each other. So there is always somebody awake, and your note has to work without you.', 'Many first jobs in the Philippines are like that: customers in America or Australia, and your working day is their day.']),
        pick('Your shift ends, and a P2 is still open. The next team is on another continent. What do you do?', ['Write a full handover, and stay until somebody there has taken it', 'Two more minutes. Otherwise it lies there for eight hours, and in the morning it is a P1.'], [
          ['Leave, the ticket is in the system', 'And who looks at it?'],
          ['Take it home', 'You need sleep, and they need somebody.'],
          ['Set it to Pending', 'Pending for what?'],
        ]),
        match('What does it mean?', { 'EOD': 'By the end of the day. Ask whose day', 'ETA': 'When do you think it will be done', 'WFH': 'Works from home', 'OOO': 'Out of office', 'RCA': 'Root cause analysis: why it happened', 'POC': 'Person to talk to, or a small test' }, 'With several time zones, write the zone: "17:00 Manila time". It saves a fight a week.'),
        read('Living with shifts', ['Night shift is hard, and it can be done. Dark room, same sleeping time, no coffee in the last third of the shift, and tell your family when you sleep.', 'Tell your lead early when it gets too much. People who say so stay longer than people who do not.']),
        sort('Polite in every culture?', { 'Works everywhere': ['Say thank you for waiting', 'Short sentences without slang', 'Repeat the time with the time zone'], 'Careful': ['Jokes about politics or religion', 'First name without asking', 'Reading silence as a yes'] }, 'In some places "yes" means "I heard you", not "I agree". So ask: "Could you tell me what you see now?"'),
      ],
      ask: { q: 'Are you willing to work in shifts?', hits: ['Be honest about what is possible for you', 'How you keep healthy and awake', 'Handover quality between shifts', 'Ask how the rota is planned'] },
    },
  ],
};
