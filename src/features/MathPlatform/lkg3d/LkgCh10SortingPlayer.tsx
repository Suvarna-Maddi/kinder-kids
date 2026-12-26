/**
 * LKG Mathematics — Chapter 10: Sorting and Grouping
 * 3D Sorting Adventure World with 4 strictly separated sections:
 *   1. Discover — Explore & understand colour, shape, size, category & multi-rule sorting (no scoring)
 *   2. Play & Learn — 5 guided sorting activities with hints & explanations
 *   3. Playtime — 10 genuinely different sorting games with unique mechanics
 *   4. My Stars — Performance-based 0–5 star achievement dashboard
 */
import React, { useState, useEffect, useRef, useMemo, useCallback } from "react";
import * as THREE from "three";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  Volume2,
  Sparkles,
  Gamepad2,
  Compass,
  Trophy,
  CheckCircle2,
  Lightbulb,
  RotateCcw,
  Layers,
  Shapes,
  Maximize2,
  ShoppingCart,
  Recycle,
  Search,
  Cog,
  Gem,
  Home,
  Palette,
} from "lucide-react";
import { playClick, playSuccess, playError, playPop } from "@/lib/sounds";
import { speakNursery } from "../nursery3d/nurseryVoiceScripts";
import { LkgMyStarsPanel } from "./LkgMyStarsPanel";
import { getCompletedGameIdsForChapter, recordGameCompletion, calculateChapterStars } from "../mathProgress";
import type { ChapterDefinition } from "../types";

interface Props {
  chapter: ChapterDefinition;
  onBack: () => void;
  onCompleteChapter: (scorePct: number) => void;
  onNextChapter?: () => void;
}

type SectionId = "discover" | "play_learn" | "playtime" | "my_stars";

type SortObjectKind =
  | "apple"
  | "banana"
  | "orange"
  | "carrot"
  | "broccoli"
  | "tomato"
  | "car"
  | "ball"
  | "block_cube"
  | "block_cone"
  | "block_cyl"
  | "teddy"
  | "cow"
  | "duck"
  | "fish"
  | "bottle"
  | "paper"
  | "can"
  | "peel"
  | "gem"
  | "coin"
  | "crown";

interface SortItemDef {
  id: string;
  label: string;
  kind: SortObjectKind;
  colorName: "Red" | "Blue" | "Yellow" | "Green";
  colorHex: number;
  shapeName: "Round" | "Square" | "Triangle" | "Cylinder";
  sizeName: "Small" | "Medium" | "Large";
  scale: number;
  category: "Fruit" | "Vegetable" | "Toy" | "Animal" | "Vehicle" | "Recycling" | "Treasure";
}

const MASTER_ITEMS: SortItemDef[] = [
  { id: "red-apple", label: "Red Apple", kind: "apple", colorName: "Red", colorHex: 0xef4444, shapeName: "Round", sizeName: "Medium", scale: 1.0, category: "Fruit" },
  { id: "yellow-banana", label: "Yellow Banana", kind: "banana", colorName: "Yellow", colorHex: 0xfacc15, shapeName: "Cylinder", sizeName: "Medium", scale: 1.0, category: "Fruit" },
  { id: "orange-fruit", label: "Orange", kind: "orange", colorName: "Yellow", colorHex: 0xf97316, shapeName: "Round", sizeName: "Small", scale: 0.78, category: "Fruit" },
  { id: "red-tomato", label: "Red Tomato", kind: "tomato", colorName: "Red", colorHex: 0xdc2626, shapeName: "Round", sizeName: "Small", scale: 0.75, category: "Vegetable" },
  { id: "green-broccoli", label: "Green Broccoli", kind: "broccoli", colorName: "Green", colorHex: 0x16a34a, shapeName: "Triangle", sizeName: "Medium", scale: 1.0, category: "Vegetable" },
  { id: "orange-carrot", label: "Carrot", kind: "carrot", colorName: "Red", colorHex: 0xea580c, shapeName: "Triangle", sizeName: "Large", scale: 1.25, category: "Vegetable" },
  { id: "blue-car", label: "Blue Toy Car", kind: "car", colorName: "Blue", colorHex: 0x2563eb, shapeName: "Square", sizeName: "Large", scale: 1.25, category: "Vehicle" },
  { id: "red-car", label: "Red Toy Car", kind: "car", colorName: "Red", colorHex: 0xe11d48, shapeName: "Square", sizeName: "Medium", scale: 1.0, category: "Vehicle" },
  { id: "blue-ball", label: "Blue Ball", kind: "ball", colorName: "Blue", colorHex: 0x3b82f6, shapeName: "Round", sizeName: "Large", scale: 1.28, category: "Toy" },
  { id: "green-cube", label: "Green Cube Block", kind: "block_cube", colorName: "Green", colorHex: 0x22c55e, shapeName: "Square", sizeName: "Medium", scale: 1.0, category: "Toy" },
  { id: "yellow-cone", label: "Yellow Cone Block", kind: "block_cone", colorName: "Yellow", colorHex: 0xeab308, shapeName: "Triangle", sizeName: "Small", scale: 0.78, category: "Toy" },
  { id: "blue-cyl", label: "Blue Cylinder Block", kind: "block_cyl", colorName: "Blue", colorHex: 0x0ea5e9, shapeName: "Cylinder", sizeName: "Large", scale: 1.25, category: "Toy" },
  { id: "brown-teddy", label: "Teddy Bear", kind: "teddy", colorName: "Yellow", colorHex: 0xb45309, shapeName: "Round", sizeName: "Large", scale: 1.22, category: "Toy" },
  { id: "farm-cow", label: "Farm Cow", kind: "cow", colorName: "Blue", colorHex: 0xf8fafc, shapeName: "Square", sizeName: "Large", scale: 1.25, category: "Animal" },
  { id: "yellow-duck", label: "Yellow Duck", kind: "duck", colorName: "Yellow", colorHex: 0xfbbf24, shapeName: "Round", sizeName: "Small", scale: 0.8, category: "Animal" },
  { id: "blue-fish", label: "Blue Fish", kind: "fish", colorName: "Blue", colorHex: 0x0284c7, shapeName: "Triangle", sizeName: "Small", scale: 0.8, category: "Animal" },
  { id: "plastic-bottle", label: "Plastic Bottle", kind: "bottle", colorName: "Blue", colorHex: 0x38bdf8, shapeName: "Cylinder", sizeName: "Medium", scale: 1.0, category: "Recycling" },
  { id: "paper-box", label: "Paper Stack", kind: "paper", colorName: "Yellow", colorHex: 0xfef3c7, shapeName: "Square", sizeName: "Medium", scale: 1.0, category: "Recycling" },
  { id: "metal-can", label: "Metal Can", kind: "can", colorName: "Red", colorHex: 0x94a3b8, shapeName: "Cylinder", sizeName: "Small", scale: 0.85, category: "Recycling" },
  { id: "banana-peel", label: "Organic Peel", kind: "peel", colorName: "Green", colorHex: 0x84cc16, shapeName: "Triangle", sizeName: "Small", scale: 0.85, category: "Recycling" },
  { id: "ruby-gem", label: "Ruby Gem", kind: "gem", colorName: "Red", colorHex: 0xf43f5e, shapeName: "Triangle", sizeName: "Small", scale: 0.9, category: "Treasure" },
  { id: "gold-coin", label: "Gold Coin", kind: "coin", colorName: "Yellow", colorHex: 0xf59e0b, shapeName: "Round", sizeName: "Small", scale: 0.85, category: "Treasure" },
  { id: "royal-crown", label: "Royal Crown", kind: "crown", colorName: "Yellow", colorHex: 0xeab308, shapeName: "Cylinder", sizeName: "Large", scale: 1.15, category: "Treasure" },
];

function getItemById(id: string): SortItemDef {
  return MASTER_ITEMS.find((i) => i.id === id) || MASTER_ITEMS[0];
}

/** Build realistic procedural 3D meshes for each sorting object */
function buildSortObject3D(item: SortItemDef): THREE.Group {
  const g = new THREE.Group();
  const s = item.scale;

  switch (item.kind) {
    case "apple":
    case "tomato": {
      const body = new THREE.Mesh(
        new THREE.SphereGeometry(0.42, 24, 24),
        new THREE.MeshStandardMaterial({ color: item.colorHex, roughness: 0.28, metalness: 0.05 })
      );
      body.scale.set(1.05, 0.92, 1.05);
      body.castShadow = true;
      g.add(body);
      const stem = new THREE.Mesh(
        new THREE.CylinderGeometry(0.035, 0.045, 0.22, 8),
        new THREE.MeshStandardMaterial({ color: 0x713f12, roughness: 0.8 })
      );
      stem.position.y = 0.42;
      g.add(stem);
      const leaf = new THREE.Mesh(
        new THREE.SphereGeometry(0.14, 12, 12),
        new THREE.MeshStandardMaterial({ color: 0x22c55e, roughness: 0.5 })
      );
      leaf.scale.set(1.4, 0.25, 0.7);
      leaf.position.set(0.14, 0.44, 0);
      leaf.rotation.z = 0.35;
      g.add(leaf);
      break;
    }
    case "banana": {
      const curve = new THREE.TorusGeometry(0.38, 0.11, 14, 24, Math.PI * 0.85);
      const mesh = new THREE.Mesh(
        curve,
        new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.4 })
      );
      mesh.rotation.z = -Math.PI * 0.15;
      mesh.castShadow = true;
      g.add(mesh);
      break;
    }
    case "orange": {
      const body = new THREE.Mesh(
        new THREE.SphereGeometry(0.4, 24, 24),
        new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.55 })
      );
      body.castShadow = true;
      g.add(body);
      const leaf = new THREE.Mesh(
        new THREE.SphereGeometry(0.12, 10, 10),
        new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.5 })
      );
      leaf.scale.set(1.3, 0.2, 0.6);
      leaf.position.set(0.1, 0.42, 0);
      g.add(leaf);
      break;
    }
    case "carrot": {
      const cone = new THREE.Mesh(
        new THREE.ConeGeometry(0.22, 0.85, 16),
        new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.5 })
      );
      cone.rotation.x = Math.PI;
      cone.castShadow = true;
      g.add(cone);
      for (let i = -1; i <= 1; i++) {
        const frond = new THREE.Mesh(
          new THREE.ConeGeometry(0.08, 0.3, 8),
          new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.6 })
        );
        frond.position.set(i * 0.08, 0.52, 0);
        frond.rotation.z = -i * 0.25;
        g.add(frond);
      }
      break;
    }
    case "broccoli": {
      const stem = new THREE.Mesh(
        new THREE.CylinderGeometry(0.14, 0.18, 0.45, 12),
        new THREE.MeshStandardMaterial({ color: 0x86efac, roughness: 0.65 })
      );
      stem.position.y = -0.15;
      stem.castShadow = true;
      g.add(stem);
      const offsets = [
        [0, 0.22, 0],
        [-0.2, 0.14, 0.1],
        [0.2, 0.14, 0.1],
        [0, 0.16, -0.18],
      ];
      offsets.forEach(([x, y, z]) => {
        const floret = new THREE.Mesh(
          new THREE.SphereGeometry(0.22, 14, 14),
          new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.7 })
        );
        floret.position.set(x, y, z);
        floret.castShadow = true;
        g.add(floret);
      });
      break;
    }
    case "car": {
      const base = new THREE.Mesh(
        new THREE.BoxGeometry(0.9, 0.28, 0.48),
        new THREE.MeshStandardMaterial({ color: item.colorHex, roughness: 0.25, metalness: 0.25 })
      );
      base.position.y = 0.05;
      base.castShadow = true;
      g.add(base);
      const cabin = new THREE.Mesh(
        new THREE.BoxGeometry(0.48, 0.24, 0.42),
        new THREE.MeshStandardMaterial({ color: 0xe0f2fe, roughness: 0.15, metalness: 0.1 })
      );
      cabin.position.set(-0.05, 0.28, 0);
      cabin.castShadow = true;
      g.add(cabin);
      const wheelPositions = [
        [-0.28, -0.1, 0.25],
        [0.28, -0.1, 0.25],
        [-0.28, -0.1, -0.25],
        [0.28, -0.1, -0.25],
      ];
      wheelPositions.forEach(([wx, wy, wz]) => {
        const wheel = new THREE.Mesh(
          new THREE.CylinderGeometry(0.13, 0.13, 0.08, 16),
          new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.8 })
        );
        wheel.rotation.x = Math.PI / 2;
        wheel.position.set(wx, wy, wz);
        g.add(wheel);
      });
      break;
    }
    case "ball": {
      const sphere = new THREE.Mesh(
        new THREE.SphereGeometry(0.42, 24, 24),
        new THREE.MeshStandardMaterial({ color: item.colorHex, roughness: 0.22, metalness: 0.1 })
      );
      sphere.castShadow = true;
      g.add(sphere);
      const stripe = new THREE.Mesh(
        new THREE.TorusGeometry(0.41, 0.04, 10, 24),
        new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.3 })
      );
      g.add(stripe);
      break;
    }
    case "block_cube": {
      const box = new THREE.Mesh(
        new THREE.BoxGeometry(0.68, 0.68, 0.68),
        new THREE.MeshStandardMaterial({ color: item.colorHex, roughness: 0.35 })
      );
      box.castShadow = true;
      g.add(box);
      break;
    }
    case "block_cone": {
      const cone = new THREE.Mesh(
        new THREE.ConeGeometry(0.42, 0.78, 20),
        new THREE.MeshStandardMaterial({ color: item.colorHex, roughness: 0.35 })
      );
      cone.castShadow = true;
      g.add(cone);
      break;
    }
    case "block_cyl": {
      const cyl = new THREE.Mesh(
        new THREE.CylinderGeometry(0.32, 0.32, 0.74, 20),
        new THREE.MeshStandardMaterial({ color: item.colorHex, roughness: 0.35 })
      );
      cyl.castShadow = true;
      g.add(cyl);
      break;
    }
    case "teddy": {
      const mat = new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.8 });
      const torso = new THREE.Mesh(new THREE.SphereGeometry(0.32, 16, 16), mat);
      torso.position.y = -0.12;
      torso.castShadow = true;
      g.add(torso);
      const head = new THREE.Mesh(new THREE.SphereGeometry(0.26, 16, 16), mat);
      head.position.y = 0.28;
      head.castShadow = true;
      g.add(head);
      [-0.18, 0.18].forEach((ex) => {
        const ear = new THREE.Mesh(new THREE.SphereGeometry(0.09, 12, 12), mat);
        ear.position.set(ex, 0.48, 0);
        g.add(ear);
      });
      break;
    }
    case "cow": {
      const body = new THREE.Mesh(
        new THREE.BoxGeometry(0.75, 0.42, 0.4),
        new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.6 })
      );
      body.castShadow = true;
      g.add(body);
      const spot = new THREE.Mesh(
        new THREE.BoxGeometry(0.3, 0.22, 0.42),
        new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.7 })
      );
      spot.position.set(0.05, 0.05, 0);
      g.add(spot);
      const head = new THREE.Mesh(
        new THREE.BoxGeometry(0.28, 0.28, 0.3),
        new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.6 })
      );
      head.position.set(0.45, 0.16, 0);
      g.add(head);
      break;
    }
    case "duck": {
      const mat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.35 });
      const body = new THREE.Mesh(new THREE.SphereGeometry(0.34, 16, 16), mat);
      body.scale.set(1.25, 0.85, 0.9);
      body.castShadow = true;
      g.add(body);
      const head = new THREE.Mesh(new THREE.SphereGeometry(0.22, 16, 16), mat);
      head.position.set(0.26, 0.28, 0);
      g.add(head);
      const beak = new THREE.Mesh(
        new THREE.ConeGeometry(0.09, 0.2, 10),
        new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.4 })
      );
      beak.rotation.z = -Math.PI / 2;
      beak.position.set(0.48, 0.26, 0);
      g.add(beak);
      break;
    }
    case "fish": {
      const mat = new THREE.MeshStandardMaterial({ color: 0x0ea5e9, roughness: 0.25, metalness: 0.15 });
      const body = new THREE.Mesh(new THREE.SphereGeometry(0.34, 16, 16), mat);
      body.scale.set(1.35, 0.8, 0.5);
      body.castShadow = true;
      g.add(body);
      const tail = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.32, 8), mat);
      tail.rotation.z = Math.PI / 2;
      tail.position.set(-0.48, 0, 0);
      g.add(tail);
      break;
    }
    case "bottle": {
      const body = new THREE.Mesh(
        new THREE.CylinderGeometry(0.2, 0.22, 0.62, 18),
        new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.15, transparent: true, opacity: 0.85 })
      );
      body.castShadow = true;
      g.add(body);
      const cap = new THREE.Mesh(
        new THREE.CylinderGeometry(0.1, 0.1, 0.14, 14),
        new THREE.MeshStandardMaterial({ color: 0x1d4ed8, roughness: 0.4 })
      );
      cap.position.y = 0.38;
      g.add(cap);
      break;
    }
    case "paper": {
      const stack = new THREE.Mesh(
        new THREE.BoxGeometry(0.65, 0.26, 0.52),
        new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.85 })
      );
      stack.castShadow = true;
      g.add(stack);
      break;
    }
    case "can": {
      const cyl = new THREE.Mesh(
        new THREE.CylinderGeometry(0.22, 0.22, 0.58, 20),
        new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.2, metalness: 0.8 })
      );
      cyl.castShadow = true;
      g.add(cyl);
      break;
    }
    case "peel": {
      const torus = new THREE.Mesh(
        new THREE.TorusGeometry(0.28, 0.08, 10, 18, Math.PI),
        new THREE.MeshStandardMaterial({ color: 0x84cc16, roughness: 0.6 })
      );
      torus.castShadow = true;
      g.add(torus);
      break;
    }
    case "gem": {
      const oct = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.38),
        new THREE.MeshStandardMaterial({ color: 0xf43f5e, roughness: 0.1, metalness: 0.3 })
      );
      oct.castShadow = true;
      g.add(oct);
      break;
    }
    case "coin": {
      const disc = new THREE.Mesh(
        new THREE.CylinderGeometry(0.34, 0.34, 0.09, 24),
        new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.2, metalness: 0.85 })
      );
      disc.rotation.x = Math.PI / 2;
      disc.castShadow = true;
      g.add(disc);
      break;
    }
    case "crown": {
      const ring = new THREE.Mesh(
        new THREE.CylinderGeometry(0.34, 0.28, 0.32, 16, 1, true),
        new THREE.MeshStandardMaterial({ color: 0xeab308, roughness: 0.2, metalness: 0.8, side: THREE.DoubleSide })
      );
      ring.castShadow = true;
      g.add(ring);
      break;
    }
  }

  g.scale.setScalar(s);
  return g;
}

/** 3D Canvas for Sorting Adventure World */
interface Sorting3DProps {
  items: SortItemDef[];
  groups: { label: string; colorHex: number; itemIds: string[] }[];
  highlightId?: string | null;
  conveyorMode?: boolean;
  towerMode?: boolean;
  onItemClick?: (id: string) => void;
}

const SortingWorld3DCanvas: React.FC<Sorting3DProps> = ({
  items,
  groups,
  highlightId,
  conveyorMode,
  towerMode,
  onItemClick,
}) => {
  const mountRef = useRef<HTMLDivElement>(null);
  const onItemClickRef = useRef(onItemClick);
  onItemClickRef.current = onItemClick;

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth || 640;
    const height = container.clientHeight || 320;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0xe6f7f5);

    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);
    camera.position.set(0, 4.4, 8.8);
    camera.lookAt(0, 0.3, 0);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    container.innerHTML = "";
    container.appendChild(renderer.domElement);

    // Lighting
    scene.add(new THREE.AmbientLight(0xffffff, 0.82));
    const dirLight = new THREE.DirectionalLight(0xfffbeb, 1.15);
    dirLight.position.set(5, 10, 6);
    dirLight.castShadow = true;
    scene.add(dirLight);

    // Floor / Workbench
    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(24, 16),
      new THREE.MeshStandardMaterial({ color: 0xd1fae5, roughness: 0.9 })
    );
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = -1.2;
    floor.receiveShadow = true;
    scene.add(floor);

    // Conveyor belt if active
    if (conveyorMode) {
      const belt = new THREE.Mesh(
        new THREE.BoxGeometry(11, 0.24, 1.6),
        new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.7 })
      );
      belt.position.set(0, -0.35, 0.8);
      belt.receiveShadow = true;
      scene.add(belt);
    }

    // Group baskets / zones
    const groupCount = Math.max(1, groups.length);
    const groupSpacing = Math.min(3.0, 9.2 / groupCount);
    const startX = -((groupCount - 1) * groupSpacing) / 2;

    groups.forEach((grp, idx) => {
      const gx = startX + idx * groupSpacing;
      const tray = new THREE.Mesh(
        new THREE.BoxGeometry(2.15, 0.28, 1.8),
        new THREE.MeshStandardMaterial({ color: grp.colorHex, roughness: 0.45 })
      );
      tray.position.set(gx, -1.0, -1.35);
      tray.receiveShadow = true;
      tray.castShadow = true;
      scene.add(tray);

      // Render items already sorted into this group
      grp.itemIds.forEach((id, j) => {
        const def = getItemById(id);
        const obj = buildSortObject3D(def);
        const col = j % 2;
        const row = Math.floor(j / 2);
        obj.position.set(gx + (col - 0.5) * 0.78, -0.45 + row * 0.65, -1.35 + (row % 2) * 0.25);
        obj.scale.multiplyScalar(0.72);
        scene.add(obj);
      });
    });

    // Active / unsorted items in foreground
    const clickableMeshes: { mesh: THREE.Object3D; id: string }[] = [];
    const sortedSet = new Set(groups.flatMap((g) => g.itemIds));
    const activeItems = items.filter((it) => !sortedSet.has(it.id));

    activeItems.forEach((it, idx) => {
      const obj = buildSortObject3D(it);
      if (towerMode) {
        obj.position.set(0, -0.65 + idx * 0.88, 0.8);
      } else {
        const spacing = Math.min(1.85, 9.0 / Math.max(1, activeItems.length));
        const x = -((activeItems.length - 1) * spacing) / 2 + idx * spacing;
        obj.position.set(x, 0.15, 1.1);
      }
      if (highlightId === it.id) {
        const ring = new THREE.Mesh(
          new THREE.TorusGeometry(0.62, 0.06, 10, 28),
          new THREE.MeshStandardMaterial({ color: 0xfacc15, emissive: 0xf59e0b, emissiveIntensity: 0.4 })
        );
        ring.rotation.x = Math.PI / 2;
        ring.position.y = -0.48;
        obj.add(ring);
      }
      obj.userData.itemId = it.id;
      scene.add(obj);
      clickableMeshes.push({ mesh: obj, id: it.id });
    });

    // Raycaster for tapping 3D objects
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    const handlePointerDown = (ev: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((ev.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((ev.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(clickableMeshes.map((c) => c.mesh), true);
      if (hits.length > 0) {
        let cur: THREE.Object3D | null = hits[0].object;
        while (cur && !cur.userData.itemId) cur = cur.parent;
        if (cur?.userData.itemId && onItemClickRef.current) {
          onItemClickRef.current(cur.userData.itemId);
        }
      }
    };
    renderer.domElement.addEventListener("pointerdown", handlePointerDown);

    let animId = 0;
    const clock = new THREE.Clock();
    const animate = () => {
      animId = requestAnimationFrame(animate);
      const t = clock.getElapsedTime();
      clickableMeshes.forEach(({ mesh, id }, i) => {
        mesh.rotation.y = t * 0.7 + i * 0.5;
        if (!towerMode) {
          mesh.position.y = 0.15 + Math.sin(t * 2.2 + i) * 0.08;
        }
        if (highlightId === id) {
          mesh.position.y += 0.12;
        }
      });
      renderer.render(scene, camera);
    };
    animate();

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth || 640;
      const h = container.clientHeight || 320;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener("resize", handleResize);

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener("resize", handleResize);
      renderer.domElement.removeEventListener("pointerdown", handlePointerDown);
      renderer.dispose();
    };
  }, [items, groups, highlightId, conveyorMode, towerMode]);

  return (
    <div
      ref={mountRef}
      className="w-full h-[270px] sm:h-[320px] rounded-2xl overflow-hidden border-2 border-teal-200 shadow-inner bg-teal-50/60"
    />
  );
};

// ─── DISCOVER LESSONS (6 Guided Explorations) ─────────────────────────────────
const DISCOVER_TOPICS = [
  {
    id: "what-is-sorting",
    title: "1. What Is Sorting?",
    narration: "Sorting means putting things that share something in common into the same group! Tap Sort to see fruits and toys move into their own baskets.",
    itemIds: ["red-apple", "yellow-banana", "blue-car", "green-cube"],
    rule: "category" as const,
  },
  {
    id: "colour-groups",
    title: "2. Discover Colour Groups",
    narration: "We can sort objects by their colour! Red goes with red, blue goes with blue, yellow with yellow, and green with green.",
    itemIds: ["red-apple", "blue-ball", "yellow-banana", "green-cube"],
    rule: "color" as const,
  },
  {
    id: "shape-groups",
    title: "3. Discover Shape Groups",
    narration: "Different objects can share the same shape! Round balls and apples belong together, and square blocks and cars belong together.",
    itemIds: ["red-apple", "blue-ball", "green-cube", "yellow-cone"],
    rule: "shape" as const,
  },
  {
    id: "size-groups",
    title: "4. Discover Size Groups",
    narration: "We can sort by size too! Small objects go in the small basket, medium in the middle, and large objects in the big basket.",
    itemIds: ["red-tomato", "red-apple", "blue-ball"],
    rule: "size" as const,
  },
  {
    id: "category-groups",
    title: "5. Discover Object Categories",
    narration: "Fruits, vegetables, toys, and animals each have their own family. Watch them group by what they are!",
    itemIds: ["red-apple", "green-broccoli", "blue-car", "yellow-duck"],
    rule: "category" as const,
  },
  {
    id: "different-ways",
    title: "6. Different Ways to Sort",
    narration: "The very same collection can be sorted in different ways! Try sorting these objects by colour, then by shape, then by size.",
    itemIds: ["red-apple", "blue-ball", "green-cube", "yellow-cone", "blue-cyl", "red-tomato"],
    rule: "multi" as const,
  },
];

// ─── PLAY & LEARN (5 Guided Activities) ───────────────────────────────────────
const GUIDED_ACTIVITIES = [
  {
    id: "pl-colour",
    title: "1. Colour Sorting",
    instruction: "Tap the highlighted object, then choose its matching colour basket!",
    hint: "Look closely at the colour of the glowing object.",
    itemIds: ["red-apple", "blue-ball", "yellow-banana", "green-cube"],
    bins: [
      { key: "Red", label: "Red Basket", colorHex: 0xef4444 },
      { key: "Blue", label: "Blue Basket", colorHex: 0x3b82f6 },
      { key: "Yellow", label: "Yellow Basket", colorHex: 0xfacc15 },
      { key: "Green", label: "Green Basket", colorHex: 0x22c55e },
    ],
    getTargetBin: (it: SortItemDef) => it.colorName,
  },
  {
    id: "pl-shape",
    title: "2. Shape Sorting",
    instruction: "Sort each object into the Round, Square, or Triangle shape group!",
    hint: "Apples and balls are Round. Cubes are Square. Cones and carrots are Triangle!",
    itemIds: ["red-apple", "blue-ball", "green-cube", "yellow-cone"],
    bins: [
      { key: "Round", label: "Round Group", colorHex: 0xec4899 },
      { key: "Square", label: "Square Group", colorHex: 0x6366f1 },
      { key: "Triangle", label: "Triangle Group", colorHex: 0xf59e0b },
    ],
    getTargetBin: (it: SortItemDef) => it.shapeName,
  },
  {
    id: "pl-size",
    title: "3. Big, Medium & Small",
    instruction: "Look at the size of each object and place it in the Small, Medium, or Large station!",
    hint: "Compare how big each object looks on the table.",
    itemIds: ["red-tomato", "red-apple", "blue-ball", "yellow-duck"],
    bins: [
      { key: "Small", label: "Small", colorHex: 0x14b8a6 },
      { key: "Medium", label: "Medium", colorHex: 0x0ea5e9 },
      { key: "Large", label: "Large", colorHex: 0x8b5cf6 },
    ],
    getTargetBin: (it: SortItemDef) => it.sizeName,
  },
  {
    id: "pl-category",
    title: "4. Group by Category",
    instruction: "Place each item into Fruits, Vegetables, Toys, or Animals!",
    hint: "Think about what each object is used for or where it lives.",
    itemIds: ["red-apple", "green-broccoli", "brown-teddy", "yellow-duck"],
    bins: [
      { key: "Fruit", label: "Fruits", colorHex: 0xf43f5e },
      { key: "Vegetable", label: "Vegetables", colorHex: 0x16a34a },
      { key: "Toy", label: "Toys", colorHex: 0xf59e0b },
      { key: "Animal", label: "Animals", colorHex: 0x0ea5e9 },
    ],
    getTargetBin: (it: SortItemDef) => it.category,
  },
  {
    id: "pl-odd",
    title: "5. Which One Does Not Belong?",
    instruction: "Three objects belong to the Fruit family. Tap the ONE object that does NOT belong!",
    hint: "Look for the object you cannot eat as a fruit.",
    itemIds: ["red-apple", "yellow-banana", "orange-fruit", "blue-car"],
    oddId: "blue-car",
    oddReason: "The Blue Toy Car is a vehicle, not a fruit!",
    bins: [{ key: "Odd", label: "Does Not Belong", colorHex: 0xef4444 }],
    getTargetBin: (it: SortItemDef) => (it.id === "blue-car" ? "Odd" : "Stay"),
  },
];

// ─── PLAYTIME (10 Distinct Games) ─────────────────────────────────────────────
interface PlaytimeGameDef {
  id: string;
  title: string;
  subtitle: string;
  mechanic: "shelf" | "conveyor" | "factory" | "tower" | "farm" | "cleanup" | "recycle" | "detective" | "router" | "treasure";
  icon: React.ReactNode;
}

const PLAYTIME_GAMES: PlaytimeGameDef[] = [
  { id: "g1-supermarket", title: "1. Supermarket Sorting", subtitle: "Stock Fruits & Vegetables on the right shelves", mechanic: "shelf", icon: <ShoppingCart className="w-4 h-4" /> },
  { id: "g2-colour-belt", title: "2. Colour Bucket Challenge", subtitle: "Route conveyor items into matching colour buckets", mechanic: "conveyor", icon: <Palette className="w-4 h-4" /> },
  { id: "g3-shape-factory", title: "3. Shape Factory", subtitle: "Inspect each 3D shape and send it down the right chute", mechanic: "factory", icon: <Shapes className="w-4 h-4" /> },
  { id: "g4-size-tower", title: "4. Size Tower Builder", subtitle: "Stack blocks from Largest at bottom to Smallest at top", mechanic: "tower", icon: <Maximize2 className="w-4 h-4" /> },
  { id: "g5-animal-farm", title: "5. Animal Farm Manager", subtitle: "Guide animals to the Barn or the Pond", mechanic: "farm", icon: <Home className="w-4 h-4" /> },
  { id: "g6-toy-cleanup", title: "6. Toy Room Clean-Up", subtitle: "Pick up scattered toys into Vehicles, Blocks, or Plush", mechanic: "cleanup", icon: <Layers className="w-4 h-4" /> },
  { id: "g7-recycling", title: "7. Recycling Rescue", subtitle: "Sort Plastic, Paper, Metal & Organic waste", mechanic: "recycle", icon: <Recycle className="w-4 h-4" /> },
  { id: "g8-detective", title: "8. Odd One Out Detective", subtitle: "Spot the impostor that breaks the sorting rule", mechanic: "detective", icon: <Search className="w-4 h-4" /> },
  { id: "g9-machine", title: "9. Sorting Conveyor Puzzle", subtitle: "Pick the right sorting rule for the machine", mechanic: "router", icon: <Cog className="w-4 h-4" /> },
  { id: "g10-treasure", title: "10. Treasure Expedition", subtitle: "Group Gems, Coins & Crowns into island chests", mechanic: "treasure", icon: <Gem className="w-4 h-4" /> },
];

export const LkgCh10SortingPlayer: React.FC<Props> = ({
  chapter,
  onBack,
  onCompleteChapter,
  onNextChapter,
}) => {
  const [section, setSection] = useState<SectionId>("discover");

  // Discover state
  const [discoverIdx, setDiscoverIdx] = useState(0);
  const [discoverSorted, setDiscoverSorted] = useState(false);
  const [multiRule, setMultiRule] = useState<"color" | "shape" | "size">("color");
  const [visitedDiscover, setVisitedDiscover] = useState<Set<string>>(() => new Set([DISCOVER_TOPICS[0].id]));

  // Play & Learn state
  const [plIdx, setPlIdx] = useState(0);
  const [plSortedMap, setPlSortedMap] = useState<Record<string, string[]>>({});
  const [plCompleted, setPlCompleted] = useState<Set<string>>(() => new Set());
  const [plFeedback, setPlFeedback] = useState<string>("");
  const [plShowHint, setPlShowHint] = useState(false);

  // Playtime state (hydrated from persisted per-child progress)
  const [activeGameIdx, setActiveGameIdx] = useState(0);
  const [completedGames, setCompletedGames] = useState<Set<string>>(
    () => new Set(getCompletedGameIdsForChapter(chapter.id))
  );
  const [gameStep, setGameStep] = useState(0);
  const [gamePlaced, setGamePlaced] = useState<Record<string, string[]>>({});
  const [gameFeedback, setGameFeedback] = useState("");
  const [towerOrder, setTowerOrder] = useState<string[]>([]);

  // Performance metrics
  const [correctCount, setCorrectCount] = useState(0);
  const [incorrectCount, setIncorrectCount] = useState(0);
  const [hintsUsed, setHintsUsed] = useState(0);
  const savedRef = useRef(false);

  const activeDiscover = DISCOVER_TOPICS[discoverIdx];
  const activePl = GUIDED_ACTIVITIES[plIdx];
  const activeGame = PLAYTIME_GAMES[activeGameIdx];

  // Speak on Discover topic change
  useEffect(() => {
    if (section === "discover") {
      speakNursery(activeDiscover.narration);
      setVisitedDiscover((prev) => new Set(prev).add(activeDiscover.id));
    }
  }, [section, discoverIdx]);

  // Speak on Play & Learn change
  useEffect(() => {
    if (section === "play_learn") {
      speakNursery(activePl.instruction);
      setPlSortedMap({});
      setPlFeedback("");
      setPlShowHint(false);
    }
  }, [section, plIdx]);

  // Reset Playtime game state on game switch
  useEffect(() => {
    if (section === "playtime") {
      setGameStep(0);
      setGamePlaced({});
      setTowerOrder([]);
      setGameFeedback("");
      speakNursery(`${activeGame.title.replace(/^\d+\.\s*/, "")}. ${activeGame.subtitle}`);
    }
  }, [section, activeGameIdx]);

  // Compute Discover 3D groups
  const discoverItems = useMemo(
    () => activeDiscover.itemIds.map(getItemById),
    [activeDiscover]
  );

  const discoverGroups = useMemo(() => {
    const rule = activeDiscover.rule === "multi" ? multiRule : activeDiscover.rule;
    if (!discoverSorted) {
      return [{ label: "Mixed Collection", colorHex: 0x99f6e4, itemIds: [] }];
    }
    const map = new Map<string, { label: string; colorHex: number; itemIds: string[] }>();
    const palette: Record<string, number> = {
      Red: 0xef4444, Blue: 0x3b82f6, Yellow: 0xfacc15, Green: 0x22c55e,
      Round: 0xec4899, Square: 0x6366f1, Triangle: 0xf59e0b, Cylinder: 0x0ea5e9,
      Small: 0x14b8a6, Medium: 0x0ea5e9, Large: 0x8b5cf6,
      Fruit: 0xf43f5e, Vegetable: 0x16a34a, Toy: 0xf59e0b, Vehicle: 0x2563eb, Animal: 0x0ea5e9,
    };
    discoverItems.forEach((it) => {
      const key =
        rule === "color" ? it.colorName :
        rule === "shape" ? it.shapeName :
        rule === "size" ? it.sizeName : it.category;
      if (!map.has(key)) {
        map.set(key, { label: key, colorHex: palette[key] ?? 0x14b8a6, itemIds: [] });
      }
      map.get(key)!.itemIds.push(it.id);
    });
    return Array.from(map.values());
  }, [activeDiscover, discoverItems, discoverSorted, multiRule]);

  // Play & Learn active item
  const plItems = useMemo(() => activePl.itemIds.map(getItemById), [activePl]);
  const plSortedIds = useMemo(() => new Set(Object.values(plSortedMap).flat()), [plSortedMap]);
  const plRemaining = useMemo(() => plItems.filter((i) => !plSortedIds.has(i.id)), [plItems, plSortedIds]);
  const plCurrentItem = plRemaining[0] || null;

  const handlePlBinClick = (binKey: string) => {
    if (!plCurrentItem) return;
    playClick();
    const expected = activePl.getTargetBin(plCurrentItem);
    if (expected === binKey) {
      playSuccess();
      setCorrectCount((c) => c + 1);
      const nextMap = {
        ...plSortedMap,
        [binKey]: [...(plSortedMap[binKey] || []), plCurrentItem.id],
      };
      setPlSortedMap(nextMap);
      setPlFeedback(`Great job! ${plCurrentItem.label} belongs in ${binKey}!`);
      speakNursery(`Great job! ${plCurrentItem.label} belongs in ${binKey}.`);

      const totalPlaced = Object.values(nextMap).flat().length;
      if (totalPlaced >= plItems.length) {
        setPlCompleted((prev) => new Set(prev).add(activePl.id));
        playPop();
      }
    } else {
      playError();
      setIncorrectCount((c) => c + 1);
      setPlFeedback(`Not quite! ${plCurrentItem.label} belongs in ${expected}. Try again!`);
      speakNursery(`Let's check again. Look closely at the ${plCurrentItem.label}.`);
    }
  };

  const handlePlOddClick = (itemId: string) => {
    if (!("oddId" in activePl) || !activePl.oddId) return;
    playClick();
    if (itemId === activePl.oddId) {
      playSuccess();
      setCorrectCount((c) => c + 1);
      setPlSortedMap({ Odd: [itemId] });
      setPlCompleted((prev) => new Set(prev).add(activePl.id));
      setPlFeedback(`Spot on! ${activePl.oddReason}`);
      speakNursery(`Spot on! ${activePl.oddReason}`);
      playPop();
    } else {
      playError();
      setIncorrectCount((c) => c + 1);
      setPlFeedback("That one IS a fruit! Find the one object that is NOT a fruit.");
      speakNursery("That one is a fruit. Find the object that does not belong.");
    }
  };

  // Playtime Game Configs
  const gameConfig = useMemo(() => {
    switch (activeGame.mechanic) {
      case "shelf":
        return {
          items: ["red-apple", "green-broccoli", "yellow-banana", "orange-carrot"].map(getItemById),
          bins: [
            { key: "Fruit", label: "Fruit Shelf", colorHex: 0xf43f5e },
            { key: "Vegetable", label: "Veggie Shelf", colorHex: 0x16a34a },
          ],
          getBin: (it: SortItemDef) => it.category,
        };
      case "conveyor":
        return {
          items: ["red-apple", "blue-ball", "yellow-banana", "green-cube"].map(getItemById),
          bins: [
            { key: "Red", label: "Red Bucket", colorHex: 0xef4444 },
            { key: "Blue", label: "Blue Bucket", colorHex: 0x3b82f6 },
            { key: "Yellow", label: "Yellow Bucket", colorHex: 0xfacc15 },
            { key: "Green", label: "Green Bucket", colorHex: 0x22c55e },
          ],
          getBin: (it: SortItemDef) => it.colorName,
        };
      case "factory":
        return {
          items: ["blue-ball", "green-cube", "yellow-cone", "blue-cyl"].map(getItemById),
          bins: [
            { key: "Round", label: "Sphere Chute", colorHex: 0xec4899 },
            { key: "Square", label: "Cube Chute", colorHex: 0x6366f1 },
            { key: "Triangle", label: "Cone Chute", colorHex: 0xf59e0b },
            { key: "Cylinder", label: "Cylinder Chute", colorHex: 0x0ea5e9 },
          ],
          getBin: (it: SortItemDef) => it.shapeName,
        };
      case "tower":
        return {
          items: ["blue-ball", "red-apple", "red-tomato"].map(getItemById), // Large, Medium, Small
          bins: [{ key: "Tower", label: "Size Tower", colorHex: 0x8b5cf6 }],
          getBin: () => "Tower",
        };
      case "farm":
        return {
          items: ["farm-cow", "yellow-duck", "blue-fish"].map(getItemById),
          bins: [
            { key: "Barn", label: "Farm Barn", colorHex: 0xd97706 },
            { key: "Pond", label: "Water Pond", colorHex: 0x0284c7 },
          ],
          getBin: (it: SortItemDef) => (it.id === "farm-cow" ? "Barn" : "Pond"),
        };
      case "cleanup":
        return {
          items: ["blue-car", "green-cube", "brown-teddy", "red-car"].map(getItemById),
          bins: [
            { key: "Vehicle", label: "Vehicles Box", colorHex: 0x2563eb },
            { key: "Toy", label: "Toys & Blocks Box", colorHex: 0xf59e0b },
          ],
          getBin: (it: SortItemDef) => it.category,
        };
      case "recycle":
        return {
          items: ["plastic-bottle", "paper-box", "metal-can", "banana-peel"].map(getItemById),
          bins: [
            { key: "bottle", label: "Plastic Bin", colorHex: 0x3b82f6 },
            { key: "paper", label: "Paper Bin", colorHex: 0xeab308 },
            { key: "can", label: "Metal Bin", colorHex: 0x64748b },
            { key: "peel", label: "Compost Bin", colorHex: 0x16a34a },
          ],
          getBin: (it: SortItemDef) => it.kind,
        };
      case "detective":
        return {
          items: ["red-apple", "red-tomato", "red-car", "green-broccoli"].map(getItemById),
          bins: [{ key: "Impostor", label: "Impostor", colorHex: 0xef4444 }],
          getBin: (it: SortItemDef) => (it.id === "green-broccoli" ? "Impostor" : "Red"),
        };
      case "router":
        return {
          items: ["red-apple", "blue-ball", "green-cube"].map(getItemById),
          bins: [
            { key: "Red", label: "Red Chute", colorHex: 0xef4444 },
            { key: "Blue", label: "Blue Chute", colorHex: 0x3b82f6 },
            { key: "Green", label: "Green Chute", colorHex: 0x22c55e },
          ],
          getBin: (it: SortItemDef) => it.colorName,
        };
      case "treasure":
      default:
        return {
          items: ["ruby-gem", "gold-coin", "royal-crown"].map(getItemById),
          bins: [
            { key: "gem", label: "Gem Chest", colorHex: 0xf43f5e },
            { key: "coin", label: "Coin Chest", colorHex: 0xf59e0b },
            { key: "crown", label: "Crown Chest", colorHex: 0x8b5cf6 },
          ],
          getBin: (it: SortItemDef) => it.kind,
        };
    }
  }, [activeGame]);

  const placedIds = useMemo(() => new Set(Object.values(gamePlaced).flat()), [gamePlaced]);
  const remainingGameItems = useMemo(
    () => gameConfig.items.filter((i) => !placedIds.has(i.id)),
    [gameConfig, placedIds]
  );
  const currentGameItem = remainingGameItems[0] || null;

  const markGameComplete = useCallback(
    (gameId: string) => {
      setCompletedGames((prev) => new Set(prev).add(gameId));
      const total = Math.max(1, correctCount + incorrectCount + 1);
      const pct = Math.round(((correctCount + 1) / total) * 100);
      recordGameCompletion({
        classId: "lkg",
        chapterId: chapter.id,
        gameId,
        scorePct: pct,
        correctAnswers: correctCount + 1,
        incorrectAnswers: incorrectCount,
        totalGamesInChapter: PLAYTIME_GAMES.length,
      });
      playPop();
    },
    [chapter.id, correctCount, incorrectCount]
  );

  const handleGameBin = (binKey: string) => {
    if (!currentGameItem) return;
    playClick();
    const expected = gameConfig.getBin(currentGameItem);
    if (expected === binKey) {
      playSuccess();
      setCorrectCount((c) => c + 1);
      const next = { ...gamePlaced, [binKey]: [...(gamePlaced[binKey] || []), currentGameItem.id] };
      setGamePlaced(next);
      setGameFeedback(`Nice! ${currentGameItem.label} sorted!`);
      if (Object.values(next).flat().length >= gameConfig.items.length) {
        markGameComplete(activeGame.id);
        speakNursery("Wonderful! You completed this sorting game!");
      }
    } else {
      playError();
      setIncorrectCount((c) => c + 1);
      setGameFeedback(`Oops! Try another bin for ${currentGameItem.label}.`);
      speakNursery("Try another bin!");
    }
  };

  const handleTowerPick = (itemId: string) => {
    playClick();
    const expectedOrder = ["blue-ball", "red-apple", "red-tomato"]; // Large -> Medium -> Small
    const expectedId = expectedOrder[towerOrder.length];
    if (itemId === expectedId) {
      playSuccess();
      setCorrectCount((c) => c + 1);
      const next = [...towerOrder, itemId];
      setTowerOrder(next);
      setGameFeedback(`Stacked ${getItemById(itemId).label}!`);
      if (next.length === expectedOrder.length) {
        markGameComplete(activeGame.id);
        speakNursery("Awesome! You built the size tower from biggest to smallest!");
      }
    } else {
      playError();
      setIncorrectCount((c) => c + 1);
      setGameFeedback("Pick the BIGGEST remaining object first!");
      speakNursery("Pick the biggest remaining object first.");
    }
  };

  const handleDetectivePick = (itemId: string) => {
    playClick();
    if (itemId === "green-broccoli") {
      playSuccess();
      setCorrectCount((c) => c + 1);
      setGamePlaced({ Impostor: [itemId] });
      setGameFeedback("Case solved! Green Broccoli is green while the others are red!");
      speakNursery("Case solved! Green broccoli is green while all the other objects are red.");
      markGameComplete(activeGame.id);
    } else {
      playError();
      setIncorrectCount((c) => c + 1);
      setGameFeedback("That object is Red! Find the one that is a different colour.");
    }
  };

  const handleRouterRule = (rule: "Colour" | "Size" | "Animal") => {
    playClick();
    if (rule === "Colour") {
      playSuccess();
      setCorrectCount((c) => c + 1);
      setGamePlaced({
        Red: ["red-apple"],
        Blue: ["blue-ball"],
        Green: ["green-cube"],
      });
      setGameFeedback("Machine configured to Sort by Colour! All items routed!");
      speakNursery("Machine configured to sort by colour! All items routed perfectly!");
      markGameComplete(activeGame.id);
    } else {
      playError();
      setIncorrectCount((c) => c + 1);
      setGameFeedback("Look at the chute labels: Red, Blue, Green. Which rule matches?");
    }
  };

  // Persist chapter progress when visiting My Stars if any work was done
  useEffect(() => {
    if (section === "my_stars" && !savedRef.current && (correctCount > 0 || plCompleted.size > 0 || completedGames.size > 0)) {
      savedRef.current = true;
      const totalAttempts = Math.max(1, correctCount + incorrectCount);
      onCompleteChapter(Math.round((correctCount / totalAttempts) * 100));
    }
  }, [section, correctCount, incorrectCount, plCompleted.size, completedGames.size, onCompleteChapter]);

  return (
    <div className="max-w-5xl mx-auto px-3 sm:px-6 py-4 pb-16">
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <button
          onClick={() => {
            playClick();
            onBack();
          }}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white border border-teal-200 text-teal-800 font-semibold shadow-sm hover:bg-teal-50 transition"
        >
          <ArrowLeft className="w-4 h-4" /> Back to LKG
        </button>

        <div className="text-center">
          <p className="text-xs font-bold uppercase tracking-wider text-teal-600">
            LKG Mathematics • Chapter 10
          </p>
          <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900">
            Sorting and Grouping
          </h1>
        </div>

        <div className="flex items-center gap-2">
          <span className="px-3 py-1 rounded-full bg-teal-100 text-teal-800 text-xs font-bold">
            {completedGames.size}/10 Games
          </span>
        </div>
      </div>

      {/* 4-Section Navigation */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mb-5">
        {(
          [
            { id: "discover", label: "Discover", icon: <Compass className="w-4 h-4" /> },
            { id: "play_learn", label: "Play & Learn", icon: <Sparkles className="w-4 h-4" /> },
            { id: "playtime", label: "Playtime", icon: <Gamepad2 className="w-4 h-4" /> },
            { id: "my_stars", label: "My Stars", icon: <Trophy className="w-4 h-4" /> },
          ] as const
        ).map((tab) => {
          const active = section === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => {
                playClick();
                setSection(tab.id);
              }}
              className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-2xl font-bold text-sm transition border-2 ${
                active
                  ? "bg-teal-600 text-white border-teal-600 shadow-md"
                  : "bg-white text-slate-700 border-slate-200 hover:border-teal-300"
              }`}
            >
              {tab.icon}
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* ─── SECTION A: DISCOVER ─────────────────────────────────────────── */}
      {section === "discover" && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-3xl border border-teal-100 shadow-sm p-4 sm:p-6 space-y-4"
        >
          <div className="flex flex-wrap gap-2">
            {DISCOVER_TOPICS.map((t, i) => (
              <button
                key={t.id}
                onClick={() => {
                  playClick();
                  setDiscoverIdx(i);
                  setDiscoverSorted(false);
                }}
                className={`px-3 py-1.5 rounded-full text-xs sm:text-sm font-bold transition ${
                  i === discoverIdx
                    ? "bg-teal-600 text-white shadow"
                    : "bg-teal-50 text-teal-800 hover:bg-teal-100"
                }`}
              >
                {t.title}
              </button>
            ))}
          </div>

          <div className="flex items-start justify-between gap-3 bg-teal-50/70 rounded-2xl p-3.5 border border-teal-100">
            <p className="text-sm sm:text-base font-medium text-slate-800">
              {activeDiscover.narration}
            </p>
            <button
              onClick={() => speakNursery(activeDiscover.narration)}
              className="shrink-0 p-2 rounded-full bg-white text-teal-700 border border-teal-200 hover:bg-teal-100"
              title="Replay voice"
            >
              <Volume2 className="w-4 h-4" />
            </button>
          </div>

          <SortingWorld3DCanvas
            items={discoverItems}
            groups={discoverGroups}
            onItemClick={(id) => {
              const it = getItemById(id);
              playClick();
              speakNursery(`This is a ${it.label}. Colour: ${it.colorName}. Size: ${it.sizeName}.`);
            }}
          />

          <div className="flex flex-wrap items-center justify-center gap-3">
            {activeDiscover.rule === "multi" ? (
              <>
                {(["color", "shape", "size"] as const).map((r) => (
                  <button
                    key={r}
                    onClick={() => {
                      playClick();
                      setMultiRule(r);
                      setDiscoverSorted(true);
                      speakNursery(`Sorting the same collection by ${r}!`);
                    }}
                    className={`px-5 py-2.5 rounded-2xl font-bold text-sm transition ${
                      discoverSorted && multiRule === r
                        ? "bg-teal-600 text-white shadow"
                        : "bg-amber-100 text-amber-900 hover:bg-amber-200"
                    }`}
                  >
                    Sort by {r.charAt(0).toUpperCase() + r.slice(1)}
                  </button>
                ))}
                <button
                  onClick={() => {
                    playClick();
                    setDiscoverSorted(false);
                  }}
                  className="px-4 py-2.5 rounded-2xl bg-slate-100 text-slate-700 font-bold text-sm hover:bg-slate-200 inline-flex items-center gap-1.5"
                >
                  <RotateCcw className="w-4 h-4" /> Mix Again
                </button>
              </>
            ) : (
              <button
                onClick={() => {
                  playClick();
                  setDiscoverSorted((s) => !s);
                  if (!discoverSorted) {
                    playSuccess();
                    speakNursery("Look how neatly the objects moved into their matching groups!");
                  }
                }}
                className="px-6 py-3 rounded-2xl bg-teal-600 text-white font-extrabold text-sm sm:text-base shadow hover:bg-teal-700 transition"
              >
                {discoverSorted ? "Mix Objects Again" : "Watch Them Sort!"}
              </button>
            )}
          </div>
        </motion.div>
      )}

      {/* ─── SECTION B: PLAY & LEARN ─────────────────────────────────────── */}
      {section === "play_learn" && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-3xl border border-teal-100 shadow-sm p-4 sm:p-6 space-y-4"
        >
          <div className="flex flex-wrap gap-2">
            {GUIDED_ACTIVITIES.map((act, i) => (
              <button
                key={act.id}
                onClick={() => {
                  playClick();
                  setPlIdx(i);
                }}
                className={`px-3 py-1.5 rounded-full text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 transition ${
                  i === plIdx
                    ? "bg-teal-600 text-white shadow"
                    : "bg-slate-100 text-slate-700 hover:bg-teal-50"
                }`}
              >
                {plCompleted.has(act.id) && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-300" />}
                {act.title}
              </button>
            ))}
          </div>

          <div className="flex items-center justify-between gap-3 bg-indigo-50/70 rounded-2xl p-3.5 border border-indigo-100">
            <div>
              <p className="font-bold text-slate-900 text-sm sm:text-base">{activePl.instruction}</p>
              {plShowHint && (
                <p className="text-xs sm:text-sm text-indigo-700 mt-1 font-medium">
                  Hint: {activePl.hint}
                </p>
              )}
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                onClick={() => {
                  playClick();
                  setPlShowHint(true);
                  setHintsUsed((h) => h + 1);
                  speakNursery(activePl.hint);
                }}
                className="p-2 rounded-full bg-amber-100 text-amber-800 hover:bg-amber-200"
                title="Show Hint"
              >
                <Lightbulb className="w-4 h-4" />
              </button>
              <button
                onClick={() => speakNursery(activePl.instruction)}
                className="p-2 rounded-full bg-white text-indigo-700 border border-indigo-200 hover:bg-indigo-100"
                title="Replay voice"
              >
                <Volume2 className="w-4 h-4" />
              </button>
            </div>
          </div>

          <SortingWorld3DCanvas
            items={plItems}
            groups={activePl.bins.map((b) => ({
              label: b.label,
              colorHex: b.colorHex,
              itemIds: plSortedMap[b.key] || [],
            }))}
            highlightId={"oddId" in activePl ? null : plCurrentItem?.id || null}
            onItemClick={"oddId" in activePl ? handlePlOddClick : undefined}
          />

          {plFeedback && (
            <div className="text-center font-bold text-sm sm:text-base text-teal-800 bg-teal-50 py-2 px-4 rounded-xl">
              {plFeedback}
            </div>
          )}

          {"oddId" in activePl ? (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {plItems.map((it) => (
                <button
                  key={it.id}
                  onClick={() => handlePlOddClick(it.id)}
                  className="py-3 px-4 rounded-2xl bg-slate-100 hover:bg-rose-100 text-slate-900 font-bold text-sm transition border-2 border-transparent hover:border-rose-300"
                >
                  {it.label}
                </button>
              ))}
            </div>
          ) : plCurrentItem ? (
            <div className="space-y-2">
              <p className="text-center text-sm font-bold text-slate-600">
                Where does <span className="text-teal-700">{plCurrentItem.label}</span> go?
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {activePl.bins.map((b) => (
                  <button
                    key={b.key}
                    onClick={() => handlePlBinClick(b.key)}
                    className="py-3 px-4 rounded-2xl text-white font-extrabold text-sm shadow hover:opacity-90 transition"
                    style={{ backgroundColor: `#${b.colorHex.toString(16).padStart(6, "0")}` }}
                  >
                    {b.label}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="text-center">
              <button
                onClick={() => {
                  playClick();
                  if (plIdx < GUIDED_ACTIVITIES.length - 1) setPlIdx(plIdx + 1);
                  else setSection("playtime");
                }}
                className="px-6 py-3 rounded-2xl bg-emerald-600 text-white font-extrabold text-sm shadow hover:bg-emerald-700"
              >
                {plIdx < GUIDED_ACTIVITIES.length - 1 ? "Next Guided Activity →" : "Go to Playtime Games →"}
              </button>
            </div>
          )}
        </motion.div>
      )}

      {/* ─── SECTION C: PLAYTIME (10 DISTINCT GAMES) ─────────────────────── */}
      {section === "playtime" && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-3xl border border-teal-100 shadow-sm p-4 sm:p-6 space-y-4"
        >
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
            {PLAYTIME_GAMES.map((g, i) => (
              <button
                key={g.id}
                onClick={() => {
                  playClick();
                  setActiveGameIdx(i);
                }}
                className={`p-2 rounded-xl text-left text-xs font-bold border transition flex items-center gap-1.5 ${
                  i === activeGameIdx
                    ? "bg-teal-600 text-white border-teal-600 shadow"
                    : completedGames.has(g.id)
                    ? "bg-emerald-50 text-emerald-800 border-emerald-200"
                    : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-teal-50"
                }`}
              >
                {g.icon}
                <span className="truncate">{g.title}</span>
              </button>
            ))}
          </div>

          <div className="flex items-center justify-between gap-2 bg-amber-50 rounded-2xl p-3 border border-amber-200">
            <div>
              <h2 className="font-extrabold text-slate-900 text-sm sm:text-base">{activeGame.title}</h2>
              <p className="text-xs sm:text-sm text-slate-700">{activeGame.subtitle}</p>
            </div>
            <button
              onClick={() => {
                playClick();
                setGamePlaced({});
                setTowerOrder([]);
                setGameFeedback("");
              }}
              className="px-3 py-1.5 rounded-xl bg-white border border-amber-300 text-amber-900 text-xs font-bold inline-flex items-center gap-1"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Replay
            </button>
          </div>

          <SortingWorld3DCanvas
            items={
              activeGame.mechanic === "tower"
                ? towerOrder.length > 0
                  ? towerOrder.map(getItemById)
                  : gameConfig.items
                : gameConfig.items
            }
            groups={gameConfig.bins.map((b) => ({
              label: b.label,
              colorHex: b.colorHex,
              itemIds: gamePlaced[b.key] || [],
            }))}
            highlightId={
              activeGame.mechanic === "detective" || activeGame.mechanic === "tower" || activeGame.mechanic === "router"
                ? null
                : currentGameItem?.id || null
            }
            conveyorMode={activeGame.mechanic === "conveyor" || activeGame.mechanic === "router"}
            towerMode={activeGame.mechanic === "tower" && towerOrder.length > 0}
            onItemClick={
              activeGame.mechanic === "detective"
                ? handleDetectivePick
                : activeGame.mechanic === "tower"
                ? handleTowerPick
                : undefined
            }
          />

          {gameFeedback && (
            <div className="text-center font-bold text-sm text-teal-800 bg-teal-50 py-2 px-4 rounded-xl">
              {gameFeedback}
            </div>
          )}

          {/* Game-specific controls */}
          {activeGame.mechanic === "tower" ? (
            <div className="grid grid-cols-3 gap-2.5">
              {gameConfig.items.map((it) => {
                const used = towerOrder.includes(it.id);
                return (
                  <button
                    key={it.id}
                    disabled={used}
                    onClick={() => handleTowerPick(it.id)}
                    className={`py-3 px-3 rounded-2xl font-bold text-sm transition ${
                      used
                        ? "bg-emerald-100 text-emerald-700 opacity-60"
                        : "bg-violet-600 text-white hover:bg-violet-700 shadow"
                    }`}
                  >
                    {it.label} ({it.sizeName})
                  </button>
                );
              })}
            </div>
          ) : activeGame.mechanic === "detective" ? (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {gameConfig.items.map((it) => (
                <button
                  key={it.id}
                  onClick={() => handleDetectivePick(it.id)}
                  className="py-3 px-3 rounded-2xl bg-slate-100 hover:bg-rose-100 text-slate-900 font-bold text-sm border-2 border-slate-200 hover:border-rose-300"
                >
                  {it.label}
                </button>
              ))}
            </div>
          ) : activeGame.mechanic === "router" ? (
            <div className="grid grid-cols-3 gap-2.5">
              {(["Colour", "Size", "Animal"] as const).map((rule) => (
                <button
                  key={rule}
                  onClick={() => handleRouterRule(rule)}
                  className="py-3 px-4 rounded-2xl bg-teal-600 text-white font-extrabold text-sm shadow hover:bg-teal-700"
                >
                  Rule: Sort by {rule}
                </button>
              ))}
            </div>
          ) : currentGameItem ? (
            <div className="space-y-2">
              <p className="text-center text-sm font-bold text-slate-600">
                Sort: <span className="text-teal-700">{currentGameItem.label}</span>
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {gameConfig.bins.map((b) => (
                  <button
                    key={b.key}
                    onClick={() => handleGameBin(b.key)}
                    className="py-3 px-4 rounded-2xl text-white font-extrabold text-sm shadow hover:opacity-90 transition"
                    style={{ backgroundColor: `#${b.colorHex.toString(16).padStart(6, "0")}` }}
                  >
                    {b.label}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="text-center">
              <button
                onClick={() => {
                  playClick();
                  if (activeGameIdx < PLAYTIME_GAMES.length - 1) setActiveGameIdx(activeGameIdx + 1);
                  else setSection("my_stars");
                }}
                className="px-6 py-3 rounded-2xl bg-emerald-600 text-white font-extrabold text-sm shadow hover:bg-emerald-700"
              >
                {activeGameIdx < PLAYTIME_GAMES.length - 1 ? "Next Sorting Game →" : "View My Stars →"}
              </button>
            </div>
          )}
        </motion.div>
      )}

      {/* ─── SECTION D: MY STARS ─────────────────────────────────────────── */}
      {section === "my_stars" && (() => {
        const totalAtt = Math.max(1, correctCount + incorrectCount);
        const sessionAccuracy = correctCount > 0 ? Math.round((correctCount / totalAtt) * 100) : 0;
        const sessionStars = calculateChapterStars(sessionAccuracy, completedGames.size > 0, hintsUsed);
        return (
          <LkgMyStarsPanel
            chapterId={chapter.id}
            chapterTitle="Sorting and Grouping"
            badgeTitle="Sorting Champion!"
            discoverExplored={visitedDiscover.size > 0}
            playLearnCompleted={plCompleted.size >= 3}
            gamesCompleted={completedGames.size}
            totalGames={PLAYTIME_GAMES.length}
            sessionAccuracy={sessionAccuracy}
            sessionStars={sessionStars}
            accentBgClass="bg-teal-600 hover:bg-teal-700"
            onReplay={() => {
              setSection("discover");
              setDiscoverIdx(0);
            }}
            onGoToPlaytime={() => setSection("playtime")}
            onNextChapter={onNextChapter}
          />
        );
      })()}
    </div>
  );
};
