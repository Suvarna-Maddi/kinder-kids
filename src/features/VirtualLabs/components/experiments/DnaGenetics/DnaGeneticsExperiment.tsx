import React, { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { Dna, Play, Pause, RotateCcw, Sparkles, GitBranch, Layers, CheckCircle2 } from "lucide-react";
import { sounds } from "../../../utils/soundEffects";

interface DnaGeneticsExperimentProps {
  onStepComplete?: () => void;
  onComplete?: () => void;
}

type DnaMode = "helix" | "replication" | "chromosome" | "heredity";
type BaseCode = "A" | "T" | "G" | "C";

const COMPLEMENT: Record<BaseCode, BaseCode> = { A: "T", T: "A", G: "C", C: "G" };

const BASE_INFO: Record<
  BaseCode,
  { name: string; pair: BaseCode; bonds: number; hex: number; badge: string; desc: string }
> = {
  A: {
    name: "Adenine (A)",
    pair: "T",
    bonds: 2,
    hex: 0x22c55e,
    badge: "bg-emerald-100 text-emerald-900 border-emerald-300",
    desc: "Purine base that always pairs with Thymine (T) via 2 hydrogen bonds.",
  },
  T: {
    name: "Thymine (T)",
    pair: "A",
    bonds: 2,
    hex: 0xef4444,
    badge: "bg-rose-100 text-rose-900 border-rose-300",
    desc: "Pyrimidine base found in DNA that always pairs with Adenine (A) via 2 hydrogen bonds.",
  },
  G: {
    name: "Guanine (G)",
    pair: "C",
    bonds: 3,
    hex: 0x3b82f6,
    badge: "bg-blue-100 text-blue-900 border-blue-300",
    desc: "Purine base that always pairs with Cytosine (C) via 3 strong hydrogen bonds.",
  },
  C: {
    name: "Cytosine (C)",
    pair: "G",
    bonds: 3,
    hex: 0xf59e0b,
    badge: "bg-amber-100 text-amber-900 border-amber-300",
    desc: "Pyrimidine base that always pairs with Guanine (G) via 3 strong hydrogen bonds.",
  },
};

const SEQUENCES: { label: string; bases: BaseCode[] }[] = [
  { label: "Standard Gene", bases: ["A", "T", "G", "C", "A", "G", "T", "C", "G", "A", "T", "C", "C", "G", "A", "T"] },
  { label: "GC-Rich Segment", bases: ["G", "C", "G", "C", "A", "T", "G", "C", "C", "G", "G", "C", "T", "A", "G", "C"] },
  { label: "AT-Rich Promoter", bases: ["T", "A", "T", "A", "A", "A", "T", "A", "G", "C", "A", "T", "T", "A", "A", "T"] },
];

function makeDnaLabel(text: string, borderHex: string): THREE.Sprite {
  const c = document.createElement("canvas");
  c.width = 384;
  c.height = 64;
  const ctx = c.getContext("2d")!;
  ctx.fillStyle = "rgba(15, 23, 42, 0.9)";
  ctx.beginPath();
  ctx.roundRect(10, 8, 364, 48, 24);
  ctx.fill();
  ctx.strokeStyle = borderHex;
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = "#ffffff";
  ctx.font = "800 21px system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(text, 192, 33);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false }));
  sp.scale.set(2.8, 0.46, 1);
  return sp;
}

export const DnaGeneticsExperiment: React.FC<DnaGeneticsExperimentProps> = ({
  onStepComplete,
  onComplete,
}) => {
  const mountRef = useRef<HTMLDivElement>(null);
  const [mode, setMode] = useState<DnaMode>("helix");
  const [seqIdx, setSeqIdx] = useState<number>(0);
  const [selectedBase, setSelectedBase] = useState<BaseCode>("A");
  const [isPlaying, setIsPlaying] = useState<boolean>(true);
  const [repProgress, setRepProgress] = useState<number>(0); // 0 - 100%
  const [visitedModes, setVisitedModes] = useState<Set<DnaMode>>(new Set(["helix"]));
  const completedRef = useRef<boolean>(false);

  // Heredity Punnett Square State (Pea Flower Color: P = Purple dominant, p = White recessive)
  const [parent1, setParent1] = useState<"PP" | "Pp" | "pp">("Pp");
  const [parent2, setParent2] = useState<"PP" | "Pp" | "pp">("Pp");

  const sequence = SEQUENCES[seqIdx].bases;

  const switchMode = (m: DnaMode) => {
    setMode(m);
    if (m === "replication") setRepProgress(0);
    sounds.playPop?.();
    onStepComplete?.();
    setVisitedModes((prev) => {
      const next = new Set(prev);
      next.add(m);
      if (next.size >= 3 && !completedRef.current) {
        completedRef.current = true;
        sounds.playSuccess?.();
        onComplete?.();
      }
      return next;
    });
  };

  // Drive DNA Replication progress smoothly when in replication mode
  useEffect(() => {
    if (mode !== "replication" || !isPlaying) return;
    const id = window.setInterval(() => {
      setRepProgress((p) => (p >= 100 ? 100 : p + 2));
    }, 120);
    return () => window.clearInterval(id);
  }, [mode, isPlaying]);

  const stateRef = useRef({ mode, isPlaying, repProgress });
  useEffect(() => {
    stateRef.current = { mode, isPlaying, repProgress };
  }, [mode, isPlaying, repProgress]);

  useEffect(() => {
    if (mode === "heredity") return;
    const container = mountRef.current;
    if (!container) return;

    const getSize = () => ({
      w: container.clientWidth || 640,
      h: container.clientHeight || 420,
    });
    const { w, h } = getSize();

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x0b1120);

    const camera = new THREE.PerspectiveCamera(40, w / h, 0.1, 100);
    const aspectBoost = camera.aspect < 1.4 ? 1.4 / Math.max(0.7, camera.aspect) : 1.0;
    camera.position.set(0, 0.6, 10.2 * aspectBoost);

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(w, h);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    container.innerHTML = "";
    container.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.enablePan = false;
    controls.minDistance = 4.5;
    controls.maxDistance = 16;

    scene.add(new THREE.HemisphereLight(0xe0f2fe, 0x1e293b, 1.1));
    const keyLight = new THREE.DirectionalLight(0xffffff, 1.8);
    keyLight.position.set(6, 8, 8);
    scene.add(keyLight);
    const rimLight = new THREE.DirectionalLight(0x38bdf8, 0.9);
    rimLight.position.set(-6, -4, -6);
    scene.add(rimLight);

    const rootGroup = new THREE.Group();
    scene.add(rootGroup);

    if (mode === "helix" || mode === "replication") {
      const helixGroup = new THREE.Group();
      rootGroup.add(helixGroup);

      const count = sequence.length;
      const spacing = 0.42;
      const radius = 1.15;
      const twistPerStep = 0.52;
      const startY = -((count - 1) * spacing) / 2;

      const ptsA: THREE.Vector3[] = [];
      const ptsB: THREE.Vector3[] = [];
      const phosMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, metalness: 0.35, roughness: 0.25 });
      const bondMat = new THREE.MeshBasicMaterial({ color: 0xe2e8f0, transparent: true, opacity: 0.75 });

      const repFrac = mode === "replication" ? repProgress / 100 : 0;

      for (let i = 0; i < count; i++) {
        const y = startY + i * spacing;
        const ang = i * twistPerStep;
        // In replication mode, bottom strands unzip smoothly apart!
        const unzip = mode === "replication" ? Math.max(0, repFrac - i / count) * 2.2 : 0;

        const ax = Math.cos(ang) * radius - unzip;
        const az = Math.sin(ang) * radius;
        const bx = -Math.cos(ang) * radius + unzip;
        const bz = -Math.sin(ang) * radius;

        ptsA.push(new THREE.Vector3(ax, y, az));
        ptsB.push(new THREE.Vector3(bx, y, bz));

        // Phosphate spheres on both backbones
        const pA = new THREE.Mesh(new THREE.SphereGeometry(0.11, 14, 14), phosMat);
        pA.position.set(ax, y, az);
        helixGroup.add(pA);

        const pB = new THREE.Mesh(new THREE.SphereGeometry(0.11, 14, 14), phosMat);
        pB.position.set(bx, y, bz);
        helixGroup.add(pB);

        const baseA = sequence[i];
        const baseB = COMPLEMENT[baseA];

        const dir = new THREE.Vector3(bx - ax, 0, bz - az);
        const halfLen = Math.min(radius * 0.88, dir.length() * 0.46);
        const unitDir = dir.clone().normalize();

        // Left nucleotide half-rung
        const rungA = new THREE.Mesh(
          new THREE.CylinderGeometry(0.065, 0.065, halfLen, 12),
          new THREE.MeshStandardMaterial({ color: BASE_INFO[baseA].hex, roughness: 0.3, metalness: 0.15 })
        );
        rungA.position.set(ax, y, az).addScaledVector(unitDir, halfLen * 0.5);
        rungA.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), unitDir);
        helixGroup.add(rungA);

        // Right complementary nucleotide half-rung
        const rungB = new THREE.Mesh(
          new THREE.CylinderGeometry(0.065, 0.065, halfLen, 12),
          new THREE.MeshStandardMaterial({ color: BASE_INFO[baseB].hex, roughness: 0.3, metalness: 0.15 })
        );
        rungB.position.set(bx, y, bz).addScaledVector(unitDir, -halfLen * 0.5);
        rungB.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), unitDir);
        helixGroup.add(rungB);

        // Hydrogen bond connector when zipped
        if (unzip < 0.25) {
          const mid = new THREE.Mesh(new THREE.SphereGeometry(0.055, 10, 10), bondMat);
          mid.position.set((ax + bx) / 2, y, (az + bz) / 2);
          helixGroup.add(mid);
        }
      }

      // Smooth Sugar-Phosphate Backbone Ribbons
      const backboneMat = new THREE.MeshStandardMaterial({ color: 0x0284c7, metalness: 0.35, roughness: 0.28 });
      const curveA = new THREE.CatmullRomCurve3(ptsA);
      const curveB = new THREE.CatmullRomCurve3(ptsB);
      helixGroup.add(new THREE.Mesh(new THREE.TubeGeometry(curveA, 64, 0.075, 10, false), backboneMat));
      helixGroup.add(new THREE.Mesh(new THREE.TubeGeometry(curveB, 64, 0.075, 10, false), backboneMat));

      // Clear Floating 3D Educational Labels
      if (mode === "helix") {
        const lblBackbone = makeDnaLabel("SUGAR-PHOSPHATE BACKBONE", "#38bdf8");
        lblBackbone.position.set(2.45, 2.1, 0);
        helixGroup.add(lblBackbone);

        const lblAT = makeDnaLabel("A–T BASE PAIR (2 H-Bonds)", "#22c55e");
        lblAT.position.set(-2.55, 0.65, 0);
        helixGroup.add(lblAT);

        const lblGC = makeDnaLabel("G–C BASE PAIR (3 H-Bonds)", "#f59e0b");
        lblGC.position.set(2.55, -0.85, 0);
        helixGroup.add(lblGC);
      } else {
        const lblFork = makeDnaLabel("REPLICATION FORK (Unzipping)", "#38bdf8");
        lblFork.position.set(0, 2.7, 0);
        helixGroup.add(lblFork);

        const lblS1 = makeDnaLabel("TEMPLATE STRAND 1", "#22c55e");
        lblS1.position.set(-2.6, -1.8, 0);
        helixGroup.add(lblS1);

        const lblS2 = makeDnaLabel("TEMPLATE STRAND 2", "#f59e0b");
        lblS2.position.set(2.6, -1.8, 0);
        helixGroup.add(lblS2);
      }
    } else if (mode === "chromosome") {
      // Realistic 3D X Chromosome (Larger) & Y Chromosome (Smaller) inside Cell Nucleus
      const nucleus = new THREE.Mesh(
        new THREE.SphereGeometry(4.2, 36, 36),
        new THREE.MeshPhysicalMaterial({
          color: 0x38bdf8,
          transparent: true,
          opacity: 0.12,
          roughness: 0.2,
          side: THREE.DoubleSide,
        })
      );
      rootGroup.add(nucleus);

      const xChromMat = new THREE.MeshStandardMaterial({ color: 0x7c3aed, roughness: 0.38, metalness: 0.15 });
      const yChromMat = new THREE.MeshStandardMaterial({ color: 0x0ea5e9, roughness: 0.38, metalness: 0.15 });
      const bandMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, emissive: 0xd97706, emissiveIntensity: 0.35 });
      const centMat = new THREE.MeshStandardMaterial({ color: 0xec4899, roughness: 0.3 });

      // 1. LARGE X CHROMOSOME (Left side)
      const xGroup = new THREE.Group();
      xGroup.position.set(-1.35, 0, 0);
      [-1, 1].forEach((side) => {
        const curve = new THREE.CatmullRomCurve3([
          new THREE.Vector3(side * 0.95, 2.25, 0),
          new THREE.Vector3(side * 0.36, 0.85, 0.1),
          new THREE.Vector3(side * 0.16, 0, 0),
          new THREE.Vector3(side * 0.38, -0.85, -0.1),
          new THREE.Vector3(side * 1.0, -2.25, 0),
        ]);
        xGroup.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 32, 0.3, 14, false), xChromMat));

        const geneBand = new THREE.Mesh(new THREE.TorusGeometry(0.31, 0.055, 10, 22), bandMat);
        geneBand.position.set(side * 0.62, 1.35, 0.05);
        geneBand.rotation.x = Math.PI / 2;
        geneBand.rotation.y = side * 0.3;
        xGroup.add(geneBand);
      });
      xGroup.add(new THREE.Mesh(new THREE.SphereGeometry(0.38, 18, 18), centMat));
      rootGroup.add(xGroup);

      // 2. SMALLER Y CHROMOSOME (Right side — naturally ~1/3 the size of X with shorter upper arms)
      const yGroup = new THREE.Group();
      yGroup.position.set(1.55, -0.35, 0);
      [-1, 1].forEach((side) => {
        const curve = new THREE.CatmullRomCurve3([
          new THREE.Vector3(side * 0.55, 0.85, 0),
          new THREE.Vector3(side * 0.22, 0.32, 0.06),
          new THREE.Vector3(side * 0.12, 0, 0),
          new THREE.Vector3(side * 0.25, -0.6, -0.06),
          new THREE.Vector3(side * 0.52, -1.25, 0),
        ]);
        yGroup.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 24, 0.24, 14, false), yChromMat));
      });
      yGroup.add(new THREE.Mesh(new THREE.SphereGeometry(0.3, 18, 18), centMat));
      rootGroup.add(yGroup);

      // Clear Floating 3D Labels for Nucleus, X Chromosome, Y Chromosome & Gene Locus
      const lNuc = makeDnaLabel("CELL NUCLEUS (23 Pairs)", "#38bdf8");
      lNuc.position.set(0, 3.35, 0);
      rootGroup.add(lNuc);

      const lX = makeDnaLabel("X CHROMOSOME (Large)", "#a78bfa");
      lX.position.set(-1.55, -2.85, 0);
      rootGroup.add(lX);

      const lY = makeDnaLabel("Y CHROMOSOME (Small)", "#38bdf8");
      lY.position.set(1.65, -2.1, 0);
      rootGroup.add(lY);

      const lGene = makeDnaLabel("GENE LOCUS (Trait Code)", "#facc15");
      lGene.position.set(-2.35, 1.5, 0);
      rootGroup.add(lGene);
    }

    const ro = new ResizeObserver(() => {
      const { w: nw, h: nh } = getSize();
      camera.aspect = nw / nh;
      camera.updateProjectionMatrix();
      renderer.setSize(nw, nh);
    });
    ro.observe(container);

    let raf = 0;
    const clock = new THREE.Clock();
    const animate = () => {
      raf = requestAnimationFrame(animate);
      const dt = Math.min(clock.getDelta(), 0.05);
      if (stateRef.current.isPlaying) {
        rootGroup.rotation.y += dt * 0.45;
      }
      controls.update();
      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      controls.dispose();
      renderer.dispose();
      container.innerHTML = "";
    };
  }, [mode, sequence, repProgress]);

  // Punnett Square Calculation
  const alleles1 = [parent1[0], parent1[1]];
  const alleles2 = [parent2[0], parent2[1]];
  const grid = alleles1.map((a1) =>
    alleles2.map((a2) => (a1 === "P" || a2 === "P" ? (a1 === "P" && a2 === "P" ? "PP" : "Pp") : "pp"))
  );
  const flatGrid = grid.flat();
  const purpleCount = flatGrid.filter((g) => g.includes("P")).length;
  const whiteCount = 4 - purpleCount;

  const repStageText =
    repProgress < 25
      ? "1. Helicase unwinds the DNA double helix"
      : repProgress < 60
        ? "2. Hydrogen bonds break & template strands separate"
        : repProgress < 95
          ? "3. Free complementary nucleotides (A–T, G–C) pair up"
          : "4. Two identical DNA molecules formed!";

  return (
    <div className="w-full h-full flex flex-col bg-slate-950 text-slate-100 overflow-hidden select-none">
      {/* Top Mode Switcher */}
      <div className="shrink-0 px-3 py-2 bg-slate-900 border-b border-slate-800 flex flex-wrap items-center gap-1.5 text-xs">
        {(
          [
            { id: "helix", label: "1. 3D DNA Helix", icon: Dna },
            { id: "replication", label: "2. Replication", icon: GitBranch },
            { id: "chromosome", label: "3. Chromosome", icon: Layers },
            { id: "heredity", label: "4. Punnett Genetics", icon: Sparkles },
          ] as const
        ).map((m) => (
          <button
            key={m.id}
            onClick={() => switchMode(m.id)}
            className={`px-3 py-1.5 rounded-xl font-black flex items-center gap-1.5 cursor-pointer transition-all ${
              mode === m.id
                ? "bg-violet-600 text-white shadow-xs"
                : "bg-slate-800 text-slate-300 hover:bg-slate-700"
            }`}
          >
            <m.icon className="w-3.5 h-3.5" /> {m.label}
          </button>
        ))}
      </div>

      <div className="flex-1 min-h-0 flex flex-col lg:flex-row overflow-y-auto lg:overflow-hidden">
        {/* LEFT: 3D Molecular Viewport OR Interactive Punnett Square Lab */}
        {mode === "heredity" ? (
          <div className="flex-1 p-5 overflow-y-auto bg-[#fdfbf7] text-slate-900 flex flex-col items-center justify-center gap-5">
            <div className="text-center max-w-lg">
              <h3 className="text-lg font-black text-slate-900">Mendelian Flower Color Inheritance</h3>
              <p className="text-xs text-slate-600 mt-1">
                <strong>P</strong> (Purple) is dominant; <strong>p</strong> (White) is recessive. Select parent genotypes to predict offspring!
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-4">
              <div className="p-3 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-1.5 text-center">
                <div className="text-[11px] font-black text-slate-500 uppercase">Parent 1</div>
                <div className="flex gap-1">
                  {(["PP", "Pp", "pp"] as const).map((g) => (
                    <button
                      key={g}
                      onClick={() => setParent1(g)}
                      className={`px-3 py-1.5 rounded-xl font-mono font-black text-xs cursor-pointer ${
                        parent1 === g ? "bg-violet-600 text-white" : "bg-slate-100 text-slate-700"
                      }`}
                    >
                      {g}
                    </button>
                  ))}
                </div>
              </div>
              <span className="text-xl font-black text-slate-400">×</span>
              <div className="p-3 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-1.5 text-center">
                <div className="text-[11px] font-black text-slate-500 uppercase">Parent 2</div>
                <div className="flex gap-1">
                  {(["PP", "Pp", "pp"] as const).map((g) => (
                    <button
                      key={g}
                      onClick={() => setParent2(g)}
                      className={`px-3 py-1.5 rounded-xl font-mono font-black text-xs cursor-pointer ${
                        parent2 === g ? "bg-violet-600 text-white" : "bg-slate-100 text-slate-700"
                      }`}
                    >
                      {g}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* 2x2 Punnett Square */}
            <div className="grid grid-cols-3 gap-2 text-center font-mono">
              <div className="w-16 h-12 flex items-center justify-center text-xs font-black text-slate-400">P1 \ P2</div>
              <div className="w-24 h-12 rounded-xl bg-violet-100 text-violet-900 font-black flex items-center justify-center text-base">{alleles2[0]}</div>
              <div className="w-24 h-12 rounded-xl bg-violet-100 text-violet-900 font-black flex items-center justify-center text-base">{alleles2[1]}</div>

              {[0, 1].map((r) => (
                <React.Fragment key={r}>
                  <div className="w-16 h-20 rounded-xl bg-violet-100 text-violet-900 font-black flex items-center justify-center text-base">{alleles1[r]}</div>
                  {[0, 1].map((c) => {
                    const geno = grid[r][c];
                    const isPurple = geno.includes("P");
                    return (
                      <div
                        key={c}
                        className={`w-24 h-20 rounded-2xl border-2 flex flex-col items-center justify-center ${
                          isPurple
                            ? "bg-purple-100 border-purple-400 text-purple-950"
                            : "bg-white border-slate-300 text-slate-800"
                        }`}
                      >
                        <span className="text-lg font-black">{geno}</span>
                        <span className="text-[10px] font-sans font-bold">
                          {isPurple ? "🌸 Purple" : "🌼 White"}
                        </span>
                      </div>
                    );
                  })}
                </React.Fragment>
              ))}
            </div>

            <div className="flex flex-wrap justify-center gap-3 text-xs font-black">
              <span className="px-3 py-1.5 rounded-full bg-purple-100 text-purple-900 border border-purple-300">
                Purple Flowers: {(purpleCount / 4) * 100}% ({purpleCount}/4)
              </span>
              <span className="px-3 py-1.5 rounded-full bg-slate-100 text-slate-800 border border-slate-300">
                White Flowers: {(whiteCount / 4) * 100}% ({whiteCount}/4)
              </span>
            </div>
            <p className="text-[10px] text-slate-400 text-center max-w-md">
              * Simplified Mendelian pea-plant model for educational illustration (human traits typically involve multiple genes).
            </p>
          </div>
        ) : (
          <div className="flex-1 min-h-[300px] sm:min-h-[360px] lg:min-h-0 flex flex-col overflow-hidden">
            <div className="flex-1 min-h-[260px] relative">
              <div key={mode} ref={mountRef} className="w-full h-full cursor-grab active:cursor-grabbing" />
            </div>

            <div className="shrink-0 px-4 py-2.5 bg-slate-900 border-t border-slate-800 flex flex-wrap items-center justify-between gap-2 text-xs">
              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => setIsPlaying((p) => !p)}
                  className="px-3 py-1.5 rounded-xl bg-violet-600 hover:bg-violet-700 text-white font-black flex items-center gap-1 cursor-pointer"
                >
                  {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                  {isPlaying ? "Pause" : "Resume"}
                </button>
                <button
                  onClick={() => {
                    setRepProgress(0);
                    setIsPlaying(true);
                  }}
                  className="p-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 cursor-pointer"
                  title="Reset"
                >
                  <RotateCcw className="w-4 h-4" />
                </button>
              </div>
              <div className="font-mono text-[11px] font-bold flex flex-wrap items-center gap-2.5">
                {mode === "replication" ? (
                  <span className="text-sky-300">Replication: {repProgress}%</span>
                ) : mode === "chromosome" ? (
                  <span className="text-violet-300">DNA → Coiled Chromatin → X-Shaped Chromosome</span>
                ) : (
                  <>
                    <span className="text-emerald-400">● A (Adenine)</span>
                    <span className="text-rose-400">● T (Thymine)</span>
                    <span className="text-blue-400">● G (Guanine)</span>
                    <span className="text-amber-400">● C (Cytosine)</span>
                  </>
                )}
              </div>
            </div>
          </div>
        )}

        {/* RIGHT: Educational Dashboard & Controls */}
        <aside className="w-full lg:w-80 shrink-0 bg-slate-900 border-t lg:border-t-0 lg:border-l border-slate-800 p-4 overflow-y-auto space-y-3">
          <div>
            <h3 className="text-sm font-black text-white">DNA & Genetics Explorer</h3>
            <p className="text-[11px] text-slate-400">
              Explore {visitedModes.size}/4 modules: DNA Helix, Replication, Chromosome, and Punnett Heredity.
            </p>
          </div>

          {/* Nucleotide Base Selector */}
          <div className="p-3 rounded-2xl bg-slate-800/70 border border-slate-700 space-y-2 text-xs">
            <div className="text-[10px] font-black uppercase text-slate-400">Inspect Nucleotide Bases</div>
            <div className="grid grid-cols-4 gap-1">
              {(["A", "T", "G", "C"] as BaseCode[]).map((b) => (
                <button
                  key={b}
                  onClick={() => setSelectedBase(b)}
                  className={`py-1.5 rounded-xl font-mono font-black cursor-pointer border ${
                    selectedBase === b
                      ? "bg-white text-slate-950 border-white"
                      : "bg-slate-900 text-slate-300 border-slate-700"
                  }`}
                >
                  {b}
                </button>
              ))}
            </div>
            <div className="p-2 rounded-xl bg-slate-950/70 border border-slate-700 space-y-0.5">
              <div className="font-black text-sky-300">
                {BASE_INFO[selectedBase].name} ↔ {BASE_INFO[selectedBase].pair} ({BASE_INFO[selectedBase].bonds} H-bonds)
              </div>
              <p className="text-[11px] text-slate-300 leading-snug">{BASE_INFO[selectedBase].desc}</p>
            </div>
          </div>

          {mode === "helix" && (
            <div className="p-3 rounded-2xl bg-slate-800/70 border border-slate-700 space-y-1.5 text-xs">
              <div className="text-[10px] font-black uppercase text-slate-400">DNA Sequence Preset</div>
              {SEQUENCES.map((s, idx) => (
                <button
                  key={s.label}
                  onClick={() => setSeqIdx(idx)}
                  className={`w-full text-left px-2.5 py-1.5 rounded-xl font-bold text-[11px] cursor-pointer ${
                    seqIdx === idx ? "bg-violet-600 text-white" : "bg-slate-900 text-slate-300 hover:bg-slate-700"
                  }`}
                >
                  {s.label} ({s.bases.slice(0, 8).join("")}...)
                </button>
              ))}
            </div>
          )}

          {mode === "replication" && (
            <div className="p-3 rounded-2xl bg-sky-950/60 border border-sky-500/40 space-y-2 text-xs">
              <div className="font-black text-sky-300">DNA Replication Progress</div>
              <div className="w-full h-2 rounded-full bg-slate-800 overflow-hidden">
                <div className="h-full bg-sky-400 transition-all" style={{ width: `${repProgress}%` }} />
              </div>
              <p className="text-[11px] text-sky-100">{repStageText}</p>
            </div>
          )}

          {mode === "chromosome" && (
            <div className="p-3 rounded-2xl bg-violet-950/60 border border-violet-500/40 space-y-1 text-[11px] text-violet-100">
              <div className="font-black text-violet-300 text-xs">X &amp; Y Chromosomes in the Nucleus</div>
              <p>
                Humans have <strong>23 pairs of chromosomes</strong> (46 total). Shown here are the{" "}
                <strong className="text-violet-300">X Chromosome</strong> (larger, ~800–900 genes) and the{" "}
                <strong className="text-sky-300">Y Chromosome</strong> (smaller, ~50–60 genes). Glowing gold bands mark individual <strong>Genes</strong>!
              </p>
            </div>
          )}

          {visitedModes.size >= 3 && (
            <div className="p-2.5 rounded-xl bg-emerald-950/60 border border-emerald-500/40 text-emerald-300 text-xs font-black flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 shrink-0" /> Genetics Lab Exploration Complete!
            </div>
          )}
        </aside>
      </div>
    </div>
  );
};
