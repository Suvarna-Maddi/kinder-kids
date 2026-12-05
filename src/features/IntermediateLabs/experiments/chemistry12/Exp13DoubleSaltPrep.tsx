// experiments/chemistry12/Exp13DoubleSaltPrep.tsx
// CBSE 2026-27 Section F.1 | NCERT Class 12 Lab Manual Exp 9.1 (lelm109.pdf pp. 1-2)
// Preparation of Double Salt of Ferrous Ammonium Sulphate (Mohr's Salt) or Potash Alum.

import React, { useMemo, useRef, useState } from "react";
import { ThreeLabCanvas } from "../../framework/ThreeLabCanvas";
import { ChemistryLabShell } from "../../framework/chemistry/ChemistryLabShell";
import { createBeaker3D, createBunsenBurner3D, createTripodStand3D } from "../../framework/chemistry/chemistryApparatus3D";
import type { LabObservationRow, LabCalculationBlock, LabResultCard } from "../../framework/PhysicsLabShell";

const DOUBLE_SALTS = [
  {
    id: "mohr",
    name: "Ferrous Ammonium Sulphate (Mohr's Salt)",
    formula: "FeSO₄·(NH₄)₂SO₄·6H₂O",
    reactants: "7.0 g FeSO₄·7H₂O (0.025 mol) + 3.3 g (NH₄)₂SO₄ (0.025 mol) + 2 mL dil. H₂SO₄",
    theoreticalYieldG: 9.85,
    actualYieldG: 8.4,
    solHex: "#bbf7d0",
    crystalHex: "#86efac",
    shape: "Pale light-green monoclinic transparent crystals",
    equation: "FeSO₄·7H₂O + (NH₄)₂SO₄ —(dil. H₂SO₄, H₂O)→ FeSO₄·(NH₄)₂SO₄·6H₂O (pale green) + H₂O",
  },
  {
    id: "alum",
    name: "Potash Alum",
    formula: "K₂SO₄·Al₂(SO₄)₃·24H₂O",
    reactants: "2.5 g K₂SO₄ + 10.0 g Al₂(SO₄)₃·18H₂O + 2 mL dil. H₂SO₄",
    theoreticalYieldG: 13.6,
    actualYieldG: 11.4,
    solHex: "#e0f2fe",
    crystalHex: "#f8fafc",
    shape: "Colourless transparent octahedral crystals",
    equation: "K₂SO₄ + Al₂(SO₄)₃·18H₂O + 6 H₂O —(dil. H₂SO₄)→ K₂SO₄·Al₂(SO₄)₃·24H₂O (colourless octahedral)",
  },
];

export const Exp13DoubleSaltPrep: React.FC = () => {
  const [mode, setMode] = useState<"guided" | "independent">("guided");
  const [guidedDone, setGuidedDone] = useState(false);
  const [indDone, setIndDone] = useState(false);

  const [saltId, setSaltId] = useState("mohr");
  const [acidAdded, setAcidAdded] = useState(false);
  const [stage, setStage] = useState<"mix" | "concentrate" | "cool">("mix");
  const [coolPct, setCoolPct] = useState(0);
  const [rows, setRows] = useState<LabObservationRow[]>([]);

  const salt = DOUBLE_SALTS.find((s) => s.id === saltId) ?? DOUBLE_SALTS[0];
  const yieldPct = Number(((salt.actualYieldG / salt.theoreticalYieldG) * 100).toFixed(1));
  const hydrolysed = !acidAdded && stage !== "mix";

  const sceneRef = useRef({ stage, coolPct, solHex: salt.solHex, crystalHex: salt.crystalHex, hydrolysed });
  sceneRef.current = { stage, coolPct, solHex: salt.solHex, crystalHex: salt.crystalHex, hydrolysed };

  const recordPrep = () => {
    setRows((prev) => [
      ...prev,
      {
        id: `ds-${Date.now()}`,
        cells: {
          salt: salt.name,
          formula: salt.formula,
          theo: `${salt.theoreticalYieldG.toFixed(2)} g`,
          actual: `${salt.actualYieldG.toFixed(2)} g`,
          pct: `${yieldPct}%`,
          shape: salt.shape,
        },
      },
    ]);
  };

  const calculations: LabCalculationBlock[] = useMemo(
    () => [
      {
        title: `Stoichiometric % Yield — ${salt.name}`,
        formula: "% Yield = (Actual Dry Crystal Mass / Theoretical Stoichiometric Mass) × 100",
        substitution: `(${salt.actualYieldG.toFixed(2)} g / ${salt.theoreticalYieldG.toFixed(2)} g) × 100`,
        result: `${yieldPct}% pure ${salt.formula} obtained`,
      },
    ],
    [salt, yieldPct]
  );

  const results: LabResultCard[] = [
    { label: "Prepared Double Salt", value: salt.formula, subtext: salt.shape, tone: "emerald" },
    { label: "Crystal Yield", value: `${salt.actualYieldG.toFixed(2)} g (${yieldPct}%)`, subtext: `Theoretical: ${salt.theoreticalYieldG.toFixed(2)} g`, tone: "blue" },
  ];

  return (
    <ChemistryLabShell
      experimentNumber={13}
      code="C12-E13"
      cbseSection="F.1"
      sourcePdfRef="NCERT Class XII Chemistry Lab Manual Exp 9.1 (lelm109.pdf pp. 1–2)"
      overviewSummary="Synthesise equimolar double salts — Ferrous Ammonium Sulphate (Mohr's Salt) or Potash Alum — observing why dilute H₂SO₄ is essential to prevent hydrolysis of Fe²⁺/Al³⁺ ions, followed by concentration and undisturbed slow crystallisation."
      aim="To prepare pure crystals of a double salt: (a) Ferrous Ammonium Sulphate (Mohr's Salt) or (b) Potash Alum."
      chemicals={[
        { name: salt.name + " Reactants", spec: salt.reactants },
        { name: "Dilute H₂SO₄ & Distilled Water", spec: "2–3 mL dil. H₂SO₄ suppresses cation hydrolysis" },
      ]}
      apparatus={[
        { name: "250 mL Beaker, Porcelain China Dish & Funnel", spec: "For hot equimolar dissolution & filtration" },
        { name: "Tripod Stand, Wire Gauze & Bunsen Burner", spec: "Gentle concentration to crystallisation point" },
      ]}
      theory={[
        "Double salts form when equimolar aqueous solutions of two simple salts crystallise together in a fixed stoichiometric ratio (e.g. FeSO₄·(NH₄)₂SO₄·6H₂O, M = 392 g/mol; K₂SO₄·Al₂(SO₄)₃·24H₂O, M = 948 g/mol).",
        "Unlike coordination complexes, double salts dissociate completely into all their constituent simple ions in aqueous solution.",
      ]}
      equations={[
        { title: `${salt.name} Formation`, equation: salt.equation, conditions: "Equimolar aqueous mix + 2 mL dil. H₂SO₄ + slow cooling", observation: salt.shape },
      ]}
      formulae={[
        { name: "Yield Formula", formula: "% Yield = (w_actual / w_theoretical) × 100", units: "%", notes: "Equimolar stoichiometry" },
      ]}
      procedure={[
        `Weigh equimolar masses (${salt.reactants}) accurately.`,
        "Add 2–3 mL of dilute H₂SO₄ to prevent hydrolysis of Fe²⁺ (or Al³⁺) before dissolving in minimum hot distilled water.",
        "Filter hot to remove insoluble grit into a clean china dish, and concentrate gently to the crystallisation point (do NOT boil vigorously or Fe²⁺ oxidises to Fe³⁺!).",
        "Cover and cool slowly undisturbed, decant mother liquor, wash lightly with chilled ethanol/water, dry between filter paper folds, and weigh.",
      ]}
      precautions={[
        "Always add dilute H₂SO₄ while dissolving FeSO₄ or Al₂(SO₄)₃ to prevent hydrolysis.",
        "Avoid prolonged vigorous boiling of Mohr's salt solution to prevent aerial oxidation of Fe²⁺ → Fe³⁺.",
      ]}
      sourcesOfError={[
        "Omitting dilute H₂SO₄ yields brown turbid Fe(OH)₂/Fe(OH)₃ or milky Al(OH)₃.",
      ]}
      vivaQuestions={[
        {
          id: "c12e13-v1",
          topic: "Double Salt vs Complex",
          question: "How does a double salt like Mohr's salt differ from a coordination complex like K₃[Fe(C₂O₄)₃] in water?",
          options: ["Double salts are insoluble", "Double salts dissociate completely into all individual simple ions (Fe²⁺, NH₄⁺, SO₄²⁻), whereas complex ions retain their coordination identity", "Complex salts have no water", "Double salts are always red"],
          correctIndex: 1,
          modelAnswer: "Mohr's salt tests positive for Fe²⁺, NH₄⁺, and SO₄²⁻ in solution; coordination complexes do not release simple metal ions.",
          explanation: "Key NCERT Unit 9 conceptual distinction!",
        },
      ]}
      learningMode={mode}
      onChangeLearningMode={setMode}
      guidedSteps={[
        { title: "Add Dilute H₂SO₄ First", instruction: "Click 'Add 2 mL Dilute H₂SO₄' before concentrating to prevent brown/white hydrolysis turbidity.", hint: "Add dilute H₂SO₄.", isComplete: acidAdded },
        { title: "Concentrate & Cool Slowly to 100%", instruction: "Advance through Concentrate → Slow Cooling (100%) and record the pure double salt crystal yield.", hint: "Complete slow cooling and record.", isComplete: rows.length >= 1 },
      ]}
      guidedCompleted={guidedDone}
      onCompleteGuided={() => setGuidedDone(true)}
      independentChallenge={{
        prompt: `You obtained ${salt.actualYieldG.toFixed(2)} g of pure ${salt.formula} out of a theoretical equimolar yield of ${salt.theoreticalYieldG.toFixed(2)} g. Calculate the percentage yield.`,
        numericFields: [
          { key: "y", label: "Percentage Yield", unit: "%", expected: yieldPct, tolerance: 1.0, hint: "(Actual / Theoretical) × 100" },
        ],
      }}
      independentPassed={indDone}
      onIndependentPassed={() => setIndDone(true)}
      liveReaction={{
        title: `Double Salt Synthesis: ${salt.name}`,
        reactants: salt.reactants,
        products: hydrolysed ? "TURBID HYDROLYSIS! Add Dilute H₂SO₄!" : salt.formula,
        equation: salt.equation,
        conditions: `Dil. H₂SO₄: ${acidAdded ? "Added ✓" : "MISSING!"} • Stage: ${stage.toUpperCase()}`,
        observation: hydrolysed ? "WARNING: Without dil. H₂SO₄, solution turns turbid from metal hydroxide hydrolysis!" : stage === "cool" && coolPct > 60 ? `${salt.shape} crystallising cleanly!` : "Equimolar clear solution preparing for crystallisation.",
        explanation: "Acidification prevents hydrolysis; slow cooling grows large pure double-salt crystals.",
        accentHex: hydrolysed ? "#92400e" : salt.crystalHex,
      }}
      renderVirtualLab={() => (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          <div className="lg:col-span-7">
            <ThreeLabCanvas
              badgeText={`3D Double Salt Prep • ${salt.formula}`}
              statusPill={hydrolysed ? "HYDROLYSIS WARNING!" : stage === "cool" ? `Cooling: ${coolPct}%` : `Stage: ${stage.toUpperCase()}`}
              initialCamera={{ azimuth: 0.25, elevation: 0.24, distance: 6.4, lookAtY: -0.35 }}
              buildScene={(_scene, root) => {
                const tripod = createTripodStand3D(1.3);
                tripod.position.set(0, -2.4, 0);
                root.add(tripod);
                const burner = createBunsenBurner3D();
                burner.group.position.set(0, -2.4, 0);
                root.add(burner.group);
                const dish = createBeaker3D(0.8, 1.05, salt.solHex, 0.72);
                dish.group.position.set(0, -1.04, 0);
                root.add(dish.group);

                return (_dt, elapsed) => {
                  const st = sceneRef.current;
                  burner.setFlame(st.stage === "concentrate" ? 0.75 : 0, 0x38bdf8);
                  burner.animateFlame(elapsed);
                  dish.setLiquid(st.stage === "mix" ? 0.72 : 0.48, st.hydrolysed ? "#92400e" : st.solHex, st.hydrolysed ? 0.92 : 0.78);
                  dish.setPrecipitate(st.stage === "cool" && !st.hydrolysed ? st.coolPct / 100 : 0, st.crystalHex);
                };
              }}
            />
          </div>

          <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-4 flex flex-col justify-between gap-3">
            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-2">
                {DOUBLE_SALTS.map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => { setSaltId(s.id); setStage("mix"); setCoolPct(0); setAcidAdded(false); }}
                    className={`py-2 px-2 rounded-xl border text-xs font-black cursor-pointer ${saltId === s.id ? "bg-emerald-600 text-white border-emerald-600" : "bg-slate-50 border-slate-200 text-slate-700"}`}
                  >
                    {s.id === "mohr" ? "Mohr's Salt" : "Potash Alum"}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={() => setAcidAdded(true)}
                className={`w-full py-2 rounded-xl border text-xs font-black cursor-pointer ${acidAdded ? "bg-emerald-50 border-emerald-300 text-emerald-800" : "bg-amber-50 border-amber-300 text-amber-950"}`}
              >
                {acidAdded ? "1. Dilute H₂SO₄ Added (Hydrolysis Prevented) ✓" : "1. Add 2 mL Dilute H₂SO₄ (Prevents Hydrolysis)"}
              </button>

              <div className="grid grid-cols-3 gap-1.5">
                {(["mix", "concentrate", "cool"] as const).map((st, idx) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setStage(st)}
                    className={`py-2 rounded-xl border text-xs font-black cursor-pointer ${stage === st ? "bg-slate-900 text-white" : "bg-slate-50 border-slate-200 text-slate-700"}`}
                  >
                    {idx + 2}. {st === "mix" ? "Dissolve" : st === "concentrate" ? "Concentrate" : "Slow Cool"}
                  </button>
                ))}
              </div>

              {stage === "cool" && (
                <label className="block text-xs font-bold text-slate-700">
                  Undisturbed Cooling & Crystal Growth: <span className="font-mono text-emerald-700">{coolPct}%</span>
                  <input type="range" min={0} max={100} step={5} value={coolPct} onChange={(e) => setCoolPct(parseInt(e.target.value, 10))} className="w-full accent-emerald-600 mt-1" />
                </label>
              )}
            </div>

            <button
              type="button"
              disabled={!acidAdded || stage !== "cool" || coolPct < 90}
              onClick={recordPrep}
              className="w-full px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-40 text-white text-xs font-black cursor-pointer"
            >
              Dry & Weigh Double Salt Yield ({salt.actualYieldG} g)
            </button>
          </div>
        </div>
      )}
      observationColumns={[
        { key: "salt", label: "Double Salt" },
        { key: "formula", label: "Formula" },
        { key: "theo", label: "Theoretical", align: "right" },
        { key: "actual", label: "Actual Yield", align: "right" },
        { key: "pct", label: "% Yield", align: "right" },
        { key: "shape", label: "Crystals" },
      ]}
      observationRows={rows}
      onDeleteRow={(id) => setRows((prev) => prev.filter((r) => r.id !== id))}
      onClearRows={() => setRows([])}
      calculations={calculations}
      results={results}
    />
  );
};
