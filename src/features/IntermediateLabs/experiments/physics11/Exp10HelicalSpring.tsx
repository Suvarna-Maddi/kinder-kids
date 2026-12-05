// experiments/physics11/Exp10HelicalSpring.tsx
// Experiment 10 (E10): Force Constant and Effective Mass of a Helical Spring
// by Plotting T² vs m Graph Using Method of Oscillation (NCERT kelm105.pdf, pp. 1-6).

import React, { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { Play, Square, RotateCcw, Plus, Timer } from "lucide-react";
import { PhysicsLabShell, LabObservationRow } from "../../framework/PhysicsLabShell";
import { ThreeLabCanvas } from "../../framework/ThreeLabCanvas";
import { PhysicsGraphSpec, computeLinearRegression } from "../../framework/PhysicsGraphEngine";
import {
  E10_TRUE_EFFECTIVE_MASS_KG,
  E10_TRUE_K,
  computeSpringFromRegression,
  computeSpringOscillation,
} from "./engines/batch3Engines";

interface E10Row {
  id: string;
  loadG: number;
  loadKg: number;
  time20S: number;
  periodS: number;
  tSqS2: number;
}

export const Exp10HelicalSpring: React.FC = () => {
  const [learningMode, setLearningMode] = useState<"guided" | "independent">("guided");
  const [loadG, setLoadG] = useState<number>(100);
  const [speedMult, setSpeedMult] = useState<number>(3);
  const [running, setRunning] = useState(false);
  const [elapsedSimS, setElapsedSimS] = useState(0);
  const [oscCount, setOscCount] = useState(0);
  const [guidedDone, setGuidedDone] = useState(false);
  const [indDone, setIndDone] = useState(false);
  const [rows, setRows] = useState<E10Row[]>([]);

  const phys = useMemo(() => computeSpringOscillation(loadG), [loadG]);
  const liveRef = useRef({ loadG, staticStretchCm: phys.staticStretchCm, periodS: phys.periodS, running });
  liveRef.current = { loadG, staticStretchCm: phys.staticStretchCm, periodS: phys.periodS, running };

  useEffect(() => {
    if (!running) return;
    let last = performance.now();
    const id = setInterval(() => {
      const now = performance.now();
      const dt = ((now - last) / 1000) * speedMult;
      last = now;
      setElapsedSimS((prev) => {
        const next = prev + dt;
        const osc = Math.floor(next / phys.periodS);
        setOscCount(Math.min(20, osc));
        if (next >= phys.time20S) {
          setRunning(false);
          setOscCount(20);
          return phys.time20S;
        }
        return next;
      });
    }, 30);
    return () => clearInterval(id);
  }, [running, speedMult, phys.periodS, phys.time20S]);

  const handleRecord = () => {
    const t20 = elapsedSimS >= phys.time20S * 0.95 ? elapsedSimS : phys.time20S;
    const T = Number((t20 / 20).toFixed(4));
    setRows((prev) => [
      ...prev,
      {
        id: `e10-${Date.now()}`,
        loadG,
        loadKg: phys.loadKg,
        time20S: Number(t20.toFixed(2)),
        periodS: T,
        tSqS2: Number((T * T).toFixed(4)),
      },
    ]);
  };

  const graphPts = rows.map((r) => ({ x: r.loadKg, y: r.tSqS2 }));
  const reg = computeLinearRegression(graphPts);
  const derived = reg ? computeSpringFromRegression(reg.slope, reg.yIntercept) : null;

  const graphs: PhysicsGraphSpec[] = [
    {
      id: "e10-t2-m",
      title: "T² vs Suspended Load (m) — Force Constant & Effective Mass",
      xLabel: "Suspended Load m",
      xUnit: "kg",
      yLabel: "T²",
      yUnit: "s²",
      mode: "linear",
      points: graphPts,
      includeOrigin: true,
      interpretation: (r) => {
        if (!r) return "Record ≥ 2 loads to extract Force Constant K and Effective Mass m'.";
        const d = computeSpringFromRegression(r.slope, r.yIntercept);
        return `Straight line intersects negative x-axis at −m'. Force Constant K = 4π²/slope = ${d.forceConstantK} N/m; Effective Mass m' = ${d.effectiveMassG} g (${d.effectiveMassKg} kg).`;
      },
    },
  ];

  const obsRows: LabObservationRow[] = rows.map((r) => ({
    id: r.id,
    cells: {
      mG: r.loadG,
      mKg: r.loadKg.toFixed(3),
      t20: r.time20S.toFixed(2),
      T: r.periodS.toFixed(3),
      t2: r.tSqS2.toFixed(4),
    },
  }));

  return (
    <PhysicsLabShell
      experimentNumber={10}
      code="E10"
      sourcePdfRef="NCERT Class 11 Physics Lab Manual (2025–26) • kelm105.pdf, pp. 1–6 (Manual pp. 83–88)"
      overviewSummary="Time 20 vertical harmonic oscillations of a 3D helical steel spring carrying slotted masses (50 g–300 g), plot T² vs m, and determine both Force Constant (K) and Effective Mass (m') of the spring."
      aim="To find the force constant and effective mass of a helical spring by plotting T² − m graph using method of oscillation."
      apparatus={[
        { name: "Helical Steel Spring & Rigid Stand", spec: "Spring mass M_s = 75 g (effective mass m' = M_s/3 = 25 g), K ≈ 18.5 N/m" },
        { name: "Slotted Weights with Hanger", spec: "50 g increments from 50 g to 300 g" },
        { name: "Precision Stopwatch", spec: "Counts 20 vertical oscillations" },
      ]}
      apparatusExplanation={[
        "Because the coils of a real helical spring also oscillate with non-zero inertia, an effective fraction (m' ≈ M_spring / 3) adds to the suspended mass m.",
        "This shifts the T² vs m straight line slightly upward, creating a negative x-intercept directly equal to −m'.",
      ]}
      theory={[
        "A mass m suspended from a helical spring of force constant K and effective mass m' executes vertical SHM with time period T = 2π√((m + m') / K).",
        "Squaring yields T² = (4π²/K) m + (4π²/K) m'. Thus slope = 4π²/K ⇒ K = 4π²/slope, and the negative x-intercept directly gives the effective mass m'!",
      ]}
      formulae={[
        { name: "SHM Period Equation", formula: "T² = (4π² / K) m + (4π² / K) m'", units: "s²" },
        { name: "Force Constant (K)", formula: "K = 4π² / slope(T² vs m)", units: "N/m" },
        { name: "Effective Mass (m')", formula: "m' = −(x-intercept of T² vs m graph)", units: "kg (or g)" },
      ]}
      procedure={[
        "Suspend an initial slotted load (50 g) from the helical spring and allow it to reach equilibrium.",
        "Pull the mass slightly downward (~2 cm) and release vertically so it oscillates smoothly without swinging sideways.",
        "Start the stopwatch and time 20 complete vertical oscillations to obtain T = t₂₀ / 20 and T².",
        "Repeat for 100 g, 150 g, 200 g, 250 g, and 300 g, plot T² vs m, and compute K and m'.",
      ]}
      precautions={[
        "Keep vertical oscillation amplitude small and strictly vertical (no pendular swing).",
        "Do not overload the spring beyond its elastic limit.",
      ]}
      sourcesOfError={[
        "Air damping or slight horizontal swinging of the hanger.",
        "Stopwatch reaction delay when starting/stopping at the mean position.",
      ]}
      discussion={[
        "Theoretically for a uniform helical spring of mass M_s, kinetic energy integration gives effective mass m' = M_s / 3.",
      ]}
      selfAssessment={[
        "Why does the T² vs m graph NOT pass strictly through the origin for a real spring?",
        "How does the negative x-intercept of T² vs m relate to the total mass of the spring?",
      ]}
      vivaQuestions={[
        {
          id: "e10-q1",
          topic: "Effective Mass",
          question: "For a uniform helical spring of mass M_s oscillating vertically, what is its theoretical effective mass m'?",
          options: ["M_s / 3", "M_s", "M_s / 2", "Zero"],
          correctIndex: 0,
          modelAnswer: "Integrating kinetic energy along the linear velocity profile of the coils gives m' = M_s / 3.",
          explanation: "The bottom coil moves at full speed v while the fixed top coil has zero speed; ∫(x/L)² dx = 1/3.",
        },
        {
          id: "e10-q2",
          topic: "Graph Extraction",
          question: "From a T² (y-axis) vs m (x-axis) straight-line graph, how do you obtain Force Constant K?",
          options: ["K = 4π² / slope", "K = slope / 4π²", "K = y-intercept", "K = slope × g"],
          correctIndex: 0,
          modelAnswer: "Since T² = (4π²/K)(m + m'), the slope is 4π²/K, so K = 4π² / slope.",
          explanation: "Directly rearranges the linearized SHM period equation.",
        },
      ]}
      learningMode={learningMode}
      onChangeLearningMode={setLearningMode}
      guidedSteps={[
        {
          title: "Time 20 Oscillations for Load 100 g",
          instruction: "Click 'Oscillate & Time 20' to measure t₂₀ for the suspended slotted mass.",
          hint: "Start the timer below and wait for 20 oscillations.",
          isComplete: oscCount === 20 || rows.length >= 1,
        },
        {
          title: "Record ≥ 4 Different Slotted Loads",
          instruction: "Test loads from 50 g up to 300 g and record at least 4 trials.",
          hint: `Recorded ${rows.length}/4 loads.`,
          isComplete: rows.length >= 4,
        },
        {
          title: "Read K and Negative X-Intercept (m')",
          instruction: "Inspect the dynamically plotted T² vs m graph to verify K ≈ 18.5 N/m and m' ≈ 25 g.",
          hint: "Record ≥ 2 loads to generate linear regression.",
          isComplete: derived !== null && rows.length >= 4,
        },
      ]}
      guidedCompleted={guidedDone}
      onCompleteGuided={() => setGuidedDone(true)}
      independentChallenge={{
        prompt: `For Load m = ${loadG} g (${phys.loadKg} kg) and t₂₀ = ${phys.time20S} s, calculate T (s) and T² (s²).`,
        fields: [
          {
            key: "T",
            label: "Period T = t₂₀ / 20",
            unit: "s",
            expected: phys.periodS,
            tolerance: 0.03,
            hint: `${phys.time20S} / 20 = ${phys.periodS.toFixed(3)} s.`,
          },
          {
            key: "T2",
            label: "T²",
            unit: "s²",
            expected: phys.periodSqS2,
            tolerance: 0.05,
            hint: `(${phys.periodS.toFixed(3)})² = ${phys.periodSqS2.toFixed(3)} s².`,
          },
        ],
      }}
      independentPassed={indDone}
      onIndependentPassed={() => {
        setIndDone(true);
        handleRecord();
      }}
      observationColumns={[
        { key: "mG", label: "Load m (g)", align: "right" },
        { key: "mKg", label: "Load m (kg)", align: "right" },
        { key: "t20", label: "t₂₀ (s)", align: "right" },
        { key: "T", label: "T (s)", align: "right" },
        { key: "t2", label: "T² (s²)", align: "right" },
      ]}
      observationRows={obsRows}
      onDeleteRow={(id) => setRows((p) => p.filter((x) => x.id !== id))}
      onClearRows={() => setRows([])}
      minTrialsRecommended={4}
      graphs={graphs}
      calculations={
        derived && reg
          ? [
              {
                title: "Force Constant K from Slope of T² vs m",
                formula: "K = 4π² / slope",
                substitution: `4π² / ${reg.slope.toFixed(4)} s²/kg`,
                result: `K = ${derived.forceConstantK} N/m (True K = ${E10_TRUE_K} N/m)`,
              },
              {
                title: "Effective Mass m' from Negative X-Intercept",
                formula: "m' = −x-intercept = y-intercept / slope",
                substitution: `${reg.yIntercept.toFixed(4)} / ${reg.slope.toFixed(4)}`,
                result: `m' = ${derived.effectiveMassG} g (${derived.effectiveMassKg} kg; True m' = ${E10_TRUE_EFFECTIVE_MASS_KG * 1000} g)`,
              },
            ]
          : []
      }
      results={[
        {
          label: "Force Constant (K)",
          value: derived ? `${derived.forceConstantK} N/m` : "Pending",
          subtext: "From slope of T² vs m graph",
          tone: "emerald",
        },
        {
          label: "Effective Mass of Spring (m')",
          value: derived ? `${derived.effectiveMassG} g` : "Pending",
          subtext: derived ? `${derived.effectiveMassKg} kg (negative x-intercept)` : "Record ≥ 2 loads",
          tone: "blue",
        },
      ]}
      renderVirtualLab={() => (
        <div className="space-y-4">
          <ThreeLabCanvas
            badgeText="3D Helical Spring SHM Rig (E10)"
            statusPill={`m = ${loadG} g • Osc ${oscCount}/20`}
            initialCamera={{ azimuth: 0.25, elevation: 0.14, distance: 8.8, lookAtY: 0.4 }}
            buildScene={(_scene, root) => {
              const standMat = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.72, roughness: 0.35 });
              const springMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.9, roughness: 0.2 });
              const brass = new THREE.MeshStandardMaterial({ color: 0xd4a843, metalness: 0.85, roughness: 0.22 });

              const base = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.2, 1.8), standMat);
              base.position.set(-1.2, -2.25, 0);
              root.add(base);
              const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 5.4, 16), standMat);
              rod.position.set(-1.6, 0.45, 0);
              root.add(rod);
              const arm = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.14, 0.2), standMat);
              arm.position.set(-0.7, 3.05, 0);
              root.add(arm);

              // Helical Spring Coil Geometry (built via Curve)
              const coils = 14;
              const pts: THREE.Vector3[] = [];
              for (let i = 0; i <= 140; i++) {
                const t = i / 140;
                const ang = t * coils * Math.PI * 2;
                pts.push(new THREE.Vector3(Math.cos(ang) * 0.24, -t * 1.0, Math.sin(ang) * 0.24));
              }
              const springGeo = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 160, 0.032, 8, false);
              const springMesh = new THREE.Mesh(springGeo, springMat);
              springMesh.position.set(0.2, 3.0, 0);
              root.add(springMesh);

              const hanger = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.5, 24), brass);
              hanger.position.set(0.2, 0.2, 0);
              root.add(hanger);

              let phase = 0;
              return (dt) => {
                const st = liveRef.current;
                const omega = (2 * Math.PI) / st.periodS;
                phase += dt * omega * (st.running ? 1.4 : 0.4);
                const eqLen = 1.6 + (st.staticStretchCm / 18) * 1.4;
                const osc = Math.sin(phase) * (st.running ? 0.42 : 0.08);
                const curLen = Math.max(0.8, eqLen + osc);
                springMesh.scale.y = curLen;
                hanger.position.y = 3.0 - curLen - 0.28;
                hanger.scale.y = Math.max(0.5, st.loadG / 140);
              };
            }}
          />

          <div className="bg-white rounded-2xl border border-slate-200 p-4 grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
            <div className="space-y-2">
              <div className="text-xs font-bold text-slate-700">
                Select Slotted Mass m (Static Stretch = {phys.staticStretchCm} cm):
              </div>
              <div className="flex flex-wrap gap-1.5">
                {[50, 100, 150, 200, 250, 300].map((m) => (
                  <button
                    key={m}
                    type="button"
                    disabled={running}
                    onClick={() => {
                      setLoadG(m);
                      setElapsedSimS(0);
                      setOscCount(0);
                    }}
                    className={`px-3 py-1.5 rounded-xl text-xs font-mono font-bold cursor-pointer ${
                      loadG === m ? "bg-blue-600 text-white" : "bg-slate-100 text-slate-700"
                    }`}
                  >
                    {m} g
                  </button>
                ))}
              </div>
            </div>

            <div className="p-3 rounded-xl bg-slate-900 text-white space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="flex items-center gap-1.5 font-bold text-sky-300">
                  <Timer className="w-4 h-4" /> Stopwatch (20 Osc)
                </span>
                <select
                  value={speedMult}
                  onChange={(e) => setSpeedMult(Number(e.target.value))}
                  className="bg-slate-800 border border-slate-700 rounded px-2 py-0.5 text-[11px]"
                >
                  <option value={1}>1× Real-Time</option>
                  <option value={3}>3× Lab Speed</option>
                  <option value={8}>8× Fast Lab</option>
                </select>
              </div>
              <div className="flex justify-between font-mono items-baseline">
                <span className="text-2xl font-black text-emerald-400">{elapsedSimS.toFixed(2)} s</span>
                <span className="text-xs text-slate-300">Count: {oscCount}/20</span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    if (!running && oscCount >= 20) {
                      setElapsedSimS(0);
                      setOscCount(0);
                    }
                    setRunning((r) => !r);
                  }}
                  className="px-3 py-1.5 rounded-lg bg-blue-600 text-white text-xs font-black flex items-center gap-1 cursor-pointer"
                >
                  {running ? <Square className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                  <span>{running ? "Stop" : "Oscillate & Time 20"}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setRunning(false);
                    setElapsedSimS(0);
                    setOscCount(0);
                  }}
                  className="px-2.5 py-1.5 rounded-lg bg-slate-800 text-slate-200 text-xs font-bold flex items-center gap-1 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" /> Reset
                </button>
                {learningMode === "guided" && oscCount === 20 && (
                  <button
                    type="button"
                    onClick={handleRecord}
                    className="px-3 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-black flex items-center gap-1 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" /> Record Trial
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    />
  );
};

export default Exp10HelicalSpring;
