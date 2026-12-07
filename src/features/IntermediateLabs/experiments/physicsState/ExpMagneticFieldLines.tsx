// experiments/physicsState/ExpMagneticFieldLines.tsx
// Official BIEAP Exp 14 (Book pp. 67-70 / PDF pp. 75-78) & TGBIE Class 12 Plan #6:
// Mapping Combined Magnetic Field Lines of a Bar Magnet + Earth's Field & Locating Neutral Points.

import React, { useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { Compass, Plus, RotateCcw } from "lucide-react";
import { PhysicsLabShell, LabObservationRow } from "../../framework/PhysicsLabShell";
import { ThreeLabCanvas } from "../../framework/ThreeLabCanvas";

const B_H = 0.38e-4; // Official BIEAP value: 0.38 × 10^-4 T
const MU0_OVER_4PI = 1e-7;
const MAGNET_HALF_L = 0.03; // 3 cm half-length (6 cm short bar magnet)
const TRUE_M = 0.48; // A·m^2

interface NullRow {
  id: string;
  orientation: "N-S (Axial)" | "N-N (Equatorial)";
  dCm: number;
  momentM: number;
}

export const ExpMagneticFieldLines: React.FC = () => {
  const [learningMode, setLearningMode] = useState<"guided" | "independent">("guided");
  const [orientation, setOrientation] = useState<"NS" | "NN">("NS");
  const [probeXCm, setProbeXCm] = useState<number>(0);
  const [probeZCm, setProbeZCm] = useState<number>(14);
  const [guidedDone, setGuidedDone] = useState(false);
  const [indDone, setIndDone] = useState(false);
  const [rows, setRows] = useState<NullRow[]>([]);

  // Compute exact dipole + Earth field at probe position (cm -> m)
  const fieldState = useMemo(() => {
    const x = probeXCm / 100;
    const z = probeZCm / 100; // +z = Geographic North
    const poleSign = orientation === "NS" ? -1 : 1; // NS => North pole points South (-z)
    const zn = poleSign * MAGNET_HALF_L;
    const zs = -poleSign * MAGNET_HALF_L;
    const mPole = TRUE_M / (2 * MAGNET_HALF_L);

    const rn2 = Math.max(0.0004, x * x + (z - zn) * (z - zn));
    const rs2 = Math.max(0.0004, x * x + (z - zs) * (z - zs));
    const rn3 = Math.pow(rn2, 1.5);
    const rs3 = Math.pow(rs2, 1.5);

    const bx = MU0_OVER_4PI * mPole * (x / rn3 - x / rs3);
    const bz = MU0_OVER_4PI * mPole * ((z - zn) / rn3 - (z - zs) / rs3) + B_H;
    const magT = Math.hypot(bx, bz);
    const angleRad = Math.atan2(bx, bz);
    const isNearNull = magT < 0.08e-4;
    return { bx, bz, magT, angleRad, isNearNull };
  }, [orientation, probeXCm, probeZCm]);

  // Theoretical neutral point distance d (cm)
  const expectedNullCm = useMemo(() => {
    // Solve numerically along axis (NS) or equator (NN)
    let bestD = 12;
    let bestErr = 1e9;
    for (let d = 5; d <= 25; d += 0.1) {
      const dm = d / 100;
      const bMag =
        orientation === "NS"
          ? MU0_OVER_4PI * ((2 * TRUE_M * dm) / Math.pow(dm * dm - MAGNET_HALF_L * MAGNET_HALF_L, 2))
          : MU0_OVER_4PI * (TRUE_M / Math.pow(dm * dm + MAGNET_HALF_L * MAGNET_HALF_L, 1.5));
      const err = Math.abs(bMag - B_H);
      if (err < bestErr) {
        bestErr = err;
        bestD = d;
      }
    }
    return Number(bestD.toFixed(1));
  }, [orientation]);

  const probeDistCm = Number(Math.hypot(probeXCm, probeZCm).toFixed(1));
  const calculatedM = useMemo(() => {
    const dm = Math.max(0.05, probeDistCm / 100);
    if (orientation === "NS") {
      return (B_H * Math.pow(dm * dm - MAGNET_HALF_L * MAGNET_HALF_L, 2)) / (2 * MU0_OVER_4PI * dm);
    }
    return (B_H * Math.pow(dm * dm + MAGNET_HALF_L * MAGNET_HALF_L, 1.5)) / MU0_OVER_4PI;
  }, [orientation, probeDistCm]);

  const liveRef = useRef({ orientation, probeXCm, probeZCm, angleRad: fieldState.angleRad, isNearNull: fieldState.isNearNull });
  liveRef.current = { orientation, probeXCm, probeZCm, angleRad: fieldState.angleRad, isNearNull: fieldState.isNearNull };

  const handleRecord = () => {
    setRows((p) => [
      ...p,
      {
        id: `mag-${Date.now()}`,
        orientation: orientation === "NS" ? "N-S (Axial)" : "N-N (Equatorial)",
        dCm: probeDistCm,
        momentM: Number(calculatedM.toFixed(3)),
      },
    ]);
  };

  const obsRows: LabObservationRow[] = rows.map((r) => ({
    id: r.id,
    cells: { orient: r.orientation, d: r.dCm.toFixed(1), bh: "0.38 × 10⁻⁴", m: r.momentM.toFixed(3) },
  }));

  return (
    <PhysicsLabShell
      experimentNumber={14}
      code="BIEAP-E14 / TGBIE-#6"
      sourcePdfRef="BIEAP Physics Lab Manual (Reprint 2023) Exp 14, Book pp. 67–70 (PDF pp. 75–78) • TGBIE Class 12 Annual Plan #6"
      overviewSummary="Align a bar magnet along the magnetic meridian on a 3D drawing board (N→S for axial null points or N→N for equatorial null points), sweep the 3D plotting compass to map field lines and locate neutral points where resultant B ≈ 0, and calculate Magnetic Moment M."
      aim="To draw the combined magnetic field lines due to a bar magnet and Earth's magnetic field and to find the magnetic moment of the bar magnet by locating neutral points."
      apparatus={[
        { name: "Short Bar Magnet (2l = 6.0 cm)", spec: "Placed symmetrically along magnetic meridian" },
        { name: "Magnetic Plotting Compass", spec: "Indicates resultant field direction (B_magnet + B_H)" },
        { name: "Drawing Board, White Sheet & Scale", spec: "Horizontal Earth's field B_H = 0.38 × 10⁻⁴ T" },
      ]}
      apparatusExplanation={[
        "With North pole pointing South (N→S), the axial magnet field opposes Earth's B_H, producing two neutral points on the axial line.",
        "With North pole pointing North (N→N), the equatorial magnet field opposes Earth's B_H, producing two neutral points on the equatorial bisector.",
      ]}
      theory={[
        "At a neutral point, horizontal magnetic field of the bar magnet equals and opposes Earth's horizontal magnetic field B_H = 0.38 × 10⁻⁴ T.",
        "Axial (N→S): (μ₀/4π) [2Md / (d² − l²)²] = B_H. Equatorial (N→N): (μ₀/4π) [M / (d² + l²)^(3/2)] = B_H.",
      ]}
      formulae={[
        { name: "Axial Null Point (N→S)", formula: "M = (4π/μ₀) · B_H · (d² − l²)² / (2d)", units: "A·m²" },
        { name: "Equatorial Null Point (N→N)", formula: "M = (4π/μ₀) · B_H · (d² + l²)^(3/2)", units: "A·m²" },
      ]}
      procedure={[
        "Choose magnet orientation (N→S for axial neutral points, or N→N for equatorial neutral points).",
        "Move the compass probe sliders (X and North-South Z) across the board and watch the 3D needle follow resultant field lines.",
        "Locate the neutral point where resultant |B| drops below 8 μT (compass indicator turns emerald 'NULL POINT FOUND').",
        "Record neutral point distance d and compute Magnetic Moment M.",
      ]}
      precautions={[
        "Keep iron objects and stray magnets away from the board.",
        "Do not disturb board orientation once the magnetic meridian is drawn.",
      ]}
      sourcesOfError={[
        "Magnet axis slightly tilted relative to the true magnetic meridian.",
      ]}
      discussion={[
        "Magnetic field lines never intersect because a single point cannot have two simultaneous resultant directions.",
      ]}
      selfAssessment={[
        "Where do neutral points lie when the North pole of a bar magnet points towards Geographic North?",
      ]}
      vivaQuestions={[
        {
          id: "mag-q1",
          topic: "Neutral Points",
          question: "When a bar magnet is placed in the magnetic meridian with its North pole pointing Geographic South, the neutral points lie on the:",
          options: ["Equatorial line", "Axial line", "45° diagonal", "Magnet surface"],
          correctIndex: 1,
          modelAnswer: "Axial line.",
          explanation: "Along the axis of a N→S bar magnet, the magnet's field points South, directly cancelling Earth's northward B_H.",
        },
      ]}
      learningMode={learningMode}
      onChangeLearningMode={setLearningMode}
      guidedSteps={[
        { title: "Select Magnet Orientation", instruction: "Start with N→S (Axial Null Points) or toggle to N→N (Equatorial Null Points).", hint: "For N→S, keep X = 0 cm and sweep Z toward ±14 cm.", isComplete: true },
        { title: "Locate a Neutral Point", instruction: "Move the 3D compass until Resultant |B| drops near 0 μT (Null Point badge glows green).", hint: orientation === "NS" ? `Try X = 0 cm, Z = ±${expectedNullCm} cm.` : `Try Z = 0 cm, X = ±${expectedNullCm} cm.`, isComplete: fieldState.isNearNull || rows.length >= 1 },
        { title: "Record Distance d & Compute M", instruction: "Click 'Record Null Point' to save distance d and calculated Magnetic Moment M.", hint: "Test both N→S and N→N orientations to verify both give M ≈ 0.48 A·m².", isComplete: rows.length >= 1 },
      ]}
      guidedCompleted={guidedDone}
      onCompleteGuided={() => setGuidedDone(true)}
      independentChallenge={{
        prompt: "Locate the neutral point and determine the Magnetic Moment M (A·m²) of the bar magnet.",
        fields: [{ key: "m", label: "Magnetic Moment M", unit: "A·m²", expected: TRUE_M, tolerance: 0.06, hint: `Expected null distance for ${orientation === "NS" ? "N→S" : "N→N"} is d ≈ ${expectedNullCm} cm.` }],
      }}
      independentPassed={indDone}
      onIndependentPassed={() => setIndDone(true)}
      renderVirtualLab={() => (
        <div className="space-y-3">
          <ThreeLabCanvas
            badgeText="3D Magnetic Field Mapping Board"
            statusPill={`|B| = ${(fieldState.magT * 1e6).toFixed(1)} μT ${fieldState.isNearNull ? "• NULL POINT FOUND!" : ""}`}
            initialCamera={{ azimuth: 0.12, elevation: 0.78, distance: 7.8, lookAtY: -0.4 }}
            buildScene={(_scene, root) => {
              // Wooden drawing board + white paper
              const board = new THREE.Mesh(
                new THREE.BoxGeometry(6.4, 0.25, 5.4),
                new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.7 })
              );
              board.position.y = -1.3;
              root.add(board);
              const paper = new THREE.Mesh(
                new THREE.PlaneGeometry(5.8, 4.8),
                new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.9 })
              );
              paper.rotation.x = -Math.PI / 2;
              paper.position.y = -1.16;
              root.add(paper);

              // Bar magnet (Red North, Blue South)
              const magnet = new THREE.Group();
              const northHalf = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.2, 0.65), new THREE.MeshStandardMaterial({ color: 0xdc2626 }));
              northHalf.position.z = 0.325;
              const southHalf = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.2, 0.65), new THREE.MeshStandardMaterial({ color: 0x2563eb }));
              southHalf.position.z = -0.325;
              magnet.add(northHalf, southHalf);
              magnet.position.y = -1.05;
              root.add(magnet);

              // Compass housing & needle
              const compass = new THREE.Group();
              const ring = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.34, 0.14, 24), new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.6 }));
              const dial = new THREE.Mesh(new THREE.CircleGeometry(0.28, 24), new THREE.MeshBasicMaterial({ color: 0xffffff }));
              dial.rotation.x = -Math.PI / 2;
              dial.position.y = 0.075;
              const needle = new THREE.Group();
              const nTip = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.24, 8), new THREE.MeshStandardMaterial({ color: 0xef4444 }));
              nTip.rotation.x = Math.PI / 2;
              nTip.position.z = 0.12;
              const sTip = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.24, 8), new THREE.MeshStandardMaterial({ color: 0x1e293b }));
              sTip.rotation.x = -Math.PI / 2;
              sTip.position.z = -0.12;
              needle.add(nTip, sTip);
              needle.position.y = 0.1;
              compass.add(ring, dial, needle);
              compass.position.y = -1.08;
              root.add(compass);

              return () => {
                magnet.rotation.y = liveRef.current.orientation === "NS" ? Math.PI : 0;
                compass.position.x = liveRef.current.probeXCm * 0.11;
                compass.position.z = -liveRef.current.probeZCm * 0.11; // North = -z on screen
                needle.rotation.y = liveRef.current.isNearNull ? performance.now() * 0.002 : -liveRef.current.angleRad;
                (ring.material as THREE.MeshStandardMaterial).color.set(liveRef.current.isNearNull ? 0x10b981 : 0x334155);
              };
            }}
          />

          <div className="grid grid-cols-1 md:grid-cols-4 gap-3 bg-slate-50 rounded-2xl p-3.5 border border-slate-200 items-end">
            <div className="flex gap-1.5">
              <button type="button" onClick={() => { setOrientation("NS"); setProbeXCm(0); setProbeZCm(12); }} className={`flex-1 py-2 rounded-xl text-xs font-black cursor-pointer ${orientation === "NS" ? "bg-indigo-600 text-white" : "bg-white border border-slate-300"}`}>
                N→S (Axial)
              </button>
              <button type="button" onClick={() => { setOrientation("NN"); setProbeZCm(0); setProbeXCm(10); }} className={`flex-1 py-2 rounded-xl text-xs font-black cursor-pointer ${orientation === "NN" ? "bg-indigo-600 text-white" : "bg-white border border-slate-300"}`}>
                N→N (Equat.)
              </button>
            </div>

            <div>
              <label className="text-[11px] font-black uppercase text-slate-500 block mb-1">Compass X (E–W): {probeXCm.toFixed(1)} cm</label>
              <input type="range" min={-20} max={20} step={0.5} value={probeXCm} onChange={(e) => setProbeXCm(Number(e.target.value))} className="w-full accent-indigo-600" />
            </div>

            <div>
              <label className="text-[11px] font-black uppercase text-slate-500 block mb-1">Compass Z (N–S): {probeZCm.toFixed(1)} cm</label>
              <input type="range" min={-20} max={20} step={0.5} value={probeZCm} onChange={(e) => setProbeZCm(Number(e.target.value))} className="w-full accent-indigo-600" />
            </div>

            <div className="flex justify-end gap-2">
              <button type="button" onClick={handleRecord} className="px-3.5 py-2 rounded-xl bg-emerald-600 text-white text-xs font-black flex items-center gap-1 cursor-pointer">
                <Plus className="w-3.5 h-3.5" /> Record Null Point
              </button>
              <button type="button" onClick={() => { setRows([]); setProbeXCm(0); setProbeZCm(14); }} className="px-2.5 py-2 rounded-xl bg-white border border-slate-300 text-slate-600 cursor-pointer">
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
          <div className={`rounded-xl px-3.5 py-2 text-xs font-bold flex items-center gap-2 border ${fieldState.isNearNull ? "bg-emerald-50 border-emerald-300 text-emerald-900" : "bg-white border-slate-200 text-slate-700"}`}>
            <Compass className="w-4 h-4 shrink-0" />
            <span>Distance from center d = <strong>{probeDistCm.toFixed(1)} cm</strong> • Resultant |B| = <strong>{(fieldState.magT * 1e6).toFixed(1)} μT</strong> {fieldState.isNearNull ? "— Neutral point located! Record this reading." : "— Sweep compass toward neutral point until |B| < 8 μT."}</span>
          </div>
        </div>
      )}
      observationColumns={[
        { key: "orient", label: "Magnet Orientation" },
        { key: "d", label: "Null Distance d (cm)", align: "right" },
        { key: "bh", label: "B_H (T)", align: "right" },
        { key: "m", label: "Magnetic Moment M (A·m²)", align: "right" },
      ]}
      observationRows={obsRows}
      onDeleteRow={(id) => setRows((p) => p.filter((r) => r.id !== id))}
      onClearRows={() => setRows([])}
      calculations={[
        {
          title: "Magnetic Moment from Neutral Point",
          formula: orientation === "NS" ? "M = (4π/μ₀) · B_H · (d² − l²)² / (2d)" : "M = (4π/μ₀) · B_H · (d² + l²)^(3/2)",
          substitution: `d = ${probeDistCm.toFixed(1)} cm, l = 3.0 cm, B_H = 0.38 × 10⁻⁴ T`,
          result: `M = ${calculatedM.toFixed(3)} A·m²`,
        },
      ]}
      results={[
        { label: "Expected Null Distance", value: `${expectedNullCm} cm`, subtext: orientation === "NS" ? "On Axial Line" : "On Equatorial Line", tone: "blue" },
        { label: "Computed Magnetic Moment", value: `${calculatedM.toFixed(3)} A·m²`, tone: "emerald" },
      ]}
    />
  );
};

export default ExpMagneticFieldLines;
