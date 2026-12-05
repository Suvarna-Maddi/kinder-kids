// experiments/chemistry11/Exp15SaltAnalysisClass11.tsx
// CBSE 2026-27 Section F.1 | NCERT Class 11 Lab Manual Exp 7.1 (kelm207.pdf pp. 2-37)
// Systematic Qualitative Analysis of an Inorganic Salt (13 CBSE Cations × 11 CBSE Anions).
// Note: As3+ and Cd2+ strictly excluded per official CBSE 2026-27 syllabus.

import React, { useMemo, useState } from "react";
import { ChemistryLabShell, LiveReactionBanner } from "../../framework/chemistry/ChemistryLabShell";
import {
  SystematicSaltAnalysisWorkbench,
  SaltTestLog,
  getSampleSaltsForClass,
} from "../../framework/chemistry/SystematicSaltAnalysisWorkbench";
import { CBSE_CATIONS_13, getAnionsForClass } from "../../framework/chemistry/chemistryEngines";
import type { LabObservationRow, LabCalculationBlock, LabResultCard } from "../../framework/PhysicsLabShell";

export const Exp15SaltAnalysisClass11: React.FC = () => {
  const [mode, setMode] = useState<"guided" | "independent">("guided");
  const [guidedDone, setGuidedDone] = useState(false);
  const [indDone, setIndDone] = useState(false);

  const [saltIndex, setSaltIndex] = useState<number>(0);
  const [logs, setLogs] = useState<SaltTestLog[]>([]);
  const [liveReaction, setLiveReaction] = useState<LiveReactionBanner | null>(null);

  const salts = useMemo(() => getSampleSaltsForClass(11), []);
  const anions11 = useMemo(() => getAnionsForClass(11), []);
  const activePair = salts[saltIndex % salts.length];
  const activeCation = CBSE_CATIONS_13.find((c) => c.id === activePair.cationId) ?? CBSE_CATIONS_13[0];
  const activeAnion = anions11.find((a) => a.id === activePair.anionId) ?? anions11[0];

  const rows: LabObservationRow[] = logs.map((l) => ({
    id: l.id,
    cells: {
      stage: l.stage,
      test: l.testPerformed,
      obs: l.observation,
      inf: l.inference,
    },
  }));

  const hasAnionConf = logs.some((l) => l.stage === "Anion Confirmatory");
  const hasCationConf = logs.some((l) => l.stage === "Cation Confirmatory");

  const calculations: LabCalculationBlock[] = useMemo(
    () =>
      logs.length === 0
        ? []
        : [
            {
              title: "Systematic Qualitative Deduction",
              formula: "Preliminary → Anion Group & Confirmatory → Cation Group (0–VI) & Confirmatory",
              substitution: `Executed ${logs.length} wet/dry qualitative tests on ${mode === "independent" && !indDone ? "Unknown Salt" : activePair.formula}`,
              result:
                hasAnionConf && hasCationConf
                  ? `Confirmed Cation: ${activeCation.symbol} (${activeCation.name}), Confirmed Anion: ${activeAnion.symbol} (${activeAnion.name})`
                  : "Complete both Anion Confirmatory and Cation Confirmatory tests to finalize salt identity.",
            },
          ],
    [logs.length, mode, indDone, activePair, activeCation, activeAnion, hasAnionConf, hasCationConf]
  );

  const results: LabResultCard[] = [
    {
      label: "Identified Cation (Basic Radical)",
      value: hasCationConf || indDone ? `${activeCation.symbol} (${activeCation.name})` : "Pending Confirmation",
      subtext: activeCation.group,
      tone: "emerald",
    },
    {
      label: "Identified Anion (Acidic Radical)",
      value: hasAnionConf || indDone ? `${activeAnion.symbol} (${activeAnion.name})` : "Pending Confirmation",
      subtext: activeAnion.group,
      tone: "blue",
    },
  ];

  return (
    <ChemistryLabShell
      experimentNumber={15}
      code="C11-E15"
      cbseSection="F.1"
      sourcePdfRef="NCERT Class XI Chemistry Lab Manual Exp 7.1 (kelm207.pdf pp. 2–37) • CBSE 2026–27 Syllabus"
      overviewSummary="Perform systematic qualitative inorganic salt analysis strictly covering the 13 Cations and 11 Anions prescribed in the official CBSE 2026–27 Class 11 syllabus (insoluble salts, As³⁺, and Cd²⁺ excluded)."
      aim="To systematically identify one acidic radical (anion) and one basic radical (cation) present in a given soluble inorganic salt sample."
      chemicals={[
        { name: "Unknown Soluble Inorganic Salt", spec: "13 CBSE Cations × 11 CBSE Anions (CO₃²⁻ to CH₃COO⁻)" },
        { name: "Anion Group & Confirmatory Reagents", spec: "Dil. H₂SO₄, Conc. H₂SO₄, Lime water, AgNO₃, BaCl₂, Fresh FeSO₄, Ammonium molybdate" },
        { name: "Cation Group Reagents (0–VI)", spec: "NaOH, Nessler's, Dil. HCl, H₂S, NH₄Cl + NH₄OH, (NH₄)₂CO₃, Na₂HPO₄, DMG, K₄[Fe(CN)₆]" },
      ]}
      apparatus={[
        { name: "Test Tubes, Stand & Holder", spec: "Borosilicate qualitative analysis tubes" },
        { name: "Bunsen Burner & Platinum Wire", spec: "For dry heating & characteristic flame tests" },
        { name: "Reagent Dropper Bottles", spec: "Bench acids, alkalis & confirmatory reagents" },
      ]}
      theory={[
        "Anions are classified into three analytical groups: (1) Dil. H₂SO₄ group (CO₃²⁻, S²⁻, SO₃²⁻, NO₂⁻), (2) Conc. H₂SO₄ group (Cl⁻, Br⁻, I⁻, NO₃⁻, CH₃COO⁻), and (3) Independent group (SO₄²⁻, PO₄³⁻).",
        "Cations are separated strictly in order from Group 0 (NH₄⁺) through Groups I–VI using selective solubility product (K_sp) control and the common-ion effect (HCl suppresses S²⁻ in Group II; NH₄Cl suppresses OH⁻ in Group III).",
      ]}
      equations={[
        {
          title: `Active Anion Confirmatory (${activeAnion.symbol})`,
          equation: activeAnion.equation,
          conditions: activeAnion.group,
          observation: activeAnion.confirmatoryObservation,
        },
        {
          title: `Active Cation Confirmatory (${activeCation.symbol})`,
          equation: activeCation.equation,
          conditions: activeCation.group,
          observation: activeCation.confirmatoryObservation,
        },
      ]}
      formulae={[
        { name: "Precipitation Rule", formula: "Q_sp > K_sp", units: "Solubility Equilibrium", notes: "Precipitate forms only when ionic product exceeds K_sp" },
      ]}
      procedure={[
        "Inspect salt colour, odour, and perform the Platinum Wire Flame Test (Cu²⁺ bluish-green, Ba²⁺ apple-green, Sr²⁺ crimson, Ca²⁺ brick-red).",
        "Test Anions strictly in order: Dil. H₂SO₄ → Conc. H₂SO₄ → Independent Group (BaCl₂ / Ammonium molybdate), then run the specific confirmatory test.",
        "Prepare clear Original Solution (O.S.) in water / dil. HCl and test Group 0 (NH₄⁺) with NaOH + Nessler's reagent.",
        "Proceed sequentially through Cation Groups I → II → III → IV → V → VI until a group precipitate appears, then confirm with its characteristic confirmatory reagent.",
      ]}
      precautions={[
        "Never skip cation group order — always test Group 0 first, then I through VI sequentially.",
        "Add concentrated H₂SO₄ slowly along the test-tube wall pointing away from yourself.",
        "Use freshly prepared FeSO₄ solution for the Brown Ring nitrate confirmatory test.",
      ]}
      sourcesOfError={[
        "Adding excess NH₄OH without solid NH₄Cl in Group III causes Mg(OH)₂ / Group IV hydroxides to precipitate prematurely.",
        "Failing to boil off H₂S before testing Group III.",
      ]}
      vivaQuestions={[
        {
          id: "c11e15-v1",
          topic: "Group II Suppression",
          question: "Why is dilute HCl added before passing H₂S gas in Group II cation analysis?",
          options: ["To colour CuS", "Common ion H⁺ suppresses H₂S ionisation so [S²⁻] stays low enough to precipitate only low-Ksp Group II sulphides (CuS)", "To precipitate ZnS", "To neutralise Cl⁻"],
          correctIndex: 1,
          modelAnswer: "HCl provides common H⁺ ions suppressing H₂S ⇌ 2H⁺ + S²⁻, ensuring Group IV sulphides (ZnS, MnS, NiS, CoS) with higher K_sp do not precipitate in Group II.",
          explanation: "Classic selective precipitation principle of qualitative analysis.",
        },
        {
          id: "c11e15-v2",
          topic: "Flame Test",
          question: "Which cations produce Apple-Green, Crimson-Red, and Brick-Red flames respectively?",
          options: ["Ca²⁺, Ba²⁺, Sr²⁺", "Ba²⁺, Sr²⁺, Ca²⁺", "Cu²⁺, Fe³⁺, Ni²⁺", "NH₄⁺, Mg²⁺, Al³⁺"],
          correctIndex: 1,
          modelAnswer: "Ba²⁺ gives apple-green, Sr²⁺ gives crimson-red, and Ca²⁺ gives brick-red flame.",
          explanation: "Group V alkaline-earth chlorides volatilise cleanly in conc. HCl paste to yield diagnostic atomic emission colours.",
        },
        {
          id: "c11e15-v3",
          topic: "Anion Confirmatory",
          question: "What is the chemical formula of the brown ring formed in the confirmatory test for Nitrate (NO₃⁻)?",
          options: ["Fe(NO₃)₃", "[Fe(H₂O)₅(NO)]²⁺", "Fe₂O₃", "Fe(SCN)₃"],
          correctIndex: 1,
          modelAnswer: "Pentaaquanitrosyliron(I/II) complex [Fe(H₂O)₅(NO)]²⁺ forms the dark brown ring at the liquid junction.",
          explanation: "Conc. H₂SO₄ + Fe²⁺ reduces NO₃⁻ to NO, which coordinates to [Fe(H₂O)₆]²⁺.",
        },
      ]}
      learningMode={mode}
      onChangeLearningMode={setMode}
      guidedSteps={[
        { title: "Perform Preliminary & O.S. Preparation", instruction: "Inspect colour, run the Bunsen flame test, and prepare the Original Solution (O.S.).", hint: "Run at least 1 Preliminary test.", isComplete: logs.some((l) => l.stage === "Preliminary") },
        { title: "Identify & Confirm Anion", instruction: "Switch to '2. Anion Tests', test Dil. H₂SO₄ / Conc. H₂SO₄ / Independent groups, and run the Anion Confirmatory Test.", hint: "Complete the Anion Confirmatory Test.", isComplete: hasAnionConf },
        { title: "Identify & Confirm Cation", instruction: "Switch to '3. Cation Groups', locate the positive group (0–VI), and run the Cation Confirmatory Test.", hint: "Complete the Cation Confirmatory Test.", isComplete: hasCationConf },
      ]}
      guidedCompleted={guidedDone}
      onCompleteGuided={() => setGuidedDone(true)}
      independentChallenge={{
        prompt: "In Independent Mode, the salt formula is hidden! Perform systematic dry, anion, and cation tests above, then submit your deduced Cation and Anion below:",
        selectFields: [
          {
            key: "cation",
            label: "Deduced Cation (Basic Radical)",
            options: CBSE_CATIONS_13.map((c) => ({ value: c.id, label: `${c.symbol} (${c.name} — ${c.group})` })),
            expectedValue: activeCation.id,
            hint: "Check flame test, colour, and Cation Group 0–VI reagents systematically.",
          },
          {
            key: "anion",
            label: "Deduced Anion (Acidic Radical)",
            options: anions11.map((a) => ({ value: a.id, label: `${a.symbol} (${a.name})` })),
            expectedValue: activeAnion.id,
            hint: "Check Dil. H₂SO₄ → Conc. H₂SO₄ → Independent Group + Confirmatory test.",
          },
        ],
      }}
      independentPassed={indDone}
      onIndependentPassed={() => setIndDone(true)}
      liveReaction={liveReaction}
      renderVirtualLab={() => (
        <SystematicSaltAnalysisWorkbench
          classYear={11}
          saltIndex={saltIndex}
          onChangeSaltIndex={(idx) => {
            setSaltIndex(idx);
            setLogs([]);
            setIndDone(false);
          }}
          hideIdentity={mode === "independent" && !indDone}
          onLogTest={(l) => setLogs((prev) => [...prev, l])}
          onLiveReactionChange={setLiveReaction}
        />
      )}
      observationColumns={[
        { key: "stage", label: "Stage" },
        { key: "test", label: "Test Performed" },
        { key: "obs", label: "Observation" },
        { key: "inf", label: "Inference" },
      ]}
      observationRows={rows}
      onDeleteRow={(id) => setLogs((prev) => prev.filter((l) => l.id !== id))}
      onClearRows={() => setLogs([])}
      calculations={calculations}
      results={results}
    />
  );
};
