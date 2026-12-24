import { useEffect, useRef, useState } from 'react';
import { sound } from '../../audio/sound';
import { SHOP } from '../../game/content/shop';
import { stage } from '../../game/stage';
import { buy, go, place, useApp } from '../../game/store';
import { Coins } from '../bits';
import { Icon } from '../icons';
import { Purse } from '../Tabs';

/** Coins in, nonsense out. The basement on top shows it right away. */
export function Shop() {
  const { progress } = useApp();
  const [poor, setPoor] = useState<string | null>(null);
  const timer = useRef(0);
  useEffect(() => () => clearTimeout(timer.current), []);
  return (
    <main className="hub shop">
      <header className="hub-top">
        <button type="button" className="round" aria-label="Back" onClick={() => (sound.key(), go('you'))}>
          <Icon name="back" />
        </button>
        <Purse />
      </header>
      <div className="hub-paper">
        <h1>For the basement</h1>
        <p className="quiet">Pay, and it stands there. Tap again to put it away, or to take it out.</p>
        <ul className="shelf">
          {SHOP.map((i) => {
            const owned = progress.owned.includes(i.id);
            const out = progress.placed.includes(i.id);
            const missing = i.price - progress.coins;
            return (
              <li key={i.id} className={owned ? 'owned' : missing > 0 ? 'far' : ''}>
                <button
                  type="button"
                  className={poor === i.id ? 'shake' : ''}
                  aria-pressed={owned ? out : undefined}
                  onClick={() => {
                    stage.world?.showDecor(i.id);
                    if (owned) return place(i.id);
                    if (buy(i.id, i.price)) return;
                    sound.bad();
                    setPoor(i.id);
                    clearTimeout(timer.current);
                    timer.current = window.setTimeout(() => setPoor(null), 1800);
                  }}
                >
                  <span>
                    <b>{i.name}</b>
                    <small>{poor === i.id ? `${missing} coins are missing. A lesson brings up to 20.` : i.line}</small>
                  </span>
                  {owned ? <em>{out ? 'Put away' : 'Take out'}</em> : <Coins n={i.price} />}
                </button>
              </li>
            );
          })}
        </ul>
      </div>
    </main>
  );
}
