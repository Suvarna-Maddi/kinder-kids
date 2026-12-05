// experiments/VernierCallipers/VernierCallipers3D.tsx
// Interactive Three.js 3D Vernier Callipers simulation with realistic metallic shading,
// procedural main/vernier scale textures, live jaw motion, locking screw animation,
// extending depth rod, 3 measurement modes (External / Internal / Depth), and real object contact.

import React, { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import {
  ZoomIn,
  ZoomOut,
  RotateCcw,
  Eye,
  Lock,
  Unlock,
  CheckCircle2,
  Move,
} from "lucide-react";
import {
  CaliperPartId,
  DimensionKey,
  LAB_SPECIMENS,
  MeasurementMode,
  SpecimenId,
  VernierInstrumentConfig,
} from "./vernierEngine";

interface VernierCallipers3DProps {
  mode: MeasurementMode;
  specimenId: SpecimenId | null;
  dimensionKey: DimensionKey;
  targetMm: number | null;
  jawOpeningMm: number;
  zeroErrorMm: number;
  config: VernierInstrumentConfig;
  isLocked: boolean;
  isInContact: boolean;
  highlightedPart: CaliperPartId | null;
}

const MM_TO_WORLD = 0.08; // 10 mm (1 cm) = 0.8 world units; 100 mm = 8.0 world units
const BEAM_TOTAL_MM = 115; // Beam length 0..115 mm

function createMainScaleTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 2048;
  canvas.height = 256;
  const ctx = canvas.getContext("2d")!;

  // Brushed satin steel background
  const grad = ctx.createLinearGradient(0, 0, 0, canvas.height);
  grad.addColorStop(0, "#e5eaf0");
  grad.addColorStop(0.5, "#cfd8e3");
  grad.addColorStop(1, "#bcc7d4");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Subtle horizontal brushed lines
  ctx.strokeStyle = "rgba(255,255,255,0.22)";
  ctx.lineWidth = 1;
  for (let y = 0; y < canvas.height; y += 4) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(canvas.width, y);
    ctx.stroke();
  }

  // Draw mm graduations from x=0 to BEAM_TOTAL_MM (left edge corresponds to 0 mm)
  const pxPerMm = canvas.width / BEAM_TOTAL_MM;
  ctx.fillStyle = "#111827";
  ctx.strokeStyle = "#111827";
  ctx.font = "bold 40px ui-monospace, SFMono-Regular, Menlo, monospace";
  ctx.textAlign = "center";

  for (let mm = 0; mm <= 105; mm++) {
    const x = mm * pxPerMm;
    const isCm = mm % 10 === 0;
    const isHalfCm = mm % 5 === 0 && !isCm;
    const tickHeight = isCm ? 82 : isHalfCm ? 60 : 40;
    ctx.lineWidth = isCm ? 4 : isHalfCm ? 3 : 2;

    // Bottom edge graduations (facing Vernier scale)
    ctx.beginPath();
    ctx.moveTo(x, canvas.height);
    ctx.lineTo(x, canvas.height - tickHeight);
    ctx.stroke();

    if (isCm) {
      const cmVal = mm / 10;
      ctx.fillText(String(cmVal), x + (cmVal === 0 ? 12 : 0), canvas.height - 96);
    }
  }

  // Unit & Engraving label
  ctx.font = "bold 28px system-ui, sans-serif";
  ctx.fillStyle = "#334155";
  ctx.textAlign = "left";
  ctx.fillText("cm", 107 * pxPerMm, canvas.height - 98);
  ctx.font = "600 22px system-ui, sans-serif";
  ctx.fillStyle = "#475569";
  ctx.fillText("STAINLESS STEEL • NCERT LAB GRADE", 16 * pxPerMm, 44);

  const tex = new THREE.CanvasTexture(canvas);
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  return tex;
}

function createVernierScaleTexture(vernierDivisions: number): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 160;
  const ctx = canvas.getContext("2d")!;

  const grad = ctx.createLinearGradient(0, 0, 0, canvas.height);
  grad.addColorStop(0, "#f1f5f9");
  grad.addColorStop(1, "#cbd5e1");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Subtle top bevel line
  ctx.fillStyle = "#94a3b8";
  ctx.fillRect(0, 0, canvas.width, 4);

  const padLeft = 28;
  const scaleSpanPx = canvas.width - 56;
  ctx.strokeStyle = "#0f172a";
  ctx.fillStyle = "#0f172a";
  ctx.font = "bold 28px ui-monospace, monospace";
  ctx.textAlign = "center";

  for (let i = 0; i <= vernierDivisions; i++) {
    const x = padLeft + (i / vernierDivisions) * scaleSpanPx;
    const isMajor =
      vernierDivisions <= 10
        ? i % 5 === 0
        : vernierDivisions <= 20
        ? i % 5 === 0
        : i % 10 === 0;
    const h = isMajor ? 58 : 38;
    ctx.lineWidth = isMajor ? 4 : 2.2;
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, h);
    ctx.stroke();

    if (isMajor) {
      ctx.fillText(String(i), x, h + 34);
    }
  }

  ctx.font = "bold 22px system-ui, sans-serif";
  ctx.fillStyle = "#1e3a8a";
  ctx.textAlign = "center";
  ctx.fillText(`VERNIER (${vernierDivisions} DIV)`, canvas.width / 2, canvas.height - 16);

  const tex = new THREE.CanvasTexture(canvas);
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  return tex;
}

export const VernierCallipers3D: React.FC<VernierCallipers3DProps> = ({
  mode,
  specimenId,
  dimensionKey,
  targetMm,
  jawOpeningMm,
  zeroErrorMm,
  config,
  isLocked,
  isInContact,
  highlightedPart,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [cameraPreset, setCameraPreset] = useState<"bench" | "scale">("bench");

  // Mutable live state ref read inside animation loop without recreating Three.js scene
  const liveRef = useRef({
    mode,
    specimenId,
    dimensionKey,
    targetMm,
    jawOpeningMm,
    zeroErrorMm,
    vernierDivisions: config.vernierDivisions,
    isLocked,
    isInContact,
    highlightedPart,
  });

  liveRef.current = {
    mode,
    specimenId,
    dimensionKey,
    targetMm,
    jawOpeningMm,
    zeroErrorMm,
    vernierDivisions: config.vernierDivisions,
    isLocked,
    isInContact,
    highlightedPart,
  };

  // Camera orbit ref
  const orbitRef = useRef({
    azimuth: 0.14,
    elevation: 0.22,
    distance: 10.6,
    targetAzimuth: 0.14,
    targetElevation: 0.22,
    targetDistance: 10.6,
    lookAtX: 2.6,
    lookAtY: 0.0,
    targetLookAtX: 2.6,
    targetLookAtY: 0.0,
    isDragging: false,
    lastX: 0,
    lastY: 0,
  });

  const vernierMatRef = useRef<THREE.MeshStandardMaterial | null>(null);

  // Update Vernier texture if config.vernierDivisions changes
  useEffect(() => {
    if (!vernierMatRef.current) return;
    const oldTex = vernierMatRef.current.map;
    vernierMatRef.current.map = createVernierScaleTexture(config.vernierDivisions);
    vernierMatRef.current.needsUpdate = true;
    oldTex?.dispose();
  }, [config.vernierDivisions]);

  // Smoothly frame camera when switching mode or preset
  useEffect(() => {
    if (cameraPreset === "scale") {
      const jawX = (jawOpeningMm * MM_TO_WORLD) - 2.2;
      orbitRef.current.targetAzimuth = 0.0;
      orbitRef.current.targetElevation = 0.04;
      orbitRef.current.targetDistance = 4.5;
      orbitRef.current.targetLookAtX = mode === "depth" ? 0 : jawX + 0.5;
      orbitRef.current.targetLookAtY = mode === "depth" ? 1.8 : 0.1;
    } else if (mode === "depth") {
      orbitRef.current.targetAzimuth = 0.35;
      orbitRef.current.targetElevation = 0.25;
      orbitRef.current.targetDistance = 12.2;
      orbitRef.current.targetLookAtX = 0.0;
      orbitRef.current.targetLookAtY = 0.6;
    } else if (mode === "internal") {
      orbitRef.current.targetAzimuth = 0.2;
      orbitRef.current.targetElevation = 0.26;
      orbitRef.current.targetDistance = 10.2;
      orbitRef.current.targetLookAtX = 1.4;
      orbitRef.current.targetLookAtY = 1.05;
    } else {
      orbitRef.current.targetAzimuth = 0.14;
      orbitRef.current.targetElevation = 0.22;
      orbitRef.current.targetDistance = 10.6;
      orbitRef.current.targetLookAtX = 1.9;
      orbitRef.current.targetLookAtY = -0.35;
    }
  }, [mode, cameraPreset, jawOpeningMm]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    // Scene setup
    const scene = new THREE.Scene();
    scene.background = new THREE.Color("#0f172a");
    scene.fog = new THREE.Fog("#0f172a", 24, 42);

    const camera = new THREE.PerspectiveCamera(
      36,
      Math.max(1, container.clientWidth) / Math.max(1, container.clientHeight),
      0.1,
      100
    );

    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    container.appendChild(renderer.domElement);

    // Studio Physics Lab Lighting
    const hemiLight = new THREE.HemisphereLight(0xf1f5f9, 0x334155, 1.1);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xffffff, 1.85);
    keyLight.position.set(6, 11, 9);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.near = 1;
    keyLight.shadow.camera.far = 35;
    keyLight.shadow.camera.left = -10;
    keyLight.shadow.camera.right = 10;
    keyLight.shadow.camera.top = 10;
    keyLight.shadow.camera.bottom = -10;
    keyLight.shadow.bias = -0.0005;
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0x93c5fd, 0.75);
    fillLight.position.set(-7, 4, 6);
    scene.add(fillLight);

    const rimLight = new THREE.DirectionalLight(0xfde68a, 0.45);
    rimLight.position.set(0, 6, -8);
    scene.add(rimLight);

    // Laboratory Bench Surface
    const benchGeo = new THREE.BoxGeometry(28, 0.4, 16);
    const benchMat = new THREE.MeshStandardMaterial({
      color: 0x1e293b,
      roughness: 0.78,
      metalness: 0.08,
    });
    const bench = new THREE.Mesh(benchGeo, benchMat);
    bench.position.set(1.5, -3.55, 0);
    bench.receiveShadow = true;
    scene.add(bench);

    // Subtle precision grid mat on bench
    const gridHelper = new THREE.GridHelper(20, 24, 0x334155, 0x1e293b);
    gridHelper.position.set(1.5, -3.34, 0);
    scene.add(gridHelper);

    // =========================================================================
    // MATERIALS (Separate clones per highlightable part for clean glow control)
    // =========================================================================
    const steelBase = {
      color: 0xd8e0e8,
      metalness: 0.86,
      roughness: 0.24,
    };
    const darkSteelBase = {
      color: 0x94a3b8,
      metalness: 0.88,
      roughness: 0.3,
    };

    const mainBeamMat = new THREE.MeshStandardMaterial({ ...steelBase });
    const mainScaleFaceMat = new THREE.MeshStandardMaterial({
      map: createMainScaleTexture(),
      metalness: 0.45,
      roughness: 0.35,
    });
    const fixedExtJawMat = new THREE.MeshStandardMaterial({ ...steelBase });
    const fixedIntJawMat = new THREE.MeshStandardMaterial({ ...steelBase });
    const movableExtJawMat = new THREE.MeshStandardMaterial({ ...steelBase });
    const movableIntJawMat = new THREE.MeshStandardMaterial({ ...steelBase });
    const carriageBodyMat = new THREE.MeshStandardMaterial({ ...darkSteelBase });
    const vernierFaceMat = new THREE.MeshStandardMaterial({
      map: createVernierScaleTexture(liveRef.current.vernierDivisions),
      metalness: 0.35,
      roughness: 0.38,
    });
    vernierMatRef.current = vernierFaceMat;

    const depthRodMat = new THREE.MeshStandardMaterial({
      color: 0xe2e8f0,
      metalness: 0.92,
      roughness: 0.16,
    });
    const lockingScrewMat = new THREE.MeshStandardMaterial({
      color: 0xd9a036,
      metalness: 0.86,
      roughness: 0.22,
    });
    const thumbKnobMat = new THREE.MeshStandardMaterial({
      color: 0x64748b,
      metalness: 0.85,
      roughness: 0.35,
    });

    // =========================================================================
    // VERNIER CALLIPERS MASTER GROUP (Origin x=0 is inner face of Fixed Jaw A)
    // =========================================================================
    const caliperPivot = new THREE.Group();
    scene.add(caliperPivot);

    const caliperRoot = new THREE.Group();
    // Center the caliper comfortably horizontally
    caliperRoot.position.set(-2.2, 0.2, 0);
    caliperPivot.add(caliperRoot);

    const beamLength = BEAM_TOTAL_MM * MM_TO_WORLD;
    const beamHeight = 0.72;
    const beamDepth = 0.16;

    // 1. Main Scale Beam
    const beamGeo = new THREE.BoxGeometry(beamLength, beamHeight, beamDepth);
    const beamMesh = new THREE.Mesh(beamGeo, mainBeamMat);
    beamMesh.position.set(beamLength / 2, 0, 0);
    beamMesh.castShadow = true;
    beamMesh.receiveShadow = true;
    caliperRoot.add(beamMesh);

    // Front etched Main Scale plate
    const msFaceGeo = new THREE.PlaneGeometry(beamLength, beamHeight * 0.94);
    const msFaceMesh = new THREE.Mesh(msFaceGeo, mainScaleFaceMat);
    msFaceMesh.position.set(beamLength / 2, 0, beamDepth / 2 + 0.004);
    caliperRoot.add(msFaceMesh);

    // 2. Fixed Lower External Jaw (A) — inner measuring face strictly at x = 0!
    const jawShapeA = new THREE.Shape();
    jawShapeA.moveTo(0, 0.36);
    jawShapeA.lineTo(-0.78, 0.36);
    jawShapeA.lineTo(-0.78, -1.65);
    jawShapeA.lineTo(-0.34, -2.55);
    jawShapeA.lineTo(0, -2.55);
    jawShapeA.closePath();

    const jawExtrudeSettings = {
      depth: 0.18,
      bevelEnabled: true,
      bevelSegments: 2,
      steps: 1,
      bevelSize: 0.015,
      bevelThickness: 0.015,
    };
    const fixedExtGeo = new THREE.ExtrudeGeometry(jawShapeA, jawExtrudeSettings);
    fixedExtGeo.translate(0, 0, -0.09);
    const fixedExtJaw = new THREE.Mesh(fixedExtGeo, fixedExtJawMat);
    fixedExtJaw.castShadow = true;
    caliperRoot.add(fixedExtJaw);

    // 3. Fixed Upper Internal Jaw (C) — outer measuring knife-edge strictly at x = 0!
    const intJawShapeC = new THREE.Shape();
    intJawShapeC.moveTo(0, 0.36);
    intJawShapeC.lineTo(-0.48, 0.36);
    intJawShapeC.lineTo(-0.48, 1.05);
    intJawShapeC.lineTo(-0.1, 1.72);
    intJawShapeC.lineTo(0, 1.72);
    intJawShapeC.closePath();

    const fixedIntGeo = new THREE.ExtrudeGeometry(intJawShapeC, {
      depth: 0.14,
      bevelEnabled: true,
      bevelSegments: 2,
      steps: 1,
      bevelSize: 0.01,
      bevelThickness: 0.01,
    });
    fixedIntGeo.translate(0, 0, -0.07);
    const fixedIntJaw = new THREE.Mesh(fixedIntGeo, fixedIntJawMat);
    fixedIntJaw.castShadow = true;
    caliperRoot.add(fixedIntJaw);

    // =========================================================================
    // SLIDING VERNIER CARRIAGE GROUP (translates along +X by jawOpeningMm * MM_TO_WORLD)
    // =========================================================================
    const sliderGroup = new THREE.Group();
    caliperRoot.add(sliderGroup);

    // Carriage sleeve wrapping the beam
    const carriageWidth = 1.65;
    const topSleeve = new THREE.Mesh(
      new THREE.BoxGeometry(carriageWidth, 0.24, 0.26),
      carriageBodyMat
    );
    topSleeve.position.set(carriageWidth / 2, 0.48, 0);
    topSleeve.castShadow = true;
    sliderGroup.add(topSleeve);

    const bottomSleeve = new THREE.Mesh(
      new THREE.BoxGeometry(carriageWidth, 0.34, 0.26),
      carriageBodyMat
    );
    bottomSleeve.position.set(carriageWidth / 2, -0.52, 0);
    bottomSleeve.castShadow = true;
    sliderGroup.add(bottomSleeve);

    // Back bridge connecting top & bottom sleeves
    const backBridge = new THREE.Mesh(
      new THREE.BoxGeometry(carriageWidth, 1.24, 0.06),
      carriageBodyMat
    );
    backBridge.position.set(carriageWidth / 2, -0.02, -0.12);
    sliderGroup.add(backBridge);

    // Vernier Scale Beveled Front Plate (aligned with x=0 at Vernier zero mark)
    const vernierSpan = 10 * MM_TO_WORLD * 1.18;
    const vernierPlate = new THREE.Mesh(
      new THREE.PlaneGeometry(vernierSpan, 0.32),
      vernierFaceMat
    );
    vernierPlate.position.set(vernierSpan / 2 - 0.05, -0.51, 0.136);
    sliderGroup.add(vernierPlate);

    // 4. Movable Lower External Jaw (B) — inner measuring face strictly at x = 0 (of sliderGroup)!
    const jawShapeB = new THREE.Shape();
    jawShapeB.moveTo(0, -0.36);
    jawShapeB.lineTo(0.76, -0.36);
    jawShapeB.lineTo(0.76, -1.65);
    jawShapeB.lineTo(0.32, -2.55);
    jawShapeB.lineTo(0, -2.55);
    jawShapeB.closePath();

    const movExtGeo = new THREE.ExtrudeGeometry(jawShapeB, jawExtrudeSettings);
    movExtGeo.translate(0, 0, -0.09);
    const movExtJaw = new THREE.Mesh(movExtGeo, movableExtJawMat);
    movExtJaw.castShadow = true;
    sliderGroup.add(movExtJaw);

    // 5. Movable Upper Internal Jaw (D) — outer measuring knife-edge strictly at x = 0 (of sliderGroup)!
    const intJawShapeD = new THREE.Shape();
    intJawShapeD.moveTo(0, 0.36);
    intJawShapeD.lineTo(0.48, 0.36);
    intJawShapeD.lineTo(0.48, 1.05);
    intJawShapeD.lineTo(0.1, 1.72);
    intJawShapeD.lineTo(0, 1.72);
    intJawShapeD.closePath();

    const movIntGeo = new THREE.ExtrudeGeometry(intJawShapeD, {
      depth: 0.14,
      bevelEnabled: true,
      bevelSegments: 2,
      steps: 1,
      bevelSize: 0.01,
      bevelThickness: 0.01,
    });
    movIntGeo.translate(0, 0, -0.07);
    const movIntJaw = new THREE.Mesh(movIntGeo, movableIntJawMat);
    movIntJaw.castShadow = true;
    sliderGroup.add(movIntJaw);

    // 6. Knurled Thumb Knob / Roller (P)
    const thumbRoller = new THREE.Mesh(
      new THREE.CylinderGeometry(0.16, 0.16, 0.18, 20),
      thumbKnobMat
    );
    thumbRoller.rotation.x = Math.PI / 2;
    thumbRoller.position.set(1.42, -0.78, 0.02);
    thumbRoller.castShadow = true;
    sliderGroup.add(thumbRoller);

    // 7. Locking Screw (S) on top of carriage
    const screwGroup = new THREE.Group();
    screwGroup.position.set(0.95, 0.72, 0);
    sliderGroup.add(screwGroup);

    const screwStem = new THREE.Mesh(
      new THREE.CylinderGeometry(0.06, 0.06, 0.28, 16),
      lockingScrewMat
    );
    screwGroup.add(screwStem);

    const screwHead = new THREE.Mesh(
      new THREE.CylinderGeometry(0.16, 0.16, 0.14, 18),
      lockingScrewMat
    );
    screwHead.position.y = 0.16;
    screwHead.castShadow = true;
    screwGroup.add(screwHead);

    // 8. Metallic Depth Rod / Strip (N) — flush with beam right end when jawOpeningMm === 0,
    // protrudes outward along +X by exact jawOpeningMm * MM_TO_WORLD!
    const depthRod = new THREE.Mesh(
      new THREE.BoxGeometry(beamLength, 0.12, 0.05),
      depthRodMat
    );
    depthRod.position.set(beamLength / 2, 0, -beamDepth / 2 - 0.035);
    depthRod.castShadow = true;
    sliderGroup.add(depthRod);

    // =========================================================================
    // SPECIMEN OBJECTS GROUP (Attached cleanly in caliperRoot frame for external/internal,
    // and bench frame for depth mode)
    // =========================================================================
    const specimenContainer = new THREE.Group();
    caliperRoot.add(specimenContainer);

    const depthVesselContainer = new THREE.Group();
    scene.add(depthVesselContainer);

    // Contact glow ring indicator
    const contactRingMat = new THREE.MeshBasicMaterial({
      color: 0x10b981,
      transparent: true,
      opacity: 0,
    });
    const contactIndicator = new THREE.Mesh(
      new THREE.RingGeometry(0.14, 0.21, 24),
      contactRingMat
    );
    caliperRoot.add(contactIndicator);

    let currentSpecSignature = "";

    function rebuildSpecimenMesh() {
      const { mode: m, specimenId: sid, dimensionKey: dKey, targetMm: tMm } = liveRef.current;
      const sig = `${m}|${sid}|${dKey}|${tMm}`;
      if (sig === currentSpecSignature) return;
      currentSpecSignature = sig;

      // Clear previous specimen meshes
      while (specimenContainer.children.length > 0) {
        const obj = specimenContainer.children.pop()!;
        specimenContainer.remove(obj);
      }
      while (depthVesselContainer.children.length > 0) {
        const obj = depthVesselContainer.children.pop()!;
        depthVesselContainer.remove(obj);
      }

      if (!sid || !tMm) return;
      const spec = LAB_SPECIMENS.find((s) => s.id === sid);
      if (!spec) return;

      const mat = new THREE.MeshStandardMaterial({
        color: new THREE.Color(spec.colorHex),
        metalness: spec.metalness,
        roughness: spec.roughness,
        transparent: !!spec.transparent,
        opacity: spec.transparent ? 0.42 : 1.0,
        side: spec.shape === "hollow_cylinder" ? THREE.DoubleSide : THREE.FrontSide,
      });

      const targetW = tMm * MM_TO_WORLD;

      if (m === "external") {
        if (spec.shape === "sphere") {
          const r = targetW / 2;
          const sphere = new THREE.Mesh(new THREE.SphereGeometry(r, 36, 36), mat);
          sphere.position.set(r, -1.52, 0);
          sphere.castShadow = true;
          specimenContainer.add(sphere);

          // Tiny brass suspension loop on top of pendulum bob
          const loop = new THREE.Mesh(
            new THREE.TorusGeometry(0.11, 0.025, 10, 20),
            mat
          );
          loop.position.set(r, -1.52 + r + 0.08, 0);
          specimenContainer.add(loop);
        } else if (spec.shape === "cylinder") {
          const r = targetW / 2;
          const h = (spec.dimensionsMm.height ?? 38) * MM_TO_WORLD * 0.55;
          const cyl = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, 36), mat);
          cyl.position.set(r, -1.52, 0);
          cyl.castShadow = true;
          specimenContainer.add(cyl);
        } else if (spec.shape === "block") {
          const lW = (spec.dimensionsMm.length ?? 42.3) * MM_TO_WORLD;
          const bW = (spec.dimensionsMm.breadth ?? 26.8) * MM_TO_WORLD;
          const hW = (spec.dimensionsMm.height ?? 15.4) * MM_TO_WORLD;
          // Orient so the currently measured dimension aligns strictly along X (between jaws A & B!)
          let sx = targetW;
          let sy = bW;
          let sz = hW;
          if (dKey === "breadth") {
            sx = targetW;
            sy = hW;
            sz = lW * 0.6;
          } else if (dKey === "height") {
            sx = targetW;
            sy = bW * 0.7;
            sz = lW * 0.55;
          } else {
            sx = targetW;
            sy = Math.min(bW * 0.65, 1.65);
            sz = hW;
          }
          const box = new THREE.Mesh(new THREE.BoxGeometry(sx, sy, sz), mat);
          box.position.set(sx / 2, -1.52, 0);
          box.castShadow = true;
          specimenContainer.add(box);
        }
      } else if (m === "internal") {
        // Hollow cylindrical vessel suspended around upper internal jaws C & D!
        // Open front cutaway arc so student clearly sees inner jaws contacting inner wall!
        const innerR = targetW / 2;
        const wall = 0.14;
        const vesselH = (spec.dimensionsMm.internal_depth ?? 48) * MM_TO_WORLD * 0.52;

        // Back 240° wall so inner jaws remain visible from front camera
        const outerWall = new THREE.Mesh(
          new THREE.CylinderGeometry(innerR + wall, innerR + wall, vesselH, 40, 1, true, Math.PI * 0.35, Math.PI * 1.3),
          mat
        );
        const innerWall = new THREE.Mesh(
          new THREE.CylinderGeometry(innerR, innerR, vesselH, 40, 1, true, Math.PI * 0.35, Math.PI * 1.3),
          mat
        );
        const rimRing = new THREE.Mesh(
          new THREE.RingGeometry(innerR, innerR + wall, 40),
          mat
        );
        rimRing.rotation.x = Math.PI / 2;
        rimRing.position.y = vesselH / 2;

        const baseDisc = new THREE.Mesh(
          new THREE.CylinderGeometry(innerR + wall, innerR + wall, 0.12, 40),
          mat
        );
        baseDisc.position.y = vesselH / 2 + 0.06;

        const vesselGroup = new THREE.Group();
        vesselGroup.add(outerWall, innerWall, rimRing, baseDisc);
        // Align left inner wall to x = 0 (Fixed Jaw C outer knife-edge) so right inner wall sits at x = targetW!
        vesselGroup.position.set(innerR, 1.35 + vesselH * 0.25, 0);
        specimenContainer.add(vesselGroup);
      } else if (m === "depth") {
        // Upright hollow beaker sitting squarely on the lab bench;
        // Caliper rotates vertically so its tail end rests on the beaker rim and depth rod descends inside!
        const innerR = ((spec.dimensionsMm.internal_diameter ?? 34) * MM_TO_WORLD) / 2;
        const innerDepthW = targetW;
        const wall = 0.14;
        const baseThick = 0.16;

        const beakerGroup = new THREE.Group();
        const wallMat = new THREE.MeshStandardMaterial({
          color: new THREE.Color(spec.colorHex),
          metalness: spec.metalness,
          roughness: spec.roughness,
          transparent: true,
          opacity: spec.transparent ? 0.34 : 0.72,
          side: THREE.DoubleSide,
        });

        // Translucent front-cutaway wall so student sees the depth rod tip touch the floor!
        const cylWall = new THREE.Mesh(
          new THREE.CylinderGeometry(innerR + wall, innerR + wall, innerDepthW, 44, 1, true),
          wallMat
        );
        cylWall.position.y = innerDepthW / 2;

        const baseFloor = new THREE.Mesh(
          new THREE.CylinderGeometry(innerR + wall, innerR + wall, baseThick, 44),
          new THREE.MeshStandardMaterial({
            color: new THREE.Color(spec.colorHex),
            metalness: spec.metalness,
            roughness: 0.3,
          })
        );
        baseFloor.position.y = -baseThick / 2;
        baseFloor.receiveShadow = true;

        // Top rim highlight ring
        const rimTorus = new THREE.Mesh(
          new THREE.TorusGeometry(innerR + wall * 0.5, 0.055, 12, 44),
          new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.4, roughness: 0.2 })
        );
        rimTorus.rotation.x = Math.PI / 2;
        rimTorus.position.y = innerDepthW;

        beakerGroup.add(cylWall, baseFloor, rimTorus);
        // Position inner floor at y = -3.18 (just above bench surface y = -3.35)
        beakerGroup.position.set(0, -3.18, 0);
        depthVesselContainer.add(beakerGroup);
      }
    }

    // Highlight helper
    const partMaterialMap: Record<CaliperPartId, THREE.MeshStandardMaterial[]> = {
      main_scale: [mainBeamMat, mainScaleFaceMat],
      vernier_scale: [vernierFaceMat, carriageBodyMat],
      fixed_jaw: [fixedExtJawMat, fixedIntJawMat],
      movable_jaw: [movableExtJawMat, movableIntJawMat],
      external_jaws: [fixedExtJawMat, movableExtJawMat],
      internal_jaws: [fixedIntJawMat, movableIntJawMat],
      depth_rod: [depthRodMat],
      locking_screw: [lockingScrewMat],
      thumb_knob: [thumbKnobMat],
    };

    const allMaterials = [
      mainBeamMat,
      mainScaleFaceMat,
      fixedExtJawMat,
      fixedIntJawMat,
      movableExtJawMat,
      movableIntJawMat,
      carriageBodyMat,
      vernierFaceMat,
      depthRodMat,
      lockingScrewMat,
      thumbKnobMat,
    ];

    // Pointer & Wheel orbit handlers
    const domEl = renderer.domElement;
    const onPointerDown = (e: PointerEvent) => {
      orbitRef.current.isDragging = true;
      orbitRef.current.lastX = e.clientX;
      orbitRef.current.lastY = e.clientY;
      domEl.setPointerCapture(e.pointerId);
    };
    const onPointerMove = (e: PointerEvent) => {
      if (!orbitRef.current.isDragging) return;
      const dx = e.clientX - orbitRef.current.lastX;
      const dy = e.clientY - orbitRef.current.lastY;
      orbitRef.current.lastX = e.clientX;
      orbitRef.current.lastY = e.clientY;
      orbitRef.current.targetAzimuth = Math.max(
        -1.2,
        Math.min(1.2, orbitRef.current.targetAzimuth - dx * 0.006)
      );
      orbitRef.current.targetElevation = Math.max(
        -0.35,
        Math.min(0.95, orbitRef.current.targetElevation + dy * 0.006)
      );
    };
    const onPointerUp = (e: PointerEvent) => {
      orbitRef.current.isDragging = false;
      if (domEl.hasPointerCapture(e.pointerId)) {
        domEl.releasePointerCapture(e.pointerId);
      }
    };
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      orbitRef.current.targetDistance = Math.max(
        3.6,
        Math.min(18, orbitRef.current.targetDistance + e.deltaY * 0.005)
      );
    };

    domEl.addEventListener("pointerdown", onPointerDown);
    domEl.addEventListener("pointermove", onPointerMove);
    domEl.addEventListener("pointerup", onPointerUp);
    domEl.addEventListener("wheel", onWheel, { passive: false });

    // ResizeObserver for responsive container
    const resizeObserver = new ResizeObserver(() => {
      if (!container) return;
      const w = Math.max(1, container.clientWidth);
      const h = Math.max(1, container.clientHeight);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    });
    resizeObserver.observe(container);

    // Animation loop
    let animId = 0;
    let currentJawX = liveRef.current.jawOpeningMm * MM_TO_WORLD;
    let currentRotZ = 0;
    let currentPivotY = 0;
    let currentPivotX = 0;
    let clock = 0;

    const animate = () => {
      animId = requestAnimationFrame(animate);
      clock += 0.04;

      rebuildSpecimenMesh();

      const {
        mode: m,
        targetMm: tMm,
        jawOpeningMm: jMm,
        isLocked: locked,
        isInContact: contact,
        highlightedPart: hiPart,
      } = liveRef.current;

      // Smooth jaw translation
      const targetJawX = jMm * MM_TO_WORLD;
      currentJawX += (targetJawX - currentJawX) * 0.22;
      sliderGroup.position.x = currentJawX;

      // Smooth vertical orientation in Depth Mode so tail end rests directly on beaker rim!
      const isDepth = m === "depth";
      const desiredRotZ = isDepth ? -Math.PI / 2 : 0;
      const beakerRimY = -3.18 + (tMm ?? 48) * MM_TO_WORLD;
      // When caliperRoot is rotated by -PI/2 around Z, beam right end (x = beamLength - 2.2) sits at y = -(beamLength - 2.2)!
      // So to place beam tail end right at y = beakerRimY:
      const desiredPivotY = isDepth ? beakerRimY + (beamLength - 2.2) : 0;
      const desiredPivotX = isDepth ? -0.2 : 0;

      currentRotZ += (desiredRotZ - currentRotZ) * 0.14;
      currentPivotY += (desiredPivotY - currentPivotY) * 0.14;
      currentPivotX += (desiredPivotX - currentPivotX) * 0.14;

      caliperPivot.rotation.z = currentRotZ;
      caliperPivot.position.set(currentPivotX, currentPivotY, 0);

      // Animate Locking Screw (lowers slightly & rotates when clamped)
      const targetScrewY = locked ? 0.64 : 0.74;
      screwGroup.position.y += (targetScrewY - screwGroup.position.y) * 0.22;
      screwGroup.rotation.y += ((locked ? Math.PI : 0) - screwGroup.rotation.y) * 0.22;

      // Emissive highlight for guided mode / part inspection
      for (const mat of allMaterials) {
        mat.emissive.setHex(0x000000);
        mat.emissiveIntensity = 0;
      }
      if (hiPart && partMaterialMap[hiPart]) {
        const pulse = 0.35 + 0.25 * Math.sin(clock * 2.2);
        for (const mat of partMaterialMap[hiPart]) {
          mat.emissive.setHex(0x38bdf8);
          mat.emissiveIntensity = pulse;
        }
      } else if (locked) {
        lockingScrewMat.emissive.setHex(0xf59e0b);
        lockingScrewMat.emissiveIntensity = 0.35;
      }

      // Contact indicator pulse at exact touch point
      if (contact && tMm) {
        contactRingMat.opacity = 0.7 + 0.25 * Math.sin(clock * 3);
        if (m === "external") {
          contactIndicator.position.set(currentJawX, -1.52, 0.2);
        } else if (m === "internal") {
          contactIndicator.position.set(currentJawX, 1.48, 0.15);
        } else {
          contactIndicator.position.set(beamLength + currentJawX, 0, 0.1);
        }
      } else {
        contactRingMat.opacity = 0;
      }

      // Smooth orbit camera damping
      const orb = orbitRef.current;
      orb.azimuth += (orb.targetAzimuth - orb.azimuth) * 0.12;
      orb.elevation += (orb.targetElevation - orb.elevation) * 0.12;
      orb.distance += (orb.targetDistance - orb.distance) * 0.12;
      orb.lookAtX += (orb.targetLookAtX - orb.lookAtX) * 0.12;
      orb.lookAtY += (orb.targetLookAtY - orb.lookAtY) * 0.12;

      const camX = orb.lookAtX + orb.distance * Math.sin(orb.azimuth) * Math.cos(orb.elevation);
      const camY = orb.lookAtY + orb.distance * Math.sin(orb.elevation);
      const camZ = orb.distance * Math.cos(orb.azimuth) * Math.cos(orb.elevation);

      camera.position.set(camX, camY, camZ);
      camera.lookAt(orb.lookAtX, orb.lookAtY, 0);

      renderer.render(scene, camera);
    };

    animate();

    return () => {
      cancelAnimationFrame(animId);
      resizeObserver.disconnect();
      domEl.removeEventListener("pointerdown", onPointerDown);
      domEl.removeEventListener("pointermove", onPointerMove);
      domEl.removeEventListener("pointerup", onPointerUp);
      domEl.removeEventListener("wheel", onWheel);
      renderer.dispose();
      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  const handleZoom = (delta: number) => {
    orbitRef.current.targetDistance = Math.max(
      3.6,
      Math.min(18, orbitRef.current.targetDistance + delta)
    );
  };

  const handleResetView = () => {
    setCameraPreset("bench");
    orbitRef.current.targetAzimuth = mode === "depth" ? 0.35 : 0.14;
    orbitRef.current.targetElevation = mode === "depth" ? 0.25 : 0.22;
    orbitRef.current.targetDistance = mode === "depth" ? 12.2 : 10.6;
  };

  return (
    <div className="relative w-full h-[320px] sm:h-[380px] lg:h-[420px] rounded-2xl overflow-hidden bg-slate-950 border border-slate-800 shadow-sm select-none">
      {/* 3D Canvas Mount */}
      <div ref={containerRef} className="w-full h-full cursor-grab active:cursor-grabbing" />

      {/* Top-Left Live Status Badges */}
      <div className="absolute top-3 left-3 flex flex-wrap items-center gap-1.5 pointer-events-none">
        <span className="px-2.5 py-1 rounded-lg bg-slate-900/85 backdrop-blur-md border border-slate-700 text-[11px] font-black text-sky-300 uppercase tracking-wide">
          {mode === "external"
            ? "Mode A: External Jaws (A, B)"
            : mode === "internal"
            ? "Mode B: Internal Jaws (C, D)"
            : "Mode C: Depth Rod (N)"}
        </span>

        {isInContact && (
          <span className="px-2.5 py-1 rounded-lg bg-emerald-500/90 text-white text-[11px] font-black flex items-center gap-1 shadow-xs">
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>Gentle Contact!</span>
          </span>
        )}

        <span
          className={`px-2.5 py-1 rounded-lg text-[11px] font-bold flex items-center gap-1 border backdrop-blur-md ${
            isLocked
              ? "bg-amber-500/20 border-amber-400/50 text-amber-300"
              : "bg-slate-900/75 border-slate-700 text-slate-300"
          }`}
        >
          {isLocked ? <Lock className="w-3 h-3" /> : <Unlock className="w-3 h-3" />}
          <span>{isLocked ? "Screw S Locked" : "Screw S Unlocked"}</span>
        </span>
      </div>

      {/* Bottom-Left Hint */}
      <div className="absolute bottom-3 left-3 hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-900/75 backdrop-blur-md border border-slate-700/80 text-[11px] text-slate-300 pointer-events-none">
        <Move className="w-3 h-3 text-sky-400" />
        <span>Drag to orbit 3D apparatus • Scroll to zoom</span>
      </div>

      {/* Bottom-Right Camera Controls */}
      <div className="absolute bottom-3 right-3 flex items-center gap-1.5">
        <button
          type="button"
          onClick={() => setCameraPreset((p) => (p === "scale" ? "bench" : "scale"))}
          className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold flex items-center gap-1 border cursor-pointer transition-colors ${
            cameraPreset === "scale"
              ? "bg-sky-500 text-white border-sky-400"
              : "bg-slate-900/85 hover:bg-slate-800 text-slate-200 border-slate-700"
          }`}
          title="Focus on Vernier scale"
        >
          <Eye className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">{cameraPreset === "scale" ? "Bench View" : "Inspect Scale"}</span>
        </button>

        <button
          type="button"
          onClick={() => handleZoom(-1.4)}
          className="p-1.5 rounded-lg bg-slate-900/85 hover:bg-slate-800 text-slate-200 border border-slate-700 cursor-pointer"
          aria-label="Zoom in 3D view"
          title="Zoom In"
        >
          <ZoomIn className="w-4 h-4" />
        </button>

        <button
          type="button"
          onClick={() => handleZoom(1.4)}
          className="p-1.5 rounded-lg bg-slate-900/85 hover:bg-slate-800 text-slate-200 border border-slate-700 cursor-pointer"
          aria-label="Zoom out 3D view"
          title="Zoom Out"
        >
          <ZoomOut className="w-4 h-4" />
        </button>

        <button
          type="button"
          onClick={handleResetView}
          className="p-1.5 rounded-lg bg-slate-900/85 hover:bg-slate-800 text-slate-200 border border-slate-700 cursor-pointer"
          aria-label="Reset 3D camera"
          title="Reset Camera"
        >
          <RotateCcw className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
