import React, { useMemo } from "react";
import {
  ArrowLeft,
  BarChart3,
  CheckCircle2,
  Clock,
  Target,
  Sparkles,
  AlertTriangle,
  Trophy,
} from "lucide-react";
import { playClick } from "@/lib/sounds";
import { loadMathAnalytics } from "./mathAnalyticsStore";
import { PRESCHOOL_CHAPTERS } from "../data/preschoolCurriculum";

interface ParentAnalyticsDashboardProps {
  onBack: () => void;
}

export const ParentAnalyticsDashboard: React.FC<ParentAnalyticsDashboardProps> = ({ onBack }) => {
  const analytics = useMemo(() => loadMathAnalytics(), []);
  const nurseryChapters = PRESCHOOL_CHAPTERS.nursery;

  const chapterRows = useMemo(() => {
    return nurseryChapters.map((ch) => {
      const rec = analytics.chapters[ch.id];
      const concepts = Object.values(analytics.concepts).filter((c) => c.chapterId === ch.id);
      const mastered = concepts.filter((c) => c.masteryLevel === "mastered");
      const needsPractice = concepts.filter((c) => c.masteryLevel === "needs_practice");
      return { chapter: ch, rec, mastered, needsPractice };
    });
  }, [analytics, nurseryChapters]);

  const allConcepts = Object.values(analytics.concepts);
  const strongest = allConcepts
    .filter((c) => c.attempts >= 1 && c.accuracyPct >= 80)
    .sort((a, b) => b.accuracyPct - a.accuracyPct)
    .slice(0, 6);
  const weakSpots = allConcepts
    .filter((c) => c.attempts >= 1 && c.accuracyPct < 75)
    .sort((a, b) => a.accuracyPct - b.accuracyPct)
    .slice(0, 6);

  const totalAttempts = Object.values(analytics.chapters).reduce((s, c) => s + c.attempts, 0);
  const totalCorrect = Object.values(analytics.chapters).reduce((s, c) => s + c.correct, 0);
  const overallAccuracy = totalAttempts > 0 ? Math.round((totalCorrect / totalAttempts) * 100) : 0;
  const totalMinutes = Math.round(
    Object.values(analytics.chapters).reduce((s, c) => s + c.totalTimeSec, 0) / 60
  );
  const completedChaptersCount = nurseryChapters.filter(
    (ch) =>
      analytics.chapters[ch.id]?.status === "mastered" ||
      analytics.chapters[ch.id]?.status === "assessed"
  ).length;

  return (
    <div className="w-full max-w-6xl mx-auto px-3 sm:px-6 py-4 sm:py-6 flex flex-col gap-5">
      {/* Header */}
      <div className="p-5 sm:p-6 rounded-3xl bg-white border border-slate-200 shadow-xs flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <button
            onClick={() => {
              playClick();
              onBack();
            }}
            className="px-3.5 py-2 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-black text-xs flex items-center gap-1 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back</span>
          </button>
          <div>
            <h1 className="text-lg sm:text-2xl font-display font-black text-slate-900 flex items-center gap-2">
              <BarChart3 className="w-6 h-6 text-indigo-600" />
              <span>Parent &amp; Student Progress Report</span>
            </h1>
            <p className="text-xs font-semibold text-slate-500">
              Live analytics computed strictly from recorded student activity &amp; assessments.
            </p>
          </div>
        </div>
      </div>

      {/* KPI Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="p-4 rounded-3xl bg-white border border-slate-200 shadow-2xs">
          <div className="flex items-center gap-2 text-xs font-black text-slate-500">
            <Trophy className="w-4 h-4 text-amber-500" />
            <span>Nursery Chapters Passed</span>
          </div>
          <div className="text-2xl font-black text-slate-900 mt-1">
            {completedChaptersCount}/{nurseryChapters.length}
          </div>
        </div>
        <div className="p-4 rounded-3xl bg-white border border-slate-200 shadow-2xs">
          <div className="flex items-center gap-2 text-xs font-black text-slate-500">
            <Target className="w-4 h-4 text-indigo-600" />
            <span>Overall Accuracy</span>
          </div>
          <div className="text-2xl font-black text-indigo-700 mt-1">
            {totalAttempts > 0 ? `${overallAccuracy}%` : "—"}
          </div>
        </div>
        <div className="p-4 rounded-3xl bg-white border border-slate-200 shadow-2xs">
          <div className="flex items-center gap-2 text-xs font-black text-slate-500">
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            <span>Recorded Attempts</span>
          </div>
          <div className="text-2xl font-black text-emerald-700 mt-1">{totalAttempts}</div>
        </div>
        <div className="p-4 rounded-3xl bg-white border border-slate-200 shadow-2xs">
          <div className="flex items-center gap-2 text-xs font-black text-slate-500">
            <Clock className="w-4 h-4 text-sky-600" />
            <span>Total Learning Time</span>
          </div>
          <div className="text-2xl font-black text-sky-700 mt-1">{totalMinutes} min</div>
        </div>
      </div>

      {/* Strongest Concepts vs Needs More Practice */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="p-5 rounded-3xl bg-emerald-50/70 border border-emerald-200">
          <h2 className="text-sm font-black text-emerald-950 flex items-center gap-2 mb-3">
            <Sparkles className="w-4 h-4 text-emerald-600" />
            <span>Strongest Concepts</span>
          </h2>
          {strongest.length > 0 ? (
            <div className="space-y-2">
              {strongest.map((c) => (
                <div key={c.conceptKey} className="bg-white p-2.5 rounded-2xl border border-emerald-200/80 flex items-center justify-between text-xs">
                  <span className="font-bold text-slate-800">{c.conceptLabel}</span>
                  <span className="font-black text-emerald-700">{c.accuracyPct}% ({c.correct}/{c.attempts})</span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-xs font-semibold text-emerald-800">
              No completed concept records yet. Complete a Nursery chapter to see strengths here.
            </p>
          )}
        </div>

        <div className="p-5 rounded-3xl bg-amber-50/70 border border-amber-200">
          <h2 className="text-sm font-black text-amber-950 flex items-center gap-2 mb-3">
            <AlertTriangle className="w-4 h-4 text-amber-600" />
            <span>Concepts Requiring More Practice</span>
          </h2>
          {weakSpots.length > 0 ? (
            <div className="space-y-2">
              {weakSpots.map((c) => (
                <div key={c.conceptKey} className="bg-white p-2.5 rounded-2xl border border-amber-200/80 flex items-center justify-between text-xs">
                  <span className="font-bold text-slate-800">{c.conceptLabel}</span>
                  <span className="font-black text-amber-700">{c.accuracyPct}% ({c.correct}/{c.attempts})</span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-xs font-semibold text-amber-900">
              {totalAttempts === 0
                ? "No practice gaps recorded yet — start Chapter 1 to begin tracking."
                : "Great job! No weak concepts below 75% accuracy right now."}
            </p>
          )}
        </div>
      </div>

      {/* Chapter-by-Chapter Detailed Report */}
      <div className="p-5 rounded-3xl bg-white border border-slate-200 shadow-2xs">
        <h2 className="text-sm font-black text-slate-900 mb-3">
          Nursery Chapter-by-Chapter Performance
        </h2>
        <div className="space-y-2.5">
          {chapterRows.map(({ chapter, rec }) => (
            <div
              key={chapter.id}
              className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80 flex flex-wrap items-center justify-between gap-2 text-xs"
            >
              <div>
                <div className="font-black text-slate-900">
                  Ch {chapter.chapterNumber}: {chapter.title}
                </div>
                <div className="text-[11px] font-semibold text-slate-500">
                  Status: <span className="uppercase">{rec?.status.replace("_", " ") || "Not Started"}</span>
                  {rec ? ` • Attempts: ${rec.attempts} • Correct: ${rec.correct} • Incorrect: ${rec.incorrect}` : ""}
                </div>
              </div>
              <div className="flex items-center gap-2">
                <span className="px-2.5 py-1 rounded-xl bg-white border border-slate-200 font-black text-indigo-700">
                  {rec && rec.attempts > 0 ? `${rec.accuracyPct}% Accuracy` : "No attempts"}
                </span>
                {rec && rec.bestAssessmentPct > 0 && (
                  <span className="px-2.5 py-1 rounded-xl bg-emerald-100 text-emerald-800 font-black">
                    Quiz: {rec.bestAssessmentPct}%
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
