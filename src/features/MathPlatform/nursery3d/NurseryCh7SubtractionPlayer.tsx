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
  Minus,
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
type SubItemKind = "balloon" | "apple" | "toy" | "flower" | "donut";

const SECTIONS: Array<{ id: SectionId; label: string }> = [
  { id: "discover", label: "1. Discover" },
  { id: "play_learn", label: "2. Play & Learn" },
  { id: "playtime", label: "3. Playtime" },
  { id: "my_stars", label: "4. My Stars" },
];

const BALLOON_COLORS = [0xef4444, 0x3b82f6, 0x22c55e, 0xf59e0b, 0xa855f7];

// ---- REALISTIC 3D OBJECTS FOR SUBTRACTION ----

function create3DBalloon(colorHex: number): THREE.Group {
  const g = new THREE.Group();

  // Pear-shaped glossy balloon body
  const body = new THREE.Mesh(
    new THREE.SphereGeometry(0.46, 24, 24),
    new THREE.MeshPhysicalMaterial({
      color: colorHex,
      roughness: 0.14,
      metalness: 0.05,
      clearcoat: 0.8,
    })
  );
  body.scale.set(0.92, 1.15, 0.92);
  body.position.y = 1.45;
  body.castShadow = true;
  g.add(body);

  // Knotted rubber neck
  const knot = new THREE.Mesh(
    new THREE.ConeGeometry(0.08, 0.14, 12),
    new THREE.MeshStandardMaterial({ color: colorHex, roughness: 0.4 })
  );
  knot.position.y = 0.88;
  g.add(knot);

  // String hanging down
  const stringMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(0.012, 0.012, 0.85, 8),
    new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.8 })
  );
  stringMesh.position.y = 0.44;
  g.add(stringMesh);

  return g;
}

function create3DApple(): THREE.Group {
  const g = new THREE.Group();
  const body = new THREE.Mesh(
    new THREE.SphereGeometry(0.36, 20, 20),
    new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.25 })
  );
  body.scale.set(1.04, 0.94, 1.04);
  body.position.y = 0.34;
  body.castShadow = true;
  g.add(body);

  const stem = new THREE.Mesh(
    new THREE.CylinderGeometry(0.025, 0.03, 0.18, 8),
    new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.9 })
  );
  stem.position.set(0, 0.7, 0);
  g.add(stem);

  const leaf = new THREE.Mesh(
    new THREE.SphereGeometry(0.12, 10, 8),
    new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.5 })
  );
  leaf.scale.set(1.5, 0.25, 0.8);
  leaf.position.set(0.13, 0.71, 0);
  leaf.rotation.z = 0.35;
  g.add(leaf);
  return g;
}

function create3DToy(index: number): THREE.Group {
  const g = new THREE.Group();
  const colors = [0x3b82f6, 0xef4444, 0x10b981, 0xf59e0b, 0x8b5cf6];
  const cube = new THREE.Mesh(
    new THREE.BoxGeometry(0.5, 0.5, 0.5),
    new THREE.MeshStandardMaterial({ color: colors[index % colors.length], roughness: 0.35 })
  );
  cube.position.y = 0.25;
  cube.castShadow = true;
  g.add(cube);

  const cone = new THREE.Mesh(
    new THREE.ConeGeometry(0.24, 0.28, 16),
    new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.35 })
  );
  cone.position.y = 0.64;
  cone.castShadow = true;
  g.add(cone);
  return g;
}

function create3DFlower(index: number): THREE.Group {
  const g = new THREE.Group();
  const petalColors = [0xec4899, 0xa855f7, 0xf97316, 0x3b82f6, 0xf43f5e];
  const stem = new THREE.Mesh(
    new THREE.CylinderGeometry(0.04, 0.045, 0.58, 10),
    new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.6 })
  );
  stem.position.y = 0.29;
  stem.castShadow = true;
  g.add(stem);

  const center = new THREE.Mesh(
    new THREE.SphereGeometry(0.14, 14, 14),
    new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.4 })
  );
  center.position.y = 0.62;
  g.add(center);

  const petalMat = new THREE.MeshStandardMaterial({
    color: petalColors[index % petalColors.length],
    roughness: 0.4,
  });
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const petal = new THREE.Mesh(new THREE.SphereGeometry(0.13, 10, 10), petalMat);
    petal.scale.set(1.2, 0.45, 0.9);
    petal.position.set(Math.cos(a) * 0.22, 0.62, Math.sin(a) * 0.22);
    petal.castShadow = true;
    g.add(petal);
  }
  return g;
}

function create3DDonut(index: number): THREE.Group {
  const g = new THREE.Group();
  const dough = new THREE.Mesh(
    new THREE.TorusGeometry(0.26, 0.12, 14, 24),
    new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.65 })
  );
  dough.rotation.x = Math.PI / 2;
  dough.position.y = 0.15;
  dough.castShadow = true;
  g.add(dough);

  const icingColors = [0xf472b6, 0x38bdf8, 0xa78bfa, 0xfbbf24, 0x34d399];
  const icing = new THREE.Mesh(
    new THREE.TorusGeometry(0.26, 0.1, 12, 24),
    new THREE.MeshStandardMaterial({ color: icingColors[index % icingColors.length], roughness: 0.25 })
  );
  icing.rotation.x = Math.PI / 2;
  icing.position.y = 0.2;
  g.add(icing);
  return g;
}

function createSubItem(kind: SubItemKind, idx: number): THREE.Group {
  if (kind === "balloon") return create3DBalloon(BALLOON_COLORS[idx % BALLOON_COLORS.length]);
  if (kind === "apple") return create3DApple();
  if (kind === "toy") return create3DToy(idx);
  if (kind === "flower") return create3DFlower(idx);
  return create3DDonut(idx);
}

// ---- 3D SUBTRACTION STAGE ----
const Subtraction3DCanvas: React.FC<{
  kind: SubItemKind;
  total: number;
  removedCount: number;
  onTapItem?: () => void;
}> = ({ kind, total, removedCount, onTapItem }) => {
  const mountRef = useRef<HTMLDivElement>(null);
  const stateRef = useRef({ removedCount, onTapItem });
  stateRef.current = { removedCount, onTapItem };

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const w = container.clientWidth || 720;
    const h = container.clientHeight || 340;
    const asp = w / h;

    const scene = new THREE.Scene();
    createMontessoriStage(scene);

    const z = asp < 1.35 ? 8.6 * (1.35 / Math.max(0.75, asp)) : 7.8;
    const camera = new THREE.PerspectiveCamera(40, asp, 0.1, 60);
    camera.position.set(0, kind === "balloon" ? 2.4 : 3.2, z);
    camera.lookAt(0, kind === "balloon" ? 1.15 : 0.65, 0);

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(w, h);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(renderer.domElement);

    const spacing = total <= 3 ? 1.85 : 1.45;
    const startX = -((total - 1) * spacing) / 2;

    const meshes: Array<{ idx: number; group: THREE.Group; baseX: number }> = [];
    for (let i = 0; i < total; i++) {
      const m = createSubItem(kind, i);
      const bx = startX + i * spacing;
      m.position.set(bx, 0, 0);
      scene.add(m);
      meshes.push({ idx: i, group: m, baseX: bx });
    }

    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    const onPointerDown = (e: PointerEvent) => {
      if (!stateRef.current.onTapItem) return;
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const remaining = total - stateRef.current.removedCount;
      for (let i = 0; i < remaining; i++) {
        if (raycaster.intersectObject(meshes[i].group, true).length > 0) {
          stateRef.current.onTapItem();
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
      const remaining = total - stateRef.current.removedCount;

      meshes.forEach((m, i) => {
        const isRemoved = i >= remaining;
        if (isRemoved) {
          // Smoothly shrink & float away
          m.group.scale.lerp(new THREE.Vector3(0.001, 0.001, 0.001), 0.16);
          m.group.position.y += (2.5 - m.group.position.y) * 0.1;
        } else {
          m.group.scale.lerp(new THREE.Vector3(1, 1, 1), 0.15);
          const bob = kind === "balloon" ? Math.sin(t * 2.4 + i) * 0.1 : Math.sin(t * 2 + i) * 0.025;
          m.group.position.y += (bob - m.group.position.y) * 0.15;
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
  }, [kind, total]);

  return (
    <div
      ref={mountRef}
      className="w-full h-[270px] sm:h-[330px] rounded-3xl overflow-hidden border-2 border-rose-200 shadow-inner bg-sky-50 cursor-pointer"
    />
  );
};

// ---- PLAY & LEARN TABS ----
type PlayLearnTab = "pop_balloons" | "take_apples" | "give_toys" | "find_remains";

// ---- PLAYTIME GAMES (5 Unique Short Games) ----
interface SubPlaytimeGame {
  id: string;
  mode: "remove_target" | "choose_remaining";
  title: string;
  voice: string;
  kind: SubItemKind;
  total: number;
  takeAway: number;
  options?: number[];
}

const PLAYTIME_GAMES: SubPlaytimeGame[] = [
  {
    id: "sub-pt-1-balloons",
    mode: "remove_target",
    title: "Balloon Party: Pop 1 balloon from 4!",
    voice: "Balloon Party! We have 4 balloons. Pop 1 balloon to see how many are left!",
    kind: "balloon",
    total: 4,
    takeAway: 1,
  },
  {
    id: "sub-pt-2-apples",
    mode: "remove_target",
    title: "Apple Basket: Take 2 apples away from 5!",
    voice: "Apple Basket! We have 5 apples. Take 2 apples away!",
    kind: "apple",
    total: 5,
    takeAway: 2,
  },
  {
    id: "sub-pt-3-toys",
    mode: "remove_target",
    title: "Toy Box: Move 1 toy out of 3!",
    voice: "Toy Box! We have 3 toys. Move 1 toy away!",
    kind: "toy",
    total: 3,
    takeAway: 1,
  },
  {
    id: "sub-pt-4-flowers",
    mode: "remove_target",
    title: "Flower Garden: Remove 2 flowers from 5!",
    voice: "Flower Garden! We have 5 flowers. Take 2 flowers away!",
    kind: "flower",
    total: 5,
    takeAway: 2,
  },
  {
    id: "sub-pt-5-picnic",
    mode: "choose_remaining",
    title: "Picnic Game: 4 donuts − 2 given away. How many remain?",
    voice: "Picnic Game! We had 4 donuts and gave 2 away. How many donuts are left?",
    kind: "donut",
    total: 4,
    takeAway: 2,
    options: [1, 2, 3],
  },
];

interface Props {
  chapter: ChapterDefinition;
  onBack: () => void;
  onCompleteChapter: (scorePct: number) => void;
  onNextChapter?: () => void;
}

export const NurseryCh7SubtractionPlayer: React.FC<Props> = ({
  chapter,
  onBack,
  onCompleteChapter,
  onNextChapter,
}) => {
  const [section, setSection] = useState<SectionId>("discover");
  const [muted, setMuted] = useState(false);

  // ---- SECTION 1: DISCOVER ----
  const [discoverRemoved, setDiscoverRemoved] = useState(0);

  // ---- SECTION 2: PLAY & LEARN ----
  const [plTab, setPlTab] = useState<PlayLearnTab>("pop_balloons");
  const [plRemoved, setPlRemoved] = useState(0);
  const [plChoiceSolved, setPlChoiceSolved] = useState(false);
  const [plFeedback, setPlFeedback] = useState("");

  // ---- SECTION 3: PLAYTIME ----
  const [ptIdx, setPtIdx] = useState(0);
  const [ptRemoved, setPtRemoved] = useState(0);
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
      say("Look! We have five colorful balloons! Tap a balloon to take one away and see how many are left!");
    } else if (section === "play_learn") {
      say("Let's practice taking away! Pop 2 balloons from 4 balloons.");
    } else if (section === "playtime") {
      const g = PLAYTIME_GAMES[ptIdx];
      if (g) say(g.voice);
    } else if (section === "my_stars") {
      announceMyStars(earnedStars, chapter.title, muted);
    }
  }, [section]);

  // ---- DISCOVER HANDLERS ----
  const handleDiscoverPop = () => {
    if (discoverRemoved >= 5) return;
    playPop();
    const nextRemoved = discoverRemoved + 1;
    const left = 5 - nextRemoved;
    setDiscoverRemoved(nextRemoved);
    if (left === 0) {
      playSuccess();
      say("All five balloons popped! Now zero balloons are left!");
    } else {
      say(`One balloon taken away! Now ${left} ${left === 1 ? "balloon is" : "balloons are"} left!`);
    }
  };

  // ---- PLAY & LEARN HANDLERS ----
  const switchPlTab = (tab: PlayLearnTab) => {
    playClick();
    setPlTab(tab);
    setPlRemoved(0);
    setPlChoiceSolved(false);
    setPlFeedback("");
    if (tab === "pop_balloons") {
      say("We have 4 balloons. Pop 2 balloons!");
    } else if (tab === "take_apples") {
      say("We have 4 apples. Take 2 apples away!");
    } else if (tab === "give_toys") {
      say("We have 5 toys. Give 2 toys away!");
    } else if (tab === "find_remains") {
      setPlRemoved(3);
      say("We had 5 flowers and took 3 away. How many flowers remain?");
    }
  };

  const handlePlTakeOne = (total: number, targetTake: number, itemName: string) => {
    if (plRemoved >= targetTake) return;
    playPop();
    const next = plRemoved + 1;
    setPlRemoved(next);
    const left = total - next;
    if (next === targetTake) {
      playSuccess();
      setPlFeedback(`Great! ${total} − ${targetTake} = ${left} ${itemName} left!`);
      say(`Great! ${total} take away ${targetTake} leaves ${left} ${itemName}!`);
    } else {
      setPlFeedback(`Took ${next} away! Take ${targetTake - next} more.`);
      say(`${left} left!`);
    }
  };

  // ---- PLAYTIME HANDLERS ----
  const currentGame = PLAYTIME_GAMES[ptIdx];

  const finishPt = (firstTry: boolean) => {
    logActivityAttempt({
      chapterId: chapter.id,
      conceptId: "intro-subtraction-within-5",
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

  const handlePtRemoveOne = () => {
    if (ptSolved || currentGame.mode !== "remove_target") return;
    if (ptRemoved >= currentGame.takeAway) return;
    playPop();
    const next = ptRemoved + 1;
    setPtRemoved(next);
    const left = currentGame.total - next;
    if (next === currentGame.takeAway) {
      playSuccess();
      setPtFeedback(`Awesome! ${currentGame.total} − ${currentGame.takeAway} = ${left} left!`);
      say(`Awesome! ${left} are left!`);
      finishPt(true);
    } else {
      setPtFeedback(`Take ${currentGame.takeAway - next} more away!`);
      say(`${left} left!`);
    }
  };

  const handlePtChoice = (choice: number) => {
    if (ptSolved || currentGame.mode !== "choose_remaining") return;
    const expected = currentGame.total - currentGame.takeAway;
    if (choice === expected) {
      playSuccess();
      setPtFeedback(`Correct! ${currentGame.total} − ${currentGame.takeAway} = ${expected}!`);
      say(`Correct! ${expected} donuts remain!`);
      finishPt(!ptHadMistake);
    } else {
      playError();
      setPtHadMistake(true);
      setPtFeedback("Count the remaining donuts and try again!");
      say("Count the remaining donuts and try again!");
    }
  };

  const handleNextPlaytime = () => {
    playClick();
    if (ptIdx + 1 < PLAYTIME_GAMES.length) {
      const next = ptIdx + 1;
      setPtIdx(next);
      setPtRemoved(PLAYTIME_GAMES[next].mode === "choose_remaining" ? PLAYTIME_GAMES[next].takeAway : 0);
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
        "intro-subtraction-within-5",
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
    setDiscoverRemoved(0);
    setPlTab("pop_balloons");
    setPlRemoved(0);
    setPlChoiceSolved(false);
    setPlFeedback("");
    setPtIdx(0);
    setPtRemoved(0);
    setPtSolved(false);
    setPtFeedback("");
    setPtCorrectFirst(0);
    setPtHadMistake(false);
    setPtStartTime(Date.now());
    setSection("discover");
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-rose-50 via-white to-sky-50/40 pb-16">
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
            <span className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-rose-100 text-rose-800 font-black text-xs">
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
              {muted ? <VolumeX className="w-4 h-4 text-rose-500" /> : <Volume2 className="w-4 h-4 text-rose-600" />}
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
                    ? "bg-rose-600 text-white shadow-sm"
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
            <div>
              <h2 className="text-xl sm:text-2xl font-black text-slate-900">
                The Magic of Taking Away (Balloon Festival)
              </h2>
              <p className="text-sm text-slate-600 font-semibold">
                Tap a balloon to take it away and watch the group get smaller!
              </p>
            </div>

            <NurseryGuidanceBanner
              kind="tap"
              instruction="Tap any 3D balloon (or 'Pop 1 Balloon') to take one away!"
              onReplayVoice={() =>
                say("Tap any balloon to pop it and see how many balloons are left!")
              }
            />

            <Subtraction3DCanvas
              kind="balloon"
              total={5}
              removedCount={discoverRemoved}
              onTapItem={handleDiscoverPop}
            />

            <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-rose-50 rounded-2xl p-4">
              <div className="text-xl sm:text-2xl font-black text-rose-900">
                {discoverRemoved === 0
                  ? "5 Balloons floating!"
                  : `5 − ${discoverRemoved} = ${5 - discoverRemoved} ${5 - discoverRemoved === 1 ? "Balloon" : "Balloons"} left`}
              </div>
              {discoverRemoved < 5 ? (
                <button
                  onClick={handleDiscoverPop}
                  className="px-6 py-3 rounded-2xl bg-rose-600 hover:bg-rose-700 text-white font-black text-sm flex items-center gap-2 shadow-sm cursor-pointer"
                >
                  <Minus className="w-4 h-4" />
                  <span>Pop 1 Balloon</span>
                </button>
              ) : (
                <button
                  onClick={() => {
                    playClick();
                    setDiscoverRemoved(0);
                    say("5 colorful balloons are back!");
                  }}
                  className="px-5 py-3 rounded-2xl bg-slate-800 text-white font-black text-sm cursor-pointer"
                >
                  Bring 5 Balloons Back
                </button>
              )}
            </div>

            <div className="flex justify-end pt-2">
              <button
                onClick={() => {
                  playClick();
                  setSection("play_learn");
                }}
                className="px-6 py-3 rounded-2xl bg-rose-600 hover:bg-rose-700 text-white font-black text-sm flex items-center gap-2 shadow-sm cursor-pointer"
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
              kind={plTab === "find_remains" ? "select" : "tap"}
              instruction={
                plTab === "pop_balloons"
                  ? "Tap the balloons to pop 2 of them!"
                  : plTab === "take_apples"
                  ? "Tap the apples to take 2 away!"
                  : plTab === "give_toys"
                  ? "Tap the toys to give 2 away!"
                  : "Count the remaining flowers and touch the right number!"
              }
              onReplayVoice={() =>
                say(
                  plTab === "find_remains"
                    ? "Count the remaining flowers and touch the correct answer!"
                    : "Tap the objects or the button below to take them away!"
                )
              }
            />
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {(
                [
                  { id: "pop_balloons", label: "A. Pop Balloons" },
                  { id: "take_apples", label: "B. Take Apples" },
                  { id: "give_toys", label: "C. Give Toys" },
                  { id: "find_remains", label: "D. What Remains?" },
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

            {plTab === "pop_balloons" && (
              <>
                <p className="text-center text-base sm:text-lg font-black text-slate-900">
                  We have 4 balloons. Pop 2 balloons!
                </p>
                <Subtraction3DCanvas
                  kind="balloon"
                  total={4}
                  removedCount={plRemoved}
                  onTapItem={() => handlePlTakeOne(4, 2, "balloons")}
                />
                <div className="flex justify-center">
                  <button
                    disabled={plRemoved >= 2}
                    onClick={() => handlePlTakeOne(4, 2, "balloons")}
                    className="px-6 py-3 rounded-2xl bg-rose-600 hover:bg-rose-700 text-white font-black text-base shadow-sm cursor-pointer disabled:opacity-50"
                  >
                    {plRemoved >= 2 ? "Done! 4 − 2 = 2 left" : `Pop 1 Balloon (${plRemoved}/2 popped)`}
                  </button>
                </div>
              </>
            )}

            {plTab === "take_apples" && (
              <>
                <p className="text-center text-base sm:text-lg font-black text-slate-900">
                  We have 4 apples. Take 2 apples away!
                </p>
                <Subtraction3DCanvas
                  kind="apple"
                  total={4}
                  removedCount={plRemoved}
                  onTapItem={() => handlePlTakeOne(4, 2, "apples")}
                />
                <div className="flex justify-center">
                  <button
                    disabled={plRemoved >= 2}
                    onClick={() => handlePlTakeOne(4, 2, "apples")}
                    className="px-6 py-3 rounded-2xl bg-red-600 hover:bg-red-700 text-white font-black text-base shadow-sm cursor-pointer disabled:opacity-50"
                  >
                    {plRemoved >= 2 ? "Done! 4 − 2 = 2 left" : `Take 1 Apple Away (${plRemoved}/2 taken)`}
                  </button>
                </div>
              </>
            )}

            {plTab === "give_toys" && (
              <>
                <p className="text-center text-base sm:text-lg font-black text-slate-900">
                  We have 5 toys. Give 2 toys away!
                </p>
                <Subtraction3DCanvas
                  kind="toy"
                  total={5}
                  removedCount={plRemoved}
                  onTapItem={() => handlePlTakeOne(5, 2, "toys")}
                />
                <div className="flex justify-center">
                  <button
                    disabled={plRemoved >= 2}
                    onClick={() => handlePlTakeOne(5, 2, "toys")}
                    className="px-6 py-3 rounded-2xl bg-amber-500 hover:bg-amber-600 text-white font-black text-base shadow-sm cursor-pointer disabled:opacity-50"
                  >
                    {plRemoved >= 2 ? "Done! 5 − 2 = 3 left" : `Give 1 Toy Away (${plRemoved}/2 given)`}
                  </button>
                </div>
              </>
            )}

            {plTab === "find_remains" && (
              <>
                <p className="text-center text-base sm:text-lg font-black text-slate-900">
                  5 flowers − 3 taken away = how many flowers remain?
                </p>
                <Subtraction3DCanvas kind="flower" total={5} removedCount={3} />
                <div className="flex items-center justify-center gap-4">
                  {[1, 2, 4].map((opt) => (
                    <button
                      key={opt}
                      onClick={() => {
                        if (opt === 2) {
                          playSuccess();
                          setPlChoiceSolved(true);
                          setPlFeedback("Correct! 5 − 3 = 2 flowers remain!");
                          say("Correct! Two flowers remain!");
                        } else {
                          playError();
                          setPlFeedback("Count the flowers still standing and try again!");
                          say("Count the flowers still standing and try again!");
                        }
                      }}
                      className={`w-20 h-20 rounded-2xl font-black text-3xl shadow-md cursor-pointer hover:scale-105 transition-transform ${
                        plChoiceSolved && opt === 2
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
              <div className="text-center font-black text-sm sm:text-base text-rose-800 bg-rose-50 py-2.5 px-4 rounded-2xl">
                {plFeedback}
              </div>
            )}

            <div className="flex justify-end pt-2">
              <button
                onClick={() => {
                  playClick();
                  setPtIdx(0);
                  setPtRemoved(0);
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
              kind={currentGame.mode === "remove_target" ? "tap" : "select"}
              instruction={
                currentGame.mode === "remove_target"
                  ? "Tap the 3D objects or 'Take 1 Away' to remove the right amount!"
                  : "Count the remaining donuts and touch the correct answer!"
              }
              onReplayVoice={() => say(currentGame.voice)}
            />

            <Subtraction3DCanvas
              kind={currentGame.kind}
              total={currentGame.total}
              removedCount={ptRemoved}
              onTapItem={currentGame.mode === "remove_target" ? handlePtRemoveOne : undefined}
            />

            {currentGame.mode === "remove_target" ? (
              <div className="flex justify-center">
                {!ptSolved && (
                  <button
                    onClick={handlePtRemoveOne}
                    className="px-7 py-3.5 rounded-2xl bg-rose-600 hover:bg-rose-700 text-white font-black text-base shadow-sm cursor-pointer"
                  >
                    Take 1 Away ({ptRemoved} / {currentGame.takeAway})
                  </button>
                )}
              </div>
            ) : (
              <div className="flex items-center justify-center gap-4">
                {currentGame.options?.map((opt) => (
                  <button
                    key={opt}
                    disabled={ptSolved}
                    onClick={() => handlePtChoice(opt)}
                    className={`w-20 h-20 rounded-2xl font-black text-3xl shadow-md hover:scale-105 transition-transform cursor-pointer disabled:opacity-60 ${
                      ptSolved && opt === currentGame.total - currentGame.takeAway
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
              <div className="text-center font-black text-sm sm:text-base text-rose-800 bg-rose-50 py-2.5 px-4 rounded-2xl">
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
                Subtraction Star!
              </h2>
              <p className="text-slate-600 font-semibold mt-1">
                You completed all {PLAYTIME_GAMES.length} Taking Away games!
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
                  className="px-6 py-3 rounded-2xl bg-rose-600 hover:bg-rose-700 text-white font-black text-sm flex items-center gap-2 shadow-sm cursor-pointer"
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
