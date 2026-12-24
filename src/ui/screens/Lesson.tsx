import gsap from 'gsap';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { sound } from '../../audio/sound';
import { stage } from '../../game/stage';
import { type Answer, finishLesson, go, haptic, startDrill, useApp } from '../../game/store';
import { jobById } from '../../careers';
import { practise } from '../../game/work';
import { type Step, cardId, courseOf, isQuestion, lessonById, nextLesson } from '../../school';
import { Coins, Key } from '../bits';
import { MentorFace } from '../Face';
import { Icon, Star } from '../icons';
import { Ask } from '../school/Ask';
import { Flow } from '../school/Flow';
import { Parts, Read, Talking, Words } from '../school/Steps';

interface Run {
  at: number;
  answers: Answer[];
  /** Questions to ask once more, because the first answer was wrong. */
  again: Step[];
}
/** Lessons remember where you stopped until the app is closed. */
const bookmarks = new Map<string, Run>();

const YES = ['Right.', 'Exactly.', 'Yes.', 'You got it.', 'That is it.'];
const NO = ['Not quite.', 'Close, but no.', 'Not this time.', 'Hm, no.'];
const any = (list: string[]) => list[Math.floor(Math.random() * list.length)]!;

/** The bar on top is a network cable that fills up. */
export function Cable({ k }: { k: number }) {
  return (
    <div className="cable" role="progressbar" aria-valuenow={Math.round(k * 100)} aria-valuemin={0} aria-valuemax={100}>
      <i style={{ transform: `scaleX(${Math.max(0.02, k)})` }}>
        {['wo', 'o', 'wg', 'b', 'wb', 'g', 'wn', 'n'].map((w) => (
          <b key={w} className={w} />
        ))}
      </i>
    </div>
  );
}

export function Tray({ right, why, solution, onNext, last }: { right: boolean; why: string; solution?: string; onNext: () => void; last?: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const [word] = useState(() => any(right ? YES : NO));
  useLayoutEffect(() => {
    if (!ref.current || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    gsap.from(ref.current, { yPercent: 100, duration: 0.28, ease: 'back.out(1.3)' });
  }, []);
  return (
    <div ref={ref} className={`tray ${right ? 'yes' : 'no'}`} role="status">
      <div className="tray-text">
        <MentorFace size={38} />
        <div>
          <b>{word}</b>
          {solution && <p className="solution">{solution}</p>}
          <p>{why}</p>
        </div>
      </div>
      <Key look={right ? 'go' : 'ink'} wide onClick={() => (sound.key(), onNext())}>
        {last ? 'Finish' : 'Continue'}
      </Key>
    </div>
  );
}

/** Somebody at the board, one thing at a time, and nothing you got wrong is dropped. */
export function Lesson() {
  const { param, progress } = useApp();
  const lesson = lessonById(param);
  const [run, setRun] = useState<Run>(() => bookmarks.get(param ?? '') ?? { at: 0, answers: [], again: [] });
  const [verdict, setVerdict] = useState<{ right: boolean; why: string; solution?: string } | null>(null);
  const [result, setResult] = useState<{ stars: number; coins: number } | null>(null);
  const sheet = useRef<HTMLDivElement>(null);
  const steps = lesson ? [...lesson.steps, ...run.again] : [];
  const step = steps[run.at];
  const repeat = !!lesson && run.at >= lesson.steps.length;

  useEffect(() => {
    if (lesson) stage.world?.classroom.write(lesson.title, courseOf(lesson.id).title);
  }, [lesson]);
  useEffect(() => {
    if (lesson && !result) bookmarks.set(lesson.id, run);
  }, [lesson, run, result]);
  useLayoutEffect(() => {
    const el = sheet.current;
    if (!el) return;
    el.scrollTo({ top: 0 });
    if (step?.t === 'read') stage.world?.teach(1.6);
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const t = gsap.fromTo(el.firstElementChild, { x: 34, opacity: 0 }, { x: 0, opacity: 1, duration: 0.3, ease: 'power3.out', clearProps: 'transform,opacity' });
    return () => void t.kill();
  }, [run.at, step?.t, result]);

  if (!lesson) return null;
  const course = courseOf(lesson.id);

  const forward = (next: Run) => {
    setVerdict(null);
    const total = lesson.steps.length + next.again.length;
    if (next.at < total) return setRun(next);
    bookmarks.delete(lesson.id);
    setRun(next);
    const r = finishLesson(lesson.id, next.answers);
    setResult(r);
    sound.stamp();
    haptic([30, 40, 60]);
    stage.world?.teach('hop');
  };
  const answer = (right: boolean, why: string, solution?: string) => {
    if (right) sound.good();
    else sound.bad();
    haptic(right ? 18 : [40, 50, 40]);
    stage.world?.teach(right ? 'hop' : 'shake');
    setVerdict({ right, why, solution });
  };
  const next = () => {
    if (!verdict || !step || !isQuestion(step)) return;
    forward({
      at: run.at + 1,
      // Only the first try counts. The second one is there to learn from.
      answers: repeat ? run.answers : [...run.answers, { card: cardId(step), right: verdict.right }],
      again: verdict.right ? run.again : [...run.again, step],
    });
  };
  const simply = () => forward({ ...run, at: run.at + 1 });

  if (result) {
    const after = nextLesson(progress.lessons);
    return (
      <main className="player">
        <div className="player-room" aria-hidden="true" />
        <div ref={sheet} className="player-sheet">
          <div className="finish">
            <div className="big-stars" role="img" aria-label={`${result.stars} of 3 stars`}>
              {[1, 2, 3].map((n) => (
                <span key={n} style={{ animationDelay: `${0.15 + n * 0.16}s` }}>
                  <Star on={n <= result.stars} size={n === 2 ? 72 : 56} />
                </span>
              ))}
            </div>
            <h2>{lesson.title}</h2>
            <p>Now you can {lesson.goal}.</p>
            <Coins n={result.coins} plus />
            {lesson.ask && (
              <section className="ask-later">
                <h3>They may ask you this</h3>
                <p>
                  <b>{lesson.ask.q}</b>
                </p>
                <ul className="points">
                  {lesson.ask.hits.map((h) => (
                    <li key={h}>{h}</li>
                  ))}
                </ul>
              </section>
            )}
            <div className="stack">
              {lesson.then?.job && jobById(lesson.then.job) && (
                <Key wide icon="play" onClick={() => practise(lesson.then!.job!, 'lesson')}>
                  Try it: {jobById(lesson.then.job)!.title}
                </Key>
              )}
              {lesson.then?.drill && progress.career === 'support' && (
                <Key wide icon="phone" onClick={() => startDrill(lesson.then!.drill!)}>
                  Try it on a real ticket
                </Key>
              )}
              {lesson.then?.mission && (
                <Key wide icon="terminal" onClick={() => (sound.key(), go('console', lesson.then!.mission!))}>
                  Try it in the lab
                </Key>
              )}
              {lesson.then?.build && (
                <Key wide icon="hammer" onClick={() => (sound.key(), go('build', lesson.then!.build!))}>
                  {lesson.then.build.startsWith('case:') ? 'Repair a broken PC' : 'Build a PC with your own hands'}
                </Key>
              )}
              {lesson.then?.game && (
                <Key wide icon="play" onClick={() => (sound.key(), go('game', lesson.then!.game!))}>
                  Make a game of it
                </Key>
              )}
              {after && (
                <Key look="go" wide onClick={() => (sound.key(), setResult(null), setRun({ at: 0, answers: [], again: [] }), go('lesson', after.id))}>
                  Next: {after.title}
                </Key>
              )}
              <Key wide onClick={() => (sound.key(), go('course', course.id))}>
                Back to {course.title}
              </Key>
            </div>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className={`player${step?.t === 'type' || step?.t === 'flow' || step?.t === 'talk' ? ' more-room' : ''}`}>
      <header className="player-top">
        <button type="button" className="round" aria-label="Leave the lesson" onClick={() => (sound.key(), go('course', course.id))}>
          <Icon name="close" />
        </button>
        <Cable k={run.at / steps.length} />
      </header>
      <div className="player-room" aria-hidden="true" />
      <div ref={sheet} className={`player-sheet${verdict ? ' answered' : ''}`}>
        <div key={run.at} className="step">
          {repeat && <p className="again">Once more, because it was not right before.</p>}
          {step?.t === 'read' && <Read step={step} onDone={simply} />}
          {step?.t === 'words' && <Words step={step} onDone={simply} />}
          {step?.t === 'parts' && <Parts step={step} onDone={simply} />}
          {step?.t === 'flow' && (
            <div className="read">
              <h2>{step.title}</h2>
              <Flow scene={step.scene} onDone={simply} />
            </div>
          )}
          {step?.t === 'talk' && <Talking step={step} onDone={(good) => forward({ ...run, at: run.at + 1, answers: [...run.answers, { card: '', right: good }] })} />}
          {step && isQuestion(step) && <Ask question={step} done={!!verdict} onAnswer={answer} />}
        </div>
      </div>
      {verdict && <Tray {...verdict} onNext={next} last={verdict.right && run.at === steps.length - 1} />}
    </main>
  );
}
