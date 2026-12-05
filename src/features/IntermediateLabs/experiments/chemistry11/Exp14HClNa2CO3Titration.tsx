// experiments/chemistry11/Exp14HClNa2CO3Titration.tsx
// CBSE 2026-27 Section E.5 | NCERT Class 11 Lab Manual Exp 6.3 (kelm206.pdf pp. 11-14)
// Determination of Strength of Given Dilute HCl Solution by Titrating Against Standard Sodium Carbonate.

import React, { useMemo, useState } from "react";
import { ChemistryLabShell, LiveReactionBanner } from "../../framework/chemistry/ChemistryLabShell";
import {
  InteractiveTitrationWorkbench,
  TitrationConfig,
  TitrationTrialRecord,
  buildVolumetricResults,
} from "../../framework/chemistry/InteractiveTitrationWorkbench";

const CONFIG: TitrationConfig = {
  kind: "hcl_vs_na2co3",
  titrantName: "Hydrochloric Acid",
  titrantFormula: "HCl",
  titrantMolarMass: 36.46,
  titrantColorHex: "#e0f2fe",
  analyteName: "Sodium Carbonate",
  analyteFormula: "Na₂CO₃",
  analyteMolarMass: 106.0,
  standardTargetMolarity: 0.1,
  standardPrepVolMl: 250,
  pipetteVolumeMl: 10.0,
  trueUnknownBuretteMolarity: 0.12, // Exact equivalence at V2 = (2 * 0.1 * 10) / 0.12 = 16.67 mL (~16.7 mL)
  a1AnalyteFactor: 2,
  a2TitrantFactor: 1,
  meniscusRule: "Lower Meniscus",
  indicatorLabel: "Methyl Orange",
  needsExternalIndicator: true,
  needsDiluteH2SO4: false,
  needsHeating55C: false,
  balancedEquation: "Na₂CO₃(aq) + 2 HCl(aq) → 2 NaCl(aq) + H₂O(l) + CO₂↑",
  reactantsLabel: "10.0 mL 0.1 M Na₂CO₃ + Dil. HCl (burette)",
  productsLabel: "2 NaCl + H₂O + CO₂↑",
};

export const Exp14HClNa2CO3Titration: React.FC = () => {
  const [mode, setMode] = useState<"guided" | "independent">("guided");
  const [guidedDone, setGuidedDone] = useState(false);
  const [indDone, setIndDone] = useState(false);
  const [trials, setTrials] = useState<TitrationTrialRecord[]>([]);
  const [liveReaction, setLiveReaction] = useState<LiveReactionBanner | null>(null);

  const summary = useMemo(() => buildVolumetricResults(CONFIG, trials, CONFIG.standardTargetMolarity), [trials]);

  return (
    <ChemistryLabShell
      experimentNumber={14}
      code="C11-E14"
      cbseSection="E.5"
      sourcePdfRef="NCERT Class XI Chemistry Lab Manual Exp 6.3 (kelm206.pdf pp. 11–14)"
      overviewSummary="Determine the unknown molarity and strength (g/L) of a given dilute HCl solution by titrating it from a burette against 10.0 mL of standard 0.1 M Na₂CO₃ using Methyl Orange indicator (Yellow → Pinkish-Red)."
      aim="To determine the molarity and strength (g L⁻¹) of a given dilute hydrochloric acid (HCl) solution by titrating it against a standard 0.1 M sodium carbonate solution."
      chemicals={[
        { name: "Standard 0.1 M Na₂CO₃ Solution", spec: "10.0 mL pipetted into conical flask" },
        { name: "Given Dilute HCl Solution (Unknown)", spec: "Filled into rinsed 50 mL burette" },
        { name: "Methyl Orange Indicator", spec: "Yellow in alkaline Na₂CO₃ → Pinkish-Red at pH 3.1–4.4" },
      ]}
      apparatus={[
        { name: "50 mL Burette on Retort Stand", spec: "Filled with dilute HCl, read lower meniscus" },
        { name: "10 mL Pipette, Conical Flask & White Tile", spec: "For crisp yellow → onion-peel pink colour detection" },
      ]}
      theory={[
        "Sodium carbonate (weak base) reacts with HCl (strong acid) in a 1 : 2 molar ratio: Na₂CO₃ + 2 HCl → 2 NaCl + H₂O + CO₂↑.",
        "Because dissolved CO₂/H₂CO₃ makes the equivalence point acidic (pH ~3.8), Methyl Orange (pH 3.1–4.4) is the mandatory indicator — turning sharply from yellow to onion-peel pinkish-red.",
      ]}
      equations={[
        {
          title: "Complete Carbonate Neutralisation",
          equation: "Na₂CO₃(aq) + 2 HCl(aq) → 2 NaCl(aq) + H₂O(l) + CO₂↑",
          conditions: "Room temperature, Methyl Orange indicator",
          observation: "Yellow solution turns sharp pinkish-red (onion-peel pink) at equivalence.",
        },
      ]}
      formulae={[
        { name: "Molarity Equation", formula: "2 · M(Na₂CO₃) · V(Na₂CO₃) = 1 · M(HCl) · V(HCl)", units: "mol L⁻¹", notes: "1 mol Na₂CO₃ consumes 2 mol HCl" },
        { name: "Strength of HCl", formula: "Strength = M(HCl) × 36.46", units: "g L⁻¹", notes: "Molar mass of HCl = 36.46 g/mol" },
      ]}
      procedure={[
        "Rinse and fill the burette with given dilute HCl solution and record the initial lower meniscus reading.",
        "Pipette 10.0 mL of standard 0.1 M Na₂CO₃ into a clean conical flask and add 2 drops of Methyl Orange (turns bright yellow).",
        "Titrate with HCl swirling continuously, slowing to 0.1 mL drops near 16.5–16.8 mL until the yellow colour changes sharply to pinkish-red.",
        "Repeat until two concordant endpoint readings are recorded and compute molarity and strength (g/L).",
      ]}
      precautions={[
        "Use strictly 2 drops of Methyl Orange — excess indicator obscures the sharp yellow-to-pink transition.",
        "Swirl well to expel dissolved CO₂ smoothly.",
      ]}
      sourcesOfError={[
        "Using Phenolphthalein instead of Methyl Orange stops halfway at NaHCO₃ (half the true titre volume!).",
      ]}
      vivaQuestions={[
        {
          id: "c11e14-v1",
          topic: "Indicator Selection",
          question: "Why is Methyl Orange chosen over Phenolphthalein for the complete titration of Na₂CO₃ against HCl?",
          options: ["Methyl orange is brighter", "Complete neutralisation produces acidic CO₂/H₂CO₃ (pH ~3.8), matching Methyl Orange (3.1–4.4); Phenolphthalein stops halfway at NaHCO₃", "Phenolphthalein precipitates NaCl", "HCl destroys phenolphthalein"],
          correctIndex: 1,
          modelAnswer: "Phenolphthalein fades at pH ~8.3 when only half the carbonate has reacted to NaHCO₃; Methyl Orange detects complete neutralisation to H₂CO₃/CO₂ at pH ~3.8.",
          explanation: "One of the most important Class 11 CBSE practical viva questions!",
        },
      ]}
      learningMode={mode}
      onChangeLearningMode={setMode}
      guidedSteps={[
        { title: "Add Methyl Orange & Titrate to Pinkish-Red", instruction: "Add 2 drops of Methyl Orange (turns bright yellow), then titrate HCl dropwise near 16.7 mL until onion-peel pink appears and record.", hint: "Reach pinkish-red endpoint and click Record.", isComplete: trials.some((t) => t.status.includes("End Point")) },
        { title: "Obtain Concordant Endpoint Readings", instruction: "Repeat on a fresh flask to obtain at least 2 concordant endpoint titres.", hint: "Record 2 endpoint trials.", isComplete: trials.filter((t) => t.status.includes("End Point")).length >= 2 },
      ]}
      guidedCompleted={guidedDone}
      onCompleteGuided={() => setGuidedDone(true)}
      independentChallenge={{
        prompt: "Using your concordant HCl titre V₂ against 10.0 mL of 0.1 M Na₂CO₃, calculate the Molarity (M₂) and Strength (g/L) of the given HCl solution.",
        numericFields: [
          { key: "m2", label: "Molarity of HCl (M₂)", unit: "M", expected: 0.12, tolerance: 0.008, hint: "M₂ = (2 × 0.1 × 10.0) / V₂" },
          { key: "str", label: "Strength of HCl (M₂ × 36.46)", unit: "g/L", expected: 4.375, tolerance: 0.3, hint: "Strength = M₂ × 36.46 g/mol" },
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
        { key: "pipetteVol", label: "Vol. Na₂CO₃ (V₁)", align: "right" },
        { key: "initial", label: "Initial Burette", align: "right" },
        { key: "final", label: "Final Burette", align: "right" },
        { key: "titre", label: "Vol. HCl (V₂)", align: "right" },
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
