import React, { useState, useMemo } from "react";
import { LaboratoryInfo, ExperimentData, AgeLevel, LanguageCode } from "../types";
import {
  LabPageContainer,
  LabPageHeading,
  ExperimentGrid,
  ExperimentCard,
} from "./common";
import { Search, RotateCcw, Sparkles, Atom } from "lucide-react";
import { sounds } from "../utils/soundEffects";
import { PeriodicTable3DModal } from "./experiments/PeriodicTable3DModal";

interface LabOverviewScreenProps {
  lab: LaboratoryInfo;
  ageLevel: AgeLevel;
  lang: LanguageCode;
  completedExpIds: Set<string>;
  onSelectExperiment: (exp: ExperimentData) => void;
  onBackToCenter: () => void;
}

export const LabOverviewScreen: React.FC<LabOverviewScreenProps> = ({
  lab,
  lang,
  completedExpIds,
  onSelectExperiment,
}) => {
  const [statusFilter, setStatusFilter] = useState<"all" | "completed" | "incomplete">("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [showPeriodicTable, setShowPeriodicTable] = useState(false);

  const labTitle = lab.title[lang] || lab.title.en;
  const labSubtitle = lab.subtitle[lang] || lab.subtitle.en;
  const badgeTitle = lab.badgeTitle ? lab.badgeTitle[lang] || lab.badgeTitle.en : undefined;

  const totalExperiments = lab.experiments.length;
  const completedInThisLab = lab.experiments.filter((e) => completedExpIds.has(e.id)).length;
  const progressPercent = Math.round((completedInThisLab / Math.max(1, totalExperiments)) * 100);

  const filteredExperiments = useMemo(() => {
    return lab.experiments.filter((exp) => {
      // Status filter
      const isDone = completedExpIds.has(exp.id);
      if (statusFilter === "completed" && !isDone) return false;
      if (statusFilter === "incomplete" && isDone) return false;

      // Search query
      if (searchQuery.trim()) {
        const query = searchQuery.toLowerCase();
        const titleMatch = (exp.title[lang] || exp.title.en).toLowerCase().includes(query);
        const descMatch = (exp.description[lang] || exp.description.en).toLowerCase().includes(query);
        const objMatch = (exp.learningObjective[lang] || exp.learningObjective.en).toLowerCase().includes(query);
        return titleMatch || descMatch || objMatch;
      }

      return true;
    });
  }, [lab.experiments, statusFilter, searchQuery, completedExpIds, lang]);

  const handleStatusClick = (st: "all" | "completed" | "incomplete") => {
    sounds.playPop();
    setStatusFilter(st);
  };

  const handleClearFilters = () => {
    sounds.playPop();
    setStatusFilter("all");
    setSearchQuery("");
  };

  return (
    <LabPageContainer maxWidth="max-w-6xl">
      {/* Standardized Laboratory Banner Heading */}
      <div className="relative">
        <LabPageHeading
          title={labTitle}
          subtitle={labSubtitle}
          accentColor={lab.accentColor}
          themeColor={lab.themeColor}
          experimentCount={totalExperiments}
          badgeTitle={badgeTitle}
          className="mb-4 sm:mb-6"
        />
        {lab.id === "chemistry" && (
          <button
            onClick={() => {
              sounds.playPop();
              setShowPeriodicTable(true);
            }}
            className="sm:absolute sm:top-4 sm:right-4 mb-4 sm:mb-0 px-4 py-2 rounded-2xl bg-gradient-to-r from-indigo-600 to-cyan-600 hover:from-indigo-700 hover:to-cyan-700 text-white text-xs font-display font-bold shadow-md flex items-center gap-2 cursor-pointer transition-all hover:scale-105 active:scale-95"
          >
            <Atom className="w-4 h-4" />
            <span>3D Periodic Table</span>
          </button>
        )}
      </div>

      {showPeriodicTable && (
        <PeriodicTable3DModal onClose={() => setShowPeriodicTable(false)} />
      )}

      {/* Progress & Milestone Overview */}
      <div className="bg-white/95 backdrop-blur-md p-4 rounded-3xl border border-slate-200/90 shadow-2xs mb-4 sm:mb-6 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-3 w-full sm:w-auto">
          <div
            className="w-10 h-10 rounded-2xl flex items-center justify-center font-black text-white shrink-0 shadow-xs"
            style={{ backgroundColor: lab.accentColor }}
          >
            <Sparkles className="w-5 h-5" />
          </div>
          <div className="flex flex-col">
            <span className="text-xs font-black text-slate-900">
              Laboratory Exploration Progress
            </span>
            <span className="text-[11px] text-slate-500 font-semibold">
              {completedInThisLab} of {totalExperiments} Experiments Mastered ({progressPercent}%)
            </span>
          </div>
        </div>

        {/* Visual Progress Bar */}
        <div className="w-full sm:w-64 flex items-center gap-3">
          <div className="flex-1 h-3 bg-slate-100 rounded-full overflow-hidden border border-slate-200/80">
            <div
              className="h-full rounded-full transition-all duration-500"
              style={{
                width: `${progressPercent}%`,
                backgroundColor: lab.accentColor,
              }}
            />
          </div>
          <span className="text-xs font-mono font-black text-slate-700 shrink-0">
            {progressPercent}%
          </span>
        </div>
      </div>

      {/* Filter Toolbar: Search + Status */}
      <div className="bg-white/95 backdrop-blur-md p-4 rounded-3xl border border-slate-200/90 shadow-2xs mb-6 sm:mb-8">
        <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
          {/* Search Box */}
          <div className="relative flex-1 max-w-lg">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search experiments by title or concept..."
              className="w-full pl-9 pr-4 py-2 rounded-2xl bg-slate-50 border border-slate-200 text-xs sm:text-sm font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
            />
          </div>

          {/* Status Filter: All / Completed / Incomplete */}
          <div className="flex items-center gap-1.5 self-start md:self-auto overflow-x-auto pb-1 md:pb-0">
            {(["all", "completed", "incomplete"] as const).map((st) => (
              <button
                key={st}
                onClick={() => handleStatusClick(st)}
                className={`px-3 py-1.5 rounded-xl text-xs font-black transition-all capitalize cursor-pointer shrink-0 ${
                  statusFilter === st
                    ? "bg-slate-900 text-white shadow-xs"
                    : "bg-slate-100 hover:bg-slate-200 text-slate-600"
                }`}
              >
                {st === "all" ? "All Status" : st === "completed" ? "Completed ⭐" : "Incomplete"}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Standardized Responsive Grid or Empty State */}
      {filteredExperiments.length > 0 ? (
        <ExperimentGrid>
          {filteredExperiments.map((exp) => {
            const isDone = completedExpIds.has(exp.id);
            return (
              <ExperimentCard
                key={exp.id}
                experiment={exp}
                isCompleted={isDone}
                accentColor={lab.accentColor}
                themeColor={lab.themeColor}
                lang={lang}
                onLaunch={onSelectExperiment}
              />
            );
          })}
        </ExperimentGrid>
      ) : (
        <div className="bg-white/95 backdrop-blur-md p-10 rounded-3xl border border-slate-200/90 text-center flex flex-col items-center justify-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-slate-100 flex items-center justify-center text-xl text-slate-400">
            🔍
          </div>
          <h4 className="text-base font-black text-slate-900">
            No experiments match your active filter
          </h4>
          <p className="text-xs text-slate-500 max-w-sm">
            Try clearing your search query or switching the status filter to view all experiments.
          </p>
          <button
            onClick={handleClearFilters}
            className="mt-2 px-4 py-2 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-black flex items-center gap-1.5 cursor-pointer shadow-xs"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset All Filters</span>
          </button>
        </div>
      )}
    </LabPageContainer>
  );
};
