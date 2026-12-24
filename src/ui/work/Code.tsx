import { useEffect, useMemo, useRef, useState } from 'react';
import { sound } from '../../audio/sound';
import { type Files, type Report, pageOf } from '../../work/page';
import { scoreTries } from '../../work/score';
import type { CodeJob } from '../../work/types';
import { Key } from '../bits';
import { Icon } from '../icons';
import { GoalBar, type ProgramProps, SignKeys, insertAt, mixed, rightSound, tapSound, useGoals, wrongSound } from './kit';

/* --------------------------------------------------------- light colours */

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
/** Just enough colour to see where a text ends and a tag begins. */
export function paint(code: string, file: string): string {
  const css = /\.css$/.test(file);
  const rule = css
    ? /(\/\*[^]*?(?:\*\/|$))|("[^"\n]*"?|'[^'\n]*'?)|(#[0-9a-fA-F]{3,8}\b|\b\d+(?:\.\d+)?(?:px|rem|em|%|vh|vw|fr|s|ms|deg)?\b)|([a-z-]+)(?=\s*:)|([.#]?[a-zA-Z][\w-]*)(?=[^{};]*\{)/g
    : /(<!--[^]*?(?:-->|$)|\/\*[^]*?(?:\*\/|$)|(?<![:"'])\/\/[^\n]*)|("[^"\n]*"?|'[^'\n]*'?|`[^`]*`?)|(\b\d+(?:\.\d+)?\b)|(<\/?[A-Za-z][\w.]*|\/?>)|\b(const|let|var|function|return|if|else|for|of|in|while|new|class|extends|import|export|from|default|async|await|try|catch|throw|true|false|null|undefined|typeof|public|private|static|void|int|string|var|using|namespace|interface|package|final|record)\b/g;
  let out = '';
  let last = 0;
  for (const m of code.matchAll(rule)) {
    out += esc(code.slice(last, m.index));
    const kind = m[1] ? 'c' : m[2] ? 's' : m[3] ? 'n' : m[4] ? 't' : 'k';
    out += `<i class="${kind}">${esc(m[0])}</i>`;
    last = m.index + m[0].length;
  }
  return out + esc(code.slice(last)) + '\n';
}

const KEYS: Record<string, string[]> = {
  html: ['<', '>', '/', '=', '"', '-', '!', '.', '#', '&', '  '],
  css: ['{', '}', ':', ';', '#', '.', '-', '(', ')', '%', ',', '  '],
  js: ['(', ')', '{', '}', '[', ']', '=', '>', "'", '"', ';', '.', ',', '!', '&', '|', '+', '-', '*', '<', '/', '`', '$', '?', ':', '  '],
};
const kindOf = (name: string) => (/\.html$/.test(name) ? 'html' : /\.css$/.test(name) ? 'css' : 'js');

function Editor({ name, text, lock, onChange }: { name: string; text: string; lock?: boolean; onChange: (t: string) => void }) {
  const area = useRef<HTMLTextAreaElement>(null);
  const back = useRef<HTMLPreElement>(null);
  const [focus, setFocus] = useState(false);
  const lines = text.split('\n').length;
  const html = useMemo(() => paint(text, name), [text, name]);
  const scroll = () => {
    if (back.current && area.current) back.current.style.transform = `translate(${-area.current.scrollLeft}px, 0)`;
  };
  return (
    <div className="code-box">
      <div className="code-area mono" style={{ '--lines': lines } as React.CSSProperties}>
        <ol className="code-lines" aria-hidden="true">
          {Array.from({ length: lines }, (_, i) => (
            <li key={i}>{i + 1}</li>
          ))}
        </ol>
        <div className="code-text">
          <pre ref={back} aria-hidden="true" dangerouslySetInnerHTML={{ __html: html }} />
          <textarea
            ref={area}
            value={text}
            readOnly={lock}
            rows={lines}
            wrap="off"
            aria-label={name}
            autoCapitalize="none"
            autoCorrect="off"
            autoComplete="off"
            spellCheck={false}
            onScroll={scroll}
            onFocus={() => setFocus(true)}
            onBlur={() => setFocus(false)}
            onKeyDown={(e) => {
              if (e.key === 'Tab') {
                e.preventDefault();
                insertAt(area.current, text, '  ', onChange);
              }
              if (e.key === 'Enter') {
                // The next line starts where this one started.
                const at = e.currentTarget.selectionStart;
                const indent = /(^|\n)([ ]*)[^\n]*$/.exec(text.slice(0, at))?.[2] ?? '';
                const more = /[{([>]\s*$/.test(text.slice(0, at)) && !/<\/\w+>\s*$|\/>\s*$|=>\s*$/.test(text.slice(0, at)) ? '  ' : '';
                if (indent || more) {
                  e.preventDefault();
                  insertAt(area.current, text, `\n${indent}${more}`, onChange);
                }
              }
            }}
            onChange={(e) => onChange(e.target.value)}
          />
        </div>
      </div>
      {focus && !lock && <SignKeys keys={KEYS[kindOf(name)]!} onKey={(k) => insertAt(area.current, text, k, onChange)} />}
    </div>
  );
}

/* -------------------------------------------------------------- the page */

let count = 0;
/** Runs every check in a fresh frame, so that one cannot spoil the next. */
async function check(job: CodeJob, files: Files, from: number, tools: Parameters<typeof pageOf>[4], alive: () => boolean): Promise<{ upTo: number; why: string }> {
  for (let i = 0; i < job.goals.length; i++) {
    const r = await oneCheck(job, files, job.goals[i]!.test, tools);
    if (!alive()) return { upTo: from, why: '' };
    if (!r.ok) return { upTo: i, why: r.why };
  }
  return { upTo: job.goals.length, why: '' };
}
export function oneCheck(job: CodeJob, files: Files, test: string, tools: Parameters<typeof pageOf>[4]): Promise<{ ok: boolean; why: string }> {
  return new Promise((resolve) => {
    const key = `t${++count}`;
    const frame = document.createElement('iframe');
    frame.setAttribute('sandbox', 'allow-scripts allow-forms');
    frame.className = 'check-frame';
    frame.setAttribute('aria-hidden', 'true');
    frame.tabIndex = -1;
    const end = (ok: boolean, why: string) => {
      clearTimeout(timer);
      removeEventListener('message', hear);
      frame.remove();
      resolve({ ok, why });
    };
    const hear = (e: MessageEvent) => {
      const m = e.data as Report & { from?: string; key?: string };
      if (m?.from === 'page' && m.key === key && m.kind === 'result') end(!!m.ok, m.text ?? '');
    };
    const timer = setTimeout(() => end(false, 'It never finished. Is there a loop without an end?'), 6000);
    addEventListener('message', hear);
    frame.srcdoc = pageOf(job, files, key, test, tools);
    document.body.append(frame);
  });
}

export function Code({ job, onDone }: ProgramProps<'code'>) {
  const [files, setFiles] = useState<Files>(() => Object.fromEntries(job.files.map((f) => [f.name, f.text])));
  const open = job.files.find((f) => !f.lock)?.name ?? job.files[0]!.name;
  const [file, setFile] = useState(open);
  const [view, setView] = useState<'code' | 'page'>('code');
  const [tools, setTools] = useState<Parameters<typeof pageOf>[4]>();
  const [shown, setShown] = useState<{ html: string; key: string } | null>(null);
  const [out, setOut] = useState<{ kind: 'log' | 'error'; text: string }[]>([]);
  const [path, setPath] = useState('/');
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState<string | null>(null);
  const g = useGoals(job.goals, onDone);
  const round = useRef(0);
  const frame = useRef<HTMLIFrameElement>(null);
  const needs = (job.flavor ?? 'page') !== 'page';

  useEffect(() => {
    if (needs) void import('../../work/react').then((m) => setTools(m.tools));
  }, [needs]);

  useEffect(() => {
    if (needs && !tools) return;
    const mine = ++round.current;
    const t = setTimeout(
      async () => {
        const key = `v${mine}`;
        setOut([]);
        setPath('/');
        setShown({ html: pageOf(job, files, key, null, tools), key });
        setBusy(true);
        const r = await check(job, files, g.at, tools, () => mine === round.current);
        if (mine !== round.current) return;
        setBusy(false);
        setNote(r.why || null);
        if (r.upTo > g.at) g.reach(r.upTo);
      },
      mine === 1 ? 50 : 700,
    );
    return () => clearTimeout(t);
  }, [files, tools]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const hear = (e: MessageEvent) => {
      const m = e.data as Report & { from?: string; key?: string };
      if (m?.from !== 'page' || m.key !== shown?.key) return;
      if (m.kind === 'log' || m.kind === 'error') setOut((o) => [...o.slice(-30), { kind: m.kind as 'log' | 'error', text: m.text ?? '' }]);
      if (m.kind === 'path') setPath(m.text ?? '/');
    };
    addEventListener('message', hear);
    return () => removeEventListener('message', hear);
  }, [shown]);

  const show = () => {
    tapSound();
    setFiles({ ...files, ...job.solution });
    setView('code');
    setFile(Object.keys(job.solution)[0]!);
    g.reach(job.goals.length, true);
  };
  const names = Object.keys(files);
  const lock = job.files.find((f) => f.name === file)?.lock;
  const errors = out.filter((o) => o.kind === 'error').length;
  return (
    <div className="program code-program">
      <GoalBar g={g} onShow={show}>
        {busy && <span className="busy-line">Checking</span>}
      </GoalBar>
      <div className="code-tabs" role="tablist">
        {names.map((n) => (
          <button key={n} type="button" role="tab" aria-selected={view === 'code' && file === n} className="mono" onClick={() => (tapSound(), setFile(n), setView('code'))}>
            {names.length > 3 ? n.replace(/^app\//, '') : n}
          </button>
        ))}
        <button type="button" role="tab" aria-selected={view === 'page'} className={`page-tab${errors ? ' bad' : ''}`} onClick={() => (tapSound(), setView('page'))}>
          <Icon name="eye" size={18} /> Page
        </button>
      </div>
      <div hidden={view !== 'code'}>
        <Editor key={file} name={file} text={files[file]!} lock={lock} onChange={(t) => setFiles({ ...files, [file]: t })} />
        {lock && <p className="quiet">This file is only there to read.</p>}
      </div>
      <div hidden={view !== 'page'}>
        {job.flavor === 'next' && (
          <div className="address mono">
            <Icon name="portal" size={16} /> localhost:3000{path}
          </div>
        )}
        {needs && !tools ? <p className="quiet">Starting React</p> : <iframe ref={frame} className="page-view" title="Your page" sandbox="allow-scripts allow-forms" srcDoc={shown?.html ?? ''} />}
      </div>
      {(out.length > 0 || note) && !g.over && (
        <section className="console-out mono" aria-label="Console">
          {out.map((o, i) => (
            <pre key={i} className={o.kind}>
              {o.text}
            </pre>
          ))}
          {!out.length && note && <pre className="error">{note}</pre>}
        </section>
      )}
    </div>
  );
}

/* --------------------------------------------------------- code with gaps */

export function Blank({ job, onDone }: ProgramProps<'blank'>) {
  const [at, setAt] = useState(0);
  const [given, setGiven] = useState<(string | null)[]>(job.gaps.map(() => null));
  const [tries, setTries] = useState<number[]>(job.gaps.map(() => 0));
  const [text, setText] = useState('');
  const [ran, setRan] = useState(-1);
  const [hint, setHint] = useState<string | null>(null);
  const orders = useMemo(() => job.gaps.map((g) => mixed(g.options?.map((_, i) => i) ?? [])), [job]);
  const right = (i: number) => {
    const g = job.gaps[i]!;
    const v = given[i];
    return v !== null && (g.options ? v === g.options[0]![0] : g.accept!.some((a) => a.replace(/\s+/g, '') === v!.replace(/\s+/g, '')));
  };
  const full = given.every((x) => x !== null);
  const all = full && given.every((_, i) => right(i));
  const put = (v: string) => {
    tapSound();
    const next = [...given];
    next[at] = v;
    setGiven(next);
    setText('');
    setHint(null);
    setRan(-1);
    const empty = next.findIndex((x) => x === null);
    if (empty >= 0) setAt(empty);
  };
  const run = () => {
    const bad = given.map((_, i) => i).filter((i) => !right(i));
    setTries(tries.map((t, i) => t + (bad.includes(i) ? 1 : 0)));
    if (bad.length) {
      wrongSound();
      setAt(bad[0]!);
      const g = job.gaps[bad[0]!]!;
      setHint(g.options?.find((o) => o[0] === given[bad[0]!])?.[2] ?? g.hint);
    } else rightSound();
    setRan((r) => r + 1);
  };
  const gap = job.gaps[at]!;
  const pieces = job.code.split(/(\{\{\d+\}\})/);
  // Not every text with gaps is a program.
  const letter = job.lang === 'Letter';
  return (
    <div className="program">
      <section className="gap-code mono" aria-label={job.file}>
        <header>
          <b>{job.file}</b>
          <small>{job.lang}</small>
        </header>
        <pre>
          {pieces.map((p, i) => {
            const m = /^\{\{(\d+)\}\}$/.exec(p);
            if (!m) return letter ? <span key={i}>{p}</span> : <span key={i} dangerouslySetInnerHTML={{ __html: paint(p, 'x.js').replace(/\n$/, '') }} />;
            const k = Number(m[1]) - 1;
            return (
              <button key={i} type="button" className={`gap${at === k ? ' on' : ''}${ran >= 0 && given[k] !== null ? (right(k) ? ' ok' : ' no') : ''}`} onClick={() => (tapSound(), setAt(k), setHint(null))}>
                {given[k] ?? `  ${m[1]}  `}
              </button>
            );
          })}
        </pre>
      </section>
      {hint && (
        <p className="hint-line">
          <Icon name="bulb" size={18} /> <span>{hint}</span>
        </p>
      )}
      {!all || ran < 0 ? (
        <section>
          <h3 className="ask-now">
            Gap {at + 1}: {gap.hint}
          </h3>
          {gap.options ? (
            <div className="options mono">
              {orders[at]!.map((i) => (
                <button key={i} type="button" className={`option${given[at] === gap.options![i]![0] ? ' on' : ''}`} onClick={() => put(gap.options![i]![0])}>
                  {gap.options![i]![0]}
                </button>
              ))}
            </div>
          ) : (
            <form
              className="answer"
              onSubmit={(e) => {
                e.preventDefault();
                if (text.trim()) put(text.trim());
              }}
            >
              <input className="mono" value={text} onChange={(e) => setText(e.target.value)} placeholder="Type it" aria-label={`Gap ${at + 1}`} autoCapitalize="none" autoCorrect="off" autoComplete="off" spellCheck={false} enterKeyHint="done" />
              <button type="submit" disabled={!text.trim()}>
                Put it in
              </button>
            </form>
          )}
        </section>
      ) : null}
      {ran >= 0 && (
        <section className="requests mono" aria-live="polite">
          {job.runs.map((r) => {
            const ok = r.gaps.every((x) => right(x - 1));
            return (
              <div key={r.ask} className={ok ? 'ok' : 'no'}>
                <b>{r.ask}</b>
                <pre>{ok ? r.out : r.bad}</pre>
              </div>
            );
          })}
        </section>
      )}
      {all && ran >= 0 ? (
        <Key look="go" wide onClick={() => (sound.stamp(), onDone(scoreTries(job.gaps.map((g, i) => ({ ask: g.hint, tries: tries[i]!, why: g.why ?? g.options?.[0]?.[2] })))))}>
          Hand it in
        </Key>
      ) : (
        <Key look={full ? 'go' : 'plain'} wide disabled={!full} icon="play" onClick={run}>
          {letter ? 'Show the preview' : 'Run it'}
        </Key>
      )}
    </div>
  );
}
