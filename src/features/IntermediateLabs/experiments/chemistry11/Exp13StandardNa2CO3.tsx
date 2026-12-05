// experiments/chemistry11/Exp13StandardNa2CO3.tsx
// CBSE 2026-27 Section E.4 | NCERT Class 11 Lab Manual Exp 6.2 (kelm206.pdf p. 10)
// Preparation of 250 mL of 0.1 M Standard Solution of Anhydrous Sodium Carbonate (Na2CO3, M = 106 g/mol).

import React, { useMemo, useRef, useState } from "react";
import { ThreeLabCanvas } from "../../framework/ThreeLabCanvas";
import { ChemistryLabShell } from "../../framework/chemistry/ChemistryLabShell";
import { createVolumetricFlask3D, createBeaker3D } from "../../framework/chemistry/chemistryApparatus3D";
import { computeStandardSolutionMolarity } from "../../framework/chemistry/chemistryEngines";
import type { LabObservationRow, LabCalculationBlock, LabResultCard } from "../../framework/PhysicsLabShell";

export const Exp13StandardNa2CO3: React.FC = () => {
  const [mode, setMode] = useState<"guided" | "independent">("guided");
  const [guidedDone, setGuidedDone] = useState(false);
  const [indDone, setIndDone] = useState(false);

  const molarMass = 106.0; // Anhydrous Na2CO3
  const [targetM, setTargetM] = useState<number>(0.1);
  const [weighedG, setWeighedG] = useState<number>(2.65);
  const [waterMl, setWaterMl] = useState<number>(130);
  const [dissolved, setDissolved] = useState<boolean>(false);
  const [rows, setRows] = useState<LabObservationRow[]>([]);

  const calc = computeStandardSolutionMolarity(weighedG, molarMass, Math.max(50, waterMl));
  const reqG = Number(((targetM * molarMass * 250) / 1000).toFixed(3));
  const atMark = Math.abs(waterMl - 250) <= 0.5;
  const errPct = calc.errorPct(targetM);

  const sceneRef = useRef({ fill: waterMl / 250, dissolved });
  sceneRef.current = { fill: waterMl / 250, dissolved };

  const recordPrep = () => {
    setRows((prev) => [
      ...prev,
      {
        id: `nc-${Date.now()}`,
        cells: {
          target: `${targetM.toFixed(2)} M Na₂CO₃ (250 mL)`,
          weighed: `${weighedG.toFixed(3)} g`,
          volume: `${waterMl.toFixed(1)} mL`,
          actualM: `${calc.actualMolarity.toFixed(4)} M`,
          status: atMark && Math.abs(errPct) <= 1.5 ? "Accurate Standard ✓" : "Adjust mass / 250 mL meniscus",
        },
      },
    ]);
  };

  const calculations: LabCalculationBlock[] = useMemo(
    () => [
      {
        title: "Required Mass of Anhydrous Sodium Carbonate (Na₂CO₃)",
        formula: "w = (M × 106.0 × 250) / 1000",
        substitution: `w = (${targetM.toFixed(2)} × 106.0 × 250) / 1000`,
        result: `Theoretical Mass = ${reqG.toFixed(3)} g`,
      },
      {
        title: "Prepared Solution Molarity",
        formula: "M_actual = (w × 1000) / (106.0 × V_mL)",
        substitution: `(${weighedG.toFixed(3)} × 1000) / (106.0 × ${waterMl.toFixed(1)})`,
        result: `${calc.actualMolarity.toFixed(4)} M (Error: ${errPct >= 0 ? "+" : ""}${errPct}%)`,
      },
    ],
    [targetM, reqG, weighedG, waterMl, calc, errPct]
  );

  const results: LabResultCard[] = [
    { label: "Prepared Na₂CO₃ Molarity", value: `${calc.actualMolarity.toFixed(4)} M`, subtext: `Target: ${targetM.toFixed(2)} M`, tone: "emerald" },
    { label: "Flask Volume", value: `${waterMl.toFixed(1)} mL`, subtext: atMark ? "Lower meniscus at 250.0 mL ✓" : "Fill dropwise to 250.0 mL", tone: "blue" },
  ];

  return (
    <ChemistryLabShell
      experimentNumber={13}
      code="C11-E13"
      cbseSection="E.4"
      sourcePdfRef="NCERT Class XI Chemistry Lab Manual Exp 6.2 (kelm206.pdf p. 10)"
      overviewSummary="Prepare 250 mL of a standard 0.1 M (or 0.05 M) solution of anhydrous sodium carbonate (Na₂CO₃, molar mass 106.0 g/mol) for standardising dilute hydrochloric acid."
      aim="To prepare 250 mL of 0.1 M standard solution of anhydrous sodium carbonate (Na₂CO₃)."
      chemicals={[
        { name: "Anhydrous Sodium Carbonate (Na₂CO₃)", spec: "AR grade dried solid, Molar Mass = 106.0 g mol⁻¹" },
        { name: "Distilled Water", spec: "250 mL boiled & cooled distilled water" },
      ]}
      apparatus={[
        { name: "250 mL Volumetric Flask & Funnel", spec: "Class A borosilicate" },
        { name: "Analytical Balance & Watch Glass", spec: "0.001 g precision" },
      ]}
      theory={[
        "Anhydrous Na₂CO₃ (M = 106.0 g/mol) serves as an alkaline primary standard for standardising strong mineral acids like HCl and H₂SO₄.",
        "For 250 mL of 0.1 M Na₂CO₃, mass required = (0.1 × 106 × 250) / 1000 = 2.650 g.",
      ]}
      equations={[
        {
          title: "Aqueous Dissolution & Mild Basic Hydrolysis",
          equation: "Na₂CO₃(s) —(H₂O)→ 2 Na⁺(aq) + CO₃²⁻(aq)   [Molar Mass = 106.0 g/mol]",
          conditions: "Quantitative transfer to 250.0 mL volumetric flask",
          observation: "Clear colourless mildly alkaline standard solution (pH ~11.4).",
        },
      ]}
      formulae={[
        { name: "Required Mass", formula: "w = (M × 106.0 × 250) / 1000", units: "g", notes: "2.650 g for 0.1 M; 1.325 g for 0.05 M" },
      ]}
      procedure={[
        "Weigh exactly 2.650 g of dry anhydrous Na₂CO₃ on a clean watch glass.",
        "Transfer quantitatively into a 250 mL volumetric flask through a funnel, rinsing thoroughly with distilled water.",
        "Swirl with ~100 mL distilled water until completely dissolved.",
        "Make up volume dropwise until the lower meniscus touches the 250.0 mL calibration line, stopper, and mix uniformly.",
      ]}
      precautions={[
        "Use strictly ANHYDROUS Na₂CO₃ (dried gently, not hydrated washing soda Na₂CO₃·10H₂O).",
        "Do not allow Na₂CO₃ powder to sit exposed to humid air on the balance pan.",
      ]}
      sourcesOfError={[
        "Using hydrated Na₂CO₃·10H₂O (M = 286 g/mol) instead of anhydrous Na₂CO₃ (M = 106 g/mol).",
      ]}
      vivaQuestions={[
        {
          id: "c11e13-v1",
          topic: "Molar Mass",
          question: "Why must anhydrous Na₂CO₃ (M = 106 g/mol) be used instead of washing soda (Na₂CO₃·10H₂O)?",
          options: ["Washing soda is insoluble", "Washing soda effloresces (loses variable water of crystallisation), making its molar mass uncertain", "Anhydrous Na₂CO₃ is acidic", "They have the same mass"],
          correctIndex: 1,
          modelAnswer: "Na₂CO₃·10H₂O loses water to air unpredictably (efflorescence), so only dry anhydrous Na₂CO₃ has a reliable molar mass (106 g/mol).",
          explanation: "Primary standards must maintain a fixed, definite chemical formula while weighing.",
        },
      ]}
      learningMode={mode}
      onChangeLearningMode={setMode}
      guidedSteps={[
        { title: "Weigh 2.650 g Anhydrous Na₂CO₃", instruction: `Set weighed mass to ${reqG.toFixed(3)} g on the analytical balance.`, hint: `Adjust balance slider to ${reqG.toFixed(2)} g.`, isComplete: Math.abs(weighedG - reqG) <= 0.04 },
        { title: "Dissolve & Make Up to 250.0 mL", instruction: "Dissolve crystals completely, set volume to 250.0 mL, and record.", hint: "Dissolve, align 250.0 mL meniscus, and record.", isComplete: rows.length >= 1 },
      ]}
      guidedCompleted={guidedDone}
      onCompleteGuided={() => setGuidedDone(true)}
      independentChallenge={{
        prompt: "Calculate the mass of anhydrous Na₂CO₃ (M = 106 g/mol) required to prepare 250 mL of 0.1 M standard solution.",
        numericFields: [
          { key: "m", label: "Mass of Anhydrous Na₂CO₃", unit: "g", expected: 2.65, tolerance: 0.03, hint: "(0.1 × 106 × 250) / 1000" },
        ],
      }}
      independentPassed={indDone}
      onIndependentPassed={() => setIndDone(true)}
      liveReaction={{
        title: "250 mL Standard Na₂CO₃ Volumetric Flask",
        reactants: `${weighedG.toFixed(3)} g anhydrous Na₂CO₃ + H₂O`,
        products: `${waterMl.toFixed(1)} mL of ${calc.actualMolarity.toFixed(4)} M Na₂CO₃`,
        equation: "M = (w × 1000) / (106.0 × V_mL)",
        conditions: dissolved ? "Homogeneous standard alkaline solution" : "Swirl flask to dissolve Na₂CO₃",
        observation: atMark ? "Lower meniscus aligned at 250.0 mL mark ✓" : `Volume = ${waterMl.toFixed(1)} mL`,
        explanation: "Exact primary standard Na₂CO₃ ready for titrating dilute HCl.",
        accentHex: atMark ? "#10b981" : "#38bdf8",
      }}
      renderVirtualLab={() => (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          <div className="lg:col-span-7">
            <ThreeLabCanvas
              badgeText="3D 250 mL Volumetric Flask • Standard Na₂CO₃"
              statusPill={atMark ? `250.0 mL • ${calc.actualMolarity.toFixed(4)} M ✓` : `${waterMl.toFixed(1)} mL`}
              initialCamera={{ azimuth: 0.22, elevation: 0.16, distance: 6.2, lookAtY: -0.6 }}
              buildScene={(_scene, root) => {
                const flask = createVolumetricFlask3D("#e0f2fe", 0.52);
                flask.group.position.set(-0.4, -2.4, 0);
                root.add(flask.group);
                const beaker = createBeaker3D(0.5, 1.15, "#bae6fd", 0.72);
                beaker.group.position.set(1.55, -2.4, 0.2);
                root.add(beaker.group);
                return () => {
                  flask.setLiquid(sceneRef.current.fill, "#e0f2fe", 0.72);
                  flask.setPrecipitate(sceneRef.current.dissolved ? 0 : 0.75, "#f8fafc");
                };
              }}
            />
          </div>

          <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-4 flex flex-col justify-between gap-3">
            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-2">
                {[0.1, 0.05].map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => {
                      setTargetM(m);
                      setWeighedG(Number(((m * molarMass * 250) / 1000).toFixed(3)));
                    }}
                    className={`py-2 rounded-xl border text-xs font-black cursor-pointer ${targetM === m ? "bg-emerald-600 text-white border-emerald-600" : "bg-slate-50 border-slate-200 text-slate-700"}`}
                  >
                    Target: {m} M ({((m * molarMass * 250) / 1000).toFixed(2)} g)
                  </button>
                ))}
              </div>
              <label className="block text-xs font-bold text-slate-700">
                1. Balance Mass (Na₂CO₃): <span className="font-mono text-indigo-700">{weighedG.toFixed(3)} g</span>
                <input type="range" min={1.0} max={3.5} step={0.01} value={weighedG} onChange={(e) => setWeighedG(parseFloat(e.target.value))} className="w-full accent-indigo-600 mt-1" />
              </label>
              <button
                type="button"
                onClick={() => setDissolved(true)}
                className={`w-full py-2 rounded-xl border text-xs font-black cursor-pointer ${dissolved ? "bg-emerald-50 border-emerald-300 text-emerald-800" : "bg-slate-900 text-white"}`}
              >
                {dissolved ? "2. Na₂CO₃ Dissolved ✓" : "2. Swirl & Dissolve Completely"}
              </button>
              <label className="block text-xs font-bold text-slate-700">
                3. Make Up Volume: <span className="font-mono text-emerald-700">{waterMl.toFixed(1)} mL</span>
                <input type="range" min={100} max={260} step={0.5} value={waterMl} onChange={(e) => setWaterMl(parseFloat(e.target.value))} className="w-full accent-emerald-600 mt-1" />
              </label>
            </div>
            <button
              type="button"
              disabled={!dissolved}
              onClick={recordPrep}
              className="w-full px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-40 text-white text-xs font-black cursor-pointer"
            >
              Record Standard Na₂CO₃ Preparation
            </button>
          </div>
        </div>
      )}
      observationColumns={[
        { key: "target", label: "Target Standard" },
        { key: "weighed", label: "Weighed Mass", align: "right" },
        { key: "volume", label: "Final Volume", align: "right" },
        { key: "actualM", label: "Actual Molarity", align: "right" },
        { key: "status", label: "Verification" },
      ]}
      observationRows={rows}
      onDeleteRow={(id) => setRows((prev) => prev.filter((r) => r.id !== id))}
      onClearRows={() => setRows([])}
      calculations={calculations}
      results={results}
    />
  );
};
