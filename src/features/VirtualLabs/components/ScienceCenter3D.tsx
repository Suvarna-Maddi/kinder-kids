import React, { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import gsap from "gsap";
import { LABORATORIES } from "../data/labsData";
import { LabCategory, LanguageCode, AgeLevel } from "../types";
import { sounds } from "../utils/soundEffects";
import { narrator } from "../utils/voiceNarrator";
import {
  Sparkles,
  Award,
  BarChart3,
  Target,
  Trophy,
  X,
  CheckCircle2,
  Lock,
  ArrowLeft,
  ArrowRight,
  FlaskConical,
  Atom,
  Dna,
  Rocket,
  Recycle,
  Sprout,
  Volume2,
  VolumeX,
  Languages,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

interface ScienceCenter3DProps {
  onSelectLab: (labId: LabCategory) => void;
  onBackToHome?: () => void;
  returnFromLab?: LabCategory | null;
  onReturnComplete?: () => void;
  lang: LanguageCode;
  onSetLang?: (lang: LanguageCode) => void;
  ageLevel?: AgeLevel;
  onSetAgeLevel?: (level: AgeLevel) => void;
  isMuted?: boolean;
  onToggleMute?: () => void;
  totalXp?: number;
  totalStars?: number;
  onOpenBadges?: () => void;
  onOpenAdmin?: () => void;
  onHoverLab?: (lab: (typeof LABORATORIES)[0] | null) => void;
}

// Module-scoped Texture Cache to eliminate re-allocation lag
let _cachedMarble: THREE.CanvasTexture | null = null;
let _cachedGlassShine: THREE.CanvasTexture | null = null;
const _cachedPosters: Partial<Record<LabCategory, THREE.CanvasTexture>> = {};
let _cachedSun: THREE.CanvasTexture | null = null;
let _cachedJupiter: THREE.CanvasTexture | null = null;
let _cachedSaturnRing: THREE.CanvasTexture | null = null;

// Clean, Pristine Terrazzo Marble Floor Texture Generator (Smooth, elegant, no noisy specks)
function createProceduralMarbleTexture(): THREE.CanvasTexture {
  if (_cachedMarble) return _cachedMarble;
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 1024;
  const ctx = canvas.getContext("2d");
  if (!ctx) return new THREE.CanvasTexture(canvas);

  // Pristine warm ivory marble base
  ctx.fillStyle = "#faf8f4";
  ctx.fillRect(0, 0, 1024, 1024);

  // Gentle, soft luxury marble veining
  ctx.lineWidth = 2.5;
  ctx.strokeStyle = "rgba(226, 232, 240, 0.4)";
  for (let i = 0; i < 8; i++) {
    ctx.beginPath();
    let x = Math.random() * 1024;
    let y = 0;
    ctx.moveTo(x, y);
    while (y < 1024) {
      x += (Math.random() - 0.5) * 80;
      y += Math.random() * 80 + 30;
      ctx.lineTo(x, y);
    }
    ctx.stroke();
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(4, 4);
  texture.generateMipmaps = true;
  texture.minFilter = THREE.LinearMipmapLinearFilter;
  texture.magFilter = THREE.LinearFilter;
  _cachedMarble = texture;
  return texture;
}

// Procedural Diagonal Subtle Crystalline Glint Texture for Soft Shining Glass Doors
function createGlassShineTexture(): THREE.CanvasTexture {
  if (_cachedGlassShine) return _cachedGlassShine;
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 512;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.clearRect(0, 0, 256, 512);
    const grad = ctx.createLinearGradient(0, 0, 256, 512);
    grad.addColorStop(0, "rgba(255, 255, 255, 0)");
    grad.addColorStop(0.26, "rgba(255, 255, 255, 0)");
    grad.addColorStop(0.33, "rgba(255, 255, 255, 0.18)");
    grad.addColorStop(0.36, "rgba(255, 255, 255, 0.28)");
    grad.addColorStop(0.39, "rgba(255, 255, 255, 0.1)");
    grad.addColorStop(0.44, "rgba(255, 255, 255, 0)");
    grad.addColorStop(0.58, "rgba(255, 255, 255, 0)");
    grad.addColorStop(0.63, "rgba(255, 255, 255, 0.16)");
    grad.addColorStop(0.67, "rgba(255, 255, 255, 0)");
    grad.addColorStop(1, "rgba(255, 255, 255, 0)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 512);
  }
  const tex = new THREE.CanvasTexture(canvas);
  _cachedGlassShine = tex;
  return tex;
}

// High-Resolution Realistic 3D Laboratory Environment Poster Generator for Door Alcoves
function createLabPosterTexture(category: LabCategory): THREE.CanvasTexture {
  if (_cachedPosters[category]) return _cachedPosters[category]!;
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 1024;
  const ctx = canvas.getContext("2d");
  if (!ctx) return new THREE.CanvasTexture(canvas);

  if (category === "chemistry") {
    // Clean, minimalist deep violet laboratory backdrop for Chemistry Lab (no distracting background drawings)
    const bgGrad = ctx.createLinearGradient(0, 0, 0, 1024);
    bgGrad.addColorStop(0, "#1e0b36");
    bgGrad.addColorStop(0.5, "#150727");
    bgGrad.addColorStop(1, "#0a0314");
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, 1024, 1024);
  } else if (category === "physics") {
    // Realistic Advanced Physics Testing Facility with lasers & magnetic field grids
    const bgGrad = ctx.createLinearGradient(0, 0, 0, 1024);
    bgGrad.addColorStop(0, "#082f49");
    bgGrad.addColorStop(0.5, "#0c4a6e");
    bgGrad.addColorStop(1, "#031726");
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, 1024, 1024);

    // Precision scientific coordinate grid
    ctx.strokeStyle = "rgba(56, 189, 248, 0.16)";
    ctx.lineWidth = 2;
    for (let x = 0; x <= 1024; x += 64) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 1024); ctx.stroke();
    }
    for (let y = 0; y <= 1024; y += 64) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(1024, y); ctx.stroke();
    }

    // High-energy particle accelerator rings
    ctx.strokeStyle = "rgba(14, 165, 233, 0.6)";
    ctx.lineWidth = 8;
    ctx.beginPath(); ctx.arc(512, 480, 240, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = "rgba(56, 189, 248, 0.4)";
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(512, 480, 180, 0, Math.PI * 2); ctx.stroke();

    // Laser beam refraction & oscilloscope wave
    ctx.strokeStyle = "#38bdf8";
    ctx.lineWidth = 7;
    ctx.beginPath();
    for (let x = 100; x <= 924; x += 12) {
      const y = 340 + Math.sin((x - 100) * 0.025) * 110;
      if (x === 100) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.stroke();

    // Electromagnetic coils
    ctx.fillStyle = "#38bdf8";
    for (let c = 0; c < 8; c++) {
      const ang = (c * Math.PI * 2) / 8;
      const cx = 512 + Math.cos(ang) * 240;
      const cy = 480 + Math.sin(ang) * 240;
      ctx.beginPath(); ctx.arc(cx, cy, 14, 0, Math.PI * 2); ctx.fill();
    }
  } else if (category === "biology") {
    // Clean, minimalist biological lab backdrop (no distracting background drawings)
    const bgGrad = ctx.createLinearGradient(0, 0, 0, 1024);
    bgGrad.addColorStop(0, "#022c22");
    bgGrad.addColorStop(0.5, "#064e3b");
    bgGrad.addColorStop(1, "#011611");
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, 1024, 1024);
  } else if (category === "space") {
    // Clean, single solid cosmic navy backdrop for Space Lab (no stars, no nebulae per user request)
    ctx.fillStyle = "#070818";
    ctx.fillRect(0, 0, 1024, 1024);
  } else if (category === "environment") {
    // Clean, minimalist deep space/slate backdrop for Environment Lab (no distracting background drawings or grids)
    const bgGrad = ctx.createLinearGradient(0, 0, 0, 1024);
    bgGrad.addColorStop(0, "#050814");
    bgGrad.addColorStop(0.5, "#0a1128");
    bgGrad.addColorStop(1, "#020409");
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, 1024, 1024);
  } else if (category === "math" || category === "nature") {
    // Clean, minimalist deep slate/indigo backdrop for Math Lab (no distracting background drawings)
    const bgGrad = ctx.createLinearGradient(0, 0, 0, 1024);
    bgGrad.addColorStop(0, "#0f172a");
    bgGrad.addColorStop(0.5, "#1e1b4b");
    bgGrad.addColorStop(1, "#090d16");
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, 1024, 1024);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.generateMipmaps = true;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.needsUpdate = true;
  _cachedPosters[category] = tex;
  return tex;
}

// Procedural Textures for Realistic Solar System
function createSunTexture(): THREE.CanvasTexture {
  if (_cachedSun) return _cachedSun;
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 256;
  const ctx = c.getContext("2d")!;
  const grad = ctx.createLinearGradient(0, 0, 0, 256);
  grad.addColorStop(0, "#ffedd5");
  grad.addColorStop(0.25, "#fde047");
  grad.addColorStop(0.55, "#f59e0b");
  grad.addColorStop(0.85, "#ea580c");
  grad.addColorStop(1, "#fde047");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 256);
  ctx.fillStyle = "rgba(255, 255, 255, 0.18)";
  for (let i = 0; i < 300; i++) {
    const gx = (i * 137) % 512;
    const gy = (i * 89) % 256;
    ctx.fillRect(gx, gy, (i % 3) + 1, (i % 3) + 1);
  }
  const tex = new THREE.CanvasTexture(c);
  _cachedSun = tex;
  return tex;
}

function createJupiterTexture(): THREE.CanvasTexture {
  if (_cachedJupiter) return _cachedJupiter;
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 256;
  const ctx = c.getContext("2d")!;
  const grad = ctx.createLinearGradient(0, 0, 0, 256);
  grad.addColorStop(0, "#d97706");
  grad.addColorStop(0.12, "#fbbf24");
  grad.addColorStop(0.25, "#fef3c7");
  grad.addColorStop(0.40, "#b45309");
  grad.addColorStop(0.52, "#fed7aa");
  grad.addColorStop(0.68, "#d97706");
  grad.addColorStop(0.82, "#9a3412");
  grad.addColorStop(1, "#78350f");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 256);
  // Great Red Spot
  ctx.fillStyle = "#b91c1c";
  ctx.beginPath();
  ctx.ellipse(340, 165, 26, 15, 0, 0, Math.PI * 2);
  ctx.fill();
  const tex = new THREE.CanvasTexture(c);
  _cachedJupiter = tex;
  return tex;
}

function createSaturnRingTexture(): THREE.CanvasTexture {
  if (_cachedSaturnRing) return _cachedSaturnRing;
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 1;
  const ctx = c.getContext("2d")!;
  const grad = ctx.createLinearGradient(0, 0, 256, 0);
  grad.addColorStop(0.0, "rgba(217, 180, 126, 0.0)");
  grad.addColorStop(0.08, "rgba(217, 180, 126, 0.65)");
  grad.addColorStop(0.42, "rgba(253, 230, 138, 0.85)");
  grad.addColorStop(0.48, "rgba(15, 23, 42, 0.05)"); // Cassini Division
  grad.addColorStop(0.54, "rgba(217, 180, 126, 0.75)");
  grad.addColorStop(0.88, "rgba(180, 145, 100, 0.5)");
  grad.addColorStop(1.0, "rgba(180, 145, 100, 0.0)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 1);
  const tex = new THREE.CanvasTexture(c);
  _cachedSaturnRing = tex;
  return tex;
}

// Authentic High-Definition NASA Satellite Earth Maps
const realEarthTextureLoader = new THREE.TextureLoader();
const realEarthMap = realEarthTextureLoader.load("/textures/earth_atmos_2048.jpg");
const realEarthNormal = realEarthTextureLoader.load("/textures/earth_normal_2048.jpg");
const realEarthSpecular = realEarthTextureLoader.load("/textures/earth_specular_2048.jpg");
const realEarthClouds = realEarthTextureLoader.load("/textures/earth_clouds_1024.png");

// 6 Panoramic 3D Laboratory Gateways & Spatial Coordinates
export const GATE_CONFIGS: {
  id: LabCategory;
  name: string;
  icon: string;
  color: number;
  borderColor: number;
  wallColor: number;
  floorColor: number;
  pos: [number, number, number];
  rotY: number;
  prop: "chem" | "phys" | "bio" | "space" | "env" | "nat" | "math";
}[] = [
  // Left Wing: 3 Rooms with high-saturation, bright, attractive candy colors for kids!
  { id: "chemistry", name: "Chemistry Lab", icon: "🧪", color: 0xa855f7, borderColor: 0x9333ea, wallColor: 0x22073d, floorColor: 0x22073d, pos: [-11.6, 0, -1.8], rotY: Math.PI / 5.2, prop: "chem" },
  { id: "physics", name: "Physics Lab", icon: "⚛️", color: 0x06b6d4, borderColor: 0x0284c7, wallColor: 0x03213a, floorColor: 0x03213a, pos: [-7.7, 0, -3.8], rotY: Math.PI / 8.5, prop: "phys" },
  { id: "biology", name: "Biology Lab", icon: "🧬", color: 0x22c55e, borderColor: 0x16a34a, wallColor: 0x042f1a, floorColor: 0x042f1a, pos: [-3.8, 0, -5.2], rotY: Math.PI / 16, prop: "bio" },

  // Right Wing: 3 Rooms with high-saturation, bright, attractive candy colors for kids!
  { id: "space", name: "Space Lab", icon: "🪐", color: 0x818cf8, borderColor: 0x4f46e5, wallColor: 0x0c0b2f, floorColor: 0x0c0b2f, pos: [3.8, 0, -5.2], rotY: -Math.PI / 16, prop: "space" },
  { id: "math", name: "Math Lab", icon: "📐", color: 0xfbbf24, borderColor: 0xf59e0b, wallColor: 0x2c1b03, floorColor: 0x2c1b03, pos: [7.7, 0, -3.8], rotY: -Math.PI / 8.5, prop: "math" },
  { id: "environment", name: "Environment Lab", icon: "🌍", color: 0x14b8a6, borderColor: 0x0d9488, wallColor: 0x032924, floorColor: 0x032924, pos: [11.6, 0, -1.8], rotY: -Math.PI / 5.2, prop: "env" },
];

export const ScienceCenter3D: React.FC<ScienceCenter3DProps> = ({
  onSelectLab,
  onBackToHome,
  returnFromLab,
  onReturnComplete,
  lang,
  onSetLang,
  ageLevel = "level2",
  onSetAgeLevel,
  isMuted = false,
  onToggleMute,
  totalXp = 5320,
  totalStars = 12,
  onOpenBadges,
  onOpenAdmin,
  onHoverLab,
}) => {
  const mountRef = useRef<HTMLDivElement>(null);
  const [hoveredLabId, setHoveredLabId] = useState<LabCategory | null>(null);
  const [activeModal, setActiveModal] = useState<"missions" | "achievements" | "progress" | "certificates" | null>(null);
  const [showAgeMenu, setShowAgeMenu] = useState(false);
  const [showLangMenu, setShowLangMenu] = useState(false);
  const [labPositions, setLabPositions] = useState<Record<string, { x: number; y: number }>>({});
  const [isEnteringRoom, setIsEnteringRoom] = useState(false);
  // Mobile 3-slide carousel: 0 = Chemistry & Physics, 1 = Center (Biology + Atom Orbits + Space), 2 = Math & Environment
  const [mobileSlideIdx, setMobileSlideIdx] = useState(1);
  const mobileSlideIdxRef = useRef(1);
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);
  const triggerLabEntryRef = useRef<((cat: LabCategory) => void) | null>(null);
  const hoveredLabIdRef = useRef<LabCategory | null>(null);

  useEffect(() => {
    mobileSlideIdxRef.current = mobileSlideIdx;
  }, [mobileSlideIdx]);

  const handleMobilePrev = () => {
    sounds.playPop();
    setMobileSlideIdx((prev) => (prev - 1 + 3) % 3);
  };

  const handleMobileNext = () => {
    sounds.playPop();
    setMobileSlideIdx((prev) => (prev + 1) % 3);
  };

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    let cancelled = false;
    let cleanupFn: (() => void) | null = null;

    // Yield 1 animation frame so the page & header paint immediately (matching Intermediate Labs' instant transition feel)
    const initRaf = requestAnimationFrame(() => {
      if (cancelled || !container) return;

    // --- 1. Scene, Camera, High-Fidelity Renderer ---
    const scene = new THREE.Scene();
    scene.background = null; // Transparent canvas so page #F5F2EB background is 100% uniform with zero seam

    const camera = new THREE.PerspectiveCamera(
      46,
      container.clientWidth / container.clientHeight,
      0.1,
      120
    );
    // Responsive Default Camera Positioning (Adapts smoothly across Mobile, Tablet, Laptop, and Desktop)
    const defaultCamPos = new THREE.Vector3(0, 3.8, 15.0);
    const defaultCamTarget = new THREE.Vector3(0, 3.1, -1.0);
    const currentCamTarget = defaultCamTarget.clone();
    camera.position.copy(defaultCamPos);
    camera.lookAt(currentCamTarget);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: "high-performance",
      precision: "highp",
    });
    renderer.setClearColor(0x000000, 0);
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2.5));
    // Shadows removed for clean, crisp, modern aesthetic
    renderer.shadowMap.enabled = false;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.22;
    container.appendChild(renderer.domElement);

    // --- 2. High-Fidelity Studio Lighting Rig ---
    const ambientLight = new THREE.AmbientLight(0xfffdf5, 1.4);
    scene.add(ambientLight);

    // Key Studio Sunlight
    const sunLightL = new THREE.DirectionalLight(0xfff7ed, 1.95);
    sunLightL.position.set(-10, 18, 14);
    sunLightL.castShadow = false;
    scene.add(sunLightL);

    // Soft Skylight Fill
    const sunLightR = new THREE.DirectionalLight(0xe0f2fe, 1.25);
    sunLightR.position.set(12, 16, 12);
    scene.add(sunLightR);

    // Warm Golden Daylight Fill
    const skyLight = new THREE.DirectionalLight(0xffedd5, 1.05);
    skyLight.position.set(0, 14, -8);
    scene.add(skyLight);

    // Subtle Rim Light separating claymorphic arches from sky
    const rimLight = new THREE.DirectionalLight(0xfdf4ff, 0.85);
    rimLight.position.set(0, 8, -14);
    scene.add(rimLight);

    // --- 3. Clean Architectural Horizon Backdrop (Pristine, Serene Pale Beige) ---
    const atriumGroup = new THREE.Group();
    scene.add(atriumGroup);

    // Transparent backdrop & floor removed so the unified #F5F5F0 page background shows through seamlessly with zero seam

    // --- 5. Glowing Central Holographic Atom (Centerpiece Animation in Plaza Center) ---
    const atomGroup = new THREE.Group();
    atomGroup.position.set(0, 3.1, -1.8);
    scene.add(atomGroup);

    // Glowing Central Nucleus Cluster
    const nucleusCore = new THREE.Mesh(
      new THREE.SphereGeometry(0.38, 24, 24),
      new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.9 })
    );
    const nucleusHalo = new THREE.Mesh(
      new THREE.SphereGeometry(0.52, 16, 16),
      new THREE.MeshBasicMaterial({ color: 0x818cf8, wireframe: true, transparent: true, opacity: 0.35 })
    );
    atomGroup.add(nucleusCore, nucleusHalo);

    // 3 Inclined Electron Orbital Rings (Normal blending + rich high-contrast colors on #F5F5F0)
    const orbitMat1 = new THREE.MeshStandardMaterial({
      color: 0x0284c7,
      emissive: 0x0284c7,
      emissiveIntensity: 0.25,
      roughness: 0.25,
      metalness: 0.2,
    });
    const orbitMat2 = new THREE.MeshStandardMaterial({
      color: 0x4f46e5,
      emissive: 0x4f46e5,
      emissiveIntensity: 0.25,
      roughness: 0.25,
      metalness: 0.2,
    });
    const orbitMat3 = new THREE.MeshStandardMaterial({
      color: 0x9333ea,
      emissive: 0x9333ea,
      emissiveIntensity: 0.25,
      roughness: 0.25,
      metalness: 0.2,
    });

    const ring1Group = new THREE.Group();
    ring1Group.rotation.set(Math.PI / 3, 0, Math.PI / 6);
    const ring1Mesh = new THREE.Mesh(new THREE.TorusGeometry(1.65, 0.028, 12, 64), orbitMat1);
    const electron1 = new THREE.Mesh(
      new THREE.SphereGeometry(0.1, 16, 16),
      new THREE.MeshStandardMaterial({ color: 0xf59e0b, emissive: 0xd97706, emissiveIntensity: 0.4 })
    );
    ring1Group.add(ring1Mesh, electron1);
    atomGroup.add(ring1Group);

    const ring2Group = new THREE.Group();
    ring2Group.rotation.set(-Math.PI / 3, 0, -Math.PI / 6);
    const ring2Mesh = new THREE.Mesh(new THREE.TorusGeometry(1.65, 0.028, 12, 64), orbitMat2);
    const electron2 = new THREE.Mesh(
      new THREE.SphereGeometry(0.1, 16, 16),
      new THREE.MeshStandardMaterial({ color: 0x06b6d4, emissive: 0x0891b2, emissiveIntensity: 0.4 })
    );
    ring2Group.add(ring2Mesh, electron2);
    atomGroup.add(ring2Group);

    const ring3Group = new THREE.Group();
    ring3Group.rotation.set(0, Math.PI / 2.2, Math.PI / 8);
    const ring3Mesh = new THREE.Mesh(new THREE.TorusGeometry(1.65, 0.028, 12, 64), orbitMat3);
    const electron3 = new THREE.Mesh(
      new THREE.SphereGeometry(0.1, 16, 16),
      new THREE.MeshStandardMaterial({ color: 0xec4899, emissive: 0xdb2777, emissiveIntensity: 0.4 })
    );
    ring3Group.add(ring3Mesh, electron3);
    atomGroup.add(ring3Group);

    // Reflective Circular Platform under Atom in Center (Requirement E)
    const daisGeo = new THREE.CylinderGeometry(2.4, 2.5, 0.1, 48);
    const daisMat = new THREE.MeshStandardMaterial({
      color: 0xf8fafc,
      roughness: 0.12,
      metalness: 0.35,
    });
    const dais = new THREE.Mesh(daisGeo, daisMat);
    dais.position.set(0, 0.05, -1.8);
    atriumGroup.add(dais);

    const daisGlowRing = new THREE.Mesh(
      new THREE.RingGeometry(2.38, 2.48, 64),
      new THREE.MeshBasicMaterial({ color: 0x00f0ff, side: THREE.DoubleSide })
    );
    daisGlowRing.rotation.x = -Math.PI / 2;
    daisGlowRing.position.set(0, 0.105, -1.8);
    atriumGroup.add(daisGlowRing);

    // Futuristic Hologram Projector Pedestal on Platform
    const pedestal = new THREE.Mesh(
      new THREE.CylinderGeometry(0.55, 0.72, 0.7, 48),
      new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.15, metalness: 0.4 })
    );
    pedestal.position.set(0, 0.4, -1.8);
    const pedRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.56, 0.03, 16, 32),
      new THREE.MeshBasicMaterial({ color: 0x00f0ff })
    );
    pedRing.rotation.x = Math.PI / 2;
    pedRing.position.set(0, 0.75, -1.8);
    atriumGroup.add(pedestal, pedRing);

    // --- 6. Panoramic 3D Laboratory Gateways & Clean Architectural Arches ---
    const glassShineTex = createGlassShineTexture();
    const portalMeshes: {
      category: LabCategory;
      group: THREE.Group;
      doorLeafL: THREE.Group;
      doorLeafR: THREE.Group;
      animProps?: any;
    }[] = [];

    const raycastTargets: THREE.Object3D[] = [];

    GATE_CONFIGS.forEach((gate) => {
      const gGroup = new THREE.Group();
      gGroup.position.set(gate.pos[0], gate.pos[1], gate.pos[2]);
      gGroup.rotation.y = gate.rotY;

      // 1. Sculpted Architectural Gateway Arch (Slim refined border with elegant proportions)
      const archShape = new THREE.Shape();
      archShape.moveTo(-1.46, 0);
      archShape.lineTo(-1.46, 3.5);
      archShape.absarc(0, 3.5, 1.46, Math.PI, 0, true);
      archShape.lineTo(1.46, 0);
      archShape.lineTo(1.22, 0);
      archShape.lineTo(1.22, 3.5);
      archShape.absarc(0, 3.5, 1.22, 0, Math.PI, false);
      archShape.lineTo(-1.22, 0);
      archShape.closePath();

      const archGeo = new THREE.ExtrudeGeometry(archShape, {
        curveSegments: 48,
        depth: 0.45,
        bevelEnabled: true,
        bevelSegments: 8,
        steps: 1,
        bevelSize: 0.055,
        bevelThickness: 0.055,
      });
      // Claymorphic Door Border Arch: Bright, vivid, tactile clay gateway for kids
      const archMat = new THREE.MeshPhysicalMaterial({
        color: gate.borderColor,
        roughness: 0.35,
        metalness: 0.0,
        clearcoat: 0.35,
        clearcoatRoughness: 0.25,
        sheen: 0.65,
        sheenColor: new THREE.Color(gate.color),
        emissive: gate.borderColor,
        emissiveIntensity: 0.16,
      });
      const arch = new THREE.Mesh(archGeo, archMat);
      arch.position.z = -0.4;
      gGroup.add(arch);

      // 4. Realistic 3D Interior Vaulted Alcove Chamber (Conforms completely within arch profile)
      const roomGroup = new THREE.Group();
      roomGroup.position.set(0, 0, -0.4);

      // Back Wall - Arched shape with realistic high-resolution 3D laboratory scene poster
      const backShape = new THREE.Shape();
      backShape.moveTo(-1.21, 0);
      backShape.lineTo(-1.21, 3.48);
      backShape.absarc(0, 3.48, 1.21, Math.PI, 0, true);
      backShape.lineTo(1.21, 0);
      backShape.closePath();
      const backWallGeo = new THREE.ShapeGeometry(backShape, 32);
      // Unified Seamless Interior Chamber Background Material (100% identical color and material across all surfaces)
      const chamberMat = new THREE.MeshBasicMaterial({
        color: gate.wallColor,
        side: THREE.DoubleSide,
      });
      const backWall = new THREE.Mesh(backWallGeo, chamberMat);
      backWall.position.set(0, 0, -2.5);
      roomGroup.add(backWall);

      // Room Floor - Perfectly unified with chamber walls
      const roomFloor = new THREE.Mesh(
        new THREE.PlaneGeometry(2.42, 2.5),
        chamberMat
      );
      roomFloor.rotation.x = -Math.PI / 2;
      roomFloor.position.set(0, 0.02, -1.25);
      roomGroup.add(roomFloor);

      // Left & Right Side Walls - Perfectly unified with back wall and floor
      const sideWallGeo = new THREE.PlaneGeometry(2.5, 3.48);
      const sideWallL = new THREE.Mesh(sideWallGeo, chamberMat);
      sideWallL.rotation.y = Math.PI / 2;
      sideWallL.position.set(-1.21, 1.74, -1.25);

      const sideWallR = new THREE.Mesh(sideWallGeo, chamberMat);
      sideWallR.rotation.y = -Math.PI / 2;
      sideWallR.position.set(1.21, 1.74, -1.25);
      roomGroup.add(sideWallL, sideWallR);

      // Vaulted Ceiling - Smooth arched canopy unified with chamber walls
      const vaultGeo = new THREE.CylinderGeometry(1.21, 1.21, 2.5, 24, 1, true, 0, Math.PI);
      const vaultMat = new THREE.MeshBasicMaterial({ color: gate.wallColor, side: THREE.BackSide });
      const vaultCeiling = new THREE.Mesh(vaultGeo, vaultMat);
      vaultCeiling.rotation.z = Math.PI / 2;
      vaultCeiling.rotation.y = Math.PI / 2;
      vaultCeiling.position.set(0, 3.48, -1.25);
      roomGroup.add(vaultCeiling);

      // Upper Arched Transom Fanlight: Solid sculpted tympanum plate matching the lab's bright border color
      const transomShape = new THREE.Shape();
      transomShape.moveTo(-1.24, 3.46);
      transomShape.absarc(0, 3.48, 1.24, Math.PI, 0, true);
      transomShape.lineTo(1.24, 3.46);
      transomShape.closePath();
      const transomGeo = new THREE.ShapeGeometry(transomShape, 32);
      const transomMat = new THREE.MeshPhysicalMaterial({
        color: gate.borderColor,
        roughness: 0.32,
        metalness: 0.0,
        clearcoat: 0.35,
        clearcoatRoughness: 0.25,
        sheen: 0.65,
        sheenColor: new THREE.Color(gate.color),
        emissive: gate.borderColor,
        emissiveIntensity: 0.20,
        side: THREE.DoubleSide,
      });
      const transomMesh = new THREE.Mesh(transomGeo, transomMat);
      transomMesh.position.z = 0.02;
      gGroup.add(transomMesh);

      // Claymorphic Transom Horizontal Divider Beam (Soft rounded clay texture)
      const transomBar = new THREE.Mesh(
        new THREE.BoxGeometry(2.44, 0.045, 0.05),
        new THREE.MeshPhysicalMaterial({
          color: gate.borderColor,
          roughness: 0.46,
          metalness: 0.0,
          clearcoat: 0.2,
          clearcoatRoughness: 0.35,
        })
      );
      transomBar.position.set(0, 3.48, 0.03);
      gGroup.add(transomBar);

      // 4. Automated Sliding Double Doors: High-Fidelity Frosted Glassmorphism with Soft Shine
      const glassMat = new THREE.MeshPhysicalMaterial({
        color: 0xffffff,
        transmission: 0.86,
        opacity: 0.95,
        transparent: true,
        roughness: 0.14, // Soft, gentle satin texture (less harsh glare)
        ior: 1.5,
        thickness: 0.5,
        reflectivity: 0.55, // Moderate, subtle reflection
        clearcoat: 0.65, // Elegant soft gloss
        clearcoatRoughness: 0.08,
        specularIntensity: 0.65,
        specularColor: new THREE.Color(0xffffff),
      });

      const shineMat = new THREE.MeshBasicMaterial({
        map: glassShineTex,
        transparent: true,
        opacity: 0.22, // Soft, gentle reflection streak
        blending: THREE.NormalBlending,
        depthWrite: false,
      });

      const handleMat = new THREE.MeshStandardMaterial({
        color: 0xf8fafc,
        roughness: 0.08,
        metalness: 0.96,
      });

      // Claymorphic Door Leaf Frame Rails (Soft, matte clay border rails)
      const doorFrameMat = new THREE.MeshPhysicalMaterial({
        color: gate.borderColor,
        roughness: 0.35,
        metalness: 0.0,
        clearcoat: 0.35,
        clearcoatRoughness: 0.25,
        emissive: gate.borderColor,
        emissiveIntensity: 0.12,
      });

      // --- Left Sliding Door Leaf (With its own individual bottom rail) ---
      const doorLeafL = new THREE.Group();
      doorLeafL.position.set(0, 0, 0.02);

      const glassPaneL = new THREE.Mesh(new THREE.BoxGeometry(1.18, 3.48, 0.035), glassMat);
      glassPaneL.position.set(-0.61, 1.74, 0);

      const shineMeshL = new THREE.Mesh(new THREE.PlaneGeometry(1.16, 3.44), shineMat);
      shineMeshL.position.set(-0.61, 1.74, 0.02);

      const railTopL = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.035, 0.038), doorFrameMat);
      railTopL.position.set(-0.61, 3.46, 0);

      // Separate bottom line for left door
      const railBottomL = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.035, 0.038), doorFrameMat);
      railBottomL.position.set(-0.61, 0.02, 0);

      const stileOuterL = new THREE.Mesh(new THREE.BoxGeometry(0.03, 3.48, 0.038), doorFrameMat);
      stileOuterL.position.set(-1.205, 1.74, 0);

      // Inner meeting stile on left door (creates distinct center dividing seam)
      const stileInnerL = new THREE.Mesh(new THREE.BoxGeometry(0.02, 3.48, 0.038), doorFrameMat);
      stileInnerL.position.set(-0.015, 1.74, 0);

      // Left Vertical Door Handle (brushed steel cylinder on leading edge)
      const handleL = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.8, 12), handleMat);
      handleL.position.set(-0.08, 1.74, 0.03);

      doorLeafL.add(glassPaneL, shineMeshL, railTopL, railBottomL, stileOuterL, stileInnerL, handleL);
      gGroup.add(doorLeafL);

      // --- Right Sliding Door Leaf (With its own individual bottom rail) ---
      const doorLeafR = new THREE.Group();
      doorLeafR.position.set(0, 0, 0.02);

      const glassPaneR = new THREE.Mesh(new THREE.BoxGeometry(1.18, 3.48, 0.035), glassMat);
      glassPaneR.position.set(0.61, 1.74, 0);

      const shineMeshR = new THREE.Mesh(new THREE.PlaneGeometry(1.16, 3.44), shineMat);
      shineMeshR.position.set(0.61, 1.74, 0.02);

      const railTopR = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.035, 0.038), doorFrameMat);
      railTopR.position.set(0.61, 3.46, 0);

      // Separate bottom line for right door
      const railBottomR = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.035, 0.038), doorFrameMat);
      railBottomR.position.set(0.61, 0.02, 0);

      const stileOuterR = new THREE.Mesh(new THREE.BoxGeometry(0.03, 3.48, 0.038), doorFrameMat);
      stileOuterR.position.set(1.205, 1.74, 0);

      // Inner meeting stile on right door (creates distinct center dividing seam)
      const stileInnerR = new THREE.Mesh(new THREE.BoxGeometry(0.02, 3.48, 0.038), doorFrameMat);
      stileInnerR.position.set(0.015, 1.74, 0);

      // Right Vertical Door Handle (brushed steel cylinder on leading edge)
      const handleR = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.8, 12), handleMat);
      handleR.position.set(0.08, 1.74, 0.03);

      doorLeafR.add(glassPaneR, shineMeshR, railTopR, railBottomR, stileOuterR, stileInnerR, handleR);
      gGroup.add(doorLeafR);

      // Comprehensive High-Precision Hit Box (covers entire portal, arch, and door)
      const hitBox = new THREE.Mesh(
        new THREE.BoxGeometry(3.0, 5.0, 1.5),
        new THREE.MeshBasicMaterial({ visible: false })
      );
      hitBox.position.set(0, 2.6, 0.1);
      gGroup.add(hitBox);

      // Tag all clickable portal meshes with the labCategory ID
      (hitBox as any).labCategory = gate.id;
      (doorLeafL as any).labCategory = gate.id;
      (doorLeafR as any).labCategory = gate.id;
      (glassPaneL as any).labCategory = gate.id;
      (glassPaneR as any).labCategory = gate.id;
      (arch as any).labCategory = gate.id;
      (transomMesh as any).labCategory = gate.id;

      raycastTargets.push(hitBox, glassPaneL, glassPaneR, arch, transomMesh);

      // 7. Interior Thematic 3D Diorama Props
      let animPropObj: any = null;

      if (gate.prop === "chem") {
        // Chemistry Lab: Single Realistic Transparent Pyrex Glass Beaker with Boiling Chemical Solution
        const bench = new THREE.Mesh(
          new THREE.BoxGeometry(1.6, 0.85, 0.65),
          new THREE.MeshStandardMaterial({ color: 0x1e1b4b, roughness: 0.35 })
        );
        bench.position.set(0, 0.42, -1.2);

        // Digital Heating & Magnetic Stirrer Base
        const hotplate = new THREE.Mesh(
          new THREE.BoxGeometry(0.8, 0.09, 0.65),
          new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.3, metalness: 0.6 })
        );
        hotplate.position.set(0, 0.89, -1.2);

        const heatDisc = new THREE.Mesh(
          new THREE.CylinderGeometry(0.38, 0.38, 0.02, 32),
          new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.2, metalness: 0.4 })
        );
        heatDisc.position.set(0, 0.945, -1.2);

        const led = new THREE.Mesh(
          new THREE.SphereGeometry(0.02, 12, 12),
          new THREE.MeshBasicMaterial({ color: 0x10b981 })
        );
        led.position.set(0, 0.91, -0.85);
        roomGroup.add(bench, hotplate, heatDisc, led);

        // Realistic Transparent Pyrex Glass Beaker
        const beakerMat = new THREE.MeshPhysicalMaterial({
          color: 0xffffff,
          transparent: true,
          opacity: 0.35,
          roughness: 0.04,
          metalness: 0.02,
          transmission: 0.92,
          clearcoat: 1.0,
          clearcoatRoughness: 0.05,
          reflectivity: 0.9,
        });

        // Glass Body Cylinder
        const beakerBody = new THREE.Mesh(
          new THREE.CylinderGeometry(0.34, 0.34, 0.72, 32, 1, true),
          beakerMat
        );
        beakerBody.position.set(0, 1.325, -1.2);

        // Rounded Spout Lip
        const beakerLip = new THREE.Mesh(
          new THREE.TorusGeometry(0.34, 0.018, 12, 32),
          beakerMat
        );
        beakerLip.rotation.x = Math.PI / 2;
        beakerLip.position.set(0, 1.685, -1.2);

        // Flat Glass Base
        const beakerBottom = new THREE.Mesh(
          new THREE.CircleGeometry(0.34, 32),
          beakerMat
        );
        beakerBottom.rotation.x = -Math.PI / 2;
        beakerBottom.position.set(0, 0.965, -1.2);
        roomGroup.add(beakerBody, beakerLip, beakerBottom);

        // Volumetric graduation measurement markings
        [1.12, 1.27, 1.42, 1.57].forEach((yMark) => {
          const tick = new THREE.Mesh(
            new THREE.TorusGeometry(0.342, 0.005, 8, 32),
            new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.65 })
          );
          tick.rotation.x = Math.PI / 2;
          tick.position.set(0, yMark, -1.2);
          roomGroup.add(tick);
        });

        // Glowing Chemical Solution (Liquid Column)
        const liquidMat = new THREE.MeshPhysicalMaterial({
          color: 0x8b5cf6,
          emissive: 0x7c3aed,
          emissiveIntensity: 0.45,
          transparent: true,
          opacity: 0.85,
          roughness: 0.12,
          transmission: 0.45,
          clearcoat: 0.8,
        });
        const liquidMesh = new THREE.Mesh(
          new THREE.CylinderGeometry(0.325, 0.325, 0.5, 32),
          liquidMat
        );
        liquidMesh.position.set(0, 1.215, -1.2);

        // Meniscus surface layer
        const liquidSurf = new THREE.Mesh(
          new THREE.CircleGeometry(0.325, 32),
          new THREE.MeshStandardMaterial({
            color: 0xa855f7,
            emissive: 0x9333ea,
            emissiveIntensity: 0.55,
            roughness: 0.1,
          })
        );
        liquidSurf.rotation.x = -Math.PI / 2;
        liquidSurf.position.set(0, 1.465, -1.2);
        roomGroup.add(liquidMesh, liquidSurf);

        // Teflon Magnetic Stirrer Bar
        const stirBar = new THREE.Mesh(
          new THREE.CylinderGeometry(0.035, 0.035, 0.18, 12),
          new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.2 })
        );
        stirBar.rotation.z = Math.PI / 2;
        stirBar.position.set(0, 0.985, -1.2);
        roomGroup.add(stirBar);

        // Boiling Effervescent Bubbles
        const bubbles: { mesh: THREE.Mesh; baseX: number; baseZ: number; speed: number; offset: number }[] = [];
        const bubbleMat = new THREE.MeshBasicMaterial({
          color: 0xe0e7ff,
          transparent: true,
          opacity: 0.85,
        });

        for (let bi = 0; bi < 12; bi++) {
          const bRadius = 0.02 + Math.random() * 0.025;
          const bMesh = new THREE.Mesh(new THREE.SphereGeometry(bRadius, 12, 12), bubbleMat);
          const ang = Math.random() * Math.PI * 2;
          const rad = Math.random() * 0.22;
          const bx = Math.cos(ang) * rad;
          const bz = Math.sin(ang) * rad;
          bMesh.position.set(bx, 0.98 + Math.random() * 0.45, -1.2 + bz);
          roomGroup.add(bMesh);
          bubbles.push({
            mesh: bMesh,
            baseX: bx,
            baseZ: bz,
            speed: 0.6 + Math.random() * 0.8,
            offset: Math.random(),
          });
        }

        // Rising Steam Wisps
        const steamWisps: THREE.Mesh[] = [];
        const steamMat = new THREE.MeshBasicMaterial({
          color: 0xf5f3ff,
          transparent: true,
          opacity: 0.35,
        });
        for (let si = 0; si < 4; si++) {
          const wisp = new THREE.Mesh(new THREE.SphereGeometry(0.065, 8, 8), steamMat);
          wisp.position.set(0, 1.72 + si * 0.12, -1.2);
          roomGroup.add(wisp);
          steamWisps.push(wisp);
        }

        animPropObj = {
          stirBar,
          liquidSurf,
          bubbles,
          steamWisps,
        };
      } else if (gate.prop === "phys") {
        // Physics Lab: Tech bench, functional Newton's Cradle, magnetic induction coil
        const frame = new THREE.Mesh(
          new THREE.BoxGeometry(1.8, 0.9, 0.5),
          new THREE.MeshStandardMaterial({ color: 0x2563eb, metalness: 0.6, roughness: 0.2 })
        );
        frame.position.set(0, 0.45, -1.2);

        // Newton's Cradle chrome arch & suspended balls
        const cradleFrame = new THREE.Mesh(
          new THREE.BoxGeometry(1.3, 0.05, 0.4),
          new THREE.MeshStandardMaterial({ color: 0xffffff, metalness: 0.9, roughness: 0.1 })
        );
        cradleFrame.position.set(0, 1.45, -1.2);
        roomGroup.add(cradleFrame);

        // Middle stationary balls
        for (let b = -1; b <= 1; b++) {
          const midBall = new THREE.Mesh(
            new THREE.SphereGeometry(0.1, 16, 16),
            new THREE.MeshStandardMaterial({ color: 0xffffff, metalness: 0.9, roughness: 0.1 })
          );
          midBall.position.set(b * 0.2, 0.95, -1.2);
          roomGroup.add(midBall);
        }

        const ballL = new THREE.Mesh(
          new THREE.SphereGeometry(0.1, 16, 16),
          new THREE.MeshStandardMaterial({ color: 0xffffff, metalness: 0.9, roughness: 0.1 })
        );
        ballL.position.set(-0.4, 0.95, -1.2);

        const ballR = new THREE.Mesh(
          new THREE.SphereGeometry(0.1, 16, 16),
          new THREE.MeshStandardMaterial({ color: 0xffffff, metalness: 0.9, roughness: 0.1 })
        );
        ballR.position.set(0.4, 0.95, -1.2);

        roomGroup.add(frame, ballL, ballR);
        animPropObj = { ballL, ballR };
      } else if (gate.prop === "bio") {
        // Biology Lab: Majestic 3D Realistic DNA Double Helix Animation (All other props removed per user request)
        const dnaGroup = new THREE.Group();
        dnaGroup.position.set(0, 1.45, -1.2);

        const strand1Points: THREE.Vector3[] = [];
        const strand2Points: THREE.Vector3[] = [];
        const numBasePairs = 24;
        const totalHeight = 1.8;
        const helixRadius = 0.36;
        const turns = 2.4;

        // 4 Complementary Nucleotide Base Colors
        const baseColors = [
          { a: 0xf43f5e, b: 0x0ea5e9 }, // Adenine (Red) - Thymine (Blue)
          { a: 0x10b981, b: 0xfbbf24 }, // Guanine (Green) - Cytosine (Gold)
          { a: 0x0ea5e9, b: 0xf43f5e }, // Thymine (Blue) - Adenine (Red)
          { a: 0xfbbf24, b: 0x10b981 }, // Cytosine (Gold) - Guanine (Green)
        ];

        const nodeMat = new THREE.MeshPhysicalMaterial({
          color: 0x38bdf8,
          emissive: 0x0284c7,
          emissiveIntensity: 0.35,
          roughness: 0.15,
          metalness: 0.4,
          clearcoat: 0.8,
        });

        const centerHMat = new THREE.MeshBasicMaterial({ color: 0xffffff });

        for (let i = 0; i < numBasePairs; i++) {
          const t = i / (numBasePairs - 1);
          const y = (t - 0.5) * totalHeight;
          const angle = t * Math.PI * 2 * turns;

          const x1 = Math.cos(angle) * helixRadius;
          const z1 = Math.sin(angle) * helixRadius;
          const x2 = Math.cos(angle + Math.PI) * helixRadius;
          const z2 = Math.sin(angle + Math.PI) * helixRadius;

          strand1Points.push(new THREE.Vector3(x1, y, z1));
          strand2Points.push(new THREE.Vector3(x2, y, z2));

          // Sugar-phosphate backbone nodes
          const node1 = new THREE.Mesh(new THREE.SphereGeometry(0.038, 14, 14), nodeMat);
          node1.position.set(x1, y, z1);
          const node2 = new THREE.Mesh(new THREE.SphereGeometry(0.038, 14, 14), nodeMat);
          node2.position.set(x2, y, z2);
          dnaGroup.add(node1, node2);

          // Complementary Base Pair Rung
          const pairColor = baseColors[i % baseColors.length];
          const halfLen = helixRadius - 0.03;

          const rung1 = new THREE.Mesh(
            new THREE.CylinderGeometry(0.016, 0.016, halfLen, 12),
            new THREE.MeshStandardMaterial({ color: pairColor.a, roughness: 0.25, metalness: 0.1 })
          );
          rung1.rotation.z = Math.PI / 2;
          rung1.rotation.y = -angle;
          rung1.position.set(x1 * 0.5, y, z1 * 0.5);

          const rung2 = new THREE.Mesh(
            new THREE.CylinderGeometry(0.016, 0.016, halfLen, 12),
            new THREE.MeshStandardMaterial({ color: pairColor.b, roughness: 0.25, metalness: 0.1 })
          );
          rung2.rotation.z = Math.PI / 2;
          rung2.rotation.y = -angle;
          rung2.position.set(x2 * 0.5, y, z2 * 0.5);

          const hBond = new THREE.Mesh(new THREE.SphereGeometry(0.02, 10, 10), centerHMat);
          hBond.position.set(0, y, 0);

          dnaGroup.add(rung1, rung2, hBond);
        }

        // Smooth Continuous Helical Ribbons
        const curve1 = new THREE.CatmullRomCurve3(strand1Points);
        const curve2 = new THREE.CatmullRomCurve3(strand2Points);
        const backboneMat = new THREE.MeshPhysicalMaterial({
          color: 0x059669,
          emissive: 0x047857,
          emissiveIntensity: 0.25,
          roughness: 0.18,
          metalness: 0.35,
          clearcoat: 0.6,
        });

        const tube1 = new THREE.Mesh(new THREE.TubeGeometry(curve1, 80, 0.018, 12, false), backboneMat);
        const tube2 = new THREE.Mesh(new THREE.TubeGeometry(curve2, 80, 0.018, 12, false), backboneMat);
        dnaGroup.add(tube1, tube2);

        roomGroup.add(dnaGroup);
        animPropObj = { dnaGroup };
      } else if (gate.prop === "space") {
        // Space Lab: Realistic 3D Solar System Orrery with Glowing Sun & 8 Orbiting Planets
        const solarGroup = new THREE.Group();
        solarGroup.position.set(0, 1.45, -1.2);
        // Angled orbital tilt (~22°) for optimal 3D perspective from entrance
        solarGroup.rotation.x = 0.38;

        // 1. Central Radiant Sun (Sol)
        const sunTex = createSunTexture();
        const sunGeo = new THREE.SphereGeometry(0.11, 32, 32);
        const sunMat = new THREE.MeshBasicMaterial({
          map: sunTex,
          color: 0xffffff,
        });
        const sunMesh = new THREE.Mesh(sunGeo, sunMat);
        solarGroup.add(sunMesh);

        // Radiant Solar Corona Atmosphere Glow
        const coronaGeo = new THREE.SphereGeometry(0.145, 24, 24);
        const coronaMat = new THREE.MeshBasicMaterial({
          color: 0xf59e0b,
          transparent: true,
          opacity: 0.35,
          side: THREE.BackSide,
          blending: THREE.AdditiveBlending,
        });
        const coronaMesh = new THREE.Mesh(coronaGeo, coronaMat);
        solarGroup.add(coronaMesh);

        // Warm Sunlight Illuminating the Planetary System
        const sunLight = new THREE.PointLight(0xffedd5, 2.8, 3.5);
        solarGroup.add(sunLight);

        // Textures for Gas Giants
        const jupiterTex = createJupiterTexture();
        const saturnRingTex = createSaturnRingTexture();

        // 2. Realistic 8 Planets Specification
        const planetsConfig = [
          { name: "mercury", orbit: 0.20, size: 0.016, speed: 2.4, color: 0xa1a1aa, roughness: 0.8 },
          { name: "venus", orbit: 0.29, size: 0.024, speed: 1.8, color: 0xfef08a, roughness: 0.35 },
          { name: "earth", orbit: 0.40, size: 0.027, speed: 1.3, map: realEarthMap, roughness: 0.25, hasMoon: true },
          { name: "mars", orbit: 0.51, size: 0.020, speed: 1.05, color: 0xef4444, roughness: 0.65 },
          { name: "jupiter", orbit: 0.65, size: 0.052, speed: 0.7, map: jupiterTex, roughness: 0.35 },
          { name: "saturn", orbit: 0.79, size: 0.044, speed: 0.5, color: 0xfde68a, roughness: 0.4, hasRings: true },
          { name: "uranus", orbit: 0.91, size: 0.032, speed: 0.35, color: 0x67e8f9, roughness: 0.3 },
          { name: "neptune", orbit: 1.02, size: 0.030, speed: 0.26, color: 0x3b82f6, roughness: 0.3 },
        ];

        const planetPivots: THREE.Group[] = [];
        const planetBodies: THREE.Mesh[] = [];
        let moonPivot: THREE.Group | undefined;

        planetsConfig.forEach((pData) => {
          // Subtle Semi-Transparent Planetary Orbit Track Line
          const orbitCurve = new THREE.EllipseCurve(0, 0, pData.orbit, pData.orbit, 0, 2 * Math.PI, false, 0);
          const orbitPoints = orbitCurve.getPoints(64);
          const orbitGeo = new THREE.BufferGeometry().setFromPoints(orbitPoints);
          const orbitLine = new THREE.Line(
            orbitGeo,
            new THREE.LineBasicMaterial({ color: 0x94a3b8, transparent: true, opacity: 0.2 })
          );
          orbitLine.rotation.x = -Math.PI / 2;
          solarGroup.add(orbitLine);

          // Orbit Revolution Pivot
          const pivot = new THREE.Group();
          solarGroup.add(pivot);
          planetPivots.push(pivot);

          // Planet Sphere
          const pGeo = new THREE.SphereGeometry(pData.size, 24, 24);
          let pMat: THREE.Material;
          if (pData.map) {
            pMat = new THREE.MeshStandardMaterial({
              map: pData.map,
              roughness: pData.roughness ?? 0.4,
              metalness: 0.05,
            });
          } else {
            pMat = new THREE.MeshStandardMaterial({
              color: pData.color,
              roughness: pData.roughness ?? 0.5,
              metalness: 0.1,
            });
          }
          const pMesh = new THREE.Mesh(pGeo, pMat);
          pMesh.position.set(pData.orbit, 0, 0);
          pivot.add(pMesh);
          planetBodies.push(pMesh);

          // Saturn's Iconic Rings
          if (pData.hasRings) {
            const innerR = pData.size * 1.35;
            const outerR = pData.size * 2.35;
            const ringGeo = new THREE.RingGeometry(innerR, outerR, 64);
            const pos = ringGeo.attributes.position;
            const uvs = [];
            for (let i = 0; i < pos.count; i++) {
              const x = pos.getX(i);
              const y = pos.getY(i);
              const dist = Math.sqrt(x * x + y * y);
              const u = (dist - innerR) / (outerR - innerR);
              uvs.push(u, 0.5);
            }
            ringGeo.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
            const ringMat = new THREE.MeshBasicMaterial({
              map: saturnRingTex,
              side: THREE.DoubleSide,
              transparent: true,
              opacity: 0.85,
            });
            const saturnRingMesh = new THREE.Mesh(ringGeo, ringMat);
            saturnRingMesh.rotation.x = Math.PI / 2.35;
            pMesh.add(saturnRingMesh);
          }

          // Earth's Orbiting Moon
          if (pData.hasMoon) {
            moonPivot = new THREE.Group();
            pMesh.add(moonPivot);
            const moonMesh = new THREE.Mesh(
              new THREE.SphereGeometry(0.007, 12, 12),
              new THREE.MeshStandardMaterial({ color: 0xd1d5db, roughness: 0.9 })
            );
            moonMesh.position.set(0.048, 0, 0);
            moonPivot.add(moonMesh);
          }
        });

        roomGroup.add(solarGroup);
        animPropObj = { sunMesh, planetPivots, planetBodies, moonPivot, planetsConfig };
      } else if (gate.prop === "env") {
        // Environment Lab: Authentic NASA Blue Marble Satellite Earth Globe
        // Green border, atmospheric rim, background drawings, and pedestals completely removed
        const earthGroup = new THREE.Group();
        earthGroup.position.set(0, 1.45, -1.2);
        // Realistic 23.44° Earth Axial Tilt
        earthGroup.rotation.z = 0.409;
        earthGroup.rotation.x = 0.08;

        // 1. Authentic NASA Satellite Surface Mesh with Normal & Specular Topography
        const earthGeo = new THREE.SphereGeometry(0.74, 64, 64);
        const earthMat = new THREE.MeshPhongMaterial({
          map: realEarthMap,
          normalMap: realEarthNormal,
          normalScale: new THREE.Vector2(0.85, 0.85),
          specularMap: realEarthSpecular,
          specular: new THREE.Color(0x334455),
          shininess: 22,
        });
        const earthMesh = new THREE.Mesh(earthGeo, earthMat);
        earthGroup.add(earthMesh);

        // 2. Authentic NASA Satellite Atmospheric Clouds Layer Sphere
        const cloudsGeo = new THREE.SphereGeometry(0.752, 64, 64);
        const cloudsMat = new THREE.MeshLambertMaterial({
          map: realEarthClouds,
          transparent: true,
          opacity: 0.9,
          blending: THREE.AdditiveBlending,
        });
        const cloudsMesh = new THREE.Mesh(cloudsGeo, cloudsMat);
        earthGroup.add(cloudsMesh);

        roomGroup.add(earthGroup);
        animPropObj = { earthMesh, cloudsMesh };
      } else if (gate.prop === "math" || gate.prop === "nat") {
        // Math Lab: Single Majestic Realistic 3D Golden Platonic Dodecahedron
        // All pedestals, rings, and nested multi-shapes removed per user request
        const mathGroup = new THREE.Group();
        mathGroup.position.set(0, 1.45, -1.2);

        // 1. Single Solid Polished 24K Gold Dodecahedron
        const dodecaGeo = new THREE.DodecahedronGeometry(0.72, 0);
        const dodecaMat = new THREE.MeshPhysicalMaterial({
          color: 0xfbbf24,
          emissive: 0xd97706,
          emissiveIntensity: 0.25,
          roughness: 0.16,
          metalness: 0.94,
          clearcoat: 0.85,
          clearcoatRoughness: 0.12,
          reflectivity: 0.92,
          flatShading: true,
        });
        const mathPoly = new THREE.Mesh(dodecaGeo, dodecaMat);
        mathGroup.add(mathPoly);

        // 2. Crisp Polished Metallic Edge Chamfers
        const mathEdges = new THREE.LineSegments(
          new THREE.EdgesGeometry(dodecaGeo),
          new THREE.LineBasicMaterial({ color: 0xffedd5, linewidth: 2 })
        );
        mathPoly.add(mathEdges);

        // 3. Spherical Golden Vertex Nodes
        const posAttr = dodecaGeo.attributes.position;
        const vertexMap = new Set<string>();
        const nodeMat = new THREE.MeshStandardMaterial({
          color: 0xffedd5,
          emissive: 0xf59e0b,
          emissiveIntensity: 0.4,
          metalness: 0.95,
          roughness: 0.1,
        });

        for (let vi = 0; vi < posAttr.count; vi++) {
          const vx = Number(posAttr.getX(vi).toFixed(4));
          const vy = Number(posAttr.getY(vi).toFixed(4));
          const vz = Number(posAttr.getZ(vi).toFixed(4));
          const key = `${vx}_${vy}_${vz}`;
          if (!vertexMap.has(key)) {
            vertexMap.add(key);
            const nodeMesh = new THREE.Mesh(new THREE.SphereGeometry(0.04, 14, 14), nodeMat);
            nodeMesh.position.set(vx, vy, vz);
            mathPoly.add(nodeMesh);
          }
        }

        roomGroup.add(mathGroup);
        animPropObj = { mathPoly };
      }

      gGroup.add(roomGroup);
      scene.add(gGroup);

      portalMeshes.push({
        category: gate.id,
        group: gGroup,
        doorLeafL: doorLeafL,
        doorLeafR: doorLeafR,
        animProps: animPropObj,
      });
    });

    // --- 9. High-Precision Raycasting Interaction & Smooth Camera Parallax ---
    const raycaster = new THREE.Raycaster();
    const mouse = new THREE.Vector2(0, 0);
    let isTransitioning = false;

    // Helper to extract normalized device coordinates (-1 to 1) from mouse or touch event
    const getNormalizedPointer = (e: MouseEvent | TouchEvent): THREE.Vector2 => {
      const rect = container.getBoundingClientRect();
      let clientX = 0;
      let clientY = 0;
      if ("touches" in e && e.touches.length > 0) {
        clientX = e.touches[0].clientX;
        clientY = e.touches[0].clientY;
      } else if ("changedTouches" in e && (e as TouchEvent).changedTouches.length > 0) {
        clientX = (e as TouchEvent).changedTouches[0].clientX;
        clientY = (e as TouchEvent).changedTouches[0].clientY;
      } else if ("clientX" in e) {
        clientX = (e as MouseEvent).clientX;
        clientY = (e as MouseEvent).clientY;
      }
      return new THREE.Vector2(
        ((clientX - rect.left) / rect.width) * 2 - 1,
        -((clientY - rect.top) / rect.height) * 2 + 1
      );
    };

    // Helper to find targeted LabCategory from raycast hits
    const getIntersectedCategory = (coords: THREE.Vector2): LabCategory | null => {
      raycaster.setFromCamera(coords, camera);
      const intersects = raycaster.intersectObjects(raycastTargets, true);
      if (intersects.length > 0) {
        for (const hit of intersects) {
          let curr: any = hit.object;
          while (curr) {
            if (curr.labCategory) {
              return curr.labCategory as LabCategory;
            }
            curr = curr.parent;
          }
        }
      }
      return null;
    };

    const onPointerMove = (e: MouseEvent | TouchEvent) => {
      if (isTransitioning) return;
      const coords = getNormalizedPointer(e);
      mouse.x = coords.x;
      mouse.y = coords.y;

      const cat = getIntersectedCategory(coords);
      if (cat) {
        if (cat !== hoveredLabIdRef.current) {
          hoveredLabIdRef.current = cat;
          setHoveredLabId(cat);
          const labInfo = LABORATORIES.find((l) => l.id === cat) || null;
          onHoverLab?.(labInfo);
          sounds.playPop();
        }
        container.style.cursor = "pointer";
      } else {
        if (hoveredLabIdRef.current !== null) {
          hoveredLabIdRef.current = null;
          setHoveredLabId(null);
          onHoverLab?.(null);
        }
        container.style.cursor = "default";
      }
    };

    let activeEntryTimeline: gsap.core.Timeline | null = null;

    const triggerLabEntry = (category: LabCategory) => {
      if (isTransitioning) return;
      isTransitioning = true;
      sounds.playDoorSlide();

      const targetPortal = portalMeshes.find((p) => p.category === category);
      if (!targetPortal) {
        onSelectLab(category);
        return;
      }

      // Exact 3D waypoints along the entrance corridor in world coordinates:
      // Point 1: Approach point in front of the door (eye level, 2.3m outside)
      const approachPoint = targetPortal.group.localToWorld(new THREE.Vector3(0, 1.82, 2.3));
      // Point 2: Deep interior point inside the laboratory room (walking through into the room)
      const interiorPoint = targetPortal.group.localToWorld(new THREE.Vector3(0, 1.80, -1.4));
      // Deep room target for lookAt
      const lookAtDeep = targetPortal.group.localToWorld(new THREE.Vector3(0, 1.75, -4.5));

      // Reset door positions to closed state before opening
      targetPortal.doorLeafL.position.x = 0;
      targetPortal.doorLeafR.position.x = 0;
      setIsEnteringRoom(false);

      // Track camera gaze smoothly
      const currentLookAt = defaultCamTarget.clone();
      const camTracker = {
        lookX: currentLookAt.x,
        lookY: currentLookAt.y,
        lookZ: currentLookAt.z,
      };

      // Realistic Majestic Slow Entry Sequence:
      // 1. Approach: Camera glides slowly & steadily up to the doorway
      // 2. Door Open: Automatic sliding glass doors part open smoothly and wide into wall pockets
      // 3. Walk-in: Camera glides forward right between the open glass door leaves, crosses threshold, and lands into the room!
      const tl = gsap.timeline({
        onComplete: () => {
          onSelectLab(category);
        },
      });
      activeEntryTimeline = tl;

      // 1. Camera smoothly turns to align gaze directly into the laboratory
      tl.to(
        camTracker,
        {
          lookX: lookAtDeep.x,
          lookY: lookAtDeep.y,
          lookZ: lookAtDeep.z,
          duration: 1.6,
          ease: "power2.inOut",
        },
        0
      );

      // 2. Camera glides from atrium up to the door approach point (right in front of the glass doors)
      tl.to(
        camera.position,
        {
          x: approachPoint.x,
          y: approachPoint.y,
          z: approachPoint.z,
          duration: 1.8,
          ease: "power2.inOut",
          onUpdate: () => {
            camera.lookAt(camTracker.lookX, camTracker.lookY, camTracker.lookZ);
            updateLabelPositions();
          },
        },
        0
      );

      // 3. Automated Glass Doors slide open smoothly wide into wall pockets
      tl.to(
        targetPortal.doorLeafL.position,
        {
          x: -1.48,
          duration: 1.5,
          ease: "power2.inOut",
        },
        1.3
      );

      tl.to(
        targetPortal.doorLeafR.position,
        {
          x: 1.48,
          duration: 1.5,
          ease: "power2.inOut",
        },
        1.3
      );

      // 4. Getting into the lab: slow, natural walking pace right between open glass doors, across threshold into lab
      tl.to(
        camera.position,
        {
          x: interiorPoint.x,
          y: interiorPoint.y,
          z: interiorPoint.z,
          duration: 1.9,
          ease: "power2.inOut",
          onUpdate: () => {
            camera.lookAt(lookAtDeep.x, lookAtDeep.y, lookAtDeep.z);
            updateLabelPositions();
          },
        },
        2.2
      );

      // 5. Landing into the lab
      tl.call(
        () => {
          setIsEnteringRoom(true);
        },
        [],
        3.9
      );
    };

    triggerLabEntryRef.current = triggerLabEntry;

    // Reverse Return-from-Lab Sequence (Backing out of room, doors glide closed, return to atrium)
    if (returnFromLab) {
      const exitPortal = portalMeshes.find((p) => p.category === returnFromLab);
      if (exitPortal) {
        isTransitioning = true;
        const interiorPoint = exitPortal.group.localToWorld(new THREE.Vector3(0, 1.80, -1.4));
        const approachPoint = exitPortal.group.localToWorld(new THREE.Vector3(0, 1.82, 2.3));
        const lookAtDeep = exitPortal.group.localToWorld(new THREE.Vector3(0, 1.75, -4.5));

        camera.position.set(interiorPoint.x, interiorPoint.y, interiorPoint.z);
        camera.lookAt(lookAtDeep.x, lookAtDeep.y, lookAtDeep.z);

        // Doors start open
        exitPortal.doorLeafL.position.x = -1.48;
        exitPortal.doorLeafR.position.x = 1.48;

        const returnCamTracker = {
          lookX: lookAtDeep.x,
          lookY: lookAtDeep.y,
          lookZ: lookAtDeep.z,
        };

        const exitTl = gsap.timeline({
          onComplete: () => {
            isTransitioning = false;
            exitPortal.doorLeafL.position.x = 0;
            exitPortal.doorLeafR.position.x = 0;
            camera.position.copy(defaultCamPos);
            camera.lookAt(defaultCamTarget);
            if (onReturnComplete) onReturnComplete();
          },
        });
        activeEntryTimeline = exitTl;

        // Phase 1: Camera backs straight out of the room past the doorway
        exitTl.to(
          camera.position,
          {
            x: approachPoint.x,
            y: approachPoint.y,
            z: approachPoint.z,
            duration: 1.0,
            ease: "power2.out",
            onUpdate: () => {
              camera.lookAt(returnCamTracker.lookX, returnCamTracker.lookY, returnCamTracker.lookZ);
              updateLabelPositions();
            },
          },
          0
        );

        // Phase 2: As camera clears the door, doors glide closed smoothly without sticking
        exitTl.to(
          exitPortal.doorLeafL.position,
          {
            x: 0,
            duration: 0.85,
            ease: "power2.inOut",
          },
          0.3
        );

        exitTl.to(
          exitPortal.doorLeafR.position,
          {
            x: 0,
            duration: 0.85,
            ease: "power2.inOut",
          },
          0.3
        );

        // Phase 3: Seamless pan & return to atrium wide view (strictly non-conflicting after Phase 1)
        exitTl.to(
          returnCamTracker,
          {
            lookX: defaultCamTarget.x,
            lookY: defaultCamTarget.y,
            lookZ: defaultCamTarget.z,
            duration: 1.0,
            ease: "power2.inOut",
          },
          1.0
        );

        exitTl.to(
          camera.position,
          {
            x: defaultCamPos.x,
            y: defaultCamPos.y,
            z: defaultCamPos.z,
            duration: 1.0,
            ease: "power2.inOut",
            onUpdate: () => {
              camera.lookAt(returnCamTracker.lookX, returnCamTracker.lookY, returnCamTracker.lookZ);
              updateLabelPositions();
            },
          },
          1.0
        );
      }
    }

    const onPointerAction = (e: MouseEvent | TouchEvent) => {
      if (isTransitioning) return;
      const coords = getNormalizedPointer(e);
      const cat = getIntersectedCategory(coords);
      if (cat) {
        triggerLabEntry(cat);
      }
    };

    container.addEventListener("mousemove", onPointerMove);
    container.addEventListener("click", onPointerAction);
    container.addEventListener("touchstart", onPointerMove, { passive: true });
    container.addEventListener("touchmove", onPointerMove, { passive: true });
    container.addEventListener("touchend", onPointerAction);

    // Calculate 3D projected screen coordinates for lab names fitted on the lab top side
    const updateLabelPositions = () => {
      if (!container) return;
      const rect = container.getBoundingClientRect();
      const width = rect.width;
      const height = rect.height;
      if (width === 0 || height === 0) return;

      camera.updateMatrixWorld();
      const newPositions: Record<string, { x: number; y: number }> = {};

      portalMeshes.forEach((p) => {
        // Projected inside the arched transom lunette directly above the doors (matching user's circled area)
        const worldPos = new THREE.Vector3(0, 4.02, 0.06);
        p.group.localToWorld(worldPos);
        worldPos.project(camera);

        if (worldPos.z > 1) return;

        const x = ((worldPos.x + 1) * 0.5) * width;
        const y = ((-worldPos.y + 1) * 0.5) * height;

        newPositions[p.category] = { x, y };
      });

      setLabPositions(newPositions);
    };

    // Staggered layout updates to ensure container dimensions are settled
    const timer1 = setTimeout(updateLabelPositions, 50);
    const timer2 = setTimeout(updateLabelPositions, 200);

    // Window & Container Resize Handlers
    // Responsive Camera Framing (Adapts smoothly across Mobile, Tablet, Laptop, and Desktop)
    const updateCameraForViewport = () => {
      if (!container) return;
      const width = container.clientWidth;
      const height = container.clientHeight;
      if (width === 0 || height === 0) return;
      const aspect = width / height;

      camera.aspect = aspect;

      // Fully responsive camera framing for all devices:
      // Mobile Portrait (< 0.75): pulls back to fit all 6 gateways in view without clipping
      // Tablet / Medium (0.75 - 1.35): balanced mid-distance framing
      // Desktop / Landscape (>= 1.35): standard cinematic perspective
      if (aspect < 0.6) {
        defaultCamPos.set(0, 4.8, 27.0);
        defaultCamTarget.set(0, 2.9, -1.0);
      } else if (aspect < 0.85) {
        defaultCamPos.set(0, 4.4, 23.5);
        defaultCamTarget.set(0, 2.95, -1.0);
      } else if (aspect < 1.15) {
        defaultCamPos.set(0, 4.1, 19.5);
        defaultCamTarget.set(0, 3.0, -1.0);
      } else if (aspect < 1.35) {
        defaultCamPos.set(0, 3.9, 17.0);
        defaultCamTarget.set(0, 3.05, -1.0);
      } else {
        defaultCamPos.set(0, 3.8, 15.0);
        defaultCamTarget.set(0, 3.1, -1.0);
      }

      if (!isTransitioning) {
        camera.position.copy(defaultCamPos);
        camera.lookAt(defaultCamTarget);
      }

      camera.updateProjectionMatrix();
      renderer.setSize(width, height);
      updateLabelPositions();
    };

    // Initial responsive setup
    updateCameraForViewport();

    // Window & Container Resize Handlers
    const handleResize = () => {
      updateCameraForViewport();
    };
    window.addEventListener("resize", handleResize);

    const resizeObserver = new ResizeObserver(() => {
      handleResize();
    });
    resizeObserver.observe(container);

    // --- 10. High-Fidelity 60 FPS Animation Loop ---
    let frameId: number;
    const startTime = performance.now();

    const animate = () => {
      frameId = requestAnimationFrame(animate);
      const elapsedTime = (performance.now() - startTime) * 0.001;

      // Keep dashboard constant & steady on desktop; on mobile dynamically compute distance from aspect ratio so BOTH complete lab doors fit 100% in frame
      if (!isTransitioning) {
        const isMobileView = container.clientWidth < 768;
        if (isMobileView) {
          const slide = mobileSlideIdxRef.current;
          const aspect = Math.max(0.38, container.clientWidth / Math.max(1, container.clientHeight));
          const tanHalfV = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
          let desiredPos: THREE.Vector3;
          let desiredLook: THREE.Vector3;

          if (slide === 0) {
            // Left pair: Chemistry + Physics (full span ~ 10.6 units -> halfSpan 5.7)
            const d = Math.max(11.5, 5.7 / (tanHalfV * aspect));
            const ang = 0.48;
            desiredLook = new THREE.Vector3(-9.65, 2.75, -2.8);
            desiredPos = new THREE.Vector3(-9.65 + Math.sin(ang) * d, 3.6, -2.8 + Math.cos(ang) * d);
          } else if (slide === 2) {
            // Right pair: Math + Environment (full span ~ 10.6 units -> halfSpan 5.7)
            const d = Math.max(11.5, 5.7 / (tanHalfV * aspect));
            const ang = -0.48;
            desiredLook = new THREE.Vector3(9.65, 2.75, -2.8);
            desiredPos = new THREE.Vector3(9.65 + Math.sin(ang) * d, 3.6, -2.8 + Math.cos(ang) * d);
          } else {
            // Center (Default): BOTH complete Biology & Space doors + Central Orbits Atom (outer edges at ±5.4 -> halfSpan 6.2)
            const dFromDoors = Math.max(11.5, 6.2 / (tanHalfV * aspect));
            desiredLook = new THREE.Vector3(0, 2.75, -4.5);
            desiredPos = new THREE.Vector3(0, 3.6, -5.2 + dFromDoors);
          }

          const moved =
            camera.position.distanceTo(desiredPos) > 0.015 ||
            currentCamTarget.distanceTo(desiredLook) > 0.015;
          camera.position.lerp(desiredPos, 0.11);
          currentCamTarget.lerp(desiredLook, 0.11);
          camera.lookAt(currentCamTarget);
          if (moved) {
            updateLabelPositions();
          }
        } else {
          camera.position.copy(defaultCamPos);
          currentCamTarget.copy(defaultCamTarget);
          camera.lookAt(defaultCamTarget);
        }
      }

      // 2. Central Holographic Atom Dynamics
      atomGroup.rotation.y = elapsedTime * 0.35;
      nucleusHalo.rotation.x = elapsedTime * 0.5;
      nucleusHalo.rotation.y = -elapsedTime * 0.7;
      const nScale = 1.0 + Math.sin(elapsedTime * 3) * 0.05;
      nucleusCore.scale.set(nScale, nScale, nScale);

      const orbitR = 1.65;
      const spd1 = elapsedTime * 2.2;
      electron1.position.set(Math.cos(spd1) * orbitR, Math.sin(spd1) * orbitR, 0);

      const spd2 = elapsedTime * 2.6 + 1.2;
      electron2.position.set(Math.cos(spd2) * orbitR, Math.sin(spd2) * orbitR, 0);

      const spd3 = elapsedTime * 1.9 + 2.5;
      electron3.position.set(Math.cos(spd3) * orbitR, Math.sin(spd3) * orbitR, 0);

      // 3. Gateway Hover Reactions & Realistic Diorama Animations
      portalMeshes.forEach((p: any) => {
        const isHover = p.category === hoveredLabIdRef.current;
        const targetScale = isHover ? 1.03 : 1.0;
        p.group.scale.lerp(new THREE.Vector3(targetScale, targetScale, targetScale), 0.1);

        // Animate diorama objects inside each doorway
        if (p.animProps) {
          if (p.animProps.hexRing) {
            p.animProps.hexRing.rotation.y = elapsedTime * 1.2;
            p.animProps.hexRing.rotation.z = Math.sin(elapsedTime) * 0.2;
          }
          // Chemistry Lab: Realistic Beaker Magnetic Stirrer, Boiling Bubbles & Steam Wisps
          if (p.animProps.stirBar) {
            p.animProps.stirBar.rotation.y = elapsedTime * 14;
          }
          if (p.animProps.liquidSurf) {
            p.animProps.liquidSurf.position.y = 1.465 + Math.sin(elapsedTime * 4.5) * 0.008;
          }
          if (p.animProps.bubbles) {
            p.animProps.bubbles.forEach((b: any, bi: number) => {
              const progress = (elapsedTime * b.speed + b.offset) % 1;
              b.mesh.position.y = 0.98 + progress * 0.485;
              b.mesh.position.x = b.baseX + Math.sin(elapsedTime * 6 + bi) * 0.025;
              b.mesh.position.z = -1.2 + b.baseZ + Math.cos(elapsedTime * 6 + bi) * 0.025;
              const scale = progress > 0.92 ? (1 - progress) * 12.5 : Math.min(1, progress * 4);
              b.mesh.scale.set(scale, scale, scale);
            });
          }
          if (p.animProps.steamWisps) {
            p.animProps.steamWisps.forEach((s: any, si: number) => {
              const progress = (elapsedTime * 0.55 + si * 0.25) % 1;
              s.position.y = 1.72 + progress * 0.48;
              s.position.x = Math.sin(elapsedTime * 1.8 + si) * 0.07;
              s.position.z = -1.2 + Math.cos(elapsedTime * 1.8 + si) * 0.07;
              const sScale = 0.6 + progress * 1.4;
              s.scale.set(sScale, sScale * 0.8, sScale);
            });
          }
          if (p.animProps.ballL && p.animProps.ballR) {
            p.animProps.ballL.position.x = -0.55 + Math.min(0, Math.sin(elapsedTime * 3.5)) * 0.22;
            p.animProps.ballR.position.x = 0.55 + Math.max(0, Math.sin(elapsedTime * 3.5)) * 0.22;
          }
          if (p.animProps.dnaGroup) {
            p.animProps.dnaGroup.rotation.y = elapsedTime * 1.5;
          }
          // Space Lab: Realistic 3D Solar System Orrery Animation
          if (p.animProps.planetPivots && p.animProps.planetsConfig) {
            if (p.animProps.sunMesh) {
              p.animProps.sunMesh.rotation.y = elapsedTime * 0.15;
            }
            p.animProps.planetPivots.forEach((pivot: THREE.Group, idx: number) => {
              const spd = p.animProps.planetsConfig[idx]?.speed || 1.0;
              pivot.rotation.y = elapsedTime * spd;
            });
            if (p.animProps.planetBodies) {
              p.animProps.planetBodies.forEach((body: THREE.Mesh) => {
                body.rotation.y = elapsedTime * 2.2;
              });
            }
            if (p.animProps.moonPivot) {
              p.animProps.moonPivot.rotation.y = elapsedTime * 4.5;
            }
          }
          // Environment Lab: Realistic 3D Rotating Planet Earth & Swirling Atmospheric Clouds
          if (p.animProps.earthMesh) {
            p.animProps.earthMesh.rotation.y = elapsedTime * 0.22;
          }
          if (p.animProps.cloudsMesh) {
            p.animProps.cloudsMesh.rotation.y = elapsedTime * 0.28;
          }
          // Math Lab: Single 3D Realistic Rotating Golden Polyhedron
          if (p.animProps.mathPoly) {
            p.animProps.mathPoly.rotation.x = elapsedTime * 0.45;
            p.animProps.mathPoly.rotation.y = elapsedTime * 0.65;
            p.animProps.mathPoly.rotation.z = Math.sin(elapsedTime * 0.5) * 0.12;
          }
        }
      });

      renderer.render(scene, camera);
    };

    animate();

    cleanupFn = () => {
      activeEntryTimeline?.kill();
      clearTimeout(timer1);
      clearTimeout(timer2);
      resizeObserver.disconnect();
      cancelAnimationFrame(frameId);
      gsap.killTweensOf(camera.position);
      window.removeEventListener("resize", handleResize);
      container.removeEventListener("mousemove", onPointerMove);
      container.removeEventListener("click", onPointerAction);
      container.removeEventListener("touchstart", onPointerMove);
      container.removeEventListener("touchmove", onPointerMove);
      container.removeEventListener("touchend", onPointerAction);

      renderer.dispose();
      if (renderer.domElement && container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
    };
    });

    return () => {
      cancelled = true;
      cancelAnimationFrame(initRaf);
      cleanupFn?.();
    };
  }, [onSelectLab, returnFromLab]);

  const mobileSlides = [
    { label: "Chemistry & Physics" },
    { label: "Biology & Space" },
    { label: "Math & Environment" },
  ];

  return (
    <div className="relative w-full h-full flex flex-col overflow-hidden select-none bg-[#F5F5F0]">
      {/* 3D Discovery Viewport (takes all remaining space between secondary header and bottom navigation) */}
      <div
        className="relative flex-1 min-h-0 w-full overflow-hidden flex items-center justify-center touch-pan-y"
        onTouchStart={(e) => {
          if (window.innerWidth >= 768 || e.touches.length !== 1) return;
          touchStartRef.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };
        }}
        onTouchEnd={(e) => {
          if (!touchStartRef.current || window.innerWidth >= 768) return;
          const dx = e.changedTouches[0].clientX - touchStartRef.current.x;
          const dy = e.changedTouches[0].clientY - touchStartRef.current.y;
          touchStartRef.current = null;
          if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy)) {
            if (dx < 0) handleMobileNext();
            else handleMobilePrev();
          }
        }}
      >
        {/* 1. Procedural 3D WebGL Canvas (No static background image!) */}
        <div ref={mountRef} className="w-full h-full" />

      {/* Mobile-Only 3D Lab Carousel Navigation Arrows & Active Lab Pill */}
      {!isEnteringRoom && (
        <>
          <button
            type="button"
            onClick={handleMobilePrev}
            aria-label="Previous Lab"
            className="md:hidden absolute left-2.5 top-1/2 -translate-y-1/2 z-30 w-11 h-11 rounded-full bg-white/90 hover:bg-white active:scale-95 text-slate-900 shadow-lg border border-slate-200/90 flex items-center justify-center backdrop-blur-sm transition"
          >
            <ChevronLeft className="w-6 h-6" />
          </button>

          <button
            type="button"
            onClick={handleMobileNext}
            aria-label="Next Lab"
            className="md:hidden absolute right-2.5 top-1/2 -translate-y-1/2 z-30 w-11 h-11 rounded-full bg-white/90 hover:bg-white active:scale-95 text-slate-900 shadow-lg border border-slate-200/90 flex items-center justify-center backdrop-blur-sm transition"
          >
            <ChevronRight className="w-6 h-6" />
          </button>

          <div className="md:hidden absolute bottom-3 left-1/2 -translate-x-1/2 z-30 flex items-center gap-2 bg-white/90 backdrop-blur-sm px-3.5 py-1.5 rounded-full shadow border border-slate-200/80">
            <span className="text-[11px] font-black text-slate-800 whitespace-nowrap">
              {mobileSlides[mobileSlideIdx].label}
            </span>
            <div className="flex items-center gap-1.5">
              {mobileSlides.map((s, i) => (
                <button
                  key={s.label}
                  type="button"
                  aria-label={s.label}
                  onClick={() => setMobileSlideIdx(i)}
                  className={`h-2 rounded-full transition-all ${
                    i === mobileSlideIdx ? "w-5 bg-slate-900" : "w-2 bg-slate-400/70"
                  }`}
                />
              ))}
            </div>
          </div>
        </>
      )}

      {/* 3D-Projected Lab Names Fitted Directly on the Lab Top Side (Pure Code Text - No Rectangles) */}
      <div className="absolute inset-0 pointer-events-none z-20 overflow-hidden">
        {GATE_CONFIGS.map((gate) => {
          const pos = labPositions[gate.id];
          if (!pos) return null;
          const labData = LABORATORIES.find((l) => l.id === gate.id);
          const displayName = labData?.name[lang] || gate.name;
          const words = displayName.trim().split(" ");
          const line1 = words.length > 1 ? words.slice(0, -1).join(" ") : words[0];
          const line2 = words.length > 1 ? words[words.length - 1] : "";
          const isHovered = hoveredLabId === gate.id;
          const hexColor = `#${gate.color.toString(16).padStart(6, "0")}`;
          const borderHex = `#${gate.borderColor.toString(16).padStart(6, "0")}`;

          return (
            <div
              key={gate.id}
              style={{
                left: `${pos.x}px`,
                top: `${pos.y}px`,
                transform: "translate(-50%, -50%)",
              }}
              className="absolute pointer-events-auto cursor-pointer select-none transition-transform duration-200"
              onClick={() => triggerLabEntryRef.current?.(gate.id)}
              onMouseEnter={() => {
                hoveredLabIdRef.current = gate.id;
                setHoveredLabId(gate.id);
                onHoverLab?.(labData || null);
              }}
              onMouseLeave={() => {
                hoveredLabIdRef.current = null;
                setHoveredLabId(null);
                onHoverLab?.(null);
              }}
            >
              <div
                className={`max-w-[85px] sm:max-w-[105px] md:max-w-[125px] flex flex-col items-center justify-center text-center transition-all duration-200 ${
                  isHovered ? "scale-105 -translate-y-0.5" : "scale-100"
                }`}
              >
                <span
                  className="text-[9px] sm:text-[10px] md:text-[11.5px] font-black tracking-normal uppercase whitespace-nowrap select-none leading-none"
                  style={{
                    color: "#ffffff",
                    textShadow: `
                      -1px -1px 0 ${borderHex},
                       1px -1px 0 ${borderHex},
                      -1px  1px 0 ${borderHex},
                       1px  1px 0 ${borderHex},
                       0 2px 4px rgba(0,0,0,0.95),
                       0 0 14px ${hexColor},
                       0 0 24px ${hexColor}
                    `,
                  }}
                >
                  {line1}
                </span>
                {line2 && (
                  <span
                    className="text-[7.5px] sm:text-[8.5px] md:text-[9.5px] font-black tracking-wider uppercase whitespace-nowrap select-none mt-0.5 opacity-90 leading-none"
                    style={{
                      color: "#ffffff",
                      textShadow: `
                        -1px -1px 0 ${borderHex},
                         1px -1px 0 ${borderHex},
                        -1px  1px 0 ${borderHex},
                         1px  1px 0 ${borderHex},
                        0 2px 4px rgba(0,0,0,0.95),
                        0 0 10px ${hexColor}
                      `,
                    }}
                  >
                    {line2}
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* 2. Top-Left Back to 3D Labs Home Button — aligned straight with Virtual Labs title */}
      {onBackToHome && (
        <button
          onClick={onBackToHome}
          className="absolute top-6 sm:top-7 left-3 sm:left-5 z-30 px-2.5 sm:px-3.5 py-1.5 sm:py-2 rounded-full bg-white/92 hover:bg-white backdrop-blur-md border border-slate-200 shadow-md text-[11px] sm:text-xs font-black text-slate-800 flex items-center gap-1.5 cursor-pointer transition-all hover:scale-105 active:scale-95 pointer-events-auto"
        >
          <ArrowLeft className="w-3.5 h-3.5 shrink-0" />
          <span className="hidden sm:inline">Back to 3D Labs Home</span>
          <span className="sm:hidden">Home</span>
        </button>
      )}

      {/* 3. Central Overhead Luminous Stadium Fixture */}
      <div className="absolute top-5 sm:top-6 left-1/2 -translate-x-1/2 z-20 pointer-events-none flex flex-col items-center max-w-[92vw]">
        {/* Curved Ceiling Title Fixture */}
        <div className="bg-gradient-to-r from-purple-600/90 via-indigo-600/95 to-blue-600/90 backdrop-blur-md px-4 sm:px-7 py-1.5 sm:py-2.5 rounded-full border border-white/40 shadow-lg flex flex-col items-center gap-0.5">
          <div className="flex items-center gap-1.5 sm:gap-2">
            <FlaskConical className="w-4 sm:w-5 h-4 sm:h-5 text-cyan-300 animate-pulse shrink-0" />
            <h1 className="text-sm sm:text-lg md:text-xl font-black text-white tracking-wide drop-shadow-md whitespace-nowrap">
              Virtual Labs
            </h1>
          </div>
          <div className="text-[8.5px] sm:text-[10.5px] font-bold text-cyan-100 tracking-wider text-center">
            Explore • Experiment • Learn • Discover
          </div>
        </div>
      </div>

      {/* 3. Top-Right Audio & Badge Controls */}
      <div className="absolute top-6 sm:top-7 right-3 sm:right-5 z-30 flex items-center gap-1.5 sm:gap-2 pointer-events-auto">
        {onToggleMute && (
          <button
            onClick={onToggleMute}
            className="p-2 sm:p-2.5 rounded-full bg-white/90 hover:bg-white backdrop-blur-md border border-slate-200 text-slate-700 shadow-md transition-all cursor-pointer flex items-center justify-center hover:scale-105 active:scale-95"
            title={isMuted ? "Unmute" : "Mute"}
          >
            {isMuted ? <VolumeX className="w-4 h-4 text-rose-500" /> : <Volume2 className="w-4 h-4 text-cyan-600" />}
          </button>
        )}

        {onOpenBadges && (
          <button
            onClick={onOpenBadges}
            className="p-2 sm:p-2.5 rounded-full bg-white/90 hover:bg-white backdrop-blur-md border border-slate-200 text-amber-500 shadow-md transition-all cursor-pointer flex items-center justify-center hover:scale-105 active:scale-95"
            title="View Badges"
          >
            <Trophy className="w-4 h-4 text-amber-500" />
          </button>
        )}
      </div>

      </div>
      {/* End 3D Discovery Viewport */}

      {/* 5. Dedicated Non-Overlapping Bottom Navigation Dock */}
      <div className="shrink-0 w-full px-2 sm:px-3 py-2 bg-[#F5F5F0] flex items-center justify-center z-20">
        <div className="flex flex-wrap sm:flex-nowrap items-center justify-center gap-1 sm:gap-4 px-2.5 sm:px-6 py-1.5 sm:py-2 rounded-2xl sm:rounded-full bg-slate-950/90 backdrop-blur-md border border-cyan-400/40 shadow-md text-white max-w-full pointer-events-auto">
        <button
          onClick={() => {
            sounds.playPop();
            setActiveModal("missions");
          }}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-full hover:bg-white/10 text-xs font-black transition-all cursor-pointer whitespace-nowrap text-cyan-300 hover:text-white"
        >
          <Target className="w-4 h-4 text-rose-400" />
          <span>My Missions</span>
        </button>

        <div className="w-px h-4 bg-slate-700 shrink-0" />

        <button
          onClick={() => {
            sounds.playPop();
            setActiveModal("achievements");
          }}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-full hover:bg-white/10 text-xs font-black transition-all cursor-pointer whitespace-nowrap text-amber-300 hover:text-white"
        >
          <Trophy className="w-4 h-4 text-amber-400" />
          <span>Achievements</span>
        </button>

        <div className="w-px h-4 bg-slate-700 shrink-0" />

        <button
          onClick={() => {
            sounds.playPop();
            setActiveModal("progress");
          }}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-full hover:bg-white/10 text-xs font-black transition-all cursor-pointer whitespace-nowrap text-emerald-300 hover:text-white"
        >
          <BarChart3 className="w-4 h-4 text-emerald-400" />
          <span>Progress</span>
        </button>

        <div className="w-px h-4 bg-slate-700 shrink-0" />

        <button
          onClick={() => {
            sounds.playPop();
            setActiveModal("certificates");
          }}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-full hover:bg-white/10 text-xs font-black transition-all cursor-pointer whitespace-nowrap text-purple-300 hover:text-white"
        >
          <Award className="w-4 h-4 text-purple-400" />
          <span>Certificates</span>
        </button>
        </div>
      </div>

      {/* --- Action Modals --- */}
      {activeModal === "missions" && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="relative w-full max-w-md bg-white rounded-3xl p-6 shadow-2xl border border-slate-200 flex flex-col gap-4 text-slate-900">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <Target className="w-5 h-5 text-rose-500" />
                <h3 className="text-base font-black">Daily Science Missions</h3>
              </div>
              <button onClick={() => setActiveModal(null)} className="p-1 rounded-full hover:bg-slate-100 text-slate-400">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="flex flex-col gap-2.5">
              {[
                { title: "Complete Electric Circuit", xp: "+150 XP", done: true },
                { title: "Mix 3 Primary Colors", xp: "+120 XP", done: true },
                { title: "Launch Rocket on the Moon", xp: "+200 XP", done: false },
                { title: "Inspect Heart Circulation", xp: "+180 XP", done: false },
              ].map((m, i) => (
                <div key={i} className={`p-3 rounded-2xl border flex items-center justify-between ${m.done ? "bg-emerald-50 border-emerald-200" : "bg-slate-50 border-slate-200"}`}>
                  <div className="flex items-center gap-2.5">
                    {m.done ? <CheckCircle2 className="w-4 h-4 text-emerald-600" /> : <div className="w-4 h-4 rounded-full border-2 border-slate-300" />}
                    <span className="text-xs font-bold">{m.title}</span>
                  </div>
                  <span className="text-xs font-black text-amber-600">{m.xp}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {activeModal === "achievements" && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="relative w-full max-w-lg bg-white rounded-3xl p-6 shadow-2xl border border-slate-200 flex flex-col gap-4 text-slate-900">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <Trophy className="w-5 h-5 text-amber-500" />
                <h3 className="text-base font-black">Science Explorer Badges</h3>
              </div>
              <button onClick={() => setActiveModal(null)} className="p-1 rounded-full hover:bg-slate-100 text-slate-400">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="grid grid-cols-2 gap-2.5 max-h-[60vh] overflow-y-auto">
              {[
                { title: "Little Chemist", icon: "🧪", unlocked: true },
                { title: "Circuit Master", icon: "⚡", unlocked: true },
                { title: "Space Discoverer", icon: "🚀", unlocked: true },
                { title: "Bio Detective", icon: "🧬", unlocked: false },
                { title: "Math Wizard", icon: "📐", unlocked: false },
                { title: "Eco Warrior", icon: "🌱", unlocked: false },
              ].map((b, i) => (
                <div key={i} className={`p-3 rounded-2xl border flex items-center gap-2.5 ${b.unlocked ? "bg-amber-50 border-amber-300" : "bg-slate-50 border-slate-200 opacity-50"}`}>
                  <span className="text-2xl">{b.icon}</span>
                  <div>
                    <div className="text-xs font-black">{b.title}</div>
                    <div className="text-[10px] text-slate-500">{b.unlocked ? "Unlocked" : "Locked"}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {activeModal === "progress" && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="relative w-full max-w-md bg-white rounded-3xl p-6 shadow-2xl border border-slate-200 flex flex-col gap-4 text-slate-900">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <BarChart3 className="w-5 h-5 text-emerald-500" />
                <h3 className="text-base font-black">Curriculum Learning Progress</h3>
              </div>
              <button onClick={() => setActiveModal(null)} className="p-1 rounded-full hover:bg-slate-100 text-slate-400">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="flex flex-col gap-3">
              {[
                { lab: "Chemistry Lab", percent: 80, color: "bg-purple-500" },
                { lab: "Physics Lab", percent: 65, color: "bg-blue-500" },
                { lab: "Biology Lab", percent: 70, color: "bg-emerald-500" },
                { lab: "Space Lab", percent: 90, color: "bg-indigo-500" },
                { lab: "Math Lab", percent: 50, color: "bg-amber-500" },
                { lab: "Environment Lab", percent: 40, color: "bg-teal-500" },
              ].map((p, i) => (
                <div key={i} className="flex flex-col gap-1">
                  <div className="flex justify-between text-xs font-bold">
                    <span>{p.lab}</span>
                    <span className="text-blue-600">{p.percent}%</span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden">
                    <div className={`h-full rounded-full ${p.color}`} style={{ width: `${p.percent}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {activeModal === "certificates" && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="relative w-full max-w-md bg-white rounded-3xl p-6 shadow-2xl border border-slate-200 flex flex-col gap-4 text-slate-900 text-center">
            <div className="flex justify-end">
              <button onClick={() => setActiveModal(null)} className="p-1 rounded-full hover:bg-slate-100 text-slate-400">
                <X className="w-5 h-5" />
              </button>
            </div>
            <Award className="w-12 h-12 text-purple-600 mx-auto" />
            <h3 className="text-lg font-black">Junior Scientist Certificate</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Awarded to Young Explorer for outstanding scientific curiosity and completing Level 4 Virtual Labs!
            </p>
            <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-xs font-bold text-amber-900">
              🏅 Certified Science Discoverer • KinderKidsSpace
            </div>
          </div>
        </div>
      )}

      {/* Immersive Walk-In Portal Entrance Veil */}
      <div
        className={`absolute inset-0 pointer-events-none transition-opacity duration-300 z-50 bg-[#F5F5F0] ${
          isEnteringRoom ? "opacity-100" : "opacity-0"
        }`}
      />
    </div>
  );
};
