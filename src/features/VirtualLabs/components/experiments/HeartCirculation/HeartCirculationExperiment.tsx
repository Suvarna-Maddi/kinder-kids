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
  HEART_STRUCTURES,
  HEART_STRUCTURE_LIST,
  CARDIAC_PHASES,
  CIRCULATION_TRACE,
  HEART_QUIZ,
  HeartStructureId,
} from "./heartCirculationData";
import { evaluateCardiovascularState } from "./cardiovascularEngine";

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
    stepPhase !== null ? (stepPhase * 0.25 + 0.1) * (60 / bpm) : simTime;
  const phys = evaluateCardiovascularState(effectiveTime, bpm);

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
    setStepPhase((prev) => (prev === null ? 0 : (prev + 1) % 4));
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
          <div className="relative flex-1 min-h-[320px] lg:h-full flex flex-col">
            <div className="relative flex-1 min-h-0">
              {viewMode === "gasExchange" ? (
                <div className="w-full h-full flex items-center justify-center p-6 bg-gradient-to-b from-sky-50 to-white">
                  <div className="max-w-lg w-full rounded-3xl bg-white border border-sky-200 shadow-lg p-6 space-y-4 text-center">
                    <h3 className="text-lg font-display font-extrabold text-slate-900">
                      Alveolar-Capillary Gas Exchange
                    </h3>
                    <p className="text-sm text-slate-700 leading-relaxed">
                      Deoxygenated (blue) blood from the <strong>Pulmonary Artery</strong> flows through capillaries wrapping each lung alveolus.
                    </p>
                    <div className="grid grid-cols-2 gap-3 text-xs font-bold">
                      <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-3.5 text-emerald-900">
                        O₂ diffuses: Alveoli → Blood (Blue → Red)
                      </div>
                      <div className="rounded-2xl bg-amber-50 border border-amber-200 p-3.5 text-amber-900">
                        CO₂ diffuses: Blood → Alveoli (Exhaled)
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                <HeartCirculationScene3D
                  viewMode={viewMode}
                  isPlaying={isPlaying}
                  bpm={bpm}
                  slowMotion={slowMotion}
                  stepPhase={stepPhase}
                  selectedId={selectedId}
                  showBloodFlow={false}
                  showChambers={true}
                  showValves={false}
                  showLungs={viewMode === "circulation"}
                  showCompleteCirculation={viewMode === "circulation"}
                  onSelectStructure={(id) => {
                    sounds.playPop?.();
                    setSelectedId(id);
                    onStepComplete?.();
                  }}
                  onPhaseChange={(phase) => {
                    setCurrentPhase(phase);
                    if (soundEnabled && phase === 2) sounds.playHeartbeat?.();
                  }}
                />
              )}
            </div>

            {/* MODE-SPECIFIC BOTTOM CONTROLS (only shown for 3D Pumping & Circulation modes) */}
            {viewMode !== "gasExchange" && (
              <div className="shrink-0 bg-white border-t border-slate-200 px-3 py-2.5 flex flex-wrap items-center justify-between gap-2">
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
            )}
          </div>

          {/* DEDICATED NON-OVERLAPPING MODE-SPECIFIC SIDE PANEL */}
          <aside className="w-full lg:w-[340px] xl:w-[370px] lg:h-full bg-white border-t lg:border-t-0 lg:border-l border-slate-200 overflow-y-auto p-4 space-y-4">
            {viewMode === "pumping" && (
              <>
                <div className="rounded-2xl bg-rose-50/70 border border-rose-200 p-3.5 space-y-2">
                  <div className="flex items-center gap-2">
                    <Activity className="w-4 h-4 text-rose-600" />
                    <h3 className="text-xs font-display font-extrabold text-slate-900">
                      {phys.phaseName}
                    </h3>
                  </div>
                  <p className="text-xs text-slate-700 leading-relaxed">{phaseInfo.summary}</p>
                  <div className="grid grid-cols-2 gap-1.5 text-[10px] font-extrabold">
                    <span className="px-2 py-1 rounded-lg bg-white border border-rose-200 text-rose-700">
                      LV: {phys.pLV} mmHg • Ao: {phys.pAo}
                    </span>
                    <span className="px-2 py-1 rounded-lg bg-white border border-blue-200 text-blue-700">
                      RV: {phys.pRV} mmHg • PA: {phys.pPA}
                    </span>
                    <span className="px-2 py-1 rounded-lg bg-white border border-slate-200 text-slate-700">
                      Vol: {phys.vLV} mL • CO: {phys.cardiacOutput} L/m
                    </span>
                    <span className="px-2 py-1 rounded-lg bg-white border border-emerald-200 text-emerald-700">
                      SpO₂ {phys.arterialSpO2}% • SvO₂ {phys.venousSvO2}%
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-1 text-[10px] font-extrabold">
                    <span className="px-2 py-0.5 rounded-full bg-white border border-slate-200 text-slate-700">
                      Tricuspid: {phys.valves.tricuspid ? "Open" : "Closed"}
                    </span>
                    <span className="px-2 py-0.5 rounded-full bg-white border border-slate-200 text-slate-700">
                      Mitral: {phys.valves.mitral ? "Open" : "Closed"}
                    </span>
                    <span className="px-2 py-0.5 rounded-full bg-white border border-slate-200 text-slate-700">
                      Pulmonary: {phys.valves.pulmonary ? "Open" : "Closed"}
                    </span>
                    <span className="px-2 py-0.5 rounded-full bg-white border border-slate-200 text-slate-700">
                      Aortic: {phys.valves.aortic ? "Open" : "Closed"}
                    </span>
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
                <h3 className="text-sm font-display font-extrabold text-slate-900">
                  How Gas Exchange Works
                </h3>
                <p className="leading-relaxed">
                  In the lungs, thin-walled air sacs (<strong>alveoli</strong>) are wrapped in tiny <strong>pulmonary capillaries</strong>.
                </p>
                <p className="leading-relaxed">
                  <strong>Oxygen (O₂)</strong> diffuses from high concentration in the alveoli into red blood cells, binding to hemoglobin and turning blood bright red.
                </p>
                <p className="leading-relaxed">
                  <strong>Carbon Dioxide (CO₂)</strong> diffuses out of the blood into the alveoli to be exhaled.
                </p>
              </div>
            )}
          </aside>
        </div>
      )}
    </div>
  );
};
