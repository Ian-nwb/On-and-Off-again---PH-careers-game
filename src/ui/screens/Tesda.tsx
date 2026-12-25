import { sound } from '../../audio/sound';
import { jobById } from '../../careers';
import { go, useApp } from '../../game/store';
import { practise } from '../../game/work';
import { GAMES } from '../../games';
import { brokenById } from '../../lab/build';
import { MISSIONS } from '../../lab/missions';
import { lessonById, minutesOf } from '../../school';
import { type Part, UNITS, partsOf, shareOf } from '../../school/tesda';
import { Icon, type IconName } from '../icons';

const ICONS: Record<Part['kind'], IconName> = { lesson: 'kb', job: 'services', build: 'hammer', mission: 'terminal', game: 'clock' };

/** What a part is called, and where it leads. */
function facts(x: Part): { name: string; note: string; open: () => void } {
  switch (x.kind) {
    case 'lesson': {
      const l = lessonById(x.id)!;
      return { name: l.title, note: `Lesson, ${minutesOf(l)} min`, open: () => go('lesson', l.id) };
    }
    case 'job': {
      const j = jobById(x.id)!;
      return { name: j.title, note: 'Setup bench', open: () => practise(j.id) };
    }
    case 'build': {
      const b = x.id.startsWith('case:') ? brokenById(x.id.slice(5)) : undefined;
      return { name: b?.title ?? (x.id === 'guided' ? 'Build a PC with Mags' : 'Build a PC from memory'), note: b ? 'Broken PC in 3D' : 'In 3D', open: () => go('build', x.id) };
    }
    case 'mission': {
      const m = MISSIONS.find((k) => k.id === x.id)!;
      return { name: m.title, note: 'Command line', open: () => go('console', m.id) };
    }
    case 'game':
      return { name: GAMES.find((g) => g.id === x.id)?.name ?? x.id, note: 'Breakroom', open: () => go('game', x.id) };
  }
}

/** The checklist of the national certificate, and how much of it you have already done in here. */
export function Tesda() {
  const { progress } = useApp();
  const units = UNITS.map((u) => {
    const skills = u.skills.map((s) => ({ ...s, parts: partsOf(s, progress) }));
    return { ...u, skills, share: shareOf(skills.flatMap((s) => s.parts)) };
  });
  const first = units.findIndex((u) => u.share < 1);
  const all = shareOf(units.flatMap((u) => u.skills.flatMap((s) => s.parts)));
  return (
    <main className="page">
      <header className="page-top">
        <button type="button" className="round" aria-label="Back" onClick={() => (sound.key(), go('learn'))}>
          <Icon name="back" />
        </button>
        <h1>The TESDA list</h1>
        <span className="mono">{Math.round(all * 100)}%</span>
      </header>
      <div className="page-body tesda">
        <section>
          <p>
            Computer Systems Servicing NC II is the national certificate for this work. These four parts are what they test, by watching you do it.
          </p>
          <p className="quiet">This game is not a TESDA course and gives no certificate. Only an accredited assessment center can do that. Use the list to get ready.</p>
        </section>
        {units.map((u, i) => (
          <details key={u.name} className="tesda-unit" open={i === Math.max(0, first)}>
            <summary>
              <span>
                <b>{u.name}</b>
                <small>{u.line}</small>
              </span>
              <i className="mono">{Math.round(u.share * 100)}%</i>
            </summary>
            <div className="tesda-bar" aria-hidden="true">
              <i style={{ width: `${u.share * 100}%` }} />
            </div>
            {u.skills.map((s) => {
              const ok = s.parts.every((x) => x.done);
              return (
                <section key={s.text} className={ok ? 'done' : ''}>
                  <h3>
                    <i aria-hidden="true">{ok && <Icon name="check" size={16} />}</i>
                    {s.text}
                  </h3>
                  <p className="quiet">They look at: {/^[A-Z][a-z]/.test(s.look) ? s.look.charAt(0).toLowerCase() + s.look.slice(1) : s.look}.</p>
                  <ul className="mission-list">
                    {s.parts.map((x) => {
                      const f = facts(x);
                      return (
                        <li key={x.kind + x.id} className={x.done ? 'done' : ''}>
                          <button type="button" onClick={() => (sound.punch(), f.open())}>
                            <i aria-hidden="true">
                              <Icon name={x.done ? 'check' : ICONS[x.kind]} size={16} />
                            </i>
                            <b>{f.name}</b>
                            <small>{f.note}</small>
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                </section>
              );
            })}
          </details>
        ))}
        <section>
          <h2>When you want the real one</h2>
          <ul className="points">
            <li>Look for an accredited assessment center for Computer Systems Servicing NC II. TESDA has the list on its website.</li>
            <li>Ask what it costs, what you have to bring, and if there are scholarships. There often are.</li>
            <li>If you already do this work, you may be able to take the test without a course. Ask the center.</li>
            <li>The certificate is valid for five years. After that you renew it.</li>
          </ul>
        </section>
      </div>
    </main>
  );
}
