// experiments/chemistry12/Exp18KMnO4OxalicTitration.tsx
// CBSE 2026-27 Section J.1 | NCERT Class 12 Lab Manual Exp 6.1 (lelm106.pdf pp. 1-5)
// Determination of Concentration/Molarity of KMnO4 Solution by Titrating Against Standard Oxalic Acid
// (includes CBSE-mandatory self-weighing standard solution preparation + 50-60°C heating!).

import React, { useMemo, useState } from "react";
import { ChemistryLabShell, LiveReactionBanner } from "../../framework/chemistry/ChemistryLabShell";
import {
  InteractiveTitrationWorkbench,
  TitrationConfig,
  TitrationTrialRecord,
  buildVolumetricResults,
} from "../../framework/chemistry/InteractiveTitrationWorkbench";

const CONFIG: TitrationConfig = {
  kind: "kmno4_vs_oxalic",
  titrantName: "Potassium Permanganate",
  titrantFormula: "KMnO₄",
  titrantMolarMass: 158.03,
  titrantColorHex: "#7e22ce",
  analyteName: "Oxalic Acid Dihydrate",
  analyteFormula: "H₂C₂O₄·2H₂O",
  analyteMolarMass: 126.07,
  standardTargetMolarity: 0.05, // M/20 standard (1.576 g in 250 mL)
  standardPrepVolMl: 250,
  pipetteVolumeMl: 20.0,
  trueUnknownBuretteMolarity: 0.025, // Exact equivalence at V2 = (2 * 0.05 * 20) / (5 * 0.025) = 16.00 mL!
  a1AnalyteFactor: 2, // 2 e- lost per H2C2O4
  a2TitrantFactor: 5, // 5 e- gained per MnO4-
  meniscusRule: "Upper Meniscus (dark KMnO₄)",
  indicatorLabel: "KMnO₄ (Self-Indicator)",
  needsExternalIndicator: false,
  needsDiluteH2SO4: true,
  needsHeating55C: true,
  balancedEquation: "2 KMnO₄ + 3 H₂SO₄ + 5 H₂C₂O₄ —(50–60°C)→ K₂SO₄ + 2 MnSO₄ + 8 H₂O + 10 CO₂↑",
  reactantsLabel: "20.0 mL M/20 Oxalic Acid + dil. H₂SO₄ (55°C) + KMnO₄",
  productsLabel: "Colourless Mn²⁺ + CO₂↑ (faint permanent pink endpoint)",
  enableSelfWeighing: true,
};

export const Exp18KMnO4OxalicTitration: React.FC = () => {
  const [mode, setMode] = useState<"guided" | "independent">("guided");
  const [guidedDone, setGuidedDone] = useState(false);
  const [indDone, setIndDone] = useState(false);
  const [trials, setTrials] = useState<TitrationTrialRecord[]>([]);
  const [activeStdM, setActiveStdM] = useState<number>(CONFIG.standardTargetMolarity);
  const [liveReaction, setLiveReaction] = useState<LiveReactionBanner | null>(null);

  const summary = useMemo(() => buildVolumetricResults(CONFIG, trials, activeStdM), [trials, activeStdM]);

  return (
    <ChemistryLabShell
      experimentNumber={18}
      code="C12-E18"
      cbseSection="J.1"
      sourcePdfRef="NCERT Class XII Chemistry Lab Manual Exp 6.1 (lelm106.pdf pp. 1–5) • CBSE 2026–27 Section J.1"
      overviewSummary="Prepare a 250 mL standard M/20 Oxalic Acid solution by self-weighing (CBSE requirement), acidify with dilute H₂SO₄, heat gently to 50–60°C, and titrate against dark purple KMnO₄ reading the UPPER meniscus to determine KMnO₄ molarity and strength (g/L)."
      aim="To prepare 250 mL of M/20 (0.05 M) standard oxalic acid solution by weighing and use it to determine the molarity and strength (g L⁻¹) of a given potassium permanganate (KMnO₄) solution."
      chemicals={[
        { name: "Crystalline Oxalic Acid (H₂C₂O₄·2H₂O)", spec: "1.576 g weighed for 250 mL of M/20 (0.05 M) standard" },
        { name: "Given KMnO₄ Solution (Unknown)", spec: "Dark purple oxidising titrant (M = 158.03 g/mol) — Self-indicator" },
        { name: "Dilute H₂SO₄ (1.0 M)", spec: "1 test tube (~15 mL) per flask — prevents brown MnO₂ turbidity" },
      ]}
      apparatus={[
        { name: "50 mL Burette & Clamp Stand", spec: "Read UPPER meniscus for opaque dark purple KMnO₄" },
        { name: "250 mL Volumetric Flask, Electronic Balance & 20 mL Pipette", spec: "Self-weighing primary standard prep" },
        { name: "Conical Flask, Tripod Stand, Wire Gauze & Bunsen Burner", spec: "For warming flask strictly to 50–60°C" },
      ]}
      theory={[
        "In acidic medium (dil. H₂SO₄), MnO₄⁻ (5e⁻ acceptor) oxidises C₂O₄²⁻ (2e⁻ donor) to CO₂ while reducing to colourless Mn²⁺: 2 MnO₄⁻ + 5 C₂O₄²⁻ + 16 H⁺ → 2 Mn²⁺ + 10 CO₂ + 8 H₂O.",
        "The reaction is slow at room temperature and autocatalysed by Mn²⁺; warming the flask to 50–60°C supplies activation energy without decomposing oxalic acid (never boil >70°C!). KMnO₄ acts as a self-indicator.",
      ]}
      equations={[
        { title: "Balanced Ionic Redox Equation", equation: "2 MnO₄⁻ + 5 C₂O₄²⁻ + 16 H⁺ —(50–60°C)→ 2 Mn²⁺ (colourless) + 10 CO₂↑ + 8 H₂O", conditions: "Dil. H₂SO₄ + 50–60°C warming, Mn²⁺ autocatalyst", observation: "Purple KMnO₄ decolorises until 1 excess drop leaves a permanent pale pink tinge." },
      ]}
      formulae={[
        { name: "Redox Molarity Equation", formula: "2 · M(Oxalic) · V(Oxalic) = 5 · M(KMnO₄) · V(KMnO₄)", units: "mol L⁻¹", notes: "a₁=2 (oxalic), a₂=5 (KMnO₄)" },
        { name: "Strength of KMnO₄", formula: "Strength = M(KMnO₄) × 158.03", units: "g L⁻¹", notes: "Molar mass of KMnO₄ = 158.03 g/mol" },
      ]}
      procedure={[
        "Part A: Weigh 1.576 g of H₂C₂O₄·2H₂O accurately on the electronic balance and dissolve to 250.0 mL in a volumetric flask (0.05 M standard).",
        "Part B: Fill the burette with KMnO₄ and note the initial UPPER meniscus reading.",
        "Pipette 20.0 mL of M/20 oxalic acid into a conical flask, add 1 test tube (~15 mL) of dilute H₂SO₄, and warm gently to 50–60°C.",
        "Titrate slowly against KMnO₄ swirling continuously until a permanent faint light-pink tinge persists for 30 seconds; repeat for concordant titres.",
      ]}
      precautions={[
        "Always read the UPPER meniscus of dark purple KMnO₄.",
        "Use strictly dilute H₂SO₄ — NEVER HCl (reacts with KMnO₄ liberating Cl₂ gas) or HNO₃ (an oxidising agent itself).",
        "Keep oxalic acid temperature strictly between 50°C and 60°C (do NOT boil above 70°C!).",
      ]}
      sourcesOfError={[
        "Insufficient dil. H₂SO₄ produces brown MnO₂ turbidity instead of colourless Mn²⁺.",
        "Titrating cold solution gives a premature false purple colour.",
      ]}
      vivaQuestions={[
        {
          id: "c12e18-v1",
          topic: "Heating Requirement",
          question: "Why is oxalic acid heated to 50–60°C before titrating with KMnO₄ (whereas Mohr's salt is NOT heated)?",
          options: ["Oxalic acid is insoluble cold", "Reaction between MnO₄⁻ and C₂O₄²⁻ is slow at room temperature (high activation energy) and needs 50–60°C until Mn²⁺ autocatalyst forms", "To evaporate water", "To decompose KMnO₄"],
          correctIndex: 1,
          modelAnswer: "MnO₄⁻ vs C₂O₄²⁻ is kinetically sluggish at 25°C; warming to 50–60°C initiates rapid reaction (and heating >70°C decomposes oxalic acid).",
          explanation: "Mohr's salt (Fe²⁺) reacts instantaneously at 25°C and heating would air-oxidise Fe²⁺ to Fe³⁺!",
        },
        {
          id: "c12e18-v2",
          topic: "Acid Choice",
          question: "Why cannot dilute HCl or HNO₃ be used instead of dilute H₂SO₄ in KMnO₄ titrations?",
          options: ["H₂SO₄ is purple", "HCl is oxidised by KMnO₄ to Cl₂ gas (consuming extra KMnO₄), and HNO₃ is itself an oxidising agent", "HCl precipitates MnCl₂", "HNO₃ does not furnish H⁺"],
          correctIndex: 1,
          modelAnswer: "2 KMnO₄ + 16 HCl → 2 KCl + 2 MnCl₂ + 5 Cl₂↑ + 8 H₂O inflates the KMnO₄ titre; HNO₃ oxidises the reducing agent itself.",
          explanation: "Dilute H₂SO₄ is non-oxidising and inert toward KMnO₄.",
        },
      ]}
      learningMode={mode}
      onChangeLearningMode={setMode}
      guidedSteps={[
        { title: "Weigh & Prepare 0.05 M Standard Oxalic Acid", instruction: "Weigh 1.576 g of H₂C₂O₄·2H₂O in Part A and click 'Dissolve & Make Up to 250 mL'.", hint: "Click Dissolve & Make Up in Part A.", isComplete: activeStdM > 0 },
        { title: "Add Dil. H₂SO₄ & Warm Flask to 50–60°C", instruction: "Add dilute H₂SO₄, set Flask Temperature to 55–60°C, and titrate dropwise near 16.0 mL until pale pink endpoint.", hint: "Reach pale pink endpoint and record.", isComplete: trials.some((t) => t.status.includes("End Point")) },
        { title: "Obtain Concordant Endpoint Titres", instruction: "Repeat on a fresh flask to obtain at least 2 concordant endpoint readings.", hint: "Record ≥ 2 endpoint trials.", isComplete: trials.filter((t) => t.status.includes("End Point")).length >= 2 },
      ]}
      guidedCompleted={guidedDone}
      onCompleteGuided={() => setGuidedDone(true)}
      independentChallenge={{
        prompt: "Using 20.0 mL of 0.05 M oxalic acid (V₁) and your concordant KMnO₄ volume (V₂), calculate the Molarity (M₂) and Strength (g/L) of the given KMnO₄ solution.",
        numericFields: [
          { key: "m2", label: "Molarity of KMnO₄ (M₂)", unit: "M", expected: 0.025, tolerance: 0.002, hint: "M₂ = (2 × 0.05 × 20.0) / (5 × V₂)" },
          { key: "str", label: "Strength of KMnO₄ (M₂ × 158.03)", unit: "g/L", expected: 3.951, tolerance: 0.3, hint: "Strength = M₂ × 158.03 g/mol" },
        ],
      }}
      independentPassed={indDone}
      onIndependentPassed={() => setIndDone(true)}
      liveReaction={liveReaction}
      renderVirtualLab={() => (
        <InteractiveTitrationWorkbench
          config={CONFIG}
          trials={trials}
          onRecordTrial={(t) => setTrials((prev) => [...prev, t])}
          onLiveReactionChange={setLiveReaction}
          onWeighedStandard={(actualM) => setActiveStdM(actualM)}
        />
      )}
      observationColumns={[
        { key: "pipetteVol", label: "Vol. Oxalic (V₁)", align: "right" },
        { key: "initial", label: "Initial (Upper)", align: "right" },
        { key: "final", label: "Final (Upper)", align: "right" },
        { key: "titre", label: "Vol. KMnO₄ (V₂)", align: "right" },
        { key: "status", label: "Endpoint Status" },
      ]}
      observationRows={summary.rows}
      onDeleteRow={(id) => setTrials((prev) => prev.filter((t) => t.id !== id))}
      onClearRows={() => setTrials([])}
      calculations={summary.calculations}
      results={summary.results}
    />
  );
};
