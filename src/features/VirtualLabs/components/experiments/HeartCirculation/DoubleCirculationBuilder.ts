import * as THREE from "three";

export type CirculationSubMode = "complete" | "pulmonary" | "systemic";
export type VesselStepRole = "vena_cava" | "pulmonary_artery" | "pulmonary_veins" | "aorta_body";

interface AnatomicalVesselSegment {
  curve: THREE.CatmullRomCurve3;
  vesselMesh: THREE.Mesh;
  cells: THREE.Mesh[];
  startHex: number;
  endHex: number;
  tStart: number;
  tEnd: number;
  isPulmonary: boolean;
  role: VesselStepRole;
}

export interface DoubleCirculationRig {
  root: THREE.Group;
  pulmonaryGroup: THREE.Group;
  systemicGroup: THREE.Group;
  labelsGroup: THREE.Group;
  update: (
    t: number,
    mode: CirculationSubMode,
    showLabels: boolean,
    activeTraceIdx?: number | null
  ) => void;
}

function makeBadgeSprite(text: string, borderHex: string): THREE.Sprite {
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
  ctx.font = "800 40px system-ui, -apple-system, Segoe UI, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(text, 320, 66);

  const tex = new THREE.CanvasTexture(c);
  tex.minFilter = THREE.LinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false }));
  sp.scale.set(1.45, 0.29, 1);
  return sp;
}

function addAnatomicalVessel(
  parent: THREE.Group,
  pts: [number, number, number][],
  radius: number,
  vesselHex: number,
  startHex: number,
  endHex: number,
  cellCount: number,
  isPulmonary: boolean,
  role: VesselStepRole,
  tStart = 0.8,
  tEnd = 1.0
): AnatomicalVesselSegment {
  const curve = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)));
  const vesselMat = new THREE.MeshPhysicalMaterial({
    color: vesselHex,
    roughness: 0.34,
    clearcoat: 0.22,
    transparent: true,
    opacity: 0.55,
  });
  const vesselMesh = new THREE.Mesh(new THREE.TubeGeometry(curve, 32, radius, 12, false), vesselMat);
  parent.add(vesselMesh);

  const cells: THREE.Mesh[] = [];
  const geo = new THREE.SphereGeometry(radius * 0.94, 12, 10);
  for (let i = 0; i < cellCount; i++) {
    const mat = new THREE.MeshPhysicalMaterial({
      color: startHex,
      emissive: startHex,
      emissiveIntensity: 0.65,
      roughness: 0.18,
    });
    const m = new THREE.Mesh(geo, mat);
    m.scale.set(1, 0.7, 1.45);
    parent.add(m);
    cells.push(m);
  }

  return { curve, vesselMesh, cells, startHex, endHex, tStart, tEnd, isPulmonary, role };
}

/** Recognizable translucent anatomical human body silhouette (Head, Neck, Torso, Arms, Legs) */
function createHumanBodySilhouette(): THREE.Group {
  const body = new THREE.Group();
  const mat = new THREE.MeshPhysicalMaterial({
    color: 0x64748b,
    roughness: 0.45,
    transparent: true,
    opacity: 0.22,
    depthWrite: false,
    side: THREE.DoubleSide,
  });

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.56, 24, 20), mat);
  head.scale.set(0.88, 1.08, 0.85);
  head.position.set(0, 2.38, -0.35);

  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.28, 0.45, 16), mat);
  neck.position.set(0, 1.72, -0.35);

  const torso = new THREE.Mesh(new THREE.CapsuleGeometry(1.18, 1.65, 10, 24), mat);
  torso.scale.set(1.12, 1.0, 0.48);
  torso.position.set(0, 0.15, -0.35);

  // Arms
  const armL = new THREE.Mesh(new THREE.CapsuleGeometry(0.24, 1.75, 8, 14), mat);
  armL.position.set(-1.62, 0.22, -0.35);
  armL.rotation.z = -0.14;
  const armR = armL.clone();
  armR.position.x = 1.62;
  armR.rotation.z = 0.14;

  // Legs
  const legL = new THREE.Mesh(new THREE.CapsuleGeometry(0.32, 1.85, 8, 16), mat);
  legL.position.set(-0.56, -2.05, -0.35);
  const legR = legL.clone();
  legR.position.x = 0.56;

  body.add(head, neck, torso, armL, armR, legL, legR);
  return body;
}

export function buildDoubleCirculation3D(): DoubleCirculationRig {
  const root = new THREE.Group();
  const pulmonaryGroup = new THREE.Group();
  const systemicGroup = new THREE.Group();
  const labelsGroup = new THREE.Group();
  root.add(pulmonaryGroup, systemicGroup, labelsGroup);

  const VENOUS_BLUE = 0x1d4ed8;
  const ARTERIAL_RED = 0xdc2626;
  const segments: AnatomicalVesselSegment[] = [];

  // 1. TRACHEA & MAIN BRONCHI
  const airwayMat = new THREE.MeshStandardMaterial({
    color: 0xe2e8f0,
    roughness: 0.55,
    transparent: true,
    opacity: 0.55,
  });
  const trachea = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.095, 1.25, 16), airwayMat);
  trachea.position.set(0, 1.38, -0.45);
  root.add(trachea);

  // 2. PULMONARY ARTERIES (Blue — Right Ventricle -> Pulmonary Trunk -> Left & Right Lung Hila)
  segments.push(
    addAnatomicalVessel(
      pulmonaryGroup,
      [
        [-0.18, 0.22, 0.22],
        [-0.24, 0.52, 0.08],
        [-0.78, 0.42, -0.18],
        [-1.25, 0.18, -0.34],
      ],
      0.068,
      VENOUS_BLUE,
      VENOUS_BLUE,
      ARTERIAL_RED,
      6,
      true,
      "pulmonary_artery",
      0.78,
      1.0
    ),
    addAnatomicalVessel(
      pulmonaryGroup,
      [
        [-0.18, 0.22, 0.22],
        [-0.08, 0.54, 0.06],
        [0.76, 0.40, -0.18],
        [1.24, 0.16, -0.34],
      ],
      0.068,
      VENOUS_BLUE,
      VENOUS_BLUE,
      ARTERIAL_RED,
      6,
      true,
      "pulmonary_artery",
      0.78,
      1.0
    )
  );

  // 3. PULMONARY VEINS (Red — Left & Right Lung Hila -> Left Atrium)
  segments.push(
    addAnatomicalVessel(
      pulmonaryGroup,
      [
        [-1.25, -0.08, -0.32],
        [-0.76, -0.02, -0.14],
        [0.24, 0.10, 0.12],
      ],
      0.058,
      ARTERIAL_RED,
      ARTERIAL_RED,
      ARTERIAL_RED,
      5,
      true,
      "pulmonary_veins"
    ),
    addAnatomicalVessel(
      pulmonaryGroup,
      [
        [1.24, -0.08, -0.32],
        [0.76, -0.02, -0.10],
        [0.34, 0.10, 0.14],
      ],
      0.058,
      ARTERIAL_RED,
      ARTERIAL_RED,
      ARTERIAL_RED,
      5,
      true,
      "pulmonary_veins"
    )
  );

  // 4. SYSTEMIC ARTERIES (Red — Aorta branching to Head, Arms, Abdomen & Both Legs)
  segments.push(
    // Carotid Artery -> Head Capillaries
    addAnatomicalVessel(
      systemicGroup,
      [
        [0.18, 0.26, 0.18],
        [0.22, 0.96, 0.04],
        [0.16, 1.65, -0.10],
        [0.10, 2.28, -0.18],
      ],
      0.065,
      ARTERIAL_RED,
      ARTERIAL_RED,
      VENOUS_BLUE,
      5,
      false,
      "aorta_body",
      0.78,
      1.0
    ),
    // Left Arm (Subclavian -> Brachial Artery)
    addAnatomicalVessel(
      systemicGroup,
      [
        [0.22, 0.96, 0.04],
        [1.15, 1.08, -0.18],
        [1.56, 0.35, -0.26],
        [1.72, -0.55, -0.28],
      ],
      0.052,
      ARTERIAL_RED,
      ARTERIAL_RED,
      VENOUS_BLUE,
      5,
      false,
      "aorta_body",
      0.8,
      1.0
    ),
    // Right Arm (Subclavian -> Brachial Artery)
    addAnatomicalVessel(
      systemicGroup,
      [
        [0.22, 0.96, 0.04],
        [-1.15, 1.08, -0.18],
        [-1.56, 0.35, -0.26],
        [-1.72, -0.55, -0.28],
      ],
      0.052,
      ARTERIAL_RED,
      ARTERIAL_RED,
      VENOUS_BLUE,
      5,
      false,
      "aorta_body",
      0.8,
      1.0
    ),
    // Descending Aorta -> Left Leg (Iliac -> Femoral Artery)
    addAnatomicalVessel(
      systemicGroup,
      [
        [0.22, 0.96, 0.04],
        [0.36, 0.45, -0.22],
        [0.22, -0.85, -0.22],
        [0.52, -1.55, -0.24],
        [0.56, -2.75, -0.26],
      ],
      0.078,
      ARTERIAL_RED,
      ARTERIAL_RED,
      VENOUS_BLUE,
      8,
      false,
      "aorta_body",
      0.82,
      1.0
    ),
    // Abdominal Aorta -> Right Leg (Iliac -> Femoral Artery)
    addAnatomicalVessel(
      systemicGroup,
      [
        [0.22, -0.85, -0.22],
        [-0.45, -1.55, -0.24],
        [-0.50, -2.75, -0.26],
      ],
      0.062,
      ARTERIAL_RED,
      ARTERIAL_RED,
      VENOUS_BLUE,
      5,
      false,
      "aorta_body",
      0.78,
      1.0
    )
  );

  // 5. SYSTEMIC VEINS & VENA CAVA (Blue — Head, Arms & Both Legs -> SVC & IVC -> Right Atrium)
  segments.push(
    // Head -> Jugular -> Superior Vena Cava -> Right Atrium
    addAnatomicalVessel(
      systemicGroup,
      [
        [-0.14, 2.28, -0.18],
        [-0.28, 1.55, -0.06],
        [-0.38, 0.88, 0.08],
        [-0.32, 0.30, 0.18],
      ],
      0.065,
      VENOUS_BLUE,
      VENOUS_BLUE,
      VENOUS_BLUE,
      5,
      false,
      "vena_cava"
    ),
    // Right Leg -> Inferior Vena Cava -> Right Atrium
    addAnatomicalVessel(
      systemicGroup,
      [
        [-0.62, -2.75, -0.26],
        [-0.54, -1.55, -0.22],
        [-0.32, -0.85, -0.14],
        [-0.38, -0.05, 0.04],
        [-0.32, 0.24, 0.16],
      ],
      0.078,
      VENOUS_BLUE,
      VENOUS_BLUE,
      VENOUS_BLUE,
      8,
      false,
      "vena_cava"
    ),
    // Left Arm Venous Return -> Subclavian Vein -> Superior Vena Cava
    addAnatomicalVessel(
      systemicGroup,
      [
        [1.76, -0.55, -0.22],
        [1.58, 0.35, -0.20],
        [1.12, 0.98, -0.10],
        [-0.38, 0.88, 0.08],
      ],
      0.052,
      VENOUS_BLUE,
      VENOUS_BLUE,
      VENOUS_BLUE,
      5,
      false,
      "vena_cava"
    ),
    // Right Arm Venous Return -> Subclavian Vein -> Superior Vena Cava
    addAnatomicalVessel(
      systemicGroup,
      [
        [-1.76, -0.55, -0.22],
        [-1.58, 0.35, -0.20],
        [-1.12, 0.98, -0.10],
        [-0.38, 0.88, 0.08],
      ],
      0.052,
      VENOUS_BLUE,
      VENOUS_BLUE,
      VENOUS_BLUE,
      5,
      false,
      "vena_cava"
    ),
    // Left Leg -> Iliac Vein -> Inferior Vena Cava
    addAnatomicalVessel(
      systemicGroup,
      [
        [0.64, -2.75, -0.26],
        [0.54, -1.55, -0.22],
        [-0.32, -0.85, -0.14],
      ],
      0.062,
      VENOUS_BLUE,
      VENOUS_BLUE,
      VENOUS_BLUE,
      5,
      false,
      "vena_cava"
    )
  );

  // 6. CLEAN ANATOMICAL LABELS (All within camera framing — zero clipping)
  const labelSpecs: [string, [number, number, number], string][] = [
    ["Head & Upper Body", [0, 2.28, 0.05], "#94a3b8"],
    ["Lower Body & Limbs", [0, -2.35, 0.05], "#94a3b8"],
    ["Right Lung (O₂ In)", [-1.95, 0.52, 0.05], "#38bdf8"],
    ["Left Lung (O₂ In)", [1.95, 0.52, 0.05], "#38bdf8"],
    ["Aorta (O₂-Rich)", [1.10, -0.95, 0.05], "#ef4444"],
    ["Vena Cava (O₂-Poor)", [-1.12, -0.95, 0.05], "#3b82f6"],
  ];
  labelSpecs.forEach(([txt, pos, hex]) => {
    const sp = makeBadgeSprite(txt, hex);
    sp.position.set(pos[0], pos[1], pos[2]);
    labelsGroup.add(sp);
  });

  // Map 8-step CIRCULATION_TRACE index -> which vessel role to highlight
  const stepToRole = (idx: number | null | undefined): VesselStepRole | null => {
    if (idx === null || idx === undefined) return null;
    if (idx === 0 || idx === 1) return "vena_cava";
    if (idx === 2 || idx === 3 || idx === 4) return "pulmonary_artery";
    if (idx === 5 || idx === 6) return "pulmonary_veins";
    return "aorta_body";
  };

  const cStart = new THREE.Color();
  const cEnd = new THREE.Color();
  const cTmp = new THREE.Color();
  const upVec = new THREE.Vector3(0, 1, 0);

  const update = (
    t: number,
    mode: CirculationSubMode,
    showLabels: boolean,
    activeTraceIdx?: number | null
  ) => {
    const showPulm = mode === "complete" || mode === "pulmonary";
    const showSys = mode === "complete" || mode === "systemic";
    const highlightRole = stepToRole(activeTraceIdx);

    segments.forEach((seg) => {
      const modeVisible = seg.isPulmonary ? showPulm : showSys;
      const isHighlighted = highlightRole === null || seg.role === highlightRole;
      const vMat = seg.vesselMesh.material as THREE.MeshPhysicalMaterial;
      vMat.opacity = !modeVisible ? 0.06 : isHighlighted ? 0.78 : 0.16;

      cStart.setHex(seg.startHex);
      cEnd.setHex(seg.endHex);

      seg.cells.forEach((cell, idx) => {
        cell.visible = modeVisible && isHighlighted;
        if (!cell.visible) return;
        const speed = seg.isPulmonary ? 0.28 : 0.22;
        const u = (t * speed + idx / seg.cells.length) % 1;
        const pos = seg.curve.getPointAt(u);
        const tan = seg.curve.getTangentAt(u);
        cell.position.copy(pos);
        cell.quaternion.setFromUnitVectors(upVec, tan.normalize());

        const blend = THREE.MathUtils.clamp(
          (u - seg.tStart) / Math.max(0.01, seg.tEnd - seg.tStart),
          0,
          1
        );
        cTmp.copy(cStart).lerp(cEnd, blend);
        const m = cell.material as THREE.MeshPhysicalMaterial;
        m.color.copy(cTmp);
        m.emissive.copy(cTmp);
      });
    });

    labelsGroup.visible = showLabels;
  };

  return { root, pulmonaryGroup, systemicGroup, labelsGroup, update };
}
