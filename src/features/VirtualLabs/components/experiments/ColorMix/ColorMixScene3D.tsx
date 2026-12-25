import React, { useEffect, useRef } from "react";
import * as THREE from "three";
import gsap from "gsap";
import { PaletteColor, BeakerCapacity, BEAKER_CAPACITY_OPTIONS } from "./ColorDefinitions";
import { sounds } from "../../../utils/soundEffects";

interface ColorMixScene3DProps {
  fillCount: number;
  capacity: BeakerCapacity;
  isFull: boolean;
  currentThreeColor: [number, number, number];
  targetThreeColor?: [number, number, number];
  isPouring: boolean;
  pouringColor: PaletteColor | null;
  onPourFinish: () => void;
  onReset: () => void;
  onBeakerDrop?: (color: PaletteColor) => void;
  onCapacityChange?: (cap: BeakerCapacity) => void;
}

// Draw dynamic laboratory borosilicate measurement markings onto CanvasTexture in solid black
// Perfectly matching authentic Pyrex / Schott Duran lab beaker design from reference image:
// - Left side: bold capacity label (e.g. "250ml")
// - Right side: vertical ladder with major numbered ticks (e.g. 50, 100, 150, 200, 250)
// - Top line: extended with "250" and "APPROX" directly underneath
// - Intermediary unnumbered half-ticks
function drawGraduationCanvas(capacity: BeakerCapacity): HTMLCanvasElement {
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 1024;
  const ctx = canvas.getContext("2d");
  if (!ctx) return canvas;

  ctx.clearRect(0, 0, 1024, 1024);

  // Crisp black ceramic ink styling
  ctx.fillStyle = "#000000";
  ctx.strokeStyle = "#000000";
  ctx.lineCap = "square";

  // Helper to map fraction (0 to 1) to canvas Y
  // 3D: base at 0.18, max graduation at 1.88, total height 2.5
  // Canvas Y = 1024 * (1 - (0.18 + fraction * 1.70) / 2.5)
  const fractionToCanvasY = (f: number) => {
    const y3d = 0.18 + f * 1.70;
    return 1024 * (1 - y3d / 2.5);
  };

  interface GraduationSpec {
    fraction: number;
    value?: number | string;
    isTop?: boolean;
    isMajor: boolean;
  }
  const marks: GraduationSpec[] = [];

  if (capacity === 50) {
    for (let ml = 10; ml <= 50; ml += 5) {
      const isTop = ml === 50;
      const isMajor = ml % 10 === 0;
      marks.push({ fraction: ml / 50, value: isMajor ? ml : undefined, isTop, isMajor });
    }
  } else if (capacity === 100) {
    for (let ml = 20; ml <= 100; ml += 10) {
      const isTop = ml === 100;
      const isMajor = ml % 20 === 0;
      marks.push({ fraction: ml / 100, value: isMajor ? ml : undefined, isTop, isMajor });
    }
  } else if (capacity === 250) {
    // 50, 75, 100, 125, 150, 175, 200, 225, 250 (Lowest mark is 50, exactly matching reference image)
    for (let ml = 50; ml <= 250; ml += 25) {
      const isTop = ml === 250;
      const isMajor = ml % 50 === 0;
      marks.push({ fraction: ml / 250, value: isMajor ? ml : undefined, isTop, isMajor });
    }
  } else if (capacity === 500) {
    for (let ml = 100; ml <= 500; ml += 50) {
      const isTop = ml === 500;
      const isMajor = ml % 100 === 0;
      marks.push({ fraction: ml / 500, value: isMajor ? ml : undefined, isTop, isMajor });
    }
  } else {
    // Infinity Beaker (Starts at 50, no line underneath 50)
    [
      { ml: 50, major: true },
      { ml: 75, major: false },
      { ml: 100, major: true },
      { ml: 125, major: false },
      { ml: 150, major: true },
      { ml: 175, major: false },
      { ml: 200, major: true },
      { ml: 225, major: false },
      { ml: 250, major: true, top: true },
    ].forEach((item) => {
      marks.push({
        fraction: item.ml / 250,
        value: item.major ? (item.top ? "∞" : item.ml) : undefined,
        isTop: item.top,
        isMajor: item.major,
      });
    });
  }

  // 1. Vertical ruler line: runs exactly between top tick and bottom tick
  const topMark = marks.find((m) => m.isTop) || marks[marks.length - 1];
  const bottomMark = marks[0];
  const topY = fractionToCanvasY(topMark?.fraction || 1.0);
  const bottomY = fractionToCanvasY(bottomMark?.fraction || 0.2);

  const rulerX = 480;
  ctx.beginPath();
  ctx.lineWidth = 4.5;
  ctx.strokeStyle = "#000000";
  ctx.moveTo(rulerX, topY);
  ctx.lineTo(rulerX, bottomY);
  ctx.stroke();

  // 2. Horizontal tick marks & Numbers (Matching reference image)
  marks.forEach((m) => {
    const y = fractionToCanvasY(m.fraction);

    if (m.isTop) {
      // Top tick: extends left across the vertical line and rightwards towards the number
      ctx.beginPath();
      ctx.lineWidth = 4.5;
      ctx.strokeStyle = "#000000";
      ctx.moveTo(rulerX - 45, y);
      ctx.lineTo(rulerX + 180, y);
      ctx.stroke();

      // Top number: e.g. "250"
      ctx.fillStyle = "#000000";
      ctx.font = "bold 52px Inter, -apple-system, sans-serif";
      ctx.textAlign = "left";
      ctx.textBaseline = "middle";
      ctx.fillText(String(m.value), rulerX + 195, y);

      // "APPROX" directly underneath the top number
      ctx.font = "bold 20px Inter, -apple-system, sans-serif";
      ctx.fillStyle = "#000000";
      ctx.fillText("APPROX", rulerX + 195, y + 32);
    } else if (m.isMajor) {
      // Major numbered tick
      ctx.beginPath();
      ctx.lineWidth = 4.5;
      ctx.strokeStyle = "#000000";
      ctx.moveTo(rulerX, y);
      ctx.lineTo(rulerX + 180, y);
      ctx.stroke();

      // Number e.g. "200", "150", "100", "50"
      ctx.fillStyle = "#000000";
      ctx.font = "bold 52px Inter, -apple-system, sans-serif";
      ctx.textAlign = "left";
      ctx.textBaseline = "middle";
      ctx.fillText(String(m.value), rulerX + 195, y);
    } else {
      // Minor unnumbered tick
      ctx.beginPath();
      ctx.lineWidth = 3.5;
      ctx.strokeStyle = "#000000";
      ctx.moveTo(rulerX, y);
      ctx.lineTo(rulerX + 105, y);
      ctx.stroke();
    }
  });

  // 3. Large Left Side Capacity Text: e.g. "250ml" (Matching reference photo)
  const leftCapacityText = capacity === "infinity" ? "∞ml" : `${capacity}ml`;
  const midY = fractionToCanvasY(0.48); // positioned vertically around 40-50% height
  ctx.fillStyle = "#000000";
  ctx.font = "bold 56px Inter, -apple-system, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(leftCapacityText, 240, midY);

  return canvas;
}

// Compute accurate 3D liquid column height based on count & capacity
const computeLiquidHeight = (count: number, cap: BeakerCapacity): number => {
  if (count === 0) return 0;
  if (cap === "infinity") {
    const f = 1 - Math.exp(-count * 0.08);
    return 0.12 + f * 1.70;
  }
  const currentVol = count * 10;
  const f = Math.min(currentVol / cap, 1.0);
  return 0.12 + f * 1.70;
};

export const ColorMixScene3D: React.FC<ColorMixScene3DProps> = ({
  fillCount,
  capacity,
  isFull,
  currentThreeColor,
  targetThreeColor,
  isPouring,
  pouringColor,
  onPourFinish,
  onReset,
  onBeakerDrop,
  onCapacityChange,
}) => {
  const mountRef = useRef<HTMLDivElement>(null);

  // References for mutable Three.js animation
  const sceneRef = useRef<THREE.Scene | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const animFrameRef = useRef<number | null>(null);

  // 3D Objects
  const beakerGroupRef = useRef<THREE.Group | null>(null);
  const markingsMatRef = useRef<THREE.MeshBasicMaterial | null>(null);
  const liquidMeshRef = useRef<THREE.Mesh | null>(null);
  const liquidMeniscusRef = useRef<THREE.Mesh | null>(null);
  const liquidEdgeRef = useRef<THREE.Mesh | null>(null);
  const swirlParticlesRef = useRef<THREE.Points | null>(null);
  const dropperGroupRef = useRef<THREE.Group | null>(null);
  const dropperLiquidRef = useRef<THREE.Mesh | null>(null);
  const dropperBulbRef = useRef<THREE.Mesh | null>(null);
  const fluidJetRef = useRef<THREE.Mesh | null>(null);
  const splashRingsRef = useRef<THREE.Mesh[]>([]);
  const dropParticlesRef = useRef<THREE.Mesh[]>([]);

  // Target liquid fill height dynamically calculated from volume
  const targetFillHeight = computeLiquidHeight(fillCount, capacity);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth || 800;
    const height = container.clientHeight || 520;

    // 1. Scene & Camera Setup (Centered comfortably on Beaker with generous top/bottom clearance)
    const scene = new THREE.Scene();
    sceneRef.current = scene;

    const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 50);
    // Positioned so the beaker (from y=0 to y=2.5) has ample breathing room and never cuts off
    camera.position.set(0, 1.3, 6.6);
    camera.lookAt(0, 1.25, 0);
    cameraRef.current = camera;

    // 2. High-performance Antialiased WebGL Renderer
    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: "high-performance",
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;
    container.appendChild(renderer.domElement);
    rendererRef.current = renderer;

    // 3. Studio Laboratory Lighting Setup (Crisp, High-CRI Optical Lighting)
    const ambientLight = new THREE.AmbientLight(0xffffff, 1.4);
    scene.add(ambientLight);

    // Key Light for bright crystal reflections
    const keyLight = new THREE.DirectionalLight(0xffffff, 2.2);
    keyLight.position.set(3.5, 7.0, 4.5);
    scene.add(keyLight);

    // Fill Light for balanced soft illumination
    const fillLight = new THREE.DirectionalLight(0xf8fafc, 1.2);
    fillLight.position.set(-4.5, 3.5, 3.5);
    scene.add(fillLight);

    // Rim specular light for glass edge highlights
    const rimLight = new THREE.DirectionalLight(0x93c5fd, 1.4);
    rimLight.position.set(0.0, 4.5, -3.5);
    scene.add(rimLight);

    // Overhead point light for liquid luminosity
    const pointLight = new THREE.PointLight(0xffffff, 0.8, 8);
    pointLight.position.set(0, 3.6, 0.5);
    scene.add(pointLight);

    // 4. Realistic Borosilicate Glass Beaker - ONLY BEAKER (NO PLATE / NO TABLE / NO SHADOWS)
    const beakerGroup = new THREE.Group();
    beakerGroup.position.set(0, 0, 0);
    beakerGroupRef.current = beakerGroup;

    // Optical Borosilicate Glass Material
    const glassMaterial = new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      transmission: 0.85,
      opacity: 0.35,
      transparent: true,
      roughness: 0.04,
      metalness: 0.0,
      ior: 1.5,
      thickness: 0.25,
      specularIntensity: 1.0,
      specularColor: new THREE.Color(0xffffff),
      clearcoat: 1.0,
      clearcoatRoughness: 0.02,
      depthWrite: false,
      side: THREE.DoubleSide,
    });

    // Glass Beaker Cylinder Body
    const beakerGeo = new THREE.CylinderGeometry(1.24, 1.16, 2.5, 48, 1, true);
    const beakerOuter = new THREE.Mesh(beakerGeo, glassMaterial);
    beakerOuter.position.set(0, 1.25, 0);
    beakerOuter.renderOrder = 10;
    beakerGroup.add(beakerOuter);

    // Solid Glass Base
    const beakerBaseGeo = new THREE.CylinderGeometry(1.16, 1.16, 0.1, 48);
    const beakerBase = new THREE.Mesh(beakerBaseGeo, glassMaterial);
    beakerBase.position.set(0, 0.05, 0);
    beakerBase.renderOrder = 9;
    beakerGroup.add(beakerBase);

    // Curved Polished Glass Rim Lip
    const rimGeo = new THREE.TorusGeometry(1.24, 0.045, 16, 48);
    const rim = new THREE.Mesh(rimGeo, glassMaterial);
    rim.rotation.x = Math.PI / 2;
    rim.position.set(0, 2.5, 0);
    rim.renderOrder = 11;
    beakerGroup.add(rim);

    // Realistic Beaker Pour Spout on top-left lip (Matching reference image)
    const spoutGeo = new THREE.CylinderGeometry(0.18, 0.04, 0.26, 16, 1, true, -Math.PI * 0.5, Math.PI);
    const spout = new THREE.Mesh(spoutGeo, glassMaterial);
    spout.position.set(-1.26, 2.51, 0.24);
    spout.rotation.set(0.35, 0.45, -0.65);
    spout.renderOrder = 11;
    beakerGroup.add(spout);

    // Dynamic High-Resolution Borosilicate Enamel Measurement Scale (Matching Reference Image)
    const canvas = drawGraduationCanvas(capacity);
    const markingsTexture = new THREE.CanvasTexture(canvas);
    markingsTexture.minFilter = THREE.LinearFilter;
    markingsTexture.magFilter = THREE.LinearFilter;
    markingsTexture.needsUpdate = true;

    const markingsMat = new THREE.MeshBasicMaterial({
      map: markingsTexture,
      transparent: true,
      opacity: 1.0,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    markingsMatRef.current = markingsMat;

    // Curved enamel decal sitting directly on the outside face across the front face
    const markingsGeo = new THREE.CylinderGeometry(
      1.246,
      1.166,
      2.5,
      48,
      1,
      true,
      -0.38 * Math.PI,
      0.76 * Math.PI
    );
    const markingsMesh = new THREE.Mesh(markingsGeo, markingsMat);
    markingsMesh.position.set(0, 1.25, 0);
    markingsMesh.rotation.y = 0;
    markingsMesh.renderOrder = 20;
    beakerGroup.add(markingsMesh);

    // 5. Dynamic Rich Colored Liquid inside Beaker
    const initialLiquidColor = new THREE.Color(
      currentThreeColor[0],
      currentThreeColor[1],
      currentThreeColor[2]
    );

    // Cylinder liquid body anchored from base (y=0 is base of cylinder)
    const liquidGeo = new THREE.CylinderGeometry(1.12, 1.12, 1.0, 48);
    liquidGeo.translate(0, 0.5, 0);

    const isInitialEmpty = fillCount === 0;
    const liquidMat = new THREE.MeshStandardMaterial({
      color: initialLiquidColor,
      roughness: 0.12,
      metalness: 0.03,
      transparent: true,
      opacity: 0.92,
      depthWrite: true,
    });

    const liquidMesh = new THREE.Mesh(liquidGeo, liquidMat);
    liquidMesh.position.set(0, 0.06, 0);
    liquidMesh.scale.set(1, targetFillHeight, 1);
    liquidMesh.renderOrder = 1;
    liquidMesh.visible = !isInitialEmpty;
    beakerGroup.add(liquidMesh);
    liquidMeshRef.current = liquidMesh;

    // Liquid Top Meniscus (Reflective Water Surface)
    const meniscusGeo = new THREE.CircleGeometry(1.12, 48);
    const meniscusMat = new THREE.MeshStandardMaterial({
      color: initialLiquidColor,
      roughness: 0.08,
      metalness: 0.05,
      transparent: true,
      opacity: 0.94,
      depthWrite: true,
      side: THREE.DoubleSide,
    });
    const meniscusMesh = new THREE.Mesh(meniscusGeo, meniscusMat);
    meniscusMesh.rotation.x = -Math.PI / 2;
    meniscusMesh.position.set(0, 0.06 + targetFillHeight, 0);
    meniscusMesh.renderOrder = 2;
    meniscusMesh.visible = !isInitialEmpty;
    beakerGroup.add(meniscusMesh);
    liquidMeniscusRef.current = meniscusMesh;

    // Meniscus Capillary Edge (Fine ring where liquid meets glass)
    const edgeGeo = new THREE.TorusGeometry(1.12, 0.016, 12, 48);
    const edgeMat = new THREE.MeshStandardMaterial({
      color: initialLiquidColor,
      roughness: 0.1,
      transparent: true,
      opacity: 0.8,
      depthWrite: false,
    });
    const edgeMesh = new THREE.Mesh(edgeGeo, edgeMat);
    edgeMesh.rotation.x = Math.PI / 2;
    edgeMesh.position.set(0, 0.06 + targetFillHeight, 0);
    edgeMesh.renderOrder = 3;
    edgeMesh.visible = !isInitialEmpty;
    beakerGroup.add(edgeMesh);
    liquidEdgeRef.current = edgeMesh;

    // Expanding Surface Ripple Rings (triggered on pouring drops)
    const splashRings: THREE.Mesh[] = [];
    for (let i = 0; i < 3; i++) {
      const ringGeo = new THREE.RingGeometry(0.04, 0.08, 32);
      const ringMat = new THREE.MeshBasicMaterial({
        color: 0xffffff,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.0,
        depthWrite: false,
      });
      const ring = new THREE.Mesh(ringGeo, ringMat);
      ring.rotation.x = -Math.PI / 2;
      ring.position.set(0, 0.065 + targetFillHeight, 0);
      ring.renderOrder = 4;
      beakerGroup.add(ring);
      splashRings.push(ring);
    }
    splashRingsRef.current = splashRings;

    // Microscopic Effervescent Sparkling Bubbles inside liquid
    const swirlCount = 45;
    const swirlGeo = new THREE.BufferGeometry();
    const swirlPositions = new Float32Array(swirlCount * 3);
    for (let i = 0; i < swirlCount; i++) {
      swirlPositions[i * 3] = (Math.random() - 0.5) * 1.5;
      swirlPositions[i * 3 + 1] = Math.random() * 1.4;
      swirlPositions[i * 3 + 2] = (Math.random() - 0.5) * 1.5;
    }
    swirlGeo.setAttribute("position", new THREE.BufferAttribute(swirlPositions, 3));
    const swirlMat = new THREE.PointsMaterial({
      color: 0xffffff,
      size: 0.035,
      transparent: true,
      opacity: 0.65,
      depthWrite: false,
    });
    const swirlParticles = new THREE.Points(swirlGeo, swirlMat);
    swirlParticles.position.set(0, 0.08, 0);
    swirlParticles.renderOrder = 5;
    beakerGroup.add(swirlParticles);
    swirlParticlesRef.current = swirlParticles;

    scene.add(beakerGroup);

    // 6. Realistic Precision Laboratory Glass Pipette / Dropper (Hovering above for pouring)
    const dropperGroup = new THREE.Group();
    dropperGroup.position.set(0, 5.8, 0); // Hidden above camera until pouring
    dropperGroup.scale.set(1.15, 1.15, 1.15);
    dropperGroup.renderOrder = 15;

    // Transparent Glass Pipette Tube
    const tubeGeo = new THREE.CylinderGeometry(0.075, 0.032, 1.9, 24);
    const tube = new THREE.Mesh(tubeGeo, glassMaterial);
    tube.position.set(0, 0.95, 0);
    tube.renderOrder = 16;
    dropperGroup.add(tube);

    // Vulcanized Rubber Bulb
    const bulbGeo = new THREE.SphereGeometry(0.22, 24, 24);
    bulbGeo.scale(1, 1.6, 1);
    const bulbMat = new THREE.MeshStandardMaterial({
      color: 0x1e293b,
      roughness: 0.7,
      metalness: 0.04,
    });
    const bulb = new THREE.Mesh(bulbGeo, bulbMat);
    bulb.position.set(0, 2.05, 0);
    bulb.renderOrder = 17;
    dropperGroup.add(bulb);
    dropperBulbRef.current = bulb;

    // Liquid column inside glass pipette tube
    const innerLiqGeo = new THREE.CylinderGeometry(0.062, 0.026, 1.15, 20);
    innerLiqGeo.translate(0, 0.575, 0);
    const innerLiqMat = new THREE.MeshStandardMaterial({
      color: 0xef4444,
      roughness: 0.1,
      metalness: 0.02,
      transparent: true,
      opacity: 0.98,
      depthWrite: false,
    });
    const innerLiq = new THREE.Mesh(innerLiqGeo, innerLiqMat);
    innerLiq.position.set(0, 0.1, 0);
    innerLiq.renderOrder = 15;
    dropperGroup.add(innerLiq);
    dropperLiquidRef.current = innerLiq;

    scene.add(dropperGroup);
    dropperGroupRef.current = dropperGroup;

    // 7. Continuous Vivid Fluid Stream & Droplets during Pouring
    const fluidJetGeo = new THREE.CylinderGeometry(0.02, 0.04, 1.6, 16);
    fluidJetGeo.translate(0, -0.8, 0);
    const fluidJetMat = new THREE.MeshStandardMaterial({
      color: 0xef4444,
      roughness: 0.1,
      metalness: 0.02,
      transparent: true,
      opacity: 0.0,
      depthWrite: false,
    });
    const fluidJet = new THREE.Mesh(fluidJetGeo, fluidJetMat);
    fluidJet.position.set(0, 2.5, 0);
    fluidJet.renderOrder = 14;
    scene.add(fluidJet);
    fluidJetRef.current = fluidJet;

    // Discrete falling droplets
    const dropParticles: THREE.Mesh[] = [];
    const dropGeo = new THREE.SphereGeometry(0.042, 12, 12);
    for (let i = 0; i < 4; i++) {
      const dropMesh = new THREE.Mesh(dropGeo, fluidJetMat);
      dropMesh.position.set(0, -10, 0);
      dropMesh.renderOrder = 14;
      scene.add(dropMesh);
      dropParticles.push(dropMesh);
    }
    dropParticlesRef.current = dropParticles;

    // 8. Animation Loop
    let clock = new THREE.Clock();
    const animate = () => {
      animFrameRef.current = requestAnimationFrame(animate);
      const time = clock.getElapsedTime();

      // Floating microscopic bubbles inside liquid
      if (swirlParticlesRef.current) {
        const pos = swirlParticlesRef.current.geometry.attributes.position as THREE.BufferAttribute;
        const arr = pos.array as Float32Array;
        const currentH = liquidMeshRef.current?.scale.y || 0.15;
        for (let i = 0; i < swirlCount; i++) {
          arr[i * 3 + 1] += 0.005;
          if (arr[i * 3 + 1] > currentH) {
            arr[i * 3 + 1] = 0.05;
          }
        }
        pos.needsUpdate = true;
        swirlParticlesRef.current.rotation.y = time * 0.25;
      }

      // Dynamic surface wave on liquid meniscus
      if (liquidMeniscusRef.current) {
        const h = liquidMeshRef.current?.scale.y || 0.15;
        const surfaceY = 0.06 + h;
        liquidMeniscusRef.current.position.y = surfaceY + Math.sin(time * 2.5) * 0.003;
        if (liquidEdgeRef.current) {
          liquidEdgeRef.current.position.y = surfaceY + Math.sin(time * 2.5) * 0.003;
        }
      }

      // Update ripple rings positions to match liquid height
      if (splashRingsRef.current.length > 0) {
        const h = liquidMeshRef.current?.scale.y || 0.15;
        splashRingsRef.current.forEach((r) => {
          r.position.y = 0.065 + h;
        });
      }

      renderer.render(scene, camera);
    };
    animate();

    // Responsive Beaker Framing Handler (Guarantees top and bottom of beaker never cut off)
    const handleResize = () => {
      if (!container || !renderer || !camera) return;
      const w = container.clientWidth;
      const h = container.clientHeight;
      const aspect = w / h;
      camera.aspect = aspect;

      // Adjust camera distance and FOV based on viewport proportions
      if (aspect < 1.0) {
        camera.position.set(0, 1.35, 9.2);
        camera.fov = 42;
      } else if (aspect < 1.35) {
        camera.position.set(0, 1.35, 8.4);
        camera.fov = 40;
      } else {
        camera.position.set(0, 1.35, 8.0);
        camera.fov = 40;
      }

      camera.lookAt(0, 1.2, 0);
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    handleResize(); // Execute on initial mount to ensure proper framing immediately
    window.addEventListener("resize", handleResize);

    return () => {
      window.removeEventListener("resize", handleResize);
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
      renderer.dispose();
      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  // Update beaker graduation markings texture when capacity changes
  useEffect(() => {
    if (!markingsMatRef.current) return;
    const newCanvas = drawGraduationCanvas(capacity);
    const newTexture = new THREE.CanvasTexture(newCanvas);
    newTexture.minFilter = THREE.LinearFilter;
    newTexture.magFilter = THREE.LinearFilter;
    newTexture.needsUpdate = true;
    markingsMatRef.current.map = newTexture;
    markingsMatRef.current.needsUpdate = true;
  }, [capacity]);

  // Update liquid height & color when not actively pouring
  useEffect(() => {
    if (isPouring) return; // Handled smoothly inside the pouring timeline
    if (!liquidMeshRef.current || !liquidMeniscusRef.current || !liquidEdgeRef.current) return;

    if (fillCount === 0) {
      // Completely empty beaker - no clear water!
      liquidMeshRef.current.visible = false;
      liquidMeniscusRef.current.visible = false;
      liquidEdgeRef.current.visible = false;
      if (swirlParticlesRef.current) swirlParticlesRef.current.visible = false;
      return;
    }

    // Has poured liquid
    liquidMeshRef.current.visible = true;
    liquidMeniscusRef.current.visible = true;
    liquidEdgeRef.current.visible = true;
    if (swirlParticlesRef.current) swirlParticlesRef.current.visible = true;

    gsap.to(liquidMeshRef.current.scale, {
      y: targetFillHeight,
      duration: 0.6,
      ease: "power2.out",
    });

    const targetColor = new THREE.Color(
      currentThreeColor[0],
      currentThreeColor[1],
      currentThreeColor[2]
    );

    const liqMat = liquidMeshRef.current.material as THREE.MeshStandardMaterial;
    const meniscusMat = liquidMeniscusRef.current.material as THREE.MeshStandardMaterial;
    const edgeMat = liquidEdgeRef.current.material as THREE.MeshStandardMaterial;

    gsap.to(liqMat.color, {
      r: targetColor.r,
      g: targetColor.g,
      b: targetColor.b,
      duration: 0.6,
      ease: "power1.inOut",
    });

    gsap.to(meniscusMat.color, {
      r: targetColor.r,
      g: targetColor.g,
      b: targetColor.b,
      duration: 0.6,
      ease: "power1.inOut",
    });

    gsap.to(edgeMat.color, {
      r: targetColor.r,
      g: targetColor.g,
      b: targetColor.b,
      duration: 0.6,
      ease: "power1.inOut",
    });

    liqMat.opacity = 0.92;
    meniscusMat.opacity = 0.94;
  }, [fillCount, capacity, currentThreeColor, targetFillHeight, isPouring]);

  // Handle Pouring Sequence (Pipette dispenses liquid, stream flows, beaker liquid rises and transforms)
  useEffect(() => {
    if (!isPouring || !pouringColor || !dropperGroupRef.current) return;

    const dropper = dropperGroupRef.current;
    const pColor = new THREE.Color(
      pouringColor.threeColor[0],
      pouringColor.threeColor[1],
      pouringColor.threeColor[2]
    );

    const nextMixColor = targetThreeColor
      ? new THREE.Color(targetThreeColor[0], targetThreeColor[1], targetThreeColor[2])
      : pColor;

    const nextHeight = computeLiquidHeight(fillCount + 1, capacity);

    // Apply exact pigment color to liquid inside pipette & stream
    if (dropperLiquidRef.current) {
      (dropperLiquidRef.current.material as THREE.MeshStandardMaterial).color.set(pColor);
      (dropperLiquidRef.current.material as THREE.MeshStandardMaterial).opacity = 0.98;
      dropperLiquidRef.current.scale.set(1, 1, 1);
    }
    if (fluidJetRef.current) {
      (fluidJetRef.current.material as THREE.MeshStandardMaterial).color.set(pColor);
      (fluidJetRef.current.material as THREE.MeshStandardMaterial).opacity = 0.0;
    }
    dropParticlesRef.current.forEach((dp) => {
      (dp.material as THREE.MeshStandardMaterial).color.set(pColor);
    });

    // Ensure liquid mesh is visible when pouring begins
    if (liquidMeshRef.current && liquidMeniscusRef.current && liquidEdgeRef.current) {
      liquidMeshRef.current.visible = true;
      liquidMeniscusRef.current.visible = true;
      liquidEdgeRef.current.visible = true;
      if (fillCount === 0) {
        liquidMeshRef.current.scale.set(1, 0.02, 1);
        liquidMeniscusRef.current.position.set(0, 0.08, 0);
        liquidEdgeRef.current.position.set(0, 0.08, 0);
      }
    }

    const tl = gsap.timeline({
      onComplete: () => {
        onPourFinish();
      },
    });

    // 1. Dropper swoops down smoothly from above into position over beaker mouth
    dropper.position.set(0.7, 4.5, 0.25);
    dropper.rotation.set(0, 0, 0);

    tl.to(dropper.position, {
      x: 0.38,
      y: 3.35,
      z: 0.15,
      duration: 0.55,
      ease: "power2.out",
    });

    // 2. Realistic tilt over the beaker mouth
    tl.to(
      dropper.rotation,
      {
        z: -0.55,
        duration: 0.35,
        ease: "power1.inOut",
        onStart: () => {
          sounds.playDropperDrop();
        },
      },
      "-=0.1"
    );

    // 3. Compress the rubber bulb & initiate fluid stream
    tl.to(
      dropperBulbRef.current?.scale || {},
      {
        x: 0.72,
        z: 0.72,
        duration: 0.3,
        yoyo: true,
        repeat: 1,
        ease: "sine.inOut",
      },
      "-=0.1"
    );

    // Liquid inside dropper lowers/drains as it dispenses into beaker
    if (dropperLiquidRef.current) {
      tl.to(
        dropperLiquidRef.current.scale,
        {
          y: 0.05,
          duration: 0.5,
          ease: "power1.in",
        },
        "<"
      );
    }

    // 4. Fluid stream flows vividly down into beaker
    if (fluidJetRef.current) {
      fluidJetRef.current.position.set(0.1, 2.65, 0.08);

      tl.to(
        (fluidJetRef.current.material as THREE.MeshStandardMaterial),
        {
          opacity: 0.95,
          duration: 0.12,
          onStart: () => {
            sounds.playLiquidPour();
          },
        },
        "-=0.3"
      );

      // Droplets cascading down
      dropParticlesRef.current.forEach((dp, idx) => {
        dp.position.set(0.1 + (Math.random() - 0.5) * 0.04, 2.6 - idx * 0.2, 0.08);
        tl.to(
          dp.position,
          {
            y: 0.08 + nextHeight,
            duration: 0.35 + idx * 0.05,
            ease: "power2.in",
          },
          "<"
        );
      });

      // Expand capillary ripple rings on the water surface
      splashRingsRef.current.forEach((ring, idx) => {
        ring.scale.set(0.08, 0.08, 0.08);
        (ring.material as THREE.MeshBasicMaterial).opacity = 0.85;

        tl.to(
          ring.scale,
          {
            x: 1.6 + idx * 0.35,
            y: 1.6 + idx * 0.35,
            duration: 0.65,
            ease: "power2.out",
          },
          `-=${0.45 - idx * 0.12}`
        );
        tl.to(
          (ring.material as THREE.MeshBasicMaterial),
          {
            opacity: 0.0,
            duration: 0.35,
          },
          "<+=0.25"
        );
      });

      // AT THE SAME TIME: The liquid in the beaker visibly rises and blends into the new color!
      if (liquidMeshRef.current && liquidMeniscusRef.current) {
        const liqMat = liquidMeshRef.current.material as THREE.MeshStandardMaterial;
        const menMat = liquidMeniscusRef.current.material as THREE.MeshStandardMaterial;

        tl.to(
          liquidMeshRef.current.scale,
          {
            y: nextHeight,
            duration: 0.65,
            ease: "power1.out",
          },
          "<+=0.05"
        );

        tl.to(
          liqMat.color,
          {
            r: nextMixColor.r,
            g: nextMixColor.g,
            b: nextMixColor.b,
            duration: 0.65,
            ease: "power1.out",
          },
          "<"
        );

        tl.to(
          menMat.color,
          {
            r: nextMixColor.r,
            g: nextMixColor.g,
            b: nextMixColor.b,
            duration: 0.65,
            ease: "power1.out",
          },
          "<"
        );

        // Turn opacity into rich colored liquid
        tl.to(
          liqMat,
          {
            opacity: 0.9,
            duration: 0.5,
          },
          "<"
        );

        tl.to(
          menMat,
          {
            opacity: 0.94,
            duration: 0.5,
          },
          "<"
        );
      }

      // Fade out fluid stream
      tl.to(
        (fluidJetRef.current.material as THREE.MeshStandardMaterial),
        {
          opacity: 0.0,
          duration: 0.15,
        },
        "+=0.1"
      );
    }

    // 5. Right the dropper and glide away smoothly
    tl.to(dropper.rotation, {
      z: 0,
      duration: 0.3,
      ease: "power1.out",
    });

    tl.to(dropper.position, {
      x: 0,
      y: 5.8,
      z: 0,
      duration: 0.45,
      ease: "power2.in",
      onComplete: () => {
        if (dropperLiquidRef.current) {
          dropperLiquidRef.current.scale.set(1, 1, 1);
        }
      },
    });
  }, [isPouring, pouringColor, targetThreeColor, fillCount, capacity]);

  // Handle Drag Over / Drop on Beaker Container
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = "copy";
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const data = e.dataTransfer.getData("application/json");
    if (!data) return;
    try {
      const color: PaletteColor = JSON.parse(data);
      if (onBeakerDrop) {
        onBeakerDrop(color);
      }
    } catch (err) {
      console.error("Drop parsing error", err);
    }
  };

  const currentVolume = fillCount * 10;
  const capacityDisplay = capacity === "infinity" ? "∞" : `${capacity} ml`;

  return (
    <div
      onDragOver={handleDragOver}
      onDrop={handleDrop}
      className="relative w-full h-full min-h-[340px] flex items-center justify-center overflow-hidden select-none"
    >
      {/* 3D WebGL Canvas - Completely Clean & Unobstructed */}
      <div ref={mountRef} className="w-full h-full cursor-grab active:cursor-grabbing" />
    </div>
  );
};