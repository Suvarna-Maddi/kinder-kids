import React, { useEffect, useRef, useState, useCallback, useMemo } from "react";
import * as THREE from "three";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  Volume2,
  VolumeX,
  ChevronRight,
  ChevronUp,
  ChevronDown,
  RotateCcw,
  Trophy,
  Star,
  CheckCircle2,
  Sparkles,
  Rocket,
  Eye,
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

const SECTIONS: Array<{ id: SectionId; label: string }> = [
  { id: "discover", label: "1. Discover" },
  { id: "play_learn", label: "2. Play & Learn" },
  { id: "playtime", label: "3. Playtime" },
  { id: "my_stars", label: "4. My Stars" },
];

const CAR_COLORS = ["#ef4444", "#f97316", "#eab308", "#22c55e", "#06b6d4", "#3b82f6", "#8b5cf6"];

function randInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function uniqueOpts(answer: number, min: number, max: number): number[] {
  const s = new Set<number>([answer]);
  while (s.size < 4) s.add(randInt(min, max));
  return shuffle(Array.from(s));
}

function makePlaque(text: string, borderHex: string, missing = false): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext("2d")!;
  ctx.fillStyle = missing ? "#fef3c7" : "#ffffff";
  ctx.fillRect(0, 0, 256, 256);
  ctx.strokeStyle = missing ? "#f59e0b" : borderHex;
  ctx.lineWidth = 22;
  ctx.strokeRect(11, 11, 234, 234);
  ctx.fillStyle = missing ? "#d97706" : "#0f172a";
  ctx.font = "900 124px system-ui, -apple-system, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(text, 128, 134);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

// ---- 3D NUMBER ADVENTURE RAILWAY CANVAS ----
type RailwayMode = "railway" | "elevator" | "rocket";

const AdventureRailway3DCanvas: React.FC<{
  mode: RailwayMode;
  slots?: Array<number | null>;
  highlightIdx?: number | null;
  elevatorFloor?: number;
  elevatorBase?: number;
  rocketLaunched?: boolean;
}> = ({
  mode,
  slots = [],
  highlightIdx = null,
  elevatorFloor = 10,
  elevatorBase = 9,
  rocketLaunched = false,
}) => {
  const mountRef = useRef<HTMLDivElement>(null);
  const stateRef = useRef({ highlightIdx, elevatorFloor, elevatorBase, rocketLaunched });
  stateRef.current = { highlightIdx, elevatorFloor, elevatorBase, rocketLaunched };

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const w = container.clientWidth || 720;
    const h = container.clientHeight || 300;
    const asp = w / h;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(mode === "rocket" ? 0x0f172a : 0xdbeafe);

    const z = asp < 1.35 ? 10.0 * (1.35 / Math.max(0.75, asp)) : 8.6;
    const camera = new THREE.PerspectiveCamera(40, asp, 0.1, 80);
    camera.position.set(0, 3.1, z);
    camera.lookAt(0, 1.0, 0);

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(w, h);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(renderer.domElement);

    scene.add(new THREE.HemisphereLight(0xffffff, 0x86efac, 0.9));
    const sun = new THREE.DirectionalLight(0xfffbeb, 1.25);
    sun.position.set(6, 12, 9);
    sun.castShadow = true;
    scene.add(sun);

    const ground = new THREE.Mesh(
      new THREE.PlaneGeometry(46, 30),
      new THREE.MeshStandardMaterial({
        color: mode === "rocket" ? 0x334155 : 0x86efac,
        roughness: 0.9,
      })
    );
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    scene.add(ground);

    const carGroups: Array<{ idx: number; grp: THREE.Group }> = [];
    let elevatorCabin: THREE.Group | null = null;
    let rocketGroup: THREE.Group | null = null;

    if (mode === "railway") {
      // Sleepers + rails
      const slMat = new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.85 });
      for (let x = -10; x <= 10; x += 0.8) {
        const sl = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.08, 1.5), slMat);
        sl.position.set(x, 0.04, 0);
        scene.add(sl);
      }
      const rMat = new THREE.MeshStandardMaterial({ color: 0x64748b, metalness: 0.8, roughness: 0.25 });
      [-0.5, 0.5].forEach((rz) => {
        const r = new THREE.Mesh(new THREE.BoxGeometry(22, 0.07, 0.07), rMat);
        r.position.set(0, 0.1, rz);
        scene.add(r);
      });

      const spacing = 2.05;
      const startX = -((slots.length - 1) * spacing) / 2;
      slots.forEach((val, idx) => {
        const isMiss = val === null;
        const colHex = isMiss ? "#f59e0b" : CAR_COLORS[idx % CAR_COLORS.length];
        const grp = new THREE.Group();

        const body = new THREE.Mesh(
          new THREE.BoxGeometry(1.6, 1.05, 0.95),
          new THREE.MeshStandardMaterial({
            color: new THREE.Color(colHex),
            roughness: 0.35,
            transparent: isMiss,
            opacity: isMiss ? 0.55 : 1,
          })
        );
        body.position.y = 0.85;
        body.castShadow = true;
        grp.add(body);

        const plaque = new THREE.Mesh(
          new THREE.PlaneGeometry(0.9, 0.9),
          new THREE.MeshBasicMaterial({ map: makePlaque(isMiss ? "?" : String(val), colHex, isMiss) })
        );
        plaque.position.set(0, 0.85, 0.49);
        grp.add(plaque);

        const wMat = new THREE.MeshStandardMaterial({ color: 0x0f172a });
        [-0.48, 0.48].forEach((wx) => {
          const wh = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 1.05, 16), wMat);
          wh.rotation.x = Math.PI / 2;
          wh.position.set(wx, 0.24, 0);
          grp.add(wh);
        });

        grp.position.set(startX + idx * spacing, 0, 0);
        scene.add(grp);
        carGroups.push({ idx, grp });
      });
    } else if (mode === "elevator") {
      // 3-floor shaft: base, base+1, base+2
      const shaft = new THREE.Mesh(
        new THREE.BoxGeometry(2.6, 4.4, 1.4),
        new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.7, transparent: true, opacity: 0.55 })
      );
      shaft.position.set(0, 2.2, -0.3);
      scene.add(shaft);

      [0, 1, 2].forEach((offset) => {
        const flNum = elevatorBase + offset;
        const sign = new THREE.Mesh(
          new THREE.PlaneGeometry(0.9, 0.9),
          new THREE.MeshBasicMaterial({ map: makePlaque(String(flNum), "#6366f1") })
        );
        sign.position.set(-1.95, 0.8 + offset * 1.25, 0);
        scene.add(sign);
      });

      elevatorCabin = new THREE.Group();
      const cab = new THREE.Mesh(
        new THREE.BoxGeometry(1.5, 1.0, 1.0),
        new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.35 })
      );
      cab.castShadow = true;
      elevatorCabin.add(cab);
      elevatorCabin.position.set(0, 0.8 + (elevatorFloor - elevatorBase) * 1.25, 0.1);
      scene.add(elevatorCabin);
    } else if (mode === "rocket") {
      rocketGroup = new THREE.Group();
      const body = new THREE.Mesh(
        new THREE.CylinderGeometry(0.45, 0.52, 1.85, 20),
        new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.3 })
      );
      body.position.y = 1.1;
      body.castShadow = true;
      rocketGroup.add(body);

      const nose = new THREE.Mesh(
        new THREE.ConeGeometry(0.45, 0.75, 20),
        new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.3 })
      );
      nose.position.y = 2.4;
      rocketGroup.add(nose);

      const flame = new THREE.Mesh(
        new THREE.ConeGeometry(0.35, 0.8, 12),
        new THREE.MeshBasicMaterial({ color: 0xf97316 })
      );
      flame.rotation.x = Math.PI;
      flame.position.y = -0.15;
      rocketGroup.add(flame);

      rocketGroup.position.set(0, 0.2, 0);
      scene.add(rocketGroup);
    }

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

      carGroups.forEach((c) => {
        const isHi = stateRef.current.highlightIdx === c.idx;
        const ty = isHi ? 0.22 + Math.sin(t * 6) * 0.06 : 0;
        c.grp.position.y += (ty - c.grp.position.y) * 0.15;
      });

      if (elevatorCabin) {
        const targetY =
          0.8 + (stateRef.current.elevatorFloor - stateRef.current.elevatorBase) * 1.25;
        elevatorCabin.position.y += (targetY - elevatorCabin.position.y) * 0.14;
      }

      if (rocketGroup) {
        const targetY = stateRef.current.rocketLaunched ? 5.5 : 0.2 + Math.sin(t * 5) * 0.03;
        rocketGroup.position.y += (targetY - rocketGroup.position.y) * 0.06;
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
  }, [mode, slots.join(","), elevatorBase]);

  return (
    <div
      ref={mountRef}
      className="w-full h-[250px] sm:h-[300px] rounded-3xl overflow-hidden border-2 border-indigo-200 shadow-inner bg-sky-50"
    />
  );
};

// ---- RANDOMIZED 10-GAME PLAYTIME SESSION ----
interface Ch5Session {
  g1Seq: number[];
  g1Opts: number[];
  g2Target: number; // find before (g2Target - 1)
  g2Opts: number[];
  g3Target: number; // find after (g3Target + 1)
  g3Opts: number[];
  g4Mid: number; // between g4Mid-1 and g4Mid+1
  g4Opts: number[];
  g5Start: number;
  g5Dir: "before" | "after";
  g6Start: number; // maze 3 steps ascending
  g7Start: number; // rocket backward countdown g7Start, g7Start-1, ?, g7Start-3
  g7Opts: number[];
  g8Start: number;
  g8Mixed: number[];
  g9ClueNum: number;
  g9Type: "before" | "after";
  g9Opts: number[];
  g10Seq: number[];
}

function createCh5Session(): Ch5Session {
  const g1Start = randInt(5, 18);
  const g1Seq = [g1Start, g1Start + 1, g1Start + 2];
  const g2Target = randInt(4, 19);
  const g3Target = randInt(10, 29);
  const g4Mid = randInt(12, 35);
  const g5Start = randInt(12, 38);
  const g5Dir: "before" | "after" = randInt(0, 1) === 0 ? "before" : "after";
  const g6Start = randInt(15, 40);
  const g7Start = randInt(10, 25);
  const g8Start = randInt(22, 45);
  const g9ClueNum = randInt(25, 48);
  const g9Type: "before" | "after" = randInt(0, 1) === 0 ? "before" : "after";
  const g10Start = randInt(18, 45);

  return {
    g1Seq,
    g1Opts: uniqueOpts(g1Start + 1, Math.max(1, g1Start - 2), Math.min(50, g1Start + 5)),
    g2Target,
    g2Opts: uniqueOpts(g2Target - 1, Math.max(1, g2Target - 4), Math.min(50, g2Target + 3)),
    g3Target,
    g3Opts: uniqueOpts(g3Target + 1, Math.max(1, g3Target - 3), Math.min(50, g3Target + 4)),
    g4Mid,
    g4Opts: uniqueOpts(g4Mid, Math.max(1, g4Mid - 3), Math.min(50, g4Mid + 3)),
    g5Start,
    g5Dir,
    g6Start,
    g7Start,
    g7Opts: uniqueOpts(g7Start - 2, Math.max(1, g7Start - 5), g7Start + 1),
    g8Start,
    g8Mixed: shuffle([g8Start, g8Start + 1, g8Start + 2, g8Start + 3]),
    g9ClueNum,
    g9Type,
    g9Opts: uniqueOpts(
      g9Type === "before" ? g9ClueNum - 1 : g9ClueNum + 1,
      Math.max(1, g9ClueNum - 3),
      Math.min(50, g9ClueNum + 3)
    ),
    g10Seq: [g10Start, g10Start + 1, g10Start + 2],
  };
}

interface Props {
  chapter: ChapterDefinition;
  onBack: () => void;
  onCompleteChapter: (scorePct: number) => void;
  onNextChapter?: () => void;
}

export const LkgCh5BeforeAfterPlayer: React.FC<Props> = ({
  chapter,
  onBack,
  onCompleteChapter,
  onNextChapter,
}) => {
  const [section, setSection] = useState<SectionId>("discover");
  const [muted, setMuted] = useState(false);

  // ---- SECTION 1: DISCOVER ----
  const [discPart, setDiscPart] = useState<0 | 1 | 2 | 3>(0);
  const [discStepNum, setDiscStepNum] = useState(22);

  // ---- SECTION 2: PLAY & LEARN ----
  const [plTab, setPlTab] = useState<0 | 1 | 2 | 3 | 4>(0);
  const [plFeedback, setPlFeedback] = useState("");
  const [plSolved, setPlSolved] = useState(false);

  // ---- SECTION 3: PLAYTIME ----
  const [seed, setSeed] = useState(0);
  const ses = useMemo(() => createCh5Session(), [seed]);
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
  const [elevFloor, setElevFloor] = useState(ses.g5Start);
  const [mazeStep, setMazeStep] = useState(0);
  const [pathPlaced, setPathPlaced] = useState<number[]>([]);
  const [memVisible, setMemVisible] = useState(true);
  const [memBuilt, setMemBuilt] = useState<number[]>([]);

  const say = useCallback(
    (text: string) => {
      speakNursery(text, muted);
    },
    [muted]
  );

  useEffect(() => {
    return () => cancelSpeech();
  }, []);

  const getPtTitle = (i: number): string => {
    switch (i) {
      case 0:
        return `1. Railway Number Rescue: Place the missing carriage (${ses.g1Seq[0]}, __, ${ses.g1Seq[2]})!`;
      case 1:
        return `2. Before Number Jump: Jump backward to the number BEFORE ${ses.g2Target}!`;
      case 2:
        return `3. After Number Race: Race forward to the number AFTER ${ses.g3Target}!`;
      case 3:
        return `4. Between the Bridges: Place the number BETWEEN ${ses.g4Mid - 1} and ${ses.g4Mid + 1}!`;
      case 4:
        return `5. Number Elevator: Move the elevator to the floor ${ses.g5Dir.toUpperCase()} ${ses.g5Start}!`;
      case 5:
        return `6. Number Maze: Follow the sequence starting at ${ses.g6Start} (${ses.g6Start} → ${ses.g6Start + 1} → ${ses.g6Start + 2})!`;
      case 6:
        return `7. Backward Rocket Countdown: ${ses.g7Start}, ${ses.g7Start - 1}, __, ${ses.g7Start - 3}!`;
      case 7:
        return `8. Number Puzzle Path: Drag or tap tiles in order from ${ses.g8Start} to ${ses.g8Start + 3}!`;
      case 8:
        return `9. Station Master: Guide the train to the number ${ses.g9Type.toUpperCase()} ${ses.g9ClueNum}!`;
      default:
        return "10. Sequence Memory: Watch the 3-number sequence, then rebuild it in order!";
    }
  };

  useEffect(() => {
    if (section === "discover") {
      say("Welcome to the Number Adventure Railway! Five comes before six, seven comes after six, and five is between four and six!");
    } else if (section === "play_learn") {
      say("Let's practice Before, After, and Between!");
    } else if (section === "playtime") {
      say(getPtTitle(ptIdx));
    } else if (section === "my_stars") {
      announceMyStars(earnedStars, chapter.title, muted);
    }
  }, [section]);

  useEffect(() => {
    if (section === "playtime" && ptIdx === 9 && !ptSolved) {
      setMemVisible(true);
      const t = window.setTimeout(() => setMemVisible(false), 3000);
      return () => window.clearTimeout(t);
    }
  }, [section, ptIdx, ptSolved]);

  const finishPt = (gameId: string, firstTry: boolean) => {
    logActivityAttempt({
      chapterId: chapter.id,
      conceptId: "lkg-before-after-between",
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

  const resetPtState = (nextIdx?: number) => {
    setPtSolved(false);
    setPtFeedback("");
    setPtHadMistake(false);
    setElevFloor(ses.g5Start);
    setMazeStep(0);
    setPathPlaced([]);
    setMemBuilt([]);
    setMemVisible(true);
    setPtStartTime(Date.now());
    if (nextIdx === 4) setElevFloor(ses.g5Start);
  };

  const handleNextPt = () => {
    playClick();
    if (ptIdx + 1 < 10) {
      const next = ptIdx + 1;
      setPtIdx(next);
      resetPtState(next);
      say(getPtTitle(next));
    } else {
      const scorePct = Math.round((ptCorrectFirst / 10) * 100);
      const stars =
        scorePct >= 90 ? 5 : scorePct >= 75 ? 4 : scorePct >= 55 ? 3 : scorePct >= 35 ? 2 : 1;
      setFinalAccuracy(scorePct);
      setEarnedStars(stars);
      setGamesCompletedCount(10);
      recordAssessmentCompletion(chapter.id, "lkg-before-after-between", ptCorrectFirst, 10, stars);
      onCompleteChapter(scorePct);
      setSection("my_stars");
    }
  };

  const handlePathPick = (num: number) => {
    if (ptSolved || pathPlaced.includes(num)) return;
    const exp = ses.g8Start + pathPlaced.length;
    if (num === exp) {
      playPop();
      const next = [...pathPlaced, num];
      setPathPlaced(next);
      if (next.length === 4) {
        playSuccess();
        setPtFeedback(`Path complete! ${ses.g8Start}–${ses.g8Start + 3}!`);
        say("Path complete! Great job!");
        finishPt("lkg5-pt-8-path", !ptHadMistake);
      }
    } else {
      playError();
      setPtHadMistake(true);
      setPtFeedback(`Find ${exp} next!`);
    }
  };

  const handleReplay = () => {
    playClick();
    setSeed((s) => s + 1);
    setDiscPart(0);
    setPlTab(0);
    setPlFeedback("");
    setPlSolved(false);
    setPtIdx(0);
    setPtCorrectFirst(0);
    resetPtState(0);
    setSection("discover");
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-indigo-50 via-white to-sky-50/40 pb-16">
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
              LKG Ch 5: Before, After &amp; Between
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
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
              {["A. Before", "B. After", "C. Between", "D. Forward / Back"].map((lbl, i) => (
                <button
                  key={lbl}
                  onClick={() => {
                    playClick();
                    setDiscPart(i as 0 | 1 | 2 | 3);
                    if (i === 0) say("Five comes before six!");
                    else if (i === 1) say("Seven comes after six!");
                    else if (i === 2) say("Five comes between four and six!");
                    else say("Tap Forward or Backward to move along the railway!");
                  }}
                  className={`py-2 px-2 rounded-2xl font-black text-xs cursor-pointer border-2 ${
                    discPart === i
                      ? "bg-indigo-600 text-white border-indigo-700"
                      : "bg-slate-50 text-slate-700 border-slate-200"
                  }`}
                >
                  {lbl}
                </button>
              ))}
            </div>

            <NurseryGuidanceBanner
              kind="listen"
              instruction="Watch the highlighted 3D train carriage to see Before, After, and Between!"
              onReplayVoice={() =>
                say(
                  discPart === 0
                    ? "Five comes before six!"
                    : discPart === 1
                    ? "Seven comes after six!"
                    : discPart === 2
                    ? "Five comes between four and six!"
                    : "Tap Forward or Backward to count along the track!"
                )
              }
            />

            <AdventureRailway3DCanvas
              mode="railway"
              slots={
                discPart === 0
                  ? [4, 5, 6]
                  : discPart === 1
                  ? [6, 7, 8]
                  : discPart === 2
                  ? [4, 5, 6]
                  : [discStepNum - 1, discStepNum, discStepNum + 1]
              }
              highlightIdx={discPart === 0 ? 1 : discPart === 1 ? 1 : discPart === 2 ? 1 : 1}
            />

            {discPart === 3 ? (
              <div className="flex justify-center gap-3">
                <button
                  onClick={() => {
                    playPop();
                    const n = Math.max(2, discStepNum - 1);
                    setDiscStepNum(n);
                    say(`Backward to ${numberToWords(n)}!`);
                  }}
                  className="px-5 py-2.5 rounded-2xl bg-slate-800 text-white font-black text-sm cursor-pointer"
                >
                  ← Count Backward
                </button>
                <button
                  onClick={() => {
                    playPop();
                    const n = Math.min(49, discStepNum + 1);
                    setDiscStepNum(n);
                    say(`Forward to ${numberToWords(n)}!`);
                  }}
                  className="px-5 py-2.5 rounded-2xl bg-indigo-600 text-white font-black text-sm cursor-pointer"
                >
                  Count Forward →
                </button>
              </div>
            ) : (
              <div className="text-center font-black text-base text-indigo-900 bg-indigo-50 py-3 rounded-2xl">
                {discPart === 0
                  ? "5 comes BEFORE 6 (4 → 5 → 6)"
                  : discPart === 1
                  ? "7 comes AFTER 6 (6 → 7 → 8)"
                  : "5 comes BETWEEN 4 and 6 (4 → 5 → 6)"}
              </div>
            )}

            <div className="flex justify-end pt-2">
              <button
                onClick={() => {
                  playClick();
                  setSection("play_learn");
                }}
                className="px-6 py-3 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white font-black text-sm flex items-center gap-2 shadow-sm cursor-pointer"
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
              {["1. Before?", "2. After?", "3. Between?", "4. Train Gap", "5. Forward/Back"].map(
                (lbl, idx) => (
                  <button
                    key={lbl}
                    onClick={() => {
                      playClick();
                      setPlTab(idx as 0 | 1 | 2 | 3 | 4);
                      setPlFeedback("");
                      setPlSolved(false);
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

            {(() => {
              const cfg = [
                { q: "What comes BEFORE 8?", slots: [plSolved ? 7 : null, 8, 9], ans: 7, opts: [5, 7, 9, 10] },
                { q: "What comes AFTER 12?", slots: [11, 12, plSolved ? 13 : null], ans: 13, opts: [10, 13, 14, 15] },
                { q: "What comes BETWEEN 21 and 23?", slots: [21, plSolved ? 22 : null, 23], ans: 22, opts: [20, 22, 24, 25] },
                { q: "Complete the Train: 34, __, 36", slots: [34, plSolved ? 35 : null, 36], ans: 35, opts: [32, 35, 37, 39] },
                { q: "Count Backward: 20, 19, __", slots: [20, 19, plSolved ? 18 : null], ans: 18, opts: [16, 18, 21, 22] },
              ][plTab];
              return (
                <>
                  <p className="text-center font-black text-slate-900">{cfg.q}</p>
                  <AdventureRailway3DCanvas mode="railway" slots={cfg.slots} highlightIdx={plTab === 0 ? 0 : plTab === 1 || plTab === 4 ? 2 : 1} />
                  <div className="flex justify-center gap-3 flex-wrap">
                    {cfg.opts.map((opt) => (
                      <button
                        key={opt}
                        onClick={() => {
                          if (opt === cfg.ans) {
                            playSuccess();
                            setPlSolved(true);
                            setPlFeedback(`Wonderful! ${opt} is right!`);
                            say(`Wonderful! ${numberToWords(opt)}!`);
                          } else {
                            playError();
                            setPlFeedback("Good try! Look at the numbers next to it.");
                            say("Good try! Try again.");
                          }
                        }}
                        className="w-16 h-16 rounded-2xl bg-indigo-600 text-white font-black text-2xl cursor-pointer"
                      >
                        {opt}
                      </button>
                    ))}
                  </div>
                </>
              );
            })()}

            {plFeedback && (
              <div className="text-center font-black text-sm sm:text-base text-indigo-800 bg-indigo-50 py-2.5 px-4 rounded-2xl">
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
                  resetPtState(0);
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

            {/* GAME 1: Railway Number Rescue */}
            {ptIdx === 0 && (
              <>
                <AdventureRailway3DCanvas
                  mode="railway"
                  slots={[ses.g1Seq[0], ptSolved ? ses.g1Seq[1] : null, ses.g1Seq[2]]}
                  highlightIdx={1}
                />
                <div className="flex justify-center gap-3 flex-wrap">
                  {ses.g1Opts.map((opt) => (
                    <button
                      key={opt}
                      disabled={ptSolved}
                      onClick={() => {
                        if (opt === ses.g1Seq[1]) {
                          playSuccess();
                          setPtFeedback(`Rescued! ${opt} fits in the train!`);
                          say(`Wonderful! ${numberToWords(opt)}!`);
                          finishPt("lkg5-pt-1-rescue", !ptHadMistake);
                        } else {
                          playError();
                          setPtHadMistake(true);
                          setPtFeedback("Try another carriage!");
                        }
                      }}
                      className="w-16 h-16 rounded-2xl bg-indigo-600 text-white font-black text-2xl cursor-pointer"
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              </>
            )}

            {/* GAME 2: Before Number Jump */}
            {ptIdx === 1 && (
              <>
                <AdventureRailway3DCanvas
                  mode="railway"
                  slots={[ptSolved ? ses.g2Target - 1 : null, ses.g2Target]}
                  highlightIdx={0}
                />
                <div className="flex justify-center gap-3 flex-wrap">
                  {ses.g2Opts.map((opt) => (
                    <button
                      key={opt}
                      disabled={ptSolved}
                      onClick={() => {
                        if (opt === ses.g2Target - 1) {
                          playSuccess();
                          setPtFeedback(`Great jump! ${opt} comes right before ${ses.g2Target}!`);
                          say(`Great jump! ${numberToWords(opt)}!`);
                          finishPt("lkg5-pt-2-jump", !ptHadMistake);
                        } else {
                          playError();
                          setPtHadMistake(true);
                          setPtFeedback("Jump one number backward!");
                        }
                      }}
                      className="w-16 h-16 rounded-2xl bg-emerald-600 text-white font-black text-2xl cursor-pointer"
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              </>
            )}

            {/* GAME 3: After Number Race */}
            {ptIdx === 2 && (
              <>
                <AdventureRailway3DCanvas
                  mode="railway"
                  slots={[ses.g3Target, ptSolved ? ses.g3Target + 1 : null]}
                  highlightIdx={1}
                />
                <div className="flex justify-center gap-3 flex-wrap">
                  {ses.g3Opts.map((opt) => (
                    <button
                      key={opt}
                      disabled={ptSolved}
                      onClick={() => {
                        if (opt === ses.g3Target + 1) {
                          playSuccess();
                          setPtFeedback(`Zoom! ${opt} comes right after ${ses.g3Target}!`);
                          say(`Zoom! ${numberToWords(opt)}!`);
                          finishPt("lkg5-pt-3-race", !ptHadMistake);
                        } else {
                          playError();
                          setPtHadMistake(true);
                          setPtFeedback("Race one number forward!");
                        }
                      }}
                      className="w-16 h-16 rounded-2xl bg-rose-600 text-white font-black text-2xl cursor-pointer"
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              </>
            )}

            {/* GAME 4: Between the Bridges */}
            {ptIdx === 3 && (
              <>
                <AdventureRailway3DCanvas
                  mode="railway"
                  slots={[ses.g4Mid - 1, ptSolved ? ses.g4Mid : null, ses.g4Mid + 1]}
                  highlightIdx={1}
                />
                <div className="flex justify-center gap-3 flex-wrap">
                  {ses.g4Opts.map((opt) => (
                    <button
                      key={opt}
                      disabled={ptSolved}
                      onClick={() => {
                        if (opt === ses.g4Mid) {
                          playSuccess();
                          setPtFeedback(`Bridge built! ${opt} is between ${ses.g4Mid - 1} and ${ses.g4Mid + 1}!`);
                          say(`Bridge built! ${numberToWords(opt)}!`);
                          finishPt("lkg5-pt-4-bridge", !ptHadMistake);
                        } else {
                          playError();
                          setPtHadMistake(true);
                          setPtFeedback("Find the middle number!");
                        }
                      }}
                      className="w-16 h-16 rounded-2xl bg-amber-500 text-white font-black text-2xl cursor-pointer"
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              </>
            )}

            {/* GAME 5: Number Elevator (Move Up +1 or Down -1) */}
            {ptIdx === 4 && (
              <>
                <AdventureRailway3DCanvas
                  mode="elevator"
                  elevatorBase={ses.g5Start - 1}
                  elevatorFloor={elevFloor}
                />
                <div className="flex justify-center gap-3">
                  <button
                    disabled={ptSolved}
                    onClick={() => {
                      playPop();
                      const nextF = ses.g5Start + 1;
                      setElevFloor(nextF);
                      if (ses.g5Dir === "after") {
                        playSuccess();
                        setPtFeedback(`Ding! Floor ${nextF} is right AFTER ${ses.g5Start}!`);
                        say(`Ding! Floor ${numberToWords(nextF)}!`);
                        finishPt("lkg5-pt-5-elevator", !ptHadMistake);
                      } else {
                        playError();
                        setPtHadMistake(true);
                        setPtFeedback(`That went UP! Go DOWN for the floor BEFORE ${ses.g5Start}.`);
                      }
                    }}
                    className="px-5 py-3 rounded-2xl bg-emerald-600 text-white font-black text-sm flex items-center gap-1 cursor-pointer"
                  >
                    <ChevronUp className="w-5 h-5" /> Go Up (+1)
                  </button>
                  <button
                    disabled={ptSolved}
                    onClick={() => {
                      playPop();
                      const nextF = ses.g5Start - 1;
                      setElevFloor(nextF);
                      if (ses.g5Dir === "before") {
                        playSuccess();
                        setPtFeedback(`Ding! Floor ${nextF} is right BEFORE ${ses.g5Start}!`);
                        say(`Ding! Floor ${numberToWords(nextF)}!`);
                        finishPt("lkg5-pt-5-elevator", !ptHadMistake);
                      } else {
                        playError();
                        setPtHadMistake(true);
                        setPtFeedback(`That went DOWN! Go UP for the floor AFTER ${ses.g5Start}.`);
                      }
                    }}
                    className="px-5 py-3 rounded-2xl bg-indigo-600 text-white font-black text-sm flex items-center gap-1 cursor-pointer"
                  >
                    <ChevronDown className="w-5 h-5" /> Go Down (−1)
                  </button>
                </div>
              </>
            )}

            {/* GAME 6: Number Maze (Step 3 ascending tiles) */}
            {ptIdx === 5 && (
              <div className="space-y-3 text-center">
                <p className="text-sm font-black text-indigo-700">
                  Next tile needed: {ses.g6Start + mazeStep} ({mazeStep}/3)
                </p>
                <div className="grid grid-cols-3 gap-3 max-w-xs mx-auto">
                  {shuffle([ses.g6Start, ses.g6Start + 1, ses.g6Start + 2, ses.g6Start + 4, ses.g6Start - 2, ses.g6Start + 5]).map(
                    (tile) => {
                      const expected = ses.g6Start + mazeStep;
                      const done = tile >= ses.g6Start && tile < expected;
                      return (
                        <button
                          key={tile}
                          disabled={ptSolved || done}
                          onClick={() => {
                            if (tile === expected) {
                              playPop();
                              const next = mazeStep + 1;
                              setMazeStep(next);
                              if (next === 3) {
                                playSuccess();
                                setPtFeedback("Maze Cleared! You followed the sequence!");
                                say("Maze cleared! Great job!");
                                finishPt("lkg5-pt-6-maze", !ptHadMistake);
                              }
                            } else {
                              playError();
                              setPtHadMistake(true);
                              setPtFeedback(`Look for ${expected} next!`);
                            }
                          }}
                          className={`h-16 rounded-2xl font-black text-2xl border-2 cursor-pointer ${
                            done
                              ? "bg-emerald-500 text-white border-emerald-600"
                              : "bg-slate-50 text-slate-900 border-slate-300 hover:bg-indigo-50"
                          }`}
                        >
                          {tile}
                        </button>
                      );
                    }
                  )}
                </div>
              </div>
            )}

            {/* GAME 7: Backward Rocket Countdown */}
            {ptIdx === 6 && (
              <>
                <AdventureRailway3DCanvas mode="rocket" rocketLaunched={ptSolved} />
                <div className="flex justify-center gap-3 flex-wrap">
                  {ses.g7Opts.map((opt) => (
                    <button
                      key={opt}
                      disabled={ptSolved}
                      onClick={() => {
                        if (opt === ses.g7Start - 2) {
                          playSuccess();
                          setPtFeedback(`Blast off! ${ses.g7Start}, ${ses.g7Start - 1}, ${opt}, ${ses.g7Start - 3}!`);
                          say(`Blast off! ${numberToWords(opt)}!`);
                          finishPt("lkg5-pt-7-rocket", !ptHadMistake);
                        } else {
                          playError();
                          setPtHadMistake(true);
                          setPtFeedback("Count backward one step at a time!");
                        }
                      }}
                      className="px-5 py-3.5 rounded-2xl bg-rose-600 text-white font-black text-2xl flex items-center gap-1.5 cursor-pointer"
                    >
                      <Rocket className="w-5 h-5" /> {opt}
                    </button>
                  ))}
                </div>
              </>
            )}

            {/* GAME 8: Number Puzzle Path (Drag or Tap 4 mixed tiles) */}
            {ptIdx === 7 && (
              <div className="space-y-3">
                <div
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={(e) => {
                    e.preventDefault();
                    const n = Number(e.dataTransfer.getData("text/plain"));
                    if (!Number.isNaN(n)) handlePathPick(n);
                  }}
                  className="flex justify-center gap-3 p-3 rounded-2xl bg-indigo-50 border-2 border-dashed border-indigo-300"
                >
                  {[0, 1, 2, 3].map((i) => (
                    <div
                      key={i}
                      className={`w-16 h-16 rounded-2xl flex items-center justify-center font-black text-2xl border-2 ${
                        pathPlaced[i]
                          ? "bg-emerald-500 text-white border-emerald-600"
                          : "bg-white text-slate-400 border-slate-300"
                      }`}
                    >
                      {pathPlaced[i] ?? "?"}
                    </div>
                  ))}
                </div>
                <div className="flex justify-center gap-3">
                  {ses.g8Mixed.map((num) => {
                    const used = pathPlaced.includes(num);
                    return (
                      <button
                        key={num}
                        disabled={used || ptSolved}
                        draggable={!used && !ptSolved}
                        onDragStart={(e) => e.dataTransfer.setData("text/plain", String(num))}
                        onClick={() => handlePathPick(num)}
                        className={`w-16 h-16 rounded-2xl font-black text-2xl cursor-pointer ${
                          used ? "bg-slate-200 text-slate-400 opacity-40" : "bg-indigo-600 text-white"
                        }`}
                      >
                        {num}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* GAME 9: Station Master Challenge */}
            {ptIdx === 8 && (
              <>
                <AdventureRailway3DCanvas
                  mode="railway"
                  slots={
                    ses.g9Type === "before"
                      ? [ptSolved ? ses.g9ClueNum - 1 : null, ses.g9ClueNum]
                      : [ses.g9ClueNum, ptSolved ? ses.g9ClueNum + 1 : null]
                  }
                  highlightIdx={ses.g9Type === "before" ? 0 : 1}
                />
                <div className="flex justify-center gap-3 flex-wrap">
                  {ses.g9Opts.map((opt) => (
                    <button
                      key={opt}
                      disabled={ptSolved}
                      onClick={() => {
                        const ans = ses.g9Type === "before" ? ses.g9ClueNum - 1 : ses.g9ClueNum + 1;
                        if (opt === ans) {
                          playSuccess();
                          setPtFeedback(`All aboard! Station ${opt} is right!`);
                          say(`All aboard! Station ${numberToWords(opt)}!`);
                          finishPt("lkg5-pt-9-station", !ptHadMistake);
                        } else {
                          playError();
                          setPtHadMistake(true);
                          setPtFeedback("Check the Station Master's clue again!");
                        }
                      }}
                      className="px-5 py-3 rounded-2xl bg-sky-600 text-white font-black text-xl cursor-pointer"
                    >
                      Station {opt}
                    </button>
                  ))}
                </div>
              </>
            )}

            {/* GAME 10: Sequence Memory Challenge */}
            {ptIdx === 9 && (
              <div className="space-y-4 text-center">
                <AdventureRailway3DCanvas
                  mode="railway"
                  slots={memVisible || ptSolved ? ses.g10Seq : [memBuilt[0] ?? null, memBuilt[1] ?? null, memBuilt[2] ?? null]}
                />
                {!memVisible && !ptSolved && (
                  <>
                    <button
                      onClick={() => {
                        playClick();
                        setMemVisible(true);
                        window.setTimeout(() => setMemVisible(false), 2000);
                      }}
                      className="px-4 py-1.5 rounded-xl bg-amber-100 text-amber-900 font-black text-xs inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Eye className="w-3.5 h-3.5" /> Peek Sequence
                    </button>
                    <div className="flex justify-center gap-3">
                      {shuffle(ses.g10Seq).map((num) => {
                        const used = memBuilt.includes(num);
                        return (
                          <button
                            key={num}
                            disabled={used}
                            onClick={() => {
                              const exp = ses.g10Seq[memBuilt.length];
                              if (num === exp) {
                                playPop();
                                const next = [...memBuilt, num];
                                setMemBuilt(next);
                                if (next.length === 3) {
                                  playSuccess();
                                  setPtFeedback(`Amazing memory! ${ses.g10Seq.join(", ")}!`);
                                  say("Amazing memory!");
                                  finishPt("lkg5-pt-10-memory", !ptHadMistake);
                                }
                              } else {
                                playError();
                                setPtHadMistake(true);
                                setPtFeedback("Tap them in ascending order!");
                              }
                            }}
                            className={`w-16 h-16 rounded-2xl font-black text-2xl cursor-pointer ${
                              used ? "bg-slate-200 text-slate-400 opacity-40" : "bg-indigo-600 text-white"
                            }`}
                          >
                            {num}
                          </button>
                        );
                      })}
                    </div>
                  </>
                )}
              </div>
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
            badgeTitle="Railway Station Master!"
            discoverExplored={true}
            playLearnCompleted={plFeedback.length > 0}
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
