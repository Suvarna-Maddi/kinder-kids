// experiments/physicsState/ExpArchimedesRD.tsx
// Official TGBIE Class 11 Physics Practical-8 (2026-27):
// Archimedes Principle — Relative Density of a Stone (Book pp. 21-22 / PDF pp. 28-29).

import React, { useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { ArrowDownToLine, ArrowUpFromLine, Plus, RotateCcw } from "lucide-react";
import { PhysicsLabShell, LabObservationRow } from "../../framework/PhysicsLabShell";
import { ThreeLabCanvas } from "../../framework/ThreeLabCanvas";

interface StoneSample {
  id: string;
  name: string;
  massG: number; // W1 in gf
  trueRd: number;
  color: string;
}

const STONES: StoneSample[] = [
  { id: "granite", name: "Granite Stone", massG: 162.0, trueRd: 2.7, color: "#64748b" },
  { id: "basalt", name: "Deccan Basalt", massG: 174.0, trueRd: 2.9, color: "#334155" },
  { id: "quartz", name: "Quartzite Pebble", massG: 132.5, trueRd: 2.65, color: "#d6d3d1" },
  { id: "limestone", name: "Limestone Block", massG: 120.0, trueRd: 2.4, color: "#a8a29e" },
];

interface ArchRow {
  id: string;
  stone: string;
  w1: number;
  w2: number;
  loss: number;
  rd: number;
}

export const ExpArchimedesRD: React.FC = () => {
  const [learningMode, setLearningMode] = useState<"guided" | "independent">("guided");
  const [stoneId, setStoneId] = useState<string>("granite");
  const [immersed, setImmersed] = useState<boolean>(false);
  const [measuredAir, setMeasuredAir] = useState<boolean>(false);
  const [measuredWater, setMeasuredWater] = useState<boolean>(false);
  const [guidedDone, setGuidedDone] = useState<boolean>(false);
  const [indDone, setIndDone] = useState<boolean>(false);
  const [rows, setRows] = useState<ArchRow[]>([]);

  const stone = STONES.find((s) => s.id === stoneId) ?? STONES[0];
  const w1 = stone.massG;
  const loss = Number((w1 / stone.trueRd).toFixed(2));
  const w2 = Number((w1 - loss).toFixed(2));
  const liveWeight = immersed ? w2 : w1;
  const rdCalc = Number((w1 / (w1 - w2)).toFixed(2));

  const liveRef = useRef({ immersed, liveWeight, stoneColor: stone.color });
  liveRef.current = { immersed, liveWeight, stoneColor: stone.color };

  const handleRecord = () => {
    setRows((prev) => [
      ...prev,
      { id: `arch-${Date.now()}`, stone: stone.name, w1, w2, loss: Number((w1 - w2).toFixed(2)), rd: rdCalc },
    ]);
  };

  const meanRd = useMemo(() => {
    if (!rows.length) return rdCalc;
    return Number((rows.reduce((acc, r) => acc + r.rd, 0) / rows.length).toFixed(3));
  }, [rows, rdCalc]);

  const obsRows: LabObservationRow[] = rows.map((r) => ({
    id: r.id,
    cells: {
      stone: r.stone,
      w1: r.w1.toFixed(1),
      w2: r.w2.toFixed(1),
      loss: r.loss.toFixed(1),
      rd: r.rd.toFixed(2),
    },
  }));

  return (
    <PhysicsLabShell
      experimentNumber={8}
      code="TGBIE-P8"
      sourcePdfRef="TGBIE First Year Physics Lab Manual (2026–27) • First_Year_Intermediate_Physics_Lab_Manual.pdf, Book pp. 21–22 (PDF pp. 28–29)"
      overviewSummary="Suspend an irregular stone from a precision 3D spring balance on a retort stand, measure its weight in air (W₁), lower it completely into a beaker of water without touching the walls to measure apparent weight (W₂), and compute Relative Density = W₁ / (W₁ − W₂)."
      aim="To find the relative density of a stone using Archimedes principle."
      apparatus={[
        { name: "Spring Balance (0–500 gf)", spec: "Least count 2 gf, suspended vertically from retort stand clamp" },
        { name: "Irregular Stone & Fine Cotton Thread", spec: "Granite, Deccan Basalt, Quartzite & Limestone samples" },
        { name: "Borosil Beaker with Distilled Water", spec: "250 mL beaker allowing full submersion without wall contact" },
        { name: "Retort Stand with Bosshead", spec: "Height-adjustable arm to lower stone gently into water" },
      ]}
      apparatusExplanation={[
        "The spring balance extends linearly with tension (Hooke's law), directly indicating weight in grams-force (gf).",
        "When lowered into water, upward buoyant thrust equals the weight of displaced water, reducing the spring reading from W₁ to W₂.",
      ]}
      theory={[
        "Archimedes' Principle: When a body is wholly or partially immersed in a fluid, it experiences an upward buoyant force (upthrust) equal to the weight of the fluid displaced by it.",
        "Apparent loss of weight in water = W₁ − W₂ = Weight of equal volume of water. Therefore, Relative Density (RD) = Weight of stone in air / Weight of displaced water = W₁ / (W₁ − W₂).",
      ]}
      formulae={[
        { name: "Apparent Loss in Weight (Upthrust)", formula: "F_B = W₁ − W₂", units: "gf" },
        { name: "Relative Density of Solid", formula: "RD = W₁ / (W₁ − W₂)", units: "dimensionless" },
      ]}
      procedure={[
        "Check zero error of the spring balance and suspend it vertically from the retort stand.",
        "Tie the dry stone securely with thin cotton thread, hang it in air, and note weight W₁.",
        "Place a beaker filled two-thirds with water below the stone and lower the stand clamp until the stone is completely submerged without touching the walls or base.",
        "Note the reduced apparent weight W₂, compute loss (W₁ − W₂), and calculate RD = W₁ / (W₁ − W₂).",
      ]}
      precautions={[
        "The stone must be completely submerged in water without touching the sides or bottom of the beaker.",
        "Dislodge any air bubbles clinging to the stone before reading W₂.",
        "Read the spring balance pointer at eye level to eliminate parallax error.",
      ]}
      sourcesOfError={[
        "Trapped air bubbles increase displaced volume and lower W₂.",
        "Zero error or internal friction in the spring balance.",
      ]}
      discussion={[
        "Notice that water level rises in the beaker upon submersion by a volume equal to the volume of the irregular stone.",
        "Denser rocks like Deccan Basalt (RD ≈ 2.90) lose a smaller fraction of their weight in water than lighter Limestone (RD ≈ 2.40).",
      ]}
      selfAssessment={[
        "Why does the apparent weight of the stone decrease when dipped in water?",
        "What happens to the reading W₂ if the stone rests on the bottom of the beaker?",
      ]}
      vivaQuestions={[
        {
          id: "arch-q1",
          topic: "Principle",
          question: "In Archimedes' principle, the apparent loss of weight of a submerged stone equals:",
          options: ["Weight of the beaker", "Weight of water displaced by the stone", "Mass of the spring balance", "Twice the weight in air"],
          correctIndex: 1,
          modelAnswer: "Weight of water displaced by the stone.",
          explanation: "Upthrust equals the weight of fluid displaced: F_B = W₁ − W₂.",
        },
        {
          id: "arch-q2",
          topic: "Calculation",
          question: "A stone weighs 150 gf in air and 100 gf completely submerged in water. What is its Relative Density?",
          options: ["1.5", "2.0", "3.0", "0.67"],
          correctIndex: 2,
          modelAnswer: "3.0",
          explanation: "RD = W₁ / (W₁ − W₂) = 150 / (150 − 100) = 150 / 50 = 3.0.",
        },
      ]}
      learningMode={learningMode}
      onChangeLearningMode={setLearningMode}
      guidedSteps={[
        {
          title: "Measure Weight in Air (W₁)",
          instruction: "Keep the stone suspended in air and click 'Note W₁ (Air)' to record its weight.",
          hint: "Ensure the stone is lifted above the beaker so the spring balance reads full weight W₁.",
          isComplete: measuredAir,
        },
        {
          title: "Immerse Stone Completely in Water",
          instruction: "Click 'Immerse in Water' to lower the stone completely into the beaker without touching the bottom.",
          hint: "Watch the spring balance pointer rise as buoyant upthrust reduces tension to W₂.",
          isComplete: measuredWater,
        },
        {
          title: "Record Trial & Calculate RD",
          instruction: "Click 'Record Reading' to log W₁, W₂, upthrust, and Relative Density in the observation table.",
          hint: "Repeat with a second rock sample to compare relative densities.",
          isComplete: rows.length >= 1,
        },
      ]}
      guidedCompleted={guidedDone}
      onCompleteGuided={() => setGuidedDone(true)}
      independentChallenge={{
        prompt: `Measure W₁ and W₂ for ${stone.name} and compute its Relative Density (RD = W₁ / (W₁ − W₂)).`,
        fields: [
          { key: "rd", label: "Relative Density (RD)", unit: "", expected: stone.trueRd, tolerance: 0.08, hint: `Compute ${w1.toFixed(1)} / (${w1.toFixed(1)} − ${w2.toFixed(1)}).` },
        ],
      }}
      independentPassed={indDone}
      onIndependentPassed={() => setIndDone(true)}
      renderVirtualLab={() => (
        <div className="space-y-3">
          <ThreeLabCanvas
            badgeText="3D Archimedes Upthrust Bench"
            statusPill={`${immersed ? "Submerged (Water)" : "Suspended (Air)"} • ${liveWeight.toFixed(1)} gf`}
            initialCamera={{ azimuth: 0.32, elevation: 0.2, distance: 7.4, lookAtY: 0.8 }}
            buildScene={(_scene, root) => {
              const metalMat = new THREE.MeshStandardMaterial({ color: 0x64748b, metalness: 0.78, roughness: 0.25 });
              const brassMat = new THREE.MeshStandardMaterial({ color: 0xd97706, metalness: 0.75, roughness: 0.3 });

              // Retort stand base & vertical rod
              const base = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.14, 1.8), metalMat);
              base.position.set(-0.7, -1.43, 0);
              root.add(base);
              const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 4.6, 20), metalMat);
              rod.position.set(-1.5, 0.9, 0);
              root.add(rod);

              // Movable clamp arm + spring balance + stone group
              const rig = new THREE.Group();
              const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 1.8, 16), metalMat);
              arm.rotation.z = Math.PI / 2;
              arm.position.set(-0.6, 2.75, 0);
              rig.add(arm);

              const body = new THREE.Mesh(new THREE.BoxGeometry(0.42, 1.4, 0.22), brassMat);
              body.position.set(0.25, 1.9, 0);
              rig.add(body);

              const scaleFace = new THREE.Mesh(
                new THREE.PlaneGeometry(0.32, 1.18),
                new THREE.MeshBasicMaterial({ color: 0xf8fafc })
              );
              scaleFace.position.set(0.25, 1.9, 0.115);
              rig.add(scaleFace);

              const pointer = new THREE.Mesh(
                new THREE.BoxGeometry(0.26, 0.05, 0.04),
                new THREE.MeshStandardMaterial({ color: 0xef4444 })
              );
              pointer.position.set(0.25, 1.9, 0.13);
              rig.add(pointer);

              const thread = new THREE.Mesh(
                new THREE.CylinderGeometry(0.012, 0.012, 1.1, 8),
                new THREE.MeshBasicMaterial({ color: 0xe2e8f0 })
              );
              thread.position.set(0.25, 0.65, 0);
              rig.add(thread);

              const stoneMat = new THREE.MeshStandardMaterial({ color: stone.color, roughness: 0.85, metalness: 0.08 });
              const stoneMesh = new THREE.Mesh(new THREE.DodecahedronGeometry(0.36, 1), stoneMat);
              stoneMesh.position.set(0.25, 0.05, 0);
              rig.add(stoneMesh);
              root.add(rig);

              // Glass beaker & water
              const beakerGlass = new THREE.Mesh(
                new THREE.CylinderGeometry(0.92, 0.88, 1.75, 32, 1, true),
                new THREE.MeshPhysicalMaterial({ color: 0xe0f2fe, transparent: true, opacity: 0.35, roughness: 0.1, side: THREE.DoubleSide })
              );
              beakerGlass.position.set(0.25, -0.5, 0);
              root.add(beakerGlass);

              const waterMat = new THREE.MeshPhysicalMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.55, roughness: 0.1 });
              const water = new THREE.Mesh(new THREE.CylinderGeometry(0.86, 0.84, 1.15, 32), waterMat);
              water.position.set(0.25, -0.78, 0);
              root.add(water);

              let currentRigY = 0.7;
              return (dt) => {
                const targetY = liveRef.current.immersed ? -0.65 : 0.7;
                currentRigY += (targetY - currentRigY) * Math.min(1, dt * 6);
                rig.position.y = currentRigY;
                water.scale.y = liveRef.current.immersed ? 1.13 : 1.0;
                water.position.y = liveRef.current.immersed ? -0.71 : -0.78;
                // Pointer moves lower for heavier tension
                const frac = Math.min(1, liveRef.current.liveWeight / 250);
                pointer.position.y = 2.38 - frac * 0.92;
                stoneMat.color.set(liveRef.current.stoneColor);
              };
            }}
          />

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 bg-slate-50 rounded-2xl p-3.5 border border-slate-200">
            <div>
              <label className="text-[11px] font-black uppercase text-slate-500 block mb-1">Select Stone Sample</label>
              <select
                value={stoneId}
                onChange={(e) => {
                  setStoneId(e.target.value);
                  setImmersed(false);
                }}
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-bold text-slate-800"
              >
                {STONES.map((s) => (
                  <option key={s.id} value={s.id}>{s.name} ({s.massG.toFixed(0)} gf)</option>
                ))}
              </select>
            </div>

            <div className="flex flex-wrap items-end gap-2">
              <button
                type="button"
                onClick={() => { setImmersed(false); setMeasuredAir(true); }}
                className={`px-3 py-2 rounded-xl text-xs font-black flex items-center gap-1.5 cursor-pointer ${!immersed ? "bg-blue-600 text-white" : "bg-white border border-slate-300 text-slate-700"}`}
              >
                <ArrowUpFromLine className="w-3.5 h-3.5" /> Lift in Air (W₁)
              </button>
              <button
                type="button"
                onClick={() => { setImmersed(true); setMeasuredWater(true); }}
                className={`px-3 py-2 rounded-xl text-xs font-black flex items-center gap-1.5 cursor-pointer ${immersed ? "bg-cyan-600 text-white" : "bg-white border border-slate-300 text-slate-700"}`}
              >
                <ArrowDownToLine className="w-3.5 h-3.5" /> Immerse in Water (W₂)
              </button>
            </div>

            <div className="flex items-end justify-end gap-2">
              <button
                type="button"
                onClick={handleRecord}
                className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black flex items-center gap-1.5 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" /> Record Reading
              </button>
              <button
                type="button"
                onClick={() => { setImmersed(false); setRows([]); }}
                className="px-2.5 py-2 rounded-xl bg-white border border-slate-300 text-slate-600 text-xs font-bold cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      )}
      observationColumns={[
        { key: "stone", label: "Stone Sample" },
        { key: "w1", label: "Weight in Air W₁ (gf)", align: "right" },
        { key: "w2", label: "Weight in Water W₂ (gf)", align: "right" },
        { key: "loss", label: "Upthrust W₁ − W₂ (gf)", align: "right" },
        { key: "rd", label: "Relative Density (RD)", align: "right" },
      ]}
      observationRows={obsRows}
      onDeleteRow={(id) => setRows((p) => p.filter((r) => r.id !== id))}
      onClearRows={() => setRows([])}
      minTrialsRecommended={2}
      calculations={[
        {
          title: "Relative Density by Archimedes Principle",
          formula: "RD = W₁ / (W₁ − W₂)",
          substitution: `${w1.toFixed(1)} / (${w1.toFixed(1)} − ${w2.toFixed(1)}) = ${w1.toFixed(1)} / ${(w1 - w2).toFixed(1)}`,
          result: `RD = ${rdCalc.toFixed(2)}`,
        },
      ]}
      results={[
        { label: "Weight in Air (W₁)", value: `${w1.toFixed(1)} gf`, tone: "blue" },
        { label: "Apparent Weight in Water (W₂)", value: `${w2.toFixed(1)} gf`, subtext: `Upthrust = ${(w1 - w2).toFixed(1)} gf`, tone: "indigo" },
        { label: "Mean Relative Density", value: `${meanRd.toFixed(2)}`, subtext: "Dimensionless", tone: "emerald" },
      ]}
    />
  );
};

export default ExpArchimedesRD;
