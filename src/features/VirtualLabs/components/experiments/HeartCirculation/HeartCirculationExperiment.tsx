import React, { useEffect, useState } from "react";
import {
  Play,
  Pause,
  RotateCcw,
  Gauge,
  Activity,
  HelpCircle,
  Trophy,
  StepForward,
} from "lucide-react";
import { sounds } from "../../../utils/soundEffects";
import { LanguageCode } from "../../../types";
import { HeartCirculationScene3D } from "./HeartCirculationScene3D";
import {
  GasExchangeScene3D,
  GasFocusMode,
  GasZoomLevel,
  GAS_EXCHANGE_STEPS,
} from "./GasExchangeScene3D";
import {
  HEART_STRUCTURES,
  HEART_STRUCTURE_LIST,
  CARDIAC_PHASES,
  CIRCULATION_TRACE,
  HEART_QUIZ,
  HeartStructureId,
} from "./heartCirculationData";
import { evaluateCardiovascularState, CARDIAC_STAGES } from "./cardiovascularEngine";
import { CirculationSubMode } from "./DoubleCirculationBuilder";

interface HeartCirculationExperimentProps {
  lang: LanguageCode;
  onComplete?: () => void;
  onStepComplete?: () => void;
}

type ViewMode = "pumping" | "circulation" | "gasExchange" | "quiz";

export const HeartCirculationExperiment: React.FC<HeartCirculationExperimentProps> = ({
  onComplete,
  onStepComplete,
}) => {
  const [viewMode, setViewMode] = useState<ViewMode>("pumping");
  const [isPlaying, setIsPlaying] = useState(true);
  const [bpm, setBpm] = useState(72);
  const [slowMotion, setSlowMotion] = useState(false);
  const [stepPhase, setStepPhase] = useState<number | null>(null);
  const [currentPhase, setCurrentPhase] = useState(0);
  const [selectedId, setSelectedId] = useState<HeartStructureId>("leftVentricle");
  const [soundEnabled, setSoundEnabled] = useState(false);
  const [isCutaway, setIsCutaway] = useState(true);
  const [circulationMode, setCirculationMode] = useState<CirculationSubMode>("complete");
  const [gasFocus, setGasFocus] = useState<GasFocusMode>("both");
  const [gasZoom, setGasZoom] = useState<GasZoomLevel>("lungs");
  const [gasStepIdx, setGasStepIdx] = useState<number>(0);
  const [showLabels, setShowLabels] = useState(true);
  const [traceIdx, setTraceIdx] = useState(0);
  const [simTime, setSimTime] = useState(0);

  useEffect(() => {
    if (!isPlaying || stepPhase !== null) return;
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      setSimTime((prev) => prev + dt * (slowMotion ? 0.35 : 1));
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [isPlaying, slowMotion, stepPhase]);

  const effectiveTime =
    stepPhase !== null && CARDIAC_STAGES[stepPhase]
      ? CARDIAC_STAGES[stepPhase].sampleCycleT * (60 / bpm)
      : simTime;
  const phys = evaluateCardiovascularState(effectiveTime, bpm);
  const activeStage = CARDIAC_STAGES[phys.stageIndex];

  const [quizIdx, setQuizIdx] = useState(0);
  const [quizChoice, setQuizChoice] = useState<number | null>(null);
  const [quizScore, setQuizScore] = useState(0);
  const [quizDone, setQuizDone] = useState(false);

  const activeStructure = HEART_STRUCTURES[selectedId];
  const phaseInfo = CARDIAC_PHASES[stepPhase !== null ? stepPhase : currentPhase];

  const handleSwitchMode = (next: ViewMode) => {
    sounds.playPop?.();
    setViewMode(next);
    setStepPhase(null);
    if (next === "pumping") setSelectedId("leftVentricle");
    if (next === "circulation") {
      setTraceIdx(0);
      setSelectedId(CIRCULATION_TRACE[0].structureId);
    }
  };

  const handleReset = () => {
    sounds.playPop?.();
    setIsPlaying(true);
    setBpm(72);
    setSlowMotion(false);
    setStepPhase(null);
    setTraceIdx(0);
  };

  const handleStepNext = () => {
    sounds.playClick?.();
    setIsPlaying(false);
    setStepPhase((prev) => (prev === null ? 0 : (prev + 1) % CARDIAC_STAGES.length));
    onStepComplete?.();
  };

  return (
    <div className="w-full h-full flex flex-col bg-[#f8fafc] text-slate-800 overflow-hidden select-none">
      {/* TOP BAR: 3 PRIMARY EXPERIMENT MODES + QUIZ */}
      <div className="shrink-0 bg-white border-b border-slate-200 px-4 py-2.5 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          {(
            [
              { id: "pumping", label: "A. Heart Pumping (Cutaway)" },
              { id: "circulation", label: "B. Blood Circulation" },
              { id: "gasExchange", label: "C. Gas Exchange" },
            ] as const
          ).map((v) => (
            <button
              key={v.id}
              onClick={() => handleSwitchMode(v.id)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer transition-all ${
                viewMode === v.id
                  ? "bg-rose-600 text-white shadow-xs"
                  : "bg-slate-100 text-slate-700 hover:bg-slate-200"
              }`}
            >
              {v.label}
            </button>
          ))}
        </div>

        <button
          onClick={() => handleSwitchMode(viewMode === "quiz" ? "pumping" : "quiz")}
          className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer ${
            viewMode === "quiz"
              ? "bg-indigo-600 text-white"
              : "bg-indigo-50 text-indigo-800 border border-indigo-200 hover:bg-indigo-100"
          }`}
        >
          <HelpCircle className="w-3.5 h-3.5" />
          <span>{viewMode === "quiz" ? "Back to Lab" : "Quiz"}</span>
        </button>
      </div>

      {/* MAIN BODY: UNOBSTRUCTED VIEWPORT + MODE-SPECIFIC SIDE PANEL */}
      {viewMode === "quiz" ? (
        <div className="flex-1 overflow-y-auto p-6 flex items-center justify-center">
          <div className="w-full max-w-lg rounded-3xl bg-white border border-slate-200 shadow-lg p-6 space-y-4">
            {quizDone ? (
              <div className="text-center space-y-3">
                <Trophy className="w-10 h-10 text-amber-500 mx-auto" />
                <h3 className="text-lg font-display font-extrabold text-slate-900">Quiz Complete!</h3>
                <p className="text-sm font-bold text-emerald-700">
                  Score: {quizScore} / {HEART_QUIZ.length}
                </p>
                <button
                  onClick={() => {
                    setQuizIdx(0);
                    setQuizChoice(null);
                    setQuizScore(0);
                    setQuizDone(false);
                  }}
                  className="px-5 py-2 rounded-xl bg-emerald-600 text-white text-xs font-bold cursor-pointer"
                >
                  Retry Quiz
                </button>
              </div>
            ) : (
              <div className="space-y-3">
                <div className="flex justify-between text-xs font-bold text-slate-500">
                  <span>Question {quizIdx + 1} / {HEART_QUIZ.length}</span>
                  <span>Score: {quizScore}</span>
                </div>
                <p className="text-base font-bold text-slate-900">{HEART_QUIZ[quizIdx].q}</p>
                <div className="space-y-2">
                  {HEART_QUIZ[quizIdx].options.map((opt, idx) => {
                    const isCorrect = idx === HEART_QUIZ[quizIdx].correct;
                    const isPicked = quizChoice === idx;
                    let cls = "bg-slate-50 border-slate-200 text-slate-700 hover:bg-rose-50";
                    if (quizChoice !== null) {
                      if (isCorrect) cls = "bg-emerald-50 border-emerald-400 text-emerald-800";
                      else if (isPicked) cls = "bg-rose-50 border-rose-400 text-rose-800";
                    }
                    return (
                      <button
                        key={opt}
                        onClick={() => {
                          if (quizChoice !== null) return;
                          setQuizChoice(idx);
                          if (isCorrect) {
                            sounds.playSuccess?.();
                            setQuizScore((s) => s + 1);
                          } else {
                            sounds.playWarning?.();
                          }
                        }}
                        className={`w-full text-left px-3.5 py-2.5 rounded-xl border text-xs font-bold cursor-pointer ${cls}`}
                      >
                        {opt}
                      </button>
                    );
                  })}
                </div>
                {quizChoice !== null && (
                  <div className="rounded-xl bg-slate-50 border border-slate-200 p-3 text-xs text-slate-700 space-y-2">
                    <p>{HEART_QUIZ[quizIdx].exp}</p>
                    <button
                      onClick={() => {
                        if (quizIdx + 1 < HEART_QUIZ.length) {
                          setQuizIdx((i) => i + 1);
                          setQuizChoice(null);
                        } else {
                          setQuizDone(true);
                          onComplete?.();
                        }
                      }}
                      className="w-full py-2 rounded-xl bg-rose-600 text-white text-xs font-bold cursor-pointer"
                    >
                      {quizIdx + 1 < HEART_QUIZ.length ? "Next Question" : "Finish Quiz"}
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className="flex-1 min-h-0 flex flex-col lg:flex-row overflow-y-auto lg:overflow-hidden">
          {/* CENTRAL UNOBSTRUCTED VIEWPORT */}
          <div className="relative flex-1 min-h-[320px] lg:min-h-0 lg:h-full flex flex-col overflow-hidden">
            <div className="relative flex-1 min-h-[260px] sm:min-h-[300px] lg:min-h-0 overflow-hidden">
              {/* Compact Non-Overlapping Color Legend */}
              <div className="pointer-events-none absolute top-2.5 left-2.5 z-10 flex items-center gap-2 px-2.5 py-1 rounded-full bg-white/90 backdrop-blur-sm border border-slate-200 shadow-xs text-[10px] font-extrabold text-slate-700">
                <span className="flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full bg-red-600" />
                  O₂-Rich
                </span>
                <span className="text-slate-300">|</span>
                <span className="flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full bg-blue-600" />
                  O₂-Poor
                </span>
              </div>
              <div className="hidden sm:block pointer-events-none absolute bottom-2 right-2.5 z-10 px-2 py-0.5 rounded-full bg-slate-900/70 text-white text-[10px] font-bold">
                Drag to Rotate · Scroll to Zoom
              </div>
              {viewMode === "gasExchange" ? (
                <GasExchangeScene3D
                  isPlaying={isPlaying}
                  slowMotion={slowMotion}
                  showLabels={showLabels}
                  gasFocus={gasFocus}
                  zoomLevel={gasZoom}
                />
              ) : (
                <HeartCirculationScene3D
                  viewMode={viewMode}
                  circulationMode={circulationMode}
                  activeTraceIdx={viewMode === "circulation" ? traceIdx : null}
                  showLabels={showLabels}
                  isPlaying={isPlaying}
                  bpm={bpm}
                  slowMotion={slowMotion}
                  stepPhase={stepPhase}
                  selectedId={selectedId}
                  showBloodFlow={true}
                  showChambers={isCutaway}
                  showValves={true}
                  showLungs={viewMode === "circulation"}
                  showCompleteCirculation={viewMode === "circulation"}
                  onSelectStructure={(id) => {
                    sounds.playPop?.();
                    setSelectedId(id);
                    onStepComplete?.();
                  }}
                  onPhaseChange={(phase) => {
                    setCurrentPhase(phase);
                    if (soundEnabled && phase === 3) sounds.playHeartbeat?.();
                  }}
                />
              )}
            </div>

            {/* MODE-SPECIFIC BOTTOM CONTROLS (compact single-row on desktop) */}
            <div className="relative z-10 shrink-0 bg-white border-t border-slate-200 px-3 py-2 flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    onClick={() => {
                      setStepPhase(null);
                      setIsPlaying((p) => !p);
                    }}
                    className="px-3 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                  >
                    {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                    <span>{isPlaying ? "Pause" : "Start"}</span>
                  </button>
                  <button
                    onClick={handleStepNext}
                    className="px-2.5 py-1.5 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-800 border border-indigo-200 text-xs font-bold flex items-center gap-1 cursor-pointer"
                  >
                    <StepForward className="w-3.5 h-3.5" />
                    <span>Step</span>
                  </button>
                  {viewMode === "pumping" ? (
                    <button
                      onClick={() => setIsCutaway((c) => !c)}
                      className={`px-2.5 py-1.5 rounded-xl text-xs font-bold border cursor-pointer ${
                        isCutaway
                          ? "bg-rose-50 text-rose-800 border-rose-300"
                          : "bg-slate-800 text-white border-slate-800"
                      }`}
                    >
                      {isCutaway ? "Cutaway View" : "External View"}
                    </button>
                  ) : viewMode === "gasExchange" ? (
                    <div className="flex items-center gap-1 bg-slate-100 p-0.5 rounded-xl border border-slate-200">
                      {(
                        [
                          { id: "both", label: "O₂ + CO₂" },
                          { id: "o2", label: "O₂ Only" },
                          { id: "co2", label: "CO₂ Only" },
                        ] as const
                      ).map((g) => (
                        <button
                          key={g.id}
                          onClick={() => setGasFocus(g.id)}
                          className={`px-2 py-1 rounded-lg text-[11px] font-extrabold transition cursor-pointer ${
                            gasFocus === g.id
                              ? "bg-sky-600 text-white shadow-xs"
                              : "text-slate-700 hover:bg-slate-200"
                          }`}
                        >
                          {g.label}
                        </button>
                      ))}
                    </div>
                  ) : (
                    <div className="flex items-center gap-1 bg-slate-100 p-0.5 rounded-xl border border-slate-200">
                      {(
                        [
                          { id: "complete", label: "Complete" },
                          { id: "pulmonary", label: "Pulmonary" },
                          { id: "systemic", label: "Systemic" },
                        ] as const
                      ).map((m) => (
                        <button
                          key={m.id}
                          onClick={() => setCirculationMode(m.id)}
                          className={`px-2 py-1 rounded-lg text-[11px] font-extrabold transition cursor-pointer ${
                            circulationMode === m.id
                              ? "bg-rose-600 text-white shadow-xs"
                              : "text-slate-700 hover:bg-slate-200"
                          }`}
                        >
                          {m.label}
                        </button>
                      ))}
                    </div>
                  )}
                  <button
                    onClick={() => setShowLabels((l) => !l)}
                    className={`px-2.5 py-1.5 rounded-xl text-xs font-bold border cursor-pointer ${
                      showLabels
                        ? "bg-sky-50 text-sky-800 border-sky-300"
                        : "bg-slate-100 text-slate-600 border-slate-200"
                    }`}
                  >
                    {showLabels ? "Labels On" : "Labels Off"}
                  </button>
                  <button
                    onClick={() => setSlowMotion((s) => !s)}
                    className={`px-2.5 py-1.5 rounded-xl text-xs font-bold border cursor-pointer ${
                      slowMotion
                        ? "bg-amber-500 text-white border-amber-500"
                        : "bg-slate-100 text-slate-700 border-slate-200"
                    }`}
                  >
                    Slow-Mo
                  </button>
                  <button
                    onClick={() => setSoundEnabled((s) => !s)}
                    className={`px-2.5 py-1.5 rounded-xl text-xs font-bold border cursor-pointer ${
                      soundEnabled
                        ? "bg-emerald-600 text-white border-emerald-600"
                        : "bg-slate-100 text-slate-700 border-slate-200"
                    }`}
                  >
                    {soundEnabled ? "Sound On" : "Sound Off"}
                  </button>
                  <button
                    onClick={handleReset}
                    className="p-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 cursor-pointer"
                    title="Reset"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="flex items-center gap-2 text-xs font-bold text-slate-700">
                  <Gauge className="w-3.5 h-3.5 text-rose-500" />
                  <input
                    type="range"
                    min={30}
                    max={140}
                    value={bpm}
                    onChange={(e) => setBpm(Number(e.target.value))}
                    className="w-24 accent-rose-600 cursor-pointer"
                  />
                  <span className="w-14 text-[11px]">{bpm} BPM</span>
                </div>
              </div>
          </div>

          {/* DEDICATED NON-OVERLAPPING MODE-SPECIFIC SIDE PANEL */}
          <aside className="w-full lg:w-[340px] xl:w-[370px] lg:h-full bg-white border-t lg:border-t-0 lg:border-l border-slate-200 overflow-y-auto p-4 space-y-4">
            {viewMode === "pumping" && (
              <>
                {/* 5-Stage Cardiac Cycle Phase Selector Tabs */}
                <div className="space-y-1.5">
                  <div className="text-[10px] font-black uppercase tracking-wider text-slate-500">
                    5-Stage Cardiac Cycle (Click any stage to inspect)
                  </div>
                  <div className="flex flex-wrap gap-1">
                    {CARDIAC_STAGES.map((st) => {
                      const isActive = phys.stageIndex === st.index;
                      return (
                        <button
                          key={st.index}
                          onClick={() => {
                            sounds.playClick?.();
                            setIsPlaying(false);
                            setStepPhase(st.index);
                            onStepComplete?.();
                          }}
                          className={`px-2 py-1 rounded-lg text-[10px] font-extrabold border transition cursor-pointer ${
                            isActive
                              ? "bg-rose-600 text-white border-rose-600 shadow-xs"
                              : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100"
                          }`}
                        >
                          {st.shortLabel}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="rounded-2xl bg-rose-50/70 border border-rose-200 p-3.5 space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <Activity className="w-4 h-4 text-rose-600 shrink-0" />
                      <h3 className="text-xs font-display font-extrabold text-slate-900">
                        Stage {activeStage.index + 1}: {activeStage.name}
                      </h3>
                    </div>
                  </div>
                  <p className="text-xs text-slate-700 leading-relaxed">{activeStage.description}</p>
                  <div className="space-y-1 text-[11px] bg-white/90 rounded-xl p-2 border border-rose-100">
                    <div>
                      <strong className="text-slate-800">Chambers:</strong>{" "}
                      <span className="text-slate-700">{activeStage.chambersState}</span>
                    </div>
                    <div>
                      <strong className="text-slate-800">Blood Flow:</strong>{" "}
                      <span className="text-slate-700">{activeStage.bloodFlow}</span>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-1.5 text-[10px] font-extrabold">
                    <span className="px-2 py-1 rounded-lg bg-white border border-rose-200 text-rose-700">
                      LV: {phys.pLV} mmHg • Ao: {phys.pAo}
                    </span>
                    <span className="px-2 py-1 rounded-lg bg-white border border-blue-200 text-blue-700">
                      RV: {phys.pRV} mmHg • PA: {phys.pPA}
                    </span>
                    <span className="px-2 py-1 rounded-lg bg-white border border-slate-200 text-slate-700">
                      LV Vol: {phys.vLV} mL • CO: {phys.cardiacOutput} L/m
                    </span>
                    <span className="px-2 py-1 rounded-lg bg-white border border-emerald-200 text-emerald-700">
                      SpO₂ {phys.arterialSpO2}% • SvO₂ {phys.venousSvO2}%
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-1 text-[10px] font-extrabold">
                    {(
                      [
                        { label: "Tricuspid", open: phys.valves.tricuspid },
                        { label: "Mitral", open: phys.valves.mitral },
                        { label: "Pulmonary", open: phys.valves.pulmonary },
                        { label: "Aortic", open: phys.valves.aortic },
                      ] as const
                    ).map((v) => (
                      <span
                        key={v.label}
                        className={`px-2 py-1 rounded-lg border text-center ${
                          v.open
                            ? "bg-emerald-50 border-emerald-300 text-emerald-800"
                            : "bg-slate-100 border-slate-200 text-slate-600"
                        }`}
                      >
                        {v.label}: {v.open ? "OPEN" : "CLOSED"}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-[11px] font-extrabold uppercase tracking-wider text-slate-500">
                    Inspect Heart Structure
                  </label>
                  <select
                    value={selectedId}
                    onChange={(e) => setSelectedId(e.target.value as HeartStructureId)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-bold text-slate-800"
                  >
                    {HEART_STRUCTURE_LIST.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name} ({s.category})
                      </option>
                    ))}
                  </select>
                  <div className="rounded-2xl bg-slate-50 border border-slate-200 p-3.5 space-y-1.5 text-xs text-slate-700">
                    <p className="font-display font-extrabold text-slate-900">{activeStructure.name}</p>
                    <p>{activeStructure.description}</p>
                    <p><strong>Function:</strong> {activeStructure.function}</p>
                    <p><strong>In:</strong> {activeStructure.flowIn} • <strong>Out:</strong> {activeStructure.flowOut}</p>
                  </div>
                </div>
              </>
            )}

            {viewMode === "circulation" && (
              <div className="space-y-3">
                <div className="rounded-2xl bg-slate-50 border border-slate-200 p-3.5 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-display font-extrabold text-slate-900">
                      Trace the Blood ({traceIdx + 1}/{CIRCULATION_TRACE.length})
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold ${
                        CIRCULATION_TRACE[traceIdx].oxygenation.includes("Red")
                          ? "bg-rose-100 text-rose-800"
                          : "bg-blue-100 text-blue-800"
                      }`}
                    >
                      {CIRCULATION_TRACE[traceIdx].oxygenation}
                    </span>
                  </div>
                  <p className="text-sm font-display font-extrabold text-slate-900">
                    {CIRCULATION_TRACE[traceIdx].location}
                  </p>
                  <p className="text-xs text-slate-700 leading-relaxed">
                    {CIRCULATION_TRACE[traceIdx].explanation}
                  </p>
                  <p className="text-[11px] font-semibold text-indigo-700">
                    Next: {CIRCULATION_TRACE[traceIdx].whyNext}
                  </p>
                  <div className="flex gap-2 pt-1">
                    <button
                      onClick={() => {
                        const prev = (traceIdx - 1 + CIRCULATION_TRACE.length) % CIRCULATION_TRACE.length;
                        setTraceIdx(prev);
                        setSelectedId(CIRCULATION_TRACE[prev].structureId);
                      }}
                      className="flex-1 py-1.5 rounded-xl bg-white border border-slate-200 hover:bg-slate-100 text-xs font-bold text-slate-700 cursor-pointer"
                    >
                      ← Previous
                    </button>
                    <button
                      onClick={() => {
                        const next = (traceIdx + 1) % CIRCULATION_TRACE.length;
                        setTraceIdx(next);
                        setSelectedId(CIRCULATION_TRACE[next].structureId);
                      }}
                      className="flex-1 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-xs font-bold text-white cursor-pointer"
                    >
                      Next Step →
                    </button>
                  </div>
                </div>
              </div>
            )}

            {viewMode === "gasExchange" && (
              <div className="space-y-3 text-xs text-slate-700">
                <div className="space-y-1.5">
                  <div className="text-[10px] font-black uppercase tracking-wider text-slate-500">
                    Anatomical Zoom Sequence
                  </div>
                  <div className="grid grid-cols-3 gap-1 bg-slate-100 p-1 rounded-xl border border-slate-200">
                    {(
                      [
                        { id: "lungs", label: "1. Lungs" },
                        { id: "sac", label: "2. Alveolar Sac" },
                        { id: "alveolus", label: "3. Alveolus" },
                      ] as const
                    ).map((z) => (
                      <button
                        key={z.id}
                        onClick={() => setGasZoom(z.id)}
                        className={`py-1.5 px-1 rounded-lg text-[10px] font-extrabold transition cursor-pointer ${
                          gasZoom === z.id
                            ? "bg-sky-600 text-white shadow-xs"
                            : "text-slate-700 hover:bg-slate-200"
                        }`}
                      >
                        {z.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="rounded-2xl bg-sky-50/80 border border-sky-200 p-3.5 space-y-2">
                  <div className="text-[10px] font-black uppercase tracking-wider text-sky-700">
                    Step {GAS_EXCHANGE_STEPS[gasStepIdx].step} of {GAS_EXCHANGE_STEPS.length}
                  </div>
                  <h3 className="text-sm font-display font-extrabold text-slate-900">
                    {GAS_EXCHANGE_STEPS[gasStepIdx].title}
                  </h3>
                  <p className="leading-relaxed text-slate-700">
                    {GAS_EXCHANGE_STEPS[gasStepIdx].summary}
                  </p>
                  <div className="flex items-center gap-2 pt-1">
                    <button
                      onClick={() => {
                        const prev = (gasStepIdx - 1 + GAS_EXCHANGE_STEPS.length) % GAS_EXCHANGE_STEPS.length;
                        setGasStepIdx(prev);
                        setGasZoom(GAS_EXCHANGE_STEPS[prev].zoom);
                        setGasFocus(GAS_EXCHANGE_STEPS[prev].focus);
                      }}
                      className="flex-1 py-1.5 rounded-xl bg-white border border-slate-200 hover:bg-slate-100 text-xs font-bold text-slate-700 cursor-pointer"
                    >
                      ← Previous
                    </button>
                    <button
                      onClick={() => {
                        const next = (gasStepIdx + 1) % GAS_EXCHANGE_STEPS.length;
                        setGasStepIdx(next);
                        setGasZoom(GAS_EXCHANGE_STEPS[next].zoom);
                        setGasFocus(GAS_EXCHANGE_STEPS[next].focus);
                        onStepComplete?.();
                      }}
                      className="flex-1 py-1.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-xs font-bold text-white cursor-pointer"
                    >
                      Next Step →
                    </button>
                  </div>
                </div>
              </div>
            )}
          </aside>
        </div>
      )}
    </div>
  );
};
