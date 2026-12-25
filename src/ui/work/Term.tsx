import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { sound } from '../../audio/sound';
import { type Repo, git, history, save, status } from '../../work/git';
import { type Net, buildNet, cli, linkUp, prompt, shortName } from '../../work/net';
import type { NetJob } from '../../work/types';
import { sameAnswer } from '../../lab/missions';
import { Key } from '../bits';
import { Icon } from '../icons';
import { Thing } from '../school/Thing';
import { GoalBar, type ProgramProps, SignKeys, insertAt, tapSound, useGoals, wrongSound } from './kit';
import { isWideTable } from './wide';

export interface Line {
  kind: 'in' | 'out';
  text: string;
}

/** One answer is one block. Wide tables keep their shape and can be pushed sideways. */
const blocks = (lines: Line[]) => {
  const out: (Line & { wide?: boolean })[] = [];
  for (const l of lines) {
    const last = out.at(-1);
    if (l.kind === 'out' && last?.kind === 'out') last.text += `\n${l.text}`;
    else out.push({ ...l });
  }
  for (const b of out) b.wide = b.kind === 'out' && isWideTable(b.text);
  return out;
};

/** Black, honest, and it does exactly what you type. */
export function Screen({ lines, ask, onEnter, keys, ideas, label }: { lines: Line[]; ask: string; onEnter: (text: string) => void; keys: string[]; ideas: string[]; label: string }) {
  const [text, setText] = useState('');
  const [past, setPast] = useState<string[]>([]);
  const [back, setBack] = useState(-1);
  const box = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  useLayoutEffect(() => {
    if (box.current) box.current.scrollTop = box.current.scrollHeight;
  }, [lines]);
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const watch = new ResizeObserver(() => (el.scrollTop = el.scrollHeight));
    watch.observe(el);
    return () => watch.disconnect();
  }, []);
  const enter = (value: string) => {
    if (!value.trim()) return;
    sound.enter();
    setPast([...past, value.trim()]);
    setBack(-1);
    setText('');
    onEnter(value.trim());
  };
  const step = (d: number) => {
    const n = Math.max(-1, Math.min(past.length - 1, back + d));
    setBack(n);
    setText(n < 0 ? '' : past[past.length - 1 - n]!);
  };
  return (
    <section className="term-box">
      <div ref={box} className="crt mono" role="log" aria-label={label} onClick={() => window.getSelection()?.isCollapsed && input.current?.focus()}>
        {blocks(lines).map((l, i) => (
          <pre key={i} className={l.wide ? 'out wide' : l.kind} tabIndex={l.wide ? 0 : undefined}>
            {l.wide ? <span>{l.text}</span> : l.text || ' '}
          </pre>
        ))}
      </div>
      <form
        className="crt-line mono"
        onSubmit={(e) => {
          e.preventDefault();
          enter(text);
        }}
      >
        <label htmlFor="cli">{ask}</label>
        <input
          id="cli"
          ref={input}
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'ArrowUp') e.preventDefault(), step(1);
            if (e.key === 'ArrowDown') e.preventDefault(), step(-1);
          }}
          autoCapitalize="none"
          autoCorrect="off"
          autoComplete="off"
          spellCheck={false}
          enterKeyHint="go"
          aria-label="Command"
        />
        <button type="submit" className="run" aria-label="Run" disabled={!text.trim()}>
          <Icon name="play" size={20} />
        </button>
      </form>
      <div className="crt-chips">
        <button type="button" aria-label="The command before" onPointerDown={(e) => e.preventDefault()} onClick={() => step(1)}>
          <Icon name="up" size={18} />
        </button>
        {ideas.map((x) => (
          <button key={x} type="button" className="mono" onPointerDown={(e) => e.preventDefault()} onClick={() => (tapSound(), setText(x), input.current?.focus())}>
            {x}
          </button>
        ))}
      </div>
      <SignKeys keys={keys} onKey={(k) => insertAt(input.current, text, k, setText)} />
    </section>
  );
}

/* ------------------------------------------------------------------ git */

export function GitView({ job, onDone }: ProgramProps<'git'>) {
  const [repo, setRepo] = useState<Repo>(() => job.repo());
  const [lines, setLines] = useState<Line[]>([{ kind: 'out', text: 'Type help to see what is there.' }]);
  const typed = useRef<string[]>([]);
  const [file, setFile] = useState<string | null>(null);
  const g = useGoals(job.goals, onDone);
  const settle = (r: Repo, helped = false) => {
    let n = g.at;
    while (n < job.goals.length && job.goals[n]!.done(r, typed.current)) n++;
    if (n !== g.at) g.reach(n, helped);
  };
  const run = (r: Repo, line: string): [Repo, Line[], boolean] => {
    typed.current = [...typed.current, line];
    const x = git(r, line);
    return [x.repo, [{ kind: 'in', text: `$ ${line}` }, ...x.out.map((text) => ({ kind: 'out' as const, text }))], !!x.clear];
  };
  const enter = (line: string) => {
    const [r, out, clear] = run(repo, line);
    setRepo(r);
    setLines(clear ? [] : [...lines.slice(-300), ...out]);
    settle(r);
  };
  const show = () => {
    // Plays the solution from the start up to the point where this goal is reached.
    let r = job.repo();
    typed.current = [];
    const all: Line[] = [];
    for (const line of job.solution) {
      if (line.startsWith('edit ')) {
        const [, name, body] = /^edit (\S+)\n([^]*)$/.exec(line)!;
        r = save(r, name!, body!);
        all.push({ kind: 'out', text: `(${name} changed)` });
      } else {
        const [next, out] = run(r, line);
        r = next;
        all.push(...out);
      }
      if (job.goals.slice(0, g.at + 1).every((x) => x.done(r, typed.current))) break;
    }
    setRepo(r);
    setLines([{ kind: 'out', text: '# From the start, so that you see all of it' }, ...all]);
    settle(r, true);
  };
  const s = repo.ready ? status(repo) : null;
  const ideas = useMemo(() => {
    if (!repo.ready) return ['git init', 'ls'];
    const list = ['git status'];
    if (s!.fresh.length || s!.changed.length) list.push('git add .', 'git diff');
    if (s!.staged.length) list.push('git commit -m ""');
    list.push('git log --oneline', 'git branch');
    if (repo.origin) list.push('git pull', 'git push');
    return list;
  }, [repo, s]);
  const graph = history(repo, repo.heads[repo.branch]).slice(0, 5);
  return (
    <div className="program term-program">
      <GoalBar g={g} onShow={show} />
      <div className="repo">
        <div className="repo-files">
          {Object.keys(repo.work).sort().map((f) => (
            <button key={f} type="button" className={`mono${s?.staged.some((x) => x[0] === f) ? ' staged' : s?.changed.some((x) => x[0] === f) ? ' changed' : s?.fresh.includes(f) ? ' fresh' : ''}`} onClick={() => (tapSound(), setFile(f))}>
              {f}
            </button>
          ))}
        </div>
        {graph.length > 0 && (
          <ol className="commits" aria-label={`Commits on ${repo.branch}`}>
            {graph.map((c, i) => (
              <li key={c.id} className={i === 0 ? 'head' : ''}>
                <i aria-hidden="true" />
                <span>{c.msg}</span>
                {i === 0 && <b className="mono">{repo.branch}</b>}
              </li>
            ))}
          </ol>
        )}
      </div>
      {file !== null ? (
        <Editor
          name={file}
          text={repo.work[file] ?? ''}
          onClose={(text) => {
            if (text !== null) {
              const r = save(repo, file, text);
              setRepo(r);
              settle(r);
            }
            setFile(null);
          }}
        />
      ) : (
        <Screen lines={lines} ask="$ " onEnter={enter} keys={['-', '"', '.', '/', '_', ' ', '>']} ideas={ideas} label="Terminal" />
      )}
    </div>
  );
}
function Editor({ name, text, onClose }: { name: string; text: string; onClose: (text: string | null) => void }) {
  const [value, setValue] = useState(text);
  return (
    <section className="mini-editor">
      <h3 className="mono">{name}</h3>
      <textarea className="mono" value={value} rows={Math.max(6, value.split('\n').length + 1)} onChange={(e) => setValue(e.target.value)} autoCapitalize="none" autoCorrect="off" autoComplete="off" spellCheck={false} aria-label={name} />
      <div className="row even">
        <Key onClick={() => (tapSound(), onClose(null))}>Close</Key>
        <Key look="go" disabled={value === text} onClick={() => (sound.stamp(), onClose(value))}>
          Save
        </Key>
      </div>
    </section>
  );
}

/* -------------------------------------------------------------- network */

const THING = { switch: 'switch', router: 'router', pc: 'pc', server: 'server', cloud: 'internet' } as const;

export function NetView({ job, onDone }: ProgramProps<'net'>) {
  const [net, setNet] = useState<Net>(() => buildNet(job.lab));
  const first = job.lab.devices.find((d) => d.kind === 'switch' || d.kind === 'router')?.id ?? job.lab.devices[0]!.id;
  const [dev, setDev] = useState(first);
  const [lines, setLines] = useState<Record<string, Line[]>>({});
  const [answer, setAnswer] = useState('');
  const [wrong, setWrong] = useState(0);
  const typed = useRef<string[]>([]);
  const g = useGoals(job.goals, onDone);
  const goal = job.goals[g.at];
  const settle = (n: Net, said?: string, helped = false) => {
    let k = g.at;
    let left = said;
    for (; k < job.goals.length; k++) {
      const x = job.goals[k]!;
      if (x.is) {
        if (left === undefined || !x.is.some((a) => sameAnswer({ answer: [a] } as never, left!))) break;
        left = undefined;
      } else if (!x.done!(n, typed.current)) break;
    }
    if (k !== g.at) {
      setAnswer('');
      setWrong(0);
      g.reach(k, helped);
    }
    return k;
  };
  const run = (n: Net, id: string, line: string): [Net, Line[], boolean] => {
    typed.current = [...typed.current, `${id}: ${line}`];
    const r = cli(n, id, line);
    return [r.net, [{ kind: 'in', text: prompt(n, id) + line }, ...r.out.map((text) => ({ kind: 'out' as const, text }))], !!r.clear];
  };
  const enter = (line: string) => {
    const [n, out, clear] = run(net, dev, line);
    setNet(n);
    setLines({ ...lines, [dev]: clear ? [] : [...(lines[dev] ?? []).slice(-400), ...out] });
    settle(n);
  };
  const show = () => {
    if (goal?.is) {
      sound.key();
      return void settle(net, goal.is[0], true);
    }
    let n = buildNet(job.lab);
    typed.current = [];
    const all: Record<string, Line[]> = {};
    let last = dev;
    outer: for (const [id, ...cmds] of job.solution) {
      for (const c of cmds) {
        const [next, out] = run(n, id, c);
        n = next;
        all[id] = [...(all[id] ?? []), ...out];
        last = id;
        if (job.goals.slice(0, g.at + 1).every((x) => x.is || x.done!(n, typed.current))) break outer;
      }
    }
    setNet(n);
    setLines(all);
    setDev(last);
    settle(n, undefined, true);
  };
  const d = net.devices[dev]!;
  const ideas =
    d.kind === 'pc' || d.kind === 'server'
      ? ['ipconfig', 'ipconfig /renew', ...targets(net, dev).map((ip) => `ping ${ip}`)]
      : net.mode[dev]!.at === 'user'
        ? ['enable']
        : net.mode[dev]!.at === 'exec'
          ? [...(d.kind === 'switch' ? ['show vlan brief', 'show interfaces trunk', 'show interfaces status'] : ['show ip interface brief', 'show ip route']), 'show running-config', 'configure terminal', 'write']
          : ['?', 'exit', 'end', 'no shutdown'];
  return (
    <div className="program term-program">
      <GoalBar g={g} onShow={show}>
        {goal?.is && (
          <form
            key={`a${g.at}-${wrong}`}
            className={`answer${wrong ? ' shake' : ''}`}
            onSubmit={(e) => {
              e.preventDefault();
              if (!answer.trim()) return;
              if (settle(net, answer) === g.at) {
                wrongSound();
                setWrong(wrong + 1);
              }
            }}
          >
            <input value={answer} onChange={(e) => setAnswer(e.target.value)} aria-label="Your answer" placeholder="Your answer" autoCapitalize="none" autoCorrect="off" autoComplete="off" spellCheck={false} enterKeyHint="done" />
            <button type="submit" disabled={!answer.trim()}>
              Check
            </button>
          </form>
        )}
      </GoalBar>
      <Map lab={job.lab} net={net} at={dev} onPick={(id) => (tapSound(), setDev(id))} />
      <Screen key={dev} lines={lines[dev] ?? [{ kind: 'out', text: d.kind === 'pc' || d.kind === 'server' ? `This is ${d.name}.` : `${d.name} is ready. Type ? if you are lost.` }]} ask={prompt(net, dev)} onEnter={enter} keys={d.kind === 'pc' ? ['.', '/', ':', '-', ' '] : ['?', '/', '.', '-', ',', ' ']} ideas={ideas} label={`Console of ${d.name}`} />
    </div>
  );
}
const targets = (n: Net, from: string): string[] => {
  const own = n.devices[from]!;
  const ips = Object.values(n.devices).filter((d) => d.id !== from && (d.kind === 'pc' || d.kind === 'server')).flatMap((d) => Object.values(d.ports).flatMap((p) => (p.ip ? [p.ip] : [])));
  return [...new Set([...(own.gateway ? [own.gateway] : []), ...ips])].slice(0, 4);
};

/** The plan on the wall. Tap a device to sit down in front of it. */
function Map({ lab, net, at, onPick }: { lab: NetJob['lab']; net: Net; at: string; onPick: (id: string) => void }) {
  const pos = new globalThis.Map(lab.devices.map((d) => [d.id, d]));
  const end = (s: string) => {
    const [id, p] = s.split(':');
    const name = p ? Object.keys(net.devices[id!]!.ports).find((x) => shortName(x).toLowerCase() === shortName(x).toLowerCase() && x.toLowerCase().endsWith(p.replace(/^[a-z]+/i, '').toLowerCase()) && x[0]!.toLowerCase() === p[0]!.toLowerCase()) : Object.keys(net.devices[id!]!.ports)[0];
    return { id: id!, port: name ?? '' };
  };
  const tall = Math.max(...lab.devices.map((d) => d.y)) + 24;
  /** Pulled in a little, so that a long address at the edge stays on the paper. */
  const left = (x: number) => 50 + (x - 50) * 0.86;
  /** "Gi1/0/8" is port 8 of a switch and 0/1 on a router: short enough to stand next to a line. */
  const tag = (e: { id: string; port: string }) => (net.devices[e.id]!.kind === 'switch' ? e.port.split('/').at(-1) : e.port.replace(/^\D+/, ''));
  return (
    <div className="net-map">
      <svg viewBox={`0 0 100 ${tall}`} role="img" aria-label="The network">
        {lab.links.map(([a, b]) => {
          const [x, y] = [end(a), end(b)];
          const [p, q] = [pos.get(x.id)!, pos.get(y.id)!];
          const up = linkUp(net, x.id, x.port) && linkUp(net, y.id, y.port);
          const [px, qx] = [left(p.x), left(q.x)];
          const [dx, dy] = [qx - px, q.y - p.y];
          const len = Math.hypot(dx, dy) || 1;
          const label = (e: { id: string; port: string }, from: typeof p, s: number) => {
            const kind = net.devices[e.id]!.kind;
            if (kind === 'pc' || kind === 'server' || kind === 'cloud') return null;
            // Where the line comes out from behind the box, and a bit further.
            const half = 4.5 + net.devices[e.id]!.name.length * 1.05;
            const out = Math.min(half / Math.max(0.01, Math.abs(dx / len)), 10 / Math.max(0.01, Math.abs(dy / len))) + 3.2;
            const far = Math.min(out, len * 0.46);
            return (
              <text x={left(from.x) + (dx / len) * far * s} y={from.y + 11.2 + (dy / len) * far * s} textAnchor="middle">
                {tag(e)}
              </text>
            );
          };
          return (
            <g key={`${a}${b}`} className={up ? 'up' : 'down'}>
              <line x1={px} y1={p.y + 10} x2={qx} y2={q.y + 10} />
              {label(x, p, 1)}
              {label(y, q, -1)}
            </g>
          );
        })}
      </svg>
      {lab.devices.map((d) => {
        const x = net.devices[d.id]!;
        const ip = x.kind === 'pc' || x.kind === 'server' ? Object.values(x.ports)[0]!.ip : undefined;
        return (
          <button key={d.id} type="button" className={at === d.id ? 'on' : ''} aria-pressed={at === d.id} style={{ left: `${left(d.x)}%`, top: `${((d.y + 10) / tall) * 100}%` }} disabled={d.kind === 'cloud'} onClick={() => onPick(d.id)}>
            <Thing id={THING[d.kind]} size={30} />
            <b>{x.name}</b>
            {ip && <small className="mono">{ip}</small>}
          </button>
        );
      })}
    </div>
  );
}

/** Used by the tests as well: the whole solution, typed from the first line to the last. */
export function playNet(job: NetJob): { net: Net; typed: string[]; errors: string[] } {
  let n = buildNet(job.lab);
  const all: string[] = [];
  const errors: string[] = [];
  for (const [id, ...cmds] of job.solution)
    for (const c of cmds) {
      all.push(`${id}: ${c}`);
      const r = cli(n, id, c);
      if (r.out.some((x) => x.startsWith('%'))) errors.push(`${c}: ${r.out.join(' ')}`);
      n = r.net;
    }
  return { net: n, typed: all, errors };
}



