// experiments/chemistry11/Exp02MeltingPoint.tsx
// CBSE 2026-27 Section B.1 | NCERT Class 11 Lab Manual Exp 3.2 (kelm203.pdf p. 3)
// Determination of Melting Point of a Solid Organic Compound.

import React, { useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { ThreeLabCanvas } from "../../framework/ThreeLabCanvas";
import { ChemistryLabShell } from "../../framework/chemistry/ChemistryLabShell";
import {
  createBeaker3D,
  createBunsenBurner3D,
  createThermometer3D,
  createTripodStand3D,
  makeBorosilicateGlassMaterial,
} from "../../framework/chemistry/chemistryApparatus3D";
import type { LabObservationRow, LabCalculationBlock, LabResultCard } from "../../framework/PhysicsLabShell";

interface OrganicSolidSpec {
  id: string;
  name: string;
  formula: string;
  pureMP: number;
}

const SOLIDS: OrganicSolidSpec[] = [
  { id: "naphthalene", name: "Naphthalene", formula: "C₁₀H₈", pureMP: 80.2 },
  { id: "oxalic_acid", name: "Oxalic Acid Dihydrate", formula: "H₂C₂O₄·2H₂O", pureMP: 101.5 },
  { id: "benzoic_acid", name: "Benzoic Acid", formula: "C₆H₅COOH", pureMP: 122.4 },
  { id: "urea", name: "Urea", formula: "NH₂CONH₂", pureMP: 132.7 },
];

export const Exp02MeltingPoint: React.FC = () => {
  const [mode, setMode] = useState<"guided" | "independent">("guided");
  const [guidedDone, setGuidedDone] = useState(false);
  const [indDone, setIndDone] = useState(false);

  const [solidId, setSolidId] = useState("benzoic_acid");
  const [isImpure, setIsImpure] = useState(false);
  const [bathTempC, setBathTempC] = useState<number>(30);
  const [rows, setRows] = useState<LabObservationRow[]>([]);

  const solid = SOLIDS.find((s) => s.id === solidId) ?? SOLIDS[2];
  // Pure solid has sharp 0.5–1.0°C melting range; impure solid melts lower & over a broad range!
  const tStart = Number((isImpure ? solid.pureMP - 5.2 : solid.pureMP - 0.4).toFixed(1));
  const tEnd = Number((isImpure ? solid.pureMP - 1.4 : solid.pureMP + 0.4).toFixed(1));
  const meltFraction = Math.max(0, Math.min(1, (bathTempC - tStart) / Math.max(0.5, tEnd - tStart)));

  const stateLabel =
    bathTempC < tStart
      ? "Solid crystals packed in sealed capillary tube"
      : bathTempC < tEnd
      ? `MELTING IN PROGRESS (${Math.round(meltFraction * 100)}% liquefied)`
      : "COMPLETELY MELTED — Clear liquid meniscus in capillary";

  const sceneRef = useRef({ bathTempC, meltFraction });
  sceneRef.current = { bathTempC, meltFraction };

  const recordTrial = () => {
    const meanMP = Number(((tStart + tEnd) / 2).toFixed(1));
    setRows((prev) => [
      ...prev,
      {
        id: `mp-${Date.now()}`,
        cells: {
          compound: `${solid.name} (${isImpure ? "Impure" : "Pure"})`,
          t1: `${tStart.toFixed(1)} °C`,
          t2: `${tEnd.toFixed(1)} °C`,
          mean: `${meanMP.toFixed(1)} °C`,
          range: `${(tEnd - tStart).toFixed(1)} °C`,
        },
      },
    ]);
  };

  const meanMeasured = Number(((tStart + tEnd) / 2).toFixed(1));

  const calculations: LabCalculationBlock[] = useMemo(
    () =>
      rows.length === 0
        ? []
        : [
            {
              title: "Melting Point Calculation (NCERT Exp 3.2)",
              formula: "Melting Point = (t₁ + t₂) / 2",
              substitution: `(${tStart.toFixed(1)} + ${tEnd.toFixed(1)}) / 2`,
              result: `${meanMeasured.toFixed(1)} °C (Range Δt = ${(tEnd - tStart).toFixed(1)} °C — ${
                tEnd - tStart <= 1.2 ? "Sharp MP confirms Pure compound" : "Depressed & Broad range indicates Impurity!"
              })`,
            },
          ],
    [rows.length, tStart, tEnd, meanMeasured]
  );

  const results: LabResultCard[] = [
    { label: "Observed Melting Point", value: `${meanMeasured.toFixed(1)} °C`, subtext: `${solid.name} (${isImpure ? "Impure" : "Pure"})`, tone: "emerald" },
    { label: "Literature Pure MP", value: `${solid.pureMP.toFixed(1)} °C`, subtext: `Melting Range: ${(tEnd - tStart).toFixed(1)} °C`, tone: "blue" },
  ];

  return (
    <ChemistryLabShell
      experimentNumber={2}
      code="C11-E02"
      cbseSection="B.1"
      sourcePdfRef="NCERT Class XI Chemistry Lab Manual Exp 3.2 (kelm203.pdf pp. 3–5)"
      overviewSummary="Determine the sharp melting point of a pure crystalline organic compound using a sealed capillary tube immersed in a stirred liquid paraffin bath, and observe how impurities depress and broaden the melting range."
      aim="To determine the melting point of a given solid organic compound (Naphthalene / Oxalic Acid / Benzoic Acid / Urea) and verify its purity."
      chemicals={[
        { name: "Organic Solid Sample", spec: "Finely powdered dry Naphthalene / Benzoic acid / Urea" },
        { name: "Liquid Paraffin Bath", spec: "High-boiling clear thermal bath (BP > 300°C)" },
      ]}
      apparatus={[
        { name: "Thiele Tube / 100 mL Borosilicate Beaker", spec: "Liquid paraffin bath with glass stirrer" },
        { name: "Capillary Tube (5–6 cm)", spec: "One end sealed in flame, packed 2–3 mm with solid" },
        { name: "Thermometer (0–200°C) & Bunsen Burner", spec: "LC = 0.5°C, mounted on tripod + wire gauze" },
      ]}
      theory={[
        "The melting point of a crystalline solid is the constant temperature at which solid and liquid phases coexist in equilibrium at 1 atm pressure.",
        "Pure crystalline solids exhibit a sharp melting point (Δt ≤ 1°C). Presence of non-volatile impurities lowers the melting point and broadens the melting range (2–5°C).",
      ]}
      equations={[
        {
          title: "Solid–Liquid Phase Equilibrium at Melting Point",
          equation: `${solid.formula}(s) ⇌ ${solid.formula}(l)   at T_m = ${solid.pureMP.toFixed(1)} °C (1 atm)`,
          conditions: "Slow heating (1–2°C/min near T_m) in liquid paraffin bath",
          observation: stateLabel,
        },
      ]}
      formulae={[
        { name: "Melting Point", formula: "T_m = (t₁ + t₂) / 2", units: "°C", notes: "t₁ = start of melting, t₂ = complete melting" },
        { name: "Purity Criterion", formula: "Δt = t₂ − t₁ ≤ 1.0 °C", units: "°C", notes: "Sharp range indicates high purity" },
      ]}
      procedure={[
        "Powder the dry organic solid finely on a clean glazed tile and seal one end of a 6 cm capillary tube in a Bunsen flame.",
        "Tap the open end gently into the powder and tap the sealed end on the bench to pack a compact 2–3 mm column.",
        "Attach the capillary tube to the thermometer stem using a rubber band so the packed solid sits beside the mercury bulb.",
        "Suspend the thermometer in a liquid paraffin bath without touching the beaker bottom, heat gently while stirring, and slow heating to 1–2°C/min near the melting range.",
        "Record t₁ (first appearance of liquid) and t₂ (complete liquefaction), and compute T_m = (t₁ + t₂)/2.",
      ]}
      precautions={[
        "Ensure the organic sample is completely dry and finely powdered before packing.",
        "Keep the rubber band holding the capillary above the surface of the hot liquid paraffin.",
        "Heat very slowly (1–2°C per minute) as the temperature approaches the melting point.",
        "Never use water as the bath liquid for solids melting above 100°C — use liquid paraffin.",
      ]}
      sourcesOfError={[
        "Rapid heating causes thermometer lag, giving an artificially high melting point.",
        "Moisture in the sample depresses and broadens the melting point.",
      ]}
      vivaQuestions={[
        {
          id: "c11e2-v1",
          topic: "Bath Medium",
          question: "Why is liquid paraffin used instead of water in the melting point bath?",
          options: ["Paraffin is cheaper", "Liquid paraffin has a high boiling point (>300°C) and stays liquid above 100°C", "Water reacts with glass", "Paraffin freezes faster"],
          correctIndex: 1,
          modelAnswer: "Water boils at 100°C and cannot determine melting points above 100°C (like Benzoic acid at 122°C), whereas liquid paraffin safely reaches >250°C.",
          explanation: "High boiling point and transparency make liquid paraffin ideal for organic MP determination.",
        },
        {
          id: "c11e2-v2",
          topic: "Purity",
          question: "How does an impurity affect the melting point of a pure organic solid?",
          options: ["Raises and sharpens it", "Lowers the melting point and broadens the melting range", "Leaves it unchanged", "Eliminates melting"],
          correctIndex: 1,
          modelAnswer: "Impurities disrupt crystal lattice regularity, causing melting point depression and a wider melting range.",
          explanation: "Sharp melting point (within 0.5–1°C) is a classic NCERT criterion of purity.",
        },
        {
          id: "c11e2-v3",
          topic: "Heating Rate",
          question: "What happens if the paraffin bath is heated too rapidly near the melting point?",
          options: ["Lower MP is recorded", "Thermometer reading overshoots true MP due to thermal lag", "Capillary dissolves", "Sample sublimes instantly"],
          correctIndex: 1,
          modelAnswer: "Thermal lag between bath, capillary, and mercury bulb yields an artificially high observed melting point.",
          explanation: "Slow heating (1–2°C/min) guarantees thermal equilibrium.",
        },
      ]}
      learningMode={mode}
      onChangeLearningMode={setMode}
      guidedSteps={[
        { title: "Select Sample & Inspect Pure Solid", instruction: "Select Benzoic Acid (Pure) and observe its packed crystalline state at room temperature.", hint: "Keep Benzoic Acid selected.", isComplete: solidId === "benzoic_acid" },
        { title: "Heat Paraffin Bath Through Melting Range", instruction: `Raise the bath temperature slider slowly past ${tStart}°C to ${tEnd}°C and watch the capillary solid liquefy.`, hint: `Heat bath to at least ${tEnd}°C.`, isComplete: bathTempC >= tEnd },
        { title: "Record t₁ & t₂ Observation", instruction: "Click 'Record Melting Range (t₁, t₂)' and compare Pure vs Impure mode.", hint: "Record at least 1 trial.", isComplete: rows.length >= 1 },
      ]}
      guidedCompleted={guidedDone}
      onCompleteGuided={() => setGuidedDone(true)}
      independentChallenge={{
        prompt: `Measure the melting range of ${solid.name} (${isImpure ? "Impure" : "Pure"}) by slowly heating the paraffin bath and enter the observed mean melting point T_m = (t₁ + t₂)/2.`,
        numericFields: [
          { key: "mp", label: "Observed Melting Point (T_m)", unit: "°C", expected: meanMeasured, tolerance: 1.0, hint: "Heat slowly to find t₁ (start) and t₂ (complete melt), then average them." },
        ],
      }}
      independentPassed={indDone}
      onIndependentPassed={() => setIndDone(true)}
      liveReaction={{
        title: `${solid.name} Capillary Melting`,
        reactants: `${solid.formula} (crystalline solid)`,
        products: `${solid.formula} (molten liquid)`,
        equation: `${solid.formula}(s) ⇌ ${solid.formula}(l)  [t₁ = ${tStart}°C, t₂ = ${tEnd}°C]`,
        conditions: `Liquid Paraffin Bath at ${bathTempC.toFixed(1)}°C`,
        observation: stateLabel,
        explanation: isImpure
          ? "Impurity disrupts the crystal lattice, depressing T_m and widening Δt > 3°C."
          : "Pure crystalline lattice breaks sharply over Δt < 1°C.",
        accentHex: meltFraction > 0.5 ? "#38bdf8" : "#f59e0b",
      }}
      renderVirtualLab={() => (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          <div className="lg:col-span-7">
            <ThreeLabCanvas
              badgeText={`3D Melting Point Apparatus • ${solid.name}`}
              statusPill={`Bath: ${bathTempC.toFixed(1)} °C`}
              initialCamera={{ azimuth: 0.25, elevation: 0.2, distance: 6.5, lookAtY: -0.2 }}
              buildScene={(_scene, root) => {
                const tripod = createTripodStand3D(1.35);
                tripod.position.set(0, -2.4, 0);
                root.add(tripod);

                const burner = createBunsenBurner3D();
                burner.group.position.set(0, -2.4, 0);
                root.add(burner.group);

                const beaker = createBeaker3D(0.65, 1.45, "#fef9c3", 0.72);
                beaker.group.position.set(0, -1.0, 0);
                root.add(beaker.group);

                const therm = createThermometer3D(2.5);
                therm.group.position.set(-0.08, -0.75, 0);
                root.add(therm.group);

                // Attached capillary tube with sample crystal plug
                const capWall = new THREE.Mesh(
                  new THREE.CylinderGeometry(0.03, 0.03, 1.1, 12, 1, true),
                  makeBorosilicateGlassMaterial(0.5)
                );
                capWall.position.set(0.08, -0.22, 0);
                root.add(capWall);

                const sampleMat = new THREE.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: 0.96, roughness: 0.5 });
                const samplePlug = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.24, 12), sampleMat);
                samplePlug.position.set(0.08, -0.64, 0);
                root.add(samplePlug);

                return (_dt, elapsed) => {
                  const st = sceneRef.current;
                  therm.setTemperature(st.bathTempC, 0, 160);
                  burner.setFlame(st.bathTempC > 30 ? 0.5 + ((st.bathTempC - 30) / 130) * 0.5 : 0, 0x38bdf8);
                  burner.animateFlame(elapsed);
                  // As solid melts, white opaque crystals become clear glossy liquid meniscus
                  sampleMat.opacity = 0.96 - st.meltFraction * 0.55;
                  sampleMat.color.set(st.meltFraction > 0.5 ? 0xbae6fd : 0xffffff);
                };
              }}
            />
          </div>

          <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-4 flex flex-col justify-between gap-3">
            <div className="space-y-3">
              <div className="text-xs font-black text-slate-900">Organic Solid & Paraffin Bath Controls</div>
              <select
                value={solidId}
                onChange={(e) => {
                  setSolidId(e.target.value);
                  setBathTempC(30);
                }}
                className="w-full px-3 py-2 rounded-xl bg-slate-100 border border-slate-200 text-xs font-bold text-slate-900 cursor-pointer"
              >
                {SOLIDS.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name} ({s.formula})
                  </option>
                ))}
              </select>

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setIsImpure(false)}
                  className={`py-2 rounded-xl text-xs font-black border cursor-pointer ${!isImpure ? "bg-emerald-600 text-white border-emerald-600" : "bg-slate-50 border-slate-200 text-slate-700"}`}
                >
                  Pure Sample
                </button>
                <button
                  type="button"
                  onClick={() => setIsImpure(true)}
                  className={`py-2 rounded-xl text-xs font-black border cursor-pointer ${isImpure ? "bg-amber-600 text-white border-amber-600" : "bg-slate-50 border-slate-200 text-slate-700"}`}
                >
                  Impure Sample
                </button>
              </div>

              <div className="p-3 rounded-xl bg-orange-50/70 border border-orange-200 space-y-1.5">
                <div className="flex justify-between text-xs font-black text-orange-950">
                  <span>Liquid Paraffin Bath Temp</span>
                  <span className="font-mono">{bathTempC.toFixed(1)} °C</span>
                </div>
                <input
                  type="range"
                  min={25}
                  max={150}
                  step={0.5}
                  value={bathTempC}
                  onChange={(e) => setBathTempC(parseFloat(e.target.value))}
                  className="w-full accent-orange-600 cursor-pointer"
                />
              </div>

              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs space-y-1">
                <div className="font-black text-slate-800">Capillary Tube Inspection:</div>
                <div className="text-slate-700">{stateLabel}</div>
                <div className="font-mono text-[11px] text-emerald-700">
                  Start melting (t₁): {bathTempC >= tStart ? `${tStart.toFixed(1)} °C` : "Not reached"} • Complete (t₂): {bathTempC >= tEnd ? `${tEnd.toFixed(1)} °C` : "Not reached"}
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={recordTrial}
              disabled={bathTempC < tEnd}
              className="w-full px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-40 text-white text-xs font-black cursor-pointer"
            >
              Record Melting Range (t₁, t₂)
            </button>
          </div>
        </div>
      )}
      observationColumns={[
        { key: "compound", label: "Organic Compound" },
        { key: "t1", label: "Start Temp t₁", align: "right" },
        { key: "t2", label: "Complete Temp t₂", align: "right" },
        { key: "mean", label: "Mean MP (t₁+t₂)/2", align: "right" },
        { key: "range", label: "Range Δt", align: "right" },
      ]}
      observationRows={rows}
      onDeleteRow={(id) => setRows((prev) => prev.filter((r) => r.id !== id))}
      onClearRows={() => setRows([])}
      calculations={calculations}
      results={results}
    />
  );
};
