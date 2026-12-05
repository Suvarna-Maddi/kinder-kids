// experiments/physics12/Exp03MetreBridgeCombination.tsx
// Class 12 Physics E3: Verification of Laws of Combination of Resistances
// (Series and Parallel) Using a Metre Bridge (NCERT Experiments_3.pmd.pdf, pp. 1-6).

import React, { useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { Plus, CheckCircle2 } from "lucide-react";
import { PhysicsLabShell, LabObservationRow } from "../../framework/PhysicsLabShell";
import { ThreeLabCanvas } from "../../framework/ThreeLabCanvas";
import { AnalogMeterGauge } from "./components/AnalogMeterGauge";
import { computeCombinationTheoretical, computeMetreBridgeBalance } from "./engines/elecEngines";

type ComboMode = "r1" | "r2" | "series" | "parallel";

interface E3Row {
  id: string;
  mode: ComboMode;
  knownR: number;
  lCm: number;
  measuredOhm: number;
}

export const Exp03MetreBridgeCombination: React.FC = () => {
  const [learningMode, setLearningMode] = useState<"guided" | "independent">("guided");
  const [comboMode, setComboMode] = useState<ComboMode>("r1");
  const [knownR, setKnownR] = useState<number>(4);
  const [jockeyCm, setJockeyCm] = useState<number>(50);
  const [guidedDone, setGuidedDone] = useState(false);
  const [indDone, setIndDone] = useState(false);
  const [rows, setRows] = useState<E3Row[]>([]);

  const trueR1 = 3.0;
  const trueR2 = 6.0;
  const theo = computeCombinationTheoretical(trueR1, trueR2);
  const activeTargetOhm =
    comboMode === "r1"
      ? trueR1
      : comboMode === "r2"
      ? trueR2
      : comboMode === "series"
      ? theo.rSeries
      : theo.rParallel;

  const st = useMemo(
    () => computeMetreBridgeBalance(knownR, activeTargetOhm, jockeyCm),
    [knownR, activeTargetOhm, jockeyCm]
  );

  const liveRef = useRef({ jockeyCm, comboMode });
  liveRef.current = { jockeyCm, comboMode };

  const handleRecord = () => {
    setRows((p) => [
      ...p,
      { id: `c12e3-${Date.now()}`, mode: comboMode, knownR, lCm: Number(jockeyCm.toFixed(1)), measuredOhm: st.computedS },
    ]);
  };

  const meanMode = (m: ComboMode) => {
    const sub = rows.filter((r) => r.mode === m);
    return sub.length ? sub.reduce((a, b) => a + b.measuredOhm, 0) / sub.length : null;
  };
  const mR1 = meanMode("r1");
  const mR2 = meanMode("r2");
  const mSeries = meanMode("series");
  const mParallel = meanMode("parallel");

  const modeLabels: Record<ComboMode, string> = {
    r1: "Resistor r₁ Alone",
    r2: "Resistor r₂ Alone",
    series: "Series (r₁ + r₂)",
    parallel: "Parallel (r₁ ∥ r₂)",
  };

  const obsRows: LabObservationRow[] = rows.map((r) => ({
    id: r.id,
    cells: {
      cfg: modeLabels[r.mode],
      R: r.knownR,
      l: r.lCm.toFixed(1),
      rem: (100 - r.lCm).toFixed(1),
      res: r.measuredOhm.toFixed(2),
    },
  }));

  return (
    <PhysicsLabShell
      experimentNumber={3}
      code="E3"
      sourcePdfRef="NCERT Class 12 Physics Lab Manual • Experiments_3.pmd.pdf, pp. 1–6 (Manual pp. 36–41)"
      overviewSummary="Measure two individual resistance coils (r₁ = 3 Ω, r₂ = 6 Ω) and then connect them in Series and Parallel in the left gap of a 3D Metre Bridge to experimentally verify R_s = r₁ + r₂ and 1/R_p = 1/r₁ + 1/r₂."
      aim="To verify the laws of combination of resistances (series and parallel) using a metre bridge."
      apparatus={[
        { name: "Metre Bridge, Galvanometer & Jockey", spec: "100 cm uniform bridge wire with known Resistance Box R" },
        { name: "Two Resistance Coils (r₁, r₂)", spec: "r₁ = 3.0 Ω and r₂ = 6.0 Ω configurable singly, in series, or in parallel" },
      ]}
      apparatusExplanation={[
        "In Series, coils r₁ and r₂ are joined end-to-end across gap E so the same current passes through both.",
        "In Parallel, both ends of r₁ and r₂ are connected together across gap E so both share the same potential difference.",
      ]}
      theory={[
        "Law of Series Combination: Effective resistance equals the sum of individual resistances, R_s = r₁ + r₂.",
        "Law of Parallel Combination: Reciprocal of effective resistance equals the sum of reciprocals, 1/R_p = 1/r₁ + 1/r₂ ⇒ R_p = (r₁ r₂) / (r₁ + r₂).",
      ]}
      formulae={[
        { name: "Series Combination", formula: "R_s = r₁ + r₂", units: "Ω" },
        { name: "Parallel Combination", formula: "R_p = (r₁ r₂) / (r₁ + r₂)", units: "Ω" },
      ]}
      procedure={[
        "Measure r₁ alone and r₂ alone in gap E of the Metre Bridge using null deflection.",
        "Connect r₁ and r₂ in Series across gap E, locate null balance, and verify R_s ≈ r₁ + r₂.",
        "Reconnect r₁ and r₂ in Parallel across gap E, locate null balance, and verify R_p ≈ (r₁ r₂)/(r₁ + r₂).",
      ]}
      precautions={[
        "Ensure tight, clean junctions when joining r₁ and r₂ in series or parallel.",
        "Adjust known R so every null point falls near 40–60 cm.",
      ]}
      sourcesOfError={[
        "Extra contact resistance at twisted wire joints between r₁ and r₂.",
        "End resistance of the metre bridge strips.",
      ]}
      discussion={[
        "Series combination always yields a resistance greater than the largest resistor; parallel combination always yields a resistance smaller than the smallest resistor.",
      ]}
      selfAssessment={[
        "Why is R_parallel always smaller than the smallest individual resistor?",
      ]}
      vivaQuestions={[
        {
          id: "c12e3-q1",
          topic: "Series vs Parallel",
          question: "Two coils of 3 Ω and 6 Ω are connected first in series and then in parallel. What are their theoretical effective resistances?",
          options: ["Series = 9 Ω, Parallel = 2 Ω", "Series = 2 Ω, Parallel = 9 Ω", "Series = 4.5 Ω, Parallel = 3 Ω", "Series = 18 Ω, Parallel = 9 Ω"],
          correctIndex: 0,
          modelAnswer: "R_s = 3 + 6 = 9 Ω; R_p = (3 × 6)/(3 + 6) = 18/9 = 2 Ω.",
          explanation: "Direct application of series and parallel resistance laws.",
        },
      ]}
      learningMode={learningMode}
      onChangeLearningMode={setLearningMode}
      guidedSteps={[
        { title: "Measure r₁ and r₂ Individually", instruction: "Measure null balance for r₁ Alone and r₂ Alone.", hint: "Record both r₁ and r₂.", isComplete: mR1 !== null && mR2 !== null },
        { title: "Verify Series Combination (r₁ + r₂)", instruction: "Switch gap E to Series, locate null balance, and record.", hint: "Switch to Series and record.", isComplete: mSeries !== null },
        { title: "Verify Parallel Combination (r₁ ∥ r₂)", instruction: "Switch gap E to Parallel, locate null balance, and record.", hint: "Switch to Parallel and record.", isComplete: mParallel !== null },
      ]}
      guidedCompleted={guidedDone}
      onCompleteGuided={() => setGuidedDone(true)}
      independentChallenge={{
        prompt: `With r₁ = ${trueR1} Ω and r₂ = ${trueR2} Ω, compute theoretical Series R_s and Parallel R_p (Ω).`,
        fields: [
          { key: "rs", label: "Series Resistance R_s", unit: "Ω", expected: theo.rSeries, tolerance: 0.2, hint: `3 + 6 = 9.0 Ω.` },
          { key: "rp", label: "Parallel Resistance R_p", unit: "Ω", expected: theo.rParallel, tolerance: 0.15, hint: `(3 × 6) / (3 + 6) = 2.0 Ω.` },
        ],
      }}
      independentPassed={indDone}
      onIndependentPassed={() => { setIndDone(true); handleRecord(); }}
      observationColumns={[
        { key: "cfg", label: "Combination in Gap E" },
        { key: "R", label: "Known R (Ω)", align: "right" },
        { key: "l", label: "Null l (cm)", align: "right" },
        { key: "rem", label: "100 − l (cm)", align: "right" },
        { key: "res", label: "Measured (Ω)", align: "right" },
      ]}
      observationRows={obsRows}
      onDeleteRow={(id) => setRows((p) => p.filter((x) => x.id !== id))}
      onClearRows={() => setRows([])}
      minTrialsRecommended={4}
      calculations={[
        ...(mSeries !== null
          ? [{ title: "Series Law Verification", formula: "R_s(theo) = r₁ + r₂", substitution: `Theoretical = ${theo.rSeries} Ω vs Experimental = ${mSeries.toFixed(2)} Ω`, result: `Verified within ${Math.abs(mSeries - theo.rSeries).toFixed(2)} Ω!` }]
          : []),
        ...(mParallel !== null
          ? [{ title: "Parallel Law Verification", formula: "R_p(theo) = (r₁ r₂) / (r₁ + r₂)", substitution: `Theoretical = ${theo.rParallel} Ω vs Experimental = ${mParallel.toFixed(2)} Ω`, result: `Verified within ${Math.abs(mParallel - theo.rParallel).toFixed(2)} Ω!` }]
          : []),
      ]}
      results={[
        { label: "Series R_s (Exp / Theo)", value: mSeries ? `${mSeries.toFixed(2)} Ω` : "Pending", subtext: `Theoretical: ${theo.rSeries.toFixed(2)} Ω`, tone: "blue" },
        { label: "Parallel R_p (Exp / Theo)", value: mParallel ? `${mParallel.toFixed(2)} Ω` : "Pending", subtext: `Theoretical: ${theo.rParallel.toFixed(2)} Ω`, tone: "emerald" },
      ]}
      renderVirtualLab={() => (
        <div className="space-y-4">
          <ThreeLabCanvas
            badgeText="3D Metre Bridge: Series & Parallel Coils (E3)"
            statusPill={st.isNull ? `Null at ${jockeyCm.toFixed(1)} cm (${modeLabels[comboMode]})` : `Galv: ${st.galvDeflection} div`}
            initialCamera={{ azimuth: 0.14, elevation: 0.42, distance: 8.8, lookAtY: -0.2 }}
            buildScene={(_scene, root) => {
              const board = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.25, 2.2), new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.65 }));
              board.position.y = -1.1;
              root.add(board);
              const wire = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 6.0, 12), new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.9 }));
              wire.rotation.z = Math.PI / 2;
              wire.position.set(0, -0.92, 0.65);
              root.add(wire);

              // Coils r1 (blue) & r2 (amber) in Gap E
              const coil1 = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.65, 18), new THREE.MeshStandardMaterial({ color: 0x3b82f6 }));
              coil1.rotation.z = Math.PI / 2;
              const coil2 = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.65, 18), new THREE.MeshStandardMaterial({ color: 0xf59e0b }));
              coil2.rotation.z = Math.PI / 2;
              root.add(coil1, coil2);

              const rBox = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.55, 0.75), new THREE.MeshStandardMaterial({ color: 0x1e293b }));
              rBox.position.set(1.65, -0.7, -0.5);
              root.add(rBox);

              const jockey = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.75, 16), new THREE.MeshStandardMaterial({ color: 0xd4a843, metalness: 0.86 }));
              jockey.rotation.x = Math.PI;
              jockey.position.set(0, -0.52, 0.65);
              root.add(jockey);

              return () => {
                const cur = liveRef.current;
                jockey.position.x = -3.0 + (cur.jockeyCm / 100) * 6.0;
                coil1.visible = cur.comboMode !== "r2";
                coil2.visible = cur.comboMode !== "r1";
                if (cur.comboMode === "series") {
                  coil1.position.set(-2.05, -0.82, -0.5);
                  coil2.position.set(-1.25, -0.82, -0.5);
                } else if (cur.comboMode === "parallel") {
                  coil1.position.set(-1.65, -0.82, -0.75);
                  coil2.position.set(-1.65, -0.82, -0.25);
                } else {
                  coil1.position.set(-1.65, -0.82, -0.5);
                  coil2.position.set(-1.65, -0.82, -0.5);
                }
              };
            }}
          />

          <div className="bg-white rounded-2xl border border-slate-200 p-4 space-y-3">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 items-center">
              <AnalogMeterGauge label="Galvanometer" unit="div" value={st.galvDeflection} min={-30} max={30} centerZero highlightNull={st.isNull} />
              <div className="md:col-span-2 space-y-3">
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                  {(["r1", "r2", "series", "parallel"] as const).map((m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => setComboMode(m)}
                      className={`px-2.5 py-2 rounded-xl text-xs font-bold border cursor-pointer ${
                        comboMode === m ? "bg-blue-600 text-white border-blue-600" : "bg-slate-50 text-slate-700 border-slate-200"
                      }`}
                    >
                      {modeLabels[m]}
                    </button>
                  ))}
                </div>
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-xs font-bold text-slate-600">Known R:</span>
                  {[2, 3, 4, 6, 8, 10].map((r) => (
                    <button
                      key={r}
                      type="button"
                      onClick={() => setKnownR(r)}
                      className={`px-2.5 py-1 rounded-lg text-xs font-mono font-bold cursor-pointer ${
                        knownR === r ? "bg-slate-900 text-white" : "bg-slate-100 text-slate-700"
                      }`}
                    >
                      {r} Ω
                    </button>
                  ))}
                </div>
                <input
                  type="range"
                  min={5}
                  max={95}
                  step={0.2}
                  value={jockeyCm}
                  onChange={(e) => setJockeyCm(parseFloat(e.target.value))}
                  className="w-full accent-blue-600 cursor-pointer"
                />
                <div className="flex justify-end gap-2">
                  {learningMode === "guided" && (
                    <button type="button" onClick={() => setJockeyCm(st.nullCm)} className="px-3 py-1.5 rounded-xl bg-slate-100 text-xs font-bold flex items-center gap-1 cursor-pointer">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /> Balance Null ({st.nullCm} cm)
                    </button>
                  )}
                  {learningMode === "guided" && st.isNull && (
                    <button type="button" onClick={handleRecord} className="px-3.5 py-1.5 rounded-xl bg-emerald-600 text-white text-xs font-black flex items-center gap-1 cursor-pointer">
                      <Plus className="w-3.5 h-3.5" /> Record Reading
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

export default Exp03MetreBridgeCombination;
