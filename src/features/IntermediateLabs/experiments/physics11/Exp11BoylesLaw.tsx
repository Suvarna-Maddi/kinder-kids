// experiments/physics11/Exp11BoylesLaw.tsx
// Experiment 11 (E11): Study of Variation in Volume (V) with Pressure (P) for Air
// at Constant Temperature — Plotting P vs V and P vs 1/V (NCERT kelm106.pdf, pp. 1-6).

import React, { useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { Plus } from "lucide-react";
import { PhysicsLabShell, LabObservationRow } from "../../framework/PhysicsLabShell";
import { ThreeLabCanvas } from "../../framework/ThreeLabCanvas";
import { PhysicsGraphSpec, computeLinearRegression } from "../../framework/PhysicsGraphEngine";
import { E11_ATM_H_CMHG, computeBoylesState } from "./engines/batch3Engines";

interface E11Row {
  id: string;
  hCm: number;
  P: number;
  V: number;
  invV: number;
  pv: number;
}

export const Exp11BoylesLaw: React.FC = () => {
  const [learningMode, setLearningMode] = useState<"guided" | "independent">("guided");
  const [mercuryDiffHCm, setMercuryDiffHCm] = useState<number>(0);
  const [guidedDone, setGuidedDone] = useState(false);
  const [indDone, setIndDone] = useState(false);
  const [rows, setRows] = useState<E11Row[]>([]);

  const st = useMemo(() => computeBoylesState(mercuryDiffHCm), [mercuryDiffHCm]);
  const liveRef = useRef({ hCm: st.hCm, volumeCm3: st.volumeCm3 });
  liveRef.current = { hCm: st.hCm, volumeCm3: st.volumeCm3 };

  const handleRecord = () => {
    setRows((prev) => [
      ...prev,
      {
        id: `e11-${Date.now()}`,
        hCm: st.hCm,
        P: st.pressureCmHg,
        V: st.volumeCm3,
        invV: st.invVolume,
        pv: st.pvProduct,
      },
    ]);
  };

  const pVsInvV = rows.map((r) => ({ x: r.invV, y: r.P }));
  const reg = computeLinearRegression(pVsInvV);
  const meanPV = rows.length ? rows.reduce((a, b) => a + b.pv, 0) / rows.length : null;

  const graphs: PhysicsGraphSpec[] = [
    {
      id: "e11-p-v",
      title: "Graph 1: Pressure (P) vs Volume (V) — Boyle's Isotherm",
      xLabel: "Volume V",
      xUnit: "cm³",
      yLabel: "Pressure P",
      yUnit: "cm Hg",
      mode: "curve",
      points: rows.map((r) => ({ x: r.V, y: r.P })),
      includeOrigin: false,
      interpretation: () => "Smooth rectangular hyperbola demonstrates inverse variation P ∝ 1/V at constant temperature.",
    },
    {
      id: "e11-p-invv",
      title: "Graph 2: Pressure (P) vs 1/V — Linear Verification",
      xLabel: "1 / V",
      xUnit: "cm⁻³",
      yLabel: "Pressure P",
      yUnit: "cm Hg",
      mode: "linear",
      points: pVsInvV,
      includeOrigin: true,
      interpretation: (r) =>
        r
          ? `Straight line through origin verifies Boyle's Law (P·V = const). Slope = ${r.slope.toFixed(1)} cm Hg·cm³ (R² = ${r.rSquared.toFixed(4)}).`
          : "Record ≥ 2 mercury reservoir heights.",
    },
  ];

  const obsRows: LabObservationRow[] = rows.map((r) => ({
    id: r.id,
    cells: {
      h: (r.hCm >= 0 ? "+" : "") + r.hCm.toFixed(1),
      P: r.P.toFixed(1),
      V: r.V.toFixed(2),
      invV: r.invV.toFixed(4),
      pv: r.pv.toFixed(1),
    },
  }));

  return (
    <PhysicsLabShell
      experimentNumber={11}
      code="E11"
      sourcePdfRef="NCERT Class 11 Physics Lab Manual (2025–26) • kelm106.pdf, pp. 1–6 (Manual pp. 89–94)"
      overviewSummary="Operate a 3D Boyle's Law mercury U-tube apparatus by raising and lowering the open mercury reservoir tube B along a vertical scale to vary pressure P = H ± h on a trapped dry air column, then plot P vs V and P vs 1/V."
      aim="To study the variation in volume (V) with pressure (P) for a sample of air at constant temperature by plotting graphs between P and V, and between P and 1/V."
      apparatus={[
        { name: "Boyle's Law Mercury Tube Apparatus", spec: "Fixed graduated closed air tube A connected via flexible rubber tube to movable open mercury tube B" },
        { name: "Vertical Metre Scale & Barometer", spec: "Atmospheric pressure H = 76.0 cm of Hg at room temperature" },
      ]}
      apparatusExplanation={[
        "Dry air is trapped above the mercury column in sealed uniform glass tube A; since cross-section is uniform, volume V is directly proportional to trapped air column length.",
        "Raising open tube B increases mercury level difference +h (compressing air: P = H + h); lowering tube B gives −h (expanding air: P = H − h).",
      ]}
      theory={[
        "Boyle's Law states that at constant temperature, the pressure P of a fixed mass of dry gas varies inversely with its volume V: P ∝ 1/V ⇒ P·V = constant.",
        "Plotting P vs V produces a rectangular hyperbola, while plotting P vs 1/V produces a straight line passing through the origin whose slope equals the constant P·V.",
      ]}
      formulae={[
        { name: "Trapped Air Pressure", formula: "P = H ± h", units: "cm of Hg (H = 76.0 cm Hg)" },
        { name: "Boyle's Law", formula: "P × V = constant", units: "cm Hg · cm³" },
      ]}
      procedure={[
        "Note atmospheric pressure H = 76.0 cm of Hg and start with both mercury menisci level (h = 0 cm).",
        "Raise open mercury reservoir B in steps (+10, +20, +35 cm) and observe air volume V decreasing in tube A.",
        "Lower reservoir B below tube A (−10, −20, −30 cm) and observe trapped air expanding as P drops below H.",
        "Record at least 5 (P, V) pairs, inspect the constant P·V column, and analyze both P vs V and P vs 1/V graphs.",
      ]}
      precautions={[
        "Wait briefly after adjusting mercury level so temperature of the compressed/expanded air re-equilibrates to room temperature.",
        "Read the upper convex meniscus of mercury horizontally to eliminate parallax.",
      ]}
      sourcesOfError={[
        "Moisture inside the trapped air column violating ideal dry-gas behavior.",
        "Non-uniform bore of glass tube A or temperature drift during rapid compression.",
      ]}
      discussion={[
        "At room temperature and moderate pressures (~45–120 cm Hg), dry air closely follows the ideal isothermal Boyle law P·V = nRT.",
      ]}
      selfAssessment={[
        "Why must we wait a minute after raising the mercury reservoir before recording V?",
        "What does the slope of the P vs 1/V graph represent?",
      ]}
      vivaQuestions={[
        {
          id: "e11-q1",
          topic: "Graph Shapes",
          question: "At constant temperature, what are the shapes of the P vs V and P vs 1/V graphs for dry air?",
          options: [
            "P vs V is a rectangular hyperbola; P vs 1/V is a straight line through the origin.",
            "Both are straight lines.",
            "P vs V is a straight line; P vs 1/V is a circle.",
            "Both are horizontal lines.",
          ],
          correctIndex: 0,
          modelAnswer: "P = k/V gives a hyperbola on P–V axes and a straight line of slope k through the origin on P vs (1/V) axes.",
          explanation: "Direct consequence of Boyle's Law PV = k.",
        },
        {
          id: "e11-q2",
          topic: "Isothermal Condition",
          question: "Why should the trapped air be allowed to settle after changing mercury height h?",
          options: [
            "Compression warms and expansion cools the air; waiting restores constant room temperature.",
            "To let mercury freeze.",
            "To change atmospheric pressure H.",
            "To double the volume.",
          ],
          correctIndex: 0,
          modelAnswer: "Boyle's Law strictly requires constant temperature (isothermal process).",
          explanation: "Adiabatic heating during rapid compression temporarily inflates PV.",
        },
      ]}
      learningMode={learningMode}
      onChangeLearningMode={setLearningMode}
      guidedSteps={[
        {
          title: "Record Atmospheric Equilibrium (h = 0 cm)",
          instruction: "Record the baseline volume at h = 0 cm where P = H = 76.0 cm Hg.",
          hint: "Click 'Record (P, V) Reading' at h = 0.",
          isComplete: rows.length >= 1,
        },
        {
          title: "Compress & Expand Air Across 5 Pressures",
          instruction: "Slide Mercury Reservoir B both ABOVE (+h) and BELOW (−h) meniscus A and record ≥ 5 readings.",
          hint: `Recorded ${rows.length}/5 readings.`,
          isComplete: rows.length >= 5,
        },
        {
          title: "Verify Hyperbola (P vs V) & Straight Line (P vs 1/V)",
          instruction: "Inspect both dynamically plotted graphs below and check constancy of P·V.",
          hint: "Record ≥ 2 pressures to generate both graphs.",
          isComplete: reg !== null && rows.length >= 5,
        },
      ]}
      guidedCompleted={guidedDone}
      onCompleteGuided={() => setGuidedDone(true)}
      independentChallenge={{
        prompt: `With atmospheric pressure H = 76.0 cm Hg and current mercury height difference h = ${
          st.hCm >= 0 ? "+" : ""
        }${st.hCm} cm (Volume V = ${st.volumeCm3} cm³), compute Pressure P (cm Hg) and P·V.`,
        fields: [
          {
            key: "P",
            label: "Pressure P = H + h",
            unit: "cm Hg",
            expected: st.pressureCmHg,
            tolerance: 0.5,
            hint: `P = 76.0 + (${st.hCm}) = ${st.pressureCmHg} cm Hg.`,
          },
          {
            key: "PV",
            label: "Product P × V",
            unit: "cmHg·cm³",
            expected: st.pvProduct,
            tolerance: 15,
            hint: `${st.pressureCmHg} × ${st.volumeCm3} ≈ ${st.pvProduct}.`,
          },
        ],
      }}
      independentPassed={indDone}
      onIndependentPassed={() => {
        setIndDone(true);
        handleRecord();
      }}
      observationColumns={[
        { key: "h", label: "Diff h (cm)", align: "right" },
        { key: "P", label: "P = H±h (cmHg)", align: "right" },
        { key: "V", label: "Volume V (cm³)", align: "right" },
        { key: "invV", label: "1/V (cm⁻³)", align: "right" },
        { key: "pv", label: "P × V", align: "right" },
      ]}
      observationRows={obsRows}
      onDeleteRow={(id) => setRows((p) => p.filter((x) => x.id !== id))}
      onClearRows={() => setRows([])}
      minTrialsRecommended={5}
      graphs={graphs}
      calculations={
        meanPV && reg
          ? [
              {
                title: "Verification of Boyle's Constant (P × V)",
                formula: "P × V = constant = Slope of P vs 1/V",
                substitution: `Mean P·V across ${rows.length} readings = ${meanPV.toFixed(1)}; Graph Slope = ${reg.slope.toFixed(1)}`,
                result: `P · V ≈ ${meanPV.toFixed(1)} cm Hg·cm³ (R² = ${reg.rSquared.toFixed(4)})`,
              },
            ]
          : []
      }
      results={[
        {
          label: "Mean P × V Constant",
          value: meanPV ? `${meanPV.toFixed(1)} cmHg·cm³` : "Pending",
          subtext: reg ? `P vs 1/V Linearity R² = ${reg.rSquared.toFixed(4)}` : "Record ≥ 5 pressures",
          tone: "emerald",
        },
        {
          label: "Current Pressure & Volume",
          value: `${st.pressureCmHg} cmHg`,
          subtext: `Trapped Air V = ${st.volumeCm3} cm³`,
          tone: "blue",
        },
      ]}
      renderVirtualLab={() => (
        <div className="space-y-4">
          <ThreeLabCanvas
            badgeText="3D Boyle's Law Mercury Tube Apparatus (E11)"
            statusPill={`P = ${st.pressureCmHg} cm Hg • V = ${st.volumeCm3} cm³`}
            initialCamera={{ azimuth: 0.14, elevation: 0.12, distance: 9.0, lookAtY: 0.4 }}
            buildScene={(_scene, root) => {
              const stand = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.65, roughness: 0.35 });
              const glass = new THREE.MeshStandardMaterial({ color: 0xcffafe, transparent: true, opacity: 0.36, roughness: 0.1 });
              const hgMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, metalness: 0.96, roughness: 0.12 });
              const rulerMat = new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.55 });

              // Central Vertical Metre Scale Board
              const scaleBoard = new THREE.Mesh(new THREE.BoxGeometry(0.45, 5.4, 0.14), rulerMat);
              scaleBoard.position.set(0, 0.4, -0.15);
              root.add(scaleBoard);

              const base = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.25, 1.8), stand);
              base.position.set(0, -2.3, 0);
              root.add(base);

              // Closed Left Glass Tube A (Trapped Air at Top)
              const tubeA = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 4.2, 24), glass);
              tubeA.position.set(-0.9, 0.6, 0);
              root.add(tubeA);
              const capA = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.14, 24), stand);
              capA.position.set(-0.9, 2.75, 0);
              root.add(capA);

              const hgA = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 1.0, 20), hgMat);
              hgA.position.set(-0.9, -0.5, 0);
              root.add(hgA);

              // Movable Right Open Mercury Reservoir Tube B
              const tubeBGroup = new THREE.Group();
              tubeBGroup.position.set(0.9, 0.4, 0);
              root.add(tubeBGroup);
              const tubeB = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 3.2, 24), glass);
              tubeBGroup.add(tubeB);
              const hgB = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 1.8, 20), hgMat);
              hgB.position.y = -0.65;
              tubeBGroup.add(hgB);

              // Flexible U-Tube Base Connector
              const rubberMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.85 });
              const connector = new THREE.Mesh(new THREE.TorusGeometry(0.9, 0.12, 12, 28, Math.PI), rubberMat);
              connector.rotation.z = Math.PI;
              connector.position.set(0, -1.5, 0);
              root.add(connector);

              return () => {
                const cur = liveRef.current;
                // Trapped air occupies top of Tube A (from y = 2.68 downward proportional to V)
                const airLen = Math.max(0.7, Math.min(3.4, (cur.volumeCm3 / 32) * 3.1));
                const hgTopA = 2.68 - airLen;
                const hgLenA = Math.max(0.3, hgTopA - -1.5);
                hgA.scale.y = hgLenA;
                hgA.position.y = -1.5 + hgLenA / 2;

                // Tube B meniscus sits at hgTopA + hCm * 0.032
                tubeBGroup.position.y = hgTopA + cur.hCm * 0.032 - 0.25;
              };
            }}
          />

          <div className="bg-white rounded-2xl border border-slate-200 p-4 space-y-3">
            <div className="flex flex-wrap justify-between items-center gap-2 text-xs font-bold text-slate-700">
              <span>Slide Open Mercury Reservoir Tube B (H = {E11_ATM_H_CMHG} cm Hg):</span>
              <span className="font-mono text-indigo-700">
                h = {st.hCm >= 0 ? "+" : ""}
                {st.hCm} cm • P = {st.pressureCmHg} cm Hg • V = {st.volumeCm3} cm³
              </span>
            </div>
            <input
              type="range"
              min={-30}
              max={42}
              step={2}
              value={mercuryDiffHCm}
              onChange={(e) => setMercuryDiffHCm(Number(e.target.value))}
              className="w-full accent-blue-600 cursor-pointer"
            />
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap gap-1.5">
                {[-28, -14, 0, 14, 28, 40].map((h) => (
                  <button
                    key={h}
                    type="button"
                    onClick={() => setMercuryDiffHCm(h)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-mono font-bold cursor-pointer ${
                      mercuryDiffHCm === h ? "bg-slate-900 text-white" : "bg-slate-100 text-slate-700"
                    }`}
                  >
                    {h >= 0 ? `+${h}` : h} cm
                  </button>
                ))}
              </div>
              {learningMode === "guided" && (
                <button
                  type="button"
                  onClick={handleRecord}
                  className="px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black flex items-center gap-1 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" /> Record (P, V) Reading
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    />
  );
};

export default Exp11BoylesLaw;
