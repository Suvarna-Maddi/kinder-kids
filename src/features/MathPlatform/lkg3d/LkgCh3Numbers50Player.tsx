import React, { useEffect, useRef, useState, useCallback, useMemo } from "react";
import * as THREE from "three";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  Volume2,
  VolumeX,
  ChevronRight,
  ChevronLeft,
  RotateCcw,
  Trophy,
  Star,
  CheckCircle2,
  Sparkles,
  Plus,
  Car,
  Puzzle,
} from "lucide-react";
import { playClick, playPop, playSuccess, playError } from "@/lib/sounds";
import { cancelSpeech } from "@/lib/tts";
import { numberToWords } from "@/lib/numberWords";
import type { ChapterDefinition } from "../types";
import { NurseryGuidanceBanner } from "../nursery3d/NurseryGuidanceBanner";
import { speakNursery, announceMyStars } from "../nursery3d/nurseryVoiceScripts";
import { LkgMyStarsPanel } from "./LkgMyStarsPanel";
import { getCompletedGameIdsForChapter, recordGameCompletion } from "../mathProgress";
import {
  logActivityAttempt,
  recordAssessmentCompletion,
} from "../analytics/mathAnalyticsStore";

type SectionId = "discover" | "play_learn" | "playtime" | "my_stars";
type RangeGroupIdx = 0 | 1 | 2;

const SECTIONS: Array<{ id: SectionId; label: string }> = [
  { id: "discover", label: "1. Discover" },
  { id: "play_learn", label: "2. Play & Learn" },
  { id: "playtime", label: "3. Playtime" },
  { id: "my_stars", label: "4. My Stars" },
];

const RANGE_GROUPS: Array<{ label: string; nums: number[] }> = [
  { label: "21–30", nums: [21, 22, 23, 24, 25, 26, 27, 28, 29, 30] },
  { label: "31–40", nums: [31, 32, 33, 34, 35, 36, 37, 38, 39, 40] },
  { label: "41–50", nums: [41, 42, 43, 44, 45, 46, 47, 48, 49, 50] },
];

const TOWN_COLORS = ["#ef4444", "#f97316", "#eab308", "#22c55e", "#06b6d4", "#3b82f6", "#8b5cf6", "#ec4899"];

function randInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function uniqueNumbers(count: number, min: number, max: number, mustInclude: number[] = []): number[] {
  const set = new Set<number>(mustInclude);
  while (set.size < count) {
    set.add(randInt(min, max));
  }
  return shuffle(Array.from(set));
}

interface PlaytimeSessionData {
  g1Target: number;
  g1Houses: number[];
  g2Target: number;
  g3Start: number;
  g3Mixed: number[];
  g4Seq: number[];
  g4MissingIdx: number;
  g4Options: number[];
  g5Cards: Array<{ id: number; pair: number; label: string }>;
  g6Target: number;
  g6Balloons: number[];
  g7Target: number;
  g7Bays: number[];
  g8Target: number;
  g8TensOpts: number[];
  g8OnesOpts: number[];
  g9Target: number;
  g10Grid: number[];
  g10Targets: number[];
}

function createRandomizedPlaytimeSession(): PlaytimeSessionData {
  // Progressive difficulty from 21 to 50
  const g1Target = randInt(21, 30);
  const g1Houses = uniqueNumbers(4, 21, 35, [g1Target]);

  const g2Target = randInt(22, 38);

  const g3Start = randInt(25, 44);
  const g3Seq = [g3Start, g3Start + 1, g3Start + 2, g3Start + 3];
  const g3Mixed = shuffle(g3Seq);

  const g4Start = randInt(24, 46);
  const g4Seq = [g4Start, g4Start + 1, g4Start + 2, g4Start + 3];
  const g4MissingIdx = randInt(0, 3);
  const g4Answer = g4Seq[g4MissingIdx];
  const g4Options = uniqueNumbers(4, Math.max(21, g4Answer - 4), Math.min(50, g4Answer + 4), [g4Answer]);

  const [mA, mB] = uniqueNumbers(2, 22, 49);
  const g5Cards = shuffle([
    { id: 0, pair: mA, label: String(mA) },
    { id: 1, pair: mA, label: numberToWords(mA) },
    { id: 2, pair: mB, label: String(mB) },
    { id: 3, pair: mB, label: numberToWords(mB) },
  ]);

  const g6Target = randInt(28, 48);
  const g6Balloons = uniqueNumbers(4, 22, 50, [g6Target]);

  const g7Target = randInt(31, 50);
  const g7Bays = uniqueNumbers(4, 25, 50, [g7Target]);

  const g8Tens = randInt(2, 4) * 10;
  const g8Ones = randInt(1, 9);
  const g8Target = g8Tens + g8Ones;
  const g8TensOpts = shuffle([20, 30, 40]);
  const g8OnesOpts = uniqueNumbers(3, 1, 9, [g8Ones]);

  const g9Target = randInt(32, 49);

  const g10Grid = uniqueNumbers(9, 21, 50);
  const g10Targets = shuffle(g10Grid).slice(0, 3);

  return {
    g1Target,
    g1Houses,
    g2Target,
    g3Start,
    g3Mixed,
    g4Seq,
    g4MissingIdx,
    g4Options,
    g5Cards,
    g6Target,
    g6Balloons,
    g7Target,
    g7Bays,
    g8Target,
    g8TensOpts,
    g8OnesOpts,
    g9Target,
    g10Grid,
    g10Targets,
  };
}

function makePlaque(text: string, borderHex: string): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext("2d")!;
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, 256, 256);
  ctx.strokeStyle = borderHex;
  ctx.lineWidth = 22;
  ctx.strokeRect(11, 11, 234, 234);
  ctx.fillStyle = "#0f172a";
  ctx.font = "900 124px system-ui, -apple-system, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(text, 128, 134);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

// ---- 3D NUMBER DISCOVERY TOWN CANVAS ----
type TownSceneMode = "tens_ones" | "street" | "balloons" | "parking";

const DiscoveryTown3DCanvas: React.FC<{
  mode: TownSceneMode;
  tens?: number;
  ones?: number;
  featuredNumber?: number;
  items?: number[];
  highlightedVal?: number | null;
  carLaneIndex?: number;
  carParked?: boolean;
  onTapVal?: (val: number) => void;
}> = ({
  mode,
  tens = 2,
  ones = 3,
  featuredNumber = 23,
  items = [],
  highlightedVal = null,
  carLaneIndex = 0,
  carParked = false,
  onTapVal,
}) => {
  const mountRef = useRef<HTMLDivElement>(null);
  const stateRef = useRef({ highlightedVal, carLaneIndex, carParked, onTapVal });
  stateRef.current = { highlightedVal, carLaneIndex, carParked, onTapVal };

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const w = container.clientWidth || 720;
    const h = container.clientHeight || 320;
    const asp = w / h;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(mode === "balloons" ? 0xbae6fd : 0xdbeafe);

    const z = asp < 1.35 ? 10.6 * (1.35 / Math.max(0.75, asp)) : 9.2;
    const camera = new THREE.PerspectiveCamera(40, asp, 0.1, 80);
    camera.position.set(0, 3.6, z);
    camera.lookAt(0, 0.9, 0);

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(w, h);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(renderer.domElement);

    scene.add(new THREE.HemisphereLight(0xffffff, 0x86efac, 0.9));
    const sun = new THREE.DirectionalLight(0xfffbeb, 1.25);
    sun.position.set(7, 13, 9);
    sun.castShadow = true;
    scene.add(sun);

    const ground = new THREE.Mesh(
      new THREE.PlaneGeometry(46, 30),
      new THREE.MeshStandardMaterial({
        color: mode === "parking" ? 0x94a3b8 : 0x86efac,
        roughness: 0.9,
      })
    );
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    scene.add(ground);

    const interactive: Array<{ val: number; group: THREE.Group }> = [];
    let carMesh: THREE.Group | null = null;
    const bayPositions: number[] = [];

    if (mode === "tens_ones") {
      const board = new THREE.Group();
      const frame = new THREE.Mesh(
        new THREE.BoxGeometry(1.7, 1.7, 0.25),
        new THREE.MeshStandardMaterial({ color: 0x0ea5e9, roughness: 0.35 })
      );
      frame.position.y = 1.2;
      frame.castShadow = true;
      board.add(frame);
      const plaque = new THREE.Mesh(
        new THREE.PlaneGeometry(1.48, 1.48),
        new THREE.MeshBasicMaterial({ map: makePlaque(String(featuredNumber), "#0ea5e9") })
      );
      plaque.position.set(0, 1.2, 0.14);
      board.add(plaque);
      board.position.set(-2.6, 0, 0.2);
      scene.add(board);

      const tenMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.35 });
      for (let t = 0; t < tens; t++) {
        const rod = new THREE.Mesh(new THREE.BoxGeometry(0.38, 2.2, 0.38), tenMat);
        rod.position.set(-0.6 + t * 0.62, 1.1, 0);
        rod.castShadow = true;
        scene.add(rod);
      }

      const oneMat = new THREE.MeshStandardMaterial({ color: 0x3b82f6, roughness: 0.35 });
      for (let o = 0; o < ones; o++) {
        const col = o % 3;
        const row = Math.floor(o / 3);
        const cube = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.32, 0.32), oneMat);
        cube.position.set(2.35 + col * 0.44, 0.16 + row * 0.38, 0.15);
        cube.castShadow = true;
        scene.add(cube);
      }
    } else if (mode === "street") {
      const road = new THREE.Mesh(
        new THREE.BoxGeometry(20, 0.06, 2.2),
        new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.9 })
      );
      road.position.set(0, 0.03, 1.8);
      scene.add(road);

      const spacing = 2.3;
      const startX = -((items.length - 1) * spacing) / 2;
      items.forEach((num, idx) => {
        const hGroup = new THREE.Group();
        const colHex = TOWN_COLORS[idx % TOWN_COLORS.length];
        const walls = new THREE.Mesh(
          new THREE.BoxGeometry(1.55, 1.45, 1.25),
          new THREE.MeshStandardMaterial({ color: new THREE.Color(colHex), roughness: 0.45 })
        );
        walls.position.y = 0.725;
        walls.castShadow = true;
        hGroup.add(walls);

        const roof = new THREE.Mesh(
          new THREE.ConeGeometry(1.2, 0.85, 4),
          new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.65 })
        );
        roof.rotation.y = Math.PI / 4;
        roof.position.y = 1.88;
        roof.castShadow = true;
        hGroup.add(roof);

        const plaque = new THREE.Mesh(
          new THREE.PlaneGeometry(0.95, 0.95),
          new THREE.MeshBasicMaterial({ map: makePlaque(String(num), colHex) })
        );
        plaque.position.set(0, 0.85, 0.64);
        hGroup.add(plaque);

        hGroup.position.set(startX + idx * spacing, 0, -0.2);
        scene.add(hGroup);
        interactive.push({ val: num, group: hGroup });
      });
    } else if (mode === "balloons") {
      const spacing = 2.1;
      const startX = -((items.length - 1) * spacing) / 2;
      items.forEach((num, idx) => {
        const bGroup = new THREE.Group();
        const colHex = TOWN_COLORS[idx % TOWN_COLORS.length];
        const bal = new THREE.Mesh(
          new THREE.SphereGeometry(0.62, 20, 20),
          new THREE.MeshPhysicalMaterial({ color: new THREE.Color(colHex), roughness: 0.15, clearcoat: 0.7 })
        );
        bal.scale.set(0.95, 1.12, 0.95);
        bal.position.y = 1.65;
        bal.castShadow = true;
        bGroup.add(bal);

        const plaque = new THREE.Mesh(
          new THREE.PlaneGeometry(0.75, 0.75),
          new THREE.MeshBasicMaterial({ map: makePlaque(String(num), colHex) })
        );
        plaque.position.set(0, 1.65, 0.62);
        bGroup.add(plaque);

        const str = new THREE.Mesh(
          new THREE.CylinderGeometry(0.015, 0.015, 1.0, 8),
          new THREE.MeshStandardMaterial({ color: 0x64748b })
        );
        str.position.y = 0.55;
        bGroup.add(str);

        bGroup.position.set(startX + idx * spacing, 0, 0);
        scene.add(bGroup);
        interactive.push({ val: num, group: bGroup });
      });
    } else if (mode === "parking") {
      const spacing = 2.15;
      const startX = -((items.length - 1) * spacing) / 2;
      items.forEach((num, idx) => {
        const bx = startX + idx * spacing;
        bayPositions.push(bx);
        const bayGroup = new THREE.Group();
        const pad = new THREE.Mesh(
          new THREE.BoxGeometry(1.75, 0.06, 2.2),
          new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.85 })
        );
        pad.position.y = 0.03;
        bayGroup.add(pad);

        const sign = new THREE.Mesh(
          new THREE.PlaneGeometry(1.0, 1.0),
          new THREE.MeshBasicMaterial({ map: makePlaque(String(num), "#0ea5e9") })
        );
        sign.position.set(0, 1.05, -1.05);
        bayGroup.add(sign);

        bayGroup.position.set(bx, 0, -0.4);
        scene.add(bayGroup);
        interactive.push({ val: num, group: bayGroup });
      });

      carMesh = new THREE.Group();
      const body = new THREE.Mesh(
        new THREE.BoxGeometry(0.95, 0.38, 1.45),
        new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.25 })
      );
      body.position.y = 0.34;
      body.castShadow = true;
      carMesh.add(body);
      const cab = new THREE.Mesh(
        new THREE.BoxGeometry(0.78, 0.3, 0.72),
        new THREE.MeshStandardMaterial({ color: 0xbae6fd, roughness: 0.15 })
      );
      cab.position.set(0, 0.65, -0.05);
      carMesh.add(cab);
      carMesh.position.set(bayPositions[0] ?? 0, 0, 2.1);
      scene.add(carMesh);
    }

    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    const onPointerDown = (e: PointerEvent) => {
      if (!stateRef.current.onTapVal) return;
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      for (const it of interactive) {
        if (raycaster.intersectObject(it.group, true).length > 0) {
          stateRef.current.onTapVal(it.val);
          return;
        }
      }
    };
    renderer.domElement.addEventListener("pointerdown", onPointerDown);

    const onResize = () => {
      if (!container) return;
      const nw = container.clientWidth || 720;
      const nh = container.clientHeight || 320;
      camera.aspect = nw / nh;
      camera.updateProjectionMatrix();
      renderer.setSize(nw, nh);
    };
    window.addEventListener("resize", onResize);

    let raf = 0;
    const clock = new THREE.Clock();
    const animate = () => {
      raf = requestAnimationFrame(animate);
      const t = clock.getElapsedTime();

      interactive.forEach((it, idx) => {
        const isHi = stateRef.current.highlightedVal === it.val;
        if (mode === "balloons") {
          const targetY = isHi ? 3.5 : Math.sin(t * 2.4 + idx) * 0.14;
          it.group.position.y += (targetY - it.group.position.y) * 0.12;
          if (isHi) it.group.scale.lerp(new THREE.Vector3(0.01, 0.01, 0.01), 0.15);
        } else {
          const targetY = isHi ? 0.22 + Math.sin(t * 6) * 0.05 : 0;
          it.group.position.y += (targetY - it.group.position.y) * 0.15;
        }
      });

      if (carMesh && bayPositions[stateRef.current.carLaneIndex] !== undefined) {
        const targetX = bayPositions[stateRef.current.carLaneIndex];
        const targetZ = stateRef.current.carParked ? -0.2 : 2.1;
        carMesh.position.lerp(new THREE.Vector3(targetX, 0, targetZ), 0.12);
      }

      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", onResize);
      renderer.domElement.removeEventListener("pointerdown", onPointerDown);
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [mode, tens, ones, featuredNumber, items.join(",")]);

  return (
    <div
      ref={mountRef}
      className="w-full h-[250px] sm:h-[310px] rounded-3xl overflow-hidden border-2 border-sky-200 shadow-inner bg-sky-50 cursor-pointer"
    />
  );
};

// ---- PLAY & LEARN TABS (5 Guided Activities) ----
type PlayLearnTab = "meet" | "street" | "build" | "train" | "listen";

interface Props {
  chapter: ChapterDefinition;
  onBack: () => void;
  onCompleteChapter: (scorePct: number) => void;
  onNextChapter?: () => void;
}

export const LkgCh3Numbers50Player: React.FC<Props> = ({
  chapter,
  onBack,
  onCompleteChapter,
  onNextChapter,
}) => {
  const [section, setSection] = useState<SectionId>("discover");
  const [muted, setMuted] = useState(false);

  // ---- SECTION 1: DISCOVER ----
  const [discGroup, setDiscGroup] = useState<RangeGroupIdx>(0);
  const [discNum, setDiscNum] = useState<number>(23);

  // ---- SECTION 2: PLAY & LEARN ----
  const [plTab, setPlTab] = useState<PlayLearnTab>("meet");
  const [plBuildTens, setPlBuildTens] = useState(0);
  const [plBuildOnes, setPlBuildOnes] = useState(0);
  const [plTrainPlaced, setPlTrainPlaced] = useState<number[]>([]);
  const [plHighlight, setPlHighlight] = useState<number | null>(null);
  const [plFeedback, setPlFeedback] = useState("");

  // ---- SECTION 3: PLAYTIME (10 Randomized Games with 10 Distinct Mechanics) ----
  const [sessionSeed, setSessionSeed] = useState(0);
  const ptData = useMemo(() => createRandomizedPlaytimeSession(), [sessionSeed]);

  const [ptIdx, setPtIdx] = useState(0);
  const [ptSolved, setPtSolved] = useState(false);
  const [ptFeedback, setPtFeedback] = useState("");
  const [ptCorrectFirst, setPtCorrectFirst] = useState(0);
  const [ptHadMistake, setPtHadMistake] = useState(false);
  const [ptStartTime, setPtStartTime] = useState(() => Date.now());
  const [earnedStars, setEarnedStars] = useState(0);
  const [finalAccuracy, setFinalAccuracy] = useState(0);
  const [gamesCompletedCount, setGamesCompletedCount] = useState(
    () => getCompletedGameIdsForChapter(chapter.id).length
  );

  // Persist individual Playtime game completion immediately when solved
  useEffect(() => {
    if (section === "playtime" && ptSolved) {
      const updated = recordGameCompletion({
        classId: "lkg",
        chapterId: chapter.id,
        gameId: `game-${ptIdx + 1}`,
        scorePct: ptHadMistake ? 75 : 100,
        correctAnswers: 1,
        incorrectAnswers: ptHadMistake ? 1 : 0,
        totalGamesInChapter: 10,
      });
      const doneCount = Object.values(updated.gameRecords || {}).filter(
        (g) => g.chapterId === chapter.id && g.status === "COMPLETED"
      ).length;
      setGamesCompletedCount(doneCount);
    }
  }, [section, ptSolved, ptIdx, ptHadMistake, chapter.id]);

  // Per-game interactive states
  const [ptHighlight, setPtHighlight] = useState<number | null>(null);
  const [ptTens, setPtTens] = useState(0);
  const [ptOnes, setPtOnes] = useState(0);
  const [ptTrainOrder, setPtTrainOrder] = useState<number[]>([]);
  const [ptCarLane, setPtCarLane] = useState(0);
  const [ptCarParked, setPtCarParked] = useState(false);
  const [memFlipped, setMemFlipped] = useState<number[]>([]);
  const [memMatched, setMemMatched] = useState<number[]>([]);
  const [puzTens, setPuzTens] = useState<number | null>(null);
  const [puzOnes, setPuzOnes] = useState<number | null>(null);
  const [bingoMarked, setBingoMarked] = useState<number[]>([]);

  const say = useCallback(
    (text: string) => {
      speakNursery(text, muted);
    },
    [muted]
  );

  useEffect(() => {
    return () => cancelSpeech();
  }, []);

  const getPtTitle = (idx: number): string => {
    switch (idx) {
      case 0:
        return `1. Number Treasure Hunt: Find House #${ptData.g1Target} on Number Street!`;
      case 1:
        return `2. Build My Number: Build ${ptData.g2Target} using Tens rods & Ones cubes!`;
      case 2:
        return `3. Number Train: Drag or tap carriages ${ptData.g3Start}–${ptData.g3Start + 3} in order!`;
      case 3:
        return "4. Missing Number Bridge: Fill the missing stone in the sequence!";
      case 4:
        return "5. Number Memory Flip: Flip cards to match numbers with their names!";
      case 5:
        return `6. Number Balloon Pop: Pop the 3D balloon showing ${ptData.g6Target}!`;
      case 6:
        return `7. Number Parking: Steer the red car and park in Bay #${ptData.g7Target}!`;
      case 7:
        return `8. Number Puzzle: Drag or tap Tens & Ones pieces to assemble ${ptData.g8Target}!`;
      case 8:
        return `9. Tens and Ones Shop: Pack ${Math.floor(ptData.g9Target / 10)} Tens and ${ptData.g9Target % 10} Ones to make ${ptData.g9Target}!`;
      default:
        return `10. Number Bingo: Mark ${ptData.g10Targets.join(", ")} on the Bingo board!`;
    }
  };

  const getPtVoice = (idx: number): string => {
    switch (idx) {
      case 0:
        return `Number Treasure Hunt! Find house number ${numberToWords(ptData.g1Target)} on Number Street!`;
      case 1:
        return `Build My Number! Add ${numberToWords(Math.floor(ptData.g2Target / 10))} tens and ${numberToWords(ptData.g2Target % 10)} ones to build ${numberToWords(ptData.g2Target)}!`;
      case 2:
        return `Number Train! Drag or tap the carriages in order from ${numberToWords(ptData.g3Start)} to ${numberToWords(ptData.g3Start + 3)}!`;
      case 3:
        return "Missing Number Bridge! Look at the sequence and choose the missing number!";
      case 4:
        return "Number Memory Flip! Flip two cards to match each number with its spoken name!";
      case 5:
        return `Number Balloon Pop! Pop the balloon showing ${numberToWords(ptData.g6Target)}!`;
      case 6:
        return `Number Parking! Use the left and right buttons to steer the car to bay ${numberToWords(ptData.g7Target)}, then tap Park Here!`;
      case 7:
        return `Number Puzzle! Drag or tap the tens piece and ones piece to assemble ${numberToWords(ptData.g8Target)}!`;
      case 8:
        return `Tens and Ones Shop! Pack ${numberToWords(Math.floor(ptData.g9Target / 10))} tens and ${numberToWords(ptData.g9Target % 10)} ones to make ${numberToWords(ptData.g9Target)}!`;
      default:
        return `Number Bingo! Mark ${ptData.g10Targets.map(numberToWords).join(", ")} on the bingo board!`;
    }
  };

  useEffect(() => {
    if (section === "discover") {
      say("Welcome to Number Discovery Town! Let's explore numbers 21–50 in small groups and see their tens and ones!");
    } else if (section === "play_learn") {
      say("Let's play and learn! Explore the five guided activities from 21–50.");
    } else if (section === "playtime") {
      say(getPtVoice(ptIdx));
    } else if (section === "my_stars") {
      announceMyStars(earnedStars, chapter.title, muted);
    }
  }, [section]);

  const finishPt = (gameId: string, firstTry: boolean) => {
    logActivityAttempt({
      chapterId: chapter.id,
      conceptId: "lkg-numbers-21-50",
      activityId: gameId,
      stage: "quiz",
      correct: firstTry,
      attempts: firstTry ? 1 : 2,
      hintsUsed: 0,
      timeSpentMs: Date.now() - ptStartTime,
    });
    if (firstTry) setPtCorrectFirst((c) => c + 1);
    setPtSolved(true);
  };

  const resetPtGameState = () => {
    setPtSolved(false);
    setPtFeedback("");
    setPtHadMistake(false);
    setPtHighlight(null);
    setPtTens(0);
    setPtOnes(0);
    setPtTrainOrder([]);
    setPtCarLane(0);
    setPtCarParked(false);
    setMemFlipped([]);
    setMemMatched([]);
    setPuzTens(null);
    setPuzOnes(null);
    setBingoMarked([]);
    setPtStartTime(Date.now());
  };

  const handleNextPt = () => {
    playClick();
    if (ptIdx + 1 < 10) {
      const next = ptIdx + 1;
      setPtIdx(next);
      resetPtGameState();
      say(getPtVoice(next));
    } else {
      const scorePct = Math.round((ptCorrectFirst / 10) * 100);
      const stars =
        scorePct >= 90 ? 5 : scorePct >= 75 ? 4 : scorePct >= 55 ? 3 : scorePct >= 35 ? 2 : 1;
      setFinalAccuracy(scorePct);
      setEarnedStars(stars);
      setGamesCompletedCount(10);
      recordAssessmentCompletion(chapter.id, "lkg-numbers-21-50", ptCorrectFirst, 10, stars);
      onCompleteChapter(scorePct);
      setSection("my_stars");
    }
  };

  const handleTrainPick = (num: number) => {
    if (ptSolved || ptTrainOrder.includes(num)) return;
    const exp = ptData.g3Start + ptTrainOrder.length;
    if (num === exp) {
      playPop();
      const next = [...ptTrainOrder, num];
      setPtTrainOrder(next);
      if (next.length === 4) {
        playSuccess();
        setPtFeedback(`Great! ${ptData.g3Start}–${ptData.g3Start + 3} are in order!`);
        say(`Great! ${numberToWords(ptData.g3Start)} to ${numberToWords(ptData.g3Start + 3)} in order!`);
        finishPt("lkg3-pt-3-train", !ptHadMistake);
      }
    } else {
      playError();
      setPtHadMistake(true);
      setPtFeedback(`Find ${exp} next!`);
      say(`Find ${numberToWords(exp)} next!`);
    }
  };

  const handleMemFlip = (idx: number) => {
    if (ptSolved || memMatched.includes(idx) || memFlipped.includes(idx) || memFlipped.length >= 2) return;
    playPop();
    const next = [...memFlipped, idx];
    setMemFlipped(next);
    if (next.length === 2) {
      const a = ptData.g5Cards[next[0]];
      const b = ptData.g5Cards[next[1]];
      if (a.pair === b.pair) {
        playSuccess();
        const newMatched = [...memMatched, next[0], next[1]];
        setMemMatched(newMatched);
        setMemFlipped([]);
        say(`Matched ${numberToWords(a.pair)}!`);
        if (newMatched.length === ptData.g5Cards.length) {
          setPtFeedback("Wonderful! You matched all the memory cards!");
          finishPt("lkg3-pt-5-memory", !ptHadMistake);
        }
      } else {
        playError();
        setPtHadMistake(true);
        window.setTimeout(() => setMemFlipped([]), 800);
      }
    }
  };

  const handlePuzzleAssemble = (tensVal: number | null, onesVal: number | null) => {
    setPuzTens(tensVal);
    setPuzOnes(onesVal);
    if (tensVal !== null && onesVal !== null) {
      if (tensVal + onesVal === ptData.g8Target) {
        playSuccess();
        setPtFeedback(`Puzzle complete! ${tensVal} + ${onesVal} = ${ptData.g8Target}!`);
        say(`Puzzle complete! ${numberToWords(ptData.g8Target)}!`);
        finishPt("lkg3-pt-8-puzzle", !ptHadMistake);
      } else {
        playError();
        setPtHadMistake(true);
        setPtFeedback(`${tensVal} + ${onesVal} = ${tensVal + onesVal}. Try making ${ptData.g8Target}!`);
        say(`Try again to make ${numberToWords(ptData.g8Target)}!`);
      }
    }
  };

  const handleBingoTap = (num: number) => {
    if (ptSolved || bingoMarked.includes(num)) return;
    if (ptData.g10Targets.includes(num)) {
      playPop();
      const next = [...bingoMarked, num];
      setBingoMarked(next);
      if (next.length === ptData.g10Targets.length) {
        playSuccess();
        setPtFeedback(`BINGO! You marked ${ptData.g10Targets.join(", ")}!`);
        say("Bingo! Wonderful listening!");
        finishPt("lkg3-pt-10-bingo", !ptHadMistake);
      } else {
        say(`Marked ${numberToWords(num)}!`);
      }
    } else {
      playError();
      setPtHadMistake(true);
      setPtFeedback(`Look for ${ptData.g10Targets.join(", ")} on the Bingo board!`);
      say("Try again! Listen for the called numbers.");
    }
  };

  const handleReplay = () => {
    playClick();
    setSessionSeed((s) => s + 1); // Generate fresh randomized questions on replay!
    setDiscGroup(0);
    setDiscNum(23);
    setPlTab("meet");
    setPlFeedback("");
    setPtIdx(0);
    setPtCorrectFirst(0);
    resetPtGameState();
    setSection("discover");
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-sky-50 via-white to-indigo-50/40 pb-16">
      <div className="max-w-4xl mx-auto px-3 sm:px-6 pt-4">
        {/* Top Bar */}
        <div className="flex items-center justify-between gap-2 mb-4">
          <button
            onClick={() => {
              cancelSpeech();
              playClick();
              onBack();
            }}
            className="px-3.5 py-2 rounded-2xl bg-white hover:bg-slate-100 border border-slate-200 text-slate-800 font-black text-xs flex items-center gap-1.5 shadow-2xs cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>LKG Chapters</span>
          </button>

          <div className="flex items-center gap-2">
            <span className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-sky-100 text-sky-800 font-black text-xs">
              <Sparkles className="w-3.5 h-3.5" />
              LKG Ch 3: Numbers 21–50
            </span>
            <button
              onClick={() => {
                playClick();
                if (!muted) cancelSpeech();
                setMuted((m) => !m);
              }}
              className="p-2.5 rounded-2xl bg-white border border-slate-200 text-slate-700 hover:bg-slate-100 shadow-2xs cursor-pointer"
              aria-label={muted ? "Unmute voice" : "Mute voice"}
            >
              {muted ? <VolumeX className="w-4 h-4 text-rose-500" /> : <Volume2 className="w-4 h-4 text-sky-600" />}
            </button>
          </div>
        </div>

        {/* 4-Section Navigation */}
        <div className="grid grid-cols-4 gap-1.5 sm:gap-2 mb-5 bg-white p-1.5 rounded-2xl border border-slate-200 shadow-2xs">
          {SECTIONS.map((s) => {
            const active = section === s.id;
            return (
              <button
                key={s.id}
                onClick={() => {
                  playClick();
                  setSection(s.id);
                }}
                className={`py-2 px-1.5 sm:px-3 rounded-xl font-black text-[11px] sm:text-xs transition-all cursor-pointer ${
                  active
                    ? "bg-sky-600 text-white shadow-sm"
                    : "text-slate-600 hover:bg-slate-100"
                }`}
              >
                {s.label}
              </button>
            );
          })}
        </div>

        {/* ==================== SECTION 1: DISCOVER ==================== */}
        {section === "discover" && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white rounded-3xl border border-slate-200 shadow-sm p-4 sm:p-6 space-y-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-xl sm:text-2xl font-black text-slate-900">
                  Number Discovery Town (21–50)
                </h2>
                <p className="text-sm text-slate-600 font-semibold">
                  Explore numbers in small groups and see how Tens rods and Ones cubes build each number!
                </p>
              </div>
              <div className="flex gap-1.5">
                {RANGE_GROUPS.map((g, i) => (
                  <button
                    key={g.label}
                    onClick={() => {
                      playClick();
                      setDiscGroup(i as RangeGroupIdx);
                      setDiscNum(g.nums[0]);
                      say(`Let's explore ${g.label}! This is ${numberToWords(g.nums[0])}.`);
                    }}
                    className={`px-3 py-1.5 rounded-xl font-black text-xs cursor-pointer border-2 ${
                      discGroup === i
                        ? "bg-sky-600 text-white border-sky-700"
                        : "bg-slate-50 text-slate-700 border-slate-200"
                    }`}
                  >
                    {g.label}
                  </button>
                ))}
              </div>
            </div>

            <NurseryGuidanceBanner
              kind="tap"
              instruction="Tap any number below to hear its name and see its Tens rods and Ones cubes!"
              onReplayVoice={() => {
                const t = Math.floor(discNum / 10);
                const o = discNum % 10;
                say(
                  `${numberToWords(discNum)} has ${numberToWords(t)} tens and ${numberToWords(o)} ones!`
                );
              }}
            />

            <DiscoveryTown3DCanvas
              mode="tens_ones"
              featuredNumber={discNum}
              tens={Math.floor(discNum / 10)}
              ones={discNum % 10}
            />

            <div className="text-center font-black text-base text-sky-900 bg-sky-50 py-2.5 rounded-2xl">
              {discNum} (<span className="capitalize">{numberToWords(discNum)}</span>) ={" "}
              <span className="text-amber-600">{Math.floor(discNum / 10)} Tens</span> +{" "}
              <span className="text-blue-600">{discNum % 10} Ones</span>
            </div>

            <div className="grid grid-cols-5 gap-2">
              {RANGE_GROUPS[discGroup].nums.map((n) => (
                <button
                  key={n}
                  onClick={() => {
                    playPop();
                    setDiscNum(n);
                    const t = Math.floor(n / 10);
                    const o = n % 10;
                    say(
                      `This is ${numberToWords(n)}! ${numberToWords(t)} tens and ${numberToWords(o)} ones!`
                    );
                  }}
                  className={`py-2.5 rounded-2xl font-black text-lg border-2 cursor-pointer transition-all ${
                    discNum === n
                      ? "bg-sky-600 text-white border-slate-900 scale-105 shadow-md"
                      : "bg-slate-50 text-slate-800 border-slate-200 hover:bg-slate-100"
                  }`}
                >
                  {n}
                </button>
              ))}
            </div>

            <div className="flex justify-end pt-2">
              <button
                onClick={() => {
                  playClick();
                  setSection("play_learn");
                }}
                className="px-6 py-3 rounded-2xl bg-sky-600 hover:bg-sky-700 text-white font-black text-sm flex items-center gap-2 shadow-sm cursor-pointer"
              >
                <span>Next: Play & Learn</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </motion.div>
        )}

        {/* ==================== SECTION 2: PLAY & LEARN (5 ACTIVITIES) ==================== */}
        {section === "play_learn" && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white rounded-3xl border border-slate-200 shadow-sm p-4 sm:p-6 space-y-4"
          >
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-1.5">
              {(
                [
                  { id: "meet", label: "1. Meet 21–50" },
                  { id: "street", label: "2. Number Street" },
                  { id: "build", label: "3. Build 36" },
                  { id: "train", label: "4. Number Train" },
                  { id: "listen", label: "5. Listen & Find" },
                ] as Array<{ id: PlayLearnTab; label: string }>
              ).map((t) => (
                <button
                  key={t.id}
                  onClick={() => {
                    playClick();
                    setPlTab(t.id);
                    setPlFeedback("");
                    setPlHighlight(null);
                    if (t.id === "street") say("Find house number thirty-four on Number Street!");
                    else if (t.id === "build") {
                      setPlBuildTens(0);
                      setPlBuildOnes(0);
                      say("Build number thirty-six using three tens and six ones!");
                    } else if (t.id === "train") {
                      setPlTrainPlaced([]);
                      say("Arrange the train carriages in order from thirty-one to thirty-four!");
                    } else if (t.id === "listen") say("Listen and find number forty-two!");
                    else say("Tap any number card to hear its name!");
                  }}
                  className={`py-2 px-2 rounded-2xl font-black text-[11px] transition-all cursor-pointer border-2 ${
                    plTab === t.id
                      ? "bg-amber-400 border-amber-500 text-slate-950 shadow-sm"
                      : "bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100"
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            {plTab === "meet" && (
              <>
                <NurseryGuidanceBanner
                  kind="tap"
                  instruction="Tap any number card below to hear its name!"
                  onReplayVoice={() => say("Tap any number card to hear its name!")}
                />
                <div className="grid grid-cols-5 gap-2">
                  {[21, 25, 29, 32, 36, 39, 41, 44, 47, 50].map((n) => (
                    <button
                      key={n}
                      onClick={() => {
                        playPop();
                        setPlFeedback(`${n} — ${numberToWords(n)}!`);
                        say(`Number ${numberToWords(n)}!`);
                      }}
                      className="py-4 rounded-2xl bg-sky-100 hover:bg-sky-200 text-sky-900 font-black text-xl cursor-pointer"
                    >
                      {n}
                    </button>
                  ))}
                </div>
              </>
            )}

            {plTab === "street" && (
              <>
                <NurseryGuidanceBanner
                  kind="select"
                  instruction="Tap House #34 on Number Street!"
                  onReplayVoice={() => say("Tap house number thirty-four on Number Street!")}
                />
                <DiscoveryTown3DCanvas
                  mode="street"
                  items={[22, 27, 34, 45]}
                  highlightedVal={plHighlight}
                  onTapVal={(v) => {
                    if (v === 34) {
                      playSuccess();
                      setPlHighlight(34);
                      setPlFeedback("Wonderful! You found House #34!");
                      say("Wonderful! You found house thirty-four!");
                    } else {
                      playError();
                      setPlFeedback(`That is House #${v}. Look for House #34!`);
                      say(`That is ${numberToWords(v)}. Look for thirty-four!`);
                    }
                  }}
                />
              </>
            )}

            {plTab === "build" && (
              <>
                <NurseryGuidanceBanner
                  kind="tap"
                  instruction="Add 3 Tens rods and 6 Ones cubes to build 36!"
                  onReplayVoice={() => say("Add three tens and six ones to build thirty-six!")}
                />
                <DiscoveryTown3DCanvas
                  mode="tens_ones"
                  featuredNumber={plBuildTens * 10 + plBuildOnes}
                  tens={plBuildTens}
                  ones={plBuildOnes}
                />
                <div className="flex justify-center gap-3 flex-wrap">
                  <button
                    onClick={() => {
                      playPop();
                      const nt = Math.min(5, plBuildTens + 1);
                      setPlBuildTens(nt);
                      const val = nt * 10 + plBuildOnes;
                      if (val === 36) {
                        playSuccess();
                        setPlFeedback("Awesome! 3 Tens + 6 Ones = 36!");
                        say("Awesome! You built thirty-six!");
                      }
                    }}
                    className="px-5 py-3 rounded-2xl bg-amber-500 text-white font-black text-sm flex items-center gap-1.5 cursor-pointer"
                  >
                    <Plus className="w-4 h-4" /> +1 Ten ({plBuildTens})
                  </button>
                  <button
                    onClick={() => {
                      playPop();
                      const no = Math.min(9, plBuildOnes + 1);
                      setPlBuildOnes(no);
                      const val = plBuildTens * 10 + no;
                      if (val === 36) {
                        playSuccess();
                        setPlFeedback("Awesome! 3 Tens + 6 Ones = 36!");
                        say("Awesome! You built thirty-six!");
                      }
                    }}
                    className="px-5 py-3 rounded-2xl bg-blue-600 text-white font-black text-sm flex items-center gap-1.5 cursor-pointer"
                  >
                    <Plus className="w-4 h-4" /> +1 One ({plBuildOnes})
                  </button>
                  <button
                    onClick={() => {
                      playClick();
                      setPlBuildTens(0);
                      setPlBuildOnes(0);
                      setPlFeedback("");
                    }}
                    className="px-4 py-3 rounded-2xl bg-slate-200 text-slate-800 font-black text-xs cursor-pointer"
                  >
                    Reset
                  </button>
                </div>
              </>
            )}

            {plTab === "train" && (
              <>
                <NurseryGuidanceBanner
                  kind="drag"
                  instruction="Drag or tap the mixed-up carriages in order: 31 → 32 → 33 → 34!"
                  onReplayVoice={() => say("Put thirty-one, thirty-two, thirty-three, thirty-four in order!")}
                />
                <div
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={(e) => {
                    e.preventDefault();
                    const num = Number(e.dataTransfer.getData("text/plain"));
                    const expected = 31 + plTrainPlaced.length;
                    if (num === expected) {
                      playPop();
                      const next = [...plTrainPlaced, num];
                      setPlTrainPlaced(next);
                      if (next.length === 4) {
                        playSuccess();
                        setPlFeedback("Great! 31, 32, 33, 34 are in order!");
                        say("Great! Thirty-one to thirty-four!");
                      }
                    } else if (!Number.isNaN(num)) {
                      playError();
                      setPlFeedback(`Find ${expected} next!`);
                    }
                  }}
                  className="flex justify-center gap-3 p-3 rounded-2xl bg-sky-50 border-2 border-dashed border-sky-300"
                >
                  {[0, 1, 2, 3].map((i) => (
                    <div
                      key={i}
                      className={`w-16 h-16 rounded-2xl flex items-center justify-center font-black text-2xl border-2 ${
                        plTrainPlaced[i]
                          ? "bg-emerald-500 text-white border-emerald-600"
                          : "bg-white text-slate-400 border-slate-300"
                      }`}
                    >
                      {plTrainPlaced[i] ?? "?"}
                    </div>
                  ))}
                </div>
                <div className="flex justify-center gap-3">
                  {[33, 31, 34, 32].map((num) => {
                    const used = plTrainPlaced.includes(num);
                    return (
                      <button
                        key={num}
                        disabled={used}
                        draggable={!used}
                        onDragStart={(e) => e.dataTransfer.setData("text/plain", String(num))}
                        onClick={() => {
                          const expected = 31 + plTrainPlaced.length;
                          if (num === expected) {
                            playPop();
                            const next = [...plTrainPlaced, num];
                            setPlTrainPlaced(next);
                            if (next.length === 4) {
                              playSuccess();
                              setPlFeedback("Great! 31, 32, 33, 34 are in order!");
                              say("Great! Thirty-one, thirty-two, thirty-three, thirty-four!");
                            }
                          } else {
                            playError();
                            setPlFeedback(`Find ${expected} next!`);
                            say(`Find ${numberToWords(expected)} next!`);
                          }
                        }}
                        className={`w-16 h-16 rounded-2xl font-black text-2xl cursor-pointer ${
                          used ? "bg-slate-200 text-slate-400 opacity-40" : "bg-indigo-600 text-white"
                        }`}
                      >
                        {num}
                      </button>
                    );
                  })}
                </div>
              </>
            )}

            {plTab === "listen" && (
              <>
                <NurseryGuidanceBanner
                  kind="select"
                  instruction="Listen to the spoken number and touch FORTY-TWO!"
                  onReplayVoice={() => say("Touch number forty-two!")}
                />
                <div className="flex justify-center gap-3 flex-wrap">
                  {[24, 32, 42, 48].map((opt) => (
                    <button
                      key={opt}
                      onClick={() => {
                        if (opt === 42) {
                          playSuccess();
                          setPlFeedback("Wonderful! 42 is forty-two!");
                          say("Wonderful! Forty-two!");
                        } else {
                          playError();
                          setPlFeedback("Good try! Listen for forty-two.");
                          say("Try again! Find forty-two.");
                        }
                      }}
                      className="w-20 h-20 rounded-2xl bg-sky-600 text-white font-black text-3xl shadow-md cursor-pointer"
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              </>
            )}

            {plFeedback && (
              <div className="text-center font-black text-sm sm:text-base text-sky-800 bg-sky-50 py-2.5 px-4 rounded-2xl">
                {plFeedback}
              </div>
            )}

            <div className="flex justify-end pt-2">
              <button
                onClick={() => {
                  playClick();
                  setSessionSeed((s) => s + 1);
                  setPtIdx(0);
                  setPtCorrectFirst(0);
                  resetPtGameState();
                  setSection("playtime");
                }}
                className="px-6 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-black text-sm flex items-center gap-2 shadow-sm cursor-pointer"
              >
                <span>Go to Playtime (10 Games)</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </motion.div>
        )}

        {/* ==================== SECTION 3: PLAYTIME (10 RANDOMIZED DISTINCT GAMES) ==================== */}
        {section === "playtime" && (
          <motion.div
            key={`${sessionSeed}-${ptIdx}`}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white rounded-3xl border border-slate-200 shadow-sm p-4 sm:p-6 space-y-4"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="px-3 py-1 rounded-full bg-amber-100 text-amber-800 font-black text-xs">
                Game {ptIdx + 1} of 10
              </span>
              <button
                onClick={() => say(getPtVoice(ptIdx))}
                className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-black text-xs flex items-center gap-1.5 cursor-pointer"
              >
                <Volume2 className="w-3.5 h-3.5" />
                <span>Hear Again</span>
              </button>
            </div>

            <h3 className="text-lg sm:text-xl font-black text-slate-900 text-center">
              {getPtTitle(ptIdx)}
            </h3>

            {/* GAME 1: Number Treasure Hunt (3D Street) */}
            {ptIdx === 0 && (
              <DiscoveryTown3DCanvas
                mode="street"
                items={ptData.g1Houses}
                highlightedVal={ptHighlight}
                onTapVal={(v) => {
                  if (ptSolved) return;
                  if (v === ptData.g1Target) {
                    playSuccess();
                    setPtHighlight(v);
                    setPtFeedback(`Treasure Found! House #${v}!`);
                    say(`Wonderful! You found house ${numberToWords(v)}!`);
                    finishPt("lkg3-pt-1-hunt", !ptHadMistake);
                  } else {
                    playError();
                    setPtHadMistake(true);
                    setPtFeedback(`That is House #${v}. Search for House #${ptData.g1Target}!`);
                    say(`Good try! Look for ${numberToWords(ptData.g1Target)}.`);
                  }
                }}
              />
            )}

            {/* GAME 2: Build My Number (Tens + Ones) */}
            {ptIdx === 1 && (
              <>
                <DiscoveryTown3DCanvas
                  mode="tens_ones"
                  featuredNumber={ptTens * 10 + ptOnes}
                  tens={ptTens}
                  ones={ptOnes}
                />
                <div className="flex justify-center gap-3 flex-wrap">
                  <button
                    disabled={ptSolved}
                    onClick={() => {
                      playPop();
                      const nt = Math.min(5, ptTens + 1);
                      setPtTens(nt);
                      if (nt * 10 + ptOnes === ptData.g2Target) {
                        playSuccess();
                        setPtFeedback(`Awesome! ${nt} Tens + ${ptOnes} Ones = ${ptData.g2Target}!`);
                        say(`Awesome! You built ${numberToWords(ptData.g2Target)}!`);
                        finishPt("lkg3-pt-2-build", true);
                      }
                    }}
                    className="px-5 py-3 rounded-2xl bg-amber-500 text-white font-black text-sm cursor-pointer"
                  >
                    +1 Ten ({ptTens})
                  </button>
                  <button
                    disabled={ptSolved}
                    onClick={() => {
                      playPop();
                      const no = Math.min(9, ptOnes + 1);
                      setPtOnes(no);
                      if (ptTens * 10 + no === ptData.g2Target) {
                        playSuccess();
                        setPtFeedback(`Awesome! ${ptTens} Tens + ${no} Ones = ${ptData.g2Target}!`);
                        say(`Awesome! You built ${numberToWords(ptData.g2Target)}!`);
                        finishPt("lkg3-pt-2-build", true);
                      }
                    }}
                    className="px-5 py-3 rounded-2xl bg-blue-600 text-white font-black text-sm cursor-pointer"
                  >
                    +1 One ({ptOnes})
                  </button>
                  <button
                    disabled={ptSolved}
                    onClick={() => {
                      playClick();
                      setPtTens(0);
                      setPtOnes(0);
                    }}
                    className="px-4 py-3 rounded-2xl bg-slate-200 text-slate-800 font-black text-xs cursor-pointer"
                  >
                    Reset
                  </button>
                </div>
              </>
            )}

            {/* GAME 3: Number Train (Drag or Tap to Reorder) */}
            {ptIdx === 2 && (
              <div className="space-y-3">
                <div
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={(e) => {
                    e.preventDefault();
                    const num = Number(e.dataTransfer.getData("text/plain"));
                    if (!Number.isNaN(num)) handleTrainPick(num);
                  }}
                  className="flex justify-center gap-3 p-3 rounded-2xl bg-sky-50 border-2 border-dashed border-sky-300"
                >
                  {[0, 1, 2, 3].map((i) => (
                    <div
                      key={i}
                      className={`w-16 h-16 rounded-2xl flex items-center justify-center font-black text-2xl border-2 ${
                        ptTrainOrder[i]
                          ? "bg-emerald-500 text-white border-emerald-600"
                          : "bg-white text-slate-400 border-slate-300"
                      }`}
                    >
                      {ptTrainOrder[i] ?? "?"}
                    </div>
                  ))}
                </div>
                <div className="flex justify-center gap-3">
                  {ptData.g3Mixed.map((num) => {
                    const used = ptTrainOrder.includes(num);
                    return (
                      <button
                        key={num}
                        disabled={used || ptSolved}
                        draggable={!used && !ptSolved}
                        onDragStart={(e) => e.dataTransfer.setData("text/plain", String(num))}
                        onClick={() => handleTrainPick(num)}
                        className={`w-16 h-16 rounded-2xl font-black text-2xl cursor-pointer ${
                          used ? "bg-slate-200 text-slate-400 opacity-40" : "bg-indigo-600 text-white"
                        }`}
                      >
                        {num}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* GAME 4: Missing Number Bridge (Randomized Missing Position) */}
            {ptIdx === 3 && (
              <div className="space-y-4 text-center">
                <div className="flex justify-center gap-3">
                  {ptData.g4Seq.map((val, i) => {
                    const isMiss = i === ptData.g4MissingIdx && !ptSolved;
                    return (
                      <div
                        key={i}
                        className={`w-16 h-16 rounded-2xl flex items-center justify-center font-black text-2xl border-2 ${
                          isMiss
                            ? "bg-amber-100 text-amber-700 border-amber-400"
                            : "bg-sky-100 text-sky-900 border-sky-300"
                        }`}
                      >
                        {isMiss ? "?" : val}
                      </div>
                    );
                  })}
                </div>
                <div className="flex justify-center gap-3">
                  {ptData.g4Options.map((opt) => (
                    <button
                      key={opt}
                      disabled={ptSolved}
                      onClick={() => {
                        const ans = ptData.g4Seq[ptData.g4MissingIdx];
                        if (opt === ans) {
                          playSuccess();
                          setPtFeedback(`Correct! ${ans} completes the bridge!`);
                          say(`Correct! ${numberToWords(ans)}!`);
                          finishPt("lkg3-pt-4-bridge", !ptHadMistake);
                        } else {
                          playError();
                          setPtHadMistake(true);
                          setPtFeedback("Look at the numbers next to the gap and try again!");
                        }
                      }}
                      className="w-16 h-16 rounded-2xl bg-indigo-600 text-white font-black text-2xl cursor-pointer"
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* GAME 5: Number Memory Flip */}
            {ptIdx === 4 && (
              <div className="grid grid-cols-2 gap-3 max-w-sm mx-auto">
                {ptData.g5Cards.map((card, i) => {
                  const open = memFlipped.includes(i) || memMatched.includes(i);
                  return (
                    <button
                      key={card.id}
                      onClick={() => handleMemFlip(i)}
                      className={`h-24 rounded-2xl font-black text-lg sm:text-xl border-2 cursor-pointer transition-all ${
                        memMatched.includes(i)
                          ? "bg-emerald-500 text-white border-emerald-600"
                          : open
                          ? "bg-amber-100 text-slate-900 border-amber-400"
                          : "bg-indigo-600 text-white border-indigo-700"
                      }`}
                    >
                      {open ? card.label : "?"}
                    </button>
                  );
                })}
              </div>
            )}

            {/* GAME 6: Number Balloon Pop */}
            {ptIdx === 5 && (
              <DiscoveryTown3DCanvas
                mode="balloons"
                items={ptData.g6Balloons}
                highlightedVal={ptHighlight}
                onTapVal={(v) => {
                  if (ptSolved) return;
                  if (v === ptData.g6Target) {
                    playSuccess();
                    setPtHighlight(v);
                    setPtFeedback(`Pop! You popped balloon ${v}!`);
                    say(`Pop! ${numberToWords(v)}!`);
                    finishPt("lkg3-pt-6-balloon", !ptHadMistake);
                  } else {
                    playError();
                    setPtHadMistake(true);
                    setPtFeedback(`That balloon is ${v}. Pop balloon ${ptData.g6Target}!`);
                    say(`Try again! Pop ${numberToWords(ptData.g6Target)}.`);
                  }
                }}
              />
            )}

            {/* GAME 7: Number Parking (Steer Left/Right + Park Here!) */}
            {ptIdx === 6 && (
              <>
                <DiscoveryTown3DCanvas
                  mode="parking"
                  items={ptData.g7Bays}
                  carLaneIndex={ptCarLane}
                  carParked={ptCarParked}
                  onTapVal={(v) => {
                    if (ptSolved) return;
                    const idx = ptData.g7Bays.indexOf(v);
                    if (idx >= 0) setPtCarLane(idx);
                  }}
                />
                <div className="flex items-center justify-center gap-2.5 flex-wrap">
                  <button
                    disabled={ptSolved || ptCarLane <= 0}
                    onClick={() => {
                      playClick();
                      setPtCarLane((l) => Math.max(0, l - 1));
                    }}
                    className="px-4 py-2.5 rounded-xl bg-slate-200 hover:bg-slate-300 text-slate-900 font-black text-sm flex items-center gap-1 cursor-pointer disabled:opacity-40"
                  >
                    <ChevronLeft className="w-4 h-4" /> Steer Left
                  </button>
                  <button
                    disabled={ptSolved}
                    onClick={() => {
                      const currentBay = ptData.g7Bays[ptCarLane];
                      if (currentBay === ptData.g7Target) {
                        playSuccess();
                        setPtCarParked(true);
                        setPtFeedback(`Parked! Car is in Bay #${currentBay}!`);
                        say(`Wonderful! Parked in bay ${numberToWords(currentBay)}!`);
                        finishPt("lkg3-pt-7-parking", !ptHadMistake);
                      } else {
                        playError();
                        setPtHadMistake(true);
                        setPtFeedback(`You are in front of Bay #${currentBay}. Steer to Bay #${ptData.g7Target}!`);
                        say(`Steer to bay ${numberToWords(ptData.g7Target)}!`);
                      }
                    }}
                    className="px-5 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-black text-sm flex items-center gap-1.5 shadow-sm cursor-pointer"
                  >
                    <Car className="w-4 h-4" /> Park in Bay #{ptData.g7Bays[ptCarLane]}
                  </button>
                  <button
                    disabled={ptSolved || ptCarLane >= ptData.g7Bays.length - 1}
                    onClick={() => {
                      playClick();
                      setPtCarLane((l) => Math.min(ptData.g7Bays.length - 1, l + 1));
                    }}
                    className="px-4 py-2.5 rounded-xl bg-slate-200 hover:bg-slate-300 text-slate-900 font-black text-sm flex items-center gap-1 cursor-pointer disabled:opacity-40"
                  >
                    Steer Right <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </>
            )}

            {/* GAME 8: Number Puzzle (Drag or Tap Tens + Ones Assembly) */}
            {ptIdx === 7 && (
              <div className="space-y-4 text-center">
                <div
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={(e) => {
                    e.preventDefault();
                    const raw = e.dataTransfer.getData("text/plain");
                    const [kind, valStr] = raw.split(":");
                    const val = Number(valStr);
                    if (kind === "tens") handlePuzzleAssemble(val, puzOnes);
                    else if (kind === "ones") handlePuzzleAssemble(puzTens, val);
                  }}
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-2xl bg-violet-50 border-2 border-dashed border-violet-400 font-black text-2xl text-violet-900"
                >
                  <Puzzle className="w-6 h-6" />
                  <span>{puzTens ?? "?"}</span> + <span>{puzOnes ?? "?"}</span> ={" "}
                  <span className="text-emerald-600">
                    {puzTens !== null && puzOnes !== null ? puzTens + puzOnes : ptData.g8Target}
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-4 max-w-md mx-auto">
                  <div className="space-y-2">
                    <p className="text-xs font-black text-slate-500">Drag/Tap Tens Piece:</p>
                    <div className="flex justify-center gap-2">
                      {ptData.g8TensOpts.map((t) => (
                        <button
                          key={t}
                          draggable={!ptSolved}
                          onDragStart={(e) => e.dataTransfer.setData("text/plain", `tens:${t}`)}
                          onClick={() => {
                            playPop();
                            handlePuzzleAssemble(t, puzOnes);
                          }}
                          className={`px-4 py-3 rounded-xl font-black text-lg cursor-pointer ${
                            puzTens === t ? "bg-amber-500 text-white" : "bg-slate-100 text-slate-800"
                          }`}
                        >
                          {t}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="space-y-2">
                    <p className="text-xs font-black text-slate-500">Drag/Tap Ones Piece:</p>
                    <div className="flex justify-center gap-2">
                      {ptData.g8OnesOpts.map((o) => (
                        <button
                          key={o}
                          draggable={!ptSolved}
                          onDragStart={(e) => e.dataTransfer.setData("text/plain", `ones:${o}`)}
                          onClick={() => {
                            playPop();
                            handlePuzzleAssemble(puzTens, o);
                          }}
                          className={`px-4 py-3 rounded-xl font-black text-lg cursor-pointer ${
                            puzOnes === o ? "bg-blue-600 text-white" : "bg-slate-100 text-slate-800"
                          }`}
                        >
                          {o}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* GAME 9: Tens & Ones Shop */}
            {ptIdx === 8 && (
              <>
                <DiscoveryTown3DCanvas
                  mode="tens_ones"
                  featuredNumber={ptTens * 10 + ptOnes}
                  tens={ptTens}
                  ones={ptOnes}
                />
                <div className="flex justify-center gap-3 flex-wrap">
                  <button
                    disabled={ptSolved}
                    onClick={() => {
                      playPop();
                      const nt = Math.min(5, ptTens + 1);
                      setPtTens(nt);
                      if (nt * 10 + ptOnes === ptData.g9Target) {
                        playSuccess();
                        setPtFeedback(`Shop order ready! ${nt} Tens + ${ptOnes} Ones = ${ptData.g9Target}!`);
                        say(`Wonderful! ${numberToWords(ptData.g9Target)}!`);
                        finishPt("lkg3-pt-9-shop", true);
                      }
                    }}
                    className="px-5 py-3 rounded-2xl bg-amber-500 text-white font-black text-sm cursor-pointer"
                  >
                    +1 Pack of Ten ({ptTens})
                  </button>
                  <button
                    disabled={ptSolved}
                    onClick={() => {
                      playPop();
                      const no = Math.min(9, ptOnes + 1);
                      setPtOnes(no);
                      if (ptTens * 10 + no === ptData.g9Target) {
                        playSuccess();
                        setPtFeedback(`Shop order ready! ${ptTens} Tens + ${no} Ones = ${ptData.g9Target}!`);
                        say(`Wonderful! ${numberToWords(ptData.g9Target)}!`);
                        finishPt("lkg3-pt-9-shop", true);
                      }
                    }}
                    className="px-5 py-3 rounded-2xl bg-emerald-600 text-white font-black text-sm cursor-pointer"
                  >
                    +1 Single Item ({ptOnes})
                  </button>
                  <button
                    disabled={ptSolved}
                    onClick={() => {
                      playClick();
                      setPtTens(0);
                      setPtOnes(0);
                    }}
                    className="px-4 py-3 rounded-2xl bg-slate-200 text-slate-800 font-black text-xs cursor-pointer"
                  >
                    Reset
                  </button>
                </div>
              </>
            )}

            {/* GAME 10: Number Bingo */}
            {ptIdx === 9 && (
              <div className="space-y-3 text-center">
                <p className="text-sm font-black text-indigo-700">
                  Find &amp; mark: {ptData.g10Targets.join(", ")} ({bingoMarked.length}/3 marked)
                </p>
                <div className="grid grid-cols-3 gap-2.5 max-w-xs mx-auto">
                  {ptData.g10Grid.map((num) => {
                    const marked = bingoMarked.includes(num);
                    return (
                      <button
                        key={num}
                        onClick={() => handleBingoTap(num)}
                        className={`h-16 rounded-2xl font-black text-2xl border-2 cursor-pointer transition-all ${
                          marked
                            ? "bg-emerald-500 text-white border-emerald-600 scale-95"
                            : "bg-slate-50 text-slate-900 border-slate-300 hover:bg-sky-50"
                        }`}
                      >
                        {num}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {ptFeedback && (
              <div className="text-center font-black text-sm sm:text-base text-sky-800 bg-sky-50 py-2.5 px-4 rounded-2xl">
                {ptFeedback}
              </div>
            )}

            {ptSolved && (
              <div className="flex justify-center pt-1">
                <button
                  onClick={handleNextPt}
                  className="px-7 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-black text-base flex items-center gap-2 shadow-md cursor-pointer"
                >
                  <span>{ptIdx + 1 < 10 ? "Next Game" : "See My Stars"}</span>
                  <ChevronRight className="w-5 h-5" />
                </button>
              </div>
            )}
          </motion.div>
        )}

        {/* ==================== SECTION 4: MY STARS ==================== */}
        {section === "my_stars" && (
          <LkgMyStarsPanel
            chapterId={chapter.id}
            chapterTitle={chapter.title}
            badgeTitle="Number Town Mayor!"
            discoverExplored={true}
            playLearnCompleted={plFeedback.length > 0}
            gamesCompleted={gamesCompletedCount}
            totalGames={10}
            sessionAccuracy={finalAccuracy}
            sessionStars={earnedStars}
            accentBgClass="bg-sky-600 hover:bg-sky-700"
            onReplay={handleReplay}
            onGoToPlaytime={() => setSection("playtime")}
            onNextChapter={onNextChapter}
          />
        )}
      </div>
    </div>
  );
};
