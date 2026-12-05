// experiments/chemistry12/Exp20SaltAnalysisClass12.tsx
// CBSE 2026-27 Section K | NCERT Class 12 Lab Manual Exp 7.1 (lelm107.pdf pp. 2-37)
// Systematic Qualitative Analysis of an Inorganic Salt (13 CBSE Cations × 12 CBSE Anions incl. Oxalate C2O4^2-).
// Note: Toxic As3+ and Cd2+ strictly excluded per official CBSE 2026-27 syllabus.

import React, { useMemo, useState } from "react";
import { ChemistryLabShell, LiveReactionBanner } from "../../framework/chemistry/ChemistryLabShell";
import {
  SystematicSaltAnalysisWorkbench,
  SaltTestLog,
  getSampleSaltsForClass,
} from "../../framework/chemistry/SystematicSaltAnalysisWorkbench";
import { CBSE_CATIONS_13, getAnionsForClass } from "../../framework/chemistry/chemistryEngines";
import type { LabObservationRow, LabCalculationBlock, LabResultCard } from "../../framework/PhysicsLabShell";

export const Exp20SaltAnalysisClass12: React.FC = () => {
  const [mode, setMode] = useState<"guided" | "independent">("guided");
  const [guidedDone, setGuidedDone] = useState(false);
  const [indDone, setIndDone] = useState(false);

  const [saltIndex, setSaltIndex] = useState<number>(2); // Starts on Class 12 exclusive (NH4)2C2O4 Oxalate!
  const [logs, setLogs] = useState<SaltTestLog[]>([]);
  const [liveReaction, setLiveReaction] = useState<LiveReactionBanner | null>(null);

  const salts = useMemo(() => getSampleSaltsForClass(12), []);
  const anions12 = useMemo(() => getAnionsForClass(12), []);
  const activePair = salts[saltIndex % salts.length];
  const activeCation = CBSE_CATIONS_13.find((c) => c.id === activePair.cationId) ?? CBSE_CATIONS_13[0];
  const activeAnion = anions12.find((a) => a.id === activePair.anionId) ?? anions12[0];

  const rows: LabObservationRow[] = logs.map((l) => ({
    id: l.id,
    cells: { stage: l.stage, test: l.testPerformed, obs: l.observation, inf: l.inference },
  }));

  const hasAnionConf = logs.some((l) => l.stage === "Anion Confirmatory");
  const hasCationConf = logs.some((l) => l.stage === "Cation Confirmatory");

  const calculations: LabCalculationBlock[] = useMemo(
    () =>
      logs.length === 0
        ? []
        : [
            {
              title: "Class 12 Board Practical Qualitative Deduction (8 Marks)",
              formula: "Preliminary → Anion Group (12 Anions incl. C₂O₄²⁻) → Cation Group (0–VI, 13 Cations)",
              substitution: `Executed ${logs.length} wet/dry tests on ${mode === "independent" && !indDone ? "Unknown Exam Salt" : activePair.formula}`,
              result:
                hasAnionConf && hasCationConf
                  ? `Confirmed Cation: ${activeCation.symbol} (${activeCation.name}), Confirmed Anion: ${activeAnion.symbol} (${activeAnion.name})`
                  : "Complete both Anion Confirmatory and Cation Confirmatory tests.",
            },
          ],
    [logs.length, mode, indDone, activePair, activeCation, activeAnion, hasAnionConf, hasCationConf]
  );

  const results: LabResultCard[] = [
    {
      label: "Confirmed Cation (Basic Radical)",
      value: hasCationConf || indDone ? `${activeCation.symbol} (${activeCation.name})` : "Pending Confirmation",
      subtext: activeCation.group,
      tone: "emerald",
    },
    {
      label: "Confirmed Anion (Acidic Radical)",
      value: hasAnionConf || indDone ? `${activeAnion.symbol} (${activeAnion.name})` : "Pending Confirmation",
      subtext: activeAnion.group,
      tone: "blue",
    },
  ];

  return (
    <ChemistryLabShell
      experimentNumber={20}
      code="C12-E20"
      cbseSection="K"
      sourcePdfRef="NCERT Class XII Chemistry Lab Manual Exp 7.1 (lelm107.pdf pp. 2–37) • CBSE 2026–27 Section K"
      overviewSummary="Complete Class 12 CBSE Board Practical Salt Analysis (8 Marks) covering all 13 CBSE Cations and 12 CBSE Anions — including Class 12 Oxalate (C₂O₄²⁻) confirmed by CaCl₂ + warm acidified KMnO₄ decolorisation (insoluble salts, As³⁺, and Cd²⁺ excluded)."
      aim="To systematically identify one acidic radical (anion, including C₂O₄²⁻) and one basic radical (cation) present in a given soluble inorganic salt sample."
      chemicals={[
        { name: "Unknown Soluble Salt (CBSE Class 12)", spec: "13 Cations × 12 Anions (adds C₂O₄²⁻ Oxalate to Class 11 set)" },
        { name: "Anion Reagents", spec: "Dil. H₂SO₄, Conc. H₂SO₄, Lime water, AgNO₃, BaCl₂, Fresh FeSO₄, CaCl₂ + Warm KMnO₄ (for C₂O₄²⁻), Ammonium molybdate" },
        { name: "Cation Group Reagents (0–VI)", spec: "NaOH, Nessler's, Dil. HCl, H₂S, NH₄Cl + NH₄OH, (NH₄)₂CO₃, Na₂HPO₄, DMG, K₄[Fe(CN)₆], K₂CrO₄" },
      ]}
      apparatus={[
        { name: "Test Tubes, Rack, Holder & Bunsen Burner", spec: "Complete qualitative wet & dry bench" },
        { name: "Platinum Wire & Reagent Dropper Rack", spec: "Flame tests & systematic group precipitation" },
      ]}
      theory={[
        "Class 12 CBSE Salt Analysis expands the Conc. H₂SO₄ anion group to include Oxalate (C₂O₄²⁻), which liberates CO + CO₂ with conc. H₂SO₄ and is confirmed by precipitating white CaC₂O₄ with CaCl₂, dissolving it in dil. H₂SO₄, and discharging the purple colour of warm KMnO₄.",
        "Cations follow strict Group 0 → Group VI separation based on K_sp and common-ion control.",
      ]}
      equations={[
        { title: `Active Anion Confirmatory (${activeAnion.symbol})`, equation: activeAnion.equation, conditions: activeAnion.group, observation: activeAnion.confirmatoryObservation },
        { title: `Active Cation Confirmatory (${activeCation.symbol})`, equation: activeCation.equation, conditions: activeCation.group, observation: activeCation.confirmatoryObservation },
      ]}
      formulae={[
        { name: "Oxalate Confirmatory", formula: "5 C₂O₄²⁻ + 2 MnO₄⁻ + 16 H⁺ —(60°C)→ 2 Mn²⁺ (colourless) + 10 CO₂↑ + 8 H₂O", units: "Class 12 Exclusive Anion", notes: "Discharges pink KMnO₄ colour" },
      ]}
      procedure={[
        "Examine physical colour, perform the flame test, and prepare clear Original Solution (O.S.).",
        "Test Anions sequentially: Dil. H₂SO₄ → Conc. H₂SO₄ (including C₂O₄²⁻) → Independent Group (SO₄²⁻, PO₄³⁻), then confirm.",
        "Test Cations sequentially from Group 0 (NH₄⁺) through Groups I–VI, then run the specific confirmatory reagent.",
      ]}
      precautions={[
        "Follow exact group order without skipping; boil off H₂S before Group III analysis.",
        "Warm acidified CaC₂O₄ to ~60°C before adding KMnO₄ to confirm oxalate promptly.",
      ]}
      sourcesOfError={[
        "Confusing carbonate (CO₂ with dil. H₂SO₄) with oxalate (CO + CO₂ ONLY with conc. H₂SO₄, plus KMnO₄ decolorisation).",
      ]}
      vivaQuestions={[
        {
          id: "c12e20-v1",
          topic: "Oxalate vs Carbonate",
          question: "How do you distinguish an Oxalate salt (C₂O₄²⁻) from a Carbonate salt (CO₃²⁻)?",
          options: ["Both react briskly with dil. H₂SO₄", "Carbonate gives brisk CO₂ with DILUTE H₂SO₄, whereas Oxalate reacts only with CONC. H₂SO₄ and decolorises warm acidified KMnO₄", "Oxalate gives brown ring", "Carbonate gives yellow ppt with AgNO₃"],
          correctIndex: 1,
          modelAnswer: "CO₃²⁻ evolves CO₂ immediately with dil. H₂SO₄, whereas C₂O₄²⁻ belongs to the conc. H₂SO₄ group and discharges the pink colour of warm acidified KMnO₄.",
          explanation: "Key Class 12 CBSE distinction!",
        },
        {
          id: "c12e20-v2",
          topic: "Group IV vs Group II",
          question: "Why does ZnS precipitate in Group IV (alkaline NH₄OH + H₂S) rather than Group II (acidic HCl + H₂S)?",
          options: ["Zn²⁺ reacts with Cl⁻", "ZnS has a higher K_sp than CuS and requires higher [S²⁻] provided in alkaline NH₄OH medium", "H₂S freezes in HCl", "ZnS is soluble in NH₄OH"],
          correctIndex: 1,
          modelAnswer: "OH⁻ removes H⁺ from H₂S ⇌ 2H⁺ + S²⁻, raising [S²⁻] enough for Q_sp(ZnS) > K_sp(ZnS).",
          explanation: "Selective precipitation separates Group II from Group IV cleanly.",
        },
      ]}
      learningMode={mode}
      onChangeLearningMode={setMode}
      guidedSteps={[
        { title: "Run Preliminary Tests & Prepare O.S.", instruction: "Inspect appearance, run flame test, and prepare the Original Solution (O.S.).", hint: "Run Preliminary test.", isComplete: logs.some((l) => l.stage === "Preliminary") },
        { title: "Confirm Anion (12-Anion CBSE Set)", instruction: "Switch to '2. Anion Tests', locate the positive anion group (try Conc. H₂SO₄ for Oxalate!), and run Anion Confirmatory.", hint: "Complete Anion Confirmatory Test.", isComplete: hasAnionConf },
        { title: "Confirm Cation (Group 0–VI)", instruction: "Switch to '3. Cation Groups', locate the positive group, and run Cation Confirmatory.", hint: "Complete Cation Confirmatory Test.", isComplete: hasCationConf },
      ]}
      guidedCompleted={guidedDone}
      onCompleteGuided={() => setGuidedDone(true)}
      independentChallenge={{
        prompt: "In Independent Mode, the board exam salt formula is hidden! Perform dry, anion, and cation tests above, then submit your deduced Cation and Anion:",
        selectFields: [
          {
            key: "cation",
            label: "Deduced Cation (13 CBSE Cations)",
            options: CBSE_CATIONS_13.map((c) => ({ value: c.id, label: `${c.symbol} (${c.name} — ${c.group})` })),
            expectedValue: activeCation.id,
            hint: "Work systematically from Group 0 through Group VI.",
          },
          {
            key: "anion",
            label: "Deduced Anion (12 CBSE Anions incl. C₂O₄²⁻)",
            options: anions12.map((a) => ({ value: a.id, label: `${a.symbol} (${a.name})` })),
            expectedValue: activeAnion.id,
            hint: "Work systematically: Dil. H₂SO₄ → Conc. H₂SO₄ → Independent → Confirmatory.",
          },
        ],
      }}
      independentPassed={indDone}
      onIndependentPassed={() => setIndDone(true)}
      liveReaction={liveReaction}
      renderVirtualLab={() => (
        <SystematicSaltAnalysisWorkbench
          classYear={12}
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
