// ColorMixingEngine.ts
// Calibrated subtractive pigment mixing model for KinderKidsSpace Chemistry Lab

export type PrimaryColorKey = "red" | "yellow" | "blue";

export interface ColorComposition {
  red: number; // units added
  yellow: number;
  blue: number;
}

export interface ColorMixResult {
  hex: string;
  threeColor: [number, number, number]; // normalized RGB for Three.js
  name: { en: string; te: string; hi: string };
  category: "primary" | "secondary" | "tertiary" | "neutral" | "empty";
  isSecondaryMatch: "orange" | "green" | "purple" | null;
  explanation: { en: string; te: string; hi: string };
  formula: string;
}

export const PRIMARY_DEFINITIONS: Record<
  PrimaryColorKey,
  {
    name: { en: string; te: string; hi: string };
    hex: string;
    rgb: [number, number, number];
    iconColor: string;
  }
> = {
  red: {
    name: { en: "Primary Red", te: "ఎరుపు రంగు", hi: "प्राथमिक लाल" },
    hex: "#EF4444",
    rgb: [0.937, 0.267, 0.267],
    iconColor: "#ef4444",
  },
  yellow: {
    name: { en: "Primary Yellow", te: "పసుపు రంగు", hi: "प्राथमिक पीला" },
    hex: "#FACC15",
    rgb: [0.98, 0.8, 0.082],
    iconColor: "#eab308",
  },
  blue: {
    name: { en: "Primary Blue", te: "నీలం రంగు", hi: "प्राथमिक नीला" },
    hex: "#3B82F6",
    rgb: [0.231, 0.51, 0.965],
    iconColor: "#3b82f6",
  },
};

/**
 * Calculates the resulting color using calibrated subtractive pigment chemistry.
 * Avoids simple RGB additive light addition which produces white or muddy colors.
 */
export function calculateColorMix(comp: ColorComposition): ColorMixResult {
  const { red, yellow, blue } = comp;
  const total = red + yellow + blue;

  if (total === 0) {
    return {
      hex: "#E2E8F0",
      threeColor: [0.88, 0.91, 0.94],
      name: { en: "Clear Water", te: "స్వచ్ఛమైన నీరు", hi: "साफ पानी" },
      category: "empty",
      isSecondaryMatch: null,
      explanation: {
        en: "The beaker contains clear water. Select a dropper to begin mixing colors!",
        te: "బీకర్‌లో స్వచ్ఛమైన నీరు ఉంది. రంగులు కలపడానికి డ్రాపర్‌ని ఎంచుకోండి!",
        hi: "बीकर में साफ पानी है। रंग मिलाने के लिए ड्रॉपर चुनें!",
      },
      formula: "Empty",
    };
  }

  // Pure Primaries
  if (red > 0 && yellow === 0 && blue === 0) {
    return {
      hex: "#EF4444",
      threeColor: [0.94, 0.22, 0.22],
      name: { en: "Pure Red", te: "స్వచ్ఛమైన ఎరుపు", hi: "शुद्ध लाल" },
      category: "primary",
      isSecondaryMatch: null,
      explanation: {
        en: "Red is a primary pigment color that cannot be created by mixing other pigments.",
        te: "ఎరుపు ప్రాథమిక రంగు. దీనిని ఇతర రంగులను కలపడం ద్వారా తయారు చేయలేము.",
        hi: "लाल एक प्राथमिक रंग है जिसे अन्य रंगों को मिलाकर नहीं बनाया जा सकता।",
      },
      formula: "Red",
    };
  }

  if (yellow > 0 && red === 0 && blue === 0) {
    return {
      hex: "#FACC15",
      threeColor: [0.98, 0.8, 0.08],
      name: { en: "Pure Yellow", te: "స్వచ్ఛమైన పసుపు", hi: "शुद्ध पीला" },
      category: "primary",
      isSecondaryMatch: null,
      explanation: {
        en: "Yellow is a vibrant primary pigment color that absorbs blue light and reflects red and green.",
        te: "పసుపు ఒక శక్తివంతమైన ప్రాథమిక రంగు.",
        hi: "पीला एक चमकीला प्राथमिक रंग है जो लाल और हरा प्रकाश परावर्तित करता है।",
      },
      formula: "Yellow",
    };
  }

  if (blue > 0 && red === 0 && yellow === 0) {
    return {
      hex: "#3B82F6",
      threeColor: [0.23, 0.51, 0.96],
      name: { en: "Pure Blue", te: "స్వచ్ఛమైన నీలం", hi: "शुद्ध नीला" },
      category: "primary",
      isSecondaryMatch: null,
      explanation: {
        en: "Blue is a primary pigment color reflecting short wavelengths of visible light.",
        te: "నీలం ఒక ముఖ్యమైన ప్రాథమిక రంగు.",
        hi: "नीला एक प्राथमिक रंग है जो दृश्य प्रकाश की छोटी तरंग दैर्ध्य को परावर्तित करता है।",
      },
      formula: "Blue",
    };
  }

  // Secondary Mix 1: Red + Yellow = ORANGE
  if (red > 0 && yellow > 0 && blue === 0) {
    const isBalanced = Math.abs(red - yellow) <= 1;
    const isRedOrange = red > yellow + 1;
    const isAmber = yellow > red + 1;

    const hex = isRedOrange ? "#EA580C" : isAmber ? "#F59E0B" : "#F97316";
    const threeColor: [number, number, number] = isRedOrange
      ? [0.91, 0.34, 0.05]
      : isAmber
      ? [0.96, 0.62, 0.04]
      : [0.97, 0.45, 0.09];

    return {
      hex,
      threeColor,
      name: {
        en: isRedOrange ? "Red-Orange" : isAmber ? "Golden Amber" : "Vibrant Orange",
        te: isRedOrange ? "ఎరుపు-నారింజ" : isAmber ? "బంగారు రంగు" : "నారింజ రంగు (Orange)",
        hi: isRedOrange ? "लाल-नारंगी" : isAmber ? "सुनहरा एम्बर" : "नारंगी (Orange)",
      },
      category: isBalanced ? "secondary" : "tertiary",
      isSecondaryMatch: "orange",
      explanation: {
        en: "Splendid! Red and Yellow pigments combine to absorb blue wavelengths, reflecting a warm, glowing Orange!",
        te: "అద్భుతం! ఎరుపు మరియు పసుపు రంగులను కలపడం ద్వారా నారింజ రంగు ఏర్పడుతుంది!",
        hi: "शानदार! लाल और पीले रंग मिलकर एक सुंदर नारंगी रंग बनाते हैं!",
      },
      formula: "Red + Yellow = Orange",
    };
  }

  // Secondary Mix 2: Yellow + Blue = GREEN
  if (yellow > 0 && blue > 0 && red === 0) {
    const isBalanced = Math.abs(yellow - blue) <= 1;
    const isLime = yellow > blue + 1;
    const isTeal = blue > yellow + 1;

    const hex = isLime ? "#84CC16" : isTeal ? "#0D9488" : "#16A34A";
    const threeColor: [number, number, number] = isLime
      ? [0.52, 0.8, 0.09]
      : isTeal
      ? [0.05, 0.58, 0.53]
      : [0.09, 0.64, 0.29];

    return {
      hex,
      threeColor,
      name: {
        en: isLime ? "Lime Green" : isTeal ? "Deep Teal" : "Emerald Green",
        te: isLime ? "నిమ్మ ఆకుపచ్చ" : isTeal ? "టియల్ నీలం" : "ఆకుపచ్చ రంగు (Green)",
        hi: isLime ? "नींबू हरा" : isTeal ? "गहरा टील" : "हरा रंग (Green)",
      },
      category: isBalanced ? "secondary" : "tertiary",
      isSecondaryMatch: "green",
      explanation: {
        en: "Magic in the lab! Yellow reflects red and green, while Blue reflects green and blue. The only shared reflected color is Emerald Green!",
        te: "మాయాజాలం! పసుపు మరియు నీలం రంగులను కలిపినప్పుడు ఆకుపచ్చ రంగు ఏర్పడుతుంది!",
        hi: "कमाल का विज्ञान! पीला और नीला रंग मिलकर गहरा हरा रंग बनाते हैं!",
      },
      formula: "Yellow + Blue = Green",
    };
  }

  // Secondary Mix 3: Blue + Red = PURPLE
  if (blue > 0 && red > 0 && yellow === 0) {
    const isBalanced = Math.abs(blue - red) <= 1;
    const isViolet = blue > red + 1;
    const isMagenta = red > blue + 1;

    const hex = isViolet ? "#6366F1" : isMagenta ? "#C026D3" : "#9333EA";
    const threeColor: [number, number, number] = isViolet
      ? [0.39, 0.4, 0.94]
      : isMagenta
      ? [0.75, 0.15, 0.83]
      : [0.58, 0.2, 0.92];

    return {
      hex,
      threeColor,
      name: {
        en: isViolet ? "Indigo Violet" : isMagenta ? "Rich Magenta" : "Royal Purple",
        te: isViolet ? "ఇండిగో" : isMagenta ? "మెజెంటా" : "ఊదా రంగు (Purple)",
        hi: isViolet ? "जामुनी" : isMagenta ? "मैजेंटा" : "बैंगनी रंग (Purple)",
      },
      category: isBalanced ? "secondary" : "tertiary",
      isSecondaryMatch: "purple",
      explanation: {
        en: "Sensational discovery! Blue and Red pigments absorb the middle of the spectrum, letting the ends blend into Royal Purple!",
        te: "అద్భుతమైన ఆవిష్కరణ! నీలం మరియు ఎరుపు రంగులను కలిపినప్పుడు రాజసం ఉట్టిపడే ఊదా రంగు ఏర్పడుతుంది!",
        hi: "शानदार खोज! नीला और लाल रंग मिलकर राजसी बैंगनी रंग बनाते हैं!",
      },
      formula: "Blue + Red = Purple",
    };
  }

  // Tertiary / All Three Combined: Red + Yellow + Blue
  return {
    hex: "#451A03",
    threeColor: [0.27, 0.1, 0.01],
    name: {
      en: "Earth Brown (All Primaries)",
      te: "మట్టి గోధుమ రంగు",
      hi: "मिट्टी जैसा भूरा रंग",
    },
    category: "neutral",
    isSecondaryMatch: null,
    explanation: {
      en: "When all three primary pigments (Red, Yellow, and Blue) are mixed, they absorb nearly all light across the spectrum, producing deep earthy brown!",
      te: "మూడు ప్రాథమిక రంగులనూ కలిపినప్పుడు అవి దాదాపు అన్ని కాంతి కిరణాలను గ్రహించి గోధుమ రంగుగా మారతాయి.",
      hi: "जब तीनों प्राथमिक रंगों को मिलाया जाता है, तो वे अधिकांश प्रकाश को अवशोषित करके गहरा भूरा रंग बनाते हैं!",
    },
    formula: "Red + Yellow + Blue = Brown",
  };
}
