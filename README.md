# starlight-bank (v2.5 Live Baseline 🎱✨)

**🎱 Live Table:** [Launch `borealiscodes.github.io/starlight-bank/`](https://borealiscodes.github.io/starlight-bank/)

## 🕯️ In Memory of Larry "New York Larry" Gendler (1927–2023)

This project is dedicated to the memory of **Lawrence H. "New York Larry" Gendler**—a World War II Navy veteran, undefeated pro boxer, career photographer, BCA-certified pool instructor, and 2016 inductee into the [**New England Pool & Billiards Hall of Fame**](https://www.snookersri.com/hall-of-fame/)—who patiently taught a sassy 15-year-old working in a pool hall how to actually play the game.

* **From Brownsville to the Hall of Fame:** Born in Brownsville, Brooklyn, Larry learned to play as a teenager working as a rack boy at Hymie's pool room, practicing in the dark when the owner wouldn't let him turn on the table lights ([Hartford Courant via AzBilliards](https://forums.azbilliards.com/threads/my-pal-new-york-larry.414660/)). After serving as a weapons top-loader on Navy battleships in the Atlantic and Pacific and winning all four of his professional boxing bouts, he spent decades running a wedding photography studio and dry cleaners in New York before returning to competitive pool and teaching in retirement ([Lawrence H. Gendler Obituary](https://www.legacy.com/us/obituaries/hartfordcourant/name/lawrence-gendler-obituary?id=53523158)).
* **A Teacher Above All Else:** While he won tournaments across the Northeast for over 75 years, Larry's true legacy was generosity—certifying as a licensed **Billiard Congress of America (BCA) instructor**, founding senior leagues at Shooters Billiards in Southington, Connecticut, and giving free lessons to kids, retirees, and veterans recovering from PTSD ([FOX 61](https://www.fox61.com/article/news/local/outreach/awareness-months/hall-of-fame-pool-player-is-right-on-cue-helping-seniors-stay-active/520-3131a000-01bf-4391-977a-ce3d2aae0446)). As he famously told [WTNH News 8](https://www.wtnh.com/news/89-year-old-hall-of-famer-lights-up-southington-pool-hall/): *"The first time they hit a ball the proper way, there's a smile, and to hear that ball whack and that smile does me good."*

### 🎱 v2.5 Live Baseline Milestone
Reached a stable, playable **`v2.5` live baseline** on GitHub Pages with **10/10 passing CI invariants** (`node --test tests/*.mjs`), six pockets, multi-ball `Q16.16` elastic collisions, 8-Ball & 9-Ball House AI, ball-in-hand scratch recovery, toggleable 3×3 mirror-room unfolding (`M`), and a five-pass calibrated `<= 850 Hz` audio engine (`C` to toggle momentum-coupled phenolic billiard cracks over a consonant D-minor/F-major felt-piano loop).

A quiet, playable 2D billiards table built on signed `Q16.16` integer math (`1.0 === 65,536`). Aim real cushion shots across deep slate-indigo felt, toggle 3×3 mirror-room unfolding, play 8-Ball or 9-Ball against a deterministic House AI, and compare shots live under Euclidean (`d_E`), cosine (`S_C`), Jaccard (`d_J`), and Lorentz (`Q_M`) lenses—with zero strobe, zero camera shake, and calm `<= 850 Hz` tones.

Successor to the archived CLI prototype [`admissible-billiards`](https://github.com/Borealiscodes/admissible-billiards/tree/main).

---

## ✅ v2.5 Verified Baseline

| Slot | Artifact | v2.5 Status |
| :--- | :--- | :--- |
| 1 | `core/q16_billiards.js` — `Q16.16` fixed-point multi-ball physics, `BigInt` pairwise elastic collisions, 6 pockets (`pocketRadius > ballRadius`), and 8/9-ball racks | **Verified (CI + Live)** |
| 2 | `index.html` — Root 2D HTML5 canvas table (full-scale default, `M` 3×3 mirror-room toggle, `C` clack toggle, click-to-place ball-in-hand on scratches) | **Verified (GitHub Pages)** |
| 3 | `lenses/shot_meters.js` — Euclidean, cosine, and Jaccard shot comparison meters | **Verified (CI + Live)** |
| 4 | `hyperbolic/lorentz_rails.js` — Signature-flip bonus module (`cosh² η − sinh² η = 1`) | **Verified (CI)** |
| 5 | `access/temple_techno_audio.js` — Consonant D-minor/F-major felt-piano loop (`72 BPM`), momentum-coupled `1:1.48` spherical billiard crack (`<= 850 Hz`), pocket sink fifth (`D4->A3`), `aria-live` status, 5-cell Braille bar | **Verified (CI + Live)** |
| 6 | `docs/DESIGN_NOTES.md`, `docs/BILL_NYE_TILE_EXPLAINER.md` & `docs/PREPRINT_V2_SPRINT_AND_WARPED_SHARK.md` — Math notes, tile roadmap & v2.5 sprint preprint | **Written** |
| 7 | `rules/pool_modes.js` — 8-Ball (solids/stripes) & 9-Ball (rotation) referee + deterministic 1-rail bank-capable House AI opponent | **Verified (CI + Live)** |
| — | `tests/test_starlight_bank.mjs` & `.github/workflows/ci.yml` — 10/10 deterministic math, pocket clearance, AI & ES module HTML syntax gate | **Passing (10/10 Green)** |

---

## 🚀 Roadmap: `v2.6` BCA Academy & Future Warped Pool Hall

### Phase 1 — `starlight-bank` `v2.6` (Teaching the Felt)
Before warping the table geometry, `v2.6` expands this repository into an interactive, BCA-inspired billiards academy (detailed in `docs/PREPRINT_V2_6_CUE_PHYSICS_AND_BCA_APA_MANIFESTS.md`):
1. **Asymmetric Corner vs. Side Pockets (`core/q16_billiards.js`):** Replaces uniform pocket circles with wider `45°` corner funnels (`cornerPocketRadiusQ16 = 0.31`) and tighter perpendicular side throats (`sidePocketRadiusQ16 = 0.23` with an approach-angle gate) so corner pockets play more forgivingly than side pockets, just like a real table.
2. **`Q16.16` 3D Cue-Tip Spin & Elevation (`core/spin_physics.js`):** Models cue-tip offset (`tipX, tipY`) and elevation (`θ`) for **follow, stun, draw, running/check english, squirt, jumps, and curved massé arcs**.
3. **Interactive 7-Lesson Academy & Vector Overlays (`modes/academy_drills.js`):** Visualizes ghost-ball contact circles, `90°` stun tangent lines, follow/draw curves, speed landing halos, and rail-throw cones across seven progressive drills (banks, pace control, tangent-line stun, follow/draw, english, caroms, and jump/massé escapes).
4. **Machine-Readable BCA & APA `JSONL` Rule Manifests (`manifests/bca_apa_rules.jsonl`):** Separates official **BCA/WPA** rules (call-pocket, open table after break, 9-ball push-out & 3-foul rule) from **APA** rules (take-what-you-make, `8`-on-break win, uncalled object-ball pockets, `1–2` point 9-ball race) with live rule citations in `aria-live`.
5. **Friendly `GB Alan` Instructor (`audio/alan_coach.js`):** Debuts offline `Piper en_GB-alan-medium` (with lowercase phonetic locks and `aria-live="polite"` text parity) as a patient, encouraging BCA-style teacher before his trash-talking turn.

### Phase 2 — Successor Repository: Warped Pool Hall & `GB Alan` Sharking Engine
Once `v2.6` completes the Euclidean teaching baseline, future exploration moves to a dedicated successor repository featuring:
1. **`WASD` Spatial Cue-Stance Kernel (`core/wasd_walker.js`):** Walk the table perimeter in `Q16.16` coordinates while local metric warps (`ds² = dx² + κ(x, y) dy²`) bend shot trajectories in real time.
2. **Dual-Mode `GB Alan` Sharking (`Prescripted` vs. Live `Qwen2.5-0.5B-Instruct`):** Dryly sarcastic British commentary (`en_GB-alan-medium` + `aria-live="polite"`) alongside bounded `0.5B` LLM physics warps governed by deterministic falsification gates (`Gates W1–W5`).
3. **Dubstep-Warped *Undertale* Leitmotif (`<= 850 Hz`):** Half-time LFO sub-wobble modulation (`110–420 Hz`) coupled to table curvature.

---

---

## Repository Scaffolding

```text
starlight-bank/
├── README.md
├── LICENSE
├── index.html          # Root offline 2D HTML5 canvas table, HUD & controls
├── core/               # Deterministic Q16.16 multi-ball physics, pockets & vector comparisons
├── rules/              # 8-Ball / 9-Ball referee & deterministic House AI opponent
├── lenses/             # Side-by-side metric and normalization readouts
├── hyperbolic/         # Lorentzian / hyperbolic signature-flip module
├── access/             # Mute-by-default <= 850 Hz felt-piano/crack audio, screen-reader & Braille views
├── docs/               # Design notes, Bill Nye explainer & v2.5 sprint preprint
└── tests/              # Zero-dependency 10/10 node:test suite
```

## Design Rules

- **Actual pool first:** Every feature serves aiming, banking, rebounding, pocketing, or reading a shot on the 2D table before adding receipt plumbing.
- **Bit-exact math:** Authoritative positions, velocities, pocket captures, and ball-to-ball collisions run in signed `Q16.16` integer arithmetic (`1.0 === 65,536`) with zero floating-point drift.
- **Honest overlays:** Visual toggles (`M` for 3×3 mirror grid, metric meters, hyperbolic light-cone rails) show what changes when you alter coordinates, normalizations, or quadratic signatures—without dressing up basic arithmetic as mystery.
- **Calm sensory defaults:** Consonant D-minor/F-major felt-piano loop (`72 BPM`), toggleable momentum-coupled billiard crack (`C` key) vs. soft felt tap, hard `<= 850 Hz` low-pass ceiling (muted until toggled), zero strobe, zero camera shake, polite `role="status"` announcements, and 5-cell Unicode Braille indicators (`U+2800`–`U+28FF`).
- **Offline & zero dependencies:** Runs locally from plain files with no network calls or build chain required.

## Quick Start

Serve from the repository root so ES module imports (`./core/`, `./rules/`, and `./access/`) resolve over loopback:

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
