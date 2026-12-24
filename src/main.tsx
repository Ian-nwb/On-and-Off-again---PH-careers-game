import { createRoot } from 'react-dom/client';
import { Crash } from './ui/Crash';
import { Game } from './ui/Game';
import './ui/styles.css';
import './ui/school.css';

createRoot(document.getElementById('root')!).render(
  <Crash>
    <Game />
  </Crash>,
);
