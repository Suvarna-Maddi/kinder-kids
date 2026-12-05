import React from "react";

interface DifficultyBadgeProps {
  difficulty: "beginner" | "intermediate" | "advanced" | string;
  themeColor?: string;
  className?: string;
}

export const DifficultyBadge: React.FC<DifficultyBadgeProps> = ({
  difficulty,
  themeColor,
  className = "",
}) => {
  const diffLower = difficulty.toLowerCase();

  let label = "Level 1 • Beginner";
  let bgClass = "bg-emerald-50 text-emerald-700 border-emerald-200";

  if (diffLower.includes("inter") || diffLower === "level2") {
    label = "Level 2 • Intermediate";
    bgClass = "bg-amber-50 text-amber-700 border-amber-200";
  } else if (diffLower.includes("adv") || diffLower === "level3") {
    label = "Level 3 • Advanced";
    bgClass = "bg-purple-50 text-purple-700 border-purple-200";
  }

  const customStyle = themeColor
    ? {
        backgroundColor: `${themeColor}15`,
        color: themeColor,
        borderColor: `${themeColor}30`,
      }
    : undefined;

  return (
    <span
      style={customStyle}
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-black uppercase tracking-wider border shadow-2xs ${bgClass} ${className}`}
    >
      {label}
    </span>
  );
};
