import gsap from 'gsap';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { sound } from '../../audio/sound';
import { finishGame, go, haptic, useApp } from '../../game/store';
import { Coins, Key } from '../bits';

export interface Miss {
  title: string;
  why: string;
}

/** Points, coins, and what to look at once more. */
export function Result({ id, points, missed, onAgain, line, facts }: { id: string; points: number; missed: Miss[]; onAgain: () => void; line?: string; /** Numbers that people write into a resume. */ facts?: [string, string][] }) {
  const { progress } = useApp();
  // Written down once, when the round ends.
  const [before] = useState(progress.games[id]?.best ?? 0);
  const [coins, setCoins] = useState<number | null>(null);
  const written = useRef(false);
  const number = useRef<HTMLParagraphElement>(null);
  useEffect(() => {
    if (written.current) return;
    written.current = true;
    const paid = finishGame(id, points);
    setCoins(paid.coins);
    if (paid.record && before > 0) sound.good();
    else sound.stamp();
    haptic([30, 40, 60]);
  }, [id, points, before]);
  useLayoutEffect(() => {
    const el = number.current;
    if (!el || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const v = { n: 0 };
    const t = gsap.to(v, { n: points, duration: 0.9, ease: 'power2.out', onUpdate: () => (el.textContent = Math.round(v.n).toLocaleString('en-US')) });
    return () => void t.kill();
  }, [points]);
  return (
    <div className="result">
      <p ref={number} className="score">
        {points.toLocaleString('en-US')}
      </p>
      <p>{points > before && before > 0 ? `New record. It was ${before.toLocaleString('en-US')}.` : before > 0 ? `Your record is ${Math.max(before, points).toLocaleString('en-US')}.` : (line ?? 'Not bad for the first time.')}</p>
      {facts && (
        <dl className="result-facts">
          {facts.map(([name, value]) => (
            <div key={name}>
              <dt>{name}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
      )}
      {coins !== null && <Coins n={coins} plus />}
      <div className="stack">
        <Key look="go" wide onClick={() => (sound.punch(), onAgain())}>
          Again
        </Key>
        <Key wide onClick={() => (sound.key(), go('lab'))}>
          Back to the lab
        </Key>
      </div>
      {missed.length > 0 && (
        <section className="missed">
          <h3>Worth another look</h3>
          <ul>
            {missed.map((m) => (
              <li key={m.title}>
                <b>{m.title}</b>
                <p>{m.why}</p>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
