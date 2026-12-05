// experiments/chemistry12/Exp01ColloidalSols.tsx
// CBSE 2026-27 Section A.1 | NCERT Class 12 Lab Manual Exp 1.1 (lelm101.pdf pp. 1-3)
// Preparation of One Lyophilic Sol (Starch / Egg Albumin / Gum) and One Lyophobic Sol (Fe(OH)3 / Al(OH)3).

import React, { useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { ThreeLabCanvas } from "../../framework/ThreeLabCanvas";
import { ChemistryLabShell } from "../../framework/chemistry/ChemistryLabShell";
import { createBeaker3D, createBunsenBurner3D, createTripodStand3D } from "../../framework/chemistry/chemistryApparatus3D";
import type { LabObservationRow, LabCalculationBlock, LabResultCard } from "../../framework/PhysicsLabShell";

const SOLS = [
  {
    id: "starch",
    type: "Lyophilic Sol",
    name: "Starch Sol (1% w/v)",
    colorHex: "#f1f5f9",
    opacity: 0.72,
    needsBoiling: true,
    equation: "Starch paste + Boiling H₂O —(stir & cool)→ Opalescent Starch Sol (reversible, stable)",
    observation: "Translucent opalescent whitish sol; shows bright Tyndall light beam; reversible & stable.",
  },
  {
    id: "egg_albumin",
    type: "Lyophilic Sol",
    name: "Egg Albumin Sol",
    colorHex: "#fef9c3",
    opacity: 0.74,
    needsBoiling: false,
    equation: "Egg white + 5% NaCl(aq) —(cold stirring, DO NOT HEAT)→ Pale Yellow Albumin Sol",
    observation: "Opalescent pale-yellow protein sol (cold 5% NaCl avoids thermal coagulation!).",
  },
  {
    id: "gum",
    type: "Lyophilic Sol",
    name: "Gum Arabic Sol",
    colorHex: "#fde68a",
    opacity: 0.72,
    needsBoiling: true,
    equation: "Fine Gum powder + Warm H₂O (60°C) → Translucent Amber Gum Sol",
    observation: "Smooth stable translucent sol exhibiting clear Tyndall cone.",
  },
  {
    id: "feoh3",
    type: "Lyophobic Sol",
    name: "Ferric Hydroxide Sol — Fe(OH)₃",
    colorHex: "#7f1d1d",
    opacity: 0.88,
    needsBoiling: true,
    equation: "FeCl₃(aq) + 3 H₂O(boiling) → Fe(OH)₃(sol, wine-red) + 3 HCl(aq)",
    observation: "Deep wine-red / reddish-brown positively charged Fe(OH)₃ sol via hydrolysis of 2% FeCl₃.",
  },
  {
    id: "aloh3",
    type: "Lyophobic Sol",
    name: "Aluminium Hydroxide Sol — Al(OH)₃",
    colorHex: "#e2e8f0",
    opacity: 0.82,
    needsBoiling: true,
    equation: "AlCl₃(aq) + 3 H₂O(boiling) → Al(OH)₃(sol, white) + 3 HCl(aq)",
    observation: "Milky-white positively charged Al(OH)₃ sol; requires dialysis to remove HCl.",
  },
];

export const Exp01ColloidalSols: React.FC = () => {
  const [mode, setMode] = useState<"guided" | "independent">("guided");
  const [guidedDone, setGuidedDone] = useState(false);
  const [indDone, setIndDone] = useState(false);

  const [solId, setSolId] = useState("feoh3");
  const [tempC, setTempC] = useState<number>(25);
  const [addedDrops, setAddedDrops] = useState<number>(0);
  const [tyndallOn, setTyndallOn] = useState<boolean>(false);
  const [rows, setRows] = useState<LabObservationRow[]>([]);

  const sol = SOLS.find((s) => s.id === solId) ?? SOLS[3];
  const isOverheatedAlbumin = sol.id === "egg_albumin" && tempC > 45;
  const readyTemp = sol.needsBoiling ? tempC >= 90 : tempC <= 35;
  const solFormed = readyTemp && addedDrops >= 10 && !isOverheatedAlbumin;

  const sceneRef = useRef({ solFormed, hex: sol.colorHex, opacity: sol.opacity, tempC, tyndallOn, coagulated: isOverheatedAlbumin });
  sceneRef.current = { solFormed, hex: sol.colorHex, opacity: sol.opacity, tempC, tyndallOn, coagulated: isOverheatedAlbumin };

  const recordSol = () => {
    setRows((prev) => [
      ...prev,
      {
        id: `sol-${Date.now()}`,
        cells: {
          sol: sol.name,
          kind: sol.type,
          temp: `${tempC}°C`,
          tyndall: tyndallOn ? "Bright Tyndall Cone ✓" : "Not tested",
          obs: sol.observation,
        },
      },
    ]);
  };

  const calculations: LabCalculationBlock[] = useMemo(
    () =>
      rows.length === 0
        ? []
        : [
            {
              title: "Colloidal Sol Classification & Stability",
              formula: "Particle size: 1 nm – 1000 nm (exhibits Tyndall scattering & Brownian motion)",
              substitution: `Prepared ${rows.length} colloidal sol(s): ${rows.map((r) => r.cells.sol).join(", ")}`,
              result: "Lyophilic sols are solvent-loving & reversible; Lyophobic sols (Fe(OH)₃, Al(OH)₃) require hydrolysis + dialysis.",
            },
          ],
    [rows]
  );

  const results: LabResultCard[] = [
    { label: "Active Colloid", value: sol.name, subtext: sol.type, tone: "emerald" },
    { label: "Preparation Status", value: isOverheatedAlbumin ? "COAGULATED!" : solFormed ? "Sol Formed ✓" : "In Progress", subtext: tyndallOn ? "Tyndall Beam Visible" : "Switch laser to verify Tyndall effect", tone: "blue" },
  ];

  return (
    <ChemistryLabShell
      experimentNumber={1}
      code="C12-E01"
      cbseSection="A.1"
      sourcePdfRef="NCERT Class XII Chemistry Lab Manual Exp 1.1 (lelm101.pdf pp. 1–3)"
      overviewSummary="Prepare both a Lyophilic Sol (Starch, Egg Albumin, or Gum) and a Lyophobic Sol (Ferric Hydroxide or Aluminium Hydroxide) via NCERT hydrolysis/dispersion procedures and verify colloidal nature with a 3D Tyndall beam."
      aim="To prepare (a) a lyophilic sol (starch / egg albumin / gum) and (b) a lyophobic sol (ferric hydroxide / aluminium hydroxide)."
      chemicals={[
        { name: "Starch / Egg Albumin / Gum Powder", spec: "1 g for 100 mL lyophilic sol" },
        { name: "2% Ferric Chloride (FeCl₃) / AlCl₃ Solution", spec: "10 mL added dropwise to 100 mL boiling water" },
        { name: "5% NaCl Solution & Distilled Water", spec: "Cold 5% NaCl for Egg Albumin dispersion" },
      ]}
      apparatus={[
        { name: "250 mL Conical Flask / Beaker & Glass Rod", spec: "Steamed clean borosilicate glassware" },
        { name: "Tripod Stand, Wire Gauze, Bunsen Burner & Dropper", spec: "Controlled dropwise addition" },
        { name: "Laser Pointer (Tyndall Test)", spec: "Confirms 1–1000 nm colloidal scattering" },
      ]}
      theory={[
        "Lyophilic (solvent-loving) sols such as starch, gum, and egg albumin form directly by dispersing solute in water; they are stable and reversible. Note: Egg albumin MUST be prepared in cold 5% NaCl — heating coagulates protein!",
        "Lyophobic (solvent-hating) sols like Fe(OH)₃ are prepared by dropwise hydrolysis of 2% FeCl₃ in boiling distilled water: FeCl₃ + 3H₂O → Fe(OH)₃(sol) + 3HCl. By-product HCl must later be removed by dialysis to prevent coagulation.",
      ]}
      equations={[
        { title: "Hydrolysis Preparation of Wine-Red Fe(OH)₃ Sol", equation: "FeCl₃(aq) + 3 H₂O(boiling) → Fe(OH)₃(wine-red sol) + 3 HCl(aq)", conditions: "Dropwise 2% FeCl₃ into boiling distilled water", observation: "Clear deep wine-red colloidal sol showing strong Tyndall scattering." },
        { title: "Hydrolysis Preparation of Al(OH)₃ Sol", equation: "AlCl₃(aq) + 3 H₂O(boiling) → Al(OH)₃(white sol) + 3 HCl(aq)", conditions: "Boiling distilled water", observation: "Milky translucent white sol." },
      ]}
      formulae={[
        { name: "Colloidal Size Range", formula: "1 nm ≤ d ≤ 1000 nm", units: "nm", notes: "Scatters visible light (Tyndall Effect)" },
      ]}
      procedure={[
        "Lyophilic (Starch): Make a thin paste of 1 g soluble starch in cold water, pour slowly into 100 mL boiling water with constant stirring, boil 2 min, cool and filter.",
        "Lyophilic (Egg Albumin): Mix egg white with 100 mL cold 5% NaCl solution gently (DO NOT HEAT, or albumin coagulates!).",
        "Lyophobic (Fe(OH)₃): Boil 100 mL distilled water in a steamed conical flask and add 10 mL of 2% FeCl₃ dropwise while heating until deep wine-red colour develops.",
        "Shine a light beam laterally through the beaker to confirm the bright Tyndall cone characteristic of colloids.",
      ]}
      precautions={[
        "Steam-clean the conical flask before preparing Fe(OH)₃ sol — ionic traces immediately coagulate lyophobic sols.",
        "NEVER heat Egg Albumin sol — heat denatures and coagulates the protein.",
        "Remove HCl from Fe(OH)₃ sol promptly by dialysis to maintain colloidal stability.",
      ]}
      sourcesOfError={[
        "Using unboiled tap water (containing Ca²⁺/Mg²⁺ electrolytes) coagulates Fe(OH)₃ sol prematurely.",
      ]}
      vivaQuestions={[
        {
          id: "c12e1-v1",
          topic: "Dialysis Necessity",
          question: "Why must HCl formed during the preparation of Fe(OH)₃ sol be removed by dialysis?",
          options: ["HCl evaporates", "Excess HCl electrolyte destabilises and coagulates the lyophobic Fe(OH)₃ sol", "HCl turns it blue", "It freezes water"],
          correctIndex: 1,
          modelAnswer: "HCl provides Cl⁻ counter-ions that neutralise the positive charge on Fe(OH)₃ colloidal particles, causing coagulation if not dialysed out.",
          explanation: "Lyophobic sols are highly sensitive to electrolyte concentration.",
        },
        {
          id: "c12e1-v2",
          topic: "Egg Albumin",
          question: "Why is 5% cold NaCl solution used instead of boiling water to prepare Egg Albumin sol?",
          options: ["Salt makes it yellow", "Boiling coagulates egg albumin protein, whereas cold 5% NaCl aids dispersion", "Water doesn't dissolve albumin", "NaCl lowers pH to 1"],
          correctIndex: 1,
          modelAnswer: "Protein denatures and coagulates upon heating; dilute cold NaCl keeps albumin nicely dispersed.",
          explanation: "Important NCERT distinction between Starch (needs boiling) and Egg Albumin (must stay cold).",
        },
      ]}
      learningMode={mode}
      onChangeLearningMode={setMode}
      guidedSteps={[
        { title: "Prepare Lyophobic Fe(OH)₃ Sol", instruction: "Select Fe(OH)₃ Sol, heat water to ≥ 95°C, add ≥ 10 drops of 2% FeCl₃, turn on Tyndall laser, and record.", hint: "Heat to ≥95°C, add ≥10 drops, and record Fe(OH)₃.", isComplete: rows.some((r) => String(r.cells.kind).includes("Lyophobic")) },
        { title: "Prepare a Lyophilic Sol (Starch or Egg Albumin)", instruction: "Switch to Starch Sol (boil) or Egg Albumin (keep cold ≤30°C!), add solute, verify Tyndall cone, and record.", hint: "Record at least 1 Lyophilic sol.", isComplete: rows.some((r) => String(r.cells.kind).includes("Lyophilic")) },
      ]}
      guidedCompleted={guidedDone}
      onCompleteGuided={() => setGuidedDone(true)}
      independentChallenge={{
        prompt: "Classify the key NCERT principles of Lyophilic vs Lyophobic sols:",
        selectFields: [
          {
            key: "fe_charge",
            label: "What is the electrical charge & colour of Fe(OH)₃ sol prepared by hydrolysis?",
            options: [
              { value: "pos_red", label: "Positively charged, deep wine-red sol" },
              { value: "neg_blue", label: "Negatively charged, blue sol" },
              { value: "neutral_clear", label: "Uncharged, clear true solution" },
            ],
            expectedValue: "pos_red",
            hint: "Fe(OH)₃ preferentially adsorbs Fe³⁺ ions giving positive charge and wine-red colour.",
          },
          {
            key: "alb",
            label: "Egg albumin sol must be prepared at:",
            options: [
              { value: "cold", label: "Room temperature / cold 5% NaCl (heating coagulates it)" },
              { value: "boil", label: "100°C boiling water" },
            ],
            expectedValue: "cold",
            hint: "Heating denatures and precipitates egg white protein.",
          },
        ],
      }}
      independentPassed={indDone}
      onIndependentPassed={() => setIndDone(true)}
      liveReaction={{
        title: `${sol.name} (${sol.type})`,
        reactants: sol.id === "feoh3" ? "2% FeCl₃ + Boiling Distilled Water" : `${sol.name} dispersed phase + Dispersion medium`,
        products: isOverheatedAlbumin ? "Coagulated White Protein Clumps!" : `${sol.name} (Colloidal Dispersion)`,
        equation: sol.equation,
        conditions: `T = ${tempC}°C • Added = ${addedDrops} drops • Tyndall Laser: ${tyndallOn ? "ON" : "OFF"}`,
        observation: isOverheatedAlbumin ? "ERROR: Egg albumin coagulated due to excessive heating! Lower temp ≤ 35°C." : solFormed ? sol.observation : "Adjust temperature and add ≥ 10 drops of reagent.",
        explanation: "Colloidal particles (1–1000 nm) scatter light cleanly via the Tyndall effect.",
        accentHex: sol.colorHex,
      }}
      renderVirtualLab={() => (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          <div className="lg:col-span-7">
            <ThreeLabCanvas
              badgeText={`3D Colloid Preparation • ${sol.type}`}
              statusPill={isOverheatedAlbumin ? "COAGULATED!" : solFormed ? `${sol.name} Ready ✓` : `T = ${tempC}°C`}
              initialCamera={{ azimuth: 0.24, elevation: 0.2, distance: 6.4, lookAtY: -0.35 }}
              buildScene={(_scene, root) => {
                const tripod = createTripodStand3D(1.25);
                tripod.position.set(0, -2.4, 0);
                root.add(tripod);

                const burner = createBunsenBurner3D();
                burner.group.position.set(0, -2.4, 0);
                root.add(burner.group);

                const beaker = createBeaker3D(0.72, 1.45, "#e0f2fe", 0.68);
                beaker.group.position.set(0, -1.08, 0);
                root.add(beaker.group);

                // Tyndall Laser Beam cylinder passing through beaker
                const beamMat = new THREE.MeshBasicMaterial({ color: 0xfef08a, transparent: true, opacity: 0.55 });
                const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.11, 3.6, 16), beamMat);
                beam.rotation.z = Math.PI / 2;
                beam.position.set(0, -0.55, 0);
                beam.visible = false;
                root.add(beam);

                return (_dt, elapsed) => {
                  const st = sceneRef.current;
                  burner.setFlame(st.tempC > 30 ? 0.5 + ((st.tempC - 30) / 75) * 0.5 : 0, 0x38bdf8);
                  burner.animateFlame(elapsed);
                  beaker.setLiquid(0.68, st.solFormed ? st.hex : "#e0f2fe", st.solFormed ? st.opacity : 0.45);
                  beaker.setPrecipitate(st.coagulated ? 0.85 : 0, "#ffffff");
                  beam.visible = st.tyndallOn && st.solFormed;
                };
              }}
            />
          </div>

          <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-4 flex flex-col justify-between gap-3">
            <div className="space-y-3">
              <select
                value={solId}
                onChange={(e) => {
                  setSolId(e.target.value);
                  setAddedDrops(0);
                  setTyndallOn(false);
                  setTempC(25);
                }}
                className="w-full px-3 py-2 rounded-xl bg-slate-100 border border-slate-200 text-xs font-bold text-slate-900 cursor-pointer"
              >
                {SOLS.map((s) => (
                  <option key={s.id} value={s.id}>
                    [{s.type}] {s.name}
                  </option>
                ))}
              </select>

              <label className="block text-xs font-bold text-slate-700">
                Water Bath / Burner Temperature: <span className="font-mono text-orange-700">{tempC}°C</span>
                <input type="range" min={20} max={100} step={5} value={tempC} onChange={(e) => setTempC(parseInt(e.target.value, 10))} className="w-full accent-orange-600 mt-1" />
              </label>

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setAddedDrops((d) => Math.min(20, d + 5))}
                  className="py-2 rounded-xl bg-slate-900 hover:bg-emerald-700 text-white text-xs font-black cursor-pointer"
                >
                  + Add 5 Drops Solute ({addedDrops}/10)
                </button>
                <button
                  type="button"
                  onClick={() => setTyndallOn((v) => !v)}
                  className={`py-2 rounded-xl border text-xs font-black cursor-pointer ${tyndallOn ? "bg-amber-500 text-white border-amber-500" : "bg-amber-50 border-amber-300 text-amber-900"}`}
                >
                  {tyndallOn ? "Tyndall Laser: ON" : "Test Tyndall Beam"}
                </button>
              </div>
            </div>

            <button
              type="button"
              disabled={!solFormed}
              onClick={recordSol}
              className="w-full px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-40 text-white text-xs font-black cursor-pointer"
            >
              Record Prepared Colloidal Sol
            </button>
          </div>
        </div>
      )}
      observationColumns={[
        { key: "sol", label: "Colloidal Sol" },
        { key: "kind", label: "Classification" },
        { key: "temp", label: "Prep Temp", align: "right" },
        { key: "tyndall", label: "Tyndall Test" },
        { key: "obs", label: "Appearance & Stability" },
      ]}
      observationRows={rows}
      onDeleteRow={(id) => setRows((prev) => prev.filter((r) => r.id !== id))}
      onClearRows={() => setRows([])}
      calculations={calculations}
      results={results}
    />
  );
};
