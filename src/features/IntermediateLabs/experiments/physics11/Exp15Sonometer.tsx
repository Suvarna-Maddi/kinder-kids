// experiments/physics11/Exp15Sonometer.tsx
// Experiment 15 (E15): Sonometer — Relation Between Frequency & Length (Constant Tension)
// and Length & Tension (Constant Frequency) (NCERT kelm107.pdf, pp. 6-10).

import React, { useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { Plus, Music, Sparkles } from "lucide-react";
import { PhysicsLabShell, LabObservationRow } from "../../framework/PhysicsLabShell";
import { ThreeLabCanvas } from "../../framework/ThreeLabCanvas";
import { PhysicsGraphSpec } from "../../framework/PhysicsGraphEngine";
import { E15_FORKS_HZ, computeSonometerResonance } from "./engines/batch4Engines";

interface E15Row {
  id: string;
  part: "freq_len" | "len_ten";
  freqHz: number;
  tensionN: number;
  lengthCm: number;
  invLengthPerM: number;
  lengthSqM2: number;
  nuL: number;
}

export const Exp15Sonometer: React.FC = () => {
  const [learningMode, setLearningMode] = useState<"guided" | "independent">("guided");
  const [part, setPart] = useState<"freq_len" | "len_ten">("freq_len");
  const [freqHz, setFreqHz] = useState<number>(320);
  const [tensionKg, setTensionKg] = useState<number>(2.0);
  const [bridgeLenCm, setBridgeLenCm] = useState<number>(25.0);
  const [forkStruck, setForkStruck] = useState(false);
  const [guidedDone, setGuidedDone] = useState(false);
  const [indDone, setIndDone] = useState(false);
  const [rows, setRows] = useState<E15Row[]>([]);

  const res = useMemo(() => computeSonometerResonance(freqHz, tensionKg), [freqHz, tensionKg]);
  const distFromResCm = Math.abs(bridgeLenCm - res.resLengthCm);
  const isResonant = forkStruck && distFromResCm <= 0.45;
  const ampFactor = forkStruck ? 1 / (1 + Math.pow(distFromResCm / 1.4, 2)) : 0;

  const liveRef = useRef({ bridgeLenCm, ampFactor, isResonant, tensionKg });
  liveRef.current = { bridgeLenCm, ampFactor, isResonant, tensionKg };

  const handleRecord = () => {
    const lM = bridgeLenCm / 100;
    setRows((prev) => [
      ...prev,
      {
        id: `e15-${Date.now()}`,
        part,
        freqHz,
        tensionN: res.tensionN,
        lengthCm: Number(bridgeLenCm.toFixed(2)),
        invLengthPerM: Number((1 / lM).toFixed(3)),
        lengthSqM2: Number((lM * lM).toFixed(5)),
        nuL: Number((freqHz * lM).toFixed(2)),
      },
    ]);
  };

  const part1Rows = rows.filter((r) => r.part === "freq_len");
  const part2Rows = rows.filter((r) => r.part === "len_ten");

  const graphs: PhysicsGraphSpec[] = [
    {
      id: "e15-nu-invl",
      title: "Part (i): Frequency (ν) vs 1/l (Constant Tension)",
      xLabel: "Frequency ν",
      xUnit: "Hz",
      yLabel: "1 / l",
      yUnit: "m⁻¹",
      mode: "linear",
      points: part1Rows.map((r) => ({ x: r.freqHz, y: r.invLengthPerM })),
      includeOrigin: true,
      interpretation: (r) =>
        r
          ? `Straight line through origin confirms Law of Length (ν ∝ 1/l, ν·l = constant) at constant tension (R² = ${r.rSquared.toFixed(4)}).`
          : "Record ≥ 2 tuning forks in Part (i) mode.",
    },
    {
      id: "e15-l2-T",
      title: "Part (ii): l² vs Tension (T) (Constant Frequency)",
      xLabel: "Tension T",
      xUnit: "N",
      yLabel: "l²",
      yUnit: "m²",
      mode: "linear",
      points: part2Rows.map((r) => ({ x: r.tensionN, y: r.lengthSqM2 })),
      includeOrigin: true,
      interpretation: (r) =>
        r
          ? `Straight line through origin confirms Law of Tension (l² ∝ T) at constant frequency (R² = ${r.rSquared.toFixed(4)}).`
          : "Record ≥ 2 tension loads in Part (ii) mode.",
    },
  ];

  const obsRows: LabObservationRow[] = rows.map((r) => ({
    id: r.id,
    cells: {
      part: r.part === "freq_len" ? "Part (i) ν–l" : "Part (ii) l–T",
      nu: r.freqHz,
      T: r.tensionN.toFixed(1),
      l: r.lengthCm.toFixed(2),
      invL: r.invLengthPerM.toFixed(2),
      l2: r.lengthSqM2.toFixed(4),
      nuL: r.nuL.toFixed(1),
    },
  }));

  return (
    <PhysicsLabShell
      experimentNumber={15}
      code="E15"
      sourcePdfRef="NCERT Class 11 Physics Lab Manual (2025–26) • kelm107.pdf, pp. 6–10 (Manual pp. 109–113)"
      overviewSummary="Operate a 3D hollow wooden Sonometer resonance box with stretched steel wire, movable knife-edge bridges, hanging tension weights, tuning forks, and a V-shaped paper rider that flies off at exact fundamental resonance."
      aim="(i) To study the relation between frequency and length of a given wire under constant tension using a sonometer. (ii) To study the relation between the length of a given wire and tension for constant frequency using a sonometer."
      apparatus={[
        { name: "Wooden Sonometer Resonance Box", spec: "Hollow acoustic soundbox with stretched steel wire (μ = 1.2 g/m), 2 movable knife-edge bridges & pulley" },
        { name: "Set of Tuning Forks", spec: "Frequencies 256, 288, 320, 384, 480, 512 Hz" },
        { name: "Slotted Tension Weights & Paper Rider", spec: "Tension loads 1.0–4.0 kg; V-shaped paper rider placed midway between bridges" },
      ]}
      apparatusExplanation={[
        "Placing the vibrating stem of a struck tuning fork on the sonometer box forces the air and wire into oscillation.",
        "When the wire's natural fundamental frequency matches the fork frequency, resonance occurs: amplitude peaks dramatically and the tiny paper rider jumps off the wire!",
      ]}
      theory={[
        "Fundamental transverse frequency of a stretched wire of length l, tension T, and linear mass density m is ν = (1 / 2l)√(T / m).",
        "(i) At constant tension T: ν·l = constant ⇒ graph of 1/l vs ν is a straight line through the origin. (ii) At constant frequency ν: l² / T = constant ⇒ graph of l² vs T is a straight line through the origin.",
      ]}
      formulae={[
        { name: "Fundamental Frequency", formula: "ν = (1 / 2l) √(T / m)", units: "Hz" },
        { name: "Law of Length (Const T)", formula: "ν × l = constant", units: "m/s" },
        { name: "Law of Tension (Const ν)", formula: "l² / T = constant", units: "m²/N" },
      ]}
      procedure={[
        "Part (i): Fix tension at 2.0 kg (19.6 N), strike a tuning fork (e.g., 320 Hz), place the paper rider midway, and slide Bridge B slowly until the paper rider vibrates violently and flies off!",
        "Record resonant length l and repeat for 4 different tuning forks (256, 320, 384, 480 Hz) to plot 1/l vs ν.",
        "Part (ii): Keep one tuning fork fixed (e.g., 320 Hz), vary tension load (1.0, 2.0, 3.0, 4.0 kg), locate resonance each time, and plot l² vs T.",
      ]}
      precautions={[
        "Keep the wire free of kinks and make sure the pulley turns smoothly so true tension reaches the wire.",
        "Keep the paper rider centered strictly midway between bridges A and B (antinode).",
      ]}
      sourcesOfError={[
        "Pulley friction reducing effective tension T below Mg.",
        "Slight bridge slip or resonance judged before exact peak amplitude.",
      ]}
      discussion={[
        "The hollow wooden sonometer box acts as a mechanical impedance matcher, amplifying sound waves efficiently via its sound holes.",
      ]}
      selfAssessment={[
        "Why does the paper rider fly off specifically when placed at the midpoint between the two bridges?",
        "What happens to the resonant length if tension T is quadrupled at constant frequency?",
      ]}
      vivaQuestions={[
        {
          id: "e15-q1",
          topic: "Law of Tension",
          question: "At constant tuning fork frequency, if the tension T in the sonometer wire is increased to 4 times its value, how does the resonant length l change?",
          options: ["It doubles (l ∝ √T).", "It becomes 4 times.", "It halves.", "It stays unchanged."],
          correctIndex: 0,
          modelAnswer: "Since ν = (1/2l)√(T/m), at constant ν we have l ∝ √T, so quadrupling T doubles l.",
          explanation: "Verified linearly by plotting l² vs T.",
        },
        {
          id: "e15-q2",
          topic: "Paper Rider",
          question: "Why is the V-shaped paper rider placed midway between the two knife-edge bridges?",
          options: [
            "Because the midpoint is the antinode of maximum vibration amplitude in the fundamental mode.",
            "Because the midpoint is a node of zero motion.",
            "To increase the mass of the tuning fork.",
            "To mute the soundbox.",
          ],
          correctIndex: 0,
          modelAnswer: "In the fundamental harmonic, the two bridges are nodes and the exact center is the antinode of maximum displacement.",
          explanation: "Max acceleration at the antinode throws the rider off cleanly at resonance.",
        },
      ]}
      learningMode={learningMode}
      onChangeLearningMode={setLearningMode}
      guidedSteps={[
        {
          title: "Strike Tuning Fork & Locate First Resonance",
          instruction: "Click 'Strike Tuning Fork' and slide Bridge B until the paper rider flies off at resonance!",
          hint: `Slide Bridge Length toward ~${res.resLengthCm} cm.`,
          isComplete: isResonant,
        },
        {
          title: "Complete Part (i): ≥ 3 Tuning Forks at Constant T",
          instruction: "Record resonant lengths for 3+ tuning forks in Part (i) to plot 1/l vs ν.",
          hint: `Part (i) recorded: ${part1Rows.length}/3.`,
          isComplete: part1Rows.length >= 3,
        },
        {
          title: "Complete Part (ii): ≥ 3 Tensions at Constant ν",
          instruction: "Switch to Part (ii), vary hanging tension weights (1, 2, 3, 4 kg), and record 3+ trials for l² vs T.",
          hint: `Part (ii) recorded: ${part2Rows.length}/3.`,
          isComplete: part2Rows.length >= 3,
        },
      ]}
      guidedCompleted={guidedDone}
      onCompleteGuided={() => setGuidedDone(true)}
      independentChallenge={{
        prompt: `At Tension T = ${res.tensionN} N (${tensionKg} kg) and Frequency ν = ${freqHz} Hz (wire μ = 0.0012 kg/m), locate resonance and enter Resonant Length l (cm) and Product ν·l (m/s).`,
        fields: [
          {
            key: "l",
            label: "Resonant Length l",
            unit: "cm",
            expected: res.resLengthCm,
            tolerance: 1.0,
            hint: `l = (1 / 2ν)√(T / μ) × 100 ≈ ${res.resLengthCm} cm.`,
          },
          {
            key: "nuL",
            label: "Product ν × l",
            unit: "m/s",
            expected: res.nuTimesL,
            tolerance: 2.5,
            hint: `ν × l_m = ${freqHz} × ${res.resLengthM} ≈ ${res.nuTimesL} m/s.`,
          },
        ],
      }}
      independentPassed={indDone}
      onIndependentPassed={() => {
        setIndDone(true);
        handleRecord();
      }}
      observationColumns={[
        { key: "part", label: "Experiment Part" },
        { key: "nu", label: "Freq ν (Hz)", align: "right" },
        { key: "T", label: "Tension T (N)", align: "right" },
        { key: "l", label: "Length l (cm)", align: "right" },
        { key: "invL", label: "1/l (m⁻¹)", align: "right" },
        { key: "l2", label: "l² (m²)", align: "right" },
        { key: "nuL", label: "ν·l (m/s)", align: "right" },
      ]}
      observationRows={obsRows}
      onDeleteRow={(id) => setRows((p) => p.filter((x) => x.id !== id))}
      onClearRows={() => setRows([])}
      minTrialsRecommended={4}
      graphs={graphs}
      calculations={[
        ...(part1Rows.length >= 2
          ? [
              {
                title: "Part (i): Verification of ν × l = Constant (Law of Length)",
                formula: "ν × l = (1/2)√(T / m)",
                substitution: `Mean ν·l across ${part1Rows.length} forks = ${(
                  part1Rows.reduce((a, b) => a + b.nuL, 0) / part1Rows.length
                ).toFixed(2)} m/s`,
                result: "ν ∝ 1/l verified linearly!",
              },
            ]
          : []),
        ...(part2Rows.length >= 2
          ? [
              {
                title: "Part (ii): Verification of l² / T = Constant (Law of Tension)",
                formula: "l² / T = 1 / (4 ν² m)",
                substitution: `Mean l²/T across ${part2Rows.length} tensions = ${(
                  part2Rows.reduce((a, b) => a + b.lengthSqM2 / b.tensionN, 0) / part2Rows.length
                ).toFixed(5)} m²/N`,
                result: "l² ∝ T verified linearly!",
              },
            ]
          : []),
      ]}
      results={[
        {
          label: "Part (i) Constant Tension",
          value: part1Rows.length >= 2 ? "ν · l = const ✓" : "Pending",
          subtext: `${part1Rows.length} forks recorded`,
          tone: "blue",
        },
        {
          label: "Part (ii) Constant Frequency",
          value: part2Rows.length >= 2 ? "l² ∝ T ✓" : "Pending",
          subtext: `${part2Rows.length} tensions recorded`,
          tone: "emerald",
        },
      ]}
      renderVirtualLab={() => (
        <div className="space-y-4">
          <ThreeLabCanvas
            badgeText="3D Sonometer Resonance Box (E15)"
            statusPill={isResonant ? "RESONANCE! Paper Rider Flew Off!" : forkStruck ? `Vibrating (${freqHz} Hz)` : "Strike Tuning Fork to Test"}
            initialCamera={{ azimuth: 0.16, elevation: 0.24, distance: 8.8, lookAtY: 0.1 }}
            buildScene={(_scene, root) => {
              const wood = new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.62 });
              const bridgeMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.4 });
              const brass = new THREE.MeshStandardMaterial({ color: 0xd4a843, metalness: 0.85, roughness: 0.22 });

              // Hollow Wooden Soundbox
              const box = new THREE.Mesh(new THREE.BoxGeometry(6.2, 0.9, 1.4), wood);
              box.position.set(-0.2, -0.5, 0);
              root.add(box);

              // Fixed Bridge A (left at x = -2.4) & Movable Bridge B
              const bridgeA = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.42, 4), bridgeMat);
              bridgeA.position.set(-2.4, 0.16, 0);
              root.add(bridgeA);

              const bridgeB = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.42, 4), bridgeMat);
              bridgeB.position.set(1.0, 0.16, 0);
              root.add(bridgeB);

              // Pulley & Hanging Tension Weights at right end
              const pulley = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.14, 22), brass);
              pulley.rotation.x = Math.PI / 2;
              pulley.position.set(3.05, 0.2, 0);
              root.add(pulley);

              const wtHanger = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.6, 20), brass);
              wtHanger.position.set(3.25, -1.2, 0);
              root.add(wtHanger);

              // Vibrating Wire (dynamic multi-point Line)
              const wireGeo = new THREE.BufferGeometry();
              const wireLine = new THREE.Line(wireGeo, new THREE.LineBasicMaterial({ color: 0x38bdf8 }));
              root.add(wireLine);

              // Tiny White V-Shaped Paper Rider at Midpoint
              const rider = new THREE.Mesh(
                new THREE.BoxGeometry(0.18, 0.22, 0.12),
                new THREE.MeshStandardMaterial({ color: 0xfef08a })
              );
              root.add(rider);

              let flyY = 0;
              return (dt, elapsed) => {
                const cur = liveRef.current;
                const bx = -2.4 + (cur.bridgeLenCm / 50) * 4.8;
                bridgeB.position.x = bx;
                wtHanger.scale.y = 0.5 + cur.tensionKg * 0.35;

                // Update standing-wave curve between Bridge A (-2.4) and Bridge B (bx)
                const pts: THREE.Vector3[] = [];
                const steps = 28;
                const vib = cur.ampFactor * 0.28 * Math.sin(elapsed * 42);
                for (let i = 0; i <= steps; i++) {
                  const u = i / steps;
                  const x = -2.4 + u * (bx - -2.4);
                  const y = 0.37 + Math.sin(u * Math.PI) * vib;
                  pts.push(new THREE.Vector3(x, y, 0));
                }
                wireGeo.setFromPoints(pts);

                // Paper rider hops off at exact resonance!
                const midX = (-2.4 + bx) / 2;
                if (cur.isResonant) {
                  flyY = Math.min(1.8, flyY + dt * 3.8);
                  rider.position.set(midX, 0.48 + flyY, flyY * 0.35);
                  rider.rotation.z += dt * 9;
                } else {
                  flyY = 0;
                  rider.position.set(midX, 0.45 + Math.abs(vib) * 0.5, 0);
                  rider.rotation.z = vib * 2;
                }
              };
            }}
          />

          <div className="bg-white rounded-2xl border border-slate-200 p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="inline-flex rounded-xl bg-slate-100 p-1">
                <button
                  type="button"
                  onClick={() => setPart("freq_len")}
                  className={`px-3 py-1 rounded-lg text-xs font-black cursor-pointer ${
                    part === "freq_len" ? "bg-blue-600 text-white" : "text-slate-600"
                  }`}
                >
                  Part (i): Vary Frequency (Const T)
                </button>
                <button
                  type="button"
                  onClick={() => setPart("len_ten")}
                  className={`px-3 py-1 rounded-lg text-xs font-black cursor-pointer ${
                    part === "len_ten" ? "bg-indigo-600 text-white" : "text-slate-600"
                  }`}
                >
                  Part (ii): Vary Tension (Const ν)
                </button>
              </div>

              <button
                type="button"
                onClick={() => setForkStruck(true)}
                className="px-3.5 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-xs font-black flex items-center gap-1.5 cursor-pointer"
              >
                <Music className="w-3.5 h-3.5" /> Strike {freqHz} Hz Tuning Fork
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <div className="text-xs font-bold text-slate-700">Tuning Fork Frequency (ν):</div>
                <div className="flex flex-wrap gap-1.5">
                  {E15_FORKS_HZ.map((f) => (
                    <button
                      key={f}
                      type="button"
                      onClick={() => {
                        setFreqHz(f);
                        setForkStruck(true);
                      }}
                      className={`px-2.5 py-1 rounded-lg text-xs font-mono font-bold cursor-pointer ${
                        freqHz === f ? "bg-blue-600 text-white" : "bg-slate-100 text-slate-700"
                      }`}
                    >
                      {f} Hz
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="text-xs font-bold text-slate-700">
                  Hanging Tension Load (T = {res.tensionN} N):
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {[1.0, 1.5, 2.0, 3.0, 4.0].map((kg) => (
                    <button
                      key={kg}
                      type="button"
                      onClick={() => {
                        setTensionKg(kg);
                        setForkStruck(true);
                      }}
                      className={`px-2.5 py-1 rounded-lg text-xs font-mono font-bold cursor-pointer ${
                        tensionKg === kg ? "bg-indigo-600 text-white" : "bg-slate-100 text-slate-700"
                      }`}
                    >
                      {kg.toFixed(1)} kg
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
              <div className="flex justify-between text-xs font-bold text-slate-700">
                <span>Slide Knife-Edge Bridge B (Vibrating Length l):</span>
                <span className="font-mono text-indigo-700">
                  l = {bridgeLenCm.toFixed(2)} cm {isResonant ? "• PAPER RIDER FLEW OFF!" : ""}
                </span>
              </div>
              <input
                type="range"
                min={8}
                max={48}
                step={0.1}
                value={bridgeLenCm}
                onChange={(e) => setBridgeLenCm(parseFloat(e.target.value))}
                className="w-full accent-blue-600 cursor-pointer"
              />
              <div className="flex justify-end gap-2">
                {learningMode === "guided" && (
                  <button
                    type="button"
                    onClick={() => {
                      setForkStruck(true);
                      setBridgeLenCm(res.resLengthCm);
                    }}
                    className="px-3 py-1.5 rounded-xl bg-slate-200 hover:bg-slate-300 text-slate-900 text-xs font-bold flex items-center gap-1 cursor-pointer"
                  >
                    <Sparkles className="w-3.5 h-3.5 text-amber-600" /> Tune to Exact Resonance
                  </button>
                )}
                {learningMode === "guided" && isResonant && (
                  <button
                    type="button"
                    onClick={handleRecord}
                    className="px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black flex items-center gap-1 cursor-pointer"
                  >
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

export default Exp15Sonometer;
