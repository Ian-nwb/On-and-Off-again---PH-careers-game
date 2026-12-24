# Off & On Again

An IT help desk simulator for Android, with a whole school inside. It begins with "what is a computer" and ends with a job interview. In between you sit in the basement of a freight company, and people call you.

No account, no server, no ads. The app does not even ask for permission to use the internet.

![Eight screens: the tower, the lessons, a moving diagram, the command line, a PC in 3D, a cable, your progress and your stickers](docs/screens.webp)

## Get it

**The latest release** is under [Releases](https://github.com/Ian-nwb/ITHD-simulator-/releases). Download `off-and-on-again.apk` on your phone and open it. Android asks once if your browser may install apps.

A new version installs over the old one, and your progress stays. It needs Android 8 or newer, and takes about 4 MB.

## What is in it

**Desk.** The job itself.

- A tutorial with Mags, your boss, who walks you through the first ticket.
- A first week written by hand: 28 tickets, from a PC that has not restarted in 47 days to a fake CFO on the phone.
- Every week after that is dealt from 38 causes and 5 kinds of major incident. The same complaint can have five different reasons, so guessing stops working.
- A career from Trainee to Head of IT, a daily shift, and single tickets to practise one skill.

**Learn.** From zero to job ready.

- 14 courses with 110 lessons, about eight hours. Computers from zero, the help desk, finding the cause, people, Windows, networks, the command line, hardware, accounts, Microsoft 365, security, the bigger picture, getting the job, and deep dives for later.
- Diagrams that move, 468 questions, a test and a certificate for every course, a placement test, a short exam and a full one.
- Cards that come back just before you forget them, a word list, and 143 interview questions with a place to write your own stories.

**Lab.** Your hands, not your memory.

- A practice PC with a command prompt and PowerShell. Type what you like: 24 missions, and 12 ways to break it and find out why.
- A PC in 3D. Build it part by part, or repair one of 8 that will not start.
- Seven quick games: ports, subnets, phishing, crimping a cable, triage, plugs and words.

**You.**

- How ready you are for the eight things that job ads ask for, and what to do next.
- Honest lines for your resume, 42 stickers for your laptop, and a basement to decorate.
- A backup as a piece of text that you can keep or move to another phone.

## Is it like the real job?

That is the point of it. You set the priority from impact and urgency, work against SLA clocks, verify callers before you touch an account, read `ipconfig`, link tickets, declare a major incident, escalate with evidence, and get marked on your notes. What it leaves out: long quiet afternoons.

The advice in the game follows these sources:

- [CISA AA23-320A](https://www.cisa.gov/news-events/cybersecurity-advisories/aa23-320a): attackers who call help desks to get passwords and MFA reset
- [CISA ransomware checklist](https://www.cisa.gov/stopransomware/ive-been-hit-ransomware): isolate first, power off only if you cannot disconnect
- [Microsoft: a compromised email account](https://learn.microsoft.com/en-us/defender-office-365/responding-to-a-compromised-email-account): reset, revoke, check rules and sign-in methods
- MetricNet service desk benchmarks, for the averages shown in the review
- The ServiceNow priority matrix, CompTIA A+ objectives, and what L1 job ads ask for

SLA times are shorter than in most companies, so that a day fits on a phone. Every company sets its own. A certificate from this app is for your wall, not for your resume. The exams that employers know are CompTIA A+ and the ones from Microsoft.

## Build it

```bash
npm ci
npm run dev        # http://localhost:5173, in the browser
npm test           # plays every ticket, mission and shift
npm run android    # makes the folder android/, open it in Android Studio
```

Every push to `main` also builds an APK on GitHub: **Actions**, then **Android app**, then the latest run, at the bottom of the page. If you publish a release with a new tag, the APK is attached to it a few minutes later.

The builds are signed with `mobile/testing.keystore`. That key is public on purpose, so that a new version installs over the old one. Before you hand the app to strangers, use your own key: set the secrets `ANDROID_KEYSTORE_BASE64`, `ANDROID_KEYSTORE_PASSWORD`, `ANDROID_KEY_ALIAS` and `ANDROID_KEY_PASSWORD`.

A push to a branch called `emulator` builds the same app and plays it on a virtual phone without a connection. The script is `mobile/try.mjs`.

## How it works

The game is a pure function: `apply(shift, action)` returns the next shift. There is no randomness outside the seed and no clock outside the game, so the same actions always give the same result. That is how the tests can play every shift from start to end.

| Folder | What is there |
| --- | --- |
| `src/game/engine` | Rules, scoring, the simulated PCs and their terminal |
| `src/game/content/tickets` | The tutorial and the first week, one file per day |
| `src/game/content/generated` | Families, causes and incidents for everything after it |
| `src/school` | Courses, interview questions, and the word list that builds itself |
| `src/lab` | The practice PC, its two shells, missions, faults, and the steps of the PC builder |
| `src/games` | What the seven quick games ask |
| `src/world` | The tower, the classroom, the basement and the PC: three.js and GSAP, no model files |
| `src/ui` | Screens and panels, React and plain CSS |
| `src/audio` | All sounds, made in the browser |
| `mobile` | What turns the build into an Android app |

### Add a lesson

Open a course in `src/school/courses` and add an entry to `lessons`. A lesson is a list of steps: `read`, `words`, `parts` and `flow` explain something, `pick`, `many`, `order`, `match`, `sort`, `type` and `spot` ask something. The questions turn into cards by themselves, and the words appear in the word list. The tests tell you if a lesson is too long, too thin, or has two right answers.

### Add a cause

Pick a family in `src/game/content/generated` and add an entry to `causes`: what is broken in the simulated PC, what the person answers, what fixes it, and the note a good tech would write. Then add the ideal path to `tests/solutions.ts`. The tests play it for everybody it can happen to, and check that the list of questions does not give the answer away.

## Privacy

Nothing leaves the phone. There is no server, no tracking and no permission to use the internet. The app asks to show notifications only if you switch on the daily reminder.

## Fonts

Bagel Fat One and Atkinson Hyperlegible Next and Mono, both under the SIL Open Font License. The licences are next to the files in `src/ui/fonts`.
