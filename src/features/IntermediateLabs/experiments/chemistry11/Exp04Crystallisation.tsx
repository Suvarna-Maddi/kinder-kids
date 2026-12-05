// experiments/chemistry11/Exp04Crystallisation.tsx
// CBSE 2026-27 Section B.3 | NCERT Class 11 Lab Manual Exp 3.1 (kelm203.pdf p. 1)
// Crystallisation of Impure Sample of Potash Alum, Copper Sulphate, or Benzoic Acid.

import React, { useMemo, useRef, useState } from "react";
import { ThreeLabCanvas } from "../../framework/ThreeLabCanvas";
import { ChemistryLabShell } from "../../framework/chemistry/ChemistryLabShell";
import {
  createBeaker3D,
  createBunsenBurner3D,
  createTripodStand3D,
} from "../../framework/chemistry/chemistryApparatus3D";
import type { LabObservationRow, LabCalculationBlock, LabResultCard } from "../../framework/PhysicsLabShell";

const SAMPLES = [
  {
    id: "cuso4",
    name: "Impure Copper Sulphate (Blue Vitriol)",
    formula: "CuSO₄·5H₂O",
    solutionHex: "#0284c7",
    crystalHex: "#2563eb",
    crystalShape: "Deep blue triclinic transparent crystals",
    additive: "2–3 drops dilute H₂SO₄ (prevents Cu²⁺ hydrolysis)",
    yieldRatio: 0.78,
  },
  {
    id: "alum",
    name: "Impure Potash Alum",
    formula: "K₂SO₄·Al₂(SO₄)₃·24H₂O",
    solutionHex: "#e0f2fe",
    crystalHex: "#f8fafc",
    crystalShape: "Colourless transparent octahedral crystals",
    additive: "2 mL dilute H₂SO₄ (prevents Al³⁺ hydrolysis)",
    yieldRatio: 0.82,
  },
  {
    id: "benzoic",
    name: "Impure Benzoic Acid",
    formula: "C₆H₅COOH",
    solutionHex: "#f1f5f9",
    crystalHex: "#ffffff",
    crystalShape: "White glistening needle-shaped crystals",
    additive: "Hot distilled water (soluble hot, sparingly soluble cold)",
    yieldRatio: 0.74,
  },
];

type Stage = "dissolve" | "filter" | "concentrate" | "cool_crystallise";

export const Exp04Crystallisation: React.FC = () => {
  const [mode, setMode] = useState<"guided" | "independent">("guided");
  const [guidedDone, setGuidedDone] = useState(false);
  const [indDone, setIndDone] = useState(false);

  const [sampleId, setSampleId] = useState("cuso4");
  const [impureMassG, setImpureMassG] = useState<number>(10.0);
  const [stage, setStage] = useState<Stage>("dissolve");
  const [coolingProgress, setCoolingProgress] = useState<number>(0);
  const [rows, setRows] = useState<LabObservationRow[]>([]);

  const sample = SAMPLES.find((s) => s.id === sampleId) ?? SAMPLES[0];
  const pureYieldG = Number((impureMassG * sample.yieldRatio).toFixed(2));
  const yieldPct = Number(((pureYieldG / impureMassG) * 100).toFixed(1));

  const sceneRef = useRef({ stage, coolingProgress, solutionHex: sample.solutionHex, crystalHex: sample.crystalHex });
  sceneRef.current = { stage, coolingProgress, solutionHex: sample.solutionHex, crystalHex: sample.crystalHex };

  const recordYield = () => {
    setRows((prev) => [
      ...prev,
      {
        id: `cr-${Date.now()}`,
        cells: {
          sample: `${sample.name} (${sample.formula})`,
          impure: `${impureMassG.toFixed(2)} g`,
          pure: `${pureYieldG.toFixed(2)} g`,
          pct: `${yieldPct.toFixed(1)}%`,
          shape: sample.crystalShape,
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
              title: "Percentage Recovery of Pure Crystals",
              formula: "% Yield = (Mass of Dry Pure Crystals / Mass of Impure Sample) × 100",
              substitution: `(${pureYieldG.toFixed(2)} g / ${impureMassG.toFixed(2)} g) × 100`,
              result: `${yieldPct.toFixed(1)}% pure ${sample.formula} recovered`,
            },
          ],
    [rows.length, pureYieldG, impureMassG, yieldPct, sample.formula]
  );

  const results: LabResultCard[] = [
    { label: "Pure Crystal Yield", value: `${pureYieldG.toFixed(2)} g`, subtext: `${yieldPct}% recovery from ${impureMassG.toFixed(1)} g impure solid`, tone: "emerald" },
    { label: "Crystal Morphology", value: sample.formula, subtext: sample.crystalShape, tone: "blue" },
  ];

  return (
    <ChemistryLabShell
      experimentNumber={4}
      code="C11-E04"
      cbseSection="B.3"
      sourcePdfRef="NCERT Class XI Chemistry Lab Manual Exp 3.1 (kelm203.pdf pp. 1–3)"
      overviewSummary="Purify an impure crystalline sample of Copper Sulphate, Potash Alum, or Benzoic Acid via hot dissolution, filtration of insoluble impurities, evaporation to the crystallisation point, and slow undisturbed cooling."
      aim="To purify an impure sample of Copper Sulphate (CuSO₄·5H₂O), Potash Alum, or Benzoic Acid by crystallisation."
      chemicals={[
        { name: sample.name, spec: `${impureMassG.toFixed(1)} g impure sample` },
        { name: "Distilled Water & Dil. H₂SO₄", spec: sample.additive },
      ]}
      apparatus={[
        { name: "250 mL Beaker & Porcelain China Dish", spec: "For hot dissolution & evaporation" },
        { name: "Glass Funnel, Filter Paper & Glass Rod", spec: "For filtering insoluble impurities & checking crystallisation point" },
        { name: "Tripod Stand, Wire Gauze & Bunsen Burner", spec: "For heating to saturation" },
      ]}
      theory={[
        "Crystallisation separates a pure solid from both insoluble and soluble impurities based on differences in solubility with temperature.",
        "Dissolving the impure compound in minimum hot solvent, filtering insoluble grit, concentrating to the crystallisation point, and cooling slowly allows pure regular crystal lattices to form while soluble impurities remain dissolved in the mother liquor.",
      ]}
      equations={[
        {
          title: "Dissolution & Slow Recrystallisation Equilibrium",
          equation: `${sample.formula} (impure) + H₂O —(heat & filter)→ Saturated Solution —(slow cool)→ ${sample.formula} (pure crystals) + Mother Liquor`,
          conditions: sample.additive,
          observation: sample.crystalShape,
        },
      ]}
      formulae={[
        { name: "Percentage Yield", formula: "% Yield = (w_pure / w_impure) × 100", units: "%", notes: "Dry crystals between filter-paper folds before weighing" },
      ]}
      procedure={[
        `Dissolve ${impureMassG.toFixed(1)} g of impure ${sample.formula} in minimum distilled water (adding ${sample.additive}) with gentle heating and stirring.`,
        "Filter the hot solution through fluted filter paper into a clean china dish to remove insoluble impurities.",
        "Heat the filtrate gently in the china dish until the crystallisation point is reached (a drop cooled on a glass rod shows tiny crystal crust).",
        "Remove from burner, cover with a watch glass, and allow undisturbed slow cooling so large well-defined crystals grow.",
        "Decant the mother liquor, wash crystals lightly with chilled water/ethanol, dry between filter paper folds, and weigh the pure yield.",
      ]}
      precautions={[
        "Do NOT evaporate the solution to dryness — stop strictly at the crystallisation point.",
        "Avoid rapid cooling in ice or disturbing the dish during crystal growth; slow cooling produces larger, purer crystals.",
        "Add 2–3 drops of dilute H₂SO₄ for CuSO₄ or Potash Alum to prevent hydrolysis.",
      ]}
      sourcesOfError={[
        "Evaporating past crystallisation point traps soluble impurities inside crust.",
        "Washing crystals with excess warm water dissolves part of the pure product.",
      ]}
      vivaQuestions={[
        {
          id: "c11e4-v1",
          topic: "Hydrolysis Prevention",
          question: "Why are 2–3 drops of dilute H₂SO₄ added while preparing Copper Sulphate or Potash Alum solution for crystallisation?",
          options: ["To colour the crystals", "To suppress hydrolysis of Cu²⁺ / Al³⁺ ions", "To lower boiling point", "To dissolve sand"],
          correctIndex: 1,
          modelAnswer: "Dilute H₂SO₄ suppresses hydrolysis of Cu²⁺ / Al³⁺ into insoluble hydroxides, keeping the solution clear.",
          explanation: "Without dilute acid, basic hydroxides precipitate and cloud the crystals.",
        },
        {
          id: "c11e4-v2",
          topic: "Crystal Size",
          question: "Why should the saturated solution be cooled slowly and undisturbed?",
          options: ["To save gas", "Slow cooling promotes orderly crystal lattice growth yielding large, pure crystals", "Fast cooling melts crystals", "To evaporate all water"],
          correctIndex: 1,
          modelAnswer: "Slow cooling lets ions arrange orderly onto growing crystal faces without trapping impurities.",
          explanation: "Rapid cooling creates tiny impure micro-crystals.",
        },
        {
          id: "c11e4-v3",
          topic: "Crystallisation Point",
          question: "How do you test whether the heated filtrate has reached the crystallisation point?",
          options: ["Wait until dry powder remains", "Dip a glass rod, blow on the drop, and observe formation of a tiny crystal crust", "Measure pH = 7", "Add NaOH"],
          correctIndex: 1,
          modelAnswer: "Cooling a drop on a glass rod immediately forms a solid crust at the crystallisation point.",
          explanation: "Stopping at the crystallisation point maximizes pure yield while leaving soluble impurities in mother liquor.",
        },
      ]}
      learningMode={mode}
      onChangeLearningMode={setMode}
      guidedSteps={[
        { title: "Dissolve & Filter Hot Solution", instruction: "Perform Step 1 (Dissolve) and Step 2 (Filter insoluble impurities).", hint: "Click '2. Filter Hot Solution'.", isComplete: stage !== "dissolve" },
        { title: "Evaporate to Crystallisation Point", instruction: "Click '3. Concentrate to Crystallisation Point' to evaporate excess water gently.", hint: "Advance to Concentrate or Cool stage.", isComplete: stage === "concentrate" || stage === "cool_crystallise" },
        { title: "Cool Slowly & Record Yield", instruction: "Switch to '4. Slow Cooling', slide cooling progress to 100%, and record the pure crystal mass.", hint: "Complete slow cooling and click Record.", isComplete: rows.length >= 1 },
      ]}
      guidedCompleted={guidedDone}
      onCompleteGuided={() => setGuidedDone(true)}
      independentChallenge={{
        prompt: `You started with ${impureMassG.toFixed(1)} g of impure ${sample.formula} and recovered ${pureYieldG.toFixed(2)} g of dry pure crystals. Calculate the percentage recovery yield.`,
        numericFields: [
          { key: "yield", label: "Percentage Crystal Yield", unit: "%", expected: yieldPct, tolerance: 0.8, hint: "(Pure mass / Impure mass) × 100" },
        ],
      }}
      independentPassed={indDone}
      onIndependentPassed={() => setIndDone(true)}
      liveReaction={{
        title: `Crystallisation — Stage: ${stage.replace("_", " ").toUpperCase()}`,
        reactants: `${impureMassG.toFixed(1)} g impure ${sample.formula} + H₂O`,
        products: `${pureYieldG.toFixed(2)} g pure ${sample.formula} crystals`,
        equation: `${sample.formula} (impure) → ${sample.formula} (pure crystals) + soluble impurities in mother liquor`,
        conditions: stage === "cool_crystallise" ? `Undisturbed Slow Cooling (${coolingProgress}%)` : "Hot Saturation & Filtration",
        observation:
          stage === "cool_crystallise" && coolingProgress > 50
            ? `${sample.crystalShape} growing cleanly at bottom of vessel!`
            : `Executing ${stage.replace("_", " ")} step with ${sample.additive}.`,
        explanation: "Slow cooling of a hot saturated solution precipitates pure solute crystals while soluble impurities stay dissolved.",
        accentHex: sample.crystalHex,
      }}
      renderVirtualLab={() => (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          <div className="lg:col-span-7">
            <ThreeLabCanvas
              badgeText={`3D Crystallisation Bench • ${sample.formula}`}
              statusPill={stage === "cool_crystallise" ? `Crystal Growth: ${coolingProgress}%` : `Stage: ${stage.toUpperCase()}`}
              initialCamera={{ azimuth: 0.28, elevation: 0.24, distance: 6.4, lookAtY: -0.35 }}
              buildScene={(_scene, root) => {
                const tripod = createTripodStand3D(1.3);
                tripod.position.set(0, -2.4, 0);
                root.add(tripod);

                const burner = createBunsenBurner3D();
                burner.group.position.set(0, -2.4, 0);
                root.add(burner.group);

                const dish = createBeaker3D(0.78, 1.0, sample.solutionHex, 0.72);
                dish.group.position.set(0, -1.04, 0);
                root.add(dish.group);

                return (_dt, elapsed) => {
                  const st = sceneRef.current;
                  const heating = st.stage === "dissolve" || st.stage === "concentrate";
                  burner.setFlame(heating ? 0.8 : 0, 0x38bdf8);
                  burner.animateFlame(elapsed);
                  const fill = st.stage === "concentrate" ? 0.48 : st.stage === "cool_crystallise" ? 0.45 : 0.72;
                  dish.setLiquid(fill, st.solutionHex, 0.76);
                  const crystalAmt = st.stage === "cool_crystallise" ? st.coolingProgress / 100 : 0;
                  dish.setPrecipitate(crystalAmt, st.crystalHex);
                };
              }}
            />
          </div>

          <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-4 flex flex-col justify-between gap-3">
            <div className="space-y-3">
              <select
                value={sampleId}
                onChange={(e) => {
                  setSampleId(e.target.value);
                  setStage("dissolve");
                  setCoolingProgress(0);
                }}
                className="w-full px-3 py-2 rounded-xl bg-slate-100 border border-slate-200 text-xs font-bold text-slate-900 cursor-pointer"
              >
                {SAMPLES.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name} ({s.formula})
                  </option>
                ))}
              </select>

              <label className="block text-xs font-bold text-slate-700">
                Impure Sample Mass: <span className="font-mono text-emerald-700">{impureMassG.toFixed(1)} g</span>
                <input type="range" min={5} max={20} step={0.5} value={impureMassG} onChange={(e) => setImpureMassG(parseFloat(e.target.value))} className="w-full accent-emerald-600 mt-1" />
              </label>

              <div className="grid grid-cols-2 gap-1.5">
                {(
                  [
                    { id: "dissolve", label: "1. Hot Dissolve" },
                    { id: "filter", label: "2. Hot Filter" },
                    { id: "concentrate", label: "3. Concentrate" },
                    { id: "cool_crystallise", label: "4. Slow Cool" },
                  ] as const
                ).map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => setStage(s.id)}
                    className={`py-2 px-2.5 rounded-xl border text-xs font-black cursor-pointer ${
                      stage === s.id ? "bg-emerald-600 text-white border-emerald-600" : "bg-slate-50 border-slate-200 text-slate-700"
                    }`}
                  >
                    {s.label}
                  </button>
                ))}
              </div>

              {stage === "cool_crystallise" && (
                <div className="p-3 rounded-xl bg-blue-50 border border-blue-200 space-y-1">
                  <div className="flex justify-between text-xs font-black text-blue-950">
                    <span>Slow Undisturbed Cooling</span>
                    <span className="font-mono">{coolingProgress}%</span>
                  </div>
                  <input type="range" min={0} max={100} step={5} value={coolingProgress} onChange={(e) => setCoolingProgress(parseInt(e.target.value, 10))} className="w-full accent-blue-600 cursor-pointer" />
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={recordYield}
              disabled={stage !== "cool_crystallise" || coolingProgress < 90}
              className="w-full px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-40 text-white text-xs font-black cursor-pointer"
            >
              Weigh Dry Pure Crystals & Record Yield
            </button>
          </div>
        </div>
      )}
      observationColumns={[
        { key: "sample", label: "Compound" },
        { key: "impure", label: "Impure Mass", align: "right" },
        { key: "pure", label: "Pure Crystals", align: "right" },
        { key: "pct", label: "% Yield", align: "right" },
        { key: "shape", label: "Crystal Appearance" },
      ]}
      observationRows={rows}
      onDeleteRow={(id) => setRows((prev) => prev.filter((r) => r.id !== id))}
      onClearRows={() => setRows([])}
      calculations={calculations}
      results={results}
    />
  );
};
