// experiments/physics12/Exp15LiquidRefractiveIndex.tsx
// Class 12 Physics E15: Determination of Refractive Index of a Liquid (Water / Glycerine)
// Using (i) Concave Mirror and (ii) Convex Lens and Plane Mirror (NCERT Experiments 14-18.pmd.pdf, pp. 6-15).

import React, { useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { Plus, CheckCircle2, Droplets } from "lucide-react";
import { PhysicsLabShell, LabObservationRow } from "../../framework/PhysicsLabShell";
import { ThreeLabCanvas } from "../../framework/ThreeLabCanvas";
import { E15_LIQUIDS, computeLiquidRefractiveIndexMethods } from "./engines/opticsEngines";

interface E15Row {
  id: string;
  method: "mirror" | "lens";
  liquidName: string;
  dryDistCm: number;
  wetDistCm: number;
  n: number;
}

export const Exp15LiquidRefractiveIndex: React.FC = () => {
  const [learningMode, setLearningMode] = useState<"guided" | "independent">("guided");
  const [method, setMethod] = useState<"mirror" | "lens">("mirror");
  const [liquidId, setLiquidId] = useState<"water" | "glycerine">("water");
  const [liquidAdded, setLiquidAdded] = useState(true);
  const [pinHeightCm, setPinHeightCm] = useState<number>(22.5);
  const [guidedDone, setGuidedDone] = useState(false);
  const [indDone, setIndDone] = useState(false);
  const [rows, setRows] = useState<E15Row[]>([]);

  const liq = E15_LIQUIDS.find((l) => l.id === liquidId) ?? E15_LIQUIDS[0];
  const calc = useMemo(() => computeLiquidRefractiveIndexMethods(liq.trueN), [liq.trueN]);

  const targetHeightCm =
    method === "mirror"
      ? liquidAdded
        ? calc.rApparentCm
        : calc.mirrorRCm
      : liquidAdded
      ? calc.fCombinedCm
      : calc.lensFCm;
  const noParallax = Math.abs(pinHeightCm - targetHeightCm) <= 0.3;

  const liveRef = useRef({ method, liquidAdded, pinHeightCm, liqColor: liq.color });
  liveRef.current = { method, liquidAdded, pinHeightCm, liqColor: liq.color };

  const handleRecord = () => {
    if (!liquidAdded) return;
    if (method === "mirror") {
      const n = Number((calc.mirrorRCm / pinHeightCm).toFixed(3));
      setRows((p) => [
        ...p,
        { id: `c12e15-${Date.now()}`, method: "mirror", liquidName: liq.name.split(" (")[0], dryDistCm: calc.mirrorRCm, wetDistCm: Number(pinHeightCm.toFixed(2)), n },
      ]);
    } else {
      const fL = (pinHeightCm * calc.lensFCm) / (calc.lensFCm - pinHeightCm);
      const n = Number((1 + calc.rLensCm / Math.abs(fL)).toFixed(3));
      setRows((p) => [
        ...p,
        { id: `c12e15-${Date.now()}`, method: "lens", liquidName: liq.name.split(" (")[0], dryDistCm: calc.lensFCm, wetDistCm: Number(pinHeightCm.toFixed(2)), n },
      ]);
    }
  };

  const meanN = rows.length ? rows.reduce((a, b) => a + b.n, 0) / rows.length : null;
  const obsRows: LabObservationRow[] = rows.map((r) => ({
    id: r.id,
    cells: {
      meth: r.method === "mirror" ? "Part (i) Concave Mirror" : "Part (ii) Convex Lens + Plane Mirror",
      liq: r.liquidName,
      dry: r.dryDistCm.toFixed(1),
      wet: r.wetDistCm.toFixed(2),
      n: r.n.toFixed(3),
    },
  }));

  return (
    <PhysicsLabShell
      experimentNumber={15}
      code="E15"
      sourcePdfRef="NCERT Class 12 Physics Lab Manual • Experiments 14-18.pmd.pdf, pp. 6–15 (Manual pp. 110–119)"
      overviewSummary="Determine the refractive index of a liquid (Water or Glycerine) using BOTH NCERT vertical optical methods: (i) Concave Mirror (n = R / R') and (ii) Convex Lens resting on a Plane Mirror forming a plano-concave liquid lens (n = 1 + R_lens / |f_l|)."
      aim="To determine the refractive index of a liquid (water) using (i) concave mirror, (ii) convex lens and a plane mirror."
      apparatus={[
        { name: "Vertical Retort Stand with Sliding Optical Pin", spec: "Graduated vertical scale with plumb line" },
        { name: "Part (i): Concave Mirror (R = 30.0 cm) & Dropper", spec: "Holds small pool of water/glycerine over mirror pole" },
        { name: "Part (ii): Equiconvex Lens (f_g = 20.0 cm) & Plane Mirror", spec: "Traps plano-concave liquid film between lens and flat mirror" },
      ]}
      apparatusExplanation={[
        "Part (i): Adding water on a concave mirror lowers the self-coincidence pin height from R to R' = R / n because rays bend downward on entering water.",
        "Part (ii): Liquid trapped between a convex lens and flat mirror acts as a diverging plano-concave lens of focal length f_l, raising the combined focal length from f_g to F > f_g!",
      ]}
      theory={[
        "Part (i) Concave Mirror: n = Real Radius R / Apparent Radius R'.",
        "Part (ii) Convex Lens + Plane Mirror: 1/F = 1/f_g + 1/f_l ⇒ f_l = (F · f_g)/(f_g − F), and by lens-maker formula for plano-concave liquid lens (R₁ = R_lens, R₂ = ∞): n = 1 + R_lens / |f_l|.",
      ]}
      formulae={[
        { name: "Part (i): Concave Mirror Method", formula: "n = R / R'", units: "dimensionless" },
        { name: "Part (ii): Liquid Lens Focal Length", formula: "f_l = (F × f_g) / (f_g − F),   n = 1 + R_lens / |f_l|", units: "dimensionless" },
      ]}
      procedure={[
        "Part (i): Locate self-coincidence height R (30.0 cm) over dry concave mirror, add liquid drops, lower pin to new coincidence R', and compute n = R / R'.",
        "Part (ii): Locate focal height f_g (20.0 cm) over dry convex lens on plane mirror, add liquid between lens and mirror, raise pin to combined focus F, and compute f_l and n.",
      ]}
      precautions={[
        "Add only a thin clean layer of liquid (avoid air bubbles beneath the convex lens in Part ii).",
        "Remove parallax strictly from above along the vertical axis.",
      ]}
      sourcesOfError={[
        "Thickness of liquid pool shifting effective optical center slightly.",
      ]}
      discussion={[
        "Both independent optical methods yield matching values of refractive index n (~1.333 for pure water) while illustrating refraction at curved vs planar interfaces.",
      ]}
      selfAssessment={[
        "Why does the coincidence pin move DOWN in Part (i) Concave Mirror but UP in Part (ii) Convex Lens + Plane Mirror when water is added?",
      ]}
      vivaQuestions={[
        {
          id: "c12e15-q1",
          topic: "Liquid Lens Shape",
          question: "In Part (ii), what shape of optical lens is formed by the thin water layer trapped between a double convex lens and a plane mirror?",
          options: ["Plano-concave (diverging) lens", "Biconvex lens", "Cylindrical lens", "Plane glass slab"],
          correctIndex: 0,
          modelAnswer: "Its upper surface conforms to the convex glass face (concave in water) and its bottom surface rests flat on the plane mirror — forming a plano-concave diverging liquid lens.",
          explanation: "Because it diverges light, adding water increases the combined focal length F > f_g.",
        },
      ]}
      learningMode={learningMode}
      onChangeLearningMode={setLearningMode}
      guidedSteps={[
        { title: "Complete Part (i): Concave Mirror Method", instruction: "With Liquid Added on Concave Mirror, align pin height to R' and record.", hint: `For ${liq.name.split(" (")[0]}, R' = ${calc.rApparentCm} cm.`, isComplete: rows.some((r) => r.method === "mirror") },
        { title: "Complete Part (ii): Convex Lens + Plane Mirror Method", instruction: "Switch to Part (ii), align pin height to combined focal length F, and record.", hint: `Combined F = ${calc.fCombinedCm} cm.`, isComplete: rows.some((r) => r.method === "lens") },
      ]}
      guidedCompleted={guidedDone}
      onCompleteGuided={() => setGuidedDone(true)}
      independentChallenge={{
        prompt:
          method === "mirror"
            ? `Dry concave mirror R = ${calc.mirrorRCm} cm; with ${liq.name.split(" (")[0]}, R' = ${calc.rApparentCm} cm. Compute n = R / R'.`
            : `Dry convex lens f_g = R_lens = ${calc.lensFCm} cm; with ${liq.name.split(" (")[0]}, combined F = ${calc.fCombinedCm} cm. Compute n = 1 + R_lens / |f_l|.`,
        fields: [
          { key: "n", label: "Liquid Refractive Index n", unit: "ratio", expected: liq.trueN, tolerance: 0.03, hint: `n = ${liq.trueN.toFixed(3)}.` },
        ],
      }}
      independentPassed={indDone}
      onIndependentPassed={() => { setIndDone(true); handleRecord(); }}
      observationColumns={[
        { key: "meth", label: "Method" },
        { key: "liq", label: "Liquid" },
        { key: "dry", label: "Dry R / f_g (cm)", align: "right" },
        { key: "wet", label: "Wet R' / F (cm)", align: "right" },
        { key: "n", label: "Refractive Index n", align: "right" },
      ]}
      observationRows={obsRows}
      onDeleteRow={(id) => setRows((p) => p.filter((x) => x.id !== id))}
      onClearRows={() => setRows([])}
      minTrialsRecommended={2}
      calculations={
        meanN
          ? [{ title: `Mean Liquid Refractive Index (${liq.name.split(" (")[0]})`, formula: "Part (i): n = R / R'  |  Part (ii): n = 1 + R_lens / |f_l|", substitution: `Part (i) R' = ${calc.rApparentCm} cm; Part (ii) F = ${calc.fCombinedCm} cm, f_l = ${calc.fLiquidCm} cm`, result: `Mean n = ${meanN.toFixed(3)}` }]
          : []
      }
      results={[
        { label: "Liquid Refractive Index (n)", value: meanN ? meanN.toFixed(3) : "Pending", subtext: liq.name, tone: "emerald" },
        { label: "Pin Coincidence Height", value: `${pinHeightCm.toFixed(2)} cm`, subtext: noParallax ? "NO PARALLAX ✓" : `Target: ${targetHeightCm.toFixed(2)} cm`, tone: "blue" },
      ]}
      renderVirtualLab={() => (
        <div className="space-y-4">
          <ThreeLabCanvas
            badgeText={`3D Vertical Stand — ${method === "mirror" ? "Part (i) Concave Mirror" : "Part (ii) Convex Lens + Plane Mirror"} (E15)`}
            statusPill={noParallax ? `NO PARALLAX at ${pinHeightCm.toFixed(2)} cm ✓` : `Pin Height = ${pinHeightCm.toFixed(2)} cm`}
            initialCamera={{ azimuth: 0.25, elevation: 0.24, distance: 8.2, lookAtY: 0.3 }}
            buildScene={(_scene, root) => {
              const stand = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.72 });
              const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 5.0, 14), stand);
              rod.position.set(-1.3, 0.2, 0);
              const base = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.22, 2.2), stand);
              base.position.set(-0.2, -2.2, 0);
              root.add(rod, base);

              // Concave Mirror Dish (Part i)
              const concaveMirror = new THREE.Mesh(
                new THREE.CylinderGeometry(1.1, 1.0, 0.28, 32),
                new THREE.MeshStandardMaterial({ color: 0xbae6fd, metalness: 0.88, roughness: 0.12 })
              );
              concaveMirror.position.set(0.3, -1.95, 0);
              root.add(concaveMirror);

              // Plane Mirror + Convex Lens (Part ii)
              const planeMirror = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.12, 2.2), new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.92, roughness: 0.08 }));
              planeMirror.position.set(0.3, -2.02, 0);
              const convexLens = new THREE.Mesh(new THREE.SphereGeometry(0.95, 24, 18), new THREE.MeshStandardMaterial({ color: 0x7dd3fc, transparent: true, opacity: 0.55 }));
              convexLens.scale.set(1, 0.24, 1);
              convexLens.position.set(0.3, -1.78, 0);
              root.add(planeMirror, convexLens);

              // Liquid Layer
              const liqMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.65 });
              const liqPool = new THREE.Mesh(new THREE.CylinderGeometry(0.92, 0.92, 0.12, 28), liqMat);
              liqPool.position.set(0.3, -1.86, 0);
              root.add(liqPool);

              // Sliding Horizontal Optical Pin Arm
              const pinArm = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.02, 1.6, 12), new THREE.MeshStandardMaterial({ color: 0xef4444 }));
              pinArm.rotation.z = Math.PI / 2;
              root.add(pinArm);

              return () => {
                const cur = liveRef.current;
                concaveMirror.visible = cur.method === "mirror";
                planeMirror.visible = cur.method === "lens";
                convexLens.visible = cur.method === "lens";
                liqPool.visible = cur.liquidAdded;
                liqMat.color.set(cur.liqColor);
                pinArm.position.set(-0.5, -1.9 + (cur.pinHeightCm / 42) * 4.2, 0);
              };
            }}
          />

          <div className="bg-white rounded-2xl border border-slate-200 p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="inline-flex rounded-xl bg-slate-100 p-1">
                <button type="button" onClick={() => setMethod("mirror")} className={`px-3 py-1.5 rounded-lg text-xs font-black cursor-pointer ${method === "mirror" ? "bg-blue-600 text-white" : "text-slate-600"}`}>
                  Part (i): Concave Mirror
                </button>
                <button type="button" onClick={() => setMethod("lens")} className={`px-3 py-1.5 rounded-lg text-xs font-black cursor-pointer ${method === "lens" ? "bg-indigo-600 text-white" : "text-slate-600"}`}>
                  Part (ii): Convex Lens + Plane Mirror
                </button>
              </div>
              <div className="flex items-center gap-2">
                {E15_LIQUIDS.map((l) => (
                  <button key={l.id} type="button" onClick={() => setLiquidId(l.id)} className={`px-2.5 py-1 rounded-lg text-xs font-bold border cursor-pointer ${liquidId === l.id ? "bg-slate-900 text-white border-slate-900" : "bg-slate-50 text-slate-700 border-slate-200"}`}>
                    {l.name.split(" (")[0]}
                  </button>
                ))}
                <button type="button" onClick={() => setLiquidAdded((v) => !v)} className={`px-3 py-1 rounded-lg text-xs font-black flex items-center gap-1 cursor-pointer ${liquidAdded ? "bg-sky-600 text-white" : "bg-slate-200 text-slate-700"}`}>
                  <Droplets className="w-3.5 h-3.5" /> {liquidAdded ? "Liquid: Added" : "Dry Setup"}
                </button>
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="flex justify-between text-xs font-bold text-slate-700">
                <span>Adjust Vertical Optical Pin Height (Remove Parallax)</span>
                <span className="font-mono text-indigo-700">h = {pinHeightCm.toFixed(2)} cm</span>
              </div>
              <input type="range" min={14} max={42} step={0.1} value={pinHeightCm} onChange={(e) => setPinHeightCm(parseFloat(e.target.value))} className="w-full accent-blue-600 cursor-pointer" />
              <div className="flex justify-end gap-2">
                {learningMode === "guided" && (
                  <button type="button" onClick={() => setPinHeightCm(targetHeightCm)} className="px-3 py-1.5 rounded-xl bg-slate-100 text-xs font-bold flex items-center gap-1 cursor-pointer">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /> Align Pin ({targetHeightCm.toFixed(2)} cm)
                  </button>
                )}
                {learningMode === "guided" && liquidAdded && noParallax && (
                  <button type="button" onClick={handleRecord} className="px-3.5 py-1.5 rounded-xl bg-emerald-600 text-white text-xs font-black flex items-center gap-1 cursor-pointer">
                    <Plus className="w-3.5 h-3.5" /> Record Method Trial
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

export default Exp15LiquidRefractiveIndex;
