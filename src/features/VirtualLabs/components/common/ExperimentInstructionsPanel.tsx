import React from "react";
import { ExperimentData, LanguageCode } from "../../types";
import { sounds } from "../../utils/soundEffects";
import { ChevronRight, ChevronLeft, Layers, Sparkles } from "lucide-react";

interface ExperimentInstructionsPanelProps {
  experiment: ExperimentData;
  currentStepIdx: number;
  totalSteps: number;
  onNextStep: () => void;
  onPrevStep: () => void;
  lang: LanguageCode;
  accentColor?: string;
  className?: string;
}

export const ExperimentInstructionsPanel: React.FC<ExperimentInstructionsPanelProps> = ({
  experiment,
  currentStepIdx,
  totalSteps,
  onNextStep,
  onPrevStep,
  lang,
  accentColor = "#3b82f6",
  className = "",
}) => {
  const steps = experiment.steps;
  const currentStep = steps[currentStepIdx] || steps[0];

  return (
    <div className={`flex flex-col gap-3 h-auto lg:h-full overflow-y-auto pr-1 select-none ${className}`}>
      {/* Step Guide Card */}
      <div className="p-4 sm:p-5 rounded-3xl bg-white/95 backdrop-blur-md border border-slate-200/90 flex flex-col gap-3.5 shadow-sm">
        <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
          <span
            className="text-xs font-black tracking-wider uppercase"
            style={{ color: accentColor }}
          >
            STEP {currentStep?.stepNumber || currentStepIdx + 1} OF {totalSteps}
          </span>
          <div className="flex gap-1.5 items-center">
            {steps.map((_, i) => (
              <span
                key={i}
                className={`h-2 rounded-full transition-all duration-300 ${
                  i === currentStepIdx
                    ? "w-5 shadow-xs"
                    : i < currentStepIdx
                    ? "bg-emerald-500 w-2"
                    : "bg-slate-200 w-2"
                }`}
                style={i === currentStepIdx ? { backgroundColor: accentColor } : undefined}
              />
            ))}
          </div>
        </div>

        <div className="text-sm sm:text-base font-black text-slate-900 leading-snug">
          {currentStep?.title[lang] || currentStep?.title.en}
        </div>

        <p className="text-xs sm:text-sm text-slate-600 leading-relaxed font-medium">
          {currentStep?.instruction[lang] || currentStep?.instruction.en}
        </p>

        {/* Step Navigation Buttons */}
        <div className="flex items-center justify-between pt-2 border-t border-slate-100">
          <button
            onClick={() => {
              sounds.playPop();
              onPrevStep();
            }}
            disabled={currentStepIdx === 0}
            className="px-3.5 py-1.5 rounded-xl text-xs font-bold text-slate-600 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 disabled:opacity-30 disabled:pointer-events-none cursor-pointer flex items-center gap-1 transition-all"
          >
            <ChevronLeft className="w-3.5 h-3.5" />
            <span>Previous</span>
          </button>

          <button
            onClick={() => {
              sounds.playPop();
              onNextStep();
            }}
            disabled={currentStepIdx + 1 >= totalSteps}
            className="px-4 py-1.5 rounded-xl text-xs font-black text-white disabled:opacity-30 disabled:pointer-events-none cursor-pointer flex items-center gap-1 shadow-sm hover:scale-105 active:scale-95 transition-all"
            style={{ backgroundColor: accentColor }}
          >
            <span>Next Step</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Virtual Equipment Inventory Tray */}
      {experiment.equipment && experiment.equipment.length > 0 && (
        <div className="p-3.5 sm:p-4 rounded-3xl bg-white/95 backdrop-blur-md border border-slate-200/90 flex flex-col gap-2.5 shadow-2xs">
          <span className="text-[11px] font-black text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
            <Layers className="w-3.5 h-3.5" style={{ color: accentColor }} />
            Virtual Equipment Tray ({experiment.equipment.length})
          </span>
          <div className="grid grid-cols-2 gap-2">
            {experiment.equipment.map((eq) => (
              <div
                key={eq.id}
                className="p-2 sm:p-2.5 rounded-2xl bg-slate-50 border border-slate-200/70 flex items-center gap-2 hover:bg-slate-100/80 transition-colors"
              >
                <span
                  className="w-3 h-3 rounded-full shrink-0 shadow-2xs"
                  style={{ backgroundColor: eq.color }}
                />
                <span className="text-[11px] sm:text-xs font-bold text-slate-800 truncate">
                  {eq.name[lang] || eq.name.en}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Scientific Concept Takeaway */}
      <div className="p-3.5 sm:p-4 rounded-3xl bg-amber-50/90 backdrop-blur-md border border-amber-200/90 flex flex-col gap-1.5 shadow-2xs">
        <span className="text-[11px] font-black text-amber-900 flex items-center gap-1.5 uppercase tracking-wide">
          <Sparkles className="w-3.5 h-3.5 text-amber-600" />
          Scientific Discovery Concept
        </span>
        <p className="text-[11px] sm:text-xs text-amber-950/90 leading-relaxed font-medium">
          {experiment.scientificExplanation[lang] || experiment.scientificExplanation.en}
        </p>
      </div>
    </div>
  );
};
