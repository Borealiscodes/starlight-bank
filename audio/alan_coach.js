/**
 * Slot 10 (v2.6): Friendly BCA-Style GB Alan Instructor & Lowercase Phonetic Lock
 * File: audio/alan_coach.js
 * Zero dependencies | Lowercase TTS phonetic hygiene (Gate A4)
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

export class AlanCoach {
  constructor() {
    this.voiceEnabled = false;
  }

  toggleVoice() {
    this.voiceEnabled = !this.voiceEnabled;
    return this.voiceEnabled;
  }

  evaluateShot(telemetry) {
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
      return "Unlucky scratch—try half a tip below center next time so the cue ball holds along the ninety-degree tangent line.";
    }
    if (elevationDeg >= 35 && firstHitId !== null) {
      return elevationDeg > 65
        ? "Lovely masse curve around the blocker—steady bridge and smooth follow-through."
        : "Clean elevated jump over the obstacle—nicely judged pace.";
    }
    if (objectPots.length > 0 && powerPct <= 48) {
      return "Textbook pocket speed—the ball dropped softly into the heart of the pocket, leaving easy shape.";
    }
    if (objectPots.length > 0 && tipY <= -0.35) {
      return "Crisp draw stroke—one tip low pulled the cue ball right back across the felt after contact.";
    }
    if (objectPots.length > 0 && Math.abs(tipX) >= 0.25) {
      return "Well-judged english—notice how that side spin shaped your rebound angle off the cushion.";
    }
    if (objectPots.length > 0) {
      return "Nicely potted—keep your stroke smooth and watch where the ninety-degree tangent line sends the cue ball.";
    }
    if (firstHitId === null) {
      return "Missed contact—line up the ghost-ball circle two radii behind your target ball before stroking.";
    }
    if (bounces >= 2) {
      return "Good multi-rail bank read—try toggling mirror unfold to check the straight-line geometry.";
    }
    return "Solid hit—adjust your aim a fraction and keep your cue level through the ball.";
  }

  speak(rawMessage) {
    const phoneticText = normalizeForAlanTTS(rawMessage);
    if (!this.voiceEnabled || typeof window === "undefined" || !("speechSynthesis" in window)) {
      return phoneticText;
    }
    try {
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(phoneticText);
      utter.lang = "en-GB";
      utter.rate = 0.94;
      utter.pitch = 0.95;
      window.speechSynthesis.speak(utter);
    } catch (_) {
      // Ignore if speechSynthesis is restricted
    }
    return phoneticText;
  }
}
