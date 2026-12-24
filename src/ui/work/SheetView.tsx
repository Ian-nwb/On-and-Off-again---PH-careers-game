import { useMemo, useRef, useState } from 'react';
import { sound } from '../../audio/sound';
import { type Sheet, act, at as address, calculate, dedupe, fillTo, letter, newSheet, replaceIn, setCell, shown, sortBy, where } from '../../work/sheet';
import { Key } from '../bits';
import { Icon } from '../icons';
import { GoalBar, type ProgramProps, SignKeys, insertAt, tapSound, useGoals, wrongSound } from './kit';

const KEYS = ['=', '(', ')', ':', ',', '"', '+', '-', '*', '/', '<', '>', '$', '&', '%'];
const NAMES = ['SUM()', 'AVERAGE()', 'COUNT()', 'IF()', 'COUNTIF()', 'SUMIF()', 'ROUND()', 'VLOOKUP()', 'XLOOKUP()', 'MAX()', 'MIN()', 'TRIM()', 'PROPER()', 'IFERROR()'];

export function SheetView({ job, onDone }: ProgramProps<'sheet'>) {
  const [sheet, setSheet] = useState<Sheet>(() => newSheet(job.cols, job.rows));
  const [past, setPast] = useState<Sheet[]>([]);
  const [cell, setCell_] = useState('A2');
  const [text, setText] = useState(() => sheet.cells.A2 ?? '');
  const [editing, setEditing] = useState(false);
  const [filling, setFilling] = useState(false);
  const [menu, setMenu] = useState<'none' | 'tools' | 'replace'>('none');
  const [swap, setSwap] = useState<[string, string]>(['', '']);
  const input = useRef<HTMLInputElement>(null);
  const g = useGoals(job.goals, onDone);
  const values = useMemo(() => calculate(sheet), [sheet]);
  const money = (c: number) => (job.money ?? '').toUpperCase().includes(letter(c));

  const settle = (s: Sheet, helped = false) => {
    let n = g.at;
    while (n < job.goals.length && job.goals[n]!.done(s)) n++;
    if (n !== g.at) g.reach(n, helped);
  };
  const change = (s: Sheet) => {
    setPast([...past.slice(-20), sheet]);
    setSheet(s);
    settle(s);
  };
  const look = (a: string, s = sheet) => {
    setCell_(a);
    setText(s.cells[a] ?? '');
    setEditing(false);
  };
  const enter = (down = true) => {
    if ((sheet.cells[cell] ?? '') !== text.trim()) {
      sound.enter();
      const next = setCell(sheet, cell, text.trim());
      change(next);
      if (down) {
        const [c, r] = where(cell);
        look(address(c, Math.min(next.rows - 1, r + 1)), next);
      } else setEditing(false);
    } else if (down) {
      const [c, r] = where(cell);
      look(address(c, Math.min(sheet.rows - 1, r + 1)));
    }
  };
  const tap = (a: string) => {
    tapSound();
    if (filling) {
      setFilling(false);
      const next = fillTo(sheet, cell, a);
      sound.stamp();
      change(next);
      return look(cell, next);
    }
    // While a formula is being typed, a tap puts the address into it.
    if (editing && text.startsWith('=') && a !== cell && /[=(,:+\-*/<>&]$/.test(text.slice(0, input.current?.selectionStart ?? text.length).trimEnd())) return insertAt(input.current, text, a, setText);
    if (editing && text !== (sheet.cells[cell] ?? '')) {
      const next = setCell(sheet, cell, text.trim());
      change(next);
      return look(a, next);
    }
    look(a);
  };
  const column = letter(where(cell)[0]);
  const title = sheet.cells[`${column}1`] ?? column;
  const tool = (s: Sheet) => {
    sound.whoosh();
    setMenu('none');
    change(s);
    look(cell, s);
  };
  const has = (t: NonNullable<typeof job.tools>[number]) => !job.tools || job.tools.includes(t);
  const showMe = () => {
    const goal = g.goal && job.goals[g.at]!;
    if (!goal) return;
    let s = sheet;
    for (const a of goal.solve) s = act(s, a);
    if (!goal.done(s)) {
      // Something else is in the way: begin with a clean sheet and do it all.
      s = newSheet(job.cols, job.rows);
      for (const x of job.goals.slice(0, g.at + 1)) for (const a of x.solve) s = act(s, a);
    }
    setPast([...past, sheet]);
    setSheet(s);
    look(cell, s);
    settle(s, true);
  };

  return (
    <div className="program sheet-box">
      <GoalBar g={g} onShow={showMe} />
      <div className="grid-wrap" tabIndex={0} aria-label={job.name}>
        <table className="grid mono">
          <thead>
            <tr>
              <th aria-label="Corner" />
              {Array.from({ length: sheet.cols }, (_, c) => (
                <th key={c} className={letter(c) === column ? 'on' : ''}>
                  {letter(c)}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {Array.from({ length: sheet.rows }, (_, r) => (
              <tr key={r} className={r === 0 ? 'names' : ''}>
                <th className={where(cell)[1] === r ? 'on' : ''}>{r + 1}</th>
                {Array.from({ length: sheet.cols }, (_, c) => {
                  const a = address(c, r);
                  const v = values[a];
                  const number = typeof v === 'number';
                  return (
                    <td key={a} className={`${a === cell ? 'on' : ''}${number ? ' n' : ''}${sheet.cells[a]?.startsWith('=') ? ' f' : ''}${filling ? ' target' : ''}`}>
                      <button type="button" tabIndex={-1} aria-label={`${a}: ${shown(v)}`} onPointerDown={(e) => editing && e.preventDefault()} onClick={() => tap(a)}>
                        {shown(v, money(c) && number && r > 0)}
                      </button>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <section className="formula">
        {filling ? (
          <p className="hint-line">
            <span>Tap the last cell. {cell} is copied until there.</span>
            <button type="button" className="text-link" onClick={() => (tapSound(), setFilling(false))}>
              Never mind
            </button>
          </p>
        ) : (
          <form
            className="prompt-line"
            onSubmit={(e) => {
              e.preventDefault();
              enter();
            }}
          >
            <label htmlFor="cell-text" className="mono">
              {cell}
            </label>
            <input id="cell-text" ref={input} className="mono" value={text} onFocus={() => setEditing(true)} onChange={(e) => (setEditing(true), setText(e.target.value))} autoCapitalize="none" autoCorrect="off" autoComplete="off" spellCheck={false} enterKeyHint="enter" placeholder="empty" />
            <button type="submit" aria-label="Enter">
              <Icon name="check" size={22} />
            </button>
          </form>
        )}
        {editing && !filling && (
          <>
            <SignKeys keys={KEYS} onKey={(k) => insertAt(input.current, text, k, setText)} />
            <SignKeys keys={NAMES} onKey={(k) => insertAt(input.current, text || '=', k, (v) => setText(v.startsWith('=') ? v : `=${v}`))} />
          </>
        )}
        {!editing && menu === 'none' && (
          <div className="sheet-tools">
            {has('fill') && (
              <Key disabled={!sheet.cells[cell]} onClick={() => (tapSound(), setFilling(true))}>
                Copy down
              </Key>
            )}
            {(has('sort') || has('dupes') || has('replace')) && <Key onClick={() => (tapSound(), setMenu('tools'))}>Tools</Key>}
            <Key disabled={!past.length} onClick={() => (tapSound(), setSheet(past.at(-1)!), look(cell, past.at(-1)!), setPast(past.slice(0, -1)))}>
              Undo
            </Key>
          </div>
        )}
        {!editing && menu === 'tools' && (
          <div className="sheet-tools open">
            <p className="quiet">
              Column {column}: {title}
            </p>
            {has('sort') && <Key onClick={() => tool(sortBy(sheet, column, 'az'))}>Sort, small to big</Key>}
            {has('sort') && <Key onClick={() => tool(sortBy(sheet, column, 'za'))}>Sort, big to small</Key>}
            {has('dupes') && <Key onClick={() => tool(dedupe(sheet, column))}>Remove doubles in {column}</Key>}
            {has('dupes') && <Key onClick={() => tool(dedupe(sheet, '*'))}>Remove rows that are the same</Key>}
            {has('replace') && <Key onClick={() => (tapSound(), setMenu('replace'))}>Find and replace</Key>}
            <Key look="soft" onClick={() => (tapSound(), setMenu('none'))}>
              Close
            </Key>
          </div>
        )}
        {!editing && menu === 'replace' && (
          <form
            className="replace"
            onSubmit={(e) => {
              e.preventDefault();
              if (!swap[0]) return wrongSound();
              tool(replaceIn(sheet, column, swap[0], swap[1]));
              setSwap(['', '']);
            }}
          >
            <p className="quiet">
              In column {column}: {title}
            </p>
            <input value={swap[0]} onChange={(e) => setSwap([e.target.value, swap[1]])} placeholder="Find" aria-label="Find" autoCapitalize="none" autoCorrect="off" autoComplete="off" spellCheck={false} />
            <input value={swap[1]} onChange={(e) => setSwap([swap[0], e.target.value])} placeholder="Replace with (may stay empty)" aria-label="Replace with" autoCapitalize="none" autoCorrect="off" autoComplete="off" spellCheck={false} />
            <div className="row even">
              <Key onClick={() => (tapSound(), setMenu('none'))}>Close</Key>
              <Key look="go" type="submit">
                Replace all
              </Key>
            </div>
          </form>
        )}
      </section>
    </div>
  );
}

