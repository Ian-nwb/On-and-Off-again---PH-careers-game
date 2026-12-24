import { useState } from 'react';
import { sound } from '../../audio/sound';
import { careerMeta } from '../../careers';
import { go, useApp } from '../../game/store';
import { Icon } from '../icons';

/** What people keep taped to the side of their monitor. */
export function Cheats() {
  const { pack, progress } = useApp();
  const [open, setOpen] = useState<string | null>(pack?.sheets[0]?.title ?? null);
  if (!pack) return null;
  return (
    <main className="page">
      <header className="page-top">
        <button type="button" className="round" aria-label="Back" onClick={() => (sound.key(), go('learn'))}>
          <Icon name="back" />
        </button>
        <h1>Cheat sheets</h1>
      </header>
      <div className="page-body">
        <p className="lead">Everything a {careerMeta(progress.career).short.toLowerCase()} looks up again and again. Looking things up is not cheating. Pretending to know is.</p>
        {pack.sheets.map((s) => (
          <section key={s.title} className={`cheat${open === s.title ? ' open' : ''}`}>
            <button type="button" aria-expanded={open === s.title} onClick={() => (sound.key(), setOpen(open === s.title ? null : s.title))}>
              <span>
                <b>{s.title}</b>
                <small>{s.line}</small>
              </span>
              <Icon name="chevron" size={20} />
            </button>
            {open === s.title && (
              <dl>
                {s.rows.map(([k, v]) => (
                  <div key={k}>
                    <dt>{k}</dt>
                    <dd>{v}</dd>
                  </div>
                ))}
              </dl>
            )}
          </section>
        ))}
      </div>
    </main>
  );
}
