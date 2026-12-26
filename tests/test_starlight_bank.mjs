/**
 * Zero-Dependency Verification Suite for starlight-bank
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
} from "../core/q16_billiards.js";
import {
  verifyFourSetJaccardObstruction,
  verifyDiceTriangleViolation,
  compareHitMasks,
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
  formatBrailleBar5,
} from "../access/temple_techno_audio.js";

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

test("Audio ceiling stays <= 850 Hz and Braille speed bar renders 5 Unicode cells", () => {
  assert.ok(MAX_FREQ_HZ <= 850);
  for (const hz of PENTATONIC_HZ) {
    assert.ok(hz <= MAX_FREQ_HZ, `Tone ${hz} Hz exceeds ceiling`);
  }
  const bar = formatBrailleBar5(0.5);
  assert.equal(bar.length, 5);
  for (const ch of bar) {
    const cp = ch.codePointAt(0);
    assert.ok(cp >= 0x2800 && cp <= 0x28ff, "Expected Unicode Braille block U+2800..U+28FF");
  }

});

test("web/index.html has closed tags and valid ES module script syntax", () => {
  const html = readFileSync(new URL("../web/index.html", import.meta.url), "utf8");
  assert.ok(html.includes("</html>"), "web/index.html is missing closing </html> tag");
  const match = html.match(/<script type="module">([\s\S]*?)<\/script>/);
  assert.ok(match, "Missing <script type=\"module\"> block in web/index.html");
  execFileSync(process.execPath, ["--input-type=module", "--check"], { input: match[1] });
});
