// framework/ExperimentLayout.tsx
// Reusable responsive 14-section dashboard shell for all Intermediate Virtual Physics Experiments.
// Keeps the Virtual Laboratory front-and-center while giving instant access to all 14 NCERT sections.

import React, { useState } from "react";
import {
  ArrowLeft,
  Bookmark,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  FlaskConical,
  FileText,
  GraduationCap,
  Menu,
  X,
  Sparkles,
} from "lucide-react";
import {
  ExperimentSectionId,
  ORDERED_14_SECTIONS,
  PracticalActivityChecklist,
} from "./types";
import { ExperimentCompletionStatus } from "../types/intermediate";

interface ExperimentLayoutProps {
  boardShortName: string;
  boardAccentColor: string;
  levelLabel: string;
  subjectName: string;
  practicalNumber: string;
  experimentTitle: string;
  sourceReference: string;
  estimatedMinutes: number;
  status: ExperimentCompletionStatus;
  saved: boolean;
  activeSection: ExperimentSectionId;
  onSelectSection: (section: ExperimentSectionId) => void;
  onBackToCatalogue: () => void;
  onToggleSaved: () => void;
  checklist: PracticalActivityChecklist;
  children: React.ReactNode;
}

export const ExperimentLayout: React.FC<ExperimentLayoutProps> = ({
  boardShortName,
  boardAccentColor,
  levelLabel,
  subjectName,
  practicalNumber,
  experimentTitle,
  sourceReference,
  estimatedMinutes,
  status,
  saved,
  activeSection,
  onSelectSection,
  onBackToCatalogue,
  onToggleSaved,
  checklist,
  children,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const currentIdx = ORDERED_14_SECTIONS.findIndex((s) => s.id === activeSection);
  const prevSection = currentIdx > 0 ? ORDERED_14_SECTIONS[currentIdx - 1] : null;
  const nextSection =
    currentIdx < ORDERED_14_SECTIONS.length - 1 ? ORDERED_14_SECTIONS[currentIdx + 1] : null;

  const completedChecklistCount = [
    checklist.zeroErrorPracticed,
    checklist.guidedModeCompleted || checklist.independentTrialPassed,
    checklist.observationsRecorded >= 3,
    checklist.calculationsReady,
    checklist.vivaAttempted,
  ].filter(Boolean).length;

  const getSectionBadge = (id: ExperimentSectionId): string | null => {
    if (id === "virtual-lab") return "3D";
    if (id === "observations" && checklist.observationsRecorded > 0) {
      return `${checklist.observationsRecorded}`;
    }
    if (id === "viva" && checklist.vivaAttempted) {
      return `${checklist.vivaBestScore}/${checklist.vivaTotalQuestions}`;
    }
    if (id === "practical-record" && status === "completed") {
      return "Ready";
    }
    return null;
  };

  return (
    <div className="space-y-4">
      {/* Top Experiment Header Card */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-2xs p-4 sm:p-5 print:hidden">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          {/* Left: Back + Title + Badges */}
          <div className="space-y-1.5 min-w-0">
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                onClick={onBackToCatalogue}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold cursor-pointer transition-colors"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Catalogue</span>
              </button>
              <span
                className="px-2.5 py-0.5 rounded-full text-[11px] font-black text-white"
                style={{ backgroundColor: boardAccentColor }}
              >
                {boardShortName}
              </span>
              <span className="px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 text-[11px] font-bold">
                {levelLabel} • {subjectName}
              </span>
              <span className="px-2.5 py-0.5 rounded-full bg-blue-50 border border-blue-200 text-blue-700 text-[11px] font-black">
                {practicalNumber}
              </span>
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-slate-50 border border-slate-200 text-slate-600 text-[11px] font-semibold">
                <Clock className="w-3 h-3" />
                ~{estimatedMinutes} min
              </span>
            </div>

            <h1 className="text-lg sm:text-2xl font-display font-extrabold text-slate-900 leading-snug">
              {experimentTitle}
            </h1>
            <p className="text-xs text-slate-500 font-medium">{sourceReference}</p>
          </div>

          {/* Right: Quick Action Buttons & Progress */}
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <div className="px-3 py-1.5 rounded-xl bg-slate-50 border border-slate-200 flex items-center gap-2">
              <div className="text-right">
                <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Lab Progress
                </div>
                <div className="text-xs font-black text-slate-800">
                  {completedChecklistCount}/5 Milestones
                </div>
              </div>
              <div
                className={`w-7 h-7 rounded-full flex items-center justify-center ${
                  status === "completed"
                    ? "bg-emerald-100 text-emerald-700"
                    : "bg-blue-100 text-blue-700"
                }`}
              >
                {status === "completed" ? (
                  <CheckCircle2 className="w-4 h-4" />
                ) : (
                  <GraduationCap className="w-4 h-4" />
                )}
              </div>
            </div>

            {activeSection !== "virtual-lab" && (
              <button
                onClick={() => onSelectSection("virtual-lab")}
                className="px-3.5 py-2 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white text-xs font-black flex items-center gap-1.5 shadow-xs cursor-pointer transition-all"
              >
                <FlaskConical className="w-3.5 h-3.5" />
                <span>Open 3D Lab</span>
              </button>
            )}

            <button
              onClick={() => onSelectSection("practical-record")}
              className={`px-3 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 border cursor-pointer transition-colors ${
                activeSection === "practical-record"
                  ? "bg-slate-900 text-white border-slate-900"
                  : "bg-white hover:bg-slate-50 text-slate-700 border-slate-200"
              }`}
            >
              <FileText className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Record Book</span>
            </button>

            <button
              onClick={onToggleSaved}
              aria-label={saved ? "Remove bookmark" : "Bookmark experiment"}
              className={`p-2 rounded-xl border cursor-pointer transition-colors ${
                saved
                  ? "bg-amber-50 border-amber-300 text-amber-600"
                  : "bg-white hover:bg-slate-50 border-slate-200 text-slate-500"
              }`}
            >
              <Bookmark className={`w-4 h-4 ${saved ? "fill-amber-500" : ""}`} />
            </button>

            {/* Mobile 14-section Drawer Toggle */}
            <button
              onClick={() => setMobileMenuOpen((v) => !v)}
              className="lg:hidden px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
            >
              {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
              <span>Sections (14)</span>
            </button>
          </div>
        </div>

        {/* Mobile/Tablet Horizontal Quick Section Strip */}
        <div className="lg:hidden mt-3 pt-3 border-t border-slate-100 flex items-center gap-1.5 overflow-x-auto pb-1">
          {ORDERED_14_SECTIONS.map((sec) => {
            const isActive = sec.id === activeSection;
            return (
              <button
                key={sec.id}
                onClick={() => {
                  onSelectSection(sec.id);
                  setMobileMenuOpen(false);
                }}
                className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold whitespace-nowrap cursor-pointer transition-all flex items-center gap-1.5 shrink-0 ${
                  isActive
                    ? sec.isHero
                      ? "bg-blue-600 text-white shadow-xs"
                      : "bg-slate-900 text-white"
                    : sec.isHero
                    ? "bg-blue-50 text-blue-700 border border-blue-200"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                }`}
              >
                <span className="opacity-70">{sec.number}.</span>
                <span>{sec.shortLabel}</span>
              </button>
            );
          })}
        </div>

        {/* Expanded Mobile Full Section Grid */}
        {mobileMenuOpen && (
          <div className="lg:hidden mt-3 p-3 rounded-xl bg-slate-50 border border-slate-200 grid grid-cols-2 sm:grid-cols-3 gap-1.5">
            {ORDERED_14_SECTIONS.map((sec) => {
              const isActive = sec.id === activeSection;
              return (
                <button
                  key={sec.id}
                  onClick={() => {
                    onSelectSection(sec.id);
                    setMobileMenuOpen(false);
                  }}
                  className={`px-2.5 py-2 rounded-lg text-left text-xs font-bold cursor-pointer transition-colors ${
                    isActive
                      ? "bg-blue-600 text-white"
                      : "bg-white hover:bg-slate-100 text-slate-700 border border-slate-200"
                  }`}
                >
                  {sec.number}. {sec.label}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Main Responsive Split: Left 14-Section Sidebar (Desktop) + Active Content Panel */}
      <div className="flex flex-col lg:flex-row gap-4 items-start">
        {/* Desktop Sticky 14-Section Sidebar */}
        <aside className="hidden lg:block w-56 shrink-0 sticky top-4 bg-white rounded-2xl border border-slate-200 shadow-2xs p-2.5 print:hidden">
          <div className="px-2.5 py-1.5 mb-1 flex items-center justify-between">
            <span className="text-[11px] font-black uppercase tracking-wider text-slate-400">
              Experiment Sections
            </span>
            <span className="text-[10px] font-bold text-slate-400">14</span>
          </div>

          <nav className="space-y-0.5" aria-label="Experiment 14 sections">
            {ORDERED_14_SECTIONS.map((sec) => {
              const isActive = sec.id === activeSection;
              const badge = getSectionBadge(sec.id);
              return (
                <button
                  key={sec.id}
                  onClick={() => onSelectSection(sec.id)}
                  className={`w-full px-2.5 py-2 rounded-xl text-left text-xs font-bold flex items-center justify-between gap-2 cursor-pointer transition-all ${
                    isActive
                      ? sec.isHero
                        ? "bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-xs"
                        : "bg-slate-900 text-white shadow-xs"
                      : sec.isHero
                      ? "bg-blue-50/80 hover:bg-blue-100 text-blue-800 border border-blue-200/80"
                      : "text-slate-700 hover:bg-slate-100"
                  }`}
                >
                  <span className="flex items-center gap-2 min-w-0">
                    <span
                      className={`w-5 h-5 rounded-md text-[10px] font-black flex items-center justify-center shrink-0 ${
                        isActive
                          ? "bg-white/20 text-white"
                          : sec.isHero
                          ? "bg-blue-600 text-white"
                          : "bg-slate-100 text-slate-500"
                      }`}
                    >
                      {sec.number}
                    </span>
                    <span className="truncate">{sec.label}</span>
                  </span>

                  {badge && (
                    <span
                      className={`px-1.5 py-0.5 rounded-md text-[10px] font-black shrink-0 ${
                        isActive
                          ? "bg-white/20 text-white"
                          : sec.isHero
                          ? "bg-blue-600/15 text-blue-700"
                          : "bg-emerald-50 text-emerald-700"
                      }`}
                    >
                      {badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          {/* Compact Milestone Hint */}
          <div className="mt-3 p-2.5 rounded-xl bg-emerald-50/80 border border-emerald-200/80 text-[11px] text-emerald-900">
            <div className="font-black flex items-center gap-1 mb-0.5">
              <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
              <span>Practical Goal</span>
            </div>
            <p className="text-emerald-800/90 leading-relaxed">
              Calibrate zero error, record ≥3 real readings, verify calculations & complete viva to finalize your Record Book.
            </p>
          </div>
        </aside>

        {/* Active Section Workspace */}
        <div className="flex-1 min-w-0 w-full space-y-4">
          {children}

          {/* Previous / Next Section Footer */}
          <div className="bg-white rounded-2xl border border-slate-200 px-4 py-3 flex items-center justify-between gap-2 print:hidden">
            {prevSection ? (
              <button
                onClick={() => onSelectSection(prevSection.id)}
                className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-colors"
              >
                <ChevronLeft className="w-4 h-4" />
                <span className="hidden sm:inline">
                  {prevSection.number}. {prevSection.label}
                </span>
                <span className="sm:hidden">Prev</span>
              </button>
            ) : (
              <div />
            )}

            <span className="text-[11px] font-bold text-slate-400">
              Section {currentIdx + 1} of {ORDERED_14_SECTIONS.length}
            </span>

            {nextSection ? (
              <button
                onClick={() => onSelectSection(nextSection.id)}
                className="px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-colors"
              >
                <span className="hidden sm:inline">
                  {nextSection.number}. {nextSection.label}
                </span>
                <span className="sm:hidden">Next</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                onClick={() => onSelectSection("virtual-lab")}
                className="px-3 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-colors"
              >
                <FlaskConical className="w-3.5 h-3.5" />
                <span>Back to Virtual Lab</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
