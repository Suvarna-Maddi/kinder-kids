// components/StudentDashboard.tsx
// Dedicated Intermediate Labs Student Dashboard: displays selected board/class/subjects,
// completion progress, viva scores, recently accessed experiments, and saved bookmarks.

import React from "react";
import {
  CheckCircle2,
  Clock,
  Bookmark,
  Award,
  PlayCircle,
  GraduationCap,
  BookOpen,
} from "lucide-react";
import { useIntermediateLabs } from "../context/IntermediateContext";

interface StudentDashboardProps {
  onGoToCatalogue: () => void;
}

export const StudentDashboard: React.FC<StudentDashboardProps> = ({ onGoToCatalogue }) => {
  const {
    boards,
    selectedBoard,
    selection,
    masterExperiments,
    mappings,
    progressMap,
    resumeExperiment,
  } = useIntermediateLabs();

  const activeBoard = selectedBoard || boards[0];
  const activeYear = selection.yearNumber || 12;
  const activeLevel = activeBoard?.levels.find((l) => l.yearNumber === activeYear);

  const boardMappings = mappings.filter(
    (m) => m.boardId === activeBoard?.id && m.yearNumber === activeYear
  );
  const expById = new Map(masterExperiments.map((e) => [e.id, e]));

  const completed = boardMappings.filter(
    (m) => progressMap[m.experimentId]?.status === "completed"
  );
  const inProgress = boardMappings.filter(
    (m) => progressMap[m.experimentId]?.status === "in_progress"
  );

  const allProgress = Object.values(progressMap);
  const savedRecords = allProgress.filter((r) => r.saved);
  const recentRecords = [...allProgress]
    .filter((r) => !!r.lastAccessedAt)
    .sort((a, b) => new Date(b.lastAccessedAt).getTime() - new Date(a.lastAccessedAt).getTime())
    .slice(0, 5);

  const vivaAttempts = allProgress.filter((r) => r.vivaBestScore != null && r.vivaTotalQuestions);
  const avgVivaPct =
    vivaAttempts.length > 0
      ? Math.round(
          (vivaAttempts.reduce(
            (acc, r) => acc + (r.vivaBestScore! / Math.max(1, r.vivaTotalQuestions!)) * 100,
            0
          ) /
            vivaAttempts.length)
        )
      : null;

  const progressPct =
    boardMappings.length > 0 ? Math.round((completed.length / boardMappings.length) * 100) : 0;

  return (
    <div className="space-y-6">
      {/* Summary Header Card */}
      <div className="rounded-3xl bg-white border border-slate-200 p-5 sm:p-6 shadow-2xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-black">
              <GraduationCap className="w-3.5 h-3.5" />
              <span>{activeBoard?.shortName || "Select Board"}</span>
            </span>
            {activeLevel && (
              <span className="px-3 py-1 rounded-full bg-blue-50 border border-blue-200 text-blue-800 text-xs font-black">
                {activeLevel.label}
              </span>
            )}
          </div>
          <h2 className="text-xl sm:text-2xl font-display font-extrabold text-slate-900">
            Intermediate Practical Dashboard
          </h2>
          <p className="text-xs sm:text-sm text-slate-600">
            Track your board practical readiness, resume in-progress labs, and review saved experiments.
          </p>
        </div>

        <button
          onClick={onGoToCatalogue}
          className="self-start md:self-auto px-4 py-2.5 rounded-2xl bg-slate-900 hover:bg-black text-white text-xs font-black flex items-center gap-2 cursor-pointer shadow-xs"
        >
          <BookOpen className="w-4 h-4" />
          <span>Browse Practicals</span>
        </button>
      </div>

      {/* Key Metrics Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="rounded-2xl bg-white border border-slate-200 p-4 shadow-2xs">
          <div className="flex items-center justify-between text-xs font-bold text-slate-500">
            <span>Available Labs</span>
            <BookOpen className="w-4 h-4 text-blue-500" />
          </div>
          <div className="mt-2 text-2xl font-display font-black text-slate-900">
            {boardMappings.length}
          </div>
          <div className="text-[11px] text-slate-500 mt-0.5">{activeLevel?.shortLabel} Syllabus</div>
        </div>

        <div className="rounded-2xl bg-white border border-slate-200 p-4 shadow-2xs">
          <div className="flex items-center justify-between text-xs font-bold text-slate-500">
            <span>Completed</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-500" />
          </div>
          <div className="mt-2 text-2xl font-display font-black text-emerald-700">
            {completed.length}
          </div>
          <div className="text-[11px] text-slate-500 mt-0.5">{progressPct}% Ready</div>
        </div>

        <div className="rounded-2xl bg-white border border-slate-200 p-4 shadow-2xs">
          <div className="flex items-center justify-between text-xs font-bold text-slate-500">
            <span>In Progress</span>
            <Clock className="w-4 h-4 text-amber-500" />
          </div>
          <div className="mt-2 text-2xl font-display font-black text-amber-700">
            {inProgress.length}
          </div>
          <div className="text-[11px] text-slate-500 mt-0.5">Active sessions</div>
        </div>

        <div className="rounded-2xl bg-white border border-slate-200 p-4 shadow-2xs">
          <div className="flex items-center justify-between text-xs font-bold text-slate-500">
            <span>Viva Practice Avg</span>
            <Award className="w-4 h-4 text-purple-500" />
          </div>
          <div className="mt-2 text-2xl font-display font-black text-purple-700">
            {avgVivaPct != null ? `${avgVivaPct}%` : "—"}
          </div>
          <div className="text-[11px] text-slate-500 mt-0.5">
            {vivaAttempts.length} {vivaAttempts.length === 1 ? "attempt" : "attempts"}
          </div>
        </div>
      </div>

      {/* Overall Practical Preparation Bar */}
      <div className="rounded-2xl bg-white border border-slate-200 p-4 sm:p-5 shadow-2xs">
        <div className="flex items-center justify-between text-xs sm:text-sm font-black text-slate-800 mb-2">
          <span>Overall Practical Readiness ({activeBoard?.shortName} • {activeLevel?.shortLabel})</span>
          <span className="text-emerald-700">{progressPct}%</span>
        </div>
        <div className="h-3 rounded-full bg-slate-100 overflow-hidden">
          <div
            className="h-full rounded-full bg-emerald-500 transition-all duration-500"
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </div>

      {/* Recent & Saved Columns */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Recently Accessed */}
        <div className="rounded-3xl bg-white border border-slate-200 p-5 shadow-2xs space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-display font-extrabold text-slate-900 flex items-center gap-2">
              <Clock className="w-4 h-4 text-blue-600" />
              <span>Recently Accessed</span>
            </h3>
            <span className="text-xs font-bold text-slate-400">{recentRecords.length} items</span>
          </div>

          {recentRecords.length === 0 ? (
            <p className="text-xs text-slate-500 py-4 text-center">
              Start any experiment to see your recent lab sessions here for 1-click resume.
            </p>
          ) : (
            <div className="space-y-2">
              {recentRecords.map((rec) => {
                const exp = expById.get(rec.experimentId);
                if (!exp) return null;
                return (
                  <div
                    key={rec.experimentId}
                    className="p-3 rounded-2xl bg-slate-50 border border-slate-200/80 flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-slate-900 truncate">
                        {exp.canonicalTitle}
                      </div>
                      <div className="text-[11px] text-slate-500 capitalize">
                        {exp.subjectTag} • {rec.status.replace("_", " ")}
                      </div>
                    </div>
                    <button
                      onClick={() => resumeExperiment(rec.boardId, rec.experimentId)}
                      className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black flex items-center gap-1 shrink-0 cursor-pointer"
                    >
                      <PlayCircle className="w-3.5 h-3.5" />
                      <span>Resume</span>
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Saved Experiments */}
        <div className="rounded-3xl bg-white border border-slate-200 p-5 shadow-2xs space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-display font-extrabold text-slate-900 flex items-center gap-2">
              <Bookmark className="w-4 h-4 text-amber-500" />
              <span>Saved Experiments</span>
            </h3>
            <span className="text-xs font-bold text-slate-400">{savedRecords.length} saved</span>
          </div>

          {savedRecords.length === 0 ? (
            <p className="text-xs text-slate-500 py-4 text-center">
              Bookmark experiments in the catalogue to keep your exam revision shortlist handy.
            </p>
          ) : (
            <div className="space-y-2">
              {savedRecords.map((rec) => {
                const exp = expById.get(rec.experimentId);
                if (!exp) return null;
                return (
                  <div
                    key={rec.experimentId}
                    className="p-3 rounded-2xl bg-amber-50/50 border border-amber-200/70 flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-slate-900 truncate">
                        {exp.canonicalTitle}
                      </div>
                      <div className="text-[11px] text-slate-500 capitalize">
                        {exp.subjectTag} • Class {exp.defaultYear}
                      </div>
                    </div>
                    <button
                      onClick={() => resumeExperiment(rec.boardId, rec.experimentId)}
                      className="px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-black text-white text-xs font-black shrink-0 cursor-pointer"
                    >
                      Open
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
