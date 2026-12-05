// experiments/physics12/engines/elecEngines.ts
// Pure, deterministic scientific engines for NCERT Class 12 Physics Experiments E1–E8
// (Electricity, Metre Bridge, Potentiometer, Galvanometer, and AC Sonometer).

// =============================================================================
// E1: OHM'S LAW — RESISTANCE PER UNIT LENGTH OF A WIRE (V vs I)
// =============================================================================
export const E1_WIRES = [
  { id: "nichrome", name: "Nichrome Resistance Wire (L = 1.00 m, R ≈ 10.0 Ω)", trueR: 10.0, lengthM: 1.0, radiusMm: 0.18 },
  { id: "constantan", name: "Constantan Wire (L = 0.80 m, R ≈ 6.4 Ω)", trueR: 6.4, lengthM: 0.8, radiusMm: 0.14 },
] as const;

export function computeOhmsLawState(sourceV: number, rheostatFrac: number, wireR: number) {
  // Rheostat acts as potential divider / series dropper (0..1 -> 0.05..1.0 of sourceV)
  const voltageV = Number((sourceV * (0.1 + 0.9 * rheostatFrac)).toFixed(2));
  const currentA = voltageV / wireR;
  const currentMa = Number((currentA * 1000).toFixed(1));
  return {
    voltageV,
    currentA: Number(currentA.toFixed(4)),
    currentMa,
    ratioOhm: currentA > 1e-6 ? Number((voltageV / currentA).toFixed(2)) : 0,
  };
}

// =============================================================================
// E2 & E3: METRE BRIDGE (WHEATSTONE BRIDGE) — RESISTIVITY & SERIES/PARALLEL
// =============================================================================
export const E2_WIRES = [
  { id: "manganin", name: "Manganin Wire (L = 1.00 m, r = 0.25 mm, S ≈ 2.40 Ω)", trueS: 2.4, lengthM: 1.0, radiusMm: 0.25 },
  { id: "nichrome", name: "Nichrome Wire (L = 1.00 m, r = 0.20 mm, S ≈ 8.60 Ω)", trueS: 8.6, lengthM: 1.0, radiusMm: 0.2 },
] as const;

export function computeMetreBridgeBalance(knownROhm: number, unknownSOhm: number, jockeyCm: number) {
  // NCERT E2: S in left gap E, RBox in right gap F => S / R = l / (100 - l)
  // Wait: check NCERT p. 7 (Experiments 1_2.pmd.pdf):
  //   S = R * l / (100 - l) when S is in left gap and R is in right gap!
  //   => l_null = 100 * S / (R + S)
  const nullCm = Number(((100 * unknownSOhm) / (knownROhm + unknownSOhm)).toFixed(2));
  const diffCm = jockeyCm - nullCm;
  // Galvanometer deflection (-30..+30 divisions)
  const galvDeflection = Number(Math.max(-30, Math.min(30, diffCm * 1.4)).toFixed(1));
  const isNull = Math.abs(diffCm) <= 0.35;
  const computedS =
    jockeyCm > 0.5 && jockeyCm < 99.5
      ? Number(((knownROhm * jockeyCm) / (100 - jockeyCm)).toFixed(3))
      : 0;
  return { nullCm, galvDeflection, isNull, computedS };
}

export function computeWireResistivity(resistanceOhm: number, lengthM: number, radiusMm: number): number {
  const rM = radiusMm / 1000;
  const area = Math.PI * rM * rM;
  return (resistanceOhm * area) / lengthM;
}

// E3 Series & Parallel theoretical values
export function computeCombinationTheoretical(r1: number, r2: number) {
  return {
    rSeries: Number((r1 + r2).toFixed(3)),
    rParallel: Number(((r1 * r2) / (r1 + r2)).toFixed(3)),
  };
}

// =============================================================================
// E4: POTENTIOMETER — COMPARISON OF EMF OF TWO PRIMARY CELLS (E1/E2 = l1/l2)
// =============================================================================
export const E4_DRIVER_EMF_V = 4.0; // Driver accumulator > E1, E2
export const E4_WIRE_LENGTH_CM = 400; // 4-metre potentiometer wire
export const E4_CELLS = {
  leclanche: { name: "Leclanché Cell (E₁ ≈ 1.48 V)", trueEmfV: 1.48 },
  daniell: { name: "Daniell Cell (E₂ ≈ 1.08 V)", trueEmfV: 1.08 },
} as const;

export function computePotentiometerNull(
  cellEmfV: number,
  driverDropAcrossWireV: number,
  jockeyCm: number,
  wireLengthCm = E4_WIRE_LENGTH_CM
) {
  const phiVPerCm = driverDropAcrossWireV / wireLengthCm;
  const nullCm = Number(Math.min(wireLengthCm, cellEmfV / phiVPerCm).toFixed(1));
  const diffCm = jockeyCm - nullCm;
  const galvDeflection = Number(Math.max(-30, Math.min(30, diffCm * 0.65)).toFixed(1));
  const isNull = Math.abs(diffCm) <= 0.8;
  return { phiVPerCm: Number(phiVPerCm.toFixed(5)), nullCm, galvDeflection, isNull };
}

// =============================================================================
// E5: POTENTIOMETER — INTERNAL RESISTANCE OF A PRIMARY CELL r = R (l1 - l2)/l2
// =============================================================================
export const E5_CELL_EMF_V = 1.48; // Leclanché cell
export const E5_TRUE_INTERNAL_R_OHM = 1.65; // Ω

export function computePotentiometerInternalRState(
  shuntROhm: number,
  keyK2Closed: boolean,
  driverDropV: number,
  jockeyCm: number,
  trueEmfV = E5_CELL_EMF_V,
  trueInternalR = E5_TRUE_INTERNAL_R_OHM
) {
  const terminalV = keyK2Closed ? (trueEmfV * shuntROhm) / (shuntROhm + trueInternalR) : trueEmfV;
  const pot = computePotentiometerNull(terminalV, driverDropV, jockeyCm);
  return {
    terminalV: Number(terminalV.toFixed(4)),
    ...pot,
  };
}

export function computeInternalResistanceFromLengths(shuntROhm: number, l1Cm: number, l2Cm: number): number {
  if (l2Cm <= 0.1) return 0;
  return Number((shuntROhm * ((l1Cm - l2Cm) / l2Cm)).toFixed(3));
}

// =============================================================================
// E6: GALVANOMETER RESISTANCE BY HALF-DEFLECTION & FIGURE OF MERIT (k)
// =============================================================================
export const E6_TRUE_G_OHM = 100.0; // Galvanometer resistance G = 100 Ω
export const E6_TRUE_K_A_PER_DIV = 2.0e-5; // 20 µA/div (Full scale 30 div => Ig = 0.6 mA)
export const E6_CELL_EMF_V = 2.0; // 2 V accumulator

export function computeHalfDeflectionState(
  highROhm: number,
  shuntSOhm: number,
  keyK2Closed: boolean,
  emfV = E6_CELL_EMF_V,
  trueG = E6_TRUE_G_OHM,
  trueK = E6_TRUE_K_A_PER_DIV
) {
  // With K2 open: I_g = E / (R + G)
  // With K2 closed: R_par = (G*S)/(G+S), I_total = E / (R + R_par), I_g = I_total * S / (G + S)
  let igA: number;
  if (!keyK2Closed) {
    igA = emfV / (highROhm + trueG);
  } else {
    const rPar = (trueG * shuntSOhm) / (trueG + shuntSOhm);
    const iTot = emfV / (highROhm + rPar);
    igA = (iTot * shuntSOhm) / (trueG + shuntSOhm);
  }
  const thetaDiv = Number(Math.min(30, igA / trueK).toFixed(2));
  const thetaOpenDiv = Number(Math.min(30, emfV / (highROhm + trueG) / trueK).toFixed(2));
  const isHalfDeflection = keyK2Closed && Math.abs(thetaDiv - thetaOpenDiv / 2) <= 0.25;
  return {
    igMicroA: Number((igA * 1e6).toFixed(2)),
    thetaDiv,
    thetaOpenDiv,
    isHalfDeflection,
  };
}

export function computeGalvanometerGAndK(
  emfV: number,
  highROhm: number,
  shuntSOhm: number,
  thetaOpenDiv: number
) {
  const G = highROhm > shuntSOhm ? (highROhm * shuntSOhm) / (highROhm - shuntSOhm) : shuntSOhm;
  const k = thetaOpenDiv > 0 ? emfV / ((highROhm + G) * thetaOpenDiv) : 0;
  return {
    G: Number(G.toFixed(2)),
    kAPerDiv: k,
    kMicroAPerDiv: Number((k * 1e6).toFixed(2)),
  };
}

// =============================================================================
// E7: CONVERSION OF GALVANOMETER INTO AMMETER (0-30 mA) & VOLTMETER (0-3 V)
// =============================================================================
export function computeGalvConversionParams(
  G: number,
  kAPerDiv: number,
  fullScaleDivs: number,
  targetAmmeterMa: number,
  targetVoltmeterV: number
) {
  const igA = kAPerDiv * fullScaleDivs; // e.g., 20e-6 * 30 = 0.0006 A = 0.6 mA
  const iTargetA = targetAmmeterMa / 1000;
  const shuntS = iTargetA > igA ? (igA * G) / (iTargetA - igA) : 0;
  const seriesR = igA > 0 ? targetVoltmeterV / igA - G : 0;
  return {
    igMa: Number((igA * 1000).toFixed(3)),
    shuntSOhm: Number(shuntS.toFixed(3)),
    seriesROhm: Number(seriesR.toFixed(1)),
  };
}

// =============================================================================
// E8: FREQUENCY OF ALTERNATING CURRENT USING SONOMETER & ELECTROMAGNET
// =============================================================================
export const E8_AC_FREQ_TRUE_HZ = 50.0; // Indian AC mains = 50 Hz -> electromagnet pulls 2f = 100 Hz!
export const E8_WIRE_MU = 0.0012; // kg/m

export function computeACSonometerState(tensionKg: number, wireMu = E8_WIRE_MU, acFreqHz = E8_AC_FREQ_TRUE_HZ) {
  // Electromagnet attracts soft-iron wire TWICE per AC cycle => n = 2 f = 100 Hz
  const wireFreqHz = 2 * acFreqHz;
  const tensionN = tensionKg * 9.8;
  const resLengthM = Math.sqrt(tensionN / wireMu) / (2 * wireFreqHz);
  const resLengthCm = Number((resLengthM * 100).toFixed(2));
  return {
    tensionN: Number(tensionN.toFixed(2)),
    wireFreqHz,
    resLengthM: Number(resLengthM.toFixed(4)),
    resLengthCm,
  };
}

export function computeACFreqFromResonance(lengthCm: number, tensionKg: number, wireMu = E8_WIRE_MU): number {
  const lM = lengthCm / 100;
  if (lM <= 0.01) return 0;
  const nWire = (1 / (2 * lM)) * Math.sqrt((tensionKg * 9.8) / wireMu);
  return Number((nWire / 2).toFixed(2)); // f_AC = n / 2
}
