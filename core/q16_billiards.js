/**
 * Slot 1: Deterministic Q16.16 Billiards, Mirror-Unfold & Quadratic Lens Kernel
 * File: core/q16_billiards.js
 * Zero dependencies | Zero floats inside simulation state (1.0 === 65536)
 *
 * Mathematical touchstone:
 *   Flyxion (December 2026), "Quadratic Invariants and Relational Distance"
 *   - Passive reflection / mirror-unfold preserves Euclidean distance d_E
 *   - Similar-figure scaling preserves quadratic homogeneity mu(F_s) = s^2 * mu(F)
 *   - Cosine similarity S_C discards magnitude; Jaccard d_J = 2D / (M + D) normalizes by M + D
 *   - Signature flip (kappa = +1 -> -1) moves from circle to Lorentz hyperbola
 */

export const Q16_ONE = 65536;
export const Q16_HALF = 32768;

/** Convert a JS number at initialization time into a signed 32-bit Q16.16 integer. */
export function toQ16(x) {
  const scaled = Math.round(x * Q16_ONE);
  if (scaled > 0x7fffffff) return 0x7fffffff;
  if (scaled < -0x80000000) return -0x80000000;
  return scaled | 0;
}

/** Convert Q16.16 back to float strictly for read-only Ledger 2 display. */
export function fromQ16(q) {
  return q / Q16_ONE;
}

/** Saturating 32-bit signed Q16.16 addition. */
export function addQ16(a, b) {
  const s = a + b;
  if (s > 0x7fffffff) return 0x7fffffff;
  if (s < -0x80000000) return -0x80000000;
  return s | 0;
}

/** Saturating 32-bit signed Q16.16 subtraction. */
export function subQ16(a, b) {
  const s = a - b;
  if (s > 0x7fffffff) return 0x7fffffff;
  if (s < -0x80000000) return -0x80000000;
  return s | 0;
}

/** Exact BigInt-backed Q16.16 multiplication with round-to-nearest and saturation. */
export function mulQ16(a, b) {
  const prod = BigInt(a) * BigInt(b);
  const rounded = (prod + (prod >= 0n ? 32768n : -32768n)) >> 16n;
  if (rounded > 0x7fffffffn) return 0x7fffffff;
  if (rounded < -0x80000000n) return -0x80000000;
  return Number(rounded);
}

/** Integer floor square root on non-negative BigInt. */
export function isqrtBig(n) {
  if (n <= 0n) return 0n;
  let x = n;
  let y = (x + 1n) >> 1n;
  while (y < x) {
    x = y;
    y = (x + n / x) >> 1n;
  }
  return x;
}

/** Q16.16 square root: sqrt(q / 2^16) * 2^16 = sqrt(q * 2^16). */
export function sqrtQ16(q) {
  if (q <= 0) return 0;
  return Number(isqrtBig(BigInt(q) << 16n));
}

/** Default 2:1 slate-indigo table dimensions in Q16.16 (8.0 x 4.0 units). */
export const DEFAULT_TABLE = Object.freeze({
  widthQ16: 8 * Q16_ONE,
  heightQ16: 4 * Q16_ONE,
  ballRadiusQ16: toQ16(0.16),
  dampingQ16: toQ16(0.994),     // Gentle felt roll decay per fixed 60 Hz step
  cushionRestitutionQ16: toQ16(0.96),
  stopSpeedQ16: toQ16(0.015),
});

/** Create an initial deterministic ball state. */
export function createShotState(xQ16, yQ16, vxQ16, vyQ16) {
  return {
    x: xQ16 | 0,
    y: yQ16 | 0,
    vx: vxQ16 | 0,
    vy: vyQ16 | 0,
    originX: xQ16 | 0,
    originY: yQ16 | 0,
    unfoldedX: xQ16 | 0,
    unfoldedY: yQ16 | 0,
    flipX: 1,
    flipY: 1,
    bouncesX: 0,
    bouncesY: 0,
    ticks: 0,
    moving: vxQ16 !== 0 || vyQ16 !== 0,
  };
}

/**
 * Advance one fixed step in Q16.16.
 * Tracks both the folded table coordinates (x, y) and the mirror-unfolded
 * Euclidean coordinates (unfoldedX, unfoldedY) so bank paths straighten into lines.
 */
export function stepShot(state, table = DEFAULT_TABLE) {
  const events = [];
  if (!state.moving) return { state, events };

  const r = table.ballRadiusQ16;
  const minX = r;
  const maxX = subQ16(table.widthQ16, r);
  const minY = r;
  const maxY = subQ16(table.heightQ16, r);

  let { x, y, vx, vy, unfoldedX, unfoldedY, flipX, flipY, bouncesX, bouncesY } = state;

  x = addQ16(x, vx);
  y = addQ16(y, vy);
  unfoldedX = addQ16(unfoldedX, vx * flipX);
  unfoldedY = addQ16(unfoldedY, vy * flipY);

  if (x < minX) {
    x = addQ16(minX, subQ16(minX, x));
    vx = -mulQ16(vx, table.cushionRestitutionQ16);
    flipX = -flipX;
    bouncesX += 1;
    events.push({ rail: "west", bounces: bouncesX + bouncesY, speedQ16: hypotQ16(vx, vy) });
  } else if (x > maxX) {
    x = subQ16(maxX, subQ16(x, maxX));
    vx = -mulQ16(vx, table.cushionRestitutionQ16);
    flipX = -flipX;
    bouncesX += 1;
    events.push({ rail: "east", bounces: bouncesX + bouncesY, speedQ16: hypotQ16(vx, vy) });
  }

  if (y < minY) {
    y = addQ16(minY, subQ16(minY, y));
    vy = -mulQ16(vy, table.cushionRestitutionQ16);
    flipY = -flipY;
    bouncesY += 1;
    events.push({ rail: "north", bounces: bouncesX + bouncesY, speedQ16: hypotQ16(vx, vy) });
  } else if (y > maxY) {
    y = subQ16(maxY, subQ16(y, maxY));
    vy = -mulQ16(vy, table.cushionRestitutionQ16);
    flipY = -flipY;
    bouncesY += 1;
    events.push({ rail: "south", bounces: bouncesX + bouncesY, speedQ16: hypotQ16(vx, vy) });
  }

  vx = mulQ16(vx, table.dampingQ16);
  vy = mulQ16(vy, table.dampingQ16);
  const speed = hypotQ16(vx, vy);
  const moving = speed >= table.stopSpeedQ16;

  return {
    state: {
      ...state,
      x,
      y,
      vx: moving ? vx : 0,
      vy: moving ? vy : 0,
      unfoldedX,
      unfoldedY,
      flipX,
      flipY,
      bouncesX,
      bouncesY,
      ticks: state.ticks + 1,
      moving,
    },
    events,
  };
}

/** Exact integer Euclidean norm sqrt(dx^2 + dy^2) in Q16.16. */
export function hypotQ16(dx, dy) {
  const sumSq = BigInt(dx) * BigInt(dx) + BigInt(dy) * BigInt(dy);
  return Number(isqrtBig(sumSq));
}

/**
 * Compare shot vector a = (ax, ay) against reference vector b = (bx, by)
 * across the exact quadratic & normalization relations (Flyxion 2026, Secs. 6-10 & 16):
 *   - Euclidean d_E = ||a - b|| (unchanged by mirror unfolding)
 *   - Cosine similarity S_C = <a, b> / (||a|| ||b||) (suppresses magnitude)
 *   - Unified Jaccard distance d_J = 2D / (M + D), where D = ||a - b||^2, M = ||a||^2 + ||b||^2
 *   - Signature-flipped Lorentz quadratic Q_M = t^2 - x^2 (with t = max(|ax|, |ay|) + 1)
 */
export function compareShotVectorsQ16(ax, ay, bx, by) {
  const A = BigInt(ax);
  const B = BigInt(ay);
  const C = BigInt(bx);
  const E = BigInt(by);

  const dx = A - C;
  const dy = B - E;
  const D = dx * dx + dy * dy;                 // ||a - b||^2 in Q32.32
  const normASq = A * A + B * B;               // ||a||^2 in Q32.32
  const normBSq = C * C + E * E;               // ||b||^2 in Q32.32
  const M = normASq + normBSq;                 // Total extent M in Q32.32
  const dot = A * C + B * E;                   // <a, b> in Q32.32

  const euclideanQ16 = Number(isqrtBig(D));
  const denomCos = isqrtBig(normASq) * isqrtBig(normBSq);
  const cosineQ16 = denomCos > 0n ? Number((dot << 16n) / denomCos) : 0;
  const jaccardDistQ16 = M + D > 0n ? Number(((2n * D) << 16n) / (M + D)) : 0;

  // Signature flip (kappa = -1): Q_M(ct, x) = (ct)^2 - x^2 scaled back to Q16.16
  const ct = BigInt(Q16_ONE) + (A >= 0n ? A : -A);
  const lorentzQ16 = Number((ct * ct - B * B) >> 16n);

  return {
    euclideanQ16,
    cosineQ16,
    jaccardDistQ16,
    lorentzQ16,
  };
}
