import React, { useEffect, useRef, useState, useCallback } from "react";
import * as THREE from "three";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  Volume2,
  VolumeX,
  ChevronRight,
  RotateCcw,
  Trophy,
  Star,
  CheckCircle2,
  Sparkles,
  Eye,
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
type NumberGroupIdx = 0 | 1 | 2 | 3;

const SECTIONS: Array<{ id: SectionId; label: string }> = [
  { id: "discover", label: "1. Discover" },
  { id: "play_learn", label: "2. Play & Learn" },
  { id: "playtime", label: "3. Playtime" },
  { id: "my_stars", label: "4. My Stars" },
];

const NUMBER_GROUPS: Array<{ label: string; nums: number[] }> = [
  { label: "1 – 5", nums: [1, 2, 3, 4, 5] },
  { label: "6 – 10", nums: [6, 7, 8, 9, 10] },
  { label: "11 – 15", nums: [11, 12, 13, 14, 15] },
  { label: "16 – 20", nums: [16, 17, 18, 19, 20] },
];

const SIGN_COLORS = [
  "#ef4444",
  "#f97316",
  "#eab308",
  "#22c55e",
  "#06b6d4",
  "#3b82f6",
  "#6366f1",
  "#a855f7",
  "#ec4899",
  "#14b8a6",
];

function makeSignTexture(text: string, borderHex: string): THREE.CanvasTexture {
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
  ctx.font =
    text.length > 1
      ? "900 128px system-ui, -apple-system, sans-serif"
      : "900 156px system-ui, -apple-system, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(text, 128, 134);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

// ---- 3D GARDEN ASSETS ----

function createGardenTree(): THREE.Group {
  const g = new THREE.Group();
  const trunk = new THREE.Mesh(
    new THREE.CylinderGeometry(0.22, 0.3, 1.8, 12),
    new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.9 })
  );
  trunk.position.y = 0.9;
  trunk.castShadow = true;
  g.add(trunk);

  const leafMat = new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.75 });
  const c1 = new THREE.Mesh(new THREE.SphereGeometry(0.95, 16, 14), leafMat);
  c1.position.set(0, 2.2, 0);
  c1.castShadow = true;
  g.add(c1);

  const c2 = new THREE.Mesh(new THREE.SphereGeometry(0.7, 14, 12), leafMat);
  c2.position.set(0.55, 1.9, 0.2);
  g.add(c2);

  const c3 = new THREE.Mesh(new THREE.SphereGeometry(0.68, 14, 12), leafMat);
  c3.position.set(-0.55, 1.95, -0.15);
  g.add(c3);
  return g;
}

function createGardenFlower(idx: number): THREE.Group {
  const g = new THREE.Group();
  const colors = [0xec4899, 0xf59e0b, 0xa855f7, 0x3b82f6, 0xf43f5e];
  const stem = new THREE.Mesh(
    new THREE.CylinderGeometry(0.028, 0.032, 0.42, 8),
    new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.6 })
  );
  stem.position.y = 0.21;
  g.add(stem);

  const center = new THREE.Mesh(
    new THREE.SphereGeometry(0.1, 12, 12),
    new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.35 })
  );
  center.position.y = 0.45;
  g.add(center);

  const pMat = new THREE.MeshStandardMaterial({ color: colors[idx % colors.length], roughness: 0.4 });
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const p = new THREE.Mesh(new THREE.SphereGeometry(0.095, 8, 8), pMat);
    p.scale.set(1.2, 0.45, 0.9);
    p.position.set(Math.cos(a) * 0.16, 0.45, Math.sin(a) * 0.16);
    g.add(p);
  }
  return g;
}

function createButterfly(colorHex: number): { group: THREE.Group; leftWing: THREE.Mesh; rightWing: THREE.Mesh } {
  const group = new THREE.Group();
  const body = new THREE.Mesh(
    new THREE.CylinderGeometry(0.03, 0.03, 0.28, 8),
    new THREE.MeshStandardMaterial({ color: 0x1e293b })
  );
  body.rotation.x = Math.PI / 2;
  group.add(body);

  const wMat = new THREE.MeshStandardMaterial({
    color: colorHex,
    roughness: 0.3,
    side: THREE.DoubleSide,
  });
  const leftWing = new THREE.Mesh(new THREE.CircleGeometry(0.22, 14), wMat);
  leftWing.position.set(-0.18, 0.02, 0);
  leftWing.rotation.x = -Math.PI / 2;
  group.add(leftWing);

  const rightWing = new THREE.Mesh(new THREE.CircleGeometry(0.22, 14), wMat);
  rightWing.position.set(0.18, 0.02, 0);
  rightWing.rotation.x = -Math.PI / 2;
  group.add(rightWing);

  return { group, leftWing, rightWing };
}

function createTeacherGuide(): THREE.Group {
  const g = new THREE.Group();
  const dress = new THREE.Mesh(
    new THREE.CylinderGeometry(0.26, 0.38, 0.92, 16),
    new THREE.MeshStandardMaterial({ color: 0x6366f1, roughness: 0.5 })
  );
  dress.position.y = 0.46;
  dress.castShadow = true;
  g.add(dress);

  const head = new THREE.Mesh(
    new THREE.SphereGeometry(0.26, 18, 18),
    new THREE.MeshStandardMaterial({ color: 0xfde68a, roughness: 0.55 })
  );
  head.position.y = 1.15;
  head.castShadow = true;
  g.add(head);

  const hair = new THREE.Mesh(
    new THREE.SphereGeometry(0.27, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.55),
    new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.7 })
  );
  hair.position.y = 1.18;
  g.add(hair);

  const eyeMat = new THREE.MeshBasicMaterial({ color: 0x0f172a });
  [-0.08, 0.08].forEach((ex) => {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.03, 8, 8), eyeMat);
    eye.position.set(ex, 1.16, 0.23);
    g.add(eye);
  });
  return g;
}

function create3DNumberSign(val: number | string, colorHex: string): THREE.Group {
  const g = new THREE.Group();
  const post = new THREE.Mesh(
    new THREE.CylinderGeometry(0.09, 0.11, 0.85, 12),
    new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.8 })
  );
  post.position.y = 0.42;
  post.castShadow = true;
  g.add(post);

  const board = new THREE.Mesh(
    new THREE.BoxGeometry(1.25, 1.25, 0.22),
    new THREE.MeshStandardMaterial({ color: new THREE.Color(colorHex), roughness: 0.35 })
  );
  board.position.y = 1.32;
  board.castShadow = true;
  g.add(board);

  const plaque = new THREE.Mesh(
    new THREE.PlaneGeometry(1.08, 1.08),
    new THREE.MeshBasicMaterial({ map: makeSignTexture(String(val), colorHex) })
  );
  plaque.position.set(0, 1.32, 0.12);
  g.add(plaque);
  return g;
}

// ---- 3D NUMBER GARDEN CANVAS ----
const NumberGarden3DCanvas: React.FC<{
  mode: "single_with_flowers" | "signs_row" | "flowers_only";
  featuredNumber?: number | string;
  flowerCount?: number;
  signs?: Array<number | string>;
  highlightedVal?: number | string | null;
  onTapSign?: (val: number | string) => void;
}> = ({
  mode,
  featuredNumber = 1,
  flowerCount = 0,
  signs = [],
  highlightedVal = null,
  onTapSign,
}) => {
  const mountRef = useRef<HTMLDivElement>(null);
  const stateRef = useRef({ highlightedVal, onTapSign });
  stateRef.current = { highlightedVal, onTapSign };

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const w = container.clientWidth || 720;
    const h = container.clientHeight || 340;
    const asp = w / h;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0xdbeafe);
    scene.fog = new THREE.Fog(0xdbeafe, 22, 50);

    const z = asp < 1.35 ? 10.2 * (1.35 / Math.max(0.75, asp)) : 9.0;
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

    // Grassy meadow
    const grass = new THREE.Mesh(
      new THREE.PlaneGeometry(50, 36),
      new THREE.MeshStandardMaterial({ color: 0x4ade80, roughness: 0.9 })
    );
    grass.rotation.x = -Math.PI / 2;
    grass.receiveShadow = true;
    scene.add(grass);

    // Garden trees in background
    const leftTree = createGardenTree();
    leftTree.position.set(-5.2, 0, -3.5);
    scene.add(leftTree);

    const rightTree = createGardenTree();
    rightTree.position.set(5.4, 0, -3.8);
    scene.add(rightTree);

    // Friendly 3D Teacher Guide
    const teacher = createTeacherGuide();
    teacher.position.set(-3.7, 0, -0.8);
    scene.add(teacher);

    // Animated Butterflies
    const b1 = createButterfly(0xf59e0b);
    b1.group.position.set(-2.2, 2.3, -1.2);
    scene.add(b1.group);
    const b2 = createButterfly(0xec4899);
    b2.group.position.set(2.5, 2.5, -1.4);
    scene.add(b2.group);

    // Interactive Number Signs
    const signGroups: Array<{ val: number | string; group: THREE.Group }> = [];

    if (mode === "single_with_flowers") {
      const numVal = typeof featuredNumber === "number" ? featuredNumber : 1;
      const sign = create3DNumberSign(
        featuredNumber,
        SIGN_COLORS[(numVal - 1) % SIGN_COLORS.length]
      );
      sign.scale.setScalar(1.25);
      sign.position.set(-1.6, 0, 0.2);
      scene.add(sign);
      signGroups.push({ val: featuredNumber, group: sign });

      // Arrange flowers in neat rows of 5 so children can count up to 20 easily!
      const cols = 5;
      for (let i = 0; i < flowerCount; i++) {
        const r = Math.floor(i / cols);
        const c = i % cols;
        const f = createGardenFlower(i);
        f.position.set(0.35 + c * 0.72, 0, -1.1 + r * 0.78);
        scene.add(f);
      }
    } else if (mode === "signs_row") {
      const spacing = signs.length <= 4 ? 2.15 : 1.75;
      const startX = -((signs.length - 1) * spacing) / 2;
      signs.forEach((s, idx) => {
        const colIdx = typeof s === "number" ? (s - 1) % SIGN_COLORS.length : idx;
        const sign = create3DNumberSign(s, SIGN_COLORS[Math.max(0, colIdx)]);
        sign.position.set(startX + idx * spacing, 0, 0.2);
        scene.add(sign);
        signGroups.push({ val: s, group: sign });
      });
    } else {
      // flowers_only (Count the Garden Objects up to 20)
      const cols = 5;
      const rows = Math.ceil(flowerCount / cols);
      for (let i = 0; i < flowerCount; i++) {
        const r = Math.floor(i / cols);
        const c = i % cols;
        const f = createGardenFlower(i);
        f.scale.setScalar(1.15);
        f.position.set((c - 2) * 0.95, 0, (r - (rows - 1) / 2) * 0.95 + 0.2);
        scene.add(f);
      }
    }

    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    const onPointerDown = (e: PointerEvent) => {
      if (!stateRef.current.onTapSign) return;
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      for (const item of signGroups) {
        if (raycaster.intersectObject(item.group, true).length > 0) {
          stateRef.current.onTapSign(item.val);
          return;
        }
      }
    };
    renderer.domElement.addEventListener("pointerdown", onPointerDown);

    const onResize = () => {
      if (!container) return;
      const nw = container.clientWidth || 720;
      const nh = container.clientHeight || 340;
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

      teacher.position.y = Math.abs(Math.sin(t * 2.4)) * 0.08;

      // Fluttering butterflies
      const flap = Math.sin(t * 14) * 0.65;
      b1.leftWing.rotation.z = flap;
      b1.rightWing.rotation.z = -flap;
      b1.group.position.x = -2.2 + Math.sin(t * 0.8) * 1.1;
      b1.group.position.y = 2.3 + Math.cos(t * 1.5) * 0.25;

      b2.leftWing.rotation.z = -flap;
      b2.rightWing.rotation.z = flap;
      b2.group.position.x = 2.5 + Math.cos(t * 0.7) * 1.1;
      b2.group.position.y = 2.5 + Math.sin(t * 1.3) * 0.25;

      signGroups.forEach((sg) => {
        const isHi = stateRef.current.highlightedVal === sg.val;
        const targetY = isHi ? 0.22 + Math.sin(t * 6) * 0.06 : 0;
        sg.group.position.y += (targetY - sg.group.position.y) * 0.15;
      });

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
  }, [mode, featuredNumber, flowerCount, signs.join(",")]);

  return (
    <div
      ref={mountRef}
      className="w-full h-[270px] sm:h-[330px] rounded-3xl overflow-hidden border-2 border-emerald-200 shadow-inner bg-sky-50 cursor-pointer"
    />
  );
};

// ---- PLAY & LEARN ACTIVITIES (4 Guided Activities) ----
type PlayLearnTab = "meet" | "find" | "count" | "challenge";

// ---- PLAYTIME GAMES (5 Independent Games) ----
interface LkgPlaytimeGame {
  id: string;
  type: "hunt" | "match" | "count" | "missing" | "memory";
  title: string;
  voice: string;
  answer: number;
  options: number[];
  signs?: Array<number | string>;
  flowerCount?: number;
}

const PLAYTIME_GAMES: LkgPlaytimeGame[] = [
  {
    id: "lkg1-pt-1-hunt",
    type: "hunt",
    title: "Number Hunt: Find number 14 in the garden!",
    voice: "Number Hunt! Look at the garden signs and tap number fourteen!",
    answer: 14,
    options: [11, 14, 17, 19],
    signs: [11, 14, 17, 19],
  },
  {
    id: "lkg1-pt-2-match",
    type: "match",
    title: "Number Match: Tap the number for SEVENTEEN!",
    voice: "Number Match! Listen carefully and tap the number seventeen!",
    answer: 17,
    options: [12, 15, 17, 20],
    signs: [12, 15, 17, 20],
  },
  {
    id: "lkg1-pt-3-count",
    type: "count",
    title: "Count and Select: How many flowers are in the garden?",
    voice: "Count the flowers in the garden! Remember each full row has five flowers.",
    answer: 13,
    options: [11, 13, 15, 18],
    flowerCount: 13,
  },
  {
    id: "lkg1-pt-4-missing",
    type: "missing",
    title: "Missing Number: 15, 16, __, 18",
    voice: "Look at the garden signs: fifteen, sixteen, missing, eighteen. Which number is missing?",
    answer: 17,
    options: [14, 17, 19, 20],
    signs: [15, 16, "?", 18],
  },
  {
    id: "lkg1-pt-5-memory",
    type: "memory",
    title: "Number Memory: Remember the number shown!",
    voice: "Number Memory! Look closely at this number before it hides, then tap it below!",
    answer: 19,
    options: [13, 16, 19, 20],
  },
];

interface Props {
  chapter: ChapterDefinition;
  onBack: () => void;
  onCompleteChapter: (scorePct: number) => void;
  onNextChapter?: () => void;
}

export const LkgCh1Numbers20Player: React.FC<Props> = ({
  chapter,
  onBack,
  onCompleteChapter,
  onNextChapter,
}) => {
  const [section, setSection] = useState<SectionId>("discover");
  const [muted, setMuted] = useState(false);

  // ---- SECTION 1: DISCOVER ----
  const [discGroup, setDiscGroup] = useState<NumberGroupIdx>(0);
  const [discNum, setDiscNum] = useState<number>(1);

  // ---- SECTION 2: PLAY & LEARN ----
  const [plTab, setPlTab] = useState<PlayLearnTab>("meet");
  const [plMeetGroup, setPlMeetGroup] = useState<NumberGroupIdx>(2); // 11-15
  const [plMeetHighlight, setPlMeetHighlight] = useState<number>(11);
  const [plFindTarget, setPlFindTarget] = useState<number>(13);
  const [plFindOptions] = useState<number[]>([11, 13, 16, 18]);
  const [plCountTarget] = useState<number>(12);
  const [plChallengeStep, setPlChallengeStep] = useState<0 | 1>(0);
  const [plFeedback, setPlFeedback] = useState("");

  // ---- SECTION 3: PLAYTIME ----
  const [ptIdx, setPtIdx] = useState(0);
  const [ptSolved, setPtSolved] = useState(false);
  const [ptHighlight, setPtHighlight] = useState<number | null>(null);
  const [ptFeedback, setPtFeedback] = useState("");
  const [ptCorrectFirst, setPtCorrectFirst] = useState(0);
  const [ptHadMistake, setPtHadMistake] = useState(false);
  const [ptStartTime, setPtStartTime] = useState(() => Date.now());
  const [memoryVisible, setMemoryVisible] = useState(true);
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

  const say = useCallback(
    (text: string) => {
      speakNursery(text, muted);
    },
    [muted]
  );

  useEffect(() => {
    return () => cancelSpeech();
  }, []);

  useEffect(() => {
    if (section === "discover") {
      say("Welcome to the 3D Number Garden! Let's explore numbers from 1 to 20 in small groups. Tap any number to hear its name and see the flowers!");
    } else if (section === "play_learn") {
      say("Let's play and learn! Tap any number sign in the garden to hear its name.");
    } else if (section === "playtime") {
      const g = PLAYTIME_GAMES[ptIdx];
      if (g) say(g.voice);
    } else if (section === "my_stars") {
      announceMyStars(earnedStars, chapter.title, muted);
    }
  }, [section]);

  // Memory game timer: hide number after 3 seconds
  useEffect(() => {
    const g = PLAYTIME_GAMES[ptIdx];
    if (section === "playtime" && g?.type === "memory" && !ptSolved) {
      setMemoryVisible(true);
      const t = window.setTimeout(() => setMemoryVisible(false), 3000);
      return () => window.clearTimeout(t);
    }
  }, [section, ptIdx, ptSolved]);

  const currentGame = PLAYTIME_GAMES[ptIdx];

  const handlePtAnswer = (choice: number) => {
    if (ptSolved) return;
    if (choice === currentGame.answer) {
      playSuccess();
      setPtHighlight(choice);
      setPtSolved(true);
      setPtFeedback(`Wonderful! ${choice} (${numberToWords(choice)}) is correct!`);
      say(`Wonderful! Number ${numberToWords(choice)} is correct!`);
      const firstTry = !ptHadMistake;
      logActivityAttempt({
        chapterId: chapter.id,
        conceptId: "lkg-numbers-1-20",
        activityId: currentGame.id,
        stage: "quiz",
        correct: firstTry,
        attempts: firstTry ? 1 : 2,
        hintsUsed: 0,
        timeSpentMs: Date.now() - ptStartTime,
      });
      if (firstTry) setPtCorrectFirst((c) => c + 1);
    } else {
      playError();
      setPtHadMistake(true);
      setPtFeedback("Good try! Look carefully and try once more.");
      say("Good try! Let's look again.");
    }
  };

  const handleNextPt = () => {
    playClick();
    if (ptIdx + 1 < PLAYTIME_GAMES.length) {
      const next = ptIdx + 1;
      setPtIdx(next);
      setPtSolved(false);
      setPtHighlight(null);
      setPtFeedback("");
      setPtHadMistake(false);
      setPtStartTime(Date.now());
      say(PLAYTIME_GAMES[next].voice);
    } else {
      const scorePct = Math.round((ptCorrectFirst / PLAYTIME_GAMES.length) * 100);
      const stars =
        scorePct >= 90 ? 5 : scorePct >= 75 ? 4 : scorePct >= 55 ? 3 : scorePct >= 35 ? 2 : 1;
      setFinalAccuracy(scorePct);
      setEarnedStars(stars);
      setGamesCompletedCount(PLAYTIME_GAMES.length);
      recordAssessmentCompletion(
        chapter.id,
        "lkg-numbers-1-20",
        ptCorrectFirst,
        PLAYTIME_GAMES.length,
        stars
      );
      onCompleteChapter(scorePct);
      setSection("my_stars");
    }
  };

  const handleReplay = () => {
    playClick();
    setDiscGroup(0);
    setDiscNum(1);
    setPlTab("meet");
    setPlFeedback("");
    setPtIdx(0);
    setPtSolved(false);
    setPtHighlight(null);
    setPtFeedback("");
    setPtCorrectFirst(0);
    setPtHadMistake(false);
    setPtStartTime(Date.now());
    setSection("discover");
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-emerald-50 via-white to-amber-50/40 pb-16">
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
            <span className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-100 text-emerald-800 font-black text-xs">
              <Sparkles className="w-3.5 h-3.5" />
              LKG Ch 1: {chapter.title}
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
              {muted ? <VolumeX className="w-4 h-4 text-rose-500" /> : <Volume2 className="w-4 h-4 text-emerald-600" />}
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
                    ? "bg-emerald-600 text-white shadow-sm"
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
                  3D Number Garden (1 to 20)
                </h2>
                <p className="text-sm text-slate-600 font-semibold">
                  Explore numbers in small groups of 5 and see the matching garden flowers!
                </p>
              </div>
              <div className="flex gap-1.5 flex-wrap">
                {NUMBER_GROUPS.map((grp, i) => (
                  <button
                    key={grp.label}
                    onClick={() => {
                      playClick();
                      setDiscGroup(i as NumberGroupIdx);
                      const first = grp.nums[0];
                      setDiscNum(first);
                      say(`Let's explore ${grp.label}! Here is number ${numberToWords(first)}!`);
                    }}
                    className={`px-3 py-1.5 rounded-xl font-black text-xs cursor-pointer border-2 ${
                      discGroup === i
                        ? "bg-emerald-600 text-white border-emerald-700"
                        : "bg-slate-50 text-slate-700 border-slate-200"
                    }`}
                  >
                    {grp.label}
                  </button>
                ))}
              </div>
            </div>

            <NurseryGuidanceBanner
              kind="tap"
              instruction="Tap any number below to hear its name and see that many flowers in the 3D garden!"
              onReplayVoice={() =>
                say(
                  `This is number ${numberToWords(discNum)}! Count ${numberToWords(discNum)} ${
                    discNum === 1 ? "flower" : "flowers"
                  } in the garden.`
                )
              }
            />

            <NumberGarden3DCanvas
              mode="single_with_flowers"
              featuredNumber={discNum}
              flowerCount={discNum}
              onTapSign={() =>
                say(`Number ${numberToWords(discNum)}! ${numberToWords(discNum)} flowers!`)
              }
            />

            <div className="grid grid-cols-5 gap-2">
              {NUMBER_GROUPS[discGroup].nums.map((n) => (
                <button
                  key={n}
                  onClick={() => {
                    playPop();
                    setDiscNum(n);
                    say(
                      `Number ${numberToWords(n)}! There ${
                        n === 1 ? "is 1 flower" : `are ${numberToWords(n)} flowers`
                      } in the garden.`
                    );
                  }}
                  style={{
                    backgroundColor:
                      discNum === n ? SIGN_COLORS[(n - 1) % SIGN_COLORS.length] : undefined,
                  }}
                  className={`py-3 rounded-2xl font-black text-xl border-2 transition-all cursor-pointer ${
                    discNum === n
                      ? "text-white border-slate-900 scale-105 shadow-md"
                      : "bg-slate-50 text-slate-800 border-slate-200 hover:bg-slate-100"
                  }`}
                >
                  {n}
                </button>
              ))}
            </div>

            <div className="text-center font-black text-base text-emerald-900 bg-emerald-50 py-2.5 rounded-2xl">
              {discNum} — <span className="capitalize">{numberToWords(discNum)}</span> ({discNum}{" "}
              {discNum === 1 ? "Flower" : "Flowers"})
            </div>

            <div className="flex justify-end pt-2">
              <button
                onClick={() => {
                  playClick();
                  setSection("play_learn");
                }}
                className="px-6 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-black text-sm flex items-center gap-2 shadow-sm cursor-pointer"
              >
                <span>Next: Play & Learn</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </motion.div>
        )}

        {/* ==================== SECTION 2: PLAY & LEARN ==================== */}
        {section === "play_learn" && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white rounded-3xl border border-slate-200 shadow-sm p-4 sm:p-6 space-y-4"
          >
            <NurseryGuidanceBanner
              kind={plTab === "meet" ? "tap" : "select"}
              instruction={
                plTab === "meet"
                  ? "Tap any 3D number sign in the garden to hear its name!"
                  : plTab === "find"
                  ? `Listen to the number name and touch ${numberToWords(plFindTarget)}!`
                  : plTab === "count"
                  ? "Count the flowers in the garden and touch the matching number!"
                  : "Touch the number that matches the spoken teen number!"
              }
              onReplayVoice={() => {
                if (plTab === "find") say(`Find number ${numberToWords(plFindTarget)}!`);
                else if (plTab === "count") say("Count the flowers in the garden and touch the right number!");
                else if (plTab === "challenge")
                  say(
                    plChallengeStep === 0
                      ? "Which number is fifteen?"
                      : "Which number is twenty?"
                  );
                else say("Tap any number sign to hear its name!");
              }}
            />

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {(
                [
                  { id: "meet", label: "1. Meet Numbers" },
                  { id: "find", label: "2. Find Number" },
                  { id: "count", label: "3. Count Garden" },
                  { id: "challenge", label: "4. Challenge" },
                ] as Array<{ id: PlayLearnTab; label: string }>
              ).map((t) => (
                <button
                  key={t.id}
                  onClick={() => {
                    playClick();
                    setPlTab(t.id);
                    setPlFeedback("");
                    if (t.id === "find") {
                      setPlFindTarget(13);
                      say("Find number thirteen! Tap thirteen.");
                    } else if (t.id === "count") {
                      say("Count the flowers in the garden! Remember each full row has five.");
                    } else if (t.id === "challenge") {
                      setPlChallengeStep(0);
                      say("Challenge! Which number is fifteen?");
                    } else {
                      say("Tap any number sign in the garden to hear its name!");
                    }
                  }}
                  className={`py-2.5 px-3 rounded-2xl font-black text-xs transition-all cursor-pointer border-2 ${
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
                <div className="flex justify-center gap-1.5 flex-wrap">
                  {NUMBER_GROUPS.map((g, i) => (
                    <button
                      key={g.label}
                      onClick={() => {
                        playClick();
                        setPlMeetGroup(i as NumberGroupIdx);
                        setPlMeetHighlight(g.nums[0]);
                      }}
                      className={`px-3 py-1.5 rounded-xl text-xs font-black cursor-pointer border-2 ${
                        plMeetGroup === i
                          ? "bg-emerald-600 text-white border-emerald-700"
                          : "bg-slate-50 text-slate-700 border-slate-200"
                      }`}
                    >
                      {g.label}
                    </button>
                  ))}
                </div>
                <NumberGarden3DCanvas
                  mode="signs_row"
                  signs={NUMBER_GROUPS[plMeetGroup].nums}
                  highlightedVal={plMeetHighlight}
                  onTapSign={(val) => {
                    if (typeof val === "number") {
                      playPop();
                      setPlMeetHighlight(val);
                      setPlFeedback(`${val} — ${numberToWords(val)}!`);
                      say(`Number ${numberToWords(val)}!`);
                    }
                  }}
                />
              </>
            )}

            {plTab === "find" && (
              <>
                <p className="text-center text-base sm:text-lg font-black text-slate-900">
                  Find number <span className="text-emerald-700 uppercase">{numberToWords(plFindTarget)}</span>!
                </p>
                <NumberGarden3DCanvas
                  mode="signs_row"
                  signs={plFindOptions}
                  highlightedVal={plFeedback.startsWith("Wonderful") ? plFindTarget : null}
                  onTapSign={(val) => {
                    if (val === plFindTarget) {
                      playSuccess();
                      setPlFeedback(`Wonderful! That is ${plFindTarget} (${numberToWords(plFindTarget)})!`);
                      say(`Wonderful! You found number ${numberToWords(plFindTarget)}!`);
                    } else {
                      playError();
                      setPlFeedback(`Good try! Look for ${numberToWords(plFindTarget)}.`);
                      say(`Good try! Let's look for ${numberToWords(plFindTarget)}.`);
                    }
                  }}
                />
                <div className="flex justify-center gap-3 flex-wrap">
                  {plFindOptions.map((opt) => (
                    <button
                      key={opt}
                      onClick={() => {
                        if (opt === plFindTarget) {
                          playSuccess();
                          setPlFeedback(`Wonderful! That is ${plFindTarget}!`);
                          say(`Wonderful! You found ${numberToWords(plFindTarget)}!`);
                        } else {
                          playError();
                          setPlFeedback(`Good try! Look for ${numberToWords(plFindTarget)}.`);
                          say("Good try! Let's look again.");
                        }
                      }}
                      className="w-16 h-16 rounded-2xl bg-indigo-600 text-white font-black text-2xl shadow-sm hover:scale-105 cursor-pointer"
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              </>
            )}

            {plTab === "count" && (
              <>
                <p className="text-center text-base sm:text-lg font-black text-slate-900">
                  Count the flowers in the 3D garden! How many are there?
                </p>
                <NumberGarden3DCanvas mode="flowers_only" flowerCount={plCountTarget} />
                <div className="flex justify-center gap-3 flex-wrap">
                  {[10, 12, 14, 16].map((opt) => (
                    <button
                      key={opt}
                      onClick={() => {
                        if (opt === plCountTarget) {
                          playSuccess();
                          setPlFeedback("Great counting! There are 12 flowers in the garden!");
                          say("Great counting! Twelve flowers!");
                        } else {
                          playError();
                          setPlFeedback("Good try! Count each row of 5 flowers and try again.");
                          say("Good try! Count the flowers carefully.");
                        }
                      }}
                      className="w-16 h-16 rounded-2xl bg-emerald-600 text-white font-black text-2xl shadow-sm hover:scale-105 cursor-pointer"
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              </>
            )}

            {plTab === "challenge" && (
              <>
                <p className="text-center text-base sm:text-lg font-black text-slate-900">
                  {plChallengeStep === 0
                    ? "Which number is FIFTEEN?"
                    : "Which number is TWENTY?"}
                </p>
                <NumberGarden3DCanvas
                  mode="signs_row"
                  signs={plChallengeStep === 0 ? [12, 15, 18, 20] : [14, 17, 19, 20]}
                  highlightedVal={
                    plFeedback.startsWith("Wonderful")
                      ? plChallengeStep === 0
                        ? 15
                        : 20
                      : null
                  }
                />
                <div className="flex justify-center gap-3 flex-wrap">
                  {(plChallengeStep === 0 ? [12, 15, 18, 20] : [14, 17, 19, 20]).map((opt) => {
                    const target = plChallengeStep === 0 ? 15 : 20;
                    return (
                      <button
                        key={opt}
                        onClick={() => {
                          if (opt === target) {
                            playSuccess();
                            setPlFeedback(`Wonderful! ${target} is ${numberToWords(target)}!`);
                            say(`Wonderful! Number ${numberToWords(target)}!`);
                          } else {
                            playError();
                            setPlFeedback("Good try! Listen carefully and try once more.");
                            say("Good try! Let's look again.");
                          }
                        }}
                        className="w-16 h-16 rounded-2xl bg-amber-500 text-white font-black text-2xl shadow-sm hover:scale-105 cursor-pointer"
                      >
                        {opt}
                      </button>
                    );
                  })}
                </div>
                {plChallengeStep === 0 && plFeedback.startsWith("Wonderful") && (
                  <div className="flex justify-center">
                    <button
                      onClick={() => {
                        playClick();
                        setPlChallengeStep(1);
                        setPlFeedback("");
                        say("Now, which number is twenty?");
                      }}
                      className="px-5 py-2 rounded-2xl bg-indigo-600 text-white font-black text-xs cursor-pointer"
                    >
                      Next Challenge (20) →
                    </button>
                  </div>
                )}
              </>
            )}

            {plFeedback && (
              <div className="text-center font-black text-sm sm:text-base text-emerald-800 bg-emerald-50 py-2.5 px-4 rounded-2xl">
                {plFeedback}
              </div>
            )}

            <div className="flex justify-end pt-2">
              <button
                onClick={() => {
                  playClick();
                  setPtIdx(0);
                  setPtSolved(false);
                  setPtHighlight(null);
                  setPtFeedback("");
                  setPtCorrectFirst(0);
                  setPtHadMistake(false);
                  setPtStartTime(Date.now());
                  setSection("playtime");
                }}
                className="px-6 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-black text-sm flex items-center gap-2 shadow-sm cursor-pointer"
              >
                <span>Go to Playtime (5 Games)</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </motion.div>
        )}

        {/* ==================== SECTION 3: PLAYTIME (5 GAMES) ==================== */}
        {section === "playtime" && currentGame && (
          <motion.div
            key={currentGame.id}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white rounded-3xl border border-slate-200 shadow-sm p-4 sm:p-6 space-y-4"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="px-3 py-1 rounded-full bg-amber-100 text-amber-800 font-black text-xs">
                Game {ptIdx + 1} of {PLAYTIME_GAMES.length}
              </span>
              <button
                onClick={() => say(currentGame.voice)}
                className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-black text-xs flex items-center gap-1.5 cursor-pointer"
              >
                <Volume2 className="w-3.5 h-3.5" />
                <span>Hear Again</span>
              </button>
            </div>

            <h3 className="text-lg sm:text-xl font-black text-slate-900 text-center">
              {currentGame.title}
            </h3>

            <NurseryGuidanceBanner
              kind="select"
              instruction={
                currentGame.type === "memory"
                  ? "Remember the number shown on the sign, then touch it below!"
                  : currentGame.type === "count"
                  ? "Count the flowers in the garden and touch the right number below!"
                  : "Touch the correct number below!"
              }
              onReplayVoice={() => say(currentGame.voice)}
            />

            {currentGame.type === "count" ? (
              <NumberGarden3DCanvas
                mode="flowers_only"
                flowerCount={currentGame.flowerCount ?? 13}
              />
            ) : currentGame.type === "memory" ? (
              <>
                <NumberGarden3DCanvas
                  mode="signs_row"
                  signs={[memoryVisible || ptSolved ? currentGame.answer : "?"]}
                  highlightedVal={ptSolved ? currentGame.answer : null}
                />
                {!memoryVisible && !ptSolved && (
                  <div className="flex justify-center">
                    <button
                      onClick={() => {
                        playClick();
                        setMemoryVisible(true);
                        window.setTimeout(() => setMemoryVisible(false), 2000);
                      }}
                      className="px-4 py-1.5 rounded-xl bg-amber-100 text-amber-900 font-black text-xs flex items-center gap-1.5 cursor-pointer"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>Peek Again</span>
                    </button>
                  </div>
                )}
              </>
            ) : (
              <NumberGarden3DCanvas
                mode="signs_row"
                signs={
                  currentGame.type === "missing" && ptSolved
                    ? [15, 16, 17, 18]
                    : currentGame.signs || currentGame.options
                }
                highlightedVal={ptHighlight}
                onTapSign={(val) => {
                  if (typeof val === "number") handlePtAnswer(val);
                }}
              />
            )}

            <div className="flex items-center justify-center gap-3 flex-wrap">
              {currentGame.options.map((opt) => (
                <button
                  key={opt}
                  disabled={ptSolved}
                  onClick={() => handlePtAnswer(opt)}
                  className={`w-16 h-16 sm:w-20 sm:h-20 rounded-2xl font-black text-2xl sm:text-3xl shadow-md hover:scale-105 transition-transform cursor-pointer disabled:opacity-60 ${
                    ptSolved && opt === currentGame.answer
                      ? "bg-emerald-500 text-white"
                      : "bg-indigo-600 text-white"
                  }`}
                >
                  {opt}
                </button>
              ))}
            </div>

            {ptFeedback && (
              <div className="text-center font-black text-sm sm:text-base text-emerald-800 bg-emerald-50 py-2.5 px-4 rounded-2xl">
                {ptFeedback}
              </div>
            )}

            {ptSolved && (
              <div className="flex justify-center pt-1">
                <button
                  onClick={handleNextPt}
                  className="px-7 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-black text-base flex items-center gap-2 shadow-md cursor-pointer"
                >
                  <span>
                    {ptIdx + 1 < PLAYTIME_GAMES.length ? "Next Game" : "See My Stars"}
                  </span>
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
            badgeTitle="Number Garden Explorer!"
            discoverExplored={true}
            playLearnCompleted={plFeedback.length > 0}
            gamesCompleted={gamesCompletedCount}
            totalGames={PLAYTIME_GAMES.length}
            sessionAccuracy={finalAccuracy}
            sessionStars={earnedStars}
            accentBgClass="bg-emerald-600 hover:bg-emerald-700"
            onReplay={handleReplay}
            onGoToPlaytime={() => setSection("playtime")}
            onNextChapter={onNextChapter}
          />
        )}
      </div>
    </div>
  );
};
