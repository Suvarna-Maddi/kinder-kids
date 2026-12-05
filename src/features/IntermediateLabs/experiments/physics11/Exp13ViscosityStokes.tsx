// experiments/physics11/Exp13ViscosityStokes.tsx
// Experiment 13 (E13): Determination of Coefficient of Viscosity of a Liquid
// by Measuring Terminal Velocity of a Spherical Body (NCERT kelm106.pdf, pp. 11-15).

import React, { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { Play, RotateCcw, Plus } from "lucide-react";
import { PhysicsLabShell, LabObservationRow } from "../../framework/PhysicsLabShell";
import { ThreeLabCanvas } from "../../framework/ThreeLabCanvas";
import { PhysicsGraphSpec, computeLinearRegression } from "../../framework/PhysicsGraphEngine";
import {
  E13_FALL_DISTANCE_M,
  E13_LIQUIDS,
  E13_STEEL_RHO,
  computeStokesTerminalVelocity,
  computeViscosityFromSlope,
} from "./engines/batch4Engines";

interface E13Row {
  id: string;
  radiusMm: number;
  rSqMm2: number;
  timeS: number;
  velocityMps: number;
}

export const Exp13ViscosityStokes: React.FC = () => {
  const [learningMode, setLearningMode] = useState<"guided" | "independent">("guided");
  const [liquidId, setLiquidId] = useState<"glycerine" | "castor_oil">("glycerine");
  const [radiusMm, setRadiusMm] = useState<number>(2.0);
  const [dropping, setDropping] = useState(false);
  const [ballProgress, setBallProgress] = useState(0); // 0 (top) -> 1 (bottom)
  const [measuredTimeS, setMeasuredTimeS] = useState<number>(0);
  const [guidedDone, setGuidedDone] = useState(false);
  const [indDone, setIndDone] = useState(false);
  const [rows, setRows] = useState<E13Row[]>([]);

  const liquid = E13_LIQUIDS.find((l) => l.id === liquidId) ?? E13_LIQUIDS[0];
  const phys = useMemo(
    () => computeStokesTerminalVelocity(radiusMm, liquid.sigma, liquid.etaTrue),
    [radiusMm, liquid.sigma, liquid.etaTrue]
  );

  const liveRef = useRef({ ballProgress, radiusMm, liquidColor: liquid.color });
  liveRef.current = { ballProgress, radiusMm, liquidColor: liquid.color };

  // Animate steel ball falling at exact scaled Stokes' terminal velocity
  useEffect(() => {
    if (!dropping) return;
    let last = performance.now();
    const simSpeed = 3.5; // Smooth visible timing
    const id = setInterval(() => {
      const now = performance.now();
      const dtSim = ((now - last) / 1000) * simSpeed;
      last = now;
      setMeasuredTimeS((prevT) => {
        const nextT = prevT + dtSim;
        const frac = Math.min(1, nextT / phys.fallTimeS);
        setBallProgress(frac);
        if (frac >= 1) {
          setDropping(false);
          return phys.fallTimeS;
        }
        return nextT;
      });
    }, 28);
    return () => clearInterval(id);
  }, [dropping, phys.fallTimeS]);

  const handleRecord = () => {
    const t = measuredTimeS >= phys.fallTimeS * 0.95 ? measuredTimeS : phys.fallTimeS;
    const v = E13_FALL_DISTANCE_M / t;
    setRows((prev) => [
      ...prev,
      {
        id: `e13-${Date.now()}`,
        radiusMm,
        rSqMm2: phys.rSqMm2,
        timeS: Number(t.toFixed(2)),
        velocityMps: Number(v.toFixed(5)),
      },
    ]);
  };

  const graphPts = rows.map((r) => ({ x: r.rSqMm2, y: r.velocityMps }));
  const reg = computeLinearRegression(graphPts);
  const etaEstimated = reg ? computeViscosityFromSlope(reg.slope, liquid.sigma) : null;

  const graphs: PhysicsGraphSpec[] = [
    {
      id: "e13-v-r2",
      title: "Terminal Velocity (v) vs Square of Radius (r²)",
      xLabel: "r²",
      xUnit: "mm²",
      yLabel: "Terminal Velocity v",
      yUnit: "m/s",
      mode: "linear",
      points: graphPts,
      includeOrigin: true,
      interpretation: (r) =>
        r
          ? `Straight line through origin verifies Stokes' Law (v ∝ r²). η = 2(ρ − σ)g / (9 × slope) = ${computeViscosityFromSlope(
              r.slope,
              liquid.sigma
            )} Pa·s.`
          : "Drop ≥ 2 different steel ball radii to plot v vs r².",
    },
  ];

  const obsRows: LabObservationRow[] = rows.map((r) => ({
    id: r.id,
    cells: {
      r: r.radiusMm.toFixed(2),
      r2: r.rSqMm2.toFixed(2),
      t: r.timeS.toFixed(2),
      v: r.velocityMps.toFixed(4),
    },
  }));

  return (
    <PhysicsLabShell
      experimentNumber={13}
      code="E13"
      sourcePdfRef="NCERT Class 11 Physics Lab Manual (2025–26) • kelm106.pdf, pp. 11–15 (Manual pp. 99–103)"
      overviewSummary="Drop steel ball bearings of different radii into a tall transparent glass jar of glycerine or castor oil, measure terminal fall time between rubber reference bands A and B, plot v vs r², and determine Coefficient of Viscosity (η)."
      aim="To determine the coefficient of viscosity of a given liquid by measuring the terminal velocity of a spherical body."
      apparatus={[
        { name: "Tall Transparent Glass Jar with Viscous Liquid", spec: "Glycerine (σ = 1260 kg/m³) or Castor Oil (σ = 960 kg/m³) with bands A & B spaced d = 50 cm" },
        { name: "Steel Ball Bearings", spec: "Density ρ = 7800 kg/m³; radii r = 1.0, 1.5, 2.0, 2.5, 3.0 mm" },
        { name: "Stopwatch & Screw Gauge", spec: "For terminal fall time t and precise ball radius r" },
      ]}
      apparatusExplanation={[
        "Upper band A is placed well below the free surface so the falling steel sphere reaches constant terminal velocity before timing starts.",
        "Between bands A and B (d = 0.50 m), weight = upthrust + viscous drag, so velocity v = d / t stays strictly constant.",
      ]}
      theory={[
        "By Stokes' Law, viscous drag force on a sphere of radius r moving at speed v is F_v = 6πηrv.",
        "At terminal velocity: (4/3)πr³(ρ − σ)g = 6πηrv ⇒ v = [2(ρ − σ)g / (9η)] r². Plotting v vs r² gives a straight line through the origin whose slope yields η.",
      ]}
      formulae={[
        { name: "Stokes' Viscous Drag", formula: "F_v = 6 π η r v", units: "N" },
        { name: "Terminal Velocity", formula: "v = 2 r² (ρ − σ) g / (9 η)", units: "m/s" },
        { name: "Coefficient of Viscosity (η)", formula: "η = 2 (ρ − σ) g / (9 × slope(v vs r²))", units: "Pa·s (N·s/m²)" },
      ]}
      procedure={[
        "Choose Glycerine or Castor Oil and verify densities (ρ_steel = 7800 kg/m³, band spacing d = 50 cm).",
        "Select a steel ball radius r (e.g., 1.5 mm) and release it gently along the central axis of the jar.",
        "Time the uniform terminal fall between upper band A and lower band B to compute v = 0.50 / t.",
        "Repeat for at least 4 different ball radii (1.0, 1.5, 2.0, 2.5, 3.0 mm), plot v vs r², and compute η.",
      ]}
      precautions={[
        "Drop balls gently along the central axis so wall-drag effects remain negligible.",
        "Place upper marker band A far enough below the surface for terminal velocity to stabilize.",
      ]}
      sourcesOfError={[
        "Temperature fluctuations significantly change liquid viscosity η.",
        "Parallax when judging passage across rubber reference bands A and B.",
      ]}
      discussion={[
        "Because viscosity η of liquids drops rapidly as temperature rises, the room temperature must always be reported alongside η.",
      ]}
      selfAssessment={[
        "Why must the upper marker band A be positioned well below the liquid surface?",
        "How does terminal velocity change when ball radius is doubled?",
      ]}
      vivaQuestions={[
        {
          id: "e13-q1",
          topic: "Stokes' Law",
          question: "According to Stokes' Law, terminal velocity v of a small sphere falling through a viscous liquid is proportional to:",
          options: ["r² (square of radius)", "r (radius)", "1/r", "r³"],
          correctIndex: 0,
          modelAnswer: "v = 2r²(ρ − σ)g / (9η), so v ∝ r².",
          explanation: "Net weight scales as r³ while Stokes drag scales as r·v, leaving v ∝ r².",
        },
        {
          id: "e13-q2",
          topic: "Units",
          question: "What is the SI unit of Coefficient of Viscosity (η)?",
          options: ["Pa·s (or N·s m⁻² / Poiseuille)", "N/m", "m/s²", "J/kg"],
          correctIndex: 0,
          modelAnswer: "SI unit is Pa·s (N·s/m²); 1 Pa·s = 10 Poise.",
          explanation: "From η = F / (6πrv), units are N / (m · m/s) = N·s/m² = Pa·s.",
        },
      ]}
      learningMode={learningMode}
      onChangeLearningMode={setLearningMode}
      guidedSteps={[
        {
          title: "Release Steel Ball Bearing & Measure Fall Time",
          instruction: "Click 'Drop Steel Ball' and watch it fall steadily between bands A and B (d = 50 cm).",
          hint: "Click 'Drop Steel Ball' below.",
          isComplete: ballProgress >= 1 || rows.length >= 1,
        },
        {
          title: "Record ≥ 4 Different Ball Radii",
          instruction: "Drop steel balls of radii 1.0, 1.5, 2.0, and 2.5 mm and record each terminal velocity.",
          hint: `Recorded ${rows.length}/4 radii.`,
          isComplete: rows.length >= 4,
        },
        {
          title: "Extract Coefficient of Viscosity η from v vs r² Graph",
          instruction: "Review the v vs r² linear regression below and verify η.",
          hint: "Record ≥ 2 different radii.",
          isComplete: etaEstimated !== null && rows.length >= 4,
        },
      ]}
      guidedCompleted={guidedDone}
      onCompleteGuided={() => setGuidedDone(true)}
      independentChallenge={{
        prompt: `For steel ball r = ${radiusMm} mm falling d = 0.50 m in t = ${phys.fallTimeS} s, calculate terminal velocity v (m/s) and viscosity η (Pa·s).`,
        fields: [
          {
            key: "v",
            label: "Terminal Velocity v = d / t",
            unit: "m/s",
            expected: phys.vTerminalMps,
            tolerance: 0.008,
            hint: `0.50 / ${phys.fallTimeS} = ${phys.vTerminalMps.toFixed(4)} m/s.`,
          },
          {
            key: "eta",
            label: "Viscosity η",
            unit: "Pa·s",
            expected: liquid.etaTrue,
            tolerance: 0.08,
            hint: `η = 2 r² (ρ − σ) g / (9 v) ≈ ${liquid.etaTrue} Pa·s.`,
          },
        ],
      }}
      independentPassed={indDone}
      onIndependentPassed={() => {
        setIndDone(true);
        handleRecord();
      }}
      observationColumns={[
        { key: "r", label: "Radius r (mm)", align: "right" },
        { key: "r2", label: "r² (mm²)", align: "right" },
        { key: "t", label: "Time t (s)", align: "right" },
        { key: "v", label: "Terminal v (m/s)", align: "right" },
      ]}
      observationRows={obsRows}
      onDeleteRow={(id) => setRows((p) => p.filter((x) => x.id !== id))}
      onClearRows={() => setRows([])}
      minTrialsRecommended={4}
      graphs={graphs}
      calculations={
        etaEstimated && reg
          ? [
              {
                title: "Coefficient of Viscosity (η) from v vs r² Slope",
                formula: "η = 2 (ρ − σ) g / (9 × slope)",
                substitution: `ρ = ${E13_STEEL_RHO}, σ = ${liquid.sigma} kg/m³, slope = ${reg.slope.toFixed(5)} m/(s·mm²)`,
                result: `η = ${etaEstimated} Pa·s (${(etaEstimated * 10).toFixed(2)} Poise)`,
              },
            ]
          : []
      }
      results={[
        {
          label: "Coefficient of Viscosity (η)",
          value: etaEstimated ? `${etaEstimated} Pa·s` : "Pending",
          subtext: etaEstimated ? `${(etaEstimated * 10).toFixed(2)} Poise (${liquid.name.split(" (")[0]})` : "Drop ≥ 2 ball sizes",
          tone: "emerald",
        },
        {
          label: "Current Ball Terminal Speed",
          value: `${phys.vTerminalMps.toFixed(4)} m/s`,
          subtext: `Fall time for 50 cm = ${phys.fallTimeS} s`,
          tone: "blue",
        },
      ]}
      renderVirtualLab={() => (
        <div className="space-y-4">
          <ThreeLabCanvas
            badgeText="3D Stokes' Viscosity Cylinder (E13)"
            statusPill={dropping ? `Falling: ${measuredTimeS.toFixed(2)} s` : ballProgress >= 1 ? `Reached Band B in ${measuredTimeS.toFixed(2)} s!` : "Ready to Drop"}
            initialCamera={{ azimuth: 0.2, elevation: 0.14, distance: 8.8, lookAtY: 0.4 }}
            buildScene={(_scene, root) => {
              const glass = new THREE.MeshStandardMaterial({ color: 0xe0f2fe, transparent: true, opacity: 0.28, roughness: 0.08 });
              const liqMat = new THREE.MeshStandardMaterial({ color: 0xfef3c7, transparent: true, opacity: 0.52, roughness: 0.14 });
              const bandMat = new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.5 });

              const jar = new THREE.Mesh(new THREE.CylinderGeometry(1.05, 1.05, 5.2, 32, 1, true), glass);
              jar.position.y = 0.4;
              root.add(jar);

              const liq = new THREE.Mesh(new THREE.CylinderGeometry(0.98, 0.98, 4.7, 32), liqMat);
              liq.position.y = 0.2;
              root.add(liq);

              // Reference Rubber Bands A (top, y = 1.6) & B (bottom, y = -1.6)
              const bandA = new THREE.Mesh(new THREE.TorusGeometry(1.06, 0.04, 10, 32), bandMat);
              bandA.rotation.x = Math.PI / 2;
              bandA.position.y = 1.6;
              root.add(bandA);

              const bandB = new THREE.Mesh(new THREE.TorusGeometry(1.06, 0.04, 10, 32), bandMat);
              bandB.rotation.x = Math.PI / 2;
              bandB.position.y = -1.6;
              root.add(bandB);

              const ball = new THREE.Mesh(
                new THREE.SphereGeometry(0.16, 24, 24),
                new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.94, roughness: 0.15 })
              );
              root.add(ball);

              return () => {
                const cur = liveRef.current;
                liqMat.color.set(cur.liquidColor);
                const s = 0.55 + cur.radiusMm * 0.32;
                ball.scale.set(s, s, s);
                ball.position.set(0, 1.6 - cur.ballProgress * 3.2, 0);
              };
            }}
          />

          <div className="bg-white rounded-2xl border border-slate-200 p-4 space-y-3">
            <div className="flex flex-wrap gap-2">
              {E13_LIQUIDS.map((l) => (
                <button
                  key={l.id}
                  type="button"
                  disabled={dropping}
                  onClick={() => {
                    setLiquidId(l.id);
                    setRows([]);
                    setBallProgress(0);
                    setMeasuredTimeS(0);
                  }}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold border cursor-pointer ${
                    liquidId === l.id ? "bg-slate-900 text-white border-slate-900" : "bg-slate-50 text-slate-700 border-slate-200"
                  }`}
                >
                  {l.name}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-xs font-bold text-slate-700">Steel Ball Radius (r):</span>
                {[1.0, 1.5, 2.0, 2.5, 3.0].map((r) => (
                  <button
                    key={r}
                    type="button"
                    disabled={dropping}
                    onClick={() => {
                      setRadiusMm(r);
                      setBallProgress(0);
                      setMeasuredTimeS(0);
                    }}
                    className={`px-2.5 py-1 rounded-lg text-xs font-mono font-bold cursor-pointer ${
                      radiusMm === r ? "bg-blue-600 text-white" : "bg-slate-100 text-slate-700"
                    }`}
                  >
                    {r.toFixed(1)} mm
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={dropping}
                  onClick={() => {
                    setBallProgress(0);
                    setMeasuredTimeS(0);
                    setDropping(true);
                  }}
                  className="px-3.5 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-40 text-white text-xs font-black flex items-center gap-1 cursor-pointer"
                >
                  <Play className="w-3.5 h-3.5" /> Drop Steel Ball
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setDropping(false);
                    setBallProgress(0);
                    setMeasuredTimeS(0);
                  }}
                  className="px-2.5 py-1.5 rounded-xl bg-slate-100 text-xs font-bold flex items-center gap-1 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" /> Reset
                </button>
                {learningMode === "guided" && ballProgress >= 1 && (
                  <button
                    type="button"
                    onClick={handleRecord}
                    className="px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black flex items-center gap-1 cursor-pointer"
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

export default Exp13ViscosityStokes;
