// experiments/physics11/engines/batch3Engines.ts
// Pure scientific simulation engines for Batch 3 (Experiments 9, 10, 11, and 12)
// Strictly aligned with NCERT Class 11 Physics Lab Manual (kelm104.pdf E9, kelm105.pdf E10, kelm106.pdf E11-E12).

export const G_STD = 9.8; // m/s²

// =============================================================================
// EXPERIMENT 9 (E9): YOUNG'S MODULUS BY SEARLE'S APPARATUS
// =============================================================================
export const E9_WIRES = [
  { id: "steel", name: "Steel Wire (Y ≈ 2.00 × 10¹¹ N/m²)", yTrue: 2.0e11, color: "#94a3b8" },
  { id: "copper", name: "Copper Wire (Y ≈ 1.15 × 10¹¹ N/m²)", yTrue: 1.15e11, color: "#c87544" },
  { id: "brass", name: "Brass Wire (Y ≈ 1.00 × 10¹¹ N/m²)", yTrue: 1.0e11, color: "#d4a843" },
] as const;

export const E9_WIRE_LENGTH_M = 2.5; // 250 cm
export const E9_WIRE_RADIUS_MM = 0.4; // 0.40 mm

export function computeSearleExtensionMm(
  loadKg: number,
  yTrue: number,
  lengthM = E9_WIRE_LENGTH_M,
  radiusMm = E9_WIRE_RADIUS_MM
): { forceN: number; areaM2: number; extensionMm: number } {
  const rM = radiusMm / 1000;
  const areaM2 = Math.PI * rM * rM;
  const forceN = loadKg * G_STD;
  const extM = (forceN * lengthM) / (areaM2 * yTrue);
  return {
    forceN: Number(forceN.toFixed(3)),
    areaM2,
    extensionMm: Number((extM * 1000).toFixed(3)),
  };
}

/** From slope of Extension l (mm) vs Force Mg (N): slope = Δl_mm / ΔF => Y = L / (π r² × slope_m/N) */
export function computeYoungsModulusFromSlope(
  slopeMmPerN: number,
  lengthM = E9_WIRE_LENGTH_M,
  radiusMm = E9_WIRE_RADIUS_MM
): number {
  if (slopeMmPerN <= 1e-9) return 0;
  const rM = radiusMm / 1000;
  const areaM2 = Math.PI * rM * rM;
  const slopeMPerN = slopeMmPerN / 1000;
  return lengthM / (areaM2 * slopeMPerN);
}

// =============================================================================
// EXPERIMENT 10 (E10): HELICAL SPRING — FORCE CONSTANT & EFFECTIVE MASS
// =============================================================================
export const E10_TRUE_K = 18.5; // N/m
export const E10_TRUE_EFFECTIVE_MASS_KG = 0.025; // 25 g (= M_spring / 3 for 75 g spring)

export function computeSpringOscillation(
  loadMassG: number,
  k = E10_TRUE_K,
  mEffKg = E10_TRUE_EFFECTIVE_MASS_KG
): {
  loadKg: number;
  staticStretchCm: number;
  periodS: number;
  periodSqS2: number;
  time20S: number;
} {
  const mKg = loadMassG / 1000;
  const staticStretchCm = ((mKg * G_STD) / k) * 100;
  const T = 2 * Math.PI * Math.sqrt((mKg + mEffKg) / k);
  return {
    loadKg: Number(mKg.toFixed(4)),
    staticStretchCm: Number(staticStretchCm.toFixed(2)),
    periodS: Number(T.toFixed(4)),
    periodSqS2: Number((T * T).toFixed(4)),
    time20S: Number((20 * T).toFixed(2)),
  };
}

/** From T² (s²) vs m (kg) straight line:
 *  T² = (4π² / K) m + (4π² / K) m'
 *  => K = 4π² / slope,  m' = -xIntercept = yIntercept / slope
 */
export function computeSpringFromRegression(slope: number, yIntercept: number): {
  forceConstantK: number;
  effectiveMassKg: number;
  effectiveMassG: number;
} {
  const K = slope > 1e-6 ? (4 * Math.PI * Math.PI) / slope : E10_TRUE_K;
  const mEffKg = slope > 1e-6 ? Math.max(0, yIntercept / slope) : E10_TRUE_EFFECTIVE_MASS_KG;
  return {
    forceConstantK: Number(K.toFixed(2)),
    effectiveMassKg: Number(mEffKg.toFixed(4)),
    effectiveMassG: Number((mEffKg * 1000).toFixed(1)),
  };
}

// =============================================================================
// EXPERIMENT 11 (E11): BOYLE'S LAW (P vs V and P vs 1/V)
// =============================================================================
export const E11_ATM_H_CMHG = 76.0; // Atmospheric pressure H = 76.0 cm of Hg
export const E11_PV_CONSTANT = 76.0 * 18.0; // 1368 cmHg·cm³ (at h=0, trapped air column = 18.0 cm³)

export function computeBoylesState(mercuryDiffHCm: number): {
  hCm: number;
  pressureCmHg: number;
  volumeCm3: number;
  invVolume: number;
  pvProduct: number;
} {
  // hCm in [-32, +44]: positive means reservoir B is ABOVE meniscus A (higher pressure)
  const clampedH = Math.max(-32, Math.min(44, mercuryDiffHCm));
  const P = E11_ATM_H_CMHG + clampedH;
  const V = E11_PV_CONSTANT / P;
  return {
    hCm: Number(clampedH.toFixed(1)),
    pressureCmHg: Number(P.toFixed(2)),
    volumeCm3: Number(V.toFixed(3)),
    invVolume: Number((1 / V).toFixed(4)),
    pvProduct: Number((P * V).toFixed(1)),
  };
}

// =============================================================================
// EXPERIMENT 12 (E12): SURFACE TENSION OF WATER BY CAPILLARY RISE METHOD
// =============================================================================
export const E12_WATER_RHO = 1000; // kg/m³
export const E12_TRUE_S = 0.0728; // N/m (pure water at 20 °C)

export const E12_TUBES = [
  { id: "tube1", name: "Fine Capillary Tube 1 (r = 0.35 mm)", radiusMm: 0.35 },
  { id: "tube2", name: "Medium Capillary Tube 2 (r = 0.50 mm)", radiusMm: 0.5 },
  { id: "tube3", name: "Wide Capillary Tube 3 (r = 0.70 mm)", radiusMm: 0.7 },
] as const;

export function computeCapillaryRise(radiusMm: number, surfaceTension = E12_TRUE_S): {
  radiusMm: number;
  radiusM: number;
  diameterMm: number;
  riseHeightCm: number;
  riseHeightM: number;
} {
  const rM = radiusMm / 1000;
  // Exact NCERT relation: S = r (h + r/3) rho g / 2  =>  h = 2S / (r rho g) - r/3
  const hM = (2 * surfaceTension) / (rM * E12_WATER_RHO * G_STD) - rM / 3;
  return {
    radiusMm,
    radiusM: rM,
    diameterMm: Number((2 * radiusMm).toFixed(3)),
    riseHeightCm: Number((hM * 100).toFixed(3)),
    riseHeightM: Number(hM.toFixed(5)),
  };
}

/** NCERT E12 Formula: S = r (h + r/3) rho g / 2 */
export function computeSurfaceTensionFromMeasurements(radiusMm: number, riseHeightCm: number): number {
  const rM = radiusMm / 1000;
  const hM = riseHeightCm / 100;
  return Number(((rM * (hM + rM / 3) * E12_WATER_RHO * G_STD) / 2).toFixed(5));
}
