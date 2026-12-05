// DissolvingEngine.ts
// Scientific solubility, kinetics, and dissolution simulation model for KinderKidsSpace Chemistry Lab

export type SoluteType = "salt" | "sugar";
export type TemperatureMode = "cold" | "room" | "warm";
export type ActivityMode = "salt" | "sugar" | "stirring" | "temperature" | "saturation";

export interface DissolutionState {
  solute: SoluteType;
  scoopsAdded: number; // each scoop = 5g
  temperatureC: number; // 10, 25, or 50
  isStirring: boolean;
  waterVolumeMl: number; // default 100ml
  dissolvedGrams: number;
  undissolvedGrams: number;
  saturationLimitGrams: number;
  isSaturated: boolean;
  dissolutionProgressPercent: number; // 0 to 100
}

/**
 * Theoretical solubility in 100ml water:
 * - Table Salt (NaCl): ~35.7g at 10°C, 36.0g at 25°C, 36.8g at 50°C (relatively flat with temperature)
 * - Sugar (Sucrose C12H22O11): ~190g at 10°C, ~210g at 25°C, ~260g at 50°C (strongly temperature-dependent)
 * For educational simulation scaled to 5g scoops in demonstration volume (30ml water):
 * - At 25°C:
 *   - Salt saturation limit ~ 11g (~2.2 scoops)
 *   - Sugar saturation limit ~ 18g (~3.6 scoops) at 25°C; increases to ~26g at 50°C; drops to ~12g at 10°C.
 */
export function getSaturationLimit(solute: SoluteType, tempC: number): number {
  if (solute === "salt") {
    // Salt solubility increases very slightly with temperature (~35.7g to 36.8g/100ml)
    return Math.round(11 + (tempC - 20) * 0.04);
  } else {
    // Sugar solubility increases dramatically with temperature
    return Math.round(10 + (tempC / 10) * 3.2);
  }
}

/**
 * Calculates dissolution speed factor based on temperature and stirring:
 * - Stirring increases dissolution rate by ~2.5x by circulating fresh solvent
 * - Higher temperature increases particle collision velocity and kinetic energy
 */
export function getDissolutionSpeedFactor(tempC: number, isStirring: boolean): number {
  const tempFactor = 0.6 + (tempC / 50) * 0.9; // 10°C -> 0.78, 50°C -> 1.5
  const stirFactor = isStirring ? 2.5 : 1.0;
  return tempFactor * stirFactor;
}

export interface ScienceConceptSummary {
  soluteName: { en: string; te: string; hi: string };
  solventName: { en: string; te: string; hi: string };
  solutionName: { en: string; te: string; hi: string };
  microscopicDescription: { en: string; te: string; hi: string };
  particleType: "ions" | "molecules";
}

export function getSubstanceInfo(solute: SoluteType): ScienceConceptSummary {
  if (solute === "salt") {
    return {
      soluteName: { en: "Table Salt (Sodium Chloride, NaCl)", te: "సాధారణ ఉప్పు (NaCl)", hi: "नमक (सोडियम क्लोराइड)" },
      solventName: { en: "Pure Water (H2O)", te: "స్వచ్ఛమైన నీరు (H2O)", hi: "शुद्ध पानी (H2O)" },
      solutionName: { en: "Salt Water Solution (Saline)", te: "ఉప్పు నీటి ద్రావణం", hi: "नमक का घोल (नमकीन पानी)" },
      microscopicDescription: {
        en: "Salt crystals dissociate into positive Sodium ions (Na+) and negative Chloride ions (Cl-) surrounded by water molecule dipoles.",
        te: "ఉప్పు కణాలు నీటిలో సోడియం (Na+) మరియు క్లోరైడ్ (Cl-) అయాన్లుగా విడిపోయి విస్తరిస్తాయి.",
        hi: "नमक के क्रिस्टल धनात्मक सोडियम आयनों (Na+) और ऋणात्मक क्लोराइड आयनों (Cl-) में टूटकर पानी में फैल जाते हैं।",
      },
      particleType: "ions",
    };
  } else {
    return {
      soluteName: { en: "Granulated Sugar (Sucrose, C12H22O11)", te: "చక్కెర (సుక్రోజ్)", hi: "चीनी (सुक्रोज)" },
      solventName: { en: "Pure Water (H2O)", te: "స్వచ్ఛమైన నీరు (H2O)", hi: "शुద్ధ पानी (H2O)" },
      solutionName: { en: "Sweet Sugar Solution", te: "చక్కెర ద్రావణం", hi: "मीठा चीनी का घोल" },
      microscopicDescription: {
        en: "Sugar dissolves as intact, whole neutral sucrose molecules (C12H22O11 rings) that slip comfortably into spaces between water molecules.",
        te: "చక్కెర అయాన్లుగా కాకుండా పూర్తి అణువులుగా నీటి అణువుల మధ్య ఖాళీలలో కలిసిపోతుంది.",
        hi: "चीनी आयनों में नहीं टूटती, बल्कि पूरे अणुओं के रूप में पानी के अणुओं के बीच घुल जाती है।",
      },
      particleType: "molecules",
    };
  }
}
