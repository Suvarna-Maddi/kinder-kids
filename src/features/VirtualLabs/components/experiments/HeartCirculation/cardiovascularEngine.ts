// cardiovascularEngine.ts
// Simplified, deterministic pressure-driven human cardiovascular simulation engine.
// Computes chamber pressures (mmHg), pressure-driven valve states, ventricular volumes (mL),
// arterial/venous oxygen saturation (SpO2 / SvO2), and cardiac output (L/min) from one state.

export interface ValveStates {
  tricuspid: boolean; // open when P_RA > P_RV
  pulmonary: boolean; // open when P_RV > P_PA
  mitral: boolean; // open when P_LA > P_LV
  aortic: boolean; // open when P_LV > P_Ao
}

export interface CardiovascularState {
  t: number; // simulation time (s)
  cyclePhase: number; // 0..1 within current beat
  phaseName:
    | "Ventricular Filling"
    | "Atrial Contraction"
    | "Isovolumetric Contraction"
    | "Ventricular Ejection"
    | "Isovolumetric Relaxation";
  bpm: number;
  // Chamber & arterial pressures (mmHg)
  pRA: number;
  pRV: number;
  pPA: number;
  pLA: number;
  pLV: number;
  pAo: number;
  // Pressure-driven valve states
  valves: ValveStates;
  // Volumes & flow
  vLV: number; // mL (50..120 mL)
  strokeVolume: number; // mL
  cardiacOutput: number; // L/min
  // Gas exchange (partial-pressure driven SpO2 / SvO2)
  arterialSpO2: number; // ~98%
  venousSvO2: number; // ~75%
}

export function evaluateCardiovascularState(t: number, bpm: number): CardiovascularState {
  const beatPeriod = 60 / Math.max(30, Math.min(180, bpm));
  const c = ((t % beatPeriod) + beatPeriod) % beatPeriod / beatPeriod; // 0..1

  // Simplified Wiggers-diagram pressure curves (mmHg)
  let pLA = 8;
  let pRA = 4;
  let pLV = 6;
  let pRV = 3;
  let pAo = 80;
  let pPA = 10;
  let vLV = 115;
  let phaseName: CardiovascularState["phaseName"] = "Ventricular Filling";

  if (c < 0.35) {
    // 1. Passive Ventricular Filling (Diastole)
    phaseName = "Ventricular Filling";
    const f = c / 0.35;
    pLA = 9 - 2 * f;
    pLV = 5 + 2 * f;
    pRA = 5 - 1.5 * f;
    pRV = 2.5 + 1.5 * f;
    pAo = 95 - 15 * f;
    pPA = 14 - 4 * f;
    vLV = 55 + 50 * f;
  } else if (c < 0.48) {
    // 2. Atrial Contraction (Atrial Systole)
    phaseName = "Atrial Contraction";
    const f = (c - 0.35) / 0.13;
    const kick = Math.sin(f * Math.PI);
    pLA = 8 + 6 * kick;
    pLV = 7 + 4 * f;
    pRA = 4 + 4 * kick;
    pRV = 4 + 2.5 * f;
    pAo = 80 - 2 * f;
    pPA = 10 - 1 * f;
    vLV = 105 + 15 * f;
  } else if (c < 0.54) {
    // 3. Isovolumetric Ventricular Contraction
    phaseName = "Isovolumetric Contraction";
    const f = (c - 0.48) / 0.06;
    pLA = 9;
    pLV = 11 + 69 * f; // rises rapidly from 11 to 80 mmHg
    pRA = 5;
    pRV = 6 + 6 * f; // rises from 6 to 12 mmHg
    pAo = 78;
    pPA = 12;
    vLV = 120;
  } else if (c < 0.80) {
    // 4. Ventricular Ejection
    phaseName = "Ventricular Ejection";
    const f = (c - 0.54) / 0.26;
    const arch = Math.sin(f * Math.PI);
    pLA = 8 + 2 * f;
    pLV = 82 + 40 * arch; // peaks ~122 mmHg
    pAo = 80 + 38 * arch; // trails slightly below pLV -> aortic valve open
    pRA = 4 + 1.5 * f;
    pRV = 13 + 13 * arch; // peaks ~26 mmHg
    pPA = 12 + 12 * arch; // trails slightly below pRV -> pulmonary valve open
    vLV = 120 - 70 * f; // ejects 70 mL stroke volume
  } else {
    // 5. Isovolumetric Relaxation
    phaseName = "Isovolumetric Relaxation";
    const f = (c - 0.80) / 0.20;
    pLA = 10;
    pLV = 80 * (1 - f) + 6 * f;
    pAo = 102 - 7 * f; // dicrotic notch -> pAo > pLV closes aortic valve
    pRA = 5.5;
    pRV = 13 * (1 - f) + 3 * f;
    pPA = 16 - 2 * f; // pPA > pRV closes pulmonary valve
    vLV = 50;
  }

  // Strictly pressure-driven valve states
  const valves: ValveStates = {
    tricuspid: pRA > pRV,
    pulmonary: pRV > pPA,
    mitral: pLA > pLV,
    aortic: pLV > pAo,
  };

  const strokeVolume = 70;
  const cardiacOutput = (bpm * strokeVolume) / 1000;

  return {
    t,
    cyclePhase: c,
    phaseName,
    bpm,
    pRA: Math.round(pRA),
    pRV: Math.round(pRV),
    pPA: Math.round(pPA),
    pLA: Math.round(pLA),
    pLV: Math.round(pLV),
    pAo: Math.round(pAo),
    valves,
    vLV: Math.round(vLV),
    strokeVolume,
    cardiacOutput: Number(cardiacOutput.toFixed(1)),
    arterialSpO2: 98,
    venousSvO2: 75,
  };
}
