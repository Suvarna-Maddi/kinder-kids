// experiments/physics11/Exp16ResonanceTube.tsx
// Experiment 16 (E16): Determination of Velocity of Sound in Air at Room Temperature
// Using a Resonance Tube (NCERT kelm107.pdf, pp. 11-15).

import React, { useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { Plus, Volume2 } from "lucide-react";
import { PhysicsLabShell, LabObservationRow } from "../../framework/PhysicsLabShell";
import { ThreeLabCanvas } from "../../framework/ThreeLabCanvas";
import {
  E16_FORKS_HZ,
  computeAcousticLoudness,
  computeResonanceTubeNodes,
  computeSoundVelocityFromResonances,
} from "./engines/batch4Engines";

interface E16Row {
  id: string;
  freqHz: number;
  l1Cm: number;
  l2Cm: number;
  velocityMps: number;
}

export const Exp16ResonanceTube: React.FC = () => {
  const [learningMode, setLearningMode] = useState<"guided" | "independent">("guided");
  const [roomTempC, setRoomTempC] = useState<number>(25);
  const [freqHz, setFreqHz] = useState<number>(480);
  const [airColumnCm, setAirColumnCm] = useState<number>(10.0);
  const [savedL1, setSavedL1] = useState<number | null>(null);
  const [savedL2, setSavedL2] = useState<number | null>(null);
  const [guidedDone, setGuidedDone] = useState(false);
  const [indDone, setIndDone] = useState(false);
  const [rows, setRows] = useState<E16Row[]>([]);

  const nodes = useMemo(() => computeResonanceTubeNodes(freqHz, roomTempC), [freqHz, roomTempC]);
  const loudness = useMemo(
    () => computeAcousticLoudness(airColumnCm, nodes.l1Cm, nodes.l2Cm),
    [airColumnCm, nodes.l1Cm, nodes.l2Cm]
  );
  const atFirstRes = Math.abs(airColumnCm - nodes.l1Cm) <= 0.5;
  const atSecondRes = Math.abs(airColumnCm - nodes.l2Cm) <= 0.5;

  const liveRef = useRef({ airColumnCm, loudness });
  liveRef.current = { airColumnCm, loudness };

  const handleCommitPair = () => {
    const l1 = savedL1 ?? nodes.l1Cm;
    const l2 = savedL2 ?? nodes.l2Cm;
    const v = computeSoundVelocityFromResonances(freqHz, l1, l2);
    setRows((prev) => [
      ...prev,
      { id: `e16-${Date.now()}`, freqHz, l1Cm: l1, l2Cm: l2, velocityMps: v },
    ]);
    setSavedL1(null);
    setSavedL2(null);
  };

  const meanV = rows.length ? rows.reduce((a, b) => a + b.velocityMps, 0) / rows.length : null;
  const obsRows: LabObservationRow[] = rows.map((r) => ({
    id: r.id,
    cells: {
      nu: r.freqHz,
      l1: r.l1Cm.toFixed(2),
      l2: r.l2Cm.toFixed(2),
      diff: (r.l2Cm - r.l1Cm).toFixed(2),
      v: r.velocityMps.toFixed(2),
    },
  }));

  return (
    <PhysicsLabShell
      experimentNumber={16}
      code="E16"
      sourcePdfRef="NCERT Class 11 Physics Lab Manual (2025–26) • kelm107.pdf, pp. 11–15 (Manual pp. 114–118)"
      overviewSummary="Lower the water level smoothly in a 3D vertical glass Resonance Tube beneath a vibrating tuning fork to locate 1st resonance (l₁) and 2nd resonance (l₂), eliminate end correction, and compute Velocity of Sound v = 2ν(l₂ − l₁)."
      aim="To determine the velocity of sound in air at room temperature using a resonance tube."
      apparatus={[
        { name: "Vertical Glass Resonance Tube & Water Reservoir", spec: "100 cm graduated column (internal diameter D = 3.0 cm) with movable water reservoir" },
        { name: "Tuning Forks & Rubber Pad", spec: "Frequencies 384 Hz, 480 Hz, and 512 Hz" },
        { name: "Room Thermometer", spec: "Measures air temperature (default 25 °C; v_true = 331.3 + 0.6 T)" },
      ]}
      apparatusExplanation={[
        "The closed water surface forms a displacement node while the open mouth sits slightly below the true antinode by End Correction e ≈ 0.3 D.",
        "Measuring BOTH 1st resonance (l₁ + e = λ/4) and 2nd resonance (l₂ + e = 3λ/4) cancels end correction completely via l₂ − l₁ = λ/2.",
      ]}
      theory={[
        "A closed organ pipe (resonance tube) resonates strongly whenever air column length plus end correction equals an odd quarter-wavelength: l₁ + e = λ/4 and l₂ + e = 3λ/4.",
        "Subtracting gives λ = 2(l₂ − l₁), and therefore the velocity of sound in air is v = νλ = 2ν(l₂ − l₁).",
      ]}
      formulae={[
        { name: "1st & 2nd Resonance", formula: "l₁ + e = λ / 4,   l₂ + e = 3λ / 4", units: "cm (e ≈ 0.3D)" },
        { name: "Velocity of Sound (v)", formula: "v = 2 ν (l₂ − l₁)", units: "m/s" },
        { name: "Temperature Relation", formula: "v_T = 331.3 + 0.6 T", units: "m/s (T in °C)" },
      ]}
      procedure={[
        "Fill the resonance tube near the top and hold the vibrating 480 Hz tuning fork horizontally over its open mouth.",
        "Lower the water reservoir gradually while monitoring the acoustic loudness meter until a booming 1st resonance occurs (l₁); save l₁.",
        "Continue lowering the water level past 3×l₁ to locate the 2nd resonance (l₂); save l₂ and record v = 2ν(l₂ − l₁).",
        "Repeat with 384 Hz and 512 Hz tuning forks to compute mean velocity of sound at room temperature.",
      ]}
      precautions={[
        "Hold the vibrating tuning fork prongs strictly vertically aligned over the mouth without touching the glass rim.",
        "Approach each resonance slowly from both rising and falling water levels to find the true peak.",
      ]}
      sourcesOfError={[
        "Air inside the tube is slightly saturated with water vapor (increasing speed slightly over dry air).",
        "Parallax when reading the lower water meniscus against the metre scale.",
      ]}
      discussion={[
        "Subtracting l₂ − l₁ eliminates end correction e without needing to assume e = 0.3D.",
      ]}
      selfAssessment={[
        "Why is l₂ slightly greater than 3 × l₁ in a real resonance tube?",
        "How does room temperature affect the velocity of sound in air?",
      ]}
      vivaQuestions={[
        {
          id: "e16-q1",
          topic: "End Correction",
          question: "Why do we determine BOTH first resonance length l₁ and second resonance length l₂?",
          options: [
            "Subtracting (l₂ − l₁ = λ/2) cancels the unknown end correction e completely.",
            "Because λ = l₁ + l₂.",
            "To double the frequency of the tuning fork.",
            "To measure water density.",
          ],
          correctIndex: 0,
          modelAnswer: "Since l₁ + e = λ/4 and l₂ + e = 3λ/4, taking l₂ − l₁ = λ/2 eliminates end correction e cleanly.",
          explanation: "Therefore v = 2ν(l₂ − l₁) is independent of tube end correction.",
        },
        {
          id: "e16-q2",
          topic: "Ratio of Lengths",
          question: "In a resonance tube with non-zero end correction e, how does l₂ compare to 3l₁?",
          options: ["l₂ = 3l₁ + 2e (slightly greater than 3l₁)", "l₂ = l₁", "l₂ = 2l₁", "l₂ < 3l₁"],
          correctIndex: 0,
          modelAnswer: "l₂ = 3(l₁ + e) − e = 3l₁ + 2e, slightly larger than 3l₁.",
          explanation: "This lets you even calculate end correction directly: e = (l₂ − 3l₁)/2!",
        },
      ]}
      learningMode={learningMode}
      onChangeLearningMode={setLearningMode}
      guidedSteps={[
        {
          title: "Locate 1st Resonance (l₁)",
          instruction: "Lower the water level until the Acoustic Resonance Meter peaks near 100% and save l₁.",
          hint: `1st resonance for ${freqHz} Hz is around ${nodes.l1Cm} cm.`,
          isComplete: savedL1 !== null || rows.length >= 1,
        },
        {
          title: "Locate 2nd Resonance (l₂)",
          instruction: "Continue lowering the water level past 3×l₁ to find the second loud resonance peak and save l₂.",
          hint: `2nd resonance for ${freqHz} Hz is around ${nodes.l2Cm} cm.`,
          isComplete: (savedL1 !== null && savedL2 !== null) || rows.length >= 1,
        },
        {
          title: "Record All 3 Tuning Forks (384, 480, 512 Hz)",
          instruction: "Log resonance pairs across the 3 tuning forks to compute mean velocity of sound.",
          hint: `Recorded ${rows.length}/3 forks.`,
          isComplete: rows.length >= 3,
        },
      ]}
      guidedCompleted={guidedDone}
      onCompleteGuided={() => setGuidedDone(true)}
      independentChallenge={{
        prompt: `For ${freqHz} Hz at ${roomTempC} °C (l₁ = ${nodes.l1Cm} cm, l₂ = ${nodes.l2Cm} cm), compute Wavelength λ (cm) and Velocity of Sound v = 2ν(l₂ − l₁) (m/s).`,
        fields: [
          {
            key: "lam",
            label: "Wavelength λ = 2(l₂ − l₁)",
            unit: "cm",
            expected: nodes.lambdaCm,
            tolerance: 1.5,
            hint: `2 × (${nodes.l2Cm} − ${nodes.l1Cm}) = ${nodes.lambdaCm} cm.`,
          },
          {
            key: "v",
            label: "Velocity of Sound v",
            unit: "m/s",
            expected: nodes.vTrue,
            tolerance: 4.0,
            hint: `v = ν × λ_m = ${freqHz} × ${(nodes.lambdaCm / 100).toFixed(4)} = ${nodes.vTrue} m/s.`,
          },
        ],
      }}
      independentPassed={indDone}
      onIndependentPassed={() => {
        setIndDone(true);
        handleCommitPair();
      }}
      observationColumns={[
        { key: "nu", label: "Fork ν (Hz)", align: "right" },
        { key: "l1", label: "1st Res l₁ (cm)", align: "right" },
        { key: "l2", label: "2nd Res l₂ (cm)", align: "right" },
        { key: "diff", label: "l₂ − l₁ (cm)", align: "right" },
        { key: "v", label: "v = 2ν(l₂−l₁) (m/s)", align: "right" },
      ]}
      observationRows={obsRows}
      onDeleteRow={(id) => setRows((p) => p.filter((x) => x.id !== id))}
      onClearRows={() => setRows([])}
      calculations={
        meanV !== null
          ? [
              {
                title: `Mean Velocity of Sound in Air at ${roomTempC} °C`,
                formula: "v = 2 ν (l₂ − l₁)",
                substitution: `(${rows.map((r) => r.velocityMps.toFixed(1)).join(" + ")}) / ${rows.length}`,
                result: `v = ${meanV.toFixed(2)} m/s (Theoretical at ${roomTempC} °C = ${nodes.vTrue} m/s)`,
              },
            ]
          : []
      }
      results={[
        {
          label: "Measured Velocity of Sound (v)",
          value: meanV ? `${meanV.toFixed(2)} m/s` : "Pending",
          subtext: `Theoretical v(${roomTempC}°C) = ${nodes.vTrue} m/s`,
          tone: "emerald",
        },
        {
          label: "Acoustic Resonance Loudness",
          value: `${Math.round(loudness * 100)}%`,
          subtext: atFirstRes ? "1st Resonance Peak (l₁)!" : atSecondRes ? "2nd Resonance Peak (l₂)!" : `Air Column = ${airColumnCm.toFixed(1)} cm`,
          tone: "blue",
        },
      ]}
      renderVirtualLab={() => (
        <div className="space-y-4">
          <ThreeLabCanvas
            badgeText="3D Glass Resonance Tube Apparatus (E16)"
            statusPill={atFirstRes ? "LOUD 1st RESONANCE (l₁)!" : atSecondRes ? "LOUD 2nd RESONANCE (l₂)!" : `Air Column = ${airColumnCm.toFixed(1)} cm`}
            initialCamera={{ azimuth: 0.18, elevation: 0.12, distance: 9.0, lookAtY: 0.4 }}
            buildScene={(_scene, root) => {
              const glass = new THREE.MeshStandardMaterial({ color: 0xe0f2fe, transparent: true, opacity: 0.34, roughness: 0.08 });
              const waterMat = new THREE.MeshStandardMaterial({ color: 0x0ea5e9, transparent: true, opacity: 0.65 });
              const steel = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, metalness: 0.9, roughness: 0.2 });

              // Tall Resonance Tube (y = -2.2 to +2.6 => 4.8 units = 85 cm)
              const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 4.8, 28, 1, true), glass);
              tube.position.set(-0.4, 0.2, 0);
              root.add(tube);

              const waterCol = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 1.0, 24), waterMat);
              root.add(waterCol);

              // Movable Water Reservoir Bottle
              const resGroup = new THREE.Group();
              resGroup.position.set(1.3, 0, 0);
              root.add(resGroup);
              const resBottle = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 1.3, 24), glass);
              resGroup.add(resBottle);
              const resWater = new THREE.Mesh(new THREE.CylinderGeometry(0.48, 0.48, 0.85, 24), waterMat);
              resWater.position.y = -0.18;
              resGroup.add(resWater);

              // Vibrating Tuning Fork over open mouth (y = 2.85)
              const forkGroup = new THREE.Group();
              forkGroup.position.set(-0.4, 2.85, 0);
              root.add(forkGroup);
              const prong1 = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.65, 0.1), steel);
              prong1.position.x = -0.12;
              const prong2 = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.65, 0.1), steel);
              prong2.position.x = 0.12;
              forkGroup.add(prong1, prong2);

              // Sound Wave Glowing Ring at Mouth
              const waveMat = new THREE.MeshBasicMaterial({ color: 0x34d399, transparent: true, opacity: 0.2 });
              const waveRing = new THREE.Mesh(new THREE.TorusGeometry(0.38, 0.04, 10, 28), waveMat);
              waveRing.rotation.x = Math.PI / 2;
              waveRing.position.set(-0.4, 2.6, 0);
              root.add(waveRing);

              return (_dt, elapsed) => {
                const cur = liveRef.current;
                const airWorld = (cur.airColumnCm / 85) * 4.6;
                const waterTopY = 2.6 - airWorld;
                const waterH = Math.max(0.2, waterTopY - -2.2);
                waterCol.scale.y = waterH;
                waterCol.position.set(-0.4, -2.2 + waterH / 2, 0);
                resGroup.position.y = waterTopY;

                const vib = Math.sin(elapsed * 50) * 0.03 * (0.4 + cur.loudness);
                prong1.position.x = -0.12 - vib;
                prong2.position.x = 0.12 + vib;

                const ringScale = 1 + cur.loudness * 0.9 * Math.abs(Math.sin(elapsed * 8));
                waveRing.scale.set(ringScale, ringScale, 1);
                waveMat.opacity = cur.loudness * 0.85;
              };
            }}
          />

          <div className="bg-white rounded-2xl border border-slate-200 p-4 space-y-3">
            {/* Acoustic Loudness Bar */}
            <div className="p-3 rounded-xl bg-slate-900 text-white space-y-1.5">
              <div className="flex justify-between text-xs font-mono">
                <span className="flex items-center gap-1.5 text-sky-300 font-bold">
                  <Volume2 className="w-4 h-4" /> Acoustic Resonance Meter
                </span>
                <span className={loudness > 0.8 ? "text-emerald-400 font-black" : "text-slate-300"}>
                  {Math.round(loudness * 100)}% {loudness > 0.8 ? "— BOOMING RESONANCE!" : ""}
                </span>
              </div>
              <div className="h-3 rounded-full bg-slate-800 overflow-hidden">
                <div
                  className={`h-full transition-all ${loudness > 0.8 ? "bg-emerald-400" : "bg-sky-500"}`}
                  style={{ width: `${Math.round(loudness * 100)}%` }}
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-1.5">
                <span className="text-xs font-bold text-slate-700">Tuning Fork:</span>
                {E16_FORKS_HZ.map((f) => (
                  <button
                    key={f}
                    type="button"
                    onClick={() => {
                      setFreqHz(f);
                      setSavedL1(null);
                      setSavedL2(null);
                    }}
                    className={`px-2.5 py-1 rounded-lg text-xs font-mono font-bold cursor-pointer ${
                      freqHz === f ? "bg-blue-600 text-white" : "bg-slate-100 text-slate-700"
                    }`}
                  >
                    {f} Hz
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-2 text-xs font-bold text-slate-600">
                <span>Room Temp:</span>
                <select
                  value={roomTempC}
                  onChange={(e) => setRoomTempC(Number(e.target.value))}
                  className="px-2 py-1 rounded-lg border border-slate-200 bg-slate-50 font-mono"
                >
                  {[20, 25, 30, 35].map((t) => (
                    <option key={t} value={t}>
                      {t} °C
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex justify-between text-xs font-bold text-slate-700">
                <span>Lower Water Reservoir — Air Column Length (l):</span>
                <span className="font-mono text-indigo-700">
                  l = {airColumnCm.toFixed(1)} cm • Saved l₁={savedL1 ?? "—"} / l₂={savedL2 ?? "—"}
                </span>
              </div>
              <input
                type="range"
                min={5}
                max={82}
                step={0.2}
                value={airColumnCm}
                onChange={(e) => setAirColumnCm(parseFloat(e.target.value))}
                className="w-full accent-blue-600 cursor-pointer"
              />
              <div className="flex flex-wrap justify-end gap-2">
                {atFirstRes && (
                  <button
                    type="button"
                    onClick={() => setSavedL1(Number(airColumnCm.toFixed(2)))}
                    className="px-3 py-1.5 rounded-xl bg-blue-600 text-white text-xs font-black cursor-pointer"
                  >
                    Save 1st Resonance l₁ ({airColumnCm.toFixed(1)} cm)
                  </button>
                )}
                {atSecondRes && (
                  <button
                    type="button"
                    onClick={() => setSavedL2(Number(airColumnCm.toFixed(2)))}
                    className="px-3 py-1.5 rounded-xl bg-indigo-600 text-white text-xs font-black cursor-pointer"
                  >
                    Save 2nd Resonance l₂ ({airColumnCm.toFixed(1)} cm)
                  </button>
                )}
                {learningMode === "guided" && savedL1 !== null && savedL2 !== null && (
                  <button
                    type="button"
                    onClick={handleCommitPair}
                    className="px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black flex items-center gap-1 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" /> Record Fork Velocity Pair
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

export default Exp16ResonanceTube;
