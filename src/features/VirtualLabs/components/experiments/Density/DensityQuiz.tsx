// DensityQuiz.tsx
// Interactive 5-Question Knowledge Quiz for Experiment 04: "Density Discovery"

import React, { useState } from "react";
import { LanguageCode } from "../../../types";
import { sounds } from "../../../utils/soundEffects";
import { DENSITY_QUIZ_DATA } from "./DensityDefinitions";
import { CheckCircle2, XCircle, Sparkles, ArrowRight, RotateCcw } from "lucide-react";

interface DensityQuizProps {
  lang: LanguageCode;
  onComplete: (score: number) => void;
  onClose: () => void;
}

export const DensityQuiz: React.FC<DensityQuizProps> = ({
  lang,
  onComplete,
  onClose,
}) => {
  const [currentIdx, setCurrentIdx] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [isAnswered, setIsAnswered] = useState(false);
  const [score, setScore] = useState(0);

  const question = DENSITY_QUIZ_DATA[currentIdx];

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
    if (currentIdx + 1 < DENSITY_QUIZ_DATA.length) {
      setCurrentIdx((i) => i + 1);
      setSelectedOption(null);
      setIsAnswered(false);
    } else {
      onComplete(score);
    }
  };

  return (
    <div className="relative w-full h-full min-h-[380px] flex items-center justify-center p-3 sm:p-6 bg-slate-900/90 backdrop-blur-md z-30 select-none animate-in fade-in">
      <div className="w-full max-w-xl bg-white rounded-3xl p-4 sm:p-6 shadow-2xl border border-slate-100 flex flex-col justify-between gap-4">
        {/* Quiz Progress Header */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <span className="w-7 h-7 rounded-xl bg-blue-100 text-blue-700 font-black text-xs flex items-center justify-center">
              ⚖️
            </span>
            <div>
              <span className="text-[11px] font-black uppercase tracking-wider text-blue-600">
                Density Knowledge Challenge
              </span>
              <h3 className="text-xs sm:text-sm font-black text-slate-900">
                Question {currentIdx + 1} of {DENSITY_QUIZ_DATA.length}
              </h3>
            </div>
          </div>

          <div className="flex items-center gap-1.5 px-3 py-1 bg-amber-50 rounded-xl border border-amber-200 text-amber-900 text-xs font-black">
            <Sparkles className="w-3.5 h-3.5 text-amber-500" />
            <span>Score: {score}/{DENSITY_QUIZ_DATA.length}</span>
          </div>
        </div>

        {/* Question Text */}
        <div className="py-1">
          <h2 className="text-sm sm:text-base font-black text-slate-800 leading-snug">
            {question.question[lang] || question.question.en}
          </h2>
        </div>

        {/* Options Grid */}
        <div className="grid grid-cols-1 gap-2">
          {question.options.map((opt, idx) => {
            const isSelected = selectedOption === idx;
            const isCorrect = idx === question.correctIndex;

            let btnStyle = "bg-slate-50 hover:bg-slate-100 text-slate-700 border-slate-200";
            if (isAnswered) {
              if (isCorrect) {
                btnStyle = "bg-emerald-500 text-white border-emerald-600 shadow-md";
              } else if (isSelected) {
                btnStyle = "bg-rose-500 text-white border-rose-600";
              } else {
                btnStyle = "bg-slate-50 text-slate-400 border-slate-200 opacity-60";
              }
            }

            return (
              <button
                key={idx}
                onClick={() => handleSelect(idx)}
                disabled={isAnswered}
                className={`p-3 rounded-2xl border text-left text-xs sm:text-sm font-bold transition-all flex items-center justify-between gap-2 cursor-pointer ${btnStyle}`}
              >
                <span>{opt[lang] || opt.en}</span>
                {isAnswered && isCorrect && <CheckCircle2 className="w-4 h-4 shrink-0" />}
                {isAnswered && isSelected && !isCorrect && <XCircle className="w-4 h-4 shrink-0" />}
              </button>
            );
          })}
        </div>

        {/* Scientific Feedback on Answer */}
        {isAnswered && (
          <div className="p-3 rounded-2xl bg-blue-50 border border-blue-200 text-blue-900 text-xs font-medium leading-relaxed animate-in fade-in">
            <strong>Scientific Fact: </strong>
            {question.explanation[lang] || question.explanation.en}
          </div>
        )}

        {/* Action Controls */}
        <div className="flex items-center justify-between pt-2 border-t border-slate-100">
          <button
            onClick={onClose}
            className="px-3 py-1.5 rounded-xl text-slate-500 hover:text-slate-800 text-xs font-bold transition-all cursor-pointer"
          >
            Skip to Experiment
          </button>

          {isAnswered && (
            <button
              onClick={handleNext}
              className="px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-black text-xs sm:text-sm flex items-center gap-1.5 shadow-md cursor-pointer transition-all animate-bounce"
            >
              <span>{currentIdx + 1 === DENSITY_QUIZ_DATA.length ? "Finish Quiz" : "Next Question"}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
