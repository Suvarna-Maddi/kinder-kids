// experiments/chemistry12/Exp07EnthalpyDissolution.tsx
// CBSE 2026-27 Section C.1 | NCERT Class 12 Lab Manual Exp 3.1 (lelm103.pdf pp. 2-5)
// Determination of Enthalpy of Dissolution of Copper Sulphate (CuSO4·5H2O / Anhydrous) or Potassium Nitrate (KNO3).

import React, { useMemo, useRef, useState } from "react";
import { ThreeLabCanvas } from "../../framework/ThreeLabCanvas";
import { ChemistryLabShell } from "../../framework/chemistry/ChemistryLabShell";
import { createBeaker3D, createThermometer3D } from "../../framework/chemistry/chemistryApparatus3D";
import { computeDissolutionCalorimetry } from "../../framework/chemistry/chemistryEngines";
import type { LabObservationRow, LabCalculationBlock, LabResultCard } from "../../framework/PhysicsLabShell";

const SALTS = [
  { id: "kno3" as const, name: "Potassium Nitrate (KNO₃)", colorHex: "#e0f2fe", solidHex: "#ffffff", molarMass: 101.1 },
  { id: "cuso4_5h2o" as const, name: "Hydrated Copper Sulphate (CuSO₄·5H₂O)", colorHex: "#0284c7", solidHex: "#2563eb", molarMass: 249.68 },
  { id: "cuso4_anhydrous" as const, name: "Anhydrous Copper Sulphate (CuSO₄)", colorHex: "#0284c7", solidHex: "#f1f5f9", molarMass: 159.6 },
];

export const Exp07EnthalpyDissolution: React.FC = () => {
  const [mode, setMode] = useState<"guided" | "independent">("guided");
  const [guidedDone, setGuidedDone] = useState(false);
  const [indDone, setIndDone] = useState(false);

  const [saltId, setSaltId] = useState<"kno3" | "cuso4_5h2o" | "cuso4_anhydrous">("kno3");
  const [massG, setMassG] = useState<number>(5.0);
  const [waterMl, setWaterMl] = useState<number>(100);
  const [tInit, setTInit] = useState<number>(25.0);
  const [dissolved, setDissolved] = useState<boolean>(false);
  const [rows, setRows] = useState<LabObservationRow[]>([]);

  const salt = SALTS.find((s) => s.id === saltId) ?? SALTS[0];
  const cal = computeDissolutionCalorimetry({ salt: saltId, massGrams: massG, waterVolumeMl: waterMl, initialTempC: tInit });

  const sceneRef = useRef({ dissolved, tempC: dissolved ? cal.finalTempC : tInit, hex: dissolved ? salt.colorHex : "#e0f2fe", solidHex: salt.solidHex });
  sceneRef.current = { dissolved, tempC: dissolved ? cal.finalTempC : tInit, hex: dissolved ? salt.colorHex : "#e0f2fe", solidHex: salt.solidHex };

  const recordTrial = () => {
    setRows((prev) => [
      ...prev,
      {
        id: `dis-${Date.now()}`,
        cells: {
          salt: salt.name,
          mass: `${massG.toFixed(1)} g (${cal.moles} mol)`,
          t1: `${tInit.toFixed(2)} °C`,
          t2: `${cal.finalTempC.toFixed(2)} °C`,
          dt: `${cal.deltaTC >= 0 ? "+" : ""}${cal.deltaTC.toFixed(2)} °C`,
          dh: `${cal.deltaHKJPerMol >= 0 ? "+" : ""}${cal.deltaHKJPerMol.toFixed(2)} kJ/mol`,
        },
      },
    ]);
  };

  const calculations: LabCalculationBlock[] = useMemo(
    () => [
      {
        title: "Heat Exchange in Calorimeter (W = 42 J/K)",
        formula: "Q = (W + m_water × 4.184) × ΔT",
        substitution: `Q = (42 + ${waterMl} × 4.184) × (${cal.deltaTC.toFixed(2)})`,
        result: `|Q| = ${cal.heatJ.toFixed(1)} J (${cal.processType})`,
      },
      {
        title: "Molar Enthalpy of Dissolution (Δ_sol H)",
        formula: "Δ_sol H = −Q / (n × 1000)",
        substitution: `n = ${massG.toFixed(1)} / ${salt.molarMass} = ${cal.moles} mol ⇒ ΔH = −(${(cal.deltaTC >= 0 ? cal.heatJ : -cal.heatJ).toFixed(1)}) / (${cal.moles} × 1000)`,
        result: `Δ_sol H = ${cal.deltaHKJPerMol >= 0 ? "+" : ""}${cal.deltaHKJPerMol.toFixed(2)} kJ mol⁻¹`,
      },
    ],
    [waterMl, cal, massG, salt.molarMass]
  );

  const results: LabResultCard[] = [
    { label: "Temperature Change (ΔT)", value: `${cal.deltaTC >= 0 ? "+" : ""}${cal.deltaTC.toFixed(2)} °C`, subtext: `${tInit.toFixed(2)}°C → ${cal.finalTempC.toFixed(2)}°C`, tone: "blue" },
    { label: "Enthalpy of Dissolution (ΔH)", value: `${cal.deltaHKJPerMol >= 0 ? "+" : ""}${cal.deltaHKJPerMol.toFixed(2)} kJ/mol`, subtext: `${cal.processType} Process`, tone: "emerald" },
  ];

  return (
    <ChemistryLabShell
      experimentNumber={7}
      code="C12-E07"
      cbseSection="C.1"
      sourcePdfRef="NCERT Class XII Chemistry Lab Manual Exp 3.1 (lelm103.pdf pp. 2–5)"
      overviewSummary="Measure the exact temperature drop (endothermic KNO₃ or CuSO₄·5H₂O) or temperature rise (exothermic anhydrous CuSO₄) in an insulated calorimeter and compute molar enthalpy of dissolution Δ_sol H (kJ mol⁻¹)."
      aim="To determine the enthalpy of dissolution of copper sulphate (CuSO₄·5H₂O) or potassium nitrate (KNO₃) in water at room temperature."
      chemicals={[
        { name: "Potassium Nitrate (KNO₃) / Copper Sulphate (CuSO₄·5H₂O)", spec: "Finely powdered AR grade salt (5–10 g)" },
        { name: "Distilled Water", spec: "100 mL measured into insulated polythene bottle calorimeter" },
      ]}
      apparatus={[
        { name: "Insulated Polythene Calorimeter & Stirrer", spec: "Calorimeter constant W = 42 J K⁻¹" },
        { name: "0.1°C Graduated Thermometer", spec: "High-resolution temperature reading" },
      ]}
      theory={[
        "Enthalpy of solution Δ_sol H = Δ_lattice H + Δ_hyd H. For KNO₃ (+34.9 kJ/mol) and hydrated CuSO₄·5H₂O (+11.7 kJ/mol), lattice energy exceeds hydration energy so dissolution is ENDOTHERMIC (temperature falls!).",
        "In contrast, anhydrous CuSO₄ releases large hydration enthalpy (forming CuSO₄·5H₂O in water), making dissolution strongly EXOTHERMIC (−66.5 kJ/mol)!",
      ]}
      equations={[
        { title: "Dissolution Thermochemical Equations", equation: "KNO₃(s) + aq → K⁺(aq) + NO₃⁻(aq),  ΔH = +34.9 kJ/mol;   CuSO₄·5H₂O(s) + aq → Cu²⁺ + SO₄²⁻,  ΔH = +11.7 kJ/mol", conditions: "Insulated calorimeter, 100 mL water", observation: "Thermometer reading falls for KNO₃ and CuSO₄·5H₂O; rises sharply for anhydrous CuSO₄." },
      ]}
      formulae={[
        { name: "Enthalpy of Dissolution", formula: "Δ_sol H = −(W + m·c)·ΔT / (n × 1000)", units: "kJ mol⁻¹", notes: "c(water) = 4.184 J g⁻¹ K⁻¹" },
      ]}
      procedure={[
        "Measure 100 mL of distilled water into a clean insulated calorimeter and note its steady initial temperature t₁ to 0.1°C.",
        "Weigh 5.0–10.0 g of finely powdered KNO₃ or CuSO₄·5H₂O accurately.",
        "Add the salt quantitatively to the calorimeter, stir gently until completely dissolved, and record the minimum (or maximum) steady temperature t₂.",
        "Calculate Q = (W + m·c)ΔT and molar enthalpy Δ_sol H = −Q / (1000·n).",
      ]}
      precautions={[
        "Powder the salt finely so it dissolves rapidly with minimal heat exchange with surroundings.",
        "Use a 0.1°C thermometer and keep the calorimeter lid closed while stirring.",
      ]}
      sourcesOfError={[
        "Heat leakage into/out of the calorimeter if dissolution is slow.",
      ]}
      vivaQuestions={[
        {
          id: "c12e7-v1",
          topic: "Hydrated vs Anhydrous CuSO₄",
          question: "Why is dissolution of CuSO₄·5H₂O endothermic (+11.7 kJ/mol) while anhydrous CuSO₄ is exothermic (−66.5 kJ/mol)?",
          options: ["Anhydrous CuSO₄ has higher mass", "CuSO₄·5H₂O is already hydrated, so little hydration heat is released to offset lattice energy; anhydrous CuSO₄ releases large hydration enthalpy", "Water freezes", "They have identical ΔH"],
          correctIndex: 1,
          modelAnswer: "Hydrated CuSO₄·5H₂O already contains 5 coordinated water molecules, so dissolving it absorbs heat; anhydrous CuSO₄ releases strong hydration energy.",
          explanation: "One of the most famous CBSE Class 12 Thermochemistry viva questions!",
        },
      ]}
      learningMode={mode}
      onChangeLearningMode={setMode}
      guidedSteps={[
        { title: "Dissolve KNO₃ & Measure Temperature Drop", instruction: "Keep KNO₃ selected, click 'Add Salt & Stir in Calorimeter', observe thermometer drop, and record.", hint: "Dissolve KNO₃ and click Record.", isComplete: rows.some((r) => String(r.cells.salt).includes("KNO₃")) },
        { title: "Compare with CuSO₄·5H₂O or Anhydrous CuSO₄", instruction: "Switch to CuSO₄·5H₂O (or anhydrous CuSO₄), dissolve, and record to compare endothermic vs exothermic ΔH.", hint: "Record at least 2 salts.", isComplete: rows.length >= 2 },
      ]}
      guidedCompleted={guidedDone}
      onCompleteGuided={() => setGuidedDone(true)}
      independentChallenge={{
        prompt: `Dissolving ${massG.toFixed(1)} g of ${salt.name} in ${waterMl} mL water (W = 42 J/K) shifted temperature by ΔT = ${cal.deltaTC.toFixed(2)} °C. Compute Δ_sol H (kJ/mol, with + or − sign).`,
        numericFields: [
          { key: "dh", label: "Molar Enthalpy of Dissolution Δ_sol H", unit: "kJ/mol", expected: cal.deltaHKJPerMol, tolerance: 1.5, hint: "ΔH = -(W + m*4.184)*ΔT / (1000 * moles)" },
        ],
      }}
      independentPassed={indDone}
      onIndependentPassed={() => setIndDone(true)}
      liveReaction={{
        title: `Calorimeter Dissolution: ${salt.name}`,
        reactants: `${massG.toFixed(1)} g ${salt.name} + ${waterMl} mL H₂O`,
        products: `Aqueous Solution (${cal.processType})`,
        equation: `ΔT = ${cal.deltaTC >= 0 ? "+" : ""}${cal.deltaTC.toFixed(2)} °C  ⇒  Δ_sol H = ${cal.deltaHKJPerMol >= 0 ? "+" : ""}${cal.deltaHKJPerMol.toFixed(2)} kJ/mol`,
        conditions: `t₁ = ${tInit.toFixed(1)}°C → t₂ = ${cal.finalTempC.toFixed(2)}°C`,
        observation: dissolved ? `Solution temperature changed from ${tInit.toFixed(2)}°C to ${cal.finalTempC.toFixed(2)}°C (${cal.processType}).` : "Click Add Salt & Stir to begin calorimetry.",
        explanation: cal.processType === "Endothermic" ? "Lattice energy > Hydration energy ⇒ heat absorbed from water, lowering T." : "Hydration energy > Lattice energy ⇒ heat released to water, raising T.",
        accentHex: cal.processType === "Endothermic" ? "#0284c7" : "#ea580c",
      }}
      renderVirtualLab={() => (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          <div className="lg:col-span-7">
            <ThreeLabCanvas
              badgeText={`3D Calorimeter • ${salt.name}`}
              statusPill={dissolved ? `T = ${cal.finalTempC.toFixed(2)} °C (ΔT ${cal.deltaTC >= 0 ? "+" : ""}${cal.deltaTC.toFixed(2)}°C)` : `Initial: ${tInit.toFixed(1)} °C`}
              initialCamera={{ azimuth: 0.24, elevation: 0.22, distance: 6.0, lookAtY: -0.7 }}
              buildScene={(_scene, root) => {
                const cup = createBeaker3D(0.82, 1.65, "#e0f2fe", 0.72);
                cup.group.position.set(0, -2.4, 0);
                root.add(cup.group);

                const therm = createThermometer3D(2.7);
                therm.group.position.set(0.18, -2.15, 0);
                root.add(therm.group);

                return () => {
                  const st = sceneRef.current;
                  cup.setLiquid(0.74, st.hex, 0.8);
                  cup.setPrecipitate(st.dissolved ? 0 : 0.65, st.solidHex);
                  therm.setTemperature(st.tempC, 10, 45);
                };
              }}
            />
          </div>

          <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-4 flex flex-col justify-between gap-3">
            <div className="space-y-3">
              <select
                value={saltId}
                onChange={(e) => {
                  setSaltId(e.target.value as typeof saltId);
                  setDissolved(false);
                }}
                className="w-full px-3 py-2 rounded-xl bg-slate-100 border border-slate-200 text-xs font-bold text-slate-900 cursor-pointer"
              >
                {SALTS.map((s) => (
                  <option key={s.id} value={s.id}>{s.name}</option>
                ))}
              </select>

              <label className="block text-xs font-bold text-slate-700">
                Salt Mass: <span className="font-mono text-emerald-700">{massG.toFixed(1)} g ({cal.moles} mol)</span>
                <input type="range" min={2} max={12} step={0.5} value={massG} onChange={(e) => { setMassG(parseFloat(e.target.value)); setDissolved(false); }} className="w-full accent-emerald-600 mt-1" />
              </label>

              <label className="block text-xs font-bold text-slate-700">
                Distilled Water Volume: <span className="font-mono">{waterMl} mL</span> • Initial T₁: <span className="font-mono">{tInit.toFixed(1)}°C</span>
                <input type="range" min={20} max={30} step={0.5} value={tInit} onChange={(e) => { setTInit(parseFloat(e.target.value)); setDissolved(false); }} className="w-full accent-sky-600 mt-1" />
              </label>

              <button
                type="button"
                onClick={() => setDissolved(true)}
                className="w-full py-2.5 rounded-xl bg-slate-900 hover:bg-indigo-700 text-white text-xs font-black cursor-pointer"
              >
                {dissolved ? `Dissolved ✓ (T₂ = ${cal.finalTempC.toFixed(2)} °C)` : "Add Salt & Stir in Insulated Calorimeter"}
              </button>
            </div>

            <button
              type="button"
              disabled={!dissolved}
              onClick={recordTrial}
              className="w-full px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-40 text-white text-xs font-black cursor-pointer"
            >
              Record Calorimetry Reading & Compute ΔH
            </button>
          </div>
        </div>
      )}
      observationColumns={[
        { key: "salt", label: "Salt" },
        { key: "mass", label: "Mass (Moles)" },
        { key: "t1", label: "Initial t₁", align: "right" },
        { key: "t2", label: "Final t₂", align: "right" },
        { key: "dt", label: "ΔT", align: "right" },
        { key: "dh", label: "Δ_sol H", align: "right" },
      ]}
      observationRows={rows}
      onDeleteRow={(id) => setRows((prev) => prev.filter((r) => r.id !== id))}
      onClearRows={() => setRows([])}
      calculations={calculations}
      results={results}
    />
  );
};
