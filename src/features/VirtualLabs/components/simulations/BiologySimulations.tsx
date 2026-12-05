import React, { useState, useEffect, useRef } from "react";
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
    return <HumanBody3DSimulation lang={lang} onComplete={onExperimentComplete} onStepComplete={onStepComplete} />;
  }
  if (experimentId === "bio-heart-circulation") {
    return <HeartCirculation3DSimulation lang={lang} onComplete={onExperimentComplete} onStepComplete={onStepComplete} />;
  }
  if (experimentId === "bio-plant-growth") {
    return <PlantGrowth3DSimulation lang={lang} onComplete={onExperimentComplete} onStepComplete={onStepComplete} />;
  }
  if (experimentId === "bio-photosynthesis") {
    return <Photosynthesis3DSimulation lang={lang} onComplete={onExperimentComplete} onStepComplete={onStepComplete} />;
  }
  if (experimentId === "bio-microscope-cell") {
    return <MicroscopeCell3DSimulation lang={lang} onComplete={onExperimentComplete} onStepComplete={onStepComplete} />;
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
}> = ({ lang, onComplete, onStepComplete }) => {
  const mountRef = useRef<HTMLDivElement>(null);
  const [growthStage, setGrowthStage] = useState<1 | 2 | 3 | 4>(1);

  const stemMesh = useRef<THREE.Mesh | null>(null);
  const flowerGroup = useRef<THREE.Group | null>(null);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth || 600;
    const height = container.clientHeight || 450;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 50);
    camera.position.set(0, 3.0, 6.5);
    camera.lookAt(0, 1.2, 0);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    container.appendChild(renderer.domElement);

    scene.add(new THREE.AmbientLight(0xfffbeb, 1.8));
    const dir = new THREE.DirectionalLight(0xffffff, 2.0);
    dir.position.set(4, 7, 5);
    scene.add(dir);

    // 3D Terracotta Flower Pot
    const potGeo = new THREE.CylinderGeometry(1.2, 0.9, 1.6, 24);
    const potMat = new THREE.MeshStandardMaterial({ color: 0xc2410c, roughness: 0.8 });
    const pot = new THREE.Mesh(potGeo, potMat);
    pot.position.set(0, 0.8, 0);
    scene.add(pot);

    // 3D Soil
    const soil = new THREE.Mesh(
      new THREE.CylinderGeometry(1.15, 1.15, 0.1, 24),
      new THREE.MeshStandardMaterial({ color: 0x451a03, roughness: 0.9 })
    );
    soil.position.set(0, 1.6, 0);
    scene.add(soil);

    // 3D Sprouting Green Stem
    const stemGeo = new THREE.CylinderGeometry(0.08, 0.1, 2.0, 16);
    const stemMat = new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.4 });
    const stem = new THREE.Mesh(stemGeo, stemMat);
    stem.position.set(0, 2.6, 0);
    stem.scale.set(1, 0.1, 1);
    scene.add(stem);
    stemMesh.current = stem;

    // 3D Blossoming Sunflower Head
    const flower = new THREE.Group();
    const center = new THREE.Mesh(
      new THREE.SphereGeometry(0.35, 16, 16),
      new THREE.MeshStandardMaterial({ color: 0x78350f })
    );
    flower.add(center);

    // 8 Petals
    const petalMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.3 });
    for (let i = 0; i < 8; i++) {
      const angle = (i / 8) * Math.PI * 2;
      const petal = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.15, 0.05), petalMat);
      petal.position.set(Math.cos(angle) * 0.5, Math.sin(angle) * 0.5, 0);
      petal.rotation.z = angle;
      flower.add(petal);
    }
    flower.position.set(0, 3.6, 0);
    flower.scale.set(0.01, 0.01, 0.01);
    scene.add(flower);
    flowerGroup.current = flower;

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

  const waterPlant = () => {
    sounds.playBubbles();
    const next = Math.min(4, growthStage + 1) as 1 | 2 | 3 | 4;
    setGrowthStage(next);

    if (stemMesh.current) {
      stemMesh.current.scale.set(1, next * 0.25, 1);
      stemMesh.current.position.y = 1.6 + (next * 2.0 * 0.25) / 2;
    }

    if (flowerGroup.current) {
      const flowerScale = next === 4 ? 1.0 : next === 3 ? 0.4 : 0.01;
      flowerGroup.current.scale.set(flowerScale, flowerScale, flowerScale);
      flowerGroup.current.position.y = 1.6 + next * 0.5;
    }

    if (onStepComplete) onStepComplete();
    if (next === 4) {
      sounds.playSuccess();
      if (onComplete) onComplete();
    }
  };

  return (
    <div className="relative w-full h-full flex flex-col justify-between overflow-hidden bg-gradient-to-b from-sky-50 to-white select-none">
      <div ref={mountRef} className="w-full flex-1 min-h-[320px]" />

      <div className="p-4 bg-white/95 backdrop-blur-md border-t border-slate-200/80 flex items-center justify-between gap-3 shrink-0">
        <span className="text-xs font-black text-slate-800">
          Growth Stage: {growthStage === 1 ? "Seed Germination" : growthStage === 2 ? "Early Sprout" : growthStage === 3 ? "Vegetative Stem & Leaves" : "Full Sunflower Bloom! 🌻"}
        </span>

        <button
          onClick={waterPlant}
          className="px-5 py-2.5 rounded-2xl text-xs font-black bg-emerald-600 hover:bg-emerald-700 text-white shadow-md shadow-emerald-200 cursor-pointer hover:scale-105 active:scale-95 transition-all flex items-center gap-2"
        >
          <Droplets className="w-4 h-4" />
          <span>Water & Sun Sprout ({growthStage}/4)</span>
        </button>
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
}> = ({ lang, onComplete, onStepComplete }) => {
  const mountRef = useRef<HTMLDivElement>(null);
  const [isReacting, setIsReacting] = useState(false);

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

    // 3D Giant Chloroplast Organelle
    const chloro = new THREE.Mesh(
      new THREE.SphereGeometry(1.6, 32, 24),
      new THREE.MeshStandardMaterial({
        color: 0x15803d,
        roughness: 0.3,
        transparent: true,
        opacity: 0.88,
      })
    );
    chloro.scale.set(1.4, 0.8, 0.8);
    chloro.position.set(0, 1.3, 0);
    scene.add(chloro);

    let animId: number;
    let clock = new THREE.Clock();
    const animate = () => {
      animId = requestAnimationFrame(animate);
      const t = clock.getElapsedTime();
      chloro.rotation.y = t * 0.4;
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

  const triggerReaction = () => {
    sounds.playBubbles();
    setIsReacting(true);
    if (onStepComplete) onStepComplete();
    setTimeout(() => {
      sounds.playSuccess();
      if (onComplete) onComplete();
    }, 1200);
  };

  return (
    <div className="relative w-full h-full flex flex-col justify-between overflow-hidden bg-gradient-to-b from-slate-50 to-white select-none">
      <div ref={mountRef} className="w-full flex-1 min-h-[320px]" />

      <div className="p-4 bg-white/95 backdrop-blur-md border-t border-slate-200/80 flex items-center justify-between gap-3 shrink-0">
        <span className="text-xs font-bold text-slate-700">
          6 CO₂ + 6 H₂O + Photons ➔ C₆H₁₂O₆ (Glucose Sugar) + 6 O₂ (Pure Oxygen)
        </span>

        <button
          onClick={triggerReaction}
          className="px-5 py-2.5 rounded-2xl text-xs font-black bg-emerald-600 hover:bg-emerald-700 text-white shadow-md shadow-emerald-200 cursor-pointer hover:scale-105 active:scale-95 transition-all flex items-center gap-2"
        >
          <Sun className="w-4 h-4 text-amber-300" />
          <span>{isReacting ? "Synthesizing Glucose & Oxygen..." : "Trigger Photosynthesis"}</span>
        </button>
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
}> = ({ lang, onComplete, onStepComplete }) => {
  const mountRef = useRef<HTMLDivElement>(null);
  const [zoom, setZoom] = useState<"100x" | "400x" | "1000x">("100x");
  const cellGroup = useRef<THREE.Group | null>(null);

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

    scene.add(new THREE.AmbientLight(0xfffbeb, 1.8));
    const dir = new THREE.DirectionalLight(0xffffff, 2.0);
    dir.position.set(3, 7, 5);
    scene.add(dir);

    // 3D Plant Cell Group
    const group = new THREE.Group();

    // 3D Thick Green Cell Wall
    const wall = new THREE.Mesh(
      new THREE.BoxGeometry(2.8, 2.2, 1.2),
      new THREE.MeshStandardMaterial({
        color: 0x16a34a,
        wireframe: false,
        transparent: true,
        opacity: 0.6,
      })
    );
    group.add(wall);

    // 3D Nucleus (Purple Sphere with DNA)
    const nucleus = new THREE.Mesh(
      new THREE.SphereGeometry(0.55, 24, 24),
      new THREE.MeshStandardMaterial({ color: 0x7c3aed, roughness: 0.3 })
    );
    nucleus.position.set(0.4, 0.2, 0);
    group.add(nucleus);

    // 3D Chloroplasts
    for (let i = 0; i < 4; i++) {
      const chloro = new THREE.Mesh(
        new THREE.CapsuleGeometry(0.2, 0.4, 12, 12),
        new THREE.MeshStandardMaterial({ color: 0x22c55e })
      );
      chloro.position.set((i % 2 - 0.5) * 1.5, (Math.floor(i / 2) - 0.5) * 1.0, 0);
      group.add(chloro);
    }

    group.position.set(0, 1.2, 0);
    scene.add(group);
    cellGroup.current = group;

    let animId: number;
    let clock = new THREE.Clock();

    const animate = () => {
      animId = requestAnimationFrame(animate);
      const t = clock.getElapsedTime();
      if (cellGroup.current) {
        cellGroup.current.rotation.y = t * 0.3;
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

  const changeZoom = (lvl: "100x" | "400x" | "1000x") => {
    sounds.playPop();
    setZoom(lvl);

    if (cellGroup.current) {
      const scale = lvl === "100x" ? 0.8 : lvl === "400x" ? 1.3 : 1.9;
      cellGroup.current.scale.set(scale, scale, scale);
    }

    if (onStepComplete) onStepComplete();
    if (lvl === "1000x" && onComplete) {
      sounds.playSuccess();
      onComplete();
    }
  };

  return (
    <div className="relative w-full h-full flex flex-col justify-between overflow-hidden bg-gradient-to-b from-slate-900 to-slate-950 select-none">
      <div ref={mountRef} className="w-full flex-1 min-h-[320px]" />

      <div className="p-4 bg-slate-900/95 backdrop-blur-md border-t border-slate-800 flex items-center justify-between gap-3 shrink-0">
        <span className="text-xs font-bold text-slate-300">
          Electron Microscope Lens: Identifying Cell Wall, Nucleus (DNA), and Chloroplasts
        </span>

        <div className="flex items-center gap-2">
          {(["100x", "400x", "1000x"] as const).map((lvl) => (
            <button
              key={lvl}
              onClick={() => changeZoom(lvl)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-black border transition-all cursor-pointer ${
                zoom === lvl
                  ? "bg-blue-600 text-white border-blue-600 shadow-md shadow-blue-400"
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
