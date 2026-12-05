import React, { useEffect } from "react";
import confetti from "canvas-confetti";
import { LanguageCode } from "../../../types";
import { sounds } from "../../../utils/soundEffects";
import { Award, Star, CheckCircle2, RotateCcw, ArrowRight, Sparkles } from "lucide-react";

interface ColorMixCompletionProps {
  score: number;
  totalQuestions: number;
  xpEarned: number;
  starsEarned: number;
  lang: LanguageCode;
  onPlayAgain: () => void;
  onReturnToLab: () => void;
}

export const ColorMixCompletion: React.FC<ColorMixCompletionProps> = ({
  score,
  totalQuestions,
  xpEarned,
  starsEarned,
  lang,
  onPlayAgain,
  onReturnToLab,
}) => {
  useEffect(() => {
    sounds.playFanfare();

    // Confetti celebration
    try {
      confetti({
        particleCount: 80,
        spread: 70,
        origin: { y: 0.6 },
        colors: ["#ef4444", "#facc15", "#3b82f6", "#f97316", "#16a34a", "#9333ea"],
      });
    } catch (e) {}
  }, []);

  const content = {
    en: {
      title: "Amazing! You're a Color Scientist!",
      subtitle: "You mastered primary and secondary color mixing in the laboratory!",
      discoveredTitle: "Discovered Secondary Colors:",
      orange: "Vibrant Orange (Red + Yellow)",
      green: "Emerald Green (Yellow + Blue)",
      purple: "Royal Purple (Blue + Red)",
      scoreLabel: "Quiz Score:",
      xpLabel: "XP Earned",
      starsLabel: "Stars Earned",
      conceptsTitle: "Key Scientific Concepts Learned:",
      concepts: [
        "Primary pigments (Red, Yellow, Blue) cannot be created by mixing other colors.",
        "Secondary colors (Orange, Green, Purple) are formed by combining pairs of primary colors.",
        "Mixing colored solutions is a physical mixing process combining light absorption spectra.",
      ],
      playAgain: "Play Again 🔄",
      returnLab: "Return to Chemistry Lab 🔬",
    },
    te: {
      title: "అద్భుతం! మీరు రంగుల శాస్త్రవేత్త!",
      subtitle: "మీరు ప్రయోగశాలలో ప్రాథమిక మరియు ద్వితీయ రంగుల మిశ్రమాన్ని సాధించారు!",
      discoveredTitle: "కనుగొన్న ద్వితీయ రంగులు:",
      orange: "నారింజ రంగు (ఎరుపు + పసుపు)",
      green: "ఆకుపచ్చ రంగు (పసుపు + నీలం)",
      purple: "ఊదా రంగు (నీలం + ఎరుపు)",
      scoreLabel: "క్విజ్ స్కోరు:",
      xpLabel: "XP సంపాదించారు",
      starsLabel: "నక్షత్రాలు సంపాదించారు",
      conceptsTitle: "నేర్చుకున్న ముఖ్యమైన శాస్త్రీయ అంశాలు:",
      concepts: [
        "ఎరుపు, పసుపు, నీలం ప్రాథమిక రంగులు.",
        "నారింజ, ఆకుపచ్చ, ఊదా ద్వితీయ రంగులు.",
        "ద్రావణాల మిశ్రమం ఒక భౌతిక ప్రక్రియ.",
      ],
      playAgain: "మళ్ళీ ఆడండి 🔄",
      returnLab: "కెమిస్ట్రీ ల్యాబ్‌కు తిరిగి వెళ్ళండి 🔬",
    },
    hi: {
      title: "अद्भुत! आप एक नन्हे रंग वैज्ञानिक हैं!",
      subtitle: "आपने प्रयोगशाला में प्राथमिक और द्वितीयक रंगों का मिश्रण सीख लिया!",
      discoveredTitle: "खोजे गए द्वितीयक रंग:",
      orange: "नारंगी (लाल + पीला)",
      green: "हरा (पीला + नीला)",
      purple: "बैंगनी (नीला + लाल)",
      scoreLabel: "क्विज़ स्कोर:",
      xpLabel: "XP अर्जित किया",
      starsLabel: "तारे अर्जित किए",
      conceptsTitle: "सीखे गए मुख्य वैज्ञानिक सिद्धांत:",
      concepts: [
        "लाल, पीला और नीला प्राथमिक रंग हैं।",
        "नारंगी, हरा और बैंगनी द्वितीयक रंग हैं।",
        "रंगों का मिश्रण एक भौतिक प्रक्रिया है।",
      ],
      playAgain: "फिर से खेलें 🔄",
      returnLab: "केमिस्ट्री लैब में वापस जाएं 🔬",
    },
  }[lang];

  return (
    <div className="relative w-full h-full overflow-y-auto px-4 py-6 sm:py-8 max-w-2xl mx-auto flex flex-col justify-center gap-6">
      <div className="bg-white/95 backdrop-blur-md p-6 sm:p-8 rounded-3xl border border-slate-200/90 shadow-xl flex flex-col gap-6 text-center">
        {/* Celebration Trophy Icon */}
        <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-3xl bg-linear-to-br from-amber-400 to-amber-500 text-white flex items-center justify-center text-3xl sm:text-4xl mx-auto shadow-lg shadow-amber-200 animate-bounce">
          🏆
        </div>

        <div>
          <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
            {content.title}
          </h1>
          <p className="text-xs sm:text-sm font-bold text-violet-600 mt-1">
            {content.subtitle}
          </p>
        </div>

        {/* 3 Discovered Badges Row */}
        <div className="flex flex-col gap-2">
          <span className="text-xs font-black uppercase tracking-wider text-slate-500">
            {content.discoveredTitle}
          </span>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            {[
              { name: content.orange, hex: "#F97316", bg: "bg-orange-50 border-orange-300 text-orange-950" },
              { name: content.green, hex: "#16A34A", bg: "bg-emerald-50 border-emerald-300 text-emerald-950" },
              { name: content.purple, hex: "#9333EA", bg: "bg-purple-50 border-purple-300 text-purple-950" },
            ].map((col, idx) => (
              <div
                key={idx}
                className={`p-2.5 rounded-2xl border ${col.bg} flex items-center justify-center gap-2 text-xs font-black shadow-2xs`}
              >
                <span
                  className="w-3.5 h-3.5 rounded-full shadow-2xs"
                  style={{ backgroundColor: col.hex }}
                />
                <span className="truncate">{col.name}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Score & Rewards Cards */}
        <div className="grid grid-cols-3 gap-3 bg-slate-50 p-4 rounded-2xl border border-slate-200/80">
          <div className="flex flex-col items-center">
            <span className="text-[11px] font-bold text-slate-500">{content.scoreLabel}</span>
            <span className="text-lg sm:text-xl font-black text-slate-900 font-mono">
              {score}/{totalQuestions}
            </span>
          </div>

          <div className="flex flex-col items-center border-x border-slate-200">
            <span className="text-[11px] font-bold text-slate-500">{content.xpLabel}</span>
            <span className="text-lg sm:text-xl font-black text-violet-600 flex items-center gap-1 font-mono">
              <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
              +{xpEarned}
            </span>
          </div>

          <div className="flex flex-col items-center">
            <span className="text-[11px] font-bold text-slate-500">{content.starsLabel}</span>
            <span className="text-lg sm:text-xl font-black text-amber-500 flex items-center gap-1 font-mono">
              ⭐ +{starsEarned}
            </span>
          </div>
        </div>

        {/* Key Concepts Learned Summary */}
        <div className="text-left bg-violet-50/70 p-4 rounded-2xl border border-violet-100 flex flex-col gap-2">
          <span className="text-xs font-black uppercase tracking-wider text-violet-900 flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-violet-600" />
            <span>{content.conceptsTitle}</span>
          </span>
          <ul className="text-xs font-semibold text-violet-800 space-y-1.5">
            {content.concepts.map((concept, idx) => (
              <li key={idx} className="flex items-start gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                <span>{concept}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
          <button
            onClick={() => {
              sounds.playPop();
              onPlayAgain();
            }}
            className="w-full sm:w-auto px-5 py-2.5 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs sm:text-sm font-black flex items-center justify-center gap-2 cursor-pointer transition-all"
          >
            <RotateCcw className="w-4 h-4" />
            <span>{content.playAgain}</span>
          </button>

          <button
            onClick={() => {
              sounds.playPop();
              onReturnToLab();
            }}
            className="w-full sm:w-auto px-6 py-2.5 rounded-2xl bg-linear-to-r from-violet-600 to-pink-600 hover:from-violet-700 hover:to-pink-700 text-white text-xs sm:text-sm font-black shadow-md shadow-violet-200 hover:scale-105 active:scale-95 transition-all flex items-center justify-center gap-2 cursor-pointer"
          >
            <span>{content.returnLab}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
