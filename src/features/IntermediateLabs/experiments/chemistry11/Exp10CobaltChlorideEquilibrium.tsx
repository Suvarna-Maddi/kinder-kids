// experiments/chemistry11/Exp10CobaltChlorideEquilibrium.tsx
// CBSE 2026-27 Section D.2 | NCERT Class 11 Lab Manual Exp 4.2 (kelm204.pdf pp. 5-7)
// Study of Shift in Equilibrium Between [Co(H2O)6]2+ (Pink) and Cl- Ions ([CoCl4]2-, Blue).

import React, { useMemo, useRef, useState } from "react";
import { ThreeLabCanvas } from "../../framework/ThreeLabCanvas";
import { ChemistryLabShell } from "../../framework/chemistry/ChemistryLabShell";
import { createTestTube3D, createTestTubeRack3D } from "../../framework/chemistry/chemistryApparatus3D";
import { computeCobaltChlorideEquilibrium } from "../../framework/chemistry/chemistryEngines";
import type { LabObservationRow, LabCalculationBlock, LabResultCard } from "../../framework/PhysicsLabShell";

export const Exp10CobaltChlorideEquilibrium: React.FC = () => {
  const [mode, setMode] = useState<"guided" | "independent">("guided");
  const [guidedDone, setGuidedDone] = useState(false);
  const [indDone, setIndDone] = useState(false);

  const [waterMl, setWaterMl] = useState<number>(0.4);
  const [hclMl, setHclMl] = useState<number>(1.0);
  const [rows, setRows] = useState<LabObservationRow[]>([]);

  const state = computeCobaltChlorideEquilibrium(waterMl, hclMl);

  const sceneRef = useRef({ hex: state.hexColor, waterMl, hclMl });
  sceneRef.current = { hex: state.hexColor, waterMl, hclMl };

  const recordTrial = () => {
    setRows((prev) => [
      ...prev,
      {
        id: `co-${Date.now()}`,
        cells: {
          water: `${waterMl.toFixed(1)} mL`,
          hcl: `${hclMl.toFixed(1)} mL`,
          color: state.observedColor,
          species: state.dominantSpecies,
        },
      },
    ]);
  };

  const calculations: LabCalculationBlock[] = useMemo(
    () => [
      {
        title: "Complex Ion Equilibrium Shift Analysis",
        formula: "[Co(H₂O)₆]²⁺ (Pink) + 4 Cl⁻ ⇌ [CoCl₄]²⁻ (Blue) + 6 H₂O",
        substitution: `Added H₂O = ${waterMl.toFixed(1)} mL, Conc. HCl = ${hclMl.toFixed(1)} mL ⇒ Blue fraction = ${Math.round(state.blueFraction * 100)}%`,
        result: `${state.observedColor} (${state.dominantSpecies})`,
      },
    ],
    [waterMl, hclMl, state]
  );

  const results: LabResultCard[] = [
    { label: "Observed Colour", value: state.observedColor, subtext: state.dominantSpecies, tone: "emerald" },
    { label: "[CoCl₄]²⁻ Fraction", value: `${Math.round(state.blueFraction * 100)}%`, subtext: `${Math.round((1 - state.blueFraction) * 100)}% [Co(H₂O)₆]²⁺`, tone: "blue" },
  ];

  return (
    <ChemistryLabShell
      experimentNumber={10}
      code="C11-E10"
      cbseSection="D.2"
      sourcePdfRef="NCERT Class XI Chemistry Lab Manual Exp 4.2 (kelm204.pdf pp. 5–7)"
      overviewSummary="Observe the vivid reversible colour transition between octahedral pink [Co(H₂O)₆]²⁺ and tetrahedral royal-blue [CoCl₄]²⁻ as you vary water and concentrated HCl (Cl⁻) concentrations."
      aim="To study the shift in equilibrium in the reaction between [Co(H₂O)₆]²⁺ and Cl⁻ ions by changing the concentration of either ion."
      chemicals={[
        { name: "Cobalt(II) Chloride in Acetone", spec: "0.6 g CoCl₂·6H₂O dissolved in 60 mL acetone (blue stock)" },
        { name: "Concentrated HCl", spec: "Source of high [Cl⁻] to shift equilibrium forward (Blue)" },
        { name: "Distilled Water", spec: "Shifts equilibrium backward to pink [Co(H₂O)₆]²⁺" },
      ]}
      apparatus={[
        { name: "5 Test Tubes (A–E) & Stand", spec: "Total volume fixed at 4.0 mL per tube (NCERT kelm204 p.6)" },
        { name: "Graduated Pipettes / Burettes", spec: "0.2 mL precision additions" },
      ]}
      theory={[
        "Hexaaquacobalt(II) [Co(H₂O)₆]²⁺ is pink (octahedral), whereas tetrachloridocobaltate(II) [CoCl₄]²⁻ is deep royal blue (tetrahedral).",
        "Adding conc. HCl supplies excess Cl⁻ ions, shifting equilibrium FORWARD toward blue [CoCl₄]²⁻. Adding distilled water increases [H₂O], shifting equilibrium BACKWARD toward pink [Co(H₂O)₆]²⁺.",
      ]}
      equations={[
        {
          title: "Cobalt(II) Aqua–Chloro Ligand Exchange Equilibrium",
          equation: "[Co(H₂O)₆]²⁺ (Pink, octahedral) + 4 Cl⁻ ⇌ [CoCl₄]²⁻ (Blue, tetrahedral) + 6 H₂O",
          conditions: "Acetone/water medium at room temperature",
          observation: "Conc. HCl turns solution deep royal blue; distilled water restores light pink.",
        },
      ]}
      formulae={[
        { name: "Equilibrium Expression", formula: "Kc = [CoCl₄²⁻][H₂O]⁶ / ([Co(H₂O)₆²⁺][Cl⁻]⁴)", units: "mol² L⁻²", notes: "Adding Cl⁻ shifts right; adding H₂O shifts left" },
      ]}
      procedure={[
        "Dissolve CoCl₂ in 60 mL acetone (blue solution) and distribute 3.0 mL into 5 test tubes A–E.",
        "Add increasing volumes of distilled water (0.0, 0.2, 0.4, 0.6, 0.8 mL) while adjusting acetone to keep 4.0 mL total; observe progressive blue → violet → pink shift.",
        "Next, take 1.5 mL pink aqueous CoCl₂ solution in tubes A'–E' and add increasing conc. HCl (0.5 to 2.5 mL); observe pink → violet → deep blue shift.",
      ]}
      precautions={[
        "Handle concentrated HCl carefully and keep flammable acetone away from open flames.",
        "Maintain equal total volume (4.0 mL) in comparison tubes.",
      ]}
      sourcesOfError={[
        "Adding excess water overwhelms Cl⁻ even at high HCl concentrations.",
      ]}
      vivaQuestions={[
        {
          id: "c11e10-v1",
          topic: "Complex Colours",
          question: "What are the colours and geometries of [Co(H₂O)₆]²⁺ and [CoCl₄]²⁻ respectively?",
          options: ["Blue octahedral and Pink tetrahedral", "Pink octahedral and Deep Blue tetrahedral", "Green linear and Red planar", "Both yellow"],
          correctIndex: 1,
          modelAnswer: "[Co(H₂O)₆]²⁺ is pink and octahedral; [CoCl₄]²⁻ is deep blue and tetrahedral.",
          explanation: "Different ligand field splitting (Δ_o vs Δ_t) produces the striking pink-to-blue shift.",
        },
        {
          id: "c11e10-v2",
          topic: "Equilibrium Shift",
          question: "What happens when distilled water is added to a deep blue solution of [CoCl₄]²⁻?",
          options: ["Turns darker blue", "Equilibrium shifts backward, turning the solution pink ([Co(H₂O)₆]²⁺)", "Precipitates white CoCl₂", "Evolves Cl₂ gas"],
          correctIndex: 1,
          modelAnswer: "Increasing [H₂O] (a product) drives the equilibrium backward toward pink [Co(H₂O)₆]²⁺.",
          explanation: "Direct visual confirmation of Le Chatelier's Principle.",
        },
      ]}
      learningMode={mode}
      onChangeLearningMode={setMode}
      guidedSteps={[
        { title: "Drive Toward Pink [Co(H₂O)₆]²⁺", instruction: "Increase Distilled Water to ≥ 1.6 mL (with low HCl) until the tube turns Light Pink, then record.", hint: "Set Water ≥ 1.6 mL, HCl ≤ 0.5 mL, and record.", isComplete: rows.some((r) => String(r.cells.color).includes("Pink")) },
        { title: "Drive Toward Deep Blue [CoCl₄]²⁻", instruction: "Increase Conc. HCl to ≥ 2.0 mL (with low Water) until the tube turns Deep Royal Blue, then record.", hint: "Set HCl ≥ 2.0 mL, Water ≤ 0.4 mL, and record.", isComplete: rows.some((r) => String(r.cells.color).includes("Blue")) },
      ]}
      guidedCompleted={guidedDone}
      onCompleteGuided={() => setGuidedDone(true)}
      independentChallenge={{
        prompt: "Identify the equilibrium shift outcomes for the Cobalt(II) Chloride system:",
        selectFields: [
          {
            key: "hcl_eff",
            label: "Adding Conc. HCl turns pink [Co(H₂O)₆]²⁺ into:",
            options: [
              { value: "blue", label: "Deep Blue [CoCl₄]²⁻ (Forward shift)" },
              { value: "green", label: "Green Co(OH)₂" },
              { value: "colourless", label: "Colourless solution" },
            ],
            expectedValue: "blue",
            hint: "High [Cl⁻] favours tetrahedral [CoCl₄]²⁻.",
          },
          {
            key: "h2o_eff",
            label: "Adding Distilled Water turns blue [CoCl₄]²⁻ into:",
            options: [
              { value: "pink", label: "Light Pink [Co(H₂O)₆]²⁺ (Backward shift)" },
              { value: "red", label: "Blood-red complex" },
            ],
            expectedValue: "pink",
            hint: "High [H₂O] pushes equilibrium left.",
          },
        ],
      }}
      independentPassed={indDone}
      onIndependentPassed={() => setIndDone(true)}
      liveReaction={{
        title: "Cobalt(II) Pink ↔ Blue Equilibrium",
        reactants: "[Co(H₂O)₆]²⁺ (Pink) + 4 Cl⁻",
        products: "[CoCl₄]²⁻ (Blue) + 6 H₂O",
        equation: "[Co(H₂O)₆]²⁺ + 4 Cl⁻ ⇌ [CoCl₄]²⁻ + 6 H₂O",
        conditions: `H₂O = ${waterMl.toFixed(1)} mL • Conc. HCl = ${hclMl.toFixed(1)} mL`,
        observation: `${state.observedColor} — ${state.dominantSpecies}`,
        explanation: "Reversible ligand substitution controlled cleanly by [Cl⁻] vs [H₂O].",
        accentHex: state.hexColor,
      }}
      renderVirtualLab={() => (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          <div className="lg:col-span-7">
            <ThreeLabCanvas
              badgeText="3D Cobalt(II) Equilibrium Bench (Pink ↔ Violet ↔ Blue)"
              statusPill={state.observedColor}
              initialCamera={{ azimuth: 0.2, elevation: 0.2, distance: 6.2, lookAtY: -0.7 }}
              buildScene={(_scene, root) => {
                const rack = createTestTubeRack3D(3, 0.9);
                rack.position.set(0, -2.4, 0);
                root.add(rack);

                // Left = Pink reference, Center = Active controllable tube, Right = Blue reference
                const pinkRef = createTestTube3D(0.23, 1.9, "#f472b6", 0.62);
                pinkRef.group.position.set(-0.9, -2.28, 0);
                root.add(pinkRef.group);

                const activeTube = createTestTube3D(0.25, 2.0, state.hexColor, 0.64);
                activeTube.group.position.set(0, -2.18, 0);
                root.add(activeTube.group);

                const blueRef = createTestTube3D(0.23, 1.9, "#1d4ed8", 0.62);
                blueRef.group.position.set(0.9, -2.28, 0);
                root.add(blueRef.group);

                return () => {
                  activeTube.setLiquid(0.65, sceneRef.current.hex, 0.9);
                };
              }}
            />
          </div>

          <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-4 flex flex-col justify-between gap-3">
            <div className="space-y-3">
              <div className="p-3 rounded-xl bg-pink-50 border border-pink-200 space-y-1">
                <div className="flex justify-between text-xs font-black text-pink-950">
                  <span>Distilled Water Added (Shifts Left → Pink)</span>
                  <span className="font-mono">{waterMl.toFixed(1)} mL</span>
                </div>
                <input type="range" min={0} max={2.5} step={0.1} value={waterMl} onChange={(e) => setWaterMl(parseFloat(e.target.value))} className="w-full accent-pink-600 cursor-pointer" />
              </div>

              <div className="p-3 rounded-xl bg-blue-50 border border-blue-200 space-y-1">
                <div className="flex justify-between text-xs font-black text-blue-950">
                  <span>Conc. HCl Added (Shifts Right → Blue)</span>
                  <span className="font-mono">{hclMl.toFixed(1)} mL</span>
                </div>
                <input type="range" min={0} max={2.5} step={0.1} value={hclMl} onChange={(e) => setHclMl(parseFloat(e.target.value))} className="w-full accent-blue-600 cursor-pointer" />
              </div>

              <div className="p-3 rounded-xl border border-slate-200 text-xs" style={{ backgroundColor: `${state.hexColor}22` }}>
                <div className="font-black text-slate-900">{state.observedColor}</div>
                <div className="text-slate-700 mt-0.5">{state.dominantSpecies}</div>
              </div>
            </div>

            <button
              type="button"
              onClick={recordTrial}
              className="w-full px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black cursor-pointer"
            >
              Record Equilibrium Observation
            </button>
          </div>
        </div>
      )}
      observationColumns={[
        { key: "water", label: "H₂O Added", align: "right" },
        { key: "hcl", label: "Conc. HCl Added", align: "right" },
        { key: "color", label: "Observed Colour" },
        { key: "species", label: "Dominant Complex Ion" },
      ]}
      observationRows={rows}
      onDeleteRow={(id) => setRows((prev) => prev.filter((r) => r.id !== id))}
      onClearRows={() => setRows([])}
      calculations={calculations}
      results={results}
    />
  );
};
