// experiments/physics12/Exp05PotentiometerInternalR.tsx
// Class 12 Physics E5: Determination of Internal Resistance of a Primary Cell
// Using a Potentiometer (NCERT Experiments_5.pmd.pdf, pp. 1-4).

import React, { useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { Plus, CheckCircle2, Power } from "lucide-react";
import { PhysicsLabShell, LabObservationRow } from "../../framework/PhysicsLabShell";
import { ThreeLabCanvas } from "../../framework/ThreeLabCanvas";
import { AnalogMeterGauge } from "./components/AnalogMeterGauge";
import {
  E5_TRUE_INTERNAL_R_OHM,
  computeInternalResistanceFromLengths,
  computePotentiometerInternalRState,
} from "./engines/elecEngines";

interface E5Row {
  id: string;
  shuntR: number;
  l1Cm: number;
  l2Cm: number;
  rOhm: number;
}

export const Exp05PotentiometerInternalR: React.FC = () => {
  const [learningMode, setLearningMode] = useState<"guided" | "independent">("guided");
  const [shuntR, setShuntR] = useState<number>(5);
  const [keyK2Closed, setKeyK2Closed] = useState(false);
  const [jockeyCm, setJockeyCm] = useState<number>(220);
  const [savedL1, setSavedL1] = useState<number | null>(null);
  const [savedL2, setSavedL2] = useState<number | null>(null);
  const [guidedDone, setGuidedDone] = useState(false);
  const [indDone, setIndDone] = useState(false);
  const [rows, setRows] = useState<E5Row[]>([]);

  const driverDropV = 2.4;
  const st = useMemo(
    () => computePotentiometerInternalRState(shuntR, keyK2Closed, driverDropV, jockeyCm),
    [shuntR, keyK2Closed, jockeyCm]
  );

  const liveRef = useRef({ jockeyCm, keyK2Closed });
  liveRef.current = { jockeyCm, keyK2Closed };

  const trueL1 = computePotentiometerInternalRState(shuntR, false, driverDropV, 0).nullCm;
  const trueL2 = computePotentiometerInternalRState(shuntR, true, driverDropV, 0).nullCm;

  const handleCommit = () => {
    const l1 = savedL1 ?? trueL1;
    const l2 = savedL2 ?? trueL2;
    const r = computeInternalResistanceFromLengths(shuntR, l1, l2);
    setRows((p) => [...p, { id: `c12e5-${Date.now()}`, shuntR, l1Cm: l1, l2Cm: l2, rOhm: r }]);
    setSavedL2(null);
  };

  const meanR = rows.length ? rows.reduce((a, b) => a + b.rOhm, 0) / rows.length : null;
  const obsRows: LabObservationRow[] = rows.map((r) => ({
    id: r.id,
    cells: { R: r.shuntR, l1: r.l1Cm.toFixed(1), l2: r.l2Cm.toFixed(1), r: r.rOhm.toFixed(2) },
  }));

  return (
    <PhysicsLabShell
      experimentNumber={5}
      code="E5"
      sourcePdfRef="NCERT Class 12 Physics Lab Manual • Experiments_5.pmd.pdf, pp. 1–4 (Manual pp. 49–52)"
      overviewSummary="Determine the internal resistance r = R(l₁ − l₂)/l₂ of a Leclanché primary cell using a 3D Potentiometer by balancing open-circuit EMF (l₁, key K₂ open) and shunted terminal potential difference (l₂, key K₂ closed across resistance box R)."
      aim="To determine the internal resistance of a given primary cell using a potentiometer."
      apparatus={[
        { name: "4-Wire Potentiometer Board & Driver Battery", spec: "400 cm uniform resistance wire with jockey & galvanometer" },
        { name: "Leclanché Primary Cell & Shunt Resistance Box (R)", spec: "R = 2–10 Ω connected via plug key K₂ in parallel with cell" },
      ]}
      apparatusExplanation={[
        "With key K₂ open, the cell delivers zero current and balances at length l₁ proportional to full EMF E.",
        "With key K₂ closed across known shunt R, current flows through R and internal resistance r, dropping terminal voltage to V = ER/(R + r), which balances at a shorter length l₂ < l₁.",
      ]}
      theory={[
        "E = φ l₁ and V = φ l₂ ⇒ E / V = l₁ / l₂. Since E / V = (R + r) / R = 1 + r/R, solving for internal resistance yields r = R (l₁ − l₂) / l₂.",
      ]}
      formulae={[
        { name: "Internal Resistance (r)", formula: "r = R × (l₁ − l₂) / l₂", units: "Ω" },
      ]}
      procedure={[
        "Keep Shunt Key K₂ OPEN, slide jockey to locate open-circuit null length l₁, and save l₁.",
        "Insert a resistance R (e.g., 3, 5, 8, 10 Ω) in the shunt box, close Key K₂, and locate the shorter null length l₂.",
        "Compute r = R(l₁ − l₂)/l₂ across 4 values of R and calculate the mean internal resistance r.",
      ]}
      precautions={[
        "Close key K₂ only briefly while locating l₂ so the primary cell does not polarize.",
        "Keep driver rheostat unchanged throughout the experiment.",
      ]}
      sourcesOfError={[
        "Cell polarization increasing internal resistance r if K₂ stays closed too long.",
        "Contact resistance in shunt box plugs.",
      ]}
      discussion={[
        "Internal resistance depends on electrolyte concentration, electrode separation, immersed plate area, and temperature.",
      ]}
      selfAssessment={[
        "Why is balance length l₂ always smaller than open-circuit length l₁?",
      ]}
      vivaQuestions={[
        {
          id: "c12e5-q1",
          topic: "Formula",
          question: "In the potentiometer internal resistance experiment, if open-circuit balance is l₁ and shunted balance across R is l₂, internal resistance r equals:",
          options: ["R (l₁ − l₂) / l₂", "R (l₁ + l₂) / l₂", "R l₂ / l₁", "R (l₂ − l₁) / l₁"],
          correctIndex: 0,
          modelAnswer: "r = R (l₁ − l₂) / l₂, since E/V = l₁/l₂ = (R + r)/R.",
          explanation: "Terminal voltage V < E so l₂ < l₁, ensuring r > 0.",
        },
      ]}
      learningMode={learningMode}
      onChangeLearningMode={setLearningMode}
      guidedSteps={[
        { title: "Measure Open-Circuit Length l₁ (Key K₂ Open)", instruction: "Keep K₂ Open, locate null point, and click 'Save l₁'.", hint: `Open-circuit null l₁ ≈ ${trueL1} cm.`, isComplete: savedL1 !== null || rows.length >= 1 },
        { title: "Close Shunt Key K₂ & Find l₂", instruction: "Close Key K₂ across shunt R, locate shorter null l₂, save l₂, and record.", hint: `Closed-circuit null l₂ ≈ ${trueL2} cm.`, isComplete: rows.length >= 1 },
        { title: "Record ≥ 3 Shunt Values (R = 3, 5, 8 Ω)", instruction: "Vary R across 3 values and record internal resistance r for each.", hint: `Recorded ${rows.length}/3 trials.`, isComplete: rows.length >= 3 },
      ]}
      guidedCompleted={guidedDone}
      onCompleteGuided={() => setGuidedDone(true)}
      independentChallenge={{
        prompt: `With Shunt R = ${shuntR} Ω, l₁ = ${trueL1} cm, and l₂ = ${trueL2} cm, compute Internal Resistance r = R(l₁ − l₂)/l₂ (Ω).`,
        fields: [
          { key: "r", label: "Internal Resistance r", unit: "Ω", expected: E5_TRUE_INTERNAL_R_OHM, tolerance: 0.1, hint: `${shuntR} × (${trueL1} − ${trueL2}) / ${trueL2} ≈ ${E5_TRUE_INTERNAL_R_OHM} Ω.` },
        ],
      }}
      independentPassed={indDone}
      onIndependentPassed={() => { setIndDone(true); handleCommit(); }}
      observationColumns={[
        { key: "R", label: "Shunt R (Ω)", align: "right" },
        { key: "l1", label: "Open l₁ (cm)", align: "right" },
        { key: "l2", label: "Shunted l₂ (cm)", align: "right" },
        { key: "r", label: "r = R(l₁−l₂)/l₂ (Ω)", align: "right" },
      ]}
      observationRows={obsRows}
      onDeleteRow={(id) => setRows((p) => p.filter((x) => x.id !== id))}
      onClearRows={() => setRows([])}
      calculations={
        meanR !== null
          ? [{ title: `Mean Internal Resistance (${rows.length} shunts)`, formula: "r = R (l₁ − l₂) / l₂", substitution: `Mean of [${rows.map((x) => x.rOhm.toFixed(2)).join(", ")}]`, result: `r = ${meanR.toFixed(2)} Ω` }]
          : []
      }
      results={[
        { label: "Cell Internal Resistance (r)", value: meanR ? `${meanR.toFixed(2)} Ω` : "Pending", subtext: "Leclanché Primary Cell", tone: "emerald" },
        { label: "Terminal Voltage Across Cell", value: `${st.terminalV.toFixed(3)} V`, subtext: keyK2Closed ? `Shunted across R = ${shuntR} Ω` : "Open-Circuit EMF", tone: "blue" },
      ]}
      renderVirtualLab={() => (
        <div className="space-y-4">
          <ThreeLabCanvas
            badgeText="3D Potentiometer Internal Resistance Rig (E5)"
            statusPill={st.isNull ? `Null at ${jockeyCm.toFixed(1)} cm (K₂ ${keyK2Closed ? "Closed" : "Open"})` : `Galv: ${st.galvDeflection} div`}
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
              const rBox = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.6, 0.8), new THREE.MeshStandardMaterial({ color: 0x1e293b }));
              rBox.position.set(1.8, -0.7, -1.7);
              root.add(rBox);
              const k2Indicator = new THREE.Mesh(new THREE.SphereGeometry(0.15, 16, 16), new THREE.MeshStandardMaterial({ color: 0x10b981 }));
              k2Indicator.position.set(1.8, -0.25, -1.7);
              root.add(k2Indicator);
              const jockey = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.72, 16), new THREE.MeshStandardMaterial({ color: 0xd4a843, metalness: 0.85 }));
              jockey.rotation.x = Math.PI;
              root.add(jockey);

              return () => {
                const l = liveRef.current.jockeyCm;
                const wi = Math.min(3, Math.floor(l / 100));
                const rem = l - wi * 100;
                jockey.position.set(wi % 2 === 0 ? -3.0 + (rem / 100) * 6.0 : 3.0 - (rem / 100) * 6.0, -0.55, -0.6 + wi * 0.4);
                (k2Indicator.material as THREE.MeshStandardMaterial).color.set(liveRef.current.keyK2Closed ? 0x10b981 : 0x64748b);
              };
            }}
          />

          <div className="bg-white rounded-2xl border border-slate-200 p-4 space-y-3">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 items-center">
              <AnalogMeterGauge label="Galvanometer" unit="div" value={st.galvDeflection} min={-30} max={30} centerZero highlightNull={st.isNull} />
              <div className="md:col-span-2 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => setKeyK2Closed((k) => !k)}
                    className={`px-3.5 py-1.5 rounded-xl text-xs font-black flex items-center gap-1.5 cursor-pointer ${
                      keyK2Closed ? "bg-emerald-600 text-white" : "bg-slate-200 text-slate-800"
                    }`}
                  >
                    <Power className="w-3.5 h-3.5" /> Shunt Key K₂: {keyK2Closed ? "CLOSED (Measure l₂)" : "OPEN (Measure l₁)"}
                  </button>
                  <div className="flex items-center gap-1.5">
                    <span className="text-xs font-bold text-slate-600">Shunt R:</span>
                    {[2, 3, 5, 8, 10].map((r) => (
                      <button key={r} type="button" onClick={() => { setShuntR(r); setSavedL2(null); }} className={`px-2.5 py-1 rounded-lg text-xs font-mono font-bold cursor-pointer ${shuntR === r ? "bg-blue-600 text-white" : "bg-slate-100 text-slate-700"}`}>
                        {r} Ω
                      </button>
                    ))}
                  </div>
                </div>
                <input type="range" min={10} max={390} step={0.5} value={jockeyCm} onChange={(e) => setJockeyCm(parseFloat(e.target.value))} className="w-full accent-blue-600 cursor-pointer" />
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
                  <span>l = {jockeyCm.toFixed(1)} cm • Saved l₁={savedL1 ?? "—"}, l₂={savedL2 ?? "—"}</span>
                  <div className="flex gap-2">
                    {learningMode === "guided" && (
                      <button type="button" onClick={() => setJockeyCm(st.nullCm)} className="px-3 py-1.5 rounded-xl bg-slate-100 font-sans font-bold flex items-center gap-1 cursor-pointer">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /> Locate Null ({st.nullCm} cm)
                      </button>
                    )}
                    {st.isNull && (
                      <button type="button" onClick={() => (keyK2Closed ? setSavedL2(Number(jockeyCm.toFixed(1))) : setSavedL1(Number(jockeyCm.toFixed(1))))} className="px-3 py-1.5 rounded-xl bg-blue-600 text-white font-sans font-black cursor-pointer">
                        Save {keyK2Closed ? "l₂" : "l₁"}
                      </button>
                    )}
                    {learningMode === "guided" && savedL1 !== null && savedL2 !== null && (
                      <button type="button" onClick={handleCommit} className="px-3.5 py-1.5 rounded-xl bg-emerald-600 text-white font-sans font-black flex items-center gap-1 cursor-pointer">
                        <Plus className="w-3.5 h-3.5" /> Record r
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    />
  );
};

export default Exp05PotentiometerInternalR;
