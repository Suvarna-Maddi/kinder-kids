// framework/biology/engines/BiochemistryWetLab3D.tsx
// Realistic 3D Hands-On Biochemistry, Enzyme Kinetics & Clinical Urinalysis Laboratory:
// Features 4 borosilicate glass test tubes in a wooden rack, thermostatic water bath,
// interactive reagent dropper, white ceramic iodine spotting tile, animated precipitates /
// albumin junction rings / N2 effervescence bubbles / sinking sulphur particles.
// Covers Class 11 Ex. 20, 21, 22, 26, 27, 28, 29, 30, 31, 32.

import React, { useCallback, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import {
  CheckCircle2,
  Droplets,
  Flame,
  Plus,
  RotateCcw,
  Sparkles,
  Thermometer,
} from "lucide-react";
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

export interface BiochemSampleTube {
  id: string;
  label: string;
  initialColorHex: number;
  reactedColorHex: number;
  requiresHeat?: boolean;
  effect: "color_change" | "brick_red_ppt" | "white_ring" | "bubbles_n2" | "sinking_sulphur" | "achromic_tile";
  expectedObservation: string;
  diagnosis: string;
  achromicMinutes?: number; // For salivary amylase experiments (0 = never reaches achromic point)
}

export interface BiochemistryLabConfig {
  spec: BiologyExperimentSpec;
  reagentName: string;
  reagentColorHex: number;
  hasWaterBath?: boolean;
  bathTemperatures?: number[];
  hasIodineTile?: boolean;
  tubes: BiochemSampleTube[];
}

const CAMERAS: BiologyCameraPreset[] = [
  { id: "rack", label: "Test-Tube Rack", azimuth: 0.35, elevation: 0.28, distance: 7.4, lookAt: [0, 1.05, 0] },
  { id: "closeup", label: "Reaction Close-up", azimuth: 0.08, elevation: 0.16, distance: 4.6, lookAt: [-0.4, 1.05, 0] },
  { id: "bath", label: "Water Bath & Reagents", azimuth: 0.72, elevation: 0.36, distance: 7.2, lookAt: [1.4, 0.85, 0] },
];

export const BiochemistryWetLab3D: React.FC<{ config: BiochemistryLabConfig }> = ({ config }) => {
  const [mode, setMode] = useState<BiologyLabMode>("guided");
  const [selectedTubeIdx, setSelectedTubeIdx] = useState(0);
  const [reagentAdded, setReagentAdded] = useState<Record<string, boolean>>({});
  const [heated, setHeated] = useState<Record<string, boolean>>({});
  const [bathTemp, setBathTemp] = useState(config.bathTemperatures?.[1] ?? 37);
  const [incubationMin, setIncubationMin] = useState(0);
  const [logs, setLogs] = useState<{ id: string; sample: string; observation: string; diagnosis: string }[]>([]);

  const activeTube = config.tubes[selectedTubeIdx] ?? config.tubes[0];
  const isReacted = (t: BiochemSampleTube) => {
    if (!reagentAdded[t.id]) return false;
    if (t.requiresHeat && !heated[t.id]) return false;
    return true;
  };

  const liveRef = useRef({
    tubes: config.tubes,
    selectedTubeIdx,
    reagentAdded,
    heated,
    reagentColorHex: config.reagentColorHex,
    incubationMin,
  });
  liveRef.current = {
    tubes: config.tubes,
    selectedTubeIdx,
    reagentAdded,
    heated,
    reagentColorHex: config.reagentColorHex,
    incubationMin,
  };

  const hotspots: BiologyHotspot3D[] = useMemo(
    () => [
      {
        id: "rack",
        label: "Borosilicate Test-Tube Rack",
        shortLabel: "Test Tubes",
        category: "apparatus",
        position: [-0.8, 1.45, 0],
        summary: `Active Sample: ${activeTube.label}. Select any tube, add ${config.reagentName}, and heat if required.`,
        ncertDetail: isReacted(activeTube) ? activeTube.expectedObservation : "Add diagnostic reagent to initiate reaction.",
        focusCamera: CAMERAS[0],
      },
      {
        id: "reagent-bottle",
        label: config.reagentName,
        shortLabel: "Reagent Bottle",
        category: "apparatus",
        position: [2.15, 1.05, 0.45],
        summary: `Primary NCERT diagnostic reagent: ${config.reagentName}.`,
        ncertDetail: config.spec.scientificPrinciple,
        focusCamera: CAMERAS[2],
      },
    ],
    [activeTube, config.reagentName, config.spec.scientificPrinciple, reagentAdded, heated]
  );

  const buildScene = useCallback((_scene: THREE.Scene, root: THREE.Group) => {
    const mats = createBiologyMaterials();
    const tubes = liveRef.current.tubes;

    // Wooden Test-Tube Rack on left-center
    const woodMat = new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.68 });
    const rackBase = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.14, 0.92), woodMat);
    rackBase.position.set(-0.8, 0.07, 0);
    rackBase.castShadow = true;
    rackBase.receiveShadow = true;
    root.add(rackBase);

    const rackTop = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.1, 0.85), woodMat);
    rackTop.position.set(-0.8, 1.12, 0);
    rackTop.castShadow = true;
    root.add(rackTop);

    [-2.35, 0.75].forEach((px) => {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 1.08, 14), woodMat);
      post.position.set(px, 0.6, 0);
      root.add(post);
    });

    // Build 1 borosilicate test tube per sample (up to 4)
    const tubeVisuals = tubes.slice(0, 4).map((t, i) => {
      const x = -2.0 + i * 0.8;
      const g = new THREE.Group();
      g.position.set(x, 1.15, 0);
      root.add(g);

      const glass = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 1.95, 24, 1, true), mats.opticalGlass);
      glass.castShadow = true;
      g.add(glass);

      const bottomCap = new THREE.Mesh(new THREE.SphereGeometry(0.18, 18, 12, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), mats.opticalGlass);
      bottomCap.position.y = -0.97;
      g.add(bottomCap);

      const liqMat = new THREE.MeshPhysicalMaterial({
        color: t.initialColorHex,
        roughness: 0.16,
        transparent: true,
        opacity: 0.84,
      });
      const liquid = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.92, 20), liqMat);
      liquid.position.y = -0.48;
      g.add(liquid);

      // Precipitate / White Ring / Floating-Sinking Sulphur / Bubbles indicator mesh
      const ringMat = new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xe2e8f0, emissiveIntensity: 0.3 });
      const ring = new THREE.Mesh(new THREE.CylinderGeometry(0.165, 0.165, 0.08, 20), ringMat);
      ring.position.y = -0.18;
      ring.visible = false;
      g.add(ring);

      const pptMat = new THREE.MeshStandardMaterial({ color: 0xb91c1c, roughness: 0.8 });
      const ppt = new THREE.Mesh(new THREE.CylinderGeometry(0.155, 0.155, 0.2, 20), pptMat);
      ppt.position.y = -0.84;
      ppt.visible = false;
      g.add(ppt);

      const sulphur = new THREE.Mesh(
        new THREE.CylinderGeometry(0.15, 0.15, 0.04, 18),
        new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.85 })
      );
      sulphur.position.y = -0.02;
      sulphur.visible = false;
      g.add(sulphur);

      const bubbles = new THREE.Group();
      for (let b = 0; b < 8; b++) {
        const bm = new THREE.Mesh(
          new THREE.SphereGeometry(0.025, 8, 8),
          new THREE.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: 0.8 })
        );
        bm.position.set(Math.cos(b * 1.4) * 0.08, -0.7 + (b % 4) * 0.2, Math.sin(b * 1.4) * 0.08);
        bubbles.add(bm);
      }
      bubbles.visible = false;
      g.add(bubbles);

      // Selection halo ring around active tube
      const halo = new THREE.Mesh(
        new THREE.TorusGeometry(0.24, 0.022, 10, 24),
        new THREE.MeshBasicMaterial({ color: 0x10b981 })
      );
      halo.rotation.x = Math.PI / 2;
      halo.position.y = 0.04;
      g.add(halo);

      // Click any 3D test tube on the rack to select it (or click active tube to advance test!)
      makeInteractive3D(g, {
        id: `tube-${t.id}`,
        label: `Tube ${i + 1}: ${t.label}`,
        actionHint: "Click to select this tube (click again to dispense reagent)",
        onClick: () => {
          if (liveRef.current.selectedTubeIdx !== i) {
            setSelectedTubeIdx(i);
          } else {
            setReagentAdded((prev) => ({ ...prev, [t.id]: true }));
          }
        },
      });

      return { t, g, liqMat, ring, ppt, sulphur, bubbles, halo };
    });

    // Right Side: Amber Reagent Bottle + Thermostatic Water Bath
    const bottle = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.34, 1.05, 24), mats.amberGlass);
    bottle.position.set(2.15, 0.52, 0.45);
    bottle.castShadow = true;
    root.add(bottle);
    const bCap = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.14, 0.28, 18), mats.rubberFoot);
    bCap.position.set(2.15, 1.18, 0.45);
    root.add(bCap);

    // Stainless Electric Water Bath behind bottle
    const bath = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.88, 1.3), mats.chrome);
    bath.position.set(2.1, 0.44, -1.15);
    bath.castShadow = true;
    root.add(bath);
    const bathWater = new THREE.Mesh(
      new THREE.BoxGeometry(1.5, 0.1, 1.05),
      new THREE.MeshPhysicalMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.65 })
    );
    bathWater.position.set(2.1, 0.86, -1.15);
    root.add(bathWater);

    // White Ceramic Spotting Tile in front
    const tile = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.1, 0.85), mats.enamelIvory);
    tile.position.set(0.3, 0.05, 1.42);
    tile.castShadow = true;
    root.add(tile);

    // Direct 3D actions on Amber Reagent Bottle, Water Bath & Iodine Spotting Tile!
    makeInteractive3D(bottle, {
      id: "reagent-dispense",
      label: "Diagnostic Reagent Dropper Bottle",
      actionHint: "Click to add diagnostic reagent drops into the selected test tube",
      onClick: () => {
        const cur = liveRef.current.tubes[liveRef.current.selectedTubeIdx];
        if (cur) setReagentAdded((prev) => ({ ...prev, [cur.id]: true }));
      },
    });
    makeInteractive3D(bath, {
      id: "water-bath-heat",
      label: "Electric Thermostatic Water Bath",
      actionHint: "Click to heat / incubate the selected tube in the water bath",
      onClick: () => {
        const cur = liveRef.current.tubes[liveRef.current.selectedTubeIdx];
        if (cur) {
          setReagentAdded((prev) => ({ ...prev, [cur.id]: true }));
          setHeated((prev) => ({ ...prev, [cur.id]: true }));
          setIncubationMin((m) => Math.min(16, Math.max(8, m + 4)));
        }
      },
    });
    makeInteractive3D(tile, {
      id: "spotting-tile",
      label: "Ceramic Iodine Spotting Tile",
      actionHint: "Click to spot next 2-minute sample drop & check achromic point",
      onClick: () => {
        const cur = liveRef.current.tubes[liveRef.current.selectedTubeIdx];
        if (cur) setReagentAdded((prev) => ({ ...prev, [cur.id]: true }));
        setIncubationMin((m) => (m >= 16 ? 2 : m + 2));
      },
    });

    const tmpCol = new THREE.Color();

    return (_dt: number, elapsed: number) => {
      const s = liveRef.current;
      tubeVisuals.forEach(({ t, liqMat, ring, ppt, sulphur, bubbles, halo }, idx) => {
        halo.visible = idx === s.selectedTubeIdx;
        const added = !!s.reagentAdded[t.id];
        const isHot = !!s.heated[t.id];
        const done = added && (!t.requiresHeat || isHot);

        tmpCol.setHex(done ? t.reactedColorHex : t.initialColorHex);
        liqMat.color.lerp(tmpCol, 0.08);

        ring.visible = done && t.effect === "white_ring";
        ppt.visible = done && t.effect === "brick_red_ppt";
        bubbles.visible = done && t.effect === "bubbles_n2";
        if (bubbles.visible) {
          bubbles.children.forEach((b, bi) => {
            b.position.y = -0.85 + ((elapsed * 0.9 + bi * 0.17) % 0.85);
          });
        }

        if (t.effect === "sinking_sulphur" && added) {
          sulphur.visible = true;
          const sinks = t.diagnosis.toLowerCase().includes("positive") || t.diagnosis.toLowerCase().includes("present");
          const targetY = sinks ? -0.88 : -0.02;
          sulphur.position.y += (targetY - sulphur.position.y) * 0.06;
        } else {
          sulphur.visible = false;
        }
      });
    };
  }, []);

  const guidedSteps: BiologyGuidedStep[] = useMemo(() => {
    const anyAdded = Object.values(reagentAdded).some(Boolean);
    const anyHeated = Object.values(heated).some(Boolean);
    const needsAnyHeat = config.tubes.some((t) => t.requiresHeat);
    return [
      {
        id: "b-1",
        title: "Select Biological Sample Tube",
        instruction: "Choose a test tube from the 3D rack to test (compare experimental vs control).",
        hint: "Click any tube button on the Wet-Lab Controls.",
        completed: true,
      },
      {
        id: "b-2",
        title: `Add ${config.reagentName}`,
        instruction: `Dispense ${config.reagentName} carefully into the selected sample tube.`,
        hint: "Click 'Add Diagnostic Reagent' to drop reagent into the tube.",
        completed: anyAdded,
      },
      {
        id: "b-3",
        title: needsAnyHeat ? "Heat / Incubate in Water Bath" : "Observe Immediate Reaction",
        instruction: needsAnyHeat
          ? "Place the tube in the water bath and observe colour shift or precipitate."
          : "Inspect the interface ring, bubbles, sulphur settling, or iodine tile colour.",
        hint: needsAnyHeat ? "Click 'Heat in Water Bath'." : "Check the live reaction panel.",
        completed: needsAnyHeat ? anyHeated : anyAdded,
      },
      {
        id: "b-4",
        title: "Record Qualitative / Clinical Inference",
        instruction: "Log your observed colorimetric result into the NCERT observation table.",
        hint: "Click 'Record Observation'.",
        completed: logs.length >= 1,
      },
    ];
  }, [config, reagentAdded, heated, logs.length]);

  const handleLog = () => {
    setLogs((prev) => [
      ...prev,
      {
        id: `bioc-${Date.now()}`,
        sample: activeTube.label,
        observation: isReacted(activeTube)
          ? activeTube.expectedObservation
          : "Reagent not yet fully reacted",
        diagnosis: isReacted(activeTube) ? activeTube.diagnosis : "Pending",
      },
    ]);
  };

  const renderVirtualLab = () => (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
      <div className="xl:col-span-7 space-y-3">
        <Biology3DViewport
          buildScene={buildScene}
          badgeText={`3D Biochemistry Wet-Lab • ${config.spec.reference.exerciseNumber}`}
          statusPill={`${activeTube.label} • ${isReacted(activeTube) ? activeTube.diagnosis : "Ready"}`}
          hotspots={hotspots}
          cameraPresets={CAMERAS}
          initialCamera={{ azimuth: 0.35, elevation: 0.28, distance: 7.4, lookAt: [0, 1.05, 0] }}
        />

        {/* Live Observation Banner */}
        <div className="rounded-2xl bg-white border border-slate-200 p-4 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="space-y-0.5">
            <div className="text-xs font-black text-slate-900">
              Tube {selectedTubeIdx + 1}: {activeTube.label}
            </div>
            <p className="text-xs text-slate-600">
              {isReacted(activeTube)
                ? activeTube.expectedObservation
                : reagentAdded[activeTube.id] && activeTube.requiresHeat
                ? `Reagent added — now heat in the Water Bath to observe the reaction.`
                : `Click "Add ${config.reagentName}" to perform the test on this tube.`}
            </p>
            {isReacted(activeTube) && (
              <div className="text-xs font-extrabold text-emerald-700">
                Inference: {activeTube.diagnosis}
              </div>
            )}
          </div>
          <button
            type="button"
            onClick={handleLog}
            disabled={!isReacted(activeTube)}
            className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-300 text-white text-xs font-black flex items-center gap-1.5 shrink-0 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Record Observation</span>
          </button>
        </div>
      </div>

      <div className="xl:col-span-5 space-y-3">
        <div className="rounded-3xl bg-white border border-slate-200 p-4 shadow-2xs space-y-3.5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-black uppercase tracking-wider text-slate-700">
              Select Sample Tube on 3D Rack
            </span>
            <button
              type="button"
              onClick={() => {
                setReagentAdded({});
                setHeated({});
                setIncubationMin(0);
              }}
              className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-[11px] font-bold flex items-center gap-1 cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" />
              Reset Rack
            </button>
          </div>

          <div className="grid grid-cols-2 gap-2">
            {config.tubes.map((t, idx) => {
              const done = isReacted(t);
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setSelectedTubeIdx(idx)}
                  className={`p-2.5 rounded-2xl border text-left text-xs transition-all cursor-pointer ${
                    idx === selectedTubeIdx
                      ? "bg-slate-900 text-white border-slate-900 shadow-xs"
                      : "bg-slate-50 text-slate-800 border-slate-200 hover:bg-slate-100"
                  }`}
                >
                  <div className="flex items-center justify-between gap-1 font-extrabold">
                    <span>Tube {idx + 1}</span>
                    {done && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />}
                  </div>
                  <div className={`text-[11px] mt-0.5 truncate ${idx === selectedTubeIdx ? "text-slate-300" : "text-slate-500"}`}>
                    {t.label}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Primary Wet-Lab Action Buttons */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-2 border-t border-slate-100">
            <button
              type="button"
              onClick={() => setReagentAdded((prev) => ({ ...prev, [activeTube.id]: true }))}
              className={`px-3 py-2.5 rounded-xl text-xs font-black flex items-center justify-center gap-1.5 cursor-pointer border ${
                reagentAdded[activeTube.id]
                  ? "bg-emerald-50 border-emerald-300 text-emerald-800"
                  : "bg-indigo-600 hover:bg-indigo-700 text-white border-indigo-600"
              }`}
            >
              <Droplets className="w-4 h-4" />
              <span>{reagentAdded[activeTube.id] ? "Reagent Added ✓" : `Add ${config.reagentName}`}</span>
            </button>

            <button
              type="button"
              disabled={!reagentAdded[activeTube.id]}
              onClick={() => {
                setHeated((prev) => ({ ...prev, [activeTube.id]: true }));
                setIncubationMin(12);
              }}
              className={`px-3 py-2.5 rounded-xl text-xs font-black flex items-center justify-center gap-1.5 cursor-pointer border disabled:opacity-45 ${
                heated[activeTube.id]
                  ? "bg-amber-50 border-amber-300 text-amber-900"
                  : "bg-rose-600 hover:bg-rose-700 text-white border-rose-600"
              }`}
            >
              <Flame className="w-4 h-4" />
              <span>
                {heated[activeTube.id]
                  ? "Heated / Incubated ✓"
                  : activeTube.requiresHeat
                  ? "Heat in Water Bath"
                  : "Mix & Incubate"}
              </span>
            </button>
          </div>

          {/* Optional Temperature / Iodine Spotting Tile for Salivary Amylase Experiments */}
          {config.hasWaterBath && config.bathTemperatures && (
            <div className="pt-2 border-t border-slate-100 space-y-2">
              <div className="text-[11px] font-bold text-slate-700 flex items-center gap-1">
                <Thermometer className="w-3.5 h-3.5 text-rose-600" />
                Water Bath Temperature
              </div>
              <div className="flex gap-1.5">
                {config.bathTemperatures.map((temp) => (
                  <button
                    key={temp}
                    type="button"
                    onClick={() => setBathTemp(temp)}
                    className={`flex-1 py-1.5 rounded-xl text-xs font-black border cursor-pointer ${
                      bathTemp === temp
                        ? "bg-rose-600 text-white border-rose-600"
                        : "bg-slate-50 text-slate-700 border-slate-200"
                    }`}
                  >
                    {temp}°C
                  </button>
                ))}
              </div>
            </div>
          )}

          {config.hasIodineTile && (
            <div className="pt-2 border-t border-slate-100 space-y-2">
              <div className="flex justify-between text-[11px] font-bold text-slate-700">
                <span>Iodine Cavity Spotting Tile (Time: {incubationMin} min)</span>
                <span className="text-emerald-700 font-mono">
                  {activeTube.achromicMinutes && incubationMin >= activeTube.achromicMinutes
                    ? "Achromic Point ✓"
                    : "Blue-Black Starch"}
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={16}
                step={2}
                value={incubationMin}
                onChange={(e) => setIncubationMin(Number(e.target.value))}
                className="w-full accent-amber-600 cursor-pointer"
              />
              <div className="grid grid-cols-8 gap-1.5 bg-slate-100 p-2 rounded-xl border border-slate-200">
                {[2, 4, 6, 8, 10, 12, 14, 16].map((min) => {
                  const active = min <= incubationMin;
                  const achromic = activeTube.achromicMinutes && activeTube.achromicMinutes > 0 && min >= activeTube.achromicMinutes;
                  const mid = activeTube.achromicMinutes && activeTube.achromicMinutes > 0 && min >= activeTube.achromicMinutes - 2;
                  const bg = !active
                    ? "bg-amber-200/50 border-slate-300"
                    : achromic
                    ? "bg-amber-400 border-amber-600"
                    : mid
                    ? "bg-purple-800 border-purple-950"
                    : "bg-indigo-950 border-slate-900";
                  return (
                    <div key={min} className="text-center">
                      <div className={`w-6 h-6 rounded-full border-2 mx-auto transition-colors ${bg}`} />
                      <div className="text-[9px] font-mono text-slate-500 mt-0.5">{min}m</div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );

  const renderObservationsSection = () => (
    <div className="rounded-3xl bg-white border border-slate-200 p-5 shadow-2xs space-y-3">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-display font-extrabold text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
          <Sparkles className="w-4 h-4 text-emerald-600" />
          <span>Biochemical / Clinical Observation Table</span>
        </h2>
        <button
          type="button"
          onClick={handleLog}
          disabled={!isReacted(activeTube)}
          className="px-3 py-1.5 rounded-xl bg-emerald-600 disabled:bg-slate-300 text-white text-xs font-black cursor-pointer"
        >
          + Log Tube {selectedTubeIdx + 1}
        </button>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="bg-emerald-50 text-emerald-950">
              <th className="p-2.5 border border-emerald-200 font-black">#</th>
              <th className="p-2.5 border border-emerald-200 font-black">Sample Tested</th>
              <th className="p-2.5 border border-emerald-200 font-black">Observation</th>
              <th className="p-2.5 border border-emerald-200 font-black">Inference / Diagnosis</th>
            </tr>
          </thead>
          <tbody>
            {logs.length === 0 ? (
              <tr>
                <td colSpan={4} className="p-4 text-center text-slate-500 border border-slate-200">
                  Perform the wet-lab test on a sample tube and click &quot;Record Observation&quot;.
                </td>
              </tr>
            ) : (
              logs.map((r, i) => (
                <tr key={r.id}>
                  <td className="p-2.5 border border-slate-200 font-mono">{i + 1}</td>
                  <td className="p-2.5 border border-slate-200 font-bold">{r.sample}</td>
                  <td className="p-2.5 border border-slate-200 text-slate-700">{r.observation}</td>
                  <td className="p-2.5 border border-slate-200 font-extrabold text-emerald-700">{r.diagnosis}</td>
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
      recordObservationSummary={`Completed ${logs.length} wet-lab assay(s) using ${config.reagentName}.`}
    />
  );
};
