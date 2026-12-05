// experiments/physics12/Exp16PNJunctionDiode.tsx
// Class 12 Physics E16: I-V Characteristic Curves of a p-n Junction Diode
// in Forward Bias and Reverse Bias (NCERT Experiments 14-18.pmd.pdf, pp. 16-20).

import React, { useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { Plus } from "lucide-react";
import { PhysicsLabShell, LabObservationRow } from "../../framework/PhysicsLabShell";
import { ThreeLabCanvas } from "../../framework/ThreeLabCanvas";
import { PhysicsGraphSpec } from "../../framework/PhysicsGraphEngine";
import { AnalogMeterGauge } from "./components/AnalogMeterGauge";
import {
  E16_DIODES,
  computePNDiodeForwardMa,
  computePNDiodeReverseUa,
} from "./engines/semiEngines";

interface E16Row {
  id: string;
  bias: "forward" | "reverse";
  v: number;
  current: number;
  unit: "mA" | "µA";
}

export const Exp16PNJunctionDiode: React.FC = () => {
  const [learningMode, setLearningMode] = useState<"guided" | "independent">("guided");
  const [diodeId, setDiodeId] = useState<"si_1n4007" | "ge_oa79">("si_1n4007");
  const [bias, setBias] = useState<"forward" | "reverse">("forward");
  const [voltageV, setVoltageV] = useState<number>(0.7);
  const [guidedDone, setGuidedDone] = useState(false);
  const [indDone, setIndDone] = useState(false);
  const [rows, setRows] = useState<E16Row[]>([]);

  const diode = E16_DIODES.find((d) => d.id === diodeId) ?? E16_DIODES[0];
  const currentVal = useMemo(
    () =>
      bias === "forward"
        ? computePNDiodeForwardMa(voltageV, diodeId)
        : computePNDiodeReverseUa(voltageV, diodeId),
    [bias, voltageV, diodeId]
  );

  const liveRef = useRef({ bias, voltageV, currentVal });
  liveRef.current = { bias, voltageV, currentVal };

  const handleRecord = () => {
    setRows((p) => [
      ...p,
      { id: `c12e16-${Date.now()}`, bias, v: Number(voltageV.toFixed(2)), current: currentVal, unit: bias === "forward" ? "mA" : "µA" },
    ]);
  };

  const fwdRows = rows.filter((r) => r.bias === "forward");
  const revRows = rows.filter((r) => r.bias === "reverse");

  const graphs: PhysicsGraphSpec[] = [
    {
      id: "c12-e16-fwd",
      title: `Forward Bias I–V Characteristic (${diode.name.split(" (")[0]})`,
      xLabel: "Forward Voltage V_F",
      xUnit: "V",
      yLabel: "Forward Current I_F",
      yUnit: "mA",
      mode: "curve",
      points: fwdRows.map((r) => ({ x: r.v, y: r.current })),
      includeOrigin: true,
      interpretation: () =>
        `Current stays nearly zero until Cut-in / Knee Voltage (~${diode.kneeV.toFixed(1)} V), then rises exponentially!`,
    },
    {
      id: "c12-e16-rev",
      title: `Reverse Bias I–V Characteristic (${diode.name.split(" (")[0]})`,
      xLabel: "Reverse Voltage V_R",
      xUnit: "V",
      yLabel: "Reverse Current I_R",
      yUnit: "µA",
      mode: "curve",
      points: revRows.map((r) => ({ x: r.v, y: r.current })),
      includeOrigin: true,
      interpretation: () =>
        "Tiny reverse saturation current (in µA) remains nearly flat across reverse voltage due to minority carriers.",
    },
  ];

  const obsRows: LabObservationRow[] = rows.map((r) => ({
    id: r.id,
    cells: { bias: r.bias === "forward" ? "Forward Bias" : "Reverse Bias", v: r.v.toFixed(2), i: `${r.current} ${r.unit}` },
  }));

  return (
    <PhysicsLabShell
      experimentNumber={16}
      code="E16"
      sourcePdfRef="NCERT Class 12 Physics Lab Manual • Experiments 14-18.pmd.pdf, pp. 16–20 (Manual pp. 120–124)"
      overviewSummary="Characterize a Silicon (1N4007, knee ~0.7 V) or Germanium (OA-79, knee ~0.3 V) p-n junction diode on a 3D semiconductor test bench in both Forward Bias (mA) and Reverse Bias (µA) and plot its complete I–V curves."
      aim="To draw the I–V characteristic curves of a p-n junction in forward bias and reverse bias."
      apparatus={[
        { name: "p-n Junction Diode", spec: "Silicon 1N4007 (knee ≈ 0.7 V) or Germanium OA-79 (knee ≈ 0.3 V)" },
        { name: "Variable DC Supply (0–12 V), Voltmeter, Milliammeter (0–200 mA) & Microammeter (0–200 µA)", spec: "With protective 3 Ω series resistor" },
      ]}
      apparatusExplanation={[
        "In Forward Bias (p-side connected to +), the depletion barrier narrows so majority carriers surge exponentially past the knee/threshold voltage (~0.7 V for Si, ~0.3 V for Ge).",
        "In Reverse Bias (n-side connected to +), the depletion region widens and only a tiny minority-carrier saturation current (µA) flows.",
      ]}
      theory={[
        "Shockley Diode Equation: I = I₀ [exp(eV / ηkT) − 1]. Forward bias yields mA currents above cut-in voltage; reverse bias yields constant µA saturation current.",
      ]}
      formulae={[
        { name: "Static & Dynamic Resistance", formula: "R_dc = V / I,   r_ac = ΔV / ΔI", units: "Ω" },
      ]}
      procedure={[
        "Part 1 (Forward Bias): Sweep forward voltage from 0.1 V to 1.0 V (0.1 V steps) and record Milliammeter current I_F (mA) across 5+ points to capture the knee.",
        "Part 2 (Reverse Bias): Switch to Reverse Bias, sweep reverse voltage from 1 V to 10 V, and record Microammeter current I_R (µA) across 4+ points.",
        "Inspect both dynamically plotted Forward and Reverse I–V characteristic curves.",
      ]}
      precautions={[
        "Never exceed maximum forward current rating of the diode; keep protective series resistor in circuit.",
        "Use a milliammeter (mA) for forward bias and a sensitive microammeter (µA) for reverse bias.",
      ]}
      sourcesOfError={[
        "Self-heating of the junction shifting the cut-in voltage slightly downward.",
      ]}
      discussion={[
        "Because a p-n junction conducts heavily in forward bias and blocks current in reverse bias, it acts as a unilateral rectifier.",
      ]}
      selfAssessment={[
        "Why is the knee voltage of Silicon (~0.7 V) higher than that of Germanium (~0.3 V)?",
      ]}
      vivaQuestions={[
        {
          id: "c12e16-q1",
          topic: "Knee Voltage",
          question: "What are the approximate forward cut-in (knee) voltages of Silicon and Germanium p-n junction diodes?",
          options: ["Si ≈ 0.7 V, Ge ≈ 0.3 V", "Si ≈ 0.3 V, Ge ≈ 0.7 V", "Both ≈ 5.0 V", "Both ≈ 0.0 V"],
          correctIndex: 0,
          modelAnswer: "Silicon has a larger energy bandgap (1.1 eV vs 0.7 eV for Ge), giving knee voltage ~0.7 V for Si and ~0.3 V for Ge.",
          explanation: "Higher bandgap produces a taller built-in depletion potential barrier.",
        },
      ]}
      learningMode={learningMode}
      onChangeLearningMode={setLearningMode}
      guidedSteps={[
        { title: "Record ≥ 5 Forward Bias Points (0.2–1.0 V)", instruction: "Sweep Forward Voltage across the knee voltage and record ≥ 5 readings.", hint: `Forward readings: ${fwdRows.length}/5.`, isComplete: fwdRows.length >= 5 },
        { title: "Record ≥ 3 Reverse Bias Points (2–10 V)", instruction: "Switch to Reverse Bias and record ≥ 3 microampere readings.", hint: `Reverse readings: ${revRows.length}/3.`, isComplete: revRows.length >= 3 },
      ]}
      guidedCompleted={guidedDone}
      onCompleteGuided={() => setGuidedDone(true)}
      independentChallenge={{
        prompt: `For ${diode.name}, enter its approximate Forward Cut-in (Knee) Voltage (V) and verify its dynamic resistance at V = 0.85 V.`,
        fields: [
          { key: "knee", label: "Cut-in / Knee Voltage", unit: "V", expected: diode.kneeV, tolerance: 0.08, hint: `For ${diode.name.split(" (")[0]}, knee voltage ≈ ${diode.kneeV} V.` },
        ],
      }}
      independentPassed={indDone}
      onIndependentPassed={() => { setIndDone(true); handleRecord(); }}
      observationColumns={[
        { key: "bias", label: "Bias Mode" },
        { key: "v", label: "Voltage V (V)", align: "right" },
        { key: "i", label: "Current I", align: "right" },
      ]}
      observationRows={obsRows}
      onDeleteRow={(id) => setRows((p) => p.filter((x) => x.id !== id))}
      onClearRows={() => setRows([])}
      minTrialsRecommended={6}
      graphs={graphs}
      calculations={[
        { title: "Diode Cut-in Voltage & Conduction Behavior", formula: "R_static = V / I", substitution: `Forward readings: ${fwdRows.length} • Reverse readings: ${revRows.length}`, result: `Cut-in Voltage V_k ≈ ${diode.kneeV.toFixed(1)} V (${diode.name.split(" (")[0]})` },
      ]}
      results={[
        { label: "Cut-in / Knee Voltage (V_k)", value: `≈ ${diode.kneeV.toFixed(2)} V`, subtext: diode.name.split(" (")[0], tone: "emerald" },
        { label: "Live Current", value: `${currentVal} ${bias === "forward" ? "mA" : "µA"}`, subtext: `${bias === "forward" ? "Forward" : "Reverse"} V = ${voltageV.toFixed(2)} V`, tone: "blue" },
      ]}
      renderVirtualLab={() => (
        <div className="space-y-4">
          <ThreeLabCanvas
            badgeText={`3D p-n Junction Diode Bench — ${bias === "forward" ? "Forward Bias" : "Reverse Bias"} (E16)`}
            statusPill={`V = ${voltageV.toFixed(2)} V • I = ${currentVal} ${bias === "forward" ? "mA" : "µA"}`}
            initialCamera={{ azimuth: 0.22, elevation: 0.34, distance: 8.4, lookAtY: -0.1 }}
            buildScene={(_scene, root) => {
              const board = new THREE.Mesh(new THREE.BoxGeometry(6.4, 0.24, 3.0), new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.65 }));
              board.position.y = -1.2;
              root.add(board);

              // Cylindrical Axial p-n Junction Diode with Silver Cathode Band
              const diodeBody = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 1.3, 24), new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.4 }));
              diodeBody.rotation.z = Math.PI / 2;
              diodeBody.position.set(0, -0.55, 0);
              const cathodeBand = new THREE.Mesh(new THREE.CylinderGeometry(0.29, 0.29, 0.22, 24), new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.9 }));
              cathodeBand.rotation.z = Math.PI / 2;
              cathodeBand.position.set(0.42, -0.55, 0);
              root.add(diodeBody, cathodeBand);

              // Glow ring indicating forward conduction surge
              const glowMat = new THREE.MeshBasicMaterial({ color: 0x10b981, transparent: true, opacity: 0 });
              const glow = new THREE.Mesh(new THREE.TorusGeometry(0.46, 0.05, 12, 28), glowMat);
              glow.rotation.y = Math.PI / 2;
              glow.position.set(0, -0.55, 0);
              root.add(glow);

              const psu = new THREE.Mesh(new THREE.BoxGeometry(1.5, 1.1, 1.1), new THREE.MeshStandardMaterial({ color: 0x1d4ed8 }));
              psu.position.set(-2.2, -0.55, 0);
              const res = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.9, 18), new THREE.MeshStandardMaterial({ color: 0xd97706 }));
              res.rotation.z = Math.PI / 2;
              res.position.set(2.0, -0.55, 0);
              root.add(psu, res);

              return () => {
                const cur = liveRef.current;
                cathodeBand.position.x = cur.bias === "forward" ? 0.42 : -0.42;
                glowMat.opacity = cur.bias === "forward" ? Math.min(0.9, cur.currentVal / 40) : 0.05;
                glowMat.color.set(cur.bias === "forward" ? 0x10b981 : 0xef4444);
              };
            }}
          />

          <div className="bg-white rounded-2xl border border-slate-200 p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="inline-flex rounded-xl bg-slate-100 p-1">
                <button type="button" onClick={() => { setBias("forward"); setVoltageV(0.7); }} className={`px-3 py-1.5 rounded-lg text-xs font-black cursor-pointer ${bias === "forward" ? "bg-emerald-600 text-white" : "text-slate-600"}`}>
                  Forward Bias (0–1.2 V, mA)
                </button>
                <button type="button" onClick={() => { setBias("reverse"); setVoltageV(4.0); }} className={`px-3 py-1.5 rounded-lg text-xs font-black cursor-pointer ${bias === "reverse" ? "bg-rose-600 text-white" : "text-slate-600"}`}>
                  Reverse Bias (0–10 V, µA)
                </button>
              </div>
              <div className="flex gap-1.5">
                {E16_DIODES.map((d) => (
                  <button key={d.id} type="button" onClick={() => { setDiodeId(d.id); setRows([]); }} className={`px-2.5 py-1 rounded-lg text-xs font-bold border cursor-pointer ${diodeId === d.id ? "bg-slate-900 text-white border-slate-900" : "bg-slate-50 text-slate-700 border-slate-200"}`}>
                    {d.name.split(" (")[0]}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <AnalogMeterGauge label="Diode Voltmeter" unit="V" value={voltageV} min={0} max={bias === "forward" ? 1.2 : 10} />
              <AnalogMeterGauge label={bias === "forward" ? "Milliammeter" : "Microammeter"} unit={bias === "forward" ? "mA" : "µA"} value={currentVal} min={0} max={bias === "forward" ? 150 : 100} />
            </div>

            <div className="space-y-2">
              <div className="flex justify-between text-xs font-bold text-slate-700">
                <span>Adjust Variable DC Bias Voltage</span>
                <span className="font-mono text-indigo-700">{voltageV.toFixed(2)} V ⇒ {currentVal} {bias === "forward" ? "mA" : "µA"}</span>
              </div>
              <input
                type="range"
                min={0}
                max={bias === "forward" ? 1.1 : 10.0}
                step={bias === "forward" ? 0.05 : 0.5}
                value={voltageV}
                onChange={(e) => setVoltageV(parseFloat(e.target.value))}
                className="w-full accent-blue-600 cursor-pointer"
              />
              {learningMode === "guided" && (
                <div className="flex justify-end">
                  <button type="button" onClick={handleRecord} className="px-3.5 py-1.5 rounded-xl bg-emerald-600 text-white text-xs font-black flex items-center gap-1 cursor-pointer">
                    <Plus className="w-3.5 h-3.5" /> Record I–V Point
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

export default Exp16PNJunctionDiode;
