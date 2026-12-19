import React from "react";
import {
  FlaskConical,
  BookOpen,
  Play,
  HelpCircle,
  ClipboardList,
} from "lucide-react";

const FEATURES = [
  {
    label: "Virtual Experiments",
    icon: FlaskConical,
    color: "text-indigo-600",
  },
  {
    label: "Board-Aligned Practicals",
    icon: BookOpen,
    color: "text-blue-600",
  },
  {
    label: "Step-by-Step Guidance",
    icon: Play,
    color: "text-emerald-600",
  },
  {
    label: "Viva & Quizzes",
    icon: HelpCircle,
    color: "text-fuchsia-600",
  },
  {
    label: "Reports & Record Book",
    icon: ClipboardList,
    color: "text-amber-600",
  },
];

export const ScienceFeatureStrip: React.FC = () => (
  <div className="mt-6 sm:mt-8 mx-auto max-w-4xl rounded-full bg-white/95 border border-slate-200/80 shadow-[0_8px_24px_-8px_rgba(15,23,42,0.10)] px-5 py-3">
    <div className="flex flex-wrap items-center justify-center sm:justify-between gap-3 sm:gap-2 sm:divide-x sm:divide-slate-200">
      {FEATURES.map(({ label, icon: Icon, color }) => (
        <div
          key={label}
          className="inline-flex items-center gap-2 text-xs font-bold text-slate-700 sm:px-3 first:pl-0 last:pr-0"
        >
          <Icon className={`w-4 h-4 shrink-0 ${color}`} />
          <span>{label}</span>
        </div>
      ))}
    </div>
  </div>
);
