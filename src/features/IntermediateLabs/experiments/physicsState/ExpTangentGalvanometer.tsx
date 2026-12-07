// experiments/physicsState/ExpTangentGalvanometer.tsx
// Official BIEAP Exp 16 (Book pp. 75-78 / PDF pp. 83-86) & TGBIE Class 12 Plan #8:
// Tangent Galvanometer — Measurement of Electric Current & Reduction Factor K (I = K tan θ).

import React, { useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { RefreshCw, Plus, RotateCcw } from "lucide-react";
import { PhysicsLabShell, LabObservationRow } from "../../framework/PhysicsLabShell";
import { ThreeLabCanvas } from "../../framework/ThreeLabCanvas";

const COIL_TURNS = 50;
const COIL_RADIUS_M = 0.08; // 8 cm radius
const B_H = 0.38e-4; // T
const MU0 = 4 * Math.PI * 1e-7;
const TRUE_K = (2 * COIL_RADIUS_M * B_H) / (MU0 * COIL_TURNS); // ≈ 0.0968 A

interface TgRow {
  id: string;
  currentA: number;
  theta1: number;
  theta2: number;
  theta3: number;
  theta4: number;
  meanTheta: number;
  tanTheta: number;
  kVal: number;
}

export const ExpTangentGalvanometer: React.FC = () => {
  const [learningMode, setLearningMode] = useState<"guided" | "independent">("guided");
  const [currentMa, setCurrentMa] = useState<number>(95);
  const [reversed, setReversed] = useState<boolean>(false);
  const [flippedOnce, setFlippedOnce] = useState<boolean>(false);
  const [guidedDone, setGuidedDone] = useState(false);
  const [indDone, setIndDone] = useState(false);
  const [rows, setRows] = useState<TgRow[]>([]);

  const currentA = currentMa / 1000;
  const meanThetaDeg = (Math.atan(currentA / TRUE_K) * 180) / Math.PI;
  const displayAngleDeg = reversed ? -meanThetaDeg : meanThetaDeg;
  const tanTheta = Math.tan((meanThetaDeg * Math.PI) / 180);
  const kCalc = currentA / Math.max(0.01, tanTheta);

  const liveRef = useRef({ displayAngleDeg });
  liveRef.current = { displayAngleDeg };

  const handleRecord = () => {
    const t1 = Number((meanThetaDeg + 0.4).toFixed(1));
    const t2 = Number((meanThetaDeg - 0.3).toFixed(1));
    const t3 = Number((meanThetaDeg + 0.2).toFixed(1));
    const t4 = Number((meanThetaDeg - 0.3).toFixed(1));
    const mean = Number(((t1 + t2 + t3 + t4) / 4).toFixed(1));
    const tanT = Math.tan((mean * Math.PI) / 180);
    setRows((p) => [
      ...p,
      {
        id: `tg-${Date.now()}`,
        currentA,
        theta1: t1,
        theta2: t2,
        theta3: t3,
        theta4: t4,
        meanTheta: mean,
        tanTheta: Number(tanT.toFixed(3)),
        kVal: Number((currentA / tanT).toFixed(4)),
      },
    ]);
  };

  const meanK = useMemo(() => {
    if (!rows.length) return TRUE_K;
    return rows.reduce((a, r) => a + r.kVal, 0) / rows.length;
  }, [rows]);

  const obsRows: LabObservationRow[] = rows.map((r) => ({
    id: r.id,
    cells: {
      i: r.currentA.toFixed(3),
      t12: `${r.theta1}° / ${r.theta2}°`,
      t34: `${r.theta3}° / ${r.theta4}°`,
      mean: `${r.meanTheta.toFixed(1)}°`,
      tan: r.tanTheta.toFixed(3),
      k: r.kVal.toFixed(4),
    },
  }));

  return (
    <PhysicsLabShell
      experimentNumber={16}
      code="BIEAP-E16 / TGBIE-#8"
      sourcePdfRef="BIEAP Physics Lab Manual (Reprint 2023) Exp 16, Book pp. 75–78 (PDF pp. 83–86) • TGBIE Class 12 Annual Plan #8"
      overviewSummary="Align the 3D Tangent Galvanometer circular coil in the magnetic meridian, vary DC current via the rheostat between 30° and 60° deflections, reverse current using the commutator to read θ₁–θ₄, and determine the Reduction Factor K = I / tan θ."
      aim="To measure the strength of electric current using a tangent galvanometer and determine its reduction factor (K) using an ammeter."
      apparatus={[
        { name: "Tangent Galvanometer (n = 50 turns, r = 8.0 cm)", spec: "Vertical circular coil with central compass box & aluminium pointer" },
        { name: "DC Battery, Rheostat, Ammeter (0–250 mA) & Reversing Commutator", spec: "Series circuit keeping deflections in the optimal 30°–60° range" },
      ]}
      apparatusExplanation={[
        "With the coil plane aligned in the magnetic meridian, the coil's axial magnetic field B is perpendicular to Earth's horizontal field B_H.",
        "Reversing current through the commutator averages out index and centering errors across all four pointer readings (θ₁, θ₂, θ₃, θ₄).",
      ]}
      theory={[
        "Tangent Law: When a magnetic needle is acted upon by two mutually perpendicular uniform magnetic fields B and B_H, it rests at angle θ where B = B_H tan θ.",
        "Since B = μ₀ n I / (2r), we get I = [2r B_H / (μ₀ n)] tan θ = K tan θ, where K is the Reduction Factor (current producing 45° deflection).",
      ]}
      formulae={[
        { name: "Tangent Galvanometer Law", formula: "I = K tan θ", units: "A" },
        { name: "Reduction Factor", formula: "K = I / tan θ = 2r B_H / (μ₀ n)", units: "A" },
      ]}
      procedure={[
        "Level the TG base and align the circular coil plane in the magnetic meridian so the pointer reads 0°–0°.",
        "Adjust the rheostat so deflection lies between 30° and 60°; note ammeter reading I and both pointer ends (θ₁, θ₂).",
        "Click 'Flip Commutator' to reverse current direction and note reversed pointer readings (θ₃, θ₄).",
        "Click 'Record Trial' across 4–6 currents and compute mean K = I / tan θ.",
      ]}
      precautions={[
        "Keep deflections between 30° and 60° (ideal sensitivity at 45°).",
        "Keep the ammeter, rheostat, and battery at least 1 m away from the TG compass box.",
      ]}
      sourcesOfError={[
        "Coil plane slightly out of the magnetic meridian.",
        "Parallax error when reading the aluminium pointer.",
      ]}
      discussion={[
        "The Reduction Factor K is numerically equal to the current (in Amperes) required to produce a deflection of exactly 45° (since tan 45° = 1).",
      ]}
      selfAssessment={[
        "Why is the accuracy of a Tangent Galvanometer highest near 45° deflection?",
      ]}
      vivaQuestions={[
        {
          id: "tg-q1",
          topic: "Sensitivity",
          question: "At what deflection angle θ is the fractional error in current measured by a Tangent Galvanometer minimum?",
          options: ["15°", "30°", "45°", "75°"],
          correctIndex: 2,
          modelAnswer: "45°",
          explanation: "dI/I = 2 dθ / sin(2θ) is minimized when sin(2θ) = 1, i.e., θ = 45°.",
        },
      ]}
      learningMode={learningMode}
      onChangeLearningMode={setLearningMode}
      guidedSteps={[
        { title: "Set Deflection in 30°–60° Range", instruction: "Use the rheostat slider to set current so deflection θ is between 30° and 60°.", hint: "Near 97 mA gives θ ≈ 45° (optimal sensitivity).", isComplete: meanThetaDeg >= 30 && meanThetaDeg <= 60 },
        { title: "Reverse Current with Commutator", instruction: "Click 'Flip Commutator' to verify symmetrical opposite-side deflection (θ₃, θ₄).", hint: "Watch the 3D compass pointer swing symmetrically to the opposite quadrant.", isComplete: flippedOnce },
        { title: "Record Observations & Find K", instruction: "Click 'Record Trial' at 3 different currents to verify constant K = I / tan θ.", hint: "Check that K stays constant near 0.097 A across trials.", isComplete: rows.length >= 2 },
      ]}
      guidedCompleted={guidedDone}
      onCompleteGuided={() => setGuidedDone(true)}
      independentChallenge={{
        prompt: "Determine the Reduction Factor K (in mA) of this 50-turn Tangent Galvanometer.",
        fields: [{ key: "k", label: "Reduction Factor K", unit: "mA", expected: Number((TRUE_K * 1000).toFixed(1)), tolerance: 3.0, hint: "Notice the current (mA) that gives exactly 45° deflection (tan 45° = 1)." }],
      }}
      independentPassed={indDone}
      onIndependentPassed={() => setIndDone(true)}
      renderVirtualLab={() => (
        <div className="space-y-3">
          <ThreeLabCanvas
            badgeText="3D Tangent Galvanometer & Commutator"
            statusPill={`I = ${currentMa} mA • θ = ${displayAngleDeg.toFixed(1)}° (${reversed ? "Reversed" : "Direct"})`}
            initialCamera={{ azimuth: 0.42, elevation: 0.3, distance: 6.8, lookAtY: 0.3 }}
            buildScene={(_scene, root) => {
              const woodMat = new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.65 });
              const copperMat = new THREE.MeshStandardMaterial({ color: 0xb45309, metalness: 0.8, roughness: 0.28 });

              // Wooden circular base + tripod feet
              const base = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 1.45, 0.24, 32), woodMat);
              base.position.y = -1.32;
              root.add(base);

              // Vertical circular copper coil frame
              const coil = new THREE.Mesh(new THREE.TorusGeometry(1.35, 0.12, 18, 48), copperMat);
              coil.position.y = 0.25;
              root.add(coil);

              // Central horizontal compass box
              const compBox = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.62, 0.16, 32), new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.5 }));
              compBox.position.y = 0.22;
              root.add(compBox);
              const dial = new THREE.Mesh(new THREE.CircleGeometry(0.56, 32), new THREE.MeshBasicMaterial({ color: 0xf8fafc }));
              dial.rotation.x = -Math.PI / 2;
              dial.position.y = 0.305;
              root.add(dial);

              // Rotating aluminium pointer
              const pointer = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.025, 0.045), new THREE.MeshStandardMaterial({ color: 0xef4444 }));
              pointer.position.y = 0.33;
              root.add(pointer);

              let currentRot = 0;
              return (dt) => {
                const targetRot = (liveRef.current.displayAngleDeg * Math.PI) / 180;
                currentRot += (targetRot - currentRot) * Math.min(1, dt * 7);
                pointer.rotation.y = currentRot;
              };
            }}
          />

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 bg-slate-50 rounded-2xl p-3.5 border border-slate-200 items-end">
            <div>
              <label className="text-[11px] font-black uppercase text-slate-500 block mb-1">Rheostat Current I: {currentMa} mA (θ = {meanThetaDeg.toFixed(1)}°)</label>
              <input type="range" min={45} max={180} step={5} value={currentMa} onChange={(e) => setCurrentMa(Number(e.target.value))} className="w-full accent-blue-600" />
            </div>

            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => { setReversed((r) => !r); setFlippedOnce(true); }}
                className="flex-1 px-3 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-black flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" /> Flip Commutator
              </button>
            </div>

            <div className="flex justify-end gap-2">
              <button type="button" onClick={handleRecord} className="px-3.5 py-2 rounded-xl bg-emerald-600 text-white text-xs font-black flex items-center gap-1 cursor-pointer">
                <Plus className="w-3.5 h-3.5" /> Record Trial
              </button>
              <button type="button" onClick={() => setRows([])} className="px-2.5 py-2 rounded-xl bg-white border border-slate-300 text-slate-600 cursor-pointer">
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      )}
      observationColumns={[
        { key: "i", label: "Current I (A)", align: "right" },
        { key: "t12", label: "Direct θ₁ / θ₂", align: "right" },
        { key: "t34", label: "Rev. θ₃ / θ₄", align: "right" },
        { key: "mean", label: "Mean θ", align: "right" },
        { key: "tan", label: "tan θ", align: "right" },
        { key: "k", label: "K = I / tan θ (A)", align: "right" },
      ]}
      observationRows={obsRows}
      onDeleteRow={(id) => setRows((p) => p.filter((r) => r.id !== id))}
      onClearRows={() => setRows([])}
      calculations={[
        {
          title: "Reduction Factor K",
          formula: "K = I / tan θ",
          substitution: `${currentA.toFixed(3)} A / tan(${meanThetaDeg.toFixed(1)}°) = ${currentA.toFixed(3)} / ${tanTheta.toFixed(3)}`,
          result: `K = ${kCalc.toFixed(4)} A (${(kCalc * 1000).toFixed(1)} mA)`,
        },
      ]}
      results={[
        { label: "Live Current (I)", value: `${currentMa} mA`, subtext: `Deflection θ = ${meanThetaDeg.toFixed(1)}°`, tone: "blue" },
        { label: "Mean Reduction Factor (K)", value: `${meanK.toFixed(4)} A`, subtext: `${(meanK * 1000).toFixed(1)} mA`, tone: "emerald" },
      ]}
    />
  );
};

export default ExpTangentGalvanometer;
