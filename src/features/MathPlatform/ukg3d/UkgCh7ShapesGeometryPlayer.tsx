/**
 * UKG Mathematics — Chapter 7: Shapes and Geometry
 * Interactive 2D (flat) & 3D (solid, rotatable) Geometry World with 4 strictly separated sections:
 *   1. Discover — 2D, More 2D, 3D, Sides & Corners, Faces/Edges/Vertices, Real-World, 2D vs 3D
 *   2. Play & Learn — 5 guided geometry activities
 *   3. Playtime — 10 distinct shape games with pre-game gate & per-game persistence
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
type DiscoverTab = "2d" | "more_2d" | "3d" | "sides" | "faces" | "around" | "compare";

type ShapeKey =
  | "circle"
  | "square"
  | "rectangle"
  | "triangle"
  | "pentagon"
  | "hexagon"
  | "diamond"
  | "cube"
  | "cuboid"
  | "sphere"
  | "cone"
  | "cylinder";

interface ShapeInfo {
  key: ShapeKey;
  name: string;
  dim: "2D" | "3D";
  color: number;
  propsText: string;
  example: string;
}

const SHAPES: Record<ShapeKey, ShapeInfo> = {
  circle: { key: "circle", name: "Circle", dim: "2D", color: 0xef4444, propsText: "0 straight sides • 0 corners (round!)", example: "Wall Clock" },
  square: { key: "square", name: "Square", dim: "2D", color: 0x3b82f6, propsText: "4 equal sides • 4 corners", example: "Chess Board" },
  rectangle: { key: "rectangle", name: "Rectangle", dim: "2D", color: 0x10b981, propsText: "4 sides (opposite equal) • 4 corners", example: "Story Book" },
  triangle: { key: "triangle", name: "Triangle", dim: "2D", color: 0xf59e0b, propsText: "3 sides • 3 corners", example: "Pizza Slice" },
  pentagon: { key: "pentagon", name: "Pentagon", dim: "2D", color: 0x8b5cf6, propsText: "5 sides • 5 corners", example: "House Sign" },
  hexagon: { key: "hexagon", name: "Hexagon", dim: "2D", color: 0xec4899, propsText: "6 sides • 6 corners", example: "Honeycomb" },
  diamond: { key: "diamond", name: "Diamond", dim: "2D", color: 0x06b6d4, propsText: "4 equal sides • 4 corners", example: "Flying Kite" },
  cube: { key: "cube", name: "Cube", dim: "3D", color: 0x6366f1, propsText: "6 flat square faces • 12 edges • 8 vertices", example: "Dice / Gift Box" },
  cuboid: { key: "cuboid", name: "Cuboid", dim: "3D", color: 0x0ea5e9, propsText: "6 rectangular faces • 12 edges • 8 vertices", example: "Shoe Box" },
  sphere: { key: "sphere", name: "Sphere", dim: "3D", color: 0xf43f5e, propsText: "1 curved face • 0 edges • 0 vertices", example: "Football" },
  cone: { key: "cone", name: "Cone", dim: "3D", color: 0xf97316, propsText: "1 flat circle face + 1 curved face • 1 vertex", example: "Ice-Cream Cone" },
  cylinder: { key: "cylinder", name: "Cylinder", dim: "3D", color: 0x14b8a6, propsText: "2 flat circle faces + 1 curved face • 2 edges", example: "Tin Can" },
};

function buildGeometryMesh(key: ShapeKey): THREE.Mesh {
  const info = SHAPES[key];
  const mat = new THREE.MeshStandardMaterial({ color: info.color, roughness: 0.3, metalness: 0.08 });
  let geo: THREE.BufferGeometry;
  switch (key) {
    case "circle":
      geo = new THREE.CylinderGeometry(1.15, 1.15, 0.08, 40);
      geo.rotateX(Math.PI / 2);
      break;
    case "square":
      geo = new THREE.BoxGeometry(1.9, 1.9, 0.08);
      break;
    case "rectangle":
      geo = new THREE.BoxGeometry(2.6, 1.5, 0.08);
      break;
    case "triangle":
      geo = new THREE.CylinderGeometry(1.3, 1.3, 0.08, 3);
      geo.rotateX(Math.PI / 2);
      break;
    case "pentagon":
      geo = new THREE.CylinderGeometry(1.25, 1.25, 0.08, 5);
      geo.rotateX(Math.PI / 2);
      break;
    case "hexagon":
      geo = new THREE.CylinderGeometry(1.25, 1.25, 0.08, 6);
      geo.rotateX(Math.PI / 2);
      break;
    case "diamond":
      geo = new THREE.BoxGeometry(1.55, 1.55, 0.08);
      geo.rotateZ(Math.PI / 4);
      break;
    case "cube":
      geo = new THREE.BoxGeometry(1.7, 1.7, 1.7);
      break;
    case "cuboid":
      geo = new THREE.BoxGeometry(2.4, 1.35, 1.35);
      break;
    case "sphere":
      geo = new THREE.SphereGeometry(1.15, 32, 32);
      break;
    case "cone":
      geo = new THREE.ConeGeometry(1.1, 2.0, 28);
      break;
    case "cylinder":
      geo = new THREE.CylinderGeometry(0.95, 0.95, 1.95, 28);
      break;
  }
  const m = new THREE.Mesh(geo, mat);
  m.castShadow = true;
  return m;
}

const ShapesGeometry3DCanvas: React.FC<{
  shapeKey: ShapeKey;
  compareWith?: ShapeKey | null;
}> = ({ shapeKey, compareWith = null }) => {
  const mountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;
    const w = container.clientWidth || 640;
    const h = container.clientHeight || 260;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0xeef2ff);

    const camera = new THREE.PerspectiveCamera(42, w / h, 0.1, 100);
    camera.position.set(0, 1.5, 6.2);
    camera.lookAt(0, 0, 0);

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(w, h);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    container.innerHTML = "";
    container.appendChild(renderer.domElement);

    scene.add(new THREE.AmbientLight(0xffffff, 0.85));
    const dir = new THREE.DirectionalLight(0xffffff, 1.15);
    dir.position.set(5, 8, 6);
    dir.castShadow = true;
    scene.add(dir);

    const primary = buildGeometryMesh(shapeKey);
    if (compareWith) {
      primary.position.set(-2.0, 0, 0);
      const secondary = buildGeometryMesh(compareWith);
      secondary.position.set(2.0, 0, 0);
      scene.add(secondary);
    }
    scene.add(primary);

    // Drag to rotate 3D shapes
    let dragging = false;
    let lastX = 0;
    const onDown = (e: PointerEvent) => { dragging = true; lastX = e.clientX; };
    const onMove = (e: PointerEvent) => {
      if (!dragging) return;
      const dx = e.clientX - lastX;
      lastX = e.clientX;
      primary.rotation.y += dx * 0.015;
    };
    const onUp = () => { dragging = false; };
    renderer.domElement.addEventListener("pointerdown", onDown);
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);

    let animId = 0;
    const loop = () => {
      animId = requestAnimationFrame(loop);
      if (!dragging && SHAPES[shapeKey].dim === "3D") {
        primary.rotation.y += 0.01;
      }
      renderer.render(scene, camera);
    };
    loop();

    const onResize = () => {
      if (!container) return;
      const nw = container.clientWidth || 640;
      const nh = container.clientHeight || 260;
      camera.aspect = nw / nh;
      camera.updateProjectionMatrix();
      renderer.setSize(nw, nh);
    };
    window.addEventListener("resize", onResize);
    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      renderer.domElement.removeEventListener("pointerdown", onDown);
      renderer.dispose();
    };
  }, [shapeKey, compareWith]);

  return (
    <div
      ref={mountRef}
      className="w-full h-[235px] sm:h-[260px] rounded-2xl overflow-hidden border-2 border-indigo-200 shadow-inner bg-indigo-50 cursor-grab active:cursor-grabbing"
    />
  );
};

const PLAYTIME_GAMES = [
  { id: "ukg7-g1-treasure", title: "1. Shape Treasure Hunt", objective: "Find the Hexagon (6 sides) hidden among the shapes!", howTo: "Look for the 6-sided shape and tap Hexagon!" },
  { id: "ukg7-g2-factory", title: "2. Shape Sorting Factory", objective: "Sort 3 shapes into Flat (2D) or Solid (3D)!", howTo: "Check if the shape is flat or solid and tap the right bin!" },
  { id: "ukg7-g3-puzzle", title: "3. Shape Puzzle Builder", objective: "Add 3 sides to build a complete Triangle!", howTo: "Tap Add Side three times to complete the Triangle!" },
  { id: "ukg7-g4-robot", title: "4. Shape Robot", objective: "Build a robot: Circle head, Square body, Rectangle legs!", howTo: "Pick the matching shape for each robot part!" },
  { id: "ukg7-g5-explorer", title: "5. 3D Shape Explorer", objective: "Rotate the 3D solid shape and identify what it is!", howTo: "Drag the 3D shape to inspect its rectangular faces, then name it!" },
  { id: "ukg7-g6-memory", title: "6. Shape Matching Memory", objective: "Flip cards to match identical shape pairs!", howTo: "Find all 3 matching shape pairs!" },
  { id: "ukg7-g7-train", title: "7. Shape Train", objective: "Complete the shape train: Circle → Square → Triangle → ?", howTo: "Tap the shape that continues the train sequence!" },
  { id: "ukg7-g8-detective", title: "8. Everyday Shape Detective", objective: "Which everyday object has the shape of a Cylinder?", howTo: "Think about which object has 2 flat circular ends and a curved side!" },
  { id: "ukg7-g9-sides", title: "9. Sides & Corners Challenge", objective: "How many sides does a Hexagon have?", howTo: "Count the sides of the Hexagon and tap the number!" },
  { id: "ukg7-g10-adventure", title: "10. 2D and 3D Adventure", objective: "Send the Cone into the correct 2D or 3D portal!", howTo: "Decide whether a Cone is Flat (2D) or Solid (3D)!" },
] as const;

export const UkgCh7ShapesGeometryPlayer: React.FC<Props> = ({
  chapter,
  onBack,
  onCompleteChapter,
  onNextChapter,
}) => {
  const [section, setSection] = useState<SectionId>("discover");

  // Discover state
  const [discoverTab, setDiscoverTab] = useState<DiscoverTab>("2d");
  const [selectedShape, setSelectedShape] = useState<ShapeKey>("circle");
  const [discoverExplored, setDiscoverExplored] = useState(false);

  // Play & Learn state
  const [plIdx, setPlIdx] = useState(0);
  const [plCompleted, setPlCompleted] = useState<Set<number>>(() => new Set());
  const [plFeedback, setPlFeedback] = useState("");

  // Playtime state
  const [activeGameIdx, setActiveGameIdx] = useState(0);
  const [gameStarted, setGameStarted] = useState(false);
  const [completedGames, setCompletedGames] = useState<Set<string>>(
    () => new Set(getCompletedGameIdsForChapter(chapter.id))
  );
  const [gameFeedback, setGameFeedback] = useState("");
  const [sortStep, setSortStep] = useState(0);
  const [triSides, setTriSides] = useState(0);
  const [robotStep, setRobotStep] = useState(0);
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
      setSortStep(0);
      setTriSides(0);
      setRobotStep(0);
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
      { id: 0, pair: "Hexagon", label: "Hexagon" },
      { id: 1, pair: "Sphere", label: "Sphere" },
      { id: 2, pair: "Cylinder", label: "Cylinder" },
      { id: 3, pair: "Hexagon", label: "Hexagon" },
      { id: 4, pair: "Cylinder", label: "Cylinder" },
      { id: 5, pair: "Sphere", label: "Sphere" },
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
          setGameFeedback("All 3 shape pairs matched!");
          markGameComplete(activeGame.id);
        }
      } else {
        playError();
        setIncorrectCount((x) => x + 1);
        setTimeout(() => setMemFlipped([]), 750);
      }
    }
  };

  const PL_LIST = [
    { title: "1. Shape ID", shape: "hexagon" as ShapeKey, prompt: "Which shape has 6 sides?", options: ["Pentagon", "Hexagon", "Square"], answer: "Hexagon" },
    { title: "2. Sides & Corners", shape: "pentagon" as ShapeKey, prompt: "How many sides does a Pentagon have?", options: ["4", "5", "6"], answer: "5" },
    { title: "3. Explore 3D", shape: "cylinder" as ShapeKey, prompt: "Rotate this 3D object. What shape is it?", options: ["Cone", "Cylinder", "Cube"], answer: "Cylinder" },
    { title: "4. Match Real Object", shape: "cone" as ShapeKey, prompt: "An ice-cream cone has which 3D shape?", options: ["Sphere", "Cone", "Cuboid"], answer: "Cone" },
    { title: "5. 2D or 3D?", shape: "sphere" as ShapeKey, prompt: "Is a Sphere a Flat 2D shape or a Solid 3D shape?", options: ["Flat (2D)", "Solid (3D)"], answer: "Solid (3D)" },
  ];

  const activeInfo = SHAPES[selectedShape];

  return (
    <div className="max-w-5xl mx-auto px-3 sm:px-6 py-4 pb-16">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <button
          onClick={() => { playClick(); onBack(); }}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white border border-indigo-200 text-indigo-800 font-semibold shadow-sm hover:bg-indigo-50"
        >
          <ArrowLeft className="w-4 h-4" /> Back to UKG
        </button>
        <div className="text-center">
          <p className="text-xs font-bold uppercase tracking-wider text-indigo-600">UKG Mathematics • Chapter 7</p>
          <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900">Shapes and Geometry</h1>
        </div>
        <span className="px-3 py-1 rounded-full bg-indigo-100 text-indigo-800 text-xs font-bold">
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
              section === tab.id ? "bg-indigo-600 text-white border-indigo-600 shadow-md" : "bg-white text-slate-700 border-slate-200 hover:border-indigo-300"
            }`}
          >
            {tab.icon}
            {tab.label}
          </button>
        ))}
      </div>

      {/* ─── SECTION A: DISCOVER ─────────────────────────────────────────── */}
      {section === "discover" && (
        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="bg-white rounded-3xl border border-indigo-100 shadow-sm p-4 sm:p-6 space-y-4">
          <div className="flex flex-wrap gap-1.5">
            {(
              [
                { id: "2d", label: "1. 2D Shapes", def: "circle" as ShapeKey },
                { id: "more_2d", label: "2. More 2D", def: "hexagon" as ShapeKey },
                { id: "3d", label: "3. 3D Shapes", def: "cube" as ShapeKey },
                { id: "sides", label: "4. Sides & Corners", def: "triangle" as ShapeKey },
                { id: "faces", label: "5. Faces & Edges", def: "cube" as ShapeKey },
                { id: "around", label: "6. Around Us", def: "cone" as ShapeKey },
                { id: "compare", label: "7. 2D vs 3D", def: "circle" as ShapeKey },
              ] as const
            ).map((t) => (
              <button
                key={t.id}
                onClick={() => {
                  playClick();
                  setDiscoverTab(t.id);
                  setSelectedShape(t.def);
                  setDiscoverExplored(true);
                }}
                className={`px-3 py-1.5 rounded-full text-xs font-bold transition ${
                  discoverTab === t.id ? "bg-indigo-600 text-white shadow" : "bg-indigo-50 text-indigo-800 hover:bg-indigo-100"
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          <ShapesGeometry3DCanvas
            shapeKey={selectedShape}
            compareWith={discoverTab === "compare" ? "sphere" : null}
          />

          <div className="bg-indigo-50 rounded-2xl p-4 border border-indigo-200 flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-xl font-black text-indigo-950">
                {discoverTab === "compare" ? "Flat Circle (2D) vs Solid Sphere (3D)" : `${activeInfo.name} (${activeInfo.dim})`}
              </p>
              <p className="text-sm font-bold text-indigo-800">
                {discoverTab === "compare"
                  ? "A 2D Circle is flat like a drawing; a 3D Sphere is solid like a ball!"
                  : `${activeInfo.propsText} • Real-life example: ${activeInfo.example}`}
              </p>
            </div>
            <button
              onClick={() =>
                speakNursery(
                  discoverTab === "compare"
                    ? "A circle is a flat 2D shape, while a sphere is a solid 3D shape like a ball."
                    : `${activeInfo.name}. ${activeInfo.propsText}. Like a ${activeInfo.example}.`
                )
              }
              className="px-4 py-2 rounded-xl bg-indigo-600 text-white font-bold text-sm inline-flex items-center gap-1.5"
            >
              <Volume2 className="w-4 h-4" /> Hear
            </button>
          </div>

          {discoverTab !== "compare" && (
            <div className="flex flex-wrap justify-center gap-2">
              {(discoverTab === "2d" || discoverTab === "sides"
                ? (["circle", "square", "rectangle", "triangle"] as ShapeKey[])
                : discoverTab === "more_2d"
                ? (["pentagon", "hexagon", "diamond"] as ShapeKey[])
                : (["cube", "cuboid", "sphere", "cone", "cylinder"] as ShapeKey[])
              ).map((k) => (
                <button
                  key={k}
                  onClick={() => {
                    playClick();
                    setSelectedShape(k);
                    speakNursery(`${SHAPES[k].name}. ${SHAPES[k].propsText}.`);
                  }}
                  className={`px-4 py-2 rounded-xl font-bold text-sm border-2 ${
                    selectedShape === k ? "bg-indigo-600 text-white border-indigo-600" : "bg-white text-slate-800 border-slate-200 hover:border-indigo-400"
                  }`}
                >
                  {SHAPES[k].name}
                </button>
              ))}
            </div>
          )}
        </motion.div>
      )}

      {/* ─── SECTION B: PLAY & LEARN ─────────────────────────────────────── */}
      {section === "play_learn" && (
        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="bg-white rounded-3xl border border-indigo-100 shadow-sm p-4 sm:p-6 space-y-4">
          <div className="flex flex-wrap gap-2">
            {PL_LIST.map((p, i) => (
              <button
                key={p.title}
                onClick={() => { playClick(); setPlIdx(i); setPlFeedback(""); speakNursery(p.prompt); }}
                className={`px-3 py-1.5 rounded-full text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 ${
                  plIdx === i ? "bg-indigo-600 text-white shadow" : "bg-slate-100 text-slate-700"
                }`}
              >
                {plCompleted.has(i) && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-300" />}
                {p.title}
              </button>
            ))}
          </div>

          <ShapesGeometry3DCanvas shapeKey={PL_LIST[plIdx].shape} />

          <p className="text-center font-extrabold text-base text-slate-900">{PL_LIST[plIdx].prompt}</p>
          {plFeedback && <div className="text-center font-bold text-sm text-indigo-800 bg-indigo-50 py-2 px-4 rounded-xl">{plFeedback}</div>}

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 max-w-xl mx-auto">
            {PL_LIST[plIdx].options.map((opt) => (
              <button
                key={opt}
                onClick={() => {
                  if (opt === PL_LIST[plIdx].answer) {
                    playSuccess();
                    setCorrectCount((c) => c + 1);
                    setPlCompleted((p) => new Set(p).add(plIdx));
                    setPlFeedback(`Correct! ${opt}!`);
                  } else {
                    playError();
                    setIncorrectCount((c) => c + 1);
                    setPlFeedback("Look closely at the shape and try again!");
                  }
                }}
                className="py-3.5 rounded-2xl bg-slate-100 hover:bg-indigo-100 font-black text-lg"
              >
                {opt}
              </button>
            ))}
          </div>
        </motion.div>
      )}

      {/* ─── SECTION C: PLAYTIME (10 DISTINCT GAMES) ─────────────────────── */}
      {section === "playtime" && (
        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="bg-white rounded-3xl border border-indigo-100 shadow-sm p-4 sm:p-6 space-y-4">
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
            {PLAYTIME_GAMES.map((g, i) => (
              <button
                key={g.id}
                onClick={() => { playClick(); setActiveGameIdx(i); }}
                className={`p-2 rounded-xl text-left text-xs font-bold border transition flex items-center gap-1.5 ${
                  i === activeGameIdx ? "bg-indigo-600 text-white border-indigo-600 shadow" : completedGames.has(g.id) ? "bg-emerald-50 text-emerald-800 border-emerald-300" : "bg-slate-50 text-slate-700 border-slate-200"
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
                <button onClick={() => { playClick(); setGameStarted(true); }} className="px-7 py-3 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white font-black text-base inline-flex items-center gap-2 shadow-md">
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
                <button onClick={() => { setGameFeedback(""); setSortStep(0); setTriSides(0); setRobotStep(0); setMemFlipped([]); setMemSolved([]); }} className="px-3 py-1.5 rounded-xl bg-white border border-amber-300 text-amber-900 text-xs font-bold inline-flex items-center gap-1">
                  <RotateCcw className="w-3.5 h-3.5" /> Replay
                </button>
              </div>

              {activeGameIdx !== 5 && (
                <ShapesGeometry3DCanvas
                  shapeKey={
                    activeGameIdx === 0 ? "hexagon" :
                    activeGameIdx === 1 ? (["circle", "cube", "triangle"] as ShapeKey[])[Math.min(2, sortStep)] :
                    activeGameIdx === 2 ? "triangle" :
                    activeGameIdx === 3 ? (["circle", "square", "rectangle"] as ShapeKey[])[Math.min(2, robotStep)] :
                    activeGameIdx === 4 ? "cuboid" :
                    activeGameIdx === 6 ? "circle" :
                    activeGameIdx === 7 ? "cylinder" :
                    activeGameIdx === 8 ? "hexagon" :
                    "cone"
                  }
                />
              )}

              {gameFeedback && <div className="text-center font-bold text-sm text-indigo-800 bg-indigo-50 py-2 px-4 rounded-xl">{gameFeedback}</div>}

              {/* G2: Sort 3 items into 2D vs 3D */}
              {activeGameIdx === 1 && (() => {
                const items: { k: ShapeKey; dim: "2D" | "3D" }[] = [
                  { k: "circle", dim: "2D" },
                  { k: "cube", dim: "3D" },
                  { k: "triangle", dim: "2D" },
                ];
                const cur = items[Math.min(2, sortStep)];
                return (
                  <div className="grid grid-cols-2 gap-3 max-w-md mx-auto">
                    {(["2D", "3D"] as const).map((d) => (
                      <button
                        key={d}
                        onClick={() => {
                          if (d === cur.dim) {
                            playSuccess();
                            setCorrectCount((c) => c + 1);
                            if (sortStep + 1 >= 3) {
                              setGameFeedback("All 3 shapes sorted into 2D & 3D!");
                              markGameComplete(activeGame.id);
                            } else {
                              setSortStep((s) => s + 1);
                              setGameFeedback(`Great! ${SHAPES[cur.k].name} is ${d}!`);
                            }
                          } else {
                            playError();
                            setIncorrectCount((c) => c + 1);
                            setGameFeedback(`Check if ${SHAPES[cur.k].name} is Flat (2D) or Solid (3D)!`);
                          }
                        }}
                        className="py-4 rounded-2xl bg-indigo-600 text-white font-black text-base"
                      >
                        {d === "2D" ? "Flat (2D)" : "Solid (3D)"}
                      </button>
                    ))}
                  </div>
                );
              })()}

              {/* G3: Build Triangle (3 sides) */}
              {activeGameIdx === 2 && (
                <div className="text-center">
                  <button
                    onClick={() => {
                      playClick();
                      const next = Math.min(3, triSides + 1);
                      setTriSides(next);
                      if (next === 3) {
                        playSuccess();
                        setCorrectCount((c) => c + 1);
                        setGameFeedback("Triangle built with 3 sides and 3 corners!");
                        markGameComplete(activeGame.id);
                      }
                    }}
                    className="px-6 py-3 rounded-2xl bg-indigo-600 text-white font-extrabold shadow"
                  >
                    + Add Side ({triSides}/3)
                  </button>
                </div>
              )}

              {/* G4: Shape Robot (Circle -> Square -> Rectangle) */}
              {activeGameIdx === 3 && (() => {
                const steps = [
                  { part: "Robot Head", ans: "Circle" },
                  { part: "Robot Body", ans: "Square" },
                  { part: "Robot Legs", ans: "Rectangle" },
                ];
                const cur = steps[Math.min(2, robotStep)];
                return (
                  <div className="space-y-2 text-center">
                    <p className="font-extrabold text-sm">Pick the shape for: {cur.part} ({robotStep + 1}/3)</p>
                    <div className="grid grid-cols-3 gap-2.5 max-w-md mx-auto">
                      {["Circle", "Square", "Rectangle"].map((opt) => (
                        <button
                          key={opt}
                          onClick={() => {
                            if (opt === cur.ans) {
                              playSuccess();
                              setCorrectCount((c) => c + 1);
                              if (robotStep + 1 >= 3) {
                                setGameFeedback("Shape Robot assembled!");
                                markGameComplete(activeGame.id);
                              } else {
                                setRobotStep((s) => s + 1);
                              }
                            } else {
                              playError();
                              setIncorrectCount((c) => c + 1);
                            }
                          }}
                          className="py-3.5 rounded-2xl bg-slate-100 hover:bg-indigo-100 font-black"
                        >
                          {opt}
                        </button>
                      ))}
                    </div>
                  </div>
                );
              })()}

              {/* G6: Memory Match */}
              {activeGameIdx === 5 && (
                <div className="grid grid-cols-3 gap-3 max-w-md mx-auto">
                  {MEMORY_CARDS.map((card, idx) => {
                    const shown = memFlipped.includes(idx) || memSolved.includes(card.pair);
                    return (
                      <button
                        key={card.id}
                        onClick={() => handleMemTap(idx)}
                        className={`h-20 rounded-2xl font-black text-base border-2 ${
                          memSolved.includes(card.pair) ? "bg-emerald-100 border-emerald-400" : shown ? "bg-white border-indigo-400" : "bg-indigo-600 text-white"
                        }`}
                      >
                        {shown ? card.label : "?"}
                      </button>
                    );
                  })}
                </div>
              )}

              {/* G1, G5, G7, G8, G9, G10 */}
              {(activeGameIdx === 0 || activeGameIdx === 4 || activeGameIdx === 6 || activeGameIdx === 7 || activeGameIdx === 8 || activeGameIdx === 9) && (() => {
                const map: Record<number, { opts: string[]; ans: string }> = {
                  0: { opts: ["Triangle", "Hexagon", "Square", "Circle"], ans: "Hexagon" },
                  4: { opts: ["Sphere", "Cuboid", "Cone"], ans: "Cuboid" },
                  6: { opts: ["Circle", "Hexagon", "Diamond"], ans: "Circle" },
                  7: { opts: ["Tin Can", "Pizza Slice", "Football"], ans: "Tin Can" },
                  8: { opts: ["4", "5", "6"], ans: "6" },
                  9: { opts: ["Flat (2D)", "Solid (3D)"], ans: "Solid (3D)" },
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
                        className="py-4 rounded-2xl bg-slate-100 hover:bg-indigo-100 font-black text-lg"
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
            chapterTitle="Shapes and Geometry"
            badgeTitle="Geometry Explorer!"
            discoverExplored={discoverExplored}
            playLearnCompleted={plCompleted.size >= 3}
            gamesCompleted={completedGames.size}
            totalGames={PLAYTIME_GAMES.length}
            sessionAccuracy={sessionAccuracy}
            sessionStars={sessionStars}
            accentBgClass="bg-indigo-600 hover:bg-indigo-700"
            onReplay={() => { setSection("discover"); setDiscoverTab("2d"); }}
            onGoToPlaytime={() => setSection("playtime")}
            onNextChapter={onNextChapter}
          />
        );
      })()}
    </div>
  );
};
