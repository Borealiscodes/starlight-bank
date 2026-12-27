import { stepCueSpinQ16, applyEnglishRailThrowQ16, stepBallOrientationQ16 } from "./spin_physics.js";
/**
 * Slot 1 (v2.0): Deterministic Q16.16 Billiards, Multi-Ball Collisions & Pockets Kernel
 * File: core/q16_billiards.js
 * Zero dependencies | Zero floats inside simulation state (1.0 === 65536)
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
  pocketRadiusQ16: toQ16(0.28),
  cornerPocketRadiusQ16: toQ16(0.31),
  sidePocketRadiusQ16: toQ16(0.23),
  dampingQ16: toQ16(0.9985),     // Gentle felt roll decay per fixed 60 Hz step
  cushionRestitutionQ16: toQ16(0.96),
  ballRestitutionQ16: toQ16(0.97),
  stopSpeedQ16: toQ16(0.0045),
});

/** Six standard pocket centers (4 corners + 2 side pockets) in Q16.16. */
export function getTablePocketsQ16(table = DEFAULT_TABLE) {
  const W = table.widthQ16;
  const H = table.heightQ16;
  const halfW = W >> 1;
  return [
    { id: "NW", kind: "corner", radiusQ16: table.cornerPocketRadiusQ16 || toQ16(0.31), label: "top-left corner", x: 0, y: 0 },
    { id: "N", kind: "side", radiusQ16: table.sidePocketRadiusQ16 || toQ16(0.23), label: "top side", x: halfW, y: 0 },
    { id: "NE", kind: "corner", radiusQ16: table.cornerPocketRadiusQ16 || toQ16(0.31), label: "top-right corner", x: W, y: 0 },
    { id: "SW", kind: "corner", radiusQ16: table.cornerPocketRadiusQ16 || toQ16(0.31), label: "bottom-left corner", x: 0, y: H },
    { id: "S", kind: "side", radiusQ16: table.sidePocketRadiusQ16 || toQ16(0.23), label: "bottom side", x: halfW, y: H },
    { id: "SE", kind: "corner", radiusQ16: table.cornerPocketRadiusQ16 || toQ16(0.31), label: "bottom-right corner", x: W, y: H },
  ];
}

/** Create an initial deterministic single-ball state (v1.0 compatible). */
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

/** Advance one fixed step for a single ball in Q16.16 (v1.0 compatible). */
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

/** Build a deterministic rack of balls (id 0 = cue ball, 1..N = object balls) in Q16.16. */
export function createPoolRackQ16(mode = "8ball", table = DEFAULT_TABLE) {
  const cue = {
    id: 0,
    x: toQ16(2.0),
    y: toQ16(2.0),
    vx: 0,
    vy: 0,
    pocketed: false,
    unfoldedX: toQ16(2.0),
    unfoldedY: toQ16(2.0),
    flipX: 1,
    flipY: 1,
  };

  if (mode === "free") {
    return [cue];
  }

  const balls = [cue];
  const footX = 5.8;
  const footY = 2.0;
  const r = fromQ16(table.ballRadiusQ16);
  const rowDx = r * 1.76;
  const colDy = r * 2.04;

  // Standard 8-ball triangle order (8 in center of row 3) or 9-ball diamond order (9 in center)
  const order =
    mode === "9ball"
      ? [[1], [2, 3], [4, 9, 5], [6, 7], [8]]
      : [[1], [9, 2], [3, 8, 10], [11, 4, 12, 5], [13, 14, 6, 15, 7]];

  order.forEach((rowIds, rowIdx) => {
    const rx = footX + rowIdx * rowDx;
    const startY = footY - ((rowIds.length - 1) * colDy) / 2;
    rowIds.forEach((id, colIdx) => {
      const ry = startY + colIdx * colDy;
      balls.push({
        id,
        x: toQ16(rx),
        y: toQ16(ry),
        vx: 0,
        vy: 0,
        pocketed: false,
        unfoldedX: toQ16(rx),
        unfoldedY: toQ16(ry),
        flipX: 1,
        flipY: 1,
      });
    });
  });

  return balls;
}

/**
 * Step all active balls one fixed Q16.16 tick with:
 *   1. Position integration & mirror-unfold tracking
 *   2. Pocket capture checks (squared BigInt distance <= pocketRadius^2)
 *   3. Cushion reflections
 *   4. Pairwise BigInt elastic ball-to-ball collisions
 *   5. Felt damping & stop threshold
 */
export function stepMultiBallQ16(balls, table = DEFAULT_TABLE) {
  const next = balls.map((b) => ({ ...b }));
  const events = [];
  const pockets = getTablePocketsQ16(table);
  const pocketRSq = BigInt(table.pocketRadiusQ16) * BigInt(table.pocketRadiusQ16);
  const r = table.ballRadiusQ16;
  const minX = r;
  const maxX = subQ16(table.widthQ16, r);
  const minY = r;
  const maxY = subQ16(table.heightQ16, r);
  const minDist = addQ16(r, r);
  const minDistSq = BigInt(minDist) * BigInt(minDist);

  // 1. Move & check pocket drops
  for (const b of next) {
    if (b.pocketed) continue;
    b.x = addQ16(b.x, b.vx);
    b.y = addQ16(b.y, b.vy);
    stepBallOrientationQ16(b, table.ballRadiusQ16);
    if (b.id === 0) stepCueSpinQ16(b);
    b.unfoldedX = addQ16(b.unfoldedX, b.vx * b.flipX);
    b.unfoldedY = addQ16(b.unfoldedY, b.vy * b.flipY);

    if (b.id === 0 && (b.zQ16 || 0) > table.ballRadiusQ16) continue;
    for (const p of pockets) {
      const pRad = BigInt(p.radiusQ16 || table.pocketRadiusQ16);
      const dx = BigInt(b.x - p.x);
      const dy = BigInt(b.y - p.y);
      if (dx * dx + dy * dy <= pRad * pRad) {
        // Side pockets require >= 26.5 deg perpendicular entry (|vy|*2 >= |vx|) so shallow rail shots rattle out
        if (p.kind === "side" && Math.abs(b.vy) * 2 < Math.abs(b.vx)) continue;
        b.pocketed = true;
        b.vx = 0;
        b.vy = 0;
        events.push({ type: "pocket", id: b.id, pocket: p.id, label: p.label });
        break;
      }
    }
  }

  // 2. Cushion rebounds for non-pocketed balls
  for (const b of next) {
    if (b.pocketed) continue;
    let bounced = false;
    let rail = "";
    if (b.x < minX) {
      b.x = addQ16(minX, subQ16(minX, b.x));
      b.vx = -mulQ16(b.vx, table.cushionRestitutionQ16);
      b.flipX = -b.flipX;
      bounced = true;
      rail = "west";
    } else if (b.x > maxX) {
      b.x = subQ16(maxX, subQ16(b.x, maxX));
      b.vx = -mulQ16(b.vx, table.cushionRestitutionQ16);
      b.flipX = -b.flipX;
      bounced = true;
      rail = "east";
    }
    if (b.y < minY) {
      b.y = addQ16(minY, subQ16(minY, b.y));
      b.vy = -mulQ16(b.vy, table.cushionRestitutionQ16);
      b.flipY = -b.flipY;
      bounced = true;
      rail = rail ? `${rail}-${"north"}` : "north";
    } else if (b.y > maxY) {
      b.y = subQ16(maxY, subQ16(b.y, maxY));
      b.vy = -mulQ16(b.vy, table.cushionRestitutionQ16);
      b.flipY = -b.flipY;
      bounced = true;
      rail = rail ? `${rail}-${"south"}` : "south";
    }
    if (bounced) {
      if (b.id === 0) applyEnglishRailThrowQ16(b, rail);
      events.push({ type: "rail", id: b.id, rail, speedQ16: hypotQ16(b.vx, b.vy) });
    }
  }

  // 3. Pairwise BigInt elastic collisions
  for (let i = 0; i < next.length; i += 1) {
    const a = next[i];
    if (a.pocketed) continue;
    for (let j = i + 1; j < next.length; j += 1) {
      const b = next[j];
      if (b.pocketed) continue;
      if ((a.id === 0 && (a.zQ16 || 0) > r) || (b.id === 0 && (b.zQ16 || 0) > r)) continue;
      const dx = BigInt(b.x - a.x);
      const dy = BigInt(b.y - a.y);
      const distSq = dx * dx + dy * dy;
      if (distSq > 0n && distSq < minDistSq) {
        const dist = isqrtBig(distSq);
        if (dist === 0n) continue;

        // Unit normal in Q16.16
        const nx = (dx << 16n) / dist;
        const ny = (dy << 16n) / dist;

        // Separate overlap equally
        const overlap = BigInt(minDist) - dist;

const sepX = Number(((overlap * nx) >> 17n));
const sepY = Number(((overlap * ny) >> 17n));
a.x = subQ16(a.x, sepX);
a.y = subQ16(a.y, sepY);
b.x = addQ16(b.x, sepX);
b.y = addQ16(b.y, sepY);
// Relative velocity along normal (Q16.16)
const rvx = BigInt(b.vx - a.vx);
const rvy = BigInt(b.vy - a.vy);
const velAlongNormal = (rvx * nx + rvy * ny) >> 16n;
if (velAlongNormal < 0n) {
const rest = BigInt(table.ballRestitutionQ16);
const impulse = (-(Q16_ONE + Number(rest)) * Number(velAlongNormal)) >> 17;
const impBig = BigInt(impulse);
const ix = Number((impBig * nx) >> 16n);
const iy = Number((impBig * ny) >> 16n);
a.vx = subQ16(a.vx, ix);
a.vy = subQ16(a.vy, iy);
b.vx = addQ16(b.vx, ix);
b.vy = addQ16(b.vy, iy);
events.push({
type: "ball",
            _impactMarked: (a.id === 0 && (a.hadObjectImpact = true), b.id === 0 && (b.hadObjectImpact = true)),
a: a.id,
b: b.id,
speedQ16: Math.abs(Number(velAlongNormal)),
});
}
}
}
}
// 4. Felt damping & stop threshold
let anyMoving = false;
for (const b of next) {
if (b.pocketed) continue;
b.vx = Math.trunc((b.vx * table.dampingQ16) / 65536);
b.vy = Math.trunc((b.vy * table.dampingQ16) / 65536);
if (!(b.id === 0 && ((b.zQ16 || 0) > 0 || (b.hadObjectImpact && Math.abs(b.spinForwardQ16 || 0) > 256))) && hypotQ16(b.vx, b.vy) < table.stopSpeedQ16) {
b.vx = 0;
b.vy = 0;
} else {
anyMoving = true;
}
}
return { balls: next, events, moving: anyMoving };
}
/** Exact integer Euclidean norm sqrt(dx^2 + dy^2) in Q16.16. */
export function hypotQ16(dx, dy) {
const sumSq = BigInt(dx) * BigInt(dx) + BigInt(dy) * BigInt(dy);
return Number(isqrtBig(sumSq));
}
/** Compare shot vector a = (ax, ay) against reference vector b = (bx, by). */
export function compareShotVectorsQ16(ax, ay, bx, by) {
const A = BigInt(ax);
const B = BigInt(ay);
const C = BigInt(bx);
const E = BigInt(by);
const dx = A - C;
const dy = B - E;
const D = dx * dx + dy * dy;
const normASq = A * A + B * B;
const normBSq = C * C + E * E;
const M = normASq + normBSq;
const dot = A * C + B * E;
const euclideanQ16 = Number(isqrtBig(D));
const denomCos = isqrtBig(normASq) * isqrtBig(normBSq);
const cosineQ16 = denomCos > 0n ? Number((dot << 16n) / denomCos) : 0;
const jaccardDistQ16 = M + D > 0n ? Number(((2n * D) << 16n) / (M + D)) : 0;
const ct = BigInt(Q16_ONE) + (A >= 0n ? A : -A);
const lorentzQ16 = Number((ct * ct - B * B) >> 16n);
return {
euclideanQ16,
cosineQ16,
jaccardDistQ16,
lorentzQ16,
};
}

