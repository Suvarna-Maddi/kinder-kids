import React, { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { Play, Pause, RotateCcw, Table2, CheckCircle2, Sparkles } from "lucide-react";
import { sounds } from "../../../utils/soundEffects";

interface PolyhedraExperimentProps {
  onStepComplete?: () => void;
  onComplete?: () => void;
}

type PolyId = "cube" | "tetra" | "octa" | "dodeca" | "icosa";
type InspectMode = "faces" | "edges" | "vertices";

interface PolySpec {
  id: PolyId;
  name: string;
  altName: string;
  faces: number;
  edges: number;
  vertices: number;
  faceShape: string;
  colorHex: number;
  accent: string;
  property: string;
}

const POLYHEDRA: PolySpec[] = [
  {
    id: "cube",
    name: "Cube",
    altName: "Hexahedron",
    faces: 6,
    edges: 12,
    vertices: 8,
    faceShape: "Square (4 sides)",
    colorHex: 0x38bdf8,
    accent: "#0284c7",
    property: "6 congruent square faces meeting at 90° right angles; 3 edges meet at every vertex.",
  },
  {
    id: "tetra",
    name: "Tetrahedron",
    altName: "Triangular Pyramid",
    faces: 4,
    edges: 6,
    vertices: 4,
    faceShape: "Equilateral Triangle",
    colorHex: 0x14b8a6,
    accent: "#0d9488",
    property: "Simplest 3D Platonic solid — 4 triangular faces; every vertex connects directly to every other vertex.",
  },
  {
    id: "octa",
    name: "Octahedron",
    altName: "8-Faced Solid",
    faces: 8,
    edges: 12,
    vertices: 6,
    faceShape: "Equilateral Triangle",
    colorHex: 0x06b6d4,
    accent: "#0891b2",
    property: "Looks like two square pyramids joined at their bases; 4 triangular faces meet at each vertex.",
  },
  {
    id: "dodeca",
    name: "Dodecahedron",
    altName: "12-Faced Solid",
    faces: 12,
    edges: 30,
    vertices: 20,
    faceShape: "Regular Pentagon",
    colorHex: 0x6366f1,
    accent: "#4f46e5",
    property: "12 regular pentagonal faces; 3 pentagons meet cleanly at each of its 20 vertices.",
  },
  {
    id: "icosa",
    name: "Icosahedron",
    altName: "20-Faced Solid",
    faces: 20,
    edges: 30,
    vertices: 12,
    faceShape: "Equilateral Triangle",
    colorHex: 0x8b5cf6,
    accent: "#7c3aed",
    property: "20 equilateral triangular faces; 5 triangles meet at every vertex — the most faces of all Platonic solids.",
  },
];

function createPolyGeometry(id: PolyId): THREE.BufferGeometry {
  if (id === "cube") return new THREE.BoxGeometry(2.05, 2.05, 2.05);
  if (id === "tetra") return new THREE.TetrahedronGeometry(1.75);
  if (id === "octa") return new THREE.OctahedronGeometry(1.65);
  if (id === "dodeca") return new THREE.DodecahedronGeometry(1.58);
  return new THREE.IcosahedronGeometry(1.62);
}

/** Deduplicates vertices from a BufferGeometry */
function extractUniqueVertices(geo: THREE.BufferGeometry): THREE.Vector3[] {
  const pos = geo.attributes.position;
  const seen = new Set<string>();
  const out: THREE.Vector3[] = [];
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const key = `${Math.round(x * 100)},${Math.round(y * 100)},${Math.round(z * 100)}`;
    if (!seen.has(key)) {
      seen.add(key);
      out.push(new THREE.Vector3(x, y, z));
    }
  }
  return out;
}

export const PolyhedraExperiment: React.FC<PolyhedraExperimentProps> = ({
  onStepComplete,
  onComplete,
}) => {
  const mountRef = useRef<HTMLDivElement>(null);

  const [polyId, setPolyId] = useState<PolyId>("cube");
  const [inspectMode, setInspectMode] = useState<InspectMode>("faces");
  const [autoRotate, setAutoRotate] = useState<boolean>(true);
  const [showCompare, setShowCompare] = useState<boolean>(false);

  // Interactive Selection State
  const [selectedLabel, setSelectedLabel] = useState<string>("Click any face, edge, or vertex on the 3D solid!");
  const [eulerInput, setEulerInput] = useState<string>("");
  const [eulerFeedback, setEulerFeedback] = useState<"idle" | "correct" | "wrong">("idle");

  const activePoly = POLYHEDRA.find((p) => p.id === polyId) || POLYHEDRA[0];
  const stateRef = useRef({ inspectMode, autoRotate });
  stateRef.current = { inspectMode, autoRotate };

  useEffect(() => {
    if (showCompare) return;
    const container = mountRef.current;
    if (!container) return;

    const getSize = () => ({
      w: container.clientWidth || 600,
      h: container.clientHeight || 420,
    });
    const { w, h } = getSize();

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0xf8fafc);

    const camera = new THREE.PerspectiveCamera(40, w / h, 0.1, 60);
    const aspectBoost = camera.aspect < 1.4 ? 1.4 / Math.max(0.7, camera.aspect) : 1.0;
    camera.position.set(3.4 * aspectBoost, 2.7 * Math.min(1.25, aspectBoost), 4.4 * aspectBoost);

    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
    renderer.setSize(w, h);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    container.innerHTML = "";
    container.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.07;
    controls.minDistance = 2.8;
    controls.maxDistance = 10;

    scene.add(new THREE.HemisphereLight(0xffffff, 0xcbd5e1, 1.05));
    const key = new THREE.DirectionalLight(0xffffff, 1.35);
    key.position.set(5, 7, 6);
    scene.add(key);
    const fill = new THREE.DirectionalLight(0xe0f2fe, 0.55);
    fill.position.set(-5, -3, 4);
    scene.add(fill);

    const root = new THREE.Group();
    scene.add(root);

    // 1. SOLID POLYHEDRON FACES
    const baseGeo = createPolyGeometry(polyId);
    const faceMat = new THREE.MeshPhysicalMaterial({
      color: activePoly.colorHex,
      roughness: 0.28,
      metalness: 0.06,
      clearcoat: 0.35,
      transparent: true,
      opacity: 0.88,
      polygonOffset: true,
      polygonOffsetFactor: 1,
      polygonOffsetUnits: 1,
    });
    const solidMesh = new THREE.Mesh(baseGeo, faceMat);
    solidMesh.userData.kind = "face";
    root.add(solidMesh);

    // 2. CLICKABLE 3D EDGE TUBES (Extracted from exact EdgesGeometry)
    const edgesGroup = new THREE.Group();
    root.add(edgesGroup);
    const edgesGeo = new THREE.EdgesGeometry(baseGeo, 1);
    const ePos = edgesGeo.attributes.position;
    const edgeMeshes: THREE.Mesh[] = [];
    const up = new THREE.Vector3(0, 1, 0);

    for (let i = 0; i < ePos.count; i += 2) {
      const a = new THREE.Vector3(ePos.getX(i), ePos.getY(i), ePos.getZ(i));
      const b = new THREE.Vector3(ePos.getX(i + 1), ePos.getY(i + 1), ePos.getZ(i + 1));
      const dir = b.clone().sub(a);
      const len = dir.length();
      const tube = new THREE.Mesh(
        new THREE.CylinderGeometry(0.032, 0.032, len, 10),
        new THREE.MeshStandardMaterial({ color: 0x1e3a8a, roughness: 0.35 })
      );
      tube.position.copy(a).add(b).multiplyScalar(0.5);
      tube.quaternion.setFromUnitVectors(up, dir.normalize());
      tube.userData.kind = "edge";
      tube.userData.index = i / 2 + 1;
      edgesGroup.add(tube);
      edgeMeshes.push(tube);
    }

    // 3. CLICKABLE 3D VERTEX MARKERS (Exact deduplicated vertices)
    const vertsGroup = new THREE.Group();
    root.add(vertsGroup);
    const uniqueVerts = extractUniqueVertices(baseGeo);
    const vertMeshes: THREE.Mesh[] = [];
    const vertGeo = new THREE.SphereGeometry(0.11, 20, 16);

    uniqueVerts.forEach((v, idx) => {
      const vm = new THREE.Mesh(
        vertGeo,
        new THREE.MeshStandardMaterial({
          color: 0xfacc15,
          emissive: 0xca8a04,
          emissiveIntensity: 0.25,
          roughness: 0.25,
        })
      );
      vm.position.copy(v);
      vm.userData.kind = "vertex";
      vm.userData.index = idx + 1;
      vertsGroup.add(vm);
      vertMeshes.push(vm);
    });

    // Click Raycasting for Faces, Edges & Vertices
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let selectedEdge: THREE.Mesh | null = null;
    let selectedVert: THREE.Mesh | null = null;

    const handleClick = (e: MouseEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);

      const mode = stateRef.current.inspectMode;
      if (mode === "vertices") {
        const hits = raycaster.intersectObjects(vertMeshes, false);
        if (hits.length > 0) {
          if (selectedVert) (selectedVert.material as THREE.MeshStandardMaterial).color.setHex(0xfacc15);
          selectedVert = hits[0].object as THREE.Mesh;
          (selectedVert.material as THREE.MeshStandardMaterial).color.setHex(0x22c55e);
          setSelectedLabel(
            `Vertex #${selectedVert.userData.index} of ${activePoly.vertices} — Corner point where edges meet!`
          );
          sounds.playPop?.();
          onStepComplete?.();
        }
      } else if (mode === "edges") {
        const hits = raycaster.intersectObjects(edgeMeshes, false);
        if (hits.length > 0) {
          if (selectedEdge) (selectedEdge.material as THREE.MeshStandardMaterial).color.setHex(0x1e3a8a);
          selectedEdge = hits[0].object as THREE.Mesh;
          (selectedEdge.material as THREE.MeshStandardMaterial).color.setHex(0xf97316);
          setSelectedLabel(
            `Edge #${selectedEdge.userData.index} of ${activePoly.edges} — Line segment joining two vertices!`
          );
          sounds.playPop?.();
          onStepComplete?.();
        }
      } else {
        const hits = raycaster.intersectObject(solidMesh, false);
        if (hits.length > 0) {
          const triIdx = hits[0].faceIndex ?? 0;
          const faceNum = (triIdx % activePoly.faces) + 1;
          faceMat.color.setHex(0x22c55e);
          setTimeout(() => faceMat.color.setHex(activePoly.colorHex), 450);
          setSelectedLabel(
            `Face #${faceNum} of ${activePoly.faces} — Flat ${activePoly.faceShape} polygon!`
          );
          sounds.playPop?.();
          onStepComplete?.();
        }
      }
    };
    renderer.domElement.addEventListener("click", handleClick);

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
      const s = stateRef.current;

      if (s.autoRotate) {
        root.rotation.y += dt * 0.45;
        root.rotation.x += dt * 0.16;
      }

      // Visually emphasize the active exploration mode on the actual 3D solid!
      faceMat.opacity = s.inspectMode === "faces" ? 0.9 : 0.25;
      edgeMeshes.forEach((em) => {
        const isSel = em === selectedEdge;
        const m = em.material as THREE.MeshStandardMaterial;
        if (s.inspectMode === "edges") {
          m.color.setHex(isSel ? 0x22c55e : 0xf97316);
          m.emissive.setHex(isSel ? 0x16a34a : 0xea580c);
          m.emissiveIntensity = isSel ? 0.65 : 0.45;
          em.scale.set(isSel ? 2.1 : 1.55, 1, isSel ? 2.1 : 1.55);
        } else {
          m.color.setHex(0x1e3a8a);
          m.emissive.setHex(0x000000);
          m.emissiveIntensity = 0;
          em.scale.set(0.85, 1, 0.85);
        }
      });
      vertMeshes.forEach((vm) => {
        const isSel = vm === selectedVert;
        vm.visible = s.inspectMode === "vertices" || s.inspectMode === "edges";
        vm.scale.setScalar(s.inspectMode === "vertices" ? (isSel ? 1.55 : 1.2) : 0.72);
      });

      controls.update();
      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      renderer.domElement.removeEventListener("click", handleClick);
      controls.dispose();
      renderer.dispose();
      container.innerHTML = "";
    };
  }, [polyId, showCompare, activePoly.colorHex, activePoly.edges, activePoly.faceShape, activePoly.faces, activePoly.vertices, onStepComplete]);

  return (
    <div className="w-full h-full flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white overflow-hidden select-none">
      {/* MAIN BODY: Large Centered 3D Polyhedron + Live Mathematical Info Panel */}
      <div className="flex-1 min-h-0 flex flex-col lg:flex-row overflow-y-auto lg:overflow-hidden">
        {showCompare ? (
          <div key="compare-poly" className="flex-1 min-h-0 overflow-y-auto p-4">
            <div className="max-w-3xl mx-auto bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-sm">
              <div className="px-4 py-3 bg-slate-900 text-white flex items-center justify-between">
                <span className="text-xs font-black uppercase tracking-wider">
                  Compare All 5 Platonic Polyhedra (Click any row to load in 3D)
                </span>
                <button
                  onClick={() => setShowCompare(false)}
                  className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-bold cursor-pointer"
                >
                  ← Back to 3D
                </button>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-xs text-left">
                  <thead className="bg-slate-100 dark:bg-slate-800 font-extrabold">
                    <tr>
                      <th className="px-3.5 py-2.5">Shape</th>
                      <th className="px-3.5 py-2.5">Faces (F)</th>
                      <th className="px-3.5 py-2.5">Edges (E)</th>
                      <th className="px-3.5 py-2.5">Vertices (V)</th>
                      <th className="px-3.5 py-2.5">V − E + F</th>
                      <th className="px-3.5 py-2.5">Face Shape</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {POLYHEDRA.map((p) => (
                      <tr
                        key={p.id}
                        onClick={() => {
                          setPolyId(p.id);
                          setShowCompare(false);
                          sounds.playPop?.();
                        }}
                        className={`cursor-pointer transition ${
                          polyId === p.id
                            ? "bg-sky-50 dark:bg-sky-950/40 font-bold"
                            : "hover:bg-slate-50 dark:hover:bg-slate-800/50"
                        }`}
                      >
                        <td className="px-3.5 py-2.5 font-black">{p.name}</td>
                        <td className="px-3.5 py-2.5">{p.faces}</td>
                        <td className="px-3.5 py-2.5">{p.edges}</td>
                        <td className="px-3.5 py-2.5">{p.vertices}</td>
                        <td className="px-3.5 py-2.5 font-mono text-emerald-600 font-black">2 ✓</td>
                        <td className="px-3.5 py-2.5">{p.faceShape}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        ) : (
          <>
            {/* 3D VIEWER */}
            <div className="relative flex-1 min-h-[300px] sm:min-h-[360px] lg:min-h-0 overflow-hidden bg-slate-50">
              <div ref={mountRef} className="w-full h-full min-h-[300px] cursor-grab active:cursor-grabbing" />
              <div className="pointer-events-none absolute top-2.5 left-3 px-3 py-1 rounded-full bg-white/95 border border-slate-200 shadow-xs text-[11px] font-extrabold text-slate-800">
                {activePoly.name} ({activePoly.altName}) · Mode:{" "}
                <span className="text-sky-600 uppercase">{inspectMode}</span>
              </div>
              <div className="pointer-events-none absolute bottom-2.5 left-3 right-3 sm:right-auto px-3 py-1.5 rounded-xl bg-slate-900/90 text-white text-[11px] font-bold shadow-md">
                {selectedLabel}
              </div>
            </div>

            {/* RIGHT MATHEMATICAL INFORMATION PANEL */}
            <aside className="w-full lg:w-80 shrink-0 bg-white dark:bg-slate-900 border-t lg:border-t-0 lg:border-l border-slate-200 dark:border-slate-800 p-3.5 overflow-y-auto space-y-3">
              <div>
                <h3 className="text-base font-black leading-tight">{activePoly.name}</h3>
                <div className="text-[11px] font-semibold text-sky-600 dark:text-sky-400">
                  {activePoly.altName} · {activePoly.faceShape}
                </div>
              </div>

              {/* Live F, E, V Counters */}
              <div className="grid grid-cols-3 gap-2 text-center">
                <div className="p-2 rounded-xl bg-sky-50 dark:bg-sky-950/40 border border-sky-200 dark:border-sky-800">
                  <div className="text-[10px] font-bold text-slate-500">Faces (F)</div>
                  <div className="text-lg font-black text-sky-700 dark:text-sky-300">{activePoly.faces}</div>
                </div>
                <div className="p-2 rounded-xl bg-indigo-50 dark:bg-indigo-950/40 border border-indigo-200 dark:border-indigo-800">
                  <div className="text-[10px] font-bold text-slate-500">Edges (E)</div>
                  <div className="text-lg font-black text-indigo-700 dark:text-indigo-300">{activePoly.edges}</div>
                </div>
                <div className="p-2 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800">
                  <div className="text-[10px] font-bold text-slate-500">Vertices (V)</div>
                  <div className="text-lg font-black text-amber-700 dark:text-amber-300">{activePoly.vertices}</div>
                </div>
              </div>

              {/* Euler's Formula Box */}
              <div className="p-3 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 space-y-1">
                <div className="text-[10px] font-black uppercase tracking-wider text-emerald-700 dark:text-emerald-400 flex items-center gap-1">
                  <Sparkles className="w-3 h-3" /> Euler&apos;s Formula
                </div>
                <div className="text-sm font-mono font-black text-emerald-900 dark:text-emerald-200">
                  V − E + F = {activePoly.vertices} − {activePoly.edges} + {activePoly.faces} = 2 ✓
                </div>
              </div>

              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                {activePoly.property}
              </p>

              {/* Interactive Euler's Formula Quick Challenge */}
              <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 space-y-1.5">
                <div className="text-[10px] font-black uppercase text-slate-500">
                  Quick Check: What is V − E + F for any convex polyhedron?
                </div>
                <div className="flex items-center gap-1.5">
                  <input
                    type="number"
                    placeholder="?"
                    value={eulerInput}
                    onChange={(e) => {
                      setEulerInput(e.target.value);
                      setEulerFeedback("idle");
                    }}
                    className="w-16 px-2 py-1 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-xs font-mono font-bold"
                  />
                  <button
                    onClick={() => {
                      if (eulerInput.trim() === "2") {
                        setEulerFeedback("correct");
                        sounds.playSuccess?.();
                        onComplete?.();
                      } else {
                        setEulerFeedback("wrong");
                        sounds.playError?.();
                      }
                    }}
                    className="px-2.5 py-1 rounded-lg bg-sky-600 hover:bg-sky-700 text-white text-xs font-bold cursor-pointer"
                  >
                    Check
                  </button>
                  {eulerFeedback === "correct" && (
                    <span className="text-[11px] font-black text-emerald-600 flex items-center gap-0.5">
                      <CheckCircle2 className="w-3.5 h-3.5" /> Always 2!
                    </span>
                  )}
                  {eulerFeedback === "wrong" && (
                    <span className="text-[11px] font-bold text-rose-600">Try again!</span>
                  )}
                </div>
              </div>
            </aside>
          </>
        )}
      </div>

      {/* BOTTOM CONTROL PANEL */}
      <div className="relative z-10 shrink-0 px-3 py-2 bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2">
        {/* Shape Selector */}
        <div className="flex flex-wrap items-center gap-1">
          {POLYHEDRA.map((p) => (
            <button
              key={p.id}
              onClick={() => {
                setPolyId(p.id);
                setShowCompare(false);
                setSelectedLabel(`Loaded ${p.name} — click any ${inspectMode.slice(0, -1)} to inspect!`);
                sounds.playPop?.();
              }}
              className={`px-2.5 py-1 rounded-xl text-xs font-extrabold transition cursor-pointer ${
                polyId === p.id && !showCompare
                  ? "bg-slate-900 dark:bg-sky-600 text-white"
                  : "bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200"
              }`}
            >
              {p.name}
            </button>
          ))}
        </div>

        {/* Exploration Modes + Playback + Compare */}
        <div className="flex flex-wrap items-center gap-1.5">
          <div className="flex items-center gap-1 bg-slate-100 dark:bg-slate-800 p-0.5 rounded-xl">
            {(["faces", "edges", "vertices"] as const).map((m) => (
              <button
                key={m}
                onClick={() => {
                  setInspectMode(m);
                  setShowCompare(false);
                  sounds.playClick?.();
                }}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-extrabold capitalize transition cursor-pointer ${
                  inspectMode === m
                    ? "bg-sky-600 text-white"
                    : "text-slate-600 dark:text-slate-300 hover:text-slate-900"
                }`}
              >
                {m}
              </button>
            ))}
          </div>

          <button
            onClick={() => setShowCompare((c) => !c)}
            className={`px-2.5 py-1.5 rounded-xl text-xs font-bold border flex items-center gap-1 cursor-pointer ${
              showCompare
                ? "bg-indigo-600 text-white border-indigo-600"
                : "bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700"
            }`}
          >
            <Table2 className="w-3.5 h-3.5" /> Compare
          </button>

          <button
            onClick={() => setAutoRotate((r) => !r)}
            className="px-2.5 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-xs font-bold flex items-center gap-1 cursor-pointer"
          >
            {autoRotate ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            {autoRotate ? "Pause" : "Rotate"}
          </button>

          <button
            onClick={() => {
              setPolyId("cube");
              setInspectMode("faces");
              setAutoRotate(true);
              setShowCompare(false);
            }}
            className="p-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 cursor-pointer"
            title="Reset"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
};
