import React from "react";
import { LanguageCode } from "../../../types";
import { sounds } from "../../../utils/soundEffects";
import { DISSOLVING_THEME } from "./DissolvingTheme";
import {
  Sparkles,
  Droplets,
  FlaskConical,
  Clock,
  Star,
  Award,
  ArrowRight,
  CheckCircle2,
  Thermometer,
} from "lucide-react";

interface DissolvingIntroProps {
  lang: LanguageCode;
  onStart: () => void;
}

export const DissolvingIntro: React.FC<DissolvingIntroProps> = ({ lang, onStart }) => {
  const content = {
    en: {
      title: "The Mystery of Dissolving",
      subtitle: "Discover what happens when salt and sugar meet water!",
      introText:
        "Welcome to the Chemistry Lab! Today, you are going to become a young scientist. You will mix different substances with water and discover how they dissolve. You will also investigate how stirring and temperature affect dissolving.",
      objectives: [
        "Identify solute, solvent, and solution.",
        "Understand how salt and sugar dissolve.",
        "Investigate the effect of stirring.",
        "Investigate the effect of temperature.",
        "Understand saturated solutions.",
      ],
      equipment: [
        "Table Salt Crystals (NaCl - The Solute)",
        "Granulated Sugar Crystals (Sucrose - The Solute)",
        "Pure Water (H2O - The Universal Solvent)",
        "Precision Laboratory Measuring Spoon",
        "Stainless-Steel Stirring Rod",
        "Digital Thermometer (10°C, 25°C, 50°C)",
        "Microscopic Ion & Molecule Lens",
      ],
      startBtn: "Start Experiment 🧪",
      safetyNote: "Virtual Lab Safety: All simulated materials are 100% child-safe, educational, and fun!",
      mascotGreeting: "Hi little scientist! I'm Dr. Nova. Ready to uncover the mystery of where crystals go when they meet water?",
    },
    te: {
      title: "కరిగిపోయే రహస్యం",
      subtitle: "ఉప్పు మరియు చక్కెర నీటిలో కలిసినప్పుడు ఏం జరుగుతుందో తెలుసుకోండి!",
      introText:
        "కెమిస్ట్రీ ల్యాబ్‌కు స్వాగతం! నేడు మీరు యువ శాస్త్రవేత్తగా మారబోతున్నారు. మీరు వివిధ పదార్ధాలను నీటితో కలిపి అవి ఎలా కరుగుతాయో కనుగొంటారు. కలపడం మరియు ఉష్ణోగ్రత కరిగే విధానాన్ని ఎలా మారుస్తాయో కూడా పరిశీలిస్తారు.",
      objectives: [
        "ద్రావితం, ద్రావణి మరియు ద్రావణాన్ని గుర్తించండి.",
        "ఉప్పు మరియు చక్కెర ఎలా కరుగుతాయో అర్థం చేసుకోండి.",
        "కలపడం వల్ల కలిగే ప్రభావాన్ని పరిశీలించండి.",
        "ఉష్ణోగ్రత ప్రభావాన్ని పరిశోధించండి.",
        "సంతృప్త ద్రావణాల గురించి తెలుసుకోండి.",
      ],
      equipment: [
        "సాధారణ ఉప్పు స్పటికాలు (NaCl - ద్రావితం)",
        "చక్కెర కణాలు (సుక్రోజ్ - ద్రావితం)",
        "స్వచ్ఛమైన నీరు (H2O - ద్రావణి)",
        "ల్యాబ్ కొలత చెంచా",
        "గాజు కడ్డీ",
        "డిజిటల్ థర్మామీటర్ (10°C, 25°C, 50°C)",
        "మైక్రోస్కోపిక్ లెన్స్",
      ],
      startBtn: "ప్రయోగాన్ని ప్రారంభించండి 🧪",
      safetyNote: "వర్చువల్ ల్యాబ్ భద్రత: అన్ని రసాయనాలు డిజిటల్ సిమ్యులేషన్ ద్వారా 100% సురక్షితమైనవి!",
      mascotGreeting: "హలో చిన్న శాస్త్రవేత్తా! ఉప్పు మరియు చక్కెర నీటితో కలిసినప్పుడు ఏం జరుగుతుందో చూద్దామా?",
    },
    hi: {
      title: "घुलने का रहस्य",
      subtitle: "जानें कि जब नमक और चीनी पानी से मिलते हैं तो क्या होता है!",
      introText:
        "रसायन विज्ञान प्रयोगशाला में आपका स्वागत है! आज, आप एक नन्हे वैज्ञानिक बनने जा रहे हैं। आप विभिन्न पदार्थों को पानी के साथ मिलाएंगे और देखेंगे कि वे कैसे घुलते हैं। आप यह भी जांचेंगे कि हिलाने और तापमान से घुलने पर क्या प्रभाव पड़ता है।",
      objectives: [
        "विलेय, विलायक और विलयन की पहचान करें।",
        "समझें कि नमक और चीनी कैसे घुलते हैं।",
        "हिलाने के प्रभाव की जांच करें।",
        "तापमान के प्रभाव की जांच करें।",
        "संतृप्त विलयनों को समझें।",
      ],
      equipment: [
        "नमक के क्रिस्टल (NaCl - विलेय)",
        "चीनी के क्रिस्टल (सुक्रोज - विलेय)",
        "शुद्ध पानी (H2O - विलायक)",
        "मापने का चम्मच",
        "स्टेनलेस-स्टील हिलाने की छड़",
        "डिजिटल थर्मामीटर (10°C, 25°C, 50°C)",
        "माइक्रोस्कोपिक लेंस",
      ],
      startBtn: "प्रयोग शुरू करें 🧪",
      safetyNote: "प्रयोगशाला सुरक्षा: सभी आभासी पदार्थ बच्चों के लिए 100% सुरक्षित हैं!",
      mascotGreeting: "नमस्ते नन्हे वैज्ञानिक! मैं डॉ. नोवा हूँ। क्या आप यह जानने के लिए तैयार हैं कि पानी में मिलने पर क्रिस्टल कहाँ जाते हैं?",
    },
  }[lang];

  return (
    <div className="relative w-full h-full min-h-[500px] flex items-center justify-center p-3 sm:p-6 overflow-y-auto bg-slate-50">
      <div className="max-w-3xl w-full bg-white rounded-3xl border border-slate-200 shadow-md p-5 sm:p-8 flex flex-col gap-6">
        {/* Header Hero */}
        <div className="flex items-center gap-4 border-b border-slate-100 pb-5">
          <div
            className="w-14 h-14 rounded-2xl flex items-center justify-center text-2xl shadow-inner shrink-0"
            style={{ backgroundColor: DISSOLVING_THEME.brandAzure.hex }}
          >
            🧪
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap mb-1">
              <span
                className="px-2.5 py-0.5 rounded-full text-white text-[10px] font-black uppercase tracking-wider"
                style={{ backgroundColor: DISSOLVING_THEME.brandPrimary.hex }}
              >
                Chemistry Lab • Experiment 01
              </span>
              <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-bold">
                Beginner (Ages 6-10)
              </span>
              <span className="text-slate-400 text-xs flex items-center gap-1 font-semibold">
                <Clock className="w-3.5 h-3.5" /> 10-15 Mins
              </span>
            </div>
            <h1 className="text-xl sm:text-2xl font-black text-slate-900 leading-tight">
              {content.title}
            </h1>
            <p className="text-xs sm:text-sm font-semibold text-slate-500">
              {content.subtitle}
            </p>
          </div>
        </div>

        {/* Mascot Message & Intro Narrative */}
        <div
          className="p-4 rounded-2xl border flex items-start gap-3.5 shadow-xs"
          style={{
            backgroundColor: DISSOLVING_THEME.brandAzure.hex,
            borderColor: DISSOLVING_THEME.tempCold.hex,
          }}
        >
          <div className="w-10 h-10 rounded-xl bg-white shadow-xs flex items-center justify-center text-xl shrink-0">
            🤖
          </div>
          <div>
            <span
              className="text-xs font-black block mb-0.5"
              style={{ color: DISSOLVING_THEME.brandNavy.hex }}
            >
              Dr. Nova's Laboratory Briefing:
            </span>
            <p className="text-xs sm:text-sm text-slate-700 leading-relaxed font-medium">
              {content.introText}
            </p>
          </div>
        </div>

        {/* Learning Objectives Grid */}
        <div className="flex flex-col gap-2">
          <h3 className="text-xs font-black uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
            <Sparkles className="w-4 h-4 text-amber-500" />
            Learning Objectives:
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {content.objectives.map((obj, i) => (
              <div
                key={i}
                className="flex items-start gap-2 p-2.5 rounded-xl bg-slate-50 border border-slate-200/80 text-xs font-medium text-slate-700"
              >
                <CheckCircle2
                  className="w-4 h-4 shrink-0 mt-0.5"
                  style={{ color: DISSOLVING_THEME.dissolvedSuccess.hex }}
                />
                <span>{obj}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Laboratory Equipment */}
        <div className="flex flex-col gap-2">
          <h3 className="text-xs font-black uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
            <FlaskConical className="w-4 h-4 text-blue-600" />
            Required Virtual Equipment:
          </h3>
          <div className="flex flex-wrap gap-2">
            {content.equipment.map((eq, i) => (
              <span
                key={i}
                className="px-2.5 py-1 rounded-xl bg-slate-100 border border-slate-200 text-[11px] font-bold text-slate-700"
              >
                {eq}
              </span>
            ))}
          </div>
        </div>

        {/* Safety Note & Launch Button */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-4 border-t border-slate-100">
          <span className="text-[11px] text-slate-500 font-medium text-center sm:text-left">
            🛡️ {content.safetyNote}
          </span>
          <button
            onClick={() => {
              sounds.playClick();
              onStart();
            }}
            className="w-full sm:w-auto px-6 py-3 rounded-2xl text-white font-black text-sm shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer hover:scale-105 active:scale-95"
            style={{ backgroundColor: DISSOLVING_THEME.brandPrimary.hex }}
          >
            <span>{content.startBtn}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
