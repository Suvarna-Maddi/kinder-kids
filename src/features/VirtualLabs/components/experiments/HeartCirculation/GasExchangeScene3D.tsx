import React, { useEffect, useRef } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { DRACOLoader } from "three/examples/jsm/loaders/DRACOLoader.js";

export type GasFocusMode = "both" | "o2" | "co2";
export type GasZoomLevel = "lungs" | "sac" | "alveolus";

export interface GasStepMeta {
  step: number;
  title: string;
  zoom: GasZoomLevel;
  focus: GasFocusMode;
  summary: string;
}

export const GAS_EXCHANGE_STEPS: GasStepMeta[] = [
  {
    step: 1,
    title: "Locate the Lungs in the Body",
    zoom: "lungs",
    focus: "both",
    summary:
      "Air enters through the trachea and splits into the right and left main bronchi inside both lungs. Gas exchange takes place in millions of microscopic alveoli deep inside the lungs.",
  },
  {
    step: 2,
    title: "Follow Bronchioles to Alveolar Sacs",
    zoom: "sac",
    focus: "both",
    summary:
      "Inside each lung, bronchi branch into smaller bronchioles and alveolar ducts ending in grape-like clusters of alveolar sacs tightly wrapped by pulmonary capillaries.",
  },
  {
    step: 3,
    title: "Inspect an Individual Alveolus",
    zoom: "alveolus",
    focus: "both",
    summary:
      "Each alveolus has an ultra-thin epithelial wall separated from the surrounding pulmonary capillary by the thin respiratory membrane.",
  },
  {
    step: 4,
    title: "Deoxygenated Blood Arrives",
    zoom: "alveolus",
    focus: "both",
    summary:
      "Deoxygenated blood (low O₂, high CO₂) arrives from the heart via the pulmonary arteriole and flows single-file through the capillary wrapping the alveolus.",
  },
  {
    step: 5,
    title: "Oxygen Diffuses Into Blood",
    zoom: "alveolus",
    focus: "o2",
    summary:
      "Because alveolar air has higher O₂ concentration than incoming blood, oxygen molecules diffuse across the thin respiratory membrane into capillary blood.",
  },
  {
    step: 6,
    title: "Carbon Dioxide Diffuses Out",
    zoom: "alveolus",
    focus: "co2",
    summary:
      "In the exact opposite direction, CO₂ waste diffuses from capillary blood across the respiratory membrane into the alveolar air space and exits during exhalation.",
  },
  {
    step: 7,
    title: "Oxygen Binds to Haemoglobin",
    zoom: "alveolus",
    focus: "o2",
    summary:
      "Inside red blood cells, oxygen binds to haemoglobin molecules, turning the blood from dark venous blue-purple into bright oxygenated crimson-red.",
  },
  {
    step: 8,
    title: "Oxygenated Blood Returns to Heart",
    zoom: "alveolus",
    focus: "both",
    summary:
      "Freshly oxygenated blood exits through the pulmonary venule into the pulmonary veins and returns to the left atrium of the heart to be pumped to the body.",
  },
];

interface GasExchangeScene3DProps {
  isPlaying: boolean;
  slowMotion: boolean;
  showLabels: boolean;
  gasFocus: GasFocusMode;
  zoomLevel: GasZoomLevel;
}

function makeGasLabel(text: string, borderHex: string): THREE.Sprite {
  const c = document.createElement("canvas");
  c.width = 640;
  c.height = 128;
  const ctx = c.getContext("2d")!;
  ctx.clearRect(0, 0, 640, 128);
  ctx.fillStyle = "rgba(15, 23, 42, 0.94)";
  ctx.beginPath();
  ctx.roundRect(12, 16, 616, 96, 48);
  ctx.fill();
  ctx.strokeStyle = borderHex;
  ctx.lineWidth = 6;
  ctx.stroke();

  ctx.fillStyle = "#ffffff";
  ctx.font = "800 38px system-ui, -apple-system, Segoe UI, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(text, 320, 66);

  const tex = new THREE.CanvasTexture(c);
  tex.minFilter = THREE.LinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false }));
  sp.scale.set(1.42, 0.28, 1);
  return sp;
}

function createRedBloodCell(): THREE.Mesh {
  const geo = new THREE.TorusGeometry(0.11, 0.052, 12, 20);
  const mat = new THREE.MeshPhysicalMaterial({
    color: 0x3b4cca,
    roughness: 0.28,
    clearcoat: 0.35,
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.scale.set(1.0, 1.0, 0.55);
  return mesh;
}

function createO2Molecule(): THREE.Group {
  const g = new THREE.Group();
  const mat = new THREE.MeshPhysicalMaterial({
    color: 0x38bdf8,
    emissive: 0x0284c7,
    emissiveIntensity: 0.55,
    roughness: 0.2,
  });
  const s1 = new THREE.Mesh(new THREE.SphereGeometry(0.052, 12, 10), mat);
  s1.position.x = -0.04;
  const s2 = new THREE.Mesh(new THREE.SphereGeometry(0.052, 12, 10), mat);
  s2.position.x = 0.04;
  g.add(s1, s2);
  return g;
}

function createCO2Molecule(): THREE.Group {
  const g = new THREE.Group();
  const cMat = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.35 });
  const oMat = new THREE.MeshPhysicalMaterial({
    color: 0xf59e0b,
    emissive: 0xd97706,
    emissiveIntensity: 0.45,
    roughness: 0.25,
  });
  const center = new THREE.Mesh(new THREE.SphereGeometry(0.05, 12, 10), cMat);
  const left = new THREE.Mesh(new THREE.SphereGeometry(0.044, 10, 8), oMat);
  left.position.x = -0.075;
  const right = left.clone();
  right.position.x = 0.075;
  g.add(center, left, right);
  return g;
}

export const GasExchangeScene3D: React.FC<GasExchangeScene3DProps> = ({
  isPlaying,
  slowMotion,
  showLabels,
  gasFocus,
  zoomLevel,
}) => {
  const mountRef = useRef<HTMLDivElement>(null);
  const propsRef = useRef({ isPlaying, slowMotion, showLabels, gasFocus, zoomLevel });
  propsRef.current = { isPlaying, slowMotion, showLabels, gasFocus, zoomLevel };

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const w = container.clientWidth || 600;
    const h = container.clientHeight || 420;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0xf8fafc);

    const camera = new THREE.PerspectiveCamera(40, w / h, 0.1, 60);
    camera.position.set(0, 0.35, 5.8);

    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
    renderer.setSize(w, h);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;
    container.innerHTML = "";
    container.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.07;
    controls.minDistance = 2.8;
    controls.maxDistance = 10;

    scene.add(new THREE.HemisphereLight(0xffffff, 0xcbd5e1, 0.92));
    const key = new THREE.DirectionalLight(0xffffff, 1.25);
    key.position.set(4, 6, 6);
    scene.add(key);

    // ============================================================
    // SCALE 1: REAL ANATOMICAL LUNGS (lung.glb) + TRACHEA + BRONCHI
    // ============================================================
    const lungsStage = new THREE.Group();
    scene.add(lungsStage);

    const dracoLoader = new DRACOLoader();
    dracoLoader.setDecoderPath("https://www.gstatic.com/draco/versioned/decoders/1.5.7/");
    const gltfLoader = new GLTFLoader();
    gltfLoader.setDRACOLoader(dracoLoader);

    // Pulsing alveolar target ring inside right lung (hidden until lung.glb finishes loading!)
    const targetRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.28, 0.032, 14, 32),
      new THREE.MeshPhysicalMaterial({
        color: 0x10b981,
        emissive: 0x059669,
        emissiveIntensity: 0.55,
        roughness: 0.25,
      })
    );
    targetRing.position.set(-0.75, -0.15, 0.72);
    targetRing.visible = false;
    lungsStage.add(targetRing);

    let lungsLoaded = false;
    gltfLoader.load("/models/anatomy/lung.glb", (gltf) => {
      const m = gltf.scene;
      const box = new THREE.Box3().setFromObject(m);
      const size = new THREE.Vector3();
      const center = new THREE.Vector3();
      box.getSize(size);
      box.getCenter(center);
      const s = 3.4 / (Math.max(size.x, size.y, size.z) || 1);
      m.scale.setScalar(s);
      m.position.set(-center.x * s, -center.y * s, -center.z * s);
      lungsStage.add(m);
      lungsLoaded = true;
      targetRing.visible = true;
    });

    const lungsLabels = new THREE.Group();
    lungsStage.add(lungsLabels);
    [
      ["Trachea & Main Bronchi", [0, 1.75, 0.4], "#64748b"],
      ["Right Lung (Alveoli Zone)", [-1.55, 0.35, 0.5], "#0284c7"],
      ["Left Lung", [1.55, 0.35, 0.5], "#0284c7"],
    ].forEach(([txt, pos, hex]) => {
      const sp = makeGasLabel(txt as string, hex as string);
      const p = pos as [number, number, number];
      sp.position.set(p[0], p[1], p[2]);
      lungsLabels.add(sp);
    });

    // ============================================================
    // SCALE 2: GRAPE-LIKE ALVEOLAR SAC CLUSTER + WRAPPING CAPILLARIES
    // ============================================================
    const sacStage = new THREE.Group();
    scene.add(sacStage);

    const ductMat = new THREE.MeshPhysicalMaterial({ color: 0xfda4af, roughness: 0.4, clearcoat: 0.2 });
    const termBronchiole = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.30, 1.5, 24), ductMat);
    termBronchiole.position.set(0, 1.45, 0);
    sacStage.add(termBronchiole);

    // 14 grape-like clustered alveoli sacs
    const alvClusterMat = new THREE.MeshPhysicalMaterial({
      color: 0xfecdd3,
      roughness: 0.34,
      clearcoat: 0.28,
    });
    const clusterCoords: [number, number, number, number][] = [
      [0, 0.15, 0, 0.56],
      [-0.58, 0.32, 0.25, 0.44],
      [0.58, 0.30, 0.22, 0.44],
      [-0.45, -0.35, 0.38, 0.45],
      [0.45, -0.38, 0.36, 0.45],
      [0.02, -0.62, 0.28, 0.46],
      [-0.82, -0.18, -0.12, 0.42],
      [0.82, -0.15, -0.12, 0.42],
      [-0.35, 0.55, -0.32, 0.42],
      [0.35, 0.52, -0.32, 0.42],
      [0, -0.25, -0.48, 0.48],
      [-0.52, -0.72, -0.18, 0.40],
      [0.52, -0.70, -0.18, 0.40],
    ];
    clusterCoords.forEach(([x, y, z, r]) => {
      const a = new THREE.Mesh(new THREE.SphereGeometry(r, 24, 18), alvClusterMat);
      a.position.set(x, y, z);
      sacStage.add(a);
    });

    // Wrapping Pulmonary Capillary Net (Pulmonary Arteriole Blue -> Capillaries -> Pulmonary Venule Red)
    const artNet = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-1.85, 1.25, 0.2),
      new THREE.Vector3(-1.05, 0.42, 0.55),
      new THREE.Vector3(-0.32, -0.15, 0.72),
      new THREE.Vector3(0.15, -0.58, 0.72),
    ]);
    const venNet = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.15, -0.58, 0.72),
      new THREE.Vector3(0.62, -0.15, 0.72),
      new THREE.Vector3(1.12, 0.42, 0.55),
      new THREE.Vector3(1.85, 1.25, 0.2),
    ]);
    sacStage.add(
      new THREE.Mesh(
        new THREE.TubeGeometry(artNet, 32, 0.085, 12, false),
        new THREE.MeshPhysicalMaterial({ color: 0x1d4ed8, roughness: 0.3, clearcoat: 0.25 })
      ),
      new THREE.Mesh(
        new THREE.TubeGeometry(venNet, 32, 0.085, 12, false),
        new THREE.MeshPhysicalMaterial({ color: 0xdc2626, roughness: 0.3, clearcoat: 0.25 })
      )
    );

    const sacLabels = new THREE.Group();
    sacStage.add(sacLabels);
    [
      ["Terminal Bronchiole", [0, 2.05, 0.2], "#f43f5e"],
      ["Pulmonary Arteriole (O₂-Poor)", [-1.55, 1.48, 0.3], "#3b82f6"],
      ["Pulmonary Venule (O₂-Rich)", [1.55, 1.48, 0.3], "#ef4444"],
      ["Alveolar Sac Cluster", [0, -1.28, 0.3], "#fb7185"],
    ].forEach(([txt, pos, hex]) => {
      const sp = makeGasLabel(txt as string, hex as string);
      const p = pos as [number, number, number];
      sp.position.set(p[0], p[1], p[2]);
      sacLabels.add(sp);
    });

    // ============================================================
    // SCALE 3: MICROSCOPIC ALVEOLUS CROSS-SECTION + O2 / CO2 DIFFUSION
    // ============================================================
    const alvStage = new THREE.Group();
    scene.add(alvStage);

    const bronchiole = new THREE.Mesh(
      new THREE.CylinderGeometry(0.32, 0.42, 1.35, 28, 1, true),
      new THREE.MeshPhysicalMaterial({
        color: 0xfda4af,
        roughness: 0.42,
        transparent: true,
        opacity: 0.72,
        side: THREE.DoubleSide,
      })
    );
    bronchiole.position.set(0, 1.72, 0);
    alvStage.add(bronchiole);

    const alveolusGroup = new THREE.Group();
    alveolusGroup.position.set(0, 0.25, 0);
    alvStage.add(alveolusGroup);

    const alvWall = new THREE.Mesh(
      new THREE.SphereGeometry(1.18, 42, 32, Math.PI, Math.PI, 0, Math.PI),
      new THREE.MeshPhysicalMaterial({
        color: 0xfecdd3,
        roughness: 0.35,
        clearcoat: 0.25,
        side: THREE.DoubleSide,
      })
    );
    alveolusGroup.add(alvWall);

    const respMembrane = new THREE.Mesh(
      new THREE.TorusGeometry(1.16, 0.045, 12, 36, Math.PI),
      new THREE.MeshPhysicalMaterial({
        color: 0xfde68a,
        emissive: 0xf59e0b,
        emissiveIntensity: 0.25,
        roughness: 0.3,
      })
    );
    respMembrane.rotation.z = Math.PI;
    alveolusGroup.add(respMembrane);

    const capCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-2.55, -0.55, 0.18),
      new THREE.Vector3(-1.35, -0.95, 0.24),
      new THREE.Vector3(0.0, -1.12, 0.26),
      new THREE.Vector3(1.35, -0.95, 0.24),
      new THREE.Vector3(2.55, -0.55, 0.18),
    ]);
    alvStage.add(
      new THREE.Mesh(
        new THREE.TubeGeometry(capCurve, 48, 0.28, 20, false),
        new THREE.MeshPhysicalMaterial({
          color: 0xe2e8f0,
          roughness: 0.15,
          transmission: 0.72,
          transparent: true,
          opacity: 0.38,
          depthWrite: false,
        })
      )
    );

    const rbcs: THREE.Mesh[] = [];
    for (let i = 0; i < 12; i++) {
      const rbc = createRedBloodCell();
      alvStage.add(rbc);
      rbcs.push(rbc);
    }
    const o2Mols: THREE.Group[] = [];
    for (let i = 0; i < 10; i++) {
      const m = createO2Molecule();
      alvStage.add(m);
      o2Mols.push(m);
    }
    const co2Mols: THREE.Group[] = [];
    for (let i = 0; i < 10; i++) {
      const m = createCO2Molecule();
      alvStage.add(m);
      co2Mols.push(m);
    }

    const alvLabels = new THREE.Group();
    alvStage.add(alvLabels);
    [
      ["Alveolar Air Space", [0, 0.52, 0.45], "#38bdf8"],
      ["Thin Respiratory Membrane", [0, -0.78, 0.55], "#f59e0b"],
      ["Deoxygenated RBC (In)", [-2.05, -0.15, 0.35], "#3b82f6"],
      ["Oxygenated RBC (Out)", [2.05, -0.15, 0.35], "#ef4444"],
      ["O₂ Diffuses Into RBCs ↓", [-0.68, -0.25, 0.55], "#38bdf8"],
      ["CO₂ Diffuses Out ↑", [0.72, -0.25, 0.55], "#f59e0b"],
    ].forEach(([txt, pos, hex]) => {
      const sp = makeGasLabel(txt as string, hex as string);
      const p = pos as [number, number, number];
      sp.position.set(p[0], p[1], p[2]);
      alvLabels.add(sp);
    });

    const onResize = () => {
      if (!container) return;
      const nw = container.clientWidth || 600;
      const nh = container.clientHeight || 420;
      camera.aspect = nw / nh;
      camera.updateProjectionMatrix();
      renderer.setSize(nw, nh);
    };
    window.addEventListener("resize", onResize);

    const deoxyColor = new THREE.Color(0x3b4cca);
    const oxyColor = new THREE.Color(0xdc2626);
    const tmpColor = new THREE.Color();
    const up = new THREE.Vector3(0, 1, 0);

    let simT = 0;
    let raf = 0;
    const clock = new THREE.Clock();

    const animate = () => {
      raf = requestAnimationFrame(animate);
      const dt = Math.min(clock.getDelta(), 0.05);
      const p = propsRef.current;
      if (p.isPlaying) {
        simT += dt * (p.slowMotion ? 0.35 : 1.0);
      }

      const zLvl = p.zoomLevel;
      lungsStage.visible = zLvl === "lungs";
      sacStage.visible = zLvl === "sac";
      alvStage.visible = zLvl === "alveolus";

      lungsLabels.visible = lungsLoaded && p.showLabels;
      sacLabels.visible = p.showLabels;
      alvLabels.visible = p.showLabels;

      const breath = 1 + 0.04 * Math.sin(simT * 1.4);
      if (zLvl === "lungs") {
        lungsStage.scale.setScalar(breath);
        targetRing.scale.setScalar(1 + 0.14 * Math.sin(simT * 4));
      } else if (zLvl === "sac") {
        sacStage.scale.setScalar(breath);
      } else {
        alveolusGroup.scale.setScalar(breath);

        rbcs.forEach((rbc, i) => {
          const u = (simT * 0.14 + i / rbcs.length) % 1;
          const pos = capCurve.getPointAt(u);
          const tan = capCurve.getTangentAt(u);
          rbc.position.copy(pos);
          rbc.quaternion.setFromUnitVectors(up, tan.normalize());
          const oxyBlend = THREE.MathUtils.clamp((u - 0.32) / 0.36, 0, 1);
          tmpColor.copy(deoxyColor).lerp(oxyColor, oxyBlend);
          (rbc.material as THREE.MeshPhysicalMaterial).color.copy(tmpColor);
        });

        const showO2 = p.gasFocus === "both" || p.gasFocus === "o2";
        const showCO2 = p.gasFocus === "both" || p.gasFocus === "co2";

        o2Mols.forEach((m, i) => {
          m.visible = showO2;
          if (!showO2) return;
          const u = (simT * 0.32 + i / o2Mols.length) % 1;
          const xSpread = ((i % 5) - 2) * 0.34;
          m.position.set(xSpread, THREE.MathUtils.lerp(0.85, -1.08, u), 0.22 + Math.sin(u * Math.PI) * 0.12);
          m.rotation.z = simT * 2 + i;
        });

        co2Mols.forEach((m, i) => {
          m.visible = showCO2;
          if (!showCO2) return;
          const u = (simT * 0.28 + i / co2Mols.length) % 1;
          const xSpread = ((i % 5) - 2) * 0.32 * (1 - u * 0.65);
          m.position.set(xSpread, THREE.MathUtils.lerp(-1.08, 2.05, u), 0.16 + Math.cos(u * Math.PI) * 0.08);
          m.rotation.y = simT * 2.2 + i;
        });
      }

      controls.update();
      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", onResize);
      controls.dispose();
      renderer.dispose();
    };
  }, []);

  return <div ref={mountRef} className="w-full h-full min-h-[280px] cursor-grab active:cursor-grabbing" />;
};
