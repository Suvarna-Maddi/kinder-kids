// experiments/physics12/Exp09ConcaveMirrorUV.tsx
// Class 12 Physics E9: Value of v for Different Values of u for a Concave Mirror
// and Determination of Focal Length (NCERT E-8-9.pmd.pdf, pp. 5-12).

import React, { useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { Plus, CheckCircle2 } from "lucide-react";
import { PhysicsLabShell, LabObservationRow } from "../../framework/PhysicsLabShell";
import { ThreeLabCanvas } from "../../framework/ThreeLabCanvas";
import { PhysicsGraphSpec, computeLinearRegression } from "../../framework/PhysicsGraphEngine";
import { E9_TRUE_F_CM, computeConcaveMirrorImage } from "./engines/opticsEngines";

interface E9Row {
  id: string;
  uMag: number;
  vMag: number;
  invU: number;
  invV: number;
  fCm: number;
}

export const Exp09ConcaveMirrorUV: React.FC = () => {
  const [learningMode, setLearningMode] = useState<"guided" | "independent">("guided");
  const [uMagCm, setUMagCm] = useState<number>(25);
  const [imagePinCm, setImagePinCm] = useState<number>(35);
  const [guidedDone, setGuidedDone] = useState(false);
  const [indDone, setIndDone] = useState(false);
  const [rows, setRows] = useState<E9Row[]>([]);

  const opt = useMemo(() => computeConcaveMirrorImage(uMagCm), [uMagCm]);
  const parallaxErrCm = opt.realImage ? Number((imagePinCm - opt.vMagCm).toFixed(2)) : 99;
  const noParallax = opt.realImage && Math.abs(parallaxErrCm) <= 0.4;

  const liveRef = useRef({ uMagCm, imagePinCm, trueV: opt.vMagCm });
  liveRef.current = { uMagCm, imagePinCm, trueV: opt.vMagCm };

  const handleRecord = () => {
    if (!opt.realImage) return;
    const v = Number(imagePinCm.toFixed(2));
    const f = Number(((uMagCm * v) / (uMagCm + v)).toFixed(2));
    setRows((p) => [
      ...p,
      { id: `c12e9-${Date.now()}`, uMag: uMagCm, vMag: v, invU: Number((1 / uMagCm).toFixed(4)), invV: Number((1 / v).toFixed(4)), fCm: f },
    ]);
  };

  const meanF = rows.length ? rows.reduce((a, b) => a + b.fCm, 0) / rows.length : null;
  const invPts = rows.map((r) => ({ x: r.invU, y: r.invV }));
  const regInv = computeLinearRegression(invPts);
  const fFromGraph = regInv && regInv.yIntercept > 0.01 ? 1 / regInv.yIntercept : null;

  const graphs: PhysicsGraphSpec[] = [
    {
      id: "c12-e9-uv",
      title: "Graph 1: |u| vs |v| Curve (Concave Mirror)",
      xLabel: "Object Distance |u|",
      xUnit: "cm",
      yLabel: "Image Distance |v|",
      yUnit: "cm",
      mode: "curve",
      points: rows.map((r) => ({ x: r.uMag, y: r.vMag })),
      includeOrigin: false,
      interpretation: () => "Symmetric rectangular hyperbola; where u = v = 2f (30 cm), the bisector gives f = u/2 = 15.0 cm.",
    },
    {
      id: "c12-e9-inv",
      title: "Graph 2: 1/|v| vs 1/|u| Straight Line",
      xLabel: "1 / |u|",
      xUnit: "cm⁻¹",
      yLabel: "1 / |v|",
      yUnit: "cm⁻¹",
      mode: "linear",
      points: invPts,
      includeOrigin: true,
      interpretation: (r) =>
        r && r.yIntercept > 0
          ? `Straight line of slope ≈ −1 intercepts both axes at 1/f. Focal length f = 1 / y-intercept = ${(1 / r.yIntercept).toFixed(2)} cm.`
          : "Record ≥ 2 object positions (u > f).",
    },
  ];

  const obsRows: LabObservationRow[] = rows.map((r) => ({
    id: r.id,
    cells: { u: `−${r.uMag.toFixed(1)}`, v: `−${r.vMag.toFixed(1)}`, iu: r.invU.toFixed(4), iv: r.invV.toFixed(4), f: `−${r.fCm.toFixed(2)}` },
  }));

  return (
    <PhysicsLabShell
      experimentNumber={9}
      code="E9"
      sourcePdfRef="NCERT Class 12 Physics Lab Manual • E-8-9.pmd.pdf, pp. 5–12 (Manual pp. 69–76)"
      overviewSummary="Position an object needle and image needle on a 3D Optical Bench in front of a Concave Mirror (f = −15 cm), remove parallax tip-to-tip, and plot both u–v and 1/u–1/v graphs to determine focal length f."
      aim="To find the value of ‘v’ for different values of ‘u’ in case of concave mirror and to find the focal length."
      apparatus={[
        { name: "Optical Bench (150 cm) with Sliding Uprights", spec: "Graduated metre rail supporting mirror holder and two optical needles" },
        { name: "Spherical Concave Mirror", spec: "Focal length f = −15.0 cm (Radius of curvature R = 30.0 cm)" },
      ]}
      apparatusExplanation={[
        "When the object needle lies beyond focal point F (|u| > 15 cm), the concave mirror forms a real, inverted image in front of the mirror.",
        "Adjust the image needle until its upright tip meets the inverted image tip with ZERO parallax (both move together when viewing sideways).",
      ]}
      theory={[
        "Mirror Formula (Cartesian Sign Convention): 1/v + 1/u = 1/f, where u < 0, v < 0, f < 0 for a real image formed by a concave mirror.",
        "Plotting 1/|v| vs 1/|u| yields a straight line of slope −1 whose x- and y-intercepts both equal 1/|f|.",
      ]}
      formulae={[
        { name: "Mirror Formula", formula: "1/f = 1/v + 1/u  ⇒  f = (u v) / (u + v)", units: "cm" },
      ]}
      procedure={[
        "Place the concave mirror at 0 cm on the optical bench and place the object needle beyond F (e.g., |u| = 20, 25, 30, 40, 50 cm).",
        "Slide the image needle until the parallax indicator confirms tip-to-tip coincidence (no parallax).",
        "Record u, v, 1/u, 1/v across ≥ 4 object distances and inspect both u–v and 1/u–1/v graphs.",
      ]}
      precautions={[
        "Keep tips of both needles and pole of the concave mirror strictly at the same horizontal height.",
        "Always check parallax from at least 30 cm behind the image needle.",
      ]}
      sourcesOfError={[
        "Index error between optical bench upright markers and true mirror pole.",
        "Residual parallax error when aligning tips.",
      ]}
      discussion={[
        "When |u| = 2f = 30 cm (center of curvature C), the real inverted image forms right on top of the object needle itself (|v| = 30 cm, magnification m = −1).",
      ]}
      selfAssessment={[
        "What happens to the image when the object pin is placed inside the focal point (|u| < 15 cm)?",
      ]}
      vivaQuestions={[
        {
          id: "c12e9-q1",
          topic: "Sign Convention",
          question: "According to the New Cartesian sign convention, what are the signs of u, v, and f for a real image formed by a concave mirror?",
          options: ["All three (u, v, f) are negative", "All three are positive", "u negative, v and f positive", "Only f is negative"],
          correctIndex: 0,
          modelAnswer: "Because incident rays travel left-to-right toward the mirror, object, real image, and focus all lie on the negative side in front of the mirror.",
          explanation: "Standard NCERT New Cartesian sign convention.",
        },
      ]}
      learningMode={learningMode}
      onChangeLearningMode={setLearningMode}
      guidedSteps={[
        { title: "Remove Parallax at |u| = 25 cm", instruction: "Slide Image Needle until No-Parallax Alignment is achieved.", hint: `True |v| at |u|=25 cm is ${opt.vMagCm} cm.`, isComplete: noParallax },
        { title: "Record ≥ 4 Object Distances (20–50 cm)", instruction: "Vary |u| across 4 positions (e.g., 20, 25, 30, 45 cm), remove parallax each time, and record.", hint: `Recorded ${rows.length}/4 positions.`, isComplete: rows.length >= 4 },
        { title: "Verify f from 1/u vs 1/v Graph", instruction: "Check the dynamically plotted hyperbola and 1/u–1/v straight line below.", hint: "Record ≥ 2 trials for graphs.", isComplete: fFromGraph !== null && rows.length >= 4 },
      ]}
      guidedCompleted={guidedDone}
      onCompleteGuided={() => setGuidedDone(true)}
      independentChallenge={{
        prompt: `For object distance u = −${uMagCm} cm and no-parallax image distance v = −${opt.vMagCm} cm, compute focal length |f| = |uv/(u+v)| (cm).`,
        fields: [
          { key: "f", label: "Focal Length Magnitude |f|", unit: "cm", expected: E9_TRUE_F_CM, tolerance: 0.4, hint: `(${uMagCm} × ${opt.vMagCm}) / (${uMagCm} + ${opt.vMagCm}) = 15.0 cm.` },
        ],
      }}
      independentPassed={indDone}
      onIndependentPassed={() => { setIndDone(true); handleRecord(); }}
      observationColumns={[
        { key: "u", label: "u (cm)", align: "right" },
        { key: "v", label: "v (cm)", align: "right" },
        { key: "iu", label: "1/|u| (cm⁻¹)", align: "right" },
        { key: "iv", label: "1/|v| (cm⁻¹)", align: "right" },
        { key: "f", label: "f (cm)", align: "right" },
      ]}
      observationRows={obsRows}
      onDeleteRow={(id) => setRows((p) => p.filter((x) => x.id !== id))}
      onClearRows={() => setRows([])}
      minTrialsRecommended={4}
      graphs={graphs}
      calculations={
        meanF
          ? [{ title: "Focal Length of Concave Mirror", formula: "1/f = 1/v + 1/u", substitution: `Mean |f| = ${meanF.toFixed(2)} cm${fFromGraph ? ` • Graph 1/intercept = ${fFromGraph.toFixed(2)} cm` : ""}`, result: `f = −${meanF.toFixed(2)} cm` }]
          : []
      }
      results={[
        { label: "Focal Length (f)", value: meanF ? `−${meanF.toFixed(2)} cm` : "Pending", subtext: fFromGraph ? `From 1/u–1/v graph: −${fFromGraph.toFixed(2)} cm` : "Record ≥ 4 positions", tone: "emerald" },
        { label: "Parallax Status", value: noParallax ? "NO PARALLAX ✓" : `Offset: ${parallaxErrCm > 0 ? "+" : ""}${parallaxErrCm} cm`, subtext: `u = −${uMagCm} cm`, tone: "blue" },
      ]}
      renderVirtualLab={() => (
        <div className="space-y-4">
          <ThreeLabCanvas
            badgeText="3D Concave Mirror Optical Bench (Class 12 E9)"
            statusPill={noParallax ? `NO PARALLAX! v = −${imagePinCm.toFixed(1)} cm` : `Parallax Offset: ${parallaxErrCm} cm`}
            initialCamera={{ azimuth: 0.24, elevation: 0.24, distance: 9.2, lookAtY: 0.1 }}
            buildScene={(_scene, root) => {
              const rail = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.22, 0.6), new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.7 }));
              rail.position.y = -1.2;
              root.add(rail);

              // Concave Mirror Dish at right end (x = +3.0)
              const mirror = new THREE.Mesh(
                new THREE.SphereGeometry(1.5, 28, 20, 0, Math.PI * 2, 0, 0.55),
                new THREE.MeshStandardMaterial({ color: 0xbae6fd, metalness: 0.92, roughness: 0.08, side: THREE.DoubleSide })
              );
              mirror.rotation.z = Math.PI / 2;
              mirror.position.set(1.6, 0.1, 0);
              root.add(mirror);

              // Object Needle (blue) & Image Needle (emerald)
              const objPin = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 1.3, 14), new THREE.MeshStandardMaterial({ color: 0x3b82f6 }));
              const imgPin = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 1.3, 14), new THREE.MeshStandardMaterial({ color: 0x10b981 }));
              // Real Inverted Image Ghost (amber glowing pin hanging down at trueV!)
              const realImgGhost = new THREE.Mesh(
                new THREE.CylinderGeometry(0.045, 0.045, 1.1, 14),
                new THREE.MeshStandardMaterial({ color: 0xf59e0b, emissive: 0xd97706, emissiveIntensity: 0.55, transparent: true, opacity: 0.85 })
              );
              root.add(objPin, imgPin, realImgGhost);

              return () => {
                const cur = liveRef.current;
                const toX = (distCm: number) => 3.0 - (distCm / 65) * 5.8;
                objPin.position.set(toX(cur.uMagCm), -0.45, 0);
                imgPin.position.set(toX(cur.imagePinCm), -0.45, 0.15);
                realImgGhost.position.set(toX(cur.trueV), 0.75, 0);
              };
            }}
          />

          <div className="bg-white rounded-2xl border border-slate-200 p-4 space-y-3">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <div className="flex justify-between text-xs font-bold text-slate-700 mb-1">
                  <span>Object Needle Distance |u|</span>
                  <span className="font-mono text-blue-700">u = −{uMagCm} cm</span>
                </div>
                <input type="range" min={19} max={55} step={1} value={uMagCm} onChange={(e) => setUMagCm(Number(e.target.value))} className="w-full accent-blue-600 cursor-pointer" />
              </div>
              <div>
                <div className="flex justify-between text-xs font-bold text-slate-700 mb-1">
                  <span>Image Needle Distance |v| (Remove Parallax)</span>
                  <span className="font-mono text-emerald-700">v = −{imagePinCm.toFixed(1)} cm</span>
                </div>
                <input type="range" min={18} max={68} step={0.2} value={imagePinCm} onChange={(e) => setImagePinCm(parseFloat(e.target.value))} className="w-full accent-emerald-600 cursor-pointer" />
              </div>
            </div>

            <div className="flex justify-end gap-2">
              {learningMode === "guided" && (
                <button type="button" onClick={() => setImagePinCm(opt.vMagCm)} className="px-3 py-1.5 rounded-xl bg-slate-100 text-xs font-bold flex items-center gap-1 cursor-pointer">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /> Remove Parallax (v = −{opt.vMagCm} cm)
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

export default Exp09ConcaveMirrorUV;
