import React, { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { Play, Pause, RotateCcw, Eye, Compass, Sparkles, ChevronRight } from "lucide-react";
import { sounds } from "../../../utils/soundEffects";
import sunImg from "@/assets/sunp.png";
import mercuryImg from "@/assets/mercury.png";
import venusImg from "@/assets/venus.png";
import earthImg from "@/assets/earth.png";
import marsImg from "@/assets/mars.png";
import jupiterImg from "@/assets/jupiter.png";
import saturnImg from "@/assets/saturn.png";
import uranusImg from "@/assets/uranus.png";
import neptuneImg from "@/assets/neptune.png";

const SPACE_PLANET_IMAGES: Record<string, string> = {
  Sun: sunImg,
  Mercury: mercuryImg,
  Venus: venusImg,
  Earth: earthImg,
  Mars: marsImg,
  Jupiter: jupiterImg,
  Saturn: saturnImg,
  Uranus: uranusImg,
  Neptune: neptuneImg,
};

interface SolarSystemExperimentProps {
  onStepComplete?: () => void;
  onComplete?: () => void;
}

interface PlanetData {
  id: string;
  name: string;
  type: string;
  diameter: string;
  radius: number;
  orbitRadius: number;
  auDistance: number; // Real AU for Distance Scale mode
  orbitSpeed: number;
  rotSpeed: number;
  axialTilt: number;
  distanceLabel: string;
  yearLength: string;
  dayLength: string;
  moons: string;
  temp: string;
  atmosphere: string;
  facts: string[];
  accent: string;
  hasRings?: "saturn" | "uranus" | "neptune";
  hasMoon?: boolean;
}

const PLANETS: PlanetData[] = [
  {
    id: "Sun",
    name: "Sun",
    type: "G-Type Main-Sequence Star",
    diameter: "1,392,700 km",
    radius: 1.65,
    orbitRadius: 0,
    auDistance: 0,
    orbitSpeed: 0,
    rotSpeed: 0.14,
    axialTilt: 0.12,
    distanceLabel: "Center of Solar System",
    yearLength: "—",
    dayLength: "25 Earth days (equator)",
    moons: "8 Planets Orbit It",
    temp: "5,500 °C (Photosphere)",
    atmosphere: "Hydrogen (73%) & Helium (25%)",
    facts: [
      "Contains 99.86% of the total mass of our entire Solar System.",
      "Sunlight takes about 8 minutes and 20 seconds to reach Earth.",
      "Its core fuses 600 million tons of hydrogen into helium every second.",
    ],
    accent: "#f59e0b",
  },
  {
    id: "Mercury",
    name: "Mercury",
    type: "Terrestrial Planet",
    diameter: "4,879 km",
    radius: 0.25,
    orbitRadius: 2.9,
    auDistance: 0.39,
    orbitSpeed: 1.55,
    rotSpeed: 0.1,
    axialTilt: 0.03,
    distanceLabel: "57.9 million km (0.39 AU)",
    yearLength: "88 Earth days",
    dayLength: "58.6 Earth days",
    moons: "0",
    temp: "-180 °C to 430 °C",
    atmosphere: "Ultra-thin exosphere",
    facts: [
      "Smallest and fastest planet — orbits the Sun in just 88 Earth days.",
      "Covered in ancient impact craters similar to Earth's Moon.",
      "Has extreme temperature swings because it has almost no atmosphere.",
    ],
    accent: "#94a3b8",
  },
  {
    id: "Venus",
    name: "Venus",
    type: "Terrestrial Planet",
    diameter: "12,104 km",
    radius: 0.4,
    orbitRadius: 4.1,
    auDistance: 0.72,
    orbitSpeed: 1.15,
    rotSpeed: -0.07,
    axialTilt: 3.09,
    distanceLabel: "108.2 million km (0.72 AU)",
    yearLength: "225 Earth days",
    dayLength: "243 Earth days (retrograde)",
    moons: "0",
    temp: "465 °C (Hottest Planet)",
    atmosphere: "Dense CO₂ (96%) & sulfuric acid clouds",
    facts: [
      "Spins backwards (east to west) compared to almost all other planets.",
      "A runaway greenhouse effect makes it hotter than Mercury.",
      "Brightest planet visible in Earth's night sky.",
    ],
    accent: "#eab308",
  },
  {
    id: "Earth",
    name: "Earth",
    type: "Terrestrial Planet",
    diameter: "12,742 km",
    radius: 0.44,
    orbitRadius: 5.5,
    auDistance: 1.0,
    orbitSpeed: 0.9,
    rotSpeed: 0.65,
    axialTilt: 0.41,
    distanceLabel: "149.6 million km (1.00 AU)",
    yearLength: "365.25 days",
    dayLength: "23 h 56 m",
    moons: "1 (The Moon)",
    temp: "15 °C average",
    atmosphere: "Nitrogen (78%) & Oxygen (21%)",
    facts: [
      "The only known world with liquid surface oceans and thriving life.",
      "Its 23.4° axial tilt creates our four seasons.",
      "Protected from solar wind by a strong magnetic field.",
    ],
    accent: "#38bdf8",
    hasMoon: true,
  },
  {
    id: "Mars",
    name: "Mars",
    type: "Terrestrial Planet",
    diameter: "6,779 km",
    radius: 0.33,
    orbitRadius: 6.9,
    auDistance: 1.52,
    orbitSpeed: 0.72,
    rotSpeed: 0.62,
    axialTilt: 0.44,
    distanceLabel: "227.9 million km (1.52 AU)",
    yearLength: "687 Earth days",
    dayLength: "24 h 37 m",
    moons: "2 (Phobos & Deimos)",
    temp: "-63 °C average",
    atmosphere: "Thin Carbon Dioxide (95%)",
    facts: [
      "Iron oxide dust gives Mars its famous rusty red color.",
      "Home to Olympus Mons — a volcano nearly 3× taller than Mount Everest.",
      "Has polar ice caps made of water ice and frozen carbon dioxide.",
    ],
    accent: "#ef4444",
  },
  {
    id: "Jupiter",
    name: "Jupiter",
    type: "Gas Giant",
    diameter: "139,820 km",
    radius: 0.96,
    orbitRadius: 9.8,
    auDistance: 5.2,
    orbitSpeed: 0.42,
    rotSpeed: 1.4,
    axialTilt: 0.05,
    distanceLabel: "778.5 million km (5.20 AU)",
    yearLength: "11.9 Earth years",
    dayLength: "9 h 55 m (Fastest spin)",
    moons: "95+",
    temp: "-110 °C (Cloud tops)",
    atmosphere: "Hydrogen (89%) & Helium (10%)",
    facts: [
      "The largest planet — more than 1,300 Earths could fit inside it.",
      "The Great Red Spot is a raging storm larger than Earth.",
      "Its rapid 10-hour spin stretches clouds into colorful bands.",
    ],
    accent: "#d97706",
  },
  {
    id: "Saturn",
    name: "Saturn",
    type: "Gas Giant",
    diameter: "116,460 km",
    radius: 0.82,
    orbitRadius: 13.0,
    auDistance: 9.58,
    orbitSpeed: 0.31,
    rotSpeed: 1.2,
    axialTilt: 0.47,
    distanceLabel: "1.43 billion km (9.58 AU)",
    yearLength: "29.5 Earth years",
    dayLength: "10 h 33 m",
    moons: "146+",
    temp: "-140 °C (Cloud tops)",
    atmosphere: "Hydrogen (96%) & Helium (3%)",
    facts: [
      "Surrounded by a stunning ring system of ice and rock particles.",
      "The Cassini Division is a 4,800 km wide gap visible between its main rings.",
      "Its average density is lower than liquid water.",
    ],
    accent: "#facc15",
    hasRings: "saturn",
  },
  {
    id: "Uranus",
    name: "Uranus",
    type: "Ice Giant",
    diameter: "50,724 km",
    radius: 0.58,
    orbitRadius: 16.0,
    auDistance: 19.2,
    orbitSpeed: 0.22,
    rotSpeed: -0.85,
    axialTilt: 1.71,
    distanceLabel: "2.87 billion km (19.2 AU)",
    yearLength: "84 Earth years",
    dayLength: "17 h 14 m",
    moons: "28",
    temp: "-195 °C",
    atmosphere: "Hydrogen, Helium & Methane (cyan tint)",
    facts: [
      "Tilted 98° on its side — it essentially rolls around the Sun.",
      "Methane gas absorbs red light, giving Uranus its pale cyan color.",
      "Has 13 faint, narrow dark rings tilted vertically.",
    ],
    accent: "#22d3ee",
    hasRings: "uranus",
  },
  {
    id: "Neptune",
    name: "Neptune",
    type: "Ice Giant",
    diameter: "49,244 km",
    radius: 0.56,
    orbitRadius: 18.8,
    auDistance: 30.1,
    orbitSpeed: 0.16,
    rotSpeed: 0.9,
    axialTilt: 0.49,
    distanceLabel: "4.50 billion km (30.1 AU)",
    yearLength: "165 Earth years",
    dayLength: "16 h 6 m",
    moons: "16",
    temp: "-200 °C",
    atmosphere: "Hydrogen, Helium & Methane",
    facts: [
      "The windiest planet — supersonic storms reach 2,100 km/h.",
      "First planet discovered through mathematical prediction before being seen.",
      "Takes 165 Earth years to complete a single orbit around the Sun.",
    ],
    accent: "#3b82f6",
    hasRings: "neptune",
  },
];

function createPlanetTexture(id: string): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 256;
  const ctx = c.getContext("2d")!;

  if (id === "Sun") {
    // Realistic blazing solar photosphere: golden-white core, orange convection granules, and dark sunspots
    const g = ctx.createLinearGradient(0, 0, 512, 256);
    g.addColorStop(0, "#ea580c");
    g.addColorStop(0.3, "#f59e0b");
    g.addColorStop(0.5, "#fef08a");
    g.addColorStop(0.7, "#f97316");
    g.addColorStop(1, "#c2410c");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 512, 256);
    for (let i = 0; i < 650; i++) {
      ctx.fillStyle =
        i % 5 === 0
          ? "rgba(255,255,230,0.45)"
          : i % 3 === 0
          ? "rgba(251,146,60,0.38)"
          : "rgba(154,52,18,0.32)";
      ctx.beginPath();
      ctx.arc(Math.random() * 512, Math.random() * 256, 2 + Math.random() * 11, 0, Math.PI * 2);
      ctx.fill();
    }
    // Subtle dark active sunspot groups
    ctx.fillStyle = "rgba(67, 20, 7, 0.55)";
    for (let s = 0; s < 14; s++) {
      ctx.beginPath();
      ctx.arc(40 + Math.random() * 430, 55 + Math.random() * 145, 3 + Math.random() * 5, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (id === "Earth") {
    ctx.fillStyle = "#0369a1";
    ctx.fillRect(0, 0, 512, 256);
    ctx.fillStyle = "#15803d";
    [
      [95, 95, 55, 38],
      [130, 155, 34, 48],
      [270, 82, 72, 42],
      [290, 148, 44, 52],
      [410, 165, 42, 28],
    ].forEach(([x, y, rx, ry]) => {
      ctx.beginPath();
      ctx.ellipse(x, y, rx, ry, 0.25, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.fillStyle = "#f8fafc";
    ctx.fillRect(0, 0, 512, 18);
    ctx.fillRect(0, 238, 512, 18);
  } else if (id === "Jupiter") {
    const bands = ["#fef3c7", "#d97706", "#fde68a", "#b45309", "#fed7aa", "#92400e", "#fef3c7", "#c2410c"];
    bands.forEach((col, i) => {
      ctx.fillStyle = col;
      ctx.fillRect(0, (i / bands.length) * 256, 512, 256 / bands.length + 2);
    });
    ctx.fillStyle = "#b91c1c";
    ctx.beginPath();
    ctx.ellipse(320, 162, 36, 21, -0.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#fde68a";
    ctx.lineWidth = 3;
    ctx.stroke();
  } else if (id === "Saturn") {
    const bands = ["#fef9c3", "#eab308", "#fef08a", "#ca8a04", "#fef3c7", "#a16207", "#fef9c3"];
    bands.forEach((col, i) => {
      ctx.fillStyle = col;
      ctx.fillRect(0, (i / bands.length) * 256, 512, 256 / bands.length + 2);
    });
  } else if (id === "Mars") {
    ctx.fillStyle = "#c2410c";
    ctx.fillRect(0, 0, 512, 256);
    ctx.fillStyle = "rgba(124,45,18,0.45)";
    for (let i = 0; i < 80; i++) {
      ctx.beginPath();
      ctx.arc(Math.random() * 512, Math.random() * 256, 6 + Math.random() * 22, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = "#f8fafc";
    ctx.fillRect(0, 0, 512, 12);
    ctx.fillRect(0, 244, 512, 12);
  } else if (id === "Venus") {
    const g = ctx.createLinearGradient(0, 0, 0, 256);
    g.addColorStop(0, "#fef3c7");
    g.addColorStop(0.5, "#f59e0b");
    g.addColorStop(1, "#d97706");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 512, 256);
    ctx.fillStyle = "rgba(255,255,255,0.22)";
    for (let i = 0; i < 32; i++) ctx.fillRect(0, i * 8, 512, 4);
  } else if (id === "Uranus") {
    const g = ctx.createLinearGradient(0, 0, 0, 256);
    g.addColorStop(0, "#a5f3fc");
    g.addColorStop(0.5, "#22d3ee");
    g.addColorStop(1, "#0891b2");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 512, 256);
  } else if (id === "Neptune") {
    const g = ctx.createLinearGradient(0, 0, 0, 256);
    g.addColorStop(0, "#1d4ed8");
    g.addColorStop(0.5, "#2563eb");
    g.addColorStop(1, "#1e3a8a");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 512, 256);
    ctx.fillStyle = "rgba(191,219,254,0.38)";
    for (let i = 0; i < 18; i++) ctx.fillRect(Math.random() * 380, Math.random() * 256, 65 + Math.random() * 60, 4);
  } else {
    ctx.fillStyle = "#94a3b8";
    ctx.fillRect(0, 0, 512, 256);
    for (let i = 0; i < 140; i++) {
      ctx.fillStyle = i % 2 === 0 ? "rgba(71,85,105,0.45)" : "rgba(203,213,225,0.35)";
      ctx.beginPath();
      ctx.arc(Math.random() * 512, Math.random() * 256, 3 + Math.random() * 11, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** Converts a Space module planet PNG into a seamless 3D spherical texture (cropping inner planet disc to avoid transparent edges) */
function create3DTextureFromSpaceAsset(
  imgSrc: string,
  fallbackHex: string,
  cropFrac = 0.62
): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 256;
  const ctx = c.getContext("2d")!;
  ctx.fillStyle = fallbackHex;
  ctx.fillRect(0, 0, 512, 256);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;

  const img = new Image();
  img.crossOrigin = "anonymous";
  img.onload = () => {
    const margin = (1 - cropFrac) / 2;
    const sx = img.width * margin;
    const sy = img.height * margin;
    const sw = img.width * cropFrac;
    const sh = img.height * cropFrac;
    // Tile mirrored left-right for a smooth 360-degree wrap around the 3D sphere
    ctx.drawImage(img, sx, sy, sw, sh, 0, 0, 256, 256);
    ctx.save();
    ctx.translate(512, 0);
    ctx.scale(-1, 1);
    ctx.drawImage(img, sx, sy, sw, sh, 0, 0, 256, 256);
    ctx.restore();
    tex.needsUpdate = true;
  };
  img.src = imgSrc;
  return tex;
}

/** Generates a realistic radial-banded planetary ring texture (mapped 0=inner edge .. 1=outer edge) */
function createPlanetaryRingTexture(kind: "saturn" | "uranus"): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 16;
  const ctx = c.getContext("2d")!;
  ctx.clearRect(0, 0, 512, 16);

  const grad = ctx.createLinearGradient(0, 0, 512, 0);
  if (kind === "saturn") {
    grad.addColorStop(0.0, "rgba(180,150,105,0.0)");
    grad.addColorStop(0.08, "rgba(195,165,120,0.35)"); // C Ring
    grad.addColorStop(0.22, "rgba(235,212,165,0.78)");
    grad.addColorStop(0.36, "rgba(254,243,199,0.95)"); // Bright B Ring
    grad.addColorStop(0.54, "rgba(218,186,132,0.88)");
    grad.addColorStop(0.60, "rgba(15,23,42,0.06)"); // Cassini Division gap
    grad.addColorStop(0.65, "rgba(15,23,42,0.06)");
    grad.addColorStop(0.69, "rgba(225,200,152,0.82)"); // A Ring
    grad.addColorStop(0.84, "rgba(205,178,132,0.72)");
    grad.addColorStop(0.88, "rgba(15,23,42,0.12)"); // Encke gap
    grad.addColorStop(0.92, "rgba(220,196,155,0.68)");
    grad.addColorStop(1.0, "rgba(200,175,135,0.0)");
  } else {
    // Uranus icy pale-cyan narrow concentric rings
    grad.addColorStop(0.0, "rgba(165,243,252,0.0)");
    grad.addColorStop(0.25, "rgba(165,243,252,0.28)");
    grad.addColorStop(0.35, "rgba(165,243,252,0.05)");
    grad.addColorStop(0.58, "rgba(103,232,249,0.42)");
    grad.addColorStop(0.68, "rgba(103,232,249,0.06)");
    grad.addColorStop(0.84, "rgba(207,250,254,0.62)"); // Bright outer Epsilon ring
    grad.addColorStop(0.92, "rgba(165,243,252,0.45)");
    grad.addColorStop(1.0, "rgba(165,243,252,0.0)");
  }
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 16);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** Creates a polar UV-mapped RingGeometry so radial band textures wrap cleanly 360 degrees */
function createRadialRingGeometry(innerR: number, outerR: number, segments = 128): THREE.RingGeometry {
  const geo = new THREE.RingGeometry(innerR, outerR, segments, 1);
  const pos = geo.attributes.position;
  const uv = geo.attributes.uv;
  const v3 = new THREE.Vector3();
  for (let i = 0; i < pos.count; i++) {
    v3.fromBufferAttribute(pos, i);
    const u = (v3.length() - innerR) / Math.max(0.001, outerR - innerR);
    uv.setXY(i, THREE.MathUtils.clamp(u, 0, 1), 0.5);
  }
  uv.needsUpdate = true;
  return geo;
}

/** Crisp, minimal floating 3D planet annotation (not a button!) */
function makeFloatingPlanetLabel(text: string): THREE.Sprite {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 96;
  const ctx = c.getContext("2d")!;
  ctx.clearRect(0, 0, 512, 96);

  ctx.shadowColor = "rgba(0,0,0,0.9)";
  ctx.shadowBlur = 12;
  ctx.fillStyle = "#f8fafc";
  ctx.font = "700 44px system-ui, -apple-system, Segoe UI, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(text, 256, 48);

  const tex = new THREE.CanvasTexture(c);
  tex.minFilter = THREE.LinearFilter;
  tex.anisotropy = 8;
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false }));
  sp.scale.set(3.1, 0.58, 1);
  return sp;
}

export const SolarSystemExperiment: React.FC<SolarSystemExperimentProps> = ({
  onStepComplete,
  onComplete,
}) => {
  const mountRef = useRef<HTMLDivElement>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [focusMode, setFocusMode] = useState<"overview" | "planet">("overview");
  const [scaleMode, setScaleMode] = useState<"overview" | "distance">("overview");
  const [tourIdx, setTourIdx] = useState<number | null>(null);
  const [isPlaying, setIsPlaying] = useState(true);
  const [speedMult, setSpeedMult] = useState<number>(1);
  const [showLabels, setShowLabels] = useState(true);

  const stateRef = useRef({ selectedId, focusMode, scaleMode, isPlaying, speedMult, showLabels });
  stateRef.current = { selectedId, focusMode, scaleMode, isPlaying, speedMult, showLabels };

  const activePlanet = selectedId ? PLANETS.find((p) => p.id === selectedId) || null : null;

  const handleStartOrNextTour = () => {
    const next = tourIdx === null ? 0 : (tourIdx + 1) % PLANETS.length;
    setTourIdx(next);
    setSelectedId(PLANETS[next].id);
    setFocusMode("planet");
    sounds.playPop?.();
    onStepComplete?.();
    if (next === PLANETS.length - 1) onComplete?.();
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

    const camera = new THREE.PerspectiveCamera(44, w / h, 0.1, 300);
    const isNarrow = w < 640;
    camera.position.set(0, isNarrow ? 20 : 12.5, isNarrow ? 30 : 20);

    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
    renderer.setSize(w, h);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    container.innerHTML = "";
    container.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.06;
    controls.minDistance = 1.8;
    controls.maxDistance = 85;

    // Bright, physically clean solar + hemisphere fill lighting so all 8 planets show vivid surface textures & colors
    const sunLight = new THREE.PointLight(0xfffbeb, 3.6, 0, 0);
    scene.add(sunLight);
    scene.add(new THREE.HemisphereLight(0xffffff, 0x64748b, 1.45));
    const fillLight = new THREE.DirectionalLight(0xffffff, 0.85);
    fillLight.position.set(12, 18, 16);
    scene.add(fillLight);

    // Deep-Space Starfield (2,000 stars)
    const starCount = 2000;
    const starPos = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount; i++) {
      const r = 70 + Math.random() * 80;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      starPos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      starPos[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
      starPos[i * 3 + 2] = r * Math.cos(phi);
    }
    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute("position", new THREE.BufferAttribute(starPos, 3));
    scene.add(new THREE.Points(starGeo, new THREE.PointsMaterial({ color: 0xf8fafc, size: 0.24 })));

    // Main Asteroid Belt
    const astCount = 380;
    const astMesh = new THREE.InstancedMesh(
      new THREE.DodecahedronGeometry(0.045, 0),
      new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.85 }),
      astCount
    );
    const dummy = new THREE.Object3D();
    for (let i = 0; i < astCount; i++) {
      const a = (i / astCount) * Math.PI * 2 + Math.random() * 0.2;
      const r = 7.9 + Math.random() * 0.9;
      dummy.position.set(Math.cos(a) * r, (Math.random() - 0.5) * 0.35, Math.sin(a) * r);
      dummy.rotation.set(Math.random() * 3, Math.random() * 3, 0);
      dummy.scale.setScalar(0.6 + Math.random() * 1.1);
      dummy.updateMatrix();
      astMesh.setMatrixAt(i, dummy.matrix);
    }
    scene.add(astMesh);

    const bodyMeshes = new Map<
      string,
      {
        group: THREE.Group;
        spinMesh: THREE.Mesh;
        cloudMesh?: THREE.Mesh;
        orbitRing?: THREE.Mesh;
        label: THREE.Sprite;
        data: PlanetData;
        angle: number;
      }
    >();
    let moonPivot: THREE.Group | null = null;

    PLANETS.forEach((p, idx) => {
      let orbitRing: THREE.Mesh | undefined;
      if (p.orbitRadius > 0) {
        orbitRing = new THREE.Mesh(
          new THREE.RingGeometry(0.996, 1.004, 128),
          new THREE.MeshBasicMaterial({
            color: 0x334155,
            side: THREE.DoubleSide,
            transparent: true,
            opacity: 0.55,
          })
        );
        orbitRing.rotation.x = Math.PI / 2;
        orbitRing.scale.setScalar(p.orbitRadius);
        scene.add(orbitRing);
      }

      const group = new THREE.Group();
      const texLoader = new THREE.TextureLoader();
      const sphereR = p.radius * 1.42;

      let mat: THREE.Material;
      if (p.id === "Sun") {
        const sunTex = create3DTextureFromSpaceAsset(SPACE_PLANET_IMAGES.Sun, "#f59e0b");
        mat = new THREE.MeshBasicMaterial({ map: sunTex });
      } else if (p.id === "Earth") {
        const earthColor = texLoader.load("/textures/earth_atmos_2048.jpg");
        earthColor.colorSpace = THREE.SRGBColorSpace;
        const earthNormal = texLoader.load("/textures/earth_normal_2048.jpg");
        mat = new THREE.MeshStandardMaterial({
          map: earthColor,
          normalMap: earthNormal,
          roughness: 0.55,
          metalness: 0.05,
        });
      } else {
        // Saturn's PNG has wide rings, so crop the tight inner 36% pure globe surface
        const crop = p.id === "Saturn" ? 0.36 : 0.62;
        const pTex = create3DTextureFromSpaceAsset(SPACE_PLANET_IMAGES[p.id], p.accent, crop);
        mat = new THREE.MeshStandardMaterial({
          map: pTex,
          roughness: 0.58,
          metalness: 0.04,
        });
      }

      // Real rotating 3D Planet Sphere!
      const spinMesh = new THREE.Mesh(new THREE.SphereGeometry(sphereR, 48, 36), mat);
      spinMesh.rotation.z = p.axialTilt;
      spinMesh.userData.planetId = p.id;
      group.add(spinMesh);

      let cloudMesh: THREE.Mesh | undefined;
      if (p.id === "Earth") {
        const cloudsTex = texLoader.load("/textures/earth_clouds_1024.png");
        cloudMesh = new THREE.Mesh(
          new THREE.SphereGeometry(sphereR * 1.025, 40, 32),
          new THREE.MeshStandardMaterial({
            map: cloudsTex,
            transparent: true,
            opacity: 0.7,
            roughness: 0.9,
            depthWrite: false,
          })
        );
        group.add(cloudMesh);
      }

      if (p.id === "Sun") {
        const corona = new THREE.Mesh(
          new THREE.SphereGeometry(sphereR * 1.18, 32, 24),
          new THREE.MeshBasicMaterial({
            color: 0xfde047,
            transparent: true,
            opacity: 0.24,
            side: THREE.BackSide,
          })
        );
        group.add(corona);
      }

      if (p.hasRings === "saturn") {
        // Multi-band realistic 3D Saturn rings with Cassini Division & Encke gap
        const saturnRing = new THREE.Mesh(
          createRadialRingGeometry(sphereR * 1.24, sphereR * 2.38, 128),
          new THREE.MeshStandardMaterial({
            map: createPlanetaryRingTexture("saturn"),
            roughness: 0.45,
            side: THREE.DoubleSide,
            transparent: true,
            depthWrite: false,
          })
        );
        saturnRing.rotation.x = Math.PI / 2 - 0.46; // 26.7 deg realistic axial inclination
        group.add(saturnRing);
      } else if (p.hasRings === "uranus") {
        // Sideways 98-degree tilted icy-cyan concentric rings of Uranus
        const uranusRing = new THREE.Mesh(
          createRadialRingGeometry(sphereR * 1.32, sphereR * 1.92, 96),
          new THREE.MeshStandardMaterial({
            map: createPlanetaryRingTexture("uranus"),
            roughness: 0.4,
            side: THREE.DoubleSide,
            transparent: true,
            depthWrite: false,
          })
        );
        uranusRing.rotation.x = 0.14;
        uranusRing.rotation.y = 0.35;
        group.add(uranusRing);
      } else if (p.hasRings === "neptune") {
        const thinRing = new THREE.Mesh(
          new THREE.RingGeometry(sphereR * 1.38, sphereR * 1.48, 64),
          new THREE.MeshBasicMaterial({
            color: 0x60a5fa,
            side: THREE.DoubleSide,
            transparent: true,
            opacity: 0.22,
          })
        );
        thinRing.rotation.x = Math.PI / 2 - 0.3;
        group.add(thinRing);
      }

      if (p.hasMoon) {
        moonPivot = new THREE.Group();
        const moon = new THREE.Mesh(
          new THREE.SphereGeometry(0.14, 20, 16),
          new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.85 })
        );
        moon.position.set(sphereR * 1.85, 0.08, 0);
        moonPivot.add(moon);
        group.add(moonPivot);
      }

      const label = makeFloatingPlanetLabel(p.name);
      label.position.set(0, sphereR + 0.55, 0);
      label.userData.planetId = p.id;
      group.add(label);

      const startAngle = idx * 0.92;
      group.position.set(Math.cos(startAngle) * p.orbitRadius, 0, Math.sin(startAngle) * p.orbitRadius);
      scene.add(group);
      bodyMeshes.set(p.id, { group, spinMesh, cloudMesh, orbitRing, label, data: p, angle: startAngle });
    });

    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    const handleClick = (e: MouseEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(scene.children, true);
      for (const hit of hits) {
        const pid = hit.object.userData?.planetId;
        if (pid) {
          setSelectedId(pid);
          setFocusMode("planet");
          sounds.playPop?.();
          onStepComplete?.();
          break;
        }
      }
    };
    renderer.domElement.addEventListener("click", handleClick);

    const ro = new ResizeObserver(() => {
      const { w: nw, h: nh } = getSize();
      camera.aspect = nw / nh;
      camera.updateProjectionMatrix();
      renderer.setSize(nw, nh);
    });
    ro.observe(container);

    let raf = 0;
    const clock = new THREE.Clock();
    const desiredTarget = new THREE.Vector3();

    const animate = () => {
      raf = requestAnimationFrame(animate);
      const dt = Math.min(clock.getDelta(), 0.05);
      const s = stateRef.current;

      const isIsolated = s.focusMode === "planet" && !!s.selectedId;
      astMesh.visible = !isIsolated;

      if (s.isPlaying) {
        if (!isIsolated) astMesh.rotation.y += dt * 0.04 * s.speedMult;
        if (moonPivot) moonPivot.rotation.y += dt * 2.2 * s.speedMult;
      }

      bodyMeshes.forEach((entry) => {
        const isSel = isIsolated && entry.data.id === s.selectedId;
        entry.group.visible = !isIsolated || isSel;
        entry.label.visible = s.showLabels && (!isIsolated || isSel);

        const targetOrbitR =
          entry.data.orbitRadius === 0
            ? 0
            : s.scaleMode === "distance"
            ? 2.2 + entry.data.auDistance * 1.45
            : entry.data.orbitRadius;

        if (entry.orbitRing) {
          entry.orbitRing.visible = !isIsolated;
          entry.orbitRing.scale.lerp(new THREE.Vector3(targetOrbitR, targetOrbitR, targetOrbitR), 0.08);
        }

        if (s.isPlaying) {
          entry.spinMesh.rotation.y += dt * entry.data.rotSpeed * s.speedMult;
          if (entry.cloudMesh) entry.cloudMesh.rotation.y += dt * 0.85 * s.speedMult;
          if (!isIsolated && targetOrbitR > 0) {
            entry.angle += dt * entry.data.orbitSpeed * 0.35 * s.speedMult;
          }
        }

        if (isSel) {
          // Center the isolated planet at (0,0,0) and size cleanly so full planet + rings/moons always fit
          const aspectFactor = camera.aspect < 1.2 ? 0.8 : 1.0;
          const targetR = entry.data.hasRings ? 0.82 : 1.08;
          const closeScale = Math.min(3.0, (targetR * aspectFactor) / entry.data.radius);
          entry.group.position.lerp(new THREE.Vector3(0, 0, 0), 0.12);
          entry.group.scale.lerp(new THREE.Vector3(closeScale, closeScale, closeScale), 0.12);
        } else {
          entry.group.scale.lerp(new THREE.Vector3(1, 1, 1), 0.12);
          if (targetOrbitR > 0) {
            const curR = entry.orbitRing ? entry.orbitRing.scale.x : targetOrbitR;
            entry.group.position.set(Math.cos(entry.angle) * curR, 0, Math.sin(entry.angle) * curR);
          } else {
            entry.group.position.lerp(new THREE.Vector3(0, 0, 0), 0.12);
          }
        }
      });

      // Smooth automatic camera zoom-in on planet selection & zoom-out on Back to Solar System
      controls.target.lerp(new THREE.Vector3(0, 0, 0), 0.09);
      if (isIsolated && camera.position.length() > 5.2) {
        camera.position.lerp(new THREE.Vector3(0, 1.15, 4.6), 0.09);
      } else if (!isIsolated && camera.position.length() < 16) {
        camera.position.lerp(new THREE.Vector3(0, isNarrow ? 22 : 16, isNarrow ? 34 : 25), 0.07);
      }

      controls.update();
      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      renderer.domElement.removeEventListener("click", handleClick);
      controls.dispose();
      renderer.dispose();
    };
  }, [onStepComplete]);

  return (
    <div className="w-full h-full flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white overflow-hidden select-none">
      {/* MAIN BODY: 100% Full-Screen 3D Solar System on open; compact side panel ONLY when a planet is clicked */}
      <div className="flex-1 min-h-0 flex flex-col lg:flex-row overflow-hidden">
        <div className="relative flex-1 min-h-[360px] h-full overflow-hidden bg-[#020617]">
          <div ref={mountRef} className="w-full h-full min-h-[360px] cursor-grab active:cursor-grabbing" />
          {activePlanet ? (
            <button
              onClick={() => {
                setSelectedId(null);
                setFocusMode("overview");
                setTourIdx(null);
                sounds.playPop?.();
              }}
              className="absolute top-3 left-3 z-10 px-3 py-1.5 rounded-xl bg-white/95 dark:bg-slate-900/95 hover:bg-white text-slate-900 dark:text-white border border-slate-200 dark:border-slate-700 shadow-lg text-xs font-extrabold cursor-pointer transition"
            >
              ← Back to Solar System
            </button>
          ) : (
            <div className="pointer-events-none absolute top-2.5 left-3 px-2.5 py-1 rounded-full bg-slate-900/80 border border-slate-700/80 text-[10px] font-bold text-slate-300">
              {scaleMode === "distance"
                ? "Proportional Distance Scale (AU)"
                : "Compressed Overview (Click any Planet or Name to Explore)"}
            </div>
          )}
          <div className="hidden sm:block pointer-events-none absolute bottom-2.5 right-3 px-2.5 py-1 rounded-full bg-slate-900/80 border border-slate-700 text-[10px] font-bold text-slate-300">
            Click any Planet or Name · Drag to Orbit · Scroll to Zoom
          </div>
        </div>

        {/* CONDITIONAL COMPACT RIGHT PLANET INFORMATION PANEL (Light & Dark theme aware) */}
        {activePlanet && (
          <aside className="w-full lg:w-72 shrink-0 max-h-[42%] lg:max-h-full bg-white dark:bg-slate-900 border-t lg:border-t-0 lg:border-l border-slate-200 dark:border-slate-800 p-3.5 overflow-y-auto space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <img
                  src={SPACE_PLANET_IMAGES[activePlanet.id]}
                  alt={activePlanet.name}
                  className="w-10 h-10 object-contain rounded-lg bg-slate-950 p-1 shrink-0"
                />
                <div>
                  <h3 className="text-sm font-black text-slate-900 dark:text-white leading-tight">
                    {activePlanet.name}
                  </h3>
                  <div className="text-[10px] font-semibold text-sky-600 dark:text-sky-400">
                    {activePlanet.type}
                  </div>
                </div>
              </div>
              <button
                onClick={() => {
                  setSelectedId(null);
                  setFocusMode("overview");
                  setTourIdx(null);
                }}
                className="px-2 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-[10px] font-bold text-slate-700 dark:text-slate-200 cursor-pointer"
              >
                ✕ Close
              </button>
            </div>

            <div className="grid grid-cols-2 gap-1.5 text-[10px]">
              <div className="p-2 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700">
                <div className="text-slate-500 dark:text-slate-400 font-bold">Diameter</div>
                <div className="font-extrabold text-slate-900 dark:text-white mt-0.5">{activePlanet.diameter}</div>
              </div>
              <div className="p-2 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700">
                <div className="text-slate-500 dark:text-slate-400 font-bold">Distance</div>
                <div className="font-extrabold text-slate-900 dark:text-white mt-0.5">{activePlanet.distanceLabel}</div>
              </div>
              <div className="p-2 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700">
                <div className="text-slate-500 dark:text-slate-400 font-bold">Orbit Period</div>
                <div className="font-extrabold text-slate-900 dark:text-white mt-0.5">{activePlanet.yearLength}</div>
              </div>
              <div className="p-2 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700">
                <div className="text-slate-500 dark:text-slate-400 font-bold">Rotation</div>
                <div className="font-extrabold text-slate-900 dark:text-white mt-0.5">{activePlanet.dayLength}</div>
              </div>
              <div className="p-2 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700">
                <div className="text-slate-500 dark:text-slate-400 font-bold">Moons</div>
                <div className="font-extrabold text-slate-900 dark:text-white mt-0.5">{activePlanet.moons}</div>
              </div>
              <div className="p-2 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700">
                <div className="text-slate-500 dark:text-slate-400 font-bold">Temperature</div>
                <div className="font-extrabold text-slate-900 dark:text-white mt-0.5">{activePlanet.temp}</div>
              </div>
            </div>

            <div className="p-2 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 text-[10px]">
              <div className="text-slate-500 dark:text-slate-400 font-bold uppercase">Atmosphere</div>
              <div className="font-semibold text-slate-800 dark:text-slate-200 mt-0.5">{activePlanet.atmosphere}</div>
            </div>

            <div className="space-y-1">
              <div className="text-[10px] font-black uppercase tracking-wider text-amber-600 dark:text-amber-400">
                Key Facts
              </div>
              <ul className="space-y-1 text-[11px] text-slate-700 dark:text-slate-300 leading-snug list-disc pl-4">
                {activePlanet.facts.map((f, i) => (
                  <li key={i}>{f}</li>
                ))}
              </ul>
            </div>
          </aside>
        )}
      </div>

      {/* COMPACT BOTTOM TOOLBAR (Light & Dark theme aware) */}
      <div className="relative z-10 shrink-0 px-3 py-2 bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            onClick={() => setIsPlaying((p) => !p)}
            className="px-3 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-extrabold flex items-center gap-1.5 cursor-pointer"
          >
            {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            {isPlaying ? "Pause" : "Resume"}
          </button>

          <button
            onClick={handleStartOrNextTour}
            className="px-3 py-1.5 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-xs font-extrabold flex items-center gap-1 cursor-pointer"
          >
            <Compass className="w-3.5 h-3.5" />
            <span>{tourIdx === null ? "Guided Tour" : `Next Planet (${tourIdx + 1}/${PLANETS.length})`}</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>

          <button
            onClick={() => setScaleMode((m) => (m === "overview" ? "distance" : "overview"))}
            className={`px-2.5 py-1.5 rounded-xl text-xs font-bold border cursor-pointer ${
              scaleMode === "distance"
                ? "bg-indigo-600 border-indigo-400 text-white"
                : "bg-slate-800 border-slate-700 text-slate-300 hover:bg-slate-700"
            }`}
          >
            {scaleMode === "distance" ? "AU Distance Scale" : "Overview Scale"}
          </button>

          <button
            onClick={() => setShowLabels((l) => !l)}
            className={`px-2.5 py-1.5 rounded-xl text-xs font-bold border flex items-center gap-1 cursor-pointer ${
              showLabels
                ? "bg-sky-950 border-sky-500 text-sky-300"
                : "bg-slate-800 border-slate-700 text-slate-400"
            }`}
          >
            <Eye className="w-3.5 h-3.5" />
            Labels
          </button>

          <button
            onClick={() => {
              setSelectedId(null);
              setFocusMode("overview");
              setTourIdx(null);
              setScaleMode("overview");
              setSpeedMult(1);
              setIsPlaying(true);
            }}
            className="p-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 cursor-pointer"
            title="Reset"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="flex items-center gap-1.5 text-xs font-bold text-slate-300">
          <Sparkles className="w-3.5 h-3.5 text-amber-400" />
          {[0.25, 1, 2].map((sp) => (
            <button
              key={sp}
              onClick={() => setSpeedMult(sp)}
              className={`px-2 py-1 rounded-lg text-[11px] font-extrabold cursor-pointer ${
                speedMult === sp ? "bg-sky-600 text-white" : "bg-slate-800 text-slate-400 hover:bg-slate-700"
              }`}
            >
              {sp === 0.25 ? "Slow" : sp === 1 ? "1×" : "Fast"}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
