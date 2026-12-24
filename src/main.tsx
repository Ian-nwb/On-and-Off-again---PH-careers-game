import { createRoot } from 'react-dom/client';
import { Crash } from './ui/Crash';
import { Game } from './ui/Game';
import { steadyTaps } from './ui/press';
import './ui/styles.css';
import './ui/school.css';
import './ui/work.css';

steadyTaps();
createRoot(document.getElementById('root')!).render(
  <Crash>
    <Game />
  </Crash>,
);
