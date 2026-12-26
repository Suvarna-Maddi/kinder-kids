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
  Plus,
  Play,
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
type WorldArea = "fruit_garden" | "animal_farm" | "flower_garden" | "toy_room" | "ocean";

const SECTIONS: Array<{ id: SectionId; label: string }> = [
  { id: "discover", label: "1. Discover" },
  { id: "play_learn", label: "2. Play & Learn" },
  { id: "playtime", label: "3. Playtime" },
  { id: "my_stars", label: "4. My Stars" },
];

// ---- REALISTIC 3D OBJECTS FOR THE 5 COUNTING WORLD AREAS ----

function create3DOrange(colorHex = 0xf97316): THREE.Group {
  const g = new THREE.Group();
  const body = new THREE.Mesh(
    new THREE.SphereGeometry(0.32, 20, 20),
    new THREE.MeshStandardMaterial({ color: colorHex, roughness: 0.35 })
  );
  body.position.y = 0.32;
  body.castShadow = true;
  g.add(body);

  const stem = new THREE.Mesh(
    new THREE.CylinderGeometry(0.02, 0.025, 0.14, 8),
    new THREE.MeshStandardMaterial({ color: 0x78350f })
  );
  stem.position.y = 0.66;
  g.add(stem);

  const leaf = new THREE.Mesh(
    new THREE.SphereGeometry(0.11, 10, 8),
    new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.5 })
  );
  leaf.scale.set(1.5, 0.25, 0.8);
  leaf.position.set(0.12, 0.67, 0);
  leaf.rotation.z = 0.3;
  g.add(leaf);
  return g;
}

function create3DFarmDuck(): THREE.Group {
  const g = new THREE.Group();
  const body = new THREE.Mesh(
    new THREE.SphereGeometry(0.34, 18, 16),
    new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.45 })
  );
  body.scale.set(1.15, 0.85, 0.9);
  body.position.set(0, 0.32, 0);
  body.castShadow = true;
  g.add(body);

  const head = new THREE.Mesh(
    new THREE.SphereGeometry(0.22, 16, 16),
    new THREE.MeshStandardMaterial({ color: 0xfde047, roughness: 0.4 })
  );
  head.position.set(0.26, 0.62, 0);
  head.castShadow = true;
  g.add(head);

  const beak = new THREE.Mesh(
    new THREE.ConeGeometry(0.09, 0.22, 12),
    new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.4 })
  );
  beak.rotation.z = -Math.PI / 2;
  beak.position.set(0.5, 0.6, 0);
  g.add(beak);

  const eyeMat = new THREE.MeshBasicMaterial({ color: 0x0f172a });
  [-0.08, 0.08].forEach((ez) => {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.03, 8, 8), eyeMat);
    eye.position.set(0.36, 0.68, ez);
    g.add(eye);
  });
  return g;
}

function create3DFlower(idx: number): THREE.Group {
  const g = new THREE.Group();
  const palette = [0xec4899, 0xa855f7, 0xf97316, 0x3b82f6, 0xf43f5e];
  const stem = new THREE.Mesh(
    new THREE.CylinderGeometry(0.03, 0.035, 0.46, 8),
    new THREE.MeshStandardMaterial({ color: 0x16a34a })
  );
  stem.position.y = 0.23;
  g.add(stem);

  const center = new THREE.Mesh(
    new THREE.SphereGeometry(0.11, 12, 12),
    new THREE.MeshStandardMaterial({ color: 0xfacc15 })
  );
  center.position.y = 0.48;
  g.add(center);

  const pMat = new THREE.MeshStandardMaterial({ color: palette[idx % palette.length], roughness: 0.4 });
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const petal = new THREE.Mesh(new THREE.SphereGeometry(0.1, 8, 8), pMat);
    petal.scale.set(1.2, 0.45, 0.9);
    petal.position.set(Math.cos(a) * 0.17, 0.48, Math.sin(a) * 0.17);
    g.add(petal);
  }
  return g;
}

function create3DToyBall(idx: number): THREE.Group {
  const g = new THREE.Group();
  const colors = [0xef4444, 0x3b82f6, 0x10b981, 0xf59e0b, 0x8b5cf6];
  const sphere = new THREE.Mesh(
    new THREE.SphereGeometry(0.32, 20, 20),
    new THREE.MeshStandardMaterial({ color: colors[idx % colors.length], roughness: 0.22 })
  );
  sphere.position.y = 0.32;
  sphere.castShadow = true;
  g.add(sphere);

  const stripe = new THREE.Mesh(
    new THREE.TorusGeometry(0.31, 0.035, 8, 20),
    new THREE.MeshStandardMaterial({ color: 0xfef08a })
  );
  stripe.position.y = 0.32;
  g.add(stripe);
  return g;
}

function create3DFish(idx: number): THREE.Group {
  const g = new THREE.Group();
  const colors = [0xf97316, 0xec4899, 0xfacc15, 0x38bdf8, 0xa855f7];
  const body = new THREE.Mesh(
    new THREE.SphereGeometry(0.28, 18, 14),
    new THREE.MeshStandardMaterial({ color: colors[idx % colors.length], roughness: 0.25 })
  );
  body.scale.set(1.35, 0.85, 0.55);
  body.position.y = 0.48;
  body.castShadow = true;
  g.add(body);

  const tail = new THREE.Mesh(
    new THREE.ConeGeometry(0.22, 0.32, 12),
    new THREE.MeshStandardMaterial({ color: colors[(idx + 1) % colors.length], roughness: 0.35 })
  );
  tail.rotation.z = -Math.PI / 2;
  tail.position.set(-0.42, 0.48, 0);
  g.add(tail);

  const eye = new THREE.Mesh(
    new THREE.SphereGeometry(0.04, 8, 8),
    new THREE.MeshBasicMaterial({ color: 0x0f172a })
  );
  eye.position.set(0.24, 0.52, 0.14);
  g.add(eye);
  return g;
}

function createAreaItem(area: WorldArea, idx: number): THREE.Group {
  if (area === "fruit_garden") return create3DOrange(idx % 2 === 0 ? 0xf97316 : 0xdc2626);
  if (area === "animal_farm") return create3DFarmDuck();
  if (area === "flower_garden") return create3DFlower(idx);
  if (area === "toy_room") return create3DToyBall(idx);
  return create3DFish(idx);
}

// ---- 3D COUNTING WORLD CANVAS (One-to-One Tap + Golden Counted Halo) ----
const CountingWorld3DCanvas: React.FC<{
  area: WorldArea;
  count: number;
  scattered?: boolean;
  countedIndices?: number[];
  activeHighlightIndex?: number | null;
  onTapObject?: (index: number) => void;
}> = ({
  area,
  count,
  scattered = false,
  countedIndices = [],
  activeHighlightIndex = null,
  onTapObject,
}) => {
  const mountRef = useRef<HTMLDivElement>(null);
  const stateRef = useRef({ countedIndices, activeHighlightIndex, onTapObject });
  stateRef.current = { countedIndices, activeHighlightIndex, onTapObject };

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const w = container.clientWidth || 720;
    const h = container.clientHeight || 340;
    const asp = w / h;

    const scene = new THREE.Scene();
    const bgColors: Record<WorldArea, number> = {
      fruit_garden: 0xfef3c7,
      animal_farm: 0xdcfce7,
      flower_garden: 0xdbeafe,
      toy_room: 0xfdf2f8,
      ocean: 0x0ea5e9,
    };
    scene.background = new THREE.Color(bgColors[area]);

    const z =
      count > 15
        ? asp < 1.35
          ? 12.2 * (1.35 / Math.max(0.75, asp))
          : 10.6
        : asp < 1.35
        ? 10.6 * (1.35 / Math.max(0.75, asp))
        : 9.2;
    const camera = new THREE.PerspectiveCamera(40, asp, 0.1, 80);
    camera.position.set(0, count > 15 ? 5.2 : 4.4, z);
    camera.lookAt(0, 0.35, 0);

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(w, h);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(renderer.domElement);

    scene.add(new THREE.HemisphereLight(0xffffff, 0x86efac, 0.92));
    const sun = new THREE.DirectionalLight(0xfffbeb, 1.25);
    sun.position.set(7, 13, 9);
    sun.castShadow = true;
    scene.add(sun);

    const floorColors: Record<WorldArea, number> = {
      fruit_garden: 0x86efac,
      animal_farm: 0x4ade80,
      flower_garden: 0x22c55e,
      toy_room: 0xfde68a,
      ocean: 0x0284c7,
    };
    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(44, 30),
      new THREE.MeshStandardMaterial({ color: floorColors[area], roughness: 0.9 })
    );
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    scene.add(floor);

    // Arrange objects cleanly with zero overlap (rows of 5, or deterministic gentle scatter)
    const cols = count <= 5 ? count : 5;
    const rows = Math.ceil(Math.max(1, count) / cols);
    const items: Array<{ idx: number; group: THREE.Group; halo: THREE.Mesh }> = [];

    for (let i = 0; i < count; i++) {
      const r = Math.floor(i / cols);
      const c = i % cols;
      const baseX = (c - (cols - 1) / 2) * 1.42;
      const baseZ = (r - (rows - 1) / 2) * 1.38;
      const jitterX = scattered ? Math.sin(i * 2.7) * 0.24 : 0;
      const jitterZ = scattered ? Math.cos(i * 3.1) * 0.22 : 0;

      const wrapper = new THREE.Group();
      const mesh = createAreaItem(area, i);
      wrapper.add(mesh);

      // Golden halo ring visible when this object has been counted
      const halo = new THREE.Mesh(
        new THREE.TorusGeometry(0.46, 0.055, 10, 24),
        new THREE.MeshBasicMaterial({ color: 0xfacc15 })
      );
      halo.rotation.x = Math.PI / 2;
      halo.position.y = 0.05;
      halo.visible = false;
      wrapper.add(halo);

      wrapper.position.set(baseX + jitterX, 0, baseZ + jitterZ);
      scene.add(wrapper);
      items.push({ idx: i, group: wrapper, halo });
    }

    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    const onPointerDown = (e: PointerEvent) => {
      if (!stateRef.current.onTapObject) return;
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      for (const it of items) {
        if (raycaster.intersectObject(it.group, true).length > 0) {
          stateRef.current.onTapObject(it.idx);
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

      items.forEach((it) => {
        const isCounted = stateRef.current.countedIndices.includes(it.idx);
        const isActive = stateRef.current.activeHighlightIndex === it.idx;
        it.halo.visible = isCounted || isActive;

        const targetY = isActive
          ? 0.28 + Math.sin(t * 7) * 0.06
          : isCounted
          ? 0.12
          : area === "ocean"
          ? Math.sin(t * 2.2 + it.idx) * 0.08
          : 0;
        it.group.position.y += (targetY - it.group.position.y) * 0.16;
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
  }, [area, count, scattered]);

  return (
    <div
      ref={mountRef}
      className="w-full h-[270px] sm:h-[330px] rounded-3xl overflow-hidden border-2 border-orange-200 shadow-inner bg-amber-50 cursor-pointer"
    />
  );
};

// ---- PLAY & LEARN TABS ----
type PlayLearnTab = "fruits" | "animals" | "flowers" | "match";

// ---- PLAYTIME GAMES (5 Independent Games) ----
interface CountPlaytimeGame {
  id: string;
  mode: "count_select" | "fill_target" | "mistake";
  area: WorldArea;
  title: string;
  voice: string;
  count: number;
  scattered?: boolean;
  answer: number | string;
  options?: Array<number | string>;
}

const PLAYTIME_GAMES: CountPlaytimeGame[] = [
  {
    id: "lkg2-pt-1-basket",
    mode: "fill_target",
    area: "fruit_garden",
    title: "1. Fruit Basket: Put exactly 5 fruits into the basket!",
    voice: "Fruit Basket! Tap Add 1 Fruit until there are exactly five fruits!",
    count: 5,
    answer: 5,
  },
  {
    id: "lkg2-pt-2-animals",
    mode: "count_select",
    area: "animal_farm",
    title: "2. Animal Counting: How many ducks are on the farm?",
    voice: "Animal Counting! Count all the ducks on the farm and choose the right total!",
    count: 9,
    scattered: true,
    answer: 9,
    options: [7, 9, 11, 13],
  },
  {
    id: "lkg2-pt-3-flowers",
    mode: "count_select",
    area: "flower_garden",
    title: "3. Flower Garden: Count all the colourful flowers!",
    voice: "Flower Garden! Count all the flowers in the garden and choose the correct number!",
    count: 11,
    scattered: true,
    answer: 11,
    options: [9, 11, 13, 15],
  },
  {
    id: "lkg2-pt-4-feed",
    mode: "fill_target",
    area: "fruit_garden",
    title: "4. Feed the Animals: Give the farm duck exactly 8 apples!",
    voice: "Feed the Animals! Tap Add 1 Fruit to give the duck exactly eight apples!",
    count: 8,
    answer: 8,
  },
  {
    id: "lkg2-pt-5-ocean",
    mode: "count_select",
    area: "ocean",
    title: "5. Ocean Counting: How many fish are swimming in the ocean?",
    voice: "Ocean Counting! Count all the colorful fish swimming in the ocean!",
    count: 14,
    scattered: true,
    answer: 14,
    options: [12, 14, 16, 18],
  },
  {
    id: "lkg2-pt-6-toys",
    mode: "count_select",
    area: "toy_room",
    title: "6. Toy Collection: Count all the toy balls in the playroom!",
    voice: "Toy Collection! Count all the toy balls in the playroom and select the total!",
    count: 16,
    answer: 16,
    options: [14, 16, 18, 20],
  },
  {
    id: "lkg2-pt-7-match",
    mode: "count_select",
    area: "fruit_garden",
    title: "7. Count and Match: Match this group of fruits to its number!",
    voice: "Count and Match! Count all the fruits and choose the matching number!",
    count: 18,
    answer: 18,
    options: [15, 17, 18, 20],
  },
  {
    id: "lkg2-pt-8-missing",
    mode: "count_select",
    area: "toy_room",
    title: "8. Missing Objects: We need 10 balls, and 7 are here. How many are missing?",
    voice: "Missing Objects! We need ten balls, and seven are here. How many balls are missing?",
    count: 7,
    answer: 3,
    options: [2, 3, 4, 5],
  },
  {
    id: "lkg2-pt-9-mistake",
    mode: "mistake",
    area: "toy_room",
    title: "9. Find the Counting Mistake: 5 balls counted as '1, 2, 4, 5'!",
    voice: "Find the counting mistake! There are five balls, and someone counted one, two, four, five. What mistake happened?",
    count: 5,
    answer: "Skipped 3",
    options: ["Skipped 3", "Counted twice", "No mistake"],
  },
  {
    id: "lkg2-pt-10-hunt",
    mode: "count_select",
    area: "flower_garden",
    title: "10. Number Hunt: Count all 20 flowers in the 3D garden!",
    voice: "Number Hunt! Count all the flowers in the garden from one to twenty and choose the total!",
    count: 20,
    answer: 20,
    options: [16, 18, 19, 20],
  },
];

interface Props {
  chapter: ChapterDefinition;
  onBack: () => void;
  onCompleteChapter: (scorePct: number) => void;
  onNextChapter?: () => void;
}

export const LkgCh2CountingObjectsPlayer: React.FC<Props> = ({
  chapter,
  onBack,
  onCompleteChapter,
  onNextChapter,
}) => {
  const [section, setSection] = useState<SectionId>("discover");
  const [muted, setMuted] = useState(false);

  // ---- SECTION 1: DISCOVER ----
  const [discCount, setDiscCount] = useState<5 | 10 | 15 | 20>(5);
  const [discCounted, setDiscCounted] = useState<number[]>([]);
  const [discActive, setDiscActive] = useState<number | null>(null);
  const timerRef = useRef<number | null>(null);

  // ---- SECTION 2: PLAY & LEARN ----
  const [plTab, setPlTab] = useState<PlayLearnTab>("fruits");
  const [plTapped, setPlTapped] = useState<number[]>([]);
  const [plFeedback, setPlFeedback] = useState("");

  // ---- SECTION 3: PLAYTIME ----
  const [ptIdx, setPtIdx] = useState(0);
  const [ptFillCount, setPtFillCount] = useState(0);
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

  const say = useCallback(
    (text: string) => {
      speakNursery(text, muted);
    },
    [muted]
  );

  useEffect(() => {
    return () => {
      cancelSpeech();
      if (timerRef.current) window.clearInterval(timerRef.current);
    };
  }, []);

  useEffect(() => {
    if (timerRef.current) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (section === "discover") {
      say("Let's count objects one by one! Touch each fruit once, or tap Count Together to watch!");
    } else if (section === "play_learn") {
      say("Let's count the fruits! Tap each fruit one time without skipping.");
    } else if (section === "playtime") {
      const g = PLAYTIME_GAMES[ptIdx];
      if (g) say(g.voice);
    } else if (section === "my_stars") {
      announceMyStars(earnedStars, chapter.title, muted);
    }
  }, [section]);

  // Auto-count demo in Discover
  const runDiscoverAutoCount = () => {
    playClick();
    if (timerRef.current) window.clearInterval(timerRef.current);
    setDiscCounted([]);
    let step = 0;
    setDiscActive(0);
    setDiscCounted([0]);
    say("One!");

    timerRef.current = window.setInterval(() => {
      step += 1;
      if (step >= discCount) {
        if (timerRef.current) window.clearInterval(timerRef.current);
        timerRef.current = null;
        setDiscActive(null);
        playSuccess();
        say(`There are ${numberToWords(discCount)} fruits altogether!`);
        return;
      }
      playPop();
      setDiscActive(step);
      setDiscCounted((prev) => [...prev, step]);
      say(`${numberToWords(step + 1)}!`);
    }, 950);
  };

  const handleDiscoverTap = (idx: number) => {
    if (discCounted.includes(idx)) {
      say("You already counted that one! Tap another fruit.");
      return;
    }
    playPop();
    const next = [...discCounted, idx];
    setDiscCounted(next);
    setDiscActive(idx);
    if (next.length === discCount) {
      playSuccess();
      say(`${numberToWords(next.length)}! Wonderful! There are ${numberToWords(discCount)} fruits!`);
    } else {
      say(`${numberToWords(next.length)}!`);
    }
  };

  // Play & Learn one-to-one tap handler (prevents double counting)
  const handlePlTapObject = (idx: number, total: number, itemName: string) => {
    if (plTapped.includes(idx)) {
      say("Already counted! Tap a different one.");
      return;
    }
    playPop();
    const next = [...plTapped, idx];
    setPlTapped(next);
    if (next.length === total) {
      playSuccess();
      setPlFeedback(`Wonderful! You counted all ${total} ${itemName} one by one!`);
      say(`${numberToWords(total)}! Wonderful! There are ${numberToWords(total)} ${itemName}!`);
    } else {
      setPlFeedback(`Counted: ${next.length} of ${total}`);
      say(`${numberToWords(next.length)}!`);
    }
  };

  const currentGame = PLAYTIME_GAMES[ptIdx];

  const finishPt = (firstTry: boolean) => {
    logActivityAttempt({
      chapterId: chapter.id,
      conceptId: "lkg-counting-objects-1-20",
      activityId: currentGame.id,
      stage: "quiz",
      correct: firstTry,
      attempts: firstTry ? 1 : 2,
      hintsUsed: 0,
      timeSpentMs: Date.now() - ptStartTime,
    });
    if (firstTry) setPtCorrectFirst((c) => c + 1);
    setPtSolved(true);
  };

  const handlePtChoice = (opt: number | string) => {
    if (ptSolved) return;
    if (opt === currentGame.answer) {
      playSuccess();
      setPtFeedback(`Wonderful! ${opt} is correct!`);
      say(`Wonderful! ${typeof opt === "number" ? numberToWords(opt) : opt} is right!`);
      finishPt(!ptHadMistake);
    } else {
      playError();
      setPtHadMistake(true);
      setPtFeedback("Good try! Let's count slowly together and try again.");
      say("Good try! Let's count slowly together.");
    }
  };

  const handlePtAddOne = () => {
    if (ptSolved) return;
    const target = Number(currentGame.answer);
    if (ptFillCount >= target) return;
    playPop();
    const next = ptFillCount + 1;
    setPtFillCount(next);
    if (next === target) {
      playSuccess();
      setPtFeedback(`Wonderful! Exactly ${target} fruits!`);
      say(`Wonderful! You put ${numberToWords(target)} fruits!`);
      finishPt(true);
    } else {
      setPtFeedback(`${next} of ${target} added!`);
      say(`${numberToWords(next)}!`);
    }
  };

  const handleNextPt = () => {
    playClick();
    if (ptIdx + 1 < PLAYTIME_GAMES.length) {
      const next = ptIdx + 1;
      setPtIdx(next);
      setPtFillCount(0);
      setPtSolved(false);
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
        "lkg-counting-objects-1-20",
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
    setDiscCount(5);
    setDiscCounted([]);
    setDiscActive(null);
    setPlTab("fruits");
    setPlTapped([]);
    setPlFeedback("");
    setPtIdx(0);
    setPtFillCount(0);
    setPtSolved(false);
    setPtFeedback("");
    setPtCorrectFirst(0);
    setPtHadMistake(false);
    setPtStartTime(Date.now());
    setSection("discover");
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-orange-50 via-white to-emerald-50/40 pb-16">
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
            <span className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-orange-100 text-orange-800 font-black text-xs">
              <Sparkles className="w-3.5 h-3.5" />
              LKG Ch 2: {chapter.title}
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
              {muted ? <VolumeX className="w-4 h-4 text-rose-500" /> : <Volume2 className="w-4 h-4 text-orange-600" />}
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
                    ? "bg-orange-600 text-white shadow-sm"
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
                  Count One by One (1–20)
                </h2>
                <p className="text-sm text-slate-600 font-semibold">
                  Every object gets counted once — the last number tells us the total!
                </p>
              </div>
              <div className="flex gap-1.5 flex-wrap">
                {([5, 10, 15, 20] as const).map((n) => (
                  <button
                    key={n}
                    onClick={() => {
                      playClick();
                      setDiscCount(n);
                      setDiscCounted([]);
                      setDiscActive(null);
                      say(`Let's count ${numberToWords(n)} fruits!`);
                    }}
                    className={`px-3 py-1.5 rounded-xl font-black text-xs cursor-pointer border-2 ${
                      discCount === n
                        ? "bg-orange-600 text-white border-orange-700"
                        : "bg-slate-50 text-slate-700 border-slate-200"
                    }`}
                  >
                    {n} Fruits
                  </button>
                ))}
              </div>
            </div>

            <NurseryGuidanceBanner
              kind="tap"
              instruction="Tap each 3D fruit one time to count it, or tap 'Count Together' to watch!"
              onReplayVoice={() =>
                say("Touch each fruit one time, or tap Count Together to watch!")
              }
            />

            <CountingWorld3DCanvas
              area="fruit_garden"
              count={discCount}
              countedIndices={discCounted}
              activeHighlightIndex={discActive}
              onTapObject={handleDiscoverTap}
            />

            <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-orange-50 rounded-2xl p-4">
              <div className="text-xl sm:text-2xl font-black text-orange-900">
                Counted: {discCounted.length} / {discCount}
              </div>
              <button
                onClick={runDiscoverAutoCount}
                className="px-5 py-2.5 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-black text-sm flex items-center gap-2 shadow-sm cursor-pointer"
              >
                <Play className="w-4 h-4 fill-current" />
                <span>Count Together</span>
              </button>
            </div>

            <div className="flex justify-end pt-2">
              <button
                onClick={() => {
                  playClick();
                  setPlTab("fruits");
                  setPlTapped([]);
                  setPlFeedback("");
                  setSection("play_learn");
                }}
                className="px-6 py-3 rounded-2xl bg-orange-600 hover:bg-orange-700 text-white font-black text-sm flex items-center gap-2 shadow-sm cursor-pointer"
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
              kind={plTab === "fruits" || plTab === "animals" ? "tap" : "select"}
              instruction={
                plTab === "fruits"
                  ? "Tap each fruit once to count all 6 fruits!"
                  : plTab === "animals"
                  ? "Tap each duck on the farm once to count all 8 ducks!"
                  : plTab === "flowers"
                  ? "Count all the flowers in the garden and touch the total!"
                  : "Count all the fish in the ocean and touch the matching number!"
              }
              onReplayVoice={() => {
                if (plTab === "fruits") say("Tap each fruit one time to count all six fruits!");
                else if (plTab === "animals") say("Tap each duck on the farm once to count them!");
                else if (plTab === "flowers") say("Count all the flowers and touch the right number!");
                else say("Count the fish in the ocean and touch the matching number!");
              }}
            />

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {(
                [
                  { id: "fruits", label: "1. Count Fruits" },
                  { id: "animals", label: "2. Count Animals" },
                  { id: "flowers", label: "3. Count Flowers" },
                  { id: "match", label: "4. Count & Match" },
                ] as Array<{ id: PlayLearnTab; label: string }>
              ).map((t) => (
                <button
                  key={t.id}
                  onClick={() => {
                    playClick();
                    setPlTab(t.id);
                    setPlTapped([]);
                    setPlFeedback("");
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

            {plTab === "fruits" && (
              <CountingWorld3DCanvas
                area="fruit_garden"
                count={6}
                countedIndices={plTapped}
                onTapObject={(idx) => handlePlTapObject(idx, 6, "fruits")}
              />
            )}

            {plTab === "animals" && (
              <CountingWorld3DCanvas
                area="animal_farm"
                count={8}
                scattered
                countedIndices={plTapped}
                onTapObject={(idx) => handlePlTapObject(idx, 8, "ducks")}
              />
            )}

            {plTab === "flowers" && (
              <>
                <CountingWorld3DCanvas area="flower_garden" count={11} scattered />
                <div className="flex justify-center gap-3 flex-wrap">
                  {[9, 11, 13, 15].map((opt) => (
                    <button
                      key={opt}
                      onClick={() => {
                        if (opt === 11) {
                          playSuccess();
                          setPlFeedback("Wonderful! There are 11 flowers in the garden!");
                          say("Wonderful! Eleven flowers!");
                        } else {
                          playError();
                          setPlFeedback("Good try! Count each flower carefully and try again.");
                          say("Good try! Let's count again.");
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

            {plTab === "match" && (
              <>
                <CountingWorld3DCanvas area="ocean" count={14} scattered />
                <div className="flex justify-center gap-3 flex-wrap">
                  {[12, 14, 16, 18].map((opt) => (
                    <button
                      key={opt}
                      onClick={() => {
                        if (opt === 14) {
                          playSuccess();
                          setPlFeedback("Wonderful! There are 14 fish in the ocean!");
                          say("Wonderful! Fourteen fish!");
                        } else {
                          playError();
                          setPlFeedback("Good try! Count the fish row by row and try again.");
                          say("Good try! Count the fish carefully.");
                        }
                      }}
                      className="w-16 h-16 rounded-2xl bg-sky-600 text-white font-black text-2xl shadow-sm hover:scale-105 cursor-pointer"
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              </>
            )}

            {plFeedback && (
              <div className="text-center font-black text-sm sm:text-base text-orange-800 bg-orange-50 py-2.5 px-4 rounded-2xl">
                {plFeedback}
              </div>
            )}

            <div className="flex justify-end pt-2">
              <button
                onClick={() => {
                  playClick();
                  setPtIdx(0);
                  setPtFillCount(0);
                  setPtSolved(false);
                  setPtFeedback("");
                  setPtCorrectFirst(0);
                  setPtHadMistake(false);
                  setPtStartTime(Date.now());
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
              kind={currentGame.mode === "fill_target" ? "tap" : "select"}
              instruction={
                currentGame.mode === "fill_target"
                  ? `Tap '+ Add 1 Fruit' until you reach ${currentGame.answer}!`
                  : "Count carefully and touch the correct answer below!"
              }
              onReplayVoice={() => say(currentGame.voice)}
            />

            <CountingWorld3DCanvas
              area={currentGame.area}
              count={currentGame.mode === "fill_target" ? ptFillCount : currentGame.count}
              scattered={currentGame.scattered}
            />

            {currentGame.mode === "fill_target" ? (
              <div className="flex justify-center">
                {!ptSolved && (
                  <button
                    onClick={handlePtAddOne}
                    className="px-7 py-3.5 rounded-2xl bg-orange-600 hover:bg-orange-700 text-white font-black text-base flex items-center gap-2 shadow-sm cursor-pointer"
                  >
                    <Plus className="w-5 h-5" />
                    <span>
                      Add 1 Fruit ({ptFillCount} / {currentGame.answer})
                    </span>
                  </button>
                )}
              </div>
            ) : (
              <div className="flex items-center justify-center gap-3 flex-wrap">
                {currentGame.options?.map((opt) => (
                  <button
                    key={String(opt)}
                    disabled={ptSolved}
                    onClick={() => handlePtChoice(opt)}
                    className={`px-5 py-4 min-w-[68px] rounded-2xl font-black text-xl sm:text-2xl shadow-md hover:scale-105 transition-transform cursor-pointer disabled:opacity-60 ${
                      ptSolved && opt === currentGame.answer
                        ? "bg-emerald-500 text-white"
                        : "bg-indigo-600 text-white"
                    }`}
                  >
                    {opt}
                  </button>
                ))}
              </div>
            )}

            {ptFeedback && (
              <div className="text-center font-black text-sm sm:text-base text-orange-800 bg-orange-50 py-2.5 px-4 rounded-2xl">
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
            badgeTitle="Super Counter!"
            discoverExplored={discCounted.length > 0}
            playLearnCompleted={plFeedback.length > 0}
            gamesCompleted={gamesCompletedCount}
            totalGames={PLAYTIME_GAMES.length}
            sessionAccuracy={finalAccuracy}
            sessionStars={earnedStars}
            accentBgClass="bg-orange-600 hover:bg-orange-700"
            onReplay={handleReplay}
            onGoToPlaytime={() => setSection("playtime")}
            onNextChapter={onNextChapter}
          />
        )}
      </div>
    </div>
  );
};
