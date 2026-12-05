// experiments/physics11/engines/batch4Engines.ts
// Pure scientific simulation engines for Batch 4 (Experiments 13, 14, 15, 16, and 17)
// Strictly aligned with NCERT Class 11 Physics Lab Manual (kelm106.pdf E13, kelm107.pdf E14-E17).

export const G_STD = 9.8; // m/s²

// =============================================================================
// EXPERIMENT 13 (E13): COEFFICIENT OF VISCOSITY BY TERMINAL VELOCITY (STOKES' LAW)
// =============================================================================
export const E13_STEEL_RHO = 7800; // kg/m³
export const E13_FALL_DISTANCE_M = 0.5; // 50 cm between rubber bands A and B

export const E13_LIQUIDS = [
  { id: "glycerine", name: "Glycerine (σ = 1260 kg/m³, η ≈ 0.95 Pa·s)", sigma: 1260, etaTrue: 0.95, color: "#fef3c7" },
  { id: "castor_oil", name: "Castor Oil (σ = 960 kg/m³, η ≈ 0.65 Pa·s)", sigma: 960, etaTrue: 0.65, color: "#fde68a" },
] as const;

export function computeStokesTerminalVelocity(
  radiusMm: number,
  liquidSigma: number,
  etaTrue: number,
  steelRho = E13_STEEL_RHO
) {
  const rM = radiusMm / 1000;
  const vTerminal = (2 * rM * rM * (steelRho - liquidSigma) * G_STD) / (9 * etaTrue);
  const fallTimeS = E13_FALL_DISTANCE_M / vTerminal;
  return {
    radiusMm,
    rSqMm2: Number((radiusMm * radiusMm).toFixed(3)),
    vTerminalMps: Number(vTerminal.toFixed(5)),
    fallTimeS: Number(fallTimeS.toFixed(2)),
  };
}

/** From slope of v (m/s) vs r² (mm²): slope_SI = slope * 1e6 (1/(m·s))
 *  => η = 2 (ρ − σ) g / (9 × slope_SI)
 */
export function computeViscosityFromSlope(
  slopeVPerMm2: number,
  liquidSigma: number,
  steelRho = E13_STEEL_RHO
): number {
  if (slopeVPerMm2 <= 1e-9) return 0;
  const slopeSI = slopeVPerMm2 * 1e6;
  return Number(((2 * (steelRho - liquidSigma) * G_STD) / (9 * slopeSI)).toFixed(4));
}

// =============================================================================
// EXPERIMENT 14 (E14): NEWTON'S LAW OF COOLING CURVE
// =============================================================================
export const E14_ROOM_TEMP_C = 26.0;
export const E14_INIT_TEMP_C = 82.0;
export const E14_COOLING_K_PER_MIN = 0.065; // min⁻¹

export function computeCoolingTemperature(
  timeMin: number,
  tInit = E14_INIT_TEMP_C,
  tRoom = E14_ROOM_TEMP_C,
  kPerMin = E14_COOLING_K_PER_MIN
) {
  const excess = (tInit - tRoom) * Math.exp(-kPerMin * timeMin);
  const tempC = tRoom + excess;
  const log10Excess = Math.log10(Math.max(0.01, excess));
  return {
    timeMin: Number(timeMin.toFixed(1)),
    tempC: Number(tempC.toFixed(2)),
    excessTempC: Number(excess.toFixed(2)),
    log10Excess: Number(log10Excess.toFixed(4)),
  };
}

// =============================================================================
// EXPERIMENT 15 (E15): SONOMETER (FREQUENCY–LENGTH & LENGTH–TENSION)
// =============================================================================
export const E15_WIRE_MU_KG_PER_M = 0.0012; // Linear mass density m = 1.2 g/m
export const E15_FORKS_HZ = [256, 288, 320, 384, 480, 512] as const;

export function computeSonometerResonance(
  freqHz: number,
  tensionMassKg: number,
  wireMu = E15_WIRE_MU_KG_PER_M
) {
  const tensionN = tensionMassKg * G_STD;
  const waveSpeed = Math.sqrt(tensionN / wireMu);
  const resLengthM = waveSpeed / (2 * freqHz);
  const resLengthCm = resLengthM * 100;
  return {
    freqHz,
    tensionN: Number(tensionN.toFixed(2)),
    resLengthCm: Number(resLengthCm.toFixed(2)),
    resLengthM: Number(resLengthM.toFixed(4)),
    invLengthPerM: Number((1 / resLengthM).toFixed(3)),
    lengthSqM2: Number((resLengthM * resLengthM).toFixed(5)),
    nuTimesL: Number((freqHz * resLengthM).toFixed(2)),
  };
}

// =============================================================================
// EXPERIMENT 16 (E16): RESONANCE TUBE — VELOCITY OF SOUND IN AIR
// =============================================================================
export const E16_TUBE_DIAMETER_CM = 3.0;
export const E16_END_CORRECTION_CM = 0.3 * E16_TUBE_DIAMETER_CM; // 0.90 cm
export const E16_FORKS_HZ = [384, 480, 512] as const;

export function computeVelocityOfSoundAtTemp(roomTempC: number): number {
  return Number((331.3 + 0.6 * roomTempC).toFixed(2));
}

export function computeResonanceTubeNodes(freqHz: number, roomTempC = 25) {
  const vTrue = computeVelocityOfSoundAtTemp(roomTempC);
  const lambdaCm = (vTrue / freqHz) * 100;
  const l1Cm = lambdaCm / 4 - E16_END_CORRECTION_CM;
  const l2Cm = (3 * lambdaCm) / 4 - E16_END_CORRECTION_CM;
  return {
    vTrue,
    lambdaCm: Number(lambdaCm.toFixed(2)),
    l1Cm: Number(l1Cm.toFixed(2)),
    l2Cm: Number(l2Cm.toFixed(2)),
  };
}

export function computeAcousticLoudness(airColumnCm: number, l1Cm: number, l2Cm: number): number {
  // Sharp Lorentzian resonance peaks at l1 and l2
  const p1 = 1 / (1 + Math.pow((airColumnCm - l1Cm) / 0.85, 2));
  const p2 = 1 / (1 + Math.pow((airColumnCm - l2Cm) / 0.85, 2));
  return Number(Math.max(0.08, Math.max(p1, p2)).toFixed(3));
}

export function computeSoundVelocityFromResonances(freqHz: number, l1Cm: number, l2Cm: number): number {
  const diffM = Math.abs(l2Cm - l1Cm) / 100;
  return Number((2 * freqHz * diffM).toFixed(2));
}

// =============================================================================
// EXPERIMENT 17 (E17): SPECIFIC HEAT CAPACITY BY METHOD OF MIXTURES
// =============================================================================
export const E17_CALORIMETER_MASS_G = 60.0; // m1
export const E17_CALORIMETER_S = 0.386; // Copper J/(g·°C)
export const E17_WATER_S = 4.186; // J/(g·°C)

export const E17_SOLIDS = [
  { id: "copper", name: "Copper Shot (True s = 0.386 J/g°C)", trueS: 0.386, color: "#c87544" },
  { id: "aluminium", name: "Aluminium Shot (True s = 0.900 J/g°C)", trueS: 0.9, color: "#cbd5e1" },
  { id: "lead", name: "Lead Shot (True s = 0.128 J/g°C)", trueS: 0.128, color: "#64748b" },
] as const;

export const E17_LIQUIDS = [
  { id: "turpentine", name: "Turpentine Oil (True s_l = 1.760 J/g°C)", trueS: 1.76, color: "#fef08a" },
  { id: "kerosene", name: "Kerosene Oil (True s_l = 2.100 J/g°C)", trueS: 2.1, color: "#fed7aa" },
] as const;

/** Computes final equilibrium mixture temperature t3 (°C) from exact conservation of heat */
export function computeEquilibriumTempC(
  mCalG: number,
  sCal: number,
  mLiqG: number,
  sLiq: number,
  tColdC: number,
  mSolidG: number,
  sSolid: number,
  tHotC: number
): number {
  const coldCap = mCalG * sCal + mLiqG * sLiq;
  const hotCap = mSolidG * sSolid;
  const t3 = (coldCap * tColdC + hotCap * tHotC) / (coldCap + hotCap);
  return Number(t3.toFixed(2));
}

/** NCERT E17 Part (i): Specific heat of solid s = [(m1*sc + (m2-m1)*sw)*(t3-t1)] / [ms*(t2-t3)] */
export function computeSolidSpecificHeat(
  m1G: number,
  m2G: number,
  msG: number,
  t1C: number,
  t2C: number,
  t3C: number
): number {
  const mwG = m2G - m1G;
  const denom = msG * (t2C - t3C);
  if (Math.abs(denom) < 1e-6) return 0;
  const num = (m1G * E17_CALORIMETER_S + mwG * E17_WATER_S) * (t3C - t1C);
  return Number((num / denom).toFixed(4));
}

/** NCERT E17 Part (ii): Specific heat of liquid sl = [ms*s*(t2-t3) - m1*sc*(t3-t1)] / [(m2-m1)*(t3-t1)] */
export function computeLiquidSpecificHeat(
  m1G: number,
  m2G: number,
  msG: number,
  sSolidKnown: number,
  t1C: number,
  t2C: number,
  t3C: number
): number {
  const mlG = m2G - m1G;
  const denom = mlG * (t3C - t1C);
  if (Math.abs(denom) < 1e-6) return 0;
  const num = msG * sSolidKnown * (t2C - t3C) - m1G * E17_CALORIMETER_S * (t3C - t1C);
  return Number((num / denom).toFixed(4));
}
