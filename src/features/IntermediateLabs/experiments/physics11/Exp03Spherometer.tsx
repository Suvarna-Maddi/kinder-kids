// experiments/physics11/Exp03Spherometer.tsx
// Experiment 3 (E3): Determination of Radius of Curvature of a Spherical Surface
// by a Spherometer (NCERT kelm102.pdf, pp. 20-25).

import React, { useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { CheckCircle2, Plus } from "lucide-react";
import { PhysicsLabShell, LabObservationRow } from "../../framework/PhysicsLabShell";
import { ThreeLabCanvas } from "../../framework/ThreeLabCanvas";
import {
  E3_SURFACES,
  computeRadiusOfCurvatureCm,
  computeSpherometerDial,
  computeTrueSagittaCm,
} from "./engines/batch1Engines";

interface E3Row {
  id: string;
  surfaceName: string;
  h0Mm: number;
  hSurfMm: number;
  sagittaMm: number;
  radiusCm: number;
}

export const Exp03Spherometer: React.FC = () => {
  const [learningMode, setLearningMode] = useState<"guided" | "independent">("guided");
  const [surfaceId, setSurfaceId] = useState<"plane" | "convex_18" | "convex_25" | "concave_20">("plane");
  const [legSpacingCm, setLegSpacingCm] = useState<number>(4.0);
  const [screwHeightMm, setScrewHeightMm] = useState<number>(4.2);
  const [planeRefMm, setPlaneRefMm] = useState<number | null>(null);
  const [guidedDone, setGuidedDone] = useState(false);
  const [indDone, setIndDone] = useState(false);
  const [rows, setRows] = useState<E3Row[]>([]);

  const surface = E3_SURFACES.find((s) => s.id === surfaceId) ?? E3_SURFACES[0];
  // Base plane glass plate reference is 2.00 mm on pitch scale
  const truePlaneMm = 2.0;
  const trueSagittaMm = useMemo(() => {
    if (!surface.trueRadiusCm) return 0;
    const hCm = computeTrueSagittaCm(surface.trueRadiusCm, legSpacingCm);
    return Number((hCm * 10).toFixed(3));
  }, [surface, legSpacingCm]);

  const contactHeightMm =
    surface.type === "plane"
      ? truePlaneMm
      : surface.type === "convex"
      ? Number((truePlaneMm + trueSagittaMm).toFixed(2))
      : Number((truePlaneMm - trueSagittaMm).toFixed(2));

  const inContact = Math.abs(screwHeightMm - contactHeightMm) <= 0.02;
  const dial = computeSpherometerDial(screwHeightMm, 1.0, 100);

  const liveRef = useRef({ screwHeightMm, contactHeightMm, surfaceType: surface.type });
  liveRef.current = { screwHeightMm, contactHeightMm, surfaceType: surface.type };

  const activeSagittaMm =
    planeRefMm !== null ? Number(Math.abs(screwHeightMm - planeRefMm).toFixed(3)) : Number(Math.abs(screwHeightMm - truePlaneMm).toFixed(3));
  const computedR = activeSagittaMm > 0.01 ? computeRadiusOfCurvatureCm(legSpacingCm, activeSagittaMm / 10) : null;

  const handleRecord = () => {
    if (surface.type === "plane") {
      setPlaneRefMm(screwHeightMm);
      return;
    }
    const h0 = planeRefMm ?? truePlaneMm;
    const hMm = Number(Math.abs(screwHeightMm - h0).toFixed(3));
    if (hMm < 0.02) return;
    const R = computeRadiusOfCurvatureCm(legSpacingCm, hMm / 10);
    setRows((prev) => [
      ...prev,
      {
        id: `e3-${Date.now()}`,
        surfaceName: surface.name.split(" (")[0],
        h0Mm: h0,
        hSurfMm: screwHeightMm,
        sagittaMm: hMm,
        radiusCm: R,
      },
    ]);
  };

  const meanH = rows.length ? rows.reduce((a, b) => a + b.sagittaMm, 0) / rows.length : null;
  const meanR = rows.length ? rows.reduce((a, b) => a + b.radiusCm, 0) / rows.length : null;

  const obsRows: LabObservationRow[] = rows.map((r) => ({
    id: r.id,
    cells: {
      surf: r.surfaceName,
      h0: r.h0Mm.toFixed(2),
      hs: r.hSurfMm.toFixed(2),
      h: r.sagittaMm.toFixed(2),
      rCm: r.radiusCm.toFixed(2),
    },
  }));

  return (
    <PhysicsLabShell
      experimentNumber={3}
      code="E3"
      sourcePdfRef="NCERT Class 11 Physics Lab Manual (2025–26) • kelm102.pdf, pp. 20–25 (Manual pp. 42–47)"
      overviewSummary="Operate a 3-legged metallic Spherometer on a plane glass reference plate and convex/concave spherical surfaces to determine sagitta (h) and calculate the radius of curvature R = l²/(6h) + h/2."
      aim="To determine the radius of curvature of a given spherical surface by a spherometer."
      apparatus={[
        { name: "Spherometer", spec: "3 equilateral outer legs (spacing l = 4.0 cm), central micrometer screw, Pitch = 1 mm, 100 circular divisions, LC = 0.01 mm" },
        { name: "Plane Glass Plate", spec: "Flat reference surface for zero/initial plane reading (h₀)" },
        { name: "Spherical Surfaces", spec: "Convex watch glass (R ≈ 18.5 cm), Convex lens (R ≈ 25.0 cm), Concave mirror (R ≈ 20.0 cm)" },
      ]}
      apparatusExplanation={[
        "Three fixed outer legs stand at the vertices of an equilateral triangle of side l, supporting a central micrometer screw passing vertically through the centroid.",
        "A circular brass disc graduated into 100 divisions rotates alongside a vertical millimetre pitch scale.",
      ]}
      theory={[
        "When the three outer legs rest on a spherical surface of radius R and the central screw tip just touches the vertex of the surface, the vertical rise or depression relative to the plane of the three leg tips is the sagitta h.",
        "By chord geometry of a sphere intersecting an equilateral triangle of side l (circumradius a = l/√3): h(2R − h) = a² = l²/3, which rearranges directly to R = l²/(6h) + h/2.",
      ]}
      formulae={[
        { name: "Least Count (LC)", formula: "LC = Pitch / N", units: "0.01 mm" },
        { name: "Sagitta (h)", formula: "h = |h_surface − h_plane|", units: "cm (or mm)" },
        { name: "Radius of Curvature (R)", formula: "R = (l² / 6h) + (h / 2)", units: "cm" },
      ]}
      procedure={[
        "Determine pitch (1 mm) and Least Count (0.01 mm) of the spherometer, and confirm the mean equilateral leg spacing l (4.00 cm).",
        "Place the spherometer on the Plane Glass Plate, lower the central screw until its tip just touches its reflection (zero wobble), and record plane reference reading h₀.",
        "Transfer the spherometer onto the convex/concave spherical surface and turn the circular disc until the central tip just contacts the curved surface.",
        "Calculate sagitta h = |h_surface − h₀| and apply R = l²/(6h) + h/2 across 3 trials.",
      ]}
      precautions={[
        "Avoid backlash by turning the central screw in one direction while approaching contact.",
        "Stop turning immediately when the central tip touches the surface (do not let outer legs rock/wobble).",
      ]}
      sourcesOfError={[
        "Error in measuring equilateral leg spacing l (since l appears squared in R = l²/6h).",
        "Backlash error in the central screw or imprecise detection of tip contact.",
      ]}
      discussion={[
        "Because l² is divided by 6h, even a small error in sagitta h or leg spacing l magnifies the percentage uncertainty in R.",
      ]}
      selfAssessment={[
        "Why must the three outer legs of a spherometer form an equilateral triangle?",
        "How does the central screw reading differ between a convex and a concave surface?",
      ]}
      vivaQuestions={[
        {
          id: "e3-q1",
          topic: "Formula",
          question: "What is the exact NCERT formula for the radius of curvature R measured by a spherometer of leg spacing l and sagitta h?",
          options: ["R = l²/(6h) + h/2", "R = 6h/l²", "R = l/(2h)", "R = π l² h"],
          correctIndex: 0,
          modelAnswer: "R = l²/(6h) + h/2, derived from h(2R − h) = a² where circumradius a = l/√3.",
          explanation: "Substituting a² = l²/3 into 2Rh − h² = a² gives R = l²/(6h) + h/2.",
        },
        {
          id: "e3-q2",
          topic: "Sagitta Measurement",
          question: "Why do we first place the spherometer on a plane glass plate before measuring a curved lens?",
          options: [
            "To obtain the flat reference height h₀ so that the true elevation/depression h = |h_surface − h₀| can be determined.",
            "To polish the central screw.",
            "To determine the refractive index of the glass.",
            "To measure the mass of the lens.",
          ],
          correctIndex: 0,
          modelAnswer: "The plane glass plate establishes the co-planar zero level h₀ of the three outer legs.",
          explanation: "Without h₀, you cannot tell how far above or below the outer-leg plane the spherical vertex lies.",
        },
        {
          id: "e3-q3",
          topic: "Sensitivity",
          question: "Which measured quantity contributes the highest fractional error in R = l²/(6h) + h/2 when h is very small?",
          options: ["Sagitta h and leg spacing l", "Room temperature", "Color of the brass disc", "Atmospheric pressure"],
          correctIndex: 0,
          modelAnswer: "Since l is squared and h is small in the denominator, small errors in h and l produce the largest relative error in R.",
          explanation: "ΔR/R ≈ 2(Δl/l) + (Δh/h) for h << l.",
        },
      ]}
      learningMode={learningMode}
      onChangeLearningMode={setLearningMode}
      guidedSteps={[
        {
          title: "Set Reference on Plane Glass Plate",
          instruction: "Select Plane Glass Plate, lower central screw to touch glass, and click 'Save Plane Reference h₀'.",
          hint: "Touch plane glass and save h₀.",
          isComplete: planeRefMm !== null,
        },
        {
          title: "Switch to a Spherical Surface",
          instruction: "Select the Convex Watch Glass, Convex Lens, or Concave Mirror.",
          hint: "Click any curved surface below.",
          isComplete: surface.type !== "plane",
        },
        {
          title: "Bring Central Tip to Exact Contact",
          instruction: "Turn the circular brass disc until the central screw tip just touches the curved surface without rocking.",
          hint: "Adjust height slider or click 'Touch Surface Gently'.",
          isComplete: surface.type !== "plane" && inContact,
        },
        {
          title: "Record 3 Curvature Trials",
          instruction: "Record at least 3 readings across curved surfaces to verify R = l²/(6h) + h/2.",
          hint: `Recorded ${rows.length}/3 trials.`,
          isComplete: rows.length >= 3,
        },
      ]}
      guidedCompleted={guidedDone}
      onCompleteGuided={() => setGuidedDone(true)}
      independentChallenge={{
        prompt:
          "Measure a curved surface relative to h₀ = 2.00 mm (l = 4.00 cm) and enter the sagitta h (mm) and calculated Radius of Curvature R (cm).",
        fields: [
          {
            key: "h",
            label: "Sagitta h",
            unit: "mm",
            expected: trueSagittaMm,
            tolerance: 0.05,
            hint: `h = |h_surface − h₀| ≈ ${trueSagittaMm.toFixed(2)} mm.`,
          },
          {
            key: "R",
            label: "Radius of Curvature R",
            unit: "cm",
            expected: surface.trueRadiusCm ?? 18.5,
            tolerance: 0.8,
            hint: `Use R = l²/(6h) + h/2 with l and h in cm (≈ ${(surface.trueRadiusCm ?? 18.5).toFixed(1)} cm).`,
          },
        ],
      }}
      independentPassed={indDone}
      onIndependentPassed={() => {
        setIndDone(true);
        handleRecord();
      }}
      observationColumns={[
        { key: "surf", label: "Spherical Surface" },
        { key: "h0", label: "Plane h₀ (mm)", align: "right" },
        { key: "hs", label: "Surface hₛ (mm)", align: "right" },
        { key: "h", label: "Sagitta h (mm)", align: "right" },
        { key: "rCm", label: "Radius R (cm)", align: "right" },
      ]}
      observationRows={obsRows}
      onDeleteRow={(id) => setRows((p) => p.filter((x) => x.id !== id))}
      onClearRows={() => setRows([])}
      calculations={
        meanH && meanR
          ? [
              {
                title: `Mean Sagitta & Radius of Curvature (l = ${legSpacingCm.toFixed(2)} cm)`,
                formula: "R = l² / (6h) + h / 2",
                substitution: `(${legSpacingCm.toFixed(2)}² / (6 × ${(meanH / 10).toFixed(4)})) + (${(meanH / 10).toFixed(4)} / 2)`,
                result: `R = ${meanR.toFixed(2)} cm`,
              },
            ]
          : []
      }
      results={[
        {
          label: "Mean Sagitta (h)",
          value: meanH !== null ? `${meanH.toFixed(3)} mm` : "Pending",
          subtext: meanH !== null ? `${(meanH / 10).toFixed(4)} cm` : "Record spherical trials",
          tone: "blue",
        },
        {
          label: "Radius of Curvature (R)",
          value: meanR !== null ? `${meanR.toFixed(2)} cm` : "Pending",
          subtext: `Equilateral leg spacing l = ${legSpacingCm.toFixed(2)} cm`,
          tone: "emerald",
        },
      ]}
      renderVirtualLab={() => (
        <div className="space-y-4">
          <ThreeLabCanvas
            badgeText="3D Spherometer Apparatus (E3)"
            statusPill={inContact ? "Central Tip Touching Surface!" : undefined}
            initialCamera={{ azimuth: 0.45, elevation: 0.34, distance: 8.2, lookAtY: 0.2 }}
            buildScene={(_scene, root) => {
              const brass = new THREE.MeshStandardMaterial({ color: 0xd4a843, metalness: 0.86, roughness: 0.22 });
              const steel = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.9, roughness: 0.18 });
              const glass = new THREE.MeshStandardMaterial({
                color: 0x7dd3fc,
                transparent: true,
                opacity: 0.55,
                roughness: 0.1,
                metalness: 0.15,
              });

              // Base Surface (Glass Plate / Convex Dome / Concave Dish)
              const planePlate = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.25, 5.2), glass);
              planePlate.position.y = -1.6;
              root.add(planePlate);

              const convexDome = new THREE.Mesh(
                new THREE.SphereGeometry(3.8, 36, 20, 0, Math.PI * 2, 0, 0.52),
                glass
              );
              convexDome.position.y = -4.95;
              root.add(convexDome);

              const concaveDish = new THREE.Mesh(
                new THREE.CylinderGeometry(2.2, 2.2, 0.45, 36),
                new THREE.MeshStandardMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.45 })
              );
              concaveDish.position.y = -1.7;
              root.add(concaveDish);

              // Spherometer Frame (Equilateral Triangle Platform + 3 Outer Legs)
              const sphero = new THREE.Group();
              sphero.position.y = -1.45;
              root.add(sphero);

              const triPlate = new THREE.Mesh(new THREE.CylinderGeometry(1.55, 1.55, 0.16, 3), brass);
              triPlate.position.y = 1.4;
              sphero.add(triPlate);

              const legR = 1.3;
              for (let i = 0; i < 3; i++) {
                const ang = (i * 2 * Math.PI) / 3;
                const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.03, 1.42, 16), steel);
                leg.position.set(Math.cos(ang) * legR, 0.7, Math.sin(ang) * legR);
                sphero.add(leg);
              }

              // Vertical Pitch Scale
              const pitchScale = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.8, 0.05), steel);
              pitchScale.position.set(1.05, 2.2, 0);
              sphero.add(pitchScale);

              // Central Rotating Screw & Graduated Circular Disc
              const screwGroup = new THREE.Group();
              sphero.add(screwGroup);

              const centralScrew = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.03, 2.8, 18), steel);
              centralScrew.position.y = 1.45;
              screwGroup.add(centralScrew);

              const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.92, 0.92, 0.1, 40), brass);
              disc.position.y = 2.55;
              screwGroup.add(disc);

              const knob = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.4, 20), brass);
              knob.position.y = 2.85;
              screwGroup.add(knob);

              let curH = liveRef.current.screwHeightMm;
              return () => {
                const st = liveRef.current;
                curH += (st.screwHeightMm - curH) * 0.2;
                screwGroup.position.y = (curH - 2.0) * 0.26;
                screwGroup.rotation.y = curH * Math.PI * 2;
                planePlate.visible = st.surfaceType === "plane";
                convexDome.visible = st.surfaceType === "convex";
                concaveDish.visible = st.surfaceType === "concave";
              };
            }}
          />

          {/* Interactive Spherometer Controls */}
          <div className="bg-white rounded-2xl border border-slate-200 p-4 space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
              {E3_SURFACES.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => {
                    setSurfaceId(s.id);
                    setScrewHeightMm(4.2);
                  }}
                  className={`p-2.5 rounded-xl border text-left text-xs font-bold cursor-pointer ${
                    surfaceId === s.id
                      ? "bg-blue-600 text-white border-blue-600"
                      : "bg-slate-50 hover:bg-slate-100 text-slate-800 border-slate-200"
                  }`}
                >
                  {s.name}
                </button>
              ))}
            </div>

            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
                <span>
                  Pitch Scale: <strong>{dial.pitchScaleMm.toFixed(1)} mm</strong> • Circular Disc:{" "}
                  <strong>{dial.circularDiv} div</strong> • Total: <strong>{dial.readingMm.toFixed(2)} mm</strong>
                </span>
                <span className="text-indigo-700 font-bold">
                  Plane Ref h₀ = {planeRefMm !== null ? `${planeRefMm.toFixed(2)} mm` : "Not saved (2.00 mm)"}
                </span>
              </div>

              <input
                type="range"
                min={0.2}
                max={5.0}
                step={0.01}
                value={screwHeightMm}
                onChange={(e) => setScrewHeightMm(Math.max(contactHeightMm, parseFloat(e.target.value)))}
                className="w-full accent-blue-600 cursor-pointer"
              />

              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-xs">
                  <span className="font-bold text-slate-600">Leg Spacing l:</span>
                  {[3.5, 4.0, 4.5].map((l) => (
                    <button
                      key={l}
                      type="button"
                      onClick={() => setLegSpacingCm(l)}
                      className={`px-2 py-1 rounded-lg font-mono font-bold cursor-pointer ${
                        legSpacingCm === l ? "bg-slate-900 text-white" : "bg-white border border-slate-200"
                      }`}
                    >
                      {l.toFixed(1)} cm
                    </button>
                  ))}
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setScrewHeightMm(contactHeightMm)}
                    className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black flex items-center gap-1 cursor-pointer"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" /> Touch Surface Gently
                  </button>
                  {inContact && (
                    <button
                      type="button"
                      onClick={handleRecord}
                      className="px-3 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-black flex items-center gap-1 cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      {surface.type === "plane" ? "Save Plane Reference h₀" : "Record Surface Trial"}
                    </button>
                  )}
                </div>
              </div>
              {learningMode === "guided" && surface.type !== "plane" && inContact && computedR && (
                <div className="text-xs font-mono text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-lg px-3 py-1.5">
                  Live Computed: h = {activeSagittaMm.toFixed(2)} mm ⇒ R = {legSpacingCm}²/(6×{(activeSagittaMm / 10).toFixed(4)}) + {(activeSagittaMm / 10).toFixed(4)}/2 = <strong>{computedR.toFixed(2)} cm</strong>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    />
  );
};

export default Exp03Spherometer;
