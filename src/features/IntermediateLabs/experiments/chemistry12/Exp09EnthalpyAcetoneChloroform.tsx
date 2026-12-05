// experiments/chemistry12/Exp09EnthalpyAcetoneChloroform.tsx
// CBSE 2026-27 Section C.3 | NCERT Class 12 Lab Manual Exp 3.3 (lelm103.pdf pp. 8-11)
// Determination of Enthalpy Change During Hydrogen Bond Interaction Between Acetone and Chloroform.

import React, { useMemo, useRef, useState } from "react";
import { ThreeLabCanvas } from "../../framework/ThreeLabCanvas";
import { ChemistryLabShell } from "../../framework/chemistry/ChemistryLabShell";
import { createBeaker3D, createThermometer3D } from "../../framework/chemistry/chemistryApparatus3D";
import { computeAcetoneChloroformMixing } from "../../framework/chemistry/chemistryEngines";
import type { LabObservationRow, LabCalculationBlock, LabResultCard } from "../../framework/PhysicsLabShell";

export const Exp09EnthalpyAcetoneChloroform: React.FC = () => {
  const [mode, setMode] = useState<"guided" | "independent">("guided");
  const [guidedDone, setGuidedDone] = useState(false);
  const [indDone, setIndDone] = useState(false);

  const [molesEach, setMolesEach] = useState<number>(0.1); // NCERT exact: 0.1 mol = 8.14 mL CHCl3 + 7.34 mL Acetone
  const [tInit, setTInit] = useState<number>(25.0);
  const [mixed, setMixed] = useState<boolean>(false);
  const [rows, setRows] = useState<LabObservationRow[]>([]);

  const cal = computeAcetoneChloroformMixing(molesEach, tInit);
  const sceneRef = useRef({ mixed, tempC: mixed ? cal.finalTempC : tInit });
  sceneRef.current = { mixed, tempC: mixed ? cal.finalTempC : tInit };

  const recordTrial = () => {
    setRows((prev) => [
      ...prev,
      {
        id: `ac-${Date.now()}`,
        cells: {
          moles: `${molesEach.toFixed(2)} mol each`,
          vols: `${cal.volChloroformMl} mL CHCl₃ + ${cal.volAcetoneMl} mL Acetone`,
          t1: `${tInit.toFixed(1)} °C`,
          t2: `${cal.finalTempC.toFixed(2)} °C`,
          dt: `+${cal.deltaTC.toFixed(2)} °C`,
          dh: `${cal.deltaHPerMolPairKJ.toFixed(2)} kJ/mol`,
        },
      },
    ]);
  };

  const calculations: LabCalculationBlock[] = useMemo(
    () => [
      {
        title: "NCERT Exact Volume Calculation (lelm103.pdf p. 10)",
        formula: "V(CHCl₃) = n × 119.5 / 1.47;   V(Acetone) = n × 58.0 / 0.79",
        substitution: `For n = ${molesEach.toFixed(2)} mol each: V(CHCl₃) = ${cal.volChloroformMl} mL, V(Acetone) = ${cal.volAcetoneMl} mL`,
        result: `Total Mixture Volume = ${(cal.volChloroformMl + cal.volAcetoneMl).toFixed(2)} mL`,
      },
      {
        title: "Exothermic H-Bond Interaction Enthalpy",
        formula: "Δ_mix H = −(W + m₁c₁ + m₂c₂) × ΔT / (1000 × n)",
        substitution: `Heat Evolved Q = ${cal.heatEvolvedJ.toFixed(1)} J (ΔT = +${cal.deltaTC.toFixed(2)} °C)`,
        result: `Δ_mix H = ${cal.deltaHPerMolPairKJ.toFixed(2)} kJ mol⁻¹ (Negative deviation from Raoult's Law!)`,
      },
    ],
    [molesEach, cal]
  );

  const results: LabResultCard[] = [
    { label: "Exothermic ΔT", value: `+${cal.deltaTC.toFixed(2)} °C`, subtext: `${tInit.toFixed(1)}°C → ${cal.finalTempC.toFixed(2)}°C`, tone: "blue" },
    { label: "H-Bond Enthalpy (Δ_mix H)", value: `${cal.deltaHPerMolPairKJ.toFixed(2)} kJ/mol`, subtext: "Cl₃C–H ··· O=C(CH₃)₂ hydrogen bond", tone: "emerald" },
  ];

  return (
    <ChemistryLabShell
      experimentNumber={9}
      code="C12-E09"
      cbseSection="C.3"
      sourcePdfRef="NCERT Class XII Chemistry Lab Manual Exp 3.3 (lelm103.pdf pp. 8–11)"
      overviewSummary="Measure the exothermic temperature rise on mixing equimolar Chloroform (8.14 mL = 0.1 mol) and Acetone (7.34 mL = 0.1 mol) caused by intermolecular Cl₃C–H···O=C(CH₃)₂ hydrogen bonding (negative deviation from Raoult's law)."
      aim="To determine the enthalpy change during interaction (hydrogen bond formation) between acetone and chloroform."
      chemicals={[
        { name: "Pure Chloroform (CHCl₃)", spec: "8.14 mL = 0.10 mol (M = 119.5 g/mol, d = 1.47 g/mL)" },
        { name: "Pure Acetone (CH₃COCH₃)", spec: "7.34 mL = 0.10 mol (M = 58.0 g/mol, d = 0.79 g/mL)" },
      ]}
      apparatus={[
        { name: "Insulated Boiling-Tube Calorimeter", spec: "Calorimeter constant W = 28 J K⁻¹" },
        { name: "0.1°C Thermometer & 10 mL Measuring Cylinders", spec: "Accurate to 0.1°C" },
      ]}
      theory={[
        "Pure chloroform and pure acetone have weak dipole-dipole attractions. On mixing, the three electronegative Cl atoms make chloroform's C–H hydrogen sufficiently δ⁺ to form a strong intermolecular hydrogen bond with acetone's carbonyl oxygen: Cl₃C–H ··· O=C(CH₃)₂.",
        "This new A–B attraction is stronger than A–A and B–B forces, so mixing is EXOTHERMIC (Δ_mix H < 0, temperature rises sharply!) and shows negative deviation from Raoult's Law.",
      ]}
      equations={[
        { title: "Intermolecular Hydrogen Bonding", equation: "(CH₃)₂C=O + H–CCl₃ → (CH₃)₂C=O ··· H–CCl₃   (Δ_mix H < 0, Exothermic)", conditions: `${cal.volChloroformMl} mL CHCl₃ + ${cal.volAcetoneMl} mL Acetone`, observation: `Significant temperature rise of +${cal.deltaTC.toFixed(2)} °C.` },
      ]}
      formulae={[
        { name: "0.1 mol Volumes (NCERT)", formula: "CHCl₃ = 8.14 mL;  Acetone = 7.34 mL", units: "mL", notes: "Total = 15.48 mL" },
      ]}
      procedure={[
        "Measure 8.14 mL (0.10 mol) of chloroform into a clean insulated boiling tube and record initial temperature t₁.",
        "Measure 7.34 mL (0.10 mol) of acetone at the same temperature t₁ and pour rapidly into the chloroform tube.",
        "Stir gently with the 0.1°C thermometer and record the maximum temperature t₂ reached.",
        "Compute the heat evolved and molar enthalpy of H-bond interaction.",
      ]}
      precautions={[
        "Perform inside a well-ventilated fume hood — both acetone and chloroform are volatile.",
        "Keep acetone strictly away from naked flames.",
      ]}
      sourcesOfError={[
        "Evaporation of volatile acetone/chloroform absorbs latent heat, lowering observed ΔT.",
      ]}
      vivaQuestions={[
        {
          id: "c12e9-v1",
          topic: "Raoult's Law Deviation",
          question: "Why does mixing Chloroform and Acetone cause a sharp rise in temperature (Δ_mix H < 0)?",
          options: ["A covalent polymer forms", "Strong intermolecular hydrogen bonds Cl₃C–H···O=C(CH₃)₂ form, releasing energy", "Chloroform boils", "Acetone decomposes"],
          correctIndex: 1,
          modelAnswer: "Three –I chlorine atoms polarise chloroform's C–H bond so it forms a strong H-bond with acetone's carbonyl oxygen, releasing enthalpy.",
          explanation: "This makes Acetone + Chloroform the textbook example of Negative Deviation from Raoult's Law (maximum-boiling azeotrope).",
        },
      ]}
      learningMode={mode}
      onChangeLearningMode={setMode}
      guidedSteps={[
        { title: "Mix 0.10 mol CHCl₃ + 0.10 mol Acetone", instruction: "Keep n = 0.10 mol (NCERT exact 8.14 mL + 7.34 mL), click Mix, observe the exothermic rise, and record.", hint: "Mix and record the 0.10 mol trial.", isComplete: rows.length >= 1 },
      ]}
      guidedCompleted={guidedDone}
      onCompleteGuided={() => setGuidedDone(true)}
      independentChallenge={{
        prompt: "Answer the key conceptual & NCERT verification questions for Acetone + Chloroform mixing:",
        selectFields: [
          {
            key: "dev",
            label: "Acetone + Chloroform exhibits which deviation from Raoult's Law?",
            options: [
              { value: "neg", label: "Negative deviation (Δ_mix H < 0, Exothermic H-bonding)" },
              { value: "pos", label: "Positive deviation (Δ_mix H > 0, Endothermic)" },
              { value: "ideal", label: "Ideal solution (Δ_mix H = 0)" },
            ],
            expectedValue: "neg",
            hint: "Stronger A–B H-bonds lower vapour pressure and release heat.",
          },
        ],
      }}
      independentPassed={indDone}
      onIndependentPassed={() => setIndDone(true)}
      liveReaction={{
        title: "Acetone + Chloroform H-Bond Calorimetry",
        reactants: `${cal.volChloroformMl} mL CHCl₃ + ${cal.volAcetoneMl} mL Acetone (${molesEach.toFixed(2)} mol each)`,
        products: "H-Bonded Liquid Complex (CH₃)₂C=O···H–CCl₃",
        equation: "(CH₃)₂C=O + H–CCl₃ → (CH₃)₂C=O···H–CCl₃  (ΔH < 0)",
        conditions: mixed ? `t₁ = ${tInit.toFixed(1)}°C → t₂ = ${cal.finalTempC.toFixed(2)}°C` : `Initial T₁ = ${tInit.toFixed(1)}°C`,
        observation: mixed ? `Exothermic temperature rise ΔT = +${cal.deltaTC.toFixed(2)} °C (ΔH = ${cal.deltaHPerMolPairKJ.toFixed(2)} kJ/mol)` : "Click Mix Acetone + Chloroform to start.",
        explanation: "Formation of C–H···O hydrogen bonds releases substantial thermal energy.",
        accentHex: mixed ? "#f97316" : "#38bdf8",
      }}
      renderVirtualLab={() => (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          <div className="lg:col-span-7">
            <ThreeLabCanvas
              badgeText="3D Acetone + Chloroform H-Bond Calorimeter"
              statusPill={mixed ? `T₂ = ${cal.finalTempC.toFixed(2)} °C (+${cal.deltaTC.toFixed(2)}°C)` : `T₁ = ${tInit.toFixed(1)} °C`}
              initialCamera={{ azimuth: 0.24, elevation: 0.22, distance: 6.2, lookAtY: -0.7 }}
              buildScene={(_scene, root) => {
                const tube = createBeaker3D(0.65, 1.75, "#e0f2fe", 0.42);
                tube.group.position.set(-0.3, -2.4, 0);
                root.add(tube.group);

                const therm = createThermometer3D(2.7);
                therm.group.position.set(-0.15, -2.15, 0);
                root.add(therm.group);

                const ace = createBeaker3D(0.48, 1.15, "#fef9c3", 0.65);
                ace.group.position.set(1.45, -2.4, 0);
                root.add(ace.group);

                return () => {
                  const st = sceneRef.current;
                  tube.setLiquid(st.mixed ? 0.78 : 0.42, st.mixed ? "#fed7aa" : "#e0f2fe", 0.78);
                  ace.setLiquid(st.mixed ? 0.05 : 0.65, "#fef9c3", 0.7);
                  therm.setTemperature(st.tempC, 15, 55);
                };
              }}
            />
          </div>

          <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-4 flex flex-col justify-between gap-3">
            <div className="space-y-3">
              <label className="block text-xs font-bold text-slate-700">
                Equimolar Amount (n): <span className="font-mono text-emerald-700">{molesEach.toFixed(2)} mol</span> ({cal.volChloroformMl} mL CHCl₃ + {cal.volAcetoneMl} mL Acetone)
                <input type="range" min={0.05} max={0.2} step={0.05} value={molesEach} onChange={(e) => { setMolesEach(parseFloat(e.target.value)); setMixed(false); }} className="w-full accent-emerald-600 mt-1" />
              </label>
              <button
                type="button"
                onClick={() => setMixed(true)}
                className="w-full py-2.5 rounded-xl bg-orange-600 hover:bg-orange-700 text-white text-xs font-black cursor-pointer"
              >
                {mixed ? `Mixed ✓ (ΔT = +${cal.deltaTC.toFixed(2)} °C)` : "Mix Chloroform + Acetone & Measure ΔT"}
              </button>
            </div>
            <button
              type="button"
              disabled={!mixed}
              onClick={recordTrial}
              className="w-full px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-40 text-white text-xs font-black cursor-pointer"
            >
              Record H-Bond Calorimetry Trial
            </button>
          </div>
        </div>
      )}
      observationColumns={[
        { key: "moles", label: "Moles Mixed" },
        { key: "vols", label: "NCERT Volumes" },
        { key: "t1", label: "t₁", align: "right" },
        { key: "t2", label: "t₂", align: "right" },
        { key: "dt", label: "ΔT", align: "right" },
        { key: "dh", label: "Δ_mix H", align: "right" },
      ]}
      observationRows={rows}
      onDeleteRow={(id) => setRows((prev) => prev.filter((r) => r.id !== id))}
      onClearRows={() => setRows([])}
      calculations={calculations}
      results={results}
    />
  );
};
