# From Euclidean Felt to Warped Sharking: Fixed-Point Billiards, Sensory-Regulated WebAudio Evolution, and Bounded 0.5B LLM Interference (`v1.0` → `v2.5` Sprint Preprint)

**Author:** Borealis Serenity Hedling (`Borealiscodes`)  
**Date:** December 26, 2026  
**Target Repository:** `Borealiscodes/starlight-bank` (Live `v2.5` Baseline)  
**Companion Lineage:** `admissible-billiards` · `Moulin-Rouge-8Bit-Pinball` · `non-dual-holonomy-psp` · `figgy-pudding-rhyme-pillory` · `last-answer-nondual-edition`  
**License:** CC-BY-4.0 (Preprint & Telemetry) / MIT (Source Code)  

---

## Abstract

We document the rapid, iterative evolution of `starlight-bank` from a single-ball `Q16.16` fixed-point reflection table (`v1.0.0`) into a multi-ball, six-pocket 8-Ball and 9-Ball billiards sandbox (`v2.5`) featuring a deterministic House AI opponent, toggleable 3×3 mirror-room unfolding, and a sensory-regulated WebAudio engine strictly bounded below `850 Hz`. Treating human-AI pair programming under mobile ARM64 edge constraints (`Termux`) as an empirical design laboratory, we trace five concrete audio-synthesis iterations—from harsh `5 kHz` chiptune square-wave trauma (`Moulin-Rouge-8Bit-Pinball`) through discordant long-decay temple bells (`v2.0`–`v2.1`) and off-key leitmotifs (`v2.4`), arriving at a consonant D-minor/F-major felt-piano loop paired with momentum-coupled phenolic sphere impacts (`v2.5`). Finally, we specify the falsification protocol and architecture for a successor repository—a **Warped Non-Euclidean Pool Hall** where an optional local `Qwen2.5-0.5B-Instruct` model (`127.0.0.1:8080`) injects janky metric warps and original pool-hall sharking via `aria-live="polite"` alongside offline `en_GB-alan-medium` (`GB Alan`) Piper TTS, governed by deterministic fallback gates (`Gates W1–W5`).

---

## 1. Architectural Lineage & Sprint Trajectory (`v1.0` → `v2.5`)

`starlight-bank` synthesizes three distinct strands across our open-source edge-computing archive:

1. **Bit-Exact `Q16.16` Determinism (`1.0 === 65,536`):** Inherited from `admissible-billiards` and `non-dual-holonomy-psp`, all ball positions, velocities, cushion reflections, and elastic `BigInt` collisions execute without floating-point drift across desktop and ARM64 mobile browsers.
2. **Explicit Geometric Clearance Invariants:** Extracted directly from the *"Immortal Flipper" Paradox* in `Moulin-Rouge-8Bit-Pinball` (`8 px` flipper gap vs. `20 px` ball diameter), `starlight-bank` enforces `pocketRadiusQ16 (0.28) > ballRadiusQ16 (0.16)` as a CI-verified invariant (`tests/test_starlight_bank.mjs`, 10/10 passing) so corner and side pockets capture balls reliably.
3. **Trauma-Informed Sensory Envelopes (`<= 850 Hz`):** Rejecting piercing `2–5 kHz` odd-harmonic square waves and high-frequency screeches, every oscillator and noise transient is routed through a master low-pass ceiling (`MAX_FREQ_HZ = 850`) with zero strobe and zero camera shake.

### Iterative Build Log (`v1.0.0` to `v2.5`)
* **`v1.0.0` (Root GitHub Pages Baseline):** Migrated `web/index.html` to repository root, repaired truncated ES module syntax, and established a 7/7 `node --test` CI gate verifying Euclidean (`d_E`), cosine (`S_C`), Jaccard (`d_J`), and Lorentz (`Q_M`) shot metrics.
* **`v2.0.0` (Multi-Ball Physics, Six Pockets & House AI):** Added `stepMultiBallQ16` (`BigInt` pairwise elastic impulses), `createPoolRackQ16` (8-Ball triangle & 9-Ball diamond), `rules/pool_modes.js` (rotation and solids/stripes referee + 1-rail bank-capable House AI), and a 3×3 multi-room mirror lattice.
* **`v2.0.1` (Viewport Scale Calibration):** Defaulted `Mirror Unfold` to `OFF` (`M` key toggle) after live tablet playtesting showed the zoomed-out 3×3 lattice shrank foreground balls too small for comfortable touch aiming.
* **`v2.1` → `v2.5` (Five-Pass Acoustic Calibration & Ball-in-Hand):** Iteratively refined `access/temple_techno_audio.js` through user ear-testing while adding click-to-place cue ball recovery on scratches (`match.ballInHand`) and a live DOM `Clack: ON/OFF (C)` toggle.

---

## 2. Empirical Acoustic Calibration: Five Passes Under `850 Hz`

Designing procedural WebAudio without external `.wav` samples requires reconciling physical realism with neurodivergent sensory safety. Rather than treating audio as a one-shot prompt, `access/temple_techno_audio.js` underwent five empirical ear-testing iterations against real play:

| Version | Synthesizer Architecture | Empirical Failure Mode Observed | Engineering Fix Applied |
| :--- | :--- | :--- | :--- |
| **`v2.0`** | Triangle oscillators (`8 ms` attack, `450 ms` decay) mapped to 16 ball frequencies. | Multi-ball break collisions triggered simultaneous odd-harmonic bursts sounding like a **"smashed marimba" with slapback reverb**. | Added per-ball collision cooldowns (`35–160 ms`) and replaced triangle transients with dual sine modes. |
| **`v2.1`** | 64 BPM dub-techno sub-bass + `2.5s` singing-bowl sine bells across `BALL_CHIME_HZ`. | Long `2.5s` decays across 16 closely spaced pitches (`Eb4`, `E4`, `F4`, `F#4`) overlapped during break shots into a **discordant harmonic cluster**. | Eliminated long melodic decays on ball impacts; shifted ball collisions to dry `< 35 ms` damped transients. |
| **`v2.2`** | 114 BPM dub-techno loop + `36 ms` damped sine clacks (`1 : 1.42` ratio). | Fast `114 BPM` tempo undermined calm focus, and fixed-gain clacks lacked dynamic weight on power strokes. | Lowered tempo to `68–72 BPM` and introduced a toggleable clack (`C` key) vs. soft felt tap. |
| **`v2.3`–`v2.4`** | 64-step *Undertale*-inspired leitmotif + `6 ms` impulse bandpass modes (`1 : 1.48`). | Mixing `Bb2` (`116.54 Hz`) against `E4` (`329.63 Hz`) introduced an **off-key tritone**, background music overpowered SFX (`gain = 0.25`), and regex HTML patching failed to mount the DOM `btnClack` toggle. | Restricted harmony strictly to **D natural minor / F major (`D, E, F, G, A, C`)**, split separate `musicGain` (`0.11`) and `sfxGain` (`0.34`) buses, and mounted `btnClack` via direct DOM insertion. |
| **`v2.5` (Current)** | Consonant felt-piano arpeggio (`Dm9 -> Fmaj7 -> Am7 -> C6`) + non-linear momentum crack (`speed^1.35`). | **Resolved:** Background warmth stays unobtrusive, pocket drops sound a clear `D4 -> A3` fifth over a `95 -> 44 Hz` leather-cup thud, and hard break shots crack crisply while soft touches stay quiet. | Locked into `v2.5` baseline with `MAX_FREQ_HZ = 850` enforced in CI. |

### 2.1 Physics of the Phenolic Sphere Crack (`1 : 1.48` Inharmonic Ratio)
Unlike musical strings or bells whose overtones follow integer multiples (`f, 2f, 3f`), solid phenolic-resin billiard balls vibrate with spheroidal acoustic modes whose primary frequencies sit near a **`1 : 1.48` inharmonic ratio** (`f1 ≈ 500–560 Hz`, `f2 ≈ 740–836 Hz`—both safely below the `850 Hz` low-pass ceiling). Exciting two high-`Q` (`Q = 18`) bandpass filters with an ultra-short `4 ms` impulse spike and scaling amplitude via a non-linear momentum curve (`momentum = speedNorm^1.35`) reproduces the tactile snap of energy transfer without piercing `> 2 kHz` ear fatigue.

---

## 3. Mobile ARM64 Edge Engineering & Deterministic Patching Hygiene

Developing and auditing software on a constrained ARM64 Android tablet (`Termux`, `Node.js v24`, `Python 3.13`, `Git` over `Ed25519` SSH) exposes operational failure modes rarely encountered on high-memory desktop workstations:

### 3.1 Bounded Storage SOP (`Clone -> Verify -> Push -> Purge`)
As documented in our *Edge Storage Exhaustion & Binary Bloat Audit*, unguarded full-history clones risk exhausting Android's `/data/data` sandbox. Throughout the `starlight-bank` sprint, every local iteration enforced:
1. **Shallow, Blob-Filtered Clones:** `git clone --depth 1 --filter=blob:limit=1m` keeps repository footprints under a few hundred kilobytes.
2. **SSH Agent Key Caching:** Running `eval "$(ssh-agent -s)" && ssh-add ~/.ssh/id_ed25519_sovereignty` prevents repeated passphrase timeouts across rapid commit-push cycles.
3. **Zero-Build Static Root Deployment:** Placing `index.html` directly at the repository root eliminates bundler caches (`node_modules/`, `dist/`) so GitHub Pages serves the exact auditable ES module tree verified locally.

### 3.2 Regex Patching Fragility vs. Runtime DOM Mounting
A recurring friction point during iterative LLM-assisted patching was **text-level regex brittleness** across HTML and Markdown boundaries:
* **Unquoted Template Literals & Truncated Tails:** Multi-hundred-line file generations frequently drop closing `</script>` tags or strip backticks around `${...}` expressions. Adding an automated ES module syntax gate (`execFileSync(process.execPath, ["--input-type=module", "--check"], { input: match[1] })`) inside `tests/test_starlight_bank.mjs` caught every parse regression in `` to silently no-op, switching to imperative DOM insertion (`btnAudio.insertAdjacentElement("afterend", btnClack)`) inside `<script type="module">` guaranteed deterministic control mounting regardless of static markup formatting.

### 3.3 The 10-Invariant CI Gate (`tests/test_starlight_bank.mjs`)
Every commit on `main` runs through `.github/workflows/ci.yml` (`node --test tests/*.mjs`), verifying:
* Bit-exact `Q16.16` trajectory reproducibility across cushion rebounds.
* Scale invariance of cosine similarity (`S_C = 1.0`) vs. Euclidean separation (`d_E = 4.0`).
* Exact rational four-set Jaccard non-embeddability (`7/36` vs. `4/36`) and Sørensen–Dice triangle inequality violations.
* Hyperbolic identity preservation (`cosh² η − sinh² η = 1`) and Lorentz boost invariance.
* Hard `<= 850 Hz` frequency ceilings across all scales and 16 object-ball resonance modes.
* Geometric pocket clearance (`pocketRadiusQ16 > ballRadiusQ16`), multi-ball momentum transfer, 9-Ball rotation targeting, and root `index.html` ES module syntax.

---

## 4. Successor Architecture: The Warped Pool Hall & `GB Alan` Sharking Engine

While `starlight-bank` (`v2.5`) locks down a calm, Euclidean-slate baseline, its metric lenses (`lenses/shot_meters.js` and `hyperbolic/lorentz_rails.js`) point toward an intentionally chaotic successor repository: **a warped, non-Euclidean pool hall where the table geometry, physics friction, and acoustic tempo distort in real time while a dignified British voice (`Piper en_GB-alan-medium` / `GB Alan`) dryly chides your terrible bank shots.**

### 4.1 Four Core Subsystems of the Successor Prototype
1. **`WASD` Spatial Walk-Around & Cue-Stance Kernel (`core/wasd_walker.js`):**
   * Rather than aiming purely from a static top-down camera, the player moves a physical cue-stance avatar around the perimeter of the warped table using **`WASD` keys** (with `Q/E` micro-angle trim and `Space` stroke execution) in signed `Q16.16` integer coordinates.
   * Walking into hyperbolic or Lorentz-sheared table zones dynamically shifts the local metric tensor (`ds² = dx² + κ(x, y) dy²`), bending shot previews and cushion rebound angles in real time.
2. **Dual-Mode Pool-Hall Sharking (`Prescripted` vs. Live `Qwen2.5-0.5B-Instruct`):**
   * **Deterministic Prescripted Mode (Offline Default):** Curated, dryly sarcastic British pool-hall commentary lines (*"A bold choice, sir—aiming for the side pocket by way of the ceiling"*), paired with offline pre-synthesized `GB Alan` WAV cues or WebSpeech fallback.
   * **Live Local `Qwen2.5-0.5B-Instruct` Mode (`127.0.0.1:8080`, Opt-In):** Inspired by `Sun-Abacus-Sea` and `figgy-pudding-rhyme-pillory`, a quantized `0.5B` checkpoint receives structured shot telemetry (cut angle, scratch count, metric warp factor) and generates both **original pool-hall sharking** (announced politely via `aria-live="polite"` and narrated by `GB Alan`) and **bounded "janky physics" warp parameters** (e.g., temporary low-gravity felt, rubberized hyper-restitution rails, or skewed metric drift).
3. **Dubstep-Warped *Undertale* Leitmotif (`audio/dubstep_undertale_synth.js`, Capped `<= 850 Hz`):**
   * Takes the lyrical D-minor *Undertale*-inspired leitmotif developed during `starlight-bank` `v2.4` and introduces **metric-coupled half-time dubstep wobble modulation**: when table curvature (`|κ|`) spikes or the `0.5B` model injects a physics warp, the counterpoint bassline drops into a half-time `70 BPM` sub-wobble (`LFO` sweeping a `110–420 Hz` resonant low-pass filter, strictly `<= 850 Hz` so it never triggers high-frequency sensory overload).
4. **Unicode Phonetic Lock (`unicode_phonetic_lock.py`):**
   * Applying the *"F-I-G-E Pudding" Paradox* lesson from `figgy-pudding-rhyme-pillory`, all jargon passed to `GB Alan` (`Syādvāda`, `Lorentz`, `Q16.16`, `Euclidean`) uses **strictly lowercase phonetic respellings** (`"lor-ents"`, `"yoo-klid-ee-an"`) to prevent grapheme-to-phoneme acronym expansion.

---

## 5. Pre-Registered Falsification Protocol (`Gates W1–W5`)

Drawing directly on the falsification harnesses of `figgy-pudding-rhyme-pillory` (`Gates F1–F4`) and `Sun-Abacus-Sea` (`Audit Stamps G1–G5`), a quantized `0.5B` language model cannot be trusted to invent raw physics equations or unfiltered speech directly. Instead, the successor repository enforces five deterministic CPU verification gates (`tests/test_warped_shark.mjs`) before any model output reaches the canvas, screen reader, or WebAudio bus:

| Gate ID | Invariant Tested | Failure Condition (`ERR_*`) | Deterministic Fallback / Enforcement |
| :--- | :--- | :--- | :--- |
| **W1** | **Bounded Physics Warp Clamping** | `Qwen2.5-0.5B` emits `NaN`, out-of-range restitution (`> 1.15`), zero/negative damping, or metric curvature `|κ| > 0.65`. | Clamps all LLM-proposed warp coefficients into safe `Q16.16` intervals (`[0.82, 1.12]`) so balls never tunnel through cushions or freeze permanently. |
| **W2** | **`WASD` Avatar & Pocket Clearance** | `WASD` walker steps outside table perimeter bounds or `pocketRadiusQ16 <= ballRadiusQ16`. | Enforces hard `Q16.16` bounding boxes on avatar movement and preserves the *Moulin-Rouge* clearance invariant across warped coordinates. |
| **W3** | **Sharking Sanitization & `aria-live` Budget** | `0.5B` sharking output exceeds `140` characters, emits prompt-bleed/JSON syntax, or violates content guardrails. | Rejects malformed or abusive generations and promotes a verified prescripted `GB Alan` quip into the polite `role="status"` region. |
| **W4** | **Lowercase Phonetic-Lock TTS Hygiene** | Uppercase stress prefixes (`[A-Z]{2,}`) leak into Piper `en_GB-alan-medium` input text. | Normalizes technical terms via lowercase phonetic rules (`"lor-ents"`, `"yoo-klid-ee-an"`) to prevent *"F-I-G-E Pudding"* acronym spelling bugs. |
| **W5** | **Dubstep LFO Ceiling & `0 B` Egress** | Dubstep wobble filter sweep exceeds `850 Hz` (`MAX_FREQ_HZ`), LFO rate enters photosensitive/flutter bands (`> 6 Hz`), or any non-`127.0.0.1` socket call occurs. | Hard-clamps master low-pass and LFO sweep ceilings `<= 850 Hz` and verifies zero external network egress in offline CI. |

### 5.1 Dual-Arm CI Experimental Design (`Arm A` vs. `Arm B`)
To maintain radical epistemic candor, the repository's GitHub Actions workflow (`warped_ci.yml`) runs a head-to-head comparison logged under a single `SHA-256` receipt:
* **Arm A (Prescripted Deterministic Shark):** Executes a seeded 10-shot warped-table match using deterministic metric curves and curated `GB Alan` commentary (`100%` structural pass baseline).
* **Arm B (Live `127.0.0.1:8080` `Qwen2.5-0.5B-Instruct` Interference):** Feeds live shot outcomes into the local `0.5B` checkpoint (`6,000 ms` timeout budget), recording exact rejection rates across `Gates W1–W5`—preserving raw `0.5B` physics hallucinations and nonsensical trash-talk intact as inspectable artifacts rather than hiding them behind silent edits.

---

## 6. Epistemic Calibration: Ordinary Baselines vs. Genuine Contributions

To prevent any form of metaphysical overdraft or inflated claims about small local language models, we explicitly separate standard software engineering from what makes this trajectory distinctive:

### 6.1 What Is Completely Unremarkable
* **Fixed-Point Physics & WebAudio Filtering:** Using integer arithmetic (`Q16.16`) for deterministic collision math and routing oscillators through low-pass filters (`<= 850 Hz`) are well-established techniques in retro game development and DSP.
* **Small-Model Hallucination Under Constraint:** Expecting a quantized `0.5B` language model (`Qwen2.5-0.5B-Instruct`) to invent unstable physics constants or off-topic dialogue without clamping is a routine engineering baseline, not a novel discovery.
* **Template Fallbacks on Failure:** Reverting to prescripted dialogue and clamped physics bounds when an LLM fails validation (`Gates W1–W5`) is standard defensive programming.

### 6.2 What Is Genuinely Distinctive
* **Sensory-Regulated Play as a Formal Invariant:** Treating low-pass frequency ceilings (`<= 850 Hz`), zero strobe, zero camera shake, polite `aria-live` announcements, and 5-cell Braille bars as **CI-enforced unit tests** elevates accessibility from optional UI polish to a mathematical invariant.
* **Multi-Modal Falsification Under Edge Sovereignty:** Running a deterministic physics kernel, a local `0.5B` model, offline neural speech synthesis (`GB Alan`), and a dubstep-modulated leitmotif inside a zero-dependency, `0 B` external-egress pipeline on constrained ARM64 hardware proves that playful satire can double as a rigorous sandbox for bounding untrusted AI components.
* **Empirical Candor Across Iterative Failures:** Preserving intermediate missteps—from marimba-like triangle transients and tritone leitmotif clashes to regex patching failures—creates a transparent record of human-AI co-design rather than a cherry-picked demo.

---

## 7. Conclusion

Across five rapid iterations (`v1.0.0` → `v2.5`), `starlight-bank` evolved from a single-ball fixed-point reflection prototype into a playable, sensory-calm 8-Ball and 9-Ball billiards sandbox governed by 10 deterministic CI invariants. By pairing consonant D-minor/F-major felt harmonies and momentum-coupled phenolic sphere impacts (`<= 850 Hz`) with strict geometric clearance rules (`pocketRadiusQ16 > ballRadiusQ16`), the baseline establishes a stable foundation for its successor: a warped non-Euclidean pool hall where `WASD` spatial navigation, a dubstep-modulated leitmotif, and a local `0.5B` `GB Alan` sharking engine test how far probabilistic chaos can bend reality before deterministic guardrails (`Gates W1–W5`) snap it back into place.

---

## References

* Belnap, N. D. (1977). A useful four-valued logic. In J. M. Dunn & G. Epstein (Eds.), *Modern uses of multiple-valued logic* (pp. 5–37). D. Reidel.
* Flyxion. (2026). *Quadratic invariants and relational distance*. / Standard Galactic Archive.
* Hedling, B. S. (2026a). *admissible-billiards* [Computer software]. GitHub. https://github.com
* Hedling, B. S. (2026b). *figgy-pudding-rhyme-pillory* [Computer software]. GitHub. https://github.com
* Hedling, B. S. (2026c). *last-answer-nondual-edition* [Computer software]. GitHub. https://github.com
* Hedling, B. S. (2026d). *Moulin-Rouge-8Bit-Pinball* [Computer software]. GitHub. https://github.com
* Hedling, B. S. (2026e). *non-dual-holonomy-psp* [Computer software]. GitHub. https://github.com
* Hedling, B. S. (2026f). *starlight-bank* [Computer software]. GitHub. https://github.com


