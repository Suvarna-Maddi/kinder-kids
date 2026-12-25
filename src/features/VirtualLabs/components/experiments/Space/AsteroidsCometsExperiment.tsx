import React, { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { Flame, Orbit, Play, Pause, RotateCcw, Sparkles, CheckCircle2 } from "lucide-react";
import { sounds } from "../../../utils/soundEffects";
import sunTexImg from "../../../../../assets/sunp.png";
import marsTexImg from "../../../../../assets/mars.png";
import jupiterTexImg from "../../../../../assets/jupiter.png";

interface AsteroidsCometsExperimentProps {
  onStepComplete?: () => void;
  onComplete?: () => void;
}

type ViewMode = "orbit" | "impact";
type Composition = "rocky" | "iron" | "icy";

const COMPOSITIONS: { id: Composition; label: string; density: number; color: number }[] = [
  { id: "rocky", label: "Rocky (Silicate)", density: 3000, color: 0x78716c },
  { id: "iron", label: "Metallic Iron", density: 7800, color: 0x94a3b8 },
  { id: "icy", label: "Icy Comet Core", density: 1000, color: 0x7dd3fc },
];

function makeSpaceLabel(text: string, borderHex: string): THREE.Sprite {
  const c = document.createElement("canvas");
  c.width = 320;
  c.height = 64;
  const ctx = c.getContext("2d")!;
  ctx.fillStyle = "rgba(15, 23, 42, 0.88)";
  ctx.beginPath();
  ctx.roundRect(12, 8, 296, 48, 24);
  ctx.fill();
  ctx.strokeStyle = borderHex;
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = "#ffffff";
  ctx.font = "900 24px system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(text, 160, 33);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false }));
  sp.scale.set(2.3, 0.46, 1);
  return sp;
}

export const AsteroidsCometsExperiment: React.FC<AsteroidsCometsExperimentProps> = ({
  onStepComplete,
  onComplete,
}) => {
  const mountRef = useRef<HTMLDivElement>(null);
  const [viewMode, setViewMode] = useState<ViewMode>("orbit");
  const [composition, setComposition] = useState<Composition>("rocky");
  const [diameterM, setDiameterM] = useState<number>(120); // meters
  const [velocityKmS, setVelocityKmS] = useState<number>(22); // km/s
  const [isPlaying, setIsPlaying] = useState<boolean>(true);
  const [impactCount, setImpactCount] = useState<number>(0);
  const [impactTrigger, setImpactTrigger] = useState<number>(0);
  const completedRef = useRef<boolean>(false);

  // Exact Kinetic Energy Physics: E = 1/2 * m * v^2
  const compObj = COMPOSITIONS.find((c) => c.id === composition)!;
  const radiusM = diameterM / 2;
  const volumeM3 = (4 / 3) * Math.PI * Math.pow(radiusM, 3);
  const massKg = volumeM3 * compObj.density;
  const velocityMS = velocityKmS * 1000;
  const kineticEnergyJ = 0.5 * massKg * velocityMS * velocityMS;
  const megatonsTNT = kineticEnergyJ / 4.184e15;
  const craterDiameterKm = Number((Math.pow(Math.max(0.01, megatonsTNT), 0.28) * 1.15).toFixed(2));

  const stateRef = useRef({ viewMode, isPlaying, craterScale: Math.min(2.6, Math.max(0.55, craterDiameterKm * 0.42)), compHex: compObj.color });
  useEffect(() => {
    stateRef.current = {
      viewMode,
      isPlaying,
      craterScale: Math.min(2.6, Math.max(0.55, craterDiameterKm * 0.42)),
      compHex: compObj.color,
    };
  }, [viewMode, isPlaying, craterDiameterKm, compObj.color]);

  const impactAnimRef = useRef<{ active: boolean; progress: number; hasCrater: boolean }>({
    active: false,
    progress: 0,
    hasCrater: false,
  });

  const handleLaunchImpact = () => {
    if (viewMode !== "impact") setViewMode("impact");
    impactAnimRef.current = { active: true, progress: 0, hasCrater: false };
    setImpactTrigger((n) => n + 1);
    sounds.playPop?.();
    onStepComplete?.();
    setImpactCount((c) => {
      const next = c + 1;
      if (next >= 1 && !completedRef.current) {
        completedRef.current = true;
        window.setTimeout(() => {
          sounds.playSuccess?.();
          onComplete?.();
        }, 900);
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

    const camera = new THREE.PerspectiveCamera(42, w / h, 0.1, 200);
    const aspectBoost = camera.aspect < 1.4 ? 1.4 / Math.max(0.7, camera.aspect) : 1.0;
    camera.position.set(0, (viewMode === "orbit" ? 8.2 : 4.5) * Math.min(1.3, aspectBoost), (viewMode === "orbit" ? 13.0 : 9.2) * aspectBoost);

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(w, h);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    container.innerHTML = "";
    container.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.enablePan = false;
    controls.target.set(0, 0, 0);

    // Starfield
    const sCount = 600;
    const sPos = new Float32Array(sCount * 3);
    for (let i = 0; i < sCount; i++) {
      const r = 45 + Math.random() * 40;
      const th = Math.random() * Math.PI * 2;
      const ph = Math.acos(2 * Math.random() - 1);
      sPos[i * 3] = r * Math.sin(ph) * Math.cos(th);
      sPos[i * 3 + 1] = r * Math.sin(ph) * Math.sin(th);
      sPos[i * 3 + 2] = r * Math.cos(ph);
    }
    const sGeo = new THREE.BufferGeometry();
    sGeo.setAttribute("position", new THREE.BufferAttribute(sPos, 3));
    scene.add(new THREE.Points(sGeo, new THREE.PointsMaterial({ color: 0xffffff, size: 0.13 })));

    scene.add(new THREE.AmbientLight(0x94a3b8, 0.65));
    const dirLight = new THREE.DirectionalLight(0xfffbeb, 2.0);
    dirLight.position.set(8, 10, 8);
    scene.add(dirLight);

    // MODE A: ORBITAL ASTEROID BELT & COMET WITH REAL SUN, MARS, JUPITER & LABELS
    const orbitGroup = new THREE.Group();
    orbitGroup.visible = viewMode === "orbit";
    scene.add(orbitGroup);

    const texLoader = new THREE.TextureLoader();
    const sunTex = texLoader.load(sunTexImg);
    sunTex.colorSpace = THREE.SRGBColorSpace;
    const marsTex = texLoader.load(marsTexImg);
    marsTex.colorSpace = THREE.SRGBColorSpace;
    const jupiterTex = texLoader.load(jupiterTexImg);
    jupiterTex.colorSpace = THREE.SRGBColorSpace;

    const sun = new THREE.Sprite(
      new THREE.SpriteMaterial({ map: sunTex, transparent: true, alphaTest: 0.05 })
    );
    sun.scale.set(2.9, 2.9, 1);
    orbitGroup.add(sun);
    const sunLbl = makeSpaceLabel("THE SUN", "#facc15");
    sunLbl.position.set(0, 1.9, 0);
    orbitGroup.add(sunLbl);

    // Mars & Jupiter Reference Orbits + Clean Un-Cropped Planet Sprites
    [3.2, 6.8].forEach((rad, i) => {
      const ring = new THREE.Mesh(
        new THREE.RingGeometry(rad - 0.02, rad + 0.02, 80),
        new THREE.MeshBasicMaterial({ color: i === 0 ? 0xf97316 : 0xfbbf24, side: THREE.DoubleSide, transparent: true, opacity: 0.35 })
      );
      ring.rotation.x = Math.PI / 2;
      orbitGroup.add(ring);
    });

    const marsGroup = new THREE.Group();
    const mars = new THREE.Sprite(
      new THREE.SpriteMaterial({ map: marsTex, transparent: true, alphaTest: 0.05 })
    );
    mars.scale.set(1.05, 1.05, 1);
    marsGroup.add(mars);
    const marsLbl = makeSpaceLabel("MARS", "#f97316");
    marsLbl.position.set(0, 0.85, 0);
    marsGroup.add(marsLbl);
    orbitGroup.add(marsGroup);

    const jupiterGroup = new THREE.Group();
    const jupiter = new THREE.Sprite(
      new THREE.SpriteMaterial({ map: jupiterTex, transparent: true, alphaTest: 0.05 })
    );
    jupiter.scale.set(1.75, 1.75, 1);
    jupiterGroup.add(jupiter);
    const jupLbl = makeSpaceLabel("JUPITER", "#fbbf24");
    jupLbl.position.set(0, 1.25, 0);
    jupiterGroup.add(jupLbl);
    orbitGroup.add(jupiterGroup);

    const beltLbl = makeSpaceLabel("ASTEROID BELT", "#94a3b8");
    beltLbl.position.set(0, 0.8, -5.15);
    orbitGroup.add(beltLbl);

    const beltGroup = new THREE.Group();
    const rockMat = new THREE.MeshStandardMaterial({ color: 0x78716c, roughness: 0.9, flatShading: true });
    for (let i = 0; i < 65; i++) {
      const ang = (i / 65) * Math.PI * 2 + Math.random() * 0.2;
      const rad = 4.4 + Math.random() * 1.45;
      const ast = new THREE.Mesh(new THREE.DodecahedronGeometry(0.11 + Math.random() * 0.14, 0), rockMat);
      ast.position.set(Math.cos(ang) * rad, (Math.random() - 0.5) * 0.35, Math.sin(ang) * rad);
      ast.scale.set(1.2, 0.85, 0.95);
      beltGroup.add(ast);
    }
    orbitGroup.add(beltGroup);

    // Realistic Comet with Glowing Coma + Soft Layered Ion & Dust Tail (NO stiff cone!)
    const cometGroup = new THREE.Group();
    const nucleus = new THREE.Mesh(
      new THREE.DodecahedronGeometry(0.2, 1),
      new THREE.MeshStandardMaterial({ color: 0xe0f2fe, emissive: 0x38bdf8, emissiveIntensity: 0.65 })
    );
    cometGroup.add(nucleus);

    // Soft layered particle tail extending along +Z (away from Sun)
    const tailCount = 90;
    const tPos = new Float32Array(tailCount * 3);
    for (let i = 0; i < tailCount; i++) {
      const dist = (i / tailCount) * 3.0;
      const spread = 0.06 + dist * 0.16;
      tPos[i * 3] = (Math.random() - 0.5) * spread;
      tPos[i * 3 + 1] = (Math.random() - 0.5) * spread;
      tPos[i * 3 + 2] = dist;
    }
    const tGeo = new THREE.BufferGeometry();
    tGeo.setAttribute("position", new THREE.BufferAttribute(tPos, 3));
    const tailPts = new THREE.Points(
      tGeo,
      new THREE.PointsMaterial({ color: 0x38bdf8, size: 0.16, transparent: true, opacity: 0.65 })
    );
    cometGroup.add(tailPts);

    const cometLbl = makeSpaceLabel("COMET", "#38bdf8");
    cometLbl.position.set(0, 0.75, 0);
    cometGroup.add(cometLbl);
    orbitGroup.add(cometGroup);

    // MODE B: PLANETARY SURFACE & METEOR IMPACT CRATER SIMULATOR
    const impactGroup = new THREE.Group();
    impactGroup.visible = viewMode === "impact";
    scene.add(impactGroup);

    const surface = new THREE.Mesh(
      new THREE.CylinderGeometry(5.6, 5.8, 0.7, 48),
      new THREE.MeshStandardMaterial({ color: 0x6b5c4d, roughness: 0.94 })
    );
    surface.position.y = -0.35;
    impactGroup.add(surface);

    const meteor = new THREE.Mesh(
      new THREE.DodecahedronGeometry(0.38, 1),
      new THREE.MeshStandardMaterial({
        color: compObj.color,
        emissive: 0xf97316,
        emissiveIntensity: 0.85,
        roughness: 0.7,
      })
    );
    meteor.position.set(-4.5, 5.2, -1.5);
    meteor.visible = false;
    impactGroup.add(meteor);

    const flash = new THREE.Mesh(
      new THREE.SphereGeometry(0.9, 20, 20),
      new THREE.MeshBasicMaterial({ color: 0xfef08a, transparent: true, opacity: 0 })
    );
    flash.position.set(0, 0.2, 0);
    impactGroup.add(flash);

    const craterRim = new THREE.Mesh(
      new THREE.TorusGeometry(1.0, 0.16, 12, 36),
      new THREE.MeshStandardMaterial({ color: 0x574a3e, roughness: 0.95 })
    );
    craterRim.rotation.x = Math.PI / 2;
    craterRim.position.set(0, 0.06, 0);
    craterRim.visible = false;
    impactGroup.add(craterRim);

    const craterFloor = new THREE.Mesh(
      new THREE.CircleGeometry(0.95, 32),
      new THREE.MeshStandardMaterial({ color: 0x3b3129, roughness: 0.96 })
    );
    craterFloor.rotation.x = -Math.PI / 2;
    craterFloor.position.set(0, 0.02, 0);
    craterFloor.visible = false;
    impactGroup.add(craterFloor);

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
      const t = clock.getElapsedTime();
      const s = stateRef.current;

      if (s.viewMode === "orbit" && s.isPlaying) {
        beltGroup.rotation.y += dt * 0.14;
        marsGroup.position.set(Math.cos(t * 0.38) * 3.2, 0, Math.sin(t * 0.38) * 3.2);
        jupiterGroup.position.set(Math.cos(t * 0.16 + 2.2) * 6.8, 0, Math.sin(t * 0.16 + 2.2) * 6.8);
        const cAng = t * 0.42;
        const cx = Math.cos(cAng) * 6.4 - 2.0;
        const cz = Math.sin(cAng) * 4.2;
        cometGroup.position.set(cx, 0.2, cz);
        // Point tail radially away from Sun at (0,0,0)
        cometGroup.lookAt(cx * 2, 0.2, cz * 2);
      }

      if (s.viewMode === "impact") {
        const imp = impactAnimRef.current;
        if (imp.active) {
          imp.progress = Math.min(1, imp.progress + dt * 1.45);
          const p = imp.progress;
          if (p < 0.72) {
            const fp = p / 0.72;
            meteor.visible = true;
            meteor.position.set(THREE.MathUtils.lerp(-4.5, 0, fp), THREE.MathUtils.lerp(5.2, 0.15, fp), THREE.MathUtils.lerp(-1.5, 0, fp));
            meteor.rotation.x += dt * 6;
            meteor.rotation.y += dt * 5;
            flash.material.opacity = 0;
          } else {
            meteor.visible = false;
            const ep = (p - 0.72) / 0.28;
            flash.scale.setScalar(0.5 + ep * s.craterScale * 1.6);
            flash.material.opacity = Math.max(0, 1 - ep);
            craterRim.visible = true;
            craterFloor.visible = true;
            craterRim.scale.setScalar(s.craterScale);
            craterFloor.scale.setScalar(s.craterScale);
            imp.hasCrater = true;
          }
          if (p >= 1) {
            imp.active = false;
            flash.material.opacity = 0;
          }
        }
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
  }, [viewMode, compObj.color, impactTrigger]);

  return (
    <div className="w-full h-full flex flex-col bg-slate-950 text-slate-100 overflow-hidden select-none">
      <div className="flex-1 min-h-0 flex flex-col lg:flex-row overflow-y-auto lg:overflow-hidden">
        {/* LEFT: 3D Solar Belt / Impact Scene */}
        <div className="flex-1 min-h-[300px] sm:min-h-[360px] lg:min-h-0 flex flex-col overflow-hidden">
          <div className="flex-1 min-h-[260px] relative">
            <div ref={mountRef} className="w-full h-full cursor-grab active:cursor-grabbing" />
          </div>

          <div className="shrink-0 px-4 py-2.5 bg-slate-900 border-t border-slate-800 flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-1.5">
              <button
                onClick={() => setViewMode("orbit")}
                className={`px-3 py-1.5 rounded-xl font-black flex items-center gap-1 cursor-pointer ${
                  viewMode === "orbit" ? "bg-indigo-600 text-white" : "bg-slate-800 text-slate-300"
                }`}
              >
                <Orbit className="w-3.5 h-3.5" /> Asteroid Belt & Comet
              </button>
              <button
                onClick={() => setViewMode("impact")}
                className={`px-3 py-1.5 rounded-xl font-black flex items-center gap-1 cursor-pointer ${
                  viewMode === "impact" ? "bg-orange-600 text-white" : "bg-slate-800 text-slate-300"
                }`}
              >
                <Flame className="w-3.5 h-3.5" /> Impact Simulator
              </button>
              <button
                onClick={() => setIsPlaying((p) => !p)}
                className="p-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 cursor-pointer"
                title={isPlaying ? "Pause" : "Resume"}
              >
                {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
              </button>
              <button
                onClick={() => {
                  setDiameterM(120);
                  setVelocityKmS(22);
                  setComposition("rocky");
                  impactAnimRef.current = { active: false, progress: 0, hasCrater: false };
                }}
                className="p-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 cursor-pointer"
                title="Reset"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            </div>
            <div className="font-mono font-bold text-amber-300 text-[11px]">
              E = ½mv² ≈ {megatonsTNT < 1 ? megatonsTNT.toFixed(2) : Math.round(megatonsTNT).toLocaleString()} MT TNT
            </div>
          </div>
        </div>

        {/* RIGHT: Asteroid Parameters, Kinetic Energy & Launch Impact */}
        <aside className="w-full lg:w-80 shrink-0 bg-slate-900 border-t lg:border-t-0 lg:border-l border-slate-800 p-4 overflow-y-auto space-y-3">
          <div>
            <h3 className="text-sm font-black text-white flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-amber-400" /> Asteroids, Comets & Impacts
            </h3>
            <p className="text-[11px] text-slate-400">
              Explore the asteroid belt & comet tails, then launch an impact to calculate kinetic energy!
            </p>
          </div>

          {/* Composition Selector */}
          <div className="grid grid-cols-3 gap-1 text-[10px] font-extrabold">
            {COMPOSITIONS.map((c) => (
              <button
                key={c.id}
                onClick={() => setComposition(c.id)}
                className={`py-1.5 px-1 rounded-xl border cursor-pointer ${
                  composition === c.id
                    ? "bg-amber-500 text-slate-950 border-amber-400"
                    : "bg-slate-800 text-slate-300 border-slate-700"
                }`}
              >
                {c.label.split(" ")[0]}
              </button>
            ))}
          </div>

          {/* Sliders */}
          <div className="p-3 rounded-2xl bg-slate-800/70 border border-slate-700 space-y-2.5 text-xs">
            <label className="block space-y-1">
              <div className="flex justify-between font-extrabold text-amber-300">
                <span>Asteroid Diameter</span>
                <span className="font-mono">{diameterM} m</span>
              </div>
              <input type="range" min={20} max={500} step={10} value={diameterM} onChange={(e) => setDiameterM(Number(e.target.value))} className="w-full accent-amber-500" />
            </label>
            <label className="block space-y-1">
              <div className="flex justify-between font-extrabold text-orange-300">
                <span>Impact Velocity</span>
                <span className="font-mono">{velocityKmS} km/s</span>
              </div>
              <input type="range" min={12} max={65} step={1} value={velocityKmS} onChange={(e) => setVelocityKmS(Number(e.target.value))} className="w-full accent-orange-500" />
            </label>

            <button
              onClick={handleLaunchImpact}
              className="w-full py-2.5 rounded-xl bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-slate-950 font-black text-xs flex items-center justify-center gap-1.5 cursor-pointer shadow-sm"
            >
              <Flame className="w-4 h-4" /> Launch Planetary Impact!
            </button>
          </div>

          {/* Live Educational Explanation Card */}
          <div className="p-3 rounded-2xl bg-indigo-950/60 border border-indigo-500/40 space-y-1 text-[11px] text-indigo-100 leading-relaxed">
            <div className="font-black text-indigo-300 text-xs">
              {viewMode === "orbit" ? "What You Are Observing" : "Impact Energy Scale"}
            </div>
            {viewMode === "orbit" ? (
              <p>
                Millions of rocky <strong>asteroids</strong> orbit in the belt between{" "}
                <strong className="text-orange-300">Mars</strong> and{" "}
                <strong className="text-amber-300">Jupiter</strong>. Meanwhile, the icy{" "}
                <strong className="text-sky-300">Comet</strong> follows an oval orbit—notice its
                glowing tail always points <strong>away from the Sun</strong> because of solar wind!
              </p>
            ) : (
              <p>
                Doubling speed multiplies impact energy by <strong>4×</strong> (E = ½mv²). Your{" "}
                <strong>{diameterM}m {compObj.label.split(" ")[0]}</strong> asteroid at{" "}
                <strong>{velocityKmS} km/s</strong> releases{" "}
                <strong>
                  {megatonsTNT < 1 ? megatonsTNT.toFixed(2) : Math.round(megatonsTNT).toLocaleString()} MT TNT
                </strong>{" "}
                —{" "}
                {megatonsTNT < 1
                  ? "comparable to the 2013 Chelyabinsk meteor!"
                  : megatonsTNT < 20
                    ? "comparable to the 1908 Tunguska airburst!"
                    : "powerful enough to carve a multi-kilometer impact crater!"}
              </p>
            )}
          </div>

          {/* Physics Calculation Readout */}
          <div className="p-3 rounded-2xl bg-slate-800/80 border border-slate-700 space-y-1.5 text-xs">
            <div className="font-black text-sky-300">Impact Physics (E = ½mv²)</div>
            <div className="font-mono text-[10px] text-slate-200 bg-slate-950/70 rounded-lg p-2 border border-slate-700 space-y-0.5">
              <div>Mass: <strong>{(massKg / 1e9).toFixed(2)} million tons</strong></div>
              <div>Energy: <strong>{megatonsTNT < 1 ? megatonsTNT.toFixed(2) : Math.round(megatonsTNT).toLocaleString()} MT TNT</strong></div>
              <div>Est. Crater: <strong>~{craterDiameterKm} km wide</strong></div>
            </div>
            {impactCount > 0 && (
              <div className="text-emerald-400 font-black flex items-center gap-1 pt-0.5">
                <CheckCircle2 className="w-4 h-4" /> Impact Crater Formed!
              </div>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
};
