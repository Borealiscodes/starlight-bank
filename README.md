# starlight-bank (Under Construction 🏗)

### ⏸️ Viewing Pause & Outstanding Pre-Playtest Fixes

Paused here to actually go watch *Avatar: Seven Havens* (Episode 7). Known issues logged in Epistemic Note `20` for whenever tinkering resumes:

- `tests/test_starlight_bank.mjs` — Repair the mid-line truncation between `verifyDiceTriangleViolation()` and the Lorentz boost test before running `node --test`.
- `README.md` & `docs/DESIGN_NOTES.md` — Fix the truncated local loopback URL (`127.0.0.1:8080/web/`).
- `web/index.html` — Render `unfoldedTrail` across an actual unfolded multi-room reflection grid instead of wrapping it back modulo `(tableW, tableH)`.
- `web/index.html` — Wire in `lenses/shot_meters.js` and `hyperbolic/lorentz_rails.js` (plus the equal-area `s²` cushion overlay), then play-test and ear-test `access/temple_techno_audio.js` on headphones.

> **Status Note (Untested Build & Context-Window Irony):** None of these files have been live play-tested or ear-tested yet. In a fitting continuation of this session's running joke, the maintainer dropped a 2D billiards blueprint and Flyxion's 30-page *Quadratic Invariants and Relational Distance* PDF directly into a chat already saturated with *Avatar: Seven Havens*, *Madoka Magica*, *Hazbin Hotel*, and WebSynth debugging tokens—strictly in the hope of getting a soundtrack that does not sound horrifying (`<= 850 Hz`, zero comb-flutter pulsing, zero low-formant whale swoops, zero upper-octave square-wave screeches) while *Avatar: Seven Havens* Book 1, Episode 7 remains unfinished.

A quiet, playable 2D billiards table built on signed `Q16.16` integer math (`1.0 === 65,536`). Aim real cushion shots across deep slate-indigo felt, unfold mirror rooms so bank paths straighten into Euclidean lines, and compare shots under Euclidean, cosine, Jaccard, and hyperbolic lenses—with zero strobe, zero camera shake, and calm `<= 850 Hz` tones.

Successor to the archived CLI prototype [`admissible-billiards`](https://github.com/Borealiscodes/admissible-billiards/tree/main).

## Status

All six planned slots plus the Node test file are written; live browser play-testing and headphone verification remain pending.

| Slot | Artifact | Status |
| :--- | :--- | :--- |
| 1 | `core/q16_billiards.js` — `Q16.16` fixed-point ball, cushion, and mirror-unfold kernel | Written (untested) |
| 2 | `web/index.html` — 2D HTML5 canvas table (aiming, bounce trace, unfolded grid toggle) | Written (untested) |
| 3 | `lenses/shot_meters.js` — Euclidean, cosine, and Jaccard shot comparison meters | Written (untested) |
| 4 | `hyperbolic/lorentz_rails.js` — Signature-flip bonus module (`cosh² η − sinh² η = 1`) | Written (untested) |
| 5 | `access/temple_techno_audio.js` — `68 BPM` minimal sub-pulse, stepped D-minor pentatonic tones (`<= 850 Hz`), `aria-live` status lines, 5-cell Braille bar | Written (untested) |
| 6 | `docs/DESIGN_NOTES.md` — Design notes and mathematical references | Written |
| — | `tests/test_starlight_bank.mjs` — Zero-dependency `node --test` check suite | Written (unrun) |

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

- **Maintainer:** Borealis Serenity Hedling (`Borealiscodes`)
- **Predecessor:** `Borealiscodes/admissible-billiards` (archived `Ledger 1` / `Ledger 2` CLI receipt prototype)
- **Mathematical touchstone:** Flyxion, *Quadratic Invariants and Relational Distance* (December 2026)
- **License:** MIT
