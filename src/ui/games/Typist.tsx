import gsap from 'gsap';
import { useEffect, useRef, useState } from 'react';
import { sound } from '../../audio/sound';
import { haptic } from '../../game/store';
import { dealLine, dealNumber } from '../../games/data';
import { Icon } from '../icons';
import { type Miss, Result } from './Result';

const LENGTH = 60;

/** Sixty seconds that only run while you can type. */
function useMinute(ready: number, over: () => void) {
  const left = useRef(LENGTH);
  const bar = useRef<HTMLElement>(null);
  const end = useRef(over);
  end.current = over;
  useEffect(() => {
    if (ready > 0) return;
    let last = performance.now();
    const t = setInterval(() => {
      const now = performance.now();
      if (!document.hidden) left.current -= Math.min(0.5, (now - last) / 1000);
      last = now;
      if (bar.current) {
        bar.current.style.transform = `scaleX(${Math.max(0, left.current / LENGTH)})`;
        bar.current.parentElement?.classList.toggle('hot', left.current < 10);
      }
      if (left.current <= 0) {
        clearInterval(t);
        end.current();
      }
    }, 100);
    return () => clearInterval(t);
  }, [ready]);
  return bar;
}
function useCountdown() {
  const [ready, setReady] = useState(3);
  useEffect(() => {
    if (ready === 0) return;
    sound.note(ready === 1 ? 5 : 0);
    const t = setTimeout(() => setReady(ready - 1), 620);
    return () => clearTimeout(t);
  }, [ready]);
  return ready;
}
const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const shake = (el: HTMLElement | null) => void (el && !still() && gsap.fromTo(el, { x: -9 }, { x: 0, duration: 0.4, ease: 'elastic.out(1.2, 0.3)' }));
const percent = (a: number, b: number) => (b ? Math.round((a / b) * 1000) / 10 : 0);

function Top({ bar, points, combo, ask }: { bar: React.RefObject<HTMLElement | null>; points: number; combo: number; ask: string }) {
  return (
    <>
      <div className="time" aria-hidden="true">
        <i ref={bar as React.Ref<HTMLElement>} />
      </div>
      <p className="sprint-top">
        <b className="mono">{points.toLocaleString('en-US')}</b>
        <span>{combo > 1 ? `${combo} in a row` : ask}</span>
      </p>
    </>
  );
}
/** What is there, letter by letter: right, wrong, still to come. */
function Target({ text, typed }: { text: string; typed: string }) {
  return (
    <p className={`target mono${text.length > 14 ? ' long' : ''}`} aria-label={text}>
      {[...text].map((ch, i) => (
        <span key={i} aria-hidden="true" className={i >= typed.length ? (i === typed.length ? 'next' : '') : typed[i] === ch ? 'ok' : 'no'}>
          {ch}
        </span>
      ))}
    </p>
  );
}

/* ------------------------------------------------------------- numbers */

const PAD = ['7', '8', '9', '4', '5', '6', '1', '2', '3', '0', '.', 'back'];

export function TenKey() {
  const [run, setRun] = useState(0);
  return <PadRound key={run} onAgain={() => setRun(run + 1)} />;
}
function PadRound({ onAgain }: { onAgain: () => void }) {
  const ready = useCountdown();
  const [round, setRound] = useState(0);
  const [job, setJob] = useState(() => dealNumber(0));
  const [typed, setTyped] = useState('');
  const [points, setPoints] = useState(0);
  const [combo, setCombo] = useState(0);
  const [count, setCount] = useState({ keys: 0, right: 0, all: 0 });
  const [missed, setMissed] = useState<Miss[]>([]);
  const [over, setOver] = useState(false);
  const card = useRef<HTMLDivElement>(null);
  const bar = useMinute(ready, () => setOver(true));

  const press = (key: string) => {
    if (ready > 0 || over) return;
    if (key === 'back') {
      sound.key();
      return setTyped(typed.slice(0, -1));
    }
    if (key !== 'enter') {
      if (typed.length >= 14) return;
      sound.key();
      return setTyped(typed + key);
    }
    if (!typed) return;
    const ok = typed === job.text;
    if (ok) {
      setPoints(points + job.text.length * 15 + Math.min(5, combo) * 10);
      setCombo(combo + 1);
      sound.note(combo);
      haptic(12);
      // The Enter key counts as well, as in every real test.
      setCount({ keys: count.keys + job.text.length + 1, right: count.right + 1, all: count.all + 1 });
    } else {
      setCombo(0);
      sound.bad();
      haptic([40, 50, 40]);
      shake(card.current);
      setMissed([...missed.slice(-5), { title: job.text, why: `You typed ${typed}.` }]);
      setCount({ ...count, all: count.all + 1 });
    }
    setTyped('');
    setJob(dealNumber(round + 1));
    setRound(round + 1);
  };
  const latest = useRef(press);
  latest.current = press;
  useEffect(() => {
    // A real keyboard works as well.
    const on = (e: KeyboardEvent) => {
      const key = /^[0-9.]$/.test(e.key) ? e.key : e.key === ',' ? '.' : e.key === 'Enter' ? 'enter' : e.key === 'Backspace' ? 'back' : null;
      if (!key || e.repeat) return;
      e.preventDefault();
      latest.current(key);
    };
    window.addEventListener('keydown', on);
    return () => window.removeEventListener('keydown', on);
  }, []);

  if (over)
    return (
      <Result
        id="tenkey"
        points={points}
        missed={missed}
        onAgain={onAgain}
        line="Job ads often want 10,000 keystrokes an hour with 98 percent right."
        facts={[
          ['Keystrokes an hour', (count.keys * 60).toLocaleString('en-US')],
          ['Without a mistake', `${percent(count.right, count.all)}%`],
          ['Numbers', String(count.right)],
        ]}
      />
    );
  return (
    <div className="sprint">
      <Top bar={bar} points={points} combo={combo} ask="Type it, then Enter" />
      {ready > 0 ? (
        <div className="count-down" key={ready}>
          {ready}
        </div>
      ) : (
        <>
          <div ref={card} className="sprint-card typist">
            <small>{job.name}</small>
            <Target text={job.text} typed={typed} />
            <p className="typed mono">{typed || ' '}</p>
          </div>
          <div className="pad">
            {PAD.map((k) => (
              <button key={k} type="button" className={k === '5' ? 'bump' : ''} aria-label={k === 'back' ? 'Delete' : k} onPointerDown={(e) => (e.preventDefault(), press(k))} onClick={(e) => e.detail === 0 && press(k)}>
                {k === 'back' ? <Icon name="back" size={24} /> : k}
              </button>
            ))}
            <button type="button" className="enter" onPointerDown={(e) => (e.preventDefault(), press('enter'))} onClick={(e) => e.detail === 0 && press('enter')}>
              Enter
            </button>
          </div>
        </>
      )}
    </div>
  );
}

/* --------------------------------------------------------------- words */

export function TypeIt() {
  const [run, setRun] = useState(0);
  return <WordRound key={run} onAgain={() => setRun(run + 1)} />;
}
function WordRound({ onAgain }: { onAgain: () => void }) {
  const ready = useCountdown();
  const [round, setRound] = useState(0);
  const [text, setText] = useState(() => dealLine(0));
  const [typed, setTyped] = useState('');
  const [points, setPoints] = useState(0);
  const [combo, setCombo] = useState(0);
  const [slip, setSlip] = useState(false);
  const [count, setCount] = useState({ chars: 0, wrong: 0, all: 0 });
  const [missed, setMissed] = useState<Miss[]>([]);
  const [over, setOver] = useState(false);
  const card = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const bar = useMinute(ready, () => setOver(true));
  useEffect(() => {
    if (ready === 0) input.current?.focus();
  }, [ready]);

  const change = (v: string) => {
    if (ready > 0 || over) return;
    // Phones like to write curly quotes.
    const now = v.replace(/[\u2018\u2019]/g, "'").replace(/[\u201c\u201d]/g, '"').slice(0, text.length + 3);
    const wrong = !text.startsWith(now);
    if (now.length > typed.length) {
      setCount({ ...count, all: count.all + now.length - typed.length, wrong: count.wrong + (wrong ? now.length - typed.length : 0) });
      if (wrong && !slip) {
        setSlip(true);
        setCombo(0);
        haptic(30);
        shake(card.current);
        setMissed((m) => (m.some((x) => x.title === text) ? m : [...m.slice(-5), { title: text, why: 'A slip in this one. Slower is faster.' }]));
      }
    }
    if (now !== text) return setTyped(now);
    setPoints(points + text.length * (slip ? 8 : 14) + (slip ? 0 : Math.min(5, combo) * 10));
    if (!slip) setCombo(combo + 1);
    setCount((c) => ({ ...c, chars: c.chars + text.length + 1 }));
    sound.note(combo);
    haptic(12);
    let next = dealLine(round + 1);
    while (next === text) next = dealLine(round + 1);
    setTyped('');
    setSlip(false);
    setText(next);
    setRound(round + 1);
  };
  if (over)
    return (
      <Result
        id="typing"
        points={points}
        missed={missed}
        onAgain={onAgain}
        line="On a real keyboard, 40 words a minute are fine for most offices."
        facts={[
          ['Words a minute', String(Math.round(count.chars / 5))],
          ['Right keys', `${percent(count.all - count.wrong, count.all)}%`],
        ]}
      />
    );
  return (
    <div className="sprint">
      <Top bar={bar} points={points} combo={combo} ask="Exactly like it stands there" />
      {ready > 0 ? (
        <div className="count-down" key={ready}>
          {ready}
        </div>
      ) : (
        <>
          <div ref={card} className="sprint-card typist">
            <Target text={text} typed={typed} />
          </div>
          <input ref={input} className="type-here mono" aria-label="Type it here" value={typed} onChange={(e) => change(e.target.value)} autoCapitalize="none" autoCorrect="off" autoComplete="off" spellCheck={false} enterKeyHint="next" placeholder="Type here" />
        </>
      )}
    </div>
  );
}
