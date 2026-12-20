import React, { useState, useEffect, useRef, Suspense } from "react";
import * as THREE from "three";
import { sounds } from "../../utils/soundEffects";
import { LanguageCode } from "../../types";
import { CloudRain, Trash2, Sun, Wind, BatteryCharging, Zap } from "lucide-react";

const WaterCycleExperiment = React.lazy(() =>
  import("../experiments/Environment/WaterCycleExperiment").then((m) => ({
    default: m.WaterCycleExperiment,
  }))
);

const WasteSortingExperiment = React.lazy(() =>
  import("../experiments/Environment/WasteSortingExperiment").then((m) => ({
    default: m.WasteSortingExperiment,
  }))
);

const CleanEnergyExperiment = React.lazy(() =>
  import("../experiments/Environment/CleanEnergyExperiment").then((m) => ({
    default: m.CleanEnergyExperiment,
  }))
);

const SoilErosionExperiment = React.lazy(() =>
  import("../experiments/Environment/SoilErosionExperiment").then((m) => ({
    default: m.SoilErosionExperiment,
  }))
);

const EcosystemBiodiversityExperiment = React.lazy(() =>
  import("../experiments/Environment/EcosystemBiodiversityExperiment").then((m) => ({
    default: m.EcosystemBiodiversityExperiment,
  }))
);

const AirPollutionExperiment = React.lazy(() =>
  import("../experiments/Environment/AirPollutionExperiment").then((m) => ({
    default: m.AirPollutionExperiment,
  }))
);

interface SimProps {
  experimentId: string;
  lang: LanguageCode;
  onStepComplete?: () => void;
  onExperimentComplete?: () => void;
}

export const EnvironmentSimulations: React.FC<SimProps> = ({
  experimentId,
  onStepComplete,
  onExperimentComplete,
}) => {
  if (experimentId === "env-water-cycle") {
    return (
      <Suspense
        fallback={
          <div className="w-full h-full flex flex-col items-center justify-center gap-3 text-slate-500 bg-slate-50 font-bold p-8">
            <div className="w-9 h-9 border-4 border-sky-600 border-t-transparent rounded-full animate-spin" />
            <span className="text-xs font-black text-sky-900">Loading 3D Water Cycle Lab...</span>
          </div>
        }
      >
        <WaterCycleExperiment
          onComplete={onExperimentComplete}
          onStepComplete={onStepComplete}
        />
      </Suspense>
    );
  }
  if (experimentId === "env-recycling-sorting") {
    return (
      <Suspense
        fallback={
          <div className="w-full h-full flex flex-col items-center justify-center gap-3 text-slate-500 bg-slate-50 font-bold p-8">
            <div className="w-9 h-9 border-4 border-emerald-600 border-t-transparent rounded-full animate-spin" />
            <span className="text-xs font-black text-emerald-900">Loading 3D Waste Sorting Facility...</span>
          </div>
        }
      >
        <WasteSortingExperiment
          onComplete={onExperimentComplete}
          onStepComplete={onStepComplete}
        />
      </Suspense>
    );
  }
  if (experimentId === "env-renewable-energy") {
    return (
      <Suspense
        fallback={
          <div className="w-full h-full flex flex-col items-center justify-center gap-3 text-slate-500 bg-slate-50 font-bold p-8">
            <div className="w-9 h-9 border-4 border-emerald-600 border-t-transparent rounded-full animate-spin" />
            <span className="text-xs font-black text-emerald-900">Loading 3D Solar & Wind Microgrid...</span>
          </div>
        }
      >
        <CleanEnergyExperiment
          onComplete={onExperimentComplete}
          onStepComplete={onStepComplete}
        />
      </Suspense>
    );
  }
  if (experimentId === "env-soil-erosion") {
    return (
      <Suspense
        fallback={
          <div className="w-full h-full flex flex-col items-center justify-center gap-3 text-slate-500 bg-slate-50 font-bold p-8">
            <div className="w-9 h-9 border-4 border-emerald-600 border-t-transparent rounded-full animate-spin" />
            <span className="text-xs font-black text-emerald-900">Loading Soil Erosion & Land Conservation Lab...</span>
          </div>
        }
      >
        <SoilErosionExperiment
          onComplete={onExperimentComplete}
          onStepComplete={onStepComplete}
        />
      </Suspense>
    );
  }
  if (experimentId === "env-ecosystem-biodiversity") {
    return (
      <Suspense
        fallback={
          <div className="w-full h-full flex flex-col items-center justify-center gap-3 text-slate-500 bg-slate-50 font-bold p-8">
            <div className="w-9 h-9 border-4 border-emerald-600 border-t-transparent rounded-full animate-spin" />
            <span className="text-xs font-black text-emerald-900">Loading Ecosystem & Biodiversity Explorer...</span>
          </div>
        }
      >
        <EcosystemBiodiversityExperiment
          onComplete={onExperimentComplete}
          onStepComplete={onStepComplete}
        />
      </Suspense>
    );
  }
  if (experimentId === "env-air-pollution") {
    return (
      <Suspense
        fallback={
          <div className="w-full h-full flex flex-col items-center justify-center gap-3 text-slate-500 bg-slate-50 font-bold p-8">
            <div className="w-9 h-9 border-4 border-sky-600 border-t-transparent rounded-full animate-spin" />
            <span className="text-xs font-black text-sky-900">Loading Air Pollution & AQI Monitoring Lab...</span>
          </div>
        }
      >
        <AirPollutionExperiment
          onComplete={onExperimentComplete}
          onStepComplete={onStepComplete}
        />
      </Suspense>
    );
  }
  return <div className="p-8 text-center text-slate-500 font-bold">3D Environment simulation initializing...</div>;
};

// ==========================================
// 1. 3D WATER CYCLE SIMULATION
// ==========================================
const WaterCycle3DSimulation: React.FC<{
  lang: LanguageCode;
  onComplete?: () => void;
  onStepComplete?: () => void;
}> = ({ lang, onComplete, onStepComplete }) => {
  const mountRef = useRef<HTMLDivElement>(null);
  const [stage, setStage] = useState<"evaporation" | "condensation" | "rain">("evaporation");

  const cloudsMesh = useRef<THREE.Group | null>(null);
  const rainParticles = useRef<THREE.Points | null>(null);
  const vaporParticles = useRef<THREE.Points | null>(null);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth || 600;
    const height = container.clientHeight || 450;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 50);
    camera.position.set(0, 3.5, 7.5);
    camera.lookAt(0, 1.2, 0);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    container.appendChild(renderer.domElement);

    scene.add(new THREE.AmbientLight(0xfffbeb, 1.8));
    const dir = new THREE.DirectionalLight(0xffffff, 2.0);
    dir.position.set(4, 7, 5);
    scene.add(dir);

    // 3D Landscape Mountain & Ocean
    const mountain = new THREE.Mesh(
      new THREE.ConeGeometry(2.2, 2.5, 16),
      new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.8 })
    );
    mountain.position.set(-1.8, 1.2, 0);
    scene.add(mountain);

    const ocean = new THREE.Mesh(
      new THREE.CylinderGeometry(2.4, 2.4, 0.4, 32),
      new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.1, metalness: 0.2 })
    );
    ocean.position.set(1.6, 0.2, 0);
    scene.add(ocean);

    // 3D Clouds Group
    const clouds = new THREE.Group();
    const cloudMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.3 });
    for (let i = 0; i < 5; i++) {
      const puff = new THREE.Mesh(new THREE.SphereGeometry(0.45, 16, 16), cloudMat);
      puff.position.set((i - 2) * 0.45, 3.2, (Math.random() - 0.5) * 0.4);
      clouds.add(puff);
    }
    clouds.visible = false;
    scene.add(clouds);
    cloudsMesh.current = clouds;

    // 3D Evaporation Vapor Particles
    const vCount = 40;
    const vGeo = new THREE.BufferGeometry();
    const vPos = new Float32Array(vCount * 3);
    for (let i = 0; i < vCount; i++) {
      vPos[i * 3] = 1.6 + (Math.random() - 0.5) * 1.5;
      vPos[i * 3 + 1] = 0.4 + Math.random() * 2.5;
      vPos[i * 3 + 2] = (Math.random() - 0.5) * 1.5;
    }
    vGeo.setAttribute("position", new THREE.BufferAttribute(vPos, 3));
    const vapor = new THREE.Points(vGeo, new THREE.PointsMaterial({ color: 0x38bdf8, size: 0.08 }));
    scene.add(vapor);
    vaporParticles.current = vapor;

    // 3D Rain Particles
    const rCount = 80;
    const rGeo = new THREE.BufferGeometry();
    const rPos = new Float32Array(rCount * 3);
    for (let i = 0; i < rCount; i++) {
      rPos[i * 3] = (Math.random() - 0.5) * 3.0;
      rPos[i * 3 + 1] = 0.5 + Math.random() * 2.5;
      rPos[i * 3 + 2] = (Math.random() - 0.5) * 2.0;
    }
    rGeo.setAttribute("position", new THREE.BufferAttribute(rPos, 3));
    const rain = new THREE.Points(rGeo, new THREE.PointsMaterial({ color: 0x60a5fa, size: 0.06 }));
    rain.visible = false;
    scene.add(rain);
    rainParticles.current = rain;

    let animId: number;
    const animate = () => {
      animId = requestAnimationFrame(animate);

      // Vapor rising
      if (vaporParticles.current && vaporParticles.current.visible) {
        const arr = vaporParticles.current.geometry.attributes.position.array as Float32Array;
        for (let i = 0; i < vCount; i++) {
          arr[i * 3 + 1] += 0.02;
          if (arr[i * 3 + 1] > 3.0) arr[i * 3 + 1] = 0.4;
        }
        vaporParticles.current.geometry.attributes.position.needsUpdate = true;
      }

      // Rain falling
      if (rainParticles.current && rainParticles.current.visible) {
        const arr = rainParticles.current.geometry.attributes.position.array as Float32Array;
        for (let i = 0; i < rCount; i++) {
          arr[i * 3 + 1] -= 0.06;
          if (arr[i * 3 + 1] < 0.2) arr[i * 3 + 1] = 3.0;
        }
        rainParticles.current.geometry.attributes.position.needsUpdate = true;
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

  const advanceStage = () => {
    sounds.playBubbles();
    let next: "evaporation" | "condensation" | "rain";

    if (stage === "evaporation") {
      next = "condensation";
      if (cloudsMesh.current) cloudsMesh.current.visible = true;
      if (vaporParticles.current) vaporParticles.current.visible = false;
    } else if (stage === "condensation") {
      next = "rain";
      if (rainParticles.current) rainParticles.current.visible = true;
    } else {
      next = "evaporation";
      if (cloudsMesh.current) cloudsMesh.current.visible = false;
      if (rainParticles.current) rainParticles.current.visible = false;
      if (vaporParticles.current) vaporParticles.current.visible = true;
    }

    setStage(next);
    if (onStepComplete) onStepComplete();
    if (next === "rain") {
      sounds.playSuccess();
      if (onComplete) onComplete();
    }
  };

  return (
    <div className="relative w-full h-full flex flex-col justify-between overflow-hidden bg-gradient-to-b from-sky-100 via-sky-50 to-white select-none">
      <div ref={mountRef} className="w-full flex-1 min-h-[320px]" />

      <div className="p-4 bg-white/95 backdrop-blur-md border-t border-slate-200/80 flex items-center justify-between gap-3 shrink-0">
        <span className="text-xs font-black text-slate-800">
          Water Cycle: {stage === "evaporation" ? "☀️ 1. Solar Evaporation from Ocean" : stage === "condensation" ? "☁️ 2. Atmospheric Condensation into Clouds" : "🌧️ 3. Precipitation Raindown to Rivers"}
        </span>

        <button
          onClick={advanceStage}
          className="px-5 py-2.5 rounded-2xl text-xs font-black bg-teal-600 hover:bg-teal-700 text-white shadow-md shadow-teal-200 cursor-pointer hover:scale-105 active:scale-95 transition-all flex items-center gap-2"
        >
          <CloudRain className="w-4 h-4" />
          <span>Advance Hydrological Step</span>
        </button>
      </div>
    </div>
  );
};

// ==========================================
// 2. 3D RECYCLING WASTE SORTING SIMULATION
// ==========================================
const Recycling3DSimulation: React.FC<{
  lang: LanguageCode;
  onComplete?: () => void;
  onStepComplete?: () => void;
}> = ({ lang, onComplete, onStepComplete }) => {
  const mountRef = useRef<HTMLDivElement>(null);
  const [items, setItems] = useState([
    { id: "can", name: "Aluminum Soda Can", bin: "blue", color: 0x38bdf8 },
    { id: "peel", name: "Organic Banana Peel", bin: "green", color: 0x22c55e },
    { id: "box", name: "Cardboard Shipping Box", bin: "yellow", color: 0xf59e0b },
  ]);

  const itemMesh = useRef<THREE.Mesh | null>(null);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth || 600;
    const height = container.clientHeight || 450;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 50);
    camera.position.set(0, 3.5, 7.5);
    camera.lookAt(0, 1.0, 0);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    container.appendChild(renderer.domElement);

    scene.add(new THREE.AmbientLight(0xfffbeb, 1.8));
    const dir = new THREE.DirectionalLight(0xffffff, 2.0);
    dir.position.set(4, 7, 5);
    scene.add(dir);

    // 3D Conveyor Belt
    const belt = new THREE.Mesh(
      new THREE.BoxGeometry(6.0, 0.2, 1.6),
      new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.6 })
    );
    belt.position.set(0, 0.6, 0);
    scene.add(belt);

    // 3 3D Recycling Bins (Blue, Green, Yellow)
    const binCols = [0x3b82f6, 0x10b981, 0xf59e0b];
    for (let i = 0; i < 3; i++) {
      const bin = new THREE.Mesh(
        new THREE.CylinderGeometry(0.5, 0.45, 1.1, 24),
        new THREE.MeshStandardMaterial({ color: binCols[i], roughness: 0.3 })
      );
      bin.position.set((i - 1) * 1.8, 0.55, 1.5);
      scene.add(bin);
    }

    // Current 3D Waste Item on Conveyor
    const item = new THREE.Mesh(
      new THREE.BoxGeometry(0.6, 0.6, 0.6),
      new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.3 })
    );
    item.position.set(0, 1.0, 0);
    scene.add(item);
    itemMesh.current = item;

    let animId: number;
    let clock = new THREE.Clock();
    const animate = () => {
      animId = requestAnimationFrame(animate);
      const t = clock.getElapsedTime();
      if (itemMesh.current) {
        itemMesh.current.rotation.y = t * 1.5;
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

  const sortItem = (targetBin: "blue" | "green" | "yellow") => {
    if (items.length === 0) return;
    const current = items[0];

    if (current.bin === targetBin) {
      sounds.playSuccess();
      const remaining = items.slice(1);
      setItems(remaining);

      if (itemMesh.current && remaining.length > 0) {
        const mat = itemMesh.current.material as THREE.MeshStandardMaterial;
        mat.color.setHex(remaining[0].color);
      }

      if (onStepComplete) onStepComplete();
      if (remaining.length === 0 && onComplete) {
        onComplete();
      }
    } else {
      sounds.playPop();
    }
  };

  return (
    <div className="relative w-full h-full flex flex-col justify-between overflow-hidden bg-gradient-to-b from-slate-50 to-white select-none">
      <div ref={mountRef} className="w-full flex-1 min-h-[320px]" />

      <div className="p-4 bg-white/95 backdrop-blur-md border-t border-slate-200/80 flex flex-wrap items-center justify-between gap-3 shrink-0">
        <span className="text-xs font-black text-slate-800">
          Current Waste: {items.length > 0 ? items[0].name : "🎉 All Materials Cleaned & Recycled!"}
        </span>

        <div className="flex items-center gap-2">
          <button
            onClick={() => sortItem("blue")}
            className="px-3.5 py-1.5 rounded-xl text-xs font-black bg-blue-600 hover:bg-blue-700 text-white shadow-xs cursor-pointer"
          >
            🔵 Blue (Plastics & Cans)
          </button>
          <button
            onClick={() => sortItem("green")}
            className="px-3.5 py-1.5 rounded-xl text-xs font-black bg-emerald-600 hover:bg-emerald-700 text-white shadow-xs cursor-pointer"
          >
            🟢 Green (Compost Organic)
          </button>
          <button
            onClick={() => sortItem("yellow")}
            className="px-3.5 py-1.5 rounded-xl text-xs font-black bg-amber-500 hover:bg-amber-600 text-slate-950 shadow-xs cursor-pointer"
          >
            🟡 Yellow (Clean Paper)
          </button>
        </div>
      </div>
    </div>
  );
};

// ==========================================
// 3. 3D CLEAN ENERGY TURBINE GRID SIMULATION
// ==========================================
const RenewableEnergy3DSimulation: React.FC<{
  lang: LanguageCode;
  onComplete?: () => void;
  onStepComplete?: () => void;
}> = ({ lang, onComplete, onStepComplete }) => {
  const mountRef = useRef<HTMLDivElement>(null);
  const [windSpeed, setWindSpeed] = useState(50);
  const [batteryLevel, setBatteryLevel] = useState(40);

  const bladesMesh = useRef<THREE.Group | null>(null);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth || 600;
    const height = container.clientHeight || 450;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 50);
    camera.position.set(0, 3.5, 7.5);
    camera.lookAt(0, 1.8, 0);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    container.appendChild(renderer.domElement);

    scene.add(new THREE.AmbientLight(0xfffbeb, 1.8));
    const dir = new THREE.DirectionalLight(0xffffff, 2.0);
    dir.position.set(4, 8, 5);
    scene.add(dir);

    // 3D Grassy Terrain
    const ground = new THREE.Mesh(
      new THREE.CylinderGeometry(4.0, 4.0, 0.3, 32),
      new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.8 })
    );
    ground.position.set(0, -0.15, 0);
    scene.add(ground);

    // 3D Wind Turbine Tower
    const tower = new THREE.Mesh(
      new THREE.CylinderGeometry(0.12, 0.22, 3.2, 16),
      new THREE.MeshStandardMaterial({ color: 0xf1f5f9, metalness: 0.4 })
    );
    tower.position.set(-1.4, 1.6, 0);
    scene.add(tower);

    // 3D Turbine Blades Group
    const blades = new THREE.Group();
    for (let i = 0; i < 3; i++) {
      const angle = (i / 3) * Math.PI * 2;
      const blade = new THREE.Mesh(
        new THREE.BoxGeometry(0.12, 1.2, 0.03),
        new THREE.MeshStandardMaterial({ color: 0xffffff })
      );
      blade.position.set(Math.cos(angle) * 0.6, Math.sin(angle) * 0.6, 0);
      blade.rotation.z = angle;
      blades.add(blade);
    }
    blades.position.set(-1.4, 3.2, 0.2);
    scene.add(blades);
    bladesMesh.current = blades;

    // 3D Solar Panel Array
    const panel = new THREE.Mesh(
      new THREE.BoxGeometry(1.6, 1.0, 0.06),
      new THREE.MeshStandardMaterial({ color: 0x1e3a8a, metalness: 0.7, roughness: 0.2 })
    );
    panel.position.set(1.4, 0.8, 0);
    panel.rotation.x = Math.PI / 4;
    scene.add(panel);

    let animId: number;
    const animate = () => {
      animId = requestAnimationFrame(animate);
      if (bladesMesh.current) {
        bladesMesh.current.rotation.z += (windSpeed / 100) * 0.15;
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
  }, [windSpeed]);

  const chargeGrid = () => {
    sounds.playZap();
    const next = Math.min(100, batteryLevel + 25);
    setBatteryLevel(next);
    if (onStepComplete) onStepComplete();
    if (next >= 100) {
      sounds.playSuccess();
      if (onComplete) onComplete();
    }
  };

  return (
    <div className="relative w-full h-full flex flex-col justify-between overflow-hidden bg-gradient-to-b from-sky-100 via-sky-50 to-white select-none">
      <div ref={mountRef} className="w-full flex-1 min-h-[320px]" />

      <div className="p-4 bg-white/95 backdrop-blur-md border-t border-slate-200/80 flex flex-wrap items-center justify-between gap-3 shrink-0">
        <div className="flex items-center gap-3">
          <Wind className="w-4 h-4 text-cyan-600" />
          <span className="text-xs font-bold text-slate-700">Wind Velocity: {windSpeed}%</span>
          <input
            type="range"
            min={10}
            max={100}
            value={windSpeed}
            onChange={(e) => setWindSpeed(Number(e.target.value))}
            className="w-32 h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-cyan-600"
          />
        </div>

        <button
          onClick={chargeGrid}
          className="px-5 py-2.5 rounded-2xl text-xs font-black bg-emerald-600 hover:bg-emerald-700 text-white shadow-md shadow-emerald-200 cursor-pointer hover:scale-105 active:scale-95 transition-all flex items-center gap-2"
        >
          <BatteryCharging className="w-4 h-4" />
          <span>Battery: {batteryLevel}% Charged (Pump Power)</span>
        </button>
      </div>
    </div>
  );
};
