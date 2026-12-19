import React from "react";
import { FlaskConical } from "lucide-react";
import { DiscoveryLabEntrance } from "./DiscoveryLabEntrance";
import { IntermediateLabEntrance } from "./IntermediateLabEntrance";
import { ScienceFeatureStrip } from "./ScienceFeatureStrip";

export interface ScienceCampusProps {
  onEnterExisting3DLabs: () => void;
  onEnterIntermediateLabs: () => void;
  existingExperimentCount: number;
  intermediateBoardCount: number;
  intermediateExperimentCount: number;
}

const PottedPlant: React.FC = () => (
  <div className="hidden lg:flex flex-col items-center justify-end pb-1 select-none" aria-hidden="true">
    <svg width="64" height="104" viewBox="0 0 64 104" fill="none">
      {/* Leaves */}
      <path d="M32 58 C18 44, 12 24, 24 14 C34 24, 34 44, 32 58 Z" fill="#4D9B36" />
      <path d="M32 58 C46 44, 52 24, 40 14 C30 24, 30 44, 32 58 Z" fill="#65B349" />
      <path d="M32 58 C10 50, 6 34, 14 26 C22 34, 26 48, 32 58 Z" fill="#3E852A" />
      <path d="M32 58 C54 50, 58 34, 50 26 C42 34, 38 48, 32 58 Z" fill="#54A43C" />
      {/* Pot */}
      <path d="M16 58 H48 L43 96 C43 99, 21 99, 21 96 Z" fill="#F3EFEA" stroke="#DED6CC" strokeWidth="1.5" />
      <rect x="14" y="55" width="36" height="6" rx="3" fill="#FAF8F5" stroke="#DED6CC" strokeWidth="1" />
    </svg>
  </div>
);

export const ScienceCampus: React.FC<ScienceCampusProps> = ({
  onEnterExisting3DLabs,
  onEnterIntermediateLabs,
  existingExperimentCount,
  intermediateBoardCount,
  intermediateExperimentCount,
}) => {
  return (
    <div className="relative w-full h-full overflow-y-auto overflow-x-hidden bg-[#FAF9F5] flex flex-col justify-between">
      {/* Subtle Pastel Mint Leaf Accents on Sides */}
      <div className="pointer-events-none absolute top-12 -left-16 w-48 h-48 rounded-full bg-emerald-100/50 blur-2xl" />
      <div className="pointer-events-none absolute top-20 -right-16 w-56 h-56 rounded-full bg-emerald-100/50 blur-2xl" />

      <div className="relative max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-6 sm:pt-8 pb-6 flex-1 flex flex-col justify-center">
        {/* Clean Header */}
        <div className="text-center max-w-2xl mx-auto mb-6 sm:mb-8">
          <div className="inline-flex items-center justify-center gap-2.5">
            <FlaskConical className="w-7 h-7 sm:w-8 sm:h-8 text-emerald-600" />
            <h1 className="text-2xl sm:text-4xl font-display font-extrabold text-[#132F2B] tracking-tight">
              Science Learning Labs
            </h1>
          </div>
          <div className="mt-2 flex items-center justify-center gap-3">
            <span className="hidden sm:block h-px w-16 bg-emerald-600/35" />
            <p className="text-xs sm:text-sm font-semibold text-slate-600 tracking-wide">
              Explore • Experiment • Learn • Practice
            </p>
            <span className="hidden sm:block h-px w-16 bg-emerald-600/35" />
          </div>
        </div>

        {/* Two Arched Wooden Door Entrances + Side Plants */}
        <div className="flex items-end justify-center gap-6 lg:gap-8">
          <PottedPlant />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8 items-end justify-items-center w-full max-w-[800px]">
            <DiscoveryLabEntrance
              existingExperimentCount={existingExperimentCount}
              onEnter={onEnterExisting3DLabs}
            />
            <IntermediateLabEntrance
              intermediateBoardCount={intermediateBoardCount}
              intermediateExperimentCount={intermediateExperimentCount}
              onEnter={onEnterIntermediateLabs}
            />
          </div>
          <PottedPlant />
        </div>

        {/* Bottom Feature Strip */}
        <ScienceFeatureStrip />
      </div>
    </div>
  );
};
