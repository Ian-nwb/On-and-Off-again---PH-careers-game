import { useMemo, useRef, useState } from 'react';
import { sound } from '../../audio/sound';
import { DBS, database } from '../../work/db';
import { scoreChart, scoreTries } from '../../work/score';
import { type Answer, type Cell, ask, sameAnswer } from '../../work/sql';
import type { ChartKind, LogRow } from '../../work/types';
import { Key } from '../bits';
import { Icon } from '../icons';
import { Plot } from './Plot';
import { GoalBar, type ProgramProps, SignKeys, insertAt, mixed, rightSound, tapSound, useGoals, wrongSound } from './kit';

/* ------------------------------------------------------------------ SQL */

const WORDS = ['SELECT ', 'FROM ', 'WHERE ', 'GROUP BY ', 'ORDER BY ', 'JOIN ', 'ON ', 'COUNT(*)', 'SUM()', 'AVG()', 'LIMIT ', 'AS ', 'DESC', 'AND ', 'HAVING ', 'LEFT JOIN ', 'DISTINCT ', 'LIKE ', 'IS NULL', 'SUBSTR()', 'ROUND()'];
const cellText = (v: Cell) => (v === null ? 'NULL' : typeof v === 'number' ? (Number.isInteger(v) ? String(v) : String(Number(v.toFixed(4)))) : v);

export function Sql({ job, onDone }: ProgramProps<'sql'>) {
  const info = DBS[job.db];
  const db = database(job.db);
  const [text, setText] = useState('SELECT * FROM ');
  const [answer, setAnswer] = useState<Answer | null>(null);
  const [near, setNear] = useState<string | null>(null);
  const [table, setTable] = useState<string | null>(null);
  const area = useRef<HTMLTextAreaElement>(null);
  const g = useGoals(job.goals, onDone);
  const goal = job.goals[g.at];
  const run = (sql: string, helped = false) => {
    if (!sql.trim()) return;
    sound.enter();
    const a = ask(db, sql);
    setAnswer(a);
    setNear(null);
    area.current?.blur();
    if (!goal || a.error) return a.error ? wrongSound() : undefined;
    const want = ask(db, goal.answer);
    if (sameAnswer(a, want, goal.ordered)) {
      setNear(null);
      return g.reach(g.at + 1, helped);
    }
    // Say what is different, but not how to fix it.
    if (a.cols.length !== want.cols.length) setNear(`That has ${a.cols.length} ${a.cols.length === 1 ? 'column' : 'columns'}. The question needs ${want.cols.length}.`);
    else if (a.rows.length !== want.rows.length) setNear(`${a.rows.length} rows. The right answer has ${want.rows.length}.`);
    else if (goal.ordered && sameAnswer(a, want)) setNear('The right rows, but in another order.');
    else setNear('The right size, but other numbers.');
  };
  const t = info.tables.find((x) => x.name === table);
  return (
    <div className="program sql-box">
      <GoalBar g={g} onShow={() => goal && (setText(goal.answer), run(goal.answer, true))} />
      <div className="tables" role="group" aria-label={`Tables of ${info.name}`}>
        {info.tables.map((x) => (
          <button key={x.name} type="button" aria-pressed={table === x.name} className="mono" onClick={() => (tapSound(), setTable(table === x.name ? null : x.name))}>
            <Icon name="db" size={16} /> {x.name}
          </button>
        ))}
      </div>
      {t && (
        <section className="table-info">
          <p>{t.about}</p>
          <ul>
            {t.cols.map(([name, about]) => (
              <li key={name}>
                <button type="button" className="mono" onClick={() => (tapSound(), insertAt(area.current, text, name, setText))}>
                  {name}
                </button>
                <small>{about}</small>
              </li>
            ))}
          </ul>
        </section>
      )}
      <form
        className="sql-form"
        onSubmit={(e) => {
          e.preventDefault();
          run(text);
        }}
      >
        <textarea ref={area} className="mono" value={text} rows={Math.min(9, Math.max(4, text.split('\n').length + 1))} onChange={(e) => setText(e.target.value)} aria-label="Your query" autoCapitalize="none" autoCorrect="off" autoComplete="off" spellCheck={false} />
        <SignKeys keys={WORDS} onKey={(k) => insertAt(area.current, text, k, setText)} />
        <SignKeys keys={[', ', '*', '=', "''", '(', ')', '.', '<', '>', '%', '\u21b5']} onKey={(k) => insertAt(area.current, text, k === '\u21b5' ? '\n' : k, setText)} />
        <div className="row even">
          <Key onClick={() => (tapSound(), setText(''), area.current?.focus())}>Clear</Key>
          <Key look="go" type="submit" icon="play">
            Run
          </Key>
        </div>
      </form>
      {near && <p className="landed no">{near}</p>}
      {answer && (answer.error ? <p className="landed no mono">{answer.error}</p> : <Rows a={answer} />)}
    </div>
  );
}
function Rows({ a }: { a: Answer }) {
  const some = a.rows.slice(0, 40);
  return (
    <section className="answer-rows">
      <div className="s-table">
        <table className="mono">
          <thead>
            <tr>
              {a.cols.map((c, i) => (
                <th key={i}>{c}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {some.map((r, i) => (
              <tr key={i}>
                {r.map((c, j) => (
                  <td key={j} className={c === null ? 'null' : typeof c === 'number' ? 'n' : ''}>
                    {cellText(c)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="quiet">
        {a.rows.length} {a.rows.length === 1 ? 'row' : 'rows'}
        {a.rows.length > some.length ? `, the first ${some.length} are shown` : ''}
      </p>
    </section>
  );
}

/* --------------------------------------------------------------- charts */

const KINDS: { id: ChartKind; name: string }[] = [
  { id: 'line', name: 'Line' },
  { id: 'bar', name: 'Bars' },
  { id: 'stack', name: 'Stacked' },
  { id: 'pie', name: 'Pie' },
  { id: 'scatter', name: 'Dots' },
];
export function ChartJobView({ job, onDone, calm }: ProgramProps<'chart'>) {
  const [kind, setKind] = useState<ChartKind | null>(null);
  const [fixed, setFixed] = useState(false);
  const [tries, setTries] = useState(0);
  const [said, setSaid] = useState<string | null>(null);
  const order = useMemo(() => mixed(job.says.map((_, i) => i)), [job]);
  const take = () => {
    if (!kind) return;
    if (job.right.includes(kind)) {
      rightSound();
      setSaid(null);
      return setFixed(true);
    }
    wrongSound();
    if (calm && !tries) {
      setTries(1);
      return setSaid(job.not?.[kind] ?? 'Look at the question again. Which chart answers it in two seconds?');
    }
    setTries(tries + 1);
    setFixed(true);
  };
  return (
    <div className="program">
      <h3 className="ask-now">{job.ask}</h3>
      {!fixed && (
        <div className="kinds" role="radiogroup" aria-label="Kind of chart">
          {KINDS.filter((k) => k.id !== 'scatter' || job.series.length === 2).filter((k) => k.id !== 'stack' || job.series.length > 1).map((k) => (
            <button key={k.id} type="button" role="radio" aria-checked={kind === k.id} onClick={() => (tapSound(), setKind(k.id), setSaid(null))}>
              {k.name}
            </button>
          ))}
        </div>
      )}
      {kind ? <Plot kind={kind} data={job} /> : <p className="quiet">Try them. The numbers stay the same, but the answer does not jump at you from every chart.</p>}
      {said && <p className="landed no">{said}</p>}
      {!fixed ? (
        <Key look="go" wide disabled={!kind} onClick={take}>
          Take this chart
        </Key>
      ) : (
        <>
          <h3 className="ask-now">What do you write above it?</h3>
          <div className="options">
            {order.map((i) => (
              <button key={i} type="button" className="option" onClick={() => onDone(scoreChart(job, kind!, i, tries))}>
                {job.says[i]![0]}
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

/* ----------------------------------------------------------------- logs */

/** "user=maria result=fail time>08:00 -host=web01", or simply a word. */
export function filterLogs(rows: LogRow[], query: string): LogRow[] | null {
  const tests: ((r: LogRow) => boolean)[] = [];
  for (const raw of query.match(/(?:[^\s"]|"[^"]*")+/g) ?? []) {
    const not = raw.startsWith('-') || raw.startsWith('!');
    const word = not ? raw.slice(1) : raw;
    const m = /^([\w.]+)(>=|<=|!=|=|>|<|:)(.*)$/.exec(word);
    if (/^(and|&&)$/i.test(word)) continue;
    let test: (r: LogRow) => boolean;
    if (m) {
      const [, field, op, rest] = m;
      const want = rest!.replace(/"/g, '').toLowerCase();
      const name = Object.keys(rows[0] ?? {}).find((k) => k.toLowerCase() === field!.toLowerCase());
      if (!name) return null;
      const like = new RegExp(`^${want.replace(/[.+^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*')}$`);
      test = (r) => {
        const have = (r[name] ?? '').toLowerCase();
        if (op === '=' || op === ':') return like.test(have);
        if (op === '!=') return !like.test(have);
        const [a, b] = [Number(have), Number(want)];
        const k = Number.isFinite(a) && Number.isFinite(b) && have !== '' ? a - b : have < want ? -1 : have > want ? 1 : 0;
        return op === '>' ? k > 0 : op === '<' ? k < 0 : op === '>=' ? k >= 0 : k <= 0;
      };
    } else test = (r) => Object.values(r).some((v) => v.toLowerCase().includes(word.replace(/"/g, '').toLowerCase()));
    tests.push(not ? (r) => !test(r) : test);
  }
  return rows.filter((r) => tests.every((t) => t(r)));
}
const plain = (s: string) => s.trim().toLowerCase().replace(/[.,]$/, '');

export function Logs({ job, onDone }: ProgramProps<'logs'>) {
  const [query, setQuery] = useState('');
  const [by, setBy] = useState<string | null>(null);
  const [at, setAt] = useState(0);
  const [text, setText] = useState('');
  const [log, setLog] = useState(job.goals.map(() => ({ tries: 0, shown: false })));
  const [said, setSaid] = useState<string | null>(null);
  const input = useRef<HTMLInputElement>(null);
  const rows = useMemo(() => filterLogs(job.rows, query), [job, query]);
  const goal = job.goals[at];
  const groups = useMemo(() => {
    if (!by || !rows) return null;
    const m = new Map<string, number>();
    for (const r of rows) m.set(r[by] ?? '', (m.get(r[by] ?? '') ?? 0) + 1);
    return [...m].sort((a, b) => b[1] - a[1]);
  }, [by, rows]);
  const add = (field: string, value: string) => {
    tapSound();
    const piece = `${field}=${/\s/.test(value) ? `"${value}"` : value}`;
    setQuery((q) => (q.includes(piece) ? q : `${q} ${piece}`.trim()));
  };
  const check = () => {
    if (!goal || !text.trim()) return;
    if (goal.is.some((a) => plain(a) === plain(text))) {
      rightSound();
      setSaid(goal.why);
      setText('');
      setAt(at + 1);
    } else {
      wrongSound();
      setLog(log.map((x, i) => (i === at ? { ...x, tries: x.tries + 1 } : x)));
      setSaid(goal.hint);
    }
  };
  return (
    <div className="program logs-box">
      {goal ? (
        <section className="number-ask">
          <small>
            Question {at + 1} of {job.goals.length}
          </small>
          <h3>{goal.text}</h3>
          <form
            className="answer"
            onSubmit={(e) => {
              e.preventDefault();
              check();
            }}
          >
            <input value={text} onChange={(e) => setText(e.target.value)} placeholder="Your answer" aria-label="Your answer" autoCapitalize="none" autoCorrect="off" autoComplete="off" spellCheck={false} enterKeyHint="done" />
            <button type="submit" disabled={!text.trim()}>
              Check
            </button>
          </form>
          {log[at]!.tries > 1 && (
            <button type="button" className="text-link" onClick={() => (tapSound(), setLog(log.map((x, i) => (i === at ? { ...x, shown: true } : x))), setSaid(`${goal.is[0]}. ${goal.why}`), setText(''), setAt(at + 1))}>
              Show me
            </button>
          )}
        </section>
      ) : (
        <Key look="go" wide onClick={() => onDone(scoreTries(job.goals.map((x, i) => ({ ask: x.text, why: x.why, ...log[i]! }))))}>
          Hand it in
        </Key>
      )}
      {said && <p className={`landed${log[at]?.tries ? ' no' : ' ok'}`}>{said}</p>}
      <div className="search log-search">
        <Icon name="search" size={20} />
        <input ref={input} className="mono" value={query} onChange={(e) => setQuery(e.target.value)} placeholder={`${job.fields[0]}=${String(job.rows[0]?.[job.fields[0]!] ?? '').split(' ')[0]}`} aria-label="Search the logs" autoCapitalize="none" autoCorrect="off" autoComplete="off" spellCheck={false} />
        {query && (
          <button type="button" aria-label="Clear" onClick={() => (tapSound(), setQuery(''))}>
            <Icon name="close" size={18} />
          </button>
        )}
      </div>
      <SignKeys keys={[...job.fields.map((f) => `${f}=`), '-', '*', '>', ' ']} onKey={(k) => insertAt(input.current, query, /=$/.test(k) && query && !/\s$/.test(query) ? ` ${k}` : k, setQuery)} />
      <div className="group-by">
        <span>Count by</span>
        {job.fields.filter((f) => f !== 'time').map((f) => (
          <button key={f} type="button" aria-pressed={by === f} className="mono" onClick={() => (tapSound(), setBy(by === f ? null : f))}>
            {f}
          </button>
        ))}
      </div>
      <p className="quiet">{rows ? `${rows.length} of ${job.rows.length} lines` : 'There is no field with that name.'}</p>
      {groups ? (
        <ul className="groups-list mono">
          {groups.slice(0, 20).map(([v, n]) => (
            <li key={v}>
              <button type="button" onClick={() => add(by!, v)}>
                <span>{v || '(empty)'}</span>
                <i>
                  <i style={{ transform: `scaleX(${n / groups[0]![1]})` }} />
                </i>
                <b>{n}</b>
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <ol className="log-rows mono">
          {rows?.slice(0, 60).map((r, i) => (
            <li key={i}>
              <time>{r.time}</time>
              {job.fields.filter((f) => f !== 'time' && r[f]).map((f) => (
                <button key={f} type="button" onClick={() => add(f, r[f]!)}>
                  <small>{f}</small>
                  {r[f]}
                </button>
              ))}
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}
