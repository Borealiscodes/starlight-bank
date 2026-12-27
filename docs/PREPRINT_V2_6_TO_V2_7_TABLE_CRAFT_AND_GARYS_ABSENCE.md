# Regulation Table Craft, `Q16.16` 3×3 Sphere Orientation, Coulomb Cloth Friction, and "Gary's" Transient-Activation Absence: Empirical Sprint Chronicle from `v2.6` to `v2.7`

**Author:** Borealis Serenity Hedling (`Borealiscodes`)  
**Date:** December 27, 2026  
**Target Repository:** `Borealiscodes/starlight-bank` (`v2.7.0` Baseline, `18/18` Passing CI Gates)  
**Memorial Dedication:** In honor of Lawrence H. "New York Larry" Gendler (1927–2023), BCA-Certified Instructor & New England Pool & Billiards Hall of Fame Inductee  
**License:** CC-BY-4.0 (Preprint & Rule Manifests) / MIT (Source Code)  

---

## Abstract

We document the `v2.6` $\to$ `v2.7` engineering and playtesting sprint of `starlight-bank`, expanding our `14`-gate instructional billiards baseline into an `18`-gate verified regulation pool table (`tests/test_starlight_bank.mjs`). Specifically, `v2.7` closes four concrete gaps uncovered during live playtesting: (1) implementing interactive **BCA Call-Pocket (`O` / `K` / direct ball-and-pocket tap)** and **9-Ball Push-Out (`P`)** referee mechanics (`Gate V0`); (2) rendering a regulation pool table with bevelled hardwood rails, brushed-brass corner plates, and **18 mother-of-pearl Diamond System sights** spaced at exact `1/8`-table subdivisions (`Gates V2–V3`) alongside a tapered cue stick and chalk contact reticle; (3) replacing 2D ball disks with a true **`Q16.16` 3×3 orthogonal sphere orientation matrix** (`Gate V1`, $\det(R) = 1.0 \pm 0.015$) rendered via front-facing spherical quad strips to eliminate zenith stripe-folding artifacts; and (4) calibrating `4×` physics substeps, symmetric `Math.trunc` Coulomb cloth deceleration (eliminating bottom-rail rounding drift), and immediate `zQ16` jump launch clearance (`Gate A2`). Finally, we record an honest empirical finding from mobile ARM64 playtesting: although GitHub Actions CI (`build-alan-wavs.yml`) successfully synthesized 12 `<= 850 Hz` `Piper en_GB-alan-medium` coaching `.wav` files (`Gate V4`), Android Chrome's transient user-activation policy allows spoken audio only on the initial toggle tap while silently dropping speech triggered seconds later inside asynchronous `requestAnimationFrame` ticks—making `aria-live="polite"` text parity the true hero of the coaching loop.

---

## 1. Closing League Rulebook Gaps: Call-Pocket & 9-Ball Push-Out (`Gate V0`)

While `v2.6` introduced machine-readable BCA and APA rule manifests (`manifests/bca_apa_rules.jsonl`), playtesting revealed that two signature tournament actions—**calling both object ball and pocket** in 8-Ball and **declaring a Push-Out** after a legal 9-Ball break—lacked interactive execution in `rules/pool_modes.js` and `index.html`.

### 1.1 Interactive Ball + Pocket Calling (`O` / `K` & Direct Canvas Tap)
* **State & Referee Enforcement (`setCalledShot`):** `matchState` now tracks `calledBallId` and `calledPocketId`. Under `bca_8ball_v1` (`call_pocket_object_balls: true`), pocketing a legal solid or stripe only retains the shooter's turn when `ev.id === calledBallId && ev.pocket === calledPocketId`; uncalled object-ball pots remain down and pass the turn to the opponent. Under both `bca_8ball_v1` and `apa_8ball_v1` (`call_pocket_eight: true`), sinking the `8`-ball into an uncalled pocket forfeits the rack (`Gate V0`).
* **Tactile & Keyboard Selection:** Players can tap any legal object ball on the felt (or press `O`) to select the called ball, and tap any pocket mouth (or press `K`) to highlight the target pocket with a cyan ring—while the House AI populates `calledBallId` and `calledPocketId` automatically from `chooseHouseShot`.

### 1.2 BCA 9-Ball Push-Out & Pass-Back (`declarePushOut` / `respondToPushOut`)
* **Post-Break Push-Out Window:** Immediately following a legal break in `bca_9ball_v1` (`push_out_after_break: true`, `turnNumber === 1`), `evaluateTurnOutcome` sets `pushOutAvailable = true`.
* **No First-Contact Penalty & Strategic Pass-Back:** Clicking **Push-Out (`P`)** sets `pushOutActive = true`, waiving the lowest-ball-first foul (`badFirstHit`) for that stroke (re-spotting the `9`-ball if dropped). Once the cue ball comes to rest, `pushOutOffer = true` lets the incoming player either shoot from the resulting leave or click **Pass Push Back** to return the shot to the pusher (`Gate V0`).

---

## 2. Regulation Table Craft & `3 × 6` Diamond System Sights (`web/table_craft.js`, `Gates V2–V3`)

In `v2.6`, the playing bed rendered as a flush rectangle extending edge-to-edge across the HTML5 canvas, leaving no room for structural rails or aiming sights. In `v2.7`, we created `web/table_craft.js` and inset the viewport mapping (`marginPx = 24` in full-table mode, `8` in `3×3` mirror-unfold mode) so authentic tournament table geometry renders cleanly inside the frame.

### 2.1 Bevelled Hardwood Rails, Brass Castings & Calm Cloth Palettes
* **Primary-First Z-Ordering in Mirror Lattice (`M`):** When `Mirror Unfold` is toggled on, the eight surrounding reflected rooms render first with subtle walnut rail borders, followed by the primary central room on top (`drawRegulationRoom`) so its mahogany rail apron (`#3b2314` / `#4a2511`) and brushed-brass corner plates (`#f5d061` / `#d4af37`) are never occluded by adjacent mirror tiles.
* **Three Low-Stimulation Baize Palettes (`Cloth: Slate (G)`):** Preserves **Midnight Slate** (`#172138`) as the calm default on load while letting players cycle through **Championship Green** (`#155e36`) and **Tournament Blue** (`#1d4ed8`), complete with a head-string (`kitchen`) balkline at `x = W / 4`, head spot, and foot spot (`3W / 4`).

### 2.2 Exact `1/8`-Table Mother-of-Pearl Diamond Sights (`Gate V2`)
To support authentic **Diamond System** bank-shot calculations rather than arbitrary decoration, `computeDiamondSightsQ16(DEFAULT_TABLE)` places `18` inlaid mother-of-pearl diamonds at exact `Q16.16` subdivisions along the hardwood rail apron:
* **Long Rails (`N`, `S` — 12 Diamonds):** Placed at `xQ16 = Math.round((W * k) / 8)` for `k ∈ {1, 2, 3, 5, 6, 7}`, omitting `k = 4` where the perpendicular side pockets sit (`Gate V2`).
* **Short Rails (`W`, `E` — 6 Diamonds):** Placed at `yQ16 = Math.round((H * m) / 4)` for `m ∈ {1, 2, 3}`.

### 2.3 Tapered Wooden Cue Stick & Top-Right Chalk Reticle (`Gate V3`)
During the player's aiming phase (`drawCueStickAndReticle`), a tapered ash-and-walnut cue stick with a blue chalk tip pulls back smoothly behind the cue ball in proportion to `powerPct` (`zero strobe, zero camera shake`), paired with a top-right 2D cue-ball face reticle displaying the exact `(tipX, tipY)` chalk contact dot and amber elevation indicator (`elevationDeg >= 30°`).

---

## 3. True `Q16.16` 3×3 Sphere Orientation & Physics Substep Calibration (`Gate V1`)

### 3.1 Orthogonal 3×3 Orientation Matrix (`stepBallOrientationQ16`, `Gate V1`)
Honoring our *Honest Overlays* invariant (`v2.5.2`), we replaced static 2D ball disks with an orthogonal `3×3` signed `Q16.16` orientation matrix (`b.orientQ16`) per ball:
* **Rodrigues Incremental Roll + Spin:** Each physics substep rotates all three local orthonormal basis columns `(u, v, pole)` around the rolling axis `(-vy/r, vx/r, wz)` using Rodrigues' rotation formula.
* **Integer Gram–Schmidt Orthonormalization:** Re-orthonormalizing columns `0` and `1` and computing column `2` via cross product (`z = x × y`) keeps $\det(R) = 1.0 \pm 0.015$ across `500` consecutive rolling and spinning ticks (`Gate V1`, verified in `16–20 ms`), preventing matrix shear or squash distortion.

### 3.2 Eliminating Stripe Double-Images via Front-Facing Spherical Quad Strips
Our initial `v2.7` stripe renderer projected upper (`+0.46`) and lower (`-0.46`) latitude circles while clamping back-hemisphere vertices (`sz < 0`) onto the silhouette rim—causing back-hemisphere vertices to fold across the sphere as a double polygon. Switching `drawBallFromOrientQ16` to sample `32` meridian segments along the equatorial belt (`|lat| <= 0.45`) and **rendering only front-facing spherical quads (`szMid >= -0.15`)** produced clean, solid 3D tumbling stripes rigidly locked to the ball's number badge.

### 3.3 `4×` Physics Substeps, Symmetric `Math.trunc` Friction & Jump Clearance
Live playtesting of `100%` power break shots and slow positional rolls exposed three subtle numerical artifacts that `v2.7` resolved:
1. **`4×` Substeps Per Frame (`60 Hz → 240 Hz` Effective Step Rate):** Scaling initial stroke velocity (`powerPct * 0.34`) across four `stepMultiBallQ16` substeps per animation frame shrinks maximum per-substep displacement to `< 0.08` units (`< 0.5 × ballRadiusQ16`), eliminating high-speed tunneling and deep positional overlap on full-power break shots.
2. **Eliminating Phantom Bottom-Rail Drift (`Math.trunc`):** Using `Math.round()` during fixed-point damping rounded negative `-0.5` values toward `0` while rounding `+0.5` away from `0`, creating a subtle downward drift toward the bottom rail over long rolls. Switching to symmetric toward-zero truncation (`Math.trunc((b.vy * table.dampingQ16) / 65536)`) with `dampingQ16 = toQ16(0.9985)` restored true straight-line tracking.
3. **Immediate Jump Launch Clearance (`Gate A2`):** Initializing `cueBall.zQ16 = cueBall.vzQ16` on elevated strokes (`30° <= elevationDeg <= 66°`) against `GRAVITY_Z_Q16 = toQ16(-0.0024)` ensures the cue ball lifts above `ballRadiusQ16` on substep 1, clearing an intervening blocking 8-ball cleanly before landing back on the slate bed.

---

## 4. Empirical Post-Mortem: "Gary's" (`GB Alan`'s) Absence in Mobile `requestAnimationFrame` Loops (`Gate V4`)

To give `GB Alan` (affectionately nicknamed *"Gary"* during sprint testing) a warm, natural British instructor voice without cloud APIs, we added a GitHub Actions pipeline (`.github/workflows/build-alan-wavs.yml`) using `python3 -m piper.download_voices en_GB-alan-medium` and `ffmpeg -af lowpass=f=850` to synthesize `12` lowercase-phonetic-locked `.wav` coaching clips (`audio/coach_cues.json`, `Gate V4`).

### 4.1 What Worked vs. What Stayed Silent on Android Chrome
* **CI Rendering & First-Tap Playback:** All `12` `.wav` files rendered cleanly in CI (`<= 850 Hz` ceiling, zero uppercase acronym expansion) and played immediately when the user tapped **Coach Voice: OFF (`V`)**.
* **Transient User-Activation Expiry (`requestAnimationFrame`):** Once a shot was struck, the cue ball and object balls rolled for `2–6` seconds across `240 Hz` physics substeps inside `requestAnimationFrame(loop)` before coming to rest. By the time `evaluateTurnOutcome` and `coach.speak()` executed at shot completion, Android Chrome's **transient user-activation window** had expired—causing both `HTMLAudioElement.play()` and `window.speechSynthesis.speak()` inside the animation loop to be silently ignored unless re-triggered directly inside a synchronous tap/keypress event.
* **Architectural Takeaway (`aria-live="polite"` as the True Backbone):** Rather than adding brittle audio hacks or annoying auto-chime workarounds, we accept "Gary's" intermittent vocal absence on mobile `requestAnimationFrame` callbacks as an honest browser-security boundary. Every coaching message renders immediately in `#status-line` (`aria-live="polite"`), ensuring 100% deterministic screen-reader and visual feedback even when mobile autoplay policies mute asynchronous speech.

---

## 5. `v2.8` Roadmap: Optional Lag-for-the-Break & Authentic Match Opening

Before advancing to our warped non-Euclidean successor repository, **`v2.8`** will add an optional **Lag for the Break** match opener—the traditional BCA/WPA and tournament ritual for deciding who breaks first:
1. **Simultaneous Head-String Lag (`modes/lag_break.js`):** Both the player (in the left/south lane) and the House AI (in the right/north lane) place a ball behind the head string (`kitchen`) and stroke simultaneously toward the foot cushion (`east` rail) and back toward the head cushion (`west` rail).
2. **Deterministic `Q16.16` Lag Referee (`Gate L1`):** Measures final resting distance from the head cushion (`b.x - ballRadiusQ16`) in exact `Q16.16` units, disqualifying any ball that crosses the center string (`y = H / 2`), strikes a side rail, hits the foot cushion twice, or drops into a pocket—awarding the break choice (`Break First` vs. `Rack / Pass Break`) to the closer legal lag.
3. **Optional Match Toggle (`Lag for Break: ON/OFF`):** Lets players either jump straight into the rack or compete in a genuine tournament lag before every 8-Ball or 9-Ball match.

---


## 6. Complete `18/18` Pre-Registered Falsification Gate Matrix (`v2.7.0`)

Every core invariant across `v2.5`, `v2.6`, and `v2.7` runs automatically in under `1.0 s` via `node --test tests/*.mjs` on both ARM64 Termux and GitHub Actions Ubuntu CI:

| Gate / Test ID | Module(s) Verified | Invariant & Failure Condition | Execution Time |
| :--- | :--- | :--- | :--- |
| **Core 1–5** | `core/q16_billiards.js`, `lenses/shot_meters.js`, `hyperbolic/lorentz_rails.js` | Bit-exact `Q16.16` rail reflections, Euclidean vs. cosine scaling, four-set Jaccard witness (`7/36` vs. `4/36`), Sørensen–Dice triangle violation, and Minkowski boost (`cosh² η − sinh² η = 1`). | `~24 ms` |
| **Core 6–10** | `access/temple_techno_audio.js`, `rules/pool_modes.js`, `index.html` | Hard `<= 850 Hz` audio ceiling, six-pocket clearance, multi-ball break momentum, 9-Ball House AI legality, and root ES module HTML syntax check. | `~310 ms` |
| **Gate A1** | `core/q16_billiards.js` | Corner pocket radius (`0.31`) exceeds perpendicular side throat (`0.23`), and side pocket rejects shallow rail-skimming trajectories (`|vy| * 2 < |vx|`). | `~2.1 ms` |
| **Gate A2** | `core/spin_physics.js`, `core/q16_billiards.js` | Backspin draw (`tipY = -0.60`) reverses cue-ball velocity after head-on impact, and elevated jump (`50°`) clears blocking 8-ball before landing back on `zQ16 = 0`. | `~10.4 ms` |
| **Gate A3** | `manifests/bca_apa_rules.jsonl`, `rules/pool_modes.js` | Four `JSONL` league manifests parse cleanly and enforce open-table break (`BCA`) vs. take-what-you-make break (`APA`). | `~3.8 ms` |
| **Gate A4** | `modes/academy_drills.js`, `audio/alan_coach.js` | All `7` Academy drills initialize valid `Q16.16` layouts + tangent guides, and TTS normalizer eliminates uppercase acronyms (`/[A-Z]{2,}/`). | `~4.2 ms` |
| **Gate V0** | `rules/pool_modes.js` | BCA 8-Ball uncalled pocket passes the turn (`setCalledShot`), and BCA 9-Ball post-break Push-Out waives first-contact fouls with pass-back (`declarePushOut`, `respondToPushOut`). | `~1.9 ms` |
| **Gate V1** | `core/spin_physics.js` | `Q16.16` `3×3` ball orientation matrix preserves orthogonality ($\det(R) = 1.0 \pm 0.015$) across `500` rolling/spinning ticks via Gram–Schmidt re-orthonormalization. | `~20.5 ms` |
| **Gates V2–V3** | `web/table_craft.js` | Three calm cloth palettes exist and all `18` mother-of-pearl Diamond System sights align to exact `1/8`-table subdivisions (`widthQ16 / 8`, `heightQ16 / 4`). | `~1.7 ms` |
| **Gate V4** | `audio/coach_cues.json`, `audio/alan_coach.js` | All `12` Piper `en_GB-alan-medium` coaching scripts obey `<= 850 Hz` spectral rolloff, lowercase phonetic hygiene, and headless offline safety. | `~4.5 ms` |

---

## 7. Epistemic Calibration: Honest Engineering & Browser Boundaries

To keep `starlight-bank` grounded in what deterministic browser software genuinely achieves versus where hardware and browser security boundaries sit, we separate routine engineering from concrete findings:

### 7.1 What Is Completely Unremarkable
* **`4×` Fixed-Point Substeps & Symmetric `Math.trunc` Damping:** Substepping collision detection (`240 Hz` effective step rate) to prevent high-speed tunneling and replacing asymmetric `Math.round()` with toward-zero `Math.trunc()` to remove directional rounding bias are classic numerical-integration hygiene.
* **`3×3` Gram–Schmidt Orientation & Quad-Strip Projection:** Maintaining an orthogonal `3×3` rotation matrix and skipping back-hemisphere quads (`szMid < -0.15`) are standard 3D graphics practices.
* **Wood Rails, Brass Corner Plates & Diamond Sights:** Drawing bevelled rails, corner plates, and `1/8`-table diamond sights on HTML5 Canvas is routine 2D rendering.

### 7.2 What Is Genuinely Distinctive & Empirically Valuable
* **Refusing Visual Sleight-of-Hand (`v2.5.2` $\to$ `v2.7`):** Instead of leaving an oscillating sawtooth stripe on top of 2D disks, `starlight-bank` deferred 3D ball rotation until an orthogonal `Q16.16` `3×3` orientation matrix (`Gate V1`) drove both the equatorial stripe belt and the number badge as a single rigid sphere.
* **Documenting Mobile Transient-Activation Limits Honestly ("Gary's Absence"):** Rather than pretending offline neural `.wav` clips speak reliably inside asynchronous `requestAnimationFrame` physics callbacks on Android Chrome, we document the exact transient user-activation boundary (`~5 s` after tap) and treat `aria-live="polite"` text parity as the primary, unbreakable coaching channel.
* **Falsification-Gated League & Cue Physics (`18/18` Gates):** Every rule nuance—from BCA open-table breaks and call-pocket enforcement (`Gate V0`) to 9-Ball push-outs, asymmetric side-pocket throats (`Gate A1`), and obstacle jumps (`Gate A2`)—is locked behind fast, zero-dependency `node:test` invariants.

---

## 8. Conclusion

Across `v2.6` and `v2.7`, `starlight-bank` matured into an `18`-gate verified regulation billiards table and BCA-inspired coaching studio honoring **Lawrence "New York Larry" Gendler**. With interactive Call-Pocket (`O` / `K`) and 9-Ball Push-Out (`P`) rules, inset mahogany rails and `18` mother-of-pearl Diamond System sights, true `Q16.16` `3×3` sphere rotation, and `4×`-substepped symmetric cloth physics, the Euclidean table is ready for **`v2.7.0`**—setting the stage for **`v2.8`** (optional **Lag for the Break**) before moving to the warped non-Euclidean pool hall successor repository.

---

## References

* American Poolplayers Association. (2024). *Official team manual: 8-Ball & 9-Ball rules*. APA.
* Billiard Congress of America. (2024). *Official rules of cue sports (WPA world standardized rules)*. BCA.
* Flyxion. (2026). *Quadratic invariants and relational distance*. Zenodo / Standard Galactic Archive.
* Hedling, B. S. (2026a). *admissible-billiards* [Computer software]. GitHub. https://github.com
* Hedling, B. S. (2026b). *figgy-pudding-rhyme-pillory* [Computer software]. GitHub. https://github.com
* Hedling, B. S. (2026c). *last-answer-nondual-edition* [Computer software]. GitHub. https://github.com
* Hedling, B. S. (2026d). *Moulin-Rouge-8Bit-Pinball* [Computer software]. GitHub. https://github.com
* Hedling, B. S. (2026e). *starlight-bank* [Computer software]. GitHub. https://github.com
