// experiments/chemistry12/Exp04ThiosulphateKinetics.tsx
// CBSE 2026-27 Section B.1 | NCERT Class 12 Lab Manual Exp 2.1 (lelm102.pdf pp. 1-4)
// Effect of Concentration and Temperature on Rate of Reaction Between Sodium Thiosulphate (Na2S2O3) and HCl.

import React, { useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { ThreeLabCanvas } from "../../framework/ThreeLabCanvas";
import { ChemistryLabShell } from "../../framework/chemistry/ChemistryLabShell";
import { createConicalFlask3D, createBunsenBurner3D } from "../../framework/chemistry/chemistryApparatus3D";
import { computeThiosulphateKinetics } from "../../framework/chemistry/chemistryEngines";
import type { LabObservationRow, LabCalculationBlock, LabResultCard } from "../../framework/PhysicsLabShell";
import type { PhysicsGraphSpec } from "../../framework/PhysicsGraphEngine";

export const Exp04ThiosulphateKinetics: React.FC = () => {
  const [mode, setMode] = useState<"guided" | "independent">("guided");
  const [guidedDone, setGuidedDone] = useState(false);
  const [indDone, setIndDone] = useState(false);

  const [studyMode, setStudyMode] = useState<"conc" | "temp">("conc");
  const [volThioMl, setVolThioMl] = useState<number>(50); // 10, 20, 30, 40, 50 mL of 0.1 M Na2S2O3
  const [tempC, setTempC] = useState<number>(25); // 25..60°C
  const [turbidityProgress, setTurbidityProgress] = useState<number>(0);
  const [trials, setTrials] = useState<{ mode: "conc" | "temp"; conc: number; temp: number; time: number; rate: number }[]>([]);
  const [rows, setRows] = useState<LabObservationRow[]>([]);

  const kin = computeThiosulphateKinetics(volThioMl, tempC);
  const waterMl = 50 - volThioMl;

  const sceneRef = useRef({ turbidity: turbidityProgress, tempC });
  sceneRef.current = { turbidity: turbidityProgress, tempC };

  const runClockAndRecord = () => {
    setTurbidityProgress(1);
    setTrials((prev) => [...prev, { mode: studyMode, conc: kin.concentrationM, temp: tempC, time: kin.timeSec, rate: kin.rateInvT }]);
    setRows((prev) => [
      ...prev,
      {
        id: `th-${Date.now()}`,
        cells: {
          study: studyMode === "conc" ? "Concentration" : "Temperature",
          mix: `${volThioMl} mL Na₂S₂O₃ + ${waterMl} mL H₂O`,
          conc: `${kin.concentrationM.toFixed(3)} M`,
          temp: `${tempC} °C`,
          time: `${kin.timeSec.toFixed(1)} s`,
          rate: `${kin.rateInvT.toFixed(4)} s⁻¹`,
        },
      },
    ]);
  };

  const graphs: PhysicsGraphSpec[] = useMemo(() => {
    const concPts = trials.filter((t) => t.mode === "conc").sort((a, b) => a.conc - b.conc);
    const tempPts = trials.filter((t) => t.mode === "temp").sort((a, b) => a.temp - b.temp);
    const out: PhysicsGraphSpec[] = [];
    if (concPts.length >= 2) {
      out.push({
        id: "thio-conc-graph",
        title: "Reaction Rate (1/t) vs Concentration of Na₂S₂O₃ (Linear → First Order)",
        xLabel: "[Na₂S₂O₃]",
        yLabel: "Rate (1/t)",
        xUnit: "M",
        yUnit: "s⁻¹",
        points: concPts.map((p) => ({ x: p.conc, y: p.rate })),
        mode: "linear",
      });
    }
    if (tempPts.length >= 2) {
      out.push({
        id: "thio-temp-graph",
        title: "Reaction Rate (1/t) vs Temperature (Arrhenius Exponential Acceleration)",
        xLabel: "Temperature",
        yLabel: "Rate (1/t)",
        xUnit: "°C",
        yUnit: "s⁻¹",
        points: tempPts.map((p) => ({ x: p.temp, y: p.rate })),
        mode: "curve",
      });
    }
    return out;
  }, [trials]);

  const calculations: LabCalculationBlock[] = useMemo(
    () =>
      trials.length === 0
        ? []
        : [
            {
              title: "Rate Law & Arrhenius Kinetic Evaluation",
              formula: "Rate ∝ 1/t = k · [S₂O₃²⁻]  (and k = A · e^(−Ea/RT))",
              substitution: `At [Na₂S₂O₃] = ${kin.concentrationM.toFixed(3)} M, T = ${tempC}°C: Cross mark obscured in t = ${kin.timeSec.toFixed(1)} s`,
              result: `Relative Rate (1/t) = ${kin.rateInvT.toFixed(4)} s⁻¹`,
            },
          ],
    [trials.length, kin, tempC]
  );

  const results: LabResultCard[] = [
    { label: "Cross-Mark Disappearance Time", value: `${kin.timeSec.toFixed(1)} s`, subtext: `[Na₂S₂O₃] = ${kin.concentrationM.toFixed(3)} M at ${tempC}°C`, tone: "emerald" },
    { label: "Reaction Rate (1/t)", value: `${kin.rateInvT.toFixed(4)} s⁻¹`, subtext: "Directly proportional to [S₂O₃²⁻]; ~2× faster per +10°C", tone: "blue" },
  ];

  return (
    <ChemistryLabShell
      experimentNumber={4}
      code="C12-E04"
      cbseSection="B.1"
      sourcePdfRef="NCERT Class XII Chemistry Lab Manual Exp 2.1 (lelm102.pdf pp. 1–4)"
      overviewSummary="Study how both reactant concentration ([Na₂S₂O₃]) and temperature (25°C–60°C) govern the rate of colloidal sulphur precipitation in Na₂S₂O₃ + 2 HCl by timing the exact disappearance of a dark cross mark beneath the flask."
      aim="To study the effect of (a) concentration and (b) temperature on the rate of reaction between sodium thiosulphate (Na₂S₂O₃) and hydrochloric acid (HCl)."
      chemicals={[
        { name: "0.1 M Sodium Thiosulphate (Na₂S₂O₃)", spec: "10, 20, 30, 40, 50 mL aliquots" },
        { name: "1.0 M Hydrochloric Acid (HCl)", spec: "10 mL fixed volume per trial" },
        { name: "Distilled Water", spec: "Makes total volume strictly 60 mL in every trial" },
      ]}
      apparatus={[
        { name: "250 mL Conical Flask over White Tile with Cross (✗)", spec: "Viewed vertically from above" },
        { name: "Stopwatch, Thermometer & Water Bath", spec: "For temperature-variation series (25–60°C)" },
      ]}
      theory={[
        "Sodium thiosulphate reacts with HCl to precipitate insoluble yellow-white colloidal sulphur: Na₂S₂O₃(aq) + 2 HCl(aq) → 2 NaCl(aq) + SO₂(g) + H₂O(l) + S(s)↓.",
        "Because the same mass of sulphur is needed to obscure the cross mark in identical flasks, 1/t directly measures reaction rate. Plotting 1/t vs [Na₂S₂O₃] yields a straight line (first order), and raising temperature by 10°C roughly doubles rate per Arrhenius kinetics.",
      ]}
      equations={[
        { title: "Colloidal Sulphur Precipitation Reaction", equation: "Na₂S₂O₃(aq) + 2 HCl(aq) → 2 NaCl(aq) + SO₂(g) + H₂O(l) + S(colloidal ↓)", conditions: `[Na₂S₂O₃] = ${kin.concentrationM.toFixed(3)} M, T = ${tempC}°C`, observation: `Pale yellow colloidal sulphur obscures the ✗ mark completely in ${kin.timeSec.toFixed(1)} s.` },
      ]}
      formulae={[
        { name: "Relative Reaction Rate", formula: "Rate ∝ 1 / t", units: "s⁻¹", notes: "Straight line vs [Na₂S₂O₃]" },
        { name: "Arrhenius Equation", formula: "k = A · exp(−Ea / RT)", units: "s⁻¹", notes: "Rate ~doubles for every +10°C rise" },
      ]}
      procedure={[
        "Part A (Concentration): Prepare 5 flasks with 10, 20, 30, 40, and 50 mL of 0.1 M Na₂S₂O₃ diluted with water to 50 mL each at 25°C.",
        "Place the flask over a white tile marked with a dark ✗, add 10 mL of 1.0 M HCl, start the stopwatch immediately, swirl, and stop when the ✗ just becomes invisible from above.",
        "Part B (Temperature): Fix 50 mL of 0.1 M Na₂S₂O₃, warm successively to 25°C, 35°C, 45°C, 55°C, add 10 mL HCl, and record disappearance times.",
        "Plot 1/t vs [Na₂S₂O₃] and 1/t vs Temperature.",
      ]}
      precautions={[
        "Use the same conical flask (cleaned thoroughly after every trial) and the same ✗ tile for consistent optical depth.",
        "Start the stopwatch the instant half of the HCl has been poured into the flask.",
      ]}
      sourcesOfError={[
        "Residual sulphur film coating the flask bottom makes subsequent trials appear artificially faster.",
      ]}
      vivaQuestions={[
        {
          id: "c12e4-v1",
          topic: "Rate Measurement",
          question: "Why is 1/t taken as a direct measure of the rate of reaction between Na₂S₂O₃ and HCl?",
          options: ["Because time is negative", "The exact same fixed amount of colloidal sulphur obscures the ✗ mark in every trial, so Rate = Δ[S]/t ∝ 1/t", "HCl is a catalyst", "Temperature is constant"],
          correctIndex: 1,
          modelAnswer: "Since a constant threshold mass of precipitated sulphur hides the cross mark each time, average rate = constant/t ∝ 1/t.",
          explanation: "Valid only when identical flask diameter, cross mark, and total volume (60 mL) are maintained.",
        },
        {
          id: "c12e4-v2",
          topic: "Temperature Coefficient",
          question: "How does raising the reaction temperature by 10°C affect the disappearance time t?",
          options: ["Time doubles", "Time drops roughly by half (rate approximately doubles)", "Time stays identical", "Reaction reverses"],
          correctIndex: 1,
          modelAnswer: "Higher kinetic energy dramatically increases the fraction of molecules exceeding activation energy Ea, roughly doubling rate (halving t) per 10°C rise.",
          explanation: "Classic Arrhenius temperature coefficient ≈ 2.",
        },
      ]}
      learningMode={mode}
      onChangeLearningMode={setMode}
      guidedSteps={[
        { title: "Study Concentration Effect (3+ Trials)", instruction: "Keep 'Part A: Concentration' at 25°C and run trials at 20 mL, 35 mL, and 50 mL Na₂S₂O₃ to plot the linear 1/t vs [Na₂S₂O₃] graph.", hint: "Record ≥ 3 Concentration trials.", isComplete: trials.filter((t) => t.mode === "conc").length >= 3 },
        { title: "Study Temperature Effect (3+ Trials)", instruction: "Switch to 'Part B: Temperature' (fixed 50 mL) and record trials at 25°C, 40°C, and 55°C.", hint: "Record ≥ 3 Temperature trials.", isComplete: trials.filter((t) => t.mode === "temp").length >= 3 },
      ]}
      guidedCompleted={guidedDone}
      onCompleteGuided={() => setGuidedDone(true)}
      independentChallenge={{
        prompt: "At 25°C, 50 mL of 0.1 M Na₂S₂O₃ obscures the cross mark in 38.0 s. Calculate the relative rate (1/t) and predict the disappearance time when concentration is halved to 25 mL (0.05 M) at 25°C.",
        numericFields: [
          { key: "r1", label: "Rate (1/t) at 0.10 M", unit: "s⁻¹", expected: 0.0263, tolerance: 0.002, hint: "1 / 38.0" },
          { key: "t2", label: "Predicted Time at Half Concentration (0.05 M)", unit: "s", expected: 76.0, tolerance: 2.0, hint: "First-order: halving concentration doubles time t." },
        ],
      }}
      independentPassed={indDone}
      onIndependentPassed={() => setIndDone(true)}
      liveReaction={{
        title: `Na₂S₂O₃ + HCl Kinetics (${studyMode === "conc" ? "Concentration" : "Temperature"} Series)`,
        reactants: `${volThioMl} mL 0.1 M Na₂S₂O₃ + ${waterMl} mL H₂O + 10 mL 1.0 M HCl`,
        products: "2 NaCl + SO₂↑ + H₂O + Colloidal Sulphur (S↓)",
        equation: "S₂O₃²⁻(aq) + 2 H⁺(aq) → SO₂(g) + H₂O(l) + S(s)↓",
        conditions: `[Na₂S₂O₃] = ${kin.concentrationM.toFixed(3)} M • T = ${tempC}°C`,
        observation: turbidityProgress > 0.5 ? `Yellow-white colloidal sulphur obscured the ✗ mark in ${kin.timeSec.toFixed(1)} s (1/t = ${kin.rateInvT.toFixed(4)} s⁻¹)!` : "Clear solution — click 'Add 10 mL HCl & Time Cross Mark' to run trial.",
        explanation: "Higher [S₂O₃²⁻] or higher temperature accelerates colloidal sulphur nucleation.",
        accentHex: "#eab308",
      }}
      renderVirtualLab={() => (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          <div className="lg:col-span-7">
            <ThreeLabCanvas
              badgeText="3D Kinetics Flask Over Cross-Mark Tile (✗)"
              statusPill={`t = ${kin.timeSec.toFixed(1)} s • 1/t = ${kin.rateInvT.toFixed(4)} s⁻¹`}
              initialCamera={{ azimuth: 0.25, elevation: 0.35, distance: 6.2, lookAtY: -0.9 }}
              buildScene={(_scene, root) => {
                // White tile with dark cross (X) under conical flask
                const tile = new THREE.Mesh(
                  new THREE.BoxGeometry(2.1, 0.08, 2.1),
                  new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.2 })
                );
                tile.position.set(0, -2.36, 0);
                root.add(tile);

                const crossMat = new THREE.MeshBasicMaterial({ color: 0x0f172a });
                const bar1 = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.02, 0.09), crossMat);
                bar1.position.set(0, -2.31, 0);
                bar1.rotation.y = Math.PI / 4;
                root.add(bar1);
                const bar2 = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.02, 0.09), crossMat);
                bar2.position.set(0, -2.31, 0);
                bar2.rotation.y = -Math.PI / 4;
                root.add(bar2);

                const flask = createConicalFlask3D(0.85, 1.75, "#e0f2fe", 0.58);
                flask.group.position.set(0, -2.3, 0);
                root.add(flask.group);

                const burner = createBunsenBurner3D();
                burner.group.position.set(2.1, -2.4, 0);
                root.add(burner.group);

                return (_dt, elapsed) => {
                  const st = sceneRef.current;
                  const hex = st.turbidity > 0.5 ? "#fef08a" : "#e0f2fe";
                  flask.setLiquid(0.58, hex, st.turbidity > 0.5 ? 0.96 : 0.42);
                  flask.setPrecipitate(st.turbidity > 0.5 ? 0.85 : 0, "#fde047");
                  burner.setFlame(st.tempC > 26 ? 0.65 : 0, 0x38bdf8);
                  burner.animateFlame(elapsed);
                };
              }}
            />
          </div>

          <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-4 flex flex-col justify-between gap-3">
            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setStudyMode("conc");
                    setTempC(25);
                    setTurbidityProgress(0);
                  }}
                  className={`py-2 rounded-xl border text-xs font-black cursor-pointer ${studyMode === "conc" ? "bg-emerald-600 text-white border-emerald-600" : "bg-slate-50 border-slate-200 text-slate-700"}`}
                >
                  Part A: Concentration
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setStudyMode("temp");
                    setVolThioMl(50);
                    setTurbidityProgress(0);
                  }}
                  className={`py-2 rounded-xl border text-xs font-black cursor-pointer ${studyMode === "temp" ? "bg-orange-600 text-white border-orange-600" : "bg-slate-50 border-slate-200 text-slate-700"}`}
                >
                  Part B: Temperature
                </button>
              </div>

              {studyMode === "conc" ? (
                <label className="block text-xs font-bold text-slate-700">
                  Volume of 0.1 M Na₂S₂O₃: <span className="font-mono text-emerald-700">{volThioMl} mL</span> (+ {waterMl} mL H₂O ⇒ {kin.concentrationM.toFixed(3)} M)
                  <input type="range" min={10} max={50} step={5} value={volThioMl} onChange={(e) => { setVolThioMl(parseInt(e.target.value, 10)); setTurbidityProgress(0); }} className="w-full accent-emerald-600 mt-1" />
                </label>
              ) : (
                <label className="block text-xs font-bold text-slate-700">
                  Water Bath Temperature (50 mL 0.1 M Na₂S₂O₃): <span className="font-mono text-orange-700">{tempC} °C</span>
                  <input type="range" min={25} max={60} step={5} value={tempC} onChange={(e) => { setTempC(parseInt(e.target.value, 10)); setTurbidityProgress(0); }} className="w-full accent-orange-600 mt-1" />
                </label>
              )}

              <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs space-y-1">
                <div className="font-black text-amber-950">Stopwatch Prediction</div>
                <div>Disappearance Time (t): <strong className="font-mono">{kin.timeSec.toFixed(1)} s</strong> • Rate (1/t): <strong className="font-mono">{kin.rateInvT.toFixed(4)} s⁻¹</strong></div>
              </div>
            </div>

            <button
              type="button"
              onClick={runClockAndRecord}
              className="w-full px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black cursor-pointer"
            >
              Add 10 mL 1.0 M HCl, Time ✗ Mark & Record
            </button>
          </div>
        </div>
      )}
      observationColumns={[
        { key: "study", label: "Series" },
        { key: "mix", label: "Flask Mixture" },
        { key: "conc", label: "[Na₂S₂O₃]", align: "right" },
        { key: "temp", label: "Temp", align: "right" },
        { key: "time", label: "Time (t)", align: "right" },
        { key: "rate", label: "Rate (1/t)", align: "right" },
      ]}
      observationRows={rows}
      onDeleteRow={(id) => setRows((prev) => prev.filter((r) => r.id !== id))}
      onClearRows={() => {
        setRows([]);
        setTrials([]);
      }}
      calculations={calculations}
      graphs={graphs}
      results={results}
    />
  );
};
