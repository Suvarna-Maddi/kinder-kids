// DensityExperiment.tsx
// Master Interactive Experiment Controller for Experiment 04:
// "Density Discovery – The Mystery of Floating and Sinking"
// Features 5 guided activities, live Density = Mass ÷ Volume telemetry HUD,
// interactive 3D Force Vector toggle (Gravity Fg vs Buoyancy Fb), digital balance,
// water displacement cylinder, gravity-clipped liquid tower pouring, and 5-question quiz.

import React, { useState, useEffect, useRef } from "react";
import { LanguageCode } from "../../../types";
import { sounds } from "../../../utils/soundEffects";
import {
  DensityActivityId,
  DENSITY_ACTIVITIES,
  DENSITY_OBJECTS,
  DENSITY_LIQUIDS,
  DensityActivityDefinition,
} from "./DensityDefinitions";
import { DensityScene3D } from "./DensityScene3D";
import { DensityQuiz } from "./DensityQuiz";
import { DensityCompletion } from "./DensityCompletion";
import {
  RotateCcw,
  ChevronRight,
  Scale,
  Droplets,
  Anchor,
  CheckCircle2,
  ArrowUpDown,
  Move3d,
} from "lucide-react";

interface DensityExperimentProps {
  lang: LanguageCode;
  onComplete?: () => void;
  onStepComplete?: () => void;
}

const CHALLENGE_ROUNDS = [
  {
    id: "wood_block",
    prompt: "Pine Wood Block (65 g, 100 cm³) — Big & chunky! Will it FLOAT or SINK in water?",
    correct: "float" as const,
    explanation:
      "Pine wood has density 0.65 g/cm³ (< 1.00 g/cm³), so it FLOATS with 65% submerged despite its large size!",
  },
  {
    id: "metal_coin",
    prompt: "Brass Metal Weight (157 g, 20 cm³) — Compact & small! Will it FLOAT or SINK?",
    correct: "sink" as const,
    explanation:
      "Solid brass packs huge mass into tiny volume (7.85 g/cm³ > 1.00 g/cm³), so it SINKS straight to the bottom!",
  },
  {
    id: "rubber_duck",
    prompt: "Vulcanized Rubber Block (72 g, 80 cm³) — Close to water! Will it FLOAT or SINK?",
    correct: "float" as const,
    explanation:
      "Rubber has density 0.90 g/cm³ (< 1.00 g/cm³), so it FLOATS low in the water with 90% submerged!",
  },
];

export const DensityExperiment: React.FC<DensityExperimentProps> = ({
  lang,
  onComplete,
  onStepComplete,
}) => {
  // Navigation & Stage: "experiment" | "quiz" | "completion"
  const [stage, setStage] = useState<"experiment" | "quiz" | "completion">("experiment");
  const [activeActivityId, setActiveActivityId] = useState<DensityActivityId>("float_sink");
  const [quizScore, setQuizScore] = useState(0);

  // Common Selection & Visual Toggle State
  const [selectedObjectId, setSelectedObjectId] = useState<string>("wood_block");
  const [showForceArrows, setShowForceArrows] = useState<boolean>(true);

  // Activity 1: Float or Sink States
  const [isObjectInLiquid, setIsObjectInLiquid] = useState(false);

  // Activity 2: Density Tester States
  const [isWeighing, setIsWeighing] = useState(false);
  const [isDisplacing, setIsDisplacing] = useState(false);

  // Activity 3: Liquid Layering States
  const [pouredLiquids, setPouredLiquids] = useState<string[]>([]);
  const [activeLiquidPouring, setActiveLiquidPouring] = useState<string | null>(null);
  const [pourProgress, setPourProgress] = useState(0);

  // Activity 4: Challenge States
  const [activeChallengeIndex, setActiveChallengeIndex] = useState(0);
  const [challengeObjectState, setChallengeObjectState] = useState<"tray" | "dropped">("tray");
  const [challengeFeedback, setChallengeFeedback] = useState<{
    correct: boolean;
    text: string;
  } | null>(null);
  const [challengeCompleted, setChallengeCompleted] = useState<boolean[]>([false, false, false]);
  const challengeTimerRef = useRef<number | null>(null);

  // Activity 5: Density Explorer Sandbox States
  const [explorerMassG, setExplorerMassG] = useState(65);
  const [explorerVolumeCm3, setExplorerVolumeCm3] = useState(100);
  const [explorerLiquidId, setExplorerLiquidId] = useState("water");

  const currentActivity: DensityActivityDefinition =
    DENSITY_ACTIVITIES.find((a) => a.id === activeActivityId) || DENSITY_ACTIVITIES[0];

  const currentObject =
    DENSITY_OBJECTS.find((o) => o.id === selectedObjectId) || DENSITY_OBJECTS[0];

  useEffect(() => {
    return () => {
      if (challengeTimerRef.current) window.clearTimeout(challengeTimerRef.current);
    };
  }, []);

  // Activity Switching Handler
  const handleSelectActivity = (id: DensityActivityId) => {
    if (challengeTimerRef.current) {
      window.clearTimeout(challengeTimerRef.current);
      challengeTimerRef.current = null;
    }
    setActiveActivityId(id);
    sounds.playClick();

    if (id === "float_sink") {
      setIsObjectInLiquid(false);
    } else if (id === "density_tester") {
      setIsWeighing(false);
      setIsDisplacing(false);
    } else if (id === "liquid_layers") {
      setPouredLiquids([]);
      setActiveLiquidPouring(null);
      setPourProgress(0);
    } else if (id === "challenge") {
      setActiveChallengeIndex(0);
      setSelectedObjectId(CHALLENGE_ROUNDS[0].id);
      setChallengeObjectState("tray");
      setChallengeFeedback(null);
      setChallengeCompleted([false, false, false]);
    } else if (id === "explorer") {
      setExplorerMassG(65);
      setExplorerVolumeCm3(100);
      setExplorerLiquidId("water");
    }
  };

  // Activity 1 Handlers (Float or Sink)
  const handleToggleDropObject = () => {
    const next = !isObjectInLiquid;
    setIsObjectInLiquid(next);
    if (next) {
      sounds.playPop();
      if (onStepComplete) onStepComplete();
    } else {
      sounds.playClick();
    }
  };

  // Activity 2 Handlers (Density Tester)
  const handleWeighOnScale = () => {
    setIsWeighing(true);
    setIsDisplacing(false);
    sounds.playClick();
  };

  const handleDisplaceInCylinder = () => {
    setIsDisplacing(true);
    sounds.playBubbles();
    if (onStepComplete) onStepComplete();
  };

  // Activity 3 Handlers (Liquid Layers)
  const handlePourNextLiquid = (liquidId: "honey" | "water" | "oil") => {
    if (pouredLiquids.includes(liquidId) || activeLiquidPouring) return;
    setActiveLiquidPouring(liquidId);
    setPourProgress(0);
    sounds.playBubbles();
  };

  // Smooth Liquid Pouring Animation Loop (~2.1s per pour for realistic beaker lift -> pour -> return)
  useEffect(() => {
    if (!activeLiquidPouring) return;

    const interval = window.setInterval(() => {
      setPourProgress((prev) => {
        if (prev >= 1.0) {
          window.clearInterval(interval);
          setPouredLiquids((current) =>
            current.includes(activeLiquidPouring) ? current : [...current, activeLiquidPouring]
          );
          setActiveLiquidPouring(null);
          sounds.playSuccess();
          if (onStepComplete) onStepComplete();
          return 1.0;
        }
        return Math.min(1.0, parseFloat((prev + 0.018).toFixed(3)));
      });
    }, 38);

    return () => window.clearInterval(interval);
  }, [activeLiquidPouring, onStepComplete]);

  // Activity 4 Challenge Prediction Handler
  const handleChallengePrediction = (prediction: "float" | "sink") => {
    if (challengeObjectState === "dropped") return;
    if (challengeTimerRef.current) {
      window.clearTimeout(challengeTimerRef.current);
      challengeTimerRef.current = null;
    }

    const round = CHALLENGE_ROUNDS[activeChallengeIndex];
    setSelectedObjectId(round.id);
    setChallengeObjectState("dropped");

    const isCorrect = prediction === round.correct;
    if (isCorrect) {
      sounds.playSuccess();
      const updated = [...challengeCompleted];
      updated[activeChallengeIndex] = true;
      setChallengeCompleted(updated);
      setChallengeFeedback({ correct: true, text: `Correct! ${round.explanation}` });
      if (onStepComplete) onStepComplete();

      challengeTimerRef.current = window.setTimeout(() => {
        if (activeChallengeIndex < CHALLENGE_ROUNDS.length - 1) {
          const nextIdx = activeChallengeIndex + 1;
          setActiveChallengeIndex(nextIdx);
          setSelectedObjectId(CHALLENGE_ROUNDS[nextIdx].id);
          setChallengeObjectState("tray");
          setChallengeFeedback(null);
        } else {
          setChallengeFeedback({
            correct: true,
            text: "Outstanding Scientist! You proved Density (Mass ÷ Volume) decides floating, NOT size alone!",
          });
        }
      }, 3100);
    } else {
      sounds.playError();
      setChallengeFeedback({
        correct: false,
        text: `Not quite! Watch the tank: ${round.explanation}`,
      });
      challengeTimerRef.current = window.setTimeout(() => {
        setChallengeObjectState("tray");
      }, 2600);
    }
  };

  // Quiz View
  if (stage === "quiz") {
    return (
      <DensityQuiz
        lang={lang}
        onComplete={(score) => {
          setQuizScore(score);
          setStage("completion");
          if (onComplete) onComplete();
        }}
        onClose={() => setStage("experiment")}
      />
    );
  }

  // Completion View
  if (stage === "completion") {
    return (
      <DensityCompletion
        score={quizScore}
        totalQuestions={5}
        xpEarned={200}
        starsEarned={3}
        lang={lang}
        onPlayAgain={() => {
          handleSelectActivity("float_sink");
          setStage("experiment");
        }}
        onReturnToLab={() => {
          if (onComplete) onComplete();
        }}
      />
    );
  }

  // Live Calculated Physics Telemetry
  const explorerDensity = parseFloat((explorerMassG / explorerVolumeCm3).toFixed(2));
  const explorerLiquid = DENSITY_LIQUIDS[explorerLiquidId] || DENSITY_LIQUIDS.water;
  const explorerFloats = explorerDensity < explorerLiquid.densityGcm3;
  const explorerSubmergedPct = Math.min(
    100,
    Math.round((explorerDensity / explorerLiquid.densityGcm3) * 100)
  );

  const objFloatsInWater = currentObject.densityGcm3 < 1.0;
  const objSubmergedPct = Math.min(100, Math.round((currentObject.densityGcm3 / 1.0) * 100));

  const showForceToggle =
    activeActivityId === "float_sink" ||
    activeActivityId === "challenge" ||
    activeActivityId === "explorer";

  // Helper for visual density comparison bar (0 to 3.0 g/cm³ scale with liquid line marker)
  const renderDensityBar = (objD: number, liqD: number, liqName: string) => {
    const maxScale = 3.0;
    const objPct = Math.min(100, (objD / maxScale) * 100);
    const liqPct = Math.min(100, (liqD / maxScale) * 100);
    const floats = objD < liqD;
    return (
      <div className="mt-1.5">
        <div className="flex items-center justify-between text-[10px] font-bold text-slate-600 mb-0.5">
          <span>Object: {objD.toFixed(2)} g/cm³</span>
          <span className="text-sky-700">{liqName}: {liqD.toFixed(2)}</span>
        </div>
        <div className="relative h-2.5 rounded-full bg-slate-200/90 overflow-visible">
          <div
            className={`h-full rounded-full transition-all duration-300 ${
              floats ? "bg-emerald-500" : "bg-orange-500"
            }`}
            style={{ width: `${Math.max(5, objPct)}%` }}
          />
          {/* Liquid Density Reference Marker */}
          <div
            className="absolute -top-1 -bottom-1 w-0.5 bg-sky-700 rounded-full"
            style={{ left: `${liqPct}%` }}
            title={`${liqName} density (${liqD} g/cm³)`}
          />
        </div>
      </div>
    );
  };

  return (
    <div className="relative w-full h-auto lg:h-full flex flex-col justify-start lg:justify-between overflow-visible lg:overflow-hidden select-none bg-slate-50 text-slate-800">
      {/* 1. TOP ACTIVITY NAVIGATOR & TELEMETRY BAR */}
      <div className="shrink-0 px-3 py-1.5 bg-white border-b border-slate-200/90 shadow-2xs flex flex-wrap items-center justify-between gap-2 z-20">
        {/* 5 Activity Switcher Pills */}
        <div className="flex items-center gap-1 overflow-x-auto py-0.5">
          {DENSITY_ACTIVITIES.map((act) => {
            const isSelected = act.id === activeActivityId;
            return (
              <button
                key={act.id}
                onClick={() => handleSelectActivity(act.id)}
                className={`px-2.5 py-1 rounded-xl text-xs font-black transition-all cursor-pointer flex items-center gap-1.5 shrink-0 ${
                  isSelected
                    ? "bg-slate-900 text-white shadow-xs"
                    : "bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200"
                }`}
              >
                <span>
                  {act.id === "float_sink"
                    ? "⚓"
                    : act.id === "density_tester"
                    ? "⚖️"
                    : act.id === "liquid_layers"
                    ? "🍯"
                    : act.id === "challenge"
                    ? "🏆"
                    : "🎛️"}
                </span>
                <span>
                  {act.number}. {act.title.en}
                </span>
              </button>
            );
          })}
        </div>

        {/* Live Density Badge & Quiz CTA */}
        <div className="flex items-center gap-2 shrink-0">
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-sky-50 border border-sky-200 text-xs font-black text-sky-900">
            <span className="w-2 h-2 rounded-full bg-sky-500" />
            <span>
              {activeActivityId === "liquid_layers"
                ? `Tower: ${pouredLiquids.length}/3 Layers`
                : activeActivityId === "explorer"
                ? `ρ = ${explorerDensity.toFixed(2)} g/cm³`
                : activeActivityId === "challenge" && challengeObjectState === "tray"
                ? `Round ${activeChallengeIndex + 1}/3`
                : `ρ = ${currentObject.densityGcm3.toFixed(2)} g/cm³`}
            </span>
          </div>

          <button
            onClick={() => setStage("quiz")}
            className="px-3 py-1 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-black shadow-xs cursor-pointer transition-all"
          >
            Quiz ⭐
          </button>
        </div>
      </div>

      {/* 2. CENTER 3D WEBGL WORKSPACE WITH NON-OVERLAPPING CORNER TELEMETRY HUD */}
      <div className="relative w-full h-[320px] sm:h-[380px] lg:h-[460px] xl:h-[520px] flex items-center justify-center overflow-hidden bg-gradient-to-b from-slate-100 to-slate-200">
        <DensityScene3D
          key="density-3d-engine-v2"
          activity={activeActivityId}
          selectedObjectId={selectedObjectId}
          isObjectInLiquid={isObjectInLiquid}
          isWeighing={isWeighing}
          isDisplacing={isDisplacing}
          pouredLiquids={pouredLiquids}
          activeLiquidPouring={activeLiquidPouring}
          pourProgress={pourProgress}
          activeChallengeIndex={activeChallengeIndex}
          challengeObjectState={challengeObjectState}
          explorerMassG={explorerMassG}
          explorerVolumeCm3={explorerVolumeCm3}
          explorerLiquidId={explorerLiquidId}
          showForceArrows={showForceArrows}
        />

        {/* TOP-LEFT SCIENTIFIC TELEMETRY CARD (Desktop/Tablet only so mobile 3D canvas stays unobstructed) */}
        <div className="hidden md:block pointer-events-none absolute top-3 left-3 z-10 w-60 sm:w-64 rounded-2xl bg-white/88 backdrop-blur-md border border-white/90 shadow-md px-3 py-2.5 text-slate-800">
          {/* ACTIVITY 1: FLOAT OR SINK */}
          {activeActivityId === "float_sink" && (
            <div>
              <div className="flex items-center justify-between gap-1">
                <span className="text-[11px] font-black uppercase tracking-wider text-sky-700">
                  {currentObject.icon} {currentObject.name.en}
                </span>
                <span
                  className={`px-2 py-0.5 rounded-full text-[10px] font-black ${
                    !isObjectInLiquid
                      ? "bg-slate-100 text-slate-600"
                      : objFloatsInWater
                      ? "bg-emerald-100 text-emerald-800"
                      : "bg-orange-100 text-orange-800"
                  }`}
                >
                  {!isObjectInLiquid
                    ? "READY"
                    : objFloatsInWater
                    ? `FLOATS (${objSubmergedPct}% in)`
                    : "SINKS"}
                </span>
              </div>
              <div className="mt-1.5 rounded-xl bg-slate-900 text-white px-2.5 py-1.5 font-mono text-[11px] flex items-center justify-between">
                <span className="text-slate-300">ρ = m ÷ V</span>
                <span className="font-black text-sky-300">
                  {currentObject.massG}g ÷ {currentObject.volumeCm3}cm³ ={" "}
                  {currentObject.densityGcm3.toFixed(2)}
                </span>
              </div>
              {renderDensityBar(currentObject.densityGcm3, 1.0, "Water")}
            </div>
          )}

          {/* ACTIVITY 2: DENSITY TESTER */}
          {activeActivityId === "density_tester" && (
            <div>
              <div className="text-[11px] font-black uppercase tracking-wider text-blue-700 mb-1.5">
                Lab Measurement Log • {currentObject.icon} {currentObject.name.en}
              </div>
              <div className="space-y-1 text-[11px]">
                <div className="flex items-center justify-between bg-slate-100/90 rounded-lg px-2 py-1">
                  <span className="font-bold text-slate-600">1. Mass (Scale)</span>
                  <span className="font-mono font-black text-emerald-700">
                    {isWeighing ? `${currentObject.massG}.0 g` : "— g"}
                  </span>
                </div>
                <div className="flex items-center justify-between bg-slate-100/90 rounded-lg px-2 py-1">
                  <span className="font-bold text-slate-600">2. Displaced Water</span>
                  <span className="font-mono font-black text-blue-700">
                    {isDisplacing
                      ? `100 → ${100 + currentObject.volumeCm3} mL (+${currentObject.volumeCm3})`
                      : "100 mL"}
                  </span>
                </div>
                <div className="flex items-center justify-between bg-slate-900 text-white rounded-lg px-2 py-1.5">
                  <span className="font-bold text-slate-300">Density (m ÷ V)</span>
                  <span className="font-mono font-black text-amber-300">
                    {isDisplacing ? `${currentObject.densityGcm3.toFixed(2)} g/cm³` : "Measure V"}
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* ACTIVITY 3: LIQUID LAYERS (Live Bottom-Up Density Stack) */}
          {activeActivityId === "liquid_layers" && (() => {
            const presentIds = Array.from(
              new Set([
                ...pouredLiquids,
                ...(activeLiquidPouring ? [activeLiquidPouring] : []),
              ])
            );
            // Sort lightest (top) -> densest (bottom) for display, matching physical cylinder order
            const layerMeta: Record<
              string,
              { name: string; density: number; dot: string; bg: string }
            > = {
              oil: {
                name: "Vegetable Oil",
                density: 0.92,
                dot: "bg-yellow-400",
                bg: "bg-yellow-50/95 border-yellow-300",
              },
              water: {
                name: "Pure Water",
                density: 1.0,
                dot: "bg-sky-400",
                bg: "bg-sky-50/95 border-sky-300",
              },
              honey: {
                name: "Dense Honey",
                density: 1.42,
                dot: "bg-amber-700",
                bg: "bg-amber-50/95 border-amber-300",
              },
            };
            const sortedPresent = [...presentIds].sort(
              (a, b) => layerMeta[a].density - layerMeta[b].density
            );
            const emptySlots = Math.max(0, 3 - sortedPresent.length);

            const getPositionTag = (idx: number, total: number) => {
              if (total === 1) return "Bottom";
              if (total === 2) return idx === 0 ? "Top" : "Bottom";
              return idx === 0 ? "Top" : idx === 1 ? "Middle" : "Bottom";
            };

            return (
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-[11px] font-black uppercase tracking-wider text-amber-800">
                    Live Cylinder Stack
                  </span>
                  <span className="text-[9.5px] font-bold px-1.5 py-0.5 rounded-md bg-amber-100 text-amber-900">
                    Any Order!
                  </span>
                </div>
                <div className="space-y-1 text-[11px] rounded-xl bg-slate-100/70 p-1.5 border border-slate-200/80">
                  {/* Empty headspace slots above the liquid level */}
                  {Array.from({ length: emptySlots }).map((_, i) => (
                    <div
                      key={`empty-${i}`}
                      className="flex items-center justify-center rounded-lg px-2 py-1 border border-dashed border-slate-300/80 text-[10px] font-semibold text-slate-400"
                    >
                      {sortedPresent.length === 0 && i === 2
                        ? "Cylinder Empty — Pour Any Liquid!"
                        : "Air Space"}
                    </div>
                  ))}
                  {/* Active poured liquids stacked cleanly at the BOTTOM, sorted by density */}
                  {sortedPresent.map((id, idx) => {
                    const meta = layerMeta[id];
                    const done = pouredLiquids.includes(id);
                    const pouring = activeLiquidPouring === id;
                    const posTag = getPositionTag(idx, sortedPresent.length);
                    return (
                      <div
                        key={id}
                        className={`flex items-center justify-between rounded-lg px-2 py-1 border transition-all ${meta.bg}`}
                      >
                        <div className="flex items-center gap-1.5 min-w-0">
                          <span className={`w-2.5 h-2.5 rounded-full shrink-0 ${meta.dot}`} />
                          <span className="font-bold text-slate-800 truncate">
                            {posTag}: {meta.name}
                          </span>
                        </div>
                        <span className="font-mono font-black text-[10.5px] text-slate-700 shrink-0 ml-1">
                          {done ? "✅ " : pouring ? "💧 " : ""}
                          {meta.density.toFixed(2)}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })()}

          {/* ACTIVITY 4: CHALLENGE */}
          {activeActivityId === "challenge" && (
            <div>
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-black uppercase tracking-wider text-violet-700">
                  Challenge {activeChallengeIndex + 1} of 3
                </span>
                <div className="flex items-center gap-1">
                  {challengeCompleted.map((ok, i) => (
                    <CheckCircle2
                      key={i}
                      className={`w-3.5 h-3.5 ${ok ? "text-emerald-600" : "text-slate-300"}`}
                    />
                  ))}
                </div>
              </div>
              <div className="mt-1 text-xs font-black text-slate-900">
                {currentObject.icon} {currentObject.name.en}
              </div>
              <div className="mt-1 grid grid-cols-2 gap-1 text-[11px]">
                <div className="bg-slate-100 rounded-lg px-2 py-1">
                  <span className="text-slate-500 font-bold">Mass:</span>{" "}
                  <strong className="text-slate-900">{currentObject.massG} g</strong>
                </div>
                <div className="bg-slate-100 rounded-lg px-2 py-1">
                  <span className="text-slate-500 font-bold">Vol:</span>{" "}
                  <strong className="text-slate-900">{currentObject.volumeCm3} cm³</strong>
                </div>
              </div>
              {challengeObjectState === "dropped" ? (
                <div className="mt-1.5 rounded-xl bg-slate-900 text-white px-2 py-1 font-mono text-[11px] flex justify-between">
                  <span>Density:</span>
                  <span className="font-black text-emerald-300">
                    {currentObject.densityGcm3.toFixed(2)} g/cm³
                  </span>
                </div>
              ) : (
                <div className="mt-1.5 text-[10.5px] font-bold text-violet-700 bg-violet-50 rounded-lg px-2 py-1">
                  Hint: Compare Mass ÷ Volume to Water (1.00)!
                </div>
              )}
            </div>
          )}

          {/* ACTIVITY 5: EXPLORER SANDBOX */}
          {activeActivityId === "explorer" && (
            <div>
              <div className="flex items-center justify-between gap-1">
                <span className="text-[11px] font-black uppercase tracking-wider text-emerald-700">
                  Live Physics Sandbox
                </span>
                <span
                  className={`px-2 py-0.5 rounded-full text-[10px] font-black ${
                    explorerFloats
                      ? "bg-emerald-100 text-emerald-800"
                      : "bg-orange-100 text-orange-800"
                  }`}
                >
                  {explorerFloats ? `FLOATS (${explorerSubmergedPct}%)` : "SINKS"}
                </span>
              </div>
              <div className="mt-1.5 rounded-xl bg-slate-900 text-white px-2.5 py-1.5 font-mono text-[11px] flex items-center justify-between">
                <span className="text-slate-300">
                  {explorerMassG}g ÷ {explorerVolumeCm3}cm³
                </span>
                <span className="font-black text-emerald-300">
                  = {explorerDensity.toFixed(2)} g/cm³
                </span>
              </div>
              {renderDensityBar(
                explorerDensity,
                explorerLiquid.densityGcm3,
                explorerLiquid.name.en.split(" ")[0]
              )}
            </div>
          )}
        </div>

        {/* TOP-RIGHT COMPACT CONTROLS (Force Arrows Toggle + Orbit Hint) */}
        <div className="absolute top-3 right-3 z-10 flex flex-col items-end gap-1.5">
          {showForceToggle && (
            <button
              onClick={() => {
                setShowForceArrows((v) => !v);
                sounds.playClick();
              }}
              className={`px-2.5 py-1.5 rounded-xl text-[11px] font-black shadow-sm border backdrop-blur-md transition-all cursor-pointer flex items-center gap-1.5 ${
                showForceArrows
                  ? "bg-slate-900/90 text-white border-slate-700"
                  : "bg-white/85 text-slate-700 border-slate-200 hover:bg-white"
              }`}
              title="Toggle Gravity (Fg) & Buoyancy (Fb) 3D Force Vectors"
            >
              <ArrowUpDown className="w-3.5 h-3.5 text-emerald-400" />
              <span>Forces (Fb / Fg): {showForceArrows ? "ON" : "OFF"}</span>
            </button>
          )}

          <div className="pointer-events-none px-2.5 py-1 rounded-full bg-white/75 backdrop-blur-sm border border-white/80 text-[10.5px] font-bold text-slate-600 flex items-center gap-1 shadow-2xs">
            <Move3d className="w-3 h-3 text-sky-600" />
            <span>Drag to Orbit 3D</span>
          </div>
        </div>
      </div>

      {/* 3. DEDICATED BOTTOM LABORATORY CONTROL & OBSERVATION DOCK */}
      <div className="shrink-0 bg-white border-t border-slate-200/90 shadow-lg px-3 py-2 sm:px-4 sm:py-2.5 flex flex-col gap-2 z-20">
        {/* Step Instruction & Concept Line */}
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-2 min-w-0">
            <span className="px-2 py-0.5 rounded-lg bg-blue-100 text-blue-800 font-black text-[10.5px] uppercase tracking-wider shrink-0">
              {activeActivityId === "float_sink"
                ? isObjectInLiquid
                  ? "Observing Buoyancy"
                  : "Step 1 of 2"
                : activeActivityId === "density_tester"
                ? isDisplacing
                  ? "Step 2 of 2: Displaced Volume"
                  : isWeighing
                  ? "Step 1 of 2: Mass Locked"
                  : "Step 1 of 2"
                : activeActivityId === "liquid_layers"
                ? `Step ${Math.min(3, pouredLiquids.length + 1)} of 3`
                : activeActivityId === "challenge"
                ? `Challenge 0${activeChallengeIndex + 1} of 03`
                : "Interactive Sandbox"}
            </span>
            <span className="font-bold text-slate-800 leading-snug break-words">
              {activeActivityId === "float_sink"
                ? isObjectInLiquid
                  ? objFloatsInWater
                    ? `${currentObject.name.en} FLOATS! Upward buoyancy (Fb) balances gravity (Fg) at ${objSubmergedPct}% submerged.`
                    : `${currentObject.name.en} SINKS! Gravity (Fg) beats buoyancy (Fb) because ${currentObject.densityGcm3.toFixed(2)} > 1.00 g/cm³.`
                  : "Pick any real material below, then click 'Drop in Water Tank' to test buoyancy!"
                : activeActivityId === "density_tester"
                ? isDisplacing
                  ? `Water rose +${currentObject.volumeCm3} mL -> Volume = ${currentObject.volumeCm3} cm³ -> Density = ${currentObject.densityGcm3.toFixed(2)} g/cm³!`
                  : isWeighing
                  ? `Digital scale reads ${currentObject.massG}.0 g! Now immerse in the graduated cylinder to measure volume.`
                  : "Select an object, then place it on the digital scale to measure its mass."
                : activeActivityId === "liquid_layers"
                ? activeLiquidPouring === "honey"
                  ? pouredLiquids.length > 0
                    ? "Honey (1.42 g/cm³) is denser! Watch it sink straight through to the bottom and lift the lighter liquid(s) up!"
                    : "Pouring Dense Honey (1.42 g/cm³) into the cylinder. Next, try Water or Oil in any order!"
                  : activeLiquidPouring === "water"
                  ? pouredLiquids.includes("oil")
                    ? `Water (1.00 g/cm³) is denser than Oil (0.92)! Watch it plunge beneath Oil${pouredLiquids.includes("honey") ? " and rest above Honey (1.42)" : ""}!`
                    : pouredLiquids.includes("honey")
                    ? "Water (1.00 g/cm³) is lighter than Honey (1.42), so it floats cleanly on top!"
                    : "Pouring Pure Water (1.00 g/cm³). Try pouring Honey or Oil next to watch density sort them!"
                  : activeLiquidPouring === "oil"
                  ? pouredLiquids.length > 0
                    ? "Oil (0.92 g/cm³) is the lightest — it floats smoothly on top without sinking!"
                    : "Pouring light Vegetable Oil (0.92 g/cm³) first! Now pour Water or Honey to watch them sink right through it!"
                  : pouredLiquids.length === 0
                  ? "Pour Honey, Water, or Oil in ANY order (even zigzag!) — watch density sort them automatically!"
                  : pouredLiquids.length < 3
                  ? `${pouredLiquids.length}/3 liquids added! Pour any remaining liquid to see whether it sinks through or floats on top!`
                  : "Density Always Wins! Regardless of pour order: Oil (0.92) floats on top, Water (1.00) in middle, Honey (1.42) on bottom!"
                : activeActivityId === "challenge"
                ? CHALLENGE_ROUNDS[activeChallengeIndex].prompt
                : `Live Sandbox: ρ = ${explorerDensity.toFixed(2)} g/cm³ -> ${
                    explorerFloats
                      ? `FLOATS in ${explorerLiquid.name.en} (${explorerSubmergedPct}% submerged)`
                      : `SINKS to the bottom of ${explorerLiquid.name.en}!`
                  }`}
            </span>
          </div>

          <span className="text-[10.5px] font-medium text-slate-500 italic hidden lg:inline shrink-0">
            💡{" "}
            {activeActivityId === "float_sink"
              ? "Floats when Object Density < Liquid Density."
              : activeActivityId === "density_tester"
              ? "Archimedes Principle: Displaced water mL = Object Volume cm³."
              : activeActivityId === "liquid_layers"
              ? "Immiscible liquids stack heaviest at bottom, lightest on top."
              : activeActivityId === "challenge"
              ? "Density (Mass ÷ Volume) decides floating, NOT size!"
              : "Submarines change average density with water & air ballast tanks."}
          </span>
        </div>

        {/* Action Controls & Navigation Strip */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          {/* Main Activity Actions */}
          <div className="flex flex-wrap items-center gap-2">
            {/* ACTIVITY 01: FLOAT OR SINK */}
            {activeActivityId === "float_sink" && (
              <div className="flex flex-wrap items-center gap-1.5">
                <div className="flex flex-wrap items-center gap-1 bg-slate-100 p-1 rounded-xl border border-slate-200/80">
                  {DENSITY_OBJECTS.map((obj) => (
                    <button
                      key={obj.id}
                      onClick={() => {
                        setSelectedObjectId(obj.id);
                        setIsObjectInLiquid(false);
                        sounds.playClick();
                      }}
                      className={`px-2 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1 ${
                        selectedObjectId === obj.id
                          ? "bg-white text-slate-900 shadow-xs"
                          : "text-slate-600 hover:text-slate-900"
                      }`}
                    >
                      <span>{obj.icon}</span>
                      <span>{obj.name[lang] || obj.name.en}</span>
                    </button>
                  ))}
                </div>

                <button
                  onClick={handleToggleDropObject}
                  className={`px-3.5 py-1.5 rounded-xl text-white font-black text-xs flex items-center gap-1.5 shadow-xs cursor-pointer transition-all ${
                    isObjectInLiquid
                      ? "bg-slate-700 hover:bg-slate-800"
                      : "bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700"
                  }`}
                >
                  <Anchor className="w-3.5 h-3.5" />
                  <span>{isObjectInLiquid ? "Lift Back to Claw 🔄" : "Drop in Water Tank 💧"}</span>
                </button>
              </div>
            )}

            {/* ACTIVITY 02: DENSITY TESTER */}
            {activeActivityId === "density_tester" && (
              <div className="flex flex-wrap items-center gap-1.5">
                <div className="flex flex-wrap items-center gap-1 bg-slate-100 p-1 rounded-xl border border-slate-200/80">
                  {DENSITY_OBJECTS.map((obj) => (
                    <button
                      key={obj.id}
                      onClick={() => {
                        setSelectedObjectId(obj.id);
                        setIsWeighing(false);
                        setIsDisplacing(false);
                        sounds.playClick();
                      }}
                      className={`px-2 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1 ${
                        selectedObjectId === obj.id
                          ? "bg-white text-slate-900 shadow-xs"
                          : "text-slate-600 hover:text-slate-900"
                      }`}
                    >
                      <span>{obj.icon}</span>
                      <span className="hidden xl:inline">{obj.name[lang] || obj.name.en}</span>
                    </button>
                  ))}
                </div>

                <button
                  onClick={handleWeighOnScale}
                  className={`px-3 py-1.5 rounded-xl font-black text-xs flex items-center gap-1.5 shadow-xs cursor-pointer transition-all ${
                    isWeighing
                      ? "bg-emerald-600 text-white"
                      : "bg-blue-600 hover:bg-blue-700 text-white"
                  }`}
                >
                  <Scale className="w-3.5 h-3.5" />
                  <span>{isWeighing ? `Mass: ${currentObject.massG} g ✅` : "1. Weigh on Scale"}</span>
                </button>

                <button
                  onClick={handleDisplaceInCylinder}
                  disabled={!isWeighing}
                  className={`px-3 py-1.5 rounded-xl font-black text-xs flex items-center gap-1.5 shadow-xs transition-all ${
                    isDisplacing
                      ? "bg-indigo-600 text-white"
                      : isWeighing
                      ? "bg-blue-600 hover:bg-blue-700 text-white cursor-pointer"
                      : "bg-slate-100 text-slate-400 border border-slate-200 cursor-not-allowed"
                  }`}
                >
                  <Droplets className="w-3.5 h-3.5" />
                  <span>
                    {isDisplacing
                      ? `Volume: ${currentObject.volumeCm3} cm³ ✅`
                      : "2. Immerse in Cylinder"}
                  </span>
                </button>
              </div>
            )}

            {/* ACTIVITY 03: LIQUID LAYERING (Any-Order / Zigzag Density Sorting!) */}
            {activeActivityId === "liquid_layers" && (
              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  onClick={() => handlePourNextLiquid("honey")}
                  disabled={pouredLiquids.includes("honey") || !!activeLiquidPouring}
                  className={`px-3 py-1.5 rounded-xl font-black text-xs flex items-center gap-1.5 transition-all shadow-xs ${
                    pouredLiquids.includes("honey")
                      ? "bg-amber-100 text-amber-900 border border-amber-300"
                      : activeLiquidPouring === "honey"
                      ? "bg-amber-500 text-white"
                      : !!activeLiquidPouring
                      ? "bg-slate-100 text-slate-400 border border-slate-200 cursor-not-allowed"
                      : "bg-amber-600 hover:bg-amber-700 text-white cursor-pointer"
                  }`}
                >
                  <span>🍯</span>
                  <span>
                    {pouredLiquids.includes("honey")
                      ? "Honey Added ✅"
                      : activeLiquidPouring === "honey"
                      ? "Pouring Honey..."
                      : "Pour Honey (1.42)"}
                  </span>
                </button>

                <button
                  onClick={() => handlePourNextLiquid("water")}
                  disabled={pouredLiquids.includes("water") || !!activeLiquidPouring}
                  className={`px-3 py-1.5 rounded-xl font-black text-xs flex items-center gap-1.5 transition-all shadow-xs ${
                    pouredLiquids.includes("water")
                      ? "bg-sky-100 text-sky-900 border border-sky-300"
                      : activeLiquidPouring === "water"
                      ? "bg-sky-500 text-white"
                      : !!activeLiquidPouring
                      ? "bg-slate-100 text-slate-400 border border-slate-200 cursor-not-allowed"
                      : "bg-sky-600 hover:bg-sky-700 text-white cursor-pointer"
                  }`}
                >
                  <Droplets className="w-3.5 h-3.5" />
                  <span>
                    {pouredLiquids.includes("water")
                      ? "Water Added ✅"
                      : activeLiquidPouring === "water"
                      ? "Pouring Water..."
                      : "Pour Water (1.00)"}
                  </span>
                </button>

                <button
                  onClick={() => handlePourNextLiquid("oil")}
                  disabled={pouredLiquids.includes("oil") || !!activeLiquidPouring}
                  className={`px-3 py-1.5 rounded-xl font-black text-xs flex items-center gap-1.5 transition-all shadow-xs ${
                    pouredLiquids.includes("oil")
                      ? "bg-yellow-100 text-yellow-900 border border-yellow-300"
                      : activeLiquidPouring === "oil"
                      ? "bg-yellow-400 text-slate-900"
                      : !!activeLiquidPouring
                      ? "bg-slate-100 text-slate-400 border border-slate-200 cursor-not-allowed"
                      : "bg-yellow-500 hover:bg-yellow-600 text-slate-900 cursor-pointer"
                  }`}
                >
                  <span>🌻</span>
                  <span>
                    {pouredLiquids.includes("oil")
                      ? "Oil Added ✅"
                      : activeLiquidPouring === "oil"
                      ? "Pouring Oil..."
                      : "Pour Oil (0.92)"}
                  </span>
                </button>
              </div>
            )}

            {/* ACTIVITY 04: CHALLENGE PREDICTIONS */}
            {activeActivityId === "challenge" && (
              <div className="flex items-center gap-2">
                <span className="text-xs font-black text-slate-700">Your Prediction:</span>
                <button
                  onClick={() => handleChallengePrediction("float")}
                  disabled={challengeObjectState === "dropped"}
                  className={`px-4 py-1.5 rounded-xl text-white font-black text-xs shadow-xs flex items-center gap-1 transition-all ${
                    challengeObjectState === "dropped"
                      ? "bg-emerald-300 cursor-not-allowed"
                      : "bg-emerald-600 hover:bg-emerald-700 cursor-pointer"
                  }`}
                >
                  <span>⛵ Will FLOAT</span>
                </button>
                <button
                  onClick={() => handleChallengePrediction("sink")}
                  disabled={challengeObjectState === "dropped"}
                  className={`px-4 py-1.5 rounded-xl text-white font-black text-xs shadow-xs flex items-center gap-1 transition-all ${
                    challengeObjectState === "dropped"
                      ? "bg-rose-300 cursor-not-allowed"
                      : "bg-rose-600 hover:bg-rose-700 cursor-pointer"
                  }`}
                >
                  <span>⚓ Will SINK</span>
                </button>
              </div>
            )}

            {/* ACTIVITY 05: DENSITY EXPLORER SANDBOX */}
            {activeActivityId === "explorer" && (
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <div className="flex items-center gap-1.5 bg-slate-100 px-2.5 py-1 rounded-xl border border-slate-200">
                  <span className="font-bold text-slate-600">Mass:</span>
                  <input
                    type="range"
                    min="10"
                    max="200"
                    step="5"
                    value={explorerMassG}
                    onChange={(e) => setExplorerMassG(Number(e.target.value))}
                    className="w-20 accent-blue-600 cursor-pointer"
                  />
                  <strong className="text-slate-900 w-10 text-right font-mono">
                    {explorerMassG} g
                  </strong>
                </div>

                <div className="flex items-center gap-1.5 bg-slate-100 px-2.5 py-1 rounded-xl border border-slate-200">
                  <span className="font-bold text-slate-600">Volume:</span>
                  <input
                    type="range"
                    min="20"
                    max="200"
                    step="5"
                    value={explorerVolumeCm3}
                    onChange={(e) => setExplorerVolumeCm3(Number(e.target.value))}
                    className="w-20 accent-indigo-600 cursor-pointer"
                  />
                  <strong className="text-slate-900 w-12 text-right font-mono">
                    {explorerVolumeCm3} cm³
                  </strong>
                </div>

                <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl border border-slate-200">
                  {Object.values(DENSITY_LIQUIDS).map((liq) => (
                    <button
                      key={liq.id}
                      onClick={() => {
                        setExplorerLiquidId(liq.id);
                        sounds.playClick();
                      }}
                      className={`px-2 py-0.5 rounded-lg text-[11px] font-bold transition-all cursor-pointer ${
                        explorerLiquidId === liq.id
                          ? "bg-white text-blue-700 shadow-xs"
                          : "text-slate-600 hover:text-slate-900"
                      }`}
                    >
                      {liq.name.en.split(" ")[0]} ({liq.densityGcm3})
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Navigation Controls: Reset & Next Activity */}
          <div className="flex items-center gap-2">
            <button
              onClick={() => handleSelectActivity(activeActivityId)}
              className="p-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs cursor-pointer border border-slate-200"
              title="Reset Station"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>

            <button
              onClick={() => {
                const nextIdx = (currentActivity.number % 5) + 1;
                const nextAct = DENSITY_ACTIVITIES.find((a) => a.number === nextIdx);
                if (nextAct) handleSelectActivity(nextAct.id);
              }}
              className="px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-black text-white font-black text-xs cursor-pointer flex items-center gap-1 shadow-xs transition-all"
            >
              <span>Next</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Challenge Feedback Alert */}
        {challengeFeedback && (
          <div
            className={`px-3 py-1.5 rounded-xl font-bold text-xs leading-snug ${
              challengeFeedback.correct
                ? "bg-emerald-900 text-emerald-50"
                : "bg-rose-900 text-rose-50"
            }`}
          >
            {challengeFeedback.correct ? "✨ " : "❌ "}
            {challengeFeedback.text}
          </div>
        )}
      </div>
    </div>
  );
};
