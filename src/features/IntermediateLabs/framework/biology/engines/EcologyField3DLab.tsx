// framework/biology/engines/EcologyField3DLab.tsx
// Realistic 3D Field Ecology & Soil Science Laboratory Engine:
// Covers Class 12 Ex. 15 (Soil Texture), Ex. 16 (Water-Holding Capacity), Ex. 17 (Xeric/Hydric Plants),
// Ex. 19 (Soil & Water pH), Ex. 20 (Secchi Disc Water Turbidity), Ex. 22 (SPM on Leaves),
// Ex. 23 (Plant Population Density by 1m×1m Quadrat), Ex. 24 (Plant Population Frequency by 1m×1m Quadrat).

import React, { useCallback, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { Compass, Plus, RotateCcw, Sparkles, Sprout } from "lucide-react";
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

export type EcologySceneKind =
  | "quadrat_density"
  | "quadrat_frequency"
  | "soil_texture"
  | "soil_whc"
  | "plant_adaptations"
  | "soil_water_ph"
  | "water_turbidity"
  | "air_spm";

export interface EcologyLabConfig {
  spec: BiologyExperimentSpec;
  kind: EcologySceneKind;
  sampleSites: { id: string; label: string; primaryValue: string; detail: string; tintHex: number }[];
}

interface QuadratThrow {
  id: number;
  x: number;
  z: number;
  counts: { A: number; B: number; C: number; D: number };
}

// Deterministic 3D Meadow Plants for genuine spatial 1m × 1m Quadrat Sampling!
const MEADOW_PLANTS: { species: "A" | "B" | "C" | "D"; x: number; z: number; color: number }[] = (() => {
  const arr: { species: "A" | "B" | "C" | "D"; x: number; z: number; color: number }[] = [];
  const specs: { s: "A" | "B" | "C" | "D"; count: number; col: number }[] = [
    { s: "A", count: 22, col: 0xef4444 }, // Species A (Red Clover — high density & frequency)
    { s: "B", count: 16, col: 0xeab308 }, // Species B (Yellow Marigold)
    { s: "C", count: 12, col: 0x3b82f6 }, // Species C (Blue Flax)
    { s: "D", count: 8, col: 0xa855f7 },  // Species D (Purple Wildflower — clustered)
  ];
  let seed = 1337;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
  specs.forEach(({ s, count, col }) => {
    for (let i = 0; i < count; i++) {
      const x = s === "D" ? -1.8 + rand() * 1.8 : -2.6 + rand() * 5.2;
      const z = s === "D" ? -1.4 + rand() * 1.6 : -2.0 + rand() * 4.0;
      arr.push({ species: s, x, z, color: col });
    }
  });
  return arr;
})();

const CAMERAS: BiologyCameraPreset[] = [
  { id: "field", label: "3D Field / Lab View", azimuth: 0.42, elevation: 0.56, distance: 8.4, lookAt: [0, 0.5, 0] },
  { id: "top", label: "Top-Down Quadrat", azimuth: 0.0, elevation: 1.32, distance: 7.2, lookAt: [0, 0.2, 0] },
];

export const EcologyField3DLab: React.FC<{ config: EcologyLabConfig }> = ({ config }) => {
  const [mode, setMode] = useState<BiologyLabMode>("guided");
  const [siteIdx, setSiteIdx] = useState(0);
  const [quadratPos, setQuadratPos] = useState({ x: 0, z: 0 });
  const [throws, setThrows] = useState<QuadratThrow[]>([]);
  const [actionPct, setActionPct] = useState(0);
  const [logs, setLogs] = useState<{ id: string; site: string; value: string; note: string }[]>([]);

  const isQuadrat = config.kind === "quadrat_density" || config.kind === "quadrat_frequency";
  const activeSite = config.sampleSites[siteIdx] ?? config.sampleSites[0];

  const liveRef = useRef({
    kind: config.kind,
    quadratPos,
    actionPct,
    tintHex: activeSite.tintHex,
  });
  liveRef.current = { kind: config.kind, quadratPos, actionPct, tintHex: activeSite.tintHex };

  const countInsideQuadrat = useCallback((qx: number, qz: number) => {
    const half = 0.85;
    const c = { A: 0, B: 0, C: 0, D: 0 };
    MEADOW_PLANTS.forEach((p) => {
      if (Math.abs(p.x - qx) <= half && Math.abs(p.z - qz) <= half) {
        c[p.species]++;
      }
    });
    return c;
  }, []);

  const currentCounts = useMemo(
    () => countInsideQuadrat(quadratPos.x, quadratPos.z),
    [countInsideQuadrat, quadratPos]
  );

  const handleRandomThrow = () => {
    const nx = +((-1.8 + Math.random() * 3.6).toFixed(2));
    const nz = +((-1.3 + Math.random() * 2.6).toFixed(2));
    setQuadratPos({ x: nx, z: nz });
    const counts = countInsideQuadrat(nx, nz);
    setThrows((prev) => [...prev, { id: prev.length + 1, x: nx, z: nz, counts }]);
  };

  const hotspots: BiologyHotspot3D[] = useMemo(
    () => [
      {
        id: "eco-main",
        label: isQuadrat ? "1 m × 1 m Wooden Quadrat Frame" : activeSite.label,
        shortLabel: isQuadrat ? "1m×1m Quadrat" : activeSite.label.split(" ")[0],
        category: "apparatus",
        position: isQuadrat ? [quadratPos.x, 0.45, quadratPos.z] : [0, 1.25, 0],
        summary: isQuadrat
          ? `Current quadrat contains: A=${currentCounts.A}, B=${currentCounts.B}, C=${currentCounts.C}, D=${currentCounts.D} plants.`
          : `${activeSite.label}: ${activeSite.primaryValue}`,
        ncertDetail: isQuadrat ? config.spec.scientificPrinciple : activeSite.detail,
        focusCamera: CAMERAS[0],
      },
    ],
    [isQuadrat, activeSite, quadratPos, currentCounts, config.spec.scientificPrinciple]
  );

  const buildScene = useCallback((_scene: THREE.Scene, root: THREE.Group) => {
    const mats = createBiologyMaterials();
    const kind = liveRef.current.kind;

    if (kind === "quadrat_density" || kind === "quadrat_frequency") {
      // Realistic 3D Grass Meadow Plot populated with 4 distinct plant species!
      const meadow = new THREE.Mesh(
        new THREE.BoxGeometry(6.2, 0.2, 4.8),
        new THREE.MeshStandardMaterial({ color: 0x4d7c0f, roughness: 0.92 })
      );
      meadow.position.y = 0.1;
      meadow.receiveShadow = true;
      root.add(meadow);

      // Click ANYWHERE directly on the 3D Grassy Meadow to drop the 1m×1m Quadrat Frame right at that exact spot!
      makeInteractive3D(meadow, {
        id: "meadow-quadrat-drop",
        label: "3D Field Study Meadow",
        actionHint: "Click anywhere on the grass to drop the 1 m × 1 m Quadrat Frame & count plants!",
        onClick: (hitPoint) => {
          const nx = +Math.max(-2.1, Math.min(2.1, hitPoint.x)).toFixed(2);
          const nz = +Math.max(-1.5, Math.min(1.5, hitPoint.z)).toFixed(2);
          setQuadratPos({ x: nx, z: nz });
          const counts = countInsideQuadrat(nx, nz);
          setThrows((prev) => [...prev, { id: prev.length + 1, x: nx, z: nz, counts }]);
        },
      });

      MEADOW_PLANTS.forEach((p) => {
        const stem = new THREE.Mesh(
          new THREE.CylinderGeometry(0.025, 0.03, 0.36, 8),
          new THREE.MeshStandardMaterial({ color: 0x15803d })
        );
        stem.position.set(p.x, 0.36, p.z);
        root.add(stem);

        const bloom = new THREE.Mesh(
          new THREE.SphereGeometry(0.09, 10, 10),
          new THREE.MeshStandardMaterial({ color: p.color, roughness: 0.5 })
        );
        bloom.position.set(p.x, 0.56, p.z);
        bloom.castShadow = true;
        root.add(bloom);
      });

      // Movable 1 m × 1 m Wooden Quadrat Frame with Corner Nails & White String!
      const qFrame = new THREE.Group();
      qFrame.position.set(0, 0.25, 0);
      root.add(qFrame);
      const woodMat = new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.65 });
      [
        [0, 0, -0.85, 1.76, 0.06, 0.06],
        [0, 0, 0.85, 1.76, 0.06, 0.06],
        [-0.85, 0, 0, 0.06, 0.06, 1.76],
        [0.85, 0, 0, 0.06, 0.06, 1.76],
      ].forEach(([x, y, z, w, h, d]) => {
        const bar = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), woodMat);
        bar.position.set(x, y, z);
        bar.castShadow = true;
        qFrame.add(bar);
      });

      return () => {
        const target = liveRef.current.quadratPos;
        qFrame.position.x += (target.x - qFrame.position.x) * 0.14;
        qFrame.position.z += (target.z - qFrame.position.z) * 0.14;
      };
    }

    // Realistic 3D Soil / Water / Secchi Disc / Xeric-Hydric Lab Apparatus
    const cylinder = new THREE.Mesh(
      new THREE.CylinderGeometry(0.82, 0.82, 2.3, 32, 1, true),
      mats.opticalGlass
    );
    cylinder.position.set(0, 1.18, 0);
    cylinder.castShadow = true;
    root.add(cylinder);

    const fluidMat = new THREE.MeshPhysicalMaterial({
      color: liveRef.current.tintHex,
      roughness: 0.2,
      transparent: true,
      opacity: 0.72,
    });
    const fluid = new THREE.Mesh(new THREE.CylinderGeometry(0.78, 0.78, 1.85, 28), fluidMat);
    fluid.position.set(0, 0.96, 0);
    root.add(fluid);

    // Movable Secchi Disc / Sieve Plate / pH Dip Strip inside column
    const probe = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, 0.06, 24), mats.enamelIvory);
    probe.position.set(0, 1.65, 0);
    root.add(probe);

    const probeRod = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 2.2, 12), mats.chrome);
    probeRod.position.set(0, 2.65, 0);
    root.add(probeRod);

    makeInteractive3D(cylinder, {
      id: "eco-column",
      label: "3D Ecological Measurement Column",
      actionHint: "Click directly on the 3D column to lower probe / measure & log reading",
      onClick: () => setActionPct((p) => (p >= 90 ? 15 : Math.min(100, p + 25))),
    });
    makeInteractive3D(probe, {
      id: "eco-probe",
      label: "Secchi Disc / Soil Sieve / pH Strip",
      actionHint: "Click to immerse probe deeper into sample",
      onClick: () => setActionPct((p) => (p >= 90 ? 15 : Math.min(100, p + 25))),
    });

    return () => {
      fluidMat.color.setHex(liveRef.current.tintHex);
      const depth = (liveRef.current.actionPct / 100) * 1.4;
      probe.position.y = 1.75 - depth;
      probeRod.position.y = 2.85 - depth;
    };
  }, []);

  const summaryStats = useMemo(() => {
    const Q = Math.max(1, throws.length);
    const totals = { A: 0, B: 0, C: 0, D: 0 };
    const pres = { A: 0, B: 0, C: 0, D: 0 };
    throws.forEach((t) => {
      (["A", "B", "C", "D"] as const).forEach((sp) => {
        totals[sp] += t.counts[sp];
        if (t.counts[sp] > 0) pres[sp]++;
      });
    });
    return { Q: throws.length, totals, pres };
  }, [throws]);

  const guidedSteps: BiologyGuidedStep[] = useMemo(
    () =>
      isQuadrat
        ? [
            { id: "q1", title: "Place 1 m × 1 m Quadrat Randomly", instruction: "Throw the 3D wooden quadrat frame across the field plot at least 5 times.", hint: "Click 'Throw Random 1m×1m Quadrat' 5 times.", completed: throws.length >= 5 },
            { id: "q2", title: "Calculate Population Density / Frequency", instruction: "Inspect the live auto-tabulated NCERT Quadrat Table for Species A, B, C, and D.", hint: "Open the Observations tab after 5 throws.", completed: throws.length >= 5 },
          ]
        : [
            { id: "e1", title: "Select Environmental Sample Site", instruction: "Compare multiple soil/water/air sites in the 3D lab.", hint: "Switch between sample sites.", completed: true },
            { id: "e2", title: "Perform Measurement & Log Result", instruction: "Operate the measurement probe/sieve slider and record your data.", hint: "Move the Measurement Depth/Progress slider and click 'Record Observation'.", completed: actionPct > 20 && logs.length >= 1 },
          ],
    [isQuadrat, throws.length, actionPct, logs.length]
  );

  const renderVirtualLab = () => (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
      <div className="xl:col-span-7 space-y-3">
        <Biology3DViewport
          buildScene={buildScene}
          badgeText={`3D Field Ecology Lab • ${config.spec.reference.exerciseNumber}`}
          statusPill={
            isQuadrat
              ? `Quadrats Sampled: ${throws.length} • Current (A:${currentCounts.A} B:${currentCounts.B} C:${currentCounts.C} D:${currentCounts.D})`
              : `${activeSite.label} • ${activeSite.primaryValue}`
          }
          hotspots={hotspots}
          cameraPresets={CAMERAS}
          initialCamera={{ azimuth: 0.42, elevation: 0.56, distance: 8.4, lookAt: [0, 0.5, 0] }}
        />
      </div>

      <div className="xl:col-span-5 space-y-3">
        <div className="rounded-3xl bg-white border border-slate-200 p-4 shadow-2xs space-y-3.5">
          {isQuadrat ? (
            <>
              <div className="flex items-center justify-between">
                <span className="text-xs font-black uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
                  <Sprout className="w-4 h-4 text-emerald-600" />
                  <span>1 m × 1 m Quadrat Sampling Controls</span>
                </span>
                <button
                  type="button"
                  onClick={() => setThrows([])}
                  className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-[11px] font-bold flex items-center gap-1 cursor-pointer"
                >
                  <RotateCcw className="w-3 h-3" />
                  Clear
                </button>
              </div>

              <button
                type="button"
                onClick={handleRandomThrow}
                className="w-full py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black flex items-center justify-center gap-2 cursor-pointer shadow-xs"
              >
                <Compass className="w-4 h-4" />
                <span>Throw Random 1 m × 1 m Quadrat (Total: {throws.length})</span>
              </button>

              <div className="grid grid-cols-4 gap-2 text-center text-xs">
                {(
                  [
                    { k: "A", name: "Red Clover", cls: "bg-rose-50 border-rose-200 text-rose-900" },
                    { k: "B", name: "Marigold", cls: "bg-amber-50 border-amber-200 text-amber-900" },
                    { k: "C", name: "Blue Flax", cls: "bg-blue-50 border-blue-200 text-blue-900" },
                    { k: "D", name: "Wildflower", cls: "bg-purple-50 border-purple-200 text-purple-900" },
                  ] as const
                ).map((sp) => {
                  const val =
                    summaryStats.Q === 0
                      ? "—"
                      : config.kind === "quadrat_density"
                      ? (summaryStats.totals[sp.k] / summaryStats.Q).toFixed(2)
                      : `${Math.round((summaryStats.pres[sp.k] / summaryStats.Q) * 100)}%`;
                  return (
                    <div key={sp.k} className={`p-2.5 rounded-xl border ${sp.cls}`}>
                      <div className="font-black text-base">{val}</div>
                      <div className="text-[10px] font-bold">Sp. {sp.k}</div>
                    </div>
                  );
                })}
              </div>
              <p className="text-[11px] text-slate-500">
                {config.kind === "quadrat_density"
                  ? "Live Density D = Total individuals (S) / Quadrats studied (Q) in plants/m²."
                  : "Live Frequency F (%) = (Quadrats with species present / Total quadrats Q) × 100."}
              </p>
            </>
          ) : (
            <>
              <div className="text-xs font-black uppercase tracking-wider text-slate-700">
                Select Environmental Sample Site
              </div>
              <div className="space-y-1.5">
                {config.sampleSites.map((s, idx) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => setSiteIdx(idx)}
                    className={`w-full text-left px-3 py-2 rounded-xl border text-xs font-bold cursor-pointer ${
                      idx === siteIdx
                        ? "bg-slate-900 text-white border-slate-900"
                        : "bg-slate-50 text-slate-700 border-slate-200"
                    }`}
                  >
                    <div>{s.label}</div>
                    <div className={`text-[11px] ${idx === siteIdx ? "text-emerald-300" : "text-slate-500"}`}>
                      {s.primaryValue}
                    </div>
                  </button>
                ))}
              </div>

              <div className="pt-2 border-t border-slate-100 space-y-2">
                <div className="flex justify-between text-xs font-bold text-slate-700">
                  <span>Operate Probe / Sieve / Test Depth</span>
                  <span className="font-mono text-emerald-700">{actionPct}%</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={actionPct}
                  onChange={(e) => setActionPct(Number(e.target.value))}
                  className="w-full accent-emerald-600 cursor-pointer"
                />
                <p className="text-xs text-slate-600 bg-slate-50 p-2.5 rounded-xl border border-slate-200">
                  {activeSite.detail}
                </p>
                <button
                  type="button"
                  onClick={() =>
                    setLogs((prev) => [
                      ...prev,
                      {
                        id: `ec-${Date.now()}`,
                        site: activeSite.label,
                        value: activeSite.primaryValue,
                        note: activeSite.detail,
                      },
                    ])
                  }
                  className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>Record Site Measurement</span>
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );

  const renderObservationsSection = () => (
    <div className="rounded-3xl bg-white border border-slate-200 p-5 shadow-2xs space-y-3">
      <h2 className="text-sm font-display font-extrabold text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
        <Sparkles className="w-4 h-4 text-emerald-600" />
        <span>{isQuadrat ? "NCERT Quadrat Field Sampling Table" : "Environmental Analysis Table"}</span>
      </h2>
      {isQuadrat ? (
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-emerald-50 text-emerald-950">
                <th className="p-2.5 border border-emerald-200 font-black">Species</th>
                <th className="p-2.5 border border-emerald-200 font-black">Total Individuals (S)</th>
                <th className="p-2.5 border border-emerald-200 font-black">Quadrats Present (N)</th>
                <th className="p-2.5 border border-emerald-200 font-black">Total Quadrats (Q)</th>
                <th className="p-2.5 border border-emerald-200 font-black">Density (D = S/Q)</th>
                <th className="p-2.5 border border-emerald-200 font-black">Frequency (F = N/Q × 100)</th>
              </tr>
            </thead>
            <tbody>
              {(["A", "B", "C", "D"] as const).map((sp) => (
                <tr key={sp}>
                  <td className="p-2.5 border border-slate-200 font-bold">Species {sp}</td>
                  <td className="p-2.5 border border-slate-200 font-mono">{summaryStats.totals[sp]}</td>
                  <td className="p-2.5 border border-slate-200 font-mono">{summaryStats.pres[sp]}</td>
                  <td className="p-2.5 border border-slate-200 font-mono">{summaryStats.Q}</td>
                  <td className="p-2.5 border border-slate-200 font-mono font-black text-emerald-700">
                    {summaryStats.Q > 0 ? (summaryStats.totals[sp] / summaryStats.Q).toFixed(2) : "—"} /m²
                  </td>
                  <td className="p-2.5 border border-slate-200 font-mono font-black text-indigo-700">
                    {summaryStats.Q > 0 ? `${Math.round((summaryStats.pres[sp] / summaryStats.Q) * 100)}%` : "—"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-emerald-50 text-emerald-950">
                <th className="p-2.5 border border-emerald-200 font-black">#</th>
                <th className="p-2.5 border border-emerald-200 font-black">Sample Site</th>
                <th className="p-2.5 border border-emerald-200 font-black">Measured Parameter</th>
                <th className="p-2.5 border border-emerald-200 font-black">Ecological Interpretation</th>
              </tr>
            </thead>
            <tbody>
              {logs.length === 0 ? (
                <tr>
                  <td colSpan={4} className="p-4 text-center text-slate-500 border border-slate-200">
                    Operate the 3D field apparatus and click &quot;Record Site Measurement&quot;.
                  </td>
                </tr>
              ) : (
                logs.map((r, i) => (
                  <tr key={r.id}>
                    <td className="p-2.5 border border-slate-200 font-mono">{i + 1}</td>
                    <td className="p-2.5 border border-slate-200 font-bold">{r.site}</td>
                    <td className="p-2.5 border border-slate-200 font-mono text-emerald-800">{r.value}</td>
                    <td className="p-2.5 border border-slate-200 text-slate-600">{r.note}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}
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
      recordObservationSummary={
        isQuadrat
          ? `Sampled ${throws.length} random 1 m × 1 m quadrats across 4 plant species.`
          : `Analyzed ${logs.length || 1} ecological site(s) including ${activeSite.label}.`
      }
    />
  );
};
