import { useEffect, useMemo, useRef, useState } from 'react';
import { sound } from '../../audio/sound';
import { stage } from '../../game/stage';
import { type Answer, finishTest, go, useApp } from '../../game/store';
import { CARDS, COURSES, type Card, courseById } from '../../school';
import { Coins, Key } from '../bits';
import { Icon } from '../icons';
import { Ask } from '../school/Ask';
import { Cable } from './Lesson';

const mix = <T,>(items: readonly T[]) =>
  items
    .map((x) => [Math.random(), x] as const)
    .sort((a, b) => a[0] - b[0])
    .map((x) => x[1]);

interface Paper {
  title: string;
  line: string;
  minutes: number;
  pass: number;
  cards: Card[];
}

/** Pairs and sorting tell you on the way whether you are right, so they are no use in an exam. */
const EXAM = CARDS.filter((c) => c.question.t !== 'match' && c.question.t !== 'sort');

/** Everything up to job ready. The deep dives are extra, so no exam asks for them. */
const CORE = COURSES.filter((c) => c.stage < 5);
const CORE_CARDS = EXAM.filter((x) => CORE.some((c) => c.id === x.course));

/** The same number from every course, topped up at random. */
function spread(count: number): Card[] {
  const each = Math.floor(count / CORE.length);
  const first = CORE.flatMap((c) => mix(EXAM.filter((x) => x.course === c.id)).slice(0, each));
  const rest = mix(CORE_CARDS.filter((x) => !first.includes(x))).slice(0, count - first.length);
  return mix([...first, ...rest]);
}

export function paperOf(id: string): Paper | null {
  if (id === 'final') return { title: 'Full mock exam', line: '60 questions from everywhere, 60 minutes, no feedback until the end. 75% passes.', minutes: 60, pass: 75, cards: spread(60) };
  if (id === 'mock') return { title: 'Short mock exam', line: '20 questions from everywhere, 15 minutes. 75% passes.', minutes: 15, pass: 75, cards: spread(20) };
  if (id === 'place')
    return {
      title: 'Find your level',
      line: 'One question per course, from easy to hard. Guess nothing: if you do not know, pick anything and move on.',
      minutes: 0,
      pass: 101,
      cards: CORE.map((c) => mix(EXAM.filter((x) => x.course === c.id && x.question.t === 'pick'))[0]).filter((c): c is Card => !!c),
    };
  const course = courseById(id);
  return course ? { title: `${course.title}, the test`, line: 'Ten questions, no feedback until the end. 80% passes.', minutes: 0, pass: 80, cards: mix(EXAM.filter((x) => x.course === id)).slice(0, 10) } : null;
}

const clock = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

export function Test() {
  const { param } = useApp();
  const id = param ?? '';
  const [round, setRound] = useState(0);
  // A new round draws new questions.
  const paper = useMemo(() => paperOf(id), [id, round]); // eslint-disable-line react-hooks/exhaustive-deps
  const [at, setAt] = useState(-1);
  const [answers, setAnswers] = useState<Answer[]>([]);
  const [left, setLeft] = useState(0);
  const [result, setResult] = useState<{ percent: number; passed: boolean; coins: number } | null>(null);
  const sheet = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (paper) stage.world?.classroom.write(paper.title, '');
  }, [paper]);

  const finish = (all: Answer[]) => {
    if (!paper || result) return;
    // Whatever is left when the bell rings counts as wrong.
    const full = [...all, ...paper.cards.slice(all.length).map((c) => ({ card: c.id, right: false }))];
    const r = finishTest(id, full, paper.pass);
    setAnswers(full);
    setResult(r);
    sound.stamp();
    stage.world?.teach(r.passed || id === 'place' ? 'hop' : 'shake');
  };

  const latest = useRef({ answers, finish });
  latest.current = { answers, finish };
  useEffect(() => {
    if (at < 0 || !paper?.minutes || result) return;
    const end = performance.now() + paper.minutes * 60_000;
    setLeft(paper.minutes * 60);
    const t = setInterval(() => {
      const s = Math.max(0, Math.round((end - performance.now()) / 1000));
      setLeft(s);
      if (s === 0) latest.current.finish(latest.current.answers);
    }, 1000);
    return () => clearInterval(t);
  }, [at < 0, paper, !result]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    sheet.current?.scrollTo({ top: 0 });
  }, [at, result]);

  if (!paper) return null;
  const leave = () => (sound.key(), courseById(id) ? go('course', id) : go('learn'));

  if (result) {
    const wrong = paper.cards.filter((_, i) => !answers[i]?.right);
    const level = id === 'place' ? COURSES.find((c) => wrong.some((w) => w.course === c.id)) : null;
    const topics = COURSES.map((c) => {
      const mine = paper.cards.map((x, i) => ({ x, ok: !!answers[i]?.right })).filter(({ x }) => x.course === c.id);
      return { c, got: mine.filter((m) => m.ok).length, of: mine.length };
    }).filter((t) => t.of > 0);
    return (
      <main className="player">
        <div className="player-room" aria-hidden="true" />
        <div ref={sheet} className="player-sheet">
          <div className="finish">
            {id === 'place' ? (
              <>
                <h2>{level ? `Start with ${level.title}` : 'You know this already'}</h2>
                <p>{level ? 'Everything before it is still open, and a quick look never hurts.' : 'Take the full mock exam and see if it holds.'}</p>
              </>
            ) : (
              <>
                <p className={`grade ${result.passed ? 'meets' : 'improve'}`}>{result.passed ? 'Passed' : 'Not yet'}</p>
                <h2>{result.percent}%</h2>
                <p>{result.percent === 100 ? 'Not one mistake. Go and tell somebody.' : result.passed ? 'Have a look at the ones you missed, they are down here.' : `You need ${paper.pass}%. The missed ones are now at the top of your cards.`}</p>
              </>
            )}
            <Coins n={result.coins} plus />
            {topics.length > 1 && id !== 'place' && (
              <ul className="topics">
                {topics.map(({ c, got, of }) => (
                  <li key={c.id}>
                    <span>{c.title}</span>
                    <b className="mono">
                      {got}/{of}
                    </b>
                    <i className="bar" aria-hidden="true">
                      <i style={{ transform: `scaleX(${got / of})`, background: c.color }} />
                    </i>
                  </li>
                ))}
              </ul>
            )}
            {wrong.length > 0 && id !== 'place' && (
              <section className="missed">
                <h3>What you missed</h3>
                <ul>
                  {wrong.map(({ question: q, id: card, lesson }) => (
                    <li key={card}>
                      <b>{q.q}</b>
                      <p>{q.t === 'pick' ? `${q.options.find((o) => o.ok)!.text}. ${q.options.find((o) => o.ok)!.why}` : q.t === 'type' ? `${q.accept[0]}. ${q.why}` : q.t === 'order' ? `${q.items.join(', then ')}.` : q.why}</p>
                      <button type="button" className="text-link" onClick={() => (sound.key(), go('lesson', lesson))}>
                        Open the lesson
                      </button>
                    </li>
                  ))}
                </ul>
              </section>
            )}
            <div className="stack">
              {level && (
                <Key look="go" wide onClick={() => (sound.key(), go('course', level.id))}>
                  Open {level.title}
                </Key>
              )}
              {id !== 'place' && (
                <Key
                  look={result.passed ? 'plain' : 'go'}
                  wide
                  onClick={() => {
                    sound.key();
                    setResult(null);
                    setAnswers([]);
                    setAt(-1);
                    setRound(round + 1);
                  }}
                >
                  Try again with other questions
                </Key>
              )}
              <Key wide onClick={leave}>
                Done
              </Key>
            </div>
          </div>
        </div>
      </main>
    );
  }

  const card = paper.cards[at];
  return (
    <main className={`player${card ? ' more-room' : ''}`}>
      <header className="player-top">
        <button type="button" className="round" aria-label="Leave the test" onClick={leave}>
          <Icon name="close" />
        </button>
        {card && <Cable k={at / paper.cards.length} />}
        {card && paper.minutes > 0 && <span className={`timer mono${left < 60 ? ' hot' : ''}`}>{clock(left)}</span>}
      </header>
      <div className="player-room" aria-hidden="true" />
      <div ref={sheet} className="player-sheet">
        {!card ? (
          <div className="finish">
            <h2>{paper.title}</h2>
            <p>{paper.line}</p>
            <Key look="go" wide onClick={() => (sound.punch(), setAt(0))}>
              Begin
            </Key>
          </div>
        ) : (
          <div key={at} className="step">
            <p className="quiet">
              Question {at + 1} of {paper.cards.length}
            </p>
            <Ask
              question={card.question}
              done={false}
              onAnswer={(right) => {
                sound.key();
                const all = [...answers, { card: card.id, right }];
                setAnswers(all);
                if (all.length === paper.cards.length) finish(all);
                else setAt(at + 1);
              }}
            />
          </div>
        )}
      </div>
    </main>
  );
}
