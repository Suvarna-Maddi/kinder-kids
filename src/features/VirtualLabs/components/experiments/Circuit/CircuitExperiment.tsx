// CircuitExperiment.tsx
// Master Interactive Experiment Controller for "Build an Electric Circuit: Power the Bulb"
// Features 4 guided 3D activities (Build & Power, Conductors vs Insulators, Ohm's Law Voltage/Dimmer,
// Series vs Parallel Bulbs), live Ohm's Law telemetry HUD, Electron vs Conventional Current toggle,
// and an integrated 5-question interactive quiz.

import React, { useState, useEffect } from "react";
import { LanguageCode } from "../../../types";
import { sounds } from "../../../utils/soundEffects";
import {
  CircuitActivityId,
  CIRCUIT_ACTIVITIES,
  TEST_MATERIALS,
  VOLTAGE_OPTIONS,
  BULB_RESISTANCE_OHM,
  BULB_MAX_CURRENT_A,
  CIRCUIT_QUIZ_DATA,
} from "./CircuitDefinitions";
import { CircuitScene3D } from "./CircuitScene3D";
import {
  Zap,
  Lightbulb,
  BatteryCharging,
  Cable,
  RotateCcw,
  ChevronRight,
  Move3d,
  CheckCircle2,
  XCircle,
  Award,
  AlertTriangle,
  Power,
} from "lucide-react";

interface CircuitExperimentProps {
  lang: LanguageCode;
  onComplete?: () => void;
  onStepComplete?: () => void;
}

export const CircuitExperiment: React.FC<CircuitExperimentProps> = ({
  onComplete,
  onStepComplete,
}) => {
  const [stage, setStage] = useState<"experiment" | "quiz" | "completion">("experiment");
  const [activeActivity, setActiveActivity] = useState<CircuitActivityId>("build_circuit");
  const [flowMode, setFlowMode] = useState<"electrons" | "conventional">("electrons");

  // Act 1: Guided Assembly
  const [hasBattery, setHasBattery] = useState(false);
  const [hasBulb, setHasBulb] = useState(false);
  const [hasWires, setHasWires] = useState(false);
  const [isSwitchClosed, setIsSwitchClosed] = useState(false);

  // Act 2: Conductors vs Insulators
  const [selectedMaterialId, setSelectedMaterialId] = useState<string>("copper_coin");
  const [testedMaterials, setTestedMaterials] = useState<string[]>([]);

  // Act 3: Voltage & Rheostat Dimmer (Ohm's Law)
  const [voltageV, setVoltageV] = useState<number>(9);
  const [rheostatOhm, setRheostatOhm] = useState<number>(5);
  const [isBulbBlown, setIsBulbBlown] = useState<boolean>(false);

  // Act 4: Series vs Parallel
  const [topology, setTopology] = useState<"series" | "parallel">("series");
  const [isBulbAUnscrewed, setIsBulbAUnscrewed] = useState<boolean>(false);

  // Quiz state
  const [quizIdx, setQuizIdx] = useState(0);
  const [selectedOpt, setSelectedOpt] = useState<number | null>(null);
  const [quizScore, setQuizScore] = useState(0);

  // -------- Live Electrical Physics Computation --------
  const activeMaterial =
    TEST_MATERIALS.find((m) => m.id === selectedMaterialId) || TEST_MATERIALS[0];

  let effectiveVoltage = activeActivity === "voltage_power" ? voltageV : 9;
  let totalResistanceOhm: number | null = BULB_RESISTANCE_OHM;
  let currentA = 0;
  let branchACurrentA = 0;
  let branchBCurrentA = 0;
  let bulbABrightness = 0;
  let bulbBBrightness = 0;
  let powerW = 0;

  if (activeActivity === "build_circuit") {
    const assembled = hasBattery && hasBulb && hasWires;
    if (assembled && isSwitchClosed) {
      totalResistanceOhm = BULB_RESISTANCE_OHM;
      currentA = effectiveVoltage / totalResistanceOhm; // 9V / 10Ω = 0.90 A
      bulbABrightness = Math.min(1.1, currentA / 0.9);
      powerW = effectiveVoltage * currentA;
    }
  } else if (activeActivity === "conductors") {
    if (isSwitchClosed && activeMaterial.resistanceOhm !== null) {
      totalResistanceOhm = BULB_RESISTANCE_OHM + activeMaterial.resistanceOhm;
      currentA = effectiveVoltage / totalResistanceOhm;
      bulbABrightness = Math.min(1.1, currentA / 0.9);
      powerW = effectiveVoltage * currentA;
    } else if (activeMaterial.resistanceOhm === null) {
      totalResistanceOhm = null;
    }
  } else if (activeActivity === "voltage_power") {
    totalResistanceOhm = BULB_RESISTANCE_OHM + rheostatOhm;
    if (isSwitchClosed && !isBulbBlown) {
      const calcI = effectiveVoltage / totalResistanceOhm;
      currentA = calcI;
      bulbABrightness = Math.min(1.25, calcI / 0.9);
      powerW = effectiveVoltage * calcI;
    }
  } else if (activeActivity === "series_parallel") {
    if (topology === "series") {
      totalResistanceOhm = isBulbAUnscrewed ? null : BULB_RESISTANCE_OHM * 2;
      if (isSwitchClosed && !isBulbAUnscrewed) {
        currentA = effectiveVoltage / (BULB_RESISTANCE_OHM * 2); // 9V / 20Ω = 0.45 A (shared -> dimmer!)
        branchACurrentA = currentA;
        branchBCurrentA = currentA;
        bulbABrightness = currentA / 0.9; // 0.50 brightness
        bulbBBrightness = currentA / 0.9;
        powerW = effectiveVoltage * currentA;
      }
    } else {
      // Parallel: each bulb gets full 9V independently!
      if (isSwitchClosed) {
        branchACurrentA = isBulbAUnscrewed ? 0 : effectiveVoltage / BULB_RESISTANCE_OHM;
        branchBCurrentA = effectiveVoltage / BULB_RESISTANCE_OHM;
        currentA = branchACurrentA + branchBCurrentA;
        totalResistanceOhm = isBulbAUnscrewed ? BULB_RESISTANCE_OHM : BULB_RESISTANCE_OHM / 2;
        bulbABrightness = branchACurrentA / 0.9;
        bulbBBrightness = branchBCurrentA / 0.9; // Stays 1.0 full brightness even if Bulb A is unscrewed!
        powerW = effectiveVoltage * currentA;
      } else {
        totalResistanceOhm = isBulbAUnscrewed ? BULB_RESISTANCE_OHM : BULB_RESISTANCE_OHM / 2;
      }
    }
  }

  // Automatically clear any blown state if current returns to safe range
  useEffect(() => {
    if (
      activeActivity === "voltage_power" &&
      isSwitchClosed &&
      voltageV / (BULB_RESISTANCE_OHM + rheostatOhm) <= BULB_MAX_CURRENT_A
    ) {
      if (isBulbBlown) setIsBulbBlown(false);
    }
  }, [activeActivity, isSwitchClosed, isBulbBlown, voltageV, rheostatOhm]);

  // Track tested materials in Act 2 when switch is closed
  useEffect(() => {
    if (activeActivity === "conductors" && isSwitchClosed) {
      setTestedMaterials((prev) =>
        prev.includes(selectedMaterialId) ? prev : [...prev, selectedMaterialId]
      );
    }
  }, [activeActivity, isSwitchClosed, selectedMaterialId]);

  const handleSelectActivity = (id: CircuitActivityId) => {
    setActiveActivity(id);
    sounds.playClick();
    if (id === "build_circuit") {
      setHasBattery(false);
      setHasBulb(false);
      setHasWires(false);
      setIsSwitchClosed(false);
    } else if (id === "conductors") {
      setSelectedMaterialId("copper_coin");
      setIsSwitchClosed(true);
    } else if (id === "voltage_power") {
      setVoltageV(9);
      setRheostatOhm(5);
      setIsBulbBlown(false);
      setIsSwitchClosed(true);
    } else if (id === "series_parallel") {
      setTopology("series");
      setIsBulbAUnscrewed(false);
      setIsSwitchClosed(true);
    }
  };

  const handleToggleSwitch = () => {
    const next = !isSwitchClosed;
    setIsSwitchClosed(next);
    sounds.playZap();
    if (next && onStepComplete) onStepComplete();
  };

  // ---------------- QUIZ & COMPLETION VIEWS ----------------
  if (stage === "quiz") {
    const q = CIRCUIT_QUIZ_DATA[quizIdx];
    const answered = selectedOpt !== null;
    const isCorrect = selectedOpt === q.correctIndex;

    return (
      <div className="w-full h-full bg-slate-950 text-white flex flex-col items-center justify-center p-4 sm:p-6 overflow-y-auto">
        <div className="w-full max-w-xl bg-slate-900 border border-slate-800 rounded-3xl p-5 sm:p-6 shadow-2xl">
          <div className="flex items-center justify-between mb-4">
            <span className="px-3 py-1 rounded-full bg-amber-500/20 text-amber-300 text-xs font-black">
              ⚡ Circuit Quiz • Question {quizIdx + 1} of {CIRCUIT_QUIZ_DATA.length}
            </span>
            <button
              onClick={() => setStage("experiment")}
              className="text-xs font-bold text-slate-400 hover:text-white cursor-pointer"
            >
              Back to Lab ✕
            </button>
          </div>

          <h3 className="text-base sm:text-lg font-black text-white mb-4 leading-snug">
            {q.question}
          </h3>

          <div className="space-y-2.5">
            {q.options.map((opt, i) => {
              let cls =
                "bg-slate-800/80 hover:bg-slate-800 border-slate-700 text-slate-100";
              if (answered) {
                if (i === q.correctIndex) {
                  cls = "bg-emerald-900/60 border-emerald-500 text-emerald-100";
                } else if (i === selectedOpt) {
                  cls = "bg-rose-900/60 border-rose-500 text-rose-100";
                } else {
                  cls = "bg-slate-800/40 border-slate-800 text-slate-500";
                }
              }
              return (
                <button
                  key={i}
                  disabled={answered}
                  onClick={() => {
                    setSelectedOpt(i);
                    if (i === q.correctIndex) {
                      setQuizScore((s) => s + 1);
                      sounds.playSuccess();
                    } else {
                      sounds.playError();
                    }
                  }}
                  className={`w-full text-left px-4 py-3 rounded-2xl border text-xs sm:text-sm font-bold transition-all cursor-pointer flex items-center justify-between gap-2 ${cls}`}
                >
                  <span>{opt}</span>
                  {answered && i === q.correctIndex && (
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                  )}
                  {answered && i === selectedOpt && i !== q.correctIndex && (
                    <XCircle className="w-4 h-4 text-rose-400 shrink-0" />
                  )}
                </button>
              );
            })}
          </div>

          {answered && (
            <div className="mt-4 p-3.5 rounded-2xl bg-slate-800/90 border border-slate-700 text-xs text-slate-200 leading-relaxed">
              <strong className={isCorrect ? "text-emerald-400" : "text-amber-300"}>
                {isCorrect ? "Spot on! " : "Good try! "}
              </strong>
              {q.explanation}
            </div>
          )}

          {answered && (
            <div className="mt-4 flex justify-end">
              <button
                onClick={() => {
                  if (quizIdx + 1 < CIRCUIT_QUIZ_DATA.length) {
                    setQuizIdx((i) => i + 1);
                    setSelectedOpt(null);
                  } else {
                    setStage("completion");
                    if (onComplete) onComplete();
                  }
                }}
                className="px-5 py-2.5 rounded-2xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs flex items-center gap-1.5 cursor-pointer"
              >
                <span>{quizIdx + 1 < CIRCUIT_QUIZ_DATA.length ? "Next Question" : "Finish & Claim Badge"}</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      </div>
    );
  }

  if (stage === "completion") {
    return (
      <div className="w-full h-full bg-slate-950 text-white flex flex-col items-center justify-center p-6 text-center">
        <div className="w-full max-w-md bg-slate-900 border border-amber-500/40 rounded-3xl p-6 shadow-2xl">
          <div className="w-16 h-16 mx-auto rounded-2xl bg-amber-500/20 border border-amber-400/50 flex items-center justify-center mb-3">
            <Award className="w-9 h-9 text-amber-400" />
          </div>
          <h2 className="text-xl font-black text-amber-300">Circuit Engineer Mastered!</h2>
          <p className="text-xs text-slate-300 mt-1.5">
            You scored <strong className="text-white">{quizScore} / {CIRCUIT_QUIZ_DATA.length}</strong> and powered the incandescent bulb across closed loops, conductors, Ohm's Law, and parallel circuits!
          </p>
          <div className="mt-4 flex items-center justify-center gap-3 text-xs font-black">
            <span className="px-3 py-1.5 rounded-xl bg-amber-500/20 text-amber-300">+200 XP</span>
            <span className="px-3 py-1.5 rounded-xl bg-sky-500/20 text-sky-300">⭐⭐⭐ 3 Stars</span>
          </div>
          <div className="mt-5 flex items-center justify-center gap-2">
            <button
              onClick={() => {
                setQuizIdx(0);
                setSelectedOpt(null);
                setQuizScore(0);
                handleSelectActivity("build_circuit");
                setStage("experiment");
              }}
              className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-black cursor-pointer"
            >
              Play Again 🔄
            </button>
            <button
              onClick={() => {
                if (onComplete) onComplete();
                setStage("experiment");
              }}
              className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-black cursor-pointer"
            >
              Back to Workbench ⚡
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ---------------- MAIN 3D WORKBENCH VIEW ----------------
  const currentActDef =
    CIRCUIT_ACTIVITIES.find((a) => a.id === activeActivity) || CIRCUIT_ACTIVITIES[0];
  const brightnessPct = Math.min(100, Math.round(bulbABrightness * 100));

  return (
    <div className="relative w-full h-auto lg:h-full flex flex-col justify-start lg:justify-between overflow-visible lg:overflow-hidden select-none bg-slate-950 text-slate-800">
      {/* 1. TOP ACTIVITY NAVIGATOR BAR */}
      <div className="shrink-0 px-3 py-1.5 bg-white border-b border-slate-200/90 shadow-2xs flex flex-wrap items-center justify-between gap-2 z-20">
        <div className="flex items-center gap-1 overflow-x-auto py-0.5">
          {CIRCUIT_ACTIVITIES.map((act) => {
            const selected = act.id === activeActivity;
            return (
              <button
                key={act.id}
                onClick={() => handleSelectActivity(act.id)}
                className={`px-2.5 py-1 rounded-xl text-xs font-black transition-all cursor-pointer flex items-center gap-1.5 shrink-0 ${
                  selected
                    ? "bg-slate-900 text-white shadow-xs"
                    : "bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200"
                }`}
              >
                <span>{act.icon}</span>
                <span>
                  {act.number}. {act.shortTitle}
                </span>
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <div
            className={`flex items-center gap-1.5 px-2.5 py-1 rounded-xl border text-xs font-black ${
              isBulbBlown && activeActivity === "voltage_power"
                ? "bg-rose-50 border-rose-300 text-rose-800"
                : currentA > 0.01
                ? "bg-amber-50 border-amber-300 text-amber-900"
                : "bg-slate-100 border-slate-200 text-slate-700"
            }`}
          >
            <span
              className={`w-2 h-2 rounded-full ${
                isBulbBlown && activeActivity === "voltage_power"
                  ? "bg-rose-500"
                  : currentA > 0.01
                  ? "bg-amber-500 animate-pulse"
                  : "bg-slate-400"
              }`}
            />
            <span>
              {isBulbBlown && activeActivity === "voltage_power"
                ? "Filament Blown!"
                : currentA > 0.01
                ? `${effectiveVoltage}V • ${currentA.toFixed(2)}A`
                : "Open Circuit (0.00A)"}
            </span>
          </div>

          <button
            onClick={() => {
              setQuizIdx(0);
              setSelectedOpt(null);
              setQuizScore(0);
              setStage("quiz");
            }}
            className="px-3 py-1 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 text-xs font-black shadow-xs cursor-pointer transition-all"
          >
            Quiz ⭐
          </button>
        </div>
      </div>

      {/* 2. UNOBSTRUCTED 3D WORKBENCH + NON-OVERLAPPING CORNER TELEMETRY HUDS */}
      <div className="relative w-full h-[320px] sm:h-[380px] lg:h-[460px] xl:h-[520px] flex items-center justify-center overflow-hidden bg-slate-950">
        <CircuitScene3D
          activity={activeActivity}
          hasBattery={hasBattery}
          hasBulb={hasBulb}
          hasWires={hasWires}
          isSwitchClosed={isSwitchClosed}
          selectedMaterialId={selectedMaterialId}
          voltageV={voltageV}
          rheostatOhm={rheostatOhm}
          isBulbBlown={isBulbBlown}
          topology={topology}
          isBulbAUnscrewed={isBulbAUnscrewed}
          currentA={currentA}
          bulbABrightness={bulbABrightness}
          bulbBBrightness={bulbBBrightness}
          branchACurrentA={branchACurrentA}
          branchBCurrentA={branchBCurrentA}
          powerW={powerW}
          flowMode={flowMode}
        />

        {/* TOP-LEFT LIVE CIRCUIT TELEMETRY HUD (Desktop/Tablet only so mobile 3D canvas stays unobstructed) */}
        <div className="hidden md:block pointer-events-none absolute top-3 left-3 z-10 w-60 sm:w-64 rounded-2xl bg-slate-900/86 backdrop-blur-md border border-slate-700/80 shadow-xl px-3 py-2.5 text-slate-100">
          {/* ACT 1: ASSEMBLY CHECKLIST */}
          {activeActivity === "build_circuit" && (
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-[11px] font-black uppercase tracking-wider text-amber-300">
                  Circuit Assembly
                </span>
                <span className="text-[10px] font-mono font-black text-sky-300">
                  {currentA.toFixed(2)} A
                </span>
              </div>
              <div className="space-y-1 text-[11px]">
                {[
                  { label: "1. Mount 9V Battery", done: hasBattery },
                  { label: "2. Screw in Edison Bulb", done: hasBulb },
                  { label: "3. Wire Loop & Knife Switch", done: hasWires },
                  { label: "4. Close Switch (Power On)", done: hasBattery && hasBulb && hasWires && isSwitchClosed },
                ].map((item, idx) => (
                  <div
                    key={idx}
                    className={`flex items-center justify-between rounded-lg px-2 py-1 border ${
                      item.done
                        ? "bg-emerald-950/70 border-emerald-500/40 text-emerald-200"
                        : "bg-slate-800/70 border-slate-700/60 text-slate-400"
                    }`}
                  >
                    <span className="font-bold">{item.label}</span>
                    <span>{item.done ? "✅" : "○"}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ACT 2: CONDUCTORS VS INSULATORS */}
          {activeActivity === "conductors" && (
            <div>
              <div className="flex items-center justify-between mb-1">
                <span className="text-[11px] font-black uppercase tracking-wider text-sky-300">
                  Material Tester
                </span>
                <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-md bg-slate-800 text-slate-300">
                  {testedMaterials.length}/{TEST_MATERIALS.length} Tested
                </span>
              </div>
              <div className="text-xs font-black text-white flex items-center justify-between">
                <span>
                  {activeMaterial.icon} {activeMaterial.name}
                </span>
                <span
                  className={`px-2 py-0.5 rounded-full text-[10px] font-black uppercase ${
                    activeMaterial.category === "conductor"
                      ? "bg-emerald-500/20 text-emerald-300"
                      : activeMaterial.category === "semiconductor"
                      ? "bg-amber-500/20 text-amber-300"
                      : "bg-rose-500/20 text-rose-300"
                  }`}
                >
                  {activeMaterial.category}
                </span>
              </div>
              <div className="mt-1.5 rounded-xl bg-slate-950/90 px-2.5 py-1.5 font-mono text-[11px] flex items-center justify-between border border-slate-800">
                <span className="text-slate-400">Current</span>
                <span className="font-black text-sky-300">
                  {currentA > 0 ? `${currentA.toFixed(2)} A • Glow ${brightnessPct}%` : "0.00 A (Blocked)"}
                </span>
              </div>
            </div>
          )}

          {/* ACT 3: OHM'S LAW TELEMETRY */}
          {activeActivity === "voltage_power" && (
            <div>
              <div className="flex items-center justify-between mb-1">
                <span className="text-[11px] font-black uppercase tracking-wider text-amber-300">
                  Ohm's Law (I = V ÷ R)
                </span>
                {currentA >= 1.0 && (
                  <span className="px-1.5 py-0.5 rounded-md bg-amber-500/25 text-amber-200 text-[10px] font-black">
                    MAX BRIGHT!
                  </span>
                )}
              </div>
              <div className="rounded-xl bg-slate-950/90 px-2.5 py-1.5 font-mono text-[11px] border border-slate-800 space-y-0.5">
                <div className="flex justify-between">
                  <span className="text-slate-400">Voltage (V):</span>
                  <strong className="text-amber-300">{voltageV.toFixed(1)} V</strong>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Total R (10+{rheostatOhm}):</span>
                  <strong className="text-sky-300">{BULB_RESISTANCE_OHM + rheostatOhm} Ω</strong>
                </div>
                <div className="flex justify-between border-t border-slate-800 pt-1">
                  <span className="text-slate-400">Current (I):</span>
                  <strong className={currentA >= 1.0 ? "text-amber-300" : "text-emerald-300"}>
                    {currentA.toFixed(2)} A ({powerW.toFixed(1)} W)
                  </strong>
                </div>
              </div>
              {/* Brightness Bar */}
              <div className="mt-1.5">
                <div className="flex justify-between text-[10px] font-bold text-slate-400 mb-0.5">
                  <span>Filament Glow</span>
                  <span>{brightnessPct}%</span>
                </div>
                <div className="h-2 rounded-full bg-slate-800 overflow-hidden">
                  <div
                    className={`h-full transition-all duration-200 ${
                      currentA >= 1.0 ? "bg-yellow-200" : "bg-amber-400"
                    }`}
                    style={{ width: `${brightnessPct}%` }}
                  />
                </div>
              </div>
            </div>
          )}

          {/* ACT 4: SERIES VS PARALLEL */}
          {activeActivity === "series_parallel" && (
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-[11px] font-black uppercase tracking-wider text-violet-300">
                  {topology === "series" ? "Series (1 Loop)" : "Parallel (2 Loops)"}
                </span>
                <span className="text-[10px] font-mono font-black text-amber-300">
                  Total: {currentA.toFixed(2)} A
                </span>
              </div>
              <div className="space-y-1 text-[11px]">
                <div className="flex items-center justify-between rounded-lg px-2 py-1 bg-slate-800/80 border border-slate-700">
                  <span className="font-bold">💡 Bulb A (Front)</span>
                  <span className={bulbABrightness > 0.05 ? "text-amber-300 font-black" : "text-slate-500 font-bold"}>
                    {isBulbAUnscrewed
                      ? "UNSCREWED"
                      : bulbABrightness > 0.05
                      ? `${Math.round(bulbABrightness * 100)}% Glow`
                      : "OFF"}
                  </span>
                </div>
                <div className="flex items-center justify-between rounded-lg px-2 py-1 bg-slate-800/80 border border-slate-700">
                  <span className="font-bold">💡 Bulb B (Back)</span>
                  <span className={bulbBBrightness > 0.05 ? "text-amber-300 font-black" : "text-slate-500 font-bold"}>
                    {bulbBBrightness > 0.05 ? `${Math.round(bulbBBrightness * 100)}% Glow` : "OFF"}
                  </span>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* TOP-RIGHT COMPACT CONTROLS (Flow Mode Toggle + Orbit Hint) */}
        <div className="absolute top-3 right-3 z-10 flex flex-col items-end gap-1.5">
          <button
            onClick={() => {
              setFlowMode((m) => (m === "electrons" ? "conventional" : "electrons"));
              sounds.playClick();
            }}
            className="px-2.5 py-1.5 rounded-xl bg-slate-900/88 hover:bg-slate-800 text-white border border-slate-700 text-[11px] font-black shadow-md backdrop-blur-md cursor-pointer flex items-center gap-1.5 transition-all"
            title="Switch between Electron Flow (- to +) and Conventional Current (+ to -)"
          >
            <span
              className={`w-2.5 h-2.5 rounded-full ${
                flowMode === "electrons" ? "bg-sky-400" : "bg-amber-400"
              }`}
            />
            <span>
              {flowMode === "electrons" ? "Electrons (e⁻: − → +)" : "Current (I: + → −)"}
            </span>
          </button>

          <div className="pointer-events-none px-2.5 py-1 rounded-full bg-slate-900/75 backdrop-blur-sm border border-slate-700/70 text-[10.5px] font-bold text-slate-300 flex items-center gap-1">
            <Move3d className="w-3 h-3 text-sky-400" />
            <span>Drag to Orbit 3D</span>
          </div>
        </div>
      </div>

      {/* 3. BOTTOM LABORATORY CONTROL DOCK (Zero Overlaps) */}
      <div className="shrink-0 bg-white border-t border-slate-200/90 shadow-lg px-3 py-2 sm:px-4 sm:py-2.5 flex flex-col gap-2 z-20">
        {/* Live Scientific Observation Line */}
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-2 min-w-0">
            <span className="px-2 py-0.5 rounded-lg bg-amber-100 text-amber-900 font-black text-[10.5px] uppercase tracking-wider shrink-0 self-start sm:self-auto">
              {currentActDef.concept}
            </span>
            <span className="font-bold text-slate-800 leading-snug break-words">
              {activeActivity === "build_circuit"
                ? !hasBattery
                  ? "Step 1: Place the 9V Battery onto the electronics mat to provide electrical push (Voltage)."
                  : !hasBulb
                  ? "Step 2: Screw the Edison Incandescent Bulb into its porcelain socket."
                  : !hasWires
                  ? "Step 3: Connect the insulated copper wires & copper knife switch to form a loop."
                  : !isSwitchClosed
                  ? "Step 4: Close the Copper Knife Switch to complete the circuit and light the tungsten filament!"
                  : "Circuit Complete! Electrons flow from (−) through the tungsten filament to (+), heating it until it glows!"
                : activeActivity === "conductors"
                ? isSwitchClosed
                  ? activeMaterial.explanation
                  : "Close the knife switch to test whether this material conducts or blocks electricity!"
                : activeActivity === "voltage_power"
                ? isBulbBlown
                  ? "Filament Burned Out! Current exceeded 1.15 A — raise resistance or lower voltage, then replace the bulb!"
                  : !isSwitchClosed
                  ? "Close the switch, then adjust Voltage (V) and Dimmer Resistance (Ω) to see Ohm's Law live!"
                  : `I = ${voltageV}V ÷ ${BULB_RESISTANCE_OHM + rheostatOhm}Ω = ${currentA.toFixed(2)} A. Higher voltage or lower resistance makes the bulb brighter!`
                : topology === "series"
                ? isBulbAUnscrewed
                  ? "Series Circuit Broken! Unscrewing Bulb A opens the single loop, so BOTH bulbs turn off!"
                  : "Series Circuit: Both bulbs share the 9V battery (4.5V each), so both glow dimmer. Try unscrewing Bulb A!"
                : isBulbAUnscrewed
                ? "Parallel Advantage! Even with Bulb A unscrewed, Bulb B keeps its own full 9V loop and shines brightly!"
                : "Parallel Circuit: Each bulb has its own full 9V branch so BOTH shine at 100%! Try unscrewing Bulb A!"}
            </span>
          </div>
        </div>

        {/* Action Controls Strip */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            {/* ACT 1 CONTROLS */}
            {activeActivity === "build_circuit" && (
              <>
                <button
                  onClick={() => {
                    setHasBattery(true);
                    sounds.playClick();
                  }}
                  disabled={hasBattery}
                  className={`px-3 py-1.5 rounded-xl text-xs font-black flex items-center gap-1.5 transition-all ${
                    hasBattery
                      ? "bg-emerald-100 text-emerald-800 border border-emerald-300"
                      : "bg-blue-600 hover:bg-blue-700 text-white cursor-pointer shadow-xs"
                  }`}
                >
                  <BatteryCharging className="w-3.5 h-3.5" />
                  <span>{hasBattery ? "1. Battery Placed ✅" : "1. Place 9V Battery"}</span>
                </button>

                <button
                  onClick={() => {
                    setHasBulb(true);
                    sounds.playClick();
                  }}
                  disabled={!hasBattery || hasBulb}
                  className={`px-3 py-1.5 rounded-xl text-xs font-black flex items-center gap-1.5 transition-all ${
                    hasBulb
                      ? "bg-emerald-100 text-emerald-800 border border-emerald-300"
                      : hasBattery
                      ? "bg-blue-600 hover:bg-blue-700 text-white cursor-pointer shadow-xs"
                      : "bg-slate-100 text-slate-400 border border-slate-200 cursor-not-allowed"
                  }`}
                >
                  <Lightbulb className="w-3.5 h-3.5" />
                  <span>{hasBulb ? "2. Bulb Mounted ✅" : "2. Screw in Bulb"}</span>
                </button>

                <button
                  onClick={() => {
                    setHasWires(true);
                    sounds.playClick();
                  }}
                  disabled={!hasBulb || hasWires}
                  className={`px-3 py-1.5 rounded-xl text-xs font-black flex items-center gap-1.5 transition-all ${
                    hasWires
                      ? "bg-emerald-100 text-emerald-800 border border-emerald-300"
                      : hasBulb
                      ? "bg-blue-600 hover:bg-blue-700 text-white cursor-pointer shadow-xs"
                      : "bg-slate-100 text-slate-400 border border-slate-200 cursor-not-allowed"
                  }`}
                >
                  <Cable className="w-3.5 h-3.5" />
                  <span>{hasWires ? "3. Wires & Switch ✅" : "3. Connect Wires"}</span>
                </button>

                <button
                  onClick={handleToggleSwitch}
                  disabled={!hasWires}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-black flex items-center gap-1.5 transition-all shadow-xs ${
                    !hasWires
                      ? "bg-slate-100 text-slate-400 border border-slate-200 cursor-not-allowed"
                      : isSwitchClosed
                      ? "bg-amber-500 hover:bg-amber-600 text-slate-950 cursor-pointer"
                      : "bg-emerald-600 hover:bg-emerald-700 text-white cursor-pointer"
                  }`}
                >
                  <Power className="w-3.5 h-3.5" />
                  <span>{isSwitchClosed ? "Open Knife Switch" : "4. Close Switch & Power!"}</span>
                </button>
              </>
            )}

            {/* ACT 2 CONTROLS: MATERIAL SELECTOR + SWITCH */}
            {activeActivity === "conductors" && (
              <>
                <div className="flex flex-wrap items-center gap-1 bg-slate-100 p-1 rounded-xl border border-slate-200">
                  {TEST_MATERIALS.map((mat) => {
                    const active = mat.id === selectedMaterialId;
                    const tested = testedMaterials.includes(mat.id);
                    return (
                      <button
                        key={mat.id}
                        onClick={() => {
                          setSelectedMaterialId(mat.id);
                          if (isSwitchClosed && mat.resistanceOhm !== null) {
                            sounds.playZap();
                          } else {
                            sounds.playClick();
                          }
                        }}
                        className={`px-2 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1 ${
                          active
                            ? "bg-white text-slate-900 shadow-xs"
                            : "text-slate-600 hover:text-slate-900"
                        }`}
                      >
                        <span>{mat.icon}</span>
                        <span>{mat.name}</span>
                        {tested && <span className="text-[10px] text-emerald-600">✓</span>}
                      </button>
                    );
                  })}
                </div>

                <button
                  onClick={handleToggleSwitch}
                  className={`px-3 py-1.5 rounded-xl text-xs font-black flex items-center gap-1.5 cursor-pointer shadow-xs ${
                    isSwitchClosed
                      ? "bg-amber-500 hover:bg-amber-600 text-slate-950"
                      : "bg-blue-600 hover:bg-blue-700 text-white"
                  }`}
                >
                  <Zap className="w-3.5 h-3.5" />
                  <span>{isSwitchClosed ? "Switch: ON" : "Switch: OFF"}</span>
                </button>
              </>
            )}

            {/* ACT 3 CONTROLS: VOLTAGE PICKER + RHEOSTAT SLIDER + REPLACE BULB */}
            {activeActivity === "voltage_power" && (
              <>
                <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl border border-slate-200">
                  <span className="text-[11px] font-black text-slate-600 px-1.5">Battery:</span>
                  {VOLTAGE_OPTIONS.map((v) => (
                    <button
                      key={v}
                      onClick={() => {
                        setVoltageV(v);
                        sounds.playClick();
                      }}
                      className={`px-2 py-0.5 rounded-lg text-xs font-black transition-all cursor-pointer ${
                        voltageV === v
                          ? "bg-amber-500 text-slate-950 shadow-xs"
                          : "text-slate-600 hover:bg-white"
                      }`}
                    >
                      {v}V
                    </button>
                  ))}
                </div>

                <div className="flex items-center gap-2 bg-slate-100 px-2.5 py-1 rounded-xl border border-slate-200 text-xs">
                  <span className="font-bold text-slate-600">Dimmer (R):</span>
                  <input
                    type="range"
                    min="0"
                    max="30"
                    step="1"
                    value={rheostatOhm}
                    onChange={(e) => setRheostatOhm(Number(e.target.value))}
                    className="w-20 accent-amber-500 cursor-pointer"
                  />
                  <strong className="font-mono text-slate-900 w-9 text-right">{rheostatOhm} Ω</strong>
                </div>

                {isBulbBlown ? (
                  <button
                    onClick={() => {
                      setRheostatOhm((r) => Math.max(4, r));
                      setIsBulbBlown(false);
                      sounds.playSuccess();
                    }}
                    className="px-3 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-black flex items-center gap-1.5 cursor-pointer shadow-xs animate-pulse"
                  >
                    <AlertTriangle className="w-3.5 h-3.5" />
                    <span>Replace Blown Bulb 💡</span>
                  </button>
                ) : (
                  <button
                    onClick={handleToggleSwitch}
                    className={`px-3 py-1.5 rounded-xl text-xs font-black flex items-center gap-1.5 cursor-pointer shadow-xs ${
                      isSwitchClosed
                        ? "bg-amber-500 hover:bg-amber-600 text-slate-950"
                        : "bg-blue-600 hover:bg-blue-700 text-white"
                    }`}
                  >
                    <Power className="w-3.5 h-3.5" />
                    <span>{isSwitchClosed ? "Switch: ON" : "Switch: OFF"}</span>
                  </button>
                )}
              </>
            )}

            {/* ACT 4 CONTROLS: SERIES VS PARALLEL + UNSCREW BULB A */}
            {activeActivity === "series_parallel" && (
              <>
                <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl border border-slate-200">
                  <button
                    onClick={() => {
                      setTopology("series");
                      sounds.playClick();
                    }}
                    className={`px-3 py-1 rounded-lg text-xs font-black cursor-pointer transition-all ${
                      topology === "series"
                        ? "bg-slate-900 text-white shadow-xs"
                        : "text-slate-600 hover:text-slate-900"
                    }`}
                  >
                    Series (1 Loop)
                  </button>
                  <button
                    onClick={() => {
                      setTopology("parallel");
                      sounds.playClick();
                    }}
                    className={`px-3 py-1 rounded-lg text-xs font-black cursor-pointer transition-all ${
                      topology === "parallel"
                        ? "bg-slate-900 text-white shadow-xs"
                        : "text-slate-600 hover:text-slate-900"
                    }`}
                  >
                    Parallel (2 Branches)
                  </button>
                </div>

                <button
                  onClick={() => {
                    setIsBulbAUnscrewed((u) => !u);
                    sounds.playClick();
                  }}
                  className={`px-3 py-1.5 rounded-xl text-xs font-black flex items-center gap-1.5 cursor-pointer shadow-xs transition-all ${
                    isBulbAUnscrewed
                      ? "bg-emerald-600 hover:bg-emerald-700 text-white"
                      : "bg-rose-600 hover:bg-rose-700 text-white"
                  }`}
                >
                  <Lightbulb className="w-3.5 h-3.5" />
                  <span>{isBulbAUnscrewed ? "Screw Bulb A Back In" : "Unscrew Bulb A"}</span>
                </button>

                <button
                  onClick={handleToggleSwitch}
                  className={`px-3 py-1.5 rounded-xl text-xs font-black cursor-pointer shadow-xs ${
                    isSwitchClosed
                      ? "bg-amber-500 hover:bg-amber-600 text-slate-950"
                      : "bg-blue-600 hover:bg-blue-700 text-white"
                  }`}
                >
                  {isSwitchClosed ? "Switch: ON" : "Switch: OFF"}
                </button>
              </>
            )}
          </div>

          {/* Navigation Controls */}
          <div className="flex items-center gap-2">
            <button
              onClick={() => handleSelectActivity(activeActivity)}
              className="p-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 cursor-pointer border border-slate-200"
              title="Reset Station"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>

            <button
              onClick={() => {
                const nextNum = (currentActDef.number % CIRCUIT_ACTIVITIES.length) + 1;
                const next = CIRCUIT_ACTIVITIES.find((a) => a.number === nextNum);
                if (next) handleSelectActivity(next.id);
              }}
              className="px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-black text-white font-black text-xs cursor-pointer flex items-center gap-1 shadow-xs"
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
