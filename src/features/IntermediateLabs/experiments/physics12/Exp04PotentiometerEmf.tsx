// experiments/physics12/Exp04PotentiometerEmf.tsx
// Class 12 Physics E4: Comparison of EMF of Two Primary Cells (Leclanché & Daniell)
// Using a Potentiometer (NCERT Experiments_4.pmd.pdf, pp. 1-7).

import React, { useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { Plus, CheckCircle2 } from "lucide-react";
import { PhysicsLabShell, LabObservationRow } from "../../framework/PhysicsLabShell";
import { ThreeLabCanvas } from "../../framework/ThreeLabCanvas";
import { AnalogMeterGauge } from "./components/AnalogMeterGauge";
import { E4_CELLS, computePotentiometerNull } from "./engines/elecEngines";

interface E4Row {
  id: string;
  driverDropV: number;
  l1Cm: number;
  l2Cm: number;
  ratio: number;
}

export const Exp04PotentiometerEmf: React.FC = () => {
  const [learningMode, setLearningMode] = useState<"guided" | "independent">("guided");
  const [activeCell, setActiveCell] = useState<"leclanche" | "daniell">("leclanche");
  const [driverDropV, setDriverDropV] = useState<number>(2.4); // Controlled by rheostat on driver circuit
  const [jockeyCm, setJockeyCm] = useState<number>(200);
  const [savedL1, setSavedL1] = useState<number | null>(null);
  const [savedL2, setSavedL2] = useState<number | null>(null);
  const [guidedDone, setGuidedDone] = useState(false);
  const [indDone, setIndDone] = useState(false);
  const [rows, setRows] = useState<E4Row[]>([]);

  const emf = activeCell === "leclanche" ? E4_CELLS.leclanche.trueEmfV : E4_CELLS.daniell.trueEmfV;
  const st = useMemo(() => computePotentiometerNull(emf, driverDropV, jockeyCm), [emf, driverDropV, jockeyCm]);

  const liveRef = useRef({ jockeyCm, activeCell });
  liveRef.current = { jockeyCm, activeCell };

  const handleCommitPair = () => {
    const l1 = savedL1 ?? computePotentiometerNull(E4_CELLS.leclanche.trueEmfV, driverDropV, 0).nullCm;
    const l2 = savedL2 ?? computePotentiometerNull(E4_CELLS.daniell.trueEmfV, driverDropV, 0).nullCm;
    setRows((p) => [
      ...p,
      { id: `c12e4-${Date.now()}`, driverDropV, l1Cm: l1, l2Cm: l2, ratio: Number((l1 / l2).toFixed(3)) },
    ]);
    setSavedL1(null);
    setSavedL2(null);
  };

  const meanRatio = rows.length ? rows.reduce((a, b) => a + b.ratio, 0) / rows.length : null;
  const obsRows: LabObservationRow[] = rows.map((r) => ({
    id: r.id,
    cells: { vDrop: r.driverDropV.toFixed(1), l1: r.l1Cm.toFixed(1), l2: r.l2Cm.toFixed(1), ratio: r.ratio.toFixed(3) },
  }));

  return (
    <PhysicsLabShell
      experimentNumber={4}
      code="E4"
      sourcePdfRef="NCERT Class 12 Physics Lab Manual • Experiments_4.pmd.pdf, pp. 1–7 (Manual pp. 42–48)"
      overviewSummary="Compare the electromotive forces (E₁ / E₂ = l₁ / l₂) of a Leclanché cell and a Daniell cell using a 3D 4-wire Potentiometer board with two-way key, driver rheostat, sliding jockey, and center-zero galvanometer."
      aim="To compare the emf of two given primary cells (Daniell and Leclanché cells) using a potentiometer."
      apparatus={[
        { name: "4-Wire Potentiometer Board (400 cm)", spec: "Uniform manganin wire with metre scale & copper turn strips" },
        { name: "Leclanché Cell (E₁) & Daniell Cell (E₂)", spec: "Connected via Two-Way Key with common positive at terminal A" },
        { name: "Driver Accumulator (4 V), Rheostat & Galvanometer", spec: "Maintains constant potential gradient φ = V / L" },
      ]}
      apparatusExplanation={[
        "At null deflection, zero current is drawn from the primary cell under test, so the potentiometer measures true open-circuit EMF (E = φ l) without internal resistance drop!",
      ]}
      theory={[
        "For a uniform wire carrying steady driver current, potential drop per unit length is constant (φ = V/L). Balancing E₁ at length l₁ gives E₁ = φ l₁, and balancing E₂ at l₂ gives E₂ = φ l₂.",
        "Taking the ratio eliminates φ cleanly: E₁ / E₂ = l₁ / l₂.",
      ]}
      formulae={[
        { name: "Potential Gradient", formula: "φ = V_wire / L", units: "V/cm" },
        { name: "EMF Comparison Ratio", formula: "E₁ / E₂ = l₁ / l₂", units: "dimensionless" },
      ]}
      procedure={[
        "Connect all positive terminals (driver cell, E₁, E₂) strictly to common end A of the 400 cm potentiometer wire.",
        "Close the two-way key for Leclanché Cell (E₁), slide the jockey across the 4 wires to find null length l₁, and save l₁.",
        "Switch two-way key to Daniell Cell (E₂), locate null length l₂ at the same rheostat setting, and save l₂.",
        "Change driver rheostat setting across 3 trials and compute mean ratio E₁ / E₂ = l₁ / l₂.",
      ]}
      precautions={[
        "Driver battery EMF must strictly exceed both E₁ and E₂ (otherwise no null point exists on the wire).",
        "Keep rheostat setting strictly unchanged while measuring a matching (l₁, l₂) pair.",
      ]}
      sourcesOfError={[
        "Driver battery voltage drifting during a measurement set.",
        "Wire non-uniformity or loose two-way key plugs.",
      ]}
      discussion={[
        "A potentiometer behaves like an ideal voltmeter of infinite resistance at the null point because it draws zero current from the cell being measured.",
      ]}
      selfAssessment={[
        "Why must the driver cell EMF be greater than the EMF of each test cell?",
      ]}
      vivaQuestions={[
        {
          id: "c12e4-q1",
          topic: "Null Method Advantage",
          question: "Why is a potentiometer superior to a moving-coil voltmeter for measuring a cell's EMF?",
          options: [
            "At the null point it draws zero current from the cell, measuring true open-circuit EMF without internal-resistance voltage drop.",
            "It has lower resistance than a voltmeter.",
            "It uses AC instead of DC.",
            "It measures current in amperes.",
          ],
          correctIndex: 0,
          modelAnswer: "A voltmeter draws small current I, reading terminal voltage V = E − Ir < E, whereas a balanced potentiometer draws I = 0 and reads exact E.",
          explanation: "Zero current at balance means zero Ir drop.",
        },
      ]}
      learningMode={learningMode}
      onChangeLearningMode={setLearningMode}
      guidedSteps={[
        { title: "Balance Leclanché Cell (E₁)", instruction: "Select Leclanché Cell, locate null point on the 400 cm wire, and click 'Save l₁'.", hint: `Null point l₁ ≈ ${computePotentiometerNull(E4_CELLS.leclanche.trueEmfV, driverDropV, 0).nullCm} cm.`, isComplete: savedL1 !== null || rows.length >= 1 },
        { title: "Balance Daniell Cell (E₂) & Commit Pair", instruction: "Switch to Daniell Cell without changing rheostat, find l₂, save l₂, and record the pair.", hint: "Switch to Daniell Cell and save l₂.", isComplete: rows.length >= 1 },
        { title: "Repeat Across 3 Rheostat Settings", instruction: "Vary Driver Wire Drop V across 3 values (e.g., 2.0, 2.4, 3.0 V) and log 3 pairs.", hint: `Recorded ${rows.length}/3 pairs.`, isComplete: rows.length >= 3 },
      ]}
      guidedCompleted={guidedDone}
      onCompleteGuided={() => setGuidedDone(true)}
      independentChallenge={{
        prompt: `At Driver Wire Drop = ${driverDropV.toFixed(1)} V across 400 cm, balance lengths are l₁ = ${computePotentiometerNull(E4_CELLS.leclanche.trueEmfV, driverDropV, 0).nullCm} cm and l₂ = ${computePotentiometerNull(E4_CELLS.daniell.trueEmfV, driverDropV, 0).nullCm} cm. Calculate E₁ / E₂.`,
        fields: [
          { key: "ratio", label: "EMF Ratio E₁ / E₂ = l₁ / l₂", unit: "ratio", expected: E4_CELLS.leclanche.trueEmfV / E4_CELLS.daniell.trueEmfV, tolerance: 0.04, hint: `1.48 / 1.08 ≈ 1.370.` },
        ],
      }}
      independentPassed={indDone}
      onIndependentPassed={() => { setIndDone(true); handleCommitPair(); }}
      observationColumns={[
        { key: "vDrop", label: "Wire Drop (V)", align: "right" },
        { key: "l1", label: "l₁ Leclanché (cm)", align: "right" },
        { key: "l2", label: "l₂ Daniell (cm)", align: "right" },
        { key: "ratio", label: "E₁/E₂ = l₁/l₂", align: "right" },
      ]}
      observationRows={obsRows}
      onDeleteRow={(id) => setRows((p) => p.filter((x) => x.id !== id))}
      onClearRows={() => setRows([])}
      calculations={
        meanRatio !== null
          ? [{ title: `Mean EMF Ratio (${rows.length} sets)`, formula: "E₁ / E₂ = l₁ / l₂", substitution: `(${rows.map((r) => r.ratio.toFixed(3)).join(" + ")}) / ${rows.length}`, result: `E₁ / E₂ = ${meanRatio.toFixed(3)} (True 1.48/1.08 = 1.370)` }]
          : []
      }
      results={[
        { label: "Measured Ratio E₁ / E₂", value: meanRatio ? meanRatio.toFixed(3) : "Pending", subtext: "Leclanché / Daniell Cell", tone: "emerald" },
        { label: "Potential Gradient φ", value: `${(st.phiVPerCm * 1000).toFixed(2)} mV/cm`, subtext: `Driver Drop = ${driverDropV.toFixed(1)} V over 400 cm`, tone: "blue" },
      ]}
      renderVirtualLab={() => (
        <div className="space-y-4">
          <ThreeLabCanvas
            badgeText="3D 4-Wire Potentiometer Board (Class 12 E4)"
            statusPill={st.isNull ? `NULL POINT at l = ${jockeyCm.toFixed(1)} cm!` : `Galv: ${st.galvDeflection} div`}
            initialCamera={{ azimuth: 0.16, elevation: 0.44, distance: 8.8, lookAtY: -0.2 }}
            buildScene={(_scene, root) => {
              const board = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.25, 2.6), new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.65 }));
              board.position.y = -1.1;
              root.add(board);
              const wireMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.9 });
              for (let w = 0; w < 4; w++) {
                const seg = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 6.0, 10), wireMat);
                seg.rotation.z = Math.PI / 2;
                seg.position.set(0, -0.94, -0.6 + w * 0.4);
                root.add(seg);
              }
              const cell1 = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.9, 20), new THREE.MeshStandardMaterial({ color: 0x3b82f6 }));
              cell1.position.set(-2.5, -0.5, -1.7);
              const cell2 = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.9, 20), new THREE.MeshStandardMaterial({ color: 0xd97706 }));
              cell2.position.set(-1.5, -0.5, -1.7);
              root.add(cell1, cell2);

              const jockey = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.72, 16), new THREE.MeshStandardMaterial({ color: 0xd4a843, metalness: 0.85 }));
              jockey.rotation.x = Math.PI;
              root.add(jockey);

              return () => {
                const l = liveRef.current.jockeyCm;
                const wireIdx = Math.min(3, Math.floor(l / 100));
                const within = l - wireIdx * 100;
                const dirX = wireIdx % 2 === 0 ? -3.0 + (within / 100) * 6.0 : 3.0 - (within / 100) * 6.0;
                jockey.position.set(dirX, -0.55, -0.6 + wireIdx * 0.4);
              };
            }}
          />

          <div className="bg-white rounded-2xl border border-slate-200 p-4 space-y-3">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 items-center">
              <AnalogMeterGauge label="Galvanometer" unit="div" value={st.galvDeflection} min={-30} max={30} centerZero highlightNull={st.isNull} />
              <div className="md:col-span-2 space-y-3">
                <div className="grid grid-cols-2 gap-2">
                  <button type="button" onClick={() => setActiveCell("leclanche")} className={`p-2 rounded-xl border text-xs font-bold cursor-pointer ${activeCell === "leclanche" ? "bg-blue-600 text-white border-blue-600" : "bg-slate-50 text-slate-700 border-slate-200"}`}>
                    Two-Way Key: {E4_CELLS.leclanche.name}
                  </button>
                  <button type="button" onClick={() => setActiveCell("daniell")} className={`p-2 rounded-xl border text-xs font-bold cursor-pointer ${activeCell === "daniell" ? "bg-amber-600 text-white border-amber-600" : "bg-slate-50 text-slate-700 border-slate-200"}`}>
                    Two-Way Key: {E4_CELLS.daniell.name}
                  </button>
                </div>

                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span className="font-bold text-slate-600">Driver Wire Voltage:</span>
                  {[2.0, 2.4, 2.8, 3.2].map((v) => (
                    <button key={v} type="button" onClick={() => { setDriverDropV(v); setSavedL1(null); setSavedL2(null); }} className={`px-2.5 py-1 rounded-lg font-mono font-bold cursor-pointer ${driverDropV === v ? "bg-slate-900 text-white" : "bg-slate-100 text-slate-700"}`}>
                      {v.toFixed(1)} V
                    </button>
                  ))}
                </div>

                <div className="space-y-1">
                  <div className="flex justify-between text-xs font-bold text-slate-700">
                    <span>Slide Jockey Position on 400 cm Wire</span>
                    <span className="font-mono text-indigo-700">l = {jockeyCm.toFixed(1)} cm (Saved l₁={savedL1 ?? "—"} / l₂={savedL2 ?? "—"})</span>
                  </div>
                  <input type="range" min={10} max={390} step={0.5} value={jockeyCm} onChange={(e) => setJockeyCm(parseFloat(e.target.value))} className="w-full accent-blue-600 cursor-pointer" />
                </div>

                <div className="flex flex-wrap justify-end gap-2">
                  {learningMode === "guided" && (
                    <button type="button" onClick={() => setJockeyCm(st.nullCm)} className="px-3 py-1.5 rounded-xl bg-slate-100 text-xs font-bold flex items-center gap-1 cursor-pointer">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /> Locate Null ({st.nullCm} cm)
                    </button>
                  )}
                  {st.isNull && (
                    <button
                      type="button"
                      onClick={() => (activeCell === "leclanche" ? setSavedL1(Number(jockeyCm.toFixed(1))) : setSavedL2(Number(jockeyCm.toFixed(1))))}
                      className="px-3 py-1.5 rounded-xl bg-blue-600 text-white text-xs font-black cursor-pointer"
                    >
                      Save {activeCell === "leclanche" ? "l₁" : "l₂"} ({jockeyCm.toFixed(1)} cm)
                    </button>
                  )}
                  {learningMode === "guided" && savedL1 !== null && savedL2 !== null && (
                    <button type="button" onClick={handleCommitPair} className="px-3.5 py-1.5 rounded-xl bg-emerald-600 text-white text-xs font-black flex items-center gap-1 cursor-pointer">
                      <Plus className="w-3.5 h-3.5" /> Record Pair
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    />
  );
};

export default Exp04PotentiometerEmf;
