import { useEffect, useState } from 'react';
import { sound } from '../../audio/sound';
import { exportProgress, importProgress } from '../../game/progress';
import { restore, set, toast, useApp } from '../../game/store';
import { Key, SheetFrame } from '../bits';

/** No account, so this is how progress moves to a new phone: as one long text. */
export function Backup() {
  const { progress } = useApp();
  const [code, setCode] = useState('');
  const [pasted, setPasted] = useState('');
  const [wrong, setWrong] = useState(false);
  const close = () => (sound.key(), set({ sheet: null }));

  useEffect(() => {
    let stale = false;
    void exportProgress(progress).then((c) => !stale && setCode(c));
    return () => {
      stale = true;
    };
  }, [progress]);

  const copy = async () => {
    sound.key();
    try {
      await navigator.clipboard.writeText(code);
      toast('Copied', 'Paste it into a note or a message to yourself.', 'good');
    } catch {
      toast('Could not copy that', 'Hold your finger on the text and copy it by hand.', 'bad');
    }
  };
  const load = async () => {
    const p = await importProgress(pasted);
    if (!p) {
      sound.bad();
      return setWrong(true);
    }
    sound.good();
    restore(p);
    toast('Restored', 'Everything is back where it was.', 'good');
  };

  return (
    <SheetFrame title="Back up or restore" onClose={close} tall>
      <h2>Back up</h2>
      <p>Your progress only lives on this phone. This text holds all of it. Copy it and keep it somewhere safe.</p>
      <textarea className="code mono" readOnly rows={3} value={code} aria-label="Backup text" onFocus={(e) => e.target.select()} />
      <Key look="go" wide onClick={() => void copy()} disabled={!code}>
        Copy the text
      </Key>
      <h3>Restore</h3>
      <p>Paste a backup here. It replaces what is on this phone.</p>
      <textarea
        className="code mono"
        rows={3}
        value={pasted}
        placeholder="OFFON2:"
        aria-label="Paste a backup"
        autoCapitalize="none"
        autoCorrect="off"
        spellCheck={false}
        onChange={(e) => (setPasted(e.target.value), setWrong(false))}
      />
      {wrong && (
        <p className="wrong" role="alert">
          That is not a complete backup. It starts with OFFON2: and has no gaps.
        </p>
      )}
      <Key wide onClick={() => void load()} disabled={!pasted.trim()}>
        Restore this backup
      </Key>
    </SheetFrame>
  );
}
