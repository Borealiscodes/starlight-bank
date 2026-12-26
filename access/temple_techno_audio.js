/**
 * Slot 5 (v2.1): Contemplative Dub-Techno Loop & Pure Sine Temple-Bell Synthesizer
 * File: access/temple_techno_audio.js
 * Zero dependencies | Mute-by-default | Hard <= 850 Hz master low-pass ceiling
 */

export const MAX_FREQ_HZ = 850;
export const PULSE_BPM = 64;
export const DRONE_D2_HZ = 73.42;

export const PENTATONIC_HZ = Object.freeze([
  146.83, 174.61, 196.00, 220.00, 261.63, 293.66, 329.63, 392.00, 440.00,
]);

export const BALL_CHIME_HZ = Object.freeze([
  293.66, 329.63, 349.23, 392.00, 440.00, 493.88, 523.25, 587.33,
  220.00, 311.13, 369.99, 415.30, 466.16, 554.37, 622.25, 659.25,
]);

const SUB_BASS_PATTERN = Object.freeze([
  73.42, 0, 73.42, 87.31, 73.42, 0, 110.00, 87.31,
  73.42, 0, 73.42, 98.00, 87.31, 0, 73.42, 0,
]);

const BELL_ARP_STEPS = Object.freeze([0, -1, 4, -1, 2, -1, -1, 6, 1, -1, 5, -1, 3, -1, 7, -1]);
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
    this.masterFilter.Q.value = 0.55;

    this.masterGain = this.ctx.createGain();
    this.masterGain.gain.value = 0.24;

    this.masterFilter.connect(this.masterGain);
    this.masterGain.connect(this.ctx.destination);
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

  canTrigger(key, minGapSec = 0.14) {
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
    const bar = Math.floor(this.step / 16);
    const pos = this.step % 16;

    if (pos % 4 === 0) {
      this.playWarmKick(now, pos === 0 ? 0.22 : 0.16);
    }

    const bassHz = SUB_BASS_PATTERN[pos];
    if (bassHz > 0) {
      this.playSubBassNote(now, bassHz, 0.34, 0.13);
    }

    const arpBase = BELL_ARP_STEPS[pos];
    if (arpBase >= 0) {
      const shiftedIdx = (arpBase + (bar % 4) * 2) % PENTATONIC_HZ.length;
      this.playTempleBell(now, PENTATONIC_HZ[shiftedIdx], 0.032, 2.2, 0, false);
    }

    if (pos === 0 && bar % 2 === 0) {
      const rootIdx = (bar >> 1) % 4;
      this.playTempleBell(now, PENTATONIC_HZ[rootIdx], 0.04, 3.6, 0, false);
    }

    this.step += 1;
  }

  playWarmKick(time, peakGain) {
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(92, time);
    osc.frequency.exponentialRampToValueAtTime(48, time + 0.16);

    gain.gain.setValueAtTime(0.0001, time);
    gain.gain.linearRampToValueAtTime(peakGain, time + 0.014);
    gain.gain.exponentialRampToValueAtTime(0.0001, time + 0.38);

    osc.connect(gain);
    gain.connect(this.masterFilter);
    osc.start(time);
    osc.stop(time + 0.4);
  }

  playSubBassNote(time, freqHz, durationSec, peakGain) {
    const osc = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const env = this.ctx.createGain();

    osc.type = "triangle";
    osc.frequency.setValueAtTime(freqHz, time);

    filter.type = "lowpass";
    filter.frequency.setValueAtTime(175, time);
    filter.Q.value = 1.1;

    env.gain.setValueAtTime(0.0001, time);
    env.gain.linearRampToValueAtTime(peakGain, time + 0.025);
    env.gain.exponentialRampToValueAtTime(0.0001, time + durationSec);

    osc.connect(filter);
    filter.connect(env);
    env.connect(this.masterFilter);

    osc.start(time);
    osc.stop(time + durationSec + 0.04);
  }

  playTempleBell(time, freqHz, peakGain, decaySec = 2.4, pan = 0, useOctave = false) {
    const f1 = Math.min(MAX_FREQ_HZ, freqHz);
    const ratio = useOctave ? 1.5 : 2.0;
    const f2 = f1 * ratio <= MAX_FREQ_HZ ? f1 * ratio : f1 * 1.5;

    const osc1 = this.ctx.createOscillator();
    const osc2 = this.ctx.createOscillator();
    const partialGain = this.ctx.createGain();
    const env = this.ctx.createGain();

    osc1.type = "sine";
    osc1.frequency.setValueAtTime(f1, time);

    osc2.type = "sine";
    osc2.frequency.setValueAtTime(Math.min(MAX_FREQ_HZ, f2), time);
    partialGain.gain.value = 0.24;

    env.gain.setValueAtTime(0.0001, time);
    env.gain.linearRampToValueAtTime(peakGain, time + 0.035);
    env.gain.exponentialRampToValueAtTime(0.0001, time + decaySec);

    osc1.connect(env);
    osc2.connect(partialGain);
    partialGain.connect(env);

    if (this.ctx.createStereoPanner) {
      const panner = this.ctx.createStereoPanner();
      panner.pan.setValueAtTime(Math.max(-1, Math.min(1, pan)), time);
      env.connect(panner);
      panner.connect(this.masterFilter);
    } else {
      env.connect(this.masterFilter);
    }

    osc1.start(time);
    osc2.start(time);
    osc1.stop(time + decaySec + 0.06);
    osc2.stop(time + decaySec + 0.06);
  }

  playCushionPing(bounceCount = 1, speedNorm = 0.5, pan = 0) {
    if (!this.running || !this.ctx || !this.canTrigger("rail", 0.12)) return;
    const now = this.ctx.currentTime;
    const freq = PENTATONIC_HZ[bounceCount % 5];
    const gain = 0.03 + Math.max(0, Math.min(1, speedNorm)) * 0.045;
    this.playTempleBell(now, freq, gain, 1.8, pan, false);
  }

  playBallChime(ballId = 1, speedNorm = 0.5, pan = 0) {
    if (!this.running || !this.ctx) return;
    const idx = Math.abs(Math.trunc(ballId)) % BALL_CHIME_HZ.length;
    if (!this.canTrigger("ball-" + idx, 0.16)) return;

    const now = this.ctx.currentTime;
    const baseHz = BALL_CHIME_HZ[idx];
    const gain = 0.035 + Math.max(0, Math.min(1, speedNorm)) * 0.055;
    const isStripe = idx >= 9;
    this.playTempleBell(now, baseHz, gain, 2.5, pan, isStripe);
  }

  playPocketDrop(ballId = 1, pan = 0) {
    if (!this.running || !this.ctx) return;
    const now = this.ctx.currentTime;
    const idx = Math.abs(Math.trunc(ballId)) % BALL_CHIME_HZ.length;
    const baseHz = BALL_CHIME_HZ[idx];
    this.playTempleBell(now, baseHz, 0.065, 2.6, pan, false);
    this.playTempleBell(now + 0.18, Math.min(MAX_FREQ_HZ, baseHz * 0.75), 0.055, 3.0, pan, true);
  }
}
