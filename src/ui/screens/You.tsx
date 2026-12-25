import { useMemo } from 'react';
import { sound } from '../../audio/sound';
import { careerMeta } from '../../careers';
import { RANKS, careerPoints } from '../../game/career';
import { SHOP } from '../../game/content/shop';
import { streak } from '../../game/days';
import { nextRankIn, pointsIn, rankIn } from '../../game/ladder';
import { nextStep, prefixOf, readiness, scores, verdict } from '../../game/ready';
import { ALL_STICKERS } from '../../game/stickers';
import { go, set, useApp } from '../../game/store';
import { MISSIONS } from '../../lab/missions';
import { school } from '../../school';
import { Key } from '../bits';
import { Icon } from '../icons';
import { Lid } from '../Sticker';
import { Purse } from '../Tabs';
import { CareerKey } from './TimeCard';

const n = (x: number) => x.toLocaleString('en-US');

/** A ring that fills up. */
export function Dial({ percent, size = 96 }: { percent: number; size?: number }) {
  const r = 40;
  const round = 2 * Math.PI * r;
  return (
    <svg className="dial" width={size} height={size} viewBox="0 0 100 100" role="img" aria-label={`${percent} percent`}>
      <circle cx={50} cy={50} r={r} className="track" />
      {percent > 0 && <circle cx={50} cy={50} r={r} className="fill" strokeDasharray={`${(percent / 100) * round} ${round}`} transform="rotate(-90 50 50)" />}
      <text x={50} y={52} textAnchor="middle" dominantBaseline="central">
        {percent}%
      </text>
    </svg>
  );
}

/** Who you are, what you can do, and what you have collected on the way. */
export function You() {
  const { progress, pack } = useApp();
  const here = school();
  const meta = careerMeta(progress.career);
  const ranks = pack?.ranks ?? RANKS;
  const points = pack ? pointsIn(progress, pack.id) : careerPoints(progress);
  const rank = rankIn(ranks, points);
  const next = nextRankIn(ranks, points);
  const list = useMemo(() => scores(progress, pack), [progress, pack]);
  const percent = readiness(list);
  const step = nextStep(progress, list);
  const got = Object.keys(progress.stickers).length;
  const papers = here.courses.filter((c) => progress.tests[c.id]?.passed);
  const open = SHOP.filter((i) => !progress.owned.includes(i.id));
  const afford = open.filter((i) => i.price <= progress.coins).length;
  const solved = Object.values(progress.tickets).reduce((s, t) => s + t.times, 0);
  const jobs = pack ? Object.entries(progress.jobs).filter(([id]) => id.startsWith(`${prefixOf(pack)}-`)).reduce((s, [, j]) => s + j.times, 0) : 0;
  const drills = pack ? pack.practice.flatMap((s) => s.jobs) : [];
  const known = Object.values(progress.cards).filter((c) => c.box >= 3).length;
  const facts: [number | string, string][] = [
    [here.lessons.filter((l) => progress.lessons[l.id]).length, 'lessons'],
    ...(pack
      ? ([
          [jobs, 'jobs done'],
          [drills.filter((j) => progress.jobs[j.id]).length, 'exercises'],
        ] as [number, string][])
      : ([
          [solved, 'tickets'],
          [MISSIONS.filter((m) => progress.missions[m.id]).length, 'missions'],
        ] as [number, string][])),
    [known, 'cards that stick'],
    [streak(progress.days), 'days in a row'],
    [Object.keys(progress.days).length, 'days in total'],
  ];

  return (
    <main className="hub you">
      <header className="hub-top">
        <h1>You</h1>
        <Purse />
      </header>
      <div className="hub-paper">
        <button type="button" className="rank-card" onClick={() => (sound.key(), set({ sheet: { kind: 'badge' } }))}>
          <span>
            <small>{meta.dept}</small>
            <b>{rank.title}</b>
            <i className="bar" aria-hidden="true">
              <i style={{ transform: `scaleX(${next ? (points - rank.at) / (next.at - rank.at) : 1})` }} />
            </i>
            <small>{next ? `${n(next.at - points)} points to ${next.title}` : 'As high as it goes'}</small>
          </span>
          <Icon name="badge" size={34} />
        </button>

        <section>
          <CareerKey />
        </section>

        <section>
          <h2>{pack?.own?.ready ?? 'Ready for the job?'}</h2>
          <button type="button" className="ready-card" onClick={() => (sound.key(), go('ready'))}>
            <Dial percent={percent} />
            <span>
              <b>{verdict(percent, pack).title}</b>
              <small>{pack?.own?.readyLine ?? 'What job ads for this career ask for. See how far you are.'}</small>
            </span>
          </button>
          <div className="stack">
            <Key look="go" wide icon="play" onClick={() => (sound.punch(), go(step.screen, step.param))}>
              Next: {step.text}
            </Key>
          </div>
        </section>

        <section>
          <h2>
            Stickers <span className="mono of">{got} of {ALL_STICKERS.length}</span>
          </h2>
          <button type="button" className="lid-button" aria-label="All stickers" onClick={() => (sound.key(), go('stickers'))}>
            <Lid second={!!pack} have={progress.stickers} />
          </button>
          {got === 0 && <p className="quiet">Still empty. The first lesson, the first mission and the first shift each bring one.</p>}
        </section>

        <section>
          <h2>Certificates</h2>
          {papers.length ? (
            <ul className="papers">
              {papers.map((c) => (
                <li key={c.id}>
                  <button type="button" onClick={() => (sound.key(), set({ sheet: { kind: 'paper', id: c.id } }))}>
                    <Icon name="shield" size={26} />
                    <b>{c.title}</b>
                    <small className="mono">{progress.tests[c.id]!.best}%</small>
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <p className="quiet">An empty wall. Pass the test of any course, and its certificate hangs here.</p>
          )}
        </section>

        <section>
          <h2>Your basement</h2>
          <p className="quiet">{open.length === 0 ? 'Everything is in. Not even a mouse fits in there now.' : afford ? `You have enough coins for ${afford} ${afford === 1 ? 'thing' : 'things'} in the shop.` : 'Coins come from lessons, shifts and games. The shop turns them into nonsense.'}</p>
          <div className="stack">
            <Key look="soft" wide icon="shop" onClick={() => (sound.key(), go('shop'))}>
              {open.length ? 'Go shopping' : 'Move things around'}
            </Key>
          </div>
        </section>

        <section>
          <h2>In numbers</h2>
          <dl className="facts">
            {facts.map(([value, what]) => (
              <div key={what}>
                <dd className="mono">{value}</dd>
                <dt>{what}</dt>
              </div>
            ))}
          </dl>
        </section>

        <section className="stack">
          <Key look="soft" wide icon="services" onClick={() => (sound.key(), set({ sheet: { kind: 'menu' } }))}>
            Settings
          </Key>
          <Key look="soft" wide icon="storage" onClick={() => (sound.key(), set({ sheet: { kind: 'backup' } }))}>
            Back up or restore
          </Key>
        </section>
        <p className="quiet center">Everything stays on this phone. No account, no ads, no internet.</p>
      </div>
    </main>
  );
}
