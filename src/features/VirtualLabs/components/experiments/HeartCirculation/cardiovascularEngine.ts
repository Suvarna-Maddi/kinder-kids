// cardiovascularEngine.ts
// Deterministic pressure-driven 5-stage human cardiovascular simulation engine.
// Computes chamber pressures (mmHg), strictly consistent pressure-driven valve states,
// ventricular volumes (mL), arterial/venous oxygen saturation, and cardiac output (L/min).

export interface ValveStates {
  tricuspid: boolean; // open when P_RA > P_RV
  pulmonary: boolean; // open when P_RV > P_PA
  mitral: boolean; // open when P_LA > P_LV
  aortic: boolean; // open when P_LV > P_Ao
}

export type CardiacStageIndex = 0 | 1 | 2 | 3 | 4;

export interface CardiacStageMeta {
  index: CardiacStageIndex;
  name:
    | "Ventricular Filling"
    | "Atrial Systole"
    | "Isovolumetric Contraction"
    | "Ventricular Ejection"
    | "Isovolumetric Relaxation";
  shortLabel: string;
  sampleCycleT: number; // representative 0..1 cycleT when user clicks this stage tab
  chambersState: string;
  bloodFlow: string;
  description: string;
}

export const CARDIAC_STAGES: CardiacStageMeta[] = [
  {
    index: 0,
    name: "Ventricular Filling",
    shortLabel: "1. Filling",
    sampleCycleT: 0.18,
    chambersState: "Atria & ventricles relaxed (Diastole)",
    bloodFlow: "Vena Cava → RA → RV (blue)  |  Pulmonary Veins → LA → LV (red)",
    description:
      "Deoxygenated blood enters the right atrium from the vena cava while oxygenated blood enters the left atrium from the pulmonary veins. Tricuspid and mitral valves open, allowing blood to fill both ventricles passively.",
  },
  {
    index: 1,
    name: "Atrial Systole",
    shortLabel: "2. Atrial Systole",
    sampleCycleT: 0.41,
    chambersState: "Both atria contract; ventricles relaxed & filling",
    bloodFlow: "RA → Tricuspid → RV  |  LA → Mitral → LV (final top-off)",
    description:
      "Both atria contract to push the remaining blood through the open tricuspid and mitral valves, topping off both ventricles to maximum volume (~120 mL).",
  },
  {
    index: 2,
    name: "Isovolumetric Contraction",
    shortLabel: "3. Iso. Contraction",
    sampleCycleT: 0.52,
    chambersState: "Ventricles begin contracting; volume constant",
    bloodFlow: "No blood enters or leaves ventricles (all 4 valves closed)",
    description:
      "Both ventricles begin contracting, causing ventricular pressure to rise sharply. Tricuspid and mitral valves snap shut (first heart sound 'Lub') while pulmonary and aortic valves remain closed.",
  },
  {
    index: 3,
    name: "Ventricular Ejection",
    shortLabel: "4. Ejection",
    sampleCycleT: 0.69,
    chambersState: "Ventricles contract forcefully; atria relaxed",
    bloodFlow: "RV → Pulmonary Valve → Lungs (blue)  |  LV → Aortic Valve → Body (red)",
    description:
      "Ventricular pressure exceeds arterial pressure, pushing the pulmonary and aortic valves open. The right ventricle pumps deoxygenated blood to the lungs, and the left ventricle pumps oxygenated blood into the aorta.",
  },
  {
    index: 4,
    name: "Isovolumetric Relaxation",
    shortLabel: "5. Iso. Relaxation",
    sampleCycleT: 0.91,
    chambersState: "Ventricles relax; atria begin refilling",
    bloodFlow: "No blood enters or leaves ventricles (all 4 valves closed)",
    description:
      "Ventricles relax and pressure drops rapidly below arterial pressure. Pulmonary and aortic valves snap shut (second heart sound 'Dub'). All four valves are temporarily closed until ventricular pressure falls below atrial pressure.",
  },
];

export interface CardiovascularState {
  t: number; // simulation time (s)
  cyclePhase: number; // 0..1 within current beat
  stageIndex: CardiacStageIndex;
  phaseName: CardiacStageMeta["name"];
  bpm: number;
  // Chamber & arterial pressures (mmHg)
  pRA: number;
  pRV: number;
  pPA: number;
  pLA: number;
  pLV: number;
  pAo: number;
  // Strictly pressure-driven valve states
  valves: ValveStates;
  // Volumes & flow
  vLV: number; // mL (50..120 mL)
  strokeVolume: number; // mL
  cardiacOutput: number; // L/min
  // Gas exchange
  arterialSpO2: number; // ~98%
  venousSvO2: number; // ~75%
}

export function evaluateCardiovascularState(t: number, bpm: number): CardiovascularState {
  const beatPeriod = 60 / Math.max(30, Math.min(180, bpm));
  const c = (((t % beatPeriod) + beatPeriod) % beatPeriod) / beatPeriod; // 0..1

  let pLA = 9;
  let pRA = 5;
  let pLV = 6;
  let pRV = 3;
  let pAo = 85;
  let pPA = 12;
  let vLV = 100;
  let stageIndex: CardiacStageIndex = 0;

  if (c < 0.35) {
    // Stage 1: Passive Ventricular Filling (Diastole) — AV OPEN, SL CLOSED
    stageIndex = 0;
    const f = c / 0.35;
    pLA = 10 - 1.5 * f; // 10 -> 8.5
    pLV = 5 + 2.0 * f; // 5 -> 7 (strictly < pLA)
    pRA = 5.5 - 1.0 * f; // 5.5 -> 4.5
    pRV = 2.5 + 1.2 * f; // 2.5 -> 3.7 (strictly < pRA)
    pAo = 94 - 12 * f;
    pPA = 14 - 3 * f;
    vLV = 55 + 50 * f;
  } else if (c < 0.48) {
    // Stage 2: Atrial Systole — AV OPEN, SL CLOSED
    stageIndex = 1;
    const f = (c - 0.35) / 0.13;
    const kick = Math.sin(f * Math.PI);
    pLA = 11 + 4 * kick; // 11..15 (strictly > pLV)
    pLV = 7.5 + 2.5 * f; // 7.5 -> 10
    pRA = 6 + 2.5 * kick; // 6..8.5 (strictly > pRV)
    pRV = 4 + 1.5 * f; // 4 -> 5.5
    pAo = 82 - 2 * f;
    pPA = 11 - 1 * f;
    vLV = 105 + 15 * f;
  } else if (c < 0.56) {
    // Stage 3: Isovolumetric Ventricular Contraction — ALL 4 VALVES STRICTLY CLOSED
    stageIndex = 2;
    const f = (c - 0.48) / 0.08;
    pLA = 9;
    pLV = 14 + 62 * f; // 14 -> 76 (strictly > pLA=9 and < pAo=80)
    pRA = 5;
    pRV = 6.5 + 4.5 * f; // 6.5 -> 11 (strictly > pRA=5 and < pPA=12)
    pAo = 80;
    pPA = 12;
    vLV = 120;
  } else if (c < 0.82) {
    // Stage 4: Ventricular Ejection — AV CLOSED, SL OPEN
    stageIndex = 3;
    const f = (c - 0.56) / 0.26;
    const arch = Math.sin(f * Math.PI);
    pLA = 8 + 2 * f;
    pLV = 84 + 38 * arch; // 84..122 (strictly > pAo)
    pAo = 81 + 36 * arch; // 81..117
    pRA = 4 + 1 * f;
    pRV = 14 + 12 * arch; // 14..26 (strictly > pPA)
    pPA = 12.5 + 11 * arch; // 12.5..23.5
    vLV = 120 - 70 * f;
  } else {
    // Stage 5: Isovolumetric Relaxation — ALL 4 VALVES STRICTLY CLOSED
    stageIndex = 4;
    const f = (c - 0.82) / 0.18;
    pLA = 10;
    pLV = 78 * (1 - f) + 12 * f; // 78 -> 12 (strictly > pLA=10 and < pAo)
    pAo = 100 - 6 * f; // 100 -> 94
    pRA = 5;
    pRV = 13 * (1 - f) + 6.5 * f; // 13 -> 6.5 (strictly > pRA=5 and < pPA)
    pPA = 16 - 2 * f; // 16 -> 14
    vLV = 50;
  }

  // Strictly pressure-driven valve states (guaranteed zero contradictions)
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
    stageIndex,
    phaseName: CARDIAC_STAGES[stageIndex].name,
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
