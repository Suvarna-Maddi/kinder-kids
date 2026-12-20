import React, { useEffect, useRef } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { CellSpecimenId } from "./microscopeCellData";

interface CellCutawayScene3DProps {
  specimen: CellSpecimenId;
  selectedOrganelle: string | null;
  explodedView?: boolean;
  isolatedView?: boolean;
  onSelectOrganelle?: (id: string) => void;
}

function buildHexPrismShape(radius: number): THREE.Shape {
  const s = new THREE.Shape();
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2 + Math.PI / 6;
    const x = Math.cos(a) * radius;
    const y = Math.sin(a) * radius;
    if (i === 0) s.moveTo(x, y);
    else s.lineTo(x, y);
  }
  s.closePath();
  return s;
}

// ============================================================
// DETAILED SCIENTIFIC ORGANELLE BUILDERS
// ============================================================

function createChloroplastGroup(): THREE.Group {
  const g = new THREE.Group();
  const outer = new THREE.Mesh(
    new THREE.SphereGeometry(0.42, 28, 20),
    new THREE.MeshPhysicalMaterial({
      color: 0x16a34a,
      roughness: 0.28,
      transmission: 0.35,
      transparent: true,
      opacity: 0.85,
    })
  );
  outer.scale.set(1.35, 0.72, 0.82);
  g.add(outer);

  const discMat = new THREE.MeshStandardMaterial({ color: 0x14532d, roughness: 0.45 });
  [-0.24, 0, 0.24].forEach((x) => {
    for (let k = -1; k <= 1; k++) {
      const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.04, 16), discMat);
      disc.position.set(x, k * 0.055, 0);
      g.add(disc);
    }
  });
  return g;
}

/**
 * Cutaway Nucleus:
 * - Double nuclear membrane (outer + inner cutaway shells)
 * - Nuclear pores distributed across the envelope
 * - Translucent nucleoplasm
 * - Fibrous chromatin strands
 * - Dense central nucleolus
 */
function createDetailedNucleusGroup(): THREE.Group {
  const g = new THREE.Group();

  // Outer nuclear envelope (3/4 sphere cutaway so interior is clearly visible)
  const outerEnv = new THREE.Mesh(
    new THREE.SphereGeometry(0.76, 48, 36, Math.PI * 0.35, Math.PI * 1.65, 0, Math.PI),
    new THREE.MeshPhysicalMaterial({
      color: 0x6d28d9,
      roughness: 0.35,
      metalness: 0.04,
      clearcoat: 0.25,
      side: THREE.DoubleSide,
    })
  );
  outerEnv.castShadow = true;
  g.add(outerEnv);

  // Inner nuclear membrane (slightly smaller, lighter violet)
  const innerEnv = new THREE.Mesh(
    new THREE.SphereGeometry(0.70, 44, 32, Math.PI * 0.35, Math.PI * 1.65, 0, Math.PI),
    new THREE.MeshStandardMaterial({
      color: 0xa78bfa,
      roughness: 0.45,
      side: THREE.DoubleSide,
    })
  );
  g.add(innerEnv);

  // Translucent nucleoplasm fill
  const nucleoplasm = new THREE.Mesh(
    new THREE.SphereGeometry(0.67, 32, 24),
    new THREE.MeshPhysicalMaterial({
      color: 0xddd6fe,
      roughness: 0.2,
      transmission: 0.5,
      transparent: true,
      opacity: 0.36,
      depthWrite: false,
    })
  );
  g.add(nucleoplasm);

  // Nuclear pores (ring rosettes embedded on the outer nuclear envelope)
  const poreMat = new THREE.MeshStandardMaterial({ color: 0x2e1065, roughness: 0.5 });
  const poreGeo = new THREE.TorusGeometry(0.048, 0.015, 8, 14);
  for (let i = 0; i < 26; i++) {
    const phi = Math.acos(1 - (2 * (i + 0.5)) / 26);
    const theta = Math.PI * (1 + Math.sqrt(5)) * i;
    const normTheta = ((theta % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
    // Keep pores on the intact shell portion
    if (normTheta < Math.PI * 0.38) continue;
    const pos = new THREE.Vector3().setFromSphericalCoords(0.765, phi, normTheta);
    const pore = new THREE.Mesh(poreGeo, poreMat);
    pore.position.copy(pos);
    pore.lookAt(pos.clone().multiplyScalar(2));
    g.add(pore);
  }

  // Dense Nucleolus
  const nucleolus = new THREE.Mesh(
    new THREE.SphereGeometry(0.27, 32, 24),
    new THREE.MeshPhysicalMaterial({
      color: 0x3b0764,
      roughness: 0.32,
      clearcoat: 0.35,
    })
  );
  nucleolus.position.set(0.05, 0.04, 0.04);
  g.add(nucleolus);

  // Fibrous Chromatin strands winding through nucleoplasm
  const chromatinMat = new THREE.MeshStandardMaterial({ color: 0x7e22ce, roughness: 0.4 });
  for (let s = 0; s < 5; s++) {
    const pts: THREE.Vector3[] = [];
    const baseAngle = (s / 5) * Math.PI * 2;
    for (let k = 0; k <= 10; k++) {
      const t = k / 10;
      const r = 0.33 + 0.24 * Math.sin(t * Math.PI * 2 + s);
      const a = baseAngle + t * Math.PI * 1.4;
      const y = (t - 0.5) * 0.75;
      pts.push(new THREE.Vector3(Math.cos(a) * r, y, Math.sin(a) * r));
    }
    const curve = new THREE.CatmullRomCurve3(pts);
    const strand = new THREE.Mesh(new THREE.TubeGeometry(curve, 24, 0.016, 6, false), chromatinMat);
    g.add(strand);
  }

  // Orient cutaway toward front-right camera
  g.rotation.set(0.18, -0.55, 0);
  return g;
}

/**
 * Cutaway Mitochondrion:
 * - Bean-shaped outer mitochondrial membrane (cut open on front/top)
 * - Intermembrane space
 * - Folded inner membrane forming serpentine cristae
 * - Warm amber-orange mitochondrial matrix
 */
function createDetailedMitochondrionGroup(): THREE.Group {
  const g = new THREE.Group();

  // Outer membrane half-bean shell (cut open so cristae are clearly visible)
  const outerGeo = new THREE.SphereGeometry(0.32, 36, 24, 0, Math.PI * 2, Math.PI * 0.42, Math.PI * 0.58);
  const outerMesh = new THREE.Mesh(
    outerGeo,
    new THREE.MeshPhysicalMaterial({
      color: 0xb91c1c,
      roughness: 0.34,
      clearcoat: 0.3,
      side: THREE.DoubleSide,
    })
  );
  outerMesh.scale.set(1.75, 0.92, 0.96);
  outerMesh.rotation.x = Math.PI * 0.45;
  outerMesh.castShadow = true;
  g.add(outerMesh);

  // Intermembrane rim / inner cavity base
  const matrixBase = new THREE.Mesh(
    new THREE.SphereGeometry(0.28, 28, 18, 0, Math.PI * 2, Math.PI * 0.48, Math.PI * 0.52),
    new THREE.MeshStandardMaterial({
      color: 0xf59e0b,
      roughness: 0.45,
      side: THREE.DoubleSide,
    })
  );
  matrixBase.scale.set(1.66, 0.84, 0.88);
  matrixBase.rotation.x = Math.PI * 0.45;
  g.add(matrixBase);

  // Serpentine folded inner membrane (Cristae)
  const cristaPts: THREE.Vector3[] = [];
  const folds = 9;
  for (let i = 0; i <= folds; i++) {
    const t = i / folds;
    const x = (t - 0.5) * 0.86;
    const amp = 0.16 * Math.sin(t * Math.PI);
    const y = (i % 2 === 0 ? 1 : -1) * Math.max(0.05, amp);
    cristaPts.push(new THREE.Vector3(x, y, 0.05));
  }
  const cristaCurve = new THREE.CatmullRomCurve3(cristaPts);
  const cristaeMesh = new THREE.Mesh(
    new THREE.TubeGeometry(cristaCurve, 56, 0.032, 10, false),
    new THREE.MeshStandardMaterial({
      color: 0xfde68a,
      roughness: 0.35,
    })
  );
  g.add(cristaeMesh);

  return g;
}

/**
 * Rough ER:
 * - Stacked, curved flattened cisternae sheets wrapping directly around the nucleus
 * - Studded with tiny bound ribosomes
 */
function createRoughERGroup(center: THREE.Vector3): THREE.Group {
  const g = new THREE.Group();
  g.position.copy(center);

  const sheetMat = new THREE.MeshPhysicalMaterial({
    color: 0x4338ca,
    roughness: 0.36,
    clearcoat: 0.2,
    side: THREE.DoubleSide,
  });
  const riboMat = new THREE.MeshStandardMaterial({ color: 0x1e1b4b, roughness: 0.45 });
  const riboGeo = new THREE.SphereGeometry(0.024, 8, 8);

  for (let layer = 0; layer < 4; layer++) {
    const radius = 0.90 + layer * 0.15;
    const arcLen = Math.PI * (1.15 - layer * 0.08);
    const startAngle = Math.PI * 0.55 + layer * 0.06;

    // Flattened ribbon-like cisterna sheet
    const sheetGeo = new THREE.CylinderGeometry(
      radius,
      radius,
      0.34 - layer * 0.03,
      36,
      1,
      true,
      startAngle,
      arcLen
    );
    const sheet = new THREE.Mesh(sheetGeo, sheetMat);
    sheet.rotation.x = Math.PI / 2;
    sheet.position.z = (layer - 1.5) * 0.04;
    g.add(sheet);

    // Thickened rounded rim along front edge of each cisterna
    const rim = new THREE.Mesh(
      new THREE.TorusGeometry(radius, 0.028, 10, 36, arcLen),
      sheetMat
    );
    rim.rotation.z = startAngle - Math.PI / 2;
    rim.position.z = 0.16 + (layer - 1.5) * 0.04;
    g.add(rim);

    // Bound ribosomes dotting the Rough ER surface
    const riboCount = 14 - layer * 2;
    for (let r = 0; r < riboCount; r++) {
      const a = startAngle + (r / Math.max(1, riboCount - 1)) * arcLen - Math.PI / 2;
      const dot = new THREE.Mesh(riboGeo, riboMat);
      dot.position.set(
        Math.cos(a) * (radius + 0.025),
        Math.sin(a) * (radius + 0.025),
        0.18 + (layer - 1.5) * 0.04
      );
      g.add(dot);
    }
  }
  return g;
}

/**
 * Smooth ER:
 * - Interconnected branching tubular membrane network extending from Rough ER
 * - Smooth surface, NO ribosomes
 */
function createSmoothERGroup(origin: THREE.Vector3): THREE.Group {
  const g = new THREE.Group();
  g.position.copy(origin);

  const tubeMat = new THREE.MeshPhysicalMaterial({
    color: 0x0284c7,
    roughness: 0.28,
    clearcoat: 0.35,
  });

  const branches: THREE.Vector3[][] = [
    [
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(-0.22, -0.18, 0.12),
      new THREE.Vector3(-0.46, -0.06, 0.22),
      new THREE.Vector3(-0.62, -0.26, 0.14),
    ],
    [
      new THREE.Vector3(-0.22, -0.18, 0.12),
      new THREE.Vector3(-0.18, -0.42, 0.20),
      new THREE.Vector3(-0.42, -0.52, 0.15),
    ],
    [
      new THREE.Vector3(-0.12, 0.12, 0.08),
      new THREE.Vector3(-0.36, 0.26, 0.18),
      new THREE.Vector3(-0.56, 0.14, 0.12),
    ],
    [
      new THREE.Vector3(-0.36, 0.26, 0.18),
      new THREE.Vector3(-0.48, 0.44, 0.10),
    ],
  ];

  branches.forEach((pts) => {
    const curve = new THREE.CatmullRomCurve3(pts);
    const mesh = new THREE.Mesh(new THREE.TubeGeometry(curve, 22, 0.055, 12, false), tubeMat);
    g.add(mesh);
  });

  return g;
}

/**
 * Detailed Golgi Apparatus:
 * - 5 curved flattened stacked cisternae (cis face toward ER, trans face outward)
 * - Budding transport vesicles at the trans face
 */
function createDetailedGolgiGroup(): THREE.Group {
  const g = new THREE.Group();
  const mat = new THREE.MeshPhysicalMaterial({
    color: 0xea580c,
    roughness: 0.34,
    clearcoat: 0.25,
  });

  for (let i = 0; i < 5; i++) {
    const width = 0.42 - Math.abs(i - 2) * 0.045;
    const yOff = (i - 2) * 0.115;
    const pts = [
      new THREE.Vector3(-width, yOff - 0.08, 0),
      new THREE.Vector3(-width * 0.45, yOff + 0.04, 0.05),
      new THREE.Vector3(0, yOff + 0.08, 0.07),
      new THREE.Vector3(width * 0.45, yOff + 0.04, 0.05),
      new THREE.Vector3(width, yOff - 0.08, 0),
    ];
    const curve = new THREE.CatmullRomCurve3(pts);
    const sac = new THREE.Mesh(new THREE.TubeGeometry(curve, 28, 0.042, 12, false), mat);
    sac.scale.set(1, 0.72, 1.45);
    g.add(sac);

    // Bulbous swollen cisternae tips
    [-width, width].forEach((xEnd) => {
      const tip = new THREE.Mesh(new THREE.SphereGeometry(0.055, 14, 12), mat);
      tip.position.set(xEnd, yOff - 0.08, 0);
      g.add(tip);
    });
  }

  // Budding transport vesicles pinching off the trans face
  const vesMat = new THREE.MeshPhysicalMaterial({ color: 0xfb923c, roughness: 0.3, clearcoat: 0.3 });
  [
    [0.52, -0.22, 0.12, 0.06],
    [0.62, -0.04, 0.16, 0.05],
    [0.44, -0.36, 0.14, 0.055],
    [-0.54, -0.18, 0.12, 0.05],
  ].forEach(([x, y, z, r]) => {
    const v = new THREE.Mesh(new THREE.SphereGeometry(r, 14, 12), vesMat);
    v.position.set(x, y, z);
    g.add(v);
  });

  return g;
}

/**
 * Centrosome with pair of perpendicular 9-triplet Centriole barrels
 */
function createCentrosomeGroup(): THREE.Group {
  const g = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({ color: 0xca8a04, roughness: 0.38 });

  const makeCentriole = () => {
    const c = new THREE.Group();
    const rodGeo = new THREE.CylinderGeometry(0.018, 0.018, 0.34, 8);
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * Math.PI * 2;
      const rod = new THREE.Mesh(rodGeo, mat);
      rod.position.set(Math.cos(a) * 0.085, 0, Math.sin(a) * 0.085);
      c.add(rod);
    }
    return c;
  };

  const c1 = makeCentriole();
  const c2 = makeCentriole();
  c2.rotation.z = Math.PI / 2;
  c2.position.set(0.18, -0.14, 0.06);
  g.add(c1, c2);
  return g;
}

/**
 * Cytoskeleton: delicate translucent microtubule & actin tracks radiating through cytoplasm
 */
function createCytoskeletonGroup(): THREE.Group {
  const g = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({
    color: 0x64748b,
    roughness: 0.5,
    transparent: true,
    opacity: 0.42,
  });

  const filamentPaths: THREE.Vector3[][] = [
    [new THREE.Vector3(0.65, 0.65, 0.15), new THREE.Vector3(1.3, 1.15, 0.08), new THREE.Vector3(1.95, 1.35, -0.1)],
    [new THREE.Vector3(0.65, 0.65, 0.15), new THREE.Vector3(1.5, 0.1, 0.1), new THREE.Vector3(2.1, -0.35, -0.12)],
    [new THREE.Vector3(0.65, 0.65, 0.15), new THREE.Vector3(0.1, 1.55, 0.1), new THREE.Vector3(-0.65, 1.95, -0.1)],
    [new THREE.Vector3(-0.3, -0.4, 0.1), new THREE.Vector3(-1.2, -1.1, 0.05), new THREE.Vector3(-1.85, -1.35, -0.15)],
    [new THREE.Vector3(0.2, -0.8, 0.08), new THREE.Vector3(0.95, -1.45, 0.05), new THREE.Vector3(1.55, -1.65, -0.12)],
  ];

  filamentPaths.forEach((pts) => {
    const curve = new THREE.CatmullRomCurve3(pts);
    g.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 20, 0.015, 6, false), mat));
  });
  return g;
}

// ============================================================
// MAIN 3D SCENE COMPONENT
// ============================================================

export const CellCutawayScene3D: React.FC<CellCutawayScene3DProps> = ({
  specimen,
  selectedOrganelle,
  explodedView = false,
  isolatedView = false,
  onSelectOrganelle,
}) => {
  const mountRef = useRef<HTMLDivElement>(null);
  const selectedRef = useRef<string | null>(selectedOrganelle);
  const explodedRef = useRef<boolean>(explodedView);
  const isolatedRef = useRef<boolean>(isolatedView);

  selectedRef.current = selectedOrganelle;
  explodedRef.current = explodedView;
  isolatedRef.current = isolatedView;

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth || 560;
    const height = container.clientHeight || 420;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0xf0fdf4);

    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 100);
    const defaultCamPos = new THREE.Vector3(0, 1.5, 7.2);
    const defaultTarget = new THREE.Vector3(0, 0, 0);
    camera.position.copy(defaultCamPos);

    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.innerHTML = "";
    container.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.07;
    controls.minDistance = 2.6;
    controls.maxDistance = 12;

    // Soft studio medical lighting
    scene.add(new THREE.HemisphereLight(0xffffff, 0xcbd5e1, 0.85));
    const keyLight = new THREE.DirectionalLight(0xffffff, 1.25);
    keyLight.position.set(5, 7, 7);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(1024, 1024);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xe0f2fe, 0.65);
    rimLight.position.set(-6, -3, 4);
    scene.add(rimLight);

    const root = new THREE.Group();
    scene.add(root);

    const organelleGroups = new Map<string, THREE.Object3D[]>();
    const restPositions = new Map<THREE.Object3D, THREE.Vector3>();
    const explodeOffsets = new Map<THREE.Object3D, THREE.Vector3>();

    const registerOrganelle = (
      id: string,
      obj: THREE.Object3D,
      explodeVec: THREE.Vector3 = new THREE.Vector3(0, 0, 0)
    ) => {
      obj.userData.organelleId = id;
      obj.traverse((c) => {
        c.userData.organelleId = id;
        const m = c as THREE.Mesh;
        if (m.isMesh && m.material && !Array.isArray(m.material)) {
          m.userData.baseOpacity = (m.material as THREE.Material).opacity;
          m.userData.baseTransparent = (m.material as THREE.Material).transparent;
        }
      });
      restPositions.set(obj, obj.position.clone());
      explodeOffsets.set(obj, explodeVec);
      const list = organelleGroups.get(id) || [];
      list.push(obj);
      organelleGroups.set(id, list);
      root.add(obj);
    };

    if (specimen === "plant") {
      // PLANT CELL (Preserved intact)
      const outerWallShape = buildHexPrismShape(2.55);
      outerWallShape.holes.push(buildHexPrismShape(2.26));

      const wallRim = new THREE.Mesh(
        new THREE.ExtrudeGeometry(outerWallShape, {
          depth: 1.8,
          bevelEnabled: true,
          bevelThickness: 0.06,
          bevelSize: 0.05,
          bevelSegments: 2,
        }),
        new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.55 })
      );
      wallRim.position.z = -1.0;

      const backWall = new THREE.Mesh(
        new THREE.ExtrudeGeometry(buildHexPrismShape(2.55), { depth: 0.18, bevelEnabled: false }),
        new THREE.MeshStandardMaterial({ color: 0x166534, roughness: 0.6 })
      );
      backWall.position.z = -1.16;

      const wallGroup = new THREE.Group();
      wallGroup.add(wallRim, backWall);
      registerOrganelle("cell_wall", wallGroup);

      const memShape = buildHexPrismShape(2.24);
      memShape.holes.push(buildHexPrismShape(2.14));
      const memMesh = new THREE.Mesh(
        new THREE.ExtrudeGeometry(memShape, { depth: 1.72, bevelEnabled: false }),
        new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.45 })
      );
      memMesh.position.z = -0.96;
      registerOrganelle("cell_membrane", memMesh);

      const cyto = new THREE.Mesh(
        new THREE.ExtrudeGeometry(buildHexPrismShape(2.13), { depth: 1.25, bevelEnabled: false }),
        new THREE.MeshPhysicalMaterial({
          color: 0xdcfce7,
          roughness: 0.5,
          transparent: true,
          opacity: 0.55,
        })
      );
      cyto.position.z = -0.95;
      root.add(cyto);

      const vac = new THREE.Mesh(
        new THREE.SphereGeometry(1.05, 32, 24),
        new THREE.MeshPhysicalMaterial({
          color: 0x38bdf8,
          roughness: 0.15,
          transmission: 0.45,
          transparent: true,
          opacity: 0.72,
        })
      );
      vac.scale.set(1.18, 0.85, 0.68);
      vac.position.set(0.35, -0.3, 0.05);
      registerOrganelle("vacuole", vac, new THREE.Vector3(0.35, -0.25, 0.35));

      const nucGroup = createDetailedNucleusGroup();
      nucGroup.scale.setScalar(0.8);
      nucGroup.position.set(-0.95, 0.72, 0.18);
      registerOrganelle("nucleus", nucGroup, new THREE.Vector3(-0.35, 0.35, 0.45));

      const rer = createRoughERGroup(new THREE.Vector3(-0.95, 0.72, 0.12));
      rer.scale.setScalar(0.72);
      registerOrganelle("er", rer, new THREE.Vector3(-0.45, 0.25, 0.35));

      [
        [-1.35, -0.75, 0.22, 0.3],
        [1.15, 0.85, 0.2, -0.4],
        [1.35, -0.95, 0.25, 0.5],
        [-0.2, 1.35, 0.2, 0.15],
      ].forEach(([x, y, z, rz]) => {
        const ch = createChloroplastGroup();
        ch.position.set(x, y, z);
        ch.rotation.z = rz;
        registerOrganelle("chloroplast", ch, new THREE.Vector3(x * 0.25, y * 0.25, 0.3));
      });

      [
        [-1.35, -0.05, 0.28, 0.4],
        [0.45, 1.25, 0.26, -0.3],
      ].forEach(([x, y, z, rz]) => {
        const m = createDetailedMitochondrionGroup();
        m.scale.setScalar(0.82);
        m.position.set(x, y, z);
        m.rotation.z = rz;
        registerOrganelle("mitochondria", m, new THREE.Vector3(x * 0.25, y * 0.25, 0.35));
      });

      const golgi = createDetailedGolgiGroup();
      golgi.position.set(-0.45, -1.25, 0.25);
      registerOrganelle("golgi", golgi, new THREE.Vector3(-0.2, -0.4, 0.35));
    } else {
      // ============================================================
      // UPGRADED HIGH-QUALITY ANIMAL CELL 3D CUTAWAY
      // ============================================================
      const organicDeform = (geo: THREE.BufferGeometry) => {
        const p = geo.attributes.position;
        for (let i = 0; i < p.count; i++) {
          const x = p.getX(i);
          const y = p.getY(i);
          const z = p.getZ(i);
          const wave =
            1 +
            0.045 * Math.sin(x * 1.6 + 0.5) * Math.cos(z * 1.4) +
            0.03 * Math.cos(y * 1.8 - x * 1.1);
          p.setXYZ(i, x * wave * 1.06, y * 0.88, z * wave);
        }
        geo.computeVertexNormals();
      };

      // 1. Thin semi-translucent Phospholipid Bilayer Membrane (outer + inner leaflets + channel proteins)
      const memGroup = new THREE.Group();
      const outerLeafletGeo = new THREE.SphereGeometry(2.55, 72, 54, 0, Math.PI * 2, Math.PI * 0.44, Math.PI * 0.56);
      organicDeform(outerLeafletGeo);
      const outerLeaflet = new THREE.Mesh(
        outerLeafletGeo,
        new THREE.MeshPhysicalMaterial({
          color: 0xd97706,
          roughness: 0.28,
          clearcoat: 0.4,
          transmission: 0.22,
          transparent: true,
          opacity: 0.82,
          side: THREE.DoubleSide,
        })
      );
      outerLeaflet.rotation.x = Math.PI / 2;
      memGroup.add(outerLeaflet);

      const innerLeafletGeo = new THREE.SphereGeometry(2.47, 64, 48, 0, Math.PI * 2, Math.PI * 0.45, Math.PI * 0.55);
      organicDeform(innerLeafletGeo);
      const innerLeaflet = new THREE.Mesh(
        innerLeafletGeo,
        new THREE.MeshPhysicalMaterial({
          color: 0xfde68a,
          roughness: 0.35,
          transparent: true,
          opacity: 0.7,
          side: THREE.DoubleSide,
        })
      );
      innerLeaflet.rotation.x = Math.PI / 2;
      memGroup.add(innerLeaflet);

      // Transmembrane channel proteins embedded along the bilayer rim
      const protMat = new THREE.MeshStandardMaterial({ color: 0x0f766e, roughness: 0.32 });
      const protGeo = new THREE.CapsuleGeometry(0.055, 0.12, 8, 12);
      for (let i = 0; i < 16; i++) {
        const a = (i / 16) * Math.PI * 2;
        const r = 2.52 * (1 + 0.04 * Math.sin(Math.cos(a) * 1.6) * Math.cos(Math.sin(a) * 1.4));
        const protein = new THREE.Mesh(protGeo, protMat);
        protein.position.set(Math.cos(a) * r * 1.04, Math.sin(a) * r, 0.16);
        protein.rotation.z = a + Math.PI / 2;
        memGroup.add(protein);
      }
      registerOrganelle("cell_membrane", memGroup);

      // Translucent Cytoplasm Gel Base
      const cytoGeo = new THREE.CircleGeometry(2.44, 64);
      const cyto = new THREE.Mesh(
        cytoGeo,
        new THREE.MeshPhysicalMaterial({
          color: 0xe0f2fe,
          roughness: 0.22,
          transmission: 0.35,
          transparent: true,
          opacity: 0.48,
          side: THREE.DoubleSide,
        })
      );
      cyto.scale.set(1.05, 0.98, 1);
      cyto.position.z = -0.08;
      root.add(cyto);

      // 2. Central Cutaway Nucleus (double envelope, nuclear pores, chromatin, nucleolus)
      const nucleus = createDetailedNucleusGroup();
      nucleus.position.set(0.05, 0.18, 0.24);
      registerOrganelle("nucleus", nucleus, new THREE.Vector3(0, 0.2, 0.7));

      // 3. Rough ER wrapping directly around the nuclear envelope
      const roughER = createRoughERGroup(new THREE.Vector3(0.05, 0.18, 0.14));
      registerOrganelle("er", roughER, new THREE.Vector3(-0.35, 0.25, 0.45));

      // 4. Smooth ER branching tubular network connected to Rough ER
      const smoothER = createSmoothERGroup(new THREE.Vector3(-0.95, 0.55, 0.16));
      registerOrganelle("smooth_er", smoothER, new THREE.Vector3(-0.65, 0.4, 0.4));

      // 5. Detailed Golgi Apparatus positioned near the ER
      const golgi = createDetailedGolgiGroup();
      golgi.position.set(-1.15, -0.88, 0.26);
      golgi.rotation.z = 0.48;
      registerOrganelle("golgi", golgi, new THREE.Vector3(-0.55, -0.5, 0.45));

      // 6. Structured Cutaway Mitochondria with folded cristae
      [
        { pos: [1.38, 0.85, 0.24], rot: [0.15, -0.25, -0.45], exp: [0.55, 0.45, 0.45] },
        { pos: [1.32, -0.88, 0.26], rot: [-0.1, 0.2, 0.55], exp: [0.55, -0.45, 0.45] },
        { pos: [-0.22, -1.52, 0.22], rot: [0.12, 0.1, 0.15], exp: [-0.1, -0.6, 0.4] },
      ].forEach(({ pos, rot, exp }) => {
        const m = createDetailedMitochondrionGroup();
        m.position.set(pos[0], pos[1], pos[2]);
        m.rotation.set(rot[0], rot[1], rot[2]);
        registerOrganelle("mitochondria", m, new THREE.Vector3(exp[0], exp[1], exp[2]));
      });

      // 7. Centrosome with orthogonal Centrioles near the Nucleus
      const centrosome = createCentrosomeGroup();
      centrosome.position.set(0.88, 0.92, 0.26);
      registerOrganelle("centrosome", centrosome, new THREE.Vector3(0.45, 0.55, 0.5));

      // 8. Lysosomes & Transport Vesicles (translucent membrane with internal enzyme granules)
      [
        [1.68, 0.05, 0.24, 0.21],
        [0.65, -1.42, 0.24, 0.18],
        [-1.68, -0.05, 0.24, 0.19],
      ].forEach(([x, y, z, r]) => {
        const lysGroup = new THREE.Group();
        lysGroup.position.set(x, y, z);
        const shell = new THREE.Mesh(
          new THREE.SphereGeometry(r, 22, 18),
          new THREE.MeshPhysicalMaterial({
            color: 0xbe123c,
            roughness: 0.25,
            transmission: 0.35,
            transparent: true,
            opacity: 0.82,
          })
        );
        lysGroup.add(shell);
        const granMat = new THREE.MeshStandardMaterial({ color: 0xfda4af, roughness: 0.4 });
        for (let k = 0; k < 4; k++) {
          const gr = new THREE.Mesh(new THREE.SphereGeometry(r * 0.22, 10, 8), granMat);
          gr.position.set(
            Math.cos(k * 1.6) * r * 0.38,
            Math.sin(k * 1.6) * r * 0.38,
            0.02
          );
          lysGroup.add(gr);
        }
        registerOrganelle("lysosomes", lysGroup, new THREE.Vector3(x * 0.3, y * 0.3, 0.4));
      });

      // 9. Cytoskeleton filaments radiating through cytoplasm
      registerOrganelle("cytoskeleton", createCytoskeletonGroup(), new THREE.Vector3(0, 0, 0.2));
    }

    // Free Ribosomes distributed in cytoplasm
    const riboGroup = new THREE.Group();
    const riboMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.45 });
    const riboGeo = new THREE.SphereGeometry(0.036, 8, 8);
    for (let i = 0; i < 28; i++) {
      const a = (i / 28) * Math.PI * 2;
      const r = 1.25 + (i % 4) * 0.24;
      const dot = new THREE.Mesh(riboGeo, riboMat);
      dot.position.set(Math.cos(a) * r, Math.sin(a) * r, 0.22 + (i % 2) * 0.06);
      riboGroup.add(dot);
    }
    registerOrganelle("ribosomes", riboGroup, new THREE.Vector3(0, 0, 0.3));

    // Raycasting for organelle selection
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    const handleClick = (e: MouseEvent) => {
      if (!onSelectOrganelle) return;
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(root.children, true);
      for (const h of hits) {
        const oid = h.object.userData?.organelleId;
        if (oid) {
          onSelectOrganelle(oid);
          break;
        }
      }
    };
    renderer.domElement.addEventListener("click", handleClick);

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || 560;
      const h = container.clientHeight || 420;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener("resize", onResize);

    let raf = 0;
    const clock = new THREE.Clock();
    const tmpBox = new THREE.Box3();
    const tmpCenter = new THREE.Vector3();
    const desiredTarget = new THREE.Vector3();

    const animate = () => {
      raf = requestAnimationFrame(animate);
      const t = clock.getElapsedTime();
      const sel = selectedRef.current;
      const isExploded = explodedRef.current;
      const isIsolated = isolatedRef.current && !!sel;

      // Smooth Exploded-View interpolation + non-destructive highlight + isolation ghosting
      organelleGroups.forEach((objs, id) => {
        const isSel = sel === id;
        const pulse = isSel ? 0.24 + 0.14 * Math.sin(t * 4.5) : 0;

        objs.forEach((obj) => {
          const rest = restPositions.get(obj);
          const off = explodeOffsets.get(obj);
          if (rest && off) {
            const targetPos = isExploded ? rest.clone().add(off) : rest;
            obj.position.lerp(targetPos, 0.08);
          }

          obj.traverse((c) => {
            const mesh = c as THREE.Mesh;
            if (mesh.isMesh && mesh.material && !Array.isArray(mesh.material)) {
              const mat = mesh.material as THREE.MeshStandardMaterial;
              if ("emissive" in mat) {
                mat.emissive.setHex(isSel ? 0xfef08a : 0x000000);
                mat.emissiveIntensity = pulse;
              }
              if (isIsolated && !isSel) {
                mat.transparent = true;
                mat.opacity = 0.12;
              } else if (mesh.userData.baseOpacity !== undefined) {
                mat.transparent = mesh.userData.baseTransparent;
                mat.opacity = mesh.userData.baseOpacity;
              }
            }
          });
        });
      });

      // Smooth camera target focus when in Isolated Organelle Inspection mode
      if (isIsolated && sel && organelleGroups.has(sel)) {
        const primaryObj = organelleGroups.get(sel)![0];
        tmpBox.setFromObject(primaryObj);
        tmpBox.getCenter(tmpCenter);
        desiredTarget.copy(tmpCenter);
        controls.target.lerp(desiredTarget, 0.08);
      } else {
        controls.target.lerp(defaultTarget, 0.06);
      }

      controls.update();
      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", onResize);
      renderer.domElement.removeEventListener("click", handleClick);
      controls.dispose();
      renderer.dispose();
    };
  }, [specimen, onSelectOrganelle]);

  return <div ref={mountRef} className="w-full h-full min-h-[300px] cursor-grab active:cursor-grabbing" />;
};
