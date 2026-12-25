// VolcanoExperiment.tsx
// Studio-Grade Interactive Laboratory Controller for "Volcano Reaction: Acid-Base Effervescence"
// Features dark high-contrast optical studio stage, live chemical equation, endothermic temperature
// & pH/CO2 volume telemetry, camera presets (Overview / Crater Close-Up / 360° Orbit),
// step-by-step reagent dosing, eruption power control, and extra vinegar surge.

import React, { useState, useEffect, useRef } from "react";
import { LanguageCode } from "../../../types";
import { sounds } from "../../../utils/soundEffects";
import { VolcanoScene3D, EruptionPower, CameraPreset } from "./VolcanoScene3D";
import {
  Flame,
  RotateCcw,
  Sparkles,
  FlaskConical,
  Droplets,
  CheckCircle2,
  Gauge,
  Wind,
  Thermometer,
  Eye,
  Compass,
  ZoomIn,
} from "lucide-react";

interface VolcanoExperimentProps {
  lang: LanguageCode;
  onComplete?: () => void;
  onStepComplete?: () => void;
}

export const VolcanoExperiment: React.FC<VolcanoExperimentProps> = ({
  onComplete,
  onStepComplete,
}) => {
  const [hasBakingSoda, setHasBakingSoda] = useState(false);
  const [hasLavaDye, setHasLavaDye] = useState(false);
  const [hasVinegar, setHasVinegar] = useState(false);
  const [isErupting, setIsErupting] = useState(false);
  const [eruptionProgress, setEruptionProgress] = useState(0);
  const [eruptionPower, setEruptionPower] = useState<EruptionPower>("strong");
  const [cameraPreset, setCameraPreset] = useState<CameraPreset>("overview");
  const [surgeCount, setSurgeCount] = useState(0);
  const [hasCompletedOnce, setHasCompletedOnce] = useState(false);
  const [isPouringVinegar, setIsPouringVinegar] = useState(false);
  const pourTimeoutRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (pourTimeoutRef.current) window.clearTimeout(pourTimeoutRef.current);
    };
  }, []);

  // Real-time CO2 Effervescence Progression Loop
  useEffect(() => {
    if (!isErupting) return;

    const rate = eruptionPower === "super" ? 0.022 : eruptionPower === "strong" ? 0.017 : 0.013;
    const interval = setInterval(() => {
      setEruptionProgress((prev) => {
        const next = Math.min(1.0, parseFloat((prev + rate).toFixed(3)));
        if (next >= 1.0 && !hasCompletedOnce) {
          setHasCompletedOnce(true);
          sounds.playSuccess();
          if (onComplete) onComplete();
        }
        return next;
      });
    }, 110);

    return () => clearInterval(interval);
  }, [isErupting, eruptionPower, hasCompletedOnce, onComplete]);

  const handleAddBakingSoda = () => {
    if (hasBakingSoda) return;
    setHasBakingSoda(true);
    sounds.playPop();
    if (onStepComplete) onStepComplete();
  };

  const handleAddLavaDye = () => {
    if (hasLavaDye) return;
    setHasLavaDye(true);
    sounds.playPop();
  };

  const handlePourVinegar = () => {
    if (!hasBakingSoda || isPouringVinegar) return;
    sounds.playPop();
    setIsPouringVinegar(true);
    if (pourTimeoutRef.current) window.clearTimeout(pourTimeoutRef.current);

    if (!hasVinegar) {
      // Lift, pour vinegar & let flask pull cleanly away from crater (~1520ms) before eruption shoots up!
      setHasVinegar(true);
      if (onStepComplete) onStepComplete();
      pourTimeoutRef.current = window.setTimeout(() => {
        sounds.playBubbles();
        setIsErupting(true);
        setIsPouringVinegar(false);
      }, 1520);
    } else {
      // Extra vinegar surge: lift, pour & clear crater first so flying lava never hits the flask!
      setSurgeCount((c) => c + 1);
      pourTimeoutRef.current = window.setTimeout(() => {
        sounds.playBubbles();
        setEruptionProgress((p) => Math.max(0.28, p - 0.38));
        setIsErupting(true);
        setIsPouringVinegar(false);
      }, 1520);
    }
  };

  const handleReset = () => {
    sounds.playClick();
    if (pourTimeoutRef.current) window.clearTimeout(pourTimeoutRef.current);
    setIsPouringVinegar(false);
    setHasBakingSoda(false);
    setHasLavaDye(false);
    setHasVinegar(false);
    setIsErupting(false);
    setEruptionProgress(0);
    setSurgeCount(0);
    setCameraPreset("overview");
  };

  // Authentic scientific telemetry (Baking Soda + Vinegar is genuinely slightly endothermic!)
  const chamberTemp = !isErupting
    ? "22.0°C"
    : `${(22.0 - Math.sin(eruptionProgress * Math.PI * 0.85) * (eruptionPower === "super" ? 3.2 : 2.4)).toFixed(1)}°C`;

  const chamberPh = !hasBakingSoda
    ? "7.0"
    : !isErupting
    ? "8.4"
    : eruptionProgress < 0.85
    ? "5.9"
    : "6.9";

  const maxCo2Ml = eruptionPower === "super" ? 480 : eruptionPower === "strong" ? 340 : 210;
  const co2VolumeMl = isErupting ? Math.round(eruptionProgress * maxCo2Ml) : 0;

  const stepLabel = !hasBakingSoda
    ? "Step 1 of 3"
    : isPouringVinegar
    ? "Pouring..."
    : !isErupting
    ? hasLavaDye
      ? "Step 3 of 3"
      : "Step 2 of 3"
    : eruptionProgress < 1.0
    ? "Erupting!"
    : "Completed";

  const stepGuidance = !hasBakingSoda
    ? "Scoop Baking Soda (NaHCO₃) into the volcanic caldera crater."
    : isPouringVinegar
    ? "Pouring Acetic Acid (Vinegar) into the crater chamber..."
    : !isErupting
    ? !hasLavaDye
      ? "Add Crimson Lava Dye & Soap for glowing frothy lava, or pour Vinegar now!"
      : "Pour Acetic Acid (Vinegar) into the crater to trigger the CO₂ eruption!"
    : eruptionProgress < 1.0
    ? "Acid-Base reaction active! Rapidly expanding CO₂ gas pushes frothy lava down the slopes!"
    : "Eruption complete! Pour an Extra Vinegar Surge or zoom into the Crater Close-Up!";

  return (
    <div className="relative w-full h-auto lg:h-full flex flex-col justify-start lg:justify-between overflow-visible lg:overflow-hidden select-none bg-slate-950 text-slate-100">
      {/* 1. TOP SCIENTIFIC REACTION EQUATION & LIVE INSTRUMENT TELEMETRY BAR */}
      <div className="shrink-0 px-3 py-1.5 bg-slate-900/95 border-b border-slate-800 shadow-sm flex flex-wrap items-center justify-between gap-2 z-10">
        {/* Live Highlighted Chemical Equation */}
        <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-black py-0.5">
          <span
            className={`px-2 py-0.5 rounded-lg border transition-all whitespace-nowrap ${
              hasBakingSoda
                ? "bg-blue-600 text-white border-blue-400 shadow-xs shadow-blue-500/30"
                : "bg-slate-800 text-slate-400 border-slate-700"
            }`}
          >
            NaHCO₃ (Base)
          </span>
          <span className="text-slate-500">+</span>
          <span
            className={`px-2 py-0.5 rounded-lg border transition-all whitespace-nowrap ${
              hasVinegar
                ? "bg-amber-500 text-slate-950 border-amber-300 shadow-xs shadow-amber-500/30"
                : "bg-slate-800 text-slate-400 border-slate-700"
            }`}
          >
            CH₃COOH (Acid)
          </span>
          <span className="text-slate-500">→</span>
          <span
            className={`px-2 py-0.5 rounded-lg border transition-all flex items-center gap-1 whitespace-nowrap ${
              isErupting
                ? "bg-gradient-to-r from-orange-600 to-rose-600 text-white border-orange-400 shadow-sm shadow-orange-500/40 animate-pulse"
                : "bg-slate-800 text-slate-400 border-slate-700"
            }`}
          >
            <Wind className="w-3 h-3 shrink-0" />
            <span>CO₂↑ Gas + H₂O + CH₃COONa</span>
          </span>
        </div>

        {/* Live Lab Sensor Telemetry Readouts */}
        <div className="flex items-center gap-1.5 shrink-0">
          <div className="px-2 py-1 rounded-xl bg-slate-800/90 border border-slate-700 text-[11px] font-black text-sky-300 flex items-center gap-1">
            <Thermometer className="w-3.5 h-3.5 text-sky-400" />
            <span>{chamberTemp}</span>
          </div>

          <div className="px-2 py-1 rounded-xl bg-slate-800/90 border border-slate-700 text-[11px] font-black text-indigo-300 flex items-center gap-1">
            <Gauge className="w-3.5 h-3.5 text-indigo-400" />
            <span>pH {chamberPh}</span>
          </div>

          <div
            className={`px-2.5 py-1 rounded-xl border text-[11px] font-black flex items-center gap-1.5 transition-all ${
              isErupting
                ? "bg-orange-500/20 border-orange-500/50 text-orange-300"
                : "bg-slate-800/90 border-slate-700 text-slate-400"
            }`}
          >
            <span
              className={`w-2 h-2 rounded-full ${
                isErupting ? "bg-orange-400 animate-ping" : "bg-slate-500"
              }`}
            />
            <span>CO₂: {co2VolumeMl} mL</span>
          </div>
        </div>
      </div>

      {/* 2. HIGH-CONTRAST DARK STUDIO 3D VOLCANO STAGE */}
      <div className="relative w-full h-[320px] sm:h-[380px] lg:h-[460px] xl:h-[520px] flex items-center justify-center overflow-hidden bg-[radial-gradient(ellipse_at_center,_#1e293b_0%,_#0f172a_55%,_#020617_100%)]">
        <VolcanoScene3D
          hasBakingSoda={hasBakingSoda}
          hasLavaDye={hasLavaDye}
          hasVinegar={hasVinegar}
          isErupting={isErupting}
          eruptionProgress={eruptionProgress}
          eruptionPower={eruptionPower}
          surgeCount={surgeCount}
          cameraPreset={cameraPreset}
        />

        {/* Top-Left Live Chamber Status Glass Pill */}
        <div className="absolute top-2.5 left-3 z-10 pointer-events-none flex flex-col gap-1 max-w-[calc(100%-8.5rem)] sm:max-w-[55%]">
          <div className="px-2.5 sm:px-3 py-1 rounded-xl bg-slate-900/80 backdrop-blur-md border border-slate-700/80 shadow-md flex items-center gap-2 text-[11px] font-black text-slate-100">
            <span
              className={`w-2 h-2 rounded-full shrink-0 ${
                isErupting
                  ? "bg-orange-500 animate-ping"
                  : hasBakingSoda
                  ? "bg-amber-400 animate-pulse"
                  : "bg-sky-400"
              }`}
            />
            <span className="leading-snug break-words">
              {!hasBakingSoda
                ? "Caldera Chamber: Dry & Ready"
                : !hasVinegar
                ? hasLavaDye
                  ? "Loaded: NaHCO₃ Powder + Crimson Lava Catalyst"
                  : "Loaded: White Sodium Bicarbonate (NaHCO₃)"
                : eruptionProgress >= 1
                ? "Reaction Complete • Effervescent Foam Pooled"
                : `Active Eruption (${Math.round(eruptionProgress * 100)}%) • Endothermic CO₂ Fizz`}
            </span>
          </div>
        </div>

        {/* Top-Right Interactive Camera View Presets */}
        <div className="absolute top-2.5 right-3 z-10 flex items-center gap-1 bg-slate-900/80 backdrop-blur-md p-1 rounded-xl border border-slate-700/80 shadow-md">
          <button
            onClick={() => {
              sounds.playClick();
              setCameraPreset("overview");
            }}
            className={`px-2 py-1 rounded-lg text-[10.5px] font-black flex items-center gap-1 cursor-pointer transition-all ${
              cameraPreset === "overview"
                ? "bg-white text-slate-900 shadow-2xs"
                : "text-slate-300 hover:text-white hover:bg-slate-800"
            }`}
            title="Full Lab Bench View"
          >
            <Eye className="w-3 h-3" />
            <span className="hidden sm:inline">Overview</span>
          </button>
          <button
            onClick={() => {
              sounds.playClick();
              setCameraPreset("crater");
            }}
            className={`px-2 py-1 rounded-lg text-[10.5px] font-black flex items-center gap-1 cursor-pointer transition-all ${
              cameraPreset === "crater"
                ? "bg-orange-500 text-white shadow-2xs"
                : "text-slate-300 hover:text-white hover:bg-slate-800"
            }`}
            title="Zoom into Caldera Mouth"
          >
            <ZoomIn className="w-3 h-3" />
            <span className="hidden sm:inline">Crater</span>
          </button>
          <button
            onClick={() => {
              sounds.playClick();
              setCameraPreset("orbit");
            }}
            className={`px-2 py-1 rounded-lg text-[10.5px] font-black flex items-center gap-1 cursor-pointer transition-all ${
              cameraPreset === "orbit"
                ? "bg-sky-500 text-white shadow-2xs"
                : "text-slate-300 hover:text-white hover:bg-slate-800"
            }`}
            title="Auto-Rotate 360°"
          >
            <Compass className="w-3 h-3" />
            <span className="hidden sm:inline">360°</span>
          </button>
        </div>

        {/* Bottom-Right Subtle Drag Hint */}
        <div className="absolute bottom-2 right-3 z-10 pointer-events-none hidden sm:block">
          <span className="px-2 py-0.5 rounded-lg bg-slate-900/65 border border-slate-700/60 text-[10px] font-bold text-slate-400">
            Drag to inspect 360°
          </span>
        </div>
      </div>

      {/* 3. DEDICATED BOTTOM LABORATORY CONTROL DOCK */}
      <div className="shrink-0 bg-slate-900/95 border-t border-slate-800 shadow-lg px-3 py-1.5 sm:px-4 sm:py-2 flex flex-col gap-1.5 z-10">
        {/* Step Instruction & Live Progress Bar */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-1.5 md:gap-2 text-xs">
          <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-2 min-w-0">
            <span
              className={`px-2.5 py-0.5 rounded-lg text-white font-black text-[10.5px] uppercase tracking-wider shrink-0 self-start sm:self-auto flex items-center gap-1 shadow-2xs ${
                isErupting
                  ? "bg-gradient-to-r from-orange-600 to-rose-600"
                  : hasBakingSoda
                  ? "bg-amber-600"
                  : "bg-blue-600"
              }`}
            >
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-300 animate-pulse" />
              <span>{stepLabel}</span>
            </span>
            <span className="font-bold text-slate-200 leading-snug break-words text-[11px] sm:text-xs">
              {stepGuidance}
            </span>
          </div>

          {isErupting ? (
            <div className="flex items-center gap-2 shrink-0">
              <span className="text-[10.5px] font-black text-orange-300">
                {Math.round(eruptionProgress * 100)}%
              </span>
              <div className="w-24 h-2 bg-slate-800 rounded-full overflow-hidden border border-slate-700">
                <div
                  className="h-full bg-gradient-to-r from-amber-500 via-orange-500 to-rose-500 transition-all duration-150 rounded-full"
                  style={{ width: `${eruptionProgress * 100}%` }}
                />
              </div>
            </div>
          ) : (
            <span className="text-[10.5px] font-medium text-slate-400 italic leading-snug">
              💡 Endothermic acid-base reaction absorbs slight heat & releases CO₂!
            </span>
          )}
        </div>

        {/* Action Reagents & Power Controls */}
        <div className="flex flex-wrap items-center justify-between gap-2 py-0.5">
          <div className="flex flex-wrap items-center gap-1.5">
            {/* Step 1: Baking Soda */}
            <button
              onClick={handleAddBakingSoda}
              disabled={hasBakingSoda}
              className={`px-3 py-1.5 rounded-xl font-black text-xs flex items-center gap-1.5 shadow-xs transition-all cursor-pointer ${
                hasBakingSoda
                  ? "bg-emerald-500/15 text-emerald-300 border border-emerald-500/40 cursor-default"
                  : "bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white animate-pulse"
              }`}
            >
              {hasBakingSoda ? (
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
              ) : (
                <Sparkles className="w-3.5 h-3.5" />
              )}
              <span>{hasBakingSoda ? "Baking Soda Added ✓" : "1. Add Baking Soda 🥄"}</span>
            </button>

            {/* Step 2: Lava Dye & Soap */}
            <button
              onClick={handleAddLavaDye}
              disabled={!hasBakingSoda || hasLavaDye}
              className={`px-3 py-1.5 rounded-xl font-black text-xs flex items-center gap-1.5 shadow-xs transition-all cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
                hasLavaDye
                  ? "bg-rose-500/15 text-rose-300 border border-rose-500/40 cursor-default"
                  : "bg-gradient-to-r from-rose-600 to-pink-600 hover:from-rose-500 hover:to-pink-500 text-white"
              }`}
            >
              <Droplets className="w-3.5 h-3.5" />
              <span>{hasLavaDye ? "Lava Dye Added ✓" : "2. Add Lava Dye 🎨"}</span>
            </button>

            {/* Step 3: Pour Vinegar & Erupt */}
            <button
              onClick={handlePourVinegar}
              disabled={!hasBakingSoda || isPouringVinegar}
              className={`px-3.5 py-1.5 rounded-xl font-black text-xs flex items-center gap-1.5 shadow-md transition-all cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed ${
                hasBakingSoda && !hasVinegar && !isPouringVinegar
                  ? "bg-gradient-to-r from-orange-500 via-red-500 to-rose-600 hover:from-orange-400 hover:to-rose-500 text-white shadow-orange-500/30 animate-bounce"
                  : "bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-400 hover:to-orange-500 text-white"
              }`}
            >
              {isErupting ? <Flame className="w-3.5 h-3.5" /> : <FlaskConical className="w-3.5 h-3.5" />}
              <span>
                {isPouringVinegar
                  ? "Pouring Vinegar into Crater..."
                  : !hasVinegar
                  ? "3. Pour Vinegar & Erupt! 🌋"
                  : "Pour Extra Vinegar Surge 🔥"}
              </span>
            </button>
          </div>

          {/* Right Controls: Eruption Power & Reset */}
          <div className="flex items-center gap-1.5 shrink-0 ml-auto">
            <div className="flex items-center bg-slate-800 p-0.5 rounded-xl border border-slate-700 text-[10.5px] font-black">
              {(["mild", "strong", "super"] as EruptionPower[]).map((pwr) => (
                <button
                  key={pwr}
                  onClick={() => {
                    sounds.playClick();
                    setEruptionPower(pwr);
                  }}
                  className={`px-2 py-1 rounded-lg capitalize transition-all cursor-pointer ${
                    eruptionPower === pwr
                      ? "bg-orange-500 text-white shadow-2xs"
                      : "text-slate-400 hover:text-white"
                  }`}
                >
                  {pwr === "super" ? "Super 🔥" : pwr}
                </button>
              ))}
            </div>

            <button
              onClick={handleReset}
              className="p-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white font-bold text-xs cursor-pointer border border-slate-700 transition-all hover:scale-105 active:scale-95"
              title="Reset Volcano Lab"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
