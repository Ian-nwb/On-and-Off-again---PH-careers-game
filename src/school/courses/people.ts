import { type Course, chat, many, match, order, pick, read, sort, spot, stack, table, talk, words } from '../types';

export const people: Course = {
  id: 'people',
  stage: 1,
  title: 'People',
  line: 'The half of the job that no machine does for you',
  thing: 'user',
  color: '#2fb36b',
  lessons: [
    {
      id: 'people-open',
      title: 'The first ten seconds',
      goal: 'open and close a call so that people relax',
      steps: [
        read('They decide fast', ['Whoever calls has already tried for twenty minutes, is late with something, and feels a bit stupid. In ten seconds they decide if you are going to help or if this will be work.', 'You do not need a perfect voice. You need to sound as if you were glad they called.']),
        order('A good opening', ['Company or team name', 'Your name', 'An offer to help', 'Listen without interrupting', 'Repeat the problem in your words'], '"IT help desk, this is Alex. What can I do for you?" Then be quiet. The next minute belongs to them.'),
        pick('Which answer would you like to hear?', ['"IT help desk, Alex speaking. How can I help?"', 'Who, where, and an offer. Four seconds.'], [
          ['"Yes?"', 'Did I call the right place? Is somebody angry already?'],
          ['"Ticket number?"', 'They called because they do not have one.'],
          ['"Thank you for calling the Mostly Freight Service Excellence Center, your call may be recorded, my name is..."', 'By now they have hung up.'],
        ]),
        read('Say what you are doing', ['Silence on the phone feels broken. You are reading a log. They hear nothing and think you have left.', 'So think out loud: "I am looking at your account. This takes a few seconds." You are not wasting time, you are holding their hand.']),
        read('Hold is a question', ['Never put somebody on hold without asking. Say why, say how long, and come back before that time is over, even if you have nothing yet.'], {
          show: chat(['You', 'I need to ask a colleague about this. Is it okay if I put you on hold for two minutes?'], ['Caller', 'Sure.'], ['You', 'Thanks for waiting. He is still checking. Would you like to hold a bit longer, or shall I call you back before ten?']),
        }),
        pick('You said two minutes, and it is taking longer. What do you do after two minutes?', ['Go back, say so, and offer a call back', 'Two minutes of silence feel like ten. Coming back on time is what makes the waiting bearable.'], [
          ['Keep working until you have the answer', 'You will come back to an empty line.'],
          ['Hope they like the music', 'Nobody likes the music.'],
        ]),
        read('Ending well', ['Three things: what you did, what happens next, and is there anything else. Then let them hang up first.', '"The printer is back on your PC. If it disappears again, reply to the email and it lands on my desk. Is there anything else?"']),
        many('What belongs at the end of a call?', ['They try it while you are still there', 'What you did, in one sentence', 'What to do if it comes back', 'Anything else?'], ['A list of everything you tried', 'Who is to blame', 'Hanging up as soon as it works'], 'People remember the last thirty seconds. Make them good.'),
      ],
      ask: { q: 'How do you make a good first impression on the phone?', hits: ['Name, team, an offer to help', 'Let them finish, then repeat it back', 'Say what you are doing during silence', 'Close with a test and a next step'] },
    },
    {
      id: 'people-plain',
      title: 'Plain words',
      goal: 'explain anything without a single word of jargon',
      steps: [
        read('They are not stupid', ['The person who asks you how to attach a file closes the books of a company with four hundred people. You could not do her job for an hour.', 'She does not know your words. That is all.']),
        match('Translate it', { 'DNS cache': 'An old address the PC remembered', Bandwidth: 'How much fits through the line', 'Two-factor': 'A second proof with your phone', 'Print spooler': 'The waiting line for print jobs', 'User profile': 'Your personal settings on this PC' }, 'If you cannot say it simply, you have found something to learn.'),
        pick('How do you explain to Fe why her PC needed a restart?', ['"Some leftovers from the past weeks were in the way. The restart cleared them out."', 'True, short, and she could tell somebody else.'], [
          ['"The memory leak in the add-in caused paging."', 'She heard: blah leak blah.'],
          ['"Computers do that."', 'It explains nothing and sounds as if you did not want to.'],
          ['"You had too many things open."', 'Maybe. It also sounds like it was her fault.'],
        ]),
        read('One step, one breath', ['When you guide somebody, give one step at a time. Then stop until they are there. Not three steps in one sentence.', 'And say what they should see, so that both of you know they are in the right place.'], {
          show: chat(['You', 'At the bottom of the screen is a row of small pictures. Do you see a yellow folder?'], ['Fe', 'Yes.'], ['You', 'Click it once. A window opens, and on the left side it says Documents. Is it there?']),
        }),
        sort('Clear, or only clear to you?', { 'Clear to everybody': ['Bottom right, next to the clock', 'The big blue button', 'The key left of the space bar with the window on it'], 'Only clear to you': ['In the system tray', 'Hit the CTA', 'Do a WinKey R'] }, 'Position, color, shape, text. Everybody can use those four, on every screen in the world.'),
        read('Pictures work', ['Counter and pantry for memory and storage. Tap and pipe for Wi-Fi and internet. Phone book for DNS. A picture stays in the head long after the word is gone.', 'Keep a few ready. You will use the same ten for your whole career.']),
        pick('A user asks: "Why do I need this VPN thing at home?" Best answer?', ['"It is a private tunnel from your kitchen to the office. Without it, the files here do not know you are one of us."', 'A picture and a reason that matters to them.'], [
          ['"Because of the security policy."', 'It is a rule, not a reason.'],
          ['"It encapsulates your traffic with IPsec."', 'It does. And?'],
          ['"Everybody has to."', 'Correct and useless.'],
        ]),
        read('Never say "just"', ['"Just open the settings." "It is easy." "Obviously." If it does not work for them now, they are too stupid for something easy.', 'Take the words out and the sentence gets better by itself.']),
        spot('Which sentence makes a person feel small?', ['Let us look at it together.', 'You just have to click on Properties, it is really easy.', 'Can you read me what it says there?', 'Take your time, I am here.'], 1, '"Just" and "really easy" in one sentence. If she does not find it, now she has two problems.'),
      ],
      ask: { q: 'Explain DNS to somebody who is not technical.', hits: ['A picture, like the contacts on your phone', 'You type a name, it finds the number', 'Without it the site is up, but you cannot find it', 'Stop after three sentences and check if it landed'] },
    },
    {
      id: 'people-angry',
      title: 'When somebody is angry',
      goal: 'bring a furious person back to a normal conversation',
      steps: [
        read('It is not about you', ['Angry people are usually scared: of missing a deadline, of losing work, of looking bad. You are the first human they can shout at.', 'If you defend yourself, there are two angry people. If you do not, there is only one, and he gets tired.']),
        read('Four moves', 'Many companies teach some version of this. It works on relatives as well.', {
          show: stack(['Listen', 'All of it. Do not interrupt, not even with the solution'], ['Name it', '"You have a deadline at noon and the file will not open. That is a bad morning."'], ['Say sorry', 'For the situation, not for being guilty. "I am sorry this hits you today"'], ['Act', 'What you will do, right now, and when they hear from you']),
        }),
        order('Bring them down in order', ['Let them finish', 'Say what you heard', 'Say you are sorry about it', 'Say what you will do now', 'Do it and report back'], 'The solution comes fourth. Offered first, it does not get in.'),
        many('Which sentences help?', ['"I can hear that this is costing you the whole morning."', '"Here is what I am going to do now."', '"You were passed around, and that should not happen."'], ['"Calm down."', '"That is not my department."', '"As I already told you..."'], 'In the history of the world, nobody has ever calmed down because somebody said "calm down".'),
        talk('Dennis has a pitch in twenty minutes', 'dennis', 'Dennis works in sales. The projector shows nothing, the customer is in the lobby, and he has already called twice.', [
          {
            they: 'This is the THIRD time I am calling! Nobody does anything down there! I have a customer in twenty minutes and this thing is BLACK!',
            you: [
              ['Three calls and twenty minutes left. That is awful. I am with you until this works. What do you see on the screen?', 28, 'You heard him, you are staying, and you are already working.'],
              ['Please calm down, sir.', -25, 'He was at eight. Now he is at ten.'],
              ['I only see one ticket from you.', -20, 'You may be right. He has a customer in the lobby.'],
            ],
          },
          {
            they: 'Nothing! It says no signal! It ALWAYS does this!',
            you: [
              ['No signal means the projector is fine and only the picture is missing. Which cable goes into your laptop?', 18, 'A bit of good news and a question he can answer.'],
              ['Always? Since when exactly?', -14, 'Good question. For tomorrow.'],
              ['Have you tried turning it off and on?', -6, 'It might even help. He hears that you are reading from a card.'],
            ],
          },
          {
            they: 'The one with the... flat one. HDMI. It is in!',
            you: [
              ['Great. Press the Windows key and P together. A small menu comes up. Choose Duplicate.', 20, 'One step, and he can see if it worked.'],
              ['Then it must be the driver.', -12, 'Nineteen minutes. Not the moment for theories.'],
              ['Are you sure it is in?', -10, 'He just said so. Ask him to push it in once more, that is different.'],
            ],
          },
          {
            they: '...Oh. There it is. Okay. Okay. Sorry for shouting.',
            you: [
              ['No problem, I would have shouted too. Good luck! I will look at that room this afternoon so that it stops doing this.', 14, 'Generous, and you solve the next call before it comes.'],
              ['It happens.', 3, 'Friendly. And tomorrow somebody else calls about the same room.'],
              ['You could have asked nicely.', -22, 'He had just said sorry.'],
            ],
          },
        ], 'Three minutes, one key combination. The key combination was the easy part.'),
        read('There is a line', ['Angry is fine. Insults are not. You may say: "I want to help you, and I can do that when we talk to each other normally." Once, calmly.', 'If it goes on, end the call, tell your lead and write it down. That is not failing. No job includes being insulted.']),
        pick('A caller insults you personally, for the second time, after you asked him to stop. What now?', ['Say that you are ending the call, hang up, tell your team lead', 'You gave a warning, you were polite, and now you protect yourself. Your lead wants to hear it from you first.'], [
          ['Take it, he is a manager', 'His title does not include that.'],
          ['Insult him back', 'For five seconds it will be wonderful.'],
          ['Put him on hold until he gives up', 'He will be back, with a better reason.'],
        ]),
      ],
      then: { drill: 'meeting' },
      ask: { q: 'Tell me about a time you dealt with a difficult person.', hits: ['The situation in one sentence', 'You listened first and named the problem', 'What you did and when you reported back', 'How it ended, and what you changed afterwards'] },
    },
    {
      id: 'people-no',
      title: 'Saying no',
      goal: 'refuse something and still be the person they like to call',
      steps: [
        read('Some things you may not do', ['Reset a password for somebody you could not verify. Install a game. Give the intern access to payroll. The answer is no, and you are the one who says it.', 'A bad no is a wall. A good no is a detour.']),
        read('No, because, instead', 'Three parts. The last one is the important one.', {
          show: table(['Part', 'Example'], ['No', 'I cannot give you access to that folder myself'], ['Because', 'Its owner decides who gets in, and that is Arturo'], ['Instead', 'I will send him the request now, you get a copy, and I check at two']),
        }),
        pick('Theo wants admin rights "for five minutes" to install a font tool. What do you say?', ['"I cannot hand out admin rights, that is how viruses get in. Send me the tool and I will check it and install it for you."', 'No, because, instead. He gets his tool and nobody gets a hole.'], [
          ['"No."', 'A wall. He will look for another door.'],
          ['"Okay, but only five minutes."', 'It is never five minutes. And nobody remembers to take it back.'],
          ['"Ask your manager."', 'His manager does not know what a font tool is either.'],
        ]),
        read('Do not hide', ['"The system does not let me" is weak. "The policy says" is a bit better. "We do this so that nobody else can call and get into your account" is a reason, and people accept reasons.']),
        match('Same no, better words', { 'That is not my job': 'I will find out who does this', 'You cannot do that': 'Here is what would work', 'I do not know': 'I will find out and call you at two', 'It is against policy': 'It protects your account, let me show you how' }, 'Read the right side out loud a few times. They will come out by themselves when you need them.'),
        talk('Marco wants to skip the check', 'marco', 'Marco calls from an unknown number. He has a new phone and needs his MFA moved. He is in a taxi.', [
          {
            they: 'New phone, and now I cannot get into my mail. Just move the MFA over. You know me!',
            you: [
              ['I do, and I still have to check, because somebody could say exactly the same thing. I will call your number from the directory.', 18, 'A reason that is about protecting him.'],
              ['Sure, one moment.', -10, 'It sounds like Marco. That is what the thief practised for.'],
              ['No. Policy.', -16, 'Right answer, wrong door.'],
            ],
          },
          {
            they: 'That number is on the old phone, and the old phone is dead! I am in a TAXI!',
            you: [
              ['Then your manager can confirm it is you. I am calling her now, and you stay on the line. Two minutes.', 22, 'You found another way that is just as safe.'],
              ['Okay, what is your birthday then?', -20, 'It is on his profile page. That is no check at all.'],
              ['Then I cannot help you.', -20, 'There is nearly always a second way. Look for it.'],
            ],
          },
          {
            they: 'Fine. ...She is going to laugh at me.',
            you: [
              ['Probably. But nobody else gets into your mailbox today. She said yes, so here we go.', 20, 'Light, quick, and the rule stayed whole.'],
              ['You should have planned for this.', -18, 'True. Save it for the article in the knowledge base.'],
              ['Rules are rules.', -4, 'He had already agreed. No need to win twice.'],
            ],
          },
        ], 'He got his mail, and he will tell the story as "they are really careful down there". That is a compliment.'),
        pick('Somebody important says: "Do it, I will take responsibility." What does that change?', ['Nothing about the check. Offer to call them back', 'Anybody can say that sentence, and thieves love it. The rule protects the important person most of all.'], [
          ['Then it is fine', 'If it goes wrong, the log shows your name.'],
          ['Do it, but record the call', 'Then you have a recording of a break-in.'],
          ['Ask how important they are', 'Funny. Do not.'],
        ]),
      ],
      ask: { q: 'A senior manager asks you to skip a security step. What do you do?', hits: ['Stay friendly, do not skip it', 'Explain what the step protects', 'Offer a second, equally safe way', 'If they insist, bring in your lead'] },
    },
    {
      id: 'people-write',
      title: 'Writing to users',
      goal: 'write messages that get read, understood and answered',
      steps: [
        read('Most of it is text', ['Chat, tickets, emails, announcements. A tired person reads them on a phone between two meetings.', 'So: the important thing first, short sentences, one question at a time.']),
        spot('Which first line would you keep?', ['Dear colleague, we hope this message finds you well.', 'As per our previous correspondence regarding the above-mentioned matter,', 'Your new laptop is ready. You can pick it up in the basement until 17:00.', 'This is to inform you that an action may be required on your side.'], 2, 'Everything they need, in the preview on the phone.'),
        order('A good answer in a ticket', ['Hi and their name', 'The answer or the result', 'What they need to do, step by step', 'What happens next and when', 'Your name'], 'If there is only one thing they read, it is the second line.'),
        pick('You need three things from a user. How do you ask?', ['As a short numbered list', '1, 2, 3. They answer 1, 2, 3. In a paragraph they will answer the first and forget the others.'], [
          ['In one long sentence', 'You will get one answer.'],
          ['In three separate emails', 'You will get none.'],
          ['"Please send more information"', 'Which?'],
        ]),
        read('Outage messages', ['When many people are affected, one message saves you fifty calls. What is broken, who is affected, what you are doing, when the next update comes.', 'Send the next one at that time. Even if it only says: "Still working on it."'], {
          show: chat(['IT', 'Since 09:05, email does not load on 2F and 3F. Teams and files work. We are on it. Next update at 09:30.'], ['IT', '09:30: We found the cause and are replacing a part. Email should be back by 10:15. Next update at 10:15 at the latest.'], ['IT', '10:08: Email works again. Sorry for the bad start. If it does not work for you, please reply here.']),
        }),
        many('What does a good outage message contain?', ['What does not work', 'Who is affected', 'When the next update comes', 'What people can use meanwhile'], ['The name of the person who broke it', 'Technical details of the switch', 'A guess that sounds like a promise'], '"Should be back by" is a hope. "Will be back at" is a promise. Choose carefully.'),
        read('Tone', ['Text has no voice. "Fine." can be friendly or deadly. If in doubt, add the few words you would have smiled.', 'No jokes about the user, no irony, no capitals. And read it once more before you press Send.']),
        pick('Which one sounds like somebody you would like to work with?', ['"I could not reach you by phone. When would be a good time today?"', 'Same facts, and an open door.'], [
          ['"You did not answer your phone."', 'It sounds like a complaint.'],
          ['"Called. No answer. Closing ticket."', 'They will write back, and not a nice message.'],
          ['"???"', 'No.'],
        ]),
      ],
      ask: { q: 'How would you tell the whole company about an outage?', hits: ['What, who, since when, workaround', 'Time of the next update, and keep it', 'No jargon and no blame', 'A final message when it is over'] },
    },
    {
      id: 'people-remote',
      title: 'On somebody else\'s screen',
      goal: 'take over a PC without making anybody nervous',
      steps: [
        read('Imagine a stranger in your kitchen', ['That is how it feels when somebody moves your mouse. There may be a private chat open, a salary table, or a holiday booking.', 'So you ask first, you say what you do, and you only touch what you came for.']),
        order('A polite remote session', ['Ask if you may connect', 'Let them close private things', 'Say what you are about to do', 'Do only that', 'Disconnect and say so'], 'Asking takes four seconds. Not asking costs you their trust for years.'),
        pick('While you are connected, a message pops up: "Did you hear about Nina and the..." What do you do?', ['Look away, say nothing, tell nobody', 'You saw it because of your job. It stays there. People must be able to rely on that, or they will stop calling.'], [
          ['Read quickly, it is interesting', 'And then you know something you should not.'],
          ['Tell a colleague, without names', 'Everybody works with a Nina.'],
          ['Say "Ooh, what about Nina?"', 'Now everybody is embarrassed, including Nina.'],
        ]),
        read('They still have to trust the caller', ['Criminals use the same tools. They call and say: "Hello, this is IT, please open Quick Assist and read me the code."', 'So make it easy to check you: say your name, let them call back the help desk number, and never connect out of the blue.'], { tip: 'If somebody is suspicious of you, say thank you. They are doing it right.' }),
        many('Which of these is okay during a session?', ['"I am opening the settings now."', '"Could you type your password? I will look away."', '"I need to restart. Is everything saved?"'], ['Ask for the password to type it yourself', 'Look into other folders while you wait', 'Leave the session open for later'], 'Never know their password. Let them type it, always.'),
        read('Let them drive sometimes', ['If they do it themselves while you watch, they will not have to call next time. It takes a minute longer today and saves ten tickets this year.', 'Not when there is a deadline. Then you drive.']),
        words('Tools you will meet', {
          'Quick Assist': "Microsoft's own tool in Windows. They type a code, you see their screen.",
          'Remote Desktop': 'Signs you in to a PC as yourself. The user sees nothing.',
          'Remote support tool': 'TeamViewer, ScreenConnect, BeyondTrust and others. Your company picks one.',
          Shadowing: 'Watching a session together with the user.',
        }),
        pick('Remote Desktop or a support tool: the user should see what you do. Which one?', ['A support tool like Quick Assist', 'Both of you see the same screen. Remote Desktop takes the PC over and shows the user a locked screen.'], [
          ['Remote Desktop', 'Great for servers. The user would only see the sign-in screen.'],
          ['Either, it is the same', 'Ask Dennis, who suddenly looked at a locked PC in the middle of a sentence.'],
        ]),
      ],
      ask: { q: 'What do you pay attention to in a remote session?', hits: ['Ask for permission and explain each step', 'Privacy: only touch what is needed', 'Never ask for the password', 'Test with the user, disconnect, note it'] },
    },
    {
      id: 'people-every',
      title: 'Everybody is different',
      goal: 'help people who hear, see, speak or work differently from you',
      steps: [
        read('There is no normal user', ['Some do not hear well. Some do not see the red button because red looks like green. Some speak your language as their third. Some have used a computer for forty years, some for four days.', 'Good support adapts. It is not extra. It is the job.']),
        read('Accents and languages', ['Speak a bit slower, not louder. Short sentences, no slang. If you did not understand, say so: "The line is bad, could you say that again?" Let the line take the blame.', 'For names and codes, use the spelling alphabet.'], { show: table(['Letter', 'Say'], ['B, P', 'Bravo, Papa'], ['D, T', 'Delta, Tango'], ['M, N', 'Mike, November'], ['S, F', 'Sierra, Foxtrot']) }),
        match('Spell it', { B: 'Bravo', D: 'Delta', M: 'Mike', N: 'November', S: 'Sierra', T: 'Tango' }, 'B, D, P and T sound the same on a bad line. One wrong letter in a PC name, and you restart a stranger.'),
        pick('You ask a user to spell the PC name and hear "MF-LT-2 something". What do you say?', ['"I have Mike Foxtrot, Lima Tango, and then I lost you. Could you give me the numbers one by one?"', 'You show what you have, so they only repeat the missing part.'], [
          ['"What?"', 'They start from the beginning, a bit louder.'],
          ['"Never mind, I will find it."', 'You will find one.'],
          ['"Can somebody else call me?"', 'Ouch.'],
        ]),
        read('Windows can do a lot', ['Magnifier (Win + Plus), Narrator that reads the screen, high contrast, bigger text, live captions, voice typing (Win + H), sticky keys.', 'Many people who need them do not know they exist. You may change somebody\'s year with one shortcut.']),
        match('What helps whom?', { Magnifier: 'Text is too small', Narrator: 'Cannot see the screen', 'Live captions': 'Cannot hear the video', 'Voice typing': 'Cannot type for long', 'Sticky keys': 'Cannot hold two keys at once' }, 'Settings, Accessibility. All of them are free and already installed.'),
        pick('A keyboard suddenly behaves strangely: every letter opens something. The user pressed Shift a few times before. What happened?', ['Sticky or filter keys came on by accident', 'Five times Shift turns on sticky keys. Press Shift five times again, or look in Settings, Accessibility, Keyboard.'], [
          ['The keyboard is broken', 'Try another one if you like. It will do the same.'],
          ['A virus', 'Hooves, not zebras.'],
          ['Wrong language', 'Then the letters would be swapped, not turned into shortcuts.'],
        ]),
        read('And the expert', ['Some callers know a lot. They have already tried ten things and will tell you all of them. Listen, because half of your work is done. Say thank you, and do not ask if it is plugged in as your first question.', 'As your third question it is allowed.']),
        sort('Would it help or hurt?', { Helps: ['Speaking a bit slower', 'Sending the steps in writing afterwards', 'Asking "is this pace okay?"'], Hurts: ['Speaking louder to a foreign accent', 'Talking to the colleague next to them', 'Guessing what they meant'] }, 'When you are not sure what somebody needs, ask them. They know best.'),
      ],
      ask: { q: 'How do you help a user who is not good with computers?', hits: ['Patience, one step at a time, no jargon', 'Describe by position, color and shape', 'Ask what they see, never assume', 'Send the steps afterwards so they can do it alone next time'] },
    },
  ],
};
