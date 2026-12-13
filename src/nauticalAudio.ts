// "The Sailor's Dorian Waltz" — Procedural Web Audio whimsical nautical soundtrack
// Arrangement in 3/4 waltz time (104 BPM, D Dorian -> Storybook Fmaj7 lift):
//   • Concertina / Warm Accordion (detuned dual reed through lowpass)
//   • Plucked Nylon Harp Arpeggios
//   • Twinkling Celesta / Sea-Glass Glockenspiel melody
//   • Pizzicato Upright Bass oom-pah-pah pulse
//   • Gentle band-passed ocean surf swell

const MUTE_KEY = 'lost_messages.audio_muted.v1';

// Note frequencies in Hz (D Dorian / F major / A7 dominant palette)
const N: Record<string, number> = {
  E2: 82.41, F2: 87.31, G2: 98.0, A2: 110.0, B2: 123.47,
  C3: 130.81, D3: 146.83, E3: 164.81, F3: 174.61, G3: 196.0, A3: 220.0, B3: 246.94,
  C4: 261.63, Cs4: 277.18, D4: 293.66, E4: 329.63, F4: 349.23, G4: 392.0, A4: 440.0, B4: 493.88,
  C5: 523.25, Cs5: 554.37, D5: 587.33, E5: 659.25, F5: 698.46, G5: 783.99, A5: 880.0,
};

interface WaltzBar {
  bass: string;
  chord: string[];
  harp: string[];
  melody: (string | null)[]; // 6 eighth-note slots across 3/4 bar
}

// 8-bar looping whimsical maritime waltz ("The Sailor's Dorian Waltz")
const SCORE: WaltzBar[] = [
  // Bar 1: Dm7 — dreamy departure on calm waves
  { bass: 'D3', chord: ['F3', 'A3', 'C4'], harp: ['D4', 'F4', 'A4', 'C5', 'A4', 'F4'], melody: ['A4', null, 'D5', 'C5', 'A4', null] },
  // Bar 2: G6 — classic Dorian lift ("open sea breeze")
  { bass: 'G2', chord: ['B3', 'D4', 'E4'], harp: ['G3', 'B3', 'D4', 'E4', 'G4', 'B4'], melody: ['B4', null, 'G4', null, 'E4', 'G4'] },
  // Bar 3: Cadd9 — sunlit horizon glisten
  { bass: 'C3', chord: ['E3', 'G3', 'D4'], harp: ['C4', 'E4', 'G4', 'D5', 'G4', 'E4'], melody: ['G4', 'E4', 'D4', null, 'E4', 'G4'] },
  // Bar 4: Am7 — gentle boat rock
  { bass: 'A2', chord: ['C4', 'E4', 'G4'], harp: ['A3', 'C4', 'E4', 'G4', 'E4', 'C4'], melody: ['E4', null, null, 'C4', 'D4', 'E4'] },
  // Bar 5: Fmaj7 — storybook whimsical brightness
  { bass: 'F2', chord: ['A3', 'C4', 'E4'], harp: ['F3', 'A3', 'C4', 'E4', 'A4', 'C5'], melody: ['F4', 'A4', 'C5', null, 'B4', 'A4'] },
  // Bar 6: C/E — floating past tiny islands
  { bass: 'E2', chord: ['G3', 'C4', 'E4'], harp: ['E4', 'G4', 'C5', 'E5', 'C5', 'G4'], melody: ['G4', null, 'E5', 'D5', 'C5', null] },
  // Bar 7: Dm7 — twilight harbor lantern
  { bass: 'D3', chord: ['F3', 'A3', 'D4'], harp: ['D4', 'F4', 'A4', 'D5', 'A4', 'F4'], melody: ['A4', 'F4', 'D4', null, 'F4', 'A4'] },
  // Bar 8: A7 — playful turnaround back to Dm7
  { bass: 'A2', chord: ['E3', 'G3', 'Cs4'], harp: ['A3', 'Cs4', 'E4', 'G4', 'E4', 'Cs4'], melody: ['E4', null, 'G4', 'F4', 'E4', 'Cs4'] },
];

class NauticalAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private musicBus: GainNode | null = null;
  private schedulerId: number | null = null;
  private surfSource: AudioBufferSourceNode | null = null;
  private isPlaying = false;
  private stepIdx = 0;
  private nextNoteTime = 0;
  private listeners: Set<(playing: boolean) => void> = new Set();
  private autoWired = false;

  isMutedByPref(): boolean {
    try {
      return localStorage.getItem(MUTE_KEY) === '1';
    } catch {
      return false;
    }
  }

  private setMutedPref(muted: boolean): void {
    try {
      if (muted) localStorage.setItem(MUTE_KEY, '1');
      else localStorage.removeItem(MUTE_KEY);
    } catch {
      // ignore storage errors
    }
  }

  getActive(): boolean {
    return this.isPlaying && !this.isMutedByPref();
  }

  onChange(cb: (playing: boolean) => void): () => void {
    this.listeners.add(cb);
    return () => this.listeners.delete(cb);
  }

  private emit(): void {
    const active = this.getActive();
    for (const cb of this.listeners) cb(active);
  }

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;

    if (!this.ctx) {
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.isMutedByPref() ? 0 : 0.72;
      this.masterGain.connect(this.ctx.destination);

      this.musicBus = this.ctx.createGain();
      this.musicBus.gain.value = 0.55;
      this.musicBus.connect(this.masterGain);
    }
    return this.ctx;
  }

  private startSurfWash(ctx: AudioContext): void {
    if (this.surfSource || !this.musicBus) return;
    // Create 4-second seamless pink/brownish sea-surf noise buffer
    const sr = ctx.sampleRate;
    const len = sr * 4;
    const buf = ctx.createBuffer(1, len, sr);
    const data = buf.getChannelData(0);
    let last = 0;
    for (let i = 0; i < len; i++) {
      const white = Math.random() * 2 - 1;
      last = (last + 0.025 * white) / 1.025;
      // Smooth loop fade across edges
      const edge = Math.min(1, i / (sr * 0.1), (len - i) / (sr * 0.1));
      data[i] = last * 3.1 * edge;
    }

    const src = ctx.createBufferSource();
    src.buffer = buf;
    src.loop = true;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 260;

    // Slow breathing wave LFO (~0.13 Hz = ~7.6s tide swell)
    const lfo = ctx.createOscillator();
    lfo.frequency.value = 0.13;
    const lfoGain = ctx.createGain();
    lfoGain.gain.value = 140;
    lfo.connect(lfoGain);
    lfoGain.connect(filter.frequency);
    lfo.start();

    const surfGain = ctx.createGain();
    surfGain.gain.value = 0.075;

    src.connect(filter);
    filter.connect(surfGain);
    surfGain.connect(this.musicBus);
    src.start();

    this.surfSource = src;
  }

  private scheduleBass(freq: number, time: number, dur: number): void {
    if (!this.ctx || !this.musicBus) return;
    const osc = this.ctx.createOscillator();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, time);

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(340, time);

    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.0001, time);
    g.gain.linearRampToValueAtTime(0.19, time + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0008, time + dur);

    osc.connect(filter);
    filter.connect(g);
    g.connect(this.musicBus);
    osc.start(time);
    osc.stop(time + dur + 0.04);
  }

  private scheduleAccordionChord(notes: string[], time: number, dur: number): void {
    if (!this.ctx || !this.musicBus) return;
    for (const name of notes) {
      const freq = N[name];
      if (!freq) continue;
      const oscA = this.ctx.createOscillator();
      const oscB = this.ctx.createOscillator();
      oscA.type = 'sawtooth';
      oscB.type = 'triangle';
      oscA.frequency.setValueAtTime(freq, time);
      oscB.frequency.setValueAtTime(freq * 1.0035, time); // warm concertina musette detune

      const filter = this.ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(920, time);

      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.0001, time);
      g.gain.linearRampToValueAtTime(0.032, time + 0.035);
      g.gain.exponentialRampToValueAtTime(0.0008, time + dur);

      oscA.connect(filter);
      oscB.connect(filter);
      filter.connect(g);
      g.connect(this.musicBus);
      oscA.start(time);
      oscB.start(time);
      oscA.stop(time + dur + 0.04);
      oscB.stop(time + dur + 0.04);
    }
  }

  private scheduleHarp(freq: number, time: number): void {
    if (!this.ctx || !this.musicBus) return;
    const osc = this.ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, time);

    const overtone = this.ctx.createOscillator();
    overtone.type = 'triangle';
    overtone.frequency.setValueAtTime(freq * 2, time);

    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.0001, time);
    g.gain.linearRampToValueAtTime(0.068, time + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0006, time + 0.58);

    const og = this.ctx.createGain();
    og.gain.value = 0.22;

    osc.connect(g);
    overtone.connect(og);
    og.connect(g);
    g.connect(this.musicBus);
    osc.start(time);
    overtone.start(time);
    osc.stop(time + 0.62);
    overtone.stop(time + 0.62);
  }

  private scheduleCelesta(freq: number, time: number, dur: number): void {
    if (!this.ctx || !this.musicBus) return;
    const fund = this.ctx.createOscillator();
    fund.type = 'sine';
    fund.frequency.setValueAtTime(freq, time);

    // Delicate glockenspiel harmonic shimmer (2.998x slight bell sparkle)
    const shimmer = this.ctx.createOscillator();
    shimmer.type = 'sine';
    shimmer.frequency.setValueAtTime(freq * 2, time);

    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.0001, time);
    g.gain.linearRampToValueAtTime(0.095, time + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0008, time + Math.max(0.45, dur * 1.3));

    const sg = this.ctx.createGain();
    sg.gain.setValueAtTime(0.025, time);
    sg.gain.exponentialRampToValueAtTime(0.0004, time + 0.22);

    fund.connect(g);
    shimmer.connect(sg);
    sg.connect(this.musicBus);
    g.connect(this.musicBus);

    const stopAt = time + Math.max(0.5, dur * 1.35);
    fund.start(time);
    shimmer.start(time);
    fund.stop(stopAt);
    shimmer.stop(stopAt);
  }

  private tickScheduler = (): void => {
    if (!this.ctx || !this.isPlaying) return;
    const eighthSec = 60 / 104 / 2; // 104 BPM eighth-note grid (~0.288s)
    const lookAhead = 0.25;

    while (this.nextNoteTime < this.ctx.currentTime + lookAhead) {
      const barIdx = Math.floor(this.stepIdx / 6) % SCORE.length;
      const slot = this.stepIdx % 6; // 0..5 across 3/4 waltz bar
      const bar = SCORE[barIdx];
      const t = this.nextNoteTime;

      // Beat 1: Upright pizzicato bass oom-
      if (slot === 0 && N[bar.bass]) {
        this.scheduleBass(N[bar.bass], t, eighthSec * 1.9);
      }
      // Beats 2 & 3: Gentle concertina waltz -pah-pah
      if (slot === 2 || slot === 4) {
        this.scheduleAccordionChord(bar.chord, t, eighthSec * 1.45);
      }
      // Continuous liquid harp arpeggio
      const harpName = bar.harp[slot];
      if (harpName && N[harpName]) {
        this.scheduleHarp(N[harpName], t);
      }
      // Celesta music-box melody line
      const melName = bar.melody[slot];
      if (melName && N[melName]) {
        this.scheduleCelesta(N[melName], t, eighthSec * 1.7);
      }

      this.nextNoteTime += eighthSec;
      this.stepIdx = (this.stepIdx + 1) % (SCORE.length * 6);
    }
  };

  async start(): Promise<void> {
    if (this.isMutedByPref()) {
      this.emit();
      return;
    }
    const ctx = this.ensureContext();
    if (!ctx) return;
    if (ctx.state === 'suspended') {
      await ctx.resume().catch(() => {});
    }
    if (this.masterGain) {
      this.masterGain.gain.setTargetAtTime(0.72, ctx.currentTime, 0.15);
    }
    this.startSurfWash(ctx);
    if (!this.isPlaying) {
      this.isPlaying = true;
      this.nextNoteTime = ctx.currentTime + 0.06;
      this.schedulerId = window.setInterval(this.tickScheduler, 80);
      this.tickScheduler();
    }
    this.emit();
  }

  pause(): void {
    this.isPlaying = false;
    if (this.schedulerId !== null) {
      window.clearInterval(this.schedulerId);
      this.schedulerId = null;
    }
    if (this.ctx && this.masterGain) {
      this.masterGain.gain.setTargetAtTime(0, this.ctx.currentTime, 0.08);
    }
    this.emit();
  }

  async toggle(): Promise<boolean> {
    const currentlyActive = this.getActive();
    if (currentlyActive) {
      this.setMutedPref(true);
      this.pause();
      return false;
    }
    this.setMutedPref(false);
    await this.start();
    return true;
  }

  wireAutoStartOnFirstGesture(): void {
    if (this.autoWired || typeof window === 'undefined') return;
    this.autoWired = true;
    const wake = (ev: Event) => {
      if (
        ev.target instanceof HTMLElement &&
        ev.target.closest('#sound-toggle, #jar-sound-toggle')
      ) {
        return;
      }
      if (!this.isMutedByPref() && !this.isPlaying) {
        void this.start();
      }
    };
    window.addEventListener('pointerdown', wake, { passive: true });
    window.addEventListener('keydown', wake, { passive: true });
  }

  // Subtle sea-glass bottle chime on click
  playBottleClink(): void {
    if (this.isMutedByPref()) return;
    const ctx = this.ensureContext();
    if (!ctx || ctx.state !== 'running' || !this.masterGain) return;
    const now = ctx.currentTime;
    const notes = [880, 1318.5];
    notes.forEach((f, idx) => {
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, now + idx * 0.045);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, now + idx * 0.045);
      g.gain.linearRampToValueAtTime(0.07, now + idx * 0.045 + 0.006);
      g.gain.exponentialRampToValueAtTime(0.0006, now + idx * 0.045 + 0.34);
      osc.connect(g);
      g.connect(this.masterGain!);
      osc.start(now + idx * 0.045);
      osc.stop(now + idx * 0.045 + 0.36);
    });
  }

  // Playful bubbly marimba pop on sea creature click
  playCreaturePop(): void {
    if (this.isMutedByPref()) return;
    const ctx = this.ensureContext();
    if (!ctx || ctx.state !== 'running' || !this.masterGain) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(420, now);
    osc.frequency.exponentialRampToValueAtTime(760, now + 0.11);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(0.09, now + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0006, now + 0.18);
    osc.connect(g);
    g.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.2);
  }

  // Sparkling crystalline chord on letter revival
  playLetterChime(): void {
    if (this.isMutedByPref()) return;
    const ctx = this.ensureContext();
    if (!ctx || ctx.state !== 'running' || !this.masterGain) return;
    const now = ctx.currentTime;
    [587.33, 880, 1174.66].forEach((f, i) => {
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, now + i * 0.04);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, now + i * 0.04);
      g.gain.linearRampToValueAtTime(0.055, now + i * 0.04 + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0005, now + i * 0.04 + 0.48);
      osc.connect(g);
      g.connect(this.masterGain!);
      osc.start(now + i * 0.04);
      osc.stop(now + i * 0.04 + 0.5);
    });
  }
}

export const nauticalAudio = new NauticalAudioEngine();
