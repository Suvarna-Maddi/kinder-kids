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

type SectionId = "discover" | "play_learn" | "playtime" | "my_stars";

const SECTIONS: Array<{ id: SectionId; label: string }> = [
  { id: "discover", label: "1. Discover" },
  { id: "play_learn", label: "2. Play & Learn" },
  { id: "playtime", label: "3. Playtime" },
  { id: "my_stars", label: "4. My Stars" },
];

const NUM_COLORS = ["#ec4899", "#f59e0b", "#10b981", "#3b82f6", "#8b5cf6"];

// ---- 3D FRUIT MARKET STAGE (Number Card + Matching Basket OR 3 Baskets) ----
const FruitMarket3DCanvas: React.FC<{
  mode: "pair" | "baskets" | "single_basket";
  pairNumber?: number;
  baskets?: Array<{ id: string; count: number }>;
  singleCount?: number;
  highlightedId: string | null;
  onSelect: (id: string) => void;
}> = ({ mode, pairNumber = 3, baskets = [], singleCount = 0, highlightedId, onSelect }) => {
  const mountRef = useRef<HTMLDivElement>(null);
  const stateRef = useRef({ highlightedId, onSelect });
  stateRef.current = { highlightedId, onSelect };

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
    camera.position.set(0, 3.2, z);
    camera.lookAt(0, 0.9, 0);

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(w, h);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(renderer.domElement);

    const interactive: Array<{ id: string; group: THREE.Group }> = [];

    if (mode === "pair") {
      // Large 3D Number Card on Left + Matching 3D Fruit Basket on Right
      const numBlock = create3DNumberBlock(pairNumber, NUM_COLORS[(pairNumber - 1) % 5]);
      numBlock.scale.setScalar(1.35);
      numBlock.position.set(-1.9, 0, 0.1);
      scene.add(numBlock);
      interactive.push({ id: `num-${pairNumber}`, group: numBlock });

      const basket = create3DFruitBasket(pairNumber, wickerTex);
      basket.scale.setScalar(1.25);
      basket.position.set(1.9, 0, 0.1);
      scene.add(basket);
      interactive.push({ id: `basket-${pairNumber}`, group: basket });
    } else if (mode === "baskets") {
      const spacing = baskets.length === 2 ? 3.2 : 2.85;
      const startX = -((baskets.length - 1) * spacing) / 2;
      baskets.forEach((b, idx) => {
        const mesh = create3DFruitBasket(b.count, wickerTex);
        mesh.scale.setScalar(1.05);
        mesh.position.set(startX + idx * spacing, 0, 0.1);
        scene.add(mesh);
        interactive.push({ id: b.id, group: mesh });
      });
    } else {
      const basket = create3DFruitBasket(singleCount, wickerTex);
      basket.scale.setScalar(1.38);
      basket.position.set(0, 0, 0.1);
      scene.add(basket);
      interactive.push({ id: "single", group: basket });
    }

    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    const onPointerDown = (e: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      for (const item of interactive) {
        if (raycaster.intersectObject(item.group, true).length > 0) {
          stateRef.current.onSelect(item.id);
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
      camera.position.set(0, 3.2, na < 1.35 ? 8.6 * (1.35 / Math.max(0.75, na)) : 7.8);
      camera.lookAt(0, 0.9, 0);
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
  }, [mode, pairNumber, baskets, singleCount]);

  return (
    <div
      ref={mountRef}
      className="w-full h-[320px] sm:h-[390px] lg:h-[440px] rounded-3xl overflow-hidden cursor-pointer touch-none select-none shadow-inner border-2 border-amber-200/80"
    />
  );
};

interface MarketPlaytimeTask {
  id: string;
  conceptKey: string;
  conceptLabel: string;
  kind: "pick_basket" | "pick_number" | "fill_basket";
  prompt: string;
  target: number;
  baskets?: Array<{ id: string; count: number }>;
}

const MARKET_PLAYTIME_TASKS: MarketPlaytimeTask[] = [
  {
    id: "m-1",
    conceptKey: "ch3-match-2",
    conceptLabel: "Matches Numeral 2 to Quantity 2",
    kind: "pick_basket",
    prompt: "Number Match: Touch the basket that matches number 2!",
    target: 2,
    baskets: [
      { id: "b-2", count: 2 },
      { id: "b-5", count: 5 },
      { id: "b-1", count: 1 },
    ],
  },
  {
    id: "m-2",
    conceptKey: "ch3-find-4",
    conceptLabel: "Finds Quantity 4",
    kind: "pick_basket",
    prompt: "Find the Quantity: Choose the basket with exactly 4 fruits!",
    target: 4,
    baskets: [
      { id: "b-3", count: 3 },
      { id: "b-4", count: 4 },
      { id: "b-2", count: 2 },
    ],
  },
  {
    id: "m-3",
    conceptKey: "ch3-id-5",
    conceptLabel: "Selects Numeral 5 for 5 Fruits",
    kind: "pick_number",
    prompt: "Match the Number: Which number matches this basket of fruits?",
    target: 5,
  },
  {
    id: "m-4",
    conceptKey: "ch3-fill-3",
    conceptLabel: "Fills Basket to Match Numeral 3",
    kind: "fill_basket",
    prompt: "Fill the Basket: Put exactly 3 fruits into the basket!",
    target: 3,
  },
  {
    id: "m-5",
    conceptKey: "ch3-challenge-4",
    conceptLabel: "Quantity Challenge (Numeral 4)",
    kind: "pick_number",
    prompt: "Quantity Challenge: Look at the basket and tap the matching number!",
    target: 4,
  },
];

interface NurseryCh3MarketPlayerProps {
  chapter: ChapterDefinition;
  onBack: () => void;
  onCompleteChapter: (scorePct: number) => void;
  onNextChapter?: () => void;
}

export const NurseryCh3MarketPlayer: React.FC<NurseryCh3MarketPlayerProps> = ({
  chapter,
  onBack,
  onCompleteChapter,
  onNextChapter,
}) => {
  const [section, setSection] = useState<SectionId>("discover");
  const [isMuted, setIsMuted] = useState(false);
  const [highlightedId, setHighlightedId] = useState<string | null>(null);

  // Section 1: Discover (1..5 number card + matching basket)
  const [discoverNum, setDiscoverNum] = useState(3);

  // Section 2: Play & Learn (match number card -> basket OR basket -> number card)
  const [learnMode, setLearnMode] = useState<"find_basket" | "find_number">("find_basket");
  const [learnNum, setLearnNum] = useState(3);

  // Section 3: Playtime (5 unique tasks)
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
    say("Welcome to the Fruit Market! Look! This is number three. It means three apples!");
    return () => cancelSpeech();
  }, [say]);

  const curTask = MARKET_PLAYTIME_TASKS[taskIdx];

  const advancePlaytime = (wasCorrect: boolean) => {
    const nextCorrect = correctCount + (wasCorrect ? 1 : 0);
    if (wasCorrect) setCorrectCount(nextCorrect);

    setTimeout(() => {
      setHighlightedId(null);
      if (taskIdx + 1 < MARKET_PLAYTIME_TASKS.length) {
        const nextTask = MARKET_PLAYTIME_TASKS[taskIdx + 1];
        setTaskIdx(taskIdx + 1);
        setFillCount(0);
        taskStartRef.current = Date.now();
        say(nextTask.prompt);
      } else {
        const durationSec = Math.max(5, Math.round((Date.now() - startTimeRef.current) / 1000));
        const { result } = recordAssessmentCompletion({
          chapterId: chapter.id,
          classId: chapter.classId,
          totalQuestions: MARKET_PLAYTIME_TASKS.length,
          correctAnswers: nextCorrect,
          durationSec,
          starsReward: chapter.starsReward,
          coinsReward: chapter.coinsReward,
        });
        setStarsEarned(result.starsEarned);
        onCompleteChapter(result.accuracyPct);
        setSection("my_stars");
        playSuccess();
        say(`Amazing job! You earned ${result.starsEarned} shiny stars!`);
      }
    }, 1050);
  };

  return (
    <div className="w-full max-w-5xl mx-auto px-3 sm:px-6 py-4 flex flex-col gap-4">
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 bg-white p-3.5 rounded-3xl border border-amber-200 shadow-xs">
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
            Chapter 3: Numbers and Quantities
          </h2>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            onClick={() =>
              say(
                section === "playtime" && curTask
                  ? curTask.prompt
                  : `Look! This is number ${numberToWords(discoverNum)}. It means ${numberToWords(discoverNum)} ${discoverNum === 1 ? "apple" : "apples"}!`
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
                setFillCount(0);
                setCorrectCount(0);
                startTimeRef.current = Date.now();
                say(MARKET_PLAYTIME_TASKS[0].prompt);
              }
            }}
            className={`py-2.5 px-3 rounded-2xl text-xs sm:text-sm font-black cursor-pointer transition-all border-2 ${
              section === sec.id
                ? "bg-amber-500 text-white border-amber-500 shadow-sm"
                : "bg-white text-slate-700 border-slate-200 hover:border-amber-300"
            }`}
          >
            {sec.label}
          </button>
        ))}
      </div>

      {/* 1. DISCOVER (Fruit Market: Number Card + Matching Fruit Basket) */}
      {section === "discover" && (
        <div className="bg-white rounded-3xl border-2 border-amber-200 shadow-sm p-5 flex flex-col gap-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="text-sm font-black text-slate-700">Explore Number:</span>
              {[1, 2, 3, 4, 5].map((n) => (
                <button
                  key={n}
                  onClick={() => {
                    playPop();
                    setDiscoverNum(n);
                    say(`Look! This is number ${numberToWords(n)}. It means ${numberToWords(n)} ${n === 1 ? "apple" : "apples"}!`);
                  }}
                  className={`w-10 h-10 rounded-xl font-black text-base border-2 cursor-pointer ${
                    discoverNum === n
                      ? "bg-amber-500 text-white border-amber-600 shadow-xs"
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
                setSection("play_learn");
                say("Let's match numbers to the right fruit baskets!");
              }}
              className="px-5 py-2.5 rounded-2xl bg-amber-500 hover:bg-amber-600 text-white font-black text-xs sm:text-sm flex items-center gap-1.5 shadow-sm cursor-pointer"
            >
              <Play className="w-4 h-4 fill-current" />
              <span>Play &amp; Learn</span>
            </button>
          </div>

          <NurseryGuidanceBanner
            kind="tap"
            instruction="Tap a number (1–5) above or tap the 3D basket to see how many apples it means!"
            onReplayVoice={() =>
              say(
                `Look! This is number ${numberToWords(discoverNum)}. It means ${numberToWords(discoverNum)} ${discoverNum === 1 ? "apple" : "apples"}!`
              )
            }
          />

          <FruitMarket3DCanvas
            mode="pair"
            pairNumber={discoverNum}
            highlightedId={highlightedId}
            onSelect={(id) => {
              playPop();
              setHighlightedId(id);
              say(`Number ${numberToWords(discoverNum)} means ${numberToWords(discoverNum)} ${discoverNum === 1 ? "apple" : "apples"}!`);
            }}
          />
        </div>
      )}

      {/* 2. PLAY & LEARN (Interactive Number-to-Quantity Matching) */}
      {section === "play_learn" && (
        <div className="bg-white rounded-3xl border-2 border-emerald-200 shadow-sm p-5 flex flex-col gap-4">
          <NurseryGuidanceBanner
            kind="select"
            instruction="Match each number with the basket that has the exact same number of apples!"
            onReplayVoice={() => say(`Touch the basket with ${numberToWords(learnNum)} apples!`)}
          />
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <button
                onClick={() => {
                  playClick();
                  setLearnMode("find_basket");
                  say(`Touch the basket with ${numberToWords(learnNum)} apples!`);
                }}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-black border-2 cursor-pointer ${
                  learnMode === "find_basket" ? "bg-emerald-600 text-white border-emerald-600" : "bg-slate-50 text-slate-700 border-slate-200"
                }`}
              >
                Number → Basket
              </button>
              <button
                onClick={() => {
                  playClick();
                  setLearnMode("find_number");
                  say("Count the apples in the basket and tap the matching number!");
                }}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-black border-2 cursor-pointer ${
                  learnMode === "find_number" ? "bg-indigo-600 text-white border-indigo-600" : "bg-slate-50 text-slate-700 border-slate-200"
                }`}
              >
                Basket → Number
              </button>
            </div>

            <button
              onClick={() => {
                playClick();
                setSection("playtime");
                setTaskIdx(0);
                setFillCount(0);
                setCorrectCount(0);
                startTimeRef.current = Date.now();
                say(MARKET_PLAYTIME_TASKS[0].prompt);
              }}
              className="px-5 py-2 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white font-black text-xs flex items-center gap-1 cursor-pointer shadow-xs"
            >
              <span>Go to Playtime</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          {learnMode === "find_basket" ? (
            <>
              <div className="text-center text-base font-black text-slate-900">
                Touch the basket that matches number{" "}
                <span className="inline-block px-3 py-0.5 rounded-xl bg-amber-100 text-amber-900 text-xl">
                  {learnNum}
                </span>
              </div>
              <FruitMarket3DCanvas
                mode="baskets"
                baskets={[
                  { id: `b-${learnNum}`, count: learnNum },
                  { id: `b-${(learnNum % 5) + 1}`, count: (learnNum % 5) + 1 },
                  { id: `b-${((learnNum + 2) % 5) + 1}`, count: ((learnNum + 2) % 5) + 1 },
                ]}
                highlightedId={highlightedId}
                onSelect={(id) => {
                  const cnt = Number(id.replace("b-", ""));
                  if (cnt === learnNum) {
                    setHighlightedId(id);
                    playSuccess();
                    say(`Awesome! That basket has ${numberToWords(learnNum)} apples!`);
                    setTimeout(() => {
                      setHighlightedId(null);
                      setLearnNum((n) => (n % 5) + 1);
                    }, 950);
                  } else {
                    playError();
                    say(`That basket has ${numberToWords(cnt)}. Try finding ${numberToWords(learnNum)}!`);
                  }
                }}
              />
            </>
          ) : (
            <>
              <FruitMarket3DCanvas
                mode="single_basket"
                singleCount={learnNum}
                highlightedId={highlightedId}
                onSelect={() => playPop()}
              />
              <div className="flex flex-wrap items-center justify-center gap-2.5">
                {[1, 2, 3, 4, 5].map((n) => (
                  <button
                    key={n}
                    onClick={() => {
                      if (n === learnNum) {
                        playSuccess();
                        say(`Correct! Number ${numberToWords(n)} matches ${numberToWords(n)} apples!`);
                        setLearnNum((prev) => (prev % 5) + 1);
                      } else {
                        playError();
                        say("Count the apples in the basket and try again!");
                      }
                    }}
                    className="w-14 h-14 rounded-2xl bg-amber-50 hover:bg-amber-100 border-2 border-amber-300 font-black text-2xl text-slate-900 cursor-pointer shadow-xs"
                  >
                    {n}
                  </button>
                ))}
              </div>
            </>
          )}
        </div>
      )}

      {/* 3. PLAYTIME (5 Unique Market Activities) */}
      {section === "playtime" && curTask && (
        <div className="bg-white rounded-3xl border-2 border-amber-200 shadow-sm p-5 flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5">
              {MARKET_PLAYTIME_TASKS.map((_, i) => (
                <span
                  key={i}
                  className={`h-2.5 rounded-full transition-all ${
                    i === taskIdx ? "w-8 bg-amber-500" : i < taskIdx ? "w-2.5 bg-emerald-500" : "w-2.5 bg-slate-200"
                  }`}
                />
              ))}
            </div>
            <span className="text-xs font-black text-slate-500">
              Activity {taskIdx + 1} of {MARKET_PLAYTIME_TASKS.length}
            </span>
          </div>

          <h3 className="text-base sm:text-xl font-black text-slate-900 text-center">
            {curTask.prompt}
          </h3>

          {curTask.kind === "pick_basket" && curTask.baskets && (
            <FruitMarket3DCanvas
              mode="baskets"
              baskets={curTask.baskets}
              highlightedId={highlightedId}
              onSelect={(id) => {
                const cnt = Number(id.replace("b-", ""));
                const isRight = cnt === curTask.target;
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
                  say(`Great match! Number ${numberToWords(curTask.target)}!`);
                  advancePlaytime(true);
                } else {
                  playError();
                  say(`That basket has ${numberToWords(cnt)}. Try finding ${numberToWords(curTask.target)}!`);
                }
              }}
            />
          )}

          {curTask.kind === "pick_number" && (
            <>
              <FruitMarket3DCanvas
                mode="single_basket"
                singleCount={curTask.target}
                highlightedId={highlightedId}
                onSelect={() => playPop()}
              />
              <div className="flex flex-wrap items-center justify-center gap-3">
                {[1, 2, 3, 4, 5].map((n) => (
                  <button
                    key={n}
                    onClick={() => {
                      const isRight = n === curTask.target;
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
                        say(`Spot on! That is ${numberToWords(curTask.target)}!`);
                        advancePlaytime(true);
                      } else {
                        playError();
                        say("Count the fruits in the basket and pick the matching number!");
                      }
                    }}
                    className="w-14 h-14 rounded-2xl bg-amber-50 hover:bg-amber-100 border-2 border-amber-300 font-black text-2xl text-slate-900 cursor-pointer shadow-xs"
                  >
                    {n}
                  </button>
                ))}
              </div>
            </>
          )}

          {curTask.kind === "fill_basket" && (
            <div className="flex flex-col gap-3">
              <FruitMarket3DCanvas
                mode="single_basket"
                singleCount={fillCount}
                highlightedId={fillCount === curTask.target ? "single" : null}
                onSelect={() => {
                  if (fillCount < 5) {
                    const next = fillCount + 1;
                    setFillCount(next);
                    playPop();
                    say(numberToWords(next));
                  }
                }}
              />
              <div className="flex flex-wrap items-center justify-between gap-2 bg-amber-50 p-3.5 rounded-2xl border border-amber-200">
                <span className="text-sm font-black text-slate-900">
                  In Basket: <strong className="text-amber-700 text-lg">{fillCount}</strong>
                </span>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => {
                      if (fillCount > 0) {
                        playClick();
                        setFillCount((c) => c - 1);
                      }
                    }}
                    className="px-3 py-2 rounded-xl bg-white border border-slate-200 font-black text-xs flex items-center gap-1 cursor-pointer"
                  >
                    <Minus className="w-3.5 h-3.5" /> Remove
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
                    className="px-4 py-2 rounded-xl bg-amber-500 text-white font-black text-xs flex items-center gap-1 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" /> Add Fruit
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
                        say(`Perfect! Exactly ${numberToWords(curTask.target)} fruits!`);
                        advancePlaytime(true);
                      } else {
                        playError();
                        say(`You have ${numberToWords(fillCount)}. Put ${numberToWords(curTask.target)} fruits in the basket!`);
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
            Fruit Market Star!
          </h3>
          <p className="text-sm font-bold text-slate-600">
            You completed all <strong>5 activities</strong> in Numbers and Quantities!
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
              <RotateCcw className="w-4 h-4" /> Replay Chapter
            </button>
            {onNextChapter && (
              <button
                onClick={() => {
                  playClick();
                  onNextChapter();
                }}
                className="px-7 py-3 rounded-2xl bg-amber-500 hover:bg-amber-600 text-white font-black text-sm flex items-center gap-2 shadow-md cursor-pointer"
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
