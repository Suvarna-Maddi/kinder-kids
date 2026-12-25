import React, { useEffect, useState } from "react";
import * as THREE from "three";
import { create3DApple } from "./nurseryModels";
import type { FoundationSceneKind } from "../data/foundationCurriculum";

// Shared singleton offscreen WebGLRenderer + cache so all 18 thumbnails
// render real Three.js 3D models with shadows & PBR lighting using only 1 WebGL context.
const thumbnailCache = new Map<FoundationSceneKind, string>();
let sharedRenderer: THREE.WebGLRenderer | null = null;

function getSharedRenderer(): THREE.WebGLRenderer {
  if (!sharedRenderer) {
    sharedRenderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      preserveDrawingBuffer: true,
    });
    sharedRenderer.setSize(220, 220);
    sharedRenderer.setPixelRatio(1);
    sharedRenderer.shadowMap.enabled = true;
    sharedRenderer.shadowMap.type = THREE.PCFSoftShadowMap;
    sharedRenderer.toneMapping = THREE.ACESFilmicToneMapping;
    sharedRenderer.toneMappingExposure = 1.12;
  }
  return sharedRenderer;
}

function buildMiniTree(scaleY: number): THREE.Group {
  const g = new THREE.Group();
  const trunk = new THREE.Mesh(
    new THREE.CylinderGeometry(0.11, 0.16, 0.7 * scaleY, 12),
    new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.85 })
  );
  trunk.position.y = 0.35 * scaleY;
  trunk.castShadow = true;
  g.add(trunk);

  const leafMat = new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.55 });
  [0, 1, 2].forEach((i) => {
    const cone = new THREE.Mesh(
      new THREE.ConeGeometry((0.68 - i * 0.16) * Math.min(1.15, scaleY), 0.65 * scaleY, 18),
      leafMat
    );
    cone.position.y = (0.78 + i * 0.38) * scaleY;
    cone.castShadow = true;
    g.add(cone);
  });
  return g;
}

function buildMiniPencil(len: number, hex: number): THREE.Group {
  const g = new THREE.Group();
  const body = new THREE.Mesh(
    new THREE.CylinderGeometry(0.11, 0.11, len, 6),
    new THREE.MeshStandardMaterial({ color: hex, roughness: 0.38 })
  );
  body.rotation.z = Math.PI / 2;
  body.castShadow = true;
  g.add(body);

  const tip = new THREE.Mesh(
    new THREE.ConeGeometry(0.11, 0.28, 6),
    new THREE.MeshStandardMaterial({ color: 0xfde68a, roughness: 0.55 })
  );
  tip.rotation.z = -Math.PI / 2;
  tip.position.x = len / 2 + 0.14;
  g.add(tip);

  const eraser = new THREE.Mesh(
    new THREE.CylinderGeometry(0.11, 0.11, 0.18, 12),
    new THREE.MeshStandardMaterial({ color: 0xf472b6, roughness: 0.5 })
  );
  eraser.rotation.z = Math.PI / 2;
  eraser.position.x = -len / 2 - 0.09;
  g.add(eraser);
  return g;
}

function buildMiniGlass(full: boolean): THREE.Group {
  const g = new THREE.Group();
  const glass = new THREE.Mesh(
    new THREE.CylinderGeometry(0.5, 0.38, 1.15, 24, 1, true),
    new THREE.MeshPhysicalMaterial({
      color: 0xdbeafe,
      transparent: true,
      opacity: 0.42,
      roughness: 0.1,
      side: THREE.DoubleSide,
    })
  );
  glass.position.y = 0.58;
  g.add(glass);

  const rim = new THREE.Mesh(
    new THREE.TorusGeometry(0.5, 0.025, 10, 24),
    new THREE.MeshStandardMaterial({ color: 0x93c5fd, roughness: 0.2 })
  );
  rim.rotation.x = Math.PI / 2;
  rim.position.y = 1.16;
  g.add(rim);

  if (full) {
    const water = new THREE.Mesh(
      new THREE.CylinderGeometry(0.45, 0.35, 0.96, 24),
      new THREE.MeshStandardMaterial({ color: 0x0ea5e9, transparent: true, opacity: 0.85, roughness: 0.15 })
    );
    water.position.y = 0.5;
    g.add(water);
  }
  return g;
}

function renderFoundationThumbnail3D(kind: FoundationSceneKind): string {
  const cached = thumbnailCache.get(kind);
  if (cached) return cached;

  const renderer = getSharedRenderer();
  const scene = new THREE.Scene();

  // Studio 3-point lighting + soft shadow catcher
  scene.add(new THREE.HemisphereLight(0xffffff, 0xcbd5e1, 1.25));
  const key = new THREE.DirectionalLight(0xfffbeb, 1.6);
  key.position.set(3.5, 6, 4.5);
  key.castShadow = true;
  scene.add(key);

  const fill = new THREE.DirectionalLight(0xdbeafe, 0.6);
  fill.position.set(-4, 3, 3);
  scene.add(fill);

  const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(10, 10),
    new THREE.ShadowMaterial({ opacity: 0.18 })
  );
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  scene.add(ground);

  const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 30);
  camera.position.set(0, 2.2, 4.6);
  camera.lookAt(0, 0.65, 0);

  if (kind === "big-small") {
    // Two realistic glossy 3D balls — one big, one small
    const bigBall = new THREE.Mesh(
      new THREE.SphereGeometry(0.88, 32, 24),
      new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.22, metalness: 0.08 })
    );
    bigBall.position.set(-0.62, 0.88, 0);
    bigBall.castShadow = true;
    scene.add(bigBall);

    const smallBall = new THREE.Mesh(
      new THREE.SphereGeometry(0.38, 28, 20),
      new THREE.MeshStandardMaterial({ color: 0x3b82f6, roughness: 0.22, metalness: 0.08 })
    );
    smallBall.position.set(0.88, 0.38, 0.2);
    smallBall.castShadow = true;
    scene.add(smallBall);
  } else if (kind === "tall-short") {
    const tall = buildMiniTree(1.15);
    tall.position.set(-0.65, 0, 0);
    scene.add(tall);
    const short = buildMiniTree(0.52);
    short.position.set(0.78, 0, 0.15);
    scene.add(short);
    camera.position.set(0, 2.3, 5.2);
    camera.lookAt(0, 0.95, 0);
  } else if (kind === "long-short") {
    const longP = buildMiniPencil(2.5, 0xf59e0b);
    longP.position.set(0, 0.95, -0.2);
    scene.add(longP);
    const shortP = buildMiniPencil(1.05, 0x3b82f6);
    shortP.position.set(-0.2, 0.32, 0.35);
    scene.add(shortP);
  } else if (kind === "heavy-light") {
    // Brushed dark metal weight + sculpted white/sky feather
    const weight = new THREE.Group();
    const base = new THREE.Mesh(
      new THREE.CylinderGeometry(0.45, 0.56, 0.68, 24),
      new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.82, roughness: 0.28 })
    );
    base.position.y = 0.34;
    base.castShadow = true;
    const handle = new THREE.Mesh(
      new THREE.TorusGeometry(0.22, 0.06, 12, 24, Math.PI),
      new THREE.MeshStandardMaterial({ color: 0x475569, metalness: 0.85, roughness: 0.25 })
    );
    handle.position.y = 0.68;
    weight.add(base, handle);
    weight.position.set(-0.72, 0, 0);
    scene.add(weight);

    const feather = new THREE.Group();
    const vane = new THREE.Mesh(
      new THREE.SphereGeometry(0.55, 18, 12),
      new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.45 })
    );
    vane.scale.set(0.38, 1.35, 0.12);
    vane.rotation.z = -0.35;
    vane.position.set(0.75, 0.72, 0.1);
    vane.castShadow = true;
    const quill = new THREE.Mesh(
      new THREE.CylinderGeometry(0.025, 0.015, 1.45, 8),
      new THREE.MeshStandardMaterial({ color: 0x94a3b8 })
    );
    quill.rotation.z = -0.35;
    quill.position.set(0.75, 0.68, 0.1);
    feather.add(vane, quill);
    scene.add(feather);
  } else if (kind === "more-less") {
    // 4 apples on left vs 1 apple on right
    const leftPos: [number, number][] = [
      [-1.1, 0.25],
      [-0.5, 0.25],
      [-0.85, -0.3],
      [-0.78, 0.52],
    ];
    leftPos.forEach(([x, z], idx) => {
      const a = create3DApple(0xdc2626);
      a.scale.setScalar(0.78);
      a.position.set(x, idx === 3 ? 0.5 : 0, z);
      scene.add(a);
    });
    const rightA = create3DApple(0xdc2626);
    rightA.scale.setScalar(0.85);
    rightA.position.set(0.9, 0, 0.1);
    scene.add(rightA);
  } else if (kind === "same-different") {
    const a1 = create3DApple(0xdc2626);
    a1.scale.setScalar(0.95);
    a1.position.set(-0.95, 0, 0.1);
    scene.add(a1);
    const a2 = create3DApple(0xdc2626);
    a2.scale.setScalar(0.95);
    a2.position.set(0, 0, 0.1);
    scene.add(a2);
    const cube = new THREE.Mesh(
      new THREE.BoxGeometry(0.72, 0.72, 0.72),
      new THREE.MeshStandardMaterial({ color: 0x3b82f6, roughness: 0.25, metalness: 0.1 })
    );
    cube.position.set(0.95, 0.36, 0.1);
    cube.rotation.y = 0.4;
    cube.castShadow = true;
    scene.add(cube);
  } else if (kind === "near-far") {
    const nearBall = new THREE.Mesh(
      new THREE.SphereGeometry(0.62, 28, 20),
      new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.22 })
    );
    nearBall.position.set(-0.58, 0.62, 1.15);
    nearBall.castShadow = true;
    scene.add(nearBall);

    const farBall = new THREE.Mesh(
      new THREE.SphereGeometry(0.55, 24, 18),
      new THREE.MeshStandardMaterial({ color: 0x10b981, roughness: 0.25 })
    );
    farBall.position.set(0.82, 0.55, -1.55);
    farBall.castShadow = true;
    scene.add(farBall);
  } else if (kind === "full-empty") {
    const fullG = buildMiniGlass(true);
    fullG.position.set(-0.72, 0, 0);
    scene.add(fullG);
    const emptyG = buildMiniGlass(false);
    emptyG.position.set(0.72, 0, 0);
    scene.add(emptyG);
  } else if (kind === "inside-outside") {
    const boxMat = new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.6 });
    const l = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.78, 1.1), boxMat);
    l.position.set(-1.15, 0.39, 0);
    const r = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.78, 1.1), boxMat);
    r.position.set(-0.05, 0.39, 0);
    const b = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.78, 0.1), boxMat);
    b.position.set(-0.6, 0.39, -0.5);
    scene.add(l, r, b);

    const inBall = new THREE.Mesh(
      new THREE.SphereGeometry(0.36, 24, 18),
      new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.22 })
    );
    inBall.position.set(-0.6, 0.38, 0);
    inBall.castShadow = true;
    scene.add(inBall);

    const outBall = new THREE.Mesh(
      new THREE.SphereGeometry(0.36, 24, 18),
      new THREE.MeshStandardMaterial({ color: 0x3b82f6, roughness: 0.22 })
    );
    outBall.position.set(0.85, 0.36, 0.2);
    outBall.castShadow = true;
    scene.add(outBall);
  } else if (kind === "up-down") {
    const upBall = new THREE.Mesh(
      new THREE.SphereGeometry(0.48, 28, 20),
      new THREE.MeshStandardMaterial({ color: 0xf43f5e, roughness: 0.2 })
    );
    upBall.position.set(-0.65, 1.48, 0);
    upBall.castShadow = true;
    scene.add(upBall);

    const downBall = new THREE.Mesh(
      new THREE.SphereGeometry(0.48, 28, 20),
      new THREE.MeshStandardMaterial({ color: 0x3b82f6, roughness: 0.22 })
    );
    downBall.position.set(0.68, 0.48, 0.1);
    downBall.castShadow = true;
    scene.add(downBall);
    camera.position.set(0, 2.2, 5.1);
    camera.lookAt(0, 0.9, 0);
  } else if (kind === "shapes-3") {
    const sph = new THREE.Mesh(
      new THREE.SphereGeometry(0.46, 28, 20),
      new THREE.MeshStandardMaterial({ color: 0xec4899, roughness: 0.22 })
    );
    sph.position.set(-0.95, 0.46, 0.15);
    sph.castShadow = true;
    const cub = new THREE.Mesh(
      new THREE.BoxGeometry(0.76, 0.76, 0.76),
      new THREE.MeshStandardMaterial({ color: 0x3b82f6, roughness: 0.25 })
    );
    cub.position.set(0, 0.38, -0.1);
    cub.rotation.y = 0.45;
    cub.castShadow = true;
    const con = new THREE.Mesh(
      new THREE.ConeGeometry(0.46, 0.96, 24),
      new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.25 })
    );
    con.position.set(0.95, 0.48, 0.15);
    con.castShadow = true;
    scene.add(sph, cub, con);
  } else if (kind === "shape-matching") {
    [-0.65, 0.65].forEach((x) => {
      const m = new THREE.Mesh(
        new THREE.SphereGeometry(0.52, 28, 20),
        new THREE.MeshStandardMaterial({ color: 0x6366f1, roughness: 0.22 })
      );
      m.position.set(x, 0.52, 0);
      m.castShadow = true;
      scene.add(m);
    });
  } else if (kind === "colors-patterns") {
    const cols = [0xef4444, 0x3b82f6, 0xef4444, 0x3b82f6];
    cols.forEach((c, i) => {
      const b = new THREE.Mesh(
        new THREE.BoxGeometry(0.56, 0.56, 0.56),
        new THREE.MeshStandardMaterial({ color: c, roughness: 0.28 })
      );
      b.position.set(-1.05 + i * 0.7, 0.28, 0);
      b.castShadow = true;
      scene.add(b);
    });
  } else if (kind === "sorting-3d") {
    const app = create3DApple(0xdc2626);
    app.scale.setScalar(1.05);
    app.position.set(-0.72, 0, 0.1);
    scene.add(app);
    const toy = new THREE.Mesh(
      new THREE.BoxGeometry(0.76, 0.76, 0.76),
      new THREE.MeshStandardMaterial({ color: 0x3b82f6, roughness: 0.25 })
    );
    toy.position.set(0.72, 0.38, 0.1);
    toy.rotation.y = 0.45;
    toy.castShadow = true;
    scene.add(toy);
  } else if (kind === "grouping-3d") {
    const pos: [number, number][] = [
      [-0.58, 0.25],
      [0.58, 0.25],
      [0, -0.35],
    ];
    pos.forEach(([x, z]) => {
      const a = create3DApple(0x16a34a);
      a.scale.setScalar(0.95);
      a.position.set(x, 0, z);
      scene.add(a);
    });
  } else if (kind === "first-last") {
    const cols = [0xef4444, 0xf59e0b, 0x10b981];
    cols.forEach((c, i) => {
      const b = new THREE.Mesh(
        new THREE.BoxGeometry(0.65, 0.65, 0.65),
        new THREE.MeshStandardMaterial({ color: c, roughness: 0.28 })
      );
      b.position.set(-0.92 + i * 0.92, 0.33, 0);
      b.castShadow = true;
      scene.add(b);
    });
  } else if (kind === "before-after") {
    const sizes = [0.45, 0.68, 0.9];
    const cols = [0x3b82f6, 0xeab308, 0xec4899];
    sizes.forEach((s, i) => {
      const b = new THREE.Mesh(
        new THREE.BoxGeometry(s, s, s),
        new THREE.MeshStandardMaterial({ color: cols[i], roughness: 0.28 })
      );
      b.position.set(-0.95 + i * 0.95, s / 2, 0);
      b.castShadow = true;
      scene.add(b);
    });
  } else if (kind === "one-many") {
    const one = create3DApple(0xdc2626);
    one.scale.setScalar(0.9);
    one.position.set(-0.92, 0, 0.1);
    scene.add(one);

    const manyPos: [number, number, number][] = [
      [0.42, 0, 0.25],
      [1.02, 0, 0.25],
      [0.72, 0, -0.25],
      [0.72, 0.48, 0.05],
    ];
    manyPos.forEach(([x, y, z]) => {
      const a = create3DApple(0xdc2626);
      a.scale.setScalar(0.75);
      a.position.set(x, y, z);
      scene.add(a);
    });
  }

  renderer.render(scene, camera);
  const dataUrl = renderer.domElement.toDataURL("image/png");
  thumbnailCache.set(kind, dataUrl);
  return dataUrl;
}

export const Foundation3DThumbnail: React.FC<{
  sceneKind: FoundationSceneKind;
  alt: string;
}> = ({ sceneKind, alt }) => {
  const [src, setSrc] = useState<string | null>(() => thumbnailCache.get(sceneKind) || null);

  useEffect(() => {
    if (!src) {
      try {
        setSrc(renderFoundationThumbnail3D(sceneKind));
      } catch {
        // WebGL unavailable fallback
      }
    }
  }, [sceneKind, src]);

  if (!src) {
    return <div className="w-10 h-10 rounded-full bg-amber-100/70 animate-pulse" />;
  }

  return (
    <img
      src={src}
      alt={alt}
      className="w-full h-full object-contain select-none pointer-events-none"
      draggable={false}
    />
  );
};
