// framework/biology/biologyMeshes.ts
// Shared photorealistic Three.js procedural textures, PBR materials, and biology lab apparatus builders.

import * as THREE from "three";

/** Generates a subtle procedural granite / laboratory stone countertop CanvasTexture */
export function createLabBenchTexture(theme: "daylight" | "darkroom"): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext("2d")!;

  // Base stone color
  ctx.fillStyle = theme === "daylight" ? "#e2e8f0" : "#1e293b";
  ctx.fillRect(0, 0, 512, 512);

  // Fine mineral grain speckles
  let seed = 4219;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  for (let i = 0; i < 6500; i++) {
    const x = rand() * 512;
    const y = rand() * 512;
    const r = 0.6 + rand() * 1.9;
    const bright = rand() > 0.5;
    if (theme === "daylight") {
      ctx.fillStyle = bright ? "rgba(255,255,255,0.42)" : "rgba(100,116,139,0.22)";
    } else {
      ctx.fillStyle = bright ? "rgba(148,163,184,0.16)" : "rgba(15,23,42,0.45)";
    }
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  // Subtle ceramic lab tile joints
  ctx.strokeStyle = theme === "daylight" ? "rgba(148,163,184,0.28)" : "rgba(51,65,85,0.42)";
  ctx.lineWidth = 2;
  for (let g = 0; g <= 512; g += 128) {
    ctx.beginPath();
    ctx.moveTo(g, 0);
    ctx.lineTo(g, 512);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, g);
    ctx.lineTo(512, g);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(4, 2.5);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** Generates a subtle knurled texture for coarse & fine microscope focus wheels */
export function createKnurledBumpTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 64;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#808080";
  ctx.fillRect(0, 0, 256, 64);

  for (let x = 0; x < 256; x += 6) {
    ctx.fillStyle = "#e8e8e8";
    ctx.fillRect(x, 0, 2, 64);
    ctx.fillStyle = "#2b2b2b";
    ctx.fillRect(x + 2, 0, 2, 64);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

/** Shared realistic PBR materials library for Biology lab instruments */
export function createBiologyMaterials() {
  const knurlBump = createKnurledBumpTexture();

  return {
    enamelIvory: new THREE.MeshPhysicalMaterial({
      color: 0xf1f5f9,
      roughness: 0.28,
      metalness: 0.08,
      clearcoat: 0.65,
      clearcoatRoughness: 0.18,
    }),
    castIronBlack: new THREE.MeshPhysicalMaterial({
      color: 0x1a202c,
      roughness: 0.42,
      metalness: 0.52,
      clearcoat: 0.25,
      clearcoatRoughness: 0.35,
    }),
    anodizedStage: new THREE.MeshStandardMaterial({
      color: 0x111827,
      roughness: 0.36,
      metalness: 0.62,
    }),
    chrome: new THREE.MeshStandardMaterial({
      color: 0xe2e8f0,
      roughness: 0.16,
      metalness: 0.94,
    }),
    knurledChrome: new THREE.MeshStandardMaterial({
      color: 0xcbd5e1,
      roughness: 0.32,
      metalness: 0.86,
      bumpMap: knurlBump,
      bumpScale: 0.03,
    }),
    knurledBlack: new THREE.MeshStandardMaterial({
      color: 0x1f2937,
      roughness: 0.45,
      metalness: 0.35,
      bumpMap: knurlBump,
      bumpScale: 0.035,
    }),
    brass: new THREE.MeshStandardMaterial({
      color: 0xd4a537,
      roughness: 0.24,
      metalness: 0.9,
    }),
    opticalGlass: new THREE.MeshPhysicalMaterial({
      color: 0xdbeafe,
      roughness: 0.05,
      metalness: 0.05,
      transmission: 0.88,
      ior: 1.52,
      thickness: 0.18,
      transparent: true,
      opacity: 0.92,
      clearcoat: 1.0,
    }),
    mirrorSilver: new THREE.MeshStandardMaterial({
      color: 0xf8fafc,
      roughness: 0.04,
      metalness: 0.98,
    }),
    amberGlass: new THREE.MeshPhysicalMaterial({
      color: 0xb45309,
      roughness: 0.12,
      metalness: 0.02,
      transmission: 0.65,
      ior: 1.5,
      transparent: true,
      opacity: 0.9,
      clearcoat: 0.9,
    }),
    silkCloth: new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      roughness: 0.82,
      metalness: 0.02,
    }),
    paperWhite: new THREE.MeshStandardMaterial({
      color: 0xfefce8,
      roughness: 0.9,
      metalness: 0.0,
    }),
    rubberFoot: new THREE.MeshStandardMaterial({
      color: 0x0f172a,
      roughness: 0.92,
      metalness: 0.04,
    }),
  };
}

/** Creates a realistic 75×25 mm glass microscope slide with frosted label, stained specimen, and coverslip */
export function createGlassSlideMesh(
  specimenColor = 0xe11d48,
  labelTitle = "Onion Peel"
): THREE.Group {
  const group = new THREE.Group();

  const slideGlass = new THREE.Mesh(
    new THREE.BoxGeometry(1.55, 0.035, 0.56),
    new THREE.MeshPhysicalMaterial({
      color: 0xe0f2fe,
      roughness: 0.08,
      metalness: 0.04,
      transmission: 0.82,
      transparent: true,
      opacity: 0.72,
      clearcoat: 1.0,
    })
  );
  slideGlass.castShadow = true;
  slideGlass.receiveShadow = true;
  group.add(slideGlass);

  // Frosted white paper label on left side
  const labelCanvas = document.createElement("canvas");
  labelCanvas.width = 128;
  labelCanvas.height = 128;
  const ctx = labelCanvas.getContext("2d")!;
  ctx.fillStyle = "#f8fafc";
  ctx.fillRect(0, 0, 128, 128);
  ctx.strokeStyle = "#cbd5e1";
  ctx.lineWidth = 6;
  ctx.strokeRect(6, 6, 116, 116);
  ctx.fillStyle = "#0f172a";
  ctx.font = "bold 19px sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("NCERT", 64, 48);
  ctx.font = "bold 15px sans-serif";
  ctx.fillStyle = "#be123c";
  ctx.fillText(labelTitle.slice(0, 11), 64, 82);

  const labelTex = new THREE.CanvasTexture(labelCanvas);
  labelTex.colorSpace = THREE.SRGBColorSpace;
  const labelMesh = new THREE.Mesh(
    new THREE.BoxGeometry(0.42, 0.039, 0.48),
    new THREE.MeshStandardMaterial({ map: labelTex, roughness: 0.85 })
  );
  labelMesh.position.set(-0.52, 0.003, 0);
  group.add(labelMesh);

  // Stained biological tissue specimen under coverslip
  const specimen = new THREE.Mesh(
    new THREE.CylinderGeometry(0.14, 0.14, 0.008, 24),
    new THREE.MeshStandardMaterial({
      color: specimenColor,
      roughness: 0.35,
      transparent: true,
      opacity: 0.78,
    })
  );
  specimen.position.set(0.1, 0.021, 0);
  group.add(specimen);

  // Ultra-thin glass coverslip
  const coverslip = new THREE.Mesh(
    new THREE.BoxGeometry(0.42, 0.014, 0.42),
    new THREE.MeshPhysicalMaterial({
      color: 0xf0f9ff,
      roughness: 0.04,
      transmission: 0.9,
      transparent: true,
      opacity: 0.55,
      clearcoat: 1.0,
    })
  );
  coverslip.position.set(0.1, 0.03, 0);
  group.add(coverslip);

  return group;
}

/** Creates the official NCERT Ex. 1 cleaning kit: silk cloth, lens cleaning fluid bottle, and lens paper */
export function createMicroscopeCleaningKit(mats: ReturnType<typeof createBiologyMaterials>): THREE.Group {
  const kit = new THREE.Group();

  // 1. Folded light-blue silk cloth
  const cloth = new THREE.Mesh(new THREE.BoxGeometry(1.35, 0.07, 1.05), mats.silkCloth);
  cloth.position.set(0, 0.035, 0);
  cloth.castShadow = true;
  cloth.receiveShadow = true;
  kit.add(cloth);

  const clothFold = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.04, 0.9), mats.silkCloth);
  clothFold.position.set(0.03, 0.085, 0.02);
  clothFold.rotation.y = 0.06;
  clothFold.castShadow = true;
  kit.add(clothFold);

  // 2. Amber lens cleaning fluid dropper bottle
  const bottleGroup = new THREE.Group();
  bottleGroup.position.set(-0.95, 0, -0.42);
  const bottleBody = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.25, 0.72, 24), mats.amberGlass);
  bottleBody.position.y = 0.36;
  bottleBody.castShadow = true;
  bottleGroup.add(bottleBody);

  const bottleShoulder = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.24, 0.16, 24), mats.amberGlass);
  bottleShoulder.position.y = 0.79;
  bottleGroup.add(bottleShoulder);

  const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.18, 20), mats.castIronBlack);
  cap.position.y = 0.94;
  bottleGroup.add(cap);

  const dropperBulb = new THREE.Mesh(new THREE.SphereGeometry(0.085, 16, 16), mats.rubberFoot);
  dropperBulb.scale.set(0.95, 1.5, 0.95);
  dropperBulb.position.y = 1.12;
  bottleGroup.add(dropperBulb);

  // Bottle white wrap label
  const bLabel = new THREE.Mesh(
    new THREE.CylinderGeometry(0.248, 0.252, 0.34, 24, 1, true),
    new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.75 })
  );
  bLabel.position.y = 0.38;
  bottleGroup.add(bLabel);
  kit.add(bottleGroup);

  // 3. Lens cleaning paper booklet
  const booklet = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.09, 0.62), mats.paperWhite);
  booklet.position.set(-0.15, 0.045, 0.98);
  booklet.rotation.y = -0.18;
  booklet.castShadow = true;
  booklet.receiveShadow = true;
  kit.add(booklet);

  const cover = new THREE.Mesh(
    new THREE.BoxGeometry(0.96, 0.02, 0.63),
    new THREE.MeshStandardMaterial({ color: 0x059669, roughness: 0.6 })
  );
  cover.position.set(-0.15, 0.095, 0.98);
  cover.rotation.y = -0.18;
  kit.add(cover);

  return kit;
}
