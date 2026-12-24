/**
 * All sound is synthesised, so there is nothing to download.
 * The context starts on the first tap, as phones require.
 */
class Sound {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private musicBus: GainNode | null = null;
  private noise: AudioBuffer | null = null;
  private timer: ReturnType<typeof setInterval> | null = null;
  private step = 0;
  private nextAt = 0;
  private tempo = 92;
  private muted = false;
  private musicOn = true;
  private wanted = false;

  unlock() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') void this.ctx.resume();
      return;
    }
    const Ctx = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctx) return;
    this.ctx = new Ctx();
    this.master = this.ctx.createGain();
    this.master.gain.value = this.muted ? 0 : 0.5;
    const squash = this.ctx.createDynamicsCompressor();
    this.master.connect(squash).connect(this.ctx.destination);
    this.musicBus = this.ctx.createGain();
    this.musicBus.gain.value = 0.32;
    this.musicBus.connect(this.master);
    this.noise = this.ctx.createBuffer(1, this.ctx.sampleRate, this.ctx.sampleRate);
    const data = this.noise.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    if (this.wanted) this.playMusic();
  }

  setMuted(muted: boolean) {
    this.muted = muted;
    if (this.ctx && this.master) this.master.gain.setTargetAtTime(muted ? 0 : 0.5, this.ctx.currentTime, 0.02);
  }

  setMusic(on: boolean) {
    this.musicOn = on;
    if (!on) this.stopMusic(false);
    else if (this.wanted) this.playMusic();
  }

  /* ------------------------------------------------------------ voices */

  private tone(freq: number, at: number, length: number, options: { type?: OscillatorType; gain?: number; to?: number; bus?: GainNode; attack?: number } = {}) {
    const { ctx, master } = this;
    if (!ctx || !master) return;
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = options.type ?? 'triangle';
    o.frequency.setValueAtTime(freq, at);
    if (options.to) o.frequency.exponentialRampToValueAtTime(Math.max(20, options.to), at + length);
    const peak = options.gain ?? 0.25;
    g.gain.setValueAtTime(0.0001, at);
    g.gain.exponentialRampToValueAtTime(peak, at + (options.attack ?? 0.005));
    g.gain.exponentialRampToValueAtTime(0.0001, at + length);
    o.connect(g).connect(options.bus ?? master);
    o.start(at);
    o.stop(at + length + 0.02);
  }

  private hiss(at: number, length: number, options: { freq?: number; q?: number; gain?: number; type?: BiquadFilterType; bus?: GainNode } = {}) {
    const { ctx, master, noise } = this;
    if (!ctx || !master || !noise) return;
    const src = ctx.createBufferSource();
    src.buffer = noise;
    src.loop = true;
    const f = ctx.createBiquadFilter();
    f.type = options.type ?? 'bandpass';
    f.frequency.value = options.freq ?? 1800;
    f.Q.value = options.q ?? 0.8;
    const g = ctx.createGain();
    g.gain.setValueAtTime(options.gain ?? 0.2, at);
    g.gain.exponentialRampToValueAtTime(0.0001, at + length);
    src.connect(f).connect(g).connect(options.bus ?? master);
    src.start(at, Math.random() * 0.5);
    src.stop(at + length + 0.02);
  }

  private get now() {
    return this.ctx?.currentTime ?? 0;
  }

  /** Keycap. */
  key() {
    const t = this.now;
    this.hiss(t, 0.03, { freq: 2600, gain: 0.16 });
    this.tone(190 + Math.random() * 40, t, 0.05, { gain: 0.12, to: 120 });
  }

  switchOff() {
    const t = this.now;
    this.hiss(t, 0.07, { freq: 900, gain: 0.6 });
    this.tone(150, t, 0.16, { type: 'square', gain: 0.2, to: 50 });
    this.tone(420, t + 0.05, 0.9, { type: 'sawtooth', gain: 0.09, to: 28 });
  }

  switchOn() {
    const t = this.now;
    this.hiss(t, 0.06, { freq: 1300, gain: 0.6 });
    this.tone(90, t, 0.12, { type: 'square', gain: 0.2, to: 160 });
    [262, 330, 392, 523, 659, 784].forEach((f, i) => this.tone(f, t + 0.22 + i * 0.13, 0.4, { gain: 0.16 }));
  }

  ring() {
    const t = this.now;
    for (const o of [0, 0.42]) {
      for (let i = 0; i < 7; i++) {
        this.tone(1180, t + o + i * 0.045, 0.05, { type: 'square', gain: 0.045 });
        this.tone(1490, t + o + i * 0.045, 0.05, { type: 'triangle', gain: 0.09 });
      }
    }
  }

  ping() {
    const t = this.now;
    this.tone(880, t, 0.14, { gain: 0.16 });
    this.tone(1318, t + 0.09, 0.3, { gain: 0.14 });
  }

  stamp() {
    const t = this.now;
    this.tone(130, t, 0.17, { type: 'sine', gain: 0.75, to: 48 });
    this.hiss(t, 0.09, { freq: 420, gain: 0.55, type: 'lowpass' });
  }

  print() {
    const t = this.now;
    for (let i = 0; i < 9; i++) this.hiss(t + i * 0.055, 0.04, { freq: 3200 + (i % 2) * 900, gain: 0.09, q: 3 });
  }

  good() {
    const t = this.now;
    [523, 659, 784, 1047].forEach((f, i) => this.tone(f, t + i * 0.07, 0.28, { gain: 0.17 }));
  }

  star(i: number) {
    this.tone(784 * 2 ** ((i * 2) / 12), this.now, 0.3, { gain: 0.17 });
  }

  bad() {
    const t = this.now;
    this.tone(220, t, 0.2, { type: 'square', gain: 0.1, to: 185 });
    this.tone(165, t + 0.16, 0.34, { type: 'square', gain: 0.1, to: 110 });
  }

  clue() {
    const t = this.now;
    this.hiss(t, 0.05, { freq: 5200, gain: 0.08 });
    this.tone(1047, t, 0.12, { gain: 0.1 });
  }

  enter() {
    this.hiss(this.now, 0.05, { freq: 1500, gain: 0.2 });
    this.tone(160, this.now, 0.07, { gain: 0.16, to: 90 });
  }

  whoosh() {
    const t = this.now;
    this.hiss(t, 0.3, { freq: 700, gain: 0.14, q: 0.5 });
  }

  punch() {
    const t = this.now;
    this.hiss(t, 0.05, { freq: 700, gain: 0.5 });
    this.tone(210, t, 0.1, { type: 'square', gain: 0.18, to: 90 });
    this.tone(1568, t + 0.16, 0.7, { type: 'sine', gain: 0.18 });
  }

  siren() {
    const t = this.now;
    for (let i = 0; i < 6; i++) this.tone(i % 2 ? 620 : 830, t + i * 0.32, 0.3, { type: 'sawtooth', gain: 0.1 });
  }

  /** One syllable of nobody's language. */
  blip(pitch: number) {
    const f = pitch * (0.92 + Math.random() * 0.24);
    this.tone(f * 2, this.now, 0.055, { type: 'triangle', gain: 0.11, to: f * 1.8 });
  }

  /** Step n of a scale that only knows one direction. */
  note(n: number) {
    const scale = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24];
    this.tone(523.25 * 2 ** (scale[Math.max(0, Math.min(n, scale.length - 1))]! / 12), this.now, 0.13, { type: 'triangle', gain: 0.15 });
  }

  /* ------------------------------------------------------------- music */

  /** Hold music, more or less. It gets faster as the queue gets longer. */
  play(openTickets = 0) {
    this.wanted = true;
    this.tempo = 88 + Math.min(5, openTickets) * 8;
    this.playMusic();
  }

  quiet() {
    this.wanted = false;
    this.stopMusic(true);
  }

  private playMusic() {
    if (!this.ctx || !this.musicOn || this.timer) return;
    this.nextAt = this.ctx.currentTime + 0.05;
    this.musicBus!.gain.setTargetAtTime(0.32, this.ctx.currentTime, 0.2);
    this.timer = setInterval(() => this.schedule(), 90);
  }

  private stopMusic(fade: boolean) {
    if (this.timer) clearInterval(this.timer);
    this.timer = null;
    if (this.ctx && this.musicBus && fade) this.musicBus.gain.setTargetAtTime(0.0001, this.ctx.currentTime, 0.25);
  }

  private schedule() {
    const { ctx, musicBus } = this;
    if (!ctx || !musicBus || document.hidden) return;
    // ii V I vi in F, two bars each, sixteenth-note grid.
    const chords = [
      [55, 58, 62, 65],
      [48, 58, 64, 67],
      [53, 57, 60, 64],
      [50, 57, 60, 65],
    ];
    const scale = [65, 67, 69, 72, 74, 77, 79];
    const hz = (n: number) => 440 * 2 ** ((n - 69) / 12);
    while (this.nextAt < ctx.currentTime + 0.25) {
      const t = this.nextAt;
      const s = this.step % 128;
      const chord = chords[Math.floor(s / 32)]!;
      const beat = s % 16;
      if (beat === 0 || beat === 6 || beat === 10) this.tone(hz(chord[0]! - 12 + (beat === 10 ? 7 : 0)), t, 0.32, { type: 'sine', gain: 0.5, bus: musicBus });
      if (beat === 3 || beat === 8 || beat === 14) for (const n of chord.slice(1)) this.tone(hz(n), t, 0.24, { gain: 0.1, bus: musicBus });
      if (beat % 4 === 2) this.hiss(t, 0.03, { freq: 7600, gain: 0.05, type: 'highpass', bus: musicBus });
      if (beat === 4 || beat === 12) this.hiss(t, 0.05, { freq: 2100, gain: 0.07, bus: musicBus });
      // A melody that wanders without repeating, the way hold music does.
      const seed = Math.sin((s + Math.floor(this.step / 128) * 7) * 12.9898) * 43758.5453;
      const r = seed - Math.floor(seed);
      if ([0, 3, 6, 9, 12].includes(beat) && r > 0.42) this.tone(hz(scale[Math.floor(r * 97) % scale.length]!), t, 0.34, { gain: 0.13, bus: musicBus, attack: 0.012 });
      const swing = this.step % 2 ? 0.92 : 1.08;
      this.nextAt += (60 / this.tempo / 4) * swing;
      this.step++;
    }
  }
}

export const sound = new Sound();

export function buzz(pattern: number | number[]) {
  try {
    navigator.vibrate?.(pattern);
  } catch {
    /* Not every phone allows it. */
  }
}
