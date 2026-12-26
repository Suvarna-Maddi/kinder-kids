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
  Droplets,
  Sparkles,
} from "lucide-react";
import { playClick, playPop, playSuccess, playError } from "@/lib/sounds";
import { speak, cancelSpeech } from "@/lib/tts";
import type { ChapterDefinition } from "../types";
import {
  create3DFruitBasket,
  create3DNumberBlock,
  createMontessoriStage,
  createWickerTexture,
} from "./nurseryModels";
import {
  logActivityAttempt,
  recordAssessmentCompletion,
} from "../analytics/mathAnalyticsStore";
import { NurseryGuidanceBanner } from "./NurseryGuidanceBanner";
import { announceMyStars } from "./nurseryVoiceScripts";

type SectionId = "discover" | "play_learn" | "playtime" | "my_stars";

const SECTIONS: Array<{ id: SectionId; label: string }> = [
  { id: "discover", label: "1. Discover" },
  { id: "play_learn", label: "2. Play & Learn" },
  { id: "playtime", label: "3. Playtime" },
  { id: "my_stars", label: "4. My Stars" },
];

// ---- CUSTOM REALISTIC 3D OBJECTS FOR ZERO CHAPTER ----

function createWaterGlass(fillLevel: number): THREE.Group {
  const g = new THREE.Group();

  // Glass outer wall (transparent physical glass)
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0xe0f2fe,
    transparent: true,
    opacity: 0.38,
    roughness: 0.08,
    metalness: 0.05,
    reflectivity: 0.9,
  });
  const wall = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.5, 1.55, 28, 1, true), glassMat);
  wall.position.y = 0.82;
  g.add(wall);

  // Thick glass bottom
  const bottom = new THREE.Mesh(
    new THREE.CylinderGeometry(0.5, 0.5, 0.14, 28),
    new THREE.MeshPhysicalMaterial({ color: 0xbae6fd, transparent: true, opacity: 0.55, roughness: 0.1 })
  );
  bottom.position.y = 0.07;
  bottom.castShadow = true;
  g.add(bottom);

  // Glass rim
  const rim = new THREE.Mesh(
    new THREE.TorusGeometry(0.62, 0.03, 12, 28),
    new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.1, metalness: 0.2 })
  );
  rim.rotation.x = Math.PI / 2;
  rim.position.y = 1.6;
  g.add(rim);

  // Water inside (if fillLevel > 0)
  if (fillLevel > 0.02) {
    const h = 1.25 * Math.min(1, fillLevel);
    const topR = 0.46 + (0.58 - 0.46) * Math.min(1, fillLevel);
    const water = new THREE.Mesh(
      new THREE.CylinderGeometry(topR, 0.46, h, 24),
      new THREE.MeshPhysicalMaterial({
        color: 0x38bdf8,
        transparent: true,
        opacity: 0.78,
        roughness: 0.1,
      })
    );
    water.position.y = 0.14 + h / 2;
    g.add(water);
  }

  return g;
}

function createCookiePlate(cookieCount: number): THREE.Group {
  const g = new THREE.Group();

  // White ceramic plate
  const plateMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.2, metalness: 0.05 });
  const plate = new THREE.Mesh(new THREE.CylinderGeometry(0.98, 0.76, 0.12, 32), plateMat);
  plate.position.y = 0.06;
  plate.receiveShadow = true;
  plate.castShadow = true;
  g.add(plate);

  // Plate decorative rim
  const rim = new THREE.Mesh(
    new THREE.TorusGeometry(0.94, 0.035, 12, 32),
    new THREE.MeshStandardMaterial({ color: 0x93c5fd, roughness: 0.3 })
  );
  rim.rotation.x = Math.PI / 2;
  rim.position.y = 0.12;
  g.add(rim);

  // Chocolate chip cookies
  const cookieMat = new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.85 });
  const chipMat = new THREE.MeshStandardMaterial({ color: 0x3b1d0a, roughness: 0.6 });
  const positions: Array<[number, number]> =
    cookieCount === 1
      ? [[0, 0]]
      : cookieCount === 2
      ? [[-0.32, 0.05], [0.32, -0.05]]
      : [[-0.34, 0.18], [0.34, 0.18], [0, -0.28]];

  positions.slice(0, cookieCount).forEach(([cx, cz]) => {
    const cookie = new THREE.Group();
    const dough = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.29, 0.09, 20), cookieMat);
    dough.castShadow = true;
    cookie.add(dough);
    // 4 chocolate chips per cookie
    [[-0.1, 0.08], [0.1, 0.09], [0.02, -0.11], [-0.11, -0.07]].forEach(([chx, chz]) => {
      const chip = new THREE.Mesh(new THREE.SphereGeometry(0.04, 8, 8), chipMat);
      chip.position.set(chx, 0.045, chz);
      cookie.add(chip);
    });
    cookie.position.set(cx, 0.16, cz);
    g.add(cookie);
  });

  return g;
}

function createToyBox(toyCount: number): THREE.Group {
  const g = new THREE.Group();

  const woodMat = new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.7 });
  const trimMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.5 });

  // Bottom + 4 walls (open top)
  const floor = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.12, 1.25), woodMat);
  floor.position.y = 0.06;
  floor.castShadow = true;
  g.add(floor);

  const front = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.72, 0.1), woodMat);
  front.position.set(0, 0.42, 0.58);
  front.castShadow = true;
  g.add(front);

  const back = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.72, 0.1), woodMat);
  back.position.set(0, 0.42, -0.58);
  back.castShadow = true;
  g.add(back);

  const left = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.72, 1.25), trimMat);
  left.position.set(-0.8, 0.42, 0);
  left.castShadow = true;
  g.add(left);

  const right = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.72, 1.25), trimMat);
  right.position.set(0.8, 0.42, 0);
  right.castShadow = true;
  g.add(right);

  // Toys inside the box
  if (toyCount >= 1) {
    const ball = new THREE.Mesh(
      new THREE.SphereGeometry(0.28, 20, 20),
      new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.3 })
    );
    ball.position.set(-0.42, 0.48, 0.05);
    ball.castShadow = true;
    g.add(ball);
  }
  if (toyCount >= 2) {
    const block = new THREE.Mesh(
      new THREE.BoxGeometry(0.42, 0.42, 0.42),
      new THREE.MeshStandardMaterial({ color: 0x3b82f6, roughness: 0.35 })
    );
    block.position.set(0.05, 0.48, -0.08);
    block.rotation.y = 0.35;
    block.castShadow = true;
    g.add(block);
  }
  if (toyCount >= 3) {
    const cone = new THREE.Mesh(
      new THREE.ConeGeometry(0.26, 0.52, 18),
      new THREE.MeshStandardMaterial({ color: 0x22c55e, roughness: 0.35 })
    );
    cone.position.set(0.45, 0.52, 0.08);
    cone.castShadow = true;
    g.add(cone);
  }

  return g;
}

// ---- 3D ZERO LEARNING STAGE ----
type ZeroSceneItem = {
  id: string;
  kind: "basket" | "glass" | "plate" | "toybox";
  count: number; // for glass: 0 = empty, 1 = full
  label?: string;
};

const Zero3DCanvas: React.FC<{
  items: ZeroSceneItem[];
  showBigZero?: boolean;
  pouringGlass?: boolean;
  highlightedId?: string | null;
  onSelect?: (id: string) => void;
}> = ({ items, showBigZero = false, pouringGlass = false, highlightedId = null, onSelect }) => {
  const mountRef = useRef<HTMLDivElement>(null);
  const stateRef = useRef({ highlightedId, pouringGlass, onSelect });
  stateRef.current = { highlightedId, pouringGlass, onSelect };

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const w = container.clientWidth || 720;
    const h = container.clientHeight || 340;
    const asp = w / h;

    const scene = new THREE.Scene();
    createMontessoriStage(scene);
    const wickerTex = createWickerTexture();

    const z = asp < 1.35 ? 8.8 * (1.35 / Math.max(0.75, asp)) : 7.9;
    const camera = new THREE.PerspectiveCamera(40, asp, 0.1, 60);
    camera.position.set(0, 3.3, z);
    camera.lookAt(0, 0.85, 0);

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(w, h);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(renderer.domElement);

    const interactive: Array<{ id: string; group: THREE.Group }> = [];

    const totalSlots = items.length + (showBigZero ? 1 : 0);
    const spacing = totalSlots <= 2 ? 3.1 : 2.65;
    const startX = -((totalSlots - 1) * spacing) / 2;

    let slotCursor = 0;

    if (showBigZero) {
      const zeroBlock = create3DNumberBlock(0, "#8b5cf6");
      zeroBlock.scale.setScalar(1.3);
      zeroBlock.position.set(startX + slotCursor * spacing, 0, 0.1);
      scene.add(zeroBlock);
      interactive.push({ id: "zero-block", group: zeroBlock });
      slotCursor += 1;
    }

    items.forEach((item) => {
      let mesh: THREE.Group;
      if (item.kind === "basket") {
        mesh = create3DFruitBasket(item.count, wickerTex);
        mesh.scale.setScalar(items.length === 1 ? 1.3 : 1.05);
      } else if (item.kind === "glass") {
        mesh = createWaterGlass(item.count);
        mesh.scale.setScalar(items.length === 1 ? 1.25 : 1.0);
      } else if (item.kind === "plate") {
        mesh = createCookiePlate(item.count);
        mesh.scale.setScalar(items.length === 1 ? 1.25 : 1.02);
      } else {
        mesh = createToyBox(item.count);
        mesh.scale.setScalar(items.length === 1 ? 1.22 : 0.96);
      }
      mesh.position.set(startX + slotCursor * spacing, 0, 0.1);
      scene.add(mesh);
      interactive.push({ id: item.id, group: mesh });
      slotCursor += 1;
    });

    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    const onPointerDown = (e: PointerEvent) => {
      if (!stateRef.current.onSelect) return;
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      for (const it of interactive) {
        if (it.id !== "zero-block" && raycaster.intersectObject(it.group, true).length > 0) {
          stateRef.current.onSelect(it.id);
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

      interactive.forEach((it) => {
        if (it.id === "zero-block") {
          it.group.position.y = Math.sin(t * 3) * 0.08;
          it.group.rotation.y = Math.sin(t * 1.4) * 0.18;
        } else if (stateRef.current.highlightedId === it.id) {
          it.group.position.y = 0.18 + Math.sin(t * 6) * 0.06;
        } else {
          it.group.position.y += (0 - it.group.position.y) * 0.12;
        }

        // Smooth tilt animation when pouring water out of glass
        if (stateRef.current.pouringGlass && it.id === "discover-glass") {
          it.group.rotation.z += (-0.85 - it.group.rotation.z) * 0.1;
        } else if (it.id === "discover-glass") {
          it.group.rotation.z += (0 - it.group.rotation.z) * 0.12;
        }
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
  }, [JSON.stringify(items), showBigZero]);

  return (
    <div
      ref={mountRef}
      className="w-full h-[270px] sm:h-[330px] rounded-3xl overflow-hidden border-2 border-violet-200 shadow-inner bg-amber-50 cursor-pointer"
    />
  );
};

// ---- PLAY & LEARN ACTIVITIES ----
type PlayLearnTab = "empty_or_not" | "take_away" | "match_zero" | "make_empty";

// ---- PLAYTIME GAMES (5 Short, Varied Games) ----
interface ZeroPlaytimeGame {
  id: string;
  mode: "pick_empty" | "remove_all";
  title: string;
  voice: string;
  items: ZeroSceneItem[];
  correctId?: string;
  showBigZero?: boolean;
}

const PLAYTIME_GAMES: ZeroPlaytimeGame[] = [
  {
    id: "zero-pt-1-baskets",
    mode: "pick_empty",
    title: "Find the empty basket with ZERO apples!",
    voice: "Look at the three fruit baskets. Tap the empty basket that has zero apples!",
    items: [
      { id: "b1", kind: "basket", count: 3, label: "Basket A" },
      { id: "b2", kind: "basket", count: 0, label: "Basket B" },
      { id: "b3", kind: "basket", count: 2, label: "Basket C" },
    ],
    correctId: "b2",
  },
  {
    id: "zero-pt-2-cookies",
    mode: "pick_empty",
    title: "Which plate has ZERO cookies?",
    voice: "Look at the three cookie plates. Tap the plate with zero cookies!",
    items: [
      { id: "p1", kind: "plate", count: 3, label: "Plate 1" },
      { id: "p2", kind: "plate", count: 2, label: "Plate 2" },
      { id: "p3", kind: "plate", count: 0, label: "Plate 3" },
    ],
    correctId: "p3",
  },
  {
    id: "zero-pt-3-toybox",
    mode: "remove_all",
    title: "Take all 3 toys out of the toy box to make ZERO!",
    voice: "Tap the button to take all three toys out of the box until zero toys remain!",
    items: [{ id: "tb1", kind: "toybox", count: 3, label: "Toy Box" }],
  },
  {
    id: "zero-pt-4-match-glass",
    mode: "pick_empty",
    title: "Match the number 0 with the empty glass!",
    voice: "Look at the big number zero! Tap the empty glass that matches zero!",
    items: [
      { id: "g1", kind: "glass", count: 0, label: "Glass 1" },
      { id: "g2", kind: "glass", count: 1, label: "Glass 2" },
    ],
    correctId: "g1",
    showBigZero: true,
  },
  {
    id: "zero-pt-5-groups",
    mode: "pick_empty",
    title: "Which container has NOTHING inside?",
    voice: "Look carefully at these containers. Tap the one that has nothing inside — zero!",
    items: [
      { id: "m1", kind: "basket", count: 2, label: "Fruit Basket" },
      { id: "m2", kind: "plate", count: 0, label: "Empty Plate" },
      { id: "m3", kind: "toybox", count: 2, label: "Toy Box" },
    ],
    correctId: "m2",
  },
];

interface Props {
  chapter: ChapterDefinition;
  onBack: () => void;
  onCompleteChapter: (scorePct: number) => void;
  onNextChapter?: () => void;
}

export const NurseryCh5ZeroPlayer: React.FC<Props> = ({
  chapter,
  onBack,
  onCompleteChapter,
  onNextChapter,
}) => {
  const [section, setSection] = useState<SectionId>("discover");
  const [muted, setMuted] = useState(false);

  // ---- SECTION 1: DISCOVER ----
  const [discoverDemo, setDiscoverDemo] = useState<"apples" | "water">("apples");
  const [discoverApples, setDiscoverApples] = useState(3);
  const [discoverWater, setDiscoverWater] = useState(1);
  const [isPouring, setIsPouring] = useState(false);

  // ---- SECTION 2: PLAY & LEARN ----
  const [plTab, setPlTab] = useState<PlayLearnTab>("empty_or_not");
  const [plTakeCount, setPlTakeCount] = useState(3);
  const [plToyCount, setPlToyCount] = useState(3);
  const [plHighlight, setPlHighlight] = useState<string | null>(null);
  const [plFeedback, setPlFeedback] = useState("");

  // ---- SECTION 3: PLAYTIME ----
  const [ptIdx, setPtIdx] = useState(0);
  const [ptToyCount, setPtToyCount] = useState(3);
  const [ptSolved, setPtSolved] = useState(false);
  const [ptHighlight, setPtHighlight] = useState<string | null>(null);
  const [ptFeedback, setPtFeedback] = useState("");
  const [ptCorrectFirst, setPtCorrectFirst] = useState(0);
  const [ptHadMistake, setPtHadMistake] = useState(false);
  const [ptStartTime, setPtStartTime] = useState(() => Date.now());
  const [earnedStars, setEarnedStars] = useState(3);

  const say = useCallback(
    (text: string) => {
      cancelSpeech();
      if (!muted) {
        speak(text, { rate: 0.96, pitch: 1.1 });
      }
    },
    [muted]
  );

  useEffect(() => {
    return () => cancelSpeech();
  }, []);

  useEffect(() => {
    if (section === "discover") {
      say("Welcome to the fruit shop! Here are 3 apples in the basket. Take them out one by one to discover zero!");
    } else if (section === "play_learn") {
      say("Let's find zero! Tap the empty basket with no apples inside.");
    } else if (section === "playtime") {
      const g = PLAYTIME_GAMES[ptIdx];
      if (g) say(g.voice);
    } else if (section === "my_stars") {
      announceMyStars(earnedStars, chapter.title, muted);
    }
  }, [section]);

  // ---- DISCOVER HANDLERS ----
  const handleTakeDiscoverApple = () => {
    if (discoverApples <= 0) return;
    playPop();
    const next = discoverApples - 1;
    setDiscoverApples(next);
    if (next === 0) {
      playSuccess();
      say("Look! There are no apples left. That means zero! Zero means nothing is inside!");
    } else {
      say(`Now there ${next === 1 ? "is 1 apple" : `are ${next} apples`} left!`);
    }
  };

  const handlePourWater = () => {
    if (discoverWater <= 0 || isPouring) return;
    playPop();
    setIsPouring(true);
    say("Pouring all the water out...");
    window.setTimeout(() => {
      setDiscoverWater(0);
      setIsPouring(false);
      playSuccess();
      say("The glass is empty! Zero water is left. Zero means nothing is inside!");
    }, 900);
  };

  // ---- PLAY & LEARN HANDLERS ----
  const switchPlTab = (tab: PlayLearnTab) => {
    playClick();
    setPlTab(tab);
    setPlHighlight(null);
    setPlFeedback("");
    if (tab === "empty_or_not") {
      say("Look at the three baskets. Tap the empty basket!");
    } else if (tab === "take_away") {
      setPlTakeCount(3);
      say("Take all three apples out of the basket one by one until zero are left!");
    } else if (tab === "match_zero") {
      say("Look at the big number zero! Find the empty glass that represents zero.");
    } else if (tab === "make_empty") {
      setPlToyCount(3);
      say("Take all the toys out of the toy box to make it empty — zero toys!");
    }
  };

  const handlePlPick = (id: string, correctId: string) => {
    if (id === correctId) {
      playSuccess();
      setPlHighlight(id);
      setPlFeedback("Correct! That container is empty — it has ZERO (0)!");
      say("Correct! Nothing is inside. That means zero!");
    } else {
      playError();
      setPlFeedback("That one still has things inside! Look for the empty one.");
      say("That one is not empty. Try finding the empty one!");
    }
  };

  // ---- PLAYTIME HANDLERS ----
  const currentGame = PLAYTIME_GAMES[ptIdx];

  const completePtQuestion = (firstTry: boolean) => {
    const durationMs = Date.now() - ptStartTime;
    logActivityAttempt({
      chapterId: chapter.id,
      conceptId: "understanding-zero",
      activityId: currentGame.id,
      stage: "quiz",
      correct: firstTry,
      attempts: firstTry ? 1 : 2,
      hintsUsed: 0,
      timeSpentMs: durationMs,
    });
    if (firstTry) setPtCorrectFirst((c) => c + 1);
    setPtSolved(true);
  };

  const handlePtPick = (id: string) => {
    if (ptSolved || currentGame.mode !== "pick_empty") return;
    if (id === currentGame.correctId) {
      playSuccess();
      setPtHighlight(id);
      setPtFeedback("Great job! That one has ZERO (0)!");
      say("Great job! That one is empty — zero!");
      completePtQuestion(!ptHadMistake);
    } else {
      playError();
      setPtHadMistake(true);
      setPtFeedback("That one still has items inside! Look for the empty one.");
      say("Try again! Find the one with nothing inside.");
    }
  };

  const handlePtRemoveToy = () => {
    if (ptSolved || ptToyCount <= 0) return;
    playPop();
    const next = ptToyCount - 1;
    setPtToyCount(next);
    if (next === 0) {
      playSuccess();
      setPtFeedback("Awesome! The toy box is empty — ZERO (0) toys left!");
      say("Awesome! There are zero toys left in the box!");
      completePtQuestion(true);
    } else {
      setPtFeedback(`${next} ${next === 1 ? "toy" : "toys"} left! Take another one out.`);
      say(`${next} left!`);
    }
  };

  const handleNextPlaytime = () => {
    playClick();
    if (ptIdx + 1 < PLAYTIME_GAMES.length) {
      const next = ptIdx + 1;
      setPtIdx(next);
      setPtToyCount(3);
      setPtSolved(false);
      setPtHighlight(null);
      setPtFeedback("");
      setPtHadMistake(false);
      setPtStartTime(Date.now());
      say(PLAYTIME_GAMES[next].voice);
    } else {
      const scorePct = Math.round((ptCorrectFirst / PLAYTIME_GAMES.length) * 100);
      const stars = scorePct >= 90 ? 5 : scorePct >= 75 ? 4 : scorePct >= 55 ? 3 : scorePct >= 35 ? 2 : 1;
      setEarnedStars(stars);
      recordAssessmentCompletion(
        chapter.id,
        "understanding-zero",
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
    setDiscoverDemo("apples");
    setDiscoverApples(3);
    setDiscoverWater(1);
    setPlTab("empty_or_not");
    setPlTakeCount(3);
    setPlToyCount(3);
    setPlHighlight(null);
    setPlFeedback("");
    setPtIdx(0);
    setPtToyCount(3);
    setPtSolved(false);
    setPtHighlight(null);
    setPtFeedback("");
    setPtCorrectFirst(0);
    setPtHadMistake(false);
    setPtStartTime(Date.now());
    setSection("discover");
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-violet-50 via-white to-amber-50/40 pb-16">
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
            <span>Nursery Chapters</span>
          </button>

          <div className="flex items-center gap-2">
            <span className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-violet-100 text-violet-800 font-black text-xs">
              <Sparkles className="w-3.5 h-3.5" />
              {chapter.title}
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
              {muted ? <VolumeX className="w-4 h-4 text-rose-500" /> : <Volume2 className="w-4 h-4 text-violet-600" />}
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
                    ? "bg-violet-600 text-white shadow-sm"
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
                  The Magic of Zero (0)
                </h2>
                <p className="text-sm text-slate-600 font-semibold">
                  See what happens when everything is taken away — zero means nothing is left!
                </p>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => {
                    playClick();
                    setDiscoverDemo("apples");
                    setDiscoverApples(3);
                    say("Here are 3 apples in the basket. Take them out one by one!");
                  }}
                  className={`px-3.5 py-2 rounded-2xl font-black text-xs cursor-pointer border-2 ${
                    discoverDemo === "apples"
                      ? "bg-rose-500 text-white border-rose-600"
                      : "bg-slate-50 text-slate-700 border-slate-200"
                  }`}
                >
                  Apple Basket
                </button>
                <button
                  onClick={() => {
                    playClick();
                    setDiscoverDemo("water");
                    setDiscoverWater(1);
                    setIsPouring(false);
                    say("Here is a full glass of water. Tap Pour Water Out to make it zero!");
                  }}
                  className={`px-3.5 py-2 rounded-2xl font-black text-xs flex items-center gap-1 cursor-pointer border-2 ${
                    discoverDemo === "water"
                      ? "bg-sky-500 text-white border-sky-600"
                      : "bg-slate-50 text-slate-700 border-slate-200"
                  }`}
                >
                  <Droplets className="w-3.5 h-3.5" />
                  Water Glass
                </button>
              </div>
            </div>

            {discoverDemo === "apples" ? (
              <>
                <NurseryGuidanceBanner
                  kind="tap"
                  instruction="Tap the basket or 'Take 1 Apple Out' until 0 apples are left!"
                  onReplayVoice={() =>
                    say("Tap Take 1 Apple Out until zero apples are left in the basket!")
                  }
                />
                <Zero3DCanvas
                  items={[{ id: "discover-basket", kind: "basket", count: discoverApples }]}
                  showBigZero={discoverApples === 0}
                  onSelect={() => handleTakeDiscoverApple()}
                />
                <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-violet-50 rounded-2xl p-4">
                  <div className="text-center sm:text-left">
                    <div className="text-2xl sm:text-3xl font-black text-violet-900">
                      {discoverApples === 0
                        ? "0 Apples — Empty! Zero means nothing!"
                        : `${discoverApples} ${discoverApples === 1 ? "Apple" : "Apples"} in Basket`}
                    </div>
                  </div>
                  <div className="flex gap-2">
                    {discoverApples > 0 ? (
                      <button
                        onClick={handleTakeDiscoverApple}
                        className="px-5 py-3 rounded-2xl bg-rose-500 hover:bg-rose-600 text-white font-black text-sm shadow-sm cursor-pointer"
                      >
                        Take 1 Apple Out
                      </button>
                    ) : (
                      <button
                        onClick={() => {
                          playClick();
                          setDiscoverApples(3);
                          say("3 apples are back in the basket!");
                        }}
                        className="px-5 py-3 rounded-2xl bg-slate-800 hover:bg-slate-900 text-white font-black text-sm cursor-pointer"
                      >
                        Put 3 Apples Back
                      </button>
                    )}
                  </div>
                </div>
              </>
            ) : (
              <>
                <NurseryGuidanceBanner
                  kind="tap"
                  instruction="Tap the glass or 'Pour Water Out' to empty the glass to zero!"
                  onReplayVoice={() => say("Tap Pour Water Out to make the glass empty — zero!")}
                />
                <Zero3DCanvas
                  items={[{ id: "discover-glass", kind: "glass", count: discoverWater }]}
                  showBigZero={discoverWater === 0}
                  pouringGlass={isPouring}
                  onSelect={() => handlePourWater()}
                />
                <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-sky-50 rounded-2xl p-4">
                  <div className="text-2xl sm:text-3xl font-black text-sky-900">
                    {discoverWater === 0
                      ? "0 Water — Empty Glass!"
                      : "Full Glass of Water"}
                  </div>
                  {discoverWater > 0 ? (
                    <button
                      onClick={handlePourWater}
                      disabled={isPouring}
                      className="px-5 py-3 rounded-2xl bg-sky-500 hover:bg-sky-600 text-white font-black text-sm shadow-sm cursor-pointer disabled:opacity-60"
                    >
                      {isPouring ? "Pouring..." : "Pour Water Out"}
                    </button>
                  ) : (
                    <button
                      onClick={() => {
                        playClick();
                        setDiscoverWater(1);
                        say("The glass is full of water again!");
                      }}
                      className="px-5 py-3 rounded-2xl bg-slate-800 hover:bg-slate-900 text-white font-black text-sm cursor-pointer"
                    >
                      Fill Glass Again
                    </button>
                  )}
                </div>
              </>
            )}

            <div className="flex justify-end pt-2">
              <button
                onClick={() => {
                  playClick();
                  setSection("play_learn");
                }}
                className="px-6 py-3 rounded-2xl bg-violet-600 hover:bg-violet-700 text-white font-black text-sm flex items-center gap-2 shadow-sm cursor-pointer"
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
            {/* 4 Activity Tabs */}
            <NurseryGuidanceBanner
              kind={plTab === "take_away" || plTab === "make_empty" ? "tap" : "select"}
              instruction={
                plTab === "empty_or_not"
                  ? "Tap the empty basket with ZERO apples inside!"
                  : plTab === "take_away"
                  ? "Tap 'Take 1 Apple Out' until 0 apples remain!"
                  : plTab === "match_zero"
                  ? "Touch the empty glass that matches the big number 0!"
                  : "Tap 'Take 1 Toy Out' until 0 toys are left in the box!"
              }
              onReplayVoice={() =>
                say(
                  plTab === "empty_or_not"
                    ? "Tap the empty basket with zero apples!"
                    : plTab === "take_away"
                    ? "Take all the apples out to reach zero!"
                    : plTab === "match_zero"
                    ? "Touch the empty glass that matches zero!"
                    : "Take every toy out of the box to make it zero!"
                )
              }
            />
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {(
                [
                  { id: "empty_or_not", label: "A. Empty Basket" },
                  { id: "take_away", label: "B. Take Away" },
                  { id: "match_zero", label: "C. Match Zero (0)" },
                  { id: "make_empty", label: "D. Make It Empty" },
                ] as Array<{ id: PlayLearnTab; label: string }>
              ).map((t) => (
                <button
                  key={t.id}
                  onClick={() => switchPlTab(t.id)}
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

            {/* Activity A: Empty or Not Empty */}
            {plTab === "empty_or_not" && (
              <>
                <p className="text-center text-base sm:text-lg font-black text-slate-900">
                  Tap the EMPTY basket with ZERO apples!
                </p>
                <Zero3DCanvas
                  items={[
                    { id: "a1", kind: "basket", count: 3 },
                    { id: "a2", kind: "basket", count: 0 },
                    { id: "a3", kind: "basket", count: 2 },
                  ]}
                  highlightedId={plHighlight}
                  onSelect={(id) => handlePlPick(id, "a2")}
                />
                <div className="grid grid-cols-3 gap-3">
                  {[
                    { id: "a1", label: "Left Basket" },
                    { id: "a2", label: "Middle Basket" },
                    { id: "a3", label: "Right Basket" },
                  ].map((b) => (
                    <button
                      key={b.id}
                      onClick={() => handlePlPick(b.id, "a2")}
                      className="py-3 rounded-2xl bg-violet-100 hover:bg-violet-200 text-violet-900 font-black text-sm cursor-pointer"
                    >
                      {b.label}
                    </button>
                  ))}
                </div>
              </>
            )}

            {/* Activity B: Take Everything Away */}
            {plTab === "take_away" && (
              <>
                <p className="text-center text-base sm:text-lg font-black text-slate-900">
                  Remove all the apples one by one to reach ZERO (0)!
                </p>
                <Zero3DCanvas
                  items={[{ id: "b-basket", kind: "basket", count: plTakeCount }]}
                  showBigZero={plTakeCount === 0}
                  onSelect={() => {
                    if (plTakeCount > 0) {
                      playPop();
                      const next = plTakeCount - 1;
                      setPlTakeCount(next);
                      if (next === 0) {
                        playSuccess();
                        setPlFeedback("Zero! All apples are gone — 0 left!");
                        say("Zero! All apples are gone. Nothing is left!");
                      } else {
                        setPlFeedback(`${next} ${next === 1 ? "apple" : "apples"} left!`);
                        say(`${next} left!`);
                      }
                    }
                  }}
                />
                <div className="flex justify-center gap-3">
                  {plTakeCount > 0 ? (
                    <button
                      onClick={() => {
                        playPop();
                        const next = plTakeCount - 1;
                        setPlTakeCount(next);
                        if (next === 0) {
                          playSuccess();
                          setPlFeedback("Zero! All apples are gone — 0 left!");
                          say("Zero! All apples are gone. Nothing is left!");
                        } else {
                          setPlFeedback(`${next} ${next === 1 ? "apple" : "apples"} left!`);
                          say(`${next} left!`);
                        }
                      }}
                      className="px-6 py-3 rounded-2xl bg-rose-500 hover:bg-rose-600 text-white font-black text-base shadow-sm cursor-pointer"
                    >
                      Take 1 Apple Out ({plTakeCount} left)
                    </button>
                  ) : (
                    <button
                      onClick={() => {
                        playClick();
                        setPlTakeCount(3);
                        setPlFeedback("");
                      }}
                      className="px-6 py-3 rounded-2xl bg-slate-800 text-white font-black text-sm cursor-pointer"
                    >
                      Try Again
                    </button>
                  )}
                </div>
              </>
            )}

            {/* Activity C: Match Zero */}
            {plTab === "match_zero" && (
              <>
                <p className="text-center text-base sm:text-lg font-black text-slate-900">
                  Which glass matches the big number 0?
                </p>
                <Zero3DCanvas
                  showBigZero
                  items={[
                    { id: "c1", kind: "glass", count: 1 },
                    { id: "c2", kind: "glass", count: 0 },
                  ]}
                  highlightedId={plHighlight}
                  onSelect={(id) => handlePlPick(id, "c2")}
                />
                <div className="grid grid-cols-2 gap-3 max-w-md mx-auto">
                  <button
                    onClick={() => handlePlPick("c1", "c2")}
                    className="py-3 rounded-2xl bg-sky-100 hover:bg-sky-200 text-sky-900 font-black text-sm cursor-pointer"
                  >
                    Full Glass
                  </button>
                  <button
                    onClick={() => handlePlPick("c2", "c2")}
                    className="py-3 rounded-2xl bg-violet-100 hover:bg-violet-200 text-violet-900 font-black text-sm cursor-pointer"
                  >
                    Empty Glass
                  </button>
                </div>
              </>
            )}

            {/* Activity D: Make It Empty (Toy Box) */}
            {plTab === "make_empty" && (
              <>
                <p className="text-center text-base sm:text-lg font-black text-slate-900">
                  Take every toy out of the toy box until 0 toys remain!
                </p>
                <Zero3DCanvas
                  items={[{ id: "d-box", kind: "toybox", count: plToyCount }]}
                  showBigZero={plToyCount === 0}
                />
                <div className="flex justify-center">
                  {plToyCount > 0 ? (
                    <button
                      onClick={() => {
                        playPop();
                        const next = plToyCount - 1;
                        setPlToyCount(next);
                        if (next === 0) {
                          playSuccess();
                          setPlFeedback("Empty! Zero (0) toys are left in the box!");
                          say("Empty! Zero toys are left in the box!");
                        } else {
                          setPlFeedback(`${next} ${next === 1 ? "toy" : "toys"} still inside!`);
                          say(`${next} left!`);
                        }
                      }}
                      className="px-6 py-3 rounded-2xl bg-amber-500 hover:bg-amber-600 text-white font-black text-base shadow-sm cursor-pointer"
                    >
                      Take 1 Toy Out ({plToyCount} left)
                    </button>
                  ) : (
                    <button
                      onClick={() => {
                        playClick();
                        setPlToyCount(3);
                        setPlFeedback("");
                      }}
                      className="px-6 py-3 rounded-2xl bg-slate-800 text-white font-black text-sm cursor-pointer"
                    >
                      Put Toys Back
                    </button>
                  )}
                </div>
              </>
            )}

            {plFeedback && (
              <div className="text-center font-black text-sm sm:text-base text-violet-800 bg-violet-50 py-2.5 px-4 rounded-2xl">
                {plFeedback}
              </div>
            )}

            <div className="flex justify-end pt-2">
              <button
                onClick={() => {
                  playClick();
                  setPtIdx(0);
                  setPtToyCount(3);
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
              kind={currentGame.mode === "remove_all" ? "tap" : "select"}
              instruction={
                currentGame.mode === "remove_all"
                  ? "Tap 'Take 1 Toy Out' until 0 toys are left!"
                  : "Tap the empty container (with ZERO inside) in 3D or below!"
              }
              onReplayVoice={() => say(currentGame.voice)}
            />

            <Zero3DCanvas
              items={
                currentGame.mode === "remove_all"
                  ? [{ id: "tb1", kind: "toybox", count: ptToyCount }]
                  : currentGame.items
              }
              showBigZero={
                currentGame.showBigZero ||
                (currentGame.mode === "remove_all" && ptToyCount === 0)
              }
              highlightedId={ptHighlight}
              onSelect={(id) => {
                if (currentGame.mode === "pick_empty") handlePtPick(id);
                else handlePtRemoveToy();
              }}
            />

            {currentGame.mode === "pick_empty" ? (
              <div
                className={`grid gap-3 ${
                  currentGame.items.length === 2 ? "grid-cols-2 max-w-md mx-auto" : "grid-cols-3"
                }`}
              >
                {currentGame.items.map((item) => (
                  <button
                    key={item.id}
                    disabled={ptSolved}
                    onClick={() => handlePtPick(item.id)}
                    className={`py-3 px-2 rounded-2xl font-black text-sm transition-all cursor-pointer border-2 ${
                      ptHighlight === item.id
                        ? "bg-emerald-500 text-white border-emerald-600"
                        : "bg-violet-50 hover:bg-violet-100 text-violet-900 border-violet-200"
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            ) : (
              <div className="flex justify-center">
                {!ptSolved && (
                  <button
                    onClick={handlePtRemoveToy}
                    className="px-7 py-3.5 rounded-2xl bg-amber-500 hover:bg-amber-600 text-white font-black text-base shadow-sm cursor-pointer"
                  >
                    Take 1 Toy Out ({ptToyCount} left)
                  </button>
                )}
              </div>
            )}

            {ptFeedback && (
              <div className="text-center font-black text-sm sm:text-base text-violet-800 bg-violet-50 py-2.5 px-4 rounded-2xl">
                {ptFeedback}
              </div>
            )}

            {ptSolved && (
              <div className="flex justify-center pt-1">
                <button
                  onClick={handleNextPlaytime}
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
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-3xl border-2 border-amber-200 shadow-md p-6 sm:p-10 text-center space-y-5"
          >
            <div className="w-20 h-20 mx-auto rounded-full bg-amber-100 flex items-center justify-center">
              <Trophy className="w-10 h-10 text-amber-500" />
            </div>

            <div className="flex items-center justify-center gap-2">
              {[1, 2, 3, 4, 5].map((s) => (
                <Star
                  key={s}
                  className={`w-10 h-10 ${
                    s <= earnedStars
                      ? "text-amber-400 fill-amber-400 drop-shadow-sm"
                      : "text-slate-200"
                  }`}
                />
              ))}
            </div>

            <div>
              <h2 className="text-2xl sm:text-3xl font-black text-slate-900">
                Zero Hero!
              </h2>
              <p className="text-slate-600 font-semibold mt-1">
                You completed all {PLAYTIME_GAMES.length} Zero (0) games!
              </p>
            </div>

            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-emerald-50 text-emerald-700 font-black text-sm">
              <CheckCircle2 className="w-4 h-4" />
              <span>5 / 5 Activities Completed</span>
            </div>

            <div className="flex items-center justify-center gap-3 flex-wrap pt-2">
              <button
                onClick={handleReplay}
                className="px-5 py-3 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-black text-sm flex items-center gap-2 cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Replay Chapter</span>
              </button>
              {onNextChapter && (
                <button
                  onClick={() => {
                    cancelSpeech();
                    playClick();
                    onNextChapter();
                  }}
                  className="px-6 py-3 rounded-2xl bg-violet-600 hover:bg-violet-700 text-white font-black text-sm flex items-center gap-2 shadow-sm cursor-pointer"
                >
                  <span>Next Chapter</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              )}
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
};
