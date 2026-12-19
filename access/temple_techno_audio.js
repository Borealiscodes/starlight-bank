/**
 * Slot 5: Calm Minimal-Techno + Pentatonic Temple WebAudio Engine & Accessibility Bridge
 * File: access/temple_techno_audio.js
 * Zero dependencies | Mute-by-default | Hard <= 850 Hz master low-pass ceiling
 *
 * Acoustic design lessons applied:
 *   - Slow 68 BPM minimal sub-pulse (avoids anxious 120 BPM ostinatos)
 *   - Discrete stepped D-minor pentatonic notes (no continuous low-formant pitch glides)
 *   - Zero un-diffused parallel delay tanks (no 3-4 Hz comb-flutter pulsing)
 *   - 5-cell Unicode Braille bar (U+2800..U+28FF) & polite status announcements
 */

export const MAX_FREQ_HZ = 850;
export const PULSE_BPM = 68;

// D minor / F major pentatonic frequencies strictly <= 440 Hz
export const PENTATONIC_HZ = Object.freeze([
  146.83, // D3
  174.61, // F3
  196.00, // G3
  220.00, // A3
  261.63, // C4
  293.66, // D4
  349.23, // F4
  392.00, // G4
  440.00, // A4
]);

const BRAILLE_LEVELS = ["\u2800", "\u2840", "\u2844", "\u2846", "\u2847", "\u28F7", "\u28FF"];

/** Format a normalized [0, 1] value as a 5-cell Unicode Braille bar. */
export function formatBrailleBar5(normValue) {
  const clamped = Math.max(0, Math.min(1, normValue));
  const totalSteps = clamped * 5 * (BRAILLE_LEVELS.length - 1);
  let out = "";
  for (let i = 0; i < 5; i += 1) {
    const cellSteps = Math.max(0, Math.min(BRAILLE_LEVELS.length - 1, Math.round(totalSteps - i * 6)));
    out += BRAILLE_LEVELS[cellSteps];
  }
  return out;
}

/** Update a polite aria-live status region without interrupting screen readers. */
export function announceStatus(element, message) {
  if (!element) return;
  element.setAttribute("role", "status");
  element.setAttribute("aria-live", "polite");
  element.textContent = message;
}

export class TempleTechnoAudio {
  constructor() {
    this.ctx = null;
    this.masterFilter = null;
    this.masterGain = null;
    this.timerId = null;
    this.step = 0;
    this.running = false;
  }

  /** Initialize AudioContext lazily on explicit user gesture (mute-by-default). */
  ensureContext() {
    if (this.ctx) return true;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return false;

    this.ctx = new AudioCtx();
    this.masterFilter = this.ctx.createBiquadFilter();
    this.masterFilter.type = "lowpass";
    this.masterFilter.frequency.value = MAX_FREQ_HZ;
    this.masterFilter.Q.value = 0.65;

    this.masterGain = this.ctx.createGain();
    this.masterGain.gain.value = 0.22;

    this.masterFilter.connect(this.masterGain);
    this.masterGain.connect(this.ctx.destination);
    return true;
  }

  /** Toggle the calm 68 BPM minimal sub-pulse + stepped pentatonic temple bed. */
  toggle() {
    if (this.running) {
      this.stop();
      return false;
    }
    if (!this.ensureContext()) return false;
    if (this.ctx.state === "suspended") {
      this.ctx.resume();
    }
    this.running = true;
    const eighthMs = Math.round((60_000 / PULSE_BPM) / 2);
    this.tick();
    this.timerId = window.setInterval(() => this.tick(), eighthMs);
    return true;
  }

  stop() {
    this.running = false;
    if (this.timerId !== null) {
      window.clearInterval(this.timerId);
      this.timerId = null;
    }
  }

  /** One eighth-note step at 68 BPM (~441 ms). */
  tick() {
    if (!this.ctx || !this.running) return;
    const now = this.ctx.currentTime;
    const pos = this.step % 16;

    // 1. Soft minimal-techno sub-kick on quarter notes (steps 0, 2, 4, 6, ...)
    if (pos % 2 === 0) {
      this.playSubPulse(now, pos % 8 === 0 ? 0.28 : 0.19);
    }

    // 2. Syncopated muted woody pulse on off-beat steps 3 and 11
    if (pos === 3 || pos === 11) {
      this.playTempleChime(now, PENTATONIC_HZ[(this.step >> 2) % 5], 0.08, 0.35);
    }

    // 3. Stepped temple harmonic voice every 4 beats (discrete notes, zero pitch swoop)
    if (pos === 0 || pos === 8) {
      const idx = ((this.step >> 3) * 2) % PENTATONIC_HZ.length;
      this.playTempleTone(now, PENTATONIC_HZ[idx], 1.55, 0.09);
    }

    this.step += 1;
  }

  playSubPulse(time, peakGain) {
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(104, time);
    osc.frequency.exponentialRampToValueAtTime(52, time + 0.14);

    gain.gain.setValueAtTime(0.0001, time);
    gain.gain.linearRampToValueAtTime(peakGain, time + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, time + 0.34);

    osc.connect(gain);
    gain.connect(this.masterFilter);
    osc.start(time);
    osc.stop(time + 0.36);
  }

  playTempleTone(time, freqHz, durationSec, peakGain) {
    const clamped = Math.min(MAX_FREQ_HZ, freqHz);
    const fundamental = this.ctx.createOscillator();
    const fifth = this.ctx.createOscillator();
    const fifthGain = this.ctx.createGain();
    const env = this.ctx.createGain();

    fundamental.type = "sine";
    fundamental.frequency.setValueAtTime(clamped, time);

    // Pure fifth harmonic kept strictly <= 850 Hz
    fifth.type = "sine";
    fifth.frequency.setValueAtTime(Math.min(MAX_FREQ_HZ, clamped * 1.5), time);
    fifthGain.gain.value = 0.22;

    env.gain.setValueAtTime(0.0001, time);
    env.gain.linearRampToValueAtTime(peakGain, time + 0.08);
    env.gain.exponentialRampToValueAtTime(0.0001, time + durationSec);

    fundamental.connect(env);
    fifth.connect(fifthGain);
    fifthGain.connect(env);
    env.connect(this.masterFilter);

    fundamental.start(time);
    fifth.start(time);
    fundamental.stop(time + durationSec + 0.05);
    fifth.stop(time + durationSec + 0.05);
  }

  playTempleChime(time, freqHz, peakGain, decaySec) {
    const clamped = Math.min(MAX_FREQ_HZ, freqHz);
    const osc = this.ctx.createOscillator();
    const env = this.ctx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(clamped, time);

    env.gain.setValueAtTime(0.0001, time);
    env.gain.linearRampToValueAtTime(peakGain, time + 0.008);
    env.gain.exponentialRampToValueAtTime(0.0001, time + decaySec);

    osc.connect(env);
    env.connect(this.masterFilter);
    osc.start(time);
    osc.stop(time + decaySec + 0.03);
  }

  /** Soft sine cushion rebound ping capped at <= 850 Hz. */
  playCushionPing(bounceCount = 1, speedNorm = 0.5) {
    if (!this.running || !this.ctx) return;
    const now = this.ctx.currentTime;
    const freq = PENTATONIC_HZ[bounceCount % PENTATONIC_HZ.length];
    const gain = 0.05 + Math.max(0, Math.min(1, speedNorm)) * 0.09;
    this.playTempleChime(now, freq, gain, 0.42);
  }
}
