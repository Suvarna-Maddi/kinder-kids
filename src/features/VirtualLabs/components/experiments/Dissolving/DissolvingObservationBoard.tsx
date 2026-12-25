import React from "react";
import { LanguageCode } from "../../../types";
import { SoluteType, ActivityMode, getSubstanceInfo, getSaturationLimit } from "./DissolvingEngine";
import { DISSOLVING_THEME } from "./DissolvingTheme";
import { CheckCircle2, AlertTriangle, Sparkles, Thermometer, Droplets, RotateCcw } from "lucide-react";
import { sounds } from "../../../utils/soundEffects";

interface DissolvingObservationBoardProps {
  activity: ActivityMode;
  solute: SoluteType;
  temperatureC: number;
  isStirring: boolean;
  dissolutionProgress: number;
  scoopsAdded: number;
  isSaturated: boolean;
  lang: LanguageCode;
  onSelectActivity: (act: ActivityMode) => void;
  onSetTemperature: (temp: number) => void;
  onSelectSolute: (s: SoluteType) => void;
  onResetBeaker: () => void;
}

export const DissolvingObservationBoard: React.FC<DissolvingObservationBoardProps> = ({
  activity,
  solute,
  temperatureC,
  isStirring,
  dissolutionProgress,
  scoopsAdded,
  isSaturated,
  lang,
  onSelectActivity,
  onSetTemperature,
  onSelectSolute,
  onResetBeaker,
}) => {
  const info = getSubstanceInfo(solute);
  const saturationLimit = getSaturationLimit(solute, temperatureC);
  const totalGramsAdded = scoopsAdded * 5;

  const activities: Array<{ id: ActivityMode; label: { en: string; te: string; hi: string }; icon: string }> = [
    { id: "salt", label: { en: "1. Salt & Water", te: "1. ఉప్పు & నీరు", hi: "1. नमक और पानी" }, icon: "🧂" },
    { id: "sugar", label: { en: "2. Sugar & Water", te: "2. చక్కెర & నీరు", hi: "2. चीनी और पानी" }, icon: "🍬" },
    { id: "stirring", label: { en: "3. Stirring Test", te: "3. కలపడం పరీక్ష", hi: "3. हिलाने का परीक्षण" }, icon: "🌀" },
    { id: "temperature", label: { en: "4. Temperature Test", te: "4. ఉష్ణోగ్రత పరీక్ష", hi: "4. तापमान परीक्षण" }, icon: "🌡️" },
    { id: "saturation", label: { en: "5. Saturation Limit", te: "5. సంతృప్త స్థానం", hi: "5. संतृप्ति सीमा" }, icon: "⚖️" },
  ];

  return (
    <div className="bg-white/95 backdrop-blur-md p-3.5 sm:p-4 rounded-3xl border border-slate-200/90 shadow-2xs flex flex-col gap-3">
      {/* Activity Navigation Tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 border-b border-slate-100">
        {activities.map((act) => {
          const isActive = activity === act.id;
          return (
            <button
              key={act.id}
              onClick={() => {
                sounds.playPop();
                onSelectActivity(act.id);
              }}
              className={`px-3 py-1.5 rounded-xl text-xs font-black shrink-0 transition-all cursor-pointer flex items-center gap-1.5 ${
                isActive
                  ? "bg-blue-600 text-white shadow-xs shadow-blue-200 scale-102"
                  : "bg-slate-50 hover:bg-slate-100 text-slate-700 border border-slate-200/70"
              }`}
            >
              <span>{act.icon}</span>
              <span>{act.label[lang] || act.label.en}</span>
            </button>
          );
        })}
      </div>

      {/* Observation Dashboard Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs">
        {/* Solute & Solvent */}
        <div className="bg-slate-50 p-2.5 rounded-2xl border border-slate-200/80 flex flex-col gap-1">
          <span className="text-[10px] font-black uppercase text-slate-400">Solute (Dissolves)</span>
          <div className="flex items-center gap-1.5">
            <button
              onClick={() => {
                sounds.playPop();
                onSelectSolute("salt");
              }}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-black cursor-pointer transition-all ${
                solute === "salt"
                  ? "bg-blue-600 text-white shadow-xs"
                  : "bg-white text-slate-700 border border-slate-200"
              }`}
            >
              Salt (NaCl)
            </button>
            <button
              onClick={() => {
                sounds.playPop();
                onSelectSolute("sugar");
              }}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-black cursor-pointer transition-all ${
                solute === "sugar"
                  ? "bg-pink-600 text-white shadow-xs"
                  : "bg-white text-slate-700 border border-slate-200"
              }`}
            >
              Sugar (Sucrose)
            </button>
          </div>
        </div>

        {/* Amount Added & Mass */}
        <div className="bg-slate-50 p-2.5 rounded-2xl border border-slate-200/80 flex flex-col gap-1">
          <span className="text-[10px] font-black uppercase text-slate-400">Solute Mass Added</span>
          <span className="text-xs font-black text-slate-800 font-mono">
            {scoopsAdded} scoops ({totalGramsAdded}g)
          </span>
          <span className="text-[10px] font-semibold text-slate-500">Max limit: ~{saturationLimit}g</span>
        </div>

        {/* Temperature Controller */}
        <div className="bg-slate-50 p-2.5 rounded-2xl border border-slate-200/80 flex flex-col gap-1">
          <span className="text-[10px] font-black uppercase text-slate-400">Water Temperature</span>
          <div className="flex items-center gap-1">
            {[
              { val: 10, label: "10°C (Cold)", badgeColor: DISSOLVING_THEME.tempCold.hex },
              { val: 25, label: "25°C (Room)", badgeColor: DISSOLVING_THEME.tempRoom.hex },
              { val: 50, label: "50°C (Warm)", badgeColor: DISSOLVING_THEME.tempWarm.hex },
            ].map((t) => (
              <button
                key={t.val}
                onClick={() => {
                  sounds.playPop();
                  onSetTemperature(t.val);
                }}
                className={`px-2 py-1 rounded-lg text-[10px] font-black cursor-pointer transition-all ${
                  temperatureC === t.val
                    ? "bg-amber-500 text-white shadow-xs scale-105"
                    : "bg-white text-slate-700 border border-slate-200 hover:bg-slate-50"
                }`}
              >
                {t.val}°C
              </button>
            ))}
          </div>
        </div>

        {/* Dissolution Progress */}
        <div className="bg-slate-50 p-2.5 rounded-2xl border border-slate-200/80 flex flex-col gap-1 justify-between">
          <div className="flex items-center justify-between text-[10px] font-black uppercase text-slate-400">
            <span>Dissolution Rate</span>
            <span className="font-mono text-slate-700">{Math.round(dissolutionProgress)}%</span>
          </div>
          <div className="w-full h-2.5 bg-slate-200 rounded-full overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-300 ${
                isSaturated ? "bg-amber-500" : "bg-emerald-500"
              }`}
              style={{ width: `${dissolutionProgress}%` }}
            />
          </div>
        </div>
      </div>

      {/* Saturation Warning Banner or Microscopic Particle Insight */}
      {isSaturated ? (
        <div className="bg-amber-50 border border-amber-300 p-2.5 rounded-2xl flex items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
            <span className="font-bold text-amber-900">
              Saturated Solution Reached! Water cannot dissolve any more {solute}. Undissolved crystals accumulate at the bottom.
            </span>
          </div>
          <button
            onClick={() => {
              sounds.playPop();
              onResetBeaker();
            }}
            className="px-2.5 py-1 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-black cursor-pointer shrink-0"
          >
            Clear Beaker
          </button>
        </div>
      ) : (
        <div className="bg-blue-50/80 border border-blue-200/80 p-2.5 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
          <div className="flex items-start sm:items-center gap-2 min-w-0">
            <Sparkles className="w-4 h-4 text-blue-600 shrink-0 mt-0.5 sm:mt-0" />
            <span className="font-semibold text-blue-900 leading-snug break-words">
              {info.microscopicDescription[lang] || info.microscopicDescription.en}
            </span>
          </div>
          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-white text-blue-700 border border-blue-200 shrink-0 self-start sm:self-auto">
            {info.particleType === "ions" ? "Na+ & Cl- Ions" : "C12H22O11 Sucrose"}
          </span>
        </div>
      )}
    </div>
  );
};
