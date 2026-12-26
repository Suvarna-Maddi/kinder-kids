import React, { useEffect, useRef, useState, useCallback, useMemo } from "react";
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
  Sparkles,
  Plus,
  Minus,
  Compass,
  Dices,
} from "lucide-react";
import { playClick, playPop, playSuccess, playError } from "@/lib/sounds";
import { cancelSpeech } from "@/lib/tts";
import { numberToWords } from "@/lib/numberWords";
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
type CompareSym = ">" | "<" | "=";

const SECTIONS: Array<{ id: SectionId; label: string }> = [
  { id: "discover", label: "1. Discover" },
  { id: "play_learn", label: "2. Play & Learn" },
  { id: "playtime", label: "3. Playtime" },
  { id: "my_stars", label: "4. My Stars" },
];

function randInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function getSymbol(a: number, b: number): CompareSym {
  if (a > b) return ">";
  if (a < b) return "<";
  return "=";
}

function symbolToWords(s: CompareSym): string {
  if (s === ">") return "greater than";
  if (s === "<") return "less than";
  return "equal to";
}

function makeBoardTex(text: string, borderHex: string): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext("2d")!;
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, 256, 256);
  ctx.strokeStyle = borderHex;
  ctx.lineWidth = 22;
  ctx.strokeRect(11, 11, 234, 234);
  ctx.fillStyle = "#0f172a";
  ctx.font = "900 128px system-ui, -apple-system, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(text, 128, 134);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

// ---- 3D NUMBER COMPARISON WORLD CANVAS ----
type Comp3DMode = "scale" | "station" | "river" | "bowling";

const Comparison3DCanvas: React.FC<{
  mode: Comp3DMode;
  leftVal: number;
  rightVal: number;
  centerSymbol?: string;
  boatSide?: "center" | "left" | "right";
  bowlingLane?: "none" | "left" | "right";
}> = ({
  mode,
  leftVal,
  rightVal,
  centerSymbol = "?",
  boatSide = "center",
  bowlingLane = "none",
}) => {
  const mountRef = useRef<HTMLDivElement>(null);
  const stateRef = useRef({ leftVal, rightVal, boatSide, bowlingLane });
  stateRef.current = { leftVal, rightVal, boatSide, bowlingLane };

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const w = container.clientWidth || 720;
    const h = container.clientHeight || 310;
    const asp = w / h;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(mode === "river" ? 0xbae6fd : 0xecfdf5);

    const z = asp < 1.35 ? 10.2 * (1.35 / Math.max(0.75, asp)) : 8.8;
    const camera = new THREE.PerspectiveCamera(40, asp, 0.1, 80);
    camera.position.set(0, 3.2, z);
    camera.lookAt(0, 0.9, 0);

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(w, h);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(renderer.domElement);

    scene.add(new THREE.HemisphereLight(0xffffff, 0x86efac, 0.9));
    const sun = new THREE.DirectionalLight(0xfffbeb, 1.25);
    sun.position.set(7, 13, 9);
    sun.castShadow = true;
    scene.add(sun);

    const ground = new THREE.Mesh(
      new THREE.PlaneGeometry(46, 30),
      new THREE.MeshStandardMaterial({
        color: mode === "river" ? 0x38bdf8 : mode === "bowling" ? 0xfde68a : 0x86efac,
        roughness: 0.85,
      })
    );
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    scene.add(ground);

    let beamGroup: THREE.Group | null = null;
    let boatMesh: THREE.Group | null = null;
    let ballMesh: THREE.Mesh | null = null;

    if (mode === "scale") {
      // Central fulcrum triangle
      const fulcrum = new THREE.Mesh(
        new THREE.ConeGeometry(0.6, 1.15, 4),
        new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.7 })
      );
      fulcrum.rotation.y = Math.PI / 4;
      fulcrum.position.y = 0.57;
      fulcrum.castShadow = true;
      scene.add(fulcrum);

      beamGroup = new THREE.Group();
      beamGroup.position.set(0, 1.18, 0);

      const plank = new THREE.Mesh(
        new THREE.BoxGeometry(6.4, 0.16, 0.9),
        new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.45 })
      );
      plank.castShadow = true;
      beamGroup.add(plank);

      // Left & Right trays with exact 3D spheres/fruits
      const addSideItems = (count: number, sideX: number, colorHex: number) => {
        const mat = new THREE.MeshStandardMaterial({ color: colorHex, roughness: 0.25 });
        const capped = Math.min(10, Math.max(0, count));
        for (let i = 0; i < capped; i++) {
          const col = i % 3;
          const row = Math.floor(i / 3);
          const orb = new THREE.Mesh(new THREE.SphereGeometry(0.24, 16, 16), mat);
          orb.position.set(sideX + (col - 1) * 0.52, 0.3 + row * 0.46, 0);
          orb.castShadow = true;
          beamGroup!.add(orb);
        }
      };

      addSideItems(leftVal, -2.35, 0xef4444);
      addSideItems(rightVal, 2.35, 0x3b82f6);
      scene.add(beamGroup);
    } else if (mode === "station") {
      const makeCard = (val: string, x: number, hex: string) => {
        const grp = new THREE.Group();
        const box = new THREE.Mesh(
          new THREE.BoxGeometry(1.75, 1.75, 0.28),
          new THREE.MeshStandardMaterial({ color: new THREE.Color(hex), roughness: 0.35 })
        );
        box.position.y = 1.25;
        box.castShadow = true;
        grp.add(box);
        const face = new THREE.Mesh(
          new THREE.PlaneGeometry(1.52, 1.52),
          new THREE.MeshBasicMaterial({ map: makeBoardTex(val, hex) })
        );
        face.position.set(0, 1.25, 0.15);
        grp.add(face);
        grp.position.set(x, 0, 0);
        scene.add(grp);
      };
      makeCard(String(leftVal), -2.5, "#ef4444");
      makeCard(centerSymbol, 0, "#f59e0b");
      makeCard(String(rightVal), 2.5, "#3b82f6");
    } else if (mode === "river") {
      // Left & right bank signs
      const makeSign = (val: number, x: number, hex: string) => {
        const board = new THREE.Mesh(
          new THREE.PlaneGeometry(1.4, 1.4),
          new THREE.MeshBasicMaterial({ map: makeBoardTex(String(val), hex) })
        );
        board.position.set(x, 1.35, -1.2);
        scene.add(board);
      };
      makeSign(leftVal, -2.6, "#10b981");
      makeSign(rightVal, 2.6, "#3b82f6");

      // 3D wooden boat
      boatMesh = new THREE.Group();
      const hull = new THREE.Mesh(
        new THREE.BoxGeometry(1.3, 0.35, 0.75),
        new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.65 })
      );
      hull.position.y = 0.22;
      boatMesh.add(hull);
      const sail = new THREE.Mesh(
        new THREE.ConeGeometry(0.42, 0.95, 3),
        new THREE.MeshStandardMaterial({ color: 0xffffff })
      );
      sail.position.y = 0.85;
      boatMesh.add(sail);
      boatMesh.position.set(0, 0, 1.4);
      scene.add(boatMesh);
    } else if (mode === "bowling") {
      // Two bowling lane signs
      [-2.2, 2.2].forEach((lx, i) => {
        const val = i === 0 ? leftVal : rightVal;
        const sign = new THREE.Mesh(
          new THREE.PlaneGeometry(1.3, 1.3),
          new THREE.MeshBasicMaterial({ map: makeBoardTex(String(val), i === 0 ? "#ef4444" : "#3b82f6") })
        );
        sign.position.set(lx, 1.25, -2.0);
        scene.add(sign);
      });

      ballMesh = new THREE.Mesh(
        new THREE.SphereGeometry(0.4, 20, 20),
        new THREE.MeshPhysicalMaterial({ color: 0x1e293b, roughness: 0.15, clearcoat: 0.8 })
      );
      ballMesh.position.set(0, 0.4, 2.2);
      ballMesh.castShadow = true;
      scene.add(ballMesh);
    }

    const onResize = () => {
      if (!container) return;
      const nw = container.clientWidth || 720;
      const nh = container.clientHeight || 310;
      camera.aspect = nw / nh;
      camera.updateProjectionMatrix();
      renderer.setSize(nw, nh);
    };
    window.addEventListener("resize", onResize);

    let raf = 0;
    const animate = () => {
      raf = requestAnimationFrame(animate);

      if (beamGroup) {
        const diff = stateRef.current.leftVal - stateRef.current.rightVal;
        const targetRot = diff > 0 ? 0.22 : diff < 0 ? -0.22 : 0;
        beamGroup.rotation.z += (targetRot - beamGroup.rotation.z) * 0.12;
      }

      if (boatMesh) {
        const tx =
          stateRef.current.boatSide === "left"
            ? -2.4
            : stateRef.current.boatSide === "right"
            ? 2.4
            : 0;
        boatMesh.position.x += (tx - boatMesh.position.x) * 0.1;
      }

      if (ballMesh) {
        const tx =
          stateRef.current.bowlingLane === "left"
            ? -2.2
            : stateRef.current.bowlingLane === "right"
            ? 2.2
            : 0;
        const tz = stateRef.current.bowlingLane === "none" ? 2.2 : -1.2;
        ballMesh.position.x += (tx - ballMesh.position.x) * 0.1;
        ballMesh.position.z += (tz - ballMesh.position.z) * 0.1;
      }

      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", onResize);
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [mode, leftVal, rightVal, centerSymbol]);

  return (
    <div
      ref={mountRef}
      className="w-full h-[250px] sm:h-[300px] rounded-3xl overflow-hidden border-2 border-emerald-200 shadow-inner bg-emerald-50"
    />
  );
};

// ---- RANDOMIZED 10-GAME PLAYTIME SESSION ----
interface CompSession {
  g1Right: number;
  g2Left: number;
  g2Right: number;
  g3Left: number;
  g3Right: number;
  g4Target: number;
  g5A: number;
  g5B: number;
  g6A: number;
  g6B: number;
  g7A: number;
  g7B: number;
  g8A: number;
  g8B: number;
  g9A: number;
  g9B: number;
  g10A: number;
  g10B: number;
}

function createCompSession(): CompSession {
  const pairDiff = (min: number, max: number): [number, number] => {
    const a = randInt(min, max);
    let b = randInt(min, max);
    while (b === a) b = randInt(min, max);
    return [a, b];
  };
  const [g2Left, g2Right] = pairDiff(2, 7);
  const [g3Left, g3Right] = pairDiff(2, 8);
  const [g6A, g6B] = pairDiff(10, 30);
  const [g7A, g7B] = pairDiff(15, 45);
  const g8A = randInt(20, 48);
  const g8B = randInt(0, 2) === 0 ? g8A : randInt(20, 48);
  const [g9A, g9B] = pairDiff(2, 6);
  const [g10A, g10B] = pairDiff(15, 50);

  return {
    g1Right: randInt(2, 4),
    g2Left,
    g2Right,
    g3Left,
    g3Right,
    g4Target: randInt(3, 6),
    g5A: randInt(10, 45),
    g5B: randInt(10, 45),
    g6A,
    g6B,
    g7A,
    g7B,
    g8A,
    g8B,
    g9A,
    g9B,
    g10A,
    g10B,
  };
}

interface Props {
  chapter: ChapterDefinition;
  onBack: () => void;
  onCompleteChapter: (scorePct: number) => void;
  onNextChapter?: () => void;
}

export const LkgCh4ComparisonPlayer: React.FC<Props> = ({
  chapter,
  onBack,
  onCompleteChapter,
  onNextChapter,
}) => {
  const [section, setSection] = useState<SectionId>("discover");
  const [muted, setMuted] = useState(false);

  // ---- SECTION 1: DISCOVER (4 Parts: A Greater, B Less, C Equal, D Numbers 1-50) ----
  const [discPart, setDiscPart] = useState<0 | 1 | 2 | 3>(0);

  // ---- SECTION 2: PLAY & LEARN (5 Guided Activities) ----
  const [plTab, setPlTab] = useState<0 | 1 | 2 | 3 | 4>(0);
  const [plEqRight, setPlEqRight] = useState(2);
  const [plFeedback, setPlFeedback] = useState("");

  // ---- SECTION 3: PLAYTIME (10 Distinct Randomized Games) ----
  const [seed, setSeed] = useState(0);
  const ses = useMemo(() => createCompSession(), [seed]);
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

  // Per-game interactive states
  const [ptLeftCount, setPtLeftCount] = useState(1);
  const [ptRightCount, setPtRightCount] = useState(1);
  const [ptBoatSide, setPtBoatSide] = useState<"center" | "left" | "right">("center");
  const [ptBowlingLane, setPtBowlingLane] = useState<"none" | "left" | "right">("none");
  const [ptCluesOpen, setPtCluesOpen] = useState(false);
  const [ptWheelSpun, setPtWheelSpun] = useState(false);

  const say = useCallback(
    (text: string) => {
      speakNursery(text, muted);
    },
    [muted]
  );

  useEffect(() => {
    return () => cancelSpeech();
  }, []);

  const DISC_PARTS = [
    {
      label: "A. Greater Than (>)",
      mode: "scale" as Comp3DMode,
      left: 5,
      right: 3,
      sym: ">",
      text: "5 > 3 — Five is greater than three! The left side has more.",
      voice: "Five is greater than three. Five is more than three!",
    },
    {
      label: "B. Less Than (<)",
      mode: "scale" as Comp3DMode,
      left: 2,
      right: 6,
      sym: "<",
      text: "2 < 6 — Two is less than six! The left side has fewer.",
      voice: "Two is less than six. Two is smaller than six!",
    },
    {
      label: "C. Equal To (=)",
      mode: "scale" as Comp3DMode,
      left: 4,
      right: 4,
      sym: "=",
      text: "4 = 4 — Four is equal to four! The balance scale is level.",
      voice: "Four is equal to four. Both groups have the same number!",
    },
    {
      label: "D. Compare 1–50",
      mode: "station" as Comp3DMode,
      left: 34,
      right: 21,
      sym: ">",
      text: "34 > 21 — Thirty-four is greater than twenty-one!",
      voice: "Now let's compare bigger numbers! Thirty-four is greater than twenty-one!",
    },
  ];

  const getPtTitle = (i: number): string => {
    switch (i) {
      case 0:
        return `1. Seesaw Challenge: Add blocks on the Left until Left is GREATER than ${ses.g1Right}!`;
      case 1:
        return `2. Fruit Basket Battle: Which basket has MORE (${ses.g2Left} vs ${ses.g2Right})?`;
      case 2:
        return `3. Animal Race: Which group has FEWER (${ses.g3Left} vs ${ses.g3Right})?`;
      case 3:
        return `4. Balance the Scale: Adjust the Right side until it EQUALS ${ses.g4Target}!`;
      case 4:
        return `5. Symbol Bridge: Drag or tap >, <, or = between ${ses.g5A} and ${ses.g5B}!`;
      case 5:
        return `6. Number River: Steer the boat to the GREATER number (${ses.g6A} vs ${ses.g6B})!`;
      case 6:
        return `7. Comparison Bowling: Roll the ball down the SMALLER number lane (${ses.g7A} vs ${ses.g7B})!`;
      case 7:
        return "8. Number Detective: Reveal both clues and choose >, <, or =!";
      case 8:
        return `9. Feed the Hungry Monster: Monster A got ${ses.g9A}, Monster B got ${ses.g9B}. Who got MORE?`;
      default:
        return "10. Comparison Wheel: Spin the wheel and solve your challenge!";
    }
  };

  useEffect(() => {
    if (section === "discover") {
      say(DISC_PARTS[discPart].voice);
    } else if (section === "play_learn") {
      say("Let's practice comparing groups and numbers!");
    } else if (section === "playtime") {
      say(getPtTitle(ptIdx));
    } else if (section === "my_stars") {
      announceMyStars(earnedStars, chapter.title, muted);
    }
  }, [section]);

  const finishPt = (gameId: string, firstTry: boolean) => {
    logActivityAttempt({
      chapterId: chapter.id,
      conceptId: "lkg-number-comparison",
      activityId: gameId,
      stage: "quiz",
      correct: firstTry,
      attempts: firstTry ? 1 : 2,
      hintsUsed: 0,
      timeSpentMs: Date.now() - ptStartTime,
    });
    if (firstTry) setPtCorrectFirst((c) => c + 1);
    setPtSolved(true);
  };

  const resetPtState = () => {
    setPtSolved(false);
    setPtFeedback("");
    setPtHadMistake(false);
    setPtLeftCount(1);
    setPtRightCount(1);
    setPtBoatSide("center");
    setPtBowlingLane("none");
    setPtCluesOpen(false);
    setPtWheelSpun(false);
    setPtStartTime(Date.now());
  };

  const handleNextPt = () => {
    playClick();
    if (ptIdx + 1 < 10) {
      const next = ptIdx + 1;
      setPtIdx(next);
      resetPtState();
      say(getPtTitle(next));
    } else {
      const scorePct = Math.round((ptCorrectFirst / 10) * 100);
      const stars =
        scorePct >= 90 ? 5 : scorePct >= 75 ? 4 : scorePct >= 55 ? 3 : scorePct >= 35 ? 2 : 1;
      setFinalAccuracy(scorePct);
      setEarnedStars(stars);
      setGamesCompletedCount(10);
      recordAssessmentCompletion(chapter.id, "lkg-number-comparison", ptCorrectFirst, 10, stars);
      onCompleteChapter(scorePct);
      setSection("my_stars");
    }
  };

  const handleReplay = () => {
    playClick();
    setSeed((s) => s + 1);
    setDiscPart(0);
    setPlTab(0);
    setPlFeedback("");
    setPtIdx(0);
    setPtCorrectFirst(0);
    resetPtState();
    setSection("discover");
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-emerald-50 via-white to-sky-50/40 pb-16">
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
            <span className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-100 text-emerald-800 font-black text-xs">
              <Sparkles className="w-3.5 h-3.5" />
              LKG Ch 4: Number Comparison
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
              {muted ? <VolumeX className="w-4 h-4 text-rose-500" /> : <Volume2 className="w-4 h-4 text-emerald-600" />}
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
                    ? "bg-emerald-600 text-white shadow-sm"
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
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
              {DISC_PARTS.map((p, i) => (
                <button
                  key={p.label}
                  onClick={() => {
                    playClick();
                    setDiscPart(i as 0 | 1 | 2 | 3);
                    say(p.voice);
                  }}
                  className={`py-2 px-2 rounded-2xl font-black text-xs cursor-pointer border-2 ${
                    discPart === i
                      ? "bg-emerald-600 text-white border-emerald-700"
                      : "bg-slate-50 text-slate-700 border-slate-200"
                  }`}
                >
                  {p.label}
                </button>
              ))}
            </div>

            <NurseryGuidanceBanner
              kind="listen"
              instruction="Watch how the 3D seesaw tilts toward the greater side and balances when equal!"
              onReplayVoice={() => say(DISC_PARTS[discPart].voice)}
            />

            <Comparison3DCanvas
              mode={DISC_PARTS[discPart].mode}
              leftVal={DISC_PARTS[discPart].left}
              rightVal={DISC_PARTS[discPart].right}
              centerSymbol={DISC_PARTS[discPart].sym}
            />

            <div className="text-center font-black text-base sm:text-lg text-emerald-900 bg-emerald-50 py-3 px-4 rounded-2xl">
              {DISC_PARTS[discPart].text}
            </div>

            <div className="flex justify-end pt-2">
              <button
                onClick={() => {
                  playClick();
                  setSection("play_learn");
                }}
                className="px-6 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-black text-sm flex items-center gap-2 shadow-sm cursor-pointer"
              >
                <span>Next: Play & Learn</span>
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
              {["1. More?", "2. Fewer?", "3. Make Equal", "4. Pick Symbol", "5. 1–50 Compare"].map(
                (lbl, idx) => (
                  <button
                    key={lbl}
                    onClick={() => {
                      playClick();
                      setPlTab(idx as 0 | 1 | 2 | 3 | 4);
                      setPlFeedback("");
                      if (idx === 2) setPlEqRight(2);
                    }}
                    className={`py-2 px-2 rounded-2xl font-black text-[11px] cursor-pointer border-2 ${
                      plTab === idx
                        ? "bg-amber-400 border-amber-500 text-slate-950"
                        : "bg-slate-50 border-slate-200 text-slate-700"
                    }`}
                  >
                    {lbl}
                  </button>
                )
              )}
            </div>

            {plTab === 0 && (
              <>
                <p className="text-center font-black text-slate-900">Which side has MORE (6 vs 3)?</p>
                <Comparison3DCanvas mode="scale" leftVal={6} rightVal={3} />
                <div className="flex justify-center gap-3">
                  <button
                    onClick={() => {
                      playSuccess();
                      setPlFeedback("Correct! Left (6) has MORE than Right (3)! 6 > 3");
                      say("Correct! Six is greater than three!");
                    }}
                    className="px-6 py-3 rounded-2xl bg-rose-500 text-white font-black text-sm cursor-pointer"
                  >
                    Left Side (6)
                  </button>
                  <button
                    onClick={() => {
                      playError();
                      setPlFeedback("Try again! Look at which side tilts lower.");
                      say("Try again! Which side has more?");
                    }}
                    className="px-6 py-3 rounded-2xl bg-blue-500 text-white font-black text-sm cursor-pointer"
                  >
                    Right Side (3)
                  </button>
                </div>
              </>
            )}

            {plTab === 1 && (
              <>
                <p className="text-center font-black text-slate-900">Which side has FEWER (2 vs 5)?</p>
                <Comparison3DCanvas mode="scale" leftVal={2} rightVal={5} />
                <div className="flex justify-center gap-3">
                  <button
                    onClick={() => {
                      playSuccess();
                      setPlFeedback("Correct! Left (2) has FEWER than Right (5)! 2 < 5");
                      say("Correct! Two is less than five!");
                    }}
                    className="px-6 py-3 rounded-2xl bg-rose-500 text-white font-black text-sm cursor-pointer"
                  >
                    Left Side (2)
                  </button>
                  <button
                    onClick={() => {
                      playError();
                      setPlFeedback("Try again! Which side has fewer objects?");
                      say("Try again! Look for the smaller group.");
                    }}
                    className="px-6 py-3 rounded-2xl bg-blue-500 text-white font-black text-sm cursor-pointer"
                  >
                    Right Side (5)
                  </button>
                </div>
              </>
            )}

            {plTab === 2 && (
              <>
                <p className="text-center font-black text-slate-900">
                  Make both sides EQUAL (4 = {plEqRight})!
                </p>
                <Comparison3DCanvas mode="scale" leftVal={4} rightVal={plEqRight} />
                <div className="flex justify-center gap-3">
                  <button
                    onClick={() => {
                      playPop();
                      const n = Math.min(7, plEqRight + 1);
                      setPlEqRight(n);
                      if (n === 4) {
                        playSuccess();
                        setPlFeedback("Balanced! 4 = 4!");
                        say("Balanced! Four is equal to four!");
                      }
                    }}
                    className="px-5 py-3 rounded-2xl bg-emerald-600 text-white font-black text-sm flex items-center gap-1 cursor-pointer"
                  >
                    <Plus className="w-4 h-4" /> Add 1 to Right
                  </button>
                  <button
                    onClick={() => {
                      playPop();
                      const n = Math.max(1, plEqRight - 1);
                      setPlEqRight(n);
                      if (n === 4) {
                        playSuccess();
                        setPlFeedback("Balanced! 4 = 4!");
                        say("Balanced! Four is equal to four!");
                      }
                    }}
                    className="px-5 py-3 rounded-2xl bg-slate-700 text-white font-black text-sm flex items-center gap-1 cursor-pointer"
                  >
                    <Minus className="w-4 h-4" /> Remove 1
                  </button>
                </div>
              </>
            )}

            {plTab === 3 && (
              <>
                <p className="text-center font-black text-slate-900">Choose the right symbol: 8 ___ 5</p>
                <Comparison3DCanvas mode="station" leftVal={8} rightVal={5} centerSymbol={plFeedback.startsWith("Correct") ? ">" : "?"} />
                <div className="flex justify-center gap-4">
                  {([">", "<", "="] as CompareSym[]).map((sym) => (
                    <button
                      key={sym}
                      onClick={() => {
                        if (sym === ">") {
                          playSuccess();
                          setPlFeedback("Correct! 8 > 5 (Eight is greater than five)!");
                          say("Correct! Eight is greater than five!");
                        } else {
                          playError();
                          setPlFeedback("Try again! 8 is bigger than 5.");
                          say("Try again! Eight is bigger than five.");
                        }
                      }}
                      className="w-20 h-20 rounded-2xl bg-indigo-600 text-white font-black text-4xl cursor-pointer"
                    >
                      {sym}
                    </button>
                  ))}
                </div>
              </>
            )}

            {plTab === 4 && (
              <>
                <p className="text-center font-black text-slate-900">Compare: 27 ___ 41</p>
                <Comparison3DCanvas mode="station" leftVal={27} rightVal={41} centerSymbol={plFeedback.startsWith("Correct") ? "<" : "?"} />
                <div className="flex justify-center gap-4">
                  {([">", "<", "="] as CompareSym[]).map((sym) => (
                    <button
                      key={sym}
                      onClick={() => {
                        if (sym === "<") {
                          playSuccess();
                          setPlFeedback("Correct! 27 < 41 (Twenty-seven is less than forty-one)!");
                          say("Correct! Twenty-seven is less than forty-one!");
                        } else {
                          playError();
                          setPlFeedback("Try again! 27 is smaller than 41.");
                          say("Try again! Twenty-seven is smaller than forty-one.");
                        }
                      }}
                      className="w-20 h-20 rounded-2xl bg-emerald-600 text-white font-black text-4xl cursor-pointer"
                    >
                      {sym}
                    </button>
                  ))}
                </div>
              </>
            )}

            {plFeedback && (
              <div className="text-center font-black text-sm sm:text-base text-emerald-800 bg-emerald-50 py-2.5 px-4 rounded-2xl">
                {plFeedback}
              </div>
            )}

            <div className="flex justify-end pt-2">
              <button
                onClick={() => {
                  playClick();
                  setSeed((s) => s + 1);
                  setPtIdx(0);
                  setPtCorrectFirst(0);
                  resetPtState();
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
            key={`${seed}-${ptIdx}`}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white rounded-3xl border border-slate-200 shadow-sm p-4 sm:p-6 space-y-4"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="px-3 py-1 rounded-full bg-amber-100 text-amber-800 font-black text-xs">
                Game {ptIdx + 1} of 10
              </span>
              <button
                onClick={() => say(getPtTitle(ptIdx))}
                className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-black text-xs flex items-center gap-1.5 cursor-pointer"
              >
                <Volume2 className="w-3.5 h-3.5" />
                <span>Hear Again</span>
              </button>
            </div>

            <h3 className="text-lg sm:text-xl font-black text-slate-900 text-center">
              {getPtTitle(ptIdx)}
            </h3>

            {/* GAME 1: Seesaw Challenge */}
            {ptIdx === 0 && (
              <>
                <Comparison3DCanvas mode="scale" leftVal={ptLeftCount} rightVal={ses.g1Right} />
                <div className="flex justify-center">
                  <button
                    disabled={ptSolved}
                    onClick={() => {
                      playPop();
                      const n = ptLeftCount + 1;
                      setPtLeftCount(n);
                      if (n > ses.g1Right) {
                        playSuccess();
                        setPtFeedback(`Awesome! ${n} > ${ses.g1Right}! Left side is heavier!`);
                        say(`Awesome! ${numberToWords(n)} is greater than ${numberToWords(ses.g1Right)}!`);
                        finishPt("lkg4-pt-1-seesaw", true);
                      }
                    }}
                    className="px-6 py-3 rounded-2xl bg-rose-500 text-white font-black text-sm flex items-center gap-1.5 cursor-pointer"
                  >
                    <Plus className="w-4 h-4" /> Add 1 to Left ({ptLeftCount} vs {ses.g1Right})
                  </button>
                </div>
              </>
            )}

            {/* GAME 2: Fruit Basket Battle */}
            {ptIdx === 1 && (
              <>
                <Comparison3DCanvas mode="scale" leftVal={ses.g2Left} rightVal={ses.g2Right} />
                <div className="flex justify-center gap-3">
                  {[
                    { id: "left", val: ses.g2Left, label: `Left Basket (${ses.g2Left})` },
                    { id: "right", val: ses.g2Right, label: `Right Basket (${ses.g2Right})` },
                  ].map((b) => (
                    <button
                      key={b.id}
                      disabled={ptSolved}
                      onClick={() => {
                        const maxVal = Math.max(ses.g2Left, ses.g2Right);
                        if (b.val === maxVal) {
                          playSuccess();
                          setPtFeedback(`Correct! ${b.val} is MORE!`);
                          say(`Correct! ${numberToWords(b.val)} is more!`);
                          finishPt("lkg4-pt-2-baskets", !ptHadMistake);
                        } else {
                          playError();
                          setPtHadMistake(true);
                          setPtFeedback("Try again! Pick the basket with MORE fruits.");
                        }
                      }}
                      className="px-6 py-3 rounded-2xl bg-indigo-600 text-white font-black text-sm cursor-pointer"
                    >
                      {b.label}
                    </button>
                  ))}
                </div>
              </>
            )}

            {/* GAME 3: Animal Race (Pick FEWER) */}
            {ptIdx === 2 && (
              <>
                <Comparison3DCanvas mode="scale" leftVal={ses.g3Left} rightVal={ses.g3Right} />
                <div className="flex justify-center gap-3">
                  {[
                    { id: "left", val: ses.g3Left, label: `Team A (${ses.g3Left})` },
                    { id: "right", val: ses.g3Right, label: `Team B (${ses.g3Right})` },
                  ].map((b) => (
                    <button
                      key={b.id}
                      disabled={ptSolved}
                      onClick={() => {
                        const minVal = Math.min(ses.g3Left, ses.g3Right);
                        if (b.val === minVal) {
                          playSuccess();
                          setPtFeedback(`Correct! ${b.val} has FEWER!`);
                          say(`Correct! ${numberToWords(b.val)} is fewer!`);
                          finishPt("lkg4-pt-3-race", !ptHadMistake);
                        } else {
                          playError();
                          setPtHadMistake(true);
                          setPtFeedback("Try again! Pick the group with FEWER.");
                        }
                      }}
                      className="px-6 py-3 rounded-2xl bg-emerald-600 text-white font-black text-sm cursor-pointer"
                    >
                      {b.label}
                    </button>
                  ))}
                </div>
              </>
            )}

            {/* GAME 4: Balance the Scale */}
            {ptIdx === 3 && (
              <>
                <Comparison3DCanvas mode="scale" leftVal={ses.g4Target} rightVal={ptRightCount} />
                <div className="flex justify-center gap-3">
                  <button
                    disabled={ptSolved}
                    onClick={() => {
                      playPop();
                      const n = Math.min(9, ptRightCount + 1);
                      setPtRightCount(n);
                      if (n === ses.g4Target) {
                        playSuccess();
                        setPtFeedback(`Balanced! ${ses.g4Target} = ${n}!`);
                        say(`Balanced! ${numberToWords(n)} equals ${numberToWords(n)}!`);
                        finishPt("lkg4-pt-4-balance", true);
                      }
                    }}
                    className="px-5 py-3 rounded-2xl bg-blue-600 text-white font-black text-sm flex items-center gap-1 cursor-pointer"
                  >
                    <Plus className="w-4 h-4" /> Add 1 ({ptRightCount})
                  </button>
                  <button
                    disabled={ptSolved || ptRightCount <= 0}
                    onClick={() => {
                      playPop();
                      const n = Math.max(0, ptRightCount - 1);
                      setPtRightCount(n);
                      if (n === ses.g4Target) {
                        playSuccess();
                        setPtFeedback(`Balanced! ${ses.g4Target} = ${n}!`);
                        finishPt("lkg4-pt-4-balance", true);
                      }
                    }}
                    className="px-5 py-3 rounded-2xl bg-slate-700 text-white font-black text-sm flex items-center gap-1 cursor-pointer"
                  >
                    <Minus className="w-4 h-4" /> Remove 1
                  </button>
                </div>
              </>
            )}

            {/* GAME 5: Symbol Bridge (Drag or Tap >, <, =) */}
            {ptIdx === 4 && (
              <>
                <div
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={(e) => {
                    e.preventDefault();
                    const sym = e.dataTransfer.getData("text/plain") as CompareSym;
                    const ans = getSymbol(ses.g5A, ses.g5B);
                    if (sym === ans) {
                      playSuccess();
                      setPtFeedback(`Correct! ${ses.g5A} ${ans} ${ses.g5B}!`);
                      say(`Correct! ${numberToWords(ses.g5A)} is ${symbolToWords(ans)} ${numberToWords(ses.g5B)}!`);
                      finishPt("lkg4-pt-5-bridge", !ptHadMistake);
                    } else {
                      playError();
                      setPtHadMistake(true);
                      setPtFeedback("Try another symbol!");
                    }
                  }}
                >
                  <Comparison3DCanvas
                    mode="station"
                    leftVal={ses.g5A}
                    rightVal={ses.g5B}
                    centerSymbol={ptSolved ? getSymbol(ses.g5A, ses.g5B) : "?"}
                  />
                </div>
                <div className="flex justify-center gap-4">
                  {([">", "<", "="] as CompareSym[]).map((sym) => (
                    <button
                      key={sym}
                      disabled={ptSolved}
                      draggable={!ptSolved}
                      onDragStart={(e) => e.dataTransfer.setData("text/plain", sym)}
                      onClick={() => {
                        const ans = getSymbol(ses.g5A, ses.g5B);
                        if (sym === ans) {
                          playSuccess();
                          setPtFeedback(`Correct! ${ses.g5A} ${ans} ${ses.g5B}!`);
                          say(`Correct! ${numberToWords(ses.g5A)} is ${symbolToWords(ans)} ${numberToWords(ses.g5B)}!`);
                          finishPt("lkg4-pt-5-bridge", !ptHadMistake);
                        } else {
                          playError();
                          setPtHadMistake(true);
                          setPtFeedback("Good try! Compare both numbers carefully.");
                        }
                      }}
                      className="w-20 h-20 rounded-2xl bg-amber-500 text-white font-black text-4xl shadow-md cursor-pointer"
                    >
                      {sym}
                    </button>
                  ))}
                </div>
              </>
            )}

            {/* GAME 6: Number River (Steer Boat to GREATER) */}
            {ptIdx === 5 && (
              <>
                <Comparison3DCanvas mode="river" leftVal={ses.g6A} rightVal={ses.g6B} boatSide={ptBoatSide} />
                <div className="flex justify-center gap-3">
                  <button
                    disabled={ptSolved}
                    onClick={() => {
                      setPtBoatSide("left");
                      if (ses.g6A > ses.g6B) {
                        playSuccess();
                        setPtFeedback(`Great sailing! ${ses.g6A} is GREATER than ${ses.g6B}!`);
                        say(`Great sailing! ${numberToWords(ses.g6A)} is greater!`);
                        finishPt("lkg4-pt-6-river", !ptHadMistake);
                      } else {
                        playError();
                        setPtHadMistake(true);
                        setPtFeedback("Steer to the other bank for the GREATER number!");
                      }
                    }}
                    className="px-6 py-3 rounded-2xl bg-sky-600 text-white font-black text-sm flex items-center gap-1.5 cursor-pointer"
                  >
                    <Compass className="w-4 h-4" /> Sail Left ({ses.g6A})
                  </button>
                  <button
                    disabled={ptSolved}
                    onClick={() => {
                      setPtBoatSide("right");
                      if (ses.g6B > ses.g6A) {
                        playSuccess();
                        setPtFeedback(`Great sailing! ${ses.g6B} is GREATER than ${ses.g6A}!`);
                        say(`Great sailing! ${numberToWords(ses.g6B)} is greater!`);
                        finishPt("lkg4-pt-6-river", !ptHadMistake);
                      } else {
                        playError();
                        setPtHadMistake(true);
                        setPtFeedback("Steer to the other bank for the GREATER number!");
                      }
                    }}
                    className="px-6 py-3 rounded-2xl bg-blue-600 text-white font-black text-sm flex items-center gap-1.5 cursor-pointer"
                  >
                    <Compass className="w-4 h-4" /> Sail Right ({ses.g6B})
                  </button>
                </div>
              </>
            )}

            {/* GAME 7: Comparison Bowling (Roll down SMALLER lane) */}
            {ptIdx === 6 && (
              <>
                <Comparison3DCanvas mode="bowling" leftVal={ses.g7A} rightVal={ses.g7B} bowlingLane={ptBowlingLane} />
                <div className="flex justify-center gap-3">
                  <button
                    disabled={ptSolved}
                    onClick={() => {
                      setPtBowlingLane("left");
                      if (ses.g7A < ses.g7B) {
                        playSuccess();
                        setPtFeedback(`Strike! ${ses.g7A} is SMALLER than ${ses.g7B}!`);
                        say(`Strike! ${numberToWords(ses.g7A)} is smaller!`);
                        finishPt("lkg4-pt-7-bowling", !ptHadMistake);
                      } else {
                        playError();
                        setPtHadMistake(true);
                        setPtFeedback("Try the other lane for the SMALLER number!");
                      }
                    }}
                    className="px-6 py-3 rounded-2xl bg-rose-600 text-white font-black text-sm cursor-pointer"
                  >
                    Roll Left Lane ({ses.g7A})
                  </button>
                  <button
                    disabled={ptSolved}
                    onClick={() => {
                      setPtBowlingLane("right");
                      if (ses.g7B < ses.g7A) {
                        playSuccess();
                        setPtFeedback(`Strike! ${ses.g7B} is SMALLER than ${ses.g7A}!`);
                        say(`Strike! ${numberToWords(ses.g7B)} is smaller!`);
                        finishPt("lkg4-pt-7-bowling", !ptHadMistake);
                      } else {
                        playError();
                        setPtHadMistake(true);
                        setPtFeedback("Try the other lane for the SMALLER number!");
                      }
                    }}
                    className="px-6 py-3 rounded-2xl bg-indigo-600 text-white font-black text-sm cursor-pointer"
                  >
                    Roll Right Lane ({ses.g7B})
                  </button>
                </div>
              </>
            )}

            {/* GAME 8: Number Detective */}
            {ptIdx === 7 && (
              <div className="space-y-4 text-center">
                {!ptCluesOpen ? (
                  <button
                    onClick={() => {
                      playPop();
                      setPtCluesOpen(true);
                      say(`Clues revealed! Compare ${numberToWords(ses.g8A)} and ${numberToWords(ses.g8B)}!`);
                    }}
                    className="px-6 py-3 rounded-2xl bg-violet-600 text-white font-black text-base cursor-pointer"
                  >
                    Reveal Both Number Clues!
                  </button>
                ) : (
                  <>
                    <Comparison3DCanvas
                      mode="station"
                      leftVal={ses.g8A}
                      rightVal={ses.g8B}
                      centerSymbol={ptSolved ? getSymbol(ses.g8A, ses.g8B) : "?"}
                    />
                    <div className="flex justify-center gap-4">
                      {([">", "<", "="] as CompareSym[]).map((sym) => (
                        <button
                          key={sym}
                          disabled={ptSolved}
                          onClick={() => {
                            const ans = getSymbol(ses.g8A, ses.g8B);
                            if (sym === ans) {
                              playSuccess();
                              setPtFeedback(`Case Solved! ${ses.g8A} ${ans} ${ses.g8B}!`);
                              say(`Case solved! ${numberToWords(ses.g8A)} is ${symbolToWords(ans)} ${numberToWords(ses.g8B)}!`);
                              finishPt("lkg4-pt-8-detective", !ptHadMistake);
                            } else {
                              playError();
                              setPtHadMistake(true);
                              setPtFeedback("Check both clues again!");
                            }
                          }}
                          className="w-20 h-20 rounded-2xl bg-violet-600 text-white font-black text-4xl cursor-pointer"
                        >
                          {sym}
                        </button>
                      ))}
                    </div>
                  </>
                )}
              </div>
            )}

            {/* GAME 9: Feed the Hungry Monster */}
            {ptIdx === 8 && (
              <>
                <Comparison3DCanvas mode="scale" leftVal={ses.g9A} rightVal={ses.g9B} />
                <div className="flex justify-center gap-3">
                  <button
                    disabled={ptSolved}
                    onClick={() => {
                      if (ses.g9A > ses.g9B) {
                        playSuccess();
                        setPtFeedback(`Correct! Monster A (${ses.g9A}) got MORE!`);
                        say("Correct! Monster A got more!");
                        finishPt("lkg4-pt-9-monster", !ptHadMistake);
                      } else {
                        playError();
                        setPtHadMistake(true);
                        setPtFeedback("Try again! Who got MORE treats?");
                      }
                    }}
                    className="px-6 py-3 rounded-2xl bg-rose-500 text-white font-black text-sm cursor-pointer"
                  >
                    Monster A ({ses.g9A})
                  </button>
                  <button
                    disabled={ptSolved}
                    onClick={() => {
                      if (ses.g9B > ses.g9A) {
                        playSuccess();
                        setPtFeedback(`Correct! Monster B (${ses.g9B}) got MORE!`);
                        say("Correct! Monster B got more!");
                        finishPt("lkg4-pt-9-monster", !ptHadMistake);
                      } else {
                        playError();
                        setPtHadMistake(true);
                        setPtFeedback("Try again! Who got MORE treats?");
                      }
                    }}
                    className="px-6 py-3 rounded-2xl bg-blue-600 text-white font-black text-sm cursor-pointer"
                  >
                    Monster B ({ses.g9B})
                  </button>
                </div>
              </>
            )}

            {/* GAME 10: Comparison Wheel */}
            {ptIdx === 9 && (
              <div className="space-y-4 text-center">
                {!ptWheelSpun ? (
                  <button
                    onClick={() => {
                      playPop();
                      setPtWheelSpun(true);
                      say(`Wheel landed on ${numberToWords(ses.g10A)} and ${numberToWords(ses.g10B)}! Choose the right symbol!`);
                    }}
                    className="px-7 py-3.5 rounded-2xl bg-amber-500 hover:bg-amber-600 text-white font-black text-base inline-flex items-center gap-2 shadow-md cursor-pointer"
                  >
                    <Dices className="w-5 h-5" /> Spin the Comparison Wheel!
                  </button>
                ) : (
                  <>
                    <Comparison3DCanvas
                      mode="station"
                      leftVal={ses.g10A}
                      rightVal={ses.g10B}
                      centerSymbol={ptSolved ? getSymbol(ses.g10A, ses.g10B) : "?"}
                    />
                    <div className="flex justify-center gap-4">
                      {([">", "<", "="] as CompareSym[]).map((sym) => (
                        <button
                          key={sym}
                          disabled={ptSolved}
                          onClick={() => {
                            const ans = getSymbol(ses.g10A, ses.g10B);
                            if (sym === ans) {
                              playSuccess();
                              setPtFeedback(`Wheel Winner! ${ses.g10A} ${ans} ${ses.g10B}!`);
                              say(`Wonderful! ${numberToWords(ses.g10A)} is ${symbolToWords(ans)} ${numberToWords(ses.g10B)}!`);
                              finishPt("lkg4-pt-10-wheel", !ptHadMistake);
                            } else {
                              playError();
                              setPtHadMistake(true);
                              setPtFeedback("Try another symbol!");
                            }
                          }}
                          className="w-20 h-20 rounded-2xl bg-emerald-600 text-white font-black text-4xl cursor-pointer"
                        >
                          {sym}
                        </button>
                      ))}
                    </div>
                  </>
                )}
              </div>
            )}

            {ptFeedback && (
              <div className="text-center font-black text-sm sm:text-base text-emerald-800 bg-emerald-50 py-2.5 px-4 rounded-2xl">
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
            badgeTitle="Comparison Champion!"
            discoverExplored={true}
            playLearnCompleted={plFeedback.length > 0}
            gamesCompleted={gamesCompletedCount}
            totalGames={10}
            sessionAccuracy={finalAccuracy}
            sessionStars={earnedStars}
            accentBgClass="bg-emerald-600 hover:bg-emerald-700"
            onReplay={handleReplay}
            onGoToPlaytime={() => setSection("playtime")}
            onNextChapter={onNextChapter}
          />
        )}
      </div>
    </div>
  );
};
