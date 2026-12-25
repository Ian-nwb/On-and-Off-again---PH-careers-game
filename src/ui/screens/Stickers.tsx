import { useState } from 'react';
import { sound } from '../../audio/sound';
import { ALL_STICKERS, MORE, STICKERS, type Sticker as Info } from '../../game/stickers';
import { go, useApp } from '../../game/store';
import { Icon } from '../icons';
import { Lid, Sticker } from '../Sticker';

export function Stickers() {
  const { progress } = useApp();
  const [near, setNear] = useState<Info | null>(null);
  const have = (s: Info) => !!progress.stickers[s.id];
  const got = ALL_STICKERS.filter(have);
  // Only what you can work on: your own basement, and the floors you have been to.
  const here = (s: Info) => !s.of || !!progress.begun[s.of];
  // The closest ones first, so there is always something within reach.
  const rest = ALL_STICKERS.filter((s) => !have(s) && here(s)).sort((a, b) => b.got(progress) - a.got(progress));
  const later = ALL_STICKERS.filter((s) => !have(s) && !here(s)).length;
  const upstairs = MORE.some(have) || MORE.some((s) => s.of && progress.begun[s.of]);
  const above = progress.career !== 'support' && upstairs;
  const hint =
    got.length === ALL_STICKERS.length
      ? 'That is all of them. Please do not buy a third laptop.'
      : STICKERS.every(have) && !upstairs
        ? 'This lid is full. The other floors give out stickers as well, but you will need a second laptop.'
        : got.length
          ? 'Tap a sticker to see what it was for.'
          : 'Nobody respects a laptop without stickers. Go and get some.';
  /** The story of a sticker stands under the laptop that it sticks on. */
  const lid = (second: boolean, first: boolean) => {
    const told = near && MORE.includes(near) === second ? near : null;
    return (
      <section key={second ? 'two' : 'one'}>
        {upstairs && <h2 className="page-h2">{second ? 'From the other floors' : 'From the basement'}</h2>}
        <Lid second={second} have={progress.stickers} onPick={(s) => (sound.key(), setNear(s))} />
        <p className="lid-note" aria-live="polite">
          {told ? (
            <>
              <b>{told.name}.</b> {told.how}.
            </>
          ) : first ? (
            hint
          ) : null}
        </p>
      </section>
    );
  };
  return (
    <main className="page">
      <header className="page-top">
        <button type="button" className="round" aria-label="Back" onClick={() => (sound.key(), go('you'))}>
          <Icon name="back" />
        </button>
        <h1>Stickers</h1>
        <span className="mono">
          {got.length} of {ALL_STICKERS.length}
        </span>
      </header>
      <div className="page-body stickers">
        {lid(above, true)}
        {upstairs && lid(!above, false)}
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
        {later > 0 && <p className="quiet">And {later} more on floors where nobody has seen you yet.</p>}
      </div>
    </main>
  );
}
