// experiments/physics12/Exp10ConvexLensUV.tsx
// Class 12 Physics E10: Focal Length of a Convex Lens by Plotting u-v and 1/u-1/v Graphs
// (NCERT E-10.pmd.pdf, pp. 1-9).

import React, { useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { Plus, CheckCircle2 } from "lucide-react";
import { PhysicsLabShell, LabObservationRow } from "../../framework/PhysicsLabShell";
import { ThreeLabCanvas } from "../../framework/ThreeLabCanvas";
import { PhysicsGraphSpec, computeLinearRegression } from "../../framework/PhysicsGraphEngine";
import { E10_TRUE_F_CM, computeConvexLensImage } from "./engines/opticsEngines";

interface E10Row {
  id: string;
  uMag: number;
  vCm: number;
  invU: number;
  invV: number;
  fCm: number;
}

export const Exp10ConvexLensUV: React.FC = () => {
  const [learningMode, setLearningMode] = useState<"guided" | "independent">("guided");
  const [uMagCm, setUMagCm] = useState<number>(25);
  const [imagePinCm, setImagePinCm] = useState<number>(35);
  const [guidedDone, setGuidedDone] = useState(false);
  const [indDone, setIndDone] = useState(false);
  const [rows, setRows] = useState<E10Row[]>([]);

  const opt = useMemo(() => computeConvexLensImage(uMagCm), [uMagCm]);
  const parallaxErr = opt.realImage ? Number((imagePinCm - opt.vCm).toFixed(2)) : 99;
  const noParallax = opt.realImage && Math.abs(parallaxErr) <= 0.4;

  const liveRef = useRef({ uMagCm, imagePinCm, trueV: opt.vCm });
  liveRef.current = { uMagCm, imagePinCm, trueV: opt.vCm };

  const handleRecord = () => {
    if (!opt.realImage) return;
    const v = Number(imagePinCm.toFixed(2));
    const f = Number(((uMagCm * v) / (uMagCm + v)).toFixed(2));
    setRows((p) => [
      ...p,
      { id: `c12e10-${Date.now()}`, uMag: uMagCm, vCm: v, invU: Number((1 / uMagCm).toFixed(4)), invV: Number((1 / v).toFixed(4)), fCm: f },
    ]);
  };

  const meanF = rows.length ? rows.reduce((a, b) => a + b.fCm, 0) / rows.length : null;
  const invPts = rows.map((r) => ({ x: r.invU, y: r.invV }));
  const regInv = computeLinearRegression(invPts);
  const fGraph = regInv && regInv.yIntercept > 0.01 ? 1 / regInv.yIntercept : null;

  const graphs: PhysicsGraphSpec[] = [
    {
      id: "c12-e10-uv",
      title: "Graph 1: |u| vs v Curve (Convex Lens)",
      xLabel: "Object Distance |u|",
      xUnit: "cm",
      yLabel: "Image Distance v",
      yUnit: "cm",
      mode: "curve",
      points: rows.map((r) => ({ x: r.uMag, y: r.vCm })),
      interpretation: () => "Symmetric hyperbola; the 45° line |u| = v intersects at (2f, 2f) = (30 cm, 30 cm) ⇒ f = 15.0 cm.",
    },
    {
      id: "c12-e10-inv",
      title: "Graph 2: 1/v vs 1/|u| Straight Line",
      xLabel: "1 / |u|",
      xUnit: "cm⁻¹",
      yLabel: "1 / v",
      yUnit: "cm⁻¹",
      mode: "linear",
      points: invPts,
      includeOrigin: true,
      interpretation: (r) =>
        r && r.yIntercept > 0
          ? `Straight line of slope ≈ −1 intercepts both axes at 1/f. Focal length f = ${(1 / r.yIntercept).toFixed(2)} cm.`
          : "Record ≥ 2 object positions (|u| > f).",
    },
  ];

  const obsRows: LabObservationRow[] = rows.map((r) => ({
    id: r.id,
    cells: { u: `−${r.uMag.toFixed(1)}`, v: `+${r.vCm.toFixed(1)}`, iu: r.invU.toFixed(4), iv: r.invV.toFixed(4), f: `+${r.fCm.toFixed(2)}` },
  }));

  return (
    <PhysicsLabShell
      experimentNumber={10}
      code="E10"
      sourcePdfRef="NCERT Class 12 Physics Lab Manual • E-10.pmd.pdf, pp. 1–9 (Manual pp. 77–85)"
      overviewSummary="Position an object needle and image needle on opposite sides of a 3D Double Convex Lens (f = +15 cm) on an optical bench, eliminate parallax, and plot u–v and 1/u–1/v graphs to determine focal length f."
      aim="To find the focal length of a convex lens by plotting graphs between u and v or between 1/u and 1/v."
      apparatus={[
        { name: "Double Convex Glass Lens in Holder", spec: "Focal length f = +15.0 cm" },
        { name: "150 cm Optical Bench & Two Optical Needles", spec: "Object needle left of lens; image needle right of lens" },
      ]}
      apparatusExplanation={[
        "A double convex lens converges paraxial rays from an object placed beyond F (|u| > 15 cm) to a real inverted image on the opposite side of the lens.",
      ]}
      theory={[
        "Thin Lens Formula (Cartesian Sign Convention): 1/v − 1/u = 1/f. With u = −|u| and v > 0, this becomes 1/v + 1/|u| = 1/f ⇒ f = (|u| · v) / (|u| + v).",
      ]}
      formulae={[
        { name: "Thin Lens Formula", formula: "1/f = 1/v − 1/u  ⇒  f = (|u| v) / (|u| + v)", units: "cm" },
      ]}
      procedure={[
        "Mount the double convex lens at the center of the optical bench and place the object needle at |u| > 15 cm (e.g., 20, 25, 30, 40, 50 cm).",
        "Slide the image needle on the opposite side until its upright tip coincides with the inverted real image with ZERO parallax.",
        "Record u, v, 1/|u|, 1/v across ≥ 4 positions and analyze both u–v and 1/u–1/v graphs.",
      ]}
      precautions={[
        "Keep lens optical center and both needle tips strictly collinear at the same horizontal height.",
        "Never place the object closer than 15 cm (inside focus) when searching for a real image.",
      ]}
      sourcesOfError={[
        "Index correction error between upright bases and lens optical center.",
        "Residual parallax error.",
      ]}
      discussion={[
        "Minimum distance between an object and its real image formed by a convex lens is strictly 4f (= 60 cm when f = 15 cm), occurring symmetrically at u = −2f, v = +2f.",
      ]}
      selfAssessment={[
        "What is the minimum separation between an object and its real image for a convex lens of focal length f?",
      ]}
      vivaQuestions={[
        {
          id: "c12e10-q1",
          topic: "Minimum Object-Image Distance",
          question: "For a convex lens of focal length f = 15 cm, what is the minimum possible distance between a real object and its real image?",
          options: ["4f = 60 cm", "2f = 30 cm", "f = 15 cm", "Zero"],
          correctIndex: 0,
          modelAnswer: "Minimum separation D_min = 4f = 60 cm, achieved when |u| = v = 2f = 30 cm.",
          explanation: "If D < 4f, the quadratic u² − Du + Df = 0 has no real roots.",
        },
      ]}
      learningMode={learningMode}
      onChangeLearningMode={setLearningMode}
      guidedSteps={[
        { title: "Align Real Image at |u| = 25 cm", instruction: "Slide the right-hand Image Pin until parallax vanishes.", hint: `True v = +${opt.vCm} cm.`, isComplete: noParallax },
        { title: "Record ≥ 4 Conjugate (u, v) Pairs", instruction: "Vary |u| across 20, 25, 30, 45 cm, remove parallax each time, and record.", hint: `Recorded ${rows.length}/4 pairs.`, isComplete: rows.length >= 4 },
        { title: "Verify Focal Length from Graphs", instruction: "Inspect the u–v hyperbola and 1/v vs 1/|u| straight line below.", hint: "Record ≥ 2 trials.", isComplete: fGraph !== null && rows.length >= 4 },
      ]}
      guidedCompleted={guidedDone}
      onCompleteGuided={() => setGuidedDone(true)}
      independentChallenge={{
        prompt: `For u = −${uMagCm} cm and real image v = +${opt.vCm} cm, calculate Convex Lens Focal Length f (cm).`,
        fields: [
          { key: "f", label: "Focal Length f", unit: "cm", expected: E10_TRUE_F_CM, tolerance: 0.4, hint: `f = (${uMagCm} × ${opt.vCm}) / (${uMagCm} + ${opt.vCm}) = +15.0 cm.` },
        ],
      }}
      independentPassed={indDone}
      onIndependentPassed={() => { setIndDone(true); handleRecord(); }}
      observationColumns={[
        { key: "u", label: "u (cm)", align: "right" },
        { key: "v", label: "v (cm)", align: "right" },
        { key: "iu", label: "1/|u| (cm⁻¹)", align: "right" },
        { key: "iv", label: "1/v (cm⁻¹)", align: "right" },
        { key: "f", label: "f (cm)", align: "right" },
      ]}
      observationRows={obsRows}
      onDeleteRow={(id) => setRows((p) => p.filter((x) => x.id !== id))}
      onClearRows={() => setRows([])}
      minTrialsRecommended={4}
      graphs={graphs}
      calculations={
        meanF
          ? [{ title: "Mean Focal Length of Convex Lens", formula: "1/f = 1/v − 1/u", substitution: `Mean f = +${meanF.toFixed(2)} cm${fGraph ? ` • Graph 1/intercept = +${fGraph.toFixed(2)} cm` : ""}`, result: `f = +${meanF.toFixed(2)} cm` }]
          : []
      }
      results={[
        { label: "Focal Length (f)", value: meanF ? `+${meanF.toFixed(2)} cm` : "Pending", subtext: fGraph ? `From 1/u–1/v graph: +${fGraph.toFixed(2)} cm` : "Record ≥ 4 pairs", tone: "emerald" },
        { label: "Parallax Alignment", value: noParallax ? "NO PARALLAX ✓" : `Offset: ${parallaxErr} cm`, subtext: `u = −${uMagCm} cm, v = +${imagePinCm.toFixed(1)} cm`, tone: "blue" },
      ]}
      renderVirtualLab={() => (
        <div className="space-y-4">
          <ThreeLabCanvas
            badgeText="3D Convex Lens Optical Bench (Class 12 E10)"
            statusPill={noParallax ? `NO PARALLAX! v = +${imagePinCm.toFixed(1)} cm` : `Parallax: ${parallaxErr} cm`}
            initialCamera={{ azimuth: 0.16, elevation: 0.22, distance: 9.4, lookAtY: 0.1 }}
            buildScene={(_scene, root) => {
              const rail = new THREE.Mesh(new THREE.BoxGeometry(7.6, 0.22, 0.6), new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.7 }));
              rail.position.y = -1.2;
              root.add(rail);

              // Biconvex Glass Lens centered at x = 0
              const lens = new THREE.Mesh(
                new THREE.SphereGeometry(0.95, 28, 24),
                new THREE.MeshStandardMaterial({ color: 0x7dd3fc, transparent: true, opacity: 0.52, roughness: 0.08, metalness: 0.15 })
              );
              lens.scale.set(0.24, 1.0, 1.0);
              lens.position.set(0, 0.05, 0);
              root.add(lens);

              const objPin = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 1.3, 14), new THREE.MeshStandardMaterial({ color: 0x3b82f6 }));
              const imgPin = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 1.3, 14), new THREE.MeshStandardMaterial({ color: 0x10b981 }));
              const realGhost = new THREE.Mesh(
                new THREE.CylinderGeometry(0.045, 0.045, 1.1, 14),
                new THREE.MeshStandardMaterial({ color: 0xf59e0b, emissive: 0xd97706, emissiveIntensity: 0.55, transparent: true, opacity: 0.85 })
              );
              root.add(objPin, imgPin, realGhost);

              // Principal & Central Optical Rays
              const rayGeo = new THREE.BufferGeometry();
              root.add(new THREE.Line(rayGeo, new THREE.LineBasicMaterial({ color: 0xfef08a })));

              return () => {
                const cur = liveRef.current;
                const scale = 3.2 / 65;
                const ox = -cur.uMagCm * scale;
                const ix = cur.trueV * scale;
                objPin.position.set(ox, -0.45, 0);
                imgPin.position.set(cur.imagePinCm * scale, -0.45, 0.14);
                realGhost.position.set(ix, 0.75, 0);
                rayGeo.setFromPoints([
                  new THREE.Vector3(ox, 0.2, 0),
                  new THREE.Vector3(0, 0.2, 0),
                  new THREE.Vector3(ix, -0.25, 0),
                ]);
              };
            }}
          />

          <div className="bg-white rounded-2xl border border-slate-200 p-4 space-y-3">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <div className="flex justify-between text-xs font-bold text-slate-700 mb-1">
                  <span>Object Needle Left of Lens |u|</span>
                  <span className="font-mono text-blue-700">u = −{uMagCm} cm</span>
                </div>
                <input type="range" min={19} max={55} step={1} value={uMagCm} onChange={(e) => setUMagCm(Number(e.target.value))} className="w-full accent-blue-600 cursor-pointer" />
              </div>
              <div>
                <div className="flex justify-between text-xs font-bold text-slate-700 mb-1">
                  <span>Image Needle Right of Lens v</span>
                  <span className="font-mono text-emerald-700">v = +{imagePinCm.toFixed(1)} cm</span>
                </div>
                <input type="range" min={18} max={68} step={0.2} value={imagePinCm} onChange={(e) => setImagePinCm(parseFloat(e.target.value))} className="w-full accent-emerald-600 cursor-pointer" />
              </div>
            </div>
            <div className="flex justify-end gap-2">
              {learningMode === "guided" && (
                <button type="button" onClick={() => setImagePinCm(opt.vCm)} className="px-3 py-1.5 rounded-xl bg-slate-100 text-xs font-bold flex items-center gap-1 cursor-pointer">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /> Remove Parallax (v = +{opt.vCm} cm)
                </button>
              )}
              {learningMode === "guided" && noParallax && (
                <button type="button" onClick={handleRecord} className="px-3.5 py-1.5 rounded-xl bg-emerald-600 text-white text-xs font-black flex items-center gap-1 cursor-pointer">
                  <Plus className="w-3.5 h-3.5" /> Record (u, v) Pair
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    />
  );
};

export default Exp10ConvexLensUV;
