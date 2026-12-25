import { type Course, chat, many, match, note, order, pick, read, sort, spot, stack, table, type, words } from '../../school/types';

/** What every office expects you to know, and nobody ever explains. */
export const tools: Course = {
  id: 'tools',
  stage: 0,
  title: 'Everyday tools',
  line: 'Typing, files, mail, documents and meetings, without looking lost',
  thing: 'laptop',
  color: '#7b5cff',
  lessons: [
    {
      id: 'tools-type',
      title: 'Ten fingers',
      goal: 'type without looking, and know why correct beats fast',
      steps: [
        read('Your fingers have a home', ['On the F and the J there is a small bump. That is where your index fingers live. The other fingers rest next to them, on A S D F and J K L ;.', 'Every finger has its own keys above and below. After each key it goes home. That is the whole secret, and the rest is two weeks of practice.']),
        type('Which two letters have a bump, so that you find them without looking? Type both, the left one first.', ['fj', 'f j', 'f and j', 'f, j', 'f & j'], 'F for the left index finger, J for the right one. Feel for them now, if there is a keyboard near you.', { prompt: 'Keys:', hint: 'One is between D and G, the other between H and K' }),
        read('How speed is counted', 'Five characters are one word, spaces included. Job ads name words per minute, and data entry ads often name keystrokes per hour.', {
          show: table(['Level', 'Words a minute', 'Keystrokes an hour'], ['Two fingers', '20', '6,000'], ['Fine for most jobs', '40', '12,000'], ['Data encoder', '50 to 60', '15,000 to 18,000'], ['Very fast', '80', '24,000']),
        }),
        pick('An encoder types 60 words a minute, but one field in ten is wrong. A second one types 40, and nearly everything is right. Whom does the boss want?', ['The second one', 'Every mistake has to be found, checked and typed again. That costs more time than typing slowly.'], [
          ['The first one, because speed is what they pay for', 'They pay for data they can use.'],
          ['Both are the same', 'Only until the first wrong invoice goes out.'],
          ['The one with the newer keyboard', 'Nice try.'],
        ]),
        read('Slow is the fast way', ['Practise slowly enough to make no mistakes, ten minutes a day. Speed comes by itself. If you practise fast and wrong, your fingers learn the wrong thing perfectly.']),
        read('Sit like you want to be able to walk later', ['Feet on the floor, elbows at about ninety degrees, the top of the screen at the height of your eyes. Look at something far away every twenty minutes.', 'Wrists that hurt are not a sign of hard work. They are a sign that the table is too high.']),
        many('What helps you to type well for eight hours?', ['Going back to the home keys after each word', 'A screen at eye level', 'Short breaks for your eyes'], ['Hitting the keys harder', 'Looking at your fingers all the time'], 'The keys do not go faster when you hit them. Your fingers only get tired.'),
        order('Put your first two weeks of practice in order', ['Find F and J without looking', 'Learn the home row until it is boring', 'Add the rows above and below, still slowly', 'Type real texts, without a single mistake', 'Now look at the clock'], 'The clock comes last. Always.'),
      ],
    },
    {
      id: 'tools-keys',
      title: 'Keys that save you an hour a week',
      goal: 'use the shortcuts that everybody expects you to know',
      steps: [
        read('The mouse is slow', ['Your hand leaves the keyboard, finds the mouse, finds the menu, clicks, and goes back. Three seconds, a few hundred times a day.', 'You do not need fifty shortcuts. Ten are enough to look like you have always worked here.']),
        read('The first six', 'Hold Ctrl, then tap the letter. On a Mac it is the Command key.', {
          show: table(['Keys', 'What they do'], ['Ctrl C, Ctrl X, Ctrl V', 'Copy, cut, paste'], ['Ctrl Z, Ctrl Y', 'Undo, and undo the undo'], ['Ctrl A', 'Mark everything'], ['Ctrl F', 'Find a word on the page'], ['Ctrl S', 'Save'], ['Ctrl P', 'Print, or make a PDF']),
        }),
        type('You deleted a whole paragraph by accident. Which shortcut brings it back?', ['ctrl z', 'ctrl+z', 'ctrl-z', 'strg z', 'control z', 'cmd z', 'command z'], 'Ctrl Z is the most forgiving key in the world. It works in nearly every program, and more than once.', { prompt: 'Keys:', hint: 'Ctrl and the last letter of the alphabet' }),
        read('Windows itself', 'These work everywhere, whatever program is open.', {
          show: table(['Keys', 'What they do'], ['Alt Tab', 'Jump to the last window'], ['Windows L', 'Lock the screen when you get up'], ['Windows Shift S', 'Picture of a part of the screen'], ['Windows V', 'Everything you copied lately'], ['Windows D', 'Show the empty desktop']),
        }),
        match('Which keys help here?', { 'You go for coffee': 'Windows L', 'Somebody wants a picture of the error': 'Windows Shift S', 'You need the address you copied before this one': 'Windows V', 'You switch between mail and form all day': 'Alt Tab' }, 'Windows V has to be switched on once. It asks you the first time.'),
        read('Paste without the clothes', ['Text from a website brings its font, its size and its colour along. Ctrl Shift V pastes only the words.', 'It is the difference between a clean document and one that looks like a ransom letter.']),
        pick('You copy an address from a website into a letter, and it arrives big and blue. What is the quickest fix?', ['Undo, then paste again with Ctrl Shift V', 'Then it takes on the look of your letter.'], [
          ['Type it again by hand', 'Works, and invites a typo.'],
          ['Make the rest of the letter big and blue', 'Consistent, at least.'],
          ['Change font, size and colour one by one', 'Three steps where one would do.'],
        ]),
        sort('Is it a browser thing or a Windows thing?', { Browser: ['Ctrl T opens a new tab', 'Ctrl Shift T brings back a closed tab'], Windows: ['Windows E opens your folders', 'Windows L locks the screen'] }, 'Ctrl Shift T is a small miracle. Close the wrong tab once, and you will love it.'),
      ],
    },
    {
      id: 'tools-files',
      title: 'Files that can be found again',
      goal: 'name and store files so that anybody finds them, also in a year',
      steps: [
        read('Where did you save it?', ['The most asked question in every office. The answer is almost never "it is gone". The answer is "it is somewhere".', 'Somewhere is not a place. So decide on a folder and a name before you press save.']),
        read('A good name has three parts', 'Date, what it is, who it is about. The date goes first and backwards, because then the computer sorts it for you.', {
          show: table(['Bad', 'Good'], ['invoice.pdf', '2026-03-05_Invoice_Berto-Hardware.pdf'], ['final FINAL 2.docx', '2026-03-04_Offer_Suki-Stores_v2.docx'], ['IMG_4471.jpg', '2026-02-28_Receipt_Meralco.jpg']),
        }),
        type('You scan an invoice from Lantern Internet, dated 9 July 2026. How does the name begin? Type only the date part.', ['2026-07-09', '20260709'], 'Year, month, day. Then July comes after June in every list, without anybody sorting it.', { prompt: 'File:', hint: 'Year first, then month and day with two digits each' }),
        pick('Why do you write 2026-07-09 and not 9-7-2026 in a file name?', ['Because the names sort themselves by date', 'And nobody has to guess whether 9-7 is in July or in September.'], [
          ['Because Windows does not allow the other one', 'It does. It just helps nobody.'],
          ['Because it is shorter', 'Same length.'],
          ['Because the tax office wants it', 'The tax office does not read your file names.'],
        ]),
        read('Folders: few and flat', ['Year, then client or topic, then what it is. Three levels are plenty: 2026, Berto Hardware, Receipts.', 'If you are deeper than five folders, you are not organizing. You are hiding.']),
        words('What the end of the name says', {
          '.pdf': 'Looks the same everywhere and is hard to change by accident. For sending out.',
          '.docx': 'A Word document that others can edit.',
          '.xlsx': 'An Excel file with formulas.',
          '.csv': 'A table as plain text. Every program can read it, but it has no formulas and no colours.',
          '.zip': 'Many files in one bag. Unpack it before you change something inside.',
        }),
        sort('Which one do you send?', { PDF: ['An invoice to a customer', 'A signed letter'], 'The editable file': ['A draft that your boss wants to change', 'A list that a colleague will fill in'] }, 'Finished things go out as PDF. Things in work stay editable.'),
        read('One version, not seven', ['If three people have three copies, you have three truths. Keep one file in the shared folder, and send a link instead of a copy.', 'If you must send a copy, put v1, v2, v3 at the end. Never "final". There is no final.']),
        spot('Which file will nobody find in a year?', ['2026-01-15_Contract_Suki-Stores.pdf', '2026-02-02_Payslip_Reyes.pdf', 'scan (3) new.pdf', '2026-02-20_Invoice_Meralco.pdf'], 2, 'Which scan? New since when? The number three is the only thing in there that is true.'),
      ],
    },
    {
      id: 'tools-mail',
      title: 'Mail that gets an answer',
      goal: 'write a short work email that people understand and answer',
      steps: [
        read('Busy people read the first line', ['So the first line says what you need. Everything else is there for those who want to know why.', 'One mail, one topic. Two topics in one mail means that one of them gets forgotten.']),
        read('How it is built', 'Subject like a headline, what you need, why, by when, thank you.', {
          show: note('To: Ms. Cruz', { Subject: 'Missing receipt from 3 March, needed by Friday', Greeting: 'Good morning, Ms. Cruz,', 'What you need': 'could you send me the receipt for the printer paper from 3 March?', Why: 'It is the only one missing for the February books.', 'By when': 'If I have it by Friday, I can close the month on time.', End: 'Thank you, Alex' }),
        }),
        pick('Which subject line works best?', ['Meeting moved to Thursday, 2 PM. Please confirm', 'You know everything before you open it.'], [
          ['Meeting', 'Which one? What about it?'],
          ['Important!!!', 'Important to whom?'],
          ['Hi', 'Hi.'],
        ]),
        words('Three fields for names', {
          To: 'These people have to do something.',
          Cc: 'These people should know, but do not have to do anything.',
          Bcc: 'Nobody sees who is in here. For a mail to many people who do not know each other.',
        }),
        sort('Where does the name go?', { To: ['The colleague who should send you the file'], Cc: ['Your boss, who wants to know that it is done'], Bcc: ['Eighty customers who get the holiday notice'] }, 'Eighty customers in "To" means that eighty strangers now have eighty addresses. That is a data leak, by law.'),
        read('Reply all is a loud speaker', ['Before you press it, count the names. Do all of them need to read "Noted with thanks"?', 'The answer is no. It has never been yes.']),
        pick('Your boss sent a mail to the whole company about the new parking rules. You have a question about your own motorcycle. What do you press?', ['Reply', 'Only your boss needs to read about your motorcycle.'], [
          ['Reply all', 'Now 140 people know about your motorcycle, and 12 of them answer all.'],
          ['Forward to a friend', 'Your friend does not own the parking lot.'],
          ['Nothing, and park where you like', 'Also a decision.'],
        ]),
        spot('What will this person regret in a second?', ['Subject: Offer for Suki Stores', "Good morning, Ma'am Santos,", 'please find attached our offer.', '(no file attached)', 'Best regards, Alex'], 3, 'It happens to everybody. Attach the file first, then write the text, then fill in the name. In this order it cannot go out too early.'),
        many('What do you check before you send?', ['The name of the person', 'The attachment', 'Who is in "To" and "Cc"'], ['If the mail sounds clever enough', 'If you used the word "kindly" at least twice'], 'Name, file, people. Three seconds.'),
      ],
    },
    {
      id: 'tools-doc',
      title: 'Documents that behave',
      goal: 'build a clean document with headings, lists and tables',
      steps: [
        read('Do not paint, build', ['Many people make a heading by choosing big and bold, for every heading again. Then somebody wants a different font, and they paint for an hour.', 'Word and Google Docs have styles: Heading 1, Heading 2, Normal text. You say what it is, and the program decides how it looks.']),
        pick('You mark all titles as "Heading 1". What do you get for free?', ['A table of contents, and one click changes them all', 'The program knows what a title is. If you only painted it big, it knows nothing.'], [
          ['A better score at the gym', 'Different program.'],
          ['Colourful letters', 'Only if you ask for them.'],
          ['Nothing, it only looks nicer', 'The look is the smallest part of it.'],
        ]),
        read('Never press space twice', ['Do not move text with spaces, and do not start a new page by pressing Enter twenty times. On the next computer it will all have moved.', 'Use a tab or a table to line things up, and Ctrl Enter for a new page.']),
        type('Which shortcut starts a new page, without twenty empty lines?', ['ctrl enter', 'ctrl+enter', 'ctrl-enter', 'control enter', 'ctrl return', 'cmd enter'], 'Ctrl Enter puts in a page break. It stays at the right place, whatever you write above it.', { prompt: 'Keys:', hint: 'Ctrl and the big key you would press twenty times' }),
        words('Working with others', {
          Comment: 'A note at the side. The text stays as it is.',
          'Track changes': 'Every change stays visible until somebody says yes or no to it. In Google Docs it is called "Suggesting".',
          'Version history': 'How the file looked yesterday, and who changed it. It saves lives.',
          Template: 'An empty form that you copy each time, so that every letter looks the same.',
        }),
        pick('Your boss asks you to check her letter. You find three mistakes. What is the polite way?', ['Correct them with track changes, so that she can see and accept them', 'It is her letter. She decides, and she learns what you changed.'], [
          ['Change it silently and send it back', 'She will never know what you did to it.'],
          ['Rewrite the whole letter in your style', 'She asked you to check, not to write.'],
          ['Say that it is perfect', 'Three mistakes later, a customer finds them.'],
        ]),
        read('Before it leaves the house', 'Read it once out loud, or let the computer read it to you. Your eyes jump over mistakes. Your ears do not.', {
          show: stack(['Names', 'Is every name spelled right?'], ['Numbers', 'Do amounts and dates match the source?'], ['Look', 'One font, one size, page numbers'], ['File', 'PDF for outside, with a proper name']),
        }),
        order('Make a letter in the right order', ['Open the template', 'Write the text without thinking about the look', 'Mark headings and lists with styles', 'Read it out loud and correct it', 'Save it as a PDF with a good name'], 'First the words, then the look. Whoever starts with the font ends with the font.'),
      ],
    },
    {
      id: 'tools-share',
      title: 'Sharing without leaking',
      goal: 'share files in the cloud with the right people, and only with them',
      steps: [
        read('One file, many people', ['Google Drive, OneDrive, SharePoint, Dropbox: all the same idea. The file lives on a server, and everybody works on the same one.', 'So you do not send the file. You send permission to see it.']),
        words('Three keys to the same door', {
          Viewer: 'May look, nothing else.',
          Commenter: 'May look and write notes at the side.',
          Editor: 'May change everything, and sometimes delete it.',
        }),
        sort('Which key do you hand out?', { Viewer: ['A customer who should read the price list'], Commenter: ['The boss who wants to check your draft'], Editor: ['The colleague who fills in the list with you'] }, 'Always the smallest key that does the job. You can give a bigger one later. Taking one back is harder.'),
        read('"Anyone with the link"', ['It sounds harmless, and it means: anyone. The link can be forwarded, posted, and found.', 'For a menu that is fine. For a list with names, phone numbers and salaries it is a data leak that waits to happen.']),
        pick('You have to share the payroll list with your accountant outside of the company. How?', ['Only with her email address, as a viewer, and take it back when she is done', 'One person, the smallest key, for as long as needed.'], [
          ['Anyone with the link, that is easier', 'Easier for everybody. That is the problem.'],
          ['Send it to the group chat, she is in there', 'So are eleven others.'],
          ['Print it and leave it at the guard', 'He will know everybody\'s salary by noon.'],
        ]),
        read('Somebody deleted half of it', ['Do not shout yet. Cloud files remember. Open the version history, choose the time before it happened, restore.', 'Then find out who had an editor key and did not need one.']),
        type('What is the feature called that shows how a file looked yesterday? Two words.', ['version history', 'versions history', 'version history.', 'see version history'], 'Version history. In Google Docs it is in the File menu, in Office under Info. Show it to a panicking colleague once, and you are a hero.', { prompt: 'Name:', hint: 'It begins with "version"' }),
        many('When do you take access away?', ['A colleague leaves the company', 'The project is finished', 'You shared it with the wrong address'], ['Every Monday, to be fair', 'When somebody has a birthday'], 'Old permissions are open windows on the ground floor.'),
      ],
    },
    {
      id: 'tools-meet',
      title: 'Meetings on a screen',
      goal: 'join a video call prepared, and come out of it with notes that help',
      steps: [
        read('Five minutes before', ['Camera, microphone, light, link. Open the link early, because it will want an update. It always wants an update.', 'Light from the front, not from behind, or you look like a witness who does not want to be recognized.']),
        read('Mute is a kindness', ['Keep your microphone off while others talk. They hear your rooster, your neighbour\'s videoke and your typing much better than you think.', 'And check it before you talk. "You are on mute" is the sentence of the century.']),
        pick('Your connection breaks up in the middle of your sentence. What helps most?', ['Turn the camera off and go on with sound', 'Video eats most of the bandwidth. Everybody prefers to hear you.'], [
          ['Speak louder', 'The internet does not hear better when you shout.'],
          ['Leave without a word', 'They will wait for the end of your sentence.'],
          ['Buy a new laptop', 'It is the line, not the laptop.'],
        ]),
        read('Notes that somebody can use', 'You do not write down what was said. You write down what was decided, who does what, and by when.', {
          show: note('Sales meeting, 5 March 2026', { There: 'Luz, Ernesto, Alex', Decided: 'New price list from 1 April', 'To do': 'Ernesto sends the prices by 12 March. Alex updates the form by 20 March', Open: 'Discount for schools, next meeting' }),
        }),
        sort('Does it belong into the notes?', { Yes: ['Ernesto sends the new prices by 12 March', 'The meeting is moved to every second Monday'], No: ['Ernesto told the story about the boat again', 'It was hot in the room'] }, 'If nobody has to do anything because of it, leave it out.'),
        read('Time zones, once and for all', ['Write the time with the place: "3 PM Manila time". Never only "3 PM", and never "my time". Whose is that?', 'The calendar can do the maths. Send an invitation, and everybody sees their own time.']),
        spot('Which sentence will cause trouble tomorrow?', ['The meeting is on Thursday, 12 March.', 'It starts at 3 PM Manila time.', 'Ernesto brings the prices.', 'Somebody should call the printer shop.', 'Notes go out the same day.'], 3, '"Somebody" is nobody. A task without a name does not get done.'),
        many('What does a good invitation have in it?', ['A title that says what it is about', 'The time, with the place', 'The link or the room', 'What people should prepare'], ['A quote about success', 'Forty people, to be safe'], 'If you do not know why somebody should be there, do not invite them. They will thank you.'),
      ],
    },
    {
      id: 'tools-safe',
      title: 'Careful with other people\'s things',
      goal: 'protect passwords, screens and personal data in everyday work',
      steps: [
        read('You will know a lot', ['Salaries, addresses, illnesses, who owes what to whom. Office work means that people trust you with things they would not tell their neighbours.', 'So the first rule is simple: use it for the work, and for nothing else.']),
        read('One long password, and a second step', ['Three or four random words are better than one short word with a dollar sign: "mango ladder rain seven". Easy for you, terrible for a computer that guesses.', 'And switch on the second step, the code on your phone. Then a stolen password alone is worth nothing.']),
        pick('Which password holds out longest?', ['tricycle-violin-monsoon-42', 'Length wins. Every extra word multiplies the work of the attacker.'], [
          ['P@ssw0rd!', 'It looks clever and is on every list since 2004.'],
          ['Alex1998', 'Name and birthday. That is on your profile.'],
          ['qwertyuiop', 'Slide a finger over the keyboard. Exactly.'],
        ]),
        read('The mail that wants something', ['Hurry, fear, or a gift, and then a link or an attachment. Look at the address behind the name, not at the logo.', 'If the boss suddenly wants gift cards by mail, walk over and ask. It has never been the boss.'], {
          show: chat(['"Ma\'am Luz" <luz.ocampo@gmall.example>', 'Are you at your desk? I am in a meeting. Buy 5 gift cards and send me the codes. Do not call.']),
        }),
        many('What is suspicious about that message?', ['The address is not from the company', 'She does not want to be called', 'Gift cards, in a hurry'], ['She says "Buy"', 'It came during work hours'], '"Do not call" is there because one call would end it.'),
        words('The law about personal data', {
          'Data Privacy Act': 'Republic Act 10173. Whoever collects personal data has to protect it, and may only use it for the reason they gave.',
          'Personal information': 'Anything that shows who somebody is: name with address, phone number, photo, ID numbers.',
          'Sensitive personal information': 'Age, health, religion, civil status, government numbers. This needs extra care.',
          DPO: 'Data protection officer. The person you tell when something went wrong.',
        }),
        sort('Fine, or a privacy problem?', { Fine: ['Locking your screen when you get up', 'Shredding old application forms'], Problem: ['Using old customer forms as scratch paper', 'Sending the client list to your private email', 'A photo of your desk with a payslip on it'] }, 'Most leaks are not made by hackers. They are made by tired people with good intentions.'),
        pick('You sent a file with 200 customer names to the wrong address. What do you do?', ['Tell your boss or the data protection officer right away', 'Fast is what counts. For serious cases the company has 72 hours to inform the National Privacy Commission.'], [
          ['Hope that nobody opens it', 'Hope is not a safety measure.'],
          ['Write to the stranger and ask them to delete it, and tell nobody', 'The first half is fine. The second half is the problem.'],
          ['Delete your sent folder', 'Now you have two problems.'],
        ]),
        type('How many hours does a company have to tell the National Privacy Commission about a serious data leak?', ['72', '72 hours', 'seventy two', 'seventy-two', 'three days', '3 days'], '72 hours from the moment they know about it. That is why you say it today and not on Monday.', { prompt: 'Hours:', hint: 'Three days' }),
      ],
      ask: { q: 'How do you handle confidential information?', hits: ['Only for the work, only with people who need it', 'Something concrete: locking the screen, sharing with names instead of open links, shredding', 'You report a mistake at once, also your own'] },
    },
  ],
};
