import { type ReactNode, useCallback, useEffect, useRef, useState } from 'react';
import { sound } from '../../audio/sound';
import { haptic } from '../../game/store';
import { scoreGoals } from '../../work/score';
import type { JobKind, JobOf, Outcome, Paper } from '../../work/types';
import { Key } from '../bits';
import { Icon } from '../icons';

/** Every program gets its job and says when it is finished. */
export interface ProgramProps<K extends JobKind> {
  job: JobOf<K>;
  onDone: (o: Outcome) => void;
  /** In the lab somebody helps, on a work day nobody has time. */
  calm: boolean;
}

export const mixed = <T,>(items: readonly T[]): T[] => {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j]!, out[i]!];
  }
  return out;
};
export const tapSound = () => {
  sound.key();
  haptic(8);
};
export const wrongSound = () => {
  sound.bad();
  haptic([40, 50, 40]);
};
export const rightSound = () => {
  sound.clue();
  haptic(18);
};

/** Codes and phone numbers stay in one line, names may break. */
export const keep = (text: string, column: number, columns: number) => (column > 0 && text.length <= (columns > 4 ? 7 : 13) ? 'nw' : undefined);

/** A document, drawn the way it would lie on your desk. */
export function PaperView({ paper, onPick }: { paper: Paper; onPick?: (text: string) => void }) {
  const pick = (text: string) => (onPick ? { onClick: () => onPick(text) } : {});
  return (
    <article className={`doc ${paper.look}`}>
      <header>
        <b>{paper.head}</b>
        {paper.sub && <small>{paper.sub}</small>}
      </header>
      {paper.text?.map((t) => (
        <p key={t}>{t}</p>
      ))}
      {paper.rows && (
        <dl className={paper.rows.every(([k]) => k.length < 4) ? 'tight' : undefined}>
          {paper.rows.map(([k, v], i) => (
            <div key={`${k}${i}`} {...pick(v)}>
              <dt>{k}</dt>
              <dd>{v}</dd>
            </div>
          ))}
        </dl>
      )}
      {paper.table && (
        <table>
          <thead>
            <tr>
              {paper.table.head.map((h) => (
                <th key={h}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {paper.table.rows.map((r, i) => (
              <tr key={i}>
                {r.map((c, j) => (
                  <td key={j} className={keep(c, j, r.length)}>
                    {c}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      )}
      {paper.total && (
        <dl className="sum">
          {paper.total.map(([k, v]) => (
            <div key={k}>
              <dt>{k}</dt>
              <dd>{v}</dd>
            </div>
          ))}
        </dl>
      )}
      {paper.hand?.map((t) => (
        <p key={t} className="by-hand">
          {t}
        </p>
      ))}
      {paper.foot && <footer>{paper.foot}</footer>}
    </article>
  );
}

export interface GoalLike {
  text: string;
  hint: string;
}
/** Work in steps, with a light bulb for each of them. */
export function useGoals(goals: GoalLike[], onDone: (o: Outcome) => void) {
  const [at, setAt] = useState(0);
  const [hint, setHint] = useState(false);
  const [hints, setHints] = useState(0);
  const [shown, setShown] = useState(0);
  const [over, setOver] = useState(false);
  const state = useRef({ hints: 0, shown: 0, over: false });
  const from = useRef(0);
  /** Tells how many goals are reached now, counted from the first one. */
  const reach = useCallback(
    (n: number, helped = false) => {
      if (state.current.over) return;
      if (helped) {
        state.current.shown += Math.max(1, n - from.current);
        setShown(state.current.shown);
      }
      from.current = n;
      if (n >= goals.length) {
        state.current.over = true;
        setAt(goals.length);
        setOver(true);
        sound.good();
        haptic([30, 40, 60]);
        return;
      }
      setAt(n);
      setHint(false);
      sound.stamp();
      haptic(25);
    },
    [goals.length],
  );
  const ask = () => {
    tapSound();
    setHint(true);
    state.current.hints++;
    setHints(state.current.hints);
  };
  const finish = (extra?: string[]) => onDone(scoreGoals(goals.length, state.current.hints, state.current.shown, extra));
  return { at, goal: goals[at], hint, hints, shown, over, reach, ask, finish, total: goals.length };
}
export type Goals = ReturnType<typeof useGoals>;

/** The current step, always in sight. */
export function GoalBar({ g, onShow, children }: { g: Goals; onShow?: () => void; children?: ReactNode }) {
  return (
    <section className="goal-bar" aria-live="polite">
      {g.over ? (
        <div className="goal-done">
          <Icon name="check" size={22} />
          <b>That was all of it.</b>
          <Key look="go" onClick={() => g.finish()}>
            Hand it in
          </Key>
        </div>
      ) : (
        <>
          <div className="goal" key={g.at}>
            <i className="mono" aria-hidden="true">
              {g.at + 1}/{g.total}
            </i>
            <b>{g.goal?.text}</b>
            <button type="button" className="round small" aria-label="Hint" disabled={g.hint} onClick={g.ask}>
              <Icon name="bulb" size={20} />
            </button>
          </div>
          {g.hint && (
            <p className="hint-line">
              <span>{g.goal?.hint}</span>
              {onShow && (
                <button type="button" className="text-link" onClick={onShow}>
                  Show me
                </button>
              )}
            </p>
          )}
          {children}
        </>
      )}
    </section>
  );
}

/** A line of keys above the keyboard for signs that phones hide. */
export function SignKeys({ keys, onKey, disabled }: { keys: string[]; onKey: (k: string) => void; disabled?: boolean }) {
  return (
    <div className="sign-keys mono" role="group" aria-label="Signs">
      {keys.map((k) => (
        <button
          key={k}
          type="button"
          disabled={disabled}
          // Keeps the keyboard open.
          onPointerDown={(e) => e.preventDefault()}
          onClick={() => {
            tapSound();
            onKey(k);
          }}
        >
          {k === ' ' ? 'space' : k}
        </button>
      ))}
    </div>
  );
}

/** Puts text where the cursor is. */
export function insertAt(el: HTMLInputElement | HTMLTextAreaElement | null, value: string, text: string, set: (v: string) => void) {
  const from = el?.selectionStart ?? value.length;
  const to = el?.selectionEnd ?? value.length;
  set(value.slice(0, from) + text + value.slice(to));
  requestAnimationFrame(() => {
    el?.focus();
    const inside = /\(\)$|""$|''$|<\/\w+>$/.test(text) ? (text.startsWith('<') ? text.indexOf('>') + 1 : text.length - 1) : text.length;
    el?.setSelectionRange(from + inside, from + inside);
  });
}

/** Runs once when the program opens. */
export const useOnce = (what: () => void) => {
  const done = useRef(false);
  useEffect(() => {
    if (done.current) return;
    done.current = true;
    what();
  });
};
export const peso = (n: number) => n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
/** What somebody typed as a number: 1,250.50 or ₱1250.5 or (300). */
export function typedNumber(text: string): number {
  const s = text.replace(/[,\s\u20b1$%]|php/gi, '');
  if (!s) return NaN;
  const minus = /^\((.*)\)$/.exec(s);
  return minus ? -Number(minus[1]) : Number(s);
}
