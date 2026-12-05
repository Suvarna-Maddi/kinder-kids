// StatesOfMatterQuiz.tsx
// Interactive 5-Question Knowledge Quiz for Experiment 02: "The Three States of Matter"

import React, { useState } from "react";
import { LanguageCode } from "../../../types";
import { sounds } from "../../../utils/soundEffects";
import { STATES_QUIZ_QUESTIONS } from "./StatesOfMatterDefinitions";
import { CheckCircle2, XCircle, Sparkles, HelpCircle, ArrowRight, RotateCcw } from "lucide-react";

interface StatesOfMatterQuizProps {
  lang: LanguageCode;
  onComplete: (score: number) => void;
  onClose: () => void;
}

export const StatesOfMatterQuiz: React.FC<StatesOfMatterQuizProps> = ({
  lang,
  onComplete,
  onClose,
}) => {
  const [currentIdx, setCurrentIdx] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [isAnswered, setIsAnswered] = useState(false);
  const [score, setScore] = useState(0);

  const question = STATES_QUIZ_QUESTIONS[currentIdx];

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
    if (currentIdx + 1 < STATES_QUIZ_QUESTIONS.length) {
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
            <div className="w-8 h-8 rounded-xl bg-violet-100 text-violet-700 flex items-center justify-center font-black">
              ⭐
            </div>
            <div>
              <h3 className="text-sm font-black text-slate-900">
                States of Matter Knowledge Quiz
              </h3>
              <span className="text-[11px] font-bold text-slate-500">
                Question {currentIdx + 1} of {STATES_QUIZ_QUESTIONS.length}
              </span>
            </div>
          </div>

          <span className="px-2.5 py-1 rounded-full bg-violet-50 text-violet-700 text-xs font-black">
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

            let btnStyle = "bg-white hover:bg-slate-50 border-slate-200 text-slate-800";
            if (isAnswered) {
              if (isCorrect) {
                btnStyle = "bg-emerald-50 border-emerald-400 text-emerald-900 font-black";
              } else if (isSelected) {
                btnStyle = "bg-rose-50 border-rose-300 text-rose-900 font-bold";
              } else {
                btnStyle = "bg-slate-50/50 border-slate-200 text-slate-400 opacity-60";
              }
            }

            return (
              <button
                key={idx}
                disabled={isAnswered}
                onClick={() => handleSelect(idx)}
                className={`w-full p-3 rounded-2xl border text-left text-xs sm:text-sm font-semibold transition-all flex items-center justify-between cursor-pointer ${btnStyle}`}
              >
                <span>{opt[lang] || opt.en}</span>
                {isAnswered && (
                  <span>
                    {isCorrect ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                    ) : isSelected ? (
                      <XCircle className="w-4 h-4 text-rose-500 shrink-0" />
                    ) : null}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Feedback & Explanation */}
        {isAnswered && (
          <div className="p-3 rounded-xl bg-violet-50 border border-violet-200 text-xs text-violet-900 font-medium leading-relaxed">
            <strong>Science Fact: </strong>
            {question.explanation[lang] || question.explanation.en}
          </div>
        )}

        {/* Footer Actions */}
        <div className="flex items-center justify-between pt-2 border-t border-slate-100">
          <button
            onClick={onClose}
            className="text-xs font-bold text-slate-500 hover:text-slate-800 cursor-pointer"
          >
            Exit Quiz
          </button>

          {isAnswered && (
            <button
              onClick={handleNext}
              className="px-4 py-2 rounded-xl bg-violet-600 hover:bg-violet-700 text-white font-black text-xs flex items-center gap-1.5 shadow-md cursor-pointer transition-all hover:scale-102"
            >
              <span>{currentIdx + 1 < STATES_QUIZ_QUESTIONS.length ? "Next Question" : "Complete Quiz"}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
