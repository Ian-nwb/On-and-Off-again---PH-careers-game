import { type ComponentType, useEffect, useRef, useState } from 'react';
import { speakerOf } from '../../careers/cast';
import { careerMeta } from '../../careers/meta';
import { stage } from '../../game/stage';
import { getState, set, useApp } from '../../game/store';
import { sound } from '../../audio/sound';
import { starsOf } from '../../work/day';
import type { ChainJob, Job, JobKind, Outcome } from '../../work/types';
import { Key, Stars } from '../bits';
import { WhoFace } from '../Face';
import { Icon } from '../icons';
import { Call } from './Call';
import { Cards } from './Cards';
import { Blank, Code } from './Code';
import { ChartJobView, Logs, Sql } from './Data';
import { Calendar, Count, Encode, Hunt, Journal, Match } from './Desk';
import { RigView } from './Rig';
import { SheetView } from './SheetView';
import { Stand } from './Stand';
import { GitView, NetView } from './Term';
import { Alert, Bugs, Cases } from './Test';
import { Timeline } from './Timeline';
import { Inbox, Story, Write } from './Words';

const VIEWS = {
  call: Call,
  write: Write,
  story: Story,
  sheet: SheetView,
  encode: Encode,
  inbox: Inbox,
  calendar: Calendar,
  count: Count,
  hunt: Hunt,
  match: Match,
  journal: Journal,
  code: Code,
  blank: Blank,
  git: GitView,
  sql: Sql,
  chart: ChartJobView,
  bugs: Bugs,
  cases: Cases,
  alert: Alert,
  logs: Logs,
  net: NetView,
  setup: RigView,
  plan: Timeline,
  board: Cards,
  shop: Stand,
  chain: Chain,
} as unknown as Record<JobKind, ComponentType<{ job: Job; onDone: (o: Outcome) => void; calm: boolean }>>;

/** Who wants it, and what they say when they put it on your desk. */
export function Brief({ job }: { job: Job }) {
  const { progress } = useApp();
  // Before you pick up, somebody from your own side tells you what to expect.
  const own = job.kind === 'call' || (job.kind === 'write' && !speakerOf(job.who).known);
  const who = own ? careerMeta(progress.career).mentor : job.who;
  const s = who === 'mags' ? { known: true, first: 'Mags', name: 'Mags' } : speakerOf(who);
  return (
    <section className="asker">
      <WhoFace who={who} size={46} />
      <p>
        <b>{s.known ? s.first : s.name}</b> {job.brief}
      </p>
    </section>
  );
}

/** Opens the right program for a job. */
export function Program({ job, onDone, calm }: { job: Job; onDone: (o: Outcome) => void; calm: boolean }) {
  const { tick } = useApp();
  const View = VIEWS[job.kind];
  useEffect(() => {
    if (job.kind !== 'call') return;
    const s = speakerOf(job.who);
    stage.world?.setGuest(s.id, s.look, job.channel === 'desk');
    stage.world?.moodGuest(job.mood);
  }, [job, tick]);
  const call = job.kind === 'call';
  useEffect(() => {
    if (!call) return;
    set({ onCall: true });
    return () => void (getState().onCall && set({ onCall: false }));
  }, [call]);
  return <View job={job} onDone={onDone} calm={calm} />;
}

/** Fridays: one thing leads to the next. */
function Chain({ job, onDone, calm }: { job: ChainJob; onDone: (o: Outcome) => void; calm: boolean }) {
  const [at, setAt] = useState(0);
  const [last, setLast] = useState<Outcome | null>(null);
  const all = useRef<Outcome[]>([]);
  const part = job.parts[at]!;
  const top = useRef<HTMLDivElement>(null);
  useEffect(() => {
    top.current?.closest('.page-body')?.scrollTo({ top: 0 });
  }, [at, last]);
  const finish = (o: Outcome) => {
    all.current.push(o);
    if (o.fatal || at === job.parts.length - 1) return onDone(mergeOutcomes(all.current, job.parts.length));
    sound.stamp();
    setLast(o);
  };
  if (last)
    return (
      <div ref={top} className="program center">
        <p className="story-text">{part.title}: done.</p>
        <Stars value={starsOf(last.score)} size={26} />
        {last.bad[0] && <p className="landed no">{last.bad[0]}</p>}
        <Key
          look="go"
          wide
          onClick={() => {
            sound.key();
            setLast(null);
            setAt(at + 1);
          }}
        >
          Next: {job.parts[at + 1]!.title}
        </Key>
      </div>
    );
  return (
    <div ref={top} className="chain">
      <ol className="chain-steps" aria-label={`Part ${at + 1} of ${job.parts.length}`}>
        {job.parts.map((p, i) => (
          <li key={p.id} className={i < at ? 'done' : i === at ? 'now' : ''}>
            {i < at ? <Icon name="check" size={14} /> : i + 1}
          </li>
        ))}
        <li className="name">{part.title}</li>
      </ol>
      <Brief job={part} />
      <Program key={part.id} job={part} onDone={finish} calm={calm} />
    </div>
  );
}
/** The average of all parts. A disaster in one of them is a disaster. */
export function mergeOutcomes(list: Outcome[], parts: number): Outcome {
  const fatal = list.find((o) => o.fatal)?.fatal;
  return {
    score: Math.round(list.reduce((s, o) => s + o.score, 0) / parts),
    good: [...new Set(list.flatMap((o) => o.good.slice(0, 2)))].slice(0, 5),
    bad: list.flatMap((o) => o.bad.slice(0, 2)).slice(0, 5),
    fatal,
    extra: list.reduce((s, o) => s + (o.extra ?? 0), 0),
  };
}
