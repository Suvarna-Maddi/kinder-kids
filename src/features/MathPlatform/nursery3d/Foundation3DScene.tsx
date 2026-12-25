import React, { useEffect, useRef } from "react";
import * as THREE from "three";
import {
  create3DApple,
  create3DElephant,
  create3DFruitBasket,
  create3DShapeModel,
  createMontessoriStage,
  createWickerTexture,
} from "./nurseryModels";
import type { FoundationSceneKind } from "../data/foundationCurriculum";

interface Foundation3DSceneProps {
  sceneKind: FoundationSceneKind;
  highlightedId: string | null;
  onSelectObject: (objectId: string) => void;
}

function create3DTree(heightScale: number): THREE.Group {
  const g = new THREE.Group();
  const trunk = new THREE.Mesh(
    new THREE.CylinderGeometry(0.16, 0.22, 1.0 * heightScale, 14),
    new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.85 })
  );
  trunk.position.y = 0.5 * heightScale;
  trunk.castShadow = true;
  g.add(trunk);

  const foliageMat = new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.6 });
  [0, 1, 2].forEach((tier) => {
    const cone = new THREE.Mesh(
      new THREE.ConeGeometry((0.95 - tier * 0.22) * Math.min(1.2, heightScale), 0.9 * heightScale, 18),
      foliageMat
    );
    cone.position.y = (1.1 + tier * 0.52) * heightScale;
    cone.castShadow = true;
    g.add(cone);
  });
  return g;
}

function create3DPencil(length: number, colorHex: number): THREE.Group {
  const g = new THREE.Group();
  const body = new THREE.Mesh(
    new THREE.CylinderGeometry(0.14, 0.14, length, 6),
    new THREE.MeshStandardMaterial({ color: colorHex, roughness: 0.4 })
  );
  body.rotation.z = Math.PI / 2;
  body.position.y = 0.16;
  body.castShadow = true;
  g.add(body);

  const tip = new THREE.Mesh(
    new THREE.ConeGeometry(0.14, 0.36, 6),
    new THREE.MeshStandardMaterial({ color: 0xfde68a, roughness: 0.6 })
  );
  tip.rotation.z = -Math.PI / 2;
  tip.position.set(length / 2 + 0.18, 0.16, 0);
  g.add(tip);

  const eraser = new THREE.Mesh(
    new THREE.CylinderGeometry(0.14, 0.14, 0.24, 14),
    new THREE.MeshStandardMaterial({ color: 0xf472b6, roughness: 0.5 })
  );
  eraser.rotation.z = Math.PI / 2;
  eraser.position.set(-length / 2 - 0.12, 0.16, 0);
  g.add(eraser);
  return g;
}

function create3DGlass(isFull: boolean): THREE.Group {
  const g = new THREE.Group();
  const glass = new THREE.Mesh(
    new THREE.CylinderGeometry(0.68, 0.54, 1.6, 28, 1, true),
    new THREE.MeshPhysicalMaterial({
      color: 0xe0f2fe,
      transparent: true,
      opacity: 0.38,
      roughness: 0.1,
      side: THREE.DoubleSide,
    })
  );
  glass.position.y = 0.82;
  g.add(glass);

  const rim = new THREE.Mesh(
    new THREE.TorusGeometry(0.68, 0.03, 12, 28),
    new THREE.MeshStandardMaterial({ color: 0xbae6fd, roughness: 0.2 })
  );
  rim.rotation.x = Math.PI / 2;
  rim.position.y = 1.62;
  g.add(rim);

  if (isFull) {
    const water = new THREE.Mesh(
      new THREE.CylinderGeometry(0.62, 0.5, 1.38, 28),
      new THREE.MeshStandardMaterial({
        color: 0x0ea5e9,
        transparent: true,
        opacity: 0.82,
        roughness: 0.15,
      })
    );
    water.position.y = 0.72;
    g.add(water);
  }
  return g;
}

export const Foundation3DScene: React.FC<Foundation3DSceneProps> = ({
  sceneKind,
  highlightedId,
  onSelectObject,
}) => {
  const mountRef = useRef<HTMLDivElement>(null);
  const stateRef = useRef({ highlightedId, onSelectObject });
  stateRef.current = { highlightedId, onSelectObject };

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth || 720;
    const height = container.clientHeight || 420;
    const aspect = width / height;

    const scene = new THREE.Scene();
    const { woodTex } = createMontessoriStage(scene);
    const wickerTex = createWickerTexture();

    const baseZ = aspect < 1.35 ? 8.8 * (1.35 / Math.max(0.75, aspect)) : 8.0;
    const camera = new THREE.PerspectiveCamera(40, aspect, 0.1, 60);
    camera.position.set(0, 3.2, baseZ);
    camera.lookAt(0, 1.0, 0);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(renderer.domElement);

    const interactiveGroups: Array<{ id: string; group: THREE.Group; baseY: number }> = [];

    if (sceneKind === "big-small") {
      const big = create3DElephant(1.38, 0x64748b);
      big.position.set(-2.1, 0, 0);
      big.rotation.y = 0.25;
      scene.add(big);
      interactiveGroups.push({ id: "big", group: big, baseY: 0 });

      const small = create3DElephant(0.66, 0x94a3b8);
      small.position.set(2.1, 0, 0.2);
      small.rotation.y = -0.3;
      scene.add(small);
      interactiveGroups.push({ id: "small", group: small, baseY: 0 });
    } else if (sceneKind === "tall-short") {
      const tall = create3DTree(1.25);
      tall.position.set(-1.9, 0, 0);
      scene.add(tall);
      interactiveGroups.push({ id: "tall", group: tall, baseY: 0 });

      const short = create3DTree(0.55);
      short.position.set(1.9, 0, 0.2);
      scene.add(short);
      interactiveGroups.push({ id: "short", group: short, baseY: 0 });
    } else if (sceneKind === "long-short") {
      const longP = create3DPencil(4.2, 0xf59e0b);
      longP.position.set(0, 0.9, -0.5);
      scene.add(longP);
      interactiveGroups.push({ id: "long", group: longP, baseY: 0.9 });

      const shortP = create3DPencil(1.6, 0x3b82f6);
      shortP.position.set(0, 0.1, 0.7);
      scene.add(shortP);
      interactiveGroups.push({ id: "short", group: shortP, baseY: 0.1 });
    } else if (sceneKind === "heavy-light") {
      // Balance scale fulcrum + tilted beam
      const fulcrum = new THREE.Mesh(
        new THREE.ConeGeometry(0.55, 1.0, 4),
        new THREE.MeshStandardMaterial({ color: 0x2563eb, roughness: 0.35 })
      );
      fulcrum.position.set(0, 0.5, 0);
      scene.add(fulcrum);

      const beam = new THREE.Mesh(
        new THREE.BoxGeometry(5.2, 0.16, 0.6),
        new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.5 })
      );
      beam.position.set(0, 1.05, 0);
      beam.rotation.z = 0.22; // Left heavy side pushed DOWN
      scene.add(beam);

      const heavyStone = new THREE.Group();
      const stoneMesh = new THREE.Mesh(
        new THREE.DodecahedronGeometry(0.62, 1),
        new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.85 })
      );
      stoneMesh.castShadow = true;
      heavyStone.add(stoneMesh);
      heavyStone.position.set(-2.0, 1.12, 0);
      scene.add(heavyStone);
      interactiveGroups.push({ id: "heavy", group: heavyStone, baseY: 1.12 });

      const lightBlock = new THREE.Group();
      const blockMesh = new THREE.Mesh(
        new THREE.BoxGeometry(0.55, 0.55, 0.55),
        new THREE.MeshStandardMaterial({ color: 0xfbbf24, roughness: 0.4 })
      );
      blockMesh.castShadow = true;
      lightBlock.add(blockMesh);
      lightBlock.position.set(2.0, 1.85, 0);
      scene.add(lightBlock);
      interactiveGroups.push({ id: "light", group: lightBlock, baseY: 1.85 });
    } else if (sceneKind === "more-less") {
      const moreBasket = create3DFruitBasket(6, wickerTex);
      moreBasket.scale.setScalar(1.18);
      moreBasket.position.set(-2.1, 0, 0.1);
      scene.add(moreBasket);
      interactiveGroups.push({ id: "more", group: moreBasket, baseY: 0 });

      const lessBasket = create3DFruitBasket(2, wickerTex);
      lessBasket.scale.setScalar(1.18);
      lessBasket.position.set(2.1, 0, 0.1);
      scene.add(lessBasket);
      interactiveGroups.push({ id: "less", group: lessBasket, baseY: 0 });
    } else if (sceneKind === "same-different") {
      const a1 = create3DApple(0xdc2626);
      a1.scale.setScalar(1.3);
      a1.position.set(-2.2, 0, 0);
      scene.add(a1);
      interactiveGroups.push({ id: "same-1", group: a1, baseY: 0 });

      const a2 = create3DApple(0xdc2626);
      a2.scale.setScalar(1.3);
      a2.position.set(0, 0, 0);
      scene.add(a2);
      interactiveGroups.push({ id: "same-2", group: a2, baseY: 0 });

      const diff = create3DShapeModel("square");
      diff.scale.setScalar(0.85);
      diff.position.set(2.2, 0, 0);
      scene.add(diff);
      interactiveGroups.push({ id: "different", group: diff, baseY: 0 });
    } else if (sceneKind === "near-far") {
      const nearApple = create3DApple(0xdc2626);
      nearApple.scale.setScalar(1.45);
      nearApple.position.set(-1.2, 0, 1.6);
      scene.add(nearApple);
      interactiveGroups.push({ id: "near", group: nearApple, baseY: 0 });

      const farApple = create3DApple(0x16a34a);
      farApple.scale.setScalar(1.15);
      farApple.position.set(1.8, 0, -2.1);
      scene.add(farApple);
      interactiveGroups.push({ id: "far", group: farApple, baseY: 0 });
    } else if (sceneKind === "full-empty") {
      const fullGlass = create3DGlass(true);
      fullGlass.position.set(-1.9, 0, 0);
      scene.add(fullGlass);
      interactiveGroups.push({ id: "full", group: fullGlass, baseY: 0 });

      const emptyGlass = create3DGlass(false);
      emptyGlass.position.set(1.9, 0, 0);
      scene.add(emptyGlass);
      interactiveGroups.push({ id: "empty", group: emptyGlass, baseY: 0 });
    } else if (sceneKind === "inside-outside") {
      // Open wooden toy box
      const boxMat = new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.65 });
      const wallL = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.1, 1.8), boxMat);
      wallL.position.set(-2.2, 0.55, 0);
      const wallR = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.1, 1.8), boxMat);
      wallR.position.set(-0.4, 0.55, 0);
      const wallB = new THREE.Mesh(new THREE.BoxGeometry(1.9, 1.1, 0.14), boxMat);
      wallB.position.set(-1.3, 0.55, -0.85);
      scene.add(wallL, wallR, wallB);

      const insideBall = new THREE.Group();
      const ib = new THREE.Mesh(
        new THREE.SphereGeometry(0.52, 24, 20),
        new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.25 })
      );
      ib.position.y = 0.52;
      ib.castShadow = true;
      insideBall.add(ib);
      insideBall.position.set(-1.3, 0, 0);
      scene.add(insideBall);
      interactiveGroups.push({ id: "inside", group: insideBall, baseY: 0 });

      const outsideBall = new THREE.Group();
      const ob = new THREE.Mesh(
        new THREE.SphereGeometry(0.52, 24, 20),
        new THREE.MeshStandardMaterial({ color: 0x3b82f6, roughness: 0.25 })
      );
      ob.position.y = 0.52;
      ob.castShadow = true;
      outsideBall.add(ob);
      outsideBall.position.set(1.8, 0, 0.2);
      scene.add(outsideBall);
      interactiveGroups.push({ id: "outside", group: outsideBall, baseY: 0 });
    } else if (sceneKind === "up-down") {
      const upBalloon = new THREE.Group();
      const bMesh = new THREE.Mesh(
        new THREE.SphereGeometry(0.62, 24, 20),
        new THREE.MeshStandardMaterial({ color: 0xf43f5e, roughness: 0.2 })
      );
      bMesh.scale.set(0.92, 1.15, 0.92);
      upBalloon.add(bMesh);
      const str = new THREE.Mesh(
        new THREE.CylinderGeometry(0.015, 0.015, 1.1, 8),
        new THREE.MeshStandardMaterial({ color: 0x64748b })
      );
      str.position.y = -1.1;
      upBalloon.add(str);
      upBalloon.position.set(-1.4, 2.35, 0);
      scene.add(upBalloon);
      interactiveGroups.push({ id: "up", group: upBalloon, baseY: 2.35 });

      const downBall = new THREE.Group();
      const dMesh = new THREE.Mesh(
        new THREE.SphereGeometry(0.55, 24, 20),
        new THREE.MeshStandardMaterial({ color: 0x3b82f6, roughness: 0.25 })
      );
      dMesh.position.y = 0.55;
      dMesh.castShadow = true;
      downBall.add(dMesh);
      downBall.position.set(1.5, 0, 0.2);
      scene.add(downBall);
      interactiveGroups.push({ id: "down", group: downBall, baseY: 0 });
    } else if (sceneKind === "shapes-3" || sceneKind === "shape-matching") {
      const shapes: Array<{ id: "circle" | "square" | "triangle"; x: number }> = [
        { id: "circle", x: -2.4 },
        { id: "square", x: 0 },
        { id: "triangle", x: 2.4 },
      ];
      shapes.forEach((s) => {
        const m = create3DShapeModel(s.id);
        m.position.set(s.x, 0, 0);
        scene.add(m);
        interactiveGroups.push({ id: s.id, group: m, baseY: 0 });
      });
    } else if (sceneKind === "colors-patterns") {
      const seq = [
        { id: "p1", color: 0xef4444, x: -2.7 },
        { id: "p2", color: 0x3b82f6, x: -1.35 },
        { id: "p3", color: 0xef4444, x: 0 },
        { id: "blue", color: 0x3b82f6, x: 1.8 },
        { id: "green", color: 0x22c55e, x: 3.1 },
      ];
      seq.forEach((item) => {
        const g = new THREE.Group();
        const cube = new THREE.Mesh(
          new THREE.BoxGeometry(0.95, 0.95, 0.95),
          new THREE.MeshStandardMaterial({ color: item.color, roughness: 0.3 })
        );
        cube.position.y = 0.48;
        cube.castShadow = true;
        g.add(cube);
        g.position.set(item.x, 0, 0);
        scene.add(g);
        interactiveGroups.push({ id: item.id, group: g, baseY: 0 });
      });
    } else if (sceneKind === "sorting-3d" || sceneKind === "grouping-3d") {
      const fruitGroup = create3DFruitBasket(3, wickerTex);
      fruitGroup.scale.setScalar(1.1);
      fruitGroup.position.set(-2.0, 0, 0);
      scene.add(fruitGroup);
      interactiveGroups.push({ id: sceneKind === "sorting-3d" ? "fruit" : "apples", group: fruitGroup, baseY: 0 });

      const toyGroup = new THREE.Group();
      const b1 = new THREE.Mesh(
        new THREE.BoxGeometry(0.95, 0.95, 0.95),
        new THREE.MeshStandardMaterial({ color: 0x3b82f6, roughness: 0.3 })
      );
      b1.position.set(0, 0.48, 0);
      b1.castShadow = true;
      toyGroup.add(b1);
      toyGroup.position.set(2.0, 0, 0);
      scene.add(toyGroup);
      interactiveGroups.push({ id: sceneKind === "sorting-3d" ? "toy" : "blocks", group: toyGroup, baseY: 0 });
    } else if (sceneKind === "first-last" || sceneKind === "before-after") {
      const items =
        sceneKind === "first-last"
          ? [
              { id: "first", color: 0xef4444, x: -2.5 },
              { id: "mid", color: 0xf59e0b, x: 0 },
              { id: "last", color: 0x10b981, x: 2.5 },
            ]
          : [
              { id: "before", color: 0x3b82f6, x: -2.4 },
              { id: "middle", color: 0xeab308, x: 0 },
              { id: "after", color: 0xec4899, x: 2.4 },
            ];
      items.forEach((it) => {
        const g = new THREE.Group();
        const cube = new THREE.Mesh(
          new THREE.BoxGeometry(1.15, 1.15, 1.15),
          new THREE.MeshStandardMaterial({ color: it.color, roughness: 0.3 })
        );
        cube.position.y = 0.58;
        cube.castShadow = true;
        g.add(cube);
        g.position.set(it.x, 0, 0);
        scene.add(g);
        interactiveGroups.push({ id: it.id, group: g, baseY: 0 });
      });
    } else if (sceneKind === "one-many") {
      const oneApple = create3DApple(0xdc2626);
      oneApple.scale.setScalar(1.45);
      oneApple.position.set(-2.1, 0, 0.1);
      scene.add(oneApple);
      interactiveGroups.push({ id: "one", group: oneApple, baseY: 0 });

      const manyBasket = create3DFruitBasket(7, wickerTex);
      manyBasket.scale.setScalar(1.2);
      manyBasket.position.set(2.0, 0, 0.1);
      scene.add(manyBasket);
      interactiveGroups.push({ id: "many", group: manyBasket, baseY: 0 });
    }

    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();

    const handlePointerDown = (e: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);

      for (const item of interactiveGroups) {
        const hits = raycaster.intersectObject(item.group, true);
        if (hits.length > 0) {
          stateRef.current.onSelectObject(item.id);
          return;
        }
      }
    };

    renderer.domElement.addEventListener("pointerdown", handlePointerDown);

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth || 720;
      const h = container.clientHeight || 420;
      const asp = w / h;
      camera.aspect = asp;
      const z = asp < 1.35 ? 8.8 * (1.35 / Math.max(0.75, asp)) : 8.0;
      camera.position.set(0, 3.2, z);
      camera.lookAt(0, 1.0, 0);
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener("resize", handleResize);

    const clock = new THREE.Clock();
    let raf = 0;

    const animate = () => {
      raf = requestAnimationFrame(animate);
      const t = clock.getElapsedTime();
      const { highlightedId: hId } = stateRef.current;

      interactiveGroups.forEach((item, idx) => {
        const isHighlighted = hId === item.id;
        const hop = isHighlighted ? Math.abs(Math.sin(t * 7)) * 0.42 : 0;
        const floatY = sceneKind === "up-down" && item.id === "up" ? Math.sin(t * 2.5) * 0.15 : 0;
        item.group.position.y = THREE.MathUtils.lerp(
          item.group.position.y,
          item.baseY + hop + floatY,
          0.16
        );
        if (sceneKind === "shapes-3" || sceneKind === "shape-matching") {
          item.group.rotation.y += isHighlighted ? 0.05 : 0.008;
        }
        if (sceneKind === "big-small") {
          const { leftEar, rightEar } = item.group.userData as {
            leftEar?: THREE.Mesh;
            rightEar?: THREE.Mesh;
          };
          if (leftEar && rightEar) {
            const flap = Math.sin(t * 2.6 + idx) * 0.14;
            leftEar.rotation.y = 0.3 + flap;
            rightEar.rotation.y = -0.3 - flap;
          }
        }
      });

      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", handleResize);
      renderer.domElement.removeEventListener("pointerdown", handlePointerDown);
      woodTex.dispose();
      wickerTex.dispose();
      renderer.dispose();
      if (container.contains(renderer.domElement)) container.removeChild(renderer.domElement);
    };
  }, [sceneKind]);

  return (
    <div
      ref={mountRef}
      className="w-full h-[340px] sm:h-[420px] lg:h-[480px] rounded-3xl overflow-hidden cursor-pointer touch-none select-none shadow-inner border-2 border-amber-200/80"
    />
  );
};
