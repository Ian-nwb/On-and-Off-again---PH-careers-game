import { useMemo, useState } from 'react';
import { sound } from '../../audio/sound';
import { scoreInbox, scoreStory, scoreWrite } from '../../work/score';
import { Key } from '../bits';
import { Icon } from '../icons';
import { Showcase } from '../school/Showcase';
import { type ProgramProps, mixed, rightSound, tapSound, wrongSound } from './kit';

const MEDIUM = { mail: 'Email', chat: 'Chat', note: 'Note', report: 'Report', post: 'Post' };

/** A text grows sentence by sentence. Every sentence is a decision. */
export function Write({ job, onDone, calm }: ProgramProps<'write'>) {
  const [picks, setPicks] = useState<number[]>([]);
  const [at, setAt] = useState(0);
  const [said, setSaid] = useState<string | null>(null);
  const orders = useMemo(() => job.slots.map((s) => mixed(s.options.map((_, i) => i))), [job]);
  const slot = job.slots[at];
  const choose = (i: number) => {
    const o = slot!.options[i]!;
    const next = [...picks];
    next[at] = i;
    setPicks(next);
    if (calm && o[1] < 0.95) {
      wrongSound();
      setSaid(o[2]);
    } else {
      tapSound();
      setSaid(null);
    }
    setAt(at + 1);
  };
  return (
    <div className="program">
      <article className={`letter ${job.medium}`}>
        <header>
          <small>{MEDIUM[job.medium]}</small>
          <b>{job.to}</b>
          {job.subject && <span>{job.subject}</span>}
        </header>
        {job.slots.map((s, i) => (
          <p key={s.ask} className={i === at ? 'now' : picks[i] === undefined ? 'open' : ''}>
            {picks[i] !== undefined ? (
              <button type="button" onClick={() => (tapSound(), setSaid(null), setAt(i))}>
                {s.options[picks[i]!]![0]}
              </button>
            ) : (
              <i>{s.ask}</i>
            )}
          </p>
        ))}
      </article>
      {said && (
        <p className="hint-line">
          <Icon name="bulb" size={18} /> <span>{said} Tap the sentence to change it.</span>
        </p>
      )}
      {slot ? (
        <>
          <h3 className="ask-now">{slot.ask}</h3>
          <div className="options">
            {orders[at]!.map((i) => (
              <button key={i} type="button" className={`option${picks[at] === i ? ' on' : ''}`} onClick={() => choose(i)}>
                {slot.options[i]![0]}
              </button>
            ))}
          </div>
        </>
      ) : (
        <Key look="go" wide icon="send" onClick={() => onDone(scoreWrite(job, picks))}>
          {job.medium === 'report' || job.medium === 'note' ? 'Save it' : 'Send it'}
        </Key>
      )}
    </div>
  );
}

/** Something happens, you decide, and then the next thing happens. */
export function Story({ job, onDone, calm }: ProgramProps<'story'>) {
  const [path, setPath] = useState<number[]>([]);
  const [ids, setIds] = useState<string[]>([job.start]);
  const [picked, setPicked] = useState<number | null>(null);
  const node = job.nodes[ids.at(-1)!]!;
  const order = useMemo(() => mixed(node.options.map((_, i) => i)), [node]);
  const over = !node.options.length;
  const choose = (i: number) => {
    const o = node.options[i]!;
    if (o.good >= 0.8) rightSound();
    else wrongSound();
    setPicked(i);
    setPath([...path, i]);
  };
  const go = () => {
    tapSound();
    const o = node.options[picked!]!;
    if (!o.to) return onDone(scoreStory(job, path));
    setIds([...ids, o.to]);
    setPicked(null);
  };
  const o = picked === null ? null : node.options[picked]!;
  return (
    <div className="program story-box" key={ids.length}>
      {node.clock && <p className="clock-line mono">{node.clock}</p>}
      <p className="story-text">{node.text}</p>
      {node.show && <Showcase show={node.show} />}
      {over ? (
        <Key look="go" wide onClick={() => onDone(scoreStory(job, path))}>
          Done
        </Key>
      ) : o ? (
        <>
          <p className="chosen">{o.say}</p>
          <p className={`landed${o.good >= 0.8 ? ' ok' : o.good >= 0.4 ? '' : ' no'}`}>{o.why}</p>
          <Key look="go" wide onClick={go}>
            {o.to ? 'And then' : 'Done'}
          </Key>
        </>
      ) : (
        <div className="options">
          {order.map((i) => (
            <button key={i} type="button" className="option" onClick={() => choose(i)}>
              {node.options[i]!.say}
            </button>
          ))}
        </div>
      )}
      {calm && !over && <p className="quiet center">Decision {path.length + (o ? 0 : 1)}</p>}
    </div>
  );
}

/** Mail after mail. What happens to it? */
export function Inbox({ job, onDone, calm }: ProgramProps<'inbox'>) {
  const [acts, setActs] = useState<string[]>([]);
  const [rules, setRules] = useState(true);
  const [said, setSaid] = useState<{ text: string; ok: boolean } | null>(null);
  const at = acts.length;
  const m = job.mails[at];
  const choose = (a: string) => {
    const ok = a === m!.act || !!m!.also?.includes(a);
    if (calm) {
      if (ok) rightSound();
      else wrongSound();
      setSaid({ ok, text: ok ? m!.why : `${m!.act}. ${m!.why}` });
    } else tapSound();
    const next = [...acts, a];
    setActs(next);
    if (next.length === job.mails.length && !calm) onDone(scoreInbox(job, next));
  };
  const shown = said ? job.mails[at - 1]! : m;
  return (
    <div className="program">
      <details className="house-rules" open={rules} onToggle={(e) => setRules((e.target as HTMLDetailsElement).open)}>
        <summary>
          <Icon name="kb" size={18} /> How {job.mails.length > 1 ? 'they like' : 'this'} it
          <Icon name="chevron" size={18} />
        </summary>
        <ul className="points">
          {job.rules.map((r) => (
            <li key={r}>{r}</li>
          ))}
        </ul>
      </details>
      <p className="quiet">
        Mail {Math.min(at + (said ? 0 : 1), job.mails.length)} of {job.mails.length}
      </p>
      {shown && (
        <article className="mail-paper one" key={shown.subject}>
          <div className="mail-head">
            <b>{shown.from}</b>
            {shown.address && <span className="mono">{shown.address}</span>}
          </div>
          <h3>{shown.subject}</h3>
          <p>{shown.body}</p>
          {shown.file && (
            <p className="mail-file mono">
              <Icon name="storage" size={18} /> {shown.file}
            </p>
          )}
        </article>
      )}
      {said ? (
        <>
          <p className={`landed${said.ok ? ' ok' : ' no'}`}>{said.text}</p>
          <Key look="go" wide onClick={() => (tapSound(), setSaid(null), at === job.mails.length && onDone(scoreInbox(job, acts)))}>
            {at === job.mails.length ? 'Inbox empty' : 'Next mail'}
          </Key>
        </>
      ) : (
        <div className="act-keys">
          {job.acts.map((a) => (
            <Key key={a} onClick={() => (sound.whoosh(), choose(a))}>
              {a}
            </Key>
          ))}
        </div>
      )}
    </div>
  );
}
