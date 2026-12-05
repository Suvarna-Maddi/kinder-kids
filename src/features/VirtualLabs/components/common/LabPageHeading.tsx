import React from "react";
import { Sparkles, Layers } from "lucide-react";

interface LabPageHeadingProps {
  title: string;
  subtitle?: string;
  accentColor: string;
  themeColor?: string;
  experimentCount?: number;
  badgeTitle?: string;
  className?: string;
}

export const LabPageHeading: React.FC<LabPageHeadingProps> = ({
  title,
  subtitle,
  accentColor,
  themeColor,
  experimentCount,
  badgeTitle,
  className = "",
}) => {
  return (
    <div
      className={`flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-white/95 backdrop-blur-md p-5 sm:p-6 rounded-3xl border border-slate-200/90 shadow-sm ${className}`}
    >
      <div className="flex items-center gap-3.5">
        <div
          className="w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 shadow-md text-white font-black text-xl"
          style={{
            background: `linear-gradient(135deg, ${accentColor}, ${themeColor || accentColor})`,
          }}
        >
          <Sparkles className="w-6 h-6 text-white" />
        </div>

        <div className="flex flex-col">
          <div className="flex items-center gap-2">
            <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
              {title}
            </h1>
          </div>
          {subtitle && (
            <p className="text-xs sm:text-sm text-slate-600 font-semibold mt-0.5 max-w-2xl">
              {subtitle}
            </p>
          )}
        </div>
      </div>

      <div className="flex items-center gap-2 self-start sm:self-center">
        {experimentCount !== undefined && (
          <span className="flex items-center gap-1.5 px-3 py-1.5 rounded-2xl bg-slate-50 border border-slate-200 text-xs font-black text-slate-700">
            <Layers className="w-3.5 h-3.5 text-slate-400" />
            <span>{experimentCount} Experiments</span>
          </span>
        )}

        {badgeTitle && (
          <span className="hidden md:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-2xl bg-amber-50 border border-amber-200 text-xs font-black text-amber-800">
            <span>🎖️ {badgeTitle}</span>
          </span>
        )}
      </div>
    </div>
  );
};
