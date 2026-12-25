import { useEffect, useRef, useState } from 'react';
import { sound } from '../../audio/sound';
import { CAREERS, CENTER, type CareerId, careerMeta, floorOf } from '../../careers';
import { getState, go, set, startTour, useApp } from '../../game/store';
import { chooseCareer } from '../../game/work';
import { Key } from '../bits';
import { WhoFace } from '../Face';
import { Icon } from '../icons';

/** One company. The basement is in the head office next door, everything else is in the Halo-Halo Center, from the street to the roof. */
const BOARD: { floor: string; id: CareerId }[] = [...[...CENTER].reverse().map((id) => ({ floor: String(floorOf(id)), id: id as CareerId })), { floor: 'B', id: 'support' }];

/** An elevator panel with twelve jobs on it. Press one, and the building comes to you. */
export function Careers() {
  const { progress, param } = useApp();
  const known = progress.toured || Object.keys(progress.begun).length > 0;
  const at = (param && CAREERS.some((c) => c.id === param) ? param : progress.career) as CareerId;
  const [busy, setBusy] = useState(false);
  const board = useRef<HTMLOListElement>(null);
  const m = careerMeta(at);
  const begun = at === 'support' ? progress.toured || Object.keys(progress.best).length > 0 : !!progress.begun[at];
  const lessons = Object.keys(progress.lessons).length;
  useEffect(() => {
    board.current?.querySelector('[aria-pressed="true"]')?.scrollIntoView({ block: 'nearest' });
  }, [at]);

  const pick = (id: CareerId) => {
    if (id === at) return;
    sound.whoosh();
    set({ param: id });
  };
  const enter = async () => {
    if (busy) return;
    setBusy(true);
    await chooseCareer(at);
    if (at === 'support' && !getState().progress.toured) startTour();
  };

  return (
    <main className="careers">
      {known && (
        <button type="button" className="round" aria-label="Back" onClick={() => (sound.key(), go('home'))}>
          <Icon name="back" />
        </button>
      )}
      <div className="panel-box">
        <h1>Which floor?</h1>
        <ol ref={board} className="floors">
          {BOARD.map((b) => {
            const c = careerMeta(b.id);
            return (
              <li key={b.id}>
                <button type="button" aria-pressed={b.id === at} style={{ '--c': c.color } as React.CSSProperties} onClick={() => pick(b.id)}>
                  <i>{b.floor}</i>
                  <b>{c.short}</b>
                  {progress.signed[b.id] ? <Icon name="check" size={16} /> : null}
                </button>
              </li>
            );
          })}
        </ol>
      </div>
      <section className="door" style={{ '--c': m.color } as React.CSSProperties} aria-live="polite">
        <div className="door-head">
          <WhoFace who={m.mentor} size={54} />
          <div>
            <h2>{m.name}</h2>
            <p className="dept">{m.dept}</p>
          </div>
        </div>
        <p>{m.line}.</p>
        <p className="quiet">Good for you if {m.fits}.</p>
        <p className="quiet">{m.id === 'founder' ? 'Also called' : 'In job ads also'}: {m.also}.</p>
        <div className="door-foot">
          <Key look="go" wide disabled={busy} onClick={() => void enter()}>
            {at === progress.career && begun && known ? 'Back to your desk' : begun ? 'Go in' : lessons ? 'Start here' : 'Start here, from zero'}
          </Key>
        </div>
      </section>
    </main>
  );
}
