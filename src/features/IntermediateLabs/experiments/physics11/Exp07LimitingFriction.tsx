// experiments/physics11/Exp07LimitingFriction.tsx
// Experiment 7 (E7): Relation Between Force of Limiting Friction and Normal Reaction
// and Coefficient of Limiting Friction (NCERT kelm103.pdf, pp. 9-14).

import React, { useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { Plus, RotateCcw } from "lucide-react";
import { PhysicsLabShell, LabObservationRow } from "../../framework/PhysicsLabShell";
import { ThreeLabCanvas } from "../../framework/ThreeLabCanvas";
import { PhysicsGraphSpec, computeLinearRegression } from "../../framework/PhysicsGraphEngine";
import { E7_SURFACES, computeFrictionState } from "./engines/batch2Engines";

interface E7Row {
  id: string;
  normalG: number;
  normalN: number;
  limitingG: number;
  limitingN: number;
  mu: number;
}

export const Exp07LimitingFriction: React.FC = () => {
  const [learningMode, setLearningMode] = useState<"guided" | "independent">("guided");
  const [surfaceId, setSurfaceId] = useState<"wood_wood" | "wood_glass">("wood_wood");
  const [addedBlockG, setAddedBlockG] = useState<number>(0);
  const [addedPanG, setAddedPanG] = useState<number>(10);
  const [guidedDone, setGuidedDone] = useState(false);
  const [indDone, setIndDone] = useState(false);
  const [rows, setRows] = useState<E7Row[]>([]);

  const blockMassG = 150;
  const panMassG = 20;
  const surf = E7_SURFACES.find((s) => s.id === surfaceId) ?? E7_SURFACES[0];

  const st = useMemo(
    () => computeFrictionState(blockMassG, addedBlockG, panMassG, addedPanG, surf.muTrue),
    [addedBlockG, addedPanG, surf.muTrue]
  );

  const liveRef = useRef({ isSliding: st.isSliding, addedBlockG, addedPanG, surfColor: surf.color });
  liveRef.current = { isSliding: st.isSliding, addedBlockG, addedPanG, surfColor: surf.color };

  const handleRecord = () => {
    setRows((prev) => [
      ...prev,
      {
        id: `e7-${Date.now()}`,
        normalG: st.normalMassG,
        normalN: st.normalForceN,
        limitingG: st.pullingMassG,
        limitingN: st.pullingForceN,
        mu: st.computedMu,
      },
    ]);
  };

  const graphPts = rows.map((r) => ({ x: r.normalN, y: r.limitingN }));
  const reg = computeLinearRegression(graphPts);
  const meanMu = rows.length ? rows.reduce((a, b) => a + b.mu, 0) / rows.length : null;

  const graphs: PhysicsGraphSpec[] = [
    {
      id: "e7-fl-r",
      title: "Limiting Friction (F_L) vs Normal Reaction (R)",
      xLabel: "Normal Reaction R",
      xUnit: "N",
      yLabel: "Limiting Friction F_L",
      yUnit: "N",
      mode: "linear",
      points: graphPts,
      includeOrigin: true,
      interpretation: (r) =>
        r
          ? `Straight line through origin verifies F_L ∝ R. Slope = Coefficient of Limiting Friction μₛ = ${r.slope.toFixed(3)}.`
          : "Record ≥ 2 loads to plot F_L vs R.",
    },
  ];

  const obsRows: LabObservationRow[] = rows.map((r) => ({
    id: r.id,
    cells: {
      R_g: r.normalG,
      R_N: r.normalN.toFixed(3),
      F_g: r.limitingG,
      F_N: r.limitingN.toFixed(3),
      mu: r.mu.toFixed(3),
    },
  }));

  return (
    <PhysicsLabShell
      experimentNumber={7}
      code="E7"
      sourcePdfRef="NCERT Class 11 Physics Lab Manual (2025–26) • kelm103.pdf, pp. 9–14 (Manual pp. 68–73)"
      overviewSummary="Load a wooden block on a horizontal tabletop connected over an edge pulley to a hanging scale pan. Increment pan weights until the block just begins to slide, plot F_L vs R, and determine μₛ."
      aim="To study the relation between force of limiting friction and normal reaction and to find the coefficient of friction between surface of a moving block and that of a horizontal surface."
      apparatus={[
        { name: "Wooden Block with Hook", spec: "Mass M₀ = 150 g" },
        { name: "Horizontal Wooden Tabletop / Glass Surface", spec: "Equipped with frictionless edge pulley" },
        { name: "Scale Pan & Slotted Weights", spec: "Pan mass p₀ = 20 g; slotted masses 0–250 g" },
      ]}
      apparatusExplanation={[
        "Adding slotted masses m atop the wooden block increases Normal Reaction R = (M₀ + m)g.",
        "Adding small weights p into the hanging pan increases horizontal pulling tension F = (p₀ + p)g until it overcomes static friction F_L.",
      ]}
      theory={[
        "The maximum static friction opposing impending motion is Limiting Friction (F_L). Experimentally, F_L is directly proportional to the Normal Reaction R between surfaces: F_L = μₛ R.",
        "Therefore, plotting F_L (y-axis) against R (x-axis) yields a straight line passing through the origin whose slope equals the Coefficient of Limiting Friction μₛ.",
      ]}
      formulae={[
        { name: "Normal Reaction (R)", formula: "R = (M₀ + m) g", units: "N" },
        { name: "Limiting Friction (F_L)", formula: "F_L = (p₀ + p) g", units: "N" },
        { name: "Coefficient of Friction (μₛ)", formula: "μₛ = F_L / R = Slope of F_L vs R graph", units: "dimensionless" },
      ]}
      procedure={[
        "Place the wooden block (M₀ = 150 g) on the horizontal surface and connect its hook over the pulley to the hanging scale pan (p₀ = 20 g).",
        "Increase weights in the pan gradually until the wooden block JUST starts sliding smoothly across the tabletop.",
        "Record Normal Reaction R and Limiting Friction F_L.",
        "Stack additional slotted masses (50 g, 100 g, 150 g, 200 g) on top of the block, repeat, and plot F_L vs R to read μₛ.",
      ]}
      precautions={[
        "Keep the tabletop strictly horizontal and the pulling string parallel to the surface.",
        "Add pan weights gently in small increments near the threshold of sliding.",
      ]}
      sourcesOfError={[
        "Friction in the pulley axle adding to apparent limiting friction.",
        "Non-uniform surface roughness or slanted string angle.",
      ]}
      discussion={[
        "Coefficient of limiting friction μₛ depends on the nature of the two surfaces in contact (wood-on-wood > wood-on-glass) and is independent of apparent contact area.",
      ]}
      selfAssessment={[
        "Why does the block accelerate noticeably right after overcoming static limiting friction?",
        "How does μₛ change when the wooden surface is replaced by smooth glass?",
      ]}
      vivaQuestions={[
        {
          id: "e7-q1",
          topic: "Graph Slope",
          question: "What physical quantity is represented by the slope of the Limiting Friction (F_L) vs Normal Reaction (R) graph?",
          options: ["Coefficient of limiting friction (μₛ)", "Acceleration due to gravity (g)", "Young's modulus", "Mass of the block"],
          correctIndex: 0,
          modelAnswer: "Since F_L = μₛ R, the slope ΔF_L / ΔR directly equals the dimensionless coefficient of limiting friction μₛ.",
          explanation: "Linear proportionality F_L = μₛ R makes μₛ the constant of proportionality.",
        },
        {
          id: "e7-q2",
          topic: "Contact Area",
          question: "If you rest the same wooden block on its narrower side instead of its wider face, how does limiting friction F_L change?",
          options: ["It remains virtually unchanged (independent of apparent area).", "It becomes half.", "It doubles.", "It becomes zero."],
          correctIndex: 0,
          modelAnswer: "Limiting friction depends on normal reaction R and surface pair μₛ, not on apparent macroscopic contact area.",
          explanation: "Second law of static friction.",
        },
      ]}
      learningMode={learningMode}
      onChangeLearningMode={setLearningMode}
      guidedSteps={[
        {
          title: "Increase Pan Weight Until Block Just Slides",
          instruction: "Raise pan weight slowly until the wooden block overcomes static friction and begins sliding.",
          hint: "Slide 'Added Pan Mass (p)' right until status turns 'Sliding Threshold Reached!'.",
          isComplete: st.isSliding,
        },
        {
          title: "Record ≥ 4 Normal Loads (m = 0, 50, 100, 150 g)",
          instruction: "Stack additional masses on the wooden block, find the new sliding threshold each time, and record 4 trials.",
          hint: `Recorded ${rows.length}/4 trials.`,
          isComplete: rows.length >= 4,
        },
        {
          title: "Analyze F_L vs R Graph Slope (μₛ)",
          instruction: "Inspect the plotted F_L vs R straight line and note the slope μₛ.",
          hint: "Record ≥2 different normal loads.",
          isComplete: reg !== null && rows.length >= 4,
        },
      ]}
      guidedCompleted={guidedDone}
      onCompleteGuided={() => setGuidedDone(true)}
      independentChallenge={{
        prompt: `For Normal Load R = ${st.normalForceN.toFixed(3)} N (${st.normalMassG} g), find the minimum pan load F_L that just slides the block, and calculate μₛ = F_L / R.`,
        fields: [
          {
            key: "FL",
            label: "Limiting Friction F_L",
            unit: "N",
            expected: st.limitingFrictionN,
            tolerance: 0.08,
            hint: `Just-sliding total pan mass is ~${st.limitingMassG} g ⇒ F_L ≈ ${st.limitingFrictionN.toFixed(3)} N.`,
          },
          {
            key: "mu",
            label: "Coefficient μₛ",
            unit: "ratio",
            expected: surf.muTrue,
            tolerance: 0.04,
            hint: `μₛ = F_L / R ≈ ${surf.muTrue.toFixed(2)}.`,
          },
        ],
      }}
      independentPassed={indDone}
      onIndependentPassed={() => {
        setIndDone(true);
        handleRecord();
      }}
      observationColumns={[
        { key: "R_g", label: "M₀+m (g)", align: "right" },
        { key: "R_N", label: "Normal R (N)", align: "right" },
        { key: "F_g", label: "p₀+p (g)", align: "right" },
        { key: "F_N", label: "Limiting F_L (N)", align: "right" },
        { key: "mu", label: "μₛ = F_L/R", align: "right" },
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
                title: "Coefficient of Limiting Friction from F_L vs R Graph",
                formula: "μₛ = Slope = ΔF_L / ΔR",
                substitution: `Linear regression over ${rows.length} loads (R² = ${reg.rSquared.toFixed(4)})`,
                result: `μₛ = ${reg.slope.toFixed(3)} (Mean ratio = ${(meanMu ?? reg.slope).toFixed(3)})`,
              },
            ]
          : []
      }
      results={[
        {
          label: "Coefficient of Friction (μₛ)",
          value: reg ? reg.slope.toFixed(3) : meanMu ? meanMu.toFixed(3) : "Pending",
          subtext: surf.name,
          tone: "emerald",
        },
        {
          label: "Current Pulling Force vs Threshold",
          value: `${st.pullingForceN.toFixed(3)} N`,
          subtext: st.isSliding ? "Exceeds F_L — Block Sliding!" : "Static — Below F_L",
          tone: "blue",
        },
      ]}
      renderVirtualLab={() => (
        <div className="space-y-4">
          <ThreeLabCanvas
            badgeText="3D Friction & Pulley Bench (E7)"
            statusPill={st.isSliding ? "Limiting Friction Reached — Sliding!" : "Static Equilibrium"}
            initialCamera={{ azimuth: 0.25, elevation: 0.26, distance: 8.8, lookAtY: 0.1 }}
            buildScene={(_scene, root) => {
              const tableMat = new THREE.MeshStandardMaterial({ color: 0x9c6644, roughness: 0.65 });
              const tableTop = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.24, 2.2), tableMat);
              tableTop.position.set(-0.5, 0.2, 0);
              tableTop.receiveShadow = true;
              root.add(tableTop);

              // Edge Pulley at x = 2.45
              const pulley = new THREE.Mesh(
                new THREE.CylinderGeometry(0.28, 0.28, 0.16, 24),
                new THREE.MeshStandardMaterial({ color: 0xd4a843, metalness: 0.85, roughness: 0.2 })
              );
              pulley.rotation.x = Math.PI / 2;
              pulley.position.set(2.45, 0.45, 0);
              root.add(pulley);

              // Wooden Block + Stacked Masses Group
              const blockGroup = new THREE.Group();
              blockGroup.position.set(-1.6, 0.65, 0);
              root.add(blockGroup);

              const block = new THREE.Mesh(
                new THREE.BoxGeometry(1.3, 0.65, 0.9),
                new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.6 })
              );
              block.castShadow = true;
              blockGroup.add(block);

              const stackMat = new THREE.MeshStandardMaterial({ color: 0x64748b, metalness: 0.85, roughness: 0.25 });
              const weightDisc = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.4, 20), stackMat);
              weightDisc.position.y = 0.52;
              blockGroup.add(weightDisc);

              // Hanging Scale Pan
              const panGroup = new THREE.Group();
              panGroup.position.set(2.7, -0.7, 0);
              root.add(panGroup);
              const pan = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.38, 0.12, 24), stackMat);
              panGroup.add(pan);
              const panWt = new THREE.Mesh(
                new THREE.CylinderGeometry(0.22, 0.22, 0.35, 18),
                new THREE.MeshStandardMaterial({ color: 0xd4a843, metalness: 0.85, roughness: 0.22 })
              );
              panWt.position.y = 0.22;
              panGroup.add(panWt);

              // String Line
              const sGeo = new THREE.BufferGeometry();
              root.add(new THREE.Line(sGeo, new THREE.LineBasicMaterial({ color: 0xe2e8f0 })));

              let slideX = -1.6;
              return (dt) => {
                const cur = liveRef.current;
                tableMat.color.set(cur.surfColor);
                weightDisc.visible = cur.addedBlockG > 0;
                weightDisc.scale.y = Math.max(0.35, cur.addedBlockG / 100);
                panWt.scale.y = Math.max(0.25, cur.addedPanG / 60);

                if (cur.isSliding) {
                  slideX = Math.min(1.1, slideX + dt * 1.4);
                } else {
                  slideX += (-1.6 - slideX) * 0.15;
                }
                blockGroup.position.x = slideX;
                panGroup.position.y = -0.6 - (slideX + 1.6) * 0.55;
                sGeo.setFromPoints([
                  new THREE.Vector3(slideX + 0.65, 0.6, 0),
                  new THREE.Vector3(2.45, 0.72, 0),
                  new THREE.Vector3(2.7, panGroup.position.y + 0.1, 0),
                ]);
              };
            }}
          />

          {/* Friction Controls */}
          <div className="bg-white rounded-2xl border border-slate-200 p-4 space-y-3">
            <div className="flex flex-wrap gap-2">
              {E7_SURFACES.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => {
                    setSurfaceId(s.id);
                    setAddedPanG(10);
                    setRows([]);
                  }}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold border cursor-pointer ${
                    surfaceId === s.id
                      ? "bg-slate-900 text-white border-slate-900"
                      : "bg-slate-50 text-slate-700 border-slate-200"
                  }`}
                >
                  {s.name}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <div className="flex justify-between text-xs font-bold text-slate-700">
                  <span>Added Mass on Block (m)</span>
                  <span className="font-mono text-blue-700">Total R = {st.normalMassG} g ({st.normalForceN.toFixed(2)} N)</span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {[0, 50, 100, 150, 200].map((m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => {
                        setAddedBlockG(m);
                        setAddedPanG(10);
                      }}
                      className={`px-2.5 py-1 rounded-lg text-xs font-mono font-bold cursor-pointer ${
                        addedBlockG === m ? "bg-blue-600 text-white" : "bg-slate-100 text-slate-700"
                      }`}
                    >
                      +{m} g
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="flex justify-between text-xs font-bold text-slate-700">
                  <span>Added Mass in Scale Pan (p)</span>
                  <span className="font-mono text-emerald-700">Pull F = {st.pullingMassG} g ({st.pullingForceN.toFixed(2)} N)</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={160}
                  step={1}
                  value={addedPanG}
                  onChange={(e) => setAddedPanG(Number(e.target.value))}
                  className="w-full accent-emerald-600 cursor-pointer"
                />
                <div className="flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => setAddedPanG(10)}
                    className="px-2.5 py-1 rounded-lg bg-slate-100 text-xs font-bold flex items-center gap-1 cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" /> Reset Pan
                  </button>
                  {learningMode === "guided" && st.isSliding && (
                    <button
                      type="button"
                      onClick={handleRecord}
                      className="px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black flex items-center gap-1 cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" /> Record Sliding Threshold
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

export default Exp07LimitingFriction;
