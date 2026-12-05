import React from "react";
import { LanguageCode } from "../../../types";
import { ColorMixResult } from "./ColorMixingEngine";
import { CheckCircle2, Lock, Sparkles, Award } from "lucide-react";
import { sounds } from "../../../utils/soundEffects";

interface ColorMixChallengeBoardProps {
  discoveredColors: Set<"orange" | "green" | "purple">;
  currentMix: ColorMixResult;
  lang: LanguageCode;
  onOpenQuiz: () => void;
}

export const ColorMixChallengeBoard: React.FC<ColorMixChallengeBoardProps> = ({
  discoveredColors,
  currentMix,
  lang,
  onOpenQuiz,
}) => {
  const allCompleted = discoveredColors.size === 3;

  const challenges: Array<{
    id: "orange" | "green" | "purple";
    title: { en: string; te: string; hi: string };
    recipe: string;
    hex: string;
    bgLight: string;
    border: string;
  }> = [
    {
      id: "orange",
      title: { en: "Create Orange", te: "నారింజ రంగును సృష్టించండి", hi: "नारंगी रंग बनाएं" },
      recipe: "Red + Yellow",
      hex: "#F97316",
      bgLight: "bg-orange-50",
      border: "border-orange-300",
    },
    {
      id: "green",
      title: { en: "Create Green", te: "ఆకుపచ్చ రంగును సృష్టించండి", hi: "हरा रंग बनाएं" },
      recipe: "Yellow + Blue",
      hex: "#16A34A",
      bgLight: "bg-emerald-50",
      border: "border-emerald-300",
    },
    {
      id: "purple",
      title: { en: "Create Purple", te: "ఊదా రంగును సృష్టించండి", hi: "बैंगनी रंग बनाएं" },
      recipe: "Blue + Red",
      hex: "#9333EA",
      bgLight: "bg-purple-50",
      border: "border-purple-300",
    },
  ];

  return (
    <div className="bg-white/95 backdrop-blur-md p-4 sm:p-5 rounded-3xl border border-slate-200/90 shadow-2xs flex flex-col gap-4">
      {/* Top Header & Progress Counter */}
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-xl bg-violet-100 border border-violet-200 text-violet-700 flex items-center justify-center font-black">
            🎨
          </div>
          <div>
            <h3 className="text-xs sm:text-sm font-black text-slate-900">
              Color Discovery Challenges
            </h3>
            <span className="text-[11px] font-bold text-slate-500">
              {discoveredColors.size} of 3 Secondary Colors Discovered
            </span>
          </div>
        </div>

        {/* Knowledge Check CTA button */}
        {allCompleted ? (
          <button
            onClick={() => {
              sounds.playSuccess();
              onOpenQuiz();
            }}
            className="px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black shadow-md shadow-emerald-200 animate-pulse flex items-center gap-1.5 cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Take Knowledge Quiz ⭐</span>
          </button>
        ) : (
          <div className="text-[11px] font-bold text-slate-400 flex items-center gap-1">
            <Lock className="w-3 h-3" />
            <span>Discover all 3 to unlock quiz</span>
          </div>
        )}
      </div>

      {/* 3 Challenge Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
        {challenges.map((c) => {
          const isDone = discoveredColors.has(c.id);
          return (
            <div
              key={c.id}
              className={`p-3 rounded-2xl border transition-all flex items-center justify-between gap-2.5 ${
                isDone
                  ? `${c.bgLight} ${c.border} shadow-xs`
                  : "bg-slate-50/80 border-slate-200 opacity-80"
              }`}
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <div
                  className="w-7 h-7 rounded-xl flex items-center justify-center text-white font-black text-xs shrink-0 shadow-2xs"
                  style={{ backgroundColor: c.hex }}
                >
                  {isDone ? "✓" : "○"}
                </div>
                <div className="min-w-0">
                  <h4 className="text-xs font-black text-slate-900 truncate">
                    {c.title[lang] || c.title.en}
                  </h4>
                  <span className="text-[10px] font-semibold text-slate-500 font-mono">
                    {c.recipe}
                  </span>
                </div>
              </div>

              {isDone ? (
                <span className="text-emerald-600 shrink-0">
                  <CheckCircle2 className="w-4 h-4" />
                </span>
              ) : (
                <span className="text-[10px] font-bold text-slate-400 shrink-0">Pending</span>
              )}
            </div>
          );
        })}
      </div>

      {/* Live Observation Banner */}
      <div className="bg-slate-50 p-3 rounded-2xl border border-slate-200/80 flex items-center justify-between gap-3 flex-wrap">
        <div className="flex items-center gap-2">
          <span className="text-xs font-black text-slate-500 uppercase tracking-wider">
            Current Beaker:
          </span>
          <span
            className="w-4 h-4 rounded-full border border-slate-300 shadow-2xs shrink-0 inline-block"
            style={{ backgroundColor: currentMix.hex }}
          />
          <span className="text-xs font-black text-slate-900">
            {currentMix.name[lang] || currentMix.name.en}
          </span>
        </div>

        <p className="text-[11px] font-semibold text-slate-600">
          💡 {currentMix.explanation[lang] || currentMix.explanation.en}
        </p>
      </div>
    </div>
  );
};
