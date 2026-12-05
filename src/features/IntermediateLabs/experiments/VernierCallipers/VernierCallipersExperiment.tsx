// experiments/VernierCallipers/VernierCallipersExperiment.tsx
// Master orchestrator for Experiment 1: Use of Vernier Callipers (NCERT Class 11 Physics, E1).
// Integrates all 14 structured dashboard sections, 3D Three.js Vernier Callipers,
// Magnified SVG Scale Reader, Guided & Independent modes, Zero Error Calibration,
// Dynamic Observation Tables, Step-by-Step Calculations, 14-Question Viva, and Practical Record.

import React, { useEffect, useMemo, useState } from "react";
import {
  BookOpen,
  Target,
  Wrench,
  Lightbulb,
  Sigma,
  ListOrdered,
  ShieldAlert,
  AlertTriangle,
  Compass,
  ClipboardCheck,
  Sparkles,
  CheckCircle2,
  FlaskConical,
} from "lucide-react";
import { useAuth } from "@/lib/auth-client";
import { useIntermediateLabs } from "../../context/IntermediateContext";
import { ExperimentLayout } from "../../framework/ExperimentLayout";
import { ExperimentSectionId, PracticalActivityChecklist } from "../../framework/types";
import {
  CaliperPartId,
  DimensionKey,
  LAB_SPECIMENS,
  MeasurementMode,
  ObservationTrial,
  SpecimenId,
  VERNIER_INSTRUMENT_PRESETS,
  VernierInstrumentConfig,
  ZERO_ERROR_PRESETS,
  ZeroErrorPresetId,
  computeScaleReading,
  getSpecimenTargetMm,
  roundTo,
} from "./vernierEngine";
import { CALIPER_PARTS_GUIDE, NCERT_VERNIER_SECTIONS, VERNIER_VIVA_QUESTIONS } from "./vernierContent";
import { VernierCallipers3D } from "./VernierCallipers3D";
import { ScaleVisualizer } from "./ScaleVisualizer";
import { MeasurementControls } from "./MeasurementControls";
import { ZeroErrorCalibration } from "./ZeroErrorCalibration";
import { GuidedModePanel, IndependentModePanel } from "./GuidedAndIndependentPanels";
import {
  CalculationsAndResultSection,
  ObservationTableSection,
} from "./ObservationAndCalculations";
import { PracticalRecordSection, VivaModuleSection } from "./VivaAndPracticalRecord";

const TRIALS_STORAGE_KEY = "kks_exp1_vernier_trials_v1";
const ACTIVITY_STORAGE_KEY = "kks_exp1_vernier_activity_v1";

interface PersistedActivityFlags {
  guidedCompleted: boolean;
  independentPassed: boolean;
  zeroErrorPracticed: boolean;
}

function loadJSON<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export const VernierCallipersExperiment: React.FC = () => {
  const { username, email } = useAuth();
  const {
    selectedBoard,
    selectedSubject,
    activeExperimentEntry,
    openExperiment,
    getProgress,
    markStatus,
    toggleSaved,
    recordVivaScore,
  } = useIntermediateLabs();

  // Default to Section 6 (Virtual Laboratory) so interactive lab is the primary hero focus
  const [activeSection, setActiveSection] = useState<ExperimentSectionId>("virtual-lab");
  const [learningMode, setLearningMode] = useState<"guided" | "independent">("guided");
  const [showScaleHints, setShowScaleHints] = useState(true);

  // Instrument & Measurement Physical State
  const [config, setConfig] = useState<VernierInstrumentConfig>(VERNIER_INSTRUMENT_PRESETS[0]);
  const [zeroErrorId, setZeroErrorId] = useState<ZeroErrorPresetId>("none");
  const [mode, setMode] = useState<MeasurementMode>("external");
  const [specimenId, setSpecimenId] = useState<SpecimenId | null>("pendulum_bob");
  const [dimensionKey, setDimensionKey] = useState<DimensionKey>("diameter");
  const [orientationIndex, setOrientationIndex] = useState<number>(0);
  const [jawOpeningMm, setJawOpeningMm] = useState<number>(38.0);
  const [isLocked, setIsLocked] = useState<boolean>(false);
  const [highlightedPart, setHighlightedPart] = useState<CaliperPartId | null>(null);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  // Persisted Student Trials & Practical Activity Milestones
  const [trials, setTrials] = useState<ObservationTrial[]>(() =>
    loadJSON<ObservationTrial[]>(TRIALS_STORAGE_KEY, [])
  );
  const [activityFlags, setActivityFlags] = useState<PersistedActivityFlags>(() =>
    loadJSON<PersistedActivityFlags>(ACTIVITY_STORAGE_KEY, {
      guidedCompleted: false,
      independentPassed: false,
      zeroErrorPracticed: false,
    })
  );

  useEffect(() => {
    if (typeof window !== "undefined") {
      localStorage.setItem(TRIALS_STORAGE_KEY, JSON.stringify(trials));
    }
  }, [trials]);

  useEffect(() => {
    if (typeof window !== "undefined") {
      localStorage.setItem(ACTIVITY_STORAGE_KEY, JSON.stringify(activityFlags));
    }
  }, [activityFlags]);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg((cur) => (cur === msg ? null : cur)), 3200);
  };

  // Derived zero error preset & physical target dimension
  const zeroPreset =
    ZERO_ERROR_PRESETS.find((p) => p.id === zeroErrorId) || ZERO_ERROR_PRESETS[0];

  const targetMm = useMemo(() => {
    if (!specimenId) return null;
    return getSpecimenTargetMm(specimenId, dimensionKey, orientationIndex);
  }, [specimenId, dimensionKey, orientationIndex]);

  // Compute exact scientific Vernier scale reading from live physical state
  const reading = useMemo(
    () => computeScaleReading(jawOpeningMm, config, zeroPreset.divisionsOffset),
    [jawOpeningMm, config, zeroPreset.divisionsOffset]
  );

  const isInContact =
    specimenId !== null &&
    targetMm !== null &&
    Math.abs(reading.physicalJawMm - targetMm) <= Math.max(reading.leastCountMm * 1.1, 0.06);

  // Mode switching updates specimen & realistic initial jaw opening cleanly
  const handleChangeMode = (nextMode: MeasurementMode) => {
    setIsLocked(false);
    setMode(nextMode);
    if (nextMode === "external") {
      setSpecimenId("pendulum_bob");
      setDimensionKey("diameter");
      setJawOpeningMm(38.0);
    } else if (nextMode === "internal") {
      setSpecimenId("glass_beaker");
      setDimensionKey("internal_diameter");
      setJawOpeningMm(12.0);
    } else {
      setSpecimenId("glass_beaker");
      setDimensionKey("internal_depth");
      setJawOpeningMm(14.0);
    }
    setOrientationIndex(0);
  };

  const handleChangeSpecimen = (nextId: SpecimenId | null) => {
    setIsLocked(false);
    setSpecimenId(nextId);
    setOrientationIndex(0);
    if (!nextId) {
      setJawOpeningMm(0);
      return;
    }
    if (nextId === "rect_block") {
      setDimensionKey("length");
      setJawOpeningMm(54.0);
    } else if (mode === "external") {
      setDimensionKey("diameter");
      setJawOpeningMm(38.0);
    } else if (mode === "internal") {
      setDimensionKey("internal_diameter");
      setJawOpeningMm(12.0);
    } else {
      setDimensionKey("internal_depth");
      setJawOpeningMm(14.0);
    }
  };

  const handleChangeDimension = (nextDim: DimensionKey) => {
    setIsLocked(false);
    setDimensionKey(nextDim);
    const nextTarget = specimenId ? getSpecimenTargetMm(specimenId, nextDim, orientationIndex) : 20;
    setJawOpeningMm(Math.min(config.maxRangeMm, Math.round(nextTarget + 12)));
  };

  const handleChangeOrientation = (idx: number) => {
    setIsLocked(false);
    setOrientationIndex(idx);
    if (specimenId) {
      const nextTarget = getSpecimenTargetMm(specimenId, dimensionKey, idx);
      if (mode === "external") {
        setJawOpeningMm((cur) => Math.max(nextTarget, cur));
      } else {
        setJawOpeningMm((cur) => Math.min(nextTarget, cur));
      }
    }
  };

  const handleCloseJawsForCalibration = () => {
    setIsLocked(false);
    setSpecimenId(null);
    setJawOpeningMm(0);
    showToast("Jaws closed at 0.00 cm — inspect the Magnified Vernier Scale for zero error.");
  };

  const handleResetJaws = () => {
    setIsLocked(false);
    if (!specimenId) {
      setJawOpeningMm(0);
    } else if (mode === "external") {
      setJawOpeningMm(Math.min(config.maxRangeMm, (targetMm ?? 25) + 14));
    } else {
      setJawOpeningMm(8.0);
    }
  };

  const getDimensionMeta = (): {
    category: ObservationTrial["tableCategory"];
    label: string;
  } => {
    if (specimenId === "rect_block") {
      const map: Record<string, string> = {
        length: "Length (l)",
        breadth: "Breadth (b)",
        height: "Height (h)",
      };
      return { category: "rect_block", label: map[dimensionKey] || "Length (l)" };
    }
    if (mode === "internal") {
      return { category: "hollow_vessel", label: "Internal Diameter (D')" };
    }
    if (mode === "depth") {
      return { category: "hollow_vessel", label: "Internal Depth (h')" };
    }
    return { category: "external_body", label: "External Diameter (D)" };
  };

  const recordTrial = (studentOverride?: {
    msrCm: number;
    coincidingDiv: number;
    vsrCm: number;
    observedCm: number;
    zeroCorrectionCm: number;
    correctedCm: number;
  }) => {
    if (!specimenId) {
      showToast("Place a test object first before recording a measurement trial.");
      return;
    }
    const spec = LAB_SPECIMENS.find((s) => s.id === specimenId);
    if (!spec) return;
    const { category, label } = getDimensionMeta();

    const newTrial: ObservationTrial = {
      id: `trial-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      tableCategory: category,
      specimenId,
      specimenName: spec.shortName,
      mode,
      dimensionKey,
      dimensionLabel: label,
      orientationIndex,
      leastCountCm: reading.leastCountCm,
      zeroErrorCm: reading.zeroErrorCm,
      zeroCorrectionCm: studentOverride ? studentOverride.zeroCorrectionCm : reading.zeroCorrectionCm,
      msrCm: studentOverride ? studentOverride.msrCm : reading.msrCm,
      coincidingDiv: studentOverride ? studentOverride.coincidingDiv : reading.coincidingDiv,
      vsrCm: studentOverride ? studentOverride.vsrCm : reading.vsrCm,
      observedCm: studentOverride ? studentOverride.observedCm : reading.observedCm,
      correctedCm: studentOverride ? studentOverride.correctedCm : reading.correctedCm,
      enteredByStudent: !!studentOverride,
      isStudentEntryValid: studentOverride ? true : undefined,
      recordedAt: new Date().toISOString(),
    };

    setTrials((prev) => [...prev, newTrial]);
    if (studentOverride) {
      setActivityFlags((prev) => ({ ...prev, independentPassed: true }));
    }
    showToast(`Recorded ${spec.shortName} (${label}): ${newTrial.correctedCm.toFixed(2)} cm`);
  };

  const handleUpdateTrial = (id: string, msrCm: number, coincidingDiv: number) => {
    setTrials((prev) =>
      prev.map((t) => {
        if (t.id !== id) return t;
        const vsrCm = roundTo(coincidingDiv * t.leastCountCm, 4);
        const observedCm = roundTo(msrCm + vsrCm, 4);
        const correctedCm = roundTo(observedCm + t.zeroCorrectionCm, 4);
        return {
          ...t,
          msrCm,
          coincidingDiv,
          vsrCm,
          observedCm,
          correctedCm,
        };
      })
    );
  };

  const handleDeleteTrial = (id: string) => {
    setTrials((prev) => prev.filter((t) => t.id !== id));
  };

  if (!activeExperimentEntry || !selectedBoard || !selectedSubject) return null;

  const { mapping, experiment } = activeExperimentEntry;
  const activeLevel = selectedBoard.levels.find((l) => l.yearNumber === mapping.yearNumber);
  const progress = getProgress(experiment.id);
  const status = progress?.status ?? "in_progress";
  const vivaBest = progress?.vivaBestScore ?? 0;
  const vivaTotal = VERNIER_VIVA_QUESTIONS.length;

  const checklist: PracticalActivityChecklist = {
    guidedModeCompleted: activityFlags.guidedCompleted,
    independentTrialPassed: activityFlags.independentPassed,
    zeroErrorPracticed: activityFlags.zeroErrorPracticed,
    observationsRecorded: trials.length,
    calculationsReady: trials.length >= 1,
    vivaAttempted: vivaBest > 0 || (progress?.vivaTotalQuestions ?? 0) > 0,
    vivaBestScore: vivaBest,
    vivaTotalQuestions: vivaTotal,
  };

  const renderActiveSection = () => {
    switch (activeSection) {
      // =======================================================================
      // SECTION 6 (HERO DEFAULT): INTERACTIVE 3D VIRTUAL LABORATORY
      // =======================================================================
      case "virtual-lab":
        return (
          <div className="space-y-4">
            {/* Pedagogical Mode Switcher (Guided Learning vs Independent Practice) */}
            <div className="bg-white rounded-2xl border border-slate-200 p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 shadow-2xs">
              <div className="flex items-center gap-2">
                <FlaskConical className="w-4 h-4 text-blue-600" />
                <span className="text-xs sm:text-sm font-black text-slate-900">
                  Interactive 3D Vernier Callipers Laboratory
                </span>
              </div>

              <div className="inline-flex rounded-xl bg-slate-100 p-1 self-start sm:self-auto">
                <button
                  type="button"
                  onClick={() => setLearningMode("guided")}
                  className={`px-3 py-1.5 rounded-lg text-xs font-black flex items-center gap-1.5 cursor-pointer transition-all ${
                    learningMode === "guided"
                      ? "bg-blue-600 text-white shadow-xs"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  <Compass className="w-3.5 h-3.5" />
                  <span>Guided Learning (12 Steps)</span>
                </button>
                <button
                  type="button"
                  onClick={() => setLearningMode("independent")}
                  className={`px-3 py-1.5 rounded-lg text-xs font-black flex items-center gap-1.5 cursor-pointer transition-all ${
                    learningMode === "independent"
                      ? "bg-amber-600 text-white shadow-xs"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  <ClipboardCheck className="w-3.5 h-3.5" />
                  <span>Independent Practice</span>
                </button>
              </div>
            </div>

            {toastMsg && (
              <div className="px-4 py-2.5 rounded-xl bg-emerald-600 text-white text-xs font-bold flex items-center gap-2 shadow-sm">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>{toastMsg}</span>
              </div>
            )}

            {/* Guided OR Independent Mode Active Card */}
            {learningMode === "guided" ? (
              <GuidedModePanel
                mode={mode}
                specimenId={specimenId}
                jawOpeningMm={jawOpeningMm}
                isInContact={isInContact}
                isLocked={isLocked}
                zeroErrorPracticed={activityFlags.zeroErrorPracticed}
                observationsCount={trials.length}
                highlightedPart={highlightedPart}
                onHighlightPart={setHighlightedPart}
                onJumpToObservations={() => setActiveSection("observations")}
                onJumpToCalculations={() => setActiveSection("calculations")}
                guidedCompleted={activityFlags.guidedCompleted}
                onGuidedCompleted={() => {
                  setActivityFlags((prev) => ({ ...prev, guidedCompleted: true }));
                  showToast("Guided Learning Mode completed! Try Independent Practice next.");
                }}
              />
            ) : (
              <IndependentModePanel
                reading={reading}
                specimenSelected={specimenId !== null}
                isInContact={isInContact}
                onValidatedRecord={(vals) => recordTrial(vals)}
              />
            )}

            {/* 3D Interactive Vernier Callipers Viewport */}
            <VernierCallipers3D
              mode={mode}
              specimenId={specimenId}
              dimensionKey={dimensionKey}
              targetMm={targetMm}
              jawOpeningMm={jawOpeningMm}
              zeroErrorMm={reading.zeroErrorMm}
              config={config}
              isLocked={isLocked}
              isInContact={isInContact}
              highlightedPart={highlightedPart}
            />

            {/* Magnified High-Precision SVG Scale Reader */}
            <ScaleVisualizer
              config={config}
              reading={reading}
              showHints={showScaleHints}
              isIndependentMode={learningMode === "independent"}
              onToggleHints={() => setShowScaleHints((v) => !v)}
            />

            {/* Measurement & Instrument Controls */}
            <MeasurementControls
              mode={mode}
              onChangeMode={handleChangeMode}
              specimenId={specimenId}
              onChangeSpecimen={handleChangeSpecimen}
              dimensionKey={dimensionKey}
              onChangeDimension={handleChangeDimension}
              orientationIndex={orientationIndex}
              onChangeOrientation={handleChangeOrientation}
              jawOpeningMm={jawOpeningMm}
              onSetJawOpeningMm={setJawOpeningMm}
              targetMm={targetMm}
              isInContact={isInContact}
              isLocked={isLocked}
              onToggleLock={() => setIsLocked((l) => !l)}
              onResetJaws={handleResetJaws}
              config={config}
              onChangeConfig={(cfg) => {
                setConfig(cfg);
                showToast(`Switched instrument to ${cfg.label}`);
              }}
              leastCountMm={reading.leastCountMm}
              leastCountCm={reading.leastCountCm}
              isIndependentMode={learningMode === "independent"}
              onRecordFromCaliper={() => recordTrial()}
            />

            {/* Zero Error Calibration & Interactive Practice */}
            <ZeroErrorCalibration
              selectedPresetId={zeroErrorId}
              onSelectPreset={setZeroErrorId}
              config={config}
              reading={reading}
              jawOpeningMm={jawOpeningMm}
              hasSpecimen={specimenId !== null}
              onCloseJawsForCalibration={handleCloseJawsForCalibration}
              onCalibrationPracticed={() =>
                setActivityFlags((prev) => ({ ...prev, zeroErrorPracticed: true }))
              }
            />

            {/* Interactive Apparatus Parts Reference (Clicks highlight live 3D parts!) */}
            <div className="bg-white rounded-2xl border border-slate-200 p-4 space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-black uppercase tracking-wider text-slate-400">
                  Interactive 3D Instrument Parts Inspector (Click to Highlight in 3D)
                </span>
                {highlightedPart && (
                  <button
                    type="button"
                    onClick={() => setHighlightedPart(null)}
                    className="text-[11px] font-bold text-blue-600 hover:underline cursor-pointer"
                  >
                    Clear Highlight
                  </button>
                )}
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                {CALIPER_PARTS_GUIDE.map((part) => {
                  const active = highlightedPart === part.id;
                  return (
                    <button
                      key={part.id}
                      type="button"
                      onClick={() => setHighlightedPart(active ? null : part.id)}
                      className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                        active
                          ? "bg-sky-50 border-sky-400 ring-1 ring-sky-400/40"
                          : "bg-slate-50/70 hover:bg-slate-100 border-slate-200"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-1">
                        <span className="text-xs font-black text-slate-900">{part.name}</span>
                        <span className="px-1.5 py-0.5 rounded bg-slate-200 text-slate-700 text-[10px] font-black">
                          {part.code}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-600 mt-1 leading-snug">{part.role}</p>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        );

      // SECTION 1: OVERVIEW
      case "overview":
        return (
          <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 space-y-5 shadow-2xs">
            <div className="flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-blue-600" />
              <h2 className="text-lg font-display font-extrabold text-slate-900">
                Section 1: Experiment Overview
              </h2>
            </div>
            <p className="text-xs font-bold text-blue-700 bg-blue-50 border border-blue-200 rounded-xl px-3.5 py-2">
              {NCERT_VERNIER_SECTIONS.overview.subtitle}
            </p>
            <p className="text-sm text-slate-700 leading-relaxed">
              {NCERT_VERNIER_SECTIONS.overview.summary}
            </p>
            <div>
              <h3 className="text-xs font-black uppercase tracking-wider text-slate-400 mb-2">
                Key Practical Competencies
              </h3>
              <ul className="space-y-2">
                {NCERT_VERNIER_SECTIONS.overview.learningOutcomes.map((item, i) => (
                  <li key={i} className="flex items-start gap-2 text-xs sm:text-sm text-slate-700">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
            <button
              type="button"
              onClick={() => setActiveSection("virtual-lab")}
              className="px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-black inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Sparkles className="w-4 h-4" />
              <span>Launch 3D Virtual Laboratory</span>
            </button>
          </div>
        );

      // SECTION 2: AIM
      case "aim":
        return (
          <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 space-y-4 shadow-2xs">
            <div className="flex items-center gap-2">
              <Target className="w-5 h-5 text-emerald-600" />
              <h2 className="text-lg font-display font-extrabold text-slate-900">
                Section 2: Aim of the Experiment
              </h2>
            </div>
            <div className="space-y-3">
              {NCERT_VERNIER_SECTIONS.aims.map((aim, idx) => (
                <div
                  key={idx}
                  className="p-4 rounded-xl bg-emerald-50/70 border border-emerald-200/80 flex items-start gap-3"
                >
                  <span className="w-6 h-6 rounded-full bg-emerald-600 text-white text-xs font-black flex items-center justify-center shrink-0">
                    {idx + 1}
                  </span>
                  <p className="text-sm text-emerald-950 font-medium leading-relaxed">{aim}</p>
                </div>
              ))}
            </div>
          </div>
        );

      // SECTION 3: APPARATUS REQUIRED
      case "apparatus":
        return (
          <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 space-y-4 shadow-2xs">
            <div className="flex items-center gap-2">
              <Wrench className="w-5 h-5 text-indigo-600" />
              <h2 className="text-lg font-display font-extrabold text-slate-900">
                Section 3: Apparatus & Materials Required
              </h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {NCERT_VERNIER_SECTIONS.apparatus.map((item) => (
                <div
                  key={item.name}
                  className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-1"
                >
                  <div className="text-sm font-black text-slate-900">{item.name}</div>
                  <div className="text-xs text-slate-600 leading-relaxed">{item.spec}</div>
                </div>
              ))}
            </div>
          </div>
        );

      // SECTION 4: THEORY & PRINCIPLE
      case "theory":
        return (
          <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 space-y-4 shadow-2xs">
            <div className="flex items-center gap-2">
              <Lightbulb className="w-5 h-5 text-amber-500" />
              <h2 className="text-lg font-display font-extrabold text-slate-900">
                Section 4: Theory & Vernier Principle
              </h2>
            </div>
            <div className="space-y-3 text-sm text-slate-700 leading-relaxed">
              {NCERT_VERNIER_SECTIONS.theoryParagraphs.map((para, i) => (
                <p key={i}>{para}</p>
              ))}
            </div>
            <div className="p-4 rounded-xl bg-indigo-50 border border-indigo-200 space-y-1.5">
              <div className="text-xs font-black uppercase text-indigo-700">
                Fundamental Vernier Relation (NCERT E1)
              </div>
              <div className="text-sm font-mono font-black text-indigo-950">
                n V.S.D. = (n − 1) M.S.D.  ⇒  1 V.S.D. = [(n − 1) / n] M.S.D.  ⇒  LC = 1 M.S.D. − 1 V.S.D. = (1 M.S.D.) / n
              </div>
            </div>
          </div>
        );

      // SECTION 5: FORMULAE
      case "formula":
        return (
          <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 space-y-4 shadow-2xs">
            <div className="flex items-center gap-2">
              <Sigma className="w-5 h-5 text-blue-600" />
              <h2 className="text-lg font-display font-extrabold text-slate-900">
                Section 5: Mathematical Formulae
              </h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {NCERT_VERNIER_SECTIONS.formulae.map((f) => (
                <div
                  key={f.name}
                  className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-black text-slate-800">{f.name}</span>
                    <span className="px-2 py-0.5 rounded bg-blue-50 text-blue-700 text-[10px] font-bold">
                      {f.standardValue}
                    </span>
                  </div>
                  <div className="text-sm font-mono font-black text-indigo-900">{f.formula}</div>
                  <p className="text-[11px] text-slate-600">{f.notes}</p>
                </div>
              ))}
            </div>
          </div>
        );

      // SECTION 7: PROCEDURE
      case "procedure":
        return (
          <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 space-y-5 shadow-2xs">
            <div className="flex items-center gap-2">
              <ListOrdered className="w-5 h-5 text-blue-600" />
              <h2 className="text-lg font-display font-extrabold text-slate-900">
                Section 7: Step-by-Step Laboratory Procedure (NCERT E1)
              </h2>
            </div>
            <div className="space-y-5">
              {NCERT_VERNIER_SECTIONS.procedures.map((part) => (
                <div key={part.part} className="space-y-2">
                  <h3 className="text-sm font-black text-slate-900 bg-slate-100 px-3 py-2 rounded-xl">
                    {part.part}
                  </h3>
                  <ol className="space-y-2 pl-1">
                    {part.steps.map((step, i) => (
                      <li key={i} className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-700">
                        <span className="w-5 h-5 rounded-full bg-blue-600 text-white text-[11px] font-black flex items-center justify-center shrink-0 mt-0.5">
                          {i + 1}
                        </span>
                        <span className="leading-relaxed">{step}</span>
                      </li>
                    ))}
                  </ol>
                </div>
              ))}
            </div>
          </div>
        );

      // SECTION 8: OBSERVATIONS
      case "observations":
        return (
          <ObservationTableSection
            trials={trials}
            currentReading={reading}
            canRecordCurrent={specimenId !== null && isInContact && learningMode === "guided"}
            onRecordCurrentTrial={() => recordTrial()}
            onDeleteTrial={handleDeleteTrial}
            onUpdateTrial={handleUpdateTrial}
            onClearAllTrials={() => setTrials([])}
            onGoToLab={() => setActiveSection("virtual-lab")}
          />
        );

      // SECTION 9: CALCULATIONS
      case "calculations":
        return (
          <CalculationsAndResultSection
            trials={trials}
            currentReading={reading}
            modeView="calculations"
            onGoToLab={() => setActiveSection("virtual-lab")}
          />
        );

      // SECTION 10: RESULT
      case "result":
        return (
          <CalculationsAndResultSection
            trials={trials}
            currentReading={reading}
            modeView="result"
            onGoToLab={() => setActiveSection("virtual-lab")}
          />
        );

      // SECTION 11: PRECAUTIONS
      case "precautions":
        return (
          <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 space-y-4 shadow-2xs">
            <div className="flex items-center gap-2">
              <ShieldAlert className="w-5 h-5 text-emerald-600" />
              <h2 className="text-lg font-display font-extrabold text-slate-900">
                Section 11: Precautions
              </h2>
            </div>
            <ul className="space-y-2.5">
              {NCERT_VERNIER_SECTIONS.precautions.map((p, i) => (
                <li
                  key={i}
                  className="p-3 rounded-xl bg-emerald-50/60 border border-emerald-200/80 text-xs sm:text-sm text-emerald-950 flex items-start gap-2.5"
                >
                  <span className="font-black text-emerald-700">{i + 1}.</span>
                  <span>{p}</span>
                </li>
              ))}
            </ul>
          </div>
        );

      // SECTION 12: SOURCES OF ERROR
      case "sources-of-error":
        return (
          <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 space-y-4 shadow-2xs">
            <div className="flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-amber-600" />
              <h2 className="text-lg font-display font-extrabold text-slate-900">
                Section 12: Sources of Error
              </h2>
            </div>
            <ul className="space-y-2.5">
              {NCERT_VERNIER_SECTIONS.sourcesOfError.map((err, i) => (
                <li
                  key={i}
                  className="p-3 rounded-xl bg-amber-50/70 border border-amber-200/80 text-xs sm:text-sm text-amber-950 flex items-start gap-2.5"
                >
                  <span className="font-black text-amber-700">({i + 1})</span>
                  <span>{err}</span>
                </li>
              ))}
            </ul>
          </div>
        );

      // SECTION 13: VIVA QUESTIONS
      case "viva":
        return (
          <VivaModuleSection
            bestScore={vivaBest}
            onSaveScore={(score, total) => recordVivaScore(experiment.id, score, total)}
          />
        );

      // SECTION 14: PRACTICAL RECORD BOOK
      case "practical-record":
        return (
          <PracticalRecordSection
            studentName={username || email || "Student Learner"}
            boardName={selectedBoard.name}
            levelLabel={activeLevel?.label || "Class 11"}
            practicalNumber={mapping.practicalNumber}
            experimentTitle={mapping.officialTitle}
            trials={trials}
            currentReading={reading}
            checklist={checklist}
            isCompleted={status === "completed"}
            onMarkComplete={() => {
              markStatus(experiment.id, "completed");
              showToast("Experiment 1 Practical Record finalized and marked Completed!");
            }}
          />
        );
    }
  };

  return (
    <ExperimentLayout
      boardShortName={selectedBoard.shortName}
      boardAccentColor={selectedBoard.accentColor}
      levelLabel={activeLevel?.shortLabel || "Class 11"}
      subjectName={selectedSubject.displayName}
      practicalNumber={mapping.practicalNumber}
      experimentTitle={mapping.officialTitle}
      sourceReference="NCERT Class 11 Physics Laboratory Manual (2025–26) • Experiment E1: Vernier Callipers"
      estimatedMinutes={experiment.estimatedMinutes}
      status={status}
      saved={progress?.saved ?? false}
      activeSection={activeSection}
      onSelectSection={setActiveSection}
      onBackToCatalogue={() => openExperiment(null)}
      onToggleSaved={() => toggleSaved(experiment.id)}
      checklist={checklist}
    >
      {renderActiveSection()}
    </ExperimentLayout>
  );
};

export default VernierCallipersExperiment;
