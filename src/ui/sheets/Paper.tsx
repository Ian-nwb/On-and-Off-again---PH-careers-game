import { sound } from '../../audio/sound';
import { COMPANY, careerMeta } from '../../careers';
import { speakerOf } from '../../careers/cast';
import { set, useApp } from '../../game/store';
import { courseById } from '../../school';
import { Signature } from '../Badge';
import { Key, SheetFrame, Wires } from '../bits';

const DAY = 86_400_000;

/** A certificate for the wall. It says clearly what it is, and what it is not. */
export function Paper({ id }: { id: string }) {
  const { progress, pack } = useApp();
  const course = courseById(id);
  const test = progress.tests[id];
  if (!course || !test) return null;
  const support = progress.career === 'support';
  const meta = careerMeta(progress.career);
  const mentor = support ? null : speakerOf(meta.mentor);
  const close = () => (sound.key(), set({ sheet: null }));
  // Days are counted in local time, so read them back at noon.
  const date = new Date(test.day * DAY + DAY / 2).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
  return (
    <SheetFrame title={course.title} onClose={close} className="paper-sheet">
      <article className="certificate">
        <Wires />
        <small>
          {COMPANY}, {meta.dept}
        </small>
        <h2>{course.title}</h2>
        <p>
          passed with <b>{test.best}%</b>
          <br />
          on {date}
        </p>
        <ul>
          {course.lessons.slice(0, 5).map((l) => (
            <li key={l.id}>can {l.goal}</li>
          ))}
        </ul>
        <footer>
          <span>
            <span className="signed-text">{mentor?.first ?? 'Mags'}</span>
            <small>{mentor?.role ?? 'Service desk'}</small>
          </span>
          <span>
            <Signature value={progress.signature || 'text:You'} />
            <small>That is you</small>
          </span>
        </footer>
        <Wires />
      </article>
      <p className="quiet">A certificate from a game. {pack?.own ? pack.own.paper : 'It shows you what you know, but do not put it into your resume.'} {pack?.own ? '' : support ? 'Which ones count there is in the course "Getting the job".' : 'What counts there is in the course "Getting hired".'}</p>
      <Key look="go" wide onClick={close}>
        Back on the wall
      </Key>
    </SheetFrame>
  );
}
