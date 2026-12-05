import React, { useEffect } from "react";
import confetti from "canvas-confetti";
import { LanguageCode } from "../../../types";
import { sounds } from "../../../utils/soundEffects";
import { DISSOLVING_THEME } from "./DissolvingTheme";
import { Star, CheckCircle2, RotateCcw, ArrowRight, Sparkles } from "lucide-react";

interface DissolvingCompletionProps {
  score: number;
  totalQuestions: number;
  xpEarned: number;
  starsEarned: number;
  lang: LanguageCode;
  onPlayAgain: () => void;
  onReturnToLab: () => void;
}

export const DissolvingCompletion: React.FC<DissolvingCompletionProps> = ({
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
    try {
      confetti({
        particleCount: 85,
        spread: 75,
        origin: { y: 0.6 },
        colors: [
          DISSOLVING_THEME.brandPrimary.hex,
          DISSOLVING_THEME.brandAqua.hex,
          DISSOLVING_THEME.sugarAccent.hex,
          DISSOLVING_THEME.tempWarm.hex,
          DISSOLVING_THEME.sodiumIon.hex,
        ],
      });
    } catch (e) {}
  }, []);

  const content = {
    en: {
      title: "Fantastic! You're a Young Chemist!",
      subtitle: "You solved the mystery of dissolving, solutions, and saturation limits!",
      activitiesTitle: "Completed Laboratory Activities:",
      activities: [
        "Activity 1: Salt Dissolving & Na+/Cl- Ion Dissociation",
        "Activity 2: Sugar Dissolving as Intact Sucrose Molecules",
        "Activity 3: Does Stirring Help? (2.5x Acceleration)",
        "Activity 4: Does Temperature Matter? (10°C, 25°C, 50°C)",
        "Activity 5: The Saturation Challenge & Sediment Pile",
      ],
      scoreLabel: "Quiz Score:",
      xpLabel: "XP Earned",
      starsLabel: "Stars Earned",
      conceptsTitle: "Key Scientific Concepts Learned:",
      concepts: [
        "A solute dissolves in a solvent to form a uniform liquid solution.",
        "Salt dissociates into charged ions, while sugar disperses as whole neutral molecules.",
        "Stirring circulates fresh solvent molecules to speed up dissolution.",
        "Higher temperature increases particle kinetic energy and generally raises maximum solubility.",
        "A solution is saturated when it can hold no more dissolved solute at that temperature.",
      ],
      playAgain: "Explore Again 🔄",
      returnLab: "Return to Chemistry Lab 🔬",
    },
    te: {
      title: "అద్భుతం! మీరు యువ రసాయన శాస్త్రవేత్త!",
      subtitle: "మీరు ద్రావణాలు మరియు సంతృప్త స్థానం యొక్క శాస్త్రీయ రహస్యాన్ని పరిష్కరించారు!",
      activitiesTitle: "పూర్తి చేసిన ప్రయోగ కార్యకలాపాలు:",
      activities: [
        "కార్యకలాపం 1: ఉప్పు కరగడం మరియు అయాన్ల విభజన",
        "కార్యకలాపం 2: చక్కెర అణువుల విస్తరణ",
        "కార్యకలాపం 3: కలపడం వల్ల వేగం పెరగడం (2.5x)",
        "కార్యకలాపం 4: ఉష్ణోగ్రత ప్రభావం (10°C, 25°C, 50°C)",
        "కార్యకలాపం 5: సంతృప్త ద్రావణాల గుర్తింపు",
      ],
      scoreLabel: "క్విజ్ స్కోరు:",
      xpLabel: "XP సంపాదించారు",
      starsLabel: "నక్షత్రాలు సంపాదించారు",
      conceptsTitle: "నేర్చుకున్న ముఖ్యమైన అంశాలు:",
      concepts: [
        "ద్రావితం ద్రావణిలో కరిగి ద్రావణంగా ఏర్పడుతుంది.",
        "ఉప్పు అయాన్లుగా విడిపోగా, చక్కెర పూర్తి అణువులుగా కలిసిపోతుంది.",
        "కలపడం వల్ల కణాలు త్వరగా కరుగుతాయి.",
        "ఉష్ణోగ్రత పెరిగితే కరిగే వేగం మరియు పరిమాణం పెరుగుతాయి.",
        "గరిష్ట పరిమితి చేరినప్పుడు ద్రావణం సంతృప్తమవుతుంది.",
      ],
      playAgain: "మళ్ళీ ఆడండి 🔄",
      returnLab: "కెమిస్ట్రీ ల్యాబ్‌కు తిరిగి వెళ్ళండి 🔬",
    },
    hi: {
      title: "अद्भुत! आप एक नन्हे केमिस्ट हैं!",
      subtitle: "आपने घुलनशीलता, तापमान और संतृप्ति का वैज्ञानिक रहस्य हल कर लिया!",
      activitiesTitle: "पूर्ण की गई प्रयोगशाला गतिविधियाँ:",
      activities: [
        "गतिविधि 1: नमक का घुलना और Na+/Cl- आयनों का अलग होना",
        "गतिविधि 2: चीनी के अणुओं का पानी में बिखरना",
        "गतिविधि 3: हिलाने से गति बढ़ने का परीक्षण (2.5x)",
        "गतिविधि 4: तापमान प्रभाव परीक्षण (10°C, 25°C, 50°C)",
        "गतिविधि 5: संतृप्त विलयन की पहचान",
      ],
      scoreLabel: "क्विज़ स्कोर:",
      xpLabel: "XP अर्जित किए",
      starsLabel: "सितारे अर्जित किए",
      conceptsTitle: "सीखे गए मुख्य वैज्ञानिक सिद्धांत:",
      concepts: [
        "विलेय विलायक में घुलकर एक समान विलयन बनाता है।",
        "नमक आवेशित आयनों में टूटता है, जबकि चीनी पूरे अणुओं के रूप में फैलती है।",
        "हिलाने से ताजा विलायक संपर्क में आता है जिससे घुलना तेज हो जाता है।",
        "तापमान बढ़ने से कणों की गतिज ऊर्जा बढ़ती है।",
        "संतृप्त विलयन में उस तापमान पर अधिकतम विलेय घुल चुका होता है।",
      ],
      playAgain: "पुनः प्रयोग करें 🔄",
      returnLab: "रसायन विज्ञान लैब में लौटें 🔬",
    },
  }[lang];

  return (
    <div className="relative w-full h-full min-h-[520px] flex items-center justify-center p-3 sm:p-6 overflow-y-auto bg-slate-50">
      <div className="max-w-2xl w-full bg-white rounded-3xl border border-slate-200 shadow-md p-5 sm:p-8 flex flex-col gap-5 text-center sm:text-left">
        {/* Celebration Header */}
        <div className="flex flex-col sm:flex-row items-center gap-4 border-b border-slate-100 pb-5">
          <div
            className="w-16 h-16 rounded-2xl flex items-center justify-center text-3xl shadow-inner shrink-0 animate-bounce"
            style={{ backgroundColor: DISSOLVING_THEME.brandAzure.hex }}
          >
            🏆
          </div>
          <div>
            <span
              className="text-xs font-black uppercase tracking-wider block mb-0.5"
              style={{ color: DISSOLVING_THEME.brandPrimary.hex }}
            >
              Experiment 01 Complete!
            </span>
            <h1 className="text-xl sm:text-2xl font-black text-slate-900 leading-tight">
              {content.title}
            </h1>
            <p className="text-xs sm:text-sm font-semibold text-slate-500">
              {content.subtitle}
            </p>
          </div>
        </div>

        {/* Score & Rewards Cards */}
        <div className="grid grid-cols-3 gap-2.5">
          <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200 text-center flex flex-col items-center justify-center">
            <span className="text-[10px] font-bold text-slate-400 uppercase">
              {content.scoreLabel}
            </span>
            <span
              className="text-xl sm:text-2xl font-black"
              style={{ color: DISSOLVING_THEME.brandNavy.hex }}
            >
              {score}/{totalQuestions}
            </span>
          </div>

          <div className="p-3 rounded-2xl bg-amber-50/70 border border-amber-200 text-center flex flex-col items-center justify-center">
            <span className="text-[10px] font-bold text-amber-700 uppercase">
              {content.xpLabel}
            </span>
            <span className="text-xl sm:text-2xl font-black text-amber-600">
              +{xpEarned}
            </span>
          </div>

          <div className="p-3 rounded-2xl bg-emerald-50/70 border border-emerald-200 text-center flex flex-col items-center justify-center">
            <span className="text-[10px] font-bold text-emerald-700 uppercase">
              {content.starsLabel}
            </span>
            <span
              className="text-xl sm:text-2xl font-black flex items-center justify-center gap-1"
              style={{ color: DISSOLVING_THEME.dissolvedSuccess.hex }}
            >
              ⭐ {starsEarned}
            </span>
          </div>
        </div>

        {/* Learning Summary List */}
        <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 flex flex-col gap-2">
          <h3 className="text-xs font-black uppercase tracking-wider text-slate-600 flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-amber-500" />
            {content.conceptsTitle}
          </h3>
          <ul className="flex flex-col gap-1.5 text-left text-xs font-medium text-slate-700">
            {content.concepts.map((concept, i) => (
              <li key={i} className="flex items-start gap-2">
                <CheckCircle2
                  className="w-3.5 h-3.5 shrink-0 mt-0.5"
                  style={{ color: DISSOLVING_THEME.dissolvedSuccess.hex }}
                />
                <span>{concept}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Navigation Action Buttons */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-3 border-t border-slate-100">
          <button
            onClick={() => {
              sounds.playPop();
              onPlayAgain();
            }}
            className="w-full sm:w-auto px-5 py-2.5 rounded-2xl bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer shadow-xs transition-all"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>{content.playAgain}</span>
          </button>

          <button
            onClick={() => {
              sounds.playClick();
              onReturnToLab();
            }}
            className="w-full sm:w-auto px-6 py-2.5 rounded-2xl text-white font-black text-xs sm:text-sm shadow-md flex items-center justify-center gap-2 cursor-pointer transition-all hover:scale-105 active:scale-95"
            style={{ backgroundColor: DISSOLVING_THEME.brandPrimary.hex }}
          >
            <span>{content.returnLab}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
