import React, { useEffect, useRef, useState, useCallback } from "react";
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
} from "lucide-react";
import { playClick, playPop, playSuccess, playError } from "@/lib/sounds";
import { speak, cancelSpeech } from "@/lib/tts";
import type { ChapterDefinition } from "../types";
import {
  logActivityAttempt,
  recordAssessmentCompletion,
} from "../analytics/mathAnalyticsStore";
import { NurseryGuidanceBanner } from "./NurseryGuidanceBanner";
import { announceMyStars } from "./nurseryVoiceScripts";

type SectionId = "discover" | "play_learn" | "playtime" | "my_stars";
type SceneTheme = "bridge" | "train" | "path";

const SECTIONS: Array<{ id: SectionId; label: string }> = [
  { id: "discover", label: "1. Discover" },
  { id: "play_learn", label: "2. Play & Learn" },
  { id: "playtime", label: "3. Playtime" },
  { id: "my_stars", label: "4. My Stars" },
];

const STONE_COLORS = [
  "#ef4444",
  "#f97316",
  "#eab308",
  "#22c55e",
  "#06b6d4",
  "#3b82f6",
  "#6366f1",
  "#a855f7",
  "#ec4899",
  "#14b8a6",
];

function makePlaqueTex(text: string, borderHex: string, isMissing: boolean): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext("2d")!;
  ctx.fillStyle = isMissing ? "#fef3c7" : "#ffffff";
  ctx.fillRect(0, 0, 256, 256);
  ctx.strokeStyle = isMissing ? "#f59e0b" : borderHex;
  ctx.lineWidth = 22;
  ctx.strokeRect(11, 11, 234, 234);
  ctx.fillStyle = isMissing ? "#d97706" : "#0f172a";
  ctx.font =
    text.length > 1
      ? "900 130px system-ui, -apple-system, sans-serif"
      : "900 154px system-ui, -apple-system, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(text, 128, 134);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

// ---- 3D MISSING NUMBERS ADVENTURE CANVAS (Bridge / Train / Garden Path) ----
const MissingNumbers3DCanvas: React.FC<{
  theme: SceneTheme;
  sequence: Array<number | null>;
  missingIndex: number;
  revealedValue?: number | null;
}> = ({ theme, sequence, missingIndex, revealedValue = null }) => {
  const mountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const w = container.clientWidth || 720;
    const h = container.clientHeight || 330;
    const asp = w / h;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(
      theme === "bridge" ? 0xdbeafe : theme === "train" ? 0xe0f2fe : 0xdcfce7
    );

    const z = asp < 1.35 ? 10.6 * (1.35 / Math.max(0.75, asp)) : 9.2;
    const camera = new THREE.PerspectiveCamera(40, asp, 0.1, 80);
    camera.position.set(0, 3.3, z);
    camera.lookAt(0, 0.75, 0);

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(w, h);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(renderer.domElement);

    // Lighting
    scene.add(new THREE.HemisphereLight(0xffffff, 0x86efac, 0.9));
    const sun = new THREE.DirectionalLight(0xfffbeb, 1.2);
    sun.position.set(6, 12, 9);
    sun.castShadow = true;
    sun.shadow.mapSize.set(1024, 1024);
    scene.add(sun);

    // Environment base per theme
    if (theme === "bridge") {
      // Sparkling blue river + green banks
      const river = new THREE.Mesh(
        new THREE.PlaneGeometry(40, 26),
        new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.2, metalness: 0.1 })
      );
      river.rotation.x = -Math.PI / 2;
      river.position.y = -0.35;
      scene.add(river);

      const bridgeDeck = new THREE.Mesh(
        new THREE.BoxGeometry(12.5, 0.22, 2.5),
        new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.85 })
      );
      bridgeDeck.position.set(0, 0.05, 0);
      bridgeDeck.receiveShadow = true;
      scene.add(bridgeDeck);

      // Wooden railings
      const railMat = new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.8 });
      const backRail = new THREE.Mesh(new THREE.BoxGeometry(12.5, 0.12, 0.12), railMat);
      backRail.position.set(0, 0.85, -1.15);
      scene.add(backRail);
      [-5.5, -2.75, 0, 2.75, 5.5].forEach((px) => {
        const post = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.9, 0.16), railMat);
        post.position.set(px, 0.45, -1.15);
        scene.add(post);
      });
    } else if (theme === "train") {
      const grass = new THREE.Mesh(
        new THREE.PlaneGeometry(40, 26),
        new THREE.MeshStandardMaterial({ color: 0x86efac, roughness: 0.9 })
      );
      grass.rotation.x = -Math.PI / 2;
      grass.receiveShadow = true;
      scene.add(grass);

      // Rails & sleepers
      const sleeperMat = new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.85 });
      for (let x = -9; x <= 9; x += 0.8) {
        const sl = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.08, 1.5), sleeperMat);
        sl.position.set(x, 0.04, 0);
        scene.add(sl);
      }
      const railMat = new THREE.MeshStandardMaterial({ color: 0x64748b, metalness: 0.8, roughness: 0.25 });
      [-0.5, 0.5].forEach((rz) => {
        const r = new THREE.Mesh(new THREE.BoxGeometry(20, 0.07, 0.07), railMat);
        r.position.set(0, 0.1, rz);
        scene.add(r);
      });
    } else {
      // Garden adventure path
      const grass = new THREE.Mesh(
        new THREE.PlaneGeometry(40, 26),
        new THREE.MeshStandardMaterial({ color: 0x4ade80, roughness: 0.9 })
      );
      grass.rotation.x = -Math.PI / 2;
      grass.receiveShadow = true;
      scene.add(grass);

      const dirtPath = new THREE.Mesh(
        new THREE.BoxGeometry(13.5, 0.06, 2.6),
        new THREE.MeshStandardMaterial({ color: 0xfde68a, roughness: 0.95 })
      );
      dirtPath.position.set(0, 0.03, 0);
      dirtPath.receiveShadow = true;
      scene.add(dirtPath);
    }

    // Build Sequence Items
    const count = sequence.length;
    const spacing = count <= 4 ? 2.25 : 1.95;
    const startX = -((count - 1) * spacing) / 2;

    const itemGroups: Array<{ idx: number; group: THREE.Group; isMissingSlot: boolean }> = [];

    sequence.forEach((val, idx) => {
      const displayVal = idx === missingIndex && revealedValue !== null ? revealedValue : val;
      const isMissing = displayVal === null;
      const isNeighbor = idx === missingIndex - 1 || idx === missingIndex + 1;
      const colHex =
        displayVal !== null
          ? STONE_COLORS[(displayVal - 1) % STONE_COLORS.length]
          : "#f59e0b";

      const grp = new THREE.Group();

      if (theme === "train") {
        // Train carriage
        const body = new THREE.Mesh(
          new THREE.BoxGeometry(1.55, 1.05, 0.95),
          new THREE.MeshStandardMaterial({
            color: new THREE.Color(colHex),
            roughness: 0.35,
            transparent: isMissing,
            opacity: isMissing ? 0.55 : 1,
            emissive: isNeighbor ? new THREE.Color(colHex) : new THREE.Color(0x000000),
            emissiveIntensity: isNeighbor ? 0.2 : 0,
          })
        );
        body.position.y = 0.82;
        body.castShadow = true;
        grp.add(body);

        // Wheels
        const wMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.4 });
        [-0.45, 0.45].forEach((wx) => {
          const wh = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 1.05, 16), wMat);
          wh.rotation.x = Math.PI / 2;
          wh.position.set(wx, 0.24, 0);
          grp.add(wh);
        });

        const plaque = new THREE.Mesh(
          new THREE.PlaneGeometry(0.88, 0.88),
          new THREE.MeshBasicMaterial({
            map: makePlaqueTex(isMissing ? "?" : String(displayVal), colHex, isMissing),
          })
        );
        plaque.position.set(0, 0.82, 0.49);
        grp.add(plaque);
      } else {
        // Stepping stone / 3D Number Block
        const pedestal = new THREE.Mesh(
          new THREE.CylinderGeometry(0.74, 0.82, 0.32, 24),
          new THREE.MeshStandardMaterial({
            color: isMissing ? 0xfef08a : new THREE.Color(colHex),
            roughness: 0.45,
            emissive: isNeighbor ? new THREE.Color(colHex) : new THREE.Color(0x000000),
            emissiveIntensity: isNeighbor ? 0.22 : 0,
          })
        );
        pedestal.position.y = 0.26;
        pedestal.castShadow = true;
        grp.add(pedestal);

        const block = new THREE.Mesh(
          new THREE.BoxGeometry(1.06, 1.06, 0.42),
          new THREE.MeshStandardMaterial({
            color: new THREE.Color(colHex),
            roughness: 0.3,
            transparent: isMissing,
            opacity: isMissing ? 0.55 : 1,
          })
        );
        block.position.y = 0.96;
        block.castShadow = true;
        grp.add(block);

        const plaque = new THREE.Mesh(
          new THREE.PlaneGeometry(0.92, 0.92),
          new THREE.MeshBasicMaterial({
            map: makePlaqueTex(isMissing ? "?" : String(displayVal), colHex, isMissing),
          })
        );
        plaque.position.set(0, 0.96, 0.225);
        grp.add(plaque);
      }

      grp.position.set(startX + idx * spacing, 0, 0);
      scene.add(grp);
      itemGroups.push({ idx, group: grp, isMissingSlot: idx === missingIndex });
    });

    const onResize = () => {
      if (!container) return;
      const nw = container.clientWidth || 720;
      const nh = container.clientHeight || 330;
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
      itemGroups.forEach((it) => {
        if (it.isMissingSlot) {
          it.group.position.y = 0.1 + Math.sin(t * 4.5) * 0.1;
          const sc = 1.04 + Math.sin(t * 4.5) * 0.04;
          it.group.scale.setScalar(sc);
        }
      });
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
  }, [theme, sequence.join(","), missingIndex, revealedValue]);

  return (
    <div
      ref={mountRef}
      className="w-full h-[270px] sm:h-[330px] rounded-3xl overflow-hidden border-2 border-indigo-200 shadow-inner bg-sky-50"
    />
  );
};

// ---- DISCOVER EXAMPLES ----
const DISCOVER_EXAMPLES = [
  {
    label: "1, 2, __, 4, 5",
    sequence: [1, 2, null, 4, 5] as Array<number | null>,
    missingIndex: 2,
    answer: 3,
    promptVoice: "Look! One, two... which number is missing before four?",
    revealVoice: "That's right! Number three comes between two and four!",
  },
  {
    label: "5, 6, __, 8, 9",
    sequence: [5, 6, null, 8, 9] as Array<number | null>,
    missingIndex: 2,
    answer: 7,
    promptVoice: "Look at the bridge: five, six... which number is missing before eight?",
    revealVoice: "Number seven! Five, six, seven, eight, nine!",
  },
  {
    label: "6, 7, 8, __, 10",
    sequence: [6, 7, 8, null, 10] as Array<number | null>,
    missingIndex: 3,
    answer: 9,
    promptVoice: "Six, seven, eight... which number is missing before ten?",
    revealVoice: "Number nine! Six, seven, eight, nine, ten!",
  },
];

// ---- PLAY & LEARN ACTIVITIES (A, B, C, D) ----
type PlayLearnTab = "bridge" | "train" | "find" | "path";

const PL_CONFIG: Record<
  PlayLearnTab,
  {
    theme: SceneTheme;
    title: string;
    voice: string;
    sequence: Array<number | null>;
    missingIndex: number;
    answer: number;
    options: number[];
  }
> = {
  bridge: {
    theme: "bridge",
    title: "Complete the Number Bridge: 1, 2, __, 4, 5",
    voice: "Drag or tap the missing number to complete the bridge: 1, 2, missing, 4, 5!",
    sequence: [1, 2, null, 4, 5],
    missingIndex: 2,
    answer: 3,
    options: [2, 3, 6],
  },
  train: {
    theme: "train",
    title: "Number Train: 4, 5, __, 7, 8",
    voice: "One train carriage number is missing: 4, 5, missing, 7, 8. Pick the missing number!",
    sequence: [4, 5, null, 7, 8],
    missingIndex: 2,
    answer: 6,
    options: [3, 6, 9],
  },
  find: {
    theme: "path",
    title: "Find the Missing Number: 7, __, 9, 10",
    voice: "Look at the garden path: 7, missing, 9, 10. Which number is missing?",
    sequence: [7, null, 9, 10],
    missingIndex: 1,
    answer: 8,
    options: [5, 8, 10],
  },
  path: {
    theme: "bridge",
    title: "Complete the Number Path: 2, __, 4, 5, 6",
    voice: "Place the missing number in 2, missing, 4, 5, 6!",
    sequence: [2, null, 4, 5, 6],
    missingIndex: 1,
    answer: 3,
    options: [1, 3, 7],
  },
};

// ---- PLAYTIME GAMES (5 Unique Short Games) ----
interface MissingPlaytimeGame {
  id: string;
  theme: SceneTheme;
  title: string;
  voice: string;
  sequence: Array<number | null>;
  missingIndex: number;
  answer: number;
  options: number[];
}

const PLAYTIME_GAMES: MissingPlaytimeGame[] = [
  {
    id: "miss-pt-1",
    theme: "bridge",
    title: "Find the missing number: 1, 2, __, 4, 5",
    voice: "Find the missing number on the bridge: 1, 2, missing, 4, 5!",
    sequence: [1, 2, null, 4, 5],
    missingIndex: 2,
    answer: 3,
    options: [2, 3, 6],
  },
  {
    id: "miss-pt-2",
    theme: "train",
    title: "Complete the train: 3, 4, __, 6, 7",
    voice: "Complete the number train: 3, 4, missing, 6, 7!",
    sequence: [3, 4, null, 6, 7],
    missingIndex: 2,
    answer: 5,
    options: [2, 5, 8],
  },
  {
    id: "miss-pt-3",
    theme: "path",
    title: "Find the missing number: 6, __, 8, 9, 10",
    voice: "Look at the garden path: 6, missing, 8, 9, 10. Which number is missing?",
    sequence: [6, null, 8, 9, 10],
    missingIndex: 1,
    answer: 7,
    options: [4, 7, 9],
  },
  {
    id: "miss-pt-4-first",
    theme: "bridge",
    title: "First number missing! __, 4, 5, 6",
    voice: "The first stone is empty! Missing, 4, 5, 6. Which number comes before 4?",
    sequence: [null, 4, 5, 6],
    missingIndex: 0,
    answer: 3,
    options: [2, 3, 7],
  },
  {
    id: "miss-pt-5-last",
    theme: "train",
    title: "Last number missing! 6, 7, 8, __",
    voice: "The last carriage is empty! 6, 7, 8, missing. Which number comes after 8?",
    sequence: [6, 7, 8, null],
    missingIndex: 3,
    answer: 9,
    options: [5, 9, 10],
  },
];

interface Props {
  chapter: ChapterDefinition;
  onBack: () => void;
  onCompleteChapter: (scorePct: number) => void;
  onNextChapter?: () => void;
}

export const NurseryCh8MissingNumbersPlayer: React.FC<Props> = ({
  chapter,
  onBack,
  onCompleteChapter,
  onNextChapter,
}) => {
  const [section, setSection] = useState<SectionId>("discover");
  const [muted, setMuted] = useState(false);

  // ---- SECTION 1: DISCOVER ----
  const [discIdx, setDiscIdx] = useState(0);
  const [discRevealed, setDiscRevealed] = useState(false);

  // ---- SECTION 2: PLAY & LEARN ----
  const [plTab, setPlTab] = useState<PlayLearnTab>("bridge");
  const [plSolved, setPlSolved] = useState(false);
  const [plFeedback, setPlFeedback] = useState("");

  // ---- SECTION 3: PLAYTIME ----
  const [ptIdx, setPtIdx] = useState(0);
  const [ptSolved, setPtSolved] = useState(false);
  const [ptFeedback, setPtFeedback] = useState("");
  const [ptCorrectFirst, setPtCorrectFirst] = useState(0);
  const [ptHadMistake, setPtHadMistake] = useState(false);
  const [ptStartTime, setPtStartTime] = useState(() => Date.now());
  const [earnedStars, setEarnedStars] = useState(3);

  const say = useCallback(
    (text: string) => {
      cancelSpeech();
      if (!muted) {
        speak(text, { rate: 0.96, pitch: 1.1 });
      }
    },
    [muted]
  );

  useEffect(() => {
    return () => cancelSpeech();
  }, []);

  useEffect(() => {
    if (section === "discover") {
      say(DISCOVER_EXAMPLES[discIdx].promptVoice);
    } else if (section === "play_learn") {
      say(PL_CONFIG[plTab].voice);
    } else if (section === "playtime") {
      const g = PLAYTIME_GAMES[ptIdx];
      if (g) say(g.voice);
    } else if (section === "my_stars") {
      announceMyStars(earnedStars, chapter.title, muted);
    }
  }, [section]);

  const discEx = DISCOVER_EXAMPLES[discIdx];
  const plCur = PL_CONFIG[plTab];
  const ptCur = PLAYTIME_GAMES[ptIdx];

  const handlePlPick = (opt: number) => {
    if (plSolved) return;
    if (opt === plCur.answer) {
      playSuccess();
      setPlSolved(true);
      setPlFeedback(`Correct! Number ${opt} completes the sequence!`);
      say(`Correct! Number ${opt} fits right in!`);
    } else {
      playError();
      setPlFeedback("Look at the numbers before and after the gap, then try again!");
      say("Try again! Look at the numbers next to the empty spot.");
    }
  };

  const handlePtPick = (opt: number) => {
    if (ptSolved) return;
    if (opt === ptCur.answer) {
      playSuccess();
      setPtSolved(true);
      setPtFeedback(`Awesome! Number ${opt} is the missing number!`);
      say(`Awesome! Number ${opt} is right!`);
      const firstTry = !ptHadMistake;
      logActivityAttempt({
        chapterId: chapter.id,
        conceptId: "missing-numbers-1-10",
        activityId: ptCur.id,
        stage: "quiz",
        correct: firstTry,
        attempts: firstTry ? 1 : 2,
        hintsUsed: 0,
        timeSpentMs: Date.now() - ptStartTime,
      });
      if (firstTry) setPtCorrectFirst((c) => c + 1);
    } else {
      playError();
      setPtHadMistake(true);
      setPtFeedback("Not that one! Count along the sequence and try again.");
      say("Try another number!");
    }
  };

  const handleNextPt = () => {
    playClick();
    if (ptIdx + 1 < PLAYTIME_GAMES.length) {
      const next = ptIdx + 1;
      setPtIdx(next);
      setPtSolved(false);
      setPtFeedback("");
      setPtHadMistake(false);
      setPtStartTime(Date.now());
      say(PLAYTIME_GAMES[next].voice);
    } else {
      const scorePct = Math.round((ptCorrectFirst / PLAYTIME_GAMES.length) * 100);
      const stars = scorePct >= 90 ? 5 : scorePct >= 75 ? 4 : scorePct >= 55 ? 3 : scorePct >= 35 ? 2 : 1;
      setEarnedStars(stars);
      recordAssessmentCompletion(
        chapter.id,
        "missing-numbers-1-10",
        ptCorrectFirst,
        PLAYTIME_GAMES.length,
        stars
      );
      onCompleteChapter(scorePct);
      setSection("my_stars");
    }
  };

  const handleReplay = () => {
    playClick();
    setDiscIdx(0);
    setDiscRevealed(false);
    setPlTab("bridge");
    setPlSolved(false);
    setPlFeedback("");
    setPtIdx(0);
    setPtSolved(false);
    setPtFeedback("");
    setPtCorrectFirst(0);
    setPtHadMistake(false);
    setPtStartTime(Date.now());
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
            <span>Nursery Chapters</span>
          </button>

          <div className="flex items-center gap-2">
            <span className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-indigo-100 text-indigo-800 font-black text-xs">
              <Sparkles className="w-3.5 h-3.5" />
              {chapter.title}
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
              <div>
                <h2 className="text-xl sm:text-2xl font-black text-slate-900">
                  Find the Missing Number Bridge
                </h2>
                <p className="text-sm text-slate-600 font-semibold">
                  Look at the stones before and after the empty stone to discover the missing number!
                </p>
              </div>
              <div className="flex gap-1.5 flex-wrap">
                {DISCOVER_EXAMPLES.map((ex, i) => (
                  <button
                    key={ex.label}
                    onClick={() => {
                      playClick();
                      setDiscIdx(i);
                      setDiscRevealed(false);
                      say(ex.promptVoice);
                    }}
                    className={`px-3 py-1.5 rounded-xl font-black text-xs cursor-pointer border-2 ${
                      discIdx === i
                        ? "bg-indigo-600 text-white border-indigo-700"
                        : "bg-slate-50 text-slate-700 border-slate-200"
                    }`}
                  >
                    {ex.label}
                  </button>
                ))}
              </div>
            </div>

            <NurseryGuidanceBanner
              kind="tap"
              instruction="Tap 'Reveal Missing Number' to see which number fills the empty stone!"
              onReplayVoice={() => say(discEx.promptVoice)}
            />

            <MissingNumbers3DCanvas
              theme="bridge"
              sequence={discEx.sequence}
              missingIndex={discEx.missingIndex}
              revealedValue={discRevealed ? discEx.answer : null}
            />

            <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-indigo-50 rounded-2xl p-4">
              <div className="text-xl sm:text-2xl font-black text-indigo-900">
                {discRevealed
                  ? `Missing number is ${discEx.answer}!`
                  : `${discEx.label} — Which number is missing?`}
              </div>
              {!discRevealed ? (
                <button
                  onClick={() => {
                    playSuccess();
                    setDiscRevealed(true);
                    say(discEx.revealVoice);
                  }}
                  className="px-6 py-3 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white font-black text-sm shadow-sm cursor-pointer"
                >
                  Reveal Missing Number
                </button>
              ) : (
                <button
                  onClick={() => {
                    playClick();
                    const next = (discIdx + 1) % DISCOVER_EXAMPLES.length;
                    setDiscIdx(next);
                    setDiscRevealed(false);
                    say(DISCOVER_EXAMPLES[next].promptVoice);
                  }}
                  className="px-5 py-3 rounded-2xl bg-emerald-600 text-white font-black text-sm cursor-pointer"
                >
                  Try Another Bridge →
                </button>
              )}
            </div>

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

        {/* ==================== SECTION 2: PLAY & LEARN ==================== */}
        {section === "play_learn" && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white rounded-3xl border border-slate-200 shadow-sm p-4 sm:p-6 space-y-4"
          >
            <NurseryGuidanceBanner
              kind="drag"
              instruction="Drag or tap the missing number block below to fill the empty spot!"
              onReplayVoice={() => say(plCur.voice)}
            />
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {(
                [
                  { id: "bridge", label: "A. Number Bridge" },
                  { id: "train", label: "B. Number Train" },
                  { id: "find", label: "C. Garden Path" },
                  { id: "path", label: "D. Complete Path" },
                ] as Array<{ id: PlayLearnTab; label: string }>
              ).map((t) => (
                <button
                  key={t.id}
                  onClick={() => {
                    playClick();
                    setPlTab(t.id);
                    setPlSolved(false);
                    setPlFeedback("");
                    say(PL_CONFIG[t.id].voice);
                  }}
                  className={`py-2.5 px-3 rounded-2xl font-black text-xs transition-all cursor-pointer border-2 ${
                    plTab === t.id
                      ? "bg-amber-400 border-amber-500 text-slate-950 shadow-sm"
                      : "bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100"
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            <p className="text-center text-base sm:text-lg font-black text-slate-900">
              {plCur.title}
            </p>

            <MissingNumbers3DCanvas
              theme={plCur.theme}
              sequence={plCur.sequence}
              missingIndex={plCur.missingIndex}
              revealedValue={plSolved ? plCur.answer : null}
            />

            <div
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                const n = Number(e.dataTransfer.getData("text/plain"));
                if (!Number.isNaN(n)) handlePlPick(n);
              }}
              className="flex items-center justify-center gap-4"
            >
              {plCur.options.map((opt) => (
                <button
                  key={opt}
                  draggable={!plSolved}
                  onDragStart={(e) => e.dataTransfer.setData("text/plain", String(opt))}
                  onClick={() => handlePlPick(opt)}
                  style={{ backgroundColor: STONE_COLORS[(opt - 1) % STONE_COLORS.length] }}
                  className="w-20 h-20 rounded-2xl text-white font-black text-3xl shadow-md hover:scale-105 active:scale-95 transition-transform cursor-pointer"
                >
                  {opt}
                </button>
              ))}
            </div>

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
                  setPtSolved(false);
                  setPtFeedback("");
                  setPtCorrectFirst(0);
                  setPtHadMistake(false);
                  setPtStartTime(Date.now());
                  setSection("playtime");
                }}
                className="px-6 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-black text-sm flex items-center gap-2 shadow-sm cursor-pointer"
              >
                <span>Go to Playtime (5 Games)</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </motion.div>
        )}

        {/* ==================== SECTION 3: PLAYTIME (5 GAMES) ==================== */}
        {section === "playtime" && ptCur && (
          <motion.div
            key={ptCur.id}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white rounded-3xl border border-slate-200 shadow-sm p-4 sm:p-6 space-y-4"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="px-3 py-1 rounded-full bg-amber-100 text-amber-800 font-black text-xs">
                Game {ptIdx + 1} of {PLAYTIME_GAMES.length}
              </span>
              <button
                onClick={() => say(ptCur.voice)}
                className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-black text-xs flex items-center gap-1.5 cursor-pointer"
              >
                <Volume2 className="w-3.5 h-3.5" />
                <span>Hear Again</span>
              </button>
            </div>

            <h3 className="text-lg sm:text-xl font-black text-slate-900 text-center">
              {ptCur.title}
            </h3>

            <NurseryGuidanceBanner
              kind="select"
              instruction="Touch the missing number block below to complete the sequence!"
              onReplayVoice={() => say(ptCur.voice)}
            />

            <MissingNumbers3DCanvas
              theme={ptCur.theme}
              sequence={ptCur.sequence}
              missingIndex={ptCur.missingIndex}
              revealedValue={ptSolved ? ptCur.answer : null}
            />

            <div className="flex items-center justify-center gap-4">
              {ptCur.options.map((opt) => (
                <button
                  key={opt}
                  disabled={ptSolved}
                  onClick={() => handlePtPick(opt)}
                  style={{ backgroundColor: STONE_COLORS[(opt - 1) % STONE_COLORS.length] }}
                  className="w-20 h-20 rounded-2xl text-white font-black text-3xl shadow-md hover:scale-105 transition-transform cursor-pointer disabled:opacity-60"
                >
                  {opt}
                </button>
              ))}
            </div>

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
                  <span>
                    {ptIdx + 1 < PLAYTIME_GAMES.length ? "Next Game" : "See My Stars"}
                  </span>
                  <ChevronRight className="w-5 h-5" />
                </button>
              </div>
            )}
          </motion.div>
        )}

        {/* ==================== SECTION 4: MY STARS ==================== */}
        {section === "my_stars" && (
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-3xl border-2 border-amber-200 shadow-md p-6 sm:p-10 text-center space-y-5"
          >
            <div className="w-20 h-20 mx-auto rounded-full bg-amber-100 flex items-center justify-center">
              <Trophy className="w-10 h-10 text-amber-500" />
            </div>

            <div className="flex items-center justify-center gap-2">
              {[1, 2, 3, 4, 5].map((s) => (
                <Star
                  key={s}
                  className={`w-10 h-10 ${
                    s <= earnedStars
                      ? "text-amber-400 fill-amber-400 drop-shadow-sm"
                      : "text-slate-200"
                  }`}
                />
              ))}
            </div>

            <div>
              <h2 className="text-2xl sm:text-3xl font-black text-slate-900">
                Missing Number Detective!
              </h2>
              <p className="text-slate-600 font-semibold mt-1">
                You completed all {PLAYTIME_GAMES.length} Missing Number games!
              </p>
            </div>

            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-emerald-50 text-emerald-700 font-black text-sm">
              <CheckCircle2 className="w-4 h-4" />
              <span>5 / 5 Activities Completed</span>
            </div>

            <div className="flex items-center justify-center gap-3 flex-wrap pt-2">
              <button
                onClick={handleReplay}
                className="px-5 py-3 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-black text-sm flex items-center gap-2 cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Replay Chapter</span>
              </button>
              {onNextChapter && (
                <button
                  onClick={() => {
                    cancelSpeech();
                    playClick();
                    onNextChapter();
                  }}
                  className="px-6 py-3 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white font-black text-sm flex items-center gap-2 shadow-sm cursor-pointer"
                >
                  <span>Next Chapter</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              )}
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
};
