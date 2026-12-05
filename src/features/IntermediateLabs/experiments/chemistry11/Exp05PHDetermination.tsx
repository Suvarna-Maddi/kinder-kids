// experiments/chemistry11/Exp05PHDetermination.tsx
// CBSE 2026-27 Section C.1(a) | NCERT Class 11 Lab Manual Exp 5.1, 5.2 & 5.5 (kelm205.pdf pp. 2-12)
// Determination of pH of Fruit Juices, Acids, Bases & Salt Solutions Using Universal Indicator / pH Paper.

import React, { useMemo, useRef, useState } from "react";
import { ThreeLabCanvas } from "../../framework/ThreeLabCanvas";
import { ChemistryLabShell } from "../../framework/chemistry/ChemistryLabShell";
import { createTestTube3D, createTestTubeRack3D, createReagentBottle3D } from "../../framework/chemistry/chemistryApparatus3D";
import {
  computeStrongAcidPH,
  computeStrongBasePH,
  universalIndicatorColor,
} from "../../framework/chemistry/chemistryEngines";
import type { LabObservationRow, LabCalculationBlock, LabResultCard } from "../../framework/PhysicsLabShell";

interface SampleSpec {
  id: string;
  name: string;
  category: "Fruit Juice" | "Acid / Base" | "Salt Hydrolysis";
  ph: number;
  formulaNote: string;
}

const SAMPLES: SampleSpec[] = [
  { id: "hcl_01", name: "0.1 M Hydrochloric Acid (HCl)", category: "Acid / Base", ph: computeStrongAcidPH(0.1), formulaNote: "Strong monoprotic acid: [H⁺] = 10⁻¹ M ⇒ pH = 1.00" },
  { id: "lemon", name: "Fresh Lemon Juice", category: "Fruit Juice", ph: 2.3, formulaNote: "Rich in Citric acid (C₆H₈O₇)" },
  { id: "orange", name: "Fresh Orange Juice", category: "Fruit Juice", ph: 3.6, formulaNote: "Citric & Ascorbic acid" },
  { id: "apple", name: "Apple / Pineapple Juice", category: "Fruit Juice", ph: 4.1, formulaNote: "Malic acid (weak organic acid)" },
  { id: "fecl3", name: "0.1 M Ferric Chloride (FeCl₃)", category: "Salt Hydrolysis", ph: 2.8, formulaNote: "Salt of weak base Fe(OH)₃ + strong acid HCl ⇒ acidic hydrolysis" },
  { id: "nacl", name: "0.1 M Sodium Chloride (NaCl)", category: "Salt Hydrolysis", ph: 7.0, formulaNote: "Salt of strong acid + strong base ⇒ neutral (no hydrolysis)" },
  { id: "na2co3", name: "0.1 M Sodium Carbonate (Na₂CO₃)", category: "Salt Hydrolysis", ph: 11.4, formulaNote: "Salt of strong base NaOH + weak acid H₂CO₃ ⇒ basic hydrolysis" },
  { id: "naoh_01", name: "0.1 M Sodium Hydroxide (NaOH)", category: "Acid / Base", ph: computeStrongBasePH(0.1), formulaNote: "Strong monoacidic base: [OH⁻] = 10⁻¹ M ⇒ pH = 13.00" },
];

export const Exp05PHDetermination: React.FC = () => {
  const [mode, setMode] = useState<"guided" | "independent">("guided");
  const [guidedDone, setGuidedDone] = useState(false);
  const [indDone, setIndDone] = useState(false);

  const [sampleId, setSampleId] = useState("lemon");
  const [dilutionFactor, setDilutionFactor] = useState<number>(1);
  const [indicatorAdded, setIndicatorAdded] = useState<boolean>(false);
  const [rows, setRows] = useState<LabObservationRow[]>([]);

  const sample = SAMPLES.find((s) => s.id === sampleId) ?? SAMPLES[1];
  // On 10x dilution, acid pH moves +1 toward 7, base pH moves -1 toward 7
  const effectivePH = useMemo(() => {
    if (dilutionFactor === 1 || Math.abs(sample.ph - 7) < 0.05) return sample.ph;
    const shift = Math.log10(dilutionFactor);
    if (sample.ph < 7) return Number(Math.min(6.95, sample.ph + shift * (sample.category === "Acid / Base" ? 1.0 : 0.5)).toFixed(2));
    return Number(Math.max(7.05, sample.ph - shift * (sample.category === "Acid / Base" ? 1.0 : 0.5)).toFixed(2));
  }, [sample, dilutionFactor]);

  const indCol = universalIndicatorColor(effectivePH);
  const nature = effectivePH < 6.8 ? "Acidic" : effectivePH > 7.2 ? "Basic / Alkaline" : "Neutral";
  const hPlusM = Math.pow(10, -effectivePH);

  const sceneRef = useRef({ indicatorAdded, hex: indCol.hex });
  sceneRef.current = { indicatorAdded, hex: indCol.hex };

  const recordSample = () => {
    setRows((prev) => [
      ...prev,
      {
        id: `ph5-${Date.now()}`,
        cells: {
          sample: `${sample.name} (${dilutionFactor}× dil.)`,
          color: indCol.name,
          ph: effectivePH.toFixed(2),
          hplus: `${hPlusM.toExponential(2)} M`,
          nature,
        },
      },
    ]);
  };

  const calculations: LabCalculationBlock[] = useMemo(
    () =>
      rows.length === 0
        ? []
        : [
            {
              title: "Hydrogen Ion Concentration from pH",
              formula: "pH = −log₁₀[H₃O⁺]  ⇔  [H₃O⁺] = 10^(−pH)",
              substitution: `[H₃O⁺] = 10^(−${effectivePH.toFixed(2)}) for ${sample.name} (${dilutionFactor}× dilution)`,
              result: `[H₃O⁺] = ${hPlusM.toExponential(2)} mol L⁻¹ (${nature})`,
            },
          ],
    [rows.length, effectivePH, sample.name, dilutionFactor, hPlusM, nature]
  );

  const results: LabResultCard[] = [
    { label: "Measured pH", value: `${effectivePH.toFixed(2)}`, subtext: `${indCol.name}`, tone: "emerald" },
    { label: "[H₃O⁺] Concentration", value: `${hPlusM.toExponential(2)} M`, subtext: `Solution Nature: ${nature}`, tone: "blue" },
    { label: "Samples Tested", value: `${rows.length}`, subtext: "Fruit juices, acids, bases & salts", tone: "indigo" },
  ];

  return (
    <ChemistryLabShell
      experimentNumber={5}
      code="C11-E05"
      cbseSection="C.1(a)"
      sourcePdfRef="NCERT Class XI Chemistry Lab Manual Exp 5.1, 5.2 & 5.5 (kelm205.pdf pp. 2–12)"
      overviewSummary="Determine the pH of fruit juices, strong/weak acids, bases, diluted solutions, and hydrolysing salt solutions (NaCl, FeCl₃, Na₂CO₃) using Universal Indicator solution and pH paper."
      aim="To determine the pH of some fruit juices, solutions of known and varied concentrations of acids, bases, and salts using pH paper or universal indicator."
      chemicals={[
        { name: "Fruit Juices & Test Solutions", spec: "Lemon, orange, apple juice; 0.1 M HCl, 0.1 M NaOH" },
        { name: "Salt Solutions (0.1 M)", spec: "NaCl (neutral), FeCl₃ (acidic), Na₂CO₃ (basic)" },
        { name: "Universal Indicator Solution / pH Paper", spec: "Full-range pH 1–14 colorimetric chart" },
      ]}
      apparatus={[
        { name: "Test Tubes (6) & Wooden Rack", spec: "Clean borosilicate tubes" },
        { name: "Droppers & 100 mL Beakers", spec: "Separate dropper per solution" },
        { name: "Standard pH 1–14 Colour Chart", spec: "Matched under white light" },
      ]}
      theory={[
        "pH is defined as the negative base-10 logarithm of hydronium ion concentration: pH = −log₁₀[H₃O⁺]. At 25°C, pure water has Kw = 1.0 × 10⁻¹⁴ and pH = 7.0.",
        "Diluting a strong acid 10-fold decreases [H⁺] by 10× and increases pH by +1 unit (moving toward 7, never crossing 7). Salt hydrolysis causes FeCl₃ to test acidic and Na₂CO₃ to test basic.",
      ]}
      equations={[
        {
          title: "Acidic Hydrolysis of FeCl₃ & Basic Hydrolysis of Na₂CO₃",
          equation: "Fe³⁺ + 3H₂O ⇌ Fe(OH)₃ + 3H⁺ (pH < 7);   CO₃²⁻ + H₂O ⇌ HCO₃⁻ + OH⁻ (pH > 7)",
          conditions: "0.1 M aqueous salt solutions at 298 K",
          observation: "FeCl₃ turns universal indicator red-orange; NaCl turns green; Na₂CO₃ turns deep blue-violet.",
        },
      ]}
      formulae={[
        { name: "pH Definition", formula: "pH = −log₁₀[H₃O⁺]", units: "0–14 scale", notes: "At 298 K, pH + pOH = 14" },
        { name: "10-Fold Dilution Shift", formula: "ΔpH = +1 (strong acid), −1 (strong base)", units: "pH units", notes: "Always approaches pH 7 asymptotically" },
      ]}
      procedure={[
        "Transfer 2 mL of each clean test solution (fruit juice, 0.1 M acid/base, or salt solution) into labelled test tubes.",
        "Add 2 drops of Universal Indicator solution (or dip a fresh strip of pH paper) into the tube and swirl gently.",
        "Compare the developed colour immediately against the standard pH 1–14 chart.",
        "Dilute 0.1 M HCl and 0.1 M NaOH by 10× and 100× with distilled water and observe how pH shifts toward 7.",
      ]}
      precautions={[
        "Use clean dry test tubes and a separate dropper for each sample to prevent cross-contamination.",
        "Always use freshly extracted filtered fruit juices and distilled water for dilution.",
      ]}
      sourcesOfError={[
        "Using tap water (pH ~7.5–8.0) instead of distilled water skews diluted pH readings.",
        "Delaying colour comparison after adding universal indicator.",
      ]}
      vivaQuestions={[
        {
          id: "c11e5-v1",
          topic: "Salt Hydrolysis",
          question: "Why does an aqueous solution of Na₂CO₃ turn universal indicator blue-violet (pH > 10)?",
          options: ["Na⁺ reacts with water", "CO₃²⁻ undergoes anionic hydrolysis producing excess OH⁻ ions", "It contains free NaOH impurity", "It absorbs CO₂"],
          correctIndex: 1,
          modelAnswer: "Na₂CO₃ is a salt of strong base (NaOH) and weak acid (H₂CO₃); CO₃²⁻ hydrolyses in water to release OH⁻ ions.",
          explanation: "Anionic hydrolysis raises [OH⁻], making the solution alkaline.",
        },
        {
          id: "c11e5-v2",
          topic: "Dilution",
          question: "What happens to the pH of 0.1 M HCl (pH = 1) when it is diluted 10 times with distilled water?",
          options: ["Remains 1", "Increases to pH 2", "Decreases to pH 0", "Becomes pH 8"],
          correctIndex: 1,
          modelAnswer: "10× dilution lowers [H⁺] from 10⁻¹ M to 10⁻² M, raising pH from 1 to 2.",
          explanation: "Each 10-fold dilution of a strong acid raises pH by 1 unit until it approaches 7.",
        },
        {
          id: "c11e5-v3",
          topic: "Salt Hydrolysis",
          question: "Why is 0.1 M aqueous FeCl₃ acidic (pH < 4)?",
          options: ["Cl⁻ is a strong acid", "Cationic hydrolysis of Fe³⁺ releases H₃O⁺ ions", "FeCl₃ is covalent", "Water oxidises Cl⁻"],
          correctIndex: 1,
          modelAnswer: "Fe³⁺ from weak base Fe(OH)₃ undergoes cationic hydrolysis in water to release H⁺ ions.",
          explanation: "Salts of strong acid + weak base yield acidic aqueous solutions.",
        },
      ]}
      learningMode={mode}
      onChangeLearningMode={setMode}
      guidedSteps={[
        { title: "Add Universal Indicator to Sample", instruction: "Select Lemon Juice or 0.1 M HCl and click 'Add 2 Drops Universal Indicator'.", hint: "Click the Add Universal Indicator button.", isComplete: indicatorAdded },
        { title: "Test Dilution Effect", instruction: "Change dilution factor to 10× or 100× and observe the pH colour shift toward green (pH 7).", hint: "Try 10× or 100× dilution.", isComplete: dilutionFactor > 1 || rows.length >= 2 },
        { title: "Compare Salts & Record 3 Samples", instruction: "Test an acid, a neutral salt (NaCl), and a basic salt (Na₂CO₃) and record at least 3 rows.", hint: "Record 3 observations.", isComplete: rows.length >= 3 },
      ]}
      guidedCompleted={guidedDone}
      onCompleteGuided={() => setGuidedDone(true)}
      independentChallenge={{
        prompt: "Calculate the exact pH of 0.01 M HCl (10× diluted 0.1 M HCl) and 0.1 M NaOH at 298 K.",
        numericFields: [
          { key: "hcl", label: "pH of 0.01 M HCl", unit: "pH", expected: 2.0, tolerance: 0.15, hint: "pH = -log10(0.01)" },
          { key: "naoh", label: "pH of 0.1 M NaOH", unit: "pH", expected: 13.0, tolerance: 0.15, hint: "pOH = -log10(0.1) = 1, pH = 14 - pOH" },
        ],
      }}
      independentPassed={indDone}
      onIndependentPassed={() => setIndDone(true)}
      liveReaction={{
        title: `${sample.name} (${dilutionFactor}× Dilution)`,
        reactants: `${sample.name} + Universal Indicator`,
        products: `Indicator Colour: ${indCol.name}`,
        equation: `pH = −log₁₀(${hPlusM.toExponential(2)}) = ${effectivePH.toFixed(2)}`,
        conditions: `298 K • Dilution Factor = ${dilutionFactor}×`,
        observation: indicatorAdded ? `${indCol.name} (pH = ${effectivePH.toFixed(2)})` : "Add Universal Indicator drops to reveal pH colour.",
        explanation: sample.formulaNote,
        accentHex: indCol.hex,
      }}
      renderVirtualLab={() => (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          <div className="lg:col-span-7">
            <ThreeLabCanvas
              badgeText="3D Universal Indicator pH Lab"
              statusPill={indicatorAdded ? `pH ${effectivePH.toFixed(2)} • ${nature}` : "Add Indicator"}
              initialCamera={{ azimuth: 0.2, elevation: 0.2, distance: 6.5, lookAtY: -0.7 }}
              buildScene={(_scene, root) => {
                const rack = createTestTubeRack3D(5, 0.72);
                rack.position.set(0, -2.4, 0);
                root.add(rack);

                // Reference pH tubes (pH 2, 5, 7, 10) + Active center tube (#2)
                const refColors = ["#ef4444", "#fb923c", "#e0f2fe", "#22c55e", "#3b82f6"];
                const tubes = refColors.map((hex, i) => {
                  const t = createTestTube3D(0.21, 1.85, hex, 0.56);
                  t.group.position.set((i - 2) * 0.72, -2.28, 0);
                  root.add(t.group);
                  return t;
                });

                const indBottle = createReagentBottle3D("#16a34a", true);
                indBottle.position.set(2.3, -2.4, 0.25);
                root.add(indBottle);

                return () => {
                  const st = sceneRef.current;
                  tubes[2].setLiquid(0.6, st.indicatorAdded ? st.hex : "#e0f2fe", st.indicatorAdded ? 0.88 : 0.45);
                };
              }}
            />
          </div>

          <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-4 flex flex-col justify-between gap-3">
            <div className="space-y-3">
              <div className="text-xs font-black text-slate-900">Select Solution Sample</div>
              <select
                value={sampleId}
                onChange={(e) => {
                  setSampleId(e.target.value);
                  setIndicatorAdded(false);
                }}
                className="w-full px-3 py-2 rounded-xl bg-slate-100 border border-slate-200 text-xs font-bold text-slate-900 cursor-pointer"
              >
                {SAMPLES.map((s) => (
                  <option key={s.id} value={s.id}>
                    [{s.category}] {s.name}
                  </option>
                ))}
              </select>

              <div className="space-y-1">
                <div className="text-[11px] font-bold text-slate-500">Dilution Factor (NCERT Exp 5.2)</div>
                <div className="grid grid-cols-3 gap-1.5">
                  {[1, 10, 100].map((d) => (
                    <button
                      key={d}
                      type="button"
                      onClick={() => setDilutionFactor(d)}
                      className={`py-1.5 rounded-xl border text-xs font-black cursor-pointer ${
                        dilutionFactor === d ? "bg-emerald-600 text-white border-emerald-600" : "bg-slate-50 border-slate-200 text-slate-700"
                      }`}
                    >
                      {d === 1 ? "Original (1×)" : `${d}× Diluted`}
                    </button>
                  ))}
                </div>
              </div>

              <button
                type="button"
                onClick={() => setIndicatorAdded(true)}
                className="w-full py-2.5 rounded-xl bg-slate-900 hover:bg-emerald-700 text-white text-xs font-black cursor-pointer"
              >
                {indicatorAdded ? "Universal Indicator Added ✓" : "+ Add 2 Drops Universal Indicator"}
              </button>

              {/* pH 1–14 Color Reference Strip */}
              <div className="space-y-1">
                <div className="text-[10px] font-bold text-slate-500 uppercase">Universal Indicator Scale (pH 1 → 14)</div>
                <div className="grid grid-cols-14 gap-0.5 rounded-lg overflow-hidden h-5">
                  {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14].map((p) => (
                    <div
                      key={p}
                      style={{ backgroundColor: universalIndicatorColor(p).hex }}
                      className="flex items-center justify-center text-[9px] font-black text-white"
                    >
                      {p}
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <button
              type="button"
              disabled={!indicatorAdded}
              onClick={recordSample}
              className="w-full px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-40 text-white text-xs font-black cursor-pointer"
            >
              Record pH Observation
            </button>
          </div>
        </div>
      )}
      observationColumns={[
        { key: "sample", label: "Solution & Dilution" },
        { key: "color", label: "Indicator Colour" },
        { key: "ph", label: "pH", align: "right" },
        { key: "hplus", label: "[H₃O⁺]", align: "right" },
        { key: "nature", label: "Nature" },
      ]}
      observationRows={rows}
      onDeleteRow={(id) => setRows((prev) => prev.filter((r) => r.id !== id))}
      onClearRows={() => setRows([])}
      calculations={calculations}
      results={results}
    />
  );
};
