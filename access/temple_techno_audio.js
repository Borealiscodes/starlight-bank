/**
 * Slot 5 (v2.2): Dark Hypnotic Dub-Techno Loop & Phenolic Billiard Clack Synthesizer
 * File: access/temple_techno_audio.js
 * Zero dependencies | Mute-by-default | Hard <= 850 Hz master low-pass ceiling
 */

export const MAX_FREQ_HZ = 850;
export const PULSE_BPM = 114;
export const DRONE_D2_HZ = 73.42;

// Dark D-minor triad / fifth frequencies strictly <= 440 Hz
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

// Subtle per-ball acoustic body resonances (360 Hz - 620 Hz, <= 850 Hz with partials)
export const BALL_CHIME_HZ = Object.freeze([
  480.00, // 0: Cue ball
  410.00, // 1: Yellow solid
  425.00, // 2: Blue solid
  440.00, // 3: Red solid
  455.00, // 4: Purple solid
  470.00, // 5: Orange solid
  490.00, // 6: Green solid
  505.00, // 7: Maroon solid
  360.00, // 8: 8-Ball (heavier low thud)
  520.00, // 9: Yellow stripe
  535.00, // 10: Blue stripe
  550.00, // 11: Red stripe
  565.00, // 12: Purple stripe
  580.00, // 13: Orange stripe
  595.00, // 14: Green stripe
  610.00, // 15: Maroon stripe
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
    this.masterFilter.Q.value = 0.6;

    this.masterGain = this.ctx.createGain();
    this.masterGain.gain.value = 0.26;

    this.masterFilter.connect(this.masterGain);
    this.masterGain.connect(this.ctx.destination);

    // Precompute tiny 40ms noise burst buffer for crisp billiard clacks & dark hats
    const len = Math.floor(this.ctx.sampleRate * 0.04);
    this.noiseBuffer = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = this.noiseBuffer.getChannelData(0);
    for (let i = 0; i < len; i += 1) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (len * 0.25));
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

  stop() {
    this.running = false;
    if (this.timerId !== null) {
      window.clearInterval(this.timerId);
      this.timerId = null;
    }
  }

  canTrigger(key, minGapSec = 0.045) {
    if (!this.ctx) return false;
    const now = this.ctx.currentTime;
    const prev = this.lastEventTime.get(key) || -10;
    if (now - prev < minGapSec) return false;
    this.lastEventTime.set(key, now);
    return true;
  }

  /** 114 BPM dark hypnotic dub-techno 16-step loop (all <= 850 Hz). */
  tick() {
    if (!this.ctx || !this.running) return;
    const now = this.ctx.currentTime;
    const bar = Math.floor(this.step / 16);
    const pos = this.step % 16;

    // 1. Steady 4/4 deep dark kick (steps 0, 4, 8, 12)
    if (pos % 4 === 0) {
      this.playDarkKick(now, pos === 0 ? 0.28 : 0.23);
    }

    // 2. Rolling off-beat dark sub-bass pulse (D2 = 73.42 Hz, F2 = 87.31 Hz)
    if (pos % 4 === 2 || pos === 7 || pos === 15) {
      const bassHz = pos === 15 ? 87.31 : 73.42;
      this.playSubBass(now, bassHz, 0.22, pos % 4 === 2 ? 0.16 : 0.09);
    }

    // 3. Muted low-frequency air hat on off-beats (band-passed at 620 Hz, <= 850 Hz)
    if (pos % 4 === 2) {
      this.playFilteredNoise(now, 620, 4.5, 0.035, 0.035);
    }

    // 4. Hypnotic filtered Dm9 dub-techno chord stab every 2 bars (step 6)
    if (pos === 6 && bar % 2 === 0) {
      const cutoff = 260 + ((bar >> 1) % 4) * 45; // Slow dark filter sweep 260..395 Hz
      this.playDarkDubChord(now, cutoff, 0.055);
    }

    this.step += 1;
  }

  playDarkKick(time, peakGain) {
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(98, time);
    osc.frequency.exponentialRampToValueAtTime(44, time + 0.11);

    gain.gain.setValueAtTime(0.0001, time);
    gain.gain.linearRampToValueAtTime(peakGain, time + 0.006);
    gain.gain.exponentialRampToValueAtTime(0.0001, time + 0.28);

    osc.connect(gain);
    gain.connect(this.masterFilter);
    osc.start(time);
    osc.stop(time + 0.3);
  }

  playSubBass(time, freqHz, durationSec, peakGain) {
    const osc = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const env = this.ctx.createGain();

    osc.type = "sawtooth";
    osc.frequency.setValueAtTime(freqHz, time);

    filter.type = "lowpass";
    filter.frequency.setValueAtTime(145, time);
    filter.Q.value = 1.4;

    env.gain.setValueAtTime(0.0001, time);
    env.gain.linearRampToValueAtTime(peakGain, time + 0.015);
    env.gain.exponentialRampToValueAtTime(0.0001, time + durationSec);

    osc.connect(filter);
    filter.connect(env);
    env.connect(this.masterFilter);

    osc.start(time);
    osc.stop(time + durationSec + 0.03);
  }

  playDarkDubChord(time, cutoffHz, peakGain) {
    // D minor 9th voicing strictly <= 330 Hz
    const notes = [146.83, 174.61, 220.00, 261.63, 329.63];
    const filter = this.ctx.createBiquadFilter();
    const env = this.ctx.createGain();

    filter.type = "lowpass";
    filter.frequency.setValueAtTime(cutoffHz, time);
    filter.frequency.exponentialRampToValueAtTime(160, time + 0.85);
    filter.Q.value = 2.0;

    env.gain.setValueAtTime(0.0001, time);
    env.gain.linearRampToValueAtTime(peakGain, time + 0.03);
    env.gain.exponentialRampToValueAtTime(0.0001, time + 0.95);

    filter.connect(env);
    env.connect(this.masterFilter);

    for (const hz of notes) {
      const osc = this.ctx.createOscillator();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(hz, time);
      osc.connect(filter);
      osc.start(time);
      osc.stop(time + 1.0);
    }
  }

  playFilteredNoise(time, centerHz, qVal, peakGain, durationSec) {
    if (!this.noiseBuffer) return;
    const src = this.ctx.createBufferSource();
    const bp = this.ctx.createBiquadFilter();
    const env = this.ctx.createGain();

    src.buffer = this.noiseBuffer;
    bp.type = "bandpass";
    bp.frequency.setValueAtTime(Math.min(MAX_FREQ_HZ, centerHz), time);
    bp.Q.value = qVal;

    env.gain.setValueAtTime(peakGain, time);
    env.gain.exponentialRampToValueAtTime(0.0001, time + durationSec);

    src.connect(bp);
    bp.connect(env);
    env.connect(this.masterFilter);
    src.start(time);
    src.stop(time + durationSec + 0.01);
  }

  /** Dry, crisp phenolic-resin billiard ball clack (35ms transient, <= 850 Hz). */
  playBallChime(ballId = 1, speedNorm = 0.5, pan = 0) {
    if (!this.running || !this.ctx) return;
    const idx = Math.abs(Math.trunc(ballId)) % BALL_CHIME_HZ.length;
    if (!this.canTrigger("ball-" + idx, 0.05)) return;

    const now = this.ctx.currentTime;
    const f1 = BALL_CHIME_HZ[idx];
    const f2 = Math.min(MAX_FREQ_HZ, f1 * 1.42);
    const amp = 0.06 + Math.max(0, Math.min(1, speedNorm)) * 0.14;

    const osc1 = this.ctx.createOscillator();
    const osc2 = this.ctx.createOscillator();
    const env = this.ctx.createGain();

    osc1.type = "sine";
    osc1.frequency.setValueAtTime(f1, now);
    osc2.type = "sine";
    osc2.frequency.setValueAtTime(f2, now);

    // Ultra-crisp 2ms snap + 34ms dry decay (zero lingering ring)
    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(amp, now + 0.002);
    env.gain.exponentialRampToValueAtTime(0.0001, now + 0.036);

    osc1.connect(env);
    osc2.connect(env);
    env.connect(this.masterFilter);

    osc1.start(now);
    osc2.start(now);
    osc1.stop(now + 0.042);
    osc2.stop(now + 0.042);

    // Subtle 18ms contact click transient at 680 Hz
    this.playFilteredNoise(now, 680, 2.5, amp * 0.55, 0.018);
  }

  /** Soft, muffled rubber-rail cushion thud (145 Hz low-pass thump). */
  playCushionPing(bounceCount = 1, speedNorm = 0.5) {
    if (!this.running || !this.ctx || !this.canTrigger("rail", 0.05)) return;
    const now = this.ctx.currentTime;
    const amp = 0.05 + Math.max(0, Math.min(1, speedNorm)) * 0.09;
    this.playSubBass(now, 118, 0.075, amp);
  }

  /** Deep leather pocket drop thud + low resonant settle (<= 240 Hz). */
  playPocketDrop(ballId = 1) {
    if (!this.running || !this.ctx) return;
    const now = this.ctx.currentTime;
    this.playDarkKick(now, 0.22);
    this.playSubBass(now + 0.07, 98.0, 0.18, 0.14);
  }
}
