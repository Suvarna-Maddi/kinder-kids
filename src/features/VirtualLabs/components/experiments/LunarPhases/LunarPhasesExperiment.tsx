import React, { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { Play, Pause, RotateCcw, ChevronLeft, ChevronRight, Eye } from "lucide-react";
import { sounds } from "../../../utils/soundEffects";
import sunImg from "@/assets/sunp.png";

interface LunarPhasesExperimentProps {
  onStepComplete?: () => void;
  onComplete?: () => void;
}

interface LunarPhaseMeta {
  index: number;
  name: string;
  dayCenter: number; // 0..29.5
  trend: "New" | "Waxing (Growing)" | "Full" | "Waning (Shrinking)";
  summary: string;
  earthObs: string;
}

const LUNAR_PHASES: LunarPhaseMeta[] = [
  {
    index: 0,
    name: "New Moon",
    dayCenter: 0,
    trend: "New",
    summary:
      "The Moon is positioned approximately between the Sun and Earth. Its sunlit half faces away from Earth.",
    earthObs: "The Moon appears dark and almost invisible in our sky.",
  },
  {
    index: 1,
    name: "Waxing Crescent",
    dayCenter: 3.7,
    trend: "Waxing (Growing)",
    summary:
      "The Moon has moved slightly east in its orbit. A small sliver of its sunlit hemisphere is now visible from Earth.",
    earthObs: "A thin bright crescent grows on the right side in the evening sky.",
  },
  {
    index: 2,
    name: "First Quarter",
    dayCenter: 7.4,
    trend: "Waxing (Growing)",
    summary:
      "The Moon is at a 90° angle to the Sun and Earth. We see exactly half of the Moon's sunlit side.",
    earthObs: "The right half of the lunar disc is brightly illuminated.",
  },
  {
    index: 3,
    name: "Waxing Gibbous",
    dayCenter: 11.1,
    trend: "Waxing (Growing)",
    summary:
      "More than half of the Moon's Earth-facing side is now illuminated as it approaches Full Moon.",
    earthObs: "Most of the Moon is bright and continues growing fuller each night.",
  },
  {
    index: 4,
    name: "Full Moon",
    dayCenter: 14.75,
    trend: "Full",
    summary:
      "Earth is positioned approximately between the Sun and the Moon. The entire Earth-facing side receives direct sunlight.",
    earthObs: "We see a bright, completely illuminated circular Moon.",
  },
  {
    index: 5,
    name: "Waning Gibbous",
    dayCenter: 18.4,
    trend: "Waning (Shrinking)",
    summary:
      "Past Full Moon, the illuminated fraction visible from Earth begins to shrink as the Moon continues its orbit.",
    earthObs: "Still mostly bright, with a growing shadow on the right edge.",
  },
  {
    index: 6,
    name: "Last Quarter",
    dayCenter: 22.1,
    trend: "Waning (Shrinking)",
    summary:
      "The Moon is three-quarters through its orbit, again at 90° to the Sun and Earth.",
    earthObs: "The left half of the lunar disc is illuminated.",
  },
  {
    index: 7,
    name: "Waning Crescent",
    dayCenter: 25.8,
    trend: "Waning (Shrinking)",
    summary:
      "The Moon nears the end of its 29.5-day cycle, returning between the Sun and Earth.",
    earthObs: "Only a thin sliver on the left remains lit before the next New Moon.",
  },
];

function getPhaseFromDay(day: number): LunarPhaseMeta {
  const norm = ((day % 29.5) + 29.5) % 29.5;
  const idx = Math.floor(((norm + 1.84) % 29.5) / (29.5 / 8)) % 8;
  return LUNAR_PHASES[idx];
}

/** Loads the user-provided high-detail Moon surface image and wraps its inner disc seamlessly onto the 3D sphere */
function createMoonTexture(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 1024;
  c.height = 512;
  const ctx = c.getContext("2d")!;
  ctx.fillStyle = "#cbd5e1";
  ctx.fillRect(0, 0, 1024, 512);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;

  const img = new Image();
  img.crossOrigin = "anonymous";
  img.onload = () => {
    // Crop the central 56% of the lunar disc (pure cratered Moon surface, zero black corners)
    const sx = img.width * 0.22;
    const sy = img.height * 0.22;
    const sw = img.width * 0.56;
    const sh = img.height * 0.56;
    ctx.drawImage(img, sx, sy, sw, sh, 0, 0, 512, 512);
    ctx.save();
    ctx.translate(1024, 0);
    ctx.scale(-1, 1);
    ctx.drawImage(img, sx, sy, sw, sh, 0, 0, 512, 512);
    ctx.restore();
    tex.needsUpdate = true;
  };
  img.src = "/textures/moon_surface.jpg";
  return tex;
}

function makeHDLabel(text: string, borderHex: string): THREE.Sprite {
  const c = document.createElement("canvas");
  c.width = 768;
  c.height = 144;
  const ctx = c.getContext("2d")!;
  ctx.clearRect(0, 0, 768, 144);
  ctx.fillStyle = "rgba(15, 23, 42, 0.9)";
  ctx.beginPath();
  ctx.roundRect(18, 18, 732, 108, 54);
  ctx.fill();
  ctx.strokeStyle = borderHex;
  ctx.lineWidth = 7;
  ctx.stroke();

  ctx.fillStyle = "#ffffff";
  ctx.font = "800 44px system-ui, -apple-system, Segoe UI, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(text, 384, 74);

  const tex = new THREE.CanvasTexture(c);
  tex.minFilter = THREE.LinearFilter;
  tex.anisotropy = 8;
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false }));
  sp.scale.set(1.75, 0.33, 1);
  return sp;
}

export const LunarPhasesExperiment: React.FC<LunarPhasesExperimentProps> = ({
  onStepComplete,
  onComplete,
}) => {
  const mountRef = useRef<HTMLDivElement>(null);
  const earthViewCanvasRef = useRef<HTMLCanvasElement>(null);

  const [lunarDay, setLunarDay] = useState<number>(7.4); // Start at First Quarter so lighting is immediately clear
  const [isPlaying, setIsPlaying] = useState<boolean>(true);
  const [speedMult, setSpeedMult] = useState<number>(1);
  const [showLabels, setShowLabels] = useState<boolean>(true);

  const stateRef = useRef({ lunarDay, isPlaying, speedMult, showLabels });
  stateRef.current = { lunarDay, isPlaying, speedMult, showLabels };

  const activePhase = getPhaseFromDay(lunarDay);
  const phaseAngleRad = (lunarDay / 29.5) * Math.PI * 2;
  const illuminatedPct = Math.round(((1 - Math.cos(phaseAngleRad)) / 2) * 100);

  const jumpToPhase = (idx: number) => {
    const safeIdx = ((idx % 8) + 8) % 8;
    setIsPlaying(false);
    setLunarDay(LUNAR_PHASES[safeIdx].dayCenter);
    sounds.playClick?.();
    onStepComplete?.();
    if (safeIdx === 4) onComplete?.();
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

    const camera = new THREE.PerspectiveCamera(42, w / h, 0.1, 180);
    const aspectBoost = camera.aspect < 1.4 ? 1.4 / Math.max(0.7, camera.aspect) : 1.0;
    camera.position.set(0.5, 6.2 * Math.min(1.3, aspectBoost), 8.8 * aspectBoost);

    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
    renderer.setSize(w, h);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    container.innerHTML = "";
    container.appendChild(renderer.domElement);

    // Secondary live renderer for "What does the Moon look like from Earth?" (100% real 3D solar lighting!)
    let earthViewRenderer: THREE.WebGLRenderer | null = null;
    const earthViewCam = new THREE.PerspectiveCamera(28, 1, 0.1, 30);
    if (earthViewCanvasRef.current) {
      earthViewRenderer = new THREE.WebGLRenderer({
        canvas: earthViewCanvasRef.current,
        antialias: true,
      });
      earthViewRenderer.setSize(180, 180, false);
      earthViewRenderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    }

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.06;
    controls.minDistance = 4.2;
    controls.maxDistance = 20;

    // Deep-space starfield
    const starCount = 1400;
    const starPos = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount; i++) {
      const r = 50 + Math.random() * 60;
      const th = Math.random() * Math.PI * 2;
      const ph = Math.acos(2 * Math.random() - 1);
      starPos[i * 3] = r * Math.sin(ph) * Math.cos(th);
      starPos[i * 3 + 1] = r * Math.sin(ph) * Math.sin(th);
      starPos[i * 3 + 2] = r * Math.cos(ph);
    }
    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute("position", new THREE.BufferAttribute(starPos, 3));
    scene.add(new THREE.Points(starGeo, new THREE.PointsMaterial({ color: 0xf8fafc, size: 0.2 })));

    const texLoader = new THREE.TextureLoader();

    // 1. STATIONARY SUN ON THE LEFT (-X) + DIRECTIONAL SUNLIGHT
    const sunGroup = new THREE.Group();
    sunGroup.position.set(-6.4, 0, 0);
    scene.add(sunGroup);

    const sunTex = texLoader.load(sunImg);
    sunTex.colorSpace = THREE.SRGBColorSpace;
    const sunSprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: sunTex, transparent: true }));
    sunSprite.scale.set(3.8, 3.8, 1);
    sunGroup.add(sunSprite);

    // Parallel directional light from Sun (-X -> +X) — produces genuine 3D lunar phases!
    const sunLight = new THREE.DirectionalLight(0xfffbeb, 3.8);
    sunLight.position.set(-20, 0, 0);
    scene.add(sunLight);
    scene.add(new THREE.AmbientLight(0x0f172a, 0.14));

    // Subtle animated sunlight photon rays travelling Left -> Right
    const photons: { mesh: THREE.Mesh; yOff: number; zOff: number; phase: number }[] = [];
    const pGeo = new THREE.CapsuleGeometry(0.02, 0.28, 6, 8);
    const pMat = new THREE.MeshBasicMaterial({ color: 0xfef08a, transparent: true, opacity: 0.6 });
    [-1.4, 0, 1.4].forEach((zOff, idx) => {
      for (let k = 0; k < 2; k++) {
        const pm = new THREE.Mesh(pGeo, pMat);
        pm.rotation.z = Math.PI / 2;
        scene.add(pm);
        photons.push({ mesh: pm, yOff: 0, zOff, phase: k * 0.5 + idx * 0.17 });
      }
    });

    // 2. REALISTIC 2K NASA EARTH IN THE CENTER
    const earthCenter = new THREE.Vector3(0.75, 0, 0);
    const earthGroup = new THREE.Group();
    earthGroup.position.copy(earthCenter);
    scene.add(earthGroup);

    const earthTex = texLoader.load("/textures/earth_atmos_2048.jpg");
    earthTex.colorSpace = THREE.SRGBColorSpace;
    const earthMesh = new THREE.Mesh(
      new THREE.SphereGeometry(1.05, 48, 36),
      new THREE.MeshStandardMaterial({
        map: earthTex,
        normalMap: texLoader.load("/textures/earth_normal_2048.jpg"),
        roughness: 0.55,
      })
    );
    earthGroup.add(earthMesh);

    const cloudsMesh = new THREE.Mesh(
      new THREE.SphereGeometry(1.07, 40, 32),
      new THREE.MeshStandardMaterial({
        map: texLoader.load("/textures/earth_clouds_1024.png"),
        transparent: true,
        opacity: 0.55,
        depthWrite: false,
      })
    );
    earthGroup.add(cloudsMesh);

    // 3. VISIBLE MOON ORBIT RING + REALISTIC CRATERED 3D MOON
    const orbitR = 2.95;
    const orbitRing = new THREE.Mesh(
      new THREE.RingGeometry(orbitR - 0.028, orbitR + 0.028, 128),
      new THREE.MeshBasicMaterial({ color: 0x38bdf8, side: THREE.DoubleSide, transparent: true, opacity: 0.55 })
    );
    orbitRing.rotation.x = Math.PI / 2;
    orbitRing.position.copy(earthCenter);
    scene.add(orbitRing);

    const moonTex = createMoonTexture();
    const moonMesh = new THREE.Mesh(
      new THREE.SphereGeometry(0.48, 48, 36),
      new THREE.MeshStandardMaterial({
        map: moonTex,
        bumpMap: moonTex,
        bumpScale: 0.028,
        roughness: 0.88,
        metalness: 0.02,
      })
    );
    scene.add(moonMesh);

    // 4. CLEAN FLOATING HD LABELS
    const labelsGroup = new THREE.Group();
    scene.add(labelsGroup);

    const sunLbl = makeHDLabel("SUN – Light Source", "#f59e0b");
    sunLbl.position.set(-6.4, 2.25, 0);
    const earthLbl = makeHDLabel("EARTH – Observer", "#38bdf8");
    earthLbl.position.set(0.75, 1.55, 0);
    const moonLbl = makeHDLabel("MOON", "#cbd5e1");
    moonLbl.scale.set(1.1, 0.24, 1);
    const orbitLbl = makeHDLabel("MOON ORBIT", "#38bdf8");
    orbitLbl.position.set(0.75, 0, orbitR + 0.55);
    orbitLbl.scale.set(1.3, 0.26, 1);
    labelsGroup.add(sunLbl, earthLbl, moonLbl, orbitLbl);

    const ro = new ResizeObserver(() => {
      const { w: nw, h: nh } = getSize();
      camera.aspect = nw / nh;
      camera.updateProjectionMatrix();
      renderer.setSize(nw, nh);
    });
    ro.observe(container);

    let raf = 0;
    let lastTime = performance.now();
    let internalDay = stateRef.current.lunarDay;
    let uiAcc = 0;

    const animate = (now: number) => {
      raf = requestAnimationFrame(animate);
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      const s = stateRef.current;

      if (s.isPlaying) {
        internalDay = (internalDay + dt * 1.45 * s.speedMult) % 29.5;
        uiAcc += dt;
        if (uiAcc > 0.1) {
          uiAcc = 0;
          setLunarDay(internalDay);
        }
      } else {
        internalDay = s.lunarDay;
      }

      // Earth axial rotation
      earthMesh.rotation.y += dt * 0.45 * (s.isPlaying ? s.speedMult : 0.1);
      cloudsMesh.rotation.y += dt * 0.55 * (s.isPlaying ? s.speedMult : 0.1);

      // Moon orbital position:
      // Day 0 (angle = 0) = New Moon (between Sun at -X and Earth -> Moon at earthCenter.x - orbitR)
      // Day 7.4 (angle = pi/2) = First Quarter -> Moon at +Z
      // Day 14.75 (angle = pi) = Full Moon -> Moon at earthCenter.x + orbitR
      const ang = (internalDay / 29.5) * Math.PI * 2;
      const mx = earthCenter.x - Math.cos(ang) * orbitR;
      const mz = Math.sin(ang) * orbitR;
      moonMesh.position.set(mx, 0, mz);
      // Tidally locked: Moon always keeps the same face toward Earth
      moonMesh.lookAt(earthCenter);

      moonLbl.position.set(mx, 0.85, mz);
      labelsGroup.visible = s.showLabels;

      // Animate sunlight photons Left -> Right
      photons.forEach((ph) => {
        const u = ((now * 0.0005 * (s.isPlaying ? s.speedMult : 0.25)) + ph.phase) % 1;
        ph.mesh.position.set(THREE.MathUtils.lerp(-4.5, -1.8, u), ph.yOff, ph.zOff);
      });

      // Render main 3D Sun-Earth-Moon view
      controls.update();
      renderer.render(scene, camera);

      // Render live "What does the Moon look like from Earth?" camera!
      if (earthViewRenderer) {
        const dirToMoon = moonMesh.position.clone().sub(earthCenter).normalize();
        // Place camera just outside Earth looking directly at the Moon
        earthViewCam.position.copy(earthCenter).addScaledVector(dirToMoon, 1.25);
        earthViewCam.lookAt(moonMesh.position);
        const prevLabels = labelsGroup.visible;
        const prevOrbit = orbitRing.visible;
        labelsGroup.visible = false;
        orbitRing.visible = false;
        earthViewRenderer.render(scene, earthViewCam);
        labelsGroup.visible = prevLabels;
        orbitRing.visible = prevOrbit;
      }
    };
    raf = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      controls.dispose();
      renderer.dispose();
      earthViewRenderer?.dispose();
    };
  }, []);

  return (
    <div className="w-full h-full flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white overflow-hidden select-none">
      {/* MAIN BODY: 3D Sun-Earth-Moon Scene + Right Educational & Live Earth-View Panel */}
      <div className="flex-1 min-h-0 flex flex-col lg:flex-row overflow-y-auto lg:overflow-hidden">
        <div className="relative flex-1 min-h-[320px] sm:min-h-[380px] lg:min-h-0 bg-[#020617] overflow-hidden">
          <div ref={mountRef} className="w-full h-full min-h-[320px] cursor-grab active:cursor-grabbing" />
          <div className="pointer-events-none absolute top-2.5 left-3 px-2.5 py-1 rounded-full bg-slate-900/85 border border-slate-700 text-[10px] font-bold text-slate-300">
            Sizes &amp; distances not to scale · Real 3D solar illumination
          </div>
          <div className="pointer-events-none absolute top-2.5 right-3 px-2.5 py-1 rounded-xl bg-slate-900/85 border border-slate-700 text-xs font-mono font-black text-sky-300">
            Day {lunarDay.toFixed(1)} / 29.5 · {activePhase.name}
          </div>
        </div>

        {/* RIGHT PANEL: Live "What does the Moon look like from Earth?" + Phase Info */}
        <aside className="w-full lg:w-80 shrink-0 bg-white dark:bg-slate-900 border-t lg:border-t-0 lg:border-l border-slate-200 dark:border-slate-800 p-3.5 overflow-y-auto space-y-3">
          {/* Live 3D Earth-Observer Preview */}
          <div className="rounded-2xl bg-slate-950 border border-slate-800 p-3 text-center space-y-2">
            <div className="text-[11px] font-black uppercase tracking-wider text-sky-300">
              What does the Moon look like from Earth?
            </div>
            <div className="flex justify-center">
              <canvas
                ref={earthViewCanvasRef}
                width={180}
                height={180}
                className="w-36 h-36 rounded-full border-2 border-slate-700 shadow-lg bg-black"
              />
            </div>
            <div className="flex items-center justify-center gap-2 text-xs font-extrabold">
              <span className="text-white">{activePhase.name}</span>
              <span className="px-2 py-0.5 rounded-full bg-sky-500/20 text-sky-300 text-[10px]">
                {illuminatedPct}% Lit
              </span>
            </div>
            <div className="text-[10px] font-bold text-amber-300">{activePhase.trend}</div>
          </div>

          {/* Astronomical Explanation */}
          <div className="rounded-2xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 p-3 space-y-1.5 text-xs">
            <div className="font-black text-slate-900 dark:text-white">
              Sun–Earth–Moon Alignment
            </div>
            <p className="text-[11px] text-slate-700 dark:text-slate-300 leading-relaxed">
              {activePhase.summary}
            </p>
            <div className="pt-1 border-t border-slate-200 dark:border-slate-700 text-[11px] text-sky-700 dark:text-sky-300 font-semibold">
              <strong>From Earth:</strong> {activePhase.earthObs}
            </div>
          </div>

          {/* Quick 8-Phase Stepper */}
          <div className="flex items-center gap-1.5">
            <button
              onClick={() => jumpToPhase(activePhase.index - 1)}
              className="flex-1 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-700 dark:text-slate-200 flex items-center justify-center gap-1 cursor-pointer"
            >
              <ChevronLeft className="w-3.5 h-3.5" /> Prev Phase
            </button>
            <button
              onClick={() => jumpToPhase(activePhase.index + 1)}
              className="flex-1 py-1.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-xs font-bold text-white flex items-center justify-center gap-1 cursor-pointer"
            >
              Next Phase <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </aside>
      </div>

      {/* BOTTOM PLAYBACK + 29.5-DAY ORBIT SLIDER */}
      <div className="relative z-10 shrink-0 px-3 py-2 bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          <button
            onClick={() => setIsPlaying((p) => !p)}
            className="px-3 py-1.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-extrabold flex items-center gap-1.5 cursor-pointer"
          >
            {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            {isPlaying ? "Pause" : "Start"}
          </button>
          {[0.35, 1, 2.5].map((sp) => (
            <button
              key={sp}
              onClick={() => setSpeedMult(sp)}
              className={`px-2 py-1 rounded-lg text-[11px] font-extrabold cursor-pointer ${
                speedMult === sp
                  ? "bg-slate-900 dark:bg-sky-500 text-white"
                  : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300"
              }`}
            >
              {sp === 0.35 ? "Slow" : sp === 1 ? "1×" : "Fast"}
            </button>
          ))}
          <button
            onClick={() => setShowLabels((l) => !l)}
            className={`px-2 py-1 rounded-lg text-[11px] font-bold border flex items-center gap-1 cursor-pointer ${
              showLabels
                ? "bg-sky-50 dark:bg-sky-950 border-sky-300 dark:border-sky-600 text-sky-700 dark:text-sky-300"
                : "bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-500"
            }`}
          >
            <Eye className="w-3 h-3" /> Labels
          </button>
          <button
            onClick={() => {
              setLunarDay(7.4);
              setIsPlaying(true);
              setSpeedMult(1);
            }}
            className="p-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 cursor-pointer"
            title="Reset"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Interactive 29.5-Day Moon Orbit Drag Slider */}
        <label className="flex items-center gap-2 text-[11px] font-bold text-slate-700 dark:text-slate-300">
          <span>Moon Orbit (Day):</span>
          <input
            type="range"
            min={0}
            max={29.5}
            step={0.1}
            value={lunarDay}
            onChange={(e) => {
              setIsPlaying(false);
              setLunarDay(Number(e.target.value));
            }}
            className="w-32 sm:w-44 accent-sky-600 cursor-pointer"
          />
          <span className="font-mono w-10">{lunarDay.toFixed(1)}d</span>
        </label>
      </div>
    </div>
  );
};
