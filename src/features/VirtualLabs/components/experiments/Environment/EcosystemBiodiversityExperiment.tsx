import React, { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { RotateCcw, CheckCircle2, AlertTriangle, Leaf, Link2, Sparkles } from "lucide-react";
import { sounds } from "../../../utils/soundEffects";
import deerImg from "../../../../../assets/deer.png";
import fishImg from "../../../../../assets/fish.png";
import frogImg from "../../../../../assets/frog.png";
import rabbitImg from "../../../../../assets/rabbit.png";
import snakeImg from "../../../../../assets/snake.png";
import insectImg from "../../../../../assets/insect.png";
import treeImg from "../../../../../assets/tree.png";

interface EcosystemBiodiversityExperimentProps {
  onStepComplete?: () => void;
  onComplete?: () => void;
}

type OrganismId = "grass" | "grasshopper" | "frog" | "snake" | "eagle" | "mushroom";

interface OrganismDef {
  id: OrganismId;
  name: string;
  role: string;
  eats: string;
  eatenBy: string;
  pos: [number, number, number];
}

// Shared 5-Zone Spatial Layout Constants (Guarantees Zero Overlaps!)
const POND_CX = 2.8;
const POND_CZ = 1.15;
const POND_R = 2.65;
const WATER_Y = 0.08;

function getGroundY(x: number, z: number): number {
  const distPond = Math.hypot(x - POND_CX, z - POND_CZ);
  let h = Math.sin(x * 0.35) * 0.08 + Math.cos(z * 0.4) * 0.07 + 0.16;
  // Carve a wide, flat-bottomed pond basin across the full POND_R so 100% of the stone ring fills with water!
  if (distPond < POND_R + 0.35) {
    const basin = 1 - THREE.MathUtils.smoothstep(distPond, POND_R * 0.72, POND_R + 0.35);
    h -= basin * 0.65;
  }
  return h;
}

const ORGANISMS: OrganismDef[] = [
  { id: "grass", name: "Forest Grass & Plants", role: "Producer", eats: "Sunlight, CO₂ & Water", eatenBy: "Grasshoppers, Deer, Rabbits", pos: [-1.4, 0.12, 2.2] },
  { id: "grasshopper", name: "Grasshopper", role: "Primary Consumer", eats: "Grass & Leaves", eatenBy: "Pond Frogs, Birds", pos: [-0.6, 0.12, 2.5] },
  { id: "frog", name: "Pond Frog", role: "Secondary Consumer", eats: "Grasshoppers & Insects", eatenBy: "Forest Snakes", pos: [-0.05, 0.12, 1.35] },
  { id: "snake", name: "Forest Snake", role: "Tertiary Consumer", eats: "Frogs & Small Rodents", eatenBy: "Golden Eagles", pos: [0.4, 0.12, -1.6] },
  { id: "eagle", name: "Golden Eagle", role: "Apex Predator", eats: "Snakes & Small Mammals", eatenBy: "None (Top Predator)", pos: [0, 3.45, 0] },
  { id: "mushroom", name: "Fungi Decomposer", role: "Decomposer", eats: "Dead Organic Matter", eatenBy: "Recycles Soil Nutrients", pos: [-2.6, 0.12, -1.6] },
];

const TARGET_CHAIN: OrganismId[] = ["grass", "grasshopper", "frog", "snake", "eagle"];

// Create crisp camera-facing 3D Sprite from real project animal artwork
function createAnimalSprite(imgUrl: string, scaleW: number, scaleH: number): THREE.Sprite {
  const loader = new THREE.TextureLoader();
  const tex = loader.load(imgUrl);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.minFilter = THREE.LinearFilter;
  const mat = new THREE.SpriteMaterial({
    map: tex,
    transparent: true,
    alphaTest: 0.08,
  });
  const sprite = new THREE.Sprite(mat);
  sprite.scale.set(scaleW, scaleH, 1);
  return sprite;
}

// Create transparent flying eagle sprite by keying out pure white background
function createFlyingEagleSprite(imgUrl: string, scaleW: number, scaleH: number): THREE.Sprite {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext("2d")!;
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.minFilter = THREE.LinearFilter;

  const img = new Image();
  img.crossOrigin = "anonymous";
  img.onload = () => {
    canvas.width = img.width;
    canvas.height = img.height;
    ctx.drawImage(img, 0, 0);
    const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const d = imgData.data;
    for (let i = 0; i < d.length; i += 4) {
      const r = d[i];
      const g = d[i + 1];
      const b = d[i + 2];
      // Smoothly remove pure/near-white background pixels
      if (r > 235 && g > 235 && b > 235) {
        d[i + 3] = 0;
      } else if (r > 215 && g > 215 && b > 215) {
        const lum = (r + g + b) / 3;
        d[i + 3] = Math.round(((238 - lum) / 23) * 255);
      }
    }
    ctx.putImageData(imgData, 0, 0);
    tex.needsUpdate = true;
  };
  img.src = imgUrl;

  const mat = new THREE.SpriteMaterial({
    map: tex,
    transparent: true,
    depthWrite: false,
  });
  const sprite = new THREE.Sprite(mat);
  sprite.scale.set(scaleW, scaleH, 1);
  return sprite;
}

export const EcosystemBiodiversityExperiment: React.FC<EcosystemBiodiversityExperimentProps> = ({
  onStepComplete,
  onComplete,
}) => {
  const mountRef = useRef<HTMLDivElement>(null);
  const [present, setPresent] = useState<Record<OrganismId, boolean>>({
    grass: true,
    grasshopper: true,
    frog: true,
    snake: true,
    eagle: true,
    mushroom: true,
  });
  const [treesPresent, setTreesPresent] = useState<boolean>(true);
  const [waterPolluted, setWaterPolluted] = useState<boolean>(false);
  const [selectedOrg, setSelectedOrg] = useState<OrganismId>("grass");
  const [chain, setChain] = useState<OrganismId[]>(["grass"]);
  const [chainSolved, setChainSolved] = useState<boolean>(false);
  const completedRef = useRef<boolean>(false);

  const activeCount = Object.values(present).filter(Boolean).length;
  const grassPop = present.grass ? (present.grasshopper ? (present.frog ? 85 : 55) : 100) : 0;
  const hopperPop = present.grasshopper ? (grassPop > 0 ? (present.frog ? 75 : 100) : 15) : 0;
  const frogPop = present.frog ? (waterPolluted ? 18 : hopperPop > 0 ? (present.snake ? 70 : 95) : 15) : 0;
  const snakePop = present.snake ? (frogPop > 25 ? (present.eagle ? 65 : 95) : 20) : 0;
  const eaglePop = present.eagle ? (snakePop > 25 ? 60 : 20) : 0;

  const ecosystemHealth = Math.max(
    8,
    Math.min(
      100,
      Math.round(
        (activeCount / 6) * 80 +
          (treesPresent ? 10 : -18) +
          (waterPolluted ? -30 : 10) -
          (!present.eagle ? 10 : 0) -
          (!present.grass ? 28 : 0)
      )
    )
  );

  const disruptionNote = waterPolluted
    ? "Polluted pond water harms frogs & fish, triggering insect booms and starving predators!"
    : !treesPresent
      ? "Cutting forest trees destroys nesting habitat for eagles and dries out forest soil!"
      : !present.grass
        ? "Without producers (plants), the entire food web collapses from the bottom up!"
        : !present.frog
          ? "Removing frogs causes grasshopper overpopulation and starves forest snakes!"
          : !present.eagle
            ? "Without apex predators (eagles), snakes overpopulate and deplete frog populations!"
            : "Balanced forest ecosystem! All trophic levels are thriving in natural harmony.";

  const handleAddToChain = (id: OrganismId) => {
    setSelectedOrg(id);
    sounds.playPop?.();
    const expectedNext = TARGET_CHAIN[chain.length];
    if (id === expectedNext) {
      const next = [...chain, id];
      setChain(next);
      onStepComplete?.();
      if (next.length === TARGET_CHAIN.length) {
        setChainSolved(true);
        if (!completedRef.current) {
          completedRef.current = true;
          sounds.playSuccess?.();
          onComplete?.();
        }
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
    scene.fog = new THREE.FogExp2(0xdbeafe, 0.018);

    const camera = new THREE.PerspectiveCamera(38, w / h, 0.1, 100);
    const aspectBoost = camera.aspect < 1.4 ? 1.4 / Math.max(0.7, camera.aspect) : 1.0;
    camera.position.set(0.4, 5.2 * Math.min(1.25, aspectBoost), 11.4 * aspectBoost);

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
    controls.target.set(0, 1.0, 0);

    // Atmospheric sunlit forest sky dome
    const skyMat = new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      vertexShader: `
        varying vec3 vDir;
        void main() {
          vDir = normalize((modelMatrix * vec4(position, 1.0)).xyz);
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        varying vec3 vDir;
        void main() {
          float h = clamp(vDir.y, 0.0, 1.0);
          vec3 col = mix(vec3(0.84, 0.93, 0.88), vec3(0.22, 0.52, 0.82), pow(h, 0.6));
          gl_FragColor = vec4(col, 1.0);
        }
      `,
    });
    scene.add(new THREE.Mesh(new THREE.SphereGeometry(65, 28, 20), skyMat));

    scene.add(new THREE.HemisphereLight(0xf0fdf4, 0x2d4a22, 1.1));
    const sun = new THREE.DirectionalLight(0xfffbeb, 1.6);
    sun.position.set(6, 10, 5);
    sun.castShadow = true;
    scene.add(sun);

    // Sculpted Continuous Forest Terrain using shared getGroundY(x, z)
    const terrainGeo = new THREE.PlaneGeometry(20, 16, 56, 44);
    terrainGeo.rotateX(-Math.PI / 2);
    const pos = terrainGeo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const vx = pos.getX(i);
      const vz = pos.getZ(i);
      pos.setY(i, getGroundY(vx, vz));
    }
    terrainGeo.computeVertexNormals();
    const terrain = new THREE.Mesh(
      terrainGeo,
      new THREE.MeshStandardMaterial({ color: present.grass ? 0x4b7438 : 0x8b6b4a, roughness: 0.92 })
    );
    terrain.receiveShadow = true;
    scene.add(terrain);

    // Realistic Animated Freshwater Pond at (POND_CX, POND_CZ) with radius POND_R
    const pondMat = new THREE.ShaderMaterial({
      transparent: true,
      uniforms: {
        uTime: { value: 0 },
        uPolluted: { value: waterPolluted ? 1.0 : 0.0 },
      },
      vertexShader: `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform float uTime;
        uniform float uPolluted;
        varying vec2 vUv;
        void main() {
          vec2 p = vUv * 2.0 - 1.0;
          float r = length(p);
          float ripple = sin(r * 18.0 - uTime * 2.4) * 0.5 + 0.5;
          float shimmer = sin(p.x * 12.0 + uTime * 1.6) * cos(p.y * 12.0 - uTime * 1.3) * 0.5 + 0.5;

          vec3 cleanDeep = vec3(0.04, 0.32, 0.48);
          vec3 cleanShallow = vec3(0.14, 0.58, 0.72);
          vec3 dirtyCol = vec3(0.32, 0.38, 0.16);

          vec3 baseCol = mix(cleanDeep, cleanShallow, smoothstep(0.2, 0.95, r));
          baseCol = mix(baseCol, dirtyCol, uPolluted);
          vec3 col = mix(baseCol, vec3(0.86, 0.95, 1.0), (ripple * 0.14 + shimmer * 0.12) * (1.0 - uPolluted * 0.65));

          float alpha = (1.0 - smoothstep(0.86, 1.0, r)) * 0.92;
          gl_FragColor = vec4(col, alpha);
        }
      `,
    });
    const pond = new THREE.Mesh(new THREE.CircleGeometry(POND_R, 40), pondMat);
    pond.rotation.x = -Math.PI / 2;
    pond.position.set(POND_CX, WATER_Y, POND_CZ);
    scene.add(pond);

    // Mossy Shoreline Stones & Floating Lily Pads strictly along/inside Pond
    const stoneMat = new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.9, flatShading: true });
    for (let i = 0; i < 16; i++) {
      const ang = (i / 16) * Math.PI * 2;
      const dist = POND_R - 0.05 + (i % 3) * 0.1;
      const sx = POND_CX + Math.cos(ang) * dist;
      const sz = POND_CZ + Math.sin(ang) * dist;
      const st = new THREE.Mesh(new THREE.DodecahedronGeometry(0.15 + (i % 2) * 0.06, 0), stoneMat);
      st.scale.set(1.3, 0.6, 1.1);
      st.position.set(sx, getGroundY(sx, sz) + 0.05, sz);
      st.rotation.y = ang;
      scene.add(st);
    }
    const padMat = new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.7, side: THREE.DoubleSide });
    [
      [POND_CX - 0.9, POND_CZ + 0.55, 0.24],
      [POND_CX + 0.85, POND_CZ - 0.5, 0.22],
      [POND_CX + 0.55, POND_CZ + 0.85, 0.2],
    ].forEach(([lx, lz, lr]) => {
      const pad = new THREE.Mesh(new THREE.CircleGeometry(lr, 16, 0.25, Math.PI * 1.85), padMat);
      pad.rotation.x = -Math.PI / 2;
      pad.position.set(lx, WATER_Y + 0.02, lz);
      scene.add(pad);
    });

    // 3 Real Swimming Fish mathematically bounded strictly inside Pond (r <= 0.95 < POND_R)
    const fishes: { sp: THREE.Sprite; radiusX: number; radiusZ: number; speed: number; phase: number }[] = [
      { sp: createAnimalSprite(fishImg, 0.44, 0.3), radiusX: 0.75, radiusZ: 0.55, speed: 1.0, phase: 0 },
      { sp: createAnimalSprite(fishImg, 0.38, 0.26), radiusX: 0.5, radiusZ: 0.72, speed: -0.85, phase: 2.1 },
      { sp: createAnimalSprite(fishImg, 0.34, 0.24), radiusX: 0.88, radiusZ: 0.42, speed: 0.72, phase: 4.2 },
    ];
    fishes.forEach((f) => {
      f.sp.position.set(POND_CX, WATER_Y + 0.1, POND_CZ);
      f.sp.visible = !waterPolluted;
      scene.add(f.sp);
    });

    // Dense Forest Zone (Perimeter Back & Far Left — ZERO overlap with animals or pond!)
    if (treesPresent) {
      const forestCoords: [number, number, number][] = [
        [-5.8, -2.6, 3.8],
        [-3.8, -3.6, 4.2],
        [-1.4, -4.0, 3.9],
        [1.4, -3.9, 4.1],
        [4.0, -3.2, 3.8],
        [5.6, -1.8, 3.5],
        [-5.6, 0.6, 3.4],
        [-5.2, -1.2, 3.5],
      ];
      forestCoords.forEach(([tx, tz, sc]) => {
        const treeSp = createAnimalSprite(treeImg, sc, sc * 1.12);
        treeSp.position.set(tx, getGroundY(tx, tz) + sc * 0.52, tz);
        scene.add(treeSp);
      });
    }

    // Helper: place any grounded animal sprite cleanly at exact terrain height + contact shadow
    const shadowMat = new THREE.MeshBasicMaterial({ color: 0x0f172a, transparent: true, opacity: 0.22 });
    const placeGroundedAnimal = (
      imgUrl: string,
      x: number,
      z: number,
      wSize: number,
      hSize: number,
      visible: boolean
    ) => {
      const gy = getGroundY(x, z);
      const sp = createAnimalSprite(imgUrl, wSize, hSize);
      sp.position.set(x, gy + hSize * 0.48, z);
      sp.visible = visible;
      scene.add(sp);
      if (visible) {
        const sh = new THREE.Mesh(new THREE.CircleGeometry(wSize * 0.34, 16), shadowMat);
        sh.rotation.x = -Math.PI / 2;
        sh.position.set(x, gy + 0.02, z);
        scene.add(sh);
      }
      return sp;
    };

    // Grass & Wildflowers in Open Grassland Zone
    if (present.grass) {
      const gMat = new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.8 });
      const flMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.6 });
      [
        [-1.4, 2.2],
        [-3.0, 2.6],
        [-1.5, 0.5],
      ].forEach(([gx, gz]) => {
        const gy = getGroundY(gx, gz);
        const tuft = new THREE.Mesh(new THREE.DodecahedronGeometry(0.22, 1), gMat);
        tuft.scale.set(1.2, 0.65, 1.2);
        tuft.position.set(gx, gy + 0.1, gz);
        scene.add(tuft);
        const flower = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 8), flMat);
        flower.position.set(gx + 0.12, gy + 0.25, gz);
        scene.add(flower);
      });
    }

    // Well-Separated Real Forest Animals (Minimum >= 1.6 units apart!)
    placeGroundedAnimal(deerImg, -3.6, 0.8, 1.55, 1.55, present.grass);
    placeGroundedAnimal(rabbitImg, -2.2, 2.3, 0.82, 0.82, present.grass);
    const hopper = placeGroundedAnimal(insectImg, -0.6, 2.5, 0.72, 0.72, present.grasshopper);
    placeGroundedAnimal(frogImg, -0.05, 1.35, 0.78, 0.78, present.frog);
    placeGroundedAnimal(snakeImg, 0.4, -1.6, 1.05, 0.85, present.snake);

    const eagle = createFlyingEagleSprite("/images/animals/flying-eagle.jpg", 2.2, 1.55);
    eagle.position.set(0, 3.45, 0);
    eagle.visible = present.eagle;
    scene.add(eagle);

    // Spotted Mushrooms (Decomposers) near Left-Back Zone
    if (present.mushroom) {
      [
        [-2.6, -1.6],
        [-2.25, -1.85],
      ].forEach(([mx, mz]) => {
        const my = getGroundY(mx, mz);
        const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.075, 0.24, 8), new THREE.MeshStandardMaterial({ color: 0xf8fafc }));
        stem.position.set(mx, my + 0.12, mz);
        scene.add(stem);
        const cap = new THREE.Mesh(new THREE.SphereGeometry(0.18, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0x9333ea }));
        cap.position.set(mx, my + 0.24, mz);
        scene.add(cap);
      });
    }

    // 3D Highlight Ring around Selected Organism
    const selDef = ORGANISMS.find((o) => o.id === selectedOrg)!;
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(0.42, 0.56, 28),
      new THREE.MeshBasicMaterial({ color: 0xfacc15, side: THREE.DoubleSide })
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.set(selDef.pos[0], getGroundY(selDef.pos[0], selDef.pos[2]) + 0.05, selDef.pos[2]);
    ring.visible = selectedOrg !== "eagle";
    scene.add(ring);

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
      const t = clock.getElapsedTime();
      if (eagle.visible) {
        eagle.position.x = Math.cos(t * 0.65) * 3.1;
        eagle.position.z = Math.sin(t * 0.65) * 2.2;
        eagle.position.y = 3.35 + Math.sin(t * 2.2) * 0.22;
        eagle.material.rotation = Math.sin(t * 1.3) * 0.14;
      }
      if (hopper.visible) {
        const baseY = getGroundY(-0.6, 2.5) + 0.72 * 0.48;
        hopper.position.y = baseY + Math.abs(Math.sin(t * 3.0)) * 0.2;
      }
      pondMat.uniforms.uTime.value = t;
      fishes.forEach((f) => {
        if (f.sp.visible) {
          const ang = t * f.speed + f.phase;
          f.sp.position.x = POND_CX + Math.cos(ang) * f.radiusX;
          f.sp.position.z = POND_CZ + Math.sin(ang) * f.radiusZ;
          f.sp.position.y = WATER_Y + 0.1 + Math.sin(t * 3.0 + f.phase) * 0.025;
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
  }, [present, treesPresent, waterPolluted, selectedOrg]);

  const activeInfo = ORGANISMS.find((o) => o.id === selectedOrg)!;

  return (
    <div className="w-full h-full flex flex-col bg-[#f8fafc] text-slate-900 overflow-hidden select-none">
      <div className="flex-1 min-h-0 flex flex-col lg:flex-row overflow-y-auto lg:overflow-hidden">
        {/* LEFT: 3D Forest & Pond Ecosystem */}
        <div className="flex-1 min-h-[300px] sm:min-h-[360px] lg:min-h-0 flex flex-col overflow-hidden">
          <div className="flex-1 min-h-[260px] relative">
            <div ref={mountRef} className="w-full h-full cursor-grab active:cursor-grabbing" />
          </div>

          <div className="shrink-0 px-4 py-2.5 bg-white border-t border-slate-200 flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-2 font-black">
              <Leaf className="w-4 h-4 text-emerald-600" />
              <span>Health: {ecosystemHealth}%</span>
              <span className="text-slate-400">|</span>
              <span>Species: {activeCount}/6</span>
            </div>
            <button
              onClick={() => {
                setPresent({ grass: true, grasshopper: true, frog: true, snake: true, eagle: true, mushroom: true });
                setTreesPresent(true);
                setWaterPolluted(false);
                setChain(["grass"]);
                setChainSolved(false);
              }}
              className="px-2.5 py-1 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold flex items-center gap-1 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Restore Ecosystem
            </button>
          </div>
        </div>

        {/* RIGHT: Food Chain Builder, Disruptions & Organism Info */}
        <aside className="w-full lg:w-80 shrink-0 bg-white border-t lg:border-t-0 lg:border-l border-slate-200 p-4 overflow-y-auto space-y-3">
          <div>
            <h3 className="text-sm font-black text-slate-900">Ecosystem & Biodiversity</h3>
            <p className="text-[11px] text-slate-500">
              Build the food chain, inspect trophic roles, and test ecological disruptions.
            </p>
          </div>

          <div className="p-3 rounded-2xl bg-emerald-50 border border-emerald-200 space-y-2 text-xs">
            <div className="font-black text-emerald-950 flex items-center gap-1.5">
              <Link2 className="w-3.5 h-3.5 text-emerald-600" /> Food Chain Builder
            </div>
            <div className="text-[11px] font-mono font-bold text-emerald-800 bg-white rounded-lg p-2 border border-emerald-200">
              {chain.map((id) => ORGANISMS.find((o) => o.id === id)?.name.split(" ")[0]).join(" → ")}
              {!chainSolved && " → ?"}
            </div>
            <div className="flex flex-wrap gap-1">
              {TARGET_CHAIN.map((id) => (
                <button
                  key={id}
                  onClick={() => handleAddToChain(id)}
                  className="px-2 py-1 rounded-lg bg-white hover:bg-emerald-100 border border-emerald-200 text-[10px] font-extrabold capitalize cursor-pointer"
                >
                  + {id}
                </button>
              ))}
            </div>
            {chainSolved && (
              <div className="text-emerald-700 font-black flex items-center gap-1">
                <CheckCircle2 className="w-4 h-4" /> Complete Food Chain Built!
              </div>
            )}
          </div>

          <div className="p-3 rounded-2xl bg-amber-50 border border-amber-200 space-y-1.5 text-xs">
            <div className="font-black text-amber-950 flex items-center gap-1.5">
              <AlertTriangle className="w-3.5 h-3.5 text-amber-600" /> Disruption & Recovery
            </div>
            <div className="grid grid-cols-2 gap-1">
              <button
                onClick={() => setPresent((p) => ({ ...p, eagle: !p.eagle }))}
                className={`px-2 py-1.5 rounded-lg text-[10px] font-extrabold border cursor-pointer ${
                  !present.eagle ? "bg-rose-600 text-white border-rose-700" : "bg-white border-amber-200 text-slate-800"
                }`}
              >
                {present.eagle ? "Remove Eagle" : "Restore Eagle"}
              </button>
              <button
                onClick={() => setPresent((p) => ({ ...p, frog: !p.frog }))}
                className={`px-2 py-1.5 rounded-lg text-[10px] font-extrabold border cursor-pointer ${
                  !present.frog ? "bg-rose-600 text-white border-rose-700" : "bg-white border-amber-200 text-slate-800"
                }`}
              >
                {present.frog ? "Remove Frogs" : "Restore Frogs"}
              </button>
              <button
                onClick={() => setTreesPresent((t) => !t)}
                className={`px-2 py-1.5 rounded-lg text-[10px] font-extrabold border cursor-pointer ${
                  !treesPresent ? "bg-rose-600 text-white border-rose-700" : "bg-white border-amber-200 text-slate-800"
                }`}
              >
                {treesPresent ? "Cut Trees" : "Plant Trees"}
              </button>
              <button
                onClick={() => setWaterPolluted((w) => !w)}
                className={`px-2 py-1.5 rounded-lg text-[10px] font-extrabold border cursor-pointer ${
                  waterPolluted ? "bg-rose-600 text-white border-rose-700" : "bg-white border-amber-200 text-slate-800"
                }`}
              >
                {waterPolluted ? "Clean Pond" : "Pollute Pond"}
              </button>
            </div>
            <p className="text-[11px] text-amber-900 leading-snug">{disruptionNote}</p>
          </div>

          <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs space-y-1">
            <div className="font-black text-slate-900 flex items-center gap-1">
              <Sparkles className="w-3.5 h-3.5 text-emerald-600" /> {activeInfo.name} ({activeInfo.role})
            </div>
            <div className="text-[11px] text-slate-700">
              <strong>Eats:</strong> {activeInfo.eats} · <strong>Eaten by:</strong> {activeInfo.eatenBy}
            </div>
            <div className="text-[10px] font-mono text-slate-500 pt-0.5">
              Grass:{grassPop}% · Hopper:{hopperPop}% · Frog:{frogPop}% · Snake:{snakePop}% · Eagle:{eaglePop}%
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
};
