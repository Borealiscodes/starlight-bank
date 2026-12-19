# starlight-bank (Under Construction 🏗)

A quiet, playable 2D billiards table built on signed `Q16.16` integer math (`1.0 === 65,536`). Aim real cushion shots across deep slate-indigo felt, unfold mirror rooms so bank paths straighten into Euclidean lines, and compare shots under Euclidean, cosine, Jaccard, and hyperbolic lenses—with zero strobe, zero camera shake, and calm `<= 850 Hz` tones.

Successor to the archived CLI prototype [`admissible-billiards`](https://github.com/Borealiscodes/admissible-billiards/tree/main).

## Status

Scaffolding initialized. Artifacts are being added one at a time.

| Slot | Artifact | Status |
| :--- | :--- | :--- |
| 1 | `core/` — `Q16.16` fixed-point ball, cushion, and mirror-unfold kernel | Pending |
| 2 | `web/` — 2D HTML5 canvas table (aiming, bounce trace, unfolded grid toggle) | Pending |
| 3 | `lenses/` — Euclidean, cosine, and Jaccard shot comparison meters | Pending |
| 4 | `hyperbolic/` — Signature-flip bonus table (`cosh² η − sinh² η = 1`) | Pending |
| 5 | `access/` — `<= 850 Hz` audio pings, `aria-live` status lines, 5-cell Braille bar | Pending |
| 6 | `docs/` — Design notes and mathematical references | Pending |

## Repository Scaffolding

```text
starlight-bank/
├── README.md
├── LICENSE
├── core/          # Deterministic Q16.16 motion, reflections, and event log
├── web/           # Offline 2D HTML5 canvas table and HUD
├── lenses/        # Side-by-side metric and normalization readouts
├── hyperbolic/    # Optional Lorentzian / hyperbolic cushion mode
├── access/        # Low-stimulation audio, screen-reader, and Braille views
└── docs/          # Artifact notes added incrementally
```

## Design Rules

- **Actual pool first:** Every feature serves aiming, banking, rebounding, or reading a shot on the 2D table before adding receipt plumbing.
- **Bit-exact math:** Authoritative positions, velocities, and cushion reflections run in signed `Q16.16` integer arithmetic (`1.0 === 65,536`) with zero floating-point drift.
- **Honest overlays:** Visual toggles (mirror grid, equal-area `s²` leg gauges, metric meters, hyperbolic light-cone rails) show what changes when you alter coordinates, figures, normalizations, or quadratic signatures—without dressing up basic arithmetic as mystery.
- **Calm sensory defaults:** Soft sine collision pings capped at `<= 850 Hz` (muted until toggled), zero strobe, zero camera shake, polite `role="status"` announcements, and 5-cell Unicode Braille indicators (`U+2800`–`U+28FF`).
- **Offline & zero dependencies:** Runs locally from plain files with no network calls or build chain required.

## Quick Start

```bash
python3 -m http.server 8080 --bind 127.0.0.1 --directory web
```

Open `http://127.0.0.1:8080` once Artifact 2 lands.

## Lineage

- **Maintainer:** Borealis Serenity Hedling (`Borealiscodes`)
- **Predecessor:** `Borealiscodes/admissible-billiards` (archived `Ledger 1` / `Ledger 2` CLI receipt prototype)
- **Mathematical touchstone:** Flyxion, *Quadratic Invariants and Relational Distance* (December 2026)
- **License:** MIT
