// components/ExperimentDetailPreview.tsx
// Structured Experiment Workspace shell (Phase 1 foundation displaying Board-mapped Header,
// Aim, Apparatus, Theory & Formulas, Procedure, Precautions, Sources of Error & Interactive Viva Preview;
// cleanly extensible for full KaTeX, Simulators, Observation Tables, Calculators, Graphs & Record PDF in Phases 3-5).

import React, { useState } from "react";
import {
  ArrowLeft,
  Bookmark,
  CheckCircle2,
  ClipboardList,
  FlaskConical,
  AlertTriangle,
  HelpCircle,
  BookOpen,
  Sparkles,
} from "lucide-react";
import { useIntermediateLabs } from "../context/IntermediateContext";

export const ExperimentDetailPreview: React.FC = () => {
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

  const [revealedViva, setRevealedViva] = useState<Record<string, boolean>>({});

  if (!activeExperimentEntry || !selectedBoard || !selectedSubject) return null;

  const { mapping, experiment } = activeExperimentEntry;
  const activeLevel = selectedBoard.levels.find((l) => l.yearNumber === mapping.yearNumber);
  const prog = getProgress(experiment.id);
  const isCompleted = prog?.status === "completed";
  const isSaved = !!prog?.saved;

  return (
    <div className="space-y-5 pb-8">
      {/* Section 1: Official Board-Mapped Experiment Header */}
      <div className="rounded-3xl bg-white border border-slate-200 p-5 sm:p-6 shadow-2xs space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <button
            onClick={() => openExperiment(null)}
            className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-black flex items-center gap-1.5 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to {selectedSubject.displayName} Catalogue</span>
          </button>

          <div className="flex items-center gap-2">
            <button
              onClick={() => toggleSaved(experiment.id)}
              className={`px-3 py-1.5 rounded-xl border text-xs font-bold flex items-center gap-1.5 cursor-pointer ${
                isSaved
                  ? "bg-amber-50 border-amber-300 text-amber-800"
                  : "bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100"
              }`}
            >
              <Bookmark className={`w-3.5 h-3.5 ${isSaved ? "fill-amber-500 text-amber-500" : ""}`} />
              <span>{isSaved ? "Saved" : "Save"}</span>
            </button>

            <button
              onClick={() =>
                markStatus(experiment.id, isCompleted ? "in_progress" : "completed")
              }
              className={`px-3.5 py-1.5 rounded-xl text-xs font-black flex items-center gap-1.5 cursor-pointer ${
                isCompleted
                  ? "bg-emerald-600 text-white"
                  : "bg-slate-900 hover:bg-black text-white"
              }`}
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>{isCompleted ? "Completed ✅" : "Mark Completed"}</span>
            </button>
          </div>
        </div>

        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-black">
            <span
              className="px-2.5 py-0.5 rounded-full text-white"
              style={{ backgroundColor: selectedBoard.accentColor }}
            >
              {selectedBoard.shortName}
            </span>
            <span className="px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700">
              {activeLevel?.label}
            </span>
            <span className="px-2.5 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800">
              {selectedSubject.displayName}
            </span>
            <span className="px-2.5 py-0.5 rounded-full bg-slate-900 text-white font-mono">
              {mapping.practicalNumber}
            </span>
            {mapping.marks != null && (
              <span className="px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-900">
                {mapping.marks} Marks
              </span>
            )}
          </div>

          <h1 className="text-xl sm:text-2xl font-display font-extrabold text-slate-900 leading-snug">
            {mapping.officialTitle}
          </h1>
          <p className="text-xs text-slate-500">
            Master Library ID: <code className="font-mono text-slate-700">{experiment.id}</code> • Shared reusable practical mapped cleanly for {selectedBoard.shortName}.
          </p>
        </div>
      </div>

      {/* Section 2 & 3: Aim & Apparatus */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="rounded-3xl bg-white border border-slate-200 p-5 shadow-2xs space-y-2">
          <h2 className="text-sm font-display font-extrabold text-blue-800 uppercase tracking-wider flex items-center gap-1.5">
            <BookOpen className="w-4 h-4" />
            <span>Aim</span>
          </h2>
          <p className="text-sm text-slate-700 leading-relaxed font-medium">{experiment.aim}</p>
        </div>

        <div className="rounded-3xl bg-white border border-slate-200 p-5 shadow-2xs space-y-2.5">
          <h2 className="text-sm font-display font-extrabold text-emerald-800 uppercase tracking-wider flex items-center gap-1.5">
            <FlaskConical className="w-4 h-4" />
            <span>Apparatus Required</span>
          </h2>
          <div className="space-y-2">
            {experiment.apparatus.map((item, i) => (
              <div
                key={i}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 px-3 py-2 rounded-xl bg-slate-50 border border-slate-200/80 text-xs"
              >
                <strong className="text-slate-900">{item.name}</strong>
                <span className="text-slate-500">{item.specification}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Section 4: Theory & Key Formulas */}
      <div className="rounded-3xl bg-white border border-slate-200 p-5 shadow-2xs space-y-3">
        <h2 className="text-sm font-display font-extrabold text-indigo-800 uppercase tracking-wider flex items-center gap-1.5">
          <Sparkles className="w-4 h-4" />
          <span>Theory &amp; Key Formulas</span>
        </h2>
        <p className="text-sm text-slate-700 leading-relaxed">{experiment.theorySummary}</p>
        {experiment.formulas.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 pt-1">
            {experiment.formulas.map((f, i) => (
              <div
                key={i}
                className="rounded-2xl bg-slate-900 text-white px-4 py-3 flex flex-col justify-between gap-1"
              >
                <span className="text-[10.5px] font-bold uppercase tracking-wider text-slate-400">
                  {f.label}
                </span>
                <div className="font-mono text-sm font-black text-amber-300">{f.expression}</div>
                <span className="text-[10.5px] text-sky-300 font-semibold">Units: {f.units}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Section 5: Numbered Procedure */}
      <div className="rounded-3xl bg-white border border-slate-200 p-5 shadow-2xs space-y-3">
        <h2 className="text-sm font-display font-extrabold text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
          <ClipboardList className="w-4 h-4 text-emerald-600" />
          <span>Step-by-Step Procedure</span>
        </h2>
        <ol className="space-y-2">
          {experiment.procedureSteps.map((step, i) => (
            <li key={i} className="flex items-start gap-3 text-sm text-slate-700 leading-relaxed">
              <span className="w-6 h-6 rounded-full bg-emerald-100 text-emerald-800 font-black text-xs flex items-center justify-center shrink-0 mt-0.5">
                {i + 1}
              </span>
              <span>{step}</span>
            </li>
          ))}
        </ol>
      </div>

      {/* Section 12: Precautions & Sources of Error */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="rounded-3xl bg-amber-50/70 border border-amber-200 p-5 space-y-2">
          <h3 className="text-xs font-black uppercase tracking-wider text-amber-900 flex items-center gap-1.5">
            <AlertTriangle className="w-4 h-4 text-amber-600" />
            <span>Precautions</span>
          </h3>
          <ul className="space-y-1.5 text-xs text-amber-950 list-disc pl-4">
            {experiment.precautions.map((p, i) => (
              <li key={i}>{p}</li>
            ))}
          </ul>
        </div>
        <div className="rounded-3xl bg-rose-50/60 border border-rose-200 p-5 space-y-2">
          <h3 className="text-xs font-black uppercase tracking-wider text-rose-900">
            Sources of Error
          </h3>
          <ul className="space-y-1.5 text-xs text-rose-950 list-disc pl-4">
            {experiment.sourcesOfError.map((s, i) => (
              <li key={i}>{s}</li>
            ))}
          </ul>
        </div>
      </div>

      {/* Section 13: Interactive Viva Voce Preview */}
      {experiment.vivaSample.length > 0 && (
        <div className="rounded-3xl bg-white border border-slate-200 p-5 shadow-2xs space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-sm font-display font-extrabold text-purple-800 uppercase tracking-wider flex items-center gap-1.5">
              <HelpCircle className="w-4 h-4" />
              <span>Viva Voce Quick Check</span>
            </h2>
            <button
              onClick={() => {
                const next: Record<string, boolean> = {};
                experiment.vivaSample.forEach((v) => (next[v.id] = true));
                setRevealedViva(next);
                recordVivaScore(
                  experiment.id,
                  experiment.vivaSample.length,
                  experiment.vivaSample.length
                );
              }}
              className="px-3 py-1 rounded-xl bg-purple-100 hover:bg-purple-200 text-purple-900 text-xs font-black cursor-pointer"
            >
              Reveal All Answers
            </button>
          </div>
          <div className="space-y-2.5">
            {experiment.vivaSample.map((v, idx) => {
              const open = !!revealedViva[v.id];
              return (
                <div
                  key={v.id}
                  className="rounded-2xl bg-slate-50 border border-slate-200 p-3.5 space-y-2"
                >
                  <button
                    onClick={() =>
                      setRevealedViva((prev) => ({ ...prev, [v.id]: !prev[v.id] }))
                    }
                    className="w-full text-left flex items-center justify-between gap-2 text-xs sm:text-sm font-bold text-slate-900 cursor-pointer"
                  >
                    <span>
                      Q{idx + 1}. {v.question}
                    </span>
                    <span className="text-[11px] font-black text-purple-700 shrink-0">
                      {open ? "Hide" : "Show Answer"}
                    </span>
                  </button>
                  {open && (
                    <div className="text-xs text-slate-700 bg-white rounded-xl p-3 border border-purple-100 leading-relaxed">
                      <strong className="text-emerald-700">Answer: </strong>
                      {v.answer}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
