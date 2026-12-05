// experiments/physics11/Exp12SurfaceTension.tsx
// Experiment 12 (E12): Determination of Surface Tension of Water by Capillary Rise Method
// (NCERT kelm106.pdf, pp. 7-10).

import React, { useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { Plus, Crosshair } from "lucide-react";
import { PhysicsLabShell, LabObservationRow } from "../../framework/PhysicsLabShell";
import { ThreeLabCanvas } from "../../framework/ThreeLabCanvas";
import {
  E12_TRUE_S,
  E12_TUBES,
  computeCapillaryRise,
  computeSurfaceTensionFromMeasurements,
} from "./engines/batch3Engines";

interface E12Row {
  id: string;
  tubeName: string;
  radiusMm: number;
  heightCm: number;
  surfaceTension: number;
}

export const Exp12SurfaceTension: React.FC = () => {
  const [learningMode, setLearningMode] = useState<"guided" | "independent">("guided");
  const [tubeId, setTubeId] = useState<"tube1" | "tube2" | "tube3">("tube2");
  const [scopeHeightCm, setScopeHeightCm] = useState<number>(2.0);
  const [guidedDone, setGuidedDone] = useState(false);
  const [indDone, setIndDone] = useState(false);
  const [rows, setRows] = useState<E12Row[]>([]);

  const tube = E12_TUBES.find((t) => t.id === tubeId) ?? E12_TUBES[1];
  const phys = useMemo(() => computeCapillaryRise(tube.radiusMm), [tube.radiusMm]);
  const alignedWithMeniscus = Math.abs(scopeHeightCm - phys.riseHeightCm) <= 0.05;

  const liveRef = useRef({ riseCm: phys.riseHeightCm, radiusMm: tube.radiusMm, scopeHeightCm });
  liveRef.current = { riseCm: phys.riseHeightCm, radiusMm: tube.radiusMm, scopeHeightCm };

  const handleRecord = () => {
    const measuredH = Number(scopeHeightCm.toFixed(3));
    const S = computeSurfaceTensionFromMeasurements(tube.radiusMm, measuredH);
    setRows((prev) => [
      ...prev,
      {
        id: `e12-${Date.now()}`,
        tubeName: tube.name.split(" (")[0],
        radiusMm: tube.radiusMm,
        heightCm: measuredH,
        surfaceTension: S,
      },
    ]);
  };

  const meanS = rows.length ? rows.reduce((a, b) => a + b.surfaceTension, 0) / rows.length : null;
  const obsRows: LabObservationRow[] = rows.map((r) => ({
    id: r.id,
    cells: {
      tube: r.tubeName,
      r: r.radiusMm.toFixed(2),
      h: r.heightCm.toFixed(2),
      S: r.surfaceTension.toFixed(4),
    },
  }));

  return (
    <PhysicsLabShell
      experimentNumber={12}
      code="E12"
      sourcePdfRef="NCERT Class 11 Physics Lab Manual (2025–26) • kelm106.pdf, pp. 7–10 (Manual pp. 95–98)"
      overviewSummary="Dip three clean glass capillary tubes of different bore radii into pure water, align a Travelling Microscope crosshair with the lower concave meniscus to measure capillary rise h, and compute Surface Tension S."
      aim="To determine the surface tension of water by capillary rise method."
      apparatus={[
        { name: "Three Clean Glass Capillary Tubes", spec: "Uniform internal bore radii r = 0.35 mm, 0.50 mm, and 0.70 mm" },
        { name: "Glass Water Beaker & Pointer Pin", spec: "Pure water (ρ = 1000 kg/m³); bent pointer pin just touching free water surface" },
        { name: "Travelling Microscope", spec: "Vertical & horizontal Vernier scale (LC = 0.001 cm) with crosshair eyepiece" },
      ]}
      apparatusExplanation={[
        "Water wets clean glass (angle of contact θ ≈ 0°), forming a concave meniscus whose upward surface-tension pull raises the water column inside narrow capillaries.",
        "The travelling microscope measures both the vertical capillary rise h (from pointer tip to bottom of meniscus) and internal bore diameter d = 2r.",
      ]}
      theory={[
        "Upward vertical force due to surface tension around the meniscus circumference is 2πr S cos θ. At equilibrium this balances the weight of the liquid column including meniscus volume: πr²(h + r/3)ρg.",
        "For pure water in clean glass (cos θ ≈ 1): S = r (h + r/3) ρ g / 2.",
      ]}
      formulae={[
        { name: "Surface Tension (with meniscus correction)", formula: "S = r (h + r/3) ρ g / 2", units: "N/m (J/m²)" },
        { name: "Jurin's Law (Inverse Relation)", formula: "h · r ≈ 2S / (ρg) = constant", units: "m²" },
      ]}
      procedure={[
        "Clean the capillary tubes thoroughly and clamp Tube 1 vertically in the water beaker alongside the surface pointer pin.",
        "Focus the Travelling Microscope horizontally onto the lower concave meniscus inside the capillary tube and record height h.",
        "Note internal bore radius r (from cross-sectional microscope measurement) and compute S = r(h + r/3)ρg / 2.",
        "Repeat for Capillary Tubes 2 and 3 (verifying that finer bore produces higher rise h) and compute mean Surface Tension S.",
      ]}
      precautions={[
        "Capillary tubes and water must be completely free of grease or soap (impurities drastically reduce S).",
        "Keep the capillary tube strictly vertical and always focus on the lowest point of the concave meniscus.",
      ]}
      sourcesOfError={[
        "Traces of grease on inner glass walls altering angle of contact θ > 0°.",
        "Non-uniform capillary bore radius or temperature variation.",
      ]}
      discussion={[
        "Adding detergent/soap lowers surface tension S of water, immediately dropping the capillary rise h.",
      ]}
      selfAssessment={[
        "Why does water rise higher in a narrower capillary tube than in a wider tube?",
        "Why is the term (r/3) added to the meniscus height h in the NCERT formula?",
      ]}
      vivaQuestions={[
        {
          id: "e12-q1",
          topic: "Formula",
          question: "What is the NCERT formula for surface tension S of water (θ ≈ 0°) including meniscus volume correction?",
          options: ["S = r (h + r/3) ρ g / 2", "S = 2 r h ρ g", "S = ρ g / (r h)", "S = π r² h"],
          correctIndex: 0,
          modelAnswer: "S = r(h + r/3)ρg / 2, where r/3 accounts for the liquid held in the hemispherical concave meniscus above its lowest point.",
          explanation: "Volume of cylinder minus hemisphere = πr³ − (2/3)πr³ = (1/3)πr³.",
        },
        {
          id: "e12-q2",
          topic: "Jurin's Law",
          question: "If the internal radius r of a capillary tube is halved, how does the capillary rise height h change?",
          options: ["It approximately doubles (h ∝ 1/r).", "It becomes half.", "It stays constant.", "It becomes four times."],
          correctIndex: 0,
          modelAnswer: "Because h ≈ 2S / (rρg), capillary rise is inversely proportional to internal bore radius r.",
          explanation: "Upward perimeter force scales as r while downward weight scales as r².",
        },
      ]}
      learningMode={learningMode}
      onChangeLearningMode={setLearningMode}
      guidedSteps={[
        {
          title: "Focus Travelling Microscope onto Meniscus",
          instruction: "Adjust the Travelling Microscope elevation until the horizontal crosshair sits tangentially on the lowest point of the concave water meniscus.",
          hint: "Slide Microscope Height until status shows 'Meniscus Aligned!'.",
          isComplete: alignedWithMeniscus,
        },
        {
          title: "Measure All 3 Capillary Tubes",
          instruction: "Switch across Fine (0.35 mm), Medium (0.50 mm), and Wide (0.70 mm) capillary tubes and record 3 trials.",
          hint: `Recorded ${rows.length}/3 tubes.`,
          isComplete: rows.length >= 3,
        },
      ]}
      guidedCompleted={guidedDone}
      onCompleteGuided={() => setGuidedDone(true)}
      independentChallenge={{
        prompt: `For ${tube.name} (r = ${tube.radiusMm} mm = ${(tube.radiusMm / 1000).toFixed(
          5
        )} m) and capillary rise h = ${phys.riseHeightCm.toFixed(2)} cm, calculate Surface Tension S = r(h + r/3)ρg / 2 (N/m).`,
        fields: [
          {
            key: "S",
            label: "Surface Tension S",
            unit: "N/m",
            expected: E12_TRUE_S,
            tolerance: 0.004,
            hint: `Use SI units (r in m, h in m, ρ = 1000 kg/m³, g = 9.8 m/s²) ⇒ S ≈ ${E12_TRUE_S} N/m.`,
          },
        ],
      }}
      independentPassed={indDone}
      onIndependentPassed={() => {
        setIndDone(true);
        handleRecord();
      }}
      observationColumns={[
        { key: "tube", label: "Capillary Tube" },
        { key: "r", label: "Radius r (mm)", align: "right" },
        { key: "h", label: "Rise h (cm)", align: "right" },
        { key: "S", label: "Surface Tension S (N/m)", align: "right" },
      ]}
      observationRows={obsRows}
      onDeleteRow={(id) => setRows((p) => p.filter((x) => x.id !== id))}
      onClearRows={() => setRows([])}
      calculations={
        meanS !== null
          ? [
              {
                title: `Mean Surface Tension of Water (${rows.length} capillaries)`,
                formula: "S = r (h + r/3) ρ g / 2",
                substitution: `(${rows.map((r) => r.surfaceTension.toFixed(4)).join(" + ")}) / ${rows.length}`,
                result: `S = ${meanS.toFixed(4)} N/m (Standard at 20°C = ${E12_TRUE_S} N/m)`,
              },
            ]
          : []
      }
      results={[
        {
          label: "Surface Tension of Water (S)",
          value: meanS !== null ? `${meanS.toFixed(4)} N/m` : "Pending",
          subtext: `Reference at 20 °C: ${E12_TRUE_S} N/m`,
          tone: "emerald",
        },
        {
          label: "Current Capillary Rise (h)",
          value: `${phys.riseHeightCm.toFixed(2)} cm`,
          subtext: `Bore radius r = ${tube.radiusMm.toFixed(2)} mm`,
          tone: "blue",
        },
      ]}
      renderVirtualLab={() => (
        <div className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <ThreeLabCanvas
              badgeText="3D Capillary Rise Bench (E12)"
              statusPill={alignedWithMeniscus ? "Microscope Aligned with Meniscus!" : `Scope h = ${scopeHeightCm.toFixed(2)} cm`}
              heightClass="h-[310px] sm:h-[340px]"
              initialCamera={{ azimuth: 0.25, elevation: 0.16, distance: 7.8, lookAtY: 0.3 }}
              buildScene={(_scene, root) => {
                const glass = new THREE.MeshStandardMaterial({ color: 0xe0f2fe, transparent: true, opacity: 0.38, roughness: 0.08 });
                const water = new THREE.MeshStandardMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.58, roughness: 0.12 });
                const standMat = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.72, roughness: 0.35 });

                // Beaker & Water
                const beaker = new THREE.Mesh(new THREE.CylinderGeometry(1.45, 1.4, 2.0, 32, 1, true), glass);
                beaker.position.set(0, -1.2, 0);
                root.add(beaker);
                const waterBody = new THREE.Mesh(new THREE.CylinderGeometry(1.38, 1.35, 1.4, 32), water);
                waterBody.position.set(0, -1.5, 0);
                root.add(waterBody);

                // Vertical Capillary Glass Tube
                const capTube = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 4.2, 24), glass);
                capTube.position.set(0, 0.8, 0);
                root.add(capTube);

                const capWater = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 1.0, 20), water);
                root.add(capWater);

                // Travelling Microscope Barrel pointing at meniscus
                const scopeGroup = new THREE.Group();
                scopeGroup.position.set(-2.3, 0, 0);
                root.add(scopeGroup);
                const scopeBarrel = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.18, 1.6, 20), standMat);
                scopeBarrel.rotation.z = Math.PI / 2;
                scopeGroup.add(scopeBarrel);

                return () => {
                  const cur = liveRef.current;
                  const hWorld = (cur.riseCm / 5.0) * 2.6;
                  capWater.scale.y = hWorld;
                  capWater.position.set(0, -0.8 + hWorld / 2, 0);
                  scopeGroup.position.y = -0.8 + (cur.scopeHeightCm / 5.0) * 2.6;
                };
              }}
            />

            {/* Travelling Microscope Crosshair Viewfinder SVG */}
            <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden flex flex-col">
              <div className="px-4 py-2 bg-slate-900 text-white text-xs font-black flex items-center justify-between">
                <span className="flex items-center gap-1.5">
                  <Crosshair className="w-3.5 h-3.5 text-sky-400" />
                  Travelling Microscope Eyepiece
                </span>
                <span className="font-mono text-sky-300">Scope: {scopeHeightCm.toFixed(2)} cm</span>
              </div>
              <div className="flex-1 bg-slate-950 p-4 flex items-center justify-center">
                <svg viewBox="0 0 240 240" className="w-56 h-56">
                  <defs>
                    <clipPath id="scopeLens">
                      <circle cx="120" cy="120" r="102" />
                    </clipPath>
                  </defs>
                  <circle cx="120" cy="120" r="106" fill="#0f172a" stroke="#475569" strokeWidth="6" />
                  <g clipPath="url(#scopeLens)">
                    <rect x="0" y="0" width="240" height="240" fill="#dbeafe" />
                    {/* Capillary Walls & Concave Meniscus shifted relative to scopeHeightCm */}
                    {(() => {
                      const dy = (scopeHeightCm - phys.riseHeightCm) * 55;
                      const menY = 120 + dy;
                      return (
                        <g>
                          <rect x="78" y="0" width="84" height="240" fill="#f0f9ff" stroke="#64748b" strokeWidth="4" />
                          <path
                            d={`M 80 ${menY - 18} Q 120 ${menY + 18} 160 ${menY - 18} L 160 260 L 80 260 Z`}
                            fill="#38bdf8"
                            fillOpacity="0.72"
                          />
                          <path
                            d={`M 80 ${menY - 18} Q 120 ${menY + 18} 160 ${menY - 18}`}
                            fill="none"
                            stroke="#0369a1"
                            strokeWidth="2.5"
                          />
                        </g>
                      );
                    })()}
                    {/* Fixed Eyepiece Crosshair */}
                    <line x1="18" y1="120" x2="222" y2="120" stroke={alignedWithMeniscus ? "#10b981" : "#ef4444"} strokeWidth="1.6" />
                    <line x1="120" y1="18" x2="120" y2="222" stroke={alignedWithMeniscus ? "#10b981" : "#ef4444"} strokeWidth="1.6" />
                  </g>
                </svg>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 p-4 space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              {E12_TUBES.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => {
                    setTubeId(t.id);
                    setScopeHeightCm(2.0);
                  }}
                  className={`p-2.5 rounded-xl border text-xs font-bold cursor-pointer ${
                    tubeId === t.id ? "bg-blue-600 text-white border-blue-600" : "bg-slate-50 text-slate-800 border-slate-200"
                  }`}
                >
                  {t.name}
                </button>
              ))}
            </div>

            <div className="space-y-2">
              <div className="flex justify-between text-xs font-bold text-slate-700">
                <span>Adjust Travelling Microscope Height (Align Crosshair with Meniscus Bottom):</span>
                <span className="font-mono text-indigo-700">h = {scopeHeightCm.toFixed(2)} cm</span>
              </div>
              <input
                type="range"
                min={0.5}
                max={5.0}
                step={0.02}
                value={scopeHeightCm}
                onChange={(e) => setScopeHeightCm(parseFloat(e.target.value))}
                className="w-full accent-blue-600 cursor-pointer"
              />
              <div className="flex justify-end gap-2">
                {learningMode === "guided" && (
                  <button
                    type="button"
                    onClick={() => setScopeHeightCm(Number(phys.riseHeightCm.toFixed(2)))}
                    className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-bold cursor-pointer"
                  >
                    Snap to Meniscus Bottom
                  </button>
                )}
                {learningMode === "guided" && alignedWithMeniscus && (
                  <button
                    type="button"
                    onClick={handleRecord}
                    className="px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black flex items-center gap-1 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" /> Record Capillary Trial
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

export default Exp12SurfaceTension;
