import { useMemo, useState } from 'react';
import { sound } from '../../audio/sound';
import { APPS, BUGS, SEVERITIES } from '../../work/bugs';
import { type Report, scoreAlert, scoreBugs, scoreCases } from '../../work/score';
import { Key } from '../bits';
import { Icon } from '../icons';
import { Showcase } from '../school/Showcase';
import { AppUnderTest } from './Apps';
import { type ProgramProps, mixed, rightSound, tapSound, wrongSound } from './kit';

/** Here is the app, here is what it should do. Find out where the two disagree. */
export function Bugs({ job, onDone, calm }: ProgramProps<'bugs'>) {
  const info = APPS[job.app];
  const all = BUGS[job.app];
  const [reports, setReports] = useState<Report[]>([]);
  const [writing, setWriting] = useState(false);
  const [pick, setPick] = useState<string | null>(null);
  const [said, setSaid] = useState<string | null>(null);
  const [round, setRound] = useState(0);
  const order = useMemo(() => mixed(all), [all]);
  const send = (severity: string) => {
    const b = all.find((x) => x.id === pick)!;
    const real = job.bugs.includes(b.id);
    setReports([...reports, { bug: b.id, severity, text: b.title }]);
    setPick(null);
    setWriting(false);
    if (!calm) return sound.stamp();
    if (real) rightSound();
    else wrongSound();
    setSaid(real ? `Nico: Thanks, I can see it too. ${b.why}${b.severity === severity ? '' : ` I would call it ${b.severity}.`}` : 'Nico: I tried it three times, and it works here. Can you check that again?');
  };
  return (
    <div className="program bugs-box">
      <details className="house-rules" open>
        <summary>
          <Icon name="kb" size={18} /> What it should do
          <Icon name="chevron" size={18} />
        </summary>
        <ul className="points">
          {info.spec.map((s) => (
            <li key={s}>{s}</li>
          ))}
        </ul>
      </details>
      <AppUnderTest key={round} app={job.app} bugs={job.bugs} />
      <button type="button" className="text-link" onClick={() => (tapSound(), setRound(round + 1))}>
        Start the app again
      </button>
      {said && <p className="landed">{said}</p>}
      {writing ? (
        <section className="report">
          {pick === null ? (
            <>
              <h3>What is wrong?</h3>
              <div className="options">
                {order
                  .filter((b) => !reports.some((r) => r.bug === b.id))
                  .map((b) => (
                    <button key={b.id} type="button" className="option" onClick={() => (tapSound(), setPick(b.id))}>
                      {b.title}
                    </button>
                  ))}
              </div>
            </>
          ) : (
            <>
              <h3>How bad is it?</h3>
              <p>{all.find((b) => b.id === pick)!.title}</p>
              <div className="kinds">
                {SEVERITIES.map((s) => (
                  <button key={s} type="button" className={`sev ${s}`} onClick={() => send(s)}>
                    {s}
                  </button>
                ))}
              </div>
              <p className="quiet">Low: looks odd. Medium: annoying, there is a way around. High: a rule is broken or somebody is stuck. Critical: money, data or safety.</p>
            </>
          )}
          <Key onClick={() => (tapSound(), setWriting(false), setPick(null))}>Not yet</Key>
        </section>
      ) : (
        <>
          <ol className="reports">
            {reports.map((r) => (
              <li key={r.bug}>
                <b className={`sev ${r.severity}`}>{r.severity}</b>
                <span>{r.text}</span>
                <button type="button" aria-label="Take it back" onClick={() => (tapSound(), setReports(reports.filter((x) => x !== r)))}>
                  <Icon name="close" size={16} />
                </button>
              </li>
            ))}
          </ol>
          <div className="row even">
            <Key icon="flag" onClick={() => (tapSound(), setSaid(null), setWriting(true))}>
              Report a bug
            </Key>
            <Key look="go" disabled={!reports.length} onClick={() => onDone(scoreBugs(job, reports))}>
              Done testing
            </Key>
          </div>
          {calm && <p className="quiet center">There {job.bugs.length === 1 ? 'is 1 bug' : `are ${job.bugs.length} bugs`} in here.</p>}
        </>
      )}
    </div>
  );
}

/** As few tests as possible, and still nothing forgotten. */
export function Cases({ job, onDone }: ProgramProps<'cases'>) {
  const [on, setOn] = useState<number[]>([]);
  const order = useMemo(() => mixed(job.options.map((_, i) => i)), [job]);
  return (
    <div className="program">
      <p className="rule-card">{job.rule}</p>
      <h3 className="ask-now">
        Choose your {job.noun?.[1] ?? 'tests'}. {job.max} are enough.
      </h3>
      <div className="options many">
        {order.map((i) => (
          <button key={i} type="button" aria-pressed={on.includes(i)} className={`option${on.includes(i) ? ' on' : ''}`} onClick={() => (tapSound(), setOn(on.includes(i) ? on.filter((x) => x !== i) : [...on, i]))}>
            <i aria-hidden="true">{on.includes(i) && <Icon name="check" size={16} />}</i>
            {job.options[i]![0]}
          </button>
        ))}
      </div>
      <Key look={on.length ? 'go' : 'plain'} wide disabled={!on.length} onClick={() => onDone({ ...scoreCases(job, on), extra: Math.max(0, on.length - job.max) })}>
        {job.noun ? 'Take' : 'Run'} {on.length || 'the'} {(job.noun ?? ['test', 'tests'])[on.length === 1 ? 0 : 1]}
      </Key>
    </div>
  );
}

const VERDICTS = [
  { id: 'true', name: 'Real attack', line: 'Somebody is doing something bad' },
  { id: 'benign', name: 'Real, but harmless', line: 'It happened, and it was allowed' },
  { id: 'false', name: 'False alarm', line: 'The rule was wrong, nothing happened' },
] as const;

/** One alert out of a hundred. Look, decide, act, write it down. */
export function Alert({ job, onDone }: ProgramProps<'alert'>) {
  const [open, setOpen] = useState<number[]>([]);
  const [verdict, setVerdict] = useState<string | null>(null);
  const [severity, setSeverity] = useState<string | null>(null);
  const [acts, setActs] = useState<number[]>([]);
  const [step, setStep] = useState<'look' | 'decide'>('look');
  const order = useMemo(() => mixed(job.acts.map((_, i) => i)), [job]);
  const minutes = open.reduce((s, i) => s + (job.clues[i]!.minutes ?? 2), 0);
  const ready = verdict && (verdict !== 'true' || severity) && acts.length > 0;
  return (
    <div className="program alert-box">
      <article className="alert-card">
        <header>
          <Icon name="alert" size={22} />
          <b>{job.title}</b>
          <small>{job.source}</small>
        </header>
        <dl className="mono">
          {job.rows.map(([k, v]) => (
            <div key={k}>
              <dt>{k}</dt>
              <dd>{v}</dd>
            </div>
          ))}
        </dl>
      </article>
      <h3 className="ask-now">Look closer {minutes > 0 && <small className="mono">{minutes} min</small>}</h3>
      {job.clues.map((c, i) => (
        <details key={c.name} className="file" onToggle={(e) => (e.target as HTMLDetailsElement).open && !open.includes(i) && (tapSound(), setOpen([...open, i]))}>
          <summary>
            {c.name}
            <Icon name="chevron" size={18} />
          </summary>
          <Showcase show={c.show} />
        </details>
      ))}
      {step === 'look' ? (
        <Key look={open.length ? 'go' : 'plain'} wide onClick={() => (tapSound(), setStep('decide'))}>
          I have seen enough
        </Key>
      ) : (
        <>
          <h3 className="ask-now">So what is it?</h3>
          <div className="verdicts" role="radiogroup" aria-label="Verdict">
            {VERDICTS.map((v) => (
              <button key={v.id} type="button" role="radio" aria-checked={verdict === v.id} onClick={() => (tapSound(), setVerdict(v.id))}>
                <b>{v.name}</b>
                <small>{v.line}</small>
              </button>
            ))}
          </div>
          {verdict === 'true' && (
            <div className="kinds" role="radiogroup" aria-label="Severity">
              {SEVERITIES.map((s) => (
                <button key={s} type="button" role="radio" aria-checked={severity === s} className={`sev ${s}`} onClick={() => (tapSound(), setSeverity(s))}>
                  {s}
                </button>
              ))}
            </div>
          )}
          {verdict && (
            <>
              <h3 className="ask-now">And what do you do?</h3>
              <div className="options many">
                {order.map((i) => (
                  <button key={i} type="button" aria-pressed={acts.includes(i)} className={`option${acts.includes(i) ? ' on' : ''}`} onClick={() => (tapSound(), setActs(acts.includes(i) ? acts.filter((x) => x !== i) : [...acts, i]))}>
                    <i aria-hidden="true">{acts.includes(i) && <Icon name="check" size={16} />}</i>
                    {job.acts[i]![0]}
                  </button>
                ))}
              </div>
            </>
          )}
          <Key look="go" wide disabled={!ready} onClick={() => onDone(scoreAlert(job, verdict!, verdict === 'true' ? severity : null, acts, open))}>
            Close the alert
          </Key>
        </>
      )}
    </div>
  );
}
