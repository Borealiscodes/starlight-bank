# starlight-bank — Design Notes & Mathematical Reference

## 1. Purpose & Module Map

`starlight-bank` is an offline, zero-dependency 2D billiards table running authoritative physics in signed `Q16.16` fixed-point arithmetic (`1.0 === 65,536`). Every visual overlay and audio cue reads from deterministic state without mutating simulation trajectories.

| Slot | Path | Role |
| :--- | :--- | :--- |
| 1 | `core/q16_billiards.js` | Signed `Q16.16` arithmetic, cushion reflections, mirror-unfold tracking, and vector lens comparisons. |
| 2 | `web/index.html` | Offline 2D slate-indigo HTML5 Canvas table with drag and keyboard aiming, zero strobe, and zero camera shake. |
| 3 | `lenses/shot_meters.js` | Euclidean, cosine, chordal, angular, Hamming, Jaccard, and Sørensen–Dice comparisons plus obstruction witnesses. |
| 4 | `hyperbolic/lorentz_rails.js` | Signature-flip quadratic family `Q_kappa`, 1+1D Lorentz boosts, rapidity velocity composition, and null-rail checks. |
| 5 | `access/temple_techno_audio.js` | Mute-by-default `68 BPM` minimal sub-pulse, stepped D-minor pentatonic temple tones (`<= 850 Hz`), `role="status"` text, and 5-cell Unicode Braille bars. |
| 6 | `docs/DESIGN_NOTES.md` | Architectural and mathematical summary. |

## 2. Four Quadratic Operations (Flyxion, December 2026)

Following Flyxion's *Quadratic Invariants and Relational Distance*, the table separates transformations that merely change notation from transformations that alter metric or geometric structure:

1. **Change of coordinates / mirror unfolding (preserves Euclidean distance):**
   Reflecting the table across cushions unfolds bank paths into straight lines while leaving intrinsic Euclidean length unchanged, matching isometry invariance $d_E(Q\mathbf{x} + \mathbf{b}, Q\mathbf{y} + \mathbf{b}) = \|\mathbf{x} - \mathbf{y}\|$.
2. **Change of figure (preserves quadratic scaling):**
   Similar figures scaled linearly by $s$ satisfy $\mu(F_s) = s^2 \mu(F)$, so $\mu(F_a) + \mu(F_b) = \mu(F_c)$ holds beyond literal squares (Euclid's *Elements*, Book VI, Proposition 31).
3. **Change of normalization (alters distance structure):**
   * Cosine similarity $S_C(\mathbf{x}, \mathbf{y}) = \frac{\langle \mathbf{x}, \mathbf{y} \rangle}{\|\mathbf{x}\|\|\mathbf{y}\|}$ discards radial magnitude. While $1 - S_C$ does not satisfy the triangle inequality in general, both chordal distance $\sqrt{2 - 2S_C}$ and angular distance $\arccos S_C$ are metrics on unit vectors.
   * With $D = \|\mathbf{a} - \mathbf{b}\|^2$ and $M = \|\mathbf{a}\|^2 + \|\mathbf{b}\|^2$, Jaccard distance satisfies $d_J = \frac{2D}{M + D}$. On the four-set witness $A = \{1\}$, $B = \{2\}$, $C = \{1, 2\}$, $D = \{1, 2, 3\}$ (`verifyFourSetJaccardObstruction()`), triangle saturation forces a Euclidean midpoint requirement of $\|D - C\|^2 = \frac{7}{36}$ against $d_J(C, D)^2 = \frac{1}{9} = \frac{4}{36}$, ruling out any isometric Euclidean or Hilbert embedding for $d_J$ itself (whereas $\sqrt{d_J}$ embeds in Hilbert space).
   * Sørensen–Dice dissimilarity $1 - S_D$ fails the triangle inequality on $\{1\}$, $\{2\}$, $\{1, 2\}$ ($1 > \frac{1}{3} + \frac{1}{3}$, checked by `verifyDiceTriangleViolation()`).
4. **Change of signature (alters geometry and symmetry group):**
   In $Q_\kappa(x, y, z) = x^2 + y^2 + \kappa z^2$, switching $\kappa$ shifts the unit level set between a compact sphere ($\kappa = 1$), a degenerate cylinder ($\kappa = 0$), and an indefinite one-sheeted hyperboloid ($\kappa = -1$). In `1+1` dimensions, Lorentz boosts preserve $\cosh^2\eta - \sinh^2\eta = 1$ and compose velocities via $v_{12} = \frac{v_1 + v_2}{1 + v_1 v_2}$ (in units where $c = 1$).

## 3. Acoustic & Sensory Rules

* **Mute by default:** No `AudioContext` is constructed until the user activates the audio button.
* **Calm tempo and stepped tuning:** A `68 BPM` sine sub-pulse (`104 Hz` down to `52 Hz`) pairs with discrete D-minor pentatonic steps (`146.83 Hz` to `440.00 Hz`), avoiding hurried ostinatos, un-diffused parallel delay loops, and slow low-register pitch swoops.
* **Hard frequency ceiling:** All oscillators and cushion rebound pings sum through a master low-pass `BiquadFilterNode` fixed at `850 Hz` (`Q = 0.65`).
* **Non-visual parity:** Ball speed updates a 5-cell Unicode Braille bar (`U+2800`–`U+28FF`), and shot/rail events report through a polite `role="status"` region (`aria-live="polite"`).

## 4. Local Serving

Serve from the repository root so module imports (`../core/` and `../access/`) resolve cleanly over loopback:

```bash
python3 -m http.server 8080 --bind 127.0.0.1
```

Then open `http://127.0.0`.

## References

* Euclid. (1956). *The thirteen books of the Elements* (T. L. Heath, Trans.; Book VI, Proposition 31). Dover.
* Flyxion. (2026, December). *Quadratic invariants and relational distance* [Preprint]. Independent Research Archive.
* Jaccard, P. (1901). Étude comparative de la distribution florale dans une portion des Alpes et du Jura. *Bulletin de la Société Vaudoise des Sciences Naturelles*, *37*, 547–579.
* Schoenberg, I. J. (1938). Metric spaces and positive definite functions. *Transactions of the American Mathematical Society*, *44*(3), 522–536.
