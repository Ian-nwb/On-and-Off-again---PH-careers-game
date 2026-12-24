import { useState } from 'react';
import { sound } from '../../audio/sound';
import { STICKERS, type Sticker as Info } from '../../game/stickers';
import { go, useApp } from '../../game/store';
import { Icon } from '../icons';
import { Lid, Sticker } from '../Sticker';

export function Stickers() {
  const { progress } = useApp();
  const [near, setNear] = useState<Info | null>(null);
  const have = (s: Info) => !!progress.stickers[s.id];
  const got = STICKERS.filter(have);
  // The closest ones first, so there is always something within reach.
  const rest = STICKERS.filter((s) => !have(s)).sort((a, b) => b.got(progress) - a.got(progress));
  return (
    <main className="page">
      <header className="page-top">
        <button type="button" className="round" aria-label="Back" onClick={() => (sound.key(), go('you'))}>
          <Icon name="back" />
        </button>
        <h1>Stickers</h1>
        <span className="mono">
          {got.length} of {STICKERS.length}
        </span>
      </header>
      <div className="page-body">
        <Lid have={progress.stickers} onPick={(s) => (sound.key(), setNear(s))} />
        <p className="lid-note" aria-live="polite">
          {near ? (
            <>
              <b>{near.name}.</b> {near.how}.
            </>
          ) : !rest.length ? (
            'That is all of them. You need a second laptop.'
          ) : got.length ? (
            'Tap a sticker to see what it was for.'
          ) : (
            'Nobody respects a laptop without stickers. Go and get some.'
          )}
        </p>
        {rest.length > 0 && <h2 className="page-h2">Still to get</h2>}
        <ul className="sticker-list">
          {rest.map((s) => {
            const k = s.got(progress);
            return (
              <li key={s.id}>
                <Sticker info={s} size={54} blank={k === 0} />
                <span>
                  <b>{s.name}</b>
                  <small>{s.how}</small>
                  <i className="bar" aria-hidden="true">
                    <i style={{ transform: `scaleX(${k})` }} />
                  </i>
                </span>
              </li>
            );
          })}
        </ul>
      </div>
    </main>
  );
}
