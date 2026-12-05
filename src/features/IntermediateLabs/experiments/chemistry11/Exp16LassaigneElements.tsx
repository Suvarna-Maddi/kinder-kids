// experiments/chemistry11/Exp16LassaigneElements.tsx
// CBSE 2026-27 Section F.2 | NCERT Class 11 Lab Manual Exp 7.2 (kelm207.pdf pp. 38-43)
// Detection of Extra Elements — Nitrogen, Sulphur, and Chlorine (Halogens) in Organic Compounds (Lassaigne's Test).

import React, { useMemo, useRef, useState } from "react";
import { ThreeLabCanvas } from "../../framework/ThreeLabCanvas";
import { ChemistryLabShell, LiveReactionBanner } from "../../framework/chemistry/ChemistryLabShell";
import { createTestTube3D, createTestTubeRack3D, createBunsenBurner3D } from "../../framework/chemistry/chemistryApparatus3D";
import type { LabObservationRow, LabCalculationBlock, LabResultCard } from "../../framework/PhysicsLabShell";

interface OrganicUnknown {
  id: string;
  label: string;
  name: string;
  hasN: boolean;
  hasS: boolean;
  halogen: "Cl" | "Br" | "I" | null;
}

const ORGANIC_SAMPLES: OrganicUnknown[] = [
  { id: "urea", label: "Compound A", name: "Urea / Aniline (Contains Nitrogen)", hasN: true, hasS: false, halogen: null },
  { id: "thiourea", label: "Compound B", name: "Thiourea (Contains Both N & S)", hasN: true, hasS: true, halogen: null },
  { id: "chlorobenzene", label: "Compound C", name: "Chloroacetamide / p-Dichlorobenzene (Contains Chlorine)", hasN: false, hasS: false, halogen: "Cl" },
  { id: "sulfanilic", label: "Compound D", name: "Thiophenol / Cysteine (Contains Sulphur)", hasN: false, hasS: true, halogen: null },
  { id: "chloroaniline", label: "Compound E", name: "p-Chloroaniline (Contains Nitrogen & Chlorine)", hasN: true, hasS: false, halogen: "Cl" },
];

export const Exp16LassaigneElements: React.FC = () => {
  const [mode, setMode] = useState<"guided" | "independent">("guided");
  const [guidedDone, setGuidedDone] = useState(false);
  const [indDone, setIndDone] = useState(false);

  const [sampleIdx, setSampleIdx] = useState<number>(0);
  const [extractReady, setExtractReady] = useState<boolean>(false);
  const [tubeHex, setTubeHex] = useState<string>("#e0f2fe");
  const [pptAmt, setPptAmt] = useState<number>(0);
  const [pptHex, setPptHex] = useState<string>("#ffffff");
  const [burnerOn, setBurnerOn] = useState<boolean>(false);
  const [rows, setRows] = useState<LabObservationRow[]>([]);
  const [liveReaction, setLiveReaction] = useState<LiveReactionBanner | null>(null);

  const sample = ORGANIC_SAMPLES[sampleIdx];
  const sceneRef = useRef({ tubeHex, pptAmt, pptHex, burnerOn });
  sceneRef.current = { tubeHex, pptAmt, pptHex, burnerOn };

  const logAction = (test: string, obs: string, inf: string, banner: LiveReactionBanner) => {
    setRows((prev) => [...prev, { id: `las-${Date.now()}-${Math.random()}`, cells: { test, obs, inf } }]);
    setLiveReaction(banner);
  };

  const prepareLassaigne = () => {
    setExtractReady(true);
    setBurnerOn(true);
    setTubeHex("#e0f2fe");
    setPptAmt(0);
    logAction(
      "Preparation of Sodium Fusion Extract (Lassaigne's Extract)",
      "Organic compound fused with clean Na metal in ignition tube, plunged red-hot into distilled water, boiled & filtered to clear alkaline filtrate.",
      "Covalent N, S, X converted into ionic NaCN, Na₂S, NaX in aqueous solution.",
      {
        title: "Sodium Fusion (Lassaigne's Extract)",
        reactants: "Organic Compound (C, N, S, X) + Metallic Na (fused)",
        products: "Ionic NaCN, Na₂S, NaX in aqueous alkaline extract",
        equation: "Na + C + N → NaCN;   2Na + S → Na₂S;   Na + X → NaX",
        conditions: "Red-hot ignition tube plunged into distilled water & filtered",
        observation: "Clear colourless alkaline Sodium Fusion Extract (SFE) obtained.",
        explanation: "Organic elements are covalently bound and cannot respond to ionic reagents until converted into water-soluble sodium salts.",
        accentHex: "#38bdf8",
      }
    );
  };

  const testNitrogen = () => {
    setBurnerOn(true);
    if (sample.hasN && sample.hasS) {
      setTubeHex("#991b1b");
      setPptAmt(0.35);
      setPptHex("#7f1d1d");
      logAction(
        "Test for Nitrogen (SFE + Fresh FeSO₄ + Boil + Conc. H₂SO₄ / FeCl₃)",
        "Blood-red coloration [Fe(SCN)]²⁺ appears (N and S both present formed NaSCN!).",
        "Both Nitrogen AND Sulphur present together!",
        {
          title: "Nitrogen + Sulphur Blood-Red Test",
          reactants: "NaSCN (from N + S) + Fe³⁺",
          products: "[Fe(SCN)]²⁺ (Blood-Red Complex)",
          equation: "Na + C + N + S → NaSCN;   Fe³⁺ + SCN⁻ → [Fe(SCN)]²⁺ (blood-red)",
          conditions: "Acidified SFE + FeSO₄/FeCl₃",
          observation: "Intense blood-red coloration confirms BOTH N and S!",
          explanation: "With excess Na metal, NaSCN breaks into NaCN + Na₂S allowing separate Prussian blue & black PbS tests.",
          accentHex: "#991b1b",
        }
      );
    } else if (sample.hasN) {
      setTubeHex("#1e3a8a");
      setPptAmt(0.85);
      setPptHex("#1e3a8a");
      logAction(
        "Test for Nitrogen (SFE + Fresh FeSO₄ + Boil + Conc. H₂SO₄ / FeCl₃)",
        "Deep Prussian Blue precipitate / coloration Fe₄[Fe(CN)₆]₃ appears!",
        "NITROGEN (N) CONFIRMED!",
        {
          title: "Prussian Blue Test for Nitrogen",
          reactants: "NaCN + FeSO₄ + FeCl₃ + H₂SO₄",
          products: "Ferric ferrocyanide Fe₄[Fe(CN)₆]₃↓ (Prussian Blue)",
          equation: "6CN⁻ + Fe²⁺ → [Fe(CN)₆]⁴⁻;   3[Fe(CN)₆]⁴⁻ + 4Fe³⁺ → Fe₄[Fe(CN)₆]₃↓ (Prussian blue)",
          conditions: "Alkaline boiling then acidification with H₂SO₄",
          observation: "Distinct Prussian blue precipitate confirms Nitrogen.",
          explanation: "Ionic CN⁻ complexes Fe²⁺ to ferrocyanide, which reacts with Fe³⁺ to form Prussian blue.",
          accentHex: "#1e3a8a",
        }
      );
    } else {
      setTubeHex("#fef08a");
      setPptAmt(0);
      logAction(
        "Test for Nitrogen (SFE + Fresh FeSO₄ + Conc. H₂SO₄)",
        "No Prussian blue or blood-red colour (pale yellow solution only).",
        "Nitrogen is ABSENT.",
        {
          title: "Nitrogen Test — Negative",
          reactants: "SFE + FeSO₄ + H₂SO₄",
          products: "No ferrocyanide formed",
          equation: "No CN⁻ present in extract",
          conditions: "Acidified SFE",
          observation: "Solution stays pale yellow — no Prussian blue.",
          explanation: "Absence of CN⁻ confirms no Nitrogen in the organic compound.",
          accentHex: "#eab308",
        }
      );
    }
  };

  const testSulphur = () => {
    setBurnerOn(false);
    if (sample.hasS) {
      setTubeHex("#6d28d9");
      setPptAmt(0.82);
      setPptHex("#0f172a");
      logAction(
        "Test for Sulphur (Lead Acetate + CH₃COOH / Sodium Nitroprusside)",
        "Black PbS precipitate with Lead acetate AND purple-violet colour with Sodium nitroprusside!",
        "SULPHUR (S) CONFIRMED!",
        {
          title: "Lead Acetate & Nitroprusside Tests for Sulphur",
          reactants: "Na₂S + (CH₃COO)₂Pb  /  Na₂[Fe(CN)₅NO]",
          products: "PbS↓ (black)  /  Na₄[Fe(CN)₅NOS] (violet)",
          equation: "S²⁻ + Pb²⁺ → PbS↓ (black);   S²⁻ + [Fe(CN)₅NO]²⁻ → [Fe(CN)₅NOS]⁴⁻ (violet)",
          conditions: "Acetic acid medium / neutral SFE",
          observation: "Black precipitate of PbS and vivid violet colour confirm Sulphur.",
          explanation: "Ionic S²⁻ reacts instantly with Pb²⁺ and nitroprusside ion.",
          accentHex: "#6d28d9",
        }
      );
    } else {
      setTubeHex("#e0f2fe");
      setPptAmt(0);
      logAction(
        "Test for Sulphur (Lead Acetate / Sodium Nitroprusside)",
        "No black PbS precipitate and no violet colour.",
        "Sulphur is ABSENT.",
        {
          title: "Sulphur Test — Negative",
          reactants: "SFE + Lead Acetate / Nitroprusside",
          products: "No sulphide reaction",
          equation: "No S²⁻ ions present",
          conditions: "Room temperature",
          observation: "Solution stays clear — no black ppt or violet tint.",
          explanation: "No ionic S²⁻ detected in Sodium Fusion Extract.",
          accentHex: "#94a3b8",
        }
      );
    }
  };

  const testChlorine = () => {
    setBurnerOn(true);
    if (sample.halogen === "Cl") {
      setTubeHex("#e0f2fe");
      setPptAmt(0.88);
      setPptHex("#f8fafc");
      logAction(
        "Test for Chlorine (Boil SFE with Conc. HNO₃ + Add AgNO₃ + Check NH₄OH solubility)",
        "Curdy white precipitate of AgCl formed, which dissolves completely in NH₄OH!",
        "CHLORINE (Cl) CONFIRMED!",
        {
          title: "Silver Nitrate Test for Chlorine",
          reactants: "NaCl (in boiled HNO₃-acidified SFE) + AgNO₃",
          products: "AgCl↓ (curdy white, soluble in NH₄OH)",
          equation: "Cl⁻ + Ag⁺ → AgCl↓ (white);   AgCl + 2NH₄OH → [Ag(NH₃)₂]Cl (soluble) + 2H₂O",
          conditions: "Boiled with conc. HNO₃ first (to expel HCN/H₂S if N/S present)",
          observation: "Curdy white precipitate completely soluble in NH₄OH confirms Chlorine.",
          explanation: "Boiling with conc. HNO₃ destroys interfering NaCN/Na₂S before AgNO₃ addition.",
          accentHex: "#f8fafc",
        }
      );
    } else {
      setTubeHex("#e0f2fe");
      setPptAmt(0);
      logAction(
        "Test for Chlorine (Conc. HNO₃ boil + AgNO₃)",
        "No curdy white/yellow silver halide precipitate formed.",
        "Chlorine / Halogens ABSENT.",
        {
          title: "Halogen Test — Negative",
          reactants: "Boiled HNO₃-acidified SFE + AgNO₃",
          products: "No AgX precipitate",
          equation: "No halide ions (Cl⁻, Br⁻, I⁻) present",
          conditions: "Acidified with conc. HNO₃",
          observation: "Clear colourless solution — no precipitate.",
          explanation: "Absence of AgCl/AgBr/AgI confirms no halogen.",
          accentHex: "#94a3b8",
        }
      );
    }
  };

  const expectedCode = `${sample.hasN ? "N" : ""}${sample.hasS ? "S" : ""}${sample.halogen ? "Cl" : ""}`;

  const calculations: LabCalculationBlock[] = useMemo(
    () =>
      rows.length === 0
        ? []
        : [
            {
              title: "Elemental Composition Deduction (Lassaigne's Extract)",
              formula: "Covalent Organic Compound —(Na Fusion)→ Ionic NaCN / Na₂S / NaCl",
              substitution: `Tests completed: ${rows.length} on ${mode === "independent" && !indDone ? sample.label : sample.name}`,
              result: `Detected Extra Elements: ${sample.hasN ? "Nitrogen (N) " : ""}${sample.hasS ? "Sulphur (S) " : ""}${sample.halogen ? "Chlorine (Cl)" : ""}`.trim(),
            },
          ],
    [rows.length, mode, indDone, sample]
  );

  const results: LabResultCard[] = [
    { label: "Sodium Fusion Extract", value: extractReady ? "Prepared ✓" : "Pending", subtext: "Converts covalent N, S, Cl to ionic salts", tone: "blue" },
    {
      label: "Detected Elements",
      value: rows.length >= 3 || indDone ? expectedCode.split("").join(", ").replace("C, l", "Cl") : "Run All 3 Tests",
      subtext: mode === "independent" && !indDone ? "Submit independent deduction" : sample.name,
      tone: "emerald",
    },
  ];

  return (
    <ChemistryLabShell
      experimentNumber={16}
      code="C11-E16"
      cbseSection="F.2"
      sourcePdfRef="NCERT Class XI Chemistry Lab Manual Exp 7.2 (kelm207.pdf pp. 38–43)"
      overviewSummary="Prepare Lassaigne's Sodium Fusion Extract (educational virtual simulation) and detect Nitrogen (Prussian blue), Sulphur (black PbS / violet nitroprusside), and Chlorine (curdy white AgCl soluble in NH₄OH) in organic compounds."
      aim="To detect the presence of extra elements — Nitrogen (N), Sulphur (S), and Chlorine (Cl) — in a given organic compound by Lassaigne's test."
      chemicals={[
        { name: "Organic Compound Sample", spec: "Urea, Thiourea, Chloroacetamide, Thiophenol, or p-Chloroaniline" },
        { name: "Metallic Sodium (Virtual Simulation)", spec: "Educational digital fusion into ionic NaCN, Na₂S, NaCl" },
        { name: "Diagnostic Reagents", spec: "Fresh FeSO₄, Conc. H₂SO₄, FeCl₃, Lead acetate, Sodium nitroprusside, Conc. HNO₃, AgNO₃, NH₄OH" },
      ]}
      apparatus={[
        { name: "Ignition Tubes, Porcelain Mortar & Bunsen Burner", spec: "For preparing Sodium Fusion Extract" },
        { name: "Test Tubes, Stand & Funnel", spec: "For filtering and testing SFE aliquots" },
      ]}
      theory={[
        "Elements like N, S, and Cl in organic molecules are covalently bonded and do not react with aqueous ionic reagents. Fusing with sodium metal converts them into water-soluble ionic NaCN, Na₂S, and NaCl (Lassaigne's extract).",
        "Before testing halogens with AgNO₃, the extract MUST be boiled with conc. HNO₃ to decompose any NaCN (→ HCN↑) and Na₂S (→ H₂S↑), which would otherwise give interfering white AgCN or black Ag₂S precipitates.",
      ]}
      equations={[
        { title: "Nitrogen (Prussian Blue)", equation: "3[Fe(CN)₆]⁴⁻ + 4Fe³⁺ → Fe₄[Fe(CN)₆]₃↓ (Prussian blue)", conditions: "Fresh FeSO₄ + boil + dil. H₂SO₄", observation: "Deep Prussian blue precipitate" },
        { title: "Sulphur (Nitroprusside & PbS)", equation: "S²⁻ + [Fe(CN)₅NO]²⁻ → [Fe(CN)₅NOS]⁴⁻ (violet);   Pb²⁺ + S²⁻ → PbS↓ (black)", conditions: "Neutral / Acetic acid", observation: "Violet colour / Black PbS precipitate" },
        { title: "Chlorine (Silver Nitrate)", equation: "Cl⁻ + Ag⁺ → AgCl↓ (curdy white) —(NH₄OH)→ [Ag(NH₃)₂]⁺ (soluble)", conditions: "Boil SFE with conc. HNO₃ first", observation: "Curdy white ppt completely soluble in NH₄OH" },
      ]}
      formulae={[
        { name: "Fusion Conversion", formula: "Organic (C,N,S,Cl) + Na → NaCN + Na₂S + NaCl", units: "Ionic Extract", notes: "Alkaline aqueous filtrate" },
      ]}
      procedure={[
        "Prepare Lassaigne's Sodium Fusion Extract (SFE) digitally by fusing the organic compound with sodium and filtering the boiled aqueous extract.",
        "Part 1 (Nitrogen): Boil SFE with freshly prepared FeSO₄, cool, acidify with H₂SO₄ (+ drop FeCl₃), and check for Prussian blue (or blood-red if both N & S are present).",
        "Part 2 (Sulphur): Test SFE with acetic acid + lead acetate (black PbS) and with freshly prepared sodium nitroprusside (purple-violet).",
        "Part 3 (Chlorine): Boil SFE thoroughly with conc. HNO₃ to expel HCN/H₂S, cool, add AgNO₃ (curdy white AgCl), and verify complete solubility in NH₄OH.",
      ]}
      precautions={[
        "Always perform sodium fusion strictly under teacher supervision (handled safely here as a digital simulation).",
        "Always boil SFE with conc. HNO₃ before testing for halogens whenever N or S may be present.",
      ]}
      sourcesOfError={[
        "Omitting the conc. HNO₃ boiling step causes NaCN to form false white AgCN precipitate mimicking AgCl.",
      ]}
      vivaQuestions={[
        {
          id: "c11e16-v1",
          topic: "Halogen Interference",
          question: "Why must Lassaigne's extract be boiled with concentrated HNO₃ before adding AgNO₃ to test for halogens?",
          options: ["To cool the tube", "To decompose interfering NaCN and Na₂S into volatile HCN and H₂S gases so AgCN/Ag₂S do not precipitate", "To oxidise Cl⁻ to Cl₂", "To dissolve AgCl"],
          correctIndex: 1,
          modelAnswer: "NaCN forms white AgCN and Na₂S forms black Ag₂S with AgNO₃; boiling with conc. HNO₃ expels them as HCN↑ and H₂S↑.",
          explanation: "Without this step, nitrogen-containing compounds give a false-positive white precipitate for chlorine!",
        },
        {
          id: "c11e16-v2",
          topic: "N & S Together",
          question: "What colour is obtained in the Nitrogen test when BOTH Nitrogen and Sulphur are present in an organic compound (like Thiourea)?",
          options: ["Prussian blue", "Blood-red coloration due to [Fe(SCN)]²⁺", "Canary yellow", "Emerald green"],
          correctIndex: 1,
          modelAnswer: "Na + C + N + S forms NaSCN, which reacts with Fe³⁺ to produce blood-red [Fe(SCN)]²⁺.",
          explanation: "Using excess sodium breaks NaSCN into NaCN + Na₂S so N and S can be confirmed individually.",
        },
      ]}
      learningMode={mode}
      onChangeLearningMode={setMode}
      guidedSteps={[
        { title: "Prepare Sodium Fusion Extract (SFE)", instruction: "Click '1. Prepare Lassaigne's Extract (Na Fusion)' first.", hint: "Prepare SFE before testing elements.", isComplete: extractReady },
        { title: "Run All 3 Extra-Element Tests (N, S, Cl)", instruction: "Test the SFE systematically for Nitrogen, Sulphur, and Chlorine.", hint: "Run all 3 tests (≥ 4 total log entries).", isComplete: rows.length >= 4 },
      ]}
      guidedCompleted={guidedDone}
      onCompleteGuided={() => setGuidedDone(true)}
      independentChallenge={{
        prompt: "Prepare Lassaigne's extract for the selected unknown organic compound, run the N, S, and Cl tests, and select the exact extra element(s) present:",
        selectFields: [
          {
            key: "el",
            label: "Detected Extra Element(s)",
            options: [
              { value: "N", label: "Nitrogen (N) only" },
              { value: "NS", label: "Both Nitrogen (N) & Sulphur (S)" },
              { value: "Cl", label: "Chlorine (Cl) only" },
              { value: "S", label: "Sulphur (S) only" },
              { value: "NCl", label: "Nitrogen (N) & Chlorine (Cl)" },
            ],
            expectedValue: expectedCode,
            hint: "Check Prussian blue (N), blood-red (N+S), black PbS/violet (S), and white AgCl soluble in NH₄OH (Cl).",
          },
        ],
      }}
      independentPassed={indDone}
      onIndependentPassed={() => setIndDone(true)}
      liveReaction={liveReaction}
      renderVirtualLab={() => (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          <div className="lg:col-span-7">
            <ThreeLabCanvas
              badgeText="3D Lassaigne's Sodium Fusion Lab"
              statusPill={extractReady ? "SFE Ready ✓" : "Prepare SFE First"}
              initialCamera={{ azimuth: 0.22, elevation: 0.2, distance: 6.4, lookAtY: -0.6 }}
              buildScene={(_scene, root) => {
                const rack = createTestTubeRack3D(2, 0.9);
                rack.position.set(-0.6, -2.4, 0);
                root.add(rack);

                const sfeTube = createTestTube3D(0.22, 1.9, "#e0f2fe", 0.55);
                sfeTube.group.position.set(-1.05, -2.28, 0);
                root.add(sfeTube.group);

                const rxnTube = createTestTube3D(0.24, 2.0, "#e0f2fe", 0.55);
                rxnTube.group.position.set(-0.15, -2.28, 0);
                root.add(rxnTube.group);

                const burner = createBunsenBurner3D();
                burner.group.position.set(1.5, -2.4, 0.1);
                root.add(burner.group);

                return (_dt, elapsed) => {
                  const st = sceneRef.current;
                  rxnTube.setLiquid(0.6, st.tubeHex, 0.88);
                  rxnTube.setPrecipitate(st.pptAmt, st.pptHex);
                  burner.setFlame(st.burnerOn ? 0.8 : 0, 0x38bdf8);
                  burner.animateFlame(elapsed);
                };
              }}
            />
          </div>

          <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-4 flex flex-col justify-between gap-3">
            <div className="space-y-3">
              <select
                value={sampleIdx}
                onChange={(e) => {
                  setSampleIdx(parseInt(e.target.value, 10));
                  setExtractReady(false);
                  setRows([]);
                  setTubeHex("#e0f2fe");
                  setPptAmt(0);
                  setIndDone(false);
                }}
                className="w-full px-3 py-2 rounded-xl bg-slate-100 border border-slate-200 text-xs font-bold text-slate-900 cursor-pointer"
              >
                {ORGANIC_SAMPLES.map((s, idx) => (
                  <option key={s.id} value={idx}>
                    {mode === "independent" && !indDone ? `${s.label} (Unknown Organic Compound)` : `${s.label}: ${s.name}`}
                  </option>
                ))}
              </select>

              <button
                type="button"
                onClick={prepareLassaigne}
                className="w-full py-2.5 px-3 rounded-xl bg-slate-900 hover:bg-emerald-700 text-white text-xs font-black cursor-pointer"
              >
                1. Prepare Lassaigne's Sodium Fusion Extract (SFE)
              </button>

              <div className="grid grid-cols-1 gap-2">
                <button
                  type="button"
                  disabled={!extractReady}
                  onClick={testNitrogen}
                  className="py-2.5 px-3 rounded-xl bg-blue-50 hover:bg-blue-100 disabled:opacity-40 border border-blue-200 text-blue-950 text-xs font-black text-left cursor-pointer"
                >
                  2. Test for Nitrogen (FeSO₄ + Boil + H₂SO₄ / FeCl₃)
                </button>
                <button
                  type="button"
                  disabled={!extractReady}
                  onClick={testSulphur}
                  className="py-2.5 px-3 rounded-xl bg-purple-50 hover:bg-purple-100 disabled:opacity-40 border border-purple-200 text-purple-950 text-xs font-black text-left cursor-pointer"
                >
                  3. Test for Sulphur (Lead Acetate & Sodium Nitroprusside)
                </button>
                <button
                  type="button"
                  disabled={!extractReady}
                  onClick={testChlorine}
                  className="py-2.5 px-3 rounded-xl bg-emerald-50 hover:bg-emerald-100 disabled:opacity-40 border border-emerald-200 text-emerald-950 text-xs font-black text-left cursor-pointer"
                >
                  4. Test for Chlorine (Conc. HNO₃ Boil + AgNO₃ + NH₄OH)
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
      observationColumns={[
        { key: "test", label: "Lassaigne's Test Step" },
        { key: "obs", label: "Observed Colour / Precipitate" },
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
