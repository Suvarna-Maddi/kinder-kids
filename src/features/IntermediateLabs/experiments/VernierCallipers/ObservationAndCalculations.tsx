// experiments/VernierCallipers/ObservationAndCalculations.tsx
// Dynamic Observation Tables (NCERT Tables E1.1 a, b, c), Step-by-Step Calculations,
// and Final Results derived strictly from actual student measurements.

import React, { useState } from "react";
import {
  Table2,
  Trash2,
  Plus,
  Calculator,
  CheckCircle2,
  FlaskConical,
  Edit3,
  Save,
  X,
  Award,
} from "lucide-react";
import {
  LAB_SPECIMENS,
  ObservationTrial,
  VernierReadingBreakdown,
  computeBeakerVolume,
  computeBlockDensity,
  computeMean,
  computeSphereVolume,
  formatCm,
  formatSignedCm,
  roundTo,
} from "./vernierEngine";

// =============================================================================
// SECTION 8: DYNAMIC OBSERVATION TABLES (NCERT E1.1 a / b / c)
// =============================================================================

interface ObservationTableSectionProps {
  trials: ObservationTrial[];
  currentReading: VernierReadingBreakdown;
  canRecordCurrent: boolean;
  onRecordCurrentTrial: () => void;
  onDeleteTrial: (id: string) => void;
  onUpdateTrial: (id: string, msrCm: number, coincidingDiv: number) => void;
  onClearAllTrials: () => void;
  onGoToLab: () => void;
}

export const ObservationTableSection: React.FC<ObservationTableSectionProps> = ({
  trials,
  currentReading,
  canRecordCurrent,
  onRecordCurrentTrial,
  onDeleteTrial,
  onUpdateTrial,
  onClearAllTrials,
  onGoToLab,
}) => {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editMsr, setEditMsr] = useState("");
  const [editDiv, setEditDiv] = useState("");

  const extTrials = trials.filter((t) => t.tableCategory === "external_body");
  const blockTrials = trials.filter((t) => t.tableCategory === "rect_block");
  const vesselTrials = trials.filter((t) => t.tableCategory === "hollow_vessel");

  const startEdit = (t: ObservationTrial) => {
    setEditingId(t.id);
    setEditMsr(String(t.msrCm));
    setEditDiv(String(t.coincidingDiv));
  };

  const commitEdit = (id: string) => {
    const msr = parseFloat(editMsr);
    const div = parseInt(editDiv, 10);
    if (!Number.isNaN(msr) && !Number.isNaN(div) && div >= 0) {
      onUpdateTrial(id, msr, div);
    }
    setEditingId(null);
  };

  const renderTable = (
    title: string,
    subtitle: string,
    rows: ObservationTrial[],
    emptyHint: string
  ) => {
    // Group means by dimensionLabel
    const dimGroups = new Map<string, ObservationTrial[]>();
    rows.forEach((r) => {
      const key = `${r.specimenName} — ${r.dimensionLabel}`;
      dimGroups.set(key, [...(dimGroups.get(key) || []), r]);
    });

    return (
      <div className="bg-white rounded-2xl border border-slate-200 shadow-2xs overflow-hidden">
        <div className="px-4 py-3 bg-slate-50 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-black text-slate-900">{title}</h3>
            <p className="text-xs text-slate-500">{subtitle}</p>
          </div>
          <span className="px-2.5 py-0.5 rounded-full bg-blue-50 border border-blue-200 text-blue-700 text-[11px] font-black">
            {rows.length} {rows.length === 1 ? "Trial" : "Trials"}
          </span>
        </div>

        {rows.length === 0 ? (
          <div className="p-6 text-center space-y-2">
            <p className="text-xs text-slate-500">{emptyHint}</p>
            <button
              type="button"
              onClick={onGoToLab}
              className="px-3.5 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-black inline-flex items-center gap-1.5 cursor-pointer"
            >
              <FlaskConical className="w-3.5 h-3.5" />
              <span>Measure in 3D Virtual Lab</span>
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-100/80 text-slate-600 border-b border-slate-200">
                  <th className="py-2.5 px-3 font-black">S.No</th>
                  <th className="py-2.5 px-3 font-black">Object / Dimension</th>
                  <th className="py-2.5 px-3 font-black text-right">MSR (cm)</th>
                  <th className="py-2.5 px-3 font-black text-right">Coinciding (n)</th>
                  <th className="py-2.5 px-3 font-black text-right">VSR = n×LC (cm)</th>
                  <th className="py-2.5 px-3 font-black text-right">Observed (cm)</th>
                  <th className="py-2.5 px-3 font-black text-right">Zero Corr. (cm)</th>
                  <th className="py-2.5 px-3 font-black text-right">Corrected (cm)</th>
                  <th className="py-2.5 px-3 font-black text-center">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-mono">
                {rows.map((row, idx) => {
                  const isEditing = editingId === row.id;
                  return (
                    <tr key={row.id} className="hover:bg-slate-50/70">
                      <td className="py-2 px-3 font-bold text-slate-500">{idx + 1}</td>
                      <td className="py-2 px-3 font-sans">
                        <div className="font-bold text-slate-800">{row.specimenName}</div>
                        <div className="text-[10px] text-slate-500">
                          {row.dimensionLabel} • Pos {row.orientationIndex + 1}
                          {row.enteredByStudent && (
                            <span className="ml-1.5 px-1.5 py-0.2 rounded bg-emerald-100 text-emerald-800 font-bold">
                              Verified Independent
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="py-2 px-3 text-right">
                        {isEditing ? (
                          <input
                            type="number"
                            step="0.01"
                            value={editMsr}
                            onChange={(e) => setEditMsr(e.target.value)}
                            className="w-16 px-1.5 py-0.5 rounded border border-blue-400 text-right bg-white"
                          />
                        ) : (
                          formatCm(row.msrCm, row.leastCountCm)
                        )}
                      </td>
                      <td className="py-2 px-3 text-right">
                        {isEditing ? (
                          <input
                            type="number"
                            step="1"
                            min="0"
                            value={editDiv}
                            onChange={(e) => setEditDiv(e.target.value)}
                            className="w-12 px-1.5 py-0.5 rounded border border-blue-400 text-right bg-white"
                          />
                        ) : (
                          row.coincidingDiv
                        )}
                      </td>
                      <td className="py-2 px-3 text-right text-slate-700">
                        {formatCm(row.vsrCm, row.leastCountCm)}
                      </td>
                      <td className="py-2 px-3 text-right font-semibold text-slate-800">
                        {formatCm(row.observedCm, row.leastCountCm)}
                      </td>
                      <td className="py-2 px-3 text-right text-amber-700">
                        {formatSignedCm(row.zeroCorrectionCm, row.leastCountCm)}
                      </td>
                      <td className="py-2 px-3 text-right font-black text-indigo-700">
                        {formatCm(row.correctedCm, row.leastCountCm)}
                      </td>
                      <td className="py-2 px-3 text-center">
                        <div className="inline-flex items-center gap-1">
                          {isEditing ? (
                            <>
                              <button
                                type="button"
                                onClick={() => commitEdit(row.id)}
                                className="p-1 rounded bg-emerald-100 text-emerald-700 hover:bg-emerald-200 cursor-pointer"
                                title="Save"
                              >
                                <Save className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => setEditingId(null)}
                                className="p-1 rounded bg-slate-100 text-slate-600 hover:bg-slate-200 cursor-pointer"
                                title="Cancel"
                              >
                                <X className="w-3.5 h-3.5" />
                              </button>
                            </>
                          ) : (
                            <>
                              <button
                                type="button"
                                onClick={() => startEdit(row)}
                                className="p-1 rounded hover:bg-slate-100 text-slate-500 hover:text-blue-600 cursor-pointer"
                                title="Edit reading"
                              >
                                <Edit3 className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => onDeleteTrial(row.id)}
                                className="p-1 rounded hover:bg-rose-50 text-slate-400 hover:text-rose-600 cursor-pointer"
                                title="Delete row"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>

            {/* Group Mean Summary Footer */}
            <div className="px-4 py-2.5 bg-indigo-50/70 border-t border-indigo-100 flex flex-wrap gap-3">
              {Array.from(dimGroups.entries()).map(([label, groupRows]) => {
                const mean = computeMean(groupRows.map((g) => g.correctedCm)) ?? 0;
                const lc = groupRows[0]?.leastCountCm ?? 0.01;
                return (
                  <div
                    key={label}
                    className="px-3 py-1 rounded-xl bg-white border border-indigo-200 text-xs flex items-center gap-2"
                  >
                    <span className="font-bold text-slate-700">Mean {label}:</span>
                    <span className="font-mono font-black text-indigo-700">
                      {formatCm(mean, lc)} cm ({roundTo(mean * 10, 2)} mm)
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="space-y-4">
      {/* Header & Quick Add Bar */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <Table2 className="w-5 h-5 text-blue-600" />
            <h2 className="text-lg font-display font-extrabold text-slate-900">
              Section 8: Dynamic Observation Tables
            </h2>
          </div>
          <p className="text-xs text-slate-600 mt-0.5">
            Current Instrument LC = <strong>{currentReading.leastCountCm} cm</strong> • Active Zero Error ={" "}
            <strong>{formatSignedCm(currentReading.zeroErrorCm, currentReading.leastCountCm)} cm</strong> • Zero Correction ={" "}
            <strong>{formatSignedCm(currentReading.zeroCorrectionCm, currentReading.leastCountCm)} cm</strong>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {canRecordCurrent && (
            <button
              type="button"
              onClick={onRecordCurrentTrial}
              className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black flex items-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Record Live Instrument Reading</span>
            </button>
          )}
          {trials.length > 0 && (
            <button
              type="button"
              onClick={onClearAllTrials}
              className="px-3 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-700 text-xs font-bold cursor-pointer"
            >
              Clear All
            </button>
          )}
        </div>
      </div>

      {renderTable(
        "Table E1.1 (a): External Diameter of Spherical / Cylindrical Body",
        "Lower external jaws (A, B) — Pendulum Bob or Machined Metal Cylinder",
        extTrials,
        "No external body diameter readings yet. Measure the Brass Pendulum Bob or Metal Cylinder in the 3D Lab across 3 positions."
      )}

      {renderTable(
        "Table E1.1 (b): Dimensions of Rectangular Block (Length l, Breadth b, Height h)",
        "Lower external jaws (A, B) — Known mass m = 136.5 g for Density calculation",
        blockTrials,
        "No rectangular block dimensions recorded yet. Select 'Rectangular Block' in the 3D Lab and measure Length (l), Breadth (b), and Height (h)."
      )}

      {renderTable(
        "Table E1.1 (c): Internal Diameter (D') and Depth (h') of Hollow Beaker / Calorimeter",
        "Upper internal jaws (C, D) for D' and Metallic Depth Strip (N) for h'",
        vesselTrials,
        "No hollow vessel readings recorded yet. Switch to Internal Jaws or Depth Rod mode for Glass Beaker or Copper Calorimeter."
      )}
    </div>
  );
};

// =============================================================================
// SECTIONS 9 & 10: STEP-BY-STEP CALCULATIONS & FINAL RESULTS
// =============================================================================

interface CalculationsAndResultProps {
  trials: ObservationTrial[];
  currentReading: VernierReadingBreakdown;
  modeView: "calculations" | "result";
  onGoToLab: () => void;
}

export const CalculationsAndResultSection: React.FC<CalculationsAndResultProps> = ({
  trials,
  currentReading,
  modeView,
  onGoToLab,
}) => {
  // Compute real stats strictly from recorded student trials
  const bobTrials = trials.filter((t) => t.specimenId === "pendulum_bob");
  const cylTrials = trials.filter((t) => t.specimenId === "metal_cylinder");
  const extTargetTrials = bobTrials.length >= cylTrials.length ? bobTrials : cylTrials;
  const extMeanCm = computeMean(extTargetTrials.map((t) => t.correctedCm));
  const extSpecName = extTargetTrials[0]?.specimenName ?? "Spherical / Cylindrical Body";
  const sphereVol =
    extTargetTrials[0]?.specimenId === "pendulum_bob" && extMeanCm
      ? computeSphereVolume(extMeanCm)
      : null;

  // Rectangular block density (requires at least 1 reading of l, b, and h)
  const blockL = computeMean(
    trials.filter((t) => t.specimenId === "rect_block" && t.dimensionKey === "length").map((t) => t.correctedCm)
  );
  const blockB = computeMean(
    trials.filter((t) => t.specimenId === "rect_block" && t.dimensionKey === "breadth").map((t) => t.correctedCm)
  );
  const blockH = computeMean(
    trials.filter((t) => t.specimenId === "rect_block" && t.dimensionKey === "height").map((t) => t.correctedCm)
  );
  const blockSpec = LAB_SPECIMENS.find((s) => s.id === "rect_block")!;
  const blockDensity =
    blockL && blockB && blockH
      ? computeBlockDensity(blockL, blockB, blockH, blockSpec.massGrams ?? 136.5)
      : null;

  // Hollow beaker / calorimeter internal volume
  const beakerD = computeMean(
    trials
      .filter((t) => t.specimenId === "glass_beaker" && t.dimensionKey === "internal_diameter")
      .map((t) => t.correctedCm)
  );
  const beakerH = computeMean(
    trials
      .filter((t) => t.specimenId === "glass_beaker" && t.dimensionKey === "internal_depth")
      .map((t) => t.correctedCm)
  );
  const calD = computeMean(
    trials
      .filter((t) => t.specimenId === "copper_calorimeter" && t.dimensionKey === "internal_diameter")
      .map((t) => t.correctedCm)
  );
  const calH = computeMean(
    trials
      .filter((t) => t.specimenId === "copper_calorimeter" && t.dimensionKey === "internal_depth")
      .map((t) => t.correctedCm)
  );

  const vesselName = beakerD || beakerH ? "Borosilicate Glass Beaker" : "Copper Calorimeter Vessel";
  const vesselD = beakerD ?? calD;
  const vesselH = beakerH ?? calH;
  const vesselVol = vesselD && vesselH ? computeBeakerVolume(vesselD, vesselH) : null;

  if (modeView === "result") {
    return (
      <div className="bg-white rounded-2xl border border-slate-200 shadow-2xs p-5 space-y-5">
        <div className="flex items-center gap-2">
          <Award className="w-5 h-5 text-emerald-600" />
          <h2 className="text-lg font-display font-extrabold text-slate-900">
            Section 10: Final Experimental Results
          </h2>
        </div>

        <p className="text-xs text-slate-600">
          All values below are dynamically calculated strictly from the observations you recorded in the Virtual Laboratory (never fabricated or hardcoded).
        </p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Result A: External Diameter */}
          <div className="p-4 rounded-2xl bg-blue-50/70 border border-blue-200 space-y-2">
            <div className="text-[11px] font-black uppercase tracking-wider text-blue-700">
              (a) External Body Diameter
            </div>
            {extMeanCm !== null ? (
              <>
                <div className="text-xs font-bold text-slate-700">{extSpecName}</div>
                <div className="text-2xl font-mono font-black text-blue-950">
                  {formatCm(extMeanCm, currentReading.leastCountCm)} cm
                </div>
                <div className="text-xs font-mono text-blue-800">
                  = {roundTo(extMeanCm * 10, 2)} mm = {roundTo(extMeanCm, 3)} × 10⁻² m
                </div>
                {sphereVol && (
                  <div className="pt-1.5 border-t border-blue-200 text-xs text-blue-900">
                    Sphere Volume V = <strong>{sphereVol.volumeCm3.toFixed(2)} cm³</strong> (
                    {(sphereVol.volumeM3 * 1e6).toFixed(2)} × 10⁻⁶ m³)
                  </div>
                )}
              </>
            ) : (
              <p className="text-xs text-slate-500">
                Record at least 1 external diameter reading (Pendulum Bob or Cylinder) in the 3D Lab.
              </p>
            )}
          </div>

          {/* Result B: Rectangular Block Density */}
          <div className="p-4 rounded-2xl bg-indigo-50/70 border border-indigo-200 space-y-2">
            <div className="text-[11px] font-black uppercase tracking-wider text-indigo-700">
              (b) Rectangular Block Density
            </div>
            {blockDensity && blockL && blockB && blockH ? (
              <>
                <div className="text-xs font-bold text-slate-700">
                  m = {blockSpec.massGrams} g • V = {blockDensity.volumeCm3.toFixed(2)} cm³
                </div>
                <div className="text-2xl font-mono font-black text-indigo-950">
                  {blockDensity.densityGcm3.toFixed(2)} g/cm³
                </div>
                <div className="text-xs font-mono text-indigo-800">
                  = {blockDensity.densityKgM3.toFixed(0)} kg m⁻³
                </div>
                <div className="text-[11px] font-mono text-slate-600 pt-1 border-t border-indigo-200">
                  l={blockL.toFixed(2)}, b={blockB.toFixed(2)}, h={blockH.toFixed(2)} cm
                </div>
              </>
            ) : (
              <p className="text-xs text-slate-500">
                Measure Length (l), Breadth (b), and Height (h) of the Rectangular Block to compute density ρ = m / (l·b·h).
              </p>
            )}
          </div>

          {/* Result C: Hollow Vessel Internal Volume */}
          <div className="p-4 rounded-2xl bg-emerald-50/70 border border-emerald-200 space-y-2">
            <div className="text-[11px] font-black uppercase tracking-wider text-emerald-700">
              (c) Hollow Vessel Internal Volume
            </div>
            {vesselVol && vesselD && vesselH ? (
              <>
                <div className="text-xs font-bold text-slate-700">{vesselName}</div>
                <div className="text-2xl font-mono font-black text-emerald-950">
                  {vesselVol.volumeCm3.toFixed(2)} cm³
                </div>
                <div className="text-xs font-mono text-emerald-800">
                  = {vesselVol.volumeCm3.toFixed(2)} × 10⁻⁶ m³
                </div>
                <div className="text-[11px] font-mono text-slate-600 pt-1 border-t border-emerald-200">
                  D'={vesselD.toFixed(2)} cm • h'={vesselH.toFixed(2)} cm
                </div>
              </>
            ) : (
              <p className="text-xs text-slate-500">
                Measure both Internal Diameter (D') and Depth (h') of the Glass Beaker or Calorimeter in the 3D Lab.
              </p>
            )}
          </div>
        </div>

        {trials.length === 0 && (
          <div className="pt-2">
            <button
              type="button"
              onClick={onGoToLab}
              className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-black cursor-pointer"
            >
              Return to 3D Virtual Lab to Take Measurements
            </button>
          </div>
        )}
      </div>
    );
  }

  // Calculations View (Section 9)
  const latestTrial = trials[trials.length - 1] || null;

  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-2xs p-5 space-y-5">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Calculator className="w-5 h-5 text-indigo-600" />
          <h2 className="text-lg font-display font-extrabold text-slate-900">
            Section 9: Step-by-Step Scientific Calculations
          </h2>
        </div>
        <span className="text-xs font-bold text-slate-500">{trials.length} Recorded Trials</span>
      </div>

      {/* 8-Step Calculation Breakdown for Latest Reading */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
          <div className="text-xs font-black text-slate-800">Step 1: Least Count (LC)</div>
          <div className="text-xs font-mono text-indigo-700">
            LC = 1 MSD / N = 1 mm / {Math.round(1 / currentReading.leastCountMm)} ={" "}
            <strong>
              {currentReading.leastCountMm} mm = {currentReading.leastCountCm} cm
            </strong>
          </div>
        </div>

        <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
          <div className="text-xs font-black text-slate-800">Step 2: Zero Error & Correction</div>
          <div className="text-xs font-mono text-amber-800">
            Zero Error = {formatSignedCm(currentReading.zeroErrorCm, currentReading.leastCountCm)} cm ⇒{" "}
            <strong>
              Zero Correction = {formatSignedCm(currentReading.zeroCorrectionCm, currentReading.leastCountCm)} cm
            </strong>
          </div>
        </div>

        {latestTrial ? (
          <>
            <div className="p-3.5 rounded-xl bg-blue-50/60 border border-blue-200 space-y-1">
              <div className="text-xs font-black text-blue-900">
                Steps 3–5: Latest Trial ({latestTrial.specimenName} — {latestTrial.dimensionLabel})
              </div>
              <div className="text-xs font-mono text-blue-900 space-y-0.5">
                <div>MSR = {formatCm(latestTrial.msrCm, latestTrial.leastCountCm)} cm</div>
                <div>
                  VSR = n × LC = {latestTrial.coincidingDiv} × {latestTrial.leastCountCm} ={" "}
                  {formatCm(latestTrial.vsrCm, latestTrial.leastCountCm)} cm
                </div>
                <div>
                  Observed = MSR + VSR ={" "}
                  <strong>{formatCm(latestTrial.observedCm, latestTrial.leastCountCm)} cm</strong>
                </div>
              </div>
            </div>

            <div className="p-3.5 rounded-xl bg-emerald-50/60 border border-emerald-200 space-y-1">
              <div className="text-xs font-black text-emerald-900">
                Step 6: Apply Zero Correction
              </div>
              <div className="text-xs font-mono text-emerald-900 space-y-0.5">
                <div>
                  Corrected = Observed + Zero Correction ={" "}
                  {formatCm(latestTrial.observedCm, latestTrial.leastCountCm)} + (
                  {formatSignedCm(latestTrial.zeroCorrectionCm, latestTrial.leastCountCm)})
                </div>
                <div className="text-sm font-black">
                  = {formatCm(latestTrial.correctedCm, latestTrial.leastCountCm)} cm ={" "}
                  {roundTo(latestTrial.correctedCm * 10, 2)} mm ={" "}
                  {roundTo(latestTrial.correctedCm, 3)} × 10⁻² m
                </div>
              </div>
            </div>
          </>
        ) : (
          <div className="md:col-span-2 p-4 rounded-xl bg-amber-50/60 border border-amber-200 text-xs text-amber-900">
            Record at least one reading in the 3D Virtual Lab to populate Steps 3–8 with your real measurements!
          </div>
        )}
      </div>

      {/* Derived Mean, Density, and Volume Formula Substitutions */}
      <div className="space-y-3 pt-2 border-t border-slate-100">
        <div className="text-xs font-black uppercase tracking-wider text-slate-400">
          Steps 7 & 8: Mean Value & Derived Physical Quantities
        </div>

        {extMeanCm !== null && (
          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-mono space-y-1">
            <div className="font-sans font-black text-slate-900">
              (a) Mean Corrected Diameter — {extSpecName} ({extTargetTrials.length} trials)
            </div>
            <div>
              D = ({extTargetTrials.map((t) => formatCm(t.correctedCm, t.leastCountCm)).join(" + ")}) /{" "}
              {extTargetTrials.length} = <strong>{extMeanCm.toFixed(3)} cm</strong> ={" "}
              {extMeanCm.toFixed(3)} × 10⁻² m
            </div>
            {sphereVol && (
              <div className="text-indigo-700">
                Sphere Volume V = (4/3)π(D/2)³ = (4/3)π({sphereVol.radiusCm.toFixed(3)})³ ={" "}
                <strong>{sphereVol.volumeCm3.toFixed(3)} cm³</strong>
              </div>
            )}
          </div>
        )}

        {blockDensity && blockL && blockB && blockH && (
          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-mono space-y-1">
            <div className="font-sans font-black text-slate-900">
              (b) Rectangular Steel Block — Volume & Density (m = {blockSpec.massGrams} g)
            </div>
            <div>
              V = l × b × h = {blockL.toFixed(2)} × {blockB.toFixed(2)} × {blockH.toFixed(2)} ={" "}
              <strong>{blockDensity.volumeCm3.toFixed(3)} cm³</strong> ({blockDensity.volumeCm3.toFixed(3)} × 10⁻⁶ m³)
            </div>
            <div className="text-indigo-700">
              ρ = m / V = {blockSpec.massGrams} / {blockDensity.volumeCm3.toFixed(3)} ={" "}
              <strong>
                {blockDensity.densityGcm3.toFixed(3)} g cm⁻³ = {blockDensity.densityKgM3.toFixed(1)} kg m⁻³
              </strong>
            </div>
          </div>
        )}

        {vesselVol && vesselD && vesselH && (
          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-mono space-y-1">
            <div className="font-sans font-black text-slate-900">
              (c) {vesselName} — Internal Volume
            </div>
            <div>
              Mean D' = {vesselD.toFixed(2)} cm (r' = {vesselVol.radiusCm.toFixed(3)} cm), Mean h' ={" "}
              {vesselH.toFixed(2)} cm
            </div>
            <div className="text-emerald-700">
              V' = π r'² h' = π × ({vesselVol.radiusCm.toFixed(3)})² × {vesselH.toFixed(2)} ={" "}
              <strong>
                {vesselVol.volumeCm3.toFixed(2)} cm³ = {vesselVol.volumeCm3.toFixed(2)} × 10⁻⁶ m³
              </strong>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
