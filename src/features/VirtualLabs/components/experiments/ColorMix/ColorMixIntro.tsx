import React from "react";
import { LanguageCode } from "../../../types";
import { sounds } from "../../../utils/soundEffects";
import {
  Sparkles,
  Droplets,
  FlaskConical,
  Clock,
  Star,
  Award,
  ArrowRight,
  ShieldAlert,
  CheckCircle2,
} from "lucide-react";

interface ColorMixIntroProps {
  lang: LanguageCode;
  onStart: () => void;
}

export const ColorMixIntro: React.FC<ColorMixIntroProps> = ({ lang, onStart }) => {
  const content = {
    en: {
      title: "Mix & Discover Magical Colors",
      subtitle: "Let's become little color scientists!",
      introText:
        "Did you know that three special colors can help us create many more colors? Today, you will use real laboratory droppers to mix colorful solutions and discover the magic of color science!",
      objective: "Learn how primary colors combine to create secondary colors through physical mixing.",
      startBtn: "Start Experiment 🧪",
      primaryHeading: "Explore & Blend Colors from the Palette:",
      red: "Primary Red",
      yellow: "Primary Yellow",
      blue: "Primary Blue",
      equipmentTitle: "Required Virtual Equipment:",
      equipment: [
        "Interactive 43-Color Palette Tray",
        "Precision Laboratory Dropper",
        "Transparent Graduated Mixing Beaker",
        "Flush Volume Graduation Scale",
        "Real-Time Liquid Mixture Analysis Display",
      ],
      safetyNote: "Virtual Lab Safety: All simulated solutions are 100% child-safe, non-hazardous, and fun!",
      mascotGreeting: "Hi there! I'm Dr. Nova. Ready to create magical color blends in the lab?",
    },
    te: {
      title: "మాయా రంగుల మిశ్రమం & ఆవిష్కరణ",
      subtitle: "మనం చిన్న రంగుల శాస్త్రవేత్తలుగా మారదాం!",
      introText:
        "మూడు ప్రత్యేకమైన రంగులను కలపడం ద్వారా కొత్త రంగులను సృష్టించవచ్చని మీకు తెలుసా? నేడు మనం లాబొరేటరీ డ్రాపర్లతో రంగుల ద్రావణాలను కలిపి సైన్స్ మాయను చూద్దాం!",
      objective: "ప్రాథమిక రంగులు కలిసి ద్వితీయ రంగులను ఎలా ఏర్పరుస్తాయో ప్రత్యక్షంగా నేర్చుకోండి.",
      startBtn: "ప్రయోగాన్ని ప్రారంభించండి 🧪",
      primaryHeading: "మూడు ముఖ్యమైన ప్రాథమిక రంగులు:",
      red: "ప్రాథమిక ఎరుపు",
      yellow: "ప్రాథమిక పసుపు",
      blue: "ప్రాథమిక నీలం",
      equipmentTitle: "అవసరమైన ల్యాబ్ పరికరాలు:",
      equipment: [
        "3 రంగుల ద్రావణ సీసాలు (ఎరుపు, పసుపు, నీలం)",
        "3 గాజు డ్రాపర్లు",
        "కొలతలతో కూడిన పారదర్శక గాజు బీకర్",
        "పరిమాణాన్ని కొలిచే గీతలు",
        "రంగుల ఆవిష్కరణ బోర్డు",
      ],
      safetyNote: "వర్చువల్ ల్యాబ్ భద్రత: అన్ని రసాయనాలు డిజిటల్ సిమ్యులేషన్ ద్వారా సురక్షితమైనవి!",
      mascotGreeting: "హలో చిన్న శాస్త్రవేత్తా! మొదటి రంగుల ఇంద్రధనుస్సును సృష్టించడానికి సిద్ధమా?",
    },
    hi: {
      title: "जादुई रंगों का मिश्रण और खोज",
      subtitle: "आइए नन्हे रंग वैज्ञानिक बनें!",
      introText:
        "क्या आप जानते हैं कि तीन खास रंग मिलकर कई नए रंग बना सकते हैं? आज आप असली प्रयोगशाला ड्रॉपर का उपयोग करके रंगीन घोल मिलाएंगे और रंगों का जादू देखेंगे!",
      objective: "जानें कि प्राथमिक रंग मिलकर नए द्वितीयक रंग कैसे बनाते हैं।",
      startBtn: "प्रयोग शुरू करें 🧪",
      primaryHeading: "तीन जादुई प्राथमिक रंग:",
      red: "प्राथमिक लाल",
      yellow: "प्राथमिक पीला",
      blue: "प्राथमिक नीला",
      equipmentTitle: "आवश्यक प्रयोगशाला उपकरण:",
      equipment: [
        "3 रंगीन घोल की बोतलें (लाल, पीला, नीला)",
        "3 ग्लास ड्रॉपर",
        "पारदर्शी मापने वाला बीकर",
        "आयतन मापने के निशान",
        "इंटरैक्टिव रंग खोज बोर्ड",
      ],
      safetyNote: "सुरक्षा संदेश: सभी आभासी घोल बच्चों के लिए 100% सुरक्षित हैं!",
      mascotGreeting: "नमस्ते! मैं डॉ. नोवा हूँ। क्या आप प्रयोगशाला में जादुई रंग बनाने के लिए तैयार हैं?",
    },
  }[lang];

  return (
    <div className="relative w-full h-full overflow-y-auto px-4 py-6 sm:py-8 max-w-4xl mx-auto flex flex-col justify-between gap-6">
      {/* Hero Header Card */}
      <div className="bg-white/95 backdrop-blur-md p-6 sm:p-8 rounded-3xl border border-slate-200/90 shadow-sm flex flex-col gap-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-linear-to-br from-violet-500 to-pink-500 text-white flex items-center justify-center font-black shadow-md shadow-violet-200">
            <FlaskConical className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap mb-1">
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-black uppercase tracking-wider bg-violet-100 text-violet-700 border border-violet-200">
                Chemistry • Level 1
              </span>
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-black bg-emerald-100 text-emerald-800 border border-emerald-200">
                Ages 3–8
              </span>
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-black bg-amber-100 text-amber-800 border border-amber-200 flex items-center gap-1">
                <Clock className="w-3 h-3" /> 8–10 mins
              </span>
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-black bg-purple-100 text-purple-800 border border-purple-200 flex items-center gap-1">
                <Star className="w-3 h-3 text-amber-500 fill-amber-500" /> +100 XP
              </span>
            </div>
            <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
              {content.title}
            </h1>
            <p className="text-sm font-bold text-violet-600">{content.subtitle}</p>
          </div>
        </div>

        <p className="text-xs sm:text-sm text-slate-600 leading-relaxed bg-slate-50 p-4 rounded-2xl border border-slate-200/70">
          {content.introText}
        </p>

        {/* Mascot Speech Bubble */}
        <div className="flex items-center gap-3 bg-violet-50/80 border border-violet-200 p-3.5 rounded-2xl">
          <div className="w-10 h-10 rounded-full bg-violet-600 text-white flex items-center justify-center text-lg font-black shrink-0 shadow-xs">
            🤖
          </div>
          <p className="text-xs sm:text-sm font-bold text-violet-900">
            {content.mascotGreeting}
          </p>
        </div>
      </div>

      {/* Primary Color Interactive Preview Cards */}
      <div className="bg-white/95 backdrop-blur-md p-6 rounded-3xl border border-slate-200/90 shadow-sm flex flex-col gap-3">
        <h3 className="text-xs sm:text-sm font-black text-slate-800 flex items-center gap-1.5">
          <Droplets className="w-4 h-4 text-violet-600" />
          <span>{content.primaryHeading}</span>
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {[
            { name: content.red, hex: "#EF4444", bg: "from-red-50 to-red-100", border: "border-red-300", dot: "bg-red-500" },
            { name: content.yellow, hex: "#FACC15", bg: "from-yellow-50 to-amber-100", border: "border-amber-300", dot: "bg-yellow-400" },
            { name: content.blue, hex: "#3B82F6", bg: "from-blue-50 to-blue-100", border: "border-blue-300", dot: "bg-blue-500" },
          ].map((col) => (
            <div
              key={col.hex}
              onClick={() => sounds.playPop()}
              className={`p-4 rounded-2xl bg-linear-to-br ${col.bg} border ${col.border} flex items-center gap-3 cursor-pointer hover:scale-102 transition-all shadow-2xs`}
            >
              <div
                className={`w-9 h-9 rounded-xl ${col.dot} shadow-md flex items-center justify-center text-white font-black text-sm`}
              >
                💧
              </div>
              <div>
                <h4 className="text-xs font-black text-slate-900">{col.name}</h4>
                <span className="text-[10px] font-mono font-bold text-slate-500">{col.hex}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Learning Objective & Equipment */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Learning Objective */}
        <div className="bg-white/95 backdrop-blur-md p-5 rounded-3xl border border-slate-200/90 shadow-sm flex flex-col gap-2">
          <div className="flex items-center gap-2 text-violet-600 text-xs font-black uppercase tracking-wider">
            <Sparkles className="w-4 h-4" />
            <span>Learning Objective</span>
          </div>
          <p className="text-xs sm:text-sm font-bold text-slate-800 leading-relaxed">
            🎯 {content.objective}
          </p>
        </div>

        {/* Equipment Checklist */}
        <div className="bg-white/95 backdrop-blur-md p-5 rounded-3xl border border-slate-200/90 shadow-sm flex flex-col gap-2">
          <div className="flex items-center gap-2 text-slate-800 text-xs font-black uppercase tracking-wider">
            <Award className="w-4 h-4 text-emerald-600" />
            <span>{content.equipmentTitle}</span>
          </div>
          <ul className="text-xs font-semibold text-slate-600 space-y-1.5">
            {content.equipment.map((item, idx) => (
              <li key={idx} className="flex items-center gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Large START EXPERIMENT CTA Button */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-2">
        <span className="text-xs font-semibold text-slate-500 text-center sm:text-left">
          {content.safetyNote}
        </span>

        <button
          onClick={() => {
            sounds.playSuccess();
            onStart();
          }}
          className="w-full sm:w-auto px-8 py-3.5 rounded-2xl bg-linear-to-r from-violet-600 to-pink-600 hover:from-violet-700 hover:to-pink-700 text-white font-black text-sm sm:text-base shadow-lg shadow-violet-300 hover:shadow-xl hover:scale-105 active:scale-95 transition-all flex items-center justify-center gap-2.5 cursor-pointer"
        >
          <span>{content.startBtn}</span>
          <ArrowRight className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
};
