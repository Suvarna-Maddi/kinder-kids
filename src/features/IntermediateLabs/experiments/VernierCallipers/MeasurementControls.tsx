// experiments/VernierCallipers/MeasurementControls.tsx
// Interactive physical instrument controls: Mode selector (External/Internal/Depth),
// Specimen & Dimension selector, Orientation switcher, Jaw slide & fine LC micro-steps,
// Locking screw (S), Reset, and Configurable Vernier Instrument selector.

import React from "react";
import {
  Lock,
  Unlock,
  RotateCcw,
  Sliders,
  Box,
  CircleDot,
  ArrowDownToLine,
  Minus,
  Plus,
  CheckCircle2,
  Settings2,
} from "lucide-react";
import {
  DimensionKey,
  LAB_SPECIMENS,
  MeasurementMode,
  SpecimenId,
  VERNIER_INSTRUMENT_PRESETS,
  VernierInstrumentConfig,
  formatCm,
} from "./vernierEngine";

interface MeasurementControlsProps {
  mode: MeasurementMode;
  onChangeMode: (mode: MeasurementMode) => void;
  specimenId: SpecimenId | null;
  onChangeSpecimen: (id: SpecimenId | null) => void;
  dimensionKey: DimensionKey;
  onChangeDimension: (dim: DimensionKey) => void;
  orientationIndex: number;
  onChangeOrientation: (idx: number) => void;
  jawOpeningMm: number;
  onSetJawOpeningMm: (mm: number) => void;
  targetMm: number | null;
  isInContact: boolean;
  isLocked: boolean;
  onToggleLock: () => void;
  onResetJaws: () => void;
  config: VernierInstrumentConfig;
  onChangeConfig: (cfg: VernierInstrumentConfig) => void;
  leastCountMm: number;
  leastCountCm: number;
  isIndependentMode: boolean;
  onRecordFromCaliper?: () => void;
}

export const MeasurementControls: React.FC<MeasurementControlsProps> = ({
  mode,
  onChangeMode,
  specimenId,
  onChangeSpecimen,
  dimensionKey,
  onChangeDimension,
  orientationIndex,
  onChangeOrientation,
  jawOpeningMm,
  onSetJawOpeningMm,
  targetMm,
  isInContact,
  isLocked,
  onToggleLock,
  onResetJaws,
  config,
  onChangeConfig,
  leastCountMm,
  leastCountCm,
  isIndependentMode,
  onRecordFromCaliper,
}) => {
  const modeSpecimens = LAB_SPECIMENS.filter((s) => s.supportedModes.includes(mode));
  const activeSpecimen = LAB_SPECIMENS.find((s) => s.id === specimenId) || null;

  // Enforce realistic physical collision stop:
  // - External: jaw cannot close smaller than the placed object (min = targetMm)
  // - Internal: jaws expand inside the vessel and stop at the inner wall (max = targetMm)
  // - Depth: depth rod extends down and stops upon hitting inner floor (max = targetMm)
  const applyPhysicalClamp = (desiredMm: number): number => {
    let clamped = Math.max(0, Math.min(config.maxRangeMm, desiredMm));
    if (specimenId && targetMm !== null) {
      if (mode === "external") {
        clamped = Math.max(targetMm, clamped);
      } else {
        clamped = Math.min(targetMm, clamped);
      }
    }
    // Snap to nearest LC step
    return Math.round(clamped / leastCountMm) * leastCountMm;
  };

  const stepJaw = (deltaSteps: number) => {
    if (isLocked) return;
    onSetJawOpeningMm(applyPhysicalClamp(jawOpeningMm + deltaSteps * leastCountMm));
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-2xs p-4 space-y-4">
      {/* Row 1: Measurement Mode Selector */}
      <div>
        <div className="text-[11px] font-black uppercase tracking-wider text-slate-400 mb-2">
          1. Select Measurement Mode
        </div>
        <div className="grid grid-cols-3 gap-2">
          {(
            [
              { id: "external", label: "External Jaws", sub: "Jaws A & B", icon: Box },
              { id: "internal", label: "Internal Jaws", sub: "Jaws C & D", icon: CircleDot },
              { id: "depth", label: "Depth Rod", sub: "Strip N", icon: ArrowDownToLine },
            ] as const
          ).map((item) => {
            const Icon = item.icon;
            const active = mode === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onChangeMode(item.id)}
                className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                  active
                    ? "bg-blue-600 text-white border-blue-600 shadow-xs"
                    : "bg-slate-50 hover:bg-slate-100 text-slate-700 border-slate-200"
                }`}
              >
                <div className="flex items-center gap-1.5">
                  <Icon className="w-3.5 h-3.5 shrink-0" />
                  <span className="text-xs font-black truncate">{item.label}</span>
                </div>
                <div
                  className={`text-[10px] font-semibold mt-0.5 ${
                    active ? "text-blue-100" : "text-slate-500"
                  }`}
                >
                  {item.sub}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Row 2: Specimen Selection & Block Dimension / Orientation */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[11px] font-black uppercase tracking-wider text-slate-400">
            2. Place Test Object
          </span>
          <button
            type="button"
            onClick={() => onChangeSpecimen(null)}
            className={`px-2 py-0.5 rounded-lg text-[11px] font-bold cursor-pointer transition-colors ${
              specimenId === null
                ? "bg-slate-900 text-white"
                : "bg-slate-100 hover:bg-slate-200 text-slate-600"
            }`}
          >
            Empty Jaws (Zero Check)
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
          {modeSpecimens.map((spec) => {
            const active = specimenId === spec.id;
            return (
              <button
                key={spec.id}
                type="button"
                onClick={() => onChangeSpecimen(spec.id)}
                className={`p-2.5 rounded-xl border text-left cursor-pointer transition-all ${
                  active
                    ? "bg-emerald-50 border-emerald-500 ring-1 ring-emerald-500/40"
                    : "bg-white hover:bg-slate-50 border-slate-200"
                }`}
              >
                <div className="flex items-center gap-2">
                  <span
                    className="w-3.5 h-3.5 rounded-full border border-black/15 shrink-0"
                    style={{ backgroundColor: spec.colorHex }}
                  />
                  <span className="text-xs font-black text-slate-800 truncate">
                    {spec.shortName}
                  </span>
                </div>
                <div className="text-[10px] text-slate-500 mt-0.5 truncate">{spec.material}</div>
              </button>
            );
          })}
        </div>

        {/* Rectangular Block Axis Selector (Length / Breadth / Height) */}
        {activeSpecimen?.id === "rect_block" && mode === "external" && (
          <div className="flex flex-wrap items-center gap-1.5 pt-1">
            <span className="text-[11px] font-bold text-slate-500 mr-1">Block Dimension:</span>
            {(
              [
                { key: "length", label: "Length (l)" },
                { key: "breadth", label: "Breadth (b)" },
                { key: "height", label: "Height (h)" },
              ] as const
            ).map((d) => (
              <button
                key={d.key}
                type="button"
                onClick={() => onChangeDimension(d.key)}
                className={`px-2.5 py-1 rounded-lg text-xs font-bold cursor-pointer transition-colors ${
                  dimensionKey === d.key
                    ? "bg-indigo-600 text-white"
                    : "bg-slate-100 hover:bg-slate-200 text-slate-700"
                }`}
              >
                {d.label}
              </button>
            ))}
          </div>
        )}

        {/* Specimen Orientation Position (for 3 Repeated Readings!) */}
        {activeSpecimen && (
          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
            <div className="flex items-center gap-1.5">
              <span className="text-[11px] font-bold text-slate-500">Trial Position:</span>
              {[0, 1, 2].map((idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => onChangeOrientation(idx)}
                  className={`px-2 py-0.5 rounded-lg text-[11px] font-bold cursor-pointer transition-colors ${
                    orientationIndex === idx
                      ? "bg-slate-900 text-white"
                      : "bg-slate-100 hover:bg-slate-200 text-slate-600"
                  }`}
                >
                  Pos {idx + 1} ({idx * 60}°)
                </button>
              ))}
            </div>
            {activeSpecimen.massGrams && (
              <span className="text-[11px] font-bold text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded-md border border-indigo-200">
                Known Mass m = {activeSpecimen.massGrams} g
              </span>
            )}
          </div>
        )}
      </div>

      {/* Row 3: Sliding Jaw Control + Fine Micro-Step + Lock Screw */}
      <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            <Sliders className="w-4 h-4 text-blue-600" />
            <span className="text-xs font-black text-slate-800">
              Slide Movable Jaw (Thumb Knob P)
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            {isInContact && (
              <span className="text-[11px] font-black text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-md flex items-center gap-1">
                <CheckCircle2 className="w-3 h-3" />
                Object Contacted
              </span>
            )}
            {!isIndependentMode && (
              <span className="text-xs font-mono font-bold text-slate-700 bg-white px-2 py-0.5 rounded-md border border-slate-200">
                Gap: {formatCm(jawOpeningMm / 10, leastCountCm)} cm
              </span>
            )}
          </div>
        </div>

        {/* Continuous Range Slider */}
        <input
          type="range"
          min={0}
          max={config.maxRangeMm}
          step={leastCountMm}
          value={jawOpeningMm}
          disabled={isLocked}
          onChange={(e) => onSetJawOpeningMm(applyPhysicalClamp(parseFloat(e.target.value)))}
          className="w-full accent-blue-600 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
          aria-label="Vernier Callipers jaw opening slider"
        />

        {/* Fine Step Buttons & Action Controls */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1">
            <button
              type="button"
              disabled={isLocked}
              onClick={() => stepJaw(-10)}
              className="px-2 py-1 rounded-lg bg-white hover:bg-slate-100 border border-slate-300 text-[11px] font-bold text-slate-700 disabled:opacity-40 cursor-pointer"
              title="Close by 1 mm"
            >
              −1 mm
            </button>
            <button
              type="button"
              disabled={isLocked}
              onClick={() => stepJaw(-1)}
              className="px-2 py-1 rounded-lg bg-white hover:bg-slate-100 border border-slate-300 text-[11px] font-bold text-slate-700 flex items-center gap-0.5 disabled:opacity-40 cursor-pointer"
              title="Fine decrease by 1 Least Count"
            >
              <Minus className="w-3 h-3" />
              <span>1 LC</span>
            </button>
            <button
              type="button"
              disabled={isLocked}
              onClick={() => stepJaw(1)}
              className="px-2 py-1 rounded-lg bg-white hover:bg-slate-100 border border-slate-300 text-[11px] font-bold text-slate-700 flex items-center gap-0.5 disabled:opacity-40 cursor-pointer"
              title="Fine increase by 1 Least Count"
            >
              <Plus className="w-3 h-3" />
              <span>1 LC</span>
            </button>
            <button
              type="button"
              disabled={isLocked}
              onClick={() => stepJaw(10)}
              className="px-2 py-1 rounded-lg bg-white hover:bg-slate-100 border border-slate-300 text-[11px] font-bold text-slate-700 disabled:opacity-40 cursor-pointer"
              title="Open by 1 mm"
            >
              +1 mm
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {specimenId && targetMm !== null && !isLocked && (
              <button
                type="button"
                onClick={() => onSetJawOpeningMm(targetMm)}
                className="px-2.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-black cursor-pointer transition-colors"
              >
                {mode === "external"
                  ? "Grip Object Gently"
                  : mode === "internal"
                  ? "Touch Inner Wall"
                  : "Touch Bottom"}
              </button>
            )}

            <button
              type="button"
              onClick={onToggleLock}
              className={`px-2.5 py-1.5 rounded-lg text-[11px] font-black flex items-center gap-1 cursor-pointer transition-colors ${
                isLocked
                  ? "bg-amber-500 hover:bg-amber-600 text-white"
                  : "bg-slate-900 hover:bg-slate-800 text-white"
              }`}
            >
              {isLocked ? <Lock className="w-3.5 h-3.5" /> : <Unlock className="w-3.5 h-3.5" />}
              <span>{isLocked ? "Unlock Screw S" : "Lock Screw S"}</span>
            </button>

            <button
              type="button"
              onClick={onResetJaws}
              className="px-2.5 py-1.5 rounded-lg bg-white hover:bg-slate-100 border border-slate-300 text-slate-700 text-[11px] font-bold flex items-center gap-1 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset</span>
            </button>
          </div>
        </div>

        {/* Guided quick record CTA when specimen contacted */}
        {!isIndependentMode && onRecordFromCaliper && specimenId && isInContact && (
          <div className="pt-1 flex justify-end">
            <button
              type="button"
              onClick={onRecordFromCaliper}
              className="w-full sm:w-auto px-4 py-2 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white text-xs font-black shadow-xs cursor-pointer transition-all"
            >
              + Record Current Reading into Observation Table
            </button>
          </div>
        )}
      </div>

      {/* Row 4: Configurable Instrument Least Count Preset */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pt-1 border-t border-slate-100">
        <div className="flex items-center gap-1.5 text-xs font-bold text-slate-600">
          <Settings2 className="w-4 h-4 text-slate-400" />
          <span>Instrument Precision (Configurable LC):</span>
        </div>
        <select
          value={config.id}
          onChange={(e) => {
            const found = VERNIER_INSTRUMENT_PRESETS.find((p) => p.id === e.target.value);
            if (found) onChangeConfig(found);
          }}
          className="px-3 py-1.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-400"
          aria-label="Select Vernier instrument least count configuration"
        >
          {VERNIER_INSTRUMENT_PRESETS.map((preset) => (
            <option key={preset.id} value={preset.id}>
              {preset.label}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
};
