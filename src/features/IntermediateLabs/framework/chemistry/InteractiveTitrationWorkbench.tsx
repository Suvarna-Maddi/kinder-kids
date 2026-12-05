// framework/chemistry/InteractiveTitrationWorkbench.tsx
// Scientifically exact 3D Volumetric Titration & Standard Solution Preparation Workbench
// for CBSE/NCERT Class 11 (Exp 6.1, 6.3) and Class 12 (Exp 6.1, 6.2) Volumetric Analysis.

import React, { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { Droplets, Flame, Plus, RotateCcw, Scale, CheckCircle2, AlertTriangle } from "lucide-react";
import { ThreeLabCanvas } from "../ThreeLabCanvas";
import {
  createBuretteStand3D,
  createConicalFlask3D,
  createBunsenBurner3D,
  createTripodStand3D,
  createReagentBottle3D,
} from "./chemistryApparatus3D";
import {
  TitrationKind,
  evaluateTitrationState,
  computeStandardSolutionMolarity,
} from "./chemistryEngines";
import type { LabObservationRow, LabCalculationBlock, LabResultCard } from "../PhysicsLabShell";
import type { LiveReactionBanner } from "./ChemistryLabShell";

export interface TitrationConfig {
  kind: TitrationKind;
  titrantName: string;
  titrantFormula: string;
  titrantMolarMass: number;
  titrantColorHex: string;
  analyteName: string;
  analyteFormula: string;
  analyteMolarMass: number;
  standardTargetMolarity: number;
  standardPrepVolMl: number; // 250 mL
  pipetteVolumeMl: number; // 10 mL or 20 mL
  trueUnknownBuretteMolarity: number;
  a1AnalyteFactor: number;
  a2TitrantFactor: number;
  meniscusRule: "Lower Meniscus" | "Upper Meniscus (dark KMnO₄)";
  indicatorLabel: string;
  needsExternalIndicator: boolean;
  needsDiluteH2SO4: boolean;
  needsHeating55C: boolean;
  balancedEquation: string;
  reactantsLabel: string;
  productsLabel: string;
  enableSelfWeighing?: boolean;
}

export interface TitrationTrialRecord {
  id: string;
  initialMl: number;
  finalMl: number;
  titreMl: number;
  status: string;
}

interface InteractiveTitrationWorkbenchProps {
  config: TitrationConfig;
  trials: TitrationTrialRecord[];
  onRecordTrial: (trial: TitrationTrialRecord) => void;
  onLiveReactionChange?: (banner: LiveReactionBanner) => void;
  onWeighedStandard?: (actualMolarity: number, weighedGrams: number) => void;
}

export const InteractiveTitrationWorkbench: React.FC<InteractiveTitrationWorkbenchProps> = ({
  config,
  trials,
  onRecordTrial,
  onLiveReactionChange,
  onWeighedStandard,
}) => {
  const idealMass = Number(
    ((config.standardTargetMolarity * config.analyteMolarMass * config.standardPrepVolMl) / 1000).toFixed(4)
  );
  const [weighedGrams, setWeighedGrams] = useState<number>(idealMass);
  const [standardPrepared, setStandardPrepared] = useState<boolean>(!config.enableSelfWeighing);

  const [initialReading, setInitialReading] = useState<number>(0.0);
  const [volumeAdded, setVolumeAdded] = useState<number>(0.0);
  const [indicatorAdded, setIndicatorAdded] = useState<boolean>(!config.needsExternalIndicator);
  const [acidAdded, setAcidAdded] = useState<boolean>(!config.needsDiluteH2SO4);
  const [tempC, setTempC] = useState<number>(25);
  const [isDripping, setIsDripping] = useState<boolean>(false);

  const stdCalc = useMemo(
    () => computeStandardSolutionMolarity(weighedGrams, config.analyteMolarMass, config.standardPrepVolMl),
    [weighedGrams, config.analyteMolarMass, config.standardPrepVolMl]
  );

  const activeStdMolarity = config.enableSelfWeighing ? stdCalc.actualMolarity : config.standardTargetMolarity;

  const evalState = useMemo(
    () =>
      evaluateTitrationState({
        kind: config.kind,
        standardMolarity: activeStdMolarity,
        pipetteVolumeMl: config.pipetteVolumeMl,
        unknownBuretteMolarity: config.trueUnknownBuretteMolarity,
        volumeAddedMl: volumeAdded,
        indicatorAdded,
        acidAdded,
        temperatureC: tempC,
      }),
    [config, activeStdMolarity, volumeAdded, indicatorAdded, acidAdded, tempC]
  );

  useEffect(() => {
    if (!onLiveReactionChange) return;
    onLiveReactionChange({
      title: `${config.titrantFormula} vs ${config.analyteFormula}`,
      reactants: config.reactantsLabel,
      products: config.productsLabel,
      equation: config.balancedEquation,
      conditions: config.needsHeating55C
        ? `Acidic medium (dil. H₂SO₄), T = ${tempC}°C`
        : config.needsDiluteH2SO4
        ? "Acidic medium (dil. H₂SO₄), Room Temp (25°C)"
        : `${config.indicatorLabel} Indicator, Room Temp`,
      observation: evalState.statusText,
      explanation: evalState.isEndPoint
        ? `Stoichiometric equivalence reached at V₂ = ${volumeAdded.toFixed(1)} mL (${config.meniscusRule}). Record this titre reading!`
        : evalState.warningText || `Current burette reading: ${(initialReading + volumeAdded).toFixed(1)} mL.`,
      accentHex: evalState.flaskColorHex,
    });
  }, [evalState, tempC, volumeAdded, initialReading, config, onLiveReactionChange]);

  const animStateRef = useRef({
    flaskColor: evalState.flaskColorHex,
    flaskOpacity: evalState.flaskOpacity,
    buretteFill: 1,
    flaskFill: 0.35,
    dripping: false,
    heating: false,
    titrantColor: config.titrantColorHex,
  });

  animStateRef.current = {
    flaskColor: evalState.flaskColorHex,
    flaskOpacity: evalState.flaskOpacity,
    buretteFill: Math.max(0.06, 1 - (initialReading + volumeAdded) / 50),
    flaskFill: Math.min(0.88, 0.3 + volumeAdded / 55),
    dripping: isDripping,
    heating: config.needsHeating55C && tempC > 30,
    titrantColor: config.titrantColorHex,
  };

  const addVolume = (deltaMl: number) => {
    setIsDripping(true);
    setVolumeAdded((prev) => Number(Math.min(48 - initialReading, prev + deltaMl).toFixed(2)));
    setTimeout(() => setIsDripping(false), 450);
  };

  const resetFlaskForNextTrial = () => {
    const nextStart = initialReading + volumeAdded > 24 ? 0.0 : Number((initialReading + volumeAdded).toFixed(1));
    setInitialReading(nextStart);
    setVolumeAdded(0);
    setIndicatorAdded(!config.needsExternalIndicator);
    setAcidAdded(!config.needsDiluteH2SO4);
    setTempC(25);
  };

  const handleRecord = () => {
    if (volumeAdded <= 0.1) return;
    const finalMl = Number((initialReading + volumeAdded).toFixed(2));
    onRecordTrial({
      id: `t-${Date.now()}`,
      initialMl: Number(initialReading.toFixed(2)),
      finalMl,
      titreMl: Number(volumeAdded.toFixed(2)),
      status: evalState.isEndPoint
        ? "End Point ✓"
        : evalState.isOverTitrated
        ? "Over-titrated"
        : "Before End Point",
    });
    resetFlaskForNextTrial();
  };

  return (
    <div className="space-y-4">
      {/* Optional Class 12 Self-Weighing Standard Solution Step (CBSE Requirement) */}
      {config.enableSelfWeighing && (
        <div className="bg-white rounded-2xl border border-indigo-200 p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Scale className="w-4 h-4 text-indigo-600" />
              <span className="text-xs sm:text-sm font-black text-indigo-950">
                Part A: Prepare {config.standardPrepVolMl} mL of {config.standardTargetMolarity} M Standard {config.analyteName} by Weighing
              </span>
            </div>
            {standardPrepared && (
              <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[11px] font-black">
                Prepared: {stdCalc.actualMolarity.toFixed(4)} M ✓
              </span>
            )}
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 items-center">
            <div className="md:col-span-2 space-y-1">
              <div className="flex justify-between text-xs font-bold text-slate-700">
                <span>Electronic Balance Mass ({config.analyteFormula}, M = {config.analyteMolarMass} g/mol)</span>
                <span className="font-mono text-indigo-700">{weighedGrams.toFixed(3)} g</span>
              </div>
              <input
                type="range"
                min={Number((idealMass * 0.7).toFixed(3))}
                max={Number((idealMass * 1.3).toFixed(3))}
                step={0.005}
                value={weighedGrams}
                onChange={(e) => {
                  const g = parseFloat(e.target.value);
                  setWeighedGrams(g);
                  setStandardPrepared(false);
                }}
                className="w-full accent-indigo-600 cursor-pointer"
              />
              <div className="text-[11px] text-slate-500">
                Target mass for {config.standardTargetMolarity} M in {config.standardPrepVolMl} mL = <strong>{idealMass.toFixed(3)} g</strong>
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                setStandardPrepared(true);
                onWeighedStandard?.(stdCalc.actualMolarity, weighedGrams);
              }}
              className="px-3.5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-black cursor-pointer"
            >
              Dissolve & Make Up to {config.standardPrepVolMl} mL
            </button>
          </div>
        </div>
      )}

      {/* 3D Burette + Conical Flask Viewport + Bench Controls */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-7">
          <ThreeLabCanvas
            badgeText={`3D Volumetric Titration • ${config.meniscusRule}`}
            statusPill={
              evalState.isEndPoint
                ? `END POINT: ${volumeAdded.toFixed(1)} mL`
                : `Burette: ${(initialReading + volumeAdded).toFixed(1)} mL`
            }
            initialCamera={{ azimuth: 0.25, elevation: 0.18, distance: 7.4, lookAtY: 0.1 }}
            buildScene={(_scene, root) => {
              const stand = createBuretteStand3D(config.titrantColorHex);
              stand.group.position.set(0, -2.4, 0);
              root.add(stand.group);

              const flask = createConicalFlask3D(0.74, 1.55, evalState.flaskColorHex, 0.35);
              flask.group.position.set(0.05, -2.23, 0);
              root.add(flask.group);

              const bottle = createReagentBottle3D(
                config.needsExternalIndicator ? "#fbcfe8" : "#e0f2fe",
                config.needsDiluteH2SO4
              );
              bottle.position.set(2.15, -2.4, -0.35);
              root.add(bottle);

              let burner: ReturnType<typeof createBunsenBurner3D> | null = null;
              if (config.needsHeating55C) {
                const tripod = createTripodStand3D(1.1);
                tripod.position.set(-2.3, -2.4, -0.2);
                root.add(tripod);
                burner = createBunsenBurner3D();
                burner.group.position.set(-2.3, -2.4, -0.2);
                root.add(burner.group);
              }

              let dropY = 1.6;
              return (dt, elapsed) => {
                const st = animStateRef.current;
                stand.setBuretteFill(st.buretteFill, st.titrantColor);
                stand.setStopcockOpen(st.dripping);
                flask.setLiquid(st.flaskFill, st.flaskColor, st.flaskOpacity);

                if (st.dripping) {
                  stand.dropMesh.visible = true;
                  dropY -= dt * 4.5;
                  if (dropY < 0.72) dropY = 1.62;
                  stand.dropMesh.position.y = dropY;
                  // Gentle swirling motion of conical flask
                  flask.group.rotation.y = Math.sin(elapsed * 10) * 0.12;
                  flask.group.position.x = 0.05 + Math.cos(elapsed * 10) * 0.04;
                } else {
                  stand.dropMesh.visible = false;
                  flask.group.rotation.y *= 0.9;
                  flask.group.position.x = 0.05;
                }

                if (burner) {
                  burner.setFlame(st.heating ? 0.75 : 0, 0x38bdf8);
                  burner.animateFlame(elapsed);
                }
              };
            }}
          />
        </div>

        {/* Interactive Titration Controls Panel */}
        <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-4 flex flex-col justify-between gap-3">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-black text-slate-900">Burette & Flask Controls</h3>
              <span className="font-mono text-xs font-black px-2.5 py-1 rounded-lg bg-slate-900 text-emerald-300">
                V = {volumeAdded.toFixed(1)} mL
              </span>
            </div>

            {/* Flask Preparation Checkboxes / Action Buttons */}
            <div className="space-y-2">
              {config.needsExternalIndicator && (
                <button
                  type="button"
                  onClick={() => setIndicatorAdded(true)}
                  disabled={indicatorAdded}
                  className={`w-full px-3 py-2 rounded-xl border text-xs font-black flex items-center justify-between cursor-pointer ${
                    indicatorAdded
                      ? "bg-emerald-50 border-emerald-300 text-emerald-800"
                      : "bg-pink-50 hover:bg-pink-100 border-pink-300 text-pink-900"
                  }`}
                >
                  <span>1. Add 2 Drops {config.indicatorLabel} Indicator</span>
                  {indicatorAdded ? <CheckCircle2 className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
                </button>
              )}

              {config.needsDiluteH2SO4 && (
                <button
                  type="button"
                  onClick={() => setAcidAdded(true)}
                  disabled={acidAdded}
                  className={`w-full px-3 py-2 rounded-xl border text-xs font-black flex items-center justify-between cursor-pointer ${
                    acidAdded
                      ? "bg-emerald-50 border-emerald-300 text-emerald-800"
                      : "bg-amber-50 hover:bg-amber-100 border-amber-300 text-amber-900"
                  }`}
                >
                  <span>Add 1 Test Tube (~10 mL) Dilute H₂SO₄</span>
                  {acidAdded ? <CheckCircle2 className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
                </button>
              )}

              {config.needsHeating55C && (
                <div className="p-2.5 rounded-xl bg-orange-50/70 border border-orange-200 space-y-1.5">
                  <div className="flex items-center justify-between text-xs font-black text-orange-950">
                    <span className="flex items-center gap-1">
                      <Flame className="w-3.5 h-3.5 text-orange-600" />
                      <span>Flask Temperature (Target 50–60°C)</span>
                    </span>
                    <span className="font-mono">{tempC}°C</span>
                  </div>
                  <input
                    type="range"
                    min={25}
                    max={85}
                    step={1}
                    value={tempC}
                    onChange={(e) => setTempC(parseInt(e.target.value, 10))}
                    className="w-full accent-orange-600 cursor-pointer"
                  />
                </div>
              )}
            </div>

            {/* Precision Stopcock Dosing Buttons */}
            <div className="space-y-1.5">
              <div className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                Add {config.titrantFormula} from Burette (Start: {initialReading.toFixed(1)} mL)
              </div>
              <div className="grid grid-cols-4 gap-1.5">
                {[
                  { label: "+5.0 mL", val: 5.0 },
                  { label: "+1.0 mL", val: 1.0 },
                  { label: "+0.5 mL", val: 0.5 },
                  { label: "+0.1 mL", val: 0.1 },
                ].map((btn) => (
                  <button
                    key={btn.label}
                    type="button"
                    disabled={!standardPrepared}
                    onClick={() => addVolume(btn.val)}
                    className="px-2 py-2 rounded-xl bg-slate-900 hover:bg-emerald-700 disabled:opacity-40 text-white text-xs font-mono font-black flex items-center justify-center gap-0.5 cursor-pointer transition-colors"
                  >
                    <Droplets className="w-3 h-3 text-sky-300" />
                    <span>{btn.label}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Live Flask Status Alert */}
            <div
              className={`p-3 rounded-xl border text-xs leading-relaxed ${
                evalState.isEndPoint
                  ? "bg-emerald-50 border-emerald-300 text-emerald-950 font-bold"
                  : evalState.warningText
                  ? "bg-rose-50 border-rose-300 text-rose-900 font-semibold"
                  : "bg-slate-50 border-slate-200 text-slate-700"
              }`}
            >
              {evalState.warningText && (
                <div className="flex items-center gap-1 font-black text-rose-700 mb-1">
                  <AlertTriangle className="w-3.5 h-3.5" />
                  <span>{evalState.warningText}</span>
                </div>
              )}
              <div>{evalState.statusText}</div>
            </div>
          </div>

          {/* Record & Reset Buttons */}
          <div className="flex items-center gap-2 pt-2 border-t border-slate-100">
            <button
              type="button"
              onClick={handleRecord}
              disabled={volumeAdded <= 0.1}
              className="flex-1 px-3 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-40 text-white text-xs font-black cursor-pointer"
            >
              Record Burette Reading ({volumeAdded.toFixed(1)} mL)
            </button>
            <button
              type="button"
              onClick={resetFlaskForNextTrial}
              className="px-3 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold flex items-center gap-1 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Fresh Flask</span>
            </button>
          </div>
        </div>
      </div>

      {/* Quick Trial Summary Strip */}
      {trials.length > 0 && (
        <div className="bg-emerald-50/70 rounded-xl border border-emerald-200 px-3.5 py-2 flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className="font-bold text-emerald-950">
            Recorded Titres ({trials.length}):{" "}
            {trials.map((t, i) => `T${i + 1}=${t.titreMl.toFixed(1)} mL`).join(" • ")}
          </span>
          <span className="font-mono font-black text-emerald-800">
            Standard M₁ = {activeStdMolarity.toFixed(4)} M • V₁ = {config.pipetteVolumeMl} mL
          </span>
        </div>
      )}
    </div>
  );
};

/** Helper to compute CBSE Volumetric Observation Rows, Calculations & Results from recorded trials */
export function buildVolumetricResults(
  config: TitrationConfig,
  trials: TitrationTrialRecord[],
  activeStdMolarity: number
): {
  rows: LabObservationRow[];
  calculations: LabCalculationBlock[];
  results: LabResultCard[];
  concordantMl: number | null;
  measuredMolarity: number | null;
  measuredStrengthGL: number | null;
} {
  const rows: LabObservationRow[] = trials.map((t) => ({
    id: t.id,
    cells: {
      pipetteVol: `${config.pipetteVolumeMl.toFixed(1)} mL`,
      initial: `${t.initialMl.toFixed(2)} mL`,
      final: `${t.finalMl.toFixed(2)} mL`,
      titre: `${t.titreMl.toFixed(2)} mL`,
      status: t.status,
    },
  }));

  // Find concordant volume (two readings within ±0.2 mL) or mean of endpoint readings
  const validTrials = trials.filter((t) => t.status.includes("End Point"));
  const pool = validTrials.length > 0 ? validTrials : trials;
  let concordantMl: number | null = null;
  if (pool.length >= 2) {
    for (let i = pool.length - 1; i >= 1; i--) {
      if (Math.abs(pool[i].titreMl - pool[i - 1].titreMl) <= 0.25) {
        concordantMl = Number(((pool[i].titreMl + pool[i - 1].titreMl) / 2).toFixed(2));
        break;
      }
    }
  }
  if (concordantMl === null && pool.length > 0) {
    concordantMl = Number(
      (pool.reduce((s, t) => s + t.titreMl, 0) / pool.length).toFixed(2)
    );
  }

  if (concordantMl === null || concordantMl <= 0) {
    return {
      rows,
      calculations: [],
      results: [
        {
          label: `Molarity of ${config.titrantFormula}`,
          value: "Pending Titration",
          subtext: "Record at least 2 concordant endpoint readings in the 3D lab.",
          tone: "blue",
        },
      ],
      concordantMl: null,
      measuredMolarity: null,
      measuredStrengthGL: null,
    };
  }

  // a1 * M1 * V1 = a2 * M2 * V2  => M2 = (a1 * M1 * V1) / (a2 * V2)
  const measuredMolarity = Number(
    ((config.a1AnalyteFactor * activeStdMolarity * config.pipetteVolumeMl) /
      (config.a2TitrantFactor * concordantMl)).toFixed(4)
  );
  const measuredStrengthGL = Number((measuredMolarity * config.titrantMolarMass).toFixed(3));

  const calculations: LabCalculationBlock[] = [
    {
      title: "1. Concordant Burette Volume (V₂)",
      formula: "V₂ = Mean of two concordant endpoint titre readings",
      substitution: `Recorded titres: ${trials.map((t) => `${t.titreMl.toFixed(2)} mL`).join(", ")}`,
      result: `V₂ = ${concordantMl.toFixed(2)} mL`,
    },
    {
      title: `2. Molarity of Given ${config.titrantName} (M₂)`,
      formula: `a₁ M₁ V₁ = a₂ M₂ V₂  ⇒  M₂ = (${config.a1AnalyteFactor} × M₁ × V₁) / (${config.a2TitrantFactor} × V₂)`,
      substitution: `M₂ = (${config.a1AnalyteFactor} × ${activeStdMolarity.toFixed(4)} × ${config.pipetteVolumeMl.toFixed(1)}) / (${config.a2TitrantFactor} × ${concordantMl.toFixed(2)})`,
      result: `M₂ = ${measuredMolarity.toFixed(4)} mol L⁻¹ (M)`,
    },
    {
      title: `3. Strength of Given ${config.titrantName} (g/L)`,
      formula: `Strength = Molarity (M₂) × Molar Mass (${config.titrantMolarMass} g/mol)`,
      substitution: `Strength = ${measuredMolarity.toFixed(4)} × ${config.titrantMolarMass}`,
      result: `${measuredStrengthGL.toFixed(3)} g L⁻¹`,
    },
  ];

  const results: LabResultCard[] = [
    {
      label: "Concordant Volume (V₂)",
      value: `${concordantMl.toFixed(2)} mL`,
      subtext: `${config.meniscusRule} • ${trials.length} trials`,
      tone: "blue",
    },
    {
      label: `Molarity of ${config.titrantFormula}`,
      value: `${measuredMolarity.toFixed(4)} M`,
      subtext: `Against ${activeStdMolarity.toFixed(4)} M ${config.analyteFormula}`,
      tone: "emerald",
    },
    {
      label: `Strength of ${config.titrantFormula}`,
      value: `${measuredStrengthGL.toFixed(3)} g/L`,
      subtext: `Molar Mass = ${config.titrantMolarMass} g mol⁻¹`,
      tone: "indigo",
    },
  ];

  return { rows, calculations, results, concordantMl, measuredMolarity, measuredStrengthGL };
}
