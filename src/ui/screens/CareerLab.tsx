import { sound } from '../../audio/sound';
import { careerMeta } from '../../careers';
import type { Pack } from '../../careers/types';
import { GAMES } from '../../games';
import { go, useApp } from '../../game/store';
import { practise } from '../../game/work';
import { kindName } from '../../work/types';
import { Crossroad } from '../Crossroad';
import { Stars } from '../bits';
import { WhoFace } from '../Face';
import { Icon } from '../icons';
import { Purse } from '../Tabs';
import { KIND_ICONS } from './Work';

/** Something to practise next: the first thing nobody has done yet. */
export const nextPractice = (pack: Pack, jobs: Record<string, unknown>) => pack.practice.flatMap((s) => s.jobs).find((j) => !jobs[j.id]);

/** Everything from the work days, without customers, without a clock, with somebody who helps. */
export function CareerLab() {
  const { progress, pack } = useApp();
  if (!pack) return null;
  const all = pack.practice.flatMap((s) => s.jobs);
  const done = all.filter((j) => progress.jobs[j.id]).length;
  const next = nextPractice(pack, progress.jobs);
  const meta = careerMeta(pack.id);
  const games = GAMES.filter((g) => pack.games?.includes(g.id));
  return (
    <main className="hub lab up">
      <header className="hub-top">
        <h1>Lab</h1>
        <Purse />
      </header>
      <div className="hub-paper mat">
        {next ? (
          <button type="button" className="next-up" style={{ '--c': meta.color } as React.CSSProperties} onClick={() => (sound.punch(), practise(next.id))}>
            <WhoFace who={meta.mentor} size={56} />
            <span>
              <small>{done ? 'Next exercise' : 'Start here, nobody is watching'}</small>
              <b>{next.title}</b>
              <small>
                {done} of {all.length} done
              </small>
            </span>
            <Icon name="play" size={26} />
          </button>
        ) : (
          <p className="lead">You did every exercise. The fresh ones below never run out.</p>
        )}

        <section>
          <h2>Fresh from the desk</h2>
          <p className="quiet">New numbers and new people every time. After three good ones they get harder.</p>
          <ul className="fresh-list">
            {pack.families.map((f) => {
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
            {pack.decks.map((d, i) => {
              const got = progress.games[`${pack.id}:${d.id}`];
              return (
                <li key={d.id}>
                  <button type="button" className={`deck d${i % 6}`} onClick={() => (sound.punch(), go('game', `${pack.id}:${d.id}`))}>
                    <Icon name="flame" size={26} />
                    <b>{d.name}</b>
                    <small>{got ? `Best ${got.best.toLocaleString('en-US')}` : d.line}</small>
                  </button>
                </li>
              );
            })}
            {games.map((g) => (
              <li key={g.id}>
                <button type="button" className={`g-${g.id}`} onClick={() => (sound.punch(), go('game', g.id))}>
                  <Icon name={g.id === 'tenkey' ? 'calc' : g.id === 'typing' ? 'terminal' : g.id === 'phish' ? 'mail' : 'play'} size={26} />
                  <b>{g.name}</b>
                  <small>{progress.games[g.id] ? `Best ${progress.games[g.id]!.best.toLocaleString('en-US')}` : g.line}</small>
                </button>
              </li>
            ))}
          </ul>
        </section>

        <section>
          <h2>Exercises</h2>
          {pack.practice.map((s, i) => (
            <div key={s.title}>
              {s.road && !pack.practice.slice(0, i).some((x) => x.road) && <Crossroad pack={pack} />}
              <h3>{s.title}</h3>
              <p className="quiet">{s.line}</p>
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
            </div>
          ))}
        </section>
      </div>
    </main>
  );
}
