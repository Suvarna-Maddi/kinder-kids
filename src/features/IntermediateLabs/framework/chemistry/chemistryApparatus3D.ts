// framework/chemistry/chemistryApparatus3D.ts
// Realistic procedural Three.js Chemistry glassware & laboratory apparatus builders.
// Designed to be composed per experiment so ONLY the equipment prescribed for that
// specific practical appears on the bench.

import * as THREE from "three";

export function makeBorosilicateGlassMaterial(opacity = 0.28): THREE.MeshPhysicalMaterial {
  return new THREE.MeshPhysicalMaterial({
    color: 0xe0f2fe,
    transparent: true,
    opacity,
    roughness: 0.08,
    metalness: 0.05,
    reflectivity: 0.9,
    clearcoat: 1.0,
    clearcoatRoughness: 0.06,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
}

export function makeLiquidMaterial(
  color: THREE.ColorRepresentation,
  opacity = 0.82
): THREE.MeshPhysicalMaterial {
  return new THREE.MeshPhysicalMaterial({
    color,
    transparent: true,
    opacity,
    roughness: 0.14,
    metalness: 0.02,
    clearcoat: 0.6,
  });
}

export function makeMetalMaterial(
  color: THREE.ColorRepresentation = 0x94a3b8,
  roughness = 0.32,
  metalness = 0.82
): THREE.MeshStandardMaterial {
  return new THREE.MeshStandardMaterial({ color, roughness, metalness });
}

export interface LiquidVesselHandle {
  group: THREE.Group;
  liquidMesh: THREE.Mesh;
  liquidMat: THREE.MeshPhysicalMaterial;
  precipitateMesh: THREE.Mesh;
  precipitateMat: THREE.MeshStandardMaterial;
  setLiquid: (fillRatio: number, color: THREE.ColorRepresentation, opacity?: number) => void;
  setPrecipitate: (amount: number, color: THREE.ColorRepresentation) => void;
}

/** Realistic Beaker with pouring lip, graduation ticks, liquid meniscus, and bottom precipitate layer */
export function createBeaker3D(
  radius = 0.62,
  height = 1.45,
  initialColor: THREE.ColorRepresentation = 0x38bdf8,
  initialFill = 0.55
): LiquidVesselHandle {
  const group = new THREE.Group();
  const glassMat = makeBorosilicateGlassMaterial(0.28);

  const wall = new THREE.Mesh(
    new THREE.CylinderGeometry(radius, radius * 0.96, height, 32, 1, true),
    glassMat
  );
  wall.position.y = height / 2;
  group.add(wall);

  const base = new THREE.Mesh(
    new THREE.CylinderGeometry(radius * 0.96, radius * 0.96, 0.05, 32),
    glassMat
  );
  base.position.y = 0.025;
  group.add(base);

  const rim = new THREE.Mesh(
    new THREE.TorusGeometry(radius, 0.024, 12, 32),
    glassMat
  );
  rim.rotation.x = Math.PI / 2;
  rim.position.y = height;
  group.add(rim);

  // Subtle graduation markings
  const tickMat = new THREE.MeshBasicMaterial({ color: 0xe2e8f0, transparent: true, opacity: 0.55 });
  for (let i = 1; i <= 4; i++) {
    const tick = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.015, 0.01), tickMat);
    tick.position.set(0, (height * i) / 5.2, radius * 0.985);
    group.add(tick);
  }

  const maxLiqH = height * 0.84;
  const liquidMat = makeLiquidMaterial(initialColor, 0.8);
  const liquidMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(radius * 0.9, radius * 0.89, 1, 28),
    liquidMat
  );
  liquidMesh.scale.y = Math.max(0.02, initialFill * maxLiqH);
  liquidMesh.position.y = 0.05 + liquidMesh.scale.y / 2;
  group.add(liquidMesh);

  const precipitateMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 0.88,
    metalness: 0.02,
    transparent: true,
    opacity: 0.95,
  });
  const precipitateMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(radius * 0.86, radius * 0.87, 0.16, 24),
    precipitateMat
  );
  precipitateMesh.position.y = 0.12;
  precipitateMesh.visible = false;
  group.add(precipitateMesh);

  return {
    group,
    liquidMesh,
    liquidMat,
    precipitateMesh,
    precipitateMat,
    setLiquid(fillRatio, color, opacity = 0.8) {
      const clamped = Math.max(0, Math.min(1, fillRatio));
      liquidMesh.visible = clamped > 0.01;
      const h = Math.max(0.02, clamped * maxLiqH);
      liquidMesh.scale.y = h;
      liquidMesh.position.y = 0.05 + h / 2;
      liquidMat.color.set(color);
      liquidMat.opacity = opacity;
    },
    setPrecipitate(amount, color) {
      const clamped = Math.max(0, Math.min(1, amount));
      precipitateMesh.visible = clamped > 0.02;
      precipitateMesh.scale.y = Math.max(0.15, clamped * 1.6);
      precipitateMesh.position.y = 0.05 + (0.16 * precipitateMesh.scale.y) / 2;
      precipitateMat.color.set(color);
    },
  };
}

/** Realistic Conical (Erlenmeyer) Flask for Titrations & Kinetics */
export function createConicalFlask3D(
  baseRadius = 0.82,
  height = 1.7,
  initialColor: THREE.ColorRepresentation = 0xe0f2fe,
  initialFill = 0.35
): LiquidVesselHandle {
  const group = new THREE.Group();
  const glassMat = makeBorosilicateGlassMaterial(0.28);

  const coneH = height * 0.65;
  const neckH = height * 0.35;
  const neckR = baseRadius * 0.28;

  const body = new THREE.Mesh(
    new THREE.CylinderGeometry(neckR, baseRadius, coneH, 32, 1, true),
    glassMat
  );
  body.position.y = coneH / 2 + 0.03;
  group.add(body);

  const neck = new THREE.Mesh(
    new THREE.CylinderGeometry(neckR * 1.04, neckR, neckH, 24, 1, true),
    glassMat
  );
  neck.position.y = coneH + neckH / 2 + 0.03;
  group.add(neck);

  const rim = new THREE.Mesh(new THREE.TorusGeometry(neckR * 1.05, 0.024, 10, 24), glassMat);
  rim.rotation.x = Math.PI / 2;
  rim.position.y = height + 0.03;
  group.add(rim);

  const bottom = new THREE.Mesh(new THREE.CylinderGeometry(baseRadius, baseRadius, 0.04, 32), glassMat);
  bottom.position.y = 0.02;
  group.add(bottom);

  const liquidMat = makeLiquidMaterial(initialColor, 0.78);
  const liquidMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(baseRadius * 0.64, baseRadius * 0.92, 1, 28),
    liquidMat
  );
  const maxLiqH = coneH * 0.68;
  liquidMesh.scale.y = Math.max(0.03, initialFill * maxLiqH);
  liquidMesh.position.y = 0.05 + liquidMesh.scale.y / 2;
  group.add(liquidMesh);

  const precipitateMat = new THREE.MeshStandardMaterial({ color: 0xfef08a, roughness: 0.9 });
  const precipitateMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(baseRadius * 0.84, baseRadius * 0.88, 0.12, 24),
    precipitateMat
  );
  precipitateMesh.position.y = 0.1;
  precipitateMesh.visible = false;
  group.add(precipitateMesh);

  return {
    group,
    liquidMesh,
    liquidMat,
    precipitateMesh,
    precipitateMat,
    setLiquid(fillRatio, color, opacity = 0.8) {
      const clamped = Math.max(0, Math.min(1, fillRatio));
      liquidMesh.visible = clamped > 0.01;
      const h = Math.max(0.03, clamped * maxLiqH);
      liquidMesh.scale.y = h;
      liquidMesh.position.y = 0.05 + h / 2;
      liquidMat.color.set(color);
      liquidMat.opacity = opacity;
    },
    setPrecipitate(amount, color) {
      const clamped = Math.max(0, Math.min(1, amount));
      precipitateMesh.visible = clamped > 0.02;
      precipitateMesh.scale.y = Math.max(0.2, clamped * 1.4);
      precipitateMesh.position.y = 0.05 + (0.12 * precipitateMesh.scale.y) / 2;
      precipitateMat.color.set(color);
    },
  };
}

/** Realistic Burette mounted on a Clamp Stand with live liquid column & falling drop */
export interface BuretteStandHandle {
  group: THREE.Group;
  dropMesh: THREE.Mesh;
  stopcockKnob: THREE.Mesh;
  setBuretteFill: (remainingFraction: number, color: THREE.ColorRepresentation) => void;
  setStopcockOpen: (open: boolean) => void;
}

export function createBuretteStand3D(
  titrantColor: THREE.ColorRepresentation = 0xe0f2fe
): BuretteStandHandle {
  const group = new THREE.Group();
  const metal = makeMetalMaterial(0x64748b, 0.35, 0.78);
  const darkMetal = makeMetalMaterial(0x334155, 0.5, 0.65);
  const glass = makeBorosilicateGlassMaterial(0.3);

  // Heavy cast-iron base plate + porcelain white tile for crisp endpoint contrast!
  const basePlate = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.12, 1.8), darkMetal);
  basePlate.position.set(-0.4, 0.06, 0);
  basePlate.receiveShadow = true;
  group.add(basePlate);

  const whiteTile = new THREE.Mesh(
    new THREE.BoxGeometry(1.7, 0.05, 1.4),
    new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.25 })
  );
  whiteTile.position.set(0.05, 0.145, 0);
  whiteTile.receiveShadow = true;
  group.add(whiteTile);

  // Vertical retort rod
  const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 5.2, 16), metal);
  rod.position.set(-1.35, 2.65, 0);
  rod.castShadow = true;
  group.add(rod);

  // Bosshead & Clamp arm
  const clampArm = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.1, 0.12), metal);
  clampArm.position.set(-0.65, 3.65, 0);
  group.add(clampArm);

  const clampRing = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.035, 10, 20), darkMetal);
  clampRing.rotation.x = Math.PI / 2;
  clampRing.position.set(0.05, 3.65, 0);
  group.add(clampRing);

  // 50 mL Graduated Burette Tube
  const buretteH = 3.1;
  const buretteY = 3.55;
  const buretteTube = new THREE.Mesh(
    new THREE.CylinderGeometry(0.12, 0.12, buretteH, 24, 1, true),
    glass
  );
  buretteTube.position.set(0.05, buretteY, 0);
  group.add(buretteTube);

  // Tapered nozzle below stopcock
  const nozzle = new THREE.Mesh(
    new THREE.CylinderGeometry(0.1, 0.03, 0.55, 16),
    glass
  );
  nozzle.position.set(0.05, buretteY - buretteH / 2 - 0.27, 0);
  group.add(nozzle);

  // PTFE Stopcock body + handle
  const stopcockBody = new THREE.Mesh(
    new THREE.CylinderGeometry(0.065, 0.065, 0.34, 16),
    new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.35 })
  );
  stopcockBody.rotation.z = Math.PI / 2;
  stopcockBody.position.set(0.05, buretteY - buretteH / 2 - 0.12, 0);
  group.add(stopcockBody);

  const stopcockKnob = new THREE.Mesh(
    new THREE.BoxGeometry(0.06, 0.26, 0.08),
    new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.4 })
  );
  stopcockKnob.position.set(0.24, buretteY - buretteH / 2 - 0.12, 0);
  group.add(stopcockKnob);

  // Burette graduations
  const tickMat = new THREE.MeshBasicMaterial({ color: 0xf8fafc, transparent: true, opacity: 0.7 });
  for (let i = 0; i <= 10; i++) {
    const tick = new THREE.Mesh(new THREE.BoxGeometry(i % 2 === 0 ? 0.13 : 0.08, 0.012, 0.01), tickMat);
    tick.position.set(0.05, buretteY - buretteH / 2 + 0.2 + (i * (buretteH - 0.4)) / 10, 0.125);
    group.add(tick);
  }

  // Burette liquid column
  const maxColH = buretteH - 0.25;
  const colMat = makeLiquidMaterial(titrantColor, 0.88);
  const colMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.098, 0.098, 1, 20), colMat);
  colMesh.scale.y = maxColH;
  colMesh.position.set(0.05, buretteY - buretteH / 2 + 0.08 + maxColH / 2, 0);
  group.add(colMesh);

  // Falling drop mesh
  const dropMesh = new THREE.Mesh(
    new THREE.SphereGeometry(0.048, 14, 14),
    makeLiquidMaterial(titrantColor, 0.92)
  );
  dropMesh.position.set(0.05, 1.55, 0);
  dropMesh.visible = false;
  group.add(dropMesh);

  return {
    group,
    dropMesh,
    stopcockKnob,
    setBuretteFill(remainingFraction, color) {
      const clamped = Math.max(0.02, Math.min(1, remainingFraction));
      const h = clamped * maxColH;
      colMesh.scale.y = h;
      colMesh.position.y = buretteY - buretteH / 2 + 0.08 + h / 2;
      colMat.color.set(color);
      (dropMesh.material as THREE.MeshPhysicalMaterial).color.set(color);
    },
    setStopcockOpen(open) {
      stopcockKnob.rotation.x = open ? 0 : Math.PI / 2;
    },
  };
}

/** Realistic Test Tube with liquid, precipitate, and animated gas-effervescence bubbles */
export interface TestTubeHandle extends LiquidVesselHandle {
  bubbles: THREE.Mesh[];
  setBubbling: (intensity: number, color?: THREE.ColorRepresentation) => void;
  animateBubbles: (dt: number, elapsed: number) => void;
}

export function createTestTube3D(
  radius = 0.22,
  height = 1.85,
  initialColor: THREE.ColorRepresentation = 0x93c5fd,
  initialFill = 0.45
): TestTubeHandle {
  const group = new THREE.Group();
  const glass = makeBorosilicateGlassMaterial(0.3);

  const tubeH = height - radius;
  const wall = new THREE.Mesh(
    new THREE.CylinderGeometry(radius, radius, tubeH, 24, 1, true),
    glass
  );
  wall.position.y = radius + tubeH / 2;
  group.add(wall);

  const dome = new THREE.Mesh(
    new THREE.SphereGeometry(radius, 24, 14, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2),
    glass
  );
  dome.position.y = radius;
  group.add(dome);

  const rim = new THREE.Mesh(new THREE.TorusGeometry(radius * 1.06, 0.02, 10, 24), glass);
  rim.rotation.x = Math.PI / 2;
  rim.position.y = height;
  group.add(rim);

  const maxLiqH = tubeH * 0.82;
  const liquidMat = makeLiquidMaterial(initialColor, 0.84);
  const liquidMesh = new THREE.Mesh(new THREE.CylinderGeometry(radius * 0.86, radius * 0.86, 1, 20), liquidMat);
  liquidMesh.scale.y = Math.max(0.03, initialFill * maxLiqH);
  liquidMesh.position.y = radius + liquidMesh.scale.y / 2;
  group.add(liquidMesh);

  const liqDome = new THREE.Mesh(
    new THREE.SphereGeometry(radius * 0.86, 20, 12, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2),
    liquidMat
  );
  liqDome.position.y = radius;
  group.add(liqDome);

  const precipitateMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.9 });
  const precipitateMesh = new THREE.Mesh(
    new THREE.SphereGeometry(radius * 0.82, 18, 12, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2),
    precipitateMat
  );
  precipitateMesh.position.y = radius + 0.01;
  precipitateMesh.visible = false;
  group.add(precipitateMesh);

  // Gas effervescence bubbles
  const bubbles: THREE.Mesh[] = [];
  const bubbleMat = new THREE.MeshBasicMaterial({ color: 0xf8fafc, transparent: true, opacity: 0.78 });
  for (let i = 0; i < 10; i++) {
    const b = new THREE.Mesh(new THREE.SphereGeometry(0.026, 8, 8), bubbleMat);
    b.position.set(
      (Math.sin(i * 2.1) * radius) * 0.5,
      radius + (i / 10) * maxLiqH,
      (Math.cos(i * 1.7) * radius) * 0.5
    );
    b.visible = false;
    group.add(b);
    bubbles.push(b);
  }

  let bubbleIntensity = 0;
  let currentLiqTop = radius + initialFill * maxLiqH;

  return {
    group,
    liquidMesh,
    liquidMat,
    precipitateMesh,
    precipitateMat,
    bubbles,
    setLiquid(fillRatio, color, opacity = 0.84) {
      const clamped = Math.max(0, Math.min(1, fillRatio));
      liquidMesh.visible = clamped > 0.01;
      liqDome.visible = clamped > 0.01;
      const h = Math.max(0.02, clamped * maxLiqH);
      liquidMesh.scale.y = h;
      liquidMesh.position.y = radius + h / 2;
      currentLiqTop = radius + h;
      liquidMat.color.set(color);
      liquidMat.opacity = opacity;
    },
    setPrecipitate(amount, color) {
      const clamped = Math.max(0, Math.min(1, amount));
      precipitateMesh.visible = clamped > 0.02;
      precipitateMesh.scale.set(1, Math.max(0.4, clamped * 1.6), 1);
      precipitateMat.color.set(color);
    },
    setBubbling(intensity, color = 0xf8fafc) {
      bubbleIntensity = Math.max(0, Math.min(1, intensity));
      bubbleMat.color.set(color);
      bubbles.forEach((b, idx) => {
        b.visible = bubbleIntensity > 0.05 && idx < Math.ceil(bubbleIntensity * bubbles.length);
      });
    },
    animateBubbles(dt, elapsed) {
      if (bubbleIntensity <= 0.05) return;
      bubbles.forEach((b, idx) => {
        if (!b.visible) return;
        b.position.y += dt * (0.65 + bubbleIntensity * 1.2 + (idx % 3) * 0.22);
        b.position.x = Math.sin(elapsed * 4 + idx * 1.9) * radius * 0.45;
        if (b.position.y > currentLiqTop) {
          b.position.y = radius + 0.04;
        }
      });
    },
  };
}

/** Wooden Test Tube Stand holding N test tubes cleanly */
export function createTestTubeRack3D(slotCount = 5, spacing = 0.72): THREE.Group {
  const rack = new THREE.Group();
  const width = slotCount * spacing + 0.55;
  const wood = new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.72, metalness: 0.04 });

  const base = new THREE.Mesh(new THREE.BoxGeometry(width, 0.1, 0.72), wood);
  base.position.y = 0.05;
  base.receiveShadow = true;
  rack.add(base);

  const topBar = new THREE.Mesh(new THREE.BoxGeometry(width, 0.08, 0.62), wood);
  topBar.position.y = 1.05;
  rack.add(topBar);

  [-width / 2 + 0.1, width / 2 - 0.1].forEach((x) => {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.1, 1.0, 0.58), wood);
    post.position.set(x, 0.55, 0);
    rack.add(post);
  });

  return rack;
}

/** Realistic Volumetric Flask (250 mL) with etched meniscus graduation ring */
export function createVolumetricFlask3D(
  initialColor: THREE.ColorRepresentation = 0xe0f2fe,
  initialFill = 0.5
): LiquidVesselHandle {
  const group = new THREE.Group();
  const glass = makeBorosilicateGlassMaterial(0.28);

  const bulbR = 0.72;
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(bulbR, 28, 22), glass);
  bulb.position.y = bulbR * 0.82;
  bulb.scale.y = 0.85;
  group.add(bulb);

  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.15, 1.55, 20, 1, true), glass);
  neck.position.y = bulbR * 1.5 + 0.65;
  group.add(neck);

  // Etched 250 mL calibration line on neck
  const mark = new THREE.Mesh(
    new THREE.TorusGeometry(0.148, 0.012, 8, 24),
    new THREE.MeshBasicMaterial({ color: 0x38bdf8 })
  );
  mark.rotation.x = Math.PI / 2;
  mark.position.y = bulbR * 1.5 + 0.72;
  group.add(mark);

  const liquidMat = makeLiquidMaterial(initialColor, 0.82);
  const liquidMesh = new THREE.Mesh(new THREE.SphereGeometry(bulbR * 0.91, 24, 18), liquidMat);
  liquidMesh.position.y = bulbR * 0.82;
  group.add(liquidMesh);

  const neckLiq = new THREE.Mesh(new THREE.CylinderGeometry(0.125, 0.125, 1, 18), liquidMat);
  neckLiq.position.y = bulbR * 1.5 + 0.35;
  neckLiq.visible = false;
  group.add(neckLiq);

  const precipitateMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.6 });
  const precipitateMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.42, 0.14, 20), precipitateMat);
  precipitateMesh.position.y = 0.14;
  precipitateMesh.visible = false;
  group.add(precipitateMesh);

  const applyFill = (fillRatio: number, color: THREE.ColorRepresentation, opacity = 0.82) => {
    const f = Math.max(0, Math.min(1.08, fillRatio));
    liquidMesh.visible = f > 0.02;
    liquidMesh.scale.set(
      Math.min(1, 0.45 + f * 0.75),
      Math.min(0.84, 0.25 + f * 0.78),
      Math.min(1, 0.45 + f * 0.75)
    );
    if (f > 0.72) {
      neckLiq.visible = true;
      const nh = Math.max(0.05, ((f - 0.72) / 0.28) * 0.86);
      neckLiq.scale.y = nh;
      neckLiq.position.y = bulbR * 1.45 + nh / 2;
    } else {
      neckLiq.visible = false;
    }
    liquidMat.color.set(color);
    liquidMat.opacity = opacity;
  };
  applyFill(initialFill, initialColor);

  return {
    group,
    liquidMesh,
    liquidMat,
    precipitateMesh,
    precipitateMat,
    setLiquid: applyFill,
    setPrecipitate(amount, color) {
      precipitateMesh.visible = amount > 0.02;
      precipitateMesh.scale.y = Math.max(0.25, amount * 1.5);
      precipitateMat.color.set(color);
    },
  };
}

/** Realistic Bunsen Burner with adjustable non-luminous blue / luminous yellow flame */
export interface BunsenBurnerHandle {
  group: THREE.Group;
  setFlame: (intensity: number, flameColor?: THREE.ColorRepresentation) => void;
  animateFlame: (elapsed: number) => void;
}

export function createBunsenBurner3D(): BunsenBurnerHandle {
  const group = new THREE.Group();
  const baseMat = makeMetalMaterial(0x334155, 0.48, 0.72);
  const barrelMat = makeMetalMaterial(0x94a3b8, 0.28, 0.85);

  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.48, 0.14, 24), baseMat);
  base.position.y = 0.07;
  group.add(base);

  const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.11, 0.95, 18), barrelMat);
  barrel.position.y = 0.6;
  group.add(barrel);

  const outerFlameMat = new THREE.MeshBasicMaterial({
    color: 0x38bdf8,
    transparent: true,
    opacity: 0.78,
  });
  const outerFlame = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.62, 16), outerFlameMat);
  outerFlame.position.y = 1.38;
  outerFlame.visible = false;
  group.add(outerFlame);

  const innerFlame = new THREE.Mesh(
    new THREE.ConeGeometry(0.075, 0.34, 14),
    new THREE.MeshBasicMaterial({ color: 0xfef08a, transparent: true, opacity: 0.9 })
  );
  innerFlame.position.y = 1.24;
  innerFlame.visible = false;
  group.add(innerFlame);

  let flameIntensity = 0;

  return {
    group,
    setFlame(intensity, flameColor = 0x38bdf8) {
      flameIntensity = Math.max(0, Math.min(1, intensity));
      outerFlame.visible = flameIntensity > 0.04;
      innerFlame.visible = flameIntensity > 0.04;
      outerFlameMat.color.set(flameColor);
      outerFlame.scale.set(0.85 + flameIntensity * 0.3, 0.55 + flameIntensity * 0.8, 0.85 + flameIntensity * 0.3);
      innerFlame.scale.set(0.8 + flameIntensity * 0.2, 0.55 + flameIntensity * 0.7, 0.8 + flameIntensity * 0.2);
    },
    animateFlame(elapsed) {
      if (flameIntensity <= 0.04) return;
      const flicker = 1 + Math.sin(elapsed * 22) * 0.06 + Math.cos(elapsed * 37) * 0.04;
      outerFlame.scale.y = (0.55 + flameIntensity * 0.8) * flicker;
    },
  };
}

/** Tripod Stand + Wire Gauze for heating beakers/flasks/china dishes */
export function createTripodStand3D(height = 1.55): THREE.Group {
  const group = new THREE.Group();
  const iron = makeMetalMaterial(0x475569, 0.55, 0.7);

  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.68, 0.04, 10, 28), iron);
  ring.rotation.x = Math.PI / 2;
  ring.position.y = height;
  group.add(ring);

  for (let i = 0; i < 3; i++) {
    const ang = (i * Math.PI * 2) / 3 + Math.PI / 6;
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, height * 1.06, 10), iron);
    leg.position.set(Math.cos(ang) * 0.72, height / 2, Math.sin(ang) * 0.72);
    leg.rotation.z = Math.cos(ang) * 0.12;
    leg.rotation.x = -Math.sin(ang) * 0.12;
    group.add(leg);
  }

  // Wire gauze with asbestos ceramic center
  const gauze = new THREE.Mesh(
    new THREE.BoxGeometry(1.5, 0.025, 1.5),
    new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.6, metalness: 0.5 })
  );
  gauze.position.y = height + 0.04;
  group.add(gauze);

  const centerPad = new THREE.Mesh(
    new THREE.CylinderGeometry(0.45, 0.45, 0.03, 20),
    new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.9 })
  );
  centerPad.position.y = height + 0.045;
  group.add(centerPad);

  return group;
}

/** Realistic Thermometer with live rising mercury / alcohol column */
export interface ThermometerHandle {
  group: THREE.Group;
  setTemperature: (tempC: number, minC?: number, maxC?: number) => void;
}

export function createThermometer3D(length = 2.4): ThermometerHandle {
  const group = new THREE.Group();
  const stem = new THREE.Mesh(
    new THREE.CylinderGeometry(0.045, 0.045, length, 16),
    makeBorosilicateGlassMaterial(0.42)
  );
  stem.position.y = length / 2;
  group.add(stem);

  const bulb = new THREE.Mesh(
    new THREE.SphereGeometry(0.085, 16, 16),
    new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.25, metalness: 0.2 })
  );
  bulb.position.y = 0.02;
  group.add(bulb);

  const thread = new THREE.Mesh(
    new THREE.CylinderGeometry(0.018, 0.018, 1, 12),
    new THREE.MeshBasicMaterial({ color: 0xef4444 })
  );
  thread.position.y = 0.5;
  group.add(thread);

  return {
    group,
    setTemperature(tempC, minC = 0, maxC = 160) {
      const frac = Math.max(0.05, Math.min(1, (tempC - minC) / Math.max(1, maxC - minC)));
      const h = frac * (length - 0.22);
      thread.scale.y = h;
      thread.position.y = 0.06 + h / 2;
    },
  };
}

/** Reagent Dropper Bottle */
export function createReagentBottle3D(
  liquidColor: THREE.ColorRepresentation,
  amberGlass = false
): THREE.Group {
  const g = new THREE.Group();
  const bodyGlass = new THREE.MeshPhysicalMaterial({
    color: amberGlass ? 0x92400e : 0xe0f2fe,
    transparent: true,
    opacity: amberGlass ? 0.68 : 0.34,
    roughness: 0.12,
    clearcoat: 0.9,
  });
  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.72, 20), bodyGlass);
  body.position.y = 0.36;
  g.add(body);

  const liq = new THREE.Mesh(
    new THREE.CylinderGeometry(0.24, 0.24, 0.48, 18),
    makeLiquidMaterial(liquidColor, 0.85)
  );
  liq.position.y = 0.26;
  g.add(liq);

  const shoulder = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.28, 0.16, 20), bodyGlass);
  shoulder.position.y = 0.8;
  g.add(shoulder);

  const cap = new THREE.Mesh(
    new THREE.CylinderGeometry(0.12, 0.12, 0.16, 16),
    new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.5 })
  );
  cap.position.y = 0.96;
  g.add(cap);

  return g;
}
