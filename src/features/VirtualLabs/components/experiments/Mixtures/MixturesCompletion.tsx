// MixturesCompletion.tsx
// Reward Celebration Screen for Experiment 03: "The Mystery of Mixtures"

import React from "react";
import { LanguageCode } from "../../../types";
import { Trophy, Star, Sparkles, RotateCcw, ArrowRight } from "lucide-react";

interface MixturesCompletionProps {
  score: number;
  totalQuestions: number;
  xpEarned: number;
  starsEarned: number;
  lang: LanguageCode;
  onPlayAgain: () => void;
  onReturnToLab: () => void;
}

export const MixturesCompletion: React.FC<MixturesCompletionProps> = ({
  score,
  totalQuestions,
  xpEarned,
  starsEarned,
  lang,
  onPlayAgain,
  onReturnToLab,
}) => {
  return (
    <div className="absolute inset-0 z-30 bg-slate-900/50 backdrop-blur-md flex items-center justify-center p-4">
      <div className="w-full max-w-lg bg-white rounded-3xl border border-slate-200 shadow-2xl p-6 sm:p-8 flex flex-col items-center text-center gap-5 animate-in zoom-in-95 duration-200">
        {/* Animated Trophy Icon */}
        <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-3xl bg-linear-to-tr from-amber-400 to-amber-200 flex items-center justify-center shadow-lg shadow-amber-200/50 animate-bounce">
          <Trophy className="w-9 h-9 sm:w-11 sm:h-11 text-amber-900" />
        </div>

        <div>
          <span className="text-[11px] font-black uppercase tracking-wider text-blue-600 block mb-1">
            Experiment 03 Completed!
          </span>
          <h2 className="text-xl sm:text-2xl font-black text-slate-900 leading-tight">
            Separation Specialist Scientist! 🧪🔬✨
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 font-medium mt-1.5 max-w-md">
            You successfully mastered mixtures, separated sand with filtration, sifted stones with sieving, and recovered sparkling salt crystals through evaporation!
          </p>
        </div>

        {/* Stars Earned */}
        <div className="flex items-center gap-2">
          {Array.from({ length: starsEarned }).map((_, i) => (
            <Star
              key={i}
              className="w-7 h-7 sm:w-8 sm:h-8 fill-amber-400 text-amber-400 drop-shadow-md animate-pulse"
            />
          ))}
        </div>

        {/* Achievement Badges Row */}
        <div className="grid grid-cols-2 gap-3 w-full">
          <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200 flex items-center gap-2.5">
            <span className="text-xl">⚡</span>
            <div className="text-left">
              <span className="text-[10px] uppercase font-bold text-slate-500 block">XP Earned</span>
              <span className="text-sm font-black text-slate-800">+{xpEarned} XP</span>
            </div>
          </div>

          <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200 flex items-center gap-2.5">
            <span className="text-xl">🎯</span>
            <div className="text-left">
              <span className="text-[10px] uppercase font-bold text-slate-500 block">Quiz Score</span>
              <span className="text-sm font-black text-slate-800">{score} / {totalQuestions} Correct</span>
            </div>
          </div>
        </div>

        {/* Navigation Action Buttons */}
        <div className="flex items-center gap-3 w-full pt-2">
          <button
            onClick={onPlayAgain}
            className="flex-1 py-3 px-4 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-black text-xs sm:text-sm transition-all flex items-center justify-center gap-2 cursor-pointer border border-slate-200"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Play Again</span>
          </button>

          <button
            onClick={onReturnToLab}
            className="flex-1 py-3 px-4 rounded-2xl bg-linear-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-black text-xs sm:text-sm shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer"
          >
            <span>Back to Labs</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
