// experiments/physics12/Exp12ConcaveLensFocal.tsx
// Class 12 Physics E12: Determination of Focal Length of a Concave Lens
// With the Help of a Convex Lens (NCERT Experiments 11-13.pmd.pdf, pp. 7-13).

import React, { useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { Plus, CheckCircle2 } from "lucide-react";
import { PhysicsLabShell, LabObservationRow } from "../../framework/PhysicsLabShell";
import { ThreeLabCanvas } from "../../framework/ThreeLabCanvas";
import { E12_CONCAVE_LENS_TRUE_F_CM, computeConcaveLensViaConvex } from "./engines/opticsEngines";

interface E12Row {
  id: string;
  uCm: number;
  vCm: number;
  fCm: number;
}

export const Exp12ConcaveLensFocal: React.FC = () => {
  const [learningMode, setLearningMode] = useState<"guided" | "independent">("guided");
  const [virtualUCm, setVirtualUCm] = useState<number>(10.0); // Distance from concave lens L2 to virtual object I1 (must be < 20 cm)
  const [imagePinVCm, setImagePinVCm] = useState<number>(24.0);
  const [guidedDone, setGuidedDone] = useState(false);
  const [indDone, setIndDone] = useState(false);
  const [rows, setRows] = useState<E12Row[]>([]);

  const opt = useMemo(() => computeConcaveLensViaConvex(virtualUCm), [virtualUCm]);
  const aligned = opt.valid && Math.abs(imagePinVCm - opt.vCm) <= 0.4;

  const liveRef = useRef({ virtualUCm, imagePinVCm, trueV: opt.vCm });
  liveRef.current = { virtualUCm, imagePinVCm, trueV: opt.vCm };

  const handleRecord = () => {
    if (!opt.valid) return;
    const v = Number(imagePinVCm.toFixed(2));
    const f = Number(((virtualUCm * v) / (virtualUCm - v)).toFixed(2));
    setRows((p) => [...p, { id: `c12e12-${Date.now()}`, uCm: virtualUCm, vCm: v, fCm: f }]);
  };

  const meanF = rows.length ? rows.reduce((a, b) => a + b.fCm, 0) / rows.length : null;
  const obsRows: LabObservationRow[] = rows.map((r) => ({
    id: r.id,
    cells: { u: `+${r.uCm.toFixed(1)}`, v: `+${r.vCm.toFixed(1)}`, f: `${r.fCm.toFixed(2)}` },
  }));

  return (
    <PhysicsLabShell
      experimentNumber={12}
      code="E12"
      sourcePdfRef="NCERT Class 12 Physics Lab Manual • Experiments 11-13.pmd.pdf, pp. 7–13 (Manual pp. 92–98)"
      overviewSummary="Use an auxiliary Convex Lens to form a real image I₁ that serves as a virtual object (u = +8 to +15 cm) for a diverging Concave Lens (f = −20 cm), locate the shifted real image I₂ at v, and compute f = uv / (u − v)."
      aim="To find the focal length of a concave lens with the help of a convex lens."
      apparatus={[
        { name: "Optical Bench, Convex Lens (f₁ = 15 cm) & Concave Lens (f₂ = −20 cm)", spec: "Mounted coaxially with object pin & shifted image pin I₂" },
      ]}
      apparatusExplanation={[
        "A concave lens diverges light and cannot form a real image of a real object. Placing it before the real image I₁ of a convex lens supplies a converging virtual object (u > 0).",
        "Provided u < |f|, the concave lens shifts the real image farther back to I₂ (v > u > 0), enabling exact no-parallax measurement!",
      ]}
      theory={[
        "Using Cartesian sign convention with virtual object distance +u and real shifted image distance +v: 1/f = 1/v − 1/u ⇒ f = (u v) / (u − v) < 0.",
      ]}
      formulae={[
        { name: "Concave Lens Focal Length", formula: "1/f = 1/v − 1/u  ⇒  f = (u v) / (u − v)", units: "cm (negative)" },
      ]}
      procedure={[
        "Form a sharp real image I₁ using the auxiliary convex lens alone and note its position.",
        "Insert the concave lens L₂ between the convex lens and I₁ at distance u = I₁ − L₂ (e.g., 8, 10, 12, 14 cm, strictly < |f|).",
        "Slide image needle outward to locate the shifted real image I₂ with zero parallax (v = I₂ − L₂) and compute f = uv / (u − v).",
      ]}
      precautions={[
        "Keep u strictly smaller than |f| of the concave lens; otherwise rays diverge and no real image I₂ forms.",
      ]}
      sourcesOfError={[
        "Index error on optical bench uprights or residual parallax.",
      ]}
      discussion={[
        "Notice how both u and v are POSITIVE in the Cartesian sign convention because both I₁ and I₂ lie along the incident-ray direction to the right of the concave lens!",
      ]}
      selfAssessment={[
        "Why must the concave lens be placed closer to I₁ than its own focal length |f|?",
      ]}
      vivaQuestions={[
        {
          id: "c12e12-q1",
          topic: "Virtual Object",
          question: "In the Concave Lens + Convex Lens experiment, what are the signs of u and v for the concave lens?",
          options: ["Both u and v are positive (v > u), giving negative f", "Both are negative", "u negative, v positive", "f is positive"],
          correctIndex: 0,
          modelAnswer: "I₁ acts as a virtual object to the right of the concave lens (+u) and the diverged real image forms farther right (+v > +u), so 1/v − 1/u < 0 ⇒ f < 0.",
          explanation: "Standard Cartesian sign convention for virtual objects.",
        },
      ]}
      learningMode={learningMode}
      onChangeLearningMode={setLearningMode}
      guidedSteps={[
        { title: "Locate Shifted Image I₂ for u = +10 cm", instruction: "Slide Image Pin I₂ outward until parallax vanishes.", hint: `For u = +10 cm and f = −20 cm, v = +20.0 cm.`, isComplete: aligned },
        { title: "Record ≥ 3 Virtual Object Distances", instruction: "Vary u across 8, 10, 12, 14 cm, remove parallax each time, and record 3 trials.", hint: `Recorded ${rows.length}/3 trials.`, isComplete: rows.length >= 3 },
      ]}
      guidedCompleted={guidedDone}
      onCompleteGuided={() => setGuidedDone(true)}
      independentChallenge={{
        prompt: `With virtual object u = +${virtualUCm.toFixed(1)} cm and shifted real image v = +${opt.vCm.toFixed(1)} cm, compute Concave Lens Focal Length f = uv/(u − v) (cm).`,
        fields: [
          { key: "f", label: "Focal Length f (include minus sign)", unit: "cm", expected: E12_CONCAVE_LENS_TRUE_F_CM, tolerance: 0.6, hint: `(${virtualUCm} × ${opt.vCm}) / (${virtualUCm} − ${opt.vCm}) = −20.0 cm.` },
        ],
      }}
      independentPassed={indDone}
      onIndependentPassed={() => { setIndDone(true); handleRecord(); }}
      observationColumns={[
        { key: "u", label: "Virtual u = I₁−L₂ (cm)", align: "right" },
        { key: "v", label: "Shifted v = I₂−L₂ (cm)", align: "right" },
        { key: "f", label: "f = uv/(u−v) (cm)", align: "right" },
      ]}
      observationRows={obsRows}
      onDeleteRow={(id) => setRows((p) => p.filter((x) => x.id !== id))}
      onClearRows={() => setRows([])}
      calculations={
        meanF
          ? [{ title: `Mean Focal Length of Concave Lens (${rows.length} trials)`, formula: "f = (u v) / (u − v)", substitution: `Mean of [${rows.map((r) => r.fCm.toFixed(2)).join(", ")}]`, result: `f = ${meanF.toFixed(2)} cm` }]
          : []
      }
      results={[
        { label: "Concave Lens Focal Length (f)", value: meanF ? `${meanF.toFixed(2)} cm` : "Pending", subtext: "Diverging Lens (Negative f)", tone: "emerald" },
        { label: "Shifted Image I₂ Status", value: aligned ? "NO PARALLAX ✓" : `Target v = +${opt.vCm.toFixed(1)} cm`, subtext: `Virtual object u = +${virtualUCm.toFixed(1)} cm`, tone: "blue" },
      ]}
      renderVirtualLab={() => (
        <div className="space-y-4">
          <ThreeLabCanvas
            badgeText="3D Concave + Convex Lens Optical Bench (E12)"
            statusPill={aligned ? `NO PARALLAX! v = +${imagePinVCm.toFixed(1)} cm` : `u = +${virtualUCm} cm, v = +${imagePinVCm.toFixed(1)} cm`}
            initialCamera={{ azimuth: 0.16, elevation: 0.22, distance: 9.4, lookAtY: 0.1 }}
            buildScene={(_scene, root) => {
              const rail = new THREE.Mesh(new THREE.BoxGeometry(7.6, 0.22, 0.6), new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.7 }));
              rail.position.y = -1.2;
              root.add(rail);
              const convex = new THREE.Mesh(new THREE.SphereGeometry(0.85, 22, 18), new THREE.MeshStandardMaterial({ color: 0x7dd3fc, transparent: true, opacity: 0.5 }));
              convex.scale.set(0.24, 1, 1);
              convex.position.set(-2.0, 0.05, 0);
              root.add(convex);

              // Concave Lens (hour-glass torus rim + thin center) at x = -0.5
              const concave = new THREE.Mesh(new THREE.TorusGeometry(0.7, 0.14, 14, 28), new THREE.MeshStandardMaterial({ color: 0xa78bfa, transparent: true, opacity: 0.72 }));
              concave.rotation.y = Math.PI / 2;
              concave.position.set(-0.5, 0.05, 0);
              root.add(concave);

              const i1Marker = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 1.0, 12), new THREE.MeshStandardMaterial({ color: 0x94a3b8, transparent: true, opacity: 0.55 }));
              const i2Pin = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 1.3, 14), new THREE.MeshStandardMaterial({ color: 0x10b981 }));
              const i2Ghost = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 1.1, 14), new THREE.MeshStandardMaterial({ color: 0xf59e0b, emissive: 0xd97706, emissiveIntensity: 0.5 }));
              root.add(i1Marker, i2Pin, i2Ghost);

              return () => {
                const cur = liveRef.current;
                const sc = 3.6 / 55;
                i1Marker.position.set(-0.5 + cur.virtualUCm * sc, -0.45, -0.12);
                i2Pin.position.set(-0.5 + cur.imagePinVCm * sc, -0.45, 0.12);
                i2Ghost.position.set(-0.5 + cur.trueV * sc, 0.72, 0);
              };
            }}
          />

          <div className="bg-white rounded-2xl border border-slate-200 p-4 space-y-3">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <div className="flex justify-between text-xs font-bold text-slate-700 mb-1">
                  <span>Virtual Object Distance u = I₁ − L₂</span>
                  <span className="font-mono text-blue-700">u = +{virtualUCm.toFixed(1)} cm</span>
                </div>
                <input type="range" min={6} max={14} step={1} value={virtualUCm} onChange={(e) => setVirtualUCm(Number(e.target.value))} className="w-full accent-blue-600 cursor-pointer" />
              </div>
              <div>
                <div className="flex justify-between text-xs font-bold text-slate-700 mb-1">
                  <span>Shifted Image Pin Distance v = I₂ − L₂</span>
                  <span className="font-mono text-emerald-700">v = +{imagePinVCm.toFixed(1)} cm</span>
                </div>
                <input type="range" min={8} max={52} step={0.2} value={imagePinVCm} onChange={(e) => setImagePinVCm(parseFloat(e.target.value))} className="w-full accent-emerald-600 cursor-pointer" />
              </div>
            </div>
            <div className="flex justify-end gap-2">
              {learningMode === "guided" && (
                <button type="button" onClick={() => setImagePinVCm(opt.vCm)} className="px-3 py-1.5 rounded-xl bg-slate-100 text-xs font-bold flex items-center gap-1 cursor-pointer">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /> Remove Parallax (v = +{opt.vCm.toFixed(1)} cm)
                </button>
              )}
              {learningMode === "guided" && aligned && (
                <button type="button" onClick={handleRecord} className="px-3.5 py-1.5 rounded-xl bg-emerald-600 text-white text-xs font-black flex items-center gap-1 cursor-pointer">
                  <Plus className="w-3.5 h-3.5" /> Record Trial
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    />
  );
};

export default Exp12ConcaveLensFocal;
