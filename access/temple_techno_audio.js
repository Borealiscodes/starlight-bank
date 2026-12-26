/**
 * Slot 5 (v2.5): Warm D-Minor/F-Major Game Loop & Momentum-Coupled Billiard Crack
 * File: access/temple_techno_audio.js
 * Zero dependencies | Mute-by-default | Hard <= 850 Hz master low-pass ceiling
 */

export const MAX_FREQ_HZ = 850;
export const PULSE_BPM = 72;
export const DRONE_D2_HZ = 73.42;

// Pure D-minor / F-major scale (D, E, F, G, A, C) — zero tritones, always consonant
export const PENTATONIC_HZ = Object.freeze([
  146.83, // D3
  164.81, // E3
  174.61, // F3
  196.00, // G3
  220.00, // A3
  261.63, // C4
  293.66, // D4
  329.63, // E4
  349.23, // F4
  440.00, // A4
]);

// Spherical acoustic modes (490 Hz - 565 Hz; 1.48x mode <= 836 Hz < 850 Hz)
export const BALL_CHIME_HZ = Object.freeze([
  530.0, 500.0, 504.0, 508.0, 512.0, 516.0, 520.0, 524.0,
  490.0, 534.0, 538.0, 542.0, 546.0, 550.0, 555.0, 560.0,
]);

// 64-step warm, flowing Rhodes/felt-piano arpeggio loop (pure D, E, F, G, A, C)
const WARM_ARP_HZ = Object.freeze([
  // Bar 1: Dm9 (D3 - A3 - E4 - F4 - E4 - A3)
  146.83, 220.00, 329.63, 349.23, 329.63, 220.00, 293.66, 220.00,
  146.83, 220.00, 329.63, 349.23, 440.00, 349.23, 329.63, 220.00,
  // Bar 2: Fmaj7 (F3 - C4 - E4 - G4 - E4 - C4)
  174.61, 261.63, 329.63, 392.00, 329.63, 261.63, 349.23, 261.63,
  174.61, 261.63, 329.63, 392.00, 440.00, 392.00, 329.63, 261.63,
  // Bar 3: Am7 (A2 - E3 - G3 - C4 - D4 - C4)
  110.00, 164.81, 196.00, 261.63, 293.66, 261.63, 196.00, 164.81,
  110.00, 164.81, 220.00, 261.63, 329.63, 261.63, 220.00, 164.81,
  // Bar 4: C6 -> Dm9 cadence (C3 - G3 - A3 - D4 - E4 - D4)
  130.81, 196.00, 220.00, 293.66, 329.63, 293.66, 220.00, 196.00,
  146.83, 220.00, 293.66, 329.63, 293.66, 220.00, 146.83, 0,
]);

// Slow, warm root bass notes on bar half-notes (<= 175 Hz)
const WARM_BASS_HZ = Object.freeze([
  73.42,  0, 0, 0, 0, 0, 0, 0, 110.00, 0, 0, 0, 0, 0, 0, 0,
  87.31,  0, 0, 0, 0, 0, 0, 0, 130.81, 0, 0, 0, 0, 0, 0, 0,
  110.00, 0, 0, 0, 0, 0, 0, 0, 82.41,  0, 0, 0, 0, 0, 0, 0,
  65.41,  0, 0, 0, 0, 0, 0, 0, 73.42,  0, 0, 0, 0, 0, 0, 0,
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
    this.musicGain = null;
    this.sfxGain = null;
    this.impulseBuffer = null;
    this.timerId = null;
    this.step = 0;
    this.running = false;
    this.clackEnabled = true; // Momentum-coupled crack enabled by default; toggleable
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
    this.masterFilter.Q.value = 0.5;

    // Separate gentle music bus (quiet background warmth) from crisp SFX bus
    this.musicGain = this.ctx.createGain();
    this.musicGain.gain.value = 0.11;

    this.sfxGain = this.ctx.createGain();
    this.sfxGain.gain.value = 0.34;

    this.musicGain.connect(this.masterFilter);
    this.sfxGain.connect(this.masterFilter);
    this.masterFilter.connect(this.ctx.destination);

    // Ultra-tight 4ms physical shockwave spike for realistic billiard ball crack
    const len = Math.max(8, Math.floor(this.ctx.sampleRate * 0.004));
    this.impulseBuffer = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = this.impulseBuffer.getChannelData(0);
    for (let i = 0; i < len; i += 1) {
      data[i] = i === 0 ? 1.0 : (Math.random() * 2 - 1) * Math.exp(-i / (len * 0.15));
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

  canTrigger(key, minGapSec = 0.035) {
    if (!this.ctx) return false;
    const now = this.ctx.currentTime;
    const prev = this.lastEventTime.get(key) || -10;
    if (now - prev < minGapSec) return false;
    this.lastEventTime.set(key, now);
    return true;
  }

  tick() {
    if (!this.ctx || !this.running) return;
    const now = this.ctx.currentTime;
    const pos = this.step % 64;

    // 1. Subtle, warm felt-piano arpeggio note
    const arpHz = WARM_ARP_HZ[pos];
    if (arpHz > 0) {
      this.playFeltNote(now, arpHz, 0.85, 0.16);
    }

    // 2. Deep, slow root bass every half-bar
    const bassHz = WARM_BASS_HZ[pos];
    if (bassHz > 0) {
      this.playWarmBass(now, bassHz, 1.4, 0.24);
    }

    this.step += 1;
  }

  playFeltNote(time, freqHz, durationSec, peakGain) {
    const f1 = Math.min(MAX_FREQ_HZ, freqHz);
    const osc = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const env = this.ctx.createGain();

    osc.type = "triangle";
    osc.frequency.setValueAtTime(f1, time);

    filter.type = "lowpass";
    filter.frequency.setValueAtTime(460, time);
    filter.Q.value = 0.7;

    env.gain.setValueAtTime(0.0001, time);
    env.gain.linearRampToValueAtTime(peakGain, time + 0.03);
    env.gain.exponentialRampToValueAtTime(0.0001, time + durationSec);

    osc.connect(filter);
    filter.connect(env);
    env.connect(this.musicGain);

    osc.start(time);
    osc.stop(time + durationSec + 0.04);
  }

  playWarmBass(time, freqHz, durationSec, peakGain) {
    const osc = this.ctx.createOscillator();
    const env = this.ctx.createGain();

    osc.type = "sine";
    osc.frequency.setValueAtTime(Math.min(MAX_FREQ_HZ, freqHz), time);

    env.gain.setValueAtTime(0.0001, time);
    env.gain.linearRampToValueAtTime(peakGain, time + 0.06);
    env.gain.exponentialRampToValueAtTime(0.0001, time + durationSec);

    osc.connect(env);
    env.connect(this.musicGain);

    osc.start(time);
    osc.stop(time + durationSec + 0.05);
  }

  /**
   * Momentum-coupled billiard impact:
   *   - Scales dynamically with impact speedNorm (soft touch vs hard break crack)
   *   - Clack ON: crisp phenolic sphere crack (530 Hz + 785 Hz resonant modes + 4ms impulse)
   *   - Clack OFF: gentle sensory-friendly muted felt tap
   */
  playBallChime(ballId = 1, speedNorm = 0.5) {
    if (!this.running || !this.ctx) return;
    const idx = Math.abs(Math.trunc(ballId)) % BALL_CHIME_HZ.length;
    if (!this.canTrigger("ball-" + idx, 0.035)) return;

    const now = this.ctx.currentTime;
    const f1 = BALL_CHIME_HZ[idx];
    const clampedSpeed = Math.max(0.05, Math.min(1.5, speedNorm));
    // Non-linear momentum curve: soft rolls stay quiet, hard strokes crack sharply
    const momentum = Math.pow(clampedSpeed, 1.35);

    if (this.clackEnabled && this.impulseBuffer) {
      const f2 = Math.min(MAX_FREQ_HZ, f1 * 1.48);
      const gainScale = Math.min(1.0, 0.14 + momentum * 0.85);

      for (const [modeHz, weight, decay] of [[f1, 1.0, 0.022], [f2, 1.15, 0.014]]) {
        const src = this.ctx.createBufferSource();
        const bp = this.ctx.createBiquadFilter();
        const env = this.ctx.createGain();

        src.buffer = this.impulseBuffer;
        bp.type = "bandpass";
        bp.frequency.setValueAtTime(modeHz, now);
        bp.Q.value = 18.0;

        env.gain.setValueAtTime(gainScale * weight * 6.5, now);
        env.gain.exponentialRampToValueAtTime(0.0001, now + decay);

        src.connect(bp);
        bp.connect(env);
        env.connect(this.sfxGain);
        src.start(now);
        src.stop(now + decay + 0.006);
      }
    } else {
      // Gentle sensory-friendly muted felt tap
      const osc = this.ctx.createOscillator();
      const env = this.ctx.createGain();
      const amp = Math.min(0.35, 0.04 + momentum * 0.22);

      osc.type = "sine";
      osc.frequency.setValueAtTime(f1 * 0.52, now);
      osc.frequency.exponentialRampToValueAtTime(f1 * 0.36, now + 0.05);

      env.gain.setValueAtTime(0.0001, now);
      env.gain.linearRampToValueAtTime(amp, now + 0.008);
      env.gain.exponentialRampToValueAtTime(0.0001, now + 0.058);

      osc.connect(env);
      env.connect(this.sfxGain);
      osc.start(now);
      osc.stop(now + 0.065);
    }
  }

  /** Soft rubber cushion thud scaled by rail impact momentum. */
  playCushionPing(bounceCount = 1, speedNorm = 0.5) {
    if (!this.running || !this.ctx || !this.canTrigger("rail", 0.04)) return;
    const now = this.ctx.currentTime;
    const momentum = Math.pow(Math.max(0.05, Math.min(1.2, speedNorm)), 1.2);
    const osc = this.ctx.createOscillator();
    const env = this.ctx.createGain();

    osc.type = "sine";
    osc.frequency.setValueAtTime(125, now);
    osc.frequency.exponentialRampToValueAtTime(68, now + 0.07);

    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(0.04 + momentum * 0.16, now + 0.006);
    env.gain.exponentialRampToValueAtTime(0.0001, now + 0.08);



osc.connect(env);
env.connect(this.sfxGain);
osc.start(now);
osc.stop(now + 0.09);
}
/** Warm leather-pocket drop thud + consonant D4->A3 confirmation chime. */
playPocketDrop(ballId = 1) {
if (!this.running || !this.ctx) return;
const now = this.ctx.currentTime;
// Deep pocket cup thud on SFX bus
const thud = this.ctx.createOscillator();
const tEnv = this.ctx.createGain();
thud.type = "sine";
thud.frequency.setValueAtTime(95, now);
thud.frequency.exponentialRampToValueAtTime(44, now + 0.14);
tEnv.gain.setValueAtTime(0.0001, now);
tEnv.gain.linearRampToValueAtTime(0.28, now + 0.008);
tEnv.gain.exponentialRampToValueAtTime(0.0001, now + 0.18);
thud.connect(tEnv);
tEnv.connect(this.sfxGain);
thud.start(now);
thud.stop(now + 0.2);
// Clear, pleasant D4 -> A3 two-note confirmation
for (const [offset, hz] of [[0, 293.66], [0.11, 220.00]]) {
const osc = this.ctx.createOscillator();
const env = this.ctx.createGain();
osc.type = "sine";
osc.frequency.setValueAtTime(hz, now + offset);
env.gain.setValueAtTime(0.0001, now + offset);
env.gain.linearRampToValueAtTime(0.18, now + offset + 0.015);
env.gain.exponentialRampToValueAtTime(0.0001, now + offset + 0.35);
osc.connect(env);
env.connect(this.sfxGain);
osc.start(now + offset);
osc.stop(now + offset + 0.38);
}
}
}
