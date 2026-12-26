/**
 * Slot 11 (v2.7): Regulation Pool Table Craft, Diamond Sights & Tapered Cue Renderer
 * File: web/table_craft.js
 * Zero dependencies | Deterministic Q16.16 sight coordinates | Zero strobe
 */

import { DEFAULT_TABLE, fromQ16 } from "../core/q16_billiards.js";

export const CLOTH_THEMES = Object.freeze([
  {
    id: "green",
    label: "Championship Green",
    bed: "#155e36",
    bedAlt: "#0f4628",
    cushion: "#0d3b21",
    railWood: "#4a2511",
    railTrim: "#783f1d",
    brass: "#d4af37",
    line: "rgba(248, 250, 252, 0.24)",
  },
  {
    id: "blue",
    label: "Tournament Blue",
    bed: "#1d4ed8",
    bedAlt: "#1e3a8a",
    cushion: "#172554",
    railWood: "#3b2314",
    railTrim: "#633b22",
    brass: "#d4af37",
    line: "rgba(248, 250, 252, 0.24)",
  },
  {
    id: "slate",
    label: "Midnight Slate",
    bed: "#172138",
    bedAlt: "#111829",
    cushion: "#0f172a",
    railWood: "#2d1f18",
    railTrim: "#4a3328",
    brass: "#f5d061",
    line: "rgba(124, 232, 255, 0.22)",
  },
]);

/**
 * Compute exact 1/8-table Diamond System aiming sights in Q16.16 integer coordinates.
 * Long rails have 6 diamonds (1..3, 5..7; 4 is the side pocket); short rails have 3 (1..3).
 */
export function computeDiamondSightsQ16(table = DEFAULT_TABLE) {
  const W = table.widthQ16;
  const H = table.heightQ16;
  const sights = [];

  for (const k of Array.of(1, 2, 3, 5, 6, 7)) {
    const xQ16 = Math.round((W * k) / 8);
    sights.push({ rail: "N", index: k, xQ16, yQ16: 0 });
    sights.push({ rail: "S", index: k, xQ16, yQ16: H });
  }
  for (const m of Array.of(1, 2, 3)) {
    const yQ16 = Math.round((H * m) / 4);
    sights.push({ rail: "W", index: m, xQ16: 0, yQ16 });
    sights.push({ rail: "E", index: m, xQ16: W, yQ16 });
  }
  return sights;
}

/** Render a single regulation table room (hardwood apron, baize, head string, spots, diamonds). */
export function drawRegulationRoom(ctx, toScreen, rx, ry, tableW, tableH, primary, theme, sights) {
  const tl = toScreen(rx * tableW, ry * tableH);
  const br = toScreen((rx + 1) * tableW, (ry + 1) * tableH);
  const rw = br.cx - tl.cx;
  const rh = br.cy - tl.cy;

  if (primary) {
    // Bevelled hardwood rail frame around the primary playing surface
    const railPad = Math.max(10, Math.min(20, rw * 0.026));
    ctx.fillStyle = theme.railWood;
    ctx.fillRect(tl.cx - railPad, tl.cy - railPad, rw + railPad * 2, rh + railPad * 2);
    ctx.strokeStyle = theme.railTrim;
    ctx.lineWidth = 2;
    ctx.strokeRect(tl.cx - railPad, tl.cy - railPad, rw + railPad * 2, rh + railPad * 2);

    // Brushed-brass corner plates
    ctx.fillStyle = theme.brass;
    const plate = railPad * 1.15;
    for (const [px, py] of [
      [tl.cx - railPad, tl.cy - railPad],
      [br.cx + railPad - plate, tl.cy - railPad],
      [tl.cx - railPad, br.cy + railPad - plate],
      [br.cx + railPad - plate, br.cy + railPad - plate],
    ]) {
      ctx.fillRect(px, py, plate, plate);
    }

    // Inlaid mother-of-pearl aiming diamonds along the hardwood rail apron
    const dSize = Math.max(2.6, railPad * 0.24);
    ctx.fillStyle = "#f8fafc";
    ctx.strokeStyle = "#090d16";
    ctx.lineWidth = 0.8;
    for (const s of sights) {
      const pt = toScreen(fromQ16(s.xQ16), fromQ16(s.yQ16));
      let dx = pt.cx;
      let dy = pt.cy;
      if (s.rail === "N") dy -= railPad * 0.52;
      else if (s.rail === "S") dy += railPad * 0.52;
      else if (s.rail === "W") dx -= railPad * 0.52;
      else if (s.rail === "E") dx += railPad * 0.52;

      ctx.beginPath();
      ctx.moveTo(dx, dy - dSize);
      ctx.lineTo(dx + dSize * 0.72, dy);
      ctx.lineTo(dx, dy + dSize);
      ctx.lineTo(dx - dSize * 0.72, dy);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
  }

  // Playing bed baize
  ctx.fillStyle = primary ? theme.bed : theme.bedAlt;
  ctx.fillRect(tl.cx, tl.cy, rw, rh);

  // Subtle cushion bevel border
  ctx.strokeStyle = primary ? theme.brass : "rgba(124, 232, 255, 0.22)";
  ctx.lineWidth = primary ? 2 : 1;
  if (!primary) ctx.setLineDash([4, 4]);
  ctx.strokeRect(tl.cx, tl.cy, rw, rh);
  ctx.setLineDash([]);

  if (primary) {
    // Head-string (kitchen) balkline at x = W/4, head spot, and foot spot (3W/4)
    const headTop = toScreen(tableW * 0.25, 0);
    const headBot = toScreen(tableW * 0.25, tableH);
    ctx.strokeStyle = theme.line;
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.moveTo(headTop.cx, headTop.cy);
    ctx.lineTo(headBot.cx, headBot.cy);
    ctx.stroke();

    for (const spotX of [tableW * 0.25, tableW * 0.75]) {
      const sp = toScreen(spotX, tableH * 0.5);
      ctx.fillStyle = theme.line;
      ctx.beginPath();
      ctx.arc(sp.cx, sp.cy, 2.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

/** Draw tapered wooden cue stick behind the cue ball + top-right chalk contact reticle. */
export function drawCueStickAndReticle(ctx, canvas, cPos, rBall, aimDeg, powerPct, tipX, tipY, elevationDeg) {
  const rad = (aimDeg * Math.PI) / 180;
  const backX = -Math.cos(rad);
  const backY = -Math.sin(rad);
  const pullback = rBall * 1.45 + (powerPct / 100) * rBall * 3.2;
  const cueLen = Math.max(85, rBall * 13);

  const tipStartX = cPos.cx + backX * pullback;
  const tipStartY = cPos.cy + backY * pullback;
  const buttEndX = tipStartX + backX * cueLen;
  const buttEndY = tipStartY + backY * cueLen;

  // Tapered ash shaft
  ctx.save();
  ctx.strokeStyle = "#e7cfa0";
  ctx.lineWidth = Math.max(2.4, rBall * 0.34);
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(tipStartX, tipStartY);
  ctx.lineTo(buttEndX, buttEndY);
  ctx.stroke();

  // Dark walnut butt wrap
  ctx.strokeStyle = "#3b1d0e";
  ctx.lineWidth = Math.max(3.6, rBall * 0.52);
  ctx.beginPath();
  ctx.moveTo(tipStartX + backX * cueLen * 0.58, tipStartY + backY * cueLen * 0.58);
  ctx.lineTo(buttEndX, buttEndY);
  ctx.stroke();

  // Blue chalk leather tip
  ctx.fillStyle = "#38bdf8";
  ctx.beginPath();
  ctx.arc(tipStartX, tipStartY, Math.max(1.8, rBall * 0.22), 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Mini 2D cue-ball chalk reticle in top-right HUD corner showing (tipX, tipY) & elevation
  const retR = 18;
  const retCx = canvas.width - retR - 14;
  const retCy = retR + 14;
  ctx.save();
  ctx.fillStyle = "rgba(11, 15, 25, 0.82)";
  ctx.beginPath();
  ctx.arc(retCx, retCy, retR + 4, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#f8fafc";
  ctx.beginPath();
  ctx.arc(retCx, retCy, retR, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = "rgba(15, 23, 42, 0.25)";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(retCx - retR, retCy);
  ctx.lineTo(retCx + retR, retCy);
  ctx.moveTo(retCx, retCy - retR);
  ctx.lineTo(retCx, retCy + retR);
  ctx.stroke();

  // Chalk contact dot (note: negative tipY = low/draw = lower on ball face)
  const dotX = retCx + (tipX / 0.65) * (retR * 0.72);
  const dotY = retCy - (tipY / 0.65) * (retR * 0.72);
  ctx.fillStyle = elevationDeg >= 30 ? "#f59e0b" : "#0284c7";
  ctx.beginPath();
  ctx.arc(dotX, dotY, 3.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/**
 * Render a billiard ball honestly from its Q16.16 3x3 orthogonal orientation matrix (b.orientQ16).
 * Column 2 (m[2], m[5], m[8]) is the 3D North Pole where the number badge sits;
 * the colored stripe (balls 9..15) is the great-circle equator perpendicular to that pole.
 */
export function drawBallFromOrientQ16(ctx, pos, rBall, b, ballColor, isBallInHand) {
  const m = b.orientQ16;
  const px = m ? m[2] / 65536 : 0;
  const py = m ? m[5] / 65536 : -0.22;
  const pz = m ? m[8] / 65536 : 0.975;

  // Airborne jump height visual scale & slate drop shadow
  const zHeight = b.id === 0 && b.zQ16 ? Math.max(0, b.zQ16 / 65536) : 0;
  const drawR = rBall * (1 + zHeight * 0.45);

  if (zHeight > 0.01) {
    ctx.save();
    ctx.fillStyle = "rgba(9, 13, 22, 0.45)";
    ctx.beginPath();
    ctx.arc(pos.cx + zHeight * 14, pos.cy + zHeight * 18, rBall * 0.95, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  ctx.save();
  ctx.beginPath();
  ctx.arc(pos.cx, pos.cy, drawR, 0, Math.PI * 2);
  ctx.clip();

  // Base sphere fill
  ctx.fillStyle = b.id >= 9 ? "#f8fafc" : ballColor;
  ctx.fillRect(pos.cx - drawR, pos.cy - drawR, drawR * 2, drawR * 2);

  // Great-circle stripe band perpendicular to the 3D pole (px, py, pz)
  if (b.id >= 9) {
    const tiltAngle = Math.atan2(py, px);
    const radialOffset = Math.hypot(px, py) * drawR * 0.72;
    const bandHalfWidth = drawR * (0.48 + 0.14 * Math.abs(pz));
    ctx.save();
    ctx.translate(pos.cx, pos.cy);
    ctx.rotate(tiltAngle);
    ctx.fillStyle = ballColor;
    ctx.fillRect(radialOffset - bandHalfWidth, -drawR * 1.2, bandHalfWidth * 2, drawR * 2.4);
    ctx.restore();
  }

  // Subtle top-left spherical shading for depth
  const grad = ctx.createRadialGradient(
    pos.cx - drawR * 0.32, pos.cy - drawR * 0.32, drawR * 0.1,
    pos.cx, pos.cy, drawR
  );
  grad.addColorStop(0, "rgba(255, 255, 255, 0.22)");
  grad.addColorStop(0.7, "rgba(255, 255, 255, 0)");
  grad.addColorStop(1, "rgba(0, 0, 0, 0.28)");
  ctx.fillStyle = grad;
  ctx.fillRect(pos.cx - drawR, pos.cy - drawR, drawR * 2, drawR * 2);

  // Number badge (1..15) or red chalk/spin marker (cue ball 0) projected on upper hemisphere (pz > 0.12)
  if (b.id > 0 && drawR >= 7 && pz > 0.12) {
    const bx = pos.cx + px * drawR * 0.72;
    const by = pos.cy + py * drawR * 0.72;
    const badgeR = drawR * 0.44 * (0.42 + 0.58 * pz);
    ctx.fillStyle = "#f8fafc";
    ctx.beginPath();
    ctx.arc(bx, by, badgeR, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#090d16";
    ctx.font = "bold " + Math.max(7, Math.round(badgeR * 1.45)) + "px monospace";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(String(b.id), bx, by + 0.5);
  } else if (b.id === 0 && drawR >= 6 && pz > 0.1) {
    const dx = pos.cx + px * drawR * 0.72;
    const dy = pos.cy + py * drawR * 0.72;
    ctx.fillStyle = "rgba(220, 38, 38, 0.85)";
    ctx.beginPath();
    ctx.arc(dx, dy, Math.max(2, drawR * 0.17 * pz), 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  // Crisp outer ball rim
  ctx.strokeStyle = b.id === 0 ? "#f5d061" : "#090d16";
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.arc(pos.cx, pos.cy, drawR, 0, Math.PI * 2);
  ctx.stroke();

  // Emerald Ball-in-Hand halo
  if (b.id === 0 && isBallInHand) {
    ctx.save();
    ctx.strokeStyle = "#6ee7b7";
    ctx.lineWidth = 2;
    ctx.setLineDash([4, 3]);
    ctx.beginPath();
    ctx.arc(pos.cx, pos.cy, drawR * 1.65, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }
}
