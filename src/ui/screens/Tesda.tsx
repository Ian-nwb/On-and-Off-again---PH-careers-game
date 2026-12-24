import { go, useApp } from '../../game/store';
import { sound } from '../../audio/sound';
import { Icon } from '../icons';

export function Tesda() {
  useApp();
  return (
    <main className="page">
      <header className="page-top">
        <button type="button" className="round" aria-label="Back" onClick={() => (sound.key(), go('learn'))}>
          <Icon name="back" />
        </button>
        <h1>TESDA list</h1>
      </header>
      <div className="page-body" />
    </main>
  );
}
