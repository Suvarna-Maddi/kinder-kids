import React, { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { Rocket, Pause, Play, RotateCcw, Scale, Flame, Compass } from "lucide-react";
import { sounds } from "../../../utils/soundEffects";

interface RocketGravityExperimentProps {
  onStepComplete?: () => void;
  onComplete?: () => void;
}

type WorldId = "moon" | "mars" | "earth" | "jupiter";
type SimMode = "launch" | "challenge" | "compare";
type CamPreset = "pad" | "closeup" | "follow";

interface WorldSpec {
  id: WorldId;
  name: string;
  gravity: number; // m/s^2
  escapeVelKms: number; // km/s (v = sqrt(2GM/R))
  skyHex: number;
  fogHex: number;
  terrainHex: number;
  accent: string;
  surfaceNote: string;
  isGasGiant?: boolean;
}

const WORLDS: Record<WorldId, WorldSpec> = {
  moon: {
    id: "moon",
    name: "Moon",
    gravity: 1.62,
    escapeVelKms: 2.38,
    skyHex: 0x020617,
    fogHex: 0x020617,
    terrainHex: 0x94a3b8,
    accent: "#94a3b8",
    surfaceNote: "Airless rocky cratered lunar regolith (1/6th of Earth's gravity).",
  },
  mars: {
    id: "mars",
    name: "Mars",
    gravity: 3.71,
    escapeVelKms: 5.03,
    skyHex: 0x7c2d12,
    fogHex: 0x9a3412,
    terrainHex: 0xc2410c,
    accent: "#ea580c",
    surfaceNote: "Red iron-oxide rocky terrain under a thin, dusty CO₂ sky.",
  },
  earth: {
    id: "earth",
    name: "Earth",
    gravity: 9.81,
    escapeVelKms: 11.19,
    skyHex: 0x38bdf8,
    fogHex: 0xbae6fd,
    terrainHex: 0x15803d,
    accent: "#0284c7",
    surfaceNote: "Standard coastal spaceport with nitrogen-oxygen atmosphere.",
  },
  jupiter: {
    id: "jupiter",
    name: "Jupiter",
    gravity: 24.79,
    escapeVelKms: 59.5,
    skyHex: 0x451a03,
    fogHex: 0x78350f,
    terrainHex: 0xd97706,
    accent: "#d97706",
    surfaceNote:
      "Gas giant — no solid surface! Launching from an educational 1-bar cloud-top reference platform.",
    isGasGiant: true,
  },
};

const WORLD_LIST: WorldSpec[] = [WORLDS.moon, WORLDS.mars, WORLDS.earth, WORLDS.jupiter];

function buildDetailedRocket(): { group: THREE.Group; flame: THREE.Mesh } {
  const group = new THREE.Group();

  const whiteBodyMat = new THREE.MeshPhysicalMaterial({
    color: 0xf8fafc,
    roughness: 0.28,
    metalness: 0.18,
    clearcoat: 0.4,
  });
  const darkStageMat = new THREE.MeshStandardMaterial({
    color: 0x1e293b,
    roughness: 0.45,
    metalness: 0.5,
  });
  const metalMat = new THREE.MeshStandardMaterial({
    color: 0x94a3b8,
    roughness: 0.3,
    metalness: 0.85,
  });
  const accentMat = new THREE.MeshStandardMaterial({
    color: 0xdc2626,
    roughness: 0.35,
    metalness: 0.2,
  });

  // Main Core Stage
  const core = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.32, 2.2, 28), whiteBodyMat);
  core.position.y = 1.45;
  core.castShadow = true;
  group.add(core);

  // Interstage Ring
  const interstage = new THREE.Mesh(new THREE.CylinderGeometry(0.285, 0.285, 0.22, 28), darkStageMat);
  interstage.position.y = 2.65;
  group.add(interstage);

  // Upper Stage + Payload Fairing
  const upper = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.28, 0.72, 28), whiteBodyMat);
  upper.position.y = 3.12;
  group.add(upper);

  // Aerodynamic Nose Cone
  const nose = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.68, 28), accentMat);
  nose.position.y = 3.82;
  group.add(nose);

  // Two Side Strap-On Solid Boosters
  [-0.44, 0.44].forEach((x) => {
    const booster = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.12, 1.55, 20), whiteBodyMat);
    booster.position.set(x, 1.15, 0);
    const bCone = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.28, 20), accentMat);
    bCone.position.set(x, 2.06, 0);
    const bNozzle = new THREE.Mesh(new THREE.ConeGeometry(0.10, 0.22, 16, 1, true), metalMat);
    bNozzle.position.set(x, 0.28, 0);
    group.add(booster, bCone, bNozzle);
  });

  // 4 Stabilizing Fins
  for (let i = 0; i < 4; i++) {
    const fin = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.48, 0.36), darkStageMat);
    const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
    fin.position.set(Math.cos(a) * 0.34, 0.58, Math.sin(a) * 0.34);
    fin.rotation.y = -a + Math.PI / 2;
    group.add(fin);
  }

  // Main Engine Bell Nozzle
  const mainNozzle = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.22, 0.34, 24), metalMat);
  mainNozzle.position.y = 0.22;
  group.add(mainNozzle);

  // Dynamic Exhaust Flame Plume
  const flame = new THREE.Mesh(
    new THREE.ConeGeometry(0.32, 1.85, 20),
    new THREE.MeshBasicMaterial({
      color: 0xf97316,
      transparent: true,
      opacity: 0.88,
    })
  );
  flame.rotation.x = Math.PI;
  flame.position.y = -0.78;
  flame.visible = false;
  group.add(flame);

  return { group, flame };
}

export const RocketGravityExperiment: React.FC<RocketGravityExperimentProps> = ({
  onStepComplete,
  onComplete,
}) => {
  const mountRef = useRef<HTMLDivElement>(null);

  const [worldId, setWorldId] = useState<WorldId>("earth");
  const [simMode, setSimMode] = useState<SimMode>("launch");
  const [camPreset, setCamPreset] = useState<CamPreset>("pad");

  // Rocket & Physics Parameters
  const [thrustKN, setThrustKN] = useState<number>(360); // kN (dry+fuel mass ~ 20,000 kg -> 200 kN needed on Earth!)
  const [fuelLoadPct, setFuelLoadPct] = useState<number>(100);
  const [slowMotion, setSlowMotion] = useState<boolean>(false);

  // Live Telemetry State
  const [isLaunched, setIsLaunched] = useState<boolean>(false);
  const [isPaused, setIsPaused] = useState<boolean>(false);
  const [altitudeKm, setAltitudeKm] = useState<number>(0);
  const [velocityMs, setVelocityMs] = useState<number>(0);
  const [accelMs2, setAccelMs2] = useState<number>(0);
  const [fuelRemPct, setFuelRemPct] = useState<number>(100);
  const [statusLabel, setStatusLabel] = useState<string>("Ready on Launchpad");

  // Gravity Comparison Mode mass (kg) + live 4-world simultaneous free-fall drop test!
  const [compareMassKg, setCompareMassKg] = useState<number>(50);
  const [dropActive, setDropActive] = useState<boolean>(false);
  const [dropTimeSec, setDropTimeSec] = useState<number>(0);

  useEffect(() => {
    if (!dropActive || simMode !== "compare") return;
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      setDropTimeSec((prev) => {
        const next = prev + dt;
        // Stop once even the Moon (slowest: 10m drop takes sqrt(2*10/1.62) = 3.51s) finishes
        if (next >= 3.8) {
          setDropActive(false);
          return 3.8;
        }
        return next;
      });
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [dropActive, simMode]);

  const world = WORLDS[worldId];
  const dryMassKg = 8000;
  const maxFuelKg = 12000;
  const currentMassKg = Math.round(dryMassKg + (fuelRemPct / 100) * maxFuelKg);

  const simRef = useRef({
    worldId,
    thrustKN,
    fuelLoadPct,
    slowMotion,
    isLaunched,
    isPaused,
    camPreset,
    altM: 0,
    velMs: 0,
    fuelPct: 100,
  });
  simRef.current.worldId = worldId;
  simRef.current.thrustKN = thrustKN;
  simRef.current.fuelLoadPct = fuelLoadPct;
  simRef.current.slowMotion = slowMotion;
  simRef.current.isLaunched = isLaunched;
  simRef.current.isPaused = isPaused;
  simRef.current.camPreset = camPreset;

  const handleReset = () => {
    setIsLaunched(false);
    setIsPaused(false);
    simRef.current.altM = 0;
    simRef.current.velMs = 0;
    simRef.current.fuelPct = fuelLoadPct;
    setAltitudeKm(0);
    setVelocityMs(0);
    setAccelMs2(0);
    setFuelRemPct(fuelLoadPct);
    setStatusLabel("Ready on Launchpad");
    sounds.playClick?.();
  };

  const handleIgnite = () => {
    simRef.current.altM = 0;
    simRef.current.velMs = 0;
    simRef.current.fuelPct = fuelLoadPct;
    setFuelRemPct(fuelLoadPct);
    setIsLaunched(true);
    setIsPaused(false);
    setCamPreset("follow");
    setStatusLabel("Main Engine Ignition! 🔥");
    sounds.playPop?.();
    onStepComplete?.();
  };

  const handleWorldSwitch = (next: WorldId) => {
    setWorldId(next);
    setIsLaunched(false);
    setIsPaused(false);
    simRef.current.altM = 0;
    simRef.current.velMs = 0;
    simRef.current.fuelPct = fuelLoadPct;
    setAltitudeKm(0);
    setVelocityMs(0);
    setAccelMs2(0);
    setFuelRemPct(fuelLoadPct);
    setStatusLabel(`Ready on ${WORLDS[next].name}`);
    sounds.playClick?.();
  };

  useEffect(() => {
    if (simMode === "compare") return;
    const container = mountRef.current;
    if (!container) return;

    const getSize = () => ({
      w: container.clientWidth || 640,
      h: container.clientHeight || 420,
    });
    const { w, h } = getSize();

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(44, w / h, 0.1, 240);
    const aspectBoost = camera.aspect < 1.4 ? 1.4 / Math.max(0.7, camera.aspect) : 1.0;
    camera.position.set(5.5 * aspectBoost, 3.8 * Math.min(1.25, aspectBoost), 7.2 * aspectBoost);

    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
    renderer.setSize(w, h);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;
    container.innerHTML = "";
    container.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.06;
    controls.minDistance = 3.5;
    controls.maxDistance = 42;

    const hemi = new THREE.HemisphereLight(0xffffff, 0x334155, 1.0);
    scene.add(hemi);
    const sunDir = new THREE.DirectionalLight(0xfffbeb, 1.8);
    sunDir.position.set(8, 14, 10);
    sunDir.castShadow = true;
    scene.add(sunDir);

    // Sculpted Planetary Terrain (with realistic craters/hills)
    const terrainGeo = new THREE.PlaneGeometry(70, 70, 48, 48);
    const tPos = terrainGeo.attributes.position;
    for (let i = 0; i < tPos.count; i++) {
      const x = tPos.getX(i);
      const y = tPos.getY(i);
      const dist = Math.hypot(x, y);
      // Keep center launchpad flat, sculpt rocky terrain outside
      const hill = dist < 4.5 ? 0 : (Math.sin(x * 0.35) * Math.cos(y * 0.35) * 0.9 + Math.sin(dist * 0.6) * 0.35);
      tPos.setZ(i, hill);
    }
    terrainGeo.computeVertexNormals();
    const terrainMat = new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.88 });
    const terrain = new THREE.Mesh(terrainGeo, terrainMat);
    terrain.rotation.x = -Math.PI / 2;
    terrain.receiveShadow = true;
    scene.add(terrain);

    // Launchpad / Reference Platform
    const padMesh = new THREE.Mesh(
      new THREE.CylinderGeometry(1.65, 1.95, 0.28, 32),
      new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.7, metalness: 0.3 })
    );
    padMesh.position.y = 0.14;
    padMesh.receiveShadow = true;
    scene.add(padMesh);

    // Launch Gantry Tower
    const tower = new THREE.Mesh(
      new THREE.BoxGeometry(0.38, 4.4, 0.38),
      new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.6, metalness: 0.5 })
    );
    tower.position.set(-1.35, 2.2, 0);
    scene.add(tower);

    // Detailed Multi-Stage 3D Rocket
    const { group: rocketGroup, flame } = buildDetailedRocket();
    rocketGroup.position.y = 0.28;
    scene.add(rocketGroup);

    // Exhaust Smoke Particles
    const smokeCount = 24;
    const smokePuffs: { mesh: THREE.Mesh; life: number; vx: number; vz: number }[] = [];
    const smokeGeo = new THREE.SphereGeometry(0.24, 10, 8);
    for (let i = 0; i < smokeCount; i++) {
      const sm = new THREE.Mesh(
        smokeGeo,
        new THREE.MeshStandardMaterial({ color: 0xe2e8f0, transparent: true, opacity: 0.5 })
      );
      sm.visible = false;
      scene.add(sm);
      smokePuffs.push({
        mesh: sm,
        life: i / smokeCount,
        vx: (Math.random() - 0.5) * 1.4,
        vz: (Math.random() - 0.5) * 1.4,
      });
    }

    const ro = new ResizeObserver(() => {
      const { w: nw, h: nh } = getSize();
      camera.aspect = nw / nh;
      camera.updateProjectionMatrix();
      renderer.setSize(nw, nh);
    });
    ro.observe(container);

    let raf = 0;
    let last = performance.now();
    let uiAcc = 0;

    const animate = (now: number) => {
      raf = requestAnimationFrame(animate);
      const rawDt = Math.min((now - last) / 1000, 0.05);
      last = now;
      const s = simRef.current;
      const wSpec = WORLDS[s.worldId];

      // Sync environment sky & terrain to selected world
      scene.background = new THREE.Color(wSpec.skyHex);
      terrainMat.color.setHex(wSpec.terrainHex);

      // Physics integration (when launched & not paused)
      const dt = rawDt * (s.slowMotion ? 0.35 : 1.0);
      let engineFiring = false;
      let curAccel = 0;

      if (s.isLaunched && !s.isPaused) {
        const massKg = dryMassKg + (s.fuelPct / 100) * maxFuelKg;
        const thrustN = s.fuelPct > 0 ? s.thrustKN * 1000 : 0;
        engineFiring = s.fuelPct > 0;

        // Educational gravity & acceleration: F_net = Thrust - m * g
        const gravityN = massKg * wSpec.gravity;
        const netForceN = thrustN - gravityN;
        curAccel = netForceN / massKg;

        // Prevent sinking below launchpad
        if (s.altM <= 0 && curAccel < 0) {
          curAccel = 0;
          s.velMs = 0;
        } else {
          // Time-compressed visual physics (15× time scale for classroom demonstration)
          const physDt = dt * 15;
          s.velMs += curAccel * physDt;
          s.altM = Math.max(0, s.altM + s.velMs * physDt);
          if (s.fuelPct > 0) {
            s.fuelPct = Math.max(0, s.fuelPct - dt * 11);
          }
        }

        uiAcc += rawDt;
        if (uiAcc > 0.08) {
          uiAcc = 0;
          setAltitudeKm(Number((s.altM / 1000).toFixed(2)));
          setVelocityMs(Math.round(s.velMs));
          setAccelMs2(Number(curAccel.toFixed(2)));
          setFuelRemPct(Math.round(s.fuelPct));

          if (s.velMs >= wSpec.escapeVelKms * 1000) {
            setStatusLabel(`Escaped ${wSpec.name}'s Gravity! 🚀`);
            onComplete?.();
          } else if (s.altM <= 0 && s.fuelPct > 0 && curAccel <= 0) {
            setStatusLabel(`Thrust too low for ${wSpec.name}'s gravity (${wSpec.gravity} m/s²)!`);
          } else if (s.fuelPct <= 0 && s.velMs < 0) {
            setStatusLabel("Fuel Depleted — Gravitationally Bound (Falling Back)");
          } else if (s.fuelPct <= 0) {
            setStatusLabel("Fuel Depleted — Coasting Upward");
          } else {
            setStatusLabel(`Ascending under ${wSpec.gravity} m/s² gravity`);
          }
        }
      }

      // Visual 3D rocket altitude mapping (logarithmic compression so rocket stays clearly visible!)
      const visualY = 0.28 + Math.min(28, Math.log1p(s.altM / 120) * 4.5);
      rocketGroup.position.y = THREE.MathUtils.lerp(rocketGroup.position.y, visualY, 0.2);

      // Flame & Smoke animation
      flame.visible = engineFiring;
      if (engineFiring) {
        const flick = 0.85 + Math.random() * 0.45;
        flame.scale.set(1, flick * (s.thrustKN / 320), 1);
      }

      smokePuffs.forEach((p) => {
        if (engineFiring) {
          p.mesh.visible = true;
          p.life = (p.life + rawDt * 1.3) % 1;
          p.mesh.position.set(
            p.vx * p.life,
            Math.max(0.2, rocketGroup.position.y - 0.6 - p.life * 1.4),
            p.vz * p.life
          );
          p.mesh.scale.setScalar(0.5 + p.life * 1.8);
          (p.mesh.material as THREE.MeshStandardMaterial).opacity = (1 - p.life) * 0.55;
        } else {
          p.mesh.visible = false;
        }
      });

      // Camera preset framing
      if (s.camPreset === "follow") {
        controls.target.lerp(new THREE.Vector3(0, rocketGroup.position.y + 1.4, 0), 0.1);
      } else if (s.camPreset === "closeup") {
        controls.target.lerp(new THREE.Vector3(0, rocketGroup.position.y + 1.8, 0), 0.1);
      } else {
        controls.target.lerp(new THREE.Vector3(0, 1.8, 0), 0.08);
      }

      controls.update();
      renderer.render(scene, camera);
    };
    raf = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      controls.dispose();
      renderer.dispose();
      container.innerHTML = "";
    };
  }, [onComplete, simMode]);

  return (
    <div className="w-full h-full flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white overflow-hidden select-none">
      {/* TOP MODE BAR: Normal Launch | Escape Challenge | Compare Gravity */}
      <div className="shrink-0 px-3 py-2 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          {(
            [
              { id: "launch", label: "A. Normal Launch", icon: Rocket },
              { id: "challenge", label: "B. Escape Challenge", icon: Flame },
              { id: "compare", label: "C. Compare Gravity", icon: Scale },
            ] as const
          ).map((m) => {
            const Icon = m.icon;
            return (
              <button
                key={m.id}
                onClick={() => setSimMode(m.id)}
                className={`px-2.5 py-1.5 rounded-xl text-xs font-extrabold flex items-center gap-1.5 transition cursor-pointer ${simMode === m.id
                  ? "bg-sky-600 text-white shadow-xs"
                  : "bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200"
                  }`}
              >
                <Icon className="w-3.5 h-3.5" />
                {m.label}
              </button>
            );
          })}
        </div>

        {/* Simple Clean World Selector Labels */}
        {simMode !== "compare" && (
          <div className="flex items-center gap-1 bg-slate-100 dark:bg-slate-800 p-1 rounded-xl">
            {WORLD_LIST.map((w) => (
              <button
                key={w.id}
                onClick={() => handleWorldSwitch(w.id)}
                className={`px-2.5 py-1 rounded-lg text-xs font-bold transition cursor-pointer ${worldId === w.id
                  ? "bg-slate-900 dark:bg-sky-500 text-white"
                  : "text-slate-600 dark:text-slate-300 hover:text-slate-900"
                  }`}
              >
                {w.name} ({w.gravity})
              </button>
            ))}
          </div>
        )}
      </div>

      {/* MAIN WORKSPACE */}
      {simMode === "compare" ? (
        <div key="compare-view" className="flex-1 min-h-0 overflow-y-auto p-4 space-y-4">
          <div className="max-w-4xl mx-auto bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="text-base font-black">Compare Gravity Across Worlds (10m Drop Test)</h3>
                <p className="text-xs text-slate-600 dark:text-slate-400">
                  <strong>Weight = Mass × Gravity.</strong> Click <strong>Drop Object</strong> to watch the same {compareMassKg} kg object fall 10 meters on all 4 worlds at once!
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <label className="flex items-center gap-2 text-xs font-extrabold bg-sky-50 dark:bg-sky-950/50 px-3 py-2 rounded-xl border border-sky-200 dark:border-sky-800">
                  <span>Mass:</span>
                  <input
                    type="range"
                    min={10}
                    max={200}
                    step={5}
                    value={compareMassKg}
                    onChange={(e) => setCompareMassKg(Number(e.target.value))}
                    className="w-24 accent-sky-600"
                  />
                  <span className="font-mono text-sky-700 dark:text-sky-300">{compareMassKg} kg</span>
                </label>
                <button
                  onClick={() => {
                    setDropTimeSec(0);
                    setDropActive(true);
                    sounds.playPop?.();
                    onStepComplete?.();
                  }}
                  className="px-4 py-2 rounded-xl bg-orange-600 hover:bg-orange-500 text-white text-xs font-black shadow-sm cursor-pointer"
                >
                  {dropActive ? "Dropping..." : "Drop Object (10m) ⬇️"}
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {WORLD_LIST.map((w) => {
                const weightN = (compareMassKg * w.gravity).toFixed(1);
                const dropHeightM = 10;
                const fallDistM = Math.min(dropHeightM, 0.5 * w.gravity * dropTimeSec * dropTimeSec);
                const fallPct = (fallDistM / dropHeightM) * 100;
                const landTime = Math.sqrt((2 * dropHeightM) / w.gravity);
                const landed = dropTimeSec >= landTime && dropTimeSec > 0;
                return (
                  <div
                    key={w.id}
                    className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 space-y-2.5"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-black">{w.name}</span>
                      <span className="text-[11px] font-mono font-bold text-sky-600 dark:text-sky-400">
                        {w.gravity} m/s²
                      </span>
                    </div>

                    {/* Live Animated 10-Meter Gravity Drop Tube */}
                    <div className="relative h-36 rounded-xl bg-slate-950 border border-slate-700 overflow-hidden flex justify-center">
                      <div className="absolute top-1.5 left-2 text-[9px] font-extrabold text-amber-300">
                        g = {w.gravity} m/s²
                      </div>
                      <div className="absolute top-1.5 right-2 text-[9px] font-mono text-slate-400">10m</div>
                      <div className="absolute bottom-1 right-2 text-[9px] font-mono text-slate-400">0m</div>
                      <div
                        className="absolute flex flex-col items-center"
                        style={{
                          top: `calc(${Math.min(72, fallPct * 0.72)}% + 8px)`,
                        }}
                      >
                        <div
                          className="w-7 h-7 rounded-full border-2 border-white shadow-lg flex items-center justify-center text-[9px] font-black text-white"
                          style={{ backgroundColor: w.accent }}
                        >
                          {compareMassKg}
                        </div>
                        <div
                          className="w-0.5 rounded-full bg-amber-400 mt-0.5"
                          style={{ height: `${Math.max(8, Math.round((w.gravity / 25) * 28))}px` }}
                        />
                      </div>
                    </div>

                    <div className="flex items-center justify-between text-xs">
                      <span className="text-slate-600 dark:text-slate-300">
                        Mass: <strong>{compareMassKg} kg</strong>
                      </span>
                      <span className="font-black text-slate-900 dark:text-white">{weightN} N</span>
                    </div>
                    <div className="w-full h-2 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all"
                        style={{ width: `${Math.min(100, (w.gravity / 25) * 100)}%`, backgroundColor: w.accent }}
                      />
                    </div>
                    <div className="text-[10px] font-bold text-slate-500 dark:text-slate-400 flex justify-between">
                      <span>10m Fall Time:</span>
                      <span className={landed ? "text-emerald-600 dark:text-emerald-400 font-black" : ""}>
                        {landTime.toFixed(2)}s {landed ? "✓ Landed" : ""}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      ) : (
        <div className="flex-1 min-h-0 flex flex-col lg:flex-row overflow-y-auto lg:overflow-hidden">
          {/* 3D LAUNCH VIEWPORT */}
          <div className="relative flex-1 min-h-[300px] sm:min-h-[360px] lg:min-h-0 overflow-hidden">
            <div ref={mountRef} className="w-full h-full min-h-[300px] cursor-grab active:cursor-grabbing" />
            <div className="pointer-events-none absolute top-2.5 left-3 px-2.5 py-1 rounded-full bg-slate-900/85 border border-slate-700 text-[11px] font-bold text-white">
              {world.name} · g = {world.gravity} m/s² · {statusLabel}
            </div>
          </div>

          {/* RIGHT LIVE PHYSICS DASHBOARD */}
          <aside className="w-full lg:w-80 shrink-0 bg-white dark:bg-slate-900 border-t lg:border-t-0 lg:border-l border-slate-200 dark:border-slate-800 p-3.5 overflow-y-auto space-y-3">
            <div className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 space-y-1">
              <div className="text-xs font-black">{world.name} Launch Environment</div>
              <p className="text-[11px] text-slate-600 dark:text-slate-300 leading-snug">
                {world.surfaceNote}
              </p>
            </div>

            {simMode === "challenge" && (
              <div className="p-3 rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 space-y-2 text-xs">
                <div className="font-black text-amber-900 dark:text-amber-300">
                  Escape Velocity Challenge
                </div>
                <label className="block space-y-1">
                  <div className="flex justify-between font-bold text-[11px]">
                    <span>Engine Thrust</span>
                    <span>{thrustKN} kN</span>
                  </div>
                  <input
                    type="range"
                    min={80}
                    max={900}
                    step={20}
                    value={thrustKN}
                    onChange={(e) => setThrustKN(Number(e.target.value))}
                    className="w-full accent-amber-600"
                  />
                </label>
                <label className="block space-y-1">
                  <div className="flex justify-between font-bold text-[11px]">
                    <span>Fuel Load</span>
                    <span>{fuelLoadPct}%</span>
                  </div>
                  <input
                    type="range"
                    min={20}
                    max={100}
                    step={10}
                    value={fuelLoadPct}
                    onChange={(e) => setFuelLoadPct(Number(e.target.value))}
                    className="w-full accent-sky-600"
                  />
                </label>
              </div>
            )}

            {/* Live Physics Telemetry Grid */}
            <div className="grid grid-cols-2 gap-1.5 text-[11px]">
              <div className="p-2 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700">
                <div className="text-[10px] text-slate-500 font-bold">Gravity (g)</div>
                <div className="font-mono font-black">{world.gravity} m/s²</div>
              </div>
              <div className="p-2 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700">
                <div className="text-[10px] text-slate-500 font-bold">Escape Velocity</div>
                <div className="font-mono font-black text-sky-600 dark:text-sky-400">
                  {world.escapeVelKms} km/s
                </div>
              </div>
              <div className="p-2 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700">
                <div className="text-[10px] text-slate-500 font-bold">Altitude</div>
                <div className="font-mono font-black">{altitudeKm} km</div>
              </div>
              <div className="p-2 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700">
                <div className="text-[10px] text-slate-500 font-bold">Velocity</div>
                <div className="font-mono font-black">{velocityMs} m/s</div>
              </div>
              <div className="p-2 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700">
                <div className="text-[10px] text-slate-500 font-bold">Acceleration</div>
                <div className="font-mono font-black">{accelMs2} m/s²</div>
              </div>
              <div className="p-2 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700">
                <div className="text-[10px] text-slate-500 font-bold">Fuel / Mass</div>
                <div className="font-mono font-black">
                  {fuelRemPct}% · {(currentMassKg / 1000).toFixed(1)}t
                </div>
              </div>
            </div>

            <div className="text-[10px] text-slate-500 dark:text-slate-400 leading-snug">
              Escape velocity <code>v = √(2GM/R)</code> depends on planet mass &amp; radius, not surface gravity alone.
            </div>
          </aside>
        </div>
      )}

      {/* BOTTOM LAUNCH CONTROLS */}
      {simMode !== "compare" && (
        <div className="relative z-10 shrink-0 px-3 py-2 bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            {!isLaunched ? (
              <button
                onClick={handleIgnite}
                className="px-4 py-1.5 rounded-xl bg-orange-600 hover:bg-orange-500 text-white text-xs font-black flex items-center gap-1.5 shadow-sm cursor-pointer"
              >
                <Flame className="w-3.5 h-3.5" />
                Ignite Rocket Launch
              </button>
            ) : (
              <button
                onClick={() => setIsPaused((p) => !p)}
                className="px-3 py-1.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-extrabold flex items-center gap-1.5 cursor-pointer"
              >
                {isPaused ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
                {isPaused ? "Resume" : "Pause"}
              </button>
            )}
            <button
              onClick={() => setSlowMotion((s) => !s)}
              className={`px-2.5 py-1.5 rounded-xl text-xs font-bold border cursor-pointer ${slowMotion
                ? "bg-amber-500 text-white border-amber-500"
                : "bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700"
                }`}
            >
              Slow-Mo
            </button>
            <button
              onClick={handleReset}
              className="px-2.5 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-xs font-bold flex items-center gap-1 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Reset
            </button>
          </div>

          <div className="flex items-center gap-1 text-[11px] font-bold">
            <Compass className="w-3.5 h-3.5 text-sky-500" />
            {(
              [
                { id: "pad", label: "Pad" },
                { id: "closeup", label: "Close-Up" },
                { id: "follow", label: "Track Rocket" },
              ] as const
            ).map((c) => (
              <button
                key={c.id}
                onClick={() => setCamPreset(c.id)}
                className={`px-2 py-1 rounded-lg cursor-pointer ${camPreset === c.id
                  ? "bg-slate-900 dark:bg-sky-600 text-white"
                  : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300"
                  }`}
              >
                {c.label}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
