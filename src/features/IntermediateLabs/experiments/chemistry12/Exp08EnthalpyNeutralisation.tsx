// experiments/chemistry12/Exp08EnthalpyNeutralisation.tsx
// CBSE 2026-27 Section C.2 | NCERT Class 12 Lab Manual Exp 3.2 (lelm103.pdf pp. 6-8)
// Determination of Enthalpy of Neutralisation of Strong Acid (HCl) with Strong Base (NaOH).

import React, { useMemo, useRef, useState } from "react";
import { ThreeLabCanvas } from "../../framework/ThreeLabCanvas";
import { ChemistryLabShell } from "../../framework/chemistry/ChemistryLabShell";
import { createBeaker3D, createThermometer3D } from "../../framework/chemistry/chemistryApparatus3D";
import { computeNeutralisationCalorimetry } from "../../framework/chemistry/chemistryEngines";
import type { LabObservationRow, LabCalculationBlock, LabResultCard } from "../../framework/PhysicsLabShell";

export const Exp08EnthalpyNeutralisation: React.FC = () => {
  const [mode, setMode] = useState<"guided" | "independent">("guided");
  const [guidedDone, setGuidedDone] = useState(false);
  const [indDone, setIndDone] = useState(false);

  const [volEachMl, setVolEachMl] = useState<number>(100);
  const [molarityM, setMolarityM] = useState<number>(1.0);
  const [tInit, setTInit] = useState<number>(25.0);
  const [mixed, setMixed] = useState<boolean>(false);
  const [rows, setRows] = useState<LabObservationRow[]>([]);

  const cal = computeNeutralisationCalorimetry(volEachMl, molarityM, tInit);
  const sceneRef = useRef({ mixed, tempC: mixed ? cal.finalTempC : tInit });
  sceneRef.current = { mixed, tempC: mixed ? cal.finalTempC : tInit };

  const recordTrial = () => {
    setRows((prev) => [
      ...prev,
      {
        id: `neu-${Date.now()}`,
        cells: {
          mix: `${volEachMl} mL ${molarityM} M HCl + ${volEachMl} mL ${molarityM} M NaOH`,
          moles: `${cal.molesWaterFormed} mol`,
          t1: `${tInit.toFixed(2)} °C`,
          t2: `${cal.finalTempC.toFixed(2)} °C`,
          dt: `+${cal.deltaTC.toFixed(2)} °C`,
          dh: `${cal.deltaHKJPerMol.toFixed(2)} kJ/mol`,
        },
      },
    ]);
  };

  const calculations: LabCalculationBlock[] = useMemo(
    () => [
      {
        title: "Heat Evolved in Neutralisation (W = 42 J/K)",
        formula: "Q = (W + (V_HCl + V_NaOH) × 4.184) × ΔT",
        substitution: `Q = (42 + ${volEachMl * 2} × 4.184) × ${cal.deltaTC.toFixed(2)}`,
        result: `Q = ${cal.heatEvolvedJ.toFixed(1)} J evolved for ${cal.molesWaterFormed} mol H₂O formed`,
      },
      {
        title: "Standard Molar Enthalpy of Neutralisation",
        formula: "Δ_neut H = −Q / (1000 × n_water)",
        substitution: `−${cal.heatEvolvedJ.toFixed(1)} / (1000 × ${cal.molesWaterFormed})`,
        result: `Δ_neut H = ${cal.deltaHKJPerMol.toFixed(2)} kJ mol⁻¹ (NCERT Constant ≈ −57.3 kJ/mol)`,
      },
    ],
    [volEachMl, cal]
  );

  const results: LabResultCard[] = [
    { label: "Temperature Rise (ΔT)", value: `+${cal.deltaTC.toFixed(2)} °C`, subtext: `${tInit.toFixed(1)}°C → ${cal.finalTempC.toFixed(2)}°C`, tone: "blue" },
    { label: "Enthalpy of Neutralisation", value: `${cal.deltaHKJPerMol.toFixed(2)} kJ/mol`, subtext: "Constant for all strong acids + strong bases", tone: "emerald" },
  ];

  return (
    <ChemistryLabShell
      experimentNumber={8}
      code="C12-E08"
      cbseSection="C.2"
      sourcePdfRef="NCERT Class XII Chemistry Lab Manual Exp 3.2 (lelm103.pdf pp. 6–8)"
      overviewSummary="Determine the standard molar enthalpy of neutralisation of 1.0 M HCl with 1.0 M NaOH inside an insulated calorimeter and verify why all strong acid + strong base neutralisations yield ΔH ≈ −57.3 kJ mol⁻¹."
      aim="To determine the enthalpy of neutralisation of a strong acid (HCl) with a strong base (NaOH)."
      chemicals={[
        { name: "1.0 M Hydrochloric Acid (HCl)", spec: "100 mL measured accurately" },
        { name: "1.0 M Sodium Hydroxide (NaOH)", spec: "100 mL at same initial temperature" },
      ]}
      apparatus={[
        { name: "Insulated Polythene Bottle Calorimeter", spec: "Calorimeter constant W = 42 J K⁻¹" },
        { name: "0.1°C Thermometer & Stirrer", spec: "Measures exothermic ΔT accurately" },
      ]}
      theory={[
        "Strong acids and strong bases ionise completely in water, so neutralisation is solely the formation of 1 mole of liquid water: H⁺(aq) + OH⁻(aq) → H₂O(l), ΔH° = −57.3 kJ mol⁻¹.",
        "Measuring the exothermic temperature rise ΔT on mixing equal volumes of equimolar HCl and NaOH directly yields Δ_neut H = −(W + 2V·c)·ΔT / (1000·n).",
      ]}
      equations={[
        { title: "Ionic Neutralisation Reaction", equation: "HCl(aq) + NaOH(aq) → NaCl(aq) + H₂O(l);   H⁺(aq) + OH⁻(aq) → H₂O(l),  ΔH° = −57.3 kJ/mol", conditions: `${volEachMl} mL ${molarityM} M HCl + ${volEachMl} mL ${molarityM} M NaOH`, observation: `Exothermic rise of +${cal.deltaTC.toFixed(2)} °C.` },
      ]}
      formulae={[
        { name: "Enthalpy of Neutralisation", formula: "Δ_neut H = −(W + V_total × 4.184) × ΔT / (1000 × n)", units: "kJ mol⁻¹", notes: "n = M × V_each / 1000" },
      ]}
      procedure={[
        "Take 100 mL of 1.0 M HCl in the calorimeter and 100 mL of 1.0 M NaOH in a separate beaker; verify both are at the same initial temperature t₁.",
        "Pour the NaOH quickly into the calorimeter, immediately insert the stopper + thermometer, stir gently, and record the highest steady temperature t₂.",
        "Compute ΔT = t₂ − t₁, heat evolved Q, and molar enthalpy Δ_neut H.",
      ]}
      precautions={[
        "Ensure both HCl and NaOH are equilibrated at the same room temperature before mixing.",
        "Pour NaOH rapidly and close the calorimeter lid promptly to prevent heat loss.",
      ]}
      sourcesOfError={[
        "Heat loss to air during slow pouring yields a slightly less negative value than −57.3 kJ/mol.",
      ]}
      vivaQuestions={[
        {
          id: "c12e8-v1",
          topic: "Weak Acid Comparison",
          question: "Why is the enthalpy of neutralisation of CH₃COOH + NaOH (−55.2 kJ/mol) less exothermic than HCl + NaOH (−57.3 kJ/mol)?",
          options: ["Acetic acid is denser", "Part of the −57.3 kJ/mol heat is consumed to ionise the weak acid CH₃COOH", "NaOH does not react completely", "Water evaporates"],
          correctIndex: 1,
          modelAnswer: "About +2.1 kJ/mol is absorbed to dissociate unionised CH₃COOH molecules, reducing net heat released to −55.2 kJ/mol.",
          explanation: "Standard strong-acid neutralisation is always constant at −57.3 kJ/mol.",
        },
      ]}
      learningMode={mode}
      onChangeLearningMode={setMode}
      guidedSteps={[
        { title: "Mix 100 mL 1.0 M HCl + 100 mL 1.0 M NaOH", instruction: "Click 'Mix HCl + NaOH in Calorimeter' and observe the sharp exothermic rise of ~6.5°C, then record.", hint: "Mix solutions and click Record.", isComplete: rows.length >= 1 },
        { title: "Verify Molarity Independence", instruction: "Change concentration to 0.5 M (or 1.5 M), mix, and record to confirm Δ_neut H remains constant at −57.3 kJ/mol!", hint: "Record a 2nd trial at different molarity.", isComplete: rows.length >= 2 },
      ]}
      guidedCompleted={guidedDone}
      onCompleteGuided={() => setGuidedDone(true)}
      independentChallenge={{
        prompt: "Calculate the standard molar enthalpy of neutralisation of HCl by NaOH (kJ/mol, include negative sign) and moles of H₂O formed when mixing 100 mL of 1.0 M HCl with 100 mL of 1.0 M NaOH.",
        numericFields: [
          { key: "n", label: "Moles of H₂O Formed", unit: "mol", expected: 0.1, tolerance: 0.01, hint: "1.0 M × 0.100 L" },
          { key: "dh", label: "Molar Enthalpy of Neutralisation", unit: "kJ/mol", expected: -57.3, tolerance: 1.5, hint: "Exothermic: -57.3 kJ/mol" },
        ],
      }}
      independentPassed={indDone}
      onIndependentPassed={() => setIndDone(true)}
      liveReaction={{
        title: "Strong Acid + Strong Base Calorimetry",
        reactants: `${volEachMl} mL ${molarityM} M HCl + ${volEachMl} mL ${molarityM} M NaOH`,
        products: `${cal.molesWaterFormed} mol H₂O + NaCl(aq) + ${cal.heatEvolvedJ.toFixed(0)} J heat`,
        equation: "H⁺(aq) + OH⁻(aq) → H₂O(l),   ΔH° = −57.3 kJ mol⁻¹",
        conditions: mixed ? `t₁ = ${tInit.toFixed(1)}°C → t₂ = ${cal.finalTempC.toFixed(2)}°C (ΔT = +${cal.deltaTC.toFixed(2)}°C)` : `Initial T₁ = ${tInit.toFixed(1)}°C`,
        observation: mixed ? `Exothermic rise of +${cal.deltaTC.toFixed(2)}°C yields Δ_neut H = ${cal.deltaHKJPerMol.toFixed(2)} kJ/mol!` : "Click Mix HCl + NaOH to measure temperature rise.",
        explanation: "Bond formation in H–OH releases 57.3 kJ per mole of water formed.",
        accentHex: mixed ? "#ef4444" : "#38bdf8",
      }}
      renderVirtualLab={() => (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          <div className="lg:col-span-7">
            <ThreeLabCanvas
              badgeText="3D Neutralisation Calorimeter (HCl + NaOH)"
              statusPill={mixed ? `T₂ = ${cal.finalTempC.toFixed(2)} °C (+${cal.deltaTC.toFixed(2)}°C)` : `T₁ = ${tInit.toFixed(1)} °C`}
              initialCamera={{ azimuth: 0.24, elevation: 0.22, distance: 6.2, lookAtY: -0.7 }}
              buildScene={(_scene, root) => {
                const calorimeter = createBeaker3D(0.85, 1.7, "#e0f2fe", 0.55);
                calorimeter.group.position.set(-0.35, -2.4, 0);
                root.add(calorimeter.group);

                const therm = createThermometer3D(2.7);
                therm.group.position.set(-0.15, -2.15, 0);
                root.add(therm.group);

                const naohBeaker = createBeaker3D(0.55, 1.2, "#bae6fd", 0.7);
                naohBeaker.group.position.set(1.55, -2.4, 0);
                root.add(naohBeaker.group);

                return () => {
                  const st = sceneRef.current;
                  calorimeter.setLiquid(st.mixed ? 0.85 : 0.48, st.mixed ? "#fecaca" : "#e0f2fe", 0.76);
                  naohBeaker.setLiquid(st.mixed ? 0.05 : 0.7, "#bae6fd", 0.72);
                  therm.setTemperature(st.tempC, 15, 45);
                };
              }}
            />
          </div>

          <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-4 flex flex-col justify-between gap-3">
            <div className="space-y-3">
              <label className="block text-xs font-bold text-slate-700">
                Concentration of HCl & NaOH: <span className="font-mono text-emerald-700">{molarityM.toFixed(1)} M</span>
                <input type="range" min={0.5} max={2.0} step={0.5} value={molarityM} onChange={(e) => { setMolarityM(parseFloat(e.target.value)); setMixed(false); }} className="w-full accent-emerald-600 mt-1" />
              </label>
              <label className="block text-xs font-bold text-slate-700">
                Volume of Each Solution: <span className="font-mono">{volEachMl} mL</span>
                <input type="range" min={50} max={150} step={25} value={volEachMl} onChange={(e) => { setVolEachMl(parseInt(e.target.value, 10)); setMixed(false); }} className="w-full accent-indigo-600 mt-1" />
              </label>
              <button
                type="button"
                onClick={() => setMixed(true)}
                className="w-full py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-black cursor-pointer"
              >
                {mixed ? `Mixed ✓ (T₂ = ${cal.finalTempC.toFixed(2)} °C)` : "Pour NaOH into HCl Calorimeter & Stir"}
              </button>
            </div>
            <button
              type="button"
              disabled={!mixed}
              onClick={recordTrial}
              className="w-full px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-40 text-white text-xs font-black cursor-pointer"
            >
              Record Neutralisation Trial
            </button>
          </div>
        </div>
      )}
      observationColumns={[
        { key: "mix", label: "Reactants Mixed" },
        { key: "moles", label: "n(H₂O)", align: "right" },
        { key: "t1", label: "t₁", align: "right" },
        { key: "t2", label: "t₂", align: "right" },
        { key: "dt", label: "ΔT", align: "right" },
        { key: "dh", label: "Δ_neut H", align: "right" },
      ]}
      observationRows={rows}
      onDeleteRow={(id) => setRows((prev) => prev.filter((r) => r.id !== id))}
      onClearRows={() => setRows([])}
      calculations={calculations}
      results={results}
    />
  );
};
