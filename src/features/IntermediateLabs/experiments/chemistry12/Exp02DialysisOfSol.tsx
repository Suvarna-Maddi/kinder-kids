// experiments/chemistry12/Exp02DialysisOfSol.tsx
// CBSE 2026-27 Section A.2 | NCERT Class 12 Lab Manual Exp 1.2 (lelm101.pdf p. 4)
// Purification of Prepared Colloidal Sol (Fe(OH)3 or Starch + NaCl) by Dialysis.

import React, { useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { ThreeLabCanvas } from "../../framework/ThreeLabCanvas";
import { ChemistryLabShell } from "../../framework/chemistry/ChemistryLabShell";
import { createBeaker3D, createTestTube3D } from "../../framework/chemistry/chemistryApparatus3D";
import type { LabObservationRow, LabCalculationBlock, LabResultCard } from "../../framework/PhysicsLabShell";

export const Exp02DialysisOfSol: React.FC = () => {
  const [mode, setMode] = useState<"guided" | "independent">("guided");
  const [guidedDone, setGuidedDone] = useState(false);
  const [indDone, setIndDone] = useState(false);

  const [waterChanges, setWaterChanges] = useState<number>(0);
  const [testedAgNO3, setTestedAgNO3] = useState<boolean>(false);
  const [testedIodine, setTestedIodine] = useState<boolean>(false);
  const [rows, setRows] = useState<LabObservationRow[]>([]);

  // Ionic Cl- diffuses out exponentially with each fresh distilled-water change; colloidal Fe(OH)3/starch NEVER passes!
  const remainingIonPct = Number((100 * Math.pow(0.22, waterChanges)).toFixed(1));
  const dialysateClPresent = remainingIonPct > 2.0;

  const sceneRef = useRef({ remainingIonPct, testedAgNO3, dialysateClPresent });
  sceneRef.current = { remainingIonPct, testedAgNO3, dialysateClPresent };

  const runAgNO3Check = () => {
    setTestedAgNO3(true);
    setRows((prev) => [
      ...prev,
      {
        id: `dl-${Date.now()}`,
        cells: {
          cycle: `After ${waterChanges} water change(s)`,
          test: "Dialysate + AgNO₃ solution",
          obs: dialysateClPresent
            ? `White curdy AgCl precipitate (Cl⁻ still diffusing out; ${remainingIonPct}% impurity remaining).`
            : "NO white precipitate! Outer water is completely free of Cl⁻ ions.",
          inf: dialysateClPresent ? "Replace outer water and continue dialysis." : "Colloidal sol is PURE ✓",
        },
      },
    ]);
  };

  const runColloidLeakCheck = () => {
    setTestedIodine(true);
    setRows((prev) => [
      ...prev,
      {
        id: `dl-c-${Date.now()}`,
        cells: {
          cycle: `After ${waterChanges} water change(s)`,
          test: "Dialysate check for Colloid (Iodine / Red colour)",
          obs: "No blue-black starch colour and no red Fe(OH)₃ tint in outer beaker water.",
          inf: "Colloidal particles (1–1000 nm) cannot pass through cellophane pores!",
        },
      },
    ]);
  };

  const calculations: LabCalculationBlock[] = useMemo(
    () => [
      {
        title: "Selective Membrane Diffusion Progress",
        formula: "Crystalloid ions (<1 nm: Cl⁻, H⁺, Na⁺) diffuse out; Colloid (1–1000 nm) stays trapped inside bag",
        substitution: `After ${waterChanges} distilled-water changes: remaining dialysable Cl⁻ ≈ ${remainingIonPct}%`,
        result: dialysateClPresent ? "Dialysis Ongoing (Change water again)" : "Purification Complete (AgNO₃ test negative!)",
      },
    ],
    [waterChanges, remainingIonPct, dialysateClPresent]
  );

  const results: LabResultCard[] = [
    { label: "Ionic Impurity Remaining", value: `${remainingIonPct}%`, subtext: `${waterChanges} fresh distilled-water changes`, tone: "blue" },
    { label: "Purification Status", value: dialysateClPresent ? "In Progress" : "Pure Sol Obtained ✓", subtext: dialysateClPresent ? "AgNO₃ gives white AgCl ppt" : "AgNO₃ shows zero turbidity", tone: "emerald" },
  ];

  return (
    <ChemistryLabShell
      experimentNumber={2}
      code="C12-E02"
      cbseSection="A.2"
      sourcePdfRef="NCERT Class XII Chemistry Lab Manual Exp 1.2 (lelm101.pdf pp. 4–5)"
      overviewSummary="Purify a prepared colloidal sol (Fe(OH)₃ containing HCl, or Starch containing NaCl) using a semi-permeable parchment/cellophane membrane suspended in fresh distilled water, verifying complete removal of Cl⁻ ions with AgNO₃."
      aim="To purify a prepared colloidal sol (Fe(OH)₃ or starch sol containing ionic electrolyte impurity) by dialysis."
      chemicals={[
        { name: "Impure Colloidal Sol", spec: "Prepared Fe(OH)₃ sol (with HCl) or Starch sol (with NaCl)" },
        { name: "Distilled Water & 0.1 M AgNO₃", spec: "AgNO₃ detects diffused Cl⁻ ions in outer water" },
      ]}
      apparatus={[
        { name: "Parchment / Cellophane Membrane Bag", spec: "Semi-permeable membrane (pore size < 1 nm)" },
        { name: "500 mL Glass Beaker, Glass Rod & Test Tubes", spec: "For suspending bag & testing dialysate" },
      ]}
      theory={[
        "Dialysis separates dissolved crystalloid impurities (ions < 1 nm, e.g. H⁺, Cl⁻, Na⁺) from larger colloidal particles (1–1000 nm) by diffusion across a semi-permeable cellophane or parchment membrane.",
        "Replacing the outer distilled water periodically maintains a concentration gradient until testing the outer dialysate with AgNO₃ produces zero white AgCl precipitate.",
      ]}
      equations={[
        { title: "Dialysate Purity Test for Chloride Ions", equation: "Cl⁻(dialysate) + AgNO₃(aq) → AgCl↓ (white turbidity if Cl⁻ present)", conditions: "Repeated outer water changes", observation: "White turbidity fades across cycles until outer water stays crystal clear." },
      ]}
      formulae={[
        { name: "Size Exclusion Criterion", formula: "d_ion (< 1 nm) < Pore Size < d_colloid (1–1000 nm)", units: "nm", notes: "Only crystalloid ions pass through membrane" },
      ]}
      procedure={[
        "Tie the impure colloidal sol securely inside a wet leak-free cellophane/parchment bag and suspend it from a glass rod inside a 500 mL beaker of distilled water.",
        "After 30 minutes, withdraw 2 mL of outer water into a test tube and add AgNO₃ solution — white AgCl turbidity confirms Cl⁻ ions diffused out.",
        "Verify that no colloidal particles leaked out (outer water remains colourless / negative iodine test).",
        "Replace outer distilled water every 30 minutes (3–4 times) until the AgNO₃ test turns completely negative.",
      ]}
      precautions={[
        "Check the cellophane bag for pinholes before filling so the sol does not leak directly into water.",
        "Keep the neck of the bag well above the water surface and change distilled water periodically.",
      ]}
      sourcesOfError={[
        "Not changing the outer water halts diffusion once ionic concentrations equilibrate across the membrane.",
      ]}
      vivaQuestions={[
        {
          id: "c12e2-v1",
          topic: "Dialysis Principle",
          question: "Why do Cl⁻ ions pass through a parchment membrane while Fe(OH)₃ sol particles remain inside?",
          options: ["Cl⁻ is heavier", "Crystalloid ions (<1 nm) pass through fine membrane pores whereas larger colloidal particles (1–1000 nm) cannot", "Fe(OH)₃ is magnetic", "Water repels Cl⁻"],
          correctIndex: 1,
          modelAnswer: "Membrane pores permit tiny dissolved ions (<1 nm) to diffuse out while retaining larger colloidal micelles (1–1000 nm).",
          explanation: "This is the exact mechanism used in medical haemodialysis as well!",
        },
        {
          id: "c12e2-v2",
          topic: "Completion Test",
          question: "How do you confirm that dialysis of Fe(OH)₃ sol (containing HCl) is complete?",
          options: ["Sol turns clear", "Outer dialysate gives NO white precipitate on adding AgNO₃", "Water boils", "Bag turns blue"],
          correctIndex: 1,
          modelAnswer: "Absence of white AgCl turbidity upon adding AgNO₃ to the outer water confirms all free Cl⁻ ions have been removed.",
          explanation: "Negative AgNO₃ test = pure dialysed sol.",
        },
      ]}
      learningMode={mode}
      onChangeLearningMode={setMode}
      guidedSteps={[
        { title: "Test Initial Outer Water with AgNO₃", instruction: "Click 'Test Dialysate with AgNO₃' at 0 changes to confirm Cl⁻ ions have diffused into the outer water.", hint: "Run AgNO₃ test before changing water.", isComplete: testedAgNO3 },
        { title: "Change Distilled Water 3 Times & Re-test", instruction: "Click 'Change Fresh Distilled Water' 3 times until remaining Cl⁻ < 2%, then run AgNO₃ test again to confirm purity.", hint: "Perform 3 water changes and re-test AgNO₃.", isComplete: waterChanges >= 3 && rows.some((r) => String(r.cells.inf).includes("PURE")) },
      ]}
      guidedCompleted={guidedDone}
      onCompleteGuided={() => setGuidedDone(true)}
      independentChallenge={{
        prompt: "Verify the core scientific findings of colloidal dialysis:",
        selectFields: [
          {
            key: "pass",
            label: "Which species diffuses across the parchment membrane into the outer beaker?",
            options: [
              { value: "ions", label: "Dissolved ionic impurities (H⁺, Cl⁻ / Na⁺)" },
              { value: "colloid", label: "Colloidal Fe(OH)₃ / Starch micelles" },
            ],
            expectedValue: "ions",
            hint: "Only ions < 1 nm pass through semi-permeable pores.",
          },
          {
            key: "done",
            label: "Dialysis is complete when outer water + AgNO₃ produces:",
            options: [
              { value: "clear", label: "No white precipitate (crystal clear)" },
              { value: "white", label: "Heavy white curdy precipitate" },
            ],
            expectedValue: "clear",
            hint: "No AgCl precipitate means Cl⁻ is completely removed.",
          },
        ],
      }}
      independentPassed={indDone}
      onIndependentPassed={() => setIndDone(true)}
      liveReaction={{
        title: `Dialysis Cycle #${waterChanges}`,
        reactants: "Impure Fe(OH)₃ Sol (with HCl) inside Cellophane Bag",
        products: "Pure Fe(OH)₃ Sol + Cl⁻ diffused into outer dialysate",
        equation: "Cl⁻(outer water) + Ag⁺ → AgCl↓ (white turbidity until pure)",
        conditions: `Fresh Distilled Water Changes: ${waterChanges}`,
        observation: dialysateClPresent ? `Remaining ionic Cl⁻ = ${remainingIonPct}% (AgNO₃ still gives white turbidity)` : "Dialysate is crystal clear with AgNO₃ — Sol is PURE!",
        explanation: "Periodic replacement of outer distilled water drives ionic impurities out to zero.",
        accentHex: dialysateClPresent ? "#f59e0b" : "#10b981",
      }}
      renderVirtualLab={() => (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          <div className="lg:col-span-7">
            <ThreeLabCanvas
              badgeText="3D Dialysis Beaker & Cellophane Membrane Bag"
              statusPill={dialysateClPresent ? `Cl⁻ Remaining: ${remainingIonPct}%` : "Pure Sol ✓"}
              initialCamera={{ azimuth: 0.25, elevation: 0.22, distance: 6.2, lookAtY: -0.9 }}
              buildScene={(_scene, root) => {
                const beaker = createBeaker3D(0.95, 1.85, "#bae6fd", 0.78);
                beaker.group.position.set(-0.45, -2.4, 0);
                root.add(beaker.group);

                // Suspended Cellophane Bag holding wine-red Fe(OH)3 sol
                const bag = new THREE.Mesh(
                  new THREE.SphereGeometry(0.45, 22, 18),
                  new THREE.MeshPhysicalMaterial({ color: 0x7f1d1d, transparent: true, opacity: 0.86, roughness: 0.35 })
                );
                bag.scale.set(0.95, 1.3, 0.95);
                bag.position.set(-0.45, -1.4, 0);
                root.add(bag);

                // Glass rod across rim
                const rod = new THREE.Mesh(
                  new THREE.CylinderGeometry(0.035, 0.035, 2.3, 14),
                  new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.2 })
                );
                rod.rotation.z = Math.PI / 2;
                rod.position.set(-0.45, -0.52, 0);
                root.add(rod);

                // Side test tube showing AgNO3 test on dialysate
                const agTube = createTestTube3D(0.22, 1.7, "#e0f2fe", 0.55);
                agTube.group.position.set(1.55, -2.35, 0);
                root.add(agTube.group);

                return () => {
                  const st = sceneRef.current;
                  agTube.setLiquid(0.55, "#e0f2fe", 0.65);
                  agTube.setPrecipitate(st.testedAgNO3 && st.dialysateClPresent ? Math.min(0.9, st.remainingIonPct / 60) : 0, "#ffffff");
                };
              }}
            />
          </div>

          <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-4 flex flex-col justify-between gap-3">
            <div className="space-y-2.5">
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs space-y-1">
                <div className="font-black text-slate-900">Dialysis Progress</div>
                <div>Water Changes Completed: <strong className="font-mono">{waterChanges}</strong></div>
                <div>Residual Ionic Cl⁻ in Sol: <strong className="font-mono text-emerald-700">{remainingIonPct}%</strong></div>
              </div>

              <button
                type="button"
                onClick={() => {
                  setWaterChanges((w) => w + 1);
                  setTestedAgNO3(false);
                }}
                className="w-full py-2.5 px-3 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-black cursor-pointer"
              >
                Replace Outer Beaker with Fresh Distilled Water (+1 Cycle)
              </button>

              <button
                type="button"
                onClick={runAgNO3Check}
                className="w-full py-2.5 px-3 rounded-xl bg-slate-900 hover:bg-emerald-700 text-white text-xs font-black cursor-pointer"
              >
                Test Outer Dialysate with AgNO₃ (Cl⁻ Check)
              </button>

              <button
                type="button"
                onClick={runColloidLeakCheck}
                className="w-full py-2.5 px-3 rounded-xl bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-emerald-950 text-xs font-black cursor-pointer"
              >
                Verify No Colloid Leaked into Outer Water ({testedIodine ? "Verified ✓" : "Check"})
              </button>
            </div>
          </div>
        </div>
      )}
      observationColumns={[
        { key: "cycle", label: "Dialysis Cycle" },
        { key: "test", label: "Analytical Test" },
        { key: "obs", label: "Observation" },
        { key: "inf", label: "Inference" },
      ]}
      observationRows={rows}
      onDeleteRow={(id) => setRows((prev) => prev.filter((r) => r.id !== id))}
      onClearRows={() => setRows([])}
      calculations={calculations}
      results={results}
    />
  );
};
