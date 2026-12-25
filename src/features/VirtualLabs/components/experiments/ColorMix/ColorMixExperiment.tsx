import React, { useState } from "react";
import { LanguageCode } from "../../../types";
import { sounds } from "../../../utils/soundEffects";
import {
  PaletteColor,
  PALETTE_43,
  blendColors,
  BeakerCapacity,
  BEAKER_CAPACITY_OPTIONS,
  ML_PER_POUR,
} from "./ColorDefinitions";
import { ColorMixScene3D } from "./ColorMixScene3D";
import { ColorMixIntro } from "./ColorMixIntro";
import { ColorMixQuiz } from "./ColorMixQuiz";
import { ColorMixCompletion } from "./ColorMixCompletion";
import {
  Sparkles,
  Droplets,
  RotateCcw,
  CheckCircle2,
  HelpCircle,
  Undo2,
  AlertTriangle,
  X,
  Gauge,
  ArrowUpRight,
} from "lucide-react";

interface ColorMixExperimentProps {
  lang: LanguageCode;
  onComplete?: () => void;
  onStepComplete?: () => void;
}

export const ColorMixExperiment: React.FC<ColorMixExperimentProps> = ({
  lang,
  onComplete,
  onStepComplete,
}) => {
  // Stage management: default directly to interactive experiment
  const [stage, setStage] = useState<"intro" | "experiment" | "quiz" | "completion">("experiment");

  // Selected beaker capacity in ml (50, 100, 250, 500, or "infinity")
  const [capacity, setCapacity] = useState<BeakerCapacity>(100);

  // Selected color for direct click / pour
  const [selectedColor, setSelectedColor] = useState<PaletteColor | null>(null);

  // List of added drops in beaker (each drop is exactly 10 ml)
  const [beakerColors, setBeakerColors] = useState<PaletteColor[]>([]);

  // Pouring animation state
  const [isPouring, setIsPouring] = useState<boolean>(false);
  const [pouringColor, setPouringColor] = useState<PaletteColor | null>(null);

  // Dragging state for UI visual feedback
  const [isDragging, setIsDragging] = useState<boolean>(false);

  // Quiz score
  const [quizScore, setQuizScore] = useState<number>(0);

  // Volumetric calculations
  const currentVolume = beakerColors.length * ML_PER_POUR;
  const isFull = capacity !== "infinity" && currentVolume >= capacity;
  const capacityDisplay = capacity === "infinity" ? "∞ Unlimited" : `${capacity} ml`;
  const fillPercentage =
    capacity === "infinity"
      ? Math.min(100, (currentVolume / 500) * 100)
      : Math.min(100, Math.round((currentVolume / capacity) * 100));

  // Current blended mixture
  const mixResult = blendColors(beakerColors);

  // Target mixture when pouring
  const targetMixResult = pouringColor
    ? blendColors([...beakerColors, pouringColor])
    : mixResult;

  // Aggregate identical colors in formula to prevent sprawling repetitive chains
  const aggregatedFormula = React.useMemo(() => {
    const map = new Map<string, { color: PaletteColor; count: number; volume: number }>();
    beakerColors.forEach((c) => {
      const existing = map.get(c.id);
      if (existing) {
        existing.count += 1;
        existing.volume += ML_PER_POUR;
      } else {
        map.set(c.id, { color: c, count: 1, volume: ML_PER_POUR });
      }
    });
    return Array.from(map.values());
  }, [beakerColors]);

  // Upgrade to next larger beaker capacity
  const handleUpgradeCapacity = () => {
    if (capacity === 50) setCapacity(100);
    else if (capacity === 100) setCapacity(250);
    else if (capacity === 250) setCapacity(500);
    else if (capacity === 500) setCapacity("infinity");
    sounds.playPop();
  };

  // Change beaker capacity
  const handleSelectCapacity = (newCap: BeakerCapacity) => {
    setCapacity(newCap);
    sounds.playClick();
  };

  // Trigger pouring for a specific color (10 ml per pour)
  const handlePourColor = (color: PaletteColor) => {
    if (isPouring) return;

    // Check if Beaker is already full
    if (capacity !== "infinity" && currentVolume >= capacity) {
      sounds.playWarning();
      return;
    }

    setPouringColor(color);
    setIsPouring(true);
    setSelectedColor(color);
  };

  // Called when 3D dropper pouring sequence completes
  const handlePourFinish = () => {
    if (pouringColor) {
      const nextCount = beakerColors.length + 1;
      const nextVolume = nextCount * ML_PER_POUR;
      setBeakerColors((prev) => [...prev, pouringColor]);

      // If this pour filled the beaker, play alert sound
      if (capacity !== "infinity" && nextVolume >= capacity) {
        sounds.playWarning();
      } else {
        sounds.playSuccess();
      }

      if (onStepComplete) onStepComplete();
    }
    setIsPouring(false);
    setPouringColor(null);
  };

  // Clear beaker (Empty Beaker)
  const handleResetBeaker = () => {
    setBeakerColors([]);
    setSelectedColor(null);
    sounds.playPop();
  };

  // Undo last color drop
  const handleUndoDrop = () => {
    setBeakerColors((prev) => prev.slice(0, prev.length - 1));
    sounds.playPop();
  };

  // Full experiment reset (Play Again)
  const handleFullReset = () => {
    setBeakerColors([]);
    setSelectedColor(null);
    setStage("experiment");
  };

  // Drag start handler for swatches
  const handleDragStart = (e: React.DragEvent, color: PaletteColor) => {
    if (isFull) {
      e.preventDefault();
      sounds.playWarning();
      return;
    }
    e.dataTransfer.setData("application/json", JSON.stringify(color));
    e.dataTransfer.effectAllowed = "copy";
    setIsDragging(true);
    setSelectedColor(color);
    sounds.playClick();
  };

  const handleDragEnd = () => {
    setIsDragging(false);
  };

  // 1. Introduction Screen View
  if (stage === "intro") {
    return <ColorMixIntro lang={lang} onStart={() => setStage("experiment")} />;
  }

  // 2. Knowledge Quiz Modal View
  if (stage === "quiz") {
    return (
      <ColorMixQuiz
        lang={lang}
        onComplete={(finalScore) => {
          setQuizScore(finalScore);
          setStage("completion");
          if (onComplete) onComplete();
        }}
        onClose={() => setStage("experiment")}
      />
    );
  }

  // 3. Completion Celebration View
  if (stage === "completion") {
    return (
      <ColorMixCompletion
        score={quizScore}
        totalQuestions={5}
        xpEarned={100}
        starsEarned={3}
        lang={lang}
        onPlayAgain={handleFullReset}
        onReturnToLab={() => {
          if (onComplete) onComplete();
        }}
      />
    );
  }

  // 4. Main 3D Experiment Workspace View (Zero Overlaps, Clean Side Panel & Unobstructed 3D Beaker)
  return (
    <div className="relative w-full h-full flex flex-col md:flex-row overflow-hidden bg-slate-50">
      {/* LEFT SIDE PANEL: Clean, non-overlapping controls for Beaker Size & Color Palette */}
      <div className="w-full md:w-84 lg:w-96 shrink-0 bg-white border-b md:border-b-0 md:border-r border-slate-200 p-3 sm:p-3.5 flex flex-col justify-between gap-2.5 z-10 shadow-xs max-h-[48vh] md:max-h-full overflow-y-auto">
        <div className="flex flex-col gap-2.5">
          {/* Header Title: Clean "Color Palette" */}
          <div className="flex items-center justify-between pb-2 border-b border-slate-100">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-xl bg-violet-100 text-violet-700 flex items-center justify-center font-black text-sm">
                🎨
              </div>
              <div>
                <h2 className="text-xs sm:text-sm font-black text-slate-900 leading-tight">
                  Color Palette & Distilled Water
                </h2>
                <span className="text-[10px] font-bold text-slate-500">
                  44 Pure Reagents • 10 ml per pour
                </span>
              </div>
            </div>

            {/* Dosage Badge */}
            <span className="px-2 py-0.5 rounded-full bg-violet-50 border border-violet-200 text-violet-700 text-[10px] font-black shrink-0">
              10 ml / Pour 💧
            </span>
          </div>

          {/* BEAKER CAPACITY OPTIONS (50ml, 100ml, 250ml, 500ml, Infinity) */}
          <div className="p-2.5 rounded-2xl bg-slate-50 border border-slate-200 shadow-2xs flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5">
                <Gauge className="w-3.5 h-3.5 text-violet-600 shrink-0" />
                <span className="text-[10.5px] font-black uppercase tracking-wider text-slate-700">
                  Beaker Size (ml)
                </span>
              </div>
              <span className="text-[10.5px] font-bold text-slate-500">
                Size: <strong className="text-violet-700">{capacityDisplay}</strong>
              </span>
            </div>

            {/* Capacity Option Pills */}
            <div className="grid grid-cols-5 gap-1">
              {BEAKER_CAPACITY_OPTIONS.map((opt) => {
                const isSelected = capacity === opt.value;
                return (
                  <button
                    key={opt.value}
                    onClick={() => handleSelectCapacity(opt.value)}
                    className={`py-1.5 px-0.5 rounded-xl text-center text-[10.5px] font-black transition-all cursor-pointer border ${
                      isSelected
                        ? "bg-violet-600 text-white border-violet-700 shadow-xs scale-102"
                        : "bg-white hover:bg-slate-100 text-slate-700 border-slate-200"
                    }`}
                    title={opt.description}
                  >
                    <span>{opt.label}</span>
                  </button>
                );
              })}
            </div>

            {/* Live Volume Progress Bar */}
            <div className="flex flex-col gap-1 pt-0.5">
              <div className="flex items-center justify-between text-[10px] font-bold">
                <span className="text-slate-600">
                  Volume: <strong className="text-slate-900">{currentVolume} ml</strong> / {capacityDisplay}
                </span>
                <span className={isFull ? "text-rose-600 font-black" : "text-violet-700 font-black"}>
                  {isFull ? "🛑 BEAKER IS FULL" : `${fillPercentage}% Full`}
                </span>
              </div>

              {/* Progress Bar Track */}
              <div className="w-full h-2 rounded-full bg-slate-200 overflow-hidden relative">
                <div
                  className={`h-full transition-all duration-300 rounded-full ${
                    isFull ? "bg-rose-500" : "bg-violet-600"
                  }`}
                  style={{
                    width: `${fillPercentage}%`,
                    backgroundColor: isFull ? undefined : mixResult.hex,
                  }}
                />
              </div>
            </div>

            {/* Beaker Full Alert Notice (In Side Panel) */}
            {isFull && (
              <div className="p-2 rounded-xl bg-rose-50 border border-rose-200 flex flex-col gap-1 text-rose-800 text-[10.5px] leading-tight">
                <div className="flex items-center gap-1.5 font-black text-rose-700">
                  <AlertTriangle className="w-3.5 h-3.5 shrink-0 text-rose-600" />
                  <span>The Beaker is Full! ({capacity} ml reached)</span>
                </div>
                <p className="text-[10px] text-rose-600 font-medium">
                  Empty beaker or select a larger size (e.g. 250ml or Infinity) to pour more color!
                </p>
                <div className="flex items-center gap-1.5 pt-1">
                  <button
                    onClick={handleResetBeaker}
                    className="flex-1 py-1 px-2 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-[10px] font-black cursor-pointer shadow-2xs"
                  >
                    Empty Beaker 🧽
                  </button>
                  {capacity !== "infinity" && (
                    <button
                      onClick={handleUpgradeCapacity}
                      className="flex-1 py-1 px-2 rounded-lg bg-white hover:bg-slate-100 text-rose-800 border border-rose-300 text-[10px] font-black cursor-pointer flex items-center justify-center gap-1"
                    >
                      <span>Upgrade Size</span>
                      <ArrowUpRight className="w-3 h-3" />
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* 44 Reagents Swatches Grid with Dedicated Scroll Window */}
          <div className="flex flex-col gap-1">
            <div className="flex items-center justify-between px-1">
              <span className="text-[10px] font-black uppercase text-slate-400">
                Choose Color or Water (+10 ml)
              </span>
              {isFull ? (
                <span className="text-[10px] font-black text-rose-600">
                  Beaker full – select larger size!
                </span>
              ) : (
                <span className="text-[10px] font-bold text-slate-500">
                  Tap or Drag
                </span>
              )}
            </div>

            <div className="max-h-[165px] sm:max-h-[185px] overflow-y-auto pr-1 p-1.5 bg-slate-50/80 rounded-2xl border border-slate-200 shadow-inner">
              <div className="grid grid-cols-5 sm:grid-cols-6 md:grid-cols-5 lg:grid-cols-6 gap-1.5">
                {PALETTE_43.map((color) => {
                  const isSelected = selectedColor?.id === color.id;
                  const isLightColor =
                    color.id === "white" ||
                    color.id === "ivory" ||
                    color.id === "azure" ||
                    color.id === "misty" ||
                    color.id === "distilled_water";

                  return (
                    <div
                      key={color.id}
                      draggable={!isFull}
                      onDragStart={(e) => handleDragStart(e, color)}
                      onDragEnd={handleDragEnd}
                      onClick={() => handlePourColor(color)}
                      className="flex flex-col items-center justify-center p-0.5 cursor-grab active:cursor-grabbing select-none"
                      title={`Pour 10 ml of ${color.name.en} into Beaker`}
                    >
                      {/* Clean Color Swatch - Zoom out slightly when selected (no circle highlight or checkmark) */}
                      <div
                        className={`w-7 h-7 sm:w-8 sm:h-8 rounded-full transition-transform duration-150 flex items-center justify-center relative ${
                          isLightColor ? "border border-slate-300" : ""
                        } ${
                          isSelected
                            ? "scale-88 shadow-inner"
                            : "hover:scale-95 shadow-2xs"
                        }`}
                        style={{ backgroundColor: color.hex }}
                      >
                        {color.id === "distilled_water" && (
                          <span className="text-[9px] leading-none select-none">💧</span>
                        )}
                      </div>
                      {/* Color Label */}
                      <span
                        className={`text-[8px] font-bold tracking-tight uppercase truncate max-w-full mt-0.5 text-center leading-tight transition-colors ${
                          isSelected ? "text-violet-700 font-black" : "text-slate-600"
                        }`}
                      >
                        {color.name[lang] || color.name.en}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Direct Pour Action Button */}
          {selectedColor ? (
            <div className="flex items-center gap-2">
              <button
                onClick={() => handlePourColor(selectedColor)}
                disabled={isPouring}
                className={`flex-1 py-2.5 px-3 rounded-xl font-black text-xs shadow-md transition-all flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50 ${
                  isFull
                    ? "bg-rose-600 hover:bg-rose-700 text-white"
                    : "bg-linear-to-r from-violet-600 to-indigo-600 hover:from-violet-700 hover:to-indigo-700 text-white"
                }`}
              >
                <Droplets className="w-4 h-4" />
                <span>
                  {isFull
                    ? `Beaker is Full (${capacity} ml reached) 🛑`
                    : `Pour 10 ml of ${selectedColor.name.en.toUpperCase()} 💧`}
                </span>
              </button>
            </div>
          ) : (
            <div className="py-2 px-3 rounded-xl bg-slate-100 border border-slate-200 text-center">
              <span className="text-[11px] font-bold text-slate-600">
                ✨ Tap or Drag any color to pour 10 ml into the Beaker
              </span>
            </div>
          )}

          {/* Current Beaker Mixture Status */}
          <div className="p-2.5 rounded-xl bg-white border border-slate-200 flex items-center gap-3 shadow-2xs">
            <div
              className="w-9 h-9 rounded-full border border-slate-200 shadow-inner shrink-0 flex items-center justify-center text-xs font-bold"
              style={{
                backgroundColor: beakerColors.length === 0 ? "#f8fafc" : mixResult.hex,
                color: beakerColors.length === 0 ? "#94a3b8" : "#ffffff",
              }}
            >
              {beakerColors.length === 0 ? "🧽" : ""}
            </div>
            <div className="min-w-0">
              <span className="text-[9px] uppercase font-black tracking-wider text-slate-400 block">
                Beaker Mixture
              </span>
              <span className="text-xs font-black text-slate-900 truncate block">
                {mixResult.name}
              </span>
              <span className="text-[10px] font-semibold text-slate-600">
                {beakerColors.length === 0
                  ? "Empty Beaker (Ready to pour colors)"
                  : `${currentVolume} ml (${beakerColors.length} pours × 10 ml)`}
              </span>
            </div>
          </div>
        </div>

        {/* Bottom Control Actions (Undo, Empty Beaker, Quiz) */}
        <div className="flex items-center gap-2 pt-2 border-t border-slate-200">
          <button
            onClick={handleUndoDrop}
            disabled={beakerColors.length === 0}
            className="py-1.5 px-2.5 rounded-xl bg-white hover:bg-slate-100 disabled:opacity-40 text-slate-700 font-bold text-xs flex items-center justify-center gap-1 transition-all cursor-pointer border border-slate-200"
            title="Undo last 10 ml drop"
          >
            <Undo2 className="w-3.5 h-3.5" />
            <span>Undo</span>
          </button>

          <button
            onClick={handleResetBeaker}
            disabled={beakerColors.length === 0}
            className="flex-1 py-1.5 px-3 rounded-xl bg-slate-900 hover:bg-black disabled:opacity-40 text-white font-bold text-xs flex items-center justify-center gap-1.5 transition-all cursor-pointer shadow-xs"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Empty Beaker 🧽</span>
          </button>

          <button
            onClick={() => setStage("quiz")}
            className="py-1.5 px-3 rounded-xl bg-violet-600 hover:bg-violet-700 text-white font-black text-xs flex items-center justify-center gap-1 shadow-xs transition-all cursor-pointer"
          >
            <HelpCircle className="w-3.5 h-3.5" />
            <span>Quiz</span>
          </button>
        </div>
      </div>

      {/* RIGHT MAIN AREA: Clean 3D Beaker Workspace (No Overlaps) */}
      <div className="flex-1 min-w-0 flex flex-col justify-between overflow-hidden relative">
        {/* Top Information Bar: Fixed in flow above 3D canvas (Never covers 3D scene) */}
        {isFull ? (
          <div className="shrink-0 px-4 py-2.5 bg-rose-50 border-b border-rose-200 flex items-center justify-between gap-3 text-xs font-bold text-rose-800">
            <div className="flex items-center gap-2 min-w-0">
              <span className="text-base">🛑</span>
              <span className="truncate">
                <strong>Beaker is Full!</strong> Reached {capacity} ml maximum capacity.
              </span>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                onClick={handleResetBeaker}
                className="px-2.5 py-1 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-[11px] font-black cursor-pointer shadow-2xs"
              >
                Empty Beaker 🧽
              </button>
              {capacity !== "infinity" && (
                <button
                  onClick={handleUpgradeCapacity}
                  className="px-2.5 py-1 rounded-lg bg-white hover:bg-slate-100 text-rose-800 border border-rose-300 text-[11px] font-black cursor-pointer flex items-center gap-1"
                >
                  <span>Select Larger Size</span>
                  <ArrowUpRight className="w-3 h-3" />
                </button>
              )}
            </div>
          </div>
        ) : (
          <div className="shrink-0 px-4 py-2 bg-slate-50/90 border-b border-slate-200/80 flex items-center justify-between gap-3 text-xs font-semibold text-slate-700">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-violet-600" />
              <span>
                <strong>3D Borosilicate Beaker</strong> ({capacityDisplay}) • Black Side Scale
              </span>
            </div>
            <div className="text-[11px] font-bold text-slate-500">
              Volume: <strong className="text-slate-800">{currentVolume} ml</strong> / {capacityDisplay}
            </div>
          </div>
        )}

        {/* Drag Over Overlay Prompt (Active only while user drags) */}
        {isDragging && !isFull && (
          <div className="absolute inset-0 bg-violet-500/10 border-4 border-dashed border-violet-500 z-20 pointer-events-none flex items-center justify-center">
            <div className="px-5 py-2.5 rounded-2xl bg-violet-600 text-white font-black text-sm shadow-xl flex items-center gap-2 animate-bounce">
              <Droplets className="w-5 h-5" />
              <span>Drop 10 ml color here into Beaker!</span>
            </div>
          </div>
        )}

        {/* 3D WebGL Workbench Canvas (Completely unobstructed, no overlapping cards) */}
        <div className="relative w-full h-[300px] sm:h-[360px] lg:h-auto lg:flex-1 lg:min-h-[340px] flex items-center justify-center overflow-hidden">
          <ColorMixScene3D
            fillCount={beakerColors.length}
            capacity={capacity}
            isFull={isFull}
            currentThreeColor={mixResult.threeColor}
            targetThreeColor={targetMixResult.threeColor}
            isPouring={isPouring}
            pouringColor={pouringColor}
            onPourFinish={handlePourFinish}
            onReset={handleResetBeaker}
            onBeakerDrop={handlePourColor}
            onCapacityChange={handleSelectCapacity}
          />
        </div>

        {/* Bottom Color Recipe History Trail - Single horizontal row, never wraps vertically or overlaps */}
        <div className="shrink-0 px-3 py-2 sm:px-4 sm:py-2.5 bg-white/95 border-t border-slate-200/90 backdrop-blur-md flex items-center justify-between gap-3 overflow-x-auto z-10">
          <div className="flex items-center gap-2 min-w-0 shrink-0">
            <span className="text-[10px] sm:text-[11px] font-black text-slate-500 uppercase tracking-wider shrink-0 flex items-center gap-1">
              <span>Formula</span>
              <span className="px-1.5 py-0.5 rounded-full bg-slate-100 text-slate-700 text-[10px] font-bold">
                {currentVolume} ml
              </span>
              :
            </span>

            {beakerColors.length === 0 ? (
              <span className="text-xs text-slate-400 font-medium italic truncate">
                Empty beaker. Click or drag colors from the palette to start mixing!
              </span>
            ) : (
              <div className="flex items-center gap-1.5 flex-nowrap shrink-0">
                {aggregatedFormula.map((item, idx) => (
                  <div key={item.color.id} className="flex items-center gap-1.5 shrink-0">
                    <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-slate-100 border border-slate-200 text-xs font-bold text-slate-800 shadow-2xs">
                      <span
                        className="w-3 h-3 rounded-full border border-black/15 shrink-0"
                        style={{ backgroundColor: item.color.hex }}
                      />
                      <span className="font-extrabold">{item.color.name.en}</span>
                      <span className="px-1.5 py-0.2 rounded-md bg-white border border-slate-200 text-[10px] font-black text-slate-600">
                        {item.volume} ml
                      </span>
                    </div>

                    {idx < aggregatedFormula.length - 1 && (
                      <span className="text-slate-400 font-black text-xs shrink-0">+</span>
                    )}
                  </div>
                ))}

                <span className="text-slate-400 font-black text-xs shrink-0">=</span>

                <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-violet-50 border border-violet-200 text-xs font-black text-violet-800 shadow-2xs shrink-0">
                  <span
                    className="w-3 h-3 rounded-full border border-black/15 shrink-0"
                    style={{ backgroundColor: mixResult.hex }}
                  />
                  <span>{mixResult.name}</span>
                </div>
              </div>
            )}
          </div>

          {beakerColors.length > 0 && (
            <div className="flex items-center gap-1 shrink-0 ml-auto pl-2 border-l border-slate-200">
              <button
                onClick={handleResetBeaker}
                className="px-2 py-1 rounded-lg hover:bg-slate-100 text-slate-600 text-[11px] font-bold cursor-pointer transition-colors"
                title="Empty beaker"
              >
                Clear
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};