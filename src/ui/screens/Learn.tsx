import { useEffect } from 'react';
import { sound } from '../../audio/sound';
import { dueCards } from '../../game/cards';
import { PLAN, PLAN_REWARD, today } from '../../game/days';
import { stage } from '../../game/stage';
import { go, useApp } from '../../game/store';
import { type Course as CourseType, cardById, courseById, courseOf, minutesOf, nextLesson, school } from '../../school';
import { examId } from '../../school/exams';
import { Crossroad } from '../Crossroad';
import { Coins, Key, Stars } from '../bits';
import { Icon } from '../icons';
import { Thing } from '../school/Thing';
import { Purse } from '../Tabs';

function Row({ course }: { course: CourseType }) {
  const { progress } = useApp();
  const done = course.lessons.filter((l) => progress.lessons[l.id]).length;
  const test = progress.tests[course.id];
  return (
    <li>
      <button type="button" onClick={() => (sound.key(), go('course', course.id))}>
        <Thing id={course.thing} size={42} />
        <span>
          <b>{course.title}</b>
          <small>{course.line}</small>
          <i className="bar" aria-hidden="true">
            <i style={{ transform: `scaleX(${done / course.lessons.length})`, background: course.color }} />
          </i>
        </span>
        <span className="tally mono">
          {test?.passed ? <Icon name="shield" size={22} /> : null}
          {done}/{course.lessons.length}
        </span>
      </button>
    </li>
  );
}

/** From zero to job ready, in one long list. */
export function Learn() {
  const { progress, pack } = useApp();
  const here = school();
  const support = here.id === 'support';
  const next = nextLesson(progress.lessons);
  const done = here.lessons.filter((l) => progress.lessons[l.id]).length;
  const due = dueCards(progress.cards, (id) => !!cardById(id)).length;
  const log = progress.days[today()] ?? {};
  const listDone = PLAN.every((p) => log[p.what]);
  const doing = { lesson: () => (next ? go('lesson', next.id) : go('cards')), cards: () => go('cards'), shift: () => go('home') };

  useEffect(() => {
    stage.world?.classroom.write(done ? (next?.title ?? 'You know it all') : (pack?.own?.path ?? 'From zero to job ready'), done ? `${done} of ${here.lessons.length} lessons` : `${here.lessons.length} lessons`);
  }, [done, next, here]);

  return (
    <main className="hub learn">
      <header className="hub-top">
        <h1>Learn</h1>
        <Purse />
      </header>
      <div className="hub-paper binder">
        {next ? (
          <button type="button" className="next-up" style={{ '--c': courseOf(next.id).color } as React.CSSProperties} onClick={() => (sound.punch(), go('lesson', next.id))}>
            <Thing id={courseOf(next.id).thing} size={56} />
            <span>
              <small>{done ? 'Next lesson' : 'Start here, no knowledge needed'}</small>
              <b>{next.title}</b>
              <small>
                {courseOf(next.id).title}, about {minutesOf(next)} minutes
              </small>
            </span>
            <Icon name="play" size={26} />
          </button>
        ) : (
          <p className="lead">You finished every lesson. The cards keep it that way.</p>
        )}
        {done === 0 && !progress.tests[examId('place')] && (
          <button type="button" className="text-link" onClick={() => (sound.key(), go('test', examId('place')))}>
            I know a few things already. Find my level
          </button>
        )}

        <section className="today" aria-label="Today">
          <h2>
            Today {listDone ? <Icon name="check" size={20} /> : <Coins n={PLAN_REWARD} plus />}
          </h2>
          <ul>
            {PLAN.map((p) => {
              const ok = !!log[p.what];
              return (
                <li key={p.what} className={ok ? 'done' : ''}>
                  <button type="button" onClick={() => (sound.key(), doing[p.what as keyof typeof doing]())}>
                    <i aria-hidden="true">{ok && <Icon name="check" size={16} />}</i>
                    <b>{p.title}</b>
                    <small>{p.what === 'cards' && due ? `${due} waiting` : p.line}</small>
                  </button>
                </li>
              );
            })}
          </ul>
        </section>

        {here.stages.map((s, i) => (
          <section key={s.name} className="stage-list">
            <h2>
              <span className="mono">{i}</span> {s.name}
            </h2>
            <p className="quiet">{s.line}</p>
            {pack?.roads?.stage === i && <Crossroad pack={pack} />}
            <ul className="courses">
              {here.courses.filter((c) => c.stage === i).map((c) => (
                <Row key={c.id} course={c} />
              ))}
            </ul>
          </section>
        ))}

        <section className="stage-list">
          <h2>Exams</h2>
          <div className="row even">
            <Key icon="clock" onClick={() => (sound.key(), go('test', examId('mock')))}>
              Short, 20 questions
            </Key>
            <Key icon="shield" onClick={() => (sound.key(), go('test', examId('final')))}>
              Full, 60 questions
            </Key>
          </div>
        </section>
        <section className="stage-list">
          <h2>Look things up</h2>
          <div className="stack">
            {support ? (
              <>
                <Key look="soft" wide icon="kb" onClick={() => (sound.key(), go('runbook'))}>
                  Runbook: fixes, cases and skills
                </Key>
                <Key look="soft" wide icon="shield" onClick={() => (sound.key(), go('tesda'))}>
                  The TESDA list
                </Key>
              </>
            ) : (
              <Key look="soft" wide icon="kb" onClick={() => (sound.key(), go('cheats'))}>
                Cheat sheets
              </Key>
            )}
            <Key look="soft" wide icon="search" onClick={() => (sound.key(), go('glossary'))}>
              Word list
            </Key>
            <Key look="soft" wide icon="mic" onClick={() => (sound.key(), go('interview'))}>
              {pack?.own?.talk ?? 'Interview practice'}
            </Key>
          </div>
        </section>
        <p className="quiet center">{here.cards.length} questions in here. No, you do not have to know them today.</p>
      </div>
    </main>
  );
}

/** One course: its lessons, and a test at the end. */
export function Course() {
  const { param, progress } = useApp();
  const course = courseById(param);
  useEffect(() => {
    if (course) stage.world?.classroom.write(course.title, school().stages[course.stage]?.name ?? '');
  }, [course]);
  if (!course) return null;
  const done = course.lessons.filter((l) => progress.lessons[l.id]).length;
  const upNext = course.lessons.find((l) => !progress.lessons[l.id]);
  const test = progress.tests[course.id];
  return (
    <main className="hub learn">
      <header className="hub-top">
        <button type="button" className="round" aria-label="All courses" onClick={() => (sound.key(), go('learn'))}>
          <Icon name="back" />
        </button>
        <Purse />
      </header>
      <div className="hub-paper binder" style={{ '--c': course.color } as React.CSSProperties}>
        <div className="course-head">
          <Thing id={course.thing} size={60} />
          <div>
            <h1>{course.title}</h1>
            <p>{course.line}</p>
          </div>
        </div>
        <ol className="lessons">
          {course.lessons.map((l, i) => {
            const got = progress.lessons[l.id];
            return (
              <li key={l.id} className={got ? 'done' : l === upNext ? 'next' : ''}>
                <button type="button" onClick={() => (sound.key(), go('lesson', l.id))}>
                  <i className="mono" aria-hidden="true">
                    {got ? <Icon name="check" size={18} /> : i + 1}
                  </i>
                  <span>
                    <b>{l.title}</b>
                    <small>{got ? `You can ${l.goal}` : `${minutesOf(l)} min. Afterwards you can ${l.goal}`}</small>
                  </span>
                  {got && <Stars value={got.stars} of={3} size={14} />}
                </button>
              </li>
            );
          })}
        </ol>
        <section className={`course-test${test?.passed ? ' passed' : ''}`}>
          <Icon name="shield" size={34} />
          <div>
            <b>{test?.passed ? 'Certified' : 'Course test'}</b>
            <p>{test ? `Your best: ${test.best}%. ${test.passed ? 'It hangs in the You tab.' : 'You need 80%.'}` : done === course.lessons.length ? 'You are ready for it. 80% passes.' : 'Ten questions, 80% passes. Best after the lessons, but nobody stops you.'}</p>
          </div>
          <Key look={done === course.lessons.length && !test?.passed ? 'go' : 'plain'} onClick={() => (sound.key(), go('test', course.id))}>
            {test ? 'Again' : 'Take it'}
          </Key>
        </section>
      </div>
    </main>
  );
}
