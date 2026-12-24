import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { sound } from '../../audio/sound';
import { finishMission, go, haptic, useApp } from '../../game/store';
import { FAULTS, type Fault, startFault } from '../../lab/faults';
import { type Machine, newMachine, prompt } from '../../lab/machine';
import { MISSIONS, missionById, sameAnswer, startMission } from '../../lab/missions';
import { run, suggest } from '../../lab/run';
import { Coins, Key } from '../bits';
import { Icon } from '../icons';
import { MagsFace } from '../Mags';

interface Line {
  kind: 'in' | 'out';
  text: string;
}
interface Session {
  machine: Machine;
  lines: Line[];
  typed: string[];
}
const HELLO = ['Microsoft Windows [Version 10.0.26300]', '(c) Microsoft Corporation. All rights reserved.', ''];
const fresh = (machine: Machine): Session => ({ machine, lines: HELLO.map((text) => ({ kind: 'out', text })), typed: [] });

/** The free PC keeps its mess until the app is closed. */
let sandbox: (Session & { fault: Fault | null }) | null = null;

/** Commands that take a moment on a real PC take a moment here. */
const SLOW = /^(ping|tracert|sfc|dism|chkdsk|gpupdate|shutdown|test-netconnection|tnc)\b/i;
const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

/** The word under a finger, so that nobody has to copy numbers by hand. */
function wordAt(x: number, y: number): string | null {
  const range = document.caretRangeFromPoint?.(x, y);
  const node = range?.startContainer;
  if (!range || node?.nodeType !== Node.TEXT_NODE) return null;
  const text = node.textContent ?? '';
  // In a listing, everything after the size is one name.
  const listed = /^\d\d\/\d\d\/\d{4}\s+\d\d:\d\d\s+(?:<DIR>|[\d,]+)\s(.+)$/.exec(text);
  if (listed && range.startOffset >= text.length - listed[1]!.length) return /\s/.test(listed[1]!) ? `"${listed[1]}"` : listed[1]!;
  let [a, b] = [range.startOffset, range.startOffset];
  while (a > 0 && /\S/.test(text[a - 1]!)) a--;
  while (b < text.length && /\S/.test(text[b]!)) b++;
  return text.slice(a, b).replace(/^["'([<]+|[,;)\]>"']+$/g, '').replace(/[.:]$/, '') || null;
}

const EXTRA = ['\\', '"', '*', '|', '>', '-', '/', ':'];

export function Console() {
  const { param, progress } = useApp();
  const mission = missionById(param);
  const [session, setSession] = useState<Session>(() => (mission ? fresh(startMission(mission.id)) : (sandbox ?? fresh(newMachine()))));
  const [fault, setFault] = useState<Fault | null>(() => (mission ? null : (sandbox?.fault ?? null)));
  /** Goals already reached. */
  const [at, setAt] = useState(0);
  /** How many hints were opened: for a mission, of this goal; for a fault, all of them. */
  const [hints, setHints] = useState(0);
  const [helped, setHelped] = useState(false);
  const [answer, setAnswer] = useState('');
  const [wrong, setWrong] = useState(0);
  const [done, setDone] = useState<{ coins: number; restart: boolean } | null>(null);
  const [closed, setClosed] = useState(false);
  const [line, setLine] = useState('');
  const [past, setPast] = useState(-1);
  /** Lines that still have to appear. */
  const [shown, setShown] = useState(session.lines.length);
  const speed = useRef(14);
  const screen = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const timer = useRef(0);

  const { machine, lines, typed } = session;
  const goals = mission?.goals ?? [];
  const goal = goals[at];
  const busy = shown < lines.length;
  const options = useMemo(() => suggest(machine, line), [machine, line]);

  useEffect(() => {
    if (!mission) sandbox = { ...session, fault };
  }, [mission, session, fault]);

  /* Output appears line by line. */
  useEffect(() => {
    if (!busy) return;
    timer.current = window.setTimeout(() => setShown((n) => n + 1), speed.current);
    return () => clearTimeout(timer.current);
  }, [busy, shown]);
  useLayoutEffect(() => {
    const el = screen.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [shown, session]);
  // The keyboard makes the screen shorter. The last line has to stay in sight.
  useEffect(() => {
    const el = screen.current;
    if (!el) return;
    const watch = new ResizeObserver(() => (el.scrollTop = el.scrollHeight));
    watch.observe(el);
    return () => watch.disconnect();
  }, []);

  const finish = (id: string, clean: boolean, restart = false) => {
    sound.good();
    haptic([30, 40, 60]);
    setDone({ coins: finishMission(id, clean), restart });
    setClosed(false);
    input.current?.blur();
  };
  /** Closes every goal that is reached, one after another. */
  const settle = (m: Machine, list: string[], said?: string) => {
    if (!mission || done) return;
    let now = at;
    let left = said;
    for (; now < goals.length; now++) {
      const g = goals[now]!;
      if (g.answer) {
        if (left === undefined || !sameAnswer(g, left)) break;
        left = undefined;
      } else if (!g.done?.(m, list)) break;
    }
    if (now === at) return;
    setAt(now);
    setHints(0);
    setAnswer('');
    if (now === goals.length) return finish(mission.id, !helped);
    sound.stamp();
    haptic(25);
  };

  const enter = (text: string) => {
    const now = text.trim();
    if (!now || busy) return;
    sound.enter();
    const r = run(machine, now);
    const next: Session = {
      machine: r.machine,
      typed: [...typed, now],
      lines: r.clear ? [] : [...lines.slice(-400), { kind: 'in' as const, text: `${prompt(machine)}${now}` }, ...r.out.map((x) => ({ kind: 'out' as const, text: x }))],
    };
    const slow = SLOW.test(now) && !calm();
    speed.current = slow ? Math.min(150, 2200 / Math.max(1, r.out.length)) : 14;
    setSession(next);
    setShown(calm() || r.clear ? next.lines.length : next.lines.length - r.out.length);
    setLine('');
    setPast(-1);
    settle(next.machine, next.typed);
    if (fault && !done && fault.fixed(next.machine)) finish(`fault:${fault.id}`, hints === 0, /^shutdown/i.test(now));
  };

  const start = (next: Fault | null) => {
    const s = fresh(next ? startFault(next.id) : newMachine());
    setSession(s);
    setShown(s.lines.length);
    setFault(next);
    setHints(0);
    setHelped(false);
    setDone(null);
    setLine('');
  };
  const breakIt = () => {
    sound.bad();
    haptic([40, 40, 80]);
    // First the ones you have not solved yet.
    const others = FAULTS.filter((f) => f !== fault);
    const unseen = others.filter((f) => !progress.missions[`fault:${f.id}`]);
    const from = unseen.length ? unseen : others;
    start(from[Math.floor(Math.random() * from.length)]!);
  };
  const hint = () => {
    sound.key();
    setHints((n) => n + 1);
    setHelped(true);
  };
  const history = (step: number) => {
    const n = Math.max(-1, Math.min(typed.length - 1, past + step));
    setPast(n);
    setLine(n < 0 ? '' : typed[typed.length - 1 - n]!);
  };
  const insert = (text: string, space: boolean) => {
    sound.key();
    haptic(8);
    setLine((l) => (space && l && !/\s$/.test(l) ? `${l} ${text}` : l + text));
  };

  const next = mission ? (MISSIONS.slice(MISSIONS.indexOf(mission) + 1).find((m) => !progress.missions[m.id]) ?? MISSIONS.find((m) => !progress.missions[m.id])) : undefined;
  const back = () => (sound.key(), go('lab'));

  return (
    <main className={`console${machine.ps ? ' ps' : ''}`}>
      <header className="console-top">
        <button type="button" className="round" aria-label="Back to the lab" onClick={back}>
          <Icon name="back" />
        </button>
        <h1>{mission ? mission.title : fault ? `${fault.who} calls` : 'Practice PC'}</h1>
        {mission ? (
          <ol className="pips goals" aria-label={`${at} of ${goals.length} done`}>
            {goals.map((g, i) => (
              <li key={g.text} className={i < at ? 'seen' : i === at ? 'now' : ''} />
            ))}
          </ol>
        ) : (
          <button type="button" className="pill-key" onClick={() => (sound.whoosh(), start(null))}>
            Reset
          </button>
        )}
      </header>

      <section className="brief" aria-live="polite">
        {mission ? (
          goal ? (
            <>
              {at === 0 && typed.length === 0 && <p className="story">{mission.story}</p>}
              <div className="goal" key={at}>
                <i className="mono" aria-hidden="true">
                  {at + 1}
                </i>
                <b>{goal.text}</b>
                <button type="button" className="round small" aria-label="Hint" disabled={hints > 0} onClick={hint}>
                  <Icon name="bulb" size={20} />
                </button>
              </div>
              {hints > 0 && <p className="hint-line">{goal.hint}</p>}
              {goal.answer && (
                <form
                  key={`a${at}-${wrong}`}
                  className={`answer${wrong ? ' shake' : ''}`}
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (!answer.trim()) return;
                    if (sameAnswer(goal, answer)) return settle(machine, typed, answer), setWrong(0);
                    sound.bad();
                    haptic([40, 50, 40]);
                    setWrong(wrong + 1);
                  }}
                >
                  <input value={answer} onChange={(e) => setAnswer(e.target.value)} aria-label="Your answer" placeholder="Your answer" autoCapitalize="none" autoCorrect="off" autoComplete="off" spellCheck={false} enterKeyHint="done" />
                  <button type="submit" disabled={!answer.trim()}>
                    Check
                  </button>
                </form>
              )}
            </>
          ) : (
            <p>All done. You can stay and play with it as long as you like.</p>
          )
        ) : fault ? (
          <>
            <p className="says">
              {'\u201c'}
              {fault.says}
              {'\u201d'}
            </p>
            {fault.hints.slice(0, hints).map((h) => (
              <p key={h} className="hint-line">
                {h}
              </p>
            ))}
            {!done && hints < fault.hints.length && (
              <button type="button" className="text-link" onClick={hint}>
                {hints ? 'Another hint' : 'Where do I start?'}
              </button>
            )}
          </>
        ) : (
          <div className="free">
            <p>Do what you like. Reset puts everything back.</p>
            <Key look="warn" icon="hammer" onClick={breakIt}>
              Break something for me
            </Key>
          </div>
        )}
      </section>

      <div
        ref={screen}
        className="crt mono"
        role="log"
        aria-label="Output"
        onClick={(e) => {
          if (busy) return setShown(lines.length);
          if (!window.getSelection()?.isCollapsed) return;
          const word = wordAt(e.clientX, e.clientY);
          if (word && !(e.target as HTMLElement).closest('.in')) insert(word, true);
          else input.current?.focus();
        }}
      >
        {lines.slice(0, shown).map((l, i) => (
          <pre key={i} className={l.kind}>
            {l.text || ' '}
          </pre>
        ))}
      </div>

      <form
        className="crt-line mono"
        onSubmit={(e) => {
          e.preventDefault();
          enter(line);
        }}
      >
        <label htmlFor="crt">{machine.ps ? 'PS>' : '>'}</label>
        <input
          id="crt"
          ref={input}
          value={line}
          onChange={(e) => setLine(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
              e.preventDefault();
              history(e.key === 'ArrowUp' ? 1 : -1);
            } else if (e.key === 'Tab' && options[0]) {
              e.preventDefault();
              setLine(options[0].line);
            }
          }}
          autoCapitalize="none"
          autoCorrect="off"
          autoComplete="off"
          spellCheck={false}
          enterKeyHint="send"
          placeholder={typed.length ? '' : 'type, or tap a word'}
        />
        {line && (
          <button type="button" className="wipe" onClick={() => setLine('')}>
            clear
          </button>
        )}
        <button type="submit" className="run" disabled={!line.trim() || busy}>
          Run
        </button>
      </form>
      <div className="crt-chips" aria-label="Suggestions">
        {options.map((o) => (
          <button key={o.line} type="button" className="mono" onPointerDown={(e) => e.preventDefault()} onClick={() => (sound.key(), haptic(8), setLine(o.line))}>
            {o.label}
          </button>
        ))}
      </div>
      <div className="crt-keys" aria-label="Extra keys">
        <button type="button" aria-label="Last command" disabled={!typed.length} onPointerDown={(e) => e.preventDefault()} onClick={() => (sound.key(), history(1))}>
          <Icon name="up" size={18} />
        </button>
        {EXTRA.map((k) => (
          <button key={k} type="button" className="mono" onPointerDown={(e) => e.preventDefault()} onClick={() => insert(k, false)}>
            {k}
          </button>
        ))}
        <button type="button" className="space" aria-label="Space" onPointerDown={(e) => e.preventDefault()} onClick={() => insert(' ', false)}>
          <i />
        </button>
      </div>

      {done && !closed && !busy && (
        <div className="tray yes" role="status">
          <div className="tray-text">
            <MagsFace size={38} />
            <div>
              <b>{mission ? 'Mission done' : `${fault?.who} is happy again`}</b>
              <p>{mission ? mission.after : fault?.after}</p>
              {done.restart && <p>You turned it off and on again, and it worked. It often does. But write down what you saw before, or nobody will ever know why.</p>}
            </div>
          </div>
          <div className="row">
            <Coins n={done.coins} plus />
            <button type="button" className="text-link" onClick={() => (sound.key(), setClosed(true))}>
              Stay and look around
            </button>
          </div>
          {mission ? (
            <Key look="go" wide onClick={() => (sound.punch(), next ? go('console', next.id) : go('lab'))}>
              {next ? `Next: ${next.title}` : 'Back to the lab'}
            </Key>
          ) : (
            <Key look="go" wide onClick={breakIt}>
              Break something else
            </Key>
          )}
        </div>
      )}
    </main>
  );
}
