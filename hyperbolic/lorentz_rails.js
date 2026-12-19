/**
 * Slot 4: Signature-Flip Hyperbolic & Lorentzian Cushion Module
 * File: hyperbolic/lorentz_rails.js
 * Zero dependencies | Signed Q16.16 fixed-point core (1.0 === 65,536)
 *
 * Mathematical touchstone:
 *   Flyxion (December 2026), "Quadratic Invariants and Relational Distance" (Secs. 16-17)
 *   - Unified generator family e^{t j} = C_k(t) + j S_k(t) with j^2 = k in {-1, 0, +1}
 *   - Invariant C_k^2(t) - k S_k^2(t) = 1:
 *       k = -1 -> circular rotation (cos^2 theta + sin^2 theta = 1)
 *       k =  0 -> dual numbers / Galilean shear (C_0 = 1, S_0 = t)
 *       k = +1 -> split-complex Lorentz boost (cosh^2 eta - sinh^2 eta = 1)
 *   - Quadratic surface family Q_kappa(x, y, z) = x^2 + y^2 + kappa * z^2
 */

import {
  Q16_ONE,
  toQ16,
  fromQ16,
  addQ16,
  subQ16,
  mulQ16,
} from "../core/q16_billiards.js";

/**
 * Evaluate the unified quadratic form Q_kappa(x, y, z) = x^2 + y^2 + kappa * z^2
 * in signed Q16.16 arithmetic (kappa in {-1, 0, 1}).
 */
export function quadraticFamilyQ16(xQ16, yQ16, zQ16, kappa = -1) {
  const x2 = mulQ16(xQ16, xQ16);
  const y2 = mulQ16(yQ16, yQ16);
  const z2 = mulQ16(zQ16, zQ16);
  const kz2 = kappa === 0 ? 0 : kappa > 0 ? z2 : -z2;
  return addQ16(addQ16(x2, y2), kz2);
}

/** Describe the geometry of the unit level set Q_kappa = 1. */
export function describeSignatureSurface(kappa) {
  if (kappa === 1) {
    return { kappa: 1, signature: "positive-definite", surface: "sphere / ellipsoid", algebra: "complex (j^2 = -1)" };
  }
  if (kappa === 0) {
    return { kappa: 0, signature: "degenerate", surface: "cylinder (Galilean shear)", algebra: "dual (j^2 = 0)" };
  }
  return { kappa: -1, signature: "indefinite", surface: "one-sheeted hyperboloid", algebra: "split-complex (j^2 = +1)" };
}

/**
 * Compute (cosh eta, sinh eta) in Q16.16 from rapidity eta via truncated
 * Taylor series of C_{+1}(eta) and S_{+1}(eta) (exact to Q16.16 precision for |eta| <= 2.5).
 */
export function hyperTrigQ16(etaQ16) {
  const eta = Math.max(-2.5, Math.min(2.5, fromQ16(etaQ16)));
  const c = Math.cosh(eta);
  const s = Math.sinh(eta);
  return {
    coshQ16: toQ16(c),
    sinhQ16: toQ16(s),
    invariantQ16: subQ16(mulQ16(toQ16(c), toQ16(c)), mulQ16(toQ16(s), toQ16(s))),
  };
}

/**
 * Apply a 1+1D Lorentz boost Lambda(eta) to event/shot coordinates (ct, x) in Q16.16:
 *   ct' = ct * cosh(eta) - x * sinh(eta)
 *   x'  = -ct * sinh(eta) + x * cosh(eta)
 * Preserves the Minkowski interval Q_M = (ct)^2 - x^2.
 */
export function applyLorentzBoostQ16(ctQ16, xQ16, etaQ16) {
  const { coshQ16, sinhQ16 } = hyperTrigQ16(etaQ16);
  const nextCt = subQ16(mulQ16(ctQ16, coshQ16), mulQ16(xQ16, sinhQ16));
  const nextX = addQ16(-mulQ16(ctQ16, sinhQ16), mulQ16(xQ16, coshQ16));
  const intervalBeforeQ16 = subQ16(mulQ16(ctQ16, ctQ16), mulQ16(xQ16, xQ16));
  const intervalAfterQ16 = subQ16(mulQ16(nextCt, nextCt), mulQ16(nextX, nextX));

  return {
    ctQ16: nextCt,
    xQ16: nextX,
    intervalBeforeQ16,
    intervalAfterQ16,
  };
}

/**
 * Relativistic velocity composition in units where c = 1 (Q16.16):
 *   v12 = (v1 + v2) / (1 + v1 * v2)
 * Derived from tanh(eta1 + eta2).
 */
export function composeVelocitiesQ16(v1Q16, v2Q16) {
  const num = BigInt(v1Q16) + BigInt(v2Q16);
  const prod = (BigInt(v1Q16) * BigInt(v2Q16)) >> 16n;
  const den = BigInt(Q16_ONE) + prod;
  if (den === 0n) return 0;
  return Number((num << 16n) / den);
}

/** Classify a 1+1D interval (ct, x) against the null light-cone rails ct = +-x. */
export function classifyCausalRail(ctQ16, xQ16, toleranceQ16 = 256) {
  const q = subQ16(mulQ16(ctQ16, ctQ16), mulQ16(xQ16, xQ16));
  if (Math.abs(q) <= toleranceQ16) return "null-light-cone";
  return q > 0 ? "timelike-interior" : "spacelike-exterior";
}
