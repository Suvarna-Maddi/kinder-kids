import React, { useEffect, useRef } from "react";
import * as THREE from "three";
import {
  create3DApple,
  create3DElephant,
  create3DFruitBasket,
  create3DNumberBlock,
  create3DShapeModel,
  createMontessoriStage,
  createWickerTexture,
} from "./nurseryModels";

export type Nursery3DLessonKind =
  | "big-small"
  | "counting-1-5"
  | "counting-1-10"
  | "number-rec-1-5"
  | "number-detective-1-10"
  | "shapes-3"
  | "more-less";

interface Nursery3DSceneProps {
  lessonKind: Nursery3DLessonKind;
  countedIds: string[];
  highlightedId: string | null;
  leftBasketCount?: number;
  rightBasketCount?: number;
  onSelectObject: (objectId: string) => void;
}

export const Nursery3DScene: React.FC<Nursery3DSceneProps> = ({
  lessonKind,
  countedIds,
  highlightedId,
  leftBasketCount = 6,
  rightBasketCount = 2,
  onSelectObject,
}) => {
  const mountRef = useRef<HTMLDivElement>(null);
  const stateRef = useRef({ countedIds, highlightedId, onSelectObject });
  stateRef.current = { countedIds, highlightedId, onSelectObject };

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth || 720;
    const height = container.clientHeight || 420;
    const aspect = width / height;

    const scene = new THREE.Scene();
    const { woodTex } = createMontessoriStage(scene);
    const wickerTex = createWickerTexture();

    const baseZ = aspect < 1.35 ? 8.6 * (1.35 / Math.max(0.75, aspect)) : 7.8;
    const camera = new THREE.PerspectiveCamera(40, aspect, 0.1, 60);
    camera.position.set(0, 3.1, baseZ);
    camera.lookAt(0, 0.95, 0);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(renderer.domElement);

    const interactiveGroups: Array<{ id: string; group: THREE.Group; baseY: number }> = [];

    if (lessonKind === "big-small") {
      const bigEle = create3DElephant(1.38, 0x64748b);
      bigEle.position.set(-2.1, 0, 0);
      bigEle.rotation.y = 0.25;
      scene.add(bigEle);
      interactiveGroups.push({ id: "big", group: bigEle, baseY: 0 });

      const smallEle = create3DElephant(0.66, 0x94a3b8);
      smallEle.position.set(2.1, 0, 0.2);
      smallEle.rotation.y = -0.3;
      scene.add(smallEle);
      interactiveGroups.push({ id: "small", group: smallEle, baseY: 0 });
    } else if (lessonKind === "counting-1-5") {
      const xs = [-3.0, -1.5, 0.0, 1.5, 3.0];
      xs.forEach((x, idx) => {
        const apple = create3DApple(0xdc2626);
        apple.scale.setScalar(1.25);
        apple.position.set(x, 0, 0.2);
        scene.add(apple);
        interactiveGroups.push({ id: `apple-${idx + 1}`, group: apple, baseY: 0 });
      });
    } else if (lessonKind === "counting-1-10") {
      // 10 colorful 3D balloons in a scattered two-row adventure arrangement!
      const balloonColors = [
        0xef4444, 0xf59e0b, 0x10b981, 0x3b82f6, 0x8b5cf6,
        0xec4899, 0x06b6d4, 0xf97316, 0x22c55e, 0x6366f1,
      ];
      const positions: [number, number, number][] = [
        [-3.4, 0.6, -0.7], [-1.7, 0.9, -0.9], [0, 0.7, -0.6], [1.7, 1.0, -0.8], [3.4, 0.65, -0.7],
        [-3.1, 0.2, 0.9], [-1.5, 0.4, 1.1], [0.1, 0.25, 0.85], [1.6, 0.45, 1.05], [3.2, 0.2, 0.9],
      ];
      positions.forEach(([x, y, z], idx) => {
        const g = new THREE.Group();
        const b = new THREE.Mesh(
          new THREE.SphereGeometry(0.46, 22, 18),
          new THREE.MeshStandardMaterial({ color: balloonColors[idx], roughness: 0.22 })
        );
        b.scale.set(0.9, 1.12, 0.9);
        b.position.y = 0.55;
        b.castShadow = true;
        g.add(b);
        g.position.set(x, y, z);
        scene.add(g);
        interactiveGroups.push({ id: `balloon-${idx + 1}`, group: g, baseY: y });
      });
    } else if (lessonKind === "number-rec-1-5") {
      const colors = ["#ec4899", "#f59e0b", "#10b981", "#3b82f6", "#8b5cf6"];
      const xs = [-3.0, -1.5, 0.0, 1.5, 3.0];
      xs.forEach((x, idx) => {
        const num = idx + 1;
        const block = create3DNumberBlock(num, colors[idx]);
        block.position.set(x, 0, 0.1);
        scene.add(block);
        interactiveGroups.push({ id: `num-${num}`, group: block, baseY: 0 });
      });
    } else if (lessonKind === "number-detective-1-10") {
      // 10 3D wooden number blocks (1-10) arranged in two clear rows!
      const colors = [
        "#ec4899", "#f59e0b", "#10b981", "#3b82f6", "#8b5cf6",
        "#ef4444", "#06b6d4", "#f97316", "#22c55e", "#6366f1",
      ];
      for (let i = 0; i < 10; i++) {
        const row = i < 5 ? 0 : 1;
        const col = i % 5;
        const block = create3DNumberBlock(i + 1, colors[i]);
        block.scale.setScalar(0.84);
        block.position.set((col - 2) * 1.45, row === 0 ? 1.25 : 0, row === 0 ? -0.8 : 0.75);
        scene.add(block);
        interactiveGroups.push({ id: `num-${i + 1}`, group: block, baseY: row === 0 ? 1.25 : 0 });
      }
    } else if (lessonKind === "shapes-3") {
      const shapes: Array<{ id: "circle" | "square" | "triangle"; x: number }> = [
        { id: "circle", x: -2.45 },
        { id: "square", x: 0 },
        { id: "triangle", x: 2.45 },
      ];
      shapes.forEach((s) => {
        const mesh = create3DShapeModel(s.id);
        mesh.position.set(s.x, 0, 0.1);
        scene.add(mesh);
        interactiveGroups.push({ id: s.id, group: mesh, baseY: 0 });
      });
    } else if (lessonKind === "more-less") {
      const leftBasket = create3DFruitBasket(leftBasketCount, wickerTex);
      leftBasket.scale.setScalar(1.18);
      leftBasket.position.set(-2.15, 0, 0.1);
      scene.add(leftBasket);
      interactiveGroups.push({ id: "left", group: leftBasket, baseY: 0 });

      const rightBasket = create3DFruitBasket(rightBasketCount, wickerTex);
      rightBasket.scale.setScalar(1.18);
      rightBasket.position.set(2.15, 0, 0.1);
      scene.add(rightBasket);
      interactiveGroups.push({ id: "right", group: rightBasket, baseY: 0 });
    }

    // Raycaster for direct 3D touch / click on objects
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
      const z = asp < 1.35 ? 8.6 * (1.35 / Math.max(0.75, asp)) : 7.8;
      camera.position.set(0, 3.1, z);
      camera.lookAt(0, 0.95, 0);
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener("resize", handleResize);

    const clock = new THREE.Clock();
    let raf = 0;

    const animate = () => {
      raf = requestAnimationFrame(animate);
      const t = clock.getElapsedTime();
      const { countedIds: cIds, highlightedId: hId } = stateRef.current;

      interactiveGroups.forEach((item, idx) => {
        const isCounted = cIds.includes(item.id);
        const isHighlighted = hId === item.id;

        if (lessonKind === "big-small") {
          const { leftEar, rightEar } = item.group.userData as {
            leftEar?: THREE.Mesh;
            rightEar?: THREE.Mesh;
          };
          if (leftEar && rightEar) {
            const flap = Math.sin(t * 2.6 + idx) * 0.14;
            leftEar.rotation.y = 0.3 + flap;
            rightEar.rotation.y = -0.3 - flap;
          }
          const hop = isHighlighted ? Math.abs(Math.sin(t * 8)) * 0.45 : 0;
          item.group.position.y = THREE.MathUtils.lerp(item.group.position.y, item.baseY + hop, 0.16);
        } else if (lessonKind === "counting-1-5" || lessonKind === "counting-1-10") {
          const targetY = isCounted ? item.baseY + 0.55 + Math.sin(t * 4 + idx) * 0.08 : item.baseY;
          item.group.position.y = THREE.MathUtils.lerp(item.group.position.y, targetY, 0.14);
          if (isCounted) item.group.rotation.y += 0.025;
        } else if (lessonKind === "number-rec-1-5" || lessonKind === "number-detective-1-10") {
          const targetY = isHighlighted || isCounted ? item.baseY + 0.42 + Math.sin(t * 5) * 0.06 : item.baseY;
          item.group.position.y = THREE.MathUtils.lerp(item.group.position.y, targetY, 0.15);
          item.group.rotation.y = isHighlighted ? Math.sin(t * 5) * 0.25 : 0;
        } else if (lessonKind === "shapes-3") {
          item.group.rotation.y += isHighlighted ? 0.05 : 0.008;
          const targetY = isHighlighted ? 0.45 : 0;
          item.group.position.y = THREE.MathUtils.lerp(item.group.position.y, targetY, 0.14);
        } else if (lessonKind === "more-less") {
          const targetY = isHighlighted ? 0.35 + Math.sin(t * 6) * 0.08 : 0;
          item.group.position.y = THREE.MathUtils.lerp(item.group.position.y, targetY, 0.14);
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
  }, [lessonKind, leftBasketCount, rightBasketCount]);

  return (
    <div
      ref={mountRef}
      className="w-full h-[340px] sm:h-[420px] lg:h-[480px] rounded-3xl overflow-hidden cursor-pointer touch-none select-none shadow-inner border-2 border-amber-200/80"
    />
  );
};
