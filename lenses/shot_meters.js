/**
 * Slot 3: Euclidean, Cosine, and Jaccard Shot Comparison Meters
 * File: lenses/shot_meters.js
 * Zero dependencies | Exact BigInt / Q16.16 arithmetic (1.0 === 65,536)
 *
 * Mathematical touchstone:
 *   Flyxion (December 2026), "Quadratic Invariants and Relational Distance"
 *   - Sec. 8: Cosine similarity S_C discards magnitude; chordal & angular distances are metrics
 *   - Sec. 10.2: Unified Jaccard distance d_J = 2D / (M + D), D = ||a - b||^2, M = ||a||^2 + ||b||^2
 *   - Sec. 12: Four-set witness proving d_J admits no isometric Euclidean / Hilbert embedding
 *   - Sec. 13: Dice dissimilarity (1 - S_D) violates the triangle inequality on {1}, {2}, {1, 2}
 */

import {
  Q16_ONE,
  fromQ16,
  isqrtBig,
  compareShotVectorsQ16,
} from "../core/q16_billiards.js";

/** Exact integer arccos approximation in radians for display-only readouts. */
function clampUnit(x) {
  if (x < -1) return -1;
  if (x > 1) return 1;
  return x;
}

/**
 * Evaluate a shot vector (ax, ay) against a reference vector (bx, by) across
 * all normalization regimes and return Q16.16 values plus display summaries.
 */
export function evaluateShotLenses(axQ16, ayQ16, bxQ16, byQ16) {
  const base = compareShotVectorsQ16(axQ16, ayQ16, bxQ16, byQ16);
  const scFloat = clampUnit(fromQ16(base.cosineQ16));
  const chordalFloat = Math.sqrt(Math.max(0, 2 - 2 * scFloat));
  const angularRad = Math.acos(scFloat);

  return {
    euclideanQ16: base.euclideanQ16,
    cosineQ16: base.cosineQ16,
    cosineDissimilarity: 1 - scFloat,
    chordalDistance: chordalFloat,
    angularRadians: angularRad,
    jaccardDistQ16: base.jaccardDistQ16,
    jaccardSimilarity: 1 - fromQ16(base.jaccardDistQ16),
    lorentzQ16: base.lorentzQ16,
  };
}

/**
 * Compare two finite sets represented as integer bitmasks (e.g., rail/zone hit sets)
 * using Hamming distance d_H = |A Δ B| = ||1_A - 1_B||^2, Jaccard d_J, and Dice 1 - S_D.
 */
export function compareHitMasks(maskA, maskB) {
  const a = maskA >>> 0;
  const b = maskB >>> 0;
  const inter = popcount32(a & b);
  const symDiff = popcount32(a ^ b);
  const union = inter + symDiff;
  const cardA = popcount32(a);
  const cardB = popcount32(b);

  const jaccardDist = union === 0 ? 0 : symDiff / union;
  const diceSim = cardA + cardB === 0 ? 1 : (2 * inter) / (cardA + cardB);

  return {
    hamming: symDiff,
    intersection: inter,
    union,
    jaccardSimilarity: 1 - jaccardDist,
    jaccardDistance: jaccardDist,
    sorensenDiceSimilarity: diceSim,
    sorensenDiceDissimilarity: 1 - diceSim,
  };
}

function popcount32(n) {
  let x = n >>> 0;
  let count = 0;
  while (x !== 0) {
    x &= x - 1;
    count += 1;
  }
  return count;
}

/**
 * Exact rational verification of the four-set non-Euclidean witness (Flyxion 2026, Sec. 12):
 *   A = {1} (0b001), B = {2} (0b010), C = {1, 2} (0b011), D = {1, 2, 3} (0b111)
 * Because d_J(A, B) = 1 = 1/2 + 1/2 = d_J(A, C) + d_J(C, B), any Euclidean/Hilbert embedding
 * forces C to the midpoint of AB, requiring ||D - C||^2 = 7/36, whereas d_J(C, D)^2 = 1/9 = 4/36.
 */
export function verifyFourSetJaccardObstruction() {
  const A = 0b001;
  const B = 0b010;
  const C = 0b011;
  const D = 0b111;

  const ab = compareHitMasks(A, B).jaccardDistance;
  const ac = compareHitMasks(A, C).jaccardDistance;
  const bc = compareHitMasks(B, C).jaccardDistance;
  const ad = compareHitMasks(A, D).jaccardDistance;
  const bd = compareHitMasks(B, D).jaccardDistance;
  const cd = compareHitMasks(C, D).jaccardDistance;

  const euclideanMidpointSq = (ad * ad + bd * bd) / 2 - (ab * ab) / 4; // 7/36
  const requiredJaccardSq = cd * cd;                                   // 4/36 = 1/9

  return {
    pairs: { ab, ac, bc, ad, bd, cd },
    euclideanMidpointSq,
    requiredJaccardSq,
    discrepancy: euclideanMidpointSq - requiredJaccardSq,
    isEuclideanEmbeddable: Math.abs(euclideanMidpointSq - requiredJaccardSq) < 1e-12,
    sqrtJaccardHilbertEmbeddable: true,
  };
}

/**
 * Verify that Dice dissimilarity (1 - S_D) violates the triangle inequality on {1}, {2}, {1, 2}:
 *   d_D(A, B) = 1 > 1/3 + 1/3 = d_D(A, C) + d_D(C, B).
 */
export function verifyDiceTriangleViolation() {
  const ab = compareHitMasks(0b001, 0b010).sorensenDiceDissimilarity;
  const ac = compareHitMasks(0b001, 0b011).sorensenDiceDissimilarity;
  const cb = compareHitMasks(0b011, 0b010).sorensenDiceDissimilarity;
    return {
    ab,
    ac,
    cb,
    satisfiesTriangleInequality: ab <= ac + cb + 1e-12,
  };
}

/**
 * Render concise text rows summarizing all metric lenses for accessible DOM or CLI output.
 */
export function formatShotLensRows(axQ16, ayQ16, bxQ16, byQ16) {
  const m = evaluateShotLenses(axQ16, ayQ16, bxQ16, byQ16);
  const scaleRatioQ16 = (() => {
    const na = isqrtBig(BigInt(axQ16) * BigInt(axQ16) + BigInt(ayQ16) * BigInt(ayQ16));
    const nb = isqrtBig(BigInt(bxQ16) * BigInt(bxQ16) + BigInt(byQ16) * BigInt(byQ16));
    return nb > 0n ? Number((na << 16n) / nb) : Q16_ONE;
  })();

  return [
    { lens: "Euclidean d_E", value: fromQ16(m.euclideanQ16).toFixed(3), note: "Absolute separation" },
    { lens: "Cosine S_C", value: fromQ16(m.cosineQ16).toFixed(3), note: "Direction only (scale ignored)" },
    { lens: "Chordal d_chord", value: m.chordalDistance.toFixed(3), note: "Unit-sphere metric" },
    { lens: "Angular d_angle", value: `${m.angularRadians.toFixed(3)} rad`, note: "Arc metric" },
    { lens: "Jaccard d_J", value: fromQ16(m.jaccardDistQ16).toFixed(3), note: "2D / (M + D) normalized" },
    { lens: "Magnitude ratio r", value: fromQ16(scaleRatioQ16).toFixed(3), note: "||a|| / ||b||" },
  ];
}
