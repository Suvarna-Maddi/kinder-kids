// experiments/physics12/Exp06GalvanometerHalfDeflection.tsx
// Class 12 Physics E6: Resistance of a Galvanometer by Half-Deflection Method
// and Its Figure of Merit (NCERT E-6-7.pmd.pdf, pp. 1-6).

import React, { useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { Plus, CheckCircle2, Power } from "lucide-react";
import { PhysicsLabShell, LabObservationRow } from "../../framework/PhysicsLabShell";
import { ThreeLabCanvas } from "../../framework/ThreeLabCanvas";
import { AnalogMeterGauge } from "./components/AnalogMeterGauge";
import {
  E6_CELL_EMF_V,
  E6_TRUE_G_OHM,
  computeGalvanometerGAndK,
  computeHalfDeflectionState,
} from "./engines/elecEngines";

interface E6Row {
  id: string;
  highR: number;
  thetaOpen: number;
  shuntS: number;
  G: number;
  kMicroA: number;
}

export const Exp06GalvanometerHalfDeflection: React.FC = () => {
  const [learningMode, setLearningMode] = useState<"guided" | "independent">("guided");
  const [highR, setHighR] = useState<number>(4900);
  const [shuntS, setShuntS] = useState<number>(150);
  const [keyK2Closed, setKeyK2Closed] = useState(false);
  const [guidedDone, setGuidedDone] = useState(false);
  const [indDone, setIndDone] = useState(false);
  const [rows, setRows] = useState<E6Row[]>([]);

  const st = useMemo(() => computeHalfDeflectionState(highR, shuntS, keyK2Closed), [highR, shuntS, keyK2Closed]);
  const liveRef = useRef({ theta: st.thetaDiv, keyK2Closed });
  liveRef.current = { theta: st.thetaDiv, keyK2Closed };

  const idealShuntS = Number(((highR * E6_TRUE_G_OHM) / (highR + E6_TRUE_G_OHM)).toFixed(1));

  const handleRecord = () => {
    const calc = computeGalvanometerGAndK(E6_CELL_EMF_V, highR, shuntS, st.thetaOpenDiv);
    setRows((p) => [
      ...p,
      { id: `c12e6-${Date.now()}`, highR, thetaOpen: st.thetaOpenDiv, shuntS, G: calc.G, kMicroA: calc.kMicroAPerDiv },
    ]);
  };

  const meanG = rows.length ? rows.reduce((a, b) => a + b.G, 0) / rows.length : null;
  const meanK = rows.length ? rows.reduce((a, b) => a + b.kMicroA, 0) / rows.length : null;

  const obsRows: LabObservationRow[] = rows.map((r) => ({
    id: r.id,
    cells: { R: r.highR, th: r.thetaOpen.toFixed(1), th2: (r.thetaOpen / 2).toFixed(1), S: r.shuntS.toFixed(1), G: r.G.toFixed(1), k: r.kMicroA.toFixed(2) },
  }));

  return (
    <PhysicsLabShell
      experimentNumber={6}
      code="E6"
      sourcePdfRef="NCERT Class 12 Physics Lab Manual • E-6-7.pmd.pdf, pp. 1–6 (Manual pp. 53–58)"
      overviewSummary="Determine the internal coil resistance G of a Weston moving-coil galvanometer by the Half-Deflection Method (G = RS / (R − S)) and compute its Figure of Merit k = E / [(R + G)θ]."
      aim="To determine the resistance of a galvanometer by half-deflection method and to find its figure of merit."
      apparatus={[
        { name: "Weston Moving-Coil Galvanometer", spec: "30 divisions on each side; true G = 100 Ω, k = 20 µA/div" },
        { name: "High Resistance Box (R: 0–10 kΩ) & Low Shunt Box (S: 0–300 Ω)", spec: "Connected with 2 V accumulator & keys K₁, K₂" },
      ]}
      apparatusExplanation={[
        "High series resistance R (≫ G) keeps total circuit current practically constant when parallel shunt S is switched in via key K₂.",
        "When S is tuned so galvanometer deflection drops from θ to exactly θ/2, half the current flows through S and half through G ⇒ G = R·S / (R − S) ≈ S.",
      ]}
      theory={[
        "With key K₂ open: θ ∝ E / (R + G). Closing key K₂ across shunt S halves the galvanometer deflection when G = R·S / (R − S).",
        "Figure of merit k is the current required to produce a unit (1 division) deflection: k = E / [(R + G) θ].",
      ]}
      formulae={[
        { name: "Galvanometer Resistance (G)", formula: "G = (R × S) / (R − S)", units: "Ω" },
        { name: "Figure of Merit (k)", formula: "k = E / [(R + G) θ]", units: "A/div (µA/div)" },
      ]}
      procedure={[
        "Keep Shunt Key K₂ OPEN and choose a large resistance R (e.g., 4000–7000 Ω) to get an even deflection θ (e.g., 16–24 div).",
        "Close Key K₂ and tune low-resistance shunt S smoothly until galvanometer deflection drops strictly to θ / 2.",
        "Record R, θ, S, compute G = RS/(R − S) and k = E/[(R + G)θ], and repeat for 3 different values of R.",
      ]}
      precautions={[
        "Always choose R much larger than G (R ≥ 3000 Ω) so closing K₂ does not overload the cell.",
        "Start with a large R before closing K₁ to protect the delicate galvanometer coil from excessive current.",
      ]}
      sourcesOfError={[
        "Non-negligible internal resistance of the battery or contact resistance in shunt box S.",
      ]}
      discussion={[
        "Knowing both G and figure of merit k (hence full-scale current I_g = N·k) is the essential prerequisite for Experiment 7 (converting the galvanometer into an ammeter or voltmeter).",
      ]}
      selfAssessment={[
        "Why is R chosen to be very large compared to S in the half-deflection method?",
      ]}
      vivaQuestions={[
        {
          id: "c12e6-q1",
          topic: "Figure of Merit",
          question: "What is the definition of the Figure of Merit (k) of a galvanometer?",
          options: [
            "Current required to produce a deflection of 1 scale division (k = I / θ)",
            "Total voltage across the cell",
            "Resistance per unit length of the coil",
            "Maximum deflection angle",
          ],
          correctIndex: 0,
          modelAnswer: "k is the current per unit scale division (A/div or µA/div); full-scale current is I_g = N·k.",
          explanation: "Smaller k means a more sensitive galvanometer.",
        },
      ]}
      learningMode={learningMode}
      onChangeLearningMode={setLearningMode}
      guidedSteps={[
        { title: "Set High R & Note Open Deflection θ", instruction: "Choose high series resistance R (e.g. 4900 Ω) with Key K₂ OPEN.", hint: "Check θ_open on the galvanometer dial.", isComplete: st.thetaOpenDiv >= 10 && st.thetaOpenDiv <= 28 },
        { title: "Close Key K₂ & Tune Shunt S to θ / 2", instruction: "Close Key K₂ and adjust Shunt S until deflection drops strictly to half (θ/2).", hint: `Tune S near ${idealShuntS} Ω.`, isComplete: st.isHalfDeflection },
        { title: "Record ≥ 3 Half-Deflection Trials", instruction: "Repeat across 3 values of R (e.g. 3900, 4900, 6500 Ω) and record G and k.", hint: `Recorded ${rows.length}/3 trials.`, isComplete: rows.length >= 3 },
      ]}
      guidedCompleted={guidedDone}
      onCompleteGuided={() => setGuidedDone(true)}
      independentChallenge={{
        prompt: `With E = 2.0 V, R = ${highR} Ω, θ_open = ${st.thetaOpenDiv.toFixed(1)} div, and half-deflection shunt S = ${idealShuntS} Ω, compute G (Ω) and Figure of Merit k (µA/div).`,
        fields: [
          { key: "G", label: "Galvanometer Resistance G", unit: "Ω", expected: E6_TRUE_G_OHM, tolerance: 3.0, hint: `G = RS/(R − S) ≈ 100 Ω.` },
          { key: "k", label: "Figure of Merit k", unit: "µA/div", expected: 20.0, tolerance: 1.0, hint: `k = E / [(R + G)θ] × 10⁶ ≈ 20.0 µA/div.` },
        ],
      }}
      independentPassed={indDone}
      onIndependentPassed={() => { setIndDone(true); handleRecord(); }}
      observationColumns={[
        { key: "R", label: "High R (Ω)", align: "right" },
        { key: "th", label: "θ (div)", align: "right" },
        { key: "th2", label: "θ/2 (div)", align: "right" },
        { key: "S", label: "Shunt S (Ω)", align: "right" },
        { key: "G", label: "G (Ω)", align: "right" },
        { key: "k", label: "k (µA/div)", align: "right" },
      ]}
      observationRows={obsRows}
      onDeleteRow={(id) => setRows((p) => p.filter((x) => x.id !== id))}
      onClearRows={() => setRows([])}
      calculations={
        meanG && meanK
          ? [{ title: "Mean Galvanometer Resistance G & Figure of Merit k", formula: "G = RS/(R − S),   k = E / [(R + G)θ]", substitution: `Averaged across ${rows.length} half-deflection sets`, result: `G = ${meanG.toFixed(1)} Ω,  k = ${meanK.toFixed(2)} µA/div` }]
          : []
      }
      results={[
        { label: "Galvanometer Resistance (G)", value: meanG ? `${meanG.toFixed(1)} Ω` : "Pending", subtext: "Half-Deflection Method", tone: "blue" },
        { label: "Figure of Merit (k)", value: meanK ? `${meanK.toFixed(2)} µA/div` : "Pending", subtext: meanK ? `I_g (30 div) = ${((meanK * 30) / 1000).toFixed(2)} mA` : "Record ≥ 3 trials", tone: "emerald" },
      ]}
      renderVirtualLab={() => (
        <div className="space-y-4">
          <ThreeLabCanvas
            badgeText="3D Half-Deflection Galvanometer Circuit (E6)"
            statusPill={st.isHalfDeflection ? `HALF-DEFLECTION! θ/2 = ${st.thetaDiv} div` : `Deflection θ = ${st.thetaDiv} div (Open: ${st.thetaOpenDiv})`}
            initialCamera={{ azimuth: 0.22, elevation: 0.34, distance: 8.6, lookAtY: -0.1 }}
            buildScene={(_scene, root) => {
              const board = new THREE.Mesh(new THREE.BoxGeometry(6.6, 0.24, 3.2), new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.7 }));
              board.position.y = -1.2;
              root.add(board);

              const rHighBox = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.75, 1.1), new THREE.MeshStandardMaterial({ color: 0x1e293b }));
              rHighBox.position.set(-1.8, -0.7, -0.6);
              const sShuntBox = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.65, 0.9), new THREE.MeshStandardMaterial({ color: 0x0f766e }));
              sShuntBox.position.set(1.8, -0.75, -0.6);
              const galvBox = new THREE.Mesh(new THREE.BoxGeometry(1.5, 1.15, 1.0), new THREE.MeshStandardMaterial({ color: 0x0f172a }));
              galvBox.position.set(0, -0.5, 0.75);
              root.add(rHighBox, sShuntBox, galvBox);

              const needlePivot = new THREE.Group();
              needlePivot.position.set(0, -0.65, 1.28);
              root.add(needlePivot);
              const needle = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.75, 0.03), new THREE.MeshStandardMaterial({ color: 0xef4444 }));
              needle.position.y = 0.38;
              needlePivot.add(needle);

              return () => {
                needlePivot.rotation.z = -(liveRef.current.theta / 30) * 0.95;
              };
            }}
          />

          <div className="bg-white rounded-2xl border border-slate-200 p-4 space-y-3">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 items-center">
              <AnalogMeterGauge label="Galvanometer (0–30 div)" unit="div" value={st.thetaDiv} min={0} max={30} highlightNull={st.isHalfDeflection} />
              <div className="md:col-span-2 space-y-3">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-xs font-bold text-slate-600">High Series R:</span>
                  {[3900, 4900, 5900, 6900].map((r) => (
                    <button key={r} type="button" onClick={() => setHighR(r)} className={`px-2.5 py-1 rounded-lg text-xs font-mono font-bold cursor-pointer ${highR === r ? "bg-blue-600 text-white" : "bg-slate-100 text-slate-700"}`}>
                      {r} Ω
                    </button>
                  ))}
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setKeyK2Closed((k) => !k)}
                    className={`px-3.5 py-1.5 rounded-xl text-xs font-black flex items-center gap-1.5 cursor-pointer ${
                      keyK2Closed ? "bg-emerald-600 text-white" : "bg-slate-200 text-slate-800"
                    }`}
                  >
                    <Power className="w-3.5 h-3.5" /> Shunt Key K₂: {keyK2Closed ? "CLOSED" : "OPEN"}
                  </button>
                  <span className="text-xs font-mono text-slate-600">
                    Target Half-Deflection: <strong>{(st.thetaOpenDiv / 2).toFixed(1)} div</strong>
                  </span>
                </div>
                <div className="space-y-1">
                  <div className="flex justify-between text-xs font-bold text-slate-700">
                    <span>Low-Resistance Shunt Box (S)</span>
                    <span className="font-mono text-emerald-700">S = {shuntS.toFixed(1)} Ω</span>
                  </div>
                  <input type="range" min={20} max={220} step={0.5} disabled={!keyK2Closed} value={shuntS} onChange={(e) => setShuntS(parseFloat(e.target.value))} className="w-full accent-emerald-600 cursor-pointer disabled:opacity-40" />
                </div>
                <div className="flex justify-end gap-2">
                  {learningMode === "guided" && keyK2Closed && (
                    <button type="button" onClick={() => setShuntS(idealShuntS)} className="px-3 py-1.5 rounded-xl bg-slate-100 text-xs font-bold flex items-center gap-1 cursor-pointer">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /> Tune to θ/2
                    </button>
                  )}
                  {learningMode === "guided" && st.isHalfDeflection && (
                    <button type="button" onClick={handleRecord} className="px-3.5 py-1.5 rounded-xl bg-emerald-600 text-white text-xs font-black flex items-center gap-1 cursor-pointer">
                      <Plus className="w-3.5 h-3.5" /> Record Trial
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

export default Exp06GalvanometerHalfDeflection;
