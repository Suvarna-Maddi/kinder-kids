import React from "react";
import { ArrowLeft, Volume2, VolumeX, Star, Zap } from "lucide-react";
import { sounds } from "../../utils/soundEffects";

interface LabSecondaryNavigationProps {
  currentLabTitle: string;
  accentColor?: string;
  activeExperimentTitle?: string;
  totalStars: number;
  totalXp: number;
  isMuted: boolean;
  onToggleMute: () => void;
  onBack: () => void;
  backLabel?: string;
  className?: string;
}

export const LabSecondaryNavigation: React.FC<LabSecondaryNavigationProps> = ({
  currentLabTitle,
  accentColor = "#3b82f6",
  activeExperimentTitle,
  totalStars,
  totalXp,
  isMuted,
  onToggleMute,
  onBack,
  backLabel,
  className = "",
}) => {
  const handleBack = () => {
    sounds.playPop();
    onBack();
  };

  const defaultBackText = activeExperimentTitle ? "Back to Lab" : "Back to 3D Center";

  return (
    <div className={`relative z-20 shrink-0 px-2.5 sm:px-4 md:px-6 pt-3 sm:pt-4 pb-2 sm:pb-3 ${className}`}>
      <div className="w-full min-h-[52px] sm:min-h-[58px] px-3 sm:px-5 py-2 bg-white/95 backdrop-blur-md border border-slate-200/90 rounded-2xl shadow-xs flex items-center justify-between gap-2 sm:gap-3">
      {/* Left Section: Back Button + Breadcrumbs */}
      <div className="flex items-center gap-1.5 sm:gap-3 min-w-0">
        <button
          onClick={handleBack}
          className="px-2.5 py-1.5 sm:px-3.5 sm:py-2 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs sm:text-sm font-black flex items-center gap-1.5 transition-all cursor-pointer shadow-2xs hover:scale-105 active:scale-95 shrink-0"
        >
          <ArrowLeft className="w-4 h-4 shrink-0" />
          <span className="hidden sm:inline">{backLabel || defaultBackText}</span>
          <span className="inline sm:hidden">Back</span>
        </button>

        <div className="h-5 w-px bg-slate-200 shrink-0 hidden sm:block" />

        <div className="flex items-center gap-1.5 min-w-0">
          <div className="flex items-center gap-1.5 px-2 sm:px-2.5 py-1 rounded-xl bg-slate-50 border border-slate-200/80 text-[11px] sm:text-xs font-bold text-slate-700 shrink-0">
            <span
              className="w-2.5 h-2.5 rounded-full shrink-0 shadow-2xs"
              style={{ backgroundColor: accentColor }}
            />
            <span className="truncate max-w-[90px] sm:max-w-none">{currentLabTitle}</span>
          </div>

          {activeExperimentTitle && (
            <>
              <span className="text-slate-400 text-xs shrink-0 hidden sm:inline">›</span>
              <span className="text-xs font-bold text-slate-900 truncate max-w-[110px] sm:max-w-xs md:max-w-md hidden sm:inline">
                {activeExperimentTitle}
              </span>
            </>
          )}
        </div>
      </div>

      {/* Right Section: Stars, XP & Sound Control */}
      <div className="flex items-center gap-1.5 sm:gap-3 shrink-0">
        <div className="flex items-center gap-1 sm:gap-1.5 px-2 py-1 sm:px-3 sm:py-1.5 rounded-2xl bg-amber-50 border border-amber-200 text-[11px] sm:text-xs font-black text-amber-800 shadow-2xs">
          <Star className="w-3.5 h-3.5 text-yellow-500 fill-yellow-500 shrink-0" />
          <span>{totalStars}</span>
          <span className="text-amber-400 mx-0.5 hidden sm:inline">•</span>
          <Zap className="w-3.5 h-3.5 text-blue-500 fill-blue-500 shrink-0 hidden sm:inline" />
          <span className="text-blue-700 hidden sm:inline">{totalXp} XP</span>
        </div>

        <button
          onClick={onToggleMute}
          className="p-2 sm:p-2.5 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-700 transition-all cursor-pointer shadow-2xs hover:scale-105 active:scale-95"
          title={isMuted ? "Unmute Audio" : "Mute Audio"}
          aria-label={isMuted ? "Unmute Audio" : "Mute Audio"}
        >
          {isMuted ? (
            <VolumeX className="w-4 h-4 text-rose-500" />
          ) : (
            <Volume2 className="w-4 h-4 text-slate-700" />
          )}
        </button>
      </div>
      </div>
    </div>
  );
};
