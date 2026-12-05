// framework/PhysicsLabShell.tsx
// Complete, consistent 19-aspect NCERT Class 11 Physics Virtual Laboratory Shell.
// Hosts each individual experiment's custom 3D apparatus, precision instrument visualizer,
// Guided Mode (action-validated), Independent Mode (manual check), custom Observation Table,
// dynamic Calculations, Graph Engine, Results, Discussion, Self-Assessment, Viva, and Printable Record.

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
  MessageSquare,
} from "lucide-react";
import { useAuth } from "@/lib/auth-client";
import { useIntermediateLabs } from "../context/IntermediateContext";
import { ExperimentLayout } from "./ExperimentLayout";
import { ExperimentSectionId, PracticalActivityChecklist } from "./types";
import { PhysicsGraphCard, PhysicsGraphSpec } from "./PhysicsGraphEngine";

export interface LabFormulaItem {
  name: string;
  formula: string;
  units: string;
  notes?: string;
}

export interface LabGuidedStep {
  title: string;
  instruction: string;
  hint: string;
  isComplete: boolean;
}

export interface LabIndependentChallenge {
  prompt: string;
  fields: {
    key: string;
    label: string;
    unit: string;
    expected: number;
    tolerance: number;
    hint: string;
  }[];
}

export interface LabVivaItem {
  id: string;
  topic: string;
  question: string;
  options: string[];
  correctIndex: number;
  modelAnswer: string;
  explanation: string;
}

export interface LabObservationColumn {
  key: string;
  label: string;
  align?: "left" | "right";
}

export interface LabObservationRow {
  id: string;
  cells: Record<string, string | number>;
}

export interface LabCalculationBlock {
  title: string;
  formula: string;
  substitution: string;
  result: string;
}

export interface LabResultCard {
  label: string;
  value: string;
  subtext?: string;
  tone?: "blue" | "emerald" | "indigo";
}

export interface PhysicsLabShellProps {
  experimentNumber: number;
  code: string;
  sourcePdfRef: string;
  overviewSummary: string;
  aim: string;
  apparatus: { name: string; spec: string }[];
  apparatusExplanation: string[];
  theory: string[];
  formulae: LabFormulaItem[];
  procedure: string[];
  precautions: string[];
  sourcesOfError: string[];
  discussion: string[];
  selfAssessment: string[];
  vivaQuestions: LabVivaItem[];

  // Live Interactive Lab Content (unique per experiment!)
  learningMode: "guided" | "independent";
  onChangeLearningMode: (m: "guided" | "independent") => void;
  guidedSteps: LabGuidedStep[];
  guidedCompleted: boolean;
  onCompleteGuided: () => void;
  independentChallenge: LabIndependentChallenge;
  independentPassed: boolean;
  onIndependentPassed: () => void;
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

export const PhysicsLabShell: React.FC<PhysicsLabShellProps> = ({
  experimentNumber,
  code,
  sourcePdfRef,
  overviewSummary,
  aim,
  apparatus,
  apparatusExplanation,
  theory,
  formulae,
  procedure,
  precautions,
  sourcesOfError,
  discussion,
  selfAssessment,
  vivaQuestions,
  learningMode,
  onChangeLearningMode,
  guidedSteps,
  guidedCompleted,
  onCompleteGuided,
  independentChallenge,
  independentPassed,
  onIndependentPassed,
  renderVirtualLab,
  observationColumns,
  observationRows,
  onDeleteRow,
  onClearRows,
  minTrialsRecommended = 3,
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
  const [indInputs, setIndInputs] = useState<Record<string, string>>({});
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
    const checks = independentChallenge.fields.map((f) => {
      const val = parseFloat(indInputs[f.key] ?? "");
      const ok = !Number.isNaN(val) && Math.abs(val - f.expected) <= f.tolerance;
      return { key: f.key, label: f.label, ok, hint: f.hint };
    });
    const passed = checks.every((c) => c.ok);
    setIndFeedback({ passed, checks });
    if (passed) onIndependentPassed();
  };

  const vivaScore = vivaQuestions.reduce(
    (acc, q) => acc + (vivaAnswers[q.id] === q.correctIndex ? 1 : 0),
    0
  );

  const curGuided = guidedSteps[Math.min(guidedStepIdx, guidedSteps.length - 1)];

  const readyToFinalize =
    observationRows.length >= Math.min(3, minTrialsRecommended) &&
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
                <FlaskConical className="w-4 h-4 text-blue-600" />
                <span className="text-xs sm:text-sm font-black text-slate-900">
                  Interactive 3D Virtual Physics Laboratory ({code})
                </span>
              </div>
              <div className="inline-flex rounded-xl bg-slate-100 p-1 self-start sm:self-auto">
                <button
                  type="button"
                  onClick={() => onChangeLearningMode("guided")}
                  className={`px-3 py-1.5 rounded-lg text-xs font-black flex items-center gap-1.5 cursor-pointer ${
                    learningMode === "guided"
                      ? "bg-blue-600 text-white shadow-xs"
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

            {/* Guided OR Independent Mode Panel */}
            {learningMode === "guided" && curGuided ? (
              <div className="bg-gradient-to-br from-blue-50/90 to-indigo-50/70 rounded-2xl border border-blue-200 p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Compass className="w-4 h-4 text-blue-600" />
                    <span className="text-xs sm:text-sm font-black text-blue-950">
                      Guided Step {guidedStepIdx + 1} of {guidedSteps.length}: {curGuided.title}
                    </span>
                  </div>
                  {guidedCompleted && (
                    <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 border border-emerald-300 text-emerald-800 text-[11px] font-black">
                      Guided Done ✓
                    </span>
                  )}
                </div>

                <div className="grid gap-1" style={{ gridTemplateColumns: `repeat(${guidedSteps.length}, minmax(0, 1fr))` }}>
                  {guidedSteps.map((s, i) => (
                    <button
                      key={i}
                      type="button"
                      onClick={() => setGuidedStepIdx(i)}
                      title={`Step ${i + 1}: ${s.title}`}
                      className={`h-2 rounded-full cursor-pointer transition-all ${
                        i === guidedStepIdx
                          ? "bg-blue-600 ring-2 ring-blue-300"
                          : s.isComplete
                          ? "bg-emerald-500"
                          : "bg-blue-200 hover:bg-blue-300"
                      }`}
                    />
                  ))}
                </div>

                <div className="bg-white rounded-xl border border-blue-200/80 p-3 flex items-start justify-between gap-2">
                  <div className="space-y-1">
                    <p className="text-xs text-slate-700 leading-relaxed">{curGuided.instruction}</p>
                    {!curGuided.isComplete && (
                      <p className="text-[11px] font-semibold text-blue-700">
                        Action Required: {curGuided.hint}
                      </p>
                    )}
                  </div>
                  {curGuided.isComplete && <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />}
                </div>

                <div className="flex items-center justify-between gap-2">
                  <button
                    type="button"
                    disabled={guidedStepIdx === 0}
                    onClick={() => setGuidedStepIdx((i) => Math.max(0, i - 1))}
                    className="px-3 py-1.5 rounded-xl bg-white border border-blue-200 text-xs font-bold text-slate-700 disabled:opacity-40 flex items-center gap-1 cursor-pointer"
                  >
                    <ChevronLeft className="w-3.5 h-3.5" />
                    <span>Prev</span>
                  </button>

                  {guidedStepIdx < guidedSteps.length - 1 ? (
                    <button
                      type="button"
                      onClick={() => setGuidedStepIdx((i) => Math.min(guidedSteps.length - 1, i + 1))}
                      className="px-3.5 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-black flex items-center gap-1 cursor-pointer"
                    >
                      <span>Next Step</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={onCompleteGuided}
                      className="px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black flex items-center gap-1 cursor-pointer"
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
                      Independent Practice Verification (No Auto-Fill!)
                    </span>
                  </div>
                  {independentPassed && (
                    <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 border border-emerald-300 text-emerald-800 text-[11px] font-black">
                      Verified Independently ✓
                    </span>
                  )}
                </div>

                <p className="text-xs text-amber-900">{independentChallenge.prompt}</p>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  {independentChallenge.fields.map((f) => (
                    <label key={f.key} className="block">
                      <span className="text-[11px] font-bold text-slate-700">
                        {f.label} ({f.unit})
                      </span>
                      <input
                        type="number"
                        step="any"
                        required
                        value={indInputs[f.key] ?? ""}
                        onChange={(e) =>
                          setIndInputs((prev) => ({ ...prev, [f.key]: e.target.value }))
                        }
                        placeholder={`Enter in ${f.unit}`}
                        className="mt-1 w-full px-2.5 py-1.5 rounded-xl bg-white border border-amber-300 text-xs font-mono font-bold text-slate-900"
                      />
                    </label>
                  ))}
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="submit"
                    className="px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-black cursor-pointer"
                  >
                    Verify Independent Calculations
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setIndInputs({});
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
                        ? "All independent calculations verified accurately!"
                        : "Check the highlighted fields below and retry:"}
                    </div>
                    {indFeedback.checks.map((c) => (
                      <div key={c.key} className="text-[11px]">
                        <strong>{c.ok ? "✓" : "✗"} {c.label}:</strong>{" "}
                        {c.ok ? "Accurate" : c.hint}
                      </div>
                    ))}
                  </div>
                )}
              </form>
            )}

            {/* Experiment's Unique 3D Apparatus + Controls + Precision Instrument */}
            {renderVirtualLab()}

            {/* Live Compact Graph Preview right inside Virtual Lab if experiment requires graphs & has ≥2 points */}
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
              <BookOpen className="w-5 h-5 text-blue-600" />
              <h2 className="text-lg font-display font-extrabold text-slate-900">
                Experiment {experimentNumber} ({code}) Overview
              </h2>
            </div>
            <p className="text-xs font-bold text-blue-700 bg-blue-50 border border-blue-200 rounded-xl px-3.5 py-2">
              Source Reference: {sourcePdfRef}
            </p>
            <p className="text-sm text-slate-700 leading-relaxed">{overviewSummary}</p>
            <div className="pt-2 space-y-2">
              <h3 className="text-xs font-black uppercase tracking-wider text-slate-400">
                Apparatus Explanation & Working Mechanism
              </h3>
              <ul className="space-y-1.5 text-xs sm:text-sm text-slate-700 list-disc pl-5">
                {apparatusExplanation.map((line, i) => (
                  <li key={i}>{line}</li>
                ))}
              </ul>
            </div>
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
          <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 space-y-4">
            <div className="flex items-center gap-2">
              <Wrench className="w-5 h-5 text-indigo-600" />
              <h2 className="text-lg font-display font-extrabold text-slate-900">
                Apparatus & Materials Required
              </h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {apparatus.map((item) => (
                <div key={item.name} className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
                  <div className="text-sm font-black text-slate-900">{item.name}</div>
                  <div className="text-xs text-slate-600 mt-0.5">{item.spec}</div>
                </div>
              ))}
            </div>
          </div>
        );

      case "theory":
        return (
          <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 space-y-4">
            <div className="flex items-center gap-2">
              <Lightbulb className="w-5 h-5 text-amber-500" />
              <h2 className="text-lg font-display font-extrabold text-slate-900">
                Theory & Physical Principle
              </h2>
            </div>
            <div className="space-y-3 text-sm text-slate-700 leading-relaxed">
              {theory.map((p, i) => (
                <p key={i}>{p}</p>
              ))}
            </div>
          </div>
        );

      case "formula":
        return (
          <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 space-y-4">
            <div className="flex items-center gap-2">
              <Sigma className="w-5 h-5 text-blue-600" />
              <h2 className="text-lg font-display font-extrabold text-slate-900">
                Formula Reference
              </h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {formulae.map((f) => (
                <div key={f.name} className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-black text-slate-800">{f.name}</span>
                    <span className="px-2 py-0.5 rounded bg-blue-50 text-blue-700 text-[10px] font-bold">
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
              <ListOrdered className="w-5 h-5 text-blue-600" />
              <h2 className="text-lg font-display font-extrabold text-slate-900">
                Detailed NCERT Experimental Procedure
              </h2>
            </div>
            <ol className="space-y-2.5">
              {procedure.map((step, i) => (
                <li key={i} className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-700">
                  <span className="w-5 h-5 rounded-full bg-blue-600 text-white text-[11px] font-black flex items-center justify-center shrink-0 mt-0.5">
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
                <Table2 className="w-5 h-5 text-blue-600" />
                <h2 className="text-base font-display font-extrabold text-slate-900">
                  Observation Table ({observationRows.length} Trials)
                </h2>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setActiveSection("virtual-lab")}
                  className="px-3 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-black cursor-pointer"
                >
                  + Take Reading in 3D Lab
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
                No observations recorded yet. Perform measurements in the 3D Virtual Lab to populate this NCERT table.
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
                          className={`py-2.5 px-3 font-black ${col.align === "right" ? "text-right" : "text-left"}`}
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
                            className={`py-2 px-3 ${col.align === "right" ? "text-right" : "text-left font-sans"}`}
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
                  Step-by-Step Calculations & Graphs
                </h2>
              </div>
              {calculations.length === 0 ? (
                <p className="text-xs text-slate-500">
                  Record experimental observations in the 3D Virtual Laboratory to generate live substituted calculations.
                </p>
              ) : (
                <div className="space-y-3">
                  {calculations.map((c, i) => (
                    <div key={i} className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-1 font-mono text-xs">
                      <div className="font-sans font-black text-slate-900">{c.title}</div>
                      <div className="text-slate-600">Formula: {c.formula}</div>
                      <div className="text-slate-800">{c.substitution}</div>
                      <div className="text-sm font-black text-indigo-700">⇒ {c.result}</div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {graphs.length > 0 && (
              <div className="space-y-4">
                <div className="flex items-center gap-2 px-1">
                  <TrendingUp className="w-5 h-5 text-blue-600" />
                  <h3 className="text-base font-display font-extrabold text-slate-900">
                    Dynamic NCERT Graph Analysis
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
                Experimental Results & Discussion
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
                    <div className="text-xl font-mono font-black">{r.value}</div>
                    {r.subtext && <div className="text-xs opacity-85">{r.subtext}</div>}
                  </div>
                );
              })}
            </div>

            {/* Discussion & Self-Assessment */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-3 border-t border-slate-100">
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                <div className="text-xs font-black uppercase text-slate-700 flex items-center gap-1.5">
                  <MessageSquare className="w-3.5 h-3.5 text-blue-600" />
                  <span>NCERT Discussion</span>
                </div>
                <ul className="list-disc pl-4 space-y-1.5 text-xs text-slate-700">
                  {discussion.map((d, i) => (
                    <li key={i}>{d}</li>
                  ))}
                </ul>
              </div>
              <div className="p-4 rounded-xl bg-amber-50/70 border border-amber-200 space-y-2">
                <div className="text-xs font-black uppercase text-amber-800">
                  NCERT Self-Assessment Prompts
                </div>
                <ol className="list-decimal pl-4 space-y-1.5 text-xs text-amber-950">
                  {selfAssessment.map((q, i) => (
                    <li key={i}>{q}</li>
                  ))}
                </ol>
              </div>
            </div>
          </div>
        );

      case "precautions":
        return (
          <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3">
            <div className="flex items-center gap-2">
              <ShieldAlert className="w-5 h-5 text-emerald-600" />
              <h2 className="text-lg font-display font-extrabold text-slate-900">Precautions</h2>
            </div>
            <ul className="space-y-2">
              {precautions.map((p, i) => (
                <li key={i} className="p-3 rounded-xl bg-emerald-50/60 border border-emerald-200 text-xs sm:text-sm text-emerald-950">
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
              <h2 className="text-lg font-display font-extrabold text-slate-900">Sources of Error</h2>
            </div>
            <ul className="space-y-2">
              {sourcesOfError.map((s, i) => (
                <li key={i} className="p-3 rounded-xl bg-amber-50/70 border border-amber-200 text-xs sm:text-sm text-amber-950">
                  <strong>({i + 1})</strong> {s}
                </li>
              ))}
            </ul>
          </div>
        );

      case "viva":
        return (
          <div className="space-y-4">
            <div className="bg-white rounded-2xl border border-slate-200 p-4 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <HelpCircle className="w-5 h-5 text-purple-600" />
                <h2 className="text-lg font-display font-extrabold text-slate-900">
                  Viva Voce ({vivaQuestions.length} NCERT Questions)
                </h2>
              </div>
              <div className="flex items-center gap-2">
                <span className="px-3 py-1 rounded-xl bg-purple-50 border border-purple-200 text-xs font-black text-purple-800">
                  Best: {vivaBest}/{vivaQuestions.length}
                </span>
                <div className="inline-flex rounded-xl bg-slate-100 p-1">
                  <button
                    type="button"
                    onClick={() => setVivaTab("mcq")}
                    className={`px-3 py-1 rounded-lg text-xs font-bold cursor-pointer ${
                      vivaTab === "mcq" ? "bg-white text-slate-900" : "text-slate-600"
                    }`}
                  >
                    MCQ Quiz
                  </button>
                  <button
                    type="button"
                    onClick={() => setVivaTab("oral")}
                    className={`px-3 py-1 rounded-lg text-xs font-bold cursor-pointer ${
                      vivaTab === "oral" ? "bg-white text-slate-900" : "text-slate-600"
                    }`}
                  >
                    Oral Practice
                  </button>
                </div>
              </div>
            </div>

            {vivaTab === "mcq" ? (
              <div className="space-y-3">
                {vivaSubmitted && (
                  <div className="p-4 rounded-2xl bg-purple-600 text-white flex items-center justify-between">
                    <div className="text-sm font-black">
                      Viva Score: {vivaScore}/{vivaQuestions.length} (
                      {Math.round((vivaScore / vivaQuestions.length) * 100)}%)
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setVivaAnswers({});
                        setVivaSubmitted(false);
                      }}
                      className="px-3 py-1.5 rounded-xl bg-white/20 text-xs font-black flex items-center gap-1 cursor-pointer"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>Retry</span>
                    </button>
                  </div>
                )}

                {vivaQuestions.map((q, idx) => {
                  const chosen = vivaAnswers[q.id];
                  return (
                    <div key={q.id} className="bg-white rounded-2xl border border-slate-200 p-4 space-y-2">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <span className="px-2 py-0.5 rounded bg-slate-100 text-[10px] font-black text-slate-600 uppercase">
                            Q{idx + 1} • {q.topic}
                          </span>
                          <div className="text-xs sm:text-sm font-bold text-slate-900 mt-1">
                            {q.question}
                          </div>
                        </div>
                        {vivaSubmitted &&
                          (chosen === q.correctIndex ? (
                            <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                          ) : (
                            <XCircle className="w-5 h-5 text-rose-600 shrink-0" />
                          ))}
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {q.options.map((opt, oi) => {
                          let cls = "bg-slate-50 hover:bg-slate-100 border-slate-200 text-slate-700";
                          if (vivaSubmitted) {
                            if (oi === q.correctIndex) cls = "bg-emerald-50 border-emerald-500 text-emerald-950 font-bold";
                            else if (chosen === oi) cls = "bg-rose-50 border-rose-400 text-rose-900";
                          } else if (chosen === oi) {
                            cls = "bg-blue-50 border-blue-500 text-blue-950 font-bold";
                          }
                          return (
                            <button
                              key={oi}
                              type="button"
                              disabled={vivaSubmitted}
                              onClick={() => setVivaAnswers((p) => ({ ...p, [q.id]: oi }))}
                              className={`p-2.5 rounded-xl border text-left text-xs cursor-pointer ${cls}`}
                            >
                              <strong>{String.fromCharCode(65 + oi)}.</strong> {opt}
                            </button>
                          );
                        })}
                      </div>
                      {vivaSubmitted && (
                        <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-700">
                          <strong>Explanation:</strong> {q.explanation}
                        </div>
                      )}
                    </div>
                  );
                })}

                {!vivaSubmitted && (
                  <div className="flex justify-end">
                    <button
                      type="button"
                      disabled={Object.keys(vivaAnswers).length === 0}
                      onClick={() => {
                        setVivaSubmitted(true);
                        recordVivaScore(experiment.id, vivaScore, vivaQuestions.length);
                      }}
                      className="px-5 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-700 disabled:opacity-40 text-white text-xs font-black cursor-pointer"
                    >
                      Submit Viva & Save Score
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="space-y-2.5">
                {vivaQuestions.map((q, idx) => {
                  const open = revealedOral.has(q.id);
                  return (
                    <div key={q.id} className="bg-white rounded-2xl border border-slate-200 p-4 space-y-2">
                      <div className="flex items-start justify-between gap-2">
                        <div className="text-xs sm:text-sm font-bold text-slate-900">
                          Q{idx + 1}. {q.question}
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            setRevealedOral((prev) => {
                              const n = new Set(prev);
                              if (n.has(q.id)) n.delete(q.id);
                              else n.add(q.id);
                              return n;
                            })
                          }
                          className="px-3 py-1 rounded-lg bg-slate-100 text-xs font-bold shrink-0 cursor-pointer"
                        >
                          {open ? "Hide" : "Model Answer"}
                        </button>
                      </div>
                      {open && (
                        <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-950">
                          {q.modelAnswer}
                        </div>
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
            <div className="bg-white rounded-2xl border border-slate-200 p-4 flex flex-wrap items-center justify-between gap-2 print:hidden">
              <div className="flex items-center gap-2">
                <FileText className="w-5 h-5 text-slate-800" />
                <h2 className="text-base font-display font-extrabold text-slate-900">
                  Digital Practical Record Book ({code})
                </h2>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-black flex items-center gap-1.5 cursor-pointer"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>Print / Save PDF</span>
                </button>
                <button
                  type="button"
                  disabled={!readyToFinalize || status === "completed"}
                  onClick={() => markStatus(experiment.id, "completed")}
                  className={`px-3.5 py-2 rounded-xl text-xs font-black flex items-center gap-1.5 ${
                    status === "completed"
                      ? "bg-emerald-100 text-emerald-800 border border-emerald-300"
                      : readyToFinalize
                      ? "bg-emerald-600 hover:bg-emerald-700 text-white cursor-pointer"
                      : "bg-slate-100 text-slate-400 border border-slate-200 cursor-not-allowed"
                  }`}
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>{status === "completed" ? "Completed ✓" : "Finalize Record"}</span>
                </button>
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-slate-300 p-6 sm:p-8 space-y-5 print:border-0 print:p-0">
              <div className="border-b-2 border-slate-900 pb-3 flex flex-wrap justify-between gap-2">
                <div>
                  <div className="text-[11px] font-black uppercase text-slate-500">
                    KinderKidsSpace • NCERT Class 11 Physics Practical Record
                  </div>
                  <h3 className="text-lg font-display font-black mt-0.5">
                    {mapping.practicalNumber}: {mapping.officialTitle}
                  </h3>
                  <div className="text-xs text-slate-600">
                    {selectedBoard.name} • {activeLevel?.label || "Class 11"} • {sourcePdfRef}
                  </div>
                </div>
                <div className="text-xs text-slate-700 sm:text-right">
                  <div>Student: <strong>{username || email || "Student Learner"}</strong></div>
                  <div>Date: <strong>{new Date().toLocaleDateString()}</strong></div>
                  <div>Viva: <strong>{vivaBest}/{vivaQuestions.length}</strong></div>
                </div>
              </div>

              <div className="text-xs space-y-1">
                <div className="font-black uppercase text-slate-800">1. Aim</div>
                <p className="text-slate-700">{aim}</p>
              </div>

              <div className="text-xs space-y-1">
                <div className="font-black uppercase text-slate-800">2. Apparatus</div>
                <p className="text-slate-700">{apparatus.map((a) => a.name).join(", ")}.</p>
              </div>

              <div className="text-xs space-y-1">
                <div className="font-black uppercase text-slate-800">3. Formulae</div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 font-mono">
                  {formulae.map((f) => (
                    <div key={f.name} className="p-2 rounded bg-slate-50 border border-slate-200">
                      {f.name}: <strong>{f.formula}</strong>
                    </div>
                  ))}
                </div>
              </div>

              <div className="text-xs space-y-1.5">
                <div className="font-black uppercase text-slate-800">4. Recorded Observations</div>
                {observationRows.length === 0 ? (
                  <p className="italic text-slate-500">No readings recorded yet.</p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full border-collapse border border-slate-300 text-xs font-mono">
                      <thead>
                        <tr className="bg-slate-100">
                          <th className="border border-slate-300 px-2 py-1 text-left">S.No</th>
                          {observationColumns.map((c) => (
                            <th key={c.key} className="border border-slate-300 px-2 py-1 text-left">
                              {c.label}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {observationRows.map((r, i) => (
                          <tr key={r.id}>
                            <td className="border border-slate-300 px-2 py-1">{i + 1}</td>
                            {observationColumns.map((c) => (
                              <td key={c.key} className="border border-slate-300 px-2 py-1">
                                {r.cells[c.key] ?? "—"}
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>

              {graphs.length > 0 && observationRows.length >= 2 && (
                <div className="space-y-2">
                  <div className="text-xs font-black uppercase text-slate-800">5. Plotted Graph(s)</div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {graphs.map((g) => (
                      <PhysicsGraphCard key={g.id} spec={g} />
                    ))}
                  </div>
                </div>
              )}

              <div className="text-xs space-y-1">
                <div className="font-black uppercase text-slate-800">6. Result</div>
                <ul className="list-disc pl-5 space-y-0.5 text-slate-800">
                  {results.map((r, i) => (
                    <li key={i}>
                      <strong>{r.label}:</strong> {r.value} {r.subtext ? `(${r.subtext})` : ""}
                    </li>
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
      levelLabel={activeLevel?.shortLabel || "Class 11"}
      subjectName={selectedSubject.displayName}
      practicalNumber={mapping.practicalNumber}
      experimentTitle={mapping.officialTitle}
      sourceReference={sourcePdfRef}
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
