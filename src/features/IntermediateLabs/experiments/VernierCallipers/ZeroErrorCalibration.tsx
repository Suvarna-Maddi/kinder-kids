// experiments/VernierCallipers/ZeroErrorCalibration.tsx
// Interactive Zero Error Calibration module (None / Positive / Negative).
// Lets students close the jaws to 0, inspect the magnified Vernier scale,
// and actively practice identifying zero error type and zero correction.

import React, { useState } from "react";
import { Target, CheckCircle2, AlertCircle, RotateCcw, HelpCircle } from "lucide-react";
import {
  ZERO_ERROR_PRESETS,
  ZeroErrorPresetId,
  VernierInstrumentConfig,
  VernierReadingBreakdown,
  formatSignedCm,
} from "./vernierEngine";

interface ZeroErrorCalibrationProps {
  selectedPresetId: ZeroErrorPresetId;
  onSelectPreset: (id: ZeroErrorPresetId) => void;
  config: VernierInstrumentConfig;
  reading: VernierReadingBreakdown;
  jawOpeningMm: number;
  hasSpecimen: boolean;
  onCloseJawsForCalibration: () => void;
  onCalibrationPracticed: () => void;
}

export const ZeroErrorCalibration: React.FC<ZeroErrorCalibrationProps> = ({
  selectedPresetId,
  onSelectPreset,
  config,
  reading,
  jawOpeningMm,
  hasSpecimen,
  onCloseJawsForCalibration,
  onCalibrationPracticed,
}) => {
  const [guessType, setGuessType] = useState<"none" | "positive" | "negative" | "">("");
  const [guessCorrectionStr, setGuessCorrectionStr] = useState("");
  const [feedback, setFeedback] = useState<{ passed: boolean; message: string } | null>(null);

  const activePreset = ZERO_ERROR_PRESETS.find((p) => p.id === selectedPresetId) || ZERO_ERROR_PRESETS[0];
  const isJawsClosed = !hasSpecimen && jawOpeningMm <= 0.001;

  const handleCheckZeroError = (e: React.FormEvent) => {
    e.preventDefault();
    const enteredCorr = parseFloat(guessCorrectionStr);
    const typeCorrect = guessType === activePreset.type;
    const valCorrect =
      !Number.isNaN(enteredCorr) &&
      Math.abs(enteredCorr - reading.zeroCorrectionCm) <= Math.max(reading.leastCountCm * 0.3, 0.001);

    if (typeCorrect && valCorrect) {
      setFeedback({
        passed: true,
        message: `Correct! Zero Error = ${formatSignedCm(
          reading.zeroErrorCm,
          reading.leastCountCm
        )} cm ⇒ Zero Correction = ${formatSignedCm(
          reading.zeroCorrectionCm,
          reading.leastCountCm
        )} cm. Every observed reading will have ${formatSignedCm(
          reading.zeroCorrectionCm,
          reading.leastCountCm
        )} cm added to yield the true reading.`,
      });
      onCalibrationPracticed();
    } else {
      const hintParts: string[] = [];
      if (!typeCorrect) {
        hintParts.push(
          activePreset.type === "none"
            ? "Vernier 0 aligns directly with Main Scale 0 → No Zero Error."
            : activePreset.type === "positive"
            ? "Vernier 0 lies to the RIGHT of Main Scale 0 → Positive Zero Error."
            : "Vernier 0 lies to the LEFT of Main Scale 0 → Negative Zero Error."
        );
      }
      if (!valCorrect) {
        hintParts.push(
          activePreset.type === "negative"
            ? `Check the coinciding Vernier division (#${reading.zeroCoincidingDiv}): Negative Zero Error = −(${config.vernierDivisions} − ${reading.zeroCoincidingDiv}) × ${reading.leastCountCm} cm = ${formatSignedCm(
                reading.zeroErrorCm,
                reading.leastCountCm
              )} cm, so Zero Correction has the OPPOSITE sign (${formatSignedCm(
                reading.zeroCorrectionCm,
                reading.leastCountCm
              )} cm).`
            : `Zero Error = ${formatSignedCm(
                reading.zeroErrorCm,
                reading.leastCountCm
              )} cm, so Zero Correction = −(Zero Error) = ${formatSignedCm(
                reading.zeroCorrectionCm,
                reading.leastCountCm
              )} cm.`
        );
      }
      setFeedback({
        passed: false,
        message: hintParts.join(" "),
      });
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-2xs p-4 space-y-3.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Target className="w-4 h-4 text-amber-600" />
          <h3 className="text-sm font-black text-slate-900">
            Zero Error Calibration & Sign Practice
          </h3>
        </div>

        <button
          type="button"
          onClick={onCloseJawsForCalibration}
          className={`px-3 py-1.5 rounded-xl text-xs font-black cursor-pointer transition-colors flex items-center gap-1.5 ${
            isJawsClosed
              ? "bg-emerald-100 text-emerald-800 border border-emerald-300"
              : "bg-amber-500 hover:bg-amber-600 text-white"
          }`}
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>{isJawsClosed ? "Jaws Closed at 0.00 cm ✓" : "Close Jaws to Inspect Zero"}</span>
        </button>
      </div>

      {/* Zero Error Scenario Selector */}
      <div className="flex flex-wrap gap-1.5">
        {ZERO_ERROR_PRESETS.map((preset) => {
          const active = preset.id === selectedPresetId;
          return (
            <button
              key={preset.id}
              type="button"
              onClick={() => {
                onSelectPreset(preset.id);
                setFeedback(null);
                setGuessType("");
                setGuessCorrectionStr("");
              }}
              className={`px-2.5 py-1.5 rounded-xl text-[11px] font-bold border cursor-pointer transition-all ${
                active
                  ? "bg-slate-900 text-white border-slate-900"
                  : "bg-slate-50 hover:bg-slate-100 text-slate-700 border-slate-200"
              }`}
            >
              {preset.label}
            </button>
          );
        })}
      </div>

      {/* Interactive Student Zero Error Identification Practice */}
      <form
        onSubmit={handleCheckZeroError}
        className="p-3 rounded-xl bg-amber-50/60 border border-amber-200/80 space-y-2.5"
      >
        <div className="flex items-start gap-2 text-xs text-amber-950">
          <HelpCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
          <div>
            <strong>Calibration Check:</strong>{" "}
            {isJawsClosed
              ? "Inspect the Magnified Vernier Scale Reader above while jaws are closed at 0. Identify the zero error type and enter the exact Zero Correction (with sign, in cm)."
              : 'Click "Close Jaws to Inspect Zero" above, then inspect the Vernier zero relative to Main Scale zero.'}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
          <select
            value={guessType}
            onChange={(e) => setGuessType(e.target.value as "none" | "positive" | "negative" | "")}
            className="px-3 py-2 rounded-xl bg-white border border-amber-200 text-xs font-bold text-slate-800"
            aria-label="Select identified zero error type"
          >
            <option value="">1. Choose Zero Error Type...</option>
            <option value="none">No Zero Error (Zeroes Coincide)</option>
            <option value="positive">Positive Zero Error (VS 0 Right of MS 0)</option>
            <option value="negative">Negative Zero Error (VS 0 Left of MS 0)</option>
          </select>

          <input
            type="number"
            step="0.001"
            value={guessCorrectionStr}
            onChange={(e) => setGuessCorrectionStr(e.target.value)}
            placeholder="2. Zero Correction (cm), e.g. -0.03"
            className="px-3 py-2 rounded-xl bg-white border border-amber-200 text-xs font-mono font-bold text-slate-800"
            aria-label="Enter zero correction in centimeters"
          />

          <button
            type="submit"
            className="px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-black cursor-pointer transition-colors"
          >
            Verify Zero Correction
          </button>
        </div>

        {feedback && (
          <div
            className={`p-2.5 rounded-xl text-xs font-semibold flex items-start gap-2 ${
              feedback.passed
                ? "bg-emerald-100 text-emerald-900 border border-emerald-300"
                : "bg-rose-50 text-rose-900 border border-rose-200"
            }`}
          >
            {feedback.passed ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
            ) : (
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
            )}
            <span>{feedback.message}</span>
          </div>
        )}
      </form>
    </div>
  );
};
