// experiments/physics11/Exp04BeamBalance.tsx
// Experiment 4 (E4): Determination of Mass of Two Different Objects Using a Beam Balance
// (NCERT kelm102.pdf, pp. 26-32).

import React, { useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { Plus, RotateCcw, Lock, Unlock } from "lucide-react";
import { PhysicsLabShell, LabObservationRow } from "../../framework/PhysicsLabShell";
import { ThreeLabCanvas } from "../../framework/ThreeLabCanvas";
import {
  E4_OBJECTS,
  E4_WEIGHT_BOX_G,
  computeBeamBalanceState,
} from "./engines/batch1Engines";

interface E4Row {
  id: string;
  objectName: string;
  weightsUsed: string;
  massG: number;
  restingPoint: number;
}

export const Exp04BeamBalance: React.FC = () => {
  const [learningMode, setLearningMode] = useState<"guided" | "independent">("guided");
  const [objectId, setObjectId] = useState<"brass_cyl" | "wooden_cube">("brass_cyl");
  const [placedWeights, setPlacedWeights] = useState<number[]>([]);
  const [isArrested, setIsArrested] = useState(true);
  const [guidedDone, setGuidedDone] = useState(false);
  const [indDone, setIndDone] = useState(false);
  const [rows, setRows] = useState<E4Row[]>([]);

  const obj = E4_OBJECTS.find((o) => o.id === objectId) ?? E4_OBJECTS[0];
  const stdMass = Number(placedWeights.reduce((a, b) => a + b, 0).toFixed(2));
  const state = useMemo(
    () => computeBeamBalanceState(obj.trueMassG, stdMass, isArrested),
    [obj.trueMassG, stdMass, isArrested]
  );

  const liveRef = useRef({ tilt: state.tiltAngleRad, isArrested, objColor: obj.color, stdMass });
  liveRef.current = { tilt: state.tiltAngleRad, isArrested, objColor: obj.color, stdMass };

  const addWeight = (w: number) => {
    setIsArrested(true);
    setPlacedWeights((prev) => [...prev, w]);
  };
  const removeLastWeight = () => {
    setIsArrested(true);
    setPlacedWeights((prev) => prev.slice(0, -1));
  };

  const handleRecord = () => {
    setRows((prev) => [
      ...prev,
      {
        id: `e4-${Date.now()}`,
        objectName: obj.name.split(": ")[1] || obj.name,
        weightsUsed: placedWeights.map((w) => (w >= 1 ? `${w}g` : `${Math.round(w * 1000)}mg`)).join(" + ") || "0g",
        massG: stdMass,
        restingPoint: state.restingPointDiv,
      },
    ]);
  };

  const obj1Rows = rows.filter((r) => r.objectName.includes("Brass"));
  const obj2Rows = rows.filter((r) => r.objectName.includes("Wooden"));
  const mean1 = obj1Rows.length ? obj1Rows.reduce((a, b) => a + b.massG, 0) / obj1Rows.length : null;
  const mean2 = obj2Rows.length ? obj2Rows.reduce((a, b) => a + b.massG, 0) / obj2Rows.length : null;

  const obsRows: LabObservationRow[] = rows.map((r) => ({
    id: r.id,
    cells: {
      obj: r.objectName,
      wts: r.weightsUsed,
      mass: r.massG.toFixed(2),
      rp: r.restingPoint.toFixed(1),
    },
  }));

  return (
    <PhysicsLabShell
      experimentNumber={4}
      code="E4"
      sourcePdfRef="NCERT Class 11 Physics Lab Manual (2025–26) • kelm102.pdf, pp. 26–32 (Manual pp. 48–54)"
      overviewSummary="Determine the exact gravitational mass of two unknown laboratory objects using a physical analytical beam balance, standard fractional weight box, arrestment knob, and pointer scale resting-point method."
      aim="To determine mass of two different objects using a beam balance."
      apparatus={[
        { name: "Physical Beam Balance", spec: "Equal-arm analytical brass beam with central knife-edge fulcrum, arrestment knob & 0–20 ivory pointer scale" },
        { name: "Standard Weight Box", spec: "Brass gram weights (50g–1g) and fractional mg weights (500mg, 200mg, 100mg) handled with forceps" },
        { name: "Two Unknown Objects", spec: "Machined Brass Cylinder and Teak Wooden Block" },
      ]}
      apparatusExplanation={[
        "The equal-arm beam rests on an agate knife-edge fulcrum when the arrestment knob is released.",
        "Always arrest the beam before adding or removing any weight so the delicate knife-edge is not damaged.",
      ]}
      theory={[
        "A physical beam balance works on the Principle of Moments: when the beam is horizontal with equal arms (l₁ = l₂), clockwise moment equals anticlockwise moment, so m_object · g · l₁ = m_standard · g · l₂ ⇒ m_object = m_standard.",
        "Rather than waiting for the pointer to stop completely, equal oscillations on both sides of the zero mark (10.0) confirm equilibrium: Resting Point = (Left Turning Point + Right Turning Point) / 2.",
      ]}
      formulae={[
        { name: "Principle of Moments", formula: "m_object × g × l = m_standard × g × l  ⇒  m_object = m_standard", units: "g (or kg)" },
        { name: "Resting Point (RP)", formula: "RP = (Left Turning Point + Right Turning Point) / 2", units: "scale div (Zero = 10.0)" },
      ]}
      procedure={[
        "Check that the empty pans oscillate symmetrically about the zero mark (10.0) on the ivory pointer scale.",
        "Arrest the beam using the arrestment knob and place Object 1 gently on the left pan.",
        "Add standard weights (starting from larger denominations down to 100 mg) onto the right pan while arrested.",
        "Release the arrestment knob gently and observe the pointer oscillation on the ivory scale.",
        "Fine-tune fractional weights until the Resting Point matches 10.0 (±0.5 div), record the total mass, and repeat for Object 2.",
      ]}
      precautions={[
        "Always arrest the beam before placing or removing the body or standard weights.",
        "Use forceps to handle fractional weights; never touch standard weights with bare fingers.",
        "Close the glass cabinet doors in a real laboratory to prevent air-current disturbance.",
      ]}
      sourcesOfError={[
        "Unequal arm lengths or worn knife-edge friction.",
        "Air currents or uncalibrated zero resting point.",
      ]}
      discussion={[
        "A beam balance measures gravitational mass directly and gives the same reading on the Moon or Earth, unlike a spring balance which measures local weight (mg).",
      ]}
      selfAssessment={[
        "Why must the beam be arrested every time weights are added or removed?",
        "Does a physical beam balance measure mass or weight? Explain.",
      ]}
      vivaQuestions={[
        {
          id: "e4-q1",
          topic: "Principle",
          question: "On what physical principle does an equal-arm physical beam balance operate?",
          options: ["Principle of Moments", "Pascal's Law", "Archimedes' Principle", "Hooke's Law"],
          correctIndex: 0,
          modelAnswer: "Principle of Moments: at horizontal equilibrium with equal beam arms, m_left·g·l = m_right·g·l, so m_left = m_right.",
          explanation: "Gravity g cancels on both sides, making the balance measure true mass.",
        },
        {
          id: "e4-q2",
          topic: "Arrestment",
          question: "Why should the beam always be arrested before adding or removing weights from the pans?",
          options: [
            "To prevent chipping or dulling the delicate central agate knife-edge fulcrum.",
            "To increase the mass of the pan.",
            "To calibrate the stopwatch.",
            "To make the pointer swing faster.",
          ],
          correctIndex: 0,
          modelAnswer: "Sudden jolts while the knife-edge is engaged damage the sharp agate fulcrum and ruin balance sensitivity.",
          explanation: "Arresting lifts the beam off the knife-edge safely.",
        },
        {
          id: "e4-q3",
          topic: "Mass vs Weight",
          question: "If you take a beam balance and standard weights to the Moon, how does the measured mass of a brass cylinder change?",
          options: ["It remains completely unchanged.", "It becomes 1/6th.", "It becomes 6 times larger.", "It becomes zero."],
          correctIndex: 0,
          modelAnswer: "Unchanged — g reduces by 1/6 on both pans equally, so the same standard weights balance the object.",
          explanation: "Equal-arm balances compare masses directly, independent of local g.",
        },
      ]}
      learningMode={learningMode}
      onChangeLearningMode={setLearningMode}
      guidedSteps={[
        {
          title: "Place Object 1 on Left Pan",
          instruction: "Keep the beam arrested and add standard weights onto the right pan until close to balance.",
          hint: "Click weights from the Weight Box (start with 20g, 20g, 2g, 1g, 500mg, 100mg).",
          isComplete: stdMass > 0,
        },
        {
          title: "Release Arrestment Knob & Check Pointer",
          instruction: "Click 'Release Beam' to observe the ivory pointer scale and verify Resting Point ≈ 10.0.",
          hint: "Release the beam and fine-tune weights until Balanced!",
          isComplete: state.isBalanced,
        },
        {
          title: "Record Mass of Both Objects",
          instruction: "Record the balanced mass of Object 1 (Brass Cylinder), then switch to Object 2 (Wooden Block) and record it too.",
          hint: `Recorded ${rows.length} measurement(s). Aim for both objects.`,
          isComplete: obj1Rows.length >= 1 && obj2Rows.length >= 1,
        },
      ]}
      guidedCompleted={guidedDone}
      onCompleteGuided={() => setGuidedDone(true)}
      independentChallenge={{
        prompt: "Balance the currently selected object using standard weights and enter its measured mass (g).",
        fields: [
          {
            key: "mass",
            label: "Measured Mass of Object",
            unit: "g",
            expected: obj.trueMassG,
            tolerance: 0.15,
            hint: `Balance the pointer at 10.0 on the ivory scale; sum the weights on the right pan (${obj.trueMassG.toFixed(1)} g).`,
          },
        ],
      }}
      independentPassed={indDone}
      onIndependentPassed={() => {
        setIndDone(true);
        handleRecord();
      }}
      observationColumns={[
        { key: "obj", label: "Object" },
        { key: "wts", label: "Standard Weights on Right Pan" },
        { key: "mass", label: "Total Mass (g)", align: "right" },
        { key: "rp", label: "Resting Point (div)", align: "right" },
      ]}
      observationRows={obsRows}
      onDeleteRow={(id) => setRows((p) => p.filter((x) => x.id !== id))}
      onClearRows={() => setRows([])}
      minTrialsRecommended={2}
      calculations={[
        ...(mean1 !== null
          ? [
              {
                title: "Object 1 (Brass Cylinder) Mass",
                formula: "m₁ = Σ(Standard Weights) = Mean across trials",
                substitution: `${obj1Rows.map((r) => r.massG.toFixed(2)).join(" + ")} / ${obj1Rows.length}`,
                result: `${mean1.toFixed(2)} g = ${(mean1 / 1000).toFixed(5)} kg`,
              },
            ]
          : []),
        ...(mean2 !== null
          ? [
              {
                title: "Object 2 (Wooden Block) Mass",
                formula: "m₂ = Σ(Standard Weights) = Mean across trials",
                substitution: `${obj2Rows.map((r) => r.massG.toFixed(2)).join(" + ")} / ${obj2Rows.length}`,
                result: `${mean2.toFixed(2)} g = ${(mean2 / 1000).toFixed(5)} kg`,
              },
            ]
          : []),
      ]}
      results={[
        {
          label: "Object 1: Brass Cylinder",
          value: mean1 !== null ? `${mean1.toFixed(2)} g` : "Pending",
          subtext: mean1 !== null ? `${(mean1 / 1000).toFixed(4)} kg` : "Balance Object 1",
          tone: "blue",
        },
        {
          label: "Object 2: Wooden Block",
          value: mean2 !== null ? `${mean2.toFixed(2)} g` : "Pending",
          subtext: mean2 !== null ? `${(mean2 / 1000).toFixed(4)} kg` : "Balance Object 2",
          tone: "emerald",
        },
      ]}
      renderVirtualLab={() => (
        <div className="space-y-4">
          <ThreeLabCanvas
            badgeText="3D Analytical Beam Balance (E4)"
            statusPill={state.isBalanced ? "Balanced (RP = 10.0)!" : isArrested ? "Beam Arrested (Safe to Load)" : "Oscillating"}
            initialCamera={{ azimuth: 0.12, elevation: 0.16, distance: 8.8, lookAtY: 0.4 }}
            buildScene={(_scene, root) => {
              const wood = new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.65 });
              const brass = new THREE.MeshStandardMaterial({ color: 0xd4a843, metalness: 0.85, roughness: 0.22 });
              const steel = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, metalness: 0.85, roughness: 0.25 });

              // Wooden Baseboard & Central Pillar
              const base = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.35, 2.2), wood);
              base.position.y = -2.2;
              root.add(base);

              const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.24, 3.6, 20), brass);
              pillar.position.y = -0.35;
              root.add(pillar);

              // Ivory Pointer Scale at Bottom of Pillar
              const ivoryScale = new THREE.Mesh(
                new THREE.BoxGeometry(1.5, 0.35, 0.08),
                new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.3 })
              );
              ivoryScale.position.set(0, -1.75, 0.22);
              root.add(ivoryScale);

              // Tilting Beam Group (Pivots at y = 1.45)
              const beamPivot = new THREE.Group();
              beamPivot.position.y = 1.45;
              root.add(beamPivot);

              const beamBar = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.16, 0.16), brass);
              beamPivot.add(beamBar);

              // Central Pointer Needle pointing down to Ivory Scale
              const pointer = new THREE.Mesh(new THREE.ConeGeometry(0.04, 3.1, 12), steel);
              pointer.rotation.x = Math.PI;
              pointer.position.set(0, -1.55, 0.16);
              beamPivot.add(pointer);

              // Left Pan (Object) & Right Pan (Weights)
              const leftHanger = new THREE.Group();
              leftHanger.position.set(-2.0, 0, 0);
              beamPivot.add(leftHanger);
              const leftPan = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.62, 0.08, 28), brass);
              leftPan.position.y = -2.1;
              leftHanger.add(leftPan);
              for (const xOff of [-0.5, 0.5]) {
                const chain = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 2.1, 8), steel);
                chain.position.set(xOff * 0.5, -1.05, 0);
                chain.rotation.z = xOff > 0 ? 0.22 : -0.22;
                leftHanger.add(chain);
              }
              const objMat = new THREE.MeshStandardMaterial({ color: 0xd4a843, metalness: 0.6, roughness: 0.35 });
              const objMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.55, 24), objMat);
              objMesh.position.y = -1.78;
              leftHanger.add(objMesh);

              const rightHanger = new THREE.Group();
              rightHanger.position.set(2.0, 0, 0);
              beamPivot.add(rightHanger);
              const rightPan = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.62, 0.08, 28), brass);
              rightPan.position.y = -2.1;
              rightHanger.add(rightPan);
              for (const xOff of [-0.5, 0.5]) {
                const chain = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 2.1, 8), steel);
                chain.position.set(xOff * 0.5, -1.05, 0);
                chain.rotation.z = xOff > 0 ? 0.22 : -0.22;
                rightHanger.add(chain);
              }
              const wtStack = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.28, 0.45, 20), brass);
              wtStack.position.y = -1.82;
              rightHanger.add(wtStack);

              let curAngle = 0;
              return (_dt, elapsed) => {
                const st = liveRef.current;
                const osc = st.isArrested ? 0 : Math.sin(elapsed * 3.4) * 0.035;
                const targetAngle = st.tilt + osc;
                curAngle += (targetAngle - curAngle) * 0.14;
                beamPivot.rotation.z = curAngle;
                // Keep pans hanging vertically!
                leftHanger.rotation.z = -curAngle;
                rightHanger.rotation.z = -curAngle;
                objMat.color.set(st.objColor);
                wtStack.visible = st.stdMass > 0;
                wtStack.scale.y = Math.max(0.25, Math.min(2.2, st.stdMass / 25));
              };
            }}
          />

          {/* Ivory Pointer Scale Live Gauge + Weight Box Controls */}
          <div className="bg-white rounded-2xl border border-slate-200 p-4 space-y-3">
            {/* Object Switcher */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {E4_OBJECTS.map((o) => (
                <button
                  key={o.id}
                  type="button"
                  onClick={() => {
                    setObjectId(o.id);
                    setPlacedWeights([]);
                    setIsArrested(true);
                  }}
                  className={`p-2.5 rounded-xl border text-left text-xs font-bold cursor-pointer ${
                    objectId === o.id
                      ? "bg-blue-600 text-white border-blue-600"
                      : "bg-slate-50 hover:bg-slate-100 text-slate-800 border-slate-200"
                  }`}
                >
                  {o.name}
                </button>
              ))}
            </div>

            {/* Ivory Scale Indicator Bar */}
            <div className="p-3 rounded-xl bg-slate-900 text-white space-y-1.5">
              <div className="flex items-center justify-between text-xs font-mono">
                <span>Ivory Pointer Scale (0 — 10 [Zero] — 20)</span>
                <span className={state.isBalanced ? "text-emerald-400 font-black" : "text-amber-300"}>
                  RP = {state.restingPointDiv.toFixed(1)} (L:{state.leftTurningPoint} / R:{state.rightTurningPoint})
                </span>
              </div>
              <div className="relative h-5 rounded bg-slate-800 border border-slate-700">
                <div className="absolute left-1/2 top-0 bottom-0 w-0.5 bg-emerald-400" />
                <div
                  className="absolute top-0.5 bottom-0.5 w-2 rounded-full bg-amber-400 transition-all"
                  style={{ left: `calc(${(state.restingPointDiv / 20) * 100}% - 4px)` }}
                />
              </div>
            </div>

            {/* Standard Weight Box */}
            <div className="space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="font-black text-slate-700">
                  Standard Weight Box (Click to place on Right Pan):
                </span>
                <span className="font-mono font-black text-indigo-700">
                  Right Pan Total = {stdMass.toFixed(2)} g
                </span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {E4_WEIGHT_BOX_G.map((w) => (
                  <button
                    key={w}
                    type="button"
                    onClick={() => addWeight(w)}
                    className="px-2.5 py-1.5 rounded-lg bg-amber-50 hover:bg-amber-100 border border-amber-300 text-amber-950 text-xs font-mono font-black cursor-pointer"
                  >
                    +{w >= 1 ? `${w} g` : `${Math.round(w * 1000)} mg`}
                  </button>
                ))}
              </div>
            </div>

            {/* Arrestment Knob & Record Controls */}
            <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100">
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={removeLastWeight}
                  disabled={placedWeights.length === 0}
                  className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 disabled:opacity-40 text-xs font-bold cursor-pointer"
                >
                  Remove Last Weight
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setPlacedWeights([]);
                    setIsArrested(true);
                  }}
                  className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-bold flex items-center gap-1 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" /> Clear Pan
                </button>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setIsArrested((a) => !a)}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-black flex items-center gap-1.5 cursor-pointer ${
                    isArrested
                      ? "bg-emerald-600 hover:bg-emerald-700 text-white"
                      : "bg-amber-500 hover:bg-amber-600 text-white"
                  }`}
                >
                  {isArrested ? <Unlock className="w-3.5 h-3.5" /> : <Lock className="w-3.5 h-3.5" />}
                  <span>{isArrested ? "Release Beam (Weigh)" : "Arrest Beam"}</span>
                </button>

                {learningMode === "guided" && state.isBalanced && (
                  <button
                    type="button"
                    onClick={handleRecord}
                    className="px-3.5 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-black flex items-center gap-1 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" /> Record Mass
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

export default Exp04BeamBalance;
