// components/SubjectSelector.tsx
// Step 3 of Intermediate Labs Student Journey: Configurable Board-Specific Subject Selection
// Automatically shows Physics, Chemistry, Botany & Zoology OR Physics, Chemistry & Biology per board!

import React from "react";
import { motion } from "framer-motion";
import { Atom, FlaskConical, Leaf, Bug, Dna, ChevronRight, CheckCircle2 } from "lucide-react";
import { useIntermediateLabs } from "../context/IntermediateContext";
import { BoardSubjectKey } from "../types/intermediate";

function getSubjectIcon(key: BoardSubjectKey) {
  switch (key) {
    case "physics":
      return Atom;
    case "chemistry":
      return FlaskConical;
    case "botany":
      return Leaf;
    case "zoology":
      return Bug;
    case "biology":
      return Dna;
  }
}

export const SubjectSelector: React.FC = () => {
  const {
    selectedBoard,
    selection,
    mappings,
    masterExperiments,
    selectSubject,
    selectYear,
    getProgress,
  } = useIntermediateLabs();

  if (!selectedBoard || !selection.yearNumber) return null;

  const activeLevel = selectedBoard.levels.find((l) => l.yearNumber === selection.yearNumber);
  const publishedExpIds = new Set(
    masterExperiments.filter((e) => e.status === "published").map((e) => e.id)
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-[11px] font-black uppercase tracking-wider">
            Step 3 of 4 • {selectedBoard.shortName} • {activeLevel?.shortLabel}
          </span>
          <h2 className="mt-2 text-2xl sm:text-3xl font-display font-extrabold text-slate-900">
            Select a Science Subject
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            {selectedBoard.combinesBiology
              ? `${selectedBoard.shortName} combines Botany and Zoology practicals under Biology.`
              : `${selectedBoard.shortName} offers separate dedicated Botany and Zoology practical laboratories.`}
          </p>
        </div>

        <button
          onClick={() => selectYear(null)}
          className="self-start sm:self-auto px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold cursor-pointer transition-colors"
        >
          Change Class
        </button>
      </div>

      <div
        className={`grid grid-cols-1 sm:grid-cols-2 ${
          selectedBoard.subjects.length >= 4 ? "lg:grid-cols-4" : "lg:grid-cols-3"
        } gap-4 sm:gap-5`}
      >
        {selectedBoard.subjects
          .slice()
          .sort((a, b) => a.displayOrder - b.displayOrder)
          .map((subject, idx) => {
            const Icon = getSubjectIcon(subject.subjectKey);
            const subMaps = mappings.filter(
              (m) =>
                m.boardId === selectedBoard.id &&
                m.yearNumber === selection.yearNumber &&
                m.subjectKey === subject.subjectKey &&
                publishedExpIds.has(m.experimentId)
            );
            const completedCount = subMaps.filter(
              (m) => getProgress(m.experimentId)?.status === "completed"
            ).length;
            const pct = subMaps.length > 0 ? Math.round((completedCount / subMaps.length) * 100) : 0;

            return (
              <motion.button
                key={subject.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.05 }}
                whileHover={{ y: -3 }}
                onClick={() => selectSubject(subject.subjectKey)}
                className="text-left rounded-3xl p-5 bg-white border-2 border-slate-200/90 hover:border-slate-300 shadow-2xs hover:shadow-lg transition-all cursor-pointer flex flex-col justify-between gap-4"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div
                      className="w-12 h-12 rounded-2xl flex items-center justify-center text-white shadow-sm"
                      style={{ backgroundColor: subject.accentColor }}
                    >
                      <Icon className="w-6 h-6" />
                    </div>
                    <span className="px-2.5 py-1 rounded-full bg-slate-100 text-slate-700 text-xs font-black">
                      {subMaps.length} Practicals
                    </span>
                  </div>

                  <div>
                    <h3 className="text-lg sm:text-xl font-display font-extrabold text-slate-900">
                      {subject.displayName}
                    </h3>
                    <p className="mt-1 text-xs text-slate-600 leading-relaxed">
                      {subject.description}
                    </p>
                  </div>
                </div>

                <div className="space-y-2.5 pt-3 border-t border-slate-100">
                  <div>
                    <div className="flex items-center justify-between text-[11px] font-bold text-slate-500 mb-1">
                      <span className="inline-flex items-center gap-1">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                        {completedCount}/{subMaps.length} Completed
                      </span>
                      <span>{pct}%</span>
                    </div>
                    <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all"
                        style={{ width: `${pct}%`, backgroundColor: subject.accentColor }}
                      />
                    </div>
                  </div>

                  <div
                    className="flex items-center justify-between text-xs font-black"
                    style={{ color: subject.accentColor }}
                  >
                    <span>Open Experiment Catalogue</span>
                    <ChevronRight className="w-4 h-4" />
                  </div>
                </div>
              </motion.button>
            );
          })}
      </div>
    </div>
  );
};
