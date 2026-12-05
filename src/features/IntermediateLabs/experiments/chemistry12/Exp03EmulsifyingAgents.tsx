// experiments/chemistry12/Exp03EmulsifyingAgents.tsx
// CBSE 2026-27 Section A.3 | NCERT Class 12 Lab Manual Exp 1.3 (lelm101.pdf pp. 5-7)
// Study of the Role of Emulsifying Agents in Stabilising the Emulsions of Different Oils.

import React, { useMemo, useRef, useState } from "react";
import { ThreeLabCanvas } from "../../framework/ThreeLabCanvas";
import { ChemistryLabShell } from "../../framework/chemistry/ChemistryLabShell";
import { createTestTube3D, createTestTubeRack3D } from "../../framework/chemistry/chemistryApparatus3D";
import type { LabObservationRow, LabCalculationBlock, LabResultCard } from "../../framework/PhysicsLabShell";

const OILS = [
  { id: "mustard", name: "Mustard Oil", colorHex: "#eab308", timeWithoutSoapSec: 18, timeWithSoapSec: 340 },
  { id: "castor", name: "Castor Oil", colorHex: "#fde047", timeWithoutSoapSec: 26, timeWithSoapSec: 460 },
  { id: "coconut", name: "Coconut Oil", colorHex: "#fef9c3", timeWithoutSoapSec: 21, timeWithSoapSec: 390 },
  { id: "kerosene", name: "Kerosene Oil", colorHex: "#cbd5e1", timeWithoutSoapSec: 12, timeWithSoapSec: 210 },
];

export const Exp03EmulsifyingAgents: React.FC = () => {
  const [mode, setMode] = useState<"guided" | "independent">("guided");
  const [guidedDone, setGuidedDone] = useState(false);
  const [indDone, setIndDone] = useState(false);

  const [oilId, setOilId] = useState("mustard");
  const [soapAdded, setSoapAdded] = useState<boolean>(false);
  const [shaken, setShaken] = useState<boolean>(false);
  const [rows, setRows] = useState<LabObservationRow[]>([]);

  const oil = OILS.find((o) => o.id === oilId) ?? OILS[0];
  const sepTimeSec = soapAdded ? oil.timeWithSoapSec : oil.timeWithoutSoapSec;
  const stabilityFactor = Number((oil.timeWithSoapSec / oil.timeWithoutSoapSec).toFixed(1));

  const sceneRef = useRef({ shaken, soapAdded, oilHex: oil.colorHex });
  sceneRef.current = { shaken, soapAdded, oilHex: oil.colorHex };

  const recordObservation = () => {
    setRows((prev) => [
      ...prev,
      {
        id: `em-${Date.now()}`,
        cells: {
          oil: oil.name,
          soap: soapAdded ? "Yes (5 drops 1% Soap)" : "None (Control)",
          time: `${sepTimeSec} s`,
          stability: soapAdded ? `Stabilised milky O/W emulsion (${stabilityFactor}× longer!)` : "Rapid separation into distinct oil & water layers",
        },
      },
    ]);
  };

  const calculations: LabCalculationBlock[] = useMemo(
    () => [
      {
        title: `Emulsion Stabilisation Ratio (${oil.name})`,
        formula: "Stabilisation Factor = t_separation (with 1% Soap) / t_separation (without Soap)",
        substitution: `${oil.timeWithSoapSec} s / ${oil.timeWithoutSoapSec} s`,
        result: `${stabilityFactor}× greater kinetic stability due to interfacial soap film`,
      },
    ],
    [oil, stabilityFactor]
  );

  const results: LabResultCard[] = [
    { label: "Layer Separation Time", value: `${sepTimeSec} s`, subtext: soapAdded ? "With 1% Soap Emulsifier" : "Without Emulsifier", tone: "emerald" },
    { label: "Stabilisation Factor", value: `${stabilityFactor}×`, subtext: `${oil.name} + 1% Soap Solution`, tone: "blue" },
  ];

  return (
    <ChemistryLabShell
      experimentNumber={3}
      code="C12-E03"
      cbseSection="A.3"
      sourcePdfRef="NCERT Class XII Chemistry Lab Manual Exp 1.3 (lelm101.pdf pp. 5–7)"
      overviewSummary="Compare phase-separation times of immiscible oils (Mustard, Castor, Coconut, Kerosene) shaken with water both WITHOUT and WITH 1% soap solution as an emulsifying agent."
      aim="To study the role of emulsifying agents (1% soap solution) in stabilising emulsions of different oils in water."
      chemicals={[
        { name: "Oils (5 mL each)", spec: "Mustard oil, Castor oil, Coconut oil, Kerosene oil" },
        { name: "1% Soap Solution & Distilled Water", spec: "Sodium stearate/oleate amphiphilic emulsifier" },
      ]}
      apparatus={[
        { name: "5 Stoppered Test Tubes & Rack", spec: "Equal volumes for fair comparison" },
        { name: "Stopwatch & Droppers", spec: "Measures exact layer-separation time" },
      ]}
      theory={[
        "An emulsion is a colloidal dispersion of one immiscible liquid in another (Oil-in-Water, O/W). Pure oil + water quickly separates due to high interfacial surface tension.",
        "Soap molecules are amphiphilic (hydrophobic hydrocarbon tail dissolves in oil droplet; hydrophilic –COO⁻ head faces water), lowering interfacial tension and forming a negatively charged protective film around oil droplets so they repel and stay emulsified.",
      ]}
      equations={[
        { title: "Amphiphilic Interfacial Film Formation", equation: "Oil + Water + RCOO⁻Na⁺ —(shake)→ Stable Milky O/W Emulsion (Interfacial Tension ↓↓)", conditions: "5 drops 1% soap solution, vigorous shaking", observation: "Milky emulsion persists ~15–20× longer before phase separation." },
      ]}
      formulae={[
        { name: "Stabilisation Ratio", formula: "S = t_with_emulsifier / t_control", units: "ratio", notes: "Higher S = stronger emulsification" },
      ]}
      procedure={[
        "Take 5 mL distilled water + 10 drops of oil in a clean stoppered tube (Control — no soap), shake vigorously 1 minute, and time how fast the two layers separate.",
        "Add 5 drops of 1% soap solution to a matching tube of the same oil + water, shake identically for 1 minute, and record the dramatically longer time required for layer separation.",
        "Repeat across Mustard, Castor, Coconut, and Kerosene oils and rank their emulsion stability.",
      ]}
      precautions={[
        "Shake every test tube with identical duration and vigour for fair time comparison.",
        "Use clean grease-free tubes so residual soap does not contaminate the control.",
      ]}
      sourcesOfError={[
        "Unequal shaking duration or varying number of oil drops between trials.",
      ]}
      vivaQuestions={[
        {
          id: "c12e3-v1",
          topic: "Emulsifier Mechanism",
          question: "How does soap stabilise an Oil-in-Water (O/W) emulsion?",
          options: ["By reacting chemically to destroy oil", "It lowers interfacial tension and forms an amphiphilic protective film around oil droplets", "It freezes water", "It increases oil density"],
          correctIndex: 1,
          modelAnswer: "Hydrophobic tails anchor inside oil droplets while ionic –COO⁻ heads face water, lowering interfacial tension and preventing droplet coalescence.",
          explanation: "Electrostatic repulsion between negatively charged –COO⁻ shells keeps droplets dispersed.",
        },
      ]}
      learningMode={mode}
      onChangeLearningMode={setMode}
      guidedSteps={[
        { title: "Test Oil + Water Control (No Soap)", instruction: "Keep 'No Soap', click 'Shake Vigourously', observe rapid separation (~18 s), and record.", hint: "Shake without soap and record.", isComplete: rows.some((r) => String(r.cells.soap).includes("None")) },
        { title: "Add 1% Soap Emulsifier & Compare", instruction: "Toggle 'Add 5 Drops 1% Soap Solution', shake again, observe long milky stability, and record.", hint: "Shake with 1% soap and record.", isComplete: rows.some((r) => String(r.cells.soap).includes("Yes")) },
      ]}
      guidedCompleted={guidedDone}
      onCompleteGuided={() => setGuidedDone(true)}
      independentChallenge={{
        prompt: `For ${oil.name}, layer separation takes ${oil.timeWithoutSoapSec} s without soap and ${oil.timeWithSoapSec} s with 1% soap solution. Calculate the stabilisation factor (t_soap / t_control).`,
        numericFields: [
          { key: "sf", label: "Stabilisation Factor", unit: "×", expected: stabilityFactor, tolerance: 0.6, hint: "Divide time with soap by time without soap." },
        ],
      }}
      independentPassed={indDone}
      onIndependentPassed={() => setIndDone(true)}
      liveReaction={{
        title: `${oil.name} + Water ${soapAdded ? "+ 1% Soap Emulsifier" : "(Control)"}`,
        reactants: `${oil.name} + Distilled Water ${soapAdded ? "+ RCOO⁻Na⁺" : ""}`,
        products: soapAdded ? "Stabilised Milky O/W Emulsion" : "Unstable Two-Phase Oil/Water Mixture",
        equation: "Immiscible Oil + Water —(1% Soap + Shake)→ Stabilised Colloidal Emulsion",
        conditions: shaken ? `Shaken Vigourously • Separation Time = ${sepTimeSec} s` : "Click Shake to Emulsify",
        observation: shaken
          ? soapAdded
            ? `Uniform milky emulsion persists for ${sepTimeSec} s (${stabilityFactor}× longer!).`
            : `Cloudy mixture rapidly separates into 2 layers within ${sepTimeSec} s.`
          : "Distinct floating oil layer sitting on top of water.",
        explanation: "Soap lowers interfacial tension and coats oil micro-droplets against coalescence.",
        accentHex: soapAdded ? "#fef08a" : oil.colorHex,
      }}
      renderVirtualLab={() => (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          <div className="lg:col-span-7">
            <ThreeLabCanvas
              badgeText={`3D Emulsion Tube Bench • ${oil.name}`}
              statusPill={shaken ? `Separation Time: ${sepTimeSec} s` : "Unshaken Layers"}
              initialCamera={{ azimuth: 0.2, elevation: 0.2, distance: 5.8, lookAtY: -0.7 }}
              buildScene={(_scene, root) => {
                const rack = createTestTubeRack3D(2, 1.2);
                rack.position.set(0, -2.4, 0);
                root.add(rack);

                // Left: Control (No soap), Right: Active (With/Without soap)
                const ctrlTube = createTestTube3D(0.24, 1.95, "#e0f2fe", 0.62);
                ctrlTube.group.position.set(-0.6, -2.28, 0);
                root.add(ctrlTube.group);

                const activeTube = createTestTube3D(0.24, 1.95, oil.colorHex, 0.62);
                activeTube.group.position.set(0.6, -2.28, 0);
                root.add(activeTube.group);

                return (_dt, elapsed) => {
                  const st = sceneRef.current;
                  ctrlTube.setLiquid(0.62, "#bae6fd", 0.7);
                  if (st.shaken && st.soapAdded) {
                    activeTube.setLiquid(0.64, "#fef9c3", 0.94); // Milky stable emulsion
                  } else if (st.shaken) {
                    activeTube.setLiquid(0.64, st.oilHex, 0.75);
                  } else {
                    activeTube.setLiquid(0.62, st.oilHex, 0.85);
                  }
                  activeTube.group.rotation.z = st.shaken ? Math.sin(elapsed * 16) * 0.04 : 0;
                };
              }}
            />
          </div>

          <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-4 flex flex-col justify-between gap-3">
            <div className="space-y-3">
              <select
                value={oilId}
                onChange={(e) => {
                  setOilId(e.target.value);
                  setShaken(false);
                }}
                className="w-full px-3 py-2 rounded-xl bg-slate-100 border border-slate-200 text-xs font-bold text-slate-900 cursor-pointer"
              >
                {OILS.map((o) => (
                  <option key={o.id} value={o.id}>{o.name}</option>
                ))}
              </select>

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setSoapAdded(false);
                    setShaken(false);
                  }}
                  className={`py-2 rounded-xl border text-xs font-black cursor-pointer ${!soapAdded ? "bg-slate-900 text-white" : "bg-slate-50 border-slate-200 text-slate-700"}`}
                >
                  Control (No Soap)
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setSoapAdded(true);
                    setShaken(false);
                  }}
                  className={`py-2 rounded-xl border text-xs font-black cursor-pointer ${soapAdded ? "bg-emerald-600 text-white border-emerald-600" : "bg-slate-50 border-slate-200 text-slate-700"}`}
                >
                  + 5 Drops 1% Soap
                </button>
              </div>

              <button
                type="button"
                onClick={() => setShaken(true)}
                className="w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-black cursor-pointer"
              >
                {shaken ? `Shaken ✓ — Layers Separate in ${sepTimeSec} s` : "Shake Stoppered Tube Vigourously (1 min)"}
              </button>
            </div>

            <button
              type="button"
              disabled={!shaken}
              onClick={recordObservation}
              className="w-full px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-40 text-white text-xs font-black cursor-pointer"
            >
              Record Emulsion Separation Time
            </button>
          </div>
        </div>
      )}
      observationColumns={[
        { key: "oil", label: "Oil Sample" },
        { key: "soap", label: "Emulsifier" },
        { key: "time", label: "Separation Time", align: "right" },
        { key: "stability", label: "Observation" },
      ]}
      observationRows={rows}
      onDeleteRow={(id) => setRows((prev) => prev.filter((r) => r.id !== id))}
      onClearRows={() => setRows([])}
      calculations={calculations}
      results={results}
    />
  );
};
