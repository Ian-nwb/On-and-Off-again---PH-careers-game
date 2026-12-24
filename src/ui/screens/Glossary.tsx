import { useMemo, useState } from 'react';
import { sound } from '../../audio/sound';
import { go } from '../../game/store';
import { LESSONS } from '../../school';
import { Icon } from '../icons';

const WORDS = [...new Map(LESSONS.flatMap((l) => l.steps.flatMap((s) => (s.t === 'words' ? s.words.map(([word, meaning]) => [word.toLowerCase(), { word, meaning, lesson: l }] as const) : []))))].map(([, w]) => w).sort((a, b) => a.word.localeCompare(b.word));

/** Every word from every lesson, for the moment somebody says one in a meeting. */
export function Glossary() {
  const [find, setFind] = useState('');
  const list = useMemo(() => {
    const f = find.trim().toLowerCase();
    if (!f) return WORDS;
    const starts = WORDS.filter((w) => w.word.toLowerCase().startsWith(f));
    return [...starts, ...WORDS.filter((w) => !starts.includes(w) && (w.word.toLowerCase().includes(f) || w.meaning.toLowerCase().includes(f)))];
  }, [find]);
  return (
    <main className="page">
      <header className="page-top">
        <button type="button" className="round" aria-label="Back" onClick={() => (sound.key(), go('learn'))}>
          <Icon name="back" />
        </button>
        <h1>Word list</h1>
        <span className="mono">{WORDS.length}</span>
      </header>
      <label className="search">
        <Icon name="search" size={20} />
        <input value={find} onChange={(e) => setFind(e.target.value)} placeholder="Find a word" aria-label="Find a word" autoCapitalize="none" autoCorrect="off" spellCheck={false} />
      </label>
      <div className="page-body">
        <ul className="glossary">
          {list.map((w) => (
            <li key={w.word}>
              <b>{w.word}</b>
              <p>{w.meaning}</p>
              <button type="button" className="text-link" onClick={() => (sound.key(), go('lesson', w.lesson.id))}>
                {w.lesson.title}
              </button>
            </li>
          ))}
        </ul>
        {!list.length && <p className="lead">Nothing with "{find}". Try fewer letters.</p>}
      </div>
    </main>
  );
}
