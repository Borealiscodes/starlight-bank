/**
 * Zero-Dependency Verification Suite for starlight-bank (v2.0)
 * File: tests/test_starlight_bank.mjs
 * Run with: node --test tests/*.mjs
 */

import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { execFileSync } from "node:child_process";

import {
  Q16_ONE,
  DEFAULT_TABLE,
  toQ16,
  fromQ16,
  createShotState,
  stepShot,
  compareShotVectorsQ16,
  getTablePocketsQ16,
  createPoolRackQ16,
  stepMultiBallQ16,
} from "../core/q16_billiards.js";
import {
  verifyFourSetJaccardObstruction,
  verifyDiceTriangleViolation,
} from "../lenses/shot_meters.js";
import {
  quadraticFamilyQ16,
  hyperTrigQ16,
  applyLorentzBoostQ16,
  composeVelocitiesQ16,
  classifyCausalRail,
} from "../hyperbolic/lorentz_rails.js";
import {
  MAX_FREQ_HZ,
  PENTATONIC_HZ,
  BALL_CHIME_HZ,
  formatBrailleBar5,
} from "../access/temple_techno_audio.js";
import {
  createMatchState,
  getLegalTargetIds,
  evaluateTurnOutcome,
  chooseHouseShot,
} from "../rules/pool_modes.js";

test("Q16.16 billiards simulation is bit-exact and triggers cushion rebounds", () => {
  const runShot = () => {
    let ball = createShotState(toQ16(1.6), toQ16(2.5), toQ16(0.22), toQ16(-0.14));
    const railHits = [];
    for (let i = 0; i < 180 && ball.moving; i += 1) {
      const res = stepShot(ball, DEFAULT_TABLE);
      ball = res.state;
      for (const ev of res.events) railHits.push(ev.rail);
    }
    return { ball, railHits };
  };

  const a = runShot();
  const b = runShot();
  assert.deepEqual(a, b, "Identical initial conditions must yield identical trajectories");
  assert.ok(a.railHits.length >= 2, "High-speed diagonal shot should bounce off at least 2 cushions");
  assert.ok(
    a.ball.unfoldedX !== a.ball.x || a.ball.unfoldedY !== a.ball.y,
    "Unfolded mirror coordinates should diverge from folded table coordinates after reflection"
  );
});

test("Cosine similarity ignores positive scaling while Euclidean separation grows", () => {
  const cmp = compareShotVectorsQ16(toQ16(1.0), 0, toQ16(5.0), 0);
  assert.equal(cmp.cosineQ16, Q16_ONE, "Collinear positive vectors must have S_C = 1.0");
  assert.equal(cmp.euclideanQ16, toQ16(4.0), "Euclidean distance between (1,0) and (5,0) must be 4.0");
});

test("Four-set Jaccard witness reproduces 7/36 vs 4/36 obstruction", () => {
  const witness = verifyFourSetJaccardObstruction();
  assert.ok(Math.abs(witness.euclideanMidpointSq - 7 / 36) < 1e-12);
  assert.ok(Math.abs(witness.requiredJaccardSq - 4 / 36) < 1e-12);
  assert.equal(witness.isEuclideanEmbeddable, false);
  assert.equal(witness.sqrtJaccardHilbertEmbeddable, true);
});

test("Sorensen-Dice dissimilarity violates triangle inequality on {1}, {2}, {1, 2}", () => {
  const check = verifyDiceTriangleViolation();
  assert.equal(check.ab, 1);
  assert.ok(Math.abs(check.ac - 1 / 3) < 1e-12);
  assert.ok(Math.abs(check.cb - 1 / 3) < 1e-12);
  assert.equal(check.satisfiesTriangleInequality, false);
});

test("Hyperbolic identities and Lorentz boost preserve Minkowski interval", () => {
  const trig = hyperTrigQ16(toQ16(0.75));
  assert.ok(
    Math.abs(fromQ16(trig.invariantQ16) - 1.0) < 0.002,
    "cosh^2(eta) - sinh^2(eta) must equal 1"
  );

  const boosted = applyLorentzBoostQ16(toQ16(2.0), toQ16(0.8), toQ16(0.6));
  assert.ok(
    Math.abs(fromQ16(boosted.intervalBeforeQ16) - fromQ16(boosted.intervalAfterQ16)) < 0.01,
    "Lorentz boost must preserve Minkowski interval (ct)^2 - x^2"
  );

  const v12 = fromQ16(composeVelocitiesQ16(toQ16(0.5), toQ16(0.5)));
  assert.ok(Math.abs(v12 - 0.8) < 0.001, "(0.5 + 0.5) / (1 + 0.25) must equal 0.8");

  assert.equal(classifyCausalRail(toQ16(1.5), toQ16(1.5)), "null-light-cone");
  assert.equal(classifyCausalRail(toQ16(2.0), toQ16(1.0)), "timelike-interior");
  assert.equal(classifyCausalRail(toQ16(1.0), toQ16(2.0)), "spacelike-exterior");
  assert.equal(quadraticFamilyQ16(toQ16(1), 0, toQ16(1), -1), 0);
});

test("Audio ceiling stays <= 850 Hz across all scales & object ball chimes", () => {
  assert.ok(MAX_FREQ_HZ <= 850);
  for (const hz of PENTATONIC_HZ) {
    assert.ok(hz <= MAX_FREQ_HZ, `Tone ${hz} Hz exceeds ceiling`);
  }
  assert.equal(BALL_CHIME_HZ.length, 16);
  for (const hz of BALL_CHIME_HZ) {
    assert.ok(hz <= MAX_FREQ_HZ, `Ball chime ${hz} Hz exceeds ceiling`);
  }
  const bar = formatBrailleBar5(0.5);
  assert.equal(bar.length, 5);
  for (const ch of bar) {
    const cp = ch.codePointAt(0);
    assert.ok(cp >= 0x2800 && cp <= 0x28ff, "Expected Unicode Braille block U+2800..U+28FF");
  }
});

test("Six pockets satisfy clearance invariant and capture balls in Q16.16", () => {
  const pockets = getTablePocketsQ16(DEFAULT_TABLE);
  assert.equal(pockets.length, 6);
  assert.ok(
    DEFAULT_TABLE.pocketRadiusQ16 > DEFAULT_TABLE.ballRadiusQ16,
    "Pocket radius must strictly exceed ball radius"
  );

  let balls = [
    { id: 0, x: toQ16(0.5), y: toQ16(0.5), vx: toQ16(-0.18), vy: toQ16(-0.18), pocketed: false, unfoldedX: toQ16(0.5), unfoldedY: toQ16(0.5), flipX: 1, flipY: 1 },
  ];
  let dropped = false;
  for (let i = 0; i < 40 && !dropped; i += 1) {
    const step = stepMultiBallQ16(balls, DEFAULT_TABLE);
    balls = step.balls;
    if (step.events.some((ev) => ev.type === "pocket" && ev.id === 0 && ev.pocket === "NW")) {
      dropped = true;
    }
  }
  assert.equal(dropped, true, "Shot aimed at NW pocket should drop cleanly");
});

test("Multi-ball Q16.16 break transfers momentum to racked object balls", () => {
  let balls = createPoolRackQ16("9ball", DEFAULT_TABLE);
  assert.equal(balls.length, 10, "9-ball rack has cue ball + 9 object balls");
  balls[0].vx = toQ16(0.24);

  let ballCollisions = 0;
  for (let i = 0; i < 60; i += 1) {
    const step = stepMultiBallQ16(balls, DEFAULT_TABLE);
    balls = step.balls;
    ballCollisions += step.events.filter((ev) => ev.type === "ball").length;
  }
  assert.ok(ballCollisions >= 3, "Break shot should trigger multi-ball elastic collisions");
});

test("9-Ball rotation referee and deterministic House AI select legal target shots", () => {
  const balls = createPoolRackQ16("9ball", DEFAULT_TABLE);
  let match = createMatchState("9ball", true);
  assert.deepEqual(getLegalTargetIds(balls, match), [1], "Lowest active ball (1) must be required first");

  // Simulate pocketed 1-ball so 2-ball becomes lowest
  balls[1].pocketed = true;
  match = evaluateTurnOutcome(balls, [{ type: "ball", a: 0, b: 1 }, { type: "pocket", id: 1 }], match);
  assert.equal(match.turn, "player", "Legal pot keeps player at the table");
  assert.deepEqual(getLegalTargetIds(balls, match), [2]);

  // House AI shot selection
  match.turn = "house";
  const aiShot = chooseHouseShot(balls, match, DEFAULT_TABLE);
  assert.equal(aiShot.targetId, 2, "House AI must target lowest legal ball (2)");
  assert.ok(aiShot.powerPct >= 35 && aiShot.powerPct <= 92);
});

test("Root index.html has closed tags and valid ES module script syntax", () => {
  const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");
  assert.ok(html.includes("</html>"), "index.html is missing closing </html> tag");
  const match = html.match(/<script type="module">([\s\S]*?)<\/script>/);
  assert.ok(match, "Missing <script type=\"module\"> block in index.html");
  execFileSync(process.execPath, ["--input-type=module", "--check"], { input: match[1] });
});

test("Gate A3: BCA & APA JSONL rule manifests parse and enforce distinct break rules", () => {
  const raw = readFileSync(new URL("../manifests/bca_apa_rules.jsonl", import.meta.url), "utf8").trim();
  const rows = raw.split("\n").map((line) => JSON.parse(line));
  assert.equal(rows.length, 4);

  const ballsBca = createPoolRackQ16("8ball", DEFAULT_TABLE);
  ballsBca[1].pocketed = true;
  const resBca = evaluateTurnOutcome(ballsBca, [{ type: "ball", a: 0, b: 1 }, { type: "pocket", id: 1 }], createMatchState("bca_8ball_v1", true));
  assert.equal(resBca.playerGroup, null, "BCA 8-Ball stays open after break pot");

  const ballsApa = createPoolRackQ16("8ball", DEFAULT_TABLE);
  ballsApa[1].pocketed = true;
  const resApa = evaluateTurnOutcome(ballsApa, [{ type: "ball", a: 0, b: 1 }, { type: "pocket", id: 1 }], createMatchState("apa_8ball_v1", true));
  assert.equal(resApa.playerGroup, "solids", "APA 8-Ball assigns solids on break pot");
});

test("Gate A1: Corner pockets are wider than side pockets and side throat rejects shallow grazes", () => {
  assert.ok(DEFAULT_TABLE.cornerPocketRadiusQ16 > DEFAULT_TABLE.sidePocketRadiusQ16);
  assert.ok(DEFAULT_TABLE.sidePocketRadiusQ16 > DEFAULT_TABLE.ballRadiusQ16);

  // Shallow rail-skimming shot past North side pocket (4.0, 0) should rattle/pass rather than drop
  let shallow = [
    { id: 1, x: toQ16(3.5), y: toQ16(0.20), vx: toQ16(0.18), vy: toQ16(-0.02), pocketed: false, unfoldedX: 0, unfoldedY: 0, flipX: 1, flipY: 1 },
  ];
  let sideDropped = false;
  for (let i = 0; i < 20; i += 1) {
    const step = stepMultiBallQ16(shallow, DEFAULT_TABLE);
    shallow = step.balls;
    if (step.events.some((ev) => ev.type === "pocket" && ev.pocket === "N")) sideDropped = true;
  }
  assert.equal(sideDropped, false, "Shallow rail-skimming shot must not drop into perpendicular side pocket");
});

import { applyCueStrikeQ16 } from "../core/spin_physics.js";

test("Gate A2: Q16.16 draw pulls cue ball backward after impact and jump clears blocker", () => {
  let drawBalls = [
    { id: 0, x: toQ16(2.0), y: toQ16(2.0), vx: 0, vy: 0, pocketed: false, unfoldedX: 0, unfoldedY: 0, flipX: 1, flipY: 1 },
    { id: 1, x: toQ16(3.0), y: toQ16(2.0), vx: 0, vy: 0, pocketed: false, unfoldedX: 0, unfoldedY: 0, flipX: 1, flipY: 1 },
  ];
  applyCueStrikeQ16(drawBalls[0], 0, 80, { tipX: 0, tipY: -0.6, elevationDeg: 0 });
  let drewBackward = false;
  for (let i = 0; i < 45; i += 1) {
    drawBalls = stepMultiBallQ16(drawBalls, DEFAULT_TABLE).balls;
    if (drawBalls[0].vx < 0) drewBackward = true;
  }
  assert.equal(drewBackward, true, "Backspin draw must pull cue ball backward after head-on impact");

  let jumpBalls = [
    { id: 0, x: toQ16(2.0), y: toQ16(2.0), vx: 0, vy: 0, pocketed: false, unfoldedX: 0, unfoldedY: 0, flipX: 1, flipY: 1 },
    { id: 8, x: toQ16(2.75), y: toQ16(2.0), vx: 0, vy: 0, pocketed: false, unfoldedX: 0, unfoldedY: 0, flipX: 1, flipY: 1 },
  ];
  applyCueStrikeQ16(jumpBalls[0], 0, 85, { tipX: 0, tipY: 0, elevationDeg: 50 });
  for (let i = 0; i < 20; i += 1) {
    jumpBalls = stepMultiBallQ16(jumpBalls, DEFAULT_TABLE).balls;
  }
  assert.equal(jumpBalls[1].vx, 0, "Airborne jump shot must clear blocking 8-ball cleanly");
  for (let i = 20; i < 160; i += 1) {
    jumpBalls = stepMultiBallQ16(jumpBalls, DEFAULT_TABLE).balls;
  }
  assert.equal(jumpBalls[0].zQ16, 0, "Jump shot must return to slate bed under gravity");
});

import { ACADEMY_DRILLS, createDrillRackQ16, computeAcademyGuides } from "../modes/academy_drills.js";
import { normalizeForAlanTTS, AlanCoach } from "../audio/alan_coach.js";

test("Gate A4: 7-lesson BCA Academy drills & lowercase phonetic-locked GB Alan coach", () => {
  assert.equal(ACADEMY_DRILLS.length, 7, "Expected 7 progressive BCA Academy lessons");
  const { balls } = createDrillRackQ16(2);
  const guides = computeAcademyGuides(balls, -14, 58, DEFAULT_TABLE);
  assert.ok(guides && guides.hit, "Academy guide must detect ghost-ball and 90-deg tangent line");

  const tts = normalizeForAlanTTS("BCA and APA mass\u00E9 carom on Euclidean Q16.16 felt");
  assert.equal(/[A-Z]{2,}/.test(tts), false, "TTS output must contain zero uppercase acronyms");
  assert.ok(tts.includes("mah-say") && tts.includes("kah-rum"), "Expected lowercase phonetic respellings");

  const coach = new AlanCoach();
  const msg = coach.evaluateShot({ tipY: -0.45, powerPct: 60, pocketedIds: Array.of(3), firstHitId: 3 });
  assert.ok(msg.toLowerCase().includes("draw"), "Coach must recognize draw shot");
});

import { setCalledShot, declarePushOut, respondToPushOut } from "../rules/pool_modes.js";

test("Gate V0: BCA Call-Pocket and 9-Ball Push-Out enforce official match rules", () => {
  // 1. BCA 8-Ball uncalled pocket passes turn instead of keeping table
  const balls8 = createPoolRackQ16("8ball", DEFAULT_TABLE);
  balls8[1].pocketed = true;
  let m8 = createMatchState("bca_8ball_v1", true);
  m8.turnNumber = 2;
  m8.playerGroup = "solids";
  m8 = setCalledShot(m8, 1, "NE");
  const out8 = evaluateTurnOutcome(
    balls8,
    [{ type: "ball", a: 0, b: 1 }, { type: "pocket", id: 1, pocket: "NW" }],
    m8
  );
  assert.equal(out8.turn, "house", "BCA 8-Ball pot into uncalled pocket must pass turn");

  // 2. BCA 9-Ball Push-Out after break avoids first-contact foul and offers table back
  const balls9 = createPoolRackQ16("9ball", DEFAULT_TABLE);
  let m9 = createMatchState("bca_9ball_v1", true);
  m9 = evaluateTurnOutcome(balls9, [{ type: "ball", a: 0, b: 1 }], m9); // Legal dry break -> house turn, pushOutAvailable
  assert.equal(m9.pushOutAvailable, true);
  m9 = declarePushOut(m9);
  const afterPush = evaluateTurnOutcome(balls9, [], m9); // No ball hit during push-out -> valid!
  assert.equal(afterPush.ballInHand, false, "Push-out must not trigger a no-hit foul");
  assert.equal(afterPush.pushOutOffer, true);
  const passedBack = respondToPushOut(afterPush, false);
  assert.equal(passedBack.turn, "house", "Player can pass push-out shot back to House");
});

import { CLOTH_THEMES, computeDiamondSightsQ16 } from "../web/table_craft.js";

test("Gates V2-V3: Regulation table themes & 18 Diamond System sights align to 1/8-table subdivisions", () => {
  assert.ok(CLOTH_THEMES.length >= 3, "Expected Green, Blue, and Slate cloth themes");
  const sights = computeDiamondSightsQ16(DEFAULT_TABLE);
  assert.equal(sights.length, 18, "Expected 12 long-rail + 6 short-rail mother-of-pearl diamonds");
  const north = sights.filter((s) => s.rail === "N");
  assert.equal(north.some((s) => s.index === 4), false, "Index 4 on N/S rails is occupied by side pocket");
  assert.equal(north[0].xQ16, Math.round(DEFAULT_TABLE.widthQ16 / 8));
});

import { createIdentityOrientQ16, stepBallOrientationQ16 } from "../core/spin_physics.js";

test("Gate V1: Q16.16 3x3 ball orientation matrix preserves det(R) = 1.0 across 500 rolling ticks", () => {
  const b = { id: 9, vx: toQ16(0.14), vy: toQ16(-0.08), spinSideQ16: toQ16(0.05), orientQ16: createIdentityOrientQ16() };
  for (let i = 0; i < 500; i += 1) {
    stepBallOrientationQ16(b, DEFAULT_TABLE.ballRadiusQ16);
  }
  const m = b.orientQ16.map((v) => v / 65536);
  const det =
    m[0] * (m[4] * m[8] - m[5] * m[7]) -
    m[1] * (m[3] * m[8] - m[5] * m[6]) +
    m[2] * (m[3] * m[7] - m[4] * m[6]);
  assert.ok(Math.abs(det - 1.0) < 0.015, `Expected orthogonal det(R) ~ 1.0, got ${det}`);
});

test("Gate V4: GB Alan coach cue manifest uses <= 850 Hz ceiling, lowercase phonetic text & graceful offline fallback", () => {
  const manifest = JSON.parse(readFileSync(new URL("../audio/coach_cues.json", import.meta.url), "utf8"));
  assert.equal(manifest.voice, "en_GB-alan-medium");
  assert.ok(manifest.max_hz <= 850);
  for (const [key, line] of Object.entries(manifest.cues)) {
    assert.equal(/[A-Z]{2,}/.test(line), false, `Cue ${key} must not contain uppercase initialisms`);
  }
  const coach = new AlanCoach();
  coach.toggleVoice();
  const spoken = coach.speak("Lovely mass\u00E9 shot!", "drill_7_jump_masse");
  assert.ok(spoken.includes("mah-say"));
});
