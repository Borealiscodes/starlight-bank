# 🎱🔬 The Science of `starlight-bank`: Mirrors, Pockets & Calm Sound Waves!
*(A Bill Nye–Style Tile Explainer for `docs/BILL_NYE_TILE_EXPLAINER.md`)*

**Did you know that a bank shot on a pool table is really just a straight line in disguise?!**  
Right now, on the live `starlight-bank` table, when you smack the cue ball at `-21°` and watch it bounce 7 times off the cushions, your eyes see a sharp cyan zig-zag. **Consider the following:** every time that ball hits a rail, it isn't actually changing its mind—the *room itself* is flipping like a mirror!

---

## 1. 🪞 What the Mirror-Unfold Overlay Does (Wrapped vs. Multi-Room Grid)

### What You See Right Now (`Mirror Unfold: ON` — Modulo Wrapped)
* **The Cyan Solid Line** is the real ball bouncing inside one single slate-indigo box (`0..tableW`, `0..tableH`).
* **The Green Dashed Line** is the **unfolded coordinate** (`unfoldedX`, `unfoldedY`)—where the ball *would* be if it crashed straight through the cushions without bouncing—wrapped back onto the same felt using modulo math (`((x % tableW) + tableW) % tableW`). That’s why you see parallel dashed lines slicing across the single table!

### What the Full Multi-Room Reflection Grid Does Next
Instead of folding those mirror coordinates back into one room, a **multi-room reflection lattice** zooms out to show a 3×3 (or 5×5) grid of virtual mirror pool tables tiled side-by-side:
* **Every cushion is a two-way mirror.** When the cyan ball bounces off the top rail in Room `(0, 0)`, a virtual twin keeps rolling *dead straight* into Room `(0, -1)` above it.
* **Aiming becomes pure geometry.** Want to hit a 3-rail bank shot into a corner pocket? In the unfolded lattice, you just aim a straight ruler at that pocket's mirror twin three rooms away!

---

## 2. 🕳️ Adding Pockets, 8-Ball & 9-Ball (Without Breaking Q16.16 Determinism!)

Right now, `core/q16_billiards.js` simulates a single cue ball bouncing off four solid cushions. Turning it into a full pocket billiards engine takes three clean, integer-safe upgrades:

### Step A: Six Corner & Side Pockets (`pocketRadiusQ16`)
* **Where they live:** Four corner pockets at `(0, 0)`, `(W, 0)`, `(0, H)`, `(W, H)` and two side pockets at `(W/2, 0)` and `(W/2, H)`.
* **How a drop works:** At the end of each `stepShot()` tick, check the squared integer distance (`dx*dx + dy*dy <= pocketRadiusSq`) from each active ball to all 6 pocket centers. Using squared Q16.16 distance avoids square roots and keeps physics 100% deterministic!
* **Scratch rule:** If the cue ball (`id: 0`) drops, mark `scratched = true` and return it to the kitchen (head string) for ball-in-hand placement.

### Step B: Multi-Ball Elastic Collisions (`balls[]` Array)
* **Pairwise Q16.16 impulse:** Replace the single `ball` state with an array of balls (`id: 0` cue ball, `1..15` object balls). When the center-to-center distance between ball `i` and ball `j` is less than `2 * ballRadiusQ16`, separate their overlap and swap normal velocity components along the collision axis using exact `BigInt` dot products.

### Step C: 8-Ball vs. 9-Ball Rule Modules (`rules/pool_modes.js`)
Keep game rules completely separate from physics so the core stays pure:
* **9-Ball Mode (Rotation):** Rack balls `1–9` in a diamond. Every shot must strike the **lowest-numbered ball on the table first** (`minActiveBallId`). Sinking the `9` legally wins the rack!
* **8-Ball Mode (Solids vs. Stripes):** Rack `1–15` in a triangle (`8` in the center). The first legally pocketed ball assigns the player `solids (1..7)` or `stripes (9..15)`. Clear your group first, then call a pocket for the `8` ball!

---

## 3. 🎵 Building a Calmer, Richer `<= 850 Hz` Soundtrack

A single sine ping on rail hits works great for testing, **now try this:** we can turn `access/temple_techno_audio.js` into a genuinely hypnotic, warm ambient generative synth while keeping every single frequency strictly `<= 850 Hz` (zero screeches, zero whale swoops, zero harsh comb-filtering):

1. **Warm Sub-Bass Drone (`73.42 Hz` / `D2`):** A continuous, ultra-low-gain triangle oscillator (`gain <= 0.04`) through a soft low-pass filter (`cutoff = 220 Hz`) that breathes slowly at 68 BPM.
2. **Euclidean Polyrhythm Bell Plucks (D-Minor Pentatonic):** Instead of playing only on cushion hits, schedule a gentle 5-against-8 Euclidean pattern using stepped D-minor pentatonic notes (`146.83 Hz`, `174.61 Hz`, `196.00 Hz`, `220.00 Hz`, `261.63 Hz`, `293.66 Hz`, `349.23 Hz`, `440.00 Hz` — all well below `850 Hz`) with exponential `1.4s` decay envelopes.
3. **Physics-Coupled Harmonics:** Map **cushion bounce angle** to stereo pan (`StereoPannerNode`) and **shot power** to filter warmth (`300 Hz` to `780 Hz`), so every bank shot composes a calm, non-fatiguing chord progression!

---

## 🗺️ Suggested Order of Operations
1. **First:** Upgrade `access/temple_techno_audio.js` with the `D2` warm sub-drone + Euclidean pentatonic plucks (`<= 850 Hz`) and ear-test on headphones.
2. **Second:** Add the 6 corner/side pockets and multi-ball Q16.16 elastic collisions to `core/q16_billiards.js` (with `node --test` invariants verifying momentum conservation).
3. **Third:** Add the 8-Ball / 9-Ball rack selector to the HUD.
4. **Fourth:** Flip on the **3×3 Multi-Room Reflection Grid** in `index.html` so you can line up straight-line bank shots directly into mirrored pockets!
