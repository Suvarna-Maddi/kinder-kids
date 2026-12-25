import React, { useState, useEffect, useRef, Suspense } from "react";

const HumanAnatomyExperiment = React.lazy(() =>
  import("../experiments/HumanAnatomy/HumanAnatomyExperiment").then((m) => ({
    default: m.HumanAnatomyExperiment,
  }))
);

const HeartCirculationExperiment = React.lazy(() =>
  import("../experiments/HeartCirculation/HeartCirculationExperiment").then((m) => ({
    default: m.HeartCirculationExperiment,
  }))
);

const MicroscopeCellExperiment = React.lazy(() =>
  import("../experiments/MicroscopeCell/MicroscopeCellExperiment").then((m) => ({
    default: m.MicroscopeCellExperiment,
  }))
);

const DigestiveSystemExperiment = React.lazy(() =>
  import("../experiments/DigestiveSystem/DigestiveSystemExperiment").then((m) => ({
    default: m.DigestiveSystemExperiment,
  }))
);
import * as THREE from "three";
import { sounds } from "../../utils/soundEffects";
import { LanguageCode } from "../../types";
import { Heart, Sprout, Sun, Droplets, Search, Activity, Sparkles } from "lucide-react";

interface SimProps {
  experimentId: string;
  lang: LanguageCode;
  onStepComplete?: () => void;
  onExperimentComplete?: () => void;
}

export const BiologySimulations: React.FC<SimProps> = ({
  experimentId,
  lang,
  onStepComplete,
  onExperimentComplete,
}) => {
  if (experimentId === "bio-human-body") {
    return (
      <Suspense
        fallback={
          <div className="w-full h-full flex flex-col items-center justify-center gap-3 text-slate-500 bg-[#f0f7ff] font-bold p-8">
            <div className="w-9 h-9 border-4 border-sky-600 border-t-transparent rounded-full animate-spin" />
            <span className="text-xs font-black text-sky-900">Loading 3D Human Anatomy Lab...</span>
          </div>
        }
      >
        <HumanAnatomyExperiment
          lang={lang}
          onComplete={onExperimentComplete}
          onStepComplete={onStepComplete}
        />
      </Suspense>
    );
  }
  if (experimentId === "bio-heart-circulation") {
    return (
      <Suspense
        fallback={
          <div className="w-full h-full flex flex-col items-center justify-center gap-3 text-slate-500 bg-[#f8fafc] font-bold p-8">
            <div className="w-9 h-9 border-4 border-rose-600 border-t-transparent rounded-full animate-spin" />
            <span className="text-xs font-black text-rose-900">Loading 3D Heart &amp; Blood Circulation Lab...</span>
          </div>
        }
      >
        <HeartCirculationExperiment
          lang={lang}
          onComplete={onExperimentComplete}
          onStepComplete={onStepComplete}
        />
      </Suspense>
    );
  }
  if (experimentId === "bio-plant-growth") {
    return <PlantGrowth3DSimulation lang={lang} onComplete={onExperimentComplete} onStepComplete={onStepComplete} />;
  }
  if (experimentId === "bio-photosynthesis") {
    return <Photosynthesis3DSimulation lang={lang} onComplete={onExperimentComplete} onStepComplete={onStepComplete} />;
  }
  if (experimentId === "bio-microscope-cell") {
    return (
      <Suspense
        fallback={
          <div className="w-full h-full flex flex-col items-center justify-center gap-3 text-slate-500 bg-slate-50 font-bold p-8">
            <div className="w-9 h-9 border-4 border-emerald-600 border-t-transparent rounded-full animate-spin" />
            <span className="text-xs font-black text-emerald-900">Loading Virtual Microscope &amp; 3D Cell Lab...</span>
          </div>
        }
      >
        <MicroscopeCellExperiment
          onComplete={onExperimentComplete}
          onStepComplete={onStepComplete}
        />
      </Suspense>
    );
  }
  if (experimentId === "bio-digestive-system") {
    return (
      <Suspense
        fallback={
          <div className="w-full h-full flex flex-col items-center justify-center gap-3 text-slate-300 bg-slate-950 font-bold p-8">
            <div className="w-9 h-9 border-4 border-rose-500 border-t-transparent rounded-full animate-spin" />
            <span className="text-xs font-black text-rose-300">Loading 3D Human Digestive System Lab...</span>
          </div>
        }
      >
        <DigestiveSystemExperiment
          onExperimentComplete={onExperimentComplete}
          onStepComplete={onStepComplete}
        />
      </Suspense>
    );
  }
  return <div className="p-8 text-center text-slate-500 font-bold">3D Biology simulation initializing...</div>;
};

// ==========================================
// 1. 3D HUMAN BODY & VITAL ORGANS SIMULATION
// ==========================================
const HumanBody3DSimulation: React.FC<{
  lang: LanguageCode;
  onComplete?: () => void;
  onStepComplete?: () => void;
}> = ({ lang, onComplete, onStepComplete }) => {
  const mountRef = useRef<HTMLDivElement>(null);
  const [selectedOrgan, setSelectedOrgan] = useState<"heart" | "lungs" | "brain">("heart");

  const heartMesh = useRef<THREE.Mesh | null>(null);
  const lungsGroup = useRef<THREE.Group | null>(null);
  const brainMesh = useRef<THREE.Mesh | null>(null);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth || 600;
    const height = container.clientHeight || 450;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 50);
    camera.position.set(0, 2.5, 6.5);
    camera.lookAt(0, 1.2, 0);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    container.appendChild(renderer.domElement);

    scene.add(new THREE.AmbientLight(0xfffbeb, 1.6));
    const dir = new THREE.DirectionalLight(0xffffff, 2.0);
    dir.position.set(4, 7, 5);
    scene.add(dir);

    // 3D Translucent Body Torso Outline
    const torsoGeo = new THREE.CylinderGeometry(1.2, 0.9, 3.2, 24);
    const torsoMat = new THREE.MeshPhysicalMaterial({
      color: 0x93c5fd,
      transmission: 0.85,
      transparent: true,
      opacity: 0.35,
      roughness: 0.1,
    });
    const torso = new THREE.Mesh(torsoGeo, torsoMat);
    torso.position.set(0, 1.6, 0);
    scene.add(torso);

    // 3D Brain
    const brain = new THREE.Mesh(
      new THREE.SphereGeometry(0.45, 24, 24),
      new THREE.MeshStandardMaterial({ color: 0xf472b6, roughness: 0.4 })
    );
    brain.position.set(0, 3.2, 0);
    scene.add(brain);
    brainMesh.current = brain;

    // 3D Lungs Group (Left & Right)
    const lungs = new THREE.Group();
    const lungMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.5 });
    const leftLung = new THREE.Mesh(new THREE.CapsuleGeometry(0.35, 0.7, 16, 16), lungMat);
    leftLung.position.set(-0.55, 1.8, 0.1);
    lungs.add(leftLung);
    const rightLung = new THREE.Mesh(new THREE.CapsuleGeometry(0.35, 0.7, 16, 16), lungMat);
    rightLung.position.set(0.55, 1.8, 0.1);
    lungs.add(rightLung);
    scene.add(lungs);
    lungsGroup.current = lungs;

    // 3D Heart
    const heart = new THREE.Mesh(
      new THREE.SphereGeometry(0.38, 24, 24),
      new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.3, emissive: 0xb91c1c, emissiveIntensity: 0.3 })
    );
    heart.position.set(0.05, 1.7, 0.3);
    scene.add(heart);
    heartMesh.current = heart;

    let animId: number;
    let clock = new THREE.Clock();

    const animate = () => {
      animId = requestAnimationFrame(animate);
      const t = clock.getElapsedTime();

      // Beating Heart Pulse
      if (heartMesh.current) {
        const beat = 1.0 + Math.sin(t * 7) * 0.12;
        heartMesh.current.scale.set(beat, beat, beat);
      }

      // Breathing Lungs Expansion
      if (lungsGroup.current) {
        const breath = 1.0 + Math.sin(t * 2.5) * 0.08;
        lungsGroup.current.scale.set(breath, breath, breath);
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

  const selectOrgan = (organ: "heart" | "lungs" | "brain") => {
    sounds.playHeartbeat();
    setSelectedOrgan(organ);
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
            onClick={() => selectOrgan("heart")}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-black transition-all cursor-pointer flex items-center gap-1.5 ${
              selectedOrgan === "heart"
                ? "bg-rose-600 text-white shadow-xs"
                : "bg-slate-100 hover:bg-slate-200 text-slate-700"
            }`}
          >
            <Heart className="w-3.5 h-3.5 fill-current" />
            <span>Pumping Heart (75 BPM)</span>
          </button>

          <button
            onClick={() => selectOrgan("lungs")}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-black transition-all cursor-pointer flex items-center gap-1.5 ${
              selectedOrgan === "lungs"
                ? "bg-blue-600 text-white shadow-xs"
                : "bg-slate-100 hover:bg-slate-200 text-slate-700"
            }`}
          >
            <Activity className="w-3.5 h-3.5" />
            <span>Lungs (16 Breaths/min)</span>
          </button>

          <button
            onClick={() => selectOrgan("brain")}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-black transition-all cursor-pointer flex items-center gap-1.5 ${
              selectedOrgan === "brain"
                ? "bg-purple-600 text-white shadow-xs"
                : "bg-slate-100 hover:bg-slate-200 text-slate-700"
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Brain (86 Billion Neurons)</span>
          </button>
        </div>
      </div>
    </div>
  );
};

// ==========================================
// 2. 3D HEART CIRCULATION SIMULATION
// ==========================================
const HeartCirculation3DSimulation: React.FC<{
  lang: LanguageCode;
  onComplete?: () => void;
  onStepComplete?: () => void;
}> = ({ lang, onComplete, onStepComplete }) => {
  const mountRef = useRef<HTMLDivElement>(null);
  const bloodParticles = useRef<THREE.Points | null>(null);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth || 600;
    const height = container.clientHeight || 450;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 50);
    camera.position.set(0, 2.5, 6.5);
    camera.lookAt(0, 1.2, 0);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    container.appendChild(renderer.domElement);

    scene.add(new THREE.AmbientLight(0xfffbeb, 1.6));
    const dir = new THREE.DirectionalLight(0xffffff, 2.0);
    dir.position.set(3, 7, 5);
    scene.add(dir);

    // 3D Heart Geometry
    const heart = new THREE.Mesh(
      new THREE.SphereGeometry(1.1, 32, 32),
      new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.3 })
    );
    heart.position.set(0, 1.3, 0);
    scene.add(heart);

    // 3D Dual Circulatory Blood Flow Particles (Oxygenated Red & Deoxygenated Blue)
    const count = 100;
    const pGeo = new THREE.BufferGeometry();
    const pPos = new Float32Array(count * 3);
    const pCol = new Float32Array(count * 3);

    for (let i = 0; i < count; i++) {
      const angle = (i / count) * Math.PI * 2;
      const radius = 1.6 + Math.sin(angle * 2) * 0.4;
      pPos[i * 3] = Math.cos(angle) * radius;
      pPos[i * 3 + 1] = 1.3 + Math.sin(angle) * 1.5;
      pPos[i * 3 + 2] = (Math.random() - 0.5) * 0.3;

      // Half Red (oxygenated), Half Blue (deoxygenated)
      if (i < count / 2) {
        pCol[i * 3] = 0.95; pCol[i * 3 + 1] = 0.15; pCol[i * 3 + 2] = 0.2;
      } else {
        pCol[i * 3] = 0.15; pCol[i * 3 + 1] = 0.35; pCol[i * 3 + 2] = 0.95;
      }
    }

    pGeo.setAttribute("position", new THREE.BufferAttribute(pPos, 3));
    pGeo.setAttribute("color", new THREE.BufferAttribute(pCol, 3));

    const pMat = new THREE.PointsMaterial({
      size: 0.1,
      vertexColors: true,
      transparent: true,
      opacity: 0.85,
    });
    const blood = new THREE.Points(pGeo, pMat);
    scene.add(blood);
    bloodParticles.current = blood;

    let animId: number;
    let clock = new THREE.Clock();
    const animate = () => {
      animId = requestAnimationFrame(animate);
      const t = clock.getElapsedTime();
      if (bloodParticles.current) {
        bloodParticles.current.rotation.z = -t * 1.5;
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

  const triggerBeat = () => {
    sounds.playHeartbeat();
    if (onStepComplete) onStepComplete();
    sounds.playSuccess();
    if (onComplete) onComplete();
  };

  return (
    <div className="relative w-full h-full flex flex-col justify-between overflow-hidden bg-gradient-to-b from-slate-50 to-white select-none">
      <div ref={mountRef} className="w-full flex-1 min-h-[320px]" />

      <div className="p-4 bg-white/95 backdrop-blur-md border-t border-slate-200/80 flex items-center justify-between gap-3 shrink-0">
        <span className="text-xs font-bold text-slate-700">
          Red Blood Cells carry fresh Oxygen from Lungs; Blue Blood returns CO₂ to be exhaled
        </span>

        <button
          onClick={triggerBeat}
          className="px-5 py-2.5 rounded-2xl text-xs font-black bg-rose-600 hover:bg-rose-700 text-white shadow-md shadow-rose-200 cursor-pointer hover:scale-105 active:scale-95 transition-all flex items-center gap-2"
        >
          <Heart className="w-4 h-4 fill-current" />
          <span>Pump Cardiac Chamber</span>
        </button>
      </div>
    </div>
  );
};

// ==========================================
// 3. 3D PLANT GROWTH SIMULATION
// ==========================================
const PlantGrowth3DSimulation: React.FC<{
  lang: LanguageCode;
  onComplete?: () => void;
  onStepComplete?: () => void;
}> = ({ onComplete, onStepComplete }) => {
  const mountRef = useRef<HTMLDivElement>(null);
  const [water, setWater] = useState(20); // 0..100%
  const [sunlight, setSunlight] = useState(30); // 0..100% (student raises >= 50% for Step 2)
  const [growth, setGrowth] = useState(0); // 0..100%
  const [isAutoGrowing, setIsAutoGrowing] = useState(true);

  const stateRef = useRef({ water: 20, sunlight: 30, growth: 0, isAutoGrowing: true, waterBurst: 0 });
  stateRef.current.sunlight = sunlight;
  stateRef.current.isAutoGrowing = isAutoGrowing;
  const completedRef = useRef(false);

  const growthStage: 1 | 2 | 3 | 4 =
    growth < 25 ? 1 : growth < 55 ? 2 : growth < 85 ? 3 : 4;
  const dayCount = Math.max(1, Math.round((growth / 100) * 30));

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth || 600;
    const height = container.clientHeight || 450;

    const scene = new THREE.Scene();
    const aspect = width / height;
    const camZ = aspect < 1.5 ? 8.4 * (1.5 / Math.max(0.7, aspect)) : 8.4;
    const camera = new THREE.PerspectiveCamera(45, aspect, 0.1, 50);
    camera.position.set(0, 3.4, camZ);
    camera.lookAt(0, 2.45, 0);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    container.appendChild(renderer.domElement);

    const ambLight = new THREE.AmbientLight(0xfffbeb, 1.4);
    scene.add(ambLight);
    const sunLight = new THREE.DirectionalLight(0xfff7ed, 2.0);
    sunLight.position.set(4, 7, 5);
    scene.add(sunLight);

    // 3D Terracotta Flower Pot + Rim
    const potMat = new THREE.MeshStandardMaterial({ color: 0xc2410c, roughness: 0.78 });
    const pot = new THREE.Mesh(new THREE.CylinderGeometry(1.2, 0.88, 1.55, 28), potMat);
    pot.position.set(0, 0.78, 0);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(1.22, 0.09, 12, 28), potMat);
    rim.rotation.x = Math.PI / 2;
    rim.position.set(0, 1.55, 0);
    scene.add(pot, rim);

    // 3D Soil (darkens with moisture)
    const soilMat = new THREE.MeshStandardMaterial({ color: 0x5c2d0c, roughness: 0.92 });
    const soil = new THREE.Mesh(new THREE.CylinderGeometry(1.14, 1.14, 0.12, 28), soilMat);
    soil.position.set(0, 1.54, 0);
    scene.add(soil);

    // 3D Seed (visible during germination)
    const seed = new THREE.Mesh(
      new THREE.SphereGeometry(0.14, 14, 12),
      new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.65 })
    );
    seed.scale.set(0.75, 1.25, 0.65);
    seed.position.set(0, 1.63, 0);
    scene.add(seed);

    // 3D Plant Root Group (sways gently)
    const plantGroup = new THREE.Group();
    plantGroup.position.set(0, 1.58, 0);
    scene.add(plantGroup);

    // Growing Green Stem
    const stem = new THREE.Mesh(
      new THREE.CylinderGeometry(0.065, 0.1, 2.2, 16),
      new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.45 })
    );
    plantGroup.add(stem);

    // 4 Unfurling Leaves
    const leafMat = new THREE.MeshStandardMaterial({ color: 0x22c55e, roughness: 0.38 });
    const leaves = [
      { y: 0.55, dir: -1, rotY: 0.2 },
      { y: 0.78, dir: 1, rotY: -0.2 },
      { y: 1.2, dir: -1, rotY: 0.9 },
      { y: 1.45, dir: 1, rotY: -0.9 },
    ].map((cfg) => {
      const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.32, 14, 12), leafMat);
      leaf.scale.set(1.35, 0.14, 0.65);
      leaf.userData = cfg;
      plantGroup.add(leaf);
      return leaf;
    });

    // 16-Petal Blossoming Sunflower Head
    const flower = new THREE.Group();
    const center = new THREE.Mesh(
      new THREE.SphereGeometry(0.34, 18, 16),
      new THREE.MeshStandardMaterial({ color: 0x451a03, roughness: 0.85 })
    );
    center.scale.set(1, 1, 0.45);
    flower.add(center);

    const petalMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.3 });
    for (let i = 0; i < 16; i++) {
      const angle = (i / 16) * Math.PI * 2;
      const petal = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 8), petalMat);
      petal.scale.set(1.4, 0.42, 0.18);
      petal.position.set(Math.cos(angle) * 0.48, Math.sin(angle) * 0.48, 0);
      petal.rotation.z = angle;
      flower.add(petal);
    }
    plantGroup.add(flower);

    // Realistic 3D Glowing Sun with solar plasma texture + soft radial corona halo
    const sunOrb = new THREE.Group();
    sunOrb.position.set(2.1, 4.7, -1.5);

    // Procedural Solar Plasma Surface Texture
    const sunSurfCanvas = document.createElement("canvas");
    sunSurfCanvas.width = 256;
    sunSurfCanvas.height = 128;
    const ssCtx = sunSurfCanvas.getContext("2d")!;
    const baseGrad = ssCtx.createLinearGradient(0, 0, 0, 128);
    baseGrad.addColorStop(0, "#fff7ed");
    baseGrad.addColorStop(0.5, "#fde047");
    baseGrad.addColorStop(1, "#f97316");
    ssCtx.fillStyle = baseGrad;
    ssCtx.fillRect(0, 0, 256, 128);
    for (let i = 0; i < 160; i++) {
      const x = (i * 37) % 256;
      const y = (i * 23) % 128;
      const r = 3 + (i % 8);
      const g = ssCtx.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, i % 3 === 0 ? "rgba(255,255,240,0.85)" : "rgba(249,115,22,0.45)");
      g.addColorStop(1, "rgba(253,224,71,0)");
      ssCtx.fillStyle = g;
      ssCtx.beginPath();
      ssCtx.arc(x, y, r, 0, Math.PI * 2);
      ssCtx.fill();
    }
    const sunSurfTex = new THREE.CanvasTexture(sunSurfCanvas);
    const sunCore = new THREE.Mesh(
      new THREE.SphereGeometry(0.46, 32, 24),
      new THREE.MeshBasicMaterial({ map: sunSurfTex })
    );
    sunOrb.add(sunCore);

    // Soft Radial Corona Halo Sprite
    const coronaCanvas = document.createElement("canvas");
    coronaCanvas.width = 256;
    coronaCanvas.height = 256;
    const cCtx = coronaCanvas.getContext("2d")!;
    const cGrad = cCtx.createRadialGradient(128, 128, 22, 128, 128, 128);
    cGrad.addColorStop(0, "rgba(255, 251, 235, 0.95)");
    cGrad.addColorStop(0.28, "rgba(253, 224, 71, 0.7)");
    cGrad.addColorStop(0.58, "rgba(251, 146, 60, 0.28)");
    cGrad.addColorStop(1, "rgba(251, 146, 60, 0)");
    cCtx.fillStyle = cGrad;
    cCtx.fillRect(0, 0, 256, 256);
    const coronaTex = new THREE.CanvasTexture(coronaCanvas);
    const coronaSprite = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: coronaTex,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      })
    );
    coronaSprite.scale.set(2.3, 2.3, 1);
    sunOrb.add(coronaSprite);
    scene.add(sunOrb);

    // 3D Falling Water Droplets (animated burst when user clicks Add Water)
    const dropGeo = new THREE.SphereGeometry(0.06, 10, 10);
    const dropMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.1, metalness: 0.1 });
    const droplets = Array.from({ length: 14 }, (_, i) => {
      const m = new THREE.Mesh(dropGeo, dropMat);
      m.visible = false;
      m.userData = {
        x: ((i % 5) - 2) * 0.22,
        z: (Math.floor(i / 5) - 1) * 0.22,
        phase: (i * 0.17) % 1,
      };
      scene.add(m);
      return m;
    });

    const clock = new THREE.Clock();
    // Crisp 3D Sprite Labels directly inside the scene (CO2, H2O, O2, Phloem/Glucose)
    const labelTextures: THREE.CanvasTexture[] = [];
    const makeLabel = (text: string, bg: string, pos: [number, number, number]) => {
      const c = document.createElement("canvas");
      c.width = 256;
      c.height = 64;
      const ctx = c.getContext("2d")!;
      ctx.fillStyle = bg;
      ctx.beginPath();
      ctx.roundRect(4, 8, 248, 48, 24);
      ctx.fill();
      ctx.fillStyle = "#ffffff";
      ctx.font = "900 22px system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(text, 128, 32);
      const tex = new THREE.CanvasTexture(c);
      tex.colorSpace = THREE.SRGBColorSpace;
      labelTextures.push(tex);
      const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true }));
      sp.position.set(...pos);
      sp.scale.set(1.35, 0.34, 1);
      scene.add(sp);
      return sp;
    };

    const co2Label = makeLabel("CO₂ (Air)", "#475569", [-1.95, 2.35, 0.3]);
    const h2oLabel = makeLabel("H₂O (Roots)", "#0284c7", [-1.25, -0.15, 1.2]);
    const o2Label = makeLabel("O₂ (Air)", "#0891b2", [0.1, 3.35, 0.3]);
    const phloemLabel = makeLabel("Glucose (Phloem)", "#d97706", [1.35, 0.75, 0.4]);
    o2Label.visible = false;
    phloemLabel.visible = false;

    let animId = 0;
    let lastTick = 0;

    const animate = () => {
      animId = requestAnimationFrame(animate);
      const dt = Math.min(clock.getDelta(), 0.05);
      const t = clock.getElapsedTime();
      const s = stateRef.current;

      // Update lighting, 3D Sun orb & soil moisture
      sunLight.intensity = 0.6 + (s.sunlight / 100) * 2.2;
      sunOrb.scale.setScalar(0.55 + (s.sunlight / 100) * 0.65);
      sunOrb.visible = s.sunlight > 5;
      soilMat.color.setHSL(0.07, 0.72, 0.24 - (s.water / 100) * 0.12);

      // Animate 3D falling water droplets when watering
      if (s.waterBurst > 0) {
        s.waterBurst = Math.max(0, s.waterBurst - dt);
        droplets.forEach((d) => {
          d.visible = true;
          const u = d.userData as { x: number; z: number; phase: number };
          const fall = ((t * 2.4 + u.phase) % 1);
          d.position.set(u.x, 3.4 - fall * 1.85, u.z);
        });
      } else {
        droplets.forEach((d) => {
          d.visible = false;
        });
      }

      // Continuous biological growth when BOTH water (>=25%) & sunlight (>=50%) are met
      if (s.isAutoGrowing && s.growth < 100 && s.water >= 25 && s.sunlight >= 50) {
        const rate = 9.0 * (s.water / 100) * (s.sunlight / 100);
        const nextGrowth = Math.min(100, s.growth + dt * rate);
        const nextWater = Math.max(0, s.water - dt * 1.2);
        stateRef.current.growth = nextGrowth;
        stateRef.current.water = nextWater;
        if (t - lastTick > 0.15) {
          lastTick = t;
          setGrowth(Math.round(nextGrowth));
          setWater(Math.round(nextWater));
        }
        if (nextGrowth >= 100 && !completedRef.current) {
          completedRef.current = true;
          sounds.playSuccess();
          onComplete?.();
        }
      }

      const gNorm = stateRef.current.growth / 100;
      seed.visible = gNorm < 0.2;

      // Smooth stem height
      const stemH = Math.max(0.04, gNorm * 2.2);
      stem.scale.set(0.6 + gNorm * 0.4, stemH / 2.2, 0.6 + gNorm * 0.4);
      stem.position.y = stemH / 2;

      // Smooth leaf unfurling
      leaves.forEach((leaf, idx) => {
        const threshold = 0.2 + idx * 0.15;
        const lf = THREE.MathUtils.clamp((gNorm - threshold) / 0.2, 0, 1);
        leaf.visible = lf > 0.02;
        const { y, dir, rotY } = leaf.userData as { y: number; dir: number; rotY: number };
        leaf.position.set(dir * 0.34 * lf, Math.min(stemH * 0.85, y), 0);
        leaf.rotation.set(0, rotY, dir * (0.35 - 0.15 * lf));
        leaf.scale.set(1.35 * lf, 0.14 * lf, 0.65 * lf);
      });

      // Smooth sunflower bloom
      const bloom = THREE.MathUtils.clamp((gNorm - 0.68) / 0.32, 0, 1);
      flower.visible = bloom > 0.02;
      flower.position.set(0, stemH, 0.05);
      flower.scale.setScalar(Math.max(0.01, bloom));
      flower.rotation.y = Math.sin(t * 1.2) * 0.08;

      // Gentle breeze sway
      plantGroup.rotation.z = Math.sin(t * 1.5) * 0.03 * gNorm;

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
  }, [onComplete]);

  const addWater = () => {
    sounds.playBubbles();
    const nextW = Math.min(100, stateRef.current.water + 40);
    stateRef.current.water = nextW;
    stateRef.current.waterBurst = 1.4; // trigger 1.4s 3D falling water droplet shower
    setWater(Math.round(nextW));
    onStepComplete?.();
  };

  const resetPlant = () => {
    sounds.playPop();
    completedRef.current = false;
    stateRef.current.growth = 0;
    stateRef.current.water = 20;
    stateRef.current.sunlight = 30;
    setGrowth(0);
    setWater(20);
    setSunlight(30);
    setIsAutoGrowing(true);
  };

  const reqWatered = water >= 30 || growth >= 25;
  const reqSun = sunlight >= 50;
  const reqSprout = growth >= 50;
  const reqBloom = growth >= 100;

  return (
    <div className="relative w-full h-full flex flex-col justify-between overflow-hidden bg-gradient-to-b from-sky-50 to-white select-none">
      <div className="relative flex-1 min-h-[260px] sm:min-h-[320px] lg:min-h-0">
        <div ref={mountRef} className="w-full h-full" />
        {/* Live Growth & Requirements Checklist HUD */}
        <div className="hidden md:block absolute top-3 left-3 z-10 rounded-2xl bg-white/92 backdrop-blur-md border border-emerald-200 shadow-md px-3.5 py-2.5 w-64 space-y-2">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-display font-extrabold text-emerald-950">
              Day {dayCount} • {growth}%
            </span>
            <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-extrabold">
              {growthStage === 1 ? "Seed" : growthStage === 2 ? "Sprout" : growthStage === 3 ? "Leaves" : "Full Bloom!"}
            </span>
          </div>
          <div className="h-2 w-full rounded-full bg-emerald-100 overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-emerald-500 to-lime-500 transition-all duration-200"
              style={{ width: `${growth}%` }}
            />
          </div>
          <div className="space-y-1 text-[11px] font-bold">
            <div className={reqWatered ? "text-emerald-700" : "text-slate-600"}>
              {reqWatered ? "✅" : "⬜"} 1. Water the soil (Moisture: {water}%)
            </div>
            <div className={reqSun ? "text-emerald-700" : "text-slate-600"}>
              {reqSun ? "✅" : "⬜"} 2. Set Sunlight ≥ 50% ({sunlight}%)
            </div>
            <div className={reqSprout ? "text-emerald-700" : "text-slate-600"}>
              {reqSprout ? "✅" : "⬜"} 3. Grow Stem &amp; Leaves (50%)
            </div>
            <div className={reqBloom ? "text-emerald-700" : "text-slate-600"}>
              {reqBloom ? "✅" : "⬜"} 4. Reach Full Sunflower Bloom (100%)
            </div>
          </div>
          {growth >= 100 ? (
            <div className="text-[11px] font-extrabold text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-xl px-2.5 py-1.5">
              🎉 Complete! Your seed grew into a full Sunflower!
            </div>
          ) : water < 25 ? (
            <button
              onClick={addWater}
              className="w-full py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-extrabold cursor-pointer flex items-center justify-center gap-1.5 shadow-xs"
            >
              <Droplets className="w-3.5 h-3.5" />
              <span>Add Water Now (+40%)</span>
            </button>
          ) : sunlight < 50 ? (
            <div className="text-[10.5px] font-extrabold text-amber-800 bg-amber-50 border border-amber-200 rounded-xl px-2.5 py-1.5">
              ☀️ Next: Drag the Sunlight slider below to ≥ 50%!
            </div>
          ) : (
            <div className="text-[10.5px] font-bold text-sky-800 bg-sky-50 border border-sky-200 rounded-xl px-2.5 py-1.5">
              🌱 Growing! Keep soil moist until 100% Bloom.
            </div>
          )}
        </div>
      </div>

      {/* Interactive Controls */}
      <div className="p-3.5 bg-white/95 backdrop-blur-md border-t border-slate-200/80 flex flex-wrap items-center justify-between gap-3 shrink-0">
        <div className="flex items-center gap-2 text-xs font-bold text-slate-700">
          <Sun className="w-4 h-4 text-amber-500" />
          <span>Sunlight</span>
          <input
            type="range"
            min={0}
            max={100}
            value={sunlight}
            onChange={(e) => setSunlight(Number(e.target.value))}
            className="w-24 accent-amber-500 cursor-pointer"
          />
          <span className="w-8 text-[11px]">{sunlight}%</span>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setIsAutoGrowing((v) => !v)}
            className="px-3 py-2 rounded-2xl text-xs font-bold bg-slate-100 hover:bg-slate-200 text-slate-700 cursor-pointer"
          >
            {isAutoGrowing ? "Pause" : "Resume"}
          </button>
          <button
            onClick={resetPlant}
            className="px-3 py-2 rounded-2xl text-xs font-bold bg-slate-100 hover:bg-slate-200 text-slate-700 cursor-pointer"
          >
            Reset
          </button>
          <button
            onClick={addWater}
            className="px-4 py-2 rounded-2xl text-xs font-black bg-emerald-600 hover:bg-emerald-700 text-white shadow-md shadow-emerald-200 cursor-pointer hover:scale-105 active:scale-95 transition-all flex items-center gap-1.5"
          >
            <Droplets className="w-4 h-4" />
            <span>Add Water (+35%)</span>
          </button>
        </div>
      </div>
    </div>
  );
};

// ==========================================
// 4. 3D PHOTOSYNTHESIS FACTORY SIMULATION
// ==========================================
const Photosynthesis3DSimulation: React.FC<{
  lang: LanguageCode;
  onComplete?: () => void;
  onStepComplete?: () => void;
}> = ({ onComplete, onStepComplete }) => {
  const mountRef = useRef<HTMLDivElement>(null);
  const [co2, setCo2] = useState(0); // target 6
  const [h2o, setH2o] = useState(0); // target 6
  const [sunlight, setSunlight] = useState(30); // target >= 50%
  const [isReacting, setIsReacting] = useState(false);
  const [glucoseCount, setGlucoseCount] = useState(0);

  const simRef = useRef({ co2: 0, h2o: 0, sunlight: 30, isReacting: false });
  simRef.current = { co2, h2o, sunlight, isReacting };

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth || 600;
    const height = container.clientHeight || 450;

    const scene = new THREE.Scene();
    const aspect = width / height;
    const camZ = aspect < 1.5 ? 6.6 * (1.5 / Math.max(0.7, aspect)) : 6.6;
    const camera = new THREE.PerspectiveCamera(45, aspect, 0.1, 50);
    camera.position.set(0, 2.4, camZ);
    camera.lookAt(0, 1.4, 0);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    container.appendChild(renderer.domElement);

    scene.add(new THREE.AmbientLight(0xfffbeb, 1.4));
    const sunDir = new THREE.DirectionalLight(0xfff7ed, 2.0);
    sunDir.position.set(4, 7, 5);
    scene.add(sunDir);

    // --- REAL-WORLD 3D PLANT IN TEXTURED LAYERED SOIL ---
    // Procedural Realistic Soil Texture (topsoil humus + pebbles + subsoil)
    const soilCanvas = document.createElement("canvas");
    soilCanvas.width = 256;
    soilCanvas.height = 128;
    const sctx = soilCanvas.getContext("2d")!;
    const sgrad = sctx.createLinearGradient(0, 0, 0, 128);
    sgrad.addColorStop(0, "#3b1d0a");
    sgrad.addColorStop(0.55, "#5c3014");
    sgrad.addColorStop(1, "#7c4724");
    sctx.fillStyle = sgrad;
    sctx.fillRect(0, 0, 256, 128);
    for (let i = 0; i < 420; i++) {
      sctx.fillStyle = i % 3 === 0 ? "rgba(255,230,190,0.18)" : "rgba(20,10,4,0.28)";
      sctx.beginPath();
      sctx.arc((i * 47) % 256, (i * 29) % 128, 1 + (i % 3), 0, Math.PI * 2);
      sctx.fill();
    }
    const soilTex = new THREE.CanvasTexture(soilCanvas);
    soilTex.colorSpace = THREE.SRGBColorSpace;

    // Procedural Veined Leaf Texture
    const leafCanvas = document.createElement("canvas");
    leafCanvas.width = 128;
    leafCanvas.height = 128;
    const lctx = leafCanvas.getContext("2d")!;
    lctx.fillStyle = "#16a34a";
    lctx.fillRect(0, 0, 128, 128);
    lctx.strokeStyle = "#4ade80";
    lctx.lineWidth = 3;
    lctx.beginPath();
    lctx.moveTo(0, 64);
    lctx.lineTo(128, 64);
    lctx.stroke();
    lctx.lineWidth = 1.5;
    for (let x = 20; x < 115; x += 18) {
      lctx.beginPath();
      lctx.moveTo(x, 64);
      lctx.lineTo(x + 14, 30);
      lctx.moveTo(x, 64);
      lctx.lineTo(x + 14, 98);
      lctx.stroke();
    }
    const leafTex = new THREE.CanvasTexture(leafCanvas);
    leafTex.colorSpace = THREE.SRGBColorSpace;

    // Soil Cross-Section Block + Grass Turf Top
    const soilBlock = new THREE.Mesh(
      new THREE.BoxGeometry(5.4, 1.15, 2.2),
      new THREE.MeshStandardMaterial({ map: soilTex, roughness: 0.95 })
    );
    soilBlock.position.set(0, -0.38, 0);
    const grassTop = new THREE.Mesh(
      new THREE.BoxGeometry(5.44, 0.1, 2.24),
      new THREE.MeshStandardMaterial({ color: 0x4d7c0f, roughness: 0.85 })
    );
    grassTop.position.set(0, 0.22, 0);
    scene.add(soilBlock, grassTop);

    // Realistic Branching Root System visible on the front cutaway face of the soil (z ~ 1.12)
    const rootMat = new THREE.MeshStandardMaterial({ color: 0xd6b287, roughness: 0.78 });
    const rootCurves = [
      [new THREE.Vector3(0, 0.18, 0.95), new THREE.Vector3(-0.15, -0.2, 1.12), new THREE.Vector3(-0.55, -0.72, 1.13)],
      [new THREE.Vector3(0, 0.18, 0.95), new THREE.Vector3(0.18, -0.25, 1.12), new THREE.Vector3(0.58, -0.68, 1.13)],
      [new THREE.Vector3(0, 0.18, 0.95), new THREE.Vector3(-0.02, -0.38, 1.12), new THREE.Vector3(0.06, -0.84, 1.13)],
      [new THREE.Vector3(-0.12, -0.15, 1.12), new THREE.Vector3(-0.55, -0.36, 1.13), new THREE.Vector3(-0.92, -0.56, 1.13)],
      [new THREE.Vector3(0.14, -0.18, 1.12), new THREE.Vector3(0.58, -0.34, 1.13), new THREE.Vector3(0.95, -0.54, 1.13)],
    ];
    rootCurves.forEach((pts, idx) => {
      const curve = new THREE.CatmullRomCurve3(pts);
      const rMesh = new THREE.Mesh(new THREE.TubeGeometry(curve, 16, idx < 3 ? 0.038 : 0.022, 8, false), rootMat);
      scene.add(rMesh);
    });

    // Organic Curved Plant Stem
    const stemCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0.2, 0),
      new THREE.Vector3(0.04, 1.0, 0.02),
      new THREE.Vector3(-0.03, 1.8, 0.03),
      new THREE.Vector3(0.02, 2.45, 0.02),
    ]);
    const stem = new THREE.Mesh(
      new THREE.TubeGeometry(stemCurve, 24, 0.075, 14, false),
      new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.48 })
    );
    scene.add(stem);

    // 6 Realistic Veined Green Leaves
    const leafMat = new THREE.MeshStandardMaterial({
      map: leafTex,
      roughness: 0.38,
      emissive: new THREE.Color(0x22c55e),
      emissiveIntensity: 0,
    });
    const leafGroup = new THREE.Group();
    [
      { x: -0.68, y: 1.05, z: 0.12, rz: 0.42, ry: 0.15, s: 1.0 },
      { x: 0.68, y: 1.3, z: 0.1, rz: -0.4, ry: -0.15, s: 1.05 },
      { x: -0.64, y: 1.65, z: 0.14, rz: 0.32, ry: 0.25, s: 0.95 },
      { x: 0.62, y: 1.9, z: 0.12, rz: -0.3, ry: -0.25, s: 0.9 },
      { x: -0.45, y: 2.22, z: 0.1, rz: 0.22, ry: 0.1, s: 0.75 },
      { x: 0.44, y: 2.32, z: 0.1, rz: -0.22, ry: -0.1, s: 0.72 },
    ].forEach((l) => {
      const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.45, 18, 14), leafMat);
      leaf.scale.set(1.55 * l.s, 0.11 * l.s, 0.68 * l.s);
      leaf.position.set(l.x, l.y, l.z);
      leaf.rotation.set(0.12, l.ry, l.rz);
      leafGroup.add(leaf);
    });
    scene.add(leafGroup);

    // 3D Sun Orb + Translucent Sunbeam Cone aimed FROM the Sun DOWN onto the leaves
    const sunOrb = new THREE.Mesh(
      new THREE.SphereGeometry(0.42, 20, 18),
      new THREE.MeshBasicMaterial({ color: 0xfde047 })
    );
    sunOrb.position.set(2.35, 3.1, -0.5);
    const sunBeam = new THREE.Mesh(
      new THREE.ConeGeometry(1.15, 3.2, 20, 1, true),
      new THREE.MeshBasicMaterial({ color: 0xfef08a, transparent: true, opacity: 0.14, side: THREE.DoubleSide, depthWrite: false })
    );
    sunBeam.position.set(1.25, 2.25, -0.2);
    sunBeam.rotation.z = -0.82;
    scene.add(sunOrb, sunBeam);

    // Real-World Flow Molecules:
    // H2O (blue) rises from soil -> roots -> stem -> leaves
    // CO2 (slate) enters leaves from the air
    // O2 (cyan) releases from leaves into the air
    // Glucose (gold) forms in leaves during synthesis
    const molGeo = new THREE.SphereGeometry(0.095, 12, 12);
    const co2Mols = Array.from({ length: 6 }, (_, i) => {
      const m = new THREE.Mesh(molGeo, new THREE.MeshStandardMaterial({ color: 0x64748b }));
      scene.add(m);
      return m;
    });
    const h2oMols = Array.from({ length: 6 }, (_, i) => {
      const m = new THREE.Mesh(molGeo, new THREE.MeshStandardMaterial({ color: 0x0ea5e9 }));
      scene.add(m);
      return m;
    });
    const o2Mols = Array.from({ length: 6 }, (_, i) => {
      const m = new THREE.Mesh(molGeo, new THREE.MeshStandardMaterial({ color: 0x22d3ee, emissive: 0x06b6d4, emissiveIntensity: 0.35 }));
      m.visible = false;
      scene.add(m);
      return m;
    });
    // Glucose (golden phloem flow) travels DOWN the stem from leaves to roots (stored as starch)
    const glucoseMols = Array.from({ length: 4 }, () => {
      const m = new THREE.Mesh(
        new THREE.SphereGeometry(0.075, 10, 10),
        new THREE.MeshStandardMaterial({ color: 0xfacc15, emissive: 0xeab308, emissiveIntensity: 0.4 })
      );
      m.visible = false;
      scene.add(m);
      return m;
    });

    // Crisp 3D Sprite Labels directly inside the scene (CO2, H2O, O2, Phloem/Glucose)
    const labelTextures: THREE.CanvasTexture[] = [];
    const makeLabel = (text: string, bg: string, pos: [number, number, number]) => {
      const c = document.createElement("canvas");
      c.width = 256;
      c.height = 64;
      const ctx = c.getContext("2d")!;
      ctx.fillStyle = bg;
      ctx.beginPath();
      ctx.roundRect(4, 8, 248, 48, 24);
      ctx.fill();
      ctx.fillStyle = "#ffffff";
      ctx.font = "900 22px system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(text, 128, 32);
      const tex = new THREE.CanvasTexture(c);
      tex.colorSpace = THREE.SRGBColorSpace;
      labelTextures.push(tex);
      const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true }));
      sp.position.set(...pos);
      sp.scale.set(1.35, 0.34, 1);
      scene.add(sp);
      return sp;
    };

    const co2Label = makeLabel("CO₂ (Air)", "#475569", [-1.95, 2.35, 0.3]);
    const h2oLabel = makeLabel("H₂O (Roots)", "#0284c7", [-1.25, -0.15, 1.2]);
    const o2Label = makeLabel("O₂ (Air)", "#0891b2", [0.1, 3.35, 0.3]);
    const phloemLabel = makeLabel("Glucose (Phloem)", "#d97706", [1.35, 0.75, 0.4]);
    o2Label.visible = false;
    phloemLabel.visible = false;

    let animId = 0;
    const clock = new THREE.Clock();
    const animate = () => {
      animId = requestAnimationFrame(animate);
      const t = clock.getElapsedTime();
      const s = simRef.current;

      sunDir.intensity = 0.6 + (s.sunlight / 100) * 2.2;
      sunOrb.scale.setScalar(0.5 + (s.sunlight / 100) * 0.65);
      sunBeam.visible = s.sunlight >= 20;
      (sunBeam.material as THREE.MeshBasicMaterial).opacity = 0.04 + (s.sunlight / 100) * 0.18;
      leafMat.emissiveIntensity = s.isReacting ? 0.18 + 0.08 * Math.sin(t * 3) : 0;
      leafGroup.rotation.z = Math.sin(t * 1.4) * 0.03;

      // CO2 enters leaves from the left air
      co2Mols.forEach((m, i) => {
        m.visible = i < s.co2;
        const p = (t * 0.55 + i * 0.16) % 1;
        m.position.set(-2.6 + p * 1.9, 1.65 + (i % 3) * 0.28, 0.2);
      });
      // H2O travels UP from soil -> roots -> stem -> leaves
      h2oMols.forEach((m, i) => {
        m.visible = i < s.h2o;
        const p = (t * 0.6 + i * 0.16) % 1;
        m.position.set(Math.sin(t * 2 + i) * 0.08, -0.35 + p * 2.25, 0.18);
      });
      // O2 releases UP from leaves into the air when reacting
      o2Mols.forEach((m, i) => {
        m.visible = s.isReacting;
        const p = (t * 0.75 + i * 0.16) % 1;
        m.position.set(-0.5 + (i % 3) * 0.55, 1.95 + p * 1.6, 0.22);
      });
      // Glucose travels DOWN the stem (phloem) from leaves to roots to be stored as starch
      glucoseMols.forEach((m, i) => {
        m.visible = s.isReacting;
        const p = (t * 0.55 + i * 0.25) % 1;
        m.position.set(0.08 + Math.sin(t * 2 + i) * 0.03, 2.0 - p * 2.1, 0.16);
      });
      co2Label.visible = s.co2 > 0;
      h2oLabel.visible = s.h2o > 0;
      o2Label.visible = s.isReacting;
      phloemLabel.visible = s.isReacting;

      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(animId);
      soilTex.dispose();
      leafTex.dispose();
      labelTextures.forEach((tx) => tx.dispose());
      molGeo.dispose();
      renderer.dispose();
      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  const readyToSynthesize = co2 >= 6 && h2o >= 6 && sunlight >= 50;

  const triggerReaction = () => {
    if (!readyToSynthesize || isReacting) {
      sounds.playWarning?.();
      return;
    }
    sounds.playBubbles();
    setIsReacting(true);
    setGlucoseCount((g) => g + 1);
    onStepComplete?.();
    setTimeout(() => {
      sounds.playSuccess();
      onComplete?.();
    }, 900);
    setTimeout(() => {
      setIsReacting(false);
    }, 2400);
  };

  const resetFactory = () => {
    sounds.playPop();
    setCo2(0);
    setH2o(0);
    setSunlight(30);
    setIsReacting(false);
  };

  return (
    <div className="relative w-full h-full flex flex-col justify-between overflow-hidden bg-gradient-to-b from-emerald-50/70 to-white select-none">
      <div className="relative flex-1 min-h-[260px] sm:min-h-[320px] lg:min-h-0">
        <div ref={mountRef} className="w-full h-full" />
        {/* Live Molecular Requirements HUD */}
        <div className="hidden md:block absolute top-3 left-3 z-10 rounded-2xl bg-white/92 backdrop-blur-md border border-emerald-200 shadow-md px-3.5 py-2.5 w-64 space-y-1.5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-display font-extrabold text-emerald-950">
              Chloroplast Factory
            </span>
            <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[10px] font-extrabold">
              Glucose: {glucoseCount}
            </span>
          </div>
          <div className="space-y-1 text-[11px] font-bold">
            <div className={co2 >= 6 ? "text-emerald-700" : "text-slate-600"}>
              {co2 >= 6 ? "✅" : "⬜"} 1. Add 6 CO₂ ({co2}/6)
            </div>
            <div className={h2o >= 6 ? "text-emerald-700" : "text-slate-600"}>
              {h2o >= 6 ? "✅" : "⬜"} 2. Add 6 H₂O ({h2o}/6)
            </div>
            <div className={sunlight >= 50 ? "text-emerald-700" : "text-slate-600"}>
              {sunlight >= 50 ? "✅" : "⬜"} 3. Sunlight ≥ 50% ({sunlight}%)
            </div>
          </div>
          <p className="text-[10px] font-bold text-slate-600 pt-0.5">
            {isReacting
              ? "🎉 O₂ released to air • Glucose flows down phloem & stores as starch!"
              : readyToSynthesize
              ? "✨ All inputs ready — click Synthesize!"
              : "Add 6 CO₂, 6 H₂O & Sunlight ≥ 50% below."}
          </p>
        </div>
        {/* Top-Right Molecule Legend */}
        <div className="hidden sm:flex flex-col gap-1 absolute top-3 right-3 z-10 rounded-2xl bg-white/90 backdrop-blur-md border border-slate-200 shadow-sm px-3 py-2 text-[10.5px] font-bold text-slate-700">
          <span className="inline-flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-slate-500" /> CO₂ (Air → Leaf)</span>
          <span className="inline-flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-sky-500" /> H₂O (Roots → Stem)</span>
          <span className="inline-flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-cyan-400" /> O₂ (Leaf → Air)</span>
          <span className="inline-flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-amber-400" /> Glucose (Phloem → Roots)</span>
        </div>
      </div>

      {/* Interactive Controls */}
      <div className="p-3 bg-white/95 backdrop-blur-md border-t border-slate-200/80 flex flex-wrap items-center justify-between gap-2 shrink-0">
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            onClick={() => {
              sounds.playPop();
              setCo2((c) => Math.min(6, c + 2));
              onStepComplete?.();
            }}
            className="px-3 py-1.5 rounded-xl text-xs font-bold bg-slate-100 hover:bg-slate-200 text-slate-800 cursor-pointer"
          >
            +2 CO₂ ({co2}/6)
          </button>
          <button
            onClick={() => {
              sounds.playBubbles();
              setH2o((h) => Math.min(6, h + 2));
              onStepComplete?.();
            }}
            className="px-3 py-1.5 rounded-xl text-xs font-bold bg-sky-100 hover:bg-sky-200 text-sky-900 cursor-pointer"
          >
            +2 H₂O ({h2o}/6)
          </button>
          <div className="flex items-center gap-1.5 text-xs font-bold text-slate-700 px-1">
            <Sun className="w-3.5 h-3.5 text-amber-500" />
            <input
              type="range"
              min={0}
              max={100}
              value={sunlight}
              onChange={(e) => {
                const next = Number(e.target.value);
                if (sunlight < 50 && next >= 50) onStepComplete?.();
                setSunlight(next);
              }}
              className="w-20 accent-amber-500 cursor-pointer"
            />
            <span className="text-[11px]">{sunlight}%</span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={resetFactory}
            className="px-3 py-2 rounded-2xl text-xs font-bold bg-slate-100 hover:bg-slate-200 text-slate-700 cursor-pointer"
          >
            Reset
          </button>
          <button
            onClick={triggerReaction}
            disabled={!readyToSynthesize || isReacting}
            className={`px-4 py-2 rounded-2xl text-xs font-black text-white shadow-md transition-all flex items-center gap-1.5 ${
              readyToSynthesize && !isReacting
                ? "bg-emerald-600 hover:bg-emerald-700 cursor-pointer hover:scale-105"
                : "bg-slate-300 cursor-not-allowed"
            }`}
          >
            <Sun className="w-4 h-4 text-amber-200" />
            <span>{isReacting ? "Synthesizing..." : "Synthesize Glucose & O₂"}</span>
          </button>
        </div>
      </div>
    </div>
  );
};

// ==========================================
// 5. 3D MICROSCOPE CELL SIMULATION
// ==========================================
const MicroscopeCell3DSimulation: React.FC<{
  lang: LanguageCode;
  onComplete?: () => void;
  onStepComplete?: () => void;
}> = ({ onComplete, onStepComplete }) => {
  const mountRef = useRef<HTMLDivElement>(null);
  const [cellType, setCellType] = useState<"plant" | "animal">("plant");
  const [zoom, setZoom] = useState<"100x" | "400x" | "1000x">("100x");
  const [focus, setFocus] = useState(50);
  const [stained, setStained] = useState(false);
  const [selectedOrganelle, setSelectedOrganelle] = useState<string>("nucleus");

  const simRef = useRef({ cellType, zoom, stained, selectedOrganelle });
  simRef.current = { cellType, zoom, stained, selectedOrganelle };

  const ORGANELLE_INFO: Record<string, { name: string; presence: string; desc: string }> = {
    cellWall: {
      name: "Cell Wall",
      presence: "Plant Cell Only",
      desc: "Rigid cellulose outer layer that gives plant cells their boxy shape and structural support.",
    },
    membrane: {
      name: "Cell Membrane",
      presence: "Both Plant & Animal",
      desc: "Flexible semi-permeable boundary that controls what enters and leaves the cell.",
    },
    nucleus: {
      name: "Nucleus (DNA)",
      presence: "Both Plant & Animal",
      desc: "Control center of the cell containing genetic instructions (DNA) for growth and division.",
    },
    mitochondria: {
      name: "Mitochondria",
      presence: "Both Plant & Animal",
      desc: "Powerhouse of the cell that converts glucose and oxygen into usable ATP energy.",
    },
    chloroplasts: {
      name: "Chloroplasts",
      presence: "Plant Cell Only",
      desc: "Green chlorophyll-filled organelles that capture sunlight to make food via photosynthesis.",
    },
    vacuole: {
      name: "Central Vacuole",
      presence: "Large in Plant / Small in Animal",
      desc: "Stores water, nutrients, and maintains turgor pressure inside plant cells.",
    },
  };

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth || 600;
    const height = container.clientHeight || 450;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 50);
    camera.position.set(0, 2.2, 6.4);
    camera.lookAt(0, 1.1, 0);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    container.appendChild(renderer.domElement);

    scene.add(new THREE.AmbientLight(0xfffbeb, 1.6));
    const dir = new THREE.DirectionalLight(0xffffff, 2.0);
    dir.position.set(3, 7, 5);
    scene.add(dir);

    const group = new THREE.Group();
    group.position.set(0, 1.1, 0);
    scene.add(group);

    // Plant Cell Wall (rigid box)
    const wallMat = new THREE.MeshPhysicalMaterial({
      color: 0x16a34a,
      transparent: true,
      opacity: 0.35,
      roughness: 0.25,
      depthWrite: false,
    });
    const plantWall = new THREE.Mesh(new THREE.BoxGeometry(2.8, 2.1, 1.2), wallMat);
    group.add(plantWall);

    // Animal Cell Membrane (flexible rounded sphere)
    const memMat = new THREE.MeshPhysicalMaterial({
      color: 0xf472b6,
      transparent: true,
      opacity: 0.32,
      roughness: 0.2,
      depthWrite: false,
    });
    const animalMembrane = new THREE.Mesh(new THREE.SphereGeometry(1.45, 28, 22), memMat);
    animalMembrane.scale.set(1.15, 0.9, 0.72);
    group.add(animalMembrane);

    // Nucleus (DNA)
    const nucMat = new THREE.MeshStandardMaterial({ color: 0x7c3aed, roughness: 0.35, emissive: 0x7c3aed, emissiveIntensity: 0.1 });
    const nucleus = new THREE.Mesh(new THREE.SphereGeometry(0.46, 22, 18), nucMat);
    nucleus.position.set(-0.25, 0.15, 0.1);
    group.add(nucleus);

    // Central Vacuole (large in plant, small in animal)
    const vacMat = new THREE.MeshPhysicalMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.5, roughness: 0.15 });
    const vacuole = new THREE.Mesh(new THREE.SphereGeometry(0.55, 20, 16), vacMat);
    vacuole.position.set(0.55, -0.15, -0.05);
    group.add(vacuole);

    // Mitochondria (orange bean-shaped)
    const mitoMat = new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.35, emissive: 0xf97316, emissiveIntensity: 0.1 });
    [
      [-0.85, -0.45, 0.2],
      [0.25, 0.65, 0.15],
      [0.85, 0.45, -0.1],
    ].forEach(([x, y, z]) => {
      const m = new THREE.Mesh(new THREE.CapsuleGeometry(0.11, 0.24, 8, 12), mitoMat);
      m.position.set(x, y, z);
      m.rotation.z = 0.6;
      group.add(m);
    });

    // Chloroplasts (plant only)
    const chloroMat = new THREE.MeshStandardMaterial({ color: 0x22c55e, roughness: 0.3, emissive: 0x22c55e, emissiveIntensity: 0.1 });
    const chloros = [
      [-0.9, 0.55, 0.15],
      [0.95, -0.5, 0.15],
      [-0.1, -0.68, 0.2],
    ].map(([x, y, z]) => {
      const m = new THREE.Mesh(new THREE.SphereGeometry(0.18, 14, 12), chloroMat);
      m.scale.set(1.5, 0.7, 0.7);
      m.position.set(x, y, z);
      group.add(m);
      return m;
    });

    let animId = 0;
    const clock = new THREE.Clock();
    const animate = () => {
      animId = requestAnimationFrame(animate);
      const t = clock.getElapsedTime();
      const s = simRef.current;

      const isPlant = s.cellType === "plant";
      plantWall.visible = isPlant;
      animalMembrane.visible = !isPlant;
      chloros.forEach((c) => {
        c.visible = isPlant;
      });
      vacuole.scale.setScalar(isPlant ? 1.0 : 0.38);

      nucMat.color.setHex(s.stained ? 0x1d4ed8 : 0x7c3aed);
      wallMat.color.setHex(s.stained ? 0xb45309 : 0x16a34a);

      nucMat.emissiveIntensity = s.selectedOrganelle === "nucleus" ? 0.5 : 0.08;
      mitoMat.emissiveIntensity = s.selectedOrganelle === "mitochondria" ? 0.5 : 0.08;
      chloroMat.emissiveIntensity = s.selectedOrganelle === "chloroplasts" ? 0.5 : 0.08;

      const targetScale = s.zoom === "100x" ? 0.85 : s.zoom === "400x" ? 1.25 : 1.75;
      group.scale.lerp(new THREE.Vector3(targetScale, targetScale, targetScale), 0.12);
      group.rotation.y = Math.sin(t * 0.4) * 0.35;
      group.rotation.x = Math.cos(t * 0.3) * 0.1;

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

  const changeZoom = (lvl: "100x" | "400x" | "1000x") => {
    sounds.playPop();
    setZoom(lvl);
    onStepComplete?.();
    if (lvl === "1000x") {
      sounds.playSuccess();
      onComplete?.();
    }
  };

  const blurPx = Math.abs(focus - 50) * 0.12;
  const activeOrg = ORGANELLE_INFO[selectedOrganelle] || ORGANELLE_INFO.nucleus;

  return (
    <div className="relative w-full h-full flex flex-col justify-between overflow-hidden bg-gradient-to-b from-slate-900 to-slate-950 select-none">
      <div className="relative flex-1 min-h-[260px] sm:min-h-[320px] lg:min-h-0">
        <div
          ref={mountRef}
          className="w-full h-full transition-[filter] duration-150"
          style={{ filter: `blur(${blurPx.toFixed(1)}px)` }}
        />

        {/* Top-Left Cell Type & Organelle Info HUD */}
        <div className="absolute top-3 left-3 z-10 rounded-2xl bg-slate-900/88 backdrop-blur-md border border-slate-700 shadow-lg px-3.5 py-2.5 w-68 text-white space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-display font-extrabold">
              {cellType === "plant" ? "Plant Cell" : "Animal Cell"} • {zoom}
            </span>
            <span className="px-2 py-0.5 rounded-full bg-blue-500/20 text-blue-300 text-[10px] font-extrabold">
              {blurPx < 0.8 ? "In Focus" : "Adjust Focus"}
            </span>
          </div>
          <p className="text-xs font-bold text-emerald-300">
            {activeOrg.name} <span className="text-slate-400 font-normal">({activeOrg.presence})</span>
          </p>
          <p className="text-[11px] text-slate-300 leading-snug">{activeOrg.desc}</p>
        </div>

        {/* Top-Right Organelle Selector Pills */}
        <div className="hidden sm:flex flex-wrap justify-end gap-1 absolute top-3 right-3 z-10 max-w-xs">
          {Object.entries(ORGANELLE_INFO)
            .filter(([key]) => cellType === "plant" || (key !== "cellWall" && key !== "chloroplasts"))
            .map(([key, info]) => (
              <button
                key={key}
                onClick={() => {
                  sounds.playClick();
                  setSelectedOrganelle(key);
                  onStepComplete?.();
                }}
                className={`px-2.5 py-1 rounded-xl text-[10.5px] font-bold border cursor-pointer ${
                  selectedOrganelle === key
                    ? "bg-emerald-500 text-white border-emerald-400"
                    : "bg-slate-900/80 text-slate-300 border-slate-700 hover:bg-slate-800"
                }`}
              >
                {info.name}
              </button>
            ))}
        </div>
      </div>

      {/* Interactive Microscope Controls Bar */}
      <div className="p-3 bg-slate-900/95 backdrop-blur-md border-t border-slate-800 flex flex-wrap items-center justify-between gap-2 shrink-0 text-white">
        <div className="flex flex-wrap items-center gap-1.5">
          {(["plant", "animal"] as const).map((t) => (
            <button
              key={t}
              onClick={() => {
                sounds.playPop();
                setCellType(t);
                if (t === "animal" && (selectedOrganelle === "cellWall" || selectedOrganelle === "chloroplasts")) {
                  setSelectedOrganelle("nucleus");
                }
                onStepComplete?.();
              }}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold capitalize border cursor-pointer ${
                cellType === t
                  ? "bg-emerald-600 text-white border-emerald-500"
                  : "bg-slate-800 text-slate-300 border-slate-700 hover:bg-slate-700"
              }`}
            >
              {t} Cell
            </button>
          ))}
          <button
            onClick={() => {
              sounds.playPop();
              setStained((s) => !s);
            }}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold border cursor-pointer ${
              stained
                ? "bg-indigo-600 text-white border-indigo-500"
                : "bg-slate-800 text-slate-300 border-slate-700 hover:bg-slate-700"
            }`}
          >
            {stained ? "Stained" : "Apply Stain"}
          </button>
        </div>

        <div className="flex items-center gap-2 text-xs font-bold text-slate-300">
          <span>Focus</span>
          <input
            type="range"
            min={0}
            max={100}
            value={focus}
            onChange={(e) => setFocus(Number(e.target.value))}
            className="w-20 accent-blue-500 cursor-pointer"
          />
        </div>

        <div className="flex items-center gap-1.5">
          {(["100x", "400x", "1000x"] as const).map((lvl) => (
            <button
              key={lvl}
              onClick={() => changeZoom(lvl)}
              className={`px-3 py-1.5 rounded-xl text-xs font-black border transition-all cursor-pointer ${
                zoom === lvl
                  ? "bg-blue-600 text-white border-blue-600 shadow-md shadow-blue-400/40"
                  : "bg-slate-800 border-slate-700 text-slate-300 hover:bg-slate-700"
              }`}
            >
              {lvl}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
