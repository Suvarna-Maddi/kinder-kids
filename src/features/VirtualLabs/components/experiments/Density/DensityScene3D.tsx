// DensityScene3D.tsx
// Studio-Grade Interactive 3D WebGL Chemistry & Physics Lab Engine for Experiment 04:
// "Density Discovery – The Mystery of Floating and Sinking"
// Features:
// - 6 distinct procedural 3D test objects (pine wood block, stamped brass weight, striped hollow ball,
//   refractive swirl glass marble, dimpled rubber block, faceted granite river pebble)
// - Act 1 & 4: Framed graduated aquarium tank, overhead release claw, true Archimedes water rise,
//   splash droplets, ripples, rising bubbles, damped buoyancy physics & live 3D Force Arrows (Fg vs Fb)
// - Act 2: Precision digital balance with live-updating backlit LCD display & arched rim-clearing
//   immersion trajectory into graduated cylinder with meniscus rise
// - Act 3: 3 bench reagent beakers with horizontal gravity-clipped liquids, live spout-locked
//   parabolic pouring streams, immiscible density tower layers & floating density badges
// - Act 5: Live Mass/Volume/Liquid sandbox with density-reactive material & live force arrows
// - Full 360° pointer drag-to-orbit camera with smooth per-activity framing

import React, { useEffect, useRef } from "react";
import * as THREE from "three";
import { DensityActivityId, DENSITY_OBJECTS, DENSITY_LIQUIDS } from "./DensityDefinitions";

export interface DensityScene3DProps {
  activity: DensityActivityId;
  selectedObjectId: string;
  isObjectInLiquid: boolean;
  // Activity 2: Density Tester
  isWeighing: boolean;
  isDisplacing: boolean;
  // Activity 3: Liquid Layers
  pouredLiquids: string[];
  activeLiquidPouring: string | null;
  pourProgress: number;
  // Activity 4: Challenge
  activeChallengeIndex: number;
  challengeObjectState: "tray" | "dropped";
  // Activity 5: Explorer Sandbox
  explorerMassG: number;
  explorerVolumeCm3: number;
  explorerLiquidId: string;
  // Visual toggle
  showForceArrows?: boolean;
}

// ---------- Procedural Textures ----------

function createWoodTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#c88746";
  ctx.fillRect(0, 0, 256, 256);

  for (let y = 0; y < 256; y += 3) {
    const wave = Math.sin(y * 0.08) * 14;
    ctx.strokeStyle = y % 9 === 0 ? "rgba(105, 58, 18, 0.42)" : "rgba(154, 92, 34, 0.25)";
    ctx.lineWidth = y % 9 === 0 ? 2.2 : 1.2;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.bezierCurveTo(85, y + wave, 170, y - wave, 256, y);
    ctx.stroke();
  }
  // Subtle wood knot
  ctx.strokeStyle = "rgba(92, 46, 12, 0.55)";
  ctx.lineWidth = 2;
  for (let r = 6; r <= 24; r += 6) {
    ctx.beginPath();
    ctx.ellipse(175, 92, r * 1.35, r * 0.65, 0.2, 0, Math.PI * 2);
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createBrassCoinTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext("2d")!;
  const grad = ctx.createRadialGradient(115, 110, 12, 128, 128, 128);
  grad.addColorStop(0, "#fef08a");
  grad.addColorStop(0.55, "#eab308");
  grad.addColorStop(1, "#a16207");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);

  ctx.strokeStyle = "#713f12";
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.arc(128, 128, 108, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = "rgba(254, 249, 195, 0.7)";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(128, 128, 92, 0, Math.PI * 2);
  ctx.stroke();

  ctx.fillStyle = "#713f12";
  ctx.font = "900 42px system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("157g", 128, 116);
  ctx.font = "800 20px system-ui, sans-serif";
  ctx.fillText("BRASS", 128, 156);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createPlasticBallTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 128;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#ef4444";
  ctx.fillRect(0, 0, 256, 128);
  // Crisp white equatorial stripe & accent rings
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 52, 256, 24);
  ctx.fillStyle = "#fbbf24";
  ctx.fillRect(0, 48, 256, 4);
  ctx.fillRect(0, 76, 256, 4);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createRubberTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#10b981";
  ctx.fillRect(0, 0, 256, 256);

  // Subtle molded grip dimples
  for (let y = 16; y < 256; y += 24) {
    for (let x = 16; x < 256; x += 24) {
      ctx.fillStyle = "rgba(6, 95, 70, 0.25)";
      ctx.beginPath();
      ctx.arc(x, y, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "rgba(167, 243, 208, 0.22)";
      ctx.beginPath();
      ctx.arc(x - 1.5, y - 1.5, 2.2, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.strokeStyle = "rgba(6, 78, 59, 0.45)";
  ctx.lineWidth = 10;
  ctx.strokeRect(5, 5, 246, 246);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createGraniteTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#64748b";
  ctx.fillRect(0, 0, 256, 256);

  const speckles = ["#334155", "#475569", "#94a3b8", "#cbd5e1", "#1e293b"];
  for (let i = 0; i < 1600; i++) {
    ctx.fillStyle = speckles[i % speckles.length];
    const x = (Math.sin(i * 12.9898) * 43758.5453) % 1;
    const y = (Math.sin(i * 78.233) * 24634.6345) % 1;
    const rx = Math.abs(x) * 256;
    const ry = Math.abs(y) * 256;
    const r = 1.2 + (i % 4) * 0.9;
    ctx.beginPath();
    ctx.arc(rx, ry, r, 0, Math.PI * 2);
    ctx.fill();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createGraduationTexture(
  maxMl: number,
  stepMl: number,
  width = 256,
  height = 512,
  labelColor = "#0f172a"
): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d")!;
  ctx.clearRect(0, 0, width, height);

  const topPad = 36;
  const botPad = 24;
  const usable = height - topPad - botPad;
  const minorSteps = maxMl / (stepMl / 2);

  for (let i = 1; i <= minorSteps; i++) {
    const ml = i * (stepMl / 2);
    const frac = ml / maxMl;
    const y = height - botPad - frac * usable;
    const isMajor = i % 2 === 0;

    ctx.strokeStyle = isMajor ? labelColor : "rgba(15, 23, 42, 0.45)";
    ctx.lineWidth = isMajor ? 3 : 1.8;
    ctx.beginPath();
    ctx.moveTo(width * 0.34, y);
    ctx.lineTo(isMajor ? width * 0.64 : width * 0.52, y);
    ctx.stroke();

    if (isMajor) {
      ctx.fillStyle = labelColor;
      ctx.font = "800 20px system-ui, sans-serif";
      ctx.textAlign = "left";
      ctx.textBaseline = "middle";
      ctx.fillText(`${ml} mL`, width * 0.67, y);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createBottleLabelTexture(title: string, densityText: string, accentHex: string): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 128;
  const ctx = canvas.getContext("2d")!;

  ctx.fillStyle = "rgba(255, 255, 255, 0.94)";
  ctx.beginPath();
  ctx.roundRect(10, 14, 236, 100, 14);
  ctx.fill();

  ctx.fillStyle = accentHex;
  ctx.fillRect(10, 14, 236, 22);

  ctx.strokeStyle = accentHex;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.roundRect(10, 14, 236, 100, 14);
  ctx.stroke();

  ctx.fillStyle = "#0f172a";
  ctx.font = "900 30px system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText(title, 128, 70);

  ctx.fillStyle = "#334155";
  ctx.font = "800 22px monospace";
  ctx.fillText(densityText, 128, 100);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createBadgeSprite(text: string, subText: string, bgHex: string, textHex = "#ffffff"): THREE.Sprite {
  const canvas = document.createElement("canvas");
  canvas.width = 360;
  canvas.height = 96;
  const ctx = canvas.getContext("2d")!;

  ctx.fillStyle = bgHex;
  ctx.beginPath();
  ctx.roundRect(8, 8, 344, 80, 22);
  ctx.fill();

  ctx.strokeStyle = "rgba(255,255,255,0.65)";
  ctx.lineWidth = 4;
  ctx.stroke();

  ctx.fillStyle = textHex;
  ctx.font = "900 28px system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText(text, 180, 42);

  ctx.font = "700 21px monospace";
  ctx.globalAlpha = 0.92;
  ctx.fillText(subText, 180, 72);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false });
  const sprite = new THREE.Sprite(mat);
  sprite.scale.set(1.85, 0.49, 1);
  return sprite;
}

function createForceLabelSprite(text: string, bgHex: string): THREE.Sprite {
  const canvas = document.createElement("canvas");
  canvas.width = 240;
  canvas.height = 68;
  const ctx = canvas.getContext("2d")!;

  ctx.fillStyle = bgHex;
  ctx.beginPath();
  ctx.roundRect(6, 6, 228, 56, 16);
  ctx.fill();
  ctx.strokeStyle = "#ffffff";
  ctx.lineWidth = 3;
  ctx.stroke();

  ctx.fillStyle = "#ffffff";
  ctx.font = "900 26px system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(text, 120, 35);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false });
  const sprite = new THREE.Sprite(mat);
  sprite.scale.set(1.18, 0.34, 1);
  return sprite;
}

// Returns half-height (distance from object center to bottom) for accurate floor/pan/water placement
function getObjectHalfHeight(objId: string): number {
  switch (objId) {
    case "wood_block":
      return 0.42;
    case "metal_coin":
      return 0.13;
    case "plastic_ball":
      return 0.46;
    case "glass_marble":
      return 0.36;
    case "rubber_duck":
      return 0.36;
    case "river_stone":
      return 0.34;
    default:
      return 0.4;
  }
}

// Builds a group containing all 6 distinct realistic 3D models; toggle child visibility by ID
interface ObjectModelBundle {
  root: THREE.Group;
  models: Record<string, THREE.Object3D>;
}

function buildTestObjectBundle(textures: {
  wood: THREE.CanvasTexture;
  brass: THREE.CanvasTexture;
  plastic: THREE.CanvasTexture;
  rubber: THREE.CanvasTexture;
  granite: THREE.CanvasTexture;
}): ObjectModelBundle {
  const root = new THREE.Group();
  const models: Record<string, THREE.Object3D> = {};

  // 1. Pine Wood Block
  const woodGroup = new THREE.Group();
  const woodBlock = new THREE.Mesh(
    new THREE.BoxGeometry(0.84, 0.84, 0.84),
    new THREE.MeshStandardMaterial({
      map: textures.wood,
      roughness: 0.72,
      metalness: 0.04,
    })
  );
  woodBlock.castShadow = true;
  woodBlock.receiveShadow = true;
  woodGroup.add(woodBlock);
  // Subtle chamfer edge trim lines
  const woodEdge = new THREE.LineSegments(
    new THREE.EdgesGeometry(new THREE.BoxGeometry(0.845, 0.845, 0.845)),
    new THREE.LineBasicMaterial({ color: 0x78350f, transparent: true, opacity: 0.35 })
  );
  woodGroup.add(woodEdge);
  root.add(woodGroup);
  models["wood_block"] = woodGroup;

  // 2. Solid Brass Metal Weight / Coin
  const brassGroup = new THREE.Group();
  const brassSideMat = new THREE.MeshStandardMaterial({
    color: 0xd99b06,
    metalness: 0.92,
    roughness: 0.22,
  });
  const brassFaceMat = new THREE.MeshStandardMaterial({
    map: textures.brass,
    metalness: 0.86,
    roughness: 0.2,
  });
  const coinBody = new THREE.Mesh(
    new THREE.CylinderGeometry(0.45, 0.45, 0.24, 40),
    [brassSideMat, brassFaceMat, brassFaceMat]
  );
  coinBody.castShadow = true;
  coinBody.receiveShadow = true;
  brassGroup.add(coinBody);

  const rimTop = new THREE.Mesh(
    new THREE.TorusGeometry(0.44, 0.025, 10, 36),
    new THREE.MeshStandardMaterial({ color: 0xfef08a, metalness: 0.95, roughness: 0.14 })
  );
  rimTop.rotation.x = Math.PI / 2;
  rimTop.position.y = 0.115;
  brassGroup.add(rimTop);

  const rimBot = rimTop.clone();
  rimBot.position.y = -0.115;
  brassGroup.add(rimBot);
  root.add(brassGroup);
  models["metal_coin"] = brassGroup;

  // 3. Hollow Plastic Ball
  const ballGroup = new THREE.Group();
  const plasticBall = new THREE.Mesh(
    new THREE.SphereGeometry(0.46, 36, 36),
    new THREE.MeshPhysicalMaterial({
      map: textures.plastic,
      roughness: 0.16,
      metalness: 0.02,
      clearcoat: 0.95,
      clearcoatRoughness: 0.1,
    })
  );
  plasticBall.castShadow = true;
  plasticBall.receiveShadow = true;
  ballGroup.add(plasticBall);
  root.add(ballGroup);
  models["plastic_ball"] = ballGroup;

  // 4. Refractive Glass Marble with Twisted Ribbon Core
  const marbleGroup = new THREE.Group();
  const outerGlass = new THREE.Mesh(
    new THREE.SphereGeometry(0.36, 36, 36),
    new THREE.MeshPhysicalMaterial({
      color: 0xcffafe,
      transmission: 0.92,
      opacity: 1,
      transparent: true,
      roughness: 0.03,
      ior: 1.54,
      thickness: 0.72,
      clearcoat: 1.0,
    })
  );
  outerGlass.castShadow = true;
  marbleGroup.add(outerGlass);

  // Inner swirl cat's-eye ribbon
  const swirlCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.18, -0.14, -0.05),
    new THREE.Vector3(-0.04, 0.06, 0.12),
    new THREE.Vector3(0.08, -0.04, -0.1),
    new THREE.Vector3(0.18, 0.15, 0.05),
  ]);
  const swirlCore = new THREE.Mesh(
    new THREE.TubeGeometry(swirlCurve, 24, 0.06, 10, false),
    new THREE.MeshStandardMaterial({
      color: 0x0284c7,
      emissive: 0x0369a1,
      emissiveIntensity: 0.35,
      roughness: 0.15,
    })
  );
  marbleGroup.add(swirlCore);
  const swirlAccent = new THREE.Mesh(
    new THREE.TubeGeometry(swirlCurve, 24, 0.025, 8, false),
    new THREE.MeshStandardMaterial({ color: 0xfef08a, roughness: 0.2 })
  );
  swirlAccent.rotation.y = Math.PI * 0.55;
  marbleGroup.add(swirlAccent);
  root.add(marbleGroup);
  models["glass_marble"] = marbleGroup;

  // 5. Vulcanized Emerald Rubber Block
  const rubberGroup = new THREE.Group();
  const rubberMesh = new THREE.Mesh(
    new THREE.BoxGeometry(0.72, 0.72, 0.72),
    new THREE.MeshPhysicalMaterial({
      map: textures.rubber,
      roughness: 0.62,
      metalness: 0.02,
      clearcoat: 0.25,
      clearcoatRoughness: 0.45,
    })
  );
  rubberMesh.castShadow = true;
  rubberMesh.receiveShadow = true;
  rubberGroup.add(rubberMesh);
  root.add(rubberGroup);
  models["rubber_duck"] = rubberGroup;

  // 6. Natural Granite River Pebble
  const stoneGroup = new THREE.Group();
  const stoneGeo = new THREE.DodecahedronGeometry(0.42, 2);
  // Subtle organic displacement so it looks like a real river-worn stone
  const posAttr = stoneGeo.attributes.position;
  for (let i = 0; i < posAttr.count; i++) {
    const vx = posAttr.getX(i);
    const vy = posAttr.getY(i);
    const vz = posAttr.getZ(i);
    const bump = 1 + 0.07 * Math.sin(vx * 7 + vy * 5) * Math.cos(vz * 6);
    posAttr.setXYZ(i, vx * 1.1 * bump, vy * 0.8 * bump, vz * 0.94 * bump);
  }
  stoneGeo.computeVertexNormals();
  const stoneMesh = new THREE.Mesh(
    stoneGeo,
    new THREE.MeshStandardMaterial({
      map: textures.granite,
      roughness: 0.86,
      metalness: 0.05,
    })
  );
  stoneMesh.castShadow = true;
  stoneMesh.receiveShadow = true;
  stoneGroup.add(stoneMesh);
  root.add(stoneGroup);
  models["river_stone"] = stoneGroup;

  return { root, models };
}

// Builds a sleek 3D Force Vector Arrow (shaft + cone head + label sprite)
interface ForceArrowRig {
  group: THREE.Group;
  shaft: THREE.Mesh;
  head: THREE.Mesh;
  label: THREE.Sprite;
  direction: 1 | -1; // +1 up (buoyancy), -1 down (gravity)
}

function buildForceArrow(colorHex: number, labelText: string, labelBg: string, direction: 1 | -1): ForceArrowRig {
  const group = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({
    color: colorHex,
    emissive: colorHex,
    emissiveIntensity: 0.25,
    roughness: 0.28,
    metalness: 0.15,
  });

  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.038, 1.0, 14), mat);
  const head = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.26, 16), mat);
  if (direction === -1) {
    head.rotation.z = Math.PI;
  }
  const label = createForceLabelSprite(labelText, labelBg);

  group.add(shaft, head, label);
  return { group, shaft, head, label, direction };
}

function updateForceArrowLength(rig: ForceArrowRig, length: number, originOffsetY: number) {
  const clamped = Math.max(0.25, Math.min(1.65, length));
  rig.shaft.scale.y = clamped;
  rig.shaft.position.y = rig.direction * (originOffsetY + clamped * 0.5);
  rig.head.position.y = rig.direction * (originOffsetY + clamped + 0.12);
  rig.label.position.set(rig.direction === 1 ? 0.68 : -0.68, rig.direction * (originOffsetY + clamped + 0.08), 0.15);
}

// Helper for gravity-clipped reagent beaker in Activity 3
interface PourBottleRig {
  group: THREE.Group;
  liquidMesh: THREE.Mesh;
  clipPlane: THREE.Plane;
  spoutAnchor: THREE.Object3D;
  homePos: THREE.Vector3;
  color: number;
  fillFraction: number;
}

function buildReagentBeaker(
  title: string,
  densityText: string,
  accentHex: string,
  liquidColor: number,
  opacity: number,
  homePos: THREE.Vector3
): PourBottleRig {
  const group = new THREE.Group();
  group.position.copy(homePos);

  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0xf8fafc,
    transmission: 0.9,
    transparent: true,
    opacity: 0.36,
    roughness: 0.05,
    ior: 1.48,
    side: THREE.DoubleSide,
    depthWrite: false,
  });

  // Outer borosilicate beaker shell
  const shell = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.44, 1.18, 28, 1, true), glassMat);
  shell.position.y = 0.6;
  group.add(shell);

  const base = new THREE.Mesh(
    new THREE.CylinderGeometry(0.46, 0.46, 0.06, 28),
    new THREE.MeshPhysicalMaterial({ color: 0xe2e8f0, transparent: true, opacity: 0.55, roughness: 0.1 })
  );
  base.position.y = 0.03;
  base.castShadow = true;
  group.add(base);

  // Top rim + pouring spout lip on the LEFT (-X) side so tilting +Z pours cleanly left into cylinder
  const rim = new THREE.Mesh(
    new THREE.TorusGeometry(0.46, 0.022, 10, 28),
    new THREE.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: 0.72, roughness: 0.1 })
  );
  rim.rotation.x = Math.PI / 2;
  rim.position.y = 1.19;
  group.add(rim);

  const spoutLip = new THREE.Mesh(
    new THREE.ConeGeometry(0.08, 0.16, 12, 1, true),
    glassMat
  );
  spoutLip.rotation.z = Math.PI * 0.5;
  spoutLip.position.set(-0.48, 1.17, 0);
  group.add(spoutLip);

  // Spout world anchor for live parabolic stream lock
  const spoutAnchor = new THREE.Object3D();
  spoutAnchor.position.set(-0.52, 1.17, 0);
  group.add(spoutAnchor);

  // Gravity-clipped internal liquid (horizontal world clipping plane!)
  const clipPlane = new THREE.Plane(new THREE.Vector3(0, -1, 0), 10);
  const liquidMat = new THREE.MeshPhysicalMaterial({
    color: liquidColor,
    transparent: true,
    opacity,
    roughness: 0.08,
    metalness: 0.02,
    clippingPlanes: [clipPlane],
    clipShadows: true,
    side: THREE.DoubleSide,
  });
  const liquidMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.425, 0.41, 1.08, 28), liquidMat);
  liquidMesh.position.y = 0.59;
  group.add(liquidMesh);

  // Curved laboratory label on front face
  const labelTex = createBottleLabelTexture(title, densityText, accentHex);
  const labelGeo = new THREE.CylinderGeometry(0.468, 0.456, 0.52, 24, 1, true, -Math.PI * 0.38, Math.PI * 0.76);
  const labelMesh = new THREE.Mesh(
    labelGeo,
    new THREE.MeshStandardMaterial({ map: labelTex, transparent: true, roughness: 0.35 })
  );
  labelMesh.position.y = 0.56;
  group.add(labelMesh);

  return {
    group,
    liquidMesh,
    clipPlane,
    spoutAnchor,
    homePos: homePos.clone(),
    color: liquidColor,
    fillFraction: 0.82,
  };
}

export const DensityScene3D: React.FC<DensityScene3DProps> = (props) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const propsRef = useRef(props);
  propsRef.current = props;

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    // 1. Renderer Setup (Shadows + Local Clipping for Realistic Gravity-Leveled Pouring)
    const width = container.clientWidth || 800;
    const height = container.clientHeight || 520;

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    renderer.localClippingEnabled = true;
    container.appendChild(renderer.domElement);

    // 2. Scene & Studio Laboratory Atmosphere
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0xeef4fa);
    scene.fog = new THREE.Fog(0xeef4fa, 18, 34);

    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 80);
    camera.position.set(0, 3.6, 8.8);

    // Interactive pointer drag-to-orbit state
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
      orbit.targetYaw = Math.max(-0.95, Math.min(0.95, orbit.targetYaw - dx * 0.0065));
      orbit.targetPitch = Math.max(-0.28, Math.min(0.42, orbit.targetPitch + dy * 0.0045));
    };
    const onPointerUp = () => {
      orbit.isDragging = false;
      domEl.style.cursor = "grab";
    };

    domEl.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("pointerup", onPointerUp);

    // 3. Studio Laboratory Lighting
    const hemiLight = new THREE.HemisphereLight(0xffffff, 0xcbd5e1, 0.95);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfffbeb, 1.45);
    keyLight.position.set(6, 11, 7.5);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(2048, 2048);
    keyLight.shadow.camera.near = 2;
    keyLight.shadow.camera.far = 26;
    keyLight.shadow.camera.left = -7;
    keyLight.shadow.camera.right = 7;
    keyLight.shadow.camera.top = 7;
    keyLight.shadow.camera.bottom = -4;
    keyLight.shadow.bias = -0.0005;
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0xbae6fd, 0.72);
    fillLight.position.set(-7, 6, 4);
    scene.add(fillLight);

    const rimLight = new THREE.PointLight(0x38bdf8, 0.85, 18);
    rimLight.position.set(0, 5.5, -5.5);
    scene.add(rimLight);

    // 4. Realistic Laboratory Bench & Backsplash
    const benchGroup = new THREE.Group();
    const benchTop = new THREE.Mesh(
      new THREE.BoxGeometry(20, 0.45, 9),
      new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.42, metalness: 0.06 })
    );
    benchTop.position.set(0, -0.225, 0);
    benchTop.receiveShadow = true;
    benchGroup.add(benchTop);

    // Subtle front brushed-aluminum bench trim
    const benchTrim = new THREE.Mesh(
      new THREE.BoxGeometry(20, 0.12, 0.08),
      new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.3, metalness: 0.6 })
    );
    benchTrim.position.set(0, -0.04, 4.5);
    benchGroup.add(benchTrim);

    // Non-slip dark silicone lab mat under stations
    const labMat = new THREE.Mesh(
      new THREE.BoxGeometry(8.8, 0.03, 4.2),
      new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.88, metalness: 0.05 })
    );
    labMat.position.set(0, 0.015, 0);
    labMat.receiveShadow = true;
    benchGroup.add(labMat);

    // Clean lab backsplash wall
    const backWall = new THREE.Mesh(
      new THREE.PlaneGeometry(24, 12),
      new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.9 })
    );
    backWall.position.set(0, 5.2, -4.5);
    backWall.receiveShadow = true;
    benchGroup.add(backWall);

    scene.add(benchGroup);

    // Shared procedural textures
    const sharedTextures = {
      wood: createWoodTexture(),
      brass: createBrassCoinTexture(),
      plastic: createPlasticBallTexture(),
      rubber: createRubberTexture(),
      granite: createGraniteTexture(),
    };

    // =========================================================================
    // STATION A: ACTIVITY 1 (Float/Sink), ACTIVITY 4 (Challenge), ACTIVITY 5 (Explorer)
    // =========================================================================
    const tankStation = new THREE.Group();
    scene.add(tankStation);

    const TANK_W = 4.0;
    const TANK_H = 2.9;
    const TANK_D = 2.4;
    const TANK_FLOOR_Y = 0.16;
    const BASE_WATER_H = 1.98;

    // Tank rubber base pad
    const tankBase = new THREE.Mesh(
      new THREE.BoxGeometry(TANK_W + 0.24, 0.14, TANK_D + 0.24),
      new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.55, metalness: 0.25 })
    );
    tankBase.position.y = 0.08;
    tankBase.castShadow = true;
    tankBase.receiveShadow = true;
    tankStation.add(tankBase);

    // Brushed aluminum vertical corner posts & top frame
    const frameMat = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.32, metalness: 0.72 });
    const postCorners = [
      [-TANK_W / 2, -TANK_D / 2],
      [TANK_W / 2, -TANK_D / 2],
      [-TANK_W / 2, TANK_D / 2],
      [TANK_W / 2, TANK_D / 2],
    ];
    postCorners.forEach(([px, pz]) => {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.08, TANK_H + 0.06, 0.08), frameMat);
      post.position.set(px, TANK_FLOOR_Y + TANK_H / 2, pz);
      post.castShadow = true;
      tankStation.add(post);
    });
    // Top rim rails
    const railFBGeo = new THREE.BoxGeometry(TANK_W + 0.08, 0.07, 0.08);
    const railLRGeo = new THREE.BoxGeometry(0.08, 0.07, TANK_D + 0.08);
    const topY = TANK_FLOOR_Y + TANK_H;
    const railFront = new THREE.Mesh(railFBGeo, frameMat);
    railFront.position.set(0, topY, TANK_D / 2);
    const railBack = new THREE.Mesh(railFBGeo, frameMat);
    railBack.position.set(0, topY, -TANK_D / 2);
    const railLeft = new THREE.Mesh(railLRGeo, frameMat);
    railLeft.position.set(-TANK_W / 2, topY, 0);
    const railRight = new THREE.Mesh(railLRGeo, frameMat);
    railRight.position.set(TANK_W / 2, topY, 0);
    tankStation.add(railFront, railBack, railLeft, railRight);

    // Transparent acrylic/glass panes
    const tankGlassMat = new THREE.MeshPhysicalMaterial({
      color: 0xf8fafc,
      transparent: true,
      opacity: 0.16,
      roughness: 0.05,
      metalness: 0.05,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    const backPane = new THREE.Mesh(new THREE.PlaneGeometry(TANK_W, TANK_H), tankGlassMat);
    backPane.position.set(0, TANK_FLOOR_Y + TANK_H / 2, -TANK_D / 2);
    const frontPane = new THREE.Mesh(new THREE.PlaneGeometry(TANK_W, TANK_H), tankGlassMat);
    frontPane.position.set(0, TANK_FLOOR_Y + TANK_H / 2, TANK_D / 2);
    const leftPane = new THREE.Mesh(new THREE.PlaneGeometry(TANK_D, TANK_H), tankGlassMat);
    leftPane.rotation.y = Math.PI / 2;
    leftPane.position.set(-TANK_W / 2, TANK_FLOOR_Y + TANK_H / 2, 0);
    const rightPane = new THREE.Mesh(new THREE.PlaneGeometry(TANK_D, TANK_H), tankGlassMat);
    rightPane.rotation.y = Math.PI / 2;
    rightPane.position.set(TANK_W / 2, TANK_FLOOR_Y + TANK_H / 2, 0);
    tankStation.add(backPane, frontPane, leftPane, rightPane);

    // Tank front graduation scale decal (right side of front glass)
    const tankGradTex = createGraduationTexture(500, 100, 220, 440, "#0f172a");
    const tankGradPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(0.92, TANK_H - 0.16),
      new THREE.MeshBasicMaterial({ map: tankGradTex, transparent: true, depthWrite: false })
    );
    tankGradPlane.position.set(TANK_W / 2 - 0.56, TANK_FLOOR_Y + TANK_H / 2, TANK_D / 2 + 0.012);
    tankStation.add(tankGradPlane);

    // Tank Liquid Volume (Anchored at bottom via scaling parent so water level rises cleanly!)
    const tankLiquidPivot = new THREE.Group();
    tankLiquidPivot.position.y = TANK_FLOOR_Y + 0.01;
    tankStation.add(tankLiquidPivot);

    const tankLiquidMat = new THREE.MeshPhysicalMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.42,
      roughness: 0.06,
      metalness: 0.02,
      ior: 1.33,
      depthWrite: false,
    });
    const tankLiquidBody = new THREE.Mesh(
      new THREE.BoxGeometry(TANK_W - 0.09, 1.0, TANK_D - 0.09),
      tankLiquidMat
    );
    tankLiquidBody.position.y = 0.5;
    tankLiquidPivot.add(tankLiquidBody);
    tankLiquidPivot.scale.y = BASE_WATER_H;

    // Shimmering animated water surface cap + meniscus rim
    const tankSurfaceMat = new THREE.MeshPhysicalMaterial({
      color: 0x7dd3fc,
      transparent: true,
      opacity: 0.62,
      roughness: 0.08,
      metalness: 0.12,
      side: THREE.DoubleSide,
    });
    const tankSurfaceGeo = new THREE.PlaneGeometry(TANK_W - 0.09, TANK_D - 0.09, 24, 16);
    const tankSurfaceMesh = new THREE.Mesh(tankSurfaceGeo, tankSurfaceMat);
    tankSurfaceMesh.rotation.x = -Math.PI / 2;
    tankSurfaceMesh.position.y = TANK_FLOOR_Y + BASE_WATER_H;
    tankStation.add(tankSurfaceMesh);

    // Expanding surface ripple rings (2 rings)
    const rippleRings: THREE.Mesh[] = [];
    for (let i = 0; i < 2; i++) {
      const ring = new THREE.Mesh(
        new THREE.RingGeometry(0.18, 0.27, 36),
        new THREE.MeshBasicMaterial({
          color: 0xffffff,
          transparent: true,
          opacity: 0,
          side: THREE.DoubleSide,
          depthWrite: false,
        })
      );
      ring.rotation.x = -Math.PI / 2;
      ring.position.y = TANK_FLOOR_Y + BASE_WATER_H + 0.015;
      tankStation.add(ring);
      rippleRings.push(ring);
    }

    // Overhead Laboratory Release Stand & Mechanical Dropper Claw (for Act 1 & Act 4)
    const dropperRig = new THREE.Group();
    const standMat = new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.32, metalness: 0.78 });
    const standBase = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.5, 0.12, 24), frameMat);
    standBase.position.set(-2.65, 0.07, 0);
    standBase.castShadow = true;
    dropperRig.add(standBase);

    const standPole = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.075, 4.15, 16), standMat);
    standPole.position.set(-2.65, 2.15, 0);
    standPole.castShadow = true;
    dropperRig.add(standPole);

    const armClamp = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.24, 0.24), frameMat);
    armClamp.position.set(-2.65, 4.08, 0);
    dropperRig.add(armClamp);

    const cantileverArm = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.048, 2.75, 16), standMat);
    cantileverArm.rotation.z = Math.PI / 2;
    cantileverArm.position.set(-1.32, 4.08, 0);
    cantileverArm.castShadow = true;
    dropperRig.add(cantileverArm);

    const clawHead = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.12, 0.22, 16), frameMat);
    clawHead.position.set(0, 3.98, 0);
    dropperRig.add(clawHead);

    // Articulated pincer jaws (open when dropped, grip when holding)
    const jawLeftPivot = new THREE.Group();
    jawLeftPivot.position.set(-0.08, 3.9, 0);
    const jawL = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.55, 0.14), standMat);
    jawL.position.set(-0.18, -0.25, 0);
    jawL.rotation.z = -0.35;
    jawLeftPivot.add(jawL);
    dropperRig.add(jawLeftPivot);

    const jawRightPivot = new THREE.Group();
    jawRightPivot.position.set(0.08, 3.9, 0);
    const jawR = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.55, 0.14), standMat);
    jawR.position.set(0.18, -0.25, 0);
    jawR.rotation.z = 0.35;
    jawRightPivot.add(jawR);
    dropperRig.add(jawRightPivot);

    tankStation.add(dropperRig);

    // 6-Object Bundle for Act 1 & Act 4
    const tankObjectBundle = buildTestObjectBundle(sharedTextures);
    tankObjectBundle.root.position.set(0, 3.55, 0);
    tankStation.add(tankObjectBundle.root);

    // Dynamic Explorer Cube for Act 5
    const explorerCubeMat = new THREE.MeshStandardMaterial({
      color: 0xd97706,
      roughness: 0.52,
      metalness: 0.18,
    });
    const explorerCube = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.84, 0.84), explorerCubeMat);
    explorerCube.castShadow = true;
    explorerCube.receiveShadow = true;
    explorerCube.visible = false;
    tankStation.add(explorerCube);

    // 3D Force Vector Arrows (Gravity F_g down, Buoyancy F_b up)
    const gravityArrow = buildForceArrow(0xf97316, "Gravity (Fg)", "rgba(234, 88, 12, 0.92)", -1);
    const buoyancyArrow = buildForceArrow(0x10b981, "Buoyancy (Fb)", "rgba(5, 150, 105, 0.92)", 1);
    tankStation.add(gravityArrow.group, buoyancyArrow.group);

    // Splash Droplets & Underwater Bubbles Pool (Tank)
    const SPLASH_COUNT = 20;
    const splashMeshes: THREE.Mesh[] = [];
    const splashVel: THREE.Vector3[] = [];
    const splashLife: number[] = [];
    const dropletMat = new THREE.MeshPhysicalMaterial({
      color: 0xbae6fd,
      transparent: true,
      opacity: 0.85,
      roughness: 0.05,
    });
    const dropletGeo = new THREE.SphereGeometry(0.048, 8, 8);
    for (let i = 0; i < SPLASH_COUNT; i++) {
      const m = new THREE.Mesh(dropletGeo, dropletMat);
      m.visible = false;
      tankStation.add(m);
      splashMeshes.push(m);
      splashVel.push(new THREE.Vector3());
      splashLife.push(0);
    }

    const BUBBLE_COUNT = 22;
    const tankBubbles: THREE.Mesh[] = [];
    const bubbleSpeeds: number[] = [];
    const bubbleMat = new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.65,
      roughness: 0.05,
    });
    for (let i = 0; i < BUBBLE_COUNT; i++) {
      const b = new THREE.Mesh(new THREE.SphereGeometry(0.025 + (i % 4) * 0.01, 8, 8), bubbleMat);
      b.visible = false;
      tankStation.add(b);
      tankBubbles.push(b);
      bubbleSpeeds.push(0.55 + (i % 5) * 0.22);
    }

    // =========================================================================
    // STATION B: ACTIVITY 2 (Precision Digital Scale + Graduated Cylinder)
    // =========================================================================
    const testerStation = new THREE.Group();
    testerStation.visible = false;
    scene.add(testerStation);

    // Left: Precision Digital Balance (-1.65, 0, 0)
    const scaleGroup = new THREE.Group();
    scaleGroup.position.set(-1.65, 0, 0);
    testerStation.add(scaleGroup);

    const scaleChassis = new THREE.Mesh(
      new THREE.BoxGeometry(2.15, 0.44, 1.85),
      new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.28, metalness: 0.1 })
    );
    scaleChassis.position.y = 0.24;
    scaleChassis.castShadow = true;
    scaleChassis.receiveShadow = true;
    scaleGroup.add(scaleChassis);

    const scaleTrim = new THREE.Mesh(
      new THREE.BoxGeometry(2.2, 0.08, 1.9),
      new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.4, metalness: 0.5 })
    );
    scaleTrim.position.y = 0.05;
    scaleGroup.add(scaleTrim);

    // Weighing pan (compresses slightly when loaded)
    const scalePanPivot = new THREE.Group();
    scalePanPivot.position.y = 0.48;
    const panStem = new THREE.Mesh(
      new THREE.CylinderGeometry(0.18, 0.22, 0.14, 18),
      new THREE.MeshStandardMaterial({ color: 0x64748b, metalness: 0.75, roughness: 0.28 })
    );
    panStem.position.y = 0.02;
    const panPlate = new THREE.Mesh(
      new THREE.CylinderGeometry(0.76, 0.72, 0.07, 36),
      new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.88, roughness: 0.18 })
    );
    panPlate.position.y = 0.09;
    panPlate.castShadow = true;
    panPlate.receiveShadow = true;
    scalePanPivot.add(panStem, panPlate);
    scaleGroup.add(scalePanPivot);

    // Dynamic Backlit LCD Screen CanvasTexture
    const lcdCanvas = document.createElement("canvas");
    lcdCanvas.width = 320;
    lcdCanvas.height = 110;
    const lcdCtx = lcdCanvas.getContext("2d")!;
    const lcdTex = new THREE.CanvasTexture(lcdCanvas);
    lcdTex.colorSpace = THREE.SRGBColorSpace;

    let lastLcdKey = "";
    const renderScaleLcd = (grams: number | null, status: string) => {
      const key = `${grams ?? "none"}_${status}`;
      if (key === lastLcdKey) return;
      lastLcdKey = key;

      // Dark bezel
      lcdCtx.fillStyle = "#0f172a";
      lcdCtx.fillRect(0, 0, 320, 110);

      // Backlit LCD window
      lcdCtx.fillStyle = grams !== null ? "#064e3b" : "#1e293b";
      lcdCtx.beginPath();
      lcdCtx.roundRect(10, 10, 300, 90, 10);
      lcdCtx.fill();

      lcdCtx.fillStyle = grams !== null ? "#34d399" : "#94a3b8";
      lcdCtx.font = "900 46px monospace";
      lcdCtx.textAlign = "right";
      lcdCtx.textBaseline = "middle";
      const valStr = grams !== null ? `${grams.toFixed(1).padStart(5, "0")} g` : "000.0 g";
      lcdCtx.fillText(valStr, 294, 52);

      lcdCtx.fillStyle = grams !== null ? "#a7f3d0" : "#64748b";
      lcdCtx.font = "800 15px system-ui, sans-serif";
      lcdCtx.textAlign = "left";
      lcdCtx.fillText(status, 24, 84);

      lcdTex.needsUpdate = true;
    };
    renderScaleLcd(null, "TARE READY");

    const lcdBezel = new THREE.Mesh(
      new THREE.BoxGeometry(1.55, 0.42, 0.06),
      new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.35 })
    );
    lcdBezel.position.set(0, 0.25, 0.94);
    lcdBezel.rotation.x = -0.32;
    scaleGroup.add(lcdBezel);

    const lcdFace = new THREE.Mesh(
      new THREE.PlaneGeometry(1.44, 0.36),
      new THREE.MeshBasicMaterial({ map: lcdTex })
    );
    lcdFace.position.set(0, 0.258, 0.975);
    lcdFace.rotation.x = -0.32;
    scaleGroup.add(lcdFace);

    // Right: Graduated Cylinder (+1.55, 0, 0)
    const dispCylGroup = new THREE.Group();
    dispCylGroup.position.set(1.55, 0, 0);
    testerStation.add(dispCylGroup);

    const DISP_CYL_R = 0.72;
    const DISP_CYL_H = 3.55;
    const dispBase = new THREE.Mesh(
      new THREE.CylinderGeometry(0.95, 1.0, 0.14, 6),
      new THREE.MeshPhysicalMaterial({ color: 0xe2e8f0, transparent: true, opacity: 0.65, roughness: 0.12 })
    );
    dispBase.position.y = 0.07;
    dispBase.castShadow = true;
    dispCylGroup.add(dispBase);

    const dispGlass = new THREE.Mesh(
      new THREE.CylinderGeometry(DISP_CYL_R, DISP_CYL_R, DISP_CYL_H, 36, 1, true),
      new THREE.MeshPhysicalMaterial({
        color: 0xf8fafc,
        transmission: 0.9,
        transparent: true,
        opacity: 0.3,
        roughness: 0.05,
        ior: 1.48,
        side: THREE.DoubleSide,
        depthWrite: false,
      })
    );
    dispGlass.position.y = 0.14 + DISP_CYL_H / 2;
    dispCylGroup.add(dispGlass);

    const dispRim = new THREE.Mesh(
      new THREE.TorusGeometry(DISP_CYL_R, 0.028, 12, 36),
      new THREE.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: 0.75, roughness: 0.1 })
    );
    dispRim.rotation.x = Math.PI / 2;
    dispRim.position.y = 0.14 + DISP_CYL_H;
    dispCylGroup.add(dispRim);

    // Graduation scale wrapped around front half of cylinder (0–250 mL)
    const dispGradTex = createGraduationTexture(250, 50, 256, 512, "#0f172a");
    const dispGradMesh = new THREE.Mesh(
      new THREE.CylinderGeometry(DISP_CYL_R + 0.008, DISP_CYL_R + 0.008, DISP_CYL_H - 0.15, 28, 1, true, -Math.PI * 0.36, Math.PI * 0.72),
      new THREE.MeshBasicMaterial({ map: dispGradTex, transparent: true, depthWrite: false })
    );
    dispGradMesh.position.y = 0.14 + DISP_CYL_H / 2;
    dispCylGroup.add(dispGradMesh);

    // Displaced water column (bottom anchored!)
    const DISP_WATER_BASE_Y = 0.16;
    const dispWaterPivot = new THREE.Group();
    dispWaterPivot.position.y = DISP_WATER_BASE_Y;
    dispCylGroup.add(dispWaterPivot);

    const dispWaterBody = new THREE.Mesh(
      new THREE.CylinderGeometry(DISP_CYL_R - 0.04, DISP_CYL_R - 0.04, 1.0, 32),
      new THREE.MeshPhysicalMaterial({
        color: 0x38bdf8,
        transparent: true,
        opacity: 0.56,
        roughness: 0.05,
        depthWrite: false,
      })
    );
    dispWaterBody.position.y = 0.5;
    dispWaterPivot.add(dispWaterBody);
    // 100 mL out of 250 mL -> 0.4 * usable height (~1.38 units)
    const ML_TO_H = 0.0132;
    const BASE_DISP_H = 100 * ML_TO_H;
    dispWaterPivot.scale.y = BASE_DISP_H;

    // Bright cyan meniscus ring on top of displaced water
    const dispMeniscus = new THREE.Mesh(
      new THREE.TorusGeometry(DISP_CYL_R - 0.045, 0.022, 10, 32),
      new THREE.MeshBasicMaterial({ color: 0x0284c7, transparent: true, opacity: 0.85 })
    );
    dispMeniscus.rotation.x = Math.PI / 2;
    dispMeniscus.position.y = DISP_WATER_BASE_Y + BASE_DISP_H;
    dispCylGroup.add(dispMeniscus);

    // Reference ring at initial 100 mL mark so students clearly see ΔV rise!
    const initialMarkRing = new THREE.Mesh(
      new THREE.TorusGeometry(DISP_CYL_R + 0.025, 0.014, 8, 32),
      new THREE.MeshBasicMaterial({ color: 0xf59e0b, transparent: true, opacity: 0.85 })
    );
    initialMarkRing.rotation.x = Math.PI / 2;
    initialMarkRing.position.y = DISP_WATER_BASE_Y + BASE_DISP_H;
    dispCylGroup.add(initialMarkRing);

    // 6-Object Bundle for Activity 2 Tester
    const testerObjectBundle = buildTestObjectBundle(sharedTextures);
    testerObjectBundle.root.position.set(-1.65, 1.0, 0);
    testerStation.add(testerObjectBundle.root);

    // Thin brass immersion dip-rod attached to object during displacement so buoyant objects stay fully submerged
    const dipRod = new THREE.Mesh(
      new THREE.CylinderGeometry(0.018, 0.018, 2.5, 10),
      new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.85, roughness: 0.22 })
    );
    dipRod.position.y = 1.45;
    dipRod.visible = false;
    testerObjectBundle.root.add(dipRod);

    // =========================================================================
    // STATION C: ACTIVITY 3 (Liquid Layers Density Tower + Gravity-Clipped Pouring)
    // =========================================================================
    const layersStation = new THREE.Group();
    layersStation.visible = false;
    scene.add(layersStation);

    const TOWER_R = 0.88;
    const TOWER_H = 4.35;
    const TOWER_BASE_Y = 0.16;

    const towerHexBase = new THREE.Mesh(
      new THREE.CylinderGeometry(1.18, 1.24, 0.15, 6),
      new THREE.MeshPhysicalMaterial({ color: 0xe2e8f0, transparent: true, opacity: 0.72, roughness: 0.1 })
    );
    towerHexBase.position.y = 0.075;
    towerHexBase.castShadow = true;
    layersStation.add(towerHexBase);

    const towerGlass = new THREE.Mesh(
      new THREE.CylinderGeometry(TOWER_R, TOWER_R, TOWER_H, 40, 1, true),
      new THREE.MeshPhysicalMaterial({
        color: 0xf8fafc,
        transmission: 0.9,
        transparent: true,
        opacity: 0.26,
        roughness: 0.04,
        ior: 1.48,
        side: THREE.DoubleSide,
        depthWrite: false,
      })
    );
    towerGlass.position.y = TOWER_BASE_Y + TOWER_H / 2;
    layersStation.add(towerGlass);

    const towerRim = new THREE.Mesh(
      new THREE.TorusGeometry(TOWER_R, 0.032, 12, 40),
      new THREE.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: 0.8, roughness: 0.08 })
    );
    towerRim.rotation.x = Math.PI / 2;
    towerRim.position.y = TOWER_BASE_Y + TOWER_H;
    layersStation.add(towerRim);

    const towerGradTex = createGraduationTexture(300, 50, 256, 512, "#0f172a");
    const towerGradMesh = new THREE.Mesh(
      new THREE.CylinderGeometry(TOWER_R + 0.009, TOWER_R + 0.009, TOWER_H - 0.2, 28, 1, true, -Math.PI * 0.34, Math.PI * 0.68),
      new THREE.MeshBasicMaterial({ map: towerGradTex, transparent: true, depthWrite: false })
    );
    towerGradMesh.position.y = TOWER_BASE_Y + TOWER_H / 2;
    layersStation.add(towerGradMesh);

    // Three stacked immiscible liquid layers (bottom-anchored pivots!)
    const LAYER_H = 1.22;

    const createLayerMesh = (color: number, opacity: number, roughness: number) => {
      const pivot = new THREE.Group();
      const body = new THREE.Mesh(
        new THREE.CylinderGeometry(TOWER_R - 0.045, TOWER_R - 0.045, 1.0, 36),
        new THREE.MeshPhysicalMaterial({
          color,
          transparent: true,
          opacity,
          roughness,
          metalness: 0.02,
          depthWrite: false,
        })
      );
      body.position.y = 0.5;
      // Glowing meniscus cap on top of each layer for sharp visual boundary
      const cap = new THREE.Mesh(
        new THREE.CircleGeometry(TOWER_R - 0.048, 36),
        new THREE.MeshStandardMaterial({
          color,
          emissive: color,
          emissiveIntensity: 0.16,
          transparent: true,
          opacity: Math.min(0.95, opacity + 0.12),
          roughness: 0.12,
        })
      );
      cap.rotation.x = -Math.PI / 2;
      cap.position.y = 1.0;
      // Sharp meniscus rim at the top interface so stacked layers separate cleanly
      const rimLine = new THREE.Mesh(
        new THREE.TorusGeometry(TOWER_R - 0.048, 0.012, 8, 36),
        new THREE.MeshBasicMaterial({
          color: 0xffffff,
          transparent: true,
          opacity: 0.55,
        })
      );
      rimLine.rotation.x = Math.PI / 2;
      rimLine.position.y = 1.0;

      pivot.add(body, cap, rimLine);
      pivot.scale.y = 0.0001;
      pivot.visible = false;
      layersStation.add(pivot);
      return pivot;
    };

    const honeyLayerPivot = createLayerMesh(DENSITY_LIQUIDS.honey.color, 0.94, 0.16);
    honeyLayerPivot.position.y = TOWER_BASE_Y + 0.01;

    const waterLayerPivot = createLayerMesh(DENSITY_LIQUIDS.water.color, 0.68, 0.05);
    waterLayerPivot.position.y = TOWER_BASE_Y + 0.01;

    const oilLayerPivot = createLayerMesh(DENSITY_LIQUIDS.oil.color, 0.82, 0.08);
    oilLayerPivot.position.y = TOWER_BASE_Y + 0.01;

    // 3D Floating Density Badges dynamically track each layer's real height (works in ANY pour order!)
    const honeyBadge = createBadgeSprite("Honey", "1.42 g/cm³ • Densest", "rgba(180, 83, 9, 0.92)");
    honeyBadge.position.set(-2.05, TOWER_BASE_Y + LAYER_H * 0.5, 0.25);
    honeyBadge.visible = false;

    const waterBadge = createBadgeSprite("Water", "1.00 g/cm³ • Medium", "rgba(2, 132, 199, 0.92)");
    waterBadge.position.set(-2.05, TOWER_BASE_Y + LAYER_H * 0.5, 0.25);
    waterBadge.visible = false;

    const oilBadge = createBadgeSprite("Oil", "0.92 g/cm³ • Lightest", "rgba(202, 138, 4, 0.94)");
    oilBadge.position.set(-2.05, TOWER_BASE_Y + LAYER_H * 0.5, 0.25);
    oilBadge.visible = false;
    layersStation.add(honeyBadge, waterBadge, oilBadge);

    // Sinking dense-liquid globules (visible when a denser liquid is poured on top of lighter layers!)
    const SINK_GLOBULE_COUNT = 18;
    const sinkGlobuleMat = new THREE.MeshPhysicalMaterial({
      color: DENSITY_LIQUIDS.honey.color,
      transparent: true,
      opacity: 0.94,
      roughness: 0.12,
      metalness: 0.02,
    });
    const sinkGlobules: THREE.Mesh[] = [];
    for (let i = 0; i < SINK_GLOBULE_COUNT; i++) {
      const r = 0.055 + (i % 4) * 0.018;
      const gMesh = new THREE.Mesh(new THREE.SphereGeometry(r, 12, 12), sinkGlobuleMat);
      gMesh.scale.set(0.92, 1.38, 0.92); // teardrop elongation while plunging
      gMesh.visible = false;
      layersStation.add(gMesh);
      sinkGlobules.push(gMesh);
    }

    // Three bench reagent beakers with horizontal gravity clipping!
    const bottleRigs: Record<string, PourBottleRig> = {
      honey: buildReagentBeaker(
        "HONEY",
        "1.42 g/cm³",
        "#b45309",
        DENSITY_LIQUIDS.honey.color,
        0.94,
        new THREE.Vector3(2.25, 0.03, 0.65)
      ),
      water: buildReagentBeaker(
        "WATER",
        "1.00 g/cm³",
        "#0284c7",
        DENSITY_LIQUIDS.water.color,
        0.72,
        new THREE.Vector3(3.32, 0.03, 0.15)
      ),
      oil: buildReagentBeaker(
        "OIL",
        "0.92 g/cm³",
        "#ca8a04",
        DENSITY_LIQUIDS.oil.color,
        0.84,
        new THREE.Vector3(2.65, 0.03, -0.78)
      ),
    };
    Object.values(bottleRigs).forEach((b) => layersStation.add(b.group));

    // Dynamic Spout-Locked Parabolic Pouring Stream (Activity 3)
    const STREAM_SEGMENTS = 18;
    const streamMeshGeo = new THREE.CylinderGeometry(0.045, 0.065, 1, 12, STREAM_SEGMENTS, false);
    const streamMat = new THREE.MeshPhysicalMaterial({
      color: 0xb45309,
      transparent: true,
      opacity: 0.9,
      roughness: 0.08,
      metalness: 0.02,
    });
    const pourStreamMesh = new THREE.Mesh(streamMeshGeo, streamMat);
    pourStreamMesh.visible = false;
    layersStation.add(pourStreamMesh);

    // Expanding surface impact ripple inside tower
    const towerRipple = new THREE.Mesh(
      new THREE.RingGeometry(0.08, 0.22, 32),
      new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, side: THREE.DoubleSide })
    );
    towerRipple.rotation.x = -Math.PI / 2;
    layersStation.add(towerRipple);

    // =========================================================================
    // PHYSICS & ANIMATION STATE
    // =========================================================================
    const phys = {
      objY: 3.52,
      objVy: 0,
      wasInLiquid: false,
      splashPhase: 0,
      waterHeight: BASE_WATER_H,
      immersionT: 0, // 0 = on scale, 1 = immersed in cylinder
      prevObjectId: "",
      prevActivity: "" as DensityActivityId | "",
    };

    const triggerSplash = (surfaceY: number, intensity: number) => {
      phys.splashPhase = 1.0;
      for (let i = 0; i < SPLASH_COUNT; i++) {
        const angle = (i / SPLASH_COUNT) * Math.PI * 2 + (Math.random() - 0.5) * 0.35;
        const speed = (1.1 + Math.random() * 1.4) * intensity;
        splashMeshes[i].position.set(Math.cos(angle) * 0.22, surfaceY + 0.06, Math.sin(angle) * 0.22);
        splashMeshes[i].visible = true;
        splashVel[i].set(Math.cos(angle) * speed * 0.6, (2.2 + Math.random() * 1.6) * intensity, Math.sin(angle) * speed * 0.6);
        splashLife[i] = 1.0;
      }
      for (let i = 0; i < BUBBLE_COUNT; i++) {
        tankBubbles[i].position.set(
          (Math.random() - 0.5) * 0.75,
          surfaceY - 0.15 - Math.random() * 0.65,
          (Math.random() - 0.5) * 0.65
        );
        tankBubbles[i].visible = true;
      }
    };

    // Reusable vectors for per-frame updates (zero GC churn)
    const tmpSpoutPos = new THREE.Vector3();
    const tmpTargetCam = new THREE.Vector3();
    const tmpTargetLook = new THREE.Vector3();
    const currentLookAt = new THREE.Vector3(0, 1.8, 0);
    const tmpLiquidCenter = new THREE.Vector3();

    // Update parabolic stream geometry between world start (spout) and world end (liquid surface)
    const updateParabolicStream = (
      start: THREE.Vector3,
      end: THREE.Vector3,
      radiusTop: number,
      radiusBot: number,
      wobblePhase: number
    ) => {
      const posAttr = streamMeshGeo.attributes.position as THREE.BufferAttribute;
      const radialSegs = 12;
      const rings = STREAM_SEGMENTS + 1;

      for (let r = 0; r < rings; r++) {
        const t = r / STREAM_SEGMENTS; // 0 = top (spout), 1 = bottom (surface)
        // Smooth gravity parabola: horizontal eases out, vertical accelerates quadratically
        const cx = THREE.MathUtils.lerp(start.x, end.x, Math.pow(t, 0.72));
        const cz = THREE.MathUtils.lerp(start.z, end.z, Math.pow(t, 0.72));
        const cy = THREE.MathUtils.lerp(start.y, end.y, t * t * 0.78 + t * 0.22);

        const rad = THREE.MathUtils.lerp(radiusTop, radiusBot, t) * (1 + 0.08 * Math.sin(wobblePhase * 12 - t * 9));

        for (let s = 0; s <= radialSegs; s++) {
          const idx = r * (radialSegs + 1) + s;
          if (idx >= posAttr.count) continue;
          const theta = (s / radialSegs) * Math.PI * 2;
          posAttr.setXYZ(idx, cx + Math.cos(theta) * rad, cy, cz + Math.sin(theta) * rad);
        }
      }
      posAttr.needsUpdate = true;
      streamMeshGeo.computeVertexNormals();
    };

    // =========================================================================
    // MAIN ANIMATION LOOP
    // =========================================================================
    let animFrameId = 0;
    const clock = new THREE.Clock();

    const animate = () => {
      animFrameId = requestAnimationFrame(animate);
      const dt = Math.min(clock.getDelta(), 0.04);
      const elapsed = clock.getElapsedTime();
      const cur = propsRef.current;

      // Reset orbit gently when switching activities
      if (phys.prevActivity !== cur.activity) {
        phys.prevActivity = cur.activity;
        orbit.targetYaw = 0;
        orbit.targetPitch = 0;
        phys.immersionT = 0;
        phys.wasInLiquid = false;
        phys.objY = 3.52;
        phys.objVy = 0;
      }

      // Station visibility switching
      const isTankAct = cur.activity === "float_sink" || cur.activity === "challenge" || cur.activity === "explorer";
      tankStation.visible = isTankAct;
      testerStation.visible = cur.activity === "density_tester";
      layersStation.visible = cur.activity === "liquid_layers";

      // Smooth orbit damping & per-activity ideal camera framing
      orbit.yaw += (orbit.targetYaw - orbit.yaw) * 0.1;
      orbit.pitch += (orbit.targetPitch - orbit.pitch) * 0.1;

      let baseDist = 8.4;
      let baseCamY = 3.5;
      let lookY = 1.75;
      if (cur.activity === "liquid_layers") {
        baseDist = 9.4;
        baseCamY = 4.1;
        lookY = 2.35;
      } else if (cur.activity === "density_tester") {
        baseDist = 8.8;
        baseCamY = 3.4;
        lookY = 1.65;
      }

      tmpTargetCam.set(
        Math.sin(orbit.yaw) * baseDist,
        baseCamY + orbit.pitch * 4.2,
        Math.cos(orbit.yaw) * baseDist
      );
      tmpTargetLook.set(0, lookY, 0);
      camera.position.lerp(tmpTargetCam, 0.08);
      currentLookAt.lerp(tmpTargetLook, 0.1);
      camera.lookAt(currentLookAt);

      // Show only active object model in both bundles
      const activeObj = DENSITY_OBJECTS.find((o) => o.id === cur.selectedObjectId) || DENSITY_OBJECTS[0];
      Object.entries(tankObjectBundle.models).forEach(([id, mesh]) => {
        mesh.visible = id === activeObj.id;
      });
      Object.entries(testerObjectBundle.models).forEach(([id, mesh]) => {
        mesh.visible = id === activeObj.id;
      });

      // -----------------------------------------------------------------------
      // A. ACTIVITIES 1, 4 & 5: TANK BUOYANCY, DISPLACEMENT & FORCE VECTORS
      // -----------------------------------------------------------------------
      if (isTankAct) {
        const isExplorer = cur.activity === "explorer";
        const objDropped =
          isExplorer ||
          (cur.activity === "float_sink" && cur.isObjectInLiquid) ||
          (cur.activity === "challenge" && cur.challengeObjectState === "dropped");

        dropperRig.visible = !isExplorer;
        tankObjectBundle.root.visible = !isExplorer;
        explorerCube.visible = isExplorer;

        // Reset drop state when object changes in Act 1 / 4
        if (!isExplorer && phys.prevObjectId !== activeObj.id) {
          phys.prevObjectId = activeObj.id;
          if (!objDropped) {
            phys.objY = 3.45;
            phys.objVy = 0;
            phys.wasInLiquid = false;
          }
        }

        // Compute density, liquid, object dimensions
        let objDensity = activeObj.densityGcm3;
        let objVolCm3 = activeObj.volumeCm3;
        let liqDef = DENSITY_LIQUIDS.water;
        let halfH = getObjectHalfHeight(activeObj.id);

        if (isExplorer) {
          objDensity = cur.explorerMassG / Math.max(1, cur.explorerVolumeCm3);
          objVolCm3 = cur.explorerVolumeCm3;
          liqDef = DENSITY_LIQUIDS[cur.explorerLiquidId] || DENSITY_LIQUIDS.water;

          // Scale explorer cube smoothly by volume (cube root)
          const volScale = Math.cbrt(cur.explorerVolumeCm3 / 100);
          explorerCube.scale.lerp(new THREE.Vector3(volScale, volScale, volScale), 0.14);
          halfH = 0.42 * explorerCube.scale.y;

          // Visual material shifts smoothly with density: light cork -> warm wood -> emerald -> heavy dark steel!
          const targetCol = new THREE.Color();
          let targetMetal = 0.05;
          let targetRough = 0.78;
          if (objDensity < 0.55) {
            targetCol.setHex(0xf59e0b); // airy light amber foam/cork
            targetRough = 0.85;
            targetMetal = 0.02;
          } else if (objDensity < 1.0) {
            targetCol.setHex(0x10b981); // medium polymer/wood
            targetRough = 0.55;
            targetMetal = 0.08;
          } else if (objDensity < 1.6) {
            targetCol.setHex(0x3b82f6); // dense ceramic/glass
            targetRough = 0.35;
            targetMetal = 0.25;
          } else {
            targetCol.setHex(0x475569); // heavy steel/iron
            targetRough = 0.22;
            targetMetal = 0.86;
          }
          explorerCubeMat.color.lerp(targetCol, 0.12);
          explorerCubeMat.metalness += (targetMetal - explorerCubeMat.metalness) * 0.12;
          explorerCubeMat.roughness += (targetRough - explorerCubeMat.roughness) * 0.12;
        }

        // Smooth liquid color/clarity transition
        tankLiquidMat.color.lerp(new THREE.Color(liqDef.color), 0.08);
        tankSurfaceMat.color.lerp(new THREE.Color(liqDef.color).lerp(new THREE.Color(0xffffff), 0.32), 0.08);
        tankLiquidMat.opacity += (Math.min(0.76, liqDef.opacity * 0.62) - tankLiquidMat.opacity) * 0.08;

        // Calculate submerged fraction & true Archimedes water level rise!
        const floats = objDensity < liqDef.densityGcm3;
        const submergedFraction = Math.min(1.0, objDensity / liqDef.densityGcm3);
        const displacedVolFraction = objDropped ? (objVolCm3 / 100) * submergedFraction : 0;
        const targetWaterH = BASE_WATER_H + displacedVolFraction * 0.32;
        phys.waterHeight += (targetWaterH - phys.waterHeight) * 0.08;
        tankLiquidPivot.scale.y = phys.waterHeight;
        const waterSurfaceY = TANK_FLOOR_Y + phys.waterHeight;
        tankSurfaceMesh.position.y = waterSurfaceY;

        // Animate gentle water surface waves
        const sPos = tankSurfaceGeo.attributes.position as THREE.BufferAttribute;
        for (let i = 0; i < sPos.count; i++) {
          const sx = sPos.getX(i);
          const sy = sPos.getY(i);
          const wave =
            Math.sin(sx * 2.4 + elapsed * 2.6) * 0.014 +
            Math.cos(sy * 3.1 - elapsed * 2.1) * 0.011;
          sPos.setZ(i, wave);
        }
        sPos.needsUpdate = true;

        // Claw jaw animation (open when dropped, closed when gripping)
        const targetJawAngle = objDropped ? 0.58 : 0.02;
        jawLeftPivot.rotation.z += (-targetJawAngle - jawLeftPivot.rotation.z) * 0.18;
        jawRightPivot.rotation.z += (targetJawAngle - jawRightPivot.rotation.z) * 0.18;

        // Equilibrium Y for object center
        const fullH = halfH * 2;
        const eqY = floats
          ? waterSurfaceY + halfH - submergedFraction * fullH
          : TANK_FLOOR_Y + halfH + 0.01;

        if (!objDropped) {
          // Held cleanly inside dropper claw above tank
          const holdY = 3.55 - (halfH - 0.35) * 0.35;
          phys.objY += (holdY - phys.objY) * 0.18;
          phys.objVy = 0;
          phys.wasInLiquid = false;
          tankObjectBundle.root.position.set(0, phys.objY, 0);
          tankObjectBundle.root.rotation.set(0, elapsed * 0.55, 0);
        } else if (isExplorer) {
          // Smooth live spring buoyancy for Explorer sliders
          const bob = floats ? Math.sin(elapsed * 2.5) * 0.032 : 0;
          const targetY = eqY + bob;
          const springForce = (targetY - phys.objY) * 18.0 - phys.objVy * 5.2;
          phys.objVy += springForce * dt;
          phys.objY += phys.objVy * dt;
          phys.objY = Math.max(TANK_FLOOR_Y + halfH + 0.01, phys.objY);
          explorerCube.position.set(0, phys.objY, 0);
          explorerCube.rotation.set(
            floats ? Math.sin(elapsed * 1.7) * 0.045 : 0,
            elapsed * (floats ? 0.28 : 0.06),
            floats ? Math.cos(elapsed * 1.4) * 0.035 : 0
          );
        } else {
          // Realistic fall under gravity -> splash on water entry -> damped spring float or hydrodynamic sink!
          if (!phys.wasInLiquid) {
            phys.objVy -= 15.5 * dt;
            phys.objY += phys.objVy * dt;
            if (phys.objY - halfH <= waterSurfaceY) {
              phys.wasInLiquid = true;
              triggerSplash(waterSurfaceY, Math.min(1.35, 0.7 + objDensity * 0.25));
              phys.objVy *= 0.45; // water impact damping
            }
          } else if (floats) {
            const bob = Math.sin(elapsed * 2.7) * 0.035;
            const springF = (eqY + bob - phys.objY) * 16.5 - phys.objVy * 3.8;
            phys.objVy += springF * dt;
            phys.objY += phys.objVy * dt;
          } else {
            // Sinks with hydrodynamic drag & lands softly on tank floor
            const sinkAccel = Math.min(8.5, 2.2 + (objDensity - liqDef.densityGcm3) * 1.3);
            phys.objVy -= sinkAccel * dt;
            phys.objVy *= Math.pow(0.28, dt); // water drag
            phys.objY += phys.objVy * dt;
            const floorY = TANK_FLOOR_Y + halfH + 0.01;
            if (phys.objY < floorY) {
              phys.objY = floorY;
              phys.objVy = 0;
            }
          }
          tankObjectBundle.root.position.set(0, phys.objY, 0);
          if (floats) {
            tankObjectBundle.root.rotation.x = Math.sin(elapsed * 1.8) * 0.06;
            tankObjectBundle.root.rotation.z = Math.cos(elapsed * 1.5) * 0.05;
            tankObjectBundle.root.rotation.y += dt * 0.22;
          } else {
            tankObjectBundle.root.rotation.x *= 0.92;
            tankObjectBundle.root.rotation.z *= 0.92;
          }
        }

        // Update Splash Droplets, Ripples & Underwater Bubbles
        if (phys.splashPhase > 0.005) {
          phys.splashPhase = Math.max(0, phys.splashPhase - dt * 0.95);
          rippleRings.forEach((ring, idx) => {
            const p = Math.min(1, 1 - phys.splashPhase + idx * 0.18);
            const scale = 1 + p * 4.4;
            ring.scale.set(scale, scale, 1);
            ring.position.y = waterSurfaceY + 0.015;
            (ring.material as THREE.MeshBasicMaterial).opacity = Math.max(0, (1 - p) * 0.65);
          });
        } else {
          rippleRings.forEach((r) => {
            (r.material as THREE.MeshBasicMaterial).opacity = 0;
          });
        }

        for (let i = 0; i < SPLASH_COUNT; i++) {
          if (splashLife[i] > 0) {
            splashLife[i] -= dt * 1.35;
            splashVel[i].y -= 9.8 * dt;
            splashMeshes[i].position.addScaledVector(splashVel[i], dt);
            if (splashLife[i] <= 0 || splashMeshes[i].position.y < waterSurfaceY - 0.1) {
              splashMeshes[i].visible = false;
              splashLife[i] = 0;
            }
          }
        }

        for (let i = 0; i < BUBBLE_COUNT; i++) {
          const b = tankBubbles[i];
          if (b.visible) {
            b.position.y += bubbleSpeeds[i] * dt;
            b.position.x += Math.sin(elapsed * 5 + i) * 0.004;
            if (b.position.y >= waterSurfaceY - 0.03) {
              b.visible = false;
            }
          }
        }

        // Update 3D Force Arrows (Gravity F_g vs Buoyancy F_b)
        const showArrows = (cur.showForceArrows ?? true) && objDropped && (phys.wasInLiquid || isExplorer);
        gravityArrow.group.visible = showArrows;
        buoyancyArrow.group.visible = showArrows;
        if (showArrows) {
          const activeY = isExplorer ? explorerCube.position.y : tankObjectBundle.root.position.y;
          gravityArrow.group.position.set(0, activeY, 0);
          buoyancyArrow.group.position.set(0, activeY, 0);

          // Visually accurate relative vector lengths:
          // Floating -> Fb === Fg (equilibrium!). Sinking -> Fg > Fb!
          const gLen = Math.min(1.45, 0.55 + Math.log1p(objDensity) * 0.48);
          const bLen = floats ? gLen : Math.max(0.32, gLen * (liqDef.densityGcm3 / objDensity));
          updateForceArrowLength(gravityArrow, gLen, halfH * 0.35);
          updateForceArrowLength(buoyancyArrow, bLen, halfH * 0.35);
        }
      }

      // -----------------------------------------------------------------------
      // B. ACTIVITY 2: PRECISION DIGITAL SCALE + ARCHED DISPLACEMENT TRAJECTORY
      // -----------------------------------------------------------------------
      if (cur.activity === "density_tester") {
        const halfH = getObjectHalfHeight(activeObj.id);
        const scalePanTopY = 0.605;

        // Live-updating digital balance LCD!
        const onScaleNow = cur.isWeighing && !cur.isDisplacing && phys.immersionT < 0.15;
        if (onScaleNow) {
          renderScaleLcd(activeObj.massG, "MASS LOCKED");
        } else if (cur.isDisplacing) {
          renderScaleLcd(0, "TARE 0.0 g");
        } else {
          renderScaleLcd(null, "PLACE SAMPLE");
        }

        // Subtle mechanical pan compression when mass rests on pan
        const targetPanY = onScaleNow ? 0.445 : 0.48;
        scalePanPivot.position.y += (targetPanY - scalePanPivot.position.y) * 0.18;

        // Smooth immersion phase (0 = on scale, 1 = cleanly immersed inside cylinder)
        const targetImmersion = cur.isDisplacing ? 1.0 : 0.0;
        phys.immersionT += (targetImmersion - phys.immersionT) * 0.065;

        // Compute realistic rim-clearing arched path!
        const startX = -1.65;
        const startY = cur.isWeighing ? scalePanTopY + halfH - 0.03 : 1.55;
        const cylX = 1.55;
        const rimClearY = 4.22; // Safely clears cylinder top rim (3.69)!
        const submergedCenterY = DISP_WATER_BASE_Y + 0.72;

        let ox = startX;
        let oy = startY;

        if (phys.immersionT <= 0.005) {
          ox = startX;
          oy = startY;
          dipRod.visible = false;
        } else if (phys.immersionT < 0.34) {
          // Phase 1: Lift vertically off the scale pan
          const p = phys.immersionT / 0.34;
          const ease = p * p * (3 - 2 * p);
          ox = startX;
          oy = THREE.MathUtils.lerp(scalePanTopY + halfH, rimClearY, ease);
          dipRod.visible = p > 0.15;
        } else if (phys.immersionT < 0.68) {
          // Phase 2: Glide horizontally above the cylinder mouth
          const p = (phys.immersionT - 0.34) / 0.34;
          const ease = p * p * (3 - 2 * p);
          ox = THREE.MathUtils.lerp(startX, cylX, ease);
          oy = rimClearY;
          dipRod.visible = true;
        } else {
          // Phase 3: Lower cleanly straight down into cylinder water!
          const p = (phys.immersionT - 0.68) / 0.32;
          const ease = p * p * (3 - 2 * p);
          ox = cylX;
          oy = THREE.MathUtils.lerp(rimClearY, submergedCenterY, ease);
          dipRod.visible = true;
        }

        testerObjectBundle.root.position.set(ox, oy, 0);
        testerObjectBundle.root.rotation.set(0, elapsed * 0.35, 0);

        // Water level rises strictly when the object actually enters the water (phase > 0.75)!
        const submergeFactor = Math.max(0, Math.min(1, (phys.immersionT - 0.76) / 0.22));
        const targetDispH = (100 + activeObj.volumeCm3 * submergeFactor) * ML_TO_H;
        dispWaterPivot.scale.y += (targetDispH - dispWaterPivot.scale.y) * 0.14;
        dispMeniscus.position.y = DISP_WATER_BASE_Y + dispWaterPivot.scale.y;
      }

      // -----------------------------------------------------------------------
      // C. ACTIVITY 3: LIQUID LAYERING TOWER + GRAVITY-CLIPPED BEAKER POURING
      // -----------------------------------------------------------------------
      if (cur.activity === "liquid_layers") {
        const pouringId = cur.activeLiquidPouring;
        const pProg = cur.pourProgress;

        // Layer heights (0..LAYER_H) smoothly rise during the active pouring phase (0.24..0.82)
        const pourFillFrac = Math.max(0, Math.min(1, (pProg - 0.24) / 0.56));

        const honeyFill = cur.pouredLiquids.includes("honey")
          ? 1
          : pouringId === "honey"
          ? pourFillFrac
          : 0;
        const waterFill = cur.pouredLiquids.includes("water")
          ? 1
          : pouringId === "water"
          ? pourFillFrac
          : 0;
        const oilFill = cur.pouredLiquids.includes("oil")
          ? 1
          : pouringId === "oil"
          ? pourFillFrac
          : 0;

        // Dynamic Density-Sorted Layer Stacking (Works in ANY / Zigzag Pour Order!)
        // Heaviest always settles at bottom (Honey 1.42), pushing lighter layers (Water 1.00, Oil 0.92) upward!
        const hHoney = honeyFill * LAYER_H;
        const hWater = waterFill * LAYER_H;
        const hOil = oilFill * LAYER_H;

        const honeyY = TOWER_BASE_Y + 0.01;
        const waterY = honeyY + hHoney;
        const oilY = waterY + hWater;
        const totalTopY = oilY + hOil;

        honeyLayerPivot.visible = honeyFill > 0.005;
        honeyLayerPivot.position.y = honeyY;
        honeyLayerPivot.scale.y = Math.max(0.001, hHoney);

        waterLayerPivot.visible = waterFill > 0.005;
        waterLayerPivot.position.y = waterY;
        waterLayerPivot.scale.y = Math.max(0.001, hWater);

        oilLayerPivot.visible = oilFill > 0.005;
        oilLayerPivot.position.y = oilY;
        oilLayerPivot.scale.y = Math.max(0.001, hOil);

        // Smoothly track each completed layer's real vertical center with its floating density badge
        const showHoneyBadge = cur.pouredLiquids.includes("honey");
        if (showHoneyBadge) {
          const targetY = honeyY + hHoney * 0.5;
          if (!honeyBadge.visible) honeyBadge.position.y = targetY;
          else honeyBadge.position.y += (targetY - honeyBadge.position.y) * 0.16;
        }
        honeyBadge.visible = showHoneyBadge;

        const showWaterBadge = cur.pouredLiquids.includes("water");
        if (showWaterBadge) {
          const targetY = waterY + hWater * 0.5;
          if (!waterBadge.visible) waterBadge.position.y = targetY;
          else waterBadge.position.y += (targetY - waterBadge.position.y) * 0.16;
        }
        waterBadge.visible = showWaterBadge;

        const showOilBadge = cur.pouredLiquids.includes("oil");
        if (showOilBadge) {
          const targetY = oilY + hOil * 0.5;
          if (!oilBadge.visible) oilBadge.position.y = targetY;
          else oilBadge.position.y += (targetY - oilBadge.position.y) * 0.16;
        }
        oilBadge.visible = showOilBadge;

        // Stream always enters at the actual top surface of the liquid column inside the tower
        const currentTowerSurfaceY = Math.max(TOWER_BASE_Y + 0.03, totalTopY);

        // Check if the pouring liquid is DENSER than layer(s) already in the cylinder so it sinks through them!
        let isSinkingThrough = false;
        let sinkDestinationY = TOWER_BASE_Y + 0.03;
        if (pouringId === "honey" && (waterFill > 0.02 || oilFill > 0.02)) {
          isSinkingThrough = true;
          sinkDestinationY = honeyY + hHoney;
        } else if (pouringId === "water" && oilFill > 0.02) {
          isSinkingThrough = true;
          sinkDestinationY = waterY + hWater;
        }

        let streamActive = false;

        // Animate all 3 bench reagent beakers + update their horizontal gravity clipping planes
        (["honey", "water", "oil"] as const).forEach((liqKey) => {
          const rig = bottleRigs[liqKey];
          const alreadyPoured = cur.pouredLiquids.includes(liqKey);
          const isPouringThis = pouringId === liqKey;

          let targetPos = rig.homePos.clone();
          let targetRotZ = 0;
          let fillLevel = alreadyPoured ? 0.14 : 0.84;

          if (isPouringThis) {
            const pourPos = new THREE.Vector3(1.16, 4.72, 0.0);
            if (pProg < 0.22) {
              // Phase 1: Lift beaker smoothly from bench up to pouring position beside cylinder mouth
              const t = pProg / 0.22;
              const ease = t * t * (3 - 2 * t);
              targetPos.lerpVectors(rig.homePos, pourPos, ease);
              targetPos.y += Math.sin(t * Math.PI) * 0.45;
              targetRotZ = ease * 0.35;
              fillLevel = 0.84;
            } else if (pProg < 0.82) {
              // Phase 2: Tilt beaker toward cylinder (+Z rotation puts -X spout over x=0) and drain!
              const t = (pProg - 0.22) / 0.6;
              targetPos.copy(pourPos);
              // Gentle pour tilt increase as liquid drains
              targetRotZ = 0.35 + Math.sin(Math.min(1, t * 1.15) * (Math.PI / 2)) * 1.28;
              fillLevel = THREE.MathUtils.lerp(0.84, 0.14, t);
              streamActive = t > 0.04 && t < 0.96;
            } else {
              // Phase 3: Tilt back upright and return cleanly to bench
              const t = (pProg - 0.82) / 0.18;
              const ease = t * t * (3 - 2 * t);
              targetPos.lerpVectors(pourPos, rig.homePos, ease);
              targetRotZ = THREE.MathUtils.lerp(1.63, 0, ease);
              fillLevel = 0.14;
            }
          }

          rig.group.position.lerp(targetPos, 0.28);
          rig.group.rotation.z += (targetRotZ - rig.group.rotation.z) * 0.28;
          rig.group.updateMatrixWorld(true);

          // Keep internal liquid level strictly horizontal using world-space clipping plane!
          rig.liquidMesh.getWorldPosition(tmpLiquidCenter);
          // Map fillLevel (0.14..0.84) cleanly to local height offset relative to tilted beaker center
          const worldSurfaceY = tmpLiquidCenter.y - 0.52 + fillLevel * 1.02;
          rig.clipPlane.normal.set(0, -1, 0);
          rig.clipPlane.constant = worldSurfaceY;

          // If this bottle is actively streaming, lock parabolic stream to its live spout world coordinates!
          if (isPouringThis && streamActive) {
            rig.spoutAnchor.getWorldPosition(tmpSpoutPos);
            const landingPoint = new THREE.Vector3(0, currentTowerSurfaceY, 0);
            const liqColor = DENSITY_LIQUIDS[liqKey].color;
            streamMat.color.setHex(liqColor);
            streamMat.opacity = liqKey === "honey" ? 0.96 : liqKey === "oil" ? 0.86 : 0.78;
            const streamThick = liqKey === "honey" ? 0.068 : 0.046;
            updateParabolicStream(tmpSpoutPos, landingPoint, streamThick, streamThick * 0.85, elapsed);
          }
        });

        pourStreamMesh.visible = streamActive;

        // Animated meniscus impact ripple & plunging dense globules when sinking through lighter liquid(s)
        if (streamActive) {
          const rPhase = (elapsed * 2.4) % 1;
          towerRipple.visible = true;
          towerRipple.position.set(0, currentTowerSurfaceY + 0.015, 0);
          const sc = 0.6 + rPhase * 2.6;
          towerRipple.scale.set(sc, sc, 1);
          (towerRipple.material as THREE.MeshBasicMaterial).opacity = (1 - rPhase) * 0.62;
        } else {
          towerRipple.visible = false;
        }

        const showPlunging =
          isSinkingThrough &&
          pouringId !== null &&
          pProg > 0.24 &&
          pProg < 0.88 &&
          currentTowerSurfaceY - sinkDestinationY > 0.14;

        if (showPlunging && pouringId) {
          const liqColor = DENSITY_LIQUIDS[pouringId].color;
          sinkGlobuleMat.color.setHex(liqColor);
          sinkGlobuleMat.opacity = pouringId === "honey" ? 0.96 : 0.88;
          const speed = pouringId === "honey" ? 1.15 : 1.75; // viscous honey sinks slightly slower than brisk water

          for (let i = 0; i < SINK_GLOBULE_COUNT; i++) {
            const g = sinkGlobules[i];
            g.visible = true;
            const cycle = (elapsed * speed + i / SINK_GLOBULE_COUNT) % 1;
            const y = THREE.MathUtils.lerp(currentTowerSurfaceY - 0.05, sinkDestinationY + 0.04, cycle);
            const spread = Math.sin(cycle * Math.PI) * 0.34;
            const angle = i * 2.39996 + elapsed * 1.4;
            g.position.set(Math.cos(angle) * spread, y, Math.sin(angle) * spread);
            const squash = cycle > 0.85 ? 1 + (cycle - 0.85) * 4.0 : 1.0;
            g.scale.set(0.92 * squash, 1.38 / squash, 0.92 * squash);
          }
        } else {
          for (let i = 0; i < SINK_GLOBULE_COUNT; i++) {
            sinkGlobules[i].visible = false;
          }
        }
      }

      renderer.render(scene, camera);
    };

    animate();

    // Responsive resize observer
    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth || 800;
      const h = container.clientHeight || 520;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener("resize", handleResize);
    const resizeObserver = new ResizeObserver(handleResize);
    resizeObserver.observe(container);

    return () => {
      cancelAnimationFrame(animFrameId);
      window.removeEventListener("resize", handleResize);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
      domEl.removeEventListener("pointerdown", onPointerDown);
      resizeObserver.disconnect();
      Object.values(sharedTextures).forEach((t) => t.dispose());
      lcdTex.dispose();
      tankGradTex.dispose();
      dispGradTex.dispose();
      towerGradTex.dispose();
      renderer.dispose();
      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return <div ref={containerRef} className="w-full h-full relative" />;
};
