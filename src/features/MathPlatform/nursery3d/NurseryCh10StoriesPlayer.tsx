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
} from "lucide-react";
import { playClick, playPop, playSuccess, playError } from "@/lib/sounds";
import { speak, cancelSpeech } from "@/lib/tts";
import type { ChapterDefinition } from "../types";
import {
  logActivityAttempt,
  recordAssessmentCompletion,
} from "../analytics/mathAnalyticsStore";
import { NurseryGuidanceBanner } from "./NurseryGuidanceBanner";
import { announceMyStars } from "./nurseryVoiceScripts";

type SectionId = "discover" | "play_learn" | "playtime" | "my_stars";
type TownEnv = "toy_shop" | "fruit_shop" | "playground" | "bakery";
type StoryObjectKind = "car" | "apple" | "ball" | "cupcake" | "balloon" | "cookie";

const SECTIONS: Array<{ id: SectionId; label: string }> = [
  { id: "discover", label: "1. Discover" },
  { id: "play_learn", label: "2. Play & Learn" },
  { id: "playtime", label: "3. Playtime" },
  { id: "my_stars", label: "4. My Stars" },
];

// ---- REALISTIC 3D MINIATURE TOWN CHARACTERS & OBJECTS ----

function createFriendlyCharacter(shirtColor: number, hatColor: number): THREE.Group {
  const g = new THREE.Group();
  const body = new THREE.Mesh(
    new THREE.CylinderGeometry(0.28, 0.34, 0.72, 16),
    new THREE.MeshStandardMaterial({ color: shirtColor, roughness: 0.5 })
  );
  body.position.y = 0.36;
  body.castShadow = true;
  g.add(body);

  const head = new THREE.Mesh(
    new THREE.SphereGeometry(0.25, 18, 18),
    new THREE.MeshStandardMaterial({ color: 0xfde68a, roughness: 0.55 })
  );
  head.position.y = 0.94;
  head.castShadow = true;
  g.add(head);

  const hat = new THREE.Mesh(
    new THREE.ConeGeometry(0.24, 0.28, 16),
    new THREE.MeshStandardMaterial({ color: hatColor, roughness: 0.45 })
  );
  hat.position.y = 1.24;
  g.add(hat);

  // Friendly eyes
  const eyeMat = new THREE.MeshBasicMaterial({ color: 0x0f172a });
  [-0.08, 0.08].forEach((ex) => {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.03, 8, 8), eyeMat);
    eye.position.set(ex, 0.96, 0.22);
    g.add(eye);
  });

  return g;
}

function create3DToyCar(colorHex: number): THREE.Group {
  const g = new THREE.Group();
  const body = new THREE.Mesh(
    new THREE.BoxGeometry(0.95, 0.3, 0.52),
    new THREE.MeshStandardMaterial({ color: colorHex, roughness: 0.28, metalness: 0.15 })
  );
  body.position.y = 0.28;
  body.castShadow = true;
  g.add(body);

  const cabin = new THREE.Mesh(
    new THREE.BoxGeometry(0.52, 0.26, 0.46),
    new THREE.MeshStandardMaterial({ color: 0xbae6fd, roughness: 0.15, metalness: 0.2 })
  );
  cabin.position.set(-0.04, 0.54, 0);
  cabin.castShadow = true;
  g.add(cabin);

  const wMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.5 });
  [-0.28, 0.28].forEach((wx) => {
    [-0.27, 0.27].forEach((wz) => {
      const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.08, 14), wMat);
      wheel.rotation.x = Math.PI / 2;
      wheel.position.set(wx, 0.14, wz);
      g.add(wheel);
    });
  });

  return g;
}

function create3DApple(): THREE.Group {
  const g = new THREE.Group();
  const body = new THREE.Mesh(
    new THREE.SphereGeometry(0.3, 18, 18),
    new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.25 })
  );
  body.position.y = 0.28;
  body.castShadow = true;
  g.add(body);
  const stem = new THREE.Mesh(
    new THREE.CylinderGeometry(0.02, 0.025, 0.16, 8),
    new THREE.MeshStandardMaterial({ color: 0x78350f })
  );
  stem.position.y = 0.6;
  g.add(stem);
  const leaf = new THREE.Mesh(
    new THREE.SphereGeometry(0.1, 8, 8),
    new THREE.MeshStandardMaterial({ color: 0x16a34a })
  );
  leaf.scale.set(1.5, 0.25, 0.8);
  leaf.position.set(0.11, 0.61, 0);
  g.add(leaf);
  return g;
}

function create3DBall(colorHex: number): THREE.Group {
  const g = new THREE.Group();
  const sphere = new THREE.Mesh(
    new THREE.SphereGeometry(0.32, 20, 20),
    new THREE.MeshStandardMaterial({ color: colorHex, roughness: 0.22 })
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

function create3DCupcake(frostColor: number): THREE.Group {
  const g = new THREE.Group();
  const wrap = new THREE.Mesh(
    new THREE.CylinderGeometry(0.28, 0.2, 0.3, 16),
    new THREE.MeshStandardMaterial({ color: 0xfde68a, roughness: 0.7 })
  );
  wrap.position.y = 0.15;
  wrap.castShadow = true;
  g.add(wrap);
  const frost = new THREE.Mesh(
    new THREE.SphereGeometry(0.29, 16, 12, 0, Math.PI * 2, 0, Math.PI / 2),
    new THREE.MeshStandardMaterial({ color: frostColor, roughness: 0.3 })
  );
  frost.position.y = 0.3;
  frost.castShadow = true;
  g.add(frost);
  const cherry = new THREE.Mesh(
    new THREE.SphereGeometry(0.08, 12, 12),
    new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.15 })
  );
  cherry.position.y = 0.62;
  g.add(cherry);
  return g;
}

function create3DBalloon(colorHex: number): THREE.Group {
  const g = new THREE.Group();
  const b = new THREE.Mesh(
    new THREE.SphereGeometry(0.36, 20, 20),
    new THREE.MeshPhysicalMaterial({ color: colorHex, roughness: 0.15, clearcoat: 0.7 })
  );
  b.scale.set(0.92, 1.15, 0.92);
  b.position.y = 1.05;
  b.castShadow = true;
  g.add(b);
  const str = new THREE.Mesh(
    new THREE.CylinderGeometry(0.012, 0.012, 0.65, 8),
    new THREE.MeshStandardMaterial({ color: 0x94a3b8 })
  );
  str.position.y = 0.35;
  g.add(str);
  return g;
}

function create3DCookie(): THREE.Group {
  const g = new THREE.Group();
  const dough = new THREE.Mesh(
    new THREE.CylinderGeometry(0.3, 0.31, 0.1, 20),
    new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.85 })
  );
  dough.position.y = 0.06;
  dough.castShadow = true;
  g.add(dough);
  const chipMat = new THREE.MeshStandardMaterial({ color: 0x3b1d0a });
  [[-0.1, 0.08], [0.1, 0.09], [0, -0.1]].forEach(([cx, cz]) => {
    const ch = new THREE.Mesh(new THREE.SphereGeometry(0.04, 8, 8), chipMat);
    ch.position.set(cx, 0.11, cz);
    g.add(ch);
  });
  return g;
}

function createStoryItem(kind: StoryObjectKind, idx: number): THREE.Group {
  const palette = [0xef4444, 0x3b82f6, 0x22c55e, 0xf59e0b, 0xa855f7];
  const col = palette[idx % palette.length];
  if (kind === "car") return create3DToyCar(col);
  if (kind === "apple") return create3DApple();
  if (kind === "ball") return create3DBall(col);
  if (kind === "cupcake") return create3DCupcake(col);
  if (kind === "balloon") return create3DBalloon(col);
  return create3DCookie();
}

// ---- 3D MINIATURE TOWN STORY CANVAS ----
const StoryTown3DCanvas: React.FC<{
  env: TownEnv;
  kind: StoryObjectKind;
  initialCount: number;
  changeCount: number;
  op: "add" | "sub";
  acted: boolean;
}> = ({ env, kind, initialCount, changeCount, op, acted }) => {
  const mountRef = useRef<HTMLDivElement>(null);
  const actedRef = useRef(acted);
  actedRef.current = acted;

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const w = container.clientWidth || 720;
    const h = container.clientHeight || 330;
    const asp = w / h;

    const scene = new THREE.Scene();
    const bgMap: Record<TownEnv, number> = {
      toy_shop: 0xfef3c7,
      fruit_shop: 0xecfdf5,
      playground: 0xdbeafe,
      bakery: 0xfdf2f8,
    };
    scene.background = new THREE.Color(bgMap[env]);

    const z = asp < 1.35 ? 9.6 * (1.35 / Math.max(0.75, asp)) : 8.5;
    const camera = new THREE.PerspectiveCamera(40, asp, 0.1, 60);
    camera.position.set(0, 3.4, z);
    camera.lookAt(0, 0.7, 0);

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(w, h);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(renderer.domElement);

    scene.add(new THREE.HemisphereLight(0xffffff, 0xfde68a, 0.9));
    const sun = new THREE.DirectionalLight(0xfffbeb, 1.25);
    sun.position.set(6, 12, 9);
    sun.castShadow = true;
    scene.add(sun);

    // Environment floor & backdrop
    const floorColor =
      env === "playground" ? 0x4ade80 : env === "toy_shop" ? 0xd97706 : env === "fruit_shop" ? 0xa3e635 : 0xfbcfe8;
    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(36, 22),
      new THREE.MeshStandardMaterial({ color: floorColor, roughness: 0.85 })
    );
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    scene.add(floor);

    // Shop awning / backdrop wall
    const awningColor =
      env === "toy_shop" ? 0xef4444 : env === "fruit_shop" ? 0x16a34a : env === "playground" ? 0x3b82f6 : 0xec4899;
    const backWall = new THREE.Mesh(
      new THREE.BoxGeometry(10.5, 3.2, 0.3),
      new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.9 })
    );
    backWall.position.set(0, 1.6, -2.5);
    scene.add(backWall);

    const awning = new THREE.Mesh(
      new THREE.BoxGeometry(10.8, 0.45, 1.1),
      new THREE.MeshStandardMaterial({ color: awningColor, roughness: 0.4 })
    );
    awning.position.set(0, 3.1, -2.0);
    awning.rotation.x = 0.2;
    scene.add(awning);

    // Friendly Town Character (Shopkeeper / Baker / Child)
    const char = createFriendlyCharacter(awningColor, 0xfacc15);
    char.position.set(-3.3, 0, -1.1);
    scene.add(char);

    // Story objects
    const totalToCreate = op === "add" ? initialCount + changeCount : initialCount;
    const spacing = 1.28;
    const startX = -((totalToCreate - 1) * spacing) / 2 + 0.35;

    const objs: Array<{
      mesh: THREE.Group;
      basePos: THREE.Vector3;
      altPos: THREE.Vector3;
      isDynamic: boolean;
    }> = [];

    for (let i = 0; i < totalToCreate; i++) {
      const m = createStoryItem(kind, i);
      const onDisplayPos = new THREE.Vector3(startX + i * spacing, 0, 0.35);

      if (op === "add") {
        const isArriving = i >= initialCount;
        const waitingPos = new THREE.Vector3(4.2 + (i - initialCount) * 1.1, 0, 1.3);
        m.position.copy(isArriving && !actedRef.current ? waitingPos : onDisplayPos);
        scene.add(m);
        objs.push({
          mesh: m,
          basePos: isArriving ? waitingPos : onDisplayPos,
          altPos: onDisplayPos,
          isDynamic: isArriving,
        });
      } else {
        const isLeaving = i >= initialCount - changeCount;
        const leftAwayPos = new THREE.Vector3(4.5 + (i - (initialCount - changeCount)) * 0.9, 0.4, 1.8);
        m.position.copy(isLeaving && actedRef.current ? leftAwayPos : onDisplayPos);
        scene.add(m);
        objs.push({
          mesh: m,
          basePos: onDisplayPos,
          altPos: isLeaving ? leftAwayPos : onDisplayPos,
          isDynamic: isLeaving,
        });
      }
    }

    const onResize = () => {
      if (!container) return;
      const nw = container.clientWidth || 720;
      const nh = container.clientHeight || 330;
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

      // Friendly character gentle bounce
      char.position.y = Math.abs(Math.sin(t * 2.5)) * 0.08;

      objs.forEach((o, idx) => {
        const target = actedRef.current ? o.altPos : o.basePos;
        o.mesh.position.lerp(target, 0.1);
        if (op === "sub" && o.isDynamic && actedRef.current) {
          o.mesh.scale.lerp(new THREE.Vector3(0.01, 0.01, 0.01), 0.12);
        } else {
          o.mesh.scale.lerp(new THREE.Vector3(1, 1, 1), 0.12);
          o.mesh.position.y = Math.sin(t * 2.2 + idx) * 0.025;
        }
      });

      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", onResize);
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [env, kind, initialCount, changeCount, op]);

  return (
    <div
      ref={mountRef}
      className="w-full h-[270px] sm:h-[330px] rounded-3xl overflow-hidden border-2 border-orange-200 shadow-inner bg-amber-50"
    />
  );
};

// ---- PLAY & LEARN STORIES (A, B, C, D) ----
type StoryTab = "toy_shop" | "fruit_shop" | "playground" | "birthday";

const PL_STORIES: Record<
  StoryTab,
  {
    env: TownEnv;
    kind: StoryObjectKind;
    title: string;
    storyText: string;
    actionLabel: string;
    initialCount: number;
    changeCount: number;
    op: "add" | "sub";
    answer: number;
    options: number[];
  }
> = {
  toy_shop: {
    env: "toy_shop",
    kind: "car",
    title: "Story A – Toy Shop",
    storyText: "The shopkeeper has 2 toy cars. 2 more toy cars arrive! How many cars altogether?",
    actionLabel: "Drive 2 More Cars In!",
    initialCount: 2,
    changeCount: 2,
    op: "add",
    answer: 4,
    options: [2, 4, 5],
  },
  fruit_shop: {
    env: "fruit_shop",
    kind: "apple",
    title: "Story B – Fruit Shop",
    storyText: "There are 5 apples in the fruit shop. A customer buys 2 apples. How many remain?",
    actionLabel: "Put 2 Apples in Customer's Bag",
    initialCount: 5,
    changeCount: 2,
    op: "sub",
    answer: 3,
    options: [2, 3, 5],
  },
  playground: {
    env: "playground",
    kind: "ball",
    title: "Story C – Playground",
    storyText: "2 balls are on the playground. 2 more balls arrive! How many balls are there?",
    actionLabel: "Bring 2 More Balls!",
    initialCount: 2,
    changeCount: 2,
    op: "add",
    answer: 4,
    options: [3, 4, 5],
  },
  birthday: {
    env: "bakery",
    kind: "cupcake",
    title: "Story D – Birthday Party",
    storyText: "There are 5 cupcakes at the party. 2 cupcakes are taken! How many are left?",
    actionLabel: "Take 2 Cupcakes Away",
    initialCount: 5,
    changeCount: 2,
    op: "sub",
    answer: 3,
    options: [1, 3, 4],
  },
};

// ---- PLAYTIME CHALLENGES (5 Unique Short Story Games) ----
interface StoryPlaytimeGame {
  id: string;
  env: TownEnv;
  kind: StoryObjectKind;
  title: string;
  voice: string;
  actionLabel: string;
  initialCount: number;
  changeCount: number;
  op: "add" | "sub";
  answer: number;
  options: number[];
}

const PLAYTIME_GAMES: StoryPlaytimeGame[] = [
  {
    id: "story-pt-1-cars",
    env: "toy_shop",
    kind: "car",
    title: "Toy Car Arrival: 3 cars are parked. 1 more arrives!",
    voice: "Three toy cars are parked at the toy shop. One more car arrives! How many cars now?",
    actionLabel: "Drive 1 Car In!",
    initialCount: 3,
    changeCount: 1,
    op: "add",
    answer: 4,
    options: [2, 4, 5],
  },
  {
    id: "story-pt-2-apples",
    env: "fruit_shop",
    kind: "apple",
    title: "Apple Shopping: 4 apples at the shop. 2 are bought!",
    voice: "Four apples are at the fruit shop. A customer buys two apples. How many remain?",
    actionLabel: "Buy 2 Apples",
    initialCount: 4,
    changeCount: 2,
    op: "sub",
    answer: 2,
    options: [1, 2, 4],
  },
  {
    id: "story-pt-3-balloons",
    env: "playground",
    kind: "balloon",
    title: "Balloon Party: 2 balloons are ready. 2 more arrive!",
    voice: "Two balloons are ready at the playground. Two more arrive! How many balloons altogether?",
    actionLabel: "Bring 2 More Balloons!",
    initialCount: 2,
    changeCount: 2,
    op: "add",
    answer: 4,
    options: [3, 4, 5],
  },
  {
    id: "story-pt-4-cookies",
    env: "bakery",
    kind: "cookie",
    title: "Cookie Sharing: 5 cookies on a plate. 1 is given away!",
    voice: "Five cookies are on a plate at the bakery. One cookie is given away. How many remain?",
    actionLabel: "Give 1 Cookie Away",
    initialCount: 5,
    changeCount: 1,
    op: "sub",
    answer: 4,
    options: [3, 4, 5],
  },
  {
    id: "story-pt-5-cleanup",
    env: "toy_shop",
    kind: "ball",
    title: "Toy Cleanup: 5 balls on the floor. 2 go in the toy box!",
    voice: "Five balls are on the floor. Two balls are placed in the toy box. How many remain on the floor?",
    actionLabel: "Put 2 Balls in Toy Box",
    initialCount: 5,
    changeCount: 2,
    op: "sub",
    answer: 3,
    options: [2, 3, 5],
  },
];

interface Props {
  chapter: ChapterDefinition;
  onBack: () => void;
  onCompleteChapter: (scorePct: number) => void;
  onNextChapter?: () => void;
}

export const NurseryCh10StoriesPlayer: React.FC<Props> = ({
  chapter,
  onBack,
  onCompleteChapter,
  onNextChapter,
}) => {
  const [section, setSection] = useState<SectionId>("discover");
  const [muted, setMuted] = useState(false);

  // ---- SECTION 1: DISCOVER ----
  const [discStory, setDiscStory] = useState<0 | 1>(0);
  const [discActed, setDiscActed] = useState(false);

  // ---- SECTION 2: PLAY & LEARN ----
  const [plTab, setPlTab] = useState<StoryTab>("toy_shop");
  const [plActed, setPlActed] = useState(false);
  const [plSolved, setPlSolved] = useState(false);
  const [plFeedback, setPlFeedback] = useState("");

  // ---- SECTION 3: PLAYTIME ----
  const [ptIdx, setPtIdx] = useState(0);
  const [ptActed, setPtActed] = useState(false);
  const [ptSolved, setPtSolved] = useState(false);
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
      say("Welcome to the toy shop! There are two toy cars. Tap the button to see one more car arrive!");
    } else if (section === "play_learn") {
      say(PL_STORIES[plTab].storyText);
    } else if (section === "playtime") {
      const g = PLAYTIME_GAMES[ptIdx];
      if (g) say(g.voice);
    } else if (section === "my_stars") {
      announceMyStars(earnedStars, chapter.title, muted);
    }
  }, [section]);

  const plCur = PL_STORIES[plTab];
  const ptCur = PLAYTIME_GAMES[ptIdx];

  const handlePlAnswer = (opt: number) => {
    if (plSolved) return;
    if (opt === plCur.answer) {
      playSuccess();
      setPlActed(true);
      setPlSolved(true);
      setPlFeedback(`Correct! The answer is ${opt}!`);
      say(`Correct! The answer is ${opt}!`);
    } else {
      playError();
      setPlFeedback("Count the objects in the story and try again!");
      say("Count the objects and try again!");
    }
  };

  const handlePtAnswer = (opt: number) => {
    if (ptSolved) return;
    if (opt === ptCur.answer) {
      playSuccess();
      setPtActed(true);
      setPtSolved(true);
      setPtFeedback(`Awesome! The answer is ${opt}!`);
      say(`Awesome! The answer is ${opt}!`);
      const firstTry = !ptHadMistake;
      logActivityAttempt({
        chapterId: chapter.id,
        conceptId: "everyday-math-stories",
        activityId: ptCur.id,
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
      setPtFeedback("Count the objects carefully and try again!");
      say("Try again! Count the objects in the scene.");
    }
  };

  const handleNextPt = () => {
    playClick();
    if (ptIdx + 1 < PLAYTIME_GAMES.length) {
      const next = ptIdx + 1;
      setPtIdx(next);
      setPtActed(false);
      setPtSolved(false);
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
        "everyday-math-stories",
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
    setDiscStory(0);
    setDiscActed(false);
    setPlTab("toy_shop");
    setPlActed(false);
    setPlSolved(false);
    setPlFeedback("");
    setPtIdx(0);
    setPtActed(false);
    setPtSolved(false);
    setPtFeedback("");
    setPtCorrectFirst(0);
    setPtHadMistake(false);
    setPtStartTime(Date.now());
    setSection("discover");
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-orange-50 via-white to-amber-50/40 pb-16">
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
            <span className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-orange-100 text-orange-800 font-black text-xs">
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
                  A Day Full of Math Stories
                </h2>
                <p className="text-sm text-slate-600 font-semibold">
                  {discStory === 0
                    ? "Toy Shop: 2 toy cars are here. 1 more car arrives!"
                    : "Fruit Shop: 4 apples are in the shop. A customer takes 1 apple!"}
                </p>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => {
                    playClick();
                    setDiscStory(0);
                    setDiscActed(false);
                    say("Welcome to the toy shop! There are two toy cars. One more car arrives!");
                  }}
                  className={`px-3.5 py-2 rounded-2xl font-black text-xs cursor-pointer border-2 ${
                    discStory === 0
                      ? "bg-orange-500 text-white border-orange-600"
                      : "bg-slate-50 text-slate-700 border-slate-200"
                  }`}
                >
                  Toy Shop Story
                </button>
                <button
                  onClick={() => {
                    playClick();
                    setDiscStory(1);
                    setDiscActed(false);
                    say("Welcome to the fruit shop! There are four apples. A customer takes one apple!");
                  }}
                  className={`px-3.5 py-2 rounded-2xl font-black text-xs cursor-pointer border-2 ${
                    discStory === 1
                      ? "bg-emerald-500 text-white border-emerald-600"
                      : "bg-slate-50 text-slate-700 border-slate-200"
                  }`}
                >
                  Fruit Shop Story
                </button>
              </div>
            </div>

            <NurseryGuidanceBanner
              kind="tap"
              instruction="Tap the action button below to watch the story happen in the 3D town!"
              onReplayVoice={() =>
                say(
                  discStory === 0
                    ? "Tap 1 More Car Arrives to see how many toy cars we have!"
                    : "Tap Customer Takes 1 Apple to see how many apples are left!"
                )
              }
            />

            <StoryTown3DCanvas
              env={discStory === 0 ? "toy_shop" : "fruit_shop"}
              kind={discStory === 0 ? "car" : "apple"}
              initialCount={discStory === 0 ? 2 : 4}
              changeCount={1}
              op={discStory === 0 ? "add" : "sub"}
              acted={discActed}
            />

            <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-orange-50 rounded-2xl p-4">
              <div className="text-xl sm:text-2xl font-black text-orange-900">
                {discStory === 0
                  ? discActed
                    ? "2 + 1 = 3 Toy Cars altogether!"
                    : "2 Toy Cars at the shop"
                  : discActed
                  ? "4 − 1 = 3 Apples left!"
                  : "4 Apples in the fruit shop"}
              </div>
              {!discActed ? (
                <button
                  onClick={() => {
                    playSuccess();
                    setDiscActed(true);
                    if (discStory === 0) say("One more car arrives! Now we have three toy cars altogether!");
                    else say("The customer takes one apple! Now three apples are left!");
                  }}
                  className="px-6 py-3 rounded-2xl bg-orange-600 hover:bg-orange-700 text-white font-black text-sm shadow-sm cursor-pointer"
                >
                  {discStory === 0 ? "1 More Car Arrives!" : "Customer Takes 1 Apple"}
                </button>
              ) : (
                <button
                  onClick={() => {
                    playClick();
                    setDiscActed(false);
                  }}
                  className="px-5 py-3 rounded-2xl bg-slate-800 text-white font-black text-sm cursor-pointer"
                >
                  Replay Story
                </button>
              )}
            </div>

            <div className="flex justify-end pt-2">
              <button
                onClick={() => {
                  playClick();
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
              kind="select"
              instruction="First tap the story button to act it out, then touch the right number below!"
              onReplayVoice={() => say(plCur.storyText)}
            />
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {(
                [
                  { id: "toy_shop", label: "A. Toy Shop" },
                  { id: "fruit_shop", label: "B. Fruit Shop" },
                  { id: "playground", label: "C. Playground" },
                  { id: "birthday", label: "D. Birthday Party" },
                ] as Array<{ id: StoryTab; label: string }>
              ).map((t) => (
                <button
                  key={t.id}
                  onClick={() => {
                    playClick();
                    setPlTab(t.id);
                    setPlActed(false);
                    setPlSolved(false);
                    setPlFeedback("");
                    say(PL_STORIES[t.id].storyText);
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

            <p className="text-center text-base sm:text-lg font-black text-slate-900">
              {plCur.storyText}
            </p>

            <StoryTown3DCanvas
              env={plCur.env}
              kind={plCur.kind}
              initialCount={plCur.initialCount}
              changeCount={plCur.changeCount}
              op={plCur.op}
              acted={plActed}
            />

            {!plActed && (
              <div className="flex justify-center">
                <button
                  onClick={() => {
                    playPop();
                    setPlActed(true);
                    say("Now count and tap the right answer!");
                  }}
                  className="px-6 py-3 rounded-2xl bg-orange-500 hover:bg-orange-600 text-white font-black text-sm shadow-sm cursor-pointer"
                >
                  {plCur.actionLabel}
                </button>
              </div>
            )}

            <div className="flex items-center justify-center gap-4">
              {plCur.options.map((opt) => (
                <button
                  key={opt}
                  onClick={() => handlePlAnswer(opt)}
                  className={`w-20 h-20 rounded-2xl font-black text-3xl shadow-md hover:scale-105 transition-transform cursor-pointer ${
                    plSolved && opt === plCur.answer
                      ? "bg-emerald-500 text-white"
                      : "bg-indigo-600 text-white"
                  }`}
                >
                  {opt}
                </button>
              ))}
            </div>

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
                  setPtActed(false);
                  setPtSolved(false);
                  setPtFeedback("");
                  setPtCorrectFirst(0);
                  setPtHadMistake(false);
                  setPtStartTime(Date.now());
                  setSection("playtime");
                }}
                className="px-6 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-black text-sm flex items-center gap-2 shadow-sm cursor-pointer"
              >
                <span>Go to Playtime (5 Challenges)</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </motion.div>
        )}

        {/* ==================== SECTION 3: PLAYTIME (5 CHALLENGES) ==================== */}
        {section === "playtime" && ptCur && (
          <motion.div
            key={ptCur.id}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white rounded-3xl border border-slate-200 shadow-sm p-4 sm:p-6 space-y-4"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="px-3 py-1 rounded-full bg-amber-100 text-amber-800 font-black text-xs">
                Challenge {ptIdx + 1} of {PLAYTIME_GAMES.length}
              </span>
              <button
                onClick={() => say(ptCur.voice)}
                className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-black text-xs flex items-center gap-1.5 cursor-pointer"
              >
                <Volume2 className="w-3.5 h-3.5" />
                <span>Hear Story</span>
              </button>
            </div>

            <h3 className="text-lg sm:text-xl font-black text-slate-900 text-center">
              {ptCur.title}
            </h3>

            <NurseryGuidanceBanner
              kind="select"
              instruction="Tap the story action button, then touch the correct answer below!"
              onReplayVoice={() => say(ptCur.voice)}
            />

            <StoryTown3DCanvas
              env={ptCur.env}
              kind={ptCur.kind}
              initialCount={ptCur.initialCount}
              changeCount={ptCur.changeCount}
              op={ptCur.op}
              acted={ptActed}
            />

            {!ptActed && !ptSolved && (
              <div className="flex justify-center">
                <button
                  onClick={() => {
                    playPop();
                    setPtActed(true);
                    say("Now tap the correct number!");
                  }}
                  className="px-6 py-3 rounded-2xl bg-orange-500 hover:bg-orange-600 text-white font-black text-sm shadow-sm cursor-pointer"
                >
                  {ptCur.actionLabel}
                </button>
              </div>
            )}

            <div className="flex items-center justify-center gap-4">
              {ptCur.options.map((opt) => (
                <button
                  key={opt}
                  disabled={ptSolved}
                  onClick={() => handlePtAnswer(opt)}
                  className={`w-20 h-20 rounded-2xl font-black text-3xl shadow-md hover:scale-105 transition-transform cursor-pointer disabled:opacity-60 ${
                    ptSolved && opt === ptCur.answer
                      ? "bg-emerald-500 text-white"
                      : "bg-indigo-600 text-white"
                  }`}
                >
                  {opt}
                </button>
              ))}
            </div>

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
                    {ptIdx + 1 < PLAYTIME_GAMES.length ? "Next Challenge" : "See My Stars"}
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
                Nursery Math Story Hero!
              </h2>
              <p className="text-slate-600 font-semibold mt-1">
                You completed all {PLAYTIME_GAMES.length} Everyday Math Story challenges!
              </p>
            </div>

            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-emerald-50 text-emerald-700 font-black text-sm">
              <CheckCircle2 className="w-4 h-4" />
              <span>5 / 5 Challenges Completed</span>
            </div>

            <div className="flex items-center justify-center gap-3 flex-wrap pt-2">
              <button
                onClick={handleReplay}
                className="px-5 py-3 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-black text-sm flex items-center gap-2 cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Replay Chapter</span>
              </button>
              {onNextChapter ? (
                <button
                  onClick={() => {
                    cancelSpeech();
                    playClick();
                    onNextChapter();
                  }}
                  className="px-6 py-3 rounded-2xl bg-orange-600 hover:bg-orange-700 text-white font-black text-sm flex items-center gap-2 shadow-sm cursor-pointer"
                >
                  <span>Next Chapter</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              ) : (
                <button
                  onClick={() => {
                    cancelSpeech();
                    playClick();
                    onBack();
                  }}
                  className="px-6 py-3 rounded-2xl bg-orange-600 hover:bg-orange-700 text-white font-black text-sm flex items-center gap-2 shadow-sm cursor-pointer"
                >
                  <span>Back to Nursery Chapters</span>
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
