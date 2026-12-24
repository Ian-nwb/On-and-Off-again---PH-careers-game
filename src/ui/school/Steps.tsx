import { useEffect, useMemo, useState } from 'react';
import { sound } from '../../audio/sound';
import { speakerOf } from '../../careers/cast';
import { PEOPLE } from '../../game/content/people';
import { haptic } from '../../game/store';
import type { Step } from '../../school/types';
import { Key } from '../bits';
import { Icon } from '../icons';
import { MentorFace } from '../Face';
import { Showcase } from './Showcase';

type Of<T extends Step['t']> = Extract<Step, { t: T }>;

export function Read({ step, onDone }: { step: Of<'read'>; onDone: () => void }) {
  return (
    <div className="read">
      <h2>{step.title}</h2>
      {step.text.map((t) => (
        <p key={t}>{t}</p>
      ))}
      {step.show && <Showcase show={step.show} />}
      {step.points && (
        <ul className="points">
          {step.points.map((p) => (
            <li key={p}>{p}</li>
          ))}
        </ul>
      )}
      {step.tip && (
        <div className="tip-line">
          <MentorFace size={34} />
          <p>{step.tip}</p>
        </div>
      )}
      <Key look="go" wide onClick={() => (sound.key(), onDone())}>
        Got it
      </Key>
    </div>
  );
}

/** Words to know. Tap one to turn it over. */
export function Words({ step, onDone }: { step: Of<'words'>; onDone: () => void }) {
  const [open, setOpen] = useState<string[]>([]);
  const left = step.words.length - open.length;
  return (
    <div className="read">
      <h2>{step.title}</h2>
      <p className="quiet">Say what it means before you tap it.</p>
      <ul className="words">
        {step.words.map(([word, meaning]) => {
          const on = open.includes(word);
          return (
            <li key={word}>
              <button type="button" aria-expanded={on} onClick={() => (sound.key(), haptic(8), setOpen(on ? open.filter((w) => w !== word) : [...open, word]))}>
                <b>{word}</b>
                {on ? <span>{meaning}</span> : <Icon name="chevron" size={18} />}
              </button>
            </li>
          );
        })}
      </ul>
      <Key look={left ? 'plain' : 'go'} wide onClick={() => (sound.key(), left ? setOpen(step.words.map((w) => w[0])) : onDone())}>
        {left ? 'Show me the rest' : 'Got it'}
      </Key>
    </div>
  );
}

/** One line taken apart. Every piece explains itself. */
export function Parts({ step, onDone }: { step: Of<'parts'>; onDone: () => void }) {
  const [at, setAt] = useState<number | null>(null);
  const [seen, setSeen] = useState<number[]>([]);
  const all = seen.length === step.parts.length;
  const look = (i: number) => {
    sound.key();
    haptic(8);
    setAt(i);
    if (!seen.includes(i)) setSeen([...seen, i]);
  };
  const p = at === null ? null : step.parts[at]!;
  return (
    <div className="read">
      <h2>{step.title}</h2>
      <p>{step.text}</p>
      <div className="parts mono">
        {step.parts.map((x, i) => (
          <button key={`${i}${x.text}`} type="button" className={`c${i % 6}${at === i ? ' on' : seen.includes(i) ? ' seen' : ''}`} onClick={() => look(i)}>
            {x.text}
          </button>
        ))}
      </div>
      <div className="part-about" aria-live="polite">
        {p ? (
          <>
            <b>{p.name}</b>
            <p>{p.about}</p>
          </>
        ) : (
          <p className="quiet">Tap each piece.</p>
        )}
      </div>
      <Key look={all ? 'go' : 'plain'} wide onClick={() => (all ? (sound.key(), onDone()) : look(step.parts.findIndex((_, i) => !seen.includes(i))))}>
        {all ? 'Got it' : `${step.parts.length - seen.length} left to look at`}
      </Key>
    </div>
  );
}

const MOODS = ['Furious', 'Annoyed', 'Fine', 'Happy', 'Delighted'];

/** The people from the shipping company have files of their own, everybody else has a name. */
const personOf = (who: string): { first: string; voice: number } => (who in PEOPLE ? PEOPLE[who as keyof typeof PEOPLE] : speakerOf(who));

/** A phone call you can win or lose. */
export function Talking({ step, onDone }: { step: Of<'talk'>; onDone: (good: boolean) => void }) {
  const person = personOf(step.who);
  const [turn, setTurn] = useState(0);
  const [mood, setMood] = useState(45);
  const [log, setLog] = useState<{ who: 'they' | 'you' | 'why'; text: string; good?: boolean }[]>([{ who: 'they', text: step.turns[0]!.they }]);
  const [picked, setPicked] = useState<number | null>(null);
  const t = step.turns[turn];
  const options = useMemo(() => (t ? t.you.map((y, i) => ({ y, i })).sort(() => Math.random() - 0.5) : []), [t]);
  const over = turn >= step.turns.length;

  useEffect(() => {
    sound.blip(person.voice);
    document.querySelector('.call-log')?.lastElementChild?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }, [log.length, person.voice]);

  const say = (i: number) => {
    const [text, change, why] = t!.you[i]!;
    setPicked(i);
    setMood(Math.max(0, Math.min(100, mood + change)));
    if (change > 0) sound.clue();
    else sound.bad();
    haptic(change > 0 ? 12 : [30, 40, 30]);
    setLog([...log, { who: 'you', text }, { who: 'why', text: why, good: change > 0 }]);
  };
  const next = () => {
    sound.key();
    setPicked(null);
    const following = step.turns[turn + 1];
    setTurn(turn + 1);
    if (following) setLog([...log, { who: 'they', text: following.they }]);
  };
  const face = MOODS[Math.min(4, Math.floor(mood / 20.01))]!;
  return (
    <div className="read call">
      <h2>{step.title}</h2>
      <p className="quiet">{step.about}</p>
      <div className="mood" role="img" aria-label={`${person.first} is ${face.toLowerCase()}`}>
        <span>
          {person.first}: <b>{face}</b>
        </span>
        <i>
          <i className={mood < 40 ? 'low' : ''} style={{ transform: `scaleX(${mood / 100})` }} />
        </i>
      </div>
      <ol className="call-log" aria-live="polite">
        {log.map((l, i) => (
          <li key={i} className={`${l.who}${l.good === false ? ' no' : ''}`}>
            {l.text}
          </li>
        ))}
      </ol>
      {!over && picked === null && (
        <div className="options">
          {options.map(({ y, i }) => (
            <button key={y[0]} type="button" className="option" onClick={() => say(i)}>
              {y[0]}
            </button>
          ))}
        </div>
      )}
      {!over && picked !== null && (
        <Key look="go" wide onClick={next}>
          {turn === step.turns.length - 1 ? 'Hang up' : 'Go on'}
        </Key>
      )}
      {over && (
        <>
          <p>{mood >= 70 ? step.end : `${person.first} hung up ${face.toLowerCase()}. ${step.end}`}</p>
          <Key look="go" wide onClick={() => onDone(mood >= 70)}>
            Got it
          </Key>
        </>
      )}
    </div>
  );
}
