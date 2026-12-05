// experiments/chemistry12/Exp19KMnO4MohrTitration.tsx
// CBSE 2026-27 Section J.2 | NCERT Class 12 Lab Manual Exp 6.2 (lelm106.pdf pp. 6-9)
// Determination of Concentration/Molarity of KMnO4 Solution by Titrating Against Standard Ferrous Ammonium Sulphate (Mohr's Salt).

import React, { useMemo, useState } from "react";
import { ChemistryLabShell, LiveReactionBanner } from "../../framework/chemistry/ChemistryLabShell";
import {
  InteractiveTitrationWorkbench,
  TitrationConfig,
  TitrationTrialRecord,
  buildVolumetricResults,
} from "../../framework/chemistry/InteractiveTitrationWorkbench";

const CONFIG: TitrationConfig = {
  kind: "kmno4_vs_mohr",
  titrantName: "Potassium Permanganate",
  titrantFormula: "KMnO₄",
  titrantMolarMass: 158.03,
  titrantColorHex: "#7e22ce",
  analyteName: "Ferrous Ammonium Sulphate (Mohr's Salt)",
  analyteFormula: "FeSO₄·(NH₄)₂SO₄·6H₂O",
  analyteMolarMass: 392.14,
  standardTargetMolarity: 0.05, // M/20 standard (4.902 g in 250 mL)
  standardPrepVolMl: 250,
  pipetteVolumeMl: 20.0,
  trueUnknownBuretteMolarity: 0.0125, // Exact equivalence at V2 = (1 * 0.05 * 20) / (5 * 0.0125) = 16.00 mL!
  a1AnalyteFactor: 1, // 1 e- lost per Fe2+
  a2TitrantFactor: 5, // 5 e- gained per MnO4-
  meniscusRule: "Upper Meniscus (dark KMnO₄)",
  indicatorLabel: "KMnO₄ (Self-Indicator)",
  needsExternalIndicator: false,
  needsDiluteH2SO4: true,
  needsHeating55C: false, // STRICTLY ROOM TEMPERATURE!
  balancedEquation: "2 KMnO₄ + 8 H₂SO₄ + 10 FeSO₄(NH₄)₂SO₄·6H₂O → K₂SO₄ + 2 MnSO₄ + 5 Fe₂(SO₄)₃ + 10 (NH₄)₂SO₄ + 68 H₂O",
  reactantsLabel: "20.0 mL M/20 Mohr's Salt + dil. H₂SO₄ (Room Temp) + KMnO₄",
  productsLabel: "Mn²⁺ + 5 Fe³⁺ (faint permanent pink self-indicator endpoint)",
  enableSelfWeighing: true,
};

export const Exp19KMnO4MohrTitration: React.FC = () => {
  const [mode, setMode] = useState<"guided" | "independent">("guided");
  const [guidedDone, setGuidedDone] = useState(false);
  const [indDone, setIndDone] = useState(false);
  const [trials, setTrials] = useState<TitrationTrialRecord[]>([]);
  const [activeStdM, setActiveStdM] = useState<number>(CONFIG.standardTargetMolarity);
  const [liveReaction, setLiveReaction] = useState<LiveReactionBanner | null>(null);

  const summary = useMemo(() => buildVolumetricResults(CONFIG, trials, activeStdM), [trials, activeStdM]);

  return (
    <ChemistryLabShell
      experimentNumber={19}
      code="C12-E19"
      cbseSection="J.2"
      sourcePdfRef="NCERT Class XII Chemistry Lab Manual Exp 6.2 (lelm106.pdf pp. 6–9) • CBSE 2026–27 Section J.2"
      overviewSummary="Prepare 250 mL of standard M/20 Ferrous Ammonium Sulphate (Mohr's Salt, 4.902 g) by self-weighing with dilute H₂SO₄, and titrate at ROOM TEMPERATURE against dark purple KMnO₄ reading the UPPER meniscus."
      aim="To prepare 250 mL of M/20 (0.05 M) standard ferrous ammonium sulphate (Mohr's salt) solution by weighing and determine the molarity and strength (g L⁻¹) of a given KMnO₄ solution."
      chemicals={[
        { name: "Crystalline Mohr's Salt (FeSO₄·(NH₄)₂SO₄·6H₂O)", spec: "4.902 g weighed for 250 mL of M/20 standard (M = 392.14 g/mol)" },
        { name: "Given KMnO₄ Solution (Unknown)", spec: "Self-indicator titrant (M = 158.03 g/mol)" },
        { name: "Dilute H₂SO₄ (1.0 M)", spec: "Added both while preparing Mohr's salt (prevents Fe²⁺ hydrolysis) & in conical flask" },
      ]}
      apparatus={[
        { name: "50 mL Burette & Retort Stand", spec: "Read UPPER meniscus for opaque KMnO₄" },
        { name: "250 mL Volumetric Flask, Electronic Balance & 20 mL Pipette", spec: "Standard solution prep & titration" },
      ]}
      theory={[
        "In dilute H₂SO₄ medium at room temperature, MnO₄⁻ oxidises Fe²⁺ instantaneously to Fe³⁺ in a 1 : 5 molar ratio: MnO₄⁻ + 5 Fe²⁺ + 8 H⁺ → Mn²⁺ + 5 Fe³⁺ + 4 H₂O.",
        "Unlike oxalic acid, Mohr's salt MUST be titrated strictly at ROOM TEMPERATURE — heating oxidises Fe²⁺ to Fe³⁺ by atmospheric oxygen and ruins the titration!",
      ]}
      equations={[
        { title: "Ionic Redox Equation (5 Fe²⁺ : 1 MnO₄⁻)", equation: "MnO₄⁻ + 5 Fe²⁺ + 8 H⁺ —(Room Temp, dil. H₂SO₄)→ Mn²⁺ + 5 Fe³⁺ + 4 H₂O", conditions: "Room temperature (DO NOT HEAT), dilute H₂SO₄ medium", observation: "KMnO₄ decolorises instantly until 1 excess drop leaves a permanent pale pink tinge." },
      ]}
      formulae={[
        { name: "Redox Molarity Equation", formula: "1 · M(Mohr) · V(Mohr) = 5 · M(KMnO₄) · V(KMnO₄)", units: "mol L⁻¹", notes: "a₁=1 (Fe²⁺ → Fe³⁺), a₂=5 (MnO₄⁻ → Mn²⁺)" },
        { name: "Strength of KMnO₄", formula: "Strength = M(KMnO₄) × 158.03", units: "g L⁻¹", notes: "Molar mass of KMnO₄ = 158.03 g/mol" },
      ]}
      procedure={[
        "Part A: Weigh 4.902 g of pale-green Mohr's salt crystals, transfer into a 250 mL volumetric flask with 5 mL dilute H₂SO₄ (prevents hydrolysis!), dissolve, and make up to 250.0 mL.",
        "Part B: Fill burette with KMnO₄ and note initial UPPER meniscus reading.",
        "Pipette 20.0 mL of M/20 Mohr's salt into a conical flask and add 1 test tube (~15 mL) of dilute H₂SO₄ (do NOT heat!).",
        "Titrate against KMnO₄ swirling continuously until a permanent faint light-pink tinge persists; repeat for two concordant readings.",
      ]}
      precautions={[
        "NEVER heat Mohr's salt solution during titration (atmospheric O₂ oxidises hot Fe²⁺ to Fe³⁺).",
        "Add a few mL of dilute H₂SO₄ while preparing the Mohr's salt standard solution to prevent Fe²⁺ hydrolysis.",
        "Always read the UPPER meniscus of dark KMnO₄.",
      ]}
      sourcesOfError={[
        "Omitting dilute H₂SO₄ causes brown MnO₂ precipitate in the flask.",
        "Reading the lower meniscus of dark KMnO₄ introduces systematic volume error.",
      ]}
      vivaQuestions={[
        {
          id: "c12e19-v1",
          topic: "Mohr's Salt vs FeSO₄",
          question: "Why is Mohr's salt preferred over plain Ferrous Sulphate (FeSO₄·7H₂O) as a primary standard?",
          options: ["Mohr's salt is purple", "Mohr's salt is non-efflorescent and resists aerial oxidation of Fe²⁺ → Fe³⁺, keeping exact stoichiometry", "FeSO₄ is insoluble", "Mohr's salt has lower molar mass"],
          correctIndex: 1,
          modelAnswer: "FeSO₄·7H₂O readily loses water (effloresces) and oxidises in air, whereas Mohr's salt is stable and air-resistant.",
          explanation: "High molar mass (392.14 g/mol) also minimizes relative weighing error!",
        },
        {
          id: "c12e19-v2",
          topic: "Room Temperature",
          question: "Why is Mohr's salt titrated at room temperature rather than heated to 60°C?",
          options: ["Heating melts glass", "Fe²⁺ reacts instantaneously with MnO₄⁻ at 25°C, and heating would oxidise Fe²⁺ to Fe³⁺ by dissolved/atmospheric O₂", "KMnO₄ boils at 60°C", "It turns blue"],
          correctIndex: 1,
          modelAnswer: "Heating accelerates aerial oxidation of Fe²⁺ to Fe³⁺, giving an erroneously low KMnO₄ titre.",
          explanation: "Always distinguish: Oxalic Acid = heat 50–60°C; Mohr's Salt = strictly room temp!",
        },
      ]}
      learningMode={mode}
      onChangeLearningMode={setMode}
      guidedSteps={[
        { title: "Weigh & Prepare M/20 Mohr's Salt (4.902 g)", instruction: "Verify 4.902 g on the balance in Part A and click 'Dissolve & Make Up to 250 mL'.", hint: "Prepare 0.05 M Mohr's salt in Part A.", isComplete: activeStdM > 0 },
        { title: "Add Dil. H₂SO₄ & Titrate at Room Temp", instruction: "Add 1 test tube dil. H₂SO₄ and titrate KMnO₄ dropwise near 16.0 mL until permanent pale pink appears, then record.", hint: "Reach endpoint and click Record.", isComplete: trials.some((t) => t.status.includes("End Point")) },
        { title: "Obtain Concordant Endpoint Titres", instruction: "Repeat on a fresh flask to collect at least 2 concordant endpoint readings.", hint: "Record ≥ 2 endpoint trials.", isComplete: trials.filter((t) => t.status.includes("End Point")).length >= 2 },
      ]}
      guidedCompleted={guidedDone}
      onCompleteGuided={() => setGuidedDone(true)}
      independentChallenge={{
        prompt: "Using 20.0 mL of 0.05 M Mohr's salt (V₁) and your concordant KMnO₄ titre (V₂), calculate the Molarity (M₂) and Strength (g/L) of the KMnO₄ solution.",
        numericFields: [
          { key: "m2", label: "Molarity of KMnO₄ (M₂)", unit: "M", expected: 0.0125, tolerance: 0.0015, hint: "M₂ = (1 × 0.05 × 20.0) / (5 × V₂)" },
          { key: "str", label: "Strength of KMnO₄ (M₂ × 158.03)", unit: "g/L", expected: 1.975, tolerance: 0.25, hint: "Strength = M₂ × 158.03 g/mol" },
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
        { key: "pipetteVol", label: "Vol. Mohr's (V₁)", align: "right" },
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
