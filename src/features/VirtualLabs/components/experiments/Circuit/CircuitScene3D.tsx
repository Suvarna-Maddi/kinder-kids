// CircuitScene3D.tsx
// Studio-Grade Interactive 3D WebGL Electric Circuit Lab for "Power the Bulb"
// Features:
// - Walnut wood bench + ESD electronics mat + 360° pointer drag-to-orbit camera
// - Procedural alkaline battery pack with dynamic voltage label + brass +/- terminals
// - Realistic Edison incandescent bulb(s) with glass envelope, threaded brass base,
//   helical 3D tungsten filament, blackbody temperature glow, additive halo & real PointLight
// - Articulated copper knife switch with hardwood knob + contact spark flash on closing
// - Act 2: Alligator-clip test station with 6 distinct 3D materials (coin, nail, pencil, wood, eraser, plastic)
// - Act 3: 3D wirewound rheostat slider (0–30 Ω) + live 3D Digital Multimeter LCD + blown-bulb smoke puff
// - Act 4: True Series (1 loop) vs Parallel (2 independent branches) with live Bulb A unscrew animation
// - Exact 3D wire-locked Electron (e⁻) / Conventional Current (I) particle flow

import React, { useEffect, useRef } from "react";
import * as THREE from "three";
import { CircuitActivityId, TEST_MATERIALS } from "./CircuitDefinitions";

export interface CircuitScene3DProps {
  activity: CircuitActivityId;
  // Act 1 assembly steps
  hasBattery: boolean;
  hasBulb: boolean;
  hasWires: boolean;
  isSwitchClosed: boolean;
  // Act 2 conductor material
  selectedMaterialId: string;
  // Act 3 voltage & resistance
  voltageV: number;
  rheostatOhm: number;
  isBulbBlown: boolean;
  // Act 4 series vs parallel
  topology: "series" | "parallel";
  isBulbAUnscrewed: boolean;
  // Live computed electrical physics (passed from controller so 3D matches HUD 100%)
  currentA: number;
  bulbABrightness: number; // 0..1.25
  bulbBBrightness: number; // 0..1.25
  branchACurrentA: number;
  branchBCurrentA: number;
  powerW: number;
  flowMode: "electrons" | "conventional";
}

// ---------- Procedural Canvas Textures ----------

function createWoodBenchTexture(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext("2d")!;
  ctx.fillStyle = "#8c5c34";
  ctx.fillRect(0, 0, 512, 512);
  for (let y = 0; y < 512; y += 3) {
    const wave = Math.sin(y * 0.05) * 18;
    ctx.strokeStyle = y % 12 === 0 ? "rgba(62, 34, 14, 0.36)" : "rgba(120, 74, 36, 0.22)";
    ctx.lineWidth = y % 12 === 0 ? 2.5 : 1.2;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.bezierCurveTo(170, y + wave, 340, y - wave, 512, y);
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 1);
  return tex;
}

function createEsdMatTexture(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 384;
  const ctx = c.getContext("2d")!;
  // Bright clean laboratory silicone mat so red (+) and dark (-) wires stand out with razor-sharp contrast!
  ctx.fillStyle = "#e2ecf5";
  ctx.fillRect(0, 0, 512, 384);

  // Subtle precision engineering grid
  ctx.strokeStyle = "rgba(30, 64, 175, 0.13)";
  ctx.lineWidth = 1;
  for (let x = 0; x <= 512; x += 32) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 384);
    ctx.stroke();
  }
  for (let y = 0; y <= 384; y += 32) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(512, y);
    ctx.stroke();
  }

  // Border frame & lab legend
  ctx.strokeStyle = "rgba(51, 65, 85, 0.42)";
  ctx.lineWidth = 4;
  ctx.strokeRect(12, 12, 488, 360);

  ctx.fillStyle = "rgba(30, 41, 59, 0.65)";
  ctx.font = "800 13px monospace";
  ctx.fillText("KINDERKIDS PHYSICS CIRCUIT BENCH • DC LAB", 24, 34);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createGlowHaloTexture(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext("2d")!;
  const grad = ctx.createRadialGradient(128, 128, 6, 128, 128, 126);
  grad.addColorStop(0, "rgba(255, 253, 224, 1.0)");
  grad.addColorStop(0.24, "rgba(253, 224, 71, 0.78)");
  grad.addColorStop(0.55, "rgba(249, 115, 22, 0.28)");
  grad.addColorStop(1, "rgba(249, 115, 22, 0.0)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createBatteryLabelCanvas(): {
  canvas: HTMLCanvasElement;
  ctx: CanvasRenderingContext2D;
  tex: THREE.CanvasTexture;
} {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext("2d")!;
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return { canvas, ctx, tex };
}

function drawBatteryLabel(
  ctx: CanvasRenderingContext2D,
  tex: THREE.CanvasTexture,
  voltageV: number
) {
  ctx.fillStyle = "#0f172a";
  ctx.fillRect(0, 0, 256, 256);

  // Classic copper-gold top band
  const goldGrad = ctx.createLinearGradient(0, 0, 256, 0);
  goldGrad.addColorStop(0, "#b45309");
  goldGrad.addColorStop(0.45, "#f59e0b");
  goldGrad.addColorStop(0.75, "#fbbf24");
  goldGrad.addColorStop(1, "#92400e");
  ctx.fillStyle = goldGrad;
  ctx.fillRect(0, 0, 256, 86);

  ctx.fillStyle = "#0f172a";
  ctx.font = "900 32px system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("POWERCELL", 128, 56);

  ctx.fillStyle = "#fef08a";
  ctx.font = "900 62px system-ui, sans-serif";
  ctx.fillText(`${voltageV}V`, 128, 165);

  ctx.fillStyle = "#94a3b8";
  ctx.font = "800 20px monospace";
  ctx.fillText("DC ALKALINE", 128, 206);

  // + and - markers near top
  ctx.fillStyle = "#ef4444";
  ctx.font = "900 26px system-ui, sans-serif";
  ctx.fillText("+", 48, 240);
  ctx.fillStyle = "#cbd5e1";
  ctx.fillText("−", 208, 240);

  tex.needsUpdate = true;
}

// ---------- Realistic 3D Edison Bulb Rig ----------

interface BulbRig {
  root: THREE.Group;
  screwAssembly: THREE.Group; // Rotates & lifts when unscrewing!
  glassMat: THREE.MeshPhysicalMaterial;
  filamentMat: THREE.MeshStandardMaterial;
  filamentMesh: THREE.Mesh;
  haloSprite: THREE.Sprite;
  pointLight: THREE.PointLight;
  smokeParticles: THREE.Mesh[];
  smokeLife: number[];
}

function buildEdisonBulbRig(glowTex: THREE.CanvasTexture): BulbRig {
  const root = new THREE.Group();

  // Porcelain ceramic pedestal socket
  const socketBase = new THREE.Mesh(
    new THREE.CylinderGeometry(0.46, 0.54, 0.24, 32),
    new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.28, metalness: 0.04 })
  );
  socketBase.position.y = 0.12;
  socketBase.castShadow = true;
  socketBase.receiveShadow = true;
  root.add(socketBase);

  const socketCollar = new THREE.Mesh(
    new THREE.CylinderGeometry(0.28, 0.32, 0.34, 28),
    new THREE.MeshStandardMaterial({ color: 0xd97706, metalness: 0.85, roughness: 0.24 })
  );
  socketCollar.position.y = 0.34;
  socketCollar.castShadow = true;
  root.add(socketCollar);

  // Left & Right Brass Terminal Binding Posts
  const postMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, metalness: 0.9, roughness: 0.2 });
  [-0.42, 0.42].forEach((px) => {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, 0.18, 16), postMat);
    post.position.set(px, 0.22, 0);
    const nut = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.095, 0.06, 6), postMat);
    nut.position.set(px, 0.31, 0);
    root.add(post, nut);
  });

  // Removable Screw-In Bulb Assembly
  const screwAssembly = new THREE.Group();
  screwAssembly.position.y = 0.42;
  root.add(screwAssembly);

  // Ribbed brass E27 screw base
  const screwBase = new THREE.Mesh(
    new THREE.CylinderGeometry(0.24, 0.21, 0.32, 24),
    new THREE.MeshStandardMaterial({ color: 0xcbd5e1, metalness: 0.92, roughness: 0.22 })
  );
  screwBase.position.y = 0.08;
  screwAssembly.add(screwBase);

  for (let i = 0; i < 3; i++) {
    const thread = new THREE.Mesh(
      new THREE.TorusGeometry(0.235, 0.015, 8, 24),
      new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.95, roughness: 0.18 })
    );
    thread.rotation.x = Math.PI / 2;
    thread.position.y = 0.0 + i * 0.08;
    screwAssembly.add(thread);
  }

  // Internal glass stem & twin support lead-in wires
  const innerStem = new THREE.Mesh(
    new THREE.CylinderGeometry(0.05, 0.09, 0.42, 14),
    new THREE.MeshPhysicalMaterial({ color: 0xe2e8f0, transparent: true, opacity: 0.45, roughness: 0.1 })
  );
  innerStem.position.y = 0.42;
  screwAssembly.add(innerStem);

  const wireMat = new THREE.MeshStandardMaterial({ color: 0x64748b, metalness: 0.85, roughness: 0.3 });
  [-0.08, 0.08].forEach((wx) => {
    const leadCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(wx * 0.5, 0.32, 0),
      new THREE.Vector3(wx * 1.4, 0.68, 0),
      new THREE.Vector3(wx * 1.85, 0.84, 0),
    ]);
    const lead = new THREE.Mesh(new THREE.TubeGeometry(leadCurve, 12, 0.012, 8, false), wireMat);
    screwAssembly.add(lead);
  });

  // Helical 3D Coiled Tungsten Filament!
  const helixPts: THREE.Vector3[] = [];
  const coilTurns = 11;
  const totalSteps = 88;
  for (let i = 0; i <= totalSteps; i++) {
    const t = i / totalSteps;
    const x = THREE.MathUtils.lerp(-0.15, 0.15, t);
    const archY = 0.84 + Math.sin(t * Math.PI) * 0.12;
    const angle = t * coilTurns * Math.PI * 2;
    const r = 0.032;
    helixPts.push(new THREE.Vector3(x, archY + Math.cos(angle) * r, Math.sin(angle) * r));
  }
  const filamentCurve = new THREE.CatmullRomCurve3(helixPts);
  const filamentMat = new THREE.MeshStandardMaterial({
    color: 0x475569,
    emissive: 0x000000,
    emissiveIntensity: 0,
    metalness: 0.75,
    roughness: 0.3,
  });
  const filamentMesh = new THREE.Mesh(new THREE.TubeGeometry(filamentCurve, 84, 0.011, 6, false), filamentMat);
  screwAssembly.add(filamentMesh);

  // Pear-shaped blown Edison glass bulb (LatheGeometry)
  const lathePts: THREE.Vector2[] = [
    new THREE.Vector2(0.22, 0.22),
    new THREE.Vector2(0.24, 0.36),
    new THREE.Vector2(0.36, 0.54),
    new THREE.Vector2(0.49, 0.76),
    new THREE.Vector2(0.5, 0.96),
    new THREE.Vector2(0.43, 1.15),
    new THREE.Vector2(0.27, 1.3),
    new THREE.Vector2(0.08, 1.37),
    new THREE.Vector2(0.0, 1.38),
  ];
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0xf8fafc,
    transmission: 0.9,
    transparent: true,
    opacity: 0.34,
    roughness: 0.04,
    ior: 1.5,
    clearcoat: 1.0,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const glassBulb = new THREE.Mesh(new THREE.LatheGeometry(lathePts, 36), glassMat);
  screwAssembly.add(glassBulb);

  // Additive radial incandescent bloom halo
  const haloMat = new THREE.SpriteMaterial({
    map: glowTex,
    color: 0xfffbeb,
    transparent: true,
    opacity: 0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const haloSprite = new THREE.Sprite(haloMat);
  haloSprite.position.y = 0.88;
  haloSprite.scale.set(2.4, 2.4, 1);
  screwAssembly.add(haloSprite);

  // Real PointLight illuminating workbench
  const pointLight = new THREE.PointLight(0xffe08a, 0, 9.5, 1.5);
  pointLight.position.y = 0.92;
  screwAssembly.add(pointLight);

  // Blown-bulb smoke puffs
  const smokeParticles: THREE.Mesh[] = [];
  const smokeLife: number[] = [];
  const smokeGeo = new THREE.SphereGeometry(0.11, 10, 10);
  for (let i = 0; i < 8; i++) {
    const sm = new THREE.Mesh(
      smokeGeo,
      new THREE.MeshStandardMaterial({ color: 0x64748b, transparent: true, opacity: 0, roughness: 1 })
    );
    sm.visible = false;
    screwAssembly.add(sm);
    smokeParticles.push(sm);
    smokeLife.push(0);
  }

  return {
    root,
    screwAssembly,
    glassMat,
    filamentMat,
    filamentMesh,
    haloSprite,
    pointLight,
    smokeParticles,
    smokeLife,
  };
}

function applyBulbGlow(rig: BulbRig, brightness: number, isBlown: boolean) {
  if (isBlown) {
    rig.filamentMesh.visible = false;
    rig.glassMat.color.setHex(0x475569);
    rig.glassMat.opacity = 0.56;
    rig.haloSprite.material.opacity = 0;
    rig.pointLight.intensity = 0;
    return;
  }
  rig.filamentMesh.visible = true;
  const b = Math.max(0, Math.min(1.25, brightness));
  if (b < 0.02) {
    rig.filamentMat.color.setHex(0x475569);
    rig.filamentMat.emissive.setHex(0x000000);
    rig.filamentMat.emissiveIntensity = 0;
    rig.glassMat.color.setHex(0xf8fafc);
    rig.glassMat.opacity = 0.34;
    rig.haloSprite.material.opacity = 0;
    rig.pointLight.intensity = 0;
    return;
  }

  // Smooth blackbody filament color progression: cherry-orange -> amber -> golden-white
  const col = new THREE.Color();
  if (b < 0.35) {
    col.lerpColors(new THREE.Color(0xc2410c), new THREE.Color(0xf97316), b / 0.35);
  } else if (b < 0.85) {
    col.lerpColors(new THREE.Color(0xf97316), new THREE.Color(0xfde047), (b - 0.35) / 0.5);
  } else {
    col.lerpColors(new THREE.Color(0xfde047), new THREE.Color(0xffffff), Math.min(1, (b - 0.85) / 0.35));
  }

  rig.filamentMat.color.copy(col);
  rig.filamentMat.emissive.copy(col);
  rig.filamentMat.emissiveIntensity = 1.4 + b * 4.5;

  rig.glassMat.color.lerpColors(new THREE.Color(0xf8fafc), new THREE.Color(0xfef3c7), Math.min(1, b));
  rig.glassMat.opacity = 0.34 + Math.min(0.24, b * 0.2);

  rig.haloSprite.material.color.copy(col);
  rig.haloSprite.material.opacity = Math.min(0.92, b * 0.78);
  const haloScale = 1.2 + b * 2.15;
  rig.haloSprite.scale.set(haloScale, haloScale, 1);

  rig.pointLight.color.copy(col);
  rig.pointLight.intensity = b * 4.8;
}

// ---------- Wire Helper ----------
function createInsulatedWire(points: THREE.Vector3[], colorHex: number, radius = 0.036): {
  curve: THREE.CatmullRomCurve3;
  mesh: THREE.Mesh;
} {
  const curve = new THREE.CatmullRomCurve3(points);
  const geo = new THREE.TubeGeometry(curve, 36, radius, 12, false);
  const mat = new THREE.MeshStandardMaterial({
    color: colorHex,
    roughness: 0.42,
    metalness: 0.12,
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.castShadow = true;
  return { curve, mesh };
}

// ---------- Component ----------

export const CircuitScene3D: React.FC<CircuitScene3DProps> = (props) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const propsRef = useRef(props);
  propsRef.current = props;

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const width = container.clientWidth || 800;
    const height = container.clientHeight || 520;

    // 1. Renderer
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    container.appendChild(renderer.domElement);

    // 2. Scene & Studio Workshop Atmosphere
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x0f172a);
    scene.fog = new THREE.Fog(0x0f172a, 16, 30);

    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 70);
    camera.position.set(0, 4.7, 7.6);

    // Drag-to-orbit state
    const orbit = {
      isDragging: false,
      lastX: 0,
      lastY: 0,
      yaw: 0,
      pitch: 0,
      targetYaw: 0,
      targetPitch: 0,
    };
    const domEl = renderer.domElement;
    domEl.style.cursor = "grab";

    const onPointerDown = (e: PointerEvent) => {
      orbit.isDragging = true;
      orbit.lastX = e.clientX;
      orbit.lastY = e.clientY;
      domEl.style.cursor = "grabbing";
    };
    const onPointerMove = (e: PointerEvent) => {
      if (!orbit.isDragging) return;
      const dx = e.clientX - orbit.lastX;
      const dy = e.clientY - orbit.lastY;
      orbit.lastX = e.clientX;
      orbit.lastY = e.clientY;
      orbit.targetYaw = Math.max(-1.05, Math.min(1.05, orbit.targetYaw - dx * 0.0065));
      orbit.targetPitch = Math.max(-0.22, Math.min(0.45, orbit.targetPitch + dy * 0.0045));
    };
    const onPointerUp = () => {
      orbit.isDragging = false;
      domEl.style.cursor = "grab";
    };

    domEl.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("pointerup", onPointerUp);

    // 3. Moody-Bright Studio Lighting (dimmed gently so glowing bulb stands out dramatically!)
    const hemiLight = new THREE.HemisphereLight(0xdbeafe, 0x1e293b, 0.72);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xf8fafc, 1.05);
    keyLight.position.set(5, 10, 6);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(2048, 2048);
    keyLight.shadow.camera.left = -7;
    keyLight.shadow.camera.right = 7;
    keyLight.shadow.camera.top = 7;
    keyLight.shadow.camera.bottom = -5;
    keyLight.shadow.bias = -0.0005;
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0x93c5fd, 0.45);
    fillLight.position.set(-6, 5, 4);
    scene.add(fillLight);

    // 4. Workbench & ESD Anti-Static Electronics Mat
    const woodTex = createWoodBenchTexture();
    const esdTex = createEsdMatTexture();
    const glowTex = createGlowHaloTexture();

    const benchMesh = new THREE.Mesh(
      new THREE.BoxGeometry(18, 0.5, 10),
      new THREE.MeshStandardMaterial({ map: woodTex, roughness: 0.65, metalness: 0.05 })
    );
    benchMesh.position.set(0, -0.25, 0);
    benchMesh.receiveShadow = true;
    scene.add(benchMesh);

    const esdMat = new THREE.Mesh(
      new THREE.BoxGeometry(7.8, 0.05, 4.9),
      new THREE.MeshStandardMaterial({ map: esdTex, roughness: 0.78, metalness: 0.06 })
    );
    esdMat.position.set(0, 0.025, 0.1);
    esdMat.receiveShadow = true;
    scene.add(esdMat);

    // 5. Realistic Alkaline Battery Pack (Left: x = -2.45, z = 0.05)
    const batteryGroup = new THREE.Group();
    batteryGroup.position.set(-2.45, 0.05, 0.05);
    scene.add(batteryGroup);

    const batLabel = createBatteryLabelCanvas();
    drawBatteryLabel(batLabel.ctx, batLabel.tex, 9);
    let lastDrawnVoltage = 9;

    const batSideMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.35, metalness: 0.2 });
    const batFrontMat = new THREE.MeshStandardMaterial({ map: batLabel.tex, roughness: 0.28, metalness: 0.25 });
    const batBody = new THREE.Mesh(
      new THREE.BoxGeometry(1.12, 1.56, 0.78),
      [batSideMat, batSideMat, batSideMat, batSideMat, batFrontMat, batSideMat]
    );
    batBody.position.y = 0.78;
    batBody.castShadow = true;
    batBody.receiveShadow = true;
    batteryGroup.add(batBody);

    const batTopPlate = new THREE.Mesh(
      new THREE.BoxGeometry(1.06, 0.06, 0.72),
      new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.4, metalness: 0.4 })
    );
    batTopPlate.position.y = 1.58;
    batteryGroup.add(batTopPlate);

    // Positive (+) terminal (back side z = -0.18, red collar) & Negative (-) terminal (front side z = +0.18, black collar)
    const termMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.92, roughness: 0.16 });
    const posCollar = new THREE.Mesh(
      new THREE.CylinderGeometry(0.14, 0.14, 0.05, 20),
      new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.3 })
    );
    posCollar.position.set(0.2, 1.62, -0.18);
    const posStud = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, 0.18, 6), termMat);
    posStud.position.set(0.2, 1.71, -0.18);

    const negCollar = new THREE.Mesh(
      new THREE.CylinderGeometry(0.14, 0.14, 0.05, 20),
      new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.3 })
    );
    negCollar.position.set(0.2, 1.62, 0.18);
    const negSnap = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.095, 0.18, 16), termMat);
    negSnap.position.set(0.2, 1.71, 0.18);
    batteryGroup.add(posCollar, posStud, negCollar, negSnap);

    // Empty battery cradle outline (visible before mounting in Act 1)
    const batCradle = new THREE.Mesh(
      new THREE.BoxGeometry(1.24, 0.04, 0.9),
      new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.6 })
    );
    batCradle.position.set(-2.45, 0.07, 0.05);
    scene.add(batCradle);

    // 6. Primary Edison Bulb A (Right: x = 2.05, z = 0.05) + Secondary Bulb B (for Act 4 Series/Parallel!)
    const bulbARig = buildEdisonBulbRig(glowTex);
    bulbARig.root.position.set(2.05, 0.05, 0.05);
    scene.add(bulbARig.root);

    const bulbBRig = buildEdisonBulbRig(glowTex);
    bulbBRig.root.position.set(2.05, 0.05, -1.42);
    bulbBRig.root.visible = false;
    scene.add(bulbBRig.root);

    // 7. Authentic Copper Knife Switch (Front Center: x = -0.2, z = 1.48)
    const switchGroup = new THREE.Group();
    switchGroup.position.set(-0.2, 0.05, 1.48);
    scene.add(switchGroup);

    const switchBase = new THREE.Mesh(
      new THREE.BoxGeometry(1.65, 0.16, 0.76),
      new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.45, metalness: 0.15 })
    );
    switchBase.position.y = 0.08;
    switchBase.castShadow = true;
    switchBase.receiveShadow = true;
    switchGroup.add(switchBase);

    const copperMat = new THREE.MeshStandardMaterial({ color: 0xd97706, metalness: 0.9, roughness: 0.2 });
    const brassMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, metalness: 0.88, roughness: 0.22 });

    // Left hinge jaw (-0.56) & Right contact receiving jaw (+0.56)
    const hingeBlock = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.24, 0.22), brassMat);
    hingeBlock.position.set(-0.56, 0.26, 0);
    const jawLeft = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.26, 0.06), brassMat);
    jawLeft.position.set(0.56, 0.26, -0.07);
    const jawRight = jawLeft.clone();
    jawRight.position.z = 0.07;
    switchGroup.add(hingeBlock, jawLeft, jawRight);

    // Pivoting Copper Blade + Red Hardwood Handle
    const knifePivot = new THREE.Group();
    knifePivot.position.set(-0.56, 0.3, 0);
    switchGroup.add(knifePivot);

    const blade = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.09, 0.05), copperMat);
    blade.position.set(0.58, 0, 0);
    blade.castShadow = true;
    knifePivot.add(blade);

    const handleNeck = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.24, 12), brassMat);
    handleNeck.rotation.z = -Math.PI / 2;
    handleNeck.position.set(1.24, 0, 0);
    const handleKnob = new THREE.Mesh(
      new THREE.CylinderGeometry(0.085, 0.065, 0.38, 18),
      new THREE.MeshStandardMaterial({ color: 0xb91c1c, roughness: 0.32, metalness: 0.05 })
    );
    handleKnob.rotation.z = -Math.PI / 2;
    handleKnob.position.set(1.48, 0, 0);
    handleKnob.castShadow = true;
    knifePivot.add(handleNeck, handleKnob);

    // Electric Contact Spark Burst at switch jaw (+0.56)
    const sparkGroup = new THREE.Group();
    sparkGroup.position.set(0.56, 0.32, 0);
    sparkGroup.visible = false;
    const sparkLight = new THREE.PointLight(0x7dd3fc, 0, 3.5);
    sparkGroup.add(sparkLight);
    const sparkBolts: THREE.Mesh[] = [];
    const sparkMat = new THREE.MeshBasicMaterial({ color: 0xe0f2fe });
    for (let i = 0; i < 6; i++) {
      const bolt = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.025, 0.025), sparkMat);
      bolt.rotation.z = (i / 6) * Math.PI * 2;
      bolt.rotation.y = (i % 3) * 0.7;
      sparkGroup.add(bolt);
      sparkBolts.push(bolt);
    }
    switchGroup.add(sparkGroup);

    // 8. ACTIVITY 2: Material Test Clip Station (Back Center: x = -0.2, z = -1.35)
    const clipStation = new THREE.Group();
    clipStation.position.set(-0.2, 0.05, -1.35);
    clipStation.visible = false;
    scene.add(clipStation);

    const clipBase = new THREE.Mesh(
      new THREE.BoxGeometry(1.8, 0.14, 0.8),
      new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.5 })
    );
    clipBase.position.y = 0.07;
    clipBase.castShadow = true;
    clipStation.add(clipBase);

    // Twin metallic alligator-clip jaws at x = -0.62 and x = +0.62
    [-0.62, 0.62].forEach((cx, idx) => {
      const boot = new THREE.Mesh(
        new THREE.CylinderGeometry(0.08, 0.1, 0.24, 14),
        new THREE.MeshStandardMaterial({ color: idx === 0 ? 0xef4444 : 0x2563eb, roughness: 0.4 })
      );
      boot.position.set(cx, 0.24, 0);
      const jaw = new THREE.Mesh(
        new THREE.BoxGeometry(0.28, 0.12, 0.14),
        new THREE.MeshStandardMaterial({ color: 0xcbd5e1, metalness: 0.9, roughness: 0.2 })
      );
      jaw.position.set(cx + (idx === 0 ? 0.12 : -0.12), 0.36, 0);
      clipStation.add(boot, jaw);
    });

    // 6 Distinct 3D Material Test Specimens
    const materialMeshes: Record<string, THREE.Object3D> = {};

    // Copper Coin
    const coinObj = new THREE.Mesh(
      new THREE.CylinderGeometry(0.38, 0.38, 0.09, 32),
      new THREE.MeshStandardMaterial({ color: 0xd97706, metalness: 0.92, roughness: 0.22 })
    );
    coinObj.position.y = 0.36;
    coinObj.castShadow = true;
    clipStation.add(coinObj);
    materialMeshes["copper_coin"] = coinObj;

    // Steel Nail
    const nailGroup = new THREE.Group();
    nailGroup.position.y = 0.36;
    const nailShaft = new THREE.Mesh(
      new THREE.CylinderGeometry(0.06, 0.05, 1.15, 16),
      new THREE.MeshStandardMaterial({ color: 0xcbd5e1, metalness: 0.94, roughness: 0.18 })
    );
    nailShaft.rotation.z = Math.PI / 2;
    const nailHead = new THREE.Mesh(
      new THREE.CylinderGeometry(0.15, 0.15, 0.06, 16),
      new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.94, roughness: 0.2 })
    );
    nailHead.rotation.z = Math.PI / 2;
    nailHead.position.x = -0.58;
    nailGroup.add(nailShaft, nailHead);
    clipStation.add(nailGroup);
    materialMeshes["steel_nail"] = nailGroup;

    // Sharpened Graphite Pencil (both ends sharpened so graphite core touches both clips!)
    const pencilGroup = new THREE.Group();
    pencilGroup.position.y = 0.36;
    const pencilBody = new THREE.Mesh(
      new THREE.CylinderGeometry(0.08, 0.08, 0.78, 6),
      new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.45 })
    );
    pencilBody.rotation.z = Math.PI / 2;
    const graphiteCore = new THREE.Mesh(
      new THREE.CylinderGeometry(0.032, 0.032, 1.18, 12),
      new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.35, metalness: 0.35 })
    );
    graphiteCore.rotation.z = Math.PI / 2;
    pencilGroup.add(pencilBody, graphiteCore);
    clipStation.add(pencilGroup);
    materialMeshes["graphite_lead"] = pencilGroup;

    // Wooden Craft Stick
    const woodStick = new THREE.Mesh(
      new THREE.BoxGeometry(1.18, 0.07, 0.24),
      new THREE.MeshStandardMaterial({ map: woodTex, roughness: 0.8 })
    );
    woodStick.position.y = 0.36;
    woodStick.castShadow = true;
    clipStation.add(woodStick);
    materialMeshes["wood_stick"] = woodStick;

    // Pink Rubber Eraser with Blue Sleeve
    const eraserGroup = new THREE.Group();
    eraserGroup.position.y = 0.36;
    const eraserPink = new THREE.Mesh(
      new THREE.BoxGeometry(1.12, 0.22, 0.36),
      new THREE.MeshStandardMaterial({ color: 0xf472b6, roughness: 0.85 })
    );
    const eraserSleeve = new THREE.Mesh(
      new THREE.BoxGeometry(0.45, 0.23, 0.375),
      new THREE.MeshStandardMaterial({ color: 0x2563eb, roughness: 0.5 })
    );
    eraserGroup.add(eraserPink, eraserSleeve);
    clipStation.add(eraserGroup);
    materialMeshes["rubber_eraser"] = eraserGroup;

    // Translucent Cyan Plastic Strip
    const plasticStrip = new THREE.Mesh(
      new THREE.BoxGeometry(1.18, 0.08, 0.28),
      new THREE.MeshPhysicalMaterial({
        color: 0x06b6d4,
        transparent: true,
        opacity: 0.76,
        roughness: 0.12,
        clearcoat: 0.9,
      })
    );
    plasticStrip.position.y = 0.36;
    clipStation.add(plasticStrip);
    materialMeshes["plastic_strip"] = plasticStrip;

    // 9. ACTIVITY 3: 3D Wirewound Rheostat Dimmer (Back Center: x = -0.2, z = -1.35)
    const rheostatGroup = new THREE.Group();
    rheostatGroup.position.set(-0.2, 0.05, -1.35);
    rheostatGroup.visible = false;
    scene.add(rheostatGroup);

    const rheoBase = new THREE.Mesh(
      new THREE.BoxGeometry(2.15, 0.14, 0.82),
      new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.5 })
    );
    rheoBase.position.y = 0.07;
    rheoBase.castShadow = true;
    rheostatGroup.add(rheoBase);

    const rheoCore = new THREE.Mesh(
      new THREE.CylinderGeometry(0.18, 0.18, 1.72, 24),
      new THREE.MeshStandardMaterial({ color: 0xd6d3d1, roughness: 0.6 })
    );
    rheoCore.rotation.z = Math.PI / 2;
    rheoCore.position.y = 0.42;
    rheostatGroup.add(rheoCore);

    // Nichrome coil windings
    const coilMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.88, roughness: 0.28 });
    for (let i = 0; i < 18; i++) {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.19, 0.018, 8, 20), coilMat);
      ring.rotation.y = Math.PI / 2;
      ring.position.set(-0.76 + (i / 17) * 1.52, 0.42, 0);
      rheostatGroup.add(ring);
    }

    // Top slide rail + movable brass wiper carriage
    const slideRail = new THREE.Mesh(
      new THREE.CylinderGeometry(0.032, 0.032, 1.9, 12),
      new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.92, roughness: 0.16 })
    );
    slideRail.rotation.z = Math.PI / 2;
    slideRail.position.y = 0.72;
    rheostatGroup.add(slideRail);

    const rheoWiper = new THREE.Group();
    rheoWiper.position.set(-0.75, 0.72, 0);
    const wiperKnob = new THREE.Mesh(
      new THREE.BoxGeometry(0.24, 0.22, 0.28),
      new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.3, metalness: 0.35 })
    );
    const wiperShoe = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.22, 0.16), copperMat);
    wiperShoe.position.y = -0.14;
    rheoWiper.add(wiperKnob, wiperShoe);
    rheostatGroup.add(rheoWiper);

    // 10. Live 3D Digital Multimeter (Right Back Corner: x = 3.25, z = -1.45)
    const meterGroup = new THREE.Group();
    meterGroup.position.set(3.25, 0.05, -1.45);
    meterGroup.rotation.y = -0.52;
    scene.add(meterGroup);

    const meterHolster = new THREE.Mesh(
      new THREE.BoxGeometry(1.18, 1.58, 0.42),
      new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.48 })
    );
    meterHolster.position.y = 0.78;
    meterHolster.rotation.x = -0.34;
    meterHolster.castShadow = true;
    meterGroup.add(meterHolster);

    const meterFace = new THREE.Mesh(
      new THREE.BoxGeometry(1.02, 1.42, 0.06),
      new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.35 })
    );
    meterFace.position.set(0, 0.79, 0.2);
    meterFace.rotation.x = -0.34;
    meterGroup.add(meterFace);

    const meterCanvas = document.createElement("canvas");
    meterCanvas.width = 256;
    meterCanvas.height = 160;
    const meterCtx = meterCanvas.getContext("2d")!;
    const meterTex = new THREE.CanvasTexture(meterCanvas);
    meterTex.colorSpace = THREE.SRGBColorSpace;
    let lastMeterKey = "";

    const renderMeterLcd = (volts: number, amps: number, watts: number, status: string) => {
      const key = `${volts.toFixed(1)}_${amps.toFixed(2)}_${watts.toFixed(1)}_${status}`;
      if (key === lastMeterKey) return;
      lastMeterKey = key;

      meterCtx.fillStyle = "#064e3b";
      meterCtx.fillRect(0, 0, 256, 160);
      meterCtx.strokeStyle = "#10b981";
      meterCtx.lineWidth = 5;
      meterCtx.strokeRect(4, 4, 248, 152);

      meterCtx.fillStyle = "#a7f3d0";
      meterCtx.font = "800 16px system-ui, sans-serif";
      meterCtx.textAlign = "left";
      meterCtx.fillText("DC MULTIMETER", 14, 26);

      meterCtx.fillStyle = "#34d399";
      meterCtx.font = "900 32px monospace";
      meterCtx.fillText(`${volts.toFixed(1)} V`, 16, 68);
      meterCtx.fillText(`${amps.toFixed(2)} A`, 16, 108);

      meterCtx.fillStyle = "#fde047";
      meterCtx.font = "800 20px monospace";
      meterCtx.fillText(`${watts.toFixed(1)} W • ${status}`, 16, 142);
      meterTex.needsUpdate = true;
    };
    renderMeterLcd(9, 0, 0, "OPEN");

    const meterScreen = new THREE.Mesh(
      new THREE.PlaneGeometry(0.88, 0.56),
      new THREE.MeshBasicMaterial({ map: meterTex })
    );
    meterScreen.position.set(0, 1.12, 0.345);
    meterScreen.rotation.x = -0.34;
    meterGroup.add(meterScreen);

    const meterDial = new THREE.Mesh(
      new THREE.CylinderGeometry(0.24, 0.26, 0.08, 24),
      new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.35 })
    );
    meterDial.position.set(0, 0.55, 0.14);
    meterDial.rotation.x = Math.PI / 2 - 0.34;
    meterGroup.add(meterDial);

    // 11. Exact 3D Wire Loops per Topology + Wire-Locked Particle Pools
    // Standard Single-Loop Wires (Act 1, Act 2, Act 3)
    const singleWireGroup = new THREE.Group();
    scene.add(singleWireGroup);

    // Full closed loop path (conventional + to -):
    // Bat(+) -> Back Station (Clip/Rheostat) -> Bulb A -> Switch -> Bat(-)
    const segBatToBack = createInsulatedWire(
      [
        new THREE.Vector3(-2.25, 1.72, -0.13),
        new THREE.Vector3(-2.25, 1.85, -1.25),
        new THREE.Vector3(-1.35, 0.55, -1.35),
        new THREE.Vector3(-0.85, 0.36, -1.35),
      ],
      0xef4444
    );
    const segBackBridge = createInsulatedWire(
      [
        new THREE.Vector3(-0.85, 0.36, -1.35),
        new THREE.Vector3(-0.2, 0.36, -1.35),
        new THREE.Vector3(0.45, 0.36, -1.35),
      ],
      0xef4444
    );
    const segBackToBulb = createInsulatedWire(
      [
        new THREE.Vector3(0.45, 0.36, -1.35),
        new THREE.Vector3(1.2, 0.35, -1.2),
        new THREE.Vector3(1.63, 0.36, -0.45),
        new THREE.Vector3(1.63, 0.32, 0.05),
      ],
      0xef4444
    );
    const segBulbToSwitch = createInsulatedWire(
      [
        new THREE.Vector3(2.47, 0.32, 0.05),
        new THREE.Vector3(2.6, 0.34, 1.15),
        new THREE.Vector3(1.45, 0.3, 1.48),
        new THREE.Vector3(0.36, 0.3, 1.48),
      ],
      0x1e293b
    );
    const segSwitchToBat = createInsulatedWire(
      [
        new THREE.Vector3(-0.76, 0.3, 1.48),
        new THREE.Vector3(-1.85, 0.35, 1.42),
        new THREE.Vector3(-2.25, 1.15, 0.72),
        new THREE.Vector3(-2.25, 1.72, 0.23),
      ],
      0x1e293b
    );
    singleWireGroup.add(
      segBatToBack.mesh,
      segBackBridge.mesh,
      segBackToBulb.mesh,
      segBulbToSwitch.mesh,
      segSwitchToBat.mesh
    );

    const singleLoopCurve = new THREE.CatmullRomCurve3(
      [
        new THREE.Vector3(-2.25, 1.72, -0.13),
        new THREE.Vector3(-2.25, 1.85, -1.25),
        new THREE.Vector3(-1.35, 0.55, -1.35),
        new THREE.Vector3(-0.2, 0.36, -1.35),
        new THREE.Vector3(1.2, 0.35, -1.2),
        new THREE.Vector3(1.63, 0.32, 0.05),
        new THREE.Vector3(2.47, 0.32, 0.05),
        new THREE.Vector3(2.6, 0.34, 1.15),
        new THREE.Vector3(1.45, 0.3, 1.48),
        new THREE.Vector3(-0.76, 0.3, 1.48),
        new THREE.Vector3(-1.85, 0.35, 1.42),
        new THREE.Vector3(-2.25, 1.15, 0.72),
        new THREE.Vector3(-2.25, 1.72, 0.23),
      ],
      true
    );

    // Act 4: SERIES Wire Set (Battery+ -> Bulb B -> Bulb A -> Switch -> Battery-)
    const seriesWireGroup = new THREE.Group();
    seriesWireGroup.visible = false;
    scene.add(seriesWireGroup);

    const serW1 = createInsulatedWire(
      [
        new THREE.Vector3(-2.25, 1.72, -0.13),
        new THREE.Vector3(-2.1, 1.82, -1.35),
        new THREE.Vector3(0.4, 0.42, -1.42),
        new THREE.Vector3(1.63, 0.32, -1.42),
      ],
      0xef4444
    );
    const serW2 = createInsulatedWire(
      [
        new THREE.Vector3(2.47, 0.32, -1.42),
        new THREE.Vector3(2.65, 0.32, -0.68),
        new THREE.Vector3(2.47, 0.32, 0.05),
      ],
      0xf59e0b
    );
    const serW3 = createInsulatedWire(
      [
        new THREE.Vector3(1.63, 0.32, 0.05),
        new THREE.Vector3(1.35, 0.32, 1.15),
        new THREE.Vector3(0.36, 0.3, 1.48),
      ],
      0x1e293b
    );
    const serW4 = createInsulatedWire(
      [
        new THREE.Vector3(-0.76, 0.3, 1.48),
        new THREE.Vector3(-1.85, 0.35, 1.42),
        new THREE.Vector3(-2.25, 1.15, 0.72),
        new THREE.Vector3(-2.25, 1.72, 0.23),
      ],
      0x1e293b
    );
    seriesWireGroup.add(serW1.mesh, serW2.mesh, serW3.mesh, serW4.mesh);

    const seriesLoopCurve = new THREE.CatmullRomCurve3(
      [
        new THREE.Vector3(-2.25, 1.72, -0.13),
        new THREE.Vector3(-2.1, 1.82, -1.35),
        new THREE.Vector3(0.4, 0.42, -1.42),
        new THREE.Vector3(1.63, 0.32, -1.42),
        new THREE.Vector3(2.47, 0.32, -1.42),
        new THREE.Vector3(2.65, 0.32, -0.68),
        new THREE.Vector3(2.47, 0.32, 0.05),
        new THREE.Vector3(1.63, 0.32, 0.05),
        new THREE.Vector3(1.35, 0.32, 1.15),
        new THREE.Vector3(0.36, 0.3, 1.48),
        new THREE.Vector3(-0.76, 0.3, 1.48),
        new THREE.Vector3(-1.85, 0.35, 1.42),
        new THREE.Vector3(-2.25, 1.15, 0.72),
        new THREE.Vector3(-2.25, 1.72, 0.23),
      ],
      true
    );

    // Act 4: PARALLEL Wire Set (Two independent branches splitting from junction nodes!)
    const parallelWireGroup = new THREE.Group();
    parallelWireGroup.visible = false;
    scene.add(parallelWireGroup);

    const parFeed = createInsulatedWire(
      [
        new THREE.Vector3(-2.25, 1.72, -0.13),
        new THREE.Vector3(-2.05, 1.5, -0.68),
        new THREE.Vector3(0.75, 0.34, -0.68),
      ],
      0xef4444
    );
    const parBranchBIn = createInsulatedWire(
      [new THREE.Vector3(0.75, 0.34, -0.68), new THREE.Vector3(1.15, 0.34, -1.42), new THREE.Vector3(1.63, 0.32, -1.42)],
      0xef4444
    );
    const parBranchAIn = createInsulatedWire(
      [new THREE.Vector3(0.75, 0.34, -0.68), new THREE.Vector3(1.15, 0.34, 0.05), new THREE.Vector3(1.63, 0.32, 0.05)],
      0xef4444
    );
    const parBranchBOut = createInsulatedWire(
      [new THREE.Vector3(2.47, 0.32, -1.42), new THREE.Vector3(2.85, 0.34, -0.68)],
      0x1e293b
    );
    const parBranchAOut = createInsulatedWire(
      [new THREE.Vector3(2.47, 0.32, 0.05), new THREE.Vector3(2.85, 0.34, -0.68)],
      0x1e293b
    );
    const parReturn = createInsulatedWire(
      [
        new THREE.Vector3(2.85, 0.34, -0.68),
        new THREE.Vector3(2.85, 0.32, 1.25),
        new THREE.Vector3(1.45, 0.3, 1.48),
        new THREE.Vector3(0.36, 0.3, 1.48),
      ],
      0x1e293b
    );
    const parSwitchBack = createInsulatedWire(
      [
        new THREE.Vector3(-0.76, 0.3, 1.48),
        new THREE.Vector3(-1.85, 0.35, 1.42),
        new THREE.Vector3(-2.25, 1.15, 0.72),
        new THREE.Vector3(-2.25, 1.72, 0.23),
      ],
      0x1e293b
    );
    // Junction nodes
    const jNode1 = new THREE.Mesh(new THREE.SphereGeometry(0.085, 16, 16), brassMat);
    jNode1.position.set(0.75, 0.34, -0.68);
    const jNode2 = new THREE.Mesh(new THREE.SphereGeometry(0.085, 16, 16), brassMat);
    jNode2.position.set(2.85, 0.34, -0.68);

    parallelWireGroup.add(
      parFeed.mesh,
      parBranchBIn.mesh,
      parBranchAIn.mesh,
      parBranchBOut.mesh,
      parBranchAOut.mesh,
      parReturn.mesh,
      parSwitchBack.mesh,
      jNode1,
      jNode2
    );

    const parallelLoopA = new THREE.CatmullRomCurve3(
      [
        new THREE.Vector3(-2.25, 1.72, -0.13),
        new THREE.Vector3(-2.05, 1.5, -0.68),
        new THREE.Vector3(0.75, 0.34, -0.68),
        new THREE.Vector3(1.63, 0.32, 0.05),
        new THREE.Vector3(2.47, 0.32, 0.05),
        new THREE.Vector3(2.85, 0.34, -0.68),
        new THREE.Vector3(2.85, 0.32, 1.25),
        new THREE.Vector3(0.36, 0.3, 1.48),
        new THREE.Vector3(-0.76, 0.3, 1.48),
        new THREE.Vector3(-1.85, 0.35, 1.42),
        new THREE.Vector3(-2.25, 1.72, 0.23),
      ],
      true
    );

    const parallelLoopB = new THREE.CatmullRomCurve3(
      [
        new THREE.Vector3(-2.25, 1.72, -0.13),
        new THREE.Vector3(-2.05, 1.5, -0.68),
        new THREE.Vector3(0.75, 0.34, -0.68),
        new THREE.Vector3(1.63, 0.32, -1.42),
        new THREE.Vector3(2.47, 0.32, -1.42),
        new THREE.Vector3(2.85, 0.34, -0.68),
        new THREE.Vector3(2.85, 0.32, 1.25),
        new THREE.Vector3(0.36, 0.3, 1.48),
        new THREE.Vector3(-0.76, 0.3, 1.48),
        new THREE.Vector3(-1.85, 0.35, 1.42),
        new THREE.Vector3(-2.25, 1.72, 0.23),
      ],
      true
    );

    // Glowing Electron / Current Beads (Pool A & Pool B for Parallel)
    const BEAD_COUNT = 34;
    const beadGeo = new THREE.SphereGeometry(0.068, 12, 12);
    const beadMatA = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });
    const beadMatB = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });
    const beadsA: THREE.Mesh[] = [];
    const beadsB: THREE.Mesh[] = [];
    for (let i = 0; i < BEAD_COUNT; i++) {
      const mA = new THREE.Mesh(beadGeo, beadMatA);
      mA.visible = false;
      scene.add(mA);
      beadsA.push(mA);

      const mB = new THREE.Mesh(beadGeo, beadMatB);
      mB.visible = false;
      scene.add(mB);
      beadsB.push(mB);
    }

    // Animation state trackers
    const animState = {
      phaseA: 0,
      phaseB: 0,
      wasConducting: false,
      sparkTimer: 0,
      wasBlown: false,
      batDropY: 2.2,
      bulbDropY: 2.0,
      bulbASmoothBrightness: 0,
      bulbBSmoothBrightness: 0,
    };

    const tmpCamPos = new THREE.Vector3();
    const currentLook = new THREE.Vector3(0, 0.75, 0);

    let animId = 0;
    const clock = new THREE.Clock();

    const animate = () => {
      animId = requestAnimationFrame(animate);
      const dt = Math.min(clock.getDelta(), 0.04);
      const elapsed = clock.getElapsedTime();
      const cur = propsRef.current;

      // Smooth drag-to-orbit camera
      orbit.yaw += (orbit.targetYaw - orbit.yaw) * 0.1;
      orbit.pitch += (orbit.targetPitch - orbit.pitch) * 0.1;
      const camDist = 7.9;
      tmpCamPos.set(
        Math.sin(orbit.yaw) * camDist,
        4.6 + orbit.pitch * 3.8,
        Math.cos(orbit.yaw) * camDist
      );
      camera.position.lerp(tmpCamPos, 0.09);
      camera.lookAt(currentLook);

      // Update battery label texture when voltage changes
      const activeVoltage = cur.activity === "voltage_power" ? cur.voltageV : 9;
      if (activeVoltage !== lastDrawnVoltage) {
        lastDrawnVoltage = activeVoltage;
        drawBatteryLabel(batLabel.ctx, batLabel.tex, activeVoltage);
      }

      // Component visibility per activity & Act 1 assembly steps
      const isBuild = cur.activity === "build_circuit";
      const showBattery = !isBuild || cur.hasBattery;
      const showBulbA = !isBuild || cur.hasBulb;
      const showWires = !isBuild || cur.hasWires;

      batteryGroup.visible = showBattery;
      if (showBattery) {
        animState.batDropY += (0.05 - animState.batDropY) * 0.16;
        batteryGroup.position.y = animState.batDropY;
      } else {
        animState.batDropY = 1.85;
      }

      bulbARig.root.visible = showBulbA;
      if (showBulbA) {
        animState.bulbDropY += (0.05 - animState.bulbDropY) * 0.16;
        bulbARig.root.position.y = animState.bulbDropY;
      } else {
        animState.bulbDropY = 1.85;
      }

      // Bulb A unscrew animation (Act 4)
      const targetUnscrewY = cur.activity === "series_parallel" && cur.isBulbAUnscrewed ? 1.05 : 0.42;
      const targetUnscrewRot = cur.activity === "series_parallel" && cur.isBulbAUnscrewed ? Math.PI * 2.5 : 0;
      bulbARig.screwAssembly.position.y += (targetUnscrewY - bulbARig.screwAssembly.position.y) * 0.14;
      bulbARig.screwAssembly.rotation.y += (targetUnscrewRot - bulbARig.screwAssembly.rotation.y) * 0.14;

      // Bulb B visibility (Act 4 only)
      bulbBRig.root.visible = cur.activity === "series_parallel";

      // Switch visibility & blade animation
      switchGroup.visible = showWires;
      const targetBladeAngle = cur.isSwitchClosed ? 0.0 : 0.92;
      knifePivot.rotation.z += (targetBladeAngle - knifePivot.rotation.z) * 0.24;

      // Contact spark trigger when circuit closes & starts conducting!
      const isConductingNow = cur.currentA > 0.01 && !cur.isBulbBlown;
      if (isConductingNow && !animState.wasConducting) {
        animState.sparkTimer = 0.28;
      }
      animState.wasConducting = isConductingNow;

      if (animState.sparkTimer > 0) {
        animState.sparkTimer = Math.max(0, animState.sparkTimer - dt);
        sparkGroup.visible = true;
        const sf = animState.sparkTimer / 0.28;
        sparkLight.intensity = sf * 4.5;
        sparkBolts.forEach((b, idx) => {
          b.scale.set(0.6 + sf * 1.1, 1, 1);
          b.rotation.z += dt * (idx % 2 === 0 ? 18 : -18);
        });
      } else {
        sparkGroup.visible = false;
        sparkLight.intensity = 0;
      }

      // Activity 2: Material clip station
      const isCondAct = cur.activity === "conductors";
      clipStation.visible = isCondAct;
      if (isCondAct) {
        Object.entries(materialMeshes).forEach(([id, obj]) => {
          obj.visible = id === cur.selectedMaterialId;
        });
      }

      // Activity 3: Rheostat slider
      const isVoltAct = cur.activity === "voltage_power";
      rheostatGroup.visible = isVoltAct;
      if (isVoltAct) {
        const targetWiperX = -0.75 + (cur.rheostatOhm / 30) * 1.5;
        rheoWiper.position.x += (targetWiperX - rheoWiper.position.x) * 0.2;
      }

      // Wire group switching
      const isSerPar = cur.activity === "series_parallel";
      singleWireGroup.visible = !isSerPar && showWires;
      segBackBridge.mesh.visible = isBuild; // Solid bridge wire only in Act 1; Act 2 has test gap, Act 3 has rheostat!
      seriesWireGroup.visible = isSerPar && cur.topology === "series";
      parallelWireGroup.visible = isSerPar && cur.topology === "parallel";

      // Smooth incandescent filament thermal ramp & blown-bulb smoke puff
      const blown = cur.activity === "voltage_power" && cur.isBulbBlown;
      if (blown && !animState.wasBlown) {
        bulbARig.smokeParticles.forEach((sm, idx) => {
          sm.visible = true;
          sm.position.set((Math.random() - 0.5) * 0.25, 0.85 + idx * 0.08, (Math.random() - 0.5) * 0.25);
          bulbARig.smokeLife[idx] = 1.0;
        });
      }
      animState.wasBlown = blown;

      for (let i = 0; i < bulbARig.smokeParticles.length; i++) {
        if (bulbARig.smokeLife[i] > 0) {
          bulbARig.smokeLife[i] = Math.max(0, bulbARig.smokeLife[i] - dt * 0.55);
          const sm = bulbARig.smokeParticles[i];
          sm.position.y += dt * 0.85;
          const sc = 0.8 + (1 - bulbARig.smokeLife[i]) * 2.1;
          sm.scale.set(sc, sc, sc);
          (sm.material as THREE.MeshStandardMaterial).opacity = bulbARig.smokeLife[i] * 0.55;
          if (bulbARig.smokeLife[i] <= 0) sm.visible = false;
        }
      }

      const flicker = isConductingNow ? 1 + Math.sin(elapsed * 26) * 0.015 : 1;
      animState.bulbASmoothBrightness += (cur.bulbABrightness * flicker - animState.bulbASmoothBrightness) * 0.18;
      animState.bulbBSmoothBrightness += (cur.bulbBBrightness * flicker - animState.bulbBSmoothBrightness) * 0.18;

      applyBulbGlow(bulbARig, animState.bulbASmoothBrightness, blown);
      applyBulbGlow(bulbBRig, animState.bulbBSmoothBrightness, false);

      // Update live 3D Digital Multimeter LCD
      const statusText = blown ? "BLOWN!" : cur.currentA > 0.01 ? "CLOSED" : "OPEN";
      renderMeterLcd(activeVoltage, cur.currentA, cur.powerW, statusText);

      // Update exact wire-locked Electron (e⁻) / Conventional Current (I) particles!
      // Direction: Electrons flow (- -> +, reverse along curve); Conventional flows (+ -> -, forward along curve)
      const dirSign = cur.flowMode === "electrons" ? -1 : 1;
      const flowCol = cur.flowMode === "electrons" ? 0x38bdf8 : 0xfbbf24;
      beadMatA.color.setHex(flowCol);
      beadMatB.color.setHex(flowCol);

      if (isSerPar && cur.topology === "parallel") {
        // Branch A (through Bulb A)
        const flowA = cur.branchACurrentA > 0.01;
        if (flowA) animState.phaseA = (animState.phaseA + dt * Math.min(0.65, 0.14 + cur.branchACurrentA * 0.25) * dirSign + 10) % 1;
        for (let i = 0; i < BEAD_COUNT; i++) {
          beadsA[i].visible = flowA;
          if (flowA) {
            const u = (i / BEAD_COUNT + animState.phaseA) % 1;
            beadsA[i].position.copy(parallelLoopA.getPointAt(u));
          }
        }
        // Branch B (through Bulb B)
        const flowB = cur.branchBCurrentA > 0.01;
        if (flowB) animState.phaseB = (animState.phaseB + dt * Math.min(0.65, 0.14 + cur.branchBCurrentA * 0.25) * dirSign + 10) % 1;
        for (let i = 0; i < BEAD_COUNT; i++) {
          beadsB[i].visible = flowB;
          if (flowB) {
            const u = (i / BEAD_COUNT + animState.phaseB) % 1;
            beadsB[i].position.copy(parallelLoopB.getPointAt(u));
          }
        }
      } else {
        // Single loop (Act 1, 2, 3, or Act 4 Series)
        const activeCurve = isSerPar ? seriesLoopCurve : singleLoopCurve;
        const flowing = isConductingNow && showWires;
        if (flowing) {
          animState.phaseA = (animState.phaseA + dt * Math.min(0.7, 0.14 + cur.currentA * 0.28) * dirSign + 10) % 1;
        }
        for (let i = 0; i < BEAD_COUNT; i++) {
          beadsA[i].visible = flowing;
          beadsB[i].visible = false;
          if (flowing) {
            const u = (i / BEAD_COUNT + animState.phaseA) % 1;
            beadsA[i].position.copy(activeCurve.getPointAt(u));
          }
        }
      }

      renderer.render(scene, camera);
    };

    animate();

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth || 800;
      const h = container.clientHeight || 520;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener("resize", handleResize);
    const ro = new ResizeObserver(handleResize);
    ro.observe(container);

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener("resize", handleResize);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
      domEl.removeEventListener("pointerdown", onPointerDown);
      ro.disconnect();
      woodTex.dispose();
      esdTex.dispose();
      glowTex.dispose();
      batLabel.tex.dispose();
      meterTex.dispose();
      renderer.dispose();
      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return <div ref={containerRef} className="w-full h-full relative" />;
};
