// components/AdminDashboard.tsx
// Role-Gated Administration Console for Intermediate Virtual Labs.
// Strictly restricted to authenticated Administrators (isAdmin === true).
// Allows managing Education Boards, Biology vs Botany+Zoology groupings, Master Experiments,
// Board-Specific Practical Mappings (serial numbers, titles, marks), and Publish/Archive states.

import React, { useState } from "react";
import { ShieldCheck, Plus, RotateCcw, Layers, FlaskConical, Link2 } from "lucide-react";
import { useIntermediateLabs } from "../context/IntermediateContext";
import { AcademicYearNumber, CanonicalSubjectTag } from "../types/intermediate";

export const AdminDashboard: React.FC = () => {
  const {
    boards,
    masterExperiments,
    mappings,
    adminAddBoard,
    adminToggleBoardBiologyGrouping,
    adminAddMasterExperiment,
    adminUpdateExperimentStatus,
    adminUpdateMapping,
    adminResetDemoData,
  } = useIntermediateLabs();

  const [tab, setTab] = useState<"boards" | "masters" | "mappings">("boards");

  // New Board Form
  const [boardCode, setBoardCode] = useState("");
  const [boardName, setBoardName] = useState("");
  const [boardRegion, setBoardRegion] = useState("");
  const [boardCombinesBio, setBoardCombinesBio] = useState(true);
  const [year1Label, setYear1Label] = useState("Class 11");
  const [year2Label, setYear2Label] = useState("Class 12");

  // New Master Experiment Form
  const [expTitle, setExpTitle] = useState("");
  const [expSubject, setExpSubject] = useState<CanonicalSubjectTag>("physics");
  const [expYear, setExpYear] = useState<AcademicYearNumber>(11);
  const [expAim, setExpAim] = useState("");
  const [expMinutes, setExpMinutes] = useState(30);

  // Mapping Filter
  const [mapBoardId, setMapBoardId] = useState<string>(boards[0]?.id || "board-cbse");

  const handleCreateBoard = (e: React.FormEvent) => {
    e.preventDefault();
    if (!boardCode.trim() || !boardName.trim()) return;
    adminAddBoard({
      code: boardCode.trim(),
      name: boardName.trim(),
      shortName: boardCode.trim().toUpperCase(),
      region: boardRegion.trim() || "State Board",
      description: `Custom board curriculum for ${boardName.trim()}.`,
      combinesBiology: boardCombinesBio,
      year1Label: year1Label.trim() || "Class 11",
      year2Label: year2Label.trim() || "Class 12",
      accentColor: "#0f766e",
    });
    setBoardCode("");
    setBoardName("");
    setBoardRegion("");
  };

  const handleCreateExperiment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!expTitle.trim() || !expAim.trim()) return;
    adminAddMasterExperiment({
      canonicalTitle: expTitle.trim(),
      subjectTag: expSubject,
      defaultYear: expYear,
      aim: expAim.trim(),
      estimatedMinutes: expMinutes,
    });
    setExpTitle("");
    setExpAim("");
  };

  const boardMappings = mappings.filter((m) => m.boardId === mapBoardId);

  return (
    <div className="space-y-6">
      {/* Admin Header */}
      <div className="rounded-3xl bg-slate-900 text-white p-5 sm:p-6 shadow-md flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="w-11 h-11 rounded-2xl bg-emerald-500/20 border border-emerald-400/40 flex items-center justify-center text-emerald-300 shrink-0">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <div>
            <span className="text-[10.5px] font-black uppercase tracking-wider text-emerald-300">
              Restricted Administrator Module
            </span>
            <h2 className="text-xl sm:text-2xl font-display font-extrabold">
              Intermediate Labs Curriculum Manager
            </h2>
            <p className="text-xs text-slate-300 mt-0.5">
              Manage boards, subject groupings, reusable master practicals, and board-specific mappings without duplicating experiments.
            </p>
          </div>
        </div>

        <button
          onClick={adminResetDemoData}
          className="self-start sm:self-auto px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Reset Defaults</span>
        </button>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap items-center gap-2">
        {(
          [
            { id: "boards", label: `Boards & Grouping (${boards.length})`, icon: Layers },
            { id: "masters", label: `Master Library (${masterExperiments.length})`, icon: FlaskConical },
            { id: "mappings", label: `Board Mappings (${mappings.length})`, icon: Link2 },
          ] as const
        ).map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`px-4 py-2 rounded-2xl text-xs font-black flex items-center gap-2 cursor-pointer transition-all ${
                tab === t.id
                  ? "bg-slate-900 text-white shadow-sm"
                  : "bg-white border border-slate-200 text-slate-700 hover:bg-slate-50"
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{t.label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB 1: BOARDS & SUBJECT GROUPING */}
      {tab === "boards" && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          {/* Add New Board Form */}
          <form
            onSubmit={handleCreateBoard}
            className="rounded-3xl bg-white border border-slate-200 p-5 shadow-2xs space-y-3 h-fit"
          >
            <h3 className="text-sm font-display font-extrabold text-slate-900 flex items-center gap-1.5">
              <Plus className="w-4 h-4 text-emerald-600" />
              <span>Add New Education Board</span>
            </h3>
            <input
              type="text"
              required
              value={boardCode}
              onChange={(e) => setBoardCode(e.target.value)}
              placeholder="Board Code (e.g., KSEAB, KERALA)"
              className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-semibold"
            />
            <input
              type="text"
              required
              value={boardName}
              onChange={(e) => setBoardName(e.target.value)}
              placeholder="Official Board Name"
              className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-semibold"
            />
            <input
              type="text"
              value={boardRegion}
              onChange={(e) => setBoardRegion(e.target.value)}
              placeholder="State / Region (e.g., Karnataka)"
              className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-semibold"
            />
            <div className="grid grid-cols-2 gap-2">
              <input
                type="text"
                value={year1Label}
                onChange={(e) => setYear1Label(e.target.value)}
                placeholder="Year 1 Label"
                className="px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-semibold"
              />
              <input
                type="text"
                value={year2Label}
                onChange={(e) => setYear2Label(e.target.value)}
                placeholder="Year 2 Label"
                className="px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-semibold"
              />
            </div>
            <label className="flex items-center gap-2 text-xs font-bold text-slate-700 cursor-pointer pt-1">
              <input
                type="checkbox"
                checked={boardCombinesBio}
                onChange={(e) => setBoardCombinesBio(e.target.checked)}
                className="accent-emerald-600"
              />
              <span>Combine Botany &amp; Zoology into Biology</span>
            </label>
            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black cursor-pointer"
            >
              Add Board &amp; Map Library
            </button>
          </form>

          {/* Boards List */}
          <div className="lg:col-span-2 space-y-3">
            {boards.map((b) => (
              <div
                key={b.id}
                className="rounded-2xl bg-white border border-slate-200 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span
                      className="px-2 py-0.5 rounded-md text-white text-[10px] font-black"
                      style={{ backgroundColor: b.accentColor }}
                    >
                      {b.code}
                    </span>
                    <strong className="text-sm text-slate-900">{b.name}</strong>
                  </div>
                  <div className="text-xs text-slate-500 mt-1">
                    {b.levels.map((l) => l.shortLabel).join(" / ")} • Subjects:{" "}
                    <strong>{b.subjects.map((s) => s.displayName).join(", ")}</strong>
                  </div>
                </div>
                <button
                  onClick={() => adminToggleBoardBiologyGrouping(b.id)}
                  className="self-start sm:self-auto px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold cursor-pointer shrink-0"
                >
                  {b.combinesBiology ? "Split → Botany & Zoology" : "Combine → Biology"}
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 2: MASTER EXPERIMENT LIBRARY */}
      {tab === "masters" && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          <form
            onSubmit={handleCreateExperiment}
            className="rounded-3xl bg-white border border-slate-200 p-5 shadow-2xs space-y-3 h-fit"
          >
            <h3 className="text-sm font-display font-extrabold text-slate-900 flex items-center gap-1.5">
              <Plus className="w-4 h-4 text-blue-600" />
              <span>Add Reusable Master Experiment</span>
            </h3>
            <input
              type="text"
              required
              value={expTitle}
              onChange={(e) => setExpTitle(e.target.value)}
              placeholder="Canonical Experiment Title"
              className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-semibold"
            />
            <div className="grid grid-cols-2 gap-2">
              <select
                value={expSubject}
                onChange={(e) => setExpSubject(e.target.value as CanonicalSubjectTag)}
                className="px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-bold"
              >
                <option value="physics">Physics</option>
                <option value="chemistry">Chemistry</option>
                <option value="botany">Botany</option>
                <option value="zoology">Zoology</option>
              </select>
              <select
                value={expYear}
                onChange={(e) => setExpYear(Number(e.target.value) as AcademicYearNumber)}
                className="px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-bold"
              >
                <option value={11}>Class 11 / 1st Yr</option>
                <option value={12}>Class 12 / 2nd Yr</option>
              </select>
            </div>
            <textarea
              required
              rows={3}
              value={expAim}
              onChange={(e) => setExpAim(e.target.value)}
              placeholder="Aim / Scientific Objective..."
              className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-semibold"
            />
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-slate-600">Est. Minutes:</span>
              <input
                type="number"
                min={10}
                max={90}
                value={expMinutes}
                onChange={(e) => setExpMinutes(Number(e.target.value))}
                className="w-20 px-2 py-1 rounded-lg bg-slate-50 border border-slate-200 font-mono font-bold text-right"
              />
            </div>
            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-black cursor-pointer"
            >
              Create &amp; Auto-Map Across Boards
            </button>
          </form>

          <div className="lg:col-span-2 space-y-2.5 max-h-[540px] overflow-y-auto pr-1">
            {masterExperiments.map((exp) => (
              <div
                key={exp.id}
                className="rounded-2xl bg-white border border-slate-200 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-1.5 text-[10px] font-black uppercase">
                    <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-700">
                      {exp.subjectTag}
                    </span>
                    <span className="px-2 py-0.5 rounded bg-blue-50 text-blue-700">
                      Class {exp.defaultYear}
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded ${
                        exp.status === "published"
                          ? "bg-emerald-100 text-emerald-800"
                          : exp.status === "draft"
                          ? "bg-amber-100 text-amber-800"
                          : "bg-slate-200 text-slate-600"
                      }`}
                    >
                      {exp.status}
                    </span>
                  </div>
                  <div className="text-xs sm:text-sm font-bold text-slate-900 mt-1">
                    {exp.canonicalTitle}
                  </div>
                </div>
                <select
                  value={exp.status}
                  onChange={(e) =>
                    adminUpdateExperimentStatus(
                      exp.id,
                      e.target.value as "published" | "draft" | "archived"
                    )
                  }
                  className="px-2.5 py-1.5 rounded-xl bg-slate-100 border border-slate-200 text-xs font-bold cursor-pointer shrink-0"
                >
                  <option value="published">Published</option>
                  <option value="draft">Draft</option>
                  <option value="archived">Archived</option>
                </select>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 3: BOARD-SPECIFIC MAPPINGS */}
      {tab === "mappings" && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-2 bg-white rounded-2xl border border-slate-200 p-3">
            <span className="text-xs font-black text-slate-700">Filter Board:</span>
            {boards.map((b) => (
              <button
                key={b.id}
                onClick={() => setMapBoardId(b.id)}
                className={`px-3 py-1 rounded-xl text-xs font-bold cursor-pointer ${
                  mapBoardId === b.id
                    ? "bg-slate-900 text-white"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                }`}
              >
                {b.shortName}
              </button>
            ))}
          </div>

          <div className="space-y-2.5 max-h-[520px] overflow-y-auto pr-1">
            {boardMappings.map((m) => (
              <div
                key={m.id}
                className="rounded-2xl bg-white border border-slate-200 p-3.5 grid grid-cols-1 md:grid-cols-12 gap-2.5 items-center"
              >
                <div className="md:col-span-2">
                  <input
                    type="text"
                    value={m.practicalNumber}
                    onChange={(e) =>
                      adminUpdateMapping(m.id, { practicalNumber: e.target.value })
                    }
                    className="w-full px-2.5 py-1.5 rounded-lg bg-slate-50 border border-slate-200 font-mono text-xs font-bold"
                    title="Board-specific Practical Number"
                  />
                </div>
                <div className="md:col-span-6">
                  <input
                    type="text"
                    value={m.officialTitle}
                    onChange={(e) =>
                      adminUpdateMapping(m.id, { officialTitle: e.target.value })
                    }
                    className="w-full px-2.5 py-1.5 rounded-lg bg-slate-50 border border-slate-200 text-xs font-bold text-slate-800"
                    title="Board-specific Official Experiment Title"
                  />
                </div>
                <div className="md:col-span-2 text-[11px] font-bold text-slate-500 capitalize">
                  Yr {m.yearNumber} • {m.subjectKey}
                </div>
                <div className="md:col-span-2 flex items-center gap-1">
                  <input
                    type="number"
                    min={0}
                    max={50}
                    placeholder="Marks"
                    value={m.marks ?? ""}
                    onChange={(e) =>
                      adminUpdateMapping(m.id, {
                        marks: e.target.value === "" ? null : Number(e.target.value),
                      })
                    }
                    className="w-full px-2 py-1.5 rounded-lg bg-slate-50 border border-slate-200 font-mono text-xs font-bold"
                    title="Official Marks (leave empty if unverified)"
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
