import { useEffect, useRef, useState } from 'react';
import { sound } from '../../audio/sound';
import { type Item, type RigState, type Values, newRig, pageOf, press } from '../../work/rig';
import { RIGS } from '../../work/rigs';
import { scoreSetup } from '../../work/score';
import type { SetupJob } from '../../work/types';
import { Key } from '../bits';
import { Icon } from '../icons';
import { GoalBar, PaperView, type ProgramProps, tapSound, useGoals, wrongSound } from './kit';

/** How many steps are finished, counted from the first one. */
export const reachedIn = (job: SetupJob, v: Values): number => {
  const n = job.goals.findIndex((g) => !g.done(v));
  return n < 0 ? job.goals.length : n;
};

/** A BIOS, a setup, a router, a server. Everything can be switched, and some things cannot be undone. */
export function RigView({ job, onDone }: ProgramProps<'setup'>) {
  const rig = RIGS[job.rig];
  const [s, setS] = useState<RigState>(() => newRig(rig, job.start));
  const [peek, setPeek] = useState(false);
  const top = useRef<HTMLDivElement>(null);
  const g = useGoals(job.goals, onDone);
  const page = pageOf(rig, s);
  const settle = (n: RigState, helped = false) => {
    const k = reachedIn(job, n.kept);
    if (k !== g.at) g.reach(k, helped);
  };
  const act = (action: string, quiet = false) => {
    if (s.fatal) return;
    const n = press(rig, s, action);
    if (!quiet) (n.bad ? wrongSound : tapSound)();
    setS(n);
    settle(n);
  };
  const show = () => {
    // From the start, up to the point where this step is done.
    let n = newRig(rig, job.start);
    for (const a of job.solution) {
      n = press(rig, n, a);
      if (reachedIn(job, n.kept) > g.at) break;
    }
    setS({ ...n, slips: s.slips, say: 'From the start, up to here. Look at what is set now.', bad: false });
    settle(n, true);
  };
  const done = (fatal: string | null = null) => onDone(scoreSetup(job.goals.length, g.hints, g.shown, s.slips, g.at, fatal));
  useEffect(() => {
    // A new page begins at the top, even on a small screen.
    const el = top.current;
    const body = el?.closest('.page-body');
    if (el && body && el.getBoundingClientRect().top < body.getBoundingClientRect().top) el.scrollIntoView({ block: 'start' });
  }, [page.id]);
  const tabs = rig.nav === 'tabs' ? rig.pages(s.v) : [];
  return (
    <div className="program rig-program">
      <GoalBar g={{ ...g, finish: () => done() }} onShow={show}>
        {job.paper && (
          <div className="rig-peek">
            <button type="button" className="text-link" aria-expanded={peek} onClick={() => (tapSound(), setPeek(!peek))}>
              {peek ? 'Put the note away' : 'Look at the note'}
            </button>
            {peek && (
              <dl>
                {job.paper.rows?.map(([k, v]) => (
                  <div key={k}>
                    <dt>{k}</dt>
                    <dd>{v}</dd>
                  </div>
                ))}
              </dl>
            )}
          </div>
        )}
      </GoalBar>
      {job.paper && (
        <PaperView paper={job.paper} />
      )}
      <section ref={top} className={`rig ${rig.look}`} aria-label={rig.name(s.v)}>
        <header className={rig.look === 'window' ? '' : 'mono'}>
          {rig.look === 'web' && <Icon name="network" size={16} />}
          <b>{rig.name(s.v)}</b>
        </header>
        {tabs.length > 1 && (
          <nav className="rig-tabs" aria-label="Pages">
            {tabs.map((t) => (
              <button key={t.id} type="button" aria-current={t.id === page.id ? 'page' : undefined} onClick={() => act(`page:${t.id}`)}>
                {t.title}
              </button>
            ))}
          </nav>
        )}
        <div className="rig-page" key={page.id}>
          {rig.nav === 'steps' && <h3>{page.title}</h3>}
          {page.items.map((i, k) => (
            <Row key={'key' in i ? i.key : i.t === 'do' ? `do:${i.id}` : `${i.t}${k}`} item={i} v={s.v} act={act} />
          ))}
        </div>
        <div className={`rig-say${s.bad ? ' no' : ''}`} role="status">
          {s.fatal ? <p>{s.fatal}</p> : (s.say ?? (s.v.dirty ? 'Not saved yet.' : null))}
          {s.fatal && (
            <Key look="warn" wide onClick={() => (sound.key(), done(s.fatal))}>
              Oh no
            </Key>
          )}
        </div>
      </section>
    </div>
  );
}

function Row({ item, v, act }: { item: Item; v: Values; act: (a: string, quiet?: boolean) => void }) {
  switch (item.t) {
    case 'text':
      return <p className={`rig-text${item.mood ? ` ${item.mood}` : ''}`}>{item.text}</p>;
    case 'info':
      return (
        <p className="rig-info">
          <span>{item.label}</span>
          <b>{item.value}</b>
        </p>
      );
    case 'toggle':
      return (
        <button type="button" className="rig-toggle" role="switch" aria-checked={!!v[item.key]} onClick={() => act(`set:${item.key}=${!v[item.key]}`)}>
          <span>
            <b>{item.label}</b>
            {item.note && <small>{item.note}</small>}
          </span>
          <i aria-hidden="true" />
        </button>
      );
    case 'pick':
      return (
        <label className="rig-pick">
          <b>{item.label}</b>
          <span>
            <select name={item.key} value={String(v[item.key] ?? '')} onChange={(e) => act(`set:${item.key}=${e.target.value}`)}>
              {item.options.map(([id, name]) => (
                <option key={id} value={id}>
                  {name}
                </option>
              ))}
            </select>
            <Icon name="chevron" size={18} />
          </span>
          {item.note && <small>{item.note}</small>}
        </label>
      );
    case 'field':
      return (
        <label className="rig-field">
          <b>{item.label}</b>
          <input className="mono" name={item.key} value={String(v[item.key] ?? '')} placeholder={item.hint ?? ''} onChange={(e) => act(`set:${item.key}=${e.target.value}`, true)} autoCapitalize="none" autoCorrect="off" autoComplete="off" spellCheck={false} enterKeyHint="done" />
        </label>
      );
    case 'order':
      return (
        <div className="rig-order">
          <b>{item.label}</b>
          <ol>
            {String(v[item.key])
              .split(',')
              .map((id, i) => (
                <li key={id}>
                  <i className="mono">{i + 1}</i>
                  <span>{item.names[id]}</span>
                  <button type="button" aria-label={`Move up: ${item.names[id]}`} disabled={i === 0} onClick={() => act(`up:${item.key}:${id}`)}>
                    <Icon name="up" size={18} />
                  </button>
                </li>
              ))}
          </ol>
        </div>
      );
    case 'rows':
      return (
        <div className="rig-rows" role="radiogroup" aria-label={item.head[0]}>
          {item.rows.map(([id, ...cells]) => (
            <button key={id} type="button" role="radio" aria-checked={v[item.key] === id} className={item.marks?.[id] ?? ''} onClick={() => act(`set:${item.key}=${id}`)}>
              <b>{cells[0]}</b>
              <span>{cells.slice(1).filter(Boolean).join(', ')}</span>
            </button>
          ))}
        </div>
      );
    case 'do':
      return (
        <Key look={item.look === 'go' ? 'go' : item.look === 'bad' ? 'warn' : 'soft'} wide onClick={() => act(`do:${item.id}`)}>
          {item.label}
        </Key>
      );
  }
}
