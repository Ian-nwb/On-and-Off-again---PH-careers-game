import { useEffect } from 'react';
import { type AppState, act, activeTicket, getState, go, set, useApp } from '../game/store';

/** What the back button does right now, or null when it may leave the game. */
function backOf(a: AppState): (() => void) | null {
  const { sheet, screen, shift } = a;
  if (sheet) return sheet.kind === 'slip' ? () => {} : () => set({ sheet: null });
  if (screen === 'shift' && shift) return activeTicket(shift) ? () => act({ t: 'leave' }) : () => set({ sheet: { kind: 'menu' } });
  if (screen === 'home' || screen === 'title' || screen === 'boot') return null;
  return () => go('home');
}

/**
 * The Android back button and the back gesture move inside the game instead of closing it.
 * One extra history entry stands guard. When it is popped, the game takes a step back
 * and puts a new one in place if there is still somewhere to go.
 */
export function useBack() {
  const app = useApp();
  const needed = backOf(app) !== null;

  useEffect(() => {
    if (needed && !history.state?.guard) history.pushState({ ...history.state, guard: true }, '');
  }, [needed, app.tick]);

  useEffect(() => {
    const pop = () => {
      const back = backOf(getState());
      if (!back) return;
      back();
      if (backOf(getState())) history.pushState({ ...history.state, guard: true }, '');
    };
    window.addEventListener('popstate', pop);
    return () => window.removeEventListener('popstate', pop);
  }, []);
}
