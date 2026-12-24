import gsap from 'gsap';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { sound } from '../../audio/sound';
import { speakerOf } from '../../careers/cast';
import { lessonById } from '../../school';
import { isOver } from '../../work/day';
import { KIND_NAMES } from '../../work/types';
import { go, useApp } from '../../game/store';
import { type OpenJob, again, finish, leaveJob, nextUp } from '../../game/work';
import { useInnerBack } from '../back';
import { Coins, Key, SheetFrame, Stars, time } from '../bits';
import { WhoFace } from '../Face';
import { Icon } from '../icons';
import { Brief, Program } from '../work/Program';

export function JobScreen() {
  // Calls keep a window to the person. Everything else needs the whole desk.
  const { job, day, onCall } = useApp();
  const [sure, setSure] = useState(false);
  const body = useRef<HTMLDivElement>(null);
  const key = job?.key;
  useEffect(() => {
    body.current?.scrollTo({ top: 0 });
    setSure(false);
  }, [key]);
  useInnerBack(() => {
    if (job?.done) nextUp();
    else setSure(!sure);
    return true;
  });
  if (!job) return null;
  const j = job.job;
  return (
    <main className={`page job k-${j.kind}${onCall ? ' line' : ''}`}>
      <header className="page-top">
        <button type="button" className="round" aria-label="Put it back" onClick={() => (sound.key(), setSure(true))}>
          <Icon name="close" />
        </button>
        <h1>{j.title}</h1>
        {job.from === 'day' && day ? <span className="mono">{time(day.run.clock % 1440)}</span> : <span className="kind">{KIND_NAMES[j.kind]}</span>}
      </header>
      <div ref={body} className="page-body">
        {j.kind !== 'chain' || !job.done ? <Brief job={j} /> : null}
        <Program key={job.key} job={j} onDone={finish} calm={job.from !== 'day'} />
      </div>
      {sure && !job.done && (
        <SheetFrame title="Put it back?" onClose={() => (sound.key(), setSure(false))}>
          <h2>Put it back?</h2>
          <p>{job.from === 'day' ? 'It stays on your list, and what you did so far is gone.' : 'What you did so far is gone.'}</p>
          <div className="stack">
            <Key look="go" wide onClick={() => (sound.key(), setSure(false))}>
              Carry on
            </Key>
            <Key wide onClick={leaveJob}>
              Put it back
            </Key>
          </div>
        </SheetFrame>
      )}
      {job.done && <Receipt open={job} />}
    </main>
  );
}

/** What came out, and why. */
function Receipt({ open }: { open: OpenJob }) {
  const { day } = useApp();
  const { job, done } = open;
  const { outcome, result, coins } = done!;
  const root = useRef<HTMLDivElement>(null);
  const lesson = job.learn ? lessonById(job.learn) : null;
  const s = speakerOf(job.who);
  const last = open.from === 'day' && day ? isOver(day.plan, day.run) : false;
  const happy = !outcome.fatal && outcome.score >= 80;
  useLayoutEffect(() => {
    if (!root.current || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const c = gsap.context(() => {
      gsap.from('.job-slip', { yPercent: 18, opacity: 0, duration: 0.4, ease: 'power3.out' });
      gsap.fromTo('.job-stamp', { scale: 2.4, opacity: 0, rotate: 8 }, { scale: 1, opacity: 1, rotate: -3, duration: 0.24, ease: 'power4.in', delay: 0.35 });
    }, root);
    return () => c.revert();
  }, []);
  const word = outcome.fatal ? 'Ouch' : outcome.score >= 95 ? 'Perfect' : outcome.score >= 80 ? 'Good' : outcome.score >= 60 ? 'Okay' : outcome.score >= 35 ? 'Shaky' : 'Not today';
  return (
    <div ref={root} className="sheet-wrap job-done" role="dialog" aria-modal="true" aria-label="Result">
      <div className="job-slip" tabIndex={-1}>
        <p className={`job-stamp ${outcome.fatal || outcome.score < 60 ? 'no' : outcome.score >= 80 ? 'ok' : ''}`}>{word}</p>
        <div className="job-score">
          <Stars value={result.stars} size={24} />
          {open.from === 'day' ? <b className="mono">{result.points} points</b> : <Coins n={coins} plus />}
        </div>
        {result.late && <p className="landed no">Too late. That cost 150 points and a bit of trust.</p>}
        {outcome.fatal && <p className="landed no">{outcome.fatal}</p>}
        {outcome.good.length > 0 && (
          <ul className="went good">
            {outcome.good.slice(0, 5).map((x) => (
              <li key={x}>
                <Icon name="check" size={18} />
                <span>{x}</span>
              </li>
            ))}
          </ul>
        )}
        {outcome.bad.length > 0 && (
          <ul className="went bad">
            {outcome.bad.slice(0, 6).map((x) => (
              <li key={x}>
                <Icon name="close" size={18} />
                <span>{x}</span>
              </li>
            ))}
          </ul>
        )}
        {job.after && happy && (
          <section className="asker said">
            <WhoFace who={job.who} size={40} />
            <p>
              <b>{s.known ? s.first : s.name}</b> {job.after}
            </p>
          </section>
        )}
        <div className="stack">
          {open.from === 'day' ? (
            <Key look="go" wide onClick={nextUp}>
              {last ? 'Call it a day' : 'Next one'}
            </Key>
          ) : (
            <>
              <Key look="go" wide onClick={leaveJob}>
                {open.from === 'lesson' ? 'Back to the lessons' : 'Back to the lab'}
              </Key>
              <Key wide onClick={again}>
                {job.id.includes('#') ? 'Another one' : 'Once more'}
              </Key>
            </>
          )}
          {lesson && (outcome.score < 80 || outcome.fatal) && open.from !== 'day' && (
            <Key wide icon="kb" onClick={() => (sound.key(), go('lesson', lesson.id))}>
              Read: {lesson.title}
            </Key>
          )}
        </div>
      </div>
    </div>
  );
}
