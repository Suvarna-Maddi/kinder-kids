// components/IntermediateLabsRoot.tsx
// Master container for KinderKidsSpace Intermediate Virtual Labs (Class 11 & Class 12).
// Handles responsive breadcrumbs, persistent Board -> Class -> Subject -> Catalogue flow,
// Student Dashboard, and role-gated Admin Dashboard (strictly hidden from students!).

import React, { Suspense, useState } from "react";
import {
  ArrowLeft,
  ChevronRight,
  LayoutDashboard,
  ShieldCheck,
  FlaskConical,
} from "lucide-react";
import { useAuth } from "@/lib/auth-client";
import { IntermediateProvider, useIntermediateLabs } from "../context/IntermediateContext";
import { BoardSelector } from "./BoardSelector";
import { ClassSelector } from "./ClassSelector";
import { SubjectSelector } from "./SubjectSelector";
import { ExperimentCatalogue } from "./ExperimentCatalogue";
import { ExperimentDetailPreview } from "./ExperimentDetailPreview";
import { StudentDashboard } from "./StudentDashboard";
import { AdminDashboard } from "./AdminDashboard";
import { PHYSICS_11_LAB_REGISTRY } from "../experiments/physics11/physics11Registry";
import { PHYSICS_12_LAB_REGISTRY } from "../experiments/physics12/physics12Registry";
import { CHEMISTRY_11_LAB_REGISTRY } from "../experiments/chemistry11/chemistry11Registry";
import { CHEMISTRY_12_LAB_REGISTRY } from "../experiments/chemistry12/chemistry12Registry";
import { BIOLOGY_11_LAB_REGISTRY } from "../experiments/biology11/biology11Registry";
import { BIOLOGY_12_LAB_REGISTRY } from "../experiments/biology12/biology12Registry";

interface IntermediateLabsRootProps {
  onBackToLabsLanding: () => void;
}

const IntermediateLabsShell: React.FC<IntermediateLabsRootProps> = ({
  onBackToLabsLanding,
}) => {
  const { isAdmin } = useAuth();
  const {
    selection,
    selectedBoard,
    selectedSubject,
    activeExperimentEntry,
    selectBoard,
    selectYear,
    selectSubject,
    openExperiment,
  } = useIntermediateLabs();

  const [viewMode, setViewMode] = useState<"explore" | "dashboard" | "admin">("explore");

  const activeLevel = selectedBoard?.levels.find(
    (l) => l.yearNumber === selection.yearNumber
  );

  const RegisteredInteractiveLab = activeExperimentEntry
    ? PHYSICS_11_LAB_REGISTRY[activeExperimentEntry.experiment.id] ||
      PHYSICS_12_LAB_REGISTRY[activeExperimentEntry.experiment.id] ||
      CHEMISTRY_11_LAB_REGISTRY[activeExperimentEntry.experiment.id] ||
      CHEMISTRY_12_LAB_REGISTRY[activeExperimentEntry.experiment.id] ||
      BIOLOGY_11_LAB_REGISTRY[activeExperimentEntry.experiment.id] ||
      BIOLOGY_12_LAB_REGISTRY[activeExperimentEntry.experiment.id]
    : undefined;

  // Determine active step in Explore Journey
  const renderExploreContent = () => {
    if (activeExperimentEntry) {
      if (RegisteredInteractiveLab) {
        const tag = activeExperimentEntry.experiment.subjectTag;
        const isChem = tag === "chemistry";
        const isBio = tag === "botany" || tag === "zoology";
        return (
          <Suspense
            fallback={
              <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center space-y-2">
                <div className={`w-8 h-8 border-4 ${isChem || isBio ? "border-emerald-600" : "border-blue-600"} border-t-transparent rounded-full animate-spin mx-auto`} />
                <div className="text-sm font-black text-slate-800">
                  {isBio
                    ? "Loading 3D Virtual Biology Laboratory..."
                    : isChem
                    ? "Loading 3D Virtual Chemistry Laboratory..."
                    : "Loading 3D Virtual Physics Laboratory..."}
                </div>
              </div>
            }
          >
            <RegisteredInteractiveLab />
          </Suspense>
        );
      }
      return <ExperimentDetailPreview />;
    }
    if (!selection.boardId || !selectedBoard) return <BoardSelector />;
    if (!selection.yearNumber) return <ClassSelector />;
    if (!selection.subjectKey || !selectedSubject) return <SubjectSelector />;
    return <ExperimentCatalogue />;
  };

  const isInteractiveLabActive = viewMode === "explore" && !!RegisteredInteractiveLab;

  return (
    <div className="w-full h-full flex flex-col overflow-hidden bg-[#F7F8FA] text-slate-800">
      {/* Top Intermediate Sub-Navigation Bar — clearly separated below the main navbar */}
      <div className="shrink-0 w-full pt-3 sm:pt-4 pb-1 px-3 sm:px-6 lg:px-8 z-20">
        <div
          className={`${
            isInteractiveLabActive ? "max-w-7xl" : "max-w-6xl"
          } mx-auto bg-white rounded-2xl border border-slate-200/90 shadow-xs px-3 sm:px-5 py-2.5 flex flex-wrap items-center justify-between gap-2`}
        >
        {/* Left: Back to 3D Labs Landing + Interactive Breadcrumbs */}
        <div className="flex items-center gap-1.5 sm:gap-2 min-w-0 overflow-x-auto">
          <button
            onClick={onBackToLabsLanding}
            className="px-2.5 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-black flex items-center gap-1.5 cursor-pointer shrink-0 transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">3D Labs Home</span>
            <span className="inline sm:hidden">Labs</span>
          </button>

          <ChevronRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />

          <button
            onClick={() => {
              setViewMode("explore");
              selectBoard(null);
            }}
            className="text-xs font-extrabold text-emerald-700 hover:underline whitespace-nowrap cursor-pointer shrink-0"
          >
            Intermediate Labs
          </button>

          {viewMode === "explore" && selectedBoard && (
            <>
              <ChevronRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              <button
                onClick={() => selectYear(null)}
                className="text-xs font-bold text-slate-700 hover:text-slate-900 whitespace-nowrap cursor-pointer shrink-0"
              >
                {selectedBoard.shortName}
              </button>
            </>
          )}

          {viewMode === "explore" && activeLevel && (
            <>
              <ChevronRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              <button
                onClick={() => selectSubject(null)}
                className="text-xs font-bold text-slate-700 hover:text-slate-900 whitespace-nowrap cursor-pointer shrink-0"
              >
                {activeLevel.shortLabel}
              </button>
            </>
          )}

          {viewMode === "explore" && selectedSubject && (
            <>
              <ChevronRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              <button
                onClick={() => openExperiment(null)}
                className="text-xs font-black text-slate-900 whitespace-nowrap cursor-pointer shrink-0"
              >
                {selectedSubject.displayName}
              </button>
            </>
          )}
        </div>

        {/* Right: Explore / Student Dashboard / Role-Gated Admin Console */}
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            onClick={() => setViewMode("explore")}
            className={`px-3 py-1.5 rounded-xl text-xs font-black flex items-center gap-1.5 cursor-pointer transition-all ${
              viewMode === "explore"
                ? "bg-emerald-600 text-white shadow-xs"
                : "bg-slate-100 hover:bg-slate-200 text-slate-700"
            }`}
          >
            <FlaskConical className="w-3.5 h-3.5" />
            <span>Labs</span>
          </button>

          <button
            onClick={() => setViewMode("dashboard")}
            className={`px-3 py-1.5 rounded-xl text-xs font-black flex items-center gap-1.5 cursor-pointer transition-all ${
              viewMode === "dashboard"
                ? "bg-blue-600 text-white shadow-xs"
                : "bg-slate-100 hover:bg-slate-200 text-slate-700"
            }`}
          >
            <LayoutDashboard className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">My Dashboard</span>
            <span className="inline sm:hidden">Progress</span>
          </button>

          {isAdmin && (
            <button
              onClick={() => setViewMode("admin")}
              className={`px-3 py-1.5 rounded-xl text-xs font-black flex items-center gap-1.5 cursor-pointer transition-all ${
                viewMode === "admin"
                  ? "bg-slate-900 text-amber-300 shadow-xs"
                  : "bg-amber-50 hover:bg-amber-100 border border-amber-200 text-amber-900"
              }`}
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Admin</span>
            </button>
          )}
        </div>
        </div>
      </div>

      {/* Main Scrollable Workspace */}
      <div className="flex-1 min-h-0 overflow-y-auto overflow-x-hidden">
        <div
          className={`${
            isInteractiveLabActive ? "max-w-7xl" : "max-w-6xl"
          } mx-auto px-3 sm:px-6 lg:px-8 pt-5 sm:pt-7 pb-10`}
        >
          {viewMode === "dashboard" ? (
            <StudentDashboard onGoToCatalogue={() => setViewMode("explore")} />
          ) : viewMode === "admin" && isAdmin ? (
            <AdminDashboard />
          ) : (
            renderExploreContent()
          )}
        </div>
      </div>
    </div>
  );
};

export const IntermediateLabsRoot: React.FC<IntermediateLabsRootProps> = (props) => (
  <IntermediateProvider>
    <IntermediateLabsShell {...props} />
  </IntermediateProvider>
);
