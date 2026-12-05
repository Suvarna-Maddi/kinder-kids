// experiments/chemistry11/Exp08CommonIonPH.tsx
// CBSE 2026-27 Section C.2 | NCERT Class 11 Lab Manual Exp 5.3 (kelm205.pdf pp. 6-8)
// Study the pH Change by Common-Ion Effect in Case of Weak Acids and Weak Bases.

import React, { useMemo, useRef, useState } from "react";
import { ThreeLabCanvas } from "../../framework/ThreeLabCanvas";
import { ChemistryLabShell } from "../../framework/chemistry/ChemistryLabShell";
import { createTestTube3D, createTestTubeRack3D } from "../../framework/chemistry/chemistryApparatus3D";
import {
  computeCommonIonPH,
  universalIndicatorColor,
} from "../../framework/chemistry/chemistryEngines";
import type { LabObservationRow, LabCalculationBlock, LabResultCard } from "../../framework/PhysicsLabShell";
import type { PhysicsGraphSpec } from "../../framework/PhysicsGraphEngine";

export const Exp08CommonIonPH: React.FC = () => {
  const [mode, setMode] = useState<"guided" | "independent">("guided");
  const [guidedDone, setGuidedDone] = useState(false);
  const [indDone, setIndDone] = useState(false);

  const [system, setSystem] = useState<"acetic_acetate" | "ammonia_ammonium">("acetic_acetate");
  const [saltConcM, setSaltConcM] = useState<number>(0.0);
  const [rows, setRows] = useState<LabObservationRow[]>([]);
  const [pts, setPts] = useState<{ salt: number; ph: number }[]>([]);

  const res = computeCommonIonPH(system, 0.1, saltConcM);
  const baseCol = universalIndicatorColor(res.basePh);
  const activeCol = universalIndicatorColor(res.ph);

  const sceneRef = useRef({ baseHex: baseCol.hex, activeHex: activeCol.hex, saltConcM });
  sceneRef.current = { baseHex: baseCol.hex, activeHex: activeCol.hex, saltConcM };

  const recordTrial = () => {
    setPts((prev) => [...prev, { salt: saltConcM, ph: res.ph }].sort((a, b) => a.salt - b.salt));
    setRows((prev) => [
      ...prev,
      {
        id: `ci-${Date.now()}`,
        cells: {
          system: system === "acetic_acetate" ? "0.1 M CH₃COOH + CH₃COONa" : "0.1 M NH₄OH + NH₄Cl",
          salt: `${saltConcM.toFixed(2)} M`,
          ph: res.ph.toFixed(2),
          shift: `${res.shift >= 0 ? "+" : ""}${res.shift.toFixed(2)}`,
          color: activeCol.name,
        },
      },
    ]);
  };

  const calculations: LabCalculationBlock[] = useMemo(
    () => [
      {
        title: "Henderson–Hasselbalch Common-Ion Relation",
        formula:
          system === "acetic_acetate"
            ? "pH = pKa + log₁₀([CH₃COO⁻] / [CH₃COOH])  [pKa = 4.74]"
            : "pOH = pKb + log₁₀([NH₄⁺] / [NH₄OH]) ⇒ pH = 14 − pOH  [pKb = 4.74]",
        substitution: `At [Salt] = ${saltConcM.toFixed(2)} M vs 0.10 M weak electrolyte`,
        result: `pH shifted from ${res.basePh.toFixed(2)} → ${res.ph.toFixed(2)} (ΔpH = ${res.shift >= 0 ? "+" : ""}${res.shift.toFixed(2)})`,
      },
    ],
    [system, saltConcM, res]
  );

  const graphs: PhysicsGraphSpec[] = useMemo(() => {
    if (pts.length < 2) return [];
    return [
      {
        id: "common-ion-ph",
        title:
          system === "acetic_acetate"
            ? "pH Increase on Adding Common Ion CH₃COO⁻ to 0.1 M CH₃COOH"
            : "pH Decrease on Adding Common Ion NH₄⁺ to 0.1 M NH₄OH",
        xLabel: "Added Salt Concentration",
        yLabel: "Solution pH",
        xUnit: "M",
        yUnit: "pH",
        points: pts.map((p) => ({ x: p.salt, y: p.ph })),
        mode: "curve",
      },
    ];
  }, [pts, system]);

  const results: LabResultCard[] = [
    { label: "Pure Weak Electrolyte pH", value: res.basePh.toFixed(2), subtext: system === "acetic_acetate" ? "0.1 M CH₃COOH" : "0.1 M NH₄OH", tone: "blue" },
    { label: "With Common-Ion Salt", value: res.ph.toFixed(2), subtext: `ΔpH = ${res.shift >= 0 ? "+" : ""}${res.shift.toFixed(2)} (${activeCol.name})`, tone: "emerald" },
  ];

  return (
    <ChemistryLabShell
      experimentNumber={8}
      code="C11-E08"
      cbseSection="C.2"
      sourcePdfRef="NCERT Class XI Chemistry Lab Manual Exp 5.3 (kelm205.pdf pp. 6–8)"
      overviewSummary="Demonstrate Le Chatelier's Principle in ionic equilibria: adding a strong electrolyte sharing a common ion suppresses the dissociation of a weak acid (raising pH) or weak base (lowering pH)."
      aim="To study the variation in pH by common-ion effect in the case of weak acids (CH₃COOH + CH₃COONa) and weak bases (NH₄OH + NH₄Cl)."
      chemicals={[
        { name: "0.1 M Acetic Acid & Solid/0.1 M Sodium Acetate", spec: "Common ion: CH₃COO⁻" },
        { name: "0.1 M Ammonium Hydroxide & Ammonium Chloride", spec: "Common ion: NH₄⁺" },
        { name: "Universal Indicator", spec: "For visualising pH shift" },
      ]}
      apparatus={[
        { name: "Test Tubes & Wooden Rack", spec: "Control tube vs Common-ion tube" },
        { name: "Spatula, Glass Rod & Droppers", spec: "For incremental salt addition" },
      ]}
      theory={[
        "Adding CH₃COONa (strong electrolyte supplying abundant CH₃COO⁻) to weak CH₃COOH shifts the equilibrium CH₃COOH ⇌ H⁺ + CH₃COO⁻ backward, decreasing [H⁺] and INCREASING pH.",
        "Similarly, adding NH₄Cl (common ion NH₄⁺) to weak NH₄OH shifts NH₄OH ⇌ NH₄⁺ + OH⁻ backward, decreasing [OH⁻] and DECREASING pH — the exact principle behind Group III salt analysis!",
      ]}
      equations={[
        {
          title: "Weak Acid Common-Ion Suppression",
          equation: "CH₃COOH ⇌ H⁺ + CH₃COO⁻  (← shifted left by CH₃COONa → Na⁺ + CH₃COO⁻)",
          conditions: "0.1 M CH₃COOH + CH₃COONa",
          observation: "pH rises from 2.87 (orange-red) to 4.74 (yellow-orange) at equimolar buffer.",
        },
        {
          title: "Weak Base Common-Ion Suppression",
          equation: "NH₄OH ⇌ NH₄⁺ + OH⁻  (← shifted left by NH₄Cl → NH₄⁺ + Cl⁻)",
          conditions: "0.1 M NH₄OH + NH₄Cl",
          observation: "pH drops from 11.13 (indigo) to 9.26 (blue-green) at equimolar buffer.",
        },
      ]}
      formulae={[
        { name: "Acidic Buffer", formula: "pH = pKa + log₁₀([Salt] / [Acid])", units: "pH", notes: "At [Salt]=[Acid], pH = pKa = 4.74" },
        { name: "Basic Buffer", formula: "pH = 14 − (pKb + log₁₀([Salt] / [Base]))", units: "pH", notes: "At [Salt]=[Base], pH = 9.26" },
      ]}
      procedure={[
        "Take 10 mL of 0.1 M CH₃COOH in two test tubes and add 2 drops of Universal Indicator to both (keep Tube 1 as control).",
        "Add increasing concentrations of CH₃COONa (0.05 M, 0.10 M, 0.20 M) to Tube 2 and record the colour shift and rising pH.",
        "Repeat the procedure with 0.1 M NH₄OH + NH₄Cl and observe the pH decreasing cleanly.",
      ]}
      precautions={[
        "Always retain an untreated control tube side by side to detect subtle colour changes.",
        "Dissolve added solid salt completely before comparing indicator colours.",
      ]}
      sourcesOfError={[
        "Using expired NH₄OH whose ammonia concentration has evaporated.",
      ]}
      vivaQuestions={[
        {
          id: "c11e8-v1",
          topic: "Le Chatelier's Principle",
          question: "When CH₃COONa is added to aqueous CH₃COOH, what happens to [H⁺] and pH?",
          options: ["[H⁺] increases, pH falls", "[H⁺] decreases, pH increases", "Both stay constant", "Solution turns pH 14"],
          correctIndex: 1,
          modelAnswer: "Common ion CH₃COO⁻ suppresses CH₃COOH dissociation, reducing [H⁺] and raising pH.",
          explanation: "Equilibrium shifts backward to consume excess CH₃COO⁻.",
        },
        {
          id: "c11e8-v2",
          topic: "Analytical Application",
          question: "Where is the NH₄OH + NH₄Cl common-ion effect directly used in CBSE practicals?",
          options: ["KMnO₄ titration", "Group III cation precipitation (Al³⁺, Fe³⁺) in Salt Analysis", "Paper chromatography", "Melting point"],
          correctIndex: 1,
          modelAnswer: "NH₄Cl suppresses [OH⁻] from NH₄OH so only low-Ksp Group III hydroxides (Al(OH)₃, Fe(OH)₃) precipitate, keeping Group IV/Mg²⁺ in solution.",
          explanation: "One of the most famous CBSE viva cross-questions!",
        },
      ]}
      learningMode={mode}
      onChangeLearningMode={setMode}
      guidedSteps={[
        { title: "Test Acetic Acid + Sodium Acetate", instruction: "Increase CH₃COONa to 0.10 M and record how pH jumps from 2.87 to 4.74.", hint: "Set [Salt] ≥ 0.10 M and record.", isComplete: rows.some((r) => String(r.cells.system).includes("CH₃COOH") && r.cells.salt !== "0.00 M") },
        { title: "Test NH₄OH + NH₄Cl", instruction: "Switch system to Weak Base (NH₄OH + NH₄Cl), add 0.10 M NH₄Cl, and record the drop in pH.", hint: "Switch to NH₄OH + NH₄Cl and record.", isComplete: rows.some((r) => String(r.cells.system).includes("NH₄OH")) },
      ]}
      guidedCompleted={guidedDone}
      onCompleteGuided={() => setGuidedDone(true)}
      independentChallenge={{
        prompt: "At equimolar concentrations ([Salt] = [Weak Electrolyte] = 0.1 M, pKa = pKb = 4.74), calculate the buffer pH for CH₃COOH/CH₃COONa and NH₄OH/NH₄Cl.",
        numericFields: [
          { key: "acidBuf", label: "pH of 0.1 M CH₃COOH + 0.1 M CH₃COONa", unit: "pH", expected: 4.74, tolerance: 0.15, hint: "pH = pKa + log(1) = 4.74" },
          { key: "baseBuf", label: "pH of 0.1 M NH₄OH + 0.1 M NH₄Cl", unit: "pH", expected: 9.26, tolerance: 0.15, hint: "pOH = 4.74 => pH = 14 - 4.74" },
        ],
      }}
      independentPassed={indDone}
      onIndependentPassed={() => setIndDone(true)}
      liveReaction={{
        title: system === "acetic_acetate" ? "CH₃COOH + CH₃COONa Buffer" : "NH₄OH + NH₄Cl Buffer",
        reactants: system === "acetic_acetate" ? "0.1 M CH₃COOH + CH₃COONa" : "0.1 M NH₄OH + NH₄Cl",
        products: "Suppressed Weak Electrolyte Equilibrium",
        equation: system === "acetic_acetate" ? "CH₃COOH ⇌ H⁺ + CH₃COO⁻" : "NH₄OH ⇌ NH₄⁺ + OH⁻",
        conditions: `Added Common-Ion Salt = ${saltConcM.toFixed(2)} M`,
        observation: `Control pH ${res.basePh.toFixed(2)} → Buffer pH ${res.ph.toFixed(2)} (${activeCol.name})`,
        explanation: "Common ion pushes equilibrium backward per Le Chatelier's principle.",
        accentHex: activeCol.hex,
      }}
      renderVirtualLab={() => (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          <div className="lg:col-span-7">
            <ThreeLabCanvas
              badgeText="3D Common-Ion Effect Bench (Control vs Salt)"
              statusPill={`pH ${res.basePh.toFixed(2)} → ${res.ph.toFixed(2)}`}
              initialCamera={{ azimuth: 0.18, elevation: 0.2, distance: 5.8, lookAtY: -0.7 }}
              buildScene={(_scene, root) => {
                const rack = createTestTubeRack3D(2, 1.2);
                rack.position.set(0, -2.4, 0);
                root.add(rack);

                const ctrlTube = createTestTube3D(0.25, 1.95, baseCol.hex, 0.6);
                ctrlTube.group.position.set(-0.6, -2.28, 0);
                root.add(ctrlTube.group);

                const testTube = createTestTube3D(0.25, 1.95, activeCol.hex, 0.6);
                testTube.group.position.set(0.6, -2.28, 0);
                root.add(testTube.group);

                return () => {
                  ctrlTube.setLiquid(0.6, sceneRef.current.baseHex, 0.88);
                  testTube.setLiquid(0.6, sceneRef.current.activeHex, 0.88);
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
                    setSystem("acetic_acetate");
                    setSaltConcM(0);
                    setPts([]);
                  }}
                  className={`py-2 px-2 rounded-xl border text-xs font-black cursor-pointer ${
                    system === "acetic_acetate" ? "bg-emerald-600 text-white border-emerald-600" : "bg-slate-50 border-slate-200 text-slate-700"
                  }`}
                >
                  Weak Acid (CH₃COOH)
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setSystem("ammonia_ammonium");
                    setSaltConcM(0);
                    setPts([]);
                  }}
                  className={`py-2 px-2 rounded-xl border text-xs font-black cursor-pointer ${
                    system === "ammonia_ammonium" ? "bg-indigo-600 text-white border-indigo-600" : "bg-slate-50 border-slate-200 text-slate-700"
                  }`}
                >
                  Weak Base (NH₄OH)
                </button>
              </div>

              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
                <div className="flex justify-between text-xs font-black text-slate-800">
                  <span>Added {system === "acetic_acetate" ? "CH₃COONa" : "NH₄Cl"} Concentration</span>
                  <span className="font-mono text-indigo-700">{saltConcM.toFixed(2)} M</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={0.3}
                  step={0.02}
                  value={saltConcM}
                  onChange={(e) => setSaltConcM(parseFloat(e.target.value))}
                  className="w-full accent-indigo-600 cursor-pointer"
                />
              </div>

              <div className="grid grid-cols-2 gap-2 text-xs">
                <div className="p-2.5 rounded-xl border border-slate-200" style={{ backgroundColor: `${baseCol.hex}18` }}>
                  <div className="font-bold text-slate-600">Control Tube</div>
                  <div className="text-lg font-mono font-black">pH {res.basePh.toFixed(2)}</div>
                </div>
                <div className="p-2.5 rounded-xl border border-slate-200" style={{ backgroundColor: `${activeCol.hex}18` }}>
                  <div className="font-bold text-slate-600">+ Common Ion</div>
                  <div className="text-lg font-mono font-black">pH {res.ph.toFixed(2)}</div>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={recordTrial}
              className="w-full px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black cursor-pointer"
            >
              Record Common-Ion Reading
            </button>
          </div>
        </div>
      )}
      observationColumns={[
        { key: "system", label: "Weak Electrolyte + Salt" },
        { key: "salt", label: "[Salt]", align: "right" },
        { key: "ph", label: "Measured pH", align: "right" },
        { key: "shift", label: "ΔpH Shift", align: "right" },
        { key: "color", label: "Indicator Colour" },
      ]}
      observationRows={rows}
      onDeleteRow={(id) => setRows((prev) => prev.filter((r) => r.id !== id))}
      onClearRows={() => {
        setRows([]);
        setPts([]);
      }}
      calculations={calculations}
      graphs={graphs}
      results={results}
    />
  );
};
