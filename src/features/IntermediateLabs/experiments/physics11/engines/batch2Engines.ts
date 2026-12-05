// experiments/physics11/engines/batch2Engines.ts
// Pure scientific simulation engines for Batch 2 (Experiments 5, 6, 7, and 8)
// Strictly aligned with NCERT Class 11 Physics Lab Manual (kelm102.pdf E5, kelm103.pdf E6-E7, kelm104.pdf E8).

export const G_STD = 9.8; // m/s²

// =============================================================================
// EXPERIMENT 5 (E5): PARALLELOGRAM LAW OF VECTOR ADDITION (GRAVESAND'S APPARATUS)
// =============================================================================
export interface VectorEquilibrium {
  valid: boolean;
  P: number; // gf
  Q: number; // gf
  W: number; // true unknown weight gf
  thetaDeg: number; // total angle between P and Q
  alphaDeg: number; // angle of P from vertical upward
  betaDeg: number; // angle of Q from vertical upward
  resultantR: number; // sqrt(P^2 + Q^2 + 2PQ cos theta)
}

export function computeParallelogramEquilibrium(P: number, Q: number, W: number): VectorEquilibrium {
  // Triangle inequality required for static equilibrium: |P - Q| < W < P + Q
  if (W >= P + Q - 5 || W <= Math.abs(P - Q) + 5) {
    return { valid: false, P, Q, W, thetaDeg: 0, alphaDeg: 0, betaDeg: 0, resultantR: 0 };
  }
  // R = W => W^2 = P^2 + Q^2 + 2PQ cos(theta)
  const cosTheta = Math.max(-1, Math.min(1, (W * W - P * P - Q * Q) / (2 * P * Q)));
  const thetaRad = Math.acos(cosTheta);

  // Horizontal balance: P sin(alpha) = Q sin(beta) with alpha + beta = theta
  // Vertical balance:   P cos(alpha) + Q cos(beta) = W
  // Exact closed form: cos(alpha) = (W^2 + P^2 - Q^2) / (2 W P)
  const cosAlpha = Math.max(-1, Math.min(1, (W * W + P * P - Q * Q) / (2 * W * P)));
  const alphaRad = Math.acos(cosAlpha);
  const betaRad = Math.max(0, thetaRad - alphaRad);

  const resultantR = Math.sqrt(P * P + Q * Q + 2 * P * Q * Math.cos(thetaRad));

  return {
    valid: true,
    P,
    Q,
    W,
    thetaDeg: Number(((thetaRad * 180) / Math.PI).toFixed(2)),
    alphaDeg: Number(((alphaRad * 180) / Math.PI).toFixed(2)),
    betaDeg: Number(((betaRad * 180) / Math.PI).toFixed(2)),
    resultantR: Number(resultantR.toFixed(2)),
  };
}

// =============================================================================
// EXPERIMENT 6 (E6): SIMPLE PENDULUM (L-T & L-T² GRAPHS, SECOND'S PENDULUM)
// =============================================================================
export const E6_BOB_RADIUS_CM = 1.22;

export function computePendulumPeriod(effectiveLengthCm: number, g = G_STD): {
  effectiveLengthM: number;
  periodS: number;
  periodSqS2: number;
  time20OscS: number;
} {
  const L = effectiveLengthCm / 100;
  const T = 2 * Math.PI * Math.sqrt(L / g);
  return {
    effectiveLengthM: Number(L.toFixed(4)),
    periodS: Number(T.toFixed(4)),
    periodSqS2: Number((T * T).toFixed(4)),
    time20OscS: Number((20 * T).toFixed(2)),
  };
}

/** From slope of L (cm) vs T² (s²) [or T² vs L], calculate g and Second's Pendulum Length (T = 2s => T² = 4s²) */
export function computeSecondsPendulumFromSlope(slopeT2PerCm: number, yIntercept: number): {
  gEstimated: number;
  secondsPendulumLengthCm: number;
} {
  // T² = (4π² / (g * 100)) * L_cm + c
  const gEstimated = slopeT2PerCm > 1e-6 ? (4 * Math.PI * Math.PI) / (slopeT2PerCm * 100) : G_STD;
  const secondsPendulumLengthCm =
    slopeT2PerCm > 1e-6 ? (4.0 - yIntercept) / slopeT2PerCm : (G_STD * 100) / (Math.PI * Math.PI);
  return {
    gEstimated: Number(gEstimated.toFixed(3)),
    secondsPendulumLengthCm: Number(secondsPendulumLengthCm.toFixed(2)),
  };
}

// =============================================================================
// EXPERIMENT 7 (E7): LIMITING FRICTION & NORMAL REACTION
// =============================================================================
export const E7_SURFACES = [
  { id: "wood_wood", name: "Wooden Block on Wooden Tabletop", muTrue: 0.34, color: "#9c6644" },
  { id: "wood_glass", name: "Wooden Block on Smooth Glass Sheet", muTrue: 0.22, color: "#7dd3fc" },
] as const;

export function computeFrictionState(
  blockMassG: number,
  addedBlockMassG: number,
  panMassG: number,
  addedPanMassG: number,
  muTrue: number
) {
  const normalMassG = blockMassG + addedBlockMassG;
  const normalForceN = (normalMassG / 1000) * G_STD;
  const pullingMassG = panMassG + addedPanMassG;
  const pullingForceN = (pullingMassG / 1000) * G_STD;
  const limitingFrictionN = muTrue * normalForceN;
  const limitingMassG = Number((muTrue * normalMassG).toFixed(1));
  const isSliding = pullingForceN >= limitingFrictionN - 1e-4;

  return {
    normalMassG,
    normalForceN: Number(normalForceN.toFixed(4)),
    pullingMassG,
    pullingForceN: Number(pullingForceN.toFixed(4)),
    limitingFrictionN: Number(limitingFrictionN.toFixed(4)),
    limitingMassG,
    isSliding,
    computedMu: normalForceN > 0 ? Number((pullingForceN / normalForceN).toFixed(3)) : 0,
  };
}

// =============================================================================
// EXPERIMENT 8 (E8): DOWNWARD FORCE ALONG AN INCLINED PLANE (W vs sin θ)
// =============================================================================
export function computeInclinedPlaneState(
  rollerMassG: number,
  angleDeg: number,
  panTotalMassG: number,
  rollingFrictionG = 2.5
) {
  const rad = (angleDeg * Math.PI) / 180;
  const sinTheta = Math.sin(rad);
  const idealBalanceMassG = rollerMassG * sinTheta;
  const idealForceN = (idealBalanceMassG / 1000) * G_STD;
  const appliedForceN = (panTotalMassG / 1000) * G_STD;

  // Motion status: rolls up if pan pulls harder than ideal + friction; rolls down if weaker than ideal - friction
  let motion: "rolls_up" | "balanced" | "rolls_down" = "balanced";
  if (panTotalMassG > idealBalanceMassG + rollingFrictionG) motion = "rolls_up";
  else if (panTotalMassG < idealBalanceMassG - rollingFrictionG) motion = "rolls_down";

  return {
    angleDeg,
    sinTheta: Number(sinTheta.toFixed(4)),
    idealBalanceMassG: Number(idealBalanceMassG.toFixed(1)),
    idealForceN: Number(idealForceN.toFixed(4)),
    appliedForceN: Number(appliedForceN.toFixed(4)),
    motion,
  };
}
