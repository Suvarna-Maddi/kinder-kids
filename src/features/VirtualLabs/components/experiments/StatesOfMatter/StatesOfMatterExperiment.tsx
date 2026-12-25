// StatesOfMatterExperiment.tsx
// Master Interactive Experiment for "The Three States of Matter" (Experiment 02)
// Designed for rock-solid usability: Floating non-intrusive equipment dock,
// 100% visible controls across desktop & mobile, pristine 3D scene, and sound effects.

import React, { useState, useEffect } from "react";
import { LanguageCode } from "../../../types";
import { sounds } from "../../../utils/soundEffects";
import {
  ActivityId,
  PhysicalState,
  ACTIVITIES_DATA,
  ActivityDefinition,
} from "./StatesOfMatterDefinitions";
import { StatesOfMatterScene3D } from "./StatesOfMatterScene3D";
import { StatesOfMatterQuiz } from "./StatesOfMatterQuiz";
import { StatesOfMatterCompletion } from "./StatesOfMatterCompletion";
import {
  Flame,
  Snowflake,
  CloudRain,
  Droplets,
  Atom,
  Thermometer,
  RotateCcw,
  HelpCircle,
  Play,
  Pause,
  ChevronRight,
  Sparkles,
  CheckCircle2,
  Info,
} from "lucide-react";

interface StatesOfMatterExperimentProps {
  lang: LanguageCode;
  onComplete?: () => void;
  onStepComplete?: () => void;
}

export const StatesOfMatterExperiment: React.FC<StatesOfMatterExperimentProps> = ({
  lang,
  onComplete,
  onStepComplete,
}) => {
  // Navigation Stage: "experiment" | "quiz" | "completion"
  const [stage, setStage] = useState<"experiment" | "quiz" | "completion">("experiment");

  // Current Active Activity (1 to 5)
  const [activeActivityId, setActiveActivityId] = useState<ActivityId>("melting");
  const currentActivity: ActivityDefinition =
    ACTIVITIES_DATA.find((a) => a.id === activeActivityId) || ACTIVITIES_DATA[0];

  // Simulation State Variables
  const [temperature, setTemperature] = useState<number>(-5); // in °C
  const [physicalState, setPhysicalState] = useState<PhysicalState>("solid");
  const [isHeating, setIsHeating] = useState<boolean>(false);
  const [isCooling, setIsCooling] = useState<boolean>(false);

  // Transitions Progress (0.0 to 1.0)
  const [meltingProgress, setMeltingProgress] = useState<number>(0);
  const [freezingProgress, setFreezingProgress] = useState<number>(0);
  const [evaporationProgress, setEvaporationProgress] = useState<number>(0);
  const [condensationProgress, setCondensationProgress] = useState<number>(0);
  const [waterLevel, setWaterLevel] = useState<number>(0.05);

  // Equipment & Position States
  const [iceCubesInBeaker, setIceCubesInBeaker] = useState<number>(0);
  const [beakerOnPlate, setBeakerOnPlate] = useState<boolean>(true);
  const [coolPlateInPosition, setCoolPlateInPosition] = useState<boolean>(false);

  // Activity 5 Particle Explorer States
  const [activeParticleState, setActiveParticleState] = useState<"solid" | "liquid" | "gas">("solid");
  const [isParticlePaused, setIsParticlePaused] = useState<boolean>(false);

  // Quiz Score
  const [quizScore, setQuizScore] = useState<number>(0);

  // Activity Switching
  const handleSelectActivity = (id: ActivityId) => {
    setActiveActivityId(id);
    sounds.playClick();

    if (id === "melting") {
      setTemperature(-5);
      setPhysicalState("solid");
      setMeltingProgress(0);
      setFreezingProgress(0);
      setEvaporationProgress(0);
      setCondensationProgress(0);
      setIceCubesInBeaker(0);
      setIsHeating(false);
      setIsCooling(false);
      setWaterLevel(0.01);
    } else if (id === "freezing") {
      setTemperature(22);
      setPhysicalState("liquid");
      setFreezingProgress(0);
      setMeltingProgress(0);
      setEvaporationProgress(0);
      setCondensationProgress(0);
      setIceCubesInBeaker(0);
      setIsHeating(false);
      setIsCooling(false);
      setWaterLevel(1.0);
    } else if (id === "evaporation") {
      setTemperature(25);
      setPhysicalState("liquid");
      setEvaporationProgress(0);
      setMeltingProgress(0);
      setFreezingProgress(0);
      setCondensationProgress(0);
      setIceCubesInBeaker(0);
      setIsHeating(false);
      setIsCooling(false);
      setWaterLevel(1.0);
    } else if (id === "condensation") {
      setTemperature(85);
      setPhysicalState("gas");
      setCondensationProgress(0);
      setMeltingProgress(0);
      setFreezingProgress(0);
      setEvaporationProgress(0);
      setIceCubesInBeaker(0);
      setCoolPlateInPosition(false);
      setIsHeating(true);
      setIsCooling(false);
      setWaterLevel(0.8);
    } else if (id === "particles") {
      setActiveParticleState("solid");
      setTemperature(-10);
      setPhysicalState("solid");
      setIceCubesInBeaker(0);
      setMeltingProgress(0);
    }
  };

  // Activity 1: Add Ice Cube (up to 2 ice cubes)
  const handleAddIceCube = () => {
    if (iceCubesInBeaker >= 2) return;
    setIceCubesInBeaker((prev) => prev + 1);
    sounds.playPop();
  };

  // Activity 1 & 3: Toggle Heating
  const handleToggleHeating = () => {
    const nextHeating = !isHeating;
    setIsHeating(nextHeating);
    setIsCooling(false);
    if (nextHeating) {
      sounds.playSuccess();
    } else {
      sounds.playClick();
    }
  };

  // Activity 2: Toggle Cooling
  const handleToggleCooling = () => {
    const nextCooling = !isCooling;
    setIsCooling(nextCooling);
    setIsHeating(false);
    if (nextCooling) {
      sounds.playSuccess();
    } else {
      sounds.playClick();
    }
  };

  // Activity 4: Toggle Cool Plate
  const handleToggleCoolPlate = () => {
    setCoolPlateInPosition((prev) => !prev);
    sounds.playClick();
  };

  // Real-time Physics Simulation Loop
  useEffect(() => {
    const interval = setInterval(() => {
      // 1. Melting Simulation (Activity 1)
      if (activeActivityId === "melting") {
        if (isHeating) {
          setTemperature((t) => {
            if (t < 45) {
              const next = parseFloat((t + 1.2).toFixed(1));
              if (next >= 0 && iceCubesInBeaker > 0) {
                setMeltingProgress((m) => Math.min(1.0, m + 0.035));
                setPhysicalState(meltingProgress > 0.85 ? "liquid" : "transitioning");
              }
              return next;
            }
            return t;
          });
        }
      }

      // 2. Freezing Simulation (Activity 2)
      if (activeActivityId === "freezing") {
        if (isCooling) {
          setTemperature((t) => {
            if (t > -10) {
              const next = parseFloat((t - 0.9).toFixed(1));
              if (next <= 0) {
                setFreezingProgress((f) => Math.min(1.0, f + 0.035));
                setPhysicalState(freezingProgress > 0.85 ? "solid" : "transitioning");
              }
              return next;
            }
            return t;
          });
        }
      }

      // 3. Evaporation Simulation (Activity 3 - Evaporates completely to 100% dry beaker)
      if (activeActivityId === "evaporation") {
        if (isHeating) {
          setTemperature((t) => (t < 100 ? parseFloat((t + 1.2).toFixed(1)) : 100));
          setEvaporationProgress((e) => {
            if (e >= 1.0) {
              setPhysicalState("gas");
              return 1.0;
            }
            const next = Math.min(1.0, parseFloat((e + 0.016).toFixed(3)));
            if (next >= 1.0) {
              setPhysicalState("gas");
            } else if (next > 0) {
              setPhysicalState("transitioning");
            }
            return next;
          });
        }
      }

      // 4. Condensation Simulation (Activity 4 - Gas steam strikes cold plate to form liquid drops)
      if (activeActivityId === "condensation" && coolPlateInPosition) {
        setCondensationProgress((c) => {
          if (c >= 1.0) {
            setPhysicalState("liquid");
            return 1.0;
          }
          const next = Math.min(1.0, parseFloat((c + 0.022).toFixed(3)));
          if (next >= 0.75) {
            setPhysicalState("liquid");
          } else if (next > 0.08) {
            setPhysicalState("transitioning");
          }
          return next;
        });
      }
    }, 120);

    return () => clearInterval(interval);
  }, [
    activeActivityId,
    isHeating,
    isCooling,
    iceCubesInBeaker,
    meltingProgress,
    freezingProgress,
    evaporationProgress,
    condensationProgress,
    coolPlateInPosition,
  ]);

  // Quiz View
  if (stage === "quiz") {
    return (
      <StatesOfMatterQuiz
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
      <StatesOfMatterCompletion
        score={quizScore}
        totalQuestions={5}
        xpEarned={160}
        starsEarned={3}
        lang={lang}
        onPlayAgain={() => {
          handleSelectActivity("melting");
          setStage("experiment");
        }}
        onReturnToLab={() => {
          if (onComplete) onComplete();
        }}
      />
    );
  }

  // Main Clean 3D Workspace
  const isParticleView = activeActivityId === "particles";

  return (
    <div
      className={`relative w-full min-h-full flex flex-col justify-start overflow-x-hidden select-none transition-colors duration-500 ${
        isParticleView ? "bg-black text-slate-100" : "bg-white text-slate-800"
      }`}
    >
      {/* 1. TOP ACTIVITY NAVIGATOR & TELEMETRY BAR */}
      <div
        className={`shrink-0 px-3 py-2 border-b shadow-2xs flex flex-wrap items-center justify-between gap-2 z-10 transition-colors duration-500 ${
          isParticleView
            ? "bg-black border-slate-800/80 text-white"
            : "bg-white/95 border-slate-200/90 text-slate-800"
        }`}
      >
        {/* 5 Activity Switcher Pills */}
        <div className="flex items-center gap-1 overflow-x-auto py-0.5">
          {ACTIVITIES_DATA.map((act) => {
            const isSelected = act.id === activeActivityId;
            return (
              <button
                key={act.id}
                onClick={() => handleSelectActivity(act.id)}
                className={`px-2.5 py-1 rounded-xl text-xs font-black transition-all cursor-pointer flex items-center gap-1.5 shrink-0 ${
                  isSelected
                    ? isParticleView && act.id === "particles"
                      ? "bg-gradient-to-r from-cyan-500 to-blue-600 text-white shadow-lg shadow-cyan-500/30 scale-102"
                      : "bg-slate-900 text-white shadow-xs scale-102"
                    : isParticleView
                    ? "bg-slate-800/80 hover:bg-slate-700 text-slate-300 border border-slate-700/80"
                    : "bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200"
                }`}
              >
                <span>
                  {act.id === "melting"
                    ? "🔥"
                    : act.id === "freezing"
                    ? "❄️"
                    : act.id === "evaporation"
                    ? "💨"
                    : act.id === "condensation"
                    ? "💧"
                    : "🔬"}
                </span>
                <span>Act {act.number}: {act.concept}</span>
              </button>
            );
          })}
        </div>

        {/* Live Temperature & Physical State Telemetry Badges */}
        <div className="flex items-center gap-2 shrink-0">
          <div
            className={`flex items-center gap-1 px-2.5 py-1 rounded-xl border text-xs font-black shadow-2xs ${
              isParticleView
                ? "bg-slate-800 border-slate-700 text-cyan-300"
                : "bg-slate-100 border-slate-200 text-slate-800"
            }`}
          >
            <Thermometer
              className={`w-3.5 h-3.5 ${
                temperature <= 0
                  ? "text-sky-400"
                  : temperature > 50
                  ? "text-orange-500"
                  : "text-blue-500"
              }`}
            />
            <span>{temperature}°C</span>
          </div>

          <span
            className={`px-2.5 py-1 rounded-xl border text-xs font-black uppercase tracking-wider ${
              isParticleView
                ? "bg-indigo-950/80 border-indigo-700/60 text-indigo-300"
                : "bg-violet-50 border-violet-200 text-violet-700"
            }`}
          >
            {physicalState}
          </span>

          <button
            onClick={() => setStage("quiz")}
            className="px-2.5 py-1 rounded-xl bg-violet-600 hover:bg-violet-700 text-white text-xs font-black shadow-xs cursor-pointer transition-all"
          >
            Quiz ⭐
          </button>
        </div>
      </div>

      {/* 2. CENTER 3D WEBGL WORKSPACE */}
      <div
        className={`relative w-full h-[320px] sm:h-[380px] lg:h-[460px] xl:h-[520px] flex items-center justify-center overflow-hidden ${
          isParticleView ? "bg-black" : "bg-white"
        }`}
      >
        <StatesOfMatterScene3D
          activity={activeActivityId}
          temperature={temperature}
          physicalState={physicalState}
          meltingProgress={meltingProgress}
          freezingProgress={freezingProgress}
          evaporationProgress={evaporationProgress}
          condensationProgress={condensationProgress}
          waterLevel={waterLevel}
          iceCubesInBeaker={iceCubesInBeaker}
          beakerOnPlate={beakerOnPlate}
          beakerInFreezer={false}
          coolPlateInPosition={coolPlateInPosition}
          isHeating={isHeating}
          isCooling={isCooling}
          activeParticleState={activeParticleState}
          isParticlePaused={isParticlePaused}
        />
      </div>

      {/* 2b. DEDICATED ACTION & INSTRUCTION DOCK (Cleanly below the 3D canvas — never overlaps) */}
      <div
        className={`shrink-0 z-20 flex flex-wrap items-center gap-2 px-3 py-2 border-t transition-colors duration-500 ${
          isParticleView
            ? "bg-black border-slate-800/80 text-white"
            : "bg-white/95 border-slate-200 text-slate-800"
        }`}
      >
          {/* ACTIVITY 1: MELTING CONTROLS */}
          {activeActivityId === "melting" && (
            <div className="flex items-center gap-2 shrink-0">
              {iceCubesInBeaker === 0 ? (
                <button
                  onClick={handleAddIceCube}
                  className="px-4 py-2 rounded-xl bg-linear-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-black text-xs flex items-center gap-1.5 shadow-md cursor-pointer animate-pulse"
                >
                  <span>🧊</span>
                  <span>Put Ice Cube in Beaker (~50 ml)</span>
                </button>
              ) : (
                <>
                  {iceCubesInBeaker === 1 && meltingProgress === 0 && (
                    <button
                      onClick={handleAddIceCube}
                      className="px-3 py-2 rounded-xl bg-blue-50 hover:bg-blue-100 text-blue-700 font-black text-xs flex items-center gap-1 border border-blue-200 cursor-pointer"
                    >
                      <span>🧊</span>
                      <span>+ Add 2nd Cube (~100 ml)</span>
                    </button>
                  )}

                  <button
                    onClick={handleToggleHeating}
                    className={`px-4 py-2 rounded-xl text-white font-black text-xs flex items-center gap-1.5 shadow-md cursor-pointer transition-all ${
                      isHeating
                        ? "bg-amber-600 hover:bg-amber-700"
                        : "bg-linear-to-r from-orange-600 to-amber-600 hover:from-orange-700 hover:to-amber-700 animate-bounce"
                    }`}
                  >
                    <Flame className="w-4 h-4" />
                    <span>
                      {isHeating
                        ? "Heating Active (Melting...)"
                        : `Turn On Heater (Melt to ${iceCubesInBeaker * 50} ml) 🔥`}
                    </span>
                  </button>
                </>
              )}

              <button
                onClick={() => handleSelectActivity("melting")}
                className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs cursor-pointer border border-slate-200"
                title="Reset melting"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          {/* ACTIVITY 2: FREEZING CONTROLS */}
          {activeActivityId === "freezing" && (
            <div className="flex items-center gap-2 shrink-0">
              <button
                onClick={handleToggleCooling}
                className={`px-4 py-2 rounded-xl text-white font-black text-xs flex items-center gap-1.5 shadow-md cursor-pointer transition-all ${
                  isCooling
                    ? "bg-sky-700 hover:bg-sky-800"
                    : "bg-linear-to-r from-sky-500 to-blue-600 hover:from-sky-600 hover:to-blue-700 animate-bounce"
                }`}
              >
                <Snowflake className="w-4 h-4" />
                <span>{isCooling ? "Pause Cooling" : "Start Rapid Cooling (Freeze to -10°C) ❄️"}</span>
              </button>

              <button
                onClick={() => handleSelectActivity("freezing")}
                className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs cursor-pointer border border-slate-200"
                title="Reset freezing"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          {/* ACTIVITY 3: EVAPORATION CONTROLS */}
          {activeActivityId === "evaporation" && (
            <div className="flex items-center gap-2 shrink-0">
              {evaporationProgress >= 1.0 ? (
                <div className="flex items-center gap-2">
                  <div className="px-3 py-1.5 rounded-xl bg-amber-500/15 border border-amber-500/30 text-amber-700 font-black text-xs flex items-center gap-1.5">
                    <span>✨</span>
                    <span>100% Evaporated! Beaker is Dry (Gas State)</span>
                  </div>
                  <button
                    onClick={() => handleSelectActivity("evaporation")}
                    className="px-4 py-2 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-700 hover:to-cyan-700 text-white font-black text-xs flex items-center gap-1.5 shadow-md cursor-pointer animate-pulse"
                  >
                    <span>💧</span>
                    <span>Refill Water (~120 ml)</span>
                  </button>
                </div>
              ) : (
                <>
                  <button
                    onClick={handleToggleHeating}
                    className={`px-4 py-2 rounded-xl text-white font-black text-xs flex items-center gap-1.5 shadow-md cursor-pointer transition-all ${
                      isHeating
                        ? "bg-amber-600 hover:bg-amber-700"
                        : "bg-linear-to-r from-amber-600 to-orange-600 hover:from-amber-700 hover:to-orange-700 animate-bounce"
                    }`}
                  >
                    <Flame className="w-4 h-4" />
                    <span>
                      {isHeating
                        ? `Boiling & Evaporating... (${Math.round((1.0 - evaporationProgress) * 120)} ml left) 🔥`
                        : "Heat to 100°C (Boil & Evaporate) 💨"}
                    </span>
                  </button>

                  <button
                    onClick={() => handleSelectActivity("evaporation")}
                    className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs cursor-pointer border border-slate-200"
                    title="Reset evaporation"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                  </button>
                </>
              )}
            </div>
          )}

          {/* ACTIVITY 4: CONDENSATION CONTROLS */}
          {activeActivityId === "condensation" && (
            <div className="flex items-center gap-2 shrink-0">
              <button
                onClick={handleToggleCoolPlate}
                className={`px-4 py-2 rounded-xl text-white font-black text-xs flex items-center gap-1.5 shadow-md cursor-pointer transition-all ${
                  coolPlateInPosition
                    ? "bg-indigo-600 hover:bg-indigo-700"
                    : "bg-linear-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 animate-bounce"
                }`}
              >
                <Droplets className="w-4 h-4" />
                <span>
                  {coolPlateInPosition
                    ? condensationProgress >= 0.75
                      ? "💧 Condensation Complete! (Lift Plate Off)"
                      : `❄️ Chilling Steam (${Math.round(condensationProgress * 100)}% Droplets Formed)...`
                    : "Close Beaker with Cold Glass Plate ❄️"}
                </span>
              </button>

              <button
                onClick={() => handleSelectActivity("condensation")}
                className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs cursor-pointer border border-slate-200"
                title="Reset condensation"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          {/* ACTIVITY 5: MOLECULAR EXPLORER CONTROLS */}
          {activeActivityId === "particles" && (
            <div className="flex flex-wrap items-center gap-2 w-full">
              <div className="flex flex-wrap items-center gap-1 bg-slate-800/90 p-1 rounded-xl border border-slate-700 max-w-full">
                <button
                  onClick={() => {
                    setActiveParticleState("solid");
                    setTemperature(-15);
                    sounds.playClick();
                  }}
                  className={`px-3 py-1.5 rounded-lg text-xs font-black transition-all cursor-pointer ${
                    activeParticleState === "solid"
                      ? "bg-sky-500 text-white shadow-lg shadow-sky-500/30 scale-102"
                      : "text-slate-300 hover:text-white hover:bg-slate-700/60"
                  }`}
                >
                  🧊 Solid Lattice
                </button>

                <button
                  onClick={() => {
                    setActiveParticleState("liquid");
                    setTemperature(25);
                    sounds.playClick();
                  }}
                  className={`px-3 py-1.5 rounded-lg text-xs font-black transition-all cursor-pointer ${
                    activeParticleState === "liquid"
                      ? "bg-blue-600 text-white shadow-lg shadow-blue-500/30 scale-102"
                      : "text-slate-300 hover:text-white hover:bg-slate-700/60"
                  }`}
                >
                  💧 Liquid Fluid
                </button>

                <button
                  onClick={() => {
                    setActiveParticleState("gas");
                    setTemperature(105);
                    sounds.playClick();
                  }}
                  className={`px-3 py-1.5 rounded-lg text-xs font-black transition-all cursor-pointer ${
                    activeParticleState === "gas"
                      ? "bg-amber-500 text-white shadow-lg shadow-amber-500/30 scale-102"
                      : "text-slate-300 hover:text-white hover:bg-slate-700/60"
                  }`}
                >
                  💨 Gas Molecules
                </button>
              </div>

              <button
                onClick={() => setIsParticlePaused(!isParticlePaused)}
                className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs cursor-pointer border border-slate-700 flex items-center gap-1"
                title={isParticlePaused ? "Resume" : "Pause"}
              >
                {isParticlePaused ? (
                  <>
                    <Play className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Play</span>
                  </>
                ) : (
                  <>
                    <Pause className="w-3.5 h-3.5 text-amber-400" />
                    <span>Pause</span>
                  </>
                )}
              </button>
            </div>
          )}
      </div>

      {/* 3. BOTTOM SCIENTIFIC EXPLANATION STRIP */}
      <div
        className={`shrink-0 px-3 sm:px-4 py-2 border-t backdrop-blur-md flex flex-col sm:flex-row sm:items-center justify-between gap-2 sm:gap-3 text-xs z-10 transition-colors duration-500 ${
          isParticleView
            ? "bg-black border-slate-800/80 text-slate-200"
            : "bg-white/95 border-slate-200/90 text-slate-700"
        }`}
      >
        <div className="flex items-start sm:items-center gap-2 min-w-0">
          <Sparkles className="w-4 h-4 text-violet-500 shrink-0 mt-0.5 sm:mt-0" />
          <span className="font-medium leading-snug break-words">
            <strong>{currentActivity.concept}: </strong>
            {currentActivity.scientificExplanation[lang] || currentActivity.scientificExplanation.en}
          </span>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            onClick={() => {
              const nextIdx = (currentActivity.number % 5) + 1;
              const nextAct = ACTIVITIES_DATA.find((a) => a.number === nextIdx);
              if (nextAct) handleSelectActivity(nextAct.id);
            }}
            className={`px-3 py-1 rounded-xl font-black text-xs cursor-pointer flex items-center gap-1 transition-all shadow-xs ${
              isParticleView
                ? "bg-cyan-600 hover:bg-cyan-500 text-white"
                : "bg-slate-900 hover:bg-black text-white"
            }`}
          >
            <span>Next Activity</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
};
