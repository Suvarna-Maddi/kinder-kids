// experiments/physics12/Exp11ConvexMirrorFocal.tsx
// Class 12 Physics E11: Determination of Focal Length of a Convex Mirror
// Using a Convex Lens (NCERT Experiments 11-13.pmd.pdf, pp. 1-6).

import React, { useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { Plus, CheckCircle2, Eye } from "lucide-react";
import { PhysicsLabShell, LabObservationRow } from "../../framework/PhysicsLabShell";
import { ThreeLabCanvas } from "../../framework/ThreeLabCanvas";
import { E11_CONVEX_MIRROR_TRUE_F_CM, computeConvexMirrorViaLens } from "./engines/opticsEngines";

interface E11Row {
  id: string;
  mirrorPosCm: number;
  centerPosCm: number;
  radiusCm: number;
  focalCm: number;
}

export const Exp11ConvexMirrorFocal: React.FC = () => {
  const [learningMode, setLearningMode] = useState<"guided" | "independent">("guided");
  const [lensPosCm, setLensPosCm] = useState<number>(36); // Object pin fixed at 10 cm => u = 26 cm
  const [mirrorInserted, setMirrorInserted] = useState(true);
  const [mirrorPosCm, setMirrorPosCm] = useState<number>(48);
  const [guidedDone, setGuidedDone] = useState(false);
  const [indDone, setIndDone] = useState(false);
  const [rows, setRows] = useState<E11Row[]>([]);

  const objPosCm = 10;
  const opt = useMemo(() => computeConvexMirrorViaLens(objPosCm, lensPosCm), [lensPosCm]);
  const coincided = mirrorInserted && opt.valid && Math.abs(mirrorPosCm - opt.mirrorCoincidePosCm) <= 0.4;

  const liveRef = useRef({ lensPosCm, mirrorPosCm, mirrorInserted, imageC: opt.imageWithoutMirrorCm });
  liveRef.current = { lensPosCm, mirrorPosCm, mirrorInserted, imageC: opt.imageWithoutMirrorCm };

  const handleRecord = () => {
    if (!opt.valid) return;
    const R = Number((opt.imageWithoutMirrorCm - mirrorPosCm).toFixed(2));
    setRows((p) => [
      ...p,
      { id: `c12e11-${Date.now()}`, mirrorPosCm: Number(mirrorPosCm.toFixed(1)), centerPosCm: opt.imageWithoutMirrorCm, radiusCm: R, focalCm: Number((R / 2).toFixed(2)) },
    ]);
  };

  const meanF = rows.length ? rows.reduce((a, b) => a + b.focalCm, 0) / rows.length : null;
  const obsRows: LabObservationRow[] = rows.map((r) => ({
    id: r.id,
    cells: { m: r.mirrorPosCm.toFixed(1), c: r.centerPosCm.toFixed(1), R: r.radiusCm.toFixed(2), f: `+${r.focalCm.toFixed(2)}` },
  }));

  return (
    <PhysicsLabShell
      experimentNumber={11}
      code="E11"
      sourcePdfRef="NCERT Class 12 Physics Lab Manual • Experiments 11-13.pmd.pdf, pp. 1–6 (Manual pp. 86–91)"
      overviewSummary="Determine the focal length of a diverging Convex Mirror (f = +12 cm) by pairing it with an auxiliary Convex Lens on a 3D Optical Bench so rays strike the mirror normally and retrace their path back onto the object needle."
      aim="To find the focal length of a convex mirror using a convex lens."
      apparatus={[
        { name: "Optical Bench, Convex Lens (f = 15 cm) & Convex Mirror (f = +12 cm)", spec: "Mounted coaxially with object pin & image pin" },
      ]}
      apparatusExplanation={[
        "Because a convex mirror alone only forms virtual images, an auxiliary convex lens converges light toward the mirror's center of curvature C.",
        "When rays hit the convex mirror strictly perpendicularly (at M = C − R), they retrace their exact path back to form an inverted real image coinciding right on the object needle!",
      ]}
      theory={[
        "Distance between the convex mirror pole M and the image position C (located after removing the mirror) equals its Radius of Curvature R = C − M. Hence focal length f = R / 2.",
      ]}
      formulae={[
        { name: "Radius of Curvature", formula: "R = Position(C) − Position(M)", units: "cm" },
        { name: "Focal Length of Convex Mirror", formula: "f = +R / 2", units: "cm" },
      ]}
      procedure={[
        "Mount Object Pin at 10 cm, Convex Lens at 34–40 cm, and Convex Mirror behind the lens.",
        "Slide the Convex Mirror until the reflected inverted image coincides with zero parallax right above the Object Pin; note position M.",
        "Toggle 'Remove Mirror' to inspect the unreflected real image position C formed by the convex lens alone.",
        "Calculate R = C − M and f = R / 2 across 3 lens positions.",
      ]}
      precautions={[
        "Keep lens position strictly untouched when removing the convex mirror to locate C.",
        "Keep mirror aperture smaller or aligned coaxially with the convex lens.",
      ]}
      sourcesOfError={[
        "Index error between mirror pole and bench scale mark.",
      ]}
      discussion={[
        "A convex mirror always forms a virtual, erect, diminished image of any real object, so a converging auxiliary lens is needed to supply a converging virtual object.",
      ]}
      selfAssessment={[
        "Why do light rays retrace their exact path when aimed toward the center of curvature C of a convex mirror?",
      ]}
      vivaQuestions={[
        {
          id: "c12e11-q1",
          topic: "Normal Incidence",
          question: "When an inverted image coincides with the object pin itself in the Convex Mirror + Convex Lens setup, where were the converging rays from the lens aimed?",
          options: ["At the Center of Curvature (C) of the convex mirror", "At the pole of the mirror", "At infinity", "At the optical center of the lens"],
          correctIndex: 0,
          modelAnswer: "Any ray directed toward the center of curvature C strikes the spherical mirror along its normal (i = 0°) and reflects strictly back along its own path.",
          explanation: "Therefore distance M to C equals exact radius of curvature R = 2f.",
        },
      ]}
      learningMode={learningMode}
      onChangeLearningMode={setLearningMode}
      guidedSteps={[
        { title: "Slide Convex Mirror Until Image Coincides with Object Pin", instruction: "With mirror inserted, slide Mirror Position M until normal-incidence self-coincidence occurs.", hint: `Coincidence occurs at M = ${opt.mirrorCoincidePosCm} cm.`, isComplete: coincided },
        { title: "Record ≥ 3 Lens Positions", instruction: "Change Lens Position (34, 36, 38 cm), locate M each time, verify C − M = R, and record 3 trials.", hint: `Recorded ${rows.length}/3 trials.`, isComplete: rows.length >= 3 },
      ]}
      guidedCompleted={guidedDone}
      onCompleteGuided={() => setGuidedDone(true)}
      independentChallenge={{
        prompt: `Mirror coincides at M = ${opt.mirrorCoincidePosCm} cm and real image without mirror forms at C = ${opt.imageWithoutMirrorCm} cm. Calculate R and Focal Length f = R/2 (cm).`,
        fields: [
          { key: "R", label: "Radius R = C − M", unit: "cm", expected: 24.0, tolerance: 0.5, hint: `${opt.imageWithoutMirrorCm} − ${opt.mirrorCoincidePosCm} = 24.0 cm.` },
          { key: "f", label: "Focal Length f = R/2", unit: "cm", expected: E11_CONVEX_MIRROR_TRUE_F_CM, tolerance: 0.3, hint: `24.0 / 2 = +12.0 cm.` },
        ],
      }}
      independentPassed={indDone}
      onIndependentPassed={() => { setIndDone(true); handleRecord(); }}
      observationColumns={[
        { key: "m", label: "Mirror M (cm)", align: "right" },
        { key: "c", label: "Image C (cm)", align: "right" },
        { key: "R", label: "R = C − M (cm)", align: "right" },
        { key: "f", label: "f = R/2 (cm)", align: "right" },
      ]}
      observationRows={obsRows}
      onDeleteRow={(id) => setRows((p) => p.filter((x) => x.id !== id))}
      onClearRows={() => setRows([])}
      calculations={
        meanF
          ? [{ title: "Mean Focal Length of Convex Mirror", formula: "f = R / 2 = (C − M) / 2", substitution: `Mean R = ${(meanF * 2).toFixed(2)} cm`, result: `f = +${meanF.toFixed(2)} cm` }]
          : []
      }
      results={[
        { label: "Convex Mirror Focal Length (f)", value: meanF ? `+${meanF.toFixed(2)} cm` : "Pending", subtext: meanF ? `Radius R = ${(meanF * 2).toFixed(2)} cm` : "Record ≥ 3 trials", tone: "emerald" },
        { label: "Image C Without Mirror", value: `${opt.imageWithoutMirrorCm.toFixed(1)} cm`, subtext: `Mirror M = ${mirrorPosCm.toFixed(1)} cm`, tone: "blue" },
      ]}
      renderVirtualLab={() => (
        <div className="space-y-4">
          <ThreeLabCanvas
            badgeText="3D Convex Mirror + Auxiliary Lens Bench (E11)"
            statusPill={coincided ? "SELF-COINCIDENCE! Rays Retracing Path!" : mirrorInserted ? `Mirror M = ${mirrorPosCm.toFixed(1)} cm` : `Mirror Removed — Real Image at C = ${opt.imageWithoutMirrorCm} cm`}
            initialCamera={{ azimuth: 0.16, elevation: 0.22, distance: 9.4, lookAtY: 0.1 }}
            buildScene={(_scene, root) => {
              const rail = new THREE.Mesh(new THREE.BoxGeometry(7.6, 0.22, 0.6), new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.7 }));
              rail.position.y = -1.2;
              root.add(rail);
              const objPin = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 1.3, 14), new THREE.MeshStandardMaterial({ color: 0x3b82f6 }));
              objPin.position.set(-3.0, -0.45, 0);
              root.add(objPin);

              const lens = new THREE.Mesh(new THREE.SphereGeometry(0.85, 24, 20), new THREE.MeshStandardMaterial({ color: 0x7dd3fc, transparent: true, opacity: 0.5 }));
              lens.scale.set(0.24, 1, 1);
              root.add(lens);

              const mirror = new THREE.Mesh(
                new THREE.SphereGeometry(1.2, 24, 18, 0, Math.PI * 2, 0, 0.52),
                new THREE.MeshStandardMaterial({ color: 0xfde047, metalness: 0.9, roughness: 0.12, side: THREE.DoubleSide })
              );
              mirror.rotation.z = -Math.PI / 2;
              root.add(mirror);

              const cMarker = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 1.2, 14), new THREE.MeshStandardMaterial({ color: 0x10b981, emissive: 0x059669, emissiveIntensity: 0.4 }));
              root.add(cMarker);

              return () => {
                const cur = liveRef.current;
                const toX = (cm: number) => -3.4 + (cm / 105) * 6.8;
                lens.position.set(toX(cur.lensPosCm), 0.05, 0);
                mirror.visible = cur.mirrorInserted;
                mirror.position.set(toX(cur.mirrorPosCm) + 1.05, 0.05, 0);
                cMarker.visible = !cur.mirrorInserted;
                cMarker.position.set(toX(cur.imageC), -0.45, 0);
              };
            }}
          />

          <div className="bg-white rounded-2xl border border-slate-200 p-4 space-y-3">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <div className="flex justify-between text-xs font-bold text-slate-700 mb-1">
                  <span>Auxiliary Convex Lens Position (Object fixed at 10 cm)</span>
                  <span className="font-mono text-blue-700">{lensPosCm} cm (C = {opt.imageWithoutMirrorCm} cm)</span>
                </div>
                <input type="range" min={32} max={42} step={2} value={lensPosCm} onChange={(e) => setLensPosCm(Number(e.target.value))} className="w-full accent-blue-600 cursor-pointer" />
              </div>
              <div>
                <div className="flex justify-between text-xs font-bold text-slate-700 mb-1">
                  <span>Convex Mirror Position M</span>
                  <span className="font-mono text-amber-700">M = {mirrorPosCm.toFixed(1)} cm</span>
                </div>
                <input type="range" min={40} max={75} step={0.2} disabled={!mirrorInserted} value={mirrorPosCm} onChange={(e) => setMirrorPosCm(parseFloat(e.target.value))} className="w-full accent-amber-500 cursor-pointer disabled:opacity-40" />
              </div>
            </div>
            <div className="flex flex-wrap justify-between items-center gap-2">
              <button type="button" onClick={() => setMirrorInserted((v) => !v)} className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-bold flex items-center gap-1.5 cursor-pointer">
                <Eye className="w-3.5 h-3.5" /> {mirrorInserted ? "Remove Mirror (Inspect C)" : "Re-Insert Convex Mirror"}
              </button>
              <div className="flex gap-2">
                {learningMode === "guided" && mirrorInserted && (
                  <button type="button" onClick={() => setMirrorPosCm(opt.mirrorCoincidePosCm)} className="px-3 py-1.5 rounded-xl bg-slate-100 text-xs font-bold flex items-center gap-1 cursor-pointer">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /> Align Normal Incidence
                  </button>
                )}
                {learningMode === "guided" && coincided && (
                  <button type="button" onClick={handleRecord} className="px-3.5 py-1.5 rounded-xl bg-emerald-600 text-white text-xs font-black flex items-center gap-1 cursor-pointer">
                    <Plus className="w-3.5 h-3.5" /> Record Trial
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

export default Exp11ConvexMirrorFocal;
