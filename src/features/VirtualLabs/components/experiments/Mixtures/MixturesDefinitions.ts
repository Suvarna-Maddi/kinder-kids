// MixturesDefinitions.ts
// Comprehensive domain definitions, scientific constants, activity models, and multilingual strings
// for Experiment 03: "The Mystery of Mixtures" in KinderKidsSpace Virtual Chemistry Lab.

import { PALETTE_43 } from "../ColorMix/ColorDefinitions";

export type MixtureActivityId = "mystery_mix" | "filtration" | "sieving" | "evaporation";

export interface MixtureActivityDefinition {
  id: MixtureActivityId;
  number: number;
  title: { en: string; te: string; hi: string };
  subtitle: { en: string; te: string; hi: string };
  concept: string;
  separationMethod: string;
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

export const MIXTURES_ACTIVITIES: MixtureActivityDefinition[] = [
  {
    id: "mystery_mix",
    number: 1,
    title: {
      en: "The Mystery Mixture",
      te: "రహస్య మిశ్రమం",
      hi: "रहस्यमयी मिश्रण",
    },
    subtitle: {
      en: "Combine water, sand, and stones to discover how insoluble substances form a physical mixture!",
      te: "నీరు, ఇసుక మరియు రాళ్లను కలిపి అరగని పదార్థాలు భౌతిక మిశ్రమాన్ని ఎలా ఏర్పరుస్తాయో తెలుసుకోండి!",
      hi: "पानी, रेत और पत्थरों को मिलाकर देखें कि कैसे अघुलनशील पदार्थ एक भौतिक मिश्रण बनाते हैं!",
    },
    concept: "Understanding Physical Mixtures",
    separationMethod: "Physical Combination",
    icon: "Layers",
    themeColor: "#0284c7", // Sky Blue
    steps: [
      {
        stepNumber: 1,
        title: { en: "Add Water to Beaker", te: "బీకర్‌లో నీరు పోయండి", hi: "बीकर में पानी डालें" },
        instruction: {
          en: "Start with 100 ml of pure clear water in the borosilicate beaker.",
          te: "గాజు బీకర్‌లో 100 మి.లీ స్వచ్ఛమైన నీటిని తీసుకోండి.",
          hi: "कांच के बीकर में 100 मिलीलीटर साफ पानी लें।",
        },
        hint: {
          en: "Click 'Pour Water' to fill the beaker.",
          te: "'నీరు పోయి' బటన్ నొక్కండి.",
          hi: "'पानी डालें' पर क्लिक करें।",
        },
      },
      {
        stepNumber: 2,
        title: { en: "Add Sand & Small Stones", te: "ఇసుక & చిన్న రాళ్లను కలపండి", hi: "रेत और छोटे पत्थर डालें" },
        instruction: {
          en: "Add scoops of brown silica sand and river pebbles into the beaker.",
          te: "బీకర్‌లోకి ఇసుక మరియు గులకరాళ్లను వేయండి.",
          hi: "बीकर में रेत और कंकड़-पत्थर डालें।",
        },
        hint: {
          en: "Click 'Add Sand & Stones'.",
          te: "'ఇసుక & రాళ్లు వేయి' క్లిక్ చేయండి.",
          hi: "'रेत और पत्थर डालें' दबाएं।",
        },
      },
      {
        stepNumber: 3,
        title: { en: "Stir the Mixture", te: "మిశ్రమాన్ని కలపండి", hi: "मिश्रण को हिलाएं" },
        instruction: {
          en: "Use the glass stirring rod! Notice that sand swirls and stones sink, but neither dissolves in water.",
          te: "గాజు కడ్డీతో కలపండి! ఇసుక మరియు రాళ్లు నీటిలో కరగకుండా కిందకు చేరుతాయి.",
          hi: "कांच की छड़ से हिलाएं! रेत और पत्थर पानी में घुलते नहीं बल्कि नीचे बैठ जाते हैं।",
        },
        hint: {
          en: "Click 'Stir Mixture' to observe particle movement.",
          te: "'కలపండి' క్లిక్ చేయండి.",
          hi: "'हिलाएं' पर क्लिक करें।",
        },
      },
    ],
    scientificExplanation: {
      en: "A physical mixture contains two or more substances combined together without a chemical reaction. Insoluble substances like sand and stones keep their original properties and can be separated!",
      te: "మిశ్రమం అనేది రెండు లేదా అంతకంటే ఎక్కువ పదార్థాలు రసాయనిక చర్య లేకుండా కలిసే స్థితి. ఇసుక మరియు రాళ్లు కరగకుండా తమ స్వభావాన్ని నిలుపుకుంటాయి.",
      hi: "मिश्रण में दो या अधिक पदार्थ बिना किसी रासायनिक प्रतिक्रिया के भौतिक रूप से मिले होते हैं। रेत और पत्थर पानी में नहीं घुलते और उन्हें अलग किया जा सकता है!",
    },
  },
  {
    id: "filtration",
    number: 2,
    title: {
      en: "The Filtration Challenge",
      te: "వడపోత సవాలు",
      hi: "छानने (फिल्ट्रेशन) की चुनौती",
    },
    subtitle: {
      en: "Set up a laboratory funnel and filter paper to separate insoluble sand from water!",
      te: "గరాటు మరియు ఫిల్టర్ పేపర్‌ను అమర్చి ఇసుకను నీటి నుండి వేరు చేయండి!",
      hi: "फनल और फिल्टर पेपर लगाकर अघुलनशील रेत को पानी से अलग करें!",
    },
    concept: "Filtration of Insoluble Solids",
    separationMethod: "Filtration (Filter Paper)",
    icon: "Filter",
    themeColor: "#2563EB", // Royal Blue
    steps: [
      {
        stepNumber: 1,
        title: { en: "Insert Filter Paper", te: "ఫిల్టర్ పేపర్ అమర్చండి", hi: "फिल्टर पेपर लगाएं" },
        instruction: {
          en: "Fold and insert porous conical filter paper into the laboratory glass funnel.",
          te: "గాజు గరాటులో కోన్ ఆకారపు ఫిల్టర్ పేపర్‌ను అమర్చండి.",
          hi: "कांच की फनल में शंक्वाकार फिल्टर पेपर लगाएं।",
        },
        hint: {
          en: "Click 'Insert Filter Paper'.",
          te: "'ఫిల్టర్ పేపర్ పెట్టు' నొక్కండి.",
          hi: "'फिल्टर पेपर लगाएं' पर क्लिक करें।",
        },
      },
      {
        stepNumber: 2,
        title: { en: "Pour Sand-Water Mixture", te: "ఇసుక-నీటి మిశ్రమాన్ని పోయండి", hi: "रेत-पानी का मिश्रण डालें" },
        instruction: {
          en: "Carefully pour the cloudy sand-water mixture into the funnel.",
          te: "ఇసుకతో కూడిన నీటి మిశ్రమాన్ని నెమ్మదిగా గరాటులో పోయండి.",
          hi: "रेत मिले पानी को सावधानी से फनल में डालें।",
        },
        hint: {
          en: "Click 'Pour into Funnel'.",
          te: "'గరాటులో పోయి' క్లిక్ చేయండి.",
          hi: "'फनल में डालें' दबाएं।",
        },
      },
      {
        stepNumber: 3,
        title: { en: "Observe Liquid & Residue", te: "ద్రవం & ఇసుకను పరిశీలించండి", hi: "छने हुए पानी और बची रेत को देखें" },
        instruction: {
          en: "Watch clear liquid drip into the collection beaker! The insoluble sand particles are trapped on the paper.",
          te: "స్వచ్ఛమైన నీటి బిందువులు కింద బీకర్‌లో చేరడం మరియు ఇసుక కాగితంపై నిలిచిపోవడం చూడండి!",
          hi: "साफ पानी नीचे बीकर में टपकता है और रेत फिल्टर पेपर पर ही रुक जाती है!",
        },
        hint: {
          en: "Notice that filtration removes insoluble particles, but filtered water is NOT safe drinking water!",
          te: "వడపోత వల్ల కరగని ఇసుక వేరుపడుతుంది, కానీ ఇది త్రాగే నీరు కాదు!",
          hi: "ध्यान दें कि यह पानी पीने योग्य नहीं है क्योंकि इसमें सूक्ष्म जीवाणु हो सकते हैं!",
        },
      },
    ],
    scientificExplanation: {
      en: "Filtration uses a porous barrier (filter paper) with tiny microscopic pores. Water molecules pass through into the beaker below (filtrate), while larger insoluble sand grains are trapped on the paper (residue). Note: Filtration does NOT remove dissolved minerals or germs, so it is not safe to drink without purification!",
      te: "ఫిల్టర్ పేపర్‌లోని సూక్ష్మ రంధ్రాల ద్వారా నీరు కిందకు వెళుతుంది (ఫిల్ట్రేట్), పెద్ద ఇసుక రేణువులు కాగితంపైనే ఆగిపోతాయి (రెసిడ్యూ). ఇది కరగని పదార్థాలను మాత్రమే వేరు చేస్తుంది.",
      hi: "फिल्टर पेपर के सूक्ष्म छिद्रों से पानी निकलकर नीचे चला जाता है, जबकि अघुलनशील रेत ऊपर रह जाती है। याद रखें: यह पानी सीधे पीने योग्य नहीं होता!",
    },
  },
  {
    id: "sieving",
    number: 3,
    title: {
      en: "The Sieving Station",
      te: "జల్లెడ స్టేషన్",
      hi: "छलनी (सीविंग) स्टेशन",
    },
    subtitle: {
      en: "Shake the metal mesh sieve to separate small sand grains from large river stones!",
      te: "మెటల్ జల్లెడను ఊపి చిన్న ఇసుక రేణువులను పెద్ద రాళ్ల నుండి వేరు చేయండి!",
      hi: "धातु की छलनी को हिलाकर छोटी रेत को बड़े पत्थरों से अलग करें!",
    },
    concept: "Sieving by Particle Size",
    separationMethod: "Sieving (Mesh Grid)",
    icon: "Grid",
    themeColor: "#d97706", // Amber
    steps: [
      {
        stepNumber: 1,
        title: { en: "Load Mixture onto Sieve", te: "జల్లెడపై మిశ్రమం వేయండి", hi: "छलनी में मिश्रण डालें" },
        instruction: {
          en: "Place the metal mesh sieve over the collection tray and pour the stones and sand.",
          te: "కలెక్టింగ్ ట్రేపై జల్లెడను ఉంచి రాళ్లు మరియు ఇసుక మిశ్రమాన్ని వేయండి.",
          hi: "ट्रे पर छलनी रखकर पत्थर और रेत का मिश्रण डालें।",
        },
        hint: {
          en: "Click 'Load Sieve'.",
          te: "'జల్లెడ నింపు' నొక్కండి.",
          hi: "'छलनी में डालें' दबाएं।",
        },
      },
      {
        stepNumber: 2,
        title: { en: "Shake the Sieve", te: "జల్లెడను ఊపండి", hi: "छलनी को हिलाएं" },
        instruction: {
          en: "Shake the sieve back and forth! Small sand grains slip through the wire mesh into the pan below.",
          te: "జల్లెడను అటూఇటూ ఊపండి! చిన్న ఇసుక రంధ్రాల గుండా కింద ఉన్న ట్రేలోకి పడుతుంది.",
          hi: "छलनी को हिलाएं! छोटी रेत जाली से होकर नीचे ट्रे में गिर जाएगी।",
        },
        hint: {
          en: "Click 'Shake Sieve' to filter the sand.",
          te: "'జల్లెడ ఊపు' క్లిక్ చేయండి.",
          hi: "'छलनी हिलाएं' पर क्लिक करें।",
        },
      },
      {
        stepNumber: 3,
        title: { en: "Inspect Separated Solids", te: "వేరైన పదార్థాలను చూడండి", hi: "अलग हुए पदार्थों को देखें" },
        instruction: {
          en: "Great job! Large stones remain trapped above, while fine sand is neatly collected in the tray below.",
          te: "అద్భుతం! పెద్ద రాళ్లు జల్లెడపై ఉండిపోగా, సన్నని ఇసుక కింద ట్రేలో చేరింది.",
          hi: "शाबाश! बड़े पत्थर छलनी के ऊपर रह गए और महीन रेत नीचे जमा हो गई।",
        },
        hint: {
          en: "Sieving only works when the two solids have different particle sizes.",
          te: "రెండు ఘన పదార్థాలు వేర్వేరు పరిమాణాల్లో ఉన్నప్పుడు మాత్రమే జల్లెడ పనిచేస్తుంది.",
          hi: "छानना तभी काम करता है जब कणों का आकार अलग-अलग हो।",
        },
      },
    ],
    scientificExplanation: {
      en: "Sieving separates solid mixtures containing different particle sizes. Particles smaller than the mesh grid fall through under gravity, while larger particles cannot fit through the openings and stay trapped above.",
      te: "వేర్వేరు పరిమాణాలు కలిగిన ఘన పదార్థాల మిశ్రమాలను వేరు చేయడానికి జల్లెడను ఉపయోగిస్తారు. రంధ్రాల కంటే చిన్న రేణువులు కిందకు జారతాయి, పెద్దవి పైన ఉండిపోతాయి.",
      hi: "छलनी विभिन्न आकारों के ठोस कणों को अलग करती है। जाली के छेदों से छोटे कण नीचे गिर जाते हैं और बड़े कण ऊपर रह जाते हैं।",
    },
  },
  {
    id: "evaporation",
    number: 4,
    title: {
      en: "Recover the Hidden Salt",
      te: "దాగివున్న ఉప్పును వెలికితీయండి",
      hi: "छिपा हुआ नमक प्राप्त करें",
    },
    subtitle: {
      en: "Heat dissolved salt water to evaporate liquid water and recover sparkling salt crystals!",
      te: "కరిగిపోయిన ఉప్పు నీటిని వేడి చేసి ఆవిరిగా మార్చడం ద్వారా ఉప్పు స్ఫటికాలను తిరిగి పొందండి!",
      hi: "नमक के पानी को गर्म करके भाप बनाएं और चमकदार नमक के क्रिस्टल वापस पाएं!",
    },
    concept: "Evaporative Recovery of Solutes",
    separationMethod: "Evaporation & Crystallization",
    icon: "Flame",
    themeColor: "#ea580c", // Bright Orange
    steps: [
      {
        stepNumber: 1,
        title: { en: "Pour Salt Solution", te: "ఉప్పు ద్రావణాన్ని పోయండి", hi: "नमक का घोल डालें" },
        instruction: {
          en: "Transfer the clear salt-water solution into the ceramic laboratory evaporating dish.",
          te: "పింగాణీ ఎవాపరేటింగ్ డిష్‌లోకి స్వచ్ఛమైన ఉప్పు నీటి ద్రావణాన్ని పోయండి.",
          hi: "चीनी मिट्टी की वाष्पीकरण डिश में नमक का घोल डालें।",
        },
        hint: {
          en: "Click 'Pour Solution into Dish'.",
          te: "'డిష్‌లో ద్రావణం పోయి' క్లిక్ చేయండి.",
          hi: "'घोल डालें' दबाएं।",
        },
      },
      {
        stepNumber: 2,
        title: { en: "Activate Heating Plate", te: "హీటింగ్ ప్లేట్‌ను ఆన్ చేయండి", hi: "हीटिंग प्लेट चालू करें" },
        instruction: {
          en: "Turn on the laboratory hotplate to 100°C! As water boils, molecules escape into invisible steam.",
          te: "హీటింగ్ ప్లేట్‌ను 100°C వద్ద ఆన్ చేయండి! నీరు మరిగి ఆవిరిగా మారుతుంది.",
          hi: "हीटर को 100°C पर चालू करें! पानी उबलकर भाप बनकर उड़ने लगेगा।",
        },
        hint: {
          en: "Click 'Heat Dish to 100°C'.",
          te: "'హీట్ చేయి' నొక్కండి.",
          hi: "'गर्म करें' दबाएं।",
        },
      },
      {
        stepNumber: 3,
        title: { en: "Observe Salt Crystals", te: "ఉప్పు స్ఫటికాలను పరిశీలించండి", hi: "नमक के क्रिस्टल देखें" },
        instruction: {
          en: "All liquid water has evaporated away! Glistening white cubic salt crystals (NaCl) remain behind.",
          te: "నీరంతా ఆవిరైపోయింది! తెల్లటి స్వచ్ఛమైన ఉప్పు స్ఫటికాలు పాత్ర అడుగున మిగిలాయి.",
          hi: "सारा पानी उड़ गया! डिश के तल पर सफेद चमकदार नमक के क्रिस्टल बच गए हैं।",
        },
        hint: {
          en: "Evaporation recovers dissolved solids because only water transitions to gas at 100°C.",
          te: "నీరు మాత్రమే ఆవిరవుతుంది, కాబట్టి కరిగిన ఉప్పు పాత్రలోనే మిగిలిపోతుంది.",
          hi: "केवल पानी भाप बनता है, इसलिए घुला हुआ नमक डिश में ही रह जाता है।",
        },
      },
    ],
    scientificExplanation: {
      en: "Evaporation recovers a dissolved solid (solute) from a solution. Water molecules reach their boiling point (100°C) and escape into the air as gas, leaving the non-volatile solid sodium chloride (salt) behind as dry crystals.",
      te: "ద్రావణం నుండి కరిగిన ఘన పదార్థాన్ని వేరు చేయడానికి బాష్పీభవనం ఉపయోగపడుతుంది. 100°C వద్ద నీరు ఆవిరిగా వెళ్ళిపోతుంది, కరగని ఉప్పు స్ఫటికాలుగా మిగిలిపోతుంది.",
      hi: "वाष्पीकरण द्वारा किसी घोल से घुले हुए ठोस को अलग किया जाता है। पानी भाप बनकर उड़ जाता है और ठोस नमक के क्रिस्टल पीछे रह जाते हैं।",
    },
  },
];

export interface MixtureQuizQuestion {
  id: string;
  question: { en: string; te: string; hi: string };
  options: { en: string; te: string; hi: string }[];
  correctIndex: number;
  explanation: { en: string; te: string; hi: string };
}

export const MIXTURES_QUIZ_DATA: MixtureQuizQuestion[] = [
  {
    id: "q-mix-1",
    question: {
      en: "What is a mixture in science?",
      te: "శాస్త్రంలో మిశ్రమం అంటే ఏమిటి?",
      hi: "विज्ञान में मिश्रण क्या है?",
    },
    options: [
      {
        en: "Two or more substances combined physically without forming a new chemical",
        te: "రసాయన చర్య లేకుండా భౌతికంగా కలిసిన రెండు లేదా అంతకంటే ఎక్కువ పదార్థాలు",
        hi: "दो या अधिक पदार्थ जो बिना नया रसायन बनाए भौतिक रूप से मिले हों",
      },
      {
        en: "A single pure substance that cannot be broken down",
        te: "విడదీయలేని ఒకే స్వచ్ఛమైన పదార్థం",
        hi: "एक अकेला शुद्ध पदार्थ जिसे तोड़ा नहीं जा सकता",
      },
      {
        en: "A material that is always hot and boiling",
        te: "ఎల్లప్పుడూ వేడిగా ఉండే పదార్థం",
        hi: "एक ऐसा पदार्थ जो हमेशा गर्म रहता है",
      },
    ],
    correctIndex: 0,
    explanation: {
      en: "A mixture is made of two or more substances physically mixed together. Because they are not chemically bonded, they can be separated!",
      te: "మిశ్రమం అనేది భౌతికంగా కలపబడిన పదార్థాల సమూహం. వీటిని సరైన పద్ధతులతో వేరు చేయవచ్చు.",
      hi: "मिश्रण में पदार्थ भौतिक रूप से मिलते हैं, इसलिए उन्हें उपयुक्त विधियों से अलग किया जा सकता है!",
    },
  },
  {
    id: "q-mix-2",
    question: {
      en: "Which method is best for separating insoluble sand from water?",
      te: "నీటి నుండి కరగని ఇసుకను వేరు చేయడానికి ఏ పద్ధతి ఉత్తమమైనది?",
      hi: "पानी से अघुलनशील रेत को अलग करने के लिए कौन सी विधि सबसे अच्छी है?",
    },
    options: [
      { en: "Freezing it into ice", te: "మంచుగా గడ్డకట్టించడం", hi: "उसे जमाकर बर्फ बनाना" },
      { en: "Filtration using a funnel and filter paper", te: "గరాటు మరియు ఫిల్టర్ పేపర్‌తో వడపోత", hi: "फनल और फिल्टर पेपर से छानना (फिल्ट्रेशन)" },
      { en: "Coloring it with dye", te: "రంగు వేయడం", hi: "उसमें रंग मिलाना" },
    ],
    correctIndex: 1,
    explanation: {
      en: "Filtration traps insoluble solid sand particles on the filter paper while letting clear liquid pass through.",
      te: "ఫిల్ట్రేషన్ ద్వారా ఇసుక కాగితంపై నిలిచిపోతుంది, ద్రవం కిందకు చేరుతుంది.",
      hi: "फिल्ट्रेशन में रेत फिल्टर पेपर पर रुक जाती है और पानी छनकर नीचे चला जाता है।",
    },
  },
  {
    id: "q-mix-3",
    question: {
      en: "Which method easily separates large river stones from fine sand?",
      te: "సన్నని ఇసుక నుండి పెద్ద గులకరాళ్లను వేరు చేయడానికి ఏ పద్ధతి పనిచేస్తుంది?",
      hi: "बारीक रेत से बड़े पत्थरों को आसानी से अलग करने के लिए कौन सी विधि काम आती है?",
    },
    options: [
      { en: "Sieving with a mesh grid", te: "జల్లెడ పట్టడం (Sieving)", hi: "जालीदार छलनी से छानना (सीविंग)" },
      { en: "Evaporation using heat", te: "వేడి చేసి ఆవిరి చేయడం", hi: "गर्म करके वाष्पीकरण करना" },
      { en: "Stirring with a wooden spoon", te: "చెక్క గరిటెతో కలపడం", hi: "चम्मच से हिलाना" },
    ],
    correctIndex: 0,
    explanation: {
      en: "Sieving separates solids based on particle size. Fine sand slips through the mesh while large stones remain on top.",
      te: "జల్లెడ పరిమాణాల ఆధారంగా పనిచేస్తుంది. ఇసుక రంధ్రాల గుండా జారుతుంది, రాళ్లు పైన ఉండిపోతాయి.",
      hi: "सीविंग कणों के आकार के आधार पर अलग करती है। रेत जाली से गिर जाती है और पत्थर ऊपर रह जाते हैं।",
    },
  },
  {
    id: "q-mix-4",
    question: {
      en: "How can you recover solid salt from a clear salt-water solution?",
      te: "ఉప్పు నీటి ద్రావణం నుండి ఘన ఉప్పును ఎలా తిరిగి పొందవచ్చు?",
      hi: "नमक के पानी के घोल से ठोस नमक कैसे वापस प्राप्त किया जा सकता है?",
    },
    options: [
      { en: "Sieving it through a wire mesh", te: "తీగ జల్లెడతో జల్లించడం", hi: "तार की छलनी से छानकर" },
      { en: "Evaporation: heating the water until it turns into vapor", te: "బాష్పీభవనం: నీరు ఆవిరయ్యే వరకు వేడి చేయడం", hi: "वाष्पीकरण: पानी को भाप बनने तक गर्म करके" },
      { en: "Shaking the container very quickly", te: "పాత్రను వేగంగా ఊపడం", hi: "बर्तन को बहुत जोर से हिलाकर" },
    ],
    correctIndex: 1,
    explanation: {
      en: "Since dissolved salt particles are too small to be trapped by filters, heating the solution evaporates the water and leaves dry salt crystals behind.",
      te: "కరిగిన ఉప్పు అణువులు చాలా చిన్నవి కాబట్టి, నీటిని ఆవిరి చేయడం ద్వారా ఉప్పు స్ఫటికాలను పొందవచ్చు.",
      hi: "घुला हुआ नमक फिल्टर से नहीं रुकता, इसलिए पानी को गर्म करके उड़ा दिया जाता है और नमक बच जाता है।",
    },
  },
  {
    id: "q-mix-5",
    question: {
      en: "Does ordinary filtration remove dissolved salt or microscopic bacteria from water?",
      te: "సాధారణ వడపోత నీటిలో కరిగిన ఉప్పును లేదా సూక్ష్మక్రిములను తొలగిస్తుందా?",
      hi: "क्या साधारण फिल्टर पेपर से छानने पर घुला हुआ नमक या कीटाणु निकल जाते हैं?",
    },
    options: [
      {
        en: "No, dissolved particles and germs pass right through the filter pores",
        te: "లేదు, కరిగిన పదార్థాలు మరియు క్రిములు ఫిల్టర్ రంధ్రాల గుండా వెళ్లిపోతాయి",
        hi: "नहीं, घुले हुए कण और जीवाणु फिल्टर के छिद्रों से आसानी से निकल जाते हैं",
      },
      {
        en: "Yes, filter paper turns any dirty liquid into safe drinking water",
        te: "అవును, ఫిల్టర్ పేపర్ ఏ నీటినైనా తాగునీరుగా మారుస్తుంది",
        hi: "हाँ, फिल्टर पेपर किसी भी पानी को पीने लायक बना देता है",
      },
      {
        en: "It turns the water into gasoline",
        te: "ఇది నీటిని పెట్రోల్‌గా మారుస్తుంది",
        hi: "यह पानी को पेट्रोल बना देता है",
      },
    ],
    correctIndex: 0,
    explanation: {
      en: "Filtration only removes insoluble solid particles. Dissolved substances (like salt or sugar) and microscopic bacteria pass through the paper, so filtered water still needs sterilization before drinking!",
      te: "వడపోత కరగని పదార్థాలను మాత్రమే తొలగిస్తుంది. కరిగిన ఉప్పు మరియు సూక్ష్మజీవులు రంధ్రాల గుండా వెళతాయి కాబట్టి ఇది త్రాగడానికి సురక్షితం కాదు.",
      hi: "फिल्ट्रेशन केवल अघुलनशील कणों को हटाता है। घुला हुआ नमक और बैक्टीरिया छिद्रों से निकल जाते हैं, इसलिए यह पीने योग्य नहीं होता!",
    },
  },
];
