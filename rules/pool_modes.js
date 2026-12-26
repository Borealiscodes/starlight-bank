/**
 * Slot 7 (v2.0): 8-Ball & 9-Ball Rule Referee + Deterministic House AI Opponent
 * File: rules/pool_modes.js
 * Zero dependencies | Operates on Q16.16 ball states from core/q16_billiards.js
 */

import {
  DEFAULT_TABLE,
  fromQ16,
  toQ16,
  getTablePocketsQ16,
} from "../core/q16_billiards.js";

/** Create initial match state for "free", "8ball", or "9ball". */
export const RULE_MANIFESTS = Object.freeze({
  "bca_8ball_v1": {
    "rule_id": "bca_8ball_v1",
    "org": "BCA/WPA",
    "label": "BCA 8-Ball",
    "game": "8ball",
    "call_pocket_object_balls": true,
    "call_pocket_eight": true,
    "open_table_after_break": true,
    "eight_on_break_wins": false,
    "foul_placement": "anywhere",
    "break_scratch_placement": "kitchen",
    "scoring_mode": "rack_win",
    "three_foul_loss": false
  },
  "apa_8ball_v1": {
    "rule_id": "apa_8ball_v1",
    "org": "APA",
    "label": "APA 8-Ball",
    "game": "8ball",
    "call_pocket_object_balls": false,
    "call_pocket_eight": true,
    "open_table_after_break": false,
    "eight_on_break_wins": true,
    "foul_placement": "anywhere",
    "break_scratch_placement": "kitchen",
    "scoring_mode": "rack_win",
    "three_foul_loss": false
  },
  "bca_9ball_v1": {
    "rule_id": "bca_9ball_v1",
    "org": "BCA/WPA",
    "label": "BCA 9-Ball",
    "game": "9ball",
    "call_pocket_object_balls": false,
    "push_out_after_break": true,
    "foul_placement": "anywhere",
    "scoring_mode": "rack_win",
    "three_foul_loss": true
  },
  "apa_9ball_v1": {
    "rule_id": "apa_9ball_v1",
    "org": "APA",
    "label": "APA 9-Ball",
    "game": "9ball",
    "call_pocket_object_balls": false,
    "push_out_after_break": false,
    "foul_placement": "anywhere",
    "scoring_mode": "point_race_1_2",
    "three_foul_loss": false
  }
});

export function getRuleSpec(ruleIdOrMode) {
  if (RULE_MANIFESTS[ruleIdOrMode]) return RULE_MANIFESTS[ruleIdOrMode];
  if (ruleIdOrMode === "9ball") return RULE_MANIFESTS.bca_9ball_v1;
  if (ruleIdOrMode === "8ball") return RULE_MANIFESTS.bca_8ball_v1;
  return null;
}

export function createMatchState(modeOrRuleId = "bca_8ball_v1", vsHouse = true) {
  const spec = getRuleSpec(modeOrRuleId);
  const mode = spec ? spec.game : modeOrRuleId;
  return {
    mode,
    ruleId: spec ? spec.rule_id : "free_bank",
    ruleLabel: spec ? spec.label : "Free Bank",
    vsHouse,
    turn: "player",
    playerGroup: null,
    houseGroup: null,
    points: { player: 0, house: 0 },
    consecutiveFouls: { player: 0, house: 0 },
    ballInHand: false,
    winner: null,
    turnNumber: 1,
    lastSummary: spec ? `[${spec.label}] Break shot ready.` : "Free-table break shot ready.",
  };
}

export function setCalledShot(matchState, ballId, pocketId) {
  return {
    ...matchState,
    calledBallId: ballId ?? null,
    calledPocketId: pocketId ?? null,
    lastSummary: ballId && pocketId
      ? `[${matchState.ruleLabel}] Called ball ${ballId} into ${pocketId} pocket.`
      : `[${matchState.ruleLabel}] Call cleared.`,
  };
}

export function declarePushOut(matchState) {
  if (!matchState.pushOutAvailable || matchState.pushOutActive) return matchState;
  return {
    ...matchState,
    pushOutActive: true,
    pushOutAvailable: false,
    lastSummary: `[${matchState.ruleLabel}] Push-out declared — no first-hit penalty on this stroke.`,
  };
}

export function respondToPushOut(matchState, acceptShot = true) {
  if (!matchState.pushOutOffer) return matchState;
  const actor = matchState.turn;
  const opponent = actor === "player" ? "house" : "player";
  return {
    ...matchState,
    pushOutOffer: false,
    turn: acceptShot ? actor : opponent,
    lastSummary: acceptShot
      ? `[${matchState.ruleLabel}] ${actor === "player" ? "You" : "House"} accepted the table after push-out.`
      : `[${matchState.ruleLabel}] ${actor === "player" ? "You" : "House"} passed the push-out shot back.`,
  };
}

export function getLegalTargetIds(balls, matchState) {
  const active = balls.filter((b) => b.id !== 0 && !b.pocketed);
  if (active.length === 0) return [];

  if (matchState.mode === "9ball") {
    const lowestId = Math.min(...active.map((b) => b.id));
    return [lowestId];
  }

  if (matchState.mode === "8ball") {
    const group = matchState.turn === "player" ? matchState.playerGroup : matchState.houseGroup;
    if (!group) {
      // Open table: any ball except the 8-ball is legal
      const nonEight = active.filter((b) => b.id !== 8).map((b) => b.id);
      return nonEight.length > 0 ? nonEight : [8];
    }
    const groupBalls = active
      .filter((b) => (group === "solids" ? b.id >= 1 && b.id <= 7 : b.id >= 9 && b.id <= 15))
      .map((b) => b.id);
    return groupBalls.length > 0 ? groupBalls : [8];
  }

  return active.map((b) => b.id);
}

/**
 * Evaluate all events emitted during a completed shot and advance turn/group/win state.
 * @param {Array} balls - Current Q16.16 ball array after shot stops
 * @param {Array} shotEvents - Accumulated events from stepMultiBallQ16
 * @param {Object} matchState - Current match state
 */
export function evaluateTurnOutcome(balls, shotEvents, matchState) {
  if (matchState.mode === "free" || matchState.winner) {
    return {
      ...matchState,
      turnNumber: matchState.turnNumber + 1,
      lastSummary: "Free-table shot complete.",
    };
  }

  const next = { ...matchState, ballInHand: false };
  const actor = matchState.turn;
  const opponent = actor === "player" ? "house" : "player";
  const actorLabel = actor === "player" ? "You" : "House";

  // Find first object ball struck by cue ball (id 0)
  const firstHitEv = shotEvents.find((ev) => ev.type === "ball" && (ev.a === 0 || ev.b === 0));
  const firstHitId = firstHitEv ? (firstHitEv.a === 0 ? firstHitEv.b : firstHitEv.a) : null;

  // Check pocketed balls during this shot
  const pocketedEvents = shotEvents.filter((ev) => ev.type === "pocket");
  const pocketedIds = pocketedEvents.map((ev) => ev.id);
  const cueScratched = pocketedIds.includes(0);

  // Restore cue ball to head spot if scratched
  if (cueScratched) {
    const cue = balls.find((b) => b.id === 0);
    if (cue) {
      cue.pocketed = false;
      cue.x = toQ16(2.0);
      cue.y = toQ16(2.0);
      cue.vx = 0;
      cue.vy = 0;
    }
  }

  // Evaluate 9-Ball Rules
  if (matchState.mode === "9ball") {
    const preShotActive = balls
      .filter((b) => b.id !== 0 && (!b.pocketed || pocketedIds.includes(b.id)))
      .map((b) => b.id);
    const requiredFirst = preShotActive.length > 0 ? Math.min(...preShotActive) : 9;
    const isPush = Boolean(matchState.pushOutActive);
    const badFirstHit = !isPush && (firstHitId === null || firstHitId !== requiredFirst);
    const foul = cueScratched || badFirstHit;
    const nineDropped = pocketedIds.includes(9);

    if (nineDropped) {
      if (foul) {
        // Re-spot 9-ball on foul and pass ball-in-hand
        const nine = balls.find((b) => b.id === 9);
        if (nine) {
          nine.pocketed = false;
          nine.x = toQ16(5.8);
          nine.y = toQ16(2.0);
        }
        next.turn = opponent;
        next.ballInHand = true;
        next.lastSummary = `${actorLabel} fouled on the 9-ball; 9 re-spotted, ${opponent} gets ball-in-hand.`;
        return next;
      }
      next.winner = actor;
      next.lastSummary = `${actorLabel} legally pocketed the 9-ball to win the rack!`;
      return next;
    }

    if (foul) {
      next.turn = opponent;
      next.ballInHand = true;
      next.lastSummary = cueScratched
        ? `${actorLabel} scratched! ${opponent} has ball-in-hand.`
        : `${actorLabel} missed the ${requiredFirst}-ball first. Foul — ${opponent} turn.`;
      return next;
    }

    const legalPots = pocketedIds.filter((id) => id !== 0);
    if (legalPots.length > 0) {
      next.lastSummary = `${actorLabel} pocketed ball(s) ${legalPots.join(", ")} and keep(s) the table.`;
      return next;
    }

    const spec9 = getRuleSpec(matchState.ruleId) || RULE_MANIFESTS.bca_9ball_v1;
    if (isPush) {
      next.turn = opponent;
      next.pushOutAvailable = false;
      next.pushOutActive = false;
      next.pushOutOffer = true;
      next.turnNumber += 1;
      next.lastSummary = `[${matchState.ruleLabel}] Push-out complete. ${opponent} may shoot or pass it back.`;
      return next;
    }
    next.pushOutAvailable = Boolean(matchState.turnNumber === 1 && spec9.push_out_after_break);
    next.pushOutActive = false;
    next.turn = opponent;
    next.turnNumber += 1;
    next.lastSummary = `[${matchState.ruleLabel}] No ball pocketed. Turn passes to ${opponent}.`;
    return next;
  }

  // Evaluate 8-Ball Rules
  const actorGroup = actor === "player" ? matchState.playerGroup : matchState.houseGroup;
  const preShotGroupRemaining = balls.filter((b) => {
    const wasActive = !b.pocketed || pocketedIds.includes(b.id);
    if (!wasActive || b.id === 0 || b.id === 8) return false;
    if (!actorGroup) return true;
    return actorGroup === "solids" ? b.id <= 7 : b.id >= 9;
  }).length;

  const eightDropped = pocketedIds.includes(8);
  const badFirstHit =
    firstHitId === null ||
    (actorGroup &&
      preShotGroupRemaining > 0 &&
      (actorGroup === "solids" ? firstHitId > 7 : firstHitId < 9)) ||
    (!actorGroup && firstHitId === 8 && preShotGroupRemaining > 0);

  const foul = cueScratched || badFirstHit;

  if (eightDropped) {
    if (foul || preShotGroupRemaining > 0) {
      next.winner = opponent;
      next.lastSummary = `${actorLabel} pocketed the 8-ball early or on a foul — ${opponent} wins!`;
      return next;
    }
    next.winner = actor;
    next.lastSummary = `${actorLabel} cleared the table and sank the 8-ball to win!`;
    return next;
  }

  if (foul) {
    next.turn = opponent;
    next.ballInHand = true;
    next.lastSummary = cueScratched
      ? `${actorLabel} scratched! ${opponent} gets ball-in-hand.`
      : `${actorLabel} failed to hit a legal ball first. Turn passes to ${opponent}.`;
    return next;
  }

  const objectPots = pocketedIds.filter((id) => id !== 0 && id !== 8);
  if (objectPots.length > 0) {
    // Claim solids/stripes if table was open (and not on break shot turn 1)
    const spec = getRuleSpec(matchState.ruleId) || RULE_MANIFESTS.bca_8ball_v1;
    if (!actorGroup && (!spec.open_table_after_break || matchState.turnNumber > 1)) {
      const claimed = objectPots[0] <= 7 ? "solids" : "stripes";
      const other = claimed === "solids" ? "stripes" : "solids";
      if (actor === "player") {
        next.playerGroup = claimed;
        next.houseGroup = other;
      } else {
        next.houseGroup = claimed;
        next.playerGroup = other;
      }
      next.lastSummary = `${actorLabel} claimed ${claimed} and continue(s) shooting.`;
      next.turnNumber += 1;
      return next;
    }

    const activeGroup = actor === "player" ? next.playerGroup : next.houseGroup;
    const matchesCall = (ev) => {
      if (!spec.call_pocket_object_balls || matchState.turnNumber === 1) return true;
      if (!matchState.calledBallId || !matchState.calledPocketId) return true;
      return ev.id === matchState.calledBallId && ev.pocket === matchState.calledPocketId;
    };
    const pottedOwn = pocketedEvents.some(
      (ev) => ev.id !== 0 && ev.id !== 8 && (!activeGroup || (activeGroup === "solids" ? ev.id <= 7 : ev.id >= 9)) && matchesCall(ev)
    );

    if (pottedOwn) {
      next.lastSummary = `${actorLabel} pocketed ball(s) ${objectPots.join(", ")} and stay(s) at the table.`;
      next.turnNumber += 1;
      return next;
    }
  }

  next.turn = opponent;
  next.turnNumber += 1;
  next.lastSummary = `No object ball pocketed. Turn passes to ${opponent}.`;
  return next;
}

/**
 * Deterministic House AI opponent: evaluates direct cuts and 1-rail bank shots
 * into all 6 pockets and returns the highest-scoring legal shot.
 */
export function chooseHouseShot(balls, matchState, table = DEFAULT_TABLE) {
  const cue = balls.find((b) => b.id === 0);
  if (!cue) return { aimDeg: 0, powerPct: 60, reason: "House break shot." };

  const legalIds = getLegalTargetIds(balls, matchState);
  const targets = balls.filter((b) => legalIds.includes(b.id) && !b.pocketed);
  if (targets.length === 0) {
    return { aimDeg: 0, powerPct: 50, reason: "House aligns center table." };
  }

  const ballR = fromQ16(table.ballRadiusQ16);
  const W = fromQ16(table.widthQ16);
  const H = fromQ16(table.heightQ16);
  const pockets = getTablePocketsQ16(table).map((p) => ({
    id: p.id, label: p.label, x: fromQ16(p.x), y: fromQ16(p.y),
  }));

  // Strategic Ball-in-Hand placement: spot cue ball 3.2*R behind the cleanest ghost-ball pocket line
  if (matchState.ballInHand) {
    let bestSpot = null;
    for (const t of targets) {
      const tx = fromQ16(t.x), ty = fromQ16(t.y);
      for (const p of pockets) {
        const dx = p.x - tx, dy = p.y - ty;
        const dist = Math.hypot(dx, dy);
        if (dist < 0.2) continue;
        const ux = dx / dist, uy = dy / dist;
        const sx = tx - ux * (ballR * 3.4);
        const sy = ty - uy * (ballR * 3.4);
        if (sx < ballR * 1.3 || sx > W - ballR * 1.3 || sy < ballR * 1.3 || sy > H - ballR * 1.3) continue;
        const blocked = balls.some(o => !o.pocketed && o.id !== 0 && Math.hypot(fromQ16(o.x) - sx, fromQ16(o.y) - sy) < ballR * 2.15);
        if (blocked) continue;
        const score = 1 / (1 + 0.2 * dist);
        if (!bestSpot || score > bestSpot.score) {
          bestSpot = { score, x: sx, y: sy, targetId: t.id, pocketLabel: p.label };
        }
      }
    }
    if (bestSpot) {
      cue.x = toQ16(bestSpot.x);
      cue.y = toQ16(bestSpot.y);
      cue.unfoldedX = cue.x;
      cue.unfoldedY = cue.y;
    }
  }


  const cueX = fromQ16(cue.x);
  const cueY = fromQ16(cue.y);

  let best = null;

  for (const t of targets) {
    const tx = fromQ16(t.x);
    const ty = fromQ16(t.y);

    for (const p of pockets) {
      // Candidate 1: Direct cut shot toward pocket p
      // Candidate 2 & 3: 1-rail mirror bank shots across north (y=0) and south (y=H) rails
      const mirrorPockets = [
        { x: p.x, y: p.y, bank: false, desc: `direct into ${p.label}` },
        { x: p.x, y: -p.y, bank: true, desc: `1-rail north bank to ${p.label}` },
        { x: p.x, y: 2 * H - p.y, bank: true, desc: `1-rail south bank to ${p.label}` },
      ];

      for (const mp of mirrorPockets) {
        const toPocketX = mp.x - tx;
        const toPocketY = mp.y - ty;
        const distToPocket = Math.hypot(toPocketX, toPocketY);
        if (distToPocket < 0.05) continue;

        const dirX = toPocketX / distToPocket;
        const dirY = toPocketY / distToPocket;

        // Ghost ball position 2*R behind target ball opposite pocket line
        const ghostX = tx - dirX * (2 * ballR);
        const ghostY = ty - dirY * (2 * ballR);

        // Skip ghost positions outside cushions
        if (ghostX < ballR || ghostX > W - ballR || ghostY < ballR || ghostY > H - ballR) {
          continue;
        }

        const cueToGhostX = ghostX - cueX;
        const cueToGhostY = ghostY - cueY;
        const distCueToGhost = Math.hypot(cueToGhostX, cueToGhostY);
        if (distCueToGhost < 0.05) continue;

const shotDirX = cueToGhostX / distCueToGhost;
const shotDirY = cueToGhostY / distCueToGhost;
// Cut angle cosine: 1.0 = straight-in, <= 0 = impossible back-cut
const cutCos = shotDirX * dirX + shotDirY * dirY;
if (cutCos <= 0.22) continue;
// Penalize obstructed cue-to-ghost lanes
let blocked = false;
for (const other of balls) {
if (other.pocketed || other.id === 0 || other.id === t.id) continue;
const ox = fromQ16(other.x) - cueX;
const oy = fromQ16(other.y) - cueY;
const proj = ox * shotDirX + oy * shotDirY;
if (proj > 0 && proj < distCueToGhost) {
const perpSq = ox * ox + oy * oy - proj * proj;
if (perpSq < (2.05 * ballR) * (2.05 * ballR)) {
blocked = true;
break;
}
}
}
if (blocked) continue;
const bankPenalty = mp.bank ? 0.68 : 1.0;
const score = (cutCos * bankPenalty) / (1 + 0.18 * (distCueToGhost + distToPocket));
if (!best || score > best.score) {
const aimDeg = Math.round((Math.atan2(shotDirY, shotDirX) * 180) / Math.PI);
const powerPct = Math.max(
35,
Math.min(92, Math.round(38 + (distCueToGhost + distToPocket) * 7.5))
);
best = {
score,
aimDeg,
powerPct,
targetId: t.id,
pocketId: p.id,
reason: `House aims at ball ${t.id} (${mp.desc}) at ${aimDeg}\u00B0, ${powerPct}% power.`
};
}
}
}
}
if (best) return best;
// Fallback: aim gently toward the first legal target ball
const fallback = targets[0];
const aimDeg = Math.round(
(Math.atan2(fromQ16(fallback.y) - cueY, fromQ16(fallback.x) - cueX) * 180) / Math.PI
);
return {
score: 0,
aimDeg,
powerPct: 55,
targetId: fallback.id,
pocketId: null,
reason: `House plays a soft safety toward ball ${fallback.id} at ${aimDeg}\u00B0.`
};
}

