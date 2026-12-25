// VolcanoScene3D.tsx
// Photorealistic 3D Laboratory WebGL Simulation for "Volcano Reaction: Acid-Base Effervescence"
// Features:
// - High-res sculpted basalt volcanic cone with procedural rock albedo + bump + roughness maps
// - Terrain-hugging flowing lava rivers with animated scrolling frothy lava texture
// - Dynamic vertex-displaced bubbling foam crown & overflowing crater collar
// - Real soft shadows, laboratory bench & stainless-rimmed catch-tray
// - Authentic lab glassware: Baking Soda reagent jar & scoopula, Dish Soap/Dye glass dropper,
//   and graduated 250ml Erlenmeyer Vinegar flask with gravity-leveled pouring liquid
// - Rising translucent CO2 effervescence bubbles, billowing mist, crater glow, and 360° orbit/presets

import React, { useEffect, useRef } from "react";
import * as THREE from "three";

export type EruptionPower = "mild" | "strong" | "super";
export type CameraPreset = "overview" | "crater" | "orbit";

export interface VolcanoScene3DProps {
  hasBakingSoda: boolean;
  hasLavaDye: boolean;
  hasVinegar: boolean;
  isErupting: boolean;
  eruptionProgress: number; // 0.0 to 1.0
  eruptionPower: EruptionPower;
  surgeCount: number;
  cameraPreset: CameraPreset;
}

// Shared deterministic terrain height/radius function so lava rivers hug the exact rock surface
function getVolcanoSurfaceRadius(angle: number, hNorm: number): number {
  const baseR = THREE.MathUtils.lerp(2.15, 0.50, hNorm);
  // Natural concave stratovolcano silhouette
  const concave = 1.0 - Math.sin(hNorm * Math.PI) * 0.16;
  // Multi-octave craggy basalt ridges & carved gullies (6 natural channels)
  const gully = -Math.pow(Math.abs(Math.sin(angle * 3.0 + 0.35)), 2.2) * 0.11 * (0.25 + (1 - hNorm) * 0.75);
  const ridge1 = Math.sin(angle * 6.0 + hNorm * 1.8) * 0.065;
  const ridge2 = Math.cos(angle * 11.0 - hNorm * 3.2) * 0.032;
  const ridge3 = Math.sin(angle * 17.0 + hNorm * 5.0) * 0.015;
  const roughnessWeight = 0.28 + (1 - hNorm) * 0.72;
  return baseR * concave + (ridge1 + ridge2 + ridge3) * roughnessWeight + gully;
}

function getCraterRimWave(angle: number): number {
  return Math.sin(angle * 5.0 + 0.4) * 0.048 + Math.cos(angle * 8.0) * 0.024 + Math.sin(angle * 3.0) * 0.02;
}

export const VolcanoScene3D: React.FC<VolcanoScene3DProps> = ({
  hasBakingSoda,
  hasLavaDye,
  hasVinegar,
  isErupting,
  eruptionProgress,
  eruptionPower,
  surgeCount,
  cameraPreset,
}) => {
  const mountRef = useRef<HTMLDivElement>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const animFrameRef = useRef<number | null>(null);

  // Orbit controls state
  const orbitYawRef = useRef<number>(0.15);
  const orbitPitchRef = useRef<number>(0.42);
  const orbitDistRef = useRef<number>(7.2);
  const lookYRef = useRef<number>(1.15);
  const isDraggingRef = useRef<boolean>(false);
  const lastPointerRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });

  // Animation progress refs
  const sodaAnimRef = useRef<number>(0);
  const dyeAnimRef = useRef<number>(0);
  const vinegarAnimRef = useRef<number>(0);
  const vinegarPouredOnceRef = useRef<boolean>(false);
  const lastSurgeRef = useRef<number>(0);

  const stateRef = useRef({
    hasBakingSoda,
    hasLavaDye,
    hasVinegar,
    isErupting,
    eruptionProgress,
    eruptionPower,
    surgeCount,
    cameraPreset,
  });

  useEffect(() => {
    stateRef.current = {
      hasBakingSoda,
      hasLavaDye,
      hasVinegar,
      isErupting,
      eruptionProgress,
      eruptionPower,
      surgeCount,
      cameraPreset,
    };
  }, [
    hasBakingSoda,
    hasLavaDye,
    hasVinegar,
    isErupting,
    eruptionProgress,
    eruptionPower,
    surgeCount,
    cameraPreset,
  ]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth || 840;
    const height = container.clientHeight || 480;

    // 1. Scene & Camera
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(38, width / height, 0.1, 60);
    camera.position.set(0, 3.4, 7.2);
    camera.lookAt(0, 1.15, 0);
    cameraRef.current = camera;

    // 2. Renderer with Soft Studio Shadows & Filmic Tone Mapping
    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: "high-performance",
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.localClippingEnabled = true;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    container.appendChild(renderer.domElement);
    rendererRef.current = renderer;

    // 3. Cinematic Studio + Volcanic Lighting Rig
    const hemiLight = new THREE.HemisphereLight(0xe2e8f0, 0x1e1b18, 0.95);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff7ed, 2.3);
    keyLight.position.set(5.5, 9.5, 6.0);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.width = 1024;
    keyLight.shadow.mapSize.height = 1024;
    keyLight.shadow.camera.near = 1;
    keyLight.shadow.camera.far = 24;
    keyLight.shadow.camera.left = -5.5;
    keyLight.shadow.camera.right = 5.5;
    keyLight.shadow.camera.top = 5.5;
    keyLight.shadow.camera.bottom = -5.5;
    keyLight.shadow.bias = -0.0005;
    scene.add(keyLight);

    const coolRimLight = new THREE.DirectionalLight(0x93c5fd, 1.15);
    coolRimLight.position.set(-6.0, 5.5, -4.5);
    scene.add(coolRimLight);

    const warmFillLight = new THREE.DirectionalLight(0xfdba74, 0.65);
    warmFillLight.position.set(4.0, 3.0, -5.0);
    scene.add(warmFillLight);

    // Dynamic Eruption Magma Glow Light inside Crater
    const craterLight = new THREE.PointLight(0xff4500, 0.0, 8.5, 1.5);
    craterLight.position.set(0, 2.45, 0);
    scene.add(craterLight);

    // Secondary Warm Rim Bounce Light on tray during lava flow
    const trayGlowLight = new THREE.PointLight(0xf97316, 0.0, 6.0, 1.6);
    trayGlowLight.position.set(0, 0.85, 1.8);
    scene.add(trayGlowLight);

    // ==========================================
    // PROCEDURAL HIGH-RES PBR TEXTURES
    // ==========================================
    const createBasaltTextures = () => {
      const size = 512;
      const albedoCanvas = document.createElement("canvas");
      albedoCanvas.width = size;
      albedoCanvas.height = size;
      const aCtx = albedoCanvas.getContext("2d");

      const bumpCanvas = document.createElement("canvas");
      bumpCanvas.width = size;
      bumpCanvas.height = size;
      const bCtx = bumpCanvas.getContext("2d");

      if (aCtx && bCtx) {
        // Volcanic basalt vertical tone: charred obsidian near crater, warm earthy basalt mid-slope, dark ash base
        const grad = aCtx.createLinearGradient(0, 0, 0, size);
        grad.addColorStop(0.0, "#1c1310");
        grad.addColorStop(0.18, "#2c1c15");
        grad.addColorStop(0.55, "#422b20");
        grad.addColorStop(0.85, "#33221a");
        grad.addColorStop(1.0, "#231914");
        aCtx.fillStyle = grad;
        aCtx.fillRect(0, 0, size, size);

        bCtx.fillStyle = "#808080";
        bCtx.fillRect(0, 0, size, size);

        // Layered geological flow strata & vertical erosion grooves
        for (let i = 0; i < 240; i++) {
          const x = Math.random() * size;
          const y = Math.random() * size;
          const w = 3 + Math.random() * 14;
          const h = 35 + Math.random() * 160;
          const isDark = i % 2 === 0;
          aCtx.fillStyle = isDark
            ? "rgba(14, 10, 8, 0.38)"
            : i % 3 === 0
            ? "rgba(110, 72, 50, 0.25)"
            : "rgba(82, 65, 56, 0.28)";
          aCtx.fillRect(x, y, w, h);

          bCtx.fillStyle = isDark ? "rgba(40,40,40,0.45)" : "rgba(215,215,215,0.42)";
          bCtx.fillRect(x, y, w, h);
        }

        // Porous volcanic pumice/basalt micro-pitting
        for (let i = 0; i < 4200; i++) {
          const x = Math.random() * size;
          const y = Math.random() * size;
          const r = 0.6 + Math.random() * 2.4;
          const bright = Math.random() > 0.55;
          aCtx.fillStyle = bright ? "rgba(145, 112, 90, 0.18)" : "rgba(10, 8, 6, 0.36)";
          aCtx.beginPath();
          aCtx.arc(x, y, r, 0, Math.PI * 2);
          aCtx.fill();

          bCtx.fillStyle = bright ? "rgba(235,235,235,0.35)" : "rgba(25,25,25,0.45)";
          bCtx.beginPath();
          bCtx.arc(x, y, r, 0, Math.PI * 2);
          bCtx.fill();
        }
      }

      const map = new THREE.CanvasTexture(albedoCanvas);
      map.wrapS = THREE.RepeatWrapping;
      map.wrapT = THREE.ClampToEdgeWrapping;
      map.repeat.set(2, 1);

      const bumpMap = new THREE.CanvasTexture(bumpCanvas);
      bumpMap.wrapS = THREE.RepeatWrapping;
      bumpMap.wrapT = THREE.ClampToEdgeWrapping;
      bumpMap.repeat.set(2, 1);

      return { map, bumpMap };
    };

    const createFrothyLavaTexture = () => {
      const size = 256;
      const canvas = document.createElement("canvas");
      canvas.width = size;
      canvas.height = size;
      const ctx = canvas.getContext("2d");

      const bumpCanvas = document.createElement("canvas");
      bumpCanvas.width = size;
      bumpCanvas.height = size;
      const bCtx = bumpCanvas.getContext("2d");

      if (ctx && bCtx) {
        ctx.fillStyle = "#ea580c";
        ctx.fillRect(0, 0, size, size);
        bCtx.fillStyle = "#606060";
        bCtx.fillRect(0, 0, size, size);

        // Swirled effervescent foam ribbons & hundreds of tiny glossy bubbles
        for (let i = 0; i < 650; i++) {
          const x = Math.random() * size;
          const y = Math.random() * size;
          const r = 2 + Math.random() * 10;

          const grad = ctx.createRadialGradient(x - r * 0.25, y - r * 0.25, r * 0.1, x, y, r);
          if (i % 5 === 0) {
            grad.addColorStop(0, "rgba(255, 247, 237, 0.92)");
            grad.addColorStop(0.55, "rgba(251, 146, 60, 0.72)");
            grad.addColorStop(1, "rgba(220, 38, 38, 0.15)");
          } else {
            grad.addColorStop(0, "rgba(254, 215, 170, 0.75)");
            grad.addColorStop(0.5, "rgba(249, 115, 22, 0.65)");
            grad.addColorStop(1, "rgba(185, 28, 28, 0.2)");
          }
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(x, y, r, 0, Math.PI * 2);
          ctx.fill();

          const bGrad = bCtx.createRadialGradient(x, y, 0, x, y, r);
          bGrad.addColorStop(0, "rgba(255,255,255,0.95)");
          bGrad.addColorStop(0.7, "rgba(170,170,170,0.5)");
          bGrad.addColorStop(1, "rgba(50,50,50,0)");
          bCtx.fillStyle = bGrad;
          bCtx.beginPath();
          bCtx.arc(x, y, r, 0, Math.PI * 2);
          bCtx.fill();
        }
      }

      const map = new THREE.CanvasTexture(canvas);
      map.wrapS = THREE.RepeatWrapping;
      map.wrapT = THREE.RepeatWrapping;
      map.repeat.set(2, 4);

      const bumpMap = new THREE.CanvasTexture(bumpCanvas);
      bumpMap.wrapS = THREE.RepeatWrapping;
      bumpMap.wrapT = THREE.RepeatWrapping;
      bumpMap.repeat.set(2, 4);

      return { map, bumpMap };
    };

    const createClassicFizzTexture = () => {
      const size = 256;
      const canvas = document.createElement("canvas");
      canvas.width = size;
      canvas.height = size;
      const ctx = canvas.getContext("2d");
      if (ctx) {
        ctx.fillStyle = "#fef3c7";
        ctx.fillRect(0, 0, size, size);
        for (let i = 0; i < 650; i++) {
          const x = Math.random() * size;
          const y = Math.random() * size;
          const r = 2 + Math.random() * 9;
          const grad = ctx.createRadialGradient(x - r * 0.2, y - r * 0.2, r * 0.1, x, y, r);
          grad.addColorStop(0, "rgba(255, 255, 255, 0.95)");
          grad.addColorStop(0.6, "rgba(253, 230, 138, 0.65)");
          grad.addColorStop(1, "rgba(217, 119, 6, 0.15)");
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(x, y, r, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      const map = new THREE.CanvasTexture(canvas);
      map.wrapS = THREE.RepeatWrapping;
      map.wrapT = THREE.RepeatWrapping;
      map.repeat.set(2, 4);
      return map;
    };

    const createVaporPlumeTexture = () => {
      const canvas = document.createElement("canvas");
      canvas.width = 64;
      canvas.height = 64;
      const ctx = canvas.getContext("2d");
      if (ctx) {
        ctx.clearRect(0, 0, 64, 64);
        const grad = ctx.createRadialGradient(32, 32, 2, 32, 32, 30);
        grad.addColorStop(0, "rgba(255, 255, 255, 0.90)");
        grad.addColorStop(0.4, "rgba(255, 244, 230, 0.45)");
        grad.addColorStop(0.75, "rgba(226, 232, 240, 0.14)");
        grad.addColorStop(1, "rgba(226, 232, 240, 0)");
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(32, 32, 30, 0, Math.PI * 2);
        ctx.fill();
      }
      return new THREE.CanvasTexture(canvas);
    };

    const createFlaskLabelTexture = (title: string, formula: string, accent: string, sub: string) => {
      const canvas = document.createElement("canvas");
      canvas.width = 256;
      canvas.height = 140;
      const ctx = canvas.getContext("2d");
      if (ctx) {
        ctx.fillStyle = "#f8fafc";
        ctx.fillRect(0, 0, 256, 140);
        ctx.fillStyle = accent;
        ctx.fillRect(0, 0, 256, 28);
        ctx.strokeStyle = "#94a3b8";
        ctx.lineWidth = 6;
        ctx.strokeRect(3, 3, 250, 134);

        ctx.fillStyle = "#ffffff";
        ctx.font = "900 14px Inter, sans-serif";
        ctx.textAlign = "center";
        ctx.fillText(sub, 128, 19);

        ctx.fillStyle = "#0f172a";
        ctx.font = "900 26px Inter, sans-serif";
        ctx.fillText(title, 128, 68);

        ctx.fillStyle = accent;
        ctx.font = "bold 22px monospace";
        ctx.fillText(formula, 128, 108);
      }
      return new THREE.CanvasTexture(canvas);
    };

    const createFlaskScaleTexture = () => {
      const canvas = document.createElement("canvas");
      canvas.width = 512;
      canvas.height = 512;
      const ctx = canvas.getContext("2d");
      if (ctx) {
        ctx.clearRect(0, 0, 512, 512);
        ctx.strokeStyle = "rgba(255,255,255,0.88)";
        ctx.fillStyle = "rgba(255,255,255,0.92)";
        ctx.lineWidth = 4;
        const x = 220;
        ctx.beginPath();
        ctx.moveTo(x, 120);
        ctx.lineTo(x, 400);
        ctx.stroke();

        const marks = [
          { y: 140, label: "200ml" },
          { y: 225, label: "150ml" },
          { y: 310, label: "100ml" },
          { y: 395, label: "50ml" },
        ];
        ctx.font = "bold 26px Inter, sans-serif";
        marks.forEach((m) => {
          ctx.beginPath();
          ctx.moveTo(x, m.y);
          ctx.lineTo(x + 48, m.y);
          ctx.stroke();
          ctx.fillText(m.label, x + 58, m.y + 8);
        });
      }
      return new THREE.CanvasTexture(canvas);
    };

    // Shared Realistic PBR Materials
    const glassMat = new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      transmission: 0.92,
      opacity: 0.36,
      transparent: true,
      roughness: 0.04,
      metalness: 0.0,
      ior: 1.52,
      thickness: 0.22,
      clearcoat: 1.0,
      clearcoatRoughness: 0.04,
      depthWrite: false,
      side: THREE.DoubleSide,
    });

    const chromeMat = new THREE.MeshStandardMaterial({
      color: 0xe2e8f0,
      metalness: 0.92,
      roughness: 0.14,
    });

    const basaltTex = createBasaltTextures();
    const lavaTex = createFrothyLavaTexture();
    const fizzMap = createClassicFizzTexture();

    // ==========================================
    // 4. LABORATORY WORKBENCH SURFACE (Receives Shadows)
    // ==========================================
    const benchSurface = new THREE.Mesh(
      new THREE.CylinderGeometry(5.8, 5.8, 0.16, 64),
      new THREE.MeshStandardMaterial({
        color: 0x1e293b,
        roughness: 0.42,
        metalness: 0.22,
      })
    );
    benchSurface.position.set(0, -0.08, 0);
    benchSurface.receiveShadow = true;
    scene.add(benchSurface);

    const benchRing = new THREE.Mesh(
      new THREE.TorusGeometry(5.8, 0.03, 12, 64),
      new THREE.MeshStandardMaterial({ color: 0x475569, metalness: 0.65, roughness: 0.3 })
    );
    benchRing.rotation.x = Math.PI / 2;
    benchRing.position.set(0, 0.0, 0);
    scene.add(benchRing);

    // ==========================================
    // 5. STAINLESS-RIMMED CATCH TRAY & HIGH-RES SCULPTED VOLCANO
    // ==========================================
    const volcanoGroup = new THREE.Group();
    scene.add(volcanoGroup);

    // Brushed Dark Laboratory Catch Tray
    const trayMat = new THREE.MeshStandardMaterial({
      color: 0x0f172a,
      roughness: 0.32,
      metalness: 0.45,
    });
    const trayBase = new THREE.Mesh(new THREE.CylinderGeometry(2.45, 2.52, 0.14, 64), trayMat);
    trayBase.position.set(0, 0.07, 0);
    trayBase.receiveShadow = true;
    trayBase.castShadow = true;
    volcanoGroup.add(trayBase);

    // Rolled Stainless Steel Catch-Tray Lip
    const traySteelRim = new THREE.Mesh(new THREE.TorusGeometry(2.45, 0.055, 18, 64), chromeMat);
    traySteelRim.rotation.x = Math.PI / 2;
    traySteelRim.position.set(0, 0.15, 0);
    volcanoGroup.add(traySteelRim);

    // Dark volcanic sand & gravel bed inside catch tray
    const trayBed = new THREE.Mesh(
      new THREE.CircleGeometry(2.39, 56),
      new THREE.MeshStandardMaterial({
        color: 0x261d19,
        bumpMap: basaltTex.bumpMap,
        bumpScale: 0.04,
        roughness: 0.94,
      })
    );
    trayBed.rotation.x = -Math.PI / 2;
    trayBed.position.set(0, 0.145, 0);
    trayBed.receiveShadow = true;
    volcanoGroup.add(trayBed);

    // High-Resolution Sculpted Stratovolcano Cone (96 radial x 36 vertical segments)
    const coneHeight = 2.08;
    const coneBaseY = 0.14;
    const coneGeo = new THREE.CylinderGeometry(0.50, 2.15, coneHeight, 96, 36, true);
    const posAttr = coneGeo.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < posAttr.count; i++) {
      const x = posAttr.getX(i);
      const y = posAttr.getY(i);
      const z = posAttr.getZ(i);
      const angle = Math.atan2(z, x);
      const hNorm = (y + coneHeight / 2) / coneHeight; // 0 bottom -> 1 top crater lip
      const newR = getVolcanoSurfaceRadius(angle, hNorm);
      const rimWave = hNorm > 0.88 ? getCraterRimWave(angle) * ((hNorm - 0.88) / 0.12) : 0;
      posAttr.setXYZ(i, Math.cos(angle) * newR, y + rimWave, Math.sin(angle) * newR);
    }
    coneGeo.computeVertexNormals();

    const volcanoRockMat = new THREE.MeshStandardMaterial({
      map: basaltTex.map,
      bumpMap: basaltTex.bumpMap,
      bumpScale: 0.11,
      roughness: 0.90,
      metalness: 0.08,
      side: THREE.DoubleSide,
    });
    const volcanoMesh = new THREE.Mesh(coneGeo, volcanoRockMat);
    volcanoMesh.position.set(0, coneBaseY + coneHeight / 2, 0);
    volcanoMesh.castShadow = true;
    volcanoMesh.receiveShadow = true;
    volcanoGroup.add(volcanoMesh);

    // Sculpted Thick Caldera Rim Collar (gives solid rock thickness at mouth)
    const rimTorusGeo = new THREE.TorusGeometry(0.49, 0.075, 16, 64);
    const rPos = rimTorusGeo.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < rPos.count; i++) {
      const rx = rPos.getX(i);
      const ry = rPos.getY(i);
      const rz = rPos.getZ(i);
      const ang = Math.atan2(ry, rx);
      rPos.setZ(i, rz + getCraterRimWave(ang));
    }
    rimTorusGeo.computeVertexNormals();
    const calderaRimMesh = new THREE.Mesh(rimTorusGeo, volcanoRockMat);
    calderaRimMesh.rotation.x = Math.PI / 2;
    calderaRimMesh.position.set(0, coneBaseY + coneHeight - 0.03, 0);
    volcanoGroup.add(calderaRimMesh);

    // Deep Inner Caldera Throat & Glowing Chamber Floor
    const innerThroat = new THREE.Mesh(
      new THREE.CylinderGeometry(0.48, 0.34, 0.78, 40, 1, true),
      new THREE.MeshStandardMaterial({
        color: 0x160d0a,
        bumpMap: basaltTex.bumpMap,
        bumpScale: 0.08,
        roughness: 0.96,
        side: THREE.BackSide,
      })
    );
    innerThroat.position.set(0, coneBaseY + coneHeight - 0.40, 0);
    volcanoGroup.add(innerThroat);

    const craterChamberFloor = new THREE.Mesh(
      new THREE.CircleGeometry(0.35, 32),
      new THREE.MeshStandardMaterial({
        color: 0x1a0e0a,
        emissive: 0x000000,
        roughness: 0.9,
      })
    );
    craterChamberFloor.rotation.x = -Math.PI / 2;
    craterChamberFloor.position.set(0, coneBaseY + coneHeight - 0.76, 0);
    volcanoGroup.add(craterChamberFloor);

    // Realistic Basalt Boulders & Rock Outcrops clustered naturally around base
    const boulderColors = [0x291e19, 0x3b2a22, 0x1f1916, 0x4a3428];
    for (let i = 0; i < 18; i++) {
      const ang = (i / 18) * Math.PI * 2 + (i % 3) * 0.14;
      const dist = 1.98 + (i % 4) * 0.095;
      const boulder = new THREE.Mesh(
        new THREE.DodecahedronGeometry(0.09 + (i % 5) * 0.028, 1),
        new THREE.MeshStandardMaterial({
          color: boulderColors[i % boulderColors.length],
          bumpMap: basaltTex.bumpMap,
          bumpScale: 0.05,
          roughness: 0.92,
        })
      );
      boulder.position.set(Math.cos(ang) * dist, 0.19, Math.sin(ang) * dist);
      boulder.scale.set(1.25, 0.58 + (i % 3) * 0.12, 1.0);
      boulder.rotation.set(i * 0.6, i * 1.1, 0.2);
      boulder.castShadow = true;
      boulder.receiveShadow = true;
      volcanoGroup.add(boulder);
    }

    // ==========================================
    // 6. CRATER REAGENT CONTENTS (Baking Soda & Lava Dye)
    // ==========================================
    const sodaMoundGeo = new THREE.ConeGeometry(0.39, 0.30, 32);
    sodaMoundGeo.translate(0, 0.15, 0);
    const sodaMoundMat = new THREE.MeshStandardMaterial({
      color: 0xf8fafc,
      roughness: 0.95,
      metalness: 0.02,
    });
    const sodaMound = new THREE.Mesh(sodaMoundGeo, sodaMoundMat);
    sodaMound.position.set(0, coneBaseY + coneHeight - 0.74, 0);
    sodaMound.scale.set(0.001, 0.001, 0.001);
    sodaMound.visible = false;
    volcanoGroup.add(sodaMound);

    const dyePool = new THREE.Mesh(
      new THREE.CylinderGeometry(0.43, 0.35, 0.18, 32),
      new THREE.MeshPhysicalMaterial({
        color: 0xe11d48,
        emissive: 0x9f1239,
        emissiveIntensity: 0.45,
        roughness: 0.12,
        clearcoat: 1.0,
        transparent: true,
        opacity: 0.94,
      })
    );
    dyePool.position.set(0, coneBaseY + coneHeight - 0.54, 0);
    dyePool.visible = false;
    volcanoGroup.add(dyePool);

    // ==========================================
    // 7. REAGENT 1: BAKING SODA APOTHECARY JAR & SCOOPULA (Left Bench, x = -3.15)
    // ==========================================
    const sodaJarGroup = new THREE.Group();
    sodaJarGroup.position.set(-3.15, 0.0, 0.35);
    scene.add(sodaJarGroup);

    // Clear Glass Reagent Jar with Powder Inside
    const jarGlass = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.44, 0.78, 36, 1, true), glassMat);
    jarGlass.position.set(0, 0.40, 0);
    jarGlass.renderOrder = 10;
    sodaJarGroup.add(jarGlass);

    const jarBaseGlass = new THREE.Mesh(new THREE.CylinderGeometry(0.44, 0.44, 0.05, 36), glassMat);
    jarBaseGlass.position.set(0, 0.025, 0);
    sodaJarGroup.add(jarBaseGlass);

    const jarLip = new THREE.Mesh(new THREE.TorusGeometry(0.46, 0.03, 14, 36), glassMat);
    jarLip.rotation.x = Math.PI / 2;
    jarLip.position.set(0, 0.79, 0);
    sodaJarGroup.add(jarLip);

    // Powder fill inside jar
    const jarPowder = new THREE.Mesh(new THREE.CylinderGeometry(0.41, 0.40, 0.56, 32), sodaMoundMat);
    jarPowder.position.set(0, 0.31, 0);
    jarPowder.castShadow = true;
    sodaJarGroup.add(jarPowder);

    const jarPowderPeak = new THREE.Mesh(new THREE.ConeGeometry(0.41, 0.14, 28), sodaMoundMat);
    jarPowderPeak.position.set(0, 0.66, 0);
    sodaJarGroup.add(jarPowderPeak);

    // Crisp Reagent Label on front of jar
    const jarLabel = new THREE.Mesh(
      new THREE.CylinderGeometry(0.465, 0.448, 0.42, 36, 1, true, -0.40 * Math.PI, 0.80 * Math.PI),
      new THREE.MeshBasicMaterial({
        map: createFlaskLabelTexture("Baking Soda", "NaHCO₃", "#2563eb", "BASE • SOLID"),
      })
    );
    jarLabel.position.set(0, 0.38, 0);
    jarLabel.renderOrder = 14;
    sodaJarGroup.add(jarLabel);

    // Stainless Steel Lab Scoopula resting neatly across jar top
    const sodaScoopGroup = new THREE.Group();
    sodaScoopGroup.position.set(-3.15, 0.42, 0.35);
    scene.add(sodaScoopGroup);

    const scoopHandle = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.028, 0.92, 14), chromeMat);
    scoopHandle.rotation.z = Math.PI / 2;
    scoopHandle.position.set(-0.44, 0.42, 0);
    scoopHandle.castShadow = true;
    sodaScoopGroup.add(scoopHandle);

    const scoopBowl = new THREE.Mesh(
      new THREE.SphereGeometry(0.17, 20, 14, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2),
      chromeMat
    );
    scoopBowl.position.set(0.08, 0.45, 0);
    sodaScoopGroup.add(scoopBowl);

    const scoopPowder = new THREE.Mesh(new THREE.ConeGeometry(0.15, 0.16, 20), sodaMoundMat);
    scoopPowder.position.set(0.08, 0.52, 0);
    sodaScoopGroup.add(scoopPowder);

    // Cascading Baking Soda Powder Particles
    const sodaFallCount = 75;
    const sodaFallGeo = new THREE.BufferGeometry();
    const sodaFallPos = new Float32Array(sodaFallCount * 3);
    for (let i = 0; i < sodaFallCount; i++) {
      sodaFallPos[i * 3] = (Math.random() - 0.5) * 0.22;
      sodaFallPos[i * 3 + 1] = 1.60 + Math.random() * 1.15;
      sodaFallPos[i * 3 + 2] = (Math.random() - 0.5) * 0.22;
    }
    sodaFallGeo.setAttribute("position", new THREE.BufferAttribute(sodaFallPos, 3));
    const sodaFallPoints = new THREE.Points(
      sodaFallGeo,
      new THREE.PointsMaterial({ color: 0xffffff, size: 0.065, transparent: true, opacity: 0.0 })
    );
    scene.add(sodaFallPoints);

    // ==========================================
    // 8. REAGENT 2: CRIMSON DYE & SOAP GLASS DROPPER BOTTLE (Front-Left, x = -2.65, z = 1.65)
    // ==========================================
    const dyeBottleGroup = new THREE.Group();
    dyeBottleGroup.position.set(-2.65, 0.0, 1.65);
    scene.add(dyeBottleGroup);

    const dyeBottleGlass = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.30, 0.66, 28), glassMat);
    dyeBottleGlass.position.set(0, 0.33, 0);
    dyeBottleGlass.renderOrder = 10;
    dyeBottleGroup.add(dyeBottleGlass);

    const dyeLiquidInside = new THREE.Mesh(
      new THREE.CylinderGeometry(0.25, 0.27, 0.50, 28),
      new THREE.MeshPhysicalMaterial({
        color: 0xe11d48,
        emissive: 0x881337,
        emissiveIntensity: 0.35,
        roughness: 0.1,
        clearcoat: 1.0,
      })
    );
    dyeLiquidInside.position.set(0, 0.28, 0);
    dyeLiquidInside.castShadow = true;
    dyeBottleGroup.add(dyeLiquidInside);

    const dyeCap = new THREE.Mesh(
      new THREE.CylinderGeometry(0.16, 0.18, 0.14, 24),
      new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.4 })
    );
    dyeCap.position.set(0, 0.72, 0);
    dyeBottleGroup.add(dyeCap);

    const dyeBulb = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.085, 0.14, 8, 16),
      new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.7 })
    );
    dyeBulb.position.set(0, 0.90, 0);
    dyeBottleGroup.add(dyeBulb);

    // Glossy falling crimson droplets
    const dyeDrop = new THREE.Mesh(
      new THREE.SphereGeometry(0.068, 16, 16),
      new THREE.MeshPhysicalMaterial({
        color: 0xf43f5e,
        emissive: 0xbe123c,
        emissiveIntensity: 0.5,
        roughness: 0.05,
        clearcoat: 1.0,
      })
    );
    dyeDrop.scale.set(0.85, 1.35, 0.85);
    dyeDrop.position.set(0, 2.6, 0);
    dyeDrop.visible = false;
    scene.add(dyeDrop);

    // ==========================================
    // 9. REAGENT 3: GRADUATED ERLENMEYER VINEGAR FLASK (Right Bench, x = 3.15, z = 0.35)
    // ==========================================
    const vinegarFlaskGroup = new THREE.Group();
    vinegarFlaskGroup.position.set(3.15, 0.0, 0.35);
    scene.add(vinegarFlaskGroup);

    const flaskBody = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.62, 1.05, 40, 1, true), glassMat);
    flaskBody.position.set(0, 0.54, 0);
    flaskBody.renderOrder = 10;
    vinegarFlaskGroup.add(flaskBody);

    const flaskNeck = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.25, 0.42, 32, 1, true), glassMat);
    flaskNeck.position.set(0, 1.27, 0);
    flaskNeck.renderOrder = 10;
    vinegarFlaskGroup.add(flaskNeck);

    const flaskRim = new THREE.Mesh(new THREE.TorusGeometry(0.26, 0.028, 14, 32), glassMat);
    flaskRim.rotation.x = Math.PI / 2;
    flaskRim.position.set(0, 1.48, 0);
    vinegarFlaskGroup.add(flaskRim);

    const flaskBottom = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.62, 0.04, 40), glassMat);
    flaskBottom.position.set(0, 0.02, 0);
    vinegarFlaskGroup.add(flaskBottom);

    // White Graduation Markings Decal on Flask
    const flaskScaleMesh = new THREE.Mesh(
      new THREE.CylinderGeometry(0.26, 0.625, 1.04, 40, 1, true, -0.35 * Math.PI, 0.70 * Math.PI),
      new THREE.MeshBasicMaterial({
        map: createFlaskScaleTexture(),
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
      })
    );
    flaskScaleMesh.position.set(0, 0.54, 0);
    flaskScaleMesh.renderOrder = 15;
    vinegarFlaskGroup.add(flaskScaleMesh);

    const flaskLabel = new THREE.Mesh(
      new THREE.CylinderGeometry(0.45, 0.55, 0.34, 40, 1, true, -0.38 * Math.PI, 0.76 * Math.PI),
      new THREE.MeshBasicMaterial({
        map: createFlaskLabelTexture("Vinegar", "CH₃COOH", "#d97706", "ACID • 5% SOLN"),
      })
    );
    flaskLabel.position.set(0, 0.35, 0);
    flaskLabel.renderOrder = 14;
    vinegarFlaskGroup.add(flaskLabel);

    // Exact pouring lip anchor on lower-left rim of the flask neck (used every frame to glue stream to glass lip!)
    const flaskSpoutAnchor = new THREE.Object3D();
    flaskSpoutAnchor.position.set(-0.24, 1.48, 0);
    vinegarFlaskGroup.add(flaskSpoutAnchor);

    // Horizontal gravity clipping plane keeps vinegar 100% level AND strictly inside the tapered glass walls!
    const vinegarClipPlane = new THREE.Plane(new THREE.Vector3(0, -1, 0), 0.72);

    // Golden-Amber Translucent Acetic Acid Liquid inside Flask (matches exact inner flask contour)
    const vinegarLiquidMat = new THREE.MeshPhysicalMaterial({
      color: 0xf59e0b,
      transparent: true,
      opacity: 0.78,
      roughness: 0.05,
      transmission: 0.35,
      ior: 1.34,
      clearcoat: 1.0,
      side: THREE.DoubleSide,
      clippingPlanes: [vinegarClipPlane],
    });

    const vinegarBodyFill = new THREE.Mesh(
      new THREE.CylinderGeometry(0.225, 0.585, 1.01, 36),
      vinegarLiquidMat
    );
    vinegarBodyFill.position.set(0, 0.535, 0);
    vinegarFlaskGroup.add(vinegarBodyFill);

    const vinegarNeckFill = new THREE.Mesh(
      new THREE.CylinderGeometry(0.22, 0.225, 0.42, 32),
      vinegarLiquidMat
    );
    vinegarNeckFill.position.set(0, 1.25, 0);
    vinegarFlaskGroup.add(vinegarNeckFill);

    // Dynamic Parabolic Vinegar Stream (updated live every frame from exact glass lip -> volcano crater!)
    const vinegarStreamMat = new THREE.MeshPhysicalMaterial({
      color: 0xfbbf24,
      emissive: 0xd97706,
      emissiveIntensity: 0.18,
      transparent: true,
      opacity: 0.84,
      roughness: 0.04,
      transmission: 0.42,
      ior: 1.34,
      clearcoat: 1.0,
    });
    const streamSegs = 22;
    const streamRadialSegs = 10;
    const streamVertCount = (streamSegs + 1) * (streamRadialSegs + 1);
    const streamPositions = new Float32Array(streamVertCount * 3);
    const streamIndices: number[] = [];
    for (let i = 0; i < streamSegs; i++) {
      for (let j = 0; j < streamRadialSegs; j++) {
        const a = i * (streamRadialSegs + 1) + j;
        const b = a + 1;
        const c = (i + 1) * (streamRadialSegs + 1) + j;
        const d = c + 1;
        streamIndices.push(a, c, b, b, c, d);
      }
    }
    const vinegarStreamGeo = new THREE.BufferGeometry();
    vinegarStreamGeo.setAttribute("position", new THREE.BufferAttribute(streamPositions, 3));
    vinegarStreamGeo.setIndex(streamIndices);
    const vinegarStreamMesh = new THREE.Mesh(vinegarStreamGeo, vinegarStreamMat);
    vinegarStreamMesh.visible = false;
    vinegarStreamMesh.frustumCulled = false;
    scene.add(vinegarStreamMesh);

    const spoutWorldPos = new THREE.Vector3();
    const craterTargetPos = new THREE.Vector3(0.0, 1.66, 0.0);
    const streamCtrlPos = new THREE.Vector3();
    const tmpP = new THREE.Vector3();
    const tmpT = new THREE.Vector3();
    const tmpN = new THREE.Vector3();
    const tmpB = new THREE.Vector3();
    const worldZAxis = new THREE.Vector3(0, 0, 1);

    const updateVinegarStreamGeometry = (
      start: THREE.Vector3,
      end: THREE.Vector3,
      thicknessScale: number,
      timeSec: number
    ) => {
      // Natural free-fall gravity arc leaving horizontally-downward from the tilted neck lip
      streamCtrlPos.set(
        THREE.MathUtils.lerp(start.x, end.x, 0.62),
        THREE.MathUtils.lerp(start.y, end.y, 0.16),
        THREE.MathUtils.lerp(start.z, end.z, 0.5)
      );

      const posArr = vinegarStreamGeo.attributes.position.array as Float32Array;
      let ptr = 0;
      for (let i = 0; i <= streamSegs; i++) {
        const f = i / streamSegs;
        const inv = 1 - f;
        // Quadratic Bezier position
        tmpP.set(
          inv * inv * start.x + 2 * inv * f * streamCtrlPos.x + f * f * end.x,
          inv * inv * start.y + 2 * inv * f * streamCtrlPos.y + f * f * end.y,
          inv * inv * start.z + 2 * inv * f * streamCtrlPos.z + f * f * end.z
        );
        // Tangent vector along stream
        tmpT
          .set(
            2 * inv * (streamCtrlPos.x - start.x) + 2 * f * (end.x - streamCtrlPos.x),
            2 * inv * (streamCtrlPos.y - start.y) + 2 * f * (end.y - streamCtrlPos.y),
            2 * inv * (streamCtrlPos.z - start.z) + 2 * f * (end.z - streamCtrlPos.z)
          )
          .normalize();

        // Build stable orthonormal cross-section frame
        tmpN.crossVectors(tmpT, worldZAxis);
        if (tmpN.lengthSq() < 0.001) tmpN.set(1, 0, 0);
        tmpN.normalize();
        tmpB.crossVectors(tmpT, tmpN).normalize();

        // Realistic stream thinning under gravitational acceleration + subtle liquid shimmer wave
        const shimmer = 1.0 + Math.sin(f * 18.0 - timeSec * 24.0) * 0.12;
        const rad = THREE.MathUtils.lerp(0.052, 0.026, f) * thicknessScale * shimmer;

        for (let j = 0; j <= streamRadialSegs; j++) {
          const ang = (j / streamRadialSegs) * Math.PI * 2;
          const ca = Math.cos(ang) * rad;
          const sa = Math.sin(ang) * rad;
          posArr[ptr++] = tmpP.x + tmpN.x * ca + tmpB.x * sa;
          posArr[ptr++] = tmpP.y + tmpN.y * ca + tmpB.y * sa;
          posArr[ptr++] = tmpP.z + tmpN.z * ca + tmpB.z * sa;
        }
      }
      vinegarStreamGeo.attributes.position.needsUpdate = true;
      vinegarStreamGeo.computeVertexNormals();
    };

    // ==========================================
    // 10. PHOTOREALISTIC GLSL MOLTEN LAVA & VOLCANIC ERUPTION SYSTEM
    //     - Custom GLSL domain-warped FBM blackbody magma shader (white-hot core, fiery orange
    //       currents, cooling dark basalt crust islands, and organic advancing lava fronts)
    //     - 8 sculpted terrain-hugging lava ribbon sheets (flattened organic channels, NOT round tubes!)
    //     - Boiling vertex-displaced caldera magma dome & overflowing molten rim
    //     - Radially expanding glowing lava lake in catch-tray
    //     - 55 ballistic glowing lava bombs/spatter arcing under gravity + 140 volumetric CO2 plumes
    // ==========================================
    const eruptionGroup = new THREE.Group();
    volcanoGroup.add(eruptionGroup);

    const lavaNoiseChunk = /* glsl */ `
      float hash21(vec2 p) {
        p = fract(p * vec2(123.34, 456.21));
        p += dot(p, p + 45.32);
        return fract(p.x * p.y);
      }

      float vnoise(vec2 p) {
        vec2 i = floor(p);
        vec2 f = fract(p);
        f = f * f * (3.0 - 2.0 * f);
        float a = hash21(i);
        float b = hash21(i + vec2(1.0, 0.0));
        float c = hash21(i + vec2(0.0, 1.0));
        float d = hash21(i + vec2(1.0, 1.0));
        return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
      }

      float fbm(vec2 p) {
        float v = 0.0;
        float amp = 0.52;
        mat2 rot = mat2(0.8, 0.6, -0.6, 0.8);
        for (int i = 0; i < 4; i++) {
          v += amp * vnoise(p);
          p = rot * p * 2.05 + vec2(1.7, 9.2);
          amp *= 0.5;
        }
        return v;
      }

      // Authentic molten lava blackbody color ramp (charred basalt crust -> crimson -> orange -> yellow-white core)
      vec3 magmaBlackbody(float heat) {
        vec3 crust   = vec3(0.09, 0.03, 0.02);
        vec3 darkRed = vec3(0.48, 0.04, 0.02);
        vec3 crimson = vec3(0.88, 0.16, 0.04);
        vec3 orange  = vec3(1.00, 0.48, 0.06);
        vec3 yellow  = vec3(1.00, 0.88, 0.28);
        vec3 whiteH  = vec3(1.00, 0.99, 0.90);

        vec3 col = mix(crust, darkRed, smoothstep(0.05, 0.28, heat));
        col = mix(col, crimson, smoothstep(0.28, 0.50, heat));
        col = mix(col, orange,  smoothstep(0.50, 0.72, heat));
        col = mix(col, yellow,  smoothstep(0.72, 0.90, heat));
        col = mix(col, whiteH,  smoothstep(0.90, 1.05, heat));
        return col;
      }

      // Classic baking-soda + vinegar frothy golden-white foam ramp (when Lava Dye is not added)
      vec3 classicFizzColor(float froth) {
        vec3 amberBase = vec3(0.78, 0.52, 0.20);
        vec3 creamMid  = vec3(0.96, 0.86, 0.62);
        vec3 brightF   = vec3(1.00, 0.98, 0.93);
        vec3 col = mix(amberBase, creamMid, smoothstep(0.15, 0.60, froth));
        col = mix(col, brightF, smoothstep(0.60, 0.95, froth));
        return col;
      }
    `;

    // Shared ShaderMaterial factory for flowing lava rivers
    const createRiverLavaMaterial = (seedOffset: number) =>
      new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: true,
        side: THREE.DoubleSide,
        uniforms: {
          uTime: { value: 0 },
          uFlowProgress: { value: 0 },
          uHeat: { value: 1.0 },
          uLavaMode: { value: 1.0 },
          uSeed: { value: seedOffset },
        },
        vertexShader: /* glsl */ `
          varying vec2 vUv;
          varying vec3 vNormal;
          varying vec3 vWorldPos;
          uniform float uTime;
          uniform float uSeed;
          void main() {
            vUv = uv;
            // Subtle viscous surface rippling along the flowing magma river
            float edgeFade = 1.0 - pow(abs(uv.x - 0.5) * 2.0, 2.0);
            float ripple = sin(uv.y * 22.0 - uTime * 5.5 + uSeed) * 0.012 * edgeFade;
            vec3 displaced = position + normal * ripple;
            vec4 worldPos = modelMatrix * vec4(displaced, 1.0);
            vWorldPos = worldPos.xyz;
            vNormal = normalize(mat3(modelMatrix) * normal);
            gl_Position = projectionMatrix * viewMatrix * worldPos;
          }
        `,
        fragmentShader: /* glsl */ `
          varying vec2 vUv;
          varying vec3 vNormal;
          varying vec3 vWorldPos;
          uniform float uTime;
          uniform float uFlowProgress;
          uniform float uHeat;
          uniform float uLavaMode;
          uniform float uSeed;
          ${lavaNoiseChunk}

          void main() {
            // Scroll UV downhill (v goes 0 at crater -> 1 at tray base)
            vec2 flowUv = vec2(vUv.x * 2.6 + uSeed, vUv.y * 5.2 - uTime * 0.82);
            float n1 = fbm(flowUv);
            float n2 = fbm(flowUv * 1.9 + vec2(n1 * 2.1, -uTime * 0.45));
            float frothBubbles = vnoise(vec2(vUv.x * 16.0, vUv.y * 26.0 - uTime * 2.4));

            // Organic irregular advancing molten tongue front
            float frontPos = uFlowProgress * 1.12;
            float noisyV = vUv.y + (n2 - 0.5) * 0.16;
            float frontMask = smoothstep(frontPos + 0.04, frontPos - 0.05, noisyV);
            if (frontMask < 0.02) discard;

            // Organic feathered lateral shoreline against basalt rock
            float edgeDist = abs(vUv.x - 0.5) * 2.0;
            float organicEdge = edgeDist + (n1 - 0.5) * 0.34;
            float sideMask = smoothstep(1.02, 0.68, organicEdge);
            if (sideMask < 0.02) discard;

            // Thermal profile: blazing hot center channel + slightly hotter glowing front + cooling dark crusts near edges
            float centerHeat = 1.0 - smoothstep(0.0, 0.92, organicEdge);
            float downhillCool = mix(1.08, 0.72, vUv.y);
            float veinPattern = smoothstep(0.24, 0.82, n2 * 0.75 + n1 * 0.35);
            float heat = (centerHeat * 0.62 + veinPattern * 0.58) * downhillCool * uHeat;
            // Bright incandescent crackle highlights
            heat += smoothstep(0.76, 0.96, frothBubbles) * 0.22 * centerHeat;

            // Specular wet sheen on molten lava / glossy foam
            vec3 viewDir = normalize(cameraPosition - vWorldPos);
            vec3 lightDir = normalize(vec3(0.45, 0.85, 0.5));
            vec3 halfVec = normalize(lightDir + viewDir);
            float spec = pow(max(dot(normalize(vNormal), halfVec), 0.0), 28.0);

            vec3 magmaCol = magmaBlackbody(heat) + vec3(1.0, 0.75, 0.45) * spec * 0.32;
            vec3 fizzCol  = classicFizzColor(n2 * 0.65 + frothBubbles * 0.35) + vec3(1.0) * spec * 0.45;
            vec3 finalCol = mix(fizzCol, magmaCol, uLavaMode);

            gl_FragColor = vec4(finalCol, frontMask * sideMask);
          }
        `,
      });

    // Shared ShaderMaterial for Churning Crater Magma Dome & Overflow Collar
    const craterLavaMat = new THREE.ShaderMaterial({
      transparent: false,
      uniforms: {
        uTime: { value: 0 },
        uHeat: { value: 1.15 },
        uLavaMode: { value: 1.0 },
      },
      vertexShader: /* glsl */ `
        varying vec2 vUv;
        varying vec3 vNormal;
        varying vec3 vWorldPos;
        void main() {
          vUv = uv;
          vec4 worldPos = modelMatrix * vec4(position, 1.0);
          vWorldPos = worldPos.xyz;
          vNormal = normalize(mat3(modelMatrix) * normal);
          gl_Position = projectionMatrix * viewMatrix * worldPos;
        }
      `,
      fragmentShader: /* glsl */ `
        varying vec2 vUv;
        varying vec3 vNormal;
        varying vec3 vWorldPos;
        uniform float uTime;
        uniform float uHeat;
        uniform float uLavaMode;
        ${lavaNoiseChunk}

        void main() {
          vec2 p = vWorldPos.xz * 2.8 + vec2(0.0, -uTime * 0.55);
          float n1 = fbm(p + vec2(uTime * 0.35, -uTime * 0.25));
          float n2 = fbm(p * 2.1 + vec2(n1 * 2.4, uTime * 0.65));
          float bubbles = vnoise(vWorldPos.xz * 14.0 + vec2(uTime * 1.2, -uTime * 1.4));

          // Extra white-hot glow near center top of bubbling magma dome
          float radial = length(vWorldPos.xz);
          float coreBoost = 1.0 - smoothstep(0.0, 0.75, radial);
          float heat = (n2 * 0.75 + coreBoost * 0.55 + bubbles * 0.16) * uHeat;

          vec3 viewDir = normalize(cameraPosition - vWorldPos);
          vec3 lightDir = normalize(vec3(0.4, 0.9, 0.4));
          float spec = pow(max(dot(normalize(vNormal), normalize(lightDir + viewDir)), 0.0), 24.0);

          vec3 magmaCol = magmaBlackbody(heat) + vec3(1.0, 0.8, 0.5) * spec * 0.35;
          vec3 fizzCol  = classicFizzColor(n2 * 0.6 + bubbles * 0.4) + vec3(1.0) * spec * 0.45;
          gl_FragColor = vec4(mix(fizzCol, magmaCol, uLavaMode), 1.0);
        }
      `,
    });

    // Shared ShaderMaterial for Spreading Molten Lava Lake in Catch Tray
    const trayLavaMat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: true,
      side: THREE.DoubleSide,
      uniforms: {
        uTime: { value: 0 },
        uPoolProgress: { value: 0 },
        uHeat: { value: 0.95 },
        uLavaMode: { value: 1.0 },
      },
      vertexShader: /* glsl */ `
        varying vec2 vUv;
        varying vec3 vWorldPos;
        void main() {
          vUv = uv;
          vec4 worldPos = modelMatrix * vec4(position, 1.0);
          vWorldPos = worldPos.xyz;
          gl_Position = projectionMatrix * viewMatrix * worldPos;
        }
      `,
      fragmentShader: /* glsl */ `
        varying vec2 vUv;
        varying vec3 vWorldPos;
        uniform float uTime;
        uniform float uPoolProgress;
        uniform float uHeat;
        uniform float uLavaMode;
        ${lavaNoiseChunk}

        void main() {
          float r = length(vWorldPos.xz);
          float ang = atan(vWorldPos.z, vWorldPos.x);
          // Outward radiating viscous flow
          vec2 flowP = vWorldPos.xz * 2.1 - normalize(vWorldPos.xz + 0.001) * (uTime * 0.25);
          float n1 = fbm(flowP);
          float n2 = fbm(flowP * 2.0 + vec2(n1 * 2.0, uTime * 0.22));
          float bubbles = vnoise(vWorldPos.xz * 12.0 - uTime * 0.8);

          // Expanding organic radius from volcano foot (1.82) out toward stainless tray rim (2.38)
          float maxR = mix(1.86, 2.38, uPoolProgress);
          float noisyR = r + (n1 - 0.5) * 0.16;
          float outerMask = smoothstep(maxR + 0.04, maxR - 0.06, noisyR);
          float innerMask = smoothstep(1.62, 1.78, r);
          float mask = outerMask * innerMask;
          if (mask < 0.02) discard;

          // Cooling dark crust plates floating on glowing molten orange cracks
          float crustHeat = (n2 * 0.85 + bubbles * 0.15) * mix(1.02, 0.62, clamp((r - 1.80) / 0.58, 0.0, 1.0)) * uHeat;
          vec3 magmaCol = magmaBlackbody(crustHeat);
          vec3 fizzCol  = classicFizzColor(n2 * 0.65 + bubbles * 0.35);
          gl_FragColor = vec4(mix(fizzCol, magmaCol, uLavaMode), mask);
        }
      `,
    });

    // A. Central Boiling Caldera Magma Dome (high-res vertex-displaced churning magma)
    const crownGeo = new THREE.SphereGeometry(0.54, 40, 32);
    const crownBasePositions = new Float32Array(crownGeo.attributes.position.array);
    const foamCrownMesh = new THREE.Mesh(crownGeo, craterLavaMat);
    foamCrownMesh.position.set(0, coneBaseY + coneHeight - 0.20, 0);
    foamCrownMesh.visible = false;
    eruptionGroup.add(foamCrownMesh);

    // B. Thick Boiling Lava Collar spilling organically over the jagged caldera lip
    const collarGeo = new THREE.TorusGeometry(0.51, 0.145, 20, 64);
    const collarBasePositions = new Float32Array(collarGeo.attributes.position.array);
    const foamCollarMesh = new THREE.Mesh(collarGeo, craterLavaMat);
    foamCollarMesh.rotation.x = Math.PI / 2;
    foamCollarMesh.position.set(0, coneBaseY + coneHeight + 0.01, 0);
    foamCollarMesh.visible = false;
    eruptionGroup.add(foamCollarMesh);

    // C. 8 Sculpted Terrain-Hugging Flattened Lava River Sheets (NO round sausage tubes!)
    const createLavaRibbonGeo = (baseAng: number, widthScale: number, seed: number) => {
      const lengthSegs = 42;
      const widthSegs = 10;
      const positions: number[] = [];
      const uvs: number[] = [];
      const indices: number[] = [];

      for (let i = 0; i <= lengthSegs; i++) {
        const f = i / lengthSegs; // 0 crater rim -> 1 base tray
        const hNorm = 1.0 - f;
        // Organic winding channel path down the mountain
        const meander =
          Math.sin(f * Math.PI * 2.1 + seed) * 0.11 * f +
          Math.cos(f * Math.PI * 3.7 + seed * 1.7) * 0.045 * f;
        const centerAng = baseAng + meander;

        // Narrow pinch near upper slope, fanning out into a wide molten delta lobe at the base!
        const halfAngWidth =
          (0.16 + Math.sin(f * Math.PI) * 0.04 + Math.pow(f, 2.2) * 0.12) * widthScale;

        for (let j = 0; j <= widthSegs; j++) {
          const u = j / widthSegs; // 0..1 across river width
          const sNorm = u * 2.0 - 1.0; // -1..+1
          const ang = centerAng + sNorm * halfAngWidth;
          const surfR = getVolcanoSurfaceRadius(ang, hNorm);
          const rimW = hNorm > 0.88 ? getCraterRimWave(ang) * ((hNorm - 0.88) / 0.12) : 0;

          // Center of lava river bulges slightly proud, outer edges tuck snugly onto the rock
          const bulge = (1.0 - sNorm * sNorm) * (0.042 + (1 - f) * 0.018) + 0.014;
          const r = surfR + bulge;
          const y = coneBaseY + hNorm * coneHeight + rimW + 0.015;

          positions.push(Math.cos(ang) * r, y, Math.sin(ang) * r);
          uvs.push(u, f);
        }
      }

      for (let i = 0; i < lengthSegs; i++) {
        for (let j = 0; j < widthSegs; j++) {
          const a = i * (widthSegs + 1) + j;
          const b = a + 1;
          const c = (i + 1) * (widthSegs + 1) + j;
          const d = c + 1;
          indices.push(a, c, b, b, c, d);
        }
      }

      const geo = new THREE.BufferGeometry();
      geo.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
      geo.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
      geo.setIndex(indices);
      geo.computeVertexNormals();
      return geo;
    };

    interface LavaRiverEntry {
      mesh: THREE.Mesh;
      mat: THREE.ShaderMaterial;
      delay: number;
      speed: number;
    }
    const lavaRivers: LavaRiverEntry[] = [];
    const riverConfigs = [
      { ang: 0.25, w: 1.12, delay: 0.04, speed: 1.85 },
      { ang: 1.05, w: 0.90, delay: 0.10, speed: 1.65 },
      { ang: 1.82, w: 1.18, delay: 0.06, speed: 1.90 },
      { ang: 2.65, w: 0.95, delay: 0.13, speed: 1.70 },
      { ang: 3.45, w: 1.15, delay: 0.07, speed: 1.80 },
      { ang: 4.22, w: 0.88, delay: 0.15, speed: 1.60 },
      { ang: 5.02, w: 1.10, delay: 0.09, speed: 1.85 },
      { ang: 5.78, w: 0.96, delay: 0.12, speed: 1.72 },
    ];

    riverConfigs.forEach((cfg, idx) => {
      const geo = createLavaRibbonGeo(cfg.ang, cfg.w, idx * 1.37);
      const mat = createRiverLavaMaterial(idx * 2.13);
      const mesh = new THREE.Mesh(geo, mat);
      mesh.visible = false;
      eruptionGroup.add(mesh);
      lavaRivers.push({ mesh, mat, delay: cfg.delay, speed: cfg.speed });
    });

    // D. Spreading Molten Lava Lake in Catch Tray (GLSL radial advancing crusted lava pool)
    const trayPoolMesh = new THREE.Mesh(new THREE.CircleGeometry(2.39, 72), trayLavaMat);
    trayPoolMesh.rotation.x = -Math.PI / 2;
    trayPoolMesh.position.set(0, 0.165, 0);
    trayPoolMesh.visible = false;
    eruptionGroup.add(trayPoolMesh);

    // E. 56 Ballistic Glowing Magma Spatter & Incandescent Sparks (True Parabolic Gravity Arcs!)
    interface BallisticSpatter {
      mesh: THREE.Mesh;
      mat: THREE.MeshBasicMaterial;
      angle: number;
      age: number;
      lifetime: number;
      vRadial: number;
      vUp: number;
      baseR: number;
    }
    const spatters: BallisticSpatter[] = [];
    const spatterGeo = new THREE.IcosahedronGeometry(1, 1);

    for (let i = 0; i < 56; i++) {
      const mat = new THREE.MeshBasicMaterial({ color: 0xffedd5 });
      const mesh = new THREE.Mesh(spatterGeo, mat);
      mesh.visible = false;
      eruptionGroup.add(mesh);
      spatters.push({
        mesh,
        mat,
        angle: (i / 56) * Math.PI * 2 + (i % 7) * 0.35,
        age: Math.random(),
        lifetime: 0.75 + Math.random() * 0.75,
        vRadial: 0.35 + Math.random() * 0.95,
        vUp: 2.2 + Math.random() * 2.1,
        baseR: 0.022 + Math.random() * 0.044,
      });
    }

    // F. Volumetric Under-Lit Volcanic Smoke & CO2 Gas Vapor Plume (150 particles)
    const co2Count = 150;
    const co2Geo = new THREE.BufferGeometry();
    const co2Pos = new Float32Array(co2Count * 3);
    const co2Colors = new Float32Array(co2Count * 3);
    const co2Speeds = new Float32Array(co2Count);
    for (let i = 0; i < co2Count; i++) {
      const r = Math.random() * 0.44;
      const a = Math.random() * Math.PI * 2;
      co2Pos[i * 3] = Math.cos(a) * r;
      co2Pos[i * 3 + 1] = 2.15 + Math.random() * 2.6;
      co2Pos[i * 3 + 2] = Math.sin(a) * r;
      co2Speeds[i] = 0.72 + Math.random() * 1.35;
      co2Colors[i * 3] = 1.0;
      co2Colors[i * 3 + 1] = 0.65;
      co2Colors[i * 3 + 2] = 0.35;
    }
    co2Geo.setAttribute("position", new THREE.BufferAttribute(co2Pos, 3));
    co2Geo.setAttribute("color", new THREE.BufferAttribute(co2Colors, 3));
    const co2Mat = new THREE.PointsMaterial({
      map: createVaporPlumeTexture(),
      vertexColors: true,
      size: 0.44,
      transparent: true,
      opacity: 0.0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const co2Points = new THREE.Points(co2Geo, co2Mat);
    scene.add(co2Points);

    // ==========================================
    // POINTER DRAG TO ORBIT 360°
    // ==========================================
    const domEl = renderer.domElement;
    const onPointerDown = (e: PointerEvent) => {
      isDraggingRef.current = true;
      lastPointerRef.current = { x: e.clientX, y: e.clientY };
    };
    const onPointerMove = (e: PointerEvent) => {
      if (!isDraggingRef.current) return;
      const dx = e.clientX - lastPointerRef.current.x;
      const dy = e.clientY - lastPointerRef.current.y;
      lastPointerRef.current = { x: e.clientX, y: e.clientY };
      orbitYawRef.current -= dx * 0.0075;
      orbitPitchRef.current = THREE.MathUtils.clamp(orbitPitchRef.current + dy * 0.0055, 0.18, 0.92);
    };
    const onPointerUp = () => {
      isDraggingRef.current = false;
    };

    domEl.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("pointerup", onPointerUp);

    // ==========================================
    // REAL-TIME PHYSICS & GLSL SHADER ANIMATION LOOP
    // ==========================================
    const clock = new THREE.Clock();
    let lavaModeBlend = 0.0;

    const animate = () => {
      animFrameRef.current = requestAnimationFrame(animate);
      const delta = Math.min(clock.getDelta(), 0.05);
      const elapsed = clock.getElapsedTime();
      const s = stateRef.current;

      // Extra vinegar surge restarts flask pour
      if (s.surgeCount !== lastSurgeRef.current) {
        lastSurgeRef.current = s.surgeCount;
        if (s.surgeCount > 0) vinegarAnimRef.current = 0;
      }

      // Smoothly blend between Classic CO2 Fizz (0.0) and Fiery Molten Magma (1.0)
      lavaModeBlend = THREE.MathUtils.lerp(lavaModeBlend, s.hasLavaDye ? 1.0 : 0.0, delta * 4.5);

      // --- 1. BAKING SODA SCOOPULA ANIMATION ---
      if (!s.hasBakingSoda) {
        sodaAnimRef.current = 0;
        sodaScoopGroup.position.set(-3.15, 0.42, 0.35);
        sodaScoopGroup.rotation.set(0, 0, 0);
        scoopPowder.visible = true;
        sodaMound.visible = false;
        sodaMound.scale.set(0.001, 0.001, 0.001);
        (sodaFallPoints.material as THREE.PointsMaterial).opacity = 0;
      } else {
        if (sodaAnimRef.current < 1.0) {
          sodaAnimRef.current = Math.min(1.0, sodaAnimRef.current + delta * 0.85);
          const t = sodaAnimRef.current;

          if (t < 0.35) {
            const u = t / 0.35;
            const e = u * u * (3 - 2 * u);
            sodaScoopGroup.position.set(
              THREE.MathUtils.lerp(-3.15, -0.18, e),
              THREE.MathUtils.lerp(0.42, 2.55, e),
              THREE.MathUtils.lerp(0.35, 0.0, e)
            );
            sodaScoopGroup.rotation.set(0, 0, 0);
            (sodaFallPoints.material as THREE.PointsMaterial).opacity = 0;
          } else if (t < 0.68) {
            const u = (t - 0.35) / 0.33;
            sodaScoopGroup.position.set(-0.18, 2.55, 0.0);
            sodaScoopGroup.rotation.set(Math.sin(u * Math.PI) * 1.15, 0, -Math.sin(u * Math.PI) * 0.35);
            scoopPowder.visible = u < 0.55;

            const sfMat = sodaFallPoints.material as THREE.PointsMaterial;
            sfMat.opacity = u > 0.08 && u < 0.86 ? 0.94 : 0;
            const pAttr = sodaFallPoints.geometry.attributes.position as THREE.BufferAttribute;
            const arr = pAttr.array as Float32Array;
            for (let i = 0; i < sodaFallCount; i++) {
              arr[i * 3 + 1] -= delta * 2.5;
              if (arr[i * 3 + 1] < 1.55) arr[i * 3 + 1] = 2.88;
            }
            pAttr.needsUpdate = true;

            sodaMound.visible = u > 0.25;
            const mScale = Math.min(1.0, u * 1.35);
            sodaMound.scale.set(mScale, mScale, mScale);
          } else {
            const u = (t - 0.68) / 0.32;
            const e = u * u * (3 - 2 * u);
            sodaScoopGroup.position.set(
              THREE.MathUtils.lerp(-0.18, -3.15, e),
              THREE.MathUtils.lerp(2.55, 0.42, e),
              THREE.MathUtils.lerp(0.0, 0.35, e)
            );
            sodaScoopGroup.rotation.set(0, 0, 0);
            scoopPowder.visible = false;
            (sodaFallPoints.material as THREE.PointsMaterial).opacity = 0;
            sodaMound.visible = true;
            sodaMound.scale.set(1, 1, 1);
          }
        } else {
          sodaScoopGroup.position.set(-3.15, 0.42, 0.35);
          sodaScoopGroup.rotation.set(0, 0, 0);
          scoopPowder.visible = false;
          (sodaFallPoints.material as THREE.PointsMaterial).opacity = 0;
          sodaMound.visible = !s.isErupting || s.eruptionProgress < 0.30;
        }
      }

      // --- 2. CRIMSON DYE & SOAP DROPPER ANIMATION ---
      if (!s.hasLavaDye) {
        dyeAnimRef.current = 0;
        dyeBottleGroup.position.set(-2.65, 0.0, 1.65);
        dyeBottleGroup.rotation.set(0, 0, 0);
        dyeDrop.visible = false;
        dyePool.visible = false;
      } else {
        if (dyeAnimRef.current < 1.0) {
          dyeAnimRef.current = Math.min(1.0, dyeAnimRef.current + delta * 0.92);
          const t = dyeAnimRef.current;

          if (t < 0.32) {
            const u = t / 0.32;
            const e = u * u * (3 - 2 * u);
            dyeBottleGroup.position.set(
              THREE.MathUtils.lerp(-2.65, 0.0, e),
              THREE.MathUtils.lerp(0.0, 3.35, e),
              THREE.MathUtils.lerp(1.65, 0.0, e)
            );
            dyeBottleGroup.rotation.set(0, 0, e * Math.PI);
            dyeDrop.visible = false;
          } else if (t < 0.68) {
            const u = (t - 0.32) / 0.36;
            dyeBottleGroup.position.set(0, 3.35 + Math.sin(u * Math.PI * 5) * 0.04, 0);
            dyeBottleGroup.rotation.set(0, 0, Math.PI);
            dyeDrop.visible = true;
            dyeDrop.position.y = THREE.MathUtils.lerp(2.42, 1.65, (u * 3.5) % 1);
            dyePool.visible = u > 0.30;
          } else {
            const u = (t - 0.68) / 0.32;
            const e = u * u * (3 - 2 * u);
            dyeBottleGroup.position.set(
              THREE.MathUtils.lerp(0.0, -2.65, e),
              THREE.MathUtils.lerp(3.35, 0.0, e),
              THREE.MathUtils.lerp(0.0, 1.65, e)
            );
            dyeBottleGroup.rotation.set(0, 0, (1 - e) * Math.PI);
            dyeDrop.visible = false;
            dyePool.visible = true;
          }
        } else {
          dyeBottleGroup.position.set(-2.65, 0.0, 1.65);
          dyeBottleGroup.rotation.set(0, 0, 0);
          dyeDrop.visible = false;
          dyePool.visible = true;
        }
      }

      // --- 3. GRADUATED VINEGAR ERLENMEYER FLASK POURING ANIMATION ---
      // Smooth 4-stage natural hand-pour:
      // 1) Lift from bench & move over crater edge, pre-tilting gently
      // 2) Tilt past horizontal (~108°) so neck points down & pour steady stream glued to glass rim
      // 3) Gently drain horizontal clipped vinegar inside the flask as stream flows
      // 4) Tilt upright & glide smoothly back down to the lab bench
      if (!s.hasVinegar) {
        vinegarAnimRef.current = 0;
        vinegarPouredOnceRef.current = false;
        vinegarFlaskGroup.position.set(3.15, 0.0, 0.35);
        vinegarFlaskGroup.rotation.set(0, 0, 0);
        vinegarClipPlane.constant = 0.72;
        vinegarBodyFill.visible = true;
        vinegarNeckFill.visible = true;
        vinegarStreamMesh.visible = false;
      } else {
        if (vinegarAnimRef.current < 1.0) {
          vinegarAnimRef.current = Math.min(1.0, vinegarAnimRef.current + delta * 0.56);
          const t = vinegarAnimRef.current;

          // Wait until flask finishes pouring AND pulls cleanly away from crater (t >= 0.86) before unleashing high lava!
          if (t >= 0.86) {
            vinegarPouredOnceRef.current = true;
          }

          if (t < 0.25) {
            // Phase 1: Lift smoothly from right bench up beside crater & start gentle pre-tilt
            const u = t / 0.25;
            const e = u * u * (3 - 2 * u);
            const curY = THREE.MathUtils.lerp(0.0, 3.45, e);
            vinegarFlaskGroup.position.set(
              THREE.MathUtils.lerp(3.15, 1.56, e),
              curY,
              THREE.MathUtils.lerp(0.35, 0.0, e)
            );
            vinegarFlaskGroup.rotation.set(0, 0, e * 1.15);
            // Keep liquid level naturally rising with flask
            vinegarClipPlane.constant = curY + THREE.MathUtils.lerp(0.72, 0.35, e);
            vinegarStreamMesh.visible = false;
          } else if (t < 0.74) {
            // Phase 2: Natural pouring tilt (ramps 1.15 -> 1.90 rad ~109°, holds steady while pouring, then begins easing back)
            const u = (t - 0.25) / 0.49;
            let tilt: number;
            let streamStrength = 0;
            if (u < 0.22) {
              const r = u / 0.22;
              const er = r * r * (3 - 2 * r);
              tilt = THREE.MathUtils.lerp(1.15, 1.88, er);
              streamStrength = Math.max(0, (r - 0.35) / 0.65);
            } else if (u < 0.82) {
              // Hold steady pouring angle with subtle natural wrist-tip deepening as flask empties
              const holdU = (u - 0.22) / 0.60;
              tilt = THREE.MathUtils.lerp(1.88, 2.02, holdU);
              streamStrength = 1.0;
            } else {
              const r = (u - 0.82) / 0.18;
              const er = r * r * (3 - 2 * r);
              tilt = THREE.MathUtils.lerp(2.02, 1.20, er);
              streamStrength = Math.max(0, 1.0 - r * 1.35);
            }

            // Slight vertical adjustment as tilt deepens so spout hovers cleanly at y ~ 2.92 right above crater
            const pourY = 3.45 + (tilt - 1.15) * 0.24;
            vinegarFlaskGroup.position.set(1.56, pourY, 0.0);
            vinegarFlaskGroup.rotation.set(0, 0, tilt);
            vinegarFlaskGroup.updateMatrixWorld(true);

            // Compute exact world position of the tilted neck's lower rim!
            flaskSpoutAnchor.getWorldPosition(spoutWorldPos);

            // Keep horizontal vinegar plane flush with pouring lip, then draining smoothly downward
            const drainFrac = THREE.MathUtils.clamp((u - 0.10) / 0.78, 0, 1);
            vinegarClipPlane.constant = spoutWorldPos.y + 0.04 - drainFrac * 0.45;

            if (streamStrength > 0.04) {
              vinegarStreamMesh.visible = true;
              updateVinegarStreamGeometry(spoutWorldPos, craterTargetPos, streamStrength, elapsed);
            } else {
              vinegarStreamMesh.visible = false;
            }
          } else {
            // Phase 3: Smoothly tilt back upright & return to lab bench
            const u = (t - 0.74) / 0.26;
            const e = u * u * (3 - 2 * u);
            const curY = THREE.MathUtils.lerp(3.46, 0.0, e);
            vinegarFlaskGroup.position.set(
              THREE.MathUtils.lerp(1.56, 3.15, e),
              curY,
              THREE.MathUtils.lerp(0.0, 0.35, e)
            );
            vinegarFlaskGroup.rotation.set(0, 0, THREE.MathUtils.lerp(1.20, 0.0, e));
            vinegarClipPlane.constant = curY + THREE.MathUtils.lerp(-0.08, 0.26, e);
            vinegarStreamMesh.visible = false;
          }
        } else {
          vinegarPouredOnceRef.current = true;
          vinegarFlaskGroup.position.set(3.15, 0.0, 0.35);
          vinegarFlaskGroup.rotation.set(0, 0, 0);
          vinegarClipPlane.constant = 0.26;
          vinegarStreamMesh.visible = false;
        }
      }

      // --- 4. REALISTIC MOLTEN LAVA ERUPTION DYNAMICS ---
      // Strictly gate ALL high lava, rivers & spatter until the vinegar flask has finished pouring
      // AND pulled cleanly clear of the crater (t >= 0.86), so lava NEVER hits or clips the flask!
      const isFlaskOverCrater = s.hasVinegar && vinegarAnimRef.current < 0.86;
      const isPouringIntoCraterNow = s.hasVinegar && vinegarAnimRef.current >= 0.32 && vinegarAnimRef.current < 0.86;
      const hasVinegarClearedCrater = s.hasVinegar && vinegarPouredOnceRef.current;
      const powerMult = s.eruptionPower === "super" ? 1.40 : s.eruptionPower === "strong" ? 1.05 : 0.76;
      const isActivelyErupting = s.isErupting && hasVinegarClearedCrater && !isFlaskOverCrater;
      const p = hasVinegarClearedCrater ? s.eruptionProgress : 0;

      // Update GLSL shader uniforms
      const heatBoost = (isActivelyErupting && p < 0.96 ? 1.18 : 0.88) * (0.88 + powerMult * 0.20);
      craterLavaMat.uniforms.uTime.value = elapsed * (isActivelyErupting ? 1.25 : 0.35);
      craterLavaMat.uniforms.uHeat.value = heatBoost * 1.1;
      craterLavaMat.uniforms.uLavaMode.value = lavaModeBlend;

      trayLavaMat.uniforms.uTime.value = elapsed * (isActivelyErupting ? 1.0 : 0.28);
      trayLavaMat.uniforms.uHeat.value = heatBoost * 0.92;
      trayLavaMat.uniforms.uLavaMode.value = lavaModeBlend;

      // Subtle volcanic micro-rumble during vigorous CO2 gas eruption
      if (isActivelyErupting && p < 0.90) {
        const rumble = 0.012 * powerMult * Math.sin(p * Math.PI);
        volcanoGroup.position.x = Math.sin(elapsed * 45) * rumble;
        volcanoGroup.position.z = Math.cos(elapsed * 39) * rumble;
      } else {
        volcanoGroup.position.x = THREE.MathUtils.lerp(volcanoGroup.position.x, 0, delta * 8);
        volcanoGroup.position.z = THREE.MathUtils.lerp(volcanoGroup.position.z, 0, delta * 8);
      }

      // Dynamic volcanic caldera illumination (subtle warming inside throat as vinegar pours, full glow on eruption)
      const glowTarget = isActivelyErupting
        ? (s.hasLavaDye ? 6.5 : 1.8) * powerMult * (0.86 + Math.sin(elapsed * 11) * 0.14)
        : isPouringIntoCraterNow
        ? (s.hasLavaDye ? 1.6 : 0.45)
        : p > 0.2
        ? (s.hasLavaDye ? 2.4 : 0.5)
        : 0.0;
      craterLight.intensity = THREE.MathUtils.lerp(craterLight.intensity, glowTarget, delta * 4.5);
      trayGlowLight.intensity = THREE.MathUtils.lerp(
        trayGlowLight.intensity,
        p > 0.38 && s.hasLavaDye ? 2.4 * powerMult : 0.0,
        delta * 3
      );

      // A. Boiling Vertex-Displaced Caldera Magma Dome & Overflow Collar
      if (isActivelyErupting || p > 0.02) {
        foamCrownMesh.visible = true;
        const swell = Math.min(1.0, p * 2.5 + 0.12);
        const crownHeight = (0.68 + swell * 0.56) * powerMult;
        foamCrownMesh.scale.set(0.86 + swell * 0.26, crownHeight, 0.86 + swell * 0.26);
        foamCrownMesh.position.y = coneBaseY + coneHeight - 0.34 + swell * 0.36 * powerMult;

        const cPos = crownGeo.attributes.position as THREE.BufferAttribute;
        const pulseRate = isActivelyErupting && p < 0.98 ? 7.8 : 2.2;
        const amp = (isActivelyErupting && p < 0.98 ? 0.12 : 0.03) * powerMult;
        for (let i = 0; i < cPos.count; i++) {
          const bx = crownBasePositions[i * 3];
          const by = crownBasePositions[i * 3 + 1];
          const bz = crownBasePositions[i * 3 + 2];
          const boilWave =
            Math.sin(bx * 7.5 + elapsed * pulseRate) *
            Math.cos(bz * 7.5 - elapsed * pulseRate * 0.82) *
            Math.sin(by * 5.5 + elapsed * 4.8);
          const factor = 1.0 + boilWave * amp;
          cPos.setXYZ(i, bx * factor, by * factor, bz * factor);
        }
        cPos.needsUpdate = true;
        crownGeo.computeVertexNormals();

        // Overflowing molten lip collar
        foamCollarMesh.visible = p > 0.04;
        const collarGrow = Math.min(1.0, (p - 0.04) * 2.6);
        foamCollarMesh.scale.set(
          0.95 + collarGrow * 0.22,
          0.95 + collarGrow * 0.22,
          0.65 + collarGrow * 0.62 * powerMult
        );
        const colPos = collarGeo.attributes.position as THREE.BufferAttribute;
        for (let i = 0; i < colPos.count; i++) {
          const bx = collarBasePositions[i * 3];
          const by = collarBasePositions[i * 3 + 1];
          const bz = collarBasePositions[i * 3 + 2];
          const w = Math.sin(bx * 6.5 + elapsed * 5.0) * Math.cos(by * 6.5 - elapsed * 4.2) * 0.032;
          colPos.setXYZ(i, bx + w, by + w, bz + w);
        }
        colPos.needsUpdate = true;
      } else {
        foamCrownMesh.visible = false;
        foamCollarMesh.visible = false;
      }

      // B. Advance 8 Terrain-Hugging GLSL Molten Lava Rivers down the Basalt Slopes!
      lavaRivers.forEach((entry) => {
        if (p > entry.delay) {
          entry.mesh.visible = true;
          const flowProg = Math.min(1.0, (p - entry.delay) * entry.speed);
          entry.mat.uniforms.uTime.value = elapsed * (isActivelyErupting && p < 0.98 ? 1.15 : 0.28) * powerMult;
          entry.mat.uniforms.uFlowProgress.value = flowProg;
          entry.mat.uniforms.uHeat.value = heatBoost;
          entry.mat.uniforms.uLavaMode.value = lavaModeBlend;
        } else {
          entry.mesh.visible = false;
          entry.mat.uniforms.uFlowProgress.value = 0;
        }
      });

      // C. Expanding Molten Lava Lake in Catch Tray
      if (p > 0.42) {
        trayPoolMesh.visible = true;
        trayLavaMat.uniforms.uPoolProgress.value = Math.min(1.0, (p - 0.42) * 1.75);
      } else {
        trayPoolMesh.visible = false;
        trayLavaMat.uniforms.uPoolProgress.value = 0;
      }

      // D. Ballistic Glowing Magma Spatter & Incandescent Lava Droplets under Parabolic Gravity
      const gravity = 6.2;
      spatters.forEach((sp) => {
        if (!isActivelyErupting || p >= 0.98) {
          sp.mesh.visible = false;
          return;
        }
        sp.mesh.visible = true;
        sp.age += delta * (0.95 + powerMult * 0.3);
        if (sp.age > sp.lifetime) {
          sp.age = 0;
        }
        const t = sp.age;
        const frac = t / sp.lifetime;
        const vy = sp.vUp * powerMult;
        const vr = sp.vRadial * powerMult;
        const x = Math.cos(sp.angle) * (0.14 + vr * t);
        const z = Math.sin(sp.angle) * (0.14 + vr * t);
        const y = coneBaseY + coneHeight + 0.05 + vy * t - 0.5 * gravity * t * t;
        sp.mesh.position.set(x, Math.max(0.22, y), z);
        const sc = sp.baseR * (1.0 - frac * 0.45) * (0.85 + powerMult * 0.25);
        sp.mesh.scale.set(sc, sc * 1.25, sc);

        // Cool from incandescent yellow-white at launch to fiery red-orange as droplet falls
        if (s.hasLavaDye) {
          sp.mat.color.setRGB(1.0, Math.max(0.22, 0.95 - frac * 0.72), Math.max(0.04, 0.65 - frac * 0.65));
        } else {
          sp.mat.color.setRGB(1.0, 0.96 - frac * 0.12, 0.85 - frac * 0.25);
        }
      });

      // E. Volumetric Rising Under-Lit Volcanic Smoke & CO2 Gas Plume
      const co2Active = isActivelyErupting && p < 0.99;
      co2Mat.opacity = THREE.MathUtils.lerp(co2Mat.opacity, co2Active ? 0.68 : 0.0, delta * 3.5);
      if (co2Active) {
        const attr = co2Points.geometry.attributes.position as THREE.BufferAttribute;
        const colAttr = co2Points.geometry.attributes.color as THREE.BufferAttribute;
        const arr = attr.array as Float32Array;
        const colArr = colAttr.array as Float32Array;
        for (let i = 0; i < co2Count; i++) {
          arr[i * 3 + 1] += delta * co2Speeds[i] * powerMult;
          const heightAbove = Math.max(0, arr[i * 3 + 1] - 2.15);
          arr[i * 3] += Math.sin(elapsed * 3.2 + i) * delta * (0.20 + heightAbove * 0.14);
          arr[i * 3 + 2] += Math.cos(elapsed * 2.8 + i) * delta * (0.20 + heightAbove * 0.14);

          // Under-lit orange fire glow near caldera mouth fading into misty white-gray CO2 vapor above
          const hFrac = Math.min(1.0, heightAbove / 2.5);
          if (s.hasLavaDye) {
            colArr[i * 3] = THREE.MathUtils.lerp(1.0, 0.78, hFrac);
            colArr[i * 3 + 1] = THREE.MathUtils.lerp(0.45, 0.78, hFrac);
            colArr[i * 3 + 2] = THREE.MathUtils.lerp(0.14, 0.82, hFrac);
          } else {
            colArr[i * 3] = 0.95;
            colArr[i * 3 + 1] = 0.96;
            colArr[i * 3 + 2] = 0.99;
          }

          if (arr[i * 3 + 1] > 4.9) {
            const rad = Math.random() * 0.40;
            const ang = Math.random() * Math.PI * 2;
            arr[i * 3] = Math.cos(ang) * rad;
            arr[i * 3 + 1] = 2.18;
            arr[i * 3 + 2] = Math.sin(ang) * rad;
          }
        }
        attr.needsUpdate = true;
        colAttr.needsUpdate = true;
      }

      // --- 5. SMOOTH CAMERA PRESETS & 360° ORBIT ---
      const aspectScale = camera.aspect < 1.55 ? 1.55 / Math.max(0.75, camera.aspect) : 1;
      let targetDist = 7.4 * aspectScale;
      let targetPitch = orbitPitchRef.current;
      let targetLookY = 1.18;

      if (s.cameraPreset === "crater") {
        targetDist = 4.15 * Math.min(1.35, aspectScale);
        targetPitch = 0.62;
        targetLookY = 1.85;
      } else if (s.cameraPreset === "orbit") {
        targetDist = 7.1 * aspectScale;
        targetLookY = 1.20;
        if (!isDraggingRef.current) {
          orbitYawRef.current += delta * 0.42;
        }
      }

      orbitDistRef.current = THREE.MathUtils.lerp(orbitDistRef.current, targetDist, delta * 3.5);
      if (s.cameraPreset === "crater" && !isDraggingRef.current) {
        orbitPitchRef.current = THREE.MathUtils.lerp(orbitPitchRef.current, targetPitch, delta * 3.5);
      }
      lookYRef.current = THREE.MathUtils.lerp(lookYRef.current, targetLookY, delta * 3.5);

      const yaw = orbitYawRef.current;
      const pitch = orbitPitchRef.current;
      const dist = orbitDistRef.current;
      camera.position.x = Math.sin(yaw) * Math.cos(pitch) * dist;
      camera.position.y = Math.sin(pitch) * dist + 0.55;
      camera.position.z = Math.cos(yaw) * Math.cos(pitch) * dist;
      camera.lookAt(0, lookYRef.current, 0);

      renderer.render(scene, camera);
    };

    animFrameRef.current = requestAnimationFrame(animate);

    const handleResize = () => {
      if (!container || !rendererRef.current || !cameraRef.current) return;
      const w = container.clientWidth || 840;
      const h = container.clientHeight || 480;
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
