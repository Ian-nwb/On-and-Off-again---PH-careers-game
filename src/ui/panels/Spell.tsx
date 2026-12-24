'use client';

import { useEffect, useState } from 'react';
import type { PersonId, Spelling } from '../../game/engine/types';
import { stage } from '../../game/stage';
import { act, haptic } from '../../game/store';
import { sound } from '../../audio/sound';
import { Key } from '../bits';

const HEX = '0123456789ABCDEF'.split('');

/** The caller spells something out. You write down what they meant. */
export function SpellPad({ spell, voice, who }: { spell: Spelling; voice: number; who: PersonId }) {
  const [typed, setTyped] = useState('');
  const at = Math.min(typed.length, spell.lines.length - 1);

  useEffect(() => {
    if (typed.length >= spell.lines.length) return;
    const text = spell.lines[typed.length]!;
    stage.world?.talk(who, 0.5 + text.length * 0.03);
    const timers = Array.from({ length: Math.min(6, 2 + Math.floor(text.length / 5)) }, (_, i) => setTimeout(() => sound.blip(voice), i * 75));
    return () => timers.forEach(clearTimeout);
  }, [typed.length, spell.lines, voice, who]);

  const enter = (ch: string) => {
    sound.key();
    haptic(8);
    const next = (typed + ch).slice(0, spell.answer.length);
    setTyped(next);
    if (next.length === spell.answer.length) {
      setTimeout(() => {
        act({ t: 'spell', text: next });
        setTyped('');
      }, 350);
    }
  };

  return (
    <div className="spell">
      <h3>{spell.label}</h3>
      <p className="spell-line" aria-live="polite" key={at}>
        {spell.lines[at]}
      </p>
      <div className="spell-slots" aria-label={`Typed so far: ${typed || 'nothing'}`}>
        {spell.answer.split('').map((_, i) => (
          <span key={i} className={i === typed.length ? 'next' : ''}>
            {typed[i] ?? ''}
          </span>
        ))}
      </div>
      <div className="hexpad">
        {HEX.map((ch) => (
          <Key key={ch} onClick={() => enter(ch)}>
            {ch}
          </Key>
        ))}
      </div>
      <Key
        look="soft"
        wide
        onClick={() => {
          sound.key();
          setTyped(typed.slice(0, -1));
        }}
        disabled={!typed}
      >
        Take back the last one
      </Key>
    </div>
  );
}
