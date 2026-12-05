// experiments/physics11/Exp05ParallelogramVectors.tsx
// Experiment 5 (E5): Measurement of the Weight of a Given Body Using the
// Parallelogram Law of Vector Addition (NCERT kelm102.pdf, pp. 33-37).

import React, { useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { Plus } from "lucide-react";
import { PhysicsLabShell, LabObservationRow } from "../../framework/PhysicsLabShell";
import { ThreeLabCanvas } from "../../framework/ThreeLabCanvas";
import { computeParallelogramEquilibrium } from "./engines/batch2Engines";

interface E5Row {
  id: string;
  P: number;
  Q: number;
  thetaDeg: number;
  resultantGf: number;
}

export const Exp05ParallelogramVectors: React.FC = () => {
  const [learningMode, setLearningMode] = useState<"guided" | "independent">("guided");
  const [unknownBody, setUnknownBody] = useState<"block_a" | "block_b">("block_a");
  const [weightP, setWeightP] = useState<number>(150);
  const [weightQ, setWeightQ] = useState<number>(200);
  const [guidedDone, setGuidedDone] = useState(false);
  const [indDone, setIndDone] = useState(false);
  const [rows, setRows] = useState<E5Row[]>([]);

  const trueW = unknownBody === "block_a" ? 225 : 180;
  const eq = useMemo(() => computeParallelogramEquilibrium(weightP, weightQ, trueW), [weightP, weightQ, trueW]);

  const liveRef = useRef({ eq, weightP, weightQ });
  liveRef.current = { eq, weightP, weightQ };

  const handleRecord = () => {
    if (!eq.valid) return;
    setRows((prev) => [
      ...prev,
      {
        id: `e5-${Date.now()}`,
        P: eq.P,
        Q: eq.Q,
        thetaDeg: eq.thetaDeg,
        resultantGf: eq.resultantR,
      },
    ]);
  };

  const meanW = rows.length ? rows.reduce((a, b) => a + b.resultantGf, 0) / rows.length : null;
  const obsRows: LabObservationRow[] = rows.map((r) => ({
    id: r.id,
    cells: {
      P: r.P,
      Q: r.Q,
      theta: r.thetaDeg.toFixed(1),
      R: r.resultantGf.toFixed(1),
    },
  }));

  // SVG Parallelogram coordinates (Origin O at 240, 210; scale = 0.55 px/gf)
  const scale = 0.55;
  const ox = 240;
  const oy = 210;
  const aRad = (eq.alphaDeg * Math.PI) / 180;
  const bRad = (eq.betaDeg * Math.PI) / 180;
  const ax = ox - eq.P * scale * Math.sin(aRad);
  const ay = oy - eq.P * scale * Math.cos(aRad);
  const bx = ox + eq.Q * scale * Math.sin(bRad);
  const by = oy - eq.Q * scale * Math.cos(bRad);
  const cx = ax + (bx - ox);
  const cy = ay + (by - oy);

  return (
    <PhysicsLabShell
      experimentNumber={5}
      code="E5"
      sourcePdfRef="NCERT Class 11 Physics Lab Manual (2025–26) • kelm102.pdf, pp. 33–37 (Manual pp. 55–59)"
      overviewSummary="Operate Gravesand's vertical vector board with twin frictionless pulleys, slotted weight hangers P and Q, and an unknown wooden block W to construct the force parallelogram and determine W = R."
      aim="Measurement of the weight of a given body (a wooden block) using the parallelogram law of vector addition."
      apparatus={[
        { name: "Gravesand's Apparatus", spec: "Vertical wooden board fitted with two frictionless pulleys at top corners" },
        { name: "Slotted Weights (P, Q)", spec: "50 gf slotted brass weights with hangers (100–300 gf)" },
        { name: "Unknown Wooden Block (W)", spec: "Suspended vertically from central knot O" },
        { name: "Drawing Sheet, Mirror Strip & Protractor", spec: "For parallax-free string tracing and parallelogram construction" },
      ]}
      apparatusExplanation={[
        "Two strings pass over smooth pulleys carrying known weights P and Q, tied together at central knot O where the unknown wooden block W hangs vertically downward.",
        "When the knot comes to static equilibrium, the upward resultant vector R of P and Q exactly balances the downward weight W.",
      ]}
      theory={[
        "Parallelogram Law of Vector Addition: If two concurrent forces P and Q acting at a point O are represented in magnitude and direction by two adjacent sides OA and OB of a parallelogram, their resultant R is represented by the diagonal OC passing through O.",
        "Mathematically, R = √(P² + Q² + 2PQ cos θ). At static equilibrium of the central knot, W = R (equal in magnitude, vertically opposite).",
      ]}
      formulae={[
        { name: "Resultant Vector Magnitude", formula: "R = √(P² + Q² + 2PQ cos θ)", units: "gf (or N)" },
        { name: "Equilibrium Condition", formula: "Unknown Weight W = R", units: "gf (1 gf ≈ 0.0098 N)" },
      ]}
      procedure={[
        "Set Gravesand's vertical board upright and verify both pulleys rotate freely with minimal friction.",
        "Choose slotted weights P and Q satisfying |P − Q| < W < P + Q so the knot O achieves static equilibrium near the center of the sheet.",
        "Observe the equilibrium angles α, β (total angle θ = α + β) and trace vectors OA = P and OB = Q to a chosen scale (e.g., 1 cm = 50 gf).",
        "Complete the parallelogram OACB, measure diagonal OC = R, and repeat with at least 3 different (P, Q) weight pairs.",
      ]}
      precautions={[
        "Ensure pulleys are frictionless and weight hangers do not touch the vertical wooden board.",
        "Use a plane mirror strip behind each string in a physical lab to eliminate parallax when marking string directions.",
      ]}
      sourcesOfError={[
        "Pulley axle friction causing slight lag in equilibrium knot position.",
        "Inaccurate scale plotting or parallax while marking string shadows.",
      ]}
      discussion={[
        "If P + Q ≤ W or |P − Q| ≥ W, no static triangle of forces can close and the knot pulls over one pulley.",
      ]}
      selfAssessment={[
        "What happens if you choose P = 100 gf and Q = 100 gf when the unknown block weighs 225 gf?",
        "Why must the three forces P, Q, and W be coplanar?",
      ]}
      vivaQuestions={[
        {
          id: "e5-q1",
          topic: "Vector Law",
          question: "According to the Parallelogram Law, the resultant R of two concurrent forces P and Q inclined at angle θ is:",
          options: [
            "R = √(P² + Q² + 2PQ cos θ)",
            "R = P + Q + θ",
            "R = √(P² − Q²)",
            "R = P · Q · sin θ",
          ],
          correctIndex: 0,
          modelAnswer: "R = √(P² + Q² + 2PQ cos θ), directed along the diagonal OC of the completed parallelogram.",
          explanation: "Standard vector addition magnitude from the law of cosines.",
        },
        {
          id: "e5-q2",
          topic: "Equilibrium Condition",
          question: "Under what condition can three forces P, Q, and W keep knot O in static equilibrium?",
          options: [
            "|P − Q| < W < P + Q (Triangle Inequality)",
            "W must be greater than P + Q",
            "P must always equal W",
            "θ must always be 90°",
          ],
          correctIndex: 0,
          modelAnswer: "The three forces must form a closed force triangle, requiring |P − Q| < W < P + Q.",
          explanation: "Otherwise the net vertical force can never cancel to zero.",
        },
      ]}
      learningMode={learningMode}
      onChangeLearningMode={setLearningMode}
      guidedSteps={[
        {
          title: "Select Slotted Weights P and Q",
          instruction: "Adjust P and Q so the knot O reaches valid static equilibrium (|P − Q| < W < P + Q).",
          hint: "Try P = 150 gf and Q = 200 gf.",
          isComplete: eq.valid,
        },
        {
          title: "Inspect Parallelogram Vector Construction",
          instruction: "Observe the diagonal OC (Resultant R) matching vertical weight W in the live SVG parallelogram below.",
          hint: "Verify that OC aligns vertically opposite to W.",
          isComplete: eq.valid,
        },
        {
          title: "Record 3 Different (P, Q) Combinations",
          instruction: "Change P and Q across 3 distinct pairs and record each equilibrium trial.",
          hint: `Recorded ${rows.length}/3 trials.`,
          isComplete: rows.length >= 3,
        },
      ]}
      guidedCompleted={guidedDone}
      onCompleteGuided={() => setGuidedDone(true)}
      independentChallenge={{
        prompt: `With the current valid equilibrium P = ${eq.P} gf, Q = ${eq.Q} gf, and angle θ = ${eq.thetaDeg}°, calculate the resultant R (= Unknown Weight W) using R = √(P² + Q² + 2PQ cos θ).`,
        fields: [
          {
            key: "R",
            label: "Calculated Weight W = R",
            unit: "gf",
            expected: eq.resultantR,
            tolerance: 3.0,
            hint: `Compute √(${eq.P}² + ${eq.Q}² + 2×${eq.P}×${eq.Q}×cos(${eq.thetaDeg}°)) ≈ ${eq.resultantR} gf.`,
          },
        ],
      }}
      independentPassed={indDone}
      onIndependentPassed={() => {
        setIndDone(true);
        handleRecord();
      }}
      observationColumns={[
        { key: "P", label: "Force P (gf)", align: "right" },
        { key: "Q", label: "Force Q (gf)", align: "right" },
        { key: "theta", label: "Angle θ (°)", align: "right" },
        { key: "R", label: "Resultant R = W (gf)", align: "right" },
      ]}
      observationRows={obsRows}
      onDeleteRow={(id) => setRows((p) => p.filter((x) => x.id !== id))}
      onClearRows={() => setRows([])}
      calculations={
        meanW !== null
          ? [
              {
                title: `Mean Unknown Weight of Wooden Block (${rows.length} trials)`,
                formula: "W = Mean of R = √(P² + Q² + 2PQ cos θ)",
                substitution: `(${rows.map((r) => r.resultantGf.toFixed(1)).join(" + ")}) / ${rows.length}`,
                result: `W = ${meanW.toFixed(1)} gf = ${((meanW / 1000) * 9.8).toFixed(3)} N`,
              },
            ]
          : []
      }
      results={[
        {
          label: "Unknown Weight (W)",
          value: meanW !== null ? `${meanW.toFixed(1)} gf` : "Pending",
          subtext: meanW !== null ? `${((meanW / 1000) * 9.8).toFixed(3)} N` : "Record 3 equilibrium pairs",
          tone: "emerald",
        },
        {
          label: "Current Angle θ (P to Q)",
          value: eq.valid ? `${eq.thetaDeg.toFixed(1)}°` : "Unbalanced",
          subtext: eq.valid ? `α = ${eq.alphaDeg}°, β = ${eq.betaDeg}°` : "Adjust P & Q so P + Q > W",
          tone: "blue",
        },
      ]}
      renderVirtualLab={() => (
        <div className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {/* 3D Gravesand's Vector Board */}
            <ThreeLabCanvas
              badgeText="3D Gravesand's Vector Board (E5)"
              statusPill={eq.valid ? `Equilibrium θ = ${eq.thetaDeg}°` : "No Equilibrium — Increase P or Q!"}
              heightClass="h-[310px] sm:h-[340px]"
              initialCamera={{ azimuth: 0.12, elevation: 0.1, distance: 8.6, lookAtY: 0.4 }}
              buildScene={(_scene, root) => {
                const board = new THREE.Mesh(
                  new THREE.BoxGeometry(5.8, 4.4, 0.22),
                  new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.72 })
                );
                board.position.set(0, 0.5, -0.2);
                root.add(board);

                const paper = new THREE.Mesh(
                  new THREE.PlaneGeometry(4.8, 3.6),
                  new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.9 })
                );
                paper.position.set(0, 0.5, -0.08);
                root.add(paper);

                const pulleyMat = new THREE.MeshStandardMaterial({ color: 0xd4a843, metalness: 0.85, roughness: 0.25 });
                const leftPulley = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.26, 0.14, 24), pulleyMat);
                leftPulley.rotation.x = Math.PI / 2;
                leftPulley.position.set(-2.3, 2.25, 0.05);
                root.add(leftPulley);

                const rightPulley = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.26, 0.14, 24), pulleyMat);
                rightPulley.rotation.x = Math.PI / 2;
                rightPulley.position.set(2.3, 2.25, 0.05);
                root.add(rightPulley);

                // Dynamic String Lines + Weight Hangers
                const lineMat = new THREE.LineBasicMaterial({ color: 0x0f172a });
                const stringGeoL = new THREE.BufferGeometry();
                const stringGeoR = new THREE.BufferGeometry();
                const stringGeoW = new THREE.BufferGeometry();
                root.add(new THREE.Line(stringGeoL, lineMat));
                root.add(new THREE.Line(stringGeoR, lineMat));
                root.add(new THREE.Line(stringGeoW, lineMat));

                const knot = new THREE.Mesh(
                  new THREE.SphereGeometry(0.11, 16, 16),
                  new THREE.MeshStandardMaterial({ color: 0xef4444 })
                );
                root.add(knot);

                const weightPBox = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.65, 20), pulleyMat);
                weightPBox.position.set(-2.55, 0.2, 0.08);
                root.add(weightPBox);

                const weightQBox = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.65, 20), pulleyMat);
                weightQBox.position.set(2.55, 0.2, 0.08);
                root.add(weightQBox);

                const unknownBlock = new THREE.Mesh(
                  new THREE.BoxGeometry(0.7, 0.7, 0.5),
                  new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.6 })
                );
                root.add(unknownBlock);

                let kx = 0;
                let ky = 0.6;
                return () => {
                  const st = liveRef.current;
                  const targetX = st.eq.valid ? ((st.eq.Q - st.eq.P) / 400) * 1.1 : 0;
                  const targetY = st.eq.valid ? 1.4 - (st.eq.thetaDeg / 180) * 0.9 : -0.6;
                  kx += (targetX - kx) * 0.15;
                  ky += (targetY - ky) * 0.15;

                  knot.position.set(kx, ky, 0.08);
                  unknownBlock.position.set(kx, ky - 1.35, 0.08);
                  weightPBox.scale.y = st.weightP / 150;
                  weightQBox.scale.y = st.weightQ / 150;

                  stringGeoL.setFromPoints([
                    new THREE.Vector3(-2.55, 0.5, 0.08),
                    new THREE.Vector3(-2.3, 2.25, 0.08),
                    new THREE.Vector3(kx, ky, 0.08),
                  ]);
                  stringGeoR.setFromPoints([
                    new THREE.Vector3(2.55, 0.5, 0.08),
                    new THREE.Vector3(2.3, 2.25, 0.08),
                    new THREE.Vector3(kx, ky, 0.08),
                  ]);
                  stringGeoW.setFromPoints([
                    new THREE.Vector3(kx, ky, 0.08),
                    new THREE.Vector3(kx, ky - 1.05, 0.08),
                  ]);
                };
              }}
            />

            {/* Live Parallelogram Geometric Construction SVG */}
            <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden flex flex-col">
              <div className="px-4 py-2 bg-slate-900 text-white text-xs font-black flex justify-between">
                <span>Parallelogram Force Construction (OACB)</span>
                <span className="text-emerald-300 font-mono">
                  {eq.valid ? `OC = R = ${eq.resultantR} gf` : "Adjust P, Q"}
                </span>
              </div>
              <div className="flex-1 p-3 bg-slate-50 flex items-center justify-center">
                {eq.valid ? (
                  <svg viewBox="0 0 480 280" className="w-full h-auto max-h-[280px]">
                    {/* Completed Parallelogram Dashed Sides */}
                    <line x1={ax} y1={ay} x2={cx} y2={cy} stroke="#94a3b8" strokeWidth="1.5" strokeDasharray="5 4" />
                    <line x1={bx} y1={by} x2={cx} y2={cy} stroke="#94a3b8" strokeWidth="1.5" strokeDasharray="5 4" />
                    {/* Vector OA = P */}
                    <line x1={ox} y1={oy} x2={ax} y2={ay} stroke="#2563eb" strokeWidth="3" />
                    <text x={ax - 10} y={ay - 8} fontSize="12" fontWeight="800" fill="#1d4ed8">A (P={eq.P} gf)</text>
                    {/* Vector OB = Q */}
                    <line x1={ox} y1={oy} x2={bx} y2={by} stroke="#0891b2" strokeWidth="3" />
                    <text x={bx - 12} y={by - 8} fontSize="12" fontWeight="800" fill="#0e7490">B (Q={eq.Q} gf)</text>
                    {/* Diagonal Resultant OC = R */}
                    <line x1={ox} y1={oy} x2={cx} y2={cy} stroke="#059669" strokeWidth="3.2" />
                    <text x={cx + 8} y={cy + 4} fontSize="12" fontWeight="900" fill="#047857">
                      C (R={learningMode === "guided" ? `${eq.resultantR} gf` : "?"})
                    </text>
                    {/* Downward Weight W */}
                    <line x1={ox} y1={oy} x2={ox} y2={Math.min(270, oy + 58)} stroke="#dc2626" strokeWidth="3" />
                    <text x={ox + 8} y={Math.min(266, oy + 50)} fontSize="12" fontWeight="800" fill="#b91c1c">W (Unknown)</text>
                    <circle cx={ox} cy={oy} r="4.5" fill="#0f172a" />
                    <text x={ox + 8} y={oy + 4} fontSize="11" fontWeight="800" fill="#0f172a">O (θ={eq.thetaDeg}°)</text>
                  </svg>
                ) : (
                  <p className="text-xs font-bold text-rose-700 text-center px-4">
                    Current weights P + Q ≤ W or |P − Q| ≥ W — increase P or Q so the force triangle can close!
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Slotted Weight Controls */}
          <div className="bg-white rounded-2xl border border-slate-200 p-4 space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <div className="flex justify-between text-xs font-bold text-slate-700 mb-1">
                  <span>Left Weight P</span>
                  <span className="font-mono text-blue-700">{weightP} gf</span>
                </div>
                <input
                  type="range"
                  min={50}
                  max={300}
                  step={25}
                  value={weightP}
                  onChange={(e) => setWeightP(Number(e.target.value))}
                  className="w-full accent-blue-600 cursor-pointer"
                />
              </div>
              <div>
                <div className="flex justify-between text-xs font-bold text-slate-700 mb-1">
                  <span>Right Weight Q</span>
                  <span className="font-mono text-cyan-700">{weightQ} gf</span>
                </div>
                <input
                  type="range"
                  min={50}
                  max={300}
                  step={25}
                  value={weightQ}
                  onChange={(e) => setWeightQ(Number(e.target.value))}
                  className="w-full accent-cyan-600 cursor-pointer"
                />
              </div>
              <div className="flex flex-col justify-between gap-1.5">
                <div className="flex gap-1.5">
                  <button
                    type="button"
                    onClick={() => setUnknownBody("block_a")}
                    className={`flex-1 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
                      unknownBody === "block_a" ? "bg-slate-900 text-white" : "bg-slate-100 text-slate-700"
                    }`}
                  >
                    Wooden Block A
                  </button>
                  <button
                    type="button"
                    onClick={() => setUnknownBody("block_b")}
                    className={`flex-1 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
                      unknownBody === "block_b" ? "bg-slate-900 text-white" : "bg-slate-100 text-slate-700"
                    }`}
                  >
                    Wooden Block B
                  </button>
                </div>
                {learningMode === "guided" && eq.valid && (
                  <button
                    type="button"
                    onClick={handleRecord}
                    className="w-full py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black flex items-center justify-center gap-1 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" /> Record Equilibrium Trial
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

export default Exp05ParallelogramVectors;
