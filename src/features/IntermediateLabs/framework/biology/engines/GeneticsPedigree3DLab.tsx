// framework/biology/engines/GeneticsPedigree3DLab.tsx
// Realistic 3D Mendelian Genetics Bead-Cross Simulator (Class 12 Ex. 9 Segregation 3:1 & Ex. 10 Independent Assortment 9:3:3:1)
// AND Interactive Multi-Generation Human Pedigree Analysis Workbench (Class 12 Ex. 11).

import React, { useCallback, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { Dna, Play, RotateCcw, Sparkles } from "lucide-react";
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

export type GeneticsLabKind = "monohybrid_segregation" | "dihybrid_assortment" | "pedigree_charts";

export interface GeneticsLabConfig {
  spec: BiologyExperimentSpec;
  kind: GeneticsLabKind;
}

const CAMERAS: BiologyCameraPreset[] = [
  { id: "bench", label: "Genetics Bench", azimuth: 0.32, elevation: 0.44, distance: 7.4, lookAt: [0, 0.85, 0] },
  { id: "tray", label: "Offspring Tray", azimuth: 0.0, elevation: 0.95, distance: 5.2, lookAt: [0, 0.4, 0.6] },
];

const PEDIGREE_CASES = [
  {
    id: "tongue",
    title: "Tongue Rolling (Autosomal Dominant)",
    mode: "Autosomal Dominant",
    rule: "Appears in every generation; affected child always has at least one affected parent; affects males & females equally.",
    genotypes: ["I-1: Rr (Affected Male)", "I-2: rr (Normal Female)", "II-1: Rr (Affected)", "II-2: rr (Normal)", "II-3: Rr (Affected)"],
  },
  {
    id: "earlobe",
    title: "Attached Earlobes (Autosomal Recessive)",
    mode: "Autosomal Recessive",
    rule: "Skips generations; unaffected carrier parents (Ee × Ee) can produce affected recessive children (ee).",
    genotypes: ["I-1: Ee (Carrier Male)", "I-2: Ee (Carrier Female)", "II-1: ee (Affected)", "II-2: EE/Ee (Normal)", "II-3: ee (Affected)"],
  },
  {
    id: "colorblind",
    title: "Red-Green Colour Blindness (X-Linked Recessive)",
    mode: "X-Linked Recessive",
    rule: "Criss-cross inheritance: predominantly affects males (XᶜY); carrier mothers (XᶜX) transmit the trait to 50% of sons.",
    genotypes: ["I-1: XᶜY (Affected Male)", "I-2: XX (Normal Female)", "II-1: XᶜX (Carrier Daughter)", "II-2: XY (Normal Son)", "III-1: XᶜY (Affected Grandson)"],
  },
];

export const GeneticsPedigree3DLab: React.FC<{ config: GeneticsLabConfig }> = ({ config }) => {
  const [mode, setMode] = useState<BiologyLabMode>("guided");
  // Monohybrid counts (YY, Yy, yy)
  const [mono, setMono] = useState({ YY: 0, Yy: 0, yy: 0 });
  // Dihybrid counts (R_Y_, R_yy, rrY_, rryy)
  const [di, setDi] = useState({ RY: 0, Ry: 0, rY: 0, ry: 0 });
  // Pedigree case selection & user answer
  const [pedIdx, setPedIdx] = useState(0);
  const [pedGuess, setPedGuess] = useState<string | null>(null);

  const totalMono = mono.YY + mono.Yy + mono.yy;
  const totalDi = di.RY + di.Ry + di.rY + di.ry;
  const activePed = PEDIGREE_CASES[pedIdx];

  const liveRef = useRef({ kind: config.kind, totalDraws: totalMono + totalDi, pedIdx });
  liveRef.current = { kind: config.kind, totalDraws: totalMono + totalDi, pedIdx };

  const drawBeads = (n: number) => {
    if (config.kind === "monohybrid_segregation") {
      setMono((prev) => {
        const next = { ...prev };
        for (let i = 0; i < n; i++) {
          const m = Math.random() < 0.5 ? "Y" : "y";
          const f = Math.random() < 0.5 ? "Y" : "y";
          if (m === "Y" && f === "Y") next.YY++;
          else if (m === "y" && f === "y") next.yy++;
          else next.Yy++;
        }
        return next;
      });
    } else if (config.kind === "dihybrid_assortment") {
      setDi((prev) => {
        const next = { ...prev };
        for (let i = 0; i < n; i++) {
          const R = Math.random() < 0.5 || Math.random() < 0.5;
          const Y = Math.random() < 0.5 || Math.random() < 0.5;
          if (R && Y) next.RY++;
          else if (R && !Y) next.Ry++;
          else if (!R && Y) next.rY++;
          else next.ry++;
        }
        return next;
      });
    }
  };

  const hotspots: BiologyHotspot3D[] = useMemo(
    () => [
      {
        id: "beakers",
        label: config.kind === "pedigree_charts" ? "3D Pedigree Family Tree" : "Gamete Allele Beakers",
        shortLabel: config.kind === "pedigree_charts" ? "Pedigree Tree" : "Gamete Beakers",
        category: "apparatus",
        position: [0, 1.35, -0.5],
        summary:
          config.kind === "pedigree_charts"
            ? `${activePed.title} — Squares = Males, Circles = Females, Shaded = Affected.`
            : "Each beaker contains equal proportions (50% dominant, 50% recessive) of coloured genetic beads for blind random draws.",
        ncertDetail: config.spec.scientificPrinciple,
        focusCamera: CAMERAS[0],
      },
    ],
    [config.kind, config.spec.scientificPrinciple, activePed.title]
  );

  const buildScene = useCallback((_scene: THREE.Scene, root: THREE.Group) => {
    const mats = createBiologyMaterials();
    const kind = liveRef.current.kind;

    if (kind === "pedigree_charts") {
      // 3D Multi-Generation Pedigree Board on Bench!
      const board = new THREE.Mesh(new THREE.BoxGeometry(5.2, 3.0, 0.16), mats.enamelIvory);
      board.position.set(0, 1.55, -0.4);
      board.castShadow = true;
      root.add(board);

      makeInteractive3D(board, {
        id: "pedigree-board",
        label: "3D Human Pedigree Chart Board",
        actionHint: "Click to switch to the next Mendelian family pedigree case",
        onClick: () => {
          setPedIdx((idx) => (idx + 1) % PEDIGREE_CASES.length);
          setPedGuess(null);
        },
      });

      const affectedMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.4 });
      const normalMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.35 });
      const carrierMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.35 });

      // Gen I (Male square + Female circle)
      const g1m = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.45, 0.16), affectedMat);
      g1m.position.set(-0.9, 2.35, -0.25);
      root.add(g1m);
      const g1f = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.25, 0.16, 24), normalMat);
      g1f.rotation.x = Math.PI / 2;
      g1f.position.set(0.9, 2.35, -0.25);
      root.add(g1f);

      // Connecting marriage & descent bars
      const bar = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.05, 0.05), mats.castIronBlack);
      bar.position.set(0, 2.35, -0.28);
      root.add(bar);
      const stem = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.9, 0.05), mats.castIronBlack);
      stem.position.set(0, 1.9, -0.28);
      root.add(stem);
      const sibBar = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.05, 0.05), mats.castIronBlack);
      sibBar.position.set(0, 1.45, -0.28);
      root.add(sibBar);

      // Gen II offspring (3 nodes)
      [-1.5, 0, 1.5].forEach((x, idx) => {
        const isMale = idx !== 1;
        const m = idx === 0 ? affectedMat : idx === 1 ? carrierMat : normalMat;
        const node = isMale
          ? new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.42, 0.16), m)
          : new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.16, 24), m);
        if (!isMale) node.rotation.x = Math.PI / 2;
        node.position.set(x, 1.0, -0.25);
        root.add(node);
      });

      return () => {};
    }

    // 3D Mendelian Bead Beakers & Punnett Counting Tray!
    const beakerCount = kind === "monohybrid_segregation" ? 2 : 4;
    const beakerColors = [
      [0xeab308, 0x16a34a],
      [0xeab308, 0x16a34a],
      [0xdc2626, 0xf8fafc],
      [0xdc2626, 0xf8fafc],
    ];
    for (let b = 0; b < beakerCount; b++) {
      const x = (b - (beakerCount - 1) / 2) * 1.45;
      const glass = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 1.15, 28, 1, true), mats.opticalGlass);
      glass.position.set(x, 0.58, -0.85);
      glass.castShadow = true;
      root.add(glass);

      makeInteractive3D(glass, {
        id: `beaker-${b}`,
        label: `Gamete Allele Beaker #${b + 1}`,
        actionHint: "Click beaker directly to perform a blind random +8 bead draw!",
        onClick: () => drawBeads(8),
      });

      const [c1, c2] = beakerColors[b];
      for (let i = 0; i < 16; i++) {
        const bead = new THREE.Mesh(
          new THREE.SphereGeometry(0.11, 14, 14),
          new THREE.MeshPhysicalMaterial({ color: i % 2 === 0 ? c1 : c2, roughness: 0.18, clearcoat: 0.8 })
        );
        const ang = i * 2.3;
        const rad = (i % 3) * 0.14;
        bead.position.set(x + Math.cos(ang) * rad, 0.16 + Math.floor(i / 5) * 0.18, -0.85 + Math.sin(ang) * rad);
        root.add(bead);
      }
    }

    // Wooden Counting Tray in front displaying drawn F2 bead pairs
    const tray = new THREE.Mesh(
      new THREE.BoxGeometry(4.4, 0.12, 1.75),
      new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.7 })
    );
    tray.position.set(0, 0.06, 0.85);
    tray.receiveShadow = true;
    root.add(tray);

    makeInteractive3D(tray, {
      id: "punnett-tray",
      label: "F₂ Offspring Punnett Counting Tray",
      actionHint: "Click tray to run a full +64 blind Mendelian bead draw!",
      onClick: () => drawBeads(64),
    });

    const trayBeads: THREE.Mesh[] = [];
    for (let i = 0; i < 24; i++) {
      const m = new THREE.Mesh(
        new THREE.SphereGeometry(0.11, 12, 12),
        new THREE.MeshPhysicalMaterial({
          color: i % 4 === 3 ? 0x16a34a : 0xeab308,
          roughness: 0.15,
          clearcoat: 0.9,
        })
      );
      m.position.set(-1.8 + (i % 8) * 0.52, 0.2, 0.35 + Math.floor(i / 8) * 0.48);
      m.visible = false;
      root.add(m);
      trayBeads.push(m);
    }

    return () => {
      const visibleCount = Math.min(24, liveRef.current.totalDraws);
      trayBeads.forEach((b, idx) => {
        b.visible = idx < visibleCount;
      });
    };
  }, []);

  const guidedSteps: BiologyGuidedStep[] = useMemo(() => {
    if (config.kind === "pedigree_charts") {
      return [
        { id: "p1", title: "Inspect Pedigree Symbols", instruction: "Examine squares (males), circles (females), and shaded affected nodes.", hint: "Inspect the 3D pedigree board.", completed: true },
        { id: "p2", title: "Deduce Mode of Inheritance", instruction: "Identify whether the selected family chart is Autosomal Dominant, Autosomal Recessive, or X-Linked Recessive.", hint: "Select the inheritance pattern in the controls.", completed: pedGuess === activePed.mode },
      ];
    }
    const count = config.kind === "monohybrid_segregation" ? totalMono : totalDi;
    return [
      { id: "g1", title: "Perform Random Blind Gamete Draws", instruction: "Draw random allele pairs from the 3D beakers.", hint: "Click 'Draw 16 Offspring' or 'Draw 64 (Full Trial)'.", completed: count >= 16 },
      { id: "g2", title: "Verify Mendelian Ratio Convergence", instruction: "Draw at least 64 offspring and compare observed vs expected ratio (3:1 or 9:3:3:1).", hint: "Click 'Draw 64 Offspring'.", completed: count >= 64 },
    ];
  }, [config.kind, totalMono, totalDi, pedGuess, activePed.mode]);

  const renderVirtualLab = () => (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
      <div className="xl:col-span-7 space-y-3">
        <Biology3DViewport
          buildScene={buildScene}
          badgeText={`3D Genetics Laboratory • ${config.spec.reference.exerciseNumber}`}
          statusPill={
            config.kind === "pedigree_charts"
              ? activePed.title
              : `Total F₂ Offspring Drawn: ${config.kind === "monohybrid_segregation" ? totalMono : totalDi}`
          }
          hotspots={hotspots}
          cameraPresets={CAMERAS}
          initialCamera={{ azimuth: 0.32, elevation: 0.44, distance: 7.4, lookAt: [0, 0.85, 0] }}
        />
      </div>

      <div className="xl:col-span-5 space-y-3">
        <div className="rounded-3xl bg-white border border-slate-200 p-4 shadow-2xs space-y-3.5">
          {config.kind === "pedigree_charts" ? (
            <>
              <div className="text-xs font-black uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
                <Dna className="w-4 h-4 text-emerald-600" />
                <span>Select Human Pedigree Case</span>
              </div>
              <div className="space-y-1.5">
                {PEDIGREE_CASES.map((pc, i) => (
                  <button
                    key={pc.id}
                    type="button"
                    onClick={() => {
                      setPedIdx(i);
                      setPedGuess(null);
                    }}
                    className={`w-full text-left px-3 py-2 rounded-xl border text-xs font-bold cursor-pointer ${
                      i === pedIdx
                        ? "bg-slate-900 text-white border-slate-900"
                        : "bg-slate-50 text-slate-700 border-slate-200"
                    }`}
                  >
                    {pc.title}
                  </button>
                ))}
              </div>
              <div className="pt-2 border-t border-slate-100 space-y-2">
                <div className="text-xs font-bold text-slate-700">Identify Inheritance Pattern:</div>
                <div className="grid grid-cols-1 gap-1.5">
                  {["Autosomal Dominant", "Autosomal Recessive", "X-Linked Recessive"].map((opt) => (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => setPedGuess(opt)}
                      className={`px-3 py-2 rounded-xl border text-xs font-extrabold cursor-pointer ${
                        pedGuess === opt
                          ? opt === activePed.mode
                            ? "bg-emerald-600 text-white border-emerald-600"
                            : "bg-rose-600 text-white border-rose-600"
                          : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100"
                      }`}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
                {pedGuess && (
                  <p className="text-xs bg-slate-50 p-3 rounded-xl border border-slate-200 text-slate-700">
                    <strong>{pedGuess === activePed.mode ? "Correct!" : "Try again:"}</strong> {activePed.rule}
                  </p>
                )}
              </div>
            </>
          ) : (
            <>
              <div className="flex items-center justify-between">
                <span className="text-xs font-black uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
                  <Dna className="w-4 h-4 text-emerald-600" />
                  <span>Random Gamete Bead Draws</span>
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setMono({ YY: 0, Yy: 0, yy: 0 });
                    setDi({ RY: 0, Ry: 0, rY: 0, ry: 0 });
                  }}
                  className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-[11px] font-bold flex items-center gap-1 cursor-pointer"
                >
                  <RotateCcw className="w-3 h-3" />
                  Reset
                </button>
              </div>

              <div className="grid grid-cols-3 gap-2">
                {[1, 16, 64].map((cnt) => (
                  <button
                    key={cnt}
                    type="button"
                    onClick={() => drawBeads(cnt)}
                    className="py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black flex items-center justify-center gap-1 cursor-pointer"
                  >
                    <Play className="w-3 h-3" />
                    <span>+{cnt}</span>
                  </button>
                ))}
              </div>

              {config.kind === "monohybrid_segregation" ? (
                <div className="space-y-2 pt-2 border-t border-slate-100 text-xs">
                  <div className="grid grid-cols-3 gap-2 text-center">
                    <div className="p-2.5 rounded-xl bg-amber-50 border border-amber-200">
                      <div className="font-black text-amber-900 text-base">{mono.YY}</div>
                      <div className="text-[10.5px] font-bold text-amber-700">YY (Yellow)</div>
                    </div>
                    <div className="p-2.5 rounded-xl bg-amber-50 border border-amber-200">
                      <div className="font-black text-amber-900 text-base">{mono.Yy}</div>
                      <div className="text-[10.5px] font-bold text-amber-700">Yy (Yellow)</div>
                    </div>
                    <div className="p-2.5 rounded-xl bg-emerald-50 border border-emerald-200">
                      <div className="font-black text-emerald-900 text-base">{mono.yy}</div>
                      <div className="text-[10.5px] font-bold text-emerald-700">yy (Green)</div>
                    </div>
                  </div>
                  <div className="p-3 rounded-xl bg-slate-900 text-white font-mono text-center">
                    Observed Phenotypic Ratio:{" "}
                    <strong className="text-amber-300">
                      {mono.yy > 0 ? ((mono.YY + mono.Yy) / mono.yy).toFixed(2) : "—"} : 1
                    </strong>{" "}
                    (Expected 3 : 1)
                  </div>
                </div>
              ) : (
                <div className="space-y-2 pt-2 border-t border-slate-100 text-xs">
                  <div className="grid grid-cols-2 gap-2 text-center">
                    <div className="p-2 rounded-xl bg-rose-50 border border-rose-200">
                      <div className="font-black text-rose-900 text-base">{di.RY}</div>
                      <div className="text-[10.5px] font-bold">Red-Yellow (9)</div>
                    </div>
                    <div className="p-2 rounded-xl bg-amber-50 border border-amber-200">
                      <div className="font-black text-amber-900 text-base">{di.Ry}</div>
                      <div className="text-[10.5px] font-bold">Red-Green (3)</div>
                    </div>
                    <div className="p-2 rounded-xl bg-yellow-50 border border-yellow-200">
                      <div className="font-black text-yellow-900 text-base">{di.rY}</div>
                      <div className="text-[10.5px] font-bold">White-Yellow (3)</div>
                    </div>
                    <div className="p-2 rounded-xl bg-emerald-50 border border-emerald-200">
                      <div className="font-black text-emerald-900 text-base">{di.ry}</div>
                      <div className="text-[10.5px] font-bold">White-Green (1)</div>
                    </div>
                  </div>
                  <div className="p-3 rounded-xl bg-slate-900 text-white font-mono text-center text-[11px]">
                    Observed:{" "}
                    <strong className="text-amber-300">
                      {di.ry > 0
                        ? `${(di.RY / di.ry).toFixed(1)} : ${(di.Ry / di.ry).toFixed(1)} : ${(di.rY / di.ry).toFixed(1)} : 1`
                        : "Draw ≥16 pairs"}
                    </strong>{" "}
                    (Expected 9:3:3:1)
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );

  const renderObservationsSection = () => (
    <div className="rounded-3xl bg-white border border-slate-200 p-5 shadow-2xs space-y-3 text-xs">
      <h2 className="text-sm font-display font-extrabold text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
        <Sparkles className="w-4 h-4 text-emerald-600" />
        <span>Genetics Observation Summary</span>
      </h2>
      {config.kind === "pedigree_charts" ? (
        <ul className="space-y-1.5 list-disc pl-4 text-slate-700">
          {activePed.genotypes.map((g) => (
            <li key={g} className="font-mono font-semibold">{g}</li>
          ))}
        </ul>
      ) : config.kind === "monohybrid_segregation" ? (
        <p className="text-slate-700">
          Total F₂ draws = <strong>{totalMono}</strong> • YY = <strong>{mono.YY}</strong>, Yy ={" "}
          <strong>{mono.Yy}</strong>, yy = <strong>{mono.yy}</strong> (Yellow:Green ={" "}
          <strong>{mono.YY + mono.Yy}:{mono.yy}</strong>).
        </p>
      ) : (
        <p className="text-slate-700">
          Total F₂ dihybrid draws = <strong>{totalDi}</strong> • R_Y_ = <strong>{di.RY}</strong>, R_yy ={" "}
          <strong>{di.Ry}</strong>, rrY_ = <strong>{di.rY}</strong>, rryy = <strong>{di.ry}</strong>.
        </p>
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
        config.kind === "pedigree_charts"
          ? `Analyzed ${activePed.title} (${activePed.mode}).`
          : `Performed ${config.kind === "monohybrid_segregation" ? totalMono : totalDi} blind Mendelian bead draws.`
      }
    />
  );
};
