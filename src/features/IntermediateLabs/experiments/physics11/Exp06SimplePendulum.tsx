// experiments/physics11/Exp06SimplePendulum.tsx
// Experiment 6 (E6): Simple Pendulum — Plot L-T and L-T² Graphs and Find Effective Length
// of a Second's Pendulum (NCERT kelm103.pdf, pp. 1-8).

import React, { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { Play, Square, RotateCcw, Plus, Timer } from "lucide-react";
import { PhysicsLabShell, LabObservationRow } from "../../framework/PhysicsLabShell";
import { ThreeLabCanvas } from "../../framework/ThreeLabCanvas";
import { PhysicsGraphSpec, computeLinearRegression } from "../../framework/PhysicsGraphEngine";
import {
  E6_BOB_RADIUS_CM,
  computePendulumPeriod,
  computeSecondsPendulumFromSlope,
} from "./engines/batch2Engines";

interface E6Row {
  id: string;
  threadCm: number;
  effectiveLCm: number;
  time20S: number;
  periodS: number;
  tSqS2: number;
}

export const Exp06SimplePendulum: React.FC = () => {
  const [learningMode, setLearningMode] = useState<"guided" | "independent">("guided");
  const [threadCm, setThreadCm] = useState<number>(80);
  const [speedMult, setSpeedMult] = useState<number>(4);
  const [running, setRunning] = useState(false);
  const [elapsedSimS, setElapsedSimS] = useState(0);
  const [oscCount, setOscCount] = useState(0);
  const [guidedDone, setGuidedDone] = useState(false);
  const [indDone, setIndDone] = useState(false);
  const [rows, setRows] = useState<E6Row[]>([]);

  const effectiveLCm = Number((threadCm + E6_BOB_RADIUS_CM).toFixed(2));
  const phys = useMemo(() => computePendulumPeriod(effectiveLCm), [effectiveLCm]);

  const liveRef = useRef({ effectiveLCm, periodS: phys.periodS, running, speedMult });
  liveRef.current = { effectiveLCm, periodS: phys.periodS, running, speedMult };

  // Live Stopwatch Ticker counting exact oscillations up to 20
  useEffect(() => {
    if (!running) return;
    let last = performance.now();
    const id = setInterval(() => {
      const now = performance.now();
      const dtSim = ((now - last) / 1000) * speedMult;
      last = now;
      setElapsedSimS((prev) => {
        const next = prev + dtSim;
        const osc = Math.floor(next / phys.periodS);
        setOscCount(Math.min(20, osc));
        if (next >= phys.time20OscS) {
          setRunning(false);
          setOscCount(20);
          return phys.time20OscS;
        }
        return next;
      });
    }, 30);
    return () => clearInterval(id);
  }, [running, speedMult, phys.periodS, phys.time20OscS]);

  const handleRecord = () => {
    const t20 = elapsedSimS >= phys.time20OscS * 0.95 ? elapsedSimS : phys.time20OscS;
    const T = Number((t20 / 20).toFixed(3));
    const tSq = Number((T * T).toFixed(3));
    setRows((prev) => [
      ...prev,
      {
        id: `e6-${Date.now()}`,
        threadCm,
        effectiveLCm,
        time20S: Number(t20.toFixed(2)),
        periodS: T,
        tSqS2: tSq,
      },
    ]);
  };

  // Regression on L (cm) vs T² (s²)
  const lt2Points = rows.map((r) => ({ x: r.effectiveLCm, y: r.tSqS2 }));
  const regLT2 = computeLinearRegression(lt2Points);
  const derived = regLT2
    ? computeSecondsPendulumFromSlope(regLT2.slope, regLT2.yIntercept)
    : null;

  const graphs: PhysicsGraphSpec[] = [
    {
      id: "e6-l-t",
      title: "Graph 1: Effective Length (L) vs Time Period (T)",
      xLabel: "Effective Length L",
      xUnit: "cm",
      yLabel: "Time Period T",
      yUnit: "s",
      mode: "curve",
      points: rows.map((r) => ({ x: r.effectiveLCm, y: r.periodS })),
      includeOrigin: true,
      interpretation: () =>
        "The L vs T graph is a smooth downward-opening parabola, confirming T ∝ √L.",
    },
    {
      id: "e6-l-t2",
      title: "Graph 2: Effective Length (L) vs T² (Second's Pendulum Plot)",
      xLabel: "Effective Length L",
      xUnit: "cm",
      yLabel: "T²",
      yUnit: "s²",
      mode: "linear",
      points: lt2Points,
      includeOrigin: true,
      highlightY: { value: 4.0, label: "Second's Pendulum (T²=4 s²)" },
      interpretation: (reg) => {
        if (!reg) return "Record ≥2 different pendulum lengths.";
        const res = computeSecondsPendulumFromSlope(reg.slope, reg.yIntercept);
        return `Straight line through origin confirms L ∝ T². At T² = 4.00 s² (T = 2 s), Second's Pendulum Length L₂ = ${res.secondsPendulumLengthCm} cm and g = ${res.gEstimated} m/s².`;
      },
    },
  ];

  const obsRows: LabObservationRow[] = rows.map((r) => ({
    id: r.id,
    cells: {
      l: r.threadCm.toFixed(1),
      L: r.effectiveLCm.toFixed(2),
      t20: r.time20S.toFixed(2),
      T: r.periodS.toFixed(3),
      t2: r.tSqS2.toFixed(3),
    },
  }));

  return (
    <PhysicsLabShell
      experimentNumber={6}
      code="E6"
      sourcePdfRef="NCERT Class 11 Physics Lab Manual (2025–26) • kelm103.pdf, pp. 1–8 (Manual pp. 60–67)"
      overviewSummary="Measure the time for 20 small-amplitude oscillations of a 3D Simple Pendulum across multiple thread lengths, plot both L–T and L–T² graphs, and read off the effective length of a Second's Pendulum (T = 2 s)."
      aim="Using a Simple Pendulum plot L – T and L – T² graphs, hence find the effective length of second's pendulum using appropriate graph."
      apparatus={[
        { name: "Brass Spherical Pendulum Bob", spec: "Radius r = 1.22 cm (measured by Vernier Callipers)" },
        { name: "Inextensible Cotton Thread & Split Cork", spec: "Clamped rigidly on retort stand; adjustable length 50–120 cm" },
        { name: "Digital / Mechanical Stopwatch", spec: "Least count 0.01 s for timing 20 oscillations" },
      ]}
      apparatusExplanation={[
        "Effective length L is measured from the point of suspension (bottom of split cork) to the center of gravity of the spherical bob: L = l_thread + r_bob.",
        "Keep oscillation amplitude small (θ < 8°) so sin θ ≈ θ holds and the motion remains simple harmonic.",
      ]}
      theory={[
        "For small oscillations, a simple pendulum executes Simple Harmonic Motion with time period T = 2π√(L/g). Squaring both sides yields T² = (4π²/g) L, a straight line through the origin.",
        "A Second's Pendulum is a pendulum whose time period is exactly T = 2.00 s (T² = 4.00 s²), giving theoretical length L = g / π² ≈ 99.3 cm.",
      ]}
      formulae={[
        { name: "Effective Length", formula: "L = l_thread + r_bob", units: "cm (or m)" },
        { name: "Time Period", formula: "T = t₂₀ / 20 = 2π√(L / g)", units: "s" },
        { name: "Second's Pendulum", formula: "At T = 2 s (T² = 4 s²): L₂ = g / π²", units: "≈ 99.3 cm" },
      ]}
      procedure={[
        "Adjust the thread length (e.g., 50, 70, 90, 100, 115 cm) and note effective length L = l + r (r = 1.22 cm).",
        "Displace the brass bob slightly (< 8°) and start the stopwatch as the bob passes through the mean position.",
        "Stop the watch after 20 complete oscillations, calculate T = t₂₀ / 20 and T², and record at least 4 different lengths.",
        "Inspect the dynamically plotted L–T parabola and L–T² straight line to read the Second's Pendulum length at T² = 4 s².",
      ]}
      precautions={[
        "Keep the angular amplitude strictly small (≤ 8°) so SHM approximation holds.",
        "Ensure the bob oscillates in a single vertical plane without spinning or conical motion.",
      ]}
      sourcesOfError={[
        "Air buoyancy/drag or slight elasticity of the suspension thread.",
        "Human reaction time error when starting and stopping the stopwatch.",
      ]}
      discussion={[
        "The L–T² graph is preferred over the curved L–T graph for determining the Second's Pendulum length because linear interpolation along a straight line is far more accurate.",
      ]}
      selfAssessment={[
        "Why do we time 20 oscillations instead of a single oscillation?",
        "Does the time period of a simple pendulum depend on the mass of the bob?",
      ]}
      vivaQuestions={[
        {
          id: "e6-q1",
          topic: "Second's Pendulum",
          question: "What is the time period of a Second's Pendulum, and approximately what is its effective length on Earth?",
          options: ["T = 2 s, L ≈ 99.3 cm", "T = 1 s, L ≈ 25 cm", "T = 4 s, L ≈ 200 cm", "T = 2 s, L ≈ 50 cm"],
          correctIndex: 0,
          modelAnswer: "T = 2 s (each half-swing takes 1 second), giving L = g/π² ≈ 99.3 cm (≈ 1 m).",
          explanation: "Setting T = 2 s in T = 2π√(L/g) yields L = g/π² ≈ 0.993 m.",
        },
        {
          id: "e6-q2",
          topic: "Graph Shape",
          question: "What are the shapes of the L vs T and L vs T² graphs for a simple pendulum?",
          options: [
            "L vs T is a parabola; L vs T² is a straight line passing through the origin.",
            "Both are straight lines.",
            "Both are circles.",
            "L vs T is horizontal; L vs T² is a hyperbola.",
          ],
          correctIndex: 0,
          modelAnswer: "T ∝ √L gives a parabolic curve for L–T, whereas T² ∝ L gives a straight line through the origin for L–T².",
          explanation: "Squaring T linearizes the relation for accurate slope extraction.",
        },
      ]}
      learningMode={learningMode}
      onChangeLearningMode={setLearningMode}
      guidedSteps={[
        {
          title: "Choose Initial Length & Start Stopwatch",
          instruction: "Select a thread length (e.g., 60 cm) and click 'Start 20 Oscillations' to time the swing.",
          hint: "Click 'Start 20 Oscillations' below.",
          isComplete: oscCount === 20 || rows.length >= 1,
        },
        {
          title: "Record ≥ 4 Lengths Across 50–120 cm",
          instruction: "Vary thread length across at least 4 distinct values (e.g. 50, 75, 95, 115 cm) and record each trial.",
          hint: `Recorded ${rows.length}/4 lengths so far.`,
          isComplete: rows.length >= 4,
        },
        {
          title: "Inspect L–T & L–T² Graphs for Second's Pendulum",
          instruction: "Review the dynamically plotted graphs below and read L₂ at T² = 4.00 s².",
          hint: "Record ≥2 trials to generate both NCERT graphs.",
          isComplete: rows.length >= 4 && derived !== null,
        },
      ]}
      guidedCompleted={guidedDone}
      onCompleteGuided={() => setGuidedDone(true)}
      independentChallenge={{
        prompt: `For your current effective length L = ${effectiveLCm} cm (t₂₀ = ${phys.time20OscS} s), compute Time Period T (s) and T² (s²).`,
        fields: [
          {
            key: "T",
            label: "Time Period T = t₂₀ / 20",
            unit: "s",
            expected: phys.periodS,
            tolerance: 0.04,
            hint: `Divide ${phys.time20OscS} s by 20 = ${phys.periodS.toFixed(3)} s.`,
          },
          {
            key: "T2",
            label: "T²",
            unit: "s²",
            expected: phys.periodSqS2,
            tolerance: 0.12,
            hint: `Square T: (${phys.periodS.toFixed(3)})² = ${phys.periodSqS2.toFixed(3)} s².`,
          },
        ],
      }}
      independentPassed={indDone}
      onIndependentPassed={() => {
        setIndDone(true);
        handleRecord();
      }}
      observationColumns={[
        { key: "l", label: "Thread l (cm)", align: "right" },
        { key: "L", label: "Effective L (cm)", align: "right" },
        { key: "t20", label: "t₂₀ (s)", align: "right" },
        { key: "T", label: "T = t₂₀/20 (s)", align: "right" },
        { key: "t2", label: "T² (s²)", align: "right" },
      ]}
      observationRows={obsRows}
      onDeleteRow={(id) => setRows((p) => p.filter((x) => x.id !== id))}
      onClearRows={() => setRows([])}
      minTrialsRecommended={4}
      graphs={graphs}
      calculations={
        derived && regLT2
          ? [
              {
                title: "Slope of L–T² Graph & Acceleration Due to Gravity (g)",
                formula: "T² = (4π² / g) L  ⇒  g = 4π² / (slope × 100)",
                substitution: `Slope = ${regLT2.slope.toFixed(5)} s²/cm`,
                result: `g = ${derived.gEstimated} m/s²`,
              },
              {
                title: "Effective Length of Second's Pendulum (T = 2 s, T² = 4 s²)",
                formula: "L₂ = (4.00 − intercept) / slope",
                substitution: `Interpolated directly from L–T² graph at T² = 4.00 s²`,
                result: `L₂ = ${derived.secondsPendulumLengthCm} cm`,
              },
            ]
          : []
      }
      results={[
        {
          label: "Second's Pendulum Length (L₂)",
          value: derived ? `${derived.secondsPendulumLengthCm} cm` : "Pending",
          subtext: "Read from L–T² graph at T² = 4 s²",
          tone: "emerald",
        },
        {
          label: "Estimated Gravity (g)",
          value: derived ? `${derived.gEstimated} m/s²` : "Pending",
          subtext: "Standard g = 9.80 m/s²",
          tone: "blue",
        },
      ]}
      renderVirtualLab={() => (
        <div className="space-y-4">
          <ThreeLabCanvas
            badgeText="3D Simple Pendulum Rig (E6)"
            statusPill={`L = ${effectiveLCm} cm • Osc ${oscCount}/20`}
            initialCamera={{ azimuth: 0.22, elevation: 0.14, distance: 9.2, lookAtY: 0.6 }}
            buildScene={(_scene, root) => {
              const standMat = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.7, roughness: 0.35 });
              const brass = new THREE.MeshStandardMaterial({ color: 0xd4a843, metalness: 0.88, roughness: 0.18 });

              // Retort Stand Base, Rod & Clamp Arm
              const base = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.2, 1.8), standMat);
              base.position.set(-1.3, -2.25, 0);
              root.add(base);

              const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 5.4, 16), standMat);
              rod.position.set(-1.7, 0.45, 0);
              root.add(rod);

              const arm = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.14, 0.2), standMat);
              arm.position.set(-0.75, 3.05, 0);
              root.add(arm);

              // Pendulum Pivot at (0.2, 3.0, 0)
              const pivot = new THREE.Group();
              pivot.position.set(0.2, 3.0, 0);
              root.add(pivot);

              const threadMesh = new THREE.Mesh(
                new THREE.CylinderGeometry(0.018, 0.018, 1.0, 10),
                new THREE.MeshStandardMaterial({ color: 0xf8fafc })
              );
              pivot.add(threadMesh);

              const bob = new THREE.Mesh(new THREE.SphereGeometry(0.28, 32, 32), brass);
              bob.castShadow = true;
              pivot.add(bob);

              let phase = 0;
              return (dt) => {
                const st = liveRef.current;
                const lenWorld = 1.6 + (st.effectiveLCm / 120) * 2.8;
                threadMesh.scale.y = lenWorld;
                threadMesh.position.y = -lenWorld / 2;
                bob.position.y = -lenWorld;

                const omega = (2 * Math.PI) / st.periodS;
                phase += dt * omega * (st.running ? Math.min(2.5, st.speedMult * 0.5) : 0.65);
                pivot.rotation.z = Math.sin(phase) * (st.running ? 0.24 : 0.08);
              };
            }}
          />

          {/* Interactive Pendulum Length & Stopwatch Controls */}
          <div className="bg-white rounded-2xl border border-slate-200 p-4 space-y-3">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
              <div className="space-y-2">
                <div className="flex justify-between text-xs font-bold text-slate-700">
                  <span>Thread Length l (Bob Radius r = 1.22 cm)</span>
                  <span className="font-mono text-blue-700">L = {effectiveLCm} cm</span>
                </div>
                <input
                  type="range"
                  min={50}
                  max={120}
                  step={5}
                  disabled={running}
                  value={threadCm}
                  onChange={(e) => {
                    setThreadCm(Number(e.target.value));
                    setElapsedSimS(0);
                    setOscCount(0);
                  }}
                  className="w-full accent-blue-600 cursor-pointer disabled:opacity-40"
                />
                <div className="flex flex-wrap gap-1.5">
                  {[50, 70, 90, 100, 115].map((l) => (
                    <button
                      key={l}
                      type="button"
                      disabled={running}
                      onClick={() => {
                        setThreadCm(l);
                        setElapsedSimS(0);
                        setOscCount(0);
                      }}
                      className={`px-2.5 py-1 rounded-lg text-xs font-mono font-bold cursor-pointer ${
                        threadCm === l ? "bg-slate-900 text-white" : "bg-slate-100 text-slate-700"
                      }`}
                    >
                      {l} cm
                    </button>
                  ))}
                </div>
              </div>

              {/* Stopwatch Panel */}
              <div className="p-3 rounded-xl bg-slate-900 text-white space-y-2.5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-sky-300">
                    <Timer className="w-4 h-4" />
                    <span>Stopwatch (20 Oscillations)</span>
                  </div>
                  <select
                    value={speedMult}
                    onChange={(e) => setSpeedMult(Number(e.target.value))}
                    className="bg-slate-800 border border-slate-700 rounded-lg px-2 py-0.5 text-[11px] font-bold text-slate-200"
                  >
                    <option value={1}>1× Real-Time</option>
                    <option value={4}>4× Lab Speed</option>
                    <option value={10}>10× Fast Lab</option>
                  </select>
                </div>

                <div className="flex items-baseline justify-between font-mono">
                  <span className="text-2xl font-black text-emerald-400">
                    {elapsedSimS.toFixed(2)} s
                  </span>
                  <span className="text-xs text-slate-300">
                    Count: <strong>{oscCount} / 20</strong>
                  </span>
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
                    className="px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-black flex items-center gap-1 cursor-pointer"
                  >
                    {running ? <Square className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                    <span>{running ? "Stop" : "Start 20 Osc"}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setRunning(false);
                      setElapsedSimS(0);
                      setOscCount(0);
                    }}
                    className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold flex items-center gap-1 cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" /> Reset
                  </button>
                  {learningMode === "guided" && oscCount === 20 && (
                    <button
                      type="button"
                      onClick={handleRecord}
                      className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black flex items-center gap-1 cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" /> Record Trial
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    />
  );
};

export default Exp06SimplePendulum;
