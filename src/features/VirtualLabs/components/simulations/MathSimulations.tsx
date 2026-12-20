import React, { useState, useEffect, useRef, Suspense } from "react";
import * as THREE from "three";
import { sounds } from "../../utils/soundEffects";
import { LanguageCode } from "../../types";
import { Shapes, PieChart, Scale, CheckCircle2, RotateCcw } from "lucide-react";

const PolyhedraExperiment = React.lazy(() =>
  import("../experiments/Polyhedra/PolyhedraExperiment").then((m) => ({
    default: m.PolyhedraExperiment,
  }))
);

const FractionsPieExperiment = React.lazy(() =>
  import("../experiments/FractionsPie/FractionsPieExperiment").then((m) => ({
    default: m.FractionsPieExperiment,
  }))
);

const AlgebraBalanceExperiment = React.lazy(() =>
  import("../experiments/AlgebraBalance/AlgebraBalanceExperiment").then((m) => ({
    default: m.AlgebraBalanceExperiment,
  }))
);

const Coordinate3DExperiment = React.lazy(() =>
  import("../experiments/Coordinate3D/Coordinate3DExperiment").then((m) => ({
    default: m.Coordinate3DExperiment,
  }))
);

const AnglesTrianglesExperiment = React.lazy(() =>
  import("../experiments/AnglesTriangles/AnglesTrianglesExperiment").then((m) => ({
    default: m.AnglesTrianglesExperiment,
  }))
);

const ProbabilityStatsExperiment = React.lazy(() =>
  import("../experiments/ProbabilityStats/ProbabilityStatsExperiment").then((m) => ({
    default: m.ProbabilityStatsExperiment,
  }))
);

interface SimProps {
  experimentId: string;
  lang: LanguageCode;
  onStepComplete?: () => void;
  onExperimentComplete?: () => void;
}

export const MathSimulations: React.FC<SimProps> = ({
  experimentId,
  lang,
  onStepComplete,
  onExperimentComplete,
}) => {
  if (experimentId === "math-3d-geometry") {
    return (
      <Suspense
        fallback={
          <div className="w-full h-full flex flex-col items-center justify-center gap-3 text-slate-500 bg-slate-50 font-bold p-8">
            <div className="w-9 h-9 border-4 border-sky-600 border-t-transparent rounded-full animate-spin" />
            <span className="text-xs font-black text-sky-900">Loading 3D Polyhedra Laboratory...</span>
          </div>
        }
      >
        <PolyhedraExperiment
          onComplete={onExperimentComplete}
          onStepComplete={onStepComplete}
        />
      </Suspense>
    );
  }
  if (experimentId === "math-fractions-pizza") {
    return (
      <Suspense
        fallback={
          <div className="w-full h-full flex flex-col items-center justify-center gap-3 text-slate-500 bg-[#fdfbf7] font-bold p-8">
            <div className="w-9 h-9 border-4 border-orange-500 border-t-transparent rounded-full animate-spin" />
            <span className="text-xs font-black text-slate-800">Loading 3D Visual Fractions Lab...</span>
          </div>
        }
      >
        <FractionsPieExperiment
          onComplete={onExperimentComplete}
          onStepComplete={onStepComplete}
        />
      </Suspense>
    );
  }
  if (experimentId === "math-balance-algebra") {
    return (
      <Suspense
        fallback={
          <div className="w-full h-full flex flex-col items-center justify-center gap-3 text-slate-500 bg-[#fdfbf7] font-bold p-8">
            <div className="w-9 h-9 border-4 border-amber-500 border-t-transparent rounded-full animate-spin" />
            <span className="text-xs font-black text-slate-800">Loading 3D Algebra Balance Scale...</span>
          </div>
        }
      >
        <AlgebraBalanceExperiment
          onComplete={onExperimentComplete}
          onStepComplete={onStepComplete}
        />
      </Suspense>
    );
  }
  if (experimentId === "math-coordinate-3d") {
    return (
      <Suspense
        fallback={
          <div className="w-full h-full flex flex-col items-center justify-center gap-3 text-slate-500 bg-[#fdfbf7] font-bold p-8">
            <div className="w-9 h-9 border-4 border-amber-500 border-t-transparent rounded-full animate-spin" />
            <span className="text-xs font-black text-slate-800">Loading 3D Coordinate Geometry Plotter...</span>
          </div>
        }
      >
        <Coordinate3DExperiment
          onComplete={onExperimentComplete}
          onStepComplete={onStepComplete}
        />
      </Suspense>
    );
  }
  if (experimentId === "math-angles-triangles") {
    return (
      <Suspense
        fallback={
          <div className="w-full h-full flex flex-col items-center justify-center gap-3 text-slate-500 bg-[#fdfbf7] font-bold p-8">
            <div className="w-9 h-9 border-4 border-orange-500 border-t-transparent rounded-full animate-spin" />
            <span className="text-xs font-black text-slate-800">Loading Geometry Explorer: Angles & Triangles...</span>
          </div>
        }
      >
        <AnglesTrianglesExperiment
          onComplete={onExperimentComplete}
          onStepComplete={onStepComplete}
        />
      </Suspense>
    );
  }
  if (experimentId === "math-probability-stats") {
    return (
      <Suspense
        fallback={
          <div className="w-full h-full flex flex-col items-center justify-center gap-3 text-slate-500 bg-[#fdfbf7] font-bold p-8">
            <div className="w-9 h-9 border-4 border-amber-600 border-t-transparent rounded-full animate-spin" />
            <span className="text-xs font-black text-slate-800">Loading Probability & Statistics Simulator...</span>
          </div>
        }
      >
        <ProbabilityStatsExperiment
          onComplete={onExperimentComplete}
          onStepComplete={onStepComplete}
        />
      </Suspense>
    );
  }
  return <div className="p-8 text-center text-slate-500 font-bold">3D Mathematics simulation initializing...</div>;
};

// ==========================================
// 1. 3D POLYHEDRA & GEOMETRY SIMULATION
// ==========================================
const Geometry3DSimulation: React.FC<{
  lang: LanguageCode;
  onComplete?: () => void;
  onStepComplete?: () => void;
}> = ({ lang, onComplete, onStepComplete }) => {
  const mountRef = useRef<HTMLDivElement>(null);
  const [activeShape, setActiveShape] = useState<"cube" | "tetra" | "octa" | "dodeca" | "icosa">("cube");

  const shapeMesh = useRef<THREE.Mesh | null>(null);

  const shapeData = {
    cube: { V: 8, E: 12, F: 6, name: "Cube (Hexahedron)" },
    tetra: { V: 4, E: 6, F: 4, name: "Regular Tetrahedron" },
    octa: { V: 6, E: 12, F: 8, name: "Regular Octahedron" },
    dodeca: { V: 20, E: 30, F: 12, name: "Regular Dodecahedron" },
    icosa: { V: 12, E: 30, F: 20, name: "Regular Icosahedron" },
  };

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth || 600;
    const height = container.clientHeight || 450;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 50);
    camera.position.set(0, 2.5, 6.5);
    camera.lookAt(0, 0, 0);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    container.appendChild(renderer.domElement);

    scene.add(new THREE.AmbientLight(0xfffbeb, 1.8));
    const dir = new THREE.DirectionalLight(0xffffff, 2.0);
    dir.position.set(4, 7, 5);
    scene.add(dir);

    // Initial Mesh (Cube)
    let geo: THREE.BufferGeometry = new THREE.BoxGeometry(2.0, 2.0, 2.0);
    if (activeShape === "tetra") geo = new THREE.TetrahedronGeometry(1.8);
    else if (activeShape === "octa") geo = new THREE.OctahedronGeometry(1.8);
    else if (activeShape === "dodeca") geo = new THREE.DodecahedronGeometry(1.8);
    else if (activeShape === "icosa") geo = new THREE.IcosahedronGeometry(1.8);

    const mat = new THREE.MeshStandardMaterial({
      color: 0x3b82f6,
      roughness: 0.2,
      metalness: 0.3,
    });
    const mesh = new THREE.Mesh(geo, mat);
    scene.add(mesh);
    shapeMesh.current = mesh;

    let animId: number;
    let clock = new THREE.Clock();

    const animate = () => {
      animId = requestAnimationFrame(animate);
      const t = clock.getElapsedTime();
      if (shapeMesh.current) {
        shapeMesh.current.rotation.x = t * 0.5;
        shapeMesh.current.rotation.y = t * 0.7;
      }
      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(animId);
      renderer.dispose();
      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [activeShape]);

  const selectSolid = (key: "cube" | "tetra" | "octa" | "dodeca" | "icosa") => {
    sounds.playPop();
    setActiveShape(key);
    if (onStepComplete) onStepComplete();
    sounds.playSuccess();
    if (onComplete) onComplete();
  };

  const current = shapeData[activeShape];

  return (
    <div className="relative w-full h-full flex flex-col justify-between overflow-hidden bg-gradient-to-b from-slate-50 to-white select-none">
      <div ref={mountRef} className="w-full flex-1 min-h-[320px]" />

      <div className="p-4 bg-white/95 backdrop-blur-md border-t border-slate-200/80 flex flex-wrap items-center justify-between gap-3 shrink-0">
        <div className="flex items-center gap-2">
          <span className="text-xs font-black text-slate-900">
            {current.name}: &nbsp;
            <span className="font-mono text-blue-600">
              V({current.V}) - E({current.E}) + F({current.F}) = 2 (Euler's Formula ✓)
            </span>
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          {(["cube", "tetra", "octa", "dodeca", "icosa"] as const).map((k) => (
            <button
              key={k}
              onClick={() => selectSolid(k)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold capitalize transition-all cursor-pointer ${
                activeShape === k
                  ? "bg-blue-600 text-white shadow-xs"
                  : "bg-slate-100 hover:bg-slate-200 text-slate-700"
              }`}
            >
              {k}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

// ==========================================
// 2. 3D VISUAL FRACTIONS PIZZA SIMULATION
// ==========================================
const FractionsPizza3DSimulation: React.FC<{
  lang: LanguageCode;
  onComplete?: () => void;
  onStepComplete?: () => void;
}> = ({ lang, onComplete, onStepComplete }) => {
  const mountRef = useRef<HTMLDivElement>(null);
  const [currentFraction, setCurrentFraction] = useState({ num: 1, den: 2, label: "1/2" });

  const pizzaGroup = useRef<THREE.Group | null>(null);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth || 600;
    const height = container.clientHeight || 450;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 50);
    camera.position.set(0, 3.8, 6.5);
    camera.lookAt(0, 0, 0);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    container.appendChild(renderer.domElement);

    scene.add(new THREE.AmbientLight(0xfffbeb, 1.8));
    const dir = new THREE.DirectionalLight(0xffffff, 2.0);
    dir.position.set(4, 7, 5);
    scene.add(dir);

    // 3D Wooden Board
    const board = new THREE.Mesh(
      new THREE.CylinderGeometry(2.5, 2.5, 0.15, 32),
      new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.6 })
    );
    board.position.set(0, 0, 0);
    scene.add(board);

    // 3D Pizza Slices Group
    const group = new THREE.Group();
    scene.add(group);
    pizzaGroup.current = group;

    // Render Denominator Slices
    const den = currentFraction.den;
    const num = currentFraction.num;
    const sliceAngle = (Math.PI * 2) / den;

    for (let i = 0; i < den; i++) {
      const isSelected = i < num;
      const angle = i * sliceAngle;

      const sliceGeo = new THREE.CylinderGeometry(2.0, 2.0, 0.2, 16, 1, false, angle, sliceAngle * 0.95);
      const sliceMat = new THREE.MeshStandardMaterial({
        color: isSelected ? 0xf59e0b : 0xe2e8f0,
        roughness: 0.3,
      });
      const slice = new THREE.Mesh(sliceGeo, sliceMat);
      // Explode selected slice upwards
      const offset = isSelected ? 0.3 : 0;
      slice.position.set(Math.cos(angle) * offset, 0.1 + (isSelected ? 0.25 : 0), Math.sin(angle) * offset);
      group.add(slice);
    }

    let animId: number;
    const animate = () => {
      animId = requestAnimationFrame(animate);
      if (pizzaGroup.current) {
        pizzaGroup.current.rotation.y += 0.005;
      }
      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(animId);
      renderer.dispose();
      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [currentFraction]);

  const selectFraction = (num: number, den: number, label: string) => {
    sounds.playPop();
    setCurrentFraction({ num, den, label });
    if (onStepComplete) onStepComplete();
    sounds.playSuccess();
    if (onComplete) onComplete();
  };

  return (
    <div className="relative w-full h-full flex flex-col justify-between overflow-hidden bg-gradient-to-b from-slate-50 to-white select-none">
      <div ref={mountRef} className="w-full flex-1 min-h-[320px]" />

      <div className="p-4 bg-white/95 backdrop-blur-md border-t border-slate-200/80 flex flex-wrap items-center justify-between gap-3 shrink-0">
        <span className="text-xs font-black text-slate-800">
          Visual Fraction: <span className="font-mono text-amber-600">{currentFraction.label}</span> &nbsp;
          ({Math.round((currentFraction.num / currentFraction.den) * 100)}%)
        </span>

        <div className="flex items-center gap-1.5">
          {[
            { num: 1, den: 2, label: "1/2 (Half)" },
            { num: 1, den: 4, label: "1/4 (Quarter)" },
            { num: 3, den: 4, label: "3/4 (Three Quarters)" },
            { num: 2, den: 3, label: "2/3 (Two Thirds)" },
          ].map((fr) => (
            <button
              key={fr.label}
              onClick={() => selectFraction(fr.num, fr.den, fr.label)}
              className="px-3 py-1.5 rounded-xl text-xs font-bold bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-200 transition-all cursor-pointer"
            >
              {fr.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

// ==========================================
// 3. 3D ALGEBRA BALANCE SCALE SIMULATION
// ==========================================
const BalanceAlgebra3DSimulation: React.FC<{
  lang: LanguageCode;
  onComplete?: () => void;
  onStepComplete?: () => void;
}> = ({ lang, onComplete, onStepComplete }) => {
  const mountRef = useRef<HTMLDivElement>(null);
  const [guessX, setGuessX] = useState(2);
  const [isBalanced, setIsBalanced] = useState(false);

  const beamRef = useRef<THREE.Mesh | null>(null);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth || 600;
    const height = container.clientHeight || 450;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 50);
    camera.position.set(0, 3.2, 7.5);
    camera.lookAt(0, 1.2, 0);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    container.appendChild(renderer.domElement);

    scene.add(new THREE.AmbientLight(0xfffbeb, 1.8));
    const dir = new THREE.DirectionalLight(0xffffff, 2.0);
    dir.position.set(4, 7, 5);
    scene.add(dir);

    // 3D Antique Balance Stand
    const stand = new THREE.Mesh(
      new THREE.CylinderGeometry(0.12, 0.3, 2.8, 16),
      new THREE.MeshStandardMaterial({ color: 0xd97706, metalness: 0.8, roughness: 0.2 })
    );
    stand.position.set(0, 1.4, 0);
    scene.add(stand);

    // 3D Tilting Balance Beam
    const beam = new THREE.Mesh(
      new THREE.BoxGeometry(4.8, 0.15, 0.3),
      new THREE.MeshStandardMaterial({ color: 0xfbbf24, metalness: 0.8, roughness: 0.2 })
    );
    beam.position.set(0, 2.8, 0);
    scene.add(beam);
    beamRef.current = beam;

    // 2 Pans
    const panGeo = new THREE.CylinderGeometry(0.8, 0.8, 0.08, 24);
    const panMat = new THREE.MeshStandardMaterial({ color: 0xd97706, metalness: 0.8 });
    const leftPan = new THREE.Mesh(panGeo, panMat);
    leftPan.position.set(-2.0, 1.6, 0);
    scene.add(leftPan);

    const rightPan = new THREE.Mesh(panGeo, panMat);
    rightPan.position.set(2.0, 1.6, 0);
    scene.add(rightPan);

    let animId: number;
    const animate = () => {
      animId = requestAnimationFrame(animate);
      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(animId);
      renderer.dispose();
      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  // Update tilt based on 2x + 3 = 11 -> leftWeight = 2x + 3, rightWeight = 11
  useEffect(() => {
    const left = 2 * guessX + 3;
    const right = 11;
    const diff = left - right;

    if (beamRef.current) {
      beamRef.current.rotation.z = -diff * 0.04;
    }

    const balanced = guessX === 4;
    setIsBalanced(balanced);

    if (balanced) {
      sounds.playSuccess();
      if (onStepComplete) onStepComplete();
      if (onComplete) onComplete();
    }
  }, [guessX]);

  return (
    <div className="relative w-full h-full flex flex-col justify-between overflow-hidden bg-gradient-to-b from-slate-50 to-white select-none">
      <div ref={mountRef} className="w-full flex-1 min-h-[320px]" />

      <div className="p-4 bg-white/95 backdrop-blur-md border-t border-slate-200/80 flex flex-wrap items-center justify-between gap-3 shrink-0">
        <div className="flex items-center gap-2">
          <span className="text-xs font-black text-slate-800">
            Equation: 2X + 3 = 11 &nbsp;➔&nbsp;
            {isBalanced ? (
              <span className="text-emerald-600 font-mono">X = 4 (Scale Perfectly Balanced! ⚖️)</span>
            ) : (
              <span className="text-amber-600 font-mono">Current X = {guessX} (Unbalanced)</span>
            )}
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          <span className="text-xs text-slate-500 font-bold">Test Value of Mystery X:</span>
          {[2, 3, 4, 5].map((val) => (
            <button
              key={val}
              onClick={() => {
                sounds.playPop();
                setGuessX(val);
              }}
              className={`w-8 h-8 rounded-xl text-xs font-black transition-all cursor-pointer ${
                guessX === val
                  ? "bg-purple-600 text-white shadow-xs"
                  : "bg-slate-100 hover:bg-slate-200 text-slate-700"
              }`}
            >
              {val}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
