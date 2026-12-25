// MixturesExperiment.tsx
// Master Interactive Experiment Controller for Experiment 03: "The Mystery of Mixtures"
// Features 4 complete activities, child-friendly 3D interactions, real-time simulation logic,
// and 5-question quiz with rewards integration.

import React, { useState, useEffect } from "react";
import { LanguageCode } from "../../../types";
import { sounds } from "../../../utils/soundEffects";
import {
  MixtureActivityId,
  MIXTURES_ACTIVITIES,
  MixtureActivityDefinition,
} from "./MixturesDefinitions";
import { MixturesScene3D } from "./MixturesScene3D";
import { MixturesQuiz } from "./MixturesQuiz";
import { MixturesCompletion } from "./MixturesCompletion";
import {
  RotateCcw,
  Sparkles,
  ChevronRight,
  Filter,
  Grid,
  Flame,
  Layers,
  Award,
  CheckCircle2,
  Droplets,
  HelpCircle,
} from "lucide-react";

interface MixturesExperimentProps {
  lang: LanguageCode;
  onComplete?: () => void;
  onStepComplete?: () => void;
}

export const MixturesExperiment: React.FC<MixturesExperimentProps> = ({
  lang,
  onComplete,
  onStepComplete,
}) => {
  // Navigation & Stage
  const [activeActivityId, setActiveActivityId] = useState<MixtureActivityId>("mystery_mix");
  const [stage, setStage] = useState<"experiment" | "quiz" | "completion">("experiment");
  const [quizScore, setQuizScore] = useState(0);

  // Activity 1: Mystery Mix State
  const [hasWater, setHasWater] = useState(false);
  const [hasSand, setHasSand] = useState(false);
  const [hasStones, setHasStones] = useState(false);
  const [isStirring, setIsStirring] = useState(false);

  // Activity 2: Filtration State
  const [hasFilterPaper, setHasFilterPaper] = useState(false);
  const [isPouringFiltration, setIsPouringFiltration] = useState(false);
  const [filtrationProgress, setFiltrationProgress] = useState(0);

  // Activity 3: Sieving State
  const [isSieveLoaded, setIsSieveLoaded] = useState(false);
  const [isShakingSieve, setIsShakingSieve] = useState(false);
  const [sievingProgress, setSievingProgress] = useState(0);

  // Activity 4: Evaporation State
  const [hasSaltSolution, setHasSaltSolution] = useState(false);
  const [isEvaporating, setIsEvaporating] = useState(false);
  const [evaporationProgress, setEvaporationProgress] = useState(0);

  const currentActivity: MixtureActivityDefinition =
    MIXTURES_ACTIVITIES.find((a) => a.id === activeActivityId) || MIXTURES_ACTIVITIES[0];

  const handleSelectActivity = (id: MixtureActivityId) => {
    setActiveActivityId(id);
    sounds.playClick();

    if (id === "mystery_mix") {
      setHasWater(false);
      setHasSand(false);
      setHasStones(false);
      setIsStirring(false);
    } else if (id === "filtration") {
      setHasFilterPaper(false);
      setIsPouringFiltration(false);
      setFiltrationProgress(0);
    } else if (id === "sieving") {
      setIsSieveLoaded(false);
      setIsShakingSieve(false);
      setSievingProgress(0);
    } else if (id === "evaporation") {
      setHasSaltSolution(false);
      setIsEvaporating(false);
      setEvaporationProgress(0);
    }
  };

  // Activity 1 Handlers
  const handleToggleWater = () => {
    setHasWater(true);
    sounds.playPop();
  };

  const handleAddSand = () => {
    setHasSand(true);
    sounds.playPop();
  };

  const handleAddStones = () => {
    setHasStones(true);
    sounds.playPop();
  };

  const handleAddSandAndStones = () => {
    setHasSand(true);
    setHasStones(true);
    sounds.playSuccess();
  };

  const handleToggleStirring = () => {
    setIsStirring(!isStirring);
    sounds.playClick();
  };

  // Activity 2 Handlers (Filtration)
  const handleInsertFilterPaper = () => {
    setHasFilterPaper(true);
    sounds.playPop();
  };

  const handleStartFiltration = () => {
    setIsPouringFiltration(true);
    sounds.playSuccess();
  };

  // Activity 3 Handlers (Sieving)
  const handleLoadSieve = () => {
    setIsSieveLoaded(true);
    sounds.playPop();
  };

  const handleToggleShaking = () => {
    setIsShakingSieve(!isShakingSieve);
    if (!isShakingSieve) sounds.playSuccess();
    else sounds.playClick();
  };

  // Activity 4 Handlers (Evaporation)
  const handlePourSaltSolution = () => {
    setHasSaltSolution(true);
    sounds.playPop();
  };

  const handleToggleEvaporation = () => {
    setIsEvaporating(!isEvaporating);
    if (!isEvaporating) sounds.playSuccess();
    else sounds.playClick();
  };

  // Real-time Physics Simulation Loop
  useEffect(() => {
    const interval = setInterval(() => {
      // 1. Filtration Simulation (Activity 2)
      if (activeActivityId === "filtration") {
        if (isPouringFiltration && hasFilterPaper && filtrationProgress < 1.0) {
          setFiltrationProgress((p) => Math.min(1.0, parseFloat((p + 0.02).toFixed(3))));
        }
      }

      // 2. Sieving Simulation (Activity 3)
      if (activeActivityId === "sieving") {
        if (isShakingSieve && isSieveLoaded && sievingProgress < 1.0) {
          setSievingProgress((p) => Math.min(1.0, parseFloat((p + 0.010).toFixed(3))));
        }
      }

      // 3. Evaporation Simulation (Activity 4)
      if (activeActivityId === "evaporation") {
        if (isEvaporating && hasSaltSolution && evaporationProgress < 1.0) {
          setEvaporationProgress((p) => Math.min(1.0, parseFloat((p + 0.018).toFixed(3))));
        }
      }
    }, 120);

    return () => clearInterval(interval);
  }, [
    activeActivityId,
    isPouringFiltration,
    hasFilterPaper,
    filtrationProgress,
    isShakingSieve,
    isSieveLoaded,
    sievingProgress,
    isEvaporating,
    hasSaltSolution,
    evaporationProgress,
  ]);

  // Quiz View
  if (stage === "quiz") {
    return (
      <MixturesQuiz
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
      <MixturesCompletion
        score={quizScore}
        totalQuestions={5}
        xpEarned={180}
        starsEarned={3}
        lang={lang}
        onPlayAgain={() => {
          handleSelectActivity("mystery_mix");
          setStage("experiment");
        }}
        onReturnToLab={() => {
          if (onComplete) onComplete();
        }}
      />
    );
  }

  return (
    <div className="relative w-full h-auto lg:h-full flex flex-col justify-start lg:justify-between overflow-visible lg:overflow-hidden select-none bg-slate-50 text-slate-800">
      {/* 1. TOP ACTIVITY NAVIGATOR & TELEMETRY BAR */}
      <div className="shrink-0 px-3 py-1.5 bg-white border-b border-slate-200/90 shadow-2xs flex flex-wrap items-center justify-between gap-2 z-10">
        {/* 4 Activity Switcher Pills */}
        <div className="flex items-center gap-1 overflow-x-auto py-0.5 no-scrollbar w-full sm:w-auto sm:flex-1">
          {MIXTURES_ACTIVITIES.map((act) => {
            const isSelected = act.id === activeActivityId;
            return (
              <button
                key={act.id}
                onClick={() => handleSelectActivity(act.id)}
                className={`px-2.5 py-1 rounded-xl text-xs font-black transition-all cursor-pointer flex items-center gap-1.5 shrink-0 ${
                  isSelected
                    ? "bg-slate-900 text-white shadow-xs scale-102"
                    : "bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200"
                }`}
              >
                <span>
                  {act.id === "mystery_mix"
                    ? "🥣"
                    : act.id === "filtration"
                    ? "⚗️"
                    : act.id === "sieving"
                    ? "🕸️"
                    : "🧂"}
                </span>
                <span>Act {act.number}: {act.concept}</span>
              </button>
            );
          })}
        </div>

        {/* Live Method Telemetry & Quiz Trigger */}
        <div className="flex items-center gap-2 shrink-0">
          <div className="flex items-center gap-1 px-2.5 py-1 rounded-xl bg-blue-50 border border-blue-200 text-xs font-black text-blue-800 shadow-2xs">
            <span className="w-2 h-2 rounded-full bg-blue-500 animate-ping" />
            <span>{currentActivity.separationMethod}</span>
          </div>

          <button
            onClick={() => setStage("quiz")}
            className="px-2.5 py-1 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-black shadow-xs cursor-pointer transition-all"
          >
            Quiz ⭐
          </button>
        </div>
      </div>

      {/* 2. 100% UNOBSTRUCTED CENTER 3D WEBGL WORKSPACE WITH CORNER TELEMETRY HUDS */}
      <div className="relative w-full h-[320px] sm:h-[380px] lg:h-[460px] xl:h-[520px] flex items-center justify-center overflow-hidden bg-gradient-to-b from-slate-100 to-slate-200">
        <MixturesScene3D
          activity={activeActivityId}
          hasWater={hasWater}
          hasSand={hasSand}
          hasStones={hasStones}
          isStirring={isStirring}
          hasFilterPaper={hasFilterPaper}
          isPouringFiltration={isPouringFiltration}
          filtrationProgress={filtrationProgress}
          isSieveLoaded={isSieveLoaded}
          isShakingSieve={isShakingSieve}
          sievingProgress={sievingProgress}
          hasSaltSolution={hasSaltSolution}
          isEvaporating={isEvaporating}
          evaporationProgress={evaporationProgress}
        />

        {/* Top-Left Floating State Telemetry HUD (Positioned in empty corner, never blocks equipment) */}
        <div className="absolute top-2.5 left-3 right-3 sm:right-auto z-10 pointer-events-none flex flex-col gap-1 sm:max-w-[45%]">
          <div className="px-2.5 py-1 rounded-xl bg-white/90 backdrop-blur-md border border-slate-200/80 shadow-xs flex items-center gap-1.5 text-[11px] font-black text-slate-800 w-fit max-w-full">
            <span className="w-2 h-2 rounded-full bg-blue-500 animate-pulse shrink-0" />
            <span className="leading-snug break-words">
              {activeActivityId === "mystery_mix"
                ? !hasWater
                  ? "Beaker: Empty (0 ml)"
                  : !hasSand && !hasStones
                  ? "Liquid: 100 ml Pure Water"
                  : !hasSand
                  ? "Contents: Water + 8 River Rocks"
                  : !hasStones
                  ? "Contents: Water + Silica Sand Bed"
                  : isStirring
                  ? "Active Vortex: Sand & Swirling Rocks"
                  : "Physical Mixture: Water + Sand + Rocks"
                : activeActivityId === "filtration"
                ? !hasFilterPaper
                  ? "Apparatus: Glass Funnel (Empty)"
                  : filtrationProgress >= 1
                  ? "Result: Sand Trapped • Filtrate Collected"
                  : isPouringFiltration
                  ? `Filtering: ${Math.round(filtrationProgress * 100)}% (Clear Liquid Drips)`
                  : "Setup: Filter Paper Inserted"
                : activeActivityId === "sieving"
                ? !isSieveLoaded
                  ? "Sieve: 2.0 mm Wire Mesh (Empty)"
                  : sievingProgress >= 1
                  ? "Result: Pebbles on Mesh • Sand in Tray"
                  : isShakingSieve
                  ? `Shaking: ${Math.round(sievingProgress * 100)}% (Sand Showers Down)`
                  : "Loaded: Stones & Sand on Mesh"
                : !hasSaltSolution
                ? "Dish: Borosilicate Glass (Empty)"
                : evaporationProgress >= 1
                ? "Result: Water Evaporated • NaCl Salt Recovered"
                : isEvaporating
                ? `Heating 100°C: Steam Rising (${Math.round(evaporationProgress * 100)}%)`
                : "Dish: Saline Solution (Salt + Water)"}
            </span>
          </div>
        </div>

        {/* Top-Right Scientific Principle HUD Badge (Corner placement, zero overlap) */}
        <div className="absolute top-2.5 right-3 z-10 pointer-events-none hidden sm:flex flex-col gap-1 max-w-[45%]">
          <div className="px-2.5 py-1 rounded-xl bg-white/90 backdrop-blur-md border border-slate-200/80 shadow-xs flex items-center gap-1.5 text-[10.5px] font-bold text-slate-600">
            <span>🔬</span>
            <span className="truncate">
              {activeActivityId === "mystery_mix"
                ? "Insoluble particles retain physical identity"
                : activeActivityId === "filtration"
                ? "Micro-pores retain solids, liquids pass"
                : activeActivityId === "sieving"
                ? "Mesh openings sort by particle size"
                : "Water boiling point: 100°C vaporizes liquid"}
            </span>
          </div>
        </div>
      </div>

      {/* 3. DEDICATED BOTTOM LABORATORY CONTROL & OBSERVATION DOCK (Zero Overlap, Zero Cut-Offs!) */}
      <div className="shrink-0 bg-white border-t border-slate-200/90 shadow-lg px-3 py-1.5 sm:px-4 sm:py-2 flex flex-col gap-1.5 z-10">
        {/* Step Instruction & Concept Line */}
        <div className="flex items-center justify-between gap-2 text-xs">
          <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-2 min-w-0">
            <span className="px-2.5 py-0.5 rounded-lg bg-blue-600 text-white font-black text-[10.5px] uppercase tracking-wider shrink-0 self-start sm:self-auto flex items-center gap-1 shadow-2xs">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-300 animate-pulse" />
              <span>
                {activeActivityId === "mystery_mix"
                  ? !hasWater ? "Step 1 of 3" : !hasSand || !hasStones ? "Step 2 of 3" : "Step 3 of 3"
                  : activeActivityId === "filtration"
                  ? !hasFilterPaper ? "Step 1 of 2" : filtrationProgress < 1.0 ? "Step 2 of 2" : "Completed"
                  : activeActivityId === "sieving"
                  ? !isSieveLoaded ? "Step 1 of 2" : sievingProgress < 1.0 ? "Step 2 of 2" : "Completed"
                  : !hasSaltSolution ? "Step 1 of 2" : evaporationProgress < 1.0 ? "Step 2 of 2" : "Completed"}
              </span>
            </span>
            <span className="font-bold text-slate-800 leading-snug break-words text-[11px] sm:text-xs">
              {activeActivityId === "mystery_mix"
                ? !hasWater
                  ? "Pour 100 ml of pure water into the borosilicate glass beaker."
                  : !hasSand && !hasStones
                  ? "Add silica sand and river rocks to explore an insoluble physical mixture."
                  : !hasSand
                  ? "Add silica sand to see it settle into a sediment bed."
                  : !hasStones
                  ? "Add river rocks to see dense mineral stones rest on the sand bed."
                  : "Stir with the glass rod! Notice sand swirls and stones sink without dissolving."
                : activeActivityId === "filtration"
                ? !hasFilterPaper
                  ? "Place conical filter paper into the laboratory glass funnel."
                  : filtrationProgress < 1.0
                  ? "Pour the sand-water mixture into the funnel to separate them."
                  : "Filtration Complete! Sand trapped on paper, clear water collected in lower beaker."
                : activeActivityId === "sieving"
                ? !isSieveLoaded
                  ? "Pour the mixture of large stones and small sand grains into the wire mesh sieve."
                  : sievingProgress < 1.0
                  ? "Shake the sieve side-to-side! Small sand falls through mesh into the tray."
                  : "Sieving Complete! Sand collected in tray, large pebbles remain trapped above."
                : !hasSaltSolution
                ? "Pour the clear salt-water solution into the glass crystallizing dish."
                : evaporationProgress < 1.0
                ? "Heat dish to 100°C! As water boils away as steam, dissolved salt stays behind."
                : "Evaporation Complete! Water vaporized, cubic salt crystals (NaCl) recovered."}
            </span>
          </div>

          <span className="text-[10.5px] font-medium text-slate-500 italic hidden md:inline shrink-0">
            💡 {activeActivityId === "mystery_mix"
              ? "Insoluble solids never dissolve in water."
              : activeActivityId === "filtration"
              ? "Filter pores catch insoluble particles."
              : activeActivityId === "sieving"
              ? "Separates solids by particle size."
              : "Thermal boiling evaporates liquid."}
          </span>
        </div>

        {/* Action Controls & Navigation Strip */}
        <div className="flex items-center justify-between gap-2 overflow-x-auto py-0.5 no-scrollbar">
          {/* Main Activity Actions */}
          <div className="flex items-center gap-2 shrink-0">
            {/* ACT 1 */}
            {activeActivityId === "mystery_mix" && (
              <>
                {!hasWater ? (
                  <button
                    onClick={handleToggleWater}
                    className="px-3.5 py-1.5 rounded-xl bg-linear-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-black text-xs flex items-center gap-1.5 shadow-xs cursor-pointer animate-pulse"
                  >
                    <Droplets className="w-3.5 h-3.5" />
                    <span>Pour Water (100 ml) 💧</span>
                  </button>
                ) : !hasSand && !hasStones ? (
                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={handleAddSand}
                      className="px-3 py-1.5 rounded-xl bg-linear-to-r from-amber-600 to-amber-700 hover:from-amber-700 hover:to-amber-800 text-white font-black text-xs flex items-center gap-1 shadow-xs cursor-pointer"
                    >
                      <span>🏖️ Add Sand</span>
                    </button>
                    <button
                      onClick={handleAddStones}
                      className="px-3 py-1.5 rounded-xl bg-linear-to-r from-slate-600 to-slate-700 hover:from-slate-700 hover:to-slate-800 text-white font-black text-xs flex items-center gap-1 shadow-xs cursor-pointer"
                    >
                      <span>🪨 Add Rocks</span>
                    </button>
                    <button
                      onClick={handleAddSandAndStones}
                      className="px-3 py-1.5 rounded-xl bg-linear-to-r from-amber-600 to-orange-600 hover:from-amber-700 hover:to-orange-700 text-white font-black text-xs flex items-center gap-1 shadow-xs cursor-pointer animate-bounce"
                    >
                      <span>Add Both ✨</span>
                    </button>
                  </div>
                ) : !hasSand ? (
                  <button
                    onClick={handleAddSand}
                    className="px-3.5 py-1.5 rounded-xl bg-linear-to-r from-amber-600 to-amber-700 hover:from-amber-700 hover:to-amber-800 text-white font-black text-xs flex items-center gap-1.5 shadow-xs cursor-pointer animate-bounce"
                  >
                    <span>🏖️ Add Silica Sand</span>
                  </button>
                ) : !hasStones ? (
                  <button
                    onClick={handleAddStones}
                    className="px-3.5 py-1.5 rounded-xl bg-linear-to-r from-slate-600 to-slate-700 hover:from-slate-700 hover:to-slate-800 text-white font-black text-xs flex items-center gap-1.5 shadow-xs cursor-pointer animate-bounce"
                  >
                    <span>🪨 Add River Rocks</span>
                  </button>
                ) : (
                  <button
                    onClick={handleToggleStirring}
                    className={`px-3.5 py-1.5 rounded-xl text-white font-black text-xs flex items-center gap-1.5 shadow-xs cursor-pointer transition-all ${
                      isStirring
                        ? "bg-indigo-600 hover:bg-indigo-700 shadow-md animate-pulse"
                        : "bg-linear-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700"
                    }`}
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>{isStirring ? "🌀 Stirring (Vortex Active)" : "Stir with Glass Rod 🥄"}</span>
                  </button>
                )}
              </>
            )}

            {/* ACT 2 */}
            {activeActivityId === "filtration" && (
              <>
                {!hasFilterPaper ? (
                  <button
                    onClick={handleInsertFilterPaper}
                    className="px-3.5 py-1.5 rounded-xl bg-linear-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-black text-xs flex items-center gap-1.5 shadow-xs cursor-pointer animate-pulse"
                  >
                    <Filter className="w-3.5 h-3.5" />
                    <span>Insert Filter Paper 📄</span>
                  </button>
                ) : !isPouringFiltration ? (
                  <button
                    onClick={handleStartFiltration}
                    className="px-3.5 py-1.5 rounded-xl bg-linear-to-r from-blue-600 to-cyan-600 hover:from-blue-700 hover:to-cyan-700 text-white font-black text-xs flex items-center gap-1.5 shadow-xs cursor-pointer animate-bounce"
                  >
                    <Droplets className="w-3.5 h-3.5" />
                    <span>Pour Mixture into Funnel ⚗️</span>
                  </button>
                ) : filtrationProgress >= 1.0 ? (
                  <div className="px-3 py-1 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 font-black text-xs flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Filtration Done! Sand on paper, clear water below</span>
                  </div>
                ) : (
                  <div className="flex items-center gap-2 px-3 py-1 rounded-xl bg-blue-50 border border-blue-200 text-xs font-bold text-blue-900">
                    <span>Filtering: {Math.round(filtrationProgress * 100)}%</span>
                    <div className="w-20 h-2 bg-blue-200 rounded-full overflow-hidden">
                      <div className="h-full bg-blue-600 transition-all duration-150 rounded-full" style={{ width: `${filtrationProgress * 100}%` }} />
                    </div>
                  </div>
                )}
              </>
            )}

            {/* ACT 3 */}
            {activeActivityId === "sieving" && (
              <>
                {!isSieveLoaded ? (
                  <button
                    onClick={handleLoadSieve}
                    className="px-3.5 py-1.5 rounded-xl bg-linear-to-r from-amber-600 to-orange-600 hover:from-amber-700 hover:to-orange-700 text-white font-black text-xs flex items-center gap-1.5 shadow-xs cursor-pointer animate-pulse"
                  >
                    <Grid className="w-3.5 h-3.5" />
                    <span>Pour Stones & Sand into Sieve 🪨</span>
                  </button>
                ) : sievingProgress >= 1.0 ? (
                  <div className="px-3 py-1 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 font-black text-xs flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Sieving Done! Sand in tray, stones in sieve</span>
                  </div>
                ) : (
                  <div className="flex items-center gap-2">
                    <button
                      onClick={handleToggleShaking}
                      className={`px-3.5 py-1.5 rounded-xl text-white font-black text-xs flex items-center gap-1.5 shadow-xs cursor-pointer transition-all ${
                        isShakingSieve ? "bg-amber-600 hover:bg-amber-700" : "bg-linear-to-r from-amber-600 to-orange-600 hover:from-amber-700 hover:to-orange-700 animate-bounce"
                      }`}
                    >
                      <Grid className="w-3.5 h-3.5" />
                      <span>{isShakingSieve ? "Shaking Active ↔️" : "Shake Sieve ↔️"}</span>
                    </button>
                    <div className="flex items-center gap-1.5 text-xs font-bold text-amber-900 bg-amber-50 px-2.5 py-1 rounded-xl border border-amber-200">
                      <span>{Math.round(sievingProgress * 100)}%</span>
                      <div className="w-16 h-2 bg-amber-200 rounded-full overflow-hidden">
                        <div className="h-full bg-amber-600 transition-all duration-150 rounded-full" style={{ width: `${sievingProgress * 100}%` }} />
                      </div>
                    </div>
                  </div>
                )}
              </>
            )}

            {/* ACT 4 */}
            {activeActivityId === "evaporation" && (
              <>
                {!hasSaltSolution ? (
                  <button
                    onClick={handlePourSaltSolution}
                    className="px-3.5 py-1.5 rounded-xl bg-linear-to-r from-blue-600 to-cyan-600 hover:from-blue-700 hover:to-cyan-700 text-white font-black text-xs flex items-center gap-1.5 shadow-xs cursor-pointer animate-pulse"
                  >
                    <Droplets className="w-3.5 h-3.5" />
                    <span>Pour Salt Water into Dish 🥣</span>
                  </button>
                ) : evaporationProgress >= 1.0 ? (
                  <div className="px-3 py-1 rounded-xl bg-amber-50 border border-amber-300 text-amber-900 font-black text-xs flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-amber-600" />
                    <span>All Water Evaporated! Salt Crystals Recovered ✨</span>
                  </div>
                ) : (
                  <div className="flex items-center gap-2">
                    <button
                      onClick={handleToggleEvaporation}
                      className={`px-3.5 py-1.5 rounded-xl text-white font-black text-xs flex items-center gap-1.5 shadow-xs cursor-pointer transition-all ${
                        isEvaporating ? "bg-orange-600 hover:bg-orange-700" : "bg-linear-to-r from-orange-600 to-red-600 hover:from-orange-700 hover:to-red-700 animate-bounce"
                      }`}
                    >
                      <Flame className="w-3.5 h-3.5" />
                      <span>{isEvaporating ? "Boiling at 100°C 🔥" : "Turn On Hot Plate (100°C) 🔥"}</span>
                    </button>
                    <div className="flex items-center gap-1.5 text-xs font-bold text-orange-900 bg-orange-50 px-2.5 py-1 rounded-xl border border-orange-200">
                      <span>{Math.round(evaporationProgress * 100)}%</span>
                      <div className="w-16 h-2 bg-orange-200 rounded-full overflow-hidden">
                        <div className="h-full bg-orange-600 transition-all duration-150 rounded-full" style={{ width: `${evaporationProgress * 100}%` }} />
                      </div>
                    </div>
                  </div>
                )}
              </>
            )}
          </div>

          {/* Navigation Controls: Reset & Next Activity */}
          <div className="flex items-center gap-1.5 shrink-0 ml-auto">
            <button
              onClick={() => handleSelectActivity(activeActivityId)}
              className="p-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs cursor-pointer border border-slate-200 transition-all hover:scale-105 active:scale-95"
              title="Reset Station"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>

            <button
              onClick={() => {
                const nextIdx = (currentActivity.number % MIXTURES_ACTIVITIES.length) + 1;
                const nextAct = MIXTURES_ACTIVITIES.find((a) => a.number === nextIdx);
                if (nextAct) handleSelectActivity(nextAct.id);
              }}
              className="px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-black text-white font-black text-xs cursor-pointer flex items-center gap-1 shadow-xs hover:scale-102 active:scale-98 transition-all"
            >
              <span>Next</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
