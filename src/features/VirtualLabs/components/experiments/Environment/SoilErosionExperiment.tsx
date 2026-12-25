import React, { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import {
  CloudRain,
  Wind,
  Trees,
  Play,
  Pause,
  RotateCcw,
  CheckCircle2,
  ShieldCheck,
} from "lucide-react";
import { sounds } from "../../../utils/soundEffects";

interface SoilErosionExperimentProps {
  onStepComplete?: () => void;
  onComplete?: () => void;
}

type ConservationMethod = "exposed" | "vegetation" | "terraces" | "reforest";
type SoilType = "sandy" | "silt" | "clay";

const SOIL_TYPES: { id: SoilType; label: string; erodibility: number; hex: number }[] = [
  { id: "sandy", label: "Sandy Loam", erodibility: 1.0, hex: 0xa17343 },
  { id: "silt", label: "Fine Silt", erodibility: 1.35, hex: 0x8b6239 },
  { id: "clay", label: "Dense Clay", erodibility: 0.72, hex: 0x7a4b2a },
];

const CONSERVATION_OPTIONS: {
  id: ConservationMethod;
  label: string;
  reduction: number;
  desc: string;
}[] = [
  {
    id: "exposed",
    label: "Leave Land Exposed",
    reduction: 0,
    desc: "No roots—raindrops dislodge loose topsoil directly into runoff.",
  },
  {
    id: "vegetation",
    label: "Add Ground Vegetation",
    reduction: 0.45,
    desc: "Grasses and shrubs cushion rain impact and slow surface flow.",
  },
  {
    id: "terraces",
    label: "Build Contour Terraces",
    reduction: 0.68,
    desc: "Stepped benches trap water and sharply reduce downslope velocity.",
  },
  {
    id: "reforest",
    label: "Plant Deep-Rooted Trees",
    reduction: 0.86,
    desc: "Canopies intercept rain while deep root networks bind soil layers!",
  },
];

// Build realistic multi-branch tree with visible underground root network
function buildRealisticTreeWithRoots(showRoots: boolean, scale = 1): THREE.Group {
  const g = new THREE.Group();
  const barkMat = new THREE.MeshStandardMaterial({ color: 0x543824, roughness: 0.92 });
  const leafMat1 = new THREE.MeshStandardMaterial({ color: 0x2d5a2e, roughness: 0.85, flatShading: true });
  const leafMat2 = new THREE.MeshStandardMaterial({ color: 0x3f7038, roughness: 0.85, flatShading: true });

  // Tapered trunk
  const trunk = new THREE.Mesh(
    new THREE.CylinderGeometry(0.055 * scale, 0.095 * scale, 0.72 * scale, 8),
    barkMat
  );
  trunk.position.y = 0.36 * scale;
  trunk.castShadow = true;
  g.add(trunk);

  // Branching limbs + layered organic foliage clusters
  const crownOffsets: [number, number, number, number, boolean][] = [
    [0, 0.85, 0, 0.36, true],
    [0.2, 0.74, 0.14, 0.25, false],
    [-0.22, 0.76, -0.1, 0.26, true],
    [0.06, 0.98, -0.14, 0.24, false],
    [-0.1, 0.68, 0.18, 0.22, false],
  ];
  crownOffsets.forEach(([cx, cy, cz, r, alt]) => {
    const cluster = new THREE.Mesh(
      new THREE.DodecahedronGeometry(r * scale, 1),
      alt ? leafMat1 : leafMat2
    );
    cluster.position.set(cx * scale, cy * scale, cz * scale);
    cluster.castShadow = true;
    g.add(cluster);
  });

  // Visible branching root network embedded in the soil
  if (showRoots) {
    const rootMat = new THREE.MeshStandardMaterial({ color: 0x6b4423, roughness: 0.9 });
    for (let i = 0; i < 4; i++) {
      const ang = (i * Math.PI * 2) / 4 + 0.4;
      const curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, 0.02, 0),
        new THREE.Vector3(Math.cos(ang) * 0.18 * scale, -0.18 * scale, Math.sin(ang) * 0.18 * scale),
        new THREE.Vector3(Math.cos(ang) * 0.36 * scale, -0.42 * scale, Math.sin(ang) * 0.36 * scale),
      ]);
      const root = new THREE.Mesh(new THREE.TubeGeometry(curve, 8, 0.022 * scale, 6, false), rootMat);
      g.add(root);
    }
  }

  return g;
}

export const SoilErosionExperiment: React.FC<SoilErosionExperimentProps> = ({
  onStepComplete,
  onComplete,
}) => {
  const mountRef = useRef<HTMLDivElement>(null);
  const [rainfall, setRainfall] = useState<number>(75);
  const [windSpeed, setWindSpeed] = useState<number>(20);
  const [vegCoverage, setVegCoverage] = useState<number>(85);
  const [soilType, setSoilType] = useState<SoilType>("silt");
  const [isRaining, setIsRaining] = useState<boolean>(true);
  const [method, setMethod] = useState<ConservationMethod>("exposed");
  const [challengeSolved, setChallengeSolved] = useState<boolean>(false);
  const completedRef = useRef<boolean>(false);

  const soilObj = SOIL_TYPES.find((s) => s.id === soilType)!;
  const methodObj = CONSERVATION_OPTIONS.find((m) => m.id === method)!;

  const forestSoilLoss = Number(
    (
      Math.max(0.3, (rainfall * 0.11 + windSpeed * 0.04) * soilObj.erodibility * (1 - vegCoverage / 108))
    ).toFixed(1)
  );
  const exposedSoilLoss = Number(
    (
      Math.max(0.5, (rainfall * 0.24 + windSpeed * 0.09) * soilObj.erodibility * (1 - methodObj.reduction))
    ).toFixed(1)
  );
  const runoffClarityForest = Math.min(97, Math.round(58 + vegCoverage * 0.38));
  const runoffClarityRight = Math.min(96, Math.round(16 + methodObj.reduction * 78));

  const stateRef = useRef({ rainfall, windSpeed, isRaining, method, vegCoverage, soilType });
  useEffect(() => {
    stateRef.current = { rainfall, windSpeed, isRaining, method, vegCoverage, soilType };
  }, [rainfall, windSpeed, isRaining, method, vegCoverage, soilType]);

  const handleSelectMethod = (m: ConservationMethod) => {
    setMethod(m);
    sounds.playPop?.();
    onStepComplete?.();
    if (m === "reforest" || m === "terraces") {
      setChallengeSolved(true);
      if (!completedRef.current) {
        completedRef.current = true;
        sounds.playSuccess?.();
        onComplete?.();
      }
    }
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
    scene.background = new THREE.Color(0xdbeafe);
    scene.fog = new THREE.FogExp2(0xdbeafe, 0.02);

    const camera = new THREE.PerspectiveCamera(38, w / h, 0.1, 100);
    const aspectBoost = camera.aspect < 1.4 ? 1.4 / Math.max(0.7, camera.aspect) : 1.0;
    camera.position.set(0, 5.2 * Math.min(1.25, aspectBoost), 12.8 * aspectBoost);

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
    controls.target.set(0, 1.2, 0);

    scene.add(new THREE.HemisphereLight(0xe0f2fe, 0x543824, 0.95));
    const dir = new THREE.DirectionalLight(0xfffbeb, 1.55);
    dir.position.set(5, 10, 6);
    dir.castShadow = true;
    scene.add(dir);

    // Layered Soil Cross-Section Base (Bedrock + Subsoil + Topsoil strata)
    const bedrock = new THREE.Mesh(
      new THREE.BoxGeometry(12.2, 0.35, 7.6),
      new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.95 })
    );
    bedrock.position.y = -0.58;
    scene.add(bedrock);

    const subsoil = new THREE.Mesh(
      new THREE.BoxGeometry(12.2, 0.4, 7.6),
      new THREE.MeshStandardMaterial({ color: 0x6b4423, roughness: 0.95 })
    );
    subsoil.position.y = -0.2;
    scene.add(subsoil);

    const buildHill = (xOffset: number, colorHex: number, stepped: boolean) => {
      const geo = new THREE.PlaneGeometry(5.2, 5.4, 32, 32);
      geo.rotateX(-Math.PI / 2);
      const pos = geo.attributes.position;
      for (let i = 0; i < pos.count; i++) {
        const vx = pos.getX(i);
        const vz = pos.getZ(i);
        let t = THREE.MathUtils.clamp((2.7 - vz) / 5.4, 0, 1);
        if (stepped) {
          t = Math.floor(t * 4.5) / 4.5 + (t % (1 / 4.5)) * 0.22;
        }
        const undulation = Math.sin(vx * 1.4 + vz * 0.8) * 0.12 * t;
        pos.setY(i, Math.pow(t, 1.2) * 3.15 + undulation);
      }
      geo.computeVertexNormals();
      const mesh = new THREE.Mesh(
        geo,
        new THREE.MeshStandardMaterial({ color: colorHex, roughness: 0.92 })
      );
      mesh.position.set(xOffset, 0.02, -0.4);
      mesh.receiveShadow = true;
      mesh.castShadow = true;
      return mesh;
    };

    // LEFT HILLSIDE: Protected Forest
    scene.add(buildHill(-3.0, 0x3f6e34, false));

    // RIGHT HILLSIDE: Exposed Soil (color adapts to SoilType + ConservationMethod)
    const rightColor =
      method === "exposed" ? soilObj.hex : method === "terraces" ? 0x7a6338 : 0x4d7c3f;
    scene.add(buildHill(3.0, rightColor, method === "terraces"));

    // Place realistic branching trees with visible root networks
    const placeForest = (xCenter: number, count: number, showRoots: boolean) => {
      for (let i = 0; i < count; i++) {
        const lx = xCenter + ((i % 4) - 1.5) * 1.12;
        const lz = -2.3 + Math.floor(i / 4) * 1.35;
        const t = THREE.MathUtils.clamp((2.7 - (lz + 0.4)) / 5.4, 0, 1);
        const ly = Math.pow(t, 1.2) * 3.15;
        const tree = buildRealisticTreeWithRoots(showRoots && lz > 0.2, 0.82 + (i % 3) * 0.12);
        tree.position.set(lx, ly, lz);
        scene.add(tree);
      }
    };

    placeForest(-3.0, Math.max(2, Math.round((vegCoverage / 100) * 12)), true);
    if (method === "reforest") placeForest(3.0, 10, true);
    else if (method === "vegetation") placeForest(3.0, 4, false);

    // Collection Basins (Clear vs. Muddy Sediment Runoff)
    const leftBasin = new THREE.Mesh(
      new THREE.BoxGeometry(5.0, 0.18, 1.4),
      new THREE.MeshStandardMaterial({ color: 0x0ea5e9, roughness: 0.18, transparent: true, opacity: 0.88 })
    );
    leftBasin.position.set(-3.0, 0.08, 3.0);
    scene.add(leftBasin);

    const muddyColor = method === "exposed" ? soilObj.hex : method === "reforest" ? 0x0ea5e9 : 0x5b6b47;
    const rightBasin = new THREE.Mesh(
      new THREE.BoxGeometry(5.0, 0.18, 1.4),
      new THREE.MeshStandardMaterial({ color: muddyColor, roughness: 0.35, transparent: true, opacity: 0.92 })
    );
    rightBasin.position.set(3.0, 0.08, 3.0);
    scene.add(rightBasin);

    // Rain Streaks
    const rainCount = 220;
    const rainPos = new Float32Array(rainCount * 6);
    const rainDrops: { x: number; y: number; z: number; spd: number }[] = [];
    for (let i = 0; i < rainCount; i++) {
      rainDrops.push({
        x: (Math.random() - 0.5) * 11.4,
        y: 0.6 + Math.random() * 4.8,
        z: -2.8 + Math.random() * 5.8,
        spd: 4.0 + Math.random() * 1.8,
      });
    }
    const rainGeo = new THREE.BufferGeometry();
    rainGeo.setAttribute("position", new THREE.BufferAttribute(rainPos, 3));
    const rainLines = new THREE.LineSegments(
      rainGeo,
      new THREE.LineBasicMaterial({ color: 0x93c5fd, transparent: true, opacity: 0.55 })
    );
    scene.add(rainLines);

    // Eroded Soil Particles transporting downhill
    const sedCount = 85;
    const sedGeo = new THREE.BufferGeometry();
    const sedPos = new Float32Array(sedCount * 3);
    for (let i = 0; i < sedCount; i++) {
      sedPos[i * 3] = 0.7 + Math.random() * 4.6;
      sedPos[i * 3 + 1] = 0.2;
      sedPos[i * 3 + 2] = -2.4 + Math.random() * 5.0;
    }
    sedGeo.setAttribute("position", new THREE.BufferAttribute(sedPos, 3));
    const sedimentPts = new THREE.Points(
      sedGeo,
      new THREE.PointsMaterial({ color: soilObj.hex, size: 0.14, transparent: true, opacity: 0.88 })
    );
    scene.add(sedimentPts);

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

      rainLines.visible = s.isRaining && s.rainfall > 5;
      if (rainLines.visible) {
        const arr = rainGeo.attributes.position.array as Float32Array;
        const windTilt = (s.windSpeed / 60) * 0.28;
        for (let i = 0; i < rainCount; i++) {
          const d = rainDrops[i];
          d.y -= dt * d.spd * (0.5 + s.rainfall / 100);
          d.x += dt * windTilt * 3.0;
          if (d.y < 0.2) {
            d.y = 5.4;
            d.x = (Math.random() - 0.5) * 11.4;
          }
          arr[i * 6] = d.x;
          arr[i * 6 + 1] = d.y;
          arr[i * 6 + 2] = d.z;
          arr[i * 6 + 3] = d.x + windTilt;
          arr[i * 6 + 4] = d.y - 0.28;
          arr[i * 6 + 5] = d.z;
        }
        rainGeo.attributes.position.needsUpdate = true;
      }

      const erosionFactor = 1 - CONSERVATION_OPTIONS.find((m) => m.id === s.method)!.reduction;
      sedimentPts.visible = s.isRaining && erosionFactor > 0.1;
      if (sedimentPts.visible) {
        const arr = sedGeo.attributes.position.array as Float32Array;
        const spd = (0.8 + (s.rainfall / 100) * 2.4) * erosionFactor;
        for (let i = 0; i < sedCount; i++) {
          arr[i * 3 + 2] += dt * spd;
          if (arr[i * 3 + 2] > 3.1) arr[i * 3 + 2] = -2.4;
          const tz = THREE.MathUtils.clamp((2.7 - (arr[i * 3 + 2] + 0.4)) / 5.4, 0, 1);
          arr[i * 3 + 1] = Math.pow(tz, 1.2) * 3.15 + 0.12;
        }
        sedGeo.attributes.position.needsUpdate = true;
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
  }, [method, vegCoverage, soilType, soilObj.hex]);

  return (
    <div className="w-full h-full flex flex-col bg-[#f8fafc] text-slate-900 overflow-hidden select-none">
      <div className="flex-1 min-h-0 flex flex-col lg:flex-row overflow-y-auto lg:overflow-hidden">
        {/* LEFT: 3D Dual-Hillside Soil Erosion Scene */}
        <div className="flex-1 min-h-[300px] sm:min-h-[360px] lg:min-h-0 flex flex-col overflow-hidden">
          <div className="flex-1 min-h-[260px] relative">
            <div ref={mountRef} className="w-full h-full cursor-grab active:cursor-grabbing" />
          </div>

          <div className="shrink-0 px-4 py-2.5 bg-white border-t border-slate-200 flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-1.5">
              <button
                onClick={() => setIsRaining((r) => !r)}
                className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-black flex items-center gap-1 cursor-pointer"
              >
                {isRaining ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                {isRaining ? "Pause Rain" : "Start Rain"}
              </button>
              <button
                onClick={() => {
                  setRainfall(75);
                  setWindSpeed(20);
                  setVegCoverage(85);
                  setSoilType("silt");
                  setMethod("exposed");
                  setChallengeSolved(false);
                }}
                className="p-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 cursor-pointer"
                title="Reset"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            </div>
            <div className="font-mono font-bold text-[11px] flex flex-wrap items-center gap-3">
              <span className="text-emerald-700">Forested: {forestSoilLoss} t/ha</span>
              <span className="text-amber-800">Right ({soilObj.label}): {exposedSoilLoss} t/ha</span>
            </div>
          </div>
        </div>

        {/* RIGHT: Sliders, Soil Type, Metrics & Conservation Challenge */}
        <aside className="w-full lg:w-80 shrink-0 bg-white border-t lg:border-t-0 lg:border-l border-slate-200 p-4 overflow-y-auto space-y-3">
          <div>
            <h3 className="text-sm font-black text-slate-900">Soil Erosion & Conservation</h3>
            <p className="text-[11px] text-slate-500">
              Compare forested roots vs. exposed soil under rain, wind, and soil types.
            </p>
          </div>

          {/* Soil Type Selector */}
          <div className="flex bg-slate-100 p-1 rounded-xl text-[11px] font-extrabold">
            {SOIL_TYPES.map((st) => (
              <button
                key={st.id}
                onClick={() => setSoilType(st.id)}
                className={`flex-1 py-1 rounded-lg cursor-pointer ${
                  soilType === st.id ? "bg-amber-700 text-white" : "text-slate-600"
                }`}
              >
                {st.label}
              </button>
            ))}
          </div>

          <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200 space-y-2.5 text-xs">
            <label className="block space-y-1">
              <div className="flex justify-between font-extrabold text-blue-700">
                <span className="flex items-center gap-1"><CloudRain className="w-3.5 h-3.5" /> Rainfall Intensity</span>
                <span className="font-mono">{rainfall} mm/h</span>
              </div>
              <input type="range" min={10} max={100} value={rainfall} onChange={(e) => setRainfall(Number(e.target.value))} className="w-full accent-blue-600" />
            </label>
            <label className="block space-y-1">
              <div className="flex justify-between font-extrabold text-sky-700">
                <span className="flex items-center gap-1"><Wind className="w-3.5 h-3.5" /> Wind Speed</span>
                <span className="font-mono">{windSpeed} km/h</span>
              </div>
              <input type="range" min={0} max={60} value={windSpeed} onChange={(e) => setWindSpeed(Number(e.target.value))} className="w-full accent-sky-600" />
            </label>
            <label className="block space-y-1">
              <div className="flex justify-between font-extrabold text-emerald-700">
                <span className="flex items-center gap-1"><Trees className="w-3.5 h-3.5" /> Left Forest Cover</span>
                <span className="font-mono">{vegCoverage}%</span>
              </div>
              <input type="range" min={20} max={100} value={vegCoverage} onChange={(e) => setVegCoverage(Number(e.target.value))} className="w-full accent-emerald-600" />
            </label>
          </div>

          <div className="grid grid-cols-2 gap-2 text-xs">
            <div className="p-2.5 rounded-xl bg-emerald-50 border border-emerald-200">
              <div className="text-[10px] font-black text-emerald-800 uppercase">Left (Forested)</div>
              <div className="font-mono font-black text-emerald-950 text-sm">{forestSoilLoss} t/ha</div>
              <div className="text-[10px] text-emerald-700">Clarity: {runoffClarityForest}%</div>
            </div>
            <div className="p-2.5 rounded-xl bg-amber-50 border border-amber-200">
              <div className="text-[10px] font-black text-amber-800 uppercase">Right Hillside</div>
              <div className="font-mono font-black text-amber-950 text-sm">{exposedSoilLoss} t/ha</div>
              <div className="text-[10px] text-amber-700">Clarity: {runoffClarityRight}%</div>
            </div>
          </div>

          <div className="p-3 rounded-2xl bg-sky-50 border border-sky-200 space-y-2 text-xs">
            <div className="font-black text-sky-950 flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-sky-600" /> Conservation Challenge
            </div>
            <div className="space-y-1.5">
              {CONSERVATION_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  onClick={() => handleSelectMethod(opt.id)}
                  className={`w-full text-left px-2.5 py-1.5 rounded-xl border text-[11px] font-bold cursor-pointer transition-all ${
                    method === opt.id
                      ? "bg-emerald-600 border-emerald-700 text-white"
                      : "bg-white border-sky-200 text-slate-800 hover:bg-sky-100"
                  }`}
                >
                  <div>{opt.label}</div>
                  <div className={`text-[10px] font-normal ${method === opt.id ? "text-emerald-100" : "text-slate-500"}`}>
                    {opt.desc}
                  </div>
                </button>
              ))}
            </div>
            {challengeSolved && (
              <div className="text-emerald-700 font-black flex items-center gap-1 pt-0.5">
                <CheckCircle2 className="w-4 h-4" /> Erosion reduced by {Math.round(methodObj.reduction * 100)}%!
              </div>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
};
