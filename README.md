# Off & On Again

An IT help desk simulator for your phone. You are the new hire in the basement of a freight company. People call, you find out what is really wrong, fix it, and write a note the next person can use.

No account, no install. Plays offline.

![Four screens: the title, the tower, a caller, and the terminal](docs/screens.webp)

## What is in it

- **A first week written by hand.** 27 tickets, from a PC that has not restarted in 47 days to a fake CFO on the phone.
- **Every week after that.** New shifts are dealt from 38 causes and 5 kinds of major incident. The same complaint can have five different reasons, so guessing stops working. It gets busier as you go, and something big breaks every Friday.
- **A career.** Trainee to Head of IT. Every promotion brings a new badge and something new for the basement. There is a case book, a daily shift that is the same for everybody, and a scoreboard.
- **Practice.** One ticket at a time, by skill, with a new cause every time. 37 interview cards.

## Is it like the real job?

That is the point of it. You set the priority from impact and urgency, work against SLA clocks, verify callers before you touch an account, read `ipconfig`, link tickets, declare a major incident, escalate with evidence, and get marked on your notes. What it leaves out: long quiet afternoons.

The advice in the game follows these sources:

- [CISA AA23-320A](https://www.cisa.gov/news-events/cybersecurity-advisories/aa23-320a): attackers who call help desks to get passwords and MFA reset
- [CISA ransomware checklist](https://www.cisa.gov/stopransomware/ive-been-hit-ransomware): isolate first, power off only if you cannot disconnect
- [Microsoft: a compromised email account](https://learn.microsoft.com/en-us/defender-office-365/responding-to-a-compromised-email-account): reset, revoke, check rules and sign-in methods
- MetricNet service desk benchmarks, for the averages shown in the review
- The ServiceNow priority matrix, CompTIA A+ objectives, and what L1 job ads ask for

SLA times are shorter than in most companies, so that a day fits on a phone. Every company sets its own.

## Put it online

1. Import this repository on [Vercel](https://vercel.com/new).
2. In the project, open **Storage**, create a **Neon** database and connect it. That sets `DATABASE_URL` and `DATABASE_URL_UNPOOLED`.
3. Redeploy. The build creates the tables.

Without a database everything works except the scoreboard.

## Offline and Android

**From the website:** open it once in Chrome on your phone, then choose *Install app* or *Add to Home screen*. After the first visit it starts without a connection. Scores you earn offline are sent when you are back online.

**As an APK:** every push to `main` builds one. Open **Actions**, then **Android app**, then the latest run, and download `off-and-on-again.apk` at the bottom. To get a link you can share, publish a release with a new tag (**Releases**, then **Draft a new release**), or push the tag:

```bash
git tag v1.0.0 && git push origin v1.0.0
```

The APK is attached to the release about three minutes later. To connect it to your scoreboard, add a repository variable `API_BASE` with the address of your site (Settings, Secrets and variables, Actions, Variables).

The builds are signed with `mobile/testing.keystore`. That key is public on purpose, so that a new version installs over the old one. Before you hand the app to strangers, use your own key: set the secrets `ANDROID_KEYSTORE_BASE64`, `ANDROID_KEYSTORE_PASSWORD`, `ANDROID_KEY_ALIAS` and `ANDROID_KEY_PASSWORD`.

## Run it yourself

```bash
npm install
npm run dev        # http://localhost:3000, with a small Postgres in .pglite
npm test
```

`npm run build:app -- --single` puts the whole game into one HTML file.

## How it works

The game is a pure function: `apply(shift, action)` returns the next shift. There is no randomness outside the seed and no clock outside the game, so the same actions always give the same result. The phone sends its list of actions, never a score. The server plays the shift again and counts that.

| Folder | What is there |
| --- | --- |
| `src/game/engine` | Rules, scoring, the simulated PC and its terminal |
| `src/game/content/tickets` | The first week, one file per day |
| `src/game/content/generated` | Families, causes and incidents for everything after it |
| `src/world` | The tower: three.js and GSAP, no model files |
| `src/ui` | Screens and panels, React and plain CSS |
| `src/audio` | All sounds, made in the browser |
| `src/server` | Controllers, services, repositories, validators |
| `db/migrations` | Plain SQL, applied once each by `scripts/migrate.mjs` |
| `mobile` | What turns the static build into an Android app |

### Add a cause

Pick a family in `src/game/content/generated` and add an entry to `causes`: what is broken in the simulated PC, what the person answers, what fixes it, and the note a good tech would write. Then add the ideal path to `tests/solutions.ts`. The tests play it for everybody it can happen to, and check that the list of questions does not give the answer away.

## Privacy

A player is a random id on one phone. The server stores a hash of it, three letters and points. To slow down spam it also keeps a salted hash of the sender's address for about an hour.

## Fonts

Bagel Fat One and Atkinson Hyperlegible Next and Mono, both under the SIL Open Font License. The licences are next to the files in `src/ui/fonts`.
