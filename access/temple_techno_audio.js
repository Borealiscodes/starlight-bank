/**
 * Slot 5 (v2.4): Undertale-Inspired 4-Bar Leitmotif & Spherical Billiard Impact Synth
 * File: access/temple_techno_audio.js
 * Zero dependencies | Mute-by-default | Hard <= 850 Hz master low-pass ceiling
 */

export const MAX_FREQ_HZ = 850;
export const PULSE_BPM = 76;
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

// Fundamental spherical resonance modes (480 Hz - 570 Hz; 1.48x mode <= 844 Hz < 850 Hz)
export const BALL_CHIME_HZ = Object.freeze([
  535.0, 500.0, 505.0, 510.0, 515.0, 520.0, 525.0, 530.0,
  480.0, 540.0, 545.0, 550.0, 555.0, 560.0, 565.0, 570.0,
]);

// 64-step (4-bar) Undertale-inspired lyrical D-minor leitmotif (Lead Voice <= 440 Hz)
const UNDERTALE_LEAD_HZ = Object.freeze([
  // Bar 1: Tender rising question (D4 -> A4 -> G4 -> F4 -> E4 -> D4)
  293.66, 0, 440.00, 0, 392.00, 0, 349.23, 329.63,
  293.66, 0, 0, 261.63, 293.66, 0, 220.00, 0,
  // Bar 2: Warm answer (F4 -> E4 -> D4 -> C4 -> A3 -> G3 -> A3)
  349.23, 0, 329.63, 0, 293.66, 0, 261.63, 220.00,
  196.00, 0, 220.00, 0, 174.61, 0, 0, 0,
  // Bar 3: Soaring variation (D4 -> F4 -> A4 -> G4 -> F4 -> G4 -> A4)
  293.66, 349.23, 440.00, 0, 392.00, 349.23, 392.00, 0,
  440.00, 0, 349.23, 0, 329.63, 0, 293.66, 0,
  // Bar 4: Nostalgic cadence home (C4 -> E4 -> D4 -> A3 -> D4)
  261.63, 0, 329.63, 0, 293.66, 0, 220.00, 196.00,
  174.61, 0, 196.00, 0, 146.83, 0, 0, 0,
]);

// Counter-melody & warm bassline underneath the lead (<= 220 Hz)
const UNDERTALE_BASS_HZ = Object.freeze([
  146.83, 0, 220.00, 0, 174.61, 0, 220.00, 0,
  146.83, 0, 220.00, 0, 174.61, 0, 146.83, 0,
  116.54, 0, 174.61, 0, 146.83, 0, 174.61, 0, // Bb2 -> F3 -> D3
  130.81, 0, 196.00, 0, 146.83, 0, 110.00, 0, // C3 -> G3 -> D3 -> A2
  146.83, 0, 220.00, 0, 174.61, 0, 220.00, 0,
  116.54, 0, 174.61, 0, 130.81, 0, 196.00, 0,
  130.81, 0, 196.00, 0, 110.00, 0, 164.81, 0,
  146.83, 0, 110.00, 0, 73.42,  0, 0,      0,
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
    this.impulseBuffer = null;
    this.timerId = null;
    this.step = 0;
    this.running = false;
    this.clackEnabled = false;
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

    // Precompute a crisp 6ms physical impact impulse spike for realistic billiard clacks
    const len = Math.max(8, Math.floor(this.ctx.sampleRate * 0.006));
    this.impulseBuffer = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = this.impulseBuffer.getChannelData(0);
    for (let i = 0; i < len; i += 1) {
      data[i] = (i === 0 ? 1.0 : (Math.random() * 2 - 1) * Math.exp(-i / (len * 0.18)));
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

  /** 64-step Undertale-inspired lyrical counterpoint + subtle minimal pulse. */
  tick() {
    if (!this.ctx || !this.running) return;
    const now = this.ctx.currentTime;
    const pos = this.step % 64;

    // 1. Soft, warm minimal heartbeat pulse on quarter notes
    if (pos % 4 === 0) {
      this.playWarmPulse(now, pos % 16 === 0 ? 0.17 : 0.11);
    }

    // 2. Lyrical Undertale-style music-box / celesta lead melody
    const leadHz = UNDERTALE_LEAD_HZ[pos];
    if (leadHz > 0) {
      this.playMusicBoxVoice(now, leadHz, 0.72, 0.068);
    }

    // 3. Warm counterpoint bassline
    const bassHz = UNDERTALE_BASS_HZ[pos];
    if (bassHz > 0) {
      this.playCounterBass(now, bassHz, 0.55, 0.085);
    }

    this.step += 1;
  }

  playWarmPulse(time, peakGain) {
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(86, time);
    osc.frequency.exponentialRampToValueAtTime(46, time + 0.12);

    gain.gain.setValueAtTime(0.0001, time);
    gain.gain.linearRampToValueAtTime(peakGain, time + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, time + 0.28);

    osc.connect(gain);
    gain.connect(this.masterFilter);
    osc.start(time);
    osc.stop(time + 0.3);
  }

  playMusicBoxVoice(time, freqHz, durationSec, peakGain) {
    const f1 = Math.min(MAX_FREQ_HZ, freqHz);
    const f2 = Math.min(MAX_FREQ_HZ, f1 * 2.0);
    const osc1 = this.ctx.createOscillator();
    const osc2 = this.ctx.createOscillator();
    const overGain = this.ctx.createGain();
    const env = this.ctx.createGain();

    osc1.type = "sine";
    osc1.frequency.setValueAtTime(f1, time);

    osc2.type = "triangle";
    osc2.frequency.setValueAtTime(f2, time);
    overGain.gain.value = 0.18;

    env.gain.setValueAtTime(0.0001, time);
    env.gain.linearRampToValueAtTime(peakGain, time + 0.018);
    env.gain.exponentialRampToValueAtTime(0.0001, time + durationSec);

    osc1.connect(env);
    osc2.connect(overGain);
    overGain.connect(env);
    env.connect(this.masterFilter);

    osc1.start(time);
    osc2.start(time);
    osc1.stop(time + durationSec + 0.04);
    osc2.stop(time + durationSec + 0.04);
  }

  playCounterBass(time, freqHz, durationSec, peakGain) {
    const osc = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const env = this.ctx.createGain();

    osc.type = "triangle";
    osc.frequency.setValueAtTime(Math.min(MAX_FREQ_HZ, freqHz), time);

    filter.type = "lowpass";
    filter.frequency.setValueAtTime(280, time);

    env.gain.setValueAtTime(0.0001, time);
    env.gain.linearRampToValueAtTime(peakGain, time + 0.025);
    env.gain.exponentialRampToValueAtTime(0.0001, time + durationSec);

    osc.connect(filter);
    filter.connect(env);
    env.connect(this.masterFilter);

    osc.start(time);
    osc.stop(time + durationSec + 0.04);
  }

  /**
   * Ball collision sound:
   *  - Clack ON: Dual spherical acoustic modes (1 : 1.48 ratio) excited by a 6ms impulse spike
   *  - Clack OFF: Sensory-friendly soft muted felt tap
   */
  playBallChime(ballId = 1, speedNorm = 0.5) {
    if (!this.running || !this.ctx) return;
    const idx = Math.abs(Math.trunc(ballId)) % BALL_CHIME_HZ.length;
    if (!this.canTrigger("ball-" + idx, 0.05)) return;

    const now = this.ctx.currentTime;
    const f1 = BALL_CHIME_HZ[idx];
    const amp = 0.06 + Math.max(0, Math.min(1, speedNorm)) * 0.16;

    if (this.clackEnabled && this.impulseBuffer) {
      // Realistic solid-sphere impact: inharmonic modes f1 and 1.48*f1 (<= 844 Hz)
      const f2 = Math.min(MAX_FREQ_HZ, f1 * 1.48);
      for (const [modeHz, modeGain, decay] of [[f1, amp * 1.1, 0.024], [f2, amp * 0.9, 0.016]]) {
        const src = this.ctx.createBufferSource();
        const bp = this.ctx.createBiquadFilter();
        const env = this.ctx.createGain();
        src.buffer = this.impulseBuffer;
        bp.type = "bandpass";
        bp.frequency.setValueAtTime(modeHz, now);
        bp.Q.value = 14.0;

        env.gain.setValueAtTime(modeGain * 4.5, now);
        env.gain.exponentialRampToValueAtTime(0.0001, now + decay);

        src.connect(bp);
        bp.connect(env);
        env.connect(this.masterFilter);
        src.start(now);
        src.stop(now + decay + 0.008);
      }
    } else {
      // Sensory-friendly soft muted felt tap (default)
      const osc = this.ctx.createOscillator();
      const env = this.ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(f1 * 0.55, now);
      osc.frequency.exponentialRampToValueAtTime(f1 * 0.38, now + 0.055);

      env.gain.setValueAtTime(0.0001, now);
      env.gain.linearRampToValueAtTime(amp * 0.55, now + 0.01);
      env.gain.exponentialRampToValueAtTime(0.0001, now + 0.065);

      osc.connect(env);
      env.connect(this.masterFilter);
      osc.start(now);
      osc.stop(now + 0.07);
    }
  }

  /** Soft rubber cushion thud. */

playCushionPing(bounceCount = 1, speedNorm = 0.5) {
if (!this.running || !this.ctx || !this.canTrigger("rail", 0.05)) return;
const now = this.ctx.currentTime;
const amp = 0.045 + Math.max(0, Math.min(1, speedNorm)) * 0.08;
this.playCounterBass(now, 110, 0.08, amp);
}
/** Clear, warm two-note descending fifth + leather cup thud whenever a ball sinks. */
playPocketDrop(ballId = 1) {
if (!this.running || !this.ctx) return;
const now = this.ctx.currentTime;
this.playWarmPulse(now, 0.24);
this.playMusicBoxVoice(now, 293.66, 0.35, 0.11);
this.playMusicBoxVoice(now + 0.12, 220.00, 0.48, 0.10);
}
}
