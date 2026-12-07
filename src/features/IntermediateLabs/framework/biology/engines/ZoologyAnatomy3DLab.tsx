// framework/biology/engines/ZoologyAnatomy3DLab.tsx
// Realistic 3D Zoology Anatomy, Articulated Human Skeleton & Joints, Animal Phyla, Pathogens & Evolution Lab.
// Covers Class 11 Ex. 3, 14, 33, 34 + Class 12 Ex. 14, 18, 25.

import React, { useCallback, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { Bug, CheckCircle2, Eye, Plus, RotateCw, Sparkles } from "lucide-react";
import { Biology3DViewport, makeInteractive3D } from "../Biology3DViewport";
import { BiologyLabShell } from "../BiologyLabShell";
import { createBiologyMaterials } from "../biologyMeshes";
import {
  BiologyCameraPreset,
  BiologyExperimentSpec,
  BiologyGuidedStep,
  BiologyHotspot3D,
  BiologyLabMode,
} from "../biologyTypes";

export type ZoologySceneKind =
  | "human_skeleton"
  | "human_joints"
  | "animal_diversity"
  | "animal_morphology"
  | "disease_pathogens"
  | "animal_adaptations"
  | "homologous_analogous";

export interface ZoologySpecimenItem {
  id: string;
  label: string;
  scientificName: string;
  classification: string;
  bodyColorHex: number;
  clinicalOrEvolutionNote: string;
  diagnosticFeatures: string[];
}

export interface ZoologyLabConfig {
  spec: BiologyExperimentSpec;
  kind: ZoologySceneKind;
  specimens: ZoologySpecimenItem[];
}

const CAMERAS: BiologyCameraPreset[] = [
  { id: "front", label: "Front Turntable", azimuth: 0.35, elevation: 0.22, distance: 7.4, lookAt: [0, 1.55, 0] },
  { id: "detail", label: "Anatomical Close-up", azimuth: 0.1, elevation: 0.18, distance: 4.5, lookAt: [0, 1.65, 0] },
  { id: "side", label: "Lateral Profile", azimuth: 1.48, elevation: 0.2, distance: 6.4, lookAt: [0, 1.5, 0] },
];

export const ZoologyAnatomy3DLab: React.FC<{ config: ZoologyLabConfig }> = ({ config }) => {
  const [mode, setMode] = useState<BiologyLabMode>("guided");
  const [specIdx, setSpecIdx] = useState(0);
  const [articulationDeg, setArticulationDeg] = useState(25);
  const [xrayMode, setXrayMode] = useState(false);
  const [inspectedIds, setInspectedIds] = useState<Set<string>>(() => new Set([config.specimens[0]?.id ?? ""]));
  const [logs, setLogs] = useState<{ id: string; name: string; tax: string; features: string }[]>([]);

  const active = config.specimens[specIdx] ?? config.specimens[0];
  const liveRef = useRef({
    kind: config.kind,
    specIdx,
    articulationDeg,
    xrayMode,
    bodyColorHex: active.bodyColorHex,
  });
  liveRef.current = {
    kind: config.kind,
    specIdx,
    articulationDeg,
    xrayMode,
    bodyColorHex: active.bodyColorHex,
  };

  const hotspots: BiologyHotspot3D[] = useMemo(
    () => [
      {
        id: "zoo-main",
        label: active.label,
        shortLabel: active.label.split(" ")[0],
        category: "anatomical",
        position: [0, 1.85, 0.2],
        summary: `${active.scientificName} — ${active.classification}`,
        ncertDetail: active.clinicalOrEvolutionNote,
        focusCamera: CAMERAS[1],
      },
      {
        id: "zoo-landmark",
        label: "Diagnostic Anatomical Feature",
        shortLabel: "Key Feature",
        category: "anatomical",
        position: [0.65, 1.2, 0.3],
        summary: active.diagnosticFeatures[0] ?? "Primary NCERT diagnostic spotting character.",
        ncertDetail: active.diagnosticFeatures.join(" • "),
        focusCamera: CAMERAS[2],
      },
    ],
    [active]
  );

  const buildScene = useCallback((_scene: THREE.Scene, root: THREE.Group) => {
    const mats = createBiologyMaterials();
    const kind = liveRef.current.kind;

    // Anatomical Display Turntable Stand
    const pedestal = new THREE.Mesh(
      new THREE.CylinderGeometry(1.35, 1.5, 0.22, 36),
      mats.castIronBlack
    );
    pedestal.position.y = 0.11;
    pedestal.receiveShadow = true;
    pedestal.castShadow = true;
    root.add(pedestal);

    const brassTrim = new THREE.Mesh(new THREE.TorusGeometry(1.38, 0.03, 12, 36), mats.brass);
    brassTrim.rotation.x = Math.PI / 2;
    brassTrim.position.y = 0.22;
    root.add(brassTrim);

    const boneMat = new THREE.MeshPhysicalMaterial({
      color: 0xf5f0e1,
      roughness: 0.42,
      clearcoat: 0.25,
    });
    const jointCartilageMat = new THREE.MeshPhysicalMaterial({
      color: 0x38bdf8,
      roughness: 0.2,
      transparent: true,
      opacity: 0.82,
    });

    const stageGroup = new THREE.Group();
    stageGroup.position.set(0, 0.22, 0);
    root.add(stageGroup);

    // Direct 3D clicking on specimen/skeleton/joint articulates it; clicking pedestal toggles X-Ray cutaway!
    makeInteractive3D(stageGroup, {
      id: "zoo-articulate",
      label: "3D Anatomical Specimen / Articulation",
      actionHint: "Click directly on the 3D specimen to flex/articulate limbs & joints",
      onClick: () => setArticulationDeg((deg) => (deg >= 60 ? 5 : deg + 20)),
    });
    makeInteractive3D(pedestal, {
      id: "zoo-xray",
      label: "Anatomical Inspection Turntable",
      actionHint: "Click pedestal to toggle Internal X-Ray Cutaway mode",
      onClick: () => setXrayMode((v) => !v),
    });

    let tick: (s: typeof liveRef.current, t: number) => void = () => {};

    if (kind === "human_skeleton") {
      // Articulated 3D Human Skeleton (Axial 80 + Appendicular 126)
      const axialGroup = new THREE.Group();
      const appendGroup = new THREE.Group();
      stageGroup.add(axialGroup);
      stageGroup.add(appendGroup);

      // Cranium & Jaw
      const cranium = new THREE.Mesh(new THREE.SphereGeometry(0.32, 24, 20), boneMat);
      cranium.position.set(0, 2.85, 0);
      cranium.scale.set(0.88, 1.05, 0.96);
      cranium.castShadow = true;
      axialGroup.add(cranium);

      // Vertebral Column (segmented)
      for (let v = 0; v < 12; v++) {
        const vert = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.09, 0.1, 14), boneMat);
        vert.position.set(0, 1.3 + v * 0.115, -0.05);
        axialGroup.add(vert);
      }

      // Sternum & Rib Cage (7 pairs curved ribs)
      const sternum = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.65, 0.06), boneMat);
      sternum.position.set(0, 2.1, 0.25);
      axialGroup.add(sternum);
      for (let r = 0; r < 6; r++) {
        const rib = new THREE.Mesh(new THREE.TorusGeometry(0.28 + (r < 3 ? r * 0.03 : 0.06), 0.025, 10, 24, Math.PI * 1.45), boneMat);
        rib.rotation.x = Math.PI / 2;
        rib.rotation.z = -Math.PI * 0.22;
        rib.position.set(0, 2.38 - r * 0.12, 0.02);
        axialGroup.add(rib);
      }

      // Appendicular: Pectoral Girdle, Arms, Pelvic Girdle, Legs
      const clavicle = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.88, 12), boneMat);
      clavicle.rotation.z = Math.PI / 2;
      clavicle.position.set(0, 2.48, 0.05);
      appendGroup.add(clavicle);

      const pelvis = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.09, 12, 24), boneMat);
      pelvis.rotation.x = Math.PI / 2;
      pelvis.position.set(0, 1.24, 0);
      appendGroup.add(pelvis);

      const rightArmPivot = new THREE.Group();
      rightArmPivot.position.set(0.46, 2.42, 0);
      appendGroup.add(rightArmPivot);
      const humerus = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.045, 0.68, 14), boneMat);
      humerus.position.y = -0.34;
      rightArmPivot.add(humerus);
      const forearm = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.035, 0.62, 14), boneMat);
      forearm.position.y = -0.96;
      rightArmPivot.add(forearm);

      const leftArm = rightArmPivot.clone();
      leftArm.position.set(-0.46, 2.42, 0);
      appendGroup.add(leftArm);

      [-0.22, 0.22].forEach((lx) => {
        const femur = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.055, 0.68, 14), boneMat);
        femur.position.set(lx, 0.86, 0);
        appendGroup.add(femur);
        const tibia = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.04, 0.56, 14), boneMat);
        tibia.position.set(lx, 0.28, 0);
        appendGroup.add(tibia);
      });

      tick = (s) => {
        rightArmPivot.rotation.z = THREE.MathUtils.degToRad(s.articulationDeg);
        leftArm.rotation.z = -THREE.MathUtils.degToRad(s.articulationDeg * 0.6);
        boneMat.opacity = s.xrayMode ? 0.55 : 1.0;
        boneMat.transparent = s.xrayMode;
      };
    } else if (kind === "human_joints") {
      // Interactive Articulated Joint Mechanism (Upper Bone Socket + Synovial Cartilage + Lower Articulating Bone)
      const upperBone = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.34, 1.25, 24), boneMat);
      upperBone.position.set(0, 2.05, 0);
      upperBone.castShadow = true;
      stageGroup.add(upperBone);

      const socket = new THREE.Mesh(
        new THREE.SphereGeometry(0.42, 24, 18, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2),
        jointCartilageMat
      );
      socket.position.set(0, 1.42, 0);
      stageGroup.add(socket);

      const jointPivot = new THREE.Group();
      jointPivot.position.set(0, 1.38, 0);
      stageGroup.add(jointPivot);

      const ballHead = new THREE.Mesh(new THREE.SphereGeometry(0.32, 24, 24), boneMat);
      jointPivot.add(ballHead);

      const lowerBone = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.18, 1.18, 24), boneMat);
      lowerBone.position.y = -0.68;
      lowerBone.castShadow = true;
      jointPivot.add(lowerBone);

      tick = (s) => {
        const rad = THREE.MathUtils.degToRad(s.articulationDeg - 30);
        if (s.specIdx === 0) {
          // Ball & Socket: multi-axis 3D sweep!
          jointPivot.rotation.z = rad;
          jointPivot.rotation.x = rad * 0.55;
        } else if (s.specIdx === 1) {
          // Hinge joint: single-plane flexion!
          jointPivot.rotation.z = Math.max(-0.1, rad * 1.4);
          jointPivot.rotation.x = 0;
        } else if (s.specIdx === 2) {
          // Pivot joint: axial rotation!
          jointPivot.rotation.set(0, rad * 1.6, 0);
        } else {
          // Gliding / Saddle
          jointPivot.rotation.set(rad * 0.35, 0, rad * 0.35);
        }
      };
    } else {
      // Realistic Sculpted Organic 3D Animal / Pathogen / Homologous-Analogous Specimen Display
      const orgGroup = new THREE.Group();
      orgGroup.position.set(0, 1.25, 0);
      stageGroup.add(orgGroup);

      const skinMat = new THREE.MeshPhysicalMaterial({
        color: liveRef.current.bodyColorHex,
        roughness: 0.36,
        clearcoat: 0.4,
      });

      // Organic segmented body + limbs/appendages (adapts smoothly per specimen!)
      const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.45, 1.15, 16, 28), skinMat);
      torso.rotation.z = Math.PI / 2;
      torso.castShadow = true;
      orgGroup.add(torso);

      const head = new THREE.Mesh(new THREE.SphereGeometry(0.34, 22, 20), skinMat);
      head.position.set(0.85, 0.12, 0);
      head.castShadow = true;
      orgGroup.add(head);

      // Eyes
      [-0.14, 0.14].forEach((ez) => {
        const eye = new THREE.Mesh(new THREE.SphereGeometry(0.065, 14, 14), mats.castIronBlack);
        eye.position.set(1.08, 0.22, ez);
        orgGroup.add(eye);
      });

      // Paired appendages / limbs / wings / fins
      const limbPivotL = new THREE.Group();
      limbPivotL.position.set(0.25, -0.1, 0.45);
      orgGroup.add(limbPivotL);
      const limbL = new THREE.Mesh(new THREE.CapsuleGeometry(0.11, 0.72, 10, 16), skinMat);
      limbL.position.set(0, -0.25, 0.28);
      limbL.rotation.x = 0.75;
      limbPivotL.add(limbL);

      const limbPivotR = new THREE.Group();
      limbPivotR.position.set(0.25, -0.1, -0.45);
      orgGroup.add(limbPivotR);
      const limbR = limbL.clone();
      limbR.position.z = -0.28;
      limbR.rotation.x = -0.75;
      limbPivotR.add(limbR);

      // Internal skeletal homology wireframe shown in X-Ray mode!
      const spineCore = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 1.65, 14), boneMat);
      spineCore.rotation.z = Math.PI / 2;
      orgGroup.add(spineCore);

      tick = (s, t) => {
        skinMat.color.setHex(s.bodyColorHex);
        skinMat.transparent = s.xrayMode;
        skinMat.opacity = s.xrayMode ? 0.32 : 1.0;
        spineCore.visible = s.xrayMode;
        const swing = THREE.MathUtils.degToRad(s.articulationDeg - 25) * 0.7;
        limbPivotL.rotation.z = swing;
        limbPivotR.rotation.z = swing;
        orgGroup.rotation.y = Math.sin(t * 0.45) * 0.22;
      };
    }

    return (_dt: number, elapsed: number) => {
      tick(liveRef.current, elapsed);
    };
  }, []);

  const guidedSteps: BiologyGuidedStep[] = useMemo(
    () => [
      {
        id: "z1",
        title: "Inspect Primary Specimen in 3D",
        instruction: "Rotate and zoom around the 3D anatomical specimen to observe symmetry and external/internal landmarks.",
        hint: "Drag on the 3D viewport and click the numbered hotspots.",
        completed: true,
      },
      {
        id: "z2",
        title: "Examine Multiple Specimens / Joint Types",
        instruction: "Inspect at least 2 specimens or anatomical systems from the specimen selector.",
        hint: "Switch between specimens in the Zoology Controls panel.",
        completed: inspectedIds.size >= Math.min(2, config.specimens.length),
      },
      {
        id: "z3",
        title: "Test Articulation / Cutaway X-Ray View",
        instruction: "Operate the articulation/flexion slider or X-Ray cutaway toggle to inspect internal structure.",
        hint: "Move the Articulation slider or toggle X-Ray Cutaway.",
        completed: articulationDeg !== 25 || xrayMode,
      },
      {
        id: "z4",
        title: "Record Taxonomic & Diagnostic Spotting Notes",
        instruction: "Log systematic classification and 3 unmistakable spotting characters into your record table.",
        hint: "Click 'Record Specimen Observation'.",
        completed: logs.length >= 1,
      },
    ],
    [inspectedIds.size, config.specimens.length, articulationDeg, xrayMode, logs.length]
  );

  const handleLog = () => {
    setLogs((prev) => [
      ...prev,
      {
        id: `z-${Date.now()}`,
        name: `${active.label} (${active.scientificName})`,
        tax: active.classification,
        features: active.diagnosticFeatures.join("; "),
      },
    ]);
  };

  const renderVirtualLab = () => (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
      <div className="xl:col-span-7 space-y-3">
        <Biology3DViewport
          buildScene={buildScene}
          badgeText={`3D Zoology Anatomy Lab • ${config.spec.reference.exerciseNumber}`}
          statusPill={`${active.label} • ${xrayMode ? "X-Ray Cutaway" : "Surface View"}`}
          hotspots={hotspots}
          cameraPresets={CAMERAS}
          initialCamera={{ azimuth: 0.35, elevation: 0.22, distance: 7.4, lookAt: [0, 1.55, 0] }}
        />

        <div className="rounded-2xl bg-white border border-slate-200 p-4 shadow-2xs space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-display font-extrabold text-slate-900 flex items-center gap-1.5">
                <Bug className="w-4 h-4 text-rose-600" />
                <span>
                  {active.label} (<em className="text-rose-800">{active.scientificName}</em>)
                </span>
              </h3>
              <p className="text-[11px] font-bold text-slate-500">{active.classification}</p>
            </div>
            <span className="px-2.5 py-1 rounded-full bg-rose-50 border border-rose-200 text-rose-800 text-[10.5px] font-black">
              {inspectedIds.size}/{config.specimens.length} Inspected
            </span>
          </div>
          <p className="text-xs text-slate-600">{active.clinicalOrEvolutionNote}</p>
          <ul className="space-y-1 text-xs text-slate-700 list-disc pl-4">
            {active.diagnosticFeatures.map((f, i) => (
              <li key={i}>{f}</li>
            ))}
          </ul>
        </div>
      </div>

      <div className="xl:col-span-5 space-y-3">
        <div className="rounded-3xl bg-white border border-slate-200 p-4 shadow-2xs space-y-3.5">
          <div className="text-xs font-black uppercase tracking-wider text-slate-700">
            Select Specimen / Anatomical Model ({config.specimens.length})
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 max-h-[220px] overflow-y-auto pr-1">
            {config.specimens.map((sp, idx) => (
              <button
                key={sp.id}
                type="button"
                onClick={() => {
                  setSpecIdx(idx);
                  setInspectedIds((prev) => new Set(prev).add(sp.id));
                }}
                className={`p-2.5 rounded-xl border text-left text-xs font-bold cursor-pointer transition-all flex items-center justify-between gap-1 ${
                  idx === specIdx
                    ? "bg-rose-600 text-white border-rose-600"
                    : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100"
                }`}
              >
                <span className="truncate">{sp.label}</span>
                {inspectedIds.has(sp.id) && <CheckCircle2 className="w-3.5 h-3.5 shrink-0 opacity-85" />}
              </button>
            ))}
          </div>

          <div className="pt-2 border-t border-slate-100 space-y-3">
            <div>
              <div className="flex justify-between text-xs font-bold text-slate-700 mb-1">
                <span className="flex items-center gap-1">
                  <RotateCw className="w-3.5 h-3.5 text-rose-600" />
                  Joint Articulation / Limb Motion
                </span>
                <span className="font-mono text-rose-700">{articulationDeg}°</span>
              </div>
              <input
                type="range"
                min={0}
                max={75}
                value={articulationDeg}
                onChange={(e) => setArticulationDeg(Number(e.target.value))}
                className="w-full accent-rose-600 cursor-pointer"
              />
            </div>

            <button
              type="button"
              onClick={() => setXrayMode((v) => !v)}
              className={`w-full py-2.5 rounded-xl border text-xs font-black flex items-center justify-center gap-1.5 cursor-pointer ${
                xrayMode
                  ? "bg-indigo-600 text-white border-indigo-600"
                  : "bg-slate-900 text-white border-slate-900 hover:bg-black"
              }`}
            >
              <Eye className="w-4 h-4" />
              <span>{xrayMode ? "Internal X-Ray Cutaway: ON" : "Toggle Internal X-Ray Cutaway"}</span>
            </button>

            <button
              type="button"
              onClick={handleLog}
              className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Record Specimen Observation</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );

  const renderObservationsSection = () => (
    <div className="rounded-3xl bg-white border border-slate-200 p-5 shadow-2xs space-y-3">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-display font-extrabold text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
          <Sparkles className="w-4 h-4 text-rose-600" />
          <span>Zoology Spotting &amp; Anatomy Table</span>
        </h2>
        <button
          type="button"
          onClick={handleLog}
          className="px-3 py-1.5 rounded-xl bg-rose-600 text-white text-xs font-black cursor-pointer"
        >
          + Log {active.label}
        </button>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="bg-rose-50 text-rose-950">
              <th className="p-2.5 border border-rose-200 font-black">#</th>
              <th className="p-2.5 border border-rose-200 font-black">Specimen</th>
              <th className="p-2.5 border border-rose-200 font-black">Classification / System</th>
              <th className="p-2.5 border border-rose-200 font-black">Diagnostic Spotting Characters</th>
            </tr>
          </thead>
          <tbody>
            {logs.length === 0 ? (
              <tr>
                <td colSpan={4} className="p-4 text-center text-slate-500 border border-slate-200">
                  Inspect specimens in 3D and click &quot;Record Specimen Observation&quot;.
                </td>
              </tr>
            ) : (
              logs.map((r, i) => (
                <tr key={r.id}>
                  <td className="p-2.5 border border-slate-200 font-mono">{i + 1}</td>
                  <td className="p-2.5 border border-slate-200 font-bold">{r.name}</td>
                  <td className="p-2.5 border border-slate-200 font-semibold text-rose-800">{r.tax}</td>
                  <td className="p-2.5 border border-slate-200 text-slate-600">{r.features}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );

  return (
    <BiologyLabShell
      spec={config.spec}
      mode={mode}
      onModeChange={setMode}
      guidedSteps={guidedSteps}
      renderVirtualLab={renderVirtualLab}
      renderObservationsSection={renderObservationsSection}
      recordObservationSummary={`Inspected ${inspectedIds.size}/${config.specimens.length} Zoology 3D specimens and recorded ${logs.length} spotting entry(ies).`}
    />
  );
};
