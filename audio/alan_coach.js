/**
 * Slot 10 (v2.7.6): Friendly BCA-Style GB Alan Instructor (Unlocked WebAudio WAV + aria-live Fallback)
 * File: audio/alan_coach.js
 * Zero dependencies | Lowercase TTS phonetic hygiene (Gate A4 & Gate V4)
 */

const PHONETIC_REPLACEMENTS = Object.freeze([
  [/massé|masse/gi, "mah-say"],
  [/carom/gi, "kah-rum"],
  [/euclidean/gi, "yoo-klid-ee-an"],
  [/lorentz/gi, "lor-ents"],
  [/q16\.16/gi, "queue sixteen dot sixteen"],
  [/\bBCA\b/g, "bee see ay"],
  [/\bAPA\b/g, "ay pee ay"],
  [/\bWPA\b/g, "double-yoo pee ay"],
  [/\bAI\b/g, "ay eye"],
]);

export function normalizeForAlanTTS(text) {
  let out = String(text || "");
  for (const [pattern, replacement] of PHONETIC_REPLACEMENTS) {
    out = out.replace(pattern, replacement);
  }
  out = out.replace(/\b[A-Z]{2,}\b/g, (m) => m.toLowerCase().split("").join(" "));
  return out.toLowerCase();
}

const ALL_CUE_KEYS = Object.freeze([
  "drill_1_bank", "drill_2_pace", "drill_3_stun", "drill_4_draw_follow",
  "drill_5_english", "drill_6_carom", "drill_7_jump_masse",
  "pot_pace", "pot_draw", "pot_english", "pot_clean", "scratch_tip"
]);

export class AlanCoach {
  constructor() {
    this.voiceEnabled = false;
    this.audioCtx = null;
    this.buffers = new Map();
    this.currentSource = null;
  }

  attachAudioContext(ctx) {
    if (ctx) this.audioCtx = ctx;
  }

  async preloadCue(cueKey) {
    if (!cueKey || this.buffers.has(cueKey) || !this.audioCtx || typeof fetch === "undefined") return;
    try {
      const resp = await fetch(`./audio/wav/${cueKey}.wav`);
      if (!resp.ok) return;
      const arr = await resp.arrayBuffer();
      const buf = await this.audioCtx.decodeAudioData(arr);
      this.buffers.set(cueKey, buf);
    } catch (_) {}
  }

  toggleVoice(externalCtx = null) {
    if (externalCtx) this.attachAudioContext(externalCtx);
    this.voiceEnabled = !this.voiceEnabled;
    if (this.voiceEnabled) {
      if (!this.audioCtx && typeof window !== "undefined") {
        const Ctx = window.AudioContext || window.webkitAudioContext;
        if (Ctx) this.audioCtx = new Ctx();
      }
      if (this.audioCtx && this.audioCtx.state === "suspended") {
        this.audioCtx.resume().catch(() => {});
      }
      for (const k of ALL_CUE_KEYS) this.preloadCue(k);
      this.speak("Welcome to the academy table.", "pot_clean");
    } else if (this.currentSource) {
      try { this.currentSource.stop(); } catch (_) {}
    }
    return this.voiceEnabled;
  }

  evaluateShotDetailed(telemetry) {
    const {
      tipY = 0,
      tipX = 0,
      elevationDeg = 0,
      powerPct = 50,
      pocketedIds = [],
      firstHitId = null,
      bounces = 0,
    } = telemetry;

    const cueScratched = pocketedIds.includes(0);
    const objectPots = pocketedIds.filter((id) => id !== 0);

    if (cueScratched) {
      return {
        cueKey: "scratch_tip",
        text: "Unlucky scratch—try half a tip below center next time so the cue ball holds along the ninety-degree tangent line.",
      };
    }
    if (elevationDeg >= 35 && firstHitId !== null) {
      return {
        cueKey: "drill_7_jump_masse",
        text: elevationDeg > 65
          ? "Lovely masse curve around the blocker—steady bridge and smooth follow-through."
          : "Clean elevated jump over the obstacle—nicely judged pace.",
      };
    }
    if (objectPots.length > 0 && powerPct <= 48) {
      return {
        cueKey: "pot_pace",
        text: "Textbook pocket speed—the ball dropped softly into the heart of the pocket, leaving easy shape.",
      };
    }
    if (objectPots.length > 0 && tipY <= -0.35) {
      return {
        cueKey: "pot_draw",
        text: "Crisp draw stroke—one tip low pulled the cue ball right back across the felt after contact.",
      };
    }
    if (objectPots.length > 0 && Math.abs(tipX) >= 0.25) {
      return {
        cueKey: "pot_english",
        text: "Well-judged english—notice how that side spin shaped your rebound angle off the cushion.",
      };
    }
    if (objectPots.length > 0) {
      return {
        cueKey: "pot_clean",
        text: "Nicely potted—keep your stroke smooth and watch where the ninety-degree tangent line sends the cue ball.",
      };
    }
    if (firstHitId === null) {
      return {
        cueKey: "drill_3_stun",
        text: "Missed contact—line up the ghost-ball circle two radii behind your target ball before stroking.",
      };
    }
    if (bounces >= 2) {
      return {
        cueKey: "drill_1_bank",
        text: "Good multi-rail bank read—try toggling mirror unfold to check the straight-line geometry.",
      };
    }
    return {
      cueKey: "pot_clean",
      text: "Solid hit—adjust your aim a fraction and keep your cue level through the ball.",
    };
  }

  evaluateShot(telemetry) {
    return this.evaluateShotDetailed(telemetry).text;
  }

  speakFallbackWebSpeech(phoneticText) {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    try {
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(phoneticText);
      const voices = window.speechSynthesis.getVoices ? window.speechSynthesis.getVoices() : [];
      const gbVoice = voices.find((v) => v.lang && v.lang.toLowerCase().includes("en-gb"));
      if (gbVoice) utter.voice = gbVoice;
      utter.rate = 0.95;
      window.speechSynthesis.speak(utter);
    } catch (_) {}
  }

  speak(rawMessage, cueKey = null) {
    const phoneticText = normalizeForAlanTTS(rawMessage);
    if (!this.voiceEnabled || typeof window === "undefined") return phoneticText;

    if (cueKey && this.audioCtx) {
      if (this.audioCtx.state === "suspended") {
        this.audioCtx.resume().catch(() => {});
      }
      const cached = this.buffers.get(cueKey);
      if (cached) {
        try {
          if (this.currentSource) {
            try { this.currentSource.stop(); } catch (_) {}
          }
          const src = this.audioCtx.createBufferSource();
          src.buffer = cached;
          src.connect(this.audioCtx.destination);
          src.start(0);
          this.currentSource = src;
          return phoneticText;
        } catch (_) {}
      } else {
        // Preload WAV in background for future shots, and speak synchronously right now so mobile browsers never drop it
        this.preloadCue(cueKey);
        this.speakFallbackWebSpeech(phoneticText);
        return phoneticText;
      }
    }

    this.speakFallbackWebSpeech(phoneticText);
    return phoneticText;
  }
}
