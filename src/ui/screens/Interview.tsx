import gsap from 'gsap';
import { useEffect, useMemo, useRef, useState } from 'react';
import { sound } from '../../audio/sound';
import { getState, go, setProgress, useApp } from '../../game/store';
import { STAR, STORIES, type Topic, questionsOf, storyDone, topicsOf } from '../../school/interview';
import { Key } from '../bits';
import { useInnerBack } from '../back';
import { Icon } from '../icons';

type Tab = 'cards' | 'stories';

/** Say it out loud, turn the card, be honest. And write down your own stories. */
export function Interview() {
  const { progress, param, pack } = useApp();
  const QUESTIONS = questionsOf(pack);
  const [tab, setTab] = useState<Tab>(param === 'stories' ? 'stories' : 'cards');
  const known = QUESTIONS.filter((c) => progress.interview[c.id] === 'got').length;
  const written = STORIES.filter((s) => storyDone(progress.stories[s.id])).length;
  return (
    <main className="page">
      <header className="page-top">
        <button type="button" className="round" aria-label="Back" onClick={() => (sound.key(), go('learn'))}>
          <Icon name="back" />
        </button>
        <h1>{pack?.own?.talk ?? 'Interview'}</h1>
        <span className="mono">{tab === 'cards' ? `${known} of ${QUESTIONS.length}` : `${written} of ${STORIES.length}`}</span>
      </header>
      <div className="tabs" role="tablist">
        <button type="button" role="tab" aria-selected={tab === 'cards'} onClick={() => (sound.key(), setTab('cards'))}>
          Questions
        </button>
        <button type="button" role="tab" aria-selected={tab === 'stories'} onClick={() => (sound.key(), setTab('stories'))}>
          Your stories
        </button>
      </div>
      {tab === 'cards' ? <Cards /> : <Stories />}
    </main>
  );
}

function Cards() {
  const { progress, pack } = useApp();
  const [topic, setTopic] = useState<Topic | null>(null);
  const [flipped, setFlipped] = useState(false);
  const [at, setAt] = useState(0);
  const card = useRef<HTMLDivElement>(null);
  // Cards you missed come first, then new ones, then the ones you know.
  const deck = useMemo(() => {
    const seen = getState().progress.interview;
    const weight = (id: string) => ({ again: 0, got: 2 })[seen[id] as 'again' | 'got'] ?? 1;
    return questionsOf(pack)
      .filter((c) => !topic || c.topic === topic).sort((a, b) => weight(a.id) - weight(b.id));
    // The order stays the same until you choose another topic.
  }, [topic, pack]);
  const c = deck[at % deck.length]!;

  const turn = (to: () => void) => {
    if (!card.current || matchMedia('(prefers-reduced-motion: reduce)').matches) return to();
    sound.whoosh();
    gsap
      .timeline()
      .to(card.current, { rotateY: 90, duration: 0.16, ease: 'power2.in' })
      .call(to)
      .fromTo(card.current, { rotateY: -90 }, { rotateY: 0, duration: 0.26, ease: 'back.out(1.5)' });
  };
  const rate = (r: 'got' | 'again') => {
    setProgress({ interview: { ...progress.interview, [c.id]: r } });
    if (r === 'got') sound.good();
    turn(() => {
      setFlipped(false);
      setAt(at + 1);
    });
  };

  return (
    <div className="page-body interview">
      <div className="topic-row">
        {[{ id: null, name: 'All' }, ...topicsOf(pack).filter((t) => questionsOf(pack).some((c) => c.topic === t.id))].map((t) => (
          <button key={t.name} type="button" aria-pressed={topic === t.id} onClick={() => (sound.key(), setTopic(t.id), setAt(0), setFlipped(false))}>
            {t.name}
          </button>
        ))}
      </div>
      <div ref={card} className={`flashcard${flipped ? ' back' : ''}`}>
        {!flipped ? (
          <>
            <h2>{c.q}</h2>
            <p>Answer out loud, as if somebody sat across from you. A minute is plenty.</p>
          </>
        ) : (
          <>
            <h3>{c.q}</h3>
            <p>A good answer covers:</p>
            <ul>
              {c.hits.map((h) => (
                <li key={h}>{h}</li>
              ))}
            </ul>
          </>
        )}
      </div>
      {!flipped ? (
        <Key look="go" wide onClick={() => turn(() => setFlipped(true))}>
          Turn the card
        </Key>
      ) : (
        <div className="row">
          <Key onClick={() => rate('again')}>Not yet</Key>
          <Key look="go" onClick={() => rate('got')}>
            I said that
          </Key>
        </div>
      )}
    </div>
  );
}

function Stories() {
  const { progress, pack } = useApp();
  const [open, setOpen] = useState<string | null>(null);
  const story = STORIES.find((s) => s.id === open);
  useInnerBack(() => {
    if (!open) return false;
    setOpen(null);
    return true;
  });
  if (story) return <Write key={story.id} id={story.id} q={story.q} idea={story.idea} onDone={() => setOpen(null)} />;
  return (
    <div className="page-body">
      <p className="lead">{pack?.own?.stories ?? 'Most interviews ask for stories. Write each one down once, in four parts, and you will never sit there with an empty head. Everything stays on this phone.'}</p>
      <ul className="mission-list on-page">
        {STORIES.map((s) => {
          const ok = storyDone(progress.stories[s.id]);
          return (
            <li key={s.id} className={ok ? 'done' : ''}>
              <button type="button" onClick={() => (sound.key(), setOpen(s.id))}>
                <i aria-hidden="true">{ok && <Icon name="check" size={16} />}</i>
                <b>{s.q}</b>
                <small>{progress.stories[s.id] && !ok ? 'begun' : ''}</small>
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

function Write({ id, q, idea, onDone }: { id: string; q: string; idea: string; onDone: () => void }) {
  const [text, setText] = useState(() => getState().progress.stories[id] ?? { s: '', t: '', a: '', r: '' });
  const save = useRef(text);
  save.current = text;
  // Every pause saves, and so does leaving.
  useEffect(() => {
    const t = setTimeout(() => setProgress({ stories: { ...getState().progress.stories, [id]: text } }), 600);
    return () => clearTimeout(t);
  }, [id, text]);
  useEffect(
    () => () => {
      if (Object.values(save.current).some((x) => x.trim())) setProgress({ stories: { ...getState().progress.stories, [id]: save.current } });
    },
    [id],
  );
  const words = Object.values(text).join(' ').split(/\s+/).filter(Boolean).length;
  return (
    <div className="page-body write">
      <h2>{q}</h2>
      <p>{idea}</p>
      {STAR.map((part) => (
        <label key={part.id}>
          <b>{part.name}</b>
          <small>{part.hint}</small>
          <textarea rows={part.id === 'a' ? 5 : 3} value={text[part.id]} onChange={(e) => setText({ ...text, [part.id]: e.target.value })} />
        </label>
      ))}
      <p className="quiet">
        {words} words. {words > 260 ? 'That is long. Spoken, about 200 words fill a minute and a half.' : 'Spoken, about 200 words fill a minute and a half.'}
      </p>
      <Key look="go" wide onClick={() => (storyDone(text) ? sound.good() : sound.key(), onDone())}>
        {storyDone(text) ? 'Done' : 'Save and go back'}
      </Key>
    </div>
  );
}
