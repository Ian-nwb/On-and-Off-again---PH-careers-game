import { createRoot } from 'react-dom/client';
import { Crash } from '../ui/Crash';
import { Game } from '../ui/Game';
import '../ui/styles.css';

/** The game without Next.js around it: the Android app and the single-file version start here. */
createRoot(document.getElementById('root')!).render(
  <Crash>
    <Game />
  </Crash>,
);
