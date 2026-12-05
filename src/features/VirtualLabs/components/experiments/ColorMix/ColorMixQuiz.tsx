import React, { useState } from "react";
import { LanguageCode } from "../../../types";
import { sounds } from "../../../utils/soundEffects";
import { CheckCircle2, XCircle, Sparkles, HelpCircle, ArrowRight, RotateCcw } from "lucide-react";

interface ColorMixQuizProps {
  lang: LanguageCode;
  onComplete: (score: number) => void;
  onClose: () => void;
}

export const ColorMixQuiz: React.FC<ColorMixQuizProps> = ({ lang, onComplete, onClose }) => {
  const [currentIdx, setCurrentIdx] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [isAnswered, setIsAnswered] = useState(false);
  const [score, setScore] = useState(0);

  const questions = [
    {
      id: "q1",
      question: {
        en: "Which three colors are the primary colors in this lab?",
        te: "ఈ ల్యాబ్‌లోని మూడు ప్రాథమిక రంగులు ఏవి?",
        hi: "इस लैब में कौन से तीन रंग प्राथमिक रंग हैं?",
      },
      options: [
        { en: "Red, Yellow, and Blue", te: "ఎరుపు, పసుపు మరియు నీలం", hi: "लाल, पीला और नीला" },
        { en: "Green, Orange, and Purple", te: "ఆకుపచ్చ, నారింజ మరియు ఊదా", hi: "हरा, नारंगी और बैंगनी" },
        { en: "Black, White, and Gray", te: "నలుపు, తెలుపు మరియు బూడిద", hi: "काला, सफेद और धूसर" },
      ],
      correctIndex: 0,
      explanation: {
        en: "Red, Yellow, and Blue are primary pigments that cannot be created by mixing other pigments!",
        te: "ఎరుపు, పసుపు మరియు నీలం ప్రాథమిక రంగులు. వీటిని ఇతర రంగుల నుండి తయారు చేయలేము!",
        hi: "लाल, पीला और नीला प्राथमिक रंग हैं जिन्हें अन्य रंगों को मिलाकर नहीं बनाया जा सकता!",
      },
    },
    {
      id: "q2",
      question: {
        en: "What secondary color is created by mixing Red and Yellow?",
        te: "ఎరుపు మరియు పసుపు రంగులను కలిపితే ఏ రంగు ఏర్పడుతుంది?",
        hi: "लाल और पीले रंग को मिलाने पर कौन सा रंग बनता है?",
      },
      options: [
        { en: "Orange", te: "నారింజ రంగు (Orange)", hi: "नारंगी (Orange)" },
        { en: "Green", te: "ఆకుపచ్చ (Green)", hi: "हरा (Green)" },
        { en: "Purple", te: "ఊదా (Purple)", hi: "बैंगनी (Purple)" },
      ],
      correctIndex: 0,
      explanation: {
        en: "Red + Yellow = Vibrant Orange! It is warm and glowing.",
        te: "ఎరుపు + పసుపు = అందమైన నారింజ రంగు!",
        hi: "लाल + पीला = चमकीला नारंगी रंग!",
      },
    },
    {
      id: "q3",
      question: {
        en: "What secondary color do Yellow and Blue make when mixed together?",
        te: "పసుపు మరియు నీలం రంగులను కలిపినప్పుడు ఏ రంగు వస్తుంది?",
        hi: "पीले और नीले रंग को मिलाने पर कौन सा रंग बनता है?",
      },
      options: [
        { en: "Green", te: "ఆకుపచ్చ (Green)", hi: "हरा (Green)" },
        { en: "Orange", te: "నారింజ (Orange)", hi: "नारंगी (Orange)" },
        { en: "Brown", te: "గోధుమ (Brown)", hi: "भूरा (Brown)" },
      ],
      correctIndex: 0,
      explanation: {
        en: "Yellow + Blue = Emerald Green! Plant leaves and grass share this beautiful color.",
        te: "పసుపు + నీలం = ఆకుపచ్చ రంగు! చెట్ల ఆకులు ఈ రంగులోనే ఉంటాయి.",
        hi: "पीला + नीला = पन्ना जैसा हरा रंग! पौधों की पत्तियां इसी रंग की होती हैं।",
      },
    },
    {
      id: "q4",
      question: {
        en: "What color do Blue and Red create when poured together?",
        te: "నీలం మరియు ఎరుపు రంగులను కలిపితే ఏ రంగు ఏర్పడుతుంది?",
        hi: "नीले और लाल रंग को मिलाने पर कौन सा रंग बनता है?",
      },
      options: [
        { en: "Purple / Violet", te: "ఊదా రంగు (Purple)", hi: "बैंगनी (Purple)" },
        { en: "Green", te: "ఆకుపచ్చ (Green)", hi: "हरा (Green)" },
        { en: "Yellow", te: "పసుపు (Yellow)", hi: "पीला (Yellow)" },
      ],
      correctIndex: 0,
      explanation: {
        en: "Blue + Red = Royal Purple! The ends of the light spectrum combine into rich violet.",
        te: "నీలం + ఎరుపు = రాజసం ఉట్టిపడే ఊదా రంగు!",
        hi: "नीला + लाल = राजसी बैंगनी रंग बनता है!",
      },
    },
    {
      id: "q5",
      question: {
        en: "What is the scientific definition of a secondary color?",
        te: "ద్వితీయ రంగుల శాస్త్రీయ నిర్వచనం ఏమిటి?",
        hi: "द्वितीयक रंग की वैज्ञानिक परिभाषा क्या है?",
      },
      options: [
        {
          en: "A color created by physically mixing two primary colors",
          te: "రెండు ప్రాథమిక రంగులను కలపడం ద్వారా తయారైన రంగు",
          hi: "दो प्राथमिक रंगों को मिलाकर बनाया गया नया रंग",
        },
        {
          en: "A color that can never be mixed",
          te: "ఎప్పటికీ కలపలేని రంగు",
          hi: "एक ऐसा रंग जिसे कभी नहीं मिलाया जा सकता",
        },
        {
          en: "A color found only in outer space",
          te: "అంతరిక్షంలో మాత్రమే కనిపించే రంగు",
          hi: "केवल अंतरिक्ष में पाया जाने वाला रंग",
        },
      ],
      correctIndex: 0,
      explanation: {
        en: "Secondary colors (Orange, Green, Purple) are formed by combining equal parts of any two primary colors!",
        te: "ఏవైనా రెండు ప్రాథమిక రంగులను కలపడం ద్వారా ఏర్పడే రంగులను ద్వితీయ రంగులు అంటారు!",
        hi: "किन्हीं दो प्राथमिक रंगों को बराबर मात्रा में मिलाने से द्वितीयक रंग बनते हैं!",
      },
    },
  ];

  const q = questions[currentIdx];

  const handleSelect = (idx: number) => {
    if (isAnswered) return;
    setSelectedOption(idx);
    setIsAnswered(true);

    const isCorrect = idx === q.correctIndex;
    if (isCorrect) {
      sounds.playSuccess();
      setScore((s) => s + 1);
    } else {
      sounds.playPop();
    }
  };

  const handleNext = () => {
    sounds.playPop();
    if (currentIdx + 1 < questions.length) {
      setCurrentIdx((c) => c + 1);
      setSelectedOption(null);
      setIsAnswered(false);
    } else {
      onComplete(score);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 flex flex-col gap-5 animate-in fade-in zoom-in-95 duration-200">
        {/* Header: Step & Progress */}
        <div className="flex items-center justify-between gap-3 border-b border-slate-100 pb-3">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-violet-100 text-violet-700 flex items-center justify-center font-black">
              <HelpCircle className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-black text-slate-900">
                Knowledge Check • Question {currentIdx + 1} of {questions.length}
              </h3>
              <span className="text-[11px] font-bold text-slate-500">
                Current Score: {score} of {currentIdx + (isAnswered ? 1 : 0)}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-1 font-mono text-xs font-black text-violet-700 bg-violet-50 px-2.5 py-1 rounded-xl">
            {Math.round(((currentIdx + 1) / questions.length) * 100)}%
          </div>
        </div>

        {/* Question Text */}
        <h4 className="text-base sm:text-lg font-black text-slate-900 leading-snug">
          {q.question[lang] || q.question.en}
        </h4>

        {/* Option Buttons */}
        <div className="flex flex-col gap-2.5">
          {q.options.map((opt, idx) => {
            const isChosen = selectedOption === idx;
            const isCorrect = idx === q.correctIndex;
            let btnStyle = "bg-slate-50 hover:bg-slate-100 border-slate-200 text-slate-800";

            if (isAnswered) {
              if (isCorrect) {
                btnStyle = "bg-emerald-50 border-emerald-400 text-emerald-900 shadow-xs";
              } else if (isChosen) {
                btnStyle = "bg-red-50 border-red-400 text-red-900 shadow-xs";
              } else {
                btnStyle = "bg-slate-50 border-slate-200 text-slate-400 opacity-60";
              }
            }

            return (
              <button
                key={idx}
                disabled={isAnswered}
                onClick={() => handleSelect(idx)}
                className={`p-3.5 rounded-2xl border text-left text-xs sm:text-sm font-bold flex items-center justify-between gap-3 transition-all cursor-pointer ${btnStyle}`}
              >
                <span>{opt[lang] || opt.en}</span>
                {isAnswered && (
                  <span>
                    {isCorrect ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                    ) : isChosen ? (
                      <XCircle className="w-4 h-4 text-red-500 shrink-0" />
                    ) : null}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Explanation Card */}
        {isAnswered && (
          <div className="bg-slate-50 border border-slate-200 p-3.5 rounded-2xl flex flex-col gap-1 animate-in fade-in">
            <span className="text-[11px] font-black uppercase tracking-wider text-slate-500">
              Scientific Explanation:
            </span>
            <p className="text-xs font-semibold text-slate-700 leading-relaxed">
              {q.explanation[lang] || q.explanation.en}
            </p>
          </div>
        )}

        {/* Footer Navigation */}
        <div className="flex items-center justify-end gap-3 pt-2">
          {isAnswered && (
            <button
              onClick={handleNext}
              className="px-6 py-2.5 rounded-2xl bg-violet-600 hover:bg-violet-700 text-white font-black text-xs sm:text-sm shadow-md shadow-violet-200 hover:scale-105 active:scale-95 transition-all flex items-center gap-2 cursor-pointer"
            >
              <span>{currentIdx + 1 < questions.length ? "Next Question" : "Complete Experiment"}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
