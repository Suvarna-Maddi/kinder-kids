import React, { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import {
  Play,
  Pause,
  RotateCcw,
  Sun,
  CloudRain,
  Droplets,
  Waves,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { sounds } from "../../../utils/soundEffects";

interface WaterCycleExperimentProps {
  onStepComplete?: () => void;
  onComplete?: () => void;
}

type CycleStage = "evaporation" | "condensation" | "precipitation" | "collection";

const STAGES: {
  id: CycleStage;
  num: number;
  title: string;
  short: string;
  explanation: string;
  science: string;
}[] = [
  {
    id: "evaporation",
    num: 1,
    title: "Evaporation",
    short: "Solar heating of ocean",
    explanation:
      "Solar radiation warms the ocean surface. Water molecules absorb thermal energy and transition from liquid to invisible water vapor, rising into the lower atmosphere.",
    science: "Liquid H₂O + Thermal Energy → Water Vapor (Gas)",
  },
  {
    id: "condensation",
    num: 2,
    title: "Condensation",
    short: "Cooling into cloud droplets",
    explanation:
      "As humid air rises and cools at higher altitudes, water vapor condenses onto microscopic airborne aerosols, forming dense cumulus and nimbus clouds.",
    science: "Water Vapor (Gas) − Heat → Liquid Cloud Droplets",
  },
  {
    id: "precipitation",
    num: 3,
    title: "Precipitation",
    short: "Rainfall over terrain",
    explanation:
      "Cloud droplets coalesce until gravity overcomes updrafts, falling as natural rain streaks across mountain ridges, valleys, and the ocean surface.",
    science: "Gravity pulls coalesced droplets down as rain",
  },
  {
    id: "collection",
    num: 4,
    title: "Collection & Runoff",
    short: "Rivers return to ocean",
    explanation:
      "Rainwater channels down mountain slopes into streams and rivers (surface runoff), replenishing coastal waters and completing Earth's continuous hydrological cycle.",
    science: "Continuous closed loop driven by Solar Energy & Gravity",
  },
];

// Deterministic smooth 2D value noise + FBM for natural mountain terrain
function hash2(x: number, z: number): number {
  const s = Math.sin(x * 127.1 + z * 311.7) * 43758.5453123;
  return s - Math.floor(s);
}

function noise2(x: number, z: number): number {
  const ix = Math.floor(x);
  const iz = Math.floor(z);
  const fx = x - ix;
  const fz = z - iz;
  const ux = fx * fx * (3 - 2 * fx);
  const uz = fz * fz * (3 - 2 * fz);
  const a = hash2(ix, iz);
  const b = hash2(ix + 1, iz);
  const c = hash2(ix, iz + 1);
  const d = hash2(ix + 1, iz + 1);
  return a + (b - a) * ux + (c - a) * uz + (a - b - c + d) * ux * uz;
}

function fbm(x: number, z: number): number {
  let v = 0;
  let amp = 0.5;
  let freq = 1;
  for (let i = 0; i < 5; i++) {
    v += amp * noise2(x * freq, z * freq);
    freq *= 2.05;
    amp *= 0.48;
  }
  return v;
}

function ridgeFbm(x: number, z: number): number {
  let v = 0;
  let amp = 0.55;
  let freq = 1;
  for (let i = 0; i < 4; i++) {
    const n = 1 - Math.abs(noise2(x * freq, z * freq) * 2 - 1);
    v += amp * n * n;
    freq *= 2.1;
    amp *= 0.45;
  }
  return v;
}

// Evaluate natural height at (x, z): mountains on left (x < 0.8), ocean seabed on right (x > 1.2)
function getTerrainHeight(x: number, z: number): number {
  // Smooth coastal transition from land (left) to ocean (right)
  const coastEdge = 0.7 + Math.sin(z * 0.45) * 0.8 + (fbm(x * 0.3, z * 0.3) - 0.5) * 0.9;
  const landMask = THREE.MathUtils.smoothstep(-x, -coastEdge - 1.4, -coastEdge + 1.8);
  const mountainMask = THREE.MathUtils.smoothstep(-x, 0.2, 6.2);

  const rollingHills = fbm(x * 0.28 + 3.1, z * 0.28 + 1.7) * 1.15;
  const alpinePeaks = ridgeFbm(x * 0.26 + 7.4, z * 0.26 + 2.9) * 3.85;

  // Smoothly taper outer edges so mountain & land sit stably inside the ocean with no cut-off edges
  const edgeX = 1 - THREE.MathUtils.smoothstep(Math.abs(x), 5.8, 8.6);
  const edgeZ = 1 - THREE.MathUtils.smoothstep(Math.abs(z), 3.6, 5.6);
  const edgeMask = edgeX * edgeZ;

  let h = -0.75 + (landMask * (0.9 + rollingHills) + mountainMask * alpinePeaks) * edgeMask;

  // Carve a natural river valley winding from (-4.5, -1.0) down to ocean (1.5, 0.3)
  const riverCenterZ = Math.sin(x * 0.55) * 0.85 - 0.15;
  const distToRiver = Math.abs(z - riverCenterZ);
  if (x > -5.5 && x < 2.2) {
    const carve = Math.exp(-(distToRiver * distToRiver) / 0.55) * 0.75 * landMask;
    h -= carve;
  }

  return h;
}

// Create a soft volumetric cloud/mist radial texture (NO hard edges or squares!)
function makeSoftPuffTexture(size = 256): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d")!;
  const cx = size / 2;
  const cy = size / 2;
  const grad = ctx.createRadialGradient(cx, cy, size * 0.04, cx, cy, size * 0.48);
  grad.addColorStop(0, "rgba(255, 255, 255, 0.85)");
  grad.addColorStop(0.35, "rgba(255, 255, 255, 0.48)");
  grad.addColorStop(0.7, "rgba(240, 246, 255, 0.14)");
  grad.addColorStop(1, "rgba(240, 246, 255, 0.0)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

export const WaterCycleExperiment: React.FC<WaterCycleExperimentProps> = ({
  onStepComplete,
  onComplete,
}) => {
  const mountRef = useRef<HTMLDivElement>(null);
  const [stageIdx, setStageIdx] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(true);
  const [sunIntensity, setSunIntensity] = useState<number>(75);
  const [rainIntensity, setRainIntensity] = useState<number>(70);
  const [visitedStages, setVisitedStages] = useState<Set<number>>(new Set([0]));

  const stateRef = useRef({
    stage: STAGES[0].id as CycleStage,
    isPlaying: true,
    sunIntensity: 75,
    rainIntensity: 70,
  });

  useEffect(() => {
    stateRef.current = {
      stage: STAGES[stageIdx].id,
      isPlaying,
      sunIntensity,
      rainIntensity,
    };
  }, [stageIdx, isPlaying, sunIntensity, rainIntensity]);

  const selectStage = (idx: number) => {
    const clamped = (idx + STAGES.length) % STAGES.length;
    setStageIdx(clamped);
    sounds.playPop?.();
    onStepComplete?.();
    setVisitedStages((prev) => {
      const next = new Set(prev);
      next.add(clamped);
      if (next.size === STAGES.length) {
        sounds.playSuccess?.();
        onComplete?.();
      }
      return next;
    });
  };

  useEffect(() => {
    if (!isPlaying) return;
    const timer = window.setInterval(() => {
      setStageIdx((prev) => (prev + 1) % STAGES.length);
    }, 7000);
    return () => window.clearInterval(timer);
  }, [isPlaying]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const getSize = () => ({
      w: container.clientWidth || 680,
      h: container.clientHeight || 440,
    });
    const { w, h } = getSize();

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0xcbdff2, 0.024);

    const camera = new THREE.PerspectiveCamera(36, w / h, 0.1, 160);
    const aspectBoost = w / h < 1.25 ? 1.18 : 1.0;
    camera.position.set(-0.6, 5.6 * aspectBoost, 15.2 * aspectBoost);

    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
    renderer.setSize(w, h);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    container.innerHTML = "";
    container.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.06;
    controls.enablePan = false;
    controls.minPolarAngle = 0.38;
    controls.maxPolarAngle = Math.PI / 2 - 0.14;
    controls.minAzimuthAngle = -0.65;
    controls.maxAzimuthAngle = 0.65;
    controls.minDistance = 10.5;
    controls.maxDistance = 22;
    controls.target.set(-0.8, 1.35, 0);

    // 1. REALISTIC ATMOSPHERIC SKY DOME SHADER
    const sunDir = new THREE.Vector3(0.62, 0.58, -0.52).normalize();
    const skyGeo = new THREE.SphereGeometry(75, 32, 24);
    const skyMat = new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      uniforms: {
        uSunDir: { value: sunDir },
        uSunStrength: { value: 0.75 },
      },
      vertexShader: `
        varying vec3 vWorldDir;
        void main() {
          vec4 wp = modelMatrix * vec4(position, 1.0);
          vWorldDir = normalize(wp.xyz);
          gl_Position = projectionMatrix * viewMatrix * wp;
        }
      `,
      fragmentShader: `
        uniform vec3 uSunDir;
        uniform float uSunStrength;
        varying vec3 vWorldDir;
        void main() {
          float h = clamp(vWorldDir.y, 0.0, 1.0);
          vec3 horizon = vec3(0.84, 0.91, 0.98);
          vec3 zenith = vec3(0.14, 0.36, 0.66);
          vec3 col = mix(horizon, zenith, pow(h, 0.58));

          // Atmospheric sun scattering & solar disc
          float sunAmt = max(dot(vWorldDir, uSunDir), 0.0);
          col += vec3(1.0, 0.88, 0.65) * pow(sunAmt, 10.0) * (0.28 + 0.32 * uSunStrength);
          col += vec3(1.0, 0.97, 0.86) * smoothstep(0.9965, 0.9992, sunAmt) * (1.2 + 0.6 * uSunStrength);
          gl_FragColor = vec4(col, 1.0);
        }
      `,
    });
    scene.add(new THREE.Mesh(skyGeo, skyMat));

    // Lighting
    const hemi = new THREE.HemisphereLight(0xdbeafe, 0x3b4d3b, 0.85);
    scene.add(hemi);
    const sunLight = new THREE.DirectionalLight(0xfff5e0, 2.2);
    sunLight.position.copy(sunDir).multiplyScalar(18);
    sunLight.castShadow = true;
    sunLight.shadow.mapSize.set(1024, 1024);
    sunLight.shadow.camera.left = -10;
    sunLight.shadow.camera.right = 10;
    sunLight.shadow.camera.top = 10;
    sunLight.shadow.camera.bottom = -10;
    scene.add(sunLight);

    // 2. HIGH-RESOLUTION SCULPTED NATURAL TERRAIN (NO CONES, NO FLAT BOXES)
    const terrainGeo = new THREE.PlaneGeometry(17.5, 11.5, 112, 76);
    terrainGeo.rotateX(-Math.PI / 2);

    const posAttr = terrainGeo.attributes.position;
    const colors = new Float32Array(posAttr.count * 3);
    const colTmp = new THREE.Color();

    for (let i = 0; i < posAttr.count; i++) {
      const vx = posAttr.getX(i);
      const vz = posAttr.getZ(i);
      const vy = getTerrainHeight(vx, vz);
      posAttr.setY(i, vy);

      // Natural elevation-based biome coloring (muted, realistic Earth tones)
      if (vy < -0.05) {
        colTmp.setHex(0x8d826c); // submerged sand
      } else if (vy < 0.16) {
        colTmp.setHex(0xc7b999); // coastal beach sand
      } else if (vy < 1.15) {
        const t = (vy - 0.16) / 0.99;
        colTmp.setHex(0x4b6e3c).lerp(new THREE.Color(0x3a5a32), t); // natural valley meadow & forest
      } else if (vy < 2.35) {
        const t = (vy - 1.15) / 1.2;
        colTmp.setHex(0x5d645b).lerp(new THREE.Color(0x6b7075), t); // granite/slate rock
      } else {
        const t = Math.min(1, (vy - 2.35) / 0.85);
        colTmp.setHex(0x7c8288).lerp(new THREE.Color(0xeef3f8), t); // alpine snow ridge
      }
      // Subtle organic variation
      const jitter = (hash2(vx * 3.1, vz * 3.1) - 0.5) * 0.04;
      colors[i * 3] = Math.min(1, Math.max(0, colTmp.r + jitter));
      colors[i * 3 + 1] = Math.min(1, Math.max(0, colTmp.g + jitter));
      colors[i * 3 + 2] = Math.min(1, Math.max(0, colTmp.b + jitter));
    }
    terrainGeo.setAttribute("color", new THREE.BufferAttribute(colors, 3));
    terrainGeo.computeVertexNormals();

    const terrainMat = new THREE.MeshStandardMaterial({
      vertexColors: true,
      roughness: 0.92,
      metalness: 0.02,
    });
    const terrain = new THREE.Mesh(terrainGeo, terrainMat);
    terrain.castShadow = true;
    terrain.receiveShadow = true;
    scene.add(terrain);

    // 2b. RICH LEFT-SIDE ALPINE FOREST: CONIFERS, BROADLEAF TREES, BUSHES & ROCKS (Strictly above ocean level!)
    const trunkMat = new THREE.MeshStandardMaterial({ color: 0x5c4033, roughness: 0.92 });
    const pineMat1 = new THREE.MeshStandardMaterial({ color: 0x264b2a, roughness: 0.88, flatShading: true });
    const pineMat2 = new THREE.MeshStandardMaterial({ color: 0x375f33, roughness: 0.88, flatShading: true });
    const leafCrownMat = new THREE.MeshStandardMaterial({ color: 0x3f6e34, roughness: 0.86, flatShading: true });
    const bushMat = new THREE.MeshStandardMaterial({ color: 0x4b7a38, roughness: 0.9, flatShading: true });
    const rockMat = new THREE.MeshStandardMaterial({ color: 0x6b7280, roughness: 0.94, flatShading: true });

    const treeCoords: [number, number][] = [
      [-5.4, 1.8], [-4.8, 2.3], [-4.2, 1.7], [-3.6, 2.5], [-3.0, 1.9],
      [-2.4, 2.4], [-1.8, 1.8], [-1.2, 2.2], [-0.7, 1.7], [-5.1, -2.0],
      [-4.4, -2.4], [-3.7, -1.9], [-3.1, -2.4], [-2.5, -1.8], [-1.9, -2.3],
      [-1.3, -1.7], [-0.8, -2.1], [-2.8, 1.1], [-2.0, 1.2], [-3.5, -1.3],
      [-4.1, 1.2], [-1.5, 2.7], [-3.4, 2.8], [-2.2, -2.7], [-4.6, 0.9],
      [-3.9, -1.1], [-2.6, 2.9], [-1.0, 1.2], [-1.1, -1.2], [-4.9, -1.3],
    ];

    treeCoords.forEach(([tx, tz], idx) => {
      const riverCenterZ = Math.sin(tx * 0.55) * 0.85 - 0.15;
      if (Math.abs(tz - riverCenterZ) < 0.72) return;
      const ty = getTerrainHeight(tx, tz);
      if (ty < 0.24 || ty > 1.55) return; // strictly on green land above ocean

      const s = 0.68 + (idx % 5) * 0.14;
      const tree = new THREE.Group();
      tree.position.set(tx, ty - 0.03, tz);

      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.035 * s, 0.055 * s, 0.26 * s, 6), trunkMat);
      trunk.position.y = 0.13 * s;
      tree.add(trunk);

      if (idx % 3 === 0) {
        // Organic multi-cluster broadleaf tree
        const c1 = new THREE.Mesh(new THREE.DodecahedronGeometry(0.22 * s, 1), leafCrownMat);
        c1.position.set(0, 0.38 * s, 0);
        c1.castShadow = true;
        tree.add(c1);
        const c2 = new THREE.Mesh(new THREE.DodecahedronGeometry(0.16 * s, 1), pineMat2);
        c2.position.set(0.11 * s, 0.44 * s, 0.06 * s);
        tree.add(c2);
        const c3 = new THREE.Mesh(new THREE.DodecahedronGeometry(0.15 * s, 1), leafCrownMat);
        c3.position.set(-0.1 * s, 0.42 * s, -0.05 * s);
        tree.add(c3);
      } else {
        // Multi-tier alpine conifer
        const mat = idx % 2 === 0 ? pineMat1 : pineMat2;
        const tier1 = new THREE.Mesh(new THREE.ConeGeometry(0.22 * s, 0.36 * s, 7), mat);
        tier1.position.y = 0.33 * s;
        tier1.castShadow = true;
        tree.add(tier1);
        const tier2 = new THREE.Mesh(new THREE.ConeGeometry(0.17 * s, 0.3 * s, 7), mat);
        tier2.position.y = 0.52 * s;
        tier2.castShadow = true;
        tree.add(tier2);
        const tier3 = new THREE.Mesh(new THREE.ConeGeometry(0.11 * s, 0.24 * s, 7), mat);
        tier3.position.y = 0.67 * s;
        tree.add(tier3);
      }

      scene.add(tree);
    });

    // Natural Bushes & Coastal Rocks along Foothills & Shoreline
    const bushCoords: [number, number][] = [
      [-4.3, 2.0], [-3.3, 1.5], [-2.2, 2.0], [-1.4, 1.5], [-0.5, 1.4],
      [-3.8, -1.6], [-2.7, -2.0], [-1.6, -1.5], [-0.6, -1.6], [-0.3, 2.0],
      [0.1, 1.6], [0.0, -1.7], [-2.4, 0.9], [-1.7, -0.9],
    ];
    bushCoords.forEach(([bx, bz], idx) => {
      const riverCenterZ = Math.sin(bx * 0.55) * 0.85 - 0.15;
      if (Math.abs(bz - riverCenterZ) < 0.65) return;
      const by = getTerrainHeight(bx, bz);
      if (by < 0.14 || by > 1.3) return;

      if (idx % 3 === 0) {
        // Coastal / foothill granite boulder
        const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(0.13 + (idx % 2) * 0.05, 0), rockMat);
        rock.scale.set(1.2, 0.7, 1.0);
        rock.position.set(bx, by + 0.02, bz);
        rock.rotation.set(0.3, idx * 1.1, 0.2);
        rock.castShadow = true;
        scene.add(rock);
      } else {
        // Low natural shrub/bush
        const bush = new THREE.Mesh(new THREE.DodecahedronGeometry(0.14 + (idx % 3) * 0.03, 1), bushMat);
        bush.scale.set(1.25, 0.75, 1.15);
        bush.position.set(bx, by + 0.05, bz);
        bush.castShadow = true;
        scene.add(bush);
      }
    });

    // 3. REALISTIC ANIMATED OCEAN SHADER (Extends seamlessly to horizon — no floating corner!)
    const waterGeo = new THREE.PlaneGeometry(72, 54, 110, 80);
    waterGeo.rotateX(-Math.PI / 2);
    const waterMat = new THREE.ShaderMaterial({
      transparent: true,
      uniforms: {
        uTime: { value: 0 },
        uSunDir: { value: sunDir },
        uSunIntensity: { value: 0.75 },
      },
      vertexShader: `
        uniform float uTime;
        varying vec3 vWorldPos;
        varying vec3 vNormal;
        void main() {
          vec3 p = position;
          float w1 = sin(p.x * 1.4 + uTime * 1.5) * 0.032;
          float w2 = cos(p.z * 1.9 - uTime * 1.15) * 0.024;
          float w3 = sin((p.x + p.z) * 2.6 + uTime * 2.1) * 0.012;
          p.y += w1 + w2 + w3;

          float dx = cos(p.x * 1.4 + uTime * 1.5) * 0.045 + cos((p.x + p.z) * 2.6 + uTime * 2.1) * 0.03;
          float dz = -sin(p.z * 1.9 - uTime * 1.15) * 0.045 + cos((p.x + p.z) * 2.6 + uTime * 2.1) * 0.03;
          vNormal = normalize(vec3(-dx, 1.0, -dz));

          vec4 wp = modelMatrix * vec4(p, 1.0);
          vWorldPos = wp.xyz;
          gl_Position = projectionMatrix * viewMatrix * wp;
        }
      `,
      fragmentShader: `
        uniform vec3 uSunDir;
        uniform float uSunIntensity;
        varying vec3 vWorldPos;
        varying vec3 vNormal;
        void main() {
          vec3 V = normalize(cameraPosition - vWorldPos);
          vec3 N = normalize(vNormal);
          float fresnel = pow(1.0 - max(dot(N, V), 0.0), 3.2);

          // Shallow coastal turquoise to deep ocean navy
          float depthT = smoothstep(0.4, 5.2, vWorldPos.x);
          vec3 shallowCol = vec3(0.08, 0.45, 0.58);
          vec3 deepCol = vec3(0.03, 0.17, 0.34);
          vec3 waterCol = mix(shallowCol, deepCol, depthT);

          // Sky reflection
          vec3 skyRefl = vec3(0.68, 0.83, 0.96);
          vec3 col = mix(waterCol, skyRefl, fresnel * 0.62);

          // Crisp solar specular glint
          vec3 H = normalize(uSunDir + V);
          float spec = pow(max(dot(N, H), 0.0), 140.0);
          col += vec3(1.0, 0.96, 0.85) * spec * (0.65 + 0.85 * uSunIntensity);

          gl_FragColor = vec4(col, 0.92);
        }
      `,
    });
    const ocean = new THREE.Mesh(waterGeo, waterMat);
    ocean.position.y = 0.02;
    scene.add(ocean);

    // 4. NATURAL FLAT WINDING RIVER RIBBON + WATERFALL SHEET (Matches ocean water & blends seamlessly at shoreline!)
    const riverSegs = 48;
    const riverPositions: number[] = [];
    const riverUVs: number[] = [];
    const riverIndices: number[] = [];

    for (let i = 0; i <= riverSegs; i++) {
      const u = i / riverSegs;
      const rx = -4.6 + u * 5.8;
      const rz = Math.sin(rx * 0.55) * 0.85 - 0.15;
      const ry = Math.max(0.035, getTerrainHeight(rx, rz) + 0.035);

      const halfW = 0.2 + Math.pow(u, 1.4) * 0.55;
      const dx = 0.1;
      const dz = Math.sin((rx + dx) * 0.55) * 0.85 - Math.sin(rx * 0.55) * 0.85;
      const len = Math.hypot(dx, dz) || 1;
      const nx = -dz / len;
      const nz = dx / len;

      riverPositions.push(rx + nx * halfW, ry, rz + nz * halfW);
      riverPositions.push(rx - nx * halfW, ry, rz - nz * halfW);
      riverUVs.push(0, u, 1, u);

      if (i < riverSegs) {
        const base = i * 2;
        riverIndices.push(base, base + 1, base + 2, base + 1, base + 3, base + 2);
      }
    }

    const riverGeo = new THREE.BufferGeometry();
    riverGeo.setAttribute("position", new THREE.Float32BufferAttribute(riverPositions, 3));
    riverGeo.setAttribute("uv", new THREE.Float32BufferAttribute(riverUVs, 2));
    riverGeo.setIndex(riverIndices);
    riverGeo.computeVertexNormals();

    const riverShaderMat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      uniforms: {
        uTime: { value: 0 },
        uFlowBoost: { value: 1.0 },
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
        uniform float uFlowBoost;
        varying vec2 vUv;
        void main() {
          // Subtle downstream flow shimmer matching the ocean's shallow turquoise-blue tone
          float flow = vUv.y * 8.0 - uTime * 1.1 * uFlowBoost;
          float shimmer = sin(flow * 6.0 + vUv.x * 4.0) * 0.5 + 0.5;
          float edge = abs(vUv.x - 0.5) * 2.0;
          float edgeFade = 1.0 - smoothstep(0.55, 1.0, edge);
          // Smoothly dissolve into the ocean at the shoreline mouth (u = 0.72 -> 1.0)
          float mouthFade = 1.0 - smoothstep(0.72, 0.98, vUv.y);

          vec3 shallowOcean = vec3(0.08, 0.44, 0.58);
          vec3 highlight = vec3(0.24, 0.62, 0.76);
          vec3 col = mix(shallowOcean, highlight, shimmer * 0.28);
          gl_FragColor = vec4(col, edgeFade * mouthFade * 0.88);
        }
      `,
    });
    const riverMesh = new THREE.Mesh(riverGeo, riverShaderMat);
    scene.add(riverMesh);

    // Subtle Waterfall Sheet descending the upper mountain slope into the river headwaters
    const wfGeo = new THREE.PlaneGeometry(0.42, 1.15, 8, 16);
    const wfMat = new THREE.ShaderMaterial({
      transparent: true,
      side: THREE.DoubleSide,
      uniforms: { uTime: { value: 0 } },
      vertexShader: `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform float uTime;
        varying vec2 vUv;
        void main() {
          float fall = vUv.y + uTime * 1.8;
          float streak = sin(vUv.x * 24.0) * 0.25 + sin(fall * 18.0) * 0.5 + 0.5;
          float edgeFade = 1.0 - smoothstep(0.65, 1.0, abs(vUv.x - 0.5) * 2.0);
          float splash = smoothstep(0.25, 0.0, vUv.y);
          vec3 col = mix(vec3(0.42, 0.76, 0.92), vec3(0.95, 0.98, 1.0), streak * 0.5 + splash * 0.65);
          gl_FragColor = vec4(col, edgeFade * 0.78);
        }
      `,
    });
    const wfStartH = getTerrainHeight(-4.8, -0.5);
    const waterfallMesh = new THREE.Mesh(wfGeo, wfMat);
    waterfallMesh.position.set(-4.65, Math.max(0.9, wfStartH - 0.25), -0.55);
    waterfallMesh.rotation.y = Math.PI / 2.2;
    waterfallMesh.rotation.x = -0.35;
    scene.add(waterfallMesh);

    // 5. LAYERED VOLUMETRIC BILLBOARD CLOUDS (Soft Radial Sprites — NO SPHERES!)
    const puffTex = makeSoftPuffTexture(256);
    const cloudGroup = new THREE.Group();
    const cloudSprites: THREE.Sprite[] = [];
    const cloudSeeds = [
      [-3.2, 4.3, -1.2, 3.2],
      [-2.1, 4.55, -0.7, 3.8],
      [-0.9, 4.35, -0.9, 3.3],
      [-1.7, 4.25, 0.2, 2.9],
      [-2.8, 4.4, 0.6, 2.6],
      [0.6, 4.45, -0.4, 2.8],
      [1.7, 4.35, -0.6, 2.5],
      [1.1, 4.2, 0.4, 2.3],
    ];
    cloudSeeds.forEach(([cx, cy, cz, sc]) => {
      const mat = new THREE.SpriteMaterial({
        map: puffTex,
        color: 0xf8fafc,
        transparent: true,
        opacity: 0.72,
        depthWrite: false,
      });
      const sp = new THREE.Sprite(mat);
      sp.position.set(cx, cy, cz);
      sp.scale.set(sc * 1.45, sc * 0.82, 1);
      cloudGroup.add(sp);
      cloudSprites.push(sp);
    });
    scene.add(cloudGroup);

    // 6. TRANSLUCENT EVAPORATION VAPOR WISPS (Soft Sprites — NO BRIGHT BLUE SQUARES!)
    const vaporSprites: { sprite: THREE.Sprite; baseX: number; baseZ: number; speed: number; phase: number }[] = [];
    for (let i = 0; i < 28; i++) {
      const mat = new THREE.SpriteMaterial({
        map: puffTex,
        color: 0xe6f4ff,
        transparent: true,
        opacity: 0.28,
        depthWrite: false,
      });
      const sp = new THREE.Sprite(mat);
      const bx = 1.4 + Math.random() * 5.6;
      const bz = (Math.random() - 0.5) * 6.5;
      sp.position.set(bx, 0.3 + Math.random() * 3.8, bz);
      const s = 0.65 + Math.random() * 0.55;
      sp.scale.set(s, s * 1.2, 1);
      scene.add(sp);
      vaporSprites.push({
        sprite: sp,
        baseX: bx,
        baseZ: bz,
        speed: 0.45 + Math.random() * 0.35,
        phase: Math.random() * Math.PI * 2,
      });
    }

    // 7. NATURAL THIN RAIN STREAKS (LineSegments — NO SQUARE PARTICLES!)
    const rainCount = 260;
    const rainPositions = new Float32Array(rainCount * 6);
    const rainData: { x: number; y: number; z: number; len: number; spd: number }[] = [];
    for (let i = 0; i < rainCount; i++) {
      const rx = -5.4 + Math.random() * 7.8;
      const ry = 0.5 + Math.random() * 4.0;
      const rz = (Math.random() - 0.5) * 6.2;
      const len = 0.26 + Math.random() * 0.16;
      rainData.push({ x: rx, y: ry, z: rz, len, spd: 3.4 + Math.random() * 1.8 });
      rainPositions[i * 6] = rx;
      rainPositions[i * 6 + 1] = ry;
      rainPositions[i * 6 + 2] = rz;
      rainPositions[i * 6 + 3] = rx - 0.04;
      rainPositions[i * 6 + 4] = ry - len;
      rainPositions[i * 6 + 5] = rz;
    }
    const rainGeo = new THREE.BufferGeometry();
    rainGeo.setAttribute("position", new THREE.BufferAttribute(rainPositions, 3));
    const rainMat = new THREE.LineBasicMaterial({
      color: 0xdbeafe,
      transparent: true,
      opacity: 0.55,
    });
    const rainLines = new THREE.LineSegments(rainGeo, rainMat);
    scene.add(rainLines);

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
      const { stage, sunIntensity: sunPct, rainIntensity: rainPct } = stateRef.current;

      const sunFactor = sunPct / 100;
      const rainFactor = rainPct / 100;

      // Update sky, sun & water uniforms
      skyMat.uniforms.uSunStrength.value = sunFactor;
      waterMat.uniforms.uTime.value = t;
      waterMat.uniforms.uSunIntensity.value = sunFactor;
      sunLight.intensity = 1.0 + sunFactor * 1.7;

      // Cloud development & subtle darkening in Condensation/Precipitation
      const targetCloudCol =
        stage === "precipitation" ? 0x94a3b8 : stage === "condensation" ? 0xcbd5e1 : 0xf8fafc;
      const targetCloudOpacity =
        stage === "precipitation" ? 0.88 : stage === "condensation" ? 0.82 : 0.62;
      cloudGroup.position.x = Math.sin(t * 0.18) * 0.45;
      cloudSprites.forEach((sp) => {
        sp.material.color.lerp(new THREE.Color(targetCloudCol), 0.04);
        sp.material.opacity = THREE.MathUtils.lerp(sp.material.opacity, targetCloudOpacity, 0.04);
      });

      // Animate soft translucent evaporation vapor wisps
      const evapBoost = stage === "evaporation" ? 1.45 : 0.65;
      vaporSprites.forEach((v) => {
        v.sprite.position.y += dt * v.speed * (0.4 + sunFactor * 1.2) * evapBoost;
        v.sprite.position.x -= dt * 0.16;
        const heightFrac = (v.sprite.position.y - 0.25) / 4.0;
        const fade = Math.sin(Math.min(1, Math.max(0, heightFrac)) * Math.PI);
        v.sprite.material.opacity = fade * (stage === "evaporation" ? 0.34 : 0.14) * (0.4 + sunFactor * 0.6);
        if (v.sprite.position.y > 4.25) {
          v.sprite.position.set(v.baseX, 0.25, v.baseZ);
        }
      });

      // Animate natural thin rain streaks
      const showRain = stage === "precipitation" || stage === "collection";
      rainLines.visible = showRain;
      if (showRain) {
        const arr = rainGeo.attributes.position.array as Float32Array;
        const activeCount = Math.floor(rainCount * (0.25 + rainFactor * 0.75));
        rainMat.opacity = 0.28 + rainFactor * 0.42;
        for (let i = 0; i < rainCount; i++) {
          const r = rainData[i];
          if (i >= activeCount) {
            arr[i * 6 + 1] = -10;
            arr[i * 6 + 4] = -10;
            continue;
          }
          r.y -= dt * r.spd * (0.65 + rainFactor * 0.85);
          if (r.y < 0.15) r.y = 4.35;
          arr[i * 6] = r.x;
          arr[i * 6 + 1] = r.y;
          arr[i * 6 + 2] = r.z;
          arr[i * 6 + 3] = r.x - 0.04;
          arr[i * 6 + 4] = r.y - r.len;
          arr[i * 6 + 5] = r.z;
        }
        rainGeo.attributes.position.needsUpdate = true;
      }

      // Animate flat river ribbon & waterfall sheet
      riverShaderMat.uniforms.uTime.value = t;
      riverShaderMat.uniforms.uFlowBoost.value = stage === "collection" ? 1.65 : 0.9;
      wfMat.uniforms.uTime.value = t;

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

  const current = STAGES[stageIdx];
  const surfaceTemp = Math.round(16 + (sunIntensity / 100) * 18);
  const evapRate = ((sunIntensity / 100) * 7.8).toFixed(1);
  const runoffRate = ((rainIntensity / 100) * 11.4).toFixed(1);

  return (
    <div className="w-full h-full flex flex-col bg-[#f8fafc] text-slate-900 overflow-hidden select-none">
      <div className="flex-1 min-h-0 flex flex-col lg:flex-row overflow-y-auto lg:overflow-hidden">
        {/* LEFT: Photorealistic 3D Natural Earth Landscape */}
        <div className="flex-1 min-h-[300px] sm:min-h-[360px] lg:min-h-0 flex flex-col overflow-hidden">
          <div className="flex-1 min-h-[260px] relative">
            <div ref={mountRef} className="w-full h-full cursor-grab active:cursor-grabbing" />
          </div>

          {/* Dedicated Bottom Control Bar */}
          <div className="shrink-0 px-4 py-2.5 bg-white border-t border-slate-200 flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-1.5">
              <button
                onClick={() => setIsPlaying((p) => !p)}
                className="px-3 py-1.5 rounded-xl bg-sky-700 hover:bg-sky-800 text-white font-black flex items-center gap-1 cursor-pointer"
              >
                {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                {isPlaying ? "Pause" : "Start Cycle"}
              </button>
              <button
                onClick={() => selectStage(stageIdx - 1)}
                className="p-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 cursor-pointer"
                title="Previous Stage"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                onClick={() => selectStage(stageIdx + 1)}
                className="p-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 cursor-pointer"
                title="Next Stage"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
              <button
                onClick={() => {
                  setStageIdx(0);
                  setSunIntensity(75);
                  setRainIntensity(70);
                  setIsPlaying(true);
                }}
                className="p-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 cursor-pointer"
                title="Reset"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            </div>
            <div className="font-mono font-bold text-slate-600 flex flex-wrap items-center gap-3 text-[11px]" title="Illustrative simulation values">
              <span>Temp: {surfaceTemp}°C</span>
              <span>Evap: {evapRate} mm/day</span>
              <span>Runoff: {runoffRate} L/s</span>
            </div>
          </div>
        </div>

        {/* RIGHT: 4-Stage Selector, Sliders & Scientific Explanation */}
        <aside className="w-full lg:w-80 shrink-0 bg-white border-t lg:border-t-0 lg:border-l border-slate-200 p-4 overflow-y-auto space-y-3.5">
          <div>
            <h3 className="text-sm font-black text-slate-900">The Great Water Cycle</h3>
            <p className="text-[11px] text-slate-500">
              Explore all 4 stages ({visitedStages.size}/4 visited) and adjust Sunlight & Rainfall.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-1.5">
            {STAGES.map((st, idx) => (
              <button
                key={st.id}
                onClick={() => selectStage(idx)}
                className={`p-2 rounded-xl border text-left transition-all cursor-pointer ${
                  stageIdx === idx
                    ? "bg-sky-700 border-sky-800 text-white shadow-xs"
                    : "bg-slate-50 border-slate-200 text-slate-800 hover:bg-sky-50"
                }`}
              >
                <div className="text-[11px] font-black">
                  {st.num}. {st.title}
                </div>
                <div className={`text-[10px] ${stageIdx === idx ? "text-sky-100" : "text-slate-500"}`}>
                  {st.short}
                </div>
              </button>
            ))}
          </div>

          <div className="p-3 rounded-2xl bg-sky-50 border border-sky-200 space-y-1.5">
            <div className="text-xs font-black text-sky-950 flex items-center gap-1.5">
              {current.id === "evaporation" && <Sun className="w-4 h-4 text-amber-500" />}
              {current.id === "condensation" && <Droplets className="w-4 h-4 text-sky-600" />}
              {current.id === "precipitation" && <CloudRain className="w-4 h-4 text-blue-600" />}
              {current.id === "collection" && <Waves className="w-4 h-4 text-cyan-600" />}
              Stage {current.num}: {current.title}
            </div>
            <p className="text-xs text-sky-900 leading-relaxed">{current.explanation}</p>
            <div className="px-2 py-1 rounded-lg bg-white border border-sky-200 font-mono text-[10px] font-bold text-sky-800">
              {current.science}
            </div>
          </div>

          <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200 space-y-3 text-xs">
            <label className="block space-y-1">
              <div className="flex justify-between font-extrabold text-amber-700">
                <span>Sunlight Intensity</span>
                <span className="font-mono">{sunIntensity}%</span>
              </div>
              <input
                type="range"
                min={20}
                max={100}
                value={sunIntensity}
                onChange={(e) => setSunIntensity(Number(e.target.value))}
                className="w-full accent-amber-500"
              />
            </label>
            <label className="block space-y-1">
              <div className="flex justify-between font-extrabold text-blue-700">
                <span>Rainfall Intensity</span>
                <span className="font-mono">{rainIntensity}%</span>
              </div>
              <input
                type="range"
                min={10}
                max={100}
                value={rainIntensity}
                onChange={(e) => setRainIntensity(Number(e.target.value))}
                className="w-full accent-blue-600"
              />
            </label>
            <div className="text-[10px] text-slate-400">
              * Readouts are illustrative simulation values driven by slider inputs.
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
};
