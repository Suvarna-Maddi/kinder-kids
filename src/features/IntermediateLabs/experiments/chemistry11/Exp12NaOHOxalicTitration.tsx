// experiments/chemistry11/Exp12NaOHOxalicTitration.tsx
// CBSE 2026-27 Section E.3 | NCERT Class 11 Lab Manual Exp 6.1 (kelm206.pdf pp. 5-9)
// Determination of Strength of Given NaOH Solution by Titrating Against Standard Oxalic Acid.

import React, { useMemo, useState } from "react";
import { ChemistryLabShell, LiveReactionBanner } from "../../framework/chemistry/ChemistryLabShell";
import {
  InteractiveTitrationWorkbench,
  TitrationConfig,
  TitrationTrialRecord,
  buildVolumetricResults,
} from "../../framework/chemistry/InteractiveTitrationWorkbench";

const CONFIG: TitrationConfig = {
  kind: "naoh_vs_oxalic",
  titrantName: "Sodium Hydroxide",
  titrantFormula: "NaOH",
  titrantMolarMass: 40.0,
  titrantColorHex: "#e0f2fe",
  analyteName: "Oxalic Acid",
  analyteFormula: "H₂C₂O₄·2H₂O",
  analyteMolarMass: 126.07,
  standardTargetMolarity: 0.1,
  standardPrepVolMl: 250,
  pipetteVolumeMl: 10.0,
  trueUnknownBuretteMolarity: 0.125, // Exact equivalence at V2 = (2 * 0.1 * 10) / 0.125 = 16.00 mL!
  a1AnalyteFactor: 2,
  a2TitrantFactor: 1,
  meniscusRule: "Lower Meniscus",
  indicatorLabel: "Phenolphthalein",
  needsExternalIndicator: true,
  needsDiluteH2SO4: false,
  needsHeating55C: false,
  balancedEquation: "H₂C₂O₄(aq) + 2 NaOH(aq) → Na₂C₂O₄(aq) + 2 H₂O(l)",
  reactantsLabel: "10.0 mL 0.1 M H₂C₂O₄ + NaOH (burette)",
  productsLabel: "Sodium oxalate (Na₂C₂O₄) + 2 H₂O",
};

export const Exp12NaOHOxalicTitration: React.FC = () => {
  const [mode, setMode] = useState<"guided" | "independent">("guided");
  const [guidedDone, setGuidedDone] = useState(false);
  const [indDone, setIndDone] = useState(false);
  const [trials, setTrials] = useState<TitrationTrialRecord[]>([]);
  const [liveReaction, setLiveReaction] = useState<LiveReactionBanner | null>(null);

  const summary = useMemo(() => buildVolumetricResults(CONFIG, trials, CONFIG.standardTargetMolarity), [trials]);

  return (
    <ChemistryLabShell
      experimentNumber={12}
      code="C11-E12"
      cbseSection="E.3"
      sourcePdfRef="NCERT Class XI Chemistry Lab Manual Exp 6.1 (kelm206.pdf pp. 5–9)"
      overviewSummary="Determine the unknown molarity and strength (g/L) of a given NaOH solution by titrating it from a burette against 10.0 mL of standard 0.1 M Oxalic Acid using Phenolphthalein indicator."
      aim="To determine the molarity and strength (g L⁻¹) of a given sodium hydroxide (NaOH) solution by titrating it against a standard 0.1 M oxalic acid solution."
      chemicals={[
        { name: "Standard 0.1 M Oxalic Acid Solution", spec: "10.0 mL pipetted into conical flask" },
        { name: "Given NaOH Solution (Unknown Strength)", spec: "Filled into rinsed 50 mL burette" },
        { name: "Phenolphthalein Indicator", spec: "Colourless in acid → faint permanent pink at pH 8.3–10" },
      ]}
      apparatus={[
        { name: "50 mL Burette on Retort Stand", spec: "LC = 0.1 mL, read LOWER meniscus" },
        { name: "10 mL Pipette, Conical Flask & White Tile", spec: "Porcelain tile improves faint pink visibility" },
      ]}
      theory={[
        "Oxalic acid (weak dibasic acid) reacts with NaOH (strong base) in a 1 : 2 molar ratio: H₂C₂O₄ + 2 NaOH → Na₂C₂O₄ + 2 H₂O.",
        "Because sodium oxalate hydrolyses slightly to form a basic solution (pH ~8.5) at equivalence, Phenolphthalein (transition pH 8.2–10.0) gives a crisp colourless → faint permanent pink endpoint.",
      ]}
      equations={[
        {
          title: "Acid–Base Neutralisation",
          equation: "H₂C₂O₄(aq) + 2 NaOH(aq) → Na₂C₂O₄(aq) + 2 H₂O(l)",
          conditions: "Room temperature, Phenolphthalein indicator",
          observation: "Colourless solution turns faint permanent pink persisting for 30 seconds at endpoint.",
        },
      ]}
      formulae={[
        { name: "Stoichiometric Molarity Equation", formula: "2 · M(H₂C₂O₄) · V(H₂C₂O₄) = 1 · M(NaOH) · V(NaOH)", units: "mol L⁻¹", notes: "Basicity of oxalic acid = 2" },
        { name: "Strength of NaOH", formula: "Strength = M(NaOH) × 40.0", units: "g L⁻¹", notes: "Molar mass of NaOH = 40 g/mol" },
      ]}
      procedure={[
        "Rinse and fill the burette with given NaOH solution; remove any air bubble from the nozzle and note initial LOWER meniscus reading.",
        "Pipette 10.0 mL of standard 0.1 M oxalic acid into a clean conical flask and add 2 drops of Phenolphthalein.",
        "Add NaOH from the burette with continuous swirling, switching to 0.1 mL dropwise additions near the endpoint until a faint permanent pink colour persists.",
        "Record the final burette reading and repeat until at least two concordant readings (within ±0.1–0.2 mL) are obtained.",
      ]}
      precautions={[
        "Always rinse the burette with NaOH solution and the pipette with oxalic acid before starting (never rinse conical flask with oxalic acid!).",
        "Remove the funnel from the burette top before recording readings.",
        "Stop at the FIRST faint permanent pink — deep magenta indicates over-titration.",
      ]}
      sourcesOfError={[
        "Trapped air bubble in the burette tip escaping mid-titration.",
        "Using Methyl Orange instead of Phenolphthalein (wrong pH transition range for weak acid vs strong base).",
      ]}
      vivaQuestions={[
        {
          id: "c11e12-v1",
          topic: "Indicator Selection",
          question: "Why is Phenolphthalein used instead of Methyl Orange in NaOH vs Oxalic Acid titration?",
          options: ["Phenolphthalein is cheaper", "Equivalence pH is alkaline (~8.5), which matches Phenolphthalein's pH 8.2–10 transition", "Methyl orange reacts with glass", "Oxalic acid is strong"],
          correctIndex: 1,
          modelAnswer: "Hydrolysis of sodium oxalate makes the equivalence point alkaline (pH ~8.5), matching phenolphthalein's colour transition.",
          explanation: "Methyl orange changes at pH 3.1–4.4, which would trigger far before equivalence.",
        },
        {
          id: "c11e12-v2",
          topic: "Glassware Rinsing",
          question: "Why should the conical flask NOT be rinsed with oxalic acid before pipetting 10.0 mL into it?",
          options: ["It cracks glass", "Residual oxalic acid drops would add extra unmeasured moles of acid, inflating the titre", "It dilutes phenolphthalein", "Water ruins stoichiometry"],
          correctIndex: 1,
          modelAnswer: "Extra oxalic acid clinging to the walls increases the moles of acid beyond 10.0 mL; rinsing only with distilled water does not change the moles of acid.",
          explanation: "Moles of analyte depend only on pipetted volume, not extra distilled water.",
        },
      ]}
      learningMode={mode}
      onChangeLearningMode={setMode}
      guidedSteps={[
        { title: "Add Phenolphthalein & Titrate to Faint Pink", instruction: "Add 2 drops of Phenolphthalein, then titrate NaOH slowly (use +0.1 mL near 16.0 mL) until faint permanent pink appears and record.", hint: "Reach faint pink endpoint and click Record.", isComplete: trials.some((t) => t.status.includes("End Point")) },
        { title: "Obtain Two Concordant Readings", instruction: "Click 'Fresh Flask' and repeat the titration to obtain at least 2 concordant endpoint readings.", hint: "Record at least 2 endpoint trials.", isComplete: trials.filter((t) => t.status.includes("End Point")).length >= 2 },
      ]}
      guidedCompleted={guidedDone}
      onCompleteGuided={() => setGuidedDone(true)}
      independentChallenge={{
        prompt: "Using your concordant burette volume V₂ against 10.0 mL of 0.1 M oxalic acid, calculate the Molarity (M₂) and Strength (g/L) of the given NaOH solution.",
        numericFields: [
          { key: "m2", label: "Molarity of NaOH (M₂)", unit: "M", expected: 0.125, tolerance: 0.008, hint: "M₂ = (2 × 0.1 × 10.0) / V₂" },
          { key: "str", label: "Strength of NaOH (M₂ × 40)", unit: "g/L", expected: 5.0, tolerance: 0.35, hint: "Strength = Molarity × 40.0 g/mol" },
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
        />
      )}
      observationColumns={[
        { key: "pipetteVol", label: "Vol. Oxalic Acid (V₁)", align: "right" },
        { key: "initial", label: "Initial Burette", align: "right" },
        { key: "final", label: "Final Burette", align: "right" },
        { key: "titre", label: "Volume NaOH (V₂)", align: "right" },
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
