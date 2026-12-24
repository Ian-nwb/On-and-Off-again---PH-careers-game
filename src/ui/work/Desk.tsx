import { type KeyboardEvent, useEffect, useMemo, useRef, useState } from 'react';
import { sound } from '../../audio/sound';
import { type Slot, type Typed, conflicts, entryHint, entryOk, freeSlots, hhmm, huntKey, scoreEncode, scoreHunt, scoreMatch, scoreTries } from '../../work/score';
import type { CountJob, JournalJob } from '../../work/types';
import { Key } from '../bits';
import { Icon } from '../icons';
import { Showcase } from '../school/Showcase';
import { keep, PaperView, peso, type ProgramProps, rightSound, tapSound, typedNumber, wrongSound } from './kit';

/* ------------------------------------------------------------- encoding */

/** Paper on one side, form on the other, and a clock that nobody mentions. */
export function Encode({ job, onDone }: ProgramProps<'encode'>) {
  const [at, setAt] = useState(0);
  const [typed, setTyped] = useState<Typed[]>(() => job.records.map(() => ({ values: {}, flags: [] })));
  const [checked, setChecked] = useState(false);
  const started = useRef(0);
  const strokes = useRef(0);
  const form = useRef<HTMLFormElement>(null);
  const r = job.records[at]!;
  const mine = typed[at]!;
  const missing = job.form.filter((f) => !mine.flags.includes(f.id) && !(mine.values[f.id] ?? '').trim());
  const change = (patch: Partial<Typed>) => setTyped(typed.map((t, i) => (i === at ? { ...t, ...patch } : t)));
  const write = (id: string, value: string) => {
    started.current ||= performance.now();
    strokes.current++;
    change({ values: { ...mine.values, [id]: value } });
  };
  const flag = (id: string) => {
    tapSound();
    change({ flags: mine.flags.includes(id) ? mine.flags.filter((f) => f !== id) : [...mine.flags, id], values: { ...mine.values, [id]: '' } });
  };
  const next = () => {
    if (missing.length) {
      wrongSound();
      setChecked(true);
      form.current?.querySelector<HTMLElement>(`[name="${missing[0]!.id}"]`)?.focus();
      return;
    }
    sound.stamp();
    setChecked(false);
    if (at < job.records.length - 1) {
      setAt(at + 1);
      form.current?.parentElement?.scrollTo({ top: 0 });
      return;
    }
    const o = scoreEncode(job, typed);
    const seconds = Math.max(1, (performance.now() - started.current) / 1000);
    const perMinute = Math.round((strokes.current / seconds) * 60);
    onDone({ ...o, good: [...o.good, `${perMinute} keystrokes a minute`] });
  };
  const enter = (e: KeyboardEvent<HTMLInputElement>, i: number) => {
    if (e.key !== 'Enter') return;
    e.preventDefault();
    const fields = [...form.current!.querySelectorAll<HTMLElement>('input,select')];
    if (fields[i + 1]) fields[i + 1]!.focus();
    else (e.target as HTMLElement).blur();
  };
  return (
    <div className="program">
      {job.rules && (
        <ul className="points small-rules">
          {job.rules.map((x) => (
            <li key={x}>{x}</li>
          ))}
        </ul>
      )}
      {r.voice ? <Voice key={at} lines={r.voice} /> : r.paper && <PaperView key={at} paper={r.paper} />}
      <form ref={form} className="entry-form" onSubmit={(e) => (e.preventDefault(), next())} autoComplete="off">
        {job.form.map((f, i) => {
          const off = mine.flags.includes(f.id);
          return (
            <div key={`${at}${f.id}`} className={`field${off ? ' off' : ''}${checked && missing.includes(f) ? ' missing' : ''}`}>
              <label htmlFor={`f-${f.id}`}>{f.label}</label>
              {f.type === 'pick' ? (
                <select id={`f-${f.id}`} name={f.id} disabled={off} value={mine.values[f.id] ?? ''} onChange={(e) => write(f.id, e.target.value)}>
                  <option value="">Choose</option>
                  {f.options!.map((o) => (
                    <option key={o}>{o}</option>
                  ))}
                </select>
              ) : (
                <input id={`f-${f.id}`} name={f.id} disabled={off} value={mine.values[f.id] ?? ''} inputMode={f.type === 'number' ? 'decimal' : 'text'} enterKeyHint="next" autoCapitalize="words" autoCorrect="off" spellCheck={false} onKeyDown={(e) => enter(e, i)} onChange={(e) => write(f.id, e.target.value)} />
              )}
              <button type="button" className="flag-key" aria-pressed={off} aria-label={`${f.label}: cannot read it`} onClick={() => flag(f.id)}>
                <Icon name="flag" size={18} />
              </button>
            </div>
          );
        })}
        <p className="quiet">The flag means: I cannot read that, or it is missing. Somebody has to ask.</p>
        <Key look={missing.length ? 'plain' : 'go'} wide type="submit">
          {at < job.records.length - 1 ? `Save, next one (${at + 1} of ${job.records.length})` : 'Save'}
        </Key>
      </form>
    </div>
  );
}

/** Somebody dictates. The words are gone after a moment, like on the phone. */
function Voice({ lines }: { lines: string[] }) {
  const [at, setAt] = useState(-1);
  const [again, setAgain] = useState(0);
  useEffect(() => {
    if (at < 0 || at >= lines.length) return;
    sound.blip(180 + ((at * 37) % 60));
    const t = setTimeout(() => setAt(at + 1), 1500 + lines[at]!.length * 62);
    return () => clearTimeout(t);
  }, [at, lines]);
  const talking = at >= 0 && at < lines.length;
  return (
    <section className={`voice${talking ? ' on' : ''}`} aria-live="polite">
      <Icon name="phone" size={24} />
      <p>{talking ? lines[at] : at < 0 ? 'Somebody is on the line and wants to give you the details.' : again ? 'That was it. Once more?' : 'That was it. You can ask them to repeat it.'}</p>
      <Key onClick={() => (tapSound(), setAt(0), at >= 0 && setAgain(again + 1))} disabled={talking}>
        {at < 0 ? 'Listen' : 'Again'}
      </Key>
    </section>
  );
}

/* ------------------------------------------------------------- calendar */

export function Calendar({ job, onDone }: ProgramProps<'calendar'>) {
  const [k, setK] = useState(0);
  const [day, setDay] = useState(0);
  const [placed, setPlaced] = useState<{ slot: Slot; len: number; title: string }[]>([]);
  const [tries, setTries] = useState<number[]>([]);
  const [said, setSaid] = useState<string[] | null>(null);
  const ask = job.asks[k];
  const count = (i: number) => tries[i] ?? 0;
  const tap = (at: number) => {
    if (!ask) return;
    const why = conflicts(job, ask, { day, at }, placed);
    if (why.length) {
      wrongSound();
      setSaid(why);
      const next = [...tries];
      next[k] = count(k) + 1;
      setTries(next);
      return;
    }
    rightSound();
    setSaid(null);
    setPlaced([...placed, { slot: { day, at }, len: ask.len, title: ask.title }]);
    setK(k + 1);
  };
  const done = () => onDone(scoreTries(job.asks.map((a, i) => ({ ask: a.title, tries: count(i) }))));
  const rows: number[] = [];
  for (let t = job.from; t < job.to; t += 30) rows.push(t);
  const items = [...job.busy.map((b) => ({ ...b, mine: false })), ...placed.map((p) => ({ day: p.slot.day, at: p.slot.at, len: p.len, title: p.title, mine: true }))].filter((b) => b.day === day);
  return (
    <div className="program">
      {ask ? (
        <section className="meeting-ask">
          <small>
            Request {k + 1} of {job.asks.length}
          </small>
          <h3>
            {ask.title}, {ask.len} minutes
          </h3>
          <p>{ask.note}</p>
          <ul className="zones">
            {ask.zones.map((z) => (
              <li key={z.who}>
                <b>{z.who}</b> {z.city}, works {hhmm(z.from)} to {hhmm(z.to)}
              </li>
            ))}
          </ul>
        </section>
      ) : (
        <Key look="go" wide onClick={done}>
          Send the invitations
        </Key>
      )}
      {said && (
        <div className="landed no" role="status">
          {said.map((x) => (
            <p key={x}>{x}</p>
          ))}
        </div>
      )}
      <div className="day-tabs" role="tablist">
        {job.days.map((d, i) => (
          <button key={d} type="button" role="tab" aria-selected={day === i} onClick={() => (tapSound(), setDay(i), setSaid(null))}>
            {d}
          </button>
        ))}
      </div>
      <ol className="slots">
        {rows.map((t) => {
          const at = items.find((b) => b.at <= t && t < b.at + b.len);
          const begins = at && (at.at === t || (at.at > t - 30 && at.at < t + 30 && at.at >= t));
          return (
            <li key={t} className={at ? (at.mine ? 'mine' : 'busy') : ''}>
              <button type="button" disabled={!ask} onClick={() => tap(t)}>
                <span className="mono">{hhmm(t)}</span>
                <b>{at ? (begins || at.at === t ? at.title : '') : ''}</b>
                {!at && ask && ask.zones.length > 0 && <small>{ask.zones.filter((z) => z.shift).map((z) => `${z.city} ${hhmm(t + z.shift)}`).join(', ')}</small>}
              </button>
            </li>
          );
        })}
      </ol>
      {ask && count(k) >= 3 && (
        <button
          type="button"
          className="text-link"
          onClick={() => {
            const s = freeSlots(job, k, placed)[0];
            if (!s) return;
            tapSound();
            setDay(s.day);
            setSaid([`${job.days[s.day]} at ${hhmm(s.at)} would work.`]);
          }}
        >
          I give up. When?
        </button>
      )}
    </div>
  );
}

/* ------------------------------------------------------------- counting */

function Pad({ onUse }: { onUse: (n: string) => void }) {
  const [open, setOpen] = useState(false);
  const [text, setText] = useState('');
  let result = '';
  try {
    if (/^[\d+\-*/().,\s%\u00d7\u00f7]+$/.test(text) && /\d/.test(text)) {
      const n = calc(text);
      result = Number.isFinite(n) ? String(Number(n.toFixed(4))) : '';
    }
  } catch {
    result = '';
  }
  const press = (k: string) => {
    tapSound();
    if (k === 'C') return setText('');
    if (k === '<') return setText(text.slice(0, -1));
    if (k === '=') return result && setText(result);
    setText(text + k);
  };
  if (!open)
    return (
      <Key look="soft" icon="calc" onClick={() => (tapSound(), setOpen(true))}>
        Calculator
      </Key>
    );
  return (
    <section className="calc" aria-label="Calculator">
      <output className="mono">
        <span>{text || '0'}</span>
        <b>{result && result !== text ? `= ${result}` : ''}</b>
      </output>
      <div className="calc-keys mono">
        {['7', '8', '9', '\u00f7', 'C', '4', '5', '6', '\u00d7', '<', '1', '2', '3', '-', '(', '0', '.', '%', '+', ')'].map((k) => (
          <button key={k} type="button" onClick={() => press(k)}>
            {k === '<' ? <Icon name="back" size={18} /> : k}
          </button>
        ))}
      </div>
      <div className="row even">
        <Key onClick={() => (tapSound(), setOpen(false))}>Close</Key>
        <Key look="go" disabled={!result} onClick={() => onUse(result)}>
          Use {result}
        </Key>
      </div>
    </section>
  );
}
/** Plus, minus, times, divided by, brackets and percent. Nothing else gets in. */
export function calc(text: string): number {
  const s = text.replace(/[,\s]/g, '').replace(/\u00d7/g, '*').replace(/\u00f7/g, '/');
  let i = 0;
  const sum = (): number => {
    let v = product();
    while (s[i] === '+' || s[i] === '-') {
      const op = s[i++];
      const w = product();
      v = op === '+' ? v + w : v - w;
    }
    return v;
  };
  const product = (): number => {
    let v = one();
    while (s[i] === '*' || s[i] === '/') {
      const op = s[i++];
      const w = one();
      v = op === '*' ? v * w : v / w;
    }
    return v;
  };
  const one = (): number => {
    if (s[i] === '-') return i++, -one();
    let v: number;
    if (s[i] === '(') {
      i++;
      v = sum();
      if (s[i++] !== ')') throw new Error('bracket');
    } else {
      const m = /^\d*\.?\d+|^\d+\.?/.exec(s.slice(i));
      if (!m) throw new Error('number');
      i += m[0].length;
      v = Number(m[0]);
    }
    while (s[i] === '%') {
      i++;
      v /= 100;
    }
    return v;
  };
  const v = sum();
  if (i < s.length) throw new Error('rest');
  return v;
}

function useNumbers(asks: { q: string; is: number; off?: number; hint: string; why: string }[]) {
  const [at, setAt] = useState(0);
  const [text, setText] = useState('');
  const [log, setLog] = useState<{ tries: number; shown: boolean }[]>(asks.map(() => ({ tries: 0, shown: false })));
  const [said, setSaid] = useState<string | null>(null);
  const ask = asks[at];
  const note = (patch: Partial<{ tries: number; shown: boolean }>) => setLog(log.map((x, i) => (i === at ? { ...x, ...patch } : x)));
  const on = (why: string) => {
    setSaid(why);
    setText('');
    setAt(at + 1);
  };
  const check = () => {
    if (!ask) return;
    const n = typedNumber(text);
    if (Number.isNaN(n)) return;
    if (Math.abs(n - ask.is) <= (ask.off ?? 0.011)) {
      rightSound();
      return on(ask.why);
    }
    wrongSound();
    note({ tries: log[at]!.tries + 1 });
    setSaid(ask.hint);
  };
  const show = () => {
    tapSound();
    note({ shown: true });
    on(`${ask!.is.toLocaleString('en-US')}. ${ask!.why}`);
  };
  return { at, ask, text, setText, log, said, check, show, result: () => asks.map((a, i) => ({ ask: a.q, why: a.why, ...log[i]! })) };
}

export function Count({ job, onDone }: ProgramProps<'count'>) {
  const n = useNumbers(job.asks);
  return (
    <div className="program">
      {job.paper && <PaperView paper={job.paper} />}
      {job.show && <Showcase show={job.show} />}
      {n.said && <p className={`landed${n.log[n.at]?.tries ? ' no' : ' ok'}`}>{n.said}</p>}
      <Numbers n={n} count={job.asks.length} asks={job.asks} />
      {!n.ask && (
        <Key look="go" wide onClick={() => onDone(scoreTries(n.result()))}>
          Hand it in
        </Key>
      )}
    </div>
  );
}
function Numbers({ n, count, asks }: { n: ReturnType<typeof useNumbers>; count: number; asks: CountJob['asks'] }) {
  if (!n.ask) return null;
  const unit = asks[n.at]?.unit;
  return (
    <section className="number-ask">
      {count > 1 && (
        <small>
          {n.at + 1} of {count}
        </small>
      )}
      <h3>{n.ask.q}</h3>
      <form
        className="answer"
        onSubmit={(e) => {
          e.preventDefault();
          n.check();
        }}
      >
        <input value={n.text} onChange={(e) => n.setText(e.target.value)} inputMode="decimal" aria-label="Your answer" placeholder={unit ? `Answer in ${unit}` : 'Your answer'} autoComplete="off" enterKeyHint="done" />
        <button type="submit" disabled={!n.text.trim()}>
          Check
        </button>
      </form>
      <div className="row">
        <Pad onUse={(x) => (tapSound(), n.setText(x))} />
        {n.log[n.at]!.tries > 1 && (
          <button type="button" className="text-link" onClick={n.show}>
            Show me
          </button>
        )}
      </div>
    </section>
  );
}

/* ------------------------------------------------------------ comparing */

export function Hunt({ job, onDone, calm }: ProgramProps<'hunt'>) {
  const [taps, setTaps] = useState<string[]>([]);
  const wrong = useMemo(() => new Map(job.wrong.map((w) => [huntKey(w.at), w.why])), [job]);
  const [said, setSaid] = useState<string | null>(null);
  const tap = (k: string) => {
    const on = taps.includes(k);
    setTaps(on ? taps.filter((t) => t !== k) : [...taps, k]);
    if (on || !calm) return tapSound();
    const why = wrong.get(k);
    if (why) rightSound();
    else wrongSound();
    setSaid(why ?? 'That one is fine. Tap it again to take the mark away.');
  };
  const cell = (k: string, text: string) => (
    <button type="button" aria-pressed={taps.includes(k)} className={calm && taps.includes(k) ? (wrong.has(k) ? 'hit' : 'off') : taps.includes(k) ? 'hit' : ''} onClick={() => tap(k)}>
      {text || '\u00a0'}
    </button>
  );
  const whole = job.wrong.every((w) => typeof w.at === 'number');
  return (
    <div className="program">
      {job.source && <PaperView paper={job.source} />}
      <h3 className="ask-now">{job.ask}</h3>
      {job.table && (
        <div className="s-table hunt">
          <table>
            <thead>
              <tr>
                {job.table.head.map((h) => (
                  <th key={h}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {job.table.rows.map((r, i) => (
                <tr key={i} className={whole && taps.includes(String(i)) ? 'hit' : ''}>
                  {r.map((c, j) => (
                    <td key={j} className={keep(c, j, r.length)}>
                      {cell(whole ? String(i) : `${i},${j}`, c)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {job.lines && (
        <ol className={`hunt-lines${job.lines.some((l) => /[;{}]\s*$|^\s*<\w/.test(l)) ? ' mono' : ''}`}>
          {job.lines.map((l, i) => (
            <li key={i}>{cell(String(i), l)}</li>
          ))}
        </ol>
      )}
      {said && <p className="landed">{said}</p>}
      <Key look={taps.length ? 'go' : 'plain'} wide disabled={!taps.length} onClick={() => onDone(scoreHunt(job, taps))}>
        {taps.length ? `Done, ${taps.length} marked` : 'Tap what is wrong'}
      </Key>
    </div>
  );
}

/** Two lists that should say the same. */
export function Match({ job, onDone }: ProgramProps<'match'>) {
  const [hand, setHand] = useState<string | null>(null);
  const [made, setMade] = useState<string[]>([]);
  const [slips, setSlips] = useState(0);
  const [rest, setRest] = useState<Record<string, string>>({});
  const [checked, setChecked] = useState(false);
  const end = useNumbers(job.end ? [job.end] : []);
  const [left, right] = [job.left, job.right];
  const paired = made.length === job.pairs.length * 2;
  const loose = Object.keys(job.rest);
  const partner = (id: string) => job.pairs.find((p) => p.includes(id))?.find((x) => x !== id);
  const tap = (id: string, side: 'l' | 'r') => {
    if (made.includes(id)) return;
    if (!hand) return tapSound(), setHand(`${side}${id}`);
    if (hand[0] === side) return tapSound(), setHand(hand === `${side}${id}` ? null : `${side}${id}`);
    const other = hand.slice(1);
    setHand(null);
    if (partner(id) === other) {
      rightSound();
      setMade([...made, id, other]);
    } else {
      wrongSound();
      setSlips(slips + 1);
    }
  };
  const wrongRest = loose.filter((id) => rest[id] !== job.rest[id]);
  const list = (side: 'l' | 'r', x: typeof left) => (
    <section>
      <h3>{x.title}</h3>
      <ul>
        {x.rows.map(([id, text, amount]) => (
          <li key={id}>
            <button type="button" className={`${made.includes(id) ? 'ok' : hand === `${side}${id}` ? 'on' : ''}${paired && !made.includes(id) ? ' loose' : ''}`} disabled={made.includes(id) || paired} onClick={() => tap(id, side)}>
              <span>{text}</span>
              {amount && <b className="mono">{amount}</b>}
              {made.includes(id) && <Icon name="check" size={16} />}
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
  const all = [...left.rows, ...right.rows];
  const restDone = !loose.length || (checked && true);
  return (
    <div className="program">
      <p className="quiet">{paired ? 'All pairs found.' : hand ? 'Now its partner on the other list.' : `Tap a line, then the same one on the other list. ${job.pairs.length - made.length / 2} pairs to go.`}</p>
      <div className="two-lists">
        {list('l', left)}
        {list('r', right)}
      </div>
      {!paired && slips > 3 && (
        <button type="button" className="text-link" onClick={() => (tapSound(), setMade(job.pairs.flat()), setHand(null))}>
          Pair the rest for me
        </button>
      )}
      {paired && loose.length > 0 && (
        <section className="leftovers">
          <h3>And these?</h3>
          {loose.map((id) => (
            <div key={id} className="field-row">
              <span>
                {all.find((r) => r[0] === id)![1]} <b className="mono">{all.find((r) => r[0] === id)![2]}</b>
              </span>
              <select value={rest[id] ?? ''} disabled={checked} className={checked ? (rest[id] === job.rest[id] ? 'ok' : 'no') : ''} onChange={(e) => (tapSound(), setRest({ ...rest, [id]: e.target.value }))}>
                <option value="">What is it?</option>
                {job.reasons.map((x) => (
                  <option key={x}>{x}</option>
                ))}
              </select>
              {checked && rest[id] !== job.rest[id] && <small>{job.rest[id]}</small>}
            </div>
          ))}
          {!checked && (
            <Key look="go" wide disabled={loose.some((id) => !rest[id])} onClick={() => (sound.stamp(), setChecked(true))}>
              Check
            </Key>
          )}
        </section>
      )}
      {paired && restDone && (
        <>
          {end.said && <p className={`landed${end.log[end.at]?.tries ? ' no' : ' ok'}`}>{end.said}</p>}
          {job.end && <Numbers n={end} count={1} asks={[job.end]} />}
          {!end.ask && (
            <Key look="go" wide onClick={() => onDone(scoreMatch(job, slips, wrongRest, end.log[0]?.tries ?? 0, end.log[0]?.shown ?? false))}>
              Hand it in
            </Key>
          )}
        </>
      )}
    </div>
  );
}

/* -------------------------------------------------------------- journal */

type Line = [account: string, amount: string];

/** Debit on the left, credit on the right, and both have to weigh the same. */
export function Journal({ job, onDone }: ProgramProps<'journal'>) {
  const [at, setAt] = useState(0);
  const [log, setLog] = useState(job.papers.map(() => ({ tries: 0, shown: false })));
  const p = job.papers[at];
  const solved = (shown: boolean) => {
    setLog(log.map((x, i) => (i === at ? { ...x, shown } : x)));
    setAt(at + 1);
  };
  if (!p)
    return (
      <div className="program">
        <p className="story-text">{job.papers.length === 1 ? 'Booked.' : `All ${job.papers.length} booked.`} Debit and credit are the same, as they should be.</p>
        <Key look="go" wide onClick={() => onDone(scoreTries(job.papers.map((x, i) => ({ ask: x.paper.sub ?? x.paper.head, why: x.why, ...log[i]! }))))}>
          Close the journal
        </Key>
      </div>
    );
  return <Entry key={at} job={job} at={at} tries={log[at]!.tries} onMiss={() => setLog(log.map((x, i) => (i === at ? { ...x, tries: x.tries + 1 } : x)))} onDone={solved} />;
}
function Entry({ job, at, tries, onMiss, onDone }: { job: JournalJob; at: number; tries: number; onMiss: () => void; onDone: (shown: boolean) => void }) {
  const p = job.papers[at]!;
  const accounts = useMemo(() => [...job.accounts].sort(), [job]);
  const [dr, setDr] = useState<Line[]>([['', '']]);
  const [cr, setCr] = useState<Line[]>([['', '']]);
  const [said, setSaid] = useState<string | null>(null);
  const [ok, setOk] = useState<'right' | 'shown' | null>(null);
  const clean = (list: Line[]) => list.filter(([a, n]) => a || n).map(([a, n]) => [a, typedNumber(n) || 0] as [string, number]);
  const total = (list: Line[]) => clean(list).reduce((s, [, n]) => s + n, 0);
  const [d, c] = [total(dr), total(cr)];
  const check = () => {
    if (entryOk(p, clean(dr), clean(cr))) {
      sound.stamp();
      rightSound();
      setSaid(p.why);
      return setOk('right');
    }
    wrongSound();
    onMiss();
    setSaid(entryHint(p, clean(dr), clean(cr)));
  };
  const show = () => {
    tapSound();
    const line = ([a, n]: [string, number]): Line => [a, peso(n)];
    setDr(p.dr.map(line));
    setCr(p.cr.map(line));
    setSaid(p.why);
    setOk('shown');
  };
  const side = (name: string, list: Line[], set: (l: Line[]) => void) => (
    <section className={name === 'Debit' ? 'dr' : 'cr'}>
      <h3>{name}</h3>
      {list.map(([a, n], i) => (
        <div key={i} className="entry-line">
          <select value={a} disabled={!!ok} aria-label={`${name} account`} onChange={(e) => (tapSound(), set(list.map((x, k) => (k === i ? [e.target.value, x[1]] : x))))}>
            <option value="">Account</option>
            {accounts.map((x) => (
              <option key={x}>{x}</option>
            ))}
          </select>
          <input value={n} disabled={!!ok} inputMode="decimal" placeholder="0.00" aria-label={`${name} amount`} autoComplete="off" onChange={(e) => set(list.map((x, k) => (k === i ? [x[0], e.target.value] : x)))} />
        </div>
      ))}
      {!ok && list.length < 4 && (
        <button type="button" className="text-link" onClick={() => (tapSound(), set([...list, ['', '']]))}>
          One more line
        </button>
      )}
    </section>
  );
  return (
    <div className="program">
      {job.papers.length > 1 && (
        <p className="quiet">
          Paper {at + 1} of {job.papers.length}
        </p>
      )}
      <PaperView paper={p.paper} />
      <div className="entry">
        {side('Debit', dr, setDr)}
        {side('Credit', cr, setCr)}
        <p className={`balance${Math.abs(d - c) < 0.005 && d > 0 ? ' ok' : ''}`}>
          <span className="mono">{peso(d)}</span>
          <b>{Math.abs(d - c) < 0.005 ? (d > 0 ? 'balanced' : '') : `${peso(Math.abs(d - c))} apart`}</b>
          <span className="mono">{peso(c)}</span>
        </p>
      </div>
      {said && <p className={`landed${ok ? ' ok' : ' no'}`}>{said}</p>}
      {ok ? (
        <Key look="go" wide onClick={() => (tapSound(), onDone(ok === 'shown'))}>
          {at < job.papers.length - 1 ? 'Next paper' : 'Done'}
        </Key>
      ) : (
        <>
          <Key look="go" wide disabled={!clean(dr).length || !clean(cr).length} onClick={check}>
            Book it
          </Key>
          {tries > 1 && (
            <button type="button" className="text-link" onClick={show}>
              Show me
            </button>
          )}
        </>
      )}
    </div>
  );
}
