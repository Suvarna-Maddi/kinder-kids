import React, { useEffect, useRef, useState, useCallback } from "react";
import * as THREE from "three";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  Volume2,
  VolumeX,
  ChevronRight,
  Sparkles,
  RotateCw,
  Paintbrush,
} from "lucide-react";
import { playClick, playPop, playSuccess, playError } from "@/lib/sounds";
import { cancelSpeech } from "@/lib/tts";
import type { ChapterDefinition } from "../types";
import { NurseryGuidanceBanner } from "../nursery3d/NurseryGuidanceBanner";
import { speakNursery, announceMyStars } from "../nursery3d/nurseryVoiceScripts";
import { LkgMyStarsPanel } from "./LkgMyStarsPanel";
import { getCompletedGameIdsForChapter, recordGameCompletion } from "../mathProgress";
import {
  logActivityAttempt,
  recordAssessmentCompletion,
} from "../analytics/mathAnalyticsStore";

type SectionId = "discover" | "play_learn" | "playtime" | "my_stars";
type ShapeKind =
  | "circle"
  | "square"
  | "triangle"
  | "rectangle"
  | "oval"
  | "star"
  | "heart"
  | "sphere"
  | "cube"
  | "cuboid"
  | "cylinder"
  | "cone";

const SECTIONS: Array<{ id: SectionId; label: string }> = [
  { id: "discover", label: "1. Discover" },
  { id: "play_learn", label: "2. Play & Learn" },
  { id: "playtime", label: "3. Playtime" },
  { id: "my_stars", label: "4. My Stars" },
];

const SHAPE_INFO: Record<
  ShapeKind,
  { name: string; dim: "2D" | "3D"; sides: string; realWorld: string; color: number }
> = {
  circle: { name: "Circle", dim: "2D", sides: "0 straight sides, 0 corners", realWorld: "Wall Clock", color: 0xef4444 },
  square: { name: "Square", dim: "2D", sides: "4 equal sides, 4 corners", realWorld: "Window Pane", color: 0x3b82f6 },
  triangle: { name: "Triangle", dim: "2D", sides: "3 sides, 3 corners", realWorld: "Pizza Slice", color: 0x22c55e },
  rectangle: { name: "Rectangle", dim: "2D", sides: "4 sides (2 long, 2 short), 4 corners", realWorld: "Classroom Door", color: 0xf59e0b },
  oval: { name: "Oval", dim: "2D", sides: "Curved round shape, 0 corners", realWorld: "Egg", color: 0xa855f7 },
  star: { name: "Star", dim: "2D", sides: "5 points", realWorld: "Gold Star Badge", color: 0xeab308 },
  heart: { name: "Heart", dim: "2D", sides: "Curved heart shape", realWorld: "Greeting Card", color: 0xec4899 },
  sphere: { name: "Sphere", dim: "3D", sides: "Round solid 3D shape", realWorld: "Football / Ball", color: 0x0ea5e9 },
  cube: { name: "Cube", dim: "3D", sides: "6 equal square faces", realWorld: "Game Dice", color: 0x6366f1 },
  cuboid: { name: "Cuboid", dim: "3D", sides: "6 rectangular faces", realWorld: "Storybook / Box", color: 0x10b981 },
  cylinder: { name: "Cylinder", dim: "3D", sides: "2 circular ends + curved surface", realWorld: "Juice Can", color: 0xf97316 },
  cone: { name: "Cone", dim: "3D", sides: "Circular base + pointed top", realWorld: "Ice Cream Cone", color: 0xf43f5e },
};

// ---- ACCURATE 3D SHAPE BUILDER ----
function createAccurateShapeMesh(kind: ShapeKind): THREE.Group {
  const g = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({
    color: SHAPE_INFO[kind].color,
    roughness: 0.28,
    metalness: 0.1,
  });

  if (kind === "circle") {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.95, 0.14, 36), mat);
    m.rotation.x = Math.PI / 2;
    m.castShadow = true;
    g.add(m);
  } else if (kind === "square") {
    const m = new THREE.Mesh(new THREE.BoxGeometry(1.5, 1.5, 0.14), mat);
    m.castShadow = true;
    g.add(m);
  } else if (kind === "rectangle") {
    const m = new THREE.Mesh(new THREE.BoxGeometry(2.1, 1.25, 0.14), mat);
    m.castShadow = true;
    g.add(m);
  } else if (kind === "oval") {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.95, 0.14, 36), mat);
    m.rotation.x = Math.PI / 2;
    m.scale.set(1.25, 1, 0.78);
    m.castShadow = true;
    g.add(m);
  } else if (kind === "triangle") {
    const shape = new THREE.Shape();
    shape.moveTo(0, 0.95);
    shape.lineTo(-0.95, -0.75);
    shape.lineTo(0.95, -0.75);
    shape.closePath();
    const m = new THREE.Mesh(new THREE.ExtrudeGeometry(shape, { depth: 0.14, bevelEnabled: false }), mat);
    m.position.z = -0.07;
    m.castShadow = true;
    g.add(m);
  } else if (kind === "star") {
    const shape = new THREE.Shape();
    for (let i = 0; i < 10; i++) {
      const r = i % 2 === 0 ? 0.98 : 0.44;
      const a = (i * Math.PI) / 5 - Math.PI / 2;
      const x = Math.cos(a) * r;
      const y = -Math.sin(a) * r;
      if (i === 0) shape.moveTo(x, y);
      else shape.lineTo(x, y);
    }
    shape.closePath();
    const m = new THREE.Mesh(new THREE.ExtrudeGeometry(shape, { depth: 0.14, bevelEnabled: false }), mat);
    m.position.z = -0.07;
    m.castShadow = true;
    g.add(m);
  } else if (kind === "heart") {
    const shape = new THREE.Shape();
    shape.moveTo(0, -0.65);
    shape.bezierCurveTo(0.9, -0.1, 0.95, 0.75, 0.42, 0.75);
    shape.bezierCurveTo(0.15, 0.75, 0, 0.45, 0, 0.35);
    shape.bezierCurveTo(0, 0.45, -0.15, 0.75, -0.42, 0.75);
    shape.bezierCurveTo(-0.95, 0.75, -0.9, -0.1, 0, -0.65);
    const m = new THREE.Mesh(new THREE.ExtrudeGeometry(shape, { depth: 0.14, bevelEnabled: false }), mat);
    m.position.z = -0.07;
    m.castShadow = true;
    g.add(m);
  } else if (kind === "sphere") {
    const m = new THREE.Mesh(new THREE.SphereGeometry(0.92, 32, 32), mat);
    m.castShadow = true;
    g.add(m);
  } else if (kind === "cube") {
    const m = new THREE.Mesh(new THREE.BoxGeometry(1.35, 1.35, 1.35), mat);
    m.castShadow = true;
    g.add(m);
  } else if (kind === "cuboid") {
    const m = new THREE.Mesh(new THREE.BoxGeometry(1.95, 1.1, 1.15), mat);
    m.castShadow = true;
    g.add(m);
  } else if (kind === "cylinder") {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.7, 1.55, 32), mat);
    m.castShadow = true;
    g.add(m);
  } else {
    const m = new THREE.Mesh(new THREE.ConeGeometry(0.82, 1.65, 32), mat);
    m.castShadow = true;
    g.add(m);
  }

  g.position.y = 1.25;
  return g;
}

// ---- 3D SHAPE DISCOVERY WORLD CANVAS ----
const ShapesWorld3DCanvas: React.FC<{
  shapes: ShapeKind[];
  spinAngle?: number;
  highlighted?: ShapeKind | null;
  onTapShape?: (kind: ShapeKind) => void;
}> = ({ shapes, spinAngle = 0, highlighted = null, onTapShape }) => {
  const mountRef = useRef<HTMLDivElement>(null);
  const stateRef = useRef({ spinAngle, highlighted, onTapShape });
  stateRef.current = { spinAngle, highlighted, onTapShape };

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const w = container.clientWidth || 720;
    const h = container.clientHeight || 300;
    const asp = w / h;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0xeef2ff);

    const z = asp < 1.35 ? 9.6 * (1.35 / Math.max(0.75, asp)) : 8.2;
    const camera = new THREE.PerspectiveCamera(40, asp, 0.1, 80);
    camera.position.set(0, 2.5, z);
    camera.lookAt(0, 1.1, 0);

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(w, h);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(renderer.domElement);

    scene.add(new THREE.HemisphereLight(0xffffff, 0xc7d2fe, 0.92));
    const sun = new THREE.DirectionalLight(0xfffbeb, 1.25);
    sun.position.set(6, 12, 9);
    sun.castShadow = true;
    scene.add(sun);

    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(40, 26),
      new THREE.MeshStandardMaterial({ color: 0xe0e7ff, roughness: 0.9 })
    );
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    scene.add(floor);

    const spacing = shapes.length <= 2 ? 3.2 : 2.35;
    const startX = -((shapes.length - 1) * spacing) / 2;
    const entries: Array<{ kind: ShapeKind; grp: THREE.Group }> = [];

    shapes.forEach((kind, idx) => {
      const grp = createAccurateShapeMesh(kind);
      grp.position.x = startX + idx * spacing;
      if (shapes.length >= 3) grp.scale.setScalar(0.82);
      scene.add(grp);
      entries.push({ kind, grp });
    });

    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    const onPointerDown = (e: PointerEvent) => {
      if (!stateRef.current.onTapShape) return;
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      for (const item of entries) {
        if (raycaster.intersectObject(item.grp, true).length > 0) {
          stateRef.current.onTapShape(item.kind);
          return;
        }
      }
    };
    renderer.domElement.addEventListener("pointerdown", onPointerDown);

    const onResize = () => {
      if (!container) return;
      const nw = container.clientWidth || 720;
      const nh = container.clientHeight || 300;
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
      entries.forEach((it, idx) => {
        const is3D = SHAPE_INFO[it.kind].dim === "3D";
        it.grp.rotation.y = is3D ? t * 0.75 + idx : Math.sin(t * 0.9) * 0.25;
        it.grp.rotation.z = stateRef.current.spinAngle;
        const isHi = stateRef.current.highlighted === it.kind;
        const ty = isHi ? 1.5 + Math.sin(t * 6) * 0.08 : 1.25;
        it.grp.position.y += (ty - it.grp.position.y) * 0.15;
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
  }, [shapes.join(",")]);

  return (
    <div
      ref={mountRef}
      className="w-full h-[250px] sm:h-[300px] rounded-3xl overflow-hidden border-2 border-indigo-200 shadow-inner bg-indigo-50 cursor-pointer"
    />
  );
};

interface Props {
  chapter: ChapterDefinition;
  onBack: () => void;
  onCompleteChapter: (scorePct: number) => void;
  onNextChapter?: () => void;
}

export const LkgCh8ShapesPlayer: React.FC<Props> = ({
  chapter,
  onBack,
  onCompleteChapter,
  onNextChapter,
}) => {
  const [section, setSection] = useState<SectionId>("discover");
  const [muted, setMuted] = useState(false);

  // ---- SECTION 1: DISCOVER ----
  const [discMode, setDiscMode] = useState<"2d" | "3d" | "compare">("2d");
  const [discShape, setDiscShape] = useState<ShapeKind>("circle");
  const [discSpin, setDiscSpin] = useState(0);

  // ---- SECTION 2: PLAY & LEARN (5 Guided Activities) ----
  const [plTab, setPlTab] = useState<0 | 1 | 2 | 3 | 4>(0);
  const [plFeedback, setPlFeedback] = useState("");
  const [plHouseParts, setPlHouseParts] = useState<string[]>([]);

  // ---- SECTION 3: PLAYTIME (10 Distinct Games) ----
  const [ptIdx, setPtIdx] = useState(0);
  const [ptSolved, setPtSolved] = useState(false);
  const [ptFeedback, setPtFeedback] = useState("");
  const [ptCorrectFirst, setPtCorrectFirst] = useState(0);
  const [ptHadMistake, setPtHadMistake] = useState(false);
  const [ptStartTime, setPtStartTime] = useState(() => Date.now());
  const [earnedStars, setEarnedStars] = useState(0);
  const [finalAccuracy, setFinalAccuracy] = useState(0);
  const [gamesCompletedCount, setGamesCompletedCount] = useState(
    () => getCompletedGameIdsForChapter(chapter.id).length
  );

  // Persist individual Playtime game completion immediately when solved
  useEffect(() => {
    if (section === "playtime" && ptSolved) {
      const updated = recordGameCompletion({
        classId: "lkg",
        chapterId: chapter.id,
        gameId: `game-${ptIdx + 1}`,
        scorePct: ptHadMistake ? 75 : 100,
        correctAnswers: 1,
        incorrectAnswers: ptHadMistake ? 1 : 0,
        totalGamesInChapter: 10,
      });
      const doneCount = Object.values(updated.gameRecords || {}).filter(
        (g) => g.chapterId === chapter.id && g.status === "COMPLETED"
      ).length;
      setGamesCompletedCount(doneCount);
    }
  }, [section, ptSolved, ptIdx, ptHadMistake, chapter.id]);

  // Per-game states
  const [ptHighlight, setPtHighlight] = useState<ShapeKind | null>(null);
  const [memFlipped, setMemFlipped] = useState<number[]>([]);
  const [memMatched, setMemMatched] = useState<number[]>([]);
  const [mazeCount, setMazeCount] = useState(0);
  const [paintedStars, setPaintedStars] = useState<number[]>([]);

  const say = useCallback(
    (text: string) => {
      speakNursery(text, muted);
    },
    [muted]
  );

  useEffect(() => {
    return () => cancelSpeech();
  }, []);

  const PT_TITLES = [
    "1. Shape Treasure Hunt: Tap the TRIANGLE in the 3D garden!",
    "2. Shape Sorting Factory: Sort the CUBE into Flat (2D) or Solid (3D)!",
    "3. Shape Puzzle House: Pick the TRIANGLE roof to complete the house!",
    "4. Shape Builder Challenge: Choose the CIRCLE to make the bright sun!",
    "5. Shape Bowling: Roll the ball toward the CYLINDER target!",
    "6. Shape Matching Memory: Flip cards to match shapes with real objects!",
    "7. Shape Maze Adventure: Tap all 3 SQUARES to walk through the maze!",
    "8. 3D Shape Collector: Tap the CONE in the 3D Shape Museum!",
    "9. Shape Painting Studio: Tap both STARS to paint them gold!",
    "10. Shape Detective: What shape is a classroom door?",
  ];

  useEffect(() => {
    if (section === "discover") {
      say("Welcome to Shape Discovery World! Tap any 2D or 3D shape to explore its sides, corners, and real-world examples!");
    } else if (section === "play_learn") {
      say("Let's practice identifying 2D and 3D shapes!");
    } else if (section === "playtime") {
      say(PT_TITLES[ptIdx]);
    } else if (section === "my_stars" && gamesCompletedCount > 0) {
      announceMyStars(earnedStars, chapter.title, muted);
    }
  }, [section]);

  const finishPt = (firstTry: boolean) => {
    logActivityAttempt({
      chapterId: chapter.id,
      conceptId: "lkg-shapes-around-us",
      activityId: `lkg8-pt-${ptIdx + 1}`,
      stage: "quiz",
      correct: firstTry,
      attempts: firstTry ? 1 : 2,
      hintsUsed: 0,
      timeSpentMs: Date.now() - ptStartTime,
    });
    if (firstTry) setPtCorrectFirst((c) => c + 1);
    setPtSolved(true);
  };

  const resetPt = () => {
    setPtSolved(false);
    setPtFeedback("");
    setPtHadMistake(false);
    setPtHighlight(null);
    setMemFlipped([]);
    setMemMatched([]);
    setMazeCount(0);
    setPaintedStars([]);
    setPtStartTime(Date.now());
  };

  const handleNextPt = () => {
    playClick();
    if (ptIdx + 1 < 10) {
      const next = ptIdx + 1;
      setPtIdx(next);
      resetPt();
      say(PT_TITLES[next]);
    } else {
      const scorePct = Math.round((ptCorrectFirst / 10) * 100);
      const stars =
        scorePct >= 90 ? 5 : scorePct >= 75 ? 4 : scorePct >= 55 ? 3 : scorePct >= 35 ? 2 : 1;
      setFinalAccuracy(scorePct);
      setEarnedStars(stars);
      setGamesCompletedCount(10);
      recordAssessmentCompletion(chapter.id, "lkg-shapes-around-us", ptCorrectFirst, 10, stars);
      onCompleteChapter(scorePct);
      setSection("my_stars");
    }
  };

  const MEM_CARDS = [
    { id: 0, pair: "sphere", label: "Sphere" },
    { id: 1, pair: "circle", label: "Wall Clock" },
    { id: 2, pair: "sphere", label: "Football" },
    { id: 3, pair: "circle", label: "Circle" },
  ];

  const handleMemFlip = (i: number) => {
    if (ptSolved || memMatched.includes(i) || memFlipped.includes(i) || memFlipped.length >= 2) return;
    playPop();
    const next = [...memFlipped, i];
    setMemFlipped(next);
    if (next.length === 2) {
      if (MEM_CARDS[next[0]].pair === MEM_CARDS[next[1]].pair) {
        playSuccess();
        const nm = [...memMatched, next[0], next[1]];
        setMemMatched(nm);
        setMemFlipped([]);
        if (nm.length === 4) {
          setPtFeedback("Wonderful! You matched all shape pairs!");
          finishPt(!ptHadMistake);
        }
      } else {
        playError();
        setPtHadMistake(true);
        window.setTimeout(() => setMemFlipped([]), 800);
      }
    }
  };

  const handleReplay = () => {
    playClick();
    setDiscMode("2d");
    setDiscShape("circle");
    setPlTab(0);
    setPlFeedback("");
    setPlHouseParts([]);
    setPtIdx(0);
    setPtCorrectFirst(0);
    resetPt();
    setSection("discover");
  };

  const SHAPES_2D: ShapeKind[] = ["circle", "square", "triangle", "rectangle", "oval", "star", "heart"];
  const SHAPES_3D: ShapeKind[] = ["sphere", "cube", "cuboid", "cylinder", "cone"];

  return (
    <div className="min-h-screen bg-gradient-to-b from-indigo-50 via-white to-violet-50/40 pb-16">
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
            <span>LKG Chapters</span>
          </button>

          <div className="flex items-center gap-2">
            <span className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-indigo-100 text-indigo-800 font-black text-xs">
              <Sparkles className="w-3.5 h-3.5" />
              LKG Ch 8: Shapes Around Us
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
              {muted ? <VolumeX className="w-4 h-4 text-rose-500" /> : <Volume2 className="w-4 h-4 text-indigo-600" />}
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
                    ? "bg-indigo-600 text-white shadow-sm"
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
              <div className="flex gap-1.5">
                {(
                  [
                    { id: "2d", label: "2D Flat Shapes (7)" },
                    { id: "3d", label: "3D Solid Shapes (5)" },
                    { id: "compare", label: "Flat vs Solid" },
                  ] as const
                ).map((m) => (
                  <button
                    key={m.id}
                    onClick={() => {
                      playClick();
                      setDiscMode(m.id);
                      if (m.id === "2d") setDiscShape("circle");
                      if (m.id === "3d") setDiscShape("sphere");
                      if (m.id === "compare") say("Look! A circle is flat, while a sphere is a solid 3D ball!");
                    }}
                    className={`px-3 py-1.5 rounded-xl font-black text-xs cursor-pointer border-2 ${
                      discMode === m.id
                        ? "bg-indigo-600 text-white border-indigo-700"
                        : "bg-slate-50 text-slate-700 border-slate-200"
                    }`}
                  >
                    {m.label}
                  </button>
                ))}
              </div>
              <button
                onClick={() => {
                  playPop();
                  setDiscSpin((a) => a + Math.PI / 4);
                  say("Turning a shape does not change what shape it is!");
                }}
                className="px-3 py-1.5 rounded-xl bg-amber-100 text-amber-900 font-black text-xs flex items-center gap-1 cursor-pointer"
              >
                <RotateCw className="w-3.5 h-3.5" /> Rotate Shape
              </button>
            </div>

            <ShapesWorld3DCanvas
              shapes={discMode === "compare" ? ["circle", "sphere"] : [discShape]}
              spinAngle={discSpin}
            />

            {discMode === "compare" ? (
              <div className="text-center font-black text-base text-indigo-900 bg-indigo-50 py-3 rounded-2xl">
                Flat Circle (2D) vs Solid Sphere (3D) — 3D shapes are solid objects you can hold!
              </div>
            ) : (
              <>
                <div className="text-center bg-indigo-50 p-3 rounded-2xl">
                  <div className="text-xl font-black text-indigo-900">
                    {SHAPE_INFO[discShape].name} ({SHAPE_INFO[discShape].dim})
                  </div>
                  <p className="text-xs sm:text-sm font-bold text-slate-700">
                    {SHAPE_INFO[discShape].sides} • Real-world example: {SHAPE_INFO[discShape].realWorld}
                  </p>
                </div>
                <div className="flex flex-wrap justify-center gap-2">
                  {(discMode === "2d" ? SHAPES_2D : SHAPES_3D).map((sk) => (
                    <button
                      key={sk}
                      onClick={() => {
                        playPop();
                        setDiscShape(sk);
                        const info = SHAPE_INFO[sk];
                        say(`This is a ${info.name}! ${info.sides}. Like a ${info.realWorld}!`);
                      }}
                      className={`px-3.5 py-2 rounded-xl font-black text-xs border-2 cursor-pointer ${
                        discShape === sk
                          ? "bg-indigo-600 text-white border-indigo-700"
                          : "bg-slate-50 text-slate-800 border-slate-200"
                      }`}
                    >
                      {SHAPE_INFO[sk].name}
                    </button>
                  ))}
                </div>
              </>
            )}

            <div className="flex justify-end pt-2">
              <button
                onClick={() => {
                  playClick();
                  setSection("play_learn");
                }}
                className="px-6 py-3 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white font-black text-sm flex items-center gap-2 shadow-sm cursor-pointer"
              >
                <span>Next: Play &amp; Learn</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </motion.div>
        )}

        {/* ==================== SECTION 2: PLAY & LEARN (5 ACTIVITIES) ==================== */}
        {section === "play_learn" && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white rounded-3xl border border-slate-200 shadow-sm p-4 sm:p-6 space-y-4"
          >
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-1.5">
              {["1. Identify", "2. Real World", "3. Corners", "4. 2D or 3D?", "5. Build House"].map(
                (lbl, i) => (
                  <button
                    key={lbl}
                    onClick={() => {
                      playClick();
                      setPlTab(i as 0 | 1 | 2 | 3 | 4);
                      setPlFeedback("");
                    }}
                    className={`py-2 px-2 rounded-2xl font-black text-[11px] cursor-pointer border-2 ${
                      plTab === i
                        ? "bg-amber-400 border-amber-500 text-slate-950"
                        : "bg-slate-50 border-slate-200 text-slate-700"
                    }`}
                  >
                    {lbl}
                  </button>
                )
              )}
            </div>

            {plTab === 4 ? (
              <div className="text-center space-y-3">
                <p className="font-black text-slate-900">
                  Build a House! Add Triangle Roof + Square Wall + Rectangle Door ({plHouseParts.length}/3)
                </p>
                <ShapesWorld3DCanvas
                  shapes={
                    plHouseParts.length === 0
                      ? ["triangle", "square", "rectangle"]
                      : (plHouseParts as ShapeKind[])
                  }
                />
                <div className="flex justify-center gap-2 flex-wrap">
                  {(["triangle", "square", "rectangle"] as ShapeKind[]).map((part) => (
                    <button
                      key={part}
                      disabled={plHouseParts.includes(part)}
                      onClick={() => {
                        playPop();
                        const next = [...plHouseParts, part];
                        setPlHouseParts(next);
                        if (next.length === 3) {
                          playSuccess();
                          setPlFeedback("Wonderful! You built a house using Triangle, Square, and Rectangle!");
                          say("Wonderful! You built a house!");
                        }
                      }}
                      className="px-4 py-2.5 rounded-xl bg-indigo-600 text-white font-black text-xs cursor-pointer disabled:opacity-40"
                    >
                      + Add {SHAPE_INFO[part].name}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <>
                <p className="text-center font-black text-slate-900">
                  {plTab === 0 && "Which shape is this?"}
                  {plTab === 1 && "A game dice is shaped like a..."}
                  {plTab === 2 && "How many corners does a Triangle have?"}
                  {plTab === 3 && "Is a Sphere a Flat (2D) shape or a Solid (3D) shape?"}
                </p>
                <ShapesWorld3DCanvas
                  shapes={[plTab === 0 ? "rectangle" : plTab === 1 ? "cube" : plTab === 2 ? "triangle" : "sphere"]}
                />
                <div className="flex justify-center gap-3 flex-wrap">
                  {(plTab === 0
                    ? ["Circle", "Rectangle", "Triangle"]
                    : plTab === 1
                    ? ["Cube", "Cone", "Circle"]
                    : plTab === 2
                    ? ["0", "3", "4"]
                    : ["Flat (2D)", "Solid (3D)"]
                  ).map((opt) => {
                    const ans = plTab === 0 ? "Rectangle" : plTab === 1 ? "Cube" : plTab === 2 ? "3" : "Solid (3D)";
                    return (
                      <button
                        key={opt}
                        onClick={() => {
                          if (opt === ans) {
                            playSuccess();
                            setPlFeedback(`Wonderful! ${opt} is correct!`);
                            say(`Wonderful! ${opt}!`);
                          } else {
                            playError();
                            setPlFeedback("Good try! Look closely at the 3D shape and try again.");
                          }
                        }}
                        className="px-5 py-3 rounded-2xl bg-indigo-600 text-white font-black text-sm cursor-pointer"
                      >
                        {opt}
                      </button>
                    );
                  })}
                </div>
              </>
            )}

            {plFeedback && (
              <div className="text-center font-black text-sm sm:text-base text-indigo-800 bg-indigo-50 py-2.5 px-4 rounded-2xl">
                {plFeedback}
              </div>
            )}

            <div className="flex justify-end pt-2">
              <button
                onClick={() => {
                  playClick();
                  setPtIdx(0);
                  setPtCorrectFirst(0);
                  resetPt();
                  setSection("playtime");
                }}
                className="px-6 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-black text-sm flex items-center gap-2 shadow-sm cursor-pointer"
              >
                <span>Go to Playtime (10 Games)</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </motion.div>
        )}

        {/* ==================== SECTION 3: PLAYTIME (10 DISTINCT GAMES) ==================== */}
        {section === "playtime" && (
          <motion.div
            key={ptIdx}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white rounded-3xl border border-slate-200 shadow-sm p-4 sm:p-6 space-y-4"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="px-3 py-1 rounded-full bg-amber-100 text-amber-800 font-black text-xs">
                Game {ptIdx + 1} of 10
              </span>
              <button
                onClick={() => say(PT_TITLES[ptIdx])}
                className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-black text-xs flex items-center gap-1.5 cursor-pointer"
              >
                <Volume2 className="w-3.5 h-3.5" />
                <span>Hear Again</span>
              </button>
            </div>

            <h3 className="text-lg sm:text-xl font-black text-slate-900 text-center">
              {PT_TITLES[ptIdx]}
            </h3>

            {/* GAME 1: Treasure Hunt (Tap Triangle) */}
            {ptIdx === 0 && (
              <ShapesWorld3DCanvas
                shapes={["circle", "triangle", "square"]}
                highlighted={ptHighlight}
                onTapShape={(sk) => {
                  if (ptSolved) return;
                  if (sk === "triangle") {
                    playSuccess();
                    setPtHighlight("triangle");
                    setPtFeedback("Found it! That is the Triangle!");
                    finishPt(!ptHadMistake);
                  } else {
                    playError();
                    setPtHadMistake(true);
                    setPtFeedback(`That is a ${SHAPE_INFO[sk].name}. Tap the Triangle!`);
                  }
                }}
              />
            )}

            {/* GAME 2: Sorting Factory (Cube -> 3D Solid) */}
            {ptIdx === 1 && (
              <>
                <ShapesWorld3DCanvas shapes={["cube"]} />
                <div className="flex justify-center gap-4">
                  {["Flat (2D)", "Solid (3D)"].map((bin) => (
                    <button
                      key={bin}
                      disabled={ptSolved}
                      onClick={() => {
                        if (bin === "Solid (3D)") {
                          playSuccess();
                          setPtFeedback("Sorted! A Cube is a Solid 3D shape!");
                          finishPt(!ptHadMistake);
                        } else {
                          playError();
                          setPtHadMistake(true);
                          setPtFeedback("A Cube is solid like a dice! Try Solid (3D).");
                        }
                      }}
                      className="px-6 py-3 rounded-2xl bg-indigo-600 text-white font-black text-sm cursor-pointer"
                    >
                      {bin}
                    </button>
                  ))}
                </div>
              </>
            )}

            {/* GAME 3: Shape Puzzle House */}
            {ptIdx === 2 && (
              <>
                <ShapesWorld3DCanvas shapes={["square", "triangle", "circle"]} highlighted={ptHighlight} />
                <div className="flex justify-center gap-3">
                  {(["circle", "triangle", "oval"] as ShapeKind[]).map((sk) => (
                    <button
                      key={sk}
                      disabled={ptSolved}
                      onClick={() => {
                        if (sk === "triangle") {
                          playSuccess();
                          setPtHighlight("triangle");
                          setPtFeedback("House complete! Triangle roof fits!");
                          finishPt(!ptHadMistake);
                        } else {
                          playError();
                          setPtHadMistake(true);
                          setPtFeedback("Pick the pointed Triangle for the roof!");
                        }
                      }}
                      className="px-5 py-3 rounded-2xl bg-emerald-600 text-white font-black text-sm cursor-pointer"
                    >
                      {SHAPE_INFO[sk].name}
                    </button>
                  ))}
                </div>
              </>
            )}

            {/* GAME 4: Shape Builder (Circle Sun) */}
            {ptIdx === 3 && (
              <ShapesWorld3DCanvas
                shapes={["square", "circle", "rectangle"]}
                highlighted={ptHighlight}
                onTapShape={(sk) => {
                  if (ptSolved) return;
                  if (sk === "circle") {
                    playSuccess();
                    setPtHighlight("circle");
                    setPtFeedback("Bright Circle sun placed!");
                    finishPt(!ptHadMistake);
                  } else {
                    playError();
                    setPtHadMistake(true);
                    setPtFeedback("Tap the round Circle!");
                  }
                }}
              />
            )}

            {/* GAME 5: Shape Bowling (Cylinder) */}
            {ptIdx === 4 && (
              <ShapesWorld3DCanvas
                shapes={["cube", "cylinder", "cone"]}
                highlighted={ptHighlight}
                onTapShape={(sk) => {
                  if (ptSolved) return;
                  if (sk === "cylinder") {
                    playSuccess();
                    setPtHighlight("cylinder");
                    setPtFeedback("Strike! You hit the Cylinder!");
                    finishPt(!ptHadMistake);
                  } else {
                    playError();
                    setPtHadMistake(true);
                    setPtFeedback("Aim for the Cylinder (shaped like a can)!");
                  }
                }}
              />
            )}

            {/* GAME 6: Shape Matching Memory */}
            {ptIdx === 5 && (
              <div className="grid grid-cols-2 gap-3 max-w-sm mx-auto">
                {MEM_CARDS.map((card, i) => {
                  const open = memFlipped.includes(i) || memMatched.includes(i);
                  return (
                    <button
                      key={card.id}
                      onClick={() => handleMemFlip(i)}
                      className={`h-24 rounded-2xl font-black text-lg border-2 cursor-pointer ${
                        memMatched.includes(i)
                          ? "bg-emerald-500 text-white border-emerald-600"
                          : open
                          ? "bg-amber-100 text-slate-900 border-amber-400"
                          : "bg-indigo-600 text-white border-indigo-700"
                      }`}
                    >
                      {open ? card.label : "?"}
                    </button>
                  );
                })}
              </div>
            )}

            {/* GAME 7: Shape Maze Adventure (Tap 3 Squares) */}
            {ptIdx === 6 && (
              <div className="space-y-3 text-center">
                <p className="text-sm font-black text-indigo-700">Squares found: {mazeCount} / 3</p>
                <div className="grid grid-cols-3 gap-2.5 max-w-xs mx-auto">
                  {["Square", "Circle", "Square", "Triangle", "Square", "Oval"].map((lbl, i) => (
                    <button
                      key={i}
                      disabled={ptSolved}
                      onClick={() => {
                        if (lbl === "Square") {
                          playPop();
                          const n = mazeCount + 1;
                          setMazeCount(n);
                          if (n >= 3) {
                            playSuccess();
                            setPtFeedback("Maze exited! You followed all 3 Squares!");
                            finishPt(!ptHadMistake);
                          }
                        } else {
                          playError();
                          setPtHadMistake(true);
                          setPtFeedback("Step only on Square tiles!");
                        }
                      }}
                      className="h-16 rounded-2xl bg-indigo-100 hover:bg-indigo-200 text-indigo-900 font-black text-sm cursor-pointer"
                    >
                      {lbl}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* GAME 8: 3D Shape Collector (Cone) */}
            {ptIdx === 7 && (
              <ShapesWorld3DCanvas
                shapes={["sphere", "cuboid", "cone"]}
                highlighted={ptHighlight}
                onTapShape={(sk) => {
                  if (ptSolved) return;
                  if (sk === "cone") {
                    playSuccess();
                    setPtHighlight("cone");
                    setPtFeedback("Collected the 3D Cone!");
                    finishPt(!ptHadMistake);
                  } else {
                    playError();
                    setPtHadMistake(true);
                    setPtFeedback("Tap the pointed Cone!");
                  }
                }}
              />
            )}

            {/* GAME 9: Shape Painting Studio (Paint both Stars) */}
            {ptIdx === 8 && (
              <div className="flex justify-center gap-3 flex-wrap">
                {["Star", "Circle", "Star", "Square"].map((lbl, i) => {
                  const painted = paintedStars.includes(i);
                  return (
                    <button
                      key={i}
                      disabled={ptSolved || painted}
                      onClick={() => {
                        if (lbl === "Star") {
                          playPop();
                          const next = [...paintedStars, i];
                          setPaintedStars(next);
                          if (next.length === 2) {
                            playSuccess();
                            setPtFeedback("Masterpiece! Both Stars painted gold!");
                            finishPt(!ptHadMistake);
                          }
                        } else {
                          playError();
                          setPtHadMistake(true);
                          setPtFeedback("Paint only the Stars!");
                        }
                      }}
                      className={`px-5 py-4 rounded-2xl font-black text-sm flex items-center gap-1.5 cursor-pointer ${
                        painted ? "bg-amber-400 text-slate-950" : "bg-slate-100 text-slate-800"
                      }`}
                    >
                      <Paintbrush className="w-4 h-4" /> {lbl}
                    </button>
                  );
                })}
              </div>
            )}

            {/* GAME 10: Shape Detective (Door -> Rectangle) */}
            {ptIdx === 9 && (
              <>
                <ShapesWorld3DCanvas shapes={["rectangle"]} />
                <div className="flex justify-center gap-3">
                  {["Rectangle", "Circle", "Triangle"].map((opt) => (
                    <button
                      key={opt}
                      disabled={ptSolved}
                      onClick={() => {
                        if (opt === "Rectangle") {
                          playSuccess();
                          setPtFeedback("Case Solved! A classroom door is a Rectangle!");
                          finishPt(!ptHadMistake);
                        } else {
                          playError();
                          setPtHadMistake(true);
                          setPtFeedback("A door has 2 long sides and 2 short sides — try again!");
                        }
                      }}
                      className="px-5 py-3 rounded-2xl bg-indigo-600 text-white font-black text-sm cursor-pointer"
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              </>
            )}

            {ptFeedback && (
              <div className="text-center font-black text-sm sm:text-base text-indigo-800 bg-indigo-50 py-2.5 px-4 rounded-2xl">
                {ptFeedback}
              </div>
            )}

            {ptSolved && (
              <div className="flex justify-center pt-1">
                <button
                  onClick={handleNextPt}
                  className="px-7 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-black text-base flex items-center gap-2 shadow-md cursor-pointer"
                >
                  <span>{ptIdx + 1 < 10 ? "Next Game" : "See My Stars"}</span>
                  <ChevronRight className="w-5 h-5" />
                </button>
              </div>
            )}
          </motion.div>
        )}

        {/* ==================== SECTION 4: MY STARS ==================== */}
        {section === "my_stars" && (
          <LkgMyStarsPanel
            chapterId={chapter.id}
            chapterTitle={chapter.title}
            badgeTitle="Shape Explorer!"
            discoverExplored={true}
            playLearnCompleted={plFeedback.length > 0 || plHouseParts.length === 3}
            gamesCompleted={gamesCompletedCount}
            totalGames={10}
            sessionAccuracy={finalAccuracy}
            sessionStars={earnedStars}
            accentBgClass="bg-indigo-600 hover:bg-indigo-700"
            onReplay={handleReplay}
            onGoToPlaytime={() => setSection("playtime")}
            onNextChapter={onNextChapter}
          />
        )}
      </div>
    </div>
  );
};
