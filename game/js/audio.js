// audio.js — soft generated sounds (WebAudio oscillators, no audio files, no network).
// Non-intrusive by design: gains stay at or below 0.06, sounds are under 0.6s, no loops.
// Sounds are triggered only by player-caused events; this bank never plays autonomously.
export class SoundBank {
  constructor() { this.ctx = null; }
  wake() { if (!this.ctx) { try { this.ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { this.ctx = null; } } }
  tone(freq, dur, type = 'sine', gain = 0.06, slide = 0) {
    if (!this.ctx) return;
    const t = this.ctx.currentTime, o = this.ctx.createOscillator(), g = this.ctx.createGain();
    o.type = type; o.frequency.setValueAtTime(freq, t);
    if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(40, freq + slide), t + dur);
    g.gain.setValueAtTime(gain, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(this.ctx.destination); o.start(t); o.stop(t + dur);
  }
  click() { this.tone(660, 0.07, 'triangle', 0.04); }
  pickup() { this.tone(523, 0.1, 'sine', 0.06); setTimeout(() => this.tone(784, 0.14, 'sine', 0.06), 70); }
  unlock() { this.tone(220, 0.09, 'square', 0.03); setTimeout(() => this.tone(440, 0.16, 'triangle', 0.05), 90); }
  gull() { this.tone(1200, 0.16, 'sawtooth', 0.02, -500); }
  ignite() { this.tone(180, 0.3, 'sawtooth', 0.03, 300); setTimeout(() => this.tone(880, 0.5, 'sine', 0.05), 180); }
  purr() { this.tone(90, 0.4, 'sine', 0.05, 20); }
  sparkle() {
    this.tone(1318, 0.09, 'sine', 0.04);
    setTimeout(() => this.tone(1760, 0.1, 'sine', 0.03), 75);
  }
}
