'use client';

import { useState } from 'react';
import { abandonShift, applySettings, getState, pauseToHome, set, setProgress, useApp } from '../../game/store';
import { hasServer } from '../../game/api';
import { sound } from '../../audio/sound';
import { Key, SheetFrame } from '../bits';

const NAMES = { sound: 'Sound', music: 'Hold music', haptics: 'Vibration', share: 'Send scores to the scoreboard' } as const;

export function Menu() {
  const app = useApp();
  const [sure, setSure] = useState(false);
  const { settings } = app.progress;
  const close = () => (sound.key(), set({ sheet: null }));

  const toggle = (k: keyof typeof NAMES) => {
    sound.key();
    setProgress({ settings: { ...getState().progress.settings, [k]: !settings[k] } });
    applySettings();
  };

  return (
    <SheetFrame title="Break" onClose={close}>
      <h2>{app.shift ? 'Coffee break' : 'Settings'}</h2>
      <div className="toggles">
        {(Object.keys(NAMES) as (keyof typeof NAMES)[]).filter((k) => k !== 'share' || (hasServer() && app.progress.initials)).map((k) => (
          <button key={k} type="button" role="switch" aria-checked={settings[k]} className="toggle" onClick={() => toggle(k)}>
            <span>{NAMES[k]}</span>
            <i aria-hidden="true">
              <b>I</b>
              <b>O</b>
            </i>
          </button>
        ))}
      </div>
      {app.shift && (
        <div className="stack">
          <Key look="go" wide onClick={close}>
            Back to work
          </Key>
          <Key wide onClick={() => (sound.key(), pauseToHome())}>
            Save and go to the time card
          </Key>
          {sure ? (
            <Key look="warn" wide onClick={() => (sound.key(), abandonShift())}>
              Yes, throw this shift away
            </Key>
          ) : (
            <Key wide onClick={() => (sound.key(), setSure(true))}>
              Give up this shift
            </Key>
          )}
        </div>
      )}
      {!app.shift && (
        <Key look="go" wide onClick={close}>
          Done
        </Key>
      )}
    </SheetFrame>
  );
}
