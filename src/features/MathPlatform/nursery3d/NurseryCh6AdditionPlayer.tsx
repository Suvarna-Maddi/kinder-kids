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
  Plus,
  Sparkles,
} from "lucide-react";
import { playClick, playPop, playSuccess, playError } from "@/lib/sounds";
import { speak, cancelSpeech } from "@/lib/tts";
import type { ChapterDefinition } from "../types";
import { createMontessoriStage } from "./nurseryModels";
import {
  logActivityAttempt,
  recordAssessmentCompletion,
} from "../analytics/mathAnalyticsStore";
import { NurseryGuidanceBanner } from "./NurseryGuidanceBanner";
import { announceMyStars } from "./nurseryVoiceScripts";

type SectionId = "discover" | "play_learn" | "playtime" | "my_stars";
type AddItemKind = "cupcake" | "apple" | "toy" | "flower" | "donut";

const SECTIONS: Array<{ id: SectionId; label: string }> = [
  { id: "discover", label: "1. Discover" },
  { id: "play_learn", label: "2. Play & Learn" },
  { id: "playtime", label: "3. Playtime" },
  { id: "my_stars", label: "4. My Stars" },
];

// ---- REALISTIC 3D OBJECTS FOR ADDITION CHAPTER ----

function create3DCupcake(frostingColor = 0xf472b6): THREE.Group {
  const g = new THREE.Group();
  // Paper wrapper
  const wrapper = new THREE.Mesh(
    new THREE.CylinderGeometry(0.32, 0.23, 0.34, 16),
    new THREE.MeshStandardMaterial({ color: 0xfde68a, roughness: 0.75 })
  );
  wrapper.position.y = 0.17;
  wrapper.castShadow = true;
  g.add(wrapper);

  // Sponge cake top
  const cake = new THREE.Mesh(
    new THREE.SphereGeometry(0.33, 18, 12, 0, Math.PI * 2, 0, Math.PI / 2),
    new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.7 })
  );
  cake.position.y = 0.32;
  cake.castShadow = true;
  g.add(cake);

  // Swirled frosting layers
  const frostMat = new THREE.MeshStandardMaterial({ color: frostingColor, roughness: 0.35 });
  const f1 = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.1, 12, 20), frostMat);
  f1.rotation.x = Math.PI / 2;
  f1.position.y = 0.44;
  f1.castShadow = true;
  g.add(f1);

  const f2 = new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.085, 10, 18), frostMat);
  f2.rotation.x = Math.PI / 2;
  f2.position.y = 0.56;
  f2.castShadow = true;
  g.add(f2);

  // Glossy cherry on top
  const cherry = new THREE.Mesh(
    new THREE.SphereGeometry(0.085, 14, 14),
    new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.15, metalness: 0.1 })
  );
  cherry.position.y = 0.68;
  cherry.castShadow = true;
  g.add(cherry);

  return g;
}

function create3DApple(): THREE.Group {
  const g = new THREE.Group();
  const body = new THREE.Mesh(
    new THREE.SphereGeometry(0.32, 20, 20),
    new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.28, metalness: 0.05 })
  );
  body.scale.set(1.04, 0.94, 1.04);
  body.position.y = 0.3;
  body.castShadow = true;
  g.add(body);

  const stem = new THREE.Mesh(
    new THREE.CylinderGeometry(0.025, 0.03, 0.18, 8),
    new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.9 })
  );
  stem.position.set(0, 0.62, 0);
  stem.rotation.z = 0.15;
  g.add(stem);

  const leaf = new THREE.Mesh(
    new THREE.SphereGeometry(0.11, 10, 8),
    new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.5 })
  );
  leaf.scale.set(1.5, 0.25, 0.8);
  leaf.position.set(0.12, 0.63, 0);
  leaf.rotation.z = 0.35;
  g.add(leaf);

  return g;
}

function create3DToy(index: number): THREE.Group {
  const g = new THREE.Group();
  const colors = [0x3b82f6, 0xef4444, 0x10b981, 0xf59e0b, 0x8b5cf6];
  const col = colors[index % colors.length];

  // Toy wooden block with rounded top knob
  const cube = new THREE.Mesh(
    new THREE.BoxGeometry(0.46, 0.46, 0.46),
    new THREE.MeshStandardMaterial({ color: col, roughness: 0.35 })
  );
  cube.position.y = 0.23;
  cube.castShadow = true;
  g.add(cube);

  const top = new THREE.Mesh(
    new THREE.ConeGeometry(0.22, 0.26, 16),
    new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.35 })
  );
  top.position.y = 0.58;
  top.castShadow = true;
  g.add(top);

  return g;
}

function create3DFlower(index: number): THREE.Group {
  const g = new THREE.Group();
  const petalColors = [0xec4899, 0xa855f7, 0xf97316, 0x3b82f6, 0xf43f5e];
  const pCol = petalColors[index % petalColors.length];

  const stem = new THREE.Mesh(
    new THREE.CylinderGeometry(0.035, 0.04, 0.52, 10),
    new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.6 })
  );
  stem.position.y = 0.26;
  stem.castShadow = true;
  g.add(stem);

  const center = new THREE.Mesh(
    new THREE.SphereGeometry(0.13, 14, 14),
    new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.4 })
  );
  center.position.y = 0.56;
  g.add(center);

  const petalMat = new THREE.MeshStandardMaterial({ color: pCol, roughness: 0.4 });
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const petal = new THREE.Mesh(new THREE.SphereGeometry(0.12, 10, 10), petalMat);
    petal.scale.set(1.2, 0.45, 0.9);
    petal.position.set(Math.cos(a) * 0.2, 0.56, Math.sin(a) * 0.2);
    petal.castShadow = true;
    g.add(petal);
  }

  return g;
}

function create3DDonut(index: number): THREE.Group {
  const g = new THREE.Group();
  const dough = new THREE.Mesh(
    new THREE.TorusGeometry(0.24, 0.11, 14, 24),
    new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.65 })
  );
  dough.rotation.x = Math.PI / 2;
  dough.position.y = 0.14;
  dough.castShadow = true;
  g.add(dough);

  const icingColors = [0xf472b6, 0x38bdf8, 0xa78bfa, 0xfbbf24, 0x34d399];
  const icing = new THREE.Mesh(
    new THREE.TorusGeometry(0.24, 0.095, 12, 24),
    new THREE.MeshStandardMaterial({ color: icingColors[index % icingColors.length], roughness: 0.25 })
  );
  icing.rotation.x = Math.PI / 2;
  icing.position.y = 0.19;
  g.add(icing);

  return g;
}

function createAddItem(kind: AddItemKind, index: number): THREE.Group {
  if (kind === "cupcake") {
    const frosts = [0xf472b6, 0x38bdf8, 0xfbbf24, 0xa78bfa, 0x34d399];
    return create3DCupcake(frosts[index % frosts.length]);
  }
  if (kind === "apple") return create3DApple();
  if (kind === "toy") return create3DToy(index);
  if (kind === "flower") return create3DFlower(index);
  return create3DDonut(index);
}

function createPlate(radius: number, rimColor: number): THREE.Group {
  const g = new THREE.Group();
  const base = new THREE.Mesh(
    new THREE.CylinderGeometry(radius, radius * 0.82, 0.1, 32),
    new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.2 })
  );
  base.position.y = 0.05;
  base.receiveShadow = true;
  base.castShadow = true;
  g.add(base);

  const rim = new THREE.Mesh(
    new THREE.TorusGeometry(radius * 0.96, 0.035, 10, 32),
    new THREE.MeshStandardMaterial({ color: rimColor, roughness: 0.3 })
  );
  rim.rotation.x = Math.PI / 2;
  rim.position.y = 0.1;
  g.add(rim);
  return g;
}

// ---- 3D ADDITION STAGE (Two Plates -> Smoothly Join onto Center Plate) ----
const Addition3DCanvas: React.FC<{
  kind: AddItemKind;
  groupA: number;
  groupB: number;
  joined: boolean;
}> = ({ kind, groupA, groupB, joined }) => {
  const mountRef = useRef<HTMLDivElement>(null);
  const joinedRef = useRef(joined);
  joinedRef.current = joined;

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const w = container.clientWidth || 720;
    const h = container.clientHeight || 340;
    const asp = w / h;

    const scene = new THREE.Scene();
    createMontessoriStage(scene);

    const z = asp < 1.35 ? 9.2 * (1.35 / Math.max(0.75, asp)) : 8.2;
    const camera = new THREE.PerspectiveCamera(40, asp, 0.1, 60);
    camera.position.set(0, 3.6, z);
    camera.lookAt(0, 0.65, 0);

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(w, h);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(renderer.domElement);

    // Left plate (Group A), Right plate (Group B), Center large plate (Combined)
    const leftPlate = createPlate(1.25, 0xf43f5e);
    leftPlate.position.set(-2.65, 0, -0.35);
    scene.add(leftPlate);

    const rightPlate = createPlate(1.25, 0x3b82f6);
    rightPlate.position.set(2.65, 0, -0.35);
    scene.add(rightPlate);

    const centerPlate = createPlate(1.75, 0x10b981);
    centerPlate.position.set(0, 0, 0.85);
    scene.add(centerPlate);

    // Build all items with both separate and combined target positions
    const total = groupA + groupB;
    const items: Array<{
      mesh: THREE.Group;
      startPos: THREE.Vector3;
      joinedPos: THREE.Vector3;
    }> = [];

    const layoutOnPlate = (count: number, cx: number, cz: number, radius: number) => {
      const coords: Array<[number, number]> = [];
      if (count === 1) return [[cx, cz]] as Array<[number, number]>;
      for (let i = 0; i < count; i++) {
        const a = (i / count) * Math.PI * 2 - Math.PI / 2;
        coords.push([cx + Math.cos(a) * radius, cz + Math.sin(a) * radius]);
      }
      return coords;
    };

    const leftCoords = layoutOnPlate(groupA, -2.65, -0.35, groupA === 2 ? 0.48 : 0.55);
    const rightCoords = layoutOnPlate(groupB, 2.65, -0.35, groupB === 2 ? 0.48 : 0.55);
    const centerCoords = layoutOnPlate(total, 0, 0.85, total <= 3 ? 0.62 : 0.85);

    let combinedIdx = 0;
    for (let i = 0; i < groupA; i++) {
      const mesh = createAddItem(kind, combinedIdx);
      const startPos = new THREE.Vector3(leftCoords[i][0], 0.1, leftCoords[i][1]);
      const joinedPos = new THREE.Vector3(centerCoords[combinedIdx][0], 0.1, centerCoords[combinedIdx][1]);
      mesh.position.copy(joinedRef.current ? joinedPos : startPos);
      scene.add(mesh);
      items.push({ mesh, startPos, joinedPos });
      combinedIdx++;
    }
    for (let i = 0; i < groupB; i++) {
      const mesh = createAddItem(kind, combinedIdx);
      const startPos = new THREE.Vector3(rightCoords[i][0], 0.1, rightCoords[i][1]);
      const joinedPos = new THREE.Vector3(centerCoords[combinedIdx][0], 0.1, centerCoords[combinedIdx][1]);
      mesh.position.copy(joinedRef.current ? joinedPos : startPos);
      scene.add(mesh);
      items.push({ mesh, startPos, joinedPos });
      combinedIdx++;
    }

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
      items.forEach((it, idx) => {
        const target = joinedRef.current ? it.joinedPos : it.startPos;
        it.mesh.position.lerp(target, 0.1);
        it.mesh.position.y = 0.1 + Math.sin(t * 2.5 + idx) * 0.025;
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
  }, [kind, groupA, groupB]);

  return (
    <div
      ref={mountRef}
      className="w-full h-[270px] sm:h-[330px] rounded-3xl overflow-hidden border-2 border-emerald-200 shadow-inner bg-amber-50"
    />
  );
};

// ---- PLAY & LEARN TABS ----
type PlayLearnTab = "bring_together" | "add_one" | "fill_plate" | "choose_total";

// ---- PLAYTIME GAMES (5 Unique Short Games) ----
interface AddPlaytimeGame {
  id: string;
  title: string;
  voice: string;
  kind: AddItemKind;
  groupA: number;
  groupB: number;
  options: number[];
}

const PLAYTIME_GAMES: AddPlaytimeGame[] = [
  {
    id: "add-pt-1-cupcake",
    title: "Cupcake Party: Join 2 cupcakes and 1 cupcake!",
    voice: "Cupcake Party! Put 2 cupcakes and 1 cupcake together. How many cupcakes altogether?",
    kind: "cupcake",
    groupA: 2,
    groupB: 1,
    options: [2, 3, 5],
  },
  {
    id: "add-pt-2-apples",
    title: "Apple Basket: Combine 2 apples and 2 apples!",
    voice: "Apple Basket! Combine 2 apples and 2 apples. How many apples do we have?",
    kind: "apple",
    groupA: 2,
    groupB: 2,
    options: [3, 4, 5],
  },
  {
    id: "add-pt-3-toys",
    title: "Toy Box: Put 1 toy and 3 toys together!",
    voice: "Toy Box! Put 1 toy and 3 toys together. How many toys altogether?",
    kind: "toy",
    groupA: 1,
    groupB: 3,
    options: [2, 4, 5],
  },
  {
    id: "add-pt-4-flowers",
    title: "Flower Garden: Combine 3 flowers and 2 flowers!",
    voice: "Flower Garden! Combine 3 flowers and 2 flowers. How many flowers in all?",
    kind: "flower",
    groupA: 3,
    groupB: 2,
    options: [3, 4, 5],
  },
  {
    id: "add-pt-5-picnic",
    title: "Picnic Time: Join 1 donut and 2 donuts!",
    voice: "Picnic Time! Put 1 donut and 2 donuts together. How many donuts altogether?",
    kind: "donut",
    groupA: 1,
    groupB: 2,
    options: [2, 3, 4],
  },
];

interface Props {
  chapter: ChapterDefinition;
  onBack: () => void;
  onCompleteChapter: (scorePct: number) => void;
  onNextChapter?: () => void;
}

export const NurseryCh6AdditionPlayer: React.FC<Props> = ({
  chapter,
  onBack,
  onCompleteChapter,
  onNextChapter,
}) => {
  const [section, setSection] = useState<SectionId>("discover");
  const [muted, setMuted] = useState(false);

  // ---- SECTION 1: DISCOVER ----
  const [discoverExample, setDiscoverExample] = useState<0 | 1>(0);
  const [discoverJoined, setDiscoverJoined] = useState(false);

  // ---- SECTION 2: PLAY & LEARN ----
  const [plTab, setPlTab] = useState<PlayLearnTab>("bring_together");
  const [plJoined, setPlJoined] = useState(false);
  const [plAddOneCount, setPlAddOneCount] = useState(2);
  const [plChoiceSolved, setPlChoiceSolved] = useState(false);
  const [plFeedback, setPlFeedback] = useState("");

  // ---- SECTION 3: PLAYTIME ----
  const [ptIdx, setPtIdx] = useState(0);
  const [ptJoined, setPtJoined] = useState(false);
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
      say("Welcome to the bakery! Look! Two cupcakes are here, and one more cupcake is there. Tap Put Together to join them!");
    } else if (section === "play_learn") {
      say("Let's join two groups together! Tap or drag to bring them onto the big plate.");
    } else if (section === "playtime") {
      const g = PLAYTIME_GAMES[ptIdx];
      if (g) say(g.voice);
    } else if (section === "my_stars") {
      announceMyStars(earnedStars, chapter.title, muted);
    }
  }, [section]);

  // ---- DISCOVER HANDLERS ----
  const discoverConfig =
    discoverExample === 0
      ? { kind: "cupcake" as AddItemKind, a: 2, b: 1, name: "cupcakes" }
      : { kind: "apple" as AddItemKind, a: 2, b: 2, name: "apples" };

  const handleDiscoverJoin = () => {
    playSuccess();
    setDiscoverJoined(true);
    const total = discoverConfig.a + discoverConfig.b;
    say(
      `Look! ${discoverConfig.a} ${discoverConfig.name} and ${discoverConfig.b} more join together. Now we have ${total} ${discoverConfig.name} altogether!`
    );
  };

  // ---- PLAY & LEARN HANDLERS ----
  const switchPlTab = (tab: PlayLearnTab) => {
    playClick();
    setPlTab(tab);
    setPlJoined(false);
    setPlChoiceSolved(false);
    setPlFeedback("");
    if (tab === "bring_together") {
      say("Bring 2 cupcakes and 2 cupcakes together onto the big green plate!");
    } else if (tab === "add_one") {
      setPlAddOneCount(2);
      say("There are 2 flowers. Tap Add One More to see how the group grows!");
    } else if (tab === "fill_plate") {
      say("Move 1 donut and 2 donuts onto the big plate to make 3!");
    } else if (tab === "choose_total") {
      setPlJoined(true);
      say("2 apples and 1 apple joined together! Tap the correct total.");
    }
  };

  // ---- PLAYTIME HANDLERS ----
  const currentGame = PLAYTIME_GAMES[ptIdx];

  const handlePtAnswer = (choice: number) => {
    if (ptSolved) return;
    const total = currentGame.groupA + currentGame.groupB;
    if (choice === total) {
      playSuccess();
      setPtJoined(true);
      setPtSolved(true);
      setPtFeedback(`Correct! ${currentGame.groupA} + ${currentGame.groupB} = ${total}!`);
      say(`Correct! ${currentGame.groupA} and ${currentGame.groupB} make ${total} altogether!`);

      const firstTry = !ptHadMistake;
      logActivityAttempt({
        chapterId: chapter.id,
        conceptId: "intro-addition-within-5",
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
      setPtFeedback("Count all the items together and try again!");
      say("Count them all together and try again!");
    }
  };

  const handleNextPlaytime = () => {
    playClick();
    if (ptIdx + 1 < PLAYTIME_GAMES.length) {
      const next = ptIdx + 1;
      setPtIdx(next);
      setPtJoined(false);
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
        "intro-addition-within-5",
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
    setDiscoverExample(0);
    setDiscoverJoined(false);
    setPlTab("bring_together");
    setPlJoined(false);
    setPlAddOneCount(2);
    setPlChoiceSolved(false);
    setPlFeedback("");
    setPtIdx(0);
    setPtJoined(false);
    setPtSolved(false);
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
            <span>Nursery Chapters</span>
          </button>

          <div className="flex items-center gap-2">
            <span className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-100 text-emerald-800 font-black text-xs">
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
                  Put the Groups Together!
                </h2>
                <p className="text-sm text-slate-600 font-semibold">
                  Watch two separate groups join onto one big plate to make a larger group.
                </p>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => {
                    playClick();
                    setDiscoverExample(0);
                    setDiscoverJoined(false);
                    say("Two cupcakes on the left, one cupcake on the right. Tap Put Together!");
                  }}
                  className={`px-3.5 py-2 rounded-2xl font-black text-xs cursor-pointer border-2 ${
                    discoverExample === 0
                      ? "bg-pink-500 text-white border-pink-600"
                      : "bg-slate-50 text-slate-700 border-slate-200"
                  }`}
                >
                  2 + 1 Cupcakes
                </button>
                <button
                  onClick={() => {
                    playClick();
                    setDiscoverExample(1);
                    setDiscoverJoined(false);
                    say("Two apples on the left, two apples on the right. Tap Put Together!");
                  }}
                  className={`px-3.5 py-2 rounded-2xl font-black text-xs cursor-pointer border-2 ${
                    discoverExample === 1
                      ? "bg-rose-500 text-white border-rose-600"
                      : "bg-slate-50 text-slate-700 border-slate-200"
                  }`}
                >
                  2 + 2 Apples
                </button>
              </div>
            </div>

            <NurseryGuidanceBanner
              kind="tap"
              instruction="Tap 'Put Them Together!' to watch both groups join onto the big green plate!"
              onReplayVoice={() =>
                say("Tap Put Them Together to see both groups join into one big group!")
              }
            />

            <Addition3DCanvas
              kind={discoverConfig.kind}
              groupA={discoverConfig.a}
              groupB={discoverConfig.b}
              joined={discoverJoined}
            />

            <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-emerald-50 rounded-2xl p-4">
              <div className="text-2xl sm:text-3xl font-black text-emerald-900">
                {discoverJoined
                  ? `${discoverConfig.a} + ${discoverConfig.b} = ${discoverConfig.a + discoverConfig.b} ${discoverConfig.name}!`
                  : `${discoverConfig.a} and ${discoverConfig.b} ${discoverConfig.name}`}
              </div>
              {!discoverJoined ? (
                <button
                  onClick={handleDiscoverJoin}
                  className="px-6 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-black text-sm shadow-sm cursor-pointer"
                >
                  Put Them Together!
                </button>
              ) : (
                <button
                  onClick={() => {
                    playClick();
                    setDiscoverJoined(false);
                  }}
                  className="px-5 py-3 rounded-2xl bg-slate-800 hover:bg-slate-900 text-white font-black text-sm cursor-pointer"
                >
                  Separate Again
                </button>
              )}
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
              kind={plTab === "choose_total" ? "select" : "tap"}
              instruction={
                plTab === "bring_together"
                  ? "Tap 'Join Both Groups Together' to combine the cupcakes!"
                  : plTab === "add_one"
                  ? "Tap '+ Add 1 More Flower' to watch the group grow!"
                  : plTab === "fill_plate"
                  ? "Tap 'Move Donuts to Big Plate' to put them together!"
                  : "Count all the apples on the green plate and touch the total!"
              }
              onReplayVoice={() =>
                say(
                  plTab === "choose_total"
                    ? "Count all the apples together and touch the right number!"
                    : "Tap the button below to put the groups together!"
                )
              }
            />
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {(
                [
                  { id: "bring_together", label: "A. Bring Together" },
                  { id: "add_one", label: "B. Add One More" },
                  { id: "fill_plate", label: "C. Fill Final Plate" },
                  { id: "choose_total", label: "D. Choose Total" },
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

            {plTab === "bring_together" && (
              <>
                <p className="text-center text-base sm:text-lg font-black text-slate-900">
                  Bring 2 cupcakes and 2 cupcakes together!
                </p>
                <Addition3DCanvas kind="cupcake" groupA={2} groupB={2} joined={plJoined} />
                <div className="flex justify-center">
                  <button
                    onClick={() => {
                      playSuccess();
                      setPlJoined(true);
                      setPlFeedback("2 + 2 = 4 cupcakes altogether!");
                      say("2 cupcakes and 2 cupcakes make 4 cupcakes altogether!");
                    }}
                    className="px-7 py-3.5 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-black text-base shadow-sm cursor-pointer"
                  >
                    {plJoined ? "Joined! 2 + 2 = 4" : "Join Both Groups Together"}
                  </button>
                </div>
              </>
            )}

            {plTab === "add_one" && (
              <>
                <p className="text-center text-base sm:text-lg font-black text-slate-900">
                  Tap + Add 1 More Flower to grow the group!
                </p>
                <Addition3DCanvas kind="flower" groupA={plAddOneCount} groupB={0} joined={true} />
                <div className="flex items-center justify-center gap-3">
                  <button
                    disabled={plAddOneCount >= 5}
                    onClick={() => {
                      playPop();
                      const next = Math.min(5, plAddOneCount + 1);
                      setPlAddOneCount(next);
                      setPlFeedback(`Now we have ${next} flowers!`);
                      say(`One more! Now we have ${next} flowers!`);
                    }}
                    className="px-6 py-3 rounded-2xl bg-pink-500 hover:bg-pink-600 text-white font-black text-base flex items-center gap-2 shadow-sm cursor-pointer disabled:opacity-50"
                  >
                    <Plus className="w-5 h-5" />
                    <span>Add 1 More Flower ({plAddOneCount} / 5)</span>
                  </button>
                  {plAddOneCount >= 5 && (
                    <button
                      onClick={() => {
                        playClick();
                        setPlAddOneCount(2);
                        setPlFeedback("");
                      }}
                      className="px-4 py-3 rounded-2xl bg-slate-800 text-white font-black text-sm cursor-pointer"
                    >
                      Reset
                    </button>
                  )}
                </div>
              </>
            )}

            {plTab === "fill_plate" && (
              <>
                <p className="text-center text-base sm:text-lg font-black text-slate-900">
                  Move 1 donut and 2 donuts onto the big center plate!
                </p>
                <Addition3DCanvas kind="donut" groupA={1} groupB={2} joined={plJoined} />
                <div className="flex justify-center">
                  <button
                    onClick={() => {
                      playSuccess();
                      setPlJoined(true);
                      setPlFeedback("1 + 2 = 3 yummy donuts on the plate!");
                      say("1 donut and 2 donuts make 3 donuts on the plate!");
                    }}
                    className="px-7 py-3.5 rounded-2xl bg-amber-500 hover:bg-amber-600 text-white font-black text-base shadow-sm cursor-pointer"
                  >
                    {plJoined ? "Filled! 1 + 2 = 3" : "Move Donuts to Big Plate"}
                  </button>
                </div>
              </>
            )}

            {plTab === "choose_total" && (
              <>
                <p className="text-center text-base sm:text-lg font-black text-slate-900">
                  2 apples + 1 apple = how many apples?
                </p>
                <Addition3DCanvas kind="apple" groupA={2} groupB={1} joined={true} />
                <div className="flex items-center justify-center gap-4">
                  {[2, 3, 5].map((opt) => (
                    <button
                      key={opt}
                      onClick={() => {
                        if (opt === 3) {
                          playSuccess();
                          setPlChoiceSolved(true);
                          setPlFeedback("Yes! 2 + 1 = 3 apples!");
                          say("Yes! Two apples plus one apple equals three apples!");
                        } else {
                          playError();
                          setPlFeedback("Count all the apples on the green plate and try again!");
                          say("Count all the apples and try again!");
                        }
                      }}
                      className={`w-20 h-20 rounded-2xl font-black text-3xl shadow-md cursor-pointer transition-transform hover:scale-105 ${
                        plChoiceSolved && opt === 3
                          ? "bg-emerald-500 text-white"
                          : "bg-indigo-600 text-white"
                      }`}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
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
                  setPtJoined(false);
                  setPtSolved(false);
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
              instruction="Tap 'Put Groups Together First!' then touch the total number below!"
              onReplayVoice={() => say(currentGame.voice)}
            />

            <Addition3DCanvas
              kind={currentGame.kind}
              groupA={currentGame.groupA}
              groupB={currentGame.groupB}
              joined={ptJoined}
            />

            {!ptJoined && !ptSolved && (
              <div className="flex justify-center">
                <button
                  onClick={() => {
                    playPop();
                    setPtJoined(true);
                    say("Now count how many are on the big plate altogether!");
                  }}
                  className="px-6 py-3 rounded-2xl bg-amber-500 hover:bg-amber-600 text-white font-black text-sm shadow-sm cursor-pointer"
                >
                  Put Groups Together First!
                </button>
              </div>
            )}

            <div className="flex items-center justify-center gap-4">
              {currentGame.options.map((opt) => (
                <button
                  key={opt}
                  disabled={ptSolved}
                  onClick={() => handlePtAnswer(opt)}
                  className={`w-20 h-20 rounded-2xl font-black text-3xl shadow-md transition-transform hover:scale-105 cursor-pointer disabled:opacity-60 ${
                    ptSolved && opt === currentGame.groupA + currentGame.groupB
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
                Addition Superstar!
              </h2>
              <p className="text-slate-600 font-semibold mt-1">
                You completed all {PLAYTIME_GAMES.length} Putting Together games!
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
                  className="px-6 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-black text-sm flex items-center gap-2 shadow-sm cursor-pointer"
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
