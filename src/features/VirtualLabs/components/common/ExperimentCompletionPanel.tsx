import React from "react";
import { Badge, LanguageCode } from "../../types";
import { Star, Zap, RotateCcw, ArrowRight } from "lucide-react";
import { sounds } from "../../utils/soundEffects";

interface ExperimentCompletionPanelProps {
  badge: Badge | null;
  xpEarned: number;
  starsEarned: number;
  score: number;
  lang: LanguageCode;
  onContinue: () => void;
  onReplay?: () => void;
  className?: string;
}

export const ExperimentCompletionPanel: React.FC<ExperimentCompletionPanelProps> = ({
  badge,
  xpEarned,
  starsEarned,
  score,
  lang,
  onContinue,
  onReplay,
  className = "",
}) => {
  return (
    <div
      className={`w-full max-w-lg bg-white border border-amber-200/90 rounded-3xl p-6 sm:p-8 shadow-2xl flex flex-col items-center gap-5 text-slate-800 text-center mx-auto select-none ${className}`}
    >
      {/* Glowing Trophy Icon */}
      <div className="relative w-20 h-20 sm:w-24 sm:h-24 rounded-full bg-gradient-to-tr from-amber-400 to-yellow-300 p-1 shadow-xl shadow-yellow-200 flex items-center justify-center animate-bounce">
        <div className="w-full h-full rounded-full bg-amber-50 flex items-center justify-center text-4xl shadow-inner">
          🏆
        </div>
      </div>

      {/* Congratulatory Title */}
      <div className="flex flex-col gap-1">
        <h2 className="text-xl sm:text-2xl font-black text-slate-900">
          {lang === "te"
            ? "అభినందనలు! ప్రయోగం పూర్తయింది!"
            : lang === "hi"
            ? "बधाई हो! प्रयोग पूरा हुआ!"
            : "Experiment Accomplished!"}
        </h2>
        <p className="text-xs sm:text-sm text-slate-600 font-medium">
          {lang === "te"
            ? "మీరు అద్భుతమైన శాస్త్రీయ ఆవిష్కరణ చేశారు!"
            : lang === "hi"
            ? "आपने शानदार वैज्ञानिक खोज की है!"
            : "You demonstrated extraordinary scientific curiosity and skill!"}
        </p>
      </div>

      {/* Badge Unlocked Card */}
      {badge && (
        <div className="w-full bg-amber-50 border border-amber-200 p-3 sm:p-3.5 rounded-2xl flex items-center gap-3 text-left">
          <div className="w-10 h-10 rounded-xl bg-amber-100 border border-amber-300 flex items-center justify-center text-xl shrink-0">
            🎖️
          </div>
          <div>
            <div className="text-xs sm:text-sm font-black text-amber-900">
              {badge.title[lang] || badge.title.en}
            </div>
            <div className="text-[11px] sm:text-xs text-amber-800/80">
              {badge.description[lang] || badge.description.en}
            </div>
          </div>
        </div>
      )}

      {/* Rewards Breakdown (XP & Stars) */}
      <div className="flex items-center justify-center gap-3 sm:gap-4 w-full">
        <div className="flex items-center gap-2 bg-amber-50 border border-amber-200 px-4 py-2 rounded-2xl flex-1 justify-center">
          <Zap className="w-4 h-4 text-amber-500 fill-amber-500" />
          <div className="flex flex-col text-left">
            <span className="text-[10px] text-amber-700 font-bold">Points</span>
            <span className="text-xs sm:text-sm font-black text-amber-900">+{xpEarned} XP</span>
          </div>
        </div>

        <div className="flex items-center gap-2 bg-yellow-50 border border-yellow-200 px-4 py-2 rounded-2xl flex-1 justify-center">
          <Star className="w-4 h-4 text-yellow-500 fill-yellow-500" />
          <div className="flex flex-col text-left">
            <span className="text-[10px] text-yellow-700 font-bold">Stars</span>
            <span className="text-xs sm:text-sm font-black text-yellow-900">+{starsEarned}</span>
          </div>
        </div>
      </div>

      {/* Actions */}
      <div className="flex items-center gap-2.5 w-full pt-1">
        {onReplay && (
          <button
            onClick={() => {
              sounds.playPop();
              onReplay();
            }}
            className="py-3 px-4 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-black text-xs sm:text-sm flex items-center justify-center gap-1.5 transition-all cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Replay</span>
          </button>
        )}

        <button
          onClick={() => {
            sounds.playPop();
            onContinue();
          }}
          className="flex-1 py-3 px-5 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white font-black text-xs sm:text-sm flex items-center justify-center gap-2 shadow-lg shadow-blue-200 hover:scale-[1.01] active:scale-[0.99] transition-all cursor-pointer"
        >
          <span>Continue Exploration</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
