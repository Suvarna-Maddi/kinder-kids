// ColorDefinitions.ts
// Accurate 43 Color Palette matching the chart (Pink, Crimson, Red, Maroon, Brown, etc.)
// with RGB and Hex values for direct subtractive blending in the 3D Beaker.

export interface PaletteColor {
  id: string;
  name: { en: string; te: string; hi: string };
  hex: string;
  rgb: [number, number, number]; // 0-255 RGB
  threeColor: [number, number, number]; // 0-1 for Three.js
  category: "reds" | "yellows" | "greens" | "blues" | "purples" | "neutrals";
}

export const PALETTE_43: PaletteColor[] = [
  // ROW 1
  {
    id: "pink",
    name: { en: "Pink", te: "గులాబీ", hi: "गुलाबी" },
    hex: "#F9A8D4",
    rgb: [249, 168, 212],
    threeColor: [0.98, 0.66, 0.83],
    category: "reds",
  },
  {
    id: "crimson",
    name: { en: "Crimson", te: "క్రిమ్సన్ ఎరుపు", hi: "गहरा लाल" },
    hex: "#DC2626",
    rgb: [220, 38, 38],
    threeColor: [0.86, 0.15, 0.15],
    category: "reds",
  },
  {
    id: "red",
    name: { en: "Red", te: "ఎరుపు", hi: "लाल" },
    hex: "#EF4444",
    rgb: [239, 68, 68],
    threeColor: [0.94, 0.27, 0.27],
    category: "reds",
  },
  {
    id: "maroon",
    name: { en: "Maroon", te: "మెరూన్", hi: "मैरून" },
    hex: "#800000",
    rgb: [128, 0, 0],
    threeColor: [0.5, 0.0, 0.0],
    category: "reds",
  },
  {
    id: "brown",
    name: { en: "Brown", te: "గోధుమ రంగు", hi: "भूरा" },
    hex: "#A52A2A",
    rgb: [165, 42, 42],
    threeColor: [0.65, 0.16, 0.16],
    category: "neutrals",
  },
  {
    id: "misty",
    name: { en: "Misty Rose", te: "లేత గులాబీ", hi: "मिस्टी रोज़" },
    hex: "#FFE4E1",
    rgb: [255, 228, 225],
    threeColor: [1.0, 0.89, 0.88],
    category: "reds",
  },
  {
    id: "salmon",
    name: { en: "Salmon", te: "సాల్మన్", hi: "सामन" },
    hex: "#FA8072",
    rgb: [250, 128, 114],
    threeColor: [0.98, 0.5, 0.45],
    category: "reds",
  },
  {
    id: "coral",
    name: { en: "Coral", te: "పగడపు రంగు", hi: "मूंगा" },
    hex: "#FF7F50",
    rgb: [255, 127, 80],
    threeColor: [1.0, 0.5, 0.31],
    category: "reds",
  },
  {
    id: "orange_red",
    name: { en: "Orange Red", te: "నారింజ ఎరుపు", hi: "नारंगी लाल" },
    hex: "#FF4500",
    rgb: [255, 69, 0],
    threeColor: [1.0, 0.27, 0.0],
    category: "reds",
  },
  {
    id: "chocolate",
    name: { en: "Chocolate", te: "చాక్లెట్ రంగు", hi: "चॉकलेट" },
    hex: "#D2691E",
    rgb: [210, 105, 30],
    threeColor: [0.82, 0.41, 0.12],
    category: "neutrals",
  },
  {
    id: "dark_gray",
    name: { en: "Dark Gray", te: "ముదురు బూడిద", hi: "गहरा धूसर" },
    hex: "#A9A9A9",
    rgb: [169, 169, 169],
    threeColor: [0.66, 0.66, 0.66],
    category: "neutrals",
  },

  // ROW 2
  {
    id: "orange",
    name: { en: "Orange", te: "నారింజ", hi: "नारंगी" },
    hex: "#FFA500",
    rgb: [255, 165, 0],
    threeColor: [1.0, 0.65, 0.0],
    category: "yellows",
  },
  {
    id: "gold",
    name: { en: "Gold", te: "బంగారు రంగు", hi: "सुनहरा" },
    hex: "#FFD700",
    rgb: [255, 215, 0],
    threeColor: [1.0, 0.84, 0.0],
    category: "yellows",
  },
  {
    id: "ivory",
    name: { en: "Ivory", te: "దంతపు తెలుపు", hi: "आइवरी" },
    hex: "#FFFFF0",
    rgb: [255, 255, 240],
    threeColor: [1.0, 1.0, 0.94],
    category: "neutrals",
  },
  {
    id: "yellow",
    name: { en: "Yellow", te: "పసుపు", hi: "पीला" },
    hex: "#FFFF00",
    rgb: [255, 255, 0],
    threeColor: [1.0, 1.0, 0.0],
    category: "yellows",
  },
  {
    id: "olive",
    name: { en: "Olive", te: "ఆలివ్ రంగు", hi: "जैतून" },
    hex: "#808000",
    rgb: [128, 128, 0],
    threeColor: [0.5, 0.5, 0.0],
    category: "greens",
  },
  {
    id: "yellow_green",
    name: { en: "Yellow Green", te: "పసుపు పచ్చ", hi: "पीला हरा" },
    hex: "#9ACD32",
    rgb: [154, 205, 50],
    threeColor: [0.6, 0.8, 0.2],
    category: "greens",
  },
  {
    id: "lawn_green",
    name: { en: "Lawn Green", te: "పచ్చిక పచ్చ", hi: "लॉन हरा" },
    hex: "#7CFC00",
    rgb: [124, 252, 0],
    threeColor: [0.49, 0.99, 0.0],
    category: "greens",
  },
  {
    id: "lime",
    name: { en: "Lime", te: "నిమ్మ పచ్చ", hi: "चूना हरा" },
    hex: "#00FF00",
    rgb: [0, 255, 0],
    threeColor: [0.0, 1.0, 0.0],
    category: "greens",
  },
  {
    id: "green",
    name: { en: "Green", te: "ఆకుపచ్చ", hi: "हरा" },
    hex: "#008000",
    rgb: [0, 128, 0],
    threeColor: [0.0, 0.5, 0.0],
    category: "greens",
  },
  {
    id: "spring_green",
    name: { en: "Spring Green", te: "వసంత పచ్చ", hi: "वसंत हरा" },
    hex: "#00FF7F",
    rgb: [0, 255, 127],
    threeColor: [0.0, 1.0, 0.5],
    category: "greens",
  },
  {
    id: "gray",
    name: { en: "Gray", te: "బూడిద రంగు", hi: "धूसर" },
    hex: "#808080",
    rgb: [128, 128, 128],
    threeColor: [0.5, 0.5, 0.5],
    category: "neutrals",
  },

  // ROW 3
  {
    id: "white",
    name: { en: "White", te: "తెలుపు", hi: "सफेद" },
    hex: "#FFFFFF",
    rgb: [255, 255, 255],
    threeColor: [0.96, 0.96, 0.96],
    category: "neutrals",
  },
  {
    id: "aquamarine",
    name: { en: "Aquamarine", te: "ఆక్వామెరైన్", hi: "एक्वामरीन" },
    hex: "#7FFFD4",
    rgb: [127, 255, 212],
    threeColor: [0.5, 1.0, 0.83],
    category: "blues",
  },
  {
    id: "turquoise",
    name: { en: "Turquoise", te: "టార్కాయిస్", hi: "फ़िरोज़ा" },
    hex: "#40E0D0",
    rgb: [64, 224, 208],
    threeColor: [0.25, 0.88, 0.82],
    category: "blues",
  },
  {
    id: "azure",
    name: { en: "Azure", te: "ఆకాశ నీలం", hi: "आसमानी" },
    hex: "#F0FFFF",
    rgb: [240, 255, 255],
    threeColor: [0.94, 1.0, 1.0],
    category: "blues",
  },
  {
    id: "aqua",
    name: { en: "Aqua", te: "ఆక్వా", hi: "एक्वा" },
    hex: "#00FFFF",
    rgb: [0, 255, 255],
    threeColor: [0.0, 1.0, 1.0],
    category: "blues",
  },
  {
    id: "teal",
    name: { en: "Teal", te: "టీల్ నీలం", hi: "टील" },
    hex: "#008080",
    rgb: [0, 128, 128],
    threeColor: [0.0, 0.5, 0.5],
    category: "blues",
  },
  {
    id: "lavender",
    name: { en: "Lavender", te: "లావెండర్", hi: "लैवेंडर" },
    hex: "#E6E6FA",
    rgb: [230, 230, 250],
    threeColor: [0.9, 0.9, 0.98],
    category: "purples",
  },
  {
    id: "blue",
    name: { en: "Blue", te: "నీలం", hi: "नीला" },
    hex: "#0000FF",
    rgb: [0, 0, 255],
    threeColor: [0.0, 0.0, 1.0],
    category: "blues",
  },
  {
    id: "navy",
    name: { en: "Navy", te: "నేవీ నీలం", hi: "नेवी ब्लू" },
    hex: "#000080",
    rgb: [0, 0, 128],
    threeColor: [0.0, 0.0, 0.5],
    category: "blues",
  },
  {
    id: "blue_violet",
    name: { en: "Blue Violet", te: "నీలపు వంగపండు", hi: "नीला बैंगनी" },
    hex: "#8A2BE2",
    rgb: [138, 43, 226],
    threeColor: [0.54, 0.17, 0.89],
    category: "purples",
  },
  {
    id: "black",
    name: { en: "Black", te: "నలుపు", hi: "काला" },
    hex: "#000000",
    rgb: [0, 0, 0],
    threeColor: [0.08, 0.08, 0.08],
    category: "neutrals",
  },

  // ROW 4
  {
    id: "indigo",
    name: { en: "Indigo", te: "ఇండిగో", hi: "इंडिगो" },
    hex: "#4B0082",
    rgb: [75, 0, 130],
    threeColor: [0.29, 0.0, 0.51],
    category: "purples",
  },
  {
    id: "dark_violet",
    name: { en: "Dark Violet", te: "ముదురు వైలెట్", hi: "गहरा बैंगनी" },
    hex: "#9400D3",
    rgb: [148, 0, 211],
    threeColor: [0.58, 0.0, 0.83],
    category: "purples",
  },
  {
    id: "plum",
    name: { en: "Plum", te: "ప్లమ్", hi: "बेर का रंग" },
    hex: "#DDA0DD",
    rgb: [221, 160, 221],
    threeColor: [0.87, 0.63, 0.87],
    category: "purples",
  },
  {
    id: "magenta",
    name: { en: "Magenta", te: "మెజెంటా", hi: "मैजेंटा" },
    hex: "#FF00FF",
    rgb: [255, 0, 255],
    threeColor: [1.0, 0.0, 1.0],
    category: "purples",
  },
  {
    id: "purple",
    name: { en: "Purple", te: "ఊదా రంగు", hi: "बैंगनी" },
    hex: "#800080",
    rgb: [128, 0, 128],
    threeColor: [0.5, 0.0, 0.5],
    category: "purples",
  },
  {
    id: "red_violet",
    name: { en: "Red Violet", te: "ఎరుపు వంగపండు", hi: "लाल बैंगनी" },
    hex: "#C71585",
    rgb: [199, 21, 133],
    threeColor: [0.78, 0.08, 0.52],
    category: "purples",
  },
  {
    id: "tan",
    name: { en: "Tan", te: "టాన్ రంగు", hi: "टैन" },
    hex: "#D2B48C",
    rgb: [210, 180, 140],
    threeColor: [0.82, 0.71, 0.55],
    category: "neutrals",
  },
  {
    id: "slate_gray",
    name: { en: "Slate Gray", te: "స్లేట్ బూడిద", hi: "स्लेट ग्रे" },
    hex: "#708090",
    rgb: [112, 128, 144],
    threeColor: [0.44, 0.5, 0.56],
    category: "neutrals",
  },
  {
    id: "dark_slate_gray",
    name: { en: "Dark Slate Gray", te: "ముదురు స్లేట్", hi: "गहरा स्लेट" },
    hex: "#2F4F4F",
    rgb: [47, 79, 79],
    threeColor: [0.18, 0.31, 0.31],
    category: "neutrals",
  },
  {
    id: "light_gray",
    name: { en: "Light Gray", te: "లేత బూడిద", hi: "हल्का धूसर" },
    hex: "#D3D3D3",
    rgb: [211, 211, 211],
    threeColor: [0.83, 0.83, 0.83],
    category: "neutrals",
  },
  {
    id: "distilled_water",
    name: { en: "Distilled Water", te: "స్వేదనజలం", hi: "आसुत जल" },
    hex: "#E0F2FE",
    rgb: [224, 242, 254],
    threeColor: [0.88, 0.95, 1.0],
    category: "neutrals",
  },
];

// Helper to categorize pigments for canonical physical reactions
function getPigmentFamily(id: string): "red" | "blue" | "yellow" | "green" | "purple" | "white" | "black" | "water" | "neutral" {
  if (id === "distilled_water") return "water";
  if (id === "white" || id === "ivory" || id === "azure") return "white";
  if (id === "black") return "black";
  if (["red", "crimson", "maroon", "salmon", "coral", "orange_red"].includes(id)) return "red";
  if (["blue", "navy", "aqua", "turquoise", "aquamarine", "teal"].includes(id)) return "blue";
  if (["yellow", "gold", "orange"].includes(id)) return "yellow";
  if (["green", "lime", "lawn_green", "yellow_green", "spring_green", "olive"].includes(id)) return "green";
  if (["purple", "dark_violet", "indigo", "plum", "magenta", "red_violet", "lavender", "blue_violet"].includes(id)) return "purple";
  return "neutral";
}

/**
 * Physical Subtractive Pigment Mixing Engine (Paint Chemistry & RYB Laws)
 * Accurately synthesizes physical paint reactions:
 * - Blue + Yellow = Vibrant Green
 * - Red + Yellow = Bright Orange
 * - Red + Blue = Royal Purple
 * - Red + Yellow + Blue = Rich Tertiary Brown
 * - Yellow + Green = Lime
 * - Blue + Green = Deep Teal
 * - Any color + White = Pastel Tint
 * - Any color + Black = Deep Shade
 * - Distilled Water = Clean dilution
 */
export function blendColors(addedColors: PaletteColor[]): {
  hex: string;
  threeColor: [number, number, number];
  name: string;
} {
  if (addedColors.length === 0) {
    return {
      hex: "#F8FAFC",
      threeColor: [0.97, 0.98, 0.99],
      name: "Empty Beaker",
    };
  }

  // All distilled water
  const nonWater = addedColors.filter((c) => c.id !== "distilled_water");
  if (nonWater.length === 0) {
    return {
      hex: "#E0F2FE",
      threeColor: [0.88, 0.95, 1.0],
      name: "Pure Distilled Water 💧",
    };
  }

  if (addedColors.length === 1) {
    return {
      hex: addedColors[0].hex,
      threeColor: addedColors[0].threeColor,
      name: addedColors[0].name.en,
    };
  }

  // Check for famous 2-color canonical pigment pairs
  if (addedColors.length === 2) {
    const f1 = getPigmentFamily(addedColors[0].id);
    const f2 = getPigmentFamily(addedColors[1].id);

    // Blue + Yellow = Green!
    if ((f1 === "blue" && f2 === "yellow") || (f1 === "yellow" && f2 === "blue")) {
      return {
        hex: "#16A34A",
        threeColor: [0.09, 0.64, 0.29],
        name: `Vibrant Green (${addedColors[0].name.en} + ${addedColors[1].name.en})`,
      };
    }

    // Red + Yellow = Orange!
    if ((f1 === "red" && f2 === "yellow") || (f1 === "yellow" && f2 === "red")) {
      return {
        hex: "#EA580C",
        threeColor: [0.92, 0.35, 0.05],
        name: `Bright Orange (${addedColors[0].name.en} + ${addedColors[1].name.en})`,
      };
    }

    // Red + Blue = Purple / Violet!
    if ((f1 === "red" && f2 === "blue") || (f1 === "blue" && f2 === "red")) {
      return {
        hex: "#9333EA",
        threeColor: [0.58, 0.20, 0.92],
        name: `Royal Purple (${addedColors[0].name.en} + ${addedColors[1].name.en})`,
      };
    }

    // Blue + Green = Teal!
    if ((f1 === "blue" && f2 === "green") || (f1 === "green" && f2 === "blue")) {
      return {
        hex: "#0D9488",
        threeColor: [0.05, 0.58, 0.53],
        name: `Deep Teal (${addedColors[0].name.en} + ${addedColors[1].name.en})`,
      };
    }

    // Yellow + Green = Lime Green!
    if ((f1 === "yellow" && f2 === "green") || (f1 === "green" && f2 === "yellow")) {
      return {
        hex: "#84CC16",
        threeColor: [0.52, 0.80, 0.09],
        name: `Lime Green (${addedColors[0].name.en} + ${addedColors[1].name.en})`,
      };
    }

    // Any color + White = Pastel Tint
    if (f1 === "white" || f2 === "white") {
      const base = f1 === "white" ? addedColors[1] : addedColors[0];
      const tintR = Math.min(255, Math.round(base.rgb[0] * 0.5 + 255 * 0.5));
      const tintG = Math.min(255, Math.round(base.rgb[1] * 0.5 + 255 * 0.5));
      const tintB = Math.min(255, Math.round(base.rgb[2] * 0.5 + 255 * 0.5));
      const hex = `#${tintR.toString(16).padStart(2, "0")}${tintG.toString(16).padStart(2, "0")}${tintB.toString(16).padStart(2, "0")}`.toUpperCase();
      return {
        hex,
        threeColor: [tintR / 255, tintG / 255, tintB / 255],
        name: `${base.name.en} Pastel Tint`,
      };
    }

    // Any color + Black = Dark Deep Shade
    if (f1 === "black" || f2 === "black") {
      const base = f1 === "black" ? addedColors[1] : addedColors[0];
      const shadeR = Math.round(base.rgb[0] * 0.35);
      const shadeG = Math.round(base.rgb[1] * 0.35);
      const shadeB = Math.round(base.rgb[2] * 0.35);
      const hex = `#${shadeR.toString(16).padStart(2, "0")}${shadeG.toString(16).padStart(2, "0")}${shadeB.toString(16).padStart(2, "0")}`.toUpperCase();
      return {
        hex,
        threeColor: [shadeR / 255, shadeG / 255, shadeB / 255],
        name: `Dark ${base.name.en} Shade`,
      };
    }
  }

  // Check if all three primary pigment families are present (Red + Yellow + Blue) -> Brown
  const hasRed = addedColors.some((c) => getPigmentFamily(c.id) === "red");
  const hasYellow = addedColors.some((c) => getPigmentFamily(c.id) === "yellow");
  const hasBlue = addedColors.some((c) => getPigmentFamily(c.id) === "blue");

  if (hasRed && hasYellow && hasBlue) {
    return {
      hex: "#5C3A21",
      threeColor: [0.36, 0.23, 0.13],
      name: `Tertiary Brown (${addedColors.length} Colors Blended)`,
    };
  }

  // General physical Subtractive RYB Trilinear Blending Algorithm for multiple drops
  // Convert each RGB color into RYB (Red, Yellow, Blue paint coordinates)
  let totalRYB_R = 0;
  let totalRYB_Y = 0;
  let totalRYB_B = 0;

  addedColors.forEach((color) => {
    let r = color.rgb[0] / 255;
    let g = color.rgb[1] / 255;
    let b = color.rgb[2] / 255;

    // Remove white
    const w = Math.min(r, g, b);
    r -= w;
    g -= w;
    b -= w;

    const maxVal = Math.max(r, g, b);

    // Extract yellow from red & green
    let y = Math.min(r, g);
    r -= y;
    g -= y;

    if (b > 0 && g > 0) {
      b /= 2.0;
      g /= 2.0;
    }

    y += g;
    b += g;

    const maxRyb = Math.max(r, y, b);
    if (maxRyb > 0 && maxVal > 0) {
      const n = maxVal / maxRyb;
      r *= n;
      y *= n;
      b *= n;
    }

    totalRYB_R += r + w * 0.2;
    totalRYB_Y += y + w * 0.2;
    totalRYB_B += b + w * 0.2;
  });

  const count = addedColors.length;
  const ryb_r = Math.min(1.0, totalRYB_R / count);
  const ryb_y = Math.min(1.0, totalRYB_Y / count);
  const ryb_b = Math.min(1.0, totalRYB_B / count);

  // Trilinear interpolation inside the RYB cube corners mapped to saturated physical RGB
  const RYB_CORNERS: [number, number, number][] = [
    [1.0, 1.0, 1.0],      // 000: White
    [0.08, 0.38, 0.95],   // 001: Blue
    [1.0, 0.95, 0.05],    // 010: Yellow
    [0.09, 0.68, 0.22],   // 011: Yellow + Blue = Green
    [0.95, 0.12, 0.12],   // 100: Red
    [0.58, 0.12, 0.85],   // 101: Red + Blue = Purple
    [0.98, 0.48, 0.02],   // 110: Red + Yellow = Orange
    [0.26, 0.17, 0.12],   // 111: Red + Yellow + Blue = Brown
  ];

  let outR = 0;
  let outG = 0;
  let outB = 0;

  for (let i = 0; i <= 1; i++) {
    const wr = i === 1 ? ryb_r : 1 - ryb_r;
    for (let j = 0; j <= 1; j++) {
      const wy = j === 1 ? ryb_y : 1 - ryb_y;
      for (let k = 0; k <= 1; k++) {
        const wb = k === 1 ? ryb_b : 1 - ryb_b;
        const w = wr * wy * wb;
        const idx = (i << 2) | (j << 1) | k;
        outR += w * RYB_CORNERS[idx][0];
        outG += w * RYB_CORNERS[idx][1];
        outB += w * RYB_CORNERS[idx][2];
      }
    }
  }

  const finalR = Math.min(255, Math.max(0, Math.round(outR * 255)));
  const finalG = Math.min(255, Math.max(0, Math.round(outG * 255)));
  const finalB = Math.min(255, Math.max(0, Math.round(outB * 255)));

  const hex = `#${finalR.toString(16).padStart(2, "0")}${finalG.toString(16).padStart(2, "0")}${finalB.toString(16).padStart(2, "0")}`.toUpperCase();
  const threeColor: [number, number, number] = [finalR / 255, finalG / 255, finalB / 255];

  const firstColor = addedColors[0];
  const lastColor = addedColors[addedColors.length - 1];
  const name = `${addedColors.length}-Color Scientific Blend (${firstColor.name.en} + ${lastColor.name.en})`;

  return { hex, threeColor, name };
}

// -------------------------------------------------------------
// Beaker Capacity Specifications & Volumetric Mixing Constants
// -------------------------------------------------------------
export type BeakerCapacity = 50 | 100 | 250 | 500 | "infinity";

export interface BeakerCapacityOption {
  value: BeakerCapacity;
  label: string;
  ml: number | "infinity";
  description: string;
  maxDrops: number | null; // e.g. 5, 10, 25, 50, or null for infinity
}

export const ML_PER_POUR = 10;

export const BEAKER_CAPACITY_OPTIONS: BeakerCapacityOption[] = [
  { value: 50, label: "50 ml", ml: 50, description: "Small Beaker", maxDrops: 5 },
  { value: 100, label: "100 ml", ml: 100, description: "Standard Beaker", maxDrops: 10 },
  { value: 250, label: "250 ml", ml: 250, description: "Medium Beaker", maxDrops: 25 },
  { value: 500, label: "500 ml", ml: 500, description: "Large Beaker", maxDrops: 50 },
  { value: "infinity", label: "∞ Infinity", ml: "infinity", description: "Unlimited Beaker", maxDrops: null },
];
