// experiments/physics12/Exp14GlassSlabMicroscope.tsx
// Class 12 Physics E14: Determination of Refractive Index of a Glass Slab
// Using a Travelling Microscope (NCERT Experiments 14-18.pmd.pdf, pp. 1-5).

import React, { useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { Plus, Crosshair, CheckCircle2 } from "lucide-react";
import { PhysicsLabShell, LabObservationRow } from "../../framework/PhysicsLabShell";
import { ThreeLabCanvas } from "../../framework/ThreeLabCanvas";
import { E14_SLABS, computeGlassSlabMicroscopeReadings } from "./engines/opticsEngines";

type SlabStage = "r1_paper" | "r2_through_slab" | "r3_top_powder";

interface E14Row {
  id: string;
  slabName: string;
  r1: number;
  r2: number;
  r3: number;
  realD: number;
  appD: number;
  n: number;
}

export const Exp14GlassSlabMicroscope: React.FC = () => {
  const [learningMode, setLearningMode] = useState<"guided" | "independent">("guided");
  const [slabId, setSlabId] = useState<"crown_slab" | "flint_slab">("crown_slab");
  const [stage, setStage] = useState<SlabStage>("r1_paper");
  const [scopeCm, setScopeCm] = useState<number>(1.2);
  const [savedR1, setSavedR1] = useState<number | null>(null);
  const [savedR2, setSavedR2] = useState<number | null>(null);
  const [savedR3, setSavedR3] = useState<number | null>(null);
  const [guidedDone, setGuidedDone] = useState(false);
  const [indDone, setIndDone] = useState(false);
  const [rows, setRows] = useState<E14Row[]>([]);

  const slab = E14_SLABS.find((s) => s.id === slabId) ?? E14_SLABS[0];
  const ref = useMemo(() => computeGlassSlabMicroscopeReadings(slab.thicknessCm, slab.trueN), [slab]);
  const targetFocusCm = stage === "r1_paper" ? ref.r1Cm : stage === "r2_through_slab" ? ref.r2Cm : ref.r3Cm;
  const blurPx = Math.min(10, Math.abs(scopeCm - targetFocusCm) * 18);
  const inSharpFocus = Math.abs(scopeCm - targetFocusCm) <= 0.025;

  const liveRef = useRef({ stage, scopeCm });
  liveRef.current = { stage, scopeCm };

  const handleCommit = () => {
    const r1 = savedR1 ?? ref.r1Cm;
    const r2 = savedR2 ?? ref.r2Cm;
    const r3 = savedR3 ?? ref.r3Cm;
    const realD = Number((r3 - r1).toFixed(3));
    const appD = Number((r3 - r2).toFixed(3));
    if (appD <= 0.05) return;
    setRows((p) => [
      ...p,
      { id: `c12e14-${Date.now()}`, slabName: slab.name.split(" (")[0], r1, r2, r3, realD, appD, n: Number((realD / appD).toFixed(3)) },
    ]);
    setSavedR1(null);
    setSavedR2(null);
    setSavedR3(null);
  };

  const meanN = rows.length ? rows.reduce((a, b) => a + b.n, 0) / rows.length : null;
  const obsRows: LabObservationRow[] = rows.map((r) => ({
    id: r.id,
    cells: { slab: r.slabName, r1: r.r1.toFixed(2), r2: r.r2.toFixed(2), r3: r.r3.toFixed(2), real: r.realD.toFixed(2), app: r.appD.toFixed(2), n: r.n.toFixed(3) },
  }));

  return (
    <PhysicsLabShell
      experimentNumber={14}
      code="E14"
      sourcePdfRef="NCERT Class 12 Physics Lab Manual • Experiments 14-18.pmd.pdf, pp. 1–5 (Manual pp. 105–109)"
      overviewSummary="Focus a vertical 3D Travelling Microscope sequentially onto (1) an ink cross mark on paper (R₁), (2) the apparently raised cross mark viewed through a glass slab (R₂), and (3) lycopodium powder sprinkled on top of the slab (R₃) to determine n = (R₃ − R₁) / (R₃ − R₂)."
      aim="To determine refractive index of a glass slab using a travelling microscope."
      apparatus={[
        { name: "Travelling Microscope (Vertical Scale)", spec: "Vernier LC = 0.001 cm with rack-and-pinion fine focus" },
        { name: "Glass Slab, Ink Cross Paper & Lycopodium Powder", spec: "Crown glass (t = 1.80 cm, n = 1.52) or Flint glass (t = 1.50 cm, n = 1.62)" },
      ]}
      apparatusExplanation={[
        "Due to refraction at the glass-air boundary, the bottom ink cross mark appears raised vertically upward by Δt = t(1 − 1/n).",
        "Real thickness is (R₃ − R₁) and apparent thickness is (R₃ − R₂), so refractive index n = Real Depth / Apparent Depth = (R₃ − R₁) / (R₃ − R₂).",
      ]}
      theory={[
        "By Snell's Law for near-normal viewing through a parallel-sided glass slab: n = Real Depth / Apparent Depth = (R₃ − R₁) / (R₃ − R₂).",
      ]}
      formulae={[
        { name: "Refractive Index (Real / Apparent Depth)", formula: "n = (R₃ − R₁) / (R₃ − R₂)", units: "dimensionless" },
      ]}
      procedure={[
        "Stage 1: Focus microscope sharply on ink cross mark on paper without slab and save R₁.",
        "Stage 2: Place glass slab over the cross mark, raise microscope until the apparently raised cross comes back into crisp focus, and save R₂.",
        "Stage 3: Sprinkle lycopodium powder on top of the glass slab, raise microscope until powder grains are crisp, save R₃, and compute n = (R₃ − R₁)/(R₃ − R₂).",
      ]}
      precautions={[
        "Turn the rack-and-pinion focusing screw strictly upward to prevent backlash error.",
        "Keep lycopodium powder layer thin so top surface reading R₃ is not inflated.",
      ]}
      sourcesOfError={[
        "Backlash error in the vertical travelling microscope screw.",
        "Difficulty judging exact sharpest focus.",
      ]}
      discussion={[
        "Notice that R₃ − R₁ directly measures the true thickness of the glass slab without needing a Vernier Callipers!",
      ]}
      selfAssessment={[
        "Why does the ink cross mark appear raised closer to the microscope objective when the glass slab is placed over it?",
      ]}
      vivaQuestions={[
        {
          id: "c12e14-q1",
          topic: "Formula",
          question: "In the travelling microscope glass slab experiment, if R₁ = cross on paper, R₂ = cross through slab, and R₃ = lycopodium powder on top, what is refractive index n?",
          options: ["(R₃ − R₁) / (R₃ − R₂)", "(R₂ − R₁) / (R₃ − R₁)", "(R₃ − R₂) / (R₃ − R₁)", "(R₁ + R₂) / R₃"],
          correctIndex: 0,
          modelAnswer: "Real depth = R₃ − R₁ and apparent depth = R₃ − R₂, so n = (R₃ − R₁) / (R₃ − R₂).",
          explanation: "Always greater than 1 because R₂ > R₁ ⇒ (R₃ − R₂) < (R₃ − R₁).",
        },
      ]}
      learningMode={learningMode}
      onChangeLearningMode={setLearningMode}
      guidedSteps={[
        { title: "Focus & Save R₁ (Cross Mark on Paper)", instruction: "Select Stage 1, adjust microscope height until the cross mark is razor-sharp, and save R₁.", hint: `Focus R₁ = ${ref.r1Cm.toFixed(2)} cm.`, isComplete: savedR1 !== null || rows.length >= 1 },
        { title: "Focus & Save R₂ (Raised Cross Through Slab)", instruction: "Switch to Stage 2, raise microscope until the raised cross is razor-sharp, and save R₂.", hint: `Focus R₂ = ${ref.r2Cm.toFixed(2)} cm.`, isComplete: savedR2 !== null || rows.length >= 1 },
        { title: "Focus & Save R₃ (Lycopodium Powder) & Record n", instruction: "Switch to Stage 3, focus on top powder grains, save R₃, and record trial.", hint: `Focus R₃ = ${ref.r3Cm.toFixed(2)} cm.`, isComplete: rows.length >= 1 },
      ]}
      guidedCompleted={guidedDone}
      onCompleteGuided={() => setGuidedDone(true)}
      independentChallenge={{
        prompt: `With R₁ = ${ref.r1Cm} cm, R₂ = ${ref.r2Cm} cm, and R₃ = ${ref.r3Cm} cm, calculate Real Depth, Apparent Depth, and Refractive Index n.`,
        fields: [
          { key: "n", label: "Refractive Index n = (R₃−R₁)/(R₃−R₂)", unit: "ratio", expected: slab.trueN, tolerance: 0.03, hint: `(${ref.r3Cm} − ${ref.r1Cm}) / (${ref.r3Cm} − ${ref.r2Cm}) = ${slab.trueN}.` },
        ],
      }}
      independentPassed={indDone}
      onIndependentPassed={() => { setIndDone(true); handleCommit(); }}
      observationColumns={[
        { key: "slab", label: "Glass Slab" },
        { key: "r1", label: "R₁ (cm)", align: "right" },
        { key: "r2", label: "R₂ (cm)", align: "right" },
        { key: "r3", label: "R₃ (cm)", align: "right" },
        { key: "real", label: "Real Depth", align: "right" },
        { key: "app", label: "App. Depth", align: "right" },
        { key: "n", label: "n", align: "right" },
      ]}
      observationRows={obsRows}
      onDeleteRow={(id) => setRows((p) => p.filter((x) => x.id !== id))}
      onClearRows={() => setRows([])}
      minTrialsRecommended={2}
      calculations={
        meanN
          ? [{ title: "Refractive Index of Glass Slab", formula: "n = (R₃ − R₁) / (R₃ − R₂)", substitution: `Real = ${ref.realDepthCm} cm, Apparent = ${ref.apparentDepthCm} cm`, result: `n = ${meanN.toFixed(3)}` }]
          : []
      }
      results={[
        { label: "Measured Refractive Index (n)", value: meanN ? meanN.toFixed(3) : "Pending", subtext: slab.name, tone: "emerald" },
        { label: "Saved Readings", value: `R₁:${savedR1?.toFixed(2) ?? "—"} R₂:${savedR2?.toFixed(2) ?? "—"} R₃:${savedR3?.toFixed(2) ?? "—"}`, subtext: "cm on vertical microscope scale", tone: "blue" },
      ]}
      renderVirtualLab={() => (
        <div className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <ThreeLabCanvas
              badgeText="3D Travelling Microscope & Glass Slab (E14)"
              statusPill={inSharpFocus ? "SHARP FOCUS ACHIEVED ✓" : `Scope = ${scopeCm.toFixed(2)} cm (Out of Focus)`}
              heightClass="h-[300px]"
              initialCamera={{ azimuth: 0.3, elevation: 0.28, distance: 7.4, lookAtY: 0.2 }}
              buildScene={(_scene, root) => {
                const base = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.22, 2.4), new THREE.MeshStandardMaterial({ color: 0x334155 }));
                base.position.y = -1.6;
                root.add(base);
                const paper = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.04, 1.4), new THREE.MeshStandardMaterial({ color: 0xf8fafc }));
                paper.position.set(0.3, -1.46, 0);
                root.add(paper);

                const slabMesh = new THREE.Mesh(
                  new THREE.BoxGeometry(1.5, 0.9, 1.1),
                  new THREE.MeshStandardMaterial({ color: 0x7dd3fc, transparent: true, opacity: 0.52, roughness: 0.08 })
                );
                slabMesh.position.set(0.3, -0.98, 0);
                root.add(slabMesh);

                const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.14, 3.8, 16), new THREE.MeshStandardMaterial({ color: 0x64748b, metalness: 0.8 }));
                pillar.position.set(-1.1, 0.3, 0);
                root.add(pillar);

                const scopeTube = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.18, 1.5, 20), new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.7 }));
                scopeTube.position.set(0.3, 1.0, 0);
                root.add(scopeTube);

                return () => {
                  const cur = liveRef.current;
                  slabMesh.visible = cur.stage !== "r1_paper";
                  scopeTube.position.y = 0.2 + cur.scopeCm * 0.65;
                };
              }}
            />

            {/* Microscope Eyepiece Live Focus Viewfinder */}
            <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden flex flex-col">
              <div className="px-4 py-2 bg-slate-900 text-white text-xs font-black flex justify-between">
                <span className="flex items-center gap-1.5"><Crosshair className="w-3.5 h-3.5 text-sky-400" /> Microscope Eyepiece View</span>
                <span className={inSharpFocus ? "text-emerald-400" : "text-amber-300"}>{inSharpFocus ? "RAZOR SHARP ✓" : "BLURRY — ADJUST FOCUS"}</span>
              </div>
              <div className="flex-1 bg-slate-950 p-4 flex items-center justify-center">
                <svg viewBox="0 0 220 220" className="w-52 h-52">
                  <circle cx="110" cy="110" r="98" fill="#f8fafc" stroke="#475569" strokeWidth="6" />
                  <g style={{ filter: `blur(${blurPx.toFixed(1)}px)` }}>
                    {stage === "r3_top_powder" ? (
                      <g fill="#ca8a04">
                        {[72, 95, 118, 136, 86, 128, 105, 145].map((x, idx) => (
                          <circle key={idx} cx={x} cy={70 + (idx % 4) * 26} r={3.5 + (idx % 2) * 2} />
                        ))}
                      </g>
                    ) : (
                      <g stroke="#1e293b" strokeWidth="4">
                        <line x1="70" y1="70" x2="150" y2="150" />
                        <line x1="150" y1="70" x2="70" y2="150" />
                      </g>
                    )}
                  </g>
                  <line x1="18" y1="110" x2="202" y2="110" stroke={inSharpFocus ? "#10b981" : "#ef4444"} strokeWidth="1.2" />
                  <line x1="110" y1="18" x2="110" y2="202" stroke={inSharpFocus ? "#10b981" : "#ef4444"} strokeWidth="1.2" />
                </svg>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 p-4 space-y-3">
            <div className="flex flex-wrap gap-2">
              {E14_SLABS.map((s) => (
                <button key={s.id} type="button" onClick={() => { setSlabId(s.id); setSavedR1(null); setSavedR2(null); setSavedR3(null); }} className={`px-3 py-1.5 rounded-xl text-xs font-bold border cursor-pointer ${slabId === s.id ? "bg-slate-900 text-white border-slate-900" : "bg-slate-50 text-slate-700 border-slate-200"}`}>
                  {s.name}
                </button>
              ))}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              {([
                { id: "r1_paper", label: "1. Focus Paper Cross (R₁)" },
                { id: "r2_through_slab", label: "2. Focus Through Slab (R₂)" },
                { id: "r3_top_powder", label: "3. Focus Top Powder (R₃)" },
              ] as const).map((stObj) => (
                <button key={stObj.id} type="button" onClick={() => setStage(stObj.id)} className={`p-2 rounded-xl border text-xs font-bold cursor-pointer ${stage === stObj.id ? "bg-blue-600 text-white border-blue-600" : "bg-slate-50 text-slate-700 border-slate-200"}`}>
                  {stObj.label}
                </button>
              ))}
            </div>
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs font-bold text-slate-700">
                <span>Vertical Microscope Scale Reading (cm)</span>
                <span className="font-mono text-indigo-700">{scopeCm.toFixed(2)} cm</span>
              </div>
              <input type="range" min={0.8} max={3.4} step={0.01} value={scopeCm} onChange={(e) => setScopeCm(parseFloat(e.target.value))} className="w-full accent-blue-600 cursor-pointer" />
              <div className="flex flex-wrap justify-end gap-2">
                {learningMode === "guided" && (
                  <button type="button" onClick={() => setScopeCm(targetFocusCm)} className="px-3 py-1.5 rounded-xl bg-slate-100 text-xs font-bold flex items-center gap-1 cursor-pointer">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /> Auto-Focus ({targetFocusCm.toFixed(2)} cm)
                  </button>
                )}
                {inSharpFocus && (
                  <button
                    type="button"
                    onClick={() => {
                      if (stage === "r1_paper") setSavedR1(Number(scopeCm.toFixed(3)));
                      else if (stage === "r2_through_slab") setSavedR2(Number(scopeCm.toFixed(3)));
                      else setSavedR3(Number(scopeCm.toFixed(3)));
                    }}
                    className="px-3 py-1.5 rounded-xl bg-blue-600 text-white text-xs font-black cursor-pointer"
                  >
                    Save {stage === "r1_paper" ? "R₁" : stage === "r2_through_slab" ? "R₂" : "R₃"}
                  </button>
                )}
                {learningMode === "guided" && savedR1 !== null && savedR2 !== null && savedR3 !== null && (
                  <button type="button" onClick={handleCommit} className="px-3.5 py-1.5 rounded-xl bg-emerald-600 text-white text-xs font-black flex items-center gap-1 cursor-pointer">
                    <Plus className="w-3.5 h-3.5" /> Record Slab Trial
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

export default Exp14GlassSlabMicroscope;
