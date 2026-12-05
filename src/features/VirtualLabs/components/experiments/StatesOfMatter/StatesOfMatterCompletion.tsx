// StatesOfMatterCompletion.tsx
// Reward Celebration Screen for Experiment 02: "The Three States of Matter"

import React from "react";
import { LanguageCode } from "../../../types";
import { sounds } from "../../../utils/soundEffects";
import { Trophy, Star, Sparkles, RotateCcw, ArrowRight } from "lucide-react";

interface StatesOfMatterCompletionProps {
  score: number;
  totalQuestions: number;
  xpEarned: number;
  starsEarned: number;
  lang: LanguageCode;
  onPlayAgain: () => void;
  onReturnToLab: () => void;
}

export const StatesOfMatterCompletion: React.FC<StatesOfMatterCompletionProps> = ({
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
          <span className="text-[11px] font-black uppercase tracking-wider text-amber-600 block mb-1">
            Experiment 02 Completed!
          </span>
          <h2 className="text-xl sm:text-2xl font-black text-slate-900 leading-tight">
            Matter Master Scientist! 🧊💧💨
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 font-medium mt-1.5 max-w-md">
            You successfully discovered Melting, Freezing, Evaporation, Condensation, and explored the microscopic dance of molecules!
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
            <div className="w-9 h-9 rounded-xl bg-violet-100 text-violet-700 flex items-center justify-center font-black text-base shrink-0">
              ⚡
            </div>
            <div className="text-left">
              <span className="text-[10px] font-black text-slate-400 uppercase block">XP Earned</span>
              <span className="text-sm font-black text-slate-900">+{xpEarned} XP</span>
            </div>
          </div>

          <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200 flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center font-black text-base shrink-0">
              🎯
            </div>
            <div className="text-left">
              <span className="text-[10px] font-black text-slate-400 uppercase block">Quiz Score</span>
              <span className="text-sm font-black text-slate-900">
                {score} / {totalQuestions}
              </span>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-2.5 w-full pt-2">
          <button
            onClick={() => {
              sounds.playClick();
              onPlayAgain();
            }}
            className="flex-1 py-2.5 px-4 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-black text-xs flex items-center justify-center gap-1.5 transition-all cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Play Again</span>
          </button>

          <button
            onClick={() => {
              sounds.playSuccess();
              onReturnToLab();
            }}
            className="flex-1 py-2.5 px-4 rounded-xl bg-violet-600 hover:bg-violet-700 text-white font-black text-xs flex items-center justify-center gap-1.5 shadow-md shadow-violet-200 transition-all cursor-pointer hover:scale-102"
          >
            <span>Virtual Lab Home</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
};
