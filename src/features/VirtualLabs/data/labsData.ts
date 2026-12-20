import { LaboratoryInfo, Badge } from "../types";

export const LABORATORIES: LaboratoryInfo[] = [
  {
    id: "chemistry",
    name: { en: "Chemistry Lab", te: "రసాయన ప్రయోగశాల", hi: "रसायन विज्ञान प्रयोगशाला" },
    title: { en: "The Color & Matter Wonderlab", te: "రంగులు & పదార్ధాల అద్భుత శాల", hi: "रंग और पदार्थ की प्रयोगशाला" },
    subtitle: { en: "Mix solutions, watch effervescent reactions, and discover molecules!", te: "ద్రావణాలు కలపండి, బుడగలు చూడండి, అణువులను కనుగొనండి!", hi: "घोल मिलाएं, बुलबुले देखें और अणुओं की खोज करें!" },
    description: {
      en: "Step into our high-tech chemistry laboratory equipped with glowing flasks, test tubes, Bunsen burners, and vibrant reaction chambers.",
      te: "రంగురంగుల టెస్ట్ ట్యూబ్‌లు, బ్యూరెట్లు మరియు రసాయన రియాక్షన్‌లతో కూడిన ఆధునిక కెమిస్ట్రీ ల్యాబ్.",
      hi: "चमकदार फ्लास्क, टेस्ट ट्यूब और रोमांचक रासायनिक प्रतिक्रियाओं से लैस आधुनिक केमिस्ट्री लैब।"
    },
    themeColor: "#8b5cf6",
    accentColor: "#ec4899",
    glowColor: "#a855f7",
    icon: "FlaskConical",
    badgeTitle: { en: "Little Chemist", te: "చిన్న రసాయన శాస్త్రవేత్త", hi: "नन्हा केमिस्ट" },
    portalPosition: [-9, 0, -5],
    portalRotation: Math.PI / 6,
    experiments: [
      {
        id: "chem-color-mix",
        labCategory: "chemistry",
        title: { en: "Mix & Discover Magical Colors", te: "మాయా రంగుల మిశ్రమం", hi: "जादुई रंगों का मिश्रण" },
        tagline: { en: "Discover color chemistry and pigment blending with the 43-Color Palette!", te: "43 రంగుల పాలెట్‌తో రంగుల మిశ్రమం మరియు సైన్స్ నేర్చుకోండి!", hi: "43-रंग पैलेट के साथ रंग रसायन और वर्णक मिश्रण की खोज करें!" },
        description: {
          en: "Explore the science of color! Choose and pour vibrant liquid pigments from the 43-Color Palette into the glass beaker. Watch how colors blend seamlessly in a realistic laboratory simulation.",
          te: "43 రంగుల పాలెట్ నుండి రంగులను ఎంచుకుని గాజు బీకర్‌లో పోయండి. నిజమైన ప్రయోగశాల అనుకరణలో రంగులు ఎలా కలుస్తాయో చూడండి.",
          hi: "43-रंग पैलेट से रंगों का चयन करें और कांच के बीकर में डालें। यथार्थवादी प्रयोगशाला अनुकरण में देखें कि रंग कैसे मिश्रित होते हैं।"
        },
        minAgeLevel: "level1",
        difficulty: "beginner",
        estimatedMinutes: 5,
        badgeId: "badge-color-master",
        learningObjective: {
          en: "Understand subtractive color mixing and discover how primary, secondary, and tertiary colors combine.",
          te: "రంగుల మిశ్రమ సూత్రాలను మరియు ప్రాథమిక, ద్వితీయ రంగుల కలయికను అర్థం చేసుకోండి.",
          hi: "वर्णक मिश्रण के सिद्धांतों और प्राथमिक तथा द्वितीयक रंगों के संयोजन को समझें।"
        },
        scientificExplanation: {
          en: "Liquid pigments work through subtractive color mixing: each color absorbs (subtracts) specific wavelengths of light. When multiple pigments mix, only shared reflected wavelengths reach our eyes!",
          te: "ద్రవ రంగులు కాంతి తరంగాలను గ్రహించడం ద్వారా పనిచేస్తాయి. వివిధ రంగులు కలిసినప్పుడు అవి ప్రతిబింబించే కాంతి ఆధారంగా కొత్త రంగు కనిపిస్తుంది.",
          hi: "तरल वर्णक व्यवकलनीय रंग मिश्रण द्वारा काम करते हैं: प्रत्येक रंग प्रकाश की विशिष्ट तरंग दैर्ध्य को अवशोषित करता है। जब कई वर्णक मिलते हैं, तो केवल साझा परावर्तित तरंग दैर्ध्य हमें दिखाई देते हैं!"
        },
        realWorldApplication: {
          en: "Formulating paints, printing full-color books, cosmetics manufacturing, and food dye science all rely on exact pigment mixing chemistry!",
          te: "పెయింట్స్ తయారీ, పుస్తకాల ప్రింటింగ్ మరియు ఆహార రంగులలో ఈ రంగు సూత్రాలను ఉపయోగిస్తారు.",
          hi: "पेंट निर्माण, रंगीन छपाई, सौंदर्य प्रसाधन और खाद्य रंगों में इस रंग रसायन का उपयोग किया जाता है!"
        },
        equipment: [
          { id: "equipment-palette", name: { en: "43-Color Palette Tray", te: "43 రంగుల పాలెట్ ట్రే", hi: "43-रंग पैलेट ट्रे" }, icon: "Layers", color: "#8b5cf6", description: { en: "Full spectrum of curated scientific pigments", te: "పూర్తి రంగుల పాలెట్", hi: "पूर्ण रंग पैलेट" } },
          { id: "equipment-beaker", name: { en: "Borosilicate Glass Beaker (250ml)", te: "బోరోసిలికేట్ గాజు బీకర్", hi: "बोरोसिलिकेट ग्लास बीकर" }, icon: "FlaskConical", color: "#0ea5e9", description: { en: "Clear laboratory mixing beaker with flush graduation markings", te: "కొలతలతో కూడిన గాజు బీకర్", hi: "कांच का बीकर" } },
          { id: "equipment-dropper", name: { en: "Precision Glass Pipette Dropper", te: "గాజు డ్రాపర్", hi: "ग्लास ड्रॉपर" }, icon: "Droplets", color: "#6366f1", description: { en: "Dispenses accurate liquid pigment drops into solvent", te: "ద్రవాన్ని పోసే డ్రాపర్", hi: "सटीक ड्रॉपर" } },
          { id: "equipment-water", name: { en: "Pure Distilled Water (Solvent)", te: "స్వచ్ఛమైన నీరు (ద్రావణి)", hi: "शुद्ध आसुत जल" }, icon: "Sparkles", color: "#38bdf8", description: { en: "Universal clear solvent for dissolution and color diffusion", te: "నీటి ద్రావణి", hi: "जल विलायक" } },
        ],
        steps: [
          { stepNumber: 1, title: { en: "Select First Color", te: "మొదటి రంగును ఎంచుకోండి", hi: "पहला रंग चुनें" }, instruction: { en: "Drag any color from the Color Palette into the beaker, or click it to pour.", te: "పాలెట్ నుండి ఒక రంగును బీకర్‌లోకి లాగండి లేదా పోయడానికి క్లిక్ చేయండి.", hi: "पैलेट से किसी भी रंग को बीकर में खींचें या डालने के लिए क्लिक करें।" } },
          { stepNumber: 2, title: { en: "Add Another Color to Mix", te: "రెండవ రంగును కలపండి", hi: "दूसरा रंग मिलाएं" }, instruction: { en: "Choose another color to combine and watch how the two pigments blend into a brand new shade!", te: "మరొక రంగును కలిపి కొత్త రంగు ఎలా ఏర్పడుతుందో గమనించండి!", hi: "एक और रंग चुनें और देखें कि दोनों वर्णक मिलकर एक नया रंग कैसे बनाते हैं!" } },
          { stepNumber: 3, title: { en: "Observe Color Blending", te: "రంగుల మార్పును గమనించండి", hi: "रंग परिवर्तन देखें" }, instruction: { en: "Observe the resulting blended liquid. You can undo a drop or empty the beaker to test new recipes!", te: "ఏర్పడిన రంగును పరిశీలించండి. కొత్త రంగులను ప్రయత్నించడానికి బీకర్‌ను ఖాళీ చేయవచ్చు!", hi: "बने हुए रंग का निरीक्षण करें। नए रंगों का परीक्षण करने के लिए बीकर को खाली भी कर सकते हैं!" } },
        ],
        quiz: [
          {
            id: "q-chem-1",
            question: { en: "What color do you get when you mix Blue and Yellow pigments?", te: "నీలం మరియు పసుపు రంగులను కలిపితే ఏ రంగు వస్తుంది?", hi: "नीले और पीले रंग को मिलाने पर कौन सा रंग बनता है?" },
            options: [
              { en: "Green", te: "ఆకుపచ్చ", hi: "हरा" },
              { en: "Purple", te: "ఊదా", hi: "बैंगनी" },
              { en: "Orange", te: "నారింజ", hi: "नारंगी" },
            ],
            correctIndex: 0,
            explanation: { en: "Blue + Yellow makes Green! Yellow absorbs blue light, blue absorbs red light, so only green light is reflected.", te: "నీలం + పసుపు కలిపితే ఆకుపచ్చ రంగు ఏర్పడుతుంది!", hi: "नीला + पीला मिलकर हरा रंग बनता है!" }
          },
          {
            id: "q-chem-2",
            question: { en: "Which color is created by mixing Red and Blue pigments?", te: "ఎరుపు మరియు నీలం కలిపితే ఏ రంగు వస్తుంది?", hi: "लाल और नीले रंग को मिलाने पर कौन सा रंग बनता है?" },
            options: [
              { en: "Purple / Violet", te: "ఊదా రంగు", hi: "बैंगनी" },
              { en: "Brown", te: "గోధుమ", hi: "भूरा" },
              { en: "Yellow", te: "పసుపు", hi: "पीला" },
            ],
            correctIndex: 0,
            explanation: { en: "Red + Blue yields Purple / Violet!", te: "ఎరుపు మరియు నీలం కలిపితే ఊదా రంగు వస్తుంది!", hi: "लाल और नीला मिलकर बैंगनी रंग बनता है!" }
          },
          {
            id: "q-chem-3",
            question: { en: "What is water called when it holds dissolved substances or pigments?", te: "రంగులను లేదా పదార్థాలను కరిగించుకునే నీటిని ఏమని పిలుస్తారు?", hi: "घुलनशील पदार्थों या वर्णकों को धारण करने वाले जल को क्या कहा जाता है?" },
            options: [
              { en: "Solvent", te: "ద్రావణి (Solvent)", hi: "विलायक (Solvent)" },
              { en: "Solute", te: "ద్రావితం (Solute)", hi: "विलेय (Solute)" },
              { en: "Gas", te: "వాయువు (Gas)", hi: "गैस (Gas)" },
            ],
            correctIndex: 0,
            explanation: { en: "Water is known as the universal solvent because it dissolves more substances than any other liquid!", te: "నీరు అత్యధిక పదార్థాలను కరిగించుకునే సామర్థ్యం ఉన్న ద్రావణి!", hi: "जल को सार्वभौमिक विलायक कहा जाता है क्योंकि यह अन्य तरल पदार्थों की तुलना में अधिक पदार्थों को घोलता है!" }
          }
        ],
        xpReward: 150,
        starsReward: 3,
      },
      {
        id: "chem-states-matter",
        labCategory: "chemistry",
        title: { en: "The Three States of Matter", te: "పదార్ధాల మూడు స్థితులు", hi: "पदार्थ की तीन अवस्थाएं" },
        tagline: { en: "Discover how solids, liquids and gases change!", te: "ఘన, ద్రవ మరియు వాయు స్థితులు ఎలా మారుతాయో కనుగొనండి!", hi: "ठोस, तरल और गैस कैसे बदलते हैं, यह जानें!" },
        description: {
          en: "Perform 5 interactive activities: melt ice cubes into water, freeze water in a laboratory chiller, evaporate water into vapor, condense steam on a cool surface, and explore microscopic molecular particles!",
          te: "5 ఇంటరాక్టివ్ ప్రయోగాలు: మంచును కరిగించడం, ఫ్రీజర్‌లో గడ్డకట్టించడం, బాష్పీభవనం, సాంద్రీకరణం మరియు పరమాణువుల కదలికలను పరిశీలించడం!",
          hi: "5 संवादात्मक गतिविधियां: बर्फ पिघलाना, फ्रीजर में जमाना, वाष्पीकरण, संघनन और सूक्ष्म आणविक कणों का अन्वेषण!"
        },
        minAgeLevel: "level1",
        difficulty: "beginner",
        estimatedMinutes: 12,
        badgeId: "badge-matter-master",
        learningObjective: { en: "Master Solid, Liquid, Gas, Melting, Freezing, Evaporation, and Condensation through physical 3D simulations.", te: "3D ప్రయోగాల ద్వారా ఘన, ద్రవ, వాయు మార్పులను నేర్చుకోండి.", hi: "3D सिमुलेशन के माध्यम से ठोस, तरल, गैस, पिघलने, जमने, वाष्पीकरण और संघनन को समझें।" },
        scientificExplanation: { en: "Matter transitions between Solid, Liquid, and Gas as thermal kinetic energy changes molecular vibrations and intermolecular bonds.", te: "ఉష్ణ శక్తి మారినప్పుడు అణువుల కంపనాలు మారి పదార్థం ఒక రూపం నుండి మరొక రూపంలోకి మారుతుంది.", hi: "तापीय ऊर्जा बदलने पर अणुओं के कंपन बदलते हैं और पदार्थ की अवस्था बदलती है।" },
        realWorldApplication: { en: "The global water cycle (rain, snow, ice glaciers, clouds, and oceans) is powered entirely by phase transitions!", te: "వర్షం, మేఘాలు, నదులు మరియు మంచు పర్వతాలు ఈ సూత్రంపైనే పనిచేస్తాయి!", hi: "वैश्विक जल चक्र (वर्षा, हिम, बादल और महासागर) इन्हीं अवस्था परिवर्तनों पर निर्भर करता है!" },
        equipment: [
          { id: "beaker", name: { en: "Borosilicate Beaker", te: "గాజు బీకర్", hi: "कांच का बीकर" }, icon: "FlaskConical", color: "#38bdf8", description: { en: "Graduated glassware", te: "కొలతలతో కూడిన గాజు పాత్ర", hi: "माप वाला कांच का पात्र" } },
          { id: "heating-plate", name: { en: "Laboratory Heating Plate", te: "హీటింగ్ ప్లేట్", hi: "प्रयोगशाला हीटिंग प्लेट" }, icon: "Flame", color: "#f97316", description: { en: "Precise thermal hotplate", te: "ఉష్ణోగ్రత నియంత్రణ ప్లేట్", hi: "तापमान नियंत्रक प्लेट" } },
          { id: "freezer", name: { en: "Rapid Chilling Unit", te: "ప్రయోగశాల ఫ్రీజర్", hi: "प्रयोगशाला फ्रीजर" }, icon: "Snowflake", color: "#0284c7", description: { en: "Sub-zero cooling chamber", te: "చల్లబరిచే గది", hi: "शीतलन कक्ष" } },
          { id: "thermometer", name: { en: "Digital Thermometer", te: "డిజిటల్ థర్మామీటర్", hi: "डिजिटल थर्मामीटर" }, icon: "Thermometer", color: "#06b6d4", description: { en: "Measures temperature in °C", te: "ఉష్ణోగ్రత కొలవండి", hi: "तापमान मापें" } }
        ],
        steps: [
          { stepNumber: 1, title: { en: "Activity 1: Melting Ice", te: "ప్రయోగం 1: మంచు కరగడం", hi: "गतिविधि 1: बर्फ पिघलना" }, instruction: { en: "Melt solid ice cubes into liquid water on the heating plate.", te: "మంచును వేడి చేసి నీరుగా మార్చండి.", hi: "हीटिंग प्लेट पर बर्फ को पिघलाकर पानी बनाएं।" } },
          { stepNumber: 2, title: { en: "Activity 2: Freezing Water", te: "ప్రయోగం 2: నీరు గడ్డకట్టడం", hi: "गतिविधि 2: पानी का जमना" }, instruction: { en: "Freeze liquid water into solid crystalline ice inside the freezer.", te: "ఫ్రీజర్‌లో నీటిని ఉంచి మంచుగా మార్చండి.", hi: "फ्रीजर में पानी को जमाकर बर्फ बनाएं।" } },
          { stepNumber: 3, title: { en: "Activity 3: Evaporation", te: "ప్రయోగం 3: బాష్పీభవనం", hi: "गतिविधि 3: वाष्पीकरण" }, instruction: { en: "Heat water to observe surface molecules escaping into vapor gas.", te: "నీటిని వేడి చేసి ఆవిరిగా మారడాన్ని చూడండి.", hi: "पानी को गर्म करके भाप बनते देखें।" } },
          { stepNumber: 4, title: { en: "Activity 4: Condensation", te: "ప్రయోగం 4: సాంద్రీకరణం", hi: "गतिविधि 4: संघनन" }, instruction: { en: "Cool warm water vapor to form liquid droplets on a glass surface.", te: "ఆవిరిని చల్లబరిచి నీటి బిందువులుగా మార్చండి.", hi: "भाप को ठंडा करके पानी की बूंदें बनाएं।" } },
          { stepNumber: 5, title: { en: "Activity 5: Particle Explorer", te: "ప్రయోగం 5: అణువుల పరిశీలన", hi: "गतिविधि 5: कण अन्वेषक" }, instruction: { en: "Inspect microscopic particle lattices in Solids, Liquids, and Gases.", te: "ఘన, ద్రవ, వాయువులలో అణువుల కదలికలను పరిశీలించండి.", hi: "ठोस, तरल और गैस में सूक्ष्म कणों की गति का अन्वेषण करें।" } }
        ],
        quiz: [
          {
            id: "q-matter-1",
            question: { en: "What are the three most common states of matter on Earth?", te: "భూమిపై అత్యంత సాధారణమైన మూడు పదార్థ స్థితులు ఏమిటి?", hi: "पृथ्वी पर पदार्थ की तीन सबसे सामान्य अवस्थाएं कौन सी हैं?" },
            options: [
              { en: "Solid, Liquid, and Gas", te: "ఘన, ద్రవ మరియు వాయువు", hi: "ठोस, द्रव और गैस" },
              { en: "Hot, Warm, and Cold", te: "వేడి, గోరువెచ్చని మరియు చల్లని", hi: "गर्म, गुनगुना और ठंडा" },
              { en: "Hard, Soft, and Smooth", te: "కఠినమైన, మృదువైన మరియు నునుపైన", hi: "कठोर, मुलायम और चिकना" },
            ],
            correctIndex: 0,
            explanation: { en: "Solid, Liquid, and Gas are the three primary states of matter!", te: "ఘన, ద్రవ మరియు వాయువు ప్రాథమిక స్థితులు.", hi: "ठोस, द्रव और गैस पदार्थ की तीन मुख्य अवस्थाएं हैं!" }
          },
          {
            id: "q-matter-2",
            question: { en: "What happens when solid ice is heated above 0°C?", te: "మంచును 0°C కంటే ఎక్కువ వేడి చేసినప్పుడు ఏమి జరుగుతుంది?", hi: "जब ठोस बर्फ को 0°C से ऊपर गर्म किया जाता है तो क्या होता है?" },
            options: [
              { en: "It turns into a rock", te: "రాయిలా మారుతుంది", hi: "यह पत्थर बन जाती है" },
              { en: "It melts into liquid water", te: "ద్రవ నీరుగా కరుగుతుంది", hi: "यह पिघलकर तरल पानी बन जाती है" },
              { en: "It instantly disappears", te: "వెంటనే మాయమవుతుంది", hi: "यह तुरंत गायब हो जाती है" },
            ],
            correctIndex: 1,
            explanation: { en: "Melting happens when ice gains thermal energy and changes into liquid water.", te: "మంచు వేడిని గ్రహించి ద్రవ నీరుగా కరుగుతుంది.", hi: "गर्मी पाकर बर्फ पिघलकर तरल पानी बन जाती है।" }
          },
          {
            id: "q-matter-3",
            question: { en: "At what temperature does liquid water freeze into solid ice?", te: "నీరు ఏ ఉష్ణోగ్రత వద్ద మంచుగా గడ్డకడుతుంది?", hi: "पानी किस तापमान पर जमकर बर्फ बनता है?" },
            options: [
              { en: "100° Celsius", te: "100° సెల్సియస్", hi: "100° सेल्सियस" },
              { en: "50° Celsius", te: "50° సెల్సియస్", hi: "50° सेल्सियस" },
              { en: "0° Celsius (32° Fahrenheit)", te: "0° సెల్సియస్ (32° ఫారెన్‌హీట్)", hi: "0° सेल्सियस (32° फ़ारेनहाइट)" },
            ],
            correctIndex: 2,
            explanation: { en: "Pure water freezes at 0°C at standard atmospheric pressure.", te: "నీరు 0°C వద్ద గడ్డకడుతుంది.", hi: "शुद्ध पानी 0°C पर जमता है।" }
          },
          {
            id: "q-matter-4",
            question: { en: "What is evaporation?", te: "బాష్పీభవనం అంటే ఏమిటి?", hi: "वाष्पीकरण क्या है?" },
            options: [
              { en: "A liquid turning into a solid", te: "ద్రవం ఘనంగా మారడం", hi: "तरल का ठोस में बदलना" },
              { en: "Surface molecules of a liquid gaining energy to become a gas", te: "ద్రవ అణువులు శక్తిని పొంది వాయువుగా మారడం", hi: "तरल की सतह के कणों का ऊर्जा पाकर गैस बनना" },
              { en: "Water turning into stone", te: "నీరు రాయిగా మారడం", hi: "पानी का पत्थर बनना" },
            ],
            correctIndex: 1,
            explanation: { en: "Evaporation is the transition of liquid surface molecules into gas.", te: "ద్రవం వాయువుగా మారే ప్రక్రియను బాష్పీభవనం అంటారు.", hi: "तरल का गैस में बदलना वाष्पीकरण कहलाता है।" }
          },
          {
            id: "q-matter-5",
            question: { en: "What happens when warm water vapor touches a cold glass surface?", te: "వేడి ఆవిరి చల్లని గాజును తాకినప్పుడు ఏమి జరుగుతుంది?", hi: "जब गर्म भाप ठंडी सतह से टकराती है तो क्या होता है?" },
            options: [
              { en: "It condenses into liquid water droplets", te: "సాంద్రీకరణం చెంది నీటి బిందువులుగా మారుతుంది", hi: "यह संघनित होकर पानी की बूंदें बन जाती है" },
              { en: "It turns into black smoke", te: "నల్లటి పొగగా మారుతుంది", hi: "काला धुआं बन जाती है" },
              { en: "It catches fire", te: "మంటలు చెలరేగుతాయి", hi: "आग लग जाती है" },
            ],
            correctIndex: 0,
            explanation: { en: "Condensation occurs when vapor cools and turns back into liquid droplets.", te: "ఆవిరి చల్లబడి నీటి బిందువులుగా మారడాన్ని సాంద్రీకరణం అంటారు.", hi: "भाप ठंडी होकर पानी की बूंदों में बदल जाती है (संघनन)।" }
          }
        ],
        xpReward: 160,
        starsReward: 3
      },
      {
        id: "chem-mixtures",
        labCategory: "chemistry",
        title: { en: "The Mystery of Mixtures", te: "మిశ్రమాల రహస్యం", hi: "मिश्रण का रहस्य" },
        tagline: { en: "Discover how scientists separate different materials!", te: "శాస్త్రవేత్తలు పదార్థాలను ఎలా వేరు చేస్తారో కనుగొనండి!", hi: "वैज्ञानिक पदार्थों को कैसे अलग करते हैं, यह जानें!" },
        description: {
          en: "Explore physical mixtures and master separation techniques! Sift stones with a mesh sieve, filter insoluble sand using laboratory filter paper, and recover dissolved salt crystals through evaporation.",
          te: "భౌతిక మిశ్రమాలను పరిశీలించండి మరియు విభజన పద్ధతులను నేర్చుకోండి! జల్లెడతో రాళ్లను, ఫిల్టర్ పేపర్‌తో ఇసుకను మరియు బాష్పీభవనం ద్వారా ఉప్పును వేరు చేయండి.",
          hi: "मिश्रणों का अन्वेषण करें और पृथक्करण तकनीकें सीखें! छलनी से पत्थरों को, फिल्टर पेपर से रेत को और वाष्पीकरण से नमक को अलग करें।"
        },
        minAgeLevel: "level1",
        difficulty: "beginner",
        estimatedMinutes: 12,
        badgeId: "badge-mixtures-master",
        learningObjective: { en: "Understand mixtures, soluble vs. insoluble materials, sieving, filtration, and evaporative recovery.", te: "మిశ్రమాలు, ద్రావణీయత, జల్లెడ, వడపోత మరియు బాష్పీభవనాన్ని అర్థం చేసుకోండి.", hi: "मिश्रण, घुलनशीलता, छानना और वाष्पीकरण को समझें।" },
        scientificExplanation: { en: "Mixtures combine substances physically without chemical bonds. Separation exploits differences in physical properties: particle size, solubility, and boiling point.", te: "మిశ్రమాలు భౌతికంగా మాత్రమే కలుస్తాయి. పరిమాణం, కరిగే గుణం, మరిగే స్థానాల ఆధారంగా వాటిని వేరు చేయవచ్చు.", hi: "मिश्रण में पदार्थ भौतिक रूप से मिलते हैं और उनके गुणों के आधार पर उन्हें अलग किया जा सकता है।" },
        realWorldApplication: { en: "Water treatment plants use filtration to clean river water, gold prospectors sieve gravel, and sea salt is harvested using evaporation ponds!", te: "నీటి శుద్ధి కేంద్రాలు వడపోతను, సముద్రపు ఉప్పు తయారీకి బాష్పీభవనాన్ని ఉపయోగిస్తారు!", hi: "जल शोधन में फिल्ट्रेशन और समुद्र से नमक बनाने में वाष्पीकरण का उपयोग होता है!" },
        equipment: [
          { id: "funnel-stand", name: { en: "Laboratory Funnel & Ring Stand", te: "గరాటు & స్టాండ్", hi: "फनल और रिंग स्टैंड" }, icon: "Filter", color: "#2563eb", description: { en: "Apparatus for filtration", te: "వడపోత పరికరం", hi: "छानने का उपकरण" } },
          { id: "sieve", name: { en: "Wire Mesh Sieve", te: "తీగ జల్లెడ", hi: "तार की छलनी" }, icon: "Grid", color: "#d97706", description: { en: "Sifts by particle size", te: "పరిమాణం ఆధారంగా వేరు చేస్తుంది", hi: "कणों के आकार से अलग करता है" } },
          { id: "evaporating-dish", name: { en: "Porcelain Evaporating Dish", te: "ఎవాపరేటింగ్ డిష్", hi: "वाष्पीकरण डिश" }, icon: "Flame", color: "#ea580c", description: { en: "Heated crucible bowl", te: "వేడి చేసే పింగాణీ గిన్నె", hi: "गर्म करने का पात्र" } },
          { id: "beaker", name: { en: "Borosilicate Beaker", te: "గాజు బీకర్", hi: "कांच का बीकर" }, icon: "FlaskConical", color: "#38bdf8", description: { en: "Glass mixing vessel", te: "గాజు పాత్ర", hi: "कांच का पात्र" } }
        ],
        steps: [
          { stepNumber: 1, title: { en: "The Mystery Mixture", te: "రహస్య మిశ్రమం", hi: "रहस्यमयी मिश्रण" }, instruction: { en: "Mix water, sand, and stones to observe an insoluble physical mixture.", te: "నీరు, ఇసుక మరియు రాళ్లను కలిపి మిశ్రమాన్ని గమనించండి.", hi: "पानी, रेत और पत्थर मिलाकर अघुलनशील मिश्रण देखें।" } },
          { stepNumber: 2, title: { en: "The Filtration Challenge", te: "వడపోత సవాలు", hi: "फिल्ट्रेशन की चुनौती" }, instruction: { en: "Use filter paper in a funnel to separate sand from water.", te: "ఫిల్టర్ పేపర్‌తో ఇసుకను నీటి నుండి వేరు చేయండి.", hi: "फिल्टर पेपर से रेत को पानी से अलग करें।" } },
          { stepNumber: 3, title: { en: "The Sieving Station", te: "జల్లెడ స్టేషన్", hi: "छलनी स्टेशन" }, instruction: { en: "Shake the wire mesh sieve to separate large stones from fine sand.", te: "జల్లెడను ఊపి రాళ్లను ఇసుక నుండి వేరు చేయండి.", hi: "छलनी को हिलाकर पत्थरों को रेत से अलग करें।" } },
          { stepNumber: 4, title: { en: "Recover Hidden Salt", te: "ఉప్పును వెలికితీయండి", hi: "छिपा हुआ नमक निकालें" }, instruction: { en: "Evaporate salt water to recover sparkling dry salt crystals.", te: "ఉప్పు నీటిని ఆవిరి చేసి ఉప్పు స్ఫటికాలను పొందండి.", hi: "नमक के पानी को उबालकर नमक के क्रिस्टल प्राप्त करें।" } }
        ],
        quiz: [
          {
            id: "q-mix-1",
            question: { en: "What is a mixture in science?", te: "శాస్త్రంలో మిశ్రమం అంటే ఏమిటి?", hi: "विज्ञान में मिश्रण क्या है?" },
            options: [
              { en: "Two or more substances combined physically without forming a new chemical", te: "రసాయన చర్య లేకుండా భౌతికంగా కలిసిన పదార్థాలు", hi: "दो या अधिक पदार्थ जो भौतिक रूप से मिले हों" },
              { en: "A single pure substance that cannot be broken down", te: "విడదీయలేని ఒకే స్వచ్ఛమైన పదార్థం", hi: "एक अकेला शुद्ध पदार्थ" },
              { en: "A material that is always hot and boiling", te: "ఎల్లప్పుడూ మరిగే పదార్థం", hi: "हमेशा उबलने वाला पदार्थ" }
            ],
            correctIndex: 0,
            explanation: { en: "A mixture consists of substances physically combined without chemical bonding.", te: "మిశ్రమంలో పదార్థాలు భౌతికంగా మాత్రమే కలుస్తాయి.", hi: "मिश्रण में पदार्थ भौतिक रूप से मिलते हैं और रासायनिक रूप से नहीं बंधते।" }
          },
          {
            id: "q-mix-2",
            question: { en: "Which method is best for separating insoluble sand from water?", te: "నీటి నుండి ఇసుకను వేరు చేయడానికి ఏ పద్ధతి ఉత్తమమైనది?", hi: "पानी से रेत को अलग करने के लिए कौन सी विधि सर्वोत्तम है?" },
            options: [
              { en: "Freezing it into ice", te: "మంచుగా గడ్డకట్టించడం", hi: "उसे जमाकर बर्फ बनाना" },
              { en: "Filtration using a funnel and filter paper", te: "గరాటు మరియు ఫిల్టర్ పేపర్‌తో వడపోత", hi: "फनल और फिल्टर पेपर से छानना" },
              { en: "Coloring it with dye", te: "రంగు వేయడం", hi: "रंग मिलाना" }
            ],
            correctIndex: 1,
            explanation: { en: "Filtration traps insoluble sand on the paper while letting clear water pass through.", te: "వడపోత ద్వారా ఇసుక కాగితంపై ఆగిపోతుంది, నీరు కిందకు వెళుతుంది.", hi: "फिल्ट्रेशन में रेत फिल्टर पेपर पर रुक जाती है और पानी छन जाता है।" }
          },
          {
            id: "q-mix-3",
            question: { en: "Which method easily separates large river stones from fine sand?", te: "సన్నని ఇసుక నుండి పెద్ద రాళ్లను వేరు చేయడానికి ఏ పద్ధతి పనిచేస్తుంది?", hi: "बारीक रेत से बड़े पत्थरों को अलग करने के लिए क्या काम आता है?" },
            options: [
              { en: "Sieving with a mesh grid", te: "జల్లెడ పట్టడం (Sieving)", hi: "जालीदार छलनी से छानना" },
              { en: "Evaporation using heat", te: "వేడి చేసి ఆవిరి చేయడం", hi: "वाष्पीकरण" },
              { en: "Stirring with a wooden spoon", te: "గరిటెతో కలపడం", hi: "चम्मच से हिलाना" }
            ],
            correctIndex: 0,
            explanation: { en: "Sieving separates solid particles based on size differences.", te: "జల్లెడ పరిమాణాల ఆధారంగా వేరు చేస్తుంది.", hi: "छलनी कणों के आकार के आधार पर उन्हें अलग करती है।" }
          },
          {
            id: "q-mix-4",
            question: { en: "How can you recover solid salt from a clear salt-water solution?", te: "ఉప్పు నీటి ద్రావణం నుండి ఉప్పును ఎలా పొందవచ్చు?", hi: "नमक के पानी के घोल से ठोस नमक कैसे प्राप्त किया जाता है?" },
            options: [
              { en: "Sieving it through a wire mesh", te: "తీగ జల్లెడతో జల్లించడం", hi: "तार की छलनी से" },
              { en: "Evaporation: heating the water until it turns into vapor", te: "బాష్పీభవనం: నీరు ఆవిరయ్యే వరకు వేడి చేయడం", hi: "वाष्पीकरण: पानी को भाप बनने तक गर्म करके" },
              { en: "Shaking the container very quickly", te: "పాత్రను వేగంగా ఊపడం", hi: "बर्तन को बहुत जोर से हिलाकर" }
            ],
            correctIndex: 1,
            explanation: { en: "Evaporation vaporizes water into gas, leaving solid salt crystals behind.", te: "బాష్పీభవనంలో నీరు ఆవిరైపోతుంది, ఉప్పు స్ఫటికాలు మిగిలిపోతాయి.", hi: "वाष्पीकरण में पानी उड़ जाता है और नमक के क्रिस्टल बच जाते हैं।" }
          },
          {
            id: "q-mix-5",
            question: { en: "Does ordinary filtration remove dissolved salt or microscopic bacteria from water?", te: "సాధారణ వడపోత నీటిలో కరిగిన ఉప్పును లేదా సూక్ష్మక్రిములను తొలగిస్తుందా?", hi: "क्या साधारण फिल्टर से छानने पर घुला नमक या कीटाणु निकल जाते हैं?" },
            options: [
              { en: "No, dissolved particles and germs pass right through the filter pores", te: "లేదు, కరిగిన పదార్థాలు మరియు క్రిములు రంధ్రాల గుండా వెళ్లిపోతాయి", hi: "नहीं, घुले कण और जीवाणु छिद्रों से निकल जाते हैं" },
              { en: "Yes, filter paper turns any dirty liquid into safe drinking water", te: "అవును, ఫిల్టర్ పేపర్ ఏ నీటినైనా తాగునీరుగా మారుస్తుంది", hi: "हाँ, फिल्टर पेपर किसी भी पानी को पीने लायक बना देता है" },
              { en: "It turns the water into gasoline", te: "ఇది పెట్రోల్‌గా మారుస్తుంది", hi: "यह पेट्रोल बना देता है" }
            ],
            correctIndex: 0,
            explanation: { en: "Filtration only removes insoluble particles; dissolved molecules and microbes pass through.", te: "వడపోత కరగని పదార్థాలను మాత్రమే తొలగిస్తుంది.", hi: "फिल्ट्रेशन केवल अघुलनशील कणों को हटाता है।" }
          }
        ],
        xpReward: 180,
        starsReward: 3
      },
      {
        id: "chem-reaction-volcano",
        labCategory: "chemistry",
        title: { en: "Volcano Reaction: Acid-Base Effervescence", te: "అగ్నిపర్వత రియాక్షన్: ఆమ్ల-క్షార బుడగలు", hi: "ज्वालामुखी विस्फोट: एसिड-बेस प्रतिक्रिया" },
        tagline: { en: "Combine Baking Soda and Vinegar to release Carbon Dioxide gas!", te: "బేకింగ్ సోడా మరియు వెనిగర్ కలిపి CO2 బుడగలు సృష్టించండి!", hi: "बेकिंग सोडा और सिरका मिलाकर CO2 गैस बनाएं!" },
        description: {
          en: "Simulate a foaming volcano! Mix sodium bicarbonate (baking soda) with acetic acid (vinegar) and watch dynamic 3D foam bubbles shoot upward.",
          te: "బేకింగ్ సోడాకు వెనిగర్ చేర్చి అగ్నిపర్వతంలా నురుగు వచ్చేలా చేయండి.",
          hi: "बेकिंग सोडा और सिरका मिलाकर ज्वालामुखी जैसा झागदार विस्फोट देखें।"
        },
        minAgeLevel: "level2",
        difficulty: "intermediate",
        estimatedMinutes: 7,
        badgeId: "badge-volcano-master",
        learningObjective: { en: "Discover how chemical reactions can produce gases, heat, and new compounds.", te: "రసాయన చర్యల ద్వారా వాయువులు ఎలా విడుదలవుతాయో తెలుసుకోండి.", hi: "जानें कि रासायनिक प्रतिक्रियाएं गैसें और नए यौगिक कैसे बनाती हैं।" },
        scientificExplanation: { en: "Baking soda (base) reacts with vinegar (acid) to form carbon dioxide gas (CO2), water (H2O), and sodium acetate. The expanding CO2 gas creates vigorous bubbling!", te: "బేకింగ్ సోడా మరియు వెనిగర్ కలిసి కార్బన్ డయాక్సైడ్ (CO2) వాయువును విడుదల చేస్తాయి.", hi: "बेकिंग सोडा और सिरका मिलकर कार्बन डाइऑक्साइड (CO2) गैस बनाते हैं जिससे झाग निकलता है!" },
        realWorldApplication: { en: "This reaction is used to make cakes fluffy and to power fun model rockets!", te: "ఈ సూత్రాన్ని కేకులు మెత్తగా ఉండడానికి మరియు రాకెట్ మోడల్స్‌లో ఉపయోగిస్తారు.", hi: "यह प्रतिक्रिया केक को फूलाने और बेकिंग में उपयोग की जाती है!" },
        equipment: [
          { id: "baking-soda", name: { en: "Sodium Bicarbonate", te: "బేకింగ్ సోడా", hi: "बेकिंग सोडा" }, icon: "Sparkles", color: "#f8fafc", description: { en: "White powder base", te: "తెల్లటి క్షార పొడి", hi: "सफेद पाउडर बेस" } },
          { id: "vinegar", name: { en: "Acetic Acid (Vinegar)", te: "వెనిగర్ (ఆమ్లం)", hi: "सिरका (एसिड)" }, icon: "FlaskRound", color: "#f59e0b", description: { en: "Acidic liquid", te: "ఆమ్ల ద్రవం", hi: "अम्लीय तरल" } }
        ],
        steps: [
          { stepNumber: 1, title: { en: "Add Baking Soda", te: "బేకింగ్ సోడా వేయండి", hi: "बेकिंग सोडा डालें" }, instruction: { en: "Scoop baking soda powder into the volcano chamber.", te: "అగ్నిపర్వత గదిలో బేకింగ్ సోడా పొడిని వేయండి.", hi: "ज्वालामुखी कक्ष में बेकिंग सोडा डालें।" } },
          { stepNumber: 2, title: { en: "Pour Vinegar", te: "వెనిగర్ పోయండి", hi: "सिरका डालें" }, instruction: { en: "Pour the vinegar in and trigger the chemical eruption!", te: "వెనిగర్ పోసి బుడగల విస్ఫోటనాన్ని చూడండి!", hi: "सिरका डालें और झागदार विस्फोट देखें!" } }
        ],
        quiz: [
          {
            id: "q-volcano-1",
            question: { en: "What gas produces the foam and bubbles in the volcano reaction?", te: "ఈ చర్యలో నురుగు మరియు బుడగలను ఏ వాయువు ఉత్పత్తి చేస్తుంది?", hi: "ज्वालामुखी में झाग और बुलबुले कौन सी गैस बनाती है?" },
            options: [
              { en: "Carbon Dioxide (CO2)", te: "కార్బన్ డయాక్సైడ్ (CO2)", hi: "कार्बन डाइऑक्साइड (CO2)" },
              { en: "Oxygen (O2)", te: "ఆక్సిజన్", hi: "ऑक्सीजन" },
              { en: "Helium (He)", te: "హీలియం", hi: "हीलियम" }
            ],
            correctIndex: 0,
            explanation: { en: "Carbon dioxide gas expands rapidly, trapping bubbles in the liquid to create foaming lava!", te: "కార్బన్ డయాక్సైడ్ వాయువు నురుగును సృష్టిస్తుంది!", hi: "कार्बन डाइऑक्साइड गैस तेजी से फैलती है और झाग बनाती है!" }
          }
        ],
        xpReward: 200,
        starsReward: 3
      },
      {
        id: "chem-acids-bases",
        labCategory: "chemistry",
        title: { en: "Acids, Bases & pH Rainbow", te: "ఆమ్లాలు, క్షారాలు & pH ఇంద్రధనుస్సు", hi: "अम्ल, क्षार और pH पैमाना" },
        tagline: { en: "Test everyday substances on the 1 to 14 pH scale!", te: "pH స్కేల్ పై వివిధ పదార్ధాల ఆమ్లత్వాన్ని కొలవండి!", hi: "1 से 14 pH पैमाने पर पदार्थों का परीक्षण करें!" },
        description: {
          en: "Use universal indicator to test lemon juice, pure water, soap, and baking soda. Watch test tubes turn from red (acidic) to green (neutral) to purple (basic).",
          te: "నిమ్మరసం, నీరు, సబ్బు మరియు ఇతర పదార్ధాల pH స్థాయిలను రంగు సూచిక ద్వారా పరీక్షించండి.",
          hi: "नींबू के रस, पानी और साबुन के pH स्तर का परीक्षण करें और रंगों को बदलते देखें।"
        },
        minAgeLevel: "level2",
        difficulty: "intermediate",
        estimatedMinutes: 8,
        badgeId: "badge-ph-master",
        learningObjective: { en: "Understand the pH scale from 0 to 14 (acidic, neutral, basic).", te: "0 నుండి 14 వరకు pH స్కేల్‌ను అర్థం చేసుకోండి.", hi: "0 से 14 तक pH पैमाने को समझें।" },
        scientificExplanation: { en: "pH measures hydrogen ion (H+) concentration. pH < 7 is acidic (sour), pH = 7 is neutral, and pH > 7 is basic/alkaline (slippery).", te: "pH అనేది హైడ్రోజన్ అయాన్ల సాంద్రతను కొలుస్తుంది. 7 కంటే తక్కువ ఆమ్లం, 7 తటస్థం, 7 కంటే ఎక్కువ క్షారం.", hi: "pH हाइड्रोजन आयन सांद्रता मापता है। 7 से कम अम्लीय और 7 से अधिक क्षारीय होता है।" },
        realWorldApplication: { en: "Soil pH determines what plants can grow, and swimming pools need balanced pH for safe swimming!", te: "మట్టి pH మొక్కల పెరుగుదలకు మరియు ఈత కొలను నీటి స్వచ్ఛతకు చాలా ముఖ్యం.", hi: "मिट्टी का pH पौधों की वृद्धि के लिए बहुत महत्वपूर्ण है!" },
        equipment: [
          { id: "lemon", name: { en: "Lemon Juice (pH 2)", te: "నిమ్మరసం", hi: "नींबू का रस" }, icon: "Citrus", color: "#ef4444", description: { en: "Strong Acid", te: "బలమైన ఆమ్లం", hi: "अम्लीय" } },
          { id: "water", name: { en: "Pure Water (pH 7)", te: "స్వచ్ఛమైన నీరు", hi: "शुद्ध पानी" }, icon: "Droplet", color: "#10b981", description: { en: "Neutral", te: "తటస్థం", hi: "तटस्थ" } },
          { id: "soap", name: { en: "Soap Solution (pH 10)", te: "సబ్బు నీరు", hi: "साबुन का घोल" }, icon: "Shield", color: "#8b5cf6", description: { en: "Basic / Alkaline", te: "క్షారం", hi: "क्षारीय" } }
        ],
        steps: [
          { stepNumber: 1, title: { en: "Dip Indicator Strip", te: "సూచిక పట్టీని ముంచండి", hi: "संकेतक पट्टी डुबोएं" }, instruction: { en: "Dip litmus paper into lemon juice to observe red color (Acidic).", te: "నిమ్మరసంలో లిట్మస్ పేపర్‌ను ముంచి ఎరుపు రంగును చూడండి.", hi: "नींबू के रस में लिटमस पेपर डुबोएं और लाल रंग देखें।" } },
          { stepNumber: 2, title: { en: "Test Neutral Water", te: "నీటిని పరీక్షించండి", hi: "पानी का परीक्षण करें" }, instruction: { en: "Test pure water to see a balanced green color (Neutral pH 7).", te: "నీటిని పరీక్షించి ఆకుపచ్చ రంగు (pH 7) చూడండి.", hi: "शुद्ध पानी का परीक्षण करें और हरा रंग (pH 7) देखें।" } },
          { stepNumber: 3, title: { en: "Test Soap Solution", te: "సబ్బును పరీక్షించండి", hi: "साबुन का परीक्षण करें" }, instruction: { en: "Test soapy water to see a rich purple/blue hue (Basic pH > 7).", te: "సబ్బు నీటిని పరీక్షించి ఊదా రంగును చూడండి.", hi: "साबुन के पानी का परीक्षण करें और बैंगनी रंग देखें।" } }
        ],
        quiz: [
          {
            id: "q-ph-1",
            question: { en: "What is the pH of pure neutral water?", te: "స్వచ్ఛమైన నీటి pH విలువ ఎంత?", hi: "शुद्ध पानी का pH मान कितना होता है?" },
            options: [
              { en: "pH 7", te: "pH 7", hi: "pH 7" },
              { en: "pH 1", te: "pH 1", hi: "pH 1" },
              { en: "pH 14", te: "pH 14", hi: "pH 14" }
            ],
            correctIndex: 0,
            explanation: { en: "Pure water has a neutral pH of exactly 7!", te: "స్వచ్ఛమైన నీటి pH విలువ 7!", hi: "शुद्ध पानी का pH मान 7 होता है!" }
          }
        ],
        xpReward: 220,
        starsReward: 3
      },
      {
        id: "chem-density-tower",
        labCategory: "chemistry",
        title: { en: "Density Discovery: Floating and Sinking", te: "సాంద్రత ఆవిష్కరణ: తేలడం మరియు మునగడం", hi: "घनत्व खोज: तैरना और डूबना" },
        tagline: { en: "Discover buoyancy physics, measure mass and volume, and stack honey, water, and oil!", te: "ప్లవన సూత్రాలను పరిశీలించండి, ద్రవ్యరాశి మరియు ఘనపరిమాణాన్ని కొలవండి!", hi: "उत्प्लावन बल, द्रव्यमान और आयतन मापें और 3 तरल परतें बनाएं!" },
        description: {
          en: "Explore density by dropping objects into water, calculating Density = Mass ÷ Volume with digital scale and water displacement, and layering honey, water, and oil in a graduated cylinder.",
          te: "వస్తువులను నీటిలో వేసి సాంద్రతను లెక్కించండి మరియు తేనె, నీరు, నూనెలతో 3 పొరల సాంద్రత స్తంభాన్ని నిర్మించండి.",
          hi: "पानी में वस्तुएं डालकर देखें, तराजू व जल विस्थापन से घनत्व निकालें और शहद, पानी व तेल की 3 परतें बनाएं।"
        },
        minAgeLevel: "level2",
        difficulty: "beginner",
        estimatedMinutes: 12,
        badgeId: "badge-density-master",
        learningObjective: { en: "Understand that density (Mass ÷ Volume) governs floating and sinking, and denser liquids settle beneath lighter liquids.", te: "సాంద్రత (ద్రవ్యరాశి ÷ ఘనపరిమాణం) తేలడాన్ని నిర్ణయిస్తుందని తెలుసుకోండి.", hi: "समझें कि घनत्व तय करता है कि क्या तैरेगा या डूबेगा, और भारी तरल नीचे बैठते हैं।" },
        scientificExplanation: { en: "Density = Mass ÷ Volume. Objects with density < 1.00 g/cm³ float with an exact submerged fraction equal to their relative density! Honey (1.42 g/cm³) sinks below water (1.00 g/cm³), and oil (0.92 g/cm³) floats on top.", te: "సాంద్రత = ద్రవ్యరాశి / ఘనపరిమాణం. నీటి కంటే తక్కువ సాంద్రత గలవి తేలుతాయి. తేనె అడుగున, నీరు మధ్యలో, నూనె పైన ఉంటాయి.", hi: "घनत्व = द्रव्यमान / आयतन। 1.00 g/cm³ से कम घनत्व वाली वस्तुएं तैरती हैं! शहद नीचे, पानी बीच में और तेल सबसे ऊपर तैरता है।" },
        realWorldApplication: { en: "Hot air balloons float in cooler air, and giant metal ships float on ocean water due to density!", te: "భారీ ఓడలు సముద్రంలో తేలడానికి మరియు హాట్ ఎయిర్ బెలూన్లు ఎగరడానికి సాంద్రత సూత్రమే కారణం!", hi: "जहाज पानी पर तैरते हैं और गर्म हवा के गुब्बारे घनत्व के कारण उड़ते हैं!" },
        equipment: [
          { id: "honey", name: { en: "Golden Honey (1.42 g/cm³)", te: "తేనె", hi: "शहद" }, icon: "Amber", color: "#b45309", description: { en: "High density", te: "అధిక సాంద్రత", hi: "उच्च घनत्व" } },
          { id: "dish-soap", name: { en: "Dish Soap (1.06 g/cm³)", te: "సబ్బు ద్రవం", hi: "डिश सोप" }, icon: "Sparkles", color: "#10b981", description: { en: "Medium density", te: "మధ్యస్థ సాంద్రత", hi: "मध्यम घनत्व" } },
          { id: "water-blue", name: { en: "Colored Water (1.00 g/cm³)", te: "రంగు నీరు", hi: "रंगीन पानी" }, icon: "Droplet", color: "#3b82f6", description: { en: "Standard density", te: "సాధారణ సాంద్రత", hi: "मानक घनत्व" } },
          { id: "oil", name: { en: "Vegetable Oil (0.92 g/cm³)", te: "నూనె", hi: "वनस्पति तेल" }, icon: "Sun", color: "#facc15", description: { en: "Low density", te: "తక్కువ సాంద్రత", hi: "कम घनत्व" } }
        ],
        steps: [
          { stepNumber: 1, title: { en: "Pour Honey First", te: "మొదట తేనె పోయండి", hi: "पहले शहद डालें" }, instruction: { en: "Pour dense honey into the base of the cylinder.", te: "సిలిండర్ అడుగున తేనె పోయండి.", hi: "सिलेंडर के तल में शहद डालें।" } },
          { stepNumber: 2, title: { en: "Gently Add Soap & Water", te: "సబ్బు మరియు నీరు కలపండి", hi: "साबुन और पानी डालें" }, instruction: { en: "Carefully drizzle dish soap, then blue water down the side.", te: "గోడ పక్కగా నెమ్మదిగా సబ్బు ద్రవం మరియు నీరు పోయండి.", hi: "किनारे से धीरे-धीरे साबुन और पानी डालें।" } },
          { stepNumber: 3, title: { en: "Top with Vegetable Oil", te: "పైన నూనె పోయండి", hi: "ऊपर तेल डालें" }, instruction: { en: "Pour vegetable oil on top and watch it float serenely at the summit!", te: "అందరి కంటే పైన నూనె తేలడాన్ని గమనించండి!", hi: "ऊपर तेल डालें और देखें कि यह सबसे ऊपर तैरता है!" } }
        ],
        quiz: [
          {
            id: "q-density-1",
            question: { en: "Why does vegetable oil float above water in the density tower?", te: "సాంద్రత స్తంభంలో నూనె నీటిపై ఎందుకు తేలుతుంది?", hi: "घनत्व टॉवर में तेल पानी के ऊपर क्यों तैरता है?" },
            options: [
              { en: "Oil is less dense than water", te: "నూనె సాంద్రత నీటి కంటే తక్కువ", hi: "तेल का घनत्व पानी से कम है" },
              { en: "Oil is heavier than water", te: "నూనె బరువైనది", hi: "तेल पानी से भारी है" },
              { en: "Oil has magnetic powers", te: "నూనెకు అయస్కాంత శక్తి ఉంది", hi: "तेल में चुंबकीय शक्ति होती है" }
            ],
            correctIndex: 0,
            explanation: { en: "Oil has a density of ~0.92 g/cm³ which is less than water's 1.00 g/cm³, so buoyancy pushes it to the top!", te: "నూనె సాంద్రత తక్కువగా ఉండడం వల్ల అది నీటిపై తేలుతుంది!", hi: "तेल का घनत्व पानी से कम होने के कारण यह ऊपर तैरता है!" }
          }
        ],
        xpReward: 200,
        starsReward: 3
      }
    ]
  },
  {
    id: "physics",
    name: { en: "Physics Lab", te: "భౌతిక శాస్త్ర ప్రయోగశాల", hi: "भौतिक विज्ञान प्रयोगशाला" },
    title: { en: "Forces, Circuits & Energy Playground", te: "శక్తులు, విద్యుత్ & తరంగాల ప్రపంచం", hi: "बल, विद्युत और ऊर्जा की दुनिया" },
    subtitle: { en: "Bend light with prisms, assemble live electric circuits, and drop objects in vacuum!", te: "పట్టకాలతో కాంతిని విడగొట్టండి, విద్యుత్ వలయాలను నిర్మించండి!", hi: "प्रिज्म से प्रकाश को मोड़ें और बिजली के सर्किट बनाएं!" },
    description: {
      en: "Experience the fundamental laws of motion, electricity, magnetism, and wave physics through interactive 3D rigs.",
      te: "గురుత్వాకర్షణ, విద్యుత్ వలయాలు మరియు అయస్కాంత శక్తులను అన్వేషించండి.",
      hi: "गुरुत्वाकर्षण, बिजली के सर्किट और प्रकाश तरंगों के नियमों का अनुभव करें।"
    },
    themeColor: "#0ea5e9",
    accentColor: "#38bdf8",
    glowColor: "#0284c7",
    icon: "Atom",
    badgeTitle: { en: "Physics Explorer", te: "భౌతిక శాస్త్ర అన్వేషకుడు", hi: "भौतिकी खोजकर्ता" },
    portalPosition: [-4.5, 0, -9],
    portalRotation: Math.PI / 12,
    experiments: [
      {
        id: "phys-circuit-builder",
        labCategory: "physics",
        title: { en: "Build an Electric Circuit: Power the Bulb", te: "విద్యుత్ వలయం నిర్మించండి: బల్బును వెలిగించండి", hi: "इलेक्ट्रिक सर्किट बनाएं: बल्ब जलाएं" },
        tagline: { en: "Connect battery, switch, and wire to ignite the glowing filament!", te: "బ్యాటరీ, స్విచ్ మరియు తీగను కలిపి బల్బును వెలిగించండి!", hi: "बैटरी, स्विच और तार जोड़कर बल्ब जलाएं!" },
        description: {
          en: "Drag battery cells, conductive wires, and a knife switch into the circuit loop. Close the switch to watch electrons flow and light up the 3D incandescent bulb!",
          te: "బ్యాటరీ, స్విచ్ మరియు వైర్‌లను సరిగ్గా కలిపి బల్బు వెలిగేలా విద్యుత్ ప్రవాహాన్ని పూర్తి చేయండి.",
          hi: "बैटरी, स्विच और तारों को जोड़कर सर्किट पूरा करें और बल्ब को रोशन करें।"
        },
        minAgeLevel: "level1",
        difficulty: "beginner",
        estimatedMinutes: 6,
        badgeId: "badge-circuit-master",
        learningObjective: { en: "Understand that electric current requires a complete unbroken circuit loop to flow.", te: "విద్యుత్ ప్రవహించడానికి మూసివున్న వలయం అవసరమని తెలుసుకోండి.", hi: "समझें कि बिजली के प्रवाह के लिए एक पूर्ण सर्किट की आवश्यकता होती है।" },
        scientificExplanation: { en: "Electrons flow from the negative battery terminal, through the conductor wire, heat up the tungsten filament in the bulb, and return to the positive terminal.", te: "ఎలక్ట్రాన్లు బ్యాటరీ నుండి బయలుదేరి బల్బ్ ఫిలమెంట్ గుండా ప్రవహిస్తూ వెలుగునిస్తాయి.", hi: "इलेक्ट्रॉन बैटरी से निकलकर तार और बल्ब के फिलामेंट से होकर बहते हैं।" },
        realWorldApplication: { en: "Flashlights, home lighting, smartphones, and electric cars all depend on electric circuits!", te: "ఇళ్లలోని లైట్లు, స్మార్ట్‌ఫోన్లు మరియు ఎలక్ట్రిక్ కార్లు ఈ సర్క్యూట్ల పైనే పనిచేస్తాయి.", hi: "टॉर्च, घरेलू बिजली और स्मार्टफोन सभी इलेक्ट्रिक सर्किट पर निर्भर हैं!" },
        equipment: [
          { id: "battery-9v", name: { en: "9V Battery", te: "9V బ్యాటరీ", hi: "9V बैटरी" }, icon: "BatteryCharging", color: "#eab308", description: { en: "Energy source", te: "విద్యుత్ మూలం", hi: "ऊर्जा स्रोत" } },
          { id: "switch", name: { en: "Knife Switch", te: "స్విచ్", hi: "चाकू स्विच" }, icon: "ToggleLeft", color: "#94a3b8", description: { en: "Opens/closes loop", te: "వలయాన్ని నియంత్రిస్తుంది", hi: "सर्किट ऑन/ऑफ" } },
          { id: "lightbulb", name: { en: "Incandescent Bulb", te: "బల్బు", hi: "बिजली का बल्ब" }, icon: "Lightbulb", color: "#f59e0b", description: { en: "Emits light", te: "వెలుగునిస్తుంది", hi: "रोशनी देता है" } },
          { id: "wire", name: { en: "Copper Wire", te: "రాగి తీగ", hi: "तांबे का तार" }, icon: "Cable", color: "#ea580c", description: { en: "Electrical conductor", te: "విద్యుత్ వాహకం", hi: "विद्युत संवाहक" } }
        ],
        steps: [
          { stepNumber: 1, title: { en: "Place Battery & Bulb", te: "బ్యాటరీ మరియు బల్బ్ ఉంచండి", hi: "बैटरी और बल्ब रखें" }, instruction: { en: "Position the 9V battery and the bulb socket onto the breadboard.", te: "బోర్డుపై బ్యాటరీ మరియు బల్బును అమర్చండి.", hi: "ब्रेडबोर्ड पर 9V बैटरी और बल्ब लगाएं।" } },
          { stepNumber: 2, title: { en: "Connect Copper Wires", te: "రాగి తీగలను కలపండి", hi: "तांबे के तार जोड़ें" }, instruction: { en: "Connect the battery terminal to the switch, and switch to the light bulb.", te: "బ్యాటరీ నుండి స్విచ్‌కు, స్విచ్ నుండి బల్బుకు తీగను కలపండి.", hi: "बैटरी को स्विच से और स्विच को बल्ब से जोड़ें।" } },
          { stepNumber: 3, title: { en: "Toggle Knife Switch Closed", te: "స్విచ్ ఆన్ చేయండి", hi: "स्विच चालू करें" }, instruction: { en: "Close the switch to complete the loop and see the bulb radiate bright light!", te: "స్విచ్ నొక్కగానే బల్బ్ వెలుగుతుంది!", hi: "स्विच बंद करें और बल्ब को चमकते हुए देखें!" } }
        ],
        quiz: [
          {
            id: "q-phys-1",
            question: { en: "What happens when an electric circuit has a gap or broken wire?", te: "విద్యుత్ వలయంలో తీగ తెగిపోతే ఏమవుతుంది?", hi: "यदि सर्किट बीच में से टूट जाए तो क्या होगा?" },
            options: [
              { en: "Electricity stops flowing and the bulb turns off", te: "విద్యుత్ ప్రవాహం ఆగిపోయి బల్బ్ ఆరిపోతుంది", hi: "बिजली बंद हो जाएगी और बल्ब बुझ जाएगा" },
              { en: "The bulb gets twice as bright", te: "బల్బ్ ఇంకా ఎక్కువ వెలుగుతుంది", hi: "बल्ब और तेज चमकेगा" },
              { en: "The battery catches fire immediately", te: "బ్యాటరీ కాలిపోతుంది", hi: "बैटरी में तुरंत आग लग जाएगी" }
            ],
            correctIndex: 0,
            explanation: { en: "An open circuit breaks the loop, preventing electrons from flowing!", te: "వలయం తెగిపోతే ఎలక్ట్రాన్లు ప్రవహించలేవు!", hi: "खुले सर्किट में इलेक्ट्रॉन नहीं बह सकते, इसलिए बल्ब बंद हो जाता है!" }
          }
        ],
        xpReward: 200,
        starsReward: 3
      },
      {
        id: "phys-gravity-drop",
        labCategory: "physics",
        title: { en: "Gravity & Falling Objects: Feather vs Bowling Ball", te: "గురుత్వాకర్షణ: ఈక vs బరువైన బంతి", hi: "गुरुत्वाकर्षण: पंख बनाम भारी गेंद" },
        tagline: { en: "Drop items in regular air vs vacuum to test Galileo's law!", te: "గాలిలో మరియు శూన్యంలో వస్తువులను జారవిడిచి చూడండి!", hi: "हवा और निर्वात में वस्तुओं को गिराकर गैलीलियो का नियम देखें!" },
        description: {
          en: "Drop a feather and a 5kg bowling ball from a 10-meter tower. Watch air resistance slow the feather in normal atmosphere, then evacuate air to see them hit the ground at the exact same instant!",
          te: "10 మీటర్ల ఎత్తు నుండి ఒక ఈకను, ఒక బంతిని జారవిడవండి. గాలి నిరోధకత మరియు శూన్యంలో గురుత్వాకర్షణను పరీక్షించండి.",
          hi: "10 मीटर की ऊंचाई से पंख और भारी गेंद गिराएं। हवा और वैक्यूम (निर्वात) में उनके गिरने की गति देखें।"
        },
        minAgeLevel: "level2",
        difficulty: "intermediate",
        estimatedMinutes: 6,
        badgeId: "badge-gravity-master",
        learningObjective: { en: "Learn that gravity accelerates all masses equally in the absence of air resistance.", te: "గాలి లేనప్పుడు అన్ని వస్తువులు ఒకే వేగంతో క్రిందికి పడతాయని తెలుసుకోండి.", hi: "जानें कि हवा के बिना सभी वस्तुएं समान गति से नीचे गिरती हैं।" },
        scientificExplanation: { en: "Earth's gravitational acceleration is g = 9.8 m/s² for all masses. In air, air drag depends on surface area. In a vacuum, drag is 0, so both accelerate identically!", te: "భూమి గురుత్వాకర్షణ త్వరణం 9.8 m/s². శూన్యంలో అన్ని వస్తువులు ఒకే సమయంలో కిందపడతాయి.", hi: "गुरुत्वाकर्षण सभी वस्तुओं पर समान त्वरण (9.8 m/s²) लगाता है। निर्वात में दोनों एक साथ गिरेंगे!" },
        realWorldApplication: { en: "Parachutes rely on air resistance to slow skydivers safely down to Earth!", te: "పారాచూట్లు గాలి నిరోధకత ఆధారంగా నెమ్మదిగా నేలను చేరుతాయి.", hi: "पैराशूट इसी हवा के प्रतिरोध का उपयोग करके सुरक्षित उतरते हैं!" },
        equipment: [
          { id: "feather", name: { en: "Light Feather (0.005 kg)", te: "తేలికైన ఈక", hi: "हल्का पंख" }, icon: "Feather", color: "#f43f5e", description: { en: "High surface area", te: "ఎక్కువ ఉపరితల వైశాల్యం", hi: "अधिक हवा प्रतिरोध" } },
          { id: "ball", name: { en: "Bowling Ball (5.0 kg)", te: "బౌలింగ్ బంతి", hi: "भारी गेंद" }, icon: "Circle", color: "#334155", description: { en: "Heavy dense mass", te: "బరువైన గోళం", hi: "भारी वस्तु" } },
          { id: "vacuum-pump", name: { en: "Vacuum Pump Chamber", te: "శూన్య పంపు గది", hi: "वैक्यूम चैंबर" }, icon: "Gauge", color: "#06b6d4", description: { en: "Removes all air", te: "గాలిని తొలగిస్తుంది", hi: "हवा बाहर निकालता है" } }
        ],
        steps: [
          { stepNumber: 1, title: { en: "Drop in Air (Earth Atmosphere)", te: "గాలిలో జారవిడవండి", hi: "हवा में गिराएं" }, instruction: { en: "Drop both objects in standard air. Notice the ball hits first because the feather floats on air resistance.", te: "గాలిలో రెండింటినీ జారవిడవండి. బంతి త్వరగా పడుతుంది.", hi: "हवा में दोनों को गिराएं। गेंद पहले गिरेगी क्योंकि पंख हवा में तैरता है।" } },
          { stepNumber: 2, title: { en: "Activate Vacuum Chamber", te: "శూన్య పంపు ఆన్ చేయండి", hi: "वैक्यूम पंप चालू करें" }, instruction: { en: "Pump out all atmospheric gas to create a 0-pressure vacuum chamber.", te: "గదిలోని గాలినంతటినీ శూన్య పంపు ద్వారా తొలగించండి.", hi: "चैंबर से सारी हवा बाहर निकालें।" } },
          { stepNumber: 3, title: { en: "Drop in Vacuum", te: "శూన్యంలో జారవిడవండి", hi: "निर्वात में गिराएं" }, instruction: { en: "Drop them again in vacuum — behold Galileo's discovery: they hit the pad in perfect sync!", te: "ఇప్పుడు రెండూ ఒకే క్షణంలో నేలను తాకుతాయి!", hi: "अब दोनों बिल्कुल एक साथ जमीन से टकराएंगे!" } }
        ],
        quiz: [
          {
            id: "q-grav-1",
            question: { en: "Who first proved that all objects fall at the same rate regardless of mass in a vacuum?", te: "శూన్యంలో అన్ని వస్తువులు ఒకే వేగంతో పడతాయని నిరూపించిన శాస్త్రవేత్త ఎవరు?", hi: "निर्वात में सभी वस्तुएं समान गति से गिरती हैं, यह किसने सिद्ध किया?" },
            options: [
              { en: "Galileo Galilei", te: "గెలీలియో గెలీలీ", hi: "गैलिलियो गैलीली" },
              { en: "Albert Einstein", te: "ఆల్బర్ట్ ఐన్‌స్టీన్", hi: "अल्बर्ट आइंस्टीन" },
              { en: "Alexander Graham Bell", te: "గ్రాహం బెల్", hi: "ग्राहम बेल" }
            ],
            correctIndex: 0,
            explanation: { en: "Galileo postulated this on the Leaning Tower of Pisa, and Apollo 15 astronauts demonstrated it on the Moon with a feather and hammer!", te: "గెలీలియో మరియు అపోలో 15 వ్యోమగాములు చంద్రునిపై దీనిని నిరూపించారు!", hi: "गैलिलियो ने यह खोज की थी और अपोलो 15 के अंतरिक्ष यात्रियों ने चंद्रमा पर इसे साबित किया था!" }
          }
        ],
        xpReward: 180,
        starsReward: 3
      },
      {
        id: "phys-magnetic-fields",
        labCategory: "physics",
        title: { en: "Magnetic Fields & Electromagnetism", te: "అయస్కాంత క్షేత్రాలు & ఆకర్షణ", hi: "चुंबकीय क्षेत्र और आकर्षण" },
        tagline: { en: "Explore North & South poles, field lines, and build a coil electromagnet!", te: "అయస్కాంత ధ్రువాలు మరియు ఇనుప రజను క్షేత్ర రేఖలను చూడండి!", hi: "उत्तर-दक्षिण ध्रुवों और चुंबकीय क्षेत्र रेखाओं को देखें!" },
        description: {
          en: "Sprinkle iron filings around bar magnets to reveal invisible magnetic field lines. Switch polarities to feel attraction (N-S) and repulsion (N-N), then turn on an electromagnet coil.",
          te: "అయస్కాంతాల ఉత్తర, దక్షిణ ధ్రువాల మధ్య ఆకర్షణ మరియు వికర్షణ శక్తులను గమనించండి.",
          hi: "चुंबक के उत्तर और दक्षिण ध्रुवों के आकर्षण और प्रतिकर्षण को चुंबकीय रेखाओं के साथ देखें।"
        },
        minAgeLevel: "level1",
        difficulty: "beginner",
        estimatedMinutes: 5,
        badgeId: "badge-magnet-master",
        learningObjective: { en: "Learn that opposite poles attract while like poles repel, creating magnetic fields.", te: "వ్యతిరేక ధ్రువాలు ఆకర్షించుకుంటాయి, ఒకే విధమైన ధ్రువాలు వికర్షించుకుంటాయి.", hi: "विपरीत ध्रुव आकर्षित करते हैं और समान ध्रुव प्रतिकर्षित करते हैं।" },
        scientificExplanation: { en: "Moving electrical charges generate magnetic dipole fields that exert Lorentz forces on ferromagnetic materials like iron, cobalt, and nickel.", te: "అయస్కాంతాలు ఇనుము వంటి లోహాలపై కనిపించని క్షేత్ర శక్తిని ప్రసరిస్తాయి.", hi: "चुंबकीय क्षेत्र रेखाएं उत्तरी ध्रुव से निकलकर दक्षिणी ध्रुव में प्रवेश करती हैं।" },
        realWorldApplication: { en: "MRI scanners in hospitals, Maglev bullet trains, and compasses all use magnetic fields!", te: "హాస్పిటల్స్‌లోని MRI స్కానర్లు మరియు బుల్లెట్ రైళ్లు అయస్కాంత సూత్రంపై పనిచేస్తాయి.", hi: "अस्पतालों में MRI मशीनें और बुलेट ट्रेनें चुंबकत्व पर चलती हैं!" },
        equipment: [
          { id: "bar-magnet-1", name: { en: "Bar Magnet (North/South)", te: "దండ అయస్కాంతం", hi: "छड़ चुंबक" }, icon: "Magnet", color: "#ef4444", description: { en: "Permanent magnet", te: "శాశ్వత అయస్కాంతం", hi: "स्थायी चुंबक" } },
          { id: "iron-filings", name: { en: "Iron Filings Dispenser", te: "ఇనుప రజను", hi: "लोहे का बुरादा" }, icon: "Sparkles", color: "#64748b", description: { en: "Reveals 3D flux lines", te: "అయస్కాంత రేఖలను చూపుతుంది", hi: "क्षेत्र रेखाएं दिखाता है" } }
        ],
        steps: [
          { stepNumber: 1, title: { en: "Place Magnet", te: "అయస్కాంతం ఉంచండి", hi: "चुंबक रखें" }, instruction: { en: "Place the red-blue bar magnet onto the experiment stage.", te: "వేదికపై అయస్కాంతాన్ని అమర్చండి.", hi: "मंच पर छड़ चुंबक रखें।" } },
          { stepNumber: 2, title: { en: "Sprinkle Iron Filings", te: "ఇనుప రజను చల్లండి", hi: "लोहे का बुरादा छिड़कें" }, instruction: { en: "Scatter iron particles to reveal the graceful curved 3D magnetic field loops.", te: "అయస్కాంత రేఖలను చూసేందుకు ఇనుప రజను చల్లండి.", hi: "चुंबकीय क्षेत्र रेखाओं को देखने के लिए लोहे का बुरादा छिड़कें।" } },
          { stepNumber: 3, title: { en: "Test Pole Interactions", te: "ధ్రువాలను పరీక్షించండి", hi: "ध्रुवों का परीक्षण करें" }, instruction: { en: "Bring North close to North to feel repulsion, then North to South to see snap attraction!", te: "ఒకే ధ్రువాలను దగ్గరకు తెచ్చి వికర్షణను, వేర్వేరు ధ్రువాల మధ్య ఆకర్షణను చూడండి!", hi: "समान ध्रुवों को पास लाकर प्रतिकर्षण और विपरीत ध्रुवों में आकर्षण देखें!" } }
        ],
        quiz: [
          {
            id: "q-mag-1",
            question: { en: "What happens when two North poles of two magnets are pushed together?", te: "రెండు అయస్కాంతాల ఉత్తర ధ్రువాలను దగ్గరకు తెస్తే ఏమవుతుంది?", hi: "जब दो चुंबकों के उत्तरी ध्रुवों को पास लाया जाता है तो क्या होता है?" },
            options: [
              { en: "They repel (push each other away)", te: "అవి ఒకదానికొకటి దూరంగా నెట్టుకుంటాయి (వికర్షణ)", hi: "वे एक दूसरे को दूर धकेलते हैं (प्रतिकर्षण)" },
              { en: "They stick together instantly", te: "అవి అతుక్కుంటాయి", hi: "वे तुरंत चिपक जाते हैं" },
              { en: "They turn into liquid metal", te: "అవి కరిగిపోతాయి", hi: "वे पिघल जाते हैं" }
            ],
            correctIndex: 0,
            explanation: { en: "Like poles (N-N or S-S) always repel; opposite poles (N-S) attract!", te: "ఒకే ధ్రువాలు వికర్షించుకుంటాయి, వ్యతిరేక ధ్రువాలు ఆకర్షించుకుంటాయి!", hi: "समान ध्रुव हमेशा एक-दूसरे को पीछे धकेलते हैं!" }
          }
        ],
        xpReward: 160,
        starsReward: 3
      },
      {
        id: "phys-light-optics",
        labCategory: "physics",
        title: { en: "Light & Optics: Prism Rainbow & Lenses", te: "కాంతి & పట్టకం: ఇంద్రధనుస్సు మరియు కటకాలు", hi: "प्रकाश और प्रिज्म: इंद्रधनुष और लेंस" },
        tagline: { en: "Split white light into a rainbow spectrum using triangular prisms!", te: "పట్టకం ద్వారా తెల్లటి కాంతిని 7 రంగులుగా విడగొట్టండి!", hi: "प्रिज्म से सफेद रोशनी को 7 रंगों में विभाजित करें!" },
        description: {
          en: "Fire an optical beam into a crystal glass prism. Watch white light refract and disperse into the 7 colors of the rainbow (ROYGBIV). Rotate convex and concave lenses to focus rays.",
          te: "గాజు పట్టకంపై తెల్లటి కాంతిని ప్రసరింపజేసి ఇంద్రధనుస్సు రంగులను చూడండి.",
          hi: "कांच के प्रिज्म पर सफेद रोशनी डालें और 7 रंगों (VIBGYOR) का इंद्रधनुष देखें।"
        },
        minAgeLevel: "level2",
        difficulty: "intermediate",
        estimatedMinutes: 6,
        badgeId: "badge-optics-master",
        learningObjective: { en: "Discover refraction and how white light is composed of multiple spectral wavelengths.", te: "వక్రీభవనం ద్వారా తెల్లని కాంతి ఏడు రంగులుగా ఎలా విడిపోతుందో తెలుసుకోండి.", hi: "अपवर्तन के नियम और सफेद रोशनी में छुपे 7 रंगों को समझें।" },
        scientificExplanation: { en: "Different wavelengths travel at different speeds inside glass. Shorter blue/violet wavelengths refract (bend) more sharply than longer red wavelengths, dispersing the beam!", te: "గాజులో వివిధ రంగుల వేగాలు వేర్వేరుగా ఉంటాయి, అందుకే రంగులు విడిపోతాయి.", hi: "अलग-अलग रंगों की तरंग दैर्ध्य कांच में अलग गति से मुड़ती है, जिससे स्पेक्ट्रम बनता है!" },
        realWorldApplication: { en: "Eyeglasses, camera lenses, telescopes, and microscopes all rely on optical refraction!", te: "కళ్లద్దాలు, కెమెరాలు మరియు టెలిస్కోపులు ఈ కటకాల పైనే పనిచేస్తాయి.", hi: "चश्मे, कैमरे और दूरबीन सभी प्रकाश के अपवर्तन पर काम करते हैं!" },
        equipment: [
          { id: "laser-white", name: { en: "White Light Ray Emitter", te: "తెల్లని కాంతి కిరణం", hi: "सफेद प्रकाश किरण" }, icon: "Sun", color: "#f8fafc", description: { en: "Pure white beam", te: "కాంతి జనకం", hi: "प्रकाश स्रोत" } },
          { id: "prism", name: { en: "Triangular Glass Prism", te: "గాజు పట్టకం", hi: "कांच का प्रिज्म" }, icon: "Triangle", color: "#38bdf8", description: { en: "Refracts & disperses", te: "కాంతిని విడగొడుతుంది", hi: "अपवर्तक प्रिज्म" } }
        ],
        steps: [
          { stepNumber: 1, title: { en: "Aim Light Beam", te: "కాంతిని గురిపెట్టండి", hi: "प्रकाश किरण लगाएं" }, instruction: { en: "Switch on the white beam emitter directed at the optical bench.", te: "కాంతి పుంజాన్ని ఆన్ చేయండి.", hi: "सफेद प्रकाश किरण को चालू करें।" } },
          { stepNumber: 2, title: { en: "Insert Triangular Prism", te: "పట్టకాన్ని ఉంచండి", hi: "प्रिज्म रखें" }, instruction: { en: "Slide the triangular glass prism directly into the ray path.", te: "కాంతి మార్గంలో గాజు పట్టకాన్ని ఉంచండి.", hi: "किरण के मार्ग में प्रिज्म रखें।" } },
          { stepNumber: 3, title: { en: "Behold Rainbow Dispersion", te: "ఇంద్రధనుస్సును చూడండి", hi: "इंद्रधनुष देखें" }, instruction: { en: "Observe Red, Orange, Yellow, Green, Blue, Indigo, and Violet split cleanly across the projection screen!", te: "తెరపై స్పష్టంగా కనిపించే ఏడు రంగుల వర్ణపటాన్ని చూడండి!", hi: "पर्दे पर साफ तौर पर 7 रंगों को बिखरते हुए देखें!" } }
        ],
        quiz: [
          {
            id: "q-opt-1",
            question: { en: "Which color bends the most when passing through a glass prism?", te: "గాజు పట్టకం గుండా వెళ్ళినప్పుడు ఏ రంగు ఎక్కువ వంగుతుంది?", hi: "प्रिज्म से गुजरने पर कौन सा रंग सबसे अधिक मुड़ता है?" },
            options: [
              { en: "Violet", te: "ఊదా (వయోలెట్)", hi: "बैंगनी (वायलेट)" },
              { en: "Red", te: "ఎరుపు", hi: "लाल" },
              { en: "Yellow", te: "పసుపు", hi: "पीला" }
            ],
            correctIndex: 0,
            explanation: { en: "Violet has the shortest wavelength and slowest speed in glass, so it refracts at the steepest angle!", te: "వయోలెట్ రంగు తక్కువ తరంగదైర్ఘ్యం కలిగి ఉండడం వల్ల ఎక్కువ వంగుతుంది!", hi: "बैंगनी रंग की तरंग दैर्ध्य सबसे कम होती है, इसलिए यह सबसे ज्यादा मुड़ता है!" }
          }
        ],
        xpReward: 200,
        starsReward: 3
      },
      {
        id: "phys-sound-waves",
        labCategory: "physics",
        title: { en: "Sound Waves & Frequency Visualizer", te: "ధ్వని తరంగాలు & పౌనఃపున్యం", hi: "ध्वनि तरंगें और आवृत्ति" },
        tagline: { en: "Strike tuning forks, adjust Hertz pitch, and see vibrations oscillate!", te: "శృతి దండాలను కొట్టి ధ్వని తరంగాలను కళ్ళారా చూడండి!", hi: "हर्ट्ज़ (Hz) बदलें और ध्वनि तरंगों के कंपन को देखें!" },
        description: {
          en: "Adjust audio frequency from 100 Hz (deep rumble) to 1,000 Hz (high whistle). Watch 3D compression waves vibrate through air molecules and generate real audible harmonic tones.",
          te: "ధ్వని పౌనఃపున్యాన్ని మార్చి గాలిలో ధ్వని తరంగాలు ఎలా ప్రయాణిస్తాయో వినండి మరియు చూడండి.",
          hi: "आवृत्ति बदलकर हवा में ध्वनि तरंगों के कंपन को देखें और वास्तविक ध्वनि सुनें।"
        },
        minAgeLevel: "level2",
        difficulty: "intermediate",
        estimatedMinutes: 5,
        badgeId: "badge-sound-master",
        learningObjective: { en: "Learn that sound is vibration traveling through matter as longitudinal waves.", te: "ధ్వని అనేది పదార్థంలో ప్రయాణించే యాంత్రిక తరంగమని అర్థం చేసుకోండి.", hi: "समझें कि ध्वनि हवा में कंपन के रूप में यात्रा करती है।" },
        scientificExplanation: { en: "Vibrating objects compress neighboring air molecules (compressions) and rarefy them (rarefactions). Higher frequency (Hz) means higher musical pitch!", te: "కంపనాలు గాలి అణువులను నెట్టడం ద్వారా తరంగాలను సృష్టిస్తాయి.", hi: "कंपन से हवा के अणु आगे-पीछे गति करते हैं और हमारे कानों तक ध्वनि पहुंचाते हैं।" },
        realWorldApplication: { en: "Musical instruments, dolphin echolocation, and ultrasound scans work with sound wave physics!", te: "సంగీత వాయిద్యాలు మరియు అల్ట్రాసౌండ్ స్కానింగ్ ఈ సూత్రంపై ఆధారపడి ఉంటాయి.", hi: "संगीत वाद्ययंत्र और सोनार तकनीक ध्वनि तरंगों पर काम करती है!" },
        equipment: [
          { id: "tuning-fork", name: { en: "A440 Tuning Fork", te: "శృతి దండం", hi: "ट्यूनिंग फोर्क" }, icon: "Music", color: "#a855f7", description: { en: "Vibrates at 440 Hz", te: "440 Hz వద్ద కంపిస్తుంది", hi: "440 Hz पर कंपन" } },
          { id: "oscilloscope", name: { en: "3D Wave Oscilloscope", te: "తరంగాల ఆసిలోస్కోప్", hi: "ऑसिलोस्कोप" }, icon: "Activity", color: "#10b981", description: { en: "Plots sine waves", te: "తరంగాలను గీస్తుంది", hi: "तरंगें दिखाता है" } }
        ],
        steps: [
          { stepNumber: 1, title: { en: "Strike 220 Hz (Low Bass)", te: "220 Hz ధ్వనిని వినండి", hi: "220 Hz ध्वनि सुनें" }, instruction: { en: "Trigger low frequency oscillation and observe the long, gentle sine wavelengths.", te: "తక్కువ పౌనఃపున్యం వద్ద పొడవైన తరంగాలను పరిశీలించండి.", hi: "कम आवृत्ति पर लंबी तरंगें देखें।" } },
          { stepNumber: 2, title: { en: "Strike 880 Hz (High Pitch)", te: "880 Hz ధ్వనిని వినండి", hi: "880 Hz ध्वनि सुनें" }, instruction: { en: "Trigger high pitch to see tightly packed, rapid wave crests vibrating across screen!", te: "ఎక్కువ పౌనఃపున్యం వద్ద తరంగాలు వేగంగా కదలడాన్ని గమనించండి!", hi: "उच्च आवृत्ति पर तेजी से कंपन करती तरंगें देखें!" } }
        ],
        quiz: [
          {
            id: "q-snd-1",
            question: { en: "Can sound travel through empty outer space where there is no air?", te: "గాలి లేని శూన్య రోదసిలో ధ్వని ప్రయాణించగలదా?", hi: "क्या अंतरिक्ष के निर्वात में ध्वनि यात्रा कर सकती है?" },
            options: [
              { en: "No, sound needs a medium like air, water or solid to travel", te: "లేదు, ధ్వని ప్రయాణించడానికి ఏదైనా పదార్థం అవసరం", hi: "नहीं, ध्वनि को यात्रा करने के लिए माध्यम (हवा/पानी) चाहिए" },
              { en: "Yes, sound travels faster in space", te: "అవును, ఇంకా వేగంగా ప్రయాణిస్తుంది", hi: "हाँ, अंतरिक्ष में ध्वनि और तेज चलती है" }
            ],
            correctIndex: 0,
            explanation: { en: "Sound is a mechanical wave requiring molecular collisions. Without air, space is completely silent!", te: "ధ్వని ప్రయాణించడానికి అణువుల తాకిడి అవసరం, శూన్యంలో ధ్వని ప్రయాణించదు!", hi: "ध्वनि को अणुओं के कंपन की आवश्यकता होती है। निर्वात में कोई माध्यम नहीं होता!" }
          }
        ],
        xpReward: 190,
        starsReward: 3
      },
      {
        id: "phys-simple-machines",
        labCategory: "physics",
        title: { en: "Simple Machines: Levers & Pulleys", te: "సరళ యంత్రాలు: లివర్ మరియు కప్పీ", hi: "सरल मशीनें: उत्तोलक और घिरनी" },
        tagline: { en: "Use mechanical advantage to lift heavy 100kg boulders effortlessly!", te: "లివర్ సహాయంతో 100 కేజీల బండరాయిని సులభంగా ఎత్తండి!", hi: "उत्तोलक और घिरनी की मदद से भारी वजन आसानी से उठाएं!" },
        description: {
          en: "Position the fulcrum on a class-1 lever. Discover how moving the pivot closer to the load multiplies your applied lifting force, letting a child lift an elephant-weight stone!",
          te: "ఆధారం స్థానాన్ని మార్చడం ద్వారా తక్కువ బలంతో ఎక్కువ బరువును ఎలా ఎత్తవచ్చో లివర్ ప్రయోగం ద్వారా తెలుసుకోండి.",
          hi: "उत्तोलक के आलंब (fulcrum) को खिसकाकर देखें कि कैसे कम बल लगाकर भारी वजन उठाया जा सकता है।"
        },
        minAgeLevel: "level2",
        difficulty: "intermediate",
        estimatedMinutes: 6,
        badgeId: "badge-lever-master",
        learningObjective: { en: "Understand Mechanical Advantage: Force × Distance = Work.", te: "యాంత్రిక ప్రయోజనాన్ని అర్థం చేసుకోండి: బలం × దూరం = పని.", hi: "यांत्रिक लाभ को समझें: बल × दूरी = कार्य।" },
        scientificExplanation: { en: "Torque = Force × Lever Arm Distance. A longer effort arm amplifies the lifting torque over the load arm!", te: "ఆధారం నుండి దూరం పెరిగే కొద్దీ ప్రయోగించాల్సిన బలం తగ్గుతుంది.", hi: "आलंब से दूरी जितनी अधिक होगी, भारी वस्तु को उठाने के लिए उतना ही कम बल लगाना पड़ेगा!" },
        realWorldApplication: { en: "Seesaws, scissors, crowbars, construction cranes, and wheelbarrows are all simple machines!", te: "కత్తెరలు, క్రేన్లు మరియు వీల్‌బారోలు సరళ యంత్రాల సూత్రంపై పనిచేస్తాయి.", hi: "कैंची, क्रेन और सी-सॉ झूले सरल मशीनों के उदाहरण हैं!" },
        equipment: [
          { id: "lever-beam", name: { en: "Pivot Beam & Fulcrum", te: "లివర్ కడ్డీ మరియు ఆధారం", hi: "लीवर बीम और आलंब" }, icon: "Minus", color: "#f97316", description: { en: "Adjustable fulcrum", te: "కదిలే ఆధారం", hi: "समायोज्य आलंब" } },
          { id: "heavy-rock", name: { en: "100kg Heavy Rock", te: "100 కిలోల బండరాయి", hi: "100 किग्रा भारी पत्थर" }, icon: "Box", color: "#64748b", description: { en: "Heavy load", te: "భారీ బరువు", hi: "भारी भार" } }
        ],
        steps: [
          { stepNumber: 1, title: { en: "Center Fulcrum Test", te: "మధ్యలో ఆధారం ఉంచి చూడండి", hi: "केंद्र में आलंब रखकर देखें" }, instruction: { en: "Try lifting with the fulcrum in the exact center: you need a full 100kg force.", te: "ఆధారం మధ్యలో ఉన్నప్పుడు సమానమైన బలం అవసరం.", hi: "जब आलंब केंद्र में होता है, तो पूरा 100 किग्रा बल चाहिए।" } },
          { stepNumber: 2, title: { en: "Slide Fulcrum Closer to Rock", te: "ఆధారాన్ని రాయికి దగ్గరగా జరపండి", hi: "आलंब को पत्थर के पास खिसकाएं" }, instruction: { en: "Move the pivot point close to the rock to multiply your effort leverage 5x!", te: "ఆధారాన్ని బరువుకు దగ్గరగా జరపడం ద్వారా 5 రెట్లు బలం పెరుగుతుంది!", hi: "आलंब को पत्थर के करीब ले जाएं और 5 गुना यांत्रिक लाभ प्राप्त करें!" } },
          { stepNumber: 3, title: { en: "Effortless Lift", te: "సులభంగా ఎత్తండి", hi: "आसानी से उठाएं" }, instruction: { en: "Press gently with only 20kg force to hoist the massive 100kg rock high into the air!", te: "కేవలం 20 కిలోల బలంతో 100 కిలోల రాయిని గాల్లోకి ఎత్తండి!", hi: "सिर्फ 20 किग्रा के हल्के बल से 100 किग्रा के पत्थर को ऊपर उठाएं!" } }
        ],
        quiz: [
          {
            id: "q-mac-1",
            question: { en: "Who famously said: 'Give me a lever long enough and a fulcrum on which to place it, and I shall move the world'?", te: "'నాకొక పొడవైన లివర్ మరియు ఆధారం ఇస్తే నేను భూమినే కదిలిస్తాను' అని చెప్పిన శాస్త్రవేత్త ఎవరు?", hi: "'मुझे एक लंबा लीवर और आलंब दो, मैं पूरी पृथ्वी को हिला दूंगा' - यह किसने कहा था?" },
            options: [
              { en: "Archimedes", te: "ఆర్కిమెడిస్", hi: "आर्किमिडीज" },
              { en: "Isaac Newton", te: "ఐజాక్ న్యూటన్", hi: "आइज़क न्यूटन" },
              { en: "Nikola Tesla", te: "నికోలా టెస్లా", hi: "निकोला टेस्ला" }
            ],
            correctIndex: 0,
            explanation: { en: "Greek mathematician Archimedes discovered the mathematical law of levers in 260 BC!", te: "గ్రీకు గణిత శాస్త్రవేత్త ఆర్కిమెడిస్ లివర్ సూత్రాలను కనుగొన్నారు!", hi: "प्राचीन यूनानी गणितज्ञ आर्किमिडीज ने उत्तोलक के नियमों की खोज की थी!" }
          }
        ],
        xpReward: 190,
        starsReward: 3
      }
    ]
  },
  {
    id: "biology",
    name: { en: "Biology Lab", te: "జీవ శాస్త్ర ప్రయోగశాల", hi: "जीव विज्ञान प्रयोगशाला" },
    title: { en: "Living Cells & Human Body Explorer", te: "సజీవ కణాలు & మానవ శరీరం", hi: "जीवित कोशिकाएं और मानव शरीर" },
    subtitle: { en: "Inspect beating hearts, look into microscopes, and watch plants sprout!", te: "గుండె కొట్టుకోవడం చూడండి, మైక్రోస్కోప్‌లో కణాలను పరిశీలించండి!", hi: "धड़कते दिल को देखें और माइक्रोस्कोप से कोशिकाएं जांचें!" },
    description: {
      en: "Discover the miraculous mechanisms of living organisms, from human organs to microscopic cellular organelles and plant photosynthesis.",
      te: "మానవ అవయవాలు, రక్త ప్రసరణ మరియు వృక్ష కణాల నిర్మాణం తెలుసుకోండి.",
      hi: "मानव शरीर के अंगों, रक्त परिसंचरण और सूक्ष्म कोशिकाओं का अन्वेषण करें।"
    },
    themeColor: "#10b981",
    accentColor: "#34d399",
    glowColor: "#059669",
    icon: "HeartPulse",
    badgeTitle: { en: "Bio Detective", te: "జీవ శాస్త్ర శోధకుడు", hi: "बायो खोजी" },
    portalPosition: [4.5, 0, -9],
    portalRotation: -Math.PI / 12,
    experiments: [
      {
        id: "bio-human-body",
        labCategory: "biology",
        title: { en: "Interactive Human Body & Vital Organs", te: "మానవ శరీర అవయవాలు", hi: "मानव शरीर और महत्वपूर्ण अंग" },
        tagline: { en: "Explore the brain, lungs, heart, stomach, and liver in 3D!", te: "మెదడు, ఊపిరితిత్తులు, గుండె, పొట్ట మరియు కాలేయాన్ని పరిశీలించండి!", hi: "मस्तिष्क, फेफड़े, हृदय और पेट के 3D मॉडल देखें!" },
        description: {
          en: "Rotate a translucent 3D human torso model. Click on the brain, heart, lungs, and digestive tract to inspect their vital roles in keeping you energized and thinking!",
          te: "3D మానవ శరీరాన్ని తిప్పుతూ మెదడు, గుండె మరియు ఊపిరితిత్తుల పనితీరును అన్వేషించండి.",
          hi: "3D मानव शरीर को घुमाकर देखें और दिल, फेफड़े तथा दिमाग के कार्यों को समझें।"
        },
        minAgeLevel: "level1",
        difficulty: "beginner",
        estimatedMinutes: 6,
        badgeId: "badge-body-master",
        learningObjective: { en: "Identify major internal human organs and their biological functions.", te: "మానవ శరీరంలోని ముఖ్య అవయవాలు మరియు వాటి విధులను గుర్తించండి.", hi: "मानव शरीर के मुख्य अंगों और उनके कार्यों को पहचानें।" },
        scientificExplanation: { en: "The brain coordinates nerves, the heart pumps oxygenated blood, the lungs exchange O2 and CO2, and the stomach digests food nutrients.", te: "మెదడు ఆలోచనలకు, గుండె రక్త ప్రసరణకు, ఊపిరితిత్తులు శ్వాసక్రియకు ఉపయోగపడతాయి.", hi: "मस्तिष्क नियंत्रण करता है, दिल खून पंप करता है और फेफड़े सांस लेने में मदद करते हैं।" },
        realWorldApplication: { en: "Doctors use anatomy knowledge to treat illnesses and keep our bodies healthy!", te: "వైద్యులు ఈ అవయవాల పనితీరును బట్టి చికిత్స అందిస్తారు.", hi: "डॉक्टर बीमारियों के इलाज के लिए मानव शरीर रचना विज्ञान का उपयोग करते हैं!" },
        equipment: [
          { id: "torso-3d", name: { en: "3D Anatomy Torso", te: "3D మానవ శరీరం", hi: "3D शरीर मॉडल" }, icon: "User", color: "#10b981", description: { en: "Interactive body", te: "అవయవాల నమూనా", hi: "मानव शरीर" } }
        ],
        steps: [
          { stepNumber: 1, title: { en: "Inspect Brain (Command Center)", te: "మెదడును పరిశీలించండి", hi: "मस्तिष्क को देखें" }, instruction: { en: "Click the cranium to inspect the brain which contains 86 billion thinking neurons!", te: "ఆలోచనలను నియంత్రించే మెదడుపై క్లిక్ చేయండి.", hi: "सिर पर क्लिक करें और 86 अरब न्यूरॉन्स वाले दिमाग को देखें!" } },
          { stepNumber: 2, title: { en: "Inspect Lungs (Air Intake)", te: "ఊపిరితిత్తులను పరిశీలించండి", hi: "फेफड़े देखें" }, instruction: { en: "Watch the lungs expand and contract as alveoli absorb fresh oxygen.", te: "శ్వాస తీసుకునే ఊపిరితిత్తులు ఎలా పనిచేస్తాయో చూడండి.", hi: "फेफड़ों को फैलते और सिकुड़ते हुए ऑक्सीजन लेते देखें।" } },
          { stepNumber: 3, title: { en: "Inspect Heart (Vital Pump)", te: "గుండెను పరిశీలించండి", hi: "हृदय देखें" }, instruction: { en: "Click the heart to see rhythmic contractions pumping blood non-stop!", te: "రక్తాన్ని పంప్ చేసే గుండెను పరిశీలించండి.", hi: "लगातार धड़कते और खून पंप करते दिल को देखें!" } }
        ],
        quiz: [
          {
            id: "q-bio-1",
            question: { en: "Which vital organ pumps oxygen-rich blood through your entire body?", te: "శరీరమంతటికీ రక్తాన్ని పంప్ చేసే ముఖ్యమైన అవయవం ఏది?", hi: "पूरे शरीर में ऑक्सीजन युक्त रक्त पंप करने वाला अंग कौन सा है?" },
            options: [
              { en: "Heart", te: "గుండె", hi: "हृदय (दिल)" },
              { en: "Stomach", te: "జీర్ణాశయం", hi: "पेट" },
              { en: "Bones", te: "ఎముకలు", hi: "हड्डियां" }
            ],
            correctIndex: 0,
            explanation: { en: "The heart beats ~100,000 times every single day to circulate blood!", te: "గుండె రోజుకు దాదాపు లక్ష సార్లు కొట్టుకుంటూ రక్తాన్ని సరఫరా చేస్తుంది!", hi: "दिल प्रतिदिन लगभग 1 लाख बार धड़कता है और खून का संचार करता है!" }
          }
        ],
        xpReward: 170,
        starsReward: 3
      },
      {
        id: "bio-heart-circulation",
        labCategory: "biology",
        title: { en: "The Pumping Heart & Blood Circulation", te: "గుండె మరియు రక్త ప్రసరణ వ్యవస్థ", hi: "हृदय और रक्त परिसंचरण" },
        tagline: { en: "Track red oxygenated and blue deoxygenated blood flow in 3D!", te: "ఎరుపు మరియు నీలం రక్త ప్రవాహ చక్రాలను పరిశీలించండి!", hi: "लाल और नीले रक्त प्रवाह के चक्र को 3D में देखें!" },
        description: {
          en: "Watch an anatomically accurate beating 3D heart with 4 chambers (atria & ventricles). Trace how red oxygenated blood travels to the muscles and returns blue through the veins to the lungs.",
          te: "4 గదుల గుండె నిర్మాణం మరియు శరీరంలో రక్త ప్రసరణ మార్గాలను తెలుసుకోండి.",
          hi: "चार कक्षों वाले दिल के धड़कने और पूरे शरीर में रक्त संचार के चक्र को देखें।"
        },
        minAgeLevel: "level2",
        difficulty: "intermediate",
        estimatedMinutes: 6,
        badgeId: "badge-heart-master",
        learningObjective: { en: "Understand the pulmonary and systemic double circulatory systems.", te: "రక్త ప్రసరణ వ్యవస్థలో గుండె మరియు ఊపిరితిత్తుల పాత్రను అర్థం చేసుకోండి.", hi: "फेफड़ों और शरीर के बीच रक्त संचार की दोहरी प्रणाली को समझें।" },
        scientificExplanation: { en: "Left ventricle pumps oxygenated blood via the aorta to the body. Oxygen-depleted blood returns to the right atrium and is pumped to lungs for fresh oxygen.", te: "ఎడమ జఠరిక రక్తాన్ని శరీరానికి పంపుతుంది, కుడి జఠరిక ఊపిరితిత్తులకు పంపుతుంది.", hi: "बायां वेंट्रिकल शरीर में शुद्ध रक्त भेजता है और दायां वेंट्रिकल फेफड़ों में अशुद्ध रक्त भेजता है।" },
        realWorldApplication: { en: "Cardio exercise strengthens heart muscles and keeps arteries elastic and healthy!", te: "వ్యాయామం చేయడం వల్ల గుండె కండరాలు బలంగా తయారవుతాయి.", hi: "व्यायाम करने से दिल की मांसपेशियां मजबूत होती हैं!" },
        equipment: [
          { id: "heart-3d", name: { en: "Beating 3D Heart", te: "కొట్టుకునే 3D గుండె", hi: "धड़कता 3D दिल" }, icon: "Heart", color: "#ef4444", description: { en: "4-chamber pump", te: "4 గదుల గుండె", hi: "4 कक्षीय पंप" } },
          { id: "stethoscope", name: { en: "Acoustic Stethoscope", te: "స్టెతస్కోప్", hi: "स्टेथोस्कोप" }, icon: "Headphones", color: "#0ea5e9", description: { en: "Listen to lub-dub sound", te: "లబ్-డబ్ శబ్దాన్ని వినండి", hi: "धड़कन की आवाज सुनें" } }
        ],
        steps: [
          { stepNumber: 1, title: { en: "Start Heartbeat Pulse", te: "గుండె కొట్టుకోవడం ప్రారంభించండి", hi: "दिल की धड़कन शुरू करें" }, instruction: { en: "Activate the heart at 75 BPM and listen to the rhythmic 'lub-dub' valve sound.", te: "స్టెతస్కోప్ పెట్టి గుండె శబ్దాన్ని వినండి.", hi: "स्टेथोस्कोप लगाएं और लयबद्ध 'लब-डब' की आवाज सुनें।" } },
          { stepNumber: 2, title: { en: "Follow Red Arterial Flow", te: "ఎరుపు రక్త ప్రవాహాన్ని అనుసరించండి", hi: "लाल रक्त प्रवाह देखें" }, instruction: { en: "Watch bright red oxygenated blood surge from the left ventricle through the aorta.", te: "ఆక్సిజన్ నిండిన ఎరుపు రక్తం శరీర భాగాలకు వెళ్లడాన్ని చూడండి.", hi: "ऑक्सीजन युक्त लाल रक्त को धमनियों में बहते हुए देखें।" } },
          { stepNumber: 3, title: { en: "Follow Blue Venous Return", te: "నీలం రక్త ప్రవాహాన్ని చూడండి", hi: "नीला रक्त वापस आते देखें" }, instruction: { en: "Track deoxygenated blood returning through the vena cava back to the lungs.", te: "ఆక్సిజన్ తగ్గిన రక్తం తిరిగి ఊపిరితిత్తులకు చేరడాన్ని చూడండి.", hi: "शरीर से ऑक्सीजन-रहित नीले रक्त को वापस फेफड़ों में आते देखें।" } }
        ],
        quiz: [
          {
            id: "q-hrt-1",
            question: { en: "How many main chambers does a human heart have?", te: "మానవ గుండెలో ఎన్ని గదులు ఉంటాయి?", hi: "मानव हृदय में कितने मुख्य कक्ष (चैंबर) होते हैं?" },
            options: [
              { en: "4 Chambers (2 atria & 2 ventricles)", te: "4 గదులు (2 కర్ణికలు, 2 జఠరికలు)", hi: "4 कक्ष (2 अलिंद और 2 निलय)" },
              { en: "2 Chambers", te: "2 గదులు", hi: "2 कक्ष" },
              { en: "8 Chambers", te: "8 గదులు", hi: "8 कक्ष" }
            ],
            correctIndex: 0,
            explanation: { en: "The heart has four chambers: right atrium, right ventricle, left atrium, and left ventricle!", te: "గుండెలో 4 గదులు ఉంటాయి: రెండు కర్ణికలు మరియు రెండు జఠరికలు!", hi: "मानव हृदय में 4 कक्ष होते हैं जो रक्त को अलग-अलग दिशाओं में भेजते हैं!" }
          }
        ],
        xpReward: 210,
        starsReward: 3
      },
      {
        id: "bio-plant-growth",
        labCategory: "biology",
        title: { en: "Plant Growth Simulator: From Seed to Flower", te: "మొక్కల పెరుగుదల: విత్తనం నుండి పువ్వు వరకు", hi: "पौधों की वृद्धि: बीज से फूल तक" },
        tagline: { en: "Balance sunlight, water, and soil nutrients to sprout a flourishing plant!", te: "సూర్యరశ్మి మరియు నీరు అందించి మొక్కను పెంచండి!", hi: "धूप और पानी देकर बीज को सुंदर फूल में बदलें!" },
        description: {
          en: "Plant a sunflower seed in nutrient-rich soil. Adjust water volume and sunlight levels to watch roots anchor down, a green shoot emerge, and petals bloom!",
          te: "విత్తనాన్ని నాటి, తగినంత నీరు మరియు సూర్యరశ్మిని అందించి అందమైన పువ్వుగా పెంచండి.",
          hi: "मिट्टी में बीज बोएं, सही मात्रा में पानी और धूप देकर पौधे को खिलते हुए देखें।"
        },
        minAgeLevel: "level1",
        difficulty: "beginner",
        estimatedMinutes: 5,
        badgeId: "badge-botany-master",
        learningObjective: { en: "Understand that plants need water, sunlight, air, and soil to grow.", te: "మొక్కల పెరుగుదలకు నీరు, సూర్యరశ్మి మరియు మట్టి అవసరమని తెలుసుకోండి.", hi: "जानें कि पौधों को बढ़ने के लिए पानी, धूप और मिट्टी की आवश्यकता होती है।" },
        scientificExplanation: { en: "Seeds undergo germination when moisture activates enzymes. Roots absorb water and minerals while green leaves manufacture food via photosynthesis.", te: "తేమ అందినప్పుడు విత్తనం మొలకెత్తుతుంది, వేర్లు నీటిని గ్రహిస్తాయి.", hi: "बीज से पहले जड़ें निकलती हैं और फिर हरी पत्तियां धूप से भोजन बनाती हैं।" },
        realWorldApplication: { en: "Farming and agriculture feed billions of people across the globe using these principles!", te: "వ్యవసాయం ద్వారా ప్రపంచానికి ఆహారం అందించడానికి ఈ సూత్రాలే ఆధారం.", hi: "कृषि और खेती इसी पौधे की वृद्धि के विज्ञान पर आधारित है!" },
        equipment: [
          { id: "water-can", name: { en: "Watering Can", te: "నీటి డబ్బా", hi: "पानी का फव्वारा" }, icon: "Droplets", color: "#38bdf8", description: { en: "Hydrates soil", te: "మట్టిని తడుపుతుంది", hi: "मिट्टी को नम करता है" } },
          { id: "sunlight-lamp", name: { en: "Sunlight Lamp", te: "సూర్యరశ్మి దీపం", hi: "सूर्य का प्रकाश" }, icon: "Sun", color: "#eab308", description: { en: "Provides photon energy", te: "కాంతిని అందిస్తుంది", hi: "धूप प्रदान करता है" } }
        ],
        steps: [
          { stepNumber: 1, title: { en: "Sow Sunflower Seed", te: "విత్తనాన్ని నాటండి", hi: "बीज बोएं" }, instruction: { en: "Place the seed 2 inches under the moist loam soil.", te: "మట్టిలో విత్తనాన్ని నాటండి.", hi: "मिट्टी में बीज को दबाएं।" } },
          { stepNumber: 2, title: { en: "Water the Soil", te: "నీరు పోయండి", hi: "पानी डालें" }, instruction: { en: "Sprinkle clean water to trigger seed germination and root emergence.", te: "మొక్క మొలకెత్తడానికి తగినంత నీరు పోయండి.", hi: "बीज को अंकुरित करने के लिए पानी डालें।" } },
          { stepNumber: 3, title: { en: "Provide Sunlight", te: "సూర్యకాంతిని అందించండి", hi: "धूप दिखाएं" }, instruction: { en: "Shine golden sunlight to power photosynthesis and watch the bright yellow flower open!", te: "పువ్వు వికసించేలా సూర్యకాంతిని అందించండి!", hi: "धूप चालू करें और पौधे को खिलकर पीला फूल बनते देखें!" } }
        ],
        quiz: [
          {
            id: "q-plt-1",
            question: { en: "What do green plant leaves use to make their own food?", te: "ఆకుపచ్చని మొక్కలు ఆహారాన్ని తయారు చేసుకోవడానికి ఏమి ఉపయోగిస్తాయి?", hi: "पौधे अपना भोजन बनाने के लिए किसका उपयोग करते हैं?" },
            options: [
              { en: "Sunlight, Water, and Carbon Dioxide", te: "సూర్యరశ్మి, నీరు మరియు కార్బన్ డయాక్సైడ్", hi: "धूप, पानी और कार्बन डाइऑक्साइड" },
              { en: "Milk and Sugar", te: "పాలు మరియు చక్కెర", hi: "दूध और चीनी" },
              { en: "Plastic and rocks", te: "ప్లాస్టిక్ మరియు రాళ్ళు", hi: "प्लास्टिक और पत्थर" }
            ],
            correctIndex: 0,
            explanation: { en: "Through photosynthesis, leaves capture sunlight, water from roots, and CO2 from air to make glucose sugars!", te: "కిరణజన్య సంయోగక్రియ ద్వారా మొక్కలు ఆహారాన్ని తయారు చేసుకుంటాయి!", hi: "प्रकाश संश्लेषण के माध्यम से पौधे धूप, पानी और CO2 से भोजन बनाते हैं!" }
          }
        ],
        xpReward: 160,
        starsReward: 3
      },
      {
        id: "bio-photosynthesis",
        labCategory: "biology",
        title: { en: "Photosynthesis Molecular Factory", te: "కిరణజన్య సంయోగక్రియ కర్మాగారం", hi: "प्रकाश संश्लेषण कारखाना" },
        tagline: { en: "Sunlight + CO2 + Water = Fresh Oxygen and Sweet Glucose!", te: "సూర్యరశ్మి + CO2 + నీరు = స్వచ్ఛమైన ఆక్సిజన్ మరియు గ్లూకోజ్!", hi: "धूप + CO2 + पानी = शुद्ध ऑक्सीजन और ग्लूकोज!" },
        description: {
          en: "Zoom inside a green plant leaf into a microscopic chloroplast. Direct sunlight photons onto chlorophyll molecules to split water (H2O), absorb CO2, and produce life-giving oxygen (O2) bubbles!",
          te: "ఆకులోని హరితరేణువు లోపలికి వెళ్లి మొక్కలు ఆక్సిజన్‌ను ఎలా ఉత్పత్తి చేస్తాయో తెలుసుకోండి.",
          hi: "पत्ती के क्लोरोप्लास्ट में जाकर देखें कि पौधे कैसे धूप और पानी से ऑक्सीजन बनाते हैं।"
        },
        minAgeLevel: "level2",
        difficulty: "intermediate",
        estimatedMinutes: 6,
        badgeId: "badge-photo-master",
        learningObjective: { en: "Learn the chemical equation of photosynthesis and why plants are essential for Earth's atmosphere.", te: "కిరణజన్య సంయోగక్రియ ద్వారా ఆక్సిజన్ ఎలా ఉత్పత్తి అవుతుందో అర్థం చేసుకోండి.", hi: "प्रकाश संश्लेषण और पृथ्वी पर जीवन के लिए पौधों के महत्व को समझें।" },
        scientificExplanation: { en: "6 CO2 + 6 H2O + Light Energy → C6H12O6 (glucose) + 6 O2 (oxygen gas). Chlorophyll absorbs blue and red light while reflecting green light.", te: "మొక్కలు కార్బన్ డయాక్సైడ్ మరియు నీటిని ఉపయోగించి ఆక్సిజన్‌ను విడుదల చేస్తాయి.", hi: "पौधे कार्बन डाइऑक्साइड लेते हैं और हमें सांस लेने के लिए शुद्ध ऑक्सीजन देते हैं!" },
        realWorldApplication: { en: "Rainforests and marine phytoplankton produce over 80% of the oxygen we breathe every day!", te: "మనం పీల్చే ఆక్సిజన్‌లో 80% అడవులు మరియు మొక్కల నుండే లభిస్తుంది.", hi: "हमारे द्वारा ली जाने वाली 80% से अधिक ऑक्सीजन वनों और पौधों से आती है!" },
        equipment: [
          { id: "chloroplast-chamber", name: { en: "Chloroplast Chamber", te: "హరితరేణువు గది", hi: "क्लोरोप्लास्ट चैंबर" }, icon: "Leaf", color: "#22c55e", description: { en: "Cellular sugar factory", te: "కణ కర్మాగారం", hi: "कोशिका कारखाना" } },
          { id: "photon-gun", name: { en: "Solar Photon Emitter", te: "సౌర కాంతి పుంజం", hi: "सौर ऊर्जा स्रोत" }, icon: "Sun", color: "#facc15", description: { en: "Light energy", te: "కాంతి శక్తి", hi: "प्रकाश ऊर्जा" } }
        ],
        steps: [
          { stepNumber: 1, title: { en: "Inject H2O and CO2", te: "నీరు మరియు CO2 అందించండి", hi: "पानी और CO2 दें" }, instruction: { en: "Pump water molecules from roots and carbon dioxide from the stomata into the chamber.", te: "హరితరేణువు గదిలోకి నీరు మరియు CO2 అణువులను పంపండి.", hi: "पानी और कार्बन डाइऑक्साइड अणुओं को कक्ष में भेजें।" } },
          { stepNumber: 2, title: { en: "Trigger Solar Photons", te: "సౌర శక్తిని ప్రసరింపజేయండి", hi: "सौर ऊर्जा डालें" }, instruction: { en: "Activate sunlight to split water molecules and energize the chemical reaction.", te: "కాంతి శక్తి ద్వారా నీటి అణువులను విడగొట్టండి.", hi: "धूप की ऊर्जा से रासायनिक प्रतिक्रिया शुरू करें।" } },
          { stepNumber: 3, title: { en: "Harvest Glucose & Oxygen", te: "ఆక్సిజన్ మరియు గ్లూకోజ్ పొందండి", hi: "ऑक्सीजन और ग्लूकोज प्राप्त करें" }, instruction: { en: "Watch sweet glucose sugar fuel the plant while bubbling pure O2 gas into the air!", te: "స్వచ్ఛమైన ఆక్సిజన్ గాల్లోకి విడుదల కావడాన్ని గమనించండి!", hi: "शुद्ध ऑक्सीजन गैस को हवा में निकलते हुए देखें!" } }
        ],
        quiz: [
          {
            id: "q-pho-1",
            question: { en: "Which vital gas do plants release into the air during photosynthesis?", te: "కిరణజన్య సంయోగక్రియ సమయంలో మొక్కలు ఏ వాయువును విడుదల చేస్తాయి?", hi: "प्रकाश संश्लेषण के दौरान पौधे हवा में कौन सी गैस छोड़ते हैं?" },
            options: [
              { en: "Oxygen (O2)", te: "ఆక్సిజన్ (O2)", hi: "ऑक्सीजन (O2)" },
              { en: "Carbon Monoxide", te: "కార్బన్ మోనాక్సైడ్", hi: "कार्बन मोनोऑक्साइड" },
              { en: "Methane", te: "మీథేన్", hi: "मीथेन" }
            ],
            correctIndex: 0,
            explanation: { en: "Plants release oxygen, which animals and humans breathe to survive!", te: "మొక్కలు విడుదల చేసే ఆక్సిజన్‌ను మనం శ్వాసగా తీసుకుంటాము!", hi: "पौधे ऑक्सीजन छोड़ते हैं, जिससे हम सांस लेते हैं!" }
          }
        ],
        xpReward: 200,
        starsReward: 3
      },
      {
        id: "bio-microscope-cell",
        labCategory: "biology",
        title: { en: "Under the Microscope: Animal vs Plant Cells", te: "మైక్రోస్కోప్ కింద: జంతు మరియు వృక్ష కణాలు", hi: "माइक्रोस्कोप के नीचे: पशु और पादप कोशिकाएं" },
        tagline: { en: "Zoom 1000x to discover the nucleus, mitochondria, and cell wall!", te: "1000 రెట్లు పెద్దది చేసి కేంద్రకం, మైటోకాండ్రియాను చూడండి!", hi: "1000x ज़ूम करके केंद्रक, माइटोकॉन्ड्रिया और कोशिका भित्ति देखें!" },
        description: {
          en: "Place biological specimen slides under an interactive electron microscope. Discover what makes plant cells unique (rigid cell walls, chloroplasts, large central vacuole) compared to animal cells.",
          te: "మైక్రోస్కోప్‌లో జంతు మరియు వృక్ష కణాల మధ్య తేడాలను 3D లో పరిశీలించండి.",
          hi: "माइक्रोस्कोप के नीचे स्लाइड रखकर पादप और जंतु कोशिकाओं के बीच अंतर देखें।"
        },
        minAgeLevel: "level2",
        difficulty: "intermediate",
        estimatedMinutes: 6,
        badgeId: "badge-cell-master",
        learningObjective: { en: "Identify core cellular organelles and distinguish plant cells from animal cells.", te: "కణంలోని ముఖ్య భాగాలను మరియు వృక్ష-జంతు కణాల తేడాలను గుర్తించండి.", hi: "कोशिका के मुख्य अंगों और पादप-जंतु कोशिका के अंतर को समझें।" },
        scientificExplanation: { en: "The nucleus stores DNA, mitochondria produce ATP energy, ribosomes build proteins, and plant cell walls provide rigid structural support.", te: "కేంద్రకం DNA ను కలిగి ఉంటుంది, మైటోకాండ్రియా కణానికి శక్తిని అందిస్తుంది.", hi: "माइटोकॉन्ड्रिया कोशिका का पावरहाउस है और केंद्रक में DNA होता है।" },
        realWorldApplication: { en: "Biomedical scientists study cells to develop vaccines and cure genetic diseases!", te: "శాస్త్రవేత్తలు వ్యాధులను నయం చేయడానికి కణాలపై పరిశోధనలు చేస్తారు.", hi: "वैज्ञानिक टीके बनाने और बीमारियों के इलाज के लिए कोशिकाओं का अध्ययन करते हैं!" },
        equipment: [
          { id: "microscope", name: { en: "High-Power Microscope", te: "మైక్రోస్కోప్", hi: "माइक्रोस्कोप" }, icon: "Search", color: "#06b6d4", description: { en: "Magnifies up to 1000x", te: "1000 రెట్లు పెద్దది చేస్తుంది", hi: "1000x आवर्धन" } },
          { id: "slides", name: { en: "Cell Specimen Slides", te: "కణాల స్లైడ్స్", hi: "कोशिका स्लाइड" }, icon: "Square", color: "#10b981", description: { en: "Plant & Animal tissues", te: "కణజాల నమూనాలు", hi: "नमूने" } }
        ],
        steps: [
          { stepNumber: 1, title: { en: "Mount Specimen Slide", te: "స్లైడ్‌ను అమర్చండి", hi: "स्लाइड लगाएं" }, instruction: { en: "Clip the plant onion skin slide onto the mechanical stage.", te: "మైక్రోస్కోప్ వేదికపై స్లైడ్‌ను ఉంచండి.", hi: "माइक्रोस्कोप के मंच पर स्लाइड लगाएं।" } },
          { stepNumber: 2, title: { en: "Focus Coarse & Fine Knobs", te: "ఫోకస్ సర్దుబాటు చేయండి", hi: "फोकस करें" }, instruction: { en: "Turn the focus knob to bring the crisp cellular boundaries into sharp view.", te: "కణాలు స్పష్టంగా కనిపించేలా ఫోకస్ చేయండి.", hi: "कोशिकाओं को साफ देखने के लिए फोकस नॉब घुमाएं।" } },
          { stepNumber: 3, title: { en: "Inspect Organelles", te: "కణ భాగాలను పరిశీలించండి", hi: "अंगों का निरीक्षण करें" }, instruction: { en: "Click the glowing Nucleus, green Chloroplasts, and rigid Cell Wall to inspect their functions!", te: "కేంద్రకం మరియు హరితరేణువులపై క్లిక్ చేసి వాటి విధులను తెలుసుకోండి!", hi: "केंद्रक, क्लोरोप्लास्ट और कोशिका भित्ति पर क्लिक करके जानकारी देखें!" } }
        ],
        quiz: [
          {
            id: "q-cel-1",
            question: { en: "Which organelle is famously known as the 'Powerhouse of the Cell'?", te: "కణ శక్తి కేంద్రం (పవర్ హౌస్) అని దేనిని పిలుస్తారు?", hi: "कोशिका का 'पावरहाउस' किसे कहा जाता है?" },
            options: [
              { en: "Mitochondria", te: "మైటోకాండ్రియా", hi: "माइटोकॉन्ड्रिया" },
              { en: "Cell Wall", te: "కణ కవచం", hi: "कोशिका भित्ति" },
              { en: "Vacuole", te: "రిక్తిక", hi: "रसधानी" }
            ],
            correctIndex: 0,
            explanation: { en: "Mitochondria generate cellular energy (ATP) through respiration!", te: "మైటోకాండ్రియా కణానికి అవసరమైన శక్తిని అందిస్తుంది!", hi: "माइटोकॉन्ड्रिया भोजन को ऊर्जा (ATP) में बदलता है!" }
          }
        ],
        xpReward: 200,
        starsReward: 3
      },
      {
        id: "bio-digestive-system",
        labCategory: "biology",
        title: {
          en: "Human Digestive System & Nutrition Explorer",
          te: "మానవ జీర్ణవ్యవస్థ & పోషకాహార అన్వేషణ",
          hi: "मानव पाचन तंत्र और पोषण अन्वेषक"
        },
        tagline: {
          en: "Trace food through every digestive organ and zoom into microscopic villi nutrient absorption!",
          te: "ఆహారం జీర్ణమయ్యే విధానం మరియు పోషకాల శోషణను 3D లో చూడండి!",
          hi: "भोजन की पाचन यात्रा और विली (villi) द्वारा पोषक तत्वों के अवशोषण को 3D में देखें!"
        },
        description: {
          en: "Explore realistic 3D human digestive organs—mouth, salivary glands, esophagus, stomach, liver, gallbladder, pancreas, small & large intestines, and rectum. Select foods like Bread, Eggs, or Fruits to watch digestion and inspect microscopic villi absorbing glucose, amino acids, and fats.",
          te: "నోరు, అన్నవాహిక, జీర్ణాశయం, కాలేయం, క్లోమం మరియు ప్రేగుల ద్వారా ఆహారం ఎలా జీర్ణమవుతుందో 3D లో అన్వేషించండి.",
          hi: "मुंह, ग्रासनली, आमाशय, यकृत, अग्न्याशय और आंतों के माध्यम से भोजन के पाचन और पोषक तत्वों के अवशोषण का 3D अनुभव करें।"
        },
        minAgeLevel: "level2",
        difficulty: "intermediate",
        estimatedMinutes: 10,
        badgeId: "badge-digestion-master",
        learningObjective: {
          en: "Understand how mechanical and chemical digestion break down carbohydrates, proteins, and fats into absorbable nutrients.",
          te: "ఆహారంలోని కార్బోహైడ్రేట్లు, ప్రోటీన్లు, కొవ్వులు శరీరానికి ఉపయోగపడే పోషకాలుగా ఎలా మారతాయో తెలుసుకోండి.",
          hi: "समझें कि यांत्रिक और रासायनिक पाचन कार्बोहाइड्रेट, प्रोटीन और वसा को अवशोषित होने योग्य पोषक तत्वों में कैसे बदलते हैं।"
        },
        scientificExplanation: {
          en: "Digestion starts in the mouth with chewing and salivary amylase, continues in the stomach with HCl and pepsin, and finishes in the small intestine using bile and pancreatic enzymes. Millions of microscopic villi absorb glucose and amino acids into blood capillaries and fats into lacteals, while the large intestine reabsorbs water.",
          te: "జీర్ణక్రియ నోటిలో లాలాజలంతో మొదలై, జీర్ణాశయంలో ఆమ్లాలతో కొనసాగి, చిన్న ప్రేగులోని విల్లై ద్వారా పోషకాలను రక్తంలోకి చేరుస్తుంది.",
          hi: "पाचन मुंह में लार से शुरू होता है, आमाशय में अम्ल और पेप्सिन से आगे बढ़ता है, और छोटी आंत के विली द्वारा पोषक तत्व रक्त में अवशोषित होते हैं।"
        },
        realWorldApplication: {
          en: "Understanding digestion helps us choose balanced meals rich in complex carbs, proteins, healthy fats, and fiber for lifelong energy and gut health!",
          te: "జీర్ణక్రియను అర్థం చేసుకోవడం వల్ల సమతుల్య పోషకాహారం తీసుకోవడానికి సహాయపడుతుంది!",
          hi: "पाचन तंत्र को समझने से हमें संतुलित और पौष्टिक आहार चुनने में मदद मिलती है!"
        },
        equipment: [
          { id: "digestive-3d", name: { en: "3D Human Digestive Model", te: "3D జీర్ణవ్యవస్థ నమూనా", hi: "3D पाचन तंत्र मॉडल" }, icon: "Activity", color: "#e11d48", description: { en: "Interactive 10-organ tract", te: "10 అవయవాల నమూనా", hi: "10 अंगों का 3D मॉडल" } },
          { id: "villi-scope", name: { en: "Villi Nutrient Microscope", te: "విల్లై మైక్రోస్కోప్", hi: "विली माइक्रोस्कोप" }, icon: "Microscope", color: "#10b981", description: { en: "Capillary & lacteal absorption", te: "పోషకాల శోషణ", hi: "पोषक तत्व अवशोषण" } }
        ],
        steps: [
          { stepNumber: 1, title: { en: "Select a Food & Start Journey", te: "ఆహారాన్ని ఎంచుకుని ప్రారంభించండి", hi: "भोजन चुनें और यात्रा शुरू करें" }, instruction: { en: "Pick Bread, Eggs, Fruits, Vegetables, Milk, or Rice and press Start Digestion to trace the bolus.", te: "ఏదైనా ఆహారాన్ని ఎంచుకుని Start Digestion నొక్కండి.", hi: "कोई भी भोजन चुनें और Start Digestion दबाएं।" } },
          { stepNumber: 2, title: { en: "Inspect Each 3D Organ", te: "ప్రతి అవయవాన్ని పరిశీలించండి", hi: "प्रत्येक अंग का निरीक्षण करें" }, instruction: { en: "Click organs in the 3D scene (Stomach, Liver, Pancreas, Intestines) to zoom in and learn their enzymes.", te: "3D లో జీర్ణాశయం, కాలేయం, క్లోమం పై క్లిక్ చేసి వాటి పనితీరును తెలుసుకోండి.", hi: "3D में आमाशय, यकृत, अग्न्याशय पर क्लिक करें और उनके एंजाइम जानें।" } },
          { stepNumber: 3, title: { en: "Zoom Into Microscopic Villi", te: "విల్లై శోషణను చూడండి", hi: "सूक्ष्म विली अवशोषण देखें" }, instruction: { en: "Switch to the Villi Absorption Microscope to watch glucose, amino acids, and fats enter capillaries and lacteals.", te: "Villi Microscope లో పోషకాలు రక్తంలోకి ఎలా చేరుతాయో చూడండి.", hi: "विली माइक्रोस्कोप में ग्लूकोज, अमीनो एसिड और वसा का अवशोषण देखें।" } }
        ],
        quiz: [
          {
            id: "q-digest-1",
            question: { en: "Where does most nutrient absorption into the bloodstream take place?", te: "పోషకాల శోషణ ప్రధానంగా ఎక్కడ జరుగుతుంది?", hi: "रक्तप्रवाह में अधिकांश पोषक तत्वों का अवशोषण कहाँ होता है?" },
            options: [
              { en: "Small intestine (via microscopic villi)", te: "చిన్న ప్రేగు (విల్లై ద్వారా)", hi: "छोटी आंत (सूक्ष्म विली द्वारा)" },
              { en: "Esophagus", te: "అన్నవాహిక", hi: "ग्रासनली" },
              { en: "Salivary glands", te: "లాలాజల గ్రంథులు", hi: "लार ग्रंथियाँ" }
            ],
            correctIndex: 0,
            explanation: { en: "The small intestine is lined with millions of finger-like villi that absorb glucose, amino acids, and fats into blood and lymph!", te: "చిన్న ప్రేగులోని విల్లై పోషకాలను రక్తంలోకి శోషిస్తాయి!", hi: "छोटी आंत में मौजूद लाखों विली पोषक तत्वों को रक्त और लसीका में अवशोषित करते हैं!" }
          }
        ],
        xpReward: 220,
        starsReward: 4
      }
    ]
  },
  {
    id: "space",
    name: { en: "Space Lab", te: "అంతరిక్ష ప్రయోగశాల", hi: "अंतरिक्ष विज्ञान प्रयोगशाला" },
    title: { en: "Cosmic Planetarium & Solar System", te: "సౌర కుటుంబం & ఖగోళ అద్భుతాలు", hi: "सौर मंडल और ब्रह्मांडीय वेधशाला" },
    subtitle: { en: "Navigate 8 planetary orbits, watch Moon phases, and launch gravity rockets!", te: "గ్రహాల కక్ష్యలను చూడండి, రాకెట్లను ప్రయోగించండి!", hi: "8 ग्रहों की कक्षाओं का भ्रमण करें और रॉकेट लॉन्च करें!" },
    description: {
      en: "Gaze into a 3D planetarium filled with glowing celestial bodies, asteroid belts, planetary rings, and gravity physics simulators.",
      te: "సౌర మండలంలోని గ్రహాలు, చంద్రుని దశలు మరియు అంతరిక్ష గురుత్వాకర్షణను అన్వేషించండి.",
      hi: "चमकते ग्रहों, तारों और रॉकेट भौतिकी से भरे 3D तारामंडल का अनुभव करें।"
    },
    themeColor: "#6366f1",
    accentColor: "#818cf8",
    glowColor: "#4f46e5",
    icon: "Rocket",
    badgeTitle: { en: "Space Discoverer", te: "అంతరిక్ష అన్వేషకుడు", hi: "अंतरिक्ष खोजकर्ता" },
    portalPosition: [9, 0, -5],
    portalRotation: -Math.PI / 6,
    experiments: [
      {
        id: "space-solar-system",
        labCategory: "space",
        title: { en: "3D Solar System & 8 Planets Tour", te: "సౌర కుటుంబంలోని 8 గ్రహాల యాత్ర", hi: "सौर मंडल के 8 ग्रहों की 3D यात्रा" },
        tagline: { en: "Orbit the blazing Sun from rocky Mercury to icy Neptune!", te: "సూర్యుని చుట్టూ గ్రహాలు తిరిగే అందమైన దృశ్యాన్ని చూడండి!", hi: "बुध से नेपच्यून तक सूर्य की परिक्रमा करते ग्रहों को देखें!" },
        description: {
          en: "Explore all 8 planets revolving around the central star Sun. Click on Mercury, Venus, Earth, Mars, Jupiter, Saturn, Uranus, and Neptune to inspect their rings, size, and atmospheric temperatures.",
          te: "సూర్యుని చుట్టూ తిరిగే 8 గ్రహాల పరిమాణం, ఉష్ణోగ్రత మరియు ప్రత్యేకతలను తెలుసుకోండి.",
          hi: "सूर्य के चारों ओर चक्कर लगाते 8 ग्रहों का अन्वेषण करें और उनके रहस्यों को जानें।"
        },
        minAgeLevel: "level1",
        difficulty: "beginner",
        estimatedMinutes: 7,
        badgeId: "badge-solar-master",
        learningObjective: { en: "Memorize the order and distinct characteristics of all 8 planets in our solar system.", te: "సౌర కుటుంబంలోని 8 గ్రహాల క్రమాన్ని మరియు వాటి లక్షణాలను తెలుసుకోండి.", hi: "सौर मंडल के सभी 8 ग्रहों के क्रम और विशेषताओं को जानें।" },
        scientificExplanation: { en: "The Sun's immense gravity holds planets in elliptical orbits. Inner terrestrial planets are rocky; outer jovian planets are gas and ice giants.", te: "సూర్యుని గురుత్వాకర్షణ శక్తి వల్ల గ్రహాలు నిర్ణీత కక్ష్యలలో తిరుగుతాయి.", hi: "सूर्य का भारी गुरुत्वाकर्षण सभी ग्रहों को अपनी कक्षा में बांधे रखता है।" },
        realWorldApplication: { en: "Space agencies like NASA and ISRO send robotic orbiters and rovers to explore these planets!", te: "ఇస్రో మరియు నాసా వంటి సంస్థలు ఈ గ్రహాలపైకి రోవర్లను పంపుతున్నాయి.", hi: "ISRO और NASA जैसी एजेंसियां इन ग्रहों की खोज के लिए उपग्रह भेजती हैं!" },
        equipment: [
          { id: "sun-star", name: { en: "Central Sun", te: "సూర్యుడు", hi: "सूर्य" }, icon: "Sun", color: "#f59e0b", description: { en: "Yellow dwarf star", te: "నక్షత్రం", hi: "तारा" } },
          { id: "orbit-slider", name: { en: "Orbital Speed Slider", te: "కక్ష్య వేగం నియంత్రణ", hi: "कक्षा गति नियंत्रण" }, icon: "FastForward", color: "#38bdf8", description: { en: "Speed up planetary orbits", te: "వేగాన్ని పెంచండి", hi: "गति बढ़ाएं" } }
        ],
        steps: [
          { stepNumber: 1, title: { en: "Explore Rocky Inner Planets", te: "రాతి గ్రహాలను పరిశీలించండి", hi: "आंतरिक चट्टानी ग्रह देखें" }, instruction: { en: "Inspect Mercury, hot Venus, our vibrant Earth, and red dusty Mars.", te: "బుధుడు, శుక్రుడు, భూమి మరియు అంగారక గ్రహాలను పరిశీలించండి.", hi: "बुध, शुक्र, पृथ्वी और मंगल ग्रहों को देखें।" } },
          { stepNumber: 2, title: { en: "Inspect Gas Giant Jupiter & Saturn", te: "బృహస్పతి మరియు శని గ్రహాలను చూడండి", hi: "बृहस्पति और शनि के छल्ले देखें" }, instruction: { en: "Click massive Jupiter with its Great Red Spot and Saturn with its dazzling icy rings!", te: "అతిపెద్ద గ్రహమైన బృహస్పతిని, అందమైన వలయాలు గల శని గ్రహాన్ని చూడండి!", hi: "विशाल बृहस्पति और खूबसूरत छल्लों वाले शनि ग्रह को देखें!" } },
          { stepNumber: 3, title: { en: "Journey to Ice Giants", te: "మంచు గ్రహాల వద్దకు వెళ్లండి", hi: "बर्फ के दिग्गजों की यात्रा" }, instruction: { en: "Fly past tilted turquoise Uranus to distant stormy blue Neptune.", te: "దూరంగా ఉన్న యురేనస్ మరియు నెప్ట్యూన్ గ్రహాలను అన్వేషించండి.", hi: "यूरेनस और सबसे दूर स्थित नीले नेपच्यून ग्रह को देखें।" } }
        ],
        quiz: [
          {
            id: "q-spc-1",
            question: { en: "Which is the largest planet in our solar system?", te: "సౌర కుటుంబంలో అత్యంత పెద్ద గ్రహం ఏది?", hi: "हमारे सौर मंडल का सबसे बड़ा ग्रह कौन सा है?" },
            options: [
              { en: "Jupiter", te: "బృహస్పతి (గురుడు)", hi: "बृहस्पति (जुपिटर)" },
              { en: "Mars", te: "అంగారకుడు (కుజుడు)", hi: "मंगल" },
              { en: "Earth", te: "భూమి", hi: "पृथ्वी" }
            ],
            correctIndex: 0,
            explanation: { en: "Jupiter is so gigantic that over 1,300 Earths could fit inside it!", te: "బృహస్పతి గ్రహం లోపల 1,300 భూములు సరిపోతాయి!", hi: "बृहस्पति इतना विशाल है कि इसमें 1300 से अधिक पृथ्वी समा सकती हैं!" }
          }
        ],
        xpReward: 200,
        starsReward: 3
      },
      {
        id: "space-earth-rotation",
        labCategory: "space",
        title: { en: "Day, Night & Earth's Axial Tilt", te: "పగలు, రాత్రి మరియు భూభ్రమణం", hi: "दिन-रात और पृथ्वी का घूर्णन" },
        tagline: { en: "Spin the globe towards sunlight to watch daytime become midnight!", te: "భూమి తన చుట్టూ తాను తిరుగుతూ పగలు, రాత్రులను ఎలా ఏర్పరుస్తుందో చూడండి!", hi: "पृथ्वी को घुमाकर देखें कि दिन और रात कैसे बनते हैं!" },
        description: {
          en: "Illuminate a 3D Earth globe with sunlight from one side. Spin the planet on its 23.5° axial tilt to observe dawn, noon, sunset, and starlit night across India and other continents.",
          te: "సూర్యకాంతి భూమిపై పడినప్పుడు ఒక వైపు పగలు, మరొక వైపు రాత్రి ఎలా ఏర్పడుతుందో గమనించండి.",
          hi: "सूरज की रोशनी में 3D पृथ्वी को घुमाएं और देखें कि कैसे दिन और रात का चक्र चलता है।"
        },
        minAgeLevel: "level1",
        difficulty: "beginner",
        estimatedMinutes: 5,
        badgeId: "badge-rotation-master",
        learningObjective: { en: "Understand that Earth rotates eastward once every 24 hours, causing the cycle of day and night.", te: "భూమి 24 గంటలకు ఒకసారి తిరగడం వల్ల పగలు, రాత్రులు ఏర్పడతాయని తెలుసుకోండి.", hi: "समझें कि पृथ्वी 24 घंटे में एक चक्कर पूरा करती है जिससे दिन-रात होते हैं।" },
        scientificExplanation: { en: "The half of Earth facing the Sun experiences daylight; the opposite side in Earth's shadow experiences night.", te: "సూర్యునికి ఎదురుగా ఉన్న భాగంలో పగలు, నీడ పడిన భాగంలో రాత్రి ఉంటుంది.", hi: "सूर्य के सामने वाले भाग में दिन और पीछे वाले भाग में रात होती है।" },
        realWorldApplication: { en: "Time zones across the world (IST, UTC, EST) exist because Earth rotates relative to the Sun!", te: "భూభ్రమణం వల్లే ప్రపంచంలో వేర్వేరు దేశాలలో వేర్వేరు సమయాలు ఉంటాయి.", hi: "अलग-अलग देशों में समय क्षेत्र (Time Zones) पृथ्वी के घूमने के कारण ही होते हैं!" },
        equipment: [
          { id: "earth-globe-3d", name: { en: "3D Earth Globe", te: "3D భూగోళం", hi: "3D पृथ्वी ग्लोब" }, icon: "Globe", color: "#38bdf8", description: { en: "23.5° tilted axis", te: "వాలిన అక్షం గల భూమి", hi: "23.5° झुकी हुई पृथ्वी" } }
        ],
        steps: [
          { stepNumber: 1, title: { en: "Identify Daytime Hemisphere", te: "పగటి భాగాన్ని గుర్తించండి", hi: "दिन वाला भाग पहचानें" }, instruction: { en: "Look at the illuminated side receiving golden sunlight.", te: "సూర్యకాంతి పడుతున్న పగటి ప్రాంతాన్ని చూడండి.", hi: "धूप से चमकते हुए दिन वाले हिस्से को देखें।" } },
          { stepNumber: 2, title: { en: "Rotate Globe 180°", te: "భూమిని 180° తిప్పండి", hi: "ग्लोब को 180° घुमाएं" }, instruction: { en: "Spin the globe eastward to see daylight transition into sunset and dark starry night.", te: "భూమిని తూర్పు దిశగా తిప్పి రాత్రిగా మారడాన్ని గమనించండి.", hi: "ग्लोब को घुमाएं और दिन को रात में बदलते देखें।" } }
        ],
        quiz: [
          {
            id: "q-rot-1",
            question: { en: "How many hours does it take Earth to complete one full rotation on its axis?", te: "భూమి తన చుట్టూ తాను ఒకసారి తిరగడానికి ఎన్ని గంటలు పడుతుంది?", hi: "पृथ्वी को अपनी धुरी पर एक चक्कर पूरा करने में कितने घंटे लगते हैं?" },
            options: [
              { en: "24 Hours (1 Day)", te: "24 గంటలు (1 రోజు)", hi: "24 घंटे (1 दिन)" },
              { en: "12 Hours", te: "12 గంటలు", hi: "12 घंटे" },
              { en: "365 Days", te: "365 రోజులు", hi: "365 दिन" }
            ],
            correctIndex: 0,
            explanation: { en: "Earth rotates on its axis once every 24 hours (1 day) and orbits the Sun once every 365.25 days (1 year)!", te: "భూభ్రమణానికి 24 గంటలు, సూర్యుని చుట్టూ తిరగడానికి 365 రోజులు పడుతుంది!", hi: "पृथ्वी को एक चक्कर लगाने में 24 घंटे और सूर्य की परिक्रमा में 365 दिन लगते हैं!" }
          }
        ],
        xpReward: 160,
        starsReward: 3
      },
      {
        id: "space-moon-phases",
        labCategory: "space",
        title: { en: "Lunar Phases: From New Moon to Full Moon", te: "చంద్రుని దశలు: అమావాస్య నుండి పౌర్ణమి వరకు", hi: "चंद्रमा की कलाएं: अमावस्या से पूर्णिमा तक" },
        tagline: { en: "Orbit the Moon around Earth to witness crescents, quarters, and gibbous moons!", te: "చంద్రుడు భూమి చుట్టూ తిరుగుతూ ఏర్పరిచే వివిధ రూపాలను చూడండి!", hi: "चंद्रमा की 8 विभिन्न कलाओं (New Moon से Full Moon) को देखें!" },
        description: {
          en: "Watch the Moon orbit Earth over a 29.5-day synodic month. See how Sun-Earth-Moon angles create the New Moon, Waxing Crescent, First Quarter, Full Moon, and Waning phases as viewed from Earth.",
          te: "భూమి చుట్టూ చంద్రుడు తిరిగేటప్పుడు కాంతి పడే కోణాల ఆధారంగా చంద్రుని దశలను పరిశీలించండి.",
          hi: "देखें कि सूर्य और पृथ्वी के सापेक्ष चंद्रमा की स्थिति बदलने से पूर्णिमा और अमावस्या कैसे बनती हैं।"
        },
        minAgeLevel: "level2",
        difficulty: "intermediate",
        estimatedMinutes: 6,
        badgeId: "badge-moon-master",
        learningObjective: { en: "Understand that Moon phases are caused by changing angles of reflected sunlight, not Earth's shadow.", te: "సూర్యకాంతి ప్రతిబింబం ఆధారంగా చంద్రుని దశలు ఏర్పడతాయని తెలుసుకోండి.", hi: "समझें कि चंद्रमा की कलाएं सूर्य के प्रकाश के परावर्तन के कारण बदलती हैं।" },
        scientificExplanation: { en: "The Moon does not produce its own light; it reflects sunlight. As it circles Earth, we see varying fractions of the sunlit lunar hemisphere.", te: "చంద్రునికి స్వయం ప్రకాశం లేదు, అది సూర్యకాంతిని ప్రతిబింబిస్తుంది.", hi: "चंद्रमा का अपना प्रकाश नहीं होता, यह सूर्य के प्रकाश को परावर्तित करता है।" },
        realWorldApplication: { en: "Ocean tides and traditional calendars across India are timed to lunar phases!", te: "సముద్రపు అలలు మరియు మన పంచాంగ క్యాలెండర్లు చంద్రుని దశలపై ఆధారపడి ఉంటాయి.", hi: "समुद्र में ज्वार-भाटा चंद्रमा के गुरुत्वाकर्षण और कलाओं से संबंधित है!" },
        equipment: [
          { id: "moon-3d", name: { en: "3D Moon Orbit Rig", te: "3D చంద్రుని నమూనా", hi: "3D चंद्रमा मॉडल" }, icon: "Moon", color: "#cbd5e1", description: { en: "Lunar surface with craters", te: "గుంతలతో కూడిన చంద్రుని ఉపరితలం", hi: "चंद्रमा की सतह" } }
        ],
        steps: [
          { stepNumber: 1, title: { en: "Observe New Moon (Amavasya)", te: "అమావాస్యను పరిశీలించండి", hi: "अमावस्या (New Moon) देखें" }, instruction: { en: "When the Moon is between Earth and Sun, its dark unlit side faces Earth.", te: "చంద్రుని చీకటి భాగం భూమి వైపు ఉన్నప్పుడు అమావాస్య ఏర్పడుతుంది.", hi: "जब चंद्रमा का अंधेरा भाग पृथ्वी के सामने होता है तो अमावस्या होती है।" } },
          { stepNumber: 2, title: { en: "Orbit to First Quarter", te: "అర్ధచంద్రుని చూడండి", hi: "आधा चंद्रमा देखें" }, instruction: { en: "Advance the Moon 90° to observe a crisp half-illuminated disk in the night sky.", te: "చంద్రుడు సగభాగం వెలుగుతూ కనిపించడాన్ని చూడండి.", hi: "चंद्रमा को 90° घुमाएं और आधा चमकता हुआ चंद्रमा देखें।" } },
          { stepNumber: 3, title: { en: "Reach Full Moon (Purnima)", te: "పౌర్ణమిని చూడండి", hi: "पूर्णिमा (Full Moon) देखें" }, instruction: { en: "When Earth is between Sun and Moon, the entire sunlit face radiates brilliant white light!", te: "సంపూర్ణంగా వెలిగే పౌర్ణమి చంద్రుని అందాన్ని చూడండి!", hi: "जब पूरी सतह चमकती है तो खूबसूरत पूर्णिमा बनती है!" } }
        ],
        quiz: [
          {
            id: "q-moon-1",
            question: { en: "Does the Moon produce its own light like a star?", te: "చంద్రుడు నక్షత్రంలా తన సొంత వెలుగుని ఉత్పత్తి చేయగలడా?", hi: "क्या चंद्रमा का अपना प्रकाश होता है?" },
            options: [
              { en: "No, the Moon reflects light from the Sun", te: "లేదు, చంద్రుడు సూర్యకాంతిని ప్రతిబింబిస్తాడు", hi: "नहीं, चंद्रमा सूर्य के प्रकाश को परावर्तित करता है" },
              { en: "Yes, it glows with electric crystals", te: "అవును, దానికే సొంత వెలుగు ఉంది", hi: "हाँ, वह अपने आप चमकता है" }
            ],
            correctIndex: 0,
            explanation: { en: "The Moon has no internal light source; moonlight is reflected sunlight!", te: "వెన్నెల అనేది సూర్యుని నుండి ప్రతిబింబించే కాంతి మాత్రమే!", hi: "चांदनी वास्तव में सूर्य के प्रकाश का परावर्तन है!" }
          }
        ],
        xpReward: 190,
        starsReward: 3
      },
      {
        id: "space-gravity-rocket",
        labCategory: "space",
        title: { en: "Space Gravity & Multi-World Rocket Launcher", te: "అంతరిక్ష గురుత్వాకర్షణ & రాకెట్ ప్రయోగం", hi: "रॉकेट लॉन्च और ग्रहों का गुरुत्वाकर्षण" },
        tagline: { en: "Launch rockets on Moon (1.6 m/s²), Mars (3.7 m/s²), and Jupiter (24.8 m/s²)!", te: "చంద్రుడు, అంగారకుడు మరియు బృహస్పతిపై రాకెట్లను ప్రయోగించి చూడండి!", hi: "चंद्रमा, मंगल और बृहस्पति पर अलग-अलग गुरुत्वाकर्षण में रॉकेट उड़ाएं!" },
        description: {
          en: "Load propellant into a 3D satellite rocket. Choose your launch world to feel how low gravity on the Moon makes the rocket soar into the sky with ease, while super-gravity on Jupiter pulls it down fast!",
          te: "వివిధ గ్రహాల గురుత్వాకర్షణ ఆధారంగా రాకెట్ ఎంత ఎత్తుకు ఎగురుతుందో పరీక్షించండి.",
          hi: "चंद्रमा, पृथ्वी और बृहस्पति के अलग-अलग गुरुत्वाकर्षण में रॉकेट लॉन्च करके ऊंचाई की तुलना करें।"
        },
        minAgeLevel: "level2",
        difficulty: "intermediate",
        estimatedMinutes: 6,
        badgeId: "badge-rocket-master",
        learningObjective: { en: "Understand how planetary mass determines surface gravitational pull and escape velocity.", te: "గ్రహాల ద్రవ్యరాశి ఆధారంగా గురుత్వాకర్షణ బలం ఎలా మారుతుందో తెలుసుకోండి.", hi: "समझें कि ग्रहों का द्रव्यमान गुरुत्वाकर्षण खिंचाव को कैसे प्रभावित करता है।" },
        scientificExplanation: { en: "Weight = Mass × Gravity (W = m·g). Earth's g is 9.8 m/s², the Moon is 1/6th of Earth (1.6 m/s²), and Jupiter is 2.5x heavier (24.8 m/s²).", te: "చంద్రునిపై గురుత్వాకర్షణ తక్కువ కాబట్టి రాకెట్ చాలా ఎత్తుకు ఎగురుతుంది.", hi: "चंद्रमा पर गुरुत्वाकर्षण पृथ्वी से 6 गुना कम है, इसलिए वहां चीजें ऊंची उड़ती हैं!" },
        realWorldApplication: { en: "ISRO's Chandrayaan missions required precise lunar gravity calculations to land softly on the Moon's South Pole!", te: "ఇస్రో చంద్రయాన్ ప్రయోగాలు ఈ గురుత్వాకర్షణ లెక్కల ఆధారంగానే విజయవంతమయ్యాయి.", hi: "ISRO के चंद्रयान मिशन में सटीक चंद्र गुरुत्वाकर्षण गणना का उपयोग किया गया था!" },
        equipment: [
          { id: "rocket-3d", name: { en: "Polar Satellite Launch Vehicle", te: "ఉపగ్రహ రాకెట్", hi: "रॉकेट लॉन्च वाहन" }, icon: "Rocket", color: "#ef4444", description: { en: "Multi-stage rocket", te: "బహుళ దశల రాకెట్", hi: "रॉकेट" } },
          { id: "world-selector", name: { en: "Gravity Destination Selector", te: "గ్రహాల ఎంపిక", hi: "ग्रह चयनकर्ता" }, icon: "MapPin", color: "#10b981", description: { en: "Moon, Mars, Earth, Jupiter", te: "చంద్రుడు, అంగారకుడు, భూమి", hi: "गंतव्य चुनें" } }
        ],
        steps: [
          { stepNumber: 1, title: { en: "Launch on Earth (g = 9.8 m/s²)", te: "భూమిపై ప్రయోగించండి", hi: "पृथ्वी पर लॉन्च करें" }, instruction: { en: "Ignite engines on Earth: observe the rocket reach a peak altitude of 500 meters.", te: "భూమిపై రాకెట్‌ను ప్రయోగించి ఎత్తును గమనించండి.", hi: "पृथ्वी पर रॉकेट लॉन्च करें और 500 मीटर की ऊंचाई देखें।" } },
          { stepNumber: 2, title: { en: "Launch on the Moon (g = 1.6 m/s²)", te: "చంద్రునిపై ప్రయోగించండి", hi: "चंद्रमा पर लॉन्च करें" }, instruction: { en: "Ignite on the Moon: with 6x weaker gravity, the same rocket shoots 3,000 meters high!", te: "చంద్రునిపై తక్కువ గురుత్వాకర్షణ వల్ల రాకెట్ 6 రెట్లు ఎక్కువ ఎత్తుకు చేరుతుంది!", hi: "चंद्रमा पर कम गुरुत्वाकर्षण के कारण रॉकेट 3000 मीटर ऊंचा उड़ेगा!" } },
          { stepNumber: 3, title: { en: "Launch on Jupiter (g = 24.8 m/s²)", te: "బృహస్పతిపై ప్రయోగించండి", hi: "बृहस्पति पर लॉन्च करें" }, instruction: { en: "Try on Jupiter: crushing gravity pulls the rocket back down rapidly!", te: "బృహస్పతిపై భారీ గురుత్వాకర్షణ రాకెట్‌ను త్వరగా కిందకు లాగేస్తుంది!", hi: "बृहस्पति के भारी गुरुत्वाकर्षण के कारण रॉकेट ज्यादा ऊपर नहीं जा पाता!" } }
        ],
        quiz: [
          {
            id: "q-rkt-1",
            question: { en: "How does your weight on the Moon compare to your weight on Earth?", te: "చంద్రునిపై మీ బరువు భూమిపై బరువుతో పోలిస్తే ఎలా ఉంటుంది?", hi: "चंद्रमा पर आपका वजन पृथ्वी के वजन की तुलना में कैसा होगा?" },
            options: [
              { en: "You weigh 1/6th of your Earth weight (much lighter!)", te: "భూమిపై బరువులో 6వ వంతు మాత్రమే ఉంటుంది (చాలా తేలికగా!)", hi: "आप पृथ्वी के वजन का केवल 1/6वां हिस्सा वजन महसूस करेंगे!" },
              { en: "You weigh 10 times more", te: "10 రెట్లు ఎక్కువ బరువు ఉంటారు", hi: "आप 10 गुना भारी हो जाएंगे" }
            ],
            correctIndex: 0,
            explanation: { en: "Because the Moon has less mass than Earth, its gravity is only 1/6th as strong!", te: "చంద్రుని ద్రవ్యరాశి తక్కువగా ఉండడం వల్ల అక్కడ బరువు 6 రెట్లు తక్కువగా ఉంటుంది!", hi: "चंद्रमा का गुरुत्वाकर्षण पृथ्वी से 6 गुना कम है, इसलिए वहां आप बहुत हल्का महसूस करेंगे!" }
          }
        ],
        xpReward: 220,
        starsReward: 3
      },
      {
        id: "space-satellite-orbit",
        labCategory: "space",
        title: {
          en: "Satellite Orbit & Space Communication",
          te: "ఉపగ్రహ కక్ష్య & అంతరిక్ష కమ్యూనికేషన్",
          hi: "उपग्रह कक्षा और अंतरिक्ष संचार"
        },
        tagline: {
          en: "Explore LEO, MEO, and GEO orbits and beam signals to ground stations!",
          te: "LEO, MEO, GEO కక్ష్యలను పరిశీలించి భూమి స్టేషన్లకు సిగ్నల్స్ పంపండి!",
          hi: "LEO, MEO और GEO कक्षाओं का अन्वेषण करें और पृथ्वी स्टेशन से संचार करें!"
        },
        description: {
          en: "Launch and adjust artificial satellites around a realistic 3D Earth. Compare Low Earth (LEO), Medium Earth (MEO), and Geostationary (GEO) orbits, calculate Keplerian orbital velocity and period, and observe live communication beams!",
          te: "భూమి చుట్టూ ఉపగ్రహాల కక్ష్య వేగం, ఎత్తు మరియు కమ్యూనికేషన్ సిగ్నల్స్‌ను 3D లో అర్థం చేసుకోండి.",
          hi: "पृथ्वी के चारों ओर कृत्रिम उपग्रहों की कक्षा, गति, आवर्तकाल और संचार सिग्नल का 3D अनुभव करें।"
        },
        minAgeLevel: "level2",
        difficulty: "intermediate",
        estimatedMinutes: 8,
        badgeId: "badge-satellite-master",
        learningObjective: {
          en: "Understand how orbital altitude determines satellite velocity, orbital period, and communication coverage across LEO, MEO, and GEO.",
          te: "ఉపగ్రహ ఎత్తు ఆధారంగా కక్ష్య వేగం మరియు కమ్యూనికేషన్ ఎలా మారుతుందో తెలుసుకోండి.",
          hi: "समझें कि ऊंचाई से उपग्रह की गति, आवर्तकाल और संचार क्षेत्र कैसे बदलता है।"
        },
        scientificExplanation: {
          en: "Gravity weakens with distance: satellites in LEO (420 km) orbit Earth in ~93 minutes at 7.66 km/s, while GEO satellites (35,786 km) take 24 hours—matching Earth's spin to hover over one region!",
          te: "LEO ఉపగ్రహాలు 93 నిమిషాల్లో భూమి చుట్టూ తిరుగుతాయి; GEO ఉపగ్రహాలు 24 గంటల్లో తిరుగుతూ ఒకే ప్రాంతంపై స్థిరంగా కనిపిస్తాయి!",
          hi: "LEO उपग्रह ~93 मिनट में चक्कर लगाते हैं जबकि GEO उपग्रह 24 घंटे में पृथ्वी के साथ घूमते हुए एक ही क्षेत्र के ऊपर स्थिर रहते हैं!"
        },
        realWorldApplication: {
          en: "GPS navigation, weather forecasting, satellite TV, and global internet all rely on LEO, MEO, and GEO satellite networks!",
          te: "GPS నావిగేషన్, వాతావరణ అంచనాలు మరియు ఇంటర్నెట్ ఉపగ్రహాలపై ఆధారపడి ఉంటాయి.",
          hi: "GPS नेविगेशन, मौसम पूर्वानुमान और उपग्रह टीवी इन कक्षाओं पर काम करते हैं!"
        },
        equipment: [
          { id: "comms-sat", name: { en: "Communication Satellite", te: "కమ్యూనికేషన్ ఉపగ్రహం", hi: "संचार उपग्रह" }, icon: "Radio", color: "#38bdf8", description: { en: "Solar-powered orbital relay", te: "సౌర ఉపగ్రహం", hi: "सौर उपग्रह" } }
        ],
        steps: [
          { stepNumber: 1, title: { en: "Explore LEO (420 km)", te: "LEO కక్ష్యను చూడండి", hi: "LEO कक्षा देखें" }, instruction: { en: "Observe how fast a Low Earth Orbit satellite completes an orbit (~93 min).", te: "LEO ఉపగ్రహం ఎంత వేగంగా భూమి చుట్టూ తిరుగుతుందో చూడండి.", hi: "देखें कि LEO उपग्रह कितनी तेजी से (~93 मिनट) चक्कर लगाता है।" } },
          { stepNumber: 2, title: { en: "Switch to MEO & GEO", te: "MEO & GEO కక్ష్యలను మార్చండి", hi: "MEO और GEO चुनें" }, instruction: { en: "Compare 12-hour GPS (MEO) and 24-hour Geostationary (GEO) orbits.", te: "MEO (12 గంటలు) మరియు GEO (24 గంటలు) కక్ష్యలను పోల్చండి.", hi: "12 घंटे की MEO और 24 घंटे की GEO कक्षाओं की तुलना करें।" } },
          { stepNumber: 3, title: { en: "Observe Signal Beams", te: "సిగ్నల్ బీమ్‌లను పరిశీలించండి", hi: "संचार सिग्नल देखें" }, instruction: { en: "Watch live radio links connect the satellite to Earth ground stations!", te: "ఉపగ్రహం నుండి భూమి స్టేషన్‌కు వెళ్లే సిగ్నల్స్‌ను గమనించండి!", hi: "उपग्रह और पृथ्वी स्टेशन के बीच रेडियो सिग्नल जुड़ते देखें!" } }
        ],
        quiz: [
          {
            id: "q-sat-1",
            question: { en: "Why does a Geostationary (GEO) satellite appear to hover over the same spot on Earth?", te: "GEO ఉపగ్రహం భూమిపై ఒకే ప్రాంతంలో స్థిరంగా ఉన్నట్లు ఎందుకు కనిపిస్తుంది?", hi: "भू-स्थिर (GEO) उपग्रह पृथ्वी के एक ही स्थान के ऊपर स्थिर क्यों दिखाई देता है?" },
            options: [
              { en: "Its 24-hour orbital period matches Earth's 24-hour rotation", te: "దాని 24 గంటల కక్ష్య కాలం భూమి భ్రమణ కాలానికి సమానం", hi: "इसका 24 घंटे का आवर्तकाल पृथ्वी के घूर्णन से मेल खाता है" },
              { en: "It does not move in space at all", te: "అది అంతరిక్షంలో కదలదు", hi: "यह अंतरिक्ष में बिल्कुल नहीं हिलता" }
            ],
            correctIndex: 0,
            explanation: { en: "At 35,786 km altitude, a satellite orbits once every 24 hours—staying synchronized with Earth's spin!", te: "35,786 కి.మీ ఎత్తులో ఉపగ్రహం 24 గంటల్లో ఒక భ్రమణం పూర్తి చేస్తుంది!", hi: "35,786 किमी की ऊंचाई पर उपग्रह 24 घंटे में एक परिक्रमा पूरी करता है!" }
          }
        ],
        xpReward: 195,
        starsReward: 4
      },
      {
        id: "space-asteroids-comets",
        labCategory: "space",
        title: {
          en: "Asteroids, Comets & Meteor Impact Simulator",
          te: "గ్రహశకలాలు, తోకచుక్కలు & ఉల్కాపాత సిమ్యులేటర్",
          hi: "क्षुद्रग्रह, धूमकेतु और उल्का प्रभाव सिम्युलेटर"
        },
        tagline: {
          en: "Explore the Asteroid Belt, watch comet tails, and simulate planetary impacts!",
          te: "గ్రహశకల వలయం, తోకచుక్క తోక మరియు ఉల్కాపాత శక్తిని 3D లో చూడండి!",
          hi: "क्षुद्रग्रह बेल्ट, धूमकेतु की पूंछ देखें और ग्रह पर उल्का प्रभाव का परीक्षण करें!"
        },
        description: {
          en: "Tour the rocky Asteroid Belt between Mars and Jupiter, watch a comet's glowing ion tail point away from the Sun, and launch asteroids of varying size, composition, and speed to calculate kinetic energy and crater size!",
          te: "అంగారకుడు మరియు బృహస్పతి మధ్య గ్రహశకలాలను, తోకచుక్కను మరియు ఉల్కాపాత గతిశక్తిని 3D లో పరిశీలించండి.",
          hi: "मंगल और बृहस्पति के बीच क्षुद्रग्रह बेल्ट देखें और विभिन्न आकार व गति के उल्कापिंडों की गतिज ऊर्जा और क्रेटर का विश्लेषण करें।"
        },
        minAgeLevel: "level3",
        difficulty: "advanced",
        estimatedMinutes: 9,
        badgeId: "badge-asteroid-master",
        learningObjective: {
          en: "Understand asteroids, comets, solar-wind comet tails, and how mass and velocity determine kinetic impact energy (E = ½mv²).",
          te: "గ్రహశకలాలు, తోకచుక్కలు మరియు ఉల్కాపాత గతిశక్తి (E = ½mv²) గురించి తెలుసుకోండి.",
          hi: "क्षुद्रग्रहों, धूमकेतु की पूंछ और गतिज ऊर्जा (E = ½mv²) के प्रभाव को समझें।"
        },
        scientificExplanation: {
          en: "Comet tails always point away from the Sun due to solar wind and radiation pressure. In planetary impacts, kinetic energy E = ½mv² grows with the square of velocity—making fast asteroids extraordinarily energetic!",
          te: "సౌర గాలుల వల్ల తోకచుక్క తోక ఎల్లప్పుడూ సూర్యునికి వ్యతిరేక దిశలో ఉంటుంది. గతిశక్తి E = ½mv² వేగం పెరిగేకొద్దీ భారీగా పెరుగుతుంది!",
          hi: "सौर पवन के कारण धूमकेतु की पूंछ हमेशा सूर्य से दूर की ओर रहती है, और गतिज ऊर्जा E = ½mv² वेग के वर्ग के साथ बढ़ती है!"
        },
        realWorldApplication: {
          en: "NASA's DART mission and planetary defense observatories track near-Earth asteroids to protect our planet!",
          te: "NASA యొక్క DART మిషన్ భూమికి దగ్గరగా వచ్చే గ్రహశకలాలను పర్యవేక్షిస్తుంది.",
          hi: "NASA का DART मिशन पृथ्वी के करीब आने वाले क्षुद्रग्रहों से ग्रह की सुरक्षा का अध्ययन करता है!"
        },
        equipment: [
          { id: "impact-lab", name: { en: "Kinetic Impact Simulator", te: "గతిశక్తి ఇంపాక్ట్ సిమ్యులేటర్", hi: "गतिज प्रभाव सिम्युलेटर" }, icon: "Flame", color: "#f97316", description: { en: "E = ½mv² crater lab", te: "క్రేటర్ ల్యాబ్", hi: "क्रेटर सिम्युलेटर" } }
        ],
        steps: [
          { stepNumber: 1, title: { en: "Tour Asteroid Belt & Comet", te: "గ్రహశకల వలయాన్ని చూడండి", hi: "क्षुद्रग्रह बेल्ट और धूमकेतु देखें" }, instruction: { en: "Watch the rocky belt orbit between Mars & Jupiter and notice the comet tail pointing away from the Sun.", te: "సూర్యునికి వ్యతిరేక దిశలో ఉండే తోకచుక్క తోకను గమనించండి.", hi: "देखें कि धूमकेतु की पूंछ हमेशा सूर्य से दूर क्यों रहती है।" } },
          { stepNumber: 2, title: { en: "Set Asteroid Size & Speed", te: "పరిమాణం & వేగాన్ని ఎంచుకోండి", hi: "आकार और वेग चुनें" }, instruction: { en: "Choose Rocky, Iron, or Icy composition and adjust diameter & velocity.", te: "రాయి, ఇనుము లేదా మంచు గ్రహశకలాన్ని ఎంచుకుని వేగాన్ని మార్చండి.", hi: "चट्टानी, लोहा या बर्फीला प्रकार चुनें और व्यास व वेग सेट करें।" } },
          { stepNumber: 3, title: { en: "Launch Planetary Impact", te: "ఉల్కాపాతాన్ని ప్రయోగించండి", hi: "प्रभाव परीक्षण करें" }, instruction: { en: "Launch the asteroid and compare kinetic energy (MT TNT) and crater diameter!", te: "ఉల్కాపాతాన్ని ప్రయోగించి గతిశక్తి మరియు క్రేటర్ పరిమాణాన్ని పరిశీలించండి!", hi: "उल्कापिंड लॉन्च करें और गतिज ऊर्जा व क्रेटर का आकार देखें!" } }
        ],
        quiz: [
          {
            id: "q-ast-1",
            question: { en: "Which direction does a comet's glowing ion tail always point?", te: "తోకచుక్క తోక ఎల్లప్పుడూ ఏ దిశలో ఉంటుంది?", hi: "धूमकेतु की चमकती पूंछ हमेशा किस दिशा में होती है?" },
            options: [
              { en: "Away from the Sun (pushed by solar wind)", te: "సూర్యునికి వ్యతిరేక దిశలో (సౌర గాలుల వల్ల)", hi: "सूर्य से दूर की ओर (सौर पवन के कारण)" },
              { en: "Directly toward the Sun", te: "సూర్యుని వైపు", hi: "सीधे सूर्य की ओर" }
            ],
            correctIndex: 0,
            explanation: { en: "Solar wind and radiation pressure push ionized gas directly away from the Sun regardless of the comet's travel direction!", te: "సౌర గాలులు తోకచుక్క వాయువులను ఎల్లప్పుడూ సూర్యునికి వ్యతిరేక దిశలో నెడతాయి!", hi: "सौर पवन हमेशा आयनित गैस को सूर्य से दूर धकेलती है!" }
          }
        ],
        xpReward: 210,
        starsReward: 4
      }
    ]
  },
  {
    id: "environment",
    name: { en: "Environment Lab", te: "పర్యావరణ ప్రయోగశాల", hi: "पर्यावरण विज्ञान प्रयोगशाला" },
    title: { en: "Eco-Station & Climate Simulator", te: "వాతావరణం & పర్యావరణ వ్యవస్థ", hi: "जलवायु और पर्यावरण वेधशाला" },
    subtitle: { en: "Generate rainstorms, explore the water cycle, and recycle to heal Earth!", te: "వర్షాలు కురిపించండి, నీటి చక్రాన్ని చూడండి, భూమిని రక్షించండి!", hi: "बारिश बनाएं, जल चक्र देखें और पर्यावरण को स्वच्छ रखें!" },
    description: {
      en: "Interact with dynamic weather domes, cloud condensation simulators, ecosystem balancing webs, and zero-waste recycling sorting systems.",
      te: "నీటి చక్రం, వర్షపాతం మరియు పర్యావరణ పరిరక్షణ పద్ధతులను అన్వేషించండి.",
      hi: "जल चक्र, बादलों के बनने, मौसम और रीसाइक्लिंग के विज्ञान को समझें।"
    },
    themeColor: "#14b8a6",
    accentColor: "#2dd4bf",
    glowColor: "#0d9488",
    icon: "CloudRain",
    badgeTitle: { en: "Eco Warrior", te: "పర్యావరణ రక్షకుడు", hi: "पर्यावरण रक्षक" },
    portalPosition: [11.6, 0, -1.8],
    portalRotation: -Math.PI / 5.2,
    experiments: [
      {
        id: "env-water-cycle",
        labCategory: "environment",
        title: { en: "The Great Water Cycle: Evaporation, Cloud & Rain", te: "జల చక్రం: బాష్పీభవనం, మేఘాలు & వర్షం", hi: "महान जल चक्र: वाष्पीकरण, बादल और वर्षा" },
        tagline: { en: "Follow water droplets as they evaporate from oceans and fall as rain!", te: "సముద్రం నుండి ఆవిరై మేఘాలుగా మారి వర్షం కురిసే విధానాన్ని చూడండి!", hi: "समुद्र से पानी भाप बनकर बादल बनने और बारिश होने की यात्रा देखें!" },
        description: {
          en: "Heat the ocean with sun rays to trigger Evaporation. Watch water vapor rise into cool atmosphere to undergo Condensation into clouds, and finally release as Precipitation (rain) replenishing rivers!",
          te: "సూర్యుని వేడికి నీరు ఆవిరై, మేఘాలుగా ఏర్పడి వర్షంగా కురిసే జల చక్రాన్ని 3D లో చూడండి.",
          hi: "सूरज की गर्मी से वाष्पीकरण, बादलों का संघनन और बारिश के चक्र को 3D में देखें।"
        },
        minAgeLevel: "level1",
        difficulty: "beginner",
        estimatedMinutes: 6,
        badgeId: "badge-water-master",
        learningObjective: { en: "Understand the perpetual four stages of the hydrological water cycle.", te: "జల చక్రంలోని ముఖ్యమైన నాలుగు దశలను అర్థం చేసుకోండి.", hi: "जल चक्र के चारों चरणों (वाष्पीकरण, संघनन, वर्षण, संग्रह) को समझें।" },
        scientificExplanation: { en: "Thermal energy evaporates water into invisible gas. At high altitudes, low temperatures condense vapor around aerosol dust into clouds, which precipitate when heavy.", te: "సూర్యరశ్మి వల్ల నీరు ఆవిరై పైకి వెళ్లి చల్లబడి వర్షంగా కురుస్తుంది.", hi: "धूप से पानी भाप बनता है, ऊंचाई पर ठंडा होकर बादल बनता है और भारी होने पर बरसता है।" },
        realWorldApplication: { en: "Fresh drinking water and river irrigation for crops all depend on the natural water cycle!", te: "మనం తాగే మంచినీరు మరియు పంటలకు సాగునీరు ఈ జల చక్రం వల్లే లభిస్తాయి.", hi: "खेती के लिए पानी और पीने का ताजा पानी इसी प्राकृतिक चक्र से मिलता है!" },
        equipment: [
          { id: "sun-heat", name: { en: "Solar Sun Power", te: "సౌర శక్తి", hi: "सूर्य की गर्मी" }, icon: "Sun", color: "#f59e0b", description: { en: "Drives evaporation", te: "బాష్పీభవనానికి కారణం", hi: "वाष्पीकरण चलाता है" } },
          { id: "mountain-biome", name: { en: "Mountain Watershed", te: "పర్వత నదులు", hi: "पहाड़ी नदियां" }, icon: "Mountain", color: "#10b981", description: { en: "Collects rainfall runoff", te: "వర్షపు నీటిని నదులలోకి చేరుస్తుంది", hi: "पानी एकत्रित करता है" } }
        ],
        steps: [
          { stepNumber: 1, title: { en: "Trigger Ocean Evaporation", te: "బాష్పీభవనాన్ని ప్రారంభించండి", hi: "वाष्पीकरण शुरू करें" }, instruction: { en: "Turn up sunlight over the sparkling ocean and watch glowing vapor particles rise.", te: "సూర్యుని వేడికి సముద్రపు నీరు ఆవిరై పైకి వెళ్లడాన్ని చూడండి.", hi: "सूरज की धूप बढ़ाएं और समुद्र से भाप को ऊपर उठते देखें।" } },
          { stepNumber: 2, title: { en: "Watch Cloud Condensation", te: "మేఘాలు ఏర్పడటం చూడండి", hi: "बादल बनते देखें" }, instruction: { en: "As vapor reaches cool high altitude, see it coalesce into thick fluffy white clouds.", te: "ఆవిరి చల్లబడి తెల్లటి మేఘాలుగా మారడాన్ని గమనించండి.", hi: "ठंडी हवा में भाप को घने बादलों में बदलते देखें।" } },
          { stepNumber: 3, title: { en: "Release Rain Precipitation", te: "వర్షం కురిపించండి", hi: "बारिश बरसाएं" }, instruction: { en: "Trigger precipitation to hear soothing rain showers and watch streams flow into lakes!", te: "వర్షపు చినుకులు కురిసి నదులు ప్రవహించడాన్ని చూడండి!", hi: "बारिश करवाएं और नदियों को फिर से भरते हुए देखें!" } }
        ],
        quiz: [
          {
            id: "q-wat-1",
            question: { en: "What process turns liquid lake and ocean water into invisible water vapor?", te: "నీటిని ఆవిరిగా మార్చే ప్రక్రియను ఏమంటారు?", hi: "तरल पानी को भाप में बदलने वाली प्रक्रिया क्या कहलाती है?" },
            options: [
              { en: "Evaporation", te: "బాష్పీభవనం (Evaporation)", hi: "वाष्पीकरण (Evaporation)" },
              { en: "Freezing", te: "ఘనీభవనం", hi: "जमना" },
              { en: "Photosynthesis", te: "కిరణజన్య సంయోగక్రియ", hi: "प्रकाश संश्लेषण" }
            ],
            correctIndex: 0,
            explanation: { en: "Evaporation occurs when solar heat energizes water molecules to turn into gas!", te: "సూర్యుని వేడి వల్ల నీరు ఆవిరిగా మారడాన్ని బాష్పీభవనం అంటారు!", hi: "गर्मी से पानी का भाप बनकर उड़ना वाष्पीकरण कहलाता है!" }
          }
        ],
        xpReward: 180,
        starsReward: 3
      },
      {
        id: "env-recycling-sorting",
        labCategory: "environment",
        title: { en: "Waste Sorting & Zero-Waste Recycling", te: "చెత్త వర్గీకరణ & రీసైక్లింగ్", hi: "कचरा छंटाई और रीसाइक्लिंग" },
        tagline: { en: "Sort plastics, glass, paper, and compost to reduce global pollution!", te: "ప్లాస్టిక్, గాజు, కాగితం మరియు సేంద్రీయ వ్యర్థాలను వేరు చేయండి!", hi: "प्लास्टिक, कांच और कागज को अलग करके प्रदूषण कम करें!" },
        description: {
          en: "Take conveyor belt waste items (plastic bottles, soda cans, newspaper, banana peels) and sort them into color-coded bins: Blue (Plastic/Metal), Green (Compost/Organic), and Yellow (Paper).",
          te: "చెత్తను ప్లాస్టిక్, కాగితం మరియు సేంద్రీయ వ్యర్థాలుగా వేరు చేసి రీసైక్లింగ్ చేయండి.",
          hi: "कन्वेयर बेल्ट से कचरे को अलग-अलग रीसाइक्लिंग डिब्बों में डालें और पर्यावरण बचाएं।"
        },
        minAgeLevel: "level1",
        difficulty: "beginner",
        estimatedMinutes: 5,
        badgeId: "badge-recycle-master",
        learningObjective: { en: "Understand the 3 R's: Reduce, Reuse, Recycle to protect oceans and soil.", te: "రీసైక్లింగ్ ద్వారా భూమిని మరియు సముద్రాలను ఎలా కాపాడవచ్చో తెలుసుకోండి.", hi: "Reduce, Reuse, Recycle के महत्व को समझें और कचरा प्रबंधन सीखें।" },
        scientificExplanation: { en: "Plastics take 450+ years to degrade in landfills. Recycling aluminum cans saves 95% of the energy needed to make new ones from raw bauxite!", te: "ప్లాస్టిక్ కరిగిపోవడానికి వందల ఏళ్లు పడుతుంది, రీసైక్లింగ్ వల్ల పర్యావరణం రక్షించబడుతుంది.", hi: "प्लास्टिक सैकड़ों वर्षों तक नष्ट नहीं होता, रीसाइक्लिंग से ऊर्जा और प्रकृति बचती है!" },
        realWorldApplication: { en: "Clean cities separate waste at source to produce clean compost fertilizer and recycled materials!", te: "వ్యర్థాల నిర్వహణ ద్వారా స్వచ్ఛమైన నగరాలను మరియు సేంద్రీయ ఎరువులను తయారు చేస్తారు.", hi: "स्मार्ट शहर कचरे को अलग करके खाद और नई वस्तुएं बनाते हैं!" },
        equipment: [
          { id: "blue-bin", name: { en: "Blue Bin (Plastics & Cans)", te: "నీలం డబ్బా (ప్లాస్టిక్)", hi: "नीला डिब्बा (प्लास्टिक)" }, icon: "Trash2", color: "#3b82f6", description: { en: "Recyclable polymers", te: "రీసైకిల్ అయ్యే వస్తువులు", hi: "रीसाइकिल प्लास्टिक" } },
          { id: "green-bin", name: { en: "Green Bin (Compost Organic)", te: "ఆకుపచ్చ డబ్బా (సేంద్రీయం)", hi: "हरा डिब्बा (गीला कचरा)" }, icon: "Apple", color: "#10b981", description: { en: "Fruit peels & food", te: "పండ్ల తొక్కలు, ఆహారం", hi: "जैविक कचरा" } },
          { id: "yellow-bin", name: { en: "Yellow Bin (Clean Paper)", te: "పసుపు డబ్బా (కాగితం)", hi: "पीला डिब्बा (कागज)" }, icon: "FileText", color: "#eab308", description: { en: "Cardboard & books", te: "కాగితపు వ్యర్థాలు", hi: "सूखा कागज" } }
        ],
        steps: [
          { stepNumber: 1, title: { en: "Sort Plastic Bottle", te: "ప్లాస్టిక్ బాటిల్‌ను వేయండి", hi: "प्लास्टिक की बोतल डालें" }, instruction: { en: "Drop the empty water bottle into the Blue Plastics Bin.", te: "నీటి బాటిల్‌ను నీలం రంగు డబ్బాలో వేయండి.", hi: "खाली बोतल को नीले डिब्बे में डालें।" } },
          { stepNumber: 2, title: { en: "Sort Banana Peel", te: "అరటి తొక్కను వేయండి", hi: "केले का छिलका डालें" }, instruction: { en: "Drop the organic fruit peel into the Green Compost Bin.", te: "అరటి తొక్కను ఆకుపచ్చ రంగు సేంద్రీయ డబ్బాలో వేయండి.", hi: "केले के छिलके को हरे जैविक डिब्बे में डालें।" } },
          { stepNumber: 3, title: { en: "Sort Cardboard Box", te: "కార్డ్‌బోర్డ్ పెట్టెను వేయండి", hi: "गत्ते का डिब्बा डालें" }, instruction: { en: "Drop clean packaging cardboard into the Yellow Paper Bin.", te: "కార్డ్‌బోర్డ్‌ను పసుపు రంగు కాగితపు డబ్బాలో వేయండి.", hi: "कागज के डिब्बे को पीले रीसाइक्लिंग डिब्बे में डालें।" } }
        ],
        quiz: [
          {
            id: "q-rec-1",
            question: { en: "Which color bin is traditionally used for biodegradable organic food waste?", te: "సేంద్రీయ తడి చెత్త కోసం ఏ రంగు డబ్బాను ఉపయోగిస్తారు?", hi: "गीले और जैविक कचरे के लिए किस रंग के डिब्बे का उपयोग किया जाता है?" },
            options: [
              { en: "Green Bin (Compost)", te: "ఆకుపచ్చ డబ్బా (సేంద్రీయ ఎరువు)", hi: "हरा डिब्बा (कंपोस्ट)" },
              { en: "Red Bin (Hazard)", te: "ఎరుపు డబ్బా", hi: "लाल डिब्बा" }
            ],
            correctIndex: 0,
            explanation: { en: "Green bins are for wet organic food waste that decomposes into rich soil compost!", te: "ఆకుపచ్చ డబ్బాలు తడి చెత్త మరియు సేంద్రీయ వ్యర్థాల కోసం!", hi: "हरा डिब्बा गीले कचरे के लिए होता है जो खाद में बदल जाता है!" }
          }
        ],
        xpReward: 160,
        starsReward: 3
      },
      {
        id: "env-renewable-energy",
        labCategory: "environment",
        title: { en: "Clean Energy: Solar & Wind Turbine Grid", te: "స్వచ్ఛమైన ఇంధనం: సౌర & పవన విద్యుత్", hi: "स्वच्छ ऊर्जा: सौर और पवन चक्की ग्रिड" },
        tagline: { en: "Harness wind and sun to generate 100% green electricity!", te: "గాలి మరియు సూర్యకాంతితో స్వచ్ఛమైన విద్యుత్‌ను ఉత్పత్తి చేయండి!", hi: "हवा और धूप से 100% स्वच्छ बिजली बनाएं!" },
        description: {
          en: "Spin wind turbines and angle photovoltaic solar cells to power a miniature zero-emission city grid and charge energy storage batteries.",
          te: "పవన యంత్రాలు మరియు సౌర పలకలను ఉపయోగించి పర్యావరణ అనుకూల విద్యుత్‌ను ఉత్పత్తి చేయండి.",
          hi: "पवन चक्कियों को घुमाएं और सौर पैनलों से हरित ऊर्जा ग्रिड को बिजली दें।"
        },
        minAgeLevel: "level2",
        difficulty: "advanced",
        estimatedMinutes: 7,
        badgeId: "badge-energy-master",
        learningObjective: {
          en: "Learn how sunlight and wind currents are converted into renewable electrical power without burning fossil fuels.",
          te: "సూర్యరశ్మి మరియు గాలి ద్వారా కాలుష్యం లేని విద్యుత్‌ను ఎలా తయారు చేస్తారో తెలుసుకోండి.",
          hi: "जानें कि सौर और पवन ऊर्जा से प्रदूषण रहित बिजली कैसे बनती है।"
        },
        scientificExplanation: {
          en: "Photovoltaic cells use silicon semiconductors to convert light photons directly into electrons. Wind turbines convert kinetic airflow energy into rotational mechanical energy and electricity!",
          te: "ఫోటోవోల్టాయిక్ కణాలు కాంతిని విద్యుత్‌గా మరియు పవన యంత్రాలు గాలి గతిశక్తిని విద్యుత్‌గా మారుస్తాయి.",
          hi: "सोलर पैनल प्रकाश को और पवन चक्कियां हवा की गति को स्वच्छ बिजली में बदलती हैं!"
        },
        realWorldApplication: {
          en: "Solar roofs and offshore wind farms generate gigawatts of clean electricity around the world today!",
          te: "ప్రపంచవ్యాప్తంగా సౌర మరియు పవన శక్తి ద్వారా స్వచ్ఛమైన విద్యుత్ సరఫరా జరుగుతోంది.",
          hi: "आज दुनिया भर में सोलर रूफ और पवन चक्कियों से लाखों घरों को बिजली मिलती है!"
        },
        equipment: [
          { id: "wind-turbine", name: { en: "Aero-Wind Turbine", te: "పవన విద్యుత్ యంత్రం", hi: "पवन चक्की" }, icon: "Wind", color: "#06b6d4", description: { en: "Kinetic wind generator", te: "గాలి టర్బైన్", hi: "विंड टरबाइन" } },
          { id: "solar-panel", name: { en: "Photovoltaic Panel", te: "సౌర ఫలకం", hi: "सोलर पैनल" }, icon: "Sun", color: "#f59e0b", description: { en: "Silicon solar array", te: "సౌర పలక", hi: "सिलिकॉन सोलर पैनल" } },
          { id: "battery-grid", name: { en: "Smart Battery Storage", te: "స్మార్ట్ బ్యాటరీ", hi: "स्मार्ट बैटरी" }, icon: "BatteryCharging", color: "#10b981", description: { en: "Clean megawatt storage", te: "విద్యుత్ నిల్వ బ్యాటరీ", hi: "ऊर्जा भंडारण" } }
        ],
        steps: [
          { stepNumber: 1, title: { en: "Position Solar Panels", te: "సౌర పలకలను అమర్చండి", hi: "सोलर पैनल को धूप में रखें" }, instruction: { en: "Aim the solar panel directly toward the sun to absorb light photons.", te: "సూర్యకాంతి నేరుగా పడేలా సౌర పలకను అమర్చండి.", hi: "सोलर पैनल को सीधे सूरज की ओर निर्देशित करें।" } },
          { stepNumber: 2, title: { en: "Activate Wind Turbine", te: "పవన టర్బైన్‌ను ప్రారంభించండి", hi: "पवन चक्की चालू करें" }, instruction: { en: "Increase wind speed to spin the turbine rotor blades.", te: "టర్బైన్ తిరిగేలా గాలి వేగాన్ని పెంచండి.", hi: "हवा की गति बढ़ाकर ब्लेड घुमाएं।" } },
          { stepNumber: 3, title: { en: "Power City Grid", te: "నగరానికి విద్యుత్ సరఫరా చేయండి", hi: "शहर को बिजली दें" }, instruction: { en: "Channel green electricity to illuminate the eco-city lights at 100% capacity.", te: "నగర వీధి దీపాలు వెలిగేలా 100% హరిత విద్యుత్‌ను నింపండి.", hi: "शहर को 100% हरित ऊर्जा से रोशन करें।" } }
        ],
        quiz: [
          {
            id: "q-env-ren-1",
            question: { en: "Which of these is a clean, renewable source of energy that never runs out?", te: "కింది వాటిలో ఎప్పటికీ తరగని స్వచ్ఛమైన పునరుత్పాదక ఇంధనం ఏది?", hi: "इनमें से कौन सा स्वच्छ और कभी न खत्म होने वाला ऊर्जा स्रोत है?" },
            options: [
              { en: "Sunlight & Wind", te: "సూర్యరశ్మి & గాలి", hi: "धूप और हवा" },
              { en: "Coal & Petrol", te: "బొగ్గు & పెట్రోల్", hi: "कोयला और पेट्रोल" }
            ],
            correctIndex: 0,
            explanation: { en: "Sunlight and wind are naturally replenished continuously and produce zero greenhouse gas pollution!", te: "సూర్యకాంతి మరియు గాలి సహజంగా పునరుత్పత్తి అవుతాయి మరియు కాలుష్యం కలిగించవు!", hi: "धूप और हवा प्रकृति में हमेशा उपलब्ध रहते हैं और कोई प्रदूषण नहीं करते!" }
          }
        ],
        xpReward: 180,
        starsReward: 3
      },
      {
        id: "env-soil-erosion",
        labCategory: "environment",
        title: {
          en: "Soil Erosion & Land Conservation",
          te: "నేల కోత & భూ సంరక్షణ",
          hi: "मृदा अपरदन और भूमि संरक्षण"
        },
        tagline: {
          en: "Compare forested vs. bare hillsides under rain and protect topsoil!",
          te: "అడవులు మరియు బంజరు కొండలపై వర్షం ప్రభావాన్ని పోల్చి నేలను రక్షించండి!",
          hi: "बारिश में वन और नंगी पहाड़ियों की तुलना करें और मिट्टी को बचाएं!"
        },
        description: {
          en: "Simulate rainfall and wind across two adjacent hillsides—one forested and one exposed. Measure soil runoff and apply tree planting, contour terraces, and ground vegetation to stop erosion!",
          te: "రెండు కొండలపై వర్షం మరియు గాలి ప్రభావాన్ని పరిశీలించి చెట్లు నాటడం, టెర్రస్ వ్యవసాయం ద్వారా నేల కోతను అరికట్టండి.",
          hi: "दो पहाड़ियों पर बारिश और हवा के प्रभाव की तुलना करें और वृक्षारोपण व सीढ़ीदार खेती से मृदा अपरदन रोकें।"
        },
        minAgeLevel: "level2",
        difficulty: "intermediate",
        estimatedMinutes: 9,
        badgeId: "badge-soil-master",
        learningObjective: {
          en: "Understand how rainfall and wind erode topsoil and how tree roots and contour terraces protect land.",
          te: "వర్షం మరియు గాలి వల్ల నేల కోత ఎలా జరుగుతుందో మరియు చెట్ల వేర్లు నేలను ఎలా కాపాడుతాయో తెలుసుకోండి.",
          hi: "समझें कि वर्षा और हवा मिट्टी को कैसे बहाती है और पेड़ों की जड़ें इसे कैसे रोकती हैं।"
        },
        scientificExplanation: {
          en: "Plant roots bind soil particles together while foliage cushions raindrops. Without vegetation, heavy rain dislodges topsoil and washes muddy sediment into rivers.",
          te: "మొక్కల వేర్లు మట్టిని గట్టిగా పట్టి ఉంచుతాయి. చెట్లు లేకపోతే వర్షపు నీరు సారవంతమైన మట్టిని కొట్టుకుపోతుంది.",
          hi: "पेड़ों की जड़ें मिट्टी के कणों को बांधकर रखती हैं और पत्तियां बारिश की बूंदों के वेग को कम करती हैं।"
        },
        realWorldApplication: {
          en: "Farmers use contour terracing, cover crops, and reforestation worldwide to prevent landslides and protect fertile farmland.",
          te: "రైతులు కొండ ప్రాంతాల్లో టెర్రస్ వ్యవసాయం మరియు అడవుల పెంపకం ద్వారా నేలను కాపాడుతారు.",
          hi: "किसान पहाड़ी क्षेत्रों में सीढ़ीदार खेती और वृक्षारोपण से उपजाऊ मिट्टी बचाते हैं!"
        },
        equipment: [
          { id: "rain-sim", name: { en: "Rainfall & Wind Simulator", te: "వర్షం & గాలి సిమ్యులేటర్", hi: "वर्षा और पवन सिम्युलेटर" }, icon: "CloudRain", color: "#3b82f6", description: { en: "Adjustable storm simulator", te: "వర్షపు తీవ్రత నియంత్రణ", hi: "वर्षा तीव्रता नियंत्रण" } },
          { id: "conservation-kit", name: { en: "Conservation Toolkit", te: "భూ సంరక్షణ కిట్", hi: "संरक्षण किट" }, icon: "Trees", color: "#16a34a", description: { en: "Trees, terraces & grass", te: "చెట్లు & టెర్రస్‌లు", hi: "पेड़ और सीढ़ीदार खेत" } }
        ],
        steps: [
          { stepNumber: 1, title: { en: "Compare Both Hillsides", te: "రెండు కొండలను పోల్చండి", hi: "दोनों पहाड़ियों की तुलना करें" }, instruction: { en: "Observe clear runoff from the forested left hill vs. muddy sediment from the bare right hill.", te: "ఎడమ కొండ నుండి స్వచ్ఛమైన నీరు, కుడి కొండ నుండి బురద నీరు రావడాన్ని గమనించండి.", hi: "बाईं हरी पहाड़ी से साफ पानी और दाईं पहाड़ी से मिट्टी के बहाव को देखें।" } },
          { stepNumber: 2, title: { en: "Adjust Storm Intensity", te: "వర్షం & గాలిని మార్చండి", hi: "वर्षा और हवा बदलें" }, instruction: { en: "Increase rainfall and wind speed to see how erosion accelerates on exposed soil.", te: "వర్షం మరియు గాలిని పెంచి నేల కోత ఎలా పెరుగుతుందో చూడండి.", hi: "वर्षा और हवा बढ़ाकर देखें कि नंगी मिट्टी पर अपरदन कैसे बढ़ता है।" } },
          { stepNumber: 3, title: { en: "Conserve the Hillside", te: "భూ సంరక్షణ చర్యలు చేపట్టండి", hi: "भूमि संरक्षण लागू करें" }, instruction: { en: "Choose contour terraces or plant deep-rooted trees to reduce soil loss!", te: "నేల కోతను తగ్గించడానికి టెర్రస్‌లు లేదా చెట్లను నాటండి!", hi: "मृदा अपरदन रोकने के लिए सीढ़ीदार खेत बनाएं या पेड़ लगाएं!" } }
        ],
        quiz: [
          {
            id: "q-soil-1",
            question: { en: "How do trees and vegetation help prevent soil erosion?", te: "చెట్లు మరియు మొక్కలు నేల కోతను ఎలా నివారిస్తాయి?", hi: "पेड़ और वनस्पति मृदा अपरदन को कैसे रोकते हैं?" },
            options: [
              { en: "Their roots bind soil together and leaves slow down raindrop impact", te: "వేర్లు మట్టిని పట్టి ఉంచుతాయి మరియు ఆకులు వర్షపు వేగాన్ని తగ్గిస్తాయి", hi: "उनकी जड़ें मिट्टी को बांधती हैं और पत्तियां बारिश की गति कम करती हैं" },
              { en: "They stop rain from ever falling", te: "అవి వర్షం పడకుండా ఆపుతాయి", hi: "वे बारिश को रोक देते हैं" }
            ],
            correctIndex: 0,
            explanation: { en: "Roots anchor topsoil in place while canopies absorb raindrop energy!", te: "వేర్లు మట్టిని గట్టిగా పట్టి ఉంచి కోతను నివారిస్తాయి!", hi: "जड़ें मिट्टी को जकड़े रखती हैं और पानी के बहाव को धीमा करती हैं!" }
          }
        ],
        xpReward: 180,
        starsReward: 3
      },
      {
        id: "env-ecosystem-biodiversity",
        labCategory: "environment",
        title: {
          en: "Ecosystem & Biodiversity Explorer",
          te: "పర్యావరణ వ్యవస్థ & జీవవైవిధ్యం",
          hi: "पारिस्थितिकी तंत्र और जैव विविधता"
        },
        tagline: {
          en: "Build food chains and test how species & water quality balance nature!",
          te: "ఆహార గొలుసులను నిర్మించి ప్రకృతి సమతుల్యతను పరిశీలించండి!",
          hi: "खाद्य श्रृंखला बनाएं और प्रकृति के संतुलन का अन्वेषण करें!"
        },
        description: {
          en: "Explore a 3D forest and pond ecosystem with producers, consumers, apex predators, and decomposers. Build the Grass → Grasshopper → Frog → Snake → Eagle food chain and test ecological disruptions!",
          te: "అడవి మరియు చెరువు పర్యావరణ వ్యవస్థలో ఆహార గొలుసును నిర్మించి జీవుల మధ్య సంబంధాలను తెలుసుకోండి.",
          hi: "3D वन और तालाब पारिस्थितिकी तंत्र में खाद्य श्रृंखला बनाएं और पर्यावरणीय परिवर्तनों का प्रभाव देखें।"
        },
        minAgeLevel: "level2",
        difficulty: "intermediate",
        estimatedMinutes: 9,
        badgeId: "badge-ecosystem-master",
        learningObjective: {
          en: "Classify producers, consumers, and decomposers, build food chains, and observe predator-prey balance.",
          te: "ఉత్పత్తిదారులు, వినియోగదారులు, విచ్ఛిన్నకారులను గుర్తించి ఆహార గొలుసులను అర్థం చేసుకోండి.",
          hi: "उत्पादक, उपभोक्ता और अपघटक को पहचानें तथा खाद्य श्रृंखला का संतुलन समझें।"
        },
        scientificExplanation: {
          en: "Energy flows from the Sun to producers (plants), then to herbivores, carnivores, and apex predators, while decomposers recycle nutrients back to the soil.",
          te: "శక్తి సూర్యుని నుండి మొక్కలకు, అక్కడి నుండి శాకాహారులు, మాంసాహారులకు ప్రవహిస్తుంది.",
          hi: "ऊर्जा सूर्य से पौधों (उत्पादक) और फिर उपभोक्ताओं तक पहुंचती है, जबकि अपघटक पोषक तत्व मिट्टी में लौटाते हैं।"
        },
        realWorldApplication: {
          en: "Conservation biologists protect keystone predators and wetlands to keep entire ecosystems healthy and resilient.",
          te: "పర్యావరణ శాస్త్రవేత్తలు అడవులు మరియు నీటి వనరులను రక్షించి జీవవైవిధ్యాన్ని కాపాడుతారు.",
          hi: "संरक्षण वैज्ञानिक जैव विविधता और खाद्य जाल को संतुलित रखने के लिए वनों और जल स्रोतों की रक्षा करते हैं।"
        },
        equipment: [
          { id: "food-chain-builder", name: { en: "Food Chain Builder", te: "ఆహార గొలుసు నిర్మాణం", hi: "खाद्य श्रृंखला निर्माता" }, icon: "Leaf", color: "#16a34a", description: { en: "Connect trophic levels", te: "పోషక స్థాయిలను కలపండి", hi: "पोषी स्तरों को जोड़ें" } }
        ],
        steps: [
          { stepNumber: 1, title: { en: "Build the Food Chain", te: "ఆహార గొలుసు నిర్మించండి", hi: "खाद्य श्रृंखला बनाएं" }, instruction: { en: "Connect Grass → Grasshopper → Frog → Snake → Eagle in order.", te: "గడ్డి → మిడత → కప్ప → పాము → గద్ద క్రమంలో కలపండి.", hi: "घास → टिड्डा → मेंढक → सांप → बाज को क्रम से जोड़ें।" } },
          { stepNumber: 2, title: { en: "Test Predator Removal", te: "వేటగాడిని తొలగించి చూడండి", hi: "शीर्ष शिकारी हटाकर देखें" }, instruction: { en: "Remove the Eagle and observe how connected populations shift.", te: "గద్దను తొలగించినప్పుడు ఇతర జీవుల సంఖ్య ఎలా మారుతుందో చూడండి.", hi: "बाज को हटाकर देखें कि अन्य जीवों की संख्या कैसे बदलती है।" } },
          { stepNumber: 3, title: { en: "Test Water Pollution", te: "నీటి కాలుష్యాన్ని పరీక్షించండి", hi: "जल प्रदूषण का प्रभाव देखें" }, instruction: { en: "Pollute the pond and see how amphibians and predators are affected.", te: "చెరువు కలుషితమైతే కప్పలు మరియు పర్యావరణ ఆరోగ్యంపై ప్రభావాన్ని చూడండి.", hi: "तालाब प्रदूषित होने पर मेंढकों और पारिस्थितिकी पर प्रभाव देखें।" } }
        ],
        quiz: [
          {
            id: "q-eco-1",
            question: { en: "In a forest food chain, what role do green plants and grass play?", te: "ఆహార గొలుసులో ఆకుపచ్చ మొక్కలు ఏ పాత్ర పోషిస్తాయి?", hi: "वन खाद्य श्रृंखला में हरे पौधे और घास की क्या भूमिका है?" },
            options: [
              { en: "Producers (they make food using sunlight)", te: "ఉత్పత్తిదారులు (సూర్యరశ్మితో ఆహారం తయారు చేస్తాయి)", hi: "उत्पादक (वे धूप से भोजन बनाते हैं)" },
              { en: "Apex Predators", te: "అగ్ర వేటగాళ్లు", hi: "शीर्ष शिकारी" }
            ],
            correctIndex: 0,
            explanation: { en: "Plants are producers—they capture solar energy via photosynthesis to fuel the entire food web!", te: "మొక్కలు ఉత్పత్తిదారులు—అవి కిరణజన్య సంయోగక్రియ ద్వారా ఆహారాన్ని ఉత్పత్తి చేస్తాయి!", hi: "पौधे उत्पादक हैं जो प्रकाश संश्लेषण से पूरे खाद्य जाल को ऊर्जा देते हैं!" }
          }
        ],
        xpReward: 180,
        starsReward: 3
      },
      {
        id: "env-air-pollution",
        labCategory: "environment",
        title: {
          en: "Air Pollution & Air Quality Monitoring",
          te: "వాయు కాలుష్యం & గాలి నాణ్యత పర్యవేక్షణ",
          hi: "वायु प्रदूषण और वायु गुणवत्ता निगरानी"
        },
        tagline: {
          en: "Monitor PM2.5, PM10, CO, NO₂ & AQI and clean up a 3D city!",
          te: "PM2.5, AQI లను పర్యవేక్షించి నగర గాలిని శుభ్రపరచండి!",
          hi: "PM2.5, PM10, CO, NO₂ और AQI मापें और शहर की हवा साफ करें!"
        },
        description: {
          en: "Control vehicle traffic, industrial factory emissions, and urban green cover in a 3D city. Watch simulated AQI and pollutant levels respond in real time and apply clean-air solutions!",
          te: "నగరంలో వాహనాల రద్దీ, పరిశ్రమల పొగ మరియు చెట్ల సంఖ్యను మార్చి గాలి నాణ్యత (AQI) ఎలా మారుతుందో పరిశీలించండి.",
          hi: "3D शहर में यातायात, कारखानों के धुएं और हरियाली को नियंत्रित कर AQI को 50 से नीचे लाएं।"
        },
        minAgeLevel: "level3",
        difficulty: "advanced",
        estimatedMinutes: 11,
        badgeId: "badge-air-master",
        learningObjective: {
          en: "Identify major air pollutants (PM2.5, PM10, CO, NO₂), interpret AQI, and evaluate pollution reduction strategies.",
          te: "ప్రధాన వాయు కాలుష్య కారకాలు (PM2.5, CO, NO₂) మరియు AQI గురించి తెలుసుకోండి.",
          hi: "प्रमुख वायु प्रदूषकों (PM2.5, PM10, CO, NO₂) और AQI को समझें तथा स्वच्छ हवा के उपाय सीखें।"
        },
        scientificExplanation: {
          en: "Burning fossil fuels in vehicles and factories releases fine particulate matter (PM2.5/PM10) and gases (CO, NO₂). Public transit, factory scrubbers, and urban trees drastically lower AQI.",
          te: "వాహనాలు మరియు కర్మాగారాల నుండి వచ్చే పొగలో PM2.5, CO ఉంటాయి. చెట్లు మరియు ప్రజా రవాణా గాలిని శుభ్రపరుస్తాయి.",
          hi: "वाहनों और कारखानों से PM2.5 और हानिकारक गैसें निकलती हैं; सार्वजनिक परिवहन, स्क्रबर और पेड़ हवा को शुद्ध करते हैं।"
        },
        realWorldApplication: {
          en: "Cities worldwide deploy air quality monitoring stations to warn residents and guide clean-energy and public-transit policies.",
          te: "ప్రపంచవ్యాప్తంగా నగరాలు గాలి నాణ్యత కేంద్రాల ద్వారా కాలుష్యాన్ని నియంత్రిస్తున్నాయి.",
          hi: "दुनिया भर के शहर वायु गुणवत्ता निगरानी स्टेशनों से प्रदूषण कम करने की नीतियां बनाते हैं।"
        },
        equipment: [
          { id: "aqi-station", name: { en: "AQI Monitoring Station", te: "AQI పర్యవేక్షణ కేంద్రం", hi: "AQI निगरानी स्टेशन" }, icon: "Activity", color: "#0284c7", description: { en: "Measures PM2.5, PM10, CO, NO₂", te: "గాలి నాణ్యత కొలత", hi: "प्रदूषण मापक" } }
        ],
        steps: [
          { stepNumber: 1, title: { en: "Inspect City Emissions", te: "నగర కాలుష్యాన్ని పరిశీలించండి", hi: "शहर का प्रदूषण देखें" }, instruction: { en: "Observe how high traffic and factory smoke raise PM2.5 and AQI.", te: "ఎక్కువ వాహనాలు మరియు పొగ వల్ల AQI ఎలా పెరుగుతుందో చూడండి.", hi: "देखें कि अधिक यातायात और धुएं से PM2.5 और AQI कैसे बढ़ते हैं।" } },
          { stepNumber: 2, title: { en: "Apply Clean-Air Actions", te: "శుభ్రమైన గాలి చర్యలు తీసుకోండి", hi: "स्वच्छ हवा के उपाय अपनाएं" }, instruction: { en: "Add public transit, install factory scrubbers, and plant urban trees.", te: "ప్రజా రవాణా, ఫ్యాక్టరీ స్క్రబ్బర్లు మరియు చెట్లను పెంచండి.", hi: "सार्वजनिक परिवहन, स्क्रबर और शहरी वन बढ़ाएं।" } },
          { stepNumber: 3, title: { en: "Achieve Good Air (AQI ≤ 50)", te: "మంచి గాలి నాణ్యత సాధించండి", hi: "अच्छी हवा (AQI ≤ 50) प्राप्त करें" }, instruction: { en: "Bring the simulated AQI into the green Good zone (≤ 50)!", te: "AQI ను 50 కంటే తక్కువకు తీసుకురండి!", hi: "सिम्युलेटेड AQI को 50 या उससे कम (अच्छा) स्तर पर लाएं!" } }
        ],
        quiz: [
          {
            id: "q-air-1",
            question: { en: "Which Air Quality Index (AQI) range is classified as 'Good' and healthy to breathe?", te: "ఏ AQI స్థాయిని 'మంచి' (Good) గాలి నాణ్యతగా పరిగణిస్తారు?", hi: "कौन सा AQI स्तर सांस लेने के लिए 'अच्छा' (Good) माना जाता है?" },
            options: [
              { en: "0 – 50 (Good)", te: "0 – 50 (మంచిది)", hi: "0 – 50 (अच्छा)" },
              { en: "151 – 200 (Unhealthy)", te: "151 – 200 (అనారోగ్యకరం)", hi: "151 – 200 (अस्वस्थ)" }
            ],
            correctIndex: 0,
            explanation: { en: "An AQI of 0–50 indicates clean, healthy air with minimal pollution risk!", te: "0–50 AQI అంటే శుభ్రమైన మరియు ఆరోగ్యకరమైన గాలి!", hi: "0–50 का AQI स्वच्छ और सुरक्षित हवा को दर्शाता है!" }
          }
        ],
        xpReward: 200,
        starsReward: 4
      }
    ]
  },
  {
    id: "math",
    name: { en: "Math Lab", te: "గణిత ప్రయోగశాల", hi: "गणित प्रयोगशाला" },
    title: { en: "Geometry, Numbers & Polyhedra Arena", te: "జ్యామితి, సంఖ్యలు & తార్కిక ప్రయోగశాల", hi: "ज्यामिति, संख्याएं और तर्क प्रयोगशाला" },
    subtitle: { en: "Explore 3D geometric shapes, visual fractions, and Euler's formula!", te: "3D ఆకారాలు, భిన్నాలు మరియు ఆయిలర్ సూత్రాన్ని అన్వేషించండి!", hi: "3D आकृतियां, भिन्न और आयलर सूत्र का अन्वेषण करें!" },
    description: {
      en: "Step into our mathematical discovery arena with rotating geometric polyhedra, golden ratio spirals, interactive fractions pizza, and visual algebra logic.",
      te: "3D జ్యామితి ఆకారాలు, భిన్నాలు, సంఖ్యా రేఖలు మరియు తార్కిక సమీకరణాల ఆధునిక ప్రయోగశాల.",
      hi: "घूर्णन करती 3D आकृतियों, भिन्न पिज्जा, और गणितीय पहेलियों से भरी आधुनिक गणित प्रयोगशाला।"
    },
    themeColor: "#f59e0b",
    accentColor: "#fbbf24",
    glowColor: "#d97706",
    icon: "Shapes",
    badgeTitle: { en: "Math Wizard", te: "గణిత మాంత్రికుడు", hi: "गणित जादूगर" },
    portalPosition: [7.7, 0, -3.8],
    portalRotation: -Math.PI / 8.5,
    experiments: [
      {
        id: "math-3d-geometry",
        labCategory: "math",
        title: { en: "3D Polyhedra: Faces, Vertices & Edges", te: "3D ఘన ఆకారాలు: ముఖాలు, శీర్షాలు & అంచులు", hi: "3D पॉलीहेड्रा: फलक, शीर्ष और किनारे" },
        tagline: { en: "Discover Cubes, Pyramids, Spheres, and Euler's formula V - E + F = 2!", te: "ఘనము, పిరమిడ్, స్థూపం మరియు ఆయిలర్ సూత్రాన్ని పరిశీలించండి!", hi: "घन, पिरामिड, बेलन और आयलर सूत्र V - E + F = 2 खोजें!" },
        description: {
          en: "Interact with 3D geometric solids. Count the faces, sharp corner vertices, and straight connecting edges, and test Euler's characteristic theorem on polyhedra!",
          te: "3D జ్యామితి ఘన ఆకారాల ముఖాలు, శీర్షాలు మరియు అంచుల సంఖ్యను లెక్కించి ఆయిలర్ సిద్ధాంతాన్ని పరిశీలించండి.",
          hi: "3D ज्यामितीय ठोस आकृतियों के फलक, शीर्ष और किनारे गिनें और आयलर प्रमेय का परीक्षण करें!"
        },
        minAgeLevel: "level1",
        difficulty: "beginner",
        estimatedMinutes: 5,
        badgeId: "badge-geometry-master",
        learningObjective: { en: "Understand spatial geometry, polyhedral topology, and Euler's formula V - E + F = 2.", te: "జ్యామితి ఆకారాల లక్షణాలు మరియు ఆయిలర్ సూత్రాన్ని అర్థం చేసుకోండి.", hi: "स्थानिक ज्यामिति और आयलर सूत्र V - E + F = 2 को समझें।" },
        scientificExplanation: { en: "Leonhard Euler discovered in 1750 that for any convex polyhedron, the number of vertices minus edges plus faces always equals 2!", te: "ఏదైనా కుంభాకార పాలిహెడ్రాన్‌కు శీర్షాలు - అంచులు + ముఖాలు ఎల్లప్పుడూ 2 కి సమానం!", hi: "किसी भी उत्तल पॉलीहेड्रॉन के लिए शीर्ष - किनारे + फलक हमेशा 2 के बराबर होता है!" },
        realWorldApplication: { en: "Architects, 3D video game engines, and crystallographers use polyhedral geometry to construct stable structures and realistic game worlds!", te: "భవన నిర్మాణ నిపుణులు మరియు వీడియో గేమ్ డిజైనర్లు ఈ జ్యామితిని ఉపయోగిస్తారు.", hi: "वास्तुकार और 3D गेम डेवलपर इस ज्यामिति का उपयोग करते हैं!" },
        equipment: [
          { id: "polyhedra-kit", name: { en: "Polyhedra Hologram", te: "పాలిహెడ్రా హోలోగ్రామ్", hi: "पॉलीहेड्रा होलोग्राम" }, icon: "Shapes", color: "#f59e0b", description: { en: "3D Solid Shapes", te: "3D ఘన ఆకారాలు", hi: "3D ठोस आकृतियां" } },
          { id: "euler-calc", name: { en: "Euler Analyzer", te: "ఆయిలర్ విశ్లేషకం", hi: "आयलर कैलकुलेटर" }, icon: "Calculator", color: "#3b82f6", description: { en: "V - E + F calculator", te: "ఆయిలర్ లెక్కింపు", hi: "आयलर गणना" } }
        ],
        steps: [
          { stepNumber: 1, title: { en: "Inspect the Cube", te: "ఘనమును పరిశీలించండి", hi: "घन का निरीक्षण करें" }, instruction: { en: "Rotate the cube and count 6 square faces, 8 vertices, and 12 straight edges.", te: "ఘనము యొక్క 6 ముఖాలు, 8 శీర్షాలు మరియు 12 అంచులను లెక్కించండి.", hi: "घन के 6 फलक, 8 शीर्ष और 12 किनारे गिनें।" } },
          { stepNumber: 2, title: { en: "Explore the Pyramid", te: "పిరమిడ్ పరిశీలించండి", hi: "पिरामिड का अन्वेषण करें" }, instruction: { en: "Inspect the square pyramid with 5 faces meeting at 1 sharp apex vertex.", te: "పిరమిడ్ యొక్క 5 ముఖాలు మరియు శీర్షాలను చూడండి.", hi: "पिरामिड के 5 फलक और शीर्ष को देखें।" } },
          { stepNumber: 3, title: { en: "Verify Euler's Formula", te: "ఆయిలర్ సిద్ధాంతాన్ని నిరూపించండి", hi: "आयलर सूत्र सत्यापित करें" }, instruction: { en: "Check that V - E + F equals 2 for all regular polyhedra!", te: "V - E + F = 2 సిద్ధాంతాన్ని తనిఖీ చేయండి!", hi: "जांचें कि V - E + F हमेशा 2 आता है!" } }
        ],
        quiz: [
          {
            id: "q-math-1",
            question: { en: "How many faces does a standard cube (hexahedron) have?", te: "ఒక ఘనము (Cube) కు ఎన్ని ముఖాలు ఉంటాయి?", hi: "एक मानक घन (Cube) में कितने फलक होते हैं?" },
            options: [
              { en: "6 Faces", te: "6 ముఖాలు", hi: "6 फलक" },
              { en: "8 Faces", te: "8 ముఖాలు", hi: "8 फलक" },
              { en: "12 Faces", te: "12 ముఖాలు", hi: "12 फलक" }
            ],
            correctIndex: 0,
            explanation: { en: "A cube has 6 identical square faces, 8 vertices (corners), and 12 edges!", te: "ఘనమునకు 6 సమాన ముఖాలు, 8 శీర్షాలు మరియు 12 అంచులు ఉంటాయి!", hi: "एक घन में 6 वर्गाकार फलक, 8 शीर्ष और 12 किनारे होते हैं!" }
          }
        ],
        xpReward: 180,
        starsReward: 3
      },
      {
        id: "math-fractions-pizza",
        labCategory: "math",
        title: { en: "Visual Fractions & Pie Sharing", te: "భిన్నాల పిజ్జా & రేఖాచిత్రం", hi: "भिन्न पिज्जा और दृश्य विभाजन" },
        tagline: { en: "Slice, combine, and discover fraction equivalence with visual pizza!", te: "పిజ్జా ముక్కలతో భిన్నాలు మరియు శాతాలను సులభంగా అర్థం చేసుకోండి!", hi: "पिज्जा के टुकड़ों से भिन्न और प्रतिशत आसानी से समझें!" },
        description: {
          en: "Divide pizza pies into halves, quarters, and eighths. Watch how 2/4 equals 1/2 and discover how numerators and denominators relate to percentages and decimals.",
          te: "పిజ్జాను సమాన భాగాలుగా విభజించి లవము, హారము మరియు శాతాలను పరిశీలించండి.",
          hi: "पिज्जा को आधे, चौथाई और आठवें हिस्से में बांटकर भिन्न और प्रतिशत समझें।"
        },
        minAgeLevel: "level1",
        difficulty: "beginner",
        estimatedMinutes: 5,
        badgeId: "badge-fractions-master",
        learningObjective: { en: "Understand fraction representations, equivalent fractions, and percentage conversion.", te: "సమాన భిన్నాలు మరియు శాతాల మార్పిడిని అర్థం చేసుకోండి.", hi: "समतुल्य भिन्न और प्रतिशत रूपांतरण को समझें।" },
        scientificExplanation: { en: "A fraction represents part of a whole: the denominator shows total equal parts, and the numerator indicates how many parts you have.", te: "హారము మొత్తం భాగాలను, లవము మనం తీసుకున్న భాగాలను సూచిస్తుంది.", hi: "हर कुल भागों को दर्शाता है और अंश उन भागों को जो हमारे पास हैं।" },
        realWorldApplication: { en: "Baking recipes, carpentry, finance, and time-telling all rely on fraction math every single day!", te: "వంటకాలు, కొలతలు మరియు సమయం లెక్కించడంలో భిన్నాలు ఎంతో ముఖ్యం.", hi: "खाना पकाने, निर्माण और वित्तीय गणनाओं में भिन्नों का उपयोग होता है!" },
        equipment: [
          { id: "pizza-pie", name: { en: "Fraction Pizza", te: "భిన్నాల పిజ్జా", hi: "भिन्न पिज्जा" }, icon: "PieChart", color: "#f59e0b", description: { en: "Visual sliced pie", te: "విభజించిన పై", hi: "कटा हुआ पाई" } }
        ],
        steps: [
          { stepNumber: 1, title: { en: "Cut in Half (1/2)", te: "సగానికి విభజించండి (1/2)", hi: "आधा करें (1/2)" }, instruction: { en: "Observe that 1/2 equals exactly 50% of the whole pie.", te: "1/2 భాగం అంటే ఖచ్చితంగా 50% అని గమనించండి.", hi: "देखें कि 1/2 ठीक 50% के बराबर है।" } },
          { stepNumber: 2, title: { en: "Cut in Quarters (1/4)", te: "నాలుగవ వంతు (1/4)", hi: "चौथाई करें (1/4)" }, instruction: { en: "Observe that two 1/4 quarters equal one 1/2 half (2/4 = 1/2).", te: "రెండు 1/4 భాగాలు కలిస్తే ఒక 1/2 భాగం అవుతుందని చూడండి.", hi: "देखें कि दो 1/4 मिलकर एक 1/2 बनाते हैं।" } },
          { stepNumber: 3, title: { en: "Master Fractions", te: "భిన్నాలలో ప్రావీణ్యం సాధించండి", hi: "भिन्न मास्टर करें" }, instruction: { en: "Match slices to percentages and decimals!", te: "భిన్నాలను శాతాలతో సరిపోల్చండి!", hi: "भिन्नों को प्रतिशत से मिलाएं!" } }
        ],
        quiz: [
          {
            id: "q-frac-1",
            question: { en: "Which fraction is exactly equivalent to 50%?", te: "50% కు సమానమైన భిన్నం ఏది?", hi: "50% के बराबर कौन सा भिन्न है?" },
            options: [
              { en: "1/2 (One Half)", te: "1/2 (సగం)", hi: "1/2 (आधा)" },
              { en: "1/4 (One Quarter)", te: "1/4 (పావు)", hi: "1/4 (चौथाई)" },
              { en: "3/4 (Three Quarters)", te: "3/4 (ముప్పావు)", hi: "3/4 (तीन चौथाई)" }
            ],
            correctIndex: 0,
            explanation: { en: "1 divided by 2 is 0.50, which is exactly 50% of the whole!", te: "1/2 అంటే 0.50, ఇది ఖచ్చితంగా 50% కి సమానం!", hi: "1/2 = 0.50 = 50%!" }
          }
        ],
        xpReward: 170,
        starsReward: 3
      },
      {
        id: "math-balance-algebra",
        labCategory: "math",
        title: { en: "Algebra Balance Scale: Solve for Mystery X", te: "బీజగణిత త్రాసు: రహస్య X విలువను కనుగొనండి", hi: "बीजगणित तुला: अज्ञात X का मान खोजें" },
        tagline: { en: "Balance two-pan scales to solve equations visually!", te: "సమీకరణాలను త్రాసు ద్వారా దృశ్యరూపంలో పరిష్కరించండి!", hi: "समीकरणों को तराजू से दृश्य रूप में हल करें!" },
        description: {
          en: "Place mystery boxes (X) and standard 1kg weights on a mechanical two-pan balance. Remove equal amounts from both sides until mystery X stands isolated!",
          te: "త్రాసుపై బరువులు మరియు రహస్య పెట్టెలను ఉంచి సమతూకం సాధించి X విలువను కనుగొనండి.",
          hi: "तराजू के दोनों पलड़ों को बराबर रखकर अज्ञात चर X का मान निकालें।"
        },
        minAgeLevel: "level3",
        difficulty: "advanced",
        estimatedMinutes: 8,
        badgeId: "badge-algebra-master",
        learningObjective: {
          en: "Understand algebraic equivalence: whatever mathematical operation you apply to one side of the equals sign (=), you must apply identically to the other side.",
          te: "సమీకరణం సమానత్వ నియమం: ఒక వైపు చేసే మార్పును రెండవ వైపు కూడా ఖచ్చితంగా చేయాలి.",
          hi: "समीकरण का संतुलन नियम: बराबर (=) के दोनों तरफ समान क्रिया करनी होती है।"
        },
        scientificExplanation: {
          en: "In the equation 2x + 3 = 11, subtracting 3 from both sides gives 2x = 8. Dividing both sides by 2 reveals that x = 4!",
          te: "2x + 3 = 11 లో ఇరువైపులా 3 తీసివేస్తే 2x = 8 అవుతుంది. 2 తో భాగిస్తే x = 4 వస్తుంది!",
          hi: "2x + 3 = 11 में दोनों तरफ से 3 घटाने पर 2x = 8, और 2 से भाग देने पर x = 4 प्राप्त होता है!"
        },
        realWorldApplication: {
          en: "Engineers, computer scientists, and financial analysts use algebra every day to calculate unknown costs, trajectories, and algorithmic variables!",
          te: "ఇంజనీర్లు, ఆర్థిక విశ్లేషకులు తెలియని విలువలను లెక్కించడానికి బీజగణితాన్ని ఉపయోగిస్తారు.",
          hi: "इंजीनियर और वैज्ञानिक अज्ञात मानों की गणना के लिए बीजगणित का उपयोग करते हैं!"
        },
        equipment: [
          { id: "box-x", name: { en: "Mystery Box (X)", te: "రహస్య పెట్టె (X)", hi: "रहस्यमय डिब्बा (X)" }, icon: "Box", color: "#8b5cf6", description: { en: "Unknown value block", te: "X విలువ పెట్టె", hi: "अज्ञात X" } },
          { id: "weight-1kg", name: { en: "1kg Counterweight", te: "1 కేజీ బరువు", hi: "1 किलो बांट" }, icon: "Circle", color: "#f59e0b", description: { en: "Standard metric unit weight", te: "ప్రామాణిక బరువు", hi: "मानक वजन" } },
          { id: "balance-beam", name: { en: "Mechanical Balance Scale", te: "సమతూక త్రాసు", hi: "यांत्रिक तराजू" }, icon: "Scale", color: "#3b82f6", description: { en: "Two-pan equilibrium scale", te: "రెండు పళ్లాల త్రాసు", hi: "संतुलन तराजू" } }
        ],
        steps: [
          { stepNumber: 1, title: { en: "Setup Equation: 2x + 3 = 11", te: "సమీకరణాన్ని అమర్చండి: 2x + 3 = 11", hi: "समीकरण देखें: 2x + 3 = 11" }, instruction: { en: "Left pan has 2 mystery X boxes + 3kg. Right pan has 11kg.", te: "ఎడమ వైపు 2X + 3కేజీ, కుడి వైపు 11కేజీ బరువులు ఉన్నాయి.", hi: "बाएं पलड़े पर 2X + 3 किलो और दाएं पर 11 किलो है।" } },
          { stepNumber: 2, title: { en: "Subtract 3kg from both pans", te: "ఇరువైపులా 3 కేజీలు తీసివేయండి", hi: "दोनों तरफ से 3 किलो हटाएं" }, instruction: { en: "Remove 3 weights from each pan to maintain perfect balance: 2x = 8kg.", te: "సమతూకం కోసం ఇరువైపులా 3 కేజీలు తగ్గించండి: 2x = 8kg.", hi: "संतुलन बनाए रखते हुए दोनों तरफ से 3 किलो हटाएं: 2x = 8।" } },
          { stepNumber: 3, title: { en: "Divide by 2 to isolate X", te: "2 తో విభజించి X విలువను కనుగొనండి", hi: "2 से भाग देकर X निकालें" }, instruction: { en: "If 2 boxes weigh 8kg, then 1 box (X) equals 4kg! Scale balances in equilibrium.", te: "2 పెట్టెలు 8 కేజీలు అయితే, 1 పెట్టె X = 4 కేజీలు! త్రాసు సమంగా ఉంటుంది.", hi: "2 डिब्बे = 8 किलो, अतः 1 डिब्बा X = 4 किलो!" } }
        ],
        quiz: [
          {
            id: "q-alg-1",
            question: { en: "If 2x = 8, what is the value of 1 mystery box x?", te: "2x = 8 అయితే, ఒక రహస్య పెట్టె x విలువ ఎంత?", hi: "यदि 2x = 8 है, तो x का मान क्या होगा?" },
            options: [
              { en: "x = 4", te: "x = 4", hi: "x = 4" },
              { en: "x = 6", te: "x = 6", hi: "x = 6" },
              { en: "x = 10", te: "x = 10", hi: "x = 10" }
            ],
            correctIndex: 0,
            explanation: { en: "Divide 8 by 2: 8 ÷ 2 = 4. Each mystery box weighs exactly 4kg!", te: "8 ని 2 తో భాగిస్తే 4 వస్తుంది: 8 ÷ 2 = 4!", hi: "8 को 2 से भाग देने पर 4 प्राप्त होता है: 8 ÷ 2 = 4!" }
          }
        ],
        xpReward: 190,
        starsReward: 4
      },
      {
        id: "math-coordinate-3d",
        labCategory: "math",
        title: {
          en: "3D Coordinate Geometry & Graph Plotter",
          te: "3D నిరూపక జ్యామితి & గ్రాఫ్ ప్లాటర్",
          hi: "3D निर्देशांक ज्यामिति और ग्राफ प्लॉटर"
        },
        tagline: {
          en: "Plot points on X, Y, and Z axes in 2D and 3D Cartesian space!",
          te: "2D మరియు 3D కార్టీసియన్ అక్షాలపై బిందువులను గుర్తించండి!",
          hi: "2D और 3D कार्तीय अक्षों (X, Y, Z) पर बिंदु प्लॉट करें!"
        },
        description: {
          en: "Explore an interactive 3D Cartesian coordinate system with positive and negative X, Y, and Z axes. Plot points like (2,3), (-2,4), and (2,3,4), inspect quadrants and octants, and solve coordinate challenges!",
          te: "ధన మరియు ఋణ X, Y, Z అక్షాలతో 3D కార్టీసియన్ వ్యవస్థను పరిశీలించండి. బిందువులను గుర్తించి క్వాడ్రంట్లను అర్థం చేసుకోండి.",
          hi: "धनात्मक और ऋणात्मक X, Y और Z अक्षों वाले 3D कार्तीय तल में बिंदु प्लॉट करें, चतुर्थांश समझें और चुनौतियां हल करें।"
        },
        minAgeLevel: "level2",
        difficulty: "intermediate",
        estimatedMinutes: 7,
        badgeId: "badge-coordinate-master",
        learningObjective: {
          en: "Understand how Cartesian coordinates (x, y) and (x, y, z) uniquely define any point's position relative to the origin (0,0,0).",
          te: "మూలబిందువు (0,0,0) నుండి ఏ బిందువు స్థానాన్నైనా నిరూపకాల ద్వారా ఎలా గుర్తించాలో నేర్చుకోండి.",
          hi: "समझें कि मूल बिंदु (0,0,0) के सापेक्ष निर्देशांक (x, y, z) किसी बिंदु की सटीक स्थिति कैसे तय करते हैं।"
        },
        scientificExplanation: {
          en: "René Descartes invented the Cartesian coordinate system so algebraic numbers can represent geometric locations. Moving along X (left/right), Y (up/down), and Z (forward/back) pinpoints any point in 3D space.",
          te: "రెనే డెకార్ట్ కనుగొన్న కార్టీసియన్ వ్యవస్థలో X, Y, Z అక్షాల ద్వారా 3D అంతరిక్షంలోని ఏ స్థానాన్నైనా ఖచ్చితంగా సూచించవచ్చు.",
          hi: "कार्तीय निर्देशांक प्रणाली में X (क्षैतिज), Y (ऊर्ध्वाधर) और Z (गहराई) अक्ष मिलकर 3D अंतरिक्ष में हर बिंदु की स्थिति बताते हैं।"
        },
        realWorldApplication: {
          en: "GPS navigation, 3D animation, robotics, flight control, and video game physics engines all use 3D Cartesian coordinates!",
          te: "GPS నావిగేషన్, 3D యానిమేషన్, రోబోటిక్స్ మరియు వీడియో గేమ్‌లు 3D నిరూపకాలను ఉపయోగిస్తాయి.",
          hi: "GPS नेविगेशन, 3D एनिमेशन, रोबोटिक्स और वीडियो गेम इंजन 3D निर्देशांक प्रणाली पर काम करते हैं!"
        },
        equipment: [
          { id: "cartesian-grid", name: { en: "3D Cartesian Axes", te: "3D కార్టీసియన్ అక్షాలు", hi: "3D कार्तीय अक्ष" }, icon: "Compass", color: "#f59e0b", description: { en: "X, Y, and Z coordinate grid", te: "X, Y, Z నిరూపక గ్రిడ్", hi: "X, Y, Z निर्देशांक ग्रिड" } },
          { id: "point-plotter", name: { en: "Point Plotter", te: "బిందు ప్లాటర్", hi: "बिंदु प्लॉटर" }, icon: "Target", color: "#3b82f6", description: { en: "Plot (x, y, z) markers", te: "(x, y, z) బిందువులను గుర్తించండి", hi: "(x, y, z) बिंदु चिह्नित करें" } }
        ],
        steps: [
          { stepNumber: 1, title: { en: "Explore the Origin & Axes", te: "మూలబిందువు & అక్షాలను చూడండి", hi: "मूल बिंदु और अक्ष देखें" }, instruction: { en: "Locate the origin (0,0,0) where the red X, green Y, and blue Z axes intersect.", te: "ఎరుపు X, ఆకుపచ్చ Y, నీలం Z అక్షాలు కలిసే మూలబిందువు (0,0,0) ను గుర్తించండి.", hi: "लाल X, हरे Y और नीले Z अक्ष के मिलन बिंदु (0,0,0) को पहचानें।" } },
          { stepNumber: 2, title: { en: "Plot 2D & 3D Points", te: "2D & 3D బిందువులను గుర్తించండి", hi: "2D और 3D बिंदु प्लॉट करें" }, instruction: { en: "Plot (2,3), (-2,4), and (2,3,4) and observe their quadrants and octants.", te: "(2,3), (-2,4) మరియు (2,3,4) బిందువులను ప్లాట్ చేసి వాటి స్థానాలను పరిశీలించండి.", hi: "(2,3), (-2,4) और (2,3,4) प्लॉट करें और उनके चतुर्थांश देखें।" } },
          { stepNumber: 3, title: { en: "Solve Coordinate Challenge", te: "నిరూపక సవాలును పూర్తి చేయండి", hi: "निर्देशांक चुनौती हल करें" }, instruction: { en: "Adjust X, Y, and Z sliders to hit the target coordinate!", te: "లక్ష్య నిరూపకాన్ని చేరుకోవడానికి X, Y, Z స్లైడర్లను సర్దుబాటు చేయండి!", hi: "लक्ष्य निर्देशांक पर पहुंचने के लिए X, Y और Z स्लाइडर सेट करें!" } }
        ],
        quiz: [
          {
            id: "q-coord-1",
            question: { en: "In which quadrant does the point (-2, 4) lie on the 2D XY plane?", te: "2D XY తలంలో (-2, 4) బిందువు ఏ క్వాడ్రంట్‌లో ఉంటుంది?", hi: "2D XY तल में बिंदु (-2, 4) किस चतुर्थांश (Quadrant) में स्थित है?" },
            options: [
              { en: "Quadrant II (-X, +Y)", te: "క్వాడ్రంట్ II (-X, +Y)", hi: "चतुर्थांश II (-X, +Y)" },
              { en: "Quadrant I (+X, +Y)", te: "క్వాడ్రంట్ I (+X, +Y)", hi: "चतुर्थांश I (+X, +Y)" },
              { en: "Quadrant IV (+X, -Y)", te: "క్వాడ్రంట్ IV (+X, -Y)", hi: "चतुर्थांश IV (+X, -Y)" }
            ],
            correctIndex: 0,
            explanation: { en: "Because X = -2 is negative and Y = 4 is positive, (-2, 4) lies in Quadrant II!", te: "X ఋణాత్మకం (-2) మరియు Y ధనాత్మకం (+4) కాబట్టి ఇది క్వాడ్రంట్ II లో ఉంటుంది!", hi: "क्योंकि X ऋणात्मक (-2) और Y धनात्मक (+4) है, यह चतुर्थांश II में है!" }
          }
        ],
        xpReward: 185,
        starsReward: 4
      },
      {
        id: "math-angles-triangles",
        labCategory: "math",
        title: {
          en: "Geometry Explorer – Angles & Triangles",
          te: "జ్యామితి అన్వేషకుడు – కోణాలు & త్రిభుజాలు",
          hi: "ज्यामिति एक्सप्लोरर – कोण और त्रिभुज"
        },
        tagline: {
          en: "Measure 360° angles with a protractor and prove every triangle sums to 180°!",
          te: "360° కోణమానినితో కోణాలను కొలిచి త్రిభుజ కోణాల మొత్తం 180° అని నిరూపించండి!",
          hi: "360° चांदे से कोण मापें और सिद्ध करें कि हर त्रिभुज के कोणों का योग 180° होता है!"
        },
        description: {
          en: "Spin an interactive 360-degree protractor to classify acute, right, obtuse, straight, and reflex angles. Then reshape equilateral, isosceles, and scalene triangles using side sliders to see their interior angles always total 180°!",
          te: "అల్ప, లంబ, అధిక, సరళ మరియు పరావర్తన కోణాలను పరిశీలించండి. త్రిభుజ భుజాలను మార్చి అంతర కోణాల మొత్తం 180° అని చూడండి.",
          hi: "न्यून, सम, अधिक, ऋजु और प्रतिवर्ती कोणों का अन्वेषण करें और समबाहु, समद्विबाहु व विषमबाहु त्रिभुजों के कोणों का योग 180° सत्यापित करें।"
        },
        minAgeLevel: "level1",
        difficulty: "beginner",
        estimatedMinutes: 6,
        badgeId: "badge-angles-master",
        learningObjective: {
          en: "Classify all 5 angle types (acute, right, obtuse, straight, reflex) and 3 triangle types (equilateral, isosceles, scalene) while verifying the 180° triangle angle sum theorem.",
          te: "5 రకాల కోణాలు మరియు 3 రకాల త్రిభుజాలను గుర్తించి త్రిభుజ అంతర కోణాల మొత్తం 180° సిద్ధాంతాన్ని నేర్చుకోండి.",
          hi: "सभी 5 प्रकार के कोणों और 3 प्रकार के त्रिभुजों को पहचानें तथा त्रिभुज के 180° कोण योग प्रमेय को समझें।"
        },
        scientificExplanation: {
          en: "A full circle measures 360°. A right angle is 90°, a straight angle is 180°, and by the Law of Cosines, the three interior angles of any flat triangle always add up to exactly 180°!",
          te: "పూర్తి వృత్తం 360°. లంబ కోణం 90°, సరళ కోణం 180°, మరియు ఏ త్రిభుజం యొక్క మూడు అంతర కోణాల మొత్తం ఎల్లప్పుడూ 180° అవుతుంది!",
          hi: "एक पूर्ण वृत्त 360° का होता है। समकोण 90° का होता है और किसी भी त्रिभुज के तीनों अंतःकोणों का योग हमेशा ठीक 180° होता है!"
        },
        realWorldApplication: {
          en: "Bridge trusses, roof architecture, solar panel tilt angles, and sports trajectories rely on precise angle and triangle geometry!",
          te: "వంతెనల నిర్మాణం, భవన పైకప్పులు మరియు సోలార్ ప్యానెల్ కోణాలలో త్రిభుజ జ్యామితి ఉపయోగిస్తారు.",
          hi: "पुलों की संरचना, वास्तुकला और इंजीनियरिंग में कोणों और त्रिभुजों का व्यापक उपयोग होता है!"
        },
        equipment: [
          { id: "protractor-360", name: { en: "360° Protractor", te: "360° కోణమానిని", hi: "360° चांदा" }, icon: "Compass", color: "#f97316", description: { en: "Interactive angle measurer", te: "కోణాల కొలత పరికరం", hi: "कोण मापक" } },
          { id: "triangle-builder", name: { en: "Triangle Builder", te: "త్రిభుజ నిర్మాణం", hi: "त्रिभुज निर्माता" }, icon: "Shapes", color: "#f59e0b", description: { en: "Live side & angle analyzer", te: "భుజాలు & కోణాల విశ్లేషకం", hi: "भुजा और कोण विश्लेषक" } }
        ],
        steps: [
          { stepNumber: 1, title: { en: "Explore 360° Angles", te: "360° కోణాలను పరిశీలించండి", hi: "360° कोणों का अन्वेषण करें" }, instruction: { en: "Slide the protractor through acute (<90°), right (90°), obtuse, straight (180°), and reflex (>180°) angles.", te: "అల్ప, లంబ, అధిక, సరళ మరియు పరావర్తన కోణాలను స్లైడర్ ద్వారా మార్చి చూడండి.", hi: "स्लाइडर से न्यून, सम, अधिक, ऋजु और प्रतिवर्ती कोण देखें।" } },
          { stepNumber: 2, title: { en: "Classify Triangles", te: "త్రిభుజాలను వర్గీకరించండి", hi: "त्रिभुजों का वर्गीकरण करें" }, instruction: { en: "Adjust sides a, b, and c to build Equilateral, Isosceles, and Scalene triangles.", te: "a, b, c భుజాలను మార్చి సమబాహు, సమద్విబాహు మరియు విషమబాహు త్రిభుజాలను నిర్మించండి.", hi: "भुजाओं a, b, c को बदलकर समबाहु, समद्विबाहु और विषमबाहु त्रिभुज बनाएं।" } },
          { stepNumber: 3, title: { en: "Verify 180° Sum", te: "180° మొత్తాన్ని నిరూపించండి", hi: "180° योग सत्यापित करें" }, instruction: { en: "Check that ∠A + ∠B + ∠C always equals 180° and complete a geometry challenge!", te: "∠A + ∠B + ∠C ఎల్లప్పుడూ 180° అని నిర్ధారించుకుని సవాలును పూర్తి చేయండి!", hi: "जांचें कि ∠A + ∠B + ∠C हमेशा 180° है और चुनौती हल करें!" } }
        ],
        quiz: [
          {
            id: "q-angle-1",
            question: { en: "What is the sum of the three interior angles of ANY triangle?", te: "ఏదైనా త్రిభుజంలోని మూడు అంతర కోణాల మొత్తం ఎంత?", hi: "किसी भी त्रिभुज के तीनों अंतःकोणों का योग कितना होता है?" },
            options: [
              { en: "180°", te: "180°", hi: "180°" },
              { en: "90°", te: "90°", hi: "90°" },
              { en: "360°", te: "360°", hi: "360°" }
            ],
            correctIndex: 0,
            explanation: { en: "Whether equilateral, isosceles, or scalene, the interior angles of every triangle always add up to 180°!", te: "ఏ రకమైన త్రిభుజమైనా మూడు అంతర కోణాల మొత్తం ఎల్లప్పుడూ 180° ఉంటుంది!", hi: "चाहे त्रिभुज कैसा भी हो, उसके तीनों अंतःकोणों का योग हमेशा 180° होता है!" }
          }
        ],
        xpReward: 175,
        starsReward: 3
      },
      {
        id: "math-probability-stats",
        labCategory: "math",
        title: {
          en: "Probability & Statistics Simulator",
          te: "సంభావ్యత & గణాంకాల సిమ్యులేటర్",
          hi: "प्रायिकता और सांख्यिकी सिम्युलेटर"
        },
        tagline: {
          en: "Toss coins, roll dice 100×, spin wheels, and compare theoretical vs. experimental probability!",
          te: "నాణేలు, పాచికలు మరియు స్పిన్నర్‌తో ప్రయోగాలు చేసి సంభావ్యతను విశ్లేషించండి!",
          hi: "सिक्के उछालें, 100 बार पासा फेंकें, स्पिनर घुमाएं और सैद्धांतिक बनाम प्रायोगिक प्रायिकता की तुलना करें!"
        },
        description: {
          en: "Run interactive trials with a virtual coin, a 6-sided die, and a 4-color probability spinner. Perform 1, 10, or 100 trials at once and watch frequency tables and bar charts converge toward theoretical probability!",
          te: "నాణెం, 6 ముఖాల పాచిక మరియు స్పిన్నర్‌తో 1, 10 లేదా 100 ప్రయోగాలు చేసి పౌనఃపున్య పట్టికలు మరియు బార్ చార్ట్‌లను పరిశీలించండి.",
          hi: "वर्चुअल सिक्के, 6-फलक पासे और स्पिनर के साथ 1, 10 या 100 परीक्षण करें और बार चार्ट व आवृत्ति तालिका का विश्लेषण करें।"
        },
        minAgeLevel: "level3",
        difficulty: "advanced",
        estimatedMinutes: 8,
        badgeId: "badge-probability-master",
        learningObjective: {
          en: "Distinguish theoretical probability from experimental probability and observe the Law of Large Numbers across repeated trials.",
          te: "సైద్ధాంతిక సంభావ్యత మరియు ప్రయోగాత్మక సంభావ్యత మధ్య తేడాను మరియు పెద్ద సంఖ్యల నియమాన్ని అర్థం చేసుకోండి.",
          hi: "सैद्धांतिक और प्रायोगिक प्रायिकता के बीच अंतर समझें और बड़ी संख्या के नियम (Law of Large Numbers) का अवलोकन करें।"
        },
        scientificExplanation: {
          en: "Theoretical probability predicts what should happen (e.g., 50% for an even die roll: 2, 4, or 6 out of 6). Experimental probability is what actually happens in trials—and as you run 100+ trials, experimental results converge closer to theory!",
          te: "సైద్ధాంతిక సంభావ్యత ఏమి జరగాలో అంచనా వేస్తుంది. ఎక్కువ ప్రయోగాలు (100+) చేసిన కొద్దీ ప్రయోగాత్మక ఫలితాలు సైద్ధాంతిక విలువకు దగ్గరగా వస్తాయి!",
          hi: "सैद्धांतिक प्रायिकता अपेक्षित परिणाम बताती है, जबकि प्रायोगिक प्रायिकता वास्तविक परीक्षणों पर आधारित होती है। 100+ परीक्षणों के साथ दोनों करीब आने लगते हैं!"
        },
        realWorldApplication: {
          en: "Weather forecasting, medical clinical trials, data science, AI machine learning, and sports analytics all depend on probability and statistics!",
          te: "వాతావరణ అంచనాలు, వైద్య పరిశోధనలు, డేటా సైన్స్ మరియు AI లో సంభావ్యత, గణాంకాలు కీలక పాత్ర పోషిస్తాయి.",
          hi: "मौसम पूर्वानुमान, डेटा साइंस, चिकित्सा परीक्षण और AI में प्रायिकता और सांख्यिकी का उपयोग होता है!"
        },
        equipment: [
          { id: "sim-coin-die", name: { en: "Coin, Die & Spinner", te: "నాణెం, పాచిక & స్పిన్నర్", hi: "सिक्का, पासा और स्पिनर" }, icon: "Sparkles", color: "#f59e0b", description: { en: "Random trial generators", te: "యాదృచ్ఛిక ప్రయోగ పరికరాలు", hi: "यादृच्छिक परीक्षण उपकरण" } },
          { id: "freq-chart", name: { en: "Frequency Analyzer", te: "పౌనఃపున్య విశ్లేషకం", hi: "आवृत्ति विश्लेषक" }, icon: "BarChart3", color: "#ea580c", description: { en: "Live bar chart & table", te: "లైవ్ బార్ చార్ట్ & పట్టిక", hi: "लाइव बार चार्ट और तालिका" } }
        ],
        steps: [
          { stepNumber: 1, title: { en: "Run Single Trials", te: "ఒక్కో ప్రయోగం చేయండి", hi: "एकल परीक्षण चलाएं" }, instruction: { en: "Toss the coin, roll the 6-sided die, or spin the color wheel and watch the frequency table update.", te: "నాణెం ఎగరవేయండి లేదా పాచిక వేసి పౌనఃపున్య పట్టిక ఎలా మారుతుందో చూడండి.", hi: "सिक्का उछालें, पासा फेंकें या स्पिनर घुमाएं और आवृत्ति तालिका देखें।" } },
          { stepNumber: 2, title: { en: "Run 100 Trials", te: "100 ప్రయోగాలు చేయండి", hi: "100 परीक्षण चलाएं" }, instruction: { en: "Click +100× to see experimental bar heights approach the theoretical probability line!", te: "+100× క్లిక్ చేసి ప్రయోగాత్మక ఫలితాలు సైద్ధాంతిక విలువకు ఎలా దగ్గరవుతాయో చూడండి!", hi: "+100× पर क्लिक करें और देखें कि प्रायोगिक मान सैद्धांतिक मान के करीब कैसे आते हैं!" } },
          { stepNumber: 3, title: { en: "Check Even Probability", te: "సరి సంఖ్య సంభావ్యతను పరిశీలించండి", hi: "सम संख्या की प्रायिकता जांचें" }, instruction: { en: "In Dice mode, compare the experimental P(Even) with the theoretical 50% (3/6)!", te: "పాచిక మోడ్‌లో సరి సంఖ్య (2, 4, 6) సంభావ్యతను సైద్ధాంతిక 50% తో పోల్చండి!", hi: "पासा मोड में सम संख्या (2, 4, 6) की प्रायोगिक प्रायिकता की तुलना 50% से करें!" } }
        ],
        quiz: [
          {
            id: "q-prob-1",
            question: { en: "What is the theoretical probability of rolling an even number (2, 4, or 6) on a fair 6-sided die?", te: "ఒక 6 ముఖాల పాచికపై సరి సంఖ్య (2, 4, లేదా 6) వచ్చే సైద్ధాంతిక సంభావ్యత ఎంత?", hi: "एक निष्पक्ष 6-फलक पासे पर सम संख्या (2, 4, या 6) आने की सैद्धांतिक प्रायिकता क्या है?" },
            options: [
              { en: "50% (3/6 = 1/2)", te: "50% (3/6 = 1/2)", hi: "50% (3/6 = 1/2)" },
              { en: "16.7% (1/6)", te: "16.7% (1/6)", hi: "16.7% (1/6)" },
              { en: "33.3% (2/6)", te: "33.3% (2/6)", hi: "33.3% (2/6)" }
            ],
            correctIndex: 0,
            explanation: { en: "There are 3 even numbers (2, 4, 6) out of 6 equally likely outcomes: 3/6 = 1/2 = 50%!", te: "6 ఫలితాలలో 3 సరి సంఖ్యలు (2, 4, 6) ఉన్నాయి: 3/6 = 1/2 = 50%!", hi: "6 संभावित परिणामों में से 3 सम संख्याएं (2, 4, 6) हैं: 3/6 = 1/2 = 50%!" }
          }
        ],
        xpReward: 200,
        starsReward: 5
      }
    ]
  }
];

export const ALL_BADGES: Badge[] = [
  { id: "badge-color-master", title: { en: "Color Alchemist", te: "రంగుల మాంత్రికుడు", hi: "रंग जादूगर" }, description: { en: "Mastered color mixing in Chemistry Lab", te: "కెమిస్ట్రీ ల్యాబ్‌లో రంగుల మిశ్రమాన్ని పూర్తి చేశారు", hi: "रंगों के मिश्रण में महारत हासिल की" }, icon: "Palette", labCategory: "chemistry", rarity: "common" },
  { id: "badge-matter-master", title: { en: "Phase Shifter", te: "పదార్థాల విజేత", hi: "पदार्थ अवस्था मास्टर" }, description: { en: "Froze and boiled matter across 3 states", te: "మంచు, నీరు మరియు ఆవిరి స్థితులను పరిశీలించారు", hi: "ठोस, द्रव और गैस अवस्थाएं सीखीं" }, icon: "Flame", labCategory: "chemistry", rarity: "common" },
  { id: "badge-volcano-master", title: { en: "Volcano Master", te: "అగ్నిపర్వత విజేత", hi: "ज्वालामुखी विजेता" }, description: { en: "Triggered dynamic carbon dioxide eruption", te: "రసాయన చర్య ద్వారా బుడగల విస్ఫోటనం సాధించారు", hi: "गैस और झागदार विस्फोट बनाया" }, icon: "Sparkles", labCategory: "chemistry", rarity: "rare" },
  { id: "badge-ph-master", title: { en: "pH Rainbow Chemist", te: "pH ఇంద్రధనుస్సు శాస్త్రవేత్త", hi: "pH इंद्रधनुष केमिस्ट" }, description: { en: "Tested acids, neutrals and bases on the pH scale", te: "ఆమ్లాలు మరియు క్షారాల pH స్థాయిలను కొలిచారు", hi: "अम्ल और क्षार की जांच की" }, icon: "Activity", labCategory: "chemistry", rarity: "rare" },
  { id: "badge-density-master", title: { en: "Density Architect", te: "సాంద్రత శిల్పి", hi: "घनत्व मास्टर" }, description: { en: "Stacked floating liquid layers in perfect equilibrium", te: "సాంద్రత స్తంభాన్ని నిర్మించారు", hi: "घनत्व के आधार पर परतें बनाईं" }, icon: "Layers", labCategory: "chemistry", rarity: "rare" },

  { id: "badge-circuit-master", title: { en: "Master of Circuits", te: "విద్యుత్ వలయ నిపుణుడు", hi: "सर्किट मास्टर" }, description: { en: "Built an intact working electric circuit loop", te: "విద్యుత్ వలయాన్ని నిర్మించి బల్బును వెలిగించారు", hi: "सफल इलेक्ट्रिक सर्किट बनाया" }, icon: "Zap", labCategory: "physics", rarity: "common" },
  { id: "badge-gravity-master", title: { en: "Galileo Disciple", te: "గెలీలియో వారసుడు", hi: "गैलिलियो शिष्य" }, description: { en: "Proved gravity equality in a vacuum chamber", te: "శూన్యంలో గురుత్వాకర్షణ సమానత్వాన్ని నిరూపించారు", hi: "निर्वात में गुरुत्वाकर्षण सिद्ध किया" }, icon: "Compass", labCategory: "physics", rarity: "rare" },
  { id: "badge-magnet-master", title: { en: "Magnetic Sorcerer", te: "అయస్కాంత శోధకుడు", hi: "चुंबकीय जादूगर" }, description: { en: "Mapped 3D magnetic fields and tested poles", te: "అయస్కాంత క్షేత్రాలను ఆవిష్కరించారు", hi: "चुंबकीय क्षेत्र रेखाएं देखीं" }, icon: "Magnet", labCategory: "physics", rarity: "common" },
  { id: "badge-optics-master", title: { en: "Spectrum Splitter", te: "కాంతి విశ్లేషకుడు", hi: "प्रकाश विशेषज्ञ" }, description: { en: "Refracted white light into full rainbow ROYGBIV", te: "పట్టకంతో కాంతిని 7 రంగులుగా విడగొట్టారు", hi: "प्रिज्म से 7 रंग निकाले" }, icon: "Sun", labCategory: "physics", rarity: "epic" },
  { id: "badge-sound-master", title: { en: "Harmonic Maestro", te: "ధ్వని తరంగ నిపుణుడు", hi: "ध्वनि मास्टर" }, description: { en: "Visualized oscillation frequencies and pitches", te: "ధ్వని పౌనఃపున్యాన్ని ప్రయోగపూర్వకంగా పరిశీలించారు", hi: "ध्वनि तरंगों का अध्ययन किया" }, icon: "Music", labCategory: "physics", rarity: "rare" },
  { id: "badge-lever-master", title: { en: "Archimedes Champion", te: "సరళ యంత్ర వీరుడు", hi: "उत्तोलक चैंपियन" }, description: { en: "Harnessed mechanical advantage to lift 100kg", te: "లివర్ ద్వారా భారీ బరువును సులభంగా ఎత్తారు", hi: "कम बल से भारी पत्थर उठाया" }, icon: "Award", labCategory: "physics", rarity: "rare" },

  { id: "badge-body-master", title: { en: "Anatomy Explorer", te: "శరీర నిర్మాణ అన్వేషకుడు", hi: "शरीर रचना खोजी" }, description: { en: "Inspected brain, lungs, and heart in 3D", te: "మానవ శరీర అవయవాల పనితీరును పరిశీలించారు", hi: "मानव अंगों की खोज की" }, icon: "Heart", labCategory: "biology", rarity: "common" },
  { id: "badge-heart-master", title: { en: "Cardio Commander", te: "గుండె స్పందన నిపుణుడు", hi: "हृदय विशेषज्ञ" }, description: { en: "Traced red & blue double circulatory loops", te: "రక్త ప్రసరణ వ్యవస్థను సంపూర్ణంగా అర్థం చేసుకున్నారు", hi: "रक्त परिसंचरण तंत्र समझा" }, icon: "HeartPulse", labCategory: "biology", rarity: "epic" },
  { id: "badge-botany-master", title: { en: "Green Sprout Botanist", te: "మొక్కల సంరక్షకుడు", hi: "वनस्पति वैज्ञानिक" }, description: { en: "Nurtured a seed into full flower bloom", te: "విత్తనం నుండి పువ్వు వరకు మొక్కను పెంచారు", hi: "बीज से फूल उगाया" }, icon: "Sprout", labCategory: "biology", rarity: "common" },
  { id: "badge-photo-master", title: { en: "Solar Sugar Synthesizer", te: "సౌర ఆహార నిపుణుడు", hi: "प्रकाश संश्लेषण मास्टर" }, description: { en: "Manufactured oxygen and glucose via photosynthesis", te: "కిరణజన్య సంయోగక్రియ ద్వారా ఆక్సిజన్ ఉత్పత్తి చేశారు", hi: "धूप से ऑक्सीजन बनाई" }, icon: "Leaf", labCategory: "biology", rarity: "rare" },
  { id: "badge-cell-master", title: { en: "Microscopic Detective", te: "సూక్ష్మ కణ శోధకుడు", hi: "कोशिका खोजी" }, description: { en: "Examined plant and animal cells under 1000x", te: "మైక్రోస్కోప్ కింద కణ భాగాలను పరిశీలించారు", hi: "कोशिकाओं का अध्ययन किया" }, icon: "Search", labCategory: "biology", rarity: "epic" },
  { id: "badge-dna-master", title: { en: "Genetics Pioneer", te: "జన్యుశాస్త్ర నిపుణుడు", hi: "आनुवंशिकी विशेषज्ञ" }, description: { en: "Explored 3D DNA double helix, replication, chromosomes & Punnett genetics", te: "3D DNA, క్రోమోజోమ్‌లు మరియు పున్నెట్ జన్యుశాస్త్రాన్ని పూర్తి చేశారు", hi: "3D DNA, गुणसूत्र और पुनेट वंशागति में महारत हासिल की" }, icon: "Dna", labCategory: "biology", rarity: "epic" },

  { id: "badge-solar-master", title: { en: "Cosmic Voyager", te: "ఖగోళ యాత్రికుడు", hi: "अंतरिक्ष यात्री" }, description: { en: "Toured all 8 planetary orbits around the Sun", te: "సౌర కుటుంబంలోని 8 గ్రహాలను సందర్శించారు", hi: "8 ग्रहों की यात्रा पूरी की" }, icon: "Globe", labCategory: "space", rarity: "rare" },
  { id: "badge-rotation-master", title: { en: "Earth Spinner", te: "భూభ్రమణ వీక్షకుడు", hi: "दिन-रात चक्र विजेता" }, description: { en: "Mastered Earth's 24-hour day and night cycle", te: "భూభ్రమణం ద్వారా పగలు రాత్రుల రహస్యాన్ని తెలుసుకున్నారు", hi: "पृथ्वी का घूर्णन समझा" }, icon: "SunMoon", labCategory: "space", rarity: "common" },
  { id: "badge-moon-master", title: { en: "Lunar Master", te: "చంద్రకళా ప్రవీణుడు", hi: "चंद्रमा मास्टर" }, description: { en: "Observed New Moon to Full Moon phases", te: "చంద్రుని దశలను పరిశీలించారు", hi: "चंद्रमा की 8 कलाएं सीखीं" }, icon: "Moon", labCategory: "space", rarity: "rare" },
  { id: "badge-rocket-master", title: { en: "Deep Space Pioneer", te: "రాకెట్ శాస్త్రవేత్త", hi: "रॉकेट वैज्ञानिक" }, description: { en: "Launched rockets across 4 different planetary gravities", te: "వివిధ గ్రహాలపై రాకెట్లను విజయవంతంగా ప్రయోగించారు", hi: "चार ग्रहों पर रॉकेट लॉन्च किया" }, icon: "Rocket", labCategory: "space", rarity: "legendary" },
  { id: "badge-satellite-master", title: { en: "Orbital Engineer", te: "కక్ష్య ఇంజనీర్", hi: "कक्षीय अभियंता" }, description: { en: "Mastered LEO, MEO, and GEO satellite orbits and communications", te: "LEO, MEO, GEO ఉపగ్రహ కక్ష్యలను అర్థం చేసుకున్నారు", hi: "LEO, MEO और GEO उपग्रह कक्षाओं में महारत हासिल की" }, icon: "Radio", labCategory: "space", rarity: "epic" },
  { id: "badge-asteroid-master", title: { en: "Planetary Defender", te: "గ్రహ రక్షకుడు", hi: "ग्रह रक्षक" }, description: { en: "Simulated comet orbits, kinetic energy, and planetary impacts", te: "తోకచుక్కలు మరియు ఉల్కాపాత గతిశక్తిని విశ్లేషించారు", hi: "धूमकेतु कक्षाओं और उल्का प्रभावों का विश्लेषण किया" }, icon: "Flame", labCategory: "space", rarity: "epic" },

  { id: "badge-water-master", title: { en: "Cloudmaker", te: "మేఘాల సృష్టికర్త", hi: "जल चक्र मास्टर" }, description: { en: "Guided water through evaporation and precipitation", te: "జల చక్రాన్ని విజయవంతంగా పూర్తి చేశారు", hi: "जल चक्र पूरा किया" }, icon: "CloudRain", labCategory: "environment", rarity: "common" },
  { id: "badge-recycle-master", title: { en: "Planet Protector", te: "భూమి రక్షకుడు", hi: "पर्यावरण रक्षक" }, description: { en: "Sorted plastics, compost, and paper for zero waste", te: "చెత్తను సమర్థవంతంగా వేరు చేసి రీసైకిల్ చేశారు", hi: "कचरा प्रबंधन सीखा" }, icon: "Recycle", labCategory: "environment", rarity: "rare" },
  { id: "badge-energy-master", title: { en: "Clean Energy Pioneer", te: "హరిత ఇంధన రక్షకుడు", hi: "स्वच्छ ऊर्जा अग्रणी" }, description: { en: "Powered an eco-city with 100% wind & solar grid", te: "సౌర మరియు పవన విద్యుత్‌తో నగరానికి వెలుగులు ఇచ్చారు", hi: "सौर और पवन ऊर्जा ग्रिड चालू किया" }, icon: "Sun", labCategory: "environment", rarity: "epic" },
  { id: "badge-soil-master", title: { en: "Soil Guardian", te: "నేల సంరక్షకుడు", hi: "मृदा रक्षक" }, description: { en: "Protected hillsides from erosion using trees and terraces", te: "చెట్లు మరియు టెర్రస్‌లతో నేల కోతను అరికట్టారు", hi: "पेड़ों और सीढ़ीदार खेती से मृदा अपरदन रोका" }, icon: "Trees", labCategory: "environment", rarity: "rare" },
  { id: "badge-ecosystem-master", title: { en: "Biodiversity Steward", te: "జీవవైవిధ్య రక్షకుడు", hi: "जैव विविधता संरक्षक" }, description: { en: "Built a balanced forest food chain and tested ecosystem health", te: "అటవీ ఆహార గొలుసును నిర్మించి పర్యావరణ సమతుల్యతను పరీక్షించారు", hi: "वन खाद्य श्रृंखला बनाकर पारिस्थितिकी संतुलन सीखा" }, icon: "Leaf", labCategory: "environment", rarity: "rare" },
  { id: "badge-air-master", title: { en: "Clean Air Champion", te: "స్వచ్ఛ వాయు విజేత", hi: "स्वच्छ वायु चैंपियन" }, description: { en: "Reduced city emissions and achieved Good AQI (≤ 50)", te: "నగర కాలుష్యాన్ని తగ్గించి మంచి AQI సాధించారు", hi: "शहर का प्रदूषण कम कर अच्छा AQI हासिल किया" }, icon: "Activity", labCategory: "environment", rarity: "epic" },

  { id: "badge-geometry-master", title: { en: "Geometry Architect", te: "జ్యామితి శిల్పి", hi: "ज्यामिति वास्तुकार" }, description: { en: "Mastered 3D polyhedra vertices, edges and faces", te: "3D ఘన ఆకారాల లక్షణాలను నేర్చుకున్నారు", hi: "3D पॉलीहेड्रा के फलक और शीर्ष सीखे" }, icon: "Shapes", labCategory: "math", rarity: "rare" },
  { id: "badge-fractions-master", title: { en: "Fraction Wizard", te: "భిన్నాల మాంత్రికుడు", hi: "भिन्न जादूगर" }, description: { en: "Mastered visual fraction slices and equivalence", te: "పిజ్జా భిన్నాలు మరియు శాతాలలో ప్రావీణ్యం సాధించారు", hi: "पिज्जा के टुकड़ों से भिन्न सीखे" }, icon: "PieChart", labCategory: "math", rarity: "common" },
  { id: "badge-algebra-master", title: { en: "Equivalence Sage", te: "సమీకరణాల విజేత", hi: "बीजगणित संतुलन मास्टर" }, description: { en: "Balanced equations on a scale to isolate mystery X", te: "త్రాసుపై సమతూకం సాధించి X విలువను కనుగొన్నారు", hi: "तराजू को संतुलित कर अज्ञात X ज्ञात किया" }, icon: "Award", labCategory: "math", rarity: "epic" },
  { id: "badge-coordinate-master", title: { en: "Coordinate Navigator", te: "నిరూపక నావిగేటర్", hi: "निर्देशांक नेविगेटर" }, description: { en: "Plotted 2D & 3D points across Cartesian axes", te: "2D & 3D కార్టీసియన్ అక్షాలపై బిందువులను గుర్తించారు", hi: "2D और 3D कार्तीय अक्षों पर बिंदु प्लॉट किए" }, icon: "Compass", labCategory: "math", rarity: "rare" },
  { id: "badge-angles-master", title: { en: "Angle Architect", te: "కోణాల శిల్పి", hi: "कोण वास्तुकार" }, description: { en: "Mastered 360° angles and the 180° triangle theorem", te: "360° కోణాలు మరియు 180° త్రిభుజ సిద్ధాంతాన్ని నేర్చుకున్నారు", hi: "360° कोण और 180° त्रिभुज प्रमेय में महारत हासिल की" }, icon: "Shapes", labCategory: "math", rarity: "common" },
  { id: "badge-probability-master", title: { en: "Data Statistician", te: "గణాంక శాస్త్రవేత్త", hi: "प्रायिकता विशेषज्ञ" }, description: { en: "Simulated 100+ trials to verify probability distributions", te: "100+ ప్రయోగాలతో సంభావ్యత విశ్లేషణ పూర్తి చేశారు", hi: "100+ परीक्षणों से प्रायिकता वितरण सत्यापित किया" }, icon: "BarChart3", labCategory: "math", rarity: "epic" },

  { id: "badge-butterfly-master", title: { en: "Metamorphosis Sage", te: "రూపాంతర విజేత", hi: "तितली जीवन चक्र विजेता" }, description: { en: "Guided a caterpillar from egg to winged butterfly", te: "సీతాకోకచిలుక 4 దశల జీవిత చక్రాన్ని పూర్తి చేశారు", hi: "तितली का जीवन चक्र पूरा किया" }, icon: "Sparkle", labCategory: "nature", rarity: "common" },
  { id: "badge-habitat-master", title: { en: "Biome Ranger", te: "ఆవాసాల సంరక్షకుడు", hi: "आवास रेंजर" }, description: { en: "Matched world creatures to their native climates", te: "జంతువులను వాటి సహజ ఆవాసాలకు చేర్చారు", hi: "जानवरों को सही आवास में पहुंचाया" }, icon: "TreePine", labCategory: "nature", rarity: "rare" }
];
