/**
 * UKG Mathematics — Chapter 8: Measurement
 * Interactive 3D Measurement Lab (Length, Height, Balance Scale Weight, Transparent Capacity, Unit Blocks)
 * with 4 strictly separated sections + pre-game gate + per-game persistence.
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
  Droplets,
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
type DiscoverTab = "intro" | "length" | "height" | "weight" | "capacity" | "units" | "standard";

const MeasurementLab3DCanvas: React.FC<{
  mode: "length" | "height" | "weight" | "capacity";
  lengthA?: number;
  lengthB?: number;
  unitBlocks?: number;
  heightA?: number;
  heightB?: number;
  leftWeight?: number;
  rightWeight?: number;
  waterLevel?: number; // 0, 0.5, 1
}> = ({
  mode,
  lengthA = 5,
  lengthB = 3,
  unitBlocks = 0,
  heightA = 4,
  heightB = 2,
  leftWeight = 5,
  rightWeight = 1,
  waterLevel = 0.5,
}) => {
  const mountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;
    const w = container.clientWidth || 640;
    const h = container.clientHeight || 255;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0xf0f9ff);

    const camera = new THREE.PerspectiveCamera(42, w / h, 0.1, 100);
    camera.position.set(0, 2.8, 8.2);
    camera.lookAt(0, 0.2, 0);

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
      new THREE.MeshStandardMaterial({ color: 0xe0f2fe, roughness: 0.9 })
    );
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = -1.1;
    floor.receiveShadow = true;
    scene.add(floor);

    if (mode === "length") {
      // Aligned starting line at x = -3.0
      const startLine = new THREE.Mesh(
        new THREE.BoxGeometry(0.08, 0.1, 3.2),
        new THREE.MeshStandardMaterial({ color: 0x0284c7 })
      );
      startLine.position.set(-3.0, -1.04, 0);
      scene.add(startLine);

      // Object A (Pencil / Bar) aligned at x = -3.0
      const lenA = lengthA * 0.9;
      const barA = new THREE.Mesh(
        new THREE.BoxGeometry(lenA, 0.36, 0.36),
        new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.35 })
      );
      barA.position.set(-3.0 + lenA / 2, -0.7, -0.5);
      barA.castShadow = true;
      scene.add(barA);

      if (unitBlocks > 0) {
        // Equal-sized end-to-end 3D unit blocks (zero gaps/overlaps)
        for (let i = 0; i < Math.min(unitBlocks, 8); i++) {
          const blk = new THREE.Mesh(
            new THREE.BoxGeometry(0.86, 0.38, 0.38),
            new THREE.MeshStandardMaterial({ color: i % 2 === 0 ? 0x0ea5e9 : 0x38bdf8, roughness: 0.3 })
          );
          blk.position.set(-3.0 + 0.45 + i * 0.9, -0.7, 0.45);
          blk.castShadow = true;
          scene.add(blk);
        }
      } else {
        // Second comparison object B aligned at x = -3.0
        const lenB = lengthB * 0.9;
        const barB = new THREE.Mesh(
          new THREE.BoxGeometry(lenB, 0.36, 0.36),
          new THREE.MeshStandardMaterial({ color: 0x10b981, roughness: 0.35 })
        );
        barB.position.set(-3.0 + lenB / 2, -0.7, 0.55);
        barB.castShadow = true;
        scene.add(barB);
      }
    } else if (mode === "height") {
      // Two towers standing on the exact same baseline y = -1.1
      const hA = heightA * 0.6;
      const towerA = new THREE.Mesh(
        new THREE.BoxGeometry(1.1, hA, 1.1),
        new THREE.MeshStandardMaterial({ color: 0x0ea5e9, roughness: 0.35 })
      );
      towerA.position.set(-1.6, -1.1 + hA / 2, 0);
      towerA.castShadow = true;
      scene.add(towerA);

      const hB = heightB * 0.6;
      const towerB = new THREE.Mesh(
        new THREE.BoxGeometry(1.1, hB, 1.1),
        new THREE.MeshStandardMaterial({ color: 0x10b981, roughness: 0.35 })
      );
      towerB.position.set(1.6, -1.1 + hB / 2, 0);
      towerB.castShadow = true;
      scene.add(towerB);
    } else if (mode === "weight") {
      // Balance scale stand + tilting beam
      const stand = new THREE.Mesh(
        new THREE.CylinderGeometry(0.14, 0.25, 2.0, 14),
        new THREE.MeshStandardMaterial({ color: 0x475569, metalness: 0.4, roughness: 0.4 })
      );
      stand.position.set(0, -0.1, 0);
      scene.add(stand);

      const beamGroup = new THREE.Group();
      beamGroup.position.set(0, 0.9, 0);
      const tilt = leftWeight > rightWeight ? 0.26 : leftWeight < rightWeight ? -0.26 : 0;
      beamGroup.rotation.z = tilt;

      const beam = new THREE.Mesh(
        new THREE.BoxGeometry(5.0, 0.16, 0.25),
        new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.35 })
      );
      beamGroup.add(beam);

      // Left pan + heavy/light object
      const leftPan = new THREE.Mesh(
        new THREE.CylinderGeometry(0.75, 0.65, 0.12, 20),
        new THREE.MeshStandardMaterial({ color: 0x94a3b8 })
      );
      leftPan.position.set(-2.2, -0.55, 0);
      beamGroup.add(leftPan);
      const leftObj = new THREE.Mesh(
        new THREE.SphereGeometry(0.42, 20, 20),
        new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.6 })
      );
      leftObj.position.set(-2.2, -0.1, 0);
      beamGroup.add(leftObj);

      // Right pan + object
      const rightPan = new THREE.Mesh(
        new THREE.CylinderGeometry(0.75, 0.65, 0.12, 20),
        new THREE.MeshStandardMaterial({ color: 0x94a3b8 })
      );
      rightPan.position.set(2.2, -0.55, 0);
      beamGroup.add(rightPan);
      const rightObj = new THREE.Mesh(
        new THREE.SphereGeometry(0.35, 20, 20),
        new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.3 })
      );
      rightObj.position.set(2.2, -0.15, 0);
      beamGroup.add(rightObj);

      scene.add(beamGroup);
    } else if (mode === "capacity") {
      // Transparent glass container + clearly visible blue water level
      const glass = new THREE.Mesh(
        new THREE.CylinderGeometry(1.2, 1.1, 2.4, 28),
        new THREE.MeshStandardMaterial({
          color: 0xffffff,
          transparent: true,
          opacity: 0.28,
          roughness: 0.1,
        })
      );
      glass.position.set(0, 0.12, 0);
      scene.add(glass);

      if (waterLevel > 0.01) {
        const wh = 2.2 * Math.min(1, waterLevel);
        const water = new THREE.Mesh(
          new THREE.CylinderGeometry(1.06, 1.0, wh, 28),
          new THREE.MeshStandardMaterial({ color: 0x0ea5e9, roughness: 0.2, transparent: true, opacity: 0.82 })
        );
        water.position.set(0, -1.0 + wh / 2, 0);
        scene.add(water);
      }
    }

    let animId = 0;
    const loop = () => {
      animId = requestAnimationFrame(loop);
      renderer.render(scene, camera);
    };
    loop();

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
  }, [mode, lengthA, lengthB, unitBlocks, heightA, heightB, leftWeight, rightWeight, waterLevel]);

  return (
    <div
      ref={mountRef}
      className="w-full h-[230px] sm:h-[255px] rounded-2xl overflow-hidden border-2 border-sky-200 shadow-inner bg-sky-50"
    />
  );
};

const PLAYTIME_GAMES = [
  { id: "ukg8-g1-length-race", title: "1. Length Race", objective: "Order the objects from Shortest to Longest!", howTo: "Tap Short, then Medium, then Long!" },
  { id: "ukg8-g2-tower", title: "2. Height Tower Builder", objective: "Build the green tower to match the blue tower's height of 4!", howTo: "Tap +1 Floor until the green tower reaches height 4!" },
  { id: "ukg8-g3-weight", title: "3. Heavy or Light Detective", objective: "Look at the balance scale! Which side is HEAVIER?", howTo: "Remember: the heavier side tips DOWN!" },
  { id: "ukg8-g4-tank", title: "4. Fill the Water Tank", objective: "Pour water to make the container FULL (100%)!", howTo: "Tap Pour Water until the tank is completely full!" },
  { id: "ukg8-g5-train", title: "5. Measurement Train", objective: "Arrange train carriages from Shortest (2) to Longest (6)!", howTo: "Tap 2, then 4, then 6!" },
  { id: "ukg8-g6-blocks", title: "6. Block Measurement", objective: "Place 6 equal unit blocks to measure the long bar!", howTo: "Tap +1 Unit Block until all 6 blocks line up!" },
  { id: "ukg8-g7-grocery", title: "7. Grocery Weight Game", objective: "Which fruit is heavier on the scale: Watermelon or Apple?", howTo: "Choose the heavier fruit!" },
  { id: "ukg8-g8-water", title: "8. Water Delivery", objective: "Fill the container to HALF-FULL (50%)!", howTo: "Tap Set Half-Full (50%) to deliver the exact amount!" },
  { id: "ukg8-g9-memory", title: "9. Measurement Memory", objective: "Match Length, Weight, and Capacity to their units!", howTo: "Flip cards to match Length↔cm, Weight↔kg, Capacity↔Litre!" },
  { id: "ukg8-g10-everyday", title: "10. Everyday Measurement", objective: "Which standard unit do we use to measure milk?", howTo: "Choose between Centimetre, Kilogram, or Litre!" },
] as const;

export const UkgCh8MeasurementPlayer: React.FC<Props> = ({
  chapter,
  onBack,
  onCompleteChapter,
  onNextChapter,
}) => {
  const [section, setSection] = useState<SectionId>("discover");

  // Discover state
  const [discoverTab, setDiscoverTab] = useState<DiscoverTab>("length");
  const [discWater, setDiscWater] = useState(0.5);
  const [discBlocks, setDiscBlocks] = useState(5);
  const [discoverExplored, setDiscoverExplored] = useState(false);

  // Play & Learn state
  const [plIdx, setPlIdx] = useState(0);
  const [plBlocks, setPlBlocks] = useState(0);
  const [plCompleted, setPlCompleted] = useState<Set<number>>(() => new Set());
  const [plFeedback, setPlFeedback] = useState("");

  // Playtime state
  const [activeGameIdx, setActiveGameIdx] = useState(0);
  const [gameStarted, setGameStarted] = useState(false);
  const [completedGames, setCompletedGames] = useState<Set<string>>(
    () => new Set(getCompletedGameIdsForChapter(chapter.id))
  );
  const [gameFeedback, setGameFeedback] = useState("");
  const [orderPicked, setOrderPicked] = useState<string[]>([]);
  const [towerH, setTowerH] = useState(1);
  const [tankLevel, setTankLevel] = useState(0);
  const [gBlocks, setGBlocks] = useState(0);
  const [memFlipped, setMemFlipped] = useState<number[]>([]);
  const [memSolved, setMemSolved] = useState<string[]>([]);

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
      setOrderPicked([]);
      setTowerH(1);
      setTankLevel(0);
      setGBlocks(0);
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
      { id: 0, pair: "L", label: "Length" },
      { id: 1, pair: "W", label: "Kilogram (kg)" },
      { id: 2, pair: "C", label: "Capacity" },
      { id: 3, pair: "L", label: "Centimetre (cm)" },
      { id: 4, pair: "C", label: "Litre (L)" },
      { id: 5, pair: "W", label: "Weight" },
    ],
    []
  );

  const handleMemTap = (idx: number) => {
    const c = MEMORY_CARDS[idx];
    if (memSolved.includes(c.pair) || memFlipped.includes(idx) || memFlipped.length === 2) return;
    playClick();
    const next = [...memFlipped, idx];
    setMemFlipped(next);
    if (next.length === 2) {
      const a = MEMORY_CARDS[next[0]];
      const b = MEMORY_CARDS[next[1]];
      if (a.pair === b.pair) {
        playSuccess();
        setCorrectCount((x) => x + 1);
        const solvedNext = [...memSolved, a.pair];
        setMemSolved(solvedNext);
        setMemFlipped([]);
        if (solvedNext.length === 3) {
          setGameFeedback("All 3 measurement pairs matched!");
          markGameComplete(activeGame.id);
        }
      } else {
        playError();
        setIncorrectCount((x) => x + 1);
        setTimeout(() => setMemFlipped([]), 750);
      }
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-3 sm:px-6 py-4 pb-16">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <button
          onClick={() => { playClick(); onBack(); }}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white border border-sky-200 text-sky-800 font-semibold shadow-sm hover:bg-sky-50"
        >
          <ArrowLeft className="w-4 h-4" /> Back to UKG
        </button>
        <div className="text-center">
          <p className="text-xs font-bold uppercase tracking-wider text-sky-600">UKG Mathematics • Chapter 8</p>
          <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900">Measurement</h1>
        </div>
        <span className="px-3 py-1 rounded-full bg-sky-100 text-sky-800 text-xs font-bold">
          {completedGames.size}/10 Games Completed
        </span>
      </div>

      {/* 4-Section Nav */}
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
            onClick={() => { playClick(); setSection(tab.id); }}
            className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-2xl font-bold text-sm transition border-2 ${
              section === tab.id ? "bg-sky-600 text-white border-sky-600 shadow-md" : "bg-white text-slate-700 border-slate-200 hover:border-sky-300"
            }`}
          >
            {tab.icon}
            {tab.label}
          </button>
        ))}
      </div>

      {/* ─── SECTION A: DISCOVER ─────────────────────────────────────────── */}
      {section === "discover" && (
        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="bg-white rounded-3xl border border-sky-100 shadow-sm p-4 sm:p-6 space-y-4">
          <div className="flex flex-wrap gap-1.5">
            {(
              [
                { id: "length", label: "1. Long & Short" },
                { id: "height", label: "2. Tall & Short" },
                { id: "weight", label: "3. Heavy & Light" },
                { id: "capacity", label: "4. Full & Empty" },
                { id: "units", label: "5. Unit Blocks" },
                { id: "standard", label: "6. Standard Units" },
              ] as const
            ).map((t) => (
              <button
                key={t.id}
                onClick={() => { playClick(); setDiscoverTab(t.id); setDiscoverExplored(true); }}
                className={`px-3 py-1.5 rounded-full text-xs font-bold transition ${
                  discoverTab === t.id ? "bg-sky-600 text-white shadow" : "bg-sky-50 text-sky-800 hover:bg-sky-100"
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          {discoverTab === "standard" ? (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {[
                { title: "Length: cm & m", desc: "Centimetres (cm) for pencils, Metres (m) for rooms!" },
                { title: "Weight: kg", desc: "Kilograms (kg) for fruits, rice bags, and backpacks!" },
                { title: "Capacity: Litre (L)", desc: "Litres (L) for water bottles, milk, and juice!" },
              ].map((u) => (
                <button
                  key={u.title}
                  onClick={() => speakNursery(`${u.title}. ${u.desc}`)}
                  className="p-5 rounded-2xl bg-sky-50 hover:bg-sky-100 border border-sky-200 text-left space-y-1"
                >
                  <p className="font-black text-lg text-sky-900">{u.title}</p>
                  <p className="text-sm font-medium text-slate-700">{u.desc}</p>
                </button>
              ))}
            </div>
          ) : (
            <>
              <MeasurementLab3DCanvas
                mode={discoverTab === "units" ? "length" : discoverTab === "intro" ? "length" : discoverTab}
                lengthA={5}
                lengthB={3}
                unitBlocks={discoverTab === "units" ? discBlocks : 0}
                heightA={4}
                heightB={2}
                leftWeight={5}
                rightWeight={1}
                waterLevel={discWater}
              />

              {discoverTab === "capacity" && (
                <div className="flex justify-center gap-2.5">
                  {[
                    { label: "Empty (0%)", val: 0 },
                    { label: "Half-Full (50%)", val: 0.5 },
                    { label: "Full (100%)", val: 1 },
                  ].map((c) => (
                    <button
                      key={c.label}
                      onClick={() => { playClick(); setDiscWater(c.val); speakNursery(`The container is ${c.label.split(" ")[0]}!`); }}
                      className={`px-4 py-2 rounded-xl font-bold text-sm ${discWater === c.val ? "bg-sky-600 text-white" : "bg-sky-100 text-sky-900"}`}
                    >
                      {c.label}
                    </button>
                  ))}
                </div>
              )}

              {discoverTab === "units" && (
                <div className="flex justify-center items-center gap-3">
                  <button onClick={() => setDiscBlocks((b) => Math.max(1, b - 1))} className="px-4 py-2 rounded-xl bg-slate-200 font-bold">-1 Block</button>
                  <span className="font-black text-sky-900">{discBlocks} Equal Blocks</span>
                  <button onClick={() => setDiscBlocks((b) => Math.min(7, b + 1))} className="px-4 py-2 rounded-xl bg-sky-600 text-white font-bold">+1 Block</button>
                </div>
              )}
            </>
          )}
        </motion.div>
      )}

      {/* ─── SECTION B: PLAY & LEARN ─────────────────────────────────────── */}
      {section === "play_learn" && (
        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="bg-white rounded-3xl border border-sky-100 shadow-sm p-4 sm:p-6 space-y-4">
          <div className="flex flex-wrap gap-2">
            {["1. Length", "2. Height", "3. Balance Scale", "4. Capacity", "5. Measure Blocks"].map((label, i) => (
              <button
                key={label}
                onClick={() => { playClick(); setPlIdx(i); setPlBlocks(0); setPlFeedback(""); }}
                className={`px-3 py-1.5 rounded-full text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 ${
                  plIdx === i ? "bg-sky-600 text-white shadow" : "bg-slate-100 text-slate-700"
                }`}
              >
                {plCompleted.has(i) && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-300" />}
                {label}
              </button>
            ))}
          </div>

          <MeasurementLab3DCanvas
            mode={plIdx === 0 || plIdx === 4 ? "length" : plIdx === 1 ? "height" : plIdx === 2 ? "weight" : "capacity"}
            lengthA={5}
            lengthB={3}
            unitBlocks={plIdx === 4 ? plBlocks : 0}
            heightA={4}
            heightB={2}
            leftWeight={5}
            rightWeight={1}
            waterLevel={0.5}
          />

          {plFeedback && <div className="text-center font-bold text-sm text-sky-800 bg-sky-50 py-2 px-4 rounded-xl">{plFeedback}</div>}

          {plIdx === 4 ? (
            <div className="text-center space-y-2">
              <p className="font-extrabold text-sm">Place equal unit blocks to match the yellow bar (Length = 5 blocks)!</p>
              <button
                onClick={() => {
                  playClick();
                  const next = Math.min(5, plBlocks + 1);
                  setPlBlocks(next);
                  if (next === 5) {
                    playSuccess();
                    setCorrectCount((c) => c + 1);
                    setPlCompleted((p) => new Set(p).add(4));
                    setPlFeedback("Exact match! The bar is 5 unit blocks long!");
                  }
                }}
                className="px-6 py-3 rounded-2xl bg-sky-600 text-white font-extrabold shadow"
              >
                + Add Unit Block ({plBlocks}/5)
              </button>
            </div>
          ) : (() => {
            const qMap: Record<number, { prompt: string; opts: string[]; ans: string }> = {
              0: { prompt: "Which bar is LONGER?", opts: ["Yellow Bar", "Green Bar"], ans: "Yellow Bar" },
              1: { prompt: "Which tower is TALLER?", opts: ["Blue Tower", "Green Tower"], ans: "Blue Tower" },
              2: { prompt: "The left pan tipped DOWN. Which side is HEAVIER?", opts: ["Left Side", "Right Side"], ans: "Left Side" },
              3: { prompt: "Look at the blue water level. Is the container Full, Half-Full, or Empty?", opts: ["Empty", "Half-Full", "Full"], ans: "Half-Full" },
            };
            const q = qMap[plIdx];
            return (
              <div className="space-y-3 text-center">
                <p className="font-extrabold text-base">{q.prompt}</p>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 max-w-lg mx-auto">
                  {q.opts.map((opt) => (
                    <button
                      key={opt}
                      onClick={() => {
                        if (opt === q.ans) {
                          playSuccess();
                          setCorrectCount((c) => c + 1);
                          setPlCompleted((p) => new Set(p).add(plIdx));
                          setPlFeedback(`Correct! ${opt}!`);
                        } else {
                          playError();
                          setIncorrectCount((c) => c + 1);
                          setPlFeedback("Look closely at the 3D lab and try again!");
                        }
                      }}
                      className="py-3.5 rounded-2xl bg-slate-100 hover:bg-sky-100 font-black text-base"
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              </div>
            );
          })()}
        </motion.div>
      )}

      {/* ─── SECTION C: PLAYTIME (10 DISTINCT GAMES) ─────────────────────── */}
      {section === "playtime" && (
        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="bg-white rounded-3xl border border-sky-100 shadow-sm p-4 sm:p-6 space-y-4">
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
            {PLAYTIME_GAMES.map((g, i) => (
              <button
                key={g.id}
                onClick={() => { playClick(); setActiveGameIdx(i); }}
                className={`p-2 rounded-xl text-left text-xs font-bold border transition flex items-center gap-1.5 ${
                  i === activeGameIdx ? "bg-sky-600 text-white border-sky-600 shadow" : completedGames.has(g.id) ? "bg-emerald-50 text-emerald-800 border-emerald-300" : "bg-slate-50 text-slate-700 border-slate-200"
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
                <button onClick={() => speakNursery(`${activeGame.objective} ${activeGame.howTo}`)} className="px-4 py-2.5 rounded-2xl bg-white border border-amber-300 text-amber-900 font-bold text-sm inline-flex items-center gap-1.5">
                  <Volume2 className="w-4 h-4" /> Hear Instructions
                </button>
                <button onClick={() => { playClick(); setGameStarted(true); }} className="px-7 py-3 rounded-2xl bg-sky-600 hover:bg-sky-700 text-white font-black text-base inline-flex items-center gap-2 shadow-md">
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
                <button onClick={() => { setGameFeedback(""); setOrderPicked([]); setTowerH(1); setTankLevel(0); setGBlocks(0); setMemFlipped([]); setMemSolved([]); }} className="px-3 py-1.5 rounded-xl bg-white border border-amber-300 text-amber-900 text-xs font-bold inline-flex items-center gap-1">
                  <RotateCcw className="w-3.5 h-3.5" /> Replay
                </button>
              </div>

              {activeGameIdx !== 8 && (
                <MeasurementLab3DCanvas
                  mode={
                    activeGameIdx === 1 ? "height" :
                    activeGameIdx === 2 || activeGameIdx === 6 ? "weight" :
                    activeGameIdx === 3 || activeGameIdx === 7 || activeGameIdx === 9 ? "capacity" :
                    "length"
                  }
                  lengthA={6}
                  unitBlocks={activeGameIdx === 5 ? gBlocks : 0}
                  heightA={4}
                  heightB={towerH}
                  leftWeight={5}
                  rightWeight={1}
                  waterLevel={tankLevel}
                />
              )}

              {gameFeedback && <div className="text-center font-bold text-sm text-sky-800 bg-sky-50 py-2 px-4 rounded-xl">{gameFeedback}</div>}

              {/* G1 & G5: Ordering Shortest -> Longest */}
              {(activeGameIdx === 0 || activeGameIdx === 4) && (() => {
                const items = activeGameIdx === 0 ? ["Long", "Short", "Medium"] : ["6 units", "2 units", "4 units"];
                const sorted = activeGameIdx === 0 ? ["Short", "Medium", "Long"] : ["2 units", "4 units", "6 units"];
                return (
                  <div className="grid grid-cols-3 gap-3 max-w-md mx-auto">
                    {items.map((it) => (
                      <button
                        key={it}
                        disabled={orderPicked.includes(it)}
                        onClick={() => {
                          const exp = sorted[orderPicked.length];
                          if (it === exp) {
                            playSuccess();
                            setCorrectCount((c) => c + 1);
                            const next = [...orderPicked, it];
                            setOrderPicked(next);
                            if (next.length === 3) {
                              setGameFeedback("Perfect shortest-to-longest order!");
                              markGameComplete(activeGame.id);
                            }
                          } else {
                            playError();
                            setIncorrectCount((c) => c + 1);
                            setGameFeedback(`Pick ${exp} next!`);
                          }
                        }}
                        className="py-3.5 rounded-2xl bg-slate-100 hover:bg-sky-100 font-black disabled:opacity-40"
                      >
                        {it}
                      </button>
                    ))}
                  </div>
                );
              })()}

              {/* G2: Height Tower Builder (match 4) */}
              {activeGameIdx === 1 && (
                <div className="text-center">
                  <button
                    onClick={() => {
                      playClick();
                      const next = Math.min(4, towerH + 1);
                      setTowerH(next);
                      if (next === 4) {
                        playSuccess();
                        setCorrectCount((c) => c + 1);
                        setGameFeedback("Both towers match at height 4!");
                        markGameComplete(activeGame.id);
                      }
                    }}
                    className="px-6 py-3 rounded-2xl bg-sky-600 text-white font-extrabold inline-flex items-center gap-2 shadow"
                  >
                    <Plus className="w-4 h-4" /> Add Floor ({towerH}/4)
                  </button>
                </div>
              )}

              {/* G4: Fill Tank to Full (100%) */}
              {activeGameIdx === 3 && (
                <div className="text-center">
                  <button
                    onClick={() => {
                      playClick();
                      const next = Math.min(1, Number((tankLevel + 0.5).toFixed(1)));
                      setTankLevel(next);
                      if (next === 1) {
                        playSuccess();
                        setCorrectCount((c) => c + 1);
                        setGameFeedback("Tank is FULL (100%)!");
                        markGameComplete(activeGame.id);
                      }
                    }}
                    className="px-6 py-3 rounded-2xl bg-sky-600 text-white font-extrabold inline-flex items-center gap-2 shadow"
                  >
                    <Droplets className="w-4 h-4" /> Pour Water ({Math.round(tankLevel * 100)}%)
                  </button>
                </div>
              )}

              {/* G6: Block Measurement (6 blocks) */}
              {activeGameIdx === 5 && (
                <div className="text-center">
                  <button
                    onClick={() => {
                      playClick();
                      const next = Math.min(6, gBlocks + 1);
                      setGBlocks(next);
                      if (next === 6) {
                        playSuccess();
                        setCorrectCount((c) => c + 1);
                        setGameFeedback("Measured accurately: 6 unit blocks!");
                        markGameComplete(activeGame.id);
                      }
                    }}
                    className="px-6 py-3 rounded-2xl bg-sky-600 text-white font-extrabold shadow"
                  >
                    + Add Unit Block ({gBlocks}/6)
                  </button>
                </div>
              )}

              {/* G8: Water Delivery (Half-Full 50%) */}
              {activeGameIdx === 7 && (
                <div className="flex justify-center gap-3">
                  {[
                    { label: "Empty (0%)", v: 0 },
                    { label: "Half-Full (50%)", v: 0.5 },
                    { label: "Full (100%)", v: 1 },
                  ].map((o) => (
                    <button
                      key={o.label}
                      onClick={() => {
                        setTankLevel(o.v);
                        if (o.v === 0.5) {
                          playSuccess();
                          setCorrectCount((c) => c + 1);
                          setGameFeedback("Delivered exact Half-Full (50%) container!");
                          markGameComplete(activeGame.id);
                        } else {
                          playError();
                          setIncorrectCount((c) => c + 1);
                          setGameFeedback("We need Half-Full (50%)!");
                        }
                      }}
                      className="px-4 py-3 rounded-2xl bg-sky-100 hover:bg-sky-200 font-black text-sm"
                    >
                      {o.label}
                    </button>
                  ))}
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
                        onClick={() => handleMemTap(idx)}
                        className={`h-20 rounded-2xl font-black text-sm border-2 ${
                          memSolved.includes(card.pair) ? "bg-emerald-100 border-emerald-400" : shown ? "bg-white border-sky-400" : "bg-sky-600 text-white"
                        }`}
                      >
                        {shown ? card.label : "?"}
                      </button>
                    );
                  })}
                </div>
              )}

              {/* G3 (Weight), G7 (Grocery), G10 (Everyday) */}
              {(activeGameIdx === 2 || activeGameIdx === 6 || activeGameIdx === 9) && (() => {
                const map: Record<number, { opts: string[]; ans: string }> = {
                  2: { opts: ["Left Side (Down)", "Right Side (Up)"], ans: "Left Side (Down)" },
                  6: { opts: ["Watermelon", "Apple"], ans: "Watermelon" },
                  9: { opts: ["Centimetre (cm)", "Kilogram (kg)", "Litre (L)"], ans: "Litre (L)" },
                };
                const cfg = map[activeGameIdx];
                return (
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 max-w-lg mx-auto">
                    {cfg.opts.map((opt) => (
                      <button
                        key={opt}
                        onClick={() => {
                          if (opt === cfg.ans) {
                            playSuccess();
                            setCorrectCount((c) => c + 1);
                            setGameFeedback(`Correct! ${opt}!`);
                            markGameComplete(activeGame.id);
                          } else {
                            playError();
                            setIncorrectCount((c) => c + 1);
                            setGameFeedback("Try again!");
                          }
                        }}
                        className="py-4 rounded-2xl bg-slate-100 hover:bg-sky-100 font-black text-base"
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
            chapterTitle="Measurement"
            badgeTitle="Measurement Pro!"
            discoverExplored={discoverExplored}
            playLearnCompleted={plCompleted.size >= 3}
            gamesCompleted={completedGames.size}
            totalGames={PLAYTIME_GAMES.length}
            sessionAccuracy={sessionAccuracy}
            sessionStars={sessionStars}
            accentBgClass="bg-sky-600 hover:bg-sky-700"
            onReplay={() => { setSection("discover"); setDiscoverTab("length"); }}
            onGoToPlaytime={() => setSection("playtime")}
            onNextChapter={onNextChapter}
          />
        );
      })()}
    </div>
  );
};
