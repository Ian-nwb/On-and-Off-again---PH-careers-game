import { useMemo, useState } from 'react';
import { sound } from '../../audio/sound';
import { type Score, readiness, resumeLines, scores, verdict } from '../../game/ready';
import { go, toast, useApp } from '../../game/store';
import { careerMeta } from '../../careers';
import { offerDue } from '../../game/ladder';
import { school } from '../../school';
import { examId } from '../../school/exams';
import { STORIES, storyDone } from '../../school/interview';
import { Key } from '../bits';
import { copyText } from '../copy';
import { Icon } from '../icons';
import { Dial } from './You';

const PARTS: { id: 'lessons' | 'test' | 'cards' | 'practice'; name: string }[] = [
  { id: 'lessons', name: 'Lessons' },
  { id: 'test', name: 'Tests' },
  { id: 'cards', name: 'Still in your head' },
  { id: 'practice', name: 'Done with your hands' },
];

function Row({ score, open, onOpen }: { score: Score; open: boolean; onOpen: () => void }) {
  const { area, total } = score;
  const percent = Math.round(total * 100);
  return (
    <li>
      <button type="button" aria-expanded={open} onClick={onOpen}>
        <span>
          <b>{area.name}</b>
          <small>{area.ad}</small>
        </span>
        <b className="mono">{percent}%</b>
        <i className="bar" aria-hidden="true">
          <i style={{ transform: `scaleX(${total})` }} />
        </i>
      </button>
      {open && (
        <div className="area-more">
          <ul>
            {PARTS.map((p) => (
              <li key={p.id}>
                <span>{p.name}</span>
                <i className="bar" aria-hidden="true">
                  <i style={{ transform: `scaleX(${score[p.id]})` }} />
                </i>
              </li>
            ))}
          </ul>
          {area.courses.map((id) => (
            <Key key={id} look="soft" wide icon="kb" onClick={() => (sound.key(), go('course', id))}>
              {school().courses.find((c) => c.id === id)?.title}
            </Key>
          ))}
          <Key look="soft" wide icon="bench" onClick={() => (sound.key(), go(area.go.screen, area.go.param ?? null))}>
            {area.go.text}
          </Key>
        </div>
      )}
    </li>
  );
}

/** What a job ad would say about you today. */
export function Ready() {
  const { progress, pack } = useApp();
  const [open, setOpen] = useState<string | null>(null);
  const list = useMemo(() => scores(progress, pack), [progress, pack]);
  const percent = readiness(list);
  const words = verdict(percent, pack);
  const own = pack?.own;
  const lines = resumeLines(progress, pack);
  const got = Object.values(progress.interview).filter((x) => x === 'got').length;
  const stories = STORIES.filter((s) => storyDone(progress.stories[s.id])).length;
  const causes = Object.values(progress.tickets).filter((t) => t.stars >= 3).length;
  const good = pack ? pack.practice.flatMap((s) => s.jobs).filter((j) => (progress.jobs[j.id]?.stars ?? 0) >= 4).length : 0;
  const talk = [
    { ok: got >= 25, text: `${own?.answers ?? 'Know 25 interview answers'} (${Math.min(25, got)})`, tap: () => go('interview') },
    { ok: stories >= 4, text: `Write 4 stories of your own (${Math.min(4, stories)})`, tap: () => go('interview', 'stories') },
  ];
  const before: { ok: boolean; text: string; tap: () => void }[] = pack
    ? [
        { ok: good >= 12, text: `Do 12 exercises with four stars (${Math.min(12, good)})`, tap: () => go('lab') },
        { ok: !!progress.signed[pack.id] || offerDue(progress, pack.id), text: `Finish the trial week in ${careerMeta(pack.id).dept}`, tap: () => go('home') },
        { ok: !!progress.tests[examId('final')]?.passed, text: 'Pass the full exam', tap: () => go('test', examId('final')) },
        ...talk,
      ]
    : [
    { ok: causes >= 20, text: `Solve 20 different causes (${Math.min(20, causes)})`, tap: () => go('home') },
    { ok: progress.builds.alone > 0, text: 'Build a PC from memory', tap: () => go('build', 'alone') },
    { ok: !!progress.tests.final?.passed, text: 'Pass the full exam', tap: () => go('test', 'final') },
        ...talk,
      ];
  const copy = async () => {
    sound.key();
    if (await copyText(lines.map((l) => `- ${l}`).join('\n'))) toast('Copied', own?.copied ?? 'Paste it into your resume, and make it sound like you.', 'good');
    else toast('Could not copy that', 'Hold your finger on the text and copy it by hand.', 'bad');
  };

  return (
    <main className="page">
      <header className="page-top">
        <button type="button" className="round" aria-label="Back" onClick={() => (sound.key(), go('you'))}>
          <Icon name="back" />
        </button>
        <h1>{own?.ready ?? 'Ready?'}</h1>
      </header>
      <div className="page-body ready">
        <div className="ready-head">
          <Dial percent={percent} size={124} />
          <div>
            <h2>{words.title}</h2>
            <p>{words.line}</p>
          </div>
        </div>
        <ul className="skills">
          {list.map((s) => (
            <Row key={s.area.id} score={s} open={open === s.area.id} onOpen={() => (sound.key(), setOpen(open === s.area.id ? null : s.area.id))} />
          ))}
        </ul>

        <section>
          <h2>{own?.before ?? 'Before you send the first application'}</h2>
          <ul className="mission-list on-page">
            {before.map((b) => (
              <li key={b.text} className={b.ok ? 'done' : ''}>
                <button type="button" onClick={() => (sound.key(), b.tap())}>
                  <i aria-hidden="true">{b.ok && <Icon name="check" size={16} />}</i>
                  <b>{b.text}</b>
                  <Icon name="play" size={16} />
                </button>
              </li>
            ))}
          </ul>
        </section>

        <section>
          <h2>{own?.lines ?? 'Lines for your resume'}</h2>
          {lines.length ? (
            <>
              <p>{own?.linesNote ?? 'These are true, and they say "simulated" where it was. Keep it that way. Honest sounds stronger than you think, and somebody will ask.'}</p>
              <ul className="cv">
                {lines.map((l) => (
                  <li key={l}>{l}</li>
                ))}
              </ul>
              <Key wide icon="share" onClick={() => void copy()}>
                Copy the lines
              </Key>
            </>
          ) : (
            <p>{own ? own.linesNone : pack ? 'After ten lessons or fifteen jobs, sentences appear here that you can put into your resume.' : 'After ten lessons, ten tickets or eight missions, sentences appear here that you can put into your resume.'}</p>
          )}
        </section>
        <p className="quiet">{own?.quiet ?? 'This number counts what you did in here. No game can promise you a job, but everything in it is what the ads ask for.'} {pack?.real ?? 'Add something real as soon as you can: an old PC to take apart, a home lab, a neighbour with a printer.'}</p>
      </div>
    </main>
  );
}
