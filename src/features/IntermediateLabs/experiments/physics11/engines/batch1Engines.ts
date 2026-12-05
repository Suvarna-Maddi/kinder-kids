// experiments/physics11/engines/batch1Engines.ts
// Pure scientific simulation engines for Batch 1 (Experiments 2, 3, and 4)
// Strictly aligned with NCERT Class 11 Physics Lab Manual (kelm102.pdf, pp. 11-32).

// =============================================================================
// EXPERIMENT 2 (E2): MICROMETER SCREW GAUGE
// =============================================================================
export interface ScrewGaugeConfig {
  pitchMm: number; // 1.0 mm or 0.5 mm
  circularDivisions: number; // 100 or 50
}

export interface ScrewGaugeReading {
  leastCountMm: number;
  physicalMm: number;
  zeroErrorMm: number;
  zeroCorrectionMm: number;
  psrMm: number; // Pitch Scale Reading (Linear Scale Reading)
  csrDiv: number; // Circular Scale Division coinciding with reference line
  csrMm: number;
  observedMm: number;
  correctedMm: number;
}

export const E2_SPECIMENS = [
  { id: "wire", name: "Constantan Wire (Diameter)", baseMm: 0.72, offsetsMm: [0, 0.01, -0.01], areaCm2: null },
  { id: "sheet", name: "Glass Slide / Metallic Sheet (Thickness)", baseMm: 1.46, offsetsMm: [0, -0.01, 0.01], areaCm2: null },
  { id: "lamina", name: "Irregular Brass Lamina (Area = 14.80 cm²)", baseMm: 1.24, offsetsMm: [0, 0.01, -0.01], areaCm2: 14.8 },
] as const;

export function computeScrewGaugeReading(
  physicalMm: number,
  config: ScrewGaugeConfig,
  zeroErrorDivs: number
): ScrewGaugeReading {
  const lcMm = Number((config.pitchMm / config.circularDivisions).toFixed(5));
  const clamped = Math.max(0, Math.min(25, physicalMm));
  const physSteps = Math.round(clamped / lcMm);
  const quantPhys = Number((physSteps * lcMm).toFixed(4));
  const zeroErrorMm = Number((zeroErrorDivs * lcMm).toFixed(4));
  const zeroCorrectionMm = Number((-zeroErrorMm).toFixed(4));

  const obsSteps = physSteps + zeroErrorDivs;
  const N = config.circularDivisions;
  const fullPitches = Math.floor(obsSteps / N);
  const csrDiv = obsSteps - fullPitches * N;
  const psrMm = Number((fullPitches * config.pitchMm).toFixed(4));
  const csrMm = Number((csrDiv * lcMm).toFixed(4));
  const observedMm = Number((psrMm + csrMm).toFixed(4));
  const correctedMm = Number((observedMm + zeroCorrectionMm).toFixed(4));

  return {
    leastCountMm: lcMm,
    physicalMm: quantPhys,
    zeroErrorMm,
    zeroCorrectionMm,
    psrMm,
    csrDiv,
    csrMm,
    observedMm,
    correctedMm,
  };
}

export function computeLaminaVolumeCm3(areaCm2: number, meanThicknessMm: number): number {
  const thicknessCm = meanThicknessMm / 10;
  return Number((areaCm2 * thicknessCm).toFixed(4));
}

// =============================================================================
// EXPERIMENT 3 (E3): SPHEROMETER (RADIUS OF CURVATURE)
// =============================================================================
export interface SpherometerSurface {
  id: "plane" | "convex_18" | "convex_25" | "concave_20";
  name: string;
  type: "plane" | "convex" | "concave";
  trueRadiusCm: number | null; // null for plane glass plate
}

export const E3_SURFACES: SpherometerSurface[] = [
  { id: "plane", name: "Plane Glass Plate (Reference h₀)", type: "plane", trueRadiusCm: null },
  { id: "convex_18", name: "Convex Spherical Watch Glass (R ≈ 18.5 cm)", type: "convex", trueRadiusCm: 18.5 },
  { id: "convex_25", name: "Convex Optical Lens Surface (R ≈ 25.0 cm)", type: "convex", trueRadiusCm: 25.0 },
  { id: "concave_20", name: "Concave Spherical Mirror (R ≈ 20.0 cm)", type: "concave", trueRadiusCm: 20.0 },
];

/** Exact sagitta h (cm) of a sphere of radius R (cm) across equilateral legs of side l (cm):
 *  Circumradius of equilateral triangle a = l / sqrt(3), so a² = l²/3.
 *  Exact geometry: R = l²/(6h) + h/2  <=>  h = R - sqrt(R² - l²/3).
 */
export function computeTrueSagittaCm(radiusCm: number, legSpacingCm: number): number {
  const aSq = (legSpacingCm * legSpacingCm) / 3;
  return Number((radiusCm - Math.sqrt(Math.max(0.0001, radiusCm * radiusCm - aSq))).toFixed(4));
}

/** NCERT E3 Formula: R = l² / (6h) + h / 2 */
export function computeRadiusOfCurvatureCm(legSpacingCm: number, sagittaHCm: number): number {
  const h = Math.abs(sagittaHCm);
  if (h < 1e-6) return Infinity;
  return Number(((legSpacingCm * legSpacingCm) / (6 * h) + h / 2).toFixed(3));
}

export function computeSpherometerDial(heightMm: number, pitchMm = 1.0, divisions = 100) {
  const lcMm = pitchMm / divisions;
  const totalSteps = Math.round(heightMm / lcMm);
  const fullRotations = Math.floor(totalSteps / divisions);
  const circularDiv = ((totalSteps % divisions) + divisions) % divisions;
  return {
    lcMm: Number(lcMm.toFixed(4)),
    pitchScaleMm: Number((fullRotations * pitchMm).toFixed(3)),
    circularDiv,
    readingMm: Number((totalSteps * lcMm).toFixed(3)),
  };
}

// =============================================================================
// EXPERIMENT 4 (E4): PHYSICAL BEAM BALANCE
// =============================================================================
export const E4_OBJECTS = [
  { id: "brass_cyl", name: "Unknown Object 1: Machined Brass Cylinder", trueMassG: 43.6, color: "#d4a843" },
  { id: "wooden_cube", name: "Unknown Object 2: Teak Wooden Block", trueMassG: 27.4, color: "#9c6644" },
] as const;

export const E4_WEIGHT_BOX_G = [50, 20, 10, 5, 2, 1, 0.5, 0.2, 0.1] as const;

export interface BalancePhysicsState {
  objectMassG: number;
  standardMassG: number;
  netDiffG: number; // positive => left pan heavier
  restingPointDiv: number; // 10.0 is exact center on 0..20 ivory scale
  leftTurningPoint: number;
  rightTurningPoint: number;
  tiltAngleRad: number; // visual beam tilt
  isBalanced: boolean;
}

export function computeBeamBalanceState(
  objectMassG: number,
  standardMassG: number,
  isArrested: boolean
): BalancePhysicsState {
  const netDiffG = Number((objectMassG - standardMassG).toFixed(3));
  // Sensitivity: 10 mg (0.01 g) shifts resting point by ~0.5 div, saturating at ±9.5 div
  const rawShift = Math.max(-9.5, Math.min(9.5, netDiffG * 4.5));
  const restingPointDiv = Number((10 - rawShift).toFixed(2));
  const swingAmp = isArrested ? 0 : Math.min(3.0, Math.max(0.6, 2.2 - Math.abs(rawShift) * 0.15));
  const leftTurningPoint = Number(Math.max(0, restingPointDiv - swingAmp).toFixed(1));
  const rightTurningPoint = Number(Math.min(20, restingPointDiv + swingAmp).toFixed(1));
  const tiltAngleRad = isArrested ? 0 : Math.max(-0.22, Math.min(0.22, netDiffG * 0.08));
  const isBalanced = !isArrested && Math.abs(netDiffG) <= 0.105;

  return {
    objectMassG,
    standardMassG: Number(standardMassG.toFixed(2)),
    netDiffG,
    restingPointDiv,
    leftTurningPoint,
    rightTurningPoint,
    tiltAngleRad,
    isBalanced,
  };
}
