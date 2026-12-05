// experiments/physics12/Exp01OhmsLaw.tsx
// Class 12 Physics E1: Resistance per unit length of a given wire by plotting
// Potential Difference (V) vs Current (I) graph (NCERT Experiments 1_2.pmd.pdf, pp. 1-5).

import React, { useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { Plus, Power } from "lucide-react";
import { PhysicsLabShell, LabObservationRow } from "../../framework/PhysicsLabShell";
import { ThreeLabCanvas } from "../../framework/ThreeLabCanvas";
import { PhysicsGraphSpec, computeLinearRegression } from "../../framework/PhysicsGraphEngine";
import { AnalogMeterGauge } from "./components/AnalogMeterGauge";
import { E1_WIRES, computeOhmsLawState } from "./engines/elecEngines";

interface E1Row {
  id: string;
  v: number;
  iA: number;
  iMa: number;
  rOhm: number;
}

export const Exp01OhmsLaw: React.FC = () => {
  const [learningMode, setLearningMode] = useState<"guided" | "independent">("guided");
  const [wireId, setWireId] = useState<"nichrome" | "constantan">("nichrome");
  const [keyClosed, setKeyClosed] = useState(true);
  const [rheostatFrac, setRheostatFrac] = useState(0.35);
  const [guidedDone, setGuidedDone] = useState(false);
  const [indDone, setIndDone] = useState(false);
  const [rows, setRows] = useState<E1Row[]>([]);

  const wire = E1_WIRES.find((w) => w.id === wireId) ?? E1_WIRES[0];
  const st = useMemo(
    () => (keyClosed ? computeOhmsLawState(3.0, rheostatFrac, wire.trueR) : { voltageV: 0, currentA: 0, currentMa: 0, ratioOhm: 0 }),
    [keyClosed, rheostatFrac, wire.trueR]
  );

  const liveRef = useRef({ rheostatFrac, keyClosed, currentMa: st.currentMa });
  liveRef.current = { rheostatFrac, keyClosed, currentMa: st.currentMa };

  const handleRecord = () => {
    if (!keyClosed || st.currentA <= 0) return;
    setRows((p) => [...p, { id: `c12e1-${Date.now()}`, v: st.voltageV, iA: st.currentA, iMa: st.currentMa, rOhm: st.ratioOhm }]);
  };

  const graphPts = rows.map((r) => ({ x: r.iA, y: r.v }));
  const reg = computeLinearRegression(graphPts);
  const rPerUnit = reg ? Number((reg.slope / wire.lengthM).toFixed(2)) : null;

  const graphs: PhysicsGraphSpec[] = [
    {
      id: "c12-e1-vi",
      title: "Potential Difference (V) vs Current (I) — Ohm's Law",
      xLabel: "Current I",
      xUnit: "A",
      yLabel: "Potential Difference V",
      yUnit: "V",
      mode: "linear",
      points: graphPts,
      includeOrigin: true,
      interpretation: (r) =>
        r
          ? `Straight line through origin confirms Ohm's Law (V ∝ I). Slope = Resistance R = ${r.slope.toFixed(2)} Ω; Resistance per unit length R/l = ${(r.slope / wire.lengthM).toFixed(2)} Ω/m.`
          : "Record ≥ 2 rheostat positions to plot V vs I.",
    },
  ];

  const obsRows: LabObservationRow[] = rows.map((r) => ({
    id: r.id,
    cells: { v: r.v.toFixed(2), iMa: r.iMa.toFixed(1), iA: r.iA.toFixed(4), r: r.rOhm.toFixed(2) },
  }));

  return (
    <PhysicsLabShell
      experimentNumber={1}
      code="E1"
      sourcePdfRef="NCERT Class 12 Physics Lab Manual • Experiments 1_2.pmd.pdf, pp. 1–5 (Manual pp. 23–27)"
      overviewSummary="Operate a 3D Ohm's Law DC circuit featuring a 3 V battery eliminator, sliding rheostat, plug key, coiled resistance wire, voltmeter (0–5 V), and milliammeter (0–500 mA) to plot V vs I and find resistance per unit length (R/l)."
      aim="To determine resistance per unit length of a given wire by plotting a graph of potential difference versus current."
      apparatus={[
        { name: "Unknown Resistance Wire", spec: "Nichrome (~10 Ω, L = 1.00 m) or Constantan (~6.4 Ω, L = 0.80 m)" },
        { name: "Battery Eliminator (0–3 V), Rheostat & Plug Key", spec: "Smoothly varies current through the wire" },
        { name: "Voltmeter (0–5 V) & Milliammeter (0–500 mA)", spec: "Voltmeter in parallel across wire; milliammeter in series" },
      ]}
      apparatusExplanation={[
        "The milliammeter is connected strictly in series with the unknown resistance wire while the high-resistance voltmeter is connected in parallel across its ends.",
        "Sliding the rheostat jockey changes the total circuit resistance, letting you sweep current I smoothly without overheating the wire.",
      ]}
      theory={[
        "Ohm's Law states that at constant temperature and physical state, electric current I through a metallic conductor is directly proportional to the potential difference V across its ends: V = R I.",
        "Plotting V (y-axis) against I (x-axis) yields a straight line through the origin whose slope gives total resistance R. Dividing by wire length l yields resistance per unit length (R/l in Ω/m).",
      ]}
      formulae={[
        { name: "Ohm's Law", formula: "V = R · I  ⇒  R = ΔV / ΔI (Slope of V–I graph)", units: "Ω" },
        { name: "Resistance per Unit Length", formula: "R / l", units: "Ω m⁻¹" },
      ]}
      procedure={[
        "Close the plug key K and slide the rheostat near minimum voltage so a small steady current flows.",
        "Note voltmeter reading V (V) and milliammeter reading I (mA → A) and record the observation.",
        "Increase the rheostat slider across 5 distinct settings (avoiding overheating) and record each (I, V) pair.",
        "Inspect the dynamically plotted V vs I straight line, compute slope R, and divide by length l to obtain R/l.",
      ]}
      precautions={[
        "Insert the plug key only while taking readings so the resistance wire does not heat up and drift in resistance.",
        "Connect ammeter positive and voltmeter positive strictly toward the positive terminal of the battery.",
      ]}
      sourcesOfError={[
        "Joule heating increasing wire temperature if current flows continuously.",
        "Loose terminal screws adding contact resistance.",
      ]}
      discussion={[
        "Nichrome and Constantan alloys are chosen in laboratories because their temperature coefficient of resistance (α) is very small.",
      ]}
      selfAssessment={[
        "Why should the plug key be removed between observations?",
        "Why is a voltmeter connected in parallel while an ammeter is connected in series?",
      ]}
      vivaQuestions={[
        {
          id: "c12e1-q1",
          topic: "Ohm's Law Graph",
          question: "What physical quantity equals the slope of a Potential Difference (V on y-axis) vs Current (I on x-axis) graph?",
          options: ["Electrical Resistance R of the wire", "Conductance 1/R", "Power VI", "Charge Q"],
          correctIndex: 0,
          modelAnswer: "Since V = R·I, slope ΔV / ΔI directly equals resistance R in Ohms.",
          explanation: "If axes were swapped (I vs V), the slope would be conductance 1/R.",
        },
        {
          id: "c12e1-q2",
          topic: "Heating Error",
          question: "Why must a low current be passed only briefly when verifying Ohm's Law?",
          options: [
            "Excessive current heats the metallic wire, increasing its resistance and curving the V–I graph.",
            "High current decreases resistance of metals.",
            "Low current increases battery voltage.",
            "To avoid magnetic induction.",
          ],
          correctIndex: 0,
          modelAnswer: "Ohm's Law holds strictly at constant temperature; Joule heating (I²Rt) raises metal resistance.",
          explanation: "Alloys like Constantan/Nichrome minimize this thermal drift.",
        },
      ]}
      learningMode={learningMode}
      onChangeLearningMode={setLearningMode}
      guidedSteps={[
        { title: "Close Plug Key & Adjust Rheostat", instruction: "Close key K and set rheostat slider to ~20% to take your first low-current reading.", hint: "Ensure Plug Key K is Closed.", isComplete: keyClosed },
        { title: "Record ≥ 5 Current–Voltage Pairs", instruction: "Sweep the rheostat slider across 5 positions and click 'Record (I, V) Trial' each time.", hint: `Recorded ${rows.length}/5 pairs.`, isComplete: rows.length >= 5 },
        { title: "Extract Resistance R & R/l from V–I Graph", instruction: "Review the dynamically plotted V vs I straight line below.", hint: "Record ≥ 2 trials to plot V vs I.", isComplete: reg !== null && rows.length >= 5 },
      ]}
      guidedCompleted={guidedDone}
      onCompleteGuided={() => setGuidedDone(true)}
      independentChallenge={{
        prompt: `With V = ${st.voltageV.toFixed(2)} V, I = ${st.currentMa.toFixed(1)} mA (${st.currentA.toFixed(4)} A), and wire length l = ${wire.lengthM} m, calculate R (Ω) and R/l (Ω/m).`,
        fields: [
          { key: "R", label: "Resistance R = V/I", unit: "Ω", expected: wire.trueR, tolerance: 0.3, hint: `${st.voltageV.toFixed(2)} / ${st.currentA.toFixed(4)} = ${wire.trueR.toFixed(2)} Ω.` },
          { key: "rl", label: "Resistance per Unit Length R/l", unit: "Ω/m", expected: wire.trueR / wire.lengthM, tolerance: 0.4, hint: `${wire.trueR.toFixed(2)} / ${wire.lengthM} = ${(wire.trueR / wire.lengthM).toFixed(2)} Ω/m.` },
        ],
      }}
      independentPassed={indDone}
      onIndependentPassed={() => { setIndDone(true); handleRecord(); }}
      observationColumns={[
        { key: "v", label: "Voltmeter V (V)", align: "right" },
        { key: "iMa", label: "Milliammeter (mA)", align: "right" },
        { key: "iA", label: "Current I (A)", align: "right" },
        { key: "r", label: "R = V/I (Ω)", align: "right" },
      ]}
      observationRows={obsRows}
      onDeleteRow={(id) => setRows((p) => p.filter((x) => x.id !== id))}
      onClearRows={() => setRows([])}
      minTrialsRecommended={5}
      graphs={graphs}
      calculations={
        reg && rPerUnit !== null
          ? [
              {
                title: "Slope of V vs I Graph & Resistance per Unit Length",
                formula: "R = ΔV / ΔI,   Resistance per unit length = R / l",
                substitution: `Slope R = ${reg.slope.toFixed(3)} Ω, Wire length l = ${wire.lengthM} m`,
                result: `R = ${reg.slope.toFixed(2)} Ω  ⇒  R / l = ${rPerUnit.toFixed(2)} Ω/m`,
              },
            ]
          : []
      }
      results={[
        { label: "Total Wire Resistance (R)", value: reg ? `${reg.slope.toFixed(2)} Ω` : "Pending", subtext: wire.name.split(" (")[0], tone: "blue" },
        { label: "Resistance per Unit Length (R/l)", value: rPerUnit !== null ? `${rPerUnit.toFixed(2)} Ω/m` : "Pending", subtext: `Wire length l = ${wire.lengthM.toFixed(2)} m`, tone: "emerald" },
      ]}
      renderVirtualLab={() => (
        <div className="space-y-4">
          <ThreeLabCanvas
            badgeText="3D Ohm's Law DC Circuit Bench (Class 12 E1)"
            statusPill={keyClosed ? `V = ${st.voltageV.toFixed(2)} V • I = ${st.currentMa.toFixed(1)} mA` : "Plug Key Open (I = 0)"}
            initialCamera={{ azimuth: 0.25, elevation: 0.34, distance: 8.6, lookAtY: 0.0 }}
            buildScene={(_scene, root) => {
              const board = new THREE.Mesh(
                new THREE.BoxGeometry(6.8, 0.24, 3.6),
                new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.72 })
              );
              board.position.y = -1.2;
              root.add(board);

              // Battery Eliminator Box (left)
              const battery = new THREE.Mesh(
                new THREE.BoxGeometry(1.3, 1.1, 1.1),
                new THREE.MeshStandardMaterial({ color: 0x1e40af, roughness: 0.4 })
              );
              battery.position.set(-2.3, -0.55, -0.8);
              root.add(battery);

              // Rheostat Coil Cylinder + Sliding Jockey (center-back)
              const rheoTube = new THREE.Mesh(
                new THREE.CylinderGeometry(0.32, 0.32, 2.4, 24),
                new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.8, roughness: 0.3 })
              );
              rheoTube.rotation.z = Math.PI / 2;
              rheoTube.position.set(0.4, -0.55, -0.8);
              root.add(rheoTube);

              const slider = new THREE.Mesh(
                new THREE.BoxGeometry(0.36, 0.36, 0.46),
                new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.35 })
              );
              slider.position.set(0.4, -0.1, -0.8);
              root.add(slider);

              // Resistance Wire Coil Spool (front-center)
              const coil = new THREE.Mesh(
                new THREE.TorusGeometry(0.42, 0.09, 12, 32),
                new THREE.MeshStandardMaterial({ color: 0xd4a843, metalness: 0.85, roughness: 0.22 })
              );
              coil.rotation.x = Math.PI / 2;
              coil.position.set(0.0, -0.95, 0.85);
              root.add(coil);

              // Plug Key (front-left)
              const keyBase = new THREE.Mesh(
                new THREE.BoxGeometry(0.8, 0.25, 0.6),
                new THREE.MeshStandardMaterial({ color: 0x1e293b })
              );
              keyBase.position.set(-2.2, -0.95, 0.85);
              root.add(keyBase);
              const keyPlug = new THREE.Mesh(
                new THREE.CylinderGeometry(0.1, 0.08, 0.45, 16),
                new THREE.MeshStandardMaterial({ color: 0xd4a843, metalness: 0.88 })
              );
              keyPlug.position.set(-2.2, -0.65, 0.85);
              root.add(keyPlug);

              // Meter Housing (front-right)
              const meterBox = new THREE.Mesh(
                new THREE.BoxGeometry(1.4, 0.9, 1.0),
                new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.4 })
              );
              meterBox.position.set(2.2, -0.65, 0.65);
              root.add(meterBox);

              return () => {
                const cur = liveRef.current;
                slider.position.x = -0.65 + cur.rheostatFrac * 2.1;
                keyPlug.position.y = cur.keyClosed ? -0.65 : -0.35;
              };
            }}
          />

          {/* Live Analog Voltmeter & Milliammeter + Controls */}
          <div className="bg-white rounded-2xl border border-slate-200 p-4 space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <AnalogMeterGauge label="Voltmeter (0–5 V)" unit="V" value={st.voltageV} min={0} max={5} />
              <AnalogMeterGauge label="Milliammeter (0–500 mA)" unit="mA" value={st.currentMa} min={0} max={500} />
            </div>

            <div className="flex flex-wrap gap-2">
              {E1_WIRES.map((w) => (
                <button
                  key={w.id}
                  type="button"
                  onClick={() => { setWireId(w.id); setRows([]); }}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold border cursor-pointer ${
                    wireId === w.id ? "bg-slate-900 text-white border-slate-900" : "bg-slate-50 text-slate-700 border-slate-200"
                  }`}
                >
                  {w.name}
                </button>
              ))}
            </div>

            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
              <div className="flex justify-between text-xs font-bold text-slate-700">
                <span>Slide Rheostat Jockey (Adjust Voltage & Current)</span>
                <span className="font-mono text-blue-700">{Math.round(rheostatFrac * 100)}%</span>
              </div>
              <input
                type="range"
                min={0.05}
                max={1.0}
                step={0.05}
                value={rheostatFrac}
                onChange={(e) => setRheostatFrac(parseFloat(e.target.value))}
                className="w-full accent-blue-600 cursor-pointer"
              />
              <div className="flex flex-wrap items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => setKeyClosed((k) => !k)}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-black flex items-center gap-1.5 cursor-pointer ${
                    keyClosed ? "bg-emerald-600 text-white" : "bg-slate-200 text-slate-800"
                  }`}
                >
                  <Power className="w-3.5 h-3.5" /> {keyClosed ? "Plug Key K: CLOSED" : "Plug Key K: OPEN"}
                </button>
                {learningMode === "guided" && keyClosed && (
                  <button
                    type="button"
                    onClick={handleRecord}
                    className="px-3.5 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-black flex items-center gap-1 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" /> Record (I, V) Trial
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    />
  );
};

export default Exp01OhmsLaw;
