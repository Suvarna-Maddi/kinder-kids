// DensityDefinitions.ts
// Comprehensive domain definitions, scientific physics models, datasets, and multilingual strings
// for Experiment 04: "Density Discovery – The Mystery of Floating and Sinking" in KinderKidsSpace Virtual Chemistry Lab.

export type DensityActivityId = "float_sink" | "density_tester" | "liquid_layers" | "challenge" | "explorer";

export interface DensityObject {
  id: string;
  name: { en: string; te: string; hi: string };
  material: string;
  massG: number; // in grams
  volumeCm3: number; // in cm³ (ml)
  densityGcm3: number; // mass / volume
  color: number;
  shape: "box" | "sphere" | "cylinder";
  size: [number, number, number]; // width/radius, height, depth
  icon: string;
  description: { en: string; te: string; hi: string };
}

export interface DensityLiquid {
  id: string;
  name: { en: string; te: string; hi: string };
  densityGcm3: number;
  color: number;
  roughness: number;
  opacity: number;
  transmission: number;
  description: { en: string; te: string; hi: string };
}

export const DENSITY_LIQUIDS: Record<string, DensityLiquid> = {
  honey: {
    id: "honey",
    name: { en: "Dense Golden Honey", te: "చిక్కని తేనె", hi: "गाढ़ा शहद" },
    densityGcm3: 1.42,
    color: 0xb45309, // Rich amber honey
    roughness: 0.15,
    opacity: 0.95,
    transmission: 0.65,
    description: {
      en: "Thick and very dense (1.42 g/cm³). Settles firmly at the very bottom.",
      te: "చాలా చిక్కనైనది మరియు ఎక్కువ సాంద్రత (1.42 g/cm³). అడుగున స్థిరపడుతుంది.",
      hi: "बहुत गाढ़ा और भारी (1.42 g/cm³)। सबसे नीचे बैठता है।",
    },
  },
  water: {
    id: "water",
    name: { en: "Pure Water", te: "స్వచ్ఛమైన నీరు", hi: "साफ पानी" },
    densityGcm3: 1.00,
    color: 0x38bdf8, // Pure transparent cyan
    roughness: 0.04,
    opacity: 0.85,
    transmission: 0.92,
    description: {
      en: "Standard liquid density (1.00 g/cm³). Floats on honey but sinks under oil.",
      te: "ప్రామాణిక సాంద్రత (1.00 g/cm³). తేనెపై తేలుతుంది, నూనె కింద ఉంటుంది.",
      hi: "मानक घनत्व (1.00 g/cm³)। शहद के ऊपर और तेल के नीचे रहता है।",
    },
  },
  oil: {
    id: "oil",
    name: { en: "Cooking Vegetable Oil", te: "వంట నూనె", hi: "वनस्पति तेल" },
    densityGcm3: 0.92,
    color: 0xfacc15, // Golden yellow oil
    roughness: 0.08,
    opacity: 0.88,
    transmission: 0.82,
    description: {
      en: "Light and less dense (0.92 g/cm³). Floats peacefully at the summit.",
      te: "తేలికైనది (0.92 g/cm³). అందరికంటే పైన తేలుతుంది.",
      hi: "हल्का तरल (0.92 g/cm³)। सबसे ऊपर तैरता है।",
    },
  },
  saltwater: {
    id: "saltwater",
    name: { en: "Dense Salt Water", te: "ఉప్పు నీరు", hi: "नमकीन पानी" },
    densityGcm3: 1.05,
    color: 0x60a5fa,
    roughness: 0.05,
    opacity: 0.88,
    transmission: 0.90,
    description: {
      en: "Dissolved salt increases liquid density (1.05 g/cm³). Provides stronger buoyant lift!",
      te: "ఉప్పు కలపడం వల్ల సాంద్రత పెరుగుతుంది (1.05 g/cm³). వస్తువులను మరింత సులభంగా తేల్చుతుంది!",
      hi: "नमक से घनत्व बढ़ता है (1.05 g/cm³)। अधिक उत्प्लावन बल देता है!",
    },
  },
};

export const DENSITY_OBJECTS: DensityObject[] = [
  {
    id: "wood_block",
    name: { en: "Pine Wood Block", te: "చెక్క ముక్క", hi: "लकड़ी का गुटका" },
    material: "Pine Wood",
    massG: 65,
    volumeCm3: 100,
    densityGcm3: 0.65, // 0.65 g/cm³ -> 65% submerged in water
    color: 0xd97706, // Natural warm wood
    shape: "box",
    size: [0.85, 0.85, 0.85],
    icon: "🪵",
    description: {
      en: "Wood has air pockets in its cell fibers, giving it a low density of 0.65 g/cm³.",
      te: "చెక్కలో గాలి గదులు ఉండటం వల్ల సాంద్రత 0.65 g/cm³ మాత్రమే ఉంటుంది.",
      hi: "लकड़ी में हवा के छिद्र होने से इसका घनत्व 0.65 g/cm³ कम होता है।",
    },
  },
  {
    id: "metal_coin",
    name: { en: "Brass Metal Weight", te: "ఇత్తడి లోహపు బరువు", hi: "धातु का सिक्का/भार" },
    material: "Solid Brass",
    massG: 157,
    volumeCm3: 20,
    densityGcm3: 7.85, // 7.85 g/cm³ -> Sinks directly!
    color: 0xeab308, // Polished brass gold
    shape: "cylinder",
    size: [0.45, 0.18, 0.45],
    icon: "🪙",
    description: {
      en: "Metal atoms are tightly packed together. High density of 7.85 g/cm³ causes it to sink instantly.",
      te: "లోహ పరమాణువులు దగ్గరగా ఉండటం వల్ల అధిక సాంద్రత (7.85 g/cm³) ఉండి మునిగిపోతుంది.",
      hi: "धातु के कण बहुत घने होते हैं। उच्च घनत्व (7.85 g/cm³) के कारण तुरंत डूब जाता है।",
    },
  },
  {
    id: "plastic_ball",
    name: { en: "Hollow Plastic Ball", te: "ప్లాస్టిక్ బంతి", hi: "प्लास्टिक की गेंद" },
    material: "Polyethylene",
    massG: 21,
    volumeCm3: 60,
    densityGcm3: 0.35, // 0.35 g/cm³ -> Floats high (35% submerged)
    color: 0xef4444, // Bright red plastic
    shape: "sphere",
    size: [0.55, 0.55, 0.55],
    icon: "🔴",
    description: {
      en: "Filled with air inside! Very light density of 0.35 g/cm³, so it bobs high above the water.",
      te: "లోపల గాలి ఉండటం వల్ల తక్కువ సాంద్రత (0.35 g/cm³). నీటిపై ఎత్తుగా తేలుతుంది.",
      hi: "अंदर हवा भरी होने से घनत्व केवल 0.35 g/cm³ है। पानी पर काफी ऊपर तैरती है।",
    },
  },
  {
    id: "glass_marble",
    name: { en: "Glass Marble", te: "గాజు గోళీ", hi: "कांच की गोली" },
    material: "Borosilicate Glass",
    massG: 50,
    volumeCm3: 20,
    densityGcm3: 2.50, // 2.50 g/cm³ -> Sinks
    color: 0x06b6d4, // Cyan translucent glass
    shape: "sphere",
    size: [0.4, 0.4, 0.4],
    icon: "🔮",
    description: {
      en: "Solid glass with a density of 2.50 g/cm³, much denser than water (1.00 g/cm³).",
      te: "గాజు సాంద్రత 2.50 g/cm³, నీటి కంటే బరువైనది కాబట్టి మునుగుతుంది.",
      hi: "कांच का घनत्व 2.50 g/cm³ है, जो पानी (1.00 g/cm³) से अधिक है।",
    },
  },
  {
    id: "rubber_duck",
    name: { en: "Rubber Toy Block", te: "రబ్బరు ముక్క", hi: "रबर का गुटका" },
    material: "Vulcanized Rubber",
    massG: 72,
    volumeCm3: 80,
    densityGcm3: 0.90, // 0.90 g/cm³ -> Floats with 90% submerged
    color: 0x10b981, // Emerald rubber
    shape: "box",
    size: [0.75, 0.75, 0.75],
    icon: "🟩",
    description: {
      en: "Close to water's density (0.90 g/cm³). Floats with almost 90% of its body submerged under the surface!",
      te: "నీటి సాంద్రతకు దగ్గరగా (0.90 g/cm³) ఉంటుంది. 90% భాగం నీటి లోపల మునిగి తేలుతుంది!",
      hi: "पानी के घनत्व के पास (0.90 g/cm³)। इसका 90% हिस्सा पानी के अंदर डूबकर तैरता है!",
    },
  },
  {
    id: "river_stone",
    name: { en: "Natural River Pebble", te: "నది గులకరాయి", hi: "नदी का कंकड़/पत्थर" },
    material: "Granite Stone",
    massG: 81,
    volumeCm3: 30,
    densityGcm3: 2.70, // 2.70 g/cm³ -> Sinks
    color: 0x64748b, // Natural slate grey
    shape: "sphere",
    size: [0.5, 0.42, 0.48],
    icon: "🪨",
    description: {
      en: "Solid rock packed with minerals. High density of 2.70 g/cm³ drops it straight to the bottom.",
      te: "ఖనిజాలతో కూడిన రాయి. అధిక సాంద్రత (2.70 g/cm³) వల్ల వెంటనే అడుగుకు చేరుతుంది.",
      hi: "खनिजों से बना ठोस पत्थर। उच्च घनत्व (2.70 g/cm³) से सीधा नीचे बैठ जाता है।",
    },
  },
];

export interface DensityActivityDefinition {
  id: DensityActivityId;
  number: number;
  title: { en: string; te: string; hi: string };
  subtitle: { en: string; te: string; hi: string };
  concept: string;
  icon: string;
  themeColor: string;
  steps: {
    stepNumber: number;
    title: { en: string; te: string; hi: string };
    instruction: { en: string; te: string; hi: string };
    hint: { en: string; te: string; hi: string };
  }[];
  scientificExplanation: {
    en: string;
    te: string;
    hi: string;
  };
}

export const DENSITY_ACTIVITIES: DensityActivityDefinition[] = [
  {
    id: "float_sink",
    number: 1,
    title: {
      en: "Float or Sink?",
      te: "తేలుతుందా లేక మునుగుతుందా?",
      hi: "तैरना या डूबना?",
    },
    subtitle: {
      en: "Drop different everyday materials into water and discover the magic of buoyancy and density!",
      te: "వివిధ వస్తువులను నీటిలో వేసి ఏవి తేలుతాయో, ఏవి మునుగుతాయో తెలుసుకోండి!",
      hi: "विभिन्न वस्तुओं को पानी में डालकर देखें कि कौन तैरती है और कौन डूबती है!",
    },
    concept: "Buoyancy & Relative Density",
    icon: "Anchor",
    themeColor: "#0284c7",
    steps: [
      {
        stepNumber: 1,
        title: { en: "Select a Material", te: "ఒక వస్తువును ఎంచుకోండి", hi: "एक वस्तु चुनें" },
        instruction: {
          en: "Pick any object from the laboratory tray (Wood, Metal, Plastic, Glass, Rubber, or Stone).",
          te: "ట్రే నుండి ఏదైనా ఒక వస్తువును ఎంచుకోండి.",
          hi: "ट्रे से कोई भी वस्तु चुनें (लकड़ी, धातु, प्लास्टिक आदि)।",
        },
        hint: {
          en: "Click on an object button to place it in the testing claw.",
          te: "పరీక్షించడానికి ఒక వస్తువు బటన్ నొక్కండి.",
          hi: "किसी वस्तु के बटन पर क्लिक करें।",
        },
      },
      {
        stepNumber: 2,
        title: { en: "Release into Water", te: "నీటిలోకి వదలండి", hi: "पानी में छोड़ें" },
        instruction: {
          en: "Release the object into the water tank and observe its true physical buoyancy level!",
          te: "వస్తువును నీటిలో వదిలి అది ఎలా ప్రవర్తిస్తుందో గమనించండి!",
          hi: "वस्तु को पानी में छोड़ें और देखें कि वह कितनी डूबती है!",
        },
        hint: {
          en: "Notice that less dense objects float with an exact submerged fraction!",
          te: "తక్కువ సాంద్రత గలవి నిర్దిష్ట లోతు వరకు మునిగి తేలుతాయి!",
          hi: "कम घनत्व वाली वस्तुएं आंशिक रूप से डूबकर तैरती हैं!",
        },
      },
    ],
    scientificExplanation: {
      en: "An object floats when its density is less than the liquid's density (1.00 g/cm³ for water). The fraction submerged equals (Object Density ÷ Liquid Density)!",
      te: "వస్తువు సాంద్రత నీటి సాంద్రత కంటే తక్కువగా ఉంటే తేలుతుంది. మునిగిన శాతం = (వస్తువు సాంద్రత ÷ ద్రవ సాంద్రత).",
      hi: "जब किसी वस्तु का घनत्व पानी (1.00 g/cm³) से कम होता है तो वह तैरती है। डूबा हुआ हिस्सा = (वस्तु का घनत्व ÷ तरल का घनत्व)।",
    },
  },
  {
    id: "density_tester",
    number: 2,
    title: {
      en: "The Density Tester",
      te: "సాంద్రత కొలిచే యంత్రం",
      hi: "घनत्व मापक केंद्र",
    },
    subtitle: {
      en: "Measure mass on the digital balance and volume by water displacement to calculate Density = Mass ÷ Volume!",
      te: "ద్రవ్యరాశి మరియు ఘనపరిమాణాన్ని కొలిచి సాంద్రతను లెక్కించండి!",
      hi: "द्रव्यमान और विस्थापित आयतन मापकर घनत्व (द्रव्यमान ÷ आयतन) निकालें!",
    },
    concept: "Density Formula (Mass / Volume)",
    icon: "Scale",
    themeColor: "#2563EB",
    steps: [
      {
        stepNumber: 1,
        title: { en: "Weigh Mass on Scale", te: "త్రాసుపై బరువు కొలవండి", hi: "तराजू पर द्रव्यमान मापें" },
        instruction: {
          en: "Place the selected object on the high-precision digital scale to read its mass in grams (g).",
          te: "డిజిటల్ త్రాసుపై వస్తువును ఉంచి గ్రాములలో బరువును నమోదు చేయండి.",
          hi: "डिजिटल तराजू पर वस्तु का द्रव्यमान (ग्राम) देखें।",
        },
        hint: {
          en: "Click 'Weigh on Scale'.",
          te: "'త్రాసుపై ఉంచు' బటన్ నొక్కండి.",
          hi: "'तराजू पर रखें' दबाएं।",
        },
      },
      {
        stepNumber: 2,
        title: { en: "Measure Volume by Displacement", te: "నీటి విస్థాపనం ద్వారా ఘనపరిమాణం కొలవండి", hi: "जल विस्थापन से आयतन मापें" },
        instruction: {
          en: "Lower the object into the graduated cylinder. The rise in water level equals the exact volume in cm³!",
          te: "సిలిండర్‌లోని నీటి స్థాయి ఎంత పెరిగిందో చూసి ఘనపరిమాణాన్ని (cm³) కొలవండి.",
          hi: "सिलेंडर में पानी का स्तर जितना बढ़ता है, वही वस्तु का आयतन (cm³) होता है!",
        },
        hint: {
          en: "Click 'Immerse in Cylinder' to calculate Density = Mass ÷ Volume.",
          te: "'సిలిండర్‌లో ముంచు' నొక్కండి.",
          hi: "'सिलेंडर में डालें' दबाएं।",
        },
      },
    ],
    scientificExplanation: {
      en: "Density measures how tightly matter is packed into space: Density = Mass ÷ Volume (g/cm³). Archimedes discovered that submerged objects displace their exact volume of water!",
      te: "సాంద్రత = ద్రవ్యరాశి ÷ ఘనపరిమాణం. నీటిలో మునిగిన వస్తువు తన ఘనపరిమాణానికి సమానమైన నీటిని స్థానభ్రంశం చేస్తుంది!",
      hi: "घनत्व = द्रव्यमान ÷ आयतन (g/cm³)। डूबी हुई वस्तु अपने आयतन के बराबर पानी विस्थापित करती है!",
    },
  },
  {
    id: "liquid_layers",
    number: 3,
    title: {
      en: "The Liquid Layer Mystery",
      te: "తేలియాడే ద్రవాల రహస్యం",
      hi: "तरल परतों का रहस्य",
    },
    subtitle: {
      en: "Pour honey, water, and cooking oil into a tall cylinder and watch three distinct immiscible layers form naturally!",
      te: "తేనె, నీరు మరియు నూనెలను పోసి మూడు స్పష్టమైన పొరలు ఏర్పడటాన్ని చూడండి!",
      hi: "शहद, पानी और तेल डालकर देखें कि वे मिलकर 3 अलग-अलग तैरती परतें कैसे बनाते हैं!",
    },
    concept: "Immiscibility & Liquid Density Tower",
    icon: "Layers",
    themeColor: "#b45309",
    steps: [
      {
        stepNumber: 1,
        title: { en: "Pour Dense Honey", te: "మొదట తేనె పోయండి", hi: "पहले गाढ़ा शहद डालें" },
        instruction: {
          en: "Pour golden honey (1.42 g/cm³) into the cylinder. Because it has the highest density, it rests at the bottom.",
          te: "సిలిండర్‌లో తేనెను పోయండి. ఎక్కువ సాంద్రత వల్ల అది అడుగున ఉంటుంది.",
          hi: "सिलेंडर में शहद डालें। सबसे भारी होने के कारण यह तल में बैठता है।",
        },
        hint: {
          en: "Click '1. Pour Honey (1.42 g/cm³)'",
          te: "'తేనె పోయి' నొక్కండి.",
          hi: "'शहद डालें' पर क्लिक करें।",
        },
      },
      {
        stepNumber: 2,
        title: { en: "Carefully Add Water", te: "జాగ్రత్తగా నీరు పోయండి", hi: "सावधानी से पानी डालें" },
        instruction: {
          en: "Drizzle pure water (1.00 g/cm³) down the side. Water is lighter than honey, so it floats cleanly on top!",
          te: "నెమ్మదిగా నీరు పోయండి. తేనె కంటే తేలికైనది కాబట్టి నీరు దానిపై తేలుతుంది.",
          hi: "पानी डालें। शहद से हल्का होने के कारण यह शहद के ऊपर तैरता है।",
        },
        hint: {
          en: "Click '2. Pour Water (1.00 g/cm³)'",
          te: "'నీరు పోయి' నొక్కండి.",
          hi: "'पानी डालें' दबाएं।",
        },
      },
      {
        stepNumber: 3,
        title: { en: "Top with Vegetable Oil", te: "చివరగా నూనె పోయండి", hi: "ऊपर तेल डालें" },
        instruction: {
          en: "Pour golden cooking oil (0.92 g/cm³) on top. Because oil is the lightest, it forms the crowning top layer!",
          te: "నూనె పోయండి. అన్నింటికంటే తక్కువ సాంద్రత ఉండటం వల్ల నూనె పైభాగంలో తేలుతుంది.",
          hi: "तेल डालें। सबसे हल्का होने के कारण यह सबसे ऊपर तैरता है!",
        },
        hint: {
          en: "Click '3. Pour Cooking Oil (0.92 g/cm³)'",
          te: "'నూనె పోయి' నొక్కండి.",
          hi: "'तेल डालें' दबाएं।",
        },
      },
    ],
    scientificExplanation: {
      en: "Liquids separate by density when they do not mix easily! Honey (1.42 g/cm³) stays at the bottom, water (1.00 g/cm³) sits in the middle, and oil (0.92 g/cm³) floats serenely at the top.",
      te: "కలవని ద్రవాలు సాంద్రత క్రమంలో సర్దుకుంటాయి: తేనె (1.42 g/cm³) అడుగున, నీరు (1.00 g/cm³) మధ్యలో, నూనె (0.92 g/cm³) పైన తేలుతాయి.",
      hi: "जो तरल आपस में नहीं घुलते, वे घनत्व के अनुसार अलग हो जाते हैं: शहद (1.42 g/cm³) नीचे, पानी (1.00 g/cm³) बीच में और तेल (0.92 g/cm³) सबसे ऊपर!",
    },
  },
  {
    id: "challenge",
    number: 4,
    title: {
      en: "The Floating Challenge",
      te: "తేలియాడే సవాలు",
      hi: "फ्लोटिंग चुनौती",
    },
    subtitle: {
      en: "Challenge your intuition! Predict whether heavy or small objects float or sink, then prove it with scientific facts!",
      te: "మీ అంచనాను పరీక్షించుకోండి! ఏ వస్తువులు తేలుతాయో ముందుగా ఊహించి నిరూపించండి!",
      hi: "अनुमान लगाएं कि कौन-सी वस्तु तैरेगी या डूबेगी, फिर पानी में डालकर जांचें!",
    },
    concept: "Predict & Test Hypothesis",
    icon: "Award",
    themeColor: "#8b5cf6",
    steps: [
      {
        stepNumber: 1,
        title: { en: "Predict Before You Drop", te: "ముందుగా ఊహించండి", hi: "पहले अनुमान लगाएं" },
        instruction: {
          en: "Does a giant heavy wooden block sink because it's big? Predict 'Float' or 'Sink' to test!",
          te: "పెద్ద చెక్క ముక్క బరువుగా ఉందని మునుగుతుందా? మీ అంచనాను ఎంచుకోండి!",
          hi: "क्या बड़ा लकड़ी का लट्ठा भारी होने से डूब जाएगा? अनुमान लगाएं!",
        },
        hint: {
          en: "Remember: It's density (Mass ÷ Volume) that matters, NOT size alone!",
          te: "గుర్తుంచుకోండి: సైజు కాదు, సాంద్రతే ముఖ్యం!",
          hi: "याद रखें: केवल आकार नहीं, घनत्व तय करता है!",
        },
      },
    ],
    scientificExplanation: {
      en: "A common misconception is that big things always sink and small things always float. A massive wooden cruise ship floats, but a tiny metal paperclip sinks, because density determines buoyancy!",
      te: "పెద్ద వస్తువులన్నీ మునుగుతాయని, చిన్నవన్నీ తేలుతాయని అనుకోవడం తప్పు. భారీ ఓడలు తేలుతాయి, చిన్న గుండుసూది మునుగుతుంది!",
      hi: "बड़ा जहाज पानी में तैरता है जबकि छोटी सुई डूब जाती है, क्योंकि तैरना या डूबना केवल घनत्व पर निर्भर करता है!",
    },
  },
  {
    id: "explorer",
    number: 5,
    title: {
      en: "The Density Explorer",
      te: "సాంద్రత పరిశోధన కేంద్రం",
      hi: "घनत्व खोजकर्ता केंद्र",
    },
    subtitle: {
      en: "Adjust Mass and Volume sliders in real-time, switch liquids, and watch how buoyant equilibrium updates live!",
      te: "ద్రవ్యరాశి మరియు ఘనపరిమాణాన్ని మార్చి సాంద్రత ఎలా మారుతుందో ప్రత్యక్షంగా చూడండి!",
      hi: "द्रव्यमान और आयतन बदलकर लाइव देखें कि वस्तु का तैरना कैसे बदलता है!",
    },
    concept: "Dynamic Buoyancy Physics Sandbox",
    icon: "Sliders",
    themeColor: "#059669",
    steps: [
      {
        stepNumber: 1,
        title: { en: "Tune Mass & Volume", te: "బరువు & పరిమాణాన్ని మార్చండి", hi: "द्रव्यमान और आयतन बदलें" },
        instruction: {
          en: "Slide Mass and Volume to see density update instantly. When density drops below 1.00 g/cm³, the object pops up to float!",
          te: "స్లైడర్‌లను మార్చి సాంద్రత 1.00 g/cm³ కంటే తగ్గినప్పుడు వస్తువు ఎలా పైకి తేలుతుందో చూడండి.",
          hi: "स्लाइडर बदलें। जब घनत्व 1.00 g/cm³ से कम होगा, वस्तु तुरंत तैरने लगेगी!",
        },
        hint: {
          en: "More mass in the same volume = Higher density. More volume for same mass = Lower density!",
          te: "పరిమాణం పెరిగితే సాంద్రత తగ్గుతుంది, బరువు పెరిగితే సాంద్రత పెరుగుతుంది!",
          hi: "आयतन बढ़ने से घनत्व घटता है, द्रव्यमान बढ़ने से घनत्व बढ़ता है!",
        },
      },
    ],
    scientificExplanation: {
      en: "By changing volume or mass, you change density! This is how submarines control buoyancy: they pump water into ballast tanks to sink, and pump compressed air to float!",
      te: "జలాంతర్గాములు (Submarines) నీటిని నింపుకుని బరువై మునుగుతాయి, గాలిని నింపుకుని తేలుతాయి!",
      hi: "पनडुब्बी (सबमरीन) इसी सिद्धांत पर काम करती है: पानी भरकर डूबती है और हवा भरकर सतह पर तैरती है!",
    },
  },
];

export interface DensityQuizQuestion {
  id: string;
  question: { en: string; te: string; hi: string };
  options: { en: string; te: string; hi: string }[];
  correctIndex: number;
  explanation: { en: string; te: string; hi: string };
}

export const DENSITY_QUIZ_DATA: DensityQuizQuestion[] = [
  {
    id: "dq-1",
    question: {
      en: "What does density tell us about an object or material?",
      te: "సాంద్రత ఒక పదార్థం గురించి మనకు ఏమి తెలియజేస్తుంది?",
      hi: "घनत्व किसी पदार्थ के बारे में क्या बताता है?",
    },
    options: [
      {
        en: "How tightly packed matter is in a given space (Mass ÷ Volume)",
        te: "నిర్దిష్ట ఘనపరిమాణంలో ద్రవ్యరాశి ఎంత దట్టంగా ఉందో తెలుపుతుంది (ద్రవ్యరాశి ÷ ఘనపరిమాణం)",
        hi: "दिए गए स्थान में पदार्थ के कण कितने घने हैं (द्रव्यमान ÷ आयतन)",
      },
      {
        en: "How hot or cold the material is",
        te: "పదార్థం ఎంత వేడిగా ఉందో తెలుపుతుంది",
        hi: "पदार्थ कितना गर्म या ठंडा है",
      },
      {
        en: "The magnetic power of the material",
        te: "పదార్థం యొక్క అయస్కాంత శక్తిని తెలుపుతుంది",
        hi: "पदार्थ की चुंबकीय शक्ति",
      },
      {
        en: "The color of the object in sunlight",
        te: "సూర్యరశ్మిలో వస్తువు రంగును తెలుపుతుంది",
        hi: "धूप में वस्तु का रंग",
      },
    ],
    correctIndex: 0,
    explanation: {
      en: "Density is the ratio of mass to volume (Density = Mass ÷ Volume). It tells us how heavy something is for its size!",
      te: "సాంద్రత = ద్రవ్యరాశి ÷ ఘనపరిమాణం. ఒక వస్తువు పరిమాణానికి తగినంతగా ఎంత బరువు ఉందో ఇది తెలుపుతుంది!",
      hi: "घनत्व = द्रव्यमान ÷ आयतन। यह बताता है कि कोई वस्तु अपने आकार के अनुपात में कितनी भारी है!",
    },
  },
  {
    id: "dq-2",
    question: {
      en: "What is the scientific mathematical formula for density?",
      te: "సాంద్రతను లెక్కించే శాస్త్రీయ సూత్రం ఏమిటి?",
      hi: "घनत्व निकालने का वैज्ञानिक सूत्र क्या है?",
    },
    options: [
      {
        en: "Density = Mass ÷ Volume",
        te: "సాంద్రత = ద్రవ్యరాశి ÷ ఘనపరిమాణం",
        hi: "घनत्व = द्रव्यमान ÷ आयतन",
      },
      {
        en: "Density = Mass × Volume",
        te: "సాంద్రత = ద్రవ్యరాశి × ఘనపరిమాణం",
        hi: "घनत्व = द्रव्यमान × आयतन",
      },
      {
        en: "Density = Volume ÷ Temperature",
        te: "సాంద్రత = ఘనపరిమాణం ÷ ఉష్ణోగ్రత",
        hi: "घनत्व = आयतन ÷ तापमान",
      },
      {
        en: "Density = Speed ÷ Time",
        te: "సాంద్రత = వేగం ÷ కాలం",
        hi: "घनत्व = गति ÷ समय",
      },
    ],
    correctIndex: 0,
    explanation: {
      en: "Density equals Mass divided by Volume (ρ = m / V), commonly expressed in g/cm³ or g/ml.",
      te: "సాంద్రత = ద్రవ్యరాశి / ఘనపరిమాణం (g/cm³).",
      hi: "घनत्व = द्रव्यमान / आयतन (g/cm³)।",
    },
  },
  {
    id: "dq-3",
    question: {
      en: "Why does a piece of pine wood float on water while a small brass coin sinks?",
      te: "చెక్క ముక్క నీటిపై తేలుతూ, చిన్న ఇత్తడి నాణెం ఎందుకు మునుగుతుంది?",
      hi: "लकड़ी पानी पर तैरती है जबकि छोटा पीतल का सिक्का क्यों डूब जाता है?",
    },
    options: [
      {
        en: "Wood has a lower density (0.65 g/cm³) than water (1.00 g/cm³), while metal is denser (7.85 g/cm³)",
        te: "చెక్క సాంద్రత నీటి కంటే తక్కువ (0.65 g/cm³), లోహం సాంద్రత ఎక్కువ (7.85 g/cm³)",
        hi: "लकड़ी का घनत्व पानी से कम (0.65 g/cm³) है, जबकि धातु का घनत्व बहुत अधिक (7.85 g/cm³) है",
      },
      {
        en: "Wood is scared of water",
        te: "చెక్కకు నీరంటే భయం",
        hi: "लकड़ी पानी से डरती है",
      },
      {
        en: "Coins are round so they cut through water",
        te: "నాణేలు గుండ్రంగా ఉండటం వల్ల మునుగుతాయి",
        hi: "सिक्के गोल होने से पानी काट देते हैं",
      },
      {
        en: "Water pushes metal down with gravity",
        te: "నీరు లోహాన్ని కిందకు లాగుతుంది",
        hi: "पानी धातु को नीचे खींचता है",
      },
    ],
    correctIndex: 0,
    explanation: {
      en: "Buoyancy depends strictly on density! Materials with density < 1.00 g/cm³ float, while materials with density > 1.00 g/cm³ sink.",
      te: "1.00 g/cm³ కంటే తక్కువ సాంద్రత గలవి తేలుతాయి, ఎక్కువ సాంద్రత గలవి మునుగుతాయి!",
      hi: "1.00 g/cm³ से कम घनत्व वाली वस्तुएं तैरती हैं और अधिक घनत्व वाली डूब जाती हैं!",
    },
  },
  {
    id: "dq-4",
    question: {
      en: "When you pour honey (1.42 g/cm³), water (1.00 g/cm³), and oil (0.92 g/cm³) together, which liquid floats on the very top?",
      te: "తేనె, నీరు మరియు నూనెలను కలిపినప్పుడు ఏ ద్రవం అన్నింటికంటే పైన తేలుతుంది?",
      hi: "शहद, पानी और तेल को मिलाने पर कौन-सा तरल सबसे ऊपर तैरता है?",
    },
    options: [
      {
        en: "Cooking Vegetable Oil (0.92 g/cm³) because it has the lowest density",
        te: "వంట నూనె (0.92 g/cm³) ఎందుకంటే దీని సాంద్రత అన్నింటికంటే తక్కువ",
        hi: "वनस्पति तेल (0.92 g/cm³) क्योंकि इसका घनत्व सबसे कम है",
      },
      {
        en: "Golden Honey (1.42 g/cm³)",
        te: "తేనె (1.42 g/cm³)",
        hi: "शहद (1.42 g/cm³)",
      },
      {
        en: "Pure Water (1.00 g/cm³)",
        te: "నీరు (1.00 g/cm³)",
        hi: "पानी (1.00 g/cm³)",
      },
      {
        en: "They all mix into a uniform grey soup",
        te: "అన్నీ కలిసిపోయి ఒకే రంగుగా మారతాయి",
        hi: "सब आपस में घुलकर एक हो जाते हैं",
      },
    ],
    correctIndex: 0,
    explanation: {
      en: "Vegetable oil has the lowest density (~0.92 g/cm³) and is immiscible with water, so buoyant forces float it peacefully at the summit!",
      te: "నూనె సాంద్రత అతి తక్కువగా ఉండటం వల్ల అది అన్నింటికంటే పైన తేలుతుంది!",
      hi: "तेल का घनत्व सबसे कम (0.92 g/cm³) होने से यह सबसे ऊपर की परत बनाता है!",
    },
  },
  {
    id: "dq-5",
    question: {
      en: "Does a bigger object always sink while a smaller object always floats?",
      te: "పెద్ద వస్తువులన్నీ ఎల్లప్పుడూ మునుగుతాయా, చిన్నవన్నీ ఎల్లప్పుడూ తేలుతాయా?",
      hi: "क्या बड़ी वस्तु हमेशा डूबती है और छोटी वस्तु हमेशा तैरती है?",
    },
    options: [
      {
        en: "No! A huge wooden log or ship floats, while a tiny metal needle sinks, because density determines floating!",
        te: "కాదు! భారీ చెక్క మొద్దు లేదా ఓడ తేలుతుంది, చిన్న గుండుసూది మునుగుతుంది. సాంద్రతే ముఖ్యం!",
        hi: "नहीं! बड़ा लकड़ी का लट्ठा या जहाज तैरता है, जबकि छोटी सुई डूब जाती है, क्योंकि घनत्व तय करता है!",
      },
      {
        en: "Yes, big things are always too heavy to float",
        te: "అవును, పెద్దవి బరువుగా ఉండి మునుగుతాయి",
        hi: "हाँ, बड़ी चीजें भारी होने से डूब जाती हैं",
      },
      {
        en: "Yes, small things are always lighter than water",
        te: "అవును, చిన్నవి తేలికగా ఉంటాయి",
        hi: "हाँ, छोटी चीजें हमेशा हल्की होती हैं",
      },
      {
        en: "Floating depends only on how deep the ocean is",
        te: "సముద్రం లోతుపై మాత్రమే ఆధారపడి ఉంటుంది",
        hi: "तैरना केवल समुद्र की गहराई पर निर्भर करता है",
      },
    ],
    correctIndex: 0,
    explanation: {
      en: "Size alone does not determine floating! A massive hollow steel ocean liner floats because its overall density is less than water, while a tiny solid pebble sinks instantly.",
      te: "పరిమాణం మాత్రమే తేలడాన్ని నిర్ణయించదు! సాంద్రత (ద్రవ్యరాశి ÷ ఘనపరిమాణం) మాత్రమే తేలడాన్ని నిర్ణయిస్తుంది.",
      hi: "आकार नहीं, बल्कि औसत घनत्व (द्रव्यमान ÷ आयतन) तय करता है कि वस्तु तैरेगी या डूबेगी!",
    },
  },
];
