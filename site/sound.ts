/** Two small noises, and only after somebody pressed something. */
let air: AudioContext | null = null;
const speaker = () => (air ??= new AudioContext());

export function click() {
  try {
    const a = speaker();
    const o = a.createOscillator();
    const g = a.createGain();
    o.type = 'square';
    o.frequency.setValueAtTime(190, a.currentTime);
    o.frequency.exponentialRampToValueAtTime(60, a.currentTime + 0.05);
    g.gain.setValueAtTime(0.07, a.currentTime);
    g.gain.exponentialRampToValueAtTime(0.0001, a.currentTime + 0.07);
    o.connect(g).connect(a.destination);
    o.start();
    o.stop(a.currentTime + 0.08);
  } catch {
    // Quiet is fine as well.
  }
}
export function ding() {
  try {
    const a = speaker();
    for (const [f, late] of [[1318.5, 0], [1046.5, 0.16]] as const) {
      const o = a.createOscillator();
      const g = a.createGain();
      const t = a.currentTime + late;
      o.type = 'sine';
      o.frequency.value = f;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.05, t + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.9);
      o.connect(g).connect(a.destination);
      o.start(t);
      o.stop(t + 0.95);
    }
  } catch {
    // Quiet is fine as well.
  }
}
