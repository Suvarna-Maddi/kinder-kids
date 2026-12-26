/**
 * UKG Mathematics — Chapter 5: Subtraction (Up to 20)
 * Subtraction Adventure World with 4 strictly separated sections:
 *   1. Discover — Take away, − symbol, What is left, Backward Number Line (0–20), Everyday Stories
 *   2. Play & Learn — 5 guided subtraction activities with hints & explanations
 *   3. Playtime — 10 distinct subtraction games (Levels 1–4 within 20) with per-game persistence
 *   4. My Stars — Performance-based 0–5 star achievement dashboard
 */
import React, { useState, useEffect, useRef, useCallback } from "react";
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
  Rocket,
  Minus,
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
type DiscoverTab = "what_is" | "minus" | "whats_left" | "numberline" | "stories";

function makeHDTile(text: string, active = false): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext("2d")!;
  ctx.fillStyle = active ? "#fecaca" : "#ffffff";
  ctx.fillRect(0, 0, 512, 512);
  ctx.strokeStyle = active ? "#dc2626" : "#ef4444";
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

function buildItem3D(kind: "apple" | "balloon", faded = false): THREE.Group {
  const g = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({
    color: kind === "balloon" ? 0xf43f5e : 0xef4444,
    roughness: 0.28,
    transparent: faded,
    opacity: faded ? 0.45 : 1,
  });
  const body = new THREE.Mesh(new THREE.SphereGeometry(0.28, 18, 18), mat);
  body.scale.set(kind === "balloon" ? 0.9 : 1.05, kind === "balloon" ? 1.15 : 0.92, 0.95);
  body.castShadow = !faded;
  g.add(body);
  return g;
}

const SubtractionWorld3DCanvas: React.FC<{
  mode: "takeaway" | "numberline";
  totalCount?: number;
  removedCount?: number;
  itemKind?: "apple" | "balloon";
  nlPosition?: number;
  nlStart?: number;
}> = ({
  mode,
  totalCount = 5,
  removedCount = 0,
  itemKind = "apple",
  nlPosition = 8,
  nlStart = 8,
}) => {
  const mountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;
    const w = container.clientWidth || 640;
    const h = container.clientHeight || 265;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0xfff1f2);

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
      new THREE.MeshStandardMaterial({ color: 0xffe4e6, roughness: 0.9 })
    );
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = -1.1;
    floor.receiveShadow = true;
    scene.add(floor);

    if (mode === "takeaway") {
      const remaining = Math.max(0, totalCount - removedCount);

      // Left main tray = Remaining objects
      const mainTray = new THREE.Mesh(
        new THREE.BoxGeometry(4.6, 0.2, 2.6),
        new THREE.MeshStandardMaterial({ color: 0xfecdd3, roughness: 0.6 })
      );
      mainTray.position.set(-1.5, -1.0, 0);
      scene.add(mainTray);

      for (let i = 0; i < Math.min(remaining, 20); i++) {
        const obj = buildItem3D(itemKind, false);
        const col = i % 5;
        const row = Math.floor(i / 5);
        obj.position.set(-3.0 + col * 0.72, -0.55, -0.75 + row * 0.65);
        scene.add(obj);
      }

      // Right separate tray = Taken-away objects (visually separated & elevated if balloons)
      const awayTray = new THREE.Mesh(
        new THREE.BoxGeometry(2.6, 0.16, 2.2),
        new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.8 })
      );
      awayTray.position.set(2.9, -1.02, 0);
      scene.add(awayTray);

      for (let i = 0; i < Math.min(removedCount, 12); i++) {
        const obj = buildItem3D(itemKind, true);
        const col = i % 3;
        const row = Math.floor(i / 3);
        const y = itemKind === "balloon" ? 1.1 + row * 0.45 : -0.55;
        obj.position.set(2.2 + col * 0.68, y, -0.5 + row * 0.6);
        scene.add(obj);
      }
    } else {
      // Backward 3D Number Line window (9 tiles)
      const windowStart = Math.max(0, Math.min(12, nlStart - 6));
      for (let i = 0; i < 9; i++) {
        const val = windowStart + i;
        const x = -4.0 + i * 1.0;
        const tile = new THREE.Mesh(
          new THREE.BoxGeometry(0.86, 0.24, 0.86),
          new THREE.MeshStandardMaterial({ map: makeHDTile(String(val), val === nlPosition) })
        );
        tile.position.set(x, -0.85, 0);
        tile.castShadow = true;
        scene.add(tile);

        if (val === nlPosition) {
          const rocket = new THREE.Mesh(
            new THREE.ConeGeometry(0.28, 0.95, 16),
            new THREE.MeshStandardMaterial({ color: 0x2563eb, roughness: 0.3 })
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
  }, [mode, totalCount, removedCount, itemKind, nlPosition, nlStart]);

  return (
    <div
      ref={mountRef}
      className="w-full h-[240px] sm:h-[265px] rounded-2xl overflow-hidden border-2 border-rose-200 shadow-inner bg-rose-50"
    />
  );
};

const PLAYTIME_GAMES = [
  { id: "ukg5-g1-fruit", title: "1. Fruit Take-Away Basket", objective: "We have 5 apples. Take away 2 and count how many are left!", howTo: "Tap Take Away 2, then pick the remaining number!" },
  { id: "ukg5-g2-animal", title: "2. Hungry Animal Adventure", objective: "7 carrots are here. The rabbit eats 3. How many remain?", howTo: "Tap Feed Rabbit (3), then tap how many carrots are left!" },
  { id: "ukg5-g3-balloon", title: "3. Balloon Escape", objective: "9 balloons are floating. Release 4 balloons and count what stays!", howTo: "Tap Release 1 Balloon four times, then pick how many remain!" },
  { id: "ukg5-g4-rocket", title: "4. Backward Rocket Journey", objective: "Start at 10 and jump backwards 4 times on the number line!", howTo: "Tap Jump Back −1 four times to land on 10 − 4 = 6!" },
  { id: "ukg5-g5-toys", title: "5. Toy Clean-Up Challenge", objective: "12 toys are out. Put 3 into the storage box. How many remain?", howTo: "Tap Put Away 3, then tap 12 − 3!" },
  { id: "ukg5-g6-river", title: "6. Subtraction River Crossing", objective: "Solve 14 − 5 to place the right number of stepping stones!", howTo: "Take away 5 from 14, then pick the answer!" },
  { id: "ukg5-g7-mystery", title: "7. Disappearing Mystery", objective: "15 stars were here and 6 disappeared. How many are left?", howTo: "Solve 15 − 6!" },
  { id: "ukg5-g8-machine", title: "8. Subtraction Machine", objective: "Put 16 in the machine and take away 4. What comes out?", howTo: "Run the Subtraction Machine, then pick 16 − 4!" },
  { id: "ukg5-g9-puzzle", title: "9. Missing Number Puzzle", objective: "Build the subtraction equation 8 − 3 = 5 in order!", howTo: "Tap the pieces in order: 8, −, 3, =, 5!" },
  { id: "ukg5-g10-story", title: "10. Everyday Subtraction", objective: "20 birds sit on a tree and 5 fly away. How many remain?", howTo: "Watch 5 fly away and tap 20 − 5!" },
] as const;

export const UkgCh5SubtractionPlayer: React.FC<Props> = ({
  chapter,
  onBack,
  onCompleteChapter,
  onNextChapter,
}) => {
  const [section, setSection] = useState<SectionId>("discover");

  // Discover state
  const [discoverTab, setDiscoverTab] = useState<DiscoverTab>("what_is");
  const [discRemoved, setDiscRemoved] = useState(0);
  const [discNlPos, setDiscNlPos] = useState(8);
  const [storyIdx, setStoryIdx] = useState(0);
  const [discoverExplored, setDiscoverExplored] = useState(false);

  // Play & Learn state (5 guided activities)
  const [plIdx, setPlIdx] = useState(0);
  const [plRemoved, setPlRemoved] = useState(0);
  const [plNlPos, setPlNlPos] = useState(10);
  const [plEqBuilt, setPlEqBuilt] = useState<string[]>([]);
  const [plCompleted, setPlCompleted] = useState<Set<number>>(() => new Set());
  const [plFeedback, setPlFeedback] = useState("");

  // Playtime state (10 games, hydrated from persisted progress)
  const [activeGameIdx, setActiveGameIdx] = useState(0);
  const [gameStarted, setGameStarted] = useState(false);
  const [completedGames, setCompletedGames] = useState<Set<string>>(
    () => new Set(getCompletedGameIdsForChapter(chapter.id))
  );
  const [gameFeedback, setGameFeedback] = useState("");
  const [gameRemoved, setGameRemoved] = useState(0);
  const [rocketPos, setRocketPos] = useState(10);
  const [puzzleBuilt, setPuzzleBuilt] = useState<string[]>([]);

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
      setGameRemoved(0);
      setRocketPos(10);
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

  const STORIES = [
    { text: "6 balloons are floating. 2 fly away. 4 remain!", total: 6, remove: 2, kind: "balloon" as const },
    { text: "10 toys are on a shelf. 4 are taken away. 6 remain!", total: 10, remove: 4, kind: "apple" as const },
    { text: "12 birds sit on a tree. 3 fly away. 9 remain!", total: 12, remove: 3, kind: "apple" as const },
  ];

  const GAME_PROBLEMS: Record<number, { total: number; remove: number; options: number[]; kind?: "apple" | "balloon" }> = {
    0: { total: 5, remove: 2, options: [2, 3, 4] },
    1: { total: 7, remove: 3, options: [3, 4, 5] },
    2: { total: 9, remove: 4, options: [4, 5, 6], kind: "balloon" },
    4: { total: 12, remove: 3, options: [8, 9, 10] },
    5: { total: 14, remove: 5, options: [8, 9, 10] },
    6: { total: 15, remove: 6, options: [8, 9, 10] },
    7: { total: 16, remove: 4, options: [11, 12, 13] },
    9: { total: 20, remove: 5, options: [14, 15, 16] },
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
          className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white border border-rose-200 text-rose-800 font-semibold shadow-sm hover:bg-rose-50"
        >
          <ArrowLeft className="w-4 h-4" /> Back to UKG
        </button>

        <div className="text-center">
          <p className="text-xs font-bold uppercase tracking-wider text-rose-600">
            UKG Mathematics • Chapter 5
          </p>
          <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900">
            Subtraction (Up to 20)
          </h1>
        </div>

        <span className="px-3 py-1 rounded-full bg-rose-100 text-rose-800 text-xs font-bold">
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
                ? "bg-rose-600 text-white border-rose-600 shadow-md"
                : "bg-white text-slate-700 border-slate-200 hover:border-rose-300"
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
          className="bg-white rounded-3xl border border-rose-100 shadow-sm p-4 sm:p-6 space-y-4"
        >
          <div className="flex flex-wrap gap-2">
            {(
              [
                { id: "what_is", label: "1. What Is Subtraction?" },
                { id: "minus", label: "2. Minus (−) Symbol" },
                { id: "whats_left", label: "3. What Is Left?" },
                { id: "numberline", label: "4. Backward Number Line" },
                { id: "stories", label: "5. Everyday Stories" },
              ] as const
            ).map((t) => (
              <button
                key={t.id}
                onClick={() => {
                  playClick();
                  setDiscoverTab(t.id);
                  setDiscRemoved(0);
                  setDiscNlPos(8);
                  setDiscoverExplored(true);
                }}
                className={`px-3 py-1.5 rounded-full text-xs sm:text-sm font-bold transition ${
                  discoverTab === t.id
                    ? "bg-rose-600 text-white shadow"
                    : "bg-rose-50 text-rose-800 hover:bg-rose-100"
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          <SubtractionWorld3DCanvas
            mode={discoverTab === "numberline" ? "numberline" : "takeaway"}
            totalCount={discoverTab === "stories" ? STORIES[storyIdx].total : discoverTab === "whats_left" ? 8 : 5}
            removedCount={discRemoved}
            itemKind={discoverTab === "stories" ? STORIES[storyIdx].kind : "apple"}
            nlPosition={discNlPos}
            nlStart={8}
          />

          {discoverTab === "numberline" ? (
            <div className="text-center space-y-3">
              <p className="text-lg font-black text-rose-900">
                Start at 8 • Current position: {discNlPos} (8 − {8 - discNlPos} = {discNlPos})
              </p>
              <div className="flex justify-center gap-3">
                <button
                  onClick={() => {
                    playClick();
                    const next = Math.max(0, discNlPos - 1);
                    setDiscNlPos(next);
                    speakNursery(`Jump back to ${next}!`);
                  }}
                  className="px-6 py-2.5 rounded-2xl bg-rose-600 text-white font-extrabold inline-flex items-center gap-2 shadow"
                >
                  <Rocket className="w-4 h-4" /> Jump Back −1
                </button>
                <button onClick={() => setDiscNlPos(8)} className="px-4 py-2.5 rounded-2xl bg-slate-100 font-bold">
                  Reset to 8
                </button>
              </div>
            </div>
          ) : (() => {
            const total = discoverTab === "stories" ? STORIES[storyIdx].total : discoverTab === "whats_left" ? 8 : 5;
            const targetRemove = discoverTab === "stories" ? STORIES[storyIdx].remove : discoverTab === "whats_left" ? 3 : 2;
            return (
              <div className="text-center space-y-3">
                <p className="text-2xl font-black text-rose-950">
                  {total} − {discRemoved} = {total - discRemoved}
                </p>
                {discoverTab === "stories" && (
                  <p className="text-sm font-bold text-slate-700">{STORIES[storyIdx].text}</p>
                )}
                <div className="flex flex-wrap justify-center gap-3">
                  <button
                    onClick={() => {
                      playClick();
                      const next = discRemoved === 0 ? targetRemove : 0;
                      setDiscRemoved(next);
                      if (next > 0) {
                        playSuccess();
                        speakNursery(`We had ${total}. We took away ${targetRemove}. ${total - targetRemove} are left!`);
                      }
                    }}
                    className="px-6 py-2.5 rounded-2xl bg-rose-600 hover:bg-rose-700 text-white font-extrabold shadow"
                  >
                    {discRemoved === 0 ? `Take Away ${targetRemove}!` : "Put Them Back"}
                  </button>
                  {discoverTab === "stories" && (
                    <button
                      onClick={() => {
                        playClick();
                        setStoryIdx((i) => (i + 1) % STORIES.length);
                        setDiscRemoved(0);
                      }}
                      className="px-5 py-2.5 rounded-2xl bg-amber-100 text-amber-900 font-extrabold"
                    >
                      Next Story
                    </button>
                  )}
                </div>
              </div>
            );
          })()}
        </motion.div>
      )}

      {/* ─── SECTION B: PLAY & LEARN ─────────────────────────────────────── */}
      {section === "play_learn" && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-3xl border border-rose-100 shadow-sm p-4 sm:p-6 space-y-4"
        >
          <div className="flex flex-wrap gap-2">
            {[
              "1. Take Away Fruits (7−3)",
              "2. Feed Animals (9−4)",
              "3. Build Equation",
              "4. Backward Line (10−4)",
              "5. Missing Number",
            ].map((label, i) => (
              <button
                key={label}
                onClick={() => {
                  playClick();
                  setPlIdx(i);
                  setPlRemoved(0);
                  setPlNlPos(10);
                  setPlEqBuilt([]);
                  setPlFeedback("");
                }}
                className={`px-3 py-1.5 rounded-full text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 ${
                  plIdx === i ? "bg-rose-600 text-white shadow" : "bg-slate-100 text-slate-700 hover:bg-rose-50"
                }`}
              >
                {plCompleted.has(i) && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-300" />}
                {label}
              </button>
            ))}
          </div>

          <SubtractionWorld3DCanvas
            mode={plIdx === 3 ? "numberline" : "takeaway"}
            totalCount={plIdx === 0 ? 7 : plIdx === 1 ? 9 : plIdx === 2 ? 6 : 8}
            removedCount={plRemoved}
            nlPosition={plNlPos}
            nlStart={10}
          />

          {plFeedback && (
            <div className="text-center font-bold text-sm sm:text-base text-rose-800 bg-rose-50 py-2 px-4 rounded-xl">
              {plFeedback}
            </div>
          )}

          {(plIdx === 0 || plIdx === 1) && (() => {
            const total = plIdx === 0 ? 7 : 9;
            const rem = plIdx === 0 ? 3 : 4;
            const ans = total - rem;
            return (
              <div className="space-y-3 text-center">
                <button
                  onClick={() => {
                    playClick();
                    setPlRemoved(rem);
                    speakNursery(`Take away ${rem} from ${total}. Count how many are left!`);
                  }}
                  className="px-5 py-2 rounded-2xl bg-amber-500 text-white font-extrabold text-sm"
                >
                  {plRemoved === rem ? `Took Away ${rem} ✓` : `Step 1: Take Away ${rem}`}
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
                          setPlFeedback(`Awesome! ${total} − ${rem} = ${ans}!`);
                        } else {
                          playError();
                          setIncorrectCount((c) => c + 1);
                          setPlFeedback("Count the remaining objects on the left tray!");
                        }
                      }}
                      className="py-3.5 rounded-2xl bg-slate-100 hover:bg-rose-100 font-black text-2xl"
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
              <p className="font-extrabold text-base">Build the equation 6 − 2 = 4: {plEqBuilt.join(" ") || "..."}</p>
              <div className="flex justify-center gap-2 flex-wrap">
                {["6", "−", "2", "=", "4"].map((tok) => (
                  <button
                    key={tok}
                    disabled={plEqBuilt.includes(tok)}
                    onClick={() => {
                      const expected = ["6", "−", "2", "=", "4"][plEqBuilt.length];
                      if (tok === expected) {
                        playSuccess();
                        setCorrectCount((c) => c + 1);
                        const next = [...plEqBuilt, tok];
                        setPlEqBuilt(next);
                        if (next.length === 5) {
                          setPlRemoved(2);
                          setPlCompleted((p) => new Set(p).add(2));
                          setPlFeedback("Equation built: 6 − 2 = 4!");
                        }
                      } else {
                        playError();
                        setIncorrectCount((c) => c + 1);
                        setPlFeedback(`Next piece is "${expected}"!`);
                      }
                    }}
                    className="w-14 h-14 rounded-2xl bg-rose-100 hover:bg-rose-200 font-black text-2xl disabled:opacity-40"
                  >
                    {tok}
                  </button>
                ))}
              </div>
            </div>
          )}

          {plIdx === 3 && (
            <div className="text-center space-y-3">
              <p className="font-extrabold text-base">Start at 10 and jump back 4 times (10 − 4 = 6) • Now at: {plNlPos}</p>
              <button
                onClick={() => {
                  playClick();
                  const next = Math.max(6, plNlPos - 1);
                  setPlNlPos(next);
                  if (next === 6) {
                    playSuccess();
                    setCorrectCount((c) => c + 1);
                    setPlCompleted((p) => new Set(p).add(3));
                    setPlFeedback("Landed on 6! 10 − 4 = 6!");
                  }
                }}
                className="px-6 py-3 rounded-2xl bg-rose-600 text-white font-extrabold inline-flex items-center gap-2 shadow"
              >
                <Rocket className="w-4 h-4" /> Jump Back −1
              </button>
            </div>
          )}

          {plIdx === 4 && (
            <div className="space-y-3 text-center">
              <p className="font-black text-2xl text-slate-900">8 − __ = 5</p>
              <div className="grid grid-cols-3 gap-3 max-w-md mx-auto">
                {[2, 3, 4].map((n) => (
                  <button
                    key={n}
                    onClick={() => {
                      if (n === 3) {
                        playSuccess();
                        setPlRemoved(3);
                        setCorrectCount((c) => c + 1);
                        setPlCompleted((p) => new Set(p).add(4));
                        setPlFeedback("Correct! 8 − 3 = 5!");
                      } else {
                        playError();
                        setIncorrectCount((c) => c + 1);
                        setPlFeedback("Count back from 8 to 5: 7, 6, 5 (that's 3)!");
                      }
                    }}
                    className="py-3.5 rounded-2xl bg-slate-100 hover:bg-rose-100 font-black text-2xl"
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
          className="bg-white rounded-3xl border border-rose-100 shadow-sm p-4 sm:p-6 space-y-4"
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
                    ? "bg-rose-600 text-white border-rose-600 shadow"
                    : completedGames.has(g.id)
                    ? "bg-emerald-50 text-emerald-800 border-emerald-300"
                    : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-rose-50"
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
                  className="px-7 py-3 rounded-2xl bg-rose-600 hover:bg-rose-700 text-white font-black text-base inline-flex items-center gap-2 shadow-md"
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
                    setGameRemoved(0);
                    setRocketPos(10);
                    setPuzzleBuilt([]);
                  }}
                  className="px-3 py-1.5 rounded-xl bg-white border border-amber-300 text-amber-900 text-xs font-bold inline-flex items-center gap-1"
                >
                  <RotateCcw className="w-3.5 h-3.5" /> Replay
                </button>
              </div>

              <SubtractionWorld3DCanvas
                mode={activeGameIdx === 3 ? "numberline" : "takeaway"}
                totalCount={GAME_PROBLEMS[activeGameIdx]?.total ?? 8}
                removedCount={gameRemoved}
                itemKind={GAME_PROBLEMS[activeGameIdx]?.kind ?? "apple"}
                nlPosition={rocketPos}
                nlStart={10}
              />

              {gameFeedback && (
                <div className="text-center font-bold text-sm text-rose-800 bg-rose-50 py-2 px-4 rounded-xl">
                  {gameFeedback}
                </div>
              )}

              {activeGameIdx === 3 ? (
                <div className="text-center space-y-3">
                  <p className="font-black text-lg text-slate-900">Start at 10, jump back −4 → Rocket at: {rocketPos}</p>
                  <button
                    onClick={() => {
                      playClick();
                      const next = Math.max(6, rocketPos - 1);
                      setRocketPos(next);
                      if (next === 6) {
                        playSuccess();
                        setCorrectCount((c) => c + 1);
                        setGameFeedback("Rocket landed on 6! 10 − 4 = 6!");
                        markGameComplete(activeGame.id);
                      }
                    }}
                    className="px-6 py-3 rounded-2xl bg-rose-600 text-white font-extrabold inline-flex items-center gap-2 shadow"
                  >
                    <Rocket className="w-4 h-4" /> Jump Back −1
                  </button>
                </div>
              ) : activeGameIdx === 8 ? (
                <div className="space-y-3 text-center">
                  <p className="font-black text-2xl text-rose-900">{puzzleBuilt.join(" ") || "_ _ _ _ _"}</p>
                  <div className="flex justify-center gap-2.5 flex-wrap">
                    {["−", "8", "=", "5", "3"].map((tok) => (
                      <button
                        key={tok}
                        disabled={puzzleBuilt.includes(tok)}
                        onClick={() => {
                          const expected = ["8", "−", "3", "=", "5"][puzzleBuilt.length];
                          if (tok === expected) {
                            playSuccess();
                            setCorrectCount((c) => c + 1);
                            const next = [...puzzleBuilt, tok];
                            setPuzzleBuilt(next);
                            if (next.length === 5) {
                              setGameRemoved(3);
                              setGameFeedback("Puzzle solved: 8 − 3 = 5!");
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
                const prob = GAME_PROBLEMS[activeGameIdx] || { total: 5, remove: 2, options: [2, 3, 4] };
                const ans = prob.total - prob.remove;
                return (
                  <div className="space-y-3 text-center">
                    <button
                      onClick={() => {
                        playClick();
                        setGameRemoved(prob.remove);
                        speakNursery(`${prob.total} take away ${prob.remove}. Count how many remain!`);
                      }}
                      className="px-5 py-2.5 rounded-2xl bg-amber-500 hover:bg-amber-600 text-white font-extrabold text-sm inline-flex items-center gap-1.5 shadow"
                    >
                      <Minus className="w-4 h-4" />
                      {gameRemoved === prob.remove ? `Took Away ${prob.remove} ✓` : `Take Away ${prob.remove}`}
                    </button>
                    <div className="grid grid-cols-3 gap-3 max-w-md mx-auto">
                      {prob.options.map((opt) => (
                        <button
                          key={opt}
                          onClick={() => {
                            if (opt === ans) {
                              playSuccess();
                              setGameRemoved(prob.remove);
                              setCorrectCount((c) => c + 1);
                              setGameFeedback(`Great job! ${prob.total} − ${prob.remove} = ${ans}!`);
                              markGameComplete(activeGame.id);
                            } else {
                              playError();
                              setIncorrectCount((c) => c + 1);
                              setGameFeedback(`Count what remains after taking ${prob.remove} from ${prob.total}!`);
                            }
                          }}
                          className="py-4 rounded-2xl bg-slate-100 hover:bg-rose-100 font-black text-2xl text-slate-900 border-2 border-slate-200 hover:border-rose-400"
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
        const sessionStars = calculateChapterStars(sessionAccuracy, completedGames.size > 0, 0);
        return (
          <LkgMyStarsPanel
            chapterId={chapter.id}
            chapterTitle="Subtraction"
            badgeTitle="Subtraction Star!"
            discoverExplored={discoverExplored}
            playLearnCompleted={plCompleted.size >= 3}
            gamesCompleted={completedGames.size}
            totalGames={PLAYTIME_GAMES.length}
            sessionAccuracy={sessionAccuracy}
            sessionStars={sessionStars}
            accentBgClass="bg-rose-600 hover:bg-rose-700"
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
