// experiments/VernierCallipers/GuidedAndIndependentPanels.tsx
// Dual Pedagogical Panels:
// 1) Guided Learning Mode (12 interactive NCERT steps with live apparatus highlighting & action checks)
// 2) Independent Practice Mode (unassisted manual reading entry with strict scientific validation)

import React, { useState } from "react";
import {
  Compass,
  CheckCircle2,
  AlertTriangle,
  ChevronRight,
  ChevronLeft,
  Award,
  Sparkles,
  ClipboardCheck,
  RotateCcw,
} from "lucide-react";
import {
  CaliperPartId,
  MeasurementMode,
  ReadingValidationResult,
  SpecimenId,
  VernierReadingBreakdown,
  formatCm,
  formatSignedCm,
  validateStudentReading,
} from "./vernierEngine";
import { CALIPER_PARTS_GUIDE } from "./vernierContent";

interface GuidedModePanelProps {
  mode: MeasurementMode;
  specimenId: SpecimenId | null;
  jawOpeningMm: number;
  isInContact: boolean;
  isLocked: boolean;
  zeroErrorPracticed: boolean;
  observationsCount: number;
  highlightedPart: CaliperPartId | null;
  onHighlightPart: (part: CaliperPartId | null) => void;
  onJumpToObservations: () => void;
  onJumpToCalculations: () => void;
  onGuidedCompleted: () => void;
  guidedCompleted: boolean;
}

interface GuidedStepDef {
  step: number;
  title: string;
  instruction: string;
  highlight?: CaliperPartId;
  checkDone: () => boolean;
  hint: string;
}

export const GuidedModePanel: React.FC<GuidedModePanelProps> = ({
  specimenId,
  jawOpeningMm,
  isInContact,
  isLocked,
  zeroErrorPracticed,
  observationsCount,
  onHighlightPart,
  onJumpToObservations,
  onJumpToCalculations,
  onGuidedCompleted,
  guidedCompleted,
}) => {
  const [stepIdx, setStepIdx] = useState(0);
  const [inspectedParts, setInspectedParts] = useState<Set<CaliperPartId>>(new Set());
  const [lcVerified, setLcVerified] = useState(false);

  const steps: GuidedStepDef[] = [
    {
      step: 1,
      title: "Inspect the Main Scale & Vernier Scale",
      instruction:
        "Click on Main Scale (MS) and Vernier Scale (VS) below to highlight them in the 3D apparatus.",
      highlight: "main_scale",
      checkDone: () => inspectedParts.has("main_scale") && inspectedParts.has("vernier_scale"),
      hint: "Click both 'Main Scale' and 'Vernier Scale' pills below to inspect them in 3D.",
    },
    {
      step: 2,
      title: "Inspect External Jaws, Internal Jaws & Depth Rod",
      instruction:
        "Explore Lower External Jaws (A, B), Upper Internal Jaws (C, D), and Metallic Depth Rod (N) in 3D.",
      highlight: "external_jaws",
      checkDone: () =>
        inspectedParts.has("external_jaws") &&
        inspectedParts.has("internal_jaws") &&
        inspectedParts.has("depth_rod"),
      hint: "Click External Jaws, Internal Jaws, and Depth Rod below.",
    },
    {
      step: 3,
      title: "Determine the Least Count (Vernier Constant)",
      instruction:
        "Verify that 1 MSD = 1 mm (0.1 cm) and N = 10 VSD = 9 MSD, yielding LC = 1 MSD / N = 0.01 cm.",
      highlight: "vernier_scale",
      checkDone: () => lcVerified,
      hint: "Click 'Confirm LC = 0.01 cm' below after verifying the formula.",
    },
    {
      step: 4,
      title: "Close Jaws & Check Zero Error",
      instruction:
        "Use the Zero Error Calibration card to close the jaws completely to 0.00 cm and verify the zero error & zero correction.",
      highlight: "vernier_scale",
      checkDone: () => zeroErrorPracticed || (!specimenId && jawOpeningMm <= 0.001),
      hint: "Click 'Close Jaws to Inspect Zero' and verify a zero error scenario in the Zero Error card.",
    },
    {
      step: 5,
      title: "Select a Test Object",
      instruction:
        "Place the Brass Pendulum Bob, Metal Cylinder, Rectangular Block, or Glass Beaker into the apparatus.",
      highlight: "external_jaws",
      checkDone: () => specimenId !== null,
      hint: "Choose any test object under '2. Place Test Object'.",
    },
    {
      step: 6,
      title: "Position Movable Jaw Gently on Object",
      instruction:
        "Slide Thumb Knob P until the jaws (or depth rod) make gentle contact with the specimen without undue pressure.",
      highlight: "thumb_knob",
      checkDone: () => specimenId !== null && isInContact,
      hint: "Slide the jaw control or click 'Grip Object Gently / Touch Inner Wall / Touch Bottom'.",
    },
    {
      step: 7,
      title: "Clamp Using Locking Screw (S)",
      instruction:
        "Lock Screw S so the Vernier carriage remains fixed while you inspect the magnified scale.",
      highlight: "locking_screw",
      checkDone: () => isLocked,
      hint: "Click 'Lock Screw S' in the measurement controls.",
    },
    {
      step: 8,
      title: "Read Main Scale Reading (MSR)",
      instruction:
        "Inspect the Magnified Vernier Scale Reader above and locate the Main Scale mark immediately to the LEFT of Vernier zero.",
      highlight: "main_scale",
      checkDone: () => specimenId !== null && isInContact,
      hint: "Look at the blue dashed 'MSR' line in the zoomed SVG reader.",
    },
    {
      step: 9,
      title: "Identify Coinciding Vernier Division (VSR)",
      instruction:
        "Scan left-to-right across the Vernier window to locate the single Vernier mark aligned vertically with a Main Scale mark, then multiply by LC.",
      highlight: "vernier_scale",
      checkDone: () => specimenId !== null && isInContact,
      hint: "Look at the emerald alignment laser ('Aligns: Div #n') in the zoomed reader.",
    },
    {
      step: 10,
      title: "Apply Zero Correction",
      instruction:
        "Compute Corrected Reading = Observed Reading + Zero Correction (= Observed − Zero Error).",
      highlight: "vernier_scale",
      checkDone: () => specimenId !== null && isInContact,
      hint: "Confirm the amber Zero Correction pill and indigo Corrected Reading in the scale breakdown.",
    },
    {
      step: 11,
      title: "Record At Least 3 Repeated Readings",
      instruction:
        "Switch between Pos 1 (0°), Pos 2 (60°), and Pos 3 (120°) and record at least 3 trials into the Observation Table.",
      checkDone: () => observationsCount >= 3,
      hint: `Currently recorded: ${observationsCount}/3 trials. Click '+ Record Current Reading into Observation Table' after contacting the object at different positions.`,
    },
    {
      step: 12,
      title: "Compute Mean, Density / Volume & Review Result",
      instruction:
        "Open the Observations & Calculations sections to inspect the arithmetic mean, unit conversions (cm → m), and final board practical result!",
      checkDone: () => observationsCount >= 3,
      hint: "Record at least 3 trials, then click 'Finish Guided Lab' below.",
    },
  ];

  const current = steps[stepIdx];
  const isCurrentDone = current.checkDone();

  const handleSelectStep = (idx: number) => {
    setStepIdx(idx);
    onHighlightPart(steps[idx].highlight ?? null);
  };

  return (
    <div className="bg-gradient-to-br from-blue-50/90 to-indigo-50/70 rounded-2xl border border-blue-200 p-4 space-y-3">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Compass className="w-4 h-4 text-blue-600" />
          <h3 className="text-sm font-black text-blue-950">
            Guided Learning Mode — Step {current.step} of {steps.length}
          </h3>
        </div>
        {guidedCompleted && (
          <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 border border-emerald-300 text-emerald-800 text-[11px] font-black flex items-center gap-1">
            <Award className="w-3.5 h-3.5" />
            Guided Lab Completed
          </span>
        )}
      </div>

      {/* 12-Step Progress Bar */}
      <div className="grid grid-cols-12 gap-1">
        {steps.map((s, i) => {
          const done = s.checkDone();
          return (
            <button
              key={s.step}
              type="button"
              onClick={() => handleSelectStep(i)}
              title={`Step ${s.step}: ${s.title}`}
              className={`h-2 rounded-full transition-all cursor-pointer ${
                i === stepIdx
                  ? "bg-blue-600 ring-2 ring-blue-300"
                  : done
                  ? "bg-emerald-500"
                  : "bg-blue-200/80 hover:bg-blue-300"
              }`}
            />
          );
        })}
      </div>

      {/* Active Step Card */}
      <div className="bg-white rounded-xl border border-blue-200/80 p-3.5 space-y-2.5">
        <div className="flex items-start justify-between gap-2">
          <div>
            <div className="text-xs font-black text-slate-900">
              Step {current.step}: {current.title}
            </div>
            <p className="text-xs text-slate-600 mt-0.5 leading-relaxed">{current.instruction}</p>
          </div>
          {isCurrentDone && (
            <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
          )}
        </div>

        {/* Interactive Apparatus Inspector Pills on Steps 1 & 2 */}
        {(stepIdx === 0 || stepIdx === 1) && (
          <div className="flex flex-wrap gap-1.5 pt-1">
            {CALIPER_PARTS_GUIDE.map((part) => {
              const visited = inspectedParts.has(part.id);
              return (
                <button
                  key={part.id}
                  type="button"
                  onClick={() => {
                    onHighlightPart(part.id);
                    setInspectedParts((prev) => new Set(prev).add(part.id));
                  }}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border cursor-pointer transition-colors ${
                    visited
                      ? "bg-emerald-50 border-emerald-400 text-emerald-800"
                      : "bg-slate-50 hover:bg-blue-50 border-slate-200 text-slate-700"
                  }`}
                >
                  {part.name} ({part.code}) {visited ? "✓" : ""}
                </button>
              );
            })}
          </div>
        )}

        {/* LC Quick Verification Button on Step 3 */}
        {stepIdx === 2 && (
          <div className="flex flex-wrap items-center gap-2 pt-1">
            <span className="text-xs font-mono font-bold text-indigo-800 bg-indigo-50 px-2.5 py-1 rounded-lg border border-indigo-200">
              LC = 1 MSD − 1 VSD = 1 mm / 10 = 0.1 mm = 0.01 cm
            </span>
            <button
              type="button"
              onClick={() => setLcVerified(true)}
              className="px-3 py-1 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-black cursor-pointer"
            >
              {lcVerified ? "Least Count Confirmed ✓" : "Confirm LC = 0.01 cm"}
            </button>
          </div>
        )}

        {/* Step 12 Jump CTAs */}
        {stepIdx === 11 && (
          <div className="flex flex-wrap gap-2 pt-1">
            <button
              type="button"
              onClick={onJumpToObservations}
              className="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold cursor-pointer"
            >
              View Observation Tables
            </button>
            <button
              type="button"
              onClick={() => {
                onGuidedCompleted();
                onJumpToCalculations();
              }}
              className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black cursor-pointer"
            >
              Finish Guided Lab & View Calculations →
            </button>
          </div>
        )}

        {!isCurrentDone && (
          <div className="text-[11px] font-semibold text-blue-700 bg-blue-50 px-2.5 py-1.5 rounded-lg">
            Hint: {current.hint}
          </div>
        )}
      </div>

      {/* Step Navigation */}
      <div className="flex items-center justify-between gap-2">
        <button
          type="button"
          disabled={stepIdx === 0}
          onClick={() => handleSelectStep(stepIdx - 1)}
          className="px-3 py-1.5 rounded-xl bg-white hover:bg-slate-100 border border-blue-200 text-xs font-bold text-slate-700 disabled:opacity-40 flex items-center gap-1 cursor-pointer"
        >
          <ChevronLeft className="w-3.5 h-3.5" />
          <span>Prev Step</span>
        </button>

        <button
          type="button"
          onClick={() => onHighlightPart(null)}
          className="text-[11px] font-bold text-slate-500 hover:text-slate-700 cursor-pointer"
        >
          Clear 3D Highlight
        </button>

        {stepIdx < steps.length - 1 ? (
          <button
            type="button"
            onClick={() => handleSelectStep(stepIdx + 1)}
            className="px-3.5 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-black flex items-center gap-1 cursor-pointer"
          >
            <span>Next Step</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        ) : (
          <button
            type="button"
            onClick={onGuidedCompleted}
            className="px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black flex items-center gap-1 cursor-pointer"
          >
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>Mark Guided Done</span>
          </button>
        )}
      </div>
    </div>
  );
};

// =============================================================================
// INDEPENDENT PRACTICE MODE PANEL
// Strictly prevents auto-filling readings — validates student's manual inputs!
// =============================================================================

interface IndependentModePanelProps {
  reading: VernierReadingBreakdown;
  specimenSelected: boolean;
  isInContact: boolean;
  onValidatedRecord: (studentValues: {
    msrCm: number;
    coincidingDiv: number;
    vsrCm: number;
    observedCm: number;
    zeroCorrectionCm: number;
    correctedCm: number;
  }) => void;
}

export const IndependentModePanel: React.FC<IndependentModePanelProps> = ({
  reading,
  specimenSelected,
  isInContact,
  onValidatedRecord,
}) => {
  const [lcInput, setLcInput] = useState("");
  const [msrInput, setMsrInput] = useState("");
  const [coincidingInput, setCoincidingInput] = useState("");
  const [vsrInput, setVsrInput] = useState("");
  const [observedInput, setObservedInput] = useState("");
  const [zeroCorrInput, setZeroCorrInput] = useState("");
  const [correctedInput, setCorrectedInput] = useState("");
  const [validation, setValidation] = useState<ReadingValidationResult | null>(null);
  const [recordedBanner, setRecordedBanner] = useState(false);

  const handleResetForm = () => {
    setLcInput("");
    setMsrInput("");
    setCoincidingInput("");
    setVsrInput("");
    setObservedInput("");
    setZeroCorrInput("");
    setCorrectedInput("");
    setValidation(null);
    setRecordedBanner(false);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setRecordedBanner(false);

    const parsed = {
      leastCountCm: parseFloat(lcInput),
      msrCm: parseFloat(msrInput),
      coincidingDiv: parseFloat(coincidingInput),
      vsrCm: parseFloat(vsrInput),
      observedCm: parseFloat(observedInput),
      zeroCorrectionCm: parseFloat(zeroCorrInput),
      correctedCm: parseFloat(correctedInput),
    };

    const result = validateStudentReading(parsed, reading);
    setValidation(result);

    if (result.allCorrect) {
      onValidatedRecord({
        msrCm: parsed.msrCm,
        coincidingDiv: Math.round(parsed.coincidingDiv),
        vsrCm: parsed.vsrCm,
        observedCm: parsed.observedCm,
        zeroCorrectionCm: parsed.zeroCorrectionCm,
        correctedCm: parsed.correctedCm,
      });
      setRecordedBanner(true);
    }
  };

  return (
    <div className="bg-gradient-to-br from-amber-50/80 to-orange-50/50 rounded-2xl border border-amber-300/80 p-4 space-y-3.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <ClipboardCheck className="w-4 h-4 text-amber-700" />
          <h3 className="text-sm font-black text-amber-950">
            Independent Practice Mode — Unassisted Manual Reading
          </h3>
        </div>
        <button
          type="button"
          onClick={handleResetForm}
          className="px-2.5 py-1 rounded-lg bg-white hover:bg-amber-100 border border-amber-200 text-[11px] font-bold text-amber-900 flex items-center gap-1 cursor-pointer"
        >
          <RotateCcw className="w-3 h-3" />
          <span>Clear Inputs</span>
        </button>
      </div>

      <p className="text-xs text-amber-900 leading-relaxed">
        Automatic reading hints are hidden. Position the caliper jaws gently onto your chosen object, lock Screw S, inspect the Magnified Scale Reader directly, and submit your own calculations below. Passing submissions are automatically logged into your Observation Table!
      </p>

      {(!specimenSelected || !isInContact) && (
        <div className="p-2.5 rounded-xl bg-white/90 border border-amber-200 text-xs font-semibold text-amber-800 flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
          <span>
            {!specimenSelected
              ? "Select a test object first (or close jaws to 0.00 cm to practice zero reading)."
              : "Slide the movable jaw until it gently contacts the test object before taking your reading."}
          </span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-3">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          <label className="block">
            <span className="text-[11px] font-bold text-slate-700">1. Least Count (cm)</span>
            <input
              type="number"
              step="0.001"
              required
              value={lcInput}
              onChange={(e) => setLcInput(e.target.value)}
              placeholder="e.g. 0.01"
              className="mt-1 w-full px-2.5 py-1.5 rounded-xl bg-white border border-slate-300 text-xs font-mono font-bold text-slate-900"
            />
          </label>

          <label className="block">
            <span className="text-[11px] font-bold text-slate-700">2. MSR (cm)</span>
            <input
              type="number"
              step="0.01"
              required
              value={msrInput}
              onChange={(e) => setMsrInput(e.target.value)}
              placeholder="e.g. 2.4"
              className="mt-1 w-full px-2.5 py-1.5 rounded-xl bg-white border border-slate-300 text-xs font-mono font-bold text-slate-900"
            />
          </label>

          <label className="block">
            <span className="text-[11px] font-bold text-slate-700">3. Coinciding Div (n)</span>
            <input
              type="number"
              step="1"
              min="0"
              required
              value={coincidingInput}
              onChange={(e) => setCoincidingInput(e.target.value)}
              placeholder="0 to N−1"
              className="mt-1 w-full px-2.5 py-1.5 rounded-xl bg-white border border-slate-300 text-xs font-mono font-bold text-slate-900"
            />
          </label>

          <label className="block">
            <span className="text-[11px] font-bold text-slate-700">4. VSR = n × LC (cm)</span>
            <input
              type="number"
              step="0.001"
              required
              value={vsrInput}
              onChange={(e) => setVsrInput(e.target.value)}
              placeholder="e.g. 0.04"
              className="mt-1 w-full px-2.5 py-1.5 rounded-xl bg-white border border-slate-300 text-xs font-mono font-bold text-slate-900"
            />
          </label>

          <label className="block">
            <span className="text-[11px] font-bold text-slate-700">5. Observed (MSR+VSR)</span>
            <input
              type="number"
              step="0.001"
              required
              value={observedInput}
              onChange={(e) => setObservedInput(e.target.value)}
              placeholder="cm"
              className="mt-1 w-full px-2.5 py-1.5 rounded-xl bg-white border border-slate-300 text-xs font-mono font-bold text-slate-900"
            />
          </label>

          <label className="block">
            <span className="text-[11px] font-bold text-slate-700">6. Zero Correction (cm)</span>
            <input
              type="number"
              step="0.001"
              required
              value={zeroCorrInput}
              onChange={(e) => setZeroCorrInput(e.target.value)}
              placeholder="e.g. 0 or -0.03"
              className="mt-1 w-full px-2.5 py-1.5 rounded-xl bg-white border border-slate-300 text-xs font-mono font-bold text-slate-900"
            />
          </label>

          <label className="block col-span-2">
            <span className="text-[11px] font-bold text-slate-700">
              7. Final Corrected Reading (cm)
            </span>
            <input
              type="number"
              step="0.001"
              required
              value={correctedInput}
              onChange={(e) => setCorrectedInput(e.target.value)}
              placeholder="Observed + Zero Correction"
              className="mt-1 w-full px-2.5 py-1.5 rounded-xl bg-white border border-indigo-300 text-xs font-mono font-black text-indigo-900"
            />
          </label>
        </div>

        <button
          type="submit"
          className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-black shadow-xs cursor-pointer transition-colors flex items-center justify-center gap-1.5"
        >
          <Sparkles className="w-4 h-4" />
          <span>Validate & Record My Reading</span>
        </button>
      </form>

      {/* Scientific Validation Feedback */}
      {validation && (
        <div
          className={`p-3 rounded-xl border space-y-2 ${
            validation.allCorrect
              ? "bg-emerald-50 border-emerald-300"
              : "bg-white border-rose-200"
          }`}
        >
          <div className="flex items-center gap-2 text-xs font-black">
            {validation.allCorrect ? (
              <>
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                <span className="text-emerald-900">
                  Excellent! All 7 scientific checks passed!{" "}
                  {recordedBanner && "Saved to your Observation Table."}
                </span>
              </>
            ) : (
              <>
                <AlertTriangle className="w-4 h-4 text-rose-600" />
                <span className="text-rose-900">
                  Some values need attention — review the checks below and try again:
                </span>
              </>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
            {validation.checks.map((chk) => (
              <div
                key={chk.field}
                className={`p-2 rounded-lg text-[11px] border ${
                  chk.passed
                    ? "bg-emerald-50/70 border-emerald-200 text-emerald-900"
                    : "bg-rose-50 border-rose-200 text-rose-900"
                }`}
              >
                <div className="font-black flex items-center justify-between">
                  <span>{chk.label}</span>
                  <span>{chk.passed ? "✓ Passed" : "✗ Check"}</span>
                </div>
                {!chk.passed && <div className="mt-0.5 text-rose-800">{chk.hint}</div>}
              </div>
            ))}
          </div>

          {validation.allCorrect && (
            <div className="text-[11px] font-mono text-emerald-800 pt-1">
              Verified: {formatCm(reading.msrCm, reading.leastCountCm)} + ({reading.coincidingDiv} ×{" "}
              {reading.leastCountCm}) = {formatCm(reading.observedCm, reading.leastCountCm)} cm;{" "}
              Zero Corr {formatSignedCm(reading.zeroCorrectionCm, reading.leastCountCm)} cm ⇒{" "}
              <strong>{formatCm(reading.correctedCm, reading.leastCountCm)} cm</strong>.
            </div>
          )}
        </div>
      )}
    </div>
  );
};
