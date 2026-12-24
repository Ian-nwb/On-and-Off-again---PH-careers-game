import gsap from 'gsap';
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { sound } from '../../audio/sound';
import { speakerOf } from '../../careers/cast';
import { careerMeta } from '../../careers/meta';
import { stage } from '../../game/stage';
import { haptic, useApp } from '../../game/store';
import { type Call as State, type CallAct, judge, newCall, openings, talk } from '../../work/call';
import { Key } from '../bits';
import { Icon, type IconName } from '../icons';
import { type ProgramProps, mixed, tapSound } from './kit';

type Tab = 'ask' | 'say' | 'account' | 'guide' | 'solve';
const MOODS = ['Furious', 'Annoyed', 'Fine', 'Happy', 'Delighted'];
const spoken = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

/** Somebody is on the line. Everything you say has a price or a prize. */
export function Call({ job, onDone, calm }: ProgramProps<'call'>) {
  const { progress } = useApp();
  const firm = careerMeta(progress.career).id === 'callcenter' ? 'Lantern Internet' : careerMeta(progress.career).firm;
  const [c, setC] = useState<State>(() => newCall(job));
  const [tab, setTab] = useState<Tab>('ask');
  const [code, setCode] = useState('');
  const [notes, setNotes] = useState<number[]>([]);
  const [sure, setSure] = useState<number | null>(null);
  const who = useMemo(() => speakerOf(job.who), [job]);
  const log = useRef<HTMLOListElement>(null);
  const order = useMemo(
    () => ({
      open: mixed([0, 1, 2]),
      asks: mixed(job.asks.map((_, i) => i)),
      say: mixed(job.say.map((_, i) => i)),
      fixes: mixed(job.fixes.map((_, i) => i)),
      close: mixed(job.close.map((_, i) => i)),
      code: mixed(job.code),
      notes: mixed(job.notes.map((_, i) => i)),
    }),
    [job],
  );
  const lines = job.openings ?? openings(firm, job.channel);

  useEffect(() => {
    if (job.channel === 'chat' || job.channel === 'desk') sound.ping();
    else sound.ring();
    haptic([60, 60, 60]);
  }, [job]);
  useEffect(() => stage.world?.moodGuest(c.mood), [c.mood]);
  useLayoutEffect(() => {
    const el = log.current;
    if (!el) return;
    el.scrollTo({ top: el.scrollHeight, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    const last = el.lastElementChild;
    if (last && !matchMedia('(prefers-reduced-motion: reduce)').matches) gsap.from(last, { y: 14, opacity: 0, duration: 0.25, ease: 'power2.out' });
  }, [c.log.length]);

  const act = (a: CallAct) => {
    const next = talk(job, c, a, firm);
    if (next === c) return;
    const words = next.log.slice(c.log.length).filter((l) => l.who === 'they').map((l) => l.text).join(' ');
    if (words) {
      sound.blip(who.voice);
      stage.world?.talkGuest(Math.min(4, 0.6 + words.length * 0.035));
    } else tapSound();
    if (next.mood < c.mood - 5) {
      sound.bad();
      haptic([30, 40, 30]);
    } else if (next.mood > c.mood + 5) sound.clue();
    setC(next);
    setSure(null);
  };
  const face = MOODS[Math.min(4, Math.floor(c.mood / 20.01))]!;
  const hang = () => {
    const end = talk(job, c, { t: 'wrap', code, notes }, firm);
    onDone(judge(job, end));
  };

  const TABS: { id: Tab; name: string; icon: IconName; on: boolean }[] = [
    { id: 'ask', name: 'Ask', icon: 'talk', on: true },
    { id: 'say', name: 'Say', icon: 'mic', on: job.say.length > 0 },
    { id: 'account', name: job.channel === 'desk' ? 'Files' : 'Account', icon: 'directory', on: !!job.account?.length },
    { id: 'guide', name: 'Guide', icon: 'kb', on: !!job.guide?.length },
    { id: 'solve', name: 'Solve', icon: 'check', on: true },
  ];

  return (
    <div className="program call-box">
      <div className="mood" role="img" aria-label={`${who.first} is ${face.toLowerCase()}`}>
        <span>
          {who.first}: <b>{face}</b>
        </span>
        <i>
          <i className={c.mood < 40 ? 'low' : ''} style={{ transform: `scaleX(${c.mood / 100})` }} />
        </i>
        <span className={`mono spoken${c.seconds > job.minutes * 60 ? ' late' : ''}`}>{spoken(c.seconds)}</span>
      </div>
      {c.log.length > 0 && c.step !== 'wrap' && (
        <ol ref={log} className="call-log box" aria-live="polite">
          {c.log.map((l, i) => (
            <li key={i} className={l.who === 'note' ? 'why' : l.who}>
              {l.text}
            </li>
          ))}
        </ol>
      )}

      {c.step === 'hello' && (
        <>
          <p className="story-text">{job.channel === 'desk' ? 'Somebody comes to your desk.' : job.channel === 'chat' ? 'A new chat opens.' : 'The phone rings.'} What do you say first?</p>
          <div className="options">
            {order.open.map((i) => (
              <button key={i} type="button" className="option" onClick={() => act({ t: 'open', i })}>
                {lines[i]![0]}
              </button>
            ))}
          </div>
        </>
      )}

      {c.step === 'talk' && (
        <>
          <div className="call-tabs" role="tablist">
            {TABS.filter((t) => t.on).map((t) => (
              <button key={t.id} type="button" role="tab" aria-selected={tab === t.id} onClick={() => (tapSound(), setTab(t.id))}>
                <Icon name={t.icon} size={20} />
                {t.name}
              </button>
            ))}
          </div>
          <div className="call-pane" role="tabpanel">
            {tab === 'ask' && (
              <>
                {job.verify && c.proved.length < job.verify.length && (
                  <section>
                    <h3>Who is it?</h3>
                    <div className="options">
                      {job.verify.map((v, i) =>
                        c.proved.includes(i) ? null : (
                          <button key={v[0]} type="button" className="option" onClick={() => act({ t: 'prove', i })}>
                            {v[0]}
                          </button>
                        ),
                      )}
                    </div>
                  </section>
                )}
                {c.proved.length > 0 && (
                  <section className="proof">
                    <h3>They said, and the file says</h3>
                    <dl>
                      {c.proved.map((i) => (
                        <div key={i}>
                          <dt>{job.verify![i]![1]}</dt>
                          <dd className="mono">{job.verify![i]![2]}</dd>
                        </div>
                      ))}
                    </dl>
                    <button type="button" className="text-link" onClick={() => act({ t: 'refuse' })}>
                      That does not match. End it politely
                    </button>
                  </section>
                )}
                <section>
                  {job.verify && <h3>What is wrong?</h3>}
                  <div className="options">
                    {order.asks.map((i) =>
                      c.asked.includes(i) ? null : (
                        <button key={i} type="button" className="option" onClick={() => act({ t: 'ask', i })}>
                          {job.asks[i]!.q}
                        </button>
                      ),
                    )}
                  </div>
                </section>
              </>
            )}
            {tab === 'say' && (
              <div className="options">
                {order.say.map((i) =>
                  c.said.includes(i) ? null : (
                    <button key={i} type="button" className="option" onClick={() => act({ t: 'say', i })}>
                      {job.say[i]![0]}
                    </button>
                  ),
                )}
              </div>
            )}
            {tab === 'account' &&
              job.account!.map((p, i) => (
                <details key={p.name} className="file" open={c.pages.includes(i)} onToggle={(e) => (e.target as HTMLDetailsElement).open && act({ t: 'page', i })}>
                  <summary>
                    {p.name}
                    <Icon name="chevron" size={18} />
                  </summary>
                  <dl>
                    {p.rows.map(([k, v]) => (
                      <div key={k}>
                        <dt>{k}</dt>
                        <dd>{v}</dd>
                      </div>
                    ))}
                  </dl>
                </details>
              ))}
            {tab === 'guide' &&
              job.guide!.map(([title, text], i) => (
                <details key={title} className="file" open={c.guides.includes(i)} onToggle={(e) => (e.target as HTMLDetailsElement).open && act({ t: 'guide', i })}>
                  <summary>
                    {title}
                    <Icon name="chevron" size={18} />
                  </summary>
                  <ul className="points">
                    {text.map((x) => (
                      <li key={x}>{x}</li>
                    ))}
                  </ul>
                </details>
              ))}
            {tab === 'solve' && (
              <div className="options">
                {order.fixes.map((i) =>
                  c.tried.includes(i) ? null : sure === i ? (
                    <div key={i} className="confirm-fix">
                      <p>{job.fixes[i]!.do}</p>
                      <div className="row even">
                        <Key onClick={() => (tapSound(), setSure(null))}>Wait</Key>
                        <Key look="go" onClick={() => act({ t: 'fix', i })}>
                          {job.channel === 'chat' ? 'Send' : 'Do it'}
                        </Key>
                      </div>
                    </div>
                  ) : (
                    <button key={i} type="button" className="option" onClick={() => (tapSound(), setSure(i))}>
                      {job.fixes[i]!.do}
                    </button>
                  ),
                )}
              </div>
            )}
          </div>
        </>
      )}

      {c.step === 'close' && (
        <>
          <h3 className="ask-now">It is solved. How do you end it?</h3>
          <div className="options">
            {order.close.map((i) => (
              <button key={i} type="button" className="option" onClick={() => act({ t: 'close', i })}>
                {job.close[i]![0]}
              </button>
            ))}
          </div>
        </>
      )}

      {c.step === 'wrap' && (
        <>
          {c.log.slice(-1).map((l) => (
            <p key={l.text} className={`landed${c.fatal || c.lost ? ' no' : ''}`}>
              {l.text}
            </p>
          ))}
          {!c.fatal && (
            <>
              <h3 className="ask-now">Now write it down</h3>
              {job.code.length > 0 && (
                <div className="codes" role="radiogroup" aria-label="Reason">
                  {order.code.map((x) => (
                    <button key={x} type="button" role="radio" aria-checked={code === x} onClick={() => (tapSound(), setCode(x))}>
                      {x}
                    </button>
                  ))}
                </div>
              )}
              <p className="quiet">What belongs in the notes? The next person only knows what you write.</p>
              <div className="options many">
                {order.notes.map((i) => (
                  <button key={i} type="button" aria-pressed={notes.includes(i)} className={`option${notes.includes(i) ? ' on' : ''}`} onClick={() => (tapSound(), setNotes(notes.includes(i) ? notes.filter((x) => x !== i) : [...notes, i]))}>
                    <i aria-hidden="true">{notes.includes(i) && <Icon name="check" size={16} />}</i>
                    {job.notes[i]![0]}
                  </button>
                ))}
              </div>
            </>
          )}
          <Key look="go" wide disabled={!c.fatal && ((job.code.length > 0 && !code) || !notes.length)} onClick={hang}>
            {c.fatal ? 'Oh no' : 'Save and close'}
          </Key>
        </>
      )}
      {calm && c.step === 'talk' && c.log.length < 4 && <p className="quiet">{job.verify ? 'First find out who it is. Then what is wrong. Then solve it.' : 'Ask first, then solve it.'}</p>}
    </div>
  );
}
