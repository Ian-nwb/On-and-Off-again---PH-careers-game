# Off & On Again

**A guide to PH careers edition**

Twelve careers under one roof. Eleven of them are jobs that people in the Philippines get hired for at a computer, the twelfth is a business of your own. Each one goes from "what is a computer" to your first day, and in between you do the work: you take the calls, balance the books, write the code, chase the packets, plan a canteen, sell turon in the rain. It is a game for Android, and it works without the internet.

No account, no server, no ads. The app does not even ask for permission to use the internet. [Thirty seconds of it, as a film.](site/public/trailer.mp4)

![Fifteen screens: the building with twelve careers, a job from each of them, and the stickers](docs/screens.webp)

## Get it

**The latest release** is under [Releases](https://github.com/Ian-nwb/On-and-Off-again---PH-careers-game/releases). Download `off-and-on-again.apk` on your phone and open it. Android asks once if your browser may install apps.

A new version installs over the old one, and your progress stays. It needs Android 8 or newer, and the file is about 5 MB.

## One company, twelve careers

Everybody works for Halo-Halo. It began in 1979 with a cart in the street. Today every floor of the Halo-Halo Center is a department, and tech support sits in the basement of the head office.

| Floor | Career | What you do there | In job ads also |
| --- | --- | --- | --- |
| Basement | Tech support | Tickets, remote sessions, a command line, a PC in 3D, and a bench where you set up Windows, routers and a first server | IT helpdesk, service desk analyst |
| 1 | Office admin and data encoder | Type without mistakes, file, take minutes, plan rooms, look after the supplies | Administrative assistant, encoder |
| 2 | Bookkeeper | Receipts, journal, bank reconciliation, payroll, VAT, a month that has to be closed | Accounting staff, accounts payable |
| 3 | Call center agent | Calls, chats and mails for an internet company and a US health plan, and content moderation | Customer service representative |
| 4 | Virtual assistant | Inbox, calendar in three time zones, travel, invoices, and clients who write at 9 PM | Executive assistant, online assistant |
| 5 | Data analyst | SQL that really runs, sheets, charts, statistics, Power Query, DAX and Apps Script | Reports analyst, MIS analyst, BI analyst |
| 6 | QA tester | Find the bugs in an app that is broken on purpose, write reports and cases, build test robots | Software tester, QA analyst |
| 7 | Web developer | HTML, CSS and JavaScript, then React and Next.js, then a back end in C# or in Java | Full stack developer, software engineer |
| 8 | Network engineer | Switches, VLANs, routing and Wi-Fi on devices with a real command line | Network administrator, NOC engineer |
| 9 | Cybersecurity analyst | Alerts, logs, phishing mails, one night with ransomware, and the report about it | SOC analyst |
| 10 | Project manager | A canteen on the roof in five weeks: charter, timeline, budget, risks, status reports, sprints and a tracker | Project coordinator, Scrum Master |
| 11 | Entrepreneur | An old cart and 500 pesos: test an idea, set a price, get the permits, sell in the rain, and see what is left | Small business owner, founder, online seller |

You can change floors whenever you like. What you have learned counts everywhere.

## What every floor has

- **A school from zero.** 690 lessons in all, five minutes each, with 3,333 questions, moving diagrams, a test for every course, a placement test and a full exam. What you got wrong comes back as a card, just before you forget it.
- **The programs of the job.** Not multiple choice about SQL, but a database. Not a picture of an editor, but an editor, and next to it the page that you are writing. 457 exercises were written by hand, and 115 more kinds are made fresh every time.
- **Work days.** A first week that somebody wrote, then a contract, then as many weeks as you like. Jobs land on your desk, the clock runs, and you decide what comes first.
- **The way in.** What job ads ask for and how much of it you can already do, honest lines for your resume, interview questions, and a course about ads, scams, papers and your first payslip. On the top floor it is the questions of a bank and a landlord instead.
- **Quick games** for one minute, cheat sheets, coins, 108 stickers for two laptops, and a basement to decorate.

Down in tech support there is also the list of what TESDA asks for in Computer Systems Servicing NC II, and where in the game you can practise it. This is not a TESDA course, and a certificate from this app is for your wall.

## Is it like the real job?

That is the point of it. In a call you verify people before you talk about their account. The bank and the book have to agree to the last centavo. A database with a wrong join gives you a wrong number and no error. What the game leaves out: long quiet afternoons.

Where the facts come from:

- Pay, taxes and contributions are those of 2026: [BIR](https://www.bir.gov.ph), [SSS](https://www.sss.gov.ph), [PhilHealth](https://www.philhealth.gov.ph), [Pag-IBIG](https://www.pagibigfund.gov.ph), and the DOLE handbook on benefits. They change, so look them up before you calculate for a real person.
- Starting a business: [DTI business names](https://bnrs.dti.gov.ph), [BMBE](https://bmbe.dti.gov.ph), the [SEC](https://www.sec.gov.ph), [IPOPHL](https://www.ipophil.gov.ph), the Ease of Doing Business Act and the Internet Transactions Act, all as of December 2026. Fees and dates change, so look at the page of the office before you go there.
- Projects: the [Scrum Guide](https://scrumguides.org) and the [PMI](https://www.pmi.org) pages about its exams
- Privacy: the Data Privacy Act and the [National Privacy Commission](https://privacy.gov.ph), and HIPAA for the American health plan
- Security: [CISA on attackers who call help desks](https://www.cisa.gov/news-events/cybersecurity-advisories/aa23-320a), the [CISA ransomware checklist](https://www.cisa.gov/stopransomware/ive-been-hit-ransomware), and [Microsoft on compromised mail accounts](https://learn.microsoft.com/en-us/defender-office-365/responding-to-a-compromised-email-account)
- Code: the documentation of [React](https://react.dev), [Next.js](https://nextjs.org/docs), [ASP.NET Core](https://learn.microsoft.com/en-us/aspnet/core/) and [Spring Boot](https://docs.spring.io/spring-boot/)
- Tech support: MetricNet benchmarks, the usual priority matrix, the CompTIA A+ objectives, and the TESDA training regulations

All companies and people in the game are invented. Times are shorter than in real life, so that a day fits on a phone.

## Build it

```bash
npm ci
npm run dev        # http://localhost:5173, in the browser
npm test           # does every job, the good way and the bad way
npm run android    # makes the folder android/, open it in Android Studio
```

Every push to `main` also builds an APK on GitHub: **Actions**, then **Android app**, then the latest run, at the bottom of the page. If you publish a release with a new tag, the APK is attached to it a few minutes later.

The builds are signed with `mobile/testing.keystore`. That key is public on purpose, so that a new version installs over the old one. Before you hand the app to strangers, use your own key: set the secrets `ANDROID_KEYSTORE_BASE64`, `ANDROID_KEYSTORE_PASSWORD`, `ANDROID_KEY_ALIAS` and `ANDROID_KEY_PASSWORD`.

A push to a branch called `emulator` builds the same app and plays it on a virtual phone without a connection. The script is `mobile/try.mjs`.

## The page about it

`site` is a page for people who do not have the game yet: the same building in 3D, real screens, a food stand that you can run right there, and a button that always gives you the APK of the newest release.

```bash
npm run site         # http://localhost:5173
npm run site:build   # makes site/dist
```

To put it online, import this repository at [vercel.com/new](https://vercel.com/new), name the project `off-and-on-again` (Vercel takes neither capital letters nor three dashes in a row), and press **Deploy**. `vercel.json` already says what to build. After that, `/apk` behind your address is a short link straight to the file.

## How it works

Everything that can be right or wrong is a pure function without a clock and without chance: the ticket simulator, the spreadsheet, the SQL database, the routers, the calls. Jobs are data. That is how the tests can do every job once perfectly and once badly, and check that the points make sense.

| Folder | What is there |
| --- | --- |
| `src/careers` | One folder for each floor: courses, jobs, first week, endless weeks, games, cheat sheets, interview. `shared` holds what several of them need. |
| `src/work` | The programs behind the jobs, and how each of them is scored |
| `src/school` | The lessons of tech support, exams, cards, and the word list that builds itself |
| `src/game` | Tech support: rules, tickets, shifts. And your progress, for all floors |
| `src/lab` | The practice PC, its two shells, missions, faults, and the steps of the PC builder |
| `src/world` | The buildings, the classroom, the basement and the PC: three.js and GSAP, no model files |
| `src/ui` | Screens and programs, React and plain CSS |
| `src/audio` | All sounds, made in the browser |
| `mobile` | What turns the build into an Android app |
| `site` | The page about the game. It uses the building from `src/world` and is not part of the app. |

A career is only loaded when you enter its floor. The code of the web developer runs in a frame of its own that cannot reach the game.

### Add a lesson

Open a course in `src/careers` or `src/school/courses` and add an entry to `lessons`. A lesson is a list of steps: `read`, `words`, `parts` and `flow` explain something, `pick`, `many`, `order`, `match`, `sort`, `type` and `spot` ask something. The questions turn into cards by themselves, and the words appear in the word list. The tests tell you if a lesson is too long, too thin, or has two right answers.

### Add a job

Look at a job of the same `kind` in the folder of the career, copy it, and change it. The type in `src/work/types.ts` says what a kind needs. Put it into `practice` in the `index.ts` of the career, or into a day of the first `week`. `npm test` then does the job in the best way and in the worst way, and complains if it cannot be solved, or if it can be solved by doing nothing.

## Privacy

Nothing leaves the phone. There is no server, no tracking and no permission to use the internet. The app asks to show notifications only if you switch on the daily reminder.

## Fonts

Bagel Fat One and Atkinson Hyperlegible Next and Mono, both under the SIL Open Font License. The licences are next to the files in `src/ui/fonts`.
