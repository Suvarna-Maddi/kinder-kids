import React, { useState, useEffect, useRef, Suspense } from "react";
import * as THREE from "three";
import { sounds } from "../../utils/soundEffects";
import { LanguageCode } from "../../types";
import { Globe, Sun, Moon, Rocket, RotateCcw } from "lucide-react";

const SolarSystemExperiment = React.lazy(() =>
  import("../experiments/SolarSystem/SolarSystemExperiment").then((m) => ({
    default: m.SolarSystemExperiment,
  }))
);

const EarthRotationExperiment = React.lazy(() =>
  import("../experiments/EarthRotation/EarthRotationExperiment").then((m) => ({
    default: m.EarthRotationExperiment,
  }))
);

const LunarPhasesExperiment = React.lazy(() =>
  import("../experiments/LunarPhases/LunarPhasesExperiment").then((m) => ({
    default: m.LunarPhasesExperiment,
  }))
);

const RocketGravityExperiment = React.lazy(() =>
  import("../experiments/RocketGravity/RocketGravityExperiment").then((m) => ({
    default: m.RocketGravityExperiment,
  }))
);

const SatelliteOrbitExperiment = React.lazy(() =>
  import("../experiments/Space/SatelliteOrbitExperiment").then((m) => ({
    default: m.SatelliteOrbitExperiment,
  }))
);

const AsteroidsCometsExperiment = React.lazy(() =>
  import("../experiments/Space/AsteroidsCometsExperiment").then((m) => ({
    default: m.AsteroidsCometsExperiment,
  }))
);

interface SimProps {
  experimentId: string;
  lang: LanguageCode;
  onStepComplete?: () => void;
  onExperimentComplete?: () => void;
}

export const SpaceSimulations: React.FC<SimProps> = ({
  experimentId,
  lang,
  onStepComplete,
  onExperimentComplete,
}) => {
  if (experimentId === "space-solar-system") {
    return (
      <Suspense
        fallback={
          <div className="w-full h-full flex flex-col items-center justify-center gap-3 text-slate-300 bg-slate-950 font-bold p-8">
            <div className="w-9 h-9 border-4 border-amber-500 border-t-transparent rounded-full animate-spin" />
            <span className="text-xs font-black text-amber-300">Loading 3D Solar System...</span>
          </div>
        }
      >
        <SolarSystemExperiment
          onComplete={onExperimentComplete}
          onStepComplete={onStepComplete}
        />
      </Suspense>
    );
  }
  if (experimentId === "space-earth-rotation") {
    return (
      <Suspense
        fallback={
          <div className="w-full h-full flex flex-col items-center justify-center gap-3 text-slate-300 bg-slate-950 font-bold p-8">
            <div className="w-9 h-9 border-4 border-sky-500 border-t-transparent rounded-full animate-spin" />
            <span className="text-xs font-black text-sky-300">Loading 3D Earth Rotation &amp; Axial Tilt Lab...</span>
          </div>
        }
      >
        <EarthRotationExperiment
          onComplete={onExperimentComplete}
          onStepComplete={onStepComplete}
        />
      </Suspense>
    );
  }
  if (experimentId === "space-moon-phases") {
    return (
      <Suspense
        fallback={
          <div className="w-full h-full flex flex-col items-center justify-center gap-3 text-slate-300 bg-slate-950 font-bold p-8">
            <div className="w-9 h-9 border-4 border-sky-500 border-t-transparent rounded-full animate-spin" />
            <span className="text-xs font-black text-sky-300">Loading 3D Lunar Phases Simulator...</span>
          </div>
        }
      >
        <LunarPhasesExperiment
          onComplete={onExperimentComplete}
          onStepComplete={onStepComplete}
        />
      </Suspense>
    );
  }
  if (experimentId === "space-gravity-rocket") {
    return (
      <Suspense
        fallback={
          <div className="w-full h-full flex flex-col items-center justify-center gap-3 text-slate-300 bg-slate-950 font-bold p-8">
            <div className="w-9 h-9 border-4 border-orange-500 border-t-transparent rounded-full animate-spin" />
            <span className="text-xs font-black text-orange-300">Loading 3D Space Gravity &amp; Rocket Lab...</span>
          </div>
        }
      >
        <RocketGravityExperiment
          onComplete={onExperimentComplete}
          onStepComplete={onStepComplete}
        />
      </Suspense>
    );
  }
  if (experimentId === "space-satellite-orbit") {
    return (
      <Suspense
        fallback={
          <div className="w-full h-full flex flex-col items-center justify-center gap-3 text-slate-300 bg-slate-950 font-bold p-8">
            <div className="w-9 h-9 border-4 border-sky-500 border-t-transparent rounded-full animate-spin" />
            <span className="text-xs font-black text-sky-300">Loading 3D Satellite Orbit &amp; Space Communication...</span>
          </div>
        }
      >
        <SatelliteOrbitExperiment
          onComplete={onExperimentComplete}
          onStepComplete={onStepComplete}
        />
      </Suspense>
    );
  }
  if (experimentId === "space-asteroids-comets") {
    return (
      <Suspense
        fallback={
          <div className="w-full h-full flex flex-col items-center justify-center gap-3 text-slate-300 bg-slate-950 font-bold p-8">
            <div className="w-9 h-9 border-4 border-amber-500 border-t-transparent rounded-full animate-spin" />
            <span className="text-xs font-black text-amber-300">Loading 3D Asteroids, Comets &amp; Impact Simulator...</span>
          </div>
        }
      >
        <AsteroidsCometsExperiment
          onComplete={onExperimentComplete}
          onStepComplete={onStepComplete}
        />
      </Suspense>
    );
  }
  return <div className="p-8 text-center text-slate-500 font-bold">3D Space simulation initializing...</div>;
};

// ==========================================
// 1. 3D SOLAR SYSTEM & 8 PLANETS TOUR
// ==========================================
const SolarSystem3DSimulation: React.FC<{
  lang: LanguageCode;
  onComplete?: () => void;
  onStepComplete?: () => void;
}> = ({ lang, onComplete, onStepComplete }) => {
  const mountRef = useRef<HTMLDivElement>(null);
  const [selectedPlanet, setSelectedPlanet] = useState<string>("Earth");

  const planetsGroup = useRef<THREE.Group | null>(null);

  const planetConfigs = [
    { name: "Mercury", color: 0x94a3b8, size: 0.18, dist: 1.6, speed: 4.0 },
    { name: "Venus", color: 0xf59e0b, size: 0.28, dist: 2.2, speed: 2.8 },
    { name: "Earth", color: 0x38bdf8, size: 0.3, dist: 2.9, speed: 2.0 },
    { name: "Mars", color: 0xef4444, size: 0.22, dist: 3.6, speed: 1.6 },
    { name: "Jupiter", color: 0xd97706, size: 0.65, dist: 4.6, speed: 1.0 },
    { name: "Saturn", color: 0xfacc15, size: 0.55, dist: 5.8, speed: 0.7, hasRings: true },
    { name: "Uranus", color: 0x06b6d4, size: 0.4, dist: 6.8, speed: 0.5 },
    { name: "Neptune", color: 0x3b82f6, size: 0.38, dist: 7.8, speed: 0.35 },
  ];

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth || 600;
    const height = container.clientHeight || 450;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
    camera.position.set(0, 7.5, 11);
    camera.lookAt(0, 0, 0);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    container.appendChild(renderer.domElement);

    // Glowing Central 3D Sun
    const sunGeo = new THREE.SphereGeometry(1.0, 32, 32);
    const sunMat = new THREE.MeshBasicMaterial({ color: 0xfbbf24 });
    const sun = new THREE.Mesh(sunGeo, sunMat);
    scene.add(sun);

    const sunLight = new THREE.PointLight(0xfffbeb, 3.5, 25);
    scene.add(sunLight);
    scene.add(new THREE.AmbientLight(0x1e293b, 1.2));

    // Starfield Background
    const starCount = 300;
    const starGeo = new THREE.BufferGeometry();
    const starPos = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount; i++) {
      starPos[i * 3] = (Math.random() - 0.5) * 40;
      starPos[i * 3 + 1] = (Math.random() - 0.5) * 40;
      starPos[i * 3 + 2] = (Math.random() - 0.5) * 40;
    }
    starGeo.setAttribute("position", new THREE.BufferAttribute(starPos, 3));
    const starMat = new THREE.PointsMaterial({ color: 0xffffff, size: 0.08 });
    scene.add(new THREE.Points(starGeo, starMat));

    // Orbiting Planets Group
    const pGroup = new THREE.Group();
    scene.add(pGroup);
    planetsGroup.current = pGroup;

    // Build Planets & Orbit Rings
    planetConfigs.forEach((p) => {
      // Orbit Ring
      const ringGeo = new THREE.RingGeometry(p.dist - 0.02, p.dist + 0.02, 64);
      const ringMat = new THREE.MeshBasicMaterial({ color: 0x334155, side: THREE.DoubleSide });
      const ring = new THREE.Mesh(ringGeo, ringMat);
      ring.rotation.x = Math.PI / 2;
      scene.add(ring);

      // Planet Mesh
      const mesh = new THREE.Mesh(
        new THREE.SphereGeometry(p.size, 24, 24),
        new THREE.MeshStandardMaterial({ color: p.color, roughness: 0.4 })
      );
      mesh.name = p.name;
      mesh.position.set(p.dist, 0, 0);

      // Saturn Rings
      if (p.hasRings) {
        const sRing = new THREE.Mesh(
          new THREE.RingGeometry(p.size * 1.4, p.size * 2.2, 32),
          new THREE.MeshBasicMaterial({ color: 0xeab308, side: THREE.DoubleSide, transparent: true, opacity: 0.7 })
        );
        sRing.rotation.x = Math.PI / 2.5;
        mesh.add(sRing);
      }

      pGroup.add(mesh);
    });

    let animId: number;
    let clock = new THREE.Clock();

    const animate = () => {
      animId = requestAnimationFrame(animate);
      const t = clock.getElapsedTime();

      // Orbit animation
      if (planetsGroup.current) {
        planetsGroup.current.children.forEach((child, idx) => {
          const cfg = planetConfigs[idx];
          if (cfg) {
            const angle = t * cfg.speed * 0.4;
            child.position.set(Math.cos(angle) * cfg.dist, 0, Math.sin(angle) * cfg.dist);
            child.rotation.y = t * 2.0;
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

  const selectPlanet = (name: string) => {
    sounds.playPop();
    setSelectedPlanet(name);
    if (onStepComplete) onStepComplete();
    sounds.playSuccess();
    if (onComplete) onComplete();
  };

  return (
    <div className="relative w-full h-full flex flex-col justify-between overflow-hidden bg-slate-950 select-none">
      <div ref={mountRef} className="w-full flex-1 min-h-[320px]" />

      <div className="p-3 sm:p-4 bg-slate-900/95 backdrop-blur-md border-t border-slate-800 flex flex-wrap items-center justify-between gap-2 shrink-0">
        <span className="text-xs font-bold text-slate-300">
          Selected Celestial World: <span className="font-black text-amber-400">{selectedPlanet}</span>
        </span>

        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
          {planetConfigs.map((p) => (
            <button
              key={p.name}
              onClick={() => selectPlanet(p.name)}
              className={`px-2.5 py-1 rounded-xl text-xs font-bold transition-all cursor-pointer shrink-0 ${
                selectedPlanet === p.name
                  ? "bg-amber-400 text-slate-950 font-black shadow-xs"
                  : "bg-slate-800 hover:bg-slate-700 text-slate-300"
              }`}
            >
              {p.name}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

// ==========================================
// 2. 3D EARTH ROTATION & AXIAL TILT SIMULATION
// ==========================================
const EarthRotation3DSimulation: React.FC<{
  lang: LanguageCode;
  onComplete?: () => void;
  onStepComplete?: () => void;
}> = ({ lang, onComplete, onStepComplete }) => {
  const mountRef = useRef<HTMLDivElement>(null);
  const [isRotating, setIsRotating] = useState(true);
  const earthMesh = useRef<THREE.Mesh | null>(null);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth || 600;
    const height = container.clientHeight || 450;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 50);
    camera.position.set(0, 1.8, 5.5);
    camera.lookAt(0, 0, 0);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    container.appendChild(renderer.domElement);

    scene.add(new THREE.AmbientLight(0x1e293b, 1.0));

    // Parallel Directional Sunlight from Left
    const sunLight = new THREE.DirectionalLight(0xfffbeb, 3.2);
    sunLight.position.set(-6, 2, 0);
    scene.add(sunLight);

    // 3D Earth Sphere
    const earthGeo = new THREE.SphereGeometry(1.4, 32, 32);
    const earthMat = new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      roughness: 0.6,
    });
    const earth = new THREE.Mesh(earthGeo, earthMat);
    // 23.5 degree axial tilt
    earth.rotation.z = (23.5 * Math.PI) / 180;
    scene.add(earth);
    earthMesh.current = earth;

    // Rotational Axis Rod
    const axisGeo = new THREE.CylinderGeometry(0.04, 0.04, 3.6, 16);
    const axisMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, metalness: 0.8 });
    const axis = new THREE.Mesh(axisGeo, axisMat);
    axis.rotation.z = (23.5 * Math.PI) / 180;
    scene.add(axis);

    let animId: number;
    let clock = new THREE.Clock();

    const animate = () => {
      animId = requestAnimationFrame(animate);
      if (isRotating && earthMesh.current) {
        earthMesh.current.rotation.y += 0.015;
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
  }, [isRotating]);

  const toggleRotation = () => {
    sounds.playPop();
    const next = !isRotating;
    setIsRotating(next);
    if (onStepComplete) onStepComplete();
    sounds.playSuccess();
    if (onComplete) onComplete();
  };

  return (
    <div className="relative w-full h-full flex flex-col justify-between overflow-hidden bg-slate-950 select-none">
      <div ref={mountRef} className="w-full flex-1 min-h-[320px]" />

      <div className="p-4 bg-slate-900/95 backdrop-blur-md border-t border-slate-800 flex items-center justify-between gap-3 shrink-0">
        <span className="text-xs font-bold text-slate-300">
          Earth spins on a 23.5° axial tilt once every 24 hours creating Day & Night
        </span>

        <button
          onClick={toggleRotation}
          className="px-5 py-2.5 rounded-2xl text-xs font-black bg-blue-600 hover:bg-blue-700 text-white shadow-md shadow-blue-400 cursor-pointer hover:scale-105 active:scale-95 transition-all flex items-center gap-2"
        >
          <RotateCcw className="w-4 h-4" />
          <span>{isRotating ? "Pause 24-Hour Diurnal Spin" : "Resume 24-Hour Spin"}</span>
        </button>
      </div>
    </div>
  );
};

// ==========================================
// 3. 3D MOON PHASES SIMULATION
// ==========================================
const MoonPhases3DSimulation: React.FC<{
  lang: LanguageCode;
  onComplete?: () => void;
  onStepComplete?: () => void;
}> = ({ lang, onComplete, onStepComplete }) => {
  const mountRef = useRef<HTMLDivElement>(null);
  const [phaseAngle, setPhaseAngle] = useState(0);

  const moonMesh = useRef<THREE.Mesh | null>(null);

  const phases = [
    { label: "New Moon", angle: 0 },
    { label: "Waxing Crescent", angle: Math.PI / 4 },
    { label: "First Quarter", angle: Math.PI / 2 },
    { label: "Waxing Gibbous", angle: (3 * Math.PI) / 4 },
    { label: "Full Moon", angle: Math.PI },
    { label: "Waning Gibbous", angle: (5 * Math.PI) / 4 },
    { label: "Third Quarter", angle: (3 * Math.PI) / 2 },
    { label: "Waning Crescent", angle: (7 * Math.PI) / 4 },
  ];

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth || 600;
    const height = container.clientHeight || 450;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 50);
    camera.position.set(0, 3.5, 6.5);
    camera.lookAt(0, 0, 0);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    container.appendChild(renderer.domElement);

    scene.add(new THREE.AmbientLight(0x0f172a, 1.0));

    // Parallel Sunlight from the right (+X)
    const sun = new THREE.DirectionalLight(0xfffbeb, 3.5);
    sun.position.set(8, 0, 0);
    scene.add(sun);

    // Central 3D Earth
    const earth = new THREE.Mesh(
      new THREE.SphereGeometry(0.8, 32, 32),
      new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.5 })
    );
    scene.add(earth);

    // Orbiting 3D Moon
    const moon = new THREE.Mesh(
      new THREE.SphereGeometry(0.35, 24, 24),
      new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.8 })
    );
    moon.position.set(2.2, 0, 0);
    scene.add(moon);
    moonMesh.current = moon;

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

  useEffect(() => {
    if (moonMesh.current) {
      moonMesh.current.position.set(Math.cos(phaseAngle) * 2.2, 0, Math.sin(phaseAngle) * 2.2);
    }
  }, [phaseAngle]);

  const selectPhase = (angle: number) => {
    sounds.playPop();
    setPhaseAngle(angle);
    if (onStepComplete) onStepComplete();
    sounds.playSuccess();
    if (onComplete) onComplete();
  };

  return (
    <div className="relative w-full h-full flex flex-col justify-between overflow-hidden bg-slate-950 select-none">
      <div ref={mountRef} className="w-full flex-1 min-h-[320px]" />

      <div className="p-3 sm:p-4 bg-slate-900/95 backdrop-blur-md border-t border-slate-800 flex flex-wrap items-center justify-between gap-2 shrink-0">
        <span className="text-xs font-bold text-slate-300">
          Lunar Orbital Phases: Drag Moon along 28-day orbit relative to Sun rays
        </span>

        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
          {phases.map((ph) => (
            <button
              key={ph.label}
              onClick={() => selectPhase(ph.angle)}
              className="px-2.5 py-1 rounded-xl text-xs font-bold bg-slate-800 hover:bg-slate-700 text-slate-200 transition-all cursor-pointer shrink-0"
            >
              {ph.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

// ==========================================
// 4. 3D ROCKET GRAVITY LAUNCHER SIMULATION
// ==========================================
const RocketGravity3DSimulation: React.FC<{
  lang: LanguageCode;
  onComplete?: () => void;
  onStepComplete?: () => void;
}> = ({ lang, onComplete, onStepComplete }) => {
  const mountRef = useRef<HTMLDivElement>(null);
  const [world, setWorld] = useState<"Moon" | "Mars" | "Earth" | "Jupiter">("Earth");
  const [isLaunching, setIsLaunching] = useState(false);

  const rocketGroup = useRef<THREE.Group | null>(null);

  const gravities = {
    Moon: 1.6,
    Mars: 3.7,
    Earth: 9.8,
    Jupiter: 24.8,
  };

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth || 600;
    const height = container.clientHeight || 450;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
    camera.position.set(0, 3.5, 8.5);
    camera.lookAt(0, 2.0, 0);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    container.appendChild(renderer.domElement);

    scene.add(new THREE.AmbientLight(0xfffbeb, 1.8));
    const dir = new THREE.DirectionalLight(0xffffff, 2.0);
    dir.position.set(4, 8, 5);
    scene.add(dir);

    // 3D Launch Pad Gantry
    const pad = new THREE.Mesh(
      new THREE.CylinderGeometry(2.2, 2.5, 0.4, 24),
      new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.6 })
    );
    pad.position.set(0, 0.2, 0);
    scene.add(pad);

    // 3D Cartoon Rocket Group
    const rocket = new THREE.Group();

    // Rocket Body
    const body = new THREE.Mesh(
      new THREE.CylinderGeometry(0.4, 0.45, 2.2, 24),
      new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.2 })
    );
    body.position.set(0, 1.5, 0);
    rocket.add(body);

    // Nose Cone
    const nose = new THREE.Mesh(
      new THREE.ConeGeometry(0.4, 0.8, 24),
      new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.2 })
    );
    nose.position.set(0, 3.0, 0);
    rocket.add(nose);

    // Rocket Fins
    for (let i = 0; i < 4; i++) {
      const angle = (i / 4) * Math.PI * 2;
      const fin = new THREE.Mesh(
        new THREE.BoxGeometry(0.1, 0.6, 0.4),
        new THREE.MeshStandardMaterial({ color: 0xef4444 })
      );
      fin.position.set(Math.cos(angle) * 0.45, 0.7, Math.sin(angle) * 0.45);
      fin.rotation.y = angle;
      rocket.add(fin);
    }

    scene.add(rocket);
    rocketGroup.current = rocket;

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

  const launchRocket = () => {
    if (isLaunching) return;
    sounds.playRocketThrust();
    setIsLaunching(true);

    const g = gravities[world];
    let currAlt = 0;

    const interval = setInterval(() => {
      currAlt += 0.08;
      if (rocketGroup.current) {
        rocketGroup.current.position.y += Math.max(0.04, 0.25 - (g / 24.8) * 0.12);
      }

      if (currAlt >= 2.5) {
        clearInterval(interval);
        setIsLaunching(false);
        sounds.playSuccess();
        if (onStepComplete) onStepComplete();
        if (onComplete) onComplete();
      }
    }, 30);
  };

  const resetRocket = () => {
    if (rocketGroup.current) {
      rocketGroup.current.position.y = 0;
    }
  };

  return (
    <div className="relative w-full h-full flex flex-col justify-between overflow-hidden bg-gradient-to-b from-sky-200 via-sky-100 to-white select-none">
      <div ref={mountRef} className="w-full flex-1 min-h-[320px]" />

      <div className="p-4 bg-white/95 backdrop-blur-md border-t border-slate-200/80 flex flex-wrap items-center justify-between gap-3 shrink-0">
        <div className="flex items-center gap-1.5">
          {(["Moon", "Mars", "Earth", "Jupiter"] as const).map((w) => (
            <button
              key={w}
              onClick={() => {
                sounds.playPop();
                setWorld(w);
                resetRocket();
              }}
              className={`px-3 py-1.5 rounded-xl text-xs font-black transition-all cursor-pointer ${
                world === w
                  ? "bg-rose-600 text-white shadow-xs"
                  : "bg-slate-100 hover:bg-slate-200 text-slate-700"
              }`}
            >
              {w} ({gravities[w]} m/s²)
            </button>
          ))}
        </div>

        <button
          onClick={launchRocket}
          disabled={isLaunching}
          className="px-6 py-2.5 rounded-2xl text-xs font-black bg-rose-600 hover:bg-rose-700 text-white shadow-md shadow-rose-200 cursor-pointer hover:scale-105 active:scale-95 transition-all flex items-center gap-2 disabled:opacity-50"
        >
          <Rocket className="w-4 h-4" />
          <span>{isLaunching ? "Accelerating Into Orbit..." : "Ignite Rocket Launch!"}</span>
        </button>
      </div>
    </div>
  );
};
