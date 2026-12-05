import React from "react";
import { ALL_BADGES } from "../data/labsData";
import { LanguageCode } from "../types";
import { sounds } from "../utils/soundEffects";
import { X, Award, CheckCircle2, Lock } from "lucide-react";

interface BadgesDrawerProps {
  unlockedBadgeIds: string[];
  lang: LanguageCode;
  onClose: () => void;
}

export const BadgesDrawer: React.FC<BadgesDrawerProps> = ({
  unlockedBadgeIds,
  lang,
  onClose,
}) => {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm select-none animate-in fade-in duration-200">
      <div className="relative w-full max-w-2xl bg-white border border-slate-200 rounded-3xl p-6 shadow-2xl flex flex-col gap-4 text-slate-800 max-h-[85vh] overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div className="flex items-center gap-2">
            <Award className="w-5 h-5 text-amber-500" />
            <h3 className="text-base font-black text-slate-900">
              {lang === "te" ? "శాస్త్రీయ పతకాలు & పురస్కారాలు" : lang === "hi" ? "विज्ञान बैज और उपलब्धियां" : "Science Explorer Badges"}
            </h3>
          </div>
          <button
            onClick={() => {
              sounds.playPop();
              onClose();
            }}
            className="p-1.5 rounded-full hover:bg-slate-100 text-slate-400 hover:text-slate-700 transition-all cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Badges Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 overflow-y-auto pr-1">
          {ALL_BADGES.map((b) => {
            const isUnlocked = unlockedBadgeIds.includes(b.id);
            return (
              <div
                key={b.id}
                className={`p-3.5 rounded-2xl border flex items-center gap-3 transition-all ${
                  isUnlocked
                    ? "bg-amber-50/80 border-amber-300 text-slate-900 shadow-xs"
                    : "bg-slate-50 border-slate-200 text-slate-400 opacity-60"
                }`}
              >
                <div
                  className={`w-11 h-11 rounded-xl flex items-center justify-center text-xl shrink-0 ${
                    isUnlocked ? "bg-amber-100 border border-amber-300 text-amber-700" : "bg-slate-200/60 text-slate-400"
                  }`}
                >
                  {isUnlocked ? "🎖️" : <Lock className="w-4 h-4" />}
                </div>

                <div className="flex flex-col min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className="text-xs font-black truncate">
                      {b.title[lang] || b.title.en}
                    </span>
                    {isUnlocked && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />}
                  </div>
                  <span className="text-[11px] text-slate-500 line-clamp-2 leading-tight">
                    {b.description[lang] || b.description.en}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
