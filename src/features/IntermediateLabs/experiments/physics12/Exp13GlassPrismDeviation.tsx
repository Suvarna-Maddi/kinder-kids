// experiments/physics12/Exp13GlassPrismDeviation.tsx
// Class 12 Physics E13: Angle of Minimum Deviation for a Glass Prism by Plotting
// i–δ Graph and Determining Refractive Index (NCERT Experiments 11-13.pmd.pdf, pp. 14-19).

import React, { useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { Plus } from "lucide-react";
import { PhysicsLabShell, LabObservationRow } from "../../framework/PhysicsLabShell";
import { ThreeLabCanvas } from "../../framework/ThreeLabCanvas";
import { PhysicsGraphSpec } from "../../framework/PhysicsGraphEngine";
import {
  E13_PRISMS,
  E13_PRISM_ANGLE_A_DEG,
  computePrismDeviation,
  computePrismRefractiveIndex,
} from "./engines/opticsEngines";

interface E13Row {
  id: string;
  iDeg: number;
  eDeg: number;
  devDeg: number;
}

export const Exp13GlassPrismDeviation: React.FC = () => {
  const [learningMode, setLearningMode] = useState<"guided" | "independent">("guided");
  const [prismId, setPrismId] = useState<"crown" | "flint">("crown");
  const [incidenceDeg, setIncidenceDeg] = useState<number>(45);
  const [guidedDone, setGuidedDone] = useState(false);
  const [indDone, setIndDone] = useState(false);
  const [rows, setRows] = useState<E13Row[]>([]);

  const prism = E13_PRISMS.find((p) => p.id === prismId) ?? E13_PRISMS[0];
  const opt = useMemo(() => computePrismDeviation(incidenceDeg, prism.trueN), [incidenceDeg, prism.trueN]);

  const liveRef = useRef({ incidenceDeg, devDeg: opt.deviationDeg, r1Deg: opt.r1Deg, eDeg: opt.eDeg });
  liveRef.current = { incidenceDeg, devDeg: opt.deviationDeg, r1Deg: opt.r1Deg, eDeg: opt.eDeg };

  const handleRecord = () => {
    if (!opt.valid) return;
    setRows((p) => [...p, { id: `c12e13-${Date.now()}`, iDeg: incidenceDeg, eDeg: opt.eDeg, devDeg: opt.deviationDeg }]);
  };

  const minDevRow = rows.length ? rows.reduce((best, cur) => (cur.devDeg < best.devDeg ? cur : best), rows[0]) : null;
  const computedN = minDevRow ? computePrismRefractiveIndex(minDevRow.devDeg) : null;

  const graphs: PhysicsGraphSpec[] = [
    {
      id: "c12-e13-idelta",
      title: "Angle of Deviation (δ) vs Angle of Incidence (i) — Prism Curve",
      xLabel: "Angle of Incidence i",
      xUnit: "°",
      yLabel: "Angle of Deviation δ",
      yUnit: "°",
      mode: "curve",
      points: rows.map((r) => ({ x: r.iDeg, y: r.devDeg })),
      interpretation: () =>
        minDevRow && computedN
          ? `U-shaped i–δ curve reaches Minimum Deviation δ_m = ${minDevRow.devDeg.toFixed(1)}° at i ≈ ${minDevRow.iDeg}° (where i = e), giving refractive index n = ${computedN.toFixed(3)}.`
          : "Record ≥ 5 angles of incidence (35° to 60°) to reveal the minimum-deviation valley.",
    },
  ];

  const obsRows: LabObservationRow[] = rows.map((r) => ({
    id: r.id,
    cells: { i: `${r.iDeg}°`, e: `${r.eDeg.toFixed(1)}°`, d: `${r.devDeg.toFixed(2)}°` },
  }));

  return (
    <PhysicsLabShell
      experimentNumber={13}
      code="E13"
      sourcePdfRef="NCERT Class 12 Physics Lab Manual • Experiments 11-13.pmd.pdf, pp. 14–19 (Manual pp. 99–104)"
      overviewSummary="Trace a light ray through a 3D equilateral glass prism (A = 60°) across angles of incidence from 35° to 60°, plot the U-shaped i–δ deviation curve, locate Angle of Minimum Deviation (δ_m), and calculate prism refractive index n."
      aim="To determine the angle of minimum deviation for a given glass prism by plotting a graph between the angle of incidence and the angle of deviation."
      apparatus={[
        { name: "Equilateral Glass Prism (A = 60°)", spec: "Crown glass (n = 1.52) or Flint glass (n = 1.62)" },
        { name: "Drawing Board, Pins (P₁–P₄) & Protractor", spec: "Measures angle of incidence i, emergence e, and deviation δ" },
      ]}
      apparatusExplanation={[
        "As the light ray enters face AB at angle i, it bends toward the normal (r₁), crosses inside the prism, and emerges from face AC at angle e with total deviation δ = i + e − A.",
        "Minimum deviation δ_m occurs uniquely at the symmetric path where i = e and the internal ray runs strictly parallel to the prism base BC!",
      ]}
      theory={[
        "Prism Relation: A = r₁ + r₂ and δ = i + e − A. At minimum deviation δ_m, i = e and r₁ = r₂ = A/2.",
        "Applying Snell's Law gives the Prism Refractive Index formula: n = sin((A + δ_m) / 2) / sin(A / 2).",
      ]}
      formulae={[
        { name: "Angle of Deviation", formula: "δ = i + e − A", units: "degrees (°)" },
        { name: "Prism Refractive Index (n)", formula: "n = sin((A + δ_m) / 2) / sin(A / 2)", units: "dimensionless" },
      ]}
      procedure={[
        "Place the 60° glass prism on the drawing board and direct an incident ray onto face AB starting at i = 35°.",
        "Observe the refracted internal ray and emergent angle e, and record Angle of Deviation δ = i + e − A.",
        "Sweep i in 5° steps (35°, 40°, 45°, 50°, 55°, 60°), inspect the U-shaped i–δ curve, read δ_m, and compute refractive index n.",
      ]}
      precautions={[
        "Keep angle of incidence strictly between 35° and 60° (below ~31° total internal reflection prevents emergence from face AC).",
        "Space optical pins P₁, P₂ at least 5 cm apart for accurate ray alignment.",
      ]}
      sourcesOfError={[
        "Protractor reading error or prism shifting slightly on the drawing paper.",
      ]}
      discussion={[
        "Notice the i–δ curve is asymmetric: δ rises more steeply on the low-incidence side than on the high-incidence side.",
      ]}
      selfAssessment={[
        "What special symmetry holds for the ray inside the prism at the Angle of Minimum Deviation?",
      ]}
      vivaQuestions={[
        {
          id: "c12e13-q1",
          topic: "Minimum Deviation Condition",
          question: "At the Angle of Minimum Deviation (δ_m) of an equilateral prism (A = 60°), which condition is strictly satisfied?",
          options: ["Angle of incidence equals angle of emergence (i = e) and r₁ = r₂ = 30°", "i = 90°", "δ_m = 0°", "e = 0°"],
          correctIndex: 0,
          modelAnswer: "At minimum deviation the ray passes symmetrically parallel to the prism base, so i = e and r₁ = r₂ = A/2 = 30°.",
          explanation: "Reversibility of light guarantees a unique minimum when i = e.",
        },
      ]}
      learningMode={learningMode}
      onChangeLearningMode={setLearningMode}
      guidedSteps={[
        { title: "Sweep Incidence Angles 35° to 60°", instruction: "Set i = 35°, 40°, 45°, 50°, 55°, 60° and record at least 5 points to trace the full U-shaped curve.", hint: `Recorded ${rows.length}/5 incidence angles.`, isComplete: rows.length >= 5 },
        { title: "Identify Minimum Deviation δ_m & Refractive Index n", instruction: "Inspect the i–δ curve below to confirm the minimum valley δ_m and resulting refractive index n.", hint: "Record ≥ 5 angles spanning both sides of ~50°.", isComplete: computedN !== null && rows.length >= 5 },
      ]}
      guidedCompleted={guidedDone}
      onCompleteGuided={() => setGuidedDone(true)}
      independentChallenge={{
        prompt: `For A = 60° and observed minimum deviation δ_m = ${
          computePrismDeviation(prismId === "crown" ? 49 : 54, prism.trueN).deviationDeg
        }°, calculate the prism refractive index n = sin((A + δ_m)/2) / sin(A/2).`,
        fields: [
          { key: "n", label: "Prism Refractive Index n", unit: "ratio", expected: prism.trueN, tolerance: 0.03, hint: `sin((60 + δ_m)/2) / sin(30°) = ${prism.trueN.toFixed(2)}.` },
        ],
      }}
      independentPassed={indDone}
      onIndependentPassed={() => { setIndDone(true); handleRecord(); }}
      observationColumns={[
        { key: "i", label: "Incidence i", align: "right" },
        { key: "e", label: "Emergence e", align: "right" },
        { key: "d", label: "Deviation δ = i+e−A", align: "right" },
      ]}
      observationRows={obsRows}
      onDeleteRow={(id) => setRows((p) => p.filter((x) => x.id !== id))}
      onClearRows={() => setRows([])}
      minTrialsRecommended={5}
      graphs={graphs}
      calculations={
        minDevRow && computedN
          ? [{ title: "Refractive Index from Minimum Deviation", formula: "n = sin((A + δ_m) / 2) / sin(A / 2)", substitution: `A = 60°, δ_m = ${minDevRow.devDeg.toFixed(2)}° ⇒ sin(${((60 + minDevRow.devDeg) / 2).toFixed(2)}°) / sin(30°)`, result: `n = ${computedN.toFixed(3)} (True = ${prism.trueN})` }]
          : []
      }
      results={[
        { label: "Minimum Deviation (δ_m)", value: minDevRow ? `${minDevRow.devDeg.toFixed(2)}°` : "Pending", subtext: minDevRow ? `Occurred near i = ${minDevRow.iDeg}°` : "Record 35°–60°", tone: "blue" },
        { label: "Prism Refractive Index (n)", value: computedN ? computedN.toFixed(3) : "Pending", subtext: prism.name, tone: "emerald" },
      ]}
      renderVirtualLab={() => (
        <div className="space-y-4">
          <ThreeLabCanvas
            badgeText="3D Glass Prism Ray Bench (Class 12 E13)"
            statusPill={opt.valid ? `i = ${incidenceDeg}° • e = ${opt.eDeg}° • δ = ${opt.deviationDeg}°` : "Total Internal Reflection! Increase i"}
            initialCamera={{ azimuth: 0.0, elevation: 0.72, distance: 7.4, lookAtY: -0.2 }}
            buildScene={(_scene, root) => {
              const board = new THREE.Mesh(new THREE.BoxGeometry(6.8, 0.2, 4.4), new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.85 }));
              board.position.y = -0.8;
              root.add(board);

              // Equilateral Triangular Glass Prism (3-sided cylinder)
              const prismMesh = new THREE.Mesh(
                new THREE.CylinderGeometry(1.35, 1.35, 1.0, 3),
                new THREE.MeshStandardMaterial({ color: 0x7dd3fc, transparent: true, opacity: 0.56, roughness: 0.08, metalness: 0.12 })
              );
              prismMesh.rotation.y = Math.PI / 6;
              prismMesh.position.set(0, -0.2, 0);
              root.add(prismMesh);

              const rayGeo = new THREE.BufferGeometry();
              const rayLine = new THREE.Line(rayGeo, new THREE.LineBasicMaterial({ color: 0xef4444 }));
              root.add(rayLine);

              return () => {
                const cur = liveRef.current;
                // Compute clean top-down ray path through left face (-0.55, 0) -> right face (+0.55, 0)
                const iRad = ((cur.incidenceDeg - 30) * Math.PI) / 180;
                const eRad = ((cur.eDeg - 30) * Math.PI) / 180;
                const pStart = new THREE.Vector3(-0.55 - Math.cos(iRad) * 2.4, -0.2, Math.sin(iRad) * 2.4);
                const pIn = new THREE.Vector3(-0.55, -0.2, 0);
                const pOut = new THREE.Vector3(0.55, -0.2, 0.05 * (cur.r1Deg - 30));
                const pEnd = new THREE.Vector3(0.55 + Math.cos(eRad) * 2.4, -0.2, pOut.z + Math.sin(eRad) * 2.4);
                rayGeo.setFromPoints([pStart, pIn, pOut, pEnd]);
              };
            }}
          />

          <div className="bg-white rounded-2xl border border-slate-200 p-4 space-y-3">
            <div className="flex flex-wrap gap-2">
              {E13_PRISMS.map((p) => (
                <button key={p.id} type="button" onClick={() => { setPrismId(p.id); setRows([]); }} className={`px-3 py-1.5 rounded-xl text-xs font-bold border cursor-pointer ${prismId === p.id ? "bg-slate-900 text-white border-slate-900" : "bg-slate-50 text-slate-700 border-slate-200"}`}>
                  {p.name}
                </button>
              ))}
            </div>
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs font-bold text-slate-700">
                <span>Angle of Incidence i (Prism Angle A = {E13_PRISM_ANGLE_A_DEG}°)</span>
                <span className="font-mono text-indigo-700">i = {incidenceDeg}° • e = {opt.eDeg}° • δ = {opt.deviationDeg}°</span>
              </div>
              <input type="range" min={35} max={62} step={1} value={incidenceDeg} onChange={(e) => setIncidenceDeg(Number(e.target.value))} className="w-full accent-blue-600 cursor-pointer" />
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap gap-1.5">
                  {[35, 40, 45, 50, 55, 60].map((ang) => (
                    <button key={ang} type="button" onClick={() => setIncidenceDeg(ang)} className={`px-2.5 py-1 rounded-lg text-xs font-mono font-bold cursor-pointer ${incidenceDeg === ang ? "bg-blue-600 text-white" : "bg-slate-100 text-slate-700"}`}>
                      {ang}°
                    </button>
                  ))}
                </div>
                {learningMode === "guided" && opt.valid && (
                  <button type="button" onClick={handleRecord} className="px-3.5 py-1.5 rounded-xl bg-emerald-600 text-white text-xs font-black flex items-center gap-1 cursor-pointer">
                    <Plus className="w-3.5 h-3.5" /> Record (i, δ)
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

export default Exp13GlassPrismDeviation;
