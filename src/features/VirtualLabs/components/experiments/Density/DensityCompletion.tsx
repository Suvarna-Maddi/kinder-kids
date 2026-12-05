// DensityCompletion.tsx
// Celebratory Completion Screen for Experiment 04: "Density Discovery"
// Awards 200 XP and 3 Stars with rewards integration.

import React from "react";
import { LanguageCode } from "../../../types";
import { Star, Award, RotateCcw, CheckCircle2 } from "lucide-react";

interface DensityCompletionProps {
  score: number;
  totalQuestions: number;
  xpEarned: number;
  starsEarned: number;
  lang: LanguageCode;
  onPlayAgain: () => void;
  onReturnToLab: () => void;
}

export const DensityCompletion: React.FC<DensityCompletionProps> = ({
  score,
  totalQuestions,
  xpEarned = 200,
  starsEarned = 3,
  onPlayAgain,
  onReturnToLab,
}) => {
  return (
    <div className="relative w-full h-full min-h-[420px] flex items-center justify-center p-4 bg-slate-900/95 backdrop-blur-md z-30 select-none animate-in zoom-in-95">
      <div className="w-full max-w-lg bg-white rounded-3xl p-6 sm:p-8 shadow-2xl border border-slate-100 flex flex-col items-center text-center gap-4">
        {/* Celebration Trophy Icon */}
        <div className="w-16 h-16 rounded-3xl bg-linear-to-tr from-blue-500 to-indigo-600 text-white flex items-center justify-center text-3xl shadow-xl shadow-blue-500/30 animate-bounce">
          ⚖️
        </div>

        {/* Title */}
        <div className="flex flex-col gap-1">
          <span className="text-xs font-black uppercase tracking-wider text-blue-600">
            Experiment 04 Completed!
          </span>
          <h2 className="text-xl sm:text-2xl font-black text-slate-900 leading-tight">
            Density Master Scientist! 🎉
          </h2>
          <p className="text-xs text-slate-600 max-w-sm mt-1">
            You successfully discovered why objects float or sink, mastered Mass ÷ Volume calculations, and stacked 3 distinct liquid layers!
          </p>
        </div>

        {/* Reward Badges */}
        <div className="grid grid-cols-3 gap-3 w-full py-2">
          {/* XP */}
          <div className="p-3 rounded-2xl bg-amber-50 border border-amber-200 flex flex-col items-center">
            <span className="text-[10px] font-black text-amber-700 uppercase">XP Earned</span>
            <span className="text-lg font-black text-amber-900">+{xpEarned} XP</span>
          </div>

          {/* Stars */}
          <div className="p-3 rounded-2xl bg-yellow-50 border border-yellow-200 flex flex-col items-center">
            <span className="text-[10px] font-black text-yellow-700 uppercase">Stars</span>
            <div className="flex items-center gap-0.5 text-amber-500 text-sm mt-1">
              {[...Array(starsEarned)].map((_, i) => (
                <Star key={i} className="w-4 h-4 fill-amber-400 text-amber-500" />
              ))}
            </div>
          </div>

          {/* Quiz Score */}
          <div className="p-3 rounded-2xl bg-blue-50 border border-blue-200 flex flex-col items-center">
            <span className="text-[10px] font-black text-blue-700 uppercase">Quiz Score</span>
            <span className="text-lg font-black text-blue-900">{score}/{totalQuestions}</span>
          </div>
        </div>

        {/* Achievement Badge Showcase */}
        <div className="w-full p-3.5 rounded-2xl bg-slate-50 border border-slate-200 flex items-center gap-3 text-left">
          <div className="w-10 h-10 rounded-xl bg-blue-600 text-white flex items-center justify-center font-black text-lg shrink-0 shadow-md">
            <Award className="w-6 h-6" />
          </div>
          <div>
            <h4 className="text-xs font-black text-slate-900">Badge Unlocked: Density Architect</h4>
            <span className="text-[11px] text-slate-500 font-medium leading-tight block">
              Proved that density (Mass ÷ Volume) governs buoyant equilibrium across solids and liquids!
            </span>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-3 w-full pt-2">
          <button
            onClick={onPlayAgain}
            className="flex-1 py-2.5 px-4 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-black text-xs cursor-pointer flex items-center justify-center gap-1.5 transition-all border border-slate-200"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Explore Again</span>
          </button>

          <button
            onClick={onReturnToLab}
            className="flex-1 py-2.5 px-4 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-black text-xs cursor-pointer flex items-center justify-center gap-1.5 shadow-lg shadow-blue-500/25 transition-all"
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>Back to Lab</span>
          </button>
        </div>
      </div>
    </div>
  );
};
