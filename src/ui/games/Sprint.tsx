import gsap from 'gsap';
import { type ReactNode, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { sound } from '../../audio/sound';
import { haptic } from '../../game/store';
import { type Miss, Result } from './Result';

export interface Card {
  /** Used for the list of mistakes. */
  title: string;
  show: ReactNode;
  options: string[];
  right: number;
  why: string;
}

const LENGTH = 60;

/** Sixty seconds, as many as you can. A row of right answers counts more and more. */
export function Sprint({ id, ask, deal, wide, fixed }: { id: string; ask: string; deal: (round: number) => Card; wide?: boolean; fixed?: boolean }) {
  const [run, setRun] = useState(0);
  return <Round key={run} {...{ id, ask, deal, wide, fixed }} onAgain={() => setRun(run + 1)} />;
}

function Round({ id, ask, deal, wide, fixed, onAgain }: { id: string; ask: string; deal: (round: number) => Card; wide?: boolean; fixed?: boolean; onAgain: () => void }) {
  const [ready, setReady] = useState(3);
  const [round, setRound] = useState(0);
  const [card, setCard] = useState<Card>(() => deal(0));
  const [picked, setPicked] = useState<number | null>(null);
  const [points, setPoints] = useState(0);
  const [combo, setCombo] = useState(0);
  const [missed, setMissed] = useState<Miss[]>([]);
  const [over, setOver] = useState(false);
  const left = useRef(LENGTH);
  const paused = useRef(true);
  const bar = useRef<HTMLElement>(null);
  const face = useRef<HTMLDivElement>(null);
  const gain = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (ready === 0) {
      paused.current = false;
      return;
    }
    sound.note(ready === 1 ? 5 : 0);
    const t = setTimeout(() => setReady(ready - 1), 620);
    return () => clearTimeout(t);
  }, [ready]);
  useEffect(() => {
    if (ready > 0 || over) return;
    let last = performance.now();
    const t = setInterval(() => {
      const now = performance.now();
      // Reading an explanation does not cost time, and neither does putting the phone away.
      if (!paused.current && !document.hidden) left.current -= Math.min(0.5, (now - last) / 1000);
      last = now;
      if (bar.current) {
        bar.current.style.transform = `scaleX(${Math.max(0, left.current / LENGTH)})`;
        bar.current.parentElement?.classList.toggle('hot', left.current < 10);
      }
      if (left.current <= 0) setOver(true);
    }, 100);
    return () => clearInterval(t);
  }, [ready, over]);
  useLayoutEffect(() => {
    if (!face.current || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const t = gsap.fromTo(face.current, { x: 60, rotation: 4, opacity: 0 }, { x: 0, rotation: 0, opacity: 1, duration: 0.22, ease: 'back.out(1.5)' });
    return () => void t.kill();
  }, [round]);

  const next = () => {
    paused.current = false;
    setPicked(null);
    setCard(deal(round + 1));
    setRound(round + 1);
  };
  const choose = (i: number) => {
    if (picked !== null || ready > 0 || over) return;
    setPicked(i);
    if (i === card.right) {
      const plus = 100 + Math.min(5, combo) * 20;
      setPoints(points + plus);
      setCombo(combo + 1);
      sound.note(combo);
      haptic(14);
      if (gain.current) {
        gain.current.textContent = `+${plus}`;
        gsap.fromTo(gain.current, { y: 0, opacity: 1 }, { y: -34, opacity: 0, duration: 0.6, ease: 'power2.out' });
      }
      setTimeout(next, 210);
      return;
    }
    paused.current = true;
    left.current -= 3;
    setCombo(0);
    sound.bad();
    haptic([40, 50, 40]);
    setMissed((list) => (list.some((m) => m.title === card.title) ? list : [...list, { title: card.title, why: card.why }]));
  };

  if (over) return <Result id={id} points={points} missed={missed} onAgain={onAgain} />;
  const wrong = picked !== null && picked !== card.right;
  return (
    <div className="sprint">
      <div className="time" aria-hidden="true">
        <i ref={bar as React.Ref<HTMLElement>} />
      </div>
      <p className="sprint-top">
        <b className="mono">
          {points.toLocaleString('en-US')}
          <span ref={gain} className="gain" aria-hidden="true" />
        </b>
        <span>{combo > 1 ? `${combo} in a row` : ask}</span>
      </p>
      {ready > 0 ? (
        <div className="count-down" key={ready}>
          {ready}
        </div>
      ) : (
        <>
          <div ref={face} className="sprint-card">
            {card.show}
          </div>
          <div className={`sprint-options${wide ? ' wide' : ''}${fixed ? ' fixed' : ''} n${card.options.length}`}>
            {card.options.map((o, i) => (
              <button key={o} type="button" className={`option o${i}${picked === null ? '' : i === card.right ? ' right' : i === picked ? ' wrong' : ' off'}`} disabled={picked !== null} onClick={() => choose(i)}>
                {o}
              </button>
            ))}
          </div>
          {wrong && (
            <button type="button" className="why-card" onClick={() => (sound.key(), next())}>
              <span>{card.why}</span>
              <b>Tap to go on</b>
            </button>
          )}
        </>
      )}
    </div>
  );
}
