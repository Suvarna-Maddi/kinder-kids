import React from "react";
import { ExperimentData, LanguageCode } from "../../types";
import { DifficultyBadge } from "./DifficultyBadge";
import { XPIndicator } from "./XPIndicator";
import { ExperimentLaunchButton } from "./ExperimentLaunchButton";
import { Clock, CheckCircle2, Wrench } from "lucide-react";

interface ExperimentCardProps {
  experiment: ExperimentData;
  isCompleted: boolean;
  accentColor: string;
  themeColor: string;
  lang: LanguageCode;
  onLaunch: (exp: ExperimentData) => void;
}

export const ExperimentCard: React.FC<ExperimentCardProps> = ({
  experiment,
  isCompleted,
  accentColor,
  themeColor,
  lang,
  onLaunch,
}) => {
  return (
    <div
      onClick={() => onLaunch(experiment)}
      className={`group relative p-5 sm:p-6 rounded-3xl backdrop-blur-md border transition-all flex flex-col justify-between gap-4 shadow-sm hover:shadow-xl cursor-pointer ${
        isCompleted
          ? "bg-emerald-50/70 border-emerald-300/80 hover:border-emerald-400"
          : "bg-white/95 border-slate-200/90 hover:border-slate-300"
      }`}
      style={{
        boxShadow: isCompleted
          ? "0 4px 14px 0 rgba(16, 185, 129, 0.08)"
          : undefined,
      }}
    >
      {/* Top Header Row: Badges & Rewards */}
      <div className="flex flex-col gap-3">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <DifficultyBadge
            difficulty={experiment.difficulty}
            themeColor={themeColor}
          />

          <div className="flex items-center gap-2">
            <XPIndicator xp={experiment.xpReward} stars={experiment.starsReward} />

            {isCompleted && (
              <span className="inline-flex items-center gap-1 text-[11px] font-black text-emerald-800 bg-emerald-100/90 px-2.5 py-0.5 rounded-full border border-emerald-300/80 shadow-2xs">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                <span>Done</span>
              </span>
            )}
          </div>
        </div>

        {/* Experiment Illustration & Title */}
        <div className="flex items-start gap-3">
          <div
            className="w-10 h-10 rounded-2xl flex items-center justify-center font-black text-white shrink-0 shadow-xs"
            style={{ backgroundColor: accentColor }}
          >
            {experiment.labCategory === "chemistry" ? "🧪" :
             experiment.labCategory === "physics" ? "⚡" :
             experiment.labCategory === "biology" ? "🌱" :
             experiment.labCategory === "space" ? "🚀" :
             experiment.labCategory === "environment" ? "🌍" : "📐"}
          </div>

          <div className="min-w-0">
            <h3 className="text-base sm:text-lg font-black text-slate-900 group-hover:text-blue-600 transition-colors leading-snug">
              {experiment.title[lang] || experiment.title.en}
            </h3>
            {experiment.learningObjective && (
              <p className="text-[11px] font-bold text-violet-700 mt-0.5 truncate">
                🎯 {experiment.learningObjective[lang] || experiment.learningObjective.en}
              </p>
            )}
          </div>
        </div>

        {/* Short Description */}
        <p className="text-xs sm:text-sm text-slate-600 leading-relaxed line-clamp-3">
          {experiment.description[lang] || experiment.description.en}
        </p>
      </div>

      {/* Bottom Footer Row: Duration, Equipment count & Action Button */}
      <div className="flex items-center justify-between gap-2 pt-3.5 border-t border-slate-100 mt-1">
        <div className="flex items-center gap-3 text-xs text-slate-500 font-bold">
          <span className="flex items-center gap-1.5 bg-slate-50 border border-slate-200/70 px-2.5 py-1 rounded-xl">
            <Clock className="w-3.5 h-3.5 text-slate-400" />
            <span>{experiment.estimatedMinutes} mins</span>
          </span>

          {experiment.equipment && experiment.equipment.length > 0 && (
            <span className="hidden sm:flex items-center gap-1 bg-slate-50 border border-slate-200/70 px-2.5 py-1 rounded-xl">
              <Wrench className="w-3 h-3 text-slate-400" />
              <span>{experiment.equipment.length} tools</span>
            </span>
          )}
        </div>

        <ExperimentLaunchButton
          isCompleted={isCompleted}
          accentColor={accentColor}
          themeColor={themeColor}
          onClick={() => onLaunch(experiment)}
        />
      </div>
    </div>
  );
};
