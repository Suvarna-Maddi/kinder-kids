// experiments/physics12/engines/opticsEngines.ts
// Pure, deterministic scientific engines for NCERT Class 12 Physics Experiments E9–E15
// (Ray Optics: Concave/Convex Mirrors, Convex/Concave Lenses, Glass Prism, Glass Slab, Liquid Refractive Index).

// =============================================================================
// E9: CONCAVE MIRROR (1/v + 1/u = 1/f)
// =============================================================================
export const E9_TRUE_F_CM = 15.0; // Focal length magnitude 15.0 cm (sign convention f = -15 cm)

export function computeConcaveMirrorImage(uMagCm: number, fMagCm = E9_TRUE_F_CM) {
  // Using magnitude u > f for real inverted image: 1/v = 1/f - 1/u => v = u*f / (u - f)
  if (uMagCm <= fMagCm + 1.0) {
    return { realImage: false, uCm: -uMagCm, vCm: 0, vMagCm: 0, invU: 0, invV: 0, fComputedCm: fMagCm };
  }
  const vMagCm = (uMagCm * fMagCm) / (uMagCm - fMagCm);
  return {
    realImage: true,
    uCm: Number((-uMagCm).toFixed(2)),
    vCm: Number((-vMagCm).toFixed(2)),
    vMagCm: Number(vMagCm.toFixed(2)),
    invU: Number((1 / uMagCm).toFixed(4)),
    invV: Number((1 / vMagCm).toFixed(4)),
    fComputedCm: Number(((uMagCm * vMagCm) / (uMagCm + vMagCm)).toFixed(2)),
  };
}

// =============================================================================
// E10: CONVEX LENS (1/v - 1/u = 1/f => with magnitudes 1/v + 1/u = 1/f)
// =============================================================================
export const E10_TRUE_F_CM = 15.0; // +15.0 cm

export function computeConvexLensImage(uMagCm: number, fCm = E10_TRUE_F_CM) {
  if (uMagCm <= fCm + 1.0) {
    return { realImage: false, uCm: -uMagCm, vCm: 0, invU: 0, invV: 0, fComputedCm: fCm };
  }
  const vCm = (uMagCm * fCm) / (uMagCm - fCm);
  return {
    realImage: true,
    uCm: Number((-uMagCm).toFixed(2)),
    vCm: Number(vCm.toFixed(2)),
    invU: Number((1 / uMagCm).toFixed(4)),
    invV: Number((1 / vCm).toFixed(4)),
    fComputedCm: Number(((uMagCm * vCm) / (uMagCm + vCm)).toFixed(2)),
  };
}

// =============================================================================
// E11: CONVEX MIRROR FOCAL LENGTH USING A CONVEX LENS (f = R / 2)
// =============================================================================
export const E11_CONVEX_MIRROR_TRUE_F_CM = 12.0; // R = 24.0 cm

export function computeConvexMirrorViaLens(
  objectPosCm: number,
  lensPosCm: number,
  lensFocalCm = 15.0,
  mirrorTrueFCm = E11_CONVEX_MIRROR_TRUE_F_CM
) {
  const u = lensPosCm - objectPosCm;
  if (u <= lensFocalCm + 2) return { valid: false, imageWithoutMirrorCm: 0, mirrorCoincidePosCm: 0, radiusRCm: 0, focalCm: 0 };
  const v = (u * lensFocalCm) / (u - lensFocalCm);
  const imageWithoutMirrorCm = lensPosCm + v; // Position C where real image forms without mirror
  const trueR = 2 * mirrorTrueFCm;
  // Rays retrace path when Convex Mirror pole M is placed at distance R before C: M = C - R!
  const mirrorCoincidePosCm = imageWithoutMirrorCm - trueR;
  if (mirrorCoincidePosCm <= lensPosCm + 2) {
    return { valid: false, imageWithoutMirrorCm, mirrorCoincidePosCm, radiusRCm: 0, focalCm: 0 };
  }
  return {
    valid: true,
    imageWithoutMirrorCm: Number(imageWithoutMirrorCm.toFixed(2)),
    mirrorCoincidePosCm: Number(mirrorCoincidePosCm.toFixed(2)),
    radiusRCm: Number(trueR.toFixed(2)),
    focalCm: Number((trueR / 2).toFixed(2)),
  };
}

// =============================================================================
// E12: CONCAVE LENS FOCAL LENGTH USING A CONVEX LENS (1/f = 1/v - 1/u)
// =============================================================================
export const E12_CONCAVE_LENS_TRUE_F_CM = -20.0;

export function computeConcaveLensViaConvex(
  virtualObjectDistUCm: number, // Positive distance u = I1 - L2 (in front of concave lens, along ray direction)
  trueFCm = E12_CONCAVE_LENS_TRUE_F_CM
) {
  // Lens formula: 1/v - 1/u = 1/f  =>  1/v = 1/u + 1/f  (requires u < |f| for real shifted image I2!)
  const fAbs = Math.abs(trueFCm);
  if (virtualObjectDistUCm >= fAbs - 1.0 || virtualObjectDistUCm <= 2.0) {
    return { valid: false, uCm: virtualObjectDistUCm, vCm: 0, fComputedCm: 0 };
  }
  const vCm = 1 / (1 / virtualObjectDistUCm + 1 / trueFCm);
  const fComputedCm = (virtualObjectDistUCm * vCm) / (virtualObjectDistUCm - vCm);
  return {
    valid: true,
    uCm: Number(virtualObjectDistUCm.toFixed(2)),
    vCm: Number(vCm.toFixed(2)),
    fComputedCm: Number(fComputedCm.toFixed(2)),
  };
}

// =============================================================================
// E13: GLASS PRISM — ANGLE OF MINIMUM DEVIATION (i vs δ) & REFRACTIVE INDEX
// =============================================================================
export const E13_PRISM_ANGLE_A_DEG = 60.0;
export const E13_PRISMS = [
  { id: "crown", name: "Crown Glass Prism (n = 1.52, A = 60°)", trueN: 1.52 },
  { id: "flint", name: "Flint Glass Prism (n = 1.62, A = 60°)", trueN: 1.62 },
] as const;

export function computePrismDeviation(incidenceDeg: number, trueN: number, prismADeg = E13_PRISM_ANGLE_A_DEG) {
  const iRad = (incidenceDeg * Math.PI) / 180;
  const aRad = (prismADeg * Math.PI) / 180;
  const sinR1 = Math.sin(iRad) / trueN;
  if (Math.abs(sinR1) >= 1) return { valid: false, r1Deg: 0, r2Deg: 0, eDeg: 0, deviationDeg: 0 };
  const r1Rad = Math.asin(sinR1);
  const r2Rad = aRad - r1Rad;
  const sinE = trueN * Math.sin(r2Rad);
  if (Math.abs(sinE) >= 1) return { valid: false, r1Deg: 0, r2Deg: 0, eDeg: 0, deviationDeg: 0 };
  const eRad = Math.asin(sinE);
  const eDeg = (eRad * 180) / Math.PI;
  const deviationDeg = incidenceDeg + eDeg - prismADeg;
  return {
    valid: true,
    r1Deg: Number(((r1Rad * 180) / Math.PI).toFixed(2)),
    r2Deg: Number(((r2Rad * 180) / Math.PI).toFixed(2)),
    eDeg: Number(eDeg.toFixed(2)),
    deviationDeg: Number(deviationDeg.toFixed(2)),
  };
}

export function computePrismRefractiveIndex(deltaMinDeg: number, prismADeg = E13_PRISM_ANGLE_A_DEG): number {
  const num = Math.sin((((prismADeg + deltaMinDeg) / 2) * Math.PI) / 180);
  const den = Math.sin(((prismADeg / 2) * Math.PI) / 180);
  return Number((num / den).toFixed(4));
}

// =============================================================================
// E14: GLASS SLAB REFRACTIVE INDEX USING A TRAVELLING MICROSCOPE
// =============================================================================
export const E14_SLABS = [
  { id: "crown_slab", name: "Crown Glass Slab (t = 1.80 cm, n = 1.52)", thicknessCm: 1.8, trueN: 1.52 },
  { id: "flint_slab", name: "Flint Glass Slab (t = 1.50 cm, n = 1.62)", thicknessCm: 1.5, trueN: 1.62 },
] as const;

export function computeGlassSlabMicroscopeReadings(thicknessCm: number, trueN: number, r1BaseCm = 1.2) {
  // R1 = cross mark on paper without slab
  // R2 = apparent raised cross mark seen through slab = R1 + t*(1 - 1/n)
  // R3 = lycopodium powder on top surface of slab = R1 + t
  const r1 = r1BaseCm;
  const apparentShift = thicknessCm * (1 - 1 / trueN);
  const r2 = r1 + apparentShift;
  const r3 = r1 + thicknessCm;
  const realDepth = r3 - r1;
  const apparentDepth = r3 - r2;
  return {
    r1Cm: Number(r1.toFixed(3)),
    r2Cm: Number(r2.toFixed(3)),
    r3Cm: Number(r3.toFixed(3)),
    realDepthCm: Number(realDepth.toFixed(3)),
    apparentDepthCm: Number(apparentDepth.toFixed(3)),
    refractiveIndex: Number((realDepth / apparentDepth).toFixed(3)),
  };
}

// =============================================================================
// E15: REFRACTIVE INDEX OF A LIQUID (WATER) USING (i) CONCAVE MIRROR & (ii) CONVEX LENS + PLANE MIRROR
// =============================================================================
export const E15_LIQUIDS = [
  { id: "water", name: "Pure Water (True n = 1.333)", trueN: 1.333, color: "#38bdf8" },
  { id: "glycerine", name: "Glycerine (True n = 1.473)", trueN: 1.473, color: "#fde68a" },
] as const;

export function computeLiquidRefractiveIndexMethods(trueN: number, mirrorRCm = 30.0, lensFCm = 20.0) {
  // Part (i) Concave Mirror: without liquid pin coincides at R; with liquid coincides at R' = R / n => n = R / R'
  const rApparentCm = mirrorRCm / trueN;

  // Part (ii) Convex Lens (equiconvex glass n_g = 1.50, R_lens = f_g = 20 cm) on Plane Mirror:
  // Liquid forms plano-concave lens of focal length f_l: 1/f_l = -(n - 1)/R_lens
  // Combined focal length F: 1/F = 1/f_g + 1/f_l  =>  f_l = (F * f_g) / (f_g - F)  (negative)
  // And n = 1 + R_lens / |f_l|
  const rLensCm = lensFCm; // For equiconvex n_g = 1.5: 1/f = (1.5 - 1)*(2/R) = 1/R => R = f_g
  const invFl = -(trueN - 1) / rLensCm;
  const invFComb = 1 / lensFCm + invFl;
  const fCombinedCm = 1 / invFComb;
  const fLiquidCm = (fCombinedCm * lensFCm) / (lensFCm - fCombinedCm);
  const nFromLens = 1 + rLensCm / Math.abs(fLiquidCm);

  return {
    mirrorRCm,
    rApparentCm: Number(rApparentCm.toFixed(2)),
    nFromMirror: Number((mirrorRCm / rApparentCm).toFixed(3)),
    lensFCm,
    rLensCm,
    fCombinedCm: Number(fCombinedCm.toFixed(2)),
    fLiquidCm: Number(fLiquidCm.toFixed(2)),
    nFromLens: Number(nFromLens.toFixed(3)),
  };
}
