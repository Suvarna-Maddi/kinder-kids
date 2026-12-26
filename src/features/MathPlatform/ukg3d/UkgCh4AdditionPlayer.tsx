/**
 * UKG Mathematics — Chapter 4: Addition (Up to 20)
 * Addition Adventure World with 4 strictly separated sections:
 *   1. Discover — Join groups, +, =, 0–20 Number Line, Same Total (no scoring)
 *   2. Play & Learn — 5 guided addition activities with hints & explanations
 *   3. Playtime — 10 distinct addition games (Levels 1–4 within 20) with per-game persistence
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
  Lightbulb,
  RotateCcw,
  Play,
  Rocket,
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
type DiscoverTab = "what_is" | "plus" | "equals" | "numberline" | "same_total";

function makeHDNumberTile(text: string, active = false): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext("2d")!;
  ctx.fillStyle = active ? "#fef08a" : "#ffffff";
  ctx.fillRect(0, 0, 512, 512);
  ctx.strokeStyle = active ? "#eab308" : "#16a34a";
  ctx.lineWidth = 26;
  ctx.strokeRect(18, 18, 476, 476);
  ctx.fillStyle = "#0f172a";
  ctx.font = "900 220px system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(text, 256, 268);
  const tex = new THREE.CanvasTexture(c);
  tex.anisotropy = 8;
  return tex;
}

function buildFruit3D(colorHex: number): THREE.Group {
  const g = new THREE.Group();
  const body = new THREE.Mesh(
    new THREE.SphereGeometry(0.28, 18, 18),
    new THREE.MeshStandardMaterial({ color: colorHex, roughness: 0.28 })
  );
  body.scale.set(1.05, 0.92, 1.05);
  body.castShadow = true;
  g.add(body);
  const stem = new THREE.Mesh(
    new THREE.CylinderGeometry(0.025, 0.035, 0.14, 8),
    new THREE.MeshStandardMaterial({ color: 0x713f12, roughness: 0.8 })
  );
  stem.position.y = 0.28;
  g.add(stem);
  return g;
}

const AdditionWorld3DCanvas: React.FC<{
  mode: "groups" | "numberline";
  countA?: number;
  countB?: number;
  joined?: boolean;
  nlPosition?: number;
  nlStart?: number;
}> = ({ mode, countA = 2, countB = 3, joined = false, nlPosition = 3, nlStart = 3 }) => {
  const mountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;
    const w = container.clientWidth || 640;
    const h = container.clientHeight || 265;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0xf0fdf4);

    const camera = new THREE.PerspectiveCamera(42, w / h, 0.1, 100);
    camera.position.set(0, 3.6, 8.8);
    camera.lookAt(0, 0.3, 0);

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
      new THREE.MeshStandardMaterial({ color: 0xdcfce7, roughness: 0.9 })
    );
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = -1.1;
    floor.receiveShadow = true;
    scene.add(floor);

    if (mode === "groups") {
      const total = Math.min(20, countA + countB);
      if (joined) {
        // Single combined tray in the center
        const tray = new THREE.Mesh(
          new THREE.BoxGeometry(7.2, 0.2, 2.6),
          new THREE.MeshStandardMaterial({ color: 0x86efac, roughness: 0.6 })
        );
        tray.position.set(0, -1.0, 0);
        tray.receiveShadow = true;
        scene.add(tray);

        for (let i = 0; i < total; i++) {
          const obj = buildFruit3D(i < countA ? 0xef4444 : 0x22c55e);
          const cols = Math.min(10, Math.max(5, Math.ceil(total / 2)));
          const col = i % cols;
          const row = Math.floor(i / cols);
          const x = -((cols - 1) * 0.68) / 2 + col * 0.68;
          const z = (row - 0.5) * 0.85;
          obj.position.set(x, -0.55, z);
          scene.add(obj);
        }
      } else {
        // Two separate trays (Left = A, Right = B)
        const leftTray = new THREE.Mesh(
          new THREE.BoxGeometry(3.4, 0.2, 2.4),
          new THREE.MeshStandardMaterial({ color: 0xfecaca, roughness: 0.6 })
        );
        leftTray.position.set(-2.35, -1.0, 0);
        scene.add(leftTray);

        const rightTray = new THREE.Mesh(
          new THREE.BoxGeometry(3.4, 0.2, 2.4),
          new THREE.MeshStandardMaterial({ color: 0xbbf7d0, roughness: 0.6 })
        );
        rightTray.position.set(2.35, -1.0, 0);
        scene.add(rightTray);

        for (let i = 0; i < Math.min(countA, 12); i++) {
          const obj = buildFruit3D(0xef4444);
          const col = i % 4;
          const row = Math.floor(i / 4);
          obj.position.set(-3.4 + col * 0.68, -0.55, -0.65 + row * 0.68);
          scene.add(obj);
        }
        for (let i = 0; i < Math.min(countB, 12); i++) {
          const obj = buildFruit3D(0x22c55e);
          const col = i % 4;
          const row = Math.floor(i / 4);
          obj.position.set(1.3 + col * 0.68, -0.55, -0.65 + row * 0.68);
          scene.add(obj);
        }
      }
    } else {
      // 3D Number Line window (shows 9 numbers centered around nlStart..nlPosition)
      const windowStart = Math.max(0, Math.min(12, nlStart - 1));
      const count = 9;
      for (let i = 0; i < count; i++) {
        const val = windowStart + i;
        const x = -4.0 + i * 1.0;
        const tile = new THREE.Mesh(
          new THREE.BoxGeometry(0.86, 0.24, 0.86),
          new THREE.MeshStandardMaterial({ map: makeHDNumberTile(String(val), val === nlPosition) })
        );
        tile.position.set(x, -0.85, 0);
        tile.castShadow = true;
        scene.add(tile);

        if (val === nlPosition) {
          // 3D Rocket Marker standing on current number
          const rocket = new THREE.Mesh(
            new THREE.ConeGeometry(0.28, 0.95, 16),
            new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.3 })
          );
          rocket.position.set(x, 0.05, 0);
          rocket.castShadow = true;
          scene.add(rocket);
        }
      }
    }

    let animId = 0;
    const renderLoop = () => {
      animId = requestAnimationFrame(renderLoop);
      renderer.render(scene, camera);
    };
    renderLoop();

    const onResize = () => {
      if (!container) return;
      const nw = container.clientWidth || 640;
      const nh = container.clientHeight || 265;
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
  }, [mode, countA, countB, joined, nlPosition, nlStart]);

  return (
    <div
      ref={mountRef}
      className="w-full h-[240px] sm:h-[265px] rounded-2xl overflow-hidden border-2 border-green-200 shadow-inner bg-green-50"
    />
  );
};

const PLAYTIME_GAMES = [
  { id: "ukg4-g1-fruit", title: "1. Fruit Basket Mixer", objective: "Combine 3 red apples and 2 green apples, then pick the total!", howTo: "Tap Combine Baskets first, count all the apples, then tap the total!" },
  { id: "ukg4-g2-animal", title: "2. Animal Family Reunion", objective: "Bring 4 animals and 3 animals together to find the total!", howTo: "Tap Bring Together, then tap how many animals are in the playground!" },
  { id: "ukg4-g3-train", title: "3. Addition Train", objective: "Join carriage 5 and carriage 4 to find the total!", howTo: "Tap Join Carriages, then choose 5 + 4!" },
  { id: "ukg4-g4-rocket", title: "4. Rocket Jump Addition", objective: "Start at 5 and jump forward 3 times on the number line!", howTo: "Tap Jump +1 three times to land on 5 + 3 = 8!" },
  { id: "ukg4-g5-toyshop", title: "5. Toy Shop Checkout", objective: "Put 7 toys and 4 toys in your basket and find the total!", howTo: "Combine both toy groups and select 7 + 4!" },
  { id: "ukg4-g6-bridge", title: "6. Addition Bridge Builder", objective: "Solve 8 + 5 to choose the right number of bridge pieces!", howTo: "Combine 8 and 5, then tap the total to build the bridge!" },
  { id: "ukg4-g7-balloon", title: "7. Balloon Addition", objective: "Combine 9 balloons and 3 balloons to find the total!", howTo: "Tap Combine Balloons, then pick 9 + 3!" },
  { id: "ukg4-g8-machine", title: "8. Magic Addition Machine", objective: "Put 10 and 5 into the Magic Machine to see the total!", howTo: "Press Run Magic Machine, then pick 10 + 5!" },
  { id: "ukg4-g9-puzzle", title: "9. Addition Puzzle", objective: "Build the equation 6 + 3 = 9 in the right order!", howTo: "Tap the pieces in order: 6, +, 3, =, 9!" },
  { id: "ukg4-g10-treasure", title: "10. Treasure Chest Addition", objective: "Open both chests (11 and 7) and find the total treasure!", howTo: "Combine both chests and tap 11 + 7 to unlock the reward!" },
] as const;

export const UkgCh4AdditionPlayer: React.FC<Props> = ({
  chapter,
  onBack,
  onCompleteChapter,
  onNextChapter,
}) => {
  const [section, setSection] = useState<SectionId>("discover");

  // Discover state
  const [discoverTab, setDiscoverTab] = useState<DiscoverTab>("what_is");
  const [discJoined, setDiscJoined] = useState(false);
  const [discNlPos, setDiscNlPos] = useState(3);
  const [sameTotalIdx, setSameTotalIdx] = useState(0);
  const [discoverExplored, setDiscoverExplored] = useState(false);

  // Play & Learn state (5 guided activities)
  const [plIdx, setPlIdx] = useState(0);
  const [plJoined, setPlJoined] = useState(false);
  const [plNlPos, setPlNlPos] = useState(6);
  const [plEqBuilt, setPlEqBuilt] = useState<string[]>([]);
  const [plCompleted, setPlCompleted] = useState<Set<number>>(() => new Set());
  const [plFeedback, setPlFeedback] = useState("");
  const [plShowHint, setPlShowHint] = useState(false);

  // Playtime state (10 games, hydrated from persisted progress)
  const [activeGameIdx, setActiveGameIdx] = useState(0);
  const [gameStarted, setGameStarted] = useState(false);
  const [completedGames, setCompletedGames] = useState<Set<string>>(
    () => new Set(getCompletedGameIdsForChapter(chapter.id))
  );
  const [gameFeedback, setGameFeedback] = useState("");
  const [gameJoined, setGameJoined] = useState(false);
  const [rocketPos, setRocketPos] = useState(5);
  const [puzzleBuilt, setPuzzleBuilt] = useState<string[]>([]);

  // Metrics
  const [correctCount, setCorrectCount] = useState(0);
  const [incorrectCount, setIncorrectCount] = useState(0);
  const [hintsUsed, setHintsUsed] = useState(0);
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
      setGameJoined(false);
      setRocketPos(5);
      setPuzzleBuilt([]);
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

  const SAME_TOTAL_PAIRS = [
    { a: 2, b: 3 },
    { a: 3, b: 2 },
    { a: 1, b: 4 },
  ];

  const GAME_PROBLEMS: Record<number, { a: number; b: number; options: number[] }> = {
    0: { a: 3, b: 2, options: [4, 5, 6] },
    1: { a: 4, b: 3, options: [6, 7, 8] },
    2: { a: 5, b: 4, options: [8, 9, 10] },
    4: { a: 7, b: 4, options: [10, 11, 12] },
    5: { a: 8, b: 5, options: [12, 13, 14] },
    6: { a: 9, b: 3, options: [11, 12, 13] },
    7: { a: 10, b: 5, options: [14, 15, 16] },
    9: { a: 11, b: 7, options: [17, 18, 19] },
  };

  return (
    <div className="max-w-5xl mx-auto px-3 sm:px-6 py-4 pb-16">
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <button
          onClick={() => {
            playClick();
            onBack();
          }}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white border border-green-200 text-green-800 font-semibold shadow-sm hover:bg-green-50"
        >
          <ArrowLeft className="w-4 h-4" /> Back to UKG
        </button>

        <div className="text-center">
          <p className="text-xs font-bold uppercase tracking-wider text-green-600">
            UKG Mathematics • Chapter 4
          </p>
          <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900">
            Addition (Up to 20)
          </h1>
        </div>

        <span className="px-3 py-1 rounded-full bg-green-100 text-green-800 text-xs font-bold">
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
                ? "bg-green-600 text-white border-green-600 shadow-md"
                : "bg-white text-slate-700 border-slate-200 hover:border-green-300"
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
          className="bg-white rounded-3xl border border-green-100 shadow-sm p-4 sm:p-6 space-y-4"
        >
          <div className="flex flex-wrap gap-2">
            {(
              [
                { id: "what_is", label: "1. What Is Addition?" },
                { id: "plus", label: "2. Plus (+) Symbol" },
                { id: "equals", label: "3. Equals (=) Symbol" },
                { id: "numberline", label: "4. Number Line (0–20)" },
                { id: "same_total", label: "5. Same Total" },
              ] as const
            ).map((t) => (
              <button
                key={t.id}
                onClick={() => {
                  playClick();
                  setDiscoverTab(t.id);
                  setDiscJoined(false);
                  setDiscNlPos(3);
                  setDiscoverExplored(true);
                }}
                className={`px-3 py-1.5 rounded-full text-xs sm:text-sm font-bold transition ${
                  discoverTab === t.id
                    ? "bg-green-600 text-white shadow"
                    : "bg-green-50 text-green-800 hover:bg-green-100"
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          <AdditionWorld3DCanvas
            mode={discoverTab === "numberline" ? "numberline" : "groups"}
            countA={discoverTab === "same_total" ? SAME_TOTAL_PAIRS[sameTotalIdx].a : discoverTab === "plus" ? 4 : discoverTab === "equals" ? 3 : 2}
            countB={discoverTab === "same_total" ? SAME_TOTAL_PAIRS[sameTotalIdx].b : discoverTab === "plus" ? 2 : discoverTab === "equals" ? 2 : 3}
            joined={discJoined}
            nlPosition={discNlPos}
            nlStart={3}
          />

          {discoverTab === "numberline" ? (
            <div className="text-center space-y-3">
              <p className="text-lg font-black text-green-900">
                Start at 3 • Current position: {discNlPos} (3 + {discNlPos - 3} = {discNlPos})
              </p>
              <div className="flex justify-center gap-3">
                <button
                  onClick={() => {
                    playClick();
                    const next = Math.min(20, discNlPos + 1);
                    setDiscNlPos(next);
                    speakNursery(`Jump forward to ${next}!`);
                  }}
                  className="px-6 py-2.5 rounded-2xl bg-green-600 text-white font-extrabold inline-flex items-center gap-2 shadow"
                >
                  <Rocket className="w-4 h-4" /> Jump Forward +1
                </button>
                <button onClick={() => setDiscNlPos(3)} className="px-4 py-2.5 rounded-2xl bg-slate-100 font-bold">
                  Reset to 3
                </button>
              </div>
            </div>
          ) : (
            <div className="text-center space-y-3">
              <p className="text-2xl font-black text-green-950">
                {discoverTab === "same_total"
                  ? `${SAME_TOTAL_PAIRS[sameTotalIdx].a} + ${SAME_TOTAL_PAIRS[sameTotalIdx].b} = 5`
                  : discoverTab === "plus"
                  ? "4 + 2 = 6"
                  : discoverTab === "equals"
                  ? "3 + 2 = 5"
                  : "2 + 3 = 5"}
              </p>
              <div className="flex flex-wrap justify-center gap-3">
                <button
                  onClick={() => {
                    playClick();
                    setDiscJoined((j) => !j);
                    if (!discJoined) {
                      playSuccess();
                      speakNursery("We put both groups together to find the total!");
                    }
                  }}
                  className="px-6 py-2.5 rounded-2xl bg-green-600 hover:bg-green-700 text-white font-extrabold shadow"
                >
                  {discJoined ? "Separate Groups" : "Bring Groups Together!"}
                </button>
                {discoverTab === "same_total" && (
                  <button
                    onClick={() => {
                      playClick();
                      setSameTotalIdx((i) => (i + 1) % SAME_TOTAL_PAIRS.length);
                      setDiscJoined(false);
                    }}
                    className="px-5 py-2.5 rounded-2xl bg-amber-100 text-amber-900 font-extrabold"
                  >
                    Try Another Pair for 5
                  </button>
                )}
              </div>
            </div>
          )}
        </motion.div>
      )}

      {/* ─── SECTION B: PLAY & LEARN ─────────────────────────────────────── */}
      {section === "play_learn" && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-3xl border border-green-100 shadow-sm p-4 sm:p-6 space-y-4"
        >
          <div className="flex flex-wrap gap-2">
            {[
              "1. Join Fruits (4+2)",
              "2. Add Animals (5+3)",
              "3. Build Equation",
              "4. Number Line (6+4)",
              "5. Missing Number",
            ].map((label, i) => (
              <button
                key={label}
                onClick={() => {
                  playClick();
                  setPlIdx(i);
                  setPlJoined(false);
                  setPlNlPos(6);
                  setPlEqBuilt([]);
                  setPlFeedback("");
                  setPlShowHint(false);
                }}
                className={`px-3 py-1.5 rounded-full text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 ${
                  plIdx === i ? "bg-green-600 text-white shadow" : "bg-slate-100 text-slate-700 hover:bg-green-50"
                }`}
              >
                {plCompleted.has(i) && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-300" />}
                {label}
              </button>
            ))}
          </div>

          <AdditionWorld3DCanvas
            mode={plIdx === 3 ? "numberline" : "groups"}
            countA={plIdx === 0 ? 4 : plIdx === 1 ? 5 : plIdx === 2 ? 3 : 4}
            countB={plIdx === 0 ? 2 : plIdx === 1 ? 3 : plIdx === 2 ? 4 : 3}
            joined={plJoined}
            nlPosition={plNlPos}
            nlStart={6}
          />

          {plFeedback && (
            <div className="text-center font-bold text-sm sm:text-base text-green-800 bg-green-50 py-2 px-4 rounded-xl">
              {plFeedback}
            </div>
          )}

          {(plIdx === 0 || plIdx === 1) && (() => {
            const a = plIdx === 0 ? 4 : 5;
            const b = plIdx === 0 ? 2 : 3;
            const ans = a + b;
            return (
              <div className="space-y-3 text-center">
                <button
                  onClick={() => {
                    playClick();
                    setPlJoined(true);
                    speakNursery(`Count all of them together! ${a} plus ${b}.`);
                  }}
                  className="px-5 py-2 rounded-2xl bg-amber-500 text-white font-extrabold text-sm"
                >
                  {plJoined ? "Groups Combined ✓" : "Step 1: Bring Groups Together"}
                </button>
                <div className="grid grid-cols-3 gap-3 max-w-md mx-auto">
                  {[ans - 1, ans, ans + 1].map((n) => (
                    <button
                      key={n}
                      onClick={() => {
                        if (n === ans) {
                          playSuccess();
                          setCorrectCount((c) => c + 1);
                          setPlCompleted((p) => new Set(p).add(plIdx));
                          setPlFeedback(`Awesome! ${a} + ${b} = ${ans}!`);
                          speakNursery(`Awesome! ${a} plus ${b} equals ${ans}!`);
                        } else {
                          playError();
                          setIncorrectCount((c) => c + 1);
                          setPlFeedback("Count both groups together carefully!");
                        }
                      }}
                      className="py-3.5 rounded-2xl bg-slate-100 hover:bg-green-100 font-black text-2xl"
                    >
                      {n}
                    </button>
                  ))}
                </div>
              </div>
            );
          })()}

          {plIdx === 2 && (
            <div className="space-y-3 text-center">
              <p className="font-extrabold text-base">Build the equation for 3 red + 4 green: {plEqBuilt.join(" ") || "..."}</p>
              <div className="flex justify-center gap-2 flex-wrap">
                {["3", "+", "4", "=", "7"].map((tok) => (
                  <button
                    key={tok}
                    disabled={plEqBuilt.includes(tok)}
                    onClick={() => {
                      const expected = ["3", "+", "4", "=", "7"][plEqBuilt.length];
                      if (tok === expected) {
                        playSuccess();
                        setCorrectCount((c) => c + 1);
                        const next = [...plEqBuilt, tok];
                        setPlEqBuilt(next);
                        if (next.length === 5) {
                          setPlJoined(true);
                          setPlCompleted((p) => new Set(p).add(2));
                          setPlFeedback("Equation built: 3 + 4 = 7!");
                        }
                      } else {
                        playError();
                        setIncorrectCount((c) => c + 1);
                        setPlFeedback(`Next piece is "${expected}"!`);
                      }
                    }}
                    className="w-14 h-14 rounded-2xl bg-green-100 hover:bg-green-200 font-black text-2xl disabled:opacity-40"
                  >
                    {tok}
                  </button>
                ))}
              </div>
            </div>
          )}

          {plIdx === 3 && (
            <div className="text-center space-y-3">
              <p className="font-extrabold text-base">Start at 6 and jump forward 4 times (6 + 4 = 10) • Now at: {plNlPos}</p>
              <button
                onClick={() => {
                  playClick();
                  const next = Math.min(10, plNlPos + 1);
                  setPlNlPos(next);
                  if (next === 10) {
                    playSuccess();
                    setCorrectCount((c) => c + 1);
                    setPlCompleted((p) => new Set(p).add(3));
                    setPlFeedback("Landed on 10! 6 + 4 = 10!");
                    speakNursery("Six plus four equals ten!");
                  }
                }}
                className="px-6 py-3 rounded-2xl bg-green-600 text-white font-extrabold inline-flex items-center gap-2 shadow"
              >
                <Rocket className="w-4 h-4" /> Jump Forward +1
              </button>
            </div>
          )}

          {plIdx === 4 && (
            <div className="space-y-3 text-center">
              <p className="font-black text-2xl text-slate-900">4 + __ = 7</p>
              <div className="grid grid-cols-3 gap-3 max-w-md mx-auto">
                {[2, 3, 4].map((n) => (
                  <button
                    key={n}
                    onClick={() => {
                      if (n === 3) {
                        playSuccess();
                        setPlJoined(true);
                        setCorrectCount((c) => c + 1);
                        setPlCompleted((p) => new Set(p).add(4));
                        setPlFeedback("Correct! 4 + 3 = 7!");
                      } else {
                        playError();
                        setIncorrectCount((c) => c + 1);
                        setPlFeedback("Count up from 4 to 7: 5, 6, 7!");
                      }
                    }}
                    className="py-3.5 rounded-2xl bg-slate-100 hover:bg-green-100 font-black text-2xl"
                  >
                    {n}
                  </button>
                ))}
              </div>
            </div>
          )}
        </motion.div>
      )}

      {/* ─── SECTION C: PLAYTIME (10 DISTINCT GAMES) ─────────────────────── */}
      {section === "playtime" && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-3xl border border-green-100 shadow-sm p-4 sm:p-6 space-y-4"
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
                    ? "bg-green-600 text-white border-green-600 shadow"
                    : completedGames.has(g.id)
                    ? "bg-emerald-50 text-emerald-800 border-emerald-300"
                    : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-green-50"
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
                  className="px-7 py-3 rounded-2xl bg-green-600 hover:bg-green-700 text-white font-black text-base inline-flex items-center gap-2 shadow-md"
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
                    setGameJoined(false);
                    setRocketPos(5);
                    setPuzzleBuilt([]);
                  }}
                  className="px-3 py-1.5 rounded-xl bg-white border border-amber-300 text-amber-900 text-xs font-bold inline-flex items-center gap-1"
                >
                  <RotateCcw className="w-3.5 h-3.5" /> Replay
                </button>
              </div>

              <AdditionWorld3DCanvas
                mode={activeGameIdx === 3 ? "numberline" : "groups"}
                countA={GAME_PROBLEMS[activeGameIdx]?.a ?? 6}
                countB={GAME_PROBLEMS[activeGameIdx]?.b ?? 3}
                joined={gameJoined}
                nlPosition={rocketPos}
                nlStart={5}
              />

              {gameFeedback && (
                <div className="text-center font-bold text-sm text-green-800 bg-green-50 py-2 px-4 rounded-xl">
                  {gameFeedback}
                </div>
              )}

              {/* Game 4: Rocket Jump Addition (5 + 3 = 8) */}
              {activeGameIdx === 3 ? (
                <div className="text-center space-y-3">
                  <p className="font-black text-lg text-slate-900">Start at 5, jump +3 → Rocket at: {rocketPos}</p>
                  <button
                    onClick={() => {
                      playClick();
                      const next = Math.min(8, rocketPos + 1);
                      setRocketPos(next);
                      if (next === 8) {
                        playSuccess();
                        setCorrectCount((c) => c + 1);
                        setGameFeedback("Rocket landed on 8! 5 + 3 = 8!");
                        markGameComplete(activeGame.id);
                      }
                    }}
                    className="px-6 py-3 rounded-2xl bg-green-600 text-white font-extrabold inline-flex items-center gap-2 shadow"
                  >
                    <Rocket className="w-4 h-4" /> Jump Forward +1
                  </button>
                </div>
              ) : activeGameIdx === 8 ? (
                /* Game 9: Addition Puzzle (6 + 3 = 9) */
                <div className="space-y-3 text-center">
                  <p className="font-black text-2xl text-green-900">{puzzleBuilt.join(" ") || "_ _ _ _ _"}</p>
                  <div className="flex justify-center gap-2.5 flex-wrap">
                    {["+", "6", "=", "9", "3"].map((tok) => (
                      <button
                        key={tok}
                        disabled={puzzleBuilt.includes(tok)}
                        onClick={() => {
                          const expected = ["6", "+", "3", "=", "9"][puzzleBuilt.length];
                          if (tok === expected) {
                            playSuccess();
                            setCorrectCount((c) => c + 1);
                            const next = [...puzzleBuilt, tok];
                            setPuzzleBuilt(next);
                            if (next.length === 5) {
                              setGameJoined(true);
                              setGameFeedback("Puzzle solved: 6 + 3 = 9!");
                              markGameComplete(activeGame.id);
                            }
                          } else {
                            playError();
                            setIncorrectCount((c) => c + 1);
                            setGameFeedback(`Tap "${expected}" next!`);
                          }
                        }}
                        className="w-14 h-14 rounded-2xl bg-amber-400 hover:bg-amber-500 text-slate-950 font-black text-2xl shadow disabled:opacity-40"
                      >
                        {tok}
                      </button>
                    ))}
                  </div>
                </div>
              ) : (() => {
                const prob = GAME_PROBLEMS[activeGameIdx] || { a: 3, b: 2, options: [4, 5, 6] };
                const ans = prob.a + prob.b;
                return (
                  <div className="space-y-3 text-center">
                    <button
                      onClick={() => {
                        playClick();
                        setGameJoined(true);
                        speakNursery(`${prob.a} plus ${prob.b}. Count them all together!`);
                      }}
                      className="px-5 py-2.5 rounded-2xl bg-amber-500 hover:bg-amber-600 text-white font-extrabold text-sm inline-flex items-center gap-1.5 shadow"
                    >
                      <Plus className="w-4 h-4" />
                      {gameJoined ? `${prob.a} + ${prob.b} Combined ✓` : `Combine ${prob.a} + ${prob.b}`}
                    </button>
                    <div className="grid grid-cols-3 gap-3 max-w-md mx-auto">
                      {prob.options.map((opt) => (
                        <button
                          key={opt}
                          onClick={() => {
                            if (opt === ans) {
                              playSuccess();
                              setGameJoined(true);
                              setCorrectCount((c) => c + 1);
                              setGameFeedback(`Great job! ${prob.a} + ${prob.b} = ${ans}!`);
                              markGameComplete(activeGame.id);
                            } else {
                              playError();
                              setIncorrectCount((c) => c + 1);
                              setGameFeedback(`Count ${prob.a} and ${prob.b} together carefully!`);
                            }
                          }}
                          className="py-4 rounded-2xl bg-slate-100 hover:bg-green-100 font-black text-2xl text-slate-900 border-2 border-slate-200 hover:border-green-400"
                        >
                          {opt}
                        </button>
                      ))}
                    </div>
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
        const sessionStars = calculateChapterStars(sessionAccuracy, completedGames.size > 0, hintsUsed);
        return (
          <LkgMyStarsPanel
            chapterId={chapter.id}
            chapterTitle="Addition"
            badgeTitle="Addition Champion!"
            discoverExplored={discoverExplored}
            playLearnCompleted={plCompleted.size >= 3}
            gamesCompleted={completedGames.size}
            totalGames={PLAYTIME_GAMES.length}
            sessionAccuracy={sessionAccuracy}
            sessionStars={sessionStars}
            accentBgClass="bg-green-600 hover:bg-green-700"
            onReplay={() => {
              setSection("discover");
              setDiscoverTab("what_is");
            }}
            onGoToPlaytime={() => setSection("playtime")}
            onNextChapter={onNextChapter}
          />
        );
      })()}
    </div>
  );
};
