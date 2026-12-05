// experiments/physics11/Exp08InclinedPlane.tsx
// Experiment 8 (E8): Downward Force Along an Inclined Plane Acting on a Roller
// and Its Relationship with sin(theta) (NCERT kelm104.pdf, pp. 1-4).

import React, { useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { Plus, CheckCircle2 } from "lucide-react";
import { PhysicsLabShell, LabObservationRow } from "../../framework/PhysicsLabShell";
import { ThreeLabCanvas } from "../../framework/ThreeLabCanvas";
import { PhysicsGraphSpec, computeLinearRegression } from "../../framework/PhysicsGraphEngine";
import { G_STD, computeInclinedPlaneState } from "./engines/batch2Engines";

interface E8Row {
  id: string;
  angleDeg: number;
  sinTheta: number;
  panTotalG: number;
  forceN: number;
}

export const Exp08InclinedPlane: React.FC = () => {
  const [learningMode, setLearningMode] = useState<"guided" | "independent">("guided");
  const [angleDeg, setAngleDeg] = useState<number>(30);
  const [panTotalG, setPanTotalG] = useState<number>(80);
  const [guidedDone, setGuidedDone] = useState(false);
  const [indDone, setIndDone] = useState(false);
  const [rows, setRows] = useState<E8Row[]>([]);

  const rollerMassG = 200; // True mg = 1.96 N
  const st = useMemo(
    () => computeInclinedPlaneState(rollerMassG, angleDeg, panTotalG),
    [angleDeg, panTotalG]
  );

  const liveRef = useRef({ angleDeg, motion: st.motion, panTotalG });
  liveRef.current = { angleDeg, motion: st.motion, panTotalG };

  const handleRecord = () => {
    setRows((prev) => [
      ...prev,
      {
        id: `e8-${Date.now()}`,
        angleDeg,
        sinTheta: st.sinTheta,
        panTotalG,
        forceN: st.appliedForceN,
      },
    ]);
  };

  const graphPts = rows.map((r) => ({ x: r.sinTheta, y: r.forceN }));
  const reg = computeLinearRegression(graphPts);

  const graphs: PhysicsGraphSpec[] = [
    {
      id: "e8-w-sin",
      title: "Downward Force (W) vs sin θ",
      xLabel: "sin θ",
      xUnit: "dimensionless",
      yLabel: "Downward Force W",
      yUnit: "N",
      mode: "linear",
      points: graphPts,
      includeOrigin: true,
      interpretation: (r) =>
        r
          ? `Straight line through origin confirms W ∝ sin θ. Slope = ${r.slope.toFixed(3)} N ≈ roller weight mg (${((rollerMassG / 1000) * G_STD).toFixed(3)} N).`
          : "Record ≥ 2 inclination angles to plot W vs sin θ.",
    },
  ];

  const obsRows: LabObservationRow[] = rows.map((r) => ({
    id: r.id,
    cells: {
      ang: `${r.angleDeg}°`,
      sin: r.sinTheta.toFixed(4),
      mass: r.panTotalG.toFixed(1),
      force: r.forceN.toFixed(3),
    },
  }));

  return (
    <PhysicsLabShell
      experimentNumber={8}
      code="E8"
      sourcePdfRef="NCERT Class 11 Physics Lab Manual (2025–26) • kelm104.pdf, pp. 1–4 (Manual pp. 74–77)"
      overviewSummary="Adjust a 3D hinged inclined plane across angles 15°–55° and balance the downward gravitational force on a 200 g brass roller using a pulley and hanging weight pan, then plot W vs sin θ."
      aim="To find the downward force, along an inclined plane, acting on a roller due to gravity and study its relationship with the angle of inclination by plotting graph between force and sin θ."
      apparatus={[
        { name: "Hinged Inclined Plane with Protractor", spec: "Adjustable angle 15°–55° fitted with frictionless top pulley" },
        { name: "Solid Brass Roller", spec: "Mass m = 200 g (weight mg = 1.96 N)" },
        { name: "Scale Pan & Slotted Weights", spec: "Pan + slotted masses (0–200 g) connected by light string" },
      ]}
      apparatusExplanation={[
        "Resolving the vertical weight mg of the roller into components gives mg cos θ perpendicular to the plane and mg sin θ downward along the incline.",
        "Adjusting the hanging counterweight W until the roller remains neutrally balanced measures W = mg sin θ directly.",
      ]}
      theory={[
        "For a roller of mass m resting on a smooth plane inclined at angle θ to the horizontal, the downward gravitational force parallel to the incline is W = mg sin θ.",
        "Plotting W (y-axis) versus sin θ (x-axis) produces a straight line through the origin with slope equal to the true vertical weight mg of the roller.",
      ]}
      formulae={[
        { name: "Downward Force Along Plane", formula: "W = m g sin θ", units: "N" },
        { name: "Slope of W vs sin θ Graph", formula: "Slope = ΔW / Δ(sin θ) = m g", units: "N" },
      ]}
      procedure={[
        "Set the inclined plane to an initial angle θ (e.g., 20°) using the graduated protractor.",
        "Adjust slotted weights in the hanging pan until the brass roller stays neutrally balanced (neither rolling upward nor downward).",
        "Record θ, sin θ, total pan mass, and downward force W = (M_pan)g.",
        "Repeat for at least 4 inclination angles (e.g., 20°, 30°, 40°, 50°) and plot W vs sin θ.",
      ]}
      precautions={[
        "Ensure the string from roller to pulley runs strictly parallel to the inclined board.",
        "Ensure the pulley rotates smoothly with negligible axle friction.",
      ]}
      sourcesOfError={[
        "Rolling resistance or pulley bearing friction.",
        "Parallax in reading inclination angle θ on the protractor.",
      ]}
      discussion={[
        "Taking the average of the pan weight that just pulls the roller UP and the weight that lets it just roll DOWN cancels symmetric friction errors.",
      ]}
      selfAssessment={[
        "What is the downward force along the plane when θ = 0° and when θ = 90°?",
        "What does the slope of the W vs sin θ graph represent physically?",
      ]}
      vivaQuestions={[
        {
          id: "e8-q1",
          topic: "Component of Weight",
          question: "For a roller of mass m on an inclined plane at angle θ, what is the downward gravitational component parallel to the plane?",
          options: ["m g sin θ", "m g cos θ", "m g tan θ", "m g / sin θ"],
          correctIndex: 0,
          modelAnswer: "W = mg sin θ acts parallel to the incline, while mg cos θ acts perpendicularly to produce normal reaction.",
          explanation: "Standard vector resolution of weight mg.",
        },
        {
          id: "e8-q2",
          topic: "Graph Slope",
          question: "What physical quantity equals the slope of the straight-line graph between W and sin θ?",
          options: ["Total vertical weight mg of the roller", "Coefficient of friction", "Length of the incline", "Acceleration g alone"],
          correctIndex: 0,
          modelAnswer: "Since W = (mg) sin θ, slope = ΔW / Δ(sin θ) = mg.",
          explanation: "At sin θ = 1 (θ = 90°), W equals the full weight mg.",
        },
      ]}
      learningMode={learningMode}
      onChangeLearningMode={setLearningMode}
      guidedSteps={[
        {
          title: "Balance the Brass Roller at θ = 30°",
          instruction: "Adjust pan mass until the roller stops rolling and stays balanced on the incline.",
          hint: "At 30°, sin 30° = 0.5, so ideal pan mass = 200 × 0.5 = 100 g.",
          isComplete: st.motion === "balanced",
        },
        {
          title: "Record ≥ 4 Different Inclination Angles",
          instruction: "Test angles such as 20°, 30°, 40°, and 50°, balance the roller at each angle, and record your observations.",
          hint: `Recorded ${rows.length}/4 angles.`,
          isComplete: rows.length >= 4,
        },
        {
          title: "Verify Linear W vs sin θ Graph",
          instruction: "Inspect the W vs sin θ straight-line graph and verify its slope matches mg ≈ 1.96 N.",
          hint: "Record at least 2 angles to generate the graph.",
          isComplete: reg !== null && rows.length >= 4,
        },
      ]}
      guidedCompleted={guidedDone}
      onCompleteGuided={() => setGuidedDone(true)}
      independentChallenge={{
        prompt: `For roller mass m = 200 g at inclination θ = ${angleDeg}° (sin θ = ${st.sinTheta}), compute the exact balancing force W = mg sin θ (N).`,
        fields: [
          {
            key: "W",
            label: "Downward Force W",
            unit: "N",
            expected: st.idealForceN,
            tolerance: 0.06,
            hint: `W = 0.200 kg × 9.8 m/s² × ${st.sinTheta} = ${st.idealForceN.toFixed(3)} N.`,
          },
        ],
      }}
      independentPassed={indDone}
      onIndependentPassed={() => {
        setIndDone(true);
        handleRecord();
      }}
      observationColumns={[
        { key: "ang", label: "Angle θ", align: "right" },
        { key: "sin", label: "sin θ", align: "right" },
        { key: "mass", label: "Pan Mass (g)", align: "right" },
        { key: "force", label: "Force W (N)", align: "right" },
      ]}
      observationRows={obsRows}
      onDeleteRow={(id) => setRows((p) => p.filter((x) => x.id !== id))}
      onClearRows={() => setRows([])}
      minTrialsRecommended={4}
      graphs={graphs}
      calculations={
        reg
          ? [
              {
                title: "Slope of W vs sin θ Graph (Verification of W = mg sin θ)",
                formula: "Slope = ΔW / Δ(sin θ) = mg",
                substitution: `OLS fit across ${rows.length} inclination angles (R² = ${reg.rSquared.toFixed(4)})`,
                result: `Slope = ${reg.slope.toFixed(3)} N (Theoretical mg = ${((rollerMassG / 1000) * G_STD).toFixed(3)} N)`,
              },
            ]
          : []
      }
      results={[
        {
          label: "Slope of W vs sin θ",
          value: reg ? `${reg.slope.toFixed(3)} N` : "Pending",
          subtext: `Theoretical Roller Weight mg = 1.960 N`,
          tone: "emerald",
        },
        {
          label: "Roller Status at Current θ",
          value: st.motion === "balanced" ? "Balanced ✓" : st.motion === "rolls_up" ? "Rolls Up ↑" : "Rolls Down ↓",
          subtext: `sin ${angleDeg}° = ${st.sinTheta}`,
          tone: "blue",
        },
      ]}
      renderVirtualLab={() => (
        <div className="space-y-4">
          <ThreeLabCanvas
            badgeText="3D Hinged Inclined Plane (E8)"
            statusPill={
              st.motion === "balanced"
                ? `Balanced at θ = ${angleDeg}°!`
                : st.motion === "rolls_up"
                ? "Pan Too Heavy — Rolling Up"
                : "Pan Too Light — Rolling Down"
            }
            initialCamera={{ azimuth: 0.16, elevation: 0.18, distance: 9.0, lookAtY: 0.3 }}
            buildScene={(_scene, root) => {
              const wood = new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.65 });
              const brass = new THREE.MeshStandardMaterial({ color: 0xd4a843, metalness: 0.86, roughness: 0.2 });

              // Baseboard
              const base = new THREE.Mesh(new THREE.BoxGeometry(6.2, 0.22, 1.8), wood);
              base.position.set(0, -1.6, 0);
              root.add(base);

              // Hinged Incline Pivot at left end (-2.6, -1.45, 0)
              const inclinePivot = new THREE.Group();
              inclinePivot.position.set(-2.6, -1.45, 0);
              root.add(inclinePivot);

              const ramp = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.16, 1.4), wood);
              ramp.position.set(2.6, 0, 0);
              inclinePivot.add(ramp);

              const pulley = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.14, 24), brass);
              pulley.rotation.x = Math.PI / 2;
              pulley.position.set(5.3, 0.25, 0);
              inclinePivot.add(pulley);

              // Brass Roller on Ramp
              const roller = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.9, 28), brass);
              roller.rotation.x = Math.PI / 2;
              roller.position.set(2.6, 0.4, 0);
              inclinePivot.add(roller);

              // Hanging Pan in World Space
              const pan = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.35, 0.14, 22), brass);
              root.add(pan);

              let rollerPos = 2.6;
              return (dt) => {
                const cur = liveRef.current;
                const rad = (cur.angleDeg * Math.PI) / 180;
                inclinePivot.rotation.z = rad;
                if (cur.motion === "rolls_up") rollerPos = Math.min(4.4, rollerPos + dt * 1.1);
                else if (cur.motion === "rolls_down") rollerPos = Math.max(0.8, rollerPos - dt * 1.1);
                else rollerPos += (2.6 - rollerPos) * 0.12;
                roller.position.x = rollerPos;
                roller.rotation.y = -rollerPos * 3;

                // Place pan directly below top pulley tip
                const tipX = -2.6 + 5.45 * Math.cos(rad);
                const tipY = -1.45 + 5.45 * Math.sin(rad);
                pan.position.set(tipX, Math.max(-1.2, tipY - 1.4 - (rollerPos - 2.6) * 0.4), 0);
              };
            }}
          />

          <div className="bg-white rounded-2xl border border-slate-200 p-4 space-y-3">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <div className="flex justify-between text-xs font-bold text-slate-700 mb-1">
                  <span>Inclination Angle θ</span>
                  <span className="font-mono text-blue-700">{angleDeg}° (sin θ = {st.sinTheta})</span>
                </div>
                <input
                  type="range"
                  min={15}
                  max={55}
                  step={5}
                  value={angleDeg}
                  onChange={(e) => setAngleDeg(Number(e.target.value))}
                  className="w-full accent-blue-600 cursor-pointer"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs font-bold text-slate-700 mb-1">
                  <span>Total Counterweight Pan Mass (M₂ + M₃)</span>
                  <span className="font-mono text-emerald-700">{panTotalG} g ({st.appliedForceN.toFixed(3)} N)</span>
                </div>
                <input
                  type="range"
                  min={20}
                  max={190}
                  step={1}
                  value={panTotalG}
                  onChange={(e) => setPanTotalG(Number(e.target.value))}
                  className="w-full accent-emerald-600 cursor-pointer"
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-end gap-2">
              {learningMode === "guided" && (
                <button
                  type="button"
                  onClick={() => setPanTotalG(Math.round(st.idealBalanceMassG))}
                  className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold flex items-center gap-1 cursor-pointer"
                >
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /> Fine-Balance Roller
                </button>
              )}
              {learningMode === "guided" && st.motion === "balanced" && (
                <button
                  type="button"
                  onClick={handleRecord}
                  className="px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black flex items-center gap-1 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" /> Record Balanced Reading
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    />
  );
};

export default Exp08InclinedPlane;
