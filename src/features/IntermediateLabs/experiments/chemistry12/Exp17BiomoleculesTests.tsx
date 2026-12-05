// experiments/chemistry12/Exp17BiomoleculesTests.tsx
// CBSE 2026-27 Section I | NCERT Class 12 Lab Manual Exp 11.1 (lelm111.pdf pp. 1-11)
// Characteristic Tests of Carbohydrates, Fats and Proteins in Pure Samples and Detection in Given Foodstuffs.

import React, { useMemo, useRef, useState } from "react";
import { ThreeLabCanvas } from "../../framework/ThreeLabCanvas";
import { ChemistryLabShell, LiveReactionBanner } from "../../framework/chemistry/ChemistryLabShell";
import { createTestTube3D, createTestTubeRack3D, createBunsenBurner3D } from "../../framework/chemistry/chemistryApparatus3D";
import type { LabObservationRow, LabCalculationBlock, LabResultCard } from "../../framework/PhysicsLabShell";

interface FoodSample {
  id: string;
  label: string;
  name: string;
  hasCarb: boolean;
  reducingSugar: boolean;
  hasStarch: boolean;
  hasProtein: boolean;
  hasFat: boolean;
  primaryClass: "carbohydrate" | "starch" | "protein" | "fat";
}

const FOOD_SAMPLES: FoodSample[] = [
  { id: "glucose", label: "Sample 1", name: "Pure Glucose / Grape Juice (Reducing Sugar)", hasCarb: true, reducingSugar: true, hasStarch: false, hasProtein: false, hasFat: false, primaryClass: "carbohydrate" },
  { id: "starch", label: "Sample 2", name: "Pure Starch / Boiled Potato Extract", hasCarb: true, reducingSugar: false, hasStarch: true, hasProtein: false, hasFat: false, primaryClass: "starch" },
  { id: "albumin", label: "Sample 3", name: "Egg Albumin / Milk Casein (Protein)", hasCarb: false, reducingSugar: false, hasStarch: false, hasProtein: true, hasFat: false, primaryClass: "protein" },
  { id: "oil", label: "Sample 4", name: "Groundnut Oil / Butter Extract (Fat / Lipid)", hasCarb: false, reducingSugar: false, hasStarch: false, hasProtein: false, hasFat: true, primaryClass: "fat" },
];

export const Exp17BiomoleculesTests: React.FC = () => {
  const [mode, setMode] = useState<"guided" | "independent">("guided");
  const [guidedDone, setGuidedDone] = useState(false);
  const [indDone, setIndDone] = useState(false);

  const [sampleIdx, setSampleIdx] = useState<number>(0);
  const [tubeHex, setTubeHex] = useState<string>("#e0f2fe");
  const [pptAmt, setPptAmt] = useState<number>(0);
  const [pptHex, setPptHex] = useState<string>("#ffffff");
  const [heatOn, setHeatOn] = useState<boolean>(false);
  const [rows, setRows] = useState<LabObservationRow[]>([]);
  const [liveReaction, setLiveReaction] = useState<LiveReactionBanner | null>(null);

  const sample = FOOD_SAMPLES[sampleIdx];
  const sceneRef = useRef({ tubeHex, pptAmt, pptHex, heatOn });
  sceneRef.current = { tubeHex, pptAmt, pptHex, heatOn };

  const runBioTest = (testId: string) => {
    let pos = false;
    let title = "";
    let obs = "";
    let inf = "";
    let eq = "";
    let liq = "#e0f2fe";
    let pAmt = 0;
    let pHex = "#ffffff";
    let heat = false;

    if (testId === "molisch") {
      title = "Molisch's Test (α-Naphthol + Conc. H₂SO₄ along walls)";
      pos = sample.hasCarb;
      obs = pos ? "Distinct RED-VIOLET ring forms at the junction of the two liquid layers!" : "No violet ring formed.";
      inf = pos ? "CARBOHYDRATE PRESENT!" : "Carbohydrate absent.";
      eq = "Carbohydrate —(Conc. H₂SO₄)→ Furfural + α-Naphthol → Purple-Violet Ring";
      liq = pos ? "#7e22ce" : "#e0f2fe";
    } else if (testId === "fehling") {
      title = "Fehling's / Benedict's Test (Water Bath)";
      pos = sample.reducingSugar;
      heat = true;
      obs = pos ? "Blue solution turns green → yellow → BRICK-RED precipitate of Cu₂O↓!" : "Remains clear blue (no brick-red Cu₂O).";
      inf = pos ? "REDUCING SUGAR (e.g., Glucose) CONFIRMED!" : "Reducing sugar absent (Starch/Sucrose are non-reducing).";
      eq = "R–CHO + 2Cu²⁺ + 5OH⁻ → R–COO⁻ + Cu₂O↓ (brick-red) + 3H₂O";
      liq = pos ? "#b91c1c" : "#0284c7";
      pAmt = pos ? 0.88 : 0;
      pHex = "#dc2626";
    } else if (testId === "iodine") {
      title = "Iodine Test (Lugol's I₂/KI Solution)";
      pos = sample.hasStarch;
      obs = pos ? "Instant DEEP BLUE-BLACK coloration (amylose–iodine inclusion complex)!" : "Remains yellow-brown (iodine colour only).";
      inf = pos ? "STARCH (Polysaccharide) CONFIRMED!" : "Starch absent.";
      eq = "Amylose (Starch helix) + I₃⁻ → Deep Blue-Black Charge-Transfer Complex";
      liq = pos ? "#1e1b4b" : "#ca8a04";
    } else if (testId === "biuret") {
      title = "Biuret Test (10% NaOH + 2 drops 1% CuSO₄) & Xanthoproteic Test";
      pos = sample.hasProtein;
      obs = pos ? "VIVID VIOLET / PURPLE coloration (Biuret) & yellow→orange with HNO₃/NH₃ (Xanthoproteic)!" : "Stays pale sky-blue (CuSO₄ only).";
      inf = pos ? "PROTEIN (Peptide Bonds –CO–NH–) CONFIRMED!" : "Protein absent.";
      eq = "Peptide Bonds (–CO–NH–) + Cu²⁺ + OH⁻ → Violet Biuret Chelate Complex";
      liq = pos ? "#7c3aed" : "#38bdf8";
    } else if (testId === "fat") {
      title = "Translucent Grease Spot Test & Solubility / Acrolein Test";
      pos = sample.hasFat;
      obs = pos ? "Permanent translucent greasy spot on filter paper; immiscible in water, soluble in CHCl₃; pungent acrolein smell with KHSO₄!" : "Paper dries clean with no translucent grease stain.";
      inf = pos ? "FAT / OIL (Glyceride Lipid) CONFIRMED!" : "Fats/oils absent.";
      eq = "Glycerol (from Fat) —(KHSO₄, heat)→ CH₂=CH–CHO (Acrolein, pungent) + 2 H₂O";
      liq = pos ? "#eab308" : "#e0f2fe";
    }

    setTubeHex(liq);
    setPptAmt(pAmt);
    setPptHex(pHex);
    setHeatOn(heat);
    setRows((prev) => [...prev, { id: `bio-${Date.now()}`, cells: { test: title, obs, inf } }]);
    setLiveReaction({
      title,
      reactants: `${mode === "independent" && !indDone ? sample.label : sample.name} + Reagent`,
      products: pos ? "Positive Biomolecule Colour / Precipitate" : "Negative Result",
      equation: eq,
      conditions: heat ? "Boiling Water Bath" : "Room Temperature",
      observation: obs,
      explanation: inf,
      accentHex: liq,
    });
  };

  const calculations: LabCalculationBlock[] = useMemo(
    () =>
      rows.length === 0
        ? []
        : [
            {
              title: "Biomolecular Classification Summary",
              formula: "Molisch/Fehling/Iodine (Carbohydrates) • Biuret/Xanthoproteic/Ninhydrin (Proteins) • Spot/Acrolein (Fats)",
              substitution: `${rows.length} biochemical assays executed`,
              result: mode === "independent" && !indDone ? "Submit your biomolecule deduction in Independent Mode" : `Confirmed Biomolecule: ${sample.name}`,
            },
          ],
    [rows.length, mode, indDone, sample.name]
  );

  const results: LabResultCard[] = [
    { label: "Detected Biomolecule", value: mode === "independent" && !indDone ? "Pending Submission" : sample.name.split(" (")[0], subtext: `${rows.length} assays logged`, tone: "emerald" },
  ];

  return (
    <ChemistryLabShell
      experimentNumber={17}
      code="C12-E17"
      cbseSection="I"
      sourcePdfRef="NCERT Class XII Chemistry Lab Manual Exp 11.1 (lelm111.pdf pp. 1–11)"
      overviewSummary="Perform characteristic NCERT biochemical tests for Carbohydrates (Molisch's, Fehling's/Benedict's, Iodine), Proteins (Biuret, Xanthoproteic, Ninhydrin), and Fats/Oils (Translucent spot, Solubility, Acrolein) on pure samples and foodstuffs."
      aim="To study characteristic tests of carbohydrates, fats, and proteins in pure samples and detect their presence in given foodstuffs."
      chemicals={[
        { name: "Foodstuff / Pure Samples", spec: "Glucose, Starch (potato), Egg Albumin / Milk (protein), Groundnut Oil / Butter (fat)" },
        { name: "Biochemical Reagents", spec: "Molisch's (α-naphthol + conc. H₂SO₄), Fehling's A+B, Iodine, Biuret (NaOH + 1% CuSO₄), Conc. HNO₃, KHSO₄" },
      ]}
      apparatus={[
        { name: "Test Tubes, Stand, Filter Paper & Water Bath", spec: "Standard biochemistry bench glassware" },
      ]}
      theory={[
        "Carbohydrates give a purple-violet junction ring in Molisch's test; reducing sugars (glucose, fructose) yield brick-red Cu₂O in Fehling's/Benedict's test, whereas starch complexes iodine to deep blue-black.",
        "Proteins containing peptide bonds yield violet Biuret complexes with alkaline Cu²⁺; aromatic amino acids turn yellow with conc. HNO₃ (Xanthoproteic). Fats leave a permanent translucent grease spot and evolve pungent acrolein on heating with KHSO₄.",
      ]}
      equations={[
        { title: "Fehling's Reduction (Reducing Sugar)", equation: "R–CHO + 2 Cu²⁺ + 5 OH⁻ → R–COO⁻ + Cu₂O↓ (brick-red) + 3 H₂O", conditions: "Hot water bath", observation: "Brick-red Cu₂O precipitate" },
        { title: "Biuret Test (Protein)", equation: "Polypeptide (–CO–NH–) + Cu²⁺ + OH⁻ → Violet Chelate Complex", conditions: "10% NaOH + 2 drops 1% CuSO₄", observation: "Violet/purple solution" },
      ]}
      formulae={[
        { name: "Diagnostic Matrix", formula: "Molisch(+) + Fehling(+) = Reducing Sugar;  Iodine(+) = Starch;  Biuret(+) = Protein;  Grease Spot(+) = Fat", units: "Biochemistry", notes: "Verify with confirmatory test" },
      ]}
      procedure={[
        "Select a pure biomolecule or foodstuff extract and run Molisch's test (general carbohydrate screen).",
        "Run Fehling's test in a boiling water bath (brick-red = reducing sugar) and Iodine test (blue-black = starch).",
        "Run Biuret test (violet = proteins) and Translucent Grease Spot / Acrolein test (fats & oils).",
      ]}
      precautions={[
        "Add only 1–2 drops of dilute 1% CuSO₄ in Biuret test — excess CuSO₄ masks the violet colour with blue Cu(OH)₂.",
        "Add conc. H₂SO₄ gently down the inclined test-tube wall in Molisch's test to preserve a sharp violet junction ring.",
      ]}
      sourcesOfError={[
        "Over-adding CuSO₄ in Biuret test or failing to heat Fehling's tube in a water bath.",
      ]}
      vivaQuestions={[
        {
          id: "c12e17-v1",
          topic: "Reducing vs Non-Reducing",
          question: "Why does Glucose give a brick-red Cu₂O precipitate with Fehling's solution while Sucrose and Starch do not?",
          options: ["Glucose is heavier", "Glucose has a free hemiacetal/aldehydic group that reduces Cu²⁺ to Cu₂O, whereas sucrose has both anomeric carbons locked in its glycosidic linkage", "Starch is a protein", "Sucrose destroys CuSO₄"],
          correctIndex: 1,
          modelAnswer: "Reducing sugars possess a free hemiacetal/aldehyde group capable of reducing Cu²⁺ to brick-red Cu₂O; sucrose is non-reducing unless acid-hydrolysed first.",
          explanation: "Core Biomolecules practical viva concept!",
        },
      ]}
      learningMode={mode}
      onChangeLearningMode={setMode}
      guidedSteps={[
        { title: "Confirm Reducing Sugar (Molisch + Fehling)", instruction: "Run Molisch's Test and Fehling's Test on Sample 1 (Glucose).", hint: "Click Molisch's and Fehling's Test.", isComplete: rows.length >= 2 },
        { title: "Confirm Protein or Starch", instruction: "Switch to Egg Albumin (Biuret violet) or Starch (Iodine blue-black) and test.", hint: "Log at least 3 assays.", isComplete: rows.length >= 3 },
      ]}
      guidedCompleted={guidedDone}
      onCompleteGuided={() => setGuidedDone(true)}
      independentChallenge={{
        prompt: "Run the biochemical tests on the selected hidden foodstuff sample and classify its primary biomolecule:",
        selectFields: [
          {
            key: "bio",
            label: "Primary Biomolecule Detected",
            options: [
              { value: "carbohydrate", label: "Reducing Sugar / Carbohydrate (Molisch +, Fehling +)" },
              { value: "starch", label: "Starch Polysaccharide (Molisch +, Iodine Blue-Black)" },
              { value: "protein", label: "Protein (Biuret Violet +)" },
              { value: "fat", label: "Fat / Oil Lipid (Translucent Spot / Acrolein +)" },
            ],
            expectedValue: sample.primaryClass,
            hint: "Use Molisch, Fehling's, Iodine, Biuret, and Fat spot tests systematically.",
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
              badgeText="3D Biomolecules Assay Bench"
              statusPill={heatOn ? "Boiling Water Bath" : pptAmt > 0 ? "Precipitate Formed" : "Ready"}
              initialCamera={{ azimuth: 0.22, elevation: 0.2, distance: 6.4, lookAtY: -0.6 }}
              buildScene={(_scene, root) => {
                const rack = createTestTubeRack3D(2, 0.95);
                rack.position.set(-0.55, -2.4, 0);
                root.add(rack);
                const sTube = createTestTube3D(0.22, 1.9, "#fef9c3", 0.5);
                sTube.group.position.set(-1.02, -2.28, 0);
                root.add(sTube.group);
                const rTube = createTestTube3D(0.25, 2.0, "#e0f2fe", 0.56);
                rTube.group.position.set(-0.08, -2.28, 0);
                root.add(rTube.group);
                const burner = createBunsenBurner3D();
                burner.group.position.set(1.6, -2.4, 0.1);
                root.add(burner.group);

                return (_dt, elapsed) => {
                  const st = sceneRef.current;
                  rTube.setLiquid(0.6, st.tubeHex, 0.88);
                  rTube.setPrecipitate(st.pptAmt, st.pptHex);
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
                  setHeatOn(false);
                  setIndDone(false);
                }}
                className="w-full px-3 py-2 rounded-xl bg-slate-100 border border-slate-200 text-xs font-bold text-slate-900 cursor-pointer"
              >
                {FOOD_SAMPLES.map((s, idx) => (
                  <option key={s.id} value={idx}>
                    {mode === "independent" && !indDone ? `${s.label} (Unknown Foodstuff Extract)` : `${s.label}: ${s.name}`}
                  </option>
                ))}
              </select>

              <div className="grid grid-cols-1 gap-2">
                {[
                  { id: "molisch", label: "Molisch's Test (Carbohydrates — Violet Ring)" },
                  { id: "fehling", label: "Fehling's / Benedict's Test (Reducing Sugars — Brick-Red Cu₂O)" },
                  { id: "iodine", label: "Iodine Test (Starch — Blue-Black Complex)" },
                  { id: "biuret", label: "Biuret & Xanthoproteic Test (Proteins — Violet)" },
                  { id: "fat", label: "Translucent Grease Spot & Acrolein Test (Fats / Oils)" },
                ].map((b) => (
                  <button
                    key={b.id}
                    type="button"
                    onClick={() => runBioTest(b.id)}
                    className="p-2.5 rounded-xl bg-slate-50 hover:bg-emerald-50 border border-slate-200 text-left text-xs font-black text-slate-800 cursor-pointer"
                  >
                    + Run {b.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
      observationColumns={[
        { key: "test", label: "Biochemical Test" },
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
