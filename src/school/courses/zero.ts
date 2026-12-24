import { type Course, bars, dialog, flow, many, match, order, parts, pick, read, sort, spot, stack, table, talk, term, things, words } from '../types';

export const zero: Course = {
  id: 'zero',
  stage: 0,
  title: 'Computers from zero',
  line: 'What it is, what is in it, and why turning it off helps',
  thing: 'pc',
  color: '#2f6bff',
  lessons: [
    {
      id: 'zero-what',
      title: 'What a computer is',
      goal: 'say what a computer does, and find out which part of it went quiet',
      steps: [
        read('It takes something in and gives something back', ['Forget everything complicated for a minute. A computer does four jobs, and only four. Your phone, a cash machine and a rocket all do the same four.', 'It looks clever because it does them billions of times a second.'], {
          show: stack(['In', 'You press a key, tap, talk, scan something'], ['Work', 'It follows instructions, one after the other'], ['Remember', 'It keeps the result for a moment or for years'], ['Out', 'It shows, prints, plays or sends something']),
        }),
        flow(
          'What happens when you press A',
          [
            ['you', 'you', 'You', 8, 50],
            ['cpu', 'cpu', 'Processor', 50, 50],
            ['ram', 'ram', 'Memory', 50, 4],
            ['screen', 'windows', 'Screen', 92, 50],
          ],
          'you-cpu cpu-ram cpu-screen',
          [
            ['you>cpu', '65', 'You press A. The keyboard does not send a letter. It sends a number, because numbers are all a computer knows.'],
            ['cpu>ram', 'keep it', 'The processor puts the number into memory, so your text does not forget what you typed.'],
            ['ram>cpu', '65 = A', 'It looks up what 65 looks like in the font you use.'],
            ['cpu>screen', 'draw A', 'And it tells the screen which dots to light up. All of that took a few thousandths of a second.', 'ok'],
          ],
        ),
        read('Hard and soft', ['Everything you can touch is hardware. Everything that only exists as instructions is software.', 'If you can drop it on your foot, it is hardware. If it ruins your afternoon without weighing anything, it is software.']),
        sort('Hardware or software?', { Hardware: ['Keyboard', 'Monitor', 'Webcam', 'Printer'], Software: ['Windows', 'A web browser', 'A game', 'An email app'] }, 'The printer is hardware. The little program that lets Windows talk to it is software, and it is called a driver. You will meet it again.'),
        words('Words for your first day', {
          Input: 'Anything that goes in: keys, clicks, your voice, a scanned page.',
          Output: 'Anything that comes out: picture, sound, paper.',
          Device: 'Any piece of hardware. A mouse is a device, and so is a laptop.',
          User: 'The person in front of it. On a help desk that is the person you help, never "the problem".',
        }),
        pick('The computer hums and the keyboard lights up, but the screen stays black. Which of the four jobs is in trouble?', ['Out', 'Something goes in and something is working. What does not arrive is the picture. So you look at the monitor and its cable first.'], [
          ['In', 'The keyboard lights up, so something does go in.'],
          ['Remember', 'If it forgot things you would still see a screen.'],
          ['Work', 'It could be, but the simple explanation comes first: check what you can see from the outside.'],
        ]),
        read('Why you just learned that', ['People will call and say "it does not work". That can mean a thousand things. The four jobs turn it into four questions.', 'Good support is mostly this: cutting a big problem in half, again and again, until one small piece is left.'], {
          tip: 'You just did it with the black screen. That was troubleshooting. Welcome to the job.',
        }),
        pick('Someone calls: "I type, but nothing appears." What is the best first question?', ['Does the mouse still move on the screen?', 'If it moves, the screen and the computer are fine, and only the keyboard is left. One question, half the problem gone.'], [
          ['What did you do?', 'It sounds like blame, and the answer will be "nothing".'],
          ['Have you bought a new keyboard?', 'That is a solution looking for a problem.'],
          ['Is it an expensive keyboard?', 'It would make a nice chat, but it does not split anything in half.'],
        ]),
      ],
    },
    {
      id: 'zero-inside',
      title: 'What is inside',
      goal: 'name the six parts in a computer and what each one does',
      steps: [
        read('Think of a kitchen', ['A computer is a kitchen that never closes. The cook does the work. The counter holds what is being cooked right now. The pantry keeps everything else.', 'Once you see the kitchen, slow computers start to make sense.'], {
          show: things(['cpu', 'Processor: the cook'], ['ram', 'Memory: the counter'], ['disk', 'Storage: the pantry']),
        }),
        read('The whole crew', 'Six parts. Every computer has them, from a watch to a server.', {
          show: stack(
            ['Processor', 'CPU. Does the actual work, step by step'],
            ['Memory', 'RAM. Holds what is open right now'],
            ['Storage', 'SSD or hard disk. Keeps files when the power is off'],
            ['Graphics', 'GPU. Draws the picture'],
            ['Motherboard', 'The big board everything is plugged into'],
            ['Power supply', 'Turns wall power into what the parts can eat'],
          ),
        }),
        read('Memory is not storage', ['This is the mix-up you will hear every day. "My memory is full" nearly always means the disk.', 'Memory is the counter: fast, small, and wiped clean when the power goes. Storage is the pantry: big, slower, and still full tomorrow.', 'A normal office PC has 16 GB of memory and 512 GB of storage.']),
        pick('The power went out and the letter you had not saved is gone. Why?', ['It was only in memory', 'Memory forgets everything without power. Saving means: carry it from the counter to the pantry.'], [
          ['The disk was full', 'Then it would have complained when you saved. You never saved.'],
          ['The processor erased it', 'The cook does not throw things away.'],
          ['The screen lost it', 'The screen only shows. It keeps nothing.'],
        ]),
        read('How fast is fast', 'Roughly how much each one can read in one second. This is why a full counter hurts: when memory runs out, Windows starts using the disk as extra counter space.', {
          show: bars(['Memory', 50000, 'about 50 GB'], ['Fast SSD (NVMe)', 5000, 'about 5 GB'], ['Older SSD (SATA)', 550, 'about 0.5 GB'], ['Hard disk', 150, 'about 0.15 GB']),
        }),
        pick('Forty browser tabs are open and the PC crawls. What most likely happened?', ['Memory is full, so Windows is using the slow disk instead', 'Every tab takes a piece of the counter. When it is full, the cook runs to the pantry for every single onion.'], [
          ['The processor is worn out', 'Processors do not wear out from tabs.'],
          ['The internet is full', 'Then pages would load slowly, but the rest of the PC would be fine.'],
          ['The monitor is too small', 'It makes the tabs tiny, not slow.'],
        ]),
        read('Kilo, mega, giga, tera', ['One letter takes about one byte. Every step up is about a thousand times more.'], {
          show: table(['Unit', 'Roughly'], ['1 KB', 'A short email'], ['1 MB', 'A long book, or one second of video'], ['1 GB', 'An hour of film'], ['1 TB', 'A thousand of those hours']),
        }),
        order('From small to big', ['Byte', 'Kilobyte (KB)', 'Megabyte (MB)', 'Gigabyte (GB)', 'Terabyte (TB)'], 'King, Mags, Goes, To... whatever helps you. K, M, G, T.'),
        match('Who does what?', { Processor: 'Follows the instructions', Memory: 'Holds what is open now', SSD: 'Keeps files without power', Motherboard: 'Connects everything', 'Power supply': 'Feeds the parts' }, 'If you can explain this with the kitchen, you can explain it to anybody who calls.'),
        many('Which of these still know their data tomorrow, after a night without power?', ['SSD', 'Hard disk', 'USB stick'], ['Memory (RAM)', 'What was on the screen'], 'Storage keeps. Memory forgets.'),
      ],
      then: { build: 'guided' },
      ask: { q: 'What is the difference between RAM and storage?', hits: ['RAM is working space, storage keeps files', 'RAM is emptied when the power goes, storage is not', 'Too little RAM makes a PC slow, a full disk stops updates and saving', 'Say it with a picture, like a counter and a pantry'] },
    },
    {
      id: 'zero-files',
      title: 'Windows, apps and files',
      goal: 'find any file, and read its full address',
      steps: [
        read('The manager', ['When a computer starts, one program comes before all others: the operating system. It shares out the hardware, runs the other programs and makes sure two of them do not use the printer at once.', 'In offices that is mostly Windows. On Apple computers it is macOS, on phones Android or iOS, and on many servers Linux.']),
        read('Apps', ['Everything else you start is an app, also called a program: a browser, Word, a game. Apps ask the operating system for everything they need.', 'That is why one crashed app usually does not take the whole computer with it.']),
        read('Files live in folders', 'A file is one thing you saved. A folder holds files and other folders. The end of the name, after the dot, says what kind of file it is.', {
          show: table(['Ending', 'What it is'], ['.docx', 'Word text'], ['.xlsx', 'Excel table'], ['.pdf', 'A finished page, looks the same everywhere'], ['.jpg .png', 'Picture'], ['.zip', 'Several files packed into one'], ['.exe .msi', 'A program. Be careful']),
        }),
        parts('A file has an address', 'It is called a path, and you read it from left to right like a postal address. Tap each piece.', [
          ['C:', 'The drive', 'The disk the file is on. C: is nearly always the one inside the computer. Letters like F: or S: are often shared folders on a server.'],
          ['\\Users', 'A folder on that drive', 'Everybody who signs in to this PC gets a folder in here.'],
          ['\\cora', "The person's own folder", 'Her desktop, documents and downloads all live inside it. It is called her profile.'],
          ['\\Documents', 'A folder inside that', 'Where Word likes to save things.'],
          ['\\invoice-may', 'The name', 'Whatever she called it.'],
          ['.pdf', 'The ending', 'Tells Windows which app should open it.'],
        ]),
        match('Which app opens it?', { '.xlsx': 'Excel', '.docx': 'Word', '.jpg': 'A picture viewer', '.zip': 'File Explorer unpacks it' }, 'The ending decides which app starts. If somebody renames .docx to .jpg, the file is not broken, but Windows is confused.'),
        pick('Cora: "I saved it, and now it is gone!" What do you try first?', ['Open File Explorer and look at the recent files', 'File Explorer opens on a page with the files used last. Nine times out of ten it is there, in a folder nobody looked at.'], [
          ['Restore last night from the backup', 'Possible, but it was not deleted. It is only somewhere else.'],
          ['Tell her to write it again', 'She would be right to complain about you.'],
          ['Restart the PC', 'A restart does not move files.'],
        ]),
        read('The ending can lie', ['Windows normally hides endings it knows. So a file called invoice.pdf.exe may show up as invoice.pdf. But the last ending is the one that counts, and .exe is a program.', 'People who send viruses love this.'], { tip: 'In File Explorer: View, Show, File name extensions. I turn it on for everybody.' }),
        spot('One of these is not a document. Which one would you never open?', ['holiday-photos.zip', 'price-list.xlsx', 'invoice_0412.pdf.exe', 'meeting-notes.docx'], 2, 'The last ending wins. This is a program that wants to look like a PDF.'),
        words('Words for this lesson', {
          'Operating system': 'The program that runs everything else. Windows, macOS, Linux, Android, iOS.',
          App: 'A program you start to do something.',
          Path: 'The full address of a file, like C:\\Users\\cora\\Documents\\invoice.pdf.',
          Extension: 'The ending of a file name after the last dot.',
          'File Explorer': 'The Windows app that shows drives, folders and files. The yellow folder on the taskbar.',
          Profile: "The folder with everything that belongs to one person on a PC: desktop, documents, settings.",
        }),
      ],
    },
    {
      id: 'zero-hands',
      title: 'Fast hands',
      goal: 'use the shortcuts that every help desk uses, and explain them by phone',
      steps: [
        read('Why bother?', ['On a busy day you do the same ten things four hundred times. Shortcuts save you an hour a week, and they still work when the mouse does not.', 'They are also the easiest way to look like you know what you are doing.']),
        read('Everywhere', 'These work in nearly every app.', {
          show: table(['Keys', 'What they do'], ['Ctrl + C', 'Copy'], ['Ctrl + V', 'Paste'], ['Ctrl + X', 'Cut'], ['Ctrl + Z', 'Undo, the best key on the board'], ['Ctrl + S', 'Save'], ['Ctrl + F', 'Find on this page']),
        }),
        match('Pair them up', { 'Ctrl + C': 'Copy', 'Ctrl + V': 'Paste', 'Ctrl + Z': 'Undo', 'Ctrl + F': 'Find', 'Ctrl + S': 'Save' }, 'Copy and paste an error message instead of typing it. One wrong digit and your search finds nothing.'),
        read('The ones for support people', 'Win is the key with the window on it, left of the space bar.', {
          show: table(['Keys', 'What they do'], ['Win + L', 'Lock the screen'], ['Win + E', 'Open File Explorer'], ['Win + R', 'Open the Run box'], ['Win + I', 'Open Settings'], ['Win + X', 'The menu with all the admin tools'], ['Win + Shift + S', 'Take a picture of part of the screen'], ['Ctrl + Shift + Esc', 'Open Task Manager'], ['Alt + Tab', 'Jump between windows']),
        }),
        match('And these?', { 'Win + L': 'Lock the screen', 'Win + E': 'File Explorer', 'Win + R': 'Run box', 'Win + Shift + S': 'Screenshot', 'Ctrl + Shift + Esc': 'Task Manager' }, 'Win + Shift + S is the kindest one to teach a user. A picture of the error saves you both ten minutes.'),
        pick('You get up to fetch coffee. What do your fingers do?', ['Win + L', 'You have access to accounts, mailboxes and passwords. An unlocked admin screen is an open door. Every time, also at home.'], [
          ['Alt + Tab', 'It only shows another window. Anybody can switch back.'],
          ['Turn off the monitor', 'One press and it is on again, with you still signed in.'],
          ['Nothing, I am quick', 'That is what everybody says in the report afterwards.'],
        ]),
        pick('An app is frozen and the mouse does not react in it. Which keys help?', ['Ctrl + Shift + Esc', 'Task Manager opens on top. There you can pick the app and end it, and everything else keeps running.'], [
          ['Ctrl + Z', 'Undo needs an app that still listens.'],
          ['Win + E', 'File Explorer opens, and the app stays frozen.'],
          ['Holding the power button', 'It works, and it takes everything else down with it. Last resort.'],
        ]),
        read('Now say it out loud', ['On the phone you are the eyes and the other person is the hands. They may not know what "Win plus E" means.', 'Say where the key is, say what to hold and what to press, and then ask what they see.'], {
          show: { k: 'chat', lines: [['You', 'Left of the space bar is a key with a little window on it. Can you find it?'], ['Caller', 'Got it.'], ['You', 'Hold it down, and press the letter E once. What do you see now?']] },
        }),
        pick('What is the best way to ask somebody to open Task Manager?', ['"Hold Ctrl and Shift, both at the bottom left, and tap Escape at the top left. A window opens. What is its name?"', 'Where the keys are, what to do with them, and a question that proves it worked.'], [
          ['"Open Task Manager."', 'Clear for you. Half of the people will not know how.'],
          ['"Hit Ctrl Shift Esc real quick."', 'Fast and unfriendly. They will press them one after the other.'],
          ['"I will do it myself, move over."', 'Sometimes faster. But then they call you again tomorrow.'],
        ]),
      ],
    },
    {
      id: 'zero-net',
      title: 'The internet in ten minutes',
      goal: 'tell Wi-Fi from internet, and find out on which side the problem is',
      steps: [
        read('Wi-Fi is not the internet', ['Most people use the two words for the same thing. You will not, from today.', 'Wi-Fi is the last few metres: radio between your device and a box on the wall. The internet is everything behind that box.', 'You can have perfect Wi-Fi and no internet at all.'], { tip: 'Think of a tap. The tap works fine. There is just no water in the street today.' }),
        flow(
          'From your phone to a website',
          [
            ['me', 'phone', 'Your phone', 4, 82],
            ['router', 'router', 'Router', 30, 40],
            ['net', 'internet', 'Internet provider', 64, 40],
            ['web', 'server', "Shop's server", 96, 82],
          ],
          'me-router router-net net-web',
          [
            ['me>router', 'shop page?', 'You tap a link. Your phone asks the router, by radio. This part is the Wi-Fi.'],
            ['router>net', 'shop page?', 'The router passes it on through a cable in the street. From here on it is the internet.'],
            ['net>web', 'shop page?', 'It hops from company to company until it reaches the computer that has the page. That computer is called a server.'],
            ['web>net', 'here you go', 'The server sends the page back, cut into small pieces called packets.'],
            ['router>me', 'the page', 'The router knows it was you who asked, and hands the pieces to your phone. The browser puts them together.', 'ok'],
          ],
        ),
        pick('The Wi-Fi symbol shows full strength, but no page opens. What do you know?', ['The link to the router is fine. The trouble is behind it', 'Full bars only tell you about the radio. The router may have lost its own line.'], [
          ['The Wi-Fi is broken', 'The bars say the opposite.'],
          ['The phone is too old', 'Then it would not show full strength.'],
          ['The internet has been switched off worldwide', 'You would hear it from the neighbours.'],
        ]),
        read('One device or all of them?', ['This question splits every network problem in two. If your phone works and your laptop does not, the line is fine and the laptop has a problem.', 'If nothing in the house works, stop looking at the laptop.']),
        sort('Where is the problem?', { 'This one device': ['My phone is online, my PC is not', 'Only the new laptop has no Wi-Fi', 'It broke after I changed a setting on my PC'], 'The router or the line': ['Nobody in the house gets online', 'The router shows a red light', 'The TV, the phone and the PC all stopped at once'] }, 'Scope first. One device or all of them, one person or a whole floor. You will ask it for the rest of your career.'),
        parts('A web address, piece by piece', 'Tap each part. The one that matters most for safety is the third.', [
          ['https://', 'How to talk', 'The s means the connection is encrypted, so nobody on the way can read it. It does not mean the website is honest.'],
          ['www.', 'A name in front', 'The owner can invent any number of these: www, mail, shop.'],
          ['mostlyfreight.example', 'The domain', 'The part somebody bought. It is right before the first single slash. Only the owner controls it.'],
          ['/track', 'The page', 'Which page on that website.'],
          ['?parcel=4711', 'Extra information', 'Details for the page, here the parcel number.'],
        ]),
        read('The cloud', ['The cloud is somebody else\'s computer. Really. A big building full of servers that belongs to a company like Microsoft, Amazon or Google.', 'Your photos "in the cloud" are on a disk in one of those buildings, with copies in others.']),
        words('Words for this lesson', {
          'Wi-Fi': 'Radio between a device and the network. A short distance only.',
          Router: 'The box that connects your home or office network to the internet.',
          Server: 'A computer whose job is to answer other computers.',
          Browser: 'The app that shows websites: Edge, Chrome, Firefox, Safari.',
          Download: 'From the internet to you.',
          Upload: 'From you to the internet.',
          Bandwidth: 'How much fits through the line per second. "How fast is your internet" means this.',
          Cloud: 'Servers of another company that you use over the internet.',
        }),
        order('You open a website. What happens, in order?', ['Your device asks the router by Wi-Fi', 'The router passes it to the provider', "The website's server gets the question", 'The page comes back in packets', 'The browser puts the page together'], 'Later you will add one more step at the front, with three letters. It will be to blame for a surprising number of tickets.'),
      ],
    },
    {
      id: 'zero-account',
      title: 'Accounts and passwords',
      goal: 'explain what a sign-in is, and why there are two locks on it',
      steps: [
        read('Who are you? Prove it.', ['An account is how a computer knows you. The user name says who you are. The password proves it.', 'Everything else hangs on it: your files, your mail, what you may open. That is why half of all help desk calls are about accounts.']),
        read('Long beats clever', ['P@ssw0rd! looks hard and is one of the first things a thief tries. A sentence that only makes sense to you is far stronger.', 'The current advice from the US standards body NIST: at least 15 characters when the password is the only lock, no silly rules about symbols, and no changing it every 90 days for no reason.'], {
          show: table(['Password', 'Why'], ['Summer2026!', 'On every list of guesses'], ['P@ssw0rd', 'Same, with make-up'], ['kettle-orbit-lemon-41', 'Long and random. Good']),
        }),
        pick('Which one is the strongest?', ['goat-library-thursday-mint', 'Twenty-six characters, and nothing about you in it. Length wins.'], [
          ['Tr0ub4dor', 'Nine characters. The zero and the four fool nobody.'],
          ['Cora1987!', 'Name and birth year. Both are on her profile page.'],
          ['qwertyuiop', 'Ten keys in a row. Guessing programs start there.'],
        ]),
        flow(
          'The second lock',
          [
            ['you', 'you', 'You', 6, 60],
            ['site', 'server', 'Sign-in server', 58, 14],
            ['phone', 'phone', 'Your phone', 58, 88],
            ['mail', 'mail', 'Your mailbox', 96, 40],
          ],
          'you-site site-phone phone-you site-mail',
          [
            ['you>site', 'password', 'You type your password. That is the first proof: something you know.'],
            ['site>phone', 'is that you?', 'The server is not satisfied yet. It asks the phone that you registered.'],
            ['phone>you', 'type 47', 'Your phone wants the number from the screen. Second proof: something you have.'],
            ['you>site', '47', 'You type it in. A thief on another continent has your password, but not your phone.'],
            ['site>mail', 'come in', 'Both proofs are right, and the mailbox opens. This is called MFA, multi-factor authentication.', 'ok'],
          ],
        ),
        pick('It is 2 a.m. and your phone asks "Are you signing in?" You are in bed. What now?', ['Deny it, change the password, tell the help desk', 'Somebody already has the password, or this prompt would not exist. The second lock just saved you. Now fix the first one.'], [
          ['Approve it, so that it stops', 'That is exactly what the thief is hoping for. They send it again and again until somebody gets tired.'],
          ['Ignore it', 'Better than approving, but the thief still has your password in the morning.'],
          ['Turn the phone off', 'Quiet night, open problem.'],
        ]),
        many('Which of these are fine?', ['A password manager', 'A different password for every website', 'Using a fingerprint to unlock the laptop'], ['One good password everywhere', 'A note under the keyboard', 'Giving it to a colleague while you are on holiday'], 'If one website is robbed, thieves try the same password everywhere else. A manager remembers them, so you do not have to.'),
        read('A PIN is not a small password', ['Many Windows PCs ask for a PIN instead of the password. People worry that it is weaker. It is not: the PIN only works on that one device.', 'Someone who sees it over your shoulder would also have to steal the laptop. A password works from anywhere in the world.']),
        pick('A colleague is ill and somebody needs a file from her account. She offers her password by chat. What do you say?', ['"Please keep it to yourself. I will get them access to that one file."', 'Nobody ever needs a password to do their job. They need access to something, and that can be given properly.'], [
          ['"Thanks, I will pass it on."', 'Now two people can act as her, and nobody can tell who did what.'],
          ['"Send it by email, that is safer."', 'It is not, and it would sit there forever.'],
          ['"Change it right after."', 'Better than nothing, but they would still have had everything for a while.'],
        ]),
        words('Words for this lesson', {
          'User name': 'Says who you are. Not a secret.',
          MFA: 'More than one proof: something you know, something you have, something you are.',
          Passkey: 'A sign-in without a password. Your phone or PC proves it is you, and it cannot be tricked by a fake website.',
          'Sign out': 'End your session. The next person starts fresh.',
          'Lock out': 'Too many wrong passwords, and the account closes itself for a while.',
        }),
      ],
      ask: { q: 'How would you explain MFA to somebody who finds it annoying?', hits: ['Password alone can be stolen without you noticing', 'The phone is the second key, a thief does not have it', 'Two seconds a day against losing the mailbox', 'Offer to set it up together'] },
    },
    {
      id: 'zero-plugs',
      title: 'Plugs and ports',
      goal: 'look at the back of a computer and name everything',
      steps: [
        read('A port is a hole with a job', ['Each one has a shape so that you cannot plug the wrong thing in. Mostly.', 'You will describe these over the phone to people who are lying under a desk with a flashlight. So learn what they look like, not only what they are called.']),
        read('Pictures', 'Four ways to get a picture to a screen. You will see all of them in one meeting room.', { show: { k: 'plugs', plugs: ['hdmi', 'dp', 'usbc', 'vga'] } }),
        read('Data', 'USB is for nearly everything else. A network cable looks like a fat telephone plug with a clip.', { show: { k: 'plugs', plugs: ['usba', 'usbc', 'rj45', 'jack'] } }),
        match('What goes where?', { HDMI: 'Picture and sound to a screen', 'USB-A': 'Mouse, keyboard, stick', 'RJ45': 'Network cable', '3.5 mm jack': 'Headset or speakers' }, 'RJ45 is the real name of the network plug. Most people say network cable or LAN cable, so listen for both.'),
        read('USB-C is a shape, not a promise', ['It looks the same on both sides, which is lovely. But two USB-C ports can do very different things. One charges, moves data and drives two monitors. The other one only charges.', 'The same goes for the cables. If a monitor stays dark on USB-C, try a cable that came with a monitor before you blame anything else.']),
        pick('A new USB-C monitor stays black. The laptop charges through the same cable. What do you check?', ['If that port and that cable can carry a picture', 'Charging only proves that power gets through. Many cables, especially the ones that come with phones, carry no picture at all.'], [
          ['If the laptop has a virus', 'A virus that only hates one monitor would be new.'],
          ['If the wall socket works', 'It does. The laptop is charging.'],
          ['Nothing. USB-C always works', 'I wish.'],
        ]),
        read('Clips', ['Network plugs have a small plastic lever. DisplayPort plugs have a little button. Press it before you pull.', 'If you pull without pressing, something breaks, and it is usually the expensive side.']),
        pick('"The monitor says No signal." What is the first thing to look at?', ['The cable, at both ends, and which input the monitor is set to', 'The monitor has power, or it could not complain. It just gets no picture. Loose cable or wrong input explains most of these.'], [
          ['The monitor driver', 'The message comes from the monitor itself. Windows is not even involved yet.'],
          ['The internet', 'A monitor does not need it.'],
          ['The warranty', 'Give it a minute.'],
        ]),
        sort('Picture or data?', { Picture: ['HDMI', 'DisplayPort', 'VGA'], Data: ['Network cable (RJ45)', 'USB-A', 'Memory card reader'] }, 'USB-C can be both, which is why it is not in this list.'),
      ],
      then: { game: 'plugs' },
    },
    {
      id: 'zero-kinds',
      title: 'Big ones and small ones',
      goal: 'say what kind of device somebody has, and what runs on it',
      steps: [
        read('They are all computers', 'What changes is the size, who uses it, and how it gets repaired.', {
          show: table(['Device', 'Good to know'], ['Desktop PC', 'A box with a separate screen. Easy to open and repair'], ['Laptop', 'Everything in one, with a battery. Most offices use these now'], ['Phone, tablet', 'Android or iOS. The company can manage and erase them'], ['Thin client', 'Hardly a computer. Shows a desktop that runs on a server'], ['Server', 'Works for others, day and night. You do not restart it without asking']),
        }),
        pick('Which one do you never restart just to see if it helps?', ['A server', 'A hundred people may be working on it right now. Restarting a server is a planned thing, with a time and a warning.'], [
          ['A laptop', 'Go ahead, after the user has saved their work.'],
          ['A printer', 'It may even be grateful.'],
          ['A phone', 'One person, two minutes.'],
        ]),
        read('Windows and Mac', ['Most office computers run Windows. Some run macOS, which only exists on Apple computers.', 'If you know one, you know most of the other. The Cmd key does what Ctrl does, Finder is their File Explorer, and System Settings is Settings.']),
        match('Same job, other name', { 'Ctrl + C on Windows': 'Cmd + C on a Mac', 'File Explorer': 'Finder', Settings: 'System Settings', 'Task Manager': 'Activity Monitor' }, 'When a Mac user calls, do not panic. Ask what they see, and think about what it would be called on Windows.'),
        read('The sticker on the bottom', ['Company devices carry a label with a number. It is called the asset tag, and it tells you which device this is, who has it and how old it is.', 'Without the sticker: on Windows, Settings, System, About shows the name of the PC, the memory and the Windows version.']),
        pick('Why do you ask for the asset tag or the PC name at the start of a call?', ['So that you work on the right computer', 'You are going to connect, change and restart things. Doing that to somebody else is an exciting way to start the day.'], [
          ['To check if the user is allowed to call', 'Everybody may call.'],
          ['To see how expensive it was', 'It does tell you that. It is not why you ask.'],
          ['It is only for statistics', 'Those come for free.'],
        ]),
        read('Which Windows?', ['Windows 11 gets one big update every autumn, with a name like 26H2: the year and the half of it. Windows 10 is no longer supported since October 2025, apart from paid or extended updates.', 'To see the version, press Win + R, type winver and press Enter.'], { show: dialog('About Windows', 'Windows 11\nVersion 26H2', 'OK') }),
        pick('A user has Windows 10 at home and asks if that is a problem. What is true?', ['Regular security updates have ended, so it should be upgraded or replaced', 'It still runs. But every hole that is found from now on stays open, unless it is enrolled in the extended updates.'], [
          ['No, it works fine', 'It works fine until it does not.'],
          ['Yes, it will stop starting', 'It keeps starting. That is what makes it easy to forget.'],
          ['Only the wallpaper is older', 'Under the wallpaper there are holes.'],
        ]),
      ],
    },
    {
      id: 'zero-restart',
      title: 'Off and on again',
      goal: 'explain why a restart fixes so much, and when you must not do it',
      steps: [
        read('It is not a joke', ['Programs make small mistakes all day. They forget to give memory back. They wait for something that never comes. Two of them hold the same door open.', 'None of that is written down anywhere. A restart throws all of it away and starts from a clean page. That is why it works.']),
        read('Restart is not Shut down', ['Here is something most people do not know. When you choose Shut down, Windows usually saves a part of itself to the disk and loads it again the next day. It is called Fast Startup.', 'So the mess survives the night. Restart does a full, honest start.']),
        flow(
          'Two buttons, two stories',
          [
            ['win', 'windows', 'Windows, a bit messy', 12, 50],
            ['disk', 'disk', 'Disk', 52, 6],
            ['fresh', 'power', 'Clean start', 52, 94],
            ['next', 'pc', 'Tomorrow', 94, 50],
          ],
          'win-disk disk-next win-fresh fresh-next',
          [
            ['win>disk', 'Shut down', 'You choose Shut down. Windows writes its core, mess included, to the disk so that it can start quickly.'],
            ['disk>next', 'same mess', 'Next morning it loads that copy. The user swears they turned it off, and they did.', 'bad'],
            ['win>fresh', 'Restart', 'With Restart, Windows closes everything and keeps nothing.'],
            ['fresh>next', 'all new', 'It loads every part from scratch. This is the one you want.', 'ok'],
          ],
        ),
        pick('"I turn my PC off every evening!" But Task Manager says it has been up for 47 days. Is the user lying?', ['No. With Fast Startup, Shut down does not reset the up time', 'Look at Task Manager, Performance, CPU, Up time. Then ask for a Restart, and nobody has to be wrong.'], [
          ['Yes, obviously', 'Never tell a user that. And here it is not even true.'],
          ['Task Manager is broken', 'It is right.'],
          ['47 days is normal', 'It is common. It is also why the PC is slow.'],
        ]),
        order('Put a polite restart in order', ['Ask them to save their work', 'Close the open programs', 'Start, Power, Restart', 'Wait for the sign-in screen', 'Let them try the thing that failed'], 'The first and the last step are the ones people forget. Lost work and "is it fixed?" both land on your desk.'),
        many('When do you NOT simply restart?', ['The screen says files are encrypted and wants money', 'An update is at 60 percent', 'It is a server and nobody asked for it', 'The user has unsaved work'], ['An app hangs', 'The PC has been on for three weeks'], 'With ransomware, take it off the network and leave it on: what is in memory can help the security team. Cutting power during an update can leave Windows half finished.'),
        talk(
          'Convince somebody',
          'cora',
          'Cora has eleven spreadsheets open and her PC is crawling. Up time: 47 days.',
          [
            {
              they: 'It is so slow today. But please do not say restart. Everybody says restart.',
              you: [
                ['I know, it is our favourite word. Can I show you why it would help here?', 20, 'You took her side for a second. Now she listens.'],
                ['Well, you have to restart.', -15, 'True, and exactly what she asked you not to say.'],
                ['Have you tried having fewer spreadsheets?', -20, 'She needs them. It is her job.'],
              ],
            },
            {
              they: 'Fine. Why would it help?',
              you: [
                ['It has been running for 47 days, and small leftovers have piled up. A restart clears them.', 18, 'One reason, no jargon, no blame.'],
                ['The kernel session is persisted by hybrid shutdown.', -12, 'Correct. She heard: blah blah, shutdown.'],
                ['Because you never turn it off.', -20, 'That sounds like her fault. And she does shut it down.'],
              ],
            },
            {
              they: 'And my eleven spreadsheets?',
              you: [
                ['Save them first, I will wait. Excel lists them under recent files, so you get them back quickly.', 20, 'Her real worry, answered with something she can do.'],
                ['They will probably be fine.', -22, 'Probably is a terrible word about eleven spreadsheets.'],
                ['Just close them.', -10, 'She would do it, and hope.'],
              ],
            },
          ],
          'The PC took four minutes to restart and is fast again. The technical part was one click. The rest of it was talking, and that is the job.',
        ),
        read('You finished the first course', ['You know what is in the box, what a file path is, how a page gets to your phone and why a restart works. That is more than most people who call you.', 'Next: the job itself. What a help desk does all day, and what a ticket is.'], { show: term('C:\\>whoami', 'mostlyfreight\\you') }),
      ],
      then: { drill: 'slow' },
      ask: { q: 'Why does restarting a computer fix so many problems?', hits: ['It clears memory and stuck processes', 'It finishes updates that are waiting', 'Restart, not Shut down, because of Fast Startup', 'And if it keeps coming back, a restart only hides the cause'] },
    },
  ],
};
