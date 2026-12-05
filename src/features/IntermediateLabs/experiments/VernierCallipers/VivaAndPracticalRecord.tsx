// experiments/VernierCallipers/VivaAndPracticalRecord.tsx
// Section 13: Interactive 14-Question NCERT Viva Module (MCQ + Short-Answer Practice)
// Section 14: Printable/Exportable Digital Practical Record Book with Authentic Completion Gating

import React, { useState } from "react";
import {
  HelpCircle,
  CheckCircle2,
  XCircle,
  RotateCcw,
  FileText,
  Printer,
  BookOpen,
  Award,
  AlertCircle,
} from "lucide-react";
import { NCERT_VERNIER_SECTIONS, VERNIER_VIVA_QUESTIONS } from "./vernierContent";
import {
  LAB_SPECIMENS,
  ObservationTrial,
  VernierReadingBreakdown,
  computeBeakerVolume,
  computeBlockDensity,
  computeMean,
  formatCm,
  formatSignedCm,
} from "./vernierEngine";
import { PracticalActivityChecklist } from "../../framework/types";

// =============================================================================
// SECTION 13: INTERACTIVE VIVA MODULE (14 NCERT QUESTIONS)
// =============================================================================

interface VivaModuleSectionProps {
  bestScore: number;
  onSaveScore: (score: number, total: number) => void;
}

export const VivaModuleSection: React.FC<VivaModuleSectionProps> = ({
  bestScore,
  onSaveScore,
}) => {
  const [practiceTab, setPracticeTab] = useState<"mcq" | "short">("mcq");
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, number>>({});
  const [submitted, setSubmitted] = useState(false);
  const [revealedShortIds, setRevealedShortIds] = useState<Set<string>>(new Set());

  const total = VERNIER_VIVA_QUESTIONS.length;
  const answeredCount = Object.keys(selectedAnswers).length;

  const currentScore = VERNIER_VIVA_QUESTIONS.reduce(
    (acc, q) => acc + (selectedAnswers[q.id] === q.correctIndex ? 1 : 0),
    0
  );

  const handleSubmitQuiz = () => {
    setSubmitted(true);
    onSaveScore(currentScore, total);
  };

  const handleResetQuiz = () => {
    setSelectedAnswers({});
    setSubmitted(false);
  };

  const toggleShortReveal = (id: string) => {
    setRevealedShortIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  return (
    <div className="space-y-4">
      <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <HelpCircle className="w-5 h-5 text-purple-600" />
            <h2 className="text-lg font-display font-extrabold text-slate-900">
              Section 13: Board Practical Viva Voce ({total} Questions)
            </h2>
          </div>
          <p className="text-xs text-slate-600 mt-0.5">
            Covers Vernier principle, Least Count, positive/negative zero error, external/internal jaws, depth rod, parallax, and NCERT exercises.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div className="px-3 py-1.5 rounded-xl bg-purple-50 border border-purple-200 text-xs font-black text-purple-800">
            Best Score: {bestScore}/{total}
          </div>
          <div className="inline-flex rounded-xl bg-slate-100 p-1">
            <button
              type="button"
              onClick={() => setPracticeTab("mcq")}
              className={`px-3 py-1 rounded-lg text-xs font-bold cursor-pointer ${
                practiceTab === "mcq" ? "bg-white text-slate-900 shadow-2xs" : "text-slate-600"
              }`}
            >
              MCQ Quiz
            </button>
            <button
              type="button"
              onClick={() => setPracticeTab("short")}
              className={`px-3 py-1 rounded-lg text-xs font-bold cursor-pointer ${
                practiceTab === "short" ? "bg-white text-slate-900 shadow-2xs" : "text-slate-600"
              }`}
            >
              Oral Short-Answer
            </button>
          </div>
        </div>
      </div>

      {practiceTab === "mcq" ? (
        <div className="space-y-3">
          {submitted && (
            <div className="p-4 rounded-2xl bg-gradient-to-r from-purple-600 to-indigo-600 text-white flex flex-wrap items-center justify-between gap-3 shadow-xs">
              <div className="flex items-center gap-2.5">
                <Award className="w-6 h-6 text-amber-300" />
                <div>
                  <div className="text-sm font-black">
                    Viva Score: {currentScore} / {total} ({Math.round((currentScore / total) * 100)}%)
                  </div>
                  <div className="text-xs text-purple-100">
                    {currentScore >= Math.ceil(total * 0.75)
                      ? "Board-exam ready! Your best viva score has been saved to your dashboard."
                      : "Review the explanations below and retry to achieve ≥ 75% mastery."}
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={handleResetQuiz}
                className="px-3.5 py-2 rounded-xl bg-white/15 hover:bg-white/25 text-white text-xs font-black flex items-center gap-1.5 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Retry Viva</span>
              </button>
            </div>
          )}

          {VERNIER_VIVA_QUESTIONS.map((q, idx) => {
            const chosen = selectedAnswers[q.id];
            const isCorrect = chosen === q.correctIndex;
            return (
              <div
                key={q.id}
                className="bg-white rounded-2xl border border-slate-200 p-4 space-y-2.5 shadow-2xs"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-600 text-[10px] font-black uppercase">
                      Q{idx + 1} • {q.topic}
                    </span>
                    <h3 className="text-xs sm:text-sm font-bold text-slate-900 mt-1.5 leading-snug">
                      {q.question}
                    </h3>
                  </div>
                  {submitted &&
                    (isCorrect ? (
                      <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                    ) : (
                      <XCircle className="w-5 h-5 text-rose-600 shrink-0" />
                    ))}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {q.options.map((opt, optIdx) => {
                    const isPicked = chosen === optIdx;
                    let cls =
                      "bg-slate-50 hover:bg-slate-100 border-slate-200 text-slate-700";
                    if (submitted) {
                      if (optIdx === q.correctIndex) {
                        cls = "bg-emerald-50 border-emerald-500 text-emerald-950 font-bold";
                      } else if (isPicked) {
                        cls = "bg-rose-50 border-rose-400 text-rose-900";
                      }
                    } else if (isPicked) {
                      cls = "bg-blue-50 border-blue-500 text-blue-950 font-bold";
                    }

                    return (
                      <button
                        key={optIdx}
                        type="button"
                        disabled={submitted}
                        onClick={() =>
                          setSelectedAnswers((prev) => ({ ...prev, [q.id]: optIdx }))
                        }
                        className={`p-2.5 rounded-xl border text-left text-xs transition-all cursor-pointer disabled:cursor-default ${cls}`}
                      >
                        <span className="font-black mr-1.5">
                          {String.fromCharCode(65 + optIdx)}.
                        </span>
                        <span>{opt}</span>
                      </button>
                    );
                  })}
                </div>

                {submitted && (
                  <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-700">
                    <strong className="text-slate-900">Explanation:</strong> {q.explanation}
                  </div>
                )}
              </div>
            );
          })}

          {!submitted && (
            <div className="flex items-center justify-between bg-white rounded-2xl border border-slate-200 p-4">
              <span className="text-xs font-bold text-slate-600">
                Answered {answeredCount} of {total} questions
              </span>
              <button
                type="button"
                disabled={answeredCount === 0}
                onClick={handleSubmitQuiz}
                className="px-5 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-700 disabled:opacity-40 text-white text-xs font-black cursor-pointer transition-colors"
              >
                Submit Viva Answers & Save Score
              </button>
            </div>
          )}
        </div>
      ) : (
        <div className="space-y-3">
          {VERNIER_VIVA_QUESTIONS.map((q, idx) => {
            const open = revealedShortIds.has(q.id);
            return (
              <div
                key={q.id}
                className="bg-white rounded-2xl border border-slate-200 p-4 space-y-2 shadow-2xs"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="px-2 py-0.5 rounded-md bg-purple-50 text-purple-700 text-[10px] font-black uppercase">
                      Viva Q{idx + 1} • {q.topic}
                    </span>
                    <div className="text-xs sm:text-sm font-bold text-slate-900 mt-1">
                      {q.question}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => toggleShortReveal(q.id)}
                    className="px-3 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold shrink-0 cursor-pointer"
                  >
                    {open ? "Hide Answer" : "Model Answer"}
                  </button>
                </div>
                {open && (
                  <div className="p-3 rounded-xl bg-emerald-50/70 border border-emerald-200 text-xs text-emerald-950 leading-relaxed">
                    <strong>Examiner Model Answer:</strong> {q.shortAnswerModel}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

// =============================================================================
// SECTION 14: DIGITAL PRACTICAL RECORD BOOK (PRINT / PDF EXPORTABLE)
// =============================================================================

interface PracticalRecordSectionProps {
  studentName: string;
  boardName: string;
  levelLabel: string;
  practicalNumber: string;
  experimentTitle: string;
  trials: ObservationTrial[];
  currentReading: VernierReadingBreakdown;
  checklist: PracticalActivityChecklist;
  isCompleted: boolean;
  onMarkComplete: () => void;
}

export const PracticalRecordSection: React.FC<PracticalRecordSectionProps> = ({
  studentName,
  boardName,
  levelLabel,
  practicalNumber,
  experimentTitle,
  trials,
  currentReading,
  checklist,
  isCompleted,
  onMarkComplete,
}) => {
  const milestones = [
    { label: "Zero Error Calibrated / Practiced", done: checklist.zeroErrorPracticed },
    {
      label: "Guided Lab or Independent Reading Completed",
      done: checklist.guidedModeCompleted || checklist.independentTrialPassed,
    },
    {
      label: `At Least 3 Real Observations Recorded (${checklist.observationsRecorded}/3)`,
      done: checklist.observationsRecorded >= 3,
    },
    {
      label: `Viva Voce Attempted (${checklist.vivaBestScore}/${checklist.vivaTotalQuestions})`,
      done: checklist.vivaAttempted,
    },
  ];
  const readyToFinalize = milestones.every((m) => m.done);

  // Derived real results for record book
  const extTrials = trials.filter((t) => t.tableCategory === "external_body");
  const extMean = computeMean(extTrials.map((t) => t.correctedCm));

  const blockL = computeMean(
    trials.filter((t) => t.specimenId === "rect_block" && t.dimensionKey === "length").map((t) => t.correctedCm)
  );
  const blockB = computeMean(
    trials.filter((t) => t.specimenId === "rect_block" && t.dimensionKey === "breadth").map((t) => t.correctedCm)
  );
  const blockH = computeMean(
    trials.filter((t) => t.specimenId === "rect_block" && t.dimensionKey === "height").map((t) => t.correctedCm)
  );
  const blockSpec = LAB_SPECIMENS.find((s) => s.id === "rect_block")!;
  const blockDensity =
    blockL && blockB && blockH
      ? computeBlockDensity(blockL, blockB, blockH, blockSpec.massGrams ?? 136.5)
      : null;

  const vesselD = computeMean(
    trials.filter((t) => t.dimensionKey === "internal_diameter").map((t) => t.correctedCm)
  );
  const vesselH = computeMean(
    trials.filter((t) => t.dimensionKey === "internal_depth").map((t) => t.correctedCm)
  );
  const vesselVol = vesselD && vesselH ? computeBeakerVolume(vesselD, vesselH) : null;

  return (
    <div className="space-y-4">
      {/* Completion Gate & Export Toolbar (hidden when printing) */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 space-y-3 print:hidden">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <FileText className="w-5 h-5 text-slate-800" />
            <h2 className="text-lg font-display font-extrabold text-slate-900">
              Section 14: Digital Practical Record Book
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => window.print()}
              className="px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-black flex items-center gap-1.5 cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print / Save as PDF</span>
            </button>

            <button
              type="button"
              disabled={!readyToFinalize || isCompleted}
              onClick={onMarkComplete}
              className={`px-3.5 py-2 rounded-xl text-xs font-black flex items-center gap-1.5 transition-colors ${
                isCompleted
                  ? "bg-emerald-100 text-emerald-800 border border-emerald-300 cursor-default"
                  : readyToFinalize
                  ? "bg-emerald-600 hover:bg-emerald-700 text-white cursor-pointer"
                  : "bg-slate-100 text-slate-400 border border-slate-200 cursor-not-allowed"
              }`}
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>{isCompleted ? "Experiment Completed ✓" : "Finalize Practical Record"}</span>
            </button>
          </div>
        </div>

        {/* Authentic Completion Gating Checklist */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
          {milestones.map((m) => (
            <div
              key={m.label}
              className={`p-2.5 rounded-xl border text-xs font-bold flex items-center gap-2 ${
                m.done
                  ? "bg-emerald-50 border-emerald-200 text-emerald-900"
                  : "bg-slate-50 border-slate-200 text-slate-500"
              }`}
            >
              {m.done ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              ) : (
                <AlertCircle className="w-4 h-4 text-slate-400 shrink-0" />
              )}
              <span>{m.label}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Formatted Printable Record Sheet */}
      <div className="bg-white rounded-2xl border border-slate-300 shadow-sm p-6 sm:p-8 space-y-6 text-slate-900 print:border-0 print:shadow-none print:p-0">
        {/* Record Sheet Header */}
        <div className="border-b-2 border-slate-900 pb-4 flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <div className="text-[11px] font-black uppercase tracking-widest text-slate-500 flex items-center gap-1.5">
              <BookOpen className="w-3.5 h-3.5" />
              <span>KinderKidsSpace Intermediate Physics Practical Record</span>
            </div>
            <h3 className="text-xl font-display font-black mt-1">
              {practicalNumber}: {experimentTitle}
            </h3>
            <p className="text-xs text-slate-600 mt-0.5">
              Board: <strong>{boardName}</strong> • Class: <strong>{levelLabel}</strong> • Reference: NCERT Class 11 Physics Lab Manual (2025–26, E1)
            </p>
          </div>
          <div className="text-xs text-slate-700 sm:text-right space-y-0.5">
            <div>
              Student: <strong>{studentName}</strong>
            </div>
            <div>
              Date: <strong>{new Date().toLocaleDateString()}</strong>
            </div>
            <div>
              Viva Best Score:{" "}
              <strong>
                {checklist.vivaBestScore}/{checklist.vivaTotalQuestions}
              </strong>
            </div>
          </div>
        </div>

        {/* 1. Aim */}
        <section className="space-y-1.5">
          <h4 className="text-sm font-black uppercase tracking-wide text-slate-800">1. Aim</h4>
          <ul className="list-disc pl-5 text-xs space-y-1 text-slate-700">
            {NCERT_VERNIER_SECTIONS.aims.map((a, i) => (
              <li key={i}>{a}</li>
            ))}
          </ul>
        </section>

        {/* 2. Apparatus Required */}
        <section className="space-y-1.5">
          <h4 className="text-sm font-black uppercase tracking-wide text-slate-800">
            2. Apparatus Required
          </h4>
          <p className="text-xs text-slate-700">
            {NCERT_VERNIER_SECTIONS.apparatus.map((a) => a.name).join(", ")}.
          </p>
        </section>

        {/* 3. Principle & Formulae */}
        <section className="space-y-1.5">
          <h4 className="text-sm font-black uppercase tracking-wide text-slate-800">
            3. Theory & Formulae
          </h4>
          <p className="text-xs text-slate-700 leading-relaxed">
            {NCERT_VERNIER_SECTIONS.theoryParagraphs[1]}
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1 font-mono text-xs">
            {NCERT_VERNIER_SECTIONS.formulae.slice(0, 6).map((f) => (
              <div key={f.name} className="p-2 rounded-lg bg-slate-50 border border-slate-200">
                <div className="font-sans text-[11px] font-bold text-slate-500">{f.name}</div>
                <div className="font-bold text-slate-900">{f.formula}</div>
              </div>
            ))}
          </div>
        </section>

        {/* 4. Observations */}
        <section className="space-y-2">
          <h4 className="text-sm font-black uppercase tracking-wide text-slate-800">
            4. Observations
          </h4>
          <div className="text-xs font-mono bg-slate-50 border border-slate-200 rounded-lg p-3 flex flex-wrap gap-4">
            <span>
              Least Count (LC) = <strong>{currentReading.leastCountCm} cm</strong>
            </span>
            <span>
              Zero Error ={" "}
              <strong>{formatSignedCm(currentReading.zeroErrorCm, currentReading.leastCountCm)} cm</strong>
            </span>
            <span>
              Zero Correction ={" "}
              <strong>
                {formatSignedCm(currentReading.zeroCorrectionCm, currentReading.leastCountCm)} cm
              </strong>
            </span>
          </div>

          {trials.length === 0 ? (
            <p className="text-xs italic text-slate-500">
              No measurements recorded yet. Complete trials in the Virtual Laboratory to populate your official observation table.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full border-collapse border border-slate-300 text-xs">
                <thead>
                  <tr className="bg-slate-100">
                    <th className="border border-slate-300 px-2 py-1.5 text-left">S.No</th>
                    <th className="border border-slate-300 px-2 py-1.5 text-left">Object & Dimension</th>
                    <th className="border border-slate-300 px-2 py-1.5 text-right">MSR (cm)</th>
                    <th className="border border-slate-300 px-2 py-1.5 text-right">n</th>
                    <th className="border border-slate-300 px-2 py-1.5 text-right">VSR (cm)</th>
                    <th className="border border-slate-300 px-2 py-1.5 text-right">Observed (cm)</th>
                    <th className="border border-slate-300 px-2 py-1.5 text-right">Corrected (cm)</th>
                  </tr>
                </thead>
                <tbody className="font-mono">
                  {trials.map((t, i) => (
                    <tr key={t.id}>
                      <td className="border border-slate-300 px-2 py-1">{i + 1}</td>
                      <td className="border border-slate-300 px-2 py-1 font-sans">
                        {t.specimenName} ({t.dimensionLabel})
                      </td>
                      <td className="border border-slate-300 px-2 py-1 text-right">
                        {formatCm(t.msrCm, t.leastCountCm)}
                      </td>
                      <td className="border border-slate-300 px-2 py-1 text-right">
                        {t.coincidingDiv}
                      </td>
                      <td className="border border-slate-300 px-2 py-1 text-right">
                        {formatCm(t.vsrCm, t.leastCountCm)}
                      </td>
                      <td className="border border-slate-300 px-2 py-1 text-right">
                        {formatCm(t.observedCm, t.leastCountCm)}
                      </td>
                      <td className="border border-slate-300 px-2 py-1 text-right font-bold">
                        {formatCm(t.correctedCm, t.leastCountCm)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        {/* 5. Result */}
        <section className="space-y-1.5">
          <h4 className="text-sm font-black uppercase tracking-wide text-slate-800">5. Result</h4>
          <ul className="list-disc pl-5 text-xs space-y-1 text-slate-800 font-medium">
            <li>
              External Body Diameter:{" "}
              <strong>
                {extMean !== null ? `${extMean.toFixed(2)} cm (${extMean.toFixed(2)} × 10⁻² m)` : "Pending measurements"}
              </strong>
            </li>
            <li>
              Rectangular Block Density:{" "}
              <strong>
                {blockDensity
                  ? `${blockDensity.densityGcm3.toFixed(2)} g/cm³ (${blockDensity.densityKgM3.toFixed(0)} kg m⁻³)`
                  : "Pending l, b, h measurements"}
              </strong>
            </li>
            <li>
              Hollow Beaker / Calorimeter Internal Volume:{" "}
              <strong>
                {vesselVol
                  ? `${vesselVol.volumeCm3.toFixed(2)} cm³ (${vesselVol.volumeCm3.toFixed(2)} × 10⁻⁶ m³)`
                  : "Pending internal diameter & depth measurements"}
              </strong>
            </li>
          </ul>
        </section>

        {/* 6. Precautions & Sources of Error */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 border-t border-slate-200">
          <section className="space-y-1">
            <h4 className="text-xs font-black uppercase tracking-wide text-slate-800">
              6. Precautions
            </h4>
            <ul className="list-disc pl-4 text-[11px] space-y-1 text-slate-700">
              {NCERT_VERNIER_SECTIONS.precautions.slice(0, 4).map((p, i) => (
                <li key={i}>{p}</li>
              ))}
            </ul>
          </section>
          <section className="space-y-1">
            <h4 className="text-xs font-black uppercase tracking-wide text-slate-800">
              7. Sources of Error
            </h4>
            <ul className="list-disc pl-4 text-[11px] space-y-1 text-slate-700">
              {NCERT_VERNIER_SECTIONS.sourcesOfError.slice(0, 4).map((e, i) => (
                <li key={i}>{e}</li>
              ))}
            </ul>
          </section>
        </div>
      </div>
    </div>
  );
};
