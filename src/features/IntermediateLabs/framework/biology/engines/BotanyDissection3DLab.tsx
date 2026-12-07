// framework/biology/engines/BotanyDissection3DLab.tsx
// Realistic 3D Hands-On Botanical Dissection, Floral Morphology, Artificial Hybridisation & Plant Diversity Workbench.
// Covers Class 11 Ex. 2, 7, 8, 9, 10, 11, 13 + Class 12 Ex. 1, 12, CBSE Spotting #1 (Pollination), CBSE Spotting #10 (Symbiosis/Cuscuta).

import React, { useCallback, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { CheckCircle2, Flower2, Leaf, Plus, RotateCcw, Scissors, Sparkles } from "lucide-react";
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

export type BotanySceneKind =
  | "flower_dissection"
  | "controlled_pollination"
  | "pollination_agencies"
  | "plant_groups_diversity"
  | "organ_modifications"
  | "inflorescences"
  | "herbarium_sheet"
  | "symbiosis_parasitism";

export interface BotanySpecimenEntry {
  id: string;
  label: string;
  scientificName: string;
  taxonomy: string;
  floralFormula?: string;
  petalColorHex: number;
  diagnosticPoints: string[];
}

export interface BotanyDissectionConfig {
  spec: BiologyExperimentSpec;
  kind: BotanySceneKind;
  actionLabels: [string, string, string, string];
  specimens: BotanySpecimenEntry[];
}

const CAMERAS: BiologyCameraPreset[] = [
  { id: "mat", label: "Dissection Bench", azimuth: 0.42, elevation: 0.42, distance: 7.5, lookAt: [0, 1.15, 0] },
  { id: "flower", label: "Specimen Close-up", azimuth: 0.15, elevation: 0.34, distance: 4.5, lookAt: [0, 1.25, 0] },
  { id: "top", label: "Top-Down Whorls", azimuth: 0.0, elevation: 1.18, distance: 5.4, lookAt: [0, 0.9, 0] },
];

export const BotanyDissection3DLab: React.FC<{ config: BotanyDissectionConfig }> = ({ config }) => {
  const [mode, setMode] = useState<BiologyLabMode>("guided");
  const [specIdx, setSpecIdx] = useState(0);
  const [stage, setStage] = useState(0); // 0 = intact, 1..4 = progressive interactive dissection / hybridisation / mounting
  const [logs, setLogs] = useState<{ id: string; specimen: string; taxonomy: string; features: string }[]>([]);

  const active = config.specimens[specIdx] ?? config.specimens[0];

  const liveRef = useRef({
    kind: config.kind,
    stage,
    petalColorHex: active.petalColorHex,
    specIdx,
  });
  liveRef.current = {
    kind: config.kind,
    stage,
    petalColorHex: active.petalColorHex,
    specIdx,
  };

  const hotspots: BiologyHotspot3D[] = useMemo(
    () => [
      {
        id: "specimen-main",
        label: active.label,
        shortLabel: active.label.split(" ")[0],
        category: "anatomical",
        position: [0, 1.55, 0],
        summary: `${active.scientificName} — ${active.taxonomy}`,
        ncertDetail: active.diagnosticPoints.join(" • "),
        focusCamera: CAMERAS[1],
      },
      {
        id: "dissection-tools",
        label: "Botanical Forceps & Scalpel",
        shortLabel: "Dissection Kit",
        category: "apparatus",
        position: [-2.1, 0.25, 0.65],
        summary: "Use fine forceps, mounting needle, and razor to separate whorls or examine anatomical structures cleanly.",
        ncertDetail: config.spec.scientificPrinciple,
        focusCamera: CAMERAS[0],
      },
    ],
    [active, config.spec.scientificPrinciple]
  );

  const buildScene = useCallback((_scene: THREE.Scene, root: THREE.Group) => {
    const mats = createBiologyMaterials();

    // Dissection mat & botanical forceps/razor on bench
    const mat = new THREE.Mesh(
      new THREE.BoxGeometry(5.6, 0.05, 3.6),
      new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.85 })
    );
    mat.position.set(0, 0.025, 0);
    mat.receiveShadow = true;
    root.add(mat);

    const forceps = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.04, 0.1), mats.chrome);
    forceps.position.set(-2.1, 0.08, 0.75);
    forceps.rotation.y = 0.35;
    root.add(forceps);

    // Central Botanical Specimen Group (realistic 3D flower / plant organ / inflorescence / symbiosis model)
    const specGroup = new THREE.Group();
    specGroup.position.set(0, 0.1, 0);
    root.add(specGroup);

    // Stem / Pedicel
    const pedicel = new THREE.Mesh(
      new THREE.CylinderGeometry(0.08, 0.11, 1.25, 16),
      new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.65 })
    );
    pedicel.position.y = 0.62;
    pedicel.castShadow = true;
    specGroup.add(pedicel);

    // Whorl 1: Calyx (5 green sepals)
    const calyxGroup = new THREE.Group();
    calyxGroup.position.y = 1.2;
    specGroup.add(calyxGroup);
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2;
      const sepal = new THREE.Mesh(
        new THREE.ConeGeometry(0.18, 0.62, 10),
        new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.6 })
      );
      sepal.position.set(Math.cos(a) * 0.36, -0.05, Math.sin(a) * 0.36);
      sepal.rotation.z = -Math.cos(a) * 1.1;
      sepal.rotation.x = Math.sin(a) * 1.1;
      calyxGroup.add(sepal);
    }

    // Whorl 2: Corolla (5 sculpted petals)
    const corollaGroup = new THREE.Group();
    corollaGroup.position.y = 1.28;
    specGroup.add(corollaGroup);
    const petalMat = new THREE.MeshPhysicalMaterial({
      color: liveRef.current.petalColorHex,
      roughness: 0.42,
      clearcoat: 0.25,
      side: THREE.DoubleSide,
    });
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2 + 0.3;
      const petal = new THREE.Mesh(new THREE.SphereGeometry(0.42, 16, 12), petalMat);
      petal.scale.set(0.75, 0.18, 1.35);
      petal.position.set(Math.cos(a) * 0.62, 0.22, Math.sin(a) * 0.62);
      petal.rotation.y = -a + Math.PI / 2;
      petal.rotation.x = 0.42;
      petal.castShadow = true;
      corollaGroup.add(petal);
    }

    // Whorl 3: Androecium (5 stamens with filaments + golden bilobed anthers)
    const androGroup = new THREE.Group();
    androGroup.position.y = 1.3;
    specGroup.add(androGroup);
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2;
      const fil = new THREE.Mesh(
        new THREE.CylinderGeometry(0.025, 0.025, 0.72, 10),
        new THREE.MeshStandardMaterial({ color: 0xfef08a })
      );
      fil.position.set(Math.cos(a) * 0.25, 0.34, Math.sin(a) * 0.25);
      fil.rotation.z = -Math.cos(a) * 0.22;
      androGroup.add(fil);

      const anther = new THREE.Mesh(
        new THREE.CapsuleGeometry(0.065, 0.12, 8, 12),
        new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.55 })
      );
      anther.position.set(Math.cos(a) * 0.32, 0.7, Math.sin(a) * 0.32);
      androGroup.add(anther);
    }

    // Whorl 4: Gynoecium (swollen green ovary + style + receptive stigma)
    const gynoGroup = new THREE.Group();
    gynoGroup.position.y = 1.28;
    specGroup.add(gynoGroup);
    const ovary = new THREE.Mesh(
      new THREE.SphereGeometry(0.24, 20, 18),
      new THREE.MeshStandardMaterial({ color: 0x22c55e, roughness: 0.48 })
    );
    ovary.scale.set(1, 1.2, 1);
    gynoGroup.add(ovary);
    const style = new THREE.Mesh(
      new THREE.CylinderGeometry(0.04, 0.06, 0.78, 14),
      new THREE.MeshStandardMaterial({ color: 0x4ade80 })
    );
    style.position.y = 0.52;
    gynoGroup.add(style);
    const stigma = new THREE.Mesh(
      new THREE.SphereGeometry(0.11, 16, 14),
      new THREE.MeshStandardMaterial({ color: 0xfbbf24, roughness: 0.4 })
    );
    stigma.scale.set(1.25, 0.7, 1.25);
    stigma.position.y = 0.92;
    gynoGroup.add(stigma);

    // Translucent Butter-Paper Bag (for Controlled Pollination Ex. 12!)
    const butterBag = new THREE.Mesh(
      new THREE.CylinderGeometry(0.68, 0.76, 1.65, 24),
      new THREE.MeshPhysicalMaterial({
        color: 0xfefce8,
        roughness: 0.55,
        transmission: 0.55,
        transparent: true,
        opacity: 0.62,
      })
    );
    butterBag.position.set(0, 1.82, 0);
    butterBag.visible = false;
    specGroup.add(butterBag);

    // Identification Tag tied to pedicel
    const tag = new THREE.Mesh(
      new THREE.BoxGeometry(0.55, 0.28, 0.03),
      new THREE.MeshStandardMaterial({ color: 0xfef9c3, roughness: 0.8 })
    );
    tag.position.set(0.52, 0.72, 0);
    tag.visible = false;
    specGroup.add(tag);

    // T.S. Ovary Cutaway Disc displayed on right side when Stage >= 4 in dissection
    const ovarySection = new THREE.Group();
    ovarySection.position.set(1.85, 0.14, 0.45);
    ovarySection.visible = false;
    root.add(ovarySection);
    const ovWall = new THREE.Mesh(
      new THREE.CylinderGeometry(0.58, 0.58, 0.12, 28),
      new THREE.MeshStandardMaterial({ color: 0x4ade80, roughness: 0.5 })
    );
    ovarySection.add(ovWall);
    // Swollen axile placenta + ovules
    const placenta = new THREE.Mesh(
      new THREE.CylinderGeometry(0.18, 0.18, 0.14, 18),
      new THREE.MeshStandardMaterial({ color: 0xfef08a })
    );
    ovarySection.add(placenta);
    for (let k = 0; k < 6; k++) {
      const a = (k / 6) * Math.PI * 2;
      const ovule = new THREE.Mesh(
        new THREE.SphereGeometry(0.08, 12, 12),
        new THREE.MeshStandardMaterial({ color: 0xffffff })
      );
      ovule.position.set(Math.cos(a) * 0.28, 0.04, Math.sin(a) * 0.28);
      ovarySection.add(ovule);
    }

    // DIRECT 3D DISSECTION & ARTIFICIAL HYBRIDISATION INTERACTIONS!
    makeInteractive3D(calyxGroup, {
      id: "whorl-calyx",
      label: "Calyx (Green Sepals)",
      actionHint: "Click to peel & separate Calyx whorl onto dissection mat",
      onClick: () => setStage((st) => Math.max(st, 1)),
    });
    makeInteractive3D(corollaGroup, {
      id: "whorl-corolla",
      label: "Corolla (Petals)",
      actionHint: "Click to dissect Corolla / advance controlled pollination",
      onClick: () => setStage((st) => Math.max(st, 2)),
    });
    makeInteractive3D(androGroup, {
      id: "whorl-androecium",
      label: "Androecium (Stamens & Anthers)",
      actionHint: "Click to dissect stamens / emasculate anthers with forceps",
      onClick: () =>
        setStage((st) =>
          liveRef.current.kind === "controlled_pollination" ? Math.max(st, 1) : Math.max(st, 3)
        ),
    });
    makeInteractive3D(gynoGroup, {
      id: "whorl-gynoecium",
      label: "Gynoecium (Ovary, Style & Stigma)",
      actionHint: "Click to cut T.S. of Ovary / dust pollen & tag flower",
      onClick: () => setStage((st) => Math.min(4, Math.max(st + 1, 3))),
    });
    makeInteractive3D(forceps, {
      id: "tool-forceps",
      label: "Botanical Dissection Forceps",
      actionHint: "Click to perform the next dissection / hybridisation step",
      onClick: () => setStage((st) => (st >= 4 ? 0 : st + 1)),
    });
    makeInteractive3D(butterBag, {
      id: "pollination-bag",
      label: "Butter-Paper Bag",
      actionHint: "Click to dust selected pollen, re-bag & tie identification tag",
      onClick: () => setStage((st) => Math.min(4, st + 1)),
    });

    return (_dt: number, elapsed: number) => {
      const s = liveRef.current;
      petalMat.color.setHex(s.petalColorHex);

      if (s.kind === "controlled_pollination") {
        // Stage 1: Emasculate (remove anthers); Stage 2: Bag; Stage 3: Dust pollen; Stage 4: Re-bag & Tag
        androGroup.visible = s.stage < 1;
        butterBag.visible = s.stage === 2 || s.stage >= 4;
        tag.visible = s.stage >= 4;
        stigma.scale.setScalar(s.stage >= 3 ? 1.35 : 1.0);
        corollaGroup.position.set(0, 1.28, 0);
        calyxGroup.position.set(0, 1.2, 0);
        ovarySection.visible = false;
      } else {
        // Progressive whorl separation & dissection layout onto the white bench!
        const sepCalyx = s.stage >= 1 ? -1.45 : 0;
        const sepCorolla = s.stage >= 2 ? 1.45 : 0;
        const sepAndro = s.stage >= 3 ? -0.95 : 0;

        calyxGroup.position.x += (sepCalyx - calyxGroup.position.x) * 0.1;
        calyxGroup.position.y += ((s.stage >= 1 ? 0.16 : 1.2) - calyxGroup.position.y) * 0.1;

        corollaGroup.position.x += (sepCorolla - corollaGroup.position.x) * 0.1;
        corollaGroup.position.y += ((s.stage >= 2 ? 0.22 : 1.28) - corollaGroup.position.y) * 0.1;

        androGroup.position.z += (sepAndro - androGroup.position.z) * 0.1;
        androGroup.position.y += ((s.stage >= 3 ? 0.14 : 1.3) - androGroup.position.y) * 0.1;

        ovarySection.visible = s.stage >= 4;
        ovarySection.rotation.y = elapsed * 0.5;
        butterBag.visible = false;
        tag.visible = s.kind === "herbarium_sheet" && s.stage >= 3;
      }
    };
  }, []);

  const guidedSteps: BiologyGuidedStep[] = useMemo(
    () =>
      config.actionLabels.map((lbl, i) => ({
        id: `bot-s-${i}`,
        title: lbl,
        instruction: `Perform Step ${i + 1}: ${lbl} on ${active.label}.`,
        hint: `Click Action ${i + 1} in the Botanical Workbench Controls.`,
        completed: stage >= i + 1,
      })),
    [config.actionLabels, active.label, stage]
  );

  const handleLog = () => {
    setLogs((prev) => [
      ...prev,
      {
        id: `bot-${Date.now()}`,
        specimen: `${active.label} (${active.scientificName})`,
        taxonomy: active.taxonomy,
        features: active.diagnosticPoints.join("; "),
      },
    ]);
  };

  const renderVirtualLab = () => (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
      <div className="xl:col-span-7 space-y-3">
        <Biology3DViewport
          buildScene={buildScene}
          badgeText={`3D Botanical Workbench • ${config.spec.reference.exerciseNumber}`}
          statusPill={`${active.label} • Step ${stage}/4`}
          hotspots={hotspots}
          cameraPresets={CAMERAS}
          initialCamera={{ azimuth: 0.42, elevation: 0.42, distance: 7.5, lookAt: [0, 1.15, 0] }}
        />

        <div className="rounded-2xl bg-white border border-slate-200 p-4 shadow-2xs space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-display font-extrabold text-slate-900 flex items-center gap-1.5">
                <Flower2 className="w-4 h-4 text-emerald-600" />
                <span>
                  {active.label} (<em className="text-emerald-800">{active.scientificName}</em>)
                </span>
              </h3>
              <p className="text-[11px] font-bold text-slate-500">{active.taxonomy}</p>
            </div>
            {active.floralFormula && (
              <span className="px-3 py-1 rounded-xl bg-slate-900 text-amber-300 font-mono text-xs font-black">
                {active.floralFormula}
              </span>
            )}
          </div>
          <ul className="space-y-1 text-xs text-slate-700 list-disc pl-4">
            {active.diagnosticPoints.map((pt, i) => (
              <li key={i}>{pt}</li>
            ))}
          </ul>
        </div>
      </div>

      <div className="xl:col-span-5 space-y-3">
        <div className="rounded-3xl bg-white border border-slate-200 p-4 shadow-2xs space-y-3.5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-black uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
              <Leaf className="w-4 h-4 text-emerald-600" />
              <span>Select Specimen ({config.specimens.length})</span>
            </span>
            <button
              type="button"
              onClick={() => setStage(0)}
              className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-[11px] font-bold flex items-center gap-1 cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" />
              Reset
            </button>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {config.specimens.map((sp, idx) => (
              <button
                key={sp.id}
                type="button"
                onClick={() => {
                  setSpecIdx(idx);
                  setStage(0);
                }}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold border cursor-pointer ${
                  idx === specIdx
                    ? "bg-emerald-600 text-white border-emerald-600"
                    : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100"
                }`}
              >
                {sp.label}
              </button>
            ))}
          </div>

          <div className="space-y-2 pt-2 border-t border-slate-100">
            <div className="text-[11px] font-black uppercase tracking-wider text-slate-500">
              Hands-On Dissection / Practical Steps
            </div>
            {config.actionLabels.map((lbl, i) => {
              const done = stage >= i + 1;
              const unlocked = stage >= i;
              return (
                <button
                  key={lbl}
                  type="button"
                  disabled={!unlocked}
                  onClick={() => setStage(i + 1)}
                  className={`w-full text-left px-3.5 py-2.5 rounded-2xl border text-xs font-extrabold flex items-center justify-between gap-2 cursor-pointer disabled:opacity-45 ${
                    done
                      ? "bg-emerald-50 border-emerald-300 text-emerald-900"
                      : unlocked
                      ? "bg-slate-900 text-white border-slate-900 hover:bg-black"
                      : "bg-slate-50 text-slate-500 border-slate-200"
                  }`}
                >
                  <span className="flex items-center gap-2">
                    <span className={`w-5 h-5 rounded-full text-[10px] flex items-center justify-center ${done ? "bg-emerald-600 text-white" : "bg-white/20"}`}>
                      {done ? "✓" : i + 1}
                    </span>
                    <span>{lbl}</span>
                  </span>
                  {done ? <CheckCircle2 className="w-4 h-4 text-emerald-600" /> : <Scissors className="w-4 h-4 opacity-70" />}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={handleLog}
            className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Record Specimen into Practical Table</span>
          </button>
        </div>
      </div>
    </div>
  );

  const renderObservationsSection = () => (
    <div className="rounded-3xl bg-white border border-slate-200 p-5 shadow-2xs space-y-3">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-display font-extrabold text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
          <Sparkles className="w-4 h-4 text-emerald-600" />
          <span>Botanical Observation &amp; Classification Table</span>
        </h2>
        <button
          type="button"
          onClick={handleLog}
          className="px-3 py-1.5 rounded-xl bg-emerald-600 text-white text-xs font-black cursor-pointer"
        >
          + Log {active.label}
        </button>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="bg-emerald-50 text-emerald-950">
              <th className="p-2.5 border border-emerald-200 font-black">#</th>
              <th className="p-2.5 border border-emerald-200 font-black">Specimen</th>
              <th className="p-2.5 border border-emerald-200 font-black">Systematic Classification</th>
              <th className="p-2.5 border border-emerald-200 font-black">Diagnostic Features Recorded</th>
            </tr>
          </thead>
          <tbody>
            {logs.length === 0 ? (
              <tr>
                <td colSpan={4} className="p-4 text-center text-slate-500 border border-slate-200">
                  Perform the 3D botanical dissection/inspection and click &quot;Record Specimen&quot;.
                </td>
              </tr>
            ) : (
              logs.map((r, i) => (
                <tr key={r.id}>
                  <td className="p-2.5 border border-slate-200 font-mono">{i + 1}</td>
                  <td className="p-2.5 border border-slate-200 font-bold">{r.specimen}</td>
                  <td className="p-2.5 border border-slate-200 text-emerald-800 font-semibold">{r.taxonomy}</td>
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
      recordObservationSummary={`Dissected/inspected ${logs.length || 1} botanical specimen(s) including ${active.label} (${active.scientificName}).`}
    />
  );
};
