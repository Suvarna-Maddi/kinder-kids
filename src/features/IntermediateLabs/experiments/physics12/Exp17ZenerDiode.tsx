// experiments/physics12/Exp17ZenerDiode.tsx
// Class 12 Physics E17: Characteristic Curve of a Zener Diode and Determination
// of Reverse Breakdown Voltage V_Z (NCERT Experiments 14-18.pmd.pdf, pp. 21-25).

import React, { useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { Plus } from "lucide-react";
import { PhysicsLabShell, LabObservationRow } from "../../framework/PhysicsLabShell";
import { ThreeLabCanvas } from "../../framework/ThreeLabCanvas";
import { PhysicsGraphSpec } from "../../framework/PhysicsGraphEngine";
import { AnalogMeterGauge } from "./components/AnalogMeterGauge";
import { E17_ZENERS, computeZenerReverseCurrentMa } from "./engines/semiEngines";

interface E17Row {
  id: string;
  vRev: number;
  iMa: number;
}

export const Exp17ZenerDiode: React.FC = () => {
  const [learningMode, setLearningMode] = useState<"guided" | "independent">("guided");
  const [zenerId, setZenerId] = useState<"z_5v6" | "z_9v1">("z_5v6");
  const [reverseV, setReverseV] = useState<number>(4.0);
  const [guidedDone, setGuidedDone] = useState(false);
  const [indDone, setIndDone] = useState(false);
  const [rows, setRows] = useState<E17Row[]>([]);

  const zener = E17_ZENERS.find((z) => z.id === zenerId) ?? E17_ZENERS[0];
  const currentMa = useMemo(
    () => computeZenerReverseCurrentMa(reverseV, zener.vzTrue, zener.rzOhm),
    [reverseV, zener.vzTrue, zener.rzOhm]
  );
  const inBreakdown = reverseV >= zener.vzTrue - 0.05;

  const liveRef = useRef({ reverseV, currentMa, inBreakdown });
  liveRef.current = { reverseV, currentMa, inBreakdown };

  const handleRecord = () => {
    setRows((p) => [...p, { id: `c12e17-${Date.now()}`, vRev: Number(reverseV.toFixed(2)), iMa: currentMa }]);
  };

  // Detect breakdown knee from recorded student observations (first row where I_R jumps > 2 mA)
  const breakdownRow = [...rows].sort((a, b) => a.vRev - b.vRev).find((r) => r.iMa >= 2.0) ?? null;

  const graphs: PhysicsGraphSpec[] = [
    {
      id: "c12-e17-zener",
      title: `Zener Diode Reverse Breakdown Curve (${zener.name.split(" (")[0]})`,
      xLabel: "Reverse Voltage V_R",
      xUnit: "V",
      yLabel: "Reverse Current I_R",
      yUnit: "mA",
      mode: "curve",
      points: rows.map((r) => ({ x: r.vRev, y: r.iMa })),
      includeOrigin: true,
      interpretation: () =>
        breakdownRow
          ? `Sharp breakdown knee observed at Reverse Breakdown Voltage V_Z ≈ ${breakdownRow.vRev.toFixed(2)} V — voltage stays nearly constant across the Zener diode even as reverse current rises sharply!`
          : "Sweep V_R across the breakdown threshold to observe the sharp Zener knee.",
    },
  ];

  const obsRows: LabObservationRow[] = rows.map((r) => ({
    id: r.id,
    cells: { vr: r.vRev.toFixed(2), ir: r.iMa.toFixed(2), reg: r.iMa >= 2.0 ? "Breakdown Region" : "Leakage Region" },
  }));

  return (
    <PhysicsLabShell
      experimentNumber={17}
      code="E17"
      sourcePdfRef="NCERT Class 12 Physics Lab Manual • Experiments 14-18.pmd.pdf, pp. 21–25 (Manual pp. 125–129)"
      overviewSummary="Sweep reverse bias voltage across a heavily doped 3D Zener Diode (5.6 V or 1N758 9.1 V) protected by a 125 Ω series resistor, plot the sharp reverse breakdown characteristic curve, and determine Zener Breakdown Voltage V_Z."
      aim="To draw the characteristic curve of a Zener diode and to determine its reverse breakdown voltage."
      apparatus={[
        { name: "Zener Diode (5.6 V or 1N758 9.1 V)", spec: "Heavily doped p-n junction rated for reverse breakdown regulation" },
        { name: "Variable DC Supply (0–15 V), 125 Ω Series Resistor, Voltmeter & Milliammeter", spec: "Series resistor limits safe breakdown current" },
      ]}
      apparatusExplanation={[
        "Heavy doping creates an ultra-narrow depletion layer with intense electric field (~10⁶ V/cm), causing reversible Zener/Avalanche breakdown at a sharply defined voltage V_Z.",
      ]}
      theory={[
        "Below V_Z, only negligible reverse leakage current flows. Once reverse voltage hits V_Z, current increases sharply while voltage across the Zener stays almost constant at V_Z — enabling DC voltage regulation!",
      ]}
      formulae={[
        { name: "Zener Dynamic Resistance", formula: "r_z = ΔV_Z / ΔI_Z", units: "Ω" },
      ]}
      procedure={[
        "Connect the Zener diode in REVERSE bias (cathode to +, anode to −) in series with a 125 Ω current-limiting resistor.",
        "Increase reverse voltage smoothly from 0 V toward V_Z in steps, taking finer 0.1 V steps near breakdown.",
        "Record ≥ 6 (V_R, I_R) readings spanning both leakage and breakdown regions and read V_Z directly from the sharp knee of the graph.",
      ]}
      precautions={[
        "Always include the series limiting resistor (125 Ω) so breakdown current does not thermally destroy the Zener diode.",
      ]}
      sourcesOfError={[
        "Coarse voltage increments missing the exact breakdown knee V_Z.",
      ]}
      discussion={[
        "Below ~5 V, breakdown is predominantly quantum Zener tunneling; above ~6 V, Avalanche multiplication dominates.",
      ]}
      selfAssessment={[
        "Why is a Zener diode always operated in reverse bias when used as a voltage regulator?",
      ]}
      vivaQuestions={[
        {
          id: "c12e17-q1",
          topic: "Voltage Regulation",
          question: "In which biasing mode does a Zener diode function as a DC voltage regulator?",
          options: ["Reverse bias in the breakdown region (at V_Z)", "Forward bias only", "Zero bias", "Open circuit"],
          correctIndex: 0,
          modelAnswer: "In reverse breakdown, large changes in Zener current produce virtually zero change in voltage across its terminals (V ≈ V_Z).",
          explanation: "This flat V ≈ V_Z knee stabilizes output voltage against supply/load fluctuations.",
        },
      ]}
      learningMode={learningMode}
      onChangeLearningMode={setLearningMode}
      guidedSteps={[
        { title: "Record Leakage Points Below V_Z", instruction: "Record 2–3 points below breakdown (e.g., 2 V, 4 V, 5 V).", hint: `Recorded ${rows.length} points.`, isComplete: rows.some((r) => r.iMa < 1.0) },
        { title: "Cross the Breakdown Knee & Record ≥ 6 Points", instruction: "Increase V_R past V_Z and record sharp current rise points (at least 6 total).", hint: `Breakover near ${zener.vzTrue} V; recorded ${rows.length}/6.`, isComplete: rows.length >= 6 && breakdownRow !== null },
      ]}
      guidedCompleted={guidedDone}
      onCompleteGuided={() => setGuidedDone(true)}
      independentChallenge={{
        prompt: `Sweep V_R across the active Zener diode (${zener.name.split(" (")[0]}) and identify its Reverse Breakdown Voltage V_Z (V).`,
        fields: [
          { key: "vz", label: "Zener Breakdown Voltage V_Z", unit: "V", expected: zener.vzTrue, tolerance: 0.25, hint: `Sharp current jump starts right at V_Z = ${zener.vzTrue} V.` },
        ],
      }}
      independentPassed={indDone}
      onIndependentPassed={() => { setIndDone(true); handleRecord(); }}
      observationColumns={[
        { key: "vr", label: "Reverse V_R (V)", align: "right" },
        { key: "ir", label: "Current I_R (mA)", align: "right" },
        { key: "reg", label: "Operating Region" },
      ]}
      observationRows={obsRows}
      onDeleteRow={(id) => setRows((p) => p.filter((x) => x.id !== id))}
      onClearRows={() => setRows([])}
      minTrialsRecommended={6}
      graphs={graphs}
      calculations={
        breakdownRow
          ? [{ title: "Reverse Breakdown Voltage (V_Z)", formula: "Knee voltage on Reverse I_R vs V_R curve", substitution: `Sharp current surge (> 2 mA) detected at V_R = ${breakdownRow.vRev.toFixed(2)} V`, result: `V_Z ≈ ${breakdownRow.vRev.toFixed(2)} V (Nominal = ${zener.vzTrue} V)` }]
          : []
      }
      results={[
        { label: "Zener Breakdown Voltage (V_Z)", value: breakdownRow ? `${breakdownRow.vRev.toFixed(2)} V` : "Pending", subtext: zener.name.split(" (")[0], tone: "emerald" },
        { label: "Live Zener State", value: inBreakdown ? "BREAKDOWN ACTIVE ⚡" : "Leakage Only", subtext: `V_R = ${reverseV.toFixed(2)} V • I_R = ${currentMa} mA`, tone: "blue" },
      ]}
      renderVirtualLab={() => (
        <div className="space-y-4">
          <ThreeLabCanvas
            badgeText="3D Zener Diode Reverse Breakdown Rig (E17)"
            statusPill={inBreakdown ? `ZENER BREAKDOWN! I_R = ${currentMa} mA` : `Pre-Breakdown Leakage: ${currentMa} mA`}
            initialCamera={{ azimuth: 0.22, elevation: 0.34, distance: 8.4, lookAtY: -0.1 }}
            buildScene={(_scene, root) => {
              const board = new THREE.Mesh(new THREE.BoxGeometry(6.4, 0.24, 3.0), new THREE.MeshStandardMaterial({ color: 0x1e293b }));
              board.position.y = -1.2;
              root.add(board);

              // Glass Orange Zener Diode Package with Black Cathode Band
              const zBody = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.26, 1.25, 24), new THREE.MeshStandardMaterial({ color: 0xf97316, transparent: true, opacity: 0.85 }));
              zBody.rotation.z = Math.PI / 2;
              zBody.position.set(0, -0.55, 0);
              const zBand = new THREE.Mesh(new THREE.CylinderGeometry(0.27, 0.27, 0.2, 24), new THREE.MeshStandardMaterial({ color: 0x0f172a }));
              zBand.rotation.z = Math.PI / 2;
              zBand.position.set(-0.4, -0.55, 0);
              root.add(zBody, zBand);

              const glowMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0 });
              const glow = new THREE.Mesh(new THREE.TorusGeometry(0.45, 0.06, 12, 28), glowMat);
              glow.rotation.y = Math.PI / 2;
              glow.position.set(0, -0.55, 0);
              root.add(glow);

              return () => {
                const cur = liveRef.current;
                glowMat.opacity = cur.inBreakdown ? Math.min(0.95, 0.25 + cur.currentMa / 40) : 0;
              };
            }}
          />

          <div className="bg-white rounded-2xl border border-slate-200 p-4 space-y-3">
            <div className="flex flex-wrap gap-2">
              {E17_ZENERS.map((z) => (
                <button key={z.id} type="button" onClick={() => { setZenerId(z.id); setRows([]); setReverseV(3.0); }} className={`px-3 py-1.5 rounded-xl text-xs font-bold border cursor-pointer ${zenerId === z.id ? "bg-slate-900 text-white border-slate-900" : "bg-slate-50 text-slate-700 border-slate-200"}`}>
                  {z.name}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-2 gap-3">
              <AnalogMeterGauge label="Reverse Voltmeter V_R" unit="V" value={reverseV} min={0} max={12} />
              <AnalogMeterGauge label="Reverse Milliammeter I_R" unit="mA" value={currentMa} min={0} max={80} highlightNull={inBreakdown} />
            </div>

            <div className="space-y-2">
              <div className="flex justify-between text-xs font-bold text-slate-700">
                <span>Adjust Reverse DC Supply Voltage V_R</span>
                <span className="font-mono text-indigo-700">V_R = {reverseV.toFixed(2)} V ⇒ I_R = {currentMa.toFixed(2)} mA</span>
              </div>
              <input type="range" min={0} max={11.0} step={0.1} value={reverseV} onChange={(e) => setReverseV(parseFloat(e.target.value))} className="w-full accent-orange-500 cursor-pointer" />
              {learningMode === "guided" && (
                <div className="flex justify-end">
                  <button type="button" onClick={handleRecord} className="px-3.5 py-1.5 rounded-xl bg-emerald-600 text-white text-xs font-black flex items-center gap-1 cursor-pointer">
                    <Plus className="w-3.5 h-3.5" /> Record (V_R, I_R) Point
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    />
  );
};

export default Exp17ZenerDiode;
