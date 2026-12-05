// experiments/chemistry12/Exp12InorganicChromatography.tsx
// CBSE 2026-27 Section E.2 | NCERT Class 12 Lab Manual Exp 5.2 (lelm105.pdf pp. 4-6)
// Separation of Constituents Present in an Inorganic Mixture Containing Two Cations by Paper Chromatography.

import React, { useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { ThreeLabCanvas } from "../../framework/ThreeLabCanvas";
import { ChemistryLabShell } from "../../framework/chemistry/ChemistryLabShell";
import { createBeaker3D } from "../../framework/chemistry/chemistryApparatus3D";
import { computeChromatographySpots } from "../../framework/chemistry/chemistryEngines";
import type { LabObservationRow, LabCalculationBlock, LabResultCard } from "../../framework/PhysicsLabShell";

export const Exp12InorganicChromatography: React.FC = () => {
  const [mode, setMode] = useState<"guided" | "independent">("guided");
  const [guidedDone, setGuidedDone] = useState(false);
  const [indDone, setIndDone] = useState(false);

  const [pair, setPair] = useState<"pb_cu_cations" | "co_ni_cations">("pb_cu_cations");
  const [runProgress, setRunProgress] = useState<number>(0);
  const [sprayedDeveloper, setSprayedDeveloper] = useState<boolean>(false);
  const [rows, setRows] = useState<LabObservationRow[]>([]);

  const frontCm = Number(((12.0 * runProgress) / 100).toFixed(2));
  const spots = useMemo(() => computeChromatographySpots(pair, Math.max(0.1, frontCm)), [pair, frontCm]);

  const sceneRef = useRef({ runProgress, sprayedDeveloper, spots });
  sceneRef.current = { runProgress, sprayedDeveloper, spots };

  const recordBands = () => {
    setRows(
      spots.map((s) => ({
        id: `ic-${s.id}-${Date.now()}`,
        cells: {
          cation: s.name,
          dIon: `${s.distanceCm.toFixed(2)} cm`,
          dSolvent: `${frontCm.toFixed(2)} cm`,
          rf: s.rfTrue.toFixed(2),
        },
      }))
    );
  };

  const calculations: LabCalculationBlock[] = useMemo(
    () =>
      rows.length === 0
        ? []
        : spots.map((s) => ({
            title: `Cation R_f Calculation — ${s.name.split(" (")[0]}`,
            formula: "R_f = d_cation / d_solvent_front",
            substitution: `${s.distanceCm.toFixed(2)} cm / ${frontCm.toFixed(2)} cm`,
            result: `R_f = ${s.rfTrue.toFixed(2)} (Large ΔR_f = ${Math.abs(spots[1].rfTrue - spots[0].rfTrue).toFixed(2)} enables crisp separation!)`,
          })),
    [rows.length, spots, frontCm]
  );

  const results: LabResultCard[] = spots.map((s, idx) => ({
    label: s.name.split(" (")[0],
    value: `R_f = ${s.rfTrue.toFixed(2)}`,
    subtext: s.name,
    tone: idx === 0 ? "emerald" : "blue",
  }));

  return (
    <ChemistryLabShell
      experimentNumber={12}
      code="C12-E12"
      cbseSection="E.2"
      sourcePdfRef="NCERT Class XII Chemistry Lab Manual Exp 5.2 (lelm105.pdf pp. 4–6)"
      overviewSummary="Separate an inorganic mixture containing two cations with a large difference in R_f values (Pb²⁺ + Cu²⁺ or Ni²⁺ + Co²⁺) by ascending paper chromatography and reveal the colourless spots using a specific spraying/developing reagent."
      aim="To separate the constituents present in an inorganic mixture containing two cations (having a large difference in R_f values) by paper chromatography and determine their R_f values."
      chemicals={[
        { name: "Cation Mixture Solution", spec: "Pb²⁺ + Cu²⁺ nitrate solution OR Ni²⁺ + Co²⁺ chloride solution" },
        { name: "Eluting Solvent", spec: "90% Ethanol + 10% 5 M HCl (or Acetone + HCl)" },
        { name: "Developing Reagent (Locating Spray)", spec: "K₂CrO₄ / K₄[Fe(CN)₆] / NH₃ vapour + DMG to visualise colourless spots" },
      ]}
      apparatus={[
        { name: "Whatman No. 1 Strip & Glass Jar", spec: "Ascending chromatography chamber" },
        { name: "Fine Capillary Tube & Reagent Atomiser", spec: "For spotting & spraying locating reagent" },
      ]}
      theory={[
        "Inorganic cations form chloro-complexes of differing polarity in ethanol/HCl eluent, giving widely separated R_f values (e.g., Pb²⁺ R_f ≈ 0.24 vs Cu²⁺ R_f ≈ 0.76).",
        "Because many inorganic ions are colourless or faint on white filter paper, a locating/developing reagent (H₂S, K₂CrO₄, K₄[Fe(CN)₆], or NH₃ + DMG) is sprayed after drying to reveal crisp coloured bands.",
      ]}
      equations={[
        { title: "Spot Visualisation Reactions", equation: "Pb²⁺ + CrO₄²⁻ → PbCrO₄↓ (yellow);   2Cu²⁺ + [Fe(CN)₆]⁴⁻ → Cu₂[Fe(CN)₆]↓ (chocolate-brown);   Ni²⁺ + 2DMG → [Ni(DMG)₂] (rosy-red)", conditions: "Sprayed onto dried chromatogram", observation: "Two cleanly resolved coloured cation zones." },
      ]}
      formulae={[
        { name: "Retention Factor", formula: "R_f = d_cation / d_solvent_front", units: "Unitless", notes: "Large ΔR_f ensures clean resolution" },
      ]}
      procedure={[
        "Spot the mixed two-cation solution on the pencil baseline of a Whatman No. 1 strip and dry.",
        "Develop by ascending chromatography in Ethanol/HCl eluent until the solvent front climbs 12 cm.",
        "Remove and dry the chromatogram, then spray with the locating reagent (K₂CrO₄ / NH₃ + DMG) to visualise the separated cation bands.",
        "Measure distances from the pencil baseline and compute R_f for both cations.",
      ]}
      precautions={[
        "Dry the strip thoroughly before spraying the locating reagent so bands do not bleed.",
        "Never let the spotted baseline submerge into the eluent solvent.",
      ]}
      sourcesOfError={[
        "Forgetting to spray the locating developer leaves colourless Pb²⁺ bands invisible.",
      ]}
      vivaQuestions={[
        {
          id: "c12e12-v1",
          topic: "Locating Reagent",
          question: "Why is a developing/locating reagent sprayed onto the dried paper strip in inorganic cation chromatography?",
          options: ["To wash off the ions", "To react with colourless/faint separated cations and convert them into distinctly coloured visible bands", "To measure pH", "To dissolve cellulose"],
          correctIndex: 1,
          modelAnswer: "Many cations (like Pb²⁺) are colourless on paper; spraying K₂CrO₄ / H₂S / DMG turns them into bright coloured spots so their distances can be measured.",
          explanation: "Without a locating reagent, colourless ions cannot be located to compute R_f.",
        },
      ]}
      learningMode={mode}
      onChangeLearningMode={setMode}
      guidedSteps={[
        { title: "Develop Strip to 100%", instruction: "Advance the eluent front to 100% (12.0 cm).", hint: "Slide Eluent Development to 100%.", isComplete: runProgress >= 95 },
        { title: "Spray Locating Reagent & Record R_f", instruction: "Click 'Spray Developing Reagent' to reveal both separated cation bands, then record their R_f values.", hint: "Spray developer and click Record.", isComplete: rows.length >= 2 },
      ]}
      guidedCompleted={guidedDone}
      onCompleteGuided={() => setGuidedDone(true)}
      independentChallenge={{
        prompt: "If the eluent climbs 12.0 cm and the two separated cations Pb²⁺ and Cu²⁺ travel 2.88 cm and 9.12 cm respectively, calculate both R_f values.",
        numericFields: [
          { key: "pb", label: "R_f of Pb²⁺", unit: "unitless", expected: 0.24, tolerance: 0.03, hint: "2.88 / 12.0" },
          { key: "cu", label: "R_f of Cu²⁺", unit: "unitless", expected: 0.76, tolerance: 0.03, hint: "9.12 / 12.0" },
        ],
      }}
      independentPassed={indDone}
      onIndependentPassed={() => setIndDone(true)}
      liveReaction={{
        title: `Inorganic Two-Cation Separation (${pair === "pb_cu_cations" ? "Pb²⁺ & Cu²⁺" : "Ni²⁺ & Co²⁺"})`,
        reactants: "Two-Cation Mixture + Ethanol/HCl Eluent",
        products: sprayedDeveloper ? "Visualised Cation Zones Ready for R_f Measurement" : "Separated Invisible Zones (Spray Developer!)",
        equation: "R_f = d_cation / d_solvent_front",
        conditions: `Front = ${frontCm.toFixed(1)} cm • Developer Sprayed: ${sprayedDeveloper ? "YES" : "NO"}`,
        observation: sprayedDeveloper ? spots.map((s) => `${s.name.split(" (")[0]} (Rf=${s.rfTrue})`).join(" & ") : "Run eluent to 100%, then spray locating developer.",
        explanation: "Large ΔR_f allows clean chromatographic separation of inorganic cations.",
        accentHex: sprayedDeveloper ? "#2563eb" : "#94a3b8",
      }}
      renderVirtualLab={() => (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          <div className="lg:col-span-7">
            <ThreeLabCanvas
              badgeText="3D Inorganic Cation Paper Chromatography"
              statusPill={sprayedDeveloper ? "Bands Visualised ✓" : `Front: ${frontCm.toFixed(1)} cm`}
              initialCamera={{ azimuth: 0.14, elevation: 0.16, distance: 6.0, lookAtY: -0.7 }}
              buildScene={(_scene, root) => {
                const jar = createBeaker3D(0.95, 2.55, "#e0f2fe", 0.14);
                jar.group.position.set(0, -2.4, 0);
                root.add(jar.group);

                const strip = new THREE.Mesh(
                  new THREE.BoxGeometry(0.68, 2.15, 0.025),
                  new THREE.MeshStandardMaterial({ color: 0xfefce8, roughness: 0.92 })
                );
                strip.position.set(0, -1.12, 0);
                root.add(strip);

                const frontLine = new THREE.Mesh(
                  new THREE.BoxGeometry(0.68, 0.02, 0.032),
                  new THREE.MeshBasicMaterial({ color: 0x38bdf8 })
                );
                frontLine.position.set(0, -1.9, 0);
                root.add(frontLine);

                const bands = [0, 1].map(() => {
                  const m = new THREE.Mesh(
                    new THREE.BoxGeometry(0.46, 0.11, 0.036),
                    new THREE.MeshBasicMaterial({ color: 0x2563eb, transparent: true, opacity: 0.9 })
                  );
                  m.position.set(0, -1.9, 0);
                  root.add(m);
                  return m;
                });

                return () => {
                  const st = sceneRef.current;
                  const climb = (st.runProgress / 100) * 1.65;
                  frontLine.position.y = -1.9 + climb;
                  bands.forEach((m, i) => {
                    const sp = st.spots[i];
                    m.visible = st.runProgress > 5;
                    const mat = m.material as THREE.MeshBasicMaterial;
                    mat.color.set(sp.colorHex);
                    mat.opacity = st.sprayedDeveloper ? 0.95 : 0.18;
                    m.position.y = -1.9 + sp.rfTrue * climb;
                  });
                };
              }}
            />
          </div>

          <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-4 flex flex-col justify-between gap-3">
            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => { setPair("pb_cu_cations"); setRunProgress(0); setSprayedDeveloper(false); }}
                  className={`py-2 rounded-xl border text-xs font-black cursor-pointer ${pair === "pb_cu_cations" ? "bg-blue-600 text-white border-blue-600" : "bg-slate-50 border-slate-200 text-slate-700"}`}
                >
                  Pb²⁺ + Cu²⁺ Mixture
                </button>
                <button
                  type="button"
                  onClick={() => { setPair("co_ni_cations"); setRunProgress(0); setSprayedDeveloper(false); }}
                  className={`py-2 rounded-xl border text-xs font-black cursor-pointer ${pair === "co_ni_cations" ? "bg-rose-600 text-white border-rose-600" : "bg-slate-50 border-slate-200 text-slate-700"}`}
                >
                  Ni²⁺ + Co²⁺ Mixture
                </button>
              </div>

              <label className="block text-xs font-bold text-slate-700">
                1. Eluent Development: <span className="font-mono text-emerald-700">{runProgress}% ({frontCm.toFixed(1)} cm)</span>
                <input type="range" min={0} max={100} step={5} value={runProgress} onChange={(e) => setRunProgress(parseInt(e.target.value, 10))} className="w-full accent-emerald-600 mt-1" />
              </label>

              <button
                type="button"
                disabled={runProgress < 80}
                onClick={() => setSprayedDeveloper(true)}
                className="w-full py-2.5 rounded-xl bg-slate-900 hover:bg-indigo-700 disabled:opacity-40 text-white text-xs font-black cursor-pointer"
              >
                {sprayedDeveloper ? "2. Locating Reagent Sprayed ✓" : "2. Spray Locating Developer Reagent"}
              </button>
            </div>

            <button
              type="button"
              disabled={!sprayedDeveloper}
              onClick={recordBands}
              className="w-full px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-40 text-white text-xs font-black cursor-pointer"
            >
              Measure Visualised Bands & Record R_f
            </button>
          </div>
        </div>
      )}
      observationColumns={[
        { key: "cation", label: "Separated Cation" },
        { key: "dIon", label: "Ion Distance", align: "right" },
        { key: "dSolvent", label: "Eluent Front", align: "right" },
        { key: "rf", label: "R_f Value", align: "right" },
      ]}
      observationRows={rows}
      onDeleteRow={(id) => setRows((prev) => prev.filter((r) => r.id !== id))}
      onClearRows={() => setRows([])}
      calculations={calculations}
      results={results}
    />
  );
};
