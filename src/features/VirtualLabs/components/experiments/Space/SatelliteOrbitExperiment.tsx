import React, { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { Radio, Satellite, Play, Pause, RotateCcw, Globe, CheckCircle2 } from "lucide-react";
import { sounds } from "../../../utils/soundEffects";

interface SatelliteOrbitExperimentProps {
  onStepComplete?: () => void;
  onComplete?: () => void;
}

type OrbitType = "leo" | "meo" | "geo";

const ORBIT_PRESETS: {
  id: OrbitType;
  name: string;
  satType: string;
  altitudeKm: number;
  desc: string;
  visualRadius: number;
}[] = [
  {
    id: "leo",
    name: "LEO (Low Earth)",
    satType: "Earth Observation & ISS",
    altitudeKm: 420,
    desc: "Fastest orbit (~93 min). Ideal for Earth imaging, weather, and space stations.",
    visualRadius: 3.15,
  },
  {
    id: "meo",
    name: "MEO (Medium Earth)",
    satType: "GPS Navigation Satellite",
    altitudeKm: 20200,
    desc: "12-hour orbital period. Used by global navigation constellations (GPS, Galileo).",
    visualRadius: 4.35,
  },
  {
    id: "geo",
    name: "GEO (Geostationary)",
    satType: "Telecom & TV Broadcast",
    altitudeKm: 35786,
    desc: "24-hour period matching Earth's rotation—hovers continuously over one region!",
    visualRadius: 5.55,
  },
];

// Earth gravitational constants (SI)
const GM_EARTH = 3.986004418e14; // m^3 / s^2
const R_EARTH_M = 6371000; // meters

function buildDetailedSatellite(): THREE.Group {
  const g = new THREE.Group();

  // Gold Kapton MLI thermal bus
  const bus = new THREE.Mesh(
    new THREE.BoxGeometry(0.36, 0.32, 0.36),
    new THREE.MeshStandardMaterial({ color: 0xd97706, metalness: 0.82, roughness: 0.28 })
  );
  g.add(bus);

  // Twin Photovoltaic Solar Wings
  const wingMat = new THREE.MeshStandardMaterial({
    color: 0x1e3a8a,
    metalness: 0.45,
    roughness: 0.22,
  });
  [-0.68, 0.68].forEach((wx) => {
    const wing = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.025, 0.3), wingMat);
    wing.position.set(wx, 0, 0);
    g.add(wing);
  });

  // Parabolic Communication Dish Antenna facing Earth
  const dish = new THREE.Mesh(
    new THREE.SphereGeometry(0.14, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.45),
    new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.7, roughness: 0.25, side: THREE.DoubleSide })
  );
  dish.position.set(0, -0.22, 0);
  dish.rotation.x = Math.PI;
  g.add(dish);

  return g;
}

export const SatelliteOrbitExperiment: React.FC<SatelliteOrbitExperimentProps> = ({
  onStepComplete,
  onComplete,
}) => {
  const mountRef = useRef<HTMLDivElement>(null);
  const [orbitType, setOrbitType] = useState<OrbitType>("leo");
  const [altitudeKm, setAltitudeKm] = useState<number>(420);
  const [speedMult, setSpeedMult] = useState<number>(1.0);
  const [showSignals, setShowSignals] = useState<boolean>(true);
  const [isPlaying, setIsPlaying] = useState<boolean>(true);
  const [visitedOrbits, setVisitedOrbits] = useState<Set<OrbitType>>(new Set(["leo"]));
  const completedRef = useRef<boolean>(false);

  // Exact Keplerian Orbital Physics
  const rMeters = R_EARTH_M + altitudeKm * 1000;
  const orbitalVelocityKmS = Math.sqrt(GM_EARTH / rMeters) / 1000;
  const periodSeconds = 2 * Math.PI * Math.sqrt(Math.pow(rMeters, 3) / GM_EARTH);
  const periodMinutes = periodSeconds / 60;
  const periodFormatted =
    periodMinutes < 180
      ? `${Math.round(periodMinutes)} min`
      : `${(periodMinutes / 60).toFixed(1)} hrs`;

  const visualRadius = 2.95 + (Math.log10(Math.max(200, altitudeKm)) - 2.3) * 1.15;

  const stateRef = useRef({ visualRadius, speedMult, showSignals, isPlaying, periodSeconds });
  useEffect(() => {
    stateRef.current = { visualRadius, speedMult, showSignals, isPlaying, periodSeconds };
  }, [visualRadius, speedMult, showSignals, isPlaying, periodSeconds]);

  const handleSelectOrbit = (preset: (typeof ORBIT_PRESETS)[number]) => {
    setOrbitType(preset.id);
    setAltitudeKm(preset.altitudeKm);
    sounds.playPop?.();
    onStepComplete?.();
    setVisitedOrbits((prev) => {
      const next = new Set(prev);
      next.add(preset.id);
      if (next.size === 3 && !completedRef.current) {
        completedRef.current = true;
        sounds.playSuccess?.();
        onComplete?.();
      }
      return next;
    });
  };

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const getSize = () => ({
      w: container.clientWidth || 640,
      h: container.clientHeight || 420,
    });
    const { w, h } = getSize();

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x030712);

    const camera = new THREE.PerspectiveCamera(40, w / h, 0.1, 200);
    const aspectBoost = camera.aspect < 1.4 ? 1.4 / Math.max(0.7, camera.aspect) : 1.0;
    camera.position.set(0, 5.2 * Math.min(1.3, aspectBoost), 11.2 * aspectBoost);

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(w, h);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    container.innerHTML = "";
    container.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.enablePan = false;
    controls.minDistance = 5.5;
    controls.maxDistance = 18;

    // Deep-Space Starfield
    const starCount = 700;
    const starPos = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount; i++) {
      const r = 45 + Math.random() * 40;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      starPos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      starPos[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
      starPos[i * 3 + 2] = r * Math.cos(phi);
    }
    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute("position", new THREE.BufferAttribute(starPos, 3));
    scene.add(new THREE.Points(starGeo, new THREE.PointsMaterial({ color: 0xffffff, size: 0.14 })));

    // Space Lighting (bright enough so Earth's continents & oceans are crystal clear)
    scene.add(new THREE.HemisphereLight(0xffffff, 0x334155, 1.15));
    const sunLight = new THREE.DirectionalLight(0xfffbeb, 2.2);
    sunLight.position.set(10, 6, 12);
    scene.add(sunLight);

    // Realistic 3D Planet Earth (2K NASA Continents, Oceans, Relief, Specular & Cloud Layer!)
    const loader = new THREE.TextureLoader();
    const earthTex = loader.load("/textures/earth_atmos_2048.jpg");
    earthTex.colorSpace = THREE.SRGBColorSpace;
    const earthNormal = loader.load("/textures/earth_normal_2048.jpg");
    const earthSpec = loader.load("/textures/earth_specular_2048.jpg");
    const earthCloudsTex = loader.load("/textures/earth_clouds_1024.png");
    earthCloudsTex.colorSpace = THREE.SRGBColorSpace;

    const earth = new THREE.Mesh(
      new THREE.SphereGeometry(2.15, 64, 64),
      new THREE.MeshPhongMaterial({
        map: earthTex,
        normalMap: earthNormal,
        specularMap: earthSpec,
        specular: new THREE.Color(0x334155),
        shininess: 18,
      })
    );
    scene.add(earth);

    // Rotating Cloud Layer
    const clouds = new THREE.Mesh(
      new THREE.SphereGeometry(2.18, 48, 48),
      new THREE.MeshStandardMaterial({
        map: earthCloudsTex,
        transparent: true,
        opacity: 0.55,
        depthWrite: false,
      })
    );
    earth.add(clouds);

    // Subtle Atmospheric Blue Halo
    const atmo = new THREE.Mesh(
      new THREE.SphereGeometry(2.28, 36, 36),
      new THREE.MeshBasicMaterial({
        color: 0x38bdf8,
        transparent: true,
        opacity: 0.16,
        side: THREE.BackSide,
      })
    );
    scene.add(atmo);

    // Crisp Floating "Earth" Label above North Pole
    const labelCanvas = document.createElement("canvas");
    labelCanvas.width = 256;
    labelCanvas.height = 64;
    const lctx = labelCanvas.getContext("2d")!;
    lctx.fillStyle = "rgba(15, 23, 42, 0.85)";
    lctx.beginPath();
    lctx.roundRect(16, 8, 224, 48, 24);
    lctx.fill();
    lctx.strokeStyle = "#38bdf8";
    lctx.lineWidth = 3;
    lctx.stroke();
    lctx.fillStyle = "#ffffff";
    lctx.font = "900 26px system-ui, sans-serif";
    lctx.textAlign = "center";
    lctx.textBaseline = "middle";
    lctx.fillText("PLANET EARTH", 128, 33);
    const labelTex = new THREE.CanvasTexture(labelCanvas);
    labelTex.colorSpace = THREE.SRGBColorSpace;
    const earthLabel = new THREE.Sprite(new THREE.SpriteMaterial({ map: labelTex, transparent: true }));
    earthLabel.position.set(0, 2.75, 0);
    earthLabel.scale.set(2.1, 0.52, 1);
    scene.add(earthLabel);

    // 2 Ground Communication Stations (Miniature 3D Satellite Dish Towers + "Ground Station" Label)
    const makeGroundStation = (pos: THREE.Vector3, withLabel: boolean) => {
      const g = new THREE.Group();
      g.position.copy(pos);
      g.lookAt(pos.clone().multiplyScalar(2));

      const base = new THREE.Mesh(
        new THREE.CylinderGeometry(0.04, 0.06, 0.12, 10),
        new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.6, roughness: 0.3 })
      );
      base.rotation.x = Math.PI / 2;
      base.position.z = 0.05;
      g.add(base);

      const dish = new THREE.Mesh(
        new THREE.SphereGeometry(0.11, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.45),
        new THREE.MeshStandardMaterial({ color: 0xfacc15, metalness: 0.5, roughness: 0.25, side: THREE.DoubleSide })
      );
      dish.rotation.x = -Math.PI / 2;
      dish.position.z = 0.14;
      g.add(dish);

      if (withLabel) {
        const gc = document.createElement("canvas");
        gc.width = 256;
        gc.height = 56;
        const gctx = gc.getContext("2d")!;
        gctx.fillStyle = "rgba(15, 23, 42, 0.88)";
        gctx.beginPath();
        gctx.roundRect(10, 6, 236, 44, 22);
        gctx.fill();
        gctx.strokeStyle = "#facc15";
        gctx.lineWidth = 2.5;
        gctx.stroke();
        gctx.fillStyle = "#fef08a";
        gctx.font = "800 22px system-ui, sans-serif";
        gctx.textAlign = "center";
        gctx.textBaseline = "middle";
        gctx.fillText("GROUND STATION", 128, 29);
        const gTex = new THREE.CanvasTexture(gc);
        gTex.colorSpace = THREE.SRGBColorSpace;
        const gSp = new THREE.Sprite(new THREE.SpriteMaterial({ map: gTex, transparent: true }));
        gSp.position.set(0, 0.26, 0.28);
        gSp.scale.set(1.45, 0.32, 1);
        g.add(gSp);
      }

      earth.add(g);
      return g;
    };

    const station1 = makeGroundStation(new THREE.Vector3(2.15, 0.2, 0), true);
    makeGroundStation(new THREE.Vector3(-1.5, 0.35, 1.52), false);

    // Reference LEO / MEO / GEO Orbit Rings
    ORBIT_PRESETS.forEach((p) => {
      const ring = new THREE.Mesh(
        new THREE.RingGeometry(p.visualRadius - 0.015, p.visualRadius + 0.015, 80),
        new THREE.MeshBasicMaterial({
          color: p.id === "leo" ? 0x38bdf8 : p.id === "meo" ? 0xa78bfa : 0xfbbf24,
          side: THREE.DoubleSide,
          transparent: true,
          opacity: 0.32,
        })
      );
      ring.rotation.x = Math.PI / 2;
      scene.add(ring);
    });

    // Detailed 3D Communication Satellite
    const satellite = buildDetailedSatellite();
    scene.add(satellite);

    // Animated Communication Signal Beam (Satellite <-> Ground Station)
    const beamGeo = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3()]);
    const beamMat = new THREE.LineBasicMaterial({ color: 0x22d3ee, transparent: true, opacity: 0.85 });
    const signalBeam = new THREE.Line(beamGeo, beamMat);
    scene.add(signalBeam);

    const ro = new ResizeObserver(() => {
      const { w: nw, h: nh } = getSize();
      camera.aspect = nw / nh;
      camera.updateProjectionMatrix();
      renderer.setSize(nw, nh);
    });
    ro.observe(container);

    let raf = 0;
    let angle = 0;
    const clock = new THREE.Clock();
    const s1World = new THREE.Vector3();

    const animate = () => {
      raf = requestAnimationFrame(animate);
      const dt = Math.min(clock.getDelta(), 0.05);
      const s = stateRef.current;

      if (s.isPlaying) {
        // Earth rotates once per 24h; satellite angular speed scales inversely with Kepler period
        const earthSpinRate = 0.16 * s.speedMult;
        earth.rotation.y += dt * earthSpinRate;
        const satOmega = earthSpinRate * (86400 / s.periodSeconds);
        angle += dt * Math.min(2.6, satOmega);
      }

      satellite.position.set(Math.cos(angle) * s.visualRadius, 0, Math.sin(angle) * s.visualRadius);
      satellite.lookAt(0, 0, 0);

      // Update live communication signal beam to nearest ground station
      station1.getWorldPosition(s1World);
      const inLineOfSight = satellite.position.dot(s1World) > 0;
      signalBeam.visible = s.showSignals && inLineOfSight;
      if (signalBeam.visible) {
        const arr = beamGeo.attributes.position.array as Float32Array;
        arr[0] = satellite.position.x;
        arr[1] = satellite.position.y;
        arr[2] = satellite.position.z;
        arr[3] = s1World.x;
        arr[4] = s1World.y;
        arr[5] = s1World.z;
        beamGeo.attributes.position.needsUpdate = true;
      }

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
  }, []);

  const activePreset = ORBIT_PRESETS.find((p) => p.id === orbitType)!;

  return (
    <div className="w-full h-full flex flex-col bg-slate-950 text-slate-100 overflow-hidden select-none">
      <div className="flex-1 min-h-0 flex flex-col lg:flex-row overflow-y-auto lg:overflow-hidden">
        {/* LEFT: 3D Earth & Satellite Orbit Scene */}
        <div className="flex-1 min-h-[300px] sm:min-h-[360px] lg:min-h-0 flex flex-col overflow-hidden">
          <div className="flex-1 min-h-[260px] relative">
            <div ref={mountRef} className="w-full h-full cursor-grab active:cursor-grabbing" />
          </div>

          <div className="shrink-0 px-4 py-2.5 bg-slate-900 border-t border-slate-800 flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-1.5">
              <button
                onClick={() => setIsPlaying((p) => !p)}
                className="px-3 py-1.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white font-black flex items-center gap-1 cursor-pointer"
              >
                {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                {isPlaying ? "Pause" : "Resume"}
              </button>
              <button
                onClick={() => setShowSignals((s) => !s)}
                className={`px-2.5 py-1.5 rounded-xl font-bold flex items-center gap-1 cursor-pointer border ${
                  showSignals
                    ? "bg-cyan-950 border-cyan-500 text-cyan-300"
                    : "bg-slate-800 border-slate-700 text-slate-400"
                }`}
              >
                <Radio className="w-3.5 h-3.5" /> Signals {showSignals ? "ON" : "OFF"}
              </button>
              <button
                onClick={() => {
                  handleSelectOrbit(ORBIT_PRESETS[0]);
                  setSpeedMult(1.0);
                }}
                className="p-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 cursor-pointer"
                title="Reset"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            </div>
            <div className="font-mono font-bold text-cyan-300 text-[11px] flex flex-wrap items-center gap-3">
              <span>Alt: {altitudeKm.toLocaleString()} km</span>
              <span>Vel: {orbitalVelocityKmS.toFixed(2)} km/s</span>
              <span>Period: {periodFormatted}</span>
            </div>
          </div>
        </div>

        {/* RIGHT: Orbit Presets, Sliders & Keplerian Physics */}
        <aside className="w-full lg:w-80 shrink-0 bg-slate-900 border-t lg:border-t-0 lg:border-l border-slate-800 p-4 overflow-y-auto space-y-3">
          <div>
            <h3 className="text-sm font-black text-white flex items-center gap-1.5">
              <Satellite className="w-4 h-4 text-sky-400" /> Satellite Orbit & Comms
            </h3>
            <p className="text-[11px] text-slate-400">
              Explore LEO, MEO, and GEO orbits ({visitedOrbits.size}/3 explored) and observe live Keplerian mechanics.
            </p>
          </div>

          {/* Orbit Presets */}
          <div className="space-y-1.5">
            {ORBIT_PRESETS.map((p) => (
              <button
                key={p.id}
                onClick={() => handleSelectOrbit(p)}
                className={`w-full text-left p-2.5 rounded-xl border transition-all cursor-pointer ${
                  orbitType === p.id
                    ? "bg-sky-600/25 border-sky-400 text-white"
                    : "bg-slate-800/70 border-slate-700 text-slate-300 hover:bg-slate-800"
                }`}
              >
                <div className="flex justify-between text-xs font-black">
                  <span>{p.name}</span>
                  <span className="font-mono text-sky-300">{p.altitudeKm.toLocaleString()} km</span>
                </div>
                <div className="text-[10px] text-slate-400 mt-0.5">{p.satType}</div>
              </button>
            ))}
          </div>

          {/* Interactive Sliders */}
          <div className="p-3 rounded-2xl bg-slate-800/70 border border-slate-700 space-y-2.5 text-xs">
            <label className="block space-y-1">
              <div className="flex justify-between font-extrabold text-sky-300">
                <span>Orbital Altitude</span>
                <span className="font-mono">{altitudeKm.toLocaleString()} km</span>
              </div>
              <input
                type="range"
                min={300}
                max={36000}
                step={200}
                value={altitudeKm}
                onChange={(e) => setAltitudeKm(Number(e.target.value))}
                className="w-full accent-sky-500"
              />
            </label>
            <label className="block space-y-1">
              <div className="flex justify-between font-extrabold text-amber-300">
                <span>Simulation Speed</span>
                <span className="font-mono">{speedMult.toFixed(1)}×</span>
              </div>
              <input
                type="range"
                min={0.5}
                max={3}
                step={0.5}
                value={speedMult}
                onChange={(e) => setSpeedMult(Number(e.target.value))}
                className="w-full accent-amber-400"
              />
            </label>
          </div>

          {/* Live Orbital Mechanics Card */}
          <div className="p-3 rounded-2xl bg-slate-800/80 border border-slate-700 space-y-1.5 text-xs">
            <div className="font-black text-cyan-300 flex items-center gap-1.5">
              <Globe className="w-3.5 h-3.5" /> {activePreset.name}
            </div>
            <p className="text-[11px] text-slate-300 leading-relaxed">{activePreset.desc}</p>
            <div className="font-mono text-[10px] text-sky-200 bg-slate-950/70 rounded-lg p-2 border border-slate-700">
              v = √(GM / r) = <strong>{orbitalVelocityKmS.toFixed(2)} km/s</strong>
              <br />
              T = 2π√(r³ / GM) = <strong>{periodFormatted}</strong>
            </div>
            {visitedOrbits.size === 3 && (
              <div className="text-emerald-400 font-black flex items-center gap-1 pt-0.5">
                <CheckCircle2 className="w-4 h-4" /> All 3 Orbital Regimes Mastered!
              </div>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
};
