// experiments/physics11/Exp09YoungsModulus.tsx
// Experiment 9 (E9): Determination of Young's Modulus of the Material of a Wire
// Using Searle's Apparatus (NCERT kelm104.pdf, pp. 5-9).

import React, { useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { Plus, CheckCircle2 } from "lucide-react";
import { PhysicsLabShell, LabObservationRow } from "../../framework/PhysicsLabShell";
import { ThreeLabCanvas } from "../../framework/ThreeLabCanvas";
import { PhysicsGraphSpec, computeLinearRegression } from "../../framework/PhysicsGraphEngine";
import {
  E9_WIRES,
  E9_WIRE_LENGTH_M,
  E9_WIRE_RADIUS_MM,
  computeSearleExtensionMm,
  computeYoungsModulusFromSlope,
} from "./engines/batch3Engines";

interface E9Row {
  id: string;
  loadKg: number;
  forceN: number;
  extensionMm: number;
}

export const Exp09YoungsModulus: React.FC = () => {
  const [learningMode, setLearningMode] = useState<"guided" | "independent">("guided");
  const [wireId, setWireId] = useState<"steel" | "copper" | "brass">("steel");
  const [loadKg, setLoadKg] = useState<number>(1.0);
  const [micrometerMm, setMicrometerMm] = useState<number>(0);
  const [guidedDone, setGuidedDone] = useState(false);
  const [indDone, setIndDone] = useState(false);
  const [rows, setRows] = useState<E9Row[]>([]);

  const wire = E9_WIRES.find((w) => w.id === wireId) ?? E9_WIRES[0];
  const st = useMemo(() => computeSearleExtensionMm(loadKg, wire.yTrue), [loadKg, wire.yTrue]);
  // Bubble offset: 0 when micrometerMm matches st.extensionMm!
  const bubbleOffsetMm = Number((st.extensionMm - micrometerMm).toFixed(3));
  const isLeveled = Math.abs(bubbleOffsetMm) <= 0.015;

  const liveRef = useRef({ loadKg, bubbleOffsetMm, wireColor: wire.color });
  liveRef.current = { loadKg, bubbleOffsetMm, wireColor: wire.color };

  const handleRecord = () => {
    setRows((prev) => [
      ...prev,
      {
        id: `e9-${Date.now()}`,
        loadKg,
        forceN: st.forceN,
        extensionMm: Number(micrometerMm.toFixed(3)),
      },
    ]);
  };

  const graphPts = rows.map((r) => ({ x: r.forceN, y: r.extensionMm }));
  const reg = computeLinearRegression(graphPts);
  const computedY = reg ? computeYoungsModulusFromSlope(reg.slope) : null;

  const graphs: PhysicsGraphSpec[] = [
    {
      id: "e9-l-mg",
      title: "Wire Extension (l) vs Applied Load (Mg)",
      xLabel: "Load Mg",
      xUnit: "N",
      yLabel: "Extension l",
      yUnit: "mm",
      mode: "linear",
      points: graphPts,
      includeOrigin: true,
      interpretation: (r) =>
        r
          ? `Linear elasticity confirms Hooke's Law within elastic limit. Y = L / (πr² × slope) = ${(
              computeYoungsModulusFromSlope(r.slope) / 1e11
            ).toFixed(2)} × 10¹¹ N/m².`
          : "Record ≥ 2 loads after leveling the spirit bubble.",
    },
  ];

  const obsRows: LabObservationRow[] = rows.map((r) => ({
    id: r.id,
    cells: {
      m: r.loadKg.toFixed(1),
      F: r.forceN.toFixed(2),
      ext: r.extensionMm.toFixed(3),
    },
  }));

  return (
    <PhysicsLabShell
      experimentNumber={9}
      code="E9"
      sourcePdfRef="NCERT Class 11 Physics Lab Manual (2025–26) • kelm104.pdf, pp. 5–9 (Manual pp. 78–82)"
      overviewSummary="Operate a 3D twin-wire Searle's Apparatus with a spirit level and micrometer screw to measure tiny elastic extensions of steel, copper, or brass wires under load and determine Young's Modulus (Y)."
      aim="To determine Young's modulus of the material of a given wire by using Searle's apparatus."
      apparatus={[
        { name: "Searle's Twin-Wire Apparatus", spec: "Reference wire + Experimental wire (L = 2.50 m, r = 0.40 mm) with hinged spirit level & 0.01 mm micrometer" },
        { name: "Slotted Weights (0.5 kg steps)", spec: "Dead load + 0.5 kg to 3.0 kg slotted masses" },
      ]}
      apparatusExplanation={[
        "Using an identical reference wire eliminates errors from ceiling yielding and room temperature expansion.",
        "When slotted weights stretch the experimental wire, the spirit level tilts; turning the micrometer screw re-centers the bubble and reads the exact extension l.",
      ]}
      theory={[
        "Within the elastic limit, longitudinal stress (Mg / πr²) is proportional to longitudinal strain (l / L): Young's Modulus Y = (Mg L) / (π r² l).",
        "Plotting extension l vs load Mg gives a straight line through the origin whose slope yields Y = L / (π r² × slope).",
      ]}
      formulae={[
        { name: "Young's Modulus (Y)", formula: "Y = (M g L) / (π r² l)", units: "N/m² (Pa)" },
        { name: "From Load–Extension Graph", formula: "Y = L / (π r² × slope(l vs Mg))", units: "× 10¹¹ N/m²" },
      ]}
      procedure={[
        "Verify wire length L = 2.50 m and mean wire radius r = 0.40 mm (measured via screw gauge).",
        "Hang an initial slotted load (0.5 kg) on the experimental wire; note the tilted spirit level bubble.",
        "Turn the Searle's micrometer screw smoothly until the spirit level bubble returns exactly to center and record extension l (mm).",
        "Repeat for loads 1.0, 1.5, 2.0, 2.5, and 3.0 kg (and unloading), plot l vs Mg, and calculate Young's Modulus Y.",
      ]}
      precautions={[
        "Never exceed the elastic limit of the wire; apply slotted weights gently without jerking.",
        "Always rotate the micrometer in one direction while centering the bubble to avoid backlash.",
      ]}
      sourcesOfError={[
        "Wire radius r enters squared (r²), so inaccuracy in measuring r strongly impacts Y.",
        "Slotted weights not allowed sufficient time to settle before leveling.",
      ]}
      discussion={[
        "The twin-wire arrangement automatically compensates for thermal expansion because both wires expand equally if room temperature drifts.",
      ]}
      selfAssessment={[
        "Why does Searle's apparatus use two identical wires side-by-side instead of a single wire?",
        "Why is Young's modulus of steel nearly twice that of copper or brass?",
      ]}
      vivaQuestions={[
        {
          id: "e9-q1",
          topic: "Twin Wires",
          question: "Why are two identical wires used in Searle's apparatus?",
          options: [
            "To eliminate errors due to temperature changes and slight yielding of the rigid support.",
            "To double the load on the wire.",
            "To reduce Young's modulus by half.",
            "To measure surface tension.",
          ],
          correctIndex: 0,
          modelAnswer: "Thermal expansion or ceiling sag affects both wires equally, so the spirit level responds solely to the elastic load extension.",
          explanation: "Differential measurement eliminates common-mode environmental drift.",
        },
        {
          id: "e9-q2",
          topic: "Units",
          question: "What is the SI unit of Young's Modulus (Y)?",
          options: ["N m⁻² (or Pascal)", "N m", "kg m⁻³", "Dimensionless"],
          correctIndex: 0,
          modelAnswer: "Stress has units N/m² and strain is dimensionless, so Y has units N/m² (Pa).",
          explanation: "Typical metals have Y around 1–2 × 10¹¹ N/m².",
        },
      ]}
      learningMode={learningMode}
      onChangeLearningMode={setLearningMode}
      guidedSteps={[
        {
          title: "Add Slotted Load & Level the Spirit Bubble",
          instruction: "Turn the Searle's micrometer screw until the spirit level bubble sits dead-center.",
          hint: "Adjust the Micrometer slider or click 'Center Spirit Bubble'.",
          isComplete: isLeveled,
        },
        {
          title: "Record ≥ 4 Loads (0.5 kg to 2.5 kg)",
          instruction: "Increase the slotted load step-by-step, re-level the bubble each time, and record 4+ trials.",
          hint: `Recorded ${rows.length}/4 loads.`,
          isComplete: rows.length >= 4,
        },
        {
          title: "Compute Young's Modulus from l vs Mg Graph",
          instruction: "Verify the straight-line slope and resulting Young's Modulus Y.",
          hint: "Record ≥ 2 loads for graph regression.",
          isComplete: computedY !== null && rows.length >= 4,
        },
      ]}
      guidedCompleted={guidedDone}
      onCompleteGuided={() => setGuidedDone(true)}
      independentChallenge={{
        prompt: `For Load M = ${loadKg.toFixed(1)} kg (Mg = ${st.forceN} N), L = ${E9_WIRE_LENGTH_M} m, r = ${E9_WIRE_RADIUS_MM} mm, and measured extension l = ${st.extensionMm.toFixed(
          3
        )} mm, compute Young's Modulus Y in units of 10¹¹ N/m².`,
        fields: [
          {
            key: "Y11",
            label: "Young's Modulus Y (× 10¹¹)",
            unit: "×10¹¹ N/m²",
            expected: wire.yTrue / 1e11,
            tolerance: 0.12,
            hint: `Y = (Mg L)/(π r² l) ≈ ${(wire.yTrue / 1e11).toFixed(2)} × 10¹¹ N/m².`,
          },
        ],
      }}
      independentPassed={indDone}
      onIndependentPassed={() => {
        setIndDone(true);
        handleRecord();
      }}
      observationColumns={[
        { key: "m", label: "Load M (kg)", align: "right" },
        { key: "F", label: "Force Mg (N)", align: "right" },
        { key: "ext", label: "Extension l (mm)", align: "right" },
      ]}
      observationRows={obsRows}
      onDeleteRow={(id) => setRows((p) => p.filter((x) => x.id !== id))}
      onClearRows={() => setRows([])}
      minTrialsRecommended={4}
      graphs={graphs}
      calculations={
        computedY && reg
          ? [
              {
                title: "Young's Modulus from Extension vs Load Graph",
                formula: "Y = L / (π r² × slope)",
                substitution: `L = ${E9_WIRE_LENGTH_M} m, r = ${E9_WIRE_RADIUS_MM} mm, slope = ${reg.slope.toFixed(5)} mm/N`,
                result: `Y = ${(computedY / 1e11).toFixed(3)} × 10¹¹ N/m²`,
              },
            ]
          : []
      }
      results={[
        {
          label: "Measured Young's Modulus (Y)",
          value: computedY ? `${(computedY / 1e11).toFixed(2)} × 10¹¹ N/m²` : "Pending",
          subtext: wire.name,
          tone: "emerald",
        },
        {
          label: "Spirit Level Status",
          value: isLeveled ? "Centered ✓" : bubbleOffsetMm > 0 ? "Tilted Right" : "Tilted Left",
          subtext: `Micrometer = ${micrometerMm.toFixed(3)} mm`,
          tone: "blue",
        },
      ]}
      renderVirtualLab={() => (
        <div className="space-y-4">
          <ThreeLabCanvas
            badgeText="3D Searle's Twin-Wire Apparatus (E9)"
            statusPill={isLeveled ? "Spirit Bubble Centered!" : "Bubble Off-Center — Turn Micrometer"}
            initialCamera={{ azimuth: 0.18, elevation: 0.14, distance: 8.6, lookAtY: 0.4 }}
            buildScene={(_scene, root) => {
              const steel = new THREE.MeshStandardMaterial({ color: 0x64748b, metalness: 0.82, roughness: 0.25 });
              const brass = new THREE.MeshStandardMaterial({ color: 0xd4a843, metalness: 0.85, roughness: 0.22 });
              const wireMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.9, roughness: 0.2 });

              // Top Rigid Ceiling Clamp
              const ceiling = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.26, 0.8), steel);
              ceiling.position.set(0, 3.0, 0);
              root.add(ceiling);

              // Reference Wire (left) & Experimental Wire (right)
              const refWire = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 3.8, 12), wireMat);
              refWire.position.set(-0.9, 1.1, 0);
              root.add(refWire);

              const expWire = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 3.8, 12), wireMat);
              expWire.position.set(0.9, 1.1, 0);
              root.add(expWire);

              // Left & Right Metal Frames
              const leftFrame = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.9, 0.45), brass);
              leftFrame.position.set(-0.9, -0.8, 0);
              root.add(leftFrame);

              const rightFrame = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.9, 0.45), brass);
              rightFrame.position.set(0.9, -0.8, 0);
              root.add(rightFrame);

              // Hinged Spirit Level Tube connecting frames
              const levelPivot = new THREE.Group();
              levelPivot.position.set(-0.7, -0.65, 0.28);
              root.add(levelPivot);

              const glassTube = new THREE.Mesh(
                new THREE.CylinderGeometry(0.11, 0.11, 1.5, 20),
                new THREE.MeshStandardMaterial({ color: 0x86efac, transparent: true, opacity: 0.65 })
              );
              glassTube.rotation.z = Math.PI / 2;
              glassTube.position.x = 0.75;
              levelPivot.add(glassTube);

              const bubble = new THREE.Mesh(
                new THREE.SphereGeometry(0.09, 16, 16),
                new THREE.MeshStandardMaterial({ color: 0xfef08a, emissive: 0xca8a04, emissiveIntensity: 0.4 })
              );
              bubble.position.set(0.75, 0.04, 0);
              levelPivot.add(bubble);

              // Dead Weight (left) & Variable Slotted Weights (right)
              const deadWt = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.26, 0.55, 20), steel);
              deadWt.position.set(-0.9, -1.75, 0);
              root.add(deadWt);

              const loadWt = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.4, 20), brass);
              loadWt.position.set(0.9, -1.75, 0);
              root.add(loadWt);

              return () => {
                const cur = liveRef.current;
                wireMat.color.set(cur.wireColor);
                const tilt = Math.max(-0.26, Math.min(0.26, -cur.bubbleOffsetMm * 0.45));
                levelPivot.rotation.z = tilt;
                bubble.position.x = 0.75 - Math.max(-0.5, Math.min(0.5, cur.bubbleOffsetMm * 0.9));
                loadWt.scale.y = Math.max(0.4, cur.loadKg * 0.65);
              };
            }}
          />

          <div className="bg-white rounded-2xl border border-slate-200 p-4 space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              {E9_WIRES.map((w) => (
                <button
                  key={w.id}
                  type="button"
                  onClick={() => {
                    setWireId(w.id);
                    setRows([]);
                    setMicrometerMm(0);
                  }}
                  className={`p-2 rounded-xl border text-xs font-bold cursor-pointer ${
                    wireId === w.id ? "bg-slate-900 text-white border-slate-900" : "bg-slate-50 text-slate-700 border-slate-200"
                  }`}
                >
                  {w.name}
                </button>
              ))}
            </div>

            {/* Spirit Level Magnified Indicator */}
            <div className="p-3 rounded-xl bg-slate-900 text-white space-y-1.5">
              <div className="flex justify-between text-xs font-mono">
                <span>Spirit Level Bubble Indicator</span>
                <span className={isLeveled ? "text-emerald-400 font-black" : "text-amber-300"}>
                  {isLeveled ? "LEVEL CENTERED ✓" : `Tilt Error: ${bubbleOffsetMm > 0 ? "+" : ""}${bubbleOffsetMm.toFixed(3)} mm`}
                </span>
              </div>
              <div className="relative h-5 rounded-full bg-emerald-950 border border-emerald-700 overflow-hidden">
                <div className="absolute left-1/2 -translate-x-1/2 top-0 bottom-0 w-6 border-x-2 border-white/60" />
                <div
                  className="absolute top-0.5 bottom-0.5 w-5 rounded-full bg-yellow-300 shadow-sm transition-all"
                  style={{
                    left: `calc(${Math.max(8, Math.min(92, 50 - bubbleOffsetMm * 45))}% - 10px)`,
                  }}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <div className="flex justify-between text-xs font-bold text-slate-700 mb-1">
                  <span>Slotted Load M</span>
                  <span className="font-mono text-blue-700">{loadKg.toFixed(1)} kg ({st.forceN} N)</span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {[0.5, 1.0, 1.5, 2.0, 2.5, 3.0].map((m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => setLoadKg(m)}
                      className={`px-2.5 py-1 rounded-lg text-xs font-mono font-bold cursor-pointer ${
                        loadKg === m ? "bg-blue-600 text-white" : "bg-slate-100 text-slate-700"
                      }`}
                    >
                      {m.toFixed(1)} kg
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <div className="flex justify-between text-xs font-bold text-slate-700 mb-1">
                  <span>Searle's Micrometer Screw (l)</span>
                  <span className="font-mono text-emerald-700">{micrometerMm.toFixed(3)} mm</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={2.0}
                  step={0.005}
                  value={micrometerMm}
                  onChange={(e) => setMicrometerMm(parseFloat(e.target.value))}
                  className="w-full accent-emerald-600 cursor-pointer"
                />
                <div className="flex justify-end gap-2 mt-2">
                  {learningMode === "guided" && (
                    <button
                      type="button"
                      onClick={() => setMicrometerMm(st.extensionMm)}
                      className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-bold flex items-center gap-1 cursor-pointer"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /> Center Spirit Bubble
                    </button>
                  )}
                  {learningMode === "guided" && isLeveled && (
                    <button
                      type="button"
                      onClick={handleRecord}
                      className="px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black flex items-center gap-1 cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" /> Record Load Trial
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

export default Exp09YoungsModulus;
