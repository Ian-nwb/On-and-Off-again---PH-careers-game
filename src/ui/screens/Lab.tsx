import { useEffect } from 'react';
import { BENCH, BENCH_JOBS } from '../../careers/support/bench';
import { BENCH_FAMILIES } from '../../careers/support/families';
import { sound } from '../../audio/sound';
import { stage } from '../../game/stage';
import { go, useApp } from '../../game/store';
import { practise } from '../../game/work';
import { GAMES } from '../../games';
import { BROKEN } from '../../lab/build';
import { FAULTS } from '../../lab/faults';
import { MISSIONS, type Mission } from '../../lab/missions';
import { kindName } from '../../work/types';
import { Key, Stars } from '../bits';
import { Icon, type IconName } from '../icons';
import { Plug } from '../school/Plug';
import { Purse } from '../Tabs';
import { KIND_ICONS } from './Work';

const LEVELS = ['', 'Find your way', 'Fix things', 'Think around corners'];
const ART: Record<string, IconName | 'plug'> = { phish: 'mail', ports: 'network', crimp: 'plug', subnet: 'link', words: 'kb', plugs: 'bench', rush: 'clock', tenkey: 'calc', typing: 'terminal' };

/** Places where nothing you do can hurt anybody. */
export function Lab() {
  const { progress, tick } = useApp();
  const done = MISSIONS.filter((m) => progress.missions[m.id]).length;
  const next = MISSIONS.find((m) => !progress.missions[m.id]);
  const { builds } = progress;
  const built = builds.guided + builds.alone > 0;
  const solved = FAULTS.filter((f) => progress.missions[`fault:${f.id}`]).length;
  const start = (m: Mission) => (sound.punch(), go('console', m.id));

  useEffect(() => {
    // Before you have built one, it hangs in the air in pieces.
    stage.world?.pc.show(built);
    stage.world?.viewPc('show', 1);
  }, [built, tick]);

  return (
    <main className="hub lab">
      <header className="hub-top">
        <h1>Lab</h1>
        <Purse />
      </header>
      <div className="hub-paper mat">
        <button type="button" className="next-up" onClick={() => (next ? start(next) : (sound.punch(), go('console')))}>
          <span className="shell-art mono" aria-hidden="true">
            C:\&gt;
            <i />
          </span>
          <span>
            <small>{done ? 'Next mission' : 'Start here'}</small>
            <b>{next?.title ?? 'All missions done'}</b>
            <small>
              {done} of {MISSIONS.length} missions
            </small>
          </span>
          <Icon name="play" size={26} />
        </button>

        <section>
          <h2>Practice PC</h2>
          <p className="quiet">A whole Windows PC made of text. Break it as much as you like.</p>
          <div className="stack">
            <Key look="soft" wide icon="terminal" onClick={() => (sound.key(), go('console'))}>
              Just play around
            </Key>
          </div>
          <p className="quiet">
            In there, "Break something for me" gives you a caller and a broken PC, and no steps to follow. {solved ? `${solved} of ${FAULTS.length} solved.` : 'That is the closest you get to the real job.'}
          </p>
        </section>

        <section>
          <h2>Build a PC</h2>
          <p className="quiet">{built ? 'Now you know what is in the box.' : 'From an empty table to the first beep, with your own hands.'}</p>
          <div className="stack">
            <Key look={built ? 'soft' : 'go'} wide icon="hammer" onClick={() => (sound.punch(), go('build', 'guided'))}>
              With Mags, step by step
            </Key>
            <Key look="soft" wide icon="clock" onClick={() => (sound.punch(), go('build', 'alone'))}>
              From memory{builds.best ? `, best ${Math.floor(builds.best / 60)}:${String(builds.best % 60).padStart(2, '0')}` : ''}
            </Key>
          </div>
          <h3>Broken PCs</h3>
          <ul className="mission-list">
            {BROKEN.map((b) => {
              const ok = builds.cases.includes(b.id);
              return (
                <li key={b.id} className={ok ? 'done' : ''}>
                  <button type="button" onClick={() => (sound.key(), go('build', `case:${b.id}`))}>
                    <i aria-hidden="true">{ok && <Icon name="check" size={16} />}</i>
                    <b>{b.title}</b>
                    <small>{b.who}</small>
                  </button>
                </li>
              );
            })}
          </ul>
        </section>

        <section>
          <h2>The setup bench</h2>
          <p className="quiet">
            Install Windows, set up a router, build your first server. {BENCH_JOBS.filter((j) => progress.jobs[j.id]).length} of {BENCH_JOBS.length} done.
          </p>
          {BENCH.map((s) => (
            <details key={s.title} className="bench-part" open={s.jobs.some((j) => !progress.jobs[j.id]) && s === BENCH.find((x) => x.jobs.some((j) => !progress.jobs[j.id]))}>
              <summary>
                <span>
                  <b>{s.title}</b>
                  <small>{s.line}</small>
                </span>
                <i className="mono">
                  {s.jobs.filter((j) => progress.jobs[j.id]).length}/{s.jobs.length}
                </i>
              </summary>
              <ul className="mission-list">
                {s.jobs.map((j) => {
                  const got = progress.jobs[j.id];
                  return (
                    <li key={j.id} className={got ? 'done' : ''}>
                      <button type="button" onClick={() => (sound.punch(), practise(j.id))}>
                        <i aria-hidden="true">{got ? <Icon name="check" size={16} /> : <Icon name={KIND_ICONS[j.kind]} size={16} />}</i>
                        <b>{j.title}</b>
                        {got ? <Stars value={got.stars} size={12} /> : <small>{kindName(j).toLowerCase()}</small>}
                      </button>
                    </li>
                  );
                })}
              </ul>
            </details>
          ))}
          <h3>New every time</h3>
          <ul className="fresh-list">
            {BENCH_FAMILIES.map((f) => {
              const got = progress.jobs[f.id];
              return (
                <li key={f.id}>
                  <button type="button" onClick={() => (sound.punch(), practise(`any:${f.id}`))}>
                    <b>{f.name}</b>
                    <small>{got ? `done ${got.times} ${got.times === 1 ? 'time' : 'times'}` : f.line}</small>
                  </button>
                </li>
              );
            })}
          </ul>
        </section>

        <section>
          <h2>Breakroom</h2>
          <p className="quiet">One minute each. Your boss calls it training.</p>
          <ul className="games">
            {GAMES.map((g) => {
              const got = progress.games[g.id];
              const art = ART[g.id]!;
              return (
                <li key={g.id}>
                  <button type="button" className={`g-${g.id}`} onClick={() => (sound.punch(), go('game', g.id))}>
                    {art === 'plug' ? <Plug id="rj45" width={44} /> : <Icon name={art} size={28} />}
                    <b>{g.name}</b>
                    <small>{got ? `Best ${got.best.toLocaleString('en-US')}` : g.line}</small>
                  </button>
                </li>
              );
            })}
          </ul>
        </section>

        <section>
          <h2>All missions</h2>
          {[1, 2, 3].map((level) => (
            <div key={level}>
              <h3>{LEVELS[level]}</h3>
              <ul className="mission-list">
                {MISSIONS.filter((m) => m.level === level).map((m) => {
                  const got = progress.missions[m.id];
                  return (
                    <li key={m.id} className={got ? 'done' : ''}>
                      <button type="button" onClick={() => start(m)}>
                        <i aria-hidden="true">{got && <Icon name="check" size={16} />}</i>
                        <b>{m.title}</b>
                        <small>{got?.clean ? 'without a hint' : `${m.goals.length} steps`}</small>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </section>
      </div>
    </main>
  );
}
