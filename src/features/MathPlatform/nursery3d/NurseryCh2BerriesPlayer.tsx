import React, { useEffect, useRef, useState, useCallback } from "react";
import * as THREE from "three";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  Volume2,
  VolumeX,
  Play,
  ChevronRight,
  RotateCcw,
  Trophy,
  Star,
  Plus,
  Minus,
  CheckCircle2,
} from "lucide-react";
import { playClick, playPop, playSuccess, playError } from "@/lib/sounds";
import { speak, cancelSpeech } from "@/lib/tts";
import { numberToWords } from "@/lib/numberWords";
import type { ChapterDefinition } from "../types";
import { createMontessoriStage, createWickerTexture } from "./nurseryModels";
import {
  logActivityAttempt,
  recordAssessmentCompletion,
} from "../analytics/mathAnalyticsStore";
import { NurseryGuidanceBanner } from "./NurseryGuidanceBanner";

type SectionId = "discover" | "play_learn" | "playtime" | "my_stars";

const SECTIONS: Array<{ id: SectionId; label: string }> = [
  { id: "discover", label: "1. Discover" },
  { id: "play_learn", label: "2. Play & Learn" },
  { id: "playtime", label: "3. Playtime" },
  { id: "my_stars", label: "4. My Stars" },
];

// ---- SCULPTED 3D STRAWBERRY (Heart-cone body + golden seeds + 5-leaf green calyx) ----
function create3DStrawberry(): THREE.Group {
  const g = new THREE.Group();
  const pts: THREE.Vector2[] = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.14, 0.08),
    new THREE.Vector2(0.32, 0.28),
    new THREE.Vector2(0.42, 0.56),
    new THREE.Vector2(0.38, 0.78),
    new THREE.Vector2(0.2, 0.88),
    new THREE.Vector2(0.0, 0.86),
  ];
  const body = new THREE.Mesh(
    new THREE.LatheGeometry(pts, 24),
    new THREE.MeshPhysicalMaterial({
      color: 0xe11d48,
      roughness: 0.22,
      clearcoat: 0.7,
      clearcoatRoughness: 0.2,
    })
  );
  body.castShadow = true;
  g.add(body);

  // Golden achenes (seeds) dotted around the strawberry
  const seedMat = new THREE.MeshStandardMaterial({ color: 0xfde047, roughness: 0.4 });
  const seedGeo = new THREE.SphereGeometry(0.024, 6, 6);
  for (let ring = 0; ring < 3; ring++) {
    const y = 0.25 + ring * 0.2;
    const r = ring === 0 ? 0.29 : ring === 1 ? 0.39 : 0.38;
    const count = 6 + ring * 2;
    for (let i = 0; i < count; i++) {
      const ang = (i / count) * Math.PI * 2 + ring * 0.4;
      const seed = new THREE.Mesh(seedGeo, seedMat);
      seed.position.set(Math.cos(ang) * r, y, Math.sin(ang) * r);
      g.add(seed);
    }
  }

  // 5-leaf green calyx crown
  const leafMat = new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.45 });
  for (let i = 0; i < 5; i++) {
    const ang = (i / 5) * Math.PI * 2;
    const leaf = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.28, 6), leafMat);
    leaf.position.set(Math.cos(ang) * 0.14, 0.88, Math.sin(ang) * 0.14);
    leaf.rotation.z = -Math.cos(ang) * 1.1;
    leaf.rotation.x = Math.sin(ang) * 1.1;
    g.add(leaf);
  }
  return g;
}

// ---- SCULPTED 3D BLUEBERRY (Dusty indigo-blue berry + 5-point blossom crown) ----
function create3DBlueberry(): THREE.Group {
  const g = new THREE.Group();
  const body = new THREE.Mesh(
    new THREE.SphereGeometry(0.36, 22, 18),
    new THREE.MeshPhysicalMaterial({
      color: 0x3730a3,
      roughness: 0.32,
      clearcoat: 0.45,
      clearcoatRoughness: 0.3,
    })
  );
  body.scale.set(1.05, 0.88, 1.05);
  body.position.y = 0.34;
  body.castShadow = true;
  g.add(body);

  const crown = new THREE.Mesh(
    new THREE.TorusGeometry(0.11, 0.035, 8, 5),
    new THREE.MeshStandardMaterial({ color: 0x1e1b4b, roughness: 0.6 })
  );
  crown.rotation.x = Math.PI / 2;
  crown.position.y = 0.66;
  g.add(crown);
  return g;
}

// ---- WOVEN 3D BERRY BASKET ----
function createBerryBasket(
  count: number,
  berryType: "strawberry" | "blueberry",
  wickerTex: THREE.CanvasTexture
): THREE.Group {
  const g = new THREE.Group();
  const basketMat = new THREE.MeshStandardMaterial({
    map: wickerTex,
    roughness: 0.78,
    side: THREE.DoubleSide,
  });

  const bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.98, 0.68, 0.65, 28, 1, true), basketMat);
  bowl.position.y = 0.33;
  bowl.castShadow = true;
  bowl.receiveShadow = true;
  g.add(bowl);

  const base = new THREE.Mesh(new THREE.CircleGeometry(0.68, 24), basketMat);
  base.rotation.x = -Math.PI / 2;
  base.position.y = 0.02;
  g.add(base);

  const rim = new THREE.Mesh(
    new THREE.TorusGeometry(0.98, 0.07, 12, 28),
    new THREE.MeshStandardMaterial({ color: 0xa16207, roughness: 0.65 })
  );
  rim.rotation.x = Math.PI / 2;
  rim.position.y = 0.65;
  g.add(rim);

  const slots: [number, number, number][] = [
    [-0.38, 0.24, 0.22],
    [0.38, 0.24, 0.22],
    [0.0, 0.24, -0.32],
    [-0.34, 0.24, -0.22],
    [0.34, 0.24, -0.22],
  ];
  for (let i = 0; i < Math.min(count, 5); i++) {
    const berry = berryType === "strawberry" ? create3DStrawberry() : create3DBlueberry();
    berry.scale.setScalar(berryType === "strawberry" ? 0.72 : 0.82);
    berry.position.set(slots[i][0], slots[i][1], slots[i][2]);
    g.add(berry);
  }
  return g;
}

// ---- REUSABLE 3D BERRY BASKETS CANVAS ----
const BerryBaskets3DCanvas: React.FC<{
  baskets: Array<{ id: string; count: number; berryType: "strawberry" | "blueberry" }>;
  highlightedId: string | null;
  onSelectBasket: (id: string) => void;
}> = ({ baskets, highlightedId, onSelectBasket }) => {
  const mountRef = useRef<HTMLDivElement>(null);
  const stateRef = useRef({ highlightedId, onSelectBasket });
  stateRef.current = { highlightedId, onSelectBasket };

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const w = container.clientWidth || 700;
    const h = container.clientHeight || 380;
    const asp = w / h;

    const scene = new THREE.Scene();
    const { woodTex } = createMontessoriStage(scene);
    const wickerTex = createWickerTexture();

    const z = asp < 1.35 ? 8.6 * (1.35 / Math.max(0.75, asp)) : 7.8;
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
    const spacing = baskets.length === 1 ? 0 : baskets.length === 2 ? 3.2 : 2.85;
    const startX = -((baskets.length - 1) * spacing) / 2;

    baskets.forEach((b, idx) => {
      const mesh = createBerryBasket(b.count, b.berryType, wickerTex);
      mesh.scale.setScalar(baskets.length === 1 ? 1.4 : 1.05);
      mesh.position.set(startX + idx * spacing, 0, 0.1);
      scene.add(mesh);
      interactive.push({ id: b.id, group: mesh });
    });

    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    const onPointerDown = (e: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      for (const item of interactive) {
        if (raycaster.intersectObject(item.group, true).length > 0) {
          stateRef.current.onSelectBasket(item.id);
          return;
        }
      }
    };
    renderer.domElement.addEventListener("pointerdown", onPointerDown);

    const onResize = () => {
      if (!container) return;
      const nw = container.clientWidth || 700;
      const nh = container.clientHeight || 380;
      const na = nw / nh;
      camera.aspect = na;
      camera.position.set(0, 3.3, na < 1.35 ? 8.6 * (1.35 / Math.max(0.75, na)) : 7.8);
      camera.lookAt(0, 0.85, 0);
      camera.updateProjectionMatrix();
      renderer.setSize(nw, nh);
    };
    window.addEventListener("resize", onResize);

    const clock = new THREE.Clock();
    let raf = 0;
    const animate = () => {
      raf = requestAnimationFrame(animate);
      const t = clock.getElapsedTime();
      interactive.forEach((item) => {
        const active = stateRef.current.highlightedId === item.id;
        const targetY = active ? 0.35 + Math.sin(t * 7) * 0.08 : 0;
        item.group.position.y = THREE.MathUtils.lerp(item.group.position.y, targetY, 0.16);
      });
      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", onResize);
      renderer.domElement.removeEventListener("pointerdown", onPointerDown);
      woodTex.dispose();
      wickerTex.dispose();
      renderer.dispose();
      if (container.contains(renderer.domElement)) container.removeChild(renderer.domElement);
    };
  }, [baskets]);

  return (
    <div
      ref={mountRef}
      className="w-full h-[320px] sm:h-[390px] lg:h-[440px] rounded-3xl overflow-hidden cursor-pointer touch-none select-none shadow-inner border-2 border-rose-200/80"
    />
  );
};

interface PlaytimeTask {
  id: string;
  conceptKey: string;
  conceptLabel: string;
  mode: "pick" | "fill";
  prompt: string;
  target: number;
  startCount?: number;
  berryType: "strawberry" | "blueberry";
  baskets?: Array<{ id: string; count: number; berryType: "strawberry" | "blueberry" }>;
}

const PLAYTIME_TASKS: PlaytimeTask[] = [
  {
    id: "pt-1",
    conceptKey: "ch2-pick-2",
    conceptLabel: "Identifies Basket with 2 Berries",
    mode: "pick",
    prompt: "Touch the basket with 2 strawberries!",
    target: 2,
    berryType: "strawberry",
    baskets: [
      { id: "b-2", count: 2, berryType: "strawberry" },
      { id: "b-4", count: 4, berryType: "strawberry" },
      { id: "b-1", count: 1, berryType: "strawberry" },
    ],
  },
  {
    id: "pt-2",
    conceptKey: "ch2-fill-4",
    conceptLabel: "Builds Quantity 4 in Basket",
    mode: "fill",
    prompt: "Fill the basket with exactly 4 strawberries!",
    target: 4,
    startCount: 0,
    berryType: "strawberry",
  },
  {
    id: "pt-3",
    conceptKey: "ch2-match-5",
    conceptLabel: "Matches Number 5 to 5 Blueberries",
    mode: "pick",
    prompt: "Find the basket that matches number 5!",
    target: 5,
    berryType: "blueberry",
    baskets: [
      { id: "b-3", count: 3, berryType: "blueberry" },
      { id: "b-5", count: 5, berryType: "blueberry" },
      { id: "b-2", count: 2, berryType: "blueberry" },
    ],
  },
  {
    id: "pt-4",
    conceptKey: "ch2-find-3",
    conceptLabel: "Finds Basket with 3 Berries",
    mode: "pick",
    prompt: "Which basket has 3 strawberries?",
    target: 3,
    berryType: "strawberry",
    baskets: [
      { id: "b-1", count: 1, berryType: "strawberry" },
      { id: "b-5", count: 5, berryType: "strawberry" },
      { id: "b-3", count: 3, berryType: "strawberry" },
    ],
  },
  {
    id: "pt-5",
    conceptKey: "ch2-complete-5",
    conceptLabel: "Completes Missing Quantity to 5",
    mode: "fill",
    prompt: "This basket has 2 blueberries. Add more to make 5!",
    target: 5,
    startCount: 2,
    berryType: "blueberry",
  },
];

interface NurseryCh2BerriesPlayerProps {
  chapter: ChapterDefinition;
  onBack: () => void;
  onCompleteChapter: (scorePct: number) => void;
  onNextChapter?: () => void;
}

export const NurseryCh2BerriesPlayer: React.FC<NurseryCh2BerriesPlayerProps> = ({
  chapter,
  onBack,
  onCompleteChapter,
  onNextChapter,
}) => {
  const [section, setSection] = useState<SectionId>("discover");
  const [isMuted, setIsMuted] = useState(false);
  const [highlightedId, setHighlightedId] = useState<string | null>(null);

  // Play & Learn state (cycles 1..5)
  const [learnTarget, setLearnTarget] = useState<number>(3);
  const [learnFillCount, setLearnFillCount] = useState<number>(0);

  // Playtime state (5 varied tasks)
  const [taskIdx, setTaskIdx] = useState(0);
  const [fillCount, setFillCount] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [starsEarned, setStarsEarned] = useState(chapter.starsReward);

  const startTimeRef = useRef(Date.now());
  const taskStartRef = useRef(Date.now());

  const say = useCallback(
    (text: string) => {
      cancelSpeech();
      if (!isMuted) speak(text, { profile: "girl" });
    },
    [isMuted]
  );

  useEffect(() => {
    say("Welcome to the Berry Garden! Touch any basket to see how many berries are inside.");
    return () => cancelSpeech();
  }, [say]);

  const curTask = PLAYTIME_TASKS[taskIdx];

  const advancePlaytime = (wasCorrect: boolean) => {
    const nextCorrect = correctCount + (wasCorrect ? 1 : 0);
    if (wasCorrect) setCorrectCount(nextCorrect);

    setTimeout(() => {
      setHighlightedId(null);
      if (taskIdx + 1 < PLAYTIME_TASKS.length) {
        const nextTask = PLAYTIME_TASKS[taskIdx + 1];
        setTaskIdx(taskIdx + 1);
        setFillCount(nextTask.startCount ?? 0);
        taskStartRef.current = Date.now();
        say(nextTask.prompt);
      } else {
        const durationSec = Math.max(5, Math.round((Date.now() - startTimeRef.current) / 1000));
        const { result } = recordAssessmentCompletion({
          chapterId: chapter.id,
          classId: chapter.classId,
          totalQuestions: PLAYTIME_TASKS.length,
          correctAnswers: nextCorrect,
          durationSec,
          starsReward: chapter.starsReward,
          coinsReward: chapter.coinsReward,
        });
        setStarsEarned(result.starsEarned);
        onCompleteChapter(result.accuracyPct);
        setSection("my_stars");
        playSuccess();
        say(`Wonderful work! You earned ${result.starsEarned} shiny stars!`);
      }
    }, 1050);
  };

  return (
    <div className="w-full max-w-5xl mx-auto px-3 sm:px-6 py-4 flex flex-col gap-4">
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 bg-white p-3.5 rounded-3xl border border-rose-200 shadow-xs">
        <div className="flex items-center gap-2.5 min-w-0">
          <button
            onClick={() => {
              playClick();
              cancelSpeech();
              onBack();
            }}
            className="px-3.5 py-2 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-black text-xs flex items-center gap-1 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back</span>
          </button>
          <h2 className="text-sm sm:text-base font-black text-slate-900 truncate">
            Chapter 2: Counting Berries 1 to 5
          </h2>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            onClick={() =>
              say(
                section === "playtime" && curTask
                  ? curTask.prompt
                  : section === "play_learn"
                  ? `Put ${numberToWords(learnTarget)} berries into the basket!`
                  : "Touch any basket to see how many berries are inside!"
              )
            }
            className="px-3.5 py-2 rounded-2xl bg-amber-100 hover:bg-amber-200 text-amber-950 font-black text-xs flex items-center gap-1 cursor-pointer"
          >
            <Volume2 className="w-4 h-4" />
            <span>Listen</span>
          </button>
          <button
            onClick={() => {
              playClick();
              const next = !isMuted;
              setIsMuted(next);
              if (next) cancelSpeech();
            }}
            className="p-2 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-700 cursor-pointer"
          >
            {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* 4-Section Navigation */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
        {SECTIONS.map((sec) => (
          <button
            key={sec.id}
            onClick={() => {
              playClick();
              setSection(sec.id);
              setHighlightedId(null);
              if (sec.id === "playtime") {
                setTaskIdx(0);
                setFillCount(PLAYTIME_TASKS[0].startCount ?? 0);
                setCorrectCount(0);
                startTimeRef.current = Date.now();
                say(PLAYTIME_TASKS[0].prompt);
              } else if (sec.id === "play_learn") {
                setLearnFillCount(0);
                say(`Put ${numberToWords(learnTarget)} berries into the basket!`);
              }
            }}
            className={`py-2.5 px-3 rounded-2xl text-xs sm:text-sm font-black cursor-pointer transition-all border-2 ${
              section === sec.id
                ? "bg-rose-500 text-white border-rose-500 shadow-sm"
                : "bg-white text-slate-700 border-slate-200 hover:border-rose-300"
            }`}
          >
            {sec.label}
          </button>
        ))}
      </div>

      {/* Global Nursery Interaction Guidance Banner */}
      {section !== "my_stars" && (
        <NurseryGuidanceBanner
          kind={section === "discover" ? "tap" : section === "play_learn" ? "tap" : "select"}
          instruction={
            section === "discover"
              ? "Tap any 3D berry basket to hear how many berries are inside!"
              : section === "play_learn"
              ? "Tap the + button to put berries into the basket until it matches the number!"
              : "Listen to the prompt and touch the matching berry basket or add berries!"
          }
          onReplayVoice={() =>
            say(
              section === "playtime" && curTask
                ? curTask.prompt
                : section === "play_learn"
                ? `Put ${numberToWords(learnTarget)} berries into the basket!`
                : "Touch any basket to see how many berries are inside!"
            )
          }
        />
      )}

      {/* 1. DISCOVER */}
      {section === "discover" && (
        <div className="bg-white rounded-3xl border-2 border-rose-200 shadow-sm p-5 flex flex-col gap-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-sm sm:text-base font-black text-slate-900">
              Touch each basket to hear how many berries are inside!
            </p>
            <button
              onClick={() => {
                playClick();
                setSection("play_learn");
                setLearnFillCount(0);
                say(`Put ${numberToWords(learnTarget)} berries into the basket!`);
              }}
              className="px-5 py-2.5 rounded-2xl bg-rose-500 hover:bg-rose-600 text-white font-black text-xs sm:text-sm flex items-center gap-1.5 shadow-sm cursor-pointer"
            >
              <Play className="w-4 h-4 fill-current" />
              <span>Play &amp; Learn</span>
            </button>
          </div>
          <BerryBaskets3DCanvas
            baskets={[
              { id: "1", count: 1, berryType: "strawberry" },
              { id: "3", count: 3, berryType: "blueberry" },
              { id: "5", count: 5, berryType: "strawberry" },
            ]}
            highlightedId={highlightedId}
            onSelectBasket={(id) => {
              playPop();
              setHighlightedId(id);
              const n = Number(id);
              say(`This basket has ${numberToWords(n)} ${n === 1 ? "berry" : "berries"}!`);
            }}
          />
        </div>
      )}

      {/* 2. PLAY & LEARN (Interactive 3D Berry Basket Builder 1..5) */}
      {section === "play_learn" && (
        <div className="bg-white rounded-3xl border-2 border-emerald-200 shadow-sm p-5 flex flex-col gap-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="text-sm font-black text-slate-700">Pick Number:</span>
              {[1, 2, 3, 4, 5].map((n) => (
                <button
                  key={n}
                  onClick={() => {
                    playClick();
                    setLearnTarget(n);
                    setLearnFillCount(0);
                    say(`Put ${numberToWords(n)} berries into the basket!`);
                  }}
                  className={`w-10 h-10 rounded-xl font-black text-base border-2 cursor-pointer ${
                    learnTarget === n
                      ? "bg-rose-500 text-white border-rose-600 shadow-xs"
                      : "bg-slate-50 text-slate-800 border-slate-200"
                  }`}
                >
                  {n}
                </button>
              ))}
            </div>

            <button
              onClick={() => {
                playClick();
                setSection("playtime");
                setTaskIdx(0);
                setFillCount(PLAYTIME_TASKS[0].startCount ?? 0);
                setCorrectCount(0);
                startTimeRef.current = Date.now();
                say(PLAYTIME_TASKS[0].prompt);
              }}
              className="px-5 py-2 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white font-black text-xs flex items-center gap-1 cursor-pointer shadow-xs"
            >
              <span>Go to Playtime</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          <BerryBaskets3DCanvas
            baskets={[{ id: "builder", count: learnFillCount, berryType: learnTarget % 2 === 0 ? "blueberry" : "strawberry" }]}
            highlightedId={learnFillCount === learnTarget ? "builder" : null}
            onSelectBasket={() => {
              if (learnFillCount < 5) {
                const next = learnFillCount + 1;
                setLearnFillCount(next);
                playPop();
                if (next === learnTarget) {
                  playSuccess();
                  say(`Perfect! ${numberToWords(learnTarget)} berries!`);
                } else {
                  say(numberToWords(next));
                }
              }
            }}
          />

          <div className="flex flex-wrap items-center justify-between gap-3 bg-emerald-50 p-3.5 rounded-2xl border border-emerald-200">
            <div className="text-sm sm:text-base font-black text-slate-900">
              In Basket: <span className="text-rose-600 text-xl">{learnFillCount}</span> / Target:{" "}
              <span className="text-emerald-700 text-xl">{learnTarget}</span>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => {
                  if (learnFillCount > 0) {
                    playClick();
                    setLearnFillCount((c) => c - 1);
                  }
                }}
                className="px-3.5 py-2 rounded-xl bg-white border border-slate-200 font-black text-xs flex items-center gap-1 cursor-pointer"
              >
                <Minus className="w-4 h-4" /> Remove
              </button>
              <button
                onClick={() => {
                  if (learnFillCount < 5) {
                    const next = learnFillCount + 1;
                    setLearnFillCount(next);
                    playPop();
                    if (next === learnTarget) {
                      playSuccess();
                      say(`Perfect! ${numberToWords(learnTarget)} berries!`);
                    } else {
                      say(numberToWords(next));
                    }
                  }
                }}
                className="px-4 py-2 rounded-xl bg-rose-500 hover:bg-rose-600 text-white font-black text-xs flex items-center gap-1 cursor-pointer shadow-xs"
              >
                <Plus className="w-4 h-4" /> Add Berry
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 3. PLAYTIME (5 Varied Interactive 3D Berry Tasks) */}
      {section === "playtime" && curTask && (
        <div className="bg-white rounded-3xl border-2 border-pink-200 shadow-sm p-5 flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5">
              {PLAYTIME_TASKS.map((_, i) => (
                <span
                  key={i}
                  className={`h-2.5 rounded-full transition-all ${
                    i === taskIdx ? "w-8 bg-rose-500" : i < taskIdx ? "w-2.5 bg-emerald-500" : "w-2.5 bg-slate-200"
                  }`}
                />
              ))}
            </div>
            <span className="text-xs font-black text-slate-500">
              Activity {taskIdx + 1} of {PLAYTIME_TASKS.length}
            </span>
          </div>

          <h3 className="text-base sm:text-xl font-black text-slate-900 text-center">
            {curTask.prompt}
          </h3>

          {curTask.mode === "pick" && curTask.baskets ? (
            <BerryBaskets3DCanvas
              baskets={curTask.baskets}
              highlightedId={highlightedId}
              onSelectBasket={(id) => {
                const pickedCount = Number(id.replace("b-", ""));
                const isRight = pickedCount === curTask.target;
                logActivityAttempt({
                  chapterId: chapter.id,
                  classId: chapter.classId,
                  stage: "assessment",
                  conceptKey: curTask.conceptKey,
                  conceptLabel: curTask.conceptLabel,
                  correct: isRight,
                  responseTimeMs: Date.now() - taskStartRef.current,
                });
                if (isRight) {
                  setHighlightedId(id);
                  playSuccess();
                  say(`Great job! That basket has ${numberToWords(curTask.target)} berries!`);
                  advancePlaytime(true);
                } else {
                  playError();
                  say(`That basket has ${numberToWords(pickedCount)}. Try finding ${numberToWords(curTask.target)}!`);
                }
              }}
            />
          ) : (
            <div className="flex flex-col gap-3">
              <BerryBaskets3DCanvas
                baskets={[{ id: "fill", count: fillCount, berryType: curTask.berryType }]}
                highlightedId={fillCount === curTask.target ? "fill" : null}
                onSelectBasket={() => {
                  if (fillCount < 5) {
                    const next = fillCount + 1;
                    setFillCount(next);
                    playPop();
                    say(numberToWords(next));
                  }
                }}
              />
              <div className="flex flex-wrap items-center justify-between gap-2 bg-rose-50 p-3.5 rounded-2xl border border-rose-200">
                <span className="text-sm font-black text-slate-900">
                  Berries in Basket: <strong className="text-rose-600 text-lg">{fillCount}</strong>
                </span>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => {
                      if (fillCount > (curTask.startCount ?? 0)) {
                        playClick();
                        setFillCount((c) => c - 1);
                      }
                    }}
                    className="px-3 py-2 rounded-xl bg-white border border-slate-200 font-black text-xs cursor-pointer"
                  >
                    − Remove
                  </button>
                  <button
                    onClick={() => {
                      if (fillCount < 5) {
                        const next = fillCount + 1;
                        setFillCount(next);
                        playPop();
                        say(numberToWords(next));
                      }
                    }}
                    className="px-4 py-2 rounded-xl bg-rose-500 text-white font-black text-xs cursor-pointer"
                  >
                    + Add Berry
                  </button>
                  <button
                    onClick={() => {
                      const isRight = fillCount === curTask.target;
                      logActivityAttempt({
                        chapterId: chapter.id,
                        classId: chapter.classId,
                        stage: "assessment",
                        conceptKey: curTask.conceptKey,
                        conceptLabel: curTask.conceptLabel,
                        correct: isRight,
                        responseTimeMs: Date.now() - taskStartRef.current,
                      });
                      if (isRight) {
                        playSuccess();
                        say(`Awesome! Exactly ${numberToWords(curTask.target)} berries!`);
                        advancePlaytime(true);
                      } else {
                        playError();
                        say(`You have ${numberToWords(fillCount)}. We need ${numberToWords(curTask.target)} berries!`);
                      }
                    }}
                    className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-black text-xs flex items-center gap-1 cursor-pointer"
                  >
                    <CheckCircle2 className="w-4 h-4" /> Check
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* 4. MY STARS */}
      {section === "my_stars" && (
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="bg-gradient-to-br from-amber-50 via-white to-emerald-50 rounded-3xl border-2 border-amber-300 shadow-md p-8 flex flex-col items-center text-center gap-5"
        >
          <div className="w-20 h-20 rounded-3xl bg-amber-400 text-white flex items-center justify-center shadow-md">
            <Trophy className="w-11 h-11" />
          </div>
          <h3 className="text-2xl sm:text-3xl font-display font-black text-slate-900">
            Berry Champion!
          </h3>
          <p className="text-sm font-bold text-slate-600">
            You finished <strong>Counting Berries 1 to 5</strong> and earned shiny stars!
          </p>
          <div className="flex items-center gap-2">
            {Array.from({ length: starsEarned }, (_, i) => (
              <Star key={i} className="w-10 h-10 text-amber-400 fill-amber-400" />
            ))}
          </div>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <button
              onClick={() => {
                playClick();
                setSection("discover");
                setHighlightedId(null);
              }}
              className="px-6 py-3 rounded-2xl bg-white hover:bg-slate-100 border-2 border-slate-200 text-slate-800 font-black text-sm flex items-center gap-2 cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" /> Play Again
            </button>
            {onNextChapter && (
              <button
                onClick={() => {
                  playClick();
                  onNextChapter();
                }}
                className="px-7 py-3 rounded-2xl bg-rose-500 hover:bg-rose-600 text-white font-black text-sm flex items-center gap-2 shadow-md cursor-pointer"
              >
                <span>Next Chapter</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            )}
          </div>
        </motion.div>
      )}
    </div>
  );
};
