'use client';

import gsap from 'gsap';
import { useMemo, useRef, useState } from 'react';
import { FAMILIES, INCIDENTS } from '../../game/content/generated';
import { TICKETS } from '../../game/content/tickets';
import { go, setProgress, useApp } from '../../game/store';
import { sound } from '../../audio/sound';
import { Key } from '../bits';
import { Icon } from '../icons';

const CARDS = [
  ...new Map(
    [
      ...Object.values(TICKETS).map((t) => ({ ...t.interview, id: t.id })),
      ...FAMILIES.map((f) => ({ ...f.interview, id: f.id })),
      ...Object.values(INCIDENTS).map((x) => ({ ...x.interview, id: x.id })),
    ].map((c) => [c.q, c]),
  ).values(),
];

/** Say it out loud, turn the card, be honest. */
export function Interview() {
  const { progress } = useApp();
  const [flipped, setFlipped] = useState(false);
  const [at, setAt] = useState(0);
  const card = useRef<HTMLDivElement>(null);
  // Cards you missed come first, then new ones, then the ones you know.
  const deck = useMemo(() => {
    const weight = (id: string) => ({ again: 0, got: 2 })[progress.interview[id] as 'again' | 'got'] ?? 1;
    return [...CARDS].sort((a, b) => weight(a.id) - weight(b.id));
    // The order is fixed per visit.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const known = CARDS.filter((c) => progress.interview[c.id] === 'got').length;
  const c = deck[at % deck.length]!;

  const turn = (to: () => void) => {
    if (!card.current || matchMedia('(prefers-reduced-motion: reduce)').matches) return to();
    sound.whoosh();
    gsap
      .timeline()
      .to(card.current, { rotateY: 90, duration: 0.16, ease: 'power2.in' })
      .call(to)
      .fromTo(card.current, { rotateY: -90 }, { rotateY: 0, duration: 0.26, ease: 'back.out(1.5)' });
  };
  const rate = (r: 'got' | 'again') => {
    setProgress({ interview: { ...progress.interview, [c.id]: r } });
    if (r === 'got') sound.good();
    turn(() => {
      setFlipped(false);
      setAt(at + 1);
    });
  };

  return (
    <main className="page">
      <header className="page-top">
        <button type="button" className="round" aria-label="Back" onClick={() => (sound.key(), go('home'))}>
          <Icon name="back" />
        </button>
        <h1>Interview</h1>
        <span className="mono">
          {known} of {CARDS.length}
        </span>
      </header>
      <div className="page-body interview">
        <div ref={card} className={`flashcard${flipped ? ' back' : ''}`}>
          {!flipped ? (
            <>
              <h2>{c.q}</h2>
              <p>Answer out loud, as if somebody sat across from you. A minute is plenty.</p>
            </>
          ) : (
            <>
              <h3>{c.q}</h3>
              <p>A good answer covers:</p>
              <ul>
                {c.hits.map((h) => (
                  <li key={h}>{h}</li>
                ))}
              </ul>
            </>
          )}
        </div>
        {!flipped ? (
          <Key look="go" wide onClick={() => turn(() => setFlipped(true))}>
            Turn the card
          </Key>
        ) : (
          <div className="row">
            <Key onClick={() => rate('again')}>Not yet</Key>
            <Key look="go" onClick={() => rate('got')}>
              I said that
            </Key>
          </div>
        )}
      </div>
    </main>
  );
}
