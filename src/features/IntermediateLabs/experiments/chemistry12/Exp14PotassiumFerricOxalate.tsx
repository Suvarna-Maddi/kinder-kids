// experiments/chemistry12/Exp14PotassiumFerricOxalate.tsx
// CBSE 2026-27 Section F.2 | NCERT Class 12 Lab Manual Exp 9.2 (lelm109.pdf pp. 3-4)
// Preparation of Potassium Trioxalatoferrate(III) — K3[Fe(C2O4)3]·3H2O.

import React, { useMemo, useRef, useState } from "react";
import { ThreeLabCanvas } from "../../framework/ThreeLabCanvas";
import { ChemistryLabShell } from "../../framework/chemistry/ChemistryLabShell";
import { createBeaker3D, createBunsenBurner3D, createTripodStand3D } from "../../framework/chemistry/chemistryApparatus3D";
import type { LabObservationRow, LabCalculationBlock, LabResultCard } from "../../framework/PhysicsLabShell";

export const Exp14PotassiumFerricOxalate: React.FC = () => {
  const [mode, setMode] = useState<"guided" | "independent">("guided");
  const [guidedDone, setGuidedDone] = useState(false);
  const [indDone, setIndDone] = useState(false);

  const [step, setStep] = useState<"mix" | "add_fecl3" | "concentrate" | "cool_dark">("mix");
  const [coolPct, setCoolPct] = useState(0);
  const [rows, setRows] = useState<LabObservationRow[]>([]);

  const theoYield = 6.38; // g from 3.5 g FeCl3.6H2O (NCERT Exp 9.2)
  const actualYield = 5.42;
  const yieldPct = Number(((actualYield / theoYield) * 100).toFixed(1));

  const sceneRef = useRef({ step, coolPct });
  sceneRef.current = { step, coolPct };

  const recordCrop = () => {
    setRows((prev) => [
      ...prev,
      {
        id: `kfo-${Date.now()}`,
        cells: {
          complex: "K₃[Fe(C₂O₄)₃]·3H₂O",
          iupac: "Potassium trioxalatoferrate(III) trihydrate",
          theo: `${theoYield.toFixed(2)} g`,
          actual: `${actualYield.toFixed(2)} g`,
          pct: `${yieldPct}%`,
          color: "Brilliant Emerald-Green Monoclinic Crystals",
        },
      },
    ]);
  };

  const calculations: LabCalculationBlock[] = useMemo(
    () => [
      {
        title: "Complex Yield Calculation (M = 491.2 g/mol)",
        formula: "% Yield = (w_actual / w_theoretical) × 100",
        substitution: `(${actualYield.toFixed(2)} g / ${theoYield.toFixed(2)} g) × 100`,
        result: `${yieldPct}% emerald-green K₃[Fe(C₂O₄)₃]·3H₂O`,
      },
    ],
    [actualYield, theoYield, yieldPct]
  );

  const results: LabResultCard[] = [
    { label: "Coordination Complex", value: "K₃[Fe(C₂O₄)₃]·3H₂O", subtext: "Emerald-green photosensitive crystals", tone: "emerald" },
    { label: "Obtained Yield", value: `${actualYield.toFixed(2)} g (${yieldPct}%)`, subtext: "Octahedral bidentate chelate complex", tone: "blue" },
  ];

  return (
    <ChemistryLabShell
      experimentNumber={14}
      code="C12-E14"
      cbseSection="F.2"
      sourcePdfRef="NCERT Class XII Chemistry Lab Manual Exp 9.2 (lelm109.pdf pp. 3–4)"
      overviewSummary="Synthesise the emerald-green coordination complex Potassium Trioxalatoferrate(III) (K₃[Fe(C₂O₄)₃]·3H₂O) from hydrated Ferric Chloride, Oxalic Acid, and Potassium Hydroxide, shielding the photosensitive crystals from bright sunlight."
      aim="To prepare pure crystals of the coordination complex potassium trioxalatoferrate(III), K₃[Fe(C₂O₄)₃]·3H₂O."
      chemicals={[
        { name: "Hydrated Ferric Chloride (FeCl₃·6H₂O)", spec: "3.5 g in warm distilled water" },
        { name: "Oxalic Acid Dihydrate & Potassium Hydroxide", spec: "4.0 g H₂C₂O₄·2H₂O + 4.2 g KOH (forming K₂C₂O₄)" },
        { name: "Ethanol", spec: "For washing emerald-green crystals" },
      ]}
      apparatus={[
        { name: "250 mL Beaker, China Dish & Glass Rod", spec: "Covered with dark paper during cooling" },
        { name: "Tripod Stand, Wire Gauze & Bunsen Burner", spec: "Gentle evaporation" },
      ]}
      theory={[
        "Oxalate (C₂O₄²⁻) is a bidentate chelating ligand that coordinates three times around octahedral Fe³⁺ to form the stable green anion [Fe(C₂O₄)₃]³⁻ (coordination number 6, oxidation state +3).",
        "Because K₃[Fe(C₂O₄)₃]·3H₂O is photosensitive (light photoreduces Fe³⁺ → Fe²⁺ + CO₂), crystallisation and storage are performed away from direct sunlight!",
      ]}
      equations={[
        { title: "Chelate Coordination Complex Formation", equation: "3 H₂C₂O₄ + 6 KOH → 3 K₂C₂O₄ + 6 H₂O;   FeCl₃ + 3 K₂C₂O₄ + 3 H₂O → K₃[Fe(C₂O₄)₃]·3H₂O (emerald green) + 3 KCl", conditions: "Warm aqueous reaction, concentrated & cooled in the dark", observation: "Deep emerald-green transparent monoclinic crystals." },
      ]}
      formulae={[
        { name: "Oxidation State & Coordination Number", formula: "Fe = +3,  CN = 6 (3 bidentate C₂O₄²⁻ ligands)", units: "Octahedral", notes: "Shows optical isomerism (d/l enantiomers)" },
      ]}
      procedure={[
        "Dissolve 4.0 g oxalic acid in warm water and add 4.2 g KOH carefully while stirring to form clear potassium oxalate (K₂C₂O₄).",
        "Add 3.5 g FeCl₃·6H₂O in small portions with constant stirring until the solution turns deep clear emerald green.",
        "Filter hot into a china dish and concentrate gently to the crystallisation point.",
        "Cover with dark paper (protect from light!), cool undisturbed, wash crystals with chilled ethanol, dry, and weigh.",
      ]}
      precautions={[
        "Protect the cooling solution and dried crystals from bright sunlight because [Fe(C₂O₄)₃]³⁻ is photosensitive.",
        "Do not overheat past the crystallisation point.",
      ]}
      sourcesOfError={[
        "Exposing the crystals to direct sunlight causes photoreduction to yellow-brown Fe(II) oxalate.",
      ]}
      vivaQuestions={[
        {
          id: "c12e14-v1",
          topic: "Coordination Chemistry",
          question: "What is the IUPAC name, oxidation state of Fe, and coordination number in K₃[Fe(C₂O₄)₃]?",
          options: ["Potassium ferric oxalate, +2, CN=3", "Potassium trioxalatoferrate(III), Fe is +3, CN = 6 (since C₂O₄²⁻ is bidentate)", "Iron oxalate, +3, CN=3", "Potassium hexacarbonylferrate"],
          correctIndex: 1,
          modelAnswer: "Potassium trioxalatoferrate(III); Fe has oxidation state +3 and coordination number 6 because each of the three oxalate ligands donates two oxygen lone pairs.",
          explanation: "High-frequency CBSE board viva question!",
        },
      ]}
      learningMode={mode}
      onChangeLearningMode={setMode}
      guidedSteps={[
        { title: "Form Deep Emerald-Green Complex Solution", instruction: "Progress from Step 1 (Prepare K₂C₂O₄) → Step 2 (Add FeCl₃) → Step 3 (Concentrate).", hint: "Click Step 2 and Step 3.", isComplete: step === "concentrate" || step === "cool_dark" },
        { title: "Crystallise in Dark & Record Yield", instruction: "Select Step 4 (Cool in Dark), advance cooling to 100%, and record the emerald-green crystal yield.", hint: "Cool to 100% and record.", isComplete: rows.length >= 1 },
      ]}
      guidedCompleted={guidedDone}
      onCompleteGuided={() => setGuidedDone(true)}
      independentChallenge={{
        prompt: "Identify the coordination number and oxidation state of Iron in K₃[Fe(C₂O₄)₃]·3H₂O.",
        numericFields: [
          { key: "ox", label: "Oxidation State of Fe", unit: "+", expected: 3, tolerance: 0.1, hint: "3(+1) + x + 3(-2) = 0 => x = +3" },
          { key: "cn", label: "Coordination Number of Fe", unit: "ligating atoms", expected: 6, tolerance: 0.1, hint: "3 bidentate oxalate ligands × 2 donor atoms each" },
        ],
      }}
      independentPassed={indDone}
      onIndependentPassed={() => setIndDone(true)}
      liveReaction={{
        title: "Potassium Trioxalatoferrate(III) Synthesis",
        reactants: "FeCl₃·6H₂O + 3 K₂C₂O₄ (from H₂C₂O₄ + KOH)",
        products: "K₃[Fe(C₂O₄)₃]·3H₂O (Emerald-Green Complex) + 3 KCl",
        equation: "FeCl₃ + 3 K₂C₂O₄ + 3 H₂O → K₃[Fe(C₂O₄)₃]·3H₂O↓ + 3 KCl",
        conditions: step === "cool_dark" ? `Light-Shielded Slow Cooling (${coolPct}%)` : `Stage: ${step.toUpperCase()}`,
        observation: step === "cool_dark" && coolPct > 60 ? "Brilliant emerald-green monoclinic crystals growing cleanly!" : step === "mix" ? "Clear warm K₂C₂O₄ solution ready for FeCl₃ addition." : "Rich emerald-green complex solution formed!",
        explanation: "Three bidentate oxalate ligands chelate Fe³⁺ into an octahedral emerald-green complex.",
        accentHex: "#059669",
      }}
      renderVirtualLab={() => (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          <div className="lg:col-span-7">
            <ThreeLabCanvas
              badgeText="3D Complex Synthesis • K₃[Fe(C₂O₄)₃]·3H₂O"
              statusPill={step === "cool_dark" ? `Dark Cooling: ${coolPct}%` : `Stage: ${step.toUpperCase()}`}
              initialCamera={{ azimuth: 0.25, elevation: 0.24, distance: 6.4, lookAtY: -0.35 }}
              buildScene={(_scene, root) => {
                const tripod = createTripodStand3D(1.3);
                tripod.position.set(0, -2.4, 0);
                root.add(tripod);
                const burner = createBunsenBurner3D();
                burner.group.position.set(0, -2.4, 0);
                root.add(burner.group);
                const dish = createBeaker3D(0.8, 1.05, "#e0f2fe", 0.72);
                dish.group.position.set(0, -1.04, 0);
                root.add(dish.group);

                return (_dt, elapsed) => {
                  const st = sceneRef.current;
                  burner.setFlame(st.step === "concentrate" ? 0.72 : 0, 0x38bdf8);
                  burner.animateFlame(elapsed);
                  const hex = st.step === "mix" ? "#e0f2fe" : "#059669";
                  dish.setLiquid(st.step === "mix" || st.step === "add_fecl3" ? 0.72 : 0.48, hex, 0.85);
                  dish.setPrecipitate(st.step === "cool_dark" ? st.coolPct / 100 : 0, "#10b981");
                };
              }}
            />
          </div>

          <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-4 flex flex-col justify-between gap-3">
            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-1.5">
                {(
                  [
                    { id: "mix", label: "1. H₂C₂O₄ + KOH" },
                    { id: "add_fecl3", label: "2. Add FeCl₃" },
                    { id: "concentrate", label: "3. Concentrate" },
                    { id: "cool_dark", label: "4. Cool in Dark" },
                  ] as const
                ).map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => setStep(s.id)}
                    className={`py-2 px-2 rounded-xl border text-xs font-black cursor-pointer ${step === s.id ? "bg-emerald-600 text-white border-emerald-600" : "bg-slate-50 border-slate-200 text-slate-700"}`}
                  >
                    {s.label}
                  </button>
                ))}
              </div>

              {step === "cool_dark" && (
                <label className="block text-xs font-bold text-slate-700">
                  Dark Crystallisation Progress: <span className="font-mono text-emerald-700">{coolPct}%</span>
                  <input type="range" min={0} max={100} step={5} value={coolPct} onChange={(e) => setCoolPct(parseInt(e.target.value, 10))} className="w-full accent-emerald-600 mt-1" />
                </label>
              )}
            </div>

            <button
              type="button"
              disabled={step !== "cool_dark" || coolPct < 90}
              onClick={recordCrop}
              className="w-full px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-40 text-white text-xs font-black cursor-pointer"
            >
              Harvest & Weigh Emerald-Green Crystals
            </button>
          </div>
        </div>
      )}
      observationColumns={[
        { key: "complex", label: "Complex Formula" },
        { key: "iupac", label: "IUPAC Name" },
        { key: "theo", label: "Theo. Yield", align: "right" },
        { key: "actual", label: "Actual Yield", align: "right" },
        { key: "pct", label: "% Yield", align: "right" },
        { key: "color", label: "Appearance" },
      ]}
      observationRows={rows}
      onDeleteRow={(id) => setRows((prev) => prev.filter((r) => r.id !== id))}
      onClearRows={() => setRows([])}
      calculations={calculations}
      results={results}
    />
  );
};
