// experiments/chemistry12/Exp15OrganicPreparations.tsx
// CBSE 2026-27 Section G.1-G.4 | NCERT Class 12 Lab Manual Exp 10.1-10.5 (lelm110.pdf pp. 1-10)
// Preparation of Organic Compounds: Acetanilide, Dibenzalacetone, p-Nitroacetanilide, Aniline Yellow & 2-Naphthol Aniline Dye.

import React, { useMemo, useRef, useState } from "react";
import { ThreeLabCanvas } from "../../framework/ThreeLabCanvas";
import { ChemistryLabShell } from "../../framework/chemistry/ChemistryLabShell";
import { createConicalFlask3D, createBunsenBurner3D, createTripodStand3D } from "../../framework/chemistry/chemistryApparatus3D";
import type { LabObservationRow, LabCalculationBlock, LabResultCard } from "../../framework/PhysicsLabShell";

const SYNTHESES = [
  {
    id: "acetanilide",
    name: "Acetanilide (Acetylation of Aniline)",
    reactionType: "Nucleophilic Acyl Substitution (Acetylation)",
    reactants: "5 mL Aniline + 5 mL Acetic Anhydride + 5 mL Glacial Acetic Acid (+ Zn dust)",
    equation: "C₆H₅NH₂ + (CH₃CO)₂O —(Glacial CH₃COOH, reflux)→ C₆H₅NHCOCH₃ (white plates) + CH₃COOH",
    conditions: "Reflux 15 min, pour into ice-cold water, recrystallise from hot water",
    liquidHex: "#fde68a",
    productHex: "#ffffff",
    mpC: 114,
    yieldG: 5.2,
    theoG: 7.4,
    appearance: "White shiny flaky crystalline plates (MP 114°C)",
  },
  {
    id: "dibenzalacetone",
    name: "Dibenzalacetone (Claisen–Schmidt Condensation)",
    reactionType: "Crossed Aldol Condensation",
    reactants: "2.5 mL Benzaldehyde + 1.0 mL Acetone + 10% NaOH in Ethanol",
    equation: "2 C₆H₅CHO + CH₃COCH₃ —(10% NaOH, EtOH, 20–25°C)→ C₆H₅CH=CH–CO–CH=CHC₆H₅↓ + 2 H₂O",
    conditions: "Shake vigorously 30 min at 20–25°C (no heating!), filter & recrystallise from ethanol",
    liquidHex: "#fef08a",
    productHex: "#facc15",
    mpC: 112,
    yieldG: 2.3,
    theoG: 2.88,
    appearance: "Pale yellow crystalline solid (MP 112°C)",
  },
  {
    id: "pnitro",
    name: "p-Nitroacetanilide (Electrophilic Nitration)",
    reactionType: "Electrophilic Aromatic Substitution (Nitration)",
    reactants: "5 g Acetanilide + 5 mL Glacial CH₃COOH + Conc. H₂SO₄ + Conc. HNO₃ (0–5°C)",
    equation: "C₆H₅NHCOCH₃ + HNO₃ —(Conc. H₂SO₄, < 5°C)→ p-O₂N–C₆H₄–NHCOCH₃↓ + H₂O",
    conditions: "Keep strictly BELOW 5°C in ice-salt bath to avoid dinitration/oxidation!",
    liquidHex: "#fed7aa",
    productHex: "#fde047",
    mpC: 215,
    yieldG: 4.1,
    theoG: 6.6,
    appearance: "Pale yellow needles (MP 215°C)",
  },
  {
    id: "naphthol_dye",
    name: "2-Naphthol Aniline Dye (Phenyl-azo-β-naphthol)",
    reactionType: "Diazotisation & Azo Coupling",
    reactants: "Aniline + Conc. HCl + NaNO₂ (0–5°C) → Diazonium Chloride + Alkaline β-Naphthol",
    equation: "C₆H₅N₂⁺Cl⁻ + β-C₁₀H₇OH —(NaOH, 0–5°C)→ C₆H₅–N=N–C₁₀H₆OH↓ (scarlet-red dye)",
    conditions: "Ice bath strictly 0–5°C so benzenediazonium chloride does not decompose to phenol + N₂!",
    liquidHex: "#fca5a5",
    productHex: "#dc2626",
    mpC: 133,
    yieldG: 4.8,
    theoG: 6.2,
    appearance: "Brilliant scarlet-red azo dye crystals (MP 133°C)",
  },
  {
    id: "aniline_yellow",
    name: "Aniline Yellow (p-Aminoazobenzene)",
    reactionType: "Diazo Coupling / Rearrangement",
    reactants: "Benzenediazonium Chloride + Aniline in Dil. HCl (0–5°C → warm 40°C)",
    equation: "C₆H₅N₂⁺Cl⁻ + C₆H₅NH₂ —(H⁺)→ p-H₂N–C₆H₄–N=N–C₆H₅↓ (golden yellow)",
    conditions: "Ice-bath diazotisation followed by mild acidic rearrangement",
    liquidHex: "#fef08a",
    productHex: "#eab308",
    mpC: 126,
    yieldG: 3.9,
    theoG: 5.4,
    appearance: "Bright golden-yellow needle crystals (MP 126°C)",
  },
];

export const Exp15OrganicPreparations: React.FC = () => {
  const [mode, setMode] = useState<"guided" | "independent">("guided");
  const [guidedDone, setGuidedDone] = useState(false);
  const [indDone, setIndDone] = useState(false);

  const [synId, setSynId] = useState("acetanilide");
  const [phase, setPhase] = useState<"react" | "precipitate" | "recrystallise">("react");
  const [rows, setRows] = useState<LabObservationRow[]>([]);

  const syn = SYNTHESES.find((s) => s.id === synId) ?? SYNTHESES[0];
  const yieldPct = Number(((syn.yieldG / syn.theoG) * 100).toFixed(1));
  const needsIceBath = syn.id === "pnitro" || syn.id === "naphthol_dye" || syn.id === "aniline_yellow";

  const sceneRef = useRef({ phase, liquidHex: syn.liquidHex, productHex: syn.productHex, needsHeat: syn.id === "acetanilide" && phase === "react" });
  sceneRef.current = { phase, liquidHex: syn.liquidHex, productHex: syn.productHex, needsHeat: syn.id === "acetanilide" && phase === "react" };

  const recordSynthesis = () => {
    setRows((prev) => [
      ...prev,
      {
        id: `org-${Date.now()}`,
        cells: {
          compound: syn.name,
          rxn: syn.reactionType,
          mp: `${syn.mpC} °C`,
          yield: `${syn.yieldG} g (${yieldPct}%)`,
          appearance: syn.appearance,
        },
      },
    ]);
  };

  const calculations: LabCalculationBlock[] = useMemo(
    () => [
      {
        title: `Percentage Yield — ${syn.name}`,
        formula: "% Yield = (Recrystallised Dry Mass / Theoretical Yield) × 100",
        substitution: `(${syn.yieldG.toFixed(2)} g / ${syn.theoG.toFixed(2)} g) × 100`,
        result: `${yieldPct}% pure product (MP = ${syn.mpC}°C)`,
      },
    ],
    [syn, yieldPct]
  );

  const results: LabResultCard[] = [
    { label: "Synthesised Organic Product", value: syn.name.split(" (")[0], subtext: syn.appearance, tone: "emerald" },
    { label: "Yield & Melting Point", value: `${syn.yieldG} g (${yieldPct}%)`, subtext: `Sharp MP: ${syn.mpC} °C`, tone: "blue" },
  ];

  return (
    <ChemistryLabShell
      experimentNumber={15}
      code="C12-E15"
      cbseSection="G.1–G.4"
      sourcePdfRef="NCERT Class XII Chemistry Lab Manual Exp 10.1–10.5 (lelm110.pdf pp. 1–10)"
      overviewSummary="Virtually synthesise any of the prescribed CBSE Class 12 Organic Compounds — Acetanilide, Dibenzalacetone, p-Nitroacetanilide, 2-Naphthol Aniline Dye, or Aniline Yellow — with exact temperature controls (reflux vs 0–5°C ice bath), precipitation, and recrystallisation."
      aim="To prepare and recrystallise an organic compound (Acetanilide / Dibenzalacetone / p-Nitroacetanilide / 2-Naphthol Aniline Dye / Aniline Yellow) and verify its melting point and yield."
      chemicals={[
        { name: "Selected Synthesis Reactants", spec: syn.reactants },
        { name: "Ice-Cold Water & Recrystallisation Solvent", spec: "Hot water or rectified spirit (ethanol)" },
      ]}
      apparatus={[
        { name: "Round-Bottom / Conical Flask & Air Condenser", spec: "Reflux or ice-bath assembly" },
        { name: "Buchner / Suction Funnel, Filter Paper & Thermometer", spec: "For filtration, washing & MP verification" },
      ]}
      theory={[
        `${syn.name} is an example of ${syn.reactionType}. Controlling reaction temperature strictly (${syn.conditions}) prevents unwanted side products.`,
        "Pouring the reaction mixture onto crushed ice precipitates the crude organic product, which is filtered, washed free of acid/alkali, recrystallised to sharp melting point, and weighed.",
      ]}
      equations={[
        { title: syn.name, equation: syn.equation, conditions: syn.conditions, observation: syn.appearance },
      ]}
      formulae={[
        { name: "Percentage Yield", formula: "% Yield = (w_pure / w_theoretical) × 100", units: "%", notes: `Sharp MP (${syn.mpC}°C) confirms purity` },
      ]}
      procedure={[
        `Combine the exact NCERT reactants for ${syn.name}: ${syn.reactants}.`,
        `Maintain strict reaction conditions: ${syn.conditions}.`,
        "Pour onto crushed ice / filter crude solid, wash thoroughly with cold water, recrystallise from hot water/ethanol, dry, and verify MP.",
      ]}
      precautions={[
        needsIceBath
          ? "Maintain temperature strictly at 0–5°C in an ice-salt bath — warming decomposes diazonium salts (to phenol + N₂) or causes polynitration!"
          : "Use a pinch of Zn dust in acetanilide synthesis to prevent aerial oxidation of aniline.",
        "Wear gloves and handle aniline, acetic anhydride, and nitrating mixture inside a fume hood (simulated safely here).",
      ]}
      sourcesOfError={[
        "Letting temperature rise above 5°C during diazotisation or nitration dramatically lowers yield.",
      ]}
      vivaQuestions={[
        {
          id: "c12e15-v1",
          topic: "Diazotisation Temp",
          question: "Why must diazotisation of aniline (in 2-Naphthol dye synthesis) be carried out strictly at 0–5°C?",
          options: ["Aniline freezes", "Benzenediazonium chloride is unstable above 5°C and decomposes with water into phenol and N₂ gas", "β-Naphthol evaporates", "Ice acts as catalyst"],
          correctIndex: 1,
          modelAnswer: "Above 5°C, C₆H₅N₂⁺Cl⁻ hydrolyses rapidly into phenol and N₂↑ instead of coupling with β-naphthol.",
          explanation: "One of the most frequently asked CBSE Organic Preparation viva questions!",
        },
        {
          id: "c12e15-v2",
          topic: "Acetanilide Protection",
          question: "Why is aniline acetylated to acetanilide BEFORE nitration to prepare p-nitroacetanilide?",
          options: ["To make it yellow", "To reduce the strongly activating –NH₂ group's reactivity (protecting against oxidation & trisubstitution) and steer nitration predominantly to the para position", "Aniline does not react with HNO₃", "To increase solubility"],
          correctIndex: 1,
          modelAnswer: "Acetylation converts strongly activating –NH₂ into moderately activating –NHCOCH₃, preventing tarry oxidation and giving clean para-mononitration.",
          explanation: "Steric hindrance of –NHCOCH₃ blocks ortho attack, favouring para-nitroacetanilide.",
        },
      ]}
      learningMode={mode}
      onChangeLearningMode={setMode}
      guidedSteps={[
        { title: "Run Reaction & Precipitate Product", instruction: "Execute Step 1 (React) → Step 2 (Pour on Ice / Precipitate) → Step 3 (Recrystallise).", hint: "Advance to Step 3 (Recrystallise).", isComplete: phase === "recrystallise" },
        { title: "Record Recrystallised Yield", instruction: "Click 'Weigh Recrystallised Product & Record' (and try another CBSE organic synthesis too!).", hint: "Record at least 1 synthesis.", isComplete: rows.length >= 1 },
      ]}
      guidedCompleted={guidedDone}
      onCompleteGuided={() => setGuidedDone(true)}
      independentChallenge={{
        prompt: "Match the classic CBSE organic synthesis reaction to its product:",
        selectFields: [
          {
            key: "claisen",
            label: "Benzaldehyde + Acetone + 10% NaOH (Claisen–Schmidt condensation) yields:",
            options: [
              { value: "dba", label: "Dibenzalacetone (pale yellow solid)" },
              { value: "acet", label: "Acetanilide (white plates)" },
              { value: "dye", label: "2-Naphthol Aniline Dye (scarlet red)" },
            ],
            expectedValue: "dba",
            hint: "Crossed aldol condensation of 2 mol benzaldehyde + 1 mol acetone.",
          },
          {
            key: "azo",
            label: "Benzenediazonium chloride + alkaline β-Naphthol at 0–5°C yields:",
            options: [
              { value: "dye", label: "2-Naphthol Aniline Dye (scarlet-red azo dye)" },
              { value: "pnitro", label: "p-Nitroacetanilide" },
            ],
            expectedValue: "dye",
            hint: "Electrophilic azo coupling forms scarlet-red phenyl-azo-β-naphthol.",
          },
        ],
      }}
      independentPassed={indDone}
      onIndependentPassed={() => setIndDone(true)}
      liveReaction={{
        title: syn.name,
        reactants: syn.reactants,
        products: syn.appearance,
        equation: syn.equation,
        conditions: syn.conditions,
        observation: phase === "recrystallise" ? `Pure ${syn.appearance} recovered (${syn.yieldG} g, ${yieldPct}% yield).` : phase === "precipitate" ? "Crude solid precipitated cleanly on ice!" : "Reaction progressing under controlled thermal conditions.",
        explanation: syn.reactionType,
        accentHex: syn.productHex === "#ffffff" ? "#10b981" : syn.productHex,
      }}
      renderVirtualLab={() => (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          <div className="lg:col-span-7">
            <ThreeLabCanvas
              badgeText={`3D Organic Synthesis • ${syn.name.split(" (")[0]}`}
              statusPill={`Stage: ${phase.toUpperCase()} • MP ${syn.mpC}°C`}
              initialCamera={{ azimuth: 0.24, elevation: 0.22, distance: 6.4, lookAtY: -0.45 }}
              buildScene={(_scene, root) => {
                const tripod = createTripodStand3D(1.2);
                tripod.position.set(0, -2.4, 0);
                root.add(tripod);
                const burner = createBunsenBurner3D();
                burner.group.position.set(0, -2.4, 0);
                root.add(burner.group);
                const flask = createConicalFlask3D(0.78, 1.65, syn.liquidHex, 0.56);
                flask.group.position.set(0, -1.14, 0);
                root.add(flask.group);

                return (_dt, elapsed) => {
                  const st = sceneRef.current;
                  burner.setFlame(st.needsHeat ? 0.72 : 0, 0x38bdf8);
                  burner.animateFlame(elapsed);
                  flask.setLiquid(0.58, st.liquidHex, 0.76);
                  flask.setPrecipitate(st.phase === "react" ? 0 : st.phase === "precipitate" ? 0.6 : 0.95, st.productHex);
                };
              }}
            />
          </div>

          <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-4 flex flex-col justify-between gap-3">
            <div className="space-y-3">
              <div className="text-xs font-black text-slate-900">Choose CBSE Section G Organic Compound</div>
              <select
                value={synId}
                onChange={(e) => { setSynId(e.target.value); setPhase("react"); }}
                className="w-full px-3 py-2 rounded-xl bg-slate-100 border border-slate-200 text-xs font-bold text-slate-900 cursor-pointer"
              >
                {SYNTHESES.map((s) => (
                  <option key={s.id} value={s.id}>{s.name}</option>
                ))}
              </select>

              <div className="grid grid-cols-3 gap-1.5">
                {(["react", "precipitate", "recrystallise"] as const).map((p, i) => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => setPhase(p)}
                    className={`py-2 rounded-xl border text-xs font-black cursor-pointer ${phase === p ? "bg-emerald-600 text-white border-emerald-600" : "bg-slate-50 border-slate-200 text-slate-700"}`}
                  >
                    {i + 1}. {p === "react" ? "React" : p === "precipitate" ? "Precipitate" : "Recrystallise"}
                  </button>
                ))}
              </div>

              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs space-y-1">
                <div className="font-black text-slate-900">{syn.reactionType}</div>
                <div className="text-slate-700">{syn.conditions}</div>
                <div className="font-mono text-emerald-700 font-bold">MP: {syn.mpC}°C • Expected Yield: {syn.yieldG} g ({yieldPct}%)</div>
              </div>
            </div>

            <button
              type="button"
              disabled={phase !== "recrystallise"}
              onClick={recordSynthesis}
              className="w-full px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-40 text-white text-xs font-black cursor-pointer"
            >
              Weigh Recrystallised Product & Record
            </button>
          </div>
        </div>
      )}
      observationColumns={[
        { key: "compound", label: "Organic Compound" },
        { key: "rxn", label: "Reaction Type" },
        { key: "mp", label: "Melting Point", align: "right" },
        { key: "yield", label: "Yield", align: "right" },
        { key: "appearance", label: "Crystal Appearance" },
      ]}
      observationRows={rows}
      onDeleteRow={(id) => setRows((prev) => prev.filter((r) => r.id !== id))}
      onClearRows={() => setRows([])}
      calculations={calculations}
      results={results}
    />
  );
};
