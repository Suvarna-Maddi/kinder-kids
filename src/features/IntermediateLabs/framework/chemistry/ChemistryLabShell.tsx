// framework/chemistry/ChemistryLabShell.tsx
// Dedicated Chemistry Virtual Laboratory Shell for CBSE / NCERT Class 11 & Class 12 Practicals.
// Reuses ExperimentLayout & PhysicsGraphCard while adding Chemistry-specific
// Chemicals & Reagents list, Balanced Chemical Equations viewer, Live Reaction Observation panel,
// Guided Mode, Independent Mode (numeric + qualitative verification), Observation Table,
// Calculations, Graphs, Viva Assessment, and Printable Digital Practical Record.

import React, { useState } from "react";
import {
  BookOpen,
  Target,
  Wrench,
  Lightbulb,
  Sigma,
  ListOrdered,
  Table2,
  Calculator,
  TrendingUp,
  Award,
  ShieldAlert,
  AlertTriangle,
  HelpCircle,
  FileText,
  Compass,
  ClipboardCheck,
  CheckCircle2,
  XCircle,
  Printer,
  Trash2,
  RotateCcw,
  ChevronRight,
  ChevronLeft,
  FlaskConical,
  Beaker,
  Sparkles,
} from "lucide-react";
import { useAuth } from "@/lib/auth-client";
import { useIntermediateLabs } from "../../context/IntermediateContext";
import { ExperimentLayout } from "../ExperimentLayout";
import { ExperimentSectionId, PracticalActivityChecklist } from "../types";
import { PhysicsGraphCard, PhysicsGraphSpec } from "../PhysicsGraphEngine";
import type {
  LabCalculationBlock,
  LabFormulaItem,
  LabGuidedStep,
  LabObservationColumn,
  LabObservationRow,
  LabResultCard,
  LabVivaItem,
} from "../PhysicsLabShell";

export interface ChemicalEquationItem {
  title: string;
  equation: string;
  conditions?: string;
  observation: string;
}

export interface LiveReactionBanner {
  title: string;
  reactants: string;
  products: string;
  equation: string;
  conditions: string;
  observation: string;
  explanation: string;
  accentHex?: string;
}

export interface ChemistryIndependentChallenge {
  prompt: string;
  numericFields?: {
    key: string;
    label: string;
    unit: string;
    expected: number;
    tolerance: number;
    hint: string;
  }[];
  selectFields?: {
    key: string;
    label: string;
    options: { value: string; label: string }[];
    expectedValue: string;
    hint: string;
  }[];
}

export interface ChemistryLabShellProps {
  experimentNumber: number;
  code: string;
  cbseSection: string;
  sourcePdfRef: string;
  overviewSummary: string;
  aim: string;
  chemicals: { name: string; spec: string }[];
  apparatus: { name: string; spec: string }[];
  theory: string[];
  equations: ChemicalEquationItem[];
  formulae: LabFormulaItem[];
  procedure: string[];
  precautions: string[];
  sourcesOfError: string[];
  vivaQuestions: LabVivaItem[];

  // Live Interactive Lab
  learningMode: "guided" | "independent";
  onChangeLearningMode: (m: "guided" | "independent") => void;
  guidedSteps: LabGuidedStep[];
  guidedCompleted: boolean;
  onCompleteGuided: () => void;
  independentChallenge: ChemistryIndependentChallenge;
  independentPassed: boolean;
  onIndependentPassed: () => void;
  liveReaction?: LiveReactionBanner | null;
  renderVirtualLab: () => React.ReactNode;

  // Dynamic Observations, Calculations, Graphs, and Results
  observationColumns: LabObservationColumn[];
  observationRows: LabObservationRow[];
  onDeleteRow: (id: string) => void;
  onClearRows: () => void;
  minTrialsRecommended?: number;
  calculations: LabCalculationBlock[];
  graphs?: PhysicsGraphSpec[];
  results: LabResultCard[];
}

export const ChemistryLabShell: React.FC<ChemistryLabShellProps> = ({
  experimentNumber,
  code,
  cbseSection,
  sourcePdfRef,
  overviewSummary,
  aim,
  chemicals,
  apparatus,
  theory,
  equations,
  formulae,
  procedure,
  precautions,
  sourcesOfError,
  vivaQuestions,
  learningMode,
  onChangeLearningMode,
  guidedSteps,
  guidedCompleted,
  onCompleteGuided,
  independentChallenge,
  independentPassed,
  onIndependentPassed,
  liveReaction,
  renderVirtualLab,
  observationColumns,
  observationRows,
  onDeleteRow,
  onClearRows,
  minTrialsRecommended = 2,
  calculations,
  graphs = [],
  results,
}) => {
  const { username, email } = useAuth();
  const {
    selectedBoard,
    selectedSubject,
    activeExperimentEntry,
    openExperiment,
    getProgress,
    markStatus,
    toggleSaved,
    recordVivaScore,
  } = useIntermediateLabs();

  const [activeSection, setActiveSection] = useState<ExperimentSectionId>("virtual-lab");
  const [guidedStepIdx, setGuidedStepIdx] = useState(0);

  // Independent practice form state
  const [indNumeric, setIndNumeric] = useState<Record<string, string>>({});
  const [indSelect, setIndSelect] = useState<Record<string, string>>({});
  const [indFeedback, setIndFeedback] = useState<{
    passed: boolean;
    checks: { key: string; label: string; ok: boolean; hint: string }[];
  } | null>(null);

  // Viva state
  const [vivaTab, setVivaTab] = useState<"mcq" | "oral">("mcq");
  const [vivaAnswers, setVivaAnswers] = useState<Record<string, number>>({});
  const [vivaSubmitted, setVivaSubmitted] = useState(false);
  const [revealedOral, setRevealedOral] = useState<Set<string>>(new Set());

  if (!activeExperimentEntry || !selectedBoard || !selectedSubject) return null;
  const { mapping, experiment } = activeExperimentEntry;
  const activeLevel = selectedBoard.levels.find((l) => l.yearNumber === mapping.yearNumber);
  const progress = getProgress(experiment.id);
  const status = progress?.status ?? "in_progress";
  const vivaBest = progress?.vivaBestScore ?? 0;

  const checklist: PracticalActivityChecklist = {
    guidedModeCompleted: guidedCompleted,
    independentTrialPassed: independentPassed,
    zeroErrorPracticed: guidedCompleted || observationRows.length >= 1,
    observationsRecorded: observationRows.length,
    calculationsReady: observationRows.length >= 1,
    vivaAttempted: vivaBest > 0 || (progress?.vivaTotalQuestions ?? 0) > 0,
    vivaBestScore: vivaBest,
    vivaTotalQuestions: vivaQuestions.length,
  };

  const handleIndependentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const checks: { key: string; label: string; ok: boolean; hint: string }[] = [];

    (independentChallenge.numericFields ?? []).forEach((f) => {
      const val = parseFloat(indNumeric[f.key] ?? "");
      const ok = !Number.isNaN(val) && Math.abs(val - f.expected) <= f.tolerance;
      checks.push({ key: f.key, label: f.label, ok, hint: f.hint });
    });

    (independentChallenge.selectFields ?? []).forEach((f) => {
      const val = indSelect[f.key] ?? "";
      const ok = val === f.expectedValue;
      checks.push({ key: f.key, label: f.label, ok, hint: f.hint });
    });

    const passed = checks.length > 0 && checks.every((c) => c.ok);
    setIndFeedback({ passed, checks });
    if (passed) onIndependentPassed();
  };

  const vivaScore = vivaQuestions.reduce(
    (acc, q) => acc + (vivaAnswers[q.id] === q.correctIndex ? 1 : 0),
    0
  );

  const curGuided = guidedSteps[Math.min(guidedStepIdx, guidedSteps.length - 1)];

  const readyToFinalize =
    observationRows.length >= Math.min(2, minTrialsRecommended) &&
    (guidedCompleted || independentPassed) &&
    checklist.vivaAttempted;

  const renderSection = () => {
    switch (activeSection) {
      case "virtual-lab":
        return (
          <div className="space-y-4">
            {/* Mode Switcher */}
            <div className="bg-white rounded-2xl border border-slate-200 p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 shadow-2xs">
              <div className="flex items-center gap-2">
                <FlaskConical className="w-4 h-4 text-emerald-600" />
                <span className="text-xs sm:text-sm font-black text-slate-900">
                  Interactive 3D Virtual Chemistry Laboratory ({code} • CBSE {cbseSection})
                </span>
              </div>
              <div className="inline-flex rounded-xl bg-slate-100 p-1 self-start sm:self-auto">
                <button
                  type="button"
                  onClick={() => onChangeLearningMode("guided")}
                  className={`px-3 py-1.5 rounded-lg text-xs font-black flex items-center gap-1.5 cursor-pointer ${
                    learningMode === "guided"
                      ? "bg-emerald-600 text-white shadow-xs"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  <Compass className="w-3.5 h-3.5" />
                  <span>Guided Mode ({guidedSteps.length} Steps)</span>
                </button>
                <button
                  type="button"
                  onClick={() => onChangeLearningMode("independent")}
                  className={`px-3 py-1.5 rounded-lg text-xs font-black flex items-center gap-1.5 cursor-pointer ${
                    learningMode === "independent"
                      ? "bg-amber-600 text-white shadow-xs"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  <ClipboardCheck className="w-3.5 h-3.5" />
                  <span>Independent Mode</span>
                </button>
              </div>
            </div>

            {/* Guided OR Independent Panel */}
            {learningMode === "guided" && curGuided ? (
              <div className="bg-gradient-to-br from-emerald-50/90 to-teal-50/70 rounded-2xl border border-emerald-200 p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Compass className="w-4 h-4 text-emerald-600" />
                    <span className="text-xs sm:text-sm font-black text-emerald-950">
                      Guided Step {guidedStepIdx + 1} of {guidedSteps.length}: {curGuided.title}
                    </span>
                  </div>
                  {guidedCompleted && (
                    <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 border border-emerald-300 text-emerald-800 text-[11px] font-black">
                      Guided Practical Done ✓
                    </span>
                  )}
                </div>

                <div
                  className="grid gap-1"
                  style={{ gridTemplateColumns: `repeat(${guidedSteps.length}, minmax(0, 1fr))` }}
                >
                  {guidedSteps.map((s, i) => (
                    <button
                      key={i}
                      type="button"
                      onClick={() => setGuidedStepIdx(i)}
                      title={`Step ${i + 1}: ${s.title}`}
                      className={`h-2 rounded-full cursor-pointer transition-all ${
                        i === guidedStepIdx
                          ? "bg-emerald-600 ring-2 ring-emerald-300"
                          : s.isComplete
                          ? "bg-teal-500"
                          : "bg-emerald-200 hover:bg-emerald-300"
                      }`}
                    />
                  ))}
                </div>

                <div className="bg-white rounded-xl border border-emerald-200/80 p-3 flex items-start justify-between gap-2">
                  <div className="space-y-1">
                    <p className="text-xs text-slate-700 leading-relaxed">{curGuided.instruction}</p>
                    {!curGuided.isComplete && (
                      <p className="text-[11px] font-semibold text-emerald-700">
                        Action Required: {curGuided.hint}
                      </p>
                    )}
                  </div>
                  {curGuided.isComplete && (
                    <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                  )}
                </div>

                <div className="flex items-center justify-between gap-2">
                  <button
                    type="button"
                    disabled={guidedStepIdx === 0}
                    onClick={() => setGuidedStepIdx((i) => Math.max(0, i - 1))}
                    className="px-3 py-1.5 rounded-xl bg-white border border-emerald-200 text-xs font-bold text-slate-700 disabled:opacity-40 flex items-center gap-1 cursor-pointer"
                  >
                    <ChevronLeft className="w-3.5 h-3.5" />
                    <span>Prev</span>
                  </button>

                  {guidedStepIdx < guidedSteps.length - 1 ? (
                    <button
                      type="button"
                      onClick={() =>
                        setGuidedStepIdx((i) => Math.min(guidedSteps.length - 1, i + 1))
                      }
                      className="px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black flex items-center gap-1 cursor-pointer"
                    >
                      <span>Next Step</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={onCompleteGuided}
                      className="px-3.5 py-1.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-black flex items-center gap-1 cursor-pointer"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Complete Guided Practical</span>
                    </button>
                  )}
                </div>
              </div>
            ) : (
              <form
                onSubmit={handleIndependentSubmit}
                className="bg-gradient-to-br from-amber-50/85 to-orange-50/50 rounded-2xl border border-amber-300/80 p-4 space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <ClipboardCheck className="w-4 h-4 text-amber-700" />
                    <span className="text-xs sm:text-sm font-black text-amber-950">
                      Independent Practical Verification (Perform & Submit Your Own Result)
                    </span>
                  </div>
                  {independentPassed && (
                    <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 border border-emerald-300 text-emerald-800 text-[11px] font-black">
                      Verified Independently ✓
                    </span>
                  )}
                </div>

                <p className="text-xs text-amber-900">{independentChallenge.prompt}</p>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                  {(independentChallenge.numericFields ?? []).map((f) => (
                    <label key={f.key} className="block">
                      <span className="text-[11px] font-bold text-slate-700">
                        {f.label} ({f.unit})
                      </span>
                      <input
                        type="number"
                        step="any"
                        required
                        value={indNumeric[f.key] ?? ""}
                        onChange={(e) =>
                          setIndNumeric((prev) => ({ ...prev, [f.key]: e.target.value }))
                        }
                        placeholder={`Enter in ${f.unit}`}
                        className="mt-1 w-full px-2.5 py-1.5 rounded-xl bg-white border border-amber-300 text-xs font-mono font-bold text-slate-900"
                      />
                    </label>
                  ))}

                  {(independentChallenge.selectFields ?? []).map((f) => (
                    <label key={f.key} className="block">
                      <span className="text-[11px] font-bold text-slate-700">{f.label}</span>
                      <select
                        required
                        value={indSelect[f.key] ?? ""}
                        onChange={(e) =>
                          setIndSelect((prev) => ({ ...prev, [f.key]: e.target.value }))
                        }
                        className="mt-1 w-full px-2.5 py-1.5 rounded-xl bg-white border border-amber-300 text-xs font-bold text-slate-900 cursor-pointer"
                      >
                        <option value="">-- Select your inference --</option>
                        {f.options.map((opt) => (
                          <option key={opt.value} value={opt.value}>
                            {opt.label}
                          </option>
                        ))}
                      </select>
                    </label>
                  ))}
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="submit"
                    className="px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-black cursor-pointer"
                  >
                    Verify Independent Result
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setIndNumeric({});
                      setIndSelect({});
                      setIndFeedback(null);
                    }}
                    className="px-3 py-2 rounded-xl bg-white border border-amber-200 text-xs font-bold text-amber-900 cursor-pointer"
                  >
                    Reset Inputs
                  </button>
                </div>

                {indFeedback && (
                  <div
                    className={`p-3 rounded-xl border text-xs space-y-1.5 ${
                      indFeedback.passed
                        ? "bg-emerald-50 border-emerald-300 text-emerald-950"
                        : "bg-white border-rose-200 text-rose-900"
                    }`}
                  >
                    <div className="font-black">
                      {indFeedback.passed
                        ? "All independent chemistry findings & calculations verified accurately!"
                        : "Review the highlighted fields and perform the tests carefully:"}
                    </div>
                    {indFeedback.checks.map((c) => (
                      <div key={c.key} className="text-[11px]">
                        <strong>
                          {c.ok ? "✓" : "✗"} {c.label}:
                        </strong>{" "}
                        {c.ok ? "Verified" : c.hint}
                      </div>
                    ))}
                  </div>
                )}
              </form>
            )}

            {/* Experiment's Unique 3D Chemistry Apparatus + Interactive Bench Controls */}
            {renderVirtualLab()}

            {/* Live Chemical Reaction Observation Panel */}
            {liveReaction && (
              <div className="rounded-2xl bg-slate-900 text-slate-100 border border-slate-700 p-4 space-y-2.5 shadow-sm">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-emerald-400" />
                    <span className="text-xs sm:text-sm font-black text-white">
                      Live Reaction Observation: {liveReaction.title}
                    </span>
                  </div>
                  <span
                    className="px-2.5 py-0.5 rounded-full text-[11px] font-black border border-white/20"
                    style={{
                      backgroundColor: liveReaction.accentHex
                        ? `${liveReaction.accentHex}33`
                        : "#10b98133",
                      color: "#f8fafc",
                    }}
                  >
                    {liveReaction.conditions}
                  </span>
                </div>
                <div className="p-2.5 rounded-xl bg-slate-800/90 border border-slate-700 font-mono text-xs sm:text-sm font-bold text-emerald-300 overflow-x-auto">
                  {liveReaction.equation}
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-2 text-xs">
                  <div className="p-2.5 rounded-xl bg-slate-800/60 border border-slate-700/70">
                    <div className="text-[10px] uppercase tracking-wider text-slate-400 font-bold">
                      Reactants → Products
                    </div>
                    <div className="mt-0.5 text-slate-200 font-semibold">
                      {liveReaction.reactants} → {liveReaction.products}
                    </div>
                  </div>
                  <div className="p-2.5 rounded-xl bg-slate-800/60 border border-slate-700/70">
                    <div className="text-[10px] uppercase tracking-wider text-slate-400 font-bold">
                      Observable Change
                    </div>
                    <div className="mt-0.5 text-amber-300 font-semibold">
                      {liveReaction.observation}
                    </div>
                  </div>
                  <div className="p-2.5 rounded-xl bg-slate-800/60 border border-slate-700/70">
                    <div className="text-[10px] uppercase tracking-wider text-slate-400 font-bold">
                      Chemical Explanation
                    </div>
                    <div className="mt-0.5 text-slate-200">{liveReaction.explanation}</div>
                  </div>
                </div>
              </div>
            )}

            {/* Live Compact Graph Preview if prescribed & >= 2 points recorded */}
            {graphs.length > 0 && observationRows.length >= 2 && (
              <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
                {graphs.map((g) => (
                  <PhysicsGraphCard key={g.id} spec={g} />
                ))}
              </div>
            )}
          </div>
        );

      case "overview":
        return (
          <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 space-y-4">
            <div className="flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-emerald-600" />
              <h2 className="text-lg font-display font-extrabold text-slate-900">
                Practical {experimentNumber} ({code}) — Overview & Syllabus Alignment
              </h2>
            </div>
            <div className="flex flex-wrap gap-2">
              <span className="text-xs font-bold text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-xl px-3 py-1.5">
                CBSE 2026–27 Syllabus: Section {cbseSection}
              </span>
              <span className="text-xs font-bold text-blue-700 bg-blue-50 border border-blue-200 rounded-xl px-3 py-1.5">
                NCERT Reference: {sourcePdfRef}
              </span>
            </div>
            <p className="text-sm text-slate-700 leading-relaxed">{overviewSummary}</p>
          </div>
        );

      case "aim":
        return (
          <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 space-y-3">
            <div className="flex items-center gap-2">
              <Target className="w-5 h-5 text-emerald-600" />
              <h2 className="text-lg font-display font-extrabold text-slate-900">Aim</h2>
            </div>
            <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-sm font-bold text-emerald-950 leading-relaxed">
              {aim}
            </div>
          </div>
        );

      case "apparatus":
        return (
          <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 space-y-5">
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <Beaker className="w-5 h-5 text-emerald-600" />
                <h2 className="text-lg font-display font-extrabold text-slate-900">
                  Chemicals & Reagents Required
                </h2>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {chemicals.map((item) => (
                  <div
                    key={item.name}
                    className="p-3.5 rounded-xl bg-emerald-50/50 border border-emerald-200"
                  >
                    <div className="text-sm font-black text-emerald-950">{item.name}</div>
                    <div className="text-xs text-emerald-800 mt-0.5">{item.spec}</div>
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-3 pt-2 border-t border-slate-100">
              <div className="flex items-center gap-2">
                <Wrench className="w-5 h-5 text-indigo-600" />
                <h2 className="text-lg font-display font-extrabold text-slate-900">
                  Apparatus & Glassware Required
                </h2>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {apparatus.map((item) => (
                  <div
                    key={item.name}
                    className="p-3.5 rounded-xl bg-slate-50 border border-slate-200"
                  >
                    <div className="text-sm font-black text-slate-900">{item.name}</div>
                    <div className="text-xs text-slate-600 mt-0.5">{item.spec}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        );

      case "theory":
        return (
          <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 space-y-5">
            <div className="flex items-center gap-2">
              <Lightbulb className="w-5 h-5 text-amber-500" />
              <h2 className="text-lg font-display font-extrabold text-slate-900">
                Theory & Chemical Principles
              </h2>
            </div>
            <div className="space-y-3 text-sm text-slate-700 leading-relaxed">
              {theory.map((p, i) => (
                <p key={i}>{p}</p>
              ))}
            </div>
            {equations.length > 0 && (
              <div className="pt-3 border-t border-slate-100 space-y-3">
                <h3 className="text-sm font-black text-slate-900">
                  Balanced Chemical Equations
                </h3>
                <div className="space-y-2.5">
                  {equations.map((eq, idx) => (
                    <div
                      key={idx}
                      className="p-4 rounded-xl bg-slate-900 text-slate-100 space-y-1.5"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-xs font-black text-emerald-300">{eq.title}</span>
                        {eq.conditions && (
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-slate-800 text-slate-300">
                            {eq.conditions}
                          </span>
                        )}
                      </div>
                      <div className="font-mono text-xs sm:text-sm font-bold text-white">
                        {eq.equation}
                      </div>
                      <div className="text-[11px] text-amber-300">
                        Observation: {eq.observation}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        );

      case "formula":
        return (
          <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 space-y-4">
            <div className="flex items-center gap-2">
              <Sigma className="w-5 h-5 text-emerald-600" />
              <h2 className="text-lg font-display font-extrabold text-slate-900">
                Chemical Formulae & Stoichiometric Relations
              </h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {formulae.map((f) => (
                <div
                  key={f.name}
                  className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-1"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-black text-slate-800">{f.name}</span>
                    <span className="px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 text-[10px] font-bold">
                      {f.units}
                    </span>
                  </div>
                  <div className="text-sm font-mono font-black text-indigo-900">{f.formula}</div>
                  {f.notes && <p className="text-[11px] text-slate-600">{f.notes}</p>}
                </div>
              ))}
            </div>
          </div>
        );

      case "procedure":
        return (
          <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 space-y-4">
            <div className="flex items-center gap-2">
              <ListOrdered className="w-5 h-5 text-emerald-600" />
              <h2 className="text-lg font-display font-extrabold text-slate-900">
                Official NCERT Experimental Procedure
              </h2>
            </div>
            <ol className="space-y-2.5">
              {procedure.map((step, i) => (
                <li
                  key={i}
                  className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-700"
                >
                  <span className="w-5 h-5 rounded-full bg-emerald-600 text-white text-[11px] font-black flex items-center justify-center shrink-0 mt-0.5">
                    {i + 1}
                  </span>
                  <span className="leading-relaxed">{step}</span>
                </li>
              ))}
            </ol>
          </div>
        );

      case "observations":
        return (
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xs overflow-hidden">
            <div className="px-4 py-3 bg-slate-50 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Table2 className="w-5 h-5 text-emerald-600" />
                <h2 className="text-base font-display font-extrabold text-slate-900">
                  Observation Table ({observationRows.length} Recorded)
                </h2>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setActiveSection("virtual-lab")}
                  className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black cursor-pointer"
                >
                  + Perform Step in 3D Lab
                </button>
                {observationRows.length > 0 && (
                  <button
                    type="button"
                    onClick={onClearRows}
                    className="px-3 py-1.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-bold cursor-pointer"
                  >
                    Clear All
                  </button>
                )}
              </div>
            </div>

            {observationRows.length === 0 ? (
              <div className="p-8 text-center text-xs text-slate-500">
                No observations recorded yet. Perform tests or measurements in the 3D Virtual Chemistry Lab to record data.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-slate-100 text-slate-600 border-b border-slate-200">
                      <th className="py-2.5 px-3 font-black">S.No</th>
                      {observationColumns.map((col) => (
                        <th
                          key={col.key}
                          className={`py-2.5 px-3 font-black ${
                            col.align === "right" ? "text-right" : "text-left"
                          }`}
                        >
                          {col.label}
                        </th>
                      ))}
                      <th className="py-2.5 px-3 font-black text-center">Del</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 font-mono">
                    {observationRows.map((row, idx) => (
                      <tr key={row.id} className="hover:bg-slate-50">
                        <td className="py-2 px-3 font-bold text-slate-500">{idx + 1}</td>
                        {observationColumns.map((col) => (
                          <td
                            key={col.key}
                            className={`py-2 px-3 ${
                              col.align === "right" ? "text-right" : "text-left font-sans"
                            }`}
                          >
                            {row.cells[col.key] ?? "—"}
                          </td>
                        ))}
                        <td className="py-2 px-3 text-center">
                          <button
                            type="button"
                            onClick={() => onDeleteRow(row.id)}
                            className="p-1 rounded hover:bg-rose-50 text-slate-400 hover:text-rose-600 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        );

      case "calculations":
        return (
          <div className="space-y-4">
            <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4">
              <div className="flex items-center gap-2">
                <Calculator className="w-5 h-5 text-indigo-600" />
                <h2 className="text-lg font-display font-extrabold text-slate-900">
                  Step-by-Step Chemical Calculations & Inferences
                </h2>
              </div>
              {calculations.length === 0 ? (
                <p className="text-xs text-slate-500">
                  Record experimental observations in the 3D Virtual Chemistry Lab to compute live step-by-step results.
                </p>
              ) : (
                <div className="space-y-3">
                  {calculations.map((c, i) => (
                    <div
                      key={i}
                      className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-1 font-mono text-xs"
                    >
                      <div className="font-sans font-black text-slate-900">{c.title}</div>
                      <div className="text-slate-600">Formula / Rule: {c.formula}</div>
                      <div className="text-slate-800">{c.substitution}</div>
                      <div className="text-sm font-black text-emerald-700">⇒ {c.result}</div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {graphs.length > 0 && (
              <div className="space-y-4">
                <div className="flex items-center gap-2 px-1">
                  <TrendingUp className="w-5 h-5 text-emerald-600" />
                  <h3 className="text-base font-display font-extrabold text-slate-900">
                    Dynamic Experimental Graphs
                  </h3>
                </div>
                <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
                  {graphs.map((g) => (
                    <PhysicsGraphCard key={g.id} spec={g} />
                  ))}
                </div>
              </div>
            )}
          </div>
        );

      case "result":
        return (
          <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-5">
            <div className="flex items-center gap-2">
              <Award className="w-5 h-5 text-emerald-600" />
              <h2 className="text-lg font-display font-extrabold text-slate-900">
                Experimental Results
              </h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              {results.map((r, i) => {
                const bg =
                  r.tone === "emerald"
                    ? "bg-emerald-50 border-emerald-200 text-emerald-950"
                    : r.tone === "indigo"
                    ? "bg-indigo-50 border-indigo-200 text-indigo-950"
                    : "bg-blue-50 border-blue-200 text-blue-950";
                return (
                  <div key={i} className={`p-4 rounded-2xl border space-y-1 ${bg}`}>
                    <div className="text-[11px] font-black uppercase tracking-wider opacity-75">
                      {r.label}
                    </div>
                    <div className="text-lg font-mono font-black">{r.value}</div>
                    {r.subtext && <div className="text-xs opacity-85">{r.subtext}</div>}
                  </div>
                );
              })}
            </div>
          </div>
        );

      case "precautions":
        return (
          <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3">
            <div className="flex items-center gap-2">
              <ShieldAlert className="w-5 h-5 text-emerald-600" />
              <h2 className="text-lg font-display font-extrabold text-slate-900">
                Laboratory Precautions & Safety
              </h2>
            </div>
            <ul className="space-y-2">
              {precautions.map((p, i) => (
                <li
                  key={i}
                  className="p-3 rounded-xl bg-emerald-50/60 border border-emerald-200 text-xs sm:text-sm text-emerald-950"
                >
                  <strong>{i + 1}.</strong> {p}
                </li>
              ))}
            </ul>
          </div>
        );

      case "sources-of-error":
        return (
          <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3">
            <div className="flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-amber-600" />
              <h2 className="text-lg font-display font-extrabold text-slate-900">
                Sources of Error
              </h2>
            </div>
            <ul className="space-y-2">
              {sourcesOfError.map((s, i) => (
                <li
                  key={i}
                  className="p-3 rounded-xl bg-amber-50/70 border border-amber-200 text-xs sm:text-sm text-amber-950"
                >
                  <strong>({i + 1})</strong> {s}
                </li>
              ))}
            </ul>
          </div>
        );

      case "viva":
        return (
          <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <HelpCircle className="w-5 h-5 text-emerald-600" />
                <h2 className="text-lg font-display font-extrabold text-slate-900">
                  Viva Voce & Chemistry Assessment ({vivaQuestions.length} Questions)
                </h2>
              </div>
              <div className="inline-flex rounded-xl bg-slate-100 p-1">
                <button
                  type="button"
                  onClick={() => setVivaTab("mcq")}
                  className={`px-3 py-1 rounded-lg text-xs font-black cursor-pointer ${
                    vivaTab === "mcq" ? "bg-emerald-600 text-white" : "text-slate-600"
                  }`}
                >
                  Interactive MCQ Quiz
                </button>
                <button
                  type="button"
                  onClick={() => setVivaTab("oral")}
                  className={`px-3 py-1 rounded-lg text-xs font-black cursor-pointer ${
                    vivaTab === "oral" ? "bg-slate-900 text-white" : "text-slate-600"
                  }`}
                >
                  Oral Viva Study Sheet
                </button>
              </div>
            </div>

            {vivaTab === "mcq" ? (
              <div className="space-y-3">
                {vivaQuestions.map((q, idx) => {
                  const chosen = vivaAnswers[q.id];
                  return (
                    <div
                      key={q.id}
                      className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2"
                    >
                      <div className="text-xs font-black text-slate-900">
                        Q{idx + 1}.{" "}
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 mr-1.5">
                          {q.topic}
                        </span>
                        {q.question}
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {q.options.map((opt, oi) => {
                          const selected = chosen === oi;
                          const isCorrect = oi === q.correctIndex;
                          let cls =
                            "bg-white border-slate-200 text-slate-700 hover:border-emerald-300";
                          if (vivaSubmitted) {
                            if (isCorrect)
                              cls = "bg-emerald-50 border-emerald-400 text-emerald-950 font-bold";
                            else if (selected)
                              cls = "bg-rose-50 border-rose-400 text-rose-950";
                          } else if (selected) {
                            cls = "bg-emerald-50 border-emerald-500 text-emerald-950 font-bold";
                          }
                          return (
                            <button
                              key={oi}
                              type="button"
                              disabled={vivaSubmitted}
                              onClick={() =>
                                setVivaAnswers((prev) => ({ ...prev, [q.id]: oi }))
                              }
                              className={`text-left px-3 py-2 rounded-xl border text-xs flex items-center justify-between gap-2 cursor-pointer ${cls}`}
                            >
                              <span>
                                <strong>{String.fromCharCode(65 + oi)}.</strong> {opt}
                              </span>
                              {vivaSubmitted && isCorrect && (
                                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                              )}
                              {vivaSubmitted && selected && !isCorrect && (
                                <XCircle className="w-4 h-4 text-rose-600 shrink-0" />
                              )}
                            </button>
                          );
                        })}
                      </div>
                      {vivaSubmitted && (
                        <div className="text-[11px] text-slate-700 bg-white rounded-lg border border-slate-200 p-2.5">
                          <strong>Explanation:</strong> {q.explanation}
                        </div>
                      )}
                    </div>
                  );
                })}

                <div className="flex flex-wrap items-center gap-3 pt-2">
                  {!vivaSubmitted ? (
                    <button
                      type="button"
                      disabled={Object.keys(vivaAnswers).length < vivaQuestions.length}
                      onClick={() => {
                        setVivaSubmitted(true);
                        recordVivaScore(experiment.id, vivaScore, vivaQuestions.length);
                      }}
                      className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-40 text-white text-xs font-black cursor-pointer"
                    >
                      Submit Viva Assessment ({Object.keys(vivaAnswers).length}/
                      {vivaQuestions.length})
                    </button>
                  ) : (
                    <>
                      <div className="px-3.5 py-2 rounded-xl bg-emerald-50 border border-emerald-300 text-xs font-black text-emerald-900">
                        Score: {vivaScore} / {vivaQuestions.length} (
                        {Math.round((vivaScore / Math.max(1, vivaQuestions.length)) * 100)}%)
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setVivaAnswers({});
                          setVivaSubmitted(false);
                        }}
                        className="px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-bold text-slate-700 flex items-center gap-1 cursor-pointer"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        <span>Retake</span>
                      </button>
                    </>
                  )}
                </div>
              </div>
            ) : (
              <div className="space-y-2.5">
                {vivaQuestions.map((q, idx) => {
                  const open = revealedOral.has(q.id);
                  return (
                    <div
                      key={q.id}
                      className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5"
                    >
                      <button
                        type="button"
                        onClick={() =>
                          setRevealedOral((prev) => {
                            const next = new Set(prev);
                            if (next.has(q.id)) next.delete(q.id);
                            else next.add(q.id);
                            return next;
                          })
                        }
                        className="w-full text-left flex items-center justify-between gap-2 cursor-pointer"
                      >
                        <span className="text-xs font-black text-slate-900">
                          Q{idx + 1}. {q.question}
                        </span>
                        <span className="text-[11px] font-bold text-emerald-700 shrink-0">
                          {open ? "Hide" : "Reveal Answer"}
                        </span>
                      </button>
                      {open && (
                        <p className="text-xs text-slate-700 bg-white rounded-lg p-2.5 border border-slate-200">
                          <strong>Model Viva Answer:</strong> {q.modelAnswer}
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        );

      case "practical-record":
        return (
          <div className="space-y-4">
            <div className="bg-white rounded-2xl border border-slate-200 p-4 flex flex-wrap items-center justify-between gap-3 print:hidden">
              <div>
                <h2 className="text-base font-display font-extrabold text-slate-900 flex items-center gap-2">
                  <FileText className="w-5 h-5 text-emerald-600" />
                  <span>Digital Chemistry Practical Record ({code})</span>
                </h2>
                <p className="text-xs text-slate-600">
                  Generated from your actual experimental observations, calculations, and viva score.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-black text-white text-xs font-black flex items-center gap-1.5 cursor-pointer"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>Print / Save PDF</span>
                </button>
                <button
                  type="button"
                  onClick={() => markStatus(experiment.id, "completed")}
                  className={`px-3.5 py-2 rounded-xl text-xs font-black flex items-center gap-1.5 cursor-pointer ${
                    status === "completed"
                      ? "bg-emerald-600 text-white"
                      : readyToFinalize
                      ? "bg-emerald-600 hover:bg-emerald-700 text-white"
                      : "bg-slate-200 hover:bg-slate-300 text-slate-800"
                  }`}
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>
                    {status === "completed" ? "Marked Completed ✓" : "Mark Practical Complete"}
                  </span>
                </button>
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-slate-300 p-6 sm:p-8 space-y-5 text-xs sm:text-sm text-slate-800 print:border-0 print:p-0">
              <div className="border-b-2 border-slate-900 pb-3 flex flex-wrap justify-between gap-2">
                <div>
                  <div className="text-[11px] font-black uppercase tracking-wider text-slate-500">
                    {selectedBoard.name} • {activeLevel?.label} • Chemistry Practical Record
                  </div>
                  <h3 className="text-lg font-display font-black text-slate-900 mt-0.5">
                    {mapping.practicalNumber}: {mapping.officialTitle}
                  </h3>
                  <div className="text-[11px] text-slate-500">
                    CBSE 2026–27 Section {cbseSection} • {sourcePdfRef}
                  </div>
                </div>
                <div className="text-right text-xs">
                  <div>
                    <strong>Student:</strong> {username || email || "KinderKidsSpace Student"}
                  </div>
                  <div>
                    <strong>Date:</strong> {new Date().toLocaleDateString()}
                  </div>
                  <div>
                    <strong>Viva Best:</strong> {vivaBest}/{vivaQuestions.length}
                  </div>
                </div>
              </div>

              <div>
                <h4 className="font-black text-slate-900 uppercase text-xs mb-1">1. Aim</h4>
                <p>{aim}</p>
              </div>

              <div>
                <h4 className="font-black text-slate-900 uppercase text-xs mb-1">
                  2. Chemicals & Apparatus Required
                </h4>
                <p>
                  <strong>Chemicals:</strong>{" "}
                  {chemicals.map((c) => `${c.name} (${c.spec})`).join("; ")}.
                </p>
                <p className="mt-1">
                  <strong>Apparatus:</strong>{" "}
                  {apparatus.map((a) => `${a.name} (${a.spec})`).join("; ")}.
                </p>
              </div>

              <div>
                <h4 className="font-black text-slate-900 uppercase text-xs mb-1">
                  3. Theory & Balanced Chemical Equations
                </h4>
                <p>{theory[0]}</p>
                <ul className="mt-1.5 space-y-1 font-mono text-xs">
                  {equations.map((eq, i) => (
                    <li key={i}>• {eq.equation}</li>
                  ))}
                </ul>
              </div>

              <div>
                <h4 className="font-black text-slate-900 uppercase text-xs mb-1">
                  4. Observations ({observationRows.length} entries)
                </h4>
                {observationRows.length === 0 ? (
                  <p className="text-slate-500 italic">No observations recorded yet.</p>
                ) : (
                  <table className="w-full border-collapse border border-slate-300 text-xs font-mono">
                    <thead>
                      <tr className="bg-slate-100">
                        <th className="border border-slate-300 px-2 py-1">S.No</th>
                        {observationColumns.map((col) => (
                          <th key={col.key} className="border border-slate-300 px-2 py-1">
                            {col.label}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {observationRows.map((r, i) => (
                        <tr key={r.id}>
                          <td className="border border-slate-300 px-2 py-1 text-center">{i + 1}</td>
                          {observationColumns.map((col) => (
                            <td key={col.key} className="border border-slate-300 px-2 py-1">
                              {r.cells[col.key] ?? "—"}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>

              {calculations.length > 0 && (
                <div>
                  <h4 className="font-black text-slate-900 uppercase text-xs mb-1">
                    5. Calculations & Inferences
                  </h4>
                  {calculations.map((c, i) => (
                    <div key={i} className="font-mono text-xs mb-1">
                      <strong>{c.title}:</strong> {c.substitution} ⇒ <strong>{c.result}</strong>
                    </div>
                  ))}
                </div>
              )}

              <div>
                <h4 className="font-black text-slate-900 uppercase text-xs mb-1">6. Result</h4>
                <ul className="list-disc pl-5 space-y-0.5">
                  {results.map((r, i) => (
                    <li key={i}>
                      <strong>{r.label}:</strong> {r.value} {r.subtext ? `(${r.subtext})` : ""}
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <h4 className="font-black text-slate-900 uppercase text-xs mb-1">
                  7. Precautions & Sources of Error
                </h4>
                <ul className="list-disc pl-5 space-y-0.5 text-xs">
                  {precautions.slice(0, 4).map((p, i) => (
                    <li key={`p-${i}`}>{p}</li>
                  ))}
                  {sourcesOfError.slice(0, 2).map((s, i) => (
                    <li key={`e-${i}`}>Error source: {s}</li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        );
    }
  };

  return (
    <ExperimentLayout
      boardShortName={selectedBoard.shortName}
      boardAccentColor={selectedBoard.accentColor}
      levelLabel={activeLevel?.shortLabel || `Class ${mapping.yearNumber}`}
      subjectName={selectedSubject.displayName}
      practicalNumber={mapping.practicalNumber}
      experimentTitle={mapping.officialTitle}
      sourceReference={`CBSE 2026–27 Section ${cbseSection} • ${sourcePdfRef}`}
      estimatedMinutes={experiment.estimatedMinutes}
      status={status}
      saved={progress?.saved ?? false}
      activeSection={activeSection}
      onSelectSection={setActiveSection}
      onBackToCatalogue={() => openExperiment(null)}
      onToggleSaved={() => toggleSaved(experiment.id)}
      checklist={checklist}
    >
      {renderSection()}
    </ExperimentLayout>
  );
};
