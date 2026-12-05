import React from "react";
import { Play, RotateCcw } from "lucide-react";
import { sounds } from "../../utils/soundEffects";

interface ExperimentLaunchButtonProps {
  isCompleted?: boolean;
  accentColor?: string;
  themeColor?: string;
  onClick: () => void;
  disabled?: boolean;
  className?: string;
}

export const ExperimentLaunchButton: React.FC<ExperimentLaunchButtonProps> = ({
  isCompleted = false,
  accentColor,
  themeColor,
  onClick,
  disabled = false,
  className = "",
}) => {
  const handleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (disabled) return;
    sounds.playPop();
    onClick();
  };

  const bgStyle = accentColor
    ? {
        backgroundColor: accentColor,
      }
    : undefined;

  return (
    <button
      onClick={handleClick}
      disabled={disabled}
      style={!isCompleted && bgStyle ? bgStyle : undefined}
      className={`px-4 py-2 sm:px-5 sm:py-2.5 rounded-2xl text-xs sm:text-sm font-black transition-all flex items-center justify-center gap-2 cursor-pointer shadow-md hover:scale-[1.03] active:scale-[0.97] disabled:opacity-50 disabled:pointer-events-none select-none ${
        isCompleted
          ? "bg-slate-800 hover:bg-slate-900 text-white shadow-slate-200"
          : !bgStyle
          ? "bg-blue-600 hover:bg-blue-700 text-white shadow-blue-200"
          : "text-white shadow-slate-300"
      } ${className}`}
    >
      {isCompleted ? (
        <>
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Replay Experiment</span>
        </>
      ) : (
        <>
          <Play className="w-3.5 h-3.5 fill-current" />
          <span>Launch Experiment</span>
        </>
      )}
    </button>
  );
};
