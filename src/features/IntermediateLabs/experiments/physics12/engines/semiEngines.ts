// experiments/physics12/engines/semiEngines.ts
// Pure, deterministic scientific engines for NCERT Class 12 Physics Experiments E16–E18
// (Semiconductor Electronics: p-n Junction Diode, Zener Diode Breakdown, Common-Emitter n-p-n Transistor).

// =============================================================================
// E16: p-n JUNCTION DIODE I-V CHARACTERISTICS (FORWARD & REVERSE BIAS)
// =============================================================================
export const E16_DIODES = [
  { id: "si_1n4007", name: "Silicon Diode 1N4007 (Knee ≈ 0.70 V)", kneeV: 0.7, isMa: 1.2e-7, etaVt: 0.048, revSatUa: 12 },
  { id: "ge_oa79", name: "Germanium Diode OA-79 (Knee ≈ 0.30 V)", kneeV: 0.3, isMa: 2.5e-3, etaVt: 0.042, revSatUa: 45 },
] as const;

export function computePNDiodeForwardMa(voltageV: number, diodeId: "si_1n4007" | "ge_oa79"): number {
  const d = E16_DIODES.find((x) => x.id === diodeId) ?? E16_DIODES[0];
  if (voltageV <= 0.01) return 0;
  // Shockley diode equation with realistic series bulk resistance (~3 Ω) limiting current cleanly
  const ideal = d.isMa * (Math.exp(Math.min(20, voltageV / d.etaVt)) - 1);
  // Soft saturation above 0.85V / 0.45V due to 3 Ω protective resistor
  const vExcess = Math.max(0, voltageV - d.kneeV);
  const currentMa = voltageV < d.kneeV * 0.85 ? ideal : Math.min(180, ideal * 0.15 + vExcess * 240);
  return Number(Math.max(0, currentMa).toFixed(2));
}

export function computePNDiodeReverseUa(reverseVoltageV: number, diodeId: "si_1n4007" | "ge_oa79"): number {
  const d = E16_DIODES.find((x) => x.id === diodeId) ?? E16_DIODES[0];
  if (reverseVoltageV <= 0.01) return 0;
  // Saturates smoothly at reverse saturation current + gentle surface leakage slope
  const iUa = d.revSatUa * (1 - Math.exp(-reverseVoltageV * 1.4)) + reverseVoltageV * 0.8;
  return Number(iUa.toFixed(1));
}

// =============================================================================
// E17: ZENER DIODE REVERSE BREAKDOWN CHARACTERISTIC (V_Z)
// =============================================================================
export const E17_ZENERS = [
  { id: "z_5v6", name: "Zener Diode 5.6 V (V_Z = 5.6 V)", vzTrue: 5.6, rzOhm: 12 },
  { id: "z_9v1", name: "Zener Diode 1N758 (V_Z = 9.1 V)", vzTrue: 9.1, rzOhm: 15 },
] as const;

export function computeZenerReverseCurrentMa(reverseV: number, vzTrue: number, rzOhm = 12): number {
  if (reverseV <= 0.01) return 0;
  const leakMa = 0.02 * (reverseV / vzTrue);
  if (reverseV < vzTrue - 0.35) {
    return Number(leakMa.toFixed(3));
  }
  // Sharp Zener avalanche/tunneling knee right at V_Z
  const knee = 0.25 * Math.exp((reverseV - vzTrue) * 4.2);
  const linear = reverseV > vzTrue ? ((reverseV - vzTrue) / rzOhm) * 1000 : 0;
  const totalMa = Math.min(80, leakMa + Math.min(3.5, knee) + linear);
  return Number(totalMa.toFixed(2));
}

// =============================================================================
// E18: COMMON-EMITTER n-p-n TRANSISTOR CHARACTERISTICS (BC 147)
// =============================================================================
export const E18_BETA_TRUE = 110; // Current amplification factor β_ac = ΔI_C / ΔI_B
export const E18_LOAD_R_OHM = 1000; // R_L = 1 kΩ for voltage gain calculation

export function computeTransistorInputIbUa(vbeV: number, vceV: number): number {
  if (vbeV <= 0.45) return 0;
  // Base-emitter diode turn-on around 0.55 V with slight Early voltage shift from V_CE
  const earlyShift = 1 - Math.min(0.12, vceV * 0.01);
  const ibUa = earlyShift * Math.min(100, 3.2 * (Math.exp((vbeV - 0.52) * 14.5) - 1));
  return Number(Math.max(0, ibUa).toFixed(1));
}

export function computeTransistorOutputIcMa(ibUa: number, vceV: number, beta = E18_BETA_TRUE): number {
  if (ibUa <= 0 || vceV <= 0) return 0;
  const ibMa = ibUa / 1000;
  // Active region saturation knee (~0.3 V) + Early effect slope (V_A = 80 V)
  const satFactor = 1 - Math.exp(-vceV / 0.22);
  const earlyFactor = 1 + vceV / 80;
  const icMa = beta * ibMa * satFactor * earlyFactor;
  return Number(Math.min(20, icMa).toFixed(2));
}

export function computeTransistorGains(
  deltaVbeV: number,
  deltaIbUa: number,
  deltaIcMa: number,
  deltaVceV: number,
  loadROhm = E18_LOAD_R_OHM
) {
  const rInOhm = deltaIbUa > 1e-6 ? deltaVbeV / (deltaIbUa * 1e-6) : 0;
  const betaAc = deltaIbUa > 1e-6 ? (deltaIcMa * 1e-3) / (deltaIbUa * 1e-6) : 0;
  const rOutOhm = deltaIcMa > 1e-6 ? deltaVceV / (deltaIcMa * 1e-3) : 0;
  const voltageGainAv = rInOhm > 1 ? betaAc * (loadROhm / rInOhm) : 0;
  return {
    rInOhm: Number(rInOhm.toFixed(0)),
    rOutOhm: Number(rOutOhm.toFixed(0)),
    betaAc: Number(betaAc.toFixed(1)),
    voltageGainAv: Number(voltageGainAv.toFixed(1)),
  };
}
