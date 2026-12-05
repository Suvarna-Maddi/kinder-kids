import React, { useState } from "react";
import { QuizQuestion, LanguageCode } from "../types";
import { sounds } from "../utils/soundEffects";
import { CheckCircle2, XCircle, HelpCircle, ArrowRight } from "lucide-react";

interface QuizModalProps {
  quiz: QuizQuestion[];
  lang: LanguageCode;
  onFinishQuiz: (score: number) => void;
  onClose: () => void;
}

export const QuizModal: React.FC<QuizModalProps> = ({
  quiz,
  lang,
  onFinishQuiz,
  onClose,
}) => {
  const [currentIdx, setCurrentIdx] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [isAnswered, setIsAnswered] = useState(false);
  const [correctCount, setCorrectCount] = useState(0);

  const q = quiz[currentIdx];

  const handleSelect = (idx: number) => {
    if (isAnswered) return;
    setSelectedOption(idx);
    setIsAnswered(true);

    if (idx === q.correctIndex) {
      sounds.playSuccess();
      setCorrectCount((c) => c + 1);
    } else {
      sounds.playPop();
    }
  };

  const handleNext = () => {
    sounds.playPop();
    if (currentIdx + 1 < quiz.length) {
      setCurrentIdx((c) => c + 1);
      setSelectedOption(null);
      setIsAnswered(false);
    } else {
      // Completed all questions
      const finalScore = Math.round(((correctCount + (selectedOption === q.correctIndex ? 1 : 0)) / quiz.length) * 100);
      onFinishQuiz(finalScore);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm select-none animate-in fade-in duration-200">
      <div className="relative w-full max-w-lg bg-white border border-slate-200 rounded-3xl p-6 shadow-2xl flex flex-col gap-4 text-slate-800">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div className="flex items-center gap-2">
            <HelpCircle className="w-5 h-5 text-blue-600" />
            <h3 className="text-base font-black text-slate-900">
              {lang === "te" ? "విజ్ఞాన పరీక్ష" : lang === "hi" ? "ज्ञान प्रश्नोत्तरी" : "Science Knowledge Check"}
            </h3>
          </div>
          <span className="text-xs font-mono font-bold text-slate-500 bg-slate-100 px-2 py-0.5 rounded-full">
            {currentIdx + 1} / {quiz.length}
          </span>
        </div>

        {/* Question Text */}
        <div className="text-sm font-bold leading-relaxed text-slate-900">
          {q.question[lang] || q.question.en}
        </div>

        {/* Options */}
        <div className="flex flex-col gap-2.5">
          {q.options.map((opt, idx) => {
            const isCorrect = idx === q.correctIndex;
            const isChosen = idx === selectedOption;

            let btnStyle = "bg-slate-50 border-slate-200 text-slate-700 hover:border-blue-400 hover:bg-blue-50/50";
            if (isAnswered) {
              if (isCorrect) {
                btnStyle = "bg-emerald-50 border-emerald-400 text-emerald-800 font-bold";
              } else if (isChosen) {
                btnStyle = "bg-rose-50 border-rose-300 text-rose-800";
              } else {
                btnStyle = "bg-slate-50/50 border-slate-100 text-slate-400";
              }
            }

            return (
              <button
                key={idx}
                onClick={() => handleSelect(idx)}
                disabled={isAnswered}
                className={`p-3.5 rounded-2xl border text-xs text-left transition-all flex items-center justify-between cursor-pointer ${btnStyle}`}
              >
                <span>{opt[lang] || opt.en}</span>
                {isAnswered && isCorrect && <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />}
                {isAnswered && isChosen && !isCorrect && <XCircle className="w-4 h-4 text-rose-500 shrink-0" />}
              </button>
            );
          })}
        </div>

        {/* Explanation Card */}
        {isAnswered && (
          <div className="p-3.5 rounded-2xl bg-amber-50 border border-amber-200 text-xs text-amber-900 leading-relaxed animate-in fade-in">
            <span className="font-bold text-amber-800">💡 Science Fact: </span>
            {q.explanation[lang] || q.explanation.en}
          </div>
        )}

        {/* Next / Finish Button */}
        {isAnswered && (
          <button
            onClick={handleNext}
            className="w-full py-3 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white font-black text-xs flex items-center justify-center gap-2 shadow-lg shadow-blue-200 hover:scale-[1.01] active:scale-99 cursor-pointer transition-all"
          >
            <span>{currentIdx + 1 < quiz.length ? "Next Question" : "Complete & Claim Rewards"}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        )}
      </div>
    </div>
  );
};
