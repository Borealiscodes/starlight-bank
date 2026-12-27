/**
 * Slot 9 (v2.6): 7-Lesson BCA Academy Drill Curriculum & Geometric Overlays
 * File: modes/academy_drills.js
 * Zero dependencies | Deterministic Q16.16 setups
 */

import { DEFAULT_TABLE, toQ16, fromQ16, getTablePocketsQ16 } from "../core/q16_billiards.js";

export const ACADEMY_DRILLS = Object.freeze([
  {
    id: "drill_1_bank",
    title: "Lesson 1: Mirror-Unfold 1-Rail Banks",
    analogy: "Aim at the pocket's twin through the looking glass.",
    prompt: "Bank Shot: Hit the yellow 1-ball into the top cushion so it bounces straight down into the bottom-right corner pocket. Press M to see the straight-line mirror reflection!",
    recommendedTip: { tipX: 0, tipY: 0, elevationDeg: 0, powerPct: 62 },
    targetBallId: 1,
    targetPocketId: "SE",
    shapeZone: { x: 3.5, y: 2.0, radius: 1.4 },
    setup: [
      { id: 0, x: 2.2, y: 2.6 },
      { id: 1, x: 4.5, y: 1.3 },
    ],
  },
  {
    id: "drill_2_pace",
    title: "Lesson 2: Speed Control & Pocket Pace",
    analogy: "Let the ball die into the heart of the pocket.",
    prompt: "Soft Pace Control: Gently roll the 1-ball into the top-right corner at 40% power so the white cue ball stops inside the green target circle.",
    recommendedTip: { tipX: 0, tipY: 0, elevationDeg: 0, powerPct: 40 },
    targetBallId: 1,
    targetPocketId: "NE",
    shapeZone: { x: 6.2, y: 1.35, radius: 0.65 },
    setup: [
      { id: 0, x: 5.2, y: 1.85 },
      { id: 1, x: 6.8, y: 0.85 },
    ],
  },
  {
    id: "drill_3_stun",
    title: "Lesson 3: The 90\u00B0 Tangent Line & Stun",
    analogy: "Half a tip low to freeze or slide sideways along the 90-degree tangent.",
    prompt: "90-Degree Tangent Stun: Aim at the blue ghost circle to cut the 2-ball into the top-right corner. With half-tip low stun, the cue ball slides along the yellow 90-degree line into the green circle.",
    recommendedTip: { tipX: 0, tipY: -0.18, elevationDeg: 0, powerPct: 58 },
    targetBallId: 2,
    targetPocketId: "NE",
    shapeZone: { x: 6.8, y: 2.8, radius: 0.75 },
    setup: [
      { id: 0, x: 4.2, y: 1.6 },
      { id: 2, x: 6.2, y: 1.1 },
    ],
  },
  {
    id: "drill_4_draw_follow",
    title: "Lesson 4: Follow & Draw Position Play",
    analogy: "One tip high to chase forward; one tip low to pull back like a yo-yo.",
    prompt: "Draw Backspin: Pocket the red 3-ball into the top-right corner with low backspin so the cue ball pulls backward into the green circle.",
    recommendedTip: { tipX: 0, tipY: -0.50, elevationDeg: 0, powerPct: 72 },
    targetBallId: 3,
    targetPocketId: "NE",
    shapeZone: { x: 4.5, y: 2.3, radius: 0.85 },
    setup: [
      { id: 0, x: 5.6, y: 1.55 },
      { id: 3, x: 6.8, y: 0.85 },
      { id: 4, x: 2.4, y: 2.3 },
    ],
  },
  {
    id: "drill_5_english",
    title: "Lesson 5: Running vs. Check English",
    analogy: "Spin with the rail to stretch the angle; spin against it to brake.",
    prompt: "Side Spin (English): Aim at the top rail to the left of the 8-ball with Right English—the spin widens your bounce off the rail to hit the orange 5-ball.",
    recommendedTip: { tipX: 0.40, tipY: 0, elevationDeg: 0, powerPct: 68 },
    targetBallId: 5,
    targetPocketId: "SE",
    shapeZone: { x: 5.5, y: 2.5, radius: 1.5 },
    setup: [
      { id: 0, x: 2.0, y: 1.8 },
      { id: 8, x: 4.0, y: 1.3 },
      { id: 5, x: 6.8, y: 3.1 },
    ],
  },
  {
    id: "drill_6_carom",
    title: "Lesson 6: Caroms & Billiard Kisses",
    analogy: "Use the first ball as a stepping stone into the second.",
    prompt: "Carom Billiard: Clip the left edge of the 1-ball so the cue ball deflects along the yellow 90-degree line straight into the 9-ball.",
    recommendedTip: { tipX: 0, tipY: -0.18, elevationDeg: 0, powerPct: 64 },
    targetBallId: 9,
    targetPocketId: "SE",
    shapeZone: { x: 6.5, y: 3.0, radius: 1.4 },
    setup: [
      { id: 0, x: 3.8, y: 1.5 },
      { id: 1, x: 5.4, y: 1.5 },
      { id: 9, x: 6.9, y: 3.25 },
    ],
  },
  {
    id: "drill_7_jump_masse",
    title: "Lesson 7: Jump & Mass\u00E9 Obstacle Escapes",
    analogy: "Elevate the cue butt to hop over or swerve around trouble.",
    prompt: "Obstacle Jump: The 8-ball is blocking you! With Jump 52 deg selected, aim straight through the 8-ball—the cue ball will hop over it and sink the green 6-ball.",
    recommendedTip: { tipX: 0, tipY: 0, elevationDeg: 52, powerPct: 82 },
    targetBallId: 6,
    targetPocketId: "NE",
    shapeZone: { x: 5.0, y: 1.5, radius: 1.8 },
    setup: [
      { id: 0, x: 2.6, y: 2.0 },
      { id: 8, x: 3.55, y: 1.75 },
      { id: 6, x: 6.8, y: 0.85 },
    ],
  },
]);

export function createDrillRackQ16(drillIndex = 0) {
  const drill = ACADEMY_DRILLS[Math.max(0, Math.min(ACADEMY_DRILLS.length - 1, drillIndex))];
  return {
    drill,
    balls: drill.setup.map((item) => ({
      id: item.id,
      x: toQ16(item.x),
      y: toQ16(item.y),
      vx: 0,
      vy: 0,
      pocketed: false,
      unfoldedX: toQ16(item.x),
      unfoldedY: toQ16(item.y),
      flipX: 1,
      flipY: 1,
    })),
  };
}

/**
 * Compute real-time Academy teaching geometry guides (ghost ball, 90-deg tangent line,
 * and speed landing ring) in world coordinates.
 */
export function computeAcademyGuides(balls, aimDeg, powerPct, table = DEFAULT_TABLE) {
  const cue = balls.find((b) => b.id === 0);
  if (!cue) return null;

  const cx = fromQ16(cue.x);
  const cy = fromQ16(cue.y);
  const r = fromQ16(table.ballRadiusQ16);
  const rad = (aimDeg * Math.PI) / 180;
  const dx = Math.cos(rad);
  const dy = Math.sin(rad);

  // Speed landing estimate along free ray
  const estTravel = (powerPct / 100) * 5.2;
  const landing = { x: cx + dx * estTravel, y: cy + dy * estTravel };

  // Find first object ball intersected by aim ray within 2*R
  let hit = null;
  let minT = Infinity;
  for (const b of balls) {
    if (b.id === 0 || b.pocketed) continue;
    const bx = fromQ16(b.x) - cx;
    const by = fromQ16(b.y) - cy;
    const proj = bx * dx + by * dy;
    if (proj <= 0) continue;
    const perpSq = bx * bx + by * by - proj * proj;
    const minSep = 2 * r;
    if (perpSq < minSep * minSep) {
      const thc = Math.sqrt(Math.max(0, minSep * minSep - perpSq));
      const tHit = proj - thc;
      if (tHit > 0 && tHit < minT) {
        minT = tHit;
        const gx = cx + dx * tHit;
        const gy = cy + dy * tHit;
        const obx = fromQ16(b.x) - gx;
        const oby = fromQ16(b.y) - gy;
        const obNorm = Math.hypot(obx, oby) || 1;
        const uObX = obx / obNorm;
        const uObY = oby / obNorm;
        // 90-degree tangent perpendicular to object ball line
        let tanX = -uObY;
        let tanY = uObX;
        if (tanX * dx + tanY * dy < 0) {
          tanX = -tanX;
          tanY = -tanY;
        }
        hit = {
          ballId: b.id,
          ghost: { x: gx, y: gy },
          objectEnd: { x: fromQ16(b.x) + uObX * 2.2, y: fromQ16(b.y) + uObY * 2.2 },
          tangentEnd: { x: gx + tanX * 1.8, y: gy + tanY * 1.8 },
        };
      }
    }
  }

  return { landing, hit };
}
