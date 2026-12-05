// experiments/chemistry12/Exp11PigmentChromatography.tsx
// CBSE 2026-27 Section E.1 | NCERT Class 12 Lab Manual Exp 5.1 (lelm105.pdf pp. 1-3)
// Separation of Pigments from Extracts of Leaves (Spinach) & Flowers by Paper Chromatography & Rf Values.

import React, { useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { ThreeLabCanvas } from "../../framework/ThreeLabCanvas";
import { ChemistryLabShell } from "../../framework/chemistry/ChemistryLabShell";
import { createBeaker3D } from "../../framework/chemistry/chemistryApparatus3D";
import { computeChromatographySpots } from "../../framework/chemistry/chemistryEngines";
import type { LabObservationRow, LabCalculationBlock, LabResultCard } from "../../framework/PhysicsLabShell";

export const Exp11PigmentChromatography: React.FC = () => {
  const [mode, setMode] = useState<"guided" | "independent">("guided");
  const [guidedDone, setGuidedDone] = useState(false);
  const [indDone, setIndDone] = useState(false);

  const [extract, setExtract] = useState<"spinach_leaf" | "flower_extract">("spinach_leaf");
  const [solventFrontCm, setSolventFrontCm] = useState<number>(12.0);
  const [runProgress, setRunProgress] = useState<number>(0); // 0..100%
  const [rows, setRows] = useState<LabObservationRow[]>([]);

  const activeFrontCm = Number(((solventFrontCm * runProgress) / 100).toFixed(2));
  const spots = useMemo(() => computeChromatographySpots(extract, Math.max(0.1, activeFrontCm)), [extract, activeFrontCm]);

  const sceneRef = useRef({ runProgress, spots });
  sceneRef.current = { runProgress, spots };

  const recordAllSpots = () => {
    const newRows: LabObservationRow[] = spots.map((s) => ({
      id: `chr-${s.id}-${Date.now()}`,
      cells: {
        pigment: s.name,
        dSolute: `${s.distanceCm.toFixed(2)} cm`,
        dSolvent: `${activeFrontCm.toFixed(2)} cm`,
        rf: (s.distanceCm / Math.max(0.1, activeFrontCm)).toFixed(2),
      },
    }));
    setRows(newRows);
  };

  const calculations: LabCalculationBlock[] = useMemo(
    () =>
      rows.length === 0
        ? []
        : spots.map((s) => ({
            title: `Retention Factor (R_f) — ${s.name}`,
            formula: "R_f = Distance moved by pigment from pencil baseline / Distance moved by solvent front",
            substitution: `R_f = ${s.distanceCm.toFixed(2)} cm / ${activeFrontCm.toFixed(2)} cm`,
            result: `R_f = ${s.rfTrue.toFixed(2)} (dimensionless, 0 < R_f < 1)`,
          })),
    [rows.length, spots, activeFrontCm]
  );

  const results: LabResultCard[] = spots.slice(0, 3).map((s, i) => ({
    label: s.name.split(" (")[0],
    value: `R_f = ${s.rfTrue.toFixed(2)}`,
    subtext: `Travelled ${s.distanceCm.toFixed(2)} cm / ${activeFrontCm.toFixed(1)} cm front`,
    tone: i === 0 ? "emerald" : i === 1 ? "blue" : "indigo",
  }));

  return (
    <ChemistryLabShell
      experimentNumber={11}
      code="C12-E11"
      cbseSection="E.1"
      sourcePdfRef="NCERT Class XII Chemistry Lab Manual Exp 5.1 (lelm105.pdf pp. 1–3)"
      overviewSummary="Separate photosynthetic leaf pigments (Chlorophyll b, Chlorophyll a, Xanthophyll, β-Carotene) or flower extracts by ascending paper chromatography on Whatman No. 1 filter paper and calculate their Retention Factor (R_f) values."
      aim="To separate the pigments present in extracts of spinach leaves or flowers by ascending paper chromatography and determine their R_f values."
      chemicals={[
        { name: "Spinach Leaf / Rose-Marigold Flower Extract", spec: "Ground in acetone / ethanol mobile extract" },
        { name: "Developing Solvent (Mobile Phase)", spec: "Petroleum ether : Acetone (9 : 1) or Isopropyl alcohol + Water" },
      ]}
      apparatus={[
        { name: "Whatman No. 1 Filter Paper Strip (20 × 3 cm)", spec: "Pencil baseline drawn 2 cm from bottom" },
        { name: "Glass Chromatography Jar with Lid & Capillary Tube", spec: "Saturated vapour chamber" },
      ]}
      theory={[
        "Paper chromatography is a partition chromatographic technique in which water trapped inside cellulose fibres acts as the stationary phase and the organic solvent rising by capillary action acts as the mobile phase.",
        "More non-polar pigments (like β-Carotene, R_f ≈ 0.94) dissolve preferentially in the organic mobile phase and travel fastest, whereas more polar pigments (like Chlorophyll b, R_f ≈ 0.45) lag closer to the baseline.",
      ]}
      equations={[
        { title: "Partition Retention Factor Formula", equation: "R_f = (Distance travelled by component from baseline) / (Distance travelled by solvent front)", conditions: "Ascending Whatman No. 1 strip, spot kept ABOVE solvent level", observation: `${spots.length} distinct coloured pigment bands separated cleanly.` },
      ]}
      formulae={[
        { name: "Retention Factor", formula: "R_f = d_solute / d_solvent", units: "Unitless (0 < R_f < 1)", notes: "Characteristic for a given solute + solvent + temperature" },
      ]}
      procedure={[
        "Draw a light pencil baseline 2 cm from the lower edge of a Whatman No. 1 strip (NEVER use ink!).",
        "Apply a tiny concentrated spot of spinach/flower extract at the center of the pencil line using a fine capillary tube and dry.",
        "Suspend the strip vertically in the jar containing developing solvent so the bottom dips ~1 cm while the pigment spot stays strictly ABOVE the solvent surface.",
        "Allow the solvent front to climb 12 cm, remove strip, immediately mark the solvent front with pencil, measure each pigment band distance, and compute R_f.",
      ]}
      precautions={[
        "Always draw the origin baseline with a graphite PENCIL — ink dissolves and smears up the chromatogram.",
        "Keep the sample spot strictly ABOVE the solvent level and prevent the paper from touching the wet jar walls.",
      ]}
      sourcesOfError={[
        "Spotting too large a drop causes overlapping smudged pigment bands.",
      ]}
      vivaQuestions={[
        {
          id: "c12e11-v1",
          topic: "Pencil Baseline",
          question: "Why must the origin baseline on Whatman filter paper be drawn with a pencil instead of an ink pen?",
          options: ["Pencil is darker", "Graphite is insoluble in organic solvents, whereas pen ink contains soluble dyes that migrate and contaminate the chromatogram", "Ink tears filter paper", "Pencil increases Rf"],
          correctIndex: 1,
          modelAnswer: "Graphite does not dissolve in the mobile phase, while pen ink dissolves and separates into interfering coloured streaks.",
          explanation: "Essential CBSE chromatography viva question!",
        },
        {
          id: "c12e11-v2",
          topic: "Rf Bounds",
          question: "Can the R_f value of a pigment ever exceed 1.0?",
          options: ["Yes, for β-Carotene", "No — a dissolved solute can never migrate faster than the solvent front carrying it", "Yes, at high temperature", "Only in water"],
          correctIndex: 1,
          modelAnswer: "Since d_solute ≤ d_solvent, R_f always lies strictly between 0 and 1.",
          explanation: "Solvent front always leads the dissolved components.",
        },
      ]}
      learningMode={mode}
      onChangeLearningMode={setMode}
      guidedSteps={[
        { title: "Develop the Chromatogram (100%)", instruction: "Slide 'Ascending Capillary Development' to 100% and watch the 4 spinach pigment bands separate vertically.", hint: "Run capillary development to ≥ 95%.", isComplete: runProgress >= 95 },
        { title: "Measure Distances & Compute R_f", instruction: "Click 'Mark Solvent Front & Record All Pigment R_f Values' to populate the table.", hint: "Record all separated bands.", isComplete: rows.length >= 3 },
      ]}
      guidedCompleted={guidedDone}
      onCompleteGuided={() => setGuidedDone(true)}
      independentChallenge={{
        prompt: "If the solvent front climbs 12.0 cm and Chlorophyll a migrates 7.80 cm from the pencil baseline, calculate its R_f value.",
        numericFields: [
          { key: "rf", label: "R_f of Chlorophyll a", unit: "unitless", expected: 0.65, tolerance: 0.03, hint: "Rf = 7.80 / 12.0" },
        ],
      }}
      independentPassed={indDone}
      onIndependentPassed={() => setIndDone(true)}
      liveReaction={{
        title: `Ascending Paper Chromatography (${extract === "spinach_leaf" ? "Spinach Leaf" : "Flower"} Extract)`,
        reactants: "Pigment Mixture Spot + Organic Mobile Phase",
        products: `${spots.length} Separated Pigment Bands`,
        equation: "R_f = d_pigment / d_solvent_front",
        conditions: `Solvent Front Climbed: ${activeFrontCm.toFixed(1)} cm / ${solventFrontCm.toFixed(1)} cm`,
        observation: runProgress > 20 ? spots.map((s) => `${s.name.split(" (")[0]} (Rf=${s.rfTrue})`).join(" • ") : "Advance development slider to run mobile phase up the paper.",
        explanation: "Differential partitioning separates pigments cleanly by polarity.",
        accentHex: "#15803d",
      }}
      renderVirtualLab={() => (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          <div className="lg:col-span-7">
            <ThreeLabCanvas
              badgeText="3D Ascending Chromatography Jar & Whatman Strip"
              statusPill={`Solvent Front: ${activeFrontCm.toFixed(1)} cm`}
              initialCamera={{ azimuth: 0.14, elevation: 0.16, distance: 6.0, lookAtY: -0.7 }}
              buildScene={(_scene, root) => {
                const jar = createBeaker3D(0.95, 2.55, "#e0f2fe", 0.14);
                jar.group.position.set(0, -2.4, 0);
                root.add(jar.group);

                // Whatman No. 1 Filter Paper Strip hanging inside jar
                const strip = new THREE.Mesh(
                  new THREE.BoxGeometry(0.68, 2.15, 0.025),
                  new THREE.MeshStandardMaterial({ color: 0xfefce8, roughness: 0.92 })
                );
                strip.position.set(0, -1.12, 0);
                root.add(strip);

                // Pencil baseline
                const baseline = new THREE.Mesh(
                  new THREE.BoxGeometry(0.68, 0.015, 0.03),
                  new THREE.MeshBasicMaterial({ color: 0x334155 })
                );
                baseline.position.set(0, -1.9, 0);
                root.add(baseline);

                // Solvent front line
                const frontLine = new THREE.Mesh(
                  new THREE.BoxGeometry(0.68, 0.02, 0.032),
                  new THREE.MeshBasicMaterial({ color: 0x38bdf8 })
                );
                frontLine.position.set(0, -1.9, 0);
                root.add(frontLine);

                // Up to 4 dynamic coloured pigment bands
                const bandMeshes = [0, 1, 2, 3].map(() => {
                  const m = new THREE.Mesh(
                    new THREE.BoxGeometry(0.46, 0.09, 0.036),
                    new THREE.MeshBasicMaterial({ color: 0x15803d })
                  );
                  m.position.set(0, -1.9, 0);
                  root.add(m);
                  return m;
                });

                return () => {
                  const st = sceneRef.current;
                  const maxClimb = 1.65;
                  const climb = (st.runProgress / 100) * maxClimb;
                  frontLine.position.y = -1.9 + climb;
                  bandMeshes.forEach((m, i) => {
                    const sp = st.spots[i];
                    if (!sp) {
                      m.visible = false;
                      return;
                    }
                    m.visible = true;
                    (m.material as THREE.MeshBasicMaterial).color.set(sp.colorHex);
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
                  onClick={() => { setExtract("spinach_leaf"); setRunProgress(0); }}
                  className={`py-2 rounded-xl border text-xs font-black cursor-pointer ${extract === "spinach_leaf" ? "bg-emerald-600 text-white border-emerald-600" : "bg-slate-50 border-slate-200 text-slate-700"}`}
                >
                  Spinach Leaf Extract
                </button>
                <button
                  type="button"
                  onClick={() => { setExtract("flower_extract"); setRunProgress(0); }}
                  className={`py-2 rounded-xl border text-xs font-black cursor-pointer ${extract === "flower_extract" ? "bg-rose-600 text-white border-rose-600" : "bg-slate-50 border-slate-200 text-slate-700"}`}
                >
                  Flower Extract
                </button>
              </div>

              <label className="block text-xs font-bold text-slate-700">
                Target Solvent Front Distance: <span className="font-mono">{solventFrontCm.toFixed(1)} cm</span>
                <input type="range" min={8} max={15} step={1} value={solventFrontCm} onChange={(e) => setSolventFrontCm(parseFloat(e.target.value))} className="w-full accent-sky-600 mt-1" />
              </label>

              <label className="block text-xs font-bold text-slate-700">
                Ascending Capillary Development: <span className="font-mono text-emerald-700">{runProgress}% ({activeFrontCm.toFixed(1)} cm)</span>
                <input type="range" min={0} max={100} step={5} value={runProgress} onChange={(e) => setRunProgress(parseInt(e.target.value, 10))} className="w-full accent-emerald-600 mt-1" />
              </label>

              <div className="space-y-1">
                {spots.map((s) => (
                  <div key={s.id} className="flex items-center justify-between text-xs px-2.5 py-1.5 rounded-lg bg-slate-50 border border-slate-200">
                    <span className="flex items-center gap-2 font-bold text-slate-800">
                      <span className="w-3 h-3 rounded-full inline-block" style={{ backgroundColor: s.colorHex }} />
                      {s.name.split(" (")[0]}
                    </span>
                    <span className="font-mono text-[11px] font-black text-slate-600">{s.distanceCm.toFixed(2)} cm (Rf={s.rfTrue})</span>
                  </div>
                ))}
              </div>
            </div>

            <button
              type="button"
              disabled={runProgress < 80}
              onClick={recordAllSpots}
              className="w-full px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-40 text-white text-xs font-black cursor-pointer"
            >
              Mark Solvent Front & Record All Pigment R_f Values
            </button>
          </div>
        </div>
      )}
      observationColumns={[
        { key: "pigment", label: "Separated Pigment" },
        { key: "dSolute", label: "Pigment Distance", align: "right" },
        { key: "dSolvent", label: "Solvent Front", align: "right" },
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
