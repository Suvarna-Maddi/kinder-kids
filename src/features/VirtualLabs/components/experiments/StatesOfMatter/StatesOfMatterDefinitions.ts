// StatesOfMatterDefinitions.ts
// Comprehensive domain definitions, scientific constants, activity models, and multilingual steps
// for Experiment 02: "The Three States of Matter" in KinderKidsSpace Virtual Chemistry Lab.

import { PALETTE_43 } from "../ColorMix/ColorDefinitions";

export type ActivityId = "melting" | "freezing" | "evaporation" | "condensation" | "particles";

export type PhysicalState = "solid" | "liquid" | "gas" | "transitioning";

export interface ActivityDefinition {
  id: ActivityId;
  number: number;
  title: { en: string; te: string; hi: string };
  subtitle: { en: string; te: string; hi: string };
  concept: string;
  transformation: string; // e.g. "SOLID → LIQUID"
  icon: string;
  themeColor: string;
  initialTemp: number;
  targetTemp: number;
  steps: {
    stepNumber: number;
    title: { en: string; te: string; hi: string };
    instruction: { en: string; te: string; hi: string };
    hint: { en: string; te: string; hi: string };
    actionType: "drag_ice" | "place_beaker" | "start_heat" | "place_freezer" | "start_cool" | "observe" | "explore_particles";
  }[];
  scientificExplanation: {
    en: string;
    te: string;
    hi: string;
  };
}

export const ACTIVITIES_DATA: ActivityDefinition[] = [
  {
    id: "melting",
    number: 1,
    title: {
      en: "The Melting Ice Mystery",
      te: "మంచు కరిగే రహస్యం",
      hi: "बर्फ पिघलने का रहस्य",
    },
    subtitle: {
      en: "Watch solid ice cubes absorb heat energy and transform into liquid water!",
      te: "ఘన మంచు వేడిని గ్రహించి ద్రవ నీరుగా ఎలా మారుతుందో చూడండి!",
      hi: "देखें कि कैसे ठोस बर्फ गर्मी पाकर तरल पानी में बदल जाती है!",
    },
    concept: "Melting (Fusion)",
    transformation: "SOLID → LIQUID",
    icon: "Flame",
    themeColor: "#EA580C", // Bright Orange from 43 palette
    initialTemp: -5,
    targetTemp: 45,
    steps: [
      {
        stepNumber: 1,
        title: { en: "Pick Up Ice Cube", te: "మంచు ముక్కను ఎంచుకోండి", hi: "बर्फ का टुकड़ा उठाएं" },
        instruction: {
          en: "Tap or drag an ice cube from the tray and place it inside the glass beaker!",
          te: "ట్రే నుండి మంచు ముక్కను తీసుకుని గాజు బీకర్‌లో వేయండి!",
          hi: "ट्रे से बर्फ का टुकड़ा लें और उसे कांच के बीकर में डालें!",
        },
        hint: {
          en: "Click the ice cube in the ice tray on the table.",
          te: "బల్లపై ఉన్న మంచు ట్రేలోని మంచు ముక్కపై క్లిక్ చేయండి.",
          hi: "मेज पर रखी बर्फ की ट्रे में बर्फ के टुकड़े पर क्लिक करें।",
        },
        actionType: "drag_ice",
      },
      {
        stepNumber: 2,
        title: { en: "Place on Heating Plate", te: "హీటింగ్ ప్లేట్‌పై ఉంచండి", hi: "हीटिंग प्लेट पर रखें" },
        instruction: {
          en: "Move the beaker onto the laboratory heating plate to prepare for warming!",
          te: "బీకర్‌ను ఉష్ణోగ్రత ప్లేట్‌పైకి తరలించండి!",
          hi: "बीकर को गर्म करने के लिए हीटिंग प्लेट पर रखें!",
        },
        hint: {
          en: "Tap 'Place on Heater' or click the heating plate.",
          te: "'హీటర్‌పై ఉంచు' బటన్ నొక్కండి.",
          hi: "'हीटर पर रखें' बटन दबाएं।",
        },
        actionType: "place_beaker",
      },
      {
        stepNumber: 3,
        title: { en: "Turn On Heater", te: "హీటర్‌ను ఆన్ చేయండి", hi: "हीटर चालू करें" },
        instruction: {
          en: "Activate the heater! Watch the temperature rise past 0°C as ice slowly melts into water.",
          te: "హీటర్‌ను ఆన్ చేయండి! ఉష్ణోగ్రత 0°C దాటి మంచు నీరుగా మారడాన్ని గమనించండి.",
          hi: "हीटर चालू करें! तापमान को 0°C से ऊपर बढ़ते और बर्फ को पिघलते देखें।",
        },
        hint: {
          en: "Press the 'Heat to 45°C' button to supply thermal energy.",
          te: "ఉష్ణాన్ని అందించడానికి 'హీట్' బటన్ నొక్కండి.",
          hi: "ऊष्मा देने के लिए 'गर्म करें' बटन दबाएं।",
        },
        actionType: "start_heat",
      },
      {
        stepNumber: 4,
        title: { en: "Observe Liquid Water", te: "ద్రవ నీటిని పరిశీలించండి", hi: "तरल पानी का निरीक्षण करें" },
        instruction: {
          en: "Great job! The solid crystal structure melted completely into transparent liquid water.",
          te: "అద్భుతం! ఘన మంచు పూర్తిగా ద్రవ రూపంలోకి మారింది.",
          hi: "शानदार! ठोस क्रिस्टल पूरी तरह से पारदर्शी तरल पानी में बदल गया।",
        },
        hint: {
          en: "Observe the water ripples in the beaker.",
          te: "బీకర్‌లోని నీటి అలలను పరిశీలించండి.",
          hi: "बीकर में पानी की लहरों को देखें।",
        },
        actionType: "observe",
      },
    ],
    scientificExplanation: {
      en: "Melting happens when a solid absorbs thermal energy. Molecules in ice vibrate faster, breaking out of their fixed crystal lattice to slip past each other as liquid water!",
      te: "ఘన పదార్థం వేడిని గ్రహించినప్పుడు కరుగుతుంది. మంచులోని అణువులు వేగంగా కదిలి బంధాల నుండి విముక్తి పొంది ద్రవంగా మారుతాయి!",
      hi: "जब कोई ठोस तापीय ऊर्जा अवशोषित करता है तो वह पिघल जाता है। बर्फ के अणु तेजी से कंपन करते हैं और अपनी ठोस जाली तोड़कर तरल पानी बन जाते हैं!",
    },
  },
  {
    id: "freezing",
    number: 2,
    title: {
      en: "Turn Water into Ice",
      te: "నీటిని మంచుగా మార్చండి",
      hi: "पानी को बर्फ में बदलें",
    },
    subtitle: {
      en: "Chill liquid water in the laboratory freezer until crystalline ice forms!",
      te: "ప్రయోగశాల ఫ్రీజర్‌లో నీటిని ఉంచి మంచు స్ఫటికాలు ఏర్పడేలా చల్లబరచండి!",
      hi: "प्रयोगशाला के फ्रीजर में पानी को ठंडा करके बर्फ के क्रिस्टल बनते देखें!",
    },
    concept: "Freezing (Solidification)",
    transformation: "LIQUID → SOLID",
    icon: "Snowflake",
    themeColor: "#0284C7", // Cyan / Sky Blue from 43 palette
    initialTemp: 22,
    targetTemp: -10,
    steps: [
      {
        stepNumber: 1,
        title: { en: "Place Beaker in Freezer", te: "బీకర్‌ను ఫ్రీజర్‌లో ఉంచండి", hi: "बीकर को फ्रीजर में रखें" },
        instruction: {
          en: "Open the virtual freezer door and place the beaker with liquid water inside!",
          te: "ఫ్రీజర్ తలుపు తెరిచి నీటితో ఉన్న బీకర్‌ను లోపల ఉంచండి!",
          hi: "फ्रीजर का दरवाजा खोलें और तरल पानी वाले बीकर को अंदर रखें!",
        },
        hint: {
          en: "Click 'Put in Freezer' to place the beaker inside the chilling unit.",
          te: "'ఫ్రీజర్‌లో ఉంచు' క్లిక్ చేయండి.",
          hi: "'फ्रीजर में रखें' पर क्लिक करें।",
        },
        actionType: "place_freezer",
      },
      {
        stepNumber: 2,
        title: { en: "Activate Cooling to -10°C", te: "కూలింగ్ ఆన్ చేయండి", hi: "कूलिंग चालू करें" },
        instruction: {
          en: "Close the door and turn on deep cooling! Watch the temperature drop toward 0°C.",
          te: "తలుపు మూసి కూలింగ్ ప్రారంభించండి! ఉష్ణోగ్రత 0°C కి పడిపోవడాన్ని చూడండి.",
          hi: "दरवाजा बंद करें और कूलिंग चालू करें! तापमान को 0°C की ओर गिरते देखें।",
        },
        hint: {
          en: "Press 'Cool to -10°C' to remove thermal energy from the water.",
          te: "'కూల్ చేయండి' బటన్ నొక్కండి.",
          hi: "'ठंडा करें' बटन दबाएं।",
        },
        actionType: "start_cool",
      },
      {
        stepNumber: 3,
        title: { en: "Inspect Ice Crystals", te: "మంచు స్ఫటికాలను పరిశీలించండి", hi: "बर्फ के क्रिस्टल देखें" },
        instruction: {
          en: "Look through the glass! Needles of ice spread through the liquid until it solidifies into an ice block.",
          te: "గాజు గుండా చూడండి! నీరు ఘనీభవించి ఘన మంచుగా మారింది.",
          hi: "खिड़की से देखें! पानी जम गया है और ठोस बर्फ बन गया है।",
        },
        hint: {
          en: "Observe frost on the glass and the solid hexagonal crystal structure.",
          te: "బీకర్‌పై ఏర్పడిన మంచును గమనించండి.",
          hi: "बीकर पर जमी बर्फ की परत का निरीक्षण करें।",
        },
        actionType: "observe",
      },
    ],
    scientificExplanation: {
      en: "Freezing occurs when liquid water loses thermal energy. At 0°C, molecules slow down enough that hydrogen bonds lock them into a rigid hexagonal crystal lattice (solid ice).",
      te: "ద్రవ నీరు ఉష్ణాన్ని కోల్పోయినప్పుడు ఘనీభవిస్తుంది. 0°C వద్ద అణువుల వేగం తగ్గి గట్టి స్ఫటిక రూపంలో బంధించబడతాయి.",
      hi: "जब पानी तापीय ऊर्जा खो देता है तो वह जम जाता है। 0°C पर अणु इतने धीमे हो जाते हैं कि वे एक कठोर क्रिस्टल जाली (ठोस बर्फ) में बंध जाते हैं।",
    },
  },
  {
    id: "evaporation",
    number: 3,
    title: {
      en: "Where Does Water Go?",
      te: "నీరు ఎక్కడికి పోతుంది?",
      hi: "पानी कहाँ चला जाता है?",
    },
    subtitle: {
      en: "Heat water past room temperature and observe surface molecules escaping into invisible vapor gas!",
      te: "నీటిని వేడి చేసి ఉపరితల అణువులు ఆవిరిగా ఎలా మారుతాయో చూడండి!",
      hi: "पानी को गर्म करें और देखें कि सतह के अणु भाप बनकर कैसे उड़ते हैं!",
    },
    concept: "Evaporation & Vaporization",
    transformation: "LIQUID → GAS",
    icon: "CloudRain",
    themeColor: "#D97706", // Amber
    initialTemp: 25,
    targetTemp: 95,
    steps: [
      {
        stepNumber: 1,
        title: { en: "Place Beaker on Hotplate", te: "బీకర్‌ను హాట్‌ప్లేట్‌పై ఉంచండి", hi: "बीकर को हॉटप्लेट पर रखें" },
        instruction: {
          en: "Position the water beaker onto the calibrated heating station.",
          te: "బీకర్‌ను వేడి చేసే స్టాండ్‌పై అమర్చండి.",
          hi: "बीकर को हीटिंग स्टेशन पर रखें।",
        },
        hint: {
          en: "Click 'Set on Heating Plate'.",
          te: "'హీటర్‌పై ఉంచు' నొక్కండి.",
          hi: "'हीटर पर रखें' दबाएं।",
        },
        actionType: "place_beaker",
      },
      {
        stepNumber: 2,
        title: { en: "Increase Heat to 95°C", te: "95°C వరకు వేడి చేయండి", hi: "95°C तक गर्म करें" },
        instruction: {
          en: "Turn up the heating dial! As water gets hotter, high-energy molecules at the surface break free into vapor.",
          te: "ఉష్ణోగ్రతను పెంచండి! వేడెక్కేకొద్దీ నీటి ఉపరితలం నుండి ఆవిరి వెలువడుతుంది.",
          hi: "तापमान बढ़ाएं! पानी गर्म होते ही सतह से भाप के रूप में कण उड़ने लगेंगे।",
        },
        hint: {
          en: "Slide the heating control to high power.",
          te: "హీటింగ్ కంట్రోల్‌ను ఆన్ చేయండి.",
          hi: "हीटिंग कंट्रोल को चालू करें।",
        },
        actionType: "start_heat",
      },
      {
        stepNumber: 3,
        title: { en: "Observe Steam & Lower Water Level", te: "ఆవిరి మరియు నీటి మట్టాన్ని చూడండి", hi: "भाप और पानी का स्तर देखें" },
        instruction: {
          en: "Notice the water level dropping as billions of molecules escape upward as invisible gas!",
          te: "నీరు ఆవిరిగా మారి గాలిలోకి వెళ్ళడం వల్ల బీకర్‌లోని నీటి మట్టం తగ్గడాన్ని చూడండి!",
          hi: "जैसे-जैसे पानी भाप बनकर उड़ता है, बीकर में पानी का स्तर नीचे आ जाता है!",
        },
        hint: {
          en: "Look at the gentle rising vapor clouds and the falling meniscus.",
          te: "పైకి లేస్తున్న ఆవిరి మరియు తగ్గుతున్న నీటిని గమనించండి.",
          hi: "ऊपर उठती भाप और कम होते पानी को ध्यान से देखें।",
        },
        actionType: "observe",
      },
    ],
    scientificExplanation: {
      en: "Evaporation happens when liquid molecules gain enough kinetic energy to overcome surface tension and escape into the air as water vapor gas.",
      te: "ద్రవ అణువులు తగినంత గతిశక్తిని పొంది గాలిలోకి విడుదలైనప్పుడు బాష్పీభవనం జరుగుతుంది.",
      hi: "वाष्पीकरण तब होता है जब सतह के अणु पर्याप्त ऊर्जा पाकर तरल से मुक्त होकर हवा में जलवाष्प गैस बन जाते हैं।",
    },
  },
  {
    id: "condensation",
    number: 4,
    title: {
      en: "Discover Condensation",
      te: "సాంద్రీకరణను కనుగొనండి",
      hi: "संघनन की खोज करें",
    },
    subtitle: {
      en: "Watch warm gaseous water vapor strike a cool surface and turn back into liquid drops!",
      te: "వేడి ఆవిరి చల్లని ఉపరితలాన్ని తాకినప్పుడు మళ్లీ నీటి బిందువులుగా మారడాన్ని చూడండి!",
      hi: "देखें कि कैसे गर्म भाप ठंडी सतह से टकराकर फिर से पानी की बूंदें बन जाती है!",
    },
    concept: "Condensation",
    transformation: "GAS → LIQUID",
    icon: "Droplets",
    themeColor: "#2563EB", // Royal Blue
    initialTemp: 80,
    targetTemp: 15,
    steps: [
      {
        stepNumber: 1,
        title: { en: "Generate Warm Vapor", te: "వేడి ఆవిరిని సృష్టించండి", hi: "गर्म भाप बनाएं" },
        instruction: {
          en: "Warm water is producing rising invisible water vapor inside the observation chamber.",
          te: "ఛాంబర్ లోపల వేడి నీరు పైకి లేచే ఆవిరిని ఉత్పత్తి చేస్తోంది.",
          hi: "कक्ष के अंदर गर्म पानी भाप बना रहा है।",
        },
        hint: {
          en: "Observe the rising vapor column.",
          te: "పైకి లేస్తున్న ఆవిరిని చూడండి.",
          hi: "ऊपर उठती भाप को देखें।",
        },
        actionType: "observe",
      },
      {
        stepNumber: 2,
        title: { en: "Position Cool Glass Plate", te: "చల్లని గాజు ప్లేట్ ఉంచండి", hi: "ठंडी कांच की प्लेट रखें" },
        instruction: {
          en: "Slide the chilled glass plate directly over the rising vapor column!",
          te: "చల్లని గాజు ప్లేట్‌ను పైకి లేస్తున్న ఆవిరిపై ఉంచండి!",
          hi: "ठंडी कांच की प्लेट को ऊपर उठती भाप के ऊपर लाएं!",
        },
        hint: {
          en: "Click 'Introduce Cool Surface'.",
          te: "'చల్లని ప్లేట్ ఉంచు' క్లిక్ చేయండి.",
          hi: "'ठंडी सतह लाएं' पर क्लिक करें।",
        },
        actionType: "place_beaker",
      },
      {
        stepNumber: 3,
        title: { en: "Inspect Liquid Droplets", te: "నీటి బిందువులను చూడండి", hi: "पानी की बूंदों को देखें" },
        instruction: {
          en: "Magnificent! As the vapor loses heat to the cool glass, tiny microscopic droplets form, coalesce, and trickle down.",
          te: "అద్భుతం! ఆవిరి చల్లబడి చిన్న నీటి బిందువులుగా ఏర్పడి కిందకు జారడం చూడండి.",
          hi: "अद्भुत! भाप ठंडी होकर छोटी-छोटी बूंदों में बदल गई और नीचे टपकने लगी।",
        },
        hint: {
          en: "Look closely at the underside of the cool glass lid.",
          te: "గాజు మూత కింద ఏర్పడిన నీటి బిందువులను గమనించండి.",
          hi: "कांच के ढक्कन के नीचे बनी पानी की बूंदों को देखें।",
        },
        actionType: "observe",
      },
    ],
    scientificExplanation: {
      en: "Condensation is the exact reverse of evaporation. When gaseous water vapor encounters a cold surface, it transfers thermal energy, slows down, and clusters into liquid water droplets (like clouds and rain!).",
      te: "సాంద్రీకరణ అనేది బాష్పీభవనానికి వ్యతిరేకం. వేడి ఆవిరి చల్లని ఉపరితలాన్ని తాకినప్పుడు శక్తిని కోల్పోయి తిరిగి ద్రవంగా మారుతుంది.",
      hi: "संघनन वाष्पीकरण का ठीक उल्टा है। जब गर्म भाप किसी ठंडी सतह से टकराती है, तो वह ऊर्जा खोकर फिर से तरल पानी की बूंदों में बदल जाती है (जैसे बादल और बारिश!)।",
    },
  },
  {
    id: "particles",
    number: 5,
    title: {
      en: "The Particle Explorer",
      te: "పరమాణు అన్వేషకుడు",
      hi: "कण अन्वेषक",
    },
    subtitle: {
      en: "Zoom into the microscopic world to see how molecules dance in Solids, Liquids, and Gases!",
      te: "ఘన, ద్రవ, వాయువులలో అణువులు ఎలా కదులుతాయో సూక్ష్మదర్శినిలో చూడండి!",
      hi: "माइक्रोस्कोपिक दुनिया में ज़ूम करें और देखें कि ठोस, तरल और गैस में कण कैसे गति करते हैं!",
    },
    concept: "Kinetic Molecular Theory",
    transformation: "SOLID ⟷ LIQUID ⟷ GAS",
    icon: "Atom",
    themeColor: "#7C3AED", // Violet
    initialTemp: 20,
    targetTemp: 20,
    steps: [
      {
        stepNumber: 1,
        title: { en: "Inspect Solid Lattice", te: "ఘన రూపాన్ని పరిశీలించండి", hi: "ठोस जाली देखें" },
        instruction: {
          en: "Select 'Solid' state. Notice how particles are locked in fixed positions, only vibrating gently in place.",
          te: "'ఘన' ఎంపికను ఎంచుకోండి. అణువులు కదలకుండా ఒకే చోట ఎలా కంపన చేస్తున్నాయో చూడండి.",
          hi: "'ठोस' चुनें। देखें कि कण एक निश्चित जगह पर हल्के से कांप रहे हैं।",
        },
        hint: {
          en: "Click the 'Solid (Ice)' tab.",
          te: "'ఘన' ట్యాబ్ క్లిక్ చేయండి.",
          hi: "'ठोस' टैब पर क्लिक करें।",
        },
        actionType: "explore_particles",
      },
      {
        stepNumber: 2,
        title: { en: "Switch to Liquid State", te: "ద్రవ రూపానికి మారండి", hi: "तरल अवस्था में बदलें" },
        instruction: {
          en: "Select 'Liquid' state. Watch how particles slide, roll, and flow freely over one another while staying close.",
          te: "'ద్రవ' ఎంపికను ఎంచుకోండి. అణువులు ఒకదానిపై ఒకటి ఎలా జారుతూ కదులుతున్నాయో చూడండి.",
          hi: "'तरल' चुनें। देखें कि कण पास रहते हुए भी एक-दूसरे पर फिसल रहे हैं।",
        },
        hint: {
          en: "Click the 'Liquid (Water)' tab.",
          te: "'ద్రవ' ట్యాబ్ క్లిక్ చేయండి.",
          hi: "'तरल' टैब पर क्लिक करें।",
        },
        actionType: "explore_particles",
      },
      {
        stepNumber: 3,
        title: { en: "Switch to Gas State", te: "వాయు రూపానికి మారండి", hi: "गैस अवस्था में बदलें" },
        instruction: {
          en: "Select 'Gas' state! Molecules fly around with high speed, colliding with the container walls.",
          te: "'వాయు' ఎంపికను ఎంచుకోండి! అణువులు వేగంగా దూసుకుపోతూ గోడలను ఢీకొట్టడం చూడండి.",
          hi: "'गैस' चुनें! कण उच्च गति से उड़ते हुए कंटेनर की दीवारों से टकराते हैं।",
        },
        hint: {
          en: "Click the 'Gas (Steam)' tab and try adjusting the temperature slider!",
          te: "'వాయు' ట్యాబ్ క్లిక్ చేసి ఉష్ణోగ్రతను మార్చి చూడండి!",
          hi: "'गैस' टैब पर क्लिक करें और तापमान स्लाइडर चलाएं!",
        },
        actionType: "explore_particles",
      },
    ],
    scientificExplanation: {
      en: "All matter is made of particles! In solids, strong attraction holds them in place. In liquids, particles have more energy to slide around. In gases, particles have so much energy they fly far apart!",
      te: "అన్ని పదార్థాలు అణువులతో తయారవుతాయి. ఘన రూపంలో అవి గట్టిగా ఉంటాయి, ద్రవంలో కదులుతాయి, వాయువులో వేగంగా విడిపోతాయి!",
      hi: "सभी पदार्थ कणों से बने हैं! ठोस में मजबूत आकर्षण उन्हें एक जगह रखता है। तरल में कण फिसलते हैं। गैस में इतनी ऊर्जा होती है कि वे दूर-दूर उड़ते हैं!",
    },
  },
];

export interface QuizQuestion {
  id: string;
  question: { en: string; te: string; hi: string };
  options: { en: string; te: string; hi: string }[];
  correctIndex: number;
  explanation: { en: string; te: string; hi: string };
}

export const STATES_QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    id: "q-matter-1",
    question: {
      en: "What are the three most common states of matter on Earth?",
      te: "భూమిపై అత్యంత సాధారణమైన మూడు పదార్థ స్థితులు ఏమిటి?",
      hi: "पृथ्वी पर पदार्थ की तीन सबसे सामान्य अवस्थाएं कौन सी हैं?",
    },
    options: [
      { en: "Solid, Liquid, and Gas", te: "ఘన, ద్రవ మరియు వాయువు", hi: "ठोस, द्रव और गैस" },
      { en: "Hot, Warm, and Cold", te: "వేడి, గోరువెచ్చని మరియు చల్లని", hi: "गर्म, गुनगुना और ठंडा" },
      { en: "Ice, Snow, and Rain", te: "మంచు, హిమపాతం మరియు వర్షం", hi: "बर्फ, हिम और बारिश" },
      { en: "Hard, Soft, and Smooth", te: "కఠినమైన, మృదువైన మరియు నునుపైన", hi: "कठोर, मुलायम और चिकना" },
    ],
    correctIndex: 0,
    explanation: {
      en: "Correct! The three fundamental physical states of matter are Solid (like ice), Liquid (like water), and Gas (like water vapor).",
      te: "సరైన సమాధానం! పదార్థం ఘన, ద్రవ మరియు వాయు స్థితులలో లభిస్తుంది.",
      hi: "बिल्कुल सही! पदार्थ की तीन बुनियादी अवस्थाएं ठोस, द्रव और गैस हैं।",
    },
  },
  {
    id: "q-matter-2",
    question: {
      en: "What happens when solid ice is heated above 0°C?",
      te: "మంచును 0°C కంటే ఎక్కువ వేడి చేసినప్పుడు ఏమి జరుగుతుంది?",
      hi: "जब ठोस बर्फ को 0°C से ऊपर गर्म किया जाता है तो क्या होता है?",
    },
    options: [
      { en: "It turns into a rock", te: "రాయిలా మారుతుంది", hi: "यह पत्थर बन जाती है" },
      { en: "It melts into liquid water", te: "ద్రవ నీరుగా కరుగుతుంది", hi: "यह पिघलकर तरल पानी बन जाती है" },
      { en: "It instantly disappears", te: "వెంటనే మాయమవుతుంది", hi: "यह तुरंत गायब हो जाती है" },
      { en: "It becomes colder", te: "మరింత చల్లబడుతుంది", hi: "यह और ठंडी हो जाती है" },
    ],
    correctIndex: 1,
    explanation: {
      en: "Melting occurs! When ice absorbs heat energy, its rigid crystal bonds break and it becomes liquid water.",
      te: "మంచు వేడిని గ్రహించి ద్రవ నీరుగా కరుగుతుంది (Melting)!",
      hi: "पिघलना (Melting)! जब बर्फ गर्मी सोखती है तो वह पिघलकर तरल पानी बन जाती है।",
    },
  },
  {
    id: "q-matter-3",
    question: {
      en: "At what temperature does liquid water freeze into solid ice at normal atmospheric pressure?",
      te: "సాధారణ వాతావరణ పీడనం వద్ద నీరు ఏ ఉష్ణోగ్రత వద్ద గడ్డకడుతుంది?",
      hi: "सामान्य दबाव पर पानी किस तापमान पर जमकर बर्फ बन जाता है?",
    },
    options: [
      { en: "100° Celsius", te: "100° సెల్సియస్", hi: "100° सेल्सियस" },
      { en: "50° Celsius", te: "50° సెల్సియస్", hi: "50° सेल्सियस" },
      { en: "0° Celsius (32° Fahrenheit)", te: "0° సెల్సియస్ (32° ఫారెన్‌హీట్)", hi: "0° सेल्सियस (32° फ़ारेनहाइट)" },
      { en: "25° Celsius", te: "25° సెల్సియస్", hi: "25° सेल्सियस" },
    ],
    correctIndex: 2,
    explanation: {
      en: "0°C is the freezing point of pure water! Below 0°C, liquid water molecules lock into solid crystal ice.",
      te: "0°C అనేది స్వచ్ఛమైన నీటి ఘనీభవన స్థానం! 0°C కంటే తక్కువ వద్ద నీరు మంచుగా మారుతుంది.",
      hi: "0°C शुद्ध पानी का हिमांक (Freezing Point) है! 0°C पर पानी जमकर ठोस बर्फ बन जाता है।",
    },
  },
  {
    id: "q-matter-4",
    question: {
      en: "What is evaporation?",
      te: "బాష్పీభవనం (Evaporation) అంటే ఏమిటి?",
      hi: "वाष्पीकरण (Evaporation) क्या है?",
    },
    options: [
      { en: "A liquid turning into a solid", te: "ద్రవం ఘనంగా మారడం", hi: "तरल का ठोस में बदलना" },
      { en: "Surface molecules of a liquid gaining energy to become a gas", te: "ద్రవ అణువులు శక్తిని పొంది వాయువుగా మారడం", hi: "तरल की सतह के कणों का ऊर्जा पाकर गैस बनना" },
      { en: "Water turning into milk", te: "నీరు పాలుగా మారడం", hi: "पानी का दूध बनना" },
      { en: "Steam turning into ice", te: "ఆవిరి మంచుగా మారడం", hi: "भाप का बर्फ बनना" },
    ],
    correctIndex: 1,
    explanation: {
      en: "Evaporation is the phase transition from liquid to gas at the surface of a liquid!",
      te: "ద్రవ ఉపరితలం నుండి అణువులు ఆవిరిగా మారే ప్రక్రియను బాష్పీభవనం అంటారు.",
      hi: "वाष्पीकरण तरल से गैस में बदलने की प्रक्रिया है!",
    },
  },
  {
    id: "q-matter-5",
    question: {
      en: "What happens when warm gaseous water vapor touches a cold glass surface?",
      te: "వేడి ఆవిరి చల్లని గాజును తాకినప్పుడు ఏమి జరుగుతుంది?",
      hi: "जब गर्म भाप ठंडी कांच की सतह से टकराती है तो क्या होता है?",
    },
    options: [
      { en: "It condenses into liquid water droplets", te: "సాంద్రీకరణం చెంది నీటి బిందువులుగా మారుతుంది", hi: "यह संघनित होकर पानी की बूंदें बन जाती है" },
      { en: "It catches fire", te: "మంటలు చెలరేగుతాయి", hi: "आग लग जाती है" },
      { en: "It explodes with a loud noise", te: "శబ్దంతో పేలిపోతుంది", hi: "धमाका होता है" },
      { en: "It turns into black smoke", te: "నల్లటి పొగగా మారుతుంది", hi: "काला धुआं बन जाती है" },
    ],
    correctIndex: 0,
    explanation: {
      en: "Condensation! The cooling effect removes thermal energy from the vapor, turning it back into liquid water drops.",
      te: "సాంద్రీకరణం (Condensation)! చల్లదనం వల్ల ఆవిరి తిరిగి నీటి బిందువులుగా మారుతుంది.",
      hi: "संघनन (Condensation)! ठंडी सतह भाप से ऊर्जा खींच लेती है और वह तरल पानी की बूंदों में बदल जाती है।",
    },
  },
];
