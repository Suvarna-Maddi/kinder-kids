// AcidsBasesScene3D.tsx
// Studio-Grade 3D Laboratory WebGL Scene for "Acids, Bases & pH Rainbow"
// Features:
// - Precision 7-slot wooden & brushed-chrome laboratory test-tube rack with soft shadows
// - 7 crystal-clear borosilicate glass test tubes with hemispherical bases, rolled rims,
//   curved reflective menisci, natural everyday liquids, and crisp front nameplates
// - Animated Universal Indicator amber reagent bottle & glass pipette that lifts, glides over
//   any test tube, squeezes 3 glossy drops, ripples the meniscus, and blooms color diffusion
// - Animated pH Litmus Paper Strip with stainless tweezers that dips into the target tube
//   and shifts its dipped tip in real time to the matching pH Rainbow hue
// - Direct 3D click-on-tube selection + smooth 360° drag-to-orbit camera & view presets

import React, { useEffect, useRef } from "react";
import * as THREE from "three";
import { PH_SUBSTANCES, TestToolMode } from "./AcidsBasesDefinitions";

export type RackCameraView = "rack" | "closeup";

export interface AcidsBasesScene3DProps {
  testedIds: string[];
  selectedIndex: number;
  activeTestIndex: number | null;
  activeTestTool: TestToolMode;
  testTriggerSeq: number;
  cameraView: RackCameraView;
  onSelectTube?: (index: number) => void;
}

export const AcidsBasesScene3D: React.FC<AcidsBasesScene3DProps> = ({
  testedIds,
  selectedIndex,
  activeTestIndex,
  activeTestTool,
  testTriggerSeq,
  cameraView,
  onSelectTube,
}) => {
  const mountRef = useRef<HTMLDivElement>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const animFrameRef = useRef<number | null>(null);

  // Interactive camera orbit state
  const orbitYawRef = useRef<number>(0);
  const orbitPitchRef = useRef<number>(0.24);
  const isDraggingRef = useRef<boolean>(false);
  const pointerDownPosRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const lastPointerRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });

  // Active animation tracker
  const animSeqHandledRef = useRef<number>(0);
  const activeAnimRef = useRef<{
    tubeIdx: number;
    tool: TestToolMode;
    progress: number;
    active: boolean;
  }>({
    tubeIdx: 0,
    tool: "dropper",
    progress: 0,
    active: false,
  });

  // Per-tube color transition progress (0 = natural clear liquid -> 1 = full pH rainbow color)
  const tubeColorBlendRef = useRef<number[]>(PH_SUBSTANCES.map(() => 0));
  const tubeRippleRef = useRef<number[]>(PH_SUBSTANCES.map(() => 0));

  const stateRef = useRef({
    testedIds,
    selectedIndex,
    activeTestIndex,
    activeTestTool,
    testTriggerSeq,
    cameraView,
    onSelectTube,
  });

  useEffect(() => {
    stateRef.current = {
      testedIds,
      selectedIndex,
      activeTestIndex,
      activeTestTool,
      testTriggerSeq,
      cameraView,
      onSelectTube,
    };
  }, [testedIds, selectedIndex, activeTestIndex, activeTestTool, testTriggerSeq, cameraView, onSelectTube]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth || 860;
    const height = container.clientHeight || 460;

    // 1. Scene & Camera
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 60);
    camera.position.set(0, 2.55, 8.6);
    camera.lookAt(0, 1.25, 0);
    cameraRef.current = camera;

    // 2. High-Performance Renderer with Soft Shadows
    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: "high-performance",
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    container.appendChild(renderer.domElement);
    rendererRef.current = renderer;

    // 3. Clean Laboratory Studio Lighting
    const hemiLight = new THREE.HemisphereLight(0xffffff, 0xcbd5e1, 1.35);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xffffff, 2.0);
    keyLight.position.set(4.5, 9.0, 6.5);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.width = 1024;
    keyLight.shadow.mapSize.height = 1024;
    keyLight.shadow.camera.near = 1;
    keyLight.shadow.camera.far = 25;
    keyLight.shadow.camera.left = -6.5;
    keyLight.shadow.camera.right = 6.5;
    keyLight.shadow.camera.top = 5.5;
    keyLight.shadow.camera.bottom = -4.0;
    keyLight.shadow.bias = -0.0004;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xbae6fd, 1.15);
    rimLight.position.set(-5.0, 5.0, -5.0);
    scene.add(rimLight);

    const backGlow = new THREE.DirectionalLight(0xfef9c3, 0.75);
    backGlow.position.set(0, 3.0, -6.0);
    scene.add(backGlow);

    // ==========================================
    // PROCEDURAL TEXTURES
    // ==========================================
    const createWoodRackTexture = () => {
      const canvas = document.createElement("canvas");
      canvas.width = 512;
      canvas.height = 256;
      const ctx = canvas.getContext("2d");
      if (ctx) {
        const grad = ctx.createLinearGradient(0, 0, 512, 256);
        grad.addColorStop(0, "#7c4a26");
        grad.addColorStop(0.5, "#92582e");
        grad.addColorStop(1, "#6b3e1f");
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, 512, 256);

        for (let i = 0; i < 90; i++) {
          ctx.strokeStyle = i % 2 === 0 ? "rgba(62, 32, 14, 0.22)" : "rgba(180, 124, 76, 0.16)";
          ctx.lineWidth = 1.5 + Math.random() * 3;
          ctx.beginPath();
          const y = Math.random() * 256;
          ctx.moveTo(0, y);
          ctx.bezierCurveTo(170, y + (Math.random() - 0.5) * 14, 340, y + (Math.random() - 0.5) * 14, 512, y);
          ctx.stroke();
        }
      }
      const tex = new THREE.CanvasTexture(canvas);
      tex.wrapS = THREE.RepeatWrapping;
      tex.wrapT = THREE.RepeatWrapping;
      return tex;
    };

    const createTubeBadgeTexture = (label: string, phText: string, accent: string, tested: boolean) => {
      const canvas = document.createElement("canvas");
      canvas.width = 192;
      canvas.height = 96;
      const ctx = canvas.getContext("2d");
      if (ctx) {
        ctx.fillStyle = tested ? "#0f172a" : "#ffffff";
        ctx.fillRect(0, 0, 192, 96);

        ctx.fillStyle = tested ? accent : "#94a3b8";
        ctx.fillRect(0, 0, 192, 20);

        ctx.strokeStyle = tested ? accent : "#cbd5e1";
        ctx.lineWidth = 6;
        ctx.strokeRect(3, 3, 186, 90);

        ctx.fillStyle = tested ? "#ffffff" : "#0f172a";
        ctx.font = "900 24px Inter, sans-serif";
        ctx.textAlign = "center";
        ctx.fillText(label, 96, 54);

        ctx.fillStyle = tested ? accent : "#64748b";
        ctx.font = "bold 20px monospace";
        ctx.fillText(tested ? phText : "pH ?", 96, 82);
      }
      return new THREE.CanvasTexture(canvas);
    };

    const createBottleLabelTexture = () => {
      const canvas = document.createElement("canvas");
      canvas.width = 256;
      canvas.height = 140;
      const ctx = canvas.getContext("2d");
      if (ctx) {
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, 256, 140);

        // Rainbow spectrum header stripe
        const rGrad = ctx.createLinearGradient(0, 0, 256, 0);
        rGrad.addColorStop(0.0, "#ef4444");
        rGrad.addColorStop(0.25, "#f97316");
        rGrad.addColorStop(0.45, "#eab308");
        rGrad.addColorStop(0.55, "#10b981");
        rGrad.addColorStop(0.78, "#3b82f6");
        rGrad.addColorStop(1.0, "#8b5cf6");
        ctx.fillStyle = rGrad;
        ctx.fillRect(0, 0, 256, 26);

        ctx.strokeStyle = "#cbd5e1";
        ctx.lineWidth = 6;
        ctx.strokeRect(3, 3, 250, 134);

        ctx.fillStyle = "#0f172a";
        ctx.font = "900 22px Inter, sans-serif";
        ctx.textAlign = "center";
        ctx.fillText("UNIVERSAL", 128, 62);
        ctx.fillText("INDICATOR", 128, 88);

        ctx.fillStyle = "#059669";
        ctx.font = "bold 17px monospace";
        ctx.fillText("pH 1.0 – 14.0", 128, 118);
      }
      return new THREE.CanvasTexture(canvas);
    };

    // Shared Materials
    const glassMat = new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      transmission: 0.92,
      opacity: 0.32,
      transparent: true,
      roughness: 0.04,
      metalness: 0.0,
      ior: 1.52,
      thickness: 0.16,
      clearcoat: 1.0,
      clearcoatRoughness: 0.03,
      depthWrite: false,
      side: THREE.DoubleSide,
    });

    const chromeMat = new THREE.MeshStandardMaterial({
      color: 0xe2e8f0,
      metalness: 0.92,
      roughness: 0.14,
    });

    const woodMat = new THREE.MeshStandardMaterial({
      map: createWoodRackTexture(),
      roughness: 0.48,
      metalness: 0.06,
    });

    // ==========================================
    // 4. CLEAN LABORATORY BENCH SURFACE
    // ==========================================
    const bench = new THREE.Mesh(
      new THREE.BoxGeometry(12.5, 0.22, 4.6),
      new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.35, metalness: 0.08 })
    );
    bench.position.set(0, -0.11, 0);
    bench.receiveShadow = true;
    scene.add(bench);

    // Subtle bench front edge trim
    const benchTrim = new THREE.Mesh(
      new THREE.BoxGeometry(12.5, 0.05, 0.08),
      new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.4, metalness: 0.25 })
    );
    benchTrim.position.set(0, -0.02, 2.3);
    scene.add(benchTrim);

    // ==========================================
    // 5. PRECISION 7-SLOT LABORATORY TEST TUBE RACK (Centered X: -2.7 to +2.7)
    // ==========================================
    const rackGroup = new THREE.Group();
    scene.add(rackGroup);

    const tubeSpacing = 0.88;
    const tubePositionsX = PH_SUBSTANCES.map((_, i) => (i - 3) * tubeSpacing); // -2.64 .. +2.64
    const rackWidth = 6.45;

    // Bottom wooden base plank with subtle circular wells
    const rackBase = new THREE.Mesh(new THREE.BoxGeometry(rackWidth, 0.16, 1.12), woodMat);
    rackBase.position.set(0, 0.08, 0);
    rackBase.castShadow = true;
    rackBase.receiveShadow = true;
    rackGroup.add(rackBase);

    // Mid support bar (back rail & front rail framing the tubes without blocking visibility!)
    const upperFrontRail = new THREE.Mesh(new THREE.BoxGeometry(rackWidth, 0.10, 0.14), woodMat);
    upperFrontRail.position.set(0, 1.32, 0.42);
    upperFrontRail.castShadow = true;
    rackGroup.add(upperFrontRail);

    const upperBackRail = new THREE.Mesh(new THREE.BoxGeometry(rackWidth, 0.10, 0.14), woodMat);
    upperBackRail.position.set(0, 1.32, -0.42);
    upperBackRail.castShadow = true;
    rackGroup.add(upperBackRail);

    // Side wooden end walls + brushed chrome pillars
    for (const side of [-1, 1]) {
      const sidePost = new THREE.Mesh(new THREE.BoxGeometry(0.18, 1.36, 1.06), woodMat);
      sidePost.position.set(side * (rackWidth / 2 - 0.09), 0.76, 0);
      sidePost.castShadow = true;
      sidePost.receiveShadow = true;
      rackGroup.add(sidePost);

      // Chrome decorative collar bolts
      const bolt = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.22, 16), chromeMat);
      bolt.rotation.z = Math.PI / 2;
      bolt.position.set(side * (rackWidth / 2 - 0.08), 1.32, 0.32);
      rackGroup.add(bolt);
    }

    // Chrome ring holders around each test tube slot at y = 1.32
    tubePositionsX.forEach((tx) => {
      const slotRing = new THREE.Mesh(new THREE.TorusGeometry(0.275, 0.022, 12, 32), chromeMat);
      slotRing.rotation.x = Math.PI / 2;
      slotRing.position.set(tx, 1.32, 0);
      rackGroup.add(slotRing);

      // Rubber cushioned cup well on rack base
      const wellCup = new THREE.Mesh(
        new THREE.CylinderGeometry(0.26, 0.28, 0.05, 24),
        new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.85 })
      );
      wellCup.position.set(tx, 0.17, 0);
      rackGroup.add(wellCup);
    });

    // ==========================================
    // 6. 7 CRYSTAL-CLEAR BOROSILICATE TEST TUBES & LIQUIDS
    // ==========================================
    interface TubeVisual {
      group: THREE.Group;
      hitMesh: THREE.Mesh;
      liquidMat: THREE.MeshPhysicalMaterial;
      meniscusMat: THREE.MeshPhysicalMaterial;
      rippleMesh: THREE.Mesh;
      diffusionMesh: THREE.Mesh;
      selectionHalo: THREE.Mesh;
      badgeMesh: THREE.Mesh;
      badgeTestedState: boolean;
      tubeGlowLight: THREE.PointLight;
    }

    const tubeVisuals: TubeVisual[] = [];
    const clickableMeshes: THREE.Object3D[] = [];

    const tubeRadius = 0.235;
    const tubeCylHeight = 2.05;
    const liquidHeight = 1.35;

    PH_SUBSTANCES.forEach((sub, idx) => {
      const tx = tubePositionsX[idx];
      const tubeGroup = new THREE.Group();
      tubeGroup.position.set(tx, 0.20, 0);
      scene.add(tubeGroup);

      // Invisible wider raycast hitbox for effortless clicking
      const hitMesh = new THREE.Mesh(
        new THREE.CylinderGeometry(0.32, 0.32, 2.45, 12),
        new THREE.MeshBasicMaterial({ visible: false })
      );
      hitMesh.position.set(0, 1.22, 0);
      hitMesh.userData = { tubeIndex: idx };
      tubeGroup.add(hitMesh);
      clickableMeshes.push(hitMesh);

      // Rounded Hemispherical Glass Bottom
      const hemiGeo = new THREE.SphereGeometry(tubeRadius, 28, 16, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2);
      const glassBottom = new THREE.Mesh(hemiGeo, glassMat);
      glassBottom.position.set(0, tubeRadius, 0);
      glassBottom.renderOrder = 10;
      tubeGroup.add(glassBottom);

      // Cylindrical Glass Wall
      const wallGeo = new THREE.CylinderGeometry(tubeRadius, tubeRadius, tubeCylHeight, 32, 1, true);
      const glassWall = new THREE.Mesh(wallGeo, glassMat);
      glassWall.position.set(0, tubeRadius + tubeCylHeight / 2, 0);
      glassWall.renderOrder = 10;
      tubeGroup.add(glassWall);

      // Fire-Polished Rolled Lip Rim at Top (y = 0.235 + 2.05 = 2.285 local -> 2.485 world)
      const rim = new THREE.Mesh(new THREE.TorusGeometry(tubeRadius + 0.015, 0.024, 14, 32), glassMat);
      rim.rotation.x = Math.PI / 2;
      rim.position.set(0, tubeRadius + tubeCylHeight, 0);
      rim.renderOrder = 11;
      tubeGroup.add(rim);

      // Liquid Material (starts as natural everyday substance, transitions to vibrant pH rainbow color!)
      const liquidMat = new THREE.MeshPhysicalMaterial({
        color: new THREE.Color(sub.initialColorHex),
        emissive: new THREE.Color(0x000000),
        emissiveIntensity: 0.0,
        transparent: true,
        opacity: sub.initialOpacity + 0.38,
        roughness: 0.07,
        metalness: 0.02,
        transmission: 0.25,
        ior: 1.33,
        clearcoat: 1.0,
      });

      // Rounded Liquid Bottom Dome + Liquid Column
      const liqBottom = new THREE.Mesh(
        new THREE.SphereGeometry(tubeRadius - 0.022, 24, 14, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2),
        liquidMat
      );
      liqBottom.position.set(0, tubeRadius, 0);
      tubeGroup.add(liqBottom);

      const liqCol = new THREE.Mesh(
        new THREE.CylinderGeometry(tubeRadius - 0.022, tubeRadius - 0.022, liquidHeight, 28),
        liquidMat
      );
      liqCol.position.set(0, tubeRadius + liquidHeight / 2, 0);
      tubeGroup.add(liqCol);

      // Reflective Top Liquid Meniscus Disc
      const meniscusMat = new THREE.MeshPhysicalMaterial({
        color: new THREE.Color(sub.initialColorHex),
        roughness: 0.04,
        metalness: 0.05,
        transparent: true,
        opacity: 0.88,
        side: THREE.DoubleSide,
      });
      const meniscus = new THREE.Mesh(new THREE.CircleGeometry(tubeRadius - 0.022, 28), meniscusMat);
      meniscus.rotation.x = -Math.PI / 2;
      meniscus.position.set(0, tubeRadius + liquidHeight + 0.004, 0);
      tubeGroup.add(meniscus);

      // Expanding Surface Ripple Ring (triggers when indicator drops splash in!)
      const rippleMesh = new THREE.Mesh(
        new THREE.RingGeometry(0.03, 0.19, 28),
        new THREE.MeshBasicMaterial({
          color: sub.indicatorColorHex,
          transparent: true,
          opacity: 0.0,
          side: THREE.DoubleSide,
        })
      );
      rippleMesh.rotation.x = -Math.PI / 2;
      rippleMesh.position.set(0, tubeRadius + liquidHeight + 0.012, 0);
      tubeGroup.add(rippleMesh);

      // Swirling Internal Color-Diffusion Cloud descending from meniscus during indicator drop!
      const diffusionMesh = new THREE.Mesh(
        new THREE.SphereGeometry(tubeRadius - 0.04, 20, 16),
        new THREE.MeshStandardMaterial({
          color: sub.indicatorColorHex,
          emissive: sub.indicatorColorHex,
          emissiveIntensity: 0.45,
          transparent: true,
          opacity: 0.0,
          roughness: 0.2,
        })
      );
      diffusionMesh.position.set(0, tubeRadius + liquidHeight - 0.15, 0);
      tubeGroup.add(diffusionMesh);

      // Subtle Selection Halo Ring around base slot
      const selectionHalo = new THREE.Mesh(
        new THREE.RingGeometry(0.27, 0.34, 32),
        new THREE.MeshBasicMaterial({
          color: 0x38bdf8,
          transparent: true,
          opacity: 0.0,
          side: THREE.DoubleSide,
        })
      );
      selectionHalo.rotation.x = -Math.PI / 2;
      selectionHalo.position.set(0, -0.025, 0);
      tubeGroup.add(selectionHalo);

      // Crisp Front Nameplate Badge on Wooden Rack Base
      const badgeMesh = new THREE.Mesh(
        new THREE.PlaneGeometry(0.74, 0.37),
        new THREE.MeshBasicMaterial({
          map: createTubeBadgeTexture(sub.shortName, `pH ${sub.ph.toFixed(1)}`, sub.indicatorCss, false),
          side: THREE.FrontSide,
        })
      );
      badgeMesh.position.set(tx, 0.18, 0.62);
      badgeMesh.rotation.x = -0.35;
      scene.add(badgeMesh);

      // Soft Per-Tube Colored Glow Light (activates subtly once tested for vivid pH rainbow brilliance!)
      const tubeGlowLight = new THREE.PointLight(sub.indicatorColorHex, 0.0, 2.0);
      tubeGlowLight.position.set(tx, 1.15, 0.55);
      scene.add(tubeGlowLight);

      tubeVisuals.push({
        group: tubeGroup,
        hitMesh,
        liquidMat,
        meniscusMat,
        rippleMesh,
        diffusionMesh,
        selectionHalo,
        badgeMesh,
        badgeTestedState: false,
        tubeGlowLight,
      });
    });

    // ==========================================
    // 7. RIGHT BENCH: UNIVERSAL INDICATOR DROPPER BOTTLE & ANIMATED GLASS PIPETTE (x = 4.25)
    // ==========================================
    const indicatorBottleGroup = new THREE.Group();
    indicatorBottleGroup.position.set(4.25, 0.0, 0.35);
    scene.add(indicatorBottleGroup);

    // Amber Laboratory Reagent Bottle
    const amberGlassMat = new THREE.MeshPhysicalMaterial({
      color: 0x92400e,
      transmission: 0.65,
      transparent: true,
      opacity: 0.88,
      roughness: 0.08,
      ior: 1.5,
      clearcoat: 1.0,
    });
    const bottleBody = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.48, 1.05, 36), amberGlassMat);
    bottleBody.position.set(0, 0.525, 0);
    bottleBody.castShadow = true;
    indicatorBottleGroup.add(bottleBody);

    const bottleShoulder = new THREE.Mesh(new THREE.CylinderGeometry(0.20, 0.46, 0.25, 36), amberGlassMat);
    bottleShoulder.position.set(0, 1.175, 0);
    indicatorBottleGroup.add(bottleShoulder);

    const bottleNeck = new THREE.Mesh(new THREE.CylinderGeometry(0.20, 0.20, 0.22, 28), amberGlassMat);
    bottleNeck.position.set(0, 1.40, 0);
    indicatorBottleGroup.add(bottleNeck);

    // Crisp Universal Indicator Label
    const bottleLabel = new THREE.Mesh(
      new THREE.CylinderGeometry(0.475, 0.488, 0.54, 36, 1, true, -0.40 * Math.PI, 0.80 * Math.PI),
      new THREE.MeshBasicMaterial({ map: createBottleLabelTexture() })
    );
    bottleLabel.position.set(0, 0.54, 0);
    indicatorBottleGroup.add(bottleLabel);

    // Animated Glass Pipette Dropper (rests inside bottle neck, lifts & glides over any tube!)
    const pipetteGroup = new THREE.Group();
    const pipetteRestPos = new THREE.Vector3(4.25, 1.45, 0.35);
    pipetteGroup.position.copy(pipetteRestPos);
    scene.add(pipetteGroup);

    // Black ribbed cap collar
    const capCollar = new THREE.Mesh(
      new THREE.CylinderGeometry(0.22, 0.22, 0.16, 24),
      new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.45 })
    );
    capCollar.position.set(0, 0.08, 0);
    pipetteGroup.add(capCollar);

    // Rubber Squeeze Bulb (compresses visually while squeezing drops!)
    const rubberBulb = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.115, 0.22, 10, 18),
      new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.72 })
    );
    rubberBulb.position.set(0, 0.34, 0);
    pipetteGroup.add(rubberBulb);

    // Clear Glass Pipette Stem extending downward
    const pipetteStem = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.022, 0.85, 18), glassMat);
    pipetteStem.position.set(0, -0.42, 0);
    pipetteGroup.add(pipetteStem);

    // Emerald-Amber Indicator Liquid visible inside Pipette Stem
    const pipetteLiquid = new THREE.Mesh(
      new THREE.CylinderGeometry(0.036, 0.018, 0.58, 14),
      new THREE.MeshStandardMaterial({
        color: 0x10b981,
        emissive: 0x059669,
        emissiveIntensity: 0.35,
        roughness: 0.1,
      })
    );
    pipetteLiquid.position.set(0, -0.52, 0);
    pipetteGroup.add(pipetteLiquid);

    // Falling Glossy Indicator Drop
    const dropMat = new THREE.MeshPhysicalMaterial({
      color: 0x10b981,
      emissive: 0x059669,
      emissiveIntensity: 0.45,
      roughness: 0.05,
      clearcoat: 1.0,
    });
    const indicatorDrop = new THREE.Mesh(new THREE.SphereGeometry(0.052, 16, 16), dropMat);
    indicatorDrop.scale.set(0.85, 1.35, 0.85);
    indicatorDrop.visible = false;
    scene.add(indicatorDrop);

    // ==========================================
    // 8. LEFT BENCH: pH LITMUS PAPER STRIP DISPENSER & ANIMATED TWEEZERS (x = -4.25)
    // ==========================================
    const stripBoxGroup = new THREE.Group();
    stripBoxGroup.position.set(-4.25, 0.0, 0.35);
    scene.add(stripBoxGroup);

    // Dispenser Box Base
    const boxMesh = new THREE.Mesh(
      new THREE.BoxGeometry(0.95, 0.24, 0.85),
      new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.35, metalness: 0.25 })
    );
    boxMesh.position.set(0, 0.12, 0);
    boxMesh.castShadow = true;
    stripBoxGroup.add(boxMesh);

    // Stack of golden pH paper strips visible on top of box
    const paperYellowMat = new THREE.MeshStandardMaterial({ color: 0xfde047, roughness: 0.85 });
    for (let s = 0; s < 4; s++) {
      const strip = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.015, 0.65), paperYellowMat);
      strip.position.set(-0.22 + s * 0.145, 0.25, 0);
      stripBoxGroup.add(strip);
    }

    // Animated Tweezers Holding Active pH Paper Strip
    const stripToolGroup = new THREE.Group();
    const stripRestPos = new THREE.Vector3(-4.25, 0.95, 0.35);
    stripToolGroup.position.copy(stripRestPos);
    scene.add(stripToolGroup);

    // Stainless Laboratory Tweezers Arms
    for (const side of [-1, 1]) {
      const arm = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.72, 0.06), chromeMat);
      arm.position.set(side * 0.045, 0.38, 0);
      arm.rotation.z = side * 0.06;
      stripToolGroup.add(arm);
    }

    // Upper dry half of pH strip (stays yellow)
    const stripTopHalf = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.42, 0.014), paperYellowMat);
    stripTopHalf.position.set(0, -0.18, 0);
    stripToolGroup.add(stripTopHalf);

    // Lower dipped half of pH strip (changes dynamically to exact pH rainbow color upon dipping!)
    const stripTipMat = new THREE.MeshStandardMaterial({
      color: 0xfde047,
      roughness: 0.82,
      emissive: 0x000000,
      emissiveIntensity: 0.0,
    });
    const stripBottomHalf = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.44, 0.015), stripTipMat);
    stripBottomHalf.position.set(0, -0.60, 0);
    stripToolGroup.add(stripBottomHalf);

    // ==========================================
    // 9. POINTER DRAG-TO-ORBIT & DIRECT 3D CLICK-ON-TUBE RAYCASTING
    // ==========================================
    const raycaster = new THREE.Raycaster();
    const pointerNdc = new THREE.Vector2();
    const domEl = renderer.domElement;

    const onPointerDown = (e: PointerEvent) => {
      isDraggingRef.current = true;
      pointerDownPosRef.current = { x: e.clientX, y: e.clientY };
      lastPointerRef.current = { x: e.clientX, y: e.clientY };
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!isDraggingRef.current) return;
      const dx = e.clientX - lastPointerRef.current.x;
      const dy = e.clientY - lastPointerRef.current.y;
      lastPointerRef.current = { x: e.clientX, y: e.clientY };
      orbitYawRef.current = THREE.MathUtils.clamp(orbitYawRef.current - dx * 0.006, -0.95, 0.95);
      orbitPitchRef.current = THREE.MathUtils.clamp(orbitPitchRef.current + dy * 0.005, 0.12, 0.72);
    };

    const onPointerUp = (e: PointerEvent) => {
      if (!isDraggingRef.current) return;
      isDraggingRef.current = false;

      // Detect clean click (not a drag) to select/test clicked 3D test tube!
      const moveDist = Math.hypot(
        e.clientX - pointerDownPosRef.current.x,
        e.clientY - pointerDownPosRef.current.y
      );
      if (moveDist < 6 && cameraRef.current) {
        const rect = domEl.getBoundingClientRect();
        pointerNdc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        pointerNdc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
        raycaster.setFromCamera(pointerNdc, cameraRef.current);
        const hits = raycaster.intersectObjects(clickableMeshes, false);
        if (hits.length > 0 && typeof hits[0].object.userData.tubeIndex === "number") {
          stateRef.current.onSelectTube?.(hits[0].object.userData.tubeIndex);
        }
      }
    };

    domEl.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("pointerup", onPointerUp);

    // ==========================================
    // 10. REAL-TIME ANIMATION LOOP
    // ==========================================
    const clock = new THREE.Clock();
    const tmpColorA = new THREE.Color();
    const tmpColorB = new THREE.Color();
    const camTargetPos = new THREE.Vector3();
    const camLookTarget = new THREE.Vector3(0, 1.22, 0);

    const animate = () => {
      animFrameRef.current = requestAnimationFrame(animate);
      const delta = Math.min(clock.getDelta(), 0.05);
      const elapsed = clock.getElapsedTime();
      const s = stateRef.current;

      // Start new dropper or strip test animation whenever testTriggerSeq increments
      if (s.testTriggerSeq !== animSeqHandledRef.current && s.activeTestIndex !== null) {
        animSeqHandledRef.current = s.testTriggerSeq;
        activeAnimRef.current = {
          tubeIdx: s.activeTestIndex,
          tool: s.activeTestTool,
          progress: 0,
          active: true,
        };
        if (s.activeTestTool === "strip") {
          stripTipMat.color.setHex(0xfde047);
          stripTipMat.emissive.setHex(0x000000);
          stripTipMat.emissiveIntensity = 0;
        }
      }

      // Reset color blends if testedIds was cleared (Reset clicked)
      if (s.testedIds.length === 0) {
        for (let i = 0; i < PH_SUBSTANCES.length; i++) {
          tubeColorBlendRef.current[i] = THREE.MathUtils.lerp(tubeColorBlendRef.current[i], 0, delta * 8);
          tubeRippleRef.current[i] = 0;
        }
        activeAnimRef.current.active = false;
        stripTipMat.color.setHex(0xfde047);
        stripTipMat.emissiveIntensity = 0;
      }

      // --- A. ACTIVE TOOL ANIMATION (PIPETS DROPS OR pH PAPER STRIP DIP) ---
      const anim = activeAnimRef.current;
      if (anim.active) {
        anim.progress = Math.min(1.0, anim.progress + delta * 0.68);
        const t = anim.progress;
        const targetX = tubePositionsX[anim.tubeIdx];
        const targetSub = PH_SUBSTANCES[anim.tubeIdx];

        if (anim.tool === "dropper") {
          // Keep strip parked on left
          stripToolGroup.position.lerp(stripRestPos, delta * 6);
          stripToolGroup.rotation.z = THREE.MathUtils.lerp(stripToolGroup.rotation.z, 0, delta * 6);

          if (t < 0.28) {
            // Phase 1: Lift pipette straight out of amber bottle & glide above target test tube mouth
            const u = t / 0.28;
            const e = u * u * (3 - 2 * u);
            const arcLift = Math.sin(e * Math.PI) * 0.55;
            pipetteGroup.position.set(
              THREE.MathUtils.lerp(pipetteRestPos.x, targetX, e),
              THREE.MathUtils.lerp(pipetteRestPos.y, 3.42, e) + arcLift,
              THREE.MathUtils.lerp(pipetteRestPos.z, 0.0, e)
            );
            rubberBulb.scale.set(1, 1, 1);
            indicatorDrop.visible = false;
          } else if (t < 0.74) {
            // Phase 2: Hold above tube mouth & squeeze 3 glossy drops into liquid!
            const u = (t - 0.28) / 0.46;
            pipetteGroup.position.set(targetX, 3.42, 0.0);

            // 3 distinct drop cycles
            const dropCycle = (u * 3.0) % 1.0;
            const squeeze = Math.sin(dropCycle * Math.PI);
            rubberBulb.scale.set(1.0 - squeeze * 0.24, 1.0 + squeeze * 0.08, 1.0 - squeeze * 0.24);

            indicatorDrop.visible = true;
            indicatorDrop.position.set(
              targetX,
              THREE.MathUtils.lerp(2.58, 1.78, dropCycle * dropCycle), // Gravity acceleration!
              0.0
            );

            // Trigger surface ripple + swirling diffusion color bloom as drops hit!
            if (u > 0.20) {
              tubeRippleRef.current[anim.tubeIdx] = Math.min(1.0, (u - 0.20) * 1.4);
              tubeColorBlendRef.current[anim.tubeIdx] = Math.max(
                tubeColorBlendRef.current[anim.tubeIdx],
                Math.min(1.0, (u - 0.18) * 1.35)
              );
            }
          } else {
            // Phase 3: Return pipette cleanly back into Universal Indicator bottle
            const u = (t - 0.74) / 0.26;
            const e = u * u * (3 - 2 * u);
            const arcLift = Math.sin(e * Math.PI) * 0.45;
            pipetteGroup.position.set(
              THREE.MathUtils.lerp(targetX, pipetteRestPos.x, e),
              THREE.MathUtils.lerp(3.42, pipetteRestPos.y, e) + arcLift,
              THREE.MathUtils.lerp(0.0, pipetteRestPos.z, e)
            );
            rubberBulb.scale.set(1, 1, 1);
            indicatorDrop.visible = false;
          }
        } else {
          // Mode 2: pH Litmus Paper Strip Dip Animation!
          pipetteGroup.position.lerp(pipetteRestPos, delta * 6);
          rubberBulb.scale.set(1, 1, 1);
          indicatorDrop.visible = false;

          if (t < 0.25) {
            // Lift tweezers & yellow strip over target test tube
            const u = t / 0.25;
            const e = u * u * (3 - 2 * u);
            stripToolGroup.position.set(
              THREE.MathUtils.lerp(stripRestPos.x, targetX, e),
              THREE.MathUtils.lerp(stripRestPos.y, 3.35, e) + Math.sin(e * Math.PI) * 0.4,
              THREE.MathUtils.lerp(stripRestPos.z, 0.0, e)
            );
          } else if (t < 0.56) {
            // Dip bottom half of strip smoothly down into liquid inside test tube!
            const u = (t - 0.25) / 0.31;
            const dipDepth = Math.sin(Math.min(1, u * 1.6) * Math.PI * 0.5);
            stripToolGroup.position.set(targetX, THREE.MathUtils.lerp(3.35, 2.02, dipDepth), 0.0);

            // As strip touches liquid, dipped paper tip transforms to the exact pH color!
            if (u > 0.35) {
              const colorProg = Math.min(1.0, (u - 0.35) * 1.8);
              tmpColorA.setHex(0xfde047);
              tmpColorB.setHex(targetSub.indicatorColorHex);
              stripTipMat.color.copy(tmpColorA).lerp(tmpColorB, colorProg);
              stripTipMat.emissive.setHex(targetSub.indicatorColorHex);
              stripTipMat.emissiveIntensity = colorProg * 0.32;

              tubeRippleRef.current[anim.tubeIdx] = Math.min(1.0, colorProg);
              tubeColorBlendRef.current[anim.tubeIdx] = Math.max(
                tubeColorBlendRef.current[anim.tubeIdx],
                colorProg
              );
            }
          } else if (t < 0.80) {
            // Lift colored strip back out above the tube briefly so student sees the dyed paper clearly!
            const u = (t - 0.56) / 0.24;
            const e = u * u * (3 - 2 * u);
            stripToolGroup.position.set(targetX, THREE.MathUtils.lerp(2.02, 3.18, e), 0.0);
          } else {
            // Return tweezers & strip smoothly to left bench
            const u = (t - 0.80) / 0.20;
            const e = u * u * (3 - 2 * u);
            stripToolGroup.position.set(
              THREE.MathUtils.lerp(targetX, stripRestPos.x, e),
              THREE.MathUtils.lerp(3.18, stripRestPos.y, e),
              THREE.MathUtils.lerp(0.0, stripRestPos.z, e)
            );
          }
        }

        if (t >= 1.0) {
          anim.active = false;
          indicatorDrop.visible = false;
        }
      } else {
        pipetteGroup.position.lerp(pipetteRestPos, delta * 5);
        stripToolGroup.position.lerp(stripRestPos, delta * 5);
        rubberBulb.scale.set(1, 1, 1);
        indicatorDrop.visible = false;
      }

      // --- B. UPDATE ALL 7 TEST TUBES (COLOR DIFFUSION, RIPPLES, GLOW, BADGES) ---
      PH_SUBSTANCES.forEach((sub, idx) => {
        const tv = tubeVisuals[idx];
        const isTested = s.testedIds.includes(sub.id);
        const isSelected = s.selectedIndex === idx;

        // Ensure tested tubes smoothly reach full vibrant rainbow color
        if (isTested) {
          tubeColorBlendRef.current[idx] = THREE.MathUtils.lerp(tubeColorBlendRef.current[idx], 1.0, delta * 3.2);
        }

        const blend = tubeColorBlendRef.current[idx];
        tmpColorA.setHex(sub.initialColorHex);
        tmpColorB.setHex(sub.indicatorColorHex);

        tv.liquidMat.color.copy(tmpColorA).lerp(tmpColorB, blend);
        tv.liquidMat.emissive.setHex(sub.indicatorColorHex);
        tv.liquidMat.emissiveIntensity = blend * 0.26;
        tv.liquidMat.opacity = THREE.MathUtils.lerp(sub.initialOpacity + 0.36, 0.90, blend);

        tv.meniscusMat.color.copy(tv.liquidMat.color);

        // Soft glowing rainbow light on tested tubes
        tv.tubeGlowLight.intensity = THREE.MathUtils.lerp(tv.tubeGlowLight.intensity, blend * 1.25, delta * 4);

        // Selection ring pulse under currently focused test tube
        const haloMat = tv.selectionHalo.material as THREE.MeshBasicMaterial;
        haloMat.opacity = THREE.MathUtils.lerp(
          haloMat.opacity,
          isSelected ? 0.65 + Math.sin(elapsed * 5) * 0.2 : 0.0,
          delta * 6
        );
        haloMat.color.setHex(isTested ? sub.indicatorColorHex : 0x38bdf8);

        // Surface ripple & swirling diffusion plume decay
        if (tubeRippleRef.current[idx] > 0.01) {
          const rp = tubeRippleRef.current[idx];
          const rMat = tv.rippleMesh.material as THREE.MeshBasicMaterial;
          rMat.opacity = Math.sin(rp * Math.PI) * 0.85;
          tv.rippleMesh.scale.setScalar(0.55 + rp * 0.75);

          const dMat = tv.diffusionMesh.material as THREE.MeshStandardMaterial;
          dMat.opacity = Math.sin(rp * Math.PI) * 0.75;
          tv.diffusionMesh.position.y = tubeRadius + liquidHeight - 0.12 - rp * 0.95;
          tv.diffusionMesh.scale.set(0.65 + rp * 0.45, 0.8 + rp * 1.4, 0.65 + rp * 0.45);

          if (!anim.active || anim.tubeIdx !== idx) {
            tubeRippleRef.current[idx] = Math.max(0, rp - delta * 1.2);
          }
        } else {
          (tv.rippleMesh.material as THREE.MeshBasicMaterial).opacity = 0;
          (tv.diffusionMesh.material as THREE.MeshStandardMaterial).opacity = 0;
        }

        // Update front rack nameplate badge texture ONLY when tested state flips (zero per-frame alloc!)
        if (tv.badgeTestedState !== isTested) {
          tv.badgeTestedState = isTested;
          const bMat = tv.badgeMesh.material as THREE.MeshBasicMaterial;
          if (bMat.map) bMat.map.dispose();
          bMat.map = createTubeBadgeTexture(sub.shortName, `pH ${sub.ph.toFixed(1)}`, sub.indicatorCss, isTested);
          bMat.needsUpdate = true;
        }
      });

      // --- C. SMOOTH CAMERA FRAMING (Full Rack + Side Tools vs Close-Up on Selected Tube) ---
      const safeAspect = Math.max(0.75, camera.aspect);
      const focusX = s.cameraView === "closeup" ? tubePositionsX[s.selectedIndex] : 0;
      const dist =
        s.cameraView === "closeup"
          ? Math.max(4.8, 6.2 / safeAspect)
          : Math.max(8.55, 15.6 / safeAspect);
      const targetLookY = s.cameraView === "closeup" ? 1.65 : 1.45;

      camTargetPos.set(
        focusX + Math.sin(orbitYawRef.current) * Math.cos(orbitPitchRef.current) * dist,
        Math.sin(orbitPitchRef.current) * dist + 0.78,
        Math.cos(orbitYawRef.current) * Math.cos(orbitPitchRef.current) * dist
      );
      camera.position.lerp(camTargetPos, delta * 4.2);
      camLookTarget.lerp(new THREE.Vector3(focusX, targetLookY, 0), delta * 4.2);
      camera.lookAt(camLookTarget);

      renderer.render(scene, camera);
    };

    animFrameRef.current = requestAnimationFrame(animate);

    const handleResize = () => {
      if (!container || !rendererRef.current || !cameraRef.current) return;
      const w = container.clientWidth || 860;
      const h = container.clientHeight || 460;
      cameraRef.current.aspect = w / h;
      cameraRef.current.updateProjectionMatrix();
      rendererRef.current.setSize(w, h);
    };
    window.addEventListener("resize", handleResize);

    return () => {
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
      domEl.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
      window.removeEventListener("resize", handleResize);
      renderer.dispose();
      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div
      ref={mountRef}
      className="relative w-full h-full min-h-[260px] select-none cursor-grab active:cursor-grabbing overflow-hidden"
    />
  );
};
