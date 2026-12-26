# starlight-bank (v1.0 Live Baseline 🎱✨)

**🎱 Live Table:** [Launch `borealiscodes.github.io/starlight-bank/`](https://borealiscodes.github.io/starlight-bank/)

## 🕯️ In Memory of Larry "New York Larry" Gendler (1927–2023)

This project is dedicated to the memory of **Lawrence H. "New York Larry" Gendler**—a World War II Navy veteran, undefeated pro boxer, career photographer, BCA-certified pool instructor, and 2016 inductee into the [**New England Pool & Billiards Hall of Fame**](https://www.snookersri.com/hall-of-fame/)—who patiently taught a sassy 15-year-old working in a pool hall how to actually play the game.

* **From Brownsville to the Hall of Fame:** Born in Brownsville, Brooklyn, Larry learned to play as a teenager working as a rack boy at Hymie's pool room, practicing in the dark when the owner wouldn't let him turn on the table lights ([Hartford Courant via AzBilliards](https://forums.azbilliards.com/threads/my-pal-new-york-larry.414660/)). After serving as a weapons top-loader on Navy battleships in the Atlantic and Pacific and winning all four of his professional boxing bouts, he spent decades running a wedding photography studio and dry cleaners in New York before returning to competitive pool and teaching in retirement ([Lawrence H. Gendler Obituary](https://www.legacy.com/us/obituaries/hartfordcourant/name/lawrence-gendler-obituary?id=53523158)).
* **A Teacher Above All Else:** While he won tournaments across the Northeast for over 75 years, Larry's true legacy was generosity—certifying as a licensed **Billiard Congress of America (BCA) instructor**, founding senior leagues at Shooters Billiards in Southington, Connecticut, and giving free lessons to kids, retirees, and veterans recovering from PTSD ([FOX 61](https://www.fox61.com/article/news/local/outreach/awareness-months/hall-of-fame-pool-player-is-right-on-cue-helping-seniors-stay-active/520-3131a000-01bf-4391-977a-ce3d2aae0446)). As he famously told [WTNH News 8](https://www.wtnh.com/news/89-year-old-hall-of-famer-lights-up-southington-pool-hall/): *"The first time they hit a ball the proper way, there's a smile, and to hear that ball whack and that smile does me good."*

### 📺 Viewing Update & v1.0 Baseline Milestone
Made it to ***Avatar: Seven Havens* Episode 9**, repaired the test suite, moved `index.html` to the repository root for zero-build GitHub Pages deployment, and verified **7/7 passing CI checks** (`node --test tests/*.mjs`) plus live browser play-testing!

A quiet, playable 2D billiards table built on signed `Q16.16` integer math (`1.0 === 65,536`). Aim real cushion shots across deep slate-indigo felt, toggle wrapped mirror-unfold lines, and compare shots live under Euclidean (`d_E`), cosine (`S_C`), Jaccard (`d_J`), and Lorentz (`Q_M`) lenses—with zero strobe, zero camera shake, and calm `<= 850 Hz` tones.

Successor to the archived CLI prototype [`admissible-billiards`](https://github.com/Borealiscodes/admissible-billiards/tree/main).

---

## ✅ v1.0 Verified Baseline

| Slot | Artifact | v1.0 Status |
| :--- | :--- | :--- |
| 1 | `core/q16_billiards.js` — `Q16.16` fixed-point ball, cushion, and mirror-unfold kernel | **Verified (CI + Live)** |
| 2 | `index.html` — Root 2D HTML5 canvas table (pointer/keyboard aim, bounce trace, wrapped mirror toggle) | **Verified (GitHub Pages)** |
| 3 | `lenses/shot_meters.js` — Euclidean, cosine, and Jaccard shot comparison meters | **Verified (CI)** |
| 4 | `hyperbolic/lorentz_rails.js` — Signature-flip bonus module (`cosh² η − sinh² η = 1`) | **Verified (CI)** |
| 5 | `access/temple_techno_audio.js` — `68 BPM` pulse, stepped D-minor pentatonic tones (`<= 850 Hz`), `aria-live` status, 5-cell Braille bar | **Verified (CI + Live)** |
| 6 | `docs/DESIGN_NOTES.md` & `docs/BILL_NYE_TILE_EXPLAINER.md` — Math notes & tile roadmap | **Written** |
| — | `tests/test_starlight_bank.mjs` & `.github/workflows/ci.yml` — 7/7 deterministic math + ES module HTML syntax gate | **Passing (7/7 Green)** |

---

## 🚀 v2.0 Directions (Next Trajectories)

1. **Richer `<= 850 Hz` Generative Soundtrack (`access/temple_techno_audio.js`):** Layer a warm `D2` (`73.42 Hz`) low-pass sub-drone and 5-against-8 Euclidean D-minor pentatonic plucks coupled to bounce angle and shot power.
2. **Six Pockets & Multi-Ball `Q16.16` Collisions (`core/q16_billiards.js`):** Add integer squared-distance pocket drops (4 corners + 2 sides) and exact `BigInt` elastic ball-to-ball impulses.
3. **8-Ball & 9-Ball Game Modes (`rules/pool_modes.js`):** Add rotation (lowest-ball-first 9-ball) and solids-vs.-stripes 8-ball racks without polluting the pure physics kernel.
4. **True 3×3 Multi-Room Reflection Lattice (`index.html`):** Zoom out from modulo-wrapped mirror lines to a full 3×3 reflected room grid so multi-rail bank shots align as unbroken straight lines into mirrored pockets.
5. **Interactive Lens & Light-Cone Overlays:** Wire `lenses/shot_meters.js` (equal-area `s²` cushion gauges) and `hyperbolic/lorentz_rails.js` causal light-cone rails directly into the table HUD.

## Repository Scaffolding

```text
starlight-bank/
├── README.md
├── LICENSE
├── core/          # Deterministic Q16.16 motion, reflections, and vector comparisons
├── web/           # Offline 2D HTML5 canvas table and HUD
├── lenses/        # Side-by-side metric and normalization readouts
├── hyperbolic/    # Lorentzian / hyperbolic signature-flip module
├── access/        # Mute-by-default <= 850 Hz audio, screen-reader, and Braille views
├── docs/          # Design notes and mathematical references
└── tests/         # Zero-dependency node:test suite
```

## Design Rules

- **Actual pool first:** Every feature serves aiming, banking, rebounding, or reading a shot on the 2D table before adding receipt plumbing.
- **Bit-exact math:** Authoritative positions, velocities, and cushion reflections run in signed `Q16.16` integer arithmetic (`1.0 === 65,536`) with zero floating-point drift.
- **Honest overlays:** Visual toggles (mirror grid, equal-area `s²` leg gauges, metric meters, hyperbolic light-cone rails) show what changes when you alter coordinates, figures, normalizations, or quadratic signatures—without dressing up basic arithmetic as mystery.
- **Calm sensory defaults:** Soft `68 BPM` sub-pulse, stepped D-minor pentatonic tones, and collision pings capped at `<= 850 Hz` (muted until toggled), zero strobe, zero camera shake, polite `role="status"` announcements, and 5-cell Unicode Braille indicators (`U+2800`–`U+28FF`).
- **Offline & zero dependencies:** Runs locally from plain files with no network calls or build chain required.

## Quick Start

Serve from the repository root so ES module imports (`../core/` and `../access/`) resolve over loopback:

```bash
python3 -m http.server 8080 --bind 127.0.0.1
```

Open `http://127.0.0` in a browser, and run unit checks with `node --test tests/*.mjs`.

## Lineage

- **Maintainer:** Borealis Serenity Hedling 
- **Predecessor:** `Borealiscodes/admissible-billiards` (archived `Ledger 1` / `Ledger 2` CLI receipt prototype)
- **Mathematical touchstone:** Flyxion, *Quadratic Invariants and Relational Distance* (December 2026)
- **Mechanics & Inspirations** Serhii Herasymov (xcontcom): Author of billiard-fractals (including commit 5563000 distinguishing complementary-symmetric Rote sequences, Sturmian first differences, and positive-sine label polarity) and co-evolutionary cellular automata in initial-state-evolution.
- **License:** MIT
