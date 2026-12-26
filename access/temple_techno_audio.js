/**
 * Slot 5 (v2.3): 68 BPM Contemplative Zero-Gravity Techno Melody & Toggleable Clack
 * File: access/temple_techno_audio.js
 * Zero dependencies | Mute-by-default | Hard <= 850 Hz master low-pass ceiling
 */

export const MAX_FREQ_HZ = 850;
export const PULSE_BPM = 68;
export const DRONE_D2_HZ = 73.42;

export const PENTATONIC_HZ = Object.freeze([
  146.83, // D3
  174.61, // F3
  196.00, // G3
  220.00, // A3
  261.63, // C4
  293.66, // D4
  329.63, // E4
  349.23, // F4
  440.00, // A4
]);

// Subtle per-ball pitch steps <= 520 Hz
export const BALL_CHIME_HZ = Object.freeze([
  329.63, 293.66, 311.13, 329.63, 349.23, 369.99, 392.00, 415.30,
  220.00, 440.00, 455.00, 470.00, 485.00, 500.00, 510.00, 520.00,
]);

// 32-step (2-bar) contemplative Ender's-Game-style D-minor space-techno melody (<= 392 Hz)
const ZEN_MELODY_HZ = Object.freeze([
  146.83, 0, 220.00, 0, 349.23, 0, 329.63, 293.66,
  261.63, 0, 220.00, 0, 196.00, 0, 220.00, 0,
  146.83, 0, 261.63, 0, 392.00, 0, 349.23, 329.63,
  293.66, 0, 220.00, 174.61, 146.83, 0, 0, 0,
]);

const BRAILLE_LEVELS = ["\u2800", "\u2840", "\u2844", "\u2846", "\u2847", "\u28F7", "\u28FF"];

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
    this.noiseBuffer = null;
    this.timerId = null;
    this.step = 0;
    this.running = false;
    this.clackEnabled = false; // Sensory-friendly soft felt tap by default; toggleable
    this.lastEventTime = new Map();
  }

  ensureContext() {
    if (this.ctx) return true;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return false;

    this.ctx = new AudioCtx();
    this.masterFilter = this.ctx.createBiquadFilter();
    this.masterFilter.type = "lowpass";
    this.masterFilter.frequency.value = MAX_FREQ_HZ;
    this.masterFilter.Q.value = 0.55;

    this.masterGain = this.ctx.createGain();
    this.masterGain.gain.value = 0.25;

    this.masterFilter.connect(this.masterGain);
    this.masterGain.connect(this.ctx.destination);

    const len = Math.floor(this.ctx.sampleRate * 0.025);
    this.noiseBuffer = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = this.noiseBuffer.getChannelData(0);
    for (let i = 0; i < len; i += 1) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (len * 0.2));
    }
    return true;
  }

  toggle() {
    if (this.running) {
      this.stop();
      return false;
    }
    if (!this.ensureContext()) return false;
    if (this.ctx.state === "suspended") this.ctx.resume();
    this.running = true;
    const sixteenthMs = Math.round((60_000 / PULSE_BPM) / 4);
    this.tick();
    this.timerId = window.setInterval(() => this.tick(), sixteenthMs);
    return true;
  }

  toggleClack() {
    this.clackEnabled = !this.clackEnabled;
    return this.clackEnabled;
  }

  stop() {
    this.running = false;
    if (this.timerId !== null) {
      window.clearInterval(this.timerId);
      this.timerId = null;
    }
  }

  canTrigger(key, minGapSec = 0.05) {
    if (!this.ctx) return false;
    const now = this.ctx.currentTime;
    const prev = this.lastEventTime.get(key) || -10;
    if (now - prev < minGapSec) return false;
    this.lastEventTime.set(key, now);
    return true;
  }

  /** 68 BPM contemplative zero-gravity techno melody + warm sub-pulse (<= 850 Hz). */
  tick() {
    if (!this.ctx || !this.running) return;
    const now = this.ctx.currentTime;
    const pos = this.step % 32;

    // 1. Calm 68 BPM heartbeat kick on quarter notes
    if (pos % 4 === 0) {
      this.playWarmKick(now, pos % 16 === 0 ? 0.22 : 0.16);
    }

    // 2. Deep D2 (73.42 Hz) rolling off-beat sub-bass
    if (pos % 4 === 2) {
      this.playSubPulse(now, DRONE_D2_HZ, 0.32, 0.11);
    }

    // 3. Contemplative Ender's-Game-style D-minor synth lead melody
    const leadHz = ZEN_MELODY_HZ[pos];
    if (leadHz > 0) {
      this.playMelodyVoice(now, leadHz, 0.78, 0.065);
    }

    this.step += 1;
  }

  playWarmKick(time, peakGain) {
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(92, time);
    osc.frequency.exponentialRampToValueAtTime(46, time + 0.14);

    gain.gain.setValueAtTime(0.0001, time);
    gain.gain.linearRampToValueAtTime(peakGain, time + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, time + 0.34);

    osc.connect(gain);
    gain.connect(this.masterFilter);
    osc.start(time);
    osc.stop(time + 0.36);
  }

  playSubPulse(time, freqHz, durationSec, peakGain) {
    const osc = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const env = this.ctx.createGain();

    osc.type = "triangle";
    osc.frequency.setValueAtTime(freqHz, time);

    filter.type = "lowpass";
    filter.frequency.setValueAtTime(160, time);

    env.gain.setValueAtTime(0.0001, time);
    env.gain.linearRampToValueAtTime(peakGain, time + 0.02);
    env.gain.exponentialRampToValueAtTime(0.0001, time + durationSec);

    osc.connect(filter);
    filter.connect(env);
    env.connect(this.masterFilter);

    osc.start(time);
    osc.stop(time + durationSec + 0.03);
  }

  playMelodyVoice(time, freqHz, durationSec, peakGain) {
    const f1 = Math.min(MAX_FREQ_HZ, freqHz);
    const osc = this.ctx.createOscillator();
    const sub = this.ctx.createOscillator();
    const subGain = this.ctx.createGain();
    const filter = this.ctx.createBiquadFilter();
    const env = this.ctx.createGain();

    osc.type = "triangle";
    osc.frequency.setValueAtTime(f1, time);

    sub.type = "sine";
    sub.frequency.setValueAtTime(f1 * 0.5, time);
    subGain.gain.value = 0.35;

    filter.type = "lowpass";
    filter.frequency.setValueAtTime(520, time);
    filter.Q.value = 1.2;

    env.gain.setValueAtTime(0.0001, time);
    env.gain.linearRampToValueAtTime(peakGain, time + 0.045);
    env.gain.exponentialRampToValueAtTime(0.0001, time + durationSec);

    osc.connect(filter);
    sub.connect(subGain);
    subGain.connect(filter);
    filter.connect(env);
    env.connect(this.masterFilter);

    osc.start(time);
    sub.start(time);
    osc.stop(time + durationSec + 0.04);
    sub.stop(time + durationSec + 0.04);
  }

  /** Ball contact: either crisp toggleable clack (<= 850 Hz) or gentle sensory-friendly felt tap. */
  playBallChime(ballId = 1, speedNorm = 0.5) {
    if (!this.running || !this.ctx) return;
    const idx = Math.abs(Math.trunc(ballId)) % BALL_CHIME_HZ.length;
    if (!this.canTrigger("ball-" + idx, 0.055)) return;

    const now = this.ctx.currentTime;
    const baseHz = BALL_CHIME_HZ[idx];
    const amp = 0.05 + Math.max(0, Math.min(1, speedNorm)) * 0.13;

    if (this.clackEnabled) {
      // Crisp phenolic clack capped strictly <= 850 Hz
      const osc = this.ctx.createOscillator();
      const env = this.ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(Math.min(MAX_FREQ_HZ, baseHz * 1.6), now);
      osc.frequency.exponentialRampToValueAtTime(baseHz * 0.85, now + 0.024);

      env.gain.setValueAtTime(0.0001, now);
      env.gain.linearRampToValueAtTime(amp * 1.2, now + 0.0015);
      env.gain.exponentialRampToValueAtTime(0.0001, now + 0.028);

      osc.connect(env);
      env.connect(this.masterFilter);
      osc.start(now);
      osc.stop(now + 0.032);

      if (this.noiseBuffer) {
        const src = this.ctx.createBufferSource();
        const bp = this.ctx.createBiquadFilter();
        const nEnv = this.ctx.createGain();
        src.buffer = this.noiseBuffer;
        bp.type = "bandpass";
        bp.frequency.setValueAtTime(810, now);
        bp.Q.value = 3.0;
        nEnv.gain.setValueAtTime(amp * 0.95, now);
        nEnv.gain.exponentialRampToValueAtTime(0.0001, now + 0.014);
        src.connect(bp);
        bp.connect(nEnv);
        nEnv.connect(this.masterFilter);
        src.start(now);
        src.stop(now + 0.018);
      }
    } else {
      // Sensory-friendly gentle muted felt tap (zero sharp transient)
      const osc = this.ctx.createOscillator();
      const env = this.ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(baseHz * 0.75, now);
      osc.frequency.exponentialRampToValueAtTime(baseHz * 0.5, now + 0.065);

      env.gain.setValueAtTime(0.0001, now);
      env.gain.linearRampToValueAtTime(amp * 0.65, now + 0.012);
      env.gain.exponentialRampToValueAtTime(0.0001, now + 0.075);

      osc.connect(env);
      env.connect(this.masterFilter);
      osc.start(now);
      osc.stop(now + 0.08);
    }
  }

  /** Soft rubber cushion thud. */
  playCushionPing(bounceCount = 1, speedNorm = 0.5) {
    if (!this.running || !this.ctx || !this.canTrigger("rail", 0.05)) return;
    const now = this.ctx.currentTime;
    const amp = 0.045 + Math.max(0, Math.min(1, speedNorm)) * 0.08;
    this.playSubPulse(now, 115, 0.08, amp);
  }

  /** Clear, warm two-note descending fifth + leather cup thud whenever a ball sinks. */
  playPocketDrop(ballId = 1) {
    if (!this.running || !this.ctx) return;
    const now = this.ctx.currentTime;
    this.playWarmKick(now, 0.24);
    this.playMelodyVoice(now, 293.66, 0.32, 0.11); // D4
    this.playMelodyVoice(now + 0.12, 220.00, 0.45, 0.10); // A3
  }
}
