// DissolvingTheme.ts
// Direct mapping of the 43-color palette tokens to interface roles for KinderKidsSpace Chemistry Lab:
// Experiment 01 - The Mystery of Dissolving

import { PALETTE_43, PaletteColor } from "../ColorMix/ColorDefinitions";

// Quick lookup helper
export const getColorToken = (id: string): PaletteColor => {
  return PALETTE_43.find((c) => c.id === id) || PALETTE_43[0];
};

export const DISSOLVING_THEME = {
  // Primary brand accents mapped from 43 palette tokens
  brandPrimary: getColorToken("blue"), // #0000FF
  brandNavy: getColorToken("navy"), // #000080
  brandAzure: getColorToken("azure"), // #F0FFFF
  brandAqua: getColorToken("aqua"), // #00FFFF
  brandTeal: getColorToken("teal"), // #008080

  // Solute representations
  saltColor: getColorToken("white"), // #FFFFFF (Table Salt)
  saltAccent: getColorToken("azure"), // #F0FFFF
  saltBadge: getColorToken("blue"), // #0000FF

  sugarColor: getColorToken("ivory"), // #FFFFF0 (Sugar Crystals)
  sugarAccent: getColorToken("gold"), // #FFD700
  sugarBadge: getColorToken("orange"), // #FFA500

  // Temperature status tokens
  tempCold: getColorToken("turquoise"), // #40E0D0 (10°C Cold)
  tempRoom: getColorToken("aqua"), // #00FFFF (25°C Room)
  tempWarm: getColorToken("coral"), // #FF7F50 (50°C Warm)
  tempHot: getColorToken("orange_red"), // #FF4500

  // Particle ions (Microscopic view)
  sodiumIon: getColorToken("spring_green"), // #00FF7F (Na+)
  chlorideIon: getColorToken("gold"), // #FFD700 (Cl-)
  sucroseRing1: getColorToken("magenta"), // #FF00FF (Sucrose Ring)
  sucroseRing2: getColorToken("purple"), // #800080 (Sucrose Ring)

  // Equipment & Laboratory Materials
  workbenchSurface: getColorToken("ivory"), // #FFFFF0
  beakerGlass: getColorToken("azure"), // #F0FFFF
  stirringRod: getColorToken("light_gray"), // #D3D3D3
  measuringSpoon: getColorToken("slate_gray"), // #708090

  // State indicators
  saturatedWarning: getColorToken("coral"), // #FF7F50
  dissolvedSuccess: getColorToken("green"), // #008000
  neutralGray: getColorToken("dark_gray"), // #A9A9A9
};
