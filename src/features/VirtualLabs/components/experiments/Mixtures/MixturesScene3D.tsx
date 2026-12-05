// MixturesScene3D.tsx
// High-Fidelity 3D Laboratory WebGL Environment for Experiment 03: "The Mystery of Mixtures"
// Features Borosilicate Beakers with Scale Decals, Tilting Pouring Flasks with Proper Sighting,
// Spatula with Cascading Sand/Stones, Dynamic Meniscus Vortex, Conical Pleated Filter Paper with Droplet
// Ripple Physics, Shaking Sieve with Jostling River Pebbles, and Glowing Hotplate with NaCl Salt Crystallization.

import React, { useEffect, useRef } from "react";
import * as THREE from "three";
import { MixtureActivityId } from "./MixturesDefinitions";

interface MixturesScene3DProps {
  activity: MixtureActivityId;
  hasWater: boolean;
  hasSand: boolean;
  hasStones: boolean;
  isStirring: boolean;
  hasFilterPaper: boolean;
  isPouringFiltration: boolean;
  filtrationProgress: number; // 0.0 to 1.0
  isSieveLoaded: boolean;
  isShakingSieve: boolean;
  sievingProgress: number; // 0.0 to 1.0
  hasSaltSolution: boolean;
  isEvaporating: boolean;
  evaporationProgress: number; // 0.0 to 1.0
}

export const MixturesScene3D: React.FC<MixturesScene3DProps> = ({
  activity,
  hasWater,
  hasSand,
  hasStones,
  isStirring,
  hasFilterPaper,
  isPouringFiltration,
  filtrationProgress,
  isSieveLoaded,
  isShakingSieve,
  sievingProgress,
  hasSaltSolution,
  isEvaporating,
  evaporationProgress,
}) => {
  const mountRef = useRef<HTMLDivElement>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const animFrameRef = useRef<number | null>(null);

  // Station Group References
  const mixStationRef = useRef<THREE.Group | null>(null);
  const filterStationRef = useRef<THREE.Group | null>(null);
  const sieveStationRef = useRef<THREE.Group | null>(null);
  const evapStationRef = useRef<THREE.Group | null>(null);

  // Mesh & Object References
  const stirRodRef = useRef<THREE.Mesh | null>(null);
  const mixWaterMeshRef = useRef<THREE.Mesh | null>(null);
  const mixMeniscusMeshRef = useRef<THREE.Mesh | null>(null);
  const mixSandMeshRef = useRef<THREE.Mesh | null>(null);
  const mixStonesGroupRef = useRef<THREE.Group | null>(null);
  const pourFlaskAct1Ref = useRef<THREE.Group | null>(null);
  const pourStreamAct1Ref = useRef<THREE.Mesh | null>(null);
  const splashRingAct1Ref = useRef<THREE.Mesh | null>(null);
  const scoopAct1Ref = useRef<THREE.Group | null>(null);
  const fallingSandAct1Ref = useRef<THREE.Points | null>(null);

  const filterPaperRef = useRef<THREE.Mesh | null>(null);
  const funnelSandRef = useRef<THREE.Mesh | null>(null);
  const filterDripMeshRef = useRef<THREE.Mesh | null>(null);
  const filteredLiquidMeshRef = useRef<THREE.Mesh | null>(null);
  const filterRippleMeshRef = useRef<THREE.Mesh | null>(null);
  const pourBeakerAct2Ref = useRef<THREE.Group | null>(null);
  const pourBeakerLiquidRef = useRef<THREE.Group | null>(null);
  const pourStreamAct2Ref = useRef<THREE.Mesh | null>(null);
  const splashRingAct2Ref = useRef<THREE.Mesh | null>(null);
  const filterPourAnimProgressRef = useRef<number>(0);

  const sieveMeshGroupRef = useRef<THREE.Group | null>(null);
  const sieveStonesRef = useRef<THREE.Group | null>(null);
  const sieveSandTopRef = useRef<THREE.Mesh | null>(null);
  const sieveSandBottomRef = useRef<THREE.Mesh | null>(null);
  const sieveFallingSandRef = useRef<THREE.Points | null>(null);
  const sievePourScoopRef = useRef<THREE.Group | null>(null);
  const sievePourBowlContentsRef = useRef<THREE.Group | null>(null);
  const sieveMotorLightRef = useRef<THREE.PointLight | null>(null);
  const sieveSpringsRef = useRef<THREE.Group | null>(null);
  const sieveScoopAnimProgressRef = useRef<number>(0);
  const sievePourStreamRef = useRef<THREE.Mesh | null>(null);

  const evapLiquidRef = useRef<THREE.Mesh | null>(null);
  const evapCrystalsGroupRef = useRef<THREE.Group | null>(null);
  const evapSteamRef = useRef<THREE.Points | null>(null);
  const hotplateRingLightRef = useRef<THREE.PointLight | null>(null);
  const hotplateCoilRef = useRef<THREE.Mesh | null>(null);
  const simmerBubblesRef = useRef<THREE.Points | null>(null);
  const evapPourBeakerRef = useRef<THREE.Group | null>(null);
  const evapPourStreamRef = useRef<THREE.Mesh | null>(null);
  const evapPourBeakerLiquidRef = useRef<THREE.Mesh | null>(null);
  const evapPourAnimProgressRef = useRef<number>(0);
  const evapDisplayMeshRef = useRef<THREE.Mesh | null>(null);
  const lastEvapBoilingRef = useRef<boolean | null>(null);

  const stateRefs = useRef({
    activity,
    hasWater,
    hasSand,
    hasStones,
    isStirring,
    hasFilterPaper,
    isPouringFiltration,
    filtrationProgress,
    isSieveLoaded,
    isShakingSieve,
    sievingProgress,
    hasSaltSolution,
    isEvaporating,
    evaporationProgress,
  });

  useEffect(() => {
    stateRefs.current = {
      activity,
      hasWater,
      hasSand,
      hasStones,
      isStirring,
      hasFilterPaper,
      isPouringFiltration,
      filtrationProgress,
      isSieveLoaded,
      isShakingSieve,
      sievingProgress,
      hasSaltSolution,
      isEvaporating,
      evaporationProgress,
    };
  }, [
    activity,
    hasWater,
    hasSand,
    hasStones,
    isStirring,
    hasFilterPaper,
    isPouringFiltration,
    filtrationProgress,
    isSieveLoaded,
    isShakingSieve,
    sievingProgress,
    hasSaltSolution,
    isEvaporating,
    evaporationProgress,
  ]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth || 800;
    const height = container.clientHeight || 500;

    // 1. Scene & Camera Setup (Clean studio laboratory view with perfect framing)
    const scene = new THREE.Scene();
    sceneRef.current = scene;

    const camera = new THREE.PerspectiveCamera(43, width / height, 0.1, 50);
    camera.position.set(0, 2.35, 7.6);
    camera.lookAt(0, 1.75, 0);
    cameraRef.current = camera;

    // 2. High-Performance WebGL Renderer
    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: "high-performance",
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.localClippingEnabled = true;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    container.appendChild(renderer.domElement);
    rendererRef.current = renderer;

    // 3. Studio Lighting (Crisp CRI 95+ studio lighting)
    const ambientLight = new THREE.AmbientLight(0xffffff, 1.5);
    scene.add(ambientLight);

    const keyLight = new THREE.DirectionalLight(0xffffff, 2.3);
    keyLight.position.set(3.5, 6.5, 4.5);
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0xf1f5f9, 1.3);
    fillLight.position.set(-3.5, 3.5, 3);
    scene.add(fillLight);

    const rimLight = new THREE.DirectionalLight(0x93c5fd, 1.4);
    rimLight.position.set(0, 4.0, -3.5);
    scene.add(rimLight);

    // ==========================================
    // 4. CLEAN OPEN STUDIO WORKSPACE (No bottom pedestal to cut or overlap UI)
    // ==========================================

    // Helper: Soft circular radial gradient texture for authentic steam
    const createVaporTexture = () => {
      const canvas = document.createElement("canvas");
      canvas.width = 64;
      canvas.height = 64;
      const ctx = canvas.getContext("2d");
      if (ctx) {
        const grad = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
        grad.addColorStop(0, "rgba(255, 255, 255, 0.85)");
        grad.addColorStop(0.35, "rgba(240, 248, 255, 0.45)");
        grad.addColorStop(0.7, "rgba(224, 242, 254, 0.15)");
        grad.addColorStop(1, "rgba(224, 242, 254, 0)");
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, 64, 64);
      }
      return new THREE.CanvasTexture(canvas);
    };

    // Helper: Circular grain texture for realistic falling sand
    const createSandGrainTexture = () => {
      const canvas = document.createElement("canvas");
      canvas.width = 32;
      canvas.height = 32;
      const ctx = canvas.getContext("2d");
      if (ctx) {
        const grad = ctx.createRadialGradient(16, 16, 0, 16, 16, 16);
        grad.addColorStop(0, "rgba(217, 119, 6, 1.0)");
        grad.addColorStop(0.65, "rgba(180, 83, 9, 0.9)");
        grad.addColorStop(1, "rgba(180, 83, 9, 0)");
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, 32, 32);
      }
      return new THREE.CanvasTexture(canvas);
    };

    // Helper: Crisp woven stainless wire cloth texture with square apertures (transparent holes)
    const createWireMeshTexture = () => {
      const canvas = document.createElement("canvas");
      canvas.width = 128;
      canvas.height = 128;
      const ctx = canvas.getContext("2d");
      if (ctx) {
        ctx.clearRect(0, 0, 128, 128);

        // Dark wire shadow
        ctx.strokeStyle = "rgba(51, 65, 85, 0.9)";
        ctx.lineWidth = 5;
        const step = 16;
        for (let i = 0; i <= 128; i += step) {
          ctx.beginPath();
          ctx.moveTo(i, 0);
          ctx.lineTo(i, 128);
          ctx.stroke();

          ctx.beginPath();
          ctx.moveTo(0, i);
          ctx.lineTo(128, i);
          ctx.stroke();
        }

        // Bright metallic wire highlight
        ctx.strokeStyle = "rgba(241, 245, 249, 0.95)";
        ctx.lineWidth = 2.5;
        for (let i = 0; i <= 128; i += step) {
          ctx.beginPath();
          ctx.moveTo(i - 1, 0);
          ctx.lineTo(i - 1, 128);
          ctx.stroke();

          ctx.beginPath();
          ctx.moveTo(0, i - 1);
          ctx.lineTo(128, i - 1);
          ctx.stroke();
        }
      }
      const tex = new THREE.CanvasTexture(canvas);
      tex.wrapS = THREE.RepeatWrapping;
      tex.wrapT = THREE.RepeatWrapping;
      tex.repeat.set(6, 6);
      return tex;
    };

    // Helper: Brass ASTM E-11 calibration nameplate badge texture
    const createSieveBadgeTexture = () => {
      const canvas = document.createElement("canvas");
      canvas.width = 256;
      canvas.height = 128;
      const ctx = canvas.getContext("2d");
      if (ctx) {
        // Brushed brass gradient background
        const grad = ctx.createLinearGradient(0, 0, 256, 128);
        grad.addColorStop(0, "#ca8a04");
        grad.addColorStop(0.3, "#fef08a");
        grad.addColorStop(0.7, "#eab308");
        grad.addColorStop(1, "#a16207");
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, 256, 128);

        // Dark recessed border
        ctx.strokeStyle = "#713f12";
        ctx.lineWidth = 6;
        ctx.strokeRect(4, 4, 248, 120);

        // Text markings
        ctx.fillStyle = "#1e293b";
        ctx.textAlign = "center";
        ctx.font = "bold 15px sans-serif";
        ctx.fillText("ASTM E-11 / ISO 3310-1", 128, 28);
        ctx.font = "900 22px sans-serif";
        ctx.fillStyle = "#0f172a";
        ctx.fillText("NO. 10 TEST SIEVE", 128, 58);
        ctx.font = "bold 18px sans-serif";
        ctx.fillStyle = "#451a03";
        ctx.fillText("APERTURE: 2.00 mm", 128, 88);
        ctx.font = "italic 11px sans-serif";
        ctx.fillStyle = "#713f12";
        ctx.fillText("PRECISION PARTICLE SEPARATION", 128, 112);
      }
      return new THREE.CanvasTexture(canvas);
    };

    // Helper: Digital Hotplate LCD display readout
    const createDigitalHotplateTexture = (isBoiling: boolean) => {
      const canvas = document.createElement("canvas");
      canvas.width = 256;
      canvas.height = 100;
      const ctx = canvas.getContext("2d");
      if (ctx) {
        ctx.fillStyle = "#020617";
        ctx.fillRect(0, 0, 256, 100);

        ctx.strokeStyle = "#1e293b";
        ctx.lineWidth = 4;
        ctx.strokeRect(4, 4, 248, 92);

        ctx.font = "bold 24px monospace";
        ctx.fillStyle = isBoiling ? "#f97316" : "#38bdf8";
        ctx.textAlign = "center";
        ctx.fillText(isBoiling ? "TEMP: 100°C" : "TEMP: 25°C", 128, 42);

        ctx.font = "bold 15px sans-serif";
        ctx.fillStyle = isBoiling ? "#ef4444" : "#64748b";
        ctx.fillText(isBoiling ? "🔥 BOILING • EVAPORATING" : "STANDBY • READY", 128, 76);
      }
      return new THREE.CanvasTexture(canvas);
    };

    // Common Borosilicate Glass Material
    const glassMat = new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      transmission: 0.9,
      opacity: 0.35,
      transparent: true,
      roughness: 0.04,
      metalness: 0.0,
      ior: 1.5,
      thickness: 0.2,
      specularIntensity: 1.0,
      clearcoat: 1.0,
      depthWrite: false,
      side: THREE.DoubleSide,
    });

    // Scale Markings Texture for Beakers
    const scaleCanvas = document.createElement("canvas");
    scaleCanvas.width = 1024;
    scaleCanvas.height = 1024;
    const sCtx = scaleCanvas.getContext("2d");
    if (sCtx) {
      sCtx.clearRect(0, 0, 1024, 1024);
      sCtx.fillStyle = "#000000";
      sCtx.strokeStyle = "#000000";

      const rulerX = 480;
      const topY = 240;
      const bottomY = 740;
      sCtx.lineWidth = 4.5;
      sCtx.beginPath();
      sCtx.moveTo(rulerX, topY);
      sCtx.lineTo(rulerX, bottomY);
      sCtx.stroke();

      const ticks = [
        { y: 240, val: "250", isTop: true, major: true },
        { y: 302, major: false },
        { y: 365, val: "200", major: true },
        { y: 428, major: false },
        { y: 490, val: "150", major: true },
        { y: 552, major: false },
        { y: 615, val: "100", major: true },
        { y: 678, major: false },
        { y: 740, val: "50", major: true },
      ];

      ticks.forEach((t) => {
        if (t.isTop) {
          sCtx.beginPath();
          sCtx.lineWidth = 4.5;
          sCtx.moveTo(rulerX - 35, t.y);
          sCtx.lineTo(rulerX + 160, t.y);
          sCtx.stroke();

          sCtx.font = "bold 50px Inter, -apple-system, sans-serif";
          sCtx.textAlign = "left";
          sCtx.textBaseline = "middle";
          sCtx.fillText("250", rulerX + 175, t.y);

          sCtx.font = "bold 18px Inter, -apple-system, sans-serif";
          sCtx.fillText("APPROX", rulerX + 175, t.y + 30);
        } else if (t.major) {
          sCtx.beginPath();
          sCtx.lineWidth = 4.5;
          sCtx.moveTo(rulerX, t.y);
          sCtx.lineTo(rulerX + 160, t.y);
          sCtx.stroke();

          sCtx.font = "bold 50px Inter, -apple-system, sans-serif";
          sCtx.textAlign = "left";
          sCtx.textBaseline = "middle";
          sCtx.fillText(t.val!, rulerX + 175, t.y);
        } else {
          sCtx.beginPath();
          sCtx.lineWidth = 3.5;
          sCtx.moveTo(rulerX, t.y);
          sCtx.lineTo(rulerX + 90, t.y);
          sCtx.stroke();
        }
      });

      sCtx.font = "bold 54px Inter, -apple-system, sans-serif";
      sCtx.textAlign = "center";
      sCtx.textBaseline = "middle";
      sCtx.fillText("250ml", 250, 520);
    }

    const markingsTexture = new THREE.CanvasTexture(scaleCanvas);
    markingsTexture.minFilter = THREE.LinearFilter;
    const markingsMat = new THREE.MeshBasicMaterial({
      map: markingsTexture,
      transparent: true,
      opacity: 1.0,
      side: THREE.DoubleSide,
      depthWrite: false,
    });

    // Helper: Create Borosilicate Beaker with Markings & Lip
    const createBeaker = (scale = 1.0) => {
      const g = new THREE.Group();

      const bodyGeo = new THREE.CylinderGeometry(1.05 * scale, 1.0 * scale, 2.0 * scale, 40, 1, true);
      const outer = new THREE.Mesh(bodyGeo, glassMat);
      outer.position.set(0, 1.0 * scale, 0);
      outer.renderOrder = 10;
      g.add(outer);

      const baseGeo = new THREE.CylinderGeometry(1.0 * scale, 1.0 * scale, 0.06 * scale, 40);
      const base = new THREE.Mesh(baseGeo, glassMat);
      base.position.set(0, 0.03 * scale, 0);
      g.add(base);

      const lipGeo = new THREE.TorusGeometry(1.05 * scale, 0.035 * scale, 16, 40);
      const lip = new THREE.Mesh(lipGeo, glassMat);
      lip.rotation.x = Math.PI / 2;
      lip.position.set(0, 2.0 * scale, 0);
      g.add(lip);

      const markGeo = new THREE.CylinderGeometry(1.055 * scale, 1.005 * scale, 2.0 * scale, 40, 1, true, -0.38 * Math.PI, 0.76 * Math.PI);
      const markMesh = new THREE.Mesh(markGeo, markingsMat);
      markMesh.position.set(0, 1.0 * scale, 0);
      markMesh.renderOrder = 20;
      g.add(markMesh);

      return g;
    };

    // Helper: Create Laboratory Spatula / Scoop
    const createScoop = () => {
      const g = new THREE.Group();

      const handleGeo = new THREE.CylinderGeometry(0.035, 0.035, 1.5, 16);
      const metalMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.9, roughness: 0.2 });
      const handle = new THREE.Mesh(handleGeo, metalMat);
      handle.rotation.z = Math.PI / 2;
      handle.position.set(0.75, 0, 0);
      g.add(handle);

      const basinGeo = new THREE.CylinderGeometry(0.22, 0.18, 0.45, 24, 1, false, 0, Math.PI);
      basinGeo.rotateZ(Math.PI / 2);
      const basin = new THREE.Mesh(basinGeo, metalMat);
      basin.position.set(-0.22, 0, 0);
      g.add(basin);

      return g;
    };

    // ==========================================
    // 5. ACTIVITY 01: MYSTERY MIXING STATION
    // ==========================================
    const mixStation = new THREE.Group();
    mixStation.position.set(0, 0, 0);
    scene.add(mixStation);
    mixStationRef.current = mixStation;

    // Mixing Beaker (Main Beaker at Center)
    const mixBeaker = createBeaker(1.1);
    mixStation.add(mixBeaker);

    // Liquid Water Column (inside beaker)
    const mixWaterGeo = new THREE.CylinderGeometry(1.04, 1.03, 1.15, 48);
    mixWaterGeo.translate(0, 0.575, 0);
    const mixWaterMat = new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.82,
      roughness: 0.04,
      metalness: 0.02,
    });
    const mixWaterMesh = new THREE.Mesh(mixWaterGeo, mixWaterMat);
    mixWaterMesh.position.set(0, 0.04, 0);
    mixWaterMesh.scale.set(1, 0.001, 1);
    mixStation.add(mixWaterMesh);
    mixWaterMeshRef.current = mixWaterMesh;

    // Glowing Meniscus Perimeter Lip (Elevated +0.005 above water surface to avoid Z-fighting spoke artifacts)
    const meniscusGeo = new THREE.TorusGeometry(1.035, 0.02, 16, 48);
    const meniscusMat = new THREE.MeshStandardMaterial({
      color: 0xbae6fd,
      transparent: true,
      opacity: 0.75,
      roughness: 0.05,
    });
    const meniscusMesh = new THREE.Mesh(meniscusGeo, meniscusMat);
    meniscusMesh.rotation.x = Math.PI / 2;
    meniscusMesh.position.set(0, 1.155, 0);
    mixWaterMesh.add(meniscusMesh);
    mixMeniscusMeshRef.current = meniscusMesh;

    // Natural Curved Sand Mound at Beaker Bottom (Low sediment bed)
    const mixSandGeo = new THREE.CylinderGeometry(1.02, 1.02, 0.11, 36);
    mixSandGeo.translate(0, 0.055, 0);
    const mixSandMat = new THREE.MeshStandardMaterial({
      color: 0xd97706, // Golden amber silica sand
      roughness: 0.95,
      metalness: 0.02,
    });
    const mixSandMesh = new THREE.Mesh(mixSandGeo, mixSandMat);
    mixSandMesh.position.set(0, 0.04, 0);
    mixSandMesh.scale.set(1, 0.001, 1);
    mixSandMesh.visible = false;
    mixStation.add(mixSandMesh);
    mixSandMeshRef.current = mixSandMesh;

    // River Pebbles Group (8 prominent natural cartoon stones)
    const stonesGroup = new THREE.Group();
    stonesGroup.position.set(0, 0.0, 0);
    stonesGroup.visible = false;
    mixStation.add(stonesGroup);
    mixStonesGroupRef.current = stonesGroup;

    // 8 Varied Natural Mineral Colors
    const pebbleColors = [
      0x475569, // Slate blue-gray
      0xb45309, // Terracotta sandstone
      0x64748b, // Polished granite
      0xd97706, // Amber quartzite
      0x1e293b, // Dark volcanic basalt
      0xe2e8f0, // White limestone
      0x4d7c0f, // Moss river pebble
      0x991b1b, // Jasper red
    ];

    const pebbleGeo = new THREE.DodecahedronGeometry(0.20, 1);
    const pebbleMeshes: THREE.Mesh[] = [];
    const pebbleBasePos: { x: number; y: number; z: number }[] = [];

    for (let i = 0; i < 8; i++) {
      const pMat = new THREE.MeshStandardMaterial({
        color: pebbleColors[i],
        roughness: 0.75,
        metalness: 0.1,
      });
      const stone = new THREE.Mesh(pebbleGeo, pMat);
      const angle = (i / 8) * Math.PI * 2 + (i % 3) * 0.4;
      const radius = 0.22 + (i % 4) * 0.12;
      const baseX = Math.cos(angle) * radius;
      const baseZ = Math.sin(angle) * radius;
      const baseY = 0.18 + (i % 3) * 0.025; // Sits proudly on top of sand bed!

      stone.position.set(baseX, baseY, baseZ);
      stone.rotation.set(Math.random() * 2, Math.random() * 2, Math.random() * 2);
      // Realistic flattened river pebble shape
      stone.scale.set(1.15 + (i % 3) * 0.15, 0.65 + (i % 2) * 0.1, 1.1 + ((i * 2) % 3) * 0.12);
      stonesGroup.add(stone);
      pebbleMeshes.push(stone);
      pebbleBasePos.push({ x: baseX, y: baseY, z: baseZ });
    }

    // Glass Stirring Rod (Smooth Cartoon Lab Glass)
    const rodGeo = new THREE.CylinderGeometry(0.04, 0.04, 2.5, 24);
    const rodMat = new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      transmission: 0.92,
      opacity: 0.65,
      transparent: true,
      roughness: 0.06,
      ior: 1.5,
      clearcoat: 1.0,
      clearcoatRoughness: 0.05,
    });
    const stirRod = new THREE.Mesh(rodGeo, rodMat);
    stirRod.position.set(0.22, 1.48, 0.06);
    stirRod.rotation.set(0.14, 0, 0.22);
    mixStation.add(stirRod);
    stirRodRef.current = stirRod;

    // 3D Cartoon Pouring Flask in Activity 1 (Located clearly in FRONT-RIGHT of beaker mouth)
    const pourFlaskAct1 = new THREE.Group();
    pourFlaskAct1.position.set(1.18, 2.38, 0.45);
    pourFlaskAct1.rotation.set(0.12, 0.08, -0.76); // Gracefully tilted towards main beaker mouth
    pourFlaskAct1.visible = false;
    mixStation.add(pourFlaskAct1);
    pourFlaskAct1Ref.current = pourFlaskAct1;

    // Stylized cartoon glass body
    const pfBodyGeo = new THREE.CylinderGeometry(0.52, 0.68, 1.35, 32);
    const pfGlassMat = new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      transmission: 0.9,
      transparent: true,
      opacity: 0.5,
      roughness: 0.05,
      metalness: 0.0,
      ior: 1.5,
      specularIntensity: 1.0,
      clearcoat: 1.0,
      clearcoatRoughness: 0.05,
      depthWrite: false,
    });
    const pfBody = new THREE.Mesh(pfBodyGeo, pfGlassMat);
    pfBody.position.set(0, 0.68, 0);
    pourFlaskAct1.add(pfBody);

    // Beaded Lip & Spout
    const pfLipGeo = new THREE.TorusGeometry(0.52, 0.03, 16, 32);
    pfLipGeo.rotateX(Math.PI / 2);
    const pfLip = new THREE.Mesh(pfLipGeo, pfGlassMat);
    pfLip.position.set(0, 1.35, 0);
    pourFlaskAct1.add(pfLip);

    const pfSpoutGeo = new THREE.ConeGeometry(0.18, 0.32, 16, 1, true, 0, Math.PI);
    pfSpoutGeo.rotateZ(Math.PI / 2);
    const pfSpout = new THREE.Mesh(pfSpoutGeo, pfGlassMat);
    pfSpout.position.set(-0.54, 1.32, 0);
    pourFlaskAct1.add(pfSpout);

    // Visible Water Inside Pouring Flask (Tilted towards spout)
    const pfWaterGeo = new THREE.CylinderGeometry(0.48, 0.62, 0.75, 24);
    const pfWaterMat = new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.85,
      roughness: 0.08,
    });
    const pfWater = new THREE.Mesh(pfWaterGeo, pfWaterMat);
    pfWater.position.set(-0.06, 0.45, 0);
    pfWater.rotation.z = 0.22;
    pourFlaskAct1.add(pfWater);

    // Dynamic 3D Curved Water Stream Arching from Spout directly into Main Beaker
    const streamCurve = new THREE.QuadraticBezierCurve3(
      new THREE.Vector3(0.78, 2.28, 0.42), // Spout tip in world coordinates
      new THREE.Vector3(0.48, 1.85, 0.26), // Fluid gravitational apex
      new THREE.Vector3(0.24, 1.15, 0.12)  // Contact with water surface inside beaker
    );
    const streamGeoAct1 = new THREE.TubeGeometry(streamCurve, 24, 0.042, 12, false);
    const streamMatAct1 = new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      roughness: 0.05,
      metalness: 0.05,
      transparent: true,
      opacity: 0.88,
      emissive: 0x0284c7,
      emissiveIntensity: 0.15,
    });
    const streamMeshAct1 = new THREE.Mesh(streamGeoAct1, streamMatAct1);
    streamMeshAct1.visible = false;
    mixStation.add(streamMeshAct1);
    pourStreamAct1Ref.current = streamMeshAct1;

    // Splash Ripple at Water Impact Point
    const splashRingGeo = new THREE.RingGeometry(0.04, 0.15, 24);
    splashRingGeo.rotateX(-Math.PI / 2);
    const splashRingMat = new THREE.MeshBasicMaterial({
      color: 0xbae6fd,
      transparent: true,
      opacity: 0.0,
      side: THREE.DoubleSide,
    });
    const splashRing = new THREE.Mesh(splashRingGeo, splashRingMat);
    splashRing.position.set(0.24, 1.16, 0.12);
    splashRing.visible = false;
    mixStation.add(splashRing);
    splashRingAct1Ref.current = splashRing;

    // Loading Spatula / Scoop in Activity 1
    const scoopAct1 = createScoop();
    scoopAct1.position.set(0.85, 2.4, 0);
    scoopAct1.rotation.set(0, 0, -0.45);
    scoopAct1.visible = false;
    mixStation.add(scoopAct1);
    scoopAct1Ref.current = scoopAct1;

    // Cascading Sand Particles falling from Scoop into Water
    const fallingSandCount = 55;
    const fallingSandGeo = new THREE.BufferGeometry();
    const fallingSandPos = new Float32Array(fallingSandCount * 3);
    for (let i = 0; i < fallingSandCount; i++) {
      fallingSandPos[i * 3] = (Math.random() - 0.5) * 0.35 + 0.35;
      fallingSandPos[i * 3 + 1] = 0.8 + Math.random() * 1.3;
      fallingSandPos[i * 3 + 2] = (Math.random() - 0.5) * 0.35;
    }
    fallingSandGeo.setAttribute("position", new THREE.BufferAttribute(fallingSandPos, 3));
    const fallingSandMat = new THREE.PointsMaterial({
      map: createSandGrainTexture(),
      color: 0xd97706,
      size: 0.085,
      transparent: true,
      opacity: 0.0,
      depthWrite: false,
    });
    const fallingSandPoints = new THREE.Points(fallingSandGeo, fallingSandMat);
    mixStation.add(fallingSandPoints);
    fallingSandAct1Ref.current = fallingSandPoints;

    // ==========================================
    // 6. ACTIVITY 02: THE FILTRATION CHALLENGE
    // ==========================================
    const filterStation = new THREE.Group();
    filterStation.position.set(0, 0, 0);
    filterStation.visible = false;
    scene.add(filterStation);
    filterStationRef.current = filterStation;

    // Heavy Cast Iron Stand Base (positioned cleanly to the left, clear of collection beaker)
    const standBaseGeo = new THREE.BoxGeometry(0.8, 0.08, 1.5);
    const standMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.75, roughness: 0.35 });
    const standBase = new THREE.Mesh(standBaseGeo, standMat);
    standBase.position.set(-1.45, 0.04, 0);
    filterStation.add(standBase);

    // Chrome Vertical Rod
    const rodPoleGeo = new THREE.CylinderGeometry(0.045, 0.045, 4.1, 24);
    const chromeMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.92, roughness: 0.12 });
    const rodPole = new THREE.Mesh(rodPoleGeo, chromeMat);
    rodPole.position.set(-1.45, 2.05, 0);
    filterStation.add(rodPole);

    // Boss Head Clamp (Grips rod and clamp arm)
    const bossGeo = new THREE.BoxGeometry(0.12, 0.16, 0.13);
    const boss = new THREE.Mesh(bossGeo, standMat);
    boss.position.set(-1.45, 2.45, 0);
    filterStation.add(boss);

    // Clamp Arm (Extends horizontally from boss head to clamp ring)
    const clampArmGeo = new THREE.CylinderGeometry(0.035, 0.035, 0.83, 16);
    const clampArm = new THREE.Mesh(clampArmGeo, standMat);
    clampArm.rotation.z = Math.PI / 2;
    clampArm.position.set(-1.035, 2.45, 0);
    filterStation.add(clampArm);

    // Metallic Ring Clamp holding Funnel safely elevated above beaker rim
    const clampRingGeo = new THREE.TorusGeometry(0.62, 0.038, 16, 36);
    const clampRing = new THREE.Mesh(clampRingGeo, standMat);
    clampRing.rotation.x = Math.PI / 2;
    clampRing.position.set(0, 2.45, 0);
    filterStation.add(clampRing);

    // Glass Funnel: Conical Bowl + Narrow Stem dipping into beaker mouth
    const funnelGroup = new THREE.Group();
    funnelGroup.position.set(0, 0, 0);
    filterStation.add(funnelGroup);

    // Funnel Conical Bowl: Sits from y = 2.00 to y = 3.10 (held securely by ring at y = 2.45)
    const funnelConeGeo = new THREE.CylinderGeometry(0.85, 0.14, 1.1, 36, 1, true);
    const funnelCone = new THREE.Mesh(funnelConeGeo, glassMat);
    funnelCone.position.set(0, 2.55, 0);
    funnelGroup.add(funnelCone);

    // Beaded Rim on Funnel Top Lip
    const funnelLipGeo = new THREE.TorusGeometry(0.85, 0.025, 16, 36);
    const funnelLip = new THREE.Mesh(funnelLipGeo, glassMat);
    funnelLip.rotation.x = Math.PI / 2;
    funnelLip.position.set(0, 3.1, 0);
    funnelGroup.add(funnelLip);

    // Funnel Stem: Extends from y = 2.00 down to y = 1.25 (dips 0.59 into the 1.84 high beaker)
    const funnelStemGeo = new THREE.CylinderGeometry(0.11, 0.075, 0.75, 24, 1, true);
    const funnelStem = new THREE.Mesh(funnelStemGeo, glassMat);
    funnelStem.position.set(0, 1.625, 0);
    funnelGroup.add(funnelStem);

    // Pleated Conical Filter Paper (Nestles snugly inside the glass funnel bowl)
    const paperGeo = new THREE.CylinderGeometry(0.82, 0.13, 1.04, 32, 1, true);
    const paperMat = new THREE.MeshStandardMaterial({
      color: 0xfef9c3, // Cream laboratory cellulose paper
      roughness: 0.95,
      metalness: 0.0,
      side: THREE.DoubleSide,
    });
    const filterPaper = new THREE.Mesh(paperGeo, paperMat);
    filterPaper.position.set(0, 2.56, 0);
    filterPaper.visible = false;
    funnelGroup.add(filterPaper);
    filterPaperRef.current = filterPaper;

    // Sand Residue Trapped on Filter Paper (Settles naturally INSIDE bottom cavity of paper)
    const funnelSandGroup = new THREE.Group();
    funnelSandGroup.position.set(0, 2.05, 0); // Anchored at vertex of filter paper
    funnelSandGroup.visible = false;
    funnelGroup.add(funnelSandGroup);
    funnelSandRef.current = funnelSandGroup as unknown as THREE.Mesh;

    const funnelSandConeGeo = new THREE.CylinderGeometry(0.38, 0.12, 0.38, 32);
    funnelSandConeGeo.translate(0, 0.19, 0);
    const funnelSandMat = new THREE.MeshStandardMaterial({ color: 0x5c3a1e, roughness: 0.95 });
    const funnelSandCone = new THREE.Mesh(funnelSandConeGeo, funnelSandMat);
    funnelSandGroup.add(funnelSandCone);

    const funnelSandCapGeo = new THREE.CircleGeometry(0.38, 32);
    const funnelSandCap = new THREE.Mesh(funnelSandCapGeo, funnelSandMat);
    funnelSandCap.rotation.x = -Math.PI / 2;
    funnelSandCap.position.set(0, 0.38, 0);
    funnelSandGroup.add(funnelSandCap);

    // Lower Collection Beaker (Receives Clear Liquid Filtrate, sits 100% flat on bench)
    const collectBeaker = createBeaker(0.92);
    collectBeaker.position.set(0, 0, 0);
    filterStation.add(collectBeaker);

    // Clear Liquid Rising in Lower Beaker (Filtrate)
    const filtrateGeo = new THREE.CylinderGeometry(0.88, 0.88, 1.15, 32);
    filtrateGeo.translate(0, 0.575, 0);
    const filtrateMat = new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.82,
      roughness: 0.04,
    });
    const filtrateMesh = new THREE.Mesh(filtrateGeo, filtrateMat);
    filtrateMesh.position.set(0, 0.03, 0);
    filtrateMesh.scale.set(1, 0.001, 1);
    filterStation.add(filtrateMesh);
    filteredLiquidMeshRef.current = filtrateMesh;

    // Expanding Surface Ripple Ring
    const rippleGeo = new THREE.RingGeometry(0.08, 0.82, 32);
    const rippleMat = new THREE.MeshBasicMaterial({ color: 0x7dd3fc, transparent: true, opacity: 0.0, side: THREE.DoubleSide });
    const rippleMesh = new THREE.Mesh(rippleGeo, rippleMat);
    rippleMesh.rotation.x = -Math.PI / 2;
    rippleMesh.position.set(0, 0.85, 0);
    filterStation.add(rippleMesh);
    filterRippleMeshRef.current = rippleMesh;

    // Falling Water Droplet from Funnel Stem Tip (Starts at stem tip y = 1.25)
    const dripGeo = new THREE.SphereGeometry(0.06, 12, 12);
    const dripMat = new THREE.MeshPhysicalMaterial({ color: 0x38bdf8, transmission: 0.92, transparent: true, roughness: 0.02 });
    const filterDrip = new THREE.Mesh(dripGeo, dripMat);
    filterDrip.position.set(0, 1.25, 0);
    filterDrip.visible = false;
    filterStation.add(filterDrip);
    filterDripMeshRef.current = filterDrip;

    // Laboratory Glass Pouring Beaker in Activity 2 (Rests on front-right bench at x = 1.95, y = 0, z = 0.45)
    const pourBeakerAct2 = createBeaker(0.65);
    pourBeakerAct2.position.set(1.95, 0.0, 0.45);
    pourBeakerAct2.rotation.set(0, 0, 0);
    pourBeakerAct2.visible = true; // Sits in plain sight on the workbench ready to pour!
    filterStation.add(pourBeakerAct2);
    pourBeakerAct2Ref.current = pourBeakerAct2;

    // Exact pouring lip anchor on left rim of beaker (radius 1.05 * 0.65 = 0.68, height 2.0 * 0.65 = 1.30)
    const act2SpoutAnchor = new THREE.Object3D();
    act2SpoutAnchor.position.set(-0.67, 1.30, 0);
    pourBeakerAct2.add(act2SpoutAnchor);

    // Horizontal gravity clipping plane keeps muddy water 100% level AND strictly inside the glass beaker walls!
    const act2ClipPlane = new THREE.Plane(new THREE.Vector3(0, -1, 0), 0.90);

    // Fluid Mixture Group inside Pouring Beaker (Fills full inner glass cavity; clipped horizontally by act2ClipPlane)
    const pbFluidGroup = new THREE.Group();
    pbFluidGroup.position.set(0, 0.03, 0);
    pourBeakerAct2.add(pbFluidGroup);
    pourBeakerLiquidRef.current = pbFluidGroup;

    // Realistic Dirty Muddy Water (Turbid murky river silt mixture with organic clay and earthy particles)
    const pbWaterGeo = new THREE.CylinderGeometry(1.01 * 0.65, 0.96 * 0.65, 1.92 * 0.65, 36);
    pbWaterGeo.translate(0, 0.96 * 0.65, 0);
    const pbDirtyWaterMat = new THREE.MeshPhysicalMaterial({
      color: 0x4a3119, // Authentic murky dark brown river mud water
      roughness: 0.16,
      metalness: 0.04,
      clearcoat: 0.85,
      transparent: true,
      opacity: 0.92,
      side: THREE.DoubleSide,
      clippingPlanes: [act2ClipPlane],
    });
    const pbWater = new THREE.Mesh(pbWaterGeo, pbDirtyWaterMat);
    pbFluidGroup.add(pbWater);

    // Bed of Settled Dark Soil & Gritty Sand at bottom of beaker (also clipped so it never pokes out!)
    const pbSandGeo = new THREE.CylinderGeometry(0.95 * 0.65, 0.94 * 0.65, 0.34 * 0.65, 36);
    pbSandGeo.translate(0, 0.17 * 0.65, 0);
    const pbSandMat = new THREE.MeshStandardMaterial({
      color: 0x261609, // Dark wet soil and gritty mineral sediment
      roughness: 0.96,
      side: THREE.DoubleSide,
      clippingPlanes: [act2ClipPlane],
    });
    const pbSand = new THREE.Mesh(pbSandGeo, pbSandMat);
    pbFluidGroup.add(pbSand);

    // Dynamic Live-Updating Parabolic Muddy Stream (Glued every frame from exact glass lip -> center of filter paper!)
    const act2StreamMat = new THREE.MeshPhysicalMaterial({
      color: 0x5c3c1e,
      roughness: 0.14,
      metalness: 0.04,
      clearcoat: 0.9,
      transparent: true,
      opacity: 0.92,
    });
    const act2StreamSegs = 22;
    const act2StreamRadSegs = 10;
    const act2StreamPositions = new Float32Array((act2StreamSegs + 1) * (act2StreamRadSegs + 1) * 3);
    const act2StreamIndices: number[] = [];
    for (let i = 0; i < act2StreamSegs; i++) {
      for (let j = 0; j < act2StreamRadSegs; j++) {
        const a = i * (act2StreamRadSegs + 1) + j;
        const b = a + 1;
        const c = (i + 1) * (act2StreamRadSegs + 1) + j;
        const d = c + 1;
        act2StreamIndices.push(a, c, b, b, c, d);
      }
    }
    const act2StreamGeo = new THREE.BufferGeometry();
    act2StreamGeo.setAttribute("position", new THREE.BufferAttribute(act2StreamPositions, 3));
    act2StreamGeo.setIndex(act2StreamIndices);
    const act2StreamMesh = new THREE.Mesh(act2StreamGeo, act2StreamMat);
    act2StreamMesh.visible = false;
    act2StreamMesh.frustumCulled = false;
    filterStation.add(act2StreamMesh);
    pourStreamAct2Ref.current = act2StreamMesh;

    const act2SpoutWorldPos = new THREE.Vector3();
    const act2FunnelTargetPos = new THREE.Vector3(0.0, 2.46, 0.0);
    const act2CtrlPos = new THREE.Vector3();
    const act2TmpP = new THREE.Vector3();
    const act2TmpT = new THREE.Vector3();
    const act2TmpN = new THREE.Vector3();
    const act2TmpB = new THREE.Vector3();
    const act2ZAxis = new THREE.Vector3(0, 0, 1);

    const updateAct2StreamGeometry = (
      start: THREE.Vector3,
      end: THREE.Vector3,
      strength: number,
      timeSec: number
    ) => {
      // Natural parabolic gravity trajectory out of beaker lip into filter paper cone
      act2CtrlPos.set(
        THREE.MathUtils.lerp(start.x, end.x, 0.60),
        THREE.MathUtils.lerp(start.y, end.y, 0.15),
        THREE.MathUtils.lerp(start.z, end.z, 0.50)
      );

      const posArr = act2StreamGeo.attributes.position.array as Float32Array;
      let ptr = 0;
      for (let i = 0; i <= act2StreamSegs; i++) {
        const f = i / act2StreamSegs;
        const inv = 1 - f;
        act2TmpP.set(
          inv * inv * start.x + 2 * inv * f * act2CtrlPos.x + f * f * end.x,
          inv * inv * start.y + 2 * inv * f * act2CtrlPos.y + f * f * end.y,
          inv * inv * start.z + 2 * inv * f * act2CtrlPos.z + f * f * end.z
        );
        act2TmpT
          .set(
            2 * inv * (act2CtrlPos.x - start.x) + 2 * f * (end.x - act2CtrlPos.x),
            2 * inv * (act2CtrlPos.y - start.y) + 2 * f * (end.y - act2CtrlPos.y),
            2 * inv * (act2CtrlPos.z - start.z) + 2 * f * (end.z - act2CtrlPos.z)
          )
          .normalize();
        act2TmpN.crossVectors(act2TmpT, act2ZAxis);
        if (act2TmpN.lengthSq() < 0.001) act2TmpN.set(1, 0, 0);
        act2TmpN.normalize();
        act2TmpB.crossVectors(act2TmpT, act2TmpN).normalize();

        // Viscous muddy stream thinning under gravity with lively ripple shimmer
        const ripple = 1.0 + Math.sin(f * 16.0 - timeSec * 22.0) * 0.13;
        const rad = THREE.MathUtils.lerp(0.056, 0.028, f) * strength * ripple;

        for (let j = 0; j <= act2StreamRadSegs; j++) {
          const ang = (j / act2StreamRadSegs) * Math.PI * 2;
          const ca = Math.cos(ang) * rad;
          const sa = Math.sin(ang) * rad;
          posArr[ptr++] = act2TmpP.x + act2TmpN.x * ca + act2TmpB.x * sa;
          posArr[ptr++] = act2TmpP.y + act2TmpN.y * ca + act2TmpB.y * sa;
          posArr[ptr++] = act2TmpP.z + act2TmpN.z * ca + act2TmpB.z * sa;
        }
      }
      act2StreamGeo.attributes.position.needsUpdate = true;
      act2StreamGeo.computeVertexNormals();
    };

    // Splash ripple ring inside filter paper cone (Muddy brown splash)
    const splashRingAct2Geo = new THREE.RingGeometry(0.04, 0.28, 24);
    const splashRingAct2Mat = new THREE.MeshBasicMaterial({
      color: 0x6b4623,
      transparent: true,
      opacity: 0.0,
      side: THREE.DoubleSide,
    });
    const splashRingAct2 = new THREE.Mesh(splashRingAct2Geo, splashRingAct2Mat);
    splashRingAct2.rotation.x = -Math.PI / 2;
    splashRingAct2.position.set(0, 2.46, 0);
    splashRingAct2.visible = false;
    filterStation.add(splashRingAct2);
    splashRingAct2Ref.current = splashRingAct2;

    // ==========================================
    // 7. ACTIVITY 03: THE ELEGANT LABORATORY SIEVING BOWLS & APPARATUS
    // ==========================================
    const sieveStation = new THREE.Group();
    sieveStation.position.set(0, 0, 0);
    sieveStation.visible = false;
    scene.add(sieveStation);
    sieveStationRef.current = sieveStation;

    // --- A. Modern Laboratory Workstation Platform ---
    const basePlateGeo = new THREE.BoxGeometry(4.6, 0.14, 3.4);
    const labBaseMat = new THREE.MeshStandardMaterial({
      color: 0x1e293b,
      roughness: 0.65,
      metalness: 0.3,
    });
    const basePlate = new THREE.Mesh(basePlateGeo, labBaseMat);
    basePlate.position.set(0, 0.07, 0);
    sieveStation.add(basePlate);

    // Rubber Footings (4 corners)
    const footMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.9 });
    const footGeo = new THREE.CylinderGeometry(0.22, 0.24, 0.08, 24);
    for (let dx of [-2.05, 2.05]) {
      for (let dz of [-1.45, 1.45]) {
        const foot = new THREE.Mesh(footGeo, footMat);
        foot.position.set(dx, 0.04, dz);
        sieveStation.add(foot);
      }
    }

    // --- B. Wide Support Guide Columns (Set wide at x = ±2.25 to leave bowls completely unobstructed) ---
    const columnGeo = new THREE.CylinderGeometry(0.065, 0.065, 2.4, 24);
    const polishedChromeMat = new THREE.MeshStandardMaterial({
      color: 0xf8fafc,
      metalness: 0.95,
      roughness: 0.08,
    });

    const springsGroup = new THREE.Group();
    sieveStation.add(springsGroup);
    sieveSpringsRef.current = springsGroup;

    for (let side of [-1, 1]) {
      const col = new THREE.Mesh(columnGeo, polishedChromeMat);
      col.position.set(side * 1.95, 1.25, 0);
      sieveStation.add(col);

      // Knurled Locking Base Collar
      const collarGeo = new THREE.CylinderGeometry(0.14, 0.16, 0.22, 24);
      const collar = new THREE.Mesh(collarGeo, labBaseMat);
      collar.position.set(side * 1.95, 0.24, 0);
      sieveStation.add(collar);

      // Helical Steel Spring Coils below cradle
      for (let j = 0; j < 5; j++) {
        const springRingGeo = new THREE.TorusGeometry(0.13, 0.03, 12, 24);
        const springRing = new THREE.Mesh(springRingGeo, polishedChromeMat);
        springRing.rotation.x = Math.PI / 2;
        springRing.position.set(side * 1.95, 0.45 + j * 0.13, 0);
        springsGroup.add(springRing);
      }

      // Elegant Curved Sieve Suspension Arms extending from columns to upper bowl
      const armGeo = new THREE.BoxGeometry(0.44, 0.07, 0.12);
      const arm = new THREE.Mesh(armGeo, polishedChromeMat);
      arm.position.set(side * 1.75, 1.65, 0);
      sieveStation.add(arm);
    }

    // --- C. BEAUTIFUL BOTTOM COLLECTION PLATE (Wide, shallow, pristine glazed laboratory dish) ---
    const plateGroup = new THREE.Group();
    plateGroup.position.set(0, 0.14, 0);
    sieveStation.add(plateGroup);

    // Glazed Laboratory Porcelain Material
    const porcelainMat = new THREE.MeshStandardMaterial({
      color: 0xf8fafc,
      roughness: 0.16,
      metalness: 0.06,
      side: THREE.DoubleSide,
    });

    // Wide, shallow collection dish (Flared from 1.48 up to 1.68, height 0.18 so everything inside is in full view)
    const plateGeo = new THREE.CylinderGeometry(1.68, 1.48, 0.18, 48, 1, false);
    plateGeo.translate(0, 0.09, 0);
    const bottomPlate = new THREE.Mesh(plateGeo, porcelainMat);
    plateGroup.add(bottomPlate);

    // Smooth Glazed Porcelain Rolled Outer Rim
    const plateRimGeo = new THREE.TorusGeometry(1.68, 0.04, 16, 48);
    const plateRim = new THREE.Mesh(plateRimGeo, porcelainMat);
    plateRim.rotation.x = Math.PI / 2;
    plateRim.position.set(0, 0.18, 0);
    plateGroup.add(plateRim);

    // FILTERED MATTER ON BOTTOM PLATE: Growing Mound of Fine Golden Silica Sand
    const sandPlateGroup = new THREE.Group();
    sandPlateGroup.position.set(0, 0.18, 0);
    plateGroup.add(sandPlateGroup);

    const goldenSandMat = new THREE.MeshStandardMaterial({
      color: 0xd97706,
      roughness: 0.95,
      metalness: 0.05,
    });

    // Circular base sand layer on plate
    const baseSandDiskGeo = new THREE.CircleGeometry(1.45, 48);
    const baseSandDisk = new THREE.Mesh(baseSandDiskGeo, goldenSandMat);
    baseSandDisk.rotation.x = -Math.PI / 2;
    baseSandDisk.position.set(0, 0.005, 0);
    sandPlateGroup.add(baseSandDisk);

    // Conical Dune of sifted fine sand
    const panSandConeGeo = new THREE.ConeGeometry(1.38, 0.42, 48);
    panSandConeGeo.translate(0, 0.21, 0);
    const panSandMesh = new THREE.Mesh(panSandConeGeo, goldenSandMat);
    panSandMesh.scale.set(0.001, 0.001, 0.001);
    sandPlateGroup.add(panSandMesh);
    sieveSandBottomRef.current = panSandMesh;
    sandPlateGroup.visible = false;

    // Soft animated golden ripple ring where falling sand impacts the bottom plate
    const sieveRippleGeo = new THREE.RingGeometry(0.18, 0.40, 32);
    const sieveRippleMat = new THREE.MeshBasicMaterial({
      color: 0xfbbf24,
      transparent: true,
      opacity: 0.0,
      side: THREE.DoubleSide,
    });
    const sandImpactRipple = new THREE.Mesh(sieveRippleGeo, sieveRippleMat);
    sandImpactRipple.rotation.x = -Math.PI / 2;
    sandImpactRipple.position.set(0, 0.02, 0);
    sandPlateGroup.add(sandImpactRipple);

    // --- D. BEAUTIFUL UPPER SIEVE BOWL (Flared Open, Low Walls, Fully Visible Interior) ---
    const sieveGroup = new THREE.Group();
    sieveGroup.position.set(0, 1.65, 0); // Elevated 1.65m above bench so 1.4m clearance to bottom plate
    sieveStation.add(sieveGroup);
    sieveMeshGroupRef.current = sieveGroup;

    // Flared Open Bowl Geometry (Wide top 1.62, tapered base 1.18, height 0.42: low walls allow 100% visibility of matter)
    const bowlGeo = new THREE.CylinderGeometry(1.62, 1.18, 0.42, 48, 1, true);
    const sieveBowl = new THREE.Mesh(bowlGeo, porcelainMat);
    sieveGroup.add(sieveBowl);

    // Polished Brass/Gold Rolled Top Lip Rim
    const brassRimMat = new THREE.MeshStandardMaterial({
      color: 0xf59e0b,
      metalness: 0.88,
      roughness: 0.16,
    });
    const bowlTopRim = new THREE.Mesh(new THREE.TorusGeometry(1.62, 0.045, 16, 48), brassRimMat);
    bowlTopRim.rotation.x = Math.PI / 2;
    bowlTopRim.position.set(0, 0.21, 0);
    sieveGroup.add(bowlTopRim);

    // Bottom Base Retaining Ring (Holds the wire mesh)
    const bowlBaseRing = new THREE.Mesh(new THREE.TorusGeometry(1.18, 0.035, 16, 48), brassRimMat);
    bowlBaseRing.rotation.x = Math.PI / 2;
    bowlBaseRing.position.set(0, -0.21, 0);
    sieveGroup.add(bowlBaseRing);

    // Precision ASTM E-11 Calibration Nameplate Badge on front curve of bowl
    const badgeGeo = new THREE.PlaneGeometry(0.68, 0.26);
    const badgeMat = new THREE.MeshStandardMaterial({
      map: createSieveBadgeTexture(),
      metalness: 0.7,
      roughness: 0.35,
      side: THREE.FrontSide,
    });
    const badgeMesh = new THREE.Mesh(badgeGeo, badgeMat);
    badgeMesh.position.set(0, -0.02, 1.40);
    badgeMesh.rotation.x = 0.18; // Angled to follow the flared bowl wall
    sieveGroup.add(badgeMesh);

    // Precision Woven Square Wire Mesh Bottom (Transparent apertures so user sees through to plate below)
    const meshPlaneGeo = new THREE.CircleGeometry(1.17, 48);
    const meshPlaneMat = new THREE.MeshStandardMaterial({
      map: createWireMeshTexture(),
      transparent: true,
      alphaTest: 0.25,
      side: THREE.DoubleSide,
      metalness: 0.92,
      roughness: 0.15,
    });
    const meshPlane = new THREE.Mesh(meshPlaneGeo, meshPlaneMat);
    meshPlane.rotation.x = Math.PI / 2;
    meshPlane.position.set(0, -0.20, 0);
    sieveGroup.add(meshPlane);

    // MATTER ON UPPER BOWL: 1. Un-Sieved Sand Bed resting on wire cloth
    const sieveSandTopGeo = new THREE.CylinderGeometry(1.15, 1.15, 0.10, 40);
    sieveSandTopGeo.translate(0, 0.05, 0);
    const sieveSandTopMesh = new THREE.Mesh(sieveSandTopGeo, goldenSandMat);
    sieveSandTopMesh.position.set(0, -0.19, 0);
    sieveSandTopMesh.visible = false;
    sieveGroup.add(sieveSandTopMesh);
    sieveSandTopRef.current = sieveSandTopMesh;
    sieveSandTopRef.current = sieveSandTopMesh;

    // MATTER ON UPPER BOWL: 2. 8 Large, Colorful Natural Geological River Stones (Trapped Fraction > 2.0 mm)
    const sieveStones = new THREE.Group();
    sieveStones.position.set(0, -0.15, 0);
    sieveStones.visible = false;
    sieveGroup.add(sieveStones);
    sieveStonesRef.current = sieveStones;

    interface PebbleDef {
      color: number;
      roughness: number;
      metalness: number;
      scale: [number, number, number];
      pos: [number, number, number];
      rot: [number, number, number];
    }
    const pebbleDefs: PebbleDef[] = [
      { color: 0x334155, roughness: 0.65, metalness: 0.1, scale: [0.34, 0.18, 0.32], pos: [-0.48, 0.08, 0.36], rot: [0.2, 0.5, 0.1] },
      { color: 0x94a3b8, roughness: 0.75, metalness: 0.15, scale: [0.36, 0.26, 0.34], pos: [0.44, 0.12, -0.38], rot: [0.4, 1.2, 0.3] },
      { color: 0xb45309, roughness: 0.85, metalness: 0.05, scale: [0.32, 0.22, 0.30], pos: [0.20, 0.10, 0.54], rot: [0.1, 0.8, 0.5] },
      { color: 0xf8fafc, roughness: 0.35, metalness: 0.05, scale: [0.30, 0.20, 0.28], pos: [-0.38, 0.10, -0.44], rot: [0.5, 0.2, 0.4] },
      { color: 0x1e293b, roughness: 0.80, metalness: 0.1, scale: [0.35, 0.24, 0.32], pos: [-0.12, 0.11, -0.10], rot: [0.3, 0.9, 0.2] },
      { color: 0xcbd5e1, roughness: 0.70, metalness: 0.05, scale: [0.32, 0.18, 0.28], pos: [0.54, 0.09, 0.22], rot: [0.2, 1.5, 0.1] },
      { color: 0x991b1b, roughness: 0.60, metalness: 0.1, scale: [0.28, 0.20, 0.30], pos: [-0.58, 0.10, -0.05], rot: [0.6, 0.4, 0.3] },
      { color: 0x64748b, roughness: 0.70, metalness: 0.1, scale: [0.38, 0.22, 0.35], pos: [0.14, 0.11, -0.58], rot: [0.1, 2.1, 0.4] },
    ];

    const sievePebbleMeshes: THREE.Mesh[] = [];
    pebbleDefs.forEach((p) => {
      const stoneGeo = new THREE.DodecahedronGeometry(1.0, 1);
      const stoneMat = new THREE.MeshStandardMaterial({
        color: p.color,
        roughness: p.roughness,
        metalness: p.metalness,
      });
      const stone = new THREE.Mesh(stoneGeo, stoneMat);
      stone.position.set(...p.pos);
      stone.scale.set(...p.scale);
      stone.rotation.set(...p.rot);
      stone.userData = { basePos: [...p.pos], baseRot: [...p.rot] };
      sieveStones.add(stone);
      sievePebbleMeshes.push(stone);
    });

    // --- E. Dense Shower of Falling Sand Particles Raining down into Bottom Plate ---
    const fallCount = 260;
    const fallGeo = new THREE.BufferGeometry();
    const fallPos = new Float32Array(fallCount * 3);
    for (let i = 0; i < fallCount; i++) {
      fallPos[i * 3] = (Math.random() - 0.5) * 1.8;
      fallPos[i * 3 + 1] = 0.40 + Math.random() * 1.0;
      fallPos[i * 3 + 2] = (Math.random() - 0.5) * 1.8;
    }
    fallGeo.setAttribute("position", new THREE.BufferAttribute(fallPos, 3));
    const fallMat = new THREE.PointsMaterial({
      map: createSandGrainTexture(),
      color: 0xd97706,
      size: 0.08,
      transparent: true,
      opacity: 0.0,
      depthWrite: false,
    });
    const fallingPoints = new THREE.Points(fallGeo, fallMat);
    sieveStation.add(fallingPoints);
    sieveFallingSandRef.current = fallingPoints;

    // --- F. Elegant Laboratory Porcelain Pouring Bowl (Rests properly on front-right bench at x = 1.75, y = 0.14, z = 0.90) ---
    const pourBowlGroup = new THREE.Group();
    pourBowlGroup.position.set(1.75, 0.14, 0.90); // Rested neatly on laboratory bench table!
    pourBowlGroup.rotation.set(0, 0, 0); // Flat upright
    sieveStation.add(pourBowlGroup);
    sievePourScoopRef.current = pourBowlGroup;

    // Glazed Porcelain Bowl Body with flared pouring rim
    const pourBowlBodyGeo = new THREE.CylinderGeometry(0.55, 0.42, 0.52, 32);
    pourBowlBodyGeo.translate(0, 0.26, 0);
    const pourBowlBody = new THREE.Mesh(pourBowlBodyGeo, porcelainMat);
    pourBowlGroup.add(pourBowlBody);

    // Polished Brass/Gold Rolled Top Lip Rim
    const pourBowlRimGeo = new THREE.TorusGeometry(0.55, 0.03, 16, 32);
    const pourBowlRim = new THREE.Mesh(pourBowlRimGeo, brassRimMat);
    pourBowlRim.rotation.x = Math.PI / 2;
    pourBowlRim.position.set(0, 0.52, 0);
    pourBowlGroup.add(pourBowlRim);

    // Pouring Spout Lip on left side pointing towards the sieve
    const spoutGeo = new THREE.ConeGeometry(0.12, 0.20, 16);
    const spout = new THREE.Mesh(spoutGeo, porcelainMat);
    spout.rotation.z = Math.PI / 3;
    spout.position.set(-0.52, 0.46, 0);
    pourBowlGroup.add(spout);

    // Ceramic Curved Grip Handle on right side
    const pourHandleGeo = new THREE.TorusGeometry(0.18, 0.032, 12, 24, Math.PI);
    const pourHandle = new THREE.Mesh(pourHandleGeo, porcelainMat);
    pourHandle.rotation.z = -Math.PI / 2;
    pourHandle.position.set(0.56, 0.28, 0);
    pourBowlGroup.add(pourHandle);

    // Contents inside Pouring Bowl: HEAPING FULL OF MATTER (Sand Mound + Large Colorful River Rocks Piled High!)
    const pourContentsGroup = new THREE.Group();
    pourBowlGroup.add(pourContentsGroup);
    sievePourBowlContentsRef.current = pourContentsGroup;

    // Full sand base filling the bowl interior right to the rim (y = 0.50)
    const pourSandGeo = new THREE.CylinderGeometry(0.53, 0.40, 0.46, 32);
    pourSandGeo.translate(0, 0.23, 0);
    const pourSandMesh = new THREE.Mesh(pourSandGeo, goldenSandMat);
    pourSandMesh.position.set(0, 0.05, 0);
    pourContentsGroup.add(pourSandMesh);

    // Heaping Conical Sand Dune Mound rising proudly 0.22m ABOVE the rim to peak at y = 0.73
    const pourMoundGeo = new THREE.ConeGeometry(0.53, 0.22, 32);
    pourMoundGeo.translate(0, 0.62, 0);
    const pourMoundMesh = new THREE.Mesh(pourMoundGeo, goldenSandMat);
    pourContentsGroup.add(pourMoundMesh);

    // 9 Large, Colorful Geological River Pebbles resting prominently on top of the mound (Visible from any angle!)
    const pourStoneDefs = [
      { color: 0x334155, scale: [0.16, 0.11, 0.15], pos: [-0.15, 0.63, 0.12], rot: [0.2, 0.5, 0.1] },
      { color: 0xb45309, scale: [0.15, 0.12, 0.14], pos: [0.16, 0.64, -0.14], rot: [0.4, 1.2, 0.3] },
      { color: 0x94a3b8, scale: [0.14, 0.10, 0.13], pos: [0.14, 0.66, 0.15], rot: [0.1, 0.8, 0.5] },
      { color: 0xf8fafc, scale: [0.15, 0.11, 0.14], pos: [-0.12, 0.65, -0.16], rot: [0.5, 0.2, 0.4] },
      { color: 0x1e293b, scale: [0.17, 0.13, 0.16], pos: [0.0, 0.71, 0.0], rot: [0.3, 0.9, 0.2] }, // Kingpin rock at top of mound!
      { color: 0xcbd5e1, scale: [0.13, 0.09, 0.12], pos: [0.25, 0.56, 0.02], rot: [0.2, 1.5, 0.1] },
      { color: 0x991b1b, scale: [0.14, 0.10, 0.13], pos: [-0.25, 0.57, -0.04], rot: [0.6, 0.4, 0.3] },
      { color: 0x64748b, scale: [0.14, 0.11, 0.13], pos: [0.02, 0.59, 0.24], rot: [0.1, 2.1, 0.4] },
      { color: 0xd97706, scale: [0.13, 0.10, 0.12], pos: [-0.02, 0.58, -0.24], rot: [0.7, 1.1, 0.2] },
    ];

    pourStoneDefs.forEach((ps) => {
      const stoneGeo = new THREE.DodecahedronGeometry(1.0, 1);
      const stoneMat = new THREE.MeshStandardMaterial({
        color: ps.color,
        roughness: 0.7,
        metalness: 0.1,
      });
      const stone = new THREE.Mesh(stoneGeo, stoneMat);
      stone.position.set(ps.pos[0], ps.pos[1], ps.pos[2]);
      stone.scale.set(ps.scale[0], ps.scale[1], ps.scale[2]);
      stone.rotation.set(ps.rot[0], ps.rot[1], ps.rot[2]);
      pourContentsGroup.add(stone);
    });

    // Dynamic Pouring Stream Group (cascading sand + tumbling river rocks into upper sieve bowl)
    const streamPourGroup = new THREE.Group();
    streamPourGroup.position.set(0.55, 2.05, 0.25);
    streamPourGroup.visible = false;
    sieveStation.add(streamPourGroup);
    sievePourStreamRef.current = streamPourGroup as unknown as THREE.Mesh;

    // Golden sand stream cascade
    const sievePourStreamGeo = new THREE.CylinderGeometry(0.04, 0.10, 0.65, 16);
    sievePourStreamGeo.translate(0, -0.325, 0);
    const sievePourStreamMat = new THREE.MeshStandardMaterial({
      color: 0xd97706,
      roughness: 0.95,
      metalness: 0.05,
    });
    const sievePourStream = new THREE.Mesh(sievePourStreamGeo, sievePourStreamMat);
    sievePourStream.rotation.z = Math.PI / 10;
    streamPourGroup.add(sievePourStream);

    // Tumbling river pebbles falling with the stream
    for (let r = 0; r < 3; r++) {
      const tumblingRock = new THREE.Mesh(
        new THREE.DodecahedronGeometry(0.065, 1),
        new THREE.MeshStandardMaterial({ color: pourStoneDefs[r * 2].color, roughness: 0.7 })
      );
      tumblingRock.position.set(0.02 * (r - 1), -0.15 - r * 0.18, 0.02 * (r - 1));
      streamPourGroup.add(tumblingRock);
    }

    // ==========================================
    // 8. ACTIVITY 04: EVAPORATION & SALT RECOVERY (Modern Digital Heating Station & Borosilicate Glass Basin)
    // ==========================================
    const evapStation = new THREE.Group();
    evapStation.position.set(0, 0, 0);
    evapStation.visible = false;
    scene.add(evapStation);
    evapStationRef.current = evapStation;

    // Hotplate + Dish Assembly shifted slightly left (-0.65) so the salt-water pouring beaker sits cleanly to the right with zero overlap
    const hotplateUnitGroup = new THREE.Group();
    hotplateUnitGroup.position.set(-0.65, 0, 0);
    evapStation.add(hotplateUnitGroup);

    // --- A. Modern Laboratory Digital Hotplate / Heating Chassis (width 3.10 -> world X: -2.20 to +0.90) ---
    const hpChassisGeo = new THREE.BoxGeometry(3.10, 0.44, 3.00);
    const hpChassisMat = new THREE.MeshStandardMaterial({
      color: 0x0f172a, // Dark anthracite laboratory instrument grade
      roughness: 0.35,
      metalness: 0.40,
    });
    const hpChassis = new THREE.Mesh(hpChassisGeo, hpChassisMat);
    hpChassis.position.set(0, 0.22, 0);
    hotplateUnitGroup.add(hpChassis);

    // Instrument Rubber Footings
    for (let dx of [-1.35, 1.35]) {
      for (let dz of [-1.30, 1.30]) {
        const hpFoot = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 0.08, 16), footMat);
        hpFoot.position.set(dx, 0.04, dz);
        hotplateUnitGroup.add(hpFoot);
      }
    }

    // Heavy Dark Circular Refractory Graphite Heating Plate (Provides deep dark optical contrast!)
    const hpPlateGeo = new THREE.CylinderGeometry(1.34, 1.36, 0.10, 48);
    const hpPlateMat = new THREE.MeshStandardMaterial({
      color: 0x1e293b, // Dark refractory charcoal surface
      roughness: 0.85,
      metalness: 0.20,
    });
    const hpPlate = new THREE.Mesh(hpPlateGeo, hpPlateMat);
    hpPlate.position.set(0, 0.49, 0);
    hotplateUnitGroup.add(hpPlate);

    // Polished Stainless Retaining Border Ring
    const hpBorderRing = new THREE.Mesh(new THREE.TorusGeometry(1.36, 0.025, 16, 48), polishedChromeMat);
    hpBorderRing.rotation.x = Math.PI / 2;
    hpBorderRing.position.set(0, 0.54, 0);
    hotplateUnitGroup.add(hpBorderRing);

    // Glowing Dual Concentric Heating Coils embedded into dark plate
    const coilsGroup = new THREE.Group();
    hotplateUnitGroup.add(coilsGroup);

    const coilCoilMat = new THREE.MeshStandardMaterial({
      color: 0x334155,
      emissive: 0x000000,
      roughness: 0.30,
      metalness: 0.30,
    });

    const innerCoil = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.042, 16, 36), coilCoilMat);
    innerCoil.rotation.x = Math.PI / 2;
    innerCoil.position.set(0, 0.545, 0);
    coilsGroup.add(innerCoil);

    const outerCoil = new THREE.Mesh(new THREE.TorusGeometry(1.04, 0.048, 16, 48), coilCoilMat);
    outerCoil.rotation.x = Math.PI / 2;
    outerCoil.position.set(0, 0.545, 0);
    coilsGroup.add(outerCoil);
    hotplateCoilRef.current = outerCoil; // Primary coil ref for emissive animation

    // Front Instrument Control Panel: Digital LED Temperature Display & Knobs
    const displayGeo = new THREE.PlaneGeometry(1.18, 0.36);
    const displayMat = new THREE.MeshBasicMaterial({
      map: createDigitalHotplateTexture(false),
      side: THREE.FrontSide,
    });
    const displayMesh = new THREE.Mesh(displayGeo, displayMat);
    displayMesh.position.set(0, 0.22, 1.51);
    hotplateUnitGroup.add(displayMesh);
    evapDisplayMeshRef.current = displayMesh;

    // Chrome Knurled Thermostat Temperature Dial
    const dialMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.08, 24), polishedChromeMat);
    dialMesh.rotation.x = Math.PI / 2;
    dialMesh.position.set(0.90, 0.22, 1.52);
    hotplateUnitGroup.add(dialMesh);

    // Power Rocker Switch with Status Indicator
    const switchMesh = new THREE.Mesh(
      new THREE.BoxGeometry(0.18, 0.22, 0.06),
      new THREE.MeshStandardMaterial({ color: 0x10b981, roughness: 0.2, emissive: 0x059669, emissiveIntensity: 0.6 })
    );
    switchMesh.position.set(-1.00, 0.22, 1.52);
    hotplateUnitGroup.add(switchMesh);

    // Warm Ambient Light from Heating Element
    const hpLight = new THREE.PointLight(0xff4500, 0.0, 4.2);
    hpLight.position.set(0, 0.65, 0);
    hotplateUnitGroup.add(hpLight);
    hotplateRingLightRef.current = hpLight;

    // --- B. Transparent Borosilicate Laboratory Glass Crystallizing Dish (High Clarity, High Contrast) ---
    const dishGroup = new THREE.Group();
    dishGroup.position.set(0, 0.54, 0);
    hotplateUnitGroup.add(dishGroup);

    // Flared Glass Wall (Tapered from 0.98 at base to 1.26 at top rim, height 0.52)
    const glassDishGeo = new THREE.CylinderGeometry(1.26, 0.98, 0.52, 48, 1, true);
    glassDishGeo.translate(0, 0.26, 0);
    const glassDishMesh = new THREE.Mesh(glassDishGeo, glassMat);
    dishGroup.add(glassDishMesh);

    // Flat Transparent Glass Bottom Disc
    const glassBottomGeo = new THREE.CircleGeometry(0.97, 48);
    const glassBottomMesh = new THREE.Mesh(glassBottomGeo, glassMat);
    glassBottomMesh.rotation.x = -Math.PI / 2;
    glassBottomMesh.position.set(0, 0.005, 0);
    dishGroup.add(glassBottomMesh);

    // Fire-Polished Beaded Glass Rolled Rim
    const glassRimGeo = new THREE.TorusGeometry(1.26, 0.036, 16, 48);
    const glassRimMesh = new THREE.Mesh(glassRimGeo, glassMat);
    glassRimMesh.rotation.x = Math.PI / 2;
    glassRimMesh.position.set(0, 0.52, 0);
    dishGroup.add(glassRimMesh);

    // --- C. Clear Saline Liquid Solution inside Glass Basin ---
    const saltWaterGeo = new THREE.CylinderGeometry(1.15, 0.97, 0.26, 40);
    saltWaterGeo.translate(0, 0.13, 0);
    const saltWaterMat = new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.75,
      roughness: 0.03,
      metalness: 0.05,
    });
    const saltWaterMesh = new THREE.Mesh(saltWaterGeo, saltWaterMat);
    saltWaterMesh.position.set(0, 0.01, 0);
    saltWaterMesh.visible = false;
    dishGroup.add(saltWaterMesh);
    evapLiquidRef.current = saltWaterMesh;

    // --- D. Laboratory Graduated Pouring Beaker with Saline Solution (Clear of stove: X = 2.05, radius 0.67 -> left edge 1.38 vs stove right edge 0.90) ---
    const evapPourBeaker = createBeaker(0.62);
    evapPourBeaker.position.set(2.05, 0.0, 0.25); // Upright beside hotplate with generous clearance
    evapPourBeaker.rotation.set(0, 0, 0);
    evapStation.add(evapPourBeaker);
    evapPourBeakerRef.current = evapPourBeaker;

    // Clear Saline Liquid inside Pouring Beaker
    const evapBeakerLiquidGeo = new THREE.CylinderGeometry(0.95 * 0.62, 0.93 * 0.62, 1.35 * 0.62, 32);
    evapBeakerLiquidGeo.translate(0, 0.675 * 0.62, 0);
    const evapBeakerLiquidMesh = new THREE.Mesh(evapBeakerLiquidGeo, saltWaterMat);
    evapBeakerLiquidMesh.position.set(0, 0.03, 0);
    evapPourBeaker.add(evapBeakerLiquidMesh);
    evapPourBeakerLiquidRef.current = evapBeakerLiquidMesh;

    // Dynamic Pouring Stream (From tilted beaker lip directly into center of crystallizing dish at x = -0.65)
    const evapStreamCurve = new THREE.QuadraticBezierCurve3(
      new THREE.Vector3(-0.22, 2.00, 0.10),
      new THREE.Vector3(-0.48, 1.42, 0.05),
      new THREE.Vector3(-0.65, 0.62, 0.0)
    );
    const evapStreamGeo = new THREE.TubeGeometry(evapStreamCurve, 20, 0.042, 16, false);
    const evapStreamMesh = new THREE.Mesh(evapStreamGeo, saltWaterMat);
    evapStreamMesh.visible = false;
    evapStation.add(evapStreamMesh);
    evapPourStreamRef.current = evapStreamMesh;

    // --- E. Simmering & Vigorous Boiling Bubbles (65+ Nucleating Spheres) ---
    const bubbleCount = 65;
    const bubbleGeo = new THREE.BufferGeometry();
    const bubblePos = new Float32Array(bubbleCount * 3);
    for (let i = 0; i < bubbleCount; i++) {
      const bRad = Math.random() * 0.88;
      const bAng = Math.random() * Math.PI * 2;
      bubblePos[i * 3] = Math.cos(bAng) * bRad;
      bubblePos[i * 3 + 1] = 0.02 + Math.random() * 0.22;
      bubblePos[i * 3 + 2] = Math.sin(bAng) * bRad;
    }
    bubbleGeo.setAttribute("position", new THREE.BufferAttribute(bubblePos, 3));
    const bubbleMat = new THREE.PointsMaterial({
      color: 0xe0f2fe,
      size: 0.055,
      transparent: true,
      opacity: 0.0,
    });
    const bubblePoints = new THREE.Points(bubbleGeo, bubbleMat);
    dishGroup.add(bubblePoints);
    simmerBubblesRef.current = bubblePoints;

    // --- F. Sparkling Cubic Sodium Chloride (NaCl) Halite Crystal Clusters (Stands out in vivid contrast against dark plate!) ---
    const crystalsGroup = new THREE.Group();
    crystalsGroup.position.set(0, 0.015, 0);
    crystalsGroup.visible = false;
    dishGroup.add(crystalsGroup);
    evapCrystalsGroupRef.current = crystalsGroup;

    const crystalMat = new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      roughness: 0.04,
      metalness: 0.15,
      clearcoat: 1.0,
      clearcoatRoughness: 0.04,
      transmission: 0.30,
      reflectivity: 0.95,
    });

    const cubeGeo = new THREE.BoxGeometry(0.11, 0.11, 0.11);
    // 45 Faceted Isometric Cubic Crystals arranged in natural crystalline aggregates
    for (let i = 0; i < 45; i++) {
      const c = new THREE.Mesh(cubeGeo, crystalMat);
      const angle = (i / 45) * Math.PI * 2 + (i % 3) * 0.25;
      const rad = 0.10 + Math.pow(i / 45, 0.8) * 0.76;
      c.position.set(Math.cos(angle) * rad, 0.055, Math.sin(angle) * rad);
      c.rotation.set(
        (i % 4) * (Math.PI / 4) + 0.1,
        (i % 5) * (Math.PI / 5),
        (i % 3) * (Math.PI / 6)
      );
      const sVal = 0.8 + (i % 7) * 0.14;
      c.scale.set(sVal, sVal, sVal);
      crystalsGroup.add(c);
    }

    // --- G. Volumetric Billowing Steam Vapor Mist (120+ Micro-Vapor Particles centered over dish) ---
    const steamCount = 120;
    const steamGeo = new THREE.BufferGeometry();
    const steamPos = new Float32Array(steamCount * 3);
    for (let i = 0; i < steamCount; i++) {
      steamPos[i * 3] = (Math.random() - 0.5) * 1.4;
      steamPos[i * 3 + 1] = 0.6 + Math.random() * 2.5;
      steamPos[i * 3 + 2] = (Math.random() - 0.5) * 1.4;
    }
    steamGeo.setAttribute("position", new THREE.BufferAttribute(steamPos, 3));
    const steamMat = new THREE.PointsMaterial({
      map: createVaporTexture(),
      color: 0xf0f9ff,
      size: 0.42,
      transparent: true,
      opacity: 0.0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const evapSteam = new THREE.Points(steamGeo, steamMat);
    evapSteam.position.set(0, 0.6, 0);
    hotplateUnitGroup.add(evapSteam);
    evapSteamRef.current = evapSteam;

    // ==========================================
    // 9. REAL-TIME PHYSICAL ANIMATION LOOP
    // ==========================================
    const clock = new THREE.Clock();

    const animate = () => {
      animFrameRef.current = requestAnimationFrame(animate);
      const delta = clock.getDelta();
      const elapsed = clock.getElapsedTime();
      const s = stateRefs.current;

      const activeTarget = s.activity;

      if (mixStationRef.current) mixStationRef.current.visible = activeTarget === "mystery_mix";
      if (filterStationRef.current) filterStationRef.current.visible = activeTarget === "filtration";
      if (sieveStationRef.current) sieveStationRef.current.visible = activeTarget === "sieving";
      if (evapStationRef.current) evapStationRef.current.visible = activeTarget === "evaporation";

      // 1. MYSTERY MIX ANIMATIONS
      if (activeTarget === "mystery_mix") {
        if (mixWaterMeshRef.current) {
          const targetScale = s.hasWater ? 1.0 : 0.001;
          mixWaterMeshRef.current.scale.y = THREE.MathUtils.lerp(mixWaterMeshRef.current.scale.y, targetScale, delta * 3.5);
        }

        // Pouring water flask animation
        if (pourFlaskAct1Ref.current && pourStreamAct1Ref.current) {
          const isPouring = s.hasWater && mixWaterMeshRef.current && mixWaterMeshRef.current.scale.y < 0.96;
          pourFlaskAct1Ref.current.visible = isPouring;
          pourStreamAct1Ref.current.visible = isPouring;
          if (splashRingAct1Ref.current) {
            splashRingAct1Ref.current.visible = isPouring;
            if (isPouring) {
              splashRingAct1Ref.current.scale.setScalar(1.0 + Math.sin(elapsed * 12) * 0.25);
              const rMat = splashRingAct1Ref.current.material as THREE.MeshBasicMaterial;
              rMat.opacity = 0.55 + Math.sin(elapsed * 14) * 0.2;
            }
          }
          if (isPouring) {
            pourFlaskAct1Ref.current.position.y = 2.38 + Math.sin(elapsed * 4) * 0.02;
          }
        }

        // Scoop & Falling Sand Animation when adding Sand & Stones
        if (scoopAct1Ref.current && fallingSandAct1Ref.current) {
          const isPouringSand = s.hasSand && (!mixSandMeshRef.current || mixSandMeshRef.current.scale.y < 0.92);
          scoopAct1Ref.current.visible = isPouringSand;
          const fsMat = fallingSandAct1Ref.current.material as THREE.PointsMaterial;
          fsMat.opacity = THREE.MathUtils.lerp(fsMat.opacity, isPouringSand ? 0.9 : 0.0, delta * 5.0);

          if (isPouringSand) {
            const pAttr = fallingSandAct1Ref.current.geometry.attributes.position as THREE.BufferAttribute;
            const pos = pAttr.array as Float32Array;
            for (let i = 0; i < pos.length / 3; i++) {
              pos[i * 3 + 1] -= delta * 1.5;
              if (pos[i * 3 + 1] < 0.15) {
                pos[i * 3 + 1] = 2.1;
                pos[i * 3] = (Math.random() - 0.5) * 0.35 + 0.35;
              }
            }
            pAttr.needsUpdate = true;
          }
        }

        // Sand Mound rising naturally
        if (mixSandMeshRef.current) {
          if (s.hasSand) {
            mixSandMeshRef.current.visible = true;
            mixSandMeshRef.current.scale.y = THREE.MathUtils.lerp(mixSandMeshRef.current.scale.y, 1.0, delta * 3.0);
          } else {
            mixSandMeshRef.current.scale.y = 0.001;
            mixSandMeshRef.current.visible = false;
          }
        }

        // Stones visible and settling
        if (mixStonesGroupRef.current) {
          mixStonesGroupRef.current.visible = s.hasStones;
        }

        // Stirring Rod orbital swirl & fluid vortex
        if (stirRodRef.current && s.isStirring) {
          const swirlSpeed = 8.5;
          const swirlAngle = elapsed * swirlSpeed;
          stirRodRef.current.position.x = Math.cos(swirlAngle) * 0.38;
          stirRodRef.current.position.z = Math.sin(swirlAngle) * 0.38;
          stirRodRef.current.rotation.y = swirlAngle;

          // Whirlpool meniscus dip
          if (mixMeniscusMeshRef.current) {
            mixMeniscusMeshRef.current.position.y = 1.1 + Math.sin(swirlAngle * 2) * 0.02;
          }

          // Swirl river pebbles on bottom
          pebbleMeshes.forEach((p, idx) => {
            const pAngle = swirlAngle * 0.4 + (idx / 8) * Math.PI * 2;
            p.position.x = Math.cos(pAngle) * (0.42 + (idx % 3) * 0.06);
            p.position.z = Math.sin(pAngle) * (0.42 + (idx % 3) * 0.06);
            p.position.y = (pebbleBasePos[idx]?.y ?? 0.18) + Math.sin(pAngle * 2) * 0.015;
            p.rotation.y += delta * 4;
          });

          if (mixWaterMeshRef.current) {
            const wMat = mixWaterMeshRef.current.material as THREE.MeshStandardMaterial;
            const targetColor = s.hasSand ? new THREE.Color(0x7c5835) : new THREE.Color(0x60a5fa);
            wMat.color.lerp(targetColor, delta * 2.0);
          }
        } else {
          // Return pebbles smoothly to resting position on sand bed
          pebbleMeshes.forEach((p, idx) => {
            if (pebbleBasePos[idx]) {
              p.position.x = THREE.MathUtils.lerp(p.position.x, pebbleBasePos[idx].x, delta * 3.0);
              p.position.y = THREE.MathUtils.lerp(p.position.y, pebbleBasePos[idx].y, delta * 3.0);
              p.position.z = THREE.MathUtils.lerp(p.position.z, pebbleBasePos[idx].z, delta * 3.0);
            }
          });
          if (mixMeniscusMeshRef.current) {
            mixMeniscusMeshRef.current.position.y = 1.155;
          }
          if (mixWaterMeshRef.current) {
            const wMat = mixWaterMeshRef.current.material as THREE.MeshStandardMaterial;
            wMat.color.lerp(new THREE.Color(0x38bdf8), delta * 2.0);
          }
        }
      }

      // 2. FILTRATION ANIMATIONS
      if (activeTarget === "filtration") {
        if (filterPaperRef.current) {
          filterPaperRef.current.visible = s.hasFilterPaper;
        }

        // Trapped sand residue builds up gradually with filtration progress and stays retained
        if (funnelSandRef.current) {
          const hasSandInFunnel = s.hasFilterPaper && (s.isPouringFiltration || s.filtrationProgress > 0.05);
          funnelSandRef.current.visible = hasSandInFunnel;
          const sandAccumScale = Math.min(1.0, 0.15 + s.filtrationProgress * 0.85);
          funnelSandRef.current.scale.set(sandAccumScale, sandAccumScale, sandAccumScale);
        }

        // Realistic Natural Pouring Beaker Animation in Activity 2
        // Uses horizontal gravity clipping plane so liquid stays 100% level inside glass walls,
        // deepens tilt smoothly as beaker drains, and glues parabolic stream directly to glass lip!
        if (pourBeakerAct2Ref.current && pourStreamAct2Ref.current && pourBeakerLiquidRef.current) {
          if (!s.isPouringFiltration) {
            // Resting upright on workbench bench table at (1.95, 0, 0.45)
            pourBeakerAct2Ref.current.visible = true;
            pourBeakerAct2Ref.current.position.set(1.95, 0.0, 0.45);
            pourBeakerAct2Ref.current.rotation.set(0, 0, 0);
            pourStreamAct2Ref.current.visible = false;
            if (splashRingAct2Ref.current) splashRingAct2Ref.current.visible = false;
            pourBeakerLiquidRef.current.visible = true;
            act2ClipPlane.constant = 0.90;
            filterPourAnimProgressRef.current = 0;
          } else {
            if (s.filtrationProgress < 0.98) {
              // Phase 1: Lift smoothly from bench up & over beside funnel rim (filterPourAnimProgressRef 0 -> 1)
              filterPourAnimProgressRef.current = Math.min(1.0, filterPourAnimProgressRef.current + delta * 1.45);
              const t = filterPourAnimProgressRef.current;
              const ease = t * t * (3 - 2 * t);

              // Deepen pouring tilt naturally from ~1.08 rad (62°) to ~1.68 rad (96°) as the beaker empties!
              const targetPourTilt = THREE.MathUtils.lerp(1.08, 1.68, s.filtrationProgress);
              const curTilt = ease * targetPourTilt;

              // Compensate beaker origin slightly upward/leftward as tilt deepens so lip hovers cleanly over funnel mouth
              const targetX = 1.72 - (targetPourTilt - 1.08) * 0.34;
              const targetY = 3.64 + (targetPourTilt - 1.08) * 0.72 + Math.sin(elapsed * 3.5) * 0.012;

              const curX = THREE.MathUtils.lerp(1.95, targetX, ease);
              const curY = THREE.MathUtils.lerp(0.0, targetY, ease);
              const curZ = THREE.MathUtils.lerp(0.45, 0.0, ease);

              pourBeakerAct2Ref.current.position.set(curX, curY, curZ);
              pourBeakerAct2Ref.current.rotation.set(0, 0, curTilt);
              pourBeakerAct2Ref.current.updateMatrixWorld(true);

              // Exact world coordinates of the glass pouring lip
              act2SpoutAnchor.getWorldPosition(act2SpoutWorldPos);

              // Keep horizontal muddy liquid plane flush inside glass, draining cleanly as filtration progresses!
              if (t < 0.72) {
                act2ClipPlane.constant = curY + THREE.MathUtils.lerp(0.90, 0.22, ease);
              } else {
                const pourLevel = act2SpoutWorldPos.y + 0.03 - s.filtrationProgress * 0.56;
                act2ClipPlane.constant = pourLevel;
              }
              pourBeakerLiquidRef.current.visible = s.filtrationProgress < 0.95;

              const streamRamp = THREE.MathUtils.clamp((t - 0.62) / 0.32, 0, 1);
              const endFade = THREE.MathUtils.clamp((0.98 - s.filtrationProgress) / 0.08, 0, 1);
              const streamStrength = streamRamp * endFade;
              const isPouringActive = streamStrength > 0.05;

              if (isPouringActive) {
                pourStreamAct2Ref.current.visible = true;
                updateAct2StreamGeometry(act2SpoutWorldPos, act2FunnelTargetPos, streamStrength, elapsed);
              } else {
                pourStreamAct2Ref.current.visible = false;
              }

              if (splashRingAct2Ref.current) {
                splashRingAct2Ref.current.visible = isPouringActive;
                if (isPouringActive) {
                  const srMat = splashRingAct2Ref.current.material as THREE.MeshBasicMaterial;
                  srMat.opacity = (0.45 + Math.sin(elapsed * 11) * 0.22) * streamStrength;
                  const srScale = 0.85 + Math.sin(elapsed * 9) * 0.22;
                  splashRingAct2Ref.current.scale.set(srScale, srScale, srScale);
                }
              }
            } else {
              // Filtration complete: smoothly tilt upright & return empty beaker back down to workbench
              filterPourAnimProgressRef.current = Math.max(0.0, filterPourAnimProgressRef.current - delta * 1.6);
              const t = filterPourAnimProgressRef.current;
              const ease = t * t * (3 - 2 * t);

              pourBeakerAct2Ref.current.position.set(
                THREE.MathUtils.lerp(1.95, 1.52, ease),
                THREE.MathUtils.lerp(0.0, 4.06, ease),
                THREE.MathUtils.lerp(0.45, 0.0, ease)
              );
              pourBeakerAct2Ref.current.rotation.set(0, 0, ease * 1.68);
              pourStreamAct2Ref.current.visible = false;
              if (splashRingAct2Ref.current) splashRingAct2Ref.current.visible = false;
              pourBeakerLiquidRef.current.visible = false;
            }
          }
        }

        // Clear filtrate rising in lower beaker
        if (filteredLiquidMeshRef.current) {
          const targetFiltrateScale = Math.max(0.001, s.filtrationProgress * 0.9);
          filteredLiquidMeshRef.current.scale.y = THREE.MathUtils.lerp(filteredLiquidMeshRef.current.scale.y, targetFiltrateScale, delta * 3.0);
        }

        // Concentric ripples on clear filtrate surface
        if (filterRippleMeshRef.current) {
          if (s.isPouringFiltration && s.filtrationProgress < 1.0) {
            const rMat = filterRippleMeshRef.current.material as THREE.MeshBasicMaterial;
            rMat.opacity = 0.5 + Math.sin(elapsed * 8) * 0.3;
            const rScale = 0.8 + Math.sin(elapsed * 6) * 0.2;
            filterRippleMeshRef.current.scale.set(rScale, rScale, rScale);
            filterRippleMeshRef.current.position.y = 0.04 + s.filtrationProgress * 0.82;
          } else {
            (filterRippleMeshRef.current.material as THREE.MeshBasicMaterial).opacity = 0.0;
          }
        }

        // Dripping Liquid Droplet from Funnel Stem Tip (Starts at stem tip y = 1.25)
        if (filterDripMeshRef.current) {
          if (s.isPouringFiltration && s.filtrationProgress < 1.0) {
            filterDripMeshRef.current.visible = true;
            filterDripMeshRef.current.position.y -= delta * 3.2;
            const currentSurfaceY = 0.04 + s.filtrationProgress * 0.82;
            if (filterDripMeshRef.current.position.y < currentSurfaceY) {
              filterDripMeshRef.current.position.y = 1.25;
            }
          } else {
            filterDripMeshRef.current.visible = false;
          }
        }
      }

      // 3. SIEVING ANIMATIONS
      if (activeTarget === "sieving") {
        // Pouring Bowl Animation: rests properly on front-right bench, lifts and dumps with left tilt + pouring stream, then returns to bench
        if (sievePourScoopRef.current) {
          if (!s.isSieveLoaded) {
            // Resting upright on laboratory bench in front-right with HEAPING MATTER visible!
            sievePourScoopRef.current.visible = true;
            sievePourScoopRef.current.position.set(1.75, 0.14, 0.90);
            sievePourScoopRef.current.rotation.set(0, 0, 0);
            sieveScoopAnimProgressRef.current = 0;
            if (sievePourBowlContentsRef.current) {
              sievePourBowlContentsRef.current.visible = true;
              sievePourBowlContentsRef.current.scale.set(1, 1, 1);
            }
            if (sievePourStreamRef.current) {
              sievePourStreamRef.current.visible = false;
            }
            if (sieveStonesRef.current) sieveStonesRef.current.visible = false;
            if (sieveSandTopRef.current) sieveSandTopRef.current.visible = false;
          } else {
            if (sieveScoopAnimProgressRef.current < 1.0) {
              sieveScoopAnimProgressRef.current += delta * 0.75;
              const t = Math.min(1.0, sieveScoopAnimProgressRef.current);

              if (t < 0.35) {
                // Phase 1: Lift from bench and glide inward over the upper sieve bowl (Matter stays heaping full!)
                const subT = t / 0.35;
                const easeIn = subT * subT * (3 - 2 * subT);
                sievePourScoopRef.current.position.set(
                  THREE.MathUtils.lerp(1.75, 0.95, easeIn),
                  THREE.MathUtils.lerp(0.14, 2.30, easeIn),
                  THREE.MathUtils.lerp(0.90, 0.25, easeIn)
                );
                sievePourScoopRef.current.rotation.set(0, 0, 0);
                if (sievePourStreamRef.current) sievePourStreamRef.current.visible = false;
                if (sievePourBowlContentsRef.current) sievePourBowlContentsRef.current.visible = true;
              } else if (t < 0.65) {
                // Phase 2: Tilt counter-clockwise towards sieve center (+Z rotation) and dump!
                const subT = (t - 0.35) / 0.3;
                const tiltAngle = Math.sin(subT * Math.PI) * 1.08; // Up to +62 degrees towards sieve center (x=0)
                sievePourScoopRef.current.position.set(0.95, 2.30, 0.25);
                sievePourScoopRef.current.rotation.set(0, 0, tiltAngle);

                // Show pouring stream while tilted
                if (sievePourStreamRef.current) {
                  sievePourStreamRef.current.visible = subT > 0.10 && subT < 0.90;
                  if (sievePourStreamRef.current.visible) {
                    sievePourStreamRef.current.scale.y = Math.sin(subT * Math.PI);
                  }
                }

                // Smoothly drain contents into spout as tilt peaks
                if (sievePourBowlContentsRef.current) {
                  const remainScale = Math.max(0.05, 1.0 - subT * 1.6);
                  sievePourBowlContentsRef.current.scale.set(remainScale, remainScale, remainScale);
                  if (subT > 0.6) sievePourBowlContentsRef.current.visible = false;
                }

                // When dump reaches apex, stones and sand appear inside sieve!
                if (subT > 0.42) {
                  if (sieveStonesRef.current) sieveStonesRef.current.visible = true;
                  if (sieveSandTopRef.current) sieveSandTopRef.current.visible = true;
                }
              } else {
                // Phase 3: Glide smoothly back down to its resting place on the bench table
                const subT = (t - 0.65) / 0.35;
                const easeOut = subT * subT * (3 - 2 * subT);
                sievePourScoopRef.current.position.set(
                  THREE.MathUtils.lerp(0.95, 1.75, easeOut),
                  THREE.MathUtils.lerp(2.30, 0.14, easeOut),
                  THREE.MathUtils.lerp(0.25, 0.90, easeOut)
                );
                sievePourScoopRef.current.rotation.set(0, 0, 0);
                if (sievePourStreamRef.current) sievePourStreamRef.current.visible = false;
                if (sievePourBowlContentsRef.current) sievePourBowlContentsRef.current.visible = false;
              }
            } else {
              // Once dumped, sits resting empty on the bench table!
              sievePourScoopRef.current.position.set(1.75, 0.14, 0.90);
              sievePourScoopRef.current.rotation.set(0, 0, 0);
              if (sievePourBowlContentsRef.current) {
                sievePourBowlContentsRef.current.visible = false;
              }
              if (sievePourStreamRef.current) {
                sievePourStreamRef.current.visible = false;
              }
              if (sieveStonesRef.current) sieveStonesRef.current.visible = true;
              if (sieveSandTopRef.current) sieveSandTopRef.current.visible = s.sievingProgress < 0.99;
            }
          }
        }

        // Stones in upper sieve bowl: directly visible once poured
        if (sieveStonesRef.current) {
          const isPoured = s.isSieveLoaded && (sieveScoopAnimProgressRef.current >= 0.42 || sieveScoopAnimProgressRef.current === 0 && s.isSieveLoaded);
          sieveStonesRef.current.visible = isPoured;
        }

        // Sand in upper sieve bowl: clearly visible once poured, thins and drains away during sieving
        if (sieveSandTopRef.current) {
          const isPoured = s.isSieveLoaded && (sieveScoopAnimProgressRef.current >= 0.42 || sieveScoopAnimProgressRef.current === 0 && s.isSieveLoaded);
          sieveSandTopRef.current.visible = isPoured && s.sievingProgress < 0.99;
          const remainingSand = Math.max(0.001, 1.0 - s.sievingProgress);
          sieveSandTopRef.current.scale.y = remainingSand;
        }

        // Sand on bottom plate: clearly accumulating in plain sight on the white plate!
        if (sieveSandBottomRef.current) {
          const sandPlateGroup = sieveSandBottomRef.current.parent;
          if (sandPlateGroup) {
            sandPlateGroup.visible = s.sievingProgress > 0.005;
          }
          const p = s.sievingProgress;
          if (p > 0.005) {
            const radScale = Math.min(1.0, 0.35 + p * 0.65);
            const heightScale = Math.min(1.0, 0.15 + p * 0.85);
            sieveSandBottomRef.current.scale.set(radScale, heightScale, radScale);
          } else {
            sieveSandBottomRef.current.scale.set(0.001, 0.001, 0.001);
          }
        }

        // Horizontal and orbital harmonic sieve shaking
        if (sieveMeshGroupRef.current) {
          if (s.isShakingSieve) {
            const shakeX = Math.sin(elapsed * 26.0) * 0.14;
            const shakeZ = Math.cos(elapsed * 26.0) * 0.08;
            const tapY = 1.65 + Math.abs(Math.sin(elapsed * 52.0)) * 0.02;
            const rollZ = Math.sin(elapsed * 26.0) * 0.02;

            sieveMeshGroupRef.current.position.set(shakeX, tapY, shakeZ);
            sieveMeshGroupRef.current.rotation.z = rollZ;

            if (sieveSpringsRef.current) {
              sieveSpringsRef.current.scale.y = 1.0 + Math.sin(elapsed * 26.0) * 0.08;
            }

            // Real physical stone bouncing & tumbling on the wire mesh inside the bowl
            sievePebbleMeshes.forEach((stone, idx) => {
              const base = stone.userData.basePos || [0, 0, 0];
              const baseR = stone.userData.baseRot || [0, 0, 0];
              const bounce = Math.abs(Math.sin(elapsed * 28.0 + idx * 0.9)) * 0.045;
              stone.position.y = base[1] + bounce;
              stone.rotation.x = baseR[0] + Math.sin(elapsed * 22.0 + idx) * 0.14;
              stone.rotation.z = baseR[2] + Math.cos(elapsed * 24.0 + idx) * 0.14;
            });
          } else {
            sieveMeshGroupRef.current.position.x = THREE.MathUtils.lerp(sieveMeshGroupRef.current.position.x, 0, delta * 6.0);
            sieveMeshGroupRef.current.position.y = THREE.MathUtils.lerp(sieveMeshGroupRef.current.position.y, 1.65, delta * 6.0);
            sieveMeshGroupRef.current.position.z = THREE.MathUtils.lerp(sieveMeshGroupRef.current.position.z, 0, delta * 6.0);
            sieveMeshGroupRef.current.rotation.z = THREE.MathUtils.lerp(sieveMeshGroupRef.current.rotation.z, 0, delta * 6.0);

            if (sieveSpringsRef.current) {
              sieveSpringsRef.current.scale.y = THREE.MathUtils.lerp(sieveSpringsRef.current.scale.y, 1.0, delta * 5.0);
            }

            sievePebbleMeshes.forEach((stone) => {
              const base = stone.userData.basePos || [0, 0, 0];
              const baseR = stone.userData.baseRot || [0, 0, 0];
              stone.position.y = THREE.MathUtils.lerp(stone.position.y, base[1], delta * 5.0);
              stone.rotation.x = THREE.MathUtils.lerp(stone.rotation.x, baseR[0], delta * 5.0);
              stone.rotation.z = THREE.MathUtils.lerp(stone.rotation.z, baseR[2], delta * 5.0);
            });
          }
        }

        // Showering Falling Sand Particles Stream (from bottom of sieve at y=1.45 down into bottom plate at y=0.36)
        if (sieveFallingSandRef.current) {
          const sMat = sieveFallingSandRef.current.material as THREE.PointsMaterial;
          const isFalling = s.isShakingSieve && s.sievingProgress < 1.0;
          sMat.opacity = THREE.MathUtils.lerp(sMat.opacity, isFalling ? 0.95 : 0.0, delta * 5.0);

          if (isFalling) {
            const pAttr = sieveFallingSandRef.current.geometry.attributes.position as THREE.BufferAttribute;
            const pos = pAttr.array as Float32Array;
            for (let i = 0; i < pos.length / 3; i++) {
              pos[i * 3 + 1] -= delta * 1.5;
              if (pos[i * 3 + 1] < 0.36) {
                pos[i * 3 + 1] = 1.42;
                pos[i * 3] = (Math.random() - 0.5) * 1.6;
                pos[i * 3 + 2] = (Math.random() - 0.5) * 1.6;
              }
            }
            pAttr.needsUpdate = true;
          }
        }
      }

      // 4. EVAPORATION & SALT CRYSTALLIZATION (Modern Digital Station & High-Contrast Transparent Dish)
      if (activeTarget === "evaporation") {
        // Pouring Saline Solution Beaker Animation (Rests clearly beside stove at X=2.05, Z=0.25 with zero overlap)
        if (evapPourBeakerRef.current && evapPourStreamRef.current && evapPourBeakerLiquidRef.current) {
          if (!s.hasSaltSolution) {
            // Resting upright beside hotplate on workbench table
            evapPourBeakerRef.current.visible = true;
            evapPourBeakerRef.current.position.set(2.05, 0.0, 0.25);
            evapPourBeakerRef.current.rotation.set(0, 0, 0);
            evapPourStreamRef.current.visible = false;
            evapPourBeakerLiquidRef.current.visible = true;
            evapPourBeakerLiquidRef.current.scale.set(1, 1, 1);
            evapPourAnimProgressRef.current = 0;
          } else {
            if (evapPourAnimProgressRef.current < 1.0) {
              evapPourAnimProgressRef.current += delta * 0.85;
              const pt = Math.min(1.0, evapPourAnimProgressRef.current);

              if (pt < 0.35) {
                // Lift smoothly from bench up and over towards dish right rim
                const subT = pt / 0.35;
                const easeIn = subT * subT * (3 - 2 * subT);
                evapPourBeakerRef.current.position.set(
                  THREE.MathUtils.lerp(2.05, 1.15, easeIn),
                  THREE.MathUtils.lerp(0.0, 1.85, easeIn),
                  THREE.MathUtils.lerp(0.25, 0.10, easeIn)
                );
                evapPourBeakerRef.current.rotation.set(0, 0, 0);
                evapPourStreamRef.current.visible = false;
              } else if (pt < 0.68) {
                // Tilt counter-clockwise (+Z) so pouring lip arcs cleanly above dish at x = -0.65
                const subT = (pt - 0.35) / 0.33;
                const tiltAngle = Math.sin(subT * Math.PI) * 0.95;
                evapPourBeakerRef.current.position.set(1.15, 1.85, 0.10);
                evapPourBeakerRef.current.rotation.set(0.06, -0.04, tiltAngle);

                evapPourStreamRef.current.visible = subT > 0.15 && subT < 0.85;

                // Drain beaker fluid smoothly
                const remain = Math.max(0.05, 1.0 - subT * 1.5);
                evapPourBeakerLiquidRef.current.scale.y = remain;
              } else {
                // Return empty beaker smoothly to its resting spot beside the stove
                const subT = (pt - 0.68) / 0.32;
                const easeOut = subT * subT * (3 - 2 * subT);
                evapPourBeakerRef.current.position.set(
                  THREE.MathUtils.lerp(1.15, 2.05, easeOut),
                  THREE.MathUtils.lerp(1.85, 0.0, easeOut),
                  THREE.MathUtils.lerp(0.10, 0.25, easeOut)
                );
                evapPourBeakerRef.current.rotation.set(0, 0, 0);
                evapPourStreamRef.current.visible = false;
                evapPourBeakerLiquidRef.current.visible = false;
              }
            } else {
              evapPourBeakerRef.current.position.set(2.05, 0.0, 0.25);
              evapPourBeakerRef.current.rotation.set(0, 0, 0);
              evapPourStreamRef.current.visible = false;
              evapPourBeakerLiquidRef.current.visible = false;
            }
          }
        }

        // Digital Hotplate Heating Element Glow & LCD Display Update (only regenerate texture on state change)
        if (hotplateRingLightRef.current && hotplateCoilRef.current) {
          const isBoiling = s.isEvaporating;
          const glow = isBoiling ? 0.80 + Math.sin(elapsed * 6) * 0.15 : 0.0;
          const mat = hotplateCoilRef.current.material as THREE.MeshStandardMaterial;
          mat.emissive.setHex(0xff3b30);
          mat.emissiveIntensity = THREE.MathUtils.lerp(mat.emissiveIntensity, glow * 2.5, delta * 3.5);
          hotplateRingLightRef.current.intensity = THREE.MathUtils.lerp(hotplateRingLightRef.current.intensity, glow * 3.2, delta * 3.5);

          if (evapDisplayMeshRef.current && lastEvapBoilingRef.current !== isBoiling) {
            lastEvapBoilingRef.current = isBoiling;
            const dispMat = evapDisplayMeshRef.current.material as THREE.MeshBasicMaterial;
            if (dispMat.map) {
              dispMat.map.dispose();
            }
            dispMat.map = createDigitalHotplateTexture(isBoiling);
            dispMat.needsUpdate = true;
          }
        }

        // Liquid inside transparent glass crystallizing basin
        if (evapLiquidRef.current) {
          const isPourFinished = evapPourAnimProgressRef.current > 0.45 || (s.hasSaltSolution && evapPourAnimProgressRef.current === 0);
          evapLiquidRef.current.visible = s.hasSaltSolution && isPourFinished && s.evaporationProgress < 0.99;
          const remainWater = Math.max(0.001, 1.0 - s.evaporationProgress);
          evapLiquidRef.current.scale.y = remainWater;
        }

        // Simmering boiling bubbles (65+ chaotic boiling micro-spheres)
        if (simmerBubblesRef.current) {
          const bMat = simmerBubblesRef.current.material as THREE.PointsMaterial;
          const isBubbling = s.isEvaporating && s.evaporationProgress < 0.96;
          bMat.opacity = THREE.MathUtils.lerp(bMat.opacity, isBubbling ? 0.85 : 0.0, delta * 3.0);
          if (isBubbling) {
            const bAttr = simmerBubblesRef.current.geometry.attributes.position as THREE.BufferAttribute;
            const bPos = bAttr.array as Float32Array;
            for (let i = 0; i < bPos.length / 3; i++) {
              bPos[i * 3 + 1] += delta * 0.65;
              bPos[i * 3] += (Math.random() - 0.5) * delta * 0.15;
              bPos[i * 3 + 2] += (Math.random() - 0.5) * delta * 0.15;
              if (bPos[i * 3 + 1] > 0.24) {
                bPos[i * 3 + 1] = 0.02;
                const bRad = Math.random() * 0.88;
                const bAng = Math.random() * Math.PI * 2;
                bPos[i * 3] = Math.cos(bAng) * bRad;
                bPos[i * 3 + 2] = Math.sin(bAng) * bRad;
              }
            }
            bAttr.needsUpdate = true;
          }
        }

        // Sparkling Cubic Halite (NaCl) Salt Crystals: Precipitates & grows in vivid contrast against dark plate!
        if (evapCrystalsGroupRef.current) {
          const hasCrystals = s.hasSaltSolution && s.evaporationProgress > 0.28;
          evapCrystalsGroupRef.current.visible = hasCrystals;
          if (hasCrystals) {
            const crystalGrowth = Math.min(1.0, (s.evaporationProgress - 0.28) * 1.45);
            evapCrystalsGroupRef.current.scale.set(crystalGrowth, crystalGrowth, crystalGrowth);
          }
        }

        // Volumetric Billowing Steam Particles
        if (evapSteamRef.current) {
          const sMat = evapSteamRef.current.material as THREE.PointsMaterial;
          const isSteaming = s.isEvaporating && s.evaporationProgress < 0.98;
          sMat.opacity = THREE.MathUtils.lerp(sMat.opacity, isSteaming ? 0.75 : 0.0, delta * 3.0);

          if (isSteaming) {
            const pAttr = evapSteamRef.current.geometry.attributes.position as THREE.BufferAttribute;
            const pos = pAttr.array as Float32Array;
            for (let i = 0; i < pos.length / 3; i++) {
              pos[i * 3 + 1] += delta * 1.6;
              pos[i * 3] += (Math.random() - 0.5) * delta * 0.30;
              pos[i * 3 + 2] += (Math.random() - 0.5) * delta * 0.30;
              if (pos[i * 3 + 1] > 2.8) {
                pos[i * 3 + 1] = 0.6;
                pos[i * 3] = (Math.random() - 0.5) * 1.2;
                pos[i * 3 + 2] = (Math.random() - 0.5) * 1.2;
              }
            }
            pAttr.needsUpdate = true;
          }
        }
      }

      // Dynamic camera framing tailored for each activity (Clear, high-angle viewing into dishes & bowls!)
      let targetCamX = 0;
      let targetCamY = 2.35;
      let targetCamZ = 7.6;
      let targetLookY = 1.75;

      if (activeTarget === "filtration") {
        targetCamX = 0.22;
        targetCamY = 2.55;
        targetCamZ = 8.40;
        targetLookY = 2.00;
      } else if (activeTarget === "sieving") {
        targetCamY = 3.35;
        targetCamZ = 5.85;
        targetLookY = 1.05;
      } else if (activeTarget === "evaporation") {
        targetCamX = 0.18;
        targetCamY = 2.85;
        targetCamZ = 6.85;
        targetLookY = 0.85;
      }

      camera.position.x = THREE.MathUtils.lerp(camera.position.x, targetCamX, delta * 3.5);
      camera.position.y = THREE.MathUtils.lerp(camera.position.y, targetCamY, delta * 3.5);
      camera.position.z = THREE.MathUtils.lerp(camera.position.z, targetCamZ, delta * 3.5);
      camera.lookAt(camera.position.x, targetLookY, 0);

      // Render Scene
      renderer.render(scene, camera);
    };

    animFrameRef.current = requestAnimationFrame(animate);

    // Resize handler
    const handleResize = () => {
      if (!container || !rendererRef.current || !cameraRef.current) return;
      const w = container.clientWidth || 800;
      const h = container.clientHeight || 500;
      cameraRef.current.aspect = w / h;
      cameraRef.current.updateProjectionMatrix();
      rendererRef.current.setSize(w, h);
    };
    window.addEventListener("resize", handleResize);

    return () => {
      window.removeEventListener("resize", handleResize);
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
      if (rendererRef.current) {
        rendererRef.current.dispose();
        if (container.contains(rendererRef.current.domElement)) {
          container.removeChild(rendererRef.current.domElement);
        }
      }
    };
  }, []);

  return (
    <div
      ref={mountRef}
      className="relative w-full h-full min-h-0 select-none cursor-grab active:cursor-grabbing overflow-hidden"
    />
  );
};
