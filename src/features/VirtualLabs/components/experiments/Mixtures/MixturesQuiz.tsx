// MixturesQuiz.tsx
// Interactive 5-Question Knowledge Quiz for Experiment 03: "The Mystery of Mixtures"

import React, { useState } from "react";
import { LanguageCode } from "../../../types";
import { sounds } from "../../../utils/soundEffects";
import { MIXTURES_QUIZ_DATA } from "./MixturesDefinitions";
import { CheckCircle2, XCircle, Sparkles, ArrowRight, RotateCcw } from "lucide-react";

interface MixturesQuizProps {
  lang: LanguageCode;
  onComplete: (score: number) => void;
  onClose: () => void;
}

export const MixturesQuiz: React.FC<MixturesQuizProps> = ({
  lang,
  onComplete,
  onClose,
}) => {
  const [currentIdx, setCurrentIdx] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [isAnswered, setIsAnswered] = useState(false);
  const [score, setScore] = useState(0);

  const question = MIXTURES_QUIZ_DATA[currentIdx];

  const handleSelect = (idx: number) => {
    if (isAnswered) return;
    setSelectedOption(idx);
    setIsAnswered(true);

    const isCorrect = idx === question.correctIndex;
    if (isCorrect) {
      setScore((s) => s + 1);
      sounds.playSuccess();
    } else {
      sounds.playError();
    }
  };

  const handleNext = () => {
    sounds.playClick();
    if (currentIdx + 1 < MIXTURES_QUIZ_DATA.length) {
      setCurrentIdx((i) => i + 1);
      setSelectedOption(null);
      setIsAnswered(false);
    } else {
      onComplete(score);
    }
  };

  return (
    <div className="absolute inset-0 z-30 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="w-full max-w-xl bg-white rounded-3xl border border-slate-200 shadow-2xl p-6 sm:p-7 flex flex-col gap-5 animate-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-blue-100 text-blue-700 flex items-center justify-center font-black">
              ⭐
            </div>
            <div>
              <h3 className="text-sm font-black text-slate-900">
                Mixtures & Separation Quiz
              </h3>
              <span className="text-[11px] font-bold text-slate-500">
                Question {currentIdx + 1} of {MIXTURES_QUIZ_DATA.length}
              </span>
            </div>
          </div>

          <span className="px-2.5 py-1 rounded-full bg-blue-50 text-blue-700 text-xs font-black">
            Score: {score}
          </span>
        </div>

        {/* Question Text */}
        <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200">
          <p className="text-sm sm:text-base font-bold text-slate-900 leading-snug">
            {question.question[lang] || question.question.en}
          </p>
        </div>

        {/* Options */}
        <div className="flex flex-col gap-2">
          {question.options.map((opt, idx) => {
            const isSelected = selectedOption === idx;
            const isCorrect = idx === question.correctIndex;

            let btnStyle = "bg-white hover:bg-slate-50 text-slate-800 border-slate-200";
            if (isAnswered) {
              if (isCorrect) {
                btnStyle = "bg-emerald-50 border-emerald-400 text-emerald-900 ring-2 ring-emerald-400/30";
              } else if (isSelected) {
                btnStyle = "bg-rose-50 border-rose-400 text-rose-900 ring-2 ring-rose-400/30";
              } else {
                btnStyle = "bg-white text-slate-400 border-slate-200 opacity-60";
              }
            }

            return (
              <button
                key={idx}
                disabled={isAnswered}
                onClick={() => handleSelect(idx)}
                className={`w-full p-3 rounded-2xl border text-left text-xs sm:text-sm font-bold flex items-center justify-between gap-3 transition-all cursor-pointer ${btnStyle}`}
              >
                <span>{opt[lang] || opt.en}</span>
                {isAnswered && isCorrect && <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />}
                {isAnswered && isSelected && !isCorrect && (
                  <XCircle className="w-4 h-4 text-rose-600 shrink-0" />
                )}
              </button>
            );
          })}
        </div>

        {/* Immediate Explanation Strip */}
        {isAnswered && (
          <div className="p-3 rounded-2xl bg-blue-50/80 border border-blue-200 text-xs text-blue-900 font-medium flex items-start gap-2">
            <Sparkles className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
            <p className="leading-relaxed">
              {question.explanation[lang] || question.explanation.en}
            </p>
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex items-center justify-between pt-2">
          <button
            onClick={onClose}
            className="px-3.5 py-1.5 rounded-xl text-xs font-black text-slate-600 hover:bg-slate-100 cursor-pointer"
          >
            Exit Quiz
          </button>

          {isAnswered && (
            <button
              onClick={handleNext}
              className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-black text-xs sm:text-sm shadow-md flex items-center gap-1.5 cursor-pointer animate-bounce"
            >
              <span>{currentIdx + 1 === MIXTURES_QUIZ_DATA.length ? "Finish Quiz" : "Next Question"}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
