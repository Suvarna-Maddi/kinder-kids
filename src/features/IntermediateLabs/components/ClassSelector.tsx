// components/ClassSelector.tsx
// Step 2 of Intermediate Labs Student Journey: Board-Appropriate Class / Academic Year Selection

import React from "react";
import { motion } from "framer-motion";
import { GraduationCap, ChevronRight, Info, BookOpen } from "lucide-react";
import { useIntermediateLabs } from "../context/IntermediateContext";

export const ClassSelector: React.FC = () => {
  const { selectedBoard, mappings, selectYear, selection, selectBoard } = useIntermediateLabs();

  if (!selectedBoard) return null;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 border border-blue-200 text-blue-800 text-[11px] font-black uppercase tracking-wider">
            Step 2 of 4 • {selectedBoard.shortName}
          </span>
          <h2 className="mt-2 text-2xl sm:text-3xl font-display font-extrabold text-slate-900">
            Choose Your Class / Academic Year
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Displaying official terminology configured for <strong>{selectedBoard.name}</strong>.
          </p>
        </div>

        <button
          onClick={() => selectBoard(null)}
          className="self-start sm:self-auto px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold cursor-pointer transition-colors"
        >
          Change Board
        </button>
      </div>

      {/* Two Academic Year Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {selectedBoard.levels.map((level, idx) => {
          const isSelected = selection.yearNumber === level.yearNumber;
          const count = mappings.filter(
            (m) => m.boardId === selectedBoard.id && m.yearNumber === level.yearNumber
          ).length;

          return (
            <motion.button
              key={level.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.06 }}
              whileHover={{ y: -3 }}
              onClick={() => selectYear(level.yearNumber)}
              className={`text-left rounded-3xl p-6 bg-white border-2 transition-all cursor-pointer flex flex-col justify-between gap-5 shadow-2xs hover:shadow-lg ${
                isSelected
                  ? "border-blue-500 ring-2 ring-blue-100"
                  : "border-slate-200/90 hover:border-slate-300"
              }`}
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div
                    className="w-12 h-12 rounded-2xl flex items-center justify-center text-white shadow-sm"
                    style={{ backgroundColor: selectedBoard.accentColor }}
                  >
                    <GraduationCap className="w-6 h-6" />
                  </div>
                  <span className="px-3 py-1 rounded-full bg-slate-100 text-slate-700 text-xs font-black">
                    {count} Mapped Practicals
                  </span>
                </div>

                <div>
                  <h3 className="text-xl sm:text-2xl font-display font-extrabold text-slate-900">
                    {level.label}
                  </h3>
                  <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">
                    {level.subtitle}
                  </p>
                </div>

                <div className="flex flex-wrap gap-1.5 pt-1">
                  {selectedBoard.subjects.map((sub) => (
                    <span
                      key={sub.id}
                      className="px-2.5 py-1 rounded-lg bg-slate-50 border border-slate-200 text-slate-700 text-[11px] font-bold"
                    >
                      {sub.displayName}
                    </span>
                  ))}
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-sm font-black text-blue-700">
                <span className="inline-flex items-center gap-1.5">
                  <BookOpen className="w-4 h-4" />
                  <span>Select {level.shortLabel}</span>
                </span>
                <ChevronRight className="w-5 h-5" />
              </div>
            </motion.button>
          );
        })}
      </div>

      {/* Board Exam Pattern Configuration Note (Honest Draft Disclosure) */}
      <div className="rounded-2xl bg-white border border-slate-200 p-4 sm:p-5 shadow-2xs flex flex-col sm:flex-row gap-3 items-start">
        <div className="w-9 h-9 rounded-xl bg-amber-50 border border-amber-200 flex items-center justify-center text-amber-700 shrink-0">
          <Info className="w-5 h-5" />
        </div>
        <div className="space-y-1 text-xs text-slate-600 leading-relaxed">
          <div className="flex flex-wrap items-center gap-2">
            <strong className="text-slate-900 text-sm">
              {selectedBoard.shortName} Examination Pattern Configuration
            </strong>
            <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-900 text-[10px] font-black uppercase">
              {selectedBoard.examRule.verificationStatus === "verified_official"
                ? "Officially Verified"
                : "Sample Draft — Configurable"}
            </span>
          </div>
          <p>{selectedBoard.examRule.practicalPatternNote}</p>
          <p className="text-slate-500">
            <strong>Record Book:</strong> {selectedBoard.examRule.recordBookNote} •{" "}
            <strong>Viva:</strong> {selectedBoard.examRule.vivaRequirementNote}
          </p>
        </div>
      </div>
    </div>
  );
};
