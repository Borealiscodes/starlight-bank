# Honest Geometry, Tactile Spin, and Friendly Instruction: Empirical Sprint Chronicle from `v2.5` to `v2.6` and the `v2.7` Authentic Table Roadmap

**Author:** Borealis Serenity Hedling (`Borealiscodes`)  
**Date:** December 26, 2026  
**Target Repository:** `Borealiscodes/starlight-bank` (Live `v2.6` Baseline, Commit `8b96855`)  
**Memorial Dedication:** In honor of Lawrence H. "New York Larry" Gendler (1927–2023), BCA-Certified Instructor & New England Pool & Billiards Hall of Fame Inductee  
**License:** CC-BY-4.0 (Preprint & Rule Manifests) / MIT (Source Code)  

---

## Abstract

We document the empirical implementation sprint advancing `starlight-bank` from a basic multi-ball Euclidean baseline (`v2.5`) to an interactive, BCA-inspired billiards coaching studio (`v2.6`, verified across `14/14` deterministic unit gates). Along the way, live playtesting on mobile ARM64 hardware (`Termux` + Android Chrome) uncovered critical interaction and epistemic lessons: (1) single-tap scratch placement without a drag-and-confirm workflow causes accidental lock-in and AI turn deadlocks (`v2.5.1`); (2) simulating a 3D rolling stripe illusion on top of 2D translating disks violates our core *Honest Overlays* design principle (`v2.5.2`); (3) regulation pocket playability requires asymmetric corner funnels (`0.31`) versus perpendicular side throats (`0.23` with an entry-angle gate); and (4) cue-tip spin (`follow`, `stun`, `draw`, `english`, `jump`, `massé`), machine-readable BCA/APA `JSONL` rule manifests, and lowercase-phonetic-locked `GB Alan` coaching transform the canvas into an accessible teaching instrument. We conclude by specifying **`v2.7`**: upgrading visual craftsmanship to resemble a classic regulation pool table (hardwood rails, mother-of-pearl aiming diamonds, baize texture, leather pocket drop wells) paired with a true `Q16.16` 3×3 orientation matrix for physically honest 3D ball rotation.

---

## 1. Empirical UX & Anti-Illusion Lessons (`v2.5.1` → `v2.5.2`)

Before expanding the physics kernel, live playtesting of `v2.5` exposed two immediate flaws in human-computer interaction and visual honesty:

### 1.1 Resolving Ball-in-Hand Deadlocks & Touch Drag Friction (`v2.5.1`)
* **The AI Turn Deadlock:** When a player fouled, `evaluateTurnOutcome` transferred `ballInHand = true` to the House AI (`chooseHouseShot`), which strategically spotted the cue ball behind an unobstructed ghost-ball line—only to freeze because `strikeCue()` blocked all shots while `ballInHand` remained `true`. Scoping the guard strictly to `(match.turn === "player" && match.ballInHand)` and clearing the flag upon AI placement restored fluid turn transitions.
* **Drag-to-Spot with Explicit Confirmation:** On touchscreens, single-tap placement locked the cue ball prematurely on accidental contact. Introducing a dedicated **Ball-in-Hand (`B`)** toggle, an overlap guard (`2.1 × ballRadius`), native `touchmove`/`pointermove` capture, a dashed emerald placement halo (`#6ee7b7`), and an explicit **Confirm Spot (`Enter` / double-click)** control gave players precise control over cue-ball positioning.

### 1.2 Rejecting Fake Rolling Illusions (`v2.5.2`)
An initial attempt to depict rolling balls on 2D translating disks used independent sinusoidal offsets (`sin(rx), sin(ry)`) and unidirectional sawtooth stripes underneath static centered numbers. Live inspection immediately flagged both visual wobbling and an epistemic violation: **drawing a 3D rolling animation without computing 3D angular momentum is a visual illusion, not an honest representation of state.** We stripped the synthetic stripe animation back to clean, honest 2D top-down disks for `v2.5.2`, deferring 3D sphere rendering to `v2.7` when a true `Q16.16` 3×3 orientation matrix can drive both the stripe equator and number badge together.

---

## 2. Asymmetric Pocket Geometry & `Q16.16` 3D Spin Physics (`Gates A1–A2`)

### 2.1 Corner Funnels vs. Perpendicular Side Throats (`Gate A1`)
In `v2.5`, uniform capture circles (`pocketRadiusQ16 = toQ16(0.28)`) made perpendicular side pockets (`N`, `S`) unrealistically easy compared to corner pockets (`NW`, `NE`, `SW`, `SE`). In `core/q16_billiards.js` (`v2.6`), we decoupled corner and side capture geometry:
* **Corner Pockets (`NW`, `NE`, `SW`, `SE`):** Expanded capture radius to `cornerPocketRadiusQ16 = toQ16(0.31)` (`1.94 × ballRadiusQ16`), modeling the forgiving `140°–142°` mitered corner jaws of a regulation table.
* **Side Pockets (`N`, `S`):** Tightened capture radius to `sidePocketRadiusQ16 = toQ16(0.23)` (`1.44 × ballRadiusQ16`) and added an integer dot-product entry gate (`Math.abs(b.vy) * 2 >= Math.abs(b.vx)`, requiring `>= 26.5°` perpendicular approach). Shallow rail-skimming shots (`e.g., vx = 0.18, vy = -0.02`) now rattle past the side throat rather than snapping inward (`Gate A1`, verified in `1.6 ms`).

### 2.2 Modular `Q16.16` Cue-Tip Spin & Elevation (`core/spin_physics.js`, `Gate A2`)
To model `follow`, `stun`, `draw`, `english`, `jump`, and `massé` without introducing floating-point drift or circular ES module dependencies, `core/spin_physics.js` implements self-contained signed 32-bit `Q16.16` integer operators:
1. **Cue-Tip Squirt & Offset (`applyCueStrikeQ16`):** Horizontal tip offset `tipX ∈ [-0.65, +0.65]` imparts an immediate squirt deflection (`-2.8° * tipX`) off the tip and stores `spinSideQ16`, while vertical offset `tipY ∈ [-0.65, +0.65]` stores forward topspin or reverse backspin (`spinForwardQ16`).
2. **Post-Impact Follow & Draw (`stepCueSpinQ16`):** Upon striking an object ball (`hadObjectImpact = true`), residual `spinForwardQ16` applies cloth-friction acceleration (`FOLLOW_DRAW_GRIP_Q16 = toQ16(0.16)`) along the cue ball's initial strike vector (`dirX, dirY`). A head-on draw shot (`tipY = -0.60`) transfers forward momentum to the 1-ball and then pulls the cue ball cleanly backward (`vx < 0`), while `stepMultiBallQ16` suppresses premature zero-velocity snapping until spin decays (`Gate A2`).
3. **English Rail Throw (`applyEnglishRailThrowQ16`):** When the cue ball contacts a cushion, `spinSideQ16` injects a tangential impulse (`RAIL_ENGLISH_GRIP_Q16 = toQ16(0.28)`) along the rail axis, stretching (**running english**) or compressing (**check english**) the rebound angle.
4. **Integer Jump Gravity & Massé Curvature:** Raising cue elevation (`30° <= elevationDeg <= 66°`) launches `zQ16` upward against `GRAVITY_Z_Q16 = toQ16(-0.0085)`. While `zQ16 > ballRadiusQ16`, pairwise collisions with grounded balls and pocket captures are bypassed so the cue ball hops cleanly over blocking balls before settling back to `zQ16 = 0`. Above `60°`, `masseLatQ16` applies lateral cloth acceleration perpendicular to `(dirX, dirY)` to curve around obstacles.

---

## 3. BCA/APA `JSONL` Rule Manifests, 7-Lesson Academy & `GB Alan` Coach (`Gates A3–A4`)

### 3.1 Auditable League Rulebooks (`manifests/bca_apa_rules.jsonl`, `Gate A3`)
Rather than conflating tournament and amateur league formats, `v2.6` stores four canonical rule specifications in `manifests/bca_apa_rules.jsonl` and ingests them directly into `rules/pool_modes.js`:
* **BCA / WPA 8-Ball (`bca_8ball_v1`):** Enforces an **open table after the break** (`open_table_after_break: true`, requiring a post-break pocketed ball to claim solids or stripes), call-pocket object balls, and re-spotting of an `8`-on-the-break (`eight_on_break_wins: false`).
* **APA 8-Ball (`apa_8ball_v1`):** Enforces **take-what-you-make on the break** (`open_table_after_break: false`), awards an immediate win on a legal `8`-on-the-break (`eight_on_break_wins: true`), and permits uncalled object-ball pockets while requiring a called pocket on the `8`-ball.
* **BCA / WPA 9-Ball (`bca_9ball_v1`):** Enforces lowest-ball-first rotation, post-break push-out availability, and the **three-foul loss rule** (`three_foul_loss: true`).
* **APA 9-Ball (`apa_9ball_v1`):** Implements **1–2 point scoring** (`scoring_mode: "point_race_1_2"`, awarding `1 pt` per ball `1–8` and `2 pts` for the `9`-ball) with no three-foul loss penalty.

### 3.2 Seven-Lesson BCA Academy & Geometric Vector Guides (`modes/academy_drills.js`)
Selecting **BCA Academy (`7 Drills`)** pairs plain pool-hall cueing analogies (*"one tip low to pull back like a yo-yo,"* *"let the ball die into the heart of the pocket"*) with real-time, zero-strobe geometric overlays (`computeAcademyGuides`):
1. **Lesson 1 — Mirror-Unfold 1-Rail Banks:** Aligning a straight-line bank through the 3×3 reflected room lattice (`M`).
2. **Lesson 2 — Speed Control & Pocket Pace:** Dropping the 1-ball at `~40%` power into a tight emerald shape zone.
3. **Lesson 3 — The 90° Tangent Line & Stun:** Using half-tip low stun (`tipY = -0.18`) to slide down the amber perpendicular tangent line.
4. **Lesson 4 — Follow & Draw Position Play:** Using `tipY = ±0.50` to traverse the table for shape on the next ball.
5. **Lesson 5 — Running vs. Check English:** Using side spin (`tipX = ±0.40`) to widen or compress cushion rebounds around blockers.
6. **Lesson 6 — Caroms & Billiard Kisses:** Deflecting the cue ball off the 1-ball along the tangent line into the 9-ball.
7. **Lesson 7 — Jump & Massé Obstacle Escapes:** Elevating the cue (`52°` jump or `72°` massé) to clear or swerve around an obstructing 8-ball.

### 3.3 `v2.6` `aria-live="polite"` Coach & `v2.7` Neural `.wav` Roadmap (`Gate A4`)
In `v2.6`, `audio/alan_coach.js` (`AlanCoach`) delivers encouraging, BCA-inspired post-shot feedback primarily through the **`aria-live="polite"`** status bar paired with lowercase-phonetic-locked (`massé` $\to$ `"mah-say"`, `carom` $\to$ `"kah-rum"`) browser `speechSynthesis` (`Gate A4`). Because mobile browser `speechSynthesis` voices vary widely in cadence and warmth, **`v2.7` will upgrade `GB Alan` to pre-rendered neural `.wav` voice clips** (synthesized via offline `Piper en_GB-alan-medium` in GitHub Actions CI, following `last-answer-nondual-edition`) with warmer, more natural coaching phrasing—keeping `aria-live="polite"` and `speechSynthesis` as an automatic, zero-failure graceful fallback when offline or muted.

---

## 4. `v2.7` Roadmap: Regulation Pool Table Craftsmanship & True `Q16.16` 3D Ball Rotation

With all `14/14` deterministic rules, asymmetric pocket geometries, cue-tip spin mechanics, and Academy drills verified in `v2.6`, **`v2.7`** focuses on visual authenticity, physical sphere rotation, and natural neural voice delivery—without compromising zero-strobe calm or `Q16.16` bit-exact determinism.

### 4.1 Regulation Pool Table Visual Craftsmanship (`web/table_craft.js`)
In `v2.6`, the table renders as a clean flat rectangle (`#172138` slate-indigo) with thin gold border lines. `v2.7` upgrades the canvas renderer to look and feel like a classic pool room:
* **Hardwood Rail Aprons & Brass Corner Castings:** Wide bevelled mahogany/walnut rail frames surrounding the playing bed, anchored by brushed-brass corner plates and flush leather drop-pocket nets.
* **Mother-of-Pearl Aiming Diamonds (`3 × 6` Sight System):** Inlaid pearl-ivory diamond sights spaced at exact `1/8`-table intervals along all four rails (`1–7` long-rail diamonds, `1–3` short-rail diamonds), enabling players to practice genuine **Diamond System** bank-shot calculations visually.
* **Tournament Baize Grain & Head-String Balkline:** Subtle, static procedural felt micro-texture (zero animated noise or strobe) with a crisp head-string (`kitchen`) line, foot spot, and head spot—plus selectable calm cloth palettes (**Classic Championship Green**, **Tournament Simonis Blue**, and **Midnight Slate-Indigo**).
* **Visual Cue-Tip Contact Reticle & Wooden Cue Stick:** Renders a tapered maple cue stick pulling back proportionally to `powerPct` and an interactive 2D cue-ball face reticle (`tipX, tipY`) so players see the exact chalk mark on the cue ball before striking.

### 4.2 True `Q16.16` 3×3 Sphere Orientation Matrix (Honest 3D Ball Rotation)
To replace `v2.5.2`'s static 2D disks with physically honest rolling balls (eliminating any fake sawtooth stripe illusions):
* **3×3 Orthogonal Rotation Basis (`R[3][3]` in `Q16.16`):** Each ball maintains an integer `Q16.16` 3×3 orientation matrix updated each tick by its actual rolling and spinning angular velocity vector `ω = (ωx, ωy, ωz)` (driven by linear displacement `(vx, vy)` during roll, sliding cloth friction during `follow`/`draw` skids, and vertical-axis spin `spinSideQ16` during `english`).
* **Unified Texture Projection:** Both the **colored equator stripe band** (`9..15`) and the **numbered circle badge** (`1..15`) are projected directly from the ball's `R[3][3]` basis onto the visible upper hemisphere (`z > 0`). When the number rotates around the horizon (`z <= 0`), it disappears naturally onto the underside of the sphere while remaining locked to the stripe's equator—making visual rotation a 100% honest reflection of underlying 3D angular state.

### 4.3 CI-Rendered `GB Alan` Neural `.wav` Coaching & Graceful `aria-live` Fallback
* **Offline Piper Synthesis (`build-alan-wavs.yml`):** Generates warm, natural `en_GB-alan-medium` `.wav` recordings in CI for the 7 Academy lessons, natural encouragement lines, and common shot diagnostics (normalized through `normalizeForAlanTTS`).
* **Graceful Fallback Chain:** Plays pre-rendered `.wav` audio when available, falls back seamlessly to `window.speechSynthesis` (`en-GB`) for dynamic telemetry, and always mirrors every line in the polite `aria-live="polite"` status bar.

---

## 5. Pre-Registered Falsification Protocol for `v2.7` (`Gates V1–V4`)

To ensure that upgrading visual realism and neural voice coaching in `v2.7` never reintroduces visual illusions, floating-point drift, or accessibility regressions, all `v2.7` additions will be gated by four deterministic CI tests in `tests/test_starlight_bank.mjs`:

| Gate ID | Invariant Tested | Failure Condition (`ERR_*`) | What It Falsifies |
| :--- | :--- | :--- | :--- |
| **V1** | **`Q16.16` 3×3 Orientation Orthogonality** | Determinant `det(R)` or column dot-products of a ball's 3×3 orientation matrix drift outside `1.0 ± 0.015` after `500` rolling/spinning ticks. | Prevents numerical matrix shear or squash distortion, ensuring the stripe equator and number badge remain rigidly locked together on a true sphere. |
| **V2** | **Diamond System Sight Precision** | Rail aiming diamonds deviate from exact `1/8`-table subdivisions (`widthQ16 / 8` and `heightQ16 / 4`) or overlap pocket jaws. | Guarantees that inlaid mother-of-pearl diamonds serve as mathematically accurate bank-shot sights rather than decorative clutter. |
| **V3** | **Cue-Tip Reticle & Cue-Stick Bounds** | Interactive cue-tip offset exceeds the miscue limit (`hypot(tipX, tipY) > 0.65`) or cue-stick pullback animation introduces strobe/camera shake. | Prevents impossible miscue coordinates while keeping visual stroke feedback strictly inside the zero-strobe sensory envelope. |
| **V4** | **Neural `.wav` & `aria-live` Fallback Parity** | Any pre-rendered Piper `GB Alan` `.wav` clip exceeds `MAX_FREQ_HZ = 850` spectral rolloff, lacks a matching `aria-live="polite"` transcript, or throws when `.wav` assets are absent offline. | Guarantees warm, natural spoken encouragement when online/cached while preserving zero-failure offline fallback and full screen-reader parity. |

---

## 6. Epistemic Calibration: Genuine Craftsmanship vs. Visual Sleight-of-Hand

To maintain strict intellectual honesty across every iteration of `starlight-bank`, we separate routine graphics/audio engineering from what makes this progression methodologically distinctive:

### 6.1 What Is Completely Unremarkable
* **Asymmetric Pocket Radii & 2D Spin Heuristics:** Making corner pockets wider than perpendicular side pockets (`0.31 > 0.23`) and approximating follow, draw, english, jump, and massé via `Q16.16` velocity impulses are standard game-physics techniques.
* **3×3 Rotation Matrices & Wooden Rail Textures:** Projecting a sphere texture from a 3×3 orientation matrix and drawing wood rails with diamond sights on HTML5 Canvas are classic 1990s–2000s 2D/2.5D billiards rendering practices.
* **Pre-Rendered `.wav` Clips with `aria-live` Fallbacks:** Caching neural TTS clips with WebSpeech and DOM status fallbacks is standard accessible web engineering.

### 6.2 What Is Genuinely Distinctive
* **Refusing Visual Illusions Until State Exists (`v2.5.2` → `v2.7`):** Rather than leaving a fake sawtooth rolling animation on top of 2D translating disks, `starlight-bank` enforces an explicit architectural rule: *no visual motion may imply state that the fixed-point kernel does not actually compute*. Balls remain honest 2D disks until `v2.7` introduces an orthogonal `Q16.16` 3×3 orientation matrix (`Gate V1`).
* **Auditable League Rule Separation (`BCA/WPA` vs. `APA`):** Externalizing tournament and amateur rulebooks into machine-readable `JSONL` manifests (`manifests/bca_apa_rules.jsonl`, `Gate A3`) makes subtle league distinctions—such as open-table breaks vs. take-what-you-make and 3-foul penalties vs. 1–2 point 9-Ball races—inspectable at runtime.
* **Pedagogical Progression Before Adversarial Chaos:** Grounding `GB Alan` first as a patient, lowercase-phonetic-locked instructor (`Gate A4`) who teaches genuine bank, stun, draw, and english geometry honors **Lawrence "New York Larry" Gendler's** BCA teaching legacy before introducing warped non-Euclidean tables and `0.5B` LLM sharking.

---

## 7. Conclusion

From `v2.5` to `v2.6`, `starlight-bank` evolved through empirical playtesting and falsification-driven iteration into a 14-gate verified billiards studio (`tests/test_starlight_bank.mjs`). Resolving Ball-in-Hand interaction deadlocks (`v2.5.1`), rejecting synthetic rolling illusions (`v2.5.2`), calibrating asymmetric corner-vs.-side pockets (`Gate A1`), adding `Q16.16` cue-tip spin and elevation physics (`Gate A2`), encoding BCA and APA rule manifests (`Gate A3`), and launching a 7-lesson Academy with `GB Alan` coaching (`Gate A4`) establish a rock-solid instructional baseline. In **`v2.7`**, upgrading the canvas to a classic regulation pool table with mother-of-pearl aiming diamonds, true `Q16.16` 3×3 sphere rotation (`Gate V1`), and CI-rendered `GB Alan` neural `.wav` encouragement (`Gate V4`) will complete the realistic Euclidean pool hall.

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
