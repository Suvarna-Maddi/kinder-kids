// experiments/physics11/Exp14NewtonsCooling.tsx
// Experiment 14 (E14): Study of Relationship Between Temperature of a Hot Body
// and Time by Plotting a Cooling Curve (NCERT kelm107.pdf, pp. 1-5).

import React, { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { Play, Pause, RotateCcw, Plus, Flame } from "lucide-react";
import { PhysicsLabShell, LabObservationRow } from "../../framework/PhysicsLabShell";
import { ThreeLabCanvas } from "../../framework/ThreeLabCanvas";
import { PhysicsGraphSpec, computeLinearRegression } from "../../framework/PhysicsGraphEngine";
import {
  E14_COOLING_K_PER_MIN,
  E14_INIT_TEMP_C,
  E14_ROOM_TEMP_C,
  computeCoolingTemperature,
} from "./engines/batch4Engines";

interface E14Row {
  id: string;
  timeMin: number;
  tempC: number;
  excessC: number;
  log10Excess: number;
}

export const Exp14NewtonsCooling: React.FC = () => {
  const [learningMode, setLearningMode] = useState<"guided" | "independent">("guided");
  const [timeMin, setTimeMin] = useState<number>(0);
  const [running, setRunning] = useState(false);
  const [speedMult, setSpeedMult] = useState<number>(60); // 60× => 1 sim min per second!
  const [guidedDone, setGuidedDone] = useState(false);
  const [indDone, setIndDone] = useState(false);
  const [rows, setRows] = useState<E14Row[]>([]);

  const st = useMemo(() => computeCoolingTemperature(timeMin), [timeMin]);
  const liveRef = useRef({ tempC: st.tempC, running });
  liveRef.current = { tempC: st.tempC, running };

  useEffect(() => {
    if (!running) return;
    let last = performance.now();
    const id = setInterval(() => {
      const now = performance.now();
      const dtMin = (((now - last) / 1000) * speedMult) / 60;
      last = now;
      setTimeMin((prev) => {
        const next = Math.min(26, prev + dtMin);
        if (next >= 26) setRunning(false);
        return next;
      });
    }, 50);
    return () => clearInterval(id);
  }, [running, speedMult]);

  const handleRecord = () => {
    setRows((prev) => [
      ...prev,
      {
        id: `e14-${Date.now()}`,
        timeMin: st.timeMin,
        tempC: st.tempC,
        excessC: st.excessTempC,
        log10Excess: st.log10Excess,
      },
    ]);
  };

  const logPts = rows.map((r) => ({ x: r.timeMin, y: r.log10Excess }));
  const regLog = computeLinearRegression(logPts);
  const kEstimated = regLog ? Number((-regLog.slope * 2.303).toFixed(4)) : null;

  const graphs: PhysicsGraphSpec[] = [
    {
      id: "e14-cooling-curve",
      title: "Graph 1: Cooling Curve — Excess Temp (θ − θ₀) vs Time (t)",
      xLabel: "Time t",
      xUnit: "min",
      yLabel: "Excess Temp (θ − θ₀)",
      yUnit: "°C",
      mode: "curve",
      points: rows.map((r) => ({ x: r.timeMin, y: r.excessC })),
      includeOrigin: true,
      interpretation: () =>
        "Exponentially falling cooling curve shows that rate of cooling (−dθ/dt) is steepest when excess temperature is highest and slows down asymptotically toward room temperature θ₀.",
    },
    {
      id: "e14-log-curve",
      title: "Graph 2: log₁₀(θ − θ₀) vs Time (t) — Linear Verification",
      xLabel: "Time t",
      xUnit: "min",
      yLabel: "log₁₀(θ − θ₀)",
      yUnit: "log °C",
      mode: "linear",
      points: logPts,
      includeOrigin: false,
      interpretation: (r) =>
        r
          ? `Straight line with negative slope verifies Newton's Law of Cooling! Decay constant k = −2.303 × slope = ${(-r.slope * 2.303).toFixed(4)} min⁻¹ (R² = ${r.rSquared.toFixed(4)}).`
          : "Record ≥ 3 cooling intervals to plot log₁₀(θ − θ₀) vs t.",
    },
  ];

  const obsRows: LabObservationRow[] = rows.map((r) => ({
    id: r.id,
    cells: {
      t: r.timeMin.toFixed(1),
      theta: r.tempC.toFixed(2),
      excess: r.excessC.toFixed(2),
      log: r.log10Excess.toFixed(3),
    },
  }));

  return (
    <PhysicsLabShell
      experimentNumber={14}
      code="E14"
      sourcePdfRef="NCERT Class 11 Physics Lab Manual (2025–26) • kelm107.pdf, pp. 1–5 (Manual pp. 104–108)"
      overviewSummary="Fill a 3D copper calorimeter inside a double-walled cooling enclosure with hot water (82 °C), stir continuously while recording temperature vs time, and plot both the exponential Cooling Curve and linear log₁₀(θ − θ₀) vs t graph."
      aim="To study the relationship between the temperature of a hot body and time by plotting a cooling curve."
      apparatus={[
        { name: "Copper Calorimeter with Stirrer & Lid", spec: "Filled with hot water initially at θᵢ = 82.0 °C" },
        { name: "Double-Walled Cooling Enclosure", spec: "Maintains constant ambient temperature θ₀ = 26.0 °C" },
        { name: "Precision Thermometer & Stopclock", spec: "0.1 °C temperature resolution, time in minutes" },
      ]}
      apparatusExplanation={[
        "The double-walled enclosure shields the copper calorimeter from sudden air drafts so ambient temperature θ₀ remains steady.",
        "Continuous gentle stirring ensures uniform water temperature throughout the calorimeter.",
      ]}
      theory={[
        "Newton's Law of Cooling states that for modest temperature excesses, the rate of loss of heat (and rate of cooling) is directly proportional to the temperature difference between the body and its surroundings: −dθ/dt = k(θ − θ₀).",
        "Integrating yields θ(t) = θ₀ + (θᵢ − θ₀)e^(−kt), and taking base-10 logarithms gives log₁₀(θ − θ₀) = −(k / 2.303)t + c — a straight line with negative slope.",
      ]}
      formulae={[
        { name: "Newton's Law of Cooling", formula: "−dθ / dt = k (θ − θ₀)", units: "°C/min" },
        { name: "Exponential Decay", formula: "θ(t) = θ₀ + (θᵢ − θ₀) e^(−kt)", units: "°C" },
        { name: "Logarithmic Linear Form", formula: "log₁₀(θ − θ₀) = −(k / 2.303) t + c", units: "k in min⁻¹" },
      ]}
      procedure={[
        "Note steady room/enclosure temperature θ₀ = 26.0 °C and start with hot water at 82.0 °C (t = 0 min).",
        "Start the cooling clock and record temperature θ at regular intervals (e.g., t = 0, 3, 6, 10, 15, 22 min) while stirring.",
        "Compute excess temperature (θ − θ₀) and log₁₀(θ − θ₀) for every interval.",
        "Inspect both the exponential Cooling Curve and straight-line log₁₀(θ − θ₀) vs t graph.",
      ]}
      precautions={[
        "Stir the hot water gently and continuously so no temperature gradient forms.",
        "Keep the enclosure away from fans or open windows so θ₀ stays constant.",
      ]}
      sourcesOfError={[
        "Drafts changing convective cooling rate k mid-experiment.",
        "Failure to stir water before reading the thermometer.",
      ]}
      discussion={[
        "The cooling curve approaches θ₀ asymptotically; cooling is fastest initially (largest ΔT) and slowest near room temperature.",
      ]}
      selfAssessment={[
        "Why does the slope of the cooling curve become flatter as time increases?",
        "How do you extract cooling constant k from the log₁₀(θ − θ₀) vs t graph?",
      ]}
      vivaQuestions={[
        {
          id: "e14-q1",
          topic: "Rate of Cooling",
          question: "According to Newton's Law of Cooling, the rate of cooling of a hot body is directly proportional to:",
          options: [
            "Excess temperature above surroundings (θ − θ₀)",
            "Absolute temperature θ alone",
            "Time elapsed t",
            "Mass of the thermometer",
          ],
          correctIndex: 0,
          modelAnswer: "Rate of cooling −dθ/dt = k(θ − θ₀), directly proportional to temperature excess over constant ambient θ₀.",
          explanation: "Valid for small-to-moderate excess temperatures under steady convection.",
        },
        {
          id: "e14-q2",
          topic: "Log Graph",
          question: "What is the slope of the straight-line graph plotted between log₁₀(θ − θ₀) and time t?",
          options: ["−k / 2.303", "+k", "θ₀", "Zero"],
          correctIndex: 0,
          modelAnswer: "Converting ln(θ − θ₀) = −kt + C to base-10 log divides slope by ln(10) ≈ 2.303, giving slope = −k / 2.303.",
          explanation: "Thus k = −2.303 × slope.",
        },
      ]}
      learningMode={learningMode}
      onChangeLearningMode={setLearningMode}
      guidedSteps={[
        {
          title: "Record Initial Hot Water Reading (t = 0 min)",
          instruction: "Record the starting temperature θ = 82.0 °C at t = 0 min.",
          hint: "Click 'Record Temp Snapshot' at t = 0.",
          isComplete: rows.length >= 1,
        },
        {
          title: "Run Cooling Clock & Record ≥ 5 Time Intervals",
          instruction: "Start the cooling clock and record snapshots across 0–22 minutes (e.g., every 4 min).",
          hint: `Recorded ${rows.length}/5 snapshots.`,
          isComplete: rows.length >= 5,
        },
        {
          title: "Analyze Exponential & Logarithmic Cooling Graphs",
          instruction: "Inspect the Cooling Curve and linear log₁₀(θ − θ₀) vs t plot below.",
          hint: "Record ≥ 3 timestamps to compute k.",
          isComplete: kEstimated !== null && rows.length >= 5,
        },
      ]}
      guidedCompleted={guidedDone}
      onCompleteGuided={() => setGuidedDone(true)}
      independentChallenge={{
        prompt: `At t = ${st.timeMin} min, water temperature is θ = ${st.tempC} °C (Room θ₀ = ${E14_ROOM_TEMP_C} °C). Calculate excess temperature (θ − θ₀) and log₁₀(θ − θ₀).`,
        fields: [
          {
            key: "exc",
            label: "Excess Temp (θ − θ₀)",
            unit: "°C",
            expected: st.excessTempC,
            tolerance: 0.25,
            hint: `${st.tempC} − ${E14_ROOM_TEMP_C} = ${st.excessTempC.toFixed(2)} °C.`,
          },
          {
            key: "log",
            label: "log₁₀(θ − θ₀)",
            unit: "log °C",
            expected: st.log10Excess,
            tolerance: 0.03,
            hint: `log₁₀(${st.excessTempC.toFixed(2)}) = ${st.log10Excess.toFixed(3)}.`,
          },
        ],
      }}
      independentPassed={indDone}
      onIndependentPassed={() => {
        setIndDone(true);
        handleRecord();
      }}
      observationColumns={[
        { key: "t", label: "Time t (min)", align: "right" },
        { key: "theta", label: "Temp θ (°C)", align: "right" },
        { key: "excess", label: "θ − θ₀ (°C)", align: "right" },
        { key: "log", label: "log₁₀(θ − θ₀)", align: "right" },
      ]}
      observationRows={obsRows}
      onDeleteRow={(id) => setRows((p) => p.filter((x) => x.id !== id))}
      onClearRows={() => setRows([])}
      minTrialsRecommended={5}
      graphs={graphs}
      calculations={
        kEstimated && regLog
          ? [
              {
                title: "Cooling Constant k from log₁₀(θ − θ₀) vs t Graph",
                formula: "k = −2.303 × slope",
                substitution: `−2.303 × (${regLog.slope.toFixed(5)} min⁻¹)`,
                result: `k = ${kEstimated} min⁻¹ (True k = ${E14_COOLING_K_PER_MIN} min⁻¹)`,
              },
            ]
          : []
      }
      results={[
        {
          label: "Cooling Constant (k)",
          value: kEstimated ? `${kEstimated} min⁻¹` : "Pending",
          subtext: regLog ? `Linearity R² = ${regLog.rSquared.toFixed(4)}` : "Record ≥ 5 timestamps",
          tone: "emerald",
        },
        {
          label: "Live Calorimeter Temp",
          value: `${st.tempC.toFixed(1)} °C`,
          subtext: `t = ${st.timeMin.toFixed(1)} min • θ₀ = ${E14_ROOM_TEMP_C} °C`,
          tone: "blue",
        },
      ]}
      renderVirtualLab={() => (
        <div className="space-y-4">
          <ThreeLabCanvas
            badgeText="3D Calorimeter Cooling Enclosure (E14)"
            statusPill={`θ = ${st.tempC.toFixed(1)} °C at t = ${st.timeMin.toFixed(1)} min`}
            initialCamera={{ azimuth: 0.35, elevation: 0.3, distance: 7.8, lookAtY: 0.3 }}
            buildScene={(_scene, root) => {
              const jacketMat = new THREE.MeshStandardMaterial({ color: 0x475569, transparent: true, opacity: 0.38, roughness: 0.4 });
              const copper = new THREE.MeshStandardMaterial({ color: 0xc87544, metalness: 0.85, roughness: 0.24 });
              const waterMat = new THREE.MeshStandardMaterial({ color: 0xef4444, transparent: true, opacity: 0.72 });

              const outerJacket = new THREE.Mesh(new THREE.CylinderGeometry(1.75, 1.75, 2.8, 32, 1, true), jacketMat);
              outerJacket.position.y = -0.6;
              root.add(outerJacket);

              const cal = new THREE.Mesh(new THREE.CylinderGeometry(1.05, 1.05, 2.2, 32, 1, true), copper);
              cal.position.y = -0.65;
              root.add(cal);

              const water = new THREE.Mesh(new THREE.CylinderGeometry(0.98, 0.98, 1.7, 32), waterMat);
              water.position.y = -0.85;
              root.add(water);

              // Thermometer Stem + Rising Mercury Column
              const thermoGlass = new THREE.Mesh(
                new THREE.CylinderGeometry(0.08, 0.08, 3.8, 16),
                new THREE.MeshStandardMaterial({ color: 0xf8fafc, transparent: true, opacity: 0.65 })
              );
              thermoGlass.position.set(0.25, 0.9, 0);
              root.add(thermoGlass);

              const mercury = new THREE.Mesh(
                new THREE.CylinderGeometry(0.04, 0.04, 1.0, 12),
                new THREE.MeshStandardMaterial({ color: 0xdc2626 })
              );
              root.add(mercury);

              // Brass Stirrer Rod
              const stirrer = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 3.2, 12), copper);
              stirrer.position.set(-0.35, 0.4, 0);
              root.add(stirrer);

              return (_dt, elapsed) => {
                const cur = liveRef.current;
                const heatFrac = Math.max(0, Math.min(1, (cur.tempC - 26) / 56));
                // Smooth thermal color shift from hot crimson-orange to cool sky-blue!
                waterMat.color.setRGB(0.22 + heatFrac * 0.72, 0.55 - heatFrac * 0.25, 0.92 - heatFrac * 0.68);
                const mercH = 0.7 + heatFrac * 2.4;
                mercury.scale.y = mercH;
                mercury.position.set(0.25, -0.8 + mercH / 2, 0);
                stirrer.position.y = 0.4 + (cur.running ? Math.sin(elapsed * 5) * 0.25 : 0);
              };
            }}
          />

          <div className="bg-white rounded-2xl border border-slate-200 p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 font-mono text-xs">
                <Flame className="w-4 h-4 text-orange-500" />
                <span>
                  Time: <strong>{st.timeMin.toFixed(1)} min</strong> • Water Temp:{" "}
                  <strong className="text-rose-700">{st.tempC.toFixed(2)} °C</strong> • Excess:{" "}
                  <strong>{st.excessTempC.toFixed(2)} °C</strong>
                </span>
              </div>

              <select
                value={speedMult}
                onChange={(e) => setSpeedMult(Number(e.target.value))}
                className="px-2.5 py-1 rounded-lg bg-slate-50 border border-slate-200 text-xs font-bold"
              >
                <option value={30}>30× Speed (0.5 min/sec)</option>
                <option value={60}>60× Speed (1 min/sec)</option>
                <option value={180}>180× Fast (3 min/sec)</option>
              </select>
            </div>

            <input
              type="range"
              min={0}
              max={26}
              step={0.5}
              value={timeMin}
              onChange={(e) => {
                setRunning(false);
                setTimeMin(parseFloat(e.target.value));
              }}
              className="w-full accent-orange-500 cursor-pointer"
            />

            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setRunning((r) => !r)}
                  className="px-3.5 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-black flex items-center gap-1 cursor-pointer"
                >
                  {running ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                  <span>{running ? "Pause Cooling" : "Start Cooling Clock"}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setRunning(false);
                    setTimeMin(0);
                  }}
                  className="px-3 py-1.5 rounded-xl bg-slate-100 text-xs font-bold flex items-center gap-1 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" /> Reheat to {E14_INIT_TEMP_C}°C
                </button>
              </div>
              {learningMode === "guided" && (
                <button
                  type="button"
                  onClick={handleRecord}
                  className="px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black flex items-center gap-1 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" /> Record Temp Snapshot
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    />
  );
};

export default Exp14NewtonsCooling;
