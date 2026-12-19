import React, { useState, useCallback } from "react";
import {
  SPECIMENS,
  ORGANELLES,
  COMPARISON_ROWS,
  CellSpecimenId,
  MicroscopeViewMode,
  MagnificationLevel,
} from "./microscopeCellData";
import { CellCutawayScene3D } from "./CellCutawayScene3D";
import { SlidePrepBench } from "./SlidePrepBench";
import {
  Microscope,
  Box,
  Columns2,
  CheckCircle2,
  Sun,
  Focus,
  Move,
  Eye,
  Sparkles,
  RotateCcw,
} from "lucide-react";
import { sounds } from "../../../utils/soundEffects";

interface MicroscopeCellExperimentProps {
  onStepComplete?: () => void;
  onComplete?: () => void;
}

const MAG_LEVELS: MagnificationLevel[] = [40, 100, 400, 1000];

export const MicroscopeCellExperiment: React.FC<MicroscopeCellExperimentProps> = ({
  onStepComplete,
  onComplete,
}) => {
  const [specimen, setSpecimen] = useState<CellSpecimenId>("plant");
  const [viewMode, setViewMode] = useState<MicroscopeViewMode>("microscope");

  // Interactive Slide Preparation (0..4; 4 = mounted on stage & ready to observe)
  const [prepStage, setPrepStage] = useState<Record<CellSpecimenId, number>>({
    plant: 0,
    animal: 0,
  });

  // Microscope optical controls
  const [magnification, setMagnification] = useState<MagnificationLevel>(100);
  const [coarseFocus, setCoarseFocus] = useState<number>(64);
  const [fineFocus, setFineFocus] = useState<number>(4);
  const [illumination, setIllumination] = useState<number>(85);
  const [stageX, setStageX] = useState<number>(0);
  const [stageY, setStageY] = useState<number>(0);

  // Selected organelle for inspector + 3D inspection modes
  const [selectedOrganelleId, setSelectedOrganelleId] = useState<string>("nucleus");
  const [explodedView, setExplodedView] = useState<boolean>(false);
  const [isolatedView, setIsolatedView] = useState<boolean>(false);

  const currentSpecimen = SPECIMENS[specimen];
  const currentPrep = prepStage[specimen];
  const isMounted = currentPrep >= 4;

  // Focus calculation (combined coarse + fine vs optimal focus)
  const effectiveFocus = coarseFocus + fineFocus * 0.25;
  const focusError = Math.abs(effectiveFocus - currentSpecimen.optimalFocus);
  const blurPx = Math.min(14, Math.max(0, (focusError - 2.5) * 0.38));
  const isSharp = focusError <= 5;

  // Optical zoom scale
  const zoomScale =
    magnification === 40 ? 1.05 : magnification === 100 ? 1.45 : magnification === 400 ? 2.25 : 3.3;

  const availableOrganelles = ORGANELLES.filter((o) =>
    specimen === "plant" ? o.inPlant : o.inAnimal
  );

  const selectedOrganelle =
    availableOrganelles.find((o) => o.id === selectedOrganelleId) || availableOrganelles[0];

  const handleSpecimenChange = (next: CellSpecimenId) => {
    setSpecimen(next);
    setStageX(0);
    setStageY(0);
    setCoarseFocus(SPECIMENS[next].optimalFocus - 4);
    setFineFocus(0);
    sounds.playClick?.();
  };

  const handleAdvancePrep = () => {
    setPrepStage((prev) => {
      const nextStep = Math.min(4, prev[specimen] + 1);
      if (nextStep === 4) {
        onStepComplete?.();
        sounds.playSuccess?.();
      } else {
        sounds.playClick?.();
      }
      return { ...prev, [specimen]: nextStep };
    });
  };

  const handleResetPrep = () => {
    setPrepStage((prev) => ({ ...prev, [specimen]: 0 }));
    sounds.playClick?.();
  };

  const handleAutoFocus = () => {
    setCoarseFocus(currentSpecimen.optimalFocus);
    setFineFocus(0);
    onStepComplete?.();
    sounds.playSuccess?.();
  };

  const handleSelectOrganelle = useCallback((id: string) => {
    setSelectedOrganelleId(id);
    sounds.playClick?.();
  }, []);

  return (
    <div className="w-full h-full flex flex-col bg-slate-50 text-slate-900 overflow-hidden select-none">
      {/* TOP BAR: Mode Switcher & Specimen Selector */}
      <div className="shrink-0 px-3 py-2 bg-white border-b border-slate-200 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          <button
            onClick={() => setViewMode("microscope")}
            className={`px-3 py-1.5 rounded-lg text-xs font-extrabold flex items-center gap-1.5 transition ${
              viewMode === "microscope"
                ? "bg-emerald-600 text-white shadow-sm"
                : "bg-slate-100 text-slate-700 hover:bg-slate-200"
            }`}
          >
            <Microscope className="w-3.5 h-3.5" />
            1. Microscope Eyepiece
          </button>
          <button
            onClick={() => setViewMode("model3d")}
            className={`px-3 py-1.5 rounded-lg text-xs font-extrabold flex items-center gap-1.5 transition ${
              viewMode === "model3d"
                ? "bg-indigo-600 text-white shadow-sm"
                : "bg-slate-100 text-slate-700 hover:bg-slate-200"
            }`}
          >
            <Box className="w-3.5 h-3.5" />
            2. 3D Cell Cutaway
          </button>
          <button
            onClick={() => {
              setViewMode("compare");
              onComplete?.();
            }}
            className={`px-3 py-1.5 rounded-lg text-xs font-extrabold flex items-center gap-1.5 transition ${
              viewMode === "compare"
                ? "bg-sky-600 text-white shadow-sm"
                : "bg-slate-100 text-slate-700 hover:bg-slate-200"
            }`}
          >
            <Columns2 className="w-3.5 h-3.5" />
            3. Plant vs Animal
          </button>
        </div>

        {viewMode !== "compare" && (
          <div className="flex items-center gap-1.5 bg-slate-100 p-1 rounded-lg">
            <button
              onClick={() => handleSpecimenChange("plant")}
              className={`px-2.5 py-1 rounded-md text-xs font-bold transition ${
                specimen === "plant"
                  ? "bg-emerald-600 text-white shadow-sm"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              🌿 Onion (Plant)
            </button>
            <button
              onClick={() => handleSpecimenChange("animal")}
              className={`px-2.5 py-1 rounded-md text-xs font-bold transition ${
                specimen === "animal"
                  ? "bg-blue-600 text-white shadow-sm"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              🧬 Cheek (Animal)
            </button>
          </div>
        )}
      </div>

      {/* MAIN WORKSPACE: Non-overlapping 3-Column Layout */}
      {viewMode === "compare" ? (
        <div className="flex-1 min-h-0 overflow-y-auto p-4 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {(["plant", "animal"] as CellSpecimenId[]).map((id) => {
              const sp = SPECIMENS[id];
              return (
                <div
                  key={id}
                  className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm"
                >
                  <div className="px-3 py-2 border-b border-slate-100 flex items-center justify-between">
                    <div>
                      <div className="text-sm font-black text-slate-900">{sp.name}</div>
                      <div className="text-[11px] font-semibold text-slate-500">{sp.subtitle}</div>
                    </div>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                      Real Microscopy Photo
                    </span>
                  </div>
                  <div className="h-44 bg-slate-900 relative overflow-hidden">
                    <img
                      src={sp.imageUrl}
                      alt={sp.name}
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute bottom-1.5 right-2 text-[10px] bg-black/65 text-white px-2 py-0.5 rounded">
                      {sp.attribution} ({sp.license})
                    </div>
                  </div>
                  <div className="p-2.5 text-xs text-slate-600 font-medium">
                    <strong className="text-slate-800">Shape:</strong> {sp.naturalShape}
                  </div>
                </div>
              );
            })}
          </div>

          <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm">
            <div className="px-3.5 py-2.5 bg-slate-900 text-white text-xs font-black uppercase tracking-wider">
              Plant Cell vs. Animal Cell — Key Structural Differences
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead className="bg-slate-100 text-slate-700 font-extrabold">
                  <tr>
                    <th className="px-3 py-2">Feature / Organelle</th>
                    <th className="px-3 py-2 text-emerald-800">🌿 Plant Cell</th>
                    <th className="px-3 py-2 text-blue-800">🧬 Animal Cell</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {COMPARISON_ROWS.map((row) => (
                    <tr key={row.feature} className="hover:bg-slate-50">
                      <td className="px-3 py-2 font-bold text-slate-800">{row.feature}</td>
                      <td className="px-3 py-2 text-slate-700">{row.plant}</td>
                      <td className="px-3 py-2 text-slate-700">{row.animal}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      ) : (
        <div className="flex-1 min-h-0 flex flex-col lg:flex-row overflow-hidden">
          {/* LEFT PANEL: Specimen Info & Slide Preparation Steps */}
          <aside className="w-full lg:w-64 shrink-0 bg-white border-b lg:border-b-0 lg:border-r border-slate-200 p-3 overflow-y-auto flex flex-col gap-2.5">
            <div>
              <div className="text-[10px] font-black uppercase tracking-wider text-slate-400">
                Active Specimen
              </div>
              <div className="text-sm font-black text-slate-900">{currentSpecimen.name}</div>
              <div className="text-xs font-semibold text-slate-500">{currentSpecimen.subtitle}</div>
              <div className="mt-1.5 inline-flex items-center gap-1.5 text-[11px] font-bold px-2 py-0.5 rounded-md bg-amber-50 text-amber-800 border border-amber-200">
                <span
                  className="w-2 h-2 rounded-full"
                  style={{ backgroundColor: currentSpecimen.stainColor }}
                />
                Stain: {currentSpecimen.stainName}
              </div>
            </div>

            {viewMode === "microscope" ? (
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-black uppercase tracking-wider text-slate-600">
                    Slide Preparation ({currentPrep}/4)
                  </span>
                  {isMounted && (
                    <button
                      onClick={handleResetPrep}
                      className="text-[10px] font-bold text-slate-500 hover:text-slate-800 flex items-center gap-0.5"
                      title="Redo slide preparation"
                    >
                      <RotateCcw className="w-3 h-3" /> Redo
                    </button>
                  )}
                </div>

                {currentSpecimen.prepSteps.map((step) => {
                  const done = currentPrep > step.id;
                  const active = currentPrep === step.id;
                  return (
                    <div
                      key={step.id}
                      className={`p-2 rounded-lg border text-xs transition ${
                        done
                          ? "bg-emerald-50/70 border-emerald-200 text-emerald-900"
                          : active
                          ? "bg-sky-50 border-sky-300 text-slate-900 shadow-sm"
                          : "bg-slate-50 border-slate-200 text-slate-400"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-1 font-bold">
                        <span>
                          {step.id + 1}. {step.title}
                        </span>
                        {done && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />}
                      </div>
                      {active && (
                        <p className="text-[11px] text-slate-600 mt-1 leading-snug">
                          {step.detail} <span className="font-bold text-sky-700">(Perform on bench →)</span>
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="p-2.5 rounded-lg bg-indigo-50 border border-indigo-200 text-xs text-indigo-950 space-y-1">
                <div className="font-black">3D Educational Cutaway</div>
                <p className="text-[11px] leading-snug text-indigo-800">
                  Drag to rotate and scroll to zoom. Click any organelle in 3D or on the right panel to
                  highlight and inspect it.
                </p>
              </div>
            )}
          </aside>

          {/* CENTER STAGE: Large Unobstructed Eyepiece OR 3D Cutaway */}
          <main className="flex-1 min-h-0 relative bg-slate-900 flex flex-col items-center justify-center overflow-hidden">
            {viewMode === "microscope" ? (
              !isMounted ? (
                <SlidePrepBench
                  specimen={specimen}
                  prepStage={currentPrep}
                  onCompleteStep={handleAdvancePrep}
                  onSkipToEyepiece={() => {
                    setPrepStage((prev) => ({ ...prev, [specimen]: 4 }));
                    onStepComplete?.();
                    sounds.playSuccess?.();
                  }}
                />
              ) : (
                <div className="relative w-full h-full flex items-center justify-center p-3">
                  {/* Top-left honesty badge */}
                  <div className="absolute top-2.5 left-3 z-20 px-2.5 py-1 rounded-full bg-black/75 border border-white/15 text-[11px] font-bold text-emerald-300 flex items-center gap-1.5">
                    <Eye className="w-3.5 h-3.5" />
                    Real Light Microscopy Photo · {magnification}×
                  </div>

                  {/* Top-right focus status */}
                  <div
                    className={`absolute top-2.5 right-3 z-20 px-2.5 py-1 rounded-full text-[11px] font-extrabold border ${
                      isSharp
                        ? "bg-emerald-950/85 border-emerald-400/50 text-emerald-300"
                        : "bg-amber-950/85 border-amber-400/50 text-amber-300"
                    }`}
                  >
                    {isSharp ? "● In Sharp Focus" : "○ Out of Focus — Adjust Knob"}
                  </div>

                  {/* Circular Optical Eyepiece Viewport */}
                  <div
                    className="relative rounded-full overflow-hidden border-[8px] border-slate-800 shadow-[0_0_50px_rgba(0,0,0,0.85)] bg-black"
                    style={{
                      width: "min(62vh, 88vw, 430px)",
                      height: "min(62vh, 88vw, 430px)",
                    }}
                  >
                    <img
                      src={currentSpecimen.imageUrl}
                      alt={currentSpecimen.name}
                      draggable={false}
                      className="w-full h-full object-cover transition-[filter] duration-150"
                      style={{
                        transform: `scale(${zoomScale}) translate(${stageX}%, ${stageY}%)`,
                        filter: `blur(${blurPx.toFixed(1)}px) brightness(${(illumination / 75).toFixed(2)})`,
                      }}
                    />
                    {/* Optical Vignette + Eyepiece Reticle Pointer */}
                    <div
                      className="pointer-events-none absolute inset-0 rounded-full"
                      style={{
                        boxShadow: "inset 0 0 48px 14px rgba(0,0,0,0.78)",
                      }}
                    />
                    <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                      <div className="w-full h-px bg-white/15" />
                    </div>
                    <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                      <div className="h-full w-px bg-white/15" />
                    </div>
                  </div>

                  {/* Attribution footer */}
                  <div className="absolute bottom-2 right-3 text-[10px] text-slate-400 bg-black/60 px-2 py-0.5 rounded">
                    Source: {currentSpecimen.attribution} ({currentSpecimen.license})
                  </div>
                </div>
              )
            ) : (
              <div className="relative w-full h-full bg-slate-100">
                <div className="absolute top-2.5 left-3 z-10 px-2.5 py-1 rounded-full bg-white/95 border border-indigo-200 text-[11px] font-extrabold text-indigo-800 shadow-sm">
                  Educational 3D Cutaway Model — {specimen === "plant" ? "Plant Cell" : "Animal Cell"}
                </div>

                {/* 3D Inspection Controls: Exploded View & Isolate Selected Organelle */}
                <div className="absolute top-2.5 right-3 z-10 flex items-center gap-1.5">
                  <button
                    onClick={() => {
                      setExplodedView((v) => !v);
                      sounds.playClick?.();
                    }}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-extrabold border shadow-sm transition ${
                      explodedView
                        ? "bg-amber-500 text-white border-amber-600"
                        : "bg-white/95 text-slate-700 border-slate-200 hover:bg-slate-50"
                    }`}
                  >
                    {explodedView ? "Collapse Cell" : "Exploded View"}
                  </button>
                  <button
                    onClick={() => {
                      setIsolatedView((v) => !v);
                      sounds.playClick?.();
                    }}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-extrabold border shadow-sm transition ${
                      isolatedView
                        ? "bg-indigo-600 text-white border-indigo-700"
                        : "bg-white/95 text-slate-700 border-slate-200 hover:bg-slate-50"
                    }`}
                  >
                    {isolatedView ? "← Back to Full Cell" : "Isolate Organelle"}
                  </button>
                </div>

                {selectedOrganelle && (
                  <div className="pointer-events-none absolute bottom-3 left-3 z-10 px-3 py-1.5 rounded-xl bg-slate-900/85 text-white text-xs font-bold shadow-lg flex items-center gap-2">
                    <span
                      className="w-2.5 h-2.5 rounded-full shrink-0"
                      style={{ backgroundColor: selectedOrganelle.color }}
                    />
                    <span>{selectedOrganelle.name}</span>
                    <span className="text-slate-300 text-[11px]">· {selectedOrganelle.analogy}</span>
                  </div>
                )}

                <CellCutawayScene3D
                  specimen={specimen}
                  selectedOrganelle={selectedOrganelle?.id || null}
                  explodedView={explodedView}
                  isolatedView={isolatedView}
                  onSelectOrganelle={handleSelectOrganelle}
                />
              </div>
            )}
          </main>

          {/* RIGHT PANEL: Interactive Organelle Inspector */}
          <aside className="w-full lg:w-72 shrink-0 bg-white border-t lg:border-t-0 lg:border-l border-slate-200 p-3 overflow-y-auto flex flex-col gap-2.5">
            <div className="text-[11px] font-black uppercase tracking-wider text-slate-500">
              Organelle Inspector ({availableOrganelles.length})
            </div>

            <div className="flex flex-wrap gap-1.5">
              {availableOrganelles.map((org) => {
                const active = selectedOrganelle?.id === org.id;
                return (
                  <button
                    key={org.id}
                    onClick={() => handleSelectOrganelle(org.id)}
                    className={`px-2 py-1 rounded-md text-[11px] font-bold border transition flex items-center gap-1.5 ${
                      active
                        ? "bg-slate-900 text-white border-slate-900 shadow-sm"
                        : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100"
                    }`}
                  >
                    <span
                      className="w-2 h-2 rounded-full shrink-0"
                      style={{ backgroundColor: org.color }}
                    />
                    {org.name}
                  </button>
                );
              })}
            </div>

            {selectedOrganelle && (
              <div className="mt-1 p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <div className="text-sm font-black text-slate-900">{selectedOrganelle.name}</div>
                  <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-amber-100 text-amber-900">
                    Like a {selectedOrganelle.analogy}
                  </span>
                </div>
                <p className="text-xs text-slate-700 leading-relaxed">
                  {selectedOrganelle.functionText}
                </p>
                <div className="pt-1.5 border-t border-slate-200 text-[11px] text-slate-600">
                  <strong className="text-slate-800">Microscope Visibility:</strong>{" "}
                  {selectedOrganelle.microscopeNote}
                </div>
              </div>
            )}
          </aside>
        </div>
      )}

      {/* BOTTOM MICROSCOPE CONTROL BAR (Shown in Microscope Eyepiece mode) */}
      {viewMode === "microscope" && (
        <div className="shrink-0 px-3 py-2 bg-white border-t border-slate-200 flex flex-wrap items-center justify-between gap-3">
          {/* Magnification Turret */}
          <div className="flex items-center gap-1.5">
            <span className="text-[11px] font-black text-slate-500 uppercase">Objective</span>
            <div className="flex items-center gap-1 bg-slate-100 p-0.5 rounded-lg">
              {MAG_LEVELS.map((m) => (
                <button
                  key={m}
                  onClick={() => {
                    setMagnification(m);
                    sounds.playClick?.();
                  }}
                  className={`px-2 py-1 rounded-md text-xs font-extrabold transition ${
                    magnification === m
                      ? "bg-emerald-600 text-white shadow-sm"
                      : "text-slate-700 hover:bg-slate-200"
                  }`}
                >
                  {m}×
                </button>
              ))}
            </div>
          </div>

          {/* Coarse & Fine Focus */}
          <div className="flex items-center gap-3">
            <label className="flex items-center gap-1.5 text-[11px] font-bold text-slate-700">
              <Focus className="w-3.5 h-3.5 text-sky-600" />
              Coarse
              <input
                type="range"
                min={0}
                max={100}
                value={coarseFocus}
                onChange={(e) => setCoarseFocus(Number(e.target.value))}
                className="w-24 accent-sky-600"
              />
            </label>
            <label className="flex items-center gap-1.5 text-[11px] font-bold text-slate-700">
              Fine
              <input
                type="range"
                min={-20}
                max={20}
                value={fineFocus}
                onChange={(e) => setFineFocus(Number(e.target.value))}
                className="w-16 accent-indigo-600"
              />
            </label>
            <button
              onClick={handleAutoFocus}
              className="px-2.5 py-1 rounded-md bg-sky-100 hover:bg-sky-200 text-sky-900 text-[11px] font-extrabold flex items-center gap-1"
            >
              <Sparkles className="w-3 h-3" /> Auto-Focus
            </button>
          </div>

          {/* Illumination */}
          <label className="flex items-center gap-1.5 text-[11px] font-bold text-slate-700">
            <Sun className="w-3.5 h-3.5 text-amber-500" />
            Light
            <input
              type="range"
              min={30}
              max={120}
              value={illumination}
              onChange={(e) => setIllumination(Number(e.target.value))}
              className="w-20 accent-amber-500"
            />
          </label>

          {/* Mechanical Stage X/Y */}
          <div className="flex items-center gap-2 text-[11px] font-bold text-slate-700">
            <Move className="w-3.5 h-3.5 text-slate-500" />
            <span>X</span>
            <input
              type="range"
              min={-25}
              max={25}
              value={stageX}
              onChange={(e) => setStageX(Number(e.target.value))}
              className="w-16 accent-slate-700"
            />
            <span>Y</span>
            <input
              type="range"
              min={-25}
              max={25}
              value={stageY}
              onChange={(e) => setStageY(Number(e.target.value))}
              className="w-16 accent-slate-700"
            />
          </div>
        </div>
      )}
    </div>
  );
};
