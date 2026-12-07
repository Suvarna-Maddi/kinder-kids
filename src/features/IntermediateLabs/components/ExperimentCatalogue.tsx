// components/ExperimentCatalogue.tsx
// Step 4 of Intermediate Labs Student Journey: Searchable, Filterable, Sortable Experiment Catalogue
// Preserves Board -> Class -> Subject context seamlessly when entering and returning from experiments.

import React, { useState, useMemo } from "react";
import { motion } from "framer-motion";
import {
  Search,
  Clock,
  Bookmark,
  CheckCircle2,
  PlayCircle,
  ArrowUpDown,
  FlaskConical,
  Microscope,
  Cpu,
  CircleDot,
  Leaf,
  Bug,
  Dna,
  BookOpen,
} from "lucide-react";
import { useIntermediateLabs } from "../context/IntermediateContext";
import { BIOLOGY_11_LAB_REGISTRY } from "../experiments/biology11/biology11Registry";
import { BIOLOGY_12_LAB_REGISTRY } from "../experiments/biology12/biology12Registry";

type StatusFilter = "all" | "not_started" | "in_progress" | "completed" | "saved";
type BioLabFilter = "all" | "botany" | "zoology";
type BioSyllabusFilter = "all" | "cbse_prescribed" | "ncert_manual";
type SortOption = "order" | "title" | "time";

export const ExperimentCatalogue: React.FC = () => {
  const {
    selectedBoard,
    selectedSubject,
    selection,
    catalogueExperiments,
    openExperiment,
    getProgress,
    toggleSaved,
    selectSubject,
  } = useIntermediateLabs();

  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [bioLabFilter, setBioLabFilter] = useState<BioLabFilter>("all");
  const [bioSyllabusFilter, setBioSyllabusFilter] = useState<BioSyllabusFilter>("all");
  const [sortBy, setSortBy] = useState<SortOption>("order");

  const activeLevel = selectedBoard?.levels.find((l) => l.yearNumber === selection.yearNumber);
  const isBiologyContext =
    selectedSubject?.subjectKey === "biology" ||
    selectedSubject?.subjectKey === "botany" ||
    selectedSubject?.subjectKey === "zoology";

  const bioCounts = useMemo(() => {
    const botany = catalogueExperiments.filter((c) => c.experiment.subjectTag === "botany").length;
    const zoology = catalogueExperiments.filter((c) => c.experiment.subjectTag === "zoology").length;
    const cbse = catalogueExperiments.filter(
      (c) =>
        c.experiment.ncertMeta?.syllabusStatus === "cbse_prescribed_experiment" ||
        c.experiment.ncertMeta?.syllabusStatus === "cbse_prescribed_spotting"
    ).length;
    return { botany, zoology, cbse };
  }, [catalogueExperiments]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = catalogueExperiments.filter(({ mapping, experiment }) => {
      if (selectedSubject?.subjectKey === "biology" && bioLabFilter !== "all") {
        if (experiment.subjectTag !== bioLabFilter) return false;
      }
      if (isBiologyContext && bioSyllabusFilter !== "all" && experiment.ncertMeta) {
        const isCbse =
          experiment.ncertMeta.syllabusStatus === "cbse_prescribed_experiment" ||
          experiment.ncertMeta.syllabusStatus === "cbse_prescribed_spotting";
        if (bioSyllabusFilter === "cbse_prescribed" && !isCbse) return false;
        if (bioSyllabusFilter === "ncert_manual" && isCbse) return false;
      }
      if (q) {
        const hay = `${mapping.officialTitle} ${mapping.practicalNumber} ${experiment.aim} ${experiment.subjectTag} ${experiment.ncertMeta?.chapterTopic ?? ""} ${experiment.ncertMeta?.sourcePdf ?? ""}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      const prog = getProgress(experiment.id);
      const status = prog?.status ?? "not_started";
      if (statusFilter === "saved") return !!prog?.saved;
      if (statusFilter !== "all" && status !== statusFilter) return false;
      return true;
    });

    return list.sort((a, b) => {
      if (sortBy === "title") return a.mapping.officialTitle.localeCompare(b.mapping.officialTitle);
      if (sortBy === "time") return a.experiment.estimatedMinutes - b.experiment.estimatedMinutes;
      return a.mapping.displayOrder - b.mapping.displayOrder;
    });
  }, [
    catalogueExperiments,
    query,
    statusFilter,
    bioLabFilter,
    bioSyllabusFilter,
    isBiologyContext,
    selectedSubject?.subjectKey,
    sortBy,
    getProgress,
  ]);

  if (!selectedBoard || !selectedSubject || !activeLevel) return null;

  const getSimBadge = (style: string) => {
    switch (style) {
      case "3d_threejs":
        return { label: "3D Simulation", icon: Cpu, cls: "bg-blue-50 text-blue-700 border-blue-200" };
      case "salt_analysis":
        return { label: "Salt Analysis Lab", icon: FlaskConical, cls: "bg-emerald-50 text-emerald-700 border-emerald-200" };
      case "titration":
        return { label: "Titration Simulator", icon: FlaskConical, cls: "bg-purple-50 text-purple-700 border-purple-200" };
      case "specimen_microscope":
        return { label: "Microscope & Spotting", icon: Microscope, cls: "bg-green-50 text-green-700 border-green-200" };
      default:
        return { label: "Interactive Lab", icon: CircleDot, cls: "bg-slate-100 text-slate-700 border-slate-200" };
    }
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-1.5">
            <span
              className="px-2.5 py-0.5 rounded-full text-[11px] font-black text-white"
              style={{ backgroundColor: selectedBoard.accentColor }}
            >
              {selectedBoard.shortName}
            </span>
            <span className="px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 text-[11px] font-black">
              {activeLevel.label}
            </span>
            <span className="px-2.5 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-[11px] font-black">
              {selectedSubject.displayName}
            </span>
          </div>
          <h2 className="mt-2 text-2xl sm:text-3xl font-display font-extrabold text-slate-900">
            {selectedSubject.displayName} Practical Catalogue
          </h2>
          <p className="mt-1 text-xs sm:text-sm text-slate-600">
            Showing {filtered.length} of {catalogueExperiments.length} mapped practicals • Your board, class, and subject selection stays saved automatically.
          </p>
        </div>

        <button
          onClick={() => selectSubject(null)}
          className="self-start sm:self-auto px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold cursor-pointer transition-colors"
        >
          Switch Subject
        </button>
      </div>

      {/* Dedicated Botany & Zoology Laboratory Selector for Combined Biology Boards */}
      {isBiologyContext && (
        <div className="rounded-3xl bg-gradient-to-r from-emerald-50 via-white to-rose-50 border border-slate-200 p-4 shadow-2xs space-y-3">
          {selectedSubject.subjectKey === "biology" && (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <button
                type="button"
                onClick={() => setBioLabFilter("all")}
                className={`p-3 rounded-2xl border-2 text-left transition-all cursor-pointer flex items-center justify-between gap-2 ${
                  bioLabFilter === "all"
                    ? "bg-slate-900 text-white border-slate-900 shadow-sm"
                    : "bg-white text-slate-800 border-slate-200 hover:border-slate-300"
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <div
                    className={`w-9 h-9 rounded-xl flex items-center justify-center ${
                      bioLabFilter === "all" ? "bg-white/15 text-emerald-300" : "bg-purple-50 text-purple-700"
                    }`}
                  >
                    <Dna className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="text-xs font-black">All Biology Labs</div>
                    <div className={`text-[11px] ${bioLabFilter === "all" ? "text-slate-300" : "text-slate-500"}`}>
                      Full NCERT Manual
                    </div>
                  </div>
                </div>
                <span className="px-2 py-0.5 rounded-full bg-white/15 text-xs font-black">
                  {catalogueExperiments.length}
                </span>
              </button>

              <button
                type="button"
                onClick={() => setBioLabFilter("botany")}
                className={`p-3 rounded-2xl border-2 text-left transition-all cursor-pointer flex items-center justify-between gap-2 ${
                  bioLabFilter === "botany"
                    ? "bg-emerald-700 text-white border-emerald-700 shadow-sm"
                    : "bg-white text-slate-800 border-emerald-200/80 hover:border-emerald-400"
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <div
                    className={`w-9 h-9 rounded-xl flex items-center justify-center ${
                      bioLabFilter === "botany" ? "bg-white/15 text-white" : "bg-emerald-50 text-emerald-700"
                    }`}
                  >
                    <Leaf className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="text-xs font-black">Botany Lab</div>
                    <div className={`text-[11px] ${bioLabFilter === "botany" ? "text-emerald-100" : "text-slate-500"}`}>
                      Plant Biology &amp; Ecology
                    </div>
                  </div>
                </div>
                <span
                  className={`px-2 py-0.5 rounded-full text-xs font-black ${
                    bioLabFilter === "botany" ? "bg-white/20 text-white" : "bg-emerald-50 text-emerald-800"
                  }`}
                >
                  {bioCounts.botany}
                </span>
              </button>

              <button
                type="button"
                onClick={() => setBioLabFilter("zoology")}
                className={`p-3 rounded-2xl border-2 text-left transition-all cursor-pointer flex items-center justify-between gap-2 ${
                  bioLabFilter === "zoology"
                    ? "bg-rose-700 text-white border-rose-700 shadow-sm"
                    : "bg-white text-slate-800 border-rose-200/80 hover:border-rose-400"
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <div
                    className={`w-9 h-9 rounded-xl flex items-center justify-center ${
                      bioLabFilter === "zoology" ? "bg-white/15 text-white" : "bg-rose-50 text-rose-700"
                    }`}
                  >
                    <Bug className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="text-xs font-black">Zoology Lab</div>
                    <div className={`text-[11px] ${bioLabFilter === "zoology" ? "text-rose-100" : "text-slate-500"}`}>
                      Animal Biology &amp; Human Physiology
                    </div>
                  </div>
                </div>
                <span
                  className={`px-2 py-0.5 rounded-full text-xs font-black ${
                    bioLabFilter === "zoology" ? "bg-white/20 text-white" : "bg-rose-50 text-rose-800"
                  }`}
                >
                  {bioCounts.zoology}
                </span>
              </button>
            </div>
          )}

          {/* NCERT Syllabus Scope Filter */}
          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
            <div className="flex flex-wrap items-center gap-1.5">
              {(
                [
                  { id: "all", label: `All Official NCERT (${catalogueExperiments.length})` },
                  { id: "cbse_prescribed", label: `CBSE 2026–27 Exam Practicals (${bioCounts.cbse})` },
                  { id: "ncert_manual", label: "Additional NCERT Lab Manual Exercises" },
                ] as const
              ).map((sf) => (
                <button
                  key={sf.id}
                  type="button"
                  onClick={() => setBioSyllabusFilter(sf.id)}
                  className={`px-3 py-1 rounded-xl text-[11px] font-extrabold border cursor-pointer transition-all ${
                    bioSyllabusFilter === sf.id
                      ? "bg-emerald-600 text-white border-emerald-600"
                      : "bg-white text-slate-600 border-slate-200 hover:bg-slate-50"
                  }`}
                >
                  {sf.label}
                </button>
              ))}
            </div>
            <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-500">
              <BookOpen className="w-3.5 h-3.5 text-emerald-600" />
              Verified against official NCERT Class {activeLevel.yearNumber} Biology Lab Manual
            </span>
          </div>
        </div>
      )}

      {/* Search, Filter & Sort Toolbar */}
      <div className="bg-white rounded-2xl border border-slate-200 p-3 sm:p-4 shadow-2xs flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3">
        {/* Search Input */}
        <div className="relative flex-1 min-w-0">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by experiment title, serial number, or keyword..."
            className="w-full pl-10 pr-4 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs sm:text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-400"
          />
        </div>

        {/* Status Filter Pills */}
        <div className="flex items-center gap-1 overflow-x-auto py-0.5">
          {(
            [
              { id: "all", label: "All" },
              { id: "not_started", label: "Not Started" },
              { id: "in_progress", label: "In Progress" },
              { id: "completed", label: "Completed" },
              { id: "saved", label: "Saved" },
            ] as const
          ).map((f) => (
            <button
              key={f.id}
              onClick={() => setStatusFilter(f.id)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap cursor-pointer transition-all ${
                statusFilter === f.id
                  ? "bg-slate-900 text-white"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200"
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

        {/* Sort Selector */}
        <div className="flex items-center gap-1.5 shrink-0">
          <ArrowUpDown className="w-3.5 h-3.5 text-slate-500" />
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as SortOption)}
            className="px-3 py-1.5 rounded-xl bg-slate-100 border border-slate-200 text-xs font-bold text-slate-700 focus:outline-none cursor-pointer"
          >
            <option value="order">Sort: Syllabus Order</option>
            <option value="title">Sort: Title (A–Z)</option>
            <option value="time">Sort: Duration</option>
          </select>
        </div>
      </div>

      {/* Experiment Cards Grid */}
      {catalogueExperiments.length === 0 ? (
        <div className="rounded-3xl bg-amber-50 border border-amber-200 p-8 text-center text-amber-950 space-y-2">
          <p className="font-display font-black text-base">
            Official Practical Manual Not Yet Published for {selectedBoard.shortName} {activeLevel.shortLabel} {selectedSubject.displayName}
          </p>
          <p className="text-xs text-amber-900 max-w-xl mx-auto leading-relaxed">
            KinderKidsSpace displays only experiments verified from official board documents and never fabricates or substitutes third-party practical lists. Once the board publishes this official PDF manual, its exact verified experiments will appear here.
          </p>
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-3xl bg-white border border-slate-200 p-10 text-center text-slate-500">
          <p className="font-bold text-slate-700">No experiments match your current filter.</p>
          <button
            onClick={() => {
              setQuery("");
              setStatusFilter("all");
            }}
            className="mt-3 px-4 py-2 rounded-xl bg-slate-900 text-white text-xs font-bold cursor-pointer"
          >
            Clear Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
          {filtered.map(({ mapping, experiment }, idx) => {
            const prog = getProgress(experiment.id);
            const status = prog?.status ?? "not_started";
            const isSaved = !!prog?.saved;
            const simBadge = getSimBadge(experiment.simulationStyle);
            const SimIcon = simBadge.icon;
            const isBioExp = experiment.subjectTag === "botany" || experiment.subjectTag === "zoology";
            const hasLiveBio3D =
              !!BIOLOGY_11_LAB_REGISTRY[experiment.id] || !!BIOLOGY_12_LAB_REGISTRY[experiment.id];

            return (
              <motion.div
                key={mapping.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.03 }}
                className="rounded-3xl bg-white border border-slate-200/90 hover:border-emerald-300 shadow-2xs hover:shadow-md transition-all p-5 flex flex-col justify-between gap-4"
              >
                <div className="space-y-3">
                  {/* Top Meta Row */}
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="px-2.5 py-1 rounded-lg bg-slate-900 text-white font-mono text-[11px] font-black">
                        {mapping.practicalNumber}
                      </span>
                      {mapping.examGrouping && (
                        <span className="px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 text-[11px] font-bold">
                          {mapping.examGrouping}
                        </span>
                      )}
                      {selectedSubject.subjectKey === "biology" && (
                        <span
                          className={`inline-flex items-center gap-1 px-2 py-1 rounded-lg border text-[10.5px] font-bold capitalize ${
                            experiment.subjectTag === "botany"
                              ? "bg-green-50 text-green-800 border-green-200"
                              : "bg-rose-50 text-rose-800 border-rose-200"
                          }`}
                        >
                          {experiment.subjectTag === "botany" ? (
                            <Leaf className="w-3 h-3" />
                          ) : (
                            <Bug className="w-3 h-3" />
                          )}
                          {experiment.subjectTag}
                        </span>
                      )}
                      {experiment.ncertMeta && (
                        <span className="px-2 py-1 rounded-lg bg-slate-50 text-slate-600 border border-slate-200 text-[10px] font-mono font-semibold">
                          {experiment.ncertMeta.sourcePdf} • {experiment.ncertMeta.bookPage}
                        </span>
                      )}
                    </div>

                    <button
                      onClick={() => toggleSaved(experiment.id)}
                      className={`p-1.5 rounded-xl border transition-colors cursor-pointer ${
                        isSaved
                          ? "bg-amber-50 border-amber-300 text-amber-600"
                          : "bg-slate-50 border-slate-200 text-slate-400 hover:text-slate-700"
                      }`}
                      title={isSaved ? "Remove bookmark" : "Save experiment"}
                      aria-label={isSaved ? "Remove bookmark" : "Save experiment"}
                    >
                      <Bookmark className={`w-4 h-4 ${isSaved ? "fill-amber-500" : ""}`} />
                    </button>
                  </div>

                  {/* Official Board-Mapped Title & Aim */}
                  <div>
                    {experiment.ncertMeta && (
                      <div className="text-[11px] font-extrabold text-emerald-700 mb-0.5">
                        {experiment.ncertMeta.chapterTopic}
                      </div>
                    )}
                    <h3 className="text-base sm:text-lg font-display font-extrabold text-slate-900 leading-snug">
                      {mapping.officialTitle}
                    </h3>
                    <p className="mt-1.5 text-xs text-slate-600 line-clamp-2 leading-relaxed">
                      {experiment.aim}
                    </p>
                  </div>

                  {/* Metadata Chips */}
                  <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold">
                    {isBioExp ? (
                      <span
                        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border ${
                          hasLiveBio3D
                            ? "bg-emerald-600 text-white border-emerald-600 shadow-2xs"
                            : "bg-amber-50 text-amber-800 border-amber-200"
                        }`}
                      >
                        <Microscope className="w-3.5 h-3.5" />
                        <span>{hasLiveBio3D ? "3D Interactive Lab Live" : "NCERT Manual • 3D Queued"}</span>
                      </span>
                    ) : (
                      <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border ${simBadge.cls}`}>
                        <SimIcon className="w-3.5 h-3.5" />
                        <span>{simBadge.label}</span>
                      </span>
                    )}
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-50 border border-slate-200 text-slate-600">
                      <Clock className="w-3.5 h-3.5" />
                      <span>~{experiment.estimatedMinutes} min</span>
                    </span>
                    {mapping.marks != null && (
                      <span className="px-2.5 py-1 rounded-lg bg-amber-50 border border-amber-200 text-amber-800">
                        {mapping.marks} Marks
                      </span>
                    )}
                    <span
                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg ${
                        status === "completed"
                          ? "bg-emerald-100 text-emerald-800"
                          : status === "in_progress"
                          ? "bg-blue-100 text-blue-800"
                          : "bg-slate-100 text-slate-600"
                      }`}
                    >
                      {status === "completed" && <CheckCircle2 className="w-3.5 h-3.5" />}
                      <span>
                        {status === "completed"
                          ? "Completed"
                          : status === "in_progress"
                          ? "In Progress"
                          : "Not Started"}
                      </span>
                    </span>
                  </div>
                </div>

                {/* CTA Footer */}
                <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                  <span className="text-[11px] font-semibold text-slate-500">
                    {activeLevel.shortLabel} • {selectedSubject.displayName}
                  </span>
                  <button
                    onClick={() => openExperiment(mapping.id)}
                    className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black flex items-center gap-1.5 shadow-xs cursor-pointer transition-all active:scale-95"
                  >
                    <PlayCircle className="w-4 h-4" />
                    <span>{status === "in_progress" ? "Resume Experiment" : "Start Experiment"}</span>
                  </button>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}
    </div>
  );
};
