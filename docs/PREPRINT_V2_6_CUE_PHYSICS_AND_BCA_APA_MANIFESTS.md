# Teaching the Felt Before Warping the Hall: Asymmetric Pocket Geometry, `Q16.16` 3D Cue-Tip Spin Physics, Machine-Readable BCA/APA `JSONL` Rule Manifests, and Friendly `GB Alan` Instruction (`v2.6` Redirection Preprint)

**Author:** Borealis Serenity Hedling (`Borealiscodes`)  
**Date:** December 26, 2026  
**Target Repository:** `Borealiscodes/starlight-bank` (`v2.6` Architectural Redirection)  
**Memorial Dedication:** In honor of Lawrence H. "New York Larry" Gendler (1927–2023), BCA-Certified Instructor & New England Pool & Billiards Hall of Fame Inductee  
**License:** CC-BY-4.0 (Preprint & Rule Manifests) / MIT (Source Code)  

---

## Abstract

Live playtesting of `starlight-bank` (`v2.5`) exposed four domain-authentic gaps between a symmetric 2D rigid-disk simulation and real pocket billiards: (1) uniform pocket capture radii make perpendicular side pockets artificially easier to sink than angled corner pockets; (2) pure 2D center-ball collisions omit cue-tip offset physics (`follow`, `draw`, `english`, `squirt`, `jump`, and `massé`); (3) casual 8-Ball and 9-Ball heuristics conflate distinct league rulebooks (**BCA** vs. **APA**); and (4) players benefit from interactive visual-and-spoken coaching before facing adversarial table warps. In this `v2.6` redirection preprint, we formalize **asymmetric corner-vs.-side pocket capture geometry** (`cornerPocketRadiusQ16 > sidePocketRadiusQ16` with approach-angle acceptance cones), specify a deterministic **`Q16.16` 3D spin and cue-elevation physics extension** (`core/spin_physics.js`), introduce **machine-readable `JSONL` rule manifests** (`manifests/bca_apa_rules.jsonl`) encoding official BCA and APA 8-Ball/9-Ball standards, and debut offline **`Piper en_GB-alan-medium` (`GB Alan`)** first as a patient, BCA-inspired billiards teacher (`audio/alan_coach.js`) before his eventual trash-talking turn in our warped-hall successor repository.

---

## 1. Real-Table Geometry Diagnosis (`v2.5` → `v2.6`)

In `starlight-bank` `v2.5`, all six pockets shared a single capture threshold (`pocketRadiusQ16 = toQ16(0.28)`). While satisfying our basic clearance invariant (`pocketRadiusQ16 > ballRadiusQ16 = 0.16`), uniform capture circles produced an inverted difficulty curve: shots rolling near the long cushions frequently dropped into the middle side pockets (`N`, `S`), whereas corner pockets (`NW`, `NE`, `SW`, `SE`) felt comparatively tight.

### 1.1 Why Corner Pockets Are More Forgiving on Real Tables
On standard regulation pool tables (such as Brunswick Gold Crown or Diamond tables), pocket playability is governed by **cushion miter angles** rather than equal circular cutouts:
* **45° Corner Pocket Jaws:** Corner pockets sit at the intersection of two orthogonal rails whose facings flare open at roughly `140°–142°`, creating a natural funnel (`4.5"–4.625"` mouth) that accepts balls arriving anywhere within a wide `90°` quadrant (`NW`, `NE`, `SW`, `SE`).
* **Perpendicular Side Pocket Throats:** Side pockets (`N`, `S`) cut straight into a flat rail (`5.0"–5.125"` mouth, `103°–105°` facing angle). Because the rail cushions sit parallel to the long axis, any ball arriving at a shallow grazing angle (`< 28°` relative to the rail) clips the near point and rattles out rather than dropping.

### 1.2 Asymmetric `Q16.16` Pocket Capture Model (`v2.6`)
To reproduce real-table pocket behavior without floating-point drift, `v2.6` splits pocket geometry into two explicit `Q16.16` constants and an integer dot-product throat gate:
1. **Corner Pockets (`NW`, `NE`, `SW`, `SE`):** `cornerPocketRadiusQ16 = toQ16(0.31)` (`1.94 × ballRadiusQ16`), accepting balls from any interior quadrant vector.
2. **Side Pockets (`N`, `S`):** `sidePocketRadiusQ16 = toQ16(0.23)` (`1.44 × ballRadiusQ16`), paired with an **entry-normal gate** requiring `|vy| * 2 >= |vx|` (approach angle `>= 26.5°` into the side throat) so shallow rail-skimming shots rattle off the side points realistically instead of snapping into the pocket.

### 1.3 Honoring the BCA Teaching Tradition
Dedicated to **Lawrence "New York Larry" Gendler**—who certified as a Billiard Congress of America (BCA) instructor to teach teenagers, retirees, and veterans the underlying geometry of the game—`starlight-bank` `v2.6` shifts its primary pedagogical focus from passive metric observation to **active shot literacy**: helping learners see and feel why cue-tip height, side spin, and tangent lines control where the cue ball goes after impact.

---

## 2. Deterministic `Q16.16` 3D Cue-Tip Spin & Elevation Physics (`core/spin_physics.js`)

In `v2.5`, every strike hit dead-center on the cue ball (`tipX = 0, tipY = 0, elevationDeg = 0°`), restricting the cue ball to pure sliding/rolling trajectories. To teach real billiards mechanics—**follow, stun, draw, running/reverse english, jump shots, and curved massé arcs**—`v2.6` extends the cue-ball state with three signed `Q16.16` angular velocity axes (`wxQ16`, `wyQ16`, `wzQ16`) and vertical elevation (`zQ16`, `vzQ16`).

### 2.1 Cue-Tip Strike Parameters (`tipX, tipY, elevationDeg`)
Before striking, the player adjusts two intuitive controls (via a visual cue-tip reticle or `I/J/K/L` keys):
* **Horizontal Offset `tipX ∈ [-0.65, +0.65]` (Side Spin / English):**
  * Negative `tipX` imparts **left english** (`wzQ16 < 0`); positive `tipX` imparts **right english** (`wzQ16 > 0`).
  * **Cue-Ball Deflection (Squirt):** Striking off-center pushes the cue ball slightly opposite the tip offset (`deflectionAngle ≈ -0.055 * tipX` radians) immediately off the tip—teaching players why side spin requires subtle aim compensation.
  * **Cushion Throw (Running vs. Check English):** When the cue ball strikes a rail, `wzQ16` adds a tangential velocity impulse along the cushion (`Δv_tangent = mulQ16(wzQ16, railGripQ16)`), widening the rebound angle (**running english**) or narrowing it (**check/reverse english**).
* **Vertical Offset `tipY ∈ [-0.65, +0.65]` (Follow, Stun & Draw):**
  * **Topspin (`tipY > 0` — Follow):** Imparts forward topspin (`wForward > 0`). After striking an object ball, cloth friction converts forward spin into forward acceleration along the post-impact tangent, driving the cue ball forward into the rack.
  * **Center-Low (`tipY ≈ -0.15` — Stun):** Cancels natural rolling friction at impact so the cue ball slides cleanly down the exact **90° tangent line**.
  * **Backspin (`tipY < -0.35` — Draw):** Imparts reverse spin (`wForward < 0`). Once the cue ball transfers its linear momentum into the object ball, reverse cloth torque pulls the cue ball backward toward the shooter.

### 2.2 Cue Elevation `θ ∈ [0°, 82°]` (Jump & Massé Mechanics)
Raising the butt of the cue (`θ` adjusted via `U/O` keys or HUD slider) unlocks vertical and curved trajectories:
1. **Jump Shots (`35° <= θ <= 65°` with downward center-ball strike):**
   * Driving the cue ball downward into the slate bed rebounds vertical velocity (`vzQ16 > 0`) against integer gravity (`gravityQ16 = toQ16(-0.0085)` per tick).
   * While `zQ16 > toQ16(0.18)` (clearing the `0.16` radius of an intervening blocking ball), pairwise collision checks between the airborne cue ball and grounded object balls are bypassed—allowing clean legal obstacle jumps.
2. **Curved Massé Shots (`θ > 65°` with off-center `tipX`):**
   * Steep cue elevation converts vertical tip offset into lateral horizontal spin (`wxQ16, wyQ16` perpendicular to velocity).
   * At each tick, sliding cloth friction applies a lateral Magnus-like curve acceleration (`ax += mulQ16(wyQ16, masseGripQ16)`) that bends the cue ball around an obstructing ball in a smooth `Q16.16` parabolic arc before friction decays the spin into normal roll.

---

## 3. Interactive BCA Academy Mode & Teaching Overlays (`modes/academy_drills.js`)

Beginners rarely think in angular velocity tensors—they learn at the table through tactile rules of thumb (*"hit it one tip below center,"* *"pocket speed,"* *"follow the 90-degree tangent line"*). To honor Lawrence "New York Larry" Gendler's practical BCA teaching style while preserving full mathematical transparency, `v2.6` pairs **plain pool-hall tip analogies** directly with **exact `Q16.16` geometric vector overlays**.

### 3.1 Bridging Pool-Hall Feel & Exact Geometry
Every cue-tip setting displays both its intuitive pool-room cueing label and its deterministic fixed-point value:
* **Dead Center (`tipX = 0, tipY = 0`):** *"Natural Roll"* — Over medium distance, cloth friction turns a center hit into pure forward roll, curving the cue ball slightly forward past the tangent line (`≈ 30°` natural roll angle).
* **Half-Tip Below Center (`tipY = -0.18`):** *"The Stun / Stop Shot"* — Cancels forward roll right at object-ball contact so the cue ball either freezes dead on a straight-in hit or slides cleanly along the exact **90° tangent line** (`dot(v_object, v_tangent) === 0`).
* **One Full Tip Above (`tipY = +0.45`):** *"Follow"* — Like rolling a bowling ball with extra overspin; the cue ball chases forward through the ghost-ball spot after impact.
* **One Full Tip Below (`tipY = -0.45`):** *"Draw"* — Like throwing a yo-yo with sharp backspin; once the cue ball hands off its forward speed to the object ball, reverse cloth grip pulls it straight back toward your cue tip.
* **Half-Tip Left / Right (`tipX = ±0.35`):** *"Running vs. Check English"* — Like putting side-spin on a basketball off the backboard; **running english** spins *with* the rail to widen the rebound angle, while **check (reverse) english** bites into the rubber cushion to shorten and slow the bounce.

### 3.2 Real-Time Geometric Teaching Overlays
When Academy Mode is active, the canvas renders four color-coded, zero-strobe vector guides before you strike:
1. **Ghost-Ball & Object-Ball Cut Line (Cyan):** Draws the ghost-ball contact circle (`2 * ballRadiusQ16` behind the target ball) and the exact object-ball path toward the pocket.
2. **The 90° Stun Tangent Line (Amber Dashed):** Displays the perpendicular tangent line along which a zero-spin sliding cue ball travels.
3. **Follow / Draw Curve & Speed Landing Ring (Emerald):** Projects the post-impact cue-ball curve from `tipY` and draws a **landing halo** showing where the cue ball will stop at your chosen stroke power (`powerPct`).
4. **English Rail-Throw & Squirt Cone (Violet):** Compares the zero-spin mirror-unfold line against the spin-altered cushion rebound ray.

### 3.3 Seven-Lesson Progressive BCA Drill Curriculum
Each drill sets up a deterministic `Q16.16` table layout with a target pocket or object ball and a highlighted **position zone** (`shapeZone`):

| Drill # | Lesson Focus | Plain Analogy & Exact `Q16.16` Objective |
| :--- | :--- | :--- |
| **Lesson 1** | **Mirror-Unfold 1-Rail Banks** | *"Aim at the pocket's twin through the looking glass."* Toggle `Mirror Unfold (M)` to align a straight-line bank into a forgiving corner pocket (`cornerPocketRadiusQ16 = 0.31`). |
| **Lesson 2** | **Speed Control & Pocket Pace** | *"Let the ball die into the heart of the pocket."* Sink the 1-ball using gentle pace (`35%–45%` power) so the cue ball barely drifts (`< 0.6` units) into a tight shape zone instead of bouncing out off the back rail. |
| **Lesson 3** | **The 90° Tangent Line & Stun** | *"Half a tip low to freeze or slide sideways."* Cut the 2-ball into the corner pocket with stun (`tipY = -0.18`) so the cue ball slides cleanly down the 90° tangent line without scratching in the side pocket. |
| **Lesson 4** | **Follow & Draw Position Play** | *"One tip high to chase; one tip low to pull back."* Pocket the 3-ball and use follow (`tipY = +0.45`) or draw (`tipY = -0.45`) to travel up or down the table for an easy shot on the 4-ball. |
| **Lesson 5** | **Running vs. Check English** | *"Spin with the rail to stretch; spin against the rail to brake."* Bank off the long cushion with half-tip english (`tipX = ±0.35`) to bend around a blocker and hit a corner pocket unreachable with center ball. |
| **Lesson 6** | **Caroms & Billiard Kisses** | *"Use the first ball as a stepping stone into the second."* Strike the 1-ball along a calculated tangent angle (`dot` impulse transfer) so the cue ball deflects off the 1-ball directly into the 9-ball to pocket it. |
| **Lesson 7** | **Jump & Massé Obstacle Escapes** | *"Elevate the butt to hop over or swerve around trouble."* Hooked behind the 8-ball, raise cue elevation (`θ = 52°` jump or `θ = 74°` massé) to clear or curve around the blocker for a legal hit. |

---

## 4. Machine-Readable `JSONL` Rule Manifests (`manifests/bca_apa_rules.jsonl`)

In casual billiards software, "8-Ball" and "9-Ball" are usually hardcoded as vague approximations that blur major league distinctions. Real pool players—especially instructors and league competitors—care deeply about the difference between **Billiard Congress of America (BCA / World Pool-Billiard Association)** tournament standards and **American Poolplayers Association (APA)** league rules.

Rather than burying league variations inside imperative `if/else` spaghetti, `v2.6` externalizes all four rulebooks into a single, human-and-machine-auditable `JSONL` manifest (`manifests/bca_apa_rules.jsonl`), where each line is a self-describing rule specification ingested by `rules/pool_modes.js`:

### 4.1 Comparative Matrix of the Four `JSONL` Rule Specifications

| Manifest ID | League & Game | Break & Group Assignment | Shot Calling & Pocket Rules | Foul & Scratch Penalties |
| :--- | :--- | :--- | :--- | :--- |
| **`bca_8ball_v1`** | **BCA / WPA 8-Ball** | Table is **always open** after the break (even if solids/stripes drop); player must legally call and make a post-break shot to claim a group. `8`-on-break is re-spotted or re-racked (never an automatic win). | **Call-Pocket:** Player must designate target ball and pocket (`calledBallId`, `calledPocketId`). Uncalled/sloppy pots do not count and pass the turn. | **Ball-in-Hand Anywhere** on the entire table after any foul or scratch (except break scratch, which goes behind the head string). |
| **`apa_8ball_v1`** | **APA 8-Ball** | **Take-What-You-Make** on the break (if only solids or only stripes drop, that group is assigned; if both drop, shooter chooses). **`8`-on-the-break wins immediately** unless the cue ball scratches. | **Sloppy / Uncalled Pockets Allowed** for solids and stripes (any legal hit that pockets one of your own balls keeps your turn). **Only the `8`-ball must be called** (marked with a pocket marker). | **Ball-in-Hand Anywhere** after a foul on object balls; **behind the head string (kitchen)** on a break scratch. Scratching while shooting at the `8`-ball loses only if the `8` also drops. |
| **`bca_9ball_v1`** | **BCA / WPA 9-Ball** | Standard Texas Express rotation: lowest-numbered ball must be struck first. Includes **Push-Out option** on the shot immediately following a legal break. | **No Call-Pocket:** Any ball pocketed on a legal hit counts; legally pocketing the `9` (including via combination or carom) wins the rack. | **Ball-in-Hand Anywhere** after any foul. **Three-Foul Rule Active:** Three consecutive fouls by the same player loses the rack. |
| **`apa_9ball_v1`** | **APA 9-Ball** | Lowest-numbered ball must be struck first. **No Push-Out** rule after the break. | **Point-Based Scoring:** Balls `1–8` award **1 point** each; the `9`-ball awards **2 points** (`10` total points per rack). Match is played to a target point race rather than rack count. | **Ball-in-Hand Anywhere** after any foul. **No Three-Foul Rule**; dead/illegally pocketed balls (`1–8`) stay down without awarding points, while an illegally pocketed `9` is re-spotted. |

### 4.2 Canonical `JSONL` Record Schema (`manifests/bca_apa_rules.jsonl`)
Each line in `manifests/bca_apa_rules.jsonl` follows a strict schema validated by `tests/test_starlight_bank.mjs`:

```json
{"rule_id":"bca_8ball_v1","org":"BCA/WPA","game":"8ball","call_pocket_object_balls":true,"call_pocket_eight":true,"open_table_after_break":true,"eight_on_break_wins":false,"foul_placement":"anywhere","break_scratch_placement":"kitchen","scoring_mode":"rack_win","three_foul_loss":false}
{"rule_id":"apa_8ball_v1","org":"APA","game":"8ball","call_pocket_object_balls":false,"call_pocket_eight":true,"open_table_after_break":false,"eight_on_break_wins":true,"foul_placement":"anywhere","break_scratch_placement":"kitchen","scoring_mode":"rack_win","three_foul_loss":false}
{"rule_id":"bca_9ball_v1","org":"BCA/WPA","game":"9ball","call_pocket_object_balls":false,"push_out_after_break":true,"foul_placement":"anywhere","scoring_mode":"rack_win","three_foul_loss":true}
{"rule_id":"apa_9ball_v1","org":"APA","game":"9ball","call_pocket_object_balls":false,"push_out_after_break":false,"foul_placement":"anywhere","scoring_mode":"point_race_1_2","three_foul_loss":false}
```

When a foul, group claim, or point score occurs during play, `rules/pool_modes.js` cites the active `rule_id` directly in the `aria-live="polite"` status bar (e.g., *"[APA 9-Ball] Legal combination on the 9-ball (+2 pts). You lead 7–3."*), turning every match into an interactive rulebook tutorial.

---

## 5. `GB Alan` as a Friendly BCA-Style Teacher (`audio/alan_coach.js`)

Before `Piper en_GB-alan-medium` (`GB Alan`) ever puts on a pool-hall shark hat to chide players in our warped non-Euclidean successor repository, `starlight-bank` `v2.6` introduces him in the spirit of **Lawrence "New York Larry" Gendler**: a patient, plain-spoken, encouraging instructor who celebrates clean mechanics and gently explains missed geometry without condescension.

### 5.1 Dual-Channel Delivery & Lowercase Phonetic Locks
To ensure the coaching layer remains accessible to blind, low-vision, and neurodivergent players without requiring cloud APIs:
* **Polite `aria-live="polite"` Text Parity:** Every spoken coaching line renders simultaneously in the `#status-line` region so screen readers and deaf/hard-of-hearing players receive identical real-time feedback.
* **Offline `Piper en_GB-alan-medium` + WebSpeech Fallback:** Pre-rendered static `.wav` cues (built via GitHub Actions CI, mirroring `last-answer-nondual-edition`) cover core drill prompts and common shot diagnostics, while browser `speechSynthesis` provides zero-latency fallback for dynamic coordinate callouts.
* **Lowercase Phonetic Normalization (`unicode_phonetic_lock.py`):** Applying the *"F-I-G-E Pudding" Paradox* lesson from `figgy-pudding-rhyme-pillory`, all French and geometric terms passed to Piper TTS use **strictly lowercase phonetic respellings** (`massé` $\to$ `"mah-say"`, `carom` $\to$ `"kah-rum"`, `euclidean` $\to$ `"yoo-klid-ee-an"`) so `GB Alan` never spells out acronyms mid-sentence.

### 5.2 Diagnostic Coaching Triggers (`audio/alan_coach.js`)
Rather than chattering on every tick, `alan_coach.js` inspects the completed shot's `Q16.16` telemetry (`tipX`, `tipY`, `elevationDeg`, `firstHitId`, `bounces`, `pocketedIds`) and speaks concise, actionable feedback:
* **Clean Stun / Tangent-Line Stop:** *"Lovely stroke—that half-tip below center killed the forward roll right on contact, leaving the cue ball on the ninety-degree tangent line."*
* **Over-Hit Pocket Speed:** *"Right on line, just a touch too much pace—try forty percent power so the ball drops softly into the heart of the corner pocket."*
* **Shallow Side-Pocket Rattle:** *"That skimmed the side pocket at too shallow an angle; next time, play the bank across to the wider corner pocket instead."*
* **Successful Jump or Massé Escape:** *"Well elevated—clearing that blocker cleanly takes a steady bridge and a smooth follow-through."*

### 5.3 Pre-Registered Falsification Protocol (`Gates A1–A4`)
Every `v2.6` physics, manifest, and coaching addition is governed by four deterministic CI gates in `tests/test_starlight_bank.mjs`:

| Gate ID | Invariant Tested | Failure Condition (`ERR_*`) | What It Falsifies |
| :--- | :--- | :--- | :--- |
| **A1** | **Asymmetric Pocket Clearance** | `cornerPocketRadiusQ16 <= sidePocketRadiusQ16` or side pocket accepts shallow grazing trajectories (`|vy| * 2 < |vx|`). | Prevents unrealistic side-pocket suction while guaranteeing corner pockets remain wider (`0.31 > 0.23 > 0.16`). |
| **A2** | **Spin & Elevation Energy Bounds** | `tipY` follow/draw reverses velocity without object-ball impact, or elevated jump height `zQ16` fails to return to `0` under integer gravity. | Ensures `Q16.16` spin, squirt, jump, and massé approximations stay physically bounded and never inject perpetual energy. |
| **A3** | **`JSONL` Rule Manifest Parity** | Any line in `manifests/bca_apa_rules.jsonl` fails JSON parsing, omits required keys, or conflates BCA call-pocket / 3-foul rules with APA sloppy / point-race rules. | Guarantees auditable separation between BCA/WPA and APA 8-Ball/9-Ball rulebooks. |
| **A4** | **Phonetic-Lock & `<= 850 Hz` Hygiene** | Any TTS coaching string contains uppercase initialisms (`[A-Z]{2,}`) or audio synthesis exceeds `MAX_FREQ_HZ = 850`. | Prevents TTS acronym expansion bugs and preserves the calm sensory ceiling. |

---

## 6. Epistemic Calibration: Simplified Fixed-Point Heuristics vs. Rigid-Body Dynamics

To keep `starlight-bank` honest about what a zero-dependency browser engine actually computes, we explicitly separate standard engineering baselines from genuine pedagogical and architectural contributions:

### 6.1 What Is Completely Unremarkable
* **Reduced-Order Spin & Friction Models:** Approximating 3D rigid-body rolling friction, cue-tip squirt, and massé curvature via coupled `Q16.16` angular-velocity decay terms (`core/spin_physics.js`) is a standard game-physics abstraction, not a full Euler/Navier–Stokes cloth-and-ivory finite-element solver.
* **Static `JSONL` Rule Flags:** Encoding league differences (`call_pocket_object_balls`, `three_foul_loss`, `point_race_1_2`) in newline-delimited JSON is basic data-driven software engineering.
* **Pre-Rendered TTS & WebSpeech Fallbacks:** Pairing offline neural voice prompts with browser `speechSynthesis` and `aria-live` status regions follows established web accessibility patterns.

### 6.2 What Is Genuinely Distinctive
* **Bridging Tactile Pool-Hall Intuition with Fixed-Point Geometry:** Mapping everyday cue-room instructions (*"one tip below center,"* *"pocket pace,"* *"running vs. check english"*) onto bit-exact `Q16.16` vector overlays (`90°` tangent lines, speed landing halos, and rail-throw cones) lets learners build real physical intuition without floating-point drift or proprietary engines.
* **Auditable Separation of League Rulebooks (`BCA/WPA` vs. `APA`):** Rather than silently blending tournament and amateur league rules, `manifests/bca_apa_rules.jsonl` makes every statutory distinction inspectable at runtime and verifiable in CI (`Gate A3`).
* **Pedagogical Continuity Across Repositories:** Introducing `GB Alan` first as a patient, lowercase-phonetic-locked instructor in `starlight-bank` `v2.6` establishes a shared acoustic and moral baseline before inverting the persona into a trash-talking warped-hall shark in our successor repository.

---

## 7. Conclusion

Redirecting `starlight-bank` toward `v2.6` transforms a calm `Q16.16` Euclidean billiards table into an interactive, accessible coaching studio worthy of **Lawrence "New York Larry" Gendler's** BCA teaching legacy. By calibrating asymmetric corner-vs.-side pocket capture geometry (`Gate A1`), modeling cue-tip spin, elevation, jump, and massé physics (`Gate A2`), encoding official BCA and APA 8-Ball/9-Ball rulebooks into auditable `JSONL` manifests (`Gate A3`), and pairing real-time vector guides with `GB Alan's` encouraging spoken feedback (`Gate A4`), `v2.6` gives players genuine command of the felt before they ever step into a warped non-Euclidean pool hall.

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
