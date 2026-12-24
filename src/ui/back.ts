import { App } from '@capacitor/app';
import { useEffect } from 'react';
import { HUBS, act, activeTicket, getState, go, goBack, set } from '../game/store';

/** Screens can ask to handle "back" themselves, for example to leave a fold-out first. */
const inner: (() => boolean)[] = [];
export function useInnerBack(handler: () => boolean) {
  useEffect(() => {
    inner.push(handler);
    return () => void inner.splice(inner.indexOf(handler), 1);
  });
}

/** One step back. Returns false when there is nowhere left to go inside the game. */
export function stepBack(): boolean {
  const { sheet, screen, shift } = getState();
  if (sheet) {
    // A receipt has its own button, because something still has to happen with it.
    if (sheet.kind !== 'slip') set({ sheet: null });
    return true;
  }
  if (inner.at(-1)?.()) return true;
  if (screen === 'shift' && shift) {
    if (activeTicket(shift)) act({ t: 'leave' });
    else set({ sheet: { kind: 'menu' } });
    return true;
  }
  if (screen === 'work') {
    set({ sheet: { kind: 'menu' } });
    return true;
  }
  const { toured, begun } = getState().progress;
  if (screen === 'home' || screen === 'title' || screen === 'boot' || (screen === 'careers' && !toured && !Object.keys(begun).length)) return false;
  if ((HUBS as string[]).includes(screen)) go('home');
  else goBack();
  return true;
}

/** Android's back button and back gesture. From the desk they put the app away, like everywhere else. */
export function useBack() {
  useEffect(() => {
    const listening = App.addListener('backButton', () => {
      if (!stepBack()) void App.minimizeApp();
    });
    const esc = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !e.defaultPrevented) stepBack();
    };
    window.addEventListener('keydown', esc);
    return () => {
      void listening.then((l) => l.remove());
      window.removeEventListener('keydown', esc);
    };
  }, []);
}
