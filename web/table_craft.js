/**
 * Slot 11 (v2.7.1): Regulation Pool Table Craft, Inset Diamond Sights & Rigid 3D Sphere Renderer
 * File: web/table_craft.js
 * Zero dependencies | Deterministic Q16.16 sight coordinates | Zero strobe
 */

import { DEFAULT_TABLE, fromQ16 } from "../core/q16_billiards.js";

export const CLOTH_THEMES = Object.freeze([
  {
    id: "slate",
    label: "Midnight Slate",
    bed: "#172138",
    bedAlt: "#111829",
    railWood: "#3b2314",
    railTrim: "#633b22",
    brass: "#f5d061",
    line: "rgba(124, 232, 255, 0.24)",
  },
  {
    id: "green",
    label: "Championship Green",
    bed: "#155e36",
    bedAlt: "#0f4628",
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
    railWood: "#3b2314",
    railTrim: "#633b22",
    brass: "#d4af37",
    line: "rgba(248, 250, 252, 0.24)",
  },
]);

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

/** Render a single regulation table room with visible hardwood rails & mother-of-pearl diamonds. */
export function drawRegulationRoom(ctx, toScreen, rx, ry, tableW, tableH, primary, theme, sights, railPadPx = 18) {
  const tl = toScreen(rx * tableW, ry * tableH);
  const br = toScreen((rx + 1) * tableW, (ry + 1) * tableH);
  const rw = br.cx - tl.cx;
  const rh = br.cy - tl.cy;

  if (primary) {
    const pad = Math.max(10, railPadPx);
    // Bevelled hardwood rail frame around the primary playing surface
    ctx.fillStyle = theme.railWood;
    ctx.fillRect(tl.cx - pad, tl.cy - pad, rw + pad * 2, rh + pad * 2);
    ctx.strokeStyle = theme.railTrim;
    ctx.lineWidth = 2;
    ctx.strokeRect(tl.cx - pad, tl.cy - pad, rw + pad * 2, rh + pad * 2);

    // Brushed-brass corner plates
    ctx.fillStyle = theme.brass;
    const plate = pad * 1.12;
    for (const [px, py] of [
      [tl.cx - pad, tl.cy - pad],
      [br.cx + pad - plate, tl.cy - pad],
      [tl.cx - pad, br.cy + pad - plate],
      [br.cx + pad - plate, br.cy + pad - plate],
    ]) {
      ctx.fillRect(px, py, plate, plate);
    }

    // Inlaid mother-of-pearl aiming diamonds along the hardwood rail apron
    const dSize = Math.max(2.6, pad * 0.22);
    ctx.fillStyle = "#f8fafc";
    ctx.strokeStyle = "#090d16";
    ctx.lineWidth = 0.8;
    for (const s of sights) {
      const pt = toScreen(fromQ16(s.xQ16), fromQ16(s.yQ16));
      let dx = pt.cx;
      let dy = pt.cy;
      if (s.rail === "N") dy -= pad * 0.5;
      else if (s.rail === "S") dy += pad * 0.5;
      else if (s.rail === "W") dx -= pad * 0.5;
      else if (s.rail === "E") dx += pad * 0.5;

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

  // Cushion rail border (drawn cleanly on both primary and mirrored rooms)
  ctx.strokeStyle = primary ? theme.brass : theme.railTrim;
  ctx.lineWidth = primary ? 2 : 1.4;
  ctx.strokeRect(tl.cx, tl.cy, rw, rh);

  if (primary) {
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

/**
 * Render a billiard ball honestly from its Q16.16 3x3 orthogonal orientation matrix (b.orientQ16).
 * Uses continuous 3D great-circle projection so the stripe equator never flips 180 deg across zenith.
 */
export function drawBallFromOrientQ16(ctx, pos, rBall, b, ballColor, isBallInHand) {
  const m = b.orientQ16;
  // Column 2 is the 3D pole (px, py, pz) where the number circle sits
  const px = m ? m[2] / 65536 : 0;
  const py = m ? m[5] / 65536 : -0.22;
  const pz = m ? m[8] / 65536 : 0.975;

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

  // Front-facing 3D spherical belt (|lat| <= 0.45): only draws quads on visible hemisphere (sz >= 0) -> zero double-image folding
  if (b.id >= 9) {
    const ux = m ? m[0] / 65536 : 1, uy = m ? m[3] / 65536 : 0, uz = m ? m[6] / 65536 : 0;
    const vx = m ? m[1] / 65536 : 0, vy = m ? m[4] / 65536 : 0.975, vz = m ? m[7] / 65536 : -0.22;
    const sinLat = 0.45;
    const cosLat = Math.sqrt(1 - sinLat * sinLat);
    const segs = 32;

    ctx.fillStyle = ballColor;
    for (let i = 0; i < segs; i += 1) {
      const a0 = (i / segs) * Math.PI * 2;
      const a1 = ((i + 1) / segs) * Math.PI * 2;
      const c0 = Math.cos(a0), s0 = Math.sin(a0);
      const c1 = Math.cos(a1), s1 = Math.sin(a1);

      const ex0 = c0 * ux + s0 * vx, ey0 = c0 * uy + s0 * vy, ez0 = c0 * uz + s0 * vz;
      const ex1 = c1 * ux + s1 * vx, ey1 = c1 * uy + s1 * vy, ez1 = c1 * uz + s1 * vz;

      const szMid = cosLat * (ez0 + ez1) * 0.5;
      if (szMid < -0.15) continue; // Skip back hemisphere cleanly

      const p0x = pos.cx + (cosLat * ex0 + sinLat * px) * drawR;
      const p0y = pos.cy + (cosLat * ey0 + sinLat * py) * drawR;
      const p1x = pos.cx + (cosLat * ex1 + sinLat * px) * drawR;
      const p1y = pos.cy + (cosLat * ey1 + sinLat * py) * drawR;
      const p2x = pos.cx + (cosLat * ex1 - sinLat * px) * drawR;
      const p2y = pos.cy + (cosLat * ey1 - sinLat * py) * drawR;
      const p3x = pos.cx + (cosLat * ex0 - sinLat * px) * drawR;
      const p3y = pos.cy + (cosLat * ey0 - sinLat * py) * drawR;

      ctx.beginPath();
      ctx.moveTo(p0x, p0y);
      ctx.lineTo(p1x, p1y);
      ctx.lineTo(p2x, p2y);
      ctx.lineTo(p3x, p3y);
      ctx.closePath();
      ctx.fill();
    }
  }

  // Subtle top-left spherical shading
  const grad = ctx.createRadialGradient(
    pos.cx - drawR * 0.32, pos.cy - drawR * 0.32, drawR * 0.1,
    pos.cx, pos.cy, drawR
  );
  grad.addColorStop(0, "rgba(255, 255, 255, 0.22)");
  grad.addColorStop(0.7, "rgba(255, 255, 255, 0)");
  grad.addColorStop(1, "rgba(0, 0, 0, 0.28)");
  ctx.fillStyle = grad;
  ctx.fillRect(pos.cx - drawR, pos.cy - drawR, drawR * 2, drawR * 2);

  // Number badge (1..15) or red chalk marker (0) locked to the 3D pole (px, py, pz)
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

  ctx.strokeStyle = b.id === 0 ? "#f5d061" : "#090d16";
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.arc(pos.cx, pos.cy, drawR, 0, Math.PI * 2);
  ctx.stroke();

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

  ctx.save();
  ctx.strokeStyle = "#e7cfa0";
  ctx.lineWidth = Math.max(2.4, rBall * 0.34);
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(tipStartX, tipStartY);
  ctx.lineTo(buttEndX, buttEndY);
  ctx.stroke();

  ctx.strokeStyle = "#3b1d0e";
  ctx.lineWidth = Math.max(3.6, rBall * 0.52);
  ctx.beginPath();
  ctx.moveTo(tipStartX + backX * cueLen * 0.58, tipStartY + backY * cueLen * 0.58);
  ctx.lineTo(buttEndX, buttEndY);
  ctx.stroke();

  ctx.fillStyle = "#38bdf8";
  ctx.beginPath();
  ctx.arc(tipStartX, tipStartY, Math.max(1.8, rBall * 0.22), 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  const retR = 16;
  const retCx = canvas.width - retR - 26;
  const retCy = retR + 26;
  ctx.save();
  ctx.fillStyle = "rgba(11, 15, 25, 0.85)";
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
const dotX = retCx + (tipX / 0.65) * (retR * 0.72);
const dotY = retCy - (tipY / 0.65) * (retR * 0.72);
ctx.fillStyle = elevationDeg >= 30 ? "#f59e0b" : "#0284c7";
ctx.beginPath();
ctx.arc(dotX, dotY, 3.2, 0, Math.PI * 2);
ctx.fill();
ctx.restore();
}
