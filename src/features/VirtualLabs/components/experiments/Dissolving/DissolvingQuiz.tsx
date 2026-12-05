import React, { useState } from "react";
import { LanguageCode } from "../../../types";
import { sounds } from "../../../utils/soundEffects";
import { DISSOLVING_THEME } from "./DissolvingTheme";
import { CheckCircle2, XCircle, HelpCircle, ArrowRight, RotateCcw } from "lucide-react";

interface DissolvingQuizProps {
  lang: LanguageCode;
  onComplete: (score: number) => void;
  onClose: () => void;
}

export const DissolvingQuiz: React.FC<DissolvingQuizProps> = ({ lang, onComplete, onClose }) => {
  const [currentIdx, setCurrentIdx] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [isAnswered, setIsAnswered] = useState(false);
  const [score, setScore] = useState(0);

  // The 5 canonical quiz questions requested
  const questions = [
    {
      id: "q1",
      question: {
        en: "What is the substance that dissolves called?",
        te: "ద్రవంలో కరిగిపోయే పదార్ధాన్ని ఏమంటారు?",
        hi: "घुलने वाले पदार्थ को क्या कहा जाता है?",
      },
      options: [
        { en: "Solute", te: "ద్రావితం (Solute)", hi: "विलेय (Solute)" },
        { en: "Solvent", te: "ద్రావణి (Solvent)", hi: "विलायक (Solvent)" },
        { en: "Precipitate", te: "అవక్షేపం (Precipitate)", hi: "अवक्षेप (Precipitate)" },
        { en: "Element", te: "మూలకం (Element)", hi: "तत्व (Element)" },
      ],
      correctIndex: 0,
      explanation: {
        en: "The solute is the substance being dissolved (such as salt or sugar), while the liquid dissolving it is the solvent (water)!",
        te: "కరిగిపోయే పదార్ధాన్ని ద్రావితం (Solute) అంటారు; కరిగించుకునే ద్రవాన్ని ద్రావణి (Solvent) అంటారు!",
        hi: "घुलने वाले पदार्थ को विलेय (Solute) कहते हैं, और घोलने वाले तरल को विलायक (Solvent) कहते हैं!",
      },
    },
    {
      id: "q2",
      question: {
        en: "What do we call the liquid that dissolves another substance?",
        te: "మరొక పదార్ధాన్ని తనలో కరిగించుకునే ద్రవాన్ని ఏమంటారు?",
        hi: "वह तरल जो किसी अन्य पदार्थ को अपने में घोलता है, उसे क्या कहते हैं?",
      },
      options: [
        { en: "Solvent", te: "ద్రావణి (Solvent)", hi: "विलायक (Solvent)" },
        { en: "Solute", te: "ద్రావితం (Solute)", hi: "विलेय (Solute)" },
        { en: "Molecule", te: "అణువు (Molecule)", hi: "अणु (Molecule)" },
        { en: "Crystal", te: "స్పటికం (Crystal)", hi: "क्रिस्टल (Crystal)" },
      ],
      correctIndex: 0,
      explanation: {
        en: "The liquid that does the dissolving is called the solvent. Water is often called the 'Universal Solvent'!",
        te: "కరిగించుకునే ద్రవాన్ని ద్రావణి అంటారు. నీరు అనేక పదార్ధాలను కరిగించుకుంటుంది కాబట్టి దీనిని సార్వత్రిక ద్రావణి అంటారు!",
        hi: "घोलने वाले तरल को विलायक कहते हैं। पानी को 'सार्वभौमिक विलायक' कहा जाता है!",
      },
    },
    {
      id: "q3",
      question: {
        en: "What happens when salt dissolves in water?",
        te: "ఉప్పు నీటిలో కరిగినప్పుడు ఏమి జరుగుతుంది?",
        hi: "नमक पानी में घुलने पर क्या होता है?",
      },
      options: [
        {
          en: "It breaks apart into tiny sodium (Na+) and chloride (Cl-) ions",
          te: "ఇది సోడియం (Na+) మరియు క్లోరైడ్ (Cl-) అయాన్లుగా విడిపోతుంది",
          hi: "यह छोटे सोडियम (Na+) और क्लोराइड (Cl-) आयनों में टूट जाता है",
        },
        {
          en: "It melts into a hot liquid",
          te: "ఇది వేడి ద్రవంగా మారుతుంది",
          hi: "यह गर्म तरल में पिघल जाता है",
        },
        {
          en: "It turns into gas bubbles and floats away",
          te: "ఇది వాయు బుడగలుగా మారి ఎగిరిపోతుంది",
          hi: "यह गैस के बुलबुले बनकर उड़ जाता है",
        },
      ],
      correctIndex: 0,
      explanation: {
        en: "Under a microscope, table salt (NaCl) dissociates into positive Sodium (Na+) and negative Chloride (Cl-) ions that disperse evenly through the water!",
        te: "సూక్ష్మదర్శినిలో చూసినప్పుడు ఉప్పు (NaCl) సోడియం (Na+) మరియు క్లోరైడ్ (Cl-) అయాన్లుగా విడిపోయి నీటిలో సమానంగా విస్తరిస్తుంది!",
        hi: "माइक्रोस्कोप के नीचे, नमक (NaCl) धनात्मक सोडियम और ऋणात्मक क्लोराइड आयनों में टूटकर पानी में समान रूप से बिखर जाता है!",
      },
    },
    {
      id: "q4",
      question: {
        en: "What usually happens when we stir water while dissolving sugar?",
        te: "చక్కెరను కరిగించేటప్పుడు నీటిని కలిపితే సాధారణంగా ఏమి జరుగుతుంది?",
        hi: "चीनी घोलते समय पानी को हिलाने पर आमतौर पर क्या होता है?",
      },
      options: [
        {
          en: "It dissolves much faster because fresh water constantly contacts the crystals",
          te: "తాజా నీరు నిరంతరం స్పటికాలను తాకడం వల్ల ఇది చాలా వేగంగా కరుగుతుంది",
          hi: "यह बहुत तेजी से घुलती है क्योंकि ताजा पानी लगातार क्रिस्टल के संपर्क में आता है",
        },
        {
          en: "It stops dissolving completely",
          te: "ఇది పూర్తిగా కరగడం ఆగిపోతుంది",
          hi: "यह पूरी तरह से घुलना बंद हो जाता है",
        },
        {
          en: "The sugar turns into salt",
          te: "చక్కెర ఉప్పుగా మారుతుంది",
          hi: "चीनी नमक में बदल जाती है",
        },
      ],
      correctIndex: 0,
      explanation: {
        en: "Stirring sweeps already dissolved particles away and brings fresh unsaturated solvent in direct contact with solid crystals, speeding up dissolving!",
        te: "కలపడం వల్ల ఇప్పటికే కరిగిన కణాలు పక్కకు వెళ్లి, తాజా ద్రావణి స్పటికాలతో తాకడం ద్వారా కరిగే వేగం గణనీయంగా పెరుగుతుంది!",
        hi: "हिलाने से घुले हुए कण दूर हटते हैं और ताजा विलायक सीधे क्रिस्टल के संपर्क में आता है, जिससे घुलने की प्रक्रिया तेज हो जाती है!",
      },
    },
    {
      id: "q5",
      question: {
        en: "What is a saturated solution?",
        te: "సంతృప్త ద్రావణం అంటే ఏమిటి?",
        hi: "संतृप्त विलयन (Saturated Solution) क्या होता है?",
      },
      options: [
        {
          en: "A solution that contains the maximum amount of solute that can dissolve at that temperature",
          te: "ఆ ఉష్ణోగ్రత వద్ద కరగగలిగే గరిష్ట పరిమాణంలో ద్రావితాన్ని కలిగి ఉన్న ద్రావణం",
          hi: "एक ऐसा विलयन जिसमें उस तापमान पर घुलने योग्य अधिकतम मात्रा में विलेय मौजूद हो",
        },
        {
          en: "Water with no solute in it at all",
          te: "అస్సలు ద్రావితం లేని స్వచ్ఛమైన నీరు",
          hi: "वह पानी जिसमें कोई विलेय नहीं होता",
        },
        {
          en: "A liquid that has turned into solid ice",
          te: "గడ్డకట్టిన మంచు ద్రవం",
          hi: "बर्फ में बदल चुका तरल",
        },
      ],
      correctIndex: 0,
      explanation: {
        en: "A saturated solution has dissolved the maximum solute possible under the given conditions. Any extra solute added will simply accumulate undissolved at the bottom!",
        te: "సంతృప్త ద్రావణం ఇచ్చిన పరిస్థితులలో గరిష్టంగా కరిగించగల ద్రావితాన్ని కరిగించుకుంటుంది. ఇంకా అదనంగా వేసిన ద్రావితం అడుగున స్పటికాలుగా మిగిలిపోతుంది!",
        hi: "संतृप्त विलयन में उस तापमान पर अधिकतम संभव विलेय घुल चुका होता है। इसके बाद डाला गया अतिरिक्त विलेय बिना घुले नीचे जमा हो जाता है!",
      },
    },
  ];

  const currentQ = questions[currentIdx];

  const handleSelect = (idx: number) => {
    if (isAnswered) return;
    setSelectedOption(idx);
    setIsAnswered(true);

    if (idx === currentQ.correctIndex) {
      setScore((s) => s + 1);
      sounds.playSuccess();
    } else {
      sounds.playPop();
    }
  };

  const handleNext = () => {
    if (currentIdx + 1 < questions.length) {
      setCurrentIdx((c) => c + 1);
      setSelectedOption(null);
      setIsAnswered(false);
      sounds.playClick();
    } else {
      sounds.playFanfare();
      onComplete(score);
    }
  };

  return (
    <div className="relative w-full h-full min-h-[500px] flex items-center justify-center p-3 sm:p-6 overflow-y-auto bg-slate-50">
      <div className="max-w-2xl w-full bg-white rounded-3xl border border-slate-200 shadow-md p-5 sm:p-8 flex flex-col gap-6">
        {/* Top Header */}
        <div className="flex items-center justify-between border-b border-slate-100 pb-4">
          <div className="flex items-center gap-2.5">
            <div
              className="w-10 h-10 rounded-xl flex items-center justify-center font-black text-sm"
              style={{
                backgroundColor: DISSOLVING_THEME.brandAzure.hex,
                color: DISSOLVING_THEME.brandNavy.hex,
              }}
            >
              ⭐
            </div>
            <div>
              <h2 className="text-sm sm:text-base font-black text-slate-900">
                Knowledge Check • Question {currentIdx + 1} of {questions.length}
              </h2>
              <span className="text-[11px] font-semibold text-slate-500">
                The Mystery of Dissolving
              </span>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-xs font-bold text-slate-400 hover:text-slate-600 px-2.5 py-1 rounded-lg hover:bg-slate-100 cursor-pointer"
          >
            Exit
          </button>
        </div>

        {/* Progress Bar */}
        <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
          <div
            className="h-full rounded-full transition-all duration-300"
            style={{
              width: `${((currentIdx + 1) / questions.length) * 100}%`,
              backgroundColor: DISSOLVING_THEME.brandPrimary.hex,
            }}
          />
        </div>

        {/* Question Text */}
        <h3 className="text-base sm:text-lg font-black text-slate-800 leading-snug">
          {currentQ.question[lang] || currentQ.question.en}
        </h3>

        {/* Multiple Choice Options */}
        <div className="flex flex-col gap-2.5">
          {currentQ.options.map((opt, idx) => {
            const isSelected = selectedOption === idx;
            const isCorrect = idx === currentQ.correctIndex;
            let btnStyle = "bg-slate-50 hover:bg-slate-100 border-slate-200 text-slate-800";

            if (isAnswered) {
              if (isCorrect) {
                btnStyle = "bg-emerald-50 border-emerald-400 text-emerald-900 shadow-xs";
              } else if (isSelected) {
                btnStyle = "bg-rose-50 border-rose-300 text-rose-900";
              } else {
                btnStyle = "bg-slate-50/50 border-slate-200 opacity-50";
              }
            }

            return (
              <button
                key={idx}
                disabled={isAnswered}
                onClick={() => handleSelect(idx)}
                className={`w-full p-3.5 rounded-2xl border-2 text-left text-xs sm:text-sm font-bold flex items-center justify-between gap-3 transition-all cursor-pointer ${btnStyle}`}
              >
                <span>{opt[lang] || opt.en}</span>
                {isAnswered && isCorrect && (
                  <CheckCircle2
                    className="w-5 h-5 shrink-0"
                    style={{ color: DISSOLVING_THEME.dissolvedSuccess.hex }}
                  />
                )}
                {isAnswered && isSelected && !isCorrect && (
                  <XCircle className="w-5 h-5 shrink-0 text-rose-500" />
                )}
              </button>
            );
          })}
        </div>

        {/* Explanation Banner */}
        {isAnswered && (
          <div
            className="p-3.5 rounded-2xl border text-xs leading-relaxed font-medium animate-fadeIn"
            style={{
              backgroundColor: DISSOLVING_THEME.brandAzure.hex,
              borderColor: DISSOLVING_THEME.tempCold.hex,
              color: DISSOLVING_THEME.brandNavy.hex,
            }}
          >
            <span className="font-black block mb-0.5">Scientific Insight:</span>
            {currentQ.explanation[lang] || currentQ.explanation.en}
          </div>
        )}

        {/* Next / Submit Button */}
        <div className="flex items-center justify-end pt-2 border-t border-slate-100">
          <button
            disabled={!isAnswered}
            onClick={handleNext}
            className="px-6 py-2.5 rounded-2xl text-white font-black text-xs sm:text-sm shadow-md transition-all flex items-center gap-2 cursor-pointer disabled:opacity-40 hover:scale-105 active:scale-95"
            style={{ backgroundColor: DISSOLVING_THEME.brandPrimary.hex }}
          >
            <span>{currentIdx + 1 === questions.length ? "Finish Quiz ⭐" : "Next Question"}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
