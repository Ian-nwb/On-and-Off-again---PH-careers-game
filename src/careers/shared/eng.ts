import { type Course, many, match, order, pick, read, sort, spot, table, talk, type } from '../../school/types';

/** English for work: short, clear and kind. Nobody has to sound American. */
export const eng: Course = {
  id: 'eng',
  stage: 1,
  title: 'English at work',
  line: 'Clear sentences, a warm tone, and words that travel across oceans',
  thing: 'boss',
  color: '#12a5a0',
  lessons: [
    {
      id: 'eng-clear',
      title: 'Short is clear',
      goal: 'say one thing per sentence, so that people understand you the first time',
      steps: [
        read('Nobody grades you here', ['At work, English is a tool like a screwdriver. It does not have to shine. It has to fit.', 'Clear beats clever, and slow beats fast. An accent is no problem at all. A sentence with four "which" in it is.']),
        read('One sentence, one thought', 'If you run out of breath, put a full stop.', {
          show: table(['Before', 'After'], ['With regards to your concern which you have mentioned earlier regarding the bill which was sent to you', 'I see your bill from March.'], ['Kindly be informed that we are currently in the process of checking', 'I am checking it now.'], ['At this point in time', 'Now']),
        }),
        pick('A customer asks when the technician comes. Which answer is the clearest?', ['The technician comes tomorrow between 1 and 3 PM.', 'Who, when, done. There is nothing left to ask.'], [
          ['Rest assured that a technician will be dispatched at the soonest possible time.', 'It sounds official, and says nothing.'],
          ['We already endorsed it to the concerned department.', 'Endorsed? Concerned? The customer is concerned now.'],
          ['Soon.', 'Short, but not clear.'],
        ]),
        read('Verbs do the work', ['"We will conduct an investigation" is five words for "we will check". Look for words that end in -tion and turn them back into verbs.', '"Make a payment" is "pay". "Provide assistance" is "help".']),
        match('Find the short word', { 'conduct a verification': 'check', 'provide assistance': 'help', 'make a purchase': 'buy', 'in the event that': 'if' }, 'The short word is not rude. It is a present: it gives the other person three seconds of life back.'),
        type('Say it in one word: "at the present time".', ['now', 'currently', 'today'], 'Now. It has been a good word for a thousand years.', { prompt: 'Word:', hint: 'Three letters' }),
        spot('Which line should you cut?', ['Thank you for waiting.', 'I found the problem.', 'As per checking on my end it was seen that there seems to be an existing concern.', 'Your payment arrived, but under your old number.', 'I moved it to the right account.'], 2, 'The line before it said the same thing in four words.'),
        many('What makes a sentence easy to understand?', ['One thought at a time', 'The person who does it stands at the beginning', 'Words that you would use with your grandmother'], ['Three commas at least', 'Words that sound expensive'], 'If your grandmother would ask "what does that mean?", so will the customer. They are only too polite to say it.'),
      ],
    },
    {
      id: 'eng-ph',
      title: 'Words that stay at home',
      goal: 'notice the English that only we understand',
      steps: [
        read('Our English is real English', ['Philippine English has its own words, like American and Australian English do. With each other, use them as much as you like.', 'But a customer in Ohio has never heard of a "comfort room", and "for a while" makes them wait for the rest of the sentence.']),
        read('Said here, understood there', 'You do not have to forget the left side. Just know which side you are on.', {
          show: table(['Here', 'Abroad'], ['For a while', 'One moment, please'], ['Comfort room, CR', 'Restroom, or toilet in the UK'], ['Open the light', 'Turn on the light'], ['I will go ahead', 'I have to go now'], ['Aircon', 'AC, or air conditioning'], ['Ref', 'Fridge']),
        }),
        pick('You need a minute to look something up for a caller in Texas. What do you say?', ['One moment please, I am looking that up for you.', 'They know what you do and that you come back.'], [
          ['For a while.', 'For a while ... what? They are waiting for the verb.'],
          ['Wait.', 'Correct, and as warm as a parking ticket.'],
          ['Hold on, hold on, hold on.', 'Now they are nervous too.'],
        ]),
        match('What would a caller from abroad say?', { 'Open the TV': 'Turn on the TV', 'My tooth is painful': 'My tooth hurts', 'I will fetch her at the airport': 'I will pick her up at the airport', 'Fill up the form': 'Fill out the form' }, 'All of these are fine at home. On an international line they cost you a "sorry, what?"'),
        read('Sir and ma\'am', ['Here, "sir" and "ma\'am" are polite everywhere. In the US they are fine too, but every sentence with "sir" sounds like the army. Use the name, once or twice.', '"Ma\'am Jennifer" does not exist abroad. It is "Jennifer" or "Ms. Miller".']),
        sort('Fine on an international call, or only at home?', { 'Fine everywhere': ['Turn off your modem', 'Thank you for your patience, Mr. Hill'], 'Better at home': ['Close your modem first, sir', 'Ay, sorry po'] }, '"Po" is one of the kindest little words in the world. It just does not travel.'),
        read('The little sounds', ['F and P, V and B, short I and long E: "fill" and "feel", "ship" and "sheep", "coffee" and "copy". They change the meaning.', 'You do not have to lose your accent. Practise five words that you say every day at work, slowly, in front of a mirror. That is enough.']),
        pick('A customer hears "I will pill up the porm for you" and is confused. What helps in this moment?', ['Say it in other words: "I will complete the document for you"', 'If a word does not arrive, take another one. That is faster than repeating it five times.'], [
          ['Say the same sentence louder', 'The volume was not the problem.'],
          ['Spell the whole sentence', 'Please do not.'],
          ['Pretend that the line is bad', 'It is a lie, and it does not help.'],
        ]),
      ],
    },
    {
      id: 'eng-spell',
      title: 'Letters, numbers, dates',
      goal: 'pass on names and numbers without a single mistake',
      steps: [
        read('B, D, P, T, V, E', ['On the phone they all sound the same. So nobody spells with letters alone. You use words that everybody knows.', 'There is an official list, made for pilots. A normal word works too: "M as in Mike, N as in Nancy".']),
        read('The pilot alphabet', 'Learn your own name first. Then the letters that people mix up: B, D, F, M, N, P, S, T, V.', {
          show: table(['Letters', 'Words'], ['A to F', 'Alfa, Bravo, Charlie, Delta, Echo, Foxtrot'], ['G to L', 'Golf, Hotel, India, Juliett, Kilo, Lima'], ['M to R', 'Mike, November, Oscar, Papa, Quebec, Romeo'], ['S to Z', 'Sierra, Tango, Uniform, Victor, Whiskey, X-ray, Yankee, Zulu']),
        }),
        type('Which letter is "Papa Alfa Tango"? Type the word.', ['pat'], 'P, A, T. It could be a name: Pat.', { prompt: 'Word:', hint: 'Only the first letter of each word' }),
        type('How do you say the letter V in the pilot alphabet?', ['victor', 'v as in victor'], 'Victor. Without it, half of the world writes down a B.', { prompt: 'V as in', hint: 'A first name for men, with six letters' }),
        read('Fifteen or fifty', ['They sound alike on a bad line. So say it twice, in two ways: "fifteen, one five".', 'And long numbers go in groups: 0917, pause, 555, pause, 0134. Let them repeat it, or repeat it yourself.']),
        pick('You note a card reference: "It ends in 5, 0, 1, 5." What do you do next?', ['Read it back: "five, zero, one, five, is that right?"', 'Reading back takes four seconds. Finding a wrong number takes forty minutes.'], [
          ['Write 5050', 'And that is how it happens.'],
          ['Say "got it"', 'Do you?'],
          ['Ask them to send a letter', 'It is not 1987.'],
        ]),
        read('The date trap', ['03/04/2026 is 4 March in the US and 3 April in the UK, in Australia and in most of the world.', 'Never write a date for somebody abroad with numbers only. Write "4 March 2026", and nobody can get it wrong.']),
        pick('A client in Chicago writes: "Please send it by 05/06." When is that?', ['6 May', 'Americans write the month first.'], [
          ['5 June', 'That would be the way in London.'],
          ['The 5th or the 6th', 'It is one date, not a choice.'],
          ['At five past six', 'Creative.'],
        ]),
        many('What can go wrong when somebody gives you a phone number?', ['You hear 15 instead of 50', 'You swap two digits when you write it down', 'You miss the pause and lose one digit'], ['The number is too polite', 'Numbers sound different at night'], 'Read it back. Always. Even if you are sure. Especially if you are sure.'),
      ],
    },
    {
      id: 'eng-tone',
      title: 'The tone makes the music',
      goal: 'say no, sorry and please wait in a way that keeps people on your side',
      steps: [
        read('Start with what you can do', ['"I cannot do that" closes a door. "What I can do is this" opens another one. Both tell the truth, and only one of them starts a fight.']),
        read('Turn it around', 'The message is the same. The feeling is not.', {
          show: table(['Closed', 'Open'], ['You have to call tomorrow', 'If you call tomorrow after 9, my colleague can do it right away'], ['That is not my department', 'I will connect you with the right person'], ['We do not have that', 'It comes back on Friday. Shall I send you a message?'], ['You did it wrong', 'Let us try it together once more']),
        }),
        sort('Which one opens a door?', { Opens: ['Here is what I can do for you today', 'I will find out and call you back by 4'], Closes: ['You should have told us earlier', 'That is our policy'] }, '"That is our policy" may be true. But nobody ever calmed down because of it.'),
        read('Understanding first, solving second', ['An upset person does not hear a solution. First they need to know that you heard them. One sentence is enough, if it is about them.', '"You waited three days, and nobody called. That is annoying." Then breathe. Then solve.']),
        pick('"I was charged twice, and I need that money for my rent!" What do you say first?', ['Being charged twice right before the rent is due is awful. Let me find that second payment.', 'You repeated what happened and what it means for them. Now they listen.'], [
          ['Please calm down.', 'In the history of the world, nobody has ever calmed down because of this sentence.'],
          ['I understand your frustration.', 'They have heard it from every machine. Say what frustrates them.'],
          ['Your bank did that.', 'Perhaps. But now you are two people who blame somebody.'],
        ]),
        talk('A bad morning', 'm:Mr. Doyle', 'Mr. Doyle has been transferred three times. You are number four.', [
          { they: 'If you put me through to somebody else, I am going to scream.', you: [['You have told this story three times already. You will not tell it a fourth time. I am staying with you.', 28, 'You heard the real problem: being passed around.'], ['Please do not scream, sir.', -16, 'He was not asking for permission.'], ['What is your concern?', -10, 'That is the fourth time. He warned you.']] },
          { they: 'Fine. Your bill says 89 dollars. It was always 59.', you: [['It went up by 30 dollars, and nobody told you why. I am opening the bill now.', 24, 'Short, about him, and something happens.'], ['Did you read the terms?', -22, 'Nobody has ever read the terms. Not even you.'], ['Prices change, sir.', -14, 'So do providers.']] },
          { they: 'And how long will that take?', you: [['Two minutes. I will talk you through what I see while I look.', 20, 'A number, and he is not alone with the silence.'], ['As soon as possible.', -8, 'That is what the other three said.'], ['It depends.', -10, 'On what?']] },
        ], 'It was a discount that had ended. You explained it, found him a new one, and he did not scream.'),
        read('Sorry is a strong word', ['Use it once, and mean it: "I am sorry that this happened." If you say it in every sentence, it turns into a hiccup.', 'And do not say sorry for things you did not do wrong. "Thank you for waiting" is better than "sorry for the wait".']),
        many('Which sentences are better than "Calm down"?', ['Let us sort this out together.', 'I can see why you are angry about that.', 'Give me two minutes, and I will know more.'], ['Relax.', 'There is no need to shout.'], 'If the voice gets louder, make yours quieter and slower. It is contagious, in a good way.'),
      ],
    },
    {
      id: 'eng-small',
      title: 'Small talk and big differences',
      goal: 'chat for a minute with people from abroad without stepping on a toe',
      steps: [
        read('One minute of weather', ['Small talk is the oil between two strangers. It is not about the weather. It says: I am friendly, and we have time to breathe.', 'You do not need stories. A question and a nice reaction are enough.']),
        sort('Good for a minute of small talk?', { 'Go ahead': ['The weather where they are', 'The weekend that just was', 'Their dog that barks in the background'], 'Leave it': ['Politics', 'Money and age', 'Why they are not married'] }, 'In many countries, "how old are you?" and "are you married?" are questions for close friends. Not even for those, sometimes.'),
        read('Same language, other country', 'Three quick maps. They are clichés, but they help you not to be surprised.', {
          show: table(['Where', 'What to expect'], ['US', 'Friendly from the first second. "How are you?" is a hello, not a question'], ['UK', '"Not bad" is praise. "With respect" means trouble. Queues are holy'], ['Australia', 'First names, jokes, short sentences. "No worries" ends everything']),
        }),
        pick('A British client writes about your work: "Not bad at all." How is he?', ['Very happy', 'In British English, that is close to applause.'], [
          ['Disappointed', 'That would sound like "It is certainly an interesting approach".'],
          ['Neutral', 'It sounds like it, but no.'],
          ['Angry', 'Then he would write "I was hoping for something else".'],
        ]),
        read('Other numbers', ['Americans count in miles, pounds, gallons and Fahrenheit. 100 degrees there is a hot day, not a boiling pot. A ZIP code has five digits.', 'In the UK the postcode has letters: LS1 4AP. In Australia it has four digits, and Christmas is in summer.']),
        type('A caller in Phoenix says it is 100 degrees outside. In Celsius that is about ... ?', ['38', '37.8', '38 degrees', '37', '38 c'], 'About 38. Take away 30 and halve it: 35, close enough for small talk.', { prompt: 'Celsius:', hint: 'As warm as you are when you have a slight fever' }),
        read('When you did not get the joke', ['Laugh a little and go on. Nobody will ask you to explain it.', 'And if you did not understand the sentence, never say "yes". Say: "I want to get this right. Could you say that once more?"']),
        pick('The client talks very fast, and you understood half of it. What is best?', ['"I want to get this right. You need the list by Friday, and the second thing was?"', 'You show what you got and ask for the missing part. That is professional, not weak.'], [
          ['"Yes, noted."', 'What exactly?'],
          ['"Can you repeat everything?"', 'He will, at the same speed.'],
          ['Do the half that you understood', 'And hope it was the important half.'],
        ]),
      ],
    },
    {
      id: 'eng-write',
      title: 'Writing without a red pen',
      goal: 'write chats and mails without the mistakes that everybody notices',
      steps: [
        read('Five mistakes', ['Most mistakes do not matter. A few of them make people stumble. Learn these five, and your texts look twice as good.']),
        read('The five', 'Each of them has a trick.', {
          show: table(['Mix-up', 'Trick'], ['your / you\'re', 'Can you say "you are"? Then you\'re'], ['its / it\'s', 'Can you say "it is"? Then it\'s'], ['their / there / they\'re', 'Belongs to them, a place, they are'], ['advice / advise', 'Advice is a thing you give. To advise is what you do'], ['informations, equipments', 'These words have no s. Never']),
        }),
        pick('Which sentence is right?', ['Your order is on its way.', 'The order belongs to you: your. The way belongs to the order: its.'], [
          ["You're order is on it's way.", '"You are order is on it is way"? No.'],
          ['Your order is on it\'s way.', 'Half right. "On it is way" does not work.'],
          ['You\'re order is on its way.', 'The other half.'],
        ]),
        spot('Where is the mistake?', ['Thank you for your message.', 'I checked your account this morning.', 'We received all the informations.', 'The refund is on its way.', 'You will get it by Tuesday.'], 2, 'Information has no plural. "We received all the information."'),
        read('Time words', ['"I already sent it yesterday" is fine here. Abroad it is "I sent it yesterday" or "I have already sent it". If there is a clear time, take the simple past.', '"I will send it later" sounds like never. Name the hour.']),
        type('Fill in one word: "I ____ the file yesterday." (send)', ['sent', 'emailed'], 'Yesterday is over, so: sent.', { prompt: 'Word:', hint: 'The past of "send"' }),
        read('Kindly, do the needful', ['"Kindly revert back to me at your earliest convenience" comes from very old letters. People abroad smile, or get nervous.', 'Write "Could you send me the file by Friday? Thank you." That is polite and human.']),
        pick('Which sentence would you send to a client in Melbourne?', ['Could you please check the draft and tell me what you think by Wednesday?', 'A clear question, a date, a please.'], [
          ['Kindly do the needful and revert.', 'What is the needful, and where should they revert to?'],
          ['Pls check asap tnx', 'That is for your cousin.'],
          ['You have to check the draft.', 'It is their money. They have to do nothing.'],
        ]),
        order('Put the lines of this chat in the best order', ['Hi Greg, the price list is done.', 'I changed the three prices you marked.', 'One question: should "metal roofs" stay in?', 'If I hear from you by 3 PM your time, it goes online today.'], 'What is done, what changed, what you need, by when.'),
        many('What do you check in ten seconds before you send a text?', ['The name', 'Your / you\'re and its / it\'s', 'Is it clear what they should do?'], ['If there are enough long words', 'If it fills the screen'], 'Read it once as if you had received it.'),
      ],
      ask: { q: 'How is your written English?', hits: ['An honest level, and what you do to get better', 'You write short and check names, numbers and dates', 'Offer to show a text or to write one right there'] },
    },
  ],
};
