import React, { useEffect } from "react";
import confetti from "canvas-confetti";
import { Badge, LanguageCode } from "../types";
import { sounds } from "../utils/soundEffects";
import { Star, Zap, ArrowRight } from "lucide-react";

interface RewardModalProps {
  badge: Badge | null;
  xpEarned: number;
  starsEarned: number;
  score: number;
  lang: LanguageCode;
  onContinue: () => void;
}

export const RewardModal: React.FC<RewardModalProps> = ({
  badge,
  xpEarned,
  starsEarned,
  score,
  lang,
  onContinue,
}) => {
  useEffect(() => {
    sounds.playFanfare();

    confetti({
      particleCount: 80,
      spread: 70,
      origin: { y: 0.6 },
    });

    const timer = setTimeout(() => {
      confetti({
        particleCount: 50,
        angle: 60,
        spread: 55,
        origin: { x: 0 },
      });
      confetti({
        particleCount: 50,
        angle: 120,
        spread: 55,
        origin: { x: 1 },
      });
    }, 400);

    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm select-none animate-in zoom-in-95 duration-250">
      <div className="relative w-full max-w-md bg-white border border-amber-200 rounded-3xl p-6 shadow-2xl flex flex-col items-center gap-5 text-slate-800 text-center">
        {/* Glowing Badge Emblem */}
        <div className="relative w-24 h-24 rounded-full bg-gradient-to-tr from-amber-400 to-yellow-300 p-1 shadow-xl shadow-yellow-200 flex items-center justify-center animate-bounce">
          <div className="w-full h-full rounded-full bg-amber-50 flex items-center justify-center text-4xl shadow-inner">
            🏆
          </div>
        </div>

        {/* Congratulatory Title */}
        <div className="flex flex-col gap-1">
          <h2 className="text-xl font-black text-slate-900">
            {lang === "te"
              ? "అభినందనలు! ప్రయోగం పూర్తయింది!"
              : lang === "hi"
              ? "बधाई हो! प्रयोग पूरा हुआ!"
              : "Experiment Accomplished!"}
          </h2>
          <p className="text-xs text-slate-600 font-medium">
            {lang === "te"
              ? "మీరు అద్భుతమైన శాస్త్రీయ ఆవిష్కరణ చేశారు!"
              : lang === "hi"
              ? "आपने शानदार वैज्ञानिक खोज की है!"
              : "You demonstrated extraordinary scientific curiosity and skill!"}
          </p>
        </div>

        {/* Badge Unlocked Card */}
        {badge && (
          <div className="w-full bg-amber-50 border border-amber-200 p-3 rounded-2xl flex items-center gap-3 text-left">
            <div className="w-10 h-10 rounded-xl bg-amber-100 border border-amber-300 flex items-center justify-center text-xl shrink-0">
              🎖️
            </div>
            <div>
              <div className="text-xs font-black text-amber-900">
                {badge.title[lang] || badge.title.en}
              </div>
              <div className="text-[11px] text-amber-800/80">
                {badge.description[lang] || badge.description.en}
              </div>
            </div>
          </div>
        )}

        {/* Rewards Breakdown (XP & Stars) */}
        <div className="flex items-center justify-center gap-4 w-full">
          <div className="flex items-center gap-2 bg-amber-50 border border-amber-200 px-4 py-2 rounded-2xl">
            <Zap className="w-4 h-4 text-amber-500 fill-amber-500" />
            <div className="flex flex-col text-left">
              <span className="text-[10px] text-amber-700 font-bold">Points</span>
              <span className="text-xs font-black text-amber-900">+{xpEarned} XP</span>
            </div>
          </div>

          <div className="flex items-center gap-2 bg-yellow-50 border border-yellow-200 px-4 py-2 rounded-2xl">
            <Star className="w-4 h-4 text-yellow-500 fill-yellow-500" />
            <div className="flex flex-col text-left">
              <span className="text-[10px] text-yellow-700 font-bold">Stars</span>
              <span className="text-xs font-black text-yellow-900">+{starsEarned}</span>
            </div>
          </div>
        </div>

        {/* Continue Button */}
        <button
          onClick={onContinue}
          className="w-full py-3.5 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white font-black text-sm flex items-center justify-center gap-2 shadow-lg shadow-blue-200 hover:scale-[1.01] active:scale-98 transition-all cursor-pointer"
        >
          <span>Continue Exploration</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
