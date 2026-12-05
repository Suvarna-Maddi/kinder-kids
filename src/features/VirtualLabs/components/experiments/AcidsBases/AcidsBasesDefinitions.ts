// AcidsBasesDefinitions.ts
// Domain data for "Acids, Bases & pH Rainbow" (pH 1 to 14 Virtual Chemistry Lab)

export type PhCategory = "strong-acid" | "weak-acid" | "neutral" | "weak-base" | "strong-base";
export type TestToolMode = "dropper" | "strip";

export interface PhSubstance {
  id: string;
  index: number;
  name: string;
  shortName: string;
  emoji: string;
  formula: string;
  ph: number;
  category: PhCategory;
  categoryLabel: string;
  /** Natural color of the liquid BEFORE adding Universal Indicator */
  initialColorHex: number;
  initialOpacity: number;
  /** Vivid Universal Indicator pH Rainbow color AFTER testing */
  indicatorColorHex: number;
  indicatorCss: string;
  /** Relative H+ ion visual ratio (0..100) for kid-friendly ion balance meter */
  hPlusRatio: number;
  tasteOrFeel: string;
  fact: string;
}

export const PH_SUBSTANCES: PhSubstance[] = [
  {
    id: "lemon",
    index: 0,
    name: "Lemon Juice",
    shortName: "Lemon",
    emoji: "🍋",
    formula: "C₆H₈O₇ (Citric Acid)",
    ph: 2.0,
    category: "strong-acid",
    categoryLabel: "Strong Acid",
    initialColorHex: 0xfef9c3,
    initialOpacity: 0.42,
    indicatorColorHex: 0xef4444,
    indicatorCss: "#ef4444",
    hPlusRatio: 92,
    tasteOrFeel: "Very sour",
    fact: "Packed with citric acid and abundant H⁺ ions — turns universal indicator bright crimson red!",
  },
  {
    id: "vinegar",
    index: 1,
    name: "Vinegar",
    shortName: "Vinegar",
    emoji: "🧪",
    formula: "CH₃COOH (Acetic Acid)",
    ph: 3.0,
    category: "strong-acid",
    categoryLabel: "Acidic",
    initialColorHex: 0xfef3c7,
    initialOpacity: 0.34,
    indicatorColorHex: 0xf97316,
    indicatorCss: "#f97316",
    hPlusRatio: 80,
    tasteOrFeel: "Sharp & tangy",
    fact: "Contains 5% acetic acid — turns universal indicator vibrant fiery orange at pH 3!",
  },
  {
    id: "apple",
    index: 2,
    name: "Orange / Apple Juice",
    shortName: "Juice",
    emoji: "🍊",
    formula: "C₄H₆O₅ (Malic Acid)",
    ph: 5.0,
    category: "weak-acid",
    categoryLabel: "Weak Acid",
    initialColorHex: 0xfde68a,
    initialOpacity: 0.45,
    indicatorColorHex: 0xeab308,
    indicatorCss: "#eab308",
    hPlusRatio: 64,
    tasteOrFeel: "Mildly tart",
    fact: "Mild fruit acids give a gentle pH of 5 — shifting the indicator to sunny golden yellow!",
  },
  {
    id: "water",
    index: 3,
    name: "Pure Distilled Water",
    shortName: "Water",
    emoji: "💧",
    formula: "H₂O (Pure Water)",
    ph: 7.0,
    category: "neutral",
    categoryLabel: "Neutral",
    initialColorHex: 0xe0f2fe,
    initialOpacity: 0.32,
    indicatorColorHex: 0x10b981,
    indicatorCss: "#10b981",
    hPlusRatio: 50,
    tasteOrFeel: "Pure & balanced",
    fact: "Equal H⁺ and OH⁻ ions make pure water perfectly neutral (pH 7) — glowing emerald green!",
  },
  {
    id: "baking-soda",
    index: 4,
    name: "Baking Soda Water",
    shortName: "Soda",
    emoji: "🥄",
    formula: "NaHCO₃ (Sodium Bicarbonate)",
    ph: 8.5,
    category: "weak-base",
    categoryLabel: "Weak Base",
    initialColorHex: 0xf1f5f9,
    initialOpacity: 0.48,
    indicatorColorHex: 0x06b6d4,
    indicatorCss: "#06b6d4",
    hPlusRatio: 35,
    tasteOrFeel: "Mildly alkaline",
    fact: "A gentle everyday base that neutralizes acids — turning indicator cool ocean teal!",
  },
  {
    id: "soap",
    index: 5,
    name: "Liquid Soap Solution",
    shortName: "Soap",
    emoji: "🧼",
    formula: "RCOO⁻Na⁺ (Alkaline Soap)",
    ph: 10.5,
    category: "strong-base",
    categoryLabel: "Base / Alkaline",
    initialColorHex: 0xe2e8f0,
    initialOpacity: 0.52,
    indicatorColorHex: 0x3b82f6,
    indicatorCss: "#3b82f6",
    hPlusRatio: 20,
    tasteOrFeel: "Slippery & soapy",
    fact: "Alkaline bases feel slippery and break down oils — turning indicator rich cobalt blue!",
  },
  {
    id: "cleaner",
    index: 6,
    name: "Household Bleach",
    shortName: "Bleach",
    emoji: "🧴",
    formula: "NaClO (Sodium Hypochlorite)",
    ph: 13.0,
    category: "strong-base",
    categoryLabel: "Strong Base",
    initialColorHex: 0xf8fafc,
    initialOpacity: 0.34,
    indicatorColorHex: 0x8b5cf6,
    indicatorCss: "#8b5cf6",
    hPlusRatio: 8,
    tasteOrFeel: "Strongly alkaline",
    fact: "Packed with hydroxide (OH⁻) ions — turns universal indicator deep royal violet at pH 13!",
  },
];

export const PH_SCALE_SEGMENTS = [
  { ph: 1, color: "#dc2626" },
  { ph: 2, color: "#ef4444" },
  { ph: 3, color: "#f97316" },
  { ph: 4, color: "#fb923c" },
  { ph: 5, color: "#eab308" },
  { ph: 6, color: "#a3e635" },
  { ph: 7, color: "#10b981" },
  { ph: 8, color: "#14b8a6" },
  { ph: 9, color: "#06b6d4" },
  { ph: 10, color: "#0ea5e9" },
  { ph: 11, color: "#3b82f6" },
  { ph: 12, color: "#6366f1" },
  { ph: 13, color: "#8b5cf6" },
  { ph: 14, color: "#7e22ce" },
];
