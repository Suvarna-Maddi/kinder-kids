import * as THREE from "three";
import { HeartStructureId } from "./heartCirculationData";

export interface HingedValveRig {
  group: THREE.Group;
  leftLeaflet: THREE.Group;
  rightLeaflet: THREE.Group;
  openSign: number; // +1 swings down (AV valves), -1 swings up (Semilunar valves)
}

export interface SectionalHeartRig {
  root: THREE.Group;
  labelsGroup: THREE.Group;
  ventricleWalls: THREE.Group;
  valves: {
    tricuspid: HingedValveRig;
    mitral: HingedValveRig;
    pulmonary: HingedValveRig;
    aortic: HingedValveRig;
  };
  streams: {
    rvInflow: { curve: THREE.CatmullRomCurve3; tube: THREE.Mesh; droplets: THREE.Mesh[] };
    rvEject: { curve: THREE.CatmullRomCurve3; tube: THREE.Mesh; droplets: THREE.Mesh[] };
    lvInflow: { curve: THREE.CatmullRomCurve3; tube: THREE.Mesh; droplets: THREE.Mesh[] };
    lvEject: { curve: THREE.CatmullRomCurve3; tube: THREE.Mesh; droplets: THREE.Mesh[] };
  };
}

/** Procedural striated cardiac myocardium / endocardium texture */
function createCardiacTissueTexture(baseHex: string, fiberHex: string): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext("2d")!;
  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 256, 256);

  // Organic striated muscle fibers
  ctx.strokeStyle = fiberHex;
  ctx.globalAlpha = 0.28;
  for (let i = 0; i < 160; i++) {
    ctx.lineWidth = 1 + (i % 3);
    ctx.beginPath();
    const y0 = (i / 160) * 256;
    ctx.moveTo(0, y0);
    ctx.bezierCurveTo(85, y0 + Math.sin(i) * 14, 170, y0 - Math.cos(i) * 14, 256, y0 + 6);
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 2);
  return tex;
}

function makeLabelSprite(text: string, bg = "rgba(15,23,42,0.94)", accent = "#ffffff"): THREE.Sprite {
  const canvas = document.createElement("canvas");
  canvas.width = 640;
  canvas.height = 128;
  const ctx = canvas.getContext("2d")!;
  ctx.clearRect(0, 0, 640, 128);

  ctx.fillStyle = bg;
  ctx.beginPath();
  ctx.roundRect(14, 16, 612, 96, 48);
  ctx.fill();
  ctx.strokeStyle = accent;
  ctx.lineWidth = 6;
  ctx.stroke();

  ctx.fillStyle = "#ffffff";
  ctx.font = "800 42px system-ui, -apple-system, Segoe UI, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(text, 320, 66);

  const tex = new THREE.CanvasTexture(canvas);
  tex.minFilter = THREE.LinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false });
  const sprite = new THREE.Sprite(mat);
  sprite.scale.set(1.02, 0.205, 1);
  return sprite;
}

/** Realistic curved fibrous multi-leaflet valve */
function createHingedValve(
  id: HeartStructureId,
  pos: [number, number, number],
  width: number,
  openSign: number,
  rotZ = 0,
  addChordae = false
): HingedValveRig {
  const group = new THREE.Group();
  group.position.set(pos[0], pos[1], pos[2]);
  group.rotation.z = rotZ;

  const ringMat = new THREE.MeshPhysicalMaterial({
    color: 0xfef3c7,
    roughness: 0.38,
    clearcoat: 0.25,
  });
  const leafletMat = new THREE.MeshPhysicalMaterial({
    color: 0xfffbeb,
    roughness: 0.26,
    clearcoat: 0.45,
    transmission: 0.18,
    transparent: true,
    opacity: 0.94,
    side: THREE.DoubleSide,
  });

  // Fibrous valve annulus ring
  const annulus = new THREE.Mesh(new THREE.TorusGeometry(width * 0.5, 0.026, 10, 24), ringMat);
  annulus.rotation.x = Math.PI / 2;
  annulus.scale.set(1, 0.42, 1);
  group.add(annulus);

  const cuspLen = width * 0.52;
  // Curved anatomical cusp leaflet (bent organic sail, not a flat box!)
  const cuspGeo = new THREE.SphereGeometry(cuspLen * 0.65, 16, 12, 0, Math.PI, 0, Math.PI * 0.55);

  const leftLeaflet = new THREE.Group();
  leftLeaflet.position.set(-width / 2, 0, 0);
  const lMesh = new THREE.Mesh(cuspGeo, leafletMat);
  lMesh.scale.set(0.82, 0.22, 0.45);
  lMesh.position.set(cuspLen * 0.48, 0, 0);
  lMesh.userData.structureId = id;
  leftLeaflet.add(lMesh);

  const rightLeaflet = new THREE.Group();
  rightLeaflet.position.set(width / 2, 0, 0);
  const rMesh = new THREE.Mesh(cuspGeo, leafletMat);
  rMesh.scale.set(0.82, 0.22, 0.45);
  rMesh.position.set(-cuspLen * 0.48, 0, 0);
  rMesh.userData.structureId = id;
  rightLeaflet.add(rMesh);

  // Delicate glistening chordae tendineae anchoring AV valves down to papillary muscles
  if (addChordae) {
    const chordMat = new THREE.MeshStandardMaterial({ color: 0xfde68a, roughness: 0.35 });
    [-0.14, -0.05, 0.05, 0.14].forEach((xOff) => {
      const curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(xOff, -0.04, 0.02),
        new THREE.Vector3(xOff * 1.15, -0.26, -0.04),
        new THREE.Vector3(xOff * 0.9, -0.48, -0.08),
      ]);
      const cord = new THREE.Mesh(new THREE.TubeGeometry(curve, 12, 0.009, 6, false), chordMat);
      group.add(cord);
    });
  }

  group.add(leftLeaflet, rightLeaflet);
  return { group, leftLeaflet, rightLeaflet, openSign };
}

/** Creates a true 3D concave hollow anatomical cavity bowl */
function createHollowCavity(
  id: HeartStructureId,
  pos: [number, number, number],
  scale: [number, number, number],
  mat: THREE.Material
): THREE.Mesh {
  // Back hemisphere rendered on BackSide creates a genuine recessed 3D concave chamber!
  const geo = new THREE.SphereGeometry(0.45, 36, 28, Math.PI, Math.PI, 0, Math.PI);
  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.set(pos[0], pos[1], pos[2]);
  mesh.scale.set(scale[0], scale[1], scale[2]);
  mesh.userData.structureId = id;
  mesh.receiveShadow = true;
  return mesh;
}

export function buildSectionalHeart3D(): SectionalHeartRig {
  const root = new THREE.Group();
  const labelsGroup = new THREE.Group();
  const ventricleWalls = new THREE.Group();
  root.add(ventricleWalls, labelsGroup);

  const myoTex = createCardiacTissueTexture("#991b1b", "#450a0a");
  const cutTex = createCardiacTissueTexture("#dc2626", "#7f1d1d");
  const venousTex = createCardiacTissueTexture("#3b1630", "#1e0b1a");
  const arterialTex = createCardiacTissueTexture("#6e1423", "#3a0912");

  const outerMyoMat = new THREE.MeshPhysicalMaterial({
    map: myoTex,
    roughness: 0.38,
    clearcoat: 0.28,
    clearcoatRoughness: 0.35,
  });
  const cutWallMat = new THREE.MeshPhysicalMaterial({
    map: cutTex,
    roughness: 0.44,
    clearcoat: 0.18,
  });
  const venousCavityMat = new THREE.MeshPhysicalMaterial({
    map: venousTex,
    roughness: 0.48,
    clearcoat: 0.22,
    side: THREE.BackSide,
  });
  const arterialCavityMat = new THREE.MeshPhysicalMaterial({
    map: arterialTex,
    roughness: 0.48,
    clearcoat: 0.22,
    side: THREE.BackSide,
  });

  // 1. SCULPTED 3D POSTERIOR HEART SHELL (Organic pear-shaped 3D cardiac body, not a flat slab)
  const shellGeo = new THREE.SphereGeometry(1.32, 56, 44, Math.PI, Math.PI, 0, Math.PI);
  const pos = shellGeo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    let x = pos.getX(i);
    let y = pos.getY(i);
    let z = pos.getZ(i);
    // Taper inferiorly toward cardiac apex tilted slightly to viewer's bottom-right (+x)
    if (y < 0) {
      const t = Math.min(1, Math.abs(y) / 1.32);
      x = x * (1 - 0.38 * t) + 0.22 * t;
      z = z * (1 - 0.28 * t);
      y *= 1.15;
    } else {
      y *= 0.92;
    }
    pos.setXYZ(i, x * 0.96, y, z * 0.72);
  }
  shellGeo.computeVertexNormals();
  const posteriorShell = new THREE.Mesh(shellGeo, outerMyoMat);
  posteriorShell.position.set(0, -0.04, 0.04);
  posteriorShell.castShadow = true;
  posteriorShell.receiveShadow = true;
  root.add(posteriorShell);

  // 2. CURVED MUSCULAR CUT-WALL RIMS (Visibly THICK Left Ventricular Wall vs thinner Right Ventricular Wall!)
  // Thick Left Ventricular outer muscular wall (viewer's right, anatomical left — ~3x thicker!)
  const lvWallCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.98, 0.22, 0.06),
    new THREE.Vector3(1.06, -0.35, 0.06),
    new THREE.Vector3(0.76, -1.04, 0.06),
    new THREE.Vector3(0.22, -1.36, 0.06),
  ]);
  const lvOuterWall = new THREE.Mesh(
    new THREE.TubeGeometry(lvWallCurve, 32, 0.21, 16, false),
    cutWallMat
  );
  lvOuterWall.userData.structureId = "leftVentricle";
  ventricleWalls.add(lvOuterWall);

  // Thinner Right Ventricular outer muscular wall (viewer's left, anatomical right)
  const rvWallCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-1.04, 0.20, 0.06),
    new THREE.Vector3(-1.02, -0.42, 0.06),
    new THREE.Vector3(-0.62, -1.02, 0.06),
    new THREE.Vector3(0.08, -1.34, 0.06),
  ]);
  const rvOuterWall = new THREE.Mesh(
    new THREE.TubeGeometry(rvWallCurve, 32, 0.105, 14, false),
    cutWallMat
  );
  rvOuterWall.userData.structureId = "rightVentricle";
  ventricleWalls.add(rvOuterWall);

  // Upper Atrial muscular rims (thin-walled atria)
  const raRimCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-1.04, 0.22, 0.06),
    new THREE.Vector3(-1.02, 0.78, 0.06),
    new THREE.Vector3(-0.55, 1.02, 0.06),
    new THREE.Vector3(-0.04, 0.92, 0.06),
  ]);
  root.add(new THREE.Mesh(new THREE.TubeGeometry(raRimCurve, 24, 0.075, 12, false), cutWallMat));

  const laRimCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.98, 0.22, 0.06),
    new THREE.Vector3(1.00, 0.76, 0.06),
    new THREE.Vector3(0.55, 0.98, 0.06),
    new THREE.Vector3(0.04, 0.92, 0.06),
  ]);
  root.add(new THREE.Mesh(new THREE.TubeGeometry(laRimCurve, 24, 0.08, 12, false), cutWallMat));

  // 3. FOUR TRUE HOLLOW 3D CONCAVE CHAMBER CAVITIES
  root.add(createHollowCavity("rightAtrium", [-0.55, 0.54, 0.06], [0.98, 0.82, 0.95], venousCavityMat));
  root.add(createHollowCavity("leftAtrium", [0.52, 0.54, 0.06], [0.96, 0.80, 0.95], arterialCavityMat));
  ventricleWalls.add(
    createHollowCavity("rightVentricle", [-0.46, -0.46, 0.06], [1.05, 1.48, 1.05], venousCavityMat)
  );
  ventricleWalls.add(
    createHollowCavity("leftVentricle", [0.46, -0.48, 0.06], [0.88, 1.52, 1.05], arterialCavityMat)
  );

  // 4. SCULPTED MUSCULAR INTERATRIAL & INTERVENTRICULAR SEPTUM
  const septumCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.0, 0.90, 0.06),
    new THREE.Vector3(-0.02, 0.24, 0.08),
    new THREE.Vector3(0.02, -0.45, 0.09),
    new THREE.Vector3(0.14, -1.28, 0.06),
  ]);
  const septum = new THREE.Mesh(
    new THREE.TubeGeometry(septumCurve, 28, 0.135, 16, false),
    cutWallMat
  );
  septum.userData.structureId = "septum";
  root.add(septum);

  // 5. MAJOR ANATOMICAL BLOOD VESSELS
  const makeVessel = (
    id: HeartStructureId,
    pts: [number, number, number][],
    radius: number,
    hex: number
  ) => {
    const curve = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)));
    const mesh = new THREE.Mesh(
      new THREE.TubeGeometry(curve, 32, radius, 18, false),
      new THREE.MeshPhysicalMaterial({ color: hex, roughness: 0.32, clearcoat: 0.3 })
    );
    mesh.castShadow = true;
    mesh.userData.structureId = id;
    root.add(mesh);
    return mesh;
  };

  // Superior & Inferior Vena Cava -> Right Atrium (Venous Blue)
  makeVessel("superiorVenaCava", [[-0.76, 1.56, -0.14], [-0.70, 1.05, -0.10], [-0.60, 0.65, -0.06]], 0.19, 0x1d4ed8);
  makeVessel("inferiorVenaCava", [[-0.80, -1.46, -0.24], [-0.76, -0.35, -0.22], [-0.70, 0.35, -0.12]], 0.17, 0x1e40af);

  // Pulmonary Artery <- Right Ventricle (Blue-violet trunk arching up-left)
  makeVessel("pulmonaryArtery", [[-0.24, 0.02, -0.02], [-0.22, 0.68, 0.02], [-0.52, 1.26, -0.06], [-1.14, 1.24, -0.12]], 0.17, 0x3b82f6);

  // Pulmonary Veins -> Left Atrium (Oxygenated Red entering from right)
  makeVessel("pulmonaryVeins", [[1.44, 0.68, -0.12], [1.04, 0.60, -0.06], [0.76, 0.54, -0.04]], 0.11, 0xef4444);
  makeVessel("pulmonaryVeins", [[1.44, 0.36, -0.12], [1.04, 0.38, -0.06], [0.76, 0.40, -0.04]], 0.11, 0xef4444);

  // Aorta <- Left Ventricle (Crimson arch rising over top)
  makeVessel("aorta", [[0.22, 0.04, -0.08], [0.18, 0.88, -0.10], [0.02, 1.50, -0.12], [0.58, 1.54, -0.16], [0.84, 1.12, -0.22]], 0.21, 0xdc2626);

  // 6. FOUR REALISTIC HINGED ANATOMICAL VALVES (with chordae tendineae on AV valves)
  const tricuspid = createHingedValve("tricuspidValve", [-0.54, 0.14, 0.12], 0.44, 1, 0.06, true);
  const mitral = createHingedValve("mitralValve", [0.48, 0.14, 0.12], 0.40, 1, -0.06, true);
  const pulmonary = createHingedValve("pulmonaryValve", [-0.24, 0.32, 0.14], 0.27, -1, 0.18, false);
  const aortic = createHingedValve("aorticValve", [0.22, 0.34, 0.14], 0.27, -1, -0.15, false);
  root.add(tricuspid.group, mitral.group, pulmonary.group, aortic.group);

  // 7. CONTINUOUS LAMINAR BLOOD FLOW STREAMS INSIDE CAVITIES & VESSELS
  const makeFlow = (pts: [number, number, number][], hex: number) => {
    const curve = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)));
    const tube = new THREE.Mesh(
      new THREE.TubeGeometry(curve, 32, 0.042, 10, false),
      new THREE.MeshPhysicalMaterial({ color: hex, roughness: 0.2, transparent: true, opacity: 0.42 })
    );
    root.add(tube);

    const droplets: THREE.Mesh[] = [];
    const geo = new THREE.CapsuleGeometry(0.042, 0.085, 6, 10);
    const mat = new THREE.MeshPhysicalMaterial({ color: hex, emissive: hex, emissiveIntensity: 0.4, roughness: 0.2 });
    for (let i = 0; i < 6; i++) {
      const d = new THREE.Mesh(geo, mat);
      root.add(d);
      droplets.push(d);
    }
    return { curve, tube, droplets };
  };

  const rvInflow = makeFlow(
    [[-0.72, 1.25, 0.08], [-0.58, 0.56, 0.14], [-0.54, 0.12, 0.14], [-0.46, -0.58, 0.12]],
    0x2563eb
  );
  const rvEject = makeFlow(
    [[-0.42, -0.55, 0.12], [-0.26, 0.08, 0.15], [-0.24, 0.42, 0.15], [-0.52, 1.22, 0.08]],
    0x3b82f6
  );
  const lvInflow = makeFlow(
    [[1.22, 0.54, 0.08], [0.56, 0.52, 0.14], [0.48, 0.12, 0.14], [0.44, -0.62, 0.12]],
    0xdc2626
  );
  const lvEject = makeFlow(
    [[0.40, -0.60, 0.12], [0.24, 0.12, 0.15], [0.22, 0.52, 0.15], [0.06, 1.45, 0.06]],
    0xef4444
  );

  // 8. PRESERVED CRISP 3D EDUCATIONAL LABELS
  const labelSpecs: [string, [number, number, number], string][] = [
    ["Right Atrium", [-1.36, 0.58, 0.24], "#60a5fa"],
    ["Left Atrium", [1.36, 0.58, 0.24], "#f87171"],
    ["Right Ventricle", [-1.32, -0.56, 0.24], "#60a5fa"],
    ["Left Ventricle", [1.32, -0.56, 0.24], "#f87171"],
    ["Tricuspid Valve", [-0.62, 0.14, 0.34], "#fbbf24"],
    ["Mitral Valve", [0.62, 0.14, 0.34], "#fbbf24"],
    ["Pulmonary Valve", [-0.36, 0.46, 0.34], "#93c5fd"],
    ["Aortic Valve", [0.36, 0.46, 0.34], "#fca5a5"],
    ["Septum", [0.02, -0.82, 0.32], "#f43f5e"],
    ["Aorta", [0.35, 1.68, 0.20], "#ef4444"],
    ["Pulmonary Artery", [-1.05, 1.44, 0.20], "#3b82f6"],
  ];

  labelSpecs.forEach(([text, pos, accent]) => {
    const sp = makeLabelSprite(text, "rgba(15,23,42,0.88)", accent);
    sp.position.set(pos[0], pos[1], pos[2]);
    labelsGroup.add(sp);
  });

  return {
    root,
    labelsGroup,
    ventricleWalls,
    valves: { tricuspid, mitral, pulmonary, aortic },
    streams: { rvInflow, rvEject, lvInflow, lvEject },
  };
}
