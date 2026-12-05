// experiments/chemistry12/Exp16FunctionalGroups.tsx
// CBSE 2026-27 Section H | NCERT Class 12 Lab Manual Exp 8.1 (lelm108.pdf pp. 1-14)
// Systematic Tests for Functional Groups Present in Organic Compounds:
// Unsaturation, Alcoholic -OH, Phenolic -OH, Aldehydic -CHO, Ketonic >C=O, Carboxylic -COOH, Primary Amino -NH2.

import React, { useMemo, useRef, useState } from "react";
import { ThreeLabCanvas } from "../../framework/ThreeLabCanvas";
import { ChemistryLabShell, LiveReactionBanner } from "../../framework/chemistry/ChemistryLabShell";
import { createTestTube3D, createTestTubeRack3D, createBunsenBurner3D } from "../../framework/chemistry/chemistryApparatus3D";
import type { LabObservationRow, LabCalculationBlock, LabResultCard } from "../../framework/PhysicsLabShell";

type GroupId = "unsaturation" | "alcohol" | "phenol" | "aldehyde" | "ketone" | "carboxylic" | "amine";

interface OrganicCompoundSpec {
  id: GroupId;
  sampleCode: string;
  exampleName: string;
  groupName: string;
}

const COMPOUNDS: OrganicCompoundSpec[] = [
  { id: "unsaturation", sampleCode: "Organic Sample 1", exampleName: "Cinnamic Acid / Cyclohexene (Unsaturation >C=C<)", groupName: "Unsaturation (>C=C< / –C≡C–)" },
  { id: "alcohol", sampleCode: "Organic Sample 2", exampleName: "Ethanol (Alcoholic –OH)", groupName: "Alcoholic (–OH)" },
  { id: "phenol", sampleCode: "Organic Sample 3", exampleName: "Phenol (Phenolic –OH)", groupName: "Phenolic (Ar–OH)" },
  { id: "aldehyde", sampleCode: "Organic Sample 4", exampleName: "Acetaldehyde / Benzaldehyde (Aldehydic –CHO)", groupName: "Aldehydic (–CHO)" },
  { id: "ketone", sampleCode: "Organic Sample 5", exampleName: "Acetone / Propanone (Ketonic >C=O)", groupName: "Ketonic (>C=O)" },
  { id: "carboxylic", sampleCode: "Organic Sample 6", exampleName: "Acetic / Benzoic Acid (Carboxylic –COOH)", groupName: "Carboxylic Acid (–COOH)" },
  { id: "amine", sampleCode: "Organic Sample 7", exampleName: "Aniline (Primary Aromatic Amino –NH₂)", groupName: "Primary Amino (–NH₂)" },
];

export const Exp16FunctionalGroups: React.FC = () => {
  const [mode, setMode] = useState<"guided" | "independent">("guided");
  const [guidedDone, setGuidedDone] = useState(false);
  const [indDone, setIndDone] = useState(false);

  const [sampleIdx, setSampleIdx] = useState<number>(3); // Start with Aldehyde
  const [tubeHex, setTubeHex] = useState<string>("#e0f2fe");
  const [pptAmt, setPptAmt] = useState<number>(0);
  const [pptHex, setPptHex] = useState<string>("#ffffff");
  const [bub, setBub] = useState<number>(0);
  const [heatOn, setHeatOn] = useState<boolean>(false);
  const [rows, setRows] = useState<LabObservationRow[]>([]);
  const [liveReaction, setLiveReaction] = useState<LiveReactionBanner | null>(null);

  const active = COMPOUNDS[sampleIdx];
  const sceneRef = useRef({ tubeHex, pptAmt, pptHex, bub, heatOn });
  sceneRef.current = { tubeHex, pptAmt, pptHex, bub, heatOn };

  const runDiagnosticTest = (testId: string) => {
    const g = active.id;
    let positive = false;
    let testTitle = "";
    let obs = "";
    let inf = "";
    let eq = "";
    let liq = "#e0f2fe";
    let pAmt = 0;
    let pHex = "#ffffff";
    let bAmt = 0;
    let heat = false;

    switch (testId) {
      case "baeyer":
        testTitle = "Baeyer's Test (Alkaline KMnO₄) & Bromine Water";
        positive = g === "unsaturation";
        obs = positive ? "Pink KMnO₄ instantly decolorises (brown MnO₂↓) & orange Br₂ water decolorises!" : "Purple KMnO₄ colour persists — no decolorisation.";
        inf = positive ? "UNSATURATION (>C=C< or –C≡C–) CONFIRMED!" : "Unsaturation absent.";
        eq = positive ? "R–CH=CH–R' + H₂O + [O] —(alk. KMnO₄)→ R–CH(OH)–CH(OH)–R' + MnO₂↓" : "No addition reaction";
        liq = positive ? "#d6d3d1" : "#a855f7";
        pAmt = positive ? 0.45 : 0;
        pHex = "#78350f";
        break;
      case "nahco3":
        testTitle = "Saturated Sodium Bicarbonate (NaHCO₃) Test";
        positive = g === "carboxylic";
        obs = positive ? "Brisk effervescence of colourless CO₂ gas immediately!" : "No effervescence observed.";
        inf = positive ? "CARBOXYLIC ACID (–COOH) CONFIRMED!" : "Carboxylic group (–COOH) absent.";
        eq = positive ? "R–COOH + NaHCO₃ → R–COONa + H₂O + CO₂↑ (brisk effervescence)" : "Not acidic enough to decompose NaHCO₃";
        liq = "#e0f2fe";
        bAmt = positive ? 0.95 : 0;
        break;
      case "fecl3":
        testTitle = "Neutral Ferric Chloride (FeCl₃) Test";
        positive = g === "phenol";
        obs = positive ? "Intense VIOLET coloration due to ferric phenoxide complex!" : "Solution stays pale yellow (FeCl₃ colour only).";
        inf = positive ? "PHENOLIC –OH GROUP CONFIRMED!" : "Phenolic –OH absent.";
        eq = positive ? "6 C₆H₅OH + FeCl₃ → [Fe(OC₆H₅)₆]³⁻ (violet) + 3 H⁺ + 3 HCl" : "No phenolic complex formed";
        liq = positive ? "#6d28d9" : "#fef08a";
        break;
      case "can":
        testTitle = "Ceric Ammonium Nitrate (CAN) & Sodium Metal Test";
        positive = g === "alcohol";
        obs = positive ? "Yellow CAN reagent turns WINE-RED immediately (and brisk H₂ bubbles with Na metal)!" : "Reagent stays yellow — no red coloration.";
        inf = positive ? "ALCOHOLIC –OH GROUP CONFIRMED!" : "Alcoholic –OH absent.";
        eq = positive ? "2 R–OH + (NH₄)₂[Ce(NO₃)₆] → [Ce(NO₃)₄(ROH)₂] (red complex) + 2 NH₄NO₃" : "No red alcohol complex";
        liq = positive ? "#dc2626" : "#fde047";
        break;
      case "dnp":
        testTitle = "2,4-Dinitrophenylhydrazine (2,4-DNP / Brady's) Test";
        positive = g === "aldehyde" || g === "ketone";
        obs = positive ? "Copious YELLOW-ORANGE crystalline precipitate of 2,4-DNP hydrazone!" : "No yellow/orange precipitate.";
        inf = positive ? "CARBONYL GROUP (>C=O) PRESENT! Run Tollens' / Fehling's to distinguish Aldehyde vs Ketone." : "Aldehyde and Ketone both absent.";
        eq = positive ? ">C=O + H₂N–NH–C₆H₃(NO₂)₂ → >C=N–NH–C₆H₃(NO₂)₂↓ (orange-yellow) + H₂O" : "No carbonyl condensation";
        liq = "#fef08a";
        pAmt = positive ? 0.9 : 0;
        pHex = "#f97316";
        break;
      case "tollens":
        testTitle = "Tollens' Silver Mirror & Fehling's Test (Water Bath)";
        positive = g === "aldehyde";
        heat = true;
        obs = positive ? "Shining SILVER MIRROR coats inner tube walls (Tollens') + brick-red Cu₂O↓ (Fehling's)!" : "No silver mirror and Fehling's remains clear blue.";
        inf = positive ? "ALDEHYDIC GROUP (–CHO) CONFIRMED!" : g === "ketone" ? "Negative Tollens'/Fehling's + Positive 2,4-DNP CONFIRMS KETONE (>C=O)!" : "Aldehyde absent.";
        eq = positive ? "R–CHO + 2[Ag(NH₃)₂]⁺ + 3OH⁻ → R–COO⁻ + 2Ag↓ (silver mirror) + 4NH₃ + 2H₂O" : "Ketones do not reduce mild oxidising Tollens' / Fehling's reagent";
        liq = positive ? "#cbd5e1" : "#38bdf8";
        pAmt = positive ? 0.85 : 0;
        pHex = "#e2e8f0";
        break;
      case "azodye":
        testTitle = "Azo-Dye Coupling Test (NaNO₂ + HCl at 0–5°C + Alkaline β-Naphthol)";
        positive = g === "amine";
        obs = positive ? "Brilliant ORANGE-RED / SCARLET azo dye precipitate formed!" : "No scarlet azo dye formed.";
        inf = positive ? "PRIMARY AROMATIC AMINO GROUP (–NH₂) CONFIRMED!" : "Primary amino group absent.";
        eq = positive ? "Ar–NH₂ —(NaNO₂/HCl, 0–5°C)→ ArN₂⁺Cl⁻ —(β-naphthol/NaOH)→ Ar–N=N–C₁₀H₆OH↓ (scarlet dye)" : "No diazotisation";
        liq = positive ? "#ef4444" : "#e0f2fe";
        pAmt = positive ? 0.9 : 0;
        pHex = "#dc2626";
        break;
    }

    setTubeHex(liq);
    setPptAmt(pAmt);
    setPptHex(pHex);
    setBub(bAmt);
    setHeatOn(heat);

    setRows((prev) => [...prev, { id: `fg-${Date.now()}`, cells: { test: testTitle, obs, inf } }]);
    setLiveReaction({
      title: testTitle,
      reactants: `${mode === "independent" && !indDone ? active.sampleCode : active.exampleName} + Diagnostic Reagent`,
      products: positive ? `${active.groupName} Positive Complex / Product` : "No Positive Functional Group Reaction",
      equation: eq,
      conditions: heat ? "Hot Water Bath (Never Direct Flame!)" : "Room Temp / Ice Bath (0–5°C for Azo Dye)",
      observation: obs,
      explanation: inf,
      accentHex: pAmt > 0 ? pHex : liq,
    });
  };

  const calculations: LabCalculationBlock[] = useMemo(
    () =>
      rows.length === 0
        ? []
        : [
            {
              title: "Systematic Organic Functional Group Deduction",
              formula: "Check –COOH (NaHCO₃) → Phenolic (FeCl₃) → Alcoholic (CAN) → Carbonyl (2,4-DNP → Tollens') → Unsaturation (Baeyer) → –NH₂ (Azo Dye)",
              substitution: `${rows.length} diagnostic tests performed on ${mode === "independent" && !indDone ? active.sampleCode : active.exampleName}`,
              result: `Confirmed Functional Group: ${mode === "independent" && !indDone ? "Submit in Independent Verification above" : active.groupName}`,
            },
          ],
    [rows.length, mode, indDone, active]
  );

  const results: LabResultCard[] = [
    {
      label: "Identified Functional Group",
      value: mode === "independent" && !indDone ? "Pending Submission" : active.groupName,
      subtext: `${rows.length} tests logged`,
      tone: "emerald",
    },
  ];

  return (
    <ChemistryLabShell
      experimentNumber={16}
      code="C12-E16"
      cbseSection="H"
      sourcePdfRef="NCERT Class XII Chemistry Lab Manual Exp 8.1 (lelm108.pdf pp. 1–14)"
      overviewSummary="Identify all 7 CBSE-prescribed organic functional groups (Unsaturation, Alcoholic –OH, Phenolic –OH, Aldehydic –CHO, Ketonic >C=O, Carboxylic –COOH, and Primary Amino –NH₂) through authentic colour, effervescence, silver-mirror, and precipitate tests."
      aim="To identify the functional group present in a given organic compound (Unsaturation, Alcoholic, Phenolic, Aldehydic, Ketonic, Carboxylic, or Primary Amino)."
      chemicals={[
        { name: "Unknown Organic Compound", spec: "7 prescribed CBSE functional groups" },
        { name: "Diagnostic Organic Reagents", spec: "Alkaline KMnO₄, Br₂ water, NaHCO₃, Neutral FeCl₃, Ceric Ammonium Nitrate, 2,4-DNP, Tollens', Fehling's, NaNO₂/HCl + β-Naphthol" },
      ]}
      apparatus={[
        { name: "Test Tubes, Rack & Hot Water Bath", spec: "Water bath strictly required for Tollens' & Fehling's tests" },
        { name: "Droppers & Ice Bath", spec: "Ice bath (0–5°C) for Azo-Dye coupling test" },
      ]}
      theory={[
        "Each organic functional group exhibits unmistakable diagnostic chemical behaviour: –COOH liberates CO₂ with NaHCO₃; Phenols form violet complexes with neutral FeCl₃; Alcohols turn Ceric Ammonium Nitrate wine-red; Carbonyls precipitate orange 2,4-DNP hydrazones, where Aldehydes reduce Tollens' (silver mirror) & Fehling's while Ketones do not.",
      ]}
      equations={[
        { title: "Tollens' Silver Mirror (Aldehyde)", equation: "R–CHO + 2[Ag(NH₃)₂]⁺ + 3OH⁻ → R–COO⁻ + 2Ag↓ (silver mirror) + 4NH₃ + 2H₂O", conditions: "Warm water bath", observation: "Shining silver mirror on tube walls" },
        { title: "Neutral FeCl₃ (Phenol) & NaHCO₃ (Carboxylic Acid)", equation: "6 ArOH + FeCl₃ → [Fe(OAr)₆]³⁻ (violet);   RCOOH + NaHCO₃ → RCOONa + H₂O + CO₂↑", conditions: "Room temperature", observation: "Violet colour (phenol); brisk CO₂ effervescence (–COOH)" },
      ]}
      formulae={[
        { name: "Carbonyl Distinction", formula: "2,4-DNP (+) + Tollens' (+) = –CHO;   2,4-DNP (+) + Tollens' (−) = >C=O", units: "Qualitative Rule", notes: "Also verify Ketone via Sodium Nitroprusside + NaOH (wine-red)" },
      ]}
      procedure={[
        "Test acidity first with saturated NaHCO₃ (brisk CO₂ confirms –COOH; phenols do not react with NaHCO₃!).",
        "Test with Neutral FeCl₃ (violet confirms Phenolic –OH) and Ceric Ammonium Nitrate (wine-red confirms Alcoholic –OH).",
        "Test with 2,4-DNP (yellow-orange precipitate confirms Carbonyl >C=O), then run Tollens' & Fehling's in a hot water bath to distinguish Aldehyde (+) vs Ketone (−).",
        "Test for Unsaturation (Baeyer's KMnO₄ decolorisation) and Primary Amine (Azo-dye coupling at 0–5°C).",
      ]}
      precautions={[
        "ALWAYS heat Tollens' reagent in a hot water bath — never directly over a naked flame.",
        "Always prepare fresh neutral FeCl₃ before testing phenols.",
      ]}
      sourcesOfError={[
        "Using acidic FeCl₃ suppresses the violet ferric-phenoxide complex.",
      ]}
      vivaQuestions={[
        {
          id: "c12e16-v1",
          topic: "Phenol vs Carboxylic Acid",
          question: "How can you chemically distinguish Phenol from Benzoic Acid in one quick test?",
          options: ["Both give silver mirror", "Benzoic acid gives brisk CO₂ effervescence with NaHCO₃ while Phenol does not; Phenol gives violet colour with neutral FeCl₃", "Phenol turns blue litmus red faster", "Both give 2,4-DNP ppt"],
          correctIndex: 1,
          modelAnswer: "Carboxylic acids are stronger acids than H₂CO₃ and evolve brisk CO₂ with NaHCO₃, whereas phenol is weaker and does not react with NaHCO₃ (giving violet with neutral FeCl₃ instead).",
          explanation: "Classic board exam distinction test!",
        },
      ]}
      learningMode={mode}
      onChangeLearningMode={setMode}
      guidedSteps={[
        { title: "Run 2,4-DNP & Tollens' Test", instruction: "With Sample 4 (Aldehyde), run 2,4-DNP (orange ppt) followed by Tollens' (silver mirror).", hint: "Click 2,4-DNP and Tollens' Test.", isComplete: rows.length >= 2 },
        { title: "Test Another Functional Group", instruction: "Switch to Phenol, Carboxylic Acid, or Primary Amine and confirm it with its specific diagnostic reagent.", hint: "Run at least 3 total diagnostic tests.", isComplete: rows.length >= 3 },
      ]}
      guidedCompleted={guidedDone}
      onCompleteGuided={() => setGuidedDone(true)}
      independentChallenge={{
        prompt: "In Independent Mode, the sample identity is hidden! Run diagnostic organic tests above, then select the exact functional group present:",
        selectFields: [
          {
            key: "fg",
            label: "Identified Functional Group",
            options: COMPOUNDS.map((c) => ({ value: c.id, label: c.groupName })),
            expectedValue: active.id,
            hint: "Use NaHCO₃ (–COOH), Neutral FeCl₃ (Phenol), CAN (Alcohol), 2,4-DNP + Tollens' (Aldehyde/Ketone), Baeyer (Unsaturation), Azo-Dye (–NH₂).",
          },
        ],
      }}
      independentPassed={indDone}
      onIndependentPassed={() => setIndDone(true)}
      liveReaction={liveReaction}
      renderVirtualLab={() => (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          <div className="lg:col-span-6">
            <ThreeLabCanvas
              badgeText="3D Organic Functional Group Bench"
              statusPill={heatOn ? "Hot Water Bath Active" : pptAmt > 0 ? "Precipitate / Mirror Formed" : bub > 0 ? "CO₂ Effervescence" : "Ready"}
              initialCamera={{ azimuth: 0.22, elevation: 0.2, distance: 6.4, lookAtY: -0.6 }}
              buildScene={(_scene, root) => {
                const rack = createTestTubeRack3D(2, 0.95);
                rack.position.set(-0.55, -2.4, 0);
                root.add(rack);

                const sampleTube = createTestTube3D(0.22, 1.9, "#fef9c3", 0.5);
                sampleTube.group.position.set(-1.02, -2.28, 0);
                root.add(sampleTube.group);

                const rxnTube = createTestTube3D(0.25, 2.0, "#e0f2fe", 0.56);
                rxnTube.group.position.set(-0.08, -2.28, 0);
                root.add(rxnTube.group);

                const burner = createBunsenBurner3D();
                burner.group.position.set(1.6, -2.4, 0.1);
                root.add(burner.group);

                return (dt, elapsed) => {
                  const st = sceneRef.current;
                  rxnTube.setLiquid(0.6, st.tubeHex, 0.88);
                  rxnTube.setPrecipitate(st.pptAmt, st.pptHex);
                  rxnTube.setBubbling(st.bub, 0xf8fafc);
                  rxnTube.animateBubbles(dt, elapsed);
                  burner.setFlame(st.heatOn ? 0.72 : 0, 0x38bdf8);
                  burner.animateFlame(elapsed);
                };
              }}
            />
          </div>

          <div className="lg:col-span-6 bg-white rounded-2xl border border-slate-200 p-4 flex flex-col justify-between gap-3">
            <div className="space-y-3">
              <select
                value={sampleIdx}
                onChange={(e) => {
                  setSampleIdx(parseInt(e.target.value, 10));
                  setRows([]);
                  setTubeHex("#e0f2fe");
                  setPptAmt(0);
                  setBub(0);
                  setHeatOn(false);
                  setIndDone(false);
                }}
                className="w-full px-3 py-2 rounded-xl bg-slate-100 border border-slate-200 text-xs font-bold text-slate-900 cursor-pointer"
              >
                {COMPOUNDS.map((c, idx) => (
                  <option key={c.id} value={idx}>
                    {mode === "independent" && !indDone ? `${c.sampleCode} (Unknown Organic Compound)` : `${c.sampleCode}: ${c.exampleName}`}
                  </option>
                ))}
              </select>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                {[
                  { id: "baeyer", label: "Baeyer's KMnO₄ / Br₂ (Unsaturation)" },
                  { id: "nahco3", label: "Saturated NaHCO₃ (–COOH)" },
                  { id: "fecl3", label: "Neutral FeCl₃ (Phenolic –OH)" },
                  { id: "can", label: "Ceric Ammonium Nitrate (Alcohol)" },
                  { id: "dnp", label: "2,4-DNP Reagent (Carbonyl)" },
                  { id: "tollens", label: "Tollens' & Fehling's (Aldehyde)" },
                  { id: "azodye", label: "Azo-Dye Coupling (Primary –NH₂)" },
                ].map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => runDiagnosticTest(t.id)}
                    className="p-2.5 rounded-xl bg-slate-50 hover:bg-emerald-50 border border-slate-200 text-left text-[11px] font-black text-slate-800 cursor-pointer"
                  >
                    + {t.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
      observationColumns={[
        { key: "test", label: "Diagnostic Reagent Test" },
        { key: "obs", label: "Observation" },
        { key: "inf", label: "Inference" },
      ]}
      observationRows={rows}
      onDeleteRow={(id) => setRows((prev) => prev.filter((r) => r.id !== id))}
      onClearRows={() => setRows([])}
      calculations={calculations}
      results={results}
    />
  );
};
