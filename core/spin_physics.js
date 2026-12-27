/**
 * Slot 8 (v2.6): Deterministic Q16.16 3D Cue-Tip Spin, Elevation, Jump & Masse Kernel
 * File: core/spin_physics.js
 * Zero dependencies | Signed Q16.16 integer arithmetic (1.0 === 65,536)
 */

const Q16_ONE = 65536;
const toQ16 = (x) => Math.round(x * Q16_ONE) | 0;
const addQ16 = (a, b) => (a + b) | 0;
const subQ16 = (a, b) => (a - b) | 0;
const mulQ16 = (a, b) => Number((BigInt(a) * BigInt(b) + (BigInt(a) * BigInt(b) >= 0n ? 32768n : -32768n)) >> 16n);

export const GRAVITY_Z_Q16 = toQ16(-0.0024);
export const SPIN_DECAY_Q16 = toQ16(0.965);
export const FOLLOW_DRAW_GRIP_Q16 = toQ16(0.16);
export const RAIL_ENGLISH_GRIP_Q16 = toQ16(0.28);
export const MASSE_CURVE_GRIP_Q16 = toQ16(0.032);

/** Clamp cue-tip parameters into safe physical ranges. */
export function normalizeCueTip(tipX = 0, tipY = 0, elevationDeg = 0) {
  return {
    tipX: Math.max(-0.65, Math.min(0.65, Number(tipX) || 0)),
    tipY: Math.max(-0.65, Math.min(0.65, Number(tipY) || 0)),
    elevationDeg: Math.max(0, Math.min(80, Number(elevationDeg) || 0)),
  };
}

/**
 * Initialize a cue-ball strike with Q16.16 velocity, spin, jump, and masse state.
 */
export function applyCueStrikeQ16(cueBall, aimDeg, powerPct, tip = {}) {
  const { tipX, tipY, elevationDeg } = normalizeCueTip(tip.tipX, tip.tipY, tip.elevationDeg);
  const maxSpeed = 0.24;
  const elevRad = (elevationDeg * Math.PI) / 180;
  // Steep elevation converts part of forward stroke energy into vertical/curve impulse
  const horizScale = Math.cos(elevRad * 0.72);
  const speed = (powerPct / 100) * maxSpeed * horizScale;

  // Cue-tip squirt: off-center horizontal strike deflects slightly opposite tipX
  const squirtDeg = -tipX * 2.8;
  const rad = ((aimDeg + squirtDeg) * Math.PI) / 180;
  const dirX = Math.cos(rad);
  const dirY = Math.sin(rad);

  cueBall.vx = toQ16(dirX * speed);
  cueBall.vy = toQ16(dirY * speed);
  cueBall.unfoldedX = cueBall.x;
  cueBall.unfoldedY = cueBall.y;
  cueBall.flipX = 1;
  cueBall.flipY = 1;

  // Store Q16.16 spin & elevation channels on cue ball
  cueBall.dirX = toQ16(dirX);
  cueBall.dirY = toQ16(dirY);
  cueBall.spinForwardQ16 = toQ16(tipY * speed * 1.45);
  cueBall.spinSideQ16 = toQ16(tipX * speed * 1.35);
  cueBall.zQ16 = cueBall.vzQ16 > 0 ? cueBall.vzQ16 : 0;
  cueBall.vzQ16 = elevationDeg >= 30 && elevationDeg <= 66
    ? toQ16(Math.sin(elevRad) * Math.max(0.32, powerPct / 100) * 0.148)
    : 0;
  cueBall.masseLatQ16 = elevationDeg > 60
    ? toQ16(tipX * Math.sin(elevRad) * (powerPct / 100) * 0.14)
    : 0;
  cueBall.hadObjectImpact = false;
  return cueBall;
}

/**
 * Advance one Q16.16 tick of cue-ball vertical jump gravity, masse curvature,
 * and post-impact follow/draw cloth torque.
 */
export function stepCueSpinQ16(cueBall) {
  if (!cueBall || cueBall.pocketed) return false;

  // 1. Vertical jump arc under integer gravity
  if ((cueBall.zQ16 || 0) > 0 || (cueBall.vzQ16 || 0) > 0) {
    cueBall.zQ16 = addQ16(cueBall.zQ16 || 0, cueBall.vzQ16 || 0);
    cueBall.vzQ16 = addQ16(cueBall.vzQ16 || 0, GRAVITY_Z_Q16);
    if (cueBall.zQ16 <= 0) {
      cueBall.zQ16 = cueBall.vzQ16 > 0 ? cueBall.vzQ16 : 0;
      // Gentle slate bounce damping
      const bounce = -mulQ16(cueBall.vzQ16, toQ16(0.32));
      cueBall.vzQ16 = bounce > toQ16(0.012) ? bounce : 0;
    }
  }

  // 2. Curved masse lateral acceleration perpendicular to initial strike axis
  if (cueBall.masseLatQ16 && cueBall.zQ16 === 0) {
    const latAccel = mulQ16(cueBall.masseLatQ16, MASSE_CURVE_GRIP_Q16);
    // Perpendicular vector (-dirY, dirX)
    const px = -cueBall.dirY;
    const py = cueBall.dirX;
    cueBall.vx = addQ16(cueBall.vx, mulQ16(px, latAccel));
    cueBall.vy = addQ16(cueBall.vy, mulQ16(py, latAccel));
    cueBall.masseLatQ16 = mulQ16(cueBall.masseLatQ16, SPIN_DECAY_Q16);
    if (Math.abs(cueBall.masseLatQ16) < 64) cueBall.masseLatQ16 = 0;
  }

  // 3. Post-impact follow (topspin) and draw (backspin) cloth friction impulse
  if (cueBall.hadObjectImpact && cueBall.spinForwardQ16 && cueBall.zQ16 === 0) {
    const grip = mulQ16(cueBall.spinForwardQ16, FOLLOW_DRAW_GRIP_Q16);
    cueBall.vx = addQ16(cueBall.vx, mulQ16(cueBall.dirX, grip));
    cueBall.vy = addQ16(cueBall.vy, mulQ16(cueBall.dirY, grip));
    cueBall.spinForwardQ16 = mulQ16(cueBall.spinForwardQ16, toQ16(0.92));
    if (Math.abs(cueBall.spinForwardQ16) < 64) cueBall.spinForwardQ16 = 0;
  }

  // 4. Natural decay of side english
  if (cueBall.spinSideQ16) {
    cueBall.spinSideQ16 = mulQ16(cueBall.spinSideQ16, SPIN_DECAY_Q16);
    if (Math.abs(cueBall.spinSideQ16) < 64) cueBall.spinSideQ16 = 0;
  }

  return (cueBall.zQ16 || 0) > 0 || Math.abs(cueBall.spinForwardQ16 || 0) > 0 || Math.abs(cueBall.masseLatQ16 || 0) > 0;
}

/** Apply side-english tangential throw when cue ball rebounds off a cushion. */
export function applyEnglishRailThrowQ16(cueBall, rail) {
  if (!cueBall || !cueBall.spinSideQ16) return;
  const throwImpulse = mulQ16(cueBall.spinSideQ16, RAIL_ENGLISH_GRIP_Q16);
  if (rail.includes("north")) {
    cueBall.vx = addQ16(cueBall.vx, throwImpulse);
  } else if (rail.includes("south")) {
    cueBall.vx = subQ16(cueBall.vx, throwImpulse);
  } else if (rail.includes("east")) {
    cueBall.vy = addQ16(cueBall.vy, throwImpulse);
  } else if (rail.includes("west")) {
    cueBall.vy = subQ16(cueBall.vy, throwImpulse);
  }
  cueBall.spinSideQ16 = mulQ16(cueBall.spinSideQ16, toQ16(0.65));
}

/** Plain-language pool-hall label for current cue-tip strike parameters. */
export function describeCueTip(tipX = 0, tipY = 0, elevationDeg = 0) {
  const { tipX: x, tipY: y, elevationDeg: el } = normalizeCueTip(tipX, tipY, elevationDeg);
  if (el > 65) return Math.abs(x) > 0.15 ? "Mass\u00e9 curve strike" : "Steep downward strike";
  if (el >= 35) return "Elevated jump shot";
  const vert = y > 0.25 ? "Follow (high)" : y < -0.3 ? "Draw (low)" : y < -0.1 ? "Stun (half-tip low)" : "Center";
  const horiz = x < -0.15 ? " + Left English" : x > 0.15 ? " + Right English" : "";
  return vert + horiz;
}

/**
 * Create a slightly tilted Q16.16 3x3 orthogonal orientation matrix so ball numbers
 * face upward cleanly on rack while preserving exact det(R) = 1.0 (Gate V1).
 */
export function createIdentityOrientQ16() {
  // Tilt pole slightly toward -Y (sin = -0.22, cos = 0.97549)
  const s = toQ16(-0.22);
  const c = toQ16(0.97549);
  return [
    Q16_ONE, 0, 0,
    0, c, s,
    0, -s, c,
  ];
}

function normalizeVec3Q16(vx, vy, vz) {
  const fx = vx / Q16_ONE;
  const fy = vy / Q16_ONE;
  const fz = vz / Q16_ONE;
  const len = Math.hypot(fx, fy, fz) || 1;
  return [toQ16(fx / len), toQ16(fy / len), toQ16(fz / len)];
}

/**
 * Advance a ball's 3x3 Q16.16 orientation matrix by one tick of rolling (vx, vy)
 * and side-spin (wz) angular displacement, followed by Gram-Schmidt orthonormalization.
 */
export function stepBallOrientationQ16(ball, ballRadiusQ16) {
  if (!ball.orientQ16) ball.orientQ16 = createIdentityOrientQ16();
  const r = ballRadiusQ16 / Q16_ONE;
  const dx = ball.vx / Q16_ONE;
  const dy = ball.vy / Q16_ONE;
  const dist = Math.hypot(dx, dy);
  const wz = ball.id === 0 && ball.spinSideQ16 ? (ball.spinSideQ16 / Q16_ONE) * 0.35 : 0;

  if (dist < 1e-6 && Math.abs(wz) < 1e-6) return ball.orientQ16;

  // Angular displacement vector omega = (-dy/r, dx/r, wz)
  const ox = -dy / r;
  const oy = dx / r;
  const oz = wz;
  const theta = Math.hypot(ox, oy, oz);
  const ux = ox / theta;
  const uy = oy / theta;
  const uz = oz / theta;
  const c = Math.cos(theta);
  const s = Math.sin(theta);

  const m = ball.orientQ16;
  // Rotate each column vector (i = 0, 1, 2) via Rodrigues' formula
  const next = new Array(9);
  for (let col = 0; col < 3; col += 1) {
    const vx = m[col] / Q16_ONE;
    const vy = m[3 + col] / Q16_ONE;
    const vz = m[6 + col] / Q16_ONE;
    const dot = ux * vx + uy * vy + uz * vz;
    const cx = uy * vz - uz * vy;
    const cy = uz * vx - ux * vz;
    const cz = ux * vy - uy * vx;
    next[col] = toQ16(vx * c + cx * s + ux * dot * (1 - c));
    next[3 + col] = toQ16(vy * c + cy * s + uy * dot * (1 - c));
    next[6 + col] = toQ16(vz * c + cz * s + uz * dot * (1 - c));
  }

  // Gram-Schmidt orthonormalization on columns 0, 1, 2 to guarantee det(R) = 1.0
  const [x0, x1, x2] = normalizeVec3Q16(next[0], next[3], next[6]);
  const dotXY = mulQ16(x0, next[1]) + mulQ16(x1, next[4]) + mulQ16(x2, next[7]);
  const [y0, y1, y2] = normalizeVec3Q16(
    next[1] - mulQ16(dotXY, x0),
    next[4] - mulQ16(dotXY, x1),
    next[7] - mulQ16(dotXY, x2)
  );
  // z = x cross y
  const z0 = mulQ16(x1, y2) - mulQ16(x2, y1);
  const z1 = mulQ16(x2, y0) - mulQ16(x0, y2);
  const z2 = mulQ16(x0, y1) - mulQ16(x1, y0);

  ball.orientQ16 = [x0, y0, z0, x1, y1, z1, x2, y2, z2];
  return ball.orientQ16;
}
