// experiments/physics12/Exp08ACSonometer.tsx
// Class 12 Physics E8: Determination of Frequency of Alternating Current
// Using a Sonometer and an Electromagnet (NCERT E-8-9.pmd.pdf, pp. 1-4).

import React, { useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { Plus, Zap, Sparkles } from "lucide-react";
import { PhysicsLabShell, LabObservationRow } from "../../framework/PhysicsLabShell";
import { ThreeLabCanvas } from "../../framework/ThreeLabCanvas";
import {
  E8_AC_FREQ_TRUE_HZ,
  computeACFreqFromResonance,
  computeACSonometerState,
} from "./engines/elecEngines";

interface E8Row {
  id: string;
  tensionKg: number;
  tensionN: number;
  resLenCm: number;
  wireFreqHz: number;
  acFreqHz: number;
}

export const Exp08ACSonometer: React.FC = () => {
  const [learningMode, setLearningMode] = useState<"guided" | "independent">("guided");
  const [tensionKg, setTensionKg] = useState<number>(1.5);
  const [bridgeLenCm, setBridgeLenCm] = useState<number>(45.0);
  const [acOn, setAcOn] = useState(true);
  const [guidedDone, setGuidedDone] = useState(false);
  const [indDone, setIndDone] = useState(false);
  const [rows, setRows] = useState<E8Row[]>([]);

  const st = useMemo(() => computeACSonometerState(tensionKg), [tensionKg]);
  const distCm = Math.abs(bridgeLenCm - st.resLengthCm);
  const isResonant = acOn && distCm <= 0.6;
  const amp = acOn ? 1 / (1 + Math.pow(distCm / 2.2, 2)) : 0;

  const liveRef = useRef({ bridgeLenCm, amp, acOn });
  liveRef.current = { bridgeLenCm, amp, acOn };

  const handleRecord = () => {
    const fAC = computeACFreqFromResonance(bridgeLenCm, tensionKg);
    setRows((p) => [
      ...p,
      { id: `c12e8-${Date.now()}`, tensionKg, tensionN: st.tensionN, resLenCm: Number(bridgeLenCm.toFixed(2)), wireFreqHz: Number((fAC * 2).toFixed(1)), acFreqHz: fAC },
    ]);
  };

  const meanF = rows.length ? rows.reduce((a, b) => a + b.acFreqHz, 0) / rows.length : null;
  const obsRows: LabObservationRow[] = rows.map((r) => ({
    id: r.id,
    cells: { m: r.tensionKg.toFixed(1), T: r.tensionN.toFixed(1), l: r.resLenCm.toFixed(2), n: r.wireFreqHz.toFixed(1), f: r.acFreqHz.toFixed(2) },
  }));

  return (
    <PhysicsLabShell
      experimentNumber={8}
      code="E8"
      sourcePdfRef="NCERT Class 12 Physics Lab Manual • E-8-9.pmd.pdf, pp. 1–4 (Manual pp. 65–68)"
      overviewSummary="Excite a ferromagnetic soft-iron sonometer wire with an AC step-down electromagnet (50 Hz mains → 100 Hz magnetic attraction pulses), tune knife-edge bridge separation l for maximum standing-wave resonance, and compute AC mains frequency f = n/2."
      aim="To determine the frequency of alternating current using a sonometer and an electromagnet."
      apparatus={[
        { name: "Sonometer with Soft-Iron Wire", spec: "Linear mass density m = 1.2 g/m, movable bridges A & B, pulley & slotted loads" },
        { name: "Step-Down Transformer (6 V AC) & Electromagnet", spec: "Held vertically 2–3 mm above midpoint of iron wire" },
      ]}
      apparatusExplanation={[
        "Because soft iron is ferromagnetic, BOTH positive and negative half-cycles of alternating current magnetize the electromagnet pole and attract the wire equally — pulling the wire TWICE per AC cycle (n = 2f = 100 Hz)!",
      ]}
      theory={[
        "Fundamental vibrating frequency of the iron wire is n = (1 / 2l)√(T / m). Since the wire receives two magnetic pulls per full AC cycle, n = 2f ⇒ AC mains frequency f = n / 2 = (1 / 4l)√(T / m).",
      ]}
      formulae={[
        { name: "Wire Resonance Frequency", formula: "n = (1 / 2l) √(T / m)", units: "Hz (≈ 100 Hz)" },
        { name: "AC Mains Frequency (f)", formula: "f = n / 2 = (1 / 4l) √(T / m)", units: "Hz (≈ 50 Hz)" },
      ]}
      procedure={[
        "Power the electromagnet via a 6 V AC step-down transformer positioned directly above the center of the soft-iron wire.",
        "Hang slotted tension load (e.g., 1.0, 1.5, 2.0, 2.5 kg) and slide Bridge B slowly until the wire vibrates in a wide maximum-amplitude standing loop.",
        "Record resonant length l, compute n = (1/2l)√(T/m) and AC frequency f = n/2 across 3+ tensions.",
      ]}
      precautions={[
        "Use a soft-iron (ferromagnetic) wire — a non-magnetic copper or brass wire will not be pulled by the electromagnet.",
        "Keep a small air gap (2–3 mm) between the electromagnet pole and the wire.",
      ]}
      sourcesOfError={[
        "Pulley friction altering effective tension T.",
        "Inaccurate linear mass density m of the iron wire.",
      ]}
      discussion={[
        "If a permanent magnet were placed across a non-magnetic current-carrying wire instead, the wire would vibrate at f (50 Hz) rather than 2f (100 Hz).",
      ]}
      selfAssessment={[
        "Why does the soft-iron wire vibrate at TWICE the AC mains frequency (100 Hz instead of 50 Hz)?",
      ]}
      vivaQuestions={[
        {
          id: "c12e8-q1",
          topic: "Doubled Frequency",
          question: "In the AC sonometer experiment with a soft-iron wire and an AC electromagnet (50 Hz mains), at what frequency does the wire resonate?",
          options: ["100 Hz (twice the AC frequency)", "50 Hz", "25 Hz", "200 Hz"],
          correctIndex: 0,
          modelAnswer: "The soft-iron wire is attracted equally by both North and South poles formed during the positive and negative half-cycles, giving 2 pulls per cycle ⇒ n = 2f = 100 Hz.",
          explanation: "Therefore f_AC = n / 2.",
        },
      ]}
      learningMode={learningMode}
      onChangeLearningMode={setLearningMode}
      guidedSteps={[
        { title: "Energize AC Electromagnet & Locate Resonance", instruction: "Slide Bridge B until the iron wire locks into maximum standing-wave resonance.", hint: `Resonant length for ${tensionKg} kg is ${st.resLengthCm} cm.`, isComplete: isResonant },
        { title: "Record ≥ 3 Different Tension Loads", instruction: "Change tension load (1.0, 1.5, 2.0, 2.5 kg), tune resonance each time, and verify f ≈ 50 Hz.", hint: `Recorded ${rows.length}/3 trials.`, isComplete: rows.length >= 3 },
      ]}
      guidedCompleted={guidedDone}
      onCompleteGuided={() => setGuidedDone(true)}
      independentChallenge={{
        prompt: `At Tension T = ${st.tensionN} N (${tensionKg} kg), resonant length l = ${st.resLengthCm} cm (m = 0.0012 kg/m). Calculate wire frequency n (Hz) and AC Mains Frequency f = n/2 (Hz).`,
        fields: [
          { key: "n", label: "Wire Frequency n", unit: "Hz", expected: 100, tolerance: 3, hint: `n = (1/2l)√(T/m) = 100 Hz.` },
          { key: "f", label: "AC Frequency f = n/2", unit: "Hz", expected: E8_AC_FREQ_TRUE_HZ, tolerance: 2, hint: `f = 100 / 2 = 50.0 Hz.` },
        ],
      }}
      independentPassed={indDone}
      onIndependentPassed={() => { setIndDone(true); handleRecord(); }}
      observationColumns={[
        { key: "m", label: "Mass (kg)", align: "right" },
        { key: "T", label: "Tension T (N)", align: "right" },
        { key: "l", label: "Res. Length l (cm)", align: "right" },
        { key: "n", label: "Wire n (Hz)", align: "right" },
        { key: "f", label: "AC f = n/2 (Hz)", align: "right" },
      ]}
      observationRows={obsRows}
      onDeleteRow={(id) => setRows((p) => p.filter((x) => x.id !== id))}
      onClearRows={() => setRows([])}
      calculations={
        meanF
          ? [{ title: `Mean AC Mains Frequency (${rows.length} tensions)`, formula: "f = (1 / 4l) √(T / m)", substitution: `Mean of [${rows.map((r) => r.acFreqHz.toFixed(1)).join(", ")}] Hz`, result: `f_AC = ${meanF.toFixed(2)} Hz (Standard Indian Mains = 50.0 Hz)` }]
          : []
      }
      results={[
        { label: "Measured AC Frequency (f)", value: meanF ? `${meanF.toFixed(2)} Hz` : "Pending", subtext: "Standard AC Mains = 50.0 Hz", tone: "emerald" },
        { label: "Wire Vibration Amplitude", value: `${Math.round(amp * 100)}%`, subtext: isResonant ? "Maximum Resonance Loop!" : `Bridge l = ${bridgeLenCm.toFixed(1)} cm`, tone: "blue" },
      ]}
      renderVirtualLab={() => (
        <div className="space-y-4">
          <ThreeLabCanvas
            badgeText="3D AC Electromagnet Sonometer (Class 12 E8)"
            statusPill={isResonant ? "MAX RESONANCE LOOP (2f = 100 Hz)!" : `Vibration: ${Math.round(amp * 100)}%`}
            initialCamera={{ azimuth: 0.18, elevation: 0.24, distance: 8.8, lookAtY: 0.1 }}
            buildScene={(_scene, root) => {
              const wood = new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.65 });
              const coilMat = new THREE.MeshStandardMaterial({ color: 0xc87544, metalness: 0.8 });
              const box = new THREE.Mesh(new THREE.BoxGeometry(6.2, 0.9, 1.4), wood);
              box.position.set(-0.2, -0.5, 0);
              root.add(box);

              // Overhead AC Electromagnet Coil
              const emCore = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 1.1, 20), coilMat);
              emCore.position.set(0, 1.25, 0);
              root.add(emCore);

              const bridgeA = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.4, 4), new THREE.MeshStandardMaterial({ color: 0x334155 }));
              bridgeA.position.set(-2.5, 0.16, 0);
              const bridgeB = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.4, 4), new THREE.MeshStandardMaterial({ color: 0x334155 }));
              bridgeB.position.set(1.5, 0.16, 0);
              root.add(bridgeA, bridgeB);

              const wireGeo = new THREE.BufferGeometry();
              root.add(new THREE.Line(wireGeo, new THREE.LineBasicMaterial({ color: 0x38bdf8 })));

              return (_dt, elapsed) => {
                const cur = liveRef.current;
                const bx = -2.5 + (cur.bridgeLenCm / 90) * 5.0;
                bridgeB.position.x = bx;
                emCore.position.x = (-2.5 + bx) / 2;
                const pts: THREE.Vector3[] = [];
                const vib = cur.amp * 0.34 * Math.sin(elapsed * 45);
                for (let i = 0; i <= 28; i++) {
                  const u = i / 28;
                  pts.push(new THREE.Vector3(-2.5 + u * (bx - -2.5), 0.36 + Math.sin(u * Math.PI) * vib, 0));
                }
                wireGeo.setFromPoints(pts);
              };
            }}
          />

          <div className="bg-white rounded-2xl border border-slate-200 p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-xs font-bold text-slate-700">Tension Load:</span>
                {[1.0, 1.5, 2.0, 2.5].map((m) => (
                  <button key={m} type="button" onClick={() => setTensionKg(m)} className={`px-2.5 py-1 rounded-lg text-xs font-mono font-bold cursor-pointer ${tensionKg === m ? "bg-blue-600 text-white" : "bg-slate-100 text-slate-700"}`}>
                    {m.toFixed(1)} kg ({(m * 9.8).toFixed(1)} N)
                  </button>
                ))}
              </div>
              <button type="button" onClick={() => setAcOn((v) => !v)} className={`px-3 py-1.5 rounded-xl text-xs font-black flex items-center gap-1 cursor-pointer ${acOn ? "bg-amber-500 text-white" : "bg-slate-200 text-slate-700"}`}>
                <Zap className="w-3.5 h-3.5" /> 6V AC Supply: {acOn ? "ON" : "OFF"}
              </button>
            </div>

            <div className="space-y-1.5">
              <div className="flex justify-between text-xs font-bold text-slate-700">
                <span>Slide Bridge B — Vibrating Wire Length l (cm)</span>
                <span className="font-mono text-indigo-700">l = {bridgeLenCm.toFixed(1)} cm</span>
              </div>
              <input type="range" min={30} max={85} step={0.2} value={bridgeLenCm} onChange={(e) => setBridgeLenCm(parseFloat(e.target.value))} className="w-full accent-blue-600 cursor-pointer" />
              <div className="flex justify-end gap-2">
                {learningMode === "guided" && (
                  <button type="button" onClick={() => setBridgeLenCm(st.resLengthCm)} className="px-3 py-1.5 rounded-xl bg-slate-100 text-xs font-bold flex items-center gap-1 cursor-pointer">
                    <Sparkles className="w-3.5 h-3.5 text-amber-600" /> Tune Resonance ({st.resLengthCm} cm)
                  </button>
                )}
                {learningMode === "guided" && isResonant && (
                  <button type="button" onClick={handleRecord} className="px-3.5 py-1.5 rounded-xl bg-emerald-600 text-white text-xs font-black flex items-center gap-1 cursor-pointer">
                    <Plus className="w-3.5 h-3.5" /> Record Resonance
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

export default Exp08ACSonometer;
