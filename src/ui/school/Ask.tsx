import { useEffect, useMemo, useRef, useState } from 'react';
import { sound } from '../../audio/sound';
import { haptic } from '../../game/store';
import type { Question } from '../../school/types';
import { Key } from '../bits';
import { Icon } from '../icons';
import { Showcase } from './Showcase';

export type Verdict = (right: boolean, why: string, solution?: string) => void;
type Of<T extends Question['t']> = Extract<Question, { t: T }>;

const mix = <T,>(items: readonly T[]): T[] => {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j]!, out[i]!];
  }
  return out;
};
/** Shuffled, but never by accident in the order we started with. */
function reallyMix(items: string[]): string[] {
  for (let i = 0; i < 12; i++) {
    const out = mix(items);
    if (out.some((x, k) => x !== items[k])) return out;
  }
  return [...items].reverse();
}
const wrongTap = () => {
  sound.bad();
  haptic([30, 40, 30]);
};

/** Upper case, double spaces and a trailing dot are not mistakes. */
export const tidy = (s: string) =>
  s
    .trim()
    .toLowerCase()
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201c\u201d]/g, '"')
    .replace(/[\u2013\u2014]/g, '-')
    .replace(/\s+/g, ' ')
    .replace(/\s*\/\s*/g, ' /')
    .replace(/^ /, '')
    .replace(/[.;]$/, '');

export function Ask({ question, done, onAnswer }: { question: Question; done: boolean; onAnswer: Verdict }) {
  switch (question.t) {
    case 'pick':
      return <Pick q={question} done={done} onAnswer={onAnswer} />;
    case 'many':
      return <Many q={question} done={done} onAnswer={onAnswer} />;
    case 'order':
      return <Order q={question} done={done} onAnswer={onAnswer} />;
    case 'match':
      return <Match q={question} done={done} onAnswer={onAnswer} />;
    case 'sort':
      return <Sort q={question} done={done} onAnswer={onAnswer} />;
    case 'type':
      return <Type q={question} done={done} onAnswer={onAnswer} />;
    case 'spot':
      return <Spot q={question} done={done} onAnswer={onAnswer} />;
  }
}

function Pick({ q, done, onAnswer }: { q: Of<'pick'>; done: boolean; onAnswer: Verdict }) {
  const options = useMemo(() => mix(q.options), [q]);
  const [taken, setTaken] = useState<string | null>(null);
  const choose = (text: string) => {
    const o = q.options.find((x) => x.text === text)!;
    setTaken(text);
    const best = q.options.find((x) => x.ok)!;
    onAnswer(o.ok, o.ok ? o.why : `${o.why} ${best.why}`.trim(), o.ok ? undefined : best.text);
  };
  return (
    <div className="ask">
      <h2>{q.q}</h2>
      {q.show && <Showcase show={q.show} />}
      <div className="options">
        {options.map((o) => (
          <button key={o.text} type="button" className={`option${done ? (o.ok ? ' right' : taken === o.text ? ' wrong' : ' off') : ''}`} disabled={done} onClick={() => choose(o.text)}>
            {o.text}
          </button>
        ))}
      </div>
    </div>
  );
}

function Many({ q, done, onAnswer }: { q: Of<'many'>; done: boolean; onAnswer: Verdict }) {
  const options = useMemo(() => mix([...q.yes, ...q.no]), [q]);
  const [on, setOn] = useState<string[]>([]);
  const check = () => onAnswer(on.length === q.yes.length && on.every((x) => q.yes.includes(x)), q.why);
  return (
    <div className="ask">
      <h2>{q.q}</h2>
      <p className="quiet">Tap everything that fits.</p>
      {q.show && <Showcase show={q.show} />}
      <div className="options many">
        {options.map((o) => {
          const yes = q.yes.includes(o);
          const picked = on.includes(o);
          return (
            <button
              key={o}
              type="button"
              aria-pressed={picked}
              className={`option${picked ? ' on' : ''}${done ? (yes ? ' right' : picked ? ' wrong' : ' off') : ''}`}
              disabled={done}
              onClick={() => (sound.key(), setOn(picked ? on.filter((x) => x !== o) : [...on, o]))}
            >
              <i aria-hidden="true">{picked && <Icon name="check" size={16} />}</i>
              {o}
              {done && yes && !picked && <small>missed</small>}
            </button>
          );
        })}
      </div>
      {!done && (
        <Key look="go" wide disabled={!on.length} onClick={check}>
          Check
        </Key>
      )}
    </div>
  );
}

function Order({ q, done, onAnswer }: { q: Of<'order'>; done: boolean; onAnswer: Verdict }) {
  const start = useMemo(() => reallyMix(q.items), [q]);
  const [chosen, setChosen] = useState<string[]>([]);
  const left = start.filter((x) => !chosen.includes(x));
  const check = () => {
    const right = chosen.every((x, i) => x === q.items[i]);
    onAnswer(right, q.why, right ? undefined : 'The right order is shown above.');
  };
  const list = done ? q.items : chosen;
  return (
    <div className="ask">
      <h2>{q.q}</h2>
      <p className="quiet">{done ? 'This is the order:' : 'Tap them in the right order. Tap again to take one back.'}</p>
      <ol className="ordered">
        {list.map((x, i) => (
          <li key={x} className={done ? (chosen[i] === x ? 'right' : 'wrong') : ''}>
            <button type="button" disabled={done} onClick={() => (sound.key(), setChosen(chosen.filter((y) => y !== x)))}>
              <b>{i + 1}</b>
              {x}
            </button>
          </li>
        ))}
        {!done &&
          left.map((x, i) => (
            <li key={`slot${x}`} className="slot" aria-hidden="true">
              {i === 0 ? chosen.length + 1 : ''}
            </li>
          ))}
      </ol>
      {!done && left.length > 0 && (
        <div className="options">
          {left.map((x) => (
            <button key={x} type="button" className="option" onClick={() => (sound.key(), haptic(12), setChosen([...chosen, x]))}>
              {x}
            </button>
          ))}
        </div>
      )}
      {!done && !left.length && (
        <Key look="go" wide onClick={check}>
          Check
        </Key>
      )}
    </div>
  );
}

function Match({ q, done, onAnswer }: { q: Of<'match'>; done: boolean; onAnswer: Verdict }) {
  const [lefts, rights] = useMemo(() => [mix(q.pairs.map((p) => p[0])), reallyMix(q.pairs.map((p) => p[1]))], [q]);
  const [hand, setHand] = useState<string | null>(null);
  const [made, setMade] = useState<string[]>([]);
  const [slips, setSlips] = useState(0);
  const [shake, setShake] = useState<string | null>(null);
  const pairOf = (right: string) => q.pairs.find((p) => p[1] === right)![0];
  const tap = (right: string) => {
    if (!hand) return;
    // Two terms can share a meaning, so compare what is written, not where it stands.
    if (q.pairs.some((p) => p[0] === hand && p[1] === right)) {
      sound.clue();
      haptic(15);
      const next = [...made, hand];
      setMade(next);
      setHand(null);
      if (next.length === q.pairs.length) onAnswer(slips === 0, slips ? `${slips === 1 ? 'One slip' : `${slips} slips`} on the way. ${q.why}` : q.why);
    } else {
      wrongTap();
      setSlips(slips + 1);
      setShake(right);
      setTimeout(() => setShake(null), 400);
    }
  };
  return (
    <div className="ask">
      <h2>{q.q}</h2>
      <p className="quiet">{done ? 'All pairs found.' : hand ? `What goes with ${hand}?` : 'Tap one on the left, then its partner on the right.'}</p>
      <div className="match">
        <div>
          {lefts.map((l) => (
            <button key={l} type="button" className={`option${made.includes(l) ? ' right' : hand === l ? ' on' : ''}`} disabled={done || made.includes(l)} aria-pressed={hand === l} onClick={() => (sound.key(), setHand(l))}>
              {l}
            </button>
          ))}
        </div>
        <div>
          {rights.map((r) => {
            const found = made.includes(pairOf(r));
            return (
              <button key={r} type="button" className={`option${found ? ' right' : shake === r ? ' wrong shake' : ''}`} disabled={done || found || !hand} onClick={() => tap(r)}>
                {r}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function Sort({ q, done, onAnswer }: { q: Of<'sort'>; done: boolean; onAnswer: Verdict }) {
  const items = useMemo(() => mix(q.bins.flatMap(([bin, list]) => list.map((text) => ({ text, bin })))), [q]);
  const [placed, setPlaced] = useState<{ text: string; bin: string; right: boolean }[]>([]);
  const now = items[placed.length];
  const drop = (bin: string) => {
    if (!now) return;
    const right = now.bin === bin;
    if (right) {
      sound.clue();
      haptic(12);
    } else wrongTap();
    const next = [...placed, { text: now.text, bin: now.bin, right }];
    setPlaced(next);
    if (next.length === items.length) {
      const misses = next.filter((p) => !p.right).length;
      onAnswer(misses === 0, misses ? `${misses} of ${items.length} went into the wrong place first. ${q.why}` : q.why);
    }
  };
  return (
    <div className="ask">
      <h2>{q.q}</h2>
      {!done && now && (
        <div className="sort-card" key={now.text}>
          <small>
            {placed.length + 1} of {items.length}
          </small>
          {now.text}
        </div>
      )}
      <div className={`bins n${q.bins.length}`}>
        {q.bins.map(([bin]) => (
          <div key={bin} className="bin">
            <button type="button" disabled={done} onClick={() => drop(bin)}>
              {bin}
            </button>
            <ul>
              {placed
                .filter((p) => p.bin === bin)
                .map((p) => (
                  <li key={p.text} className={p.right ? '' : 'wrong'}>
                    {p.text}
                  </li>
                ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
}

function Type({ q, done, onAnswer }: { q: Of<'type'>; done: boolean; onAnswer: Verdict }) {
  const [text, setText] = useState('');
  const [tries, setTries] = useState(0);
  const input = useRef<HTMLInputElement>(null);
  const good = q.accept[0]!;
  const [note, setNote] = useState('');
  useEffect(() => {
    if (matchMedia('(hover: hover)').matches) input.current?.focus();
  }, []);
  const check = () => {
    if (!text.trim()) return;
    if (q.accept.some((a) => tidy(a) === tidy(text))) return onAnswer(tries === 0, q.why);
    wrongTap();
    setTries(tries + 1);
    setNote(tries === 0 ? (q.hint ?? `It starts with "${good.slice(0, Math.max(2, Math.ceil(good.length / 3)))}".`) : `Not that. It is ${good.length} characters long.`);
  };
  return (
    <div className="ask">
      <h2>{q.q}</h2>
      <div className="s-term mono">
        {done ? (
          <>
            <pre className="in">
              {q.prompt}
              {good}
            </pre>
            {(q.out ?? []).map((l, i) => (
              <pre key={i}>{l || ' '}</pre>
            ))}
          </>
        ) : (
          <form
            className="prompt-line"
            onSubmit={(e) => {
              e.preventDefault();
              check();
            }}
          >
            <label htmlFor="typed">{q.prompt}</label>
            <input id="typed" ref={input} value={text} onChange={(e) => setText(e.target.value)} autoCapitalize="none" autoCorrect="off" autoComplete="off" spellCheck={false} enterKeyHint="go" placeholder="type here" />
          </form>
        )}
      </div>
      {!done && note && (
        <p className="hint-line" role="status">
          <Icon name="bulb" size={18} /> {note}
        </p>
      )}
      {!done && (
        <div className="row even">
          {tries > 0 && <Key onClick={() => onAnswer(false, q.why, good)}>Show me</Key>}
          <Key look="go" disabled={!text.trim()} onClick={check}>
            Check
          </Key>
        </div>
      )}
    </div>
  );
}

function Spot({ q, done, onAnswer }: { q: Of<'spot'>; done: boolean; onAnswer: Verdict }) {
  const [taken, setTaken] = useState<number | null>(null);
  return (
    <div className="ask">
      <h2>{q.q}</h2>
      <p className="quiet">Tap the line.</p>
      <div className="s-term mono spot">
        {q.lines.map((l, i) =>
          l.trim() ? (
            <button
              key={i}
              type="button"
              disabled={done}
              className={done ? (q.at.includes(i) ? 'right' : taken === i ? 'wrong' : '') : ''}
              onClick={() => {
                setTaken(i);
                onAnswer(q.at.includes(i), q.why);
              }}
            >
              {l}
            </button>
          ) : (
            <pre key={i}> </pre>
          ),
        )}
      </div>
    </div>
  );
}
