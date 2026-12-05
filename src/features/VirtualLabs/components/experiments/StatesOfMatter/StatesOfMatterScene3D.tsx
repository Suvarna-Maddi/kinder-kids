// StatesOfMatterScene3D.tsx
// High-Fidelity, Studio-Grade 3D Laboratory Simulation for "The Three States of Matter" (Experiment 02)
// Designed for pristine visuals: Clean white lab lighting, focused per-activity equipment,
// continuous natural physical transitions, and zero visual clutter.

import React, { useEffect, useRef } from "react";
import * as THREE from "three";
import { ActivityId, PhysicalState } from "./StatesOfMatterDefinitions";

export interface StatesOfMatterScene3DProps {
  activity: ActivityId;
  temperature: number; // in °C
  physicalState: PhysicalState;
  meltingProgress: number; // 0 to 1
  freezingProgress: number; // 0 to 1
  evaporationProgress: number; // 0 to 1
  condensationProgress: number; // 0 to 1
  waterLevel: number; // 0 to 1
  iceCubesInBeaker: number; // 0 to 3
  beakerOnPlate: boolean;
  beakerInFreezer: boolean;
  coolPlateInPosition: boolean;
  isHeating: boolean;
  isCooling: boolean;
  activeParticleState: "solid" | "liquid" | "gas";
  isParticlePaused: boolean;
  onPickIceCube?: () => void;
  onToggleHeat?: () => void;
  onToggleCool?: () => void;
}

export const StatesOfMatterScene3D: React.FC<StatesOfMatterScene3DProps> = ({
  activity,
  temperature,
  physicalState,
  meltingProgress,
  freezingProgress,
  evaporationProgress,
  condensationProgress,
  waterLevel,
  iceCubesInBeaker,
  beakerOnPlate,
  beakerInFreezer,
  coolPlateInPosition,
  isHeating,
  isCooling,
  activeParticleState,
  isParticlePaused,
}) => {
  const mountRef = useRef<HTMLDivElement>(null);

  // Three.js Core Refs
  const sceneRef = useRef<THREE.Scene | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const animFrameRef = useRef<number | null>(null);

  // Visual Meshes Refs
  const beakerGroupRef = useRef<THREE.Group | null>(null);
  const liquidMeshRef = useRef<THREE.Mesh | null>(null);
  const iceGroupRef = useRef<THREE.Group | null>(null);
  const hotplateRingLightRef = useRef<THREE.PointLight | null>(null);
  const hotplateRingMeshRef = useRef<THREE.Mesh | null>(null);
  const chillerRingLightRef = useRef<THREE.PointLight | null>(null);
  const steamParticlesRef = useRef<THREE.Points | null>(null);
  const coolPlateMeshRef = useRef<THREE.Mesh | null>(null);
  const condensationDropletsRef = useRef<THREE.Points | null>(null);
  const particleChamberRef = useRef<THREE.Group | null>(null);
  const particleInstancesRef = useRef<THREE.InstancedMesh | null>(null);

  // Particle positions & velocities for microscopic mode
  const particleVelocitiesRef = useRef<{ x: number; y: number; z: number }[]>([]);
  const particleBasePosRef = useRef<{ x: number; y: number; z: number }[]>([]);

  // Synchronized Mutable State Ref
  const stateRefs = useRef({
    activity,
    temperature,
    physicalState,
    meltingProgress,
    freezingProgress,
    evaporationProgress,
    condensationProgress,
    waterLevel,
    iceCubesInBeaker,
    beakerOnPlate,
    beakerInFreezer,
    coolPlateInPosition,
    isHeating,
    isCooling,
    activeParticleState,
    isParticlePaused,
  });

  useEffect(() => {
    stateRefs.current = {
      activity,
      temperature,
      physicalState,
      meltingProgress,
      freezingProgress,
      evaporationProgress,
      condensationProgress,
      waterLevel,
      iceCubesInBeaker,
      beakerOnPlate,
      beakerInFreezer,
      coolPlateInPosition,
      isHeating,
      isCooling,
      activeParticleState,
      isParticlePaused,
    };
  }, [
    activity,
    temperature,
    physicalState,
    meltingProgress,
    freezingProgress,
    evaporationProgress,
    condensationProgress,
    waterLevel,
    iceCubesInBeaker,
    beakerOnPlate,
    beakerInFreezer,
    coolPlateInPosition,
    isHeating,
    isCooling,
    activeParticleState,
    isParticlePaused,
  ]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth || 800;
    const height = container.clientHeight || 500;

    // 1. Scene & Camera Setup (Clean studio laboratory view)
    const scene = new THREE.Scene();
    sceneRef.current = scene;

    const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 50);
    camera.position.set(0, 2.2, 5.8);
    camera.lookAt(0, 1.15, 0);
    cameraRef.current = camera;

    // 2. High-Performance Antialiased WebGL Renderer
    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: "high-performance",
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    container.appendChild(renderer.domElement);
    rendererRef.current = renderer;

    // 3. Studio Laboratory Lighting Setup (Clean, optical CRI 95+ lighting)
    const ambientLight = new THREE.AmbientLight(0xffffff, 1.5);
    scene.add(ambientLight);

    const keyLight = new THREE.DirectionalLight(0xffffff, 2.2);
    keyLight.position.set(3.5, 7.0, 4.5);
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0xf1f5f9, 1.2);
    fillLight.position.set(-4.5, 3.5, 3.5);
    scene.add(fillLight);

    const rimLight = new THREE.DirectionalLight(0x93c5fd, 1.4);
    rimLight.position.set(0.0, 4.5, -3.5);
    scene.add(rimLight);

    // ==========================================
    // 4. CLEAN LABORATORY PEDESTAL / WORKBENCH
    // ==========================================
    const benchGeo = new THREE.CylinderGeometry(2.4, 2.5, 0.18, 48);
    const benchMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.15,
      metalness: 0.05,
    });
    const bench = new THREE.Mesh(benchGeo, benchMat);
    bench.position.set(0, -0.09, 0);
    scene.add(bench);

    // Sub-rim for bench
    const subRimGeo = new THREE.TorusGeometry(2.4, 0.03, 16, 48);
    const subRimMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.8, roughness: 0.2 });
    const subRim = new THREE.Mesh(subRimGeo, subRimMat);
    subRim.rotation.x = Math.PI / 2;
    subRim.position.set(0, 0, 0);
    scene.add(subRim);

    // ==========================================
    // 5. THERMAL HOTPLATE / CHILLER BASE
    // ==========================================
    const hotplateGroup = new THREE.Group();
    hotplateGroup.position.set(0, 0, 0);
    scene.add(hotplateGroup);

    // Hotplate Ceramic Housing
    const hpBaseGeo = new THREE.CylinderGeometry(1.5, 1.55, 0.22, 40);
    const hpBaseMat = new THREE.MeshStandardMaterial({
      color: 0x1e293b, // Matte slate
      roughness: 0.35,
      metalness: 0.3,
    });
    const hpBase = new THREE.Mesh(hpBaseGeo, hpBaseMat);
    hpBase.position.set(0, 0.11, 0);
    hotplateGroup.add(hpBase);

    // Polished Silver Rim
    const hpRimGeo = new THREE.TorusGeometry(1.5, 0.035, 16, 40);
    const hpRimMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.9, roughness: 0.1 });
    const hpRim = new THREE.Mesh(hpRimGeo, hpRimMat);
    hpRim.rotation.x = Math.PI / 2;
    hpRim.position.set(0, 0.22, 0);
    hotplateGroup.add(hpRim);

    // Glowing Heating Coil Ring (Warm Amber/Red when active)
    const coilGeo = new THREE.TorusGeometry(1.15, 0.05, 16, 40);
    const coilMat = new THREE.MeshStandardMaterial({
      color: 0x334155,
      emissive: 0x000000,
      emissiveIntensity: 0.0,
      roughness: 0.3,
    });
    const coilMesh = new THREE.Mesh(coilGeo, coilMat);
    coilMesh.rotation.x = Math.PI / 2;
    coilMesh.position.set(0, 0.225, 0);
    hotplateGroup.add(coilMesh);
    hotplateRingMeshRef.current = coilMesh;

    // Thermal Light
    const hpLight = new THREE.PointLight(0xff4500, 0.0, 3.5);
    hpLight.position.set(0, 0.35, 0);
    hotplateGroup.add(hpLight);
    hotplateRingLightRef.current = hpLight;

    // Chilling Light (for Activity 2 Freezing)
    const chillLight = new THREE.PointLight(0x0ea5e9, 0.0, 3.5);
    chillLight.position.set(0, 0.35, 0);
    hotplateGroup.add(chillLight);
    chillerRingLightRef.current = chillLight;

    // ==========================================
    // 6. PRISTINE BOROSILICATE GLASS BEAKER
    // ==========================================
    const beakerGroup = new THREE.Group();
    beakerGroup.position.set(0, 0.22, 0); // Sits cleanly on the thermal base
    beakerGroupRef.current = beakerGroup;
    scene.add(beakerGroup);

    // Optical Borosilicate Glass Material
    const glassMaterial = new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      transmission: 0.88,
      opacity: 0.35,
      transparent: true,
      roughness: 0.04,
      metalness: 0.0,
      ior: 1.5,
      thickness: 0.22,
      specularIntensity: 1.0,
      clearcoat: 1.0,
      clearcoatRoughness: 0.02,
      depthWrite: false,
      side: THREE.DoubleSide,
    });

    // Beaker Cylinder Body
    const beakerGeo = new THREE.CylinderGeometry(1.22, 1.15, 2.4, 48, 1, true);
    const beakerOuter = new THREE.Mesh(beakerGeo, glassMaterial);
    beakerOuter.position.set(0, 1.2, 0);
    beakerOuter.renderOrder = 10;
    beakerGroup.add(beakerOuter);

    // Solid Glass Base
    const beakerBaseGeo = new THREE.CylinderGeometry(1.15, 1.15, 0.08, 48);
    const beakerBase = new THREE.Mesh(beakerBaseGeo, glassMaterial);
    beakerBase.position.set(0, 0.04, 0);
    beakerBase.renderOrder = 9;
    beakerGroup.add(beakerBase);

    // Curved Polished Glass Rim Lip
    const rimGeo = new THREE.TorusGeometry(1.22, 0.045, 16, 48);
    const rim = new THREE.Mesh(rimGeo, glassMaterial);
    rim.rotation.x = Math.PI / 2;
    rim.position.set(0, 2.4, 0);
    rim.renderOrder = 11;
    beakerGroup.add(rim);

    // Realistic Pour Spout on top-left lip
    const spoutGeo = new THREE.CylinderGeometry(0.18, 0.04, 0.25, 16, 1, true, -Math.PI * 0.5, Math.PI);
    const spout = new THREE.Mesh(spoutGeo, glassMaterial);
    spout.position.set(-1.24, 2.41, 0.22);
    spout.rotation.set(0.35, 0.45, -0.65);
    spout.renderOrder = 11;
    beakerGroup.add(spout);

    // Authentic High-Resolution Scale Markings Decal
    const scaleCanvas = document.createElement("canvas");
    scaleCanvas.width = 1024;
    scaleCanvas.height = 1024;
    const sCtx = scaleCanvas.getContext("2d");
    if (sCtx) {
      sCtx.clearRect(0, 0, 1024, 1024);
      sCtx.fillStyle = "#000000";
      sCtx.strokeStyle = "#000000";

      // 1. Vertical ruler line
      const rulerX = 480;
      const topY = 240;
      const bottomY = 740;
      sCtx.lineWidth = 4.5;
      sCtx.beginPath();
      sCtx.moveTo(rulerX, topY);
      sCtx.lineTo(rulerX, bottomY);
      sCtx.stroke();

      // 2. Horizontal tick marks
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

      // Left Capacity Text "250ml"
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

    const markingsGeo = new THREE.CylinderGeometry(1.226, 1.156, 2.4, 48, 1, true, -0.38 * Math.PI, 0.76 * Math.PI);
    const markingsMesh = new THREE.Mesh(markingsGeo, markingsMat);
    markingsMesh.position.set(0, 1.2, 0);
    markingsMesh.renderOrder = 20;
    beakerGroup.add(markingsMesh);

    // ==========================================
    // 7. LIQUID WATER COLUMN INSIDE BEAKER
    // ==========================================
    const liquidGeo = new THREE.CylinderGeometry(1.1, 1.1, 1.0, 48);
    liquidGeo.translate(0, 0.5, 0); // Anchor from bottom
    const liquidMat = new THREE.MeshStandardMaterial({
      color: 0x38bdf8, // Pure transparent cyan-blue water
      roughness: 0.08,
      metalness: 0.02,
      transparent: true,
      opacity: 0.88,
      depthWrite: true,
    });
    const liquidMesh = new THREE.Mesh(liquidGeo, liquidMat);
    liquidMesh.position.set(0, 0.05, 0);
    liquidMesh.scale.set(1, 0.001, 1);
    liquidMesh.renderOrder = 2;
    beakerGroup.add(liquidMesh);
    liquidMeshRef.current = liquidMesh;

    // Liquid Top Meniscus (Reflective Surface)
    const meniscusGeo = new THREE.CircleGeometry(1.1, 48);
    const meniscusMat = new THREE.MeshStandardMaterial({
      color: 0x7dd3fc,
      roughness: 0.04,
      metalness: 0.02,
      transparent: true,
      opacity: 0.9,
      side: THREE.DoubleSide,
    });
    const meniscus = new THREE.Mesh(meniscusGeo, meniscusMat);
    meniscus.rotation.x = -Math.PI / 2;
    meniscus.position.set(0, 1.0, 0);
    liquidMesh.add(meniscus);

    // ==========================================
    // 8. REALISTIC FROSTED ICE CUBES
    // ==========================================
    const iceGroup = new THREE.Group();
    iceGroup.position.set(0, 0.08, 0);
    beakerGroup.add(iceGroup);
    iceGroupRef.current = iceGroup;

    // Optical Ice Material (Translucent, frosted, refractive scatter)
    const iceMaterial = new THREE.MeshPhysicalMaterial({
      color: 0xe0f2fe,
      transmission: 0.85,
      opacity: 0.92,
      transparent: true,
      roughness: 0.12,
      metalness: 0.05,
      ior: 1.31,
    });

    // Ice cube mesh
    const cubeGeo = new THREE.BoxGeometry(0.85, 0.85, 0.85);
    const iceCubeMesh = new THREE.Mesh(cubeGeo, iceMaterial);
    iceCubeMesh.position.set(0, 0.425, 0);
    iceCubeMesh.rotation.set(0.12, 0.35, -0.08);
    iceCubeMesh.name = "beaker_ice_cube";
    iceCubeMesh.visible = false;
    iceGroup.add(iceCubeMesh);

    // Helper: Create soft circular radial gradient texture for authentic vapor mist (zero border bleed)
    const createVaporTexture = () => {
      const canvas = document.createElement("canvas");
      canvas.width = 64;
      canvas.height = 64;
      const ctx = canvas.getContext("2d");
      if (ctx) {
        ctx.clearRect(0, 0, 64, 64);
        const grad = ctx.createRadialGradient(32, 32, 0, 32, 32, 28);
        grad.addColorStop(0, "rgba(255, 255, 255, 0.85)");
        grad.addColorStop(0.35, "rgba(240, 248, 255, 0.45)");
        grad.addColorStop(0.7, "rgba(224, 242, 254, 0.15)");
        grad.addColorStop(1, "rgba(224, 242, 254, 0)");
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(32, 32, 28, 0, Math.PI * 2);
        ctx.fill();
      }
      const tex = new THREE.CanvasTexture(canvas);
      tex.wrapS = THREE.ClampToEdgeWrapping;
      tex.wrapT = THREE.ClampToEdgeWrapping;
      return tex;
    };

    // Helper: Create smooth frosted condensation fog texture for watch glass underside
    const createFogTexture = () => {
      const canvas = document.createElement("canvas");
      canvas.width = 128;
      canvas.height = 128;
      const ctx = canvas.getContext("2d");
      if (ctx) {
        ctx.clearRect(0, 0, 128, 128);
        const grad = ctx.createRadialGradient(64, 64, 10, 64, 64, 60);
        grad.addColorStop(0, "rgba(235, 248, 255, 0.95)");
        grad.addColorStop(0.5, "rgba(224, 242, 254, 0.65)");
        grad.addColorStop(0.85, "rgba(200, 230, 250, 0.25)");
        grad.addColorStop(1, "rgba(200, 230, 250, 0)");
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(64, 64, 60, 0, Math.PI * 2);
        ctx.fill();
      }
      const tex = new THREE.CanvasTexture(canvas);
      tex.wrapS = THREE.ClampToEdgeWrapping;
      tex.wrapT = THREE.ClampToEdgeWrapping;
      return tex;
    };

    // ==========================================
    // 9. STEAM & VAPOR PARTICLES (Activity 3 & 4)
    // ==========================================
    const steamCount = 100;
    const steamGeo = new THREE.BufferGeometry();
    const steamPos = new Float32Array(steamCount * 3);
    for (let i = 0; i < steamCount; i++) {
      steamPos[i * 3] = (Math.random() - 0.5) * 1.1;
      steamPos[i * 3 + 1] = 0.05 + Math.random() * 0.7;
      steamPos[i * 3 + 2] = (Math.random() - 0.5) * 1.1;
    }
    steamGeo.setAttribute("position", new THREE.BufferAttribute(steamPos, 3));
    const steamMat = new THREE.PointsMaterial({
      map: createVaporTexture(),
      color: 0xf0f9ff,
      size: 0.35,
      transparent: true,
      opacity: 0.0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const steamPoints = new THREE.Points(steamGeo, steamMat);
    steamPoints.position.set(0, 0.8, 0);
    beakerGroup.add(steamPoints);
    steamParticlesRef.current = steamPoints;

    // ==========================================
    // 10. CONDENSATION APPARATUS & DROPLETS (Activity 4)
    // ==========================================
    const coolPlateGroup = new THREE.Group();
    coolPlateGroup.position.set(0, 3.5, 0); // Starts lifted above beaker
    coolPlateGroup.visible = false;
    scene.add(coolPlateGroup);
    coolPlateMeshRef.current = coolPlateGroup;

    // Chilled Borosilicate Glass Watch Dish (Curved lab watch glass)
    const plateDiskGeo = new THREE.CylinderGeometry(1.36, 1.32, 0.06, 48);
    const plateDiskMat = new THREE.MeshPhysicalMaterial({
      color: 0xdbeafe,
      transmission: 0.92,
      opacity: 0.7,
      transparent: true,
      roughness: 0.04,
      ior: 1.52,
      specularIntensity: 1.0,
      clearcoat: 1.0,
      depthWrite: false,
    });
    const plateDisk = new THREE.Mesh(plateDiskGeo, plateDiskMat);
    coolPlateGroup.add(plateDisk);

    // Polished Lab Watch Glass Rim Lip
    const plateRimGeo = new THREE.TorusGeometry(1.36, 0.035, 16, 48);
    const plateRimMat = new THREE.MeshStandardMaterial({ color: 0x64748b, metalness: 0.8, roughness: 0.25 });
    const plateRim = new THREE.Mesh(plateRimGeo, plateRimMat);
    plateRim.rotation.x = Math.PI / 2;
    coolPlateGroup.add(plateRim);

    // Cold Ice / Frost Layer on Top
    const frostGeo = new THREE.CylinderGeometry(1.22, 1.22, 0.035, 40);
    const frostMat = new THREE.MeshPhysicalMaterial({
      color: 0xe0f2fe,
      transmission: 0.8,
      opacity: 0.8,
      transparent: true,
      roughness: 0.3,
    });
    const frostMesh = new THREE.Mesh(frostGeo, frostMat);
    frostMesh.position.set(0, 0.045, 0);
    coolPlateGroup.add(frostMesh);

    // Frosted Steamy Fog Sheen on Underside of Plate (Smooth feathered mist)
    const fogGeo = new THREE.CircleGeometry(1.18, 40);
    const fogMat = new THREE.MeshBasicMaterial({
      map: createFogTexture(),
      color: 0xffffff,
      transparent: true,
      opacity: 0.0,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const fogMesh = new THREE.Mesh(fogGeo, fogMat);
    fogMesh.rotation.x = Math.PI / 2;
    fogMesh.position.set(0, -0.032, 0);
    coolPlateGroup.add(fogMesh);

    // Realistic Condensation Glistening Water Beads Group on Underside
    const dropletsGroup = new THREE.Group();
    dropletsGroup.position.set(0, 0, 0);
    coolPlateGroup.add(dropletsGroup);

    // Authentic Optical Water Material (Crystal clear, refractive, bright specular shine)
    const beadWaterMat = new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      transmission: 0.94,
      opacity: 0.88,
      transparent: true,
      roughness: 0.04,
      metalness: 0.02,
      ior: 1.333, // Scientific index of refraction of liquid water
      clearcoat: 1.0,
      clearcoatRoughness: 0.04,
      depthWrite: false,
    });

    // Realistic closed flattened spheroid droplet (smooth lenticular dew bead, no hollow cuts or rims)
    const dewSpheroidGeo = new THREE.SphereGeometry(1.0, 20, 14);
    dewSpheroidGeo.scale(1.0, 0.42, 1.0); // Natural surface-tension flattened dew bead

    interface DropletInfo {
      mesh: THREE.Mesh;
      baseRadius: number;
      growthThreshold: number;
    }
    const beadMeshes: DropletInfo[] = [];
    const beadCount = 56;

    for (let i = 0; i < beadCount; i++) {
      const bMesh = new THREE.Mesh(dewSpheroidGeo, beadWaterMat);
      // Varied realistic droplet radii: dense field of micro-dew, with coalesced beads and drip droplets
      const isLarge = i % 7 === 0;
      const isMedium = i % 3 === 0;
      const baseRadius = isLarge ? 0.052 : isMedium ? 0.034 : 0.02;
      const growthThreshold = isLarge ? 0.38 : isMedium ? 0.18 : 0.04;

      const angle = (i / beadCount) * Math.PI * 2 + (i % 5) * 0.65;
      // Keep comfortably inside beaker mouth (radius <= 1.02)
      const normR = ((i * 11) % 47) / 47;
      const radius = 0.08 + normR * 0.92;

      // Realistic watch glass dish curvature: center curves down slightly (-0.035 to -0.075)
      const dishSag = (1.0 - Math.min(1.0, (radius / 1.1) ** 2)) * 0.04;
      const dewY = -0.035 - dishSag;

      bMesh.position.set(Math.cos(angle) * radius, dewY, Math.sin(angle) * radius);
      bMesh.scale.set(0.0001, 0.0001, 0.0001);
      bMesh.visible = false;
      dropletsGroup.add(bMesh);
      beadMeshes.push({ mesh: bMesh, baseRadius, growthThreshold });
    }

    // Animated Falling Drip Droplets
    const dripGeo = new THREE.ConeGeometry(0.045, 0.1, 14);
    dripGeo.rotateX(Math.PI);
    const dripMat = new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      transmission: 0.92,
      transparent: true,
      opacity: 0.0,
      roughness: 0.04,
      ior: 1.333,
      clearcoat: 1.0,
    });
    const dripMesh = new THREE.Mesh(dripGeo, dripMat);
    dripMesh.position.set(0, 2.5, 0);
    dripMesh.visible = false;
    scene.add(dripMesh);

    // ==========================================
    // 11. MICROSCOPIC PARTICLE CHAMBER (Activity 5)
    // ==========================================
    const particleChamber = new THREE.Group();
    particleChamber.position.set(0, 1.25, 0);
    particleChamber.visible = false;
    particleChamberRef.current = particleChamber;
    scene.add(particleChamber);

    const sphereChamberGeo = new THREE.SphereGeometry(2.2, 32, 32);
    const sphereChamberMat = new THREE.MeshPhysicalMaterial({
      color: 0x0f172a,
      transmission: 0.92,
      opacity: 0.35,
      roughness: 0.05,
      transparent: true,
      ior: 1.4,
      side: THREE.BackSide,
    });
    const sphereChamber = new THREE.Mesh(sphereChamberGeo, sphereChamberMat);
    particleChamber.add(sphereChamber);

    // 125 Molecules in 5x5x5 Grid Lattice
    const pCount = 125;
    const pGeo = new THREE.SphereGeometry(0.12, 16, 16);
    const pMat = new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      metalness: 0.3,
      roughness: 0.2,
      emissive: 0x0284c7,
      emissiveIntensity: 0.25,
    });
    const instancedParticles = new THREE.InstancedMesh(pGeo, pMat, pCount);
    particleChamber.add(instancedParticles);
    particleInstancesRef.current = instancedParticles;

    const basePositions: { x: number; y: number; z: number }[] = [];
    const velocities: { x: number; y: number; z: number }[] = [];
    const dummy = new THREE.Object3D();

    let pIdx = 0;
    const spacing = 0.5;
    for (let x = -2; x <= 2; x++) {
      for (let y = -2; y <= 2; y++) {
        for (let z = -2; z <= 2; z++) {
          const px = x * spacing;
          const py = y * spacing;
          const pz = z * spacing;
          basePositions.push({ x: px, y: py, z: pz });
          velocities.push({
            x: (Math.random() - 0.5) * 0.02,
            y: (Math.random() - 0.5) * 0.02,
            z: (Math.random() - 0.5) * 0.02,
          });
          dummy.position.set(px, py, pz);
          dummy.updateMatrix();
          instancedParticles.setMatrixAt(pIdx++, dummy.matrix);
        }
      }
    }
    instancedParticles.instanceMatrix.needsUpdate = true;
    particleBasePosRef.current = basePositions;
    particleVelocitiesRef.current = velocities;

    // ==========================================
    // 12. REAL-TIME PHYSICAL ANIMATION LOOP
    // ==========================================
    const clock = new THREE.Clock();

    const animate = () => {
      animFrameRef.current = requestAnimationFrame(animate);
      const delta = clock.getDelta();
      const elapsed = clock.getElapsedTime();
      const s = stateRefs.current;

      // Activity visibility separation (Clean and uncluttered!)
      const isMacro = s.activity === "particles";
      if (beakerGroupRef.current) beakerGroupRef.current.visible = !isMacro;
      if (bench) bench.visible = !isMacro;
      if (subRim) subRim.visible = !isMacro;
      if (hotplateGroup) hotplateGroup.visible = !isMacro;
      if (particleChamberRef.current) particleChamberRef.current.visible = isMacro;
      if (coolPlateMeshRef.current) coolPlateMeshRef.current.visible = s.activity === "condensation";

      // A. Thermal Heating Coil Glow
      if (hotplateRingMeshRef.current && hotplateRingLightRef.current) {
        const isHot = s.isHeating || (s.activity === "melting" && s.temperature > 0) || (s.activity === "evaporation" && s.temperature > 40);
        const glow = isHot ? 0.6 + Math.sin(elapsed * 5) * 0.15 : 0.0;
        const mat = hotplateRingMeshRef.current.material as THREE.MeshStandardMaterial;
        mat.emissive.setHex(0xff3b30);
        mat.emissiveIntensity = THREE.MathUtils.lerp(mat.emissiveIntensity, glow * 2.0, delta * 3.0);
        hotplateRingLightRef.current.intensity = THREE.MathUtils.lerp(hotplateRingLightRef.current.intensity, glow * 2.5, delta * 3.0);
      }

      // B. Rapid Chilling Cryo Glow (Activity 2 Freezing)
      if (chillerRingLightRef.current && hotplateRingMeshRef.current) {
        const isCool = s.isCooling || (s.activity === "freezing" && s.temperature < 10);
        const chillGlow = isCool ? 0.7 + Math.sin(elapsed * 4) * 0.15 : 0.0;
        if (isCool && hotplateRingMeshRef.current) {
          const mat = hotplateRingMeshRef.current.material as THREE.MeshStandardMaterial;
          mat.emissive.setHex(0x0ea5e9);
          mat.emissiveIntensity = THREE.MathUtils.lerp(mat.emissiveIntensity, chillGlow * 1.8, delta * 3.0);
        }
        chillerRingLightRef.current.intensity = THREE.MathUtils.lerp(chillerRingLightRef.current.intensity, chillGlow * 2.5, delta * 3.0);
      }

      // C. CONTINUOUS NATURAL MELTING TRANSITION (Activity 1)
      if (iceGroupRef.current && liquidMeshRef.current) {
        const iceCube = iceGroupRef.current.getObjectByName("beaker_ice_cube") as THREE.Mesh;

        if (s.activity === "melting") {
          const melt = s.meltingProgress; // 0.0 to 1.0
          const count = Math.max(1, s.iceCubesInBeaker);

          if (s.iceCubesInBeaker > 0) {
            // Ice cube shrinks and disappears as it melts completely
            if (melt < 0.96) {
              iceCube.visible = true;
              const scale = Math.max(0.001, (1.0 - melt * 0.95) * (0.75 + count * 0.15));
              iceCube.scale.set(scale, scale * (1.0 - melt * 0.5), scale);
              iceCube.position.y = 0.38 - melt * 0.25;
              iceCube.rotation.y += delta * (0.15 + melt * 0.4);
            } else {
              iceCube.visible = false;
            }

            // Realistic volume: 1 ice cube = ~45 ml (scale 0.35 reaching ~50ml line)
            // 2 ice cubes = ~90 ml (scale 0.65 reaching ~100ml line)
            const maxMeltedScale = count === 1 ? 0.35 : count === 2 ? 0.65 : 0.95;
            liquidMeshRef.current.visible = true;
            liquidMeshRef.current.scale.y = 0.02 + melt * maxMeltedScale;

            const liqMat = liquidMeshRef.current.material as THREE.MeshStandardMaterial;
            liqMat.roughness = 0.08;
            liqMat.opacity = 0.88;
            liqMat.color.setHex(0x38bdf8);
          } else {
            iceCube.visible = false;
            liquidMeshRef.current.visible = false;
            liquidMeshRef.current.scale.y = 0.001;
          }
        } else if (s.activity === "freezing") {
          // In Freezing: The ice cube is hidden; the liquid water column itself solidifies into crystal ice!
          iceCube.visible = false;
          liquidMeshRef.current.visible = true;

          const freeze = s.freezingProgress; // 0.0 to 1.0
          // Water starts at realistic volume (~100 ml, scale 0.65) and expands slightly by 9% like real ice!
          liquidMeshRef.current.scale.y = 0.65 + freeze * 0.06;

          const liqMat = liquidMeshRef.current.material as THREE.MeshStandardMaterial;
          // Fluid turns into frosty, crystallized solid ice block
          liqMat.roughness = THREE.MathUtils.lerp(0.08, 0.48, freeze);
          liqMat.opacity = THREE.MathUtils.lerp(0.88, 0.96, freeze);
          // Smoothly shift color from clear water blue to frosty ice blue-white
          liqMat.color.setHex(0x38bdf8).lerp(new THREE.Color(0xdbeafe), freeze * 0.85);
        } else if (s.activity === "evaporation") {
          // In Evaporation: NEVER SHOW ICE CUBE! Only pure liquid water evaporating!
          iceCube.visible = false;

          // Water level starts at realistic volume (~120 ml, scale 0.70) and evaporates completely to 0.0
          const startVol = 0.70;
          const currentHeight = Math.max(0.0, startVol * (1.0 - s.evaporationProgress));

          if (s.evaporationProgress >= 0.98) {
            liquidMeshRef.current.visible = false;
            liquidMeshRef.current.scale.y = 0.0001;
          } else {
            liquidMeshRef.current.visible = true;
            liquidMeshRef.current.scale.y = Math.max(0.001, currentHeight);
          }

          const liqMat = liquidMeshRef.current.material as THREE.MeshStandardMaterial;
          liqMat.roughness = 0.08;
          liqMat.opacity = 0.88;
          liqMat.color.setHex(0x38bdf8);
        } else if (s.activity === "condensation") {
          // In Condensation: NEVER SHOW ICE CUBE! Always ensure hot steaming water is visible in the beaker
          iceCube.visible = false;
          liquidMeshRef.current.visible = true;
          liquidMeshRef.current.scale.y = 0.60;

          const liqMat = liquidMeshRef.current.material as THREE.MeshStandardMaterial;
          liqMat.roughness = 0.08;
          liqMat.opacity = 0.88;
          liqMat.color.setHex(0x38bdf8);
        } else {
          // Particles / other mode
          iceCube.visible = false;
        }
      }

      // D. STEAM PARTICLES (Activity 3 Evaporation & Activity 4 Condensation)
      if (steamParticlesRef.current) {
        const isSteamActive =
          (s.activity === "evaporation" && s.temperature > 40 && s.evaporationProgress < 0.98) ||
          (s.activity === "condensation" && s.temperature > 40);
        const sMat = steamParticlesRef.current.material as THREE.PointsMaterial;
        sMat.opacity = THREE.MathUtils.lerp(sMat.opacity, isSteamActive ? 0.65 : 0.0, delta * 2.5);

        if (isSteamActive) {
          // steamPoints is at y = 0.8 inside beakerGroup (y = 0.22).
          // Beaker rim top is at y = 2.62 in world coordinates.
          // When the cool plate covers the beaker mouth, steam CANNOT escape!
          // We compute the dynamic maximum safe local Y so vapor stays strictly trapped inside the beaker below the lid.
          const isClosed = s.activity === "condensation" && s.coolPlateInPosition;
          const currentPlateY = coolPlateMeshRef.current?.position.y ?? 3.5;
          // When plate is closed or closing, clamp local Y strictly below plate underside (world Y <= 1.80)
          const maxSteamLocalY = isClosed ? Math.min(0.78, currentPlateY - 1.25) : 2.35;
          const pAttr = steamParticlesRef.current.geometry.attributes.position as THREE.BufferAttribute;
          const pos = pAttr.array as Float32Array;

          for (let i = 0; i < pos.length / 3; i++) {
            // If closed and particle was previously above limit, instantly snap it back down
            if (isClosed && pos[i * 3 + 1] > maxSteamLocalY) {
              pos[i * 3 + 1] = 0.05 + Math.random() * 0.12;
              pos[i * 3] = (Math.random() - 0.5) * 0.65;
              pos[i * 3 + 2] = (Math.random() - 0.5) * 0.65;
            }

            pos[i * 3 + 1] += delta * (isClosed ? 0.65 : 1.3);
            pos[i * 3] += (Math.random() - 0.5) * delta * 0.2;
            pos[i * 3 + 2] += (Math.random() - 0.5) * delta * 0.2;

            // Keep within beaker glass walls
            if (isClosed) {
              pos[i * 3] = Math.max(-0.85, Math.min(0.85, pos[i * 3]));
              pos[i * 3 + 2] = Math.max(-0.85, Math.min(0.85, pos[i * 3 + 2]));
            }

            if (pos[i * 3 + 1] > maxSteamLocalY) {
              pos[i * 3 + 1] = 0.05 + Math.random() * 0.12;
              pos[i * 3] = (Math.random() - 0.5) * (isClosed ? 0.65 : 1.1);
              pos[i * 3 + 2] = (Math.random() - 0.5) * (isClosed ? 0.65 : 1.1);
            }
          }
          pAttr.needsUpdate = true;
        }
      }

      // E. CONDENSATION APPARATUS & DROPLETS (Activity 4)
      if (coolPlateMeshRef.current) {
        if (s.activity === "condensation") {
          coolPlateMeshRef.current.visible = true;

          // When CLOSED on beaker: sits flush directly on top of beaker rim at y = 2.62!
          // When LIFTED off beaker: hovers up at y = 3.5 so steam can be seen escaping freely!
          const targetY = s.coolPlateInPosition ? 2.62 : 3.5;
          const targetRotX = s.coolPlateInPosition ? 0 : 0.12;
          coolPlateMeshRef.current.position.lerp(new THREE.Vector3(0, targetY, 0), delta * 4.5);
          coolPlateMeshRef.current.rotation.x = THREE.MathUtils.lerp(coolPlateMeshRef.current.rotation.x, targetRotX, delta * 4.5);
          coolPlateMeshRef.current.rotation.y = 0;
          coolPlateMeshRef.current.rotation.z = 0;

          // Frosted fog sheen forms on cold glass underside
          if (fogMesh) {
            const fogTargetOpacity = s.coolPlateInPosition ? Math.min(0.85, s.condensationProgress * 1.0) : (s.condensationProgress > 0.1 ? 0.35 : 0.0);
            const fMat = fogMesh.material as THREE.MeshBasicMaterial;
            fMat.opacity = THREE.MathUtils.lerp(fMat.opacity, fogTargetOpacity, delta * 3.0);
          }

          // Authentic dew droplets grow and cling naturally via surface tension
          const progress = s.condensationProgress;
          beadMeshes.forEach((bm) => {
            if (progress > bm.growthThreshold) {
              const localProg = (progress - bm.growthThreshold) / (1.0 - bm.growthThreshold);
              const scale = Math.min(1.0, 0.25 + Math.sin(localProg * Math.PI * 0.5) * 0.75) * bm.baseRadius;
              // Spheroid already pre-scaled to 0.42 on Y for authentic lenticular curvature
              bm.mesh.scale.set(scale, scale, scale);
              bm.mesh.visible = true;
            } else {
              bm.mesh.visible = false;
            }
          });

          // Animated dripping water drops falling from the plate into the beaker water
          if (s.coolPlateInPosition && s.condensationProgress > 0.3) {
            dripMesh.visible = true;
            const dMat = dripMesh.material as THREE.MeshPhysicalMaterial;
            dMat.opacity = THREE.MathUtils.lerp(dMat.opacity, 0.9, delta * 3.0);
            dripMesh.position.y -= delta * 2.8;
            if (dripMesh.position.y < 0.85) {
              dripMesh.position.y = 2.58;
              dripMesh.position.x = (Math.random() - 0.5) * 0.25;
              dripMesh.position.z = (Math.random() - 0.5) * 0.25;
            }
          } else {
            dripMesh.visible = false;
          }
        } else {
          coolPlateMeshRef.current.visible = false;
          dripMesh.visible = false;
        }
      }

      // G. MICROSCOPIC MOLECULES LATTICE (Activity 5)
      if (isMacro && particleInstancesRef.current && !s.isParticlePaused) {
        const instMesh = particleInstancesRef.current;
        const bases = particleBasePosRef.current;
        const vels = particleVelocitiesRef.current;
        const dummy = new THREE.Object3D();

        const speedFactor = Math.max(0.2, (s.temperature + 30) / 70);

        for (let i = 0; i < bases.length; i++) {
          const b = bases[i];
          const v = vels[i];

          if (s.activeParticleState === "solid") {
            // Solid: locked in crystal lattice, tight high-frequency vibration
            const vib = Math.sin(elapsed * 26 + i) * 0.04 * speedFactor;
            dummy.position.set(b.x + vib, b.y + vib, b.z + vib);
          } else if (s.activeParticleState === "liquid") {
            // Liquid: gliding, rolling over each other while remaining cohesive
            const driftX = Math.sin(elapsed * 4 + i) * 0.24 * speedFactor;
            const driftY = Math.cos(elapsed * 3.6 + i) * 0.24 * speedFactor;
            const driftZ = Math.sin(elapsed * 4.6 + i) * 0.24 * speedFactor;
            dummy.position.set(b.x + driftX, b.y + driftY, b.z + driftZ);
          } else {
            // Gas: high-speed random flight colliding elastically
            b.x += v.x * speedFactor * 4.2;
            b.y += v.y * speedFactor * 4.2;
            b.z += v.z * speedFactor * 4.2;

            const dist = Math.sqrt(b.x * b.x + b.y * b.y + b.z * b.z);
            if (dist > 1.85) {
              v.x *= -1;
              v.y *= -1;
              v.z *= -1;
            }
            dummy.position.set(b.x, b.y, b.z);
          }

          dummy.updateMatrix();
          instMesh.setMatrixAt(i, dummy.matrix);
        }
        instMesh.instanceMatrix.needsUpdate = true;
      }

      // Render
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
      className="relative w-full h-full min-h-[220px] select-none cursor-grab active:cursor-grabbing overflow-hidden"
    />
  );
};
