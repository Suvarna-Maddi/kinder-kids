// components/BoardSelector.tsx
// Step 1 of Intermediate Labs Student Journey: Education Board Selection

import React from "react";
import { motion } from "framer-motion";
import { Building2, ChevronRight, Layers, Sparkles } from "lucide-react";
import { useIntermediateLabs } from "../context/IntermediateContext";

export const BoardSelector: React.FC = () => {
  const { boards, mappings, selectBoard, selection } = useIntermediateLabs();

  const publishedBoards = boards.filter((b) => b.isPublished);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-[11px] font-black uppercase tracking-wider">
            Step 1 of 4 • Education Board
          </span>
          <h2 className="mt-2 text-2xl sm:text-3xl font-display font-extrabold text-slate-900">
            Select Your Education Board
          </h2>
          <p className="mt-1 text-sm text-slate-600 max-w-2xl">
            Each board configures its own class terminology, subject grouping (combined Biology vs. separate Botany &amp; Zoology), practical serial numbers, and record-book format.
          </p>
        </div>

        <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-50 border border-emerald-200 text-[11px] font-bold text-emerald-900 shrink-0">
          <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
          <span>Verified Official Board Manuals • Authentic Counts</span>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
        {publishedBoards.map((board, idx) => {
          const isSelected = selection.boardId === board.id;
          const mappedCount = mappings.filter((m) => m.boardId === board.id).length;

          return (
            <motion.button
              key={board.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.03 }}
              whileHover={{ y: -3 }}
              onClick={() => selectBoard(board.id)}
              className={`text-left rounded-3xl p-5 bg-white border-2 transition-all cursor-pointer flex flex-col justify-between gap-4 shadow-2xs hover:shadow-lg ${
                isSelected
                  ? "border-emerald-500 ring-2 ring-emerald-200"
                  : "border-slate-200/90 hover:border-slate-300"
              }`}
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div
                    className="w-12 h-12 rounded-2xl flex items-center justify-center font-display font-black text-sm text-white shadow-sm shrink-0"
                    style={{ backgroundColor: board.accentColor }}
                  >
                    {board.code.slice(0, 5)}
                  </div>
                  <span className="px-2.5 py-1 rounded-full bg-slate-100 text-slate-600 text-[11px] font-bold">
                    {board.region}
                  </span>
                </div>

                <div>
                  <h3 className="text-base sm:text-lg font-display font-extrabold text-slate-900 leading-snug">
                    {board.shortName}
                  </h3>
                  <p className="text-[11px] font-semibold text-slate-500 mt-0.5">
                    {board.name}
                  </p>
                </div>

                <p className="text-xs text-slate-600 leading-relaxed line-clamp-3">
                  {board.description}
                </p>
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2 text-xs">
                <div className="flex items-center gap-1.5 text-slate-600 font-bold">
                  <Layers className="w-3.5 h-3.5 text-slate-400" />
                  <span>
                    {board.combinesBiology ? "Phy • Chem • Bio" : "Phy • Chem • Bot • Zoo"}
                  </span>
                </div>
                <span className="inline-flex items-center gap-1 font-black text-emerald-700">
                  <span>{mappedCount} Labs</span>
                  <ChevronRight className="w-4 h-4" />
                </span>
              </div>
            </motion.button>
          );
        })}
      </div>

      <div className="rounded-2xl bg-slate-50 border border-slate-200/80 px-4 py-3 flex items-center gap-3 text-xs text-slate-600">
        <Building2 className="w-4 h-4 text-slate-500 shrink-0" />
        <span>
          Administrators can add new regional or international education boards and customize subject groupings directly from the <strong>Admin Console</strong>.
        </span>
      </div>
    </div>
  );
};
