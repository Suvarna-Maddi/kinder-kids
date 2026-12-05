// framework/chemistry/SystematicSaltAnalysisWorkbench.tsx
// Full CBSE 2026-27 Qualitative Salt Analysis Virtual Laboratory (Class 11 & Class 12).
// Class 11: 13 CBSE Cations × 11 CBSE Anions (As3+ and Cd2+ strictly excluded per CBSE 2026-27).
// Class 12: 13 CBSE Cations × 12 CBSE Anions (adds Oxalate C2O4^2- per CBSE 2026-27).

import React, { useMemo, useRef, useState } from "react";
import { Flame, FlaskConical, Shuffle, CheckCircle2 } from "lucide-react";
import { ThreeLabCanvas } from "../ThreeLabCanvas";
import {
  createTestTube3D,
  createTestTubeRack3D,
  createBunsenBurner3D,
  createReagentBottle3D,
} from "./chemistryApparatus3D";
import {
  CBSE_CATIONS_13,
  getAnionsForClass,
  CationSpec,
  AnionSpec,
} from "./chemistryEngines";
import type { LiveReactionBanner } from "./ChemistryLabShell";

export interface SaltTestLog {
  id: string;
  stage: string;
  testPerformed: string;
  observation: string;
  inference: string;
}

interface SystematicSaltAnalysisWorkbenchProps {
  classYear: 11 | 12;
  saltIndex: number;
  onChangeSaltIndex: (idx: number) => void;
  hideIdentity: boolean;
  onLogTest: (log: SaltTestLog) => void;
  onLiveReactionChange: (banner: LiveReactionBanner) => void;
}

export interface SampleSaltPair {
  label: string;
  formula: string;
  cationId: string;
  anionId: string;
}

export function getSampleSaltsForClass(year: 11 | 12): SampleSaltPair[] {
  const base: SampleSaltPair[] = [
    { label: "Sample A", formula: "NH₄Cl", cationId: "NH4+", anionId: "Cl-" },
    { label: "Sample B", formula: "CuSO₄", cationId: "Cu2+", anionId: "SO4^2-" },
    { label: "Sample C", formula: "Pb(NO₃)₂", cationId: "Pb2+", anionId: "NO3-" },
    { label: "Sample D", formula: "FeCl₃", cationId: "Fe3+", anionId: "Cl-" },
    { label: "Sample E", formula: "Zn(CH₃COO)₂", cationId: "Zn2+", anionId: "CH3COO-" },
    { label: "Sample F", formula: "BaCl₂", cationId: "Ba2+", anionId: "Cl-" },
    { label: "Sample G", formula: "CaCO₃ / Na₂CO₃ (Soluble CO₃²⁻ + Ca²⁺)", cationId: "Ca2+", anionId: "CO3^2-" },
    { label: "Sample H", formula: "NiSO₄", cationId: "Ni2+", anionId: "SO4^2-" },
    { label: "Sample I", formula: "Al₂(SO₄)₃", cationId: "Al3+", anionId: "SO4^2-" },
    { label: "Sample J", formula: "MgSO₄", cationId: "Mg2+", anionId: "SO4^2-" },
    { label: "Sample K", formula: "Sr(NO₃)₂", cationId: "Sr2+", anionId: "NO3-" },
    { label: "Sample L", formula: "MnCl₂", cationId: "Mn2+", anionId: "Cl-" },
    { label: "Sample M", formula: "Co(NO₃)₂", cationId: "Co2+", anionId: "NO3-" },
    { label: "Sample N", formula: "NH₄Br", cationId: "NH4+", anionId: "Br-" },
    { label: "Sample O", formula: "KI / NH₄I", cationId: "NH4+", anionId: "I-" },
    { label: "Sample P", formula: "Na₂SO₃ / (NH₄)₂SO₃", cationId: "NH4+", anionId: "SO3^2-" },
    { label: "Sample Q", formula: "(NH₄)₂S", cationId: "NH4+", anionId: "S^2-" },
    { label: "Sample R", formula: "NH₄NO₂", cationId: "NH4+", anionId: "NO2-" },
    { label: "Sample S", formula: "(NH₄)₃PO₄", cationId: "NH4+", anionId: "PO4^3-" },
  ];
  if (year === 12) {
    base.splice(2, 0, {
      label: "Sample C12-Ox",
      formula: "(NH₄)₂C₂O₄ (Ammonium Oxalate)",
      cationId: "NH4+",
      anionId: "C2O4^2-",
    });
  }
  return base;
}

export const SystematicSaltAnalysisWorkbench: React.FC<SystematicSaltAnalysisWorkbenchProps> = ({
  classYear,
  saltIndex,
  onChangeSaltIndex,
  hideIdentity,
  onLogTest,
  onLiveReactionChange,
}) => {
  const salts = useMemo(() => getSampleSaltsForClass(classYear), [classYear]);
  const anions = useMemo(() => getAnionsForClass(classYear), [classYear]);
  const activePair = salts[saltIndex % salts.length];

  const activeCation: CationSpec =
    CBSE_CATIONS_13.find((c) => c.id === activePair.cationId) ?? CBSE_CATIONS_13[0];
  const activeAnion: AnionSpec =
    anions.find((a) => a.id === activePair.anionId) ?? anions[0];

  const [activeTab, setActiveTab] = useState<"prelim" | "anion" | "cation">("prelim");
  const [tubeColor, setTubeColor] = useState<string>(activeCation.saltColorHex);
  const [pptAmount, setPptAmount] = useState<number>(0);
  const [pptColor, setPptColor] = useState<string>("#ffffff");
  const [bubbleLevel, setBubbleLevel] = useState<number>(0);
  const [bubbleColor, setBubbleColor] = useState<string>("#f8fafc");
  const [flameOn, setFlameOn] = useState<boolean>(false);
  const [flameColor, setFlameColor] = useState<string>("#38bdf8");
  const [lastFeedback, setLastFeedback] = useState<string>(
    "Select a preliminary, anion group, or cation group reagent to test the salt sample."
  );

  const sceneRef = useRef({
    tubeColor,
    pptAmount,
    pptColor,
    bubbleLevel,
    bubbleColor,
    flameOn,
    flameColor,
    saltColor: activeCation.saltColorHex,
  });
  sceneRef.current = {
    tubeColor,
    pptAmount,
    pptColor,
    bubbleLevel,
    bubbleColor,
    flameOn,
    flameColor,
    saltColor: activeCation.saltColorHex,
  };

  const runTest = (opts: {
    stage: string;
    testName: string;
    obs: string;
    inf: string;
    eq: string;
    reactants: string;
    products: string;
    conditions: string;
    liquidHex: string;
    pptAmt?: number;
    pptHex?: string;
    bub?: number;
    bubHex?: string;
    burner?: boolean;
    burnerHex?: string;
  }) => {
    setTubeColor(opts.liquidHex);
    setPptAmount(opts.pptAmt ?? 0);
    setPptColor(opts.pptHex ?? "#ffffff");
    setBubbleLevel(opts.bub ?? 0);
    setBubbleColor(opts.bubHex ?? "#f8fafc");
    setFlameOn(!!opts.burner);
    setFlameColor(opts.burnerHex ?? "#38bdf8");
    setLastFeedback(`${opts.testName}: ${opts.obs} ⇒ ${opts.inf}`);

    onLogTest({
      id: `salt-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      stage: opts.stage,
      testPerformed: opts.testName,
      observation: opts.obs,
      inference: opts.inf,
    });

    onLiveReactionChange({
      title: opts.testName,
      reactants: opts.reactants,
      products: opts.products,
      equation: opts.eq,
      conditions: opts.conditions,
      observation: opts.obs,
      explanation: opts.inf,
      accentHex: opts.pptAmt ? opts.pptHex : opts.liquidHex,
    });
  };

  return (
    <div className="space-y-4">
      {/* Sample Selector Strip */}
      <div className="bg-white rounded-2xl border border-slate-200 p-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <FlaskConical className="w-4 h-4 text-emerald-600" />
          <span className="text-xs font-black text-slate-800">
            Salt Sample ({classYear === 11 ? "13 Cations × 11 Anions" : "13 Cations × 12 Anions incl. C₂O₄²⁻"}):
          </span>
          <select
            value={saltIndex}
            onChange={(e) => {
              const next = parseInt(e.target.value, 10);
              onChangeSaltIndex(next);
              const nextPair = salts[next % salts.length];
              const nextCat = CBSE_CATIONS_13.find((c) => c.id === nextPair.cationId) ?? CBSE_CATIONS_13[0];
              setTubeColor(nextCat.saltColorHex);
              setPptAmount(0);
              setBubbleLevel(0);
              setFlameOn(false);
            }}
            className="px-2.5 py-1.5 rounded-xl bg-slate-100 border border-slate-200 text-xs font-bold text-slate-900 cursor-pointer"
          >
            {salts.map((s, idx) => (
              <option key={s.label} value={idx}>
                {hideIdentity ? `${s.label} (Unknown Salt #${idx + 1})` : `${s.label}: ${s.formula}`}
              </option>
            ))}
          </select>
        </div>

        <button
          type="button"
          onClick={() => {
            const next = (saltIndex + 1) % salts.length;
            onChangeSaltIndex(next);
            setPptAmount(0);
            setBubbleLevel(0);
            setFlameOn(false);
          }}
          className="px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-emerald-700 text-white text-xs font-black flex items-center gap-1.5 cursor-pointer"
        >
          <Shuffle className="w-3.5 h-3.5" />
          <span>Next Unknown Salt</span>
        </button>
      </div>

      {/* 3D Salt Analysis Bench + Systematic Reagent Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-6">
          <ThreeLabCanvas
            badgeText={`3D Qualitative Salt Analysis • Class ${classYear} CBSE`}
            statusPill={flameOn ? "Bunsen Burner Active" : pptAmount > 0 ? "Precipitate Formed" : bubbleLevel > 0 ? "Gas Evolving" : "Ready"}
            initialCamera={{ azimuth: 0.22, elevation: 0.2, distance: 6.8, lookAtY: -0.6 }}
            buildScene={(_scene, root) => {
              const rack = createTestTubeRack3D(3, 0.78);
              rack.position.set(-0.55, -2.4, 0);
              root.add(rack);

              // Tube 1: Original Salt Solution (O.S.)
              const osTube = createTestTube3D(0.22, 1.9, activeCation.saltColorHex, 0.52);
              osTube.group.position.set(-1.33, -2.28, 0);
              root.add(osTube.group);

              // Tube 2: Active Reaction Test Tube
              const activeTube = createTestTube3D(0.24, 2.0, activeCation.saltColorHex, 0.55);
              activeTube.group.position.set(-0.55, -2.28, 0);
              root.add(activeTube.group);

              // Tube 3: Confirmatory Reagent Tube
              const confTube = createTestTube3D(0.22, 1.9, "#e0f2fe", 0.35);
              confTube.group.position.set(0.23, -2.28, 0);
              root.add(confTube.group);

              // Bunsen Burner on the right for dry heating & flame tests
              const burner = createBunsenBurner3D();
              burner.group.position.set(1.75, -2.4, 0.1);
              root.add(burner.group);

              // Reagent Bottles behind rack
              const bottle1 = createReagentBottle3D("#fef08a", true);
              bottle1.position.set(-1.5, -2.4, -1.2);
              root.add(bottle1);
              const bottle2 = createReagentBottle3D("#bfdbfe", false);
              bottle2.position.set(-0.6, -2.4, -1.2);
              root.add(bottle2);
              const bottle3 = createReagentBottle3D("#fca5a5", true);
              bottle3.position.set(0.3, -2.4, -1.2);
              root.add(bottle3);

              return (dt, elapsed) => {
                const st = sceneRef.current;
                osTube.setLiquid(0.5, st.saltColor, 0.75);
                activeTube.setLiquid(0.58, st.tubeColor, 0.82);
                activeTube.setPrecipitate(st.pptAmount, st.pptColor);
                activeTube.setBubbling(st.bubbleLevel, st.bubbleColor);
                activeTube.animateBubbles(dt, elapsed);

                burner.setFlame(st.flameOn ? 0.9 : 0, st.flameColor);
                burner.animateFlame(elapsed);
              };
            }}
          />
        </div>

        {/* Systematic Stage Selector & Reagent Buttons */}
        <div className="lg:col-span-6 bg-white rounded-2xl border border-slate-200 p-4 flex flex-col justify-between gap-3">
          <div className="space-y-3">
            {/* Stage Tabs */}
            <div className="grid grid-cols-3 gap-1.5 bg-slate-100 p-1 rounded-xl">
              {(
                [
                  { id: "prelim", label: "1. Preliminary" },
                  { id: "anion", label: "2. Anion Tests" },
                  { id: "cation", label: "3. Cation Groups" },
                ] as const
              ).map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setActiveTab(t.id)}
                  className={`py-1.5 px-2 rounded-lg text-xs font-black cursor-pointer transition-all ${
                    activeTab === t.id ? "bg-emerald-600 text-white shadow-xs" : "text-slate-600"
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            {activeTab === "prelim" && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() =>
                    runTest({
                      stage: "Preliminary",
                      testName: "Physical Appearance & Colour",
                      obs: `Salt colour: ${activeCation.saltColorLabel}.`,
                      inf:
                        activeCation.saltColorHex !== "#f8fafc"
                          ? `Coloured salt suggests transition-metal cation (${activeCation.symbol}).`
                          : "White/colourless salt — Cu²⁺, Fe³⁺, Ni²⁺, Co²⁺, Mn²⁺ likely absent.",
                      eq: "Physical inspection (d–d electronic transitions in transition-metal cations)",
                      reactants: "Solid salt sample",
                      products: "Visual observation",
                      conditions: "Daylight inspection",
                      liquidHex: activeCation.saltColorHex,
                    })
                  }
                  className="p-2.5 rounded-xl bg-slate-50 hover:bg-emerald-50 border border-slate-200 text-left text-xs font-bold cursor-pointer"
                >
                  Inspect Colour & Physical State
                </button>

                <button
                  type="button"
                  onClick={() =>
                    runTest({
                      stage: "Preliminary",
                      testName: "Platinum Wire Flame Test (Conc. HCl paste)",
                      obs: activeCation.flameLabel,
                      inf: activeCation.flameColorHex
                        ? `Characteristic atomic emission flame indicates ${activeCation.symbol}.`
                        : "Cu²⁺, Ba²⁺, Sr²⁺, Ca²⁺ likely absent (no coloured flame).",
                      eq: "Mⁿ⁺ + heat → M* → M + hν (characteristic emission spectrum)",
                      reactants: "Salt + Conc. HCl paste on Pt wire",
                      products: "Excited metal vapour emission",
                      conditions: "Non-luminous Bunsen flame",
                      liquidHex: activeCation.saltColorHex,
                      burner: true,
                      burnerHex: activeCation.flameColorHex ?? "#38bdf8",
                    })
                  }
                  className="p-2.5 rounded-xl bg-orange-50 hover:bg-orange-100 border border-orange-200 text-left text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                >
                  <Flame className="w-3.5 h-3.5 text-orange-600 shrink-0" />
                  <span>Perform Bunsen Flame Test</span>
                </button>

                <button
                  type="button"
                  onClick={() =>
                    runTest({
                      stage: "Preliminary",
                      testName: "Water Solubility & Original Solution (O.S.)",
                      obs: "Salt dissolves cleanly in distilled water / warm dil. HCl to form clear O.S.",
                      inf: "Original Solution (O.S.) is ready for wet anion & cation group analysis.",
                      eq: "MX(s) + H₂O(l) → Mⁿ⁺(aq) + Xⁿ⁻(aq)",
                      reactants: "Salt + Distilled Water",
                      products: "Clear Aqueous Original Solution (O.S.)",
                      conditions: "Room temperature / gentle warming",
                      liquidHex: activeCation.saltColorHex === "#f8fafc" ? "#e0f2fe" : activeCation.saltColorHex,
                    })
                  }
                  className="p-2.5 rounded-xl bg-sky-50 hover:bg-sky-100 border border-sky-200 text-left text-xs font-bold sm:col-span-2 cursor-pointer"
                >
                  Prepare Clear Original Solution (O.S.) in Distilled Water
                </button>
              </div>
            )}

            {activeTab === "anion" && (
              <div className="space-y-2">
                <div className="text-[11px] font-bold text-slate-500">
                  Test Anion Groups Sequentially (Dil. H₂SO₄ → Conc. H₂SO₄ → Independent → Confirmatory):
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      const hit = activeAnion.prelimTestKey === "dil_h2so4";
                      runTest({
                        stage: "Anion Group",
                        testName: "Dilute H₂SO₄ Test (CO₃²⁻, S²⁻, SO₃²⁻, NO₂⁻)",
                        obs: hit ? activeAnion.prelimObservation : "No gas evolution or effervescence observed.",
                        inf: hit
                          ? `Dil. H₂SO₄ group positive — indicates ${activeAnion.symbol} (${activeAnion.name}).`
                          : "CO₃²⁻, S²⁻, SO₃²⁻, NO₂⁻ absent. Proceed to Conc. H₂SO₄ test.",
                        eq: hit ? activeAnion.equation : "No reaction with dilute H₂SO₄",
                        reactants: "Salt + Dilute H₂SO₄",
                        products: hit ? `Gas from ${activeAnion.symbol}` : "No gas",
                        conditions: "Room temp / gentle warming",
                        liquidHex: "#e0f2fe",
                        bub: hit && activeAnion.effervescence ? 0.9 : 0,
                        bubHex: activeAnion.gasColorHex ?? "#f8fafc",
                      });
                    }}
                    className="p-2.5 rounded-xl bg-slate-50 hover:bg-emerald-50 border border-slate-200 text-left text-xs font-bold cursor-pointer"
                  >
                    + Add Dilute H₂SO₄
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      const hit = activeAnion.prelimTestKey === "conc_h2so4";
                      runTest({
                        stage: "Anion Group",
                        testName: "Conc. H₂SO₄ Test (Cl⁻, Br⁻, I⁻, NO₃⁻, CH₃COO⁻" + (classYear === 12 ? ", C₂O₄²⁻)" : ")"),
                        obs: hit ? activeAnion.prelimObservation : "No characteristic vapours or fumes with conc. H₂SO₄.",
                        inf: hit
                          ? `Conc. H₂SO₄ group positive — indicates ${activeAnion.symbol} (${activeAnion.name}).`
                          : "Conc. H₂SO₄ group anions absent. Test Independent Group (SO₄²⁻, PO₄³⁻).",
                        eq: hit ? activeAnion.equation : "No volatile acid displaced",
                        reactants: "Salt + Conc. H₂SO₄",
                        products: hit ? `Vapours from ${activeAnion.symbol}` : "No fumes",
                        conditions: "Careful warming",
                        liquidHex: "#fef9c3",
                        bub: hit ? 0.8 : 0,
                        bubHex: activeAnion.gasColorHex ?? "#f8fafc",
                        burner: true,
                      });
                    }}
                    className="p-2.5 rounded-xl bg-amber-50 hover:bg-amber-100 border border-amber-200 text-left text-xs font-bold cursor-pointer"
                  >
                    + Add Conc. H₂SO₄ (Warm)
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      const isSO4 = activeAnion.id === "SO4^2-";
                      const isPO4 = activeAnion.id === "PO4^3-";
                      const hit = isSO4 || isPO4;
                      runTest({
                        stage: "Anion Group",
                        testName: "Independent Group (BaCl₂ + HCl / Ammonium Molybdate)",
                        obs: hit ? activeAnion.confirmatoryObservation : "No insoluble BaSO₄ ppt and no canary-yellow molybdate ppt.",
                        inf: hit
                          ? `${activeAnion.symbol} (${activeAnion.name}) confirmed in Independent Group!`
                          : "SO₄²⁻ and PO₄³⁻ absent.",
                        eq: hit ? activeAnion.equation : "No precipitate formed",
                        reactants: "O.S. + BaCl₂ / Ammonium Molybdate",
                        products: hit ? `${activeAnion.name} precipitate` : "Clear solution",
                        conditions: "Acidic medium",
                        liquidHex: "#e0f2fe",
                        pptAmt: hit ? 0.85 : 0,
                        pptHex: activeAnion.confirmatoryColorHex,
                      });
                    }}
                    className="p-2.5 rounded-xl bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 text-left text-xs font-bold cursor-pointer"
                  >
                    Test Independent Group (SO₄²⁻ / PO₄³⁻)
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      runTest({
                        stage: "Anion Confirmatory",
                        testName: `Confirmatory Test (${activeAnion.confirmatoryReagent})`,
                        obs: activeAnion.confirmatoryObservation,
                        inf: `CONFIRMED ANION: ${activeAnion.symbol} (${activeAnion.name})!`,
                        eq: activeAnion.equation,
                        reactants: `O.S. + ${activeAnion.confirmatoryReagent}`,
                        products: `${activeAnion.name} confirmatory complex / ppt`,
                        conditions: "NCERT Confirmatory Procedure",
                        liquidHex: activeAnion.confirmatoryColorHex,
                        pptAmt: 0.78,
                        pptHex: activeAnion.confirmatoryColorHex,
                      })
                    }
                    className="p-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-left text-xs font-black flex items-center justify-between cursor-pointer"
                  >
                    <span>Run Anion Confirmatory Test</span>
                    <CheckCircle2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}

            {activeTab === "cation" && (
              <div className="space-y-2">
                <div className="text-[11px] font-bold text-slate-500">
                  Run Cation Group Reagents in Strict NCERT Order (Group 0 → I → II → III → IV → V → VI):
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
                  {(
                    [
                      { grp: "Group 0", label: "Grp 0: NaOH (NH₄⁺)" },
                      { grp: "Group I", label: "Grp I: Dil. HCl (Pb²⁺)" },
                      { grp: "Group II", label: "Grp II: HCl+H₂S (Cu²⁺)" },
                      { grp: "Group III", label: "Grp III: NH₄Cl+NH₄OH" },
                      { grp: "Group IV", label: "Grp IV: +H₂S (Zn/Mn/Ni/Co)" },
                      { grp: "Group V", label: "Grp V: (NH₄)₂CO₃ (Ba/Sr/Ca)" },
                      { grp: "Group VI", label: "Grp VI: Na₂HPO₄ (Mg²⁺)" },
                    ] as const
                  ).map((g) => (
                    <button
                      key={g.grp}
                      type="button"
                      onClick={() => {
                        const hit = activeCation.group === g.grp;
                        runTest({
                          stage: "Cation Group",
                          testName: `${g.grp} Reagent (${g.label})`,
                          obs: hit ? activeCation.groupObservation : `No precipitate / no positive reaction in ${g.grp}.`,
                          inf: hit
                            ? `${g.grp} POSITIVE — ${activeCation.symbol} (${activeCation.name}) present! Perform confirmatory test.`
                            : `${g.grp} cations absent — proceed to next group.`,
                          eq: hit ? activeCation.equation : `Q_sp < K_sp for ${g.grp} (no precipitation)`,
                          reactants: `O.S. + ${g.label}`,
                          products: hit ? `${activeCation.name} group precipitate` : "Clear filtrate",
                          conditions: "Selective K_sp group precipitation",
                          liquidHex: activeCation.saltColorHex === "#f8fafc" ? "#e0f2fe" : activeCation.saltColorHex,
                          pptAmt: hit ? 0.85 : 0,
                          pptHex: activeCation.groupPptColorHex,
                          bub: hit && g.grp === "Group 0" ? 0.75 : 0,
                        });
                      }}
                      className="p-2 rounded-xl bg-slate-50 hover:bg-emerald-50 border border-slate-200 text-left text-[11px] font-bold cursor-pointer"
                    >
                      {g.label}
                    </button>
                  ))}

                  <button
                    type="button"
                    onClick={() =>
                      runTest({
                        stage: "Cation Confirmatory",
                        testName: `Cation Confirmatory (${activeCation.confirmatoryReagent})`,
                        obs: activeCation.confirmatoryObservation,
                        inf: `CONFIRMED CATION: ${activeCation.symbol} (${activeCation.name})!`,
                        eq: activeCation.equation,
                        reactants: `Group Solution + ${activeCation.confirmatoryReagent}`,
                        products: `${activeCation.name} characteristic complex/ppt`,
                        conditions: "NCERT Confirmatory Test",
                        liquidHex: activeCation.confirmatoryColorHex,
                        pptAmt: 0.88,
                        pptHex: activeCation.confirmatoryColorHex,
                      })
                    }
                    className="p-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-left text-[11px] font-black col-span-2 cursor-pointer"
                  >
                    ✓ Run Cation Confirmatory Test ({activeCation.group})
                  </button>
                </div>
              </div>
            )}
          </div>

          <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-800 leading-relaxed">
            <strong>Bench Observation:</strong> {lastFeedback}
          </div>
        </div>
      </div>
    </div>
  );
};
