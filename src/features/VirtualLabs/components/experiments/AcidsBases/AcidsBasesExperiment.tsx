// AcidsBasesExperiment.tsx
// Studio-Grade Interactive Virtual Laboratory for "Acids, Bases & pH Rainbow"
// Features:
// - Live visual 1–14 pH Rainbow Spectrum bar with animated pH pointer
// - Dual testing tools: Universal Indicator Dropper Pipette & pH Litmus Paper Strip
// - Visual H+ vs OH- Ion Balance meter so students intuitively understand acidity vs alkalinity
// - Click any 3D test tube or bottom substance pill, or run "Build Full Rainbow" auto-sequence

import React, { useState, useEffect, useRef } from "react";
import { LanguageCode } from "../../../types";
import { sounds } from "../../../utils/soundEffects";
import {
  PH_SUBSTANCES,
  PH_SCALE_SEGMENTS,
  TestToolMode,
} from "./AcidsBasesDefinitions";
import { AcidsBasesScene3D, RackCameraView } from "./AcidsBasesScene3D";
import {
  Droplets,
  FileText,
  RotateCcw,
  Sparkles,
  CheckCircle2,
  Eye,
  ZoomIn,
  FlaskConical,
} from "lucide-react";

interface AcidsBasesExperimentProps {
  lang: LanguageCode;
  onComplete?: () => void;
  onStepComplete?: () => void;
}

export const AcidsBasesExperiment: React.FC<AcidsBasesExperimentProps> = ({
  onComplete,
  onStepComplete,
}) => {
  const [testedIds, setTestedIds] = useState<string[]>([]);
  const [selectedIndex, setSelectedIndex] = useState<number>(0);
  const [activeTestIndex, setActiveTestIndex] = useState<number | null>(null);
  const [activeTestTool, setActiveTestTool] = useState<TestToolMode>("dropper");
  const [testTriggerSeq, setTestTriggerSeq] = useState<number>(0);
  const [isAnimatingTest, setIsAnimatingTest] = useState<boolean>(false);
  const [isAutoRainbow, setIsAutoRainbow] = useState<boolean>(false);
  const [cameraView, setCameraView] = useState<RackCameraView>("rack");
  const [hasCompletedOnce, setHasCompletedOnce] = useState<boolean>(false);

  const testTimerRef = useRef<number | null>(null);
  const autoTimersRef = useRef<number[]>([]);

  const clearAllTimers = () => {
    if (testTimerRef.current) {
      window.clearTimeout(testTimerRef.current);
      testTimerRef.current = null;
    }
    autoTimersRef.current.forEach((id) => window.clearTimeout(id));
    autoTimersRef.current = [];
  };

  useEffect(() => {
    return () => clearAllTimers();
  }, []);

  const selectedSubstance = PH_SUBSTANCES[selectedIndex] || PH_SUBSTANCES[0];
  const isSelectedTested = testedIds.includes(selectedSubstance.id);

  // Trigger realistic 3D dropper or pH strip animation on a specific test tube
  const runTubeTest = (idx: number, toolOverride?: TestToolMode) => {
    const sub = PH_SUBSTANCES[idx];
    if (!sub) return;

    const tool = toolOverride ?? activeTestTool;
    setSelectedIndex(idx);
    setActiveTestIndex(idx);
    setActiveTestTool(tool);
    setIsAnimatingTest(true);
    setTestTriggerSeq((seq) => seq + 1);
    sounds.playPop();

    if (testTimerRef.current) window.clearTimeout(testTimerRef.current);

    // Reveal substance's pH & color right as indicator drops splash / strip dips (~680ms)
    testTimerRef.current = window.setTimeout(() => {
      sounds.playBubbles();
      setTestedIds((prev) => {
        if (prev.includes(sub.id)) return prev;
        const next = [...prev, sub.id];
        if (onStepComplete) onStepComplete();
        if (next.length >= 3 && !hasCompletedOnce) {
          setHasCompletedOnce(true);
          sounds.playSuccess();
          if (onComplete) onComplete();
        }
        return next;
      });

      const doneTimer = window.setTimeout(() => {
        setIsAnimatingTest(false);
      }, 780);
      autoTimersRef.current.push(doneTimer);
    }, 680);
  };

  const handleSelectTube = (idx: number) => {
    if (isAutoRainbow) return;
    runTubeTest(idx);
  };

  // Auto-test remaining untested tubes sequentially to build the complete 7-tube pH Rainbow!
  const handleBuildFullRainbow = () => {
    if (isAutoRainbow) return;
    clearAllTimers();
    setCameraView("rack");

    const remainingIndices = PH_SUBSTANCES.map((s, idx) => ({ s, idx }))
      .filter(({ s }) => !testedIds.includes(s.id))
      .map(({ idx }) => idx);

    const queue = remainingIndices.length > 0 ? remainingIndices : PH_SUBSTANCES.map((_, i) => i);
    if (remainingIndices.length === 0) {
      setTestedIds([]);
    }

    setIsAutoRainbow(true);

    queue.forEach((tubeIdx, stepPos) => {
      const tId = window.setTimeout(() => {
        runTubeTest(tubeIdx, activeTestTool);
      }, stepPos * 1650);
      autoTimersRef.current.push(tId);
    });

    const finishId = window.setTimeout(() => {
      setIsAutoRainbow(false);
      sounds.playSuccess();
    }, queue.length * 1650 + 600);
    autoTimersRef.current.push(finishId);
  };

  const handleReset = () => {
    clearAllTimers();
    sounds.playClick();
    setTestedIds([]);
    setSelectedIndex(0);
    setActiveTestIndex(null);
    setIsAnimatingTest(false);
    setIsAutoRainbow(false);
    setCameraView("rack");
  };

  const testedCount = testedIds.length;
  const allTested = testedCount === PH_SUBSTANCES.length;

  return (
    <div className="relative w-full h-auto lg:h-full flex flex-col justify-start lg:justify-between overflow-visible lg:overflow-hidden select-none bg-slate-50 text-slate-800">
      {/* 1. TOP INTERACTIVE 1–14 pH RAINBOW SPECTRUM & TESTING TOOL BAR */}
      <div className="shrink-0 px-3 py-1.5 bg-white border-b border-slate-200/90 shadow-2xs flex flex-wrap items-center justify-between gap-2 z-10">
        {/* Visual pH 1–14 Rainbow Legend with Active Pointer */}
        <div className="flex items-center gap-2 min-w-0 flex-1">
          <div className="hidden lg:flex flex-col leading-tight shrink-0">
            <span className="text-[10px] font-black uppercase tracking-wider text-slate-500">
              pH Rainbow Scale
            </span>
            <span className="text-[10px] font-bold text-slate-400">
              Acid (1–6) • Neutral (7) • Base (8–14)
            </span>
          </div>

          <div className="flex items-center gap-0.5 flex-1 max-w-md bg-slate-100 p-1 rounded-xl border border-slate-200">
            {PH_SCALE_SEGMENTS.map((seg) => {
              const isActivePh =
                isSelectedTested && Math.round(selectedSubstance.ph) === seg.ph;
              return (
                <div
                  key={seg.ph}
                  className={`flex-1 h-5 rounded-md flex items-center justify-center text-[9.5px] font-black text-white transition-all duration-300 ${
                    isActivePh
                      ? "scale-125 ring-2 ring-slate-900 shadow-md z-10"
                      : "opacity-85"
                  }`}
                  style={{ backgroundColor: seg.color }}
                  title={`pH ${seg.ph}`}
                >
                  {seg.ph}
                </div>
              );
            })}
          </div>
        </div>

        {/* Testing Tool Switcher (Dropper vs pH Paper Strip) + Tested Progress */}
        <div className="flex flex-wrap items-center justify-between sm:justify-end gap-1.5 w-full sm:w-auto">
          <div className="flex items-center bg-slate-100 p-0.5 rounded-xl border border-slate-200 text-[10.5px] sm:text-[11px] font-black">
            <button
              onClick={() => {
                sounds.playClick();
                setActiveTestTool("dropper");
              }}
              className={`px-2 sm:px-2.5 py-1 rounded-lg flex items-center gap-1 cursor-pointer transition-all whitespace-nowrap ${
                activeTestTool === "dropper"
                  ? "bg-emerald-600 text-white shadow-2xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <Droplets className="w-3 h-3 shrink-0" />
              <span>Indicator Dropper</span>
            </button>
            <button
              onClick={() => {
                sounds.playClick();
                setActiveTestTool("strip");
              }}
              className={`px-2 sm:px-2.5 py-1 rounded-lg flex items-center gap-1 cursor-pointer transition-all whitespace-nowrap ${
                activeTestTool === "strip"
                  ? "bg-amber-500 text-white shadow-2xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <FileText className="w-3 h-3 shrink-0" />
              <span>pH Paper Strip</span>
            </button>
          </div>

          <div
            className={`px-2 sm:px-2.5 py-1 rounded-xl border text-[10.5px] sm:text-[11px] font-black flex items-center gap-1 whitespace-nowrap ${
              allTested
                ? "bg-emerald-50 border-emerald-300 text-emerald-700"
                : "bg-blue-50 border-blue-200 text-blue-700"
            }`}
          >
            <FlaskConical className="w-3.5 h-3.5 shrink-0" />
            <span>
              {testedCount}/{PH_SUBSTANCES.length} Tested
            </span>
          </div>
        </div>
      </div>

      {/* 2. UNOBSTRUCTED 3D LABORATORY TEST TUBE RACK STAGE */}
      <div className="relative w-full h-[320px] sm:h-[380px] lg:h-[460px] xl:h-[520px] flex items-center justify-center overflow-hidden bg-gradient-to-b from-slate-100 via-sky-50/40 to-slate-200/80">
        <AcidsBasesScene3D
          testedIds={testedIds}
          selectedIndex={selectedIndex}
          activeTestIndex={activeTestIndex}
          activeTestTool={activeTestTool}
          testTriggerSeq={testTriggerSeq}
          cameraView={cameraView}
          onSelectTube={handleSelectTube}
        />

        {/* Top-Right Camera Preset Toggle */}
        <div className="absolute top-2.5 right-3 z-10 flex items-center gap-1 bg-white/90 backdrop-blur-md p-1 rounded-xl border border-slate-200/90 shadow-xs">
          <button
            onClick={() => {
              sounds.playClick();
              setCameraView("rack");
            }}
            className={`px-2 py-1 rounded-lg text-[10.5px] font-black flex items-center gap-1 cursor-pointer transition-all ${
              cameraView === "rack"
                ? "bg-slate-900 text-white shadow-2xs"
                : "text-slate-600 hover:bg-slate-100"
            }`}
          >
            <Eye className="w-3 h-3" />
            <span className="hidden sm:inline">Full Rack</span>
          </button>
          <button
            onClick={() => {
              sounds.playClick();
              setCameraView("closeup");
            }}
            className={`px-2 py-1 rounded-lg text-[10.5px] font-black flex items-center gap-1 cursor-pointer transition-all ${
              cameraView === "closeup"
                ? "bg-blue-600 text-white shadow-2xs"
                : "text-slate-600 hover:bg-slate-100"
            }`}
          >
            <ZoomIn className="w-3 h-3" />
            <span className="hidden sm:inline">Zoom Tube</span>
          </button>
        </div>

        {/* Bottom-Right Subtle Interactive Hint */}
        <div className="absolute bottom-2 right-3 z-10 pointer-events-none hidden sm:block">
          <span className="px-2 py-0.5 rounded-lg bg-white/80 border border-slate-200 text-[10px] font-bold text-slate-500">
            Click any 3D test tube to test • Drag to rotate
          </span>
        </div>
      </div>

      {/* 2b. LIVE SCIENTIFIC OBSERVATION CARD (Cleanly below the 3D rack — zero overlap!) */}
      <div className="shrink-0 px-3 py-2 bg-slate-50/90 border-t border-slate-200/80">
        <div className="px-3 py-2 rounded-2xl bg-white border border-slate-200/90 shadow-2xs flex flex-col gap-1.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 min-w-0">
              <span className="text-base leading-none">{selectedSubstance.emoji}</span>
              <span className="text-xs font-black text-slate-900">
                {selectedSubstance.name}
              </span>
            </div>

            {isSelectedTested ? (
              <span
                className="px-2 py-0.5 rounded-full text-[10.5px] font-black text-white shrink-0 shadow-2xs"
                style={{ backgroundColor: selectedSubstance.indicatorCss }}
              >
                pH {selectedSubstance.ph.toFixed(1)} • {selectedSubstance.categoryLabel}
              </span>
            ) : (
              <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-slate-100 text-slate-500 border border-slate-200 shrink-0">
                Untested (pH ?)
              </span>
            )}
          </div>

          {isSelectedTested ? (
            <>
              {/* Kid-Friendly H+ vs OH- Ion Balance Visualizer */}
              <div className="flex flex-col gap-0.5">
                <div className="flex items-center justify-between text-[10px] font-black">
                  <span className="text-rose-600">H⁺ Acid Ions ({selectedSubstance.hPlusRatio}%)</span>
                  <span className="text-violet-600">OH⁻ Base Ions ({100 - selectedSubstance.hPlusRatio}%)</span>
                </div>
                <div className="w-full h-2 rounded-full bg-violet-500 overflow-hidden flex shadow-inner">
                  <div
                    className="h-full bg-rose-500 transition-all duration-500"
                    style={{ width: `${selectedSubstance.hPlusRatio}%` }}
                  />
                </div>
              </div>
              <p className="text-[11px] font-semibold text-slate-600 leading-snug">
                {selectedSubstance.fact}
              </p>
            </>
          ) : (
            <p className="text-[11px] font-semibold text-slate-500 leading-snug">
              Click this test tube or select a sample below to add{" "}
              {activeTestTool === "dropper" ? "Universal Indicator drops" : "a pH paper strip"} and reveal its hidden pH!
            </p>
          )}
        </div>
      </div>

      {/* 3. DEDICATED BOTTOM LABORATORY CONTROL DOCK */}
      <div className="shrink-0 bg-white border-t border-slate-200/90 shadow-lg px-3 py-1.5 sm:px-4 sm:py-2 flex flex-col gap-1.5 z-10">
        {/* Instruction Line */}
        <div className="flex items-center justify-between gap-2 text-xs">
          <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-2 min-w-0">
            <span
              className={`px-2.5 py-0.5 rounded-lg text-white font-black text-[10.5px] uppercase tracking-wider shrink-0 self-start sm:self-auto flex items-center gap-1 shadow-2xs ${
                allTested ? "bg-emerald-600" : isAnimatingTest ? "bg-indigo-600" : "bg-blue-600"
              }`}
            >
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-300 animate-pulse" />
              <span>
                {allTested
                  ? "pH Rainbow Complete!"
                  : isAnimatingTest
                  ? activeTestTool === "dropper"
                    ? "Adding Indicator..."
                    : "Dipping pH Strip..."
                  : `Step ${Math.min(3, testedCount + 1)} of 3`}
              </span>
            </span>
            <span className="font-bold text-slate-800 leading-snug break-words text-[11px] sm:text-xs">
              {allTested
                ? "Amazing! You revealed the complete pH Rainbow from Crimson Acid (pH 2) to Royal Violet Base (pH 13)!"
                : "Select any test tube below (or click directly on a 3D glass tube) to test its pH with Universal Indicator or pH Paper!"}
            </span>
          </div>

          <span className="text-[10.5px] font-medium text-slate-500 italic hidden lg:inline shrink-0">
            💡 Acids &lt; pH 7 (Red/Yellow) • Neutral = pH 7 (Green) • Bases &gt; pH 7 (Blue/Violet)
          </span>
        </div>

        {/* 7 Test Tube Sample Buttons + Auto-Rainbow & Reset */}
        <div className="flex items-center justify-between gap-2 overflow-x-auto py-0.5 no-scrollbar">
          <div className="flex items-center gap-1.5 shrink-0">
            {PH_SUBSTANCES.map((sub, idx) => {
              const tested = testedIds.includes(sub.id);
              const selected = selectedIndex === idx;
              return (
                <button
                  key={sub.id}
                  onClick={() => handleSelectTube(idx)}
                  disabled={isAutoRainbow}
                  className={`px-2.5 py-1.5 rounded-xl font-black text-[11px] flex items-center gap-1.5 transition-all cursor-pointer border shrink-0 disabled:opacity-60 ${
                    tested
                      ? "text-white shadow-xs"
                      : selected
                      ? "bg-slate-900 text-white border-slate-900 shadow-xs"
                      : "bg-slate-100 hover:bg-slate-200 text-slate-700 border-slate-200"
                  }`}
                  style={
                    tested
                      ? {
                          backgroundColor: sub.indicatorCss,
                          borderColor: sub.indicatorCss,
                        }
                      : undefined
                  }
                >
                  <span>{sub.emoji}</span>
                  <span>{sub.shortName}</span>
                  {tested && (
                    <span className="text-[9.5px] bg-black/20 px-1.5 py-0.2 rounded-md">
                      pH {sub.ph}
                    </span>
                  )}
                  {tested && <CheckCircle2 className="w-3 h-3 shrink-0" />}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-1.5 shrink-0 ml-auto">
            <button
              onClick={handleBuildFullRainbow}
              disabled={isAutoRainbow}
              className="px-3 py-1.5 rounded-xl bg-gradient-to-r from-rose-500 via-emerald-500 to-violet-600 hover:brightness-110 text-white font-black text-xs flex items-center gap-1.5 shadow-sm cursor-pointer disabled:opacity-50 transition-all"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>{isAutoRainbow ? "Testing All..." : "Build pH Rainbow 🌈"}</span>
            </button>

            <button
              onClick={handleReset}
              className="p-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs cursor-pointer border border-slate-200 transition-all hover:scale-105 active:scale-95"
              title="Reset All Test Tubes"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
