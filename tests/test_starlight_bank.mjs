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
