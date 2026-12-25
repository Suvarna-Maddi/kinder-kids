import React, { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import {
  Car,
  Factory,
  Trees,
  Activity,
  RotateCcw,
  CheckCircle2,
  Play,
  Pause,
  ShieldCheck,
  Wind,
} from "lucide-react";
import { sounds } from "../../../utils/soundEffects";

interface AirPollutionExperimentProps {
  onStepComplete?: () => void;
  onComplete?: () => void;
}

function makeSmokeSpriteTexture(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext("2d")!;
  const g = ctx.createRadialGradient(64, 64, 6, 64, 64, 60);
  g.addColorStop(0, "rgba(71, 85, 105, 0.78)");
  g.addColorStop(0.5, "rgba(148, 163, 184, 0.36)");
  g.addColorStop(1, "rgba(148, 163, 184, 0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(c);
}

function makeBuildingFacadeTexture(baseHex: string, rows: number, cols: number): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 384;
  const ctx = c.getContext("2d")!;
  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 256, 384);

  const padX = 20;
  const padY = 24;
  const cw = (256 - padX * 2) / cols;
  const ch = (384 - padY * 2) / rows;
  for (let r = 0; r < rows; r++) {
    for (let col = 0; col < cols; col++) {
      ctx.fillStyle = (r + col) % 3 === 0 ? "#fde68a" : "#38bdf8";
      ctx.globalAlpha = (r + col) % 3 === 0 ? 0.85 : 0.45;
      ctx.fillRect(padX + col * cw + 6, padY + r * ch + 6, cw - 12, ch - 14);
    }
  }
  ctx.globalAlpha = 1;
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// Build realistic multi-part vehicle (sedan, bus, or truck) with wheels & cabin
function buildVehicle(kind: "sedan" | "bus" | "truck", colorHex: number): THREE.Group {
  const g = new THREE.Group();
  const bodyMat = new THREE.MeshStandardMaterial({ color: colorHex, roughness: 0.32, metalness: 0.25 });
  const glassMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.15, metalness: 0.6 });
  const wheelMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.85 });

  if (kind === "bus") {
    const body = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.52, 0.56), bodyMat);
    body.position.y = 0.34;
    body.castShadow = true;
    g.add(body);
    const win = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.18, 0.58), glassMat);
    win.position.y = 0.44;
    g.add(win);
  } else if (kind === "truck") {
    const cargo = new THREE.Mesh(
      new THREE.BoxGeometry(0.95, 0.56, 0.56),
      new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.5 })
    );
    cargo.position.set(-0.22, 0.38, 0);
    cargo.castShadow = true;
    g.add(cargo);
    const cab = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.42, 0.52), bodyMat);
    cab.position.set(0.46, 0.31, 0);
    cab.castShadow = true;
    g.add(cab);
  } else {
    const chassis = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.24, 0.48), bodyMat);
    chassis.position.y = 0.2;
    chassis.castShadow = true;
    g.add(chassis);
    const cabin = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.22, 0.42), glassMat);
    cabin.position.set(-0.04, 0.4, 0);
    g.add(cabin);
  }

  // 4 wheels
  const wheelGeo = new THREE.CylinderGeometry(0.1, 0.1, 0.08, 12);
  wheelGeo.rotateX(Math.PI / 2);
  [-0.32, 0.32].forEach((wx) => {
    [-0.26, 0.26].forEach((wz) => {
      const w = new THREE.Mesh(wheelGeo, wheelMat);
      w.position.set(wx, 0.1, wz);
      g.add(w);
    });
  });
  return g;
}

export const AirPollutionExperiment: React.FC<AirPollutionExperimentProps> = ({
  onStepComplete,
  onComplete,
}) => {
  const mountRef = useRef<HTMLDivElement>(null);
  const [traffic, setTraffic] = useState<number>(75);
  const [factory, setFactory] = useState<number>(80);
  const [greenCover, setGreenCover] = useState<number>(25);
  const [windSpeed, setWindSpeed] = useState<number>(18); // km/h
  const [windDir, setWindDir] = useState<number>(-1); // -1 = West, +1 = East
  const [isPlaying, setIsPlaying] = useState<boolean>(true);
  const [challengeSolved, setChallengeSolved] = useState<boolean>(false);
  const completedRef = useRef<boolean>(false);

  const initialAqi = 205;
  const greenMitigation = 1 - (greenCover / 100) * 0.42;
  const windDispersion = 1 - Math.min(0.28, (windSpeed / 60) * 0.28);
  const pm25 = Number(((traffic * 0.55 + factory * 0.85) * greenMitigation * windDispersion).toFixed(1));
  const pm10 = Number((pm25 * 1.65).toFixed(1));
  const co = Number(((traffic * 0.08 + factory * 0.03) * greenMitigation * windDispersion).toFixed(2));
  const no2 = Number(((traffic * 0.65 + factory * 0.55) * greenMitigation * windDispersion).toFixed(1));
  const aqi = Math.min(350, Math.max(12, Math.round(pm25 * 2.1)));

  const aqiMeta =
    aqi <= 50
      ? { label: "Good", bg: "bg-emerald-100 text-emerald-900 border-emerald-300", fog: 0xdbeafe }
      : aqi <= 100
        ? { label: "Moderate", bg: "bg-amber-100 text-amber-900 border-amber-300", fog: 0xe2e8f0 }
        : aqi <= 150
          ? { label: "Unhealthy (Sensitive)", bg: "bg-orange-100 text-orange-900 border-orange-300", fog: 0xcbd5e1 }
          : { label: "Unhealthy", bg: "bg-rose-100 text-rose-900 border-rose-300", fog: 0x94a3b8 };

  useEffect(() => {
    if (aqi <= 50 && !completedRef.current) {
      completedRef.current = true;
      setChallengeSolved(true);
      sounds.playSuccess?.();
      onStepComplete?.();
      onComplete?.();
    }
  }, [aqi, onStepComplete, onComplete]);

  const stateRef = useRef({ traffic, factory, greenCover, windSpeed, windDir, isPlaying, aqi, fogHex: aqiMeta.fog });
  useEffect(() => {
    stateRef.current = { traffic, factory, greenCover, windSpeed, windDir, isPlaying, aqi, fogHex: aqiMeta.fog };
  }, [traffic, factory, greenCover, windSpeed, windDir, isPlaying, aqi, aqiMeta.fog]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const getSize = () => ({
      w: container.clientWidth || 640,
      h: container.clientHeight || 420,
    });
    const { w, h } = getSize();

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0xcbd5e1);
    scene.fog = new THREE.FogExp2(0xcbd5e1, 0.024);

    const camera = new THREE.PerspectiveCamera(38, w / h, 0.1, 100);
    const aspectBoost = camera.aspect < 1.4 ? 1.4 / Math.max(0.7, camera.aspect) : 1.0;
    camera.position.set(0.4, 5.8 * Math.min(1.25, aspectBoost), 13.0 * aspectBoost);

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(w, h);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    container.innerHTML = "";
    container.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.enablePan = false;
    controls.minPolarAngle = 0.35;
    controls.maxPolarAngle = Math.PI / 2 - 0.12;
    controls.target.set(0, 1.3, 0);

    scene.add(new THREE.HemisphereLight(0xf8fafc, 0x475569, 1.0));
    const sun = new THREE.DirectionalLight(0xfffbeb, 1.45);
    sun.position.set(6, 10, 5);
    sun.castShadow = true;
    scene.add(sun);

    // Urban Ground + Multi-Lane Road + Dashed Lane Markings
    const ground = new THREE.Mesh(
      new THREE.BoxGeometry(14.5, 0.4, 9.2),
      new THREE.MeshStandardMaterial({ color: 0x6b7280, roughness: 0.92 })
    );
    ground.position.y = -0.2;
    ground.receiveShadow = true;
    scene.add(ground);

    const road = new THREE.Mesh(
      new THREE.BoxGeometry(14.5, 0.04, 2.0),
      new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.85 })
    );
    road.position.set(0, 0.02, 2.2);
    scene.add(road);

    const dashMat = new THREE.MeshBasicMaterial({ color: 0xfacc15 });
    for (let dx = -6.2; dx <= 6.2; dx += 1.4) {
      const dash = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.01, 0.08), dashMat);
      dash.position.set(dx, 0.045, 2.2);
      scene.add(dash);
    }

    // Realistic Multistory Residential Buildings with Facade Windows & Rooftop Parapets
    const bldgConfigs: [number, number, number, number, string, number, number][] = [
      [-4.2, -1.2, 1.5, 2.8, "#cbd5e1", 5, 3],
      [-2.3, -1.5, 1.4, 3.6, "#e2e8f0", 7, 3],
      [-0.5, -1.2, 1.5, 2.3, "#f1f5f9", 4, 3],
    ];
    bldgConfigs.forEach(([bx, bz, bw, bh, hex, rows, cols]) => {
      const tex = makeBuildingFacadeTexture(hex, rows, cols);
      const b = new THREE.Mesh(
        new THREE.BoxGeometry(bw, bh, 1.5),
        new THREE.MeshStandardMaterial({ map: tex, roughness: 0.65 })
      );
      b.position.set(bx, bh / 2, bz);
      b.castShadow = true;
      scene.add(b);
      const hvac = new THREE.Mesh(
        new THREE.BoxGeometry(0.45, 0.24, 0.45),
        new THREE.MeshStandardMaterial({ color: 0x475569 })
      );
      hvac.position.set(bx, bh + 0.12, bz);
      scene.add(hvac);
    });

    // Industrial Factory with Twin Striped Smokestacks
    const factoryHall = new THREE.Mesh(
      new THREE.BoxGeometry(2.8, 1.65, 2.1),
      new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.82 })
    );
    factoryHall.position.set(3.5, 0.82, -1.2);
    factoryHall.castShadow = true;
    scene.add(factoryHall);

    [2.8, 4.0].forEach((cx) => {
      const stack = new THREE.Mesh(
        new THREE.CylinderGeometry(0.18, 0.26, 2.8, 16),
        new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.7 })
      );
      stack.position.set(cx, 2.6, -1.2);
      stack.castShadow = true;
      scene.add(stack);
      const stripe = new THREE.Mesh(
        new THREE.CylinderGeometry(0.195, 0.21, 0.35, 16),
        new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.5 })
      );
      stripe.position.set(cx, 3.65, -1.2);
      scene.add(stripe);
    });

    // Air Quality Monitoring Station
    const station = new THREE.Mesh(
      new THREE.BoxGeometry(0.75, 1.0, 0.65),
      new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.35 })
    );
    station.position.set(1.0, 0.5, 0.4);
    scene.add(station);
    const mast = new THREE.Mesh(
      new THREE.CylinderGeometry(0.03, 0.03, 1.15, 8),
      new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.8 })
    );
    mast.position.set(1.0, 1.55, 0.4);
    scene.add(mast);

    // Urban Park Trees
    const treeCount = Math.round((greenCover / 100) * 14);
    const trunkMat = new THREE.MeshStandardMaterial({ color: 0x543824 });
    const leafMat = new THREE.MeshStandardMaterial({ color: 0x15803d, flatShading: true });
    for (let i = 0; i < treeCount; i++) {
      const tx = -5.0 + (i % 7) * 1.48;
      const tz = i < 7 ? 0.45 : -3.2;
      const tr = new THREE.Group();
      tr.position.set(tx, 0, tz);
      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.08, 0.48, 6), trunkMat);
      trunk.position.y = 0.24;
      tr.add(trunk);
      const crown = new THREE.Mesh(new THREE.DodecahedronGeometry(0.42, 1), leafMat);
      crown.position.y = 0.76;
      crown.castShadow = true;
      tr.add(crown);
      scene.add(tr);
    }

    // Realistic Moving Vehicles (Sedans, Bus, Cargo Truck)
    const vehicles: { mesh: THREE.Group; speed: number }[] = [];
    const vehicleSpecs: { kind: "sedan" | "bus" | "truck"; col: number; lane: number; spd: number }[] = [
      { kind: "sedan", col: 0xdc2626, lane: 1.75, spd: 2.5 },
      { kind: "bus", col: 0x0284c7, lane: 2.65, spd: -1.9 },
      { kind: "truck", col: 0xf59e0b, lane: 1.75, spd: 2.1 },
      { kind: "sedan", col: 0x10b981, lane: 2.65, spd: -2.6 },
      { kind: "sedan", col: 0x7c3aed, lane: 1.75, spd: 2.3 },
      { kind: "truck", col: 0xea580c, lane: 2.65, spd: -2.0 },
    ];
    vehicleSpecs.forEach((vs, idx) => {
      const v = buildVehicle(vs.kind, vs.col);
      v.position.set(-5.8 + idx * 2.2, 0.04, vs.lane);
      if (vs.spd < 0) v.rotation.y = Math.PI;
      scene.add(v);
      vehicles.push({ mesh: v, speed: vs.spd });
    });

    // Volumetric Factory Smoke Plumes dispersing with Wind Speed & Direction
    const smokeTex = makeSmokeSpriteTexture();
    const smokeSprites: { sp: THREE.Sprite; baseX: number; speed: number }[] = [];
    for (let i = 0; i < 22; i++) {
      const sp = new THREE.Sprite(
        new THREE.SpriteMaterial({ map: smokeTex, transparent: true, opacity: 0.45, depthWrite: false })
      );
      const bx = i % 2 === 0 ? 2.8 : 4.0;
      sp.position.set(bx, 4.0 + (i % 11) * 0.32, -1.2);
      sp.scale.setScalar(0.95);
      scene.add(sp);
      smokeSprites.push({ sp, baseX: bx, speed: 0.52 + (i % 4) * 0.14 });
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
      const s = stateRef.current;

      const targetBg = new THREE.Color(s.fogHex);
      (scene.background as THREE.Color).lerp(targetBg, 0.05);
      (scene.fog as THREE.FogExp2).color.lerp(targetBg, 0.05);
      (scene.fog as THREE.FogExp2).density = 0.013 + (s.aqi / 350) * 0.042;

      const activeCars = Math.round((s.traffic / 100) * vehicles.length);
      vehicles.forEach((v, idx) => {
        v.mesh.visible = idx < activeCars;
        if (s.isPlaying && v.mesh.visible) {
          v.mesh.position.x += dt * v.speed;
          if (v.mesh.position.x > 6.8) v.mesh.position.x = -6.8;
          if (v.mesh.position.x < -6.8) v.mesh.position.x = 6.8;
        }
      });

      const emitFactor = s.factory / 100;
      const windDrift = (s.windSpeed / 25) * s.windDir;
      smokeSprites.forEach((sm) => {
        sm.sp.visible = emitFactor > 0.05;
        if (s.isPlaying && sm.sp.visible) {
          sm.sp.position.y += dt * sm.speed;
          sm.sp.position.x += dt * windDrift;
          const hFrac = (sm.sp.position.y - 4.0) / 3.4;
          sm.sp.scale.setScalar(0.7 + hFrac * 1.65);
          sm.sp.material.opacity = Math.max(0, (1 - hFrac) * 0.58 * emitFactor);
          if (sm.sp.position.y > 7.4) {
            sm.sp.position.set(sm.baseX, 4.0, -1.2);
          }
        }
      });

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
  }, [greenCover]);

  return (
    <div className="w-full h-full flex flex-col bg-[#f8fafc] text-slate-900 overflow-hidden select-none">
      <div className="flex-1 min-h-0 flex flex-col lg:flex-row overflow-y-auto lg:overflow-hidden">
        {/* LEFT: 3D City & Air Quality Scene */}
        <div className="flex-1 min-h-[300px] sm:min-h-[360px] lg:min-h-0 flex flex-col overflow-hidden">
          <div className="flex-1 min-h-[260px] relative">
            <div ref={mountRef} className="w-full h-full cursor-grab active:cursor-grabbing" />
          </div>

          <div className="shrink-0 px-4 py-2.5 bg-white border-t border-slate-200 flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-1.5">
              <button
                onClick={() => setIsPlaying((p) => !p)}
                className="px-3 py-1.5 rounded-xl bg-sky-700 hover:bg-sky-800 text-white font-black flex items-center gap-1 cursor-pointer"
              >
                {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                {isPlaying ? "Pause" : "Resume"}
              </button>
              <button
                onClick={() => {
                  setTraffic(75);
                  setFactory(80);
                  setGreenCover(25);
                  setWindSpeed(18);
                  setWindDir(-1);
                }}
                className="p-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 cursor-pointer"
                title="Reset"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-mono text-slate-500">Initial AQI: {initialAqi}</span>
              <span className={`px-2.5 py-1 rounded-full border font-mono font-black text-xs ${aqiMeta.bg}`}>
                AQI: {aqi} ({aqiMeta.label})
              </span>
            </div>
          </div>
        </div>

        {/* RIGHT: Live AQI Dashboard, Wind & Emission Sliders, Clean Air Actions */}
        <aside className="w-full lg:w-80 shrink-0 bg-white border-t lg:border-t-0 lg:border-l border-slate-200 p-4 overflow-y-auto space-y-3">
          <div>
            <h3 className="text-sm font-black text-slate-900">Air Quality Monitoring</h3>
            <p className="text-[11px] text-slate-500">
              Reduce emissions and adjust wind & green spaces to bring simulated AQI ≤ 50.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-1.5 text-xs">
            <div className="p-2 rounded-xl bg-slate-50 border border-slate-200">
              <div className="text-[10px] font-bold text-slate-500">PM2.5</div>
              <div className="font-mono font-black text-slate-900">{pm25} µg/m³</div>
            </div>
            <div className="p-2 rounded-xl bg-slate-50 border border-slate-200">
              <div className="text-[10px] font-bold text-slate-500">PM10</div>
              <div className="font-mono font-black text-slate-900">{pm10} µg/m³</div>
            </div>
            <div className="p-2 rounded-xl bg-slate-50 border border-slate-200">
              <div className="text-[10px] font-bold text-slate-500">CO</div>
              <div className="font-mono font-black text-slate-900">{co} ppm</div>
            </div>
            <div className="p-2 rounded-xl bg-slate-50 border border-slate-200">
              <div className="text-[10px] font-bold text-slate-500">NO₂</div>
              <div className="font-mono font-black text-slate-900">{no2} ppb</div>
            </div>
          </div>
          <div className="text-[10px] text-slate-400 flex items-center gap-1">
            <Activity className="w-3 h-3" /> Educational simulated readings (not live sensor data).
          </div>

          <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200 space-y-2 text-xs">
            <label className="block space-y-0.5">
              <div className="flex justify-between font-extrabold text-rose-700">
                <span className="flex items-center gap-1"><Car className="w-3.5 h-3.5" /> Traffic</span>
                <span className="font-mono">{traffic}%</span>
              </div>
              <input type="range" min={0} max={100} value={traffic} onChange={(e) => setTraffic(Number(e.target.value))} className="w-full accent-rose-600" />
            </label>
            <label className="block space-y-0.5">
              <div className="flex justify-between font-extrabold text-slate-700">
                <span className="flex items-center gap-1"><Factory className="w-3.5 h-3.5" /> Factory Emissions</span>
                <span className="font-mono">{factory}%</span>
              </div>
              <input type="range" min={0} max={100} value={factory} onChange={(e) => setFactory(Number(e.target.value))} className="w-full accent-slate-600" />
            </label>
            <label className="block space-y-0.5">
              <div className="flex justify-between font-extrabold text-emerald-700">
                <span className="flex items-center gap-1"><Trees className="w-3.5 h-3.5" /> Urban Green Cover</span>
                <span className="font-mono">{greenCover}%</span>
              </div>
              <input type="range" min={0} max={100} value={greenCover} onChange={(e) => setGreenCover(Number(e.target.value))} className="w-full accent-emerald-600" />
            </label>
            <label className="block space-y-0.5">
              <div className="flex justify-between font-extrabold text-sky-700">
                <span className="flex items-center gap-1"><Wind className="w-3.5 h-3.5" /> Wind Speed</span>
                <span className="font-mono">{windSpeed} km/h ({windDir < 0 ? "West" : "East"})</span>
              </div>
              <div className="flex items-center gap-2">
                <input type="range" min={0} max={60} value={windSpeed} onChange={(e) => setWindSpeed(Number(e.target.value))} className="flex-1 accent-sky-600" />
                <button
                  onClick={() => setWindDir((d) => -d)}
                  className="px-2 py-0.5 rounded-md bg-white border border-sky-200 text-[10px] font-bold text-sky-800 cursor-pointer"
                >
                  Flip
                </button>
              </div>
            </label>
          </div>

          <div className="p-3 rounded-2xl bg-emerald-50 border border-emerald-200 space-y-1.5 text-xs">
            <div className="font-black text-emerald-950 flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-emerald-600" /> Clean Air Challenges
            </div>
            <div className="grid grid-cols-2 gap-1.5">
              <button onClick={() => setTraffic((t) => Math.max(10, t - 35))} className="px-2 py-1.5 rounded-lg bg-white hover:bg-emerald-100 border border-emerald-200 text-[10px] font-extrabold cursor-pointer">
                Add Public Transit
              </button>
              <button onClick={() => setFactory((f) => Math.max(10, f - 40))} className="px-2 py-1.5 rounded-lg bg-white hover:bg-emerald-100 border border-emerald-200 text-[10px] font-extrabold cursor-pointer">
                Factory Scrubbers
              </button>
              <button onClick={() => setGreenCover((g) => Math.min(100, g + 35))} className="px-2 py-1.5 rounded-lg bg-white hover:bg-emerald-100 border border-emerald-200 text-[10px] font-extrabold cursor-pointer">
                Plant Urban Forest
              </button>
              <button onClick={() => setTraffic((t) => Math.max(0, t - 25))} className="px-2 py-1.5 rounded-lg bg-white hover:bg-emerald-100 border border-emerald-200 text-[10px] font-extrabold cursor-pointer">
                Reduce Car Traffic
              </button>
            </div>
            {challengeSolved && (
              <div className="text-emerald-700 font-black flex items-center gap-1 pt-0.5">
                <CheckCircle2 className="w-4 h-4" /> Clean Air Achieved (AQI ≤ 50)!
              </div>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
};
