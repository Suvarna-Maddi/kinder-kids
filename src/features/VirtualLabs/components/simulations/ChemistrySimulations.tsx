import React, { useState, useEffect, useRef, Suspense } from "react";
import * as THREE from "three";
import { sounds } from "../../utils/soundEffects";
import { LanguageCode } from "../../types";
import { RotateCcw, Droplets, Flame, Sparkles, Activity, Layers, Play } from "lucide-react";

// Lazy-loaded experiments for performance
const ColorMixExperiment = React.lazy(() =>
  import("../experiments/ColorMix/ColorMixExperiment").then((m) => ({ default: m.ColorMixExperiment }))
);
const DissolvingExperiment = React.lazy(() =>
  import("../experiments/Dissolving/DissolvingExperiment").then((m) => ({ default: m.DissolvingExperiment }))
);
const StatesOfMatterExperiment = React.lazy(() =>
  import("../experiments/StatesOfMatter/StatesOfMatterExperiment").then((m) => ({ default: m.StatesOfMatterExperiment }))
);
const MixturesExperiment = React.lazy(() =>
  import("../experiments/Mixtures/MixturesExperiment").then((m) => ({ default: m.MixturesExperiment }))
);
const DensityExperiment = React.lazy(() =>
  import("../experiments/Density/DensityExperiment").then((m) => ({ default: m.DensityExperiment }))
);
const VolcanoExperiment = React.lazy(() =>
  import("../experiments/Volcano/VolcanoExperiment").then((m) => ({ default: m.VolcanoExperiment }))
);
const AcidsBasesExperiment = React.lazy(() =>
  import("../experiments/AcidsBases/AcidsBasesExperiment").then((m) => ({ default: m.AcidsBasesExperiment }))
);

interface SimProps {
  experimentId: string;
  lang: LanguageCode;
  onStepComplete?: () => void;
  onExperimentComplete?: () => void;
}

export const ChemistrySimulations: React.FC<SimProps> = ({
  experimentId,
  lang,
  onStepComplete,
  onExperimentComplete,
}) => {
  return (
    <Suspense
      fallback={
        <div className="w-full h-full flex flex-col items-center justify-center gap-3 text-slate-500 font-bold p-8">
          <div className="w-9 h-9 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
          <span className="text-xs font-black text-slate-700">Loading 3D Laboratory...</span>
        </div>
      }
    >
      {experimentId === "chem-color-mix" && (
        <ColorMixExperiment lang={lang} onComplete={onExperimentComplete} onStepComplete={onStepComplete} />
      )}
      {experimentId === "chem-dissolving" && (
        <DissolvingExperiment lang={lang} onComplete={onExperimentComplete} onStepComplete={onStepComplete} />
      )}
      {experimentId === "chem-states-matter" && (
        <StatesOfMatterExperiment lang={lang} onComplete={onExperimentComplete} onStepComplete={onStepComplete} />
      )}
      {experimentId === "chem-mixtures" && (
        <MixturesExperiment lang={lang} onComplete={onExperimentComplete} onStepComplete={onStepComplete} />
      )}
      {experimentId === "chem-reaction-volcano" && (
        <VolcanoExperiment lang={lang} onComplete={onExperimentComplete} onStepComplete={onStepComplete} />
      )}
      {experimentId === "chem-acids-bases" && (
        <AcidsBasesExperiment lang={lang} onComplete={onExperimentComplete} onStepComplete={onStepComplete} />
      )}
      {experimentId === "chem-density-tower" && (
        <DensityExperiment lang={lang} onComplete={onExperimentComplete} onStepComplete={onStepComplete} />
      )}
      {!["chem-color-mix", "chem-dissolving", "chem-states-matter", "chem-mixtures", "chem-reaction-volcano", "chem-acids-bases", "chem-density-tower"].includes(experimentId) && (
        <div className="p-8 text-center text-slate-500 font-bold">3D Chemistry simulation initializing...</div>
      )}
    </Suspense>
  );
};

// ==========================================
// 1. 3D COLOR MIXING & SYNTHESIS SIMULATION
// ==========================================
const ColorMix3DSimulation: React.FC<{
  lang: LanguageCode;
  onComplete?: () => void;
  onStepComplete?: () => void;
}> = ({ lang, onComplete, onStepComplete }) => {
  const mountRef = useRef<HTMLDivElement>(null);
  const [rgb, setRgb] = useState({ r: 0.8, g: 0.8, b: 0.8 });
  const [fillLevel, setFillLevel] = useState(0.1);
  const [poured, setPoured] = useState<string[]>([]);
  const [isStirring, setIsStirring] = useState(false);

  const liquidRef = useRef<THREE.Mesh | null>(null);
  const particlesRef = useRef<THREE.Points | null>(null);

  // Three.js 3D Scene Setup
  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth || 600;
    const height = container.clientHeight || 450;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 50);
    camera.position.set(0, 2.5, 6);
    camera.lookAt(0, 1.2, 0);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    container.appendChild(renderer.domElement);

    // Studio Lighting
    const ambientLight = new THREE.AmbientLight(0xfffbeb, 1.8);
    scene.add(ambientLight);

    const keyLight = new THREE.DirectionalLight(0xffffff, 2.0);
    keyLight.position.set(4, 6, 5);
    keyLight.castShadow = true;
    scene.add(keyLight);

    const rimLight = new THREE.PointLight(0xa855f7, 2.0, 15);
    rimLight.position.set(-3, 4, -2);
    scene.add(rimLight);

    // 3D Laboratory Bench
    const benchGeo = new THREE.CylinderGeometry(4.5, 4.5, 0.3, 32);
    const benchMat = new THREE.MeshStandardMaterial({
      color: 0xf1f5f9,
      roughness: 0.2,
      metalness: 0.1,
    });
    const bench = new THREE.Mesh(benchGeo, benchMat);
    bench.position.set(0, -0.15, 0);
    bench.receiveShadow = true;
    scene.add(bench);

    // 3D Glass Beaker (Outer Transparent Shell)
    const beakerGeo = new THREE.CylinderGeometry(1.2, 1.1, 2.6, 32, 1, true);
    const glassMat = new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      transmission: 0.85,
      opacity: 0.9,
      transparent: true,
      roughness: 0.05,
      ior: 1.5,
      thickness: 0.3,
    });
    const beaker = new THREE.Mesh(beakerGeo, glassMat);
    beaker.position.set(0, 1.3, 0);
    scene.add(beaker);

    // Beaker Bottom
    const bottomGeo = new THREE.CylinderGeometry(1.1, 1.1, 0.08, 32);
    const bottom = new THREE.Mesh(bottomGeo, glassMat);
    bottom.position.set(0, 0.05, 0);
    scene.add(bottom);

    // 3D Liquid Cylinder inside Beaker
    const liquidGeo = new THREE.CylinderGeometry(1.05, 1.05, 2.2, 32);
    const liquidMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(rgb.r, rgb.g, rgb.b),
      roughness: 0.2,
      metalness: 0.1,
      transparent: true,
      opacity: 0.88,
    });
    const liquid = new THREE.Mesh(liquidGeo, liquidMat);
    liquid.position.set(0, 1.1, 0);
    liquid.scale.set(1, fillLevel, 1);
    scene.add(liquid);
    liquidRef.current = liquid;

    // 3D Effervescent Bubble Particles
    const pCount = 60;
    const pGeo = new THREE.BufferGeometry();
    const pPos = new Float32Array(pCount * 3);
    for (let i = 0; i < pCount; i++) {
      pPos[i * 3] = (Math.random() - 0.5) * 1.6;
      pPos[i * 3 + 1] = Math.random() * 2.0;
      pPos[i * 3 + 2] = (Math.random() - 0.5) * 1.6;
    }
    pGeo.setAttribute("position", new THREE.BufferAttribute(pPos, 3));
    const pMat = new THREE.PointsMaterial({
      color: 0xffffff,
      size: 0.06,
      transparent: true,
      opacity: 0.7,
    });
    const particles = new THREE.Points(pGeo, pMat);
    scene.add(particles);
    particlesRef.current = particles;

    // Animation Loop
    let animId: number;
    let clock = new THREE.Clock();

    const animate = () => {
      animId = requestAnimationFrame(animate);
      const elapsedTime = clock.getElapsedTime();

      // Animate bubbling liquid surface
      if (liquidRef.current) {
        liquidRef.current.rotation.y = elapsedTime * (isStirring ? 3.5 : 0.2);
      }

      // Animate bubbles floating upwards
      if (particlesRef.current) {
        const positions = particlesRef.current.geometry.attributes.position.array as Float32Array;
        for (let i = 0; i < pCount; i++) {
          positions[i * 3 + 1] += 0.015;
          if (positions[i * 3 + 1] > 2.2) {
            positions[i * 3 + 1] = 0.1;
          }
        }
        particlesRef.current.geometry.attributes.position.needsUpdate = true;
      }

      renderer.render(scene, camera);
    };
    animate();

    // Resize Handler
    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth;
      const h = container.clientHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener("resize", handleResize);

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener("resize", handleResize);
      renderer.dispose();
      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  // Update 3D Liquid Color and Fill Height
  useEffect(() => {
    if (liquidRef.current) {
      const mat = liquidRef.current.material as THREE.MeshStandardMaterial;
      mat.color.setRGB(rgb.r, rgb.g, rgb.b);
      liquidRef.current.scale.set(1, Math.min(1, fillLevel), 1);
      liquidRef.current.position.y = 0.05 + (fillLevel * 2.2) / 2;
    }
  }, [rgb, fillLevel]);

  const pourColor = (colorName: "red" | "blue" | "yellow") => {
    sounds.playBubbles();
    const nextPoured = [...poured, colorName];
    setPoured(nextPoured);

    // Mix RGB values
    let r = rgb.r;
    let g = rgb.g;
    let b = rgb.b;

    if (poured.length === 0) {
      if (colorName === "red") { r = 0.95; g = 0.15; b = 0.2; }
      else if (colorName === "blue") { r = 0.15; g = 0.35; b = 0.95; }
      else if (colorName === "yellow") { r = 0.95; g = 0.85; b = 0.1; }
    } else {
      if (colorName === "red") { r = Math.min(1, r * 0.5 + 0.5); g = g * 0.4; }
      else if (colorName === "blue") { b = Math.min(1, b * 0.5 + 0.5); r = r * 0.5; }
      else if (colorName === "yellow") { r = Math.min(1, r * 0.5 + 0.45); g = Math.min(1, g * 0.5 + 0.45); }
    }

    setRgb({ r, g, b });
    setFillLevel((f) => Math.min(0.95, f + 0.3));

    if (onStepComplete) onStepComplete();
    if (nextPoured.length >= 2) {
      sounds.playSuccess();
    }
  };

  const stirSolution = () => {
    sounds.playBubbles();
    setIsStirring(true);
    setTimeout(() => {
      setIsStirring(false);
      if (poured.length >= 2 && onComplete) {
        sounds.playSuccess();
        onComplete();
      }
    }, 1200);
  };

  const reset = () => {
    sounds.playPop();
    setRgb({ r: 0.8, g: 0.8, b: 0.8 });
    setFillLevel(0.1);
    setPoured([]);
  };

  return (
    <div className="relative w-full h-full flex flex-col justify-between overflow-hidden bg-gradient-to-b from-slate-50 to-white select-none">
      {/* 3D WebGL Canvas Viewport */}
      <div ref={mountRef} className="w-full flex-1 min-h-[320px] cursor-grab active:cursor-grabbing" />

      {/* Floating 3D Interaction Controls */}
      <div className="p-3 sm:p-4 bg-white/90 backdrop-blur-md border-t border-slate-200/80 flex flex-wrap items-center justify-between gap-3 shrink-0">
        <div className="flex items-center gap-2">
          <span className="text-xs font-black text-slate-700 uppercase tracking-wide">
            Pour 3D Reagents:
          </span>

          <button
            onClick={() => pourColor("red")}
            className="px-3.5 py-1.5 rounded-xl text-xs font-black bg-rose-500 hover:bg-rose-600 text-white shadow-xs hover:scale-105 active:scale-95 transition-all cursor-pointer flex items-center gap-1.5"
          >
            <span className="w-2.5 h-2.5 rounded-full bg-white" />
            <span>Red Dye</span>
          </button>

          <button
            onClick={() => pourColor("blue")}
            className="px-3.5 py-1.5 rounded-xl text-xs font-black bg-blue-600 hover:bg-blue-700 text-white shadow-xs hover:scale-105 active:scale-95 transition-all cursor-pointer flex items-center gap-1.5"
          >
            <span className="w-2.5 h-2.5 rounded-full bg-white" />
            <span>Blue Dye</span>
          </button>

          <button
            onClick={() => pourColor("yellow")}
            className="px-3.5 py-1.5 rounded-xl text-xs font-black bg-amber-400 hover:bg-amber-500 text-slate-900 shadow-xs hover:scale-105 active:scale-95 transition-all cursor-pointer flex items-center gap-1.5"
          >
            <span className="w-2.5 h-2.5 rounded-full bg-amber-800" />
            <span>Yellow Dye</span>
          </button>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={stirSolution}
            disabled={poured.length === 0 || isStirring}
            className="px-4 py-2 rounded-xl text-xs font-black bg-purple-600 hover:bg-purple-700 text-white shadow-md shadow-purple-200 hover:scale-105 active:scale-95 disabled:opacity-40 cursor-pointer transition-all flex items-center gap-1.5"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>{isStirring ? "Swirling Vortex..." : "Stir 3D Solution"}</span>
          </button>

          <button
            onClick={reset}
            className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 cursor-pointer"
            title="Reset Beaker"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};

// ==========================================
// 2. 3D STATES OF MATTER SIMULATION
// ==========================================
const StatesOfMatter3DSimulation: React.FC<{
  lang: LanguageCode;
  onComplete?: () => void;
  onStepComplete?: () => void;
}> = ({ lang, onComplete, onStepComplete }) => {
  const mountRef = useRef<HTMLDivElement>(null);
  const [temperature, setTemperature] = useState(25); // Celsius

  const iceMeshGroup = useRef<THREE.Group | null>(null);
  const liquidMesh = useRef<THREE.Mesh | null>(null);
  const steamParticles = useRef<THREE.Points | null>(null);
  const flameLight = useRef<THREE.PointLight | null>(null);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth || 600;
    const height = container.clientHeight || 450;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 50);
    camera.position.set(0, 3.2, 6.5);
    camera.lookAt(0, 1.2, 0);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    container.appendChild(renderer.domElement);

    // Lights
    const ambientLight = new THREE.AmbientLight(0xfffbeb, 1.6);
    scene.add(ambientLight);

    const dirLight = new THREE.DirectionalLight(0xffffff, 2.0);
    dirLight.position.set(4, 7, 5);
    scene.add(dirLight);

    const flameP = new THREE.PointLight(0xf97316, 0.2, 5);
    flameP.position.set(0, 0.4, 0);
    scene.add(flameP);
    flameLight.current = flameP;

    // 3D Bunsen Burner Base
    const burnerGeo = new THREE.CylinderGeometry(0.35, 0.6, 0.6, 24);
    const burnerMat = new THREE.MeshStandardMaterial({ color: 0x475569, metalness: 0.8, roughness: 0.2 });
    const burner = new THREE.Mesh(burnerGeo, burnerMat);
    burner.position.set(0, 0.3, 0);
    scene.add(burner);

    // Tripod Stand
    const tripodGeo = new THREE.CylinderGeometry(1.4, 1.4, 0.08, 24);
    const tripod = new THREE.Mesh(tripodGeo, burnerMat);
    tripod.position.set(0, 0.95, 0);
    scene.add(tripod);

    // 3D Glass Flask
    const flaskGeo = new THREE.CylinderGeometry(1.1, 1.0, 2.2, 32, 1, true);
    const glassMat = new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      transmission: 0.9,
      opacity: 0.95,
      transparent: true,
      roughness: 0.05,
      ior: 1.5,
    });
    const flask = new THREE.Mesh(flaskGeo, glassMat);
    flask.position.set(0, 2.1, 0);
    scene.add(flask);

    // 3D Solid Ice Cubes Group
    const iceGroup = new THREE.Group();
    const iceMat = new THREE.MeshStandardMaterial({
      color: 0x93c5fd,
      roughness: 0.1,
      metalness: 0.1,
      transparent: true,
      opacity: 0.85,
    });
    for (let i = 0; i < 4; i++) {
      const cube = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.45, 0.45), iceMat);
      cube.position.set((i % 2 - 0.5) * 0.55, 1.3 + Math.floor(i / 2) * 0.4, (Math.random() - 0.5) * 0.4);
      cube.rotation.set(Math.random(), Math.random(), 0);
      iceGroup.add(cube);
    }
    scene.add(iceGroup);
    iceMeshGroup.current = iceGroup;

    // 3D Liquid Water Mesh
    const waterGeo = new THREE.CylinderGeometry(0.95, 0.95, 1.2, 32);
    const waterMat = new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.85,
      roughness: 0.1,
    });
    const water = new THREE.Mesh(waterGeo, waterMat);
    water.position.set(0, 1.6, 0);
    scene.add(water);
    liquidMesh.current = water;

    // 3D Steam Particles
    const pCount = 50;
    const pGeo = new THREE.BufferGeometry();
    const pPos = new Float32Array(pCount * 3);
    for (let i = 0; i < pCount; i++) {
      pPos[i * 3] = (Math.random() - 0.5) * 1.0;
      pPos[i * 3 + 1] = 2.4 + Math.random() * 2.0;
      pPos[i * 3 + 2] = (Math.random() - 0.5) * 1.0;
    }
    pGeo.setAttribute("position", new THREE.BufferAttribute(pPos, 3));
    const pMat = new THREE.PointsMaterial({
      color: 0xe2e8f0,
      size: 0.08,
      transparent: true,
      opacity: 0.6,
    });
    const steam = new THREE.Points(pGeo, pMat);
    scene.add(steam);
    steamParticles.current = steam;

    // Animation Loop
    let animId: number;
    const animate = () => {
      animId = requestAnimationFrame(animate);

      // Steam animation
      if (steamParticles.current) {
        const arr = steamParticles.current.geometry.attributes.position.array as Float32Array;
        for (let i = 0; i < pCount; i++) {
          arr[i * 3 + 1] += 0.02;
          if (arr[i * 3 + 1] > 4.5) {
            arr[i * 3 + 1] = 2.4;
          }
        }
        steamParticles.current.geometry.attributes.position.needsUpdate = true;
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
  }, []);

  // Sync temperature changes to 3D states
  useEffect(() => {
    // Flame intensity
    if (flameLight.current) {
      flameLight.current.intensity = temperature > 30 ? (temperature / 100) * 3 : 0.2;
    }

    // Ice state (< 0 C)
    if (iceMeshGroup.current) {
      iceMeshGroup.current.visible = temperature <= 5;
    }

    // Liquid state (0 to 100 C)
    if (liquidMesh.current) {
      liquidMesh.current.visible = temperature > 0 && temperature < 115;
      const scale = temperature >= 100 ? Math.max(0.2, (120 - temperature) / 20) : 1;
      liquidMesh.current.scale.set(1, scale, 1);
    }

    // Steam state (> 80 C)
    if (steamParticles.current) {
      steamParticles.current.visible = temperature >= 80;
    }

    if (temperature >= 100 && onComplete) {
      onComplete();
    }
  }, [temperature]);

  return (
    <div className="relative w-full h-full flex flex-col justify-between overflow-hidden bg-gradient-to-b from-slate-50 to-white select-none">
      <div ref={mountRef} className="w-full flex-1 min-h-[320px]" />

      <div className="p-4 bg-white/95 backdrop-blur-md border-t border-slate-200/80 flex flex-col sm:flex-row items-center justify-between gap-4 shrink-0">
        <div className="flex items-center gap-3">
          <div className="flex flex-col">
            <span className="text-xs font-black text-slate-800">
              3D Thermal Chamber Temperature:
            </span>
            <span className="text-sm font-black font-mono text-blue-600">
              {temperature}°C &nbsp;
              <span className="text-xs font-bold text-slate-500">
                ({temperature <= 0 ? "🧊 Solid Ice" : temperature >= 100 ? "♨️ Gaseous Steam" : "💧 Liquid Water"})
              </span>
            </span>
          </div>
        </div>

        <div className="flex items-center gap-3 w-full sm:w-72">
          <Flame className="w-4 h-4 text-orange-500" />
          <input
            type="range"
            min={-15}
            max={120}
            value={temperature}
            onChange={(e) => {
              sounds.playPop();
              setTemperature(Number(e.target.value));
              if (onStepComplete) onStepComplete();
            }}
            className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-orange-500"
          />
        </div>
      </div>
    </div>
  );
};

// ==========================================
// 3. 3D VOLCANO REACTION EFFICIENCY
// ==========================================
const VolcanoReaction3DSimulation: React.FC<{
  lang: LanguageCode;
  onComplete?: () => void;
  onStepComplete?: () => void;
}> = ({ lang, onComplete, onStepComplete }) => {
  const mountRef = useRef<HTMLDivElement>(null);
  const [isErupting, setIsErupting] = useState(false);
  const foamGroup = useRef<THREE.Group | null>(null);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth || 600;
    const height = container.clientHeight || 450;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 50);
    camera.position.set(0, 3.5, 6.5);
    camera.lookAt(0, 1.2, 0);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    container.appendChild(renderer.domElement);

    scene.add(new THREE.AmbientLight(0xfffbeb, 1.6));
    const dir = new THREE.DirectionalLight(0xffffff, 2.2);
    dir.position.set(5, 8, 4);
    scene.add(dir);

    // 3D Sculpted Volcano Mountain Cone
    const volcanoGeo = new THREE.ConeGeometry(2.4, 2.2, 32, 1, true);
    const volcanoMat = new THREE.MeshStandardMaterial({
      color: 0x78350f,
      roughness: 0.9,
    });
    const volcano = new THREE.Mesh(volcanoGeo, volcanoMat);
    volcano.position.set(0, 1.1, 0);
    scene.add(volcano);

    // 3D Lava Foam Eruption Group
    const foam = new THREE.Group();
    const foamMat = new THREE.MeshStandardMaterial({
      color: 0xef4444,
      roughness: 0.3,
      emissive: 0xd97706,
      emissiveIntensity: 0.6,
    });

    for (let i = 0; i < 20; i++) {
      const bubble = new THREE.Mesh(new THREE.SphereGeometry(0.12 + Math.random() * 0.12, 16, 16), foamMat);
      bubble.position.set((Math.random() - 0.5) * 0.8, 2.2 + Math.random() * 0.4, (Math.random() - 0.5) * 0.8);
      foam.add(bubble);
    }
    foam.visible = false;
    scene.add(foam);
    foamGroup.current = foam;

    let animId: number;
    const animate = () => {
      animId = requestAnimationFrame(animate);
      if (foamGroup.current && foamGroup.current.visible) {
        foamGroup.current.children.forEach((c) => {
          c.position.y += 0.015;
          if (c.position.y > 3.2) {
            c.position.y = 2.2;
          }
        });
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
  }, []);

  const triggerEruption = () => {
    sounds.playBubbles();
    setIsErupting(true);
    if (foamGroup.current) {
      foamGroup.current.visible = true;
    }
    if (onStepComplete) onStepComplete();
    setTimeout(() => {
      sounds.playSuccess();
      if (onComplete) onComplete();
    }, 1500);
  };

  return (
    <div className="relative w-full h-full flex flex-col justify-between overflow-hidden bg-gradient-to-b from-slate-50 to-white select-none">
      <div ref={mountRef} className="w-full flex-1 min-h-[320px]" />

      <div className="p-4 bg-white/95 backdrop-blur-md border-t border-slate-200/80 flex items-center justify-between gap-3 shrink-0">
        <span className="text-xs font-bold text-slate-700">
          Combines Acetic Acid (Vinegar) + Sodium Bicarbonate (Baking Soda) ➔ CO₂ Effervescence
        </span>

        <button
          onClick={triggerEruption}
          className="px-5 py-2.5 rounded-2xl text-xs font-black bg-rose-600 hover:bg-rose-700 text-white shadow-md shadow-rose-200 cursor-pointer hover:scale-105 active:scale-95 transition-all flex items-center gap-2"
        >
          <Flame className="w-4 h-4" />
          <span>{isErupting ? "Erupting Lava Foam..." : "Trigger Acid-Base Eruption"}</span>
        </button>
      </div>
    </div>
  );
};

// ==========================================
// 4. 3D ACIDS, BASES & PH RAINBOW SIMULATION
// ==========================================
const AcidsBases3DSimulation: React.FC<{
  lang: LanguageCode;
  onComplete?: () => void;
  onStepComplete?: () => void;
}> = ({ lang, onComplete, onStepComplete }) => {
  const mountRef = useRef<HTMLDivElement>(null);
  const [activePh, setActivePh] = useState<number | null>(null);

  const tubesRef = useRef<(THREE.Mesh | null)[]>([]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth || 600;
    const height = container.clientHeight || 450;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 50);
    camera.position.set(0, 2.5, 6);
    camera.lookAt(0, 1.2, 0);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    container.appendChild(renderer.domElement);

    scene.add(new THREE.AmbientLight(0xfffbeb, 1.8));
    const dir = new THREE.DirectionalLight(0xffffff, 2.0);
    dir.position.set(3, 6, 4);
    scene.add(dir);

    // 3D Test Tubes
    const colors = [0xffffff, 0xffffff, 0xffffff];
    tubesRef.current = [];

    for (let i = 0; i < 3; i++) {
      const x = (i - 1) * 1.5;

      // Glass Tube
      const tubeGeo = new THREE.CylinderGeometry(0.35, 0.35, 2.4, 24, 1, true);
      const glassMat = new THREE.MeshPhysicalMaterial({
        color: 0xffffff,
        transmission: 0.9,
        transparent: true,
        opacity: 0.9,
        roughness: 0.05,
      });
      const tube = new THREE.Mesh(tubeGeo, glassMat);
      tube.position.set(x, 1.3, 0);
      scene.add(tube);

      // Liquid inside
      const liqGeo = new THREE.CylinderGeometry(0.32, 0.32, 1.8, 24);
      const liqMat = new THREE.MeshStandardMaterial({
        color: colors[i],
        roughness: 0.2,
      });
      const liq = new THREE.Mesh(liqGeo, liqMat);
      liq.position.set(x, 1.0, 0);
      scene.add(liq);
      tubesRef.current.push(liq);
    }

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

  const testSolution = (idx: number, ph: number, hex: number) => {
    sounds.playBubbles();
    setActivePh(ph);
    if (tubesRef.current[idx]) {
      const mat = tubesRef.current[idx]!.material as THREE.MeshStandardMaterial;
      mat.color.setHex(hex);
    }
    if (onStepComplete) onStepComplete();
    sounds.playSuccess();
    if (onComplete) onComplete();
  };

  return (
    <div className="relative w-full h-full flex flex-col justify-between overflow-hidden bg-gradient-to-b from-slate-50 to-white select-none">
      <div ref={mountRef} className="w-full flex-1 min-h-[320px]" />

      <div className="p-4 bg-white/95 backdrop-blur-md border-t border-slate-200/80 flex flex-wrap items-center justify-between gap-3 shrink-0">
        <div className="flex items-center gap-2">
          <button
            onClick={() => testSolution(0, 2, 0xef4444)}
            className="px-3.5 py-1.5 rounded-xl text-xs font-black bg-rose-500 hover:bg-rose-600 text-white shadow-xs cursor-pointer"
          >
            Tube 1: Lemon Juice (pH 2 - Acid)
          </button>

          <button
            onClick={() => testSolution(1, 7, 0x10b981)}
            className="px-3.5 py-1.5 rounded-xl text-xs font-black bg-emerald-600 hover:bg-emerald-700 text-white shadow-xs cursor-pointer"
          >
            Tube 2: Pure Water (pH 7 - Neutral)
          </button>

          <button
            onClick={() => testSolution(2, 12, 0x8b5cf6)}
            className="px-3.5 py-1.5 rounded-xl text-xs font-black bg-purple-600 hover:bg-purple-700 text-white shadow-xs cursor-pointer"
          >
            Tube 3: Soap Solution (pH 12 - Base)
          </button>
        </div>

        {activePh !== null && (
          <span className="text-xs font-black text-slate-900 bg-slate-100 px-3 py-1 rounded-full border border-slate-200">
            Current pH: {activePh}
          </span>
        )}
      </div>
    </div>
  );
};

// ==========================================
// 5. 3D DENSITY TOWER SIMULATION
// ==========================================
const DensityTower3DSimulation: React.FC<{
  lang: LanguageCode;
  onComplete?: () => void;
  onStepComplete?: () => void;
}> = ({ lang, onComplete, onStepComplete }) => {
  const mountRef = useRef<HTMLDivElement>(null);
  const [layers, setLayers] = useState<string[]>([]);
  const layersGroup = useRef<THREE.Group | null>(null);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth || 600;
    const height = container.clientHeight || 450;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 50);
    camera.position.set(0, 2.5, 6);
    camera.lookAt(0, 1.4, 0);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    container.appendChild(renderer.domElement);

    scene.add(new THREE.AmbientLight(0xfffbeb, 1.8));
    const dir = new THREE.DirectionalLight(0xffffff, 2.0);
    dir.position.set(4, 7, 5);
    scene.add(dir);

    // 3D Measuring Cylinder Glass
    const cylinderGeo = new THREE.CylinderGeometry(0.8, 0.8, 3.2, 32, 1, true);
    const glassMat = new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      transmission: 0.9,
      transparent: true,
      opacity: 0.9,
      roughness: 0.05,
    });
    const cylinder = new THREE.Mesh(cylinderGeo, glassMat);
    cylinder.position.set(0, 1.6, 0);
    scene.add(cylinder);

    // Dynamic 3D Layer Stack Group
    const group = new THREE.Group();
    scene.add(group);
    layersGroup.current = group;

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

  const addLayer = (name: "honey" | "soap" | "water" | "oil", hex: number) => {
    if (layers.includes(name)) return;
    sounds.playBubbles();

    const next = [...layers, name];
    setLayers(next);

    if (layersGroup.current) {
      const idx = layers.length; // 0, 1, 2, 3
      const layerGeo = new THREE.CylinderGeometry(0.76, 0.76, 0.75, 32);
      const layerMat = new THREE.MeshStandardMaterial({
        color: hex,
        transparent: true,
        opacity: 0.9,
        roughness: 0.2,
      });
      const mesh = new THREE.Mesh(layerGeo, layerMat);
      mesh.position.set(0, 0.4 + idx * 0.75, 0);
      layersGroup.current.add(mesh);
    }

    if (onStepComplete) onStepComplete();
    if (next.length >= 4 && onComplete) {
      sounds.playSuccess();
      onComplete();
    }
  };

  const reset = () => {
    sounds.playPop();
    setLayers([]);
    if (layersGroup.current) {
      while (layersGroup.current.children.length > 0) {
        layersGroup.current.remove(layersGroup.current.children[0]);
      }
    }
  };

  return (
    <div className="relative w-full h-full flex flex-col justify-between overflow-hidden bg-gradient-to-b from-slate-50 to-white select-none">
      <div ref={mountRef} className="w-full flex-1 min-h-[320px]" />

      <div className="p-4 bg-white/95 backdrop-blur-md border-t border-slate-200/80 flex flex-wrap items-center justify-between gap-3 shrink-0">
        <div className="flex items-center gap-2">
          <button
            onClick={() => addLayer("honey", 0xb45309)}
            disabled={layers.includes("honey")}
            className="px-3.5 py-1.5 rounded-xl text-xs font-black bg-amber-700 text-white disabled:opacity-40 cursor-pointer"
          >
            1. Honey (1.42 g/cm³)
          </button>
          <button
            onClick={() => addLayer("soap", 0x10b981)}
            disabled={layers.includes("soap")}
            className="px-3.5 py-1.5 rounded-xl text-xs font-black bg-emerald-600 text-white disabled:opacity-40 cursor-pointer"
          >
            2. Soap (1.06 g/cm³)
          </button>
          <button
            onClick={() => addLayer("water", 0x3b82f6)}
            disabled={layers.includes("water")}
            className="px-3.5 py-1.5 rounded-xl text-xs font-black bg-blue-600 text-white disabled:opacity-40 cursor-pointer"
          >
            3. Water (1.00 g/cm³)
          </button>
          <button
            onClick={() => addLayer("oil", 0xfbbf24)}
            disabled={layers.includes("oil")}
            className="px-3.5 py-1.5 rounded-xl text-xs font-black bg-amber-400 text-slate-900 disabled:opacity-40 cursor-pointer"
          >
            4. Oil (0.92 g/cm³)
          </button>
        </div>

        <button onClick={reset} className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 cursor-pointer">
          <RotateCcw className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
