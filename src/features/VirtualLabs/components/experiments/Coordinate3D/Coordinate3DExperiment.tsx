import React, { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import {
  Plus,
  Trash2,
  RotateCcw,
  CheckCircle2,
  Target,
  Ruler,
  Box,
  TrendingUp,
  Layers,
} from "lucide-react";
import { sounds } from "../../../utils/soundEffects";
import { calculateDistance3D, getRegionInfo } from "./mathEvaluator";
import { GraphPlotterPanel } from "./GraphPlotterPanel";

interface Coordinate3DExperimentProps {
  onStepComplete?: () => void;
  onComplete?: () => void;
}

interface PlottedPoint {
  id: string;
  label: string;
  x: number;
  y: number;
  z: number;
  color: string;
}

const CHALLENGES_2D = [
  { x: -3, y: 2, z: 0, label: "(-3, 2)", hint: "Quadrant II (−X, +Y)" },
  { x: 4, y: -2, z: 0, label: "(4, -2)", hint: "Quadrant IV (+X, −Y)" },
  { x: -2, y: -4, z: 0, label: "(-2, -4)", hint: "Quadrant III (−X, −Y)" },
];

const CHALLENGES_3D = [
  { x: 2, y: 3, z: 4, label: "(2, 3, 4)", hint: "Octant I (+, +, +)" },
  { x: -2, y: 4, z: 3, label: "(-2, 4, 3)", hint: "Octant II (−, +, +)" },
  { x: 3, y: -2, z: -3, label: "(3, -2, -3)", hint: "Octant VIII (+, −, −)" },
];

function makeTextSprite(text: string, bg: string, fg = "#ffffff"): THREE.Sprite {
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d")!;
  const font = "bold 40px ui-monospace, SFMono-Regular, monospace";
  ctx.font = font;
  const textW = ctx.measureText(text).width;
  canvas.width = Math.max(96, Math.ceil(textW + 36));
  canvas.height = 68;

  ctx.font = font;
  ctx.fillStyle = bg;
  ctx.beginPath();
  ctx.roundRect(4, 4, canvas.width - 8, canvas.height - 8, 16);
  ctx.fill();

  ctx.fillStyle = fg;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(text, canvas.width / 2, canvas.height / 2 + 2);

  const tex = new THREE.CanvasTexture(canvas);
  tex.minFilter = THREE.LinearFilter;
  const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false });
  const sprite = new THREE.Sprite(mat);
  const scale = 0.011;
  sprite.scale.set(canvas.width * scale, canvas.height * scale, 1);
  return sprite;
}

export const Coordinate3DExperiment: React.FC<Coordinate3DExperimentProps> = ({
  onStepComplete,
  onComplete,
}) => {
  const [activeTab, setActiveTab] = useState<"coord" | "graph">("coord");
  const mountRef = useRef<HTMLDivElement>(null);
  const [cameraResetKey, setCameraResetKey] = useState<number>(0);

  const [is3D, setIs3D] = useState<boolean>(true);
  const [showProjections, setShowProjections] = useState<boolean>(true);
  const [xVal, setXVal] = useState<number>(2);
  const [yVal, setYVal] = useState<number>(3);
  const [zVal, setZVal] = useState<number>(4);

  const [points, setPoints] = useState<PlottedPoint[]>([
    { id: "p1", label: "A", x: 2, y: 3, z: 0, color: "#ea580c" },
    { id: "p2", label: "B", x: -2, y: 4, z: 3, color: "#0284c7" },
  ]);
  const [distAId, setDistAId] = useState<string>("p1");
  const [distBId, setDistBId] = useState<string>("p2");

  const [challengeIdx2D, setChallengeIdx2D] = useState<number>(0);
  const [challengeIdx3D, setChallengeIdx3D] = useState<number>(0);
  const [challengeSolved, setChallengeSolved] = useState<boolean>(false);

  const activeZ = is3D ? zVal : 0;
  const regionInfo = getRegionInfo(xVal, yVal, activeZ, is3D);
  const currentChallenge = is3D
    ? CHALLENGES_3D[challengeIdx3D % CHALLENGES_3D.length]
    : CHALLENGES_2D[challengeIdx2D % CHALLENGES_2D.length];

  const pointA = points.find((p) => p.id === distAId) ?? points[0] ?? null;
  const pointB = points.find((p) => p.id === distBId) ?? points[1] ?? null;
  const distanceAB =
    pointA && pointB && pointA.id !== pointB.id
      ? calculateDistance3D(
          { x: pointA.x, y: pointA.y, z: is3D ? pointA.z : 0 },
          { x: pointB.x, y: pointB.y, z: is3D ? pointB.z : 0 }
        )
      : null;

  const clampCoord = (n: number) => Math.max(-5, Math.min(5, Number.isFinite(n) ? n : 0));

  const handlePlotPoint = () => {
    const colors = ["#ea580c", "#0284c7", "#16a34a", "#7c3aed", "#e11d48"];
    const nextLetter = String.fromCharCode(65 + (points.length % 26));
    const next: PlottedPoint = {
      id: `pt-${Date.now()}`,
      label: nextLetter,
      x: xVal,
      y: yVal,
      z: activeZ,
      color: colors[points.length % colors.length],
    };
    setPoints((prev) => [...prev, next]);
    sounds.playPop?.();
    onStepComplete?.();
    if (
      xVal === currentChallenge.x &&
      yVal === currentChallenge.y &&
      (!is3D || activeZ === currentChallenge.z)
    ) {
      setChallengeSolved(true);
      sounds.playSuccess?.();
      onComplete?.();
    }
  };

  useEffect(() => {
    if (activeTab !== "coord") return;
    const container = mountRef.current;
    if (!container) return;

    const getSize = () => ({
      w: container.clientWidth || 600,
      h: container.clientHeight || 420,
    });
    const { w, h } = getSize();

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0xfdfbf7);

    const camera = new THREE.PerspectiveCamera(42, w / h, 0.1, 100);
    camera.position.set(is3D ? 9.5 : 0, is3D ? 7.8 : 0, is3D ? 11.5 : 13.8);

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(w, h);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    container.innerHTML = "";
    container.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.07;

    scene.add(new THREE.HemisphereLight(0xffffff, 0xcbd5e1, 1.15));
    const key = new THREE.DirectionalLight(0xffffff, 1.05);
    key.position.set(6, 10, 8);
    scene.add(key);

    // Coordinate Grids
    const xyGrid = new THREE.GridHelper(10, 10, 0x94a3b8, 0xe2e8f0);
    xyGrid.rotation.x = Math.PI / 2;
    scene.add(xyGrid);
    if (is3D) {
      const xzGrid = new THREE.GridHelper(10, 10, 0xcbd5e1, 0xf1f5f9);
      scene.add(xzGrid);
    }

    // Colored X (Red), Y (Green), Z (Blue) Axes (-5 to +5)
    const addAxis = (from: THREE.Vector3, to: THREE.Vector3, hex: number) => {
      const dir = to.clone().sub(from);
      const len = dir.length();
      const rod = new THREE.Mesh(
        new THREE.CylinderGeometry(0.035, 0.035, len, 10),
        new THREE.MeshBasicMaterial({ color: hex })
      );
      rod.position.copy(from).add(to).multiplyScalar(0.5);
      rod.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
      scene.add(rod);
    };
    addAxis(new THREE.Vector3(-5.2, 0, 0), new THREE.Vector3(5.2, 0, 0), 0xdc2626);
    addAxis(new THREE.Vector3(0, -5.2, 0), new THREE.Vector3(0, 5.2, 0), 0x16a34a);
    if (is3D) {
      addAxis(new THREE.Vector3(0, 0, -5.2), new THREE.Vector3(0, 0, 5.2), 0x2563eb);
    }

    // Positive & Negative Axis Labels
    const addAxisLabel = (text: string, pos: [number, number, number], bg: string) => {
      const sp = makeTextSprite(text, bg);
      sp.position.set(pos[0], pos[1], pos[2]);
      scene.add(sp);
    };
    addAxisLabel("+X", [5.75, 0, 0], "#dc2626");
    addAxisLabel("−X", [-5.75, 0, 0], "#991b1b");
    addAxisLabel("+Y", [0, 5.75, 0], "#16a34a");
    addAxisLabel("−Y", [0, -5.75, 0], "#166534");
    if (is3D) {
      addAxisLabel("+Z", [0, 0, 5.75], "#2563eb");
      addAxisLabel("−Z", [0, 0, -5.75], "#1e40af");
    }

    // Origin Marker
    scene.add(
      new THREE.Mesh(
        new THREE.SphereGeometry(0.13, 16, 16),
        new THREE.MeshStandardMaterial({ color: 0x0f172a })
      )
    );

    // Helper for dashed projection line
    const addDashedLine = (a: THREE.Vector3, b: THREE.Vector3, colorHex: number) => {
      const geo = new THREE.BufferGeometry().setFromPoints([a, b]);
      const mat = new THREE.LineDashedMaterial({
        color: colorHex,
        dashSize: 0.16,
        gapSize: 0.1,
        transparent: true,
        opacity: 0.7,
      });
      const line = new THREE.Line(geo, mat);
      line.computeLineDistances();
      scene.add(line);
    };

    // Live Preview Cursor Point + Perpendicular Projections onto XY, YZ, XZ planes
    const curPos = new THREE.Vector3(xVal, yVal, activeZ);
    const previewMesh = new THREE.Mesh(
      new THREE.SphereGeometry(0.22, 20, 20),
      new THREE.MeshStandardMaterial({
        color: 0xf59e0b,
        emissive: 0xd97706,
        emissiveIntensity: 0.35,
      })
    );
    previewMesh.position.copy(curPos);
    scene.add(previewMesh);

    const cursorLabel = makeTextSprite(
      `(${xVal}, ${yVal}${is3D ? `, ${activeZ}` : ""})`,
      "rgba(245, 158, 11, 0.95)",
      "#0f172a"
    );
    cursorLabel.position.set(xVal, yVal + 0.55, activeZ);
    scene.add(cursorLabel);

    if (showProjections) {
      if (is3D) {
        // Projection onto XZ plane (y = 0)
        const footXZ = new THREE.Vector3(xVal, 0, activeZ);
        addDashedLine(curPos, footXZ, 0x16a34a);
        // Projection onto XY plane (z = 0)
        const footXY = new THREE.Vector3(xVal, yVal, 0);
        addDashedLine(curPos, footXY, 0x2563eb);
        // Projection onto YZ plane (x = 0)
        const footYZ = new THREE.Vector3(0, yVal, activeZ);
        addDashedLine(curPos, footYZ, 0xdc2626);

        // Small projection foot markers
        const footGeo = new THREE.SphereGeometry(0.08, 12, 12);
        [
          { p: footXZ, c: 0x16a34a },
          { p: footXY, c: 0x2563eb },
          { p: footYZ, c: 0xdc2626 },
        ].forEach(({ p, c }) => {
          const fm = new THREE.Mesh(footGeo, new THREE.MeshBasicMaterial({ color: c }));
          fm.position.copy(p);
          scene.add(fm);
        });
      } else {
        // 2D perpendicular projections to X-axis and Y-axis
        addDashedLine(curPos, new THREE.Vector3(xVal, 0, 0), 0x16a34a);
        addDashedLine(curPos, new THREE.Vector3(0, yVal, 0), 0xdc2626);
      }
    }

    // Plotted Points + Coordinate Labels beside each point
    points.forEach((pt) => {
      const pz = is3D ? pt.z : 0;
      const sphere = new THREE.Mesh(
        new THREE.SphereGeometry(0.19, 18, 18),
        new THREE.MeshStandardMaterial({ color: pt.color, roughness: 0.3 })
      );
      sphere.position.set(pt.x, pt.y, pz);
      scene.add(sphere);

      const sp = makeTextSprite(
        `${pt.label}(${pt.x},${pt.y}${is3D ? `,${pz}` : ""})`,
        pt.color
      );
      sp.position.set(pt.x + 0.45, pt.y + 0.42, pz);
      scene.add(sp);
    });

    // 3D Distance Line between Selected Point A and Point B
    if (pointA && pointB && pointA.id !== pointB.id) {
      const pA = new THREE.Vector3(pointA.x, pointA.y, is3D ? pointA.z : 0);
      const pB = new THREE.Vector3(pointB.x, pointB.y, is3D ? pointB.z : 0);
      const dir = pB.clone().sub(pA);
      const len = dir.length();
      if (len > 0.001) {
        const seg = new THREE.Mesh(
          new THREE.CylinderGeometry(0.04, 0.04, len, 10),
          new THREE.MeshBasicMaterial({ color: 0x7c3aed })
        );
        seg.position.copy(pA).add(pB).multiplyScalar(0.5);
        seg.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
        scene.add(seg);
      }
    }

    const ro = new ResizeObserver(() => {
      const { w: nw, h: nh } = getSize();
      camera.aspect = nw / nh;
      camera.updateProjectionMatrix();
      renderer.setSize(nw, nh);
    });
    ro.observe(container);

    let raf = 0;
    const animate = () => {
      raf = requestAnimationFrame(animate);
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
  }, [activeTab, is3D, xVal, yVal, activeZ, points, showProjections, pointA, pointB, cameraResetKey]);

  return (
    <div className="w-full h-full flex flex-col bg-[#fdfbf7] text-slate-900 overflow-hidden select-none">
      {/* TOP MODE SWITCHER: 3D Coordinate Geometry vs. 2D Graph Plotter */}
      <div className="shrink-0 px-4 py-2 bg-white border-b border-amber-200/80 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 bg-amber-50 p-1 rounded-xl border border-amber-200">
          <button
            onClick={() => setActiveTab("coord")}
            className={`px-3 py-1.5 rounded-lg text-xs font-black flex items-center gap-1.5 cursor-pointer transition-all ${
              activeTab === "coord"
                ? "bg-amber-500 text-slate-950 shadow-xs"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            <Box className="w-3.5 h-3.5" /> 3D Coordinate Geometry
          </button>
          <button
            onClick={() => setActiveTab("graph")}
            className={`px-3 py-1.5 rounded-lg text-xs font-black flex items-center gap-1.5 cursor-pointer transition-all ${
              activeTab === "graph"
                ? "bg-amber-500 text-slate-950 shadow-xs"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            <TrendingUp className="w-3.5 h-3.5" /> 2D Graph Plotter
          </button>
        </div>

        {activeTab === "coord" && (
          <div className="flex items-center gap-1.5">
            <button
              onClick={() => setShowProjections((v) => !v)}
              className={`px-2.5 py-1.5 rounded-lg text-[11px] font-extrabold flex items-center gap-1 border cursor-pointer ${
                showProjections
                  ? "bg-sky-50 border-sky-300 text-sky-900"
                  : "bg-slate-50 border-slate-200 text-slate-600"
              }`}
            >
              <Layers className="w-3.5 h-3.5" /> Projections {showProjections ? "ON" : "OFF"}
            </button>
            <button
              onClick={() => setCameraResetKey((k) => k + 1)}
              className="px-2.5 py-1.5 rounded-lg text-[11px] font-extrabold bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center gap-1 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Reset View
            </button>
          </div>
        )}
      </div>

      {activeTab === "graph" ? (
        <GraphPlotterPanel onStepComplete={onStepComplete} onComplete={onComplete} />
      ) : (
        <div className="flex-1 min-h-0 flex flex-col lg:flex-row overflow-y-auto lg:overflow-hidden">
          {/* LEFT: 3D Cartesian Coordinate Scene */}
          <div className="flex-1 min-h-[300px] sm:min-h-[360px] lg:min-h-0 flex flex-col bg-[#fdfbf7] overflow-hidden">
            <div className="flex-1 min-h-[260px] relative">
              <div
                key={`coord-${activeTab}`}
                ref={mountRef}
                className="w-full h-full cursor-grab active:cursor-grabbing"
              />
            </div>
            <div className="shrink-0 px-4 py-2 bg-white border-t border-amber-200/70 flex flex-wrap items-center justify-between gap-2 text-xs font-bold">
              <div className="flex items-center gap-3">
                <span className="text-red-600">● X-Axis</span>
                <span className="text-emerald-600">● Y-Axis</span>
                {is3D && <span className="text-blue-600">● Z-Axis</span>}
              </div>
              <div className="font-mono font-black text-slate-900">
                ({xVal}, {yVal}{is3D ? `, ${activeZ}` : ""}) · {regionInfo.name} {regionInfo.signs}
              </div>
            </div>
          </div>

          {/* RIGHT: Controls, Distance Calculator, Plotted Points & Challenge */}
          <aside className="w-full lg:w-80 shrink-0 bg-white border-t lg:border-t-0 lg:border-l border-amber-200/70 p-4 overflow-y-auto space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-sm font-black">Coordinate Plotter</h3>
              <div className="flex bg-slate-100 p-0.5 rounded-xl text-[11px] font-extrabold">
                <button
                  onClick={() => {
                    setIs3D(false);
                    setChallengeSolved(false);
                  }}
                  className={`px-2.5 py-1 rounded-lg cursor-pointer ${!is3D ? "bg-slate-900 text-white" : "text-slate-600"}`}
                >
                  2D (X,Y)
                </button>
                <button
                  onClick={() => {
                    setIs3D(true);
                    setChallengeSolved(false);
                  }}
                  className={`px-2.5 py-1 rounded-lg cursor-pointer ${is3D ? "bg-slate-900 text-white" : "text-slate-600"}`}
                >
                  3D (X,Y,Z)
                </button>
              </div>
            </div>

            {/* Direct Numeric Inputs + Sliders for X, Y, Z */}
            <div className="p-3 rounded-2xl bg-[#fdfbf7] border border-amber-200 space-y-2 text-xs">
              <label className="block space-y-1">
                <div className="flex justify-between items-center font-extrabold text-red-600">
                  <span>X Coordinate</span>
                  <input
                    type="number"
                    min={-5}
                    max={5}
                    step={0.5}
                    value={xVal}
                    onChange={(e) => setXVal(clampCoord(Number(e.target.value)))}
                    className="w-16 px-1.5 py-0.5 rounded-md border border-red-200 bg-white text-right font-mono text-slate-900"
                  />
                </div>
                <input type="range" min={-5} max={5} step={1} value={xVal} onChange={(e) => setXVal(Number(e.target.value))} className="w-full accent-red-600" />
              </label>

              <label className="block space-y-1">
                <div className="flex justify-between items-center font-extrabold text-emerald-600">
                  <span>Y Coordinate</span>
                  <input
                    type="number"
                    min={-5}
                    max={5}
                    step={0.5}
                    value={yVal}
                    onChange={(e) => setYVal(clampCoord(Number(e.target.value)))}
                    className="w-16 px-1.5 py-0.5 rounded-md border border-emerald-200 bg-white text-right font-mono text-slate-900"
                  />
                </div>
                <input type="range" min={-5} max={5} step={1} value={yVal} onChange={(e) => setYVal(Number(e.target.value))} className="w-full accent-emerald-600" />
              </label>

              {is3D && (
                <label className="block space-y-1">
                  <div className="flex justify-between items-center font-extrabold text-blue-600">
                    <span>Z Coordinate</span>
                    <input
                      type="number"
                      min={-5}
                      max={5}
                      step={0.5}
                      value={zVal}
                      onChange={(e) => setZVal(clampCoord(Number(e.target.value)))}
                      className="w-16 px-1.5 py-0.5 rounded-md border border-blue-200 bg-white text-right font-mono text-slate-900"
                    />
                  </div>
                  <input type="range" min={-5} max={5} step={1} value={zVal} onChange={(e) => setZVal(Number(e.target.value))} className="w-full accent-blue-600" />
                </label>
              )}

              <div className="text-[11px] text-slate-600 bg-white rounded-lg px-2 py-1 border border-amber-100">
                <strong>{regionInfo.name}</strong> {regionInfo.signs}: {regionInfo.description}
              </div>

              <button
                onClick={handlePlotPoint}
                className="w-full py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 font-black text-xs flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Plus className="w-4 h-4" /> Plot Point ({xVal}, {yVal}{is3D ? `, ${activeZ}` : ""})
              </button>
            </div>

            {/* 3D / 2D Distance Formula Calculator */}
            {points.length >= 2 && pointA && pointB && (
              <div className="p-3 rounded-2xl bg-violet-50 border border-violet-200 space-y-1.5 text-xs">
                <div className="font-black text-violet-900 flex items-center gap-1.5">
                  <Ruler className="w-3.5 h-3.5 text-violet-600" /> Distance Between Points
                </div>
                <div className="flex items-center gap-1.5">
                  <select
                    value={pointA.id}
                    onChange={(e) => setDistAId(e.target.value)}
                    className="flex-1 px-2 py-1 rounded-lg bg-white border border-violet-200 text-[11px] font-mono font-bold"
                  >
                    {points.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.label}({p.x},{p.y}{is3D ? `,${p.z}` : ""})
                      </option>
                    ))}
                  </select>
                  <span className="text-[10px] font-black text-violet-700">to</span>
                  <select
                    value={pointB.id}
                    onChange={(e) => setDistBId(e.target.value)}
                    className="flex-1 px-2 py-1 rounded-lg bg-white border border-violet-200 text-[11px] font-mono font-bold"
                  >
                    {points.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.label}({p.x},{p.y}{is3D ? `,${p.z}` : ""})
                      </option>
                    ))}
                  </select>
                </div>
                {distanceAB !== null ? (
                  <div className="font-mono text-[11px] text-violet-900 bg-white rounded-lg px-2 py-1.5 border border-violet-100">
                    d = √(({pointB.x}−{pointA.x})² + ({pointB.y}−{pointA.y})²
                    {is3D ? ` + (${pointB.z}−${pointA.z})²` : ""}) ={" "}
                    <strong className="text-violet-700">{distanceAB.toFixed(2)}</strong>
                  </div>
                ) : (
                  <div className="text-[11px] text-violet-700">Select two different points.</div>
                )}
              </div>
            )}

            {/* Interactive Challenge (2D & 3D) */}
            <div className="p-3 rounded-2xl bg-sky-50 border border-sky-200 space-y-1.5 text-xs">
              <div className="flex items-center justify-between gap-2">
                <div className="font-black text-sky-900 flex items-center gap-1.5">
                  <Target className="w-3.5 h-3.5 text-sky-600" /> {is3D ? "3D" : "2D"} Coordinate Challenge
                </div>
                <button
                  onClick={() => {
                    setChallengeSolved(false);
                    if (is3D) setChallengeIdx3D((i) => i + 1);
                    else setChallengeIdx2D((i) => i + 1);
                  }}
                  className="text-[10px] font-extrabold text-sky-700 hover:text-sky-900 underline cursor-pointer"
                >
                  Next
                </button>
              </div>
              <p className="text-[11px] text-sky-800">
                Plot the {is3D ? "3D" : "2D"} point <strong>{currentChallenge.label}</strong> ({currentChallenge.hint}) to complete the challenge!
              </p>
              {challengeSolved && (
                <div className="text-emerald-700 font-black flex items-center gap-1 pt-0.5">
                  <CheckCircle2 className="w-4 h-4" /> Challenge Completed!
                </div>
              )}
            </div>

            {/* Plotted Points List */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-black uppercase text-slate-500">Plotted Points ({points.length})</span>
                <button
                  onClick={() => setPoints([])}
                  className="text-[10px] font-bold text-slate-500 hover:text-rose-600 flex items-center gap-0.5 cursor-pointer"
                >
                  <RotateCcw className="w-3 h-3" /> Clear
                </button>
              </div>
              <div className="space-y-1 max-h-32 overflow-y-auto">
                {points.map((pt) => (
                  <div key={pt.id} className="px-2.5 py-1.5 rounded-lg bg-slate-50 border border-slate-200 flex items-center justify-between text-xs font-mono font-bold">
                    <span className="flex items-center gap-1.5">
                      <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: pt.color }} />
                      {pt.label}({pt.x}, {pt.y}{is3D ? `, ${pt.z}` : ""})
                    </span>
                    <button
                      onClick={() => setPoints((prev) => prev.filter((p) => p.id !== pt.id))}
                      className="text-slate-400 hover:text-rose-600 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
};
