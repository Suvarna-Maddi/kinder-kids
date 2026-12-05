import React from "react";
import { Zap, Star } from "lucide-react";

interface XPIndicatorProps {
  xp: number;
  stars?: number;
  className?: string;
}

export const XPIndicator: React.FC<XPIndicatorProps> = ({
  xp,
  stars,
  className = "",
}) => {
  return (
    <div className={`inline-flex items-center gap-1.5 ${className}`}>
      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-black text-amber-800 bg-amber-50 border border-amber-200/90 shadow-2xs">
        <Zap className="w-3 h-3 fill-amber-500 text-amber-500 shrink-0" />
        <span>+{xp} XP</span>
      </span>

      {stars !== undefined && stars > 0 && (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-black text-yellow-800 bg-yellow-50 border border-yellow-200/90 shadow-2xs">
          <Star className="w-3 h-3 fill-yellow-500 text-yellow-500 shrink-0" />
          <span>+{stars}</span>
        </span>
      )}
    </div>
  );
};
