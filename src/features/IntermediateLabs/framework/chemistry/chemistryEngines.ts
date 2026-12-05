// framework/chemistry/chemistryEngines.ts
// Authoritative, deterministic CBSE / NCERT Class 11 & Class 12 Chemistry simulation engines.
// Every numerical model is derived directly from physical/analytical chemistry equations
// (stoichiometry, equilibrium Ka/Kb/Kc, Nernst equation, Arrhenius kinetics, calorimetry, Rf).

// ---------------------------------------------------------------------------
// 1. UNIVERSAL INDICATOR COLOR & EXACT pH ENGINE (Class 11 Sec C)
// ---------------------------------------------------------------------------

export function universalIndicatorColor(ph: number): { hex: string; name: string } {
  const clamped = Math.max(0, Math.min(14, ph));
  if (clamped < 1.5) return { hex: "#dc2626", name: "Deep Red (Strongly Acidic)" };
  if (clamped < 2.8) return { hex: "#ef4444", name: "Red (Strong Acid)" };
  if (clamped < 4.0) return { hex: "#f97316", name: "Orange-Red (Acidic)" };
  if (clamped < 5.2) return { hex: "#fb923c", name: "Orange (Moderately Acidic)" };
  if (clamped < 6.4) return { hex: "#facc15", name: "Yellow (Weakly Acidic)" };
  if (clamped < 7.5) return { hex: "#22c55e", name: "Green (Neutral)" };
  if (clamped < 8.8) return { hex: "#14b8a6", name: "Greenish-Blue (Weakly Basic)" };
  if (clamped < 10.2) return { hex: "#3b82f6", name: "Blue (Moderately Basic)" };
  if (clamped < 11.8) return { hex: "#4f46e5", name: "Indigo (Basic)" };
  return { hex: "#7c3aed", name: "Deep Violet (Strongly Basic)" };
}

/** Exact weak acid [H+] via quadratic formula: [H+]^2 + Ka[H+] - Ka*C = 0 */
export function computeWeakAcidPH(molarity: number, Ka = 1.8e-5): { ph: number; hPlus: number; alpha: number } {
  const c = Math.max(1e-7, molarity);
  const hPlus = (-Ka + Math.sqrt(Ka * Ka + 4 * Ka * c)) / 2;
  const effectiveH = Math.max(hPlus, 1e-7);
  return {
    ph: Number((-Math.log10(effectiveH)).toFixed(2)),
    hPlus: effectiveH,
    alpha: Math.min(1, hPlus / c),
  };
}

/** Exact strong acid pH (HCl monoprotic, H2SO4 ~2*M for dilute solutions) */
export function computeStrongAcidPH(molarity: number, basicity = 1): number {
  const hPlus = Math.max(1e-7, molarity * basicity);
  return Number((-Math.log10(hPlus)).toFixed(2));
}

/** Exact strong base pH (NaOH) */
export function computeStrongBasePH(molarity: number): number {
  const ohMinus = Math.max(1e-7, molarity);
  return Number((14 + Math.log10(ohMinus)).toFixed(2));
}

/** Common-ion buffer pH: CH3COOH + CH3COONa (acidic) or NH4OH + NH4Cl (basic) */
export function computeCommonIonPH(
  system: "acetic_acetate" | "ammonia_ammonium",
  weakConcM: number,
  saltConcM: number
): { ph: number; shift: number; basePh: number } {
  const K = 1.8e-5; // Both CH3COOH (Ka) and NH4OH (Kb) ≈ 1.8×10⁻⁵ at 298 K
  if (system === "acetic_acetate") {
    const basePh = computeWeakAcidPH(weakConcM, K).ph;
    if (saltConcM <= 1e-6) return { ph: basePh, shift: 0, basePh };
    // Exact equilibrium: [H+] = (-(Cs + Ka) + sqrt((Cs+Ka)^2 + 4*Ka*Ca)) / 2
    const b = saltConcM + K;
    const h = (-b + Math.sqrt(b * b + 4 * K * weakConcM)) / 2;
    const ph = Number((-Math.log10(Math.max(1e-14, h))).toFixed(2));
    return { ph, shift: Number((ph - basePh).toFixed(2)), basePh };
  } else {
    const basePOH = computeWeakAcidPH(weakConcM, K).ph;
    const basePh = Number((14 - basePOH).toFixed(2));
    if (saltConcM <= 1e-6) return { ph: basePh, shift: 0, basePh };
    const b = saltConcM + K;
    const oh = (-b + Math.sqrt(b * b + 4 * K * weakConcM)) / 2;
    const ph = Number((14 + Math.log10(Math.max(1e-14, oh))).toFixed(2));
    return { ph, shift: Number((ph - basePh).toFixed(2)), basePh };
  }
}

/** Strong acid (HCl) titrated with Strong base (NaOH): exact pH at any added volume */
export function computeStrongAcidStrongBaseTitrationPH(
  vAcidMl: number,
  mAcid: number,
  vBaseAddedMl: number,
  mBase: number
): number {
  const totalVol = Math.max(0.001, vAcidMl + vBaseAddedMl);
  const mmolAcid = vAcidMl * mAcid;
  const mmolBase = vBaseAddedMl * mBase;
  const diff = mmolAcid - mmolBase;
  if (Math.abs(diff) < 1e-6) return 7.0;
  if (diff > 0) {
    const h = diff / totalVol;
    return Number((-Math.log10(Math.max(1e-7, h))).toFixed(2));
  }
  const oh = -diff / totalVol;
  return Number((14 + Math.log10(Math.max(1e-7, oh))).toFixed(2));
}

// ---------------------------------------------------------------------------
// 2. CHEMICAL EQUILIBRIUM ENGINES (Class 11 Sec D: NCERT Exp 4.1 & 4.2)
// ---------------------------------------------------------------------------

/** Fe3+ + SCN- <=> [Fe(SCN)]2+ (Blood-red complex, Kc ≈ 138 L/mol) */
export function computeFeSCNEquilibrium(
  feStockMl: number,
  scnStockMl: number,
  baseMixMl = 2.5,
  totalVolMl = 20.0
): {
  feConc: number;
  scnConc: number;
  complexConc: number;
  absorbance: number;
  hexColor: string;
  direction: "forward" | "reference";
} {
  // NCERT kelm204.pdf p.3: 0.100 g FeCl3 (162.2 g/mol) / 100 mL => 0.00616 M
  // 0.100 g KSCN (97.18 g/mol) / 100 mL => 0.01029 M
  // Stock blood-red mix = 20 mL FeCl3 + 20 mL KSCN => 0.00308 M Fe3+, 0.005145 M SCN-
  const feInit = (baseMixMl * 0.00308 + feStockMl * 0.00616) / totalVolMl;
  const scnInit = (baseMixMl * 0.005145 + scnStockMl * 0.01029) / totalVolMl;
  const Kc = 138;
  // Kc = x / ((feInit - x)(scnInit - x)) => Kc*x^2 - (Kc*(fe+scn) + 1)*x + Kc*fe*scn = 0
  const A = Kc;
  const B = -(Kc * (feInit + scnInit) + 1);
  const C = Kc * feInit * scnInit;
  const complexConc = (-B - Math.sqrt(Math.max(0, B * B - 4 * A * C))) / (2 * A);
  const absorbance = Math.min(1, complexConc / 0.00055);
  // Interpolate pale orange-amber (#fde68a) -> blood red (#7f1d1d)
  const r = Math.round(250 - absorbance * 123);
  const g = Math.round(205 - absorbance * 176);
  const b = Math.round(130 - absorbance * 101);
  const hexColor = `#${r.toString(16).padStart(2, "0")}${g.toString(16).padStart(2, "0")}${b.toString(16).padStart(2, "0")}`;
  return {
    feConc: Number((feInit - complexConc).toExponential(2)),
    scnConc: Number((scnInit - complexConc).toExponential(2)),
    complexConc: Number(complexConc.toExponential(2)),
    absorbance: Number(absorbance.toFixed(3)),
    hexColor,
    direction: feStockMl > 0 || scnStockMl > 0 ? "forward" : "reference",
  };
}

/** [Co(H2O)6]2+ (Pink) + 4 Cl- <=> [CoCl4]2- (Blue) + 6 H2O */
export function computeCobaltChlorideEquilibrium(
  waterAddedMl: number,
  concHClAddedMl: number
): {
  blueFraction: number;
  hexColor: string;
  observedColor: string;
  dominantSpecies: string;
} {
  // Higher Cl- pushes right (Blue [CoCl4]2-), higher H2O pushes left (Pink [Co(H2O)6]2+)
  const score = concHClAddedMl * 1.15 - waterAddedMl * 1.45;
  const blueFraction = 1 / (1 + Math.exp(-score * 1.6));
  const r = Math.round(244 * (1 - blueFraction) + 29 * blueFraction);
  const g = Math.round(114 * (1 - blueFraction) + 78 * blueFraction);
  const b = Math.round(182 * (1 - blueFraction) + 216 * blueFraction);
  const hexColor = `#${r.toString(16).padStart(2, "0")}${g.toString(16).padStart(2, "0")}${b.toString(16).padStart(2, "0")}`;

  let observedColor = "Violet-Purple (Intermediate Equilibrium)";
  let dominantSpecies = "Comparable [Co(H₂O)₆]²⁺ and [CoCl₄]²⁻";
  if (blueFraction < 0.28) {
    observedColor = "Light Pink";
    dominantSpecies = "[Co(H₂O)₆]²⁺ (Octahedral aqua complex)";
  } else if (blueFraction < 0.45) {
    observedColor = "Pinkish-Lavender";
    dominantSpecies = "Predominantly [Co(H₂O)₆]²⁺";
  } else if (blueFraction > 0.72) {
    observedColor = "Deep Royal Blue";
    dominantSpecies = "[CoCl₄]²⁻ (Tetrahedral chloro complex)";
  } else if (blueFraction > 0.55) {
    observedColor = "Bluish-Violet";
    dominantSpecies = "Predominantly [CoCl₄]²⁻";
  }

  return {
    blueFraction: Number(blueFraction.toFixed(3)),
    hexColor,
    observedColor,
    dominantSpecies,
  };
}

// ---------------------------------------------------------------------------
// 3. VOLUMETRIC TITRATION ENGINE (Class 11 Sec E & Class 12 Sec J)
// ---------------------------------------------------------------------------

export interface StandardSolutionSpec {
  formula: string;
  molarMass: number; // g/mol
  targetMolarity: number;
  volumeMl: number;
}

export function computeStandardSolutionMolarity(
  weighedGrams: number,
  molarMass: number,
  volumeMl: number
): { requiredGrams: (targetM: number) => number; actualMolarity: number; errorPct: (targetM: number) => number } {
  const actualMolarity = (weighedGrams * 1000) / (molarMass * volumeMl);
  return {
    requiredGrams: (targetM: number) => Number(((targetM * molarMass * volumeMl) / 1000).toFixed(4)),
    actualMolarity: Number(actualMolarity.toFixed(4)),
    errorPct: (targetM: number) => Number((((actualMolarity - targetM) / targetM) * 100).toFixed(2)),
  };
}

export type TitrationKind =
  | "naoh_vs_oxalic"
  | "hcl_vs_na2co3"
  | "kmno4_vs_oxalic"
  | "kmno4_vs_mohr";

export interface TitrationStepState {
  volumeAddedMl: number;
  equivalenceMl: number;
  flaskColorHex: string;
  flaskOpacity: number;
  statusText: string;
  isEndPoint: boolean;
  isOverTitrated: boolean;
  warningText?: string;
}

/** Deterministic stoichiometric titration evaluator */
export function evaluateTitrationState(params: {
  kind: TitrationKind;
  standardMolarity: number; // Analyte in conical flask (M1)
  pipetteVolumeMl: number; // V1 (usually 10 or 20 mL)
  unknownBuretteMolarity: number; // True M2 in burette
  volumeAddedMl: number;
  indicatorAdded: boolean; // For acid-base titrations; self-indicator for KMnO4
  acidAdded?: boolean; // Dil. H2SO4 for KMnO4 redox titrations
  temperatureC?: number; // 50-60°C required for KMnO4 vs Oxalic Acid
}): TitrationStepState {
  const {
    kind,
    standardMolarity,
    pipetteVolumeMl,
    unknownBuretteMolarity,
    volumeAddedMl,
    indicatorAdded,
    acidAdded = true,
    temperatureC = 25,
  } = params;

  // Stoichiometry: a1 * M1 * V1 = a2 * M2 * V2  => V_eq = (a1 * M1 * V1) / (a2 * M2)
  let a1 = 1;
  let a2 = 1;
  if (kind === "naoh_vs_oxalic") {
    // H2C2O4 (a1=2) + 2 NaOH (a2=1)
    a1 = 2;
    a2 = 1;
  } else if (kind === "hcl_vs_na2co3") {
    // Na2CO3 (a1=2) + 2 HCl (a2=1)
    a1 = 2;
    a2 = 1;
  } else if (kind === "kmno4_vs_oxalic") {
    // 5 H2C2O4 (a1=2e-) + 2 KMnO4 (a2=5e-)
    a1 = 2;
    a2 = 5;
  } else if (kind === "kmno4_vs_mohr") {
    // 10 Mohr's salt (a1=1e-) + 2 KMnO4 (a2=5e-)
    a1 = 1;
    a2 = 5;
  }

  const equivalenceMl = Number(((a1 * standardMolarity * pipetteVolumeMl) / (a2 * unknownBuretteMolarity)).toFixed(2));
  const diff = volumeAddedMl - equivalenceMl;

  // Acid-base: NaOH vs Oxalic Acid (Phenolphthalein: colorless -> faint permanent pink)
  if (kind === "naoh_vs_oxalic") {
    if (!indicatorAdded) {
      return {
        volumeAddedMl,
        equivalenceMl,
        flaskColorHex: "#e0f2fe",
        flaskOpacity: 0.45,
        statusText: "No indicator added — solution remains colourless even past equivalence!",
        isEndPoint: false,
        isOverTitrated: false,
        warningText: "Add 2 drops of Phenolphthalein indicator to the conical flask first.",
      };
    }
    if (diff < -0.15) {
      return {
        volumeAddedMl,
        equivalenceMl,
        flaskColorHex: "#e0f2fe",
        flaskOpacity: 0.48,
        statusText: "Acidic (H₂C₂O₄ in excess) — phenolphthalein stays colourless.",
        isEndPoint: false,
        isOverTitrated: false,
      };
    }
    if (diff >= -0.15 && diff <= 0.2) {
      return {
        volumeAddedMl,
        equivalenceMl,
        flaskColorHex: "#fbcfe8",
        flaskOpacity: 0.72,
        statusText: "END POINT REACHED! Faint permanent pink colour persists for 30 s.",
        isEndPoint: true,
        isOverTitrated: false,
      };
    }
    return {
      volumeAddedMl,
      equivalenceMl,
      flaskColorHex: "#db2777",
      flaskOpacity: 0.88,
      statusText: "OVER-TITRATED! Deep magenta colour indicates excess NaOH.",
      isEndPoint: false,
      isOverTitrated: true,
      warningText: "Reset flask and titrate dropwise near the equivalence point!",
    };
  }

  // Acid-base: HCl vs Na2CO3 (Methyl Orange: yellow -> faint pinkish-red)
  if (kind === "hcl_vs_na2co3") {
    if (!indicatorAdded) {
      return {
        volumeAddedMl,
        equivalenceMl,
        flaskColorHex: "#e0f2fe",
        flaskOpacity: 0.45,
        statusText: "No Methyl Orange added — cannot visually detect endpoint.",
        isEndPoint: false,
        isOverTitrated: false,
        warningText: "Add 2–3 drops of Methyl Orange indicator to Na₂CO₃ solution.",
      };
    }
    if (diff < -0.15) {
      return {
        volumeAddedMl,
        equivalenceMl,
        flaskColorHex: "#fde047",
        flaskOpacity: 0.82,
        statusText: "Alkaline (Na₂CO₃ in excess) — Methyl Orange is bright yellow.",
        isEndPoint: false,
        isOverTitrated: false,
      };
    }
    if (diff >= -0.15 && diff <= 0.2) {
      return {
        volumeAddedMl,
        equivalenceMl,
        flaskColorHex: "#fb7185",
        flaskOpacity: 0.85,
        statusText: "END POINT REACHED! Yellow turns to distinct pinkish-red (onion-peel pink).",
        isEndPoint: true,
        isOverTitrated: false,
      };
    }
    return {
      volumeAddedMl,
      equivalenceMl,
      flaskColorHex: "#dc2626",
      flaskOpacity: 0.9,
      statusText: "OVER-TITRATED! Deep crimson-red indicates excess HCl.",
      isEndPoint: false,
      isOverTitrated: true,
      warningText: "Over-titrated! Refill conical flask and add HCl dropwise near endpoint.",
    };
  }

  // Redox: KMnO4 vs Oxalic Acid or Mohr's Salt (Self-Indicator)
  if (!acidAdded && volumeAddedMl > 0.2) {
    return {
      volumeAddedMl,
      equivalenceMl,
      flaskColorHex: "#78350f",
      flaskOpacity: 0.9,
      statusText: "BROWN TURBIDITY (MnO₂↓)! Dilute H₂SO₄ is missing — MnO₄⁻ reduced to brown MnO₂ instead of colourless Mn²⁺.",
      isEndPoint: false,
      isOverTitrated: false,
      warningText: "Always add 1 test tube (~10–20 mL) of dilute H₂SO₄ before titrating with KMnO₄!",
    };
  }

  if (kind === "kmno4_vs_oxalic" && temperatureC < 50 && volumeAddedMl > 0.2) {
    return {
      volumeAddedMl,
      equivalenceMl,
      flaskColorHex: "#a855f7",
      flaskOpacity: 0.78,
      statusText: `Reaction too slow at ${temperatureC}°C! KMnO₄ does not decolorise promptly — warm flask to 50–60°C.`,
      isEndPoint: false,
      isOverTitrated: false,
      warningText: "Heat the oxalic acid + dil. H₂SO₄ flask to 50–60°C before titrating (NCERT Exp 6.1).",
    };
  }

  if (kind === "kmno4_vs_oxalic" && temperatureC > 75) {
    return {
      volumeAddedMl,
      equivalenceMl,
      flaskColorHex: "#e0f2fe",
      flaskOpacity: 0.55,
      statusText: `OVERHEATED (${temperatureC}°C)! Oxalic acid begins decomposing into CO + CO₂ above 70°C.`,
      isEndPoint: false,
      isOverTitrated: false,
      warningText: "Keep temperature strictly between 50°C and 60°C — do not boil!",
    };
  }

  if (diff < -0.15) {
    const baseHex = kind === "kmno4_vs_mohr" ? "#ecfdf5" : "#e0f2fe";
    return {
      volumeAddedMl,
      equivalenceMl,
      flaskColorHex: baseHex,
      flaskOpacity: 0.52,
      statusText:
        kind === "kmno4_vs_oxalic"
          ? "Purple KMnO₄ decolorises to colourless Mn²⁺ (autocatalysed by Mn²⁺ at 55–60°C)."
          : "Purple KMnO₄ decolorises instantly as Fe²⁺ oxidises to Fe³⁺ in acidic medium.",
      isEndPoint: false,
      isOverTitrated: false,
    };
  }

  if (diff >= -0.15 && diff <= 0.2) {
    return {
      volumeAddedMl,
      equivalenceMl,
      flaskColorHex: "#f5d0fe",
      flaskOpacity: 0.76,
      statusText: "END POINT REACHED! Permanent light pink tinge persists (KMnO₄ self-indicator).",
      isEndPoint: true,
      isOverTitrated: false,
    };
  }

  return {
    volumeAddedMl,
    equivalenceMl,
    flaskColorHex: "#7e22ce",
    flaskOpacity: 0.92,
    statusText: "OVER-TITRATED! Deep purple colour indicates excess KMnO₄.",
    isEndPoint: false,
    isOverTitrated: true,
    warningText: "Excess KMnO₄ added! Reset conical flask and titrate dropwise near endpoint.",
  };
}

// ---------------------------------------------------------------------------
// 4. CHEMICAL KINETICS ENGINES (Class 12 Sec B: NCERT Exp 2.1, 2.2, 2.3)
// ---------------------------------------------------------------------------

/** Exp 2.1: Na2S2O3 + 2 HCl -> 2 NaCl + SO2 + H2O + S(colloidal turbidity)
 *  First-order in [S2O3^2-] and Arrhenius temperature dependence (Ea ≈ 48 kJ/mol). */
export function computeThiosulphateKinetics(
  volThioMl: number, // out of 50 mL total thiosulphate+water (0.1 M stock)
  tempC: number
): { concentrationM: number; timeSec: number; rateInvT: number } {
  const concM = (volThioMl * 0.1) / 50; // M before HCl (or proportional to [S2O3^2-])
  const T = tempC + 273.15;
  const Tref = 298.15; // 25°C reference
  const Ea = 48000; // J/mol
  const R = 8.314;
  // At 50 mL (0.10 M) & 25°C, t_ref = 38.0 s
  const arrheniusFactor = Math.exp((Ea / R) * (1 / T - 1 / Tref));
  const timeSec = Number(((38.0 * (0.1 / Math.max(0.01, concM))) * arrheniusFactor).toFixed(1));
  return {
    concentrationM: Number(concM.toFixed(3)),
    timeSec,
    rateInvT: Number((1 / Math.max(0.1, timeSec)).toFixed(4)),
  };
}

/** Exp 2.2: H2O2 + 2 I- + 2 H+ -> I2 + 2 H2O (starch-thiosulphate clock)
 *  Rate = k [H2O2][I-]; fixed [H2O2] & fixed S2O3^2- => 1/t proportional to [I-] */
export function computeIodidePeroxideClock(volKIMl: number, totalVolMl = 100): {
  kiConcM: number;
  timeSec: number;
  rateInvT: number;
} {
  // 0.1 M KI stock (5, 10, 15, 20, 25 mL in 100 mL total)
  const kiConcM = (volKIMl * 0.1) / totalVolMl;
  // At 20 mL (0.020 M), t = 42.0 s
  const timeSec = Number((42.0 * (0.02 / Math.max(0.002, kiConcM))).toFixed(1));
  return {
    kiConcM: Number(kiConcM.toFixed(4)),
    timeSec,
    rateInvT: Number((1 / Math.max(0.1, timeSec)).toFixed(4)),
  };
}

/** Exp 2.3: KIO3 + 3 Na2SO3 -> KI + 3 Na2SO4; IO3- + 5 I- + 6 H+ -> 3 I2 + 3 H2O (Landolt Iodine Clock) */
export function computeIodateSulphiteClock(volKIO3Ml: number): {
  kio3ConcM: number;
  timeSec: number;
  rateInvT: number;
} {
  // 0.05 M KIO3 (10, 20, 30, 40, 50 mL diluted to 100 mL total)
  const kio3ConcM = (volKIO3Ml * 0.05) / 100;
  // At 25 mL (0.0125 M), blue-black flash at 32.0 s
  const timeSec = Number((32.0 * (0.0125 / Math.max(0.002, kio3ConcM))).toFixed(1));
  return {
    kio3ConcM: Number(kio3ConcM.toFixed(4)),
    timeSec,
    rateInvT: Number((1 / Math.max(0.1, timeSec)).toFixed(4)),
  };
}

// ---------------------------------------------------------------------------
// 5. THERMOCHEMISTRY / CALORIMETRY ENGINES (Class 12 Sec C: NCERT Exp 3.1-3.3)
// ---------------------------------------------------------------------------

/** Exp 3.1: Enthalpy of dissolution (CuSO4.5H2O, anhydrous CuSO4, or KNO3) */
export function computeDissolutionCalorimetry(params: {
  salt: "cuso4_5h2o" | "kno3" | "cuso4_anhydrous";
  massGrams: number;
  waterVolumeMl: number;
  initialTempC: number;
  calorimeterConstantJPerK?: number; // W ≈ 42 J/K
}): {
  moles: number;
  deltaTC: number;
  finalTempC: number;
  heatJ: number;
  deltaHKJPerMol: number;
  processType: "Endothermic" | "Exothermic";
} {
  const { salt, massGrams, waterVolumeMl, initialTempC, calorimeterConstantJPerK = 42 } = params;
  const specs = {
    cuso4_5h2o: { M: 249.68, dH: 11.7 }, // +11.7 kJ/mol (endothermic)
    kno3: { M: 101.1, dH: 34.9 }, // +34.9 kJ/mol (strongly endothermic)
    cuso4_anhydrous: { M: 159.6, dH: -66.5 }, // -66.5 kJ/mol (exothermic hydration)
  }[salt];

  const moles = massGrams / specs.M;
  const heatCapacityTotal = waterVolumeMl * 4.184 + calorimeterConstantJPerK; // J/K
  // q_sol = -n * dH * 1000 => deltaT = q_sol / C_total
  const deltaTC = (-moles * specs.dH * 1000) / heatCapacityTotal;
  const finalTempC = initialTempC + deltaTC;
  const measuredHeatJ = heatCapacityTotal * deltaTC;
  const deltaHKJPerMol = -(measuredHeatJ / Math.max(1e-6, moles)) / 1000;

  return {
    moles: Number(moles.toFixed(4)),
    deltaTC: Number(deltaTC.toFixed(2)),
    finalTempC: Number(finalTempC.toFixed(2)),
    heatJ: Number(Math.abs(measuredHeatJ).toFixed(1)),
    deltaHKJPerMol: Number(deltaHKJPerMol.toFixed(2)),
    processType: specs.dH > 0 ? "Endothermic" : "Exothermic",
  };
}

/** Exp 3.2: Enthalpy of neutralisation of 1.0 M HCl + 1.0 M NaOH (ΔH° = -57.3 kJ/mol) */
export function computeNeutralisationCalorimetry(
  volumeEachMl: number,
  molarityM: number,
  initialTempC: number,
  calorimeterConstantJPerK = 42
): {
  molesWaterFormed: number;
  deltaTC: number;
  finalTempC: number;
  heatEvolvedJ: number;
  deltaHKJPerMol: number;
} {
  const moles = (volumeEachMl * molarityM) / 1000;
  const totalVol = volumeEachMl * 2;
  const heatCap = totalVol * 4.184 + calorimeterConstantJPerK;
  const trueDH = -57.3; // kJ/mol
  const heatEvolvedJ = -moles * trueDH * 1000;
  const deltaTC = heatEvolvedJ / heatCap;
  return {
    molesWaterFormed: Number(moles.toFixed(4)),
    deltaTC: Number(deltaTC.toFixed(2)),
    finalTempC: Number((initialTempC + deltaTC).toFixed(2)),
    heatEvolvedJ: Number(heatEvolvedJ.toFixed(1)),
    deltaHKJPerMol: Number((-heatEvolvedJ / Math.max(1e-6, moles) / 1000).toFixed(2)),
  };
}

/** Exp 3.3: Enthalpy of interaction (H-bond) between Chloroform (8.14 mL = 0.1 mol) & Acetone (7.34 mL = 0.1 mol) */
export function computeAcetoneChloroformMixing(
  molesEach: number, // 0.10 mol default per NCERT lelm103.pdf p.10
  initialTempC: number,
  calorimeterConstantJPerK = 28
): {
  volChloroformMl: number;
  volAcetoneMl: number;
  deltaTC: number;
  finalTempC: number;
  heatEvolvedJ: number;
  deltaHPerMolPairKJ: number;
} {
  // NCERT lelm103.pdf p.10: Chloroform M=119.5, d=1.47 g/mL (c=0.96 J/gK); Acetone M=58.0, d=0.79 g/mL (c=2.18 J/gK)
  const mChl = molesEach * 119.5;
  const mAce = molesEach * 58.0;
  const volChl = mChl / 1.47;
  const volAce = mAce / 0.79;
  const trueDHPerMolPair = -19.2; // kJ/mol of 1:1 H-bonded pair (~1.92 kJ for 0.1 mol each)
  const heatEvolvedJ = -molesEach * trueDHPerMolPair * 1000;
  const heatCap = calorimeterConstantJPerK + mChl * 0.96 + mAce * 2.18;
  const deltaTC = heatEvolvedJ / heatCap;
  return {
    volChloroformMl: Number(volChl.toFixed(2)),
    volAcetoneMl: Number(volAce.toFixed(2)),
    deltaTC: Number(deltaTC.toFixed(2)),
    finalTempC: Number((initialTempC + deltaTC).toFixed(2)),
    heatEvolvedJ: Number(heatEvolvedJ.toFixed(1)),
    deltaHPerMolPairKJ: Number((-heatEvolvedJ / Math.max(1e-6, molesEach) / 1000).toFixed(2)),
  };
}

// ---------------------------------------------------------------------------
// 6. ELECTROCHEMISTRY: DANIELL CELL NERNST ENGINE (Class 12 Sec D: Exp 4.1)
// ---------------------------------------------------------------------------

export function computeDaniellCellPotential(
  znConcM: number,
  cuConcM: number,
  tempC = 25
): {
  e0CellV: number;
  reactionQuotientQ: number;
  logQ: number;
  eCellV: number;
} {
  const e0CellV = 1.1; // E°(Cu2+/Cu) = +0.34 V; E°(Zn2+/Zn) = -0.76 V => E°cell = 1.10 V
  const T = tempC + 273.15;
  const nernstPrefactor = (2.303 * 8.314 * T) / (2 * 96487); // 0.02958 V at 298.15 K
  const Q = Math.max(1e-6, znConcM) / Math.max(1e-6, cuConcM);
  const logQ = Math.log10(Q);
  const eCellV = e0CellV - nernstPrefactor * logQ;
  return {
    e0CellV,
    reactionQuotientQ: Number(Q.toFixed(4)),
    logQ: Number(logQ.toFixed(4)),
    eCellV: Number(eCellV.toFixed(4)),
  };
}

// ---------------------------------------------------------------------------
// 7. CHROMATOGRAPHY Rf ENGINE (Class 12 Sec E: NCERT Exp 5.1 & 5.2)
// ---------------------------------------------------------------------------

export interface ChromatographySpot {
  id: string;
  name: string;
  colorHex: string;
  rfTrue: number;
  distanceCm: number;
}

export function computeChromatographySpots(
  kind: "spinach_leaf" | "flower_extract" | "pb_cu_cations" | "co_ni_cations",
  solventFrontCm: number
): ChromatographySpot[] {
  const catalog: Record<typeof kind, { id: string; name: string; colorHex: string; rfTrue: number }[]> = {
    spinach_leaf: [
      { id: "chl-b", name: "Chlorophyll b (Yellow-Green)", colorHex: "#84cc16", rfTrue: 0.45 },
      { id: "chl-a", name: "Chlorophyll a (Blue-Green)", colorHex: "#15803d", rfTrue: 0.65 },
      { id: "xanth", name: "Xanthophyll (Yellow)", colorHex: "#eab308", rfTrue: 0.72 },
      { id: "carot", name: "β-Carotene (Orange)", colorHex: "#f97316", rfTrue: 0.94 },
    ],
    flower_extract: [
      { id: "antho", name: "Anthocyanin (Crimson-Pink)", colorHex: "#e11d48", rfTrue: 0.36 },
      { id: "flavo", name: "Flavonol (Lemon Yellow)", colorHex: "#facc15", rfTrue: 0.62 },
      { id: "carot-f", name: "Carotenoid (Deep Orange)", colorHex: "#ea580c", rfTrue: 0.88 },
    ],
    pb_cu_cations: [
      { id: "pb", name: "Pb²⁺ (Black with H₂S / Yellow with K₂CrO₄)", colorHex: "#eab308", rfTrue: 0.24 },
      { id: "cu", name: "Cu²⁺ (Deep Blue with NH₃ / Brown with K₄[Fe(CN)₆])", colorHex: "#2563eb", rfTrue: 0.76 },
    ],
    co_ni_cations: [
      { id: "ni", name: "Ni²⁺ (Rosy-Red band with DMG + NH₃)", colorHex: "#f43f5e", rfTrue: 0.31 },
      { id: "co", name: "Co²⁺ (Blue/Yellow-Brown band with Rubeanic/NH₄SCN)", colorHex: "#0284c7", rfTrue: 0.81 },
    ],
  };

  return catalog[kind].map((s) => ({
    ...s,
    distanceCm: Number((s.rfTrue * solventFrontCm).toFixed(2)),
  }));
}

// ---------------------------------------------------------------------------
// 8. COMPLETE CBSE 2026-27 SALT ANALYSIS ENGINE (Class 11 & Class 12)
// 13 Official CBSE Cations (As3+ and Cd2+ strictly excluded per CBSE 2026-27)
// Class 11: 11 Anions | Class 12: 12 Anions (adds C2O4^2- Oxalate)
// ---------------------------------------------------------------------------

export interface CationSpec {
  id: string;
  symbol: string;
  name: string;
  group: "Group 0" | "Group I" | "Group II" | "Group III" | "Group IV" | "Group V" | "Group VI";
  saltColorHex: string;
  saltColorLabel: string;
  flameColorHex: string | null;
  flameLabel: string;
  groupReagent: string;
  groupObservation: string;
  groupPptColorHex: string;
  confirmatoryReagent: string;
  confirmatoryObservation: string;
  confirmatoryColorHex: string;
  equation: string;
}

export interface AnionSpec {
  id: string;
  symbol: string;
  name: string;
  group: "Dil. H₂SO₄ Group" | "Conc. H₂SO₄ Group" | "Independent Group";
  class12Only?: boolean;
  prelimTestKey: "dil_h2so4" | "conc_h2so4" | "independent";
  prelimObservation: string;
  gasColorHex: string | null;
  effervescence: boolean;
  confirmatoryReagent: string;
  confirmatoryObservation: string;
  confirmatoryColorHex: string;
  equation: string;
}

export const CBSE_CATIONS_13: CationSpec[] = [
  {
    id: "NH4+",
    symbol: "NH₄⁺",
    name: "Ammonium",
    group: "Group 0",
    saltColorHex: "#f8fafc",
    saltColorLabel: "Colourless / White crystalline",
    flameColorHex: null,
    flameLabel: "No characteristic flame colour",
    groupReagent: "NaOH solution (warm)",
    groupObservation: "Pungent ammoniacal smell; dense white fumes with glass rod dipped in conc. HCl.",
    groupPptColorHex: "#f1f5f9",
    confirmatoryReagent: "Nessler's reagent (K₂[HgI₄] + KOH)",
    confirmatoryObservation: "Reddish-brown precipitate of iodide of Millon's base.",
    confirmatoryColorHex: "#9a3412",
    equation: "NH₄⁺ + OH⁻ → NH₃↑ + H₂O;  2K₂[HgI₄] + NH₃ + 3KOH → H₂N·HgO·HgI↓ (brown) + 7KI + 2H₂O",
  },
  {
    id: "Pb2+",
    symbol: "Pb²⁺",
    name: "Lead(II)",
    group: "Group I",
    saltColorHex: "#f8fafc",
    saltColorLabel: "White crystalline",
    flameColorHex: null,
    flameLabel: "No persistent flame colour (pale bluish-white flash)",
    groupReagent: "Dilute HCl",
    groupObservation: "White crystalline precipitate of PbCl₂ (soluble in hot water).",
    groupPptColorHex: "#f8fafc",
    confirmatoryReagent: "KI solution / K₂CrO₄ solution",
    confirmatoryObservation: "Bright yellow precipitate of PbI₂ (recrystallises as golden spangles on cooling) / Yellow PbCrO₄.",
    confirmatoryColorHex: "#facc15",
    equation: "Pb²⁺ + 2Cl⁻ → PbCl₂↓ (white);  Pb²⁺ + 2I⁻ → PbI₂↓ (bright yellow)",
  },
  {
    id: "Cu2+",
    symbol: "Cu²⁺",
    name: "Copper(II)",
    group: "Group II",
    saltColorHex: "#38bdf8",
    saltColorLabel: "Blue / Bluish-green crystalline",
    flameColorHex: "#10b981",
    flameLabel: "Bluish-green flame",
    groupReagent: "Dilute HCl + H₂S gas",
    groupObservation: "Black precipitate of CuS insoluble in yellow ammonium sulphide.",
    groupPptColorHex: "#1e293b",
    confirmatoryReagent: "Excess NH₄OH / K₄[Fe(CN)₆]",
    confirmatoryObservation: "Deep royal blue solution [Cu(NH₃)₄]²⁺; chocolate-brown ppt Cu₂[Fe(CN)₆] with K₄[Fe(CN)₆].",
    confirmatoryColorHex: "#7c2d12",
    equation: "Cu²⁺ + H₂S → CuS↓ (black) + 2H⁺;  2Cu²⁺ + [Fe(CN)₆]⁴⁻ → Cu₂[Fe(CN)₆]↓ (chocolate brown)",
  },
  {
    id: "Al3+",
    symbol: "Al³⁺",
    name: "Aluminium",
    group: "Group III",
    saltColorHex: "#f8fafc",
    saltColorLabel: "White crystalline",
    flameColorHex: null,
    flameLabel: "No characteristic flame colour",
    groupReagent: "Solid NH₄Cl + Excess NH₄OH",
    groupObservation: "Gelatinous white precipitate of Al(OH)₃.",
    groupPptColorHex: "#e2e8f0",
    confirmatoryReagent: "Blue Litmus Lake Test (Dil. HCl + Blue Litmus + NH₄OH)",
    confirmatoryObservation: "Floating blue lake of Al(OH)₃ adsorbing litmus dye in a colourless solution.",
    confirmatoryColorHex: "#3b82f6",
    equation: "Al³⁺ + 3NH₄OH → Al(OH)₃↓ (gelatinous white) + 3NH₄⁺",
  },
  {
    id: "Fe3+",
    symbol: "Fe³⁺",
    name: "Iron(III) / Ferric",
    group: "Group III",
    saltColorHex: "#d97706",
    saltColorLabel: "Yellowish-brown",
    flameColorHex: null,
    flameLabel: "No characteristic flame colour",
    groupReagent: "Solid NH₄Cl + Excess NH₄OH",
    groupObservation: "Reddish-brown gelatinous precipitate of Fe(OH)₃.",
    groupPptColorHex: "#9a3412",
    confirmatoryReagent: "K₄[Fe(CN)₆] or KSCN solution",
    confirmatoryObservation: "Prussian blue precipitate Fe₄[Fe(CN)₆]₃ (or blood-red [Fe(SCN)]²⁺ with KSCN).",
    confirmatoryColorHex: "#1e3a8a",
    equation: "Fe³⁺ + 3NH₄OH → Fe(OH)₃↓ (red-brown);  4Fe³⁺ + 3[Fe(CN)₆]⁴⁻ → Fe₄[Fe(CN)₆]₃↓ (Prussian blue)",
  },
  {
    id: "Zn2+",
    symbol: "Zn²⁺",
    name: "Zinc",
    group: "Group IV",
    saltColorHex: "#f8fafc",
    saltColorLabel: "White crystalline",
    flameColorHex: null,
    flameLabel: "No characteristic flame colour",
    groupReagent: "NH₄Cl + NH₄OH + H₂S gas",
    groupObservation: "Dirty white precipitate of ZnS.",
    groupPptColorHex: "#cbd5e1",
    confirmatoryReagent: "NaOH (dropwise then excess) / K₄[Fe(CN)₆]",
    confirmatoryObservation: "White ppt soluble in excess NaOH (Na₂ZnO₂); bluish-white ppt with K₄[Fe(CN)₆].",
    confirmatoryColorHex: "#bfdbfe",
    equation: "Zn²⁺ + S²⁻ → ZnS↓ (dirty white);  2Zn²⁺ + [Fe(CN)₆]⁴⁻ → Zn₂[Fe(CN)₆]↓ (bluish-white)",
  },
  {
    id: "Mn2+",
    symbol: "Mn²⁺",
    name: "Manganese(II)",
    group: "Group IV",
    saltColorHex: "#fbcfe8",
    saltColorLabel: "Light flesh-pink",
    flameColorHex: null,
    flameLabel: "No characteristic flame colour",
    groupReagent: "NH₄Cl + NH₄OH + H₂S gas",
    groupObservation: "Buff / flesh-coloured precipitate of MnS.",
    groupPptColorHex: "#fdba74",
    confirmatoryReagent: "NaOH + Br₂ water (or PbO₂ + conc. HNO₃)",
    confirmatoryObservation: "White Mn(OH)₂ turns brown MnO(OH)₂; purple MnO₄⁻ colour with PbO₂ + conc. HNO₃.",
    confirmatoryColorHex: "#9333ea",
    equation: "Mn²⁺ + S²⁻ → MnS↓ (buff);  2Mn²⁺ + 5PbO₂ + 4H⁺ → 2MnO₄⁻ (purple) + 5Pb²⁺ + 2H₂O",
  },
  {
    id: "Ni2+",
    symbol: "Ni²⁺",
    name: "Nickel(II)",
    group: "Group IV",
    saltColorHex: "#4ade80",
    saltColorLabel: "Bright emerald-green",
    flameColorHex: null,
    flameLabel: "No characteristic flame colour",
    groupReagent: "NH₄Cl + NH₄OH + H₂S gas",
    groupObservation: "Black precipitate of NiS.",
    groupPptColorHex: "#0f172a",
    confirmatoryReagent: "Dimethylglyoxime (DMG) + NH₄OH",
    confirmatoryObservation: "Brilliant rosy-red precipitate of Nickel(II) dimethylglyoximate.",
    confirmatoryColorHex: "#f43f5e",
    equation: "Ni²⁺ + 2DMG + 2NH₄OH → [Ni(DMG)₂]↓ (rosy-red) + 2NH₄⁺ + 2H₂O",
  },
  {
    id: "Co2+",
    symbol: "Co²⁺",
    name: "Cobalt(II)",
    group: "Group IV",
    saltColorHex: "#f472b6",
    saltColorLabel: "Pink / Reddish-violet",
    flameColorHex: null,
    flameLabel: "No characteristic flame colour",
    groupReagent: "NH₄Cl + NH₄OH + H₂S gas",
    groupObservation: "Black precipitate of CoS.",
    groupPptColorHex: "#0f172a",
    confirmatoryReagent: "KNO₂ + CH₃COOH (or NH₄SCN + amyl alcohol)",
    confirmatoryObservation: "Yellow crystalline ppt K₃[Co(NO₂)₆] (or deep blue organic layer with NH₄SCN).",
    confirmatoryColorHex: "#eab308",
    equation: "Co²⁺ + 7NO₂⁻ + 3K⁺ + 2H⁺ → K₃[Co(NO₂)₆]↓ (yellow) + NO↑ + H₂O",
  },
  {
    id: "Ba2+",
    symbol: "Ba²⁺",
    name: "Barium",
    group: "Group V",
    saltColorHex: "#f8fafc",
    saltColorLabel: "White crystalline",
    flameColorHex: "#84cc16",
    flameLabel: "Apple-green (grassy green) flame",
    groupReagent: "NH₄Cl + NH₄OH + (NH₄)₂CO₃",
    groupObservation: "White precipitate of BaCO₃.",
    groupPptColorHex: "#f8fafc",
    confirmatoryReagent: "K₂CrO₄ solution in acetic acid",
    confirmatoryObservation: "Yellow precipitate of BaCrO₄ insoluble in acetic acid.",
    confirmatoryColorHex: "#facc15",
    equation: "Ba²⁺ + CO₃²⁻ → BaCO₃↓ (white);  Ba²⁺ + CrO₄²⁻ → BaCrO₄↓ (yellow)",
  },
  {
    id: "Sr2+",
    symbol: "Sr²⁺",
    name: "Strontium",
    group: "Group V",
    saltColorHex: "#f8fafc",
    saltColorLabel: "White crystalline",
    flameColorHex: "#dc2626",
    flameLabel: "Crimson-red flame",
    groupReagent: "NH₄Cl + NH₄OH + (NH₄)₂CO₃",
    groupObservation: "White precipitate of SrCO₃.",
    groupPptColorHex: "#f8fafc",
    confirmatoryReagent: "(NH₄)₂SO₄ solution (warm)",
    confirmatoryObservation: "White precipitate of SrSO₄ after warming.",
    confirmatoryColorHex: "#f1f5f9",
    equation: "Sr²⁺ + CO₃²⁻ → SrCO₃↓;  Sr²⁺ + SO₄²⁻ → SrSO₄↓ (white)",
  },
  {
    id: "Ca2+",
    symbol: "Ca²⁺",
    name: "Calcium",
    group: "Group V",
    saltColorHex: "#f8fafc",
    saltColorLabel: "White crystalline",
    flameColorHex: "#ea580c",
    flameLabel: "Brick-red flame",
    groupReagent: "NH₄Cl + NH₄OH + (NH₄)₂CO₃",
    groupObservation: "White precipitate of CaCO₃.",
    groupPptColorHex: "#f8fafc",
    confirmatoryReagent: "(NH₄)₂C₂O₄ (Ammonium oxalate) + NH₄OH",
    confirmatoryObservation: "White crystalline precipitate of Calcium oxalate (CaC₂O₄).",
    confirmatoryColorHex: "#f8fafc",
    equation: "Ca²⁺ + C₂O₄²⁻ → CaC₂O₄↓ (white)",
  },
  {
    id: "Mg2+",
    symbol: "Mg²⁺",
    name: "Magnesium",
    group: "Group VI",
    saltColorHex: "#f8fafc",
    saltColorLabel: "White crystalline",
    flameColorHex: null,
    flameLabel: "No characteristic flame colour",
    groupReagent: "NH₄Cl + NH₄OH + Na₂HPO₄ (scratch tube walls)",
    groupObservation: "White crystalline precipitate of Magnesium ammonium phosphate Mg(NH₄)PO₄.",
    groupPptColorHex: "#f8fafc",
    confirmatoryReagent: "Magneson reagent (p-nitrobenzeneazoresorcinol) + NaOH",
    confirmatoryObservation: "Sky-blue precipitate / blue lake confirms Mg²⁺.",
    confirmatoryColorHex: "#0ea5e9",
    equation: "Mg²⁺ + NH₄⁺ + HPO₄²⁻ + OH⁻ → Mg(NH₄)PO₄↓ (white) + H₂O",
  },
];

export const CBSE_ANIONS_ALL: AnionSpec[] = [
  {
    id: "CO3^2-",
    symbol: "CO₃²⁻",
    name: "Carbonate",
    group: "Dil. H₂SO₄ Group",
    prelimTestKey: "dil_h2so4",
    prelimObservation: "Brisk effervescence of colourless, odourless CO₂ gas.",
    gasColorHex: "#f8fafc",
    effervescence: true,
    confirmatoryReagent: "Lime Water [Ca(OH)₂]",
    confirmatoryObservation: "Lime water turns milky (CaCO₃↓); milkiness disappears on passing excess CO₂.",
    confirmatoryColorHex: "#f1f5f9",
    equation: "CO₃²⁻ + 2H⁺ → CO₂↑ + H₂O;  Ca(OH)₂ + CO₂ → CaCO₃↓ (milky) + H₂O",
  },
  {
    id: "S^2-",
    symbol: "S²⁻",
    name: "Sulphide",
    group: "Dil. H₂SO₄ Group",
    prelimTestKey: "dil_h2so4",
    prelimObservation: "Colourless H₂S gas with characteristic smell of rotten eggs.",
    gasColorHex: "#e2e8f0",
    effervescence: true,
    confirmatoryReagent: "Lead acetate paper / Sodium nitroprusside",
    confirmatoryObservation: "Lead acetate paper turns silvery-black (PbS); purple-violet colour with sodium nitroprusside.",
    confirmatoryColorHex: "#6d28d9",
    equation: "S²⁻ + 2H⁺ → H₂S↑;  (CH₃COO)₂Pb + H₂S → PbS↓ (black) + 2CH₃COOH",
  },
  {
    id: "SO3^2-",
    symbol: "SO₃²⁻",
    name: "Sulphite",
    group: "Dil. H₂SO₄ Group",
    prelimTestKey: "dil_h2so4",
    prelimObservation: "Colourless SO₂ gas with suffocating smell of burning sulphur.",
    gasColorHex: "#f1f5f9",
    effervescence: true,
    confirmatoryReagent: "Acidified K₂Cr₂O₇ paper / BaCl₂ + dil. HCl",
    confirmatoryObservation: "Orange K₂Cr₂O₇ paper turns green (Cr³⁺); white BaSO₃ ppt dissolves in dil. HCl.",
    confirmatoryColorHex: "#16a34a",
    equation: "SO₃²⁻ + 2H⁺ → SO₂↑ + H₂O;  Cr₂O₇²⁻ + 3SO₂ + 2H⁺ → 2Cr³⁺ (green) + 3SO₄²⁻ + H₂O",
  },
  {
    id: "NO2-",
    symbol: "NO₂⁻",
    name: "Nitrite",
    group: "Dil. H₂SO₄ Group",
    prelimTestKey: "dil_h2so4",
    prelimObservation: "Reddish-brown pungent NO₂ fumes evolved directly with dilute H₂SO₄.",
    gasColorHex: "#b45309",
    effervescence: true,
    confirmatoryReagent: "Starch-KI paper / Acidified FeSO₄",
    confirmatoryObservation: "Moist starch-KI paper turns blue-black immediately.",
    confirmatoryColorHex: "#1e3a8a",
    equation: "2NO₂⁻ + 2H⁺ → NO↑ + NO₂↑ (brown) + H₂O;  2NO₂⁻ + 2I⁻ + 4H⁺ → I₂ (blue with starch) + 2NO + 2H₂O",
  },
  {
    id: "Cl-",
    symbol: "Cl⁻",
    name: "Chloride",
    group: "Conc. H₂SO₄ Group",
    prelimTestKey: "conc_h2so4",
    prelimObservation: "Colourless pungent HCl gas giving dense white fumes with NH₄OH-dipped glass rod.",
    gasColorHex: "#f8fafc",
    effervescence: true,
    confirmatoryReagent: "AgNO₃ + dil. HNO₃ / Chromyl Chloride Test",
    confirmatoryObservation: "Curdy white AgCl precipitate completely soluble in NH₄OH; yellow PbCrO₄ in chromyl chloride test.",
    confirmatoryColorHex: "#f8fafc",
    equation: "Cl⁻ + Ag⁺ → AgCl↓ (curdy white);  AgCl + 2NH₃ → [Ag(NH₃)₂]⁺ + Cl⁻ (soluble)",
  },
  {
    id: "Br-",
    symbol: "Br⁻",
    name: "Bromide",
    group: "Conc. H₂SO₄ Group",
    prelimTestKey: "conc_h2so4",
    prelimObservation: "Reddish-brown vapours of Br₂ intensifying on adding MnO₂.",
    gasColorHex: "#c2410c",
    effervescence: true,
    confirmatoryReagent: "AgNO₃ / Chlorine water + CHCl₃ Layer Test",
    confirmatoryObservation: "Pale yellow AgBr ppt sparingly soluble in NH₄OH; orange-brown organic CHCl₃ layer.",
    confirmatoryColorHex: "#ea580c",
    equation: "2Br⁻ + Cl₂ → Br₂ (orange-brown in CHCl₃) + 2Cl⁻;  Ag⁺ + Br⁻ → AgBr↓ (pale yellow)",
  },
  {
    id: "I-",
    symbol: "I⁻",
    name: "Iodide",
    group: "Conc. H₂SO₄ Group",
    prelimTestKey: "conc_h2so4",
    prelimObservation: "Deep violet vapours of I₂ turning starch paper blue-black.",
    gasColorHex: "#7e22ce",
    effervescence: true,
    confirmatoryReagent: "AgNO₃ / Chlorine water + CHCl₃ Layer Test",
    confirmatoryObservation: "Yellow AgI ppt insoluble in NH₄OH; violet organic CHCl₃ layer.",
    confirmatoryColorHex: "#9333ea",
    equation: "2I⁻ + Cl₂ → I₂ (violet in CHCl₃) + 2Cl⁻;  Ag⁺ + I⁻ → AgI↓ (yellow)",
  },
  {
    id: "NO3-",
    symbol: "NO₃⁻",
    name: "Nitrate",
    group: "Conc. H₂SO₄ Group",
    prelimTestKey: "conc_h2so4",
    prelimObservation: "Light brown NO₂ fumes with conc. H₂SO₄ that intensify strongly on adding Copper turnings.",
    gasColorHex: "#92400e",
    effervescence: true,
    confirmatoryReagent: "Brown Ring Test (Fresh FeSO₄ + Conc. H₂SO₄ along walls)",
    confirmatoryObservation: "Distinct dark brown ring of [Fe(H₂O)₅(NO)]²⁺ forms at the junction of the two layers.",
    confirmatoryColorHex: "#78350f",
    equation: "NO₃⁻ + 3Fe²⁺ + 4H⁺ → NO + 3Fe³⁺ + 2H₂O;  [Fe(H₂O)₆]²⁺ + NO → [Fe(H₂O)₅(NO)]²⁺ (brown ring) + H₂O",
  },
  {
    id: "CH3COO-",
    symbol: "CH₃COO⁻",
    name: "Acetate",
    group: "Conc. H₂SO₄ Group",
    prelimTestKey: "conc_h2so4",
    prelimObservation: "Colourless vapours with sharp vinegar smell (CH₃COOH).",
    gasColorHex: "#e2e8f0",
    effervescence: false,
    confirmatoryReagent: "Neutral FeCl₃ / Ester Test (Ethanol + Conc. H₂SO₄)",
    confirmatoryObservation: "Deep reddish-brown coloration with neutral FeCl₃; pleasant fruity ethyl acetate odour.",
    confirmatoryColorHex: "#b91c1c",
    equation: "3CH₃COO⁻ + Fe³⁺ + 2H₂O → [Fe(OH)₂(CH₃COO)₃] (reddish-brown);  CH₃COOH + C₂H₅OH → CH₃COOC₂H₅ + H₂O",
  },
  {
    id: "C2O4^2-",
    symbol: "C₂O₄²⁻",
    name: "Oxalate",
    group: "Conc. H₂SO₄ Group",
    class12Only: true,
    prelimTestKey: "conc_h2so4",
    prelimObservation: "Colourless CO + CO₂ gases with conc. H₂SO₄ (CO₂ turns lime water milky; CO burns with blue flame).",
    gasColorHex: "#e2e8f0",
    effervescence: true,
    confirmatoryReagent: "CaCl₂ (white ppt) + Warm Acidified KMnO₄",
    confirmatoryObservation: "White CaC₂O₄ ppt soluble in dil. H₂SO₄ that discharges pink colour of warm KMnO₄.",
    confirmatoryColorHex: "#f5d0fe",
    equation: "5C₂O₄²⁻ + 2MnO₄⁻ + 16H⁺ → 2Mn²⁺ (colourless) + 10CO₂↑ + 8H₂O",
  },
  {
    id: "SO4^2-",
    symbol: "SO₄²⁻",
    name: "Sulphate",
    group: "Independent Group",
    prelimTestKey: "independent",
    prelimObservation: "No gas evolved with dil. H₂SO₄ or conc. H₂SO₄ — proceed to independent tests.",
    gasColorHex: null,
    effervescence: false,
    confirmatoryReagent: "BaCl₂ solution + Conc. HCl",
    confirmatoryObservation: "Heavy white precipitate of BaSO₄ completely insoluble in conc. HCl and conc. HNO₃.",
    confirmatoryColorHex: "#f8fafc",
    equation: "SO₄²⁻ + Ba²⁺ → BaSO₄↓ (white, insoluble in conc. HCl)",
  },
  {
    id: "PO4^3-",
    symbol: "PO₄³⁻",
    name: "Phosphate",
    group: "Independent Group",
    prelimTestKey: "independent",
    prelimObservation: "No gas evolved with dil. H₂SO₄ or conc. H₂SO₄ — proceed to independent tests.",
    gasColorHex: null,
    effervescence: false,
    confirmatoryReagent: "Conc. HNO₃ + Ammonium Molybdate (warm)",
    confirmatoryObservation: "Canary-yellow crystalline precipitate of Ammonium phosphomolybdate.",
    confirmatoryColorHex: "#facc15",
    equation: "H₃PO₄ + 12(NH₄)₂MoO₄ + 21HNO₃ → (NH₄)₃[PMo₁₂O₄₀]↓ (canary yellow) + 21NH₄NO₃ + 12H₂O",
  },
];

export function getAnionsForClass(year: 11 | 12): AnionSpec[] {
  return year === 11 ? CBSE_ANIONS_ALL.filter((a) => !a.class12Only) : CBSE_ANIONS_ALL;
}
