import React, { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { Play, Pause, RotateCcw, Sun, Moon, MapPin, Compass, ChevronRight, ChevronLeft } from "lucide-react";
import { sounds } from "../../../utils/soundEffects";
import sunImg from "@/assets/sunp.png";

interface EarthRotationExperimentProps {
  onStepComplete?: () => void;
  onComplete?: () => void;
}

type ViewPreset = "complete" | "closeup" | "tilt" | "daynight";

interface GeoLocation {
  id: string;
  name: string;
  lat: number; // degrees North (+) / South (-)
  lon: number; // degrees East (+) / West (-)
}

const LOCATIONS: GeoLocation[] = [
  { id: "india", name: "India", lat: 20.6, lon: 78.9 },
  { id: "usa", name: "United States", lat: 39.8, lon: -98.5 },
  { id: "uk", name: "United Kingdom", lat: 55.4, lon: -3.4 },
  { id: "australia", name: "Australia", lat: -25.3, lon: 133.8 },
  { id: "japan", name: "Japan", lat: 36.2, lon: 138.3 },
];

const GUIDED_STEPS = [
  {
    step: 1,
    title: "Where Does Daylight Come From?",
    view: "complete" as ViewPreset,
    text: "The Sun shines light continuously across space. The half of Earth facing the Sun is illuminated and experiences Daytime.",
  },
  {
    step: 2,
    title: "Why Is One Side Dark?",
    view: "daynight" as ViewPreset,
    text: "Earth is a solid sphere, so sunlight cannot pass through it. The opposite hemisphere faces away from the Sun and experiences Nighttime.",
  },
  {
    step: 3,
    title: "Earth's 23.5° Axial Tilt",
    view: "tilt" as ViewPreset,
    text: "Earth's rotational axis passes from the North Pole to the South Pole at a 23.5° tilt relative to its orbital plane. This tilt causes seasons (while rotation causes day and night).",
  },
  {
    step: 4,
    title: "Eastward Rotation (24 Hours)",
    view: "closeup" as ViewPreset,
    text: "Earth spins eastward around its tilted axis once every 24 hours. The boundary separating light and dark is called the Day-Night Terminator.",
  },
  {
    step: 5,
    title: "How Day Becomes Night",
    view: "daynight" as ViewPreset,
    text: "Watch the selected country pin move across the sunlit hemisphere toward the sunset terminator and enter the dark night hemisphere.",
  },
  {
    step: 6,
    title: "How Night Becomes Day",
    view: "complete" as ViewPreset,
    text: "As Earth keeps spinning eastward, the country rotates through night and crosses the sunrise terminator back into daylight!",
  },
];

function latLonToVec3(latDeg: number, lonDeg: number, radius: number): THREE.Vector3 {
  const phi = THREE.MathUtils.degToRad(90 - latDeg);
  const theta = THREE.MathUtils.degToRad(lonDeg + 180);
  return new THREE.Vector3(
    -radius * Math.sin(phi) * Math.cos(theta),
    radius * Math.cos(phi),
    radius * Math.sin(phi) * Math.sin(theta)
  );
}

function makeHDLabel(text: string, borderHex: string): THREE.Sprite {
  const c = document.createElement("canvas");
  c.width = 1024;
  c.height = 192;
  const ctx = c.getContext("2d")!;
  ctx.clearRect(0, 0, 1024, 192);
  ctx.fillStyle = "rgba(15, 23, 42, 0.94)";
  ctx.beginPath();
  ctx.roundRect(24, 24, 976, 144, 72);
  ctx.fill();
  ctx.strokeStyle = borderHex;
  ctx.lineWidth = 10;
  ctx.stroke();

  ctx.fillStyle = "#ffffff";
  ctx.font = "800 64px system-ui, -apple-system, Segoe UI, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(text, 512, 98);

  const tex = new THREE.CanvasTexture(c);
  tex.minFilter = THREE.LinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false }));
  sp.scale.set(1.85, 0.35, 1);
  return sp;
}

export const EarthRotationExperiment: React.FC<EarthRotationExperimentProps> = ({
  onStepComplete,
  onComplete,
}) => {
  const mountRef = useRef<HTMLDivElement>(null);
  const [isPlaying, setIsPlaying] = useState(true);
  const [speedMult, setSpeedMult] = useState<number>(1);
  const [simHours, setSimHours] = useState<number>(6.0); // 0..24 educational solar day
  const [viewPreset, setViewPreset] = useState<ViewPreset>("complete");
  const [selectedLocId, setSelectedLocId] = useState<string>("india");
  const [stepIdx, setStepIdx] = useState<number>(0);

  const stateRef = useRef({ isPlaying, speedMult, simHours, viewPreset, selectedLocId });
  stateRef.current = { isPlaying, speedMult, simHours, viewPreset, selectedLocId };

  const selectedLoc = LOCATIONS.find((l) => l.id === selectedLocId) || LOCATIONS[0];
  const currentStep = GUIDED_STEPS[stepIdx];

  // Educational local simulation time for selected location (Sun is on -X side)
  const localHours = (((simHours + selectedLoc.lon / 15) % 24) + 24) % 24;
  const localPhase =
    localHours >= 5.5 && localHours < 7.5
      ? "Sunrise 🌅"
      : localHours >= 7.5 && localHours < 17.5
      ? "Daytime ☀️"
      : localHours >= 17.5 && localHours < 19.5
      ? "Sunset 🌇"
      : "Nighttime 🌙";

  const formatTime = (h: number) => {
    const hh = Math.floor(h) % 24;
    const mm = Math.floor((h - Math.floor(h)) * 60);
    return `${String(hh).padStart(2, "0")}:${String(mm).padStart(2, "0")}`;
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
    scene.background = new THREE.Color(0x020617);

    const camera = new THREE.PerspectiveCamera(42, w / h, 0.1, 160);
    const aspectBoost = camera.aspect < 1.4 ? 1.4 / Math.max(0.7, camera.aspect) : 1.0;
    camera.position.set(-0.4, 1.35 * Math.min(1.25, aspectBoost), 6.9 * aspectBoost);

    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
    renderer.setSize(w, h);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    container.innerHTML = "";
    container.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.06;
    controls.minDistance = 3.2;
    controls.maxDistance = 18;

    // Deep-space starfield
    const starCount = 1200;
    const starPos = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount; i++) {
      const r = 45 + Math.random() * 55;
      const th = Math.random() * Math.PI * 2;
      const ph = Math.acos(2 * Math.random() - 1);
      starPos[i * 3] = r * Math.sin(ph) * Math.cos(th);
      starPos[i * 3 + 1] = r * Math.sin(ph) * Math.sin(th);
      starPos[i * 3 + 2] = r * Math.cos(ph);
    }
    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute("position", new THREE.BufferAttribute(starPos, 3));
    scene.add(new THREE.Points(starGeo, new THREE.PointsMaterial({ color: 0xf8fafc, size: 0.18 })));

    // ============================================================
    // 1. LARGE VISIBLE SUN ON THE LEFT (-X) + ANIMATED SUNLIGHT RAYS
    // ============================================================
    const texLoader = new THREE.TextureLoader();
    const sunGroup = new THREE.Group();
    sunGroup.position.set(-4.35, 0, 0);
    scene.add(sunGroup);

    const sunTex = texLoader.load(sunImg);
    sunTex.colorSpace = THREE.SRGBColorSpace;
    const sunSprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: sunTex, transparent: true }));
    sunSprite.scale.set(4.5, 4.5, 1);
    sunGroup.add(sunSprite);

    const sunLabel = makeHDLabel("SUN (Light Source)", "#f59e0b");
    sunLabel.position.set(0, 2.45, 0);
    sunGroup.add(sunLabel);

    // Strong parallel directional sunlight from the Sun (-X -> +X) creating an exact Day/Night Terminator!
    const sunDirLight = new THREE.DirectionalLight(0xfffbeb, 3.8);
    sunDirLight.position.set(-12, 0, 0);
    scene.add(sunDirLight);
    scene.add(new THREE.AmbientLight(0x0f172a, 0.22));

    // Translucent golden sunlight illumination beam from Sun -> Earth's sunlit hemisphere
    const beamMesh = new THREE.Mesh(
      new THREE.CylinderGeometry(1.55, 1.85, 3.2, 24, 1, true),
      new THREE.MeshBasicMaterial({
        color: 0xfde047,
        transparent: true,
        opacity: 0.08,
        side: THREE.DoubleSide,
        depthWrite: false,
      })
    );
    beamMesh.rotation.z = Math.PI / 2;
    beamMesh.position.set(-1.6, 0, 0);
    scene.add(beamMesh);

    // Animated golden sunlight photon streams travelling Left -> Right (Sun -> Earth)
    const photonGroup = new THREE.Group();
    scene.add(photonGroup);
    const photons: { mesh: THREE.Mesh; yOff: number; zOff: number; phase: number }[] = [];
    const photonGeo = new THREE.CapsuleGeometry(0.024, 0.24, 6, 8);
    const photonMat = new THREE.MeshBasicMaterial({ color: 0xfef08a, transparent: true, opacity: 0.85 });
    const rayY = [-1.2, -0.6, 0, 0.6, 1.2];
    rayY.forEach((yOff, rIdx) => {
      for (let k = 0; k < 3; k++) {
        const pm = new THREE.Mesh(photonGeo, photonMat);
        pm.rotation.z = Math.PI / 2;
        photonGroup.add(pm);
        photons.push({ mesh: pm, yOff, zOff: (rIdx % 2 === 0 ? 0.12 : -0.12), phase: k / 3 + rIdx * 0.11 });
      }
    });

    // ============================================================
    // 2. LARGE REALISTIC 2K NASA EARTH WITH 23.5° AXIAL TILT
    // ============================================================
    const earthSystem = new THREE.Group();
    earthSystem.position.set(1.45, 0, 0);
    scene.add(earthSystem);

    const earthR = 2.02;

    // Subtle Vertical Perpendicular Reference Line (0° to orbital plane)
    const refLine = new THREE.Mesh(
      new THREE.CylinderGeometry(0.014, 0.014, 5.4, 8),
      new THREE.MeshBasicMaterial({ color: 0x94a3b8, transparent: true, opacity: 0.45 })
    );
    earthSystem.add(refLine);

    // Curved 23.5° Angle Arc between vertical reference and tilted rotational axis
    const tiltRad = THREE.MathUtils.degToRad(23.5);
    const arcCurve = new THREE.EllipseCurve(0, 0, 2.25, 2.25, Math.PI / 2 - tiltRad, Math.PI / 2, false, 0);
    const arcPts = arcCurve.getPoints(28).map((pt) => new THREE.Vector3(pt.x, pt.y, 0));
    const arcGeo = new THREE.BufferGeometry().setFromPoints(arcPts);
    const tiltArc = new THREE.Line(arcGeo, new THREE.LineBasicMaterial({ color: 0x38bdf8 }));
    earthSystem.add(tiltArc);

    const tiltLabel = makeHDLabel("23.5° AXIAL TILT", "#38bdf8");
    tiltLabel.position.set(0.95, 2.65, 0);
    earthSystem.add(tiltLabel);

    // Clear Day & Night hemisphere labels outside Earth
    const dayLabel = makeHDLabel("DAY – Facing Sun", "#fbbf24");
    dayLabel.position.set(-1.65, -2.42, 0);
    const nightLabel = makeHDLabel("NIGHT – Away from Sun", "#6366f1");
    nightLabel.position.set(1.65, -2.42, 0);
    earthSystem.add(dayLabel, nightLabel);

    // Tilted Axial Frame (fixed 23.5° tilt while Earth rotates eastward inside it!)
    const axialTiltGroup = new THREE.Group();
    axialTiltGroup.rotation.z = -tiltRad;
    earthSystem.add(axialTiltGroup);

    // Continuous 3D Rotational Axis Rod passing straight through Earth's center (North -> South Pole)
    const axisRod = new THREE.Mesh(
      new THREE.CylinderGeometry(0.03, 0.03, 5.7, 14),
      new THREE.MeshBasicMaterial({ color: 0x38bdf8 })
    );
    axialTiltGroup.add(axisRod);

    // Curved Eastward Rotation Arrow circling around North Pole of tilted axis
    const rotArrowGroup = new THREE.Group();
    rotArrowGroup.position.set(0, earthR + 0.36, 0);
    const rotArc = new THREE.Mesh(
      new THREE.TorusGeometry(0.45, 0.026, 10, 28, Math.PI * 1.45),
      new THREE.MeshBasicMaterial({ color: 0x38bdf8 })
    );
    rotArc.rotation.x = Math.PI / 2;
    const rotHead = new THREE.Mesh(
      new THREE.ConeGeometry(0.075, 0.18, 12),
      new THREE.MeshBasicMaterial({ color: 0x38bdf8 })
    );
    rotHead.position.set(0.45 * Math.cos(Math.PI * 1.45), 0, -0.45 * Math.sin(Math.PI * 1.45));
    rotHead.rotation.z = -Math.PI / 2;
    rotArrowGroup.add(rotArc, rotHead);
    axialTiltGroup.add(rotArrowGroup);

    const northLabel = makeHDLabel("NORTH POLE", "#38bdf8");
    northLabel.position.set(0, 3.05, 0);
    northLabel.scale.set(1.2, 0.25, 1);
    const southLabel = makeHDLabel("SOUTH POLE", "#38bdf8");
    southLabel.position.set(0, -3.05, 0);
    southLabel.scale.set(1.2, 0.25, 1);
    axialTiltGroup.add(northLabel, southLabel);

    // Rotating Earth Globe (2K NASA Blue Marble + Normal + Specular + Clouds + Atmosphere)
    const earthSpinGroup = new THREE.Group();
    axialTiltGroup.add(earthSpinGroup);
    const earthColor = texLoader.load("/textures/earth_atmos_2048.jpg");
    earthColor.colorSpace = THREE.SRGBColorSpace;
    const earthNormal = texLoader.load("/textures/earth_normal_2048.jpg");
    const earthSpec = texLoader.load("/textures/earth_specular_2048.jpg");

    const earthMesh = new THREE.Mesh(
      new THREE.SphereGeometry(earthR, 64, 48),
      new THREE.MeshPhongMaterial({
        map: earthColor,
        normalMap: earthNormal,
        specularMap: earthSpec,
        specular: new THREE.Color(0x334155),
        shininess: 18,
      })
    );
    earthSpinGroup.add(earthMesh);

    const cloudsTex = texLoader.load("/textures/earth_clouds_1024.png");
    const cloudsMesh = new THREE.Mesh(
      new THREE.SphereGeometry(earthR * 1.015, 48, 36),
      new THREE.MeshPhongMaterial({
        map: cloudsTex,
        transparent: true,
        opacity: 0.58,
        depthWrite: false,
      })
    );
    earthSpinGroup.add(cloudsMesh);

    // Atmospheric blue scatter halo
    const atmoHalo = new THREE.Mesh(
      new THREE.SphereGeometry(earthR * 1.06, 40, 32),
      new THREE.MeshBasicMaterial({
        color: 0x38bdf8,
        transparent: true,
        opacity: 0.14,
        side: THREE.BackSide,
      })
    );
    earthSpinGroup.add(atmoHalo);

    // Interactive 3D Location Marker Pin (rotates WITH Earth!)
    const pinMesh = new THREE.Mesh(
      new THREE.SphereGeometry(0.075, 16, 12),
      new THREE.MeshBasicMaterial({ color: 0xf43f5e })
    );
    const pinRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.11, 0.018, 8, 20),
      new THREE.MeshBasicMaterial({ color: 0xfef08a })
    );
    pinMesh.add(pinRing);
    earthSpinGroup.add(pinMesh);

    // Responsive ResizeObserver
    const ro = new ResizeObserver(() => {
      const { w: nw, h: nh } = getSize();
      camera.aspect = nw / nh;
      camera.updateProjectionMatrix();
      renderer.setSize(nw, nh);
    });
    ro.observe(container);

    let raf = 0;
    let lastTime = performance.now();
    let internalHours = stateRef.current.simHours;
    let uiSyncAcc = 0;

    const camPresets: Record<ViewPreset, { pos: THREE.Vector3; target: THREE.Vector3 }> = {
      complete: { pos: new THREE.Vector3(-0.4, 1.35, 6.9), target: new THREE.Vector3(-0.4, 0, 0) },
      closeup: { pos: new THREE.Vector3(1.45, 0.7, 5.4), target: new THREE.Vector3(1.45, 0, 0) },
      tilt: { pos: new THREE.Vector3(1.45, 1.4, 6.6), target: new THREE.Vector3(1.45, 0.25, 0) },
      daynight: { pos: new THREE.Vector3(1.45, 2.5, 6.5), target: new THREE.Vector3(0.5, 0, 0) },
    };

    const animate = (now: number) => {
      raf = requestAnimationFrame(animate);
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      const s = stateRef.current;

      if (s.isPlaying) {
        internalHours = (internalHours + dt * 1.4 * s.speedMult) % 24;
        uiSyncAcc += dt;
        if (uiSyncAcc > 0.12) {
          uiSyncAcc = 0;
          setSimHours(internalHours);
        }
      } else {
        internalHours = s.simHours;
      }

      // Eastward rotation (+Y in Earth's tilted local frame)
      earthSpinGroup.rotation.y = (internalHours / 24) * Math.PI * 2;
      cloudsMesh.rotation.y += dt * 0.015 * (s.isPlaying ? s.speedMult : 0);

      // Animate golden sunlight photons streaming Left -> Right (from Sun to Earth's sunlit hemisphere)
      photons.forEach((ph) => {
        const u = ((now * 0.00055 * (s.isPlaying ? s.speedMult : 0.25)) + ph.phase) % 1;
        const x = THREE.MathUtils.lerp(-2.55, -0.58, u);
        ph.mesh.position.set(x, ph.yOff, ph.zOff);
      });

      // Update location pin on Earth's surface
      const loc = LOCATIONS.find((l) => l.id === s.selectedLocId) || LOCATIONS[0];
      const pinPos = latLonToVec3(loc.lat, loc.lon, earthR * 1.03);
      pinMesh.position.copy(pinPos);
      pinRing.lookAt(pinPos.clone().multiplyScalar(2));
      pinRing.scale.setScalar(1 + 0.2 * Math.sin(now * 0.006));

      // Smooth camera transition for view preset
      const preset = camPresets[s.viewPreset];
      controls.target.lerp(preset.target, 0.07);
      if (camera.position.distanceTo(preset.pos) > 0.15 && !controls.enabled) {
        camera.position.lerp(preset.pos, 0.07);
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
    };
  }, []);

  return (
    <div className="w-full h-full flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white overflow-hidden select-none">
      {/* MAIN BODY: Large 3D Sun-Earth Scene + Compact Right Educational Panel */}
      <div className="flex-1 min-h-0 flex flex-col lg:flex-row overflow-y-auto lg:overflow-hidden">
        <div className="relative flex-1 min-h-[320px] sm:min-h-[380px] lg:min-h-0 bg-[#020617] overflow-hidden">
          <div ref={mountRef} className="w-full h-full min-h-[320px] cursor-grab active:cursor-grabbing" />

          {/* Top-Left View Mode Switcher */}
          <div className="absolute top-2.5 left-2.5 z-10 flex flex-wrap gap-1 bg-slate-900/85 backdrop-blur-sm p-1 rounded-xl border border-slate-700">
            {(
              [
                { id: "complete", label: "Complete View" },
                { id: "closeup", label: "Earth Close-Up" },
                { id: "tilt", label: "23.5° Tilt" },
                { id: "daynight", label: "Day-Night" },
              ] as const
            ).map((v) => (
              <button
                key={v.id}
                onClick={() => setViewPreset(v.id)}
                className={`px-2 py-1 rounded-lg text-[10px] font-extrabold transition cursor-pointer ${
                  viewPreset === v.id
                    ? "bg-sky-600 text-white"
                    : "text-slate-300 hover:bg-slate-800"
                }`}
              >
                {v.label}
              </button>
            ))}
          </div>

          {/* Top-Right 24-Hour Educational Clock */}
          <div className="pointer-events-none absolute top-2.5 right-2.5 z-10 px-2.5 py-1 rounded-xl bg-slate-900/85 border border-slate-700 text-xs font-mono font-black text-amber-300">
            Sim Time: {formatTime(simHours)} / 24:00
          </div>
        </div>

        {/* RIGHT EDUCATIONAL PANEL (Theme-Aware, Non-Clipped) */}
        <aside className="w-full lg:w-80 shrink-0 bg-white dark:bg-slate-900 border-t lg:border-t-0 lg:border-l border-slate-200 dark:border-slate-800 p-3.5 overflow-y-auto space-y-3">
          {/* Guided 6-Step Learning Card */}
          <div className="rounded-2xl bg-sky-50 dark:bg-sky-950/40 border border-sky-200 dark:border-sky-800 p-3 space-y-2">
            <div className="flex items-center justify-between text-[10px] font-black uppercase tracking-wider text-sky-700 dark:text-sky-400">
              <span>Step {currentStep.step} of {GUIDED_STEPS.length}</span>
              <Compass className="w-3.5 h-3.5" />
            </div>
            <h3 className="text-xs font-black text-slate-900 dark:text-white">{currentStep.title}</h3>
            <p className="text-[11px] text-slate-700 dark:text-slate-300 leading-relaxed">{currentStep.text}</p>
            <div className="flex items-center gap-1.5 pt-1">
              <button
                onClick={() => {
                  const prev = (stepIdx - 1 + GUIDED_STEPS.length) % GUIDED_STEPS.length;
                  setStepIdx(prev);
                  setViewPreset(GUIDED_STEPS[prev].view);
                  sounds.playClick?.();
                }}
                className="flex-1 py-1.5 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-[11px] font-bold text-slate-700 dark:text-slate-200 flex items-center justify-center gap-1 cursor-pointer"
              >
                <ChevronLeft className="w-3.5 h-3.5" /> Prev
              </button>
              <button
                onClick={() => {
                  const next = (stepIdx + 1) % GUIDED_STEPS.length;
                  setStepIdx(next);
                  setViewPreset(GUIDED_STEPS[next].view);
                  sounds.playClick?.();
                  onStepComplete?.();
                  if (next === GUIDED_STEPS.length - 1) onComplete?.();
                }}
                className="flex-1 py-1.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-[11px] font-bold text-white flex items-center justify-center gap-1 cursor-pointer"
              >
                Next <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Interactive Location Explorer */}
          <div className="space-y-2">
            <div className="text-[10px] font-black uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1">
              <MapPin className="w-3 h-3 text-rose-500" />
              Explore Location on Rotating Earth
            </div>
            <div className="flex flex-wrap gap-1">
              {LOCATIONS.map((loc) => (
                <button
                  key={loc.id}
                  onClick={() => {
                    setSelectedLocId(loc.id);
                    sounds.playPop?.();
                  }}
                  className={`px-2 py-1 rounded-lg text-[11px] font-bold border transition cursor-pointer ${
                    selectedLocId === loc.id
                      ? "bg-rose-600 text-white border-rose-600"
                      : "bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700"
                  }`}
                >
                  {loc.name}
                </button>
              ))}
            </div>
            <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-xs space-y-1">
              <div className="flex items-center justify-between font-black">
                <span>{selectedLoc.name}</span>
                <span className="text-sky-600 dark:text-sky-400">{localPhase}</span>
              </div>
              <div className="text-[11px] text-slate-600 dark:text-slate-300">
                Approx. Sim Local Time: <strong>{formatTime(localHours)}</strong>
              </div>
            </div>
          </div>

          {/* Quick Science Key */}
          <div className="grid grid-cols-2 gap-1.5 text-[10px] font-bold">
            <div className="p-2 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 text-amber-900 dark:text-amber-200 flex items-center gap-1.5">
              <Sun className="w-3.5 h-3.5 text-amber-500 shrink-0" />
              Facing Sun = Day
            </div>
            <div className="p-2 rounded-xl bg-indigo-50 dark:bg-indigo-950/40 border border-indigo-200 dark:border-indigo-800 text-indigo-900 dark:text-indigo-200 flex items-center gap-1.5">
              <Moon className="w-3.5 h-3.5 text-indigo-500 shrink-0" />
              Away = Night
            </div>
          </div>
        </aside>
      </div>

      {/* BOTTOM PLAYBACK + 24-HOUR TIMELINE BAR */}
      <div className="relative z-10 shrink-0 px-3 py-2 bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          <button
            onClick={() => setIsPlaying((p) => !p)}
            className="px-3 py-1.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-extrabold flex items-center gap-1.5 cursor-pointer"
          >
            {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            {isPlaying ? "Pause" : "Start"}
          </button>
          {[0.3, 1, 2.5].map((sp) => (
            <button
              key={sp}
              onClick={() => setSpeedMult(sp)}
              className={`px-2 py-1 rounded-lg text-[11px] font-extrabold cursor-pointer ${
                speedMult === sp
                  ? "bg-slate-900 dark:bg-sky-500 text-white"
                  : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300"
              }`}
            >
              {sp === 0.3 ? "Slow" : sp === 1 ? "1×" : "Fast"}
            </button>
          ))}
          <button
            onClick={() => {
              setSimHours(6);
              setIsPlaying(true);
              setSpeedMult(1);
              setViewPreset("complete");
            }}
            className="p-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 cursor-pointer"
            title="Reset"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Interactive 24-Hour Rotation Timeline */}
        <label className="flex items-center gap-2 text-[11px] font-bold text-slate-700 dark:text-slate-300">
          <span>24h Cycle:</span>
          <input
            type="range"
            min={0}
            max={24}
            step={0.25}
            value={simHours}
            onChange={(e) => {
              setIsPlaying(false);
              setSimHours(Number(e.target.value));
            }}
            className="w-32 sm:w-44 accent-sky-600 cursor-pointer"
          />
          <span className="font-mono w-11">{formatTime(simHours)}</span>
        </label>
      </div>
    </div>
  );
};
