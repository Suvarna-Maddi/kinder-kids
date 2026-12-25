import React, { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { RotateCcw } from "lucide-react";
import { sounds } from "../../../utils/soundEffects";

interface FractionsPieExperimentProps {
  onStepComplete?: () => void;
  onComplete?: () => void;
}

interface FractionPreset {
  id: string;
  label: string;
  name: string;
  num: number;
  den: number;
  meaning: string;
  colorHex: number;
  accent: string;
}

const FRACTION_PRESETS: FractionPreset[] = [
  {
    id: "1/2",
    label: "1/2",
    name: "Half",
    num: 1,
    den: 2,
    meaning: "One out of two equal parts.",
    colorHex: 0xf97316,
    accent: "#ea580c",
  },
  {
    id: "1/4",
    label: "1/4",
    name: "Quarter",
    num: 1,
    den: 4,
    meaning: "One out of four equal parts.",
    colorHex: 0x0284c7,
    accent: "#0284c7",
  },
  {
    id: "3/4",
    label: "3/4",
    name: "Three Quarters",
    num: 3,
    den: 4,
    meaning: "Three out of four equal parts.",
    colorHex: 0x16a34a,
    accent: "#16a34a",
  },
  {
    id: "1/3",
    label: "1/3",
    name: "One Third",
    num: 1,
    den: 3,
    meaning: "One out of three equal parts.",
    colorHex: 0xeab308,
    accent: "#ca8a04",
  },
  {
    id: "2/3",
    label: "2/3",
    name: "Two Thirds",
    num: 2,
    den: 3,
    meaning: "Two out of three equal parts.",
    colorHex: 0xf97316,
    accent: "#ea580c",
  },
  {
    id: "1/8",
    label: "1/8",
    name: "One Eighth",
    num: 1,
    den: 8,
    meaning: "One out of eight equal parts.",
    colorHex: 0x0284c7,
    accent: "#0284c7",
  },
  {
    id: "1/1",
    label: "1/1",
    name: "Whole",
    num: 1,
    den: 1,
    meaning: "All parts together make one complete whole!",
    colorHex: 0x16a34a,
    accent: "#16a34a",
  },
];

function createPieSliceGeometry(startAngle: number, endAngle: number, radius: number, height: number): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape();
  if (endAngle - startAngle >= Math.PI * 1.999) {
    shape.absarc(0, 0, radius, 0, Math.PI * 2, false);
  } else {
    shape.moveTo(0, 0);
    shape.absarc(0, 0, radius, startAngle, endAngle, false);
    shape.lineTo(0, 0);
  }
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: height,
    bevelEnabled: true,
    bevelThickness: 0.04,
    bevelSize: 0.03,
    bevelSegments: 3,
    curveSegments: 36,
  });
  geo.rotateX(-Math.PI / 2);
  return geo;
}

export const FractionsPieExperiment: React.FC<FractionsPieExperimentProps> = ({
  onStepComplete,
  onComplete,
}) => {
  const mountRef = useRef<HTMLDivElement>(null);
  const [selectedId, setSelectedId] = useState<string>("1/2");
  const [resetTick, setResetTick] = useState<number>(0);

  const active = FRACTION_PRESETS.find((f) => f.id === selectedId) || FRACTION_PRESETS[0];
  const pct = ((active.num / active.den) * 100).toFixed(active.den === 3 || active.den === 8 ? 1 : 0);
  const remainingNum = active.den - active.num;

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const getSize = () => ({
      w: container.clientWidth || 600,
      h: container.clientHeight || 420,
    });
    const { w, h } = getSize();

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0xfdfbf7); // Soft warm cream background

    const camera = new THREE.PerspectiveCamera(38, w / h, 0.1, 60);
    const aspectBoost = camera.aspect < 1.4 ? 1.4 / Math.max(0.7, camera.aspect) : 1.0;
    camera.position.set(0, 5.2 * Math.min(1.25, aspectBoost), 4.6 * aspectBoost);

    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
    renderer.setSize(w, h);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.06;
    container.innerHTML = "";
    container.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.07;
    controls.minDistance = 3.6;
    controls.maxDistance = 10.5;
    controls.maxPolarAngle = Math.PI / 2.1;

    scene.add(new THREE.HemisphereLight(0xffffff, 0xf1e8d9, 1.05));
    const keyLight = new THREE.DirectionalLight(0xffffff, 1.35);
    keyLight.position.set(4, 8, 5);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(1024, 1024);
    scene.add(keyLight);

    // Subtle ceramic serving plate underneath the 3D pie
    const plate = new THREE.Mesh(
      new THREE.CylinderGeometry(2.55, 2.35, 0.12, 64),
      new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.2, clearcoat: 0.5 })
    );
    plate.position.y = -0.08;
    plate.receiveShadow = true;
    scene.add(plate);

    // Build 3D Pie Sectors for active.num / active.den
    const pieGroup = new THREE.Group();
    scene.add(pieGroup);

    const radius = 2.05;
    const height = 0.42;
    const sliceAngle = (Math.PI * 2) / active.den;
    const gap = active.den > 1 ? 0.035 : 0;

    const selectedMat = new THREE.MeshPhysicalMaterial({
      color: active.colorHex,
      roughness: 0.34,
      clearcoat: 0.22,
    });
    const unshadedMat = new THREE.MeshPhysicalMaterial({
      color: 0xe2e8f0,
      roughness: 0.5,
    });
    const crustMat = new THREE.MeshStandardMaterial({
      color: 0xd97706,
      roughness: 0.65,
    });

    const slices: { mesh: THREE.Group; targetPos: THREE.Vector3 }[] = [];

    for (let i = 0; i < active.den; i++) {
      const startA = i * sliceAngle + gap / 2;
      const endA = (i + 1) * sliceAngle - gap / 2;
      const midA = (startA + endA) / 2;
      const isSelected = i < active.num;

      const sliceHolder = new THREE.Group();

      // Main pie wedge (clean beveled 3D sector, no torus pipe rim)
      const wedge = new THREE.Mesh(
        createPieSliceGeometry(startA, endA, radius, height),
        isSelected ? selectedMat : unshadedMat
      );
      wedge.castShadow = true;
      wedge.receiveShadow = true;
      sliceHolder.add(wedge);

      // Exploded offset for selected slices (when not Whole 1/1)
      const explodeDist = isSelected && active.den > 1 ? 0.34 : 0;
      const targetPos = new THREE.Vector3(
        Math.cos(midA) * explodeDist,
        isSelected && active.den > 1 ? 0.14 : 0,
        -Math.sin(midA) * explodeDist
      );

      pieGroup.add(sliceHolder);
      slices.push({ mesh: sliceHolder, targetPos });
    }

    const ro = new ResizeObserver(() => {
      const { w: nw, h: nh } = getSize();
      camera.aspect = nw / nh;
      camera.updateProjectionMatrix();
      renderer.setSize(nw, nh);
    });
    ro.observe(container);

    let raf = 0;
    const animate = () => {
      raf = requestAnimationFrame(animate);
      slices.forEach((s) => {
        s.mesh.position.lerp(s.targetPos, 0.1);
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
  }, [active.num, active.den, active.colorHex, resetTick]);

  return (
    <div className="w-full h-full flex flex-col lg:flex-row bg-[#fdfbf7] text-slate-900 overflow-y-auto lg:overflow-hidden select-none">
      {/* LEFT SECTION (~65%): Unobstructed 3D Pie Visualization (ZERO text overlaid on canvas!) */}
      <div className="flex-1 lg:w-[65%] min-h-[300px] sm:min-h-[380px] lg:min-h-0 relative bg-[#fdfbf7] overflow-hidden">
        <div ref={mountRef} className="w-full h-full min-h-[300px] cursor-grab active:cursor-grabbing" />
      </div>

      {/* RIGHT SECTION (~35%): Dedicated Learning Information & Fraction Controls Panel */}
      <aside className="w-full lg:w-[35%] lg:min-w-[320px] lg:max-w-[400px] shrink-0 bg-white border-t lg:border-t-0 lg:border-l border-amber-200/70 p-4 sm:p-5 overflow-y-auto flex flex-col gap-4">
        {/* Selected Fraction Summary Card */}
        <div className="rounded-2xl bg-[#fdfbf7] border border-amber-200/80 p-4 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div>
              <div className="text-[11px] font-extrabold uppercase tracking-wider text-slate-500">
                Selected Fraction
              </div>
              <h3 className="text-xl font-black text-slate-900">
                {active.label} — {active.name}
              </h3>
            </div>
            <div
              className="px-3 py-1.5 rounded-xl text-white font-black text-sm shadow-xs"
              style={{ backgroundColor: active.accent }}
            >
              {pct}%
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 text-xs">
            <div className="p-2.5 rounded-xl bg-white border border-slate-200">
              <div className="text-[10px] font-bold text-slate-500">Numerator (Top)</div>
              <div className="text-base font-black text-slate-900">{active.num}</div>
              <div className="text-[10px] text-slate-500">Selected slices</div>
            </div>
            <div className="p-2.5 rounded-xl bg-white border border-slate-200">
              <div className="text-[10px] font-bold text-slate-500">Denominator (Bottom)</div>
              <div className="text-base font-black text-slate-900">{active.den}</div>
              <div className="text-[10px] text-slate-500">Total equal slices</div>
            </div>
          </div>

          <div className="text-xs text-slate-700 leading-relaxed">
            <strong>Meaning:</strong> {active.meaning}{" "}
            {remainingNum > 0 && (
              <span className="text-slate-500">
                ({remainingNum}/{active.den} remains unshaded.)
              </span>
            )}
          </div>

          {/* Visual Percentage Bar */}
          <div className="space-y-1">
            <div className="flex justify-between text-[10px] font-bold text-slate-500">
              <span>Selected: {pct}%</span>
              <span>Remaining: {(100 - Number(pct)).toFixed(active.den === 3 || active.den === 8 ? 1 : 0)}%</span>
            </div>
            <div className="w-full h-2.5 rounded-full bg-slate-200 overflow-hidden">
              <div
                className="h-full rounded-full transition-all duration-300"
                style={{ width: `${pct}%`, backgroundColor: active.accent }}
              />
            </div>
          </div>
        </div>

        {/* Interactive Fraction Selector */}
        <div className="space-y-2">
          <div className="text-[11px] font-black uppercase tracking-wider text-slate-500">
            Choose a Fraction to Slice the Pie
          </div>
          <div className="grid grid-cols-2 gap-2">
            {FRACTION_PRESETS.map((f) => {
              const isSel = f.id === selectedId;
              return (
                <button
                  key={f.id}
                  onClick={() => {
                    setSelectedId(f.id);
                    sounds.playPop?.();
                    onStepComplete?.();
                    if (f.id === "1/1") onComplete?.();
                  }}
                  className={`px-3 py-2 rounded-xl text-xs font-extrabold border text-left flex items-center justify-between transition cursor-pointer ${
                    isSel
                      ? "bg-slate-900 text-white border-slate-900 shadow-sm"
                      : "bg-slate-50 hover:bg-amber-50 text-slate-800 border-slate-200"
                  }`}
                >
                  <span>{f.label}</span>
                  <span className={`text-[11px] font-semibold ${isSel ? "text-amber-300" : "text-slate-500"}`}>
                    {f.name}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Reset Camera & Interaction Tip */}
        <div className="pt-2 border-t border-slate-100 flex items-center justify-between gap-2 text-[11px] text-slate-500">
          <span>Drag 3D pie to rotate · Scroll to zoom</span>
          <button
            onClick={() => {
              setSelectedId("1/2");
              setResetTick((t) => t + 1);
              sounds.playClick?.();
            }}
            className="px-2.5 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold flex items-center gap-1 cursor-pointer shrink-0"
          >
            <RotateCcw className="w-3.5 h-3.5" /> Reset
          </button>
        </div>
      </aside>
    </div>
  );
};
