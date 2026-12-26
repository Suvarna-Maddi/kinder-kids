/**
 * UKG Mathematics — Chapter 3: Place Value (Tens and Ones)
 *   - True 10-segment grooved 3D Tens Rods (= 10) + distinct individual 3D Ones Cubes (= 1)
 *   - 10-ones-to-1-ten bundling animation + split-rod demonstration
 *   - 4 strictly separated sections + pre-game instruction gate + per-game persistence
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
  Plus,
  Minus,
  Play,
  SplitSquareVertical,
} from "lucide-react";
import { playClick, playSuccess, playError, playPop } from "@/lib/sounds";
import { numberToWords } from "@/lib/numberWords";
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
type DiscoverTab = "count10" | "meet_rod" | "meet_ones" | "explore_2d" | "tens_place";

function makeBadgeTexture(text: string, bg = "#f5f3ff", fg = "#4c1d95", border = "#7c3aed"): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext("2d")!;
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 512, 512);
  ctx.strokeStyle = border;
  ctx.lineWidth = 24;
  ctx.strokeRect(18, 18, 476, 476);
  ctx.fillStyle = fg;
  ctx.font = "900 230px system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(text, 256, 268);
  const tex = new THREE.CanvasTexture(c);
  tex.anisotropy = 8;
  return tex;
}

/** One solid 3D Tens Rod (= 10) divided into 10 clearly grooved cube segments */
function buildGroovedTensRod3D(splitDemo = false): THREE.Group {
  const g = new THREE.Group();
  g.userData.blockType = "tens";

  if (!splitDemo) {
    const spine = new THREE.Mesh(
      new THREE.BoxGeometry(0.24, 2.35, 0.24),
      new THREE.MeshStandardMaterial({ color: 0x4c1d95, roughness: 0.6 })
    );
    spine.position.y = 1.18;
    g.add(spine);
  }

  const segMat = new THREE.MeshStandardMaterial({ color: 0x7c3aed, roughness: 0.3, metalness: 0.06 });
  const grooveMat = new THREE.MeshStandardMaterial({ color: 0x3b0764, roughness: 0.85 });

  for (let i = 0; i < 10; i++) {
    const gap = splitDemo ? 0.3 : 0.235;
    const seg = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.21, 0.32), segMat);
    seg.position.y = 0.12 + i * gap;
    seg.castShadow = true;
    g.add(seg);

    if (!splitDemo && i < 9) {
      const groove = new THREE.Mesh(new THREE.BoxGeometry(0.335, 0.025, 0.335), grooveMat);
      groove.position.y = 0.235 + i * gap;
      g.add(groove);
    }
  }

  const badge = new THREE.Mesh(
    new THREE.BoxGeometry(0.4, 0.4, 0.06),
    new THREE.MeshStandardMaterial({ map: makeBadgeTexture("10") })
  );
  badge.position.set(0, splitDemo ? 3.25 : 2.68, 0.16);
  g.add(badge);
  return g;
}

/** One distinct individual 3D Ones Cube (= 1) */
function buildOnesCube3D(): THREE.Group {
  const g = new THREE.Group();
  g.userData.blockType = "ones";
  const mesh = new THREE.Mesh(
    new THREE.BoxGeometry(0.34, 0.34, 0.34),
    new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.28, metalness: 0.08 })
  );
  mesh.castShadow = true;
  g.add(mesh);
  return g;
}

const PlaceValue3DCanvas: React.FC<{
  tens: number;
  ones: number;
  displayLabel?: string;
  splitFirstRod?: boolean;
  onBlockTap?: (type: "tens" | "ones") => void;
}> = ({ tens, ones, displayLabel, splitFirstRod = false, onBlockTap }) => {
  const mountRef = useRef<HTMLDivElement>(null);
  const tapRef = useRef(onBlockTap);
  tapRef.current = onBlockTap;

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;
    const w = container.clientWidth || 640;
    const h = container.clientHeight || 275;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0xf5f3ff);

    const camera = new THREE.PerspectiveCamera(42, w / h, 0.1, 100);
    camera.position.set(0, 3.5, 8.8);
    camera.lookAt(0, 0.5, 0);

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(w, h);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    container.innerHTML = "";
    container.appendChild(renderer.domElement);

    scene.add(new THREE.AmbientLight(0xffffff, 0.85));
    const dir = new THREE.DirectionalLight(0xfffbeb, 1.15);
    dir.position.set(5, 10, 6);
    dir.castShadow = true;
    scene.add(dir);

    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(24, 16),
      new THREE.MeshStandardMaterial({ color: 0xede9fe, roughness: 0.9 })
    );
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = -1.1;
    floor.receiveShadow = true;
    scene.add(floor);

    const clickable: THREE.Object3D[] = [];

    if (displayLabel) {
      const plaque = new THREE.Mesh(
        new THREE.BoxGeometry(2.0, 2.0, 0.28),
        new THREE.MeshStandardMaterial({ map: makeBadgeTexture(displayLabel, "#ffffff", "#4c1d95", "#7c3aed") })
      );
      plaque.position.set(-3.4, 0.45, 0);
      plaque.castShadow = true;
      scene.add(plaque);
    }

    // Tens Rods (exact count, 0 to 9)
    for (let t = 0; t < Math.min(tens, 9); t++) {
      const rod = buildGroovedTensRod3D(splitFirstRod && t === 0);
      rod.position.set(-1.35 + t * 0.52, -1.08, -0.35);
      scene.add(rod);
      clickable.push(rod);
    }

    // Individual Ones Cubes (exact count, 0 to 10)
    for (let o = 0; o < Math.min(ones, 10); o++) {
      const cube = buildOnesCube3D();
      const col = o % 3;
      const row = Math.floor(o / 3);
      cube.position.set(2.5 + col * 0.52, -0.9 + row * 0.48, 0.85);
      scene.add(cube);
      clickable.push(cube);
    }

    const raycaster = new THREE.Raycaster();
    const ptr = new THREE.Vector2();
    const onDown = (ev: PointerEvent) => {
      if (!tapRef.current || clickable.length === 0) return;
      const rect = renderer.domElement.getBoundingClientRect();
      ptr.x = ((ev.clientX - rect.left) / rect.width) * 2 - 1;
      ptr.y = -((ev.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(ptr, camera);
      const hits = raycaster.intersectObjects(clickable, true);
      if (hits.length > 0) {
        let cur: THREE.Object3D | null = hits[0].object;
        while (cur && !cur.userData.blockType) cur = cur.parent;
        if (cur?.userData.blockType) tapRef.current(cur.userData.blockType);
      }
    };
    renderer.domElement.addEventListener("pointerdown", onDown);

    let animId = 0;
    const renderLoop = () => {
      animId = requestAnimationFrame(renderLoop);
      renderer.render(scene, camera);
    };
    renderLoop();

    const onResize = () => {
      if (!container) return;
      const nw = container.clientWidth || 640;
      const nh = container.clientHeight || 275;
      camera.aspect = nw / nh;
      camera.updateProjectionMatrix();
      renderer.setSize(nw, nh);
    };
    window.addEventListener("resize", onResize);
    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener("resize", onResize);
      renderer.domElement.removeEventListener("pointerdown", onDown);
      renderer.dispose();
    };
  }, [tens, ones, displayLabel, splitFirstRod]);

  return (
    <div
      ref={mountRef}
      className="w-full h-[250px] sm:h-[275px] rounded-2xl overflow-hidden border-2 border-violet-200 shadow-inner bg-violet-50"
    />
  );
};

const EXPLORE_NUMBERS = [10, 12, 14, 23, 25, 35, 43, 48, 56, 67, 79, 80, 95];

const PLAYTIME_GAMES = [
  { id: "ukg3-g1-builder", title: "1. Tens & Ones Builder", objective: "Build 42 using 4 Tens rods and 2 Ones cubes.", howTo: "Add Tens rods (10 each) and Ones cubes (1 each) until the total is 42!" },
  { id: "ukg3-g2-counting", title: "2. Block Counting Challenge", objective: "Count the 3D Tens rods and Ones cubes, then pick the number.", howTo: "Count the purple Tens rods first, then count the yellow Ones cubes!" },
  { id: "ukg3-g3-matching", title: "3. Number Matching Puzzle", objective: "Match each number to its Tens and Ones blocks.", howTo: "Tap a number on the left, then tap its matching Tens & Ones card on the right!" },
  { id: "ukg3-g4-factory", title: "4. Tens Factory", objective: "Load 10 individual cubes into the machine to make 1 Tens rod.", howTo: "Tap +1 Cube ten times, then press Group into 1 Ten!" },
  { id: "ukg3-g5-parking", title: "5. Place Value Parking", objective: "Park Car 48 into the space showing 4 Tens + 8 Ones.", howTo: "Tap the parking space that matches 48!" },
  { id: "ukg3-g6-missing", title: "6. Missing Blocks Challenge", objective: "Target is 36. You have 3 Tens and 4 Ones — add the missing Ones!", howTo: "Add Ones cubes until 30 + Ones equals 36!" },
  { id: "ukg3-g7-detective", title: "7. Number Detective", objective: "Investigate which block group represents 73.", howTo: "Find the arrangement with 7 Tens rods and 3 Ones cubes!" },
  { id: "ukg3-g8-train", title: "8. Build the Number Train", objective: "Load the Tens carriage and Ones carriage to make 52.", howTo: "Put 5 Tens in the Tens carriage and 2 Ones in the Ones carriage!" },
  { id: "ukg3-g9-memory", title: "9. Tens & Ones Memory", objective: "Watch 26 (2 Tens, 6 Ones) for 3 seconds, then rebuild it!", howTo: "Remember how many Tens and Ones, then build 26 after it hides!" },
  { id: "ukg3-g10-challenge", title: "10. Place Value Challenge", objective: "Complete 3 quick place-value tasks!", howTo: "Solve all 3 steps to earn your Place Value Champion badge!" },
] as const;

export const UkgCh3PlaceValuePlayer: React.FC<Props> = ({
  chapter,
  onBack,
  onCompleteChapter,
  onNextChapter,
}) => {
  const [section, setSection] = useState<SectionId>("discover");

  // Discover state
  const [discoverTab, setDiscoverTab] = useState<DiscoverTab>("count10");
  const [count10Ones, setCount10Ones] = useState(0);
  const [bundledTen, setBundledTen] = useState(false);
  const [splitDemo, setSplitDemo] = useState(false);
  const [onesDemo, setOnesDemo] = useState(4);
  const [exploreNum, setExploreNum] = useState(35);
  const [discoverExplored, setDiscoverExplored] = useState(false);

  // Play & Learn state (5 guided activities)
  const [plIdx, setPlIdx] = useState(0);
  const [plCompleted, setPlCompleted] = useState<Set<number>>(() => new Set());
  const [plFeedback, setPlFeedback] = useState("");
  const [plShowHint, setPlShowHint] = useState(false);
  const [plTens, setPlTens] = useState(0);
  const [plOnes, setPlOnes] = useState(0);

  // Playtime state (10 games, hydrated from persisted progress)
  const [activeGameIdx, setActiveGameIdx] = useState(0);
  const [gameStarted, setGameStarted] = useState(false);
  const [completedGames, setCompletedGames] = useState<Set<string>>(
    () => new Set(getCompletedGameIdsForChapter(chapter.id))
  );
  const [gameFeedback, setGameFeedback] = useState("");
  const [gTens, setGTens] = useState(0);
  const [gOnes, setGOnes] = useState(0);
  const [matchLeft, setMatchLeft] = useState<number | null>(null);
  const [matchedPairs, setMatchedPairs] = useState<number[]>([]);
  const [factoryCubes, setFactoryCubes] = useState(0);
  const [factoryRods, setFactoryRods] = useState(0);
  const [memHidden, setMemHidden] = useState(false);
  const [challengeStep, setChallengeStep] = useState(0);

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
      setGTens(activeGameIdx === 5 ? 3 : 0);
      setGOnes(activeGameIdx === 5 ? 4 : 0);
      setMatchLeft(null);
      setMatchedPairs([]);
      setFactoryCubes(0);
      setFactoryRods(0);
      setMemHidden(false);
      setChallengeStep(0);
      speakNursery(`${activeGame.title.replace(/^\d+\.\s*/, "")}. ${activeGame.objective}`);
    }
  }, [section, activeGameIdx]);

  useEffect(() => {
    if (section === "playtime" && activeGameIdx === 8 && gameStarted && !memHidden) {
      const t = setTimeout(() => setMemHidden(true), 3500);
      return () => clearTimeout(t);
    }
  }, [section, activeGameIdx, gameStarted, memHidden]);

  useEffect(() => {
    if (section === "my_stars" && !savedChapterRef.current && (completedGames.size > 0 || plCompleted.size > 0)) {
      savedChapterRef.current = true;
      const total = Math.max(1, correctCount + incorrectCount);
      onCompleteChapter(Math.round((correctCount / total) * 100));
    }
  }, [section, completedGames.size, plCompleted.size, correctCount, incorrectCount, onCompleteChapter]);

  const handleBlockTap = (type: "tens" | "ones") => {
    playClick();
    speakNursery(type === "tens" ? "One tens rod has ten small cubes." : "One cube means one.");
  };

  // Play & Learn definitions
  const PL_ACTIVITIES = useMemo(
    () => [
      { title: "1. Build a Number", prompt: "Build 24 using 2 Tens rods and 4 Ones cubes!", hint: "2 Tens (20) + 4 Ones (4) = 24." },
      { title: "2. Count Tens & Ones", prompt: "Count the 3D blocks: 3 Tens rods and 5 Ones cubes. Which number is it?", hint: "30 + 5 = 35!", options: ["53", "35", "30"], answer: "35" },
      { title: "3. Match Number to Blocks", prompt: "Which block group matches 38?", hint: "38 has 3 tens and 8 ones.", options: ["3 Tens + 8 Ones", "8 Tens + 3 Ones", "3 Tens + 5 Ones"], answer: "3 Tens + 8 Ones" },
      { title: "4. Find Tens & Ones", prompt: "In the number 46, what is the value of the digit 4 in the tens place?", hint: "4 in the tens place means 4 tens = 40!", options: ["4", "40", "60"], answer: "40" },
      { title: "5. Complete the Number", prompt: "3 tens and ___ ones = 35. What is the missing number?", hint: "35 has 3 tens (30) and 5 ones!", options: ["3", "5", "30"], answer: "5" },
    ],
    []
  );
  const activePl = PL_ACTIVITIES[plIdx];

  // Determine 3D tens/ones for Discover
  const discTens =
    discoverTab === "count10" ? (bundledTen ? 1 : 0) :
    discoverTab === "meet_rod" ? 1 :
    discoverTab === "meet_ones" ? 0 :
    discoverTab === "tens_place" ? 4 :
    Math.floor(exploreNum / 10);

  const discOnes =
    discoverTab === "count10" ? (bundledTen ? 0 : count10Ones) :
    discoverTab === "meet_rod" ? 0 :
    discoverTab === "meet_ones" ? onesDemo :
    discoverTab === "tens_place" ? 6 :
    exploreNum % 10;

  return (
    <div className="max-w-5xl mx-auto px-3 sm:px-6 py-4 pb-16">
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <button
          onClick={() => {
            playClick();
            onBack();
          }}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white border border-violet-200 text-violet-800 font-semibold shadow-sm hover:bg-violet-50"
        >
          <ArrowLeft className="w-4 h-4" /> Back to UKG
        </button>

        <div className="text-center">
          <p className="text-xs font-bold uppercase tracking-wider text-violet-600">
            UKG Mathematics • Chapter 3
          </p>
          <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900">
            Place Value (Tens &amp; Ones)
          </h1>
        </div>

        <span className="px-3 py-1 rounded-full bg-violet-100 text-violet-800 text-xs font-bold">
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
                ? "bg-violet-600 text-white border-violet-600 shadow-md"
                : "bg-white text-slate-700 border-slate-200 hover:border-violet-300"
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
          className="bg-white rounded-3xl border border-violet-100 shadow-sm p-4 sm:p-6 space-y-4"
        >
          <div className="flex flex-wrap gap-2">
            {(
              [
                { id: "count10", label: "1. Count 10 Cubes" },
                { id: "meet_rod", label: "2. Meet Tens Rod" },
                { id: "meet_ones", label: "3. Meet Ones" },
                { id: "explore_2d", label: "4. Two-Digit Numbers" },
                { id: "tens_place", label: "5. Tens Place vs Ones Place" },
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
                    ? "bg-violet-600 text-white shadow"
                    : "bg-violet-50 text-violet-800 hover:bg-violet-100"
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          <PlaceValue3DCanvas
            tens={discTens}
            ones={discOnes}
            displayLabel={String(discTens * 10 + discOnes)}
            splitFirstRod={discoverTab === "meet_rod" && splitDemo}
            onBlockTap={handleBlockTap}
          />

          {/* Live Equation Banner */}
          <div className="bg-violet-50 rounded-2xl p-4 border border-violet-200 text-center space-y-1">
            <p className="text-lg sm:text-xl font-black text-violet-950">
              {discTens} Tens Rod{discTens === 1 ? "" : "s"} ({discTens * 10}) + {discOnes} Ones Cube{discOnes === 1 ? "" : "s"} ({discOnes}) ={" "}
              <span className="px-2.5 py-0.5 rounded-lg bg-white border border-violet-300">
                {discTens * 10 + discOnes}
              </span>
            </p>
            <p className="text-xs font-bold text-slate-600">
              {discTens * 10} + {discOnes} = {discTens * 10 + discOnes} ({numberToWords(discTens * 10 + discOnes)})
            </p>
          </div>

          {/* Tab-specific interactive controls */}
          {discoverTab === "count10" && (
            <div className="flex flex-wrap justify-center gap-3">
              <button
                disabled={bundledTen || count10Ones >= 10}
                onClick={() => {
                  playClick();
                  const next = count10Ones + 1;
                  setCount10Ones(next);
                  speakNursery(String(next));
                }}
                className="px-5 py-2.5 rounded-2xl bg-amber-500 hover:bg-amber-600 text-white font-extrabold text-sm disabled:opacity-40"
              >
                + Add 1 Cube ({count10Ones}/10)
              </button>
              <button
                disabled={count10Ones < 10 || bundledTen}
                onClick={() => {
                  playSuccess();
                  setBundledTen(true);
                  speakNursery("Ten ones make one ten!");
                }}
                className="px-5 py-2.5 rounded-2xl bg-violet-600 hover:bg-violet-700 text-white font-extrabold text-sm disabled:opacity-40"
              >
                Group 10 Cubes into 1 Tens Rod!
              </button>
              <button
                onClick={() => {
                  setCount10Ones(0);
                  setBundledTen(false);
                }}
                className="px-4 py-2.5 rounded-2xl bg-slate-100 font-bold text-sm"
              >
                Reset
              </button>
            </div>
          )}

          {discoverTab === "meet_rod" && (
            <div className="text-center">
              <button
                onClick={() => {
                  playClick();
                  setSplitDemo((s) => !s);
                  speakNursery(
                    !splitDemo
                      ? "Look! One tens rod separates into ten small cubes!"
                      : "Ten small cubes join together to form one tens rod!"
                  );
                }}
                className="px-6 py-3 rounded-2xl bg-violet-600 hover:bg-violet-700 text-white font-extrabold text-sm inline-flex items-center gap-2 shadow"
              >
                <SplitSquareVertical className="w-4 h-4" />
                {splitDemo ? "Join Back into 1 Tens Rod" : "Split Tens Rod into 10 Cubes"}
              </button>
            </div>
          )}

          {discoverTab === "meet_ones" && (
            <div className="flex justify-center gap-3">
              <button onClick={() => setOnesDemo((o) => Math.max(0, o - 1))} className="px-4 py-2.5 rounded-2xl bg-slate-200 font-bold">-1 Cube</button>
              <button onClick={() => setOnesDemo((o) => Math.min(9, o + 1))} className="px-5 py-2.5 rounded-2xl bg-amber-500 text-white font-extrabold">+1 Cube</button>
            </div>
          )}

          {discoverTab === "explore_2d" && (
            <div className="flex flex-wrap justify-center gap-2">
              {EXPLORE_NUMBERS.map((n) => (
                <button
                  key={n}
                  onClick={() => {
                    playClick();
                    setExploreNum(n);
                    const t = Math.floor(n / 10);
                    const o = n % 10;
                    speakNursery(`${n}. ${t} tens and ${o} ones. ${t * 10} plus ${o} equals ${n}.`);
                  }}
                  className={`px-3.5 py-2 rounded-xl font-black text-sm border-2 ${
                    exploreNum === n
                      ? "bg-violet-600 text-white border-violet-600 shadow"
                      : "bg-white text-slate-800 border-slate-200 hover:border-violet-400"
                  }`}
                >
                  {n}
                </button>
              ))}
            </div>
          )}

          {discoverTab === "tens_place" && (
            <div className="grid grid-cols-2 gap-3 max-w-md mx-auto text-center">
              <div className="p-4 rounded-2xl bg-violet-100 border-2 border-violet-300">
                <p className="text-xs font-black uppercase text-violet-700">Tens Place</p>
                <p className="text-4xl font-black text-violet-950">4</p>
                <p className="text-xs font-bold text-violet-800">4 Tens = 40</p>
              </div>
              <div className="p-4 rounded-2xl bg-amber-100 border-2 border-amber-300">
                <p className="text-xs font-black uppercase text-amber-700">Ones Place</p>
                <p className="text-4xl font-black text-amber-950">6</p>
                <p className="text-xs font-bold text-amber-800">6 Ones = 6</p>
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
          className="bg-white rounded-3xl border border-violet-100 shadow-sm p-4 sm:p-6 space-y-4"
        >
          <div className="flex flex-wrap gap-2">
            {PL_ACTIVITIES.map((a, i) => (
              <button
                key={a.title}
                onClick={() => {
                  playClick();
                  setPlIdx(i);
                  setPlFeedback("");
                  setPlShowHint(false);
                  setPlTens(0);
                  setPlOnes(0);
                  speakNursery(a.prompt);
                }}
                className={`px-3 py-1.5 rounded-full text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 ${
                  plIdx === i ? "bg-violet-600 text-white shadow" : "bg-slate-100 text-slate-700 hover:bg-violet-50"
                }`}
              >
                {plCompleted.has(i) && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-300" />}
                {a.title}
              </button>
            ))}
          </div>

          <div className="flex items-center justify-between gap-3 bg-indigo-50 rounded-2xl p-3.5 border border-indigo-100">
            <div>
              <p className="font-extrabold text-slate-900 text-sm sm:text-base">{activePl.prompt}</p>
              {plShowHint && <p className="text-xs sm:text-sm text-indigo-700 mt-1 font-semibold">Hint: {activePl.hint}</p>}
            </div>
            <div className="flex gap-2 shrink-0">
              <button
                onClick={() => {
                  playClick();
                  setPlShowHint(true);
                  setHintsUsed((h) => h + 1);
                  speakNursery(activePl.hint);
                }}
                className="p-2 rounded-full bg-amber-100 text-amber-800"
              >
                <Lightbulb className="w-4 h-4" />
              </button>
              <button onClick={() => speakNursery(activePl.prompt)} className="p-2 rounded-full bg-white text-indigo-700 border border-indigo-200">
                <Volume2 className="w-4 h-4" />
              </button>
            </div>
          </div>

          <PlaceValue3DCanvas
            tens={plIdx === 0 ? plTens : plIdx === 1 ? 3 : plIdx === 2 ? 3 : plIdx === 3 ? 4 : 3}
            ones={plIdx === 0 ? plOnes : plIdx === 1 ? 5 : plIdx === 2 ? 8 : plIdx === 3 ? 6 : 5}
            displayLabel={plIdx === 0 ? String(plTens * 10 + plOnes) : plIdx === 1 ? "?" : plIdx === 2 ? "38" : plIdx === 3 ? "46" : "35"}
            onBlockTap={handleBlockTap}
          />

          {plFeedback && (
            <div className="text-center font-bold text-sm sm:text-base text-violet-800 bg-violet-50 py-2 px-4 rounded-xl">
              {plFeedback}
            </div>
          )}

          {plIdx === 0 ? (
            <div className="flex flex-wrap items-center justify-center gap-3">
              <div className="flex items-center gap-2 bg-violet-50 px-3 py-2 rounded-2xl border border-violet-200">
                <span className="font-bold text-sm">Tens: {plTens}</span>
                <button onClick={() => setPlTens((t) => Math.max(0, t - 1))} className="p-1.5 rounded-lg bg-white border"><Minus className="w-4 h-4" /></button>
                <button onClick={() => setPlTens((t) => Math.min(9, t + 1))} className="p-1.5 rounded-lg bg-violet-600 text-white"><Plus className="w-4 h-4" /></button>
              </div>
              <div className="flex items-center gap-2 bg-amber-50 px-3 py-2 rounded-2xl border border-amber-200">
                <span className="font-bold text-sm">Ones: {plOnes}</span>
                <button onClick={() => setPlOnes((o) => Math.max(0, o - 1))} className="p-1.5 rounded-lg bg-white border"><Minus className="w-4 h-4" /></button>
                <button onClick={() => setPlOnes((o) => Math.min(9, o + 1))} className="p-1.5 rounded-lg bg-amber-500 text-white"><Plus className="w-4 h-4" /></button>
              </div>
              <button
                onClick={() => {
                  const val = plTens * 10 + plOnes;
                  if (val === 24) {
                    playSuccess();
                    setCorrectCount((c) => c + 1);
                    setPlCompleted((p) => new Set(p).add(0));
                    setPlFeedback("You made 24! 2 Tens (20) + 4 Ones (4) = 24!");
                    speakNursery("You made twenty-four!");
                  } else {
                    playError();
                    setIncorrectCount((c) => c + 1);
                    setPlFeedback(`You built ${val}. Try building 24!`);
                  }
                }}
                className="px-6 py-2.5 rounded-2xl bg-indigo-600 text-white font-extrabold text-sm shadow"
              >
                Check ({plTens * 10 + plOnes})
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {(activePl.options || []).map((opt) => (
                <button
                  key={opt}
                  onClick={() => {
                    if (opt === activePl.answer) {
                      playSuccess();
                      setCorrectCount((c) => c + 1);
                      setPlCompleted((p) => new Set(p).add(plIdx));
                      setPlFeedback(`Correct! ${opt} is right!`);
                      speakNursery("Correct! Well done!");
                    } else {
                      playError();
                      setIncorrectCount((c) => c + 1);
                      setPlFeedback("Try again or tap the hint bulb!");
                    }
                  }}
                  className="py-3.5 px-4 rounded-2xl bg-slate-100 hover:bg-violet-100 font-black text-lg text-slate-900 border-2 border-slate-200 hover:border-violet-400"
                >
                  {opt}
                </button>
              ))}
            </div>
          )}
        </motion.div>
      )}

      {/* ─── SECTION C: PLAYTIME (10 DISTINCT GAMES) ─────────────────────── */}
      {section === "playtime" && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-3xl border border-violet-100 shadow-sm p-4 sm:p-6 space-y-4"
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
                    ? "bg-violet-600 text-white border-violet-600 shadow"
                    : completedGames.has(g.id)
                    ? "bg-emerald-50 text-emerald-800 border-emerald-300"
                    : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-violet-50"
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
                  className="px-7 py-3 rounded-2xl bg-violet-600 hover:bg-violet-700 text-white font-black text-base inline-flex items-center gap-2 shadow-md"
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
                    setGTens(activeGameIdx === 5 ? 3 : 0);
                    setGOnes(activeGameIdx === 5 ? 4 : 0);
                    setMatchLeft(null);
                    setMatchedPairs([]);
                    setFactoryCubes(0);
                    setFactoryRods(0);
                    setMemHidden(false);
                    setChallengeStep(0);
                  }}
                  className="px-3 py-1.5 rounded-xl bg-white border border-amber-300 text-amber-900 text-xs font-bold inline-flex items-center gap-1"
                >
                  <RotateCcw className="w-3.5 h-3.5" /> Replay
                </button>
              </div>

              <PlaceValue3DCanvas
                tens={
                  activeGameIdx === 0 || activeGameIdx === 5 || activeGameIdx === 7 ? gTens :
                  activeGameIdx === 1 ? 5 :
                  activeGameIdx === 3 ? factoryRods :
                  activeGameIdx === 8 ? (memHidden ? gTens : 2) :
                  4
                }
                ones={
                  activeGameIdx === 0 || activeGameIdx === 5 || activeGameIdx === 7 ? gOnes :
                  activeGameIdx === 1 ? 4 :
                  activeGameIdx === 3 ? factoryCubes :
                  activeGameIdx === 8 ? (memHidden ? gOnes : 6) :
                  8
                }
                displayLabel={
                  activeGameIdx === 0 || activeGameIdx === 5 || activeGameIdx === 7 ? String(gTens * 10 + gOnes) :
                  activeGameIdx === 1 ? "?" :
                  activeGameIdx === 3 ? String(factoryRods * 10 + factoryCubes) :
                  activeGameIdx === 8 ? (memHidden ? String(gTens * 10 + gOnes) : "26") :
                  undefined
                }
                onBlockTap={handleBlockTap}
              />

              {gameFeedback && (
                <div className="text-center font-bold text-sm text-violet-800 bg-violet-50 py-2 px-4 rounded-xl">
                  {gameFeedback}
                </div>
              )}

              {/* Game 1 (Build 42), Game 6 (Missing Blocks -> 36), Game 8 (Train -> 52), Game 9 (Memory -> 26) */}
              {(activeGameIdx === 0 || activeGameIdx === 5 || activeGameIdx === 7 || (activeGameIdx === 8 && memHidden)) && (() => {
                const target = activeGameIdx === 0 ? 42 : activeGameIdx === 5 ? 36 : activeGameIdx === 7 ? 52 : 26;
                return (
                  <div className="flex flex-wrap items-center justify-center gap-3">
                    {activeGameIdx !== 5 && (
                      <>
                        <button onClick={() => setGTens((t) => Math.max(0, t - 1))} className="px-3 py-2 rounded-xl bg-slate-200 font-bold">-1 Ten</button>
                        <button onClick={() => setGTens((t) => Math.min(9, t + 1))} className="px-4 py-2 rounded-xl bg-violet-600 text-white font-bold">+1 Tens Rod ({gTens})</button>
                      </>
                    )}
                    <button onClick={() => setGOnes((o) => Math.max(0, o - 1))} className="px-3 py-2 rounded-xl bg-slate-200 font-bold">-1 One</button>
                    <button onClick={() => setGOnes((o) => Math.min(9, o + 1))} className="px-4 py-2 rounded-xl bg-amber-500 text-white font-bold">+1 Ones Cube ({gOnes})</button>
                    <button
                      onClick={() => {
                        const val = gTens * 10 + gOnes;
                        if (val === target) {
                          playSuccess();
                          setCorrectCount((c) => c + 1);
                          setGameFeedback(`Awesome! ${gTens * 10} + ${gOnes} = ${target}!`);
                          markGameComplete(activeGame.id);
                        } else {
                          playError();
                          setIncorrectCount((c) => c + 1);
                          setGameFeedback(`Current total is ${val}. Target is ${target}!`);
                        }
                      }}
                      className="px-5 py-2 rounded-xl bg-indigo-600 text-white font-extrabold"
                    >
                      Check ({gTens * 10 + gOnes})
                    </button>
                  </div>
                );
              })()}

              {activeGameIdx === 8 && !memHidden && (
                <p className="text-center font-black text-xl text-violet-800">Memorise: 26 = 2 Tens Rods + 6 Ones Cubes!</p>
              )}

              {/* Game 2: Block Counting (54) */}
              {activeGameIdx === 1 && (
                <div className="grid grid-cols-3 gap-3 max-w-md mx-auto">
                  {[45, 54, 50].map((n) => (
                    <button
                      key={n}
                      onClick={() => {
                        if (n === 54) {
                          playSuccess();
                          setCorrectCount((c) => c + 1);
                          setGameFeedback("Correct! 5 Tens + 4 Ones = 54!");
                          markGameComplete(activeGame.id);
                        } else {
                          playError();
                          setIncorrectCount((c) => c + 1);
                          setGameFeedback("Count 5 purple rods (50) + 4 yellow cubes (4)!");
                        }
                      }}
                      className="py-4 rounded-2xl bg-slate-100 hover:bg-violet-100 font-black text-2xl"
                    >
                      {n}
                    </button>
                  ))}
                </div>
              )}

              {/* Game 3: Matching Puzzle */}
              {activeGameIdx === 2 && (
                <div className="grid grid-cols-2 gap-4 max-w-lg mx-auto">
                  <div className="space-y-2">
                    {[23, 50, 67].map((n) => (
                      <button
                        key={n}
                        disabled={matchedPairs.includes(n)}
                        onClick={() => setMatchLeft(n)}
                        className={`w-full py-3 rounded-2xl font-black text-2xl border-2 ${
                          matchedPairs.includes(n) ? "bg-emerald-100 opacity-50" : matchLeft === n ? "bg-violet-600 text-white" : "bg-slate-100"
                        }`}
                      >
                        {n}
                      </button>
                    ))}
                  </div>
                  <div className="space-y-2">
                    {[
                      { n: 50, label: "5 Tens + 0 Ones" },
                      { n: 67, label: "6 Tens + 7 Ones" },
                      { n: 23, label: "2 Tens + 3 Ones" },
                    ].map((item) => (
                      <button
                        key={item.n}
                        disabled={matchedPairs.includes(item.n)}
                        onClick={() => {
                          if (matchLeft === null) return;
                          if (matchLeft === item.n) {
                            playSuccess();
                            setCorrectCount((c) => c + 1);
                            const next = [...matchedPairs, item.n];
                            setMatchedPairs(next);
                            setMatchLeft(null);
                            if (next.length === 3) {
                              setGameFeedback("All 3 pairs matched!");
                              markGameComplete(activeGame.id);
                            }
                          } else {
                            playError();
                            setIncorrectCount((c) => c + 1);
                            setGameFeedback("Check the tens and ones digits!");
                          }
                        }}
                        className="w-full py-3 rounded-2xl bg-amber-50 hover:bg-amber-100 font-extrabold text-sm border-2 border-amber-200 disabled:opacity-40"
                      >
                        {item.label}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Game 4: Tens Factory (10 cubes -> 1 rod) */}
              {activeGameIdx === 3 && (
                <div className="flex flex-wrap justify-center gap-3">
                  <button
                    disabled={factoryCubes >= 10 || factoryRods >= 1}
                    onClick={() => {
                      playClick();
                      setFactoryCubes((c) => c + 1);
                    }}
                    className="px-5 py-2.5 rounded-2xl bg-amber-500 text-white font-extrabold disabled:opacity-40"
                  >
                    +1 Cube ({factoryCubes}/10)
                  </button>
                  <button
                    disabled={factoryCubes < 10}
                    onClick={() => {
                      playSuccess();
                      setFactoryCubes(0);
                      setFactoryRods(1);
                      setCorrectCount((c) => c + 1);
                      setGameFeedback("10 Ones transformed into 1 Tens Rod!");
                      markGameComplete(activeGame.id);
                    }}
                    className="px-5 py-2.5 rounded-2xl bg-violet-600 text-white font-extrabold disabled:opacity-40"
                  >
                    Group into 1 Tens Rod!
                  </button>
                </div>
              )}

              {/* Game 5: Place Value Parking (48) */}
              {activeGameIdx === 4 && (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {["8 Tens + 4 Ones", "4 Tens + 8 Ones", "4 Tens + 0 Ones"].map((bay) => (
                    <button
                      key={bay}
                      onClick={() => {
                        if (bay === "4 Tens + 8 Ones") {
                          playSuccess();
                          setCorrectCount((c) => c + 1);
                          setGameFeedback("Car 48 parked safely in 4 Tens + 8 Ones!");
                          markGameComplete(activeGame.id);
                        } else {
                          playError();
                          setIncorrectCount((c) => c + 1);
                          setGameFeedback("48 has 4 tens and 8 ones!");
                        }
                      }}
                      className="py-4 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white font-black text-base"
                    >
                      Bay: {bay}
                    </button>
                  ))}
                </div>
              )}

              {/* Game 7: Number Detective (73) */}
              {activeGameIdx === 6 && (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {["3 Tens + 7 Ones", "7 Tens + 3 Ones", "7 Tens + 0 Ones"].map((opt) => (
                    <button
                      key={opt}
                      onClick={() => {
                        if (opt === "7 Tens + 3 Ones") {
                          playSuccess();
                          setCorrectCount((c) => c + 1);
                          setGameFeedback("Case solved! 73 = 7 Tens + 3 Ones!");
                          markGameComplete(activeGame.id);
                        } else {
                          playError();
                          setIncorrectCount((c) => c + 1);
                          setGameFeedback("Look at 73: 7 is in the tens place!");
                        }
                      }}
                      className="py-4 rounded-2xl bg-violet-100 hover:bg-violet-200 font-black text-base text-violet-950"
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              )}

              {/* Game 10: Mixed Place Value Challenge (3 steps) */}
              {activeGameIdx === 9 && (
                <div className="space-y-3 text-center">
                  {challengeStep === 0 && (
                    <>
                      <p className="font-extrabold text-base">Step 1/3: How many Tens are in 82?</p>
                      <div className="grid grid-cols-3 gap-3 max-w-md mx-auto">
                        {["2", "8", "80"].map((o) => (
                          <button
                            key={o}
                            onClick={() => {
                              if (o === "8") {
                                playSuccess();
                                setCorrectCount((c) => c + 1);
                                setChallengeStep(1);
                              } else {
                                playError();
                                setIncorrectCount((c) => c + 1);
                              }
                            }}
                            className="py-3.5 rounded-2xl bg-slate-100 hover:bg-violet-100 font-black text-xl"
                          >
                            {o}
                          </button>
                        ))}
                      </div>
                    </>
                  )}
                  {challengeStep === 1 && (
                    <>
                      <p className="font-extrabold text-base">Step 2/3: 50 + 7 = ?</p>
                      <div className="grid grid-cols-3 gap-3 max-w-md mx-auto">
                        {["57", "75", "507"].map((o) => (
                          <button
                            key={o}
                            onClick={() => {
                              if (o === "57") {
                                playSuccess();
                                setCorrectCount((c) => c + 1);
                                setChallengeStep(2);
                              } else {
                                playError();
                                setIncorrectCount((c) => c + 1);
                              }
                            }}
                            className="py-3.5 rounded-2xl bg-slate-100 hover:bg-violet-100 font-black text-xl"
                          >
                            {o}
                          </button>
                        ))}
                      </div>
                    </>
                  )}
                  {challengeStep >= 2 && (
                    <>
                      <p className="font-extrabold text-base">Step 3/3: 9 Tens + 0 Ones = ?</p>
                      <div className="grid grid-cols-3 gap-3 max-w-md mx-auto">
                        {["9", "19", "90"].map((o) => (
                          <button
                            key={o}
                            onClick={() => {
                              if (o === "90") {
                                playSuccess();
                                setCorrectCount((c) => c + 1);
                                setGameFeedback("Place Value Challenge complete!");
                                markGameComplete(activeGame.id);
                              } else {
                                playError();
                                setIncorrectCount((c) => c + 1);
                              }
                            }}
                            className="py-3.5 rounded-2xl bg-slate-100 hover:bg-violet-100 font-black text-xl"
                          >
                            {o}
                          </button>
                        ))}
                      </div>
                    </>
                  )}
                </div>
              )}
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
            chapterTitle="Place Value"
            badgeTitle="Place Value Master!"
            discoverExplored={discoverExplored}
            playLearnCompleted={plCompleted.size >= 3}
            gamesCompleted={completedGames.size}
            totalGames={PLAYTIME_GAMES.length}
            sessionAccuracy={sessionAccuracy}
            sessionStars={sessionStars}
            accentBgClass="bg-violet-600 hover:bg-violet-700"
            onReplay={() => {
              setSection("discover");
              setDiscoverTab("count10");
            }}
            onGoToPlaytime={() => setSection("playtime")}
            onNextChapter={onNextChapter}
          />
        );
      })()}
    </div>
  );
};
