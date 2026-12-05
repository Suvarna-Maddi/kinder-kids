// experiments/VernierCallipers/vernierEngine.ts
// Pure, UI-independent scientific measurement engine for Vernier Callipers.
// Strictly implements NCERT Class 11 Physics Lab Manual (kelm102.pdf, Experiment 1)
// with configurable Main Scale Division (MSD), Vernier Scale Divisions (N), and Zero Error.

export type MeasurementMode = "external" | "internal" | "depth";

export type ZeroErrorPresetId =
  | "none"
  | "pos_3"
  | "pos_5"
  | "neg_3"
  | "neg_5";

export type CaliperPartId =
  | "main_scale"
  | "vernier_scale"
  | "fixed_jaw"
  | "movable_jaw"
  | "external_jaws"
  | "internal_jaws"
  | "depth_rod"
  | "locking_screw"
  | "thumb_knob";

export interface VernierInstrumentConfig {
  id: string;
  label: string;
  msdMm: number; // Value of 1 Main Scale Division in mm (default 1.0 mm = 0.1 cm)
  vernierDivisions: number; // Total divisions N on Vernier Scale (default 10)
  maxRangeMm: number; // Maximum jaw opening in mm (default 100 mm = 10 cm)
}

export const VERNIER_INSTRUMENT_PRESETS: VernierInstrumentConfig[] = [
  {
    id: "ncert-standard-10",
    label: "Standard Lab (10 VSD = 9 MSD, LC = 0.01 cm)",
    msdMm: 1,
    vernierDivisions: 10,
    maxRangeMm: 100,
  },
  {
    id: "precision-20",
    label: "Precision Barometer Scale (20 VSD = 19 MSD, LC = 0.005 cm)",
    msdMm: 1,
    vernierDivisions: 20,
    maxRangeMm: 100,
  },
  {
    id: "fine-50",
    label: "Fine Workshop Caliper (50 VSD = 49 MSD, LC = 0.002 cm)",
    msdMm: 1,
    vernierDivisions: 50,
    maxRangeMm: 100,
  },
];

export interface ZeroErrorPreset {
  id: ZeroErrorPresetId;
  label: string;
  type: "none" | "positive" | "negative";
  divisionsOffset: number; // Signed offset in units of Least Count (+k right, -k left)
  description: string;
}

export const ZERO_ERROR_PRESETS: ZeroErrorPreset[] = [
  {
    id: "none",
    label: "No Zero Error (0)",
    type: "none",
    divisionsOffset: 0,
    description: "Vernier zero coincides perfectly with Main Scale zero when jaws are closed.",
  },
  {
    id: "pos_3",
    label: "Positive (+3 × LC)",
    type: "positive",
    divisionsOffset: 3,
    description: "Vernier zero lies to the RIGHT of Main Scale zero; 3rd division coincides.",
  },
  {
    id: "pos_5",
    label: "Positive (+5 × LC — NCERT Fig. E1.2 ii)",
    type: "positive",
    divisionsOffset: 5,
    description: "Vernier zero lies to the RIGHT of Main Scale zero; 5th division coincides.",
  },
  {
    id: "neg_3",
    label: "Negative (−3 × LC)",
    type: "negative",
    divisionsOffset: -3,
    description: "Vernier zero lies to the LEFT of Main Scale zero; (N − 3)th division coincides.",
  },
  {
    id: "neg_5",
    label: "Negative (−5 × LC — NCERT Fig. E1.2 iii)",
    type: "negative",
    divisionsOffset: -5,
    description: "Vernier zero lies to the LEFT of Main Scale zero; (N − 5)th division coincides.",
  },
];

export type SpecimenId =
  | "pendulum_bob"
  | "metal_cylinder"
  | "rect_block"
  | "glass_beaker"
  | "copper_calorimeter";

export type DimensionKey =
  | "diameter"
  | "length"
  | "breadth"
  | "height"
  | "internal_diameter"
  | "internal_depth";

export interface SpecimenObject {
  id: SpecimenId;
  name: string;
  shortName: string;
  material: string;
  supportedModes: MeasurementMode[];
  shape: "sphere" | "cylinder" | "block" | "hollow_cylinder";
  colorHex: string;
  metalness: number;
  roughness: number;
  transparent?: boolean;
  massGrams?: number; // Known mass for rectangular block density calculation
  dimensionsMm: Partial<Record<DimensionKey, number>>;
  // Slight authentic surface variation across 3 orientations (0°, 60°, 120°) in mm
  orientationOffsetsMm: [number, number, number];
  description: string;
}

export const LAB_SPECIMENS: SpecimenObject[] = [
  {
    id: "pendulum_bob",
    name: "Brass Spherical Pendulum Bob",
    shortName: "Pendulum Bob",
    material: "Polished Brass",
    supportedModes: ["external"],
    shape: "sphere",
    colorHex: "#d4a843",
    metalness: 0.85,
    roughness: 0.22,
    dimensionsMm: { diameter: 24.4 },
    orientationOffsetsMm: [0, 0.1, -0.1],
    description: "Machined spherical brass bob (~2.44 cm diameter) for external jaw measurement.",
  },
  {
    id: "metal_cylinder",
    name: "Machined Steel Cylinder",
    shortName: "Metal Cylinder",
    material: "Stainless Steel",
    supportedModes: ["external"],
    shape: "cylinder",
    colorHex: "#8d99ae",
    metalness: 0.88,
    roughness: 0.25,
    dimensionsMm: { diameter: 18.6, height: 38.2 },
    orientationOffsetsMm: [0, -0.1, 0.1],
    description: "Precision machined solid cylinder (~1.86 cm diameter, 3.82 cm length).",
  },
  {
    id: "rect_block",
    name: "Rectangular Steel Block (m = 136.5 g)",
    shortName: "Rectangular Block",
    material: "Machined Mild Steel",
    supportedModes: ["external"],
    shape: "block",
    colorHex: "#5c6b73",
    metalness: 0.82,
    roughness: 0.3,
    massGrams: 136.5, // True V = 4.23 * 2.68 * 1.54 = 17.458 cm³ => true density ≈ 7.82 g/cm³ = 7820 kg/m³
    dimensionsMm: { length: 42.3, breadth: 26.8, height: 15.4 },
    orientationOffsetsMm: [0, 0.1, -0.1],
    description: "Regular rectangular block of known mass 136.5 g for density determination (ρ = m / l·b·h).",
  },
  {
    id: "glass_beaker",
    name: "Borosilicate Glass Beaker (50 mL)",
    shortName: "Glass Beaker",
    material: "Borosilicate Glass",
    supportedModes: ["internal", "depth"],
    shape: "hollow_cylinder",
    colorHex: "#a5d8ff",
    metalness: 0.1,
    roughness: 0.08,
    transparent: true,
    dimensionsMm: { internal_diameter: 34.6, internal_depth: 52.4 },
    orientationOffsetsMm: [0, 0.1, -0.1],
    description: "Transparent cylindrical glass beaker for internal jaw diameter (D') and depth rod (h') measurements.",
  },
  {
    id: "copper_calorimeter",
    name: "Copper Calorimeter Vessel",
    shortName: "Calorimeter",
    material: "Spun Copper",
    supportedModes: ["internal", "depth"],
    shape: "hollow_cylinder",
    colorHex: "#c87544",
    metalness: 0.84,
    roughness: 0.24,
    transparent: false,
    dimensionsMm: { internal_diameter: 28.8, internal_depth: 44.2 },
    orientationOffsetsMm: [0, -0.1, 0.1],
    description: "Standard laboratory copper calorimeter for internal volume calculation V = π(D'/2)²h'.",
  },
];

export interface VernierReadingBreakdown {
  leastCountMm: number;
  leastCountCm: number;
  vsdMm: number;
  physicalJawMm: number;
  physicalJawCm: number;
  zeroErrorDivs: number;
  zeroErrorMm: number;
  zeroErrorCm: number;
  zeroCorrectionMm: number;
  zeroCorrectionCm: number;
  // Scale geometry at closed jaws (physicalJawMm === 0)
  zeroCoincidingDiv: number;
  // Live reading at current physicalJawMm
  msrMm: number;
  msrCm: number;
  coincidingDiv: number; // Exact Vernier tick 0..N-1 that aligns with a Main Scale tick
  alignedMainScaleMm: number; // Exact Main Scale mark (in mm) where the coincidence occurs
  vsrMm: number;
  vsrCm: number;
  observedMm: number;
  observedCm: number;
  correctedMm: number;
  correctedCm: number;
}

export interface ObservationTrial {
  id: string;
  tableCategory: "external_body" | "rect_block" | "hollow_vessel";
  specimenId: SpecimenId;
  specimenName: string;
  mode: MeasurementMode;
  dimensionKey: DimensionKey;
  dimensionLabel: string;
  orientationIndex: number;
  leastCountCm: number;
  zeroErrorCm: number;
  zeroCorrectionCm: number;
  msrCm: number;
  coincidingDiv: number;
  vsrCm: number;
  observedCm: number;
  correctedCm: number;
  enteredByStudent: boolean;
  isStudentEntryValid?: boolean;
  recordedAt: string;
}

export interface StudentReadingSubmission {
  leastCountCm: number;
  msrCm: number;
  coincidingDiv: number;
  vsrCm: number;
  observedCm: number;
  zeroCorrectionCm: number;
  correctedCm: number;
}

export interface ReadingValidationResult {
  allCorrect: boolean;
  checks: {
    field: keyof StudentReadingSubmission;
    label: string;
    expected: number;
    actual: number;
    passed: boolean;
    hint: string;
  }[];
}

// Precision rounding helper (avoids IEEE-754 display artifacts like 2.4400000000000004)
export function roundTo(value: number, decimals: number): number {
  const factor = Math.pow(10, decimals);
  return Math.round((value + Number.EPSILON) * factor) / factor;
}

export function getDecimalPlacesForLC(leastCountCm: number): number {
  if (leastCountCm >= 0.01) return 2;
  if (leastCountCm >= 0.001) return 3;
  return 4;
}

export function formatCm(value: number, leastCountCm = 0.01): string {
  const dp = getDecimalPlacesForLC(leastCountCm);
  return roundTo(value, dp).toFixed(dp);
}

export function formatSignedCm(value: number, leastCountCm = 0.01): string {
  const dp = getDecimalPlacesForLC(leastCountCm);
  const rounded = roundTo(value, dp);
  if (Math.abs(rounded) < Math.pow(10, -dp - 1)) return (0).toFixed(dp);
  return `${rounded > 0 ? "+" : "−"}${Math.abs(rounded).toFixed(dp)}`;
}

/**
 * Computes Least Count (Vernier Constant) from instrument configuration:
 *   LC = 1 MSD / N  (= 1 MSD - 1 VSD, where N VSD = (N - 1) MSD)
 */
export function computeLeastCount(config: VernierInstrumentConfig): {
  leastCountMm: number;
  leastCountCm: number;
  vsdMm: number;
} {
  const leastCountMm = config.msdMm / config.vernierDivisions;
  const leastCountCm = leastCountMm / 10;
  const vsdMm = config.msdMm - leastCountMm;
  return {
    leastCountMm: roundTo(leastCountMm, 6),
    leastCountCm: roundTo(leastCountCm, 6),
    vsdMm: roundTo(vsdMm, 6),
  };
}

/**
 * Returns the exact true physical target dimension (in mm) for the chosen
 * specimen, mode, dimension, and angular orientation (0, 1, or 2).
 */
export function getSpecimenTargetMm(
  specimenId: SpecimenId,
  dimensionKey: DimensionKey,
  orientationIndex = 0
): number {
  const spec = LAB_SPECIMENS.find((s) => s.id === specimenId);
  if (!spec) return 20;
  const base = spec.dimensionsMm[dimensionKey];
  if (base === undefined) {
    const first = Object.values(spec.dimensionsMm)[0];
    return first ?? 20;
  }
  const offset = spec.orientationOffsetsMm[orientationIndex % 3] ?? 0;
  return roundTo(base + offset, 3);
}

/**
 * Core Vernier Scale Physics Engine.
 * Given physical jaw opening (mm), instrument config, and signed zero error offset (in LC steps):
 *   - Observed scale position = physicalJawMm + zeroErrorMm
 *   - MSR = main scale division immediately to the left of Vernier zero
 *   - Coinciding division = exact Vernier mark aligning with a Main Scale mark
 *   - VSR = coincidingDiv × LC
 *   - Observed Reading = MSR + VSR
 *   - Zero Correction = −Zero Error
 *   - Corrected Reading = Observed Reading + Zero Correction = Observed − Zero Error
 */
export function computeScaleReading(
  physicalJawMm: number,
  config: VernierInstrumentConfig,
  zeroErrorDivs: number
): VernierReadingBreakdown {
  const { leastCountMm, leastCountCm, vsdMm } = computeLeastCount(config);
  const N = config.vernierDivisions;
  const clampedPhysicalMm = Math.max(0, Math.min(config.maxRangeMm, physicalJawMm));

  // Quantize to nearest LC step so scale alignment is exact & deterministic
  const physicalSteps = Math.round(clampedPhysicalMm / leastCountMm);
  const quantizedPhysicalMm = physicalSteps * leastCountMm;

  const zeroErrorMm = zeroErrorDivs * leastCountMm;
  const zeroCorrectionMm = -zeroErrorMm;

  // Coinciding division when jaws are closed (physicalSteps = 0)
  const zeroCoincidingDiv = ((zeroErrorDivs % N) + N) % N;

  // Observed position of Vernier zero mark on Main Scale (in LC steps)
  const observedSteps = physicalSteps + zeroErrorDivs;
  const msrSteps = Math.floor(observedSteps / N);
  const coincidingDiv = observedSteps - msrSteps * N; // Guaranteed integer in [0, N - 1]

  const msrMm = msrSteps * config.msdMm;
  const vsrMm = coincidingDiv * leastCountMm;
  const observedMm = msrMm + vsrMm;
  const correctedMm = observedMm + zeroCorrectionMm;

  // Exact Main Scale coordinate (mm) where coincidingDiv aligns:
  // Vernier tick k sits at: observedMm + k * vsdMm
  // Since observedMm = msrMm + k*LC and vsdMm = MSD - LC:
  //   aligned = msrMm + k*LC + k*(MSD - LC) = msrMm + k*MSD (an EXACT integer Main Scale tick!)
  const alignedMainScaleMm = msrMm + coincidingDiv * config.msdMm;

  return {
    leastCountMm: roundTo(leastCountMm, 6),
    leastCountCm: roundTo(leastCountCm, 6),
    vsdMm: roundTo(vsdMm, 6),
    physicalJawMm: roundTo(quantizedPhysicalMm, 5),
    physicalJawCm: roundTo(quantizedPhysicalMm / 10, 5),
    zeroErrorDivs,
    zeroErrorMm: roundTo(zeroErrorMm, 5),
    zeroErrorCm: roundTo(zeroErrorMm / 10, 5),
    zeroCorrectionMm: roundTo(zeroCorrectionMm, 5),
    zeroCorrectionCm: roundTo(zeroCorrectionMm / 10, 5),
    zeroCoincidingDiv,
    msrMm: roundTo(msrMm, 5),
    msrCm: roundTo(msrMm / 10, 5),
    coincidingDiv,
    alignedMainScaleMm: roundTo(alignedMainScaleMm, 5),
    vsrMm: roundTo(vsrMm, 5),
    vsrCm: roundTo(vsrMm / 10, 5),
    observedMm: roundTo(observedMm, 5),
    observedCm: roundTo(observedMm / 10, 5),
    correctedMm: roundTo(correctedMm, 5),
    correctedCm: roundTo(correctedMm / 10, 5),
  };
}

/**
 * Validates a student's independently calculated reading against the live instrument state.
 * Uses tight floating-point tolerance (half an LC step) so scientific accuracy is enforced.
 */
export function validateStudentReading(
  submission: StudentReadingSubmission,
  expected: VernierReadingBreakdown
): ReadingValidationResult {
  const tolCm = Math.max(expected.leastCountCm * 0.25, 0.0005);

  const checks: ReadingValidationResult["checks"] = [
    {
      field: "leastCountCm",
      label: "Least Count (LC)",
      expected: expected.leastCountCm,
      actual: submission.leastCountCm,
      passed: Math.abs(submission.leastCountCm - expected.leastCountCm) <= 0.0002,
      hint: `LC = 1 MSD / N = ${(expected.leastCountMm * 10) / 10} mm / ${Math.round(
        1 / expected.leastCountMm
      )} = ${expected.leastCountCm} cm.`,
    },
    {
      field: "msrCm",
      label: "Main Scale Reading (MSR)",
      expected: expected.msrCm,
      actual: submission.msrCm,
      passed: Math.abs(submission.msrCm - expected.msrCm) <= tolCm,
      hint: `Look directly to the LEFT of the Vernier zero mark on the Main Scale (${formatCm(
        expected.msrCm,
        expected.leastCountCm
      )} cm).`,
    },
    {
      field: "coincidingDiv",
      label: "Coinciding Vernier Division (n)",
      expected: expected.coincidingDiv,
      actual: submission.coincidingDiv,
      passed: Math.round(submission.coincidingDiv) === expected.coincidingDiv,
      hint: `Find the single Vernier mark aligned straight underneath a Main Scale line (division #${expected.coincidingDiv}).`,
    },
    {
      field: "vsrCm",
      label: "Vernier Scale Reading (VSR = n × LC)",
      expected: expected.vsrCm,
      actual: submission.vsrCm,
      passed: Math.abs(submission.vsrCm - expected.vsrCm) <= tolCm,
      hint: `Multiply coinciding division (${expected.coincidingDiv}) × LC (${expected.leastCountCm} cm) = ${formatCm(
        expected.vsrCm,
        expected.leastCountCm
      )} cm.`,
    },
    {
      field: "observedCm",
      label: "Observed Reading (MSR + VSR)",
      expected: expected.observedCm,
      actual: submission.observedCm,
      passed: Math.abs(submission.observedCm - expected.observedCm) <= tolCm,
      hint: `Add MSR (${formatCm(expected.msrCm, expected.leastCountCm)}) + VSR (${formatCm(
        expected.vsrCm,
        expected.leastCountCm
      )}) = ${formatCm(expected.observedCm, expected.leastCountCm)} cm.`,
    },
    {
      field: "zeroCorrectionCm",
      label: "Zero Correction (−Zero Error)",
      expected: expected.zeroCorrectionCm,
      actual: submission.zeroCorrectionCm,
      passed: Math.abs(submission.zeroCorrectionCm - expected.zeroCorrectionCm) <= tolCm,
      hint: `Zero Correction has the opposite sign of Zero Error (${formatSignedCm(
        expected.zeroErrorCm,
        expected.leastCountCm
      )} cm → correction ${formatSignedCm(expected.zeroCorrectionCm, expected.leastCountCm)} cm).`,
    },
    {
      field: "correctedCm",
      label: "Corrected Final Reading",
      expected: expected.correctedCm,
      actual: submission.correctedCm,
      passed: Math.abs(submission.correctedCm - expected.correctedCm) <= tolCm,
      hint: `Corrected Reading = Observed + Zero Correction = ${formatCm(
        expected.observedCm,
        expected.leastCountCm
      )} + (${formatSignedCm(expected.zeroCorrectionCm, expected.leastCountCm)}) = ${formatCm(
        expected.correctedCm,
        expected.leastCountCm
      )} cm.`,
    },
  ];

  return {
    allCorrect: checks.every((c) => c.passed),
    checks,
  };
}

/**
 * Arithmetic mean helper for recorded observation rows.
 */
export function computeMean(values: number[]): number | null {
  if (values.length === 0) return null;
  const sum = values.reduce((acc, v) => acc + v, 0);
  return sum / values.length;
}

/**
 * Volume of a sphere from corrected mean diameter D (cm):
 *   V = (4/3) π (D/2)³ = (1/6) π D³
 */
export function computeSphereVolume(diameterCm: number): {
  radiusCm: number;
  volumeCm3: number;
  volumeM3: number;
} {
  const radiusCm = diameterCm / 2;
  const volumeCm3 = (4 / 3) * Math.PI * Math.pow(radiusCm, 3);
  return {
    radiusCm: roundTo(radiusCm, 4),
    volumeCm3: roundTo(volumeCm3, 4),
    volumeM3: volumeCm3 * 1e-6,
  };
}

/**
 * Density of rectangular block from mean corrected l, b, h (cm) and known mass m (g):
 *   V = l · b · h (cm³)
 *   ρ = m / V (g/cm³) = (m / V) × 1000 (kg/m³)
 */
export function computeBlockDensity(
  lengthCm: number,
  breadthCm: number,
  heightCm: number,
  massGrams: number
): {
  volumeCm3: number;
  volumeM3: number;
  densityGcm3: number;
  densityKgM3: number;
} {
  const volumeCm3 = lengthCm * breadthCm * heightCm;
  const densityGcm3 = volumeCm3 > 0 ? massGrams / volumeCm3 : 0;
  return {
    volumeCm3: roundTo(volumeCm3, 4),
    volumeM3: volumeCm3 * 1e-6,
    densityGcm3: roundTo(densityGcm3, 3),
    densityKgM3: roundTo(densityGcm3 * 1000, 1),
  };
}

/**
 * Internal volume of hollow cylindrical vessel (beaker / calorimeter) from internal diameter D' and depth h' (cm):
 *   V = π (D'/2)² h' = (π/4) D'² h'
 */
export function computeBeakerVolume(
  internalDiameterCm: number,
  internalDepthCm: number
): {
  radiusCm: number;
  volumeCm3: number;
  volumeM3: number;
} {
  const radiusCm = internalDiameterCm / 2;
  const volumeCm3 = Math.PI * Math.pow(radiusCm, 2) * internalDepthCm;
  return {
    radiusCm: roundTo(radiusCm, 4),
    volumeCm3: roundTo(volumeCm3, 4),
    volumeM3: volumeCm3 * 1e-6,
  };
}
