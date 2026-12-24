import { useState } from 'react';
import { sound } from '../../audio/sound';
import type { Settings } from '../../game/progress';
import { abandonShift, applySettings, getState, go, pauseToHome, set, setProgress, startTour, useApp } from '../../game/store';
import { dropWork, pauseWork } from '../../game/work';
import { Key, SheetFrame } from '../bits';
import { TIMES, askFirst, canRemind, plan } from '../remind';

const SWITCHES = { sound: 'Sound', music: 'Hold music', haptics: 'Vibration', light: 'Light graphics' } as const;
const SIZES: { id: Settings['text']; name: string }[] = [
  { id: 'm', name: 'Normal' },
  { id: 'l', name: 'Large' },
  { id: 'xl', name: 'Huge' },
];

export function Menu() {
  const app = useApp();
  const [sure, setSure] = useState(false);
  const [refused, setRefused] = useState(false);
  const { settings } = app.progress;
  const busy = !!app.shift || !!app.day;
  const close = () => (sound.key(), set({ sheet: null }));
  const change = (patch: Partial<Settings>) => {
    sound.key();
    setProgress({ settings: { ...getState().progress.settings, ...patch } });
    applySettings();
  };

  const remind = async (time: string) => {
    if (time && !(await askFirst())) return setRefused(true);
    setRefused(false);
    change({ remind: time });
    void plan(getState().progress);
  };

  return (
    <SheetFrame title={busy ? 'Coffee break' : 'Settings'} onClose={close} tall={!busy}>
      <h2>{busy ? 'Coffee break' : 'Settings'}</h2>
      {busy && (
        <div className="stack">
          <Key look="go" wide onClick={close}>
            Back to work
          </Key>
          <Key wide onClick={() => (sound.key(), app.day ? pauseWork() : pauseToHome())}>
            Save and go to the time card
          </Key>
          {sure ? (
            <Key look="warn" wide onClick={() => (sound.key(), app.day ? dropWork() : abandonShift())}>
              Yes, throw this {app.day ? 'day' : 'shift'} away
            </Key>
          ) : (
            <Key wide onClick={() => (sound.key(), setSure(true))}>
              Give up this {app.day ? 'day' : 'shift'}
            </Key>
          )}
        </div>
      )}
      <div className="toggles">
        {(Object.keys(SWITCHES) as (keyof typeof SWITCHES)[]).map((k) => (
          <button key={k} type="button" role="switch" aria-checked={settings[k]} className="toggle" onClick={() => change({ [k]: !settings[k] })}>
            <span>
              {SWITCHES[k]}
              {k === 'light' && <small>Turn on if the phone gets warm or slow</small>}
            </span>
            <i aria-hidden="true">
              <b>I</b>
              <b>O</b>
            </i>
          </button>
        ))}
      </div>
      <div className="sizes" role="radiogroup" aria-label="Text size">
        <span>Text size</span>
        {SIZES.map((s) => (
          <button key={s.id} type="button" role="radio" aria-checked={settings.text === s.id} className={s.id} onClick={() => change({ text: s.id })}>
            {s.name}
          </button>
        ))}
      </div>
      {!busy && canRemind() && (
        <div className="sizes times" role="radiogroup" aria-label="Daily reminder">
          <span>
            Remind me
            <small>{refused ? 'Android said no. You can allow it in the settings of your phone.' : 'Only on days when you have not been here'}</small>
          </span>
          {['', ...TIMES].map((t) => (
            <button key={t} type="button" role="radio" aria-checked={settings.remind === t} onClick={() => void remind(t)}>
              {t || 'Never'}
            </button>
          ))}
        </div>
      )}
      {!busy && (
        <div className="stack">
          <Key wide icon="floors" onClick={() => (sound.key(), go('careers'))}>
            Another career
          </Key>
          <Key wide icon="play" onClick={() => (sound.key(), startTour())}>
            Play the tutorial again
          </Key>
          <Key wide icon="storage" onClick={() => (sound.key(), set({ sheet: { kind: 'backup' } }))}>
            Back up or restore
          </Key>
          <Key look="go" wide onClick={close}>
            Done
          </Key>
        </div>
      )}
    </SheetFrame>
  );
}
