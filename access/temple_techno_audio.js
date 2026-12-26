/**
 * Slot 5 (v2.0): Calm Minimal-Techno + Euclidean Pentatonic Temple WebAudio Engine
 * File: access/temple_techno_audio.js
 * Zero dependencies | Mute-by-default | Hard <= 850 Hz master low-pass ceiling
 */

export const MAX_FREQ_HZ = 850;
export const PULSE_BPM = 68;
export const DRONE_D2_HZ = 73.42;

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

// Unique base frequencies <= 784 Hz for cue ball (0) and object balls (1..15)
export const BALL_CHIME_HZ = Object.freeze([
  293.66, // 0: Cue ball (D4)
  329.63, // 1: Yellow solid (E4)
  349.23, // 2: Blue solid (F4)
  392.00, // 3: Red solid (G4)
  440.00, // 4: Purple solid (A4)
  493.88, // 5: Orange solid (B4)
  523.25, // 6: Green solid (C5)
  587.33, // 7: Maroon solid (D5)
  220.00, // 8: 8-Ball (A3 deep anchor)
  659.25, // 9: Yellow stripe (E5)
  698.46, // 10: Blue stripe (F5)
  783.99, // 11: Red stripe (G5)
  311.13, // 12: Purple stripe (Eb4)
  369.99, // 13: Orange stripe (F#4)
  415.30, // 14: Green stripe (Ab4)
  466.16, // 15: Maroon stripe (Bb4)
]);

// 5-against-16 Euclidean rhythm mask for calm, non-fatiguing polyrhythmic plucks
const EUCLIDEAN_5_16 = Object.freeze([1, 0, 0, 1, 0, 0, 1, 0, 1, 0, 0, 1, 0, 0, 0, 0]);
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
    this.droneOsc = null;
    this.droneGain = null;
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

  startDrone() {
    if (!this.ctx || this.droneOsc) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const gain = this.ctx.createGain();

    osc.type = "triangle";
    osc.frequency.setValueAtTime(DRONE_D2_HZ, now);

    filter.type = "lowpass";
    filter.frequency.setValueAtTime(200, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.045, now + 0.8);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterFilter);
    osc.start(now);

    this.droneOsc = osc;
    this.droneGain = gain;
  }

  stopDrone() {
    if (!this.droneOsc || !this.ctx) return;
    const now = this.ctx.currentTime;
    try {
      this.droneGain.gain.cancelScheduledValues(now);
      this.droneGain.gain.setValueAtTime(Math.max(0.0001, this.droneGain.gain.value), now);
      this.droneGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.25);
      this.droneOsc.stop(now + 0.28);
    } catch (_) {
      // Ignore if already stopped
    }
    this.droneOsc = null;
    this.droneGain = null;
  }

  /** Toggle the calm 68 BPM minimal sub-pulse, D2 drone & Euclidean pentatonic bed. */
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
    this.startDrone();
    const eighthMs = Math.round((60_000 / PULSE_BPM) / 2);
    this.tick();
    this.timerId = window.setInterval(() => this.tick(), eighthMs);
    return true;
  }

  stop() {
    this.running = false;
    this.stopDrone();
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

    // 1. Soft minimal-techno sub-kick on quarter notes
    if (pos % 2 === 0) {
      this.playSubPulse(now, pos % 8 === 0 ? 0.24 : 0.16);
    }

    // 2. 5-against-16 Euclidean D-minor pentatonic bell plucks
    if (EUCLIDEAN_5_16[pos] === 1) {
      const noteIdx = (this.step * 3) % PENTATONIC_HZ.length;
      this.playTempleChime(now, PENTATONIC_HZ[noteIdx], 0.065, 0.95);
    }

    // 3. Stepped temple harmonic pad every 8 steps (discrete notes, zero pitch swoop)
    if (pos === 0 || pos === 8) {
      const idx = ((this.step >> 3) * 2) % 5;
      this.playTempleTone(now, PENTATONIC_HZ[idx], 1.75, 0.075);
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

    fifth.type = "sine";
    fifth.frequency.setValueAtTime(Math.min(MAX_FREQ_HZ, clamped * 1.5), time);
    fifthGain.gain.value = 0.2;

    env.gain.setValueAtTime(0.0001, time);
    env.gain.linearRampToValueAtTime(peakGain, time + 0.09);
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

  playTempleChime(time, freqHz, peakGain, decaySec, pan = 0) {
    const clamped = Math.min(MAX_FREQ_HZ, freqHz);
    const osc = this.ctx.createOscillator();
    const env = this.ctx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(clamped, time);

    env.gain.setValueAtTime(0.0001, time);
    env.gain.linearRampToValueAtTime(peakGain, time + 0.008);
    env.gain.exponentialRampToValueAtTime(0.0001, time + decaySec);

    osc.connect(env);
    if (this.ctx.createStereoPanner) {
      const panner = this.ctx.createStereoPanner();
      panner.pan.setValueAtTime(Math.max(-1, Math.min(1, pan)), time);
      env.connect(panner);
      panner.connect(this.masterFilter);
    } else {
      env.connect(this.masterFilter);
    }

    osc.start(time);
    osc.stop(time + decaySec + 0.03);
  }

  /** Soft sine cushion rebound ping coupled to stereo pan and shot speed (<= 850 Hz). */
  playCushionPing(bounceCount = 1, speedNorm = 0.5, pan = 0) {
    if (!this.running || !this.ctx) return;
    const now = this.ctx.currentTime;
    const freq = PENTATONIC_HZ[bounceCount % PENTATONIC_HZ.length];
    const gain = 0.045 + Math.max(0, Math.min(1, speedNorm)) * 0.085;
    this.playTempleChime(now, freq, gain, 0.45, pan);
  }

  /** Unique chime per ball (0=cue, 1..7=solids, 8=8-ball, 9..15=stripes) capped <= 850 Hz. */
  playBallChime(ballId = 1, speedNorm = 0.5, pan = 0) {
    if (!this.running || !this.ctx) return;
    const now = this.ctx.currentTime;
    const idx = Math.abs(Math.trunc(ballId)) % BALL_CHIME_HZ.length;
    const baseHz = BALL_CHIME_HZ[idx];
    const gain = 0.055 + Math.max(0, Math.min(1, speedNorm)) * 0.095;

    this.playTempleChime(now, baseHz, gain, 0.55, pan);

    // Stripes (9..15) and the 8-ball add a gentle harmonic echo <= 850 Hz
    if (idx === 8) {
      this.playTempleChime(now + 0.04, 329.63, gain * 0.7, 0.75, pan);
    } else if (idx >= 9) {
      this.playTempleChime(now + 0.035, Math.min(MAX_FREQ_HZ, baseHz * 0.5), gain * 0.65, 0.6, pan);
    }
  }

  /** Calm two-note pocket drop confirmation chime (<= 850 Hz). */
  playPocketDrop(ballId = 1, pan = 0) {
    if (!this.running || !this.ctx) return;
    const now = this.ctx.currentTime;
    const idx = Math.abs(Math.trunc(ballId)) % BALL_CHIME_HZ.length;
    const baseHz = BALL_CHIME_HZ[idx];
    this.playTempleChime(now, baseHz, 0.11, 0.4, pan);
    this.playTempleChime(now + 0.11, Math.min(MAX_FREQ_HZ, baseHz * 0.75), 0.09, 0.65, pan);
  }
}
