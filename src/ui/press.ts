/** Text that is worth copying. Everything else is a button, a label or a scene. */
const copyable = (t: EventTarget | null) => t instanceof Element && !!t.closest('input, textarea, .cv');

/**
 * The browser inside Android drops a tap when the finger stays a moment too long, or when a slow phone
 * is late, and offers to copy the label of the button instead. Every other app just takes the tap.
 */
export function steadyTaps() {
  let down: { at: Element; x: number; y: number; time: number; held: boolean } | null = null;
  let clicks = 0;
  let answered = false;

  window.addEventListener(
    'pointerdown',
    (e) => {
      answered = false;
      down = e.isPrimary && e.pointerType === 'touch' && e.target instanceof Element && !copyable(e.target) ? { at: e.target, x: e.clientX, y: e.clientY, time: e.timeStamp, held: false } : null;
    },
    true,
  );
  window.addEventListener('pointercancel', () => (down = null), true);
  window.addEventListener(
    'contextmenu',
    (e) => {
      if (copyable(e.target)) return;
      e.preventDefault();
      if (down) down.held = true;
    },
    true,
  );
  window.addEventListener(
    'pointerup',
    (e) => {
      const d = down;
      down = null;
      if (!d || Math.hypot(e.clientX - d.x, e.clientY - d.y) > 14 || (!d.held && e.timeStamp - d.time < 400)) return;
      const before = clicks;
      setTimeout(() => {
        if (clicks !== before || !d.at.isConnected) return;
        d.at.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, clientX: d.x, clientY: d.y }));
        answered = true;
      }, 60);
    },
    true,
  );
  window.addEventListener(
    'click',
    (e) => {
      clicks++;
      // The real one came after all. Twice would be worse than late.
      if (!answered || !e.isTrusted) return;
      answered = false;
      e.stopImmediatePropagation();
      e.preventDefault();
    },
    true,
  );
}
