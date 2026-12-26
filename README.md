# starlight-bank (v2.6 Live Baseline 🎱✨)

**🎱 Live Table:** [Launch `borealiscodes.github.io/starlight-bank/`](https://borealiscodes.github.io/starlight-bank/)

## 🕯️ In Memory of Larry "New York Larry" Gendler (1927–2023)

This project is dedicated to the memory of **Lawrence H. "New York Larry" Gendler**—a World War II Navy veteran, undefeated pro boxer, career photographer, BCA-certified pool instructor, and 2016 inductee into the [**New England Pool & Billiards Hall of Fame**](https://www.snookersri.com/hall-of-fame/)—who patiently taught a sassy 15-year-old working in a pool hall how to actually play the game.

* **From Brownsville to the Hall of Fame:** Born in Brownsville, Brooklyn, Larry learned to play as a teenager working as a rack boy at Hymie's pool room, practicing in the dark when the owner wouldn't let him turn on the table lights ([Hartford Courant via AzBilliards](https://forums.azbilliards.com/threads/my-pal-new-york-larry.414660/)). After serving as a weapons top-loader on Navy battleships in the Atlantic and Pacific and winning all four of his professional boxing bouts, he spent decades running a wedding photography studio and dry cleaners in New York before returning to competitive pool and teaching in retirement ([Lawrence H. Gendler Obituary](https://www.legacy.com/us/obituaries/hartfordcourant/name/lawrence-gendler-obituary?id=53523158)).
* **A Teacher Above All Else:** While he won tournaments across the Northeast for over 75 years, Larry's true legacy was generosity—certifying as a licensed **Billiard Congress of America (BCA) instructor**, founding senior leagues at Shooters Billiards in Southington, Connecticut, and giving free lessons to kids, retirees, and veterans recovering from PTSD ([FOX 61](https://www.fox61.com/article/news/local/outreach/awareness-months/hall-of-fame-pool-player-is-right-on-cue-helping-seniors-stay-active/520-3131a000-01bf-4391-977a-ce3d2aae0446)). As he famously told [WTNH News 8](https://www.wtnh.com/news/89-year-old-hall-of-famer-lights-up-southington-pool-hall/): *"The first time they hit a ball the proper way, there's a smile, and to hear that ball whack and that smile does me good."*

### 🎱 v2.6 Live Baseline Milestone
Reached a live, interactive **`v2.6` BCA Academy baseline** on GitHub Pages with **14/14 passing CI invariants** (`node --test tests/*.mjs`), asymmetric corner-vs.-side pockets, `Q16.16` 3D cue-tip spin and elevation physics (`follow`, `stun`, `draw`, `english`, `jump`, `massé`), machine-readable **BCA & APA `JSONL` rule manifests**, a **7-lesson interactive BCA Academy** with real-time geometric vector overlays, drag-to-spot Ball-in-Hand (`B`), and a friendly, lowercase-phonetic-locked **`GB Alan` coach** (`V`).

A quiet, playable 2D billiards table and coaching studio built on signed `Q16.16` integer math (`1.0 === 65,536`). Aim real cushion shots across deep slate-indigo felt, toggle 3×3 mirror-room unfolding (`M`), practice 7 progressive cue-control drills, play official BCA or APA 8-Ball/9-Ball against a strategic House AI, and compare shots live under Euclidean (`d_E`), cosine (`S_C`), Jaccard (`d_J`), and Lorentz (`Q_M`) lenses—with zero strobe, zero camera shake, and calm `<= 850 Hz` tones.

Successor to the archived CLI prototype [`admissible-billiards`](https://github.com/Borealiscodes/admissible-billiards/tree/main).

---

## ✅ v2.6 Verified Baseline

| Slot | Artifact | v2.6 Status |
| :--- | :--- | :--- |
| 1 | `core/q16_billiards.js` — `Q16.16` fixed-point multi-ball physics, `BigInt` pairwise collisions, asymmetric corner (`0.31`) vs. side (`0.23` throat-gated) pockets, and 8/9-ball racks | **Verified (CI + Live)** |
| 2 | `index.html` — Root 2D HTML5 canvas table (`M` 3×3 mirror lattice, `C` clack toggle, `B` drag-to-spot Ball-in-Hand, `T` cue-tip presets, `V` coach voice, Academy vector overlays) | **Verified (GitHub Pages)** |
| 3 | `lenses/shot_meters.js` — Euclidean, cosine, and Jaccard shot comparison meters | **Verified (CI + Live)** |
| 4 | `hyperbolic/lorentz_rails.js` — Signature-flip bonus module (`cosh² η − sinh² η = 1`) | **Verified (CI)** |
| 5 | `access/temple_techno_audio.js` — Consonant D-minor/F-major felt-piano loop (`72 BPM`), momentum-coupled `1:1.48` spherical billiard crack (`<= 850 Hz`), pocket sink fifth (`D4->A3`), `aria-live` status, 5-cell Braille bar | **Verified (CI + Live)** |
| 6 | `docs/` — `DESIGN_NOTES.md`, `BILL_NYE_TILE_EXPLAINER.md`, `PREPRINT_V2_SPRINT_AND_WARPED_SHARK.md`, `PREPRINT_V2_6_CUE_PHYSICS_AND_BCA_APA_MANIFESTS.md` & `PREPRINT_V2_5_TO_V2_6_EMPIRICAL_SPRINT.md` | **Written** |
| 7 | `rules/pool_modes.js` & `manifests/bca_apa_rules.jsonl` — Official BCA/WPA & APA 8-Ball/9-Ball `JSONL` rule manifests + strategic Ball-in-Hand House AI | **Verified (CI + Live)** |
| 8 | `core/spin_physics.js` — Deterministic `Q16.16` cue-tip offset (`follow`, `stun`, `draw`, `english`, squirt) and cue elevation (`jump`, `massé`) kernel | **Verified (CI + Live)** |
| 9 | `modes/academy_drills.js` — 7-lesson BCA drill curriculum & geometric overlays (ghost ball, `90°` stun tangent line, speed landing halo, emerald shape zones) | **Verified (CI + Live)** |
| 10 | `audio/alan_coach.js` — Friendly BCA-inspired `GB Alan` instructor with lowercase phonetic locks and `aria-live="polite"` text parity | **Verified (CI + Live)** |
| — | `tests/test_starlight_bank.mjs` & `.github/workflows/ci.yml` — 14/14 deterministic math, pocket asymmetry (`Gate A1`), spin/jump (`Gate A2`), `JSONL` manifest (`Gate A3`), phonetic lock (`Gate A4`) & ES module HTML syntax gate | **Passing (14/14 Green)** |

---

## 🚀 Roadmap: `v2.7` Authentic Table Craft & Future Warped Pool Hall

### Phase 1 — `starlight-bank` `v2.7` (Regulation Pool Table Craft, True 3D Ball Rotation & CI Neural `.wav` Voice)
With the teaching mechanics and league rulebooks verified in `v2.6`, `v2.7` upgrades visual craftsmanship, honest 3D sphere rotation, and natural neural voice coaching (governed by `Gates V1–V4`):
1. **Regulation Pool Table Aesthetics (`web/table_craft.js`):** Renders bevelled hardwood rail aprons, brushed-brass corner castings, leather pocket drop wells, inlaid `3 × 6` mother-of-pearl aiming diamonds (`1/8`-table Diamond System sights), calm baize cloth palettes (Championship Green, Tournament Blue, Midnight Slate), a tapered cue stick, and an interactive 2D cue-ball chalk reticle.
2. **True `Q16.16` 3×3 Sphere Orientation Matrix (`Gate V1`):** Tracks an orthogonal integer 3×3 rotation matrix per ball updated by rolling and spinning angular velocity so colored stripe equators and number badges rotate together across the sphere (disappearing cleanly onto the underside when `z <= 0`, with zero fake sawtooth illusions).
3. **CI-Rendered `GB Alan` Neural `.wav` Coaching (`Gate V4`, Final `v2.7` Sprint Step):** Adds an offline GitHub Actions workflow (`build-alan-wavs.yml` using `Piper en_GB-alan-medium` with lowercase phonetic locks) to synthesize warm, natural coaching and encouragement `.wav` clips—keeping `aria-live="polite"` and browser `speechSynthesis` as an automatic, zero-failure graceful fallback.

### Phase 2 — Successor Repository: Warped Pool Hall & `GB Alan` Sharking Engine
Once `v2.7` completes the realistic Euclidean teaching studio, future exploration moves to a dedicated successor repository featuring:
1. **`WASD` Spatial Cue-Stance Kernel (`core/wasd_walker.js`):** Walk the table perimeter in `Q16.16` coordinates while local metric warps (`ds² = dx² + κ(x, y) dy²`) bend shot trajectories in real time.
2. **Dual-Mode `GB Alan` Sharking (`Prescripted` vs. Live `Qwen2.5-0.5B-Instruct`):** Dryly sarcastic British commentary (`en_GB-alan-medium` + `aria-live="polite"`) alongside bounded `0.5B` LLM physics warps governed by deterministic falsification gates (`Gates W1–W5`).
3. **Dubstep-Warped *Undertale* Leitmotif (`<= 850 Hz`):** Half-time LFO sub-wobble modulation (`110–420 Hz`) coupled to table curvature.

---

## Repository Scaffolding

```text
starlight-bank/
├── README.md
├── LICENSE
├── index.html          # Root offline 2D HTML5 canvas table, Academy overlays & HUD
├── core/               # Deterministic Q16.16 multi-ball physics, pockets & 3D spin/jump/masse
├── rules/              # BCA/APA 8-Ball & 9-Ball referee & strategic House AI opponent
├── manifests/          # Machine-readable JSONL rule manifests (bca_apa_rules.jsonl)
├── modes/              # 7-lesson BCA Academy drill curriculum & geometric vector guides
├── lenses/             # Side-by-side metric and normalization readouts
├── hyperbolic/         # Lorentzian / hyperbolic signature-flip module
├── access/             # Mute-by-default <= 850 Hz felt-piano/crack audio, screen-reader & Braille views
├── audio/              # Friendly GB Alan coach & lowercase TTS phonetic normalizer
├── docs/               # Design notes, Bill Nye explainer & v2.5–v2.6 sprint preprints
└── tests/              # Zero-dependency 14/14 node:test suite
```

## Design Rules

- **Actual pool first:** Every feature serves aiming, banking, rebounding, cue-ball control, or reading a shot on the 2D table before adding receipt plumbing.
- **Bit-exact math:** Authoritative positions, velocities, pocket captures, spin impulses, and ball-to-ball collisions run in signed `Q16.16` integer arithmetic (`1.0 === 65,536`) with zero floating-point drift.
- **Honest overlays & motion:** Visual toggles (`M` for 3×3 mirror grid, Academy ghost-ball/tangent overlays, metric meters, hyperbolic light-cone rails) show only state that actually exists in the physics kernel—never fake rolling animations or decorative clutter.
- **Calm sensory defaults:** Consonant D-minor/F-major felt-piano loop (`72 BPM`), toggleable momentum-coupled billiard crack (`C` key) vs. soft felt tap, hard `<= 850 Hz` low-pass ceiling (muted until toggled), zero strobe, zero camera shake, polite `role="status"` announcements, and 5-cell Unicode Braille indicators (`U+2800`–`U+28FF`).
- **Offline & zero dependencies:** Runs locally from plain files with no network calls or build chain required.

## Quick Start

Serve from the repository root so ES module imports (`./core/`, `./rules/`, `./modes/`, `./audio/`, and `./access/`) resolve over loopback:

```bash
python3 -m http.server 8080 --bind 127.0.0.1
```

Open `http://127.0.0` in a browser, and run unit checks with `node --test tests/*.mjs`.

## Lineage

- **Maintainer:** Borealis Serenity Hedling (`Borealiscodes`)
- **Predecessor:** `Borealiscodes/admissible-billiards` (archived `Ledger 1` / `Ledger 2` CLI receipt prototype)
- **Mathematical touchstone:** Flyxion, *Quadratic Invariants and Relational Distance* (December 2026)
- **Mechanics & Inspirations:** Serhii Herasymov (`xcontcom`), author of `billiard-fractals` (commit `5563000` distinguishing complementary-symmetric Rote sequences, Sturmian first differences, and positive-sine label polarity) and co-evolutionary cellular automata in `initial-state-evolution`.
- **License:** MIT
