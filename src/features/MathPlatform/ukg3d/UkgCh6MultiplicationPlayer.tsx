/**
 * UKG Mathematics — Chapter 6: Introduction to Multiplication (Equal Groups & Repeated Addition)
 * Multiplication Garden with 4 strictly separated sections:
 *   1. Discover — Equal groups, × symbol, repeated addition, equal vs unequal (no scoring)
 *   2. Play & Learn — 5 guided equal-groups activities
 *   3. Playtime — 10 distinct games (Levels 1–4, max 20 objects) with per-game persistence
 *   4. My Stars — Performance-based 0–5 star achievement dashboard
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
  RotateCcw,
  Play,
  Plus,
} from "lucide-react";
import { playClick, playSuccess, playError, playPop } from "@/lib/sounds";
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
type DiscoverTab = "equal" | "make" | "symbol" | "repeated" | "compare";

function buildGardenObject3D(colorHex: number): THREE.Group {
  const g = new THREE.Group();
  const sphere = new THREE.Mesh(
    new THREE.SphereGeometry(0.24, 16, 16),
    new THREE.MeshStandardMaterial({ color: colorHex, roughness: 0.3 })
  );
  sphere.castShadow = true;
  g.add(sphere);
  return g;
}

/** 3D Multiplication Garden Canvas: renders N baskets/trays with exact countable objects in each */
const MultiplicationGarden3DCanvas: React.FC<{
  groupSizes: number[];
  objectColor?: number;
}> = ({ groupSizes, objectColor = 0xef4444 }) => {
  const mountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;
    const w = container.clientWidth || 640;
    const h = container.clientHeight || 255;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0xfffbeb);

    const camera = new THREE.PerspectiveCamera(42, w / h, 0.1, 100);
    camera.position.set(0, 3.8, 8.8);
    camera.lookAt(0, 0.1, 0);

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(w, h);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    container.innerHTML = "";
    container.appendChild(renderer.domElement);

    scene.add(new THREE.AmbientLight(0xffffff, 0.86));
    const dir = new THREE.DirectionalLight(0xfffbeb, 1.15);
    dir.position.set(5, 10, 6);
    dir.castShadow = true;
    scene.add(dir);

    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(26, 16),
      new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.9 })
    );
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = -1.1;
    floor.receiveShadow = true;
    scene.add(floor);

    const count = Math.max(1, groupSizes.length);
    const spacing = Math.min(2.35, 9.2 / count);
    const startX = -((count - 1) * spacing) / 2;

    groupSizes.forEach((size, idx) => {
      const gx = startX + idx * spacing;
      const basket = new THREE.Mesh(
        new THREE.BoxGeometry(1.85, 0.22, 1.9),
        new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.65 })
      );
      basket.position.set(gx, -0.98, 0);
      basket.receiveShadow = true;
      basket.castShadow = true;
      scene.add(basket);

      for (let i = 0; i < Math.min(size, 6); i++) {
        const obj = buildGardenObject3D(objectColor);
        const col = i % 3;
        const row = Math.floor(i / 3);
        obj.position.set(gx + (col - 1) * 0.52, -0.6, (row - 0.5) * 0.65);
        scene.add(obj);
      }
    });

    let animId = 0;
    const renderLoop = () => {
      animId = requestAnimationFrame(renderLoop);
      renderer.render(scene, camera);
    };
    renderLoop();

    const onResize = () => {
      if (!container) return;
      const nw = container.clientWidth || 640;
      const nh = container.clientHeight || 255;
      camera.aspect = nw / nh;
      camera.updateProjectionMatrix();
      renderer.setSize(nw, nh);
    };
    window.addEventListener("resize", onResize);
    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener("resize", onResize);
      renderer.dispose();
    };
  }, [groupSizes, objectColor]);

  return (
    <div
      ref={mountRef}
      className="w-full h-[230px] sm:h-[255px] rounded-2xl overflow-hidden border-2 border-amber-200 shadow-inner bg-amber-50"
    />
  );
};

const PLAYTIME_GAMES = [
  { id: "ukg6-g1-baskets", title: "1. Fruit Basket Groups", objective: "Put 2 apples in each of the 3 baskets (3 × 2 = 6)!", howTo: "Tap +1 Apple on each basket until all 3 baskets have 2 apples!" },
  { id: "ukg6-g2-animals", title: "2. Animal Family Parade", objective: "Count 2 equal animal families with 4 animals each!", howTo: "Count 4 + 4 and tap the total!" },
  { id: "ukg6-g3-flowers", title: "3. Flower Garden Builder", objective: "Plant 3 flowers in each of the 3 garden patches (3 × 3 = 9)!", howTo: "Add flowers until every patch has exactly 3 flowers!" },
  { id: "ukg6-g4-train", title: "4. Multiplication Train", objective: "Load 2 blocks into each of the 4 train carriages (4 × 2 = 8)!", howTo: "Fill every carriage with 2 blocks!" },
  { id: "ukg6-g5-sorting", title: "5. Equal Groups Sorting", objective: "Decide whether the 3D baskets show Equal Groups or Not Equal Groups!", howTo: "Check if every basket has the exact same number of objects!" },
  { id: "ukg6-g6-toyshop", title: "6. Toy Shop Orders", objective: "Make 3 bags with 2 toys in each bag (3 × 2 = 6)!", howTo: "Fill all 3 bags with 2 toys each!" },
  { id: "ukg6-g7-path", title: "7. Multiplication Number Path", objective: "Hop by 5s three times: 5 → 10 → 15!", howTo: "Tap Hop +5 three times to reach 3 × 5 = 15!" },
  { id: "ukg6-g8-missing", title: "8. Missing Group Challenge", objective: "4 groups of 3 make how many altogether?", howTo: "Count the 4 groups of 3 in 3D and pick the total!" },
  { id: "ukg6-g9-memory", title: "9. Multiplication Memory", objective: "Match each equal-group card with its total!", howTo: "Flip two cards to match 2×3 with 6, 3×5 with 15, and 4×2 with 8!" },
  { id: "ukg6-g10-story", title: "10. Equal Groups Adventure", objective: "Four baskets have 5 apples each. How many apples in total?", howTo: "Count 5 + 5 + 5 + 5 and pick 4 × 5!" },
] as const;

export const UkgCh6MultiplicationPlayer: React.FC<Props> = ({
  chapter,
  onBack,
  onCompleteChapter,
  onNextChapter,
}) => {
  const [section, setSection] = useState<SectionId>("discover");

  // Discover state
  const [discoverTab, setDiscoverTab] = useState<DiscoverTab>("equal");
  const [makeAlt, setMakeAlt] = useState(false);
  const [showUnequal, setShowUnequal] = useState(false);
  const [discoverExplored, setDiscoverExplored] = useState(false);

  // Play & Learn state (5 guided activities)
  const [plIdx, setPlIdx] = useState(0);
  const [plBaskets, setPlBaskets] = useState<number[]>([2, 0, 0]);
  const [plEqBuilt, setPlEqBuilt] = useState<string[]>([]);
  const [plSkipCount, setPlSkipCount] = useState(5);
  const [plCompleted, setPlCompleted] = useState<Set<number>>(() => new Set());
  const [plFeedback, setPlFeedback] = useState("");

  // Playtime state (10 games, hydrated from persisted progress)
  const [activeGameIdx, setActiveGameIdx] = useState(0);
  const [gameStarted, setGameStarted] = useState(false);
  const [completedGames, setCompletedGames] = useState<Set<string>>(
    () => new Set(getCompletedGameIdsForChapter(chapter.id))
  );
  const [gameFeedback, setGameFeedback] = useState("");
  const [gBaskets, setGBaskets] = useState<number[]>([0, 0, 0]);
  const [pathVal, setPathVal] = useState(0);
  const [memFlipped, setMemFlipped] = useState<number[]>([]);
  const [memSolved, setMemSolved] = useState<number[]>([]);

  // Metrics
  const [correctCount, setCorrectCount] = useState(0);
  const [incorrectCount, setIncorrectCount] = useState(0);
  const savedChapterRef = useRef(false);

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

  useEffect(() => {
    if (section === "playtime") {
      setGameStarted(false);
      setGameFeedback("");
      setGBaskets(activeGameIdx === 3 ? [0, 0, 0, 0] : [0, 0, 0]);
      setPathVal(0);
      setMemFlipped([]);
      setMemSolved([]);
      speakNursery(`${activeGame.title.replace(/^\d+\.\s*/, "")}. ${activeGame.objective}`);
    }
  }, [section, activeGameIdx]);

  useEffect(() => {
    if (section === "my_stars" && !savedChapterRef.current && (completedGames.size > 0 || plCompleted.size > 0)) {
      savedChapterRef.current = true;
      const total = Math.max(1, correctCount + incorrectCount);
      onCompleteChapter(Math.round((correctCount / total) * 100));
    }
  }, [section, completedGames.size, plCompleted.size, correctCount, incorrectCount, onCompleteChapter]);

  const MEMORY_CARDS = useMemo(
    () => [
      { id: 0, pair: 6, label: "2 × 3" },
      { id: 1, pair: 15, label: "15" },
      { id: 2, pair: 8, label: "4 × 2" },
      { id: 3, pair: 6, label: "6" },
      { id: 4, pair: 8, label: "8" },
      { id: 5, pair: 15, label: "3 × 5" },
    ],
    []
  );

  const handleMemoryTap = (idx: number) => {
    const card = MEMORY_CARDS[idx];
    if (memSolved.includes(card.pair) || memFlipped.includes(idx) || memFlipped.length === 2) return;
    playClick();
    const next = [...memFlipped, idx];
    setMemFlipped(next);
    if (next.length === 2) {
      const a = MEMORY_CARDS[next[0]];
      const b = MEMORY_CARDS[next[1]];
      if (a.pair === b.pair) {
        playSuccess();
        setCorrectCount((c) => c + 1);
        const solvedNext = [...memSolved, a.pair];
        setMemSolved(solvedNext);
        setMemFlipped([]);
        if (solvedNext.length === 3) {
          setGameFeedback("All 3 multiplication pairs matched!");
          markGameComplete(activeGame.id);
        }
      } else {
        playError();
        setIncorrectCount((c) => c + 1);
        setTimeout(() => setMemFlipped([]), 800);
      }
    }
  };

  const discGroups =
    discoverTab === "make" ? (makeAlt ? [2, 2, 2] : [3, 3]) :
    discoverTab === "repeated" ? [2, 2, 2] :
    discoverTab === "compare" ? (showUnequal ? [3, 2] : [3, 3]) :
    [3, 3];

  return (
    <div className="max-w-5xl mx-auto px-3 sm:px-6 py-4 pb-16">
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <button
          onClick={() => {
            playClick();
            onBack();
          }}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white border border-amber-200 text-amber-900 font-semibold shadow-sm hover:bg-amber-50"
        >
          <ArrowLeft className="w-4 h-4" /> Back to UKG
        </button>

        <div className="text-center">
          <p className="text-xs font-bold uppercase tracking-wider text-amber-600">
            UKG Mathematics • Chapter 6
          </p>
          <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900">
            Introduction to Multiplication
          </h1>
        </div>

        <span className="px-3 py-1 rounded-full bg-amber-100 text-amber-900 text-xs font-bold">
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
                ? "bg-amber-500 text-white border-amber-500 shadow-md"
                : "bg-white text-slate-700 border-slate-200 hover:border-amber-300"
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
          className="bg-white rounded-3xl border border-amber-100 shadow-sm p-4 sm:p-6 space-y-4"
        >
          <div className="flex flex-wrap gap-2">
            {(
              [
                { id: "equal", label: "1. Equal Groups" },
                { id: "make", label: "2. Make Equal Groups" },
                { id: "symbol", label: "3. Meet × Symbol" },
                { id: "repeated", label: "4. Repeated Addition" },
                { id: "compare", label: "5. Equal vs Unequal" },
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
                    ? "bg-amber-500 text-white shadow"
                    : "bg-amber-50 text-amber-900 hover:bg-amber-100"
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          <MultiplicationGarden3DCanvas groupSizes={discGroups} />

          <div className="bg-amber-50 rounded-2xl p-4 border border-amber-200 text-center space-y-2">
            <p className="text-xl sm:text-2xl font-black text-amber-950">
              {discGroups.join(" + ")} = {discGroups.reduce((a, b) => a + b, 0)}
              {discGroups.every((g) => g === discGroups[0]) && (
                <>  •  {discGroups.length} × {discGroups[0]} = {discGroups.length * discGroups[0]}</>
              )}
            </p>
            <p className="text-sm font-bold text-slate-700">
              {discoverTab === "compare" && showUnequal
                ? "3 and 2 are NOT equal — the baskets have different amounts!"
                : `${discGroups.length} equal groups of ${discGroups[0]} make ${discGroups.reduce((a, b) => a + b, 0)}!`}
            </p>
            <div className="flex flex-wrap justify-center gap-2 pt-1">
              {discoverTab === "make" && (
                <button
                  onClick={() => {
                    playClick();
                    setMakeAlt((a) => !a);
                  }}
                  className="px-4 py-2 rounded-xl bg-amber-500 text-white font-bold text-sm"
                >
                  Switch: {makeAlt ? "Show 2 Groups of 3" : "Show 3 Groups of 2"}
                </button>
              )}
              {discoverTab === "compare" && (
                <button
                  onClick={() => {
                    playClick();
                    setShowUnequal((u) => !u);
                  }}
                  className="px-4 py-2 rounded-xl bg-amber-500 text-white font-bold text-sm"
                >
                  {showUnequal ? "Show Equal Groups (3 & 3)" : "Show Unequal Groups (3 & 2)"}
                </button>
              )}
              <button
                onClick={() =>
                  speakNursery(
                    discoverTab === "compare" && showUnequal
                      ? "One basket has three apples and the other has two. They are not equal."
                      : `${discGroups.length} groups of ${discGroups[0]} make ${discGroups.reduce((a, b) => a + b, 0)}.`
                  )
                }
                className="px-4 py-2 rounded-xl bg-white border border-amber-300 text-amber-900 font-bold text-sm inline-flex items-center gap-1.5"
              >
                <Volume2 className="w-4 h-4" /> Hear Explanation
              </button>
            </div>
          </div>
        </motion.div>
      )}

      {/* ─── SECTION B: PLAY & LEARN ─────────────────────────────────────── */}
      {section === "play_learn" && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-3xl border border-amber-100 shadow-sm p-4 sm:p-6 space-y-4"
        >
          <div className="flex flex-wrap gap-2">
            {[
              "1. Fill Baskets (3×2)",
              "2. Animal Groups",
              "3. Equal Flowers (8)",
              "4. Build Sentence (3×4)",
              "5. Count by 5s",
            ].map((label, i) => (
              <button
                key={label}
                onClick={() => {
                  playClick();
                  setPlIdx(i);
                  setPlBaskets([2, 0, 0]);
                  setPlEqBuilt([]);
                  setPlSkipCount(5);
                  setPlFeedback("");
                }}
                className={`px-3 py-1.5 rounded-full text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 ${
                  plIdx === i ? "bg-amber-500 text-white shadow" : "bg-slate-100 text-slate-700 hover:bg-amber-50"
                }`}
              >
                {plCompleted.has(i) && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-300" />}
                {label}
              </button>
            ))}
          </div>

          <MultiplicationGarden3DCanvas
            groupSizes={
              plIdx === 0 ? plBaskets :
              plIdx === 1 ? [2, 2, 2] :
              plIdx === 2 ? [4, 4] :
              plIdx === 3 ? [4, 4, 4] :
              [5, 5, 5, 5]
            }
          />

          {plFeedback && (
            <div className="text-center font-bold text-sm sm:text-base text-amber-900 bg-amber-50 py-2 px-4 rounded-xl">
              {plFeedback}
            </div>
          )}

          {plIdx === 0 && (
            <div className="space-y-3 text-center">
              <p className="font-extrabold text-sm">Put 2 apples in each of the 3 baskets! ({plBaskets.join(" + ")} = {plBaskets.reduce((a, b) => a + b, 0)})</p>
              <div className="flex justify-center gap-3">
                {plBaskets.map((cnt, idx) => (
                  <button
                    key={idx}
                    onClick={() => {
                      playClick();
                      const next = [...plBaskets];
                      next[idx] = Math.min(2, next[idx] + 1);
                      setPlBaskets(next);
                      if (next.every((v) => v === 2)) {
                        playSuccess();
                        setCorrectCount((c) => c + 1);
                        setPlCompleted((p) => new Set(p).add(0));
                        setPlFeedback("All 3 baskets have 2 apples! 2 + 2 + 2 = 6!");
                      }
                    }}
                    className="px-4 py-2.5 rounded-2xl bg-amber-500 text-white font-extrabold text-sm"
                  >
                    Basket {idx + 1} ({cnt}/2) +1
                  </button>
                ))}
              </div>
            </div>
          )}

          {(plIdx === 1 || plIdx === 2) && (() => {
            const ans = plIdx === 1 ? 6 : 4;
            const prompt = plIdx === 1 ? "3 animal families with 2 animals each = ?" : "8 flowers split into 2 equal groups = how many in each group?";
            return (
              <div className="space-y-3 text-center">
                <p className="font-extrabold text-base">{prompt}</p>
                <div className="grid grid-cols-3 gap-3 max-w-md mx-auto">
                  {[ans - 1, ans, ans + 1].map((n) => (
                    <button
                      key={n}
                      onClick={() => {
                        if (n === ans) {
                          playSuccess();
                          setCorrectCount((c) => c + 1);
                          setPlCompleted((p) => new Set(p).add(plIdx));
                          setPlFeedback(`Correct! The answer is ${ans}!`);
                        } else {
                          playError();
                          setIncorrectCount((c) => c + 1);
                          setPlFeedback("Count each equal group carefully!");
                        }
                      }}
                      className="py-3.5 rounded-2xl bg-slate-100 hover:bg-amber-100 font-black text-2xl"
                    >
                      {n}
                    </button>
                  ))}
                </div>
              </div>
            );
          })()}

          {plIdx === 3 && (
            <div className="space-y-3 text-center">
              <p className="font-extrabold text-base">Build 3 × 4 = 12: {plEqBuilt.join(" ") || "..."}</p>
              <div className="flex justify-center gap-2 flex-wrap">
                {["3", "×", "4", "=", "12"].map((tok) => (
                  <button
                    key={tok}
                    disabled={plEqBuilt.includes(tok)}
                    onClick={() => {
                      const expected = ["3", "×", "4", "=", "12"][plEqBuilt.length];
                      if (tok === expected) {
                        playSuccess();
                        setCorrectCount((c) => c + 1);
                        const next = [...plEqBuilt, tok];
                        setPlEqBuilt(next);
                        if (next.length === 5) {
                          setPlCompleted((p) => new Set(p).add(3));
                          setPlFeedback("Awesome! 3 × 4 = 12!");
                        }
                      } else {
                        playError();
                        setIncorrectCount((c) => c + 1);
                        setPlFeedback(`Next piece is "${expected}"!`);
                      }
                    }}
                    className="w-14 h-14 rounded-2xl bg-amber-100 hover:bg-amber-200 font-black text-2xl disabled:opacity-40"
                  >
                    {tok}
                  </button>
                ))}
              </div>
            </div>
          )}

          {plIdx === 4 && (
            <div className="text-center space-y-3">
              <p className="font-extrabold text-base">Count by 5s up to 20: Current = {plSkipCount}</p>
              <button
                onClick={() => {
                  playClick();
                  const next = Math.min(20, plSkipCount + 5);
                  setPlSkipCount(next);
                  speakNursery(String(next));
                  if (next === 20) {
                    playSuccess();
                    setCorrectCount((c) => c + 1);
                    setPlCompleted((p) => new Set(p).add(4));
                    setPlFeedback("5, 10, 15, 20! Four groups of 5 make 20!");
                  }
                }}
                className="px-6 py-3 rounded-2xl bg-amber-500 text-white font-extrabold shadow"
              >
                +5 Next Group ({plSkipCount}/20)
              </button>
            </div>
          )}
        </motion.div>
      )}

      {/* ─── SECTION C: PLAYTIME (10 DISTINCT GAMES) ─────────────────────── */}
      {section === "playtime" && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-3xl border border-amber-100 shadow-sm p-4 sm:p-6 space-y-4"
        >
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
                    ? "bg-amber-500 text-white border-amber-500 shadow"
                    : completedGames.has(g.id)
                    ? "bg-emerald-50 text-emerald-800 border-emerald-300"
                    : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-amber-50"
                }`}
              >
                {completedGames.has(g.id) && <CheckCircle2 className="w-3.5 h-3.5 shrink-0 text-emerald-500" />}
                <span className="truncate">{g.title}</span>
              </button>
            ))}
          </div>

          {!gameStarted ? (
            <div className="bg-amber-50 border-2 border-amber-200 rounded-3xl p-6 text-center space-y-4">
              <p className="text-xs font-black uppercase tracking-wider text-amber-700">How to Play</p>
              <h2 className="text-2xl font-black text-slate-900">{activeGame.title}</h2>
              <p className="text-base font-bold text-slate-800 max-w-xl mx-auto">{activeGame.objective}</p>
              <p className="text-sm font-medium text-slate-600 max-w-xl mx-auto">{activeGame.howTo}</p>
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
                  className="px-7 py-3 rounded-2xl bg-amber-500 hover:bg-amber-600 text-white font-black text-base inline-flex items-center gap-2 shadow-md"
                >
                  <Play className="w-4 h-4 fill-white" /> Start Game
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-2 bg-amber-50 rounded-2xl p-3 border border-amber-200">
                <div>
                  <h2 className="font-extrabold text-slate-900 text-sm sm:text-base">{activeGame.title}</h2>
                  <p className="text-xs sm:text-sm font-semibold text-slate-700">{activeGame.objective}</p>
                </div>
                <button
                  onClick={() => {
                    playClick();
                    setGameFeedback("");
                    setGBaskets(activeGameIdx === 3 ? [0, 0, 0, 0] : [0, 0, 0]);
                    setPathVal(0);
                    setMemFlipped([]);
                    setMemSolved([]);
                  }}
                  className="px-3 py-1.5 rounded-xl bg-white border border-amber-300 text-amber-900 text-xs font-bold inline-flex items-center gap-1"
                >
                  <RotateCcw className="w-3.5 h-3.5" /> Replay
                </button>
              </div>

              {activeGameIdx !== 8 && (
                <MultiplicationGarden3DCanvas
                  groupSizes={
                    activeGameIdx === 0 || activeGameIdx === 2 || activeGameIdx === 3 || activeGameIdx === 5 ? gBaskets :
                    activeGameIdx === 1 ? [4, 4] :
                    activeGameIdx === 4 ? [3, 2] :
                    activeGameIdx === 6 ? [5, 5, 5] :
                    activeGameIdx === 7 ? [3, 3, 3, 3] :
                    [5, 5, 5, 5]
                  }
                />
              )}

              {gameFeedback && (
                <div className="text-center font-bold text-sm text-amber-900 bg-amber-50 py-2 px-4 rounded-xl">
                  {gameFeedback}
                </div>
              )}

              {/* Filling games: G1 (3×2), G3 (3×3), G4 (4×2), G6 (3×2) */}
              {(activeGameIdx === 0 || activeGameIdx === 2 || activeGameIdx === 3 || activeGameIdx === 5) && (() => {
                const targetPer = activeGameIdx === 2 ? 3 : 2;
                return (
                  <div className="flex flex-wrap justify-center gap-2.5">
                    {gBaskets.map((cnt, idx) => (
                      <button
                        key={idx}
                        onClick={() => {
                          playClick();
                          const next = [...gBaskets];
                          next[idx] = Math.min(targetPer, next[idx] + 1);
                          setGBaskets(next);
                          if (next.every((v) => v === targetPer)) {
                            playSuccess();
                            setCorrectCount((c) => c + 1);
                            const total = next.length * targetPer;
                            setGameFeedback(`Equal groups complete! ${next.length} × ${targetPer} = ${total}!`);
                            markGameComplete(activeGame.id);
                          }
                        }}
                        className="px-4 py-2.5 rounded-2xl bg-amber-500 hover:bg-amber-600 text-white font-extrabold text-sm inline-flex items-center gap-1 shadow"
                      >
                        <Plus className="w-4 h-4" /> Group {idx + 1} ({cnt}/{targetPer})
                      </button>
                    ))}
                  </div>
                );
              })()}

              {/* G5: Equal vs Not Equal Sorting ([3, 2] -> Not Equal) */}
              {activeGameIdx === 4 && (
                <div className="grid grid-cols-2 gap-3 max-w-md mx-auto">
                  {["Equal Groups", "Not Equal Groups"].map((opt) => (
                    <button
                      key={opt}
                      onClick={() => {
                        if (opt === "Not Equal Groups") {
                          playSuccess();
                          setCorrectCount((c) => c + 1);
                          setGameFeedback("Correct! 3 and 2 are NOT equal!");
                          markGameComplete(activeGame.id);
                        } else {
                          playError();
                          setIncorrectCount((c) => c + 1);
                          setGameFeedback("Look closely: one basket has 3, the other has 2!");
                        }
                      }}
                      className="py-4 rounded-2xl bg-slate-100 hover:bg-amber-100 font-black text-base"
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              )}

              {/* G7: Number Path (Hop +5 three times -> 15) */}
              {activeGameIdx === 6 && (
                <div className="text-center space-y-2">
                  <p className="font-black text-xl text-amber-900">Position: {pathVal} / 15</p>
                  <button
                    onClick={() => {
                      playClick();
                      const next = Math.min(15, pathVal + 5);
                      setPathVal(next);
                      if (next === 15) {
                        playSuccess();
                        setCorrectCount((c) => c + 1);
                        setGameFeedback("3 hops of 5 = 15!");
                        markGameComplete(activeGame.id);
                      }
                    }}
                    className="px-6 py-3 rounded-2xl bg-amber-500 text-white font-extrabold shadow"
                  >
                    Hop +5
                  </button>
                </div>
              )}

              {/* G9: Memory Match */}
              {activeGameIdx === 8 && (
                <div className="grid grid-cols-3 gap-3 max-w-md mx-auto">
                  {MEMORY_CARDS.map((card, idx) => {
                    const shown = memFlipped.includes(idx) || memSolved.includes(card.pair);
                    return (
                      <button
                        key={card.id}
                        onClick={() => handleMemoryTap(idx)}
                        className={`h-20 rounded-2xl font-black text-lg border-2 ${
                          memSolved.includes(card.pair)
                            ? "bg-emerald-100 text-emerald-900 border-emerald-400"
                            : shown
                            ? "bg-white text-amber-900 border-amber-400"
                            : "bg-amber-500 text-white border-amber-600"
                        }`}
                      >
                        {shown ? card.label : "?"}
                      </button>
                    );
                  })}
                </div>
              )}

              {/* G2 (2×4=8), G8 (4×3=12), G10 (4×5=20) */}
              {(activeGameIdx === 1 || activeGameIdx === 7 || activeGameIdx === 9) && (() => {
                const ans = activeGameIdx === 1 ? 8 : activeGameIdx === 7 ? 12 : 20;
                return (
                  <div className="grid grid-cols-3 gap-3 max-w-md mx-auto">
                    {[ans - 2, ans, ans + 2].map((opt) => (
                      <button
                        key={opt}
                        onClick={() => {
                          if (opt === ans) {
                            playSuccess();
                            setCorrectCount((c) => c + 1);
                            setGameFeedback(`Correct! The total is ${ans}!`);
                            markGameComplete(activeGame.id);
                          } else {
                            playError();
                            setIncorrectCount((c) => c + 1);
                            setGameFeedback("Count all the equal groups together!");
                          }
                        }}
                        className="py-4 rounded-2xl bg-slate-100 hover:bg-amber-100 font-black text-2xl"
                      >
                        {opt}
                      </button>
                    ))}
                  </div>
                );
              })()}
            </div>
          )}
        </motion.div>
      )}

      {/* ─── SECTION D: MY STARS ─────────────────────────────────────────── */}
      {section === "my_stars" && (() => {
        const totalAtt = Math.max(1, correctCount + incorrectCount);
        const sessionAccuracy = correctCount > 0 ? Math.round((correctCount / totalAtt) * 100) : 0;
        const sessionStars = calculateChapterStars(sessionAccuracy, completedGames.size > 0, 0);
        return (
          <LkgMyStarsPanel
            chapterId={chapter.id}
            chapterTitle="Introduction to Multiplication"
            badgeTitle="Equal Groups Star!"
            discoverExplored={discoverExplored}
            playLearnCompleted={plCompleted.size >= 3}
            gamesCompleted={completedGames.size}
            totalGames={PLAYTIME_GAMES.length}
            sessionAccuracy={sessionAccuracy}
            sessionStars={sessionStars}
            accentBgClass="bg-amber-500 hover:bg-amber-600"
            onReplay={() => {
              setSection("discover");
              setDiscoverTab("equal");
            }}
            onGoToPlaytime={() => setSection("playtime")}
            onNextChapter={onNextChapter}
          />
        );
      })()}
    </div>
  );
};
