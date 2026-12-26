/**
 * UKG Mathematics — Chapter 1: Numbers 1–100 (Redesigned UX & 3D Base-Ten Engine)
 *   - True 10-segment grooved Tens Rods (= 10) + distinct individual Ones Cubes (= 1)
 *   - Game-specific 3D scenes (Treasure Chests, Train, Balloons, Bridge, Parking, Factory, Maze, Apples)
 *   - Standard Instruction Gate before every Playtime game
 *   - 4 strictly separated sections + per-child, per-game persistent progress
 */
import React, { useState, useEffect, useRef, useMemo, useCallback } from "react";
import * as THREE from "three";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  Volume2,
  Compass,
  Sparkles,
  Gamepad2,
  Trophy,
  CheckCircle2,
  Lightbulb,
  RotateCcw,
  Plus,
  Minus,
  Play,
  SplitSquareVertical,
} from "lucide-react";
import { playClick, playSuccess, playError, playPop } from "@/lib/sounds";
import { numberToWords } from "@/lib/numberWords";
import { speakNursery } from "../nursery3d/nurseryVoiceScripts";
import { LkgMyStarsPanel } from "../lkg3d/LkgMyStarsPanel";
import {
  getCompletedGameIdsForChapter,
  recordGameCompletion,
  calculateChapterStars,
} from "../mathProgress";
import type { ChapterDefinition } from "../types";

interface Props {
  chapter: ChapterDefinition;
  onBack: () => void;
  onCompleteChapter: (scorePct: number) => void;
  onNextChapter?: () => void;
}

type SectionId = "discover" | "play_learn" | "playtime" | "my_stars";
type DiscoverTab = "explore" | "tens_ones" | "relationships";

const DECADES = Array.from({ length: 10 }, (_, i) => ({
  index: i,
  start: i * 10 + 1,
  end: (i + 1) * 10,
  label: `${i * 10 + 1}–${(i + 1) * 10}`,
}));

function makeHDTexture(text: string, bgHex = "#ffffff", fgHex = "#0f172a", borderHex = "#10b981"): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = bgHex;
  ctx.fillRect(0, 0, 512, 512);
  ctx.strokeStyle = borderHex;
  ctx.lineWidth = 24;
  ctx.strokeRect(18, 18, 476, 476);
  ctx.fillStyle = fgHex;
  ctx.font = text.length >= 3 ? "900 190px system-ui, sans-serif" : "900 240px system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(text, 256, 268);
  const tex = new THREE.CanvasTexture(canvas);
  tex.anisotropy = 8;
  return tex;
}

/**
 * Build ONE solid, connected 3D Tens Rod divided into 10 clearly grooved cube segments.
 * When `splitDemo` is true, the 10 segments animate apart to prove 1 Tens Rod = 10 Ones.
 */
function buildSegmentedTensRod3D(splitDemo = false): THREE.Group {
  const rod = new THREE.Group();
  rod.userData.blockType = "tens";

  // Inner solid spine so segments are visibly one connected rod when not split
  if (!splitDemo) {
    const spine = new THREE.Mesh(
      new THREE.BoxGeometry(0.24, 2.35, 0.24),
      new THREE.MeshStandardMaterial({ color: 0x064e3b, roughness: 0.6 })
    );
    spine.position.y = 1.18;
    rod.add(spine);
  }

  const segMat = new THREE.MeshStandardMaterial({ color: 0x10b981, roughness: 0.3, metalness: 0.05 });
  const grooveMat = new THREE.MeshStandardMaterial({ color: 0x065f46, roughness: 0.8 });

  for (let i = 0; i < 10; i++) {
    const gap = splitDemo ? 0.3 : 0.235;
    const seg = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.21, 0.32), segMat);
    seg.position.y = 0.12 + i * gap;
    seg.castShadow = true;
    seg.receiveShadow = true;
    rod.add(seg);

    // Visible groove line between segments
    if (!splitDemo && i < 9) {
      const groove = new THREE.Mesh(new THREE.BoxGeometry(0.33, 0.025, 0.33), grooveMat);
      groove.position.y = 0.235 + i * gap;
      rod.add(groove);
    }
  }

  // "10" cap badge at the top of the rod
  const badgeTex = makeHDTexture("10", "#ecfdf5", "#065f46", "#059669");
  const badge = new THREE.Mesh(
    new THREE.BoxGeometry(0.38, 0.38, 0.06),
    new THREE.MeshStandardMaterial({ map: badgeTex, roughness: 0.3 })
  );
  badge.position.set(0, splitDemo ? 3.25 : 2.68, 0.16);
  rod.add(badge);

  return rod;
}

/** Build ONE distinct individual 3D Ones Cube (= 1) */
function buildOnesCube3D(): THREE.Group {
  const g = new THREE.Group();
  g.userData.blockType = "ones";
  const cube = new THREE.Mesh(
    new THREE.BoxGeometry(0.34, 0.34, 0.34),
    new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.28, metalness: 0.08 })
  );
  cube.castShadow = true;
  cube.receiveShadow = true;
  g.add(cube);
  return g;
}

/** Build a realistic 3D Apple for the Number Market Adventure */
function buildApple3D(): THREE.Group {
  const g = new THREE.Group();
  const body = new THREE.Mesh(
    new THREE.SphereGeometry(0.32, 20, 20),
    new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.28 })
  );
  body.scale.set(1.05, 0.92, 1.05);
  body.castShadow = true;
  g.add(body);
  const stem = new THREE.Mesh(
    new THREE.CylinderGeometry(0.03, 0.04, 0.18, 8),
    new THREE.MeshStandardMaterial({ color: 0x713f12, roughness: 0.8 })
  );
  stem.position.y = 0.32;
  g.add(stem);
  const leaf = new THREE.Mesh(
    new THREE.SphereGeometry(0.11, 10, 10),
    new THREE.MeshStandardMaterial({ color: 0x22c55e, roughness: 0.5 })
  );
  leaf.scale.set(1.4, 0.25, 0.7);
  leaf.position.set(0.11, 0.34, 0);
  g.add(leaf);
  return g;
}

type SceneMode =
  | "base_ten"
  | "comparison"
  | "treasure"
  | "train"
  | "balloons"
  | "bridge"
  | "parking"
  | "maze"
  | "market";

interface World3DProps {
  mode: SceneMode;
  primaryNumber?: number;
  secondaryNumber?: number;
  tensCount?: number;
  onesCount?: number;
  splitRodDemo?: boolean;
  numbersList?: number[];
  highlightValue?: number | null;
  openedValue?: number | null;
  appleCountInBasket?: number;
  onBlockTap?: (type: "tens" | "ones") => void;
}

const NumberAdventure3DCanvas: React.FC<World3DProps> = ({
  mode,
  primaryNumber = 24,
  secondaryNumber = 49,
  tensCount,
  onesCount,
  splitRodDemo = false,
  numbersList = [47, 67, 76, 57],
  highlightValue = null,
  openedValue = null,
  appleCountInBasket = 0,
  onBlockTap,
}) => {
  const mountRef = useRef<HTMLDivElement>(null);
  const onBlockTapRef = useRef(onBlockTap);
  onBlockTapRef.current = onBlockTap;

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;
    const width = container.clientWidth || 640;
    const height = container.clientHeight || 295;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0xecfdf5);

    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);
    camera.position.set(0, 3.6, 8.8);
    camera.lookAt(0, 0.5, 0);

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    container.innerHTML = "";
    container.appendChild(renderer.domElement);

    scene.add(new THREE.AmbientLight(0xffffff, 0.85));
    const dir = new THREE.DirectionalLight(0xfffbeb, 1.15);
    dir.position.set(5, 10, 6);
    dir.castShadow = true;
    scene.add(dir);

    const ground = new THREE.Mesh(
      new THREE.PlaneGeometry(26, 18),
      new THREE.MeshStandardMaterial({ color: 0xd1fae5, roughness: 0.9 })
    );
    ground.rotation.x = -Math.PI / 2;
    ground.position.y = -1.1;
    ground.receiveShadow = true;
    scene.add(ground);

    const clickable: THREE.Object3D[] = [];
    const floating: THREE.Object3D[] = [];

    if (mode === "base_ten") {
      // Left: Large HD Number Plaque
      const plaqueTex = makeHDTexture(String(primaryNumber), "#ffffff", "#065f46", "#10b981");
      const plaque = new THREE.Mesh(
        new THREE.BoxGeometry(2.1, 2.1, 0.3),
        new THREE.MeshStandardMaterial({ map: plaqueTex, roughness: 0.3 })
      );
      plaque.position.set(-3.4, 0.45, 0);
      plaque.castShadow = true;
      scene.add(plaque);

      // Middle: Solid 10-segment grooved Tens Rods
      const tens = tensCount ?? Math.floor(primaryNumber / 10);
      const ones = onesCount ?? (primaryNumber % 10);
      for (let t = 0; t < Math.min(tens, 9); t++) {
        const rod = buildSegmentedTensRod3D(splitRodDemo && t === 0);
        rod.position.set(-1.3 + t * 0.52, -1.08, -0.35);
        scene.add(rod);
        clickable.push(rod);
      }

      // Right: Spaced individual 3D Ones Cubes
      for (let o = 0; o < Math.min(ones, 9); o++) {
        const cube = buildOnesCube3D();
        const col = o % 3;
        const row = Math.floor(o / 3);
        cube.position.set(2.55 + col * 0.52, -0.9 + row * 0.48, 0.9);
        scene.add(cube);
        clickable.push(cube);
      }
    } else if (mode === "comparison") {
      const leftBox = new THREE.Mesh(
        new THREE.BoxGeometry(2.2, 2.2, 0.35),
        new THREE.MeshStandardMaterial({ map: makeHDTexture(String(primaryNumber), "#eff6ff", "#1d4ed8", "#3b82f6") })
      );
      leftBox.position.set(-2.4, 0.5, 0);
      leftBox.castShadow = true;
      scene.add(leftBox);
      floating.push(leftBox);

      const rightBox = new THREE.Mesh(
        new THREE.BoxGeometry(2.2, 2.2, 0.35),
        new THREE.MeshStandardMaterial({ map: makeHDTexture(String(secondaryNumber), "#fef3c7", "#b45309", "#f59e0b") })
      );
      rightBox.position.set(2.4, 0.5, 0);
      rightBox.castShadow = true;
      scene.add(rightBox);
      floating.push(rightBox);
    } else if (mode === "treasure") {
      // 4 realistic 3D Treasure Chests (NO tens-and-ones blocks!)
      numbersList.slice(0, 4).forEach((num, idx) => {
        const x = -3.15 + idx * 2.1;
        const chest = new THREE.Group();
        const base = new THREE.Mesh(
          new THREE.BoxGeometry(1.45, 0.85, 1.0),
          new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.55 })
        );
        base.position.y = -0.6;
        base.castShadow = true;
        chest.add(base);

        const isOpen = openedValue === num;
        const lid = new THREE.Mesh(
          new THREE.BoxGeometry(1.5, 0.35, 1.05),
          new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.45 })
        );
        lid.position.set(0, isOpen ? 0.15 : -0.05, isOpen ? -0.45 : 0);
        lid.rotation.x = isOpen ? -0.9 : 0;
        lid.castShadow = true;
        chest.add(lid);

        if (isOpen) {
          const gold = new THREE.Mesh(
            new THREE.OctahedronGeometry(0.38),
            new THREE.MeshStandardMaterial({ color: 0xfacc15, metalness: 0.7, roughness: 0.15 })
          );
          gold.position.y = -0.05;
          chest.add(gold);
        }

        const label = new THREE.Mesh(
          new THREE.BoxGeometry(0.95, 0.75, 0.08),
          new THREE.MeshStandardMaterial({ map: makeHDTexture(String(num), "#fffbeb", "#78350f", "#f59e0b") })
        );
        label.position.set(0, -0.58, 0.52);
        chest.add(label);

        chest.position.set(x, 0, 0.2);
        scene.add(chest);
      });
    } else if (mode === "train") {
      // 3D Train Engine + Numbered Carriages
      const engine = new THREE.Mesh(
        new THREE.BoxGeometry(1.4, 1.0, 0.9),
        new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.35 })
      );
      engine.position.set(-3.6, -0.5, 0);
      engine.castShadow = true;
      scene.add(engine);

      numbersList.slice(0, 4).forEach((num, idx) => {
        const car = new THREE.Mesh(
          new THREE.BoxGeometry(1.3, 0.95, 0.85),
          new THREE.MeshStandardMaterial({
            map: makeHDTexture(num > 0 ? String(num) : "?", "#ffffff", "#0369a1", "#0284c7"),
          })
        );
        car.position.set(-1.8 + idx * 1.65, -0.52, 0);
        car.castShadow = true;
        scene.add(car);
      });
    } else if (mode === "balloons") {
      const colors = [0xef4444, 0x3b82f6, 0xf59e0b, 0x8b5cf6];
      numbersList.slice(0, 4).forEach((num, idx) => {
        const x = -3.0 + idx * 2.0;
        const g = new THREE.Group();
        const balloon = new THREE.Mesh(
          new THREE.SphereGeometry(0.68, 22, 22),
          new THREE.MeshStandardMaterial({ color: colors[idx % 4], roughness: 0.25 })
        );
        balloon.scale.set(0.92, 1.12, 0.92);
        balloon.castShadow = true;
        g.add(balloon);

        const badge = new THREE.Mesh(
          new THREE.BoxGeometry(0.7, 0.65, 0.08),
          new THREE.MeshStandardMaterial({ map: makeHDTexture(String(num), "#ffffff", "#0f172a", "#334155") })
        );
        badge.position.set(0, 0, 0.62);
        g.add(badge);

        g.position.set(x, openedValue === num ? 2.1 : 0.6, 0);
        scene.add(g);
        floating.push(g);
      });
    } else if (mode === "bridge" || mode === "maze") {
      numbersList.forEach((num, idx) => {
        const spacing = Math.min(1.6, 8.5 / Math.max(1, numbersList.length));
        const x = -((numbersList.length - 1) * spacing) / 2 + idx * spacing;
        const isGap = num === 0;
        const isLit = highlightValue !== null && num <= highlightValue && num > 0;
        const tile = new THREE.Mesh(
          new THREE.BoxGeometry(1.25, 0.35, 1.25),
          new THREE.MeshStandardMaterial({
            map: makeHDTexture(
              isGap ? "?" : String(num),
              isLit ? "#fef08a" : isGap ? "#fee2e2" : "#ffffff",
              isGap ? "#dc2626" : "#0f172a",
              isLit ? "#eab308" : "#10b981"
            ),
          })
        );
        tile.position.set(x, -0.65, 0.2);
        tile.castShadow = true;
        scene.add(tile);
      });
    } else if (mode === "parking") {
      const lanes = [-2.7, 0, 2.7];
      numbersList.slice(0, 3).forEach((num, i) => {
        const lx = lanes[i];
        const sign = new THREE.Mesh(
          new THREE.BoxGeometry(1.65, 1.45, 0.2),
          new THREE.MeshStandardMaterial({ map: makeHDTexture(String(num), "#ffffff", "#0f172a", "#2563eb") })
        );
        sign.position.set(lx, 0.55, -2.0);
        sign.castShadow = true;
        scene.add(sign);

        const bay = new THREE.Mesh(
          new THREE.BoxGeometry(1.9, 0.08, 2.1),
          new THREE.MeshStandardMaterial({ color: highlightValue === num ? 0x34d399 : 0x64748b, roughness: 0.8 })
        );
        bay.position.set(lx, -1.04, -0.8);
        scene.add(bay);
      });

      // 3D Car labeled with target number
      const car = new THREE.Group();
      const body = new THREE.Mesh(
        new THREE.BoxGeometry(1.25, 0.48, 1.75),
        new THREE.MeshStandardMaterial({ color: 0x2563eb, roughness: 0.25 })
      );
      body.position.y = -0.6;
      body.castShadow = true;
      car.add(body);
      const carLabel = new THREE.Mesh(
        new THREE.BoxGeometry(0.7, 0.55, 0.08),
        new THREE.MeshStandardMaterial({ map: makeHDTexture(String(primaryNumber), "#ffffff", "#1d4ed8", "#1d4ed8") })
      );
      carLabel.position.set(0, -0.2, 0.1);
      car.add(carLabel);
      const bayIdx = numbersList.indexOf(openedValue ?? -1);
      car.position.set(bayIdx >= 0 ? lanes[bayIdx] : 0, 0, bayIdx >= 0 ? -0.6 : 1.5);
      scene.add(car);
    } else if (mode === "market") {
      // Wooden Basket in center + individual countable 3D apples
      const basket = new THREE.Mesh(
        new THREE.CylinderGeometry(1.5, 1.1, 0.75, 18),
        new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.8 })
      );
      basket.position.set(0, -0.7, 0.2);
      basket.castShadow = true;
      scene.add(basket);

      for (let i = 0; i < Math.min(appleCountInBasket, 12); i++) {
        const apple = buildApple3D();
        const angle = (i / 8) * Math.PI * 2;
        const r = i < 8 ? 0.65 : 0.25;
        apple.position.set(Math.cos(angle) * r, i < 8 ? -0.15 : 0.35, 0.2 + Math.sin(angle) * r);
        scene.add(apple);
      }
    }

    // Raycaster for tapping Tens rods / Ones cubes
    const raycaster = new THREE.Raycaster();
    const ptr = new THREE.Vector2();
    const onDown = (ev: PointerEvent) => {
      if (clickable.length === 0 || !onBlockTapRef.current) return;
      const rect = renderer.domElement.getBoundingClientRect();
      ptr.x = ((ev.clientX - rect.left) / rect.width) * 2 - 1;
      ptr.y = -((ev.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(ptr, camera);
      const hits = raycaster.intersectObjects(clickable, true);
      if (hits.length > 0) {
        let cur: THREE.Object3D | null = hits[0].object;
        while (cur && !cur.userData.blockType) cur = cur.parent;
        if (cur?.userData.blockType) onBlockTapRef.current(cur.userData.blockType);
      }
    };
    renderer.domElement.addEventListener("pointerdown", onDown);

    let animId = 0;
    const clock = new THREE.Clock();
    const animate = () => {
      animId = requestAnimationFrame(animate);
      const t = clock.getElapsedTime();
      floating.forEach((obj, i) => {
        obj.position.y += Math.sin(t * 2 + i) * 0.0025;
      });
      renderer.render(scene, camera);
    };
    animate();

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || 640;
      const h = container.clientHeight || 295;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener("resize", onResize);
    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener("resize", onResize);
      renderer.domElement.removeEventListener("pointerdown", onDown);
      renderer.dispose();
    };
  }, [mode, primaryNumber, secondaryNumber, tensCount, onesCount, splitRodDemo, numbersList, highlightValue, openedValue, appleCountInBasket]);

  return (
    <div
      ref={mountRef}
      className="w-full h-[255px] sm:h-[295px] rounded-2xl overflow-hidden border-2 border-emerald-200 shadow-inner bg-emerald-50"
    />
  );
};

// ─── 10 PLAYTIME GAMES WITH CLEAR OBJECTIVE & HOW-TO-PLAY ─────────────────────
const PLAYTIME_GAMES = [
  {
    id: "ukg1-g1-treasure",
    title: "1. Number Treasure Hunt",
    objective: "Find the treasure chest with number 67.",
    howTo: "Look at the numbers on all four chests and tap Chest 67 to open the treasure!",
  },
  {
    id: "ukg1-g2-train",
    title: "2. Number Train Challenge",
    objective: "Put the train carriages in order from smallest to biggest (21 to 24).",
    howTo: "Tap the smallest remaining carriage first: 21, then 22, then 23, then 24!",
  },
  {
    id: "ukg1-g3-balloon",
    title: "3. Number Balloon Adventure",
    objective: "Listen carefully and tap the balloon with number 84.",
    howTo: "Tap the speaker to hear the number, then tap Balloon 84 so it floats up!",
  },
  {
    id: "ukg1-g4-bridge",
    title: "4. Missing Number Bridge",
    objective: "Find the missing number in 41, 42, __, 44.",
    howTo: "Tap the missing number tile to repair the bridge!",
  },
  {
    id: "ukg1-g5-parking",
    title: "5. Number Parking Challenge",
    objective: "Park Car 36 inside Parking Space 36.",
    howTo: "Tap Parking Bay 36 to drive Car 36 safely into its matching bay!",
  },
  {
    id: "ukg1-g6-factory",
    title: "6. Tens & Ones Factory",
    objective: "Build number 67 using 6 Tens rods and 7 Ones cubes.",
    howTo: "Add Tens rods (10 each) and Ones cubes (1 each) until the total is 60 + 7 = 67!",
  },
  {
    id: "ukg1-g7-maze",
    title: "7. Number Sequence Maze",
    objective: "Follow the stepping stones in order from 31 to 35.",
    howTo: "Tap the next number in sequence to light up each stone across the maze!",
  },
  {
    id: "ukg1-g8-memory",
    title: "8. Number Memory Challenge",
    objective: "Remember 12, 15, 18 and tap them in the exact same order.",
    howTo: "Watch the 3 numbers carefully before they hide, then tap them in order!",
  },
  {
    id: "ukg1-g9-detective",
    title: "9. Number Detective Mystery",
    objective: "Solve 3 detective clues (Recognition, Comparison, Sequence) to unlock the reward.",
    howTo: "Answer each clue one by one to reveal the next clue!",
  },
  {
    id: "ukg1-g10-market",
    title: "10. Number Market Adventure",
    objective: "Collect exactly 8 apples in the basket.",
    howTo: "Tap 'Add 1 Apple' to count 1/8, 2/8 ... up to 8/8, then deliver the basket!",
  },
] as const;

export const UkgCh1Numbers100Player: React.FC<Props> = ({
  chapter,
  onBack,
  onCompleteChapter,
  onNextChapter,
}) => {
  const [section, setSection] = useState<SectionId>("discover");

  // Discover state
  const [discoverTab, setDiscoverTab] = useState<DiscoverTab>("explore");
  const [decadeIdx, setDecadeIdx] = useState(2); // Start at 21–30 so 24 shows 2 tens + 4 ones immediately
  const [selectedNum, setSelectedNum] = useState(24);
  const [splitRodDemo, setSplitRodDemo] = useState(false);
  const [discoverExplored, setDiscoverExplored] = useState(false);

  // Play & Learn state (5 guided activities)
  const [plIdx, setPlIdx] = useState(0);
  const [plCompleted, setPlCompleted] = useState<Set<number>>(() => new Set());
  const [plFeedback, setPlFeedback] = useState("");
  const [plShowHint, setPlShowHint] = useState(false);
  const [plOrderPick, setPlOrderPick] = useState<number[]>([]);
  const [plTens, setPlTens] = useState(0);
  const [plOnes, setPlOnes] = useState(0);

  // Playtime state (hydrated from persisted progress)
  const [activeGameIdx, setActiveGameIdx] = useState(0);
  const [gameStarted, setGameStarted] = useState(false);
  const [completedGames, setCompletedGames] = useState<Set<string>>(
    () => new Set(getCompletedGameIdsForChapter(chapter.id))
  );
  const [gameFeedback, setGameFeedback] = useState("");
  const [openedVal, setOpenedVal] = useState<number | null>(null);
  const [trainPicked, setTrainPicked] = useState<number[]>([]);
  const [facTens, setFacTens] = useState(0);
  const [facOnes, setFacOnes] = useState(0);
  const [mazeStep, setMazeStep] = useState(0);
  const [memHidden, setMemHidden] = useState(false);
  const [memPicked, setMemPicked] = useState<number[]>([]);
  const [detectiveStep, setDetectiveStep] = useState(0);
  const [applesInBasket, setApplesInBasket] = useState(0);

  // Metrics
  const [correctCount, setCorrectCount] = useState(0);
  const [incorrectCount, setIncorrectCount] = useState(0);
  const [hintsUsed, setHintsUsed] = useState(0);
  const savedChapterRef = useRef(false);

  const activeDecade = DECADES[decadeIdx];
  const activeGame = PLAYTIME_GAMES[activeGameIdx];

  const markGameComplete = useCallback(
    (gameId: string) => {
      setCompletedGames((prev) => new Set(prev).add(gameId));
      const total = Math.max(1, correctCount + incorrectCount + 1);
      const pct = Math.round(((correctCount + 1) / total) * 100);
      recordGameCompletion({
        classId: "ukg",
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

  // Reset per-game state on game switch & show instruction gate first
  useEffect(() => {
    if (section === "playtime") {
      setGameStarted(false);
      setGameFeedback("");
      setOpenedVal(null);
      setTrainPicked([]);
      setFacTens(0);
      setFacOnes(0);
      setMazeStep(0);
      setMemHidden(false);
      setMemPicked([]);
      setDetectiveStep(0);
      setApplesInBasket(0);
      speakNursery(`${activeGame.title.replace(/^\d+\.\s*/, "")}. ${activeGame.objective}`);
    }
  }, [section, activeGameIdx]);

  // Memory game auto-hide timer AFTER child clicks Start Game
  useEffect(() => {
    if (section === "playtime" && activeGameIdx === 7 && gameStarted && !memHidden) {
      const t = setTimeout(() => setMemHidden(true), 3500);
      return () => clearTimeout(t);
    }
  }, [section, activeGameIdx, gameStarted, memHidden]);

  // Persist chapter summary on My Stars
  useEffect(() => {
    if (section === "my_stars" && !savedChapterRef.current && (completedGames.size > 0 || plCompleted.size > 0)) {
      savedChapterRef.current = true;
      const total = Math.max(1, correctCount + incorrectCount);
      onCompleteChapter(Math.round((correctCount / total) * 100));
    }
  }, [section, completedGames.size, plCompleted.size, correctCount, incorrectCount, onCompleteChapter]);

  const PL_ACTIVITIES = useMemo(
    () => [
      { title: "1. Number Recognition", prompt: "Find the number Sixty-Seven (67)!", target: 67, options: [47, 67, 76, 57], hint: "Sixty-seven has 6 tens and 7 ones." },
      { title: "2. Number Ordering", prompt: "Tap these numbers in ASCENDING order (smallest to biggest)!", items: [63, 28, 85, 41], sorted: [28, 41, 63, 85], hint: "Look at the tens digit first: 2, 4, 6, 8." },
      { title: "3. Before, After & Between", prompt: "Which number comes BETWEEN 58 and 60?", target: 59, options: [57, 59, 61, 50], hint: "Count forward from 58: 58, 59, 60!" },
      { title: "4. Greater, Less or Equal", prompt: "Compare 82 and 49. Which symbol fits: 82 ___ 49?", left: 82, right: 49, target: ">", options: [">", "<", "="], hint: "82 has 8 tens, 49 has 4 tens — 82 is greater!" },
      { title: "5. Tens & Ones Builder", prompt: "Build 36 using 3 solid Tens rods and 6 Ones cubes!", target: 36, hint: "3 Tens rods (30) + 6 Ones cubes (6) = 36." },
    ],
    []
  );
  const activePl = PL_ACTIVITIES[plIdx];

  const handleBlockTap = (type: "tens" | "ones") => {
    playClick();
    if (type === "tens") {
      speakNursery("One tens rod has ten small cubes.");
    } else {
      speakNursery("One cube means one.");
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-3 sm:px-6 py-4 pb-16">
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <button
          onClick={() => {
            playClick();
            onBack();
          }}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white border border-emerald-200 text-emerald-800 font-semibold shadow-sm hover:bg-emerald-50"
        >
          <ArrowLeft className="w-4 h-4" /> Back to UKG
        </button>

        <div className="text-center">
          <p className="text-xs font-bold uppercase tracking-wider text-emerald-600">
            UKG Mathematics • Chapter 1
          </p>
          <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900">
            Numbers 1–100
          </h1>
        </div>

        <span className="px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-bold">
          {completedGames.size}/10 Games Completed
        </span>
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
        ).map((tab) => (
          <button
            key={tab.id}
            onClick={() => {
              playClick();
              setSection(tab.id);
            }}
            className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-2xl font-bold text-sm transition border-2 ${
              section === tab.id
                ? "bg-emerald-600 text-white border-emerald-600 shadow-md"
                : "bg-white text-slate-700 border-slate-200 hover:border-emerald-300"
            }`}
          >
            {tab.icon}
            {tab.label}
          </button>
        ))}
      </div>

      {/* ─── SECTION A: DISCOVER ─────────────────────────────────────────── */}
      {section === "discover" && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-3xl border border-emerald-100 shadow-sm p-4 sm:p-6 space-y-4"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap gap-2">
              {(
                [
                  { id: "explore", label: "1. Explore 1–100" },
                  { id: "tens_ones", label: "2. Tens Rods & Ones Cubes" },
                  { id: "relationships", label: "3. Before, After & Compare" },
                ] as const
              ).map((t) => (
                <button
                  key={t.id}
                  onClick={() => {
                    playClick();
                    setDiscoverTab(t.id);
                    setDiscoverExplored(true);
                  }}
                  className={`px-3 py-1.5 rounded-full text-xs sm:text-sm font-bold transition ${
                    discoverTab === t.id
                      ? "bg-emerald-600 text-white shadow"
                      : "bg-emerald-50 text-emerald-800 hover:bg-emerald-100"
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            {discoverTab !== "relationships" && (
              <button
                onClick={() => {
                  playClick();
                  setSplitRodDemo((s) => !s);
                  speakNursery(
                    !splitRodDemo
                      ? "Look! One tens rod splits into ten small ones cubes!"
                      : "Ten small cubes join back together to make one tens rod!"
                  );
                }}
                className="px-3 py-1.5 rounded-full bg-amber-100 hover:bg-amber-200 text-amber-900 text-xs font-extrabold inline-flex items-center gap-1.5"
              >
                <SplitSquareVertical className="w-3.5 h-3.5" />
                {splitRodDemo ? "Join Rod Back" : "Split 1 Tens Rod into 10 Cubes"}
              </button>
            )}
          </div>

          {/* 10 Decade selector */}
          <div className="flex flex-wrap gap-1.5">
            {DECADES.map((d) => (
              <button
                key={d.label}
                onClick={() => {
                  playClick();
                  setDecadeIdx(d.index);
                  setSelectedNum(d.start);
                  setDiscoverExplored(true);
                  speakNursery(`Exploring numbers ${d.start}–${d.end}.`);
                }}
                className={`px-2.5 py-1 rounded-xl text-xs font-extrabold transition ${
                  decadeIdx === d.index
                    ? "bg-amber-500 text-white shadow"
                    : "bg-slate-100 text-slate-700 hover:bg-amber-100"
                }`}
              >
                {d.label}
              </button>
            ))}
          </div>

          <NumberAdventure3DCanvas
            mode={discoverTab === "relationships" ? "comparison" : "base_ten"}
            primaryNumber={selectedNum}
            secondaryNumber={Math.min(100, selectedNum + 1)}
            splitRodDemo={splitRodDemo}
            onBlockTap={handleBlockTap}
          />

          {/* Clear Base-Ten Equation & Voice Card */}
          <div className="flex flex-wrap items-center justify-between gap-3 bg-emerald-50 rounded-2xl p-4 border border-emerald-200">
            <div>
              <p className="text-2xl sm:text-3xl font-black text-emerald-950">
                {selectedNum} — <span className="capitalize">{numberToWords(selectedNum)}</span>
              </p>
              <p className="text-sm font-extrabold text-emerald-800 mt-1">
                <span className="text-emerald-700">{Math.floor(selectedNum / 10)} Tens Rods</span>
                {" + "}
                <span className="text-amber-700">{selectedNum % 10} Ones Cubes</span>
                {"  ⇒  "}
                <span className="px-2 py-0.5 rounded-lg bg-white border border-emerald-300">
                  {Math.floor(selectedNum / 10) * 10} + {selectedNum % 10} = {selectedNum}
                </span>
              </p>
              <p className="text-xs text-slate-600 mt-1">
                Tip: Tap any green Tens rod or yellow Ones cube in 3D to hear what it represents!
              </p>
            </div>
            <button
              onClick={() =>
                speakNursery(
                  `${selectedNum}, ${numberToWords(selectedNum)}. ${Math.floor(selectedNum / 10)} tens rods and ${selectedNum % 10} ones cubes. ${Math.floor(selectedNum / 10) * 10} plus ${selectedNum % 10} equals ${selectedNum}.`
                )
              }
              className="px-4 py-2.5 rounded-2xl bg-emerald-600 text-white font-bold text-sm inline-flex items-center gap-1.5 shadow hover:bg-emerald-700"
            >
              <Volume2 className="w-4 h-4" /> Hear Explanation
            </button>
          </div>

          {/* 10 Numbers in Active Decade */}
          <div className="grid grid-cols-5 sm:grid-cols-10 gap-2">
            {Array.from({ length: 10 }, (_, i) => activeDecade.start + i).map((n) => (
              <button
                key={n}
                onClick={() => {
                  playClick();
                  setSelectedNum(n);
                  setDiscoverExplored(true);
                  speakNursery(`${n}, ${numberToWords(n)}`);
                }}
                className={`py-2.5 rounded-xl font-black text-base transition border-2 ${
                  selectedNum === n
                    ? "bg-emerald-600 text-white border-emerald-600 shadow scale-105"
                    : "bg-white text-slate-800 border-slate-200 hover:border-emerald-400"
                }`}
              >
                {n}
              </button>
            ))}
          </div>
        </motion.div>
      )}

      {/* ─── SECTION B: PLAY & LEARN ─────────────────────────────────────── */}
      {section === "play_learn" && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-3xl border border-emerald-100 shadow-sm p-4 sm:p-6 space-y-4"
        >
          <div className="flex flex-wrap gap-2">
            {PL_ACTIVITIES.map((a, i) => (
              <button
                key={a.title}
                onClick={() => {
                  playClick();
                  setPlIdx(i);
                  setPlFeedback("");
                  setPlShowHint(false);
                  setPlOrderPick([]);
                  setPlTens(0);
                  setPlOnes(0);
                  speakNursery(a.prompt);
                }}
                className={`px-3 py-1.5 rounded-full text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 ${
                  plIdx === i ? "bg-emerald-600 text-white shadow" : "bg-slate-100 text-slate-700 hover:bg-emerald-50"
                }`}
              >
                {plCompleted.has(i) && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-300" />}
                {a.title}
              </button>
            ))}
          </div>

          <div className="flex items-center justify-between gap-3 bg-indigo-50 rounded-2xl p-3.5 border border-indigo-100">
            <div>
              <p className="font-extrabold text-slate-900 text-sm sm:text-base">{activePl.prompt}</p>
              {plShowHint && <p className="text-xs sm:text-sm text-indigo-700 mt-1 font-semibold">Hint: {activePl.hint}</p>}
            </div>
            <div className="flex gap-2 shrink-0">
              <button
                onClick={() => {
                  playClick();
                  setPlShowHint(true);
                  setHintsUsed((h) => h + 1);
                  speakNursery(activePl.hint);
                }}
                className="p-2 rounded-full bg-amber-100 text-amber-800 hover:bg-amber-200"
              >
                <Lightbulb className="w-4 h-4" />
              </button>
              <button
                onClick={() => speakNursery(activePl.prompt)}
                className="p-2 rounded-full bg-white text-indigo-700 border border-indigo-200"
              >
                <Volume2 className="w-4 h-4" />
              </button>
            </div>
          </div>

          <NumberAdventure3DCanvas
            mode={plIdx === 3 ? "comparison" : "base_ten"}
            primaryNumber={plIdx === 4 ? plTens * 10 + plOnes : plIdx === 3 ? 82 : (activePl.target as number) || 59}
            secondaryNumber={plIdx === 3 ? 49 : undefined}
            tensCount={plIdx === 4 ? plTens : undefined}
            onesCount={plIdx === 4 ? plOnes : undefined}
            onBlockTap={handleBlockTap}
          />

          {plFeedback && (
            <div className="text-center font-bold text-sm sm:text-base text-emerald-800 bg-emerald-50 py-2 px-4 rounded-xl">
              {plFeedback}
            </div>
          )}

          {plIdx === 1 && activePl.items && activePl.sorted ? (
            <div className="space-y-3">
              <div className="flex justify-center gap-2">
                {plOrderPick.map((n) => (
                  <span key={n} className="px-4 py-2 rounded-xl bg-emerald-600 text-white font-black">{n}</span>
                ))}
              </div>
              <div className="grid grid-cols-4 gap-2.5">
                {activePl.items.map((n) => (
                  <button
                    key={n}
                    disabled={plOrderPick.includes(n)}
                    onClick={() => {
                      const expected = activePl.sorted![plOrderPick.length];
                      if (n === expected) {
                        playSuccess();
                        setCorrectCount((c) => c + 1);
                        const next = [...plOrderPick, n];
                        setPlOrderPick(next);
                        if (next.length === activePl.sorted!.length) {
                          setPlCompleted((p) => new Set(p).add(1));
                          setPlFeedback("Perfect ascending order: 28, 41, 63, 85!");
                          speakNursery("Perfect ascending order!");
                        }
                      } else {
                        playError();
                        setIncorrectCount((c) => c + 1);
                        setPlFeedback("Pick the smallest remaining number first!");
                      }
                    }}
                    className="py-3 rounded-2xl bg-slate-100 hover:bg-emerald-100 font-black text-lg disabled:opacity-40"
                  >
                    {n}
                  </button>
                ))}
              </div>
            </div>
          ) : plIdx === 4 ? (
            <div className="space-y-3">
              <p className="text-center font-extrabold text-sm text-emerald-900">
                Tens: {plTens} • Ones: {plOnes} • {plTens * 10} + {plOnes} = {plTens * 10 + plOnes}
              </p>
              <div className="flex flex-wrap items-center justify-center gap-3">
                <div className="flex items-center gap-2 bg-emerald-50 px-4 py-2 rounded-2xl border border-emerald-200">
                  <span className="font-bold text-sm">Tens Rods: {plTens}</span>
                  <button onClick={() => setPlTens((t) => Math.max(0, t - 1))} className="p-1.5 rounded-lg bg-white border"><Minus className="w-4 h-4" /></button>
                  <button onClick={() => setPlTens((t) => Math.min(9, t + 1))} className="p-1.5 rounded-lg bg-emerald-600 text-white"><Plus className="w-4 h-4" /></button>
                </div>
                <div className="flex items-center gap-2 bg-amber-50 px-4 py-2 rounded-2xl border border-amber-200">
                  <span className="font-bold text-sm">Ones Cubes: {plOnes}</span>
                  <button onClick={() => setPlOnes((o) => Math.max(0, o - 1))} className="p-1.5 rounded-lg bg-white border"><Minus className="w-4 h-4" /></button>
                  <button onClick={() => setPlOnes((o) => Math.min(9, o + 1))} className="p-1.5 rounded-lg bg-amber-500 text-white"><Plus className="w-4 h-4" /></button>
                </div>
                <button
                  onClick={() => {
                    const val = plTens * 10 + plOnes;
                    if (val === 36) {
                      playSuccess();
                      setCorrectCount((c) => c + 1);
                      setPlCompleted((p) => new Set(p).add(4));
                      setPlFeedback("Awesome! 3 Tens rods + 6 Ones cubes = 30 + 6 = 36!");
                      speakNursery("Awesome! Thirty plus six equals thirty-six!");
                    } else {
                      playError();
                      setIncorrectCount((c) => c + 1);
                      setPlFeedback(`You built ${val} (${plTens * 10} + ${plOnes}). Target is 36!`);
                    }
                  }}
                  className="px-6 py-2.5 rounded-2xl bg-indigo-600 text-white font-extrabold text-sm shadow hover:bg-indigo-700"
                >
                  Check ({plTens * 10 + plOnes})
                </button>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {(activePl.options || []).map((opt) => (
                <button
                  key={String(opt)}
                  onClick={() => {
                    if (opt === activePl.target) {
                      playSuccess();
                      setCorrectCount((c) => c + 1);
                      setPlCompleted((p) => new Set(p).add(plIdx));
                      setPlFeedback(`Correct! ${opt} is the right answer!`);
                      speakNursery("Correct! Well done!");
                    } else {
                      playError();
                      setIncorrectCount((c) => c + 1);
                      setPlFeedback("Not quite — try again or tap the hint bulb!");
                    }
                  }}
                  className="py-3.5 rounded-2xl bg-slate-100 hover:bg-emerald-100 font-black text-xl text-slate-900 border-2 border-slate-200 hover:border-emerald-400"
                >
                  {opt}
                </button>
              ))}
            </div>
          )}
        </motion.div>
      )}

      {/* ─── SECTION C: PLAYTIME (10 REDESIGNED GAMES) ───────────────────── */}
      {section === "playtime" && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-3xl border border-emerald-100 shadow-sm p-4 sm:p-6 space-y-4"
        >
          {/* 10 Game Selector */}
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
                    ? "bg-emerald-600 text-white border-emerald-600 shadow"
                    : completedGames.has(g.id)
                    ? "bg-emerald-50 text-emerald-800 border-emerald-300"
                    : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-emerald-50"
                }`}
              >
                {completedGames.has(g.id) && <CheckCircle2 className="w-3.5 h-3.5 shrink-0 text-emerald-500" />}
                <span className="truncate">{g.title}</span>
              </button>
            ))}
          </div>

          {/* Standard Instruction Gate BEFORE Gameplay */}
          {!gameStarted ? (
            <div className="bg-amber-50 border-2 border-amber-200 rounded-3xl p-6 text-center space-y-4">
              <p className="text-xs font-black uppercase tracking-wider text-amber-700">
                How to Play
              </p>
              <h2 className="text-2xl font-black text-slate-900">{activeGame.title}</h2>
              <p className="text-base font-bold text-slate-800 max-w-xl mx-auto">
                {activeGame.objective}
              </p>
              <p className="text-sm font-medium text-slate-600 max-w-xl mx-auto">
                {activeGame.howTo}
              </p>
              <div className="flex items-center justify-center gap-3 pt-2">
                <button
                  onClick={() => speakNursery(`${activeGame.objective} ${activeGame.howTo}`)}
                  className="px-4 py-2.5 rounded-2xl bg-white border border-amber-300 text-amber-900 font-bold text-sm inline-flex items-center gap-1.5"
                >
                  <Volume2 className="w-4 h-4" /> Hear Instructions
                </button>
                <button
                  onClick={() => {
                    playClick();
                    setGameStarted(true);
                    speakNursery(activeGame.objective);
                  }}
                  className="px-7 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-black text-base inline-flex items-center gap-2 shadow-md"
                >
                  <Play className="w-4 h-4 fill-white" /> Start Game
                </button>
              </div>
            </div>
          ) : (
            <>
              {/* Compact Active Objective Bar */}
              <div className="flex items-center justify-between gap-2 bg-amber-50 rounded-2xl p-3 border border-amber-200">
                <div>
                  <h2 className="font-extrabold text-slate-900 text-sm sm:text-base">{activeGame.title}</h2>
                  <p className="text-xs sm:text-sm font-semibold text-slate-700">{activeGame.objective}</p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    onClick={() => speakNursery(`${activeGame.objective} ${activeGame.howTo}`)}
                    className="p-2 rounded-xl bg-white border border-amber-300 text-amber-900"
                    title="Replay Instructions"
                  >
                    <Volume2 className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => {
                      playClick();
                      setGameFeedback("");
                      setOpenedVal(null);
                      setTrainPicked([]);
                      setFacTens(0);
                      setFacOnes(0);
                      setMazeStep(0);
                      setMemHidden(false);
                      setMemPicked([]);
                      setDetectiveStep(0);
                      setApplesInBasket(0);
                    }}
                    className="px-3 py-1.5 rounded-xl bg-white border border-amber-300 text-amber-900 text-xs font-bold inline-flex items-center gap-1"
                  >
                    <RotateCcw className="w-3.5 h-3.5" /> Replay
                  </button>
                </div>
              </div>

              {/* Game-Specific 3D Scene (NO unrelated tens-and-ones blocks!) */}
              <NumberAdventure3DCanvas
                mode={
                  activeGameIdx === 0 ? "treasure" :
                  activeGameIdx === 1 ? "train" :
                  activeGameIdx === 2 ? "balloons" :
                  activeGameIdx === 3 ? "bridge" :
                  activeGameIdx === 4 ? "parking" :
                  activeGameIdx === 5 ? "base_ten" :
                  activeGameIdx === 6 ? "maze" :
                  activeGameIdx === 9 ? "market" :
                  "comparison"
                }
                primaryNumber={
                  activeGameIdx === 4 ? 36 :
                  activeGameIdx === 5 ? facTens * 10 + facOnes :
                  activeGameIdx === 8 ? (detectiveStep === 1 ? 78 : 54) :
                  12
                }
                secondaryNumber={activeGameIdx === 8 ? 49 : 18}
                tensCount={activeGameIdx === 5 ? facTens : undefined}
                onesCount={activeGameIdx === 5 ? facOnes : undefined}
                numbersList={
                  activeGameIdx === 0 ? [47, 67, 76, 57] :
                  activeGameIdx === 1 ? [0, 1, 2, 3].map((i) => trainPicked[i] ?? 0) :
                  activeGameIdx === 2 ? [48, 84, 80, 74] :
                  activeGameIdx === 3 ? [41, 42, openedVal ?? 0, 44] :
                  activeGameIdx === 4 ? [24, 36, 48] :
                  activeGameIdx === 6 ? [31, 32, 33, 34, 35] :
                  [47, 67, 76, 57]
                }
                highlightValue={activeGameIdx === 6 ? 30 + mazeStep : openedVal}
                openedValue={openedVal}
                appleCountInBasket={applesInBasket}
                onBlockTap={handleBlockTap}
              />

              {gameFeedback && (
                <div className="text-center font-bold text-sm sm:text-base text-emerald-800 bg-emerald-50 py-2 px-4 rounded-xl">
                  {gameFeedback}
                </div>
              )}

              {/* Game 1: Treasure Hunt (Number Recognition ONLY) */}
              {activeGameIdx === 0 && (
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  {[47, 67, 76, 57].map((n) => (
                    <button
                      key={n}
                      onClick={() => {
                        if (n === 67) {
                          playSuccess();
                          setOpenedVal(67);
                          setCorrectCount((c) => c + 1);
                          setGameFeedback("Treasure unlocked! You found number 67!");
                          speakNursery("Treasure unlocked! You found number sixty-seven!");
                          markGameComplete(activeGame.id);
                        } else {
                          playError();
                          setIncorrectCount((c) => c + 1);
                          setGameFeedback(`That chest is ${n}. Find Chest 67!`);
                        }
                      }}
                      className="py-3.5 rounded-2xl bg-amber-100 hover:bg-amber-200 font-black text-xl text-amber-950 border-2 border-amber-300"
                    >
                      Chest {n}
                    </button>
                  ))}
                </div>
              )}

              {/* Game 2: Number Train (21, 22, 23, 24) */}
              {activeGameIdx === 1 && (
                <div className="grid grid-cols-4 gap-2.5">
                  {[24, 21, 23, 22].map((n) => (
                    <button
                      key={n}
                      disabled={trainPicked.includes(n)}
                      onClick={() => {
                        const expected = [21, 22, 23, 24][trainPicked.length];
                        if (n === expected) {
                          playSuccess();
                          setCorrectCount((c) => c + 1);
                          const next = [...trainPicked, n];
                          setTrainPicked(next);
                          if (next.length === 4) {
                            setGameFeedback("All aboard! Train 21 → 22 → 23 → 24 is moving!");
                            speakNursery("All aboard! Your number train is in perfect order!");
                            markGameComplete(activeGame.id);
                          }
                        } else {
                          playError();
                          setIncorrectCount((c) => c + 1);
                          setGameFeedback(`Pick the smallest remaining carriage: ${expected}!`);
                        }
                      }}
                      className="py-3.5 rounded-2xl bg-sky-100 hover:bg-sky-200 font-black text-xl text-sky-900 disabled:opacity-40"
                    >
                      Carriage {n}
                    </button>
                  ))}
                </div>
              )}

              {/* Game 3: Number Balloon Adventure (Listen & Tap 84) */}
              {activeGameIdx === 2 && (
                <div className="grid grid-cols-4 gap-2.5">
                  {[48, 84, 80, 74].map((n) => (
                    <button
                      key={n}
                      onClick={() => {
                        if (n === 84) {
                          playSuccess();
                          setOpenedVal(84);
                          setCorrectCount((c) => c + 1);
                          setGameFeedback("Great listening! Balloon 84 floated to the celebration zone!");
                          speakNursery("Great listening! That is eighty-four!");
                          markGameComplete(activeGame.id);
                        } else {
                          playError();
                          setIncorrectCount((c) => c + 1);
                          setGameFeedback(`That is ${n}. Find balloon 84!`);
                        }
                      }}
                      className="py-3.5 rounded-full bg-rose-500 hover:bg-rose-600 text-white font-black text-xl shadow"
                    >
                      {n}
                    </button>
                  ))}
                </div>
              )}

              {/* Game 4: Missing Number Bridge (41, 42, __, 44) */}
              {activeGameIdx === 3 && (
                <div className="grid grid-cols-3 gap-2.5">
                  {[40, 43, 45].map((n) => (
                    <button
                      key={n}
                      onClick={() => {
                        if (n === 43) {
                          playSuccess();
                          setOpenedVal(43);
                          setCorrectCount((c) => c + 1);
                          setGameFeedback("Bridge complete: 41, 42, 43, 44!");
                          speakNursery("Bridge complete! Forty-three comes between forty-two and forty-four!");
                          markGameComplete(activeGame.id);
                        } else {
                          playError();
                          setIncorrectCount((c) => c + 1);
                          setGameFeedback("Count forward from 41: 41, 42, ...?");
                        }
                      }}
                      className="py-3.5 rounded-2xl bg-amber-500 hover:bg-amber-600 text-white font-black text-xl"
                    >
                      Tile {n}
                    </button>
                  ))}
                </div>
              )}

              {/* Game 5: Number Parking Challenge (Car 36 -> Bay 36) */}
              {activeGameIdx === 4 && (
                <div className="grid grid-cols-3 gap-2.5">
                  {[24, 36, 48].map((bay) => (
                    <button
                      key={bay}
                      onClick={() => {
                        if (bay === 36) {
                          playSuccess();
                          setOpenedVal(36);
                          setCorrectCount((c) => c + 1);
                          setGameFeedback("Perfect parking! Car 36 is parked in Space 36!");
                          speakNursery("Perfect parking! Car thirty-six is in space thirty-six!");
                          markGameComplete(activeGame.id);
                        } else {
                          playError();
                          setIncorrectCount((c) => c + 1);
                          setGameFeedback(`That is Space ${bay}. Park Car 36 in Space 36!`);
                        }
                      }}
                      className="py-3.5 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white font-black text-lg shadow"
                    >
                      Park in Space {bay}
                    </button>
                  ))}
                </div>
              )}

              {/* Game 6: Tens & Ones Factory (Build 67 = 60 + 7) */}
              {activeGameIdx === 5 && (
                <div className="space-y-3">
                  <p className="text-center font-extrabold text-sm sm:text-base text-emerald-900">
                    Tens: {facTens} • Ones: {facOnes} • Total: {facTens * 10} + {facOnes} = {facTens * 10 + facOnes}
                  </p>
                  <div className="flex flex-wrap items-center justify-center gap-3">
                    <button onClick={() => setFacTens((t) => Math.max(0, t - 1))} className="px-3 py-2 rounded-xl bg-slate-200 font-bold">-1 Ten</button>
                    <button onClick={() => setFacTens((t) => Math.min(9, t + 1))} className="px-4 py-2 rounded-xl bg-emerald-600 text-white font-bold">+1 Tens Rod (10)</button>
                    <button onClick={() => setFacOnes((o) => Math.max(0, o - 1))} className="px-3 py-2 rounded-xl bg-slate-200 font-bold">-1 One</button>
                    <button onClick={() => setFacOnes((o) => Math.min(9, o + 1))} className="px-4 py-2 rounded-xl bg-amber-500 text-white font-bold">+1 Ones Cube (1)</button>
                    <button
                      onClick={() => {
                        const val = facTens * 10 + facOnes;
                        if (val === 67) {
                          playSuccess();
                          setCorrectCount((c) => c + 1);
                          setGameFeedback("Factory complete! 6 Tens rods + 7 Ones cubes = 60 + 7 = 67!");
                          speakNursery("Factory complete! Sixty plus seven equals sixty-seven!");
                          markGameComplete(activeGame.id);
                        } else {
                          playError();
                          setIncorrectCount((c) => c + 1);
                          setGameFeedback(`You have ${val} (${facTens * 10} + ${facOnes}). Build 67!`);
                        }
                      }}
                      className="px-5 py-2 rounded-xl bg-indigo-600 text-white font-extrabold shadow"
                    >
                      Check ({facTens * 10 + facOnes})
                    </button>
                  </div>
                </div>
              )}

              {/* Game 7: Number Sequence Maze (31 to 35) */}
              {activeGameIdx === 6 && (
                <div className="grid grid-cols-5 gap-2">
                  {[33, 31, 35, 32, 34].map((n) => (
                    <button
                      key={n}
                      disabled={n <= 30 + mazeStep}
                      onClick={() => {
                        const expected = 31 + mazeStep;
                        if (n === expected) {
                          playSuccess();
                          setCorrectCount((c) => c + 1);
                          if (mazeStep + 1 >= 5) {
                            setMazeStep(5);
                            setGameFeedback("Maze illuminated! 31 → 32 → 33 → 34 → 35!");
                            speakNursery("Wonderful! You followed every number in order!");
                            markGameComplete(activeGame.id);
                          } else {
                            setMazeStep((s) => s + 1);
                          }
                        } else {
                          playError();
                          setIncorrectCount((c) => c + 1);
                          setGameFeedback(`Tap stone ${expected} next!`);
                        }
                      }}
                      className="py-3 rounded-2xl bg-teal-100 hover:bg-teal-200 font-black text-lg text-teal-900 disabled:opacity-40"
                    >
                      {n}
                    </button>
                  ))}
                </div>
              )}

              {/* Game 8: Number Memory Challenge (12, 15, 18) */}
              {activeGameIdx === 7 && (
                <div className="text-center space-y-3">
                  {!memHidden ? (
                    <p className="font-black text-2xl text-indigo-700">Remember this order: 12 → 15 → 18</p>
                  ) : (
                    <div className="grid grid-cols-3 gap-2.5">
                      {[18, 12, 15].map((n) => (
                        <button
                          key={n}
                          disabled={memPicked.includes(n)}
                          onClick={() => {
                            const expected = [12, 15, 18][memPicked.length];
                            if (n === expected) {
                              playSuccess();
                              setCorrectCount((c) => c + 1);
                              const next = [...memPicked, n];
                              setMemPicked(next);
                              if (next.length === 3) {
                                setGameFeedback("Super memory! 12, 15, 18!");
                                speakNursery("Super memory! Twelve, fifteen, eighteen!");
                                markGameComplete(activeGame.id);
                              }
                            } else {
                              playError();
                              setIncorrectCount((c) => c + 1);
                              setGameFeedback("Remember the order from smallest to biggest!");
                            }
                          }}
                          className="py-3.5 rounded-2xl bg-indigo-100 hover:bg-indigo-200 font-black text-xl text-indigo-900 disabled:opacity-40"
                        >
                          {n}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* Game 9: Number Detective Mystery (3 Clear Tasks) */}
              {activeGameIdx === 8 && (
                <div className="space-y-3 text-center">
                  {detectiveStep === 0 && (
                    <>
                      <p className="font-extrabold text-sm text-slate-800">Clue 1 of 3: Tap number Fifty-Four (54)!</p>
                      <div className="grid grid-cols-3 gap-2.5">
                        {[45, 54, 64].map((n) => (
                          <button
                            key={n}
                            onClick={() => {
                              if (n === 54) {
                                playSuccess();
                                setCorrectCount((c) => c + 1);
                                setDetectiveStep(1);
                                setGameFeedback("Clue 1 solved! Now solve Clue 2.");
                              } else {
                                playError();
                                setIncorrectCount((c) => c + 1);
                                setGameFeedback("Find fifty-four (5 tens, 4 ones)!");
                              }
                            }}
                            className="py-3 rounded-2xl bg-violet-100 hover:bg-violet-200 font-black text-xl text-violet-900"
                          >
                            {n}
                          </button>
                        ))}
                      </div>
                    </>
                  )}
                  {detectiveStep === 1 && (
                    <>
                      <p className="font-extrabold text-sm text-slate-800">Clue 2 of 3: Which number is GREATER — 78 or 49?</p>
                      <div className="grid grid-cols-2 gap-3 max-w-sm mx-auto">
                        {[78, 49].map((n) => (
                          <button
                            key={n}
                            onClick={() => {
                              if (n === 78) {
                                playSuccess();
                                setCorrectCount((c) => c + 1);
                                setDetectiveStep(2);
                                setGameFeedback("Clue 2 solved! One final clue!");
                              } else {
                                playError();
                                setIncorrectCount((c) => c + 1);
                                setGameFeedback("Compare the tens: 7 tens vs 4 tens!");
                              }
                            }}
                            className="py-3 rounded-2xl bg-violet-100 hover:bg-violet-200 font-black text-xl text-violet-900"
                          >
                            {n}
                          </button>
                        ))}
                      </div>
                    </>
                  )}
                  {detectiveStep >= 2 && (
                    <>
                      <p className="font-extrabold text-sm text-slate-800">Clue 3 of 3: Complete the sequence 61, 62, __, 64!</p>
                      <div className="grid grid-cols-3 gap-2.5">
                        {[60, 63, 65].map((n) => (
                          <button
                            key={n}
                            onClick={() => {
                              if (n === 63) {
                                playSuccess();
                                setCorrectCount((c) => c + 1);
                                setGameFeedback("Mystery solved! All 3 clues unlocked the reward!");
                                speakNursery("Mystery solved! You are a number detective!");
                                markGameComplete(activeGame.id);
                              } else {
                                playError();
                                setIncorrectCount((c) => c + 1);
                                setGameFeedback("What comes right after 62?");
                              }
                            }}
                            className="py-3 rounded-2xl bg-violet-100 hover:bg-violet-200 font-black text-xl text-violet-900"
                          >
                            {n}
                          </button>
                        ))}
                      </div>
                    </>
                  )}
                </div>
              )}

              {/* Game 10: Number Market Adventure (Collect exactly 8 apples: 0/8 ... 8/8) */}
              {activeGameIdx === 9 && (
                <div className="space-y-3 text-center">
                  <p className="font-black text-lg text-emerald-900">
                    Order: Collect 8 Apples • Basket: {applesInBasket} / 8
                  </p>
                  <div className="flex flex-wrap items-center justify-center gap-3">
                    <button
                      onClick={() => {
                        playClick();
                        setApplesInBasket((a) => Math.min(12, a + 1));
                      }}
                      className="px-5 py-2.5 rounded-2xl bg-rose-500 hover:bg-rose-600 text-white font-extrabold shadow"
                    >
                      + Add 1 Apple ({applesInBasket}/8)
                    </button>
                    <button
                      onClick={() => {
                        playClick();
                        setApplesInBasket((a) => Math.max(0, a - 1));
                      }}
                      className="px-4 py-2.5 rounded-2xl bg-slate-200 font-bold"
                    >
                      Remove 1
                    </button>
                    <button
                      onClick={() => {
                        if (applesInBasket === 8) {
                          playSuccess();
                          setCorrectCount((c) => c + 1);
                          setGameFeedback("Order complete! Exactly 8 apples in the basket!");
                          speakNursery("Order complete! Exactly eight apples!");
                          markGameComplete(activeGame.id);
                        } else {
                          playError();
                          setIncorrectCount((c) => c + 1);
                          setGameFeedback(`You have ${applesInBasket}/8 apples. Count to exactly 8!`);
                        }
                      }}
                      className="px-6 py-2.5 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold shadow"
                    >
                      Deliver Basket
                    </button>
                  </div>
                </div>
              )}
            </>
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
            chapterTitle="Numbers 1–100"
            badgeTitle="Century Explorer!"
            discoverExplored={discoverExplored}
            playLearnCompleted={plCompleted.size >= 3}
            gamesCompleted={completedGames.size}
            totalGames={PLAYTIME_GAMES.length}
            sessionAccuracy={sessionAccuracy}
            sessionStars={sessionStars}
            accentBgClass="bg-emerald-600 hover:bg-emerald-700"
            onReplay={() => {
              setSection("discover");
              setDecadeIdx(2);
              setSelectedNum(24);
            }}
            onGoToPlaytime={() => setSection("playtime")}
            onNextChapter={onNextChapter}
          />
        );
      })()}
    </div>
  );
};
