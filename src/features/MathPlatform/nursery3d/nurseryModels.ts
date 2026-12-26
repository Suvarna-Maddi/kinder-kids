import * as THREE from "three";

// Procedural warm wooden Montessori table texture
export function createWoodTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#e6c39c";
  ctx.fillRect(0, 0, 512, 512);

  for (let i = 0; i < 90; i++) {
    const y = (i / 90) * 512;
    ctx.strokeStyle = i % 2 === 0 ? "rgba(180, 125, 75, 0.18)" : "rgba(255, 240, 220, 0.22)";
    ctx.lineWidth = 2 + (i % 4);
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.bezierCurveTo(170, y + Math.sin(i) * 6, 340, y - Math.cos(i) * 6, 512, y);
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 2);
  return tex;
}

// Procedural woven wicker basket texture
export function createWickerTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#c68b49";
  ctx.fillRect(0, 0, 256, 256);

  for (let y = 0; y < 256; y += 16) {
    for (let x = 0; x < 256; x += 32) {
      const offset = (y / 16) % 2 === 0 ? 0 : 16;
      ctx.fillStyle = "#b07436";
      ctx.fillRect((x + offset) % 256, y + 2, 24, 12);
      ctx.fillStyle = "#dfb072";
      ctx.fillRect((x + offset + 2) % 256, y + 4, 20, 6);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 2);
  return tex;
}

// Build sunlit Montessori wooden learning table & garden backdrop
export function createMontessoriStage(scene: THREE.Scene) {
  scene.background = new THREE.Color(0xeef6ff);

  const hemi = new THREE.HemisphereLight(0xfffdf7, 0xcbd5e1, 1.15);
  scene.add(hemi);

  const sunLight = new THREE.DirectionalLight(0xfffbeb, 1.55);
  sunLight.position.set(5, 9, 6);
  sunLight.castShadow = true;
  sunLight.shadow.mapSize.width = 1024;
  sunLight.shadow.mapSize.height = 1024;
  sunLight.shadow.camera.near = 1;
  sunLight.shadow.camera.far = 25;
  sunLight.shadow.camera.left = -7;
  sunLight.shadow.camera.right = 7;
  sunLight.shadow.camera.top = 7;
  sunLight.shadow.camera.bottom = -7;
  scene.add(sunLight);

  const fillLight = new THREE.DirectionalLight(0xdbeafe, 0.55);
  fillLight.position.set(-5, 4, 4);
  scene.add(fillLight);

  // Warm Wooden Montessori Table Top
  const woodTex = createWoodTexture();
  const tableGeo = new THREE.BoxGeometry(11.5, 0.45, 5.2);
  const tableMat = new THREE.MeshStandardMaterial({
    map: woodTex,
    roughness: 0.42,
    metalness: 0.04,
  });
  const table = new THREE.Mesh(tableGeo, tableMat);
  table.position.set(0, -0.225, 0);
  table.receiveShadow = true;
  scene.add(table);

  // Soft pastel garden meadow behind the table
  const meadow = new THREE.Mesh(
    new THREE.PlaneGeometry(40, 20),
    new THREE.MeshStandardMaterial({ color: 0x86efac, roughness: 0.9 })
  );
  meadow.rotation.x = -Math.PI / 2;
  meadow.position.set(0, -1.6, -5);
  scene.add(meadow);

  return { woodTex };
}

// Realistic 3D Glossy Balloon (teardrop body + tied knot + hanging string)
export function create3DBalloon(colorHex = 0xef4444): THREE.Group {
  const group = new THREE.Group();

  const balloonMat = new THREE.MeshPhysicalMaterial({
    color: colorHex,
    roughness: 0.14,
    metalness: 0.04,
    clearcoat: 0.9,
    clearcoatRoughness: 0.12,
  });

  // Teardrop balloon body
  const pts: THREE.Vector2[] = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.08, 0.06),
    new THREE.Vector2(0.26, 0.24),
    new THREE.Vector2(0.42, 0.52),
    new THREE.Vector2(0.45, 0.78),
    new THREE.Vector2(0.36, 1.02),
    new THREE.Vector2(0.18, 1.15),
    new THREE.Vector2(0.0, 1.18),
  ];
  const body = new THREE.Mesh(new THREE.LatheGeometry(pts, 28), balloonMat);
  body.position.y = 0.65;
  body.castShadow = true;
  group.add(body);

  // Tied rubber knot at bottom of balloon
  const knot = new THREE.Mesh(new THREE.ConeGeometry(0.075, 0.12, 12), balloonMat);
  knot.position.y = 0.61;
  group.add(knot);

  // Hanging string
  const stringMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(0.012, 0.012, 0.62, 8),
    new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.8 })
  );
  stringMesh.position.y = 0.3;
  group.add(stringMesh);

  return group;
}

// Sculpted 3D Glossy Red Apple (dimpled body + woody stem + green leaf)
export function create3DApple(colorHex = 0xdc2626): THREE.Group {
  const group = new THREE.Group();

  // Lathed realistic apple profile with top & bottom dimples
  const points: THREE.Vector2[] = [
    new THREE.Vector2(0.0, 0.06),
    new THREE.Vector2(0.16, 0.0),
    new THREE.Vector2(0.38, 0.12),
    new THREE.Vector2(0.46, 0.36),
    new THREE.Vector2(0.42, 0.62),
    new THREE.Vector2(0.24, 0.74),
    new THREE.Vector2(0.06, 0.66),
    new THREE.Vector2(0.0, 0.64),
  ];
  const bodyGeo = new THREE.LatheGeometry(points, 28);
  const bodyMat = new THREE.MeshStandardMaterial({
    color: colorHex,
    roughness: 0.24,
    metalness: 0.06,
  });
  const body = new THREE.Mesh(bodyGeo, bodyMat);
  body.castShadow = true;
  body.receiveShadow = true;
  group.add(body);

  // Woody Stem
  const stem = new THREE.Mesh(
    new THREE.CylinderGeometry(0.025, 0.035, 0.24, 10),
    new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.85 })
  );
  stem.position.set(0, 0.74, 0);
  stem.rotation.z = -0.18;
  stem.castShadow = true;
  group.add(stem);

  // Sculpted Green Leaf
  const leafGeo = new THREE.SphereGeometry(0.16, 14, 10);
  leafGeo.scale(1.4, 0.22, 0.65);
  const leaf = new THREE.Mesh(
    leafGeo,
    new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.4 })
  );
  leaf.position.set(0.15, 0.78, 0.04);
  leaf.rotation.z = 0.35;
  leaf.castShadow = true;
  group.add(leaf);

  return group;
}

// Sculpted 3D Elephant (anatomically recognizable: body, head, flapping ears, trunk, tusks, 4 legs, tail)
export function create3DElephant(scale = 1.0, bodyColor = 0x64748b): THREE.Group {
  const group = new THREE.Group();
  const skinMat = new THREE.MeshStandardMaterial({
    color: bodyColor,
    roughness: 0.68,
    metalness: 0.05,
  });
  const innerEarMat = new THREE.MeshStandardMaterial({ color: 0xf9a8d4, roughness: 0.7 });
  const tuskMat = new THREE.MeshStandardMaterial({ color: 0xfef9c3, roughness: 0.3 });
  const eyeMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.15 });

  // Torso
  const torso = new THREE.Mesh(new THREE.SphereGeometry(0.68, 24, 20), skinMat);
  torso.scale.set(1.25, 0.95, 0.92);
  torso.position.set(0, 0.92, 0);
  torso.castShadow = true;
  group.add(torso);

  // 4 Sturdy Legs
  const legPositions: [number, number][] = [
    [-0.45, 0.3],
    [0.42, 0.3],
    [-0.45, -0.3],
    [0.42, -0.3],
  ];
  legPositions.forEach(([lx, lz]) => {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.18, 0.72, 16), skinMat);
    leg.position.set(lx, 0.36, lz);
    leg.castShadow = true;
    group.add(leg);
  });

  // Head
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.48, 22, 18), skinMat);
  head.position.set(0.75, 1.28, 0);
  head.castShadow = true;
  group.add(head);

  // Flapping Ears (stored in userData for animation)
  const earGeo = new THREE.SphereGeometry(0.42, 18, 14);
  earGeo.scale(0.18, 1.0, 0.85);
  const leftEar = new THREE.Mesh(earGeo, skinMat);
  leftEar.position.set(0.58, 1.32, 0.44);
  leftEar.rotation.y = 0.3;
  leftEar.castShadow = true;
  group.add(leftEar);

  const rightEar = new THREE.Mesh(earGeo, skinMat);
  rightEar.position.set(0.58, 1.32, -0.44);
  rightEar.rotation.y = -0.3;
  rightEar.castShadow = true;
  group.add(rightEar);

  // Soft pink inner ear accent
  const innerEar = new THREE.Mesh(new THREE.SphereGeometry(0.24, 12, 10), innerEarMat);
  innerEar.scale.set(0.12, 0.85, 0.65);
  innerEar.position.set(0.62, 1.3, 0.46);
  group.add(innerEar);

  // Curved Trunk (3 articulated segments)
  const trunk1 = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.1, 0.48, 14), skinMat);
  trunk1.position.set(1.18, 1.08, 0);
  trunk1.rotation.z = 0.42;
  trunk1.castShadow = true;
  group.add(trunk1);

  const trunk2 = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.07, 0.42, 14), skinMat);
  trunk2.position.set(1.34, 0.72, 0);
  trunk2.rotation.z = 0.1;
  trunk2.castShadow = true;
  group.add(trunk2);

  // Cute Ivory Tusks
  [-0.16, 0.16].forEach((tz) => {
    const tusk = new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.28, 12), tuskMat);
    tusk.position.set(1.14, 1.05, tz);
    tusk.rotation.z = -1.1;
    group.add(tusk);
  });

  // Expressive Eyes
  [-0.22, 0.22].forEach((ez) => {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.055, 12, 12), eyeMat);
    eye.position.set(1.08, 1.38, ez);
    group.add(eye);
  });

  // Tail
  const tail = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.02, 0.45, 8), skinMat);
  tail.position.set(-0.88, 0.86, 0);
  tail.rotation.z = 0.45;
  group.add(tail);

  group.scale.setScalar(scale);
  group.userData = { leftEar, rightEar };
  return group;
}

// Woven 3D Fruit Basket filled with real sculpted 3D Apples
export function create3DFruitBasket(fruitCount: number, wickerTex: THREE.CanvasTexture): THREE.Group {
  const group = new THREE.Group();
  const basketMat = new THREE.MeshStandardMaterial({
    map: wickerTex,
    roughness: 0.78,
    metalness: 0.02,
    side: THREE.DoubleSide,
  });

  const bowl = new THREE.Mesh(new THREE.CylinderGeometry(1.05, 0.72, 0.72, 28, 1, true), basketMat);
  bowl.position.y = 0.36;
  bowl.castShadow = true;
  bowl.receiveShadow = true;
  group.add(bowl);

  const bottom = new THREE.Mesh(new THREE.CircleGeometry(0.72, 24), basketMat);
  bottom.rotation.x = -Math.PI / 2;
  bottom.position.y = 0.02;
  group.add(bottom);

  const rim = new THREE.Mesh(
    new THREE.TorusGeometry(1.05, 0.075, 14, 32),
    new THREE.MeshStandardMaterial({ color: 0xa16207, roughness: 0.65 })
  );
  rim.rotation.x = Math.PI / 2;
  rim.position.y = 0.72;
  rim.castShadow = true;
  group.add(rim);

  // Arrange sculpted 3D apples neatly inside the basket
  const offsets: [number, number, number][] = [
    [-0.42, 0.22, 0.22],
    [0.42, 0.22, 0.22],
    [0.0, 0.22, -0.35],
    [-0.32, 0.22, -0.25],
    [0.35, 0.22, -0.22],
    [0.0, 0.56, 0.1],
    [-0.28, 0.56, -0.05],
    [0.28, 0.56, -0.05],
  ];
  for (let i = 0; i < Math.min(fruitCount, offsets.length); i++) {
    const apple = create3DApple(i % 2 === 0 ? 0xdc2626 : 0xea580c);
    apple.scale.setScalar(0.68);
    apple.position.set(offsets[i][0], offsets[i][1], offsets[i][2]);
    group.add(apple);
  }

  return group;
}

// 3D Montessori Wooden Number Block (1–5)
export function create3DNumberBlock(num: number, bgColor: string): THREE.Group {
  const group = new THREE.Group();

  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = bgColor;
  ctx.fillRect(0, 0, 256, 256);
  ctx.strokeStyle = "rgba(255,255,255,0.65)";
  ctx.lineWidth = 14;
  ctx.strokeRect(14, 14, 228, 228);

  ctx.fillStyle = "#ffffff";
  ctx.font = "900 165px system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(String(num), 128, 138);

  const faceTex = new THREE.CanvasTexture(canvas);
  const woodSideMat = new THREE.MeshStandardMaterial({ color: 0xd6a77a, roughness: 0.55 });
  const faceMat = new THREE.MeshStandardMaterial({ map: faceTex, roughness: 0.28 });

  const block = new THREE.Mesh(
    new THREE.BoxGeometry(1.18, 1.38, 0.36),
    [woodSideMat, woodSideMat, woodSideMat, woodSideMat, faceMat, faceMat]
  );
  block.position.y = 0.72;
  block.castShadow = true;
  block.receiveShadow = true;
  group.add(block);

  return group;
}

// 3D Montessori Geometric Objects (Circle, Square, Triangle)
export function create3DShapeModel(kind: "circle" | "square" | "triangle"): THREE.Group {
  const group = new THREE.Group();
  if (kind === "circle") {
    // Tactile 3D Wooden Ring + Glossy Sphere accent
    const disc = new THREE.Mesh(
      new THREE.CylinderGeometry(0.82, 0.82, 0.22, 40),
      new THREE.MeshStandardMaterial({ color: 0xec4899, roughness: 0.25, metalness: 0.08 })
    );
    disc.rotation.x = Math.PI / 2;
    disc.position.y = 0.9;
    disc.castShadow = true;
    group.add(disc);
  } else if (kind === "square") {
    const cube = new THREE.Mesh(
      new THREE.BoxGeometry(1.32, 1.32, 0.32),
      new THREE.MeshStandardMaterial({ color: 0x3b82f6, roughness: 0.25, metalness: 0.08 })
    );
    cube.position.y = 0.85;
    cube.castShadow = true;
    group.add(cube);
  } else {
    const prism = new THREE.Mesh(
      new THREE.CylinderGeometry(0.92, 0.92, 0.32, 3),
      new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.25, metalness: 0.08 })
    );
    prism.rotation.x = Math.PI / 2;
    prism.rotation.z = Math.PI;
    prism.position.y = 0.78;
    prism.castShadow = true;
    group.add(prism);
  }
  return group;
}
