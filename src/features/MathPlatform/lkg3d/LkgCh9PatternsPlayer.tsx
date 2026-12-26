import React, { useEffect, useRef, useState, useCallback } from "react";
import * as THREE from "three";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  Volume2,
  VolumeX,
  ChevronRight,
  Sparkles,
  Drum,
  Eye,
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
type PatternToken = "red" | "blue" | "yellow" | "green" | "missing";

const SECTIONS: Array<{ id: SectionId; label: string }> = [
  { id: "discover", label: "1. Discover" },
  { id: "play_learn", label: "2. Play & Learn" },
  { id: "playtime", label: "3. Playtime" },
  { id: "my_stars", label: "4. My Stars" },
];

const TOKEN_META: Record<PatternToken, { label: string; hex: string; color: number }> = {
  red: { label: "Red", hex: "#ef4444", color: 0xef4444 },
  blue: { label: "Blue", hex: "#3b82f6", color: 0x3b82f6 },
  yellow: { label: "Yellow", hex: "#eab308", color: 0xeab308 },
  green: { label: "Green", hex: "#22c55e", color: 0x22c55e },
  missing: { label: "?", hex: "#f59e0b", color: 0xf59e0b },
};

function createPatternTokenMesh(token: PatternToken): THREE.Group {
  const g = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({
    color: TOKEN_META[token].color,
    roughness: 0.28,
    metalness: 0.1,
    transparent: token === "missing",
    opacity: token === "missing" ? 0.55 : 1,
  });

  if (token === "red") {
    const m = new THREE.Mesh(new THREE.SphereGeometry(0.45, 22, 22), mat);
    m.position.y = 0.55;
    m.castShadow = true;
    g.add(m);
  } else if (token === "blue") {
    const m = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.75, 0.75), mat);
    m.position.y = 0.45;
    m.castShadow = true;
    g.add(m);
  } else if (token === "yellow") {
    const m = new THREE.Mesh(new THREE.ConeGeometry(0.46, 0.9, 20), mat);
    m.position.y = 0.5;
    m.castShadow = true;
    g.add(m);
  } else if (token === "green") {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.38, 0.85, 20), mat);
    m.position.y = 0.48;
    m.castShadow = true;
    g.add(m);
  } else {
    const m = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.76, 0.76), mat);
    m.position.y = 0.45;
    g.add(m);
  }
  return g;
}

// ---- 3D PATTERN ADVENTURE WORLD CANVAS ----
const PatternWorld3DCanvas: React.FC<{
  sequence: PatternToken[];
  highlightIndex?: number | null;
}> = ({ sequence, highlightIndex = null }) => {
  const mountRef = useRef<HTMLDivElement>(null);
  const hiRef = useRef(highlightIndex);
  hiRef.current = highlightIndex;

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const w = container.clientWidth || 720;
    const h = container.clientHeight || 290;
    const asp = w / h;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0xfdf2f8);

    const z = asp < 1.35 ? 10.0 * (1.35 / Math.max(0.75, asp)) : 8.6;
    const camera = new THREE.PerspectiveCamera(40, asp, 0.1, 80);
    camera.position.set(0, 3.0, z);
    camera.lookAt(0, 0.6, 0);

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(w, h);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(renderer.domElement);

    scene.add(new THREE.HemisphereLight(0xffffff, 0xfbcfe8, 0.92));
    const sun = new THREE.DirectionalLight(0xfffbeb, 1.25);
    sun.position.set(6, 12, 9);
    sun.castShadow = true;
    scene.add(sun);

    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(40, 26),
      new THREE.MeshStandardMaterial({ color: 0xfce7f3, roughness: 0.9 })
    );
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    scene.add(floor);

    const spacing = sequence.length <= 4 ? 1.75 : 1.32;
    const startX = -((sequence.length - 1) * spacing) / 2;
    const meshes: THREE.Group[] = [];

    sequence.forEach((tok, i) => {
      const m = createPatternTokenMesh(tok);
      m.position.set(startX + i * spacing, 0, 0);
      scene.add(m);
      meshes.push(m);
    });

    const onResize = () => {
      if (!container) return;
      const nw = container.clientWidth || 720;
      const nh = container.clientHeight || 290;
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
      meshes.forEach((m, idx) => {
        const isHi = hiRef.current === idx || sequence[idx] === "missing";
        const ty = isHi ? 0.25 + Math.sin(t * 6) * 0.08 : Math.sin(t * 2 + idx) * 0.03;
        m.position.y += (ty - m.position.y) * 0.15;
        m.rotation.y = t * 0.5 + idx * 0.3;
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
  }, [sequence.join(",")]);

  return (
    <div
      ref={mountRef}
      className="w-full h-[240px] sm:h-[290px] rounded-3xl overflow-hidden border-2 border-pink-200 shadow-inner bg-pink-50"
    />
  );
};

interface Props {
  chapter: ChapterDefinition;
  onBack: () => void;
  onCompleteChapter: (scorePct: number) => void;
  onNextChapter?: () => void;
}

export const LkgCh9PatternsPlayer: React.FC<Props> = ({
  chapter,
  onBack,
  onCompleteChapter,
  onNextChapter,
}) => {
  const [section, setSection] = useState<SectionId>("discover");
  const [muted, setMuted] = useState(false);

  // ---- SECTION 1: DISCOVER ----
  const [discIdx, setDiscIdx] = useState(0);

  // ---- SECTION 2: PLAY & LEARN (5 Guided Activities) ----
  const [plTab, setPlTab] = useState<0 | 1 | 2 | 3 | 4>(0);
  const [plSolved, setPlSolved] = useState(false);
  const [plBuild, setPlBuild] = useState<PatternToken[]>([]);
  const [plFeedback, setPlFeedback] = useState("");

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
  const [gardenBuilt, setGardenBuilt] = useState<PatternToken[]>([]);
  const [rhythmSeq, setRhythmSeq] = useState<string[]>([]);
  const [memVisible, setMemVisible] = useState(true);
  const [memBuilt, setMemBuilt] = useState<PatternToken[]>([]);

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
    "1. Pattern Train: Complete Red, Blue, Red, ___!",
    "2. Colour Garden Creator: Plant Red → Yellow → Red → Yellow!",
    "3. Animal Parade (AAB): Red, Red, Blue, Red, Red, ___!",
    "4. Pattern Rhythm Drummer: Play Clap → Tap → Clap → Tap!",
    "5. Pattern Maze Escape: Choose the valid ABC pattern path!",
    "6. Robot Pattern Factory (ABB): Red, Blue, Blue, Red, Blue, ___!",
    "7. Pattern Fishing: Catch the missing piece in Yellow, Green, Yellow, ___!",
    "8. Pattern Memory: Watch Red, Blue, Yellow, Red — then rebuild it!",
    "9. Pattern Race Track: Complete Blue, Green, Blue, ___!",
    "10. Pattern Detective: Fix the broken pattern (Red, Blue, Red, Red)!",
  ];

  useEffect(() => {
    if (section === "discover") {
      say("Welcome to Pattern Adventure World! A pattern repeats in the same order again and again!");
    } else if (section === "play_learn") {
      say("Let's practice AB, AAB, ABB, and ABC patterns!");
    } else if (section === "playtime") {
      say(PT_TITLES[ptIdx]);
    } else if (section === "my_stars" && gamesCompletedCount > 0) {
      announceMyStars(earnedStars, chapter.title, muted);
    }
  }, [section]);

  useEffect(() => {
    if (section === "playtime" && ptIdx === 7 && !ptSolved) {
      setMemVisible(true);
      const t = window.setTimeout(() => setMemVisible(false), 3000);
      return () => window.clearTimeout(t);
    }
  }, [section, ptIdx, ptSolved]);

  const finishPt = (firstTry: boolean) => {
    logActivityAttempt({
      chapterId: chapter.id,
      conceptId: "lkg-patterns",
      activityId: `lkg9-pt-${ptIdx + 1}`,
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
    setGardenBuilt([]);
    setRhythmSeq([]);
    setMemBuilt([]);
    setMemVisible(true);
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
      recordAssessmentCompletion(chapter.id, "lkg-patterns", ptCorrectFirst, 10, stars);
      onCompleteChapter(scorePct);
      setSection("my_stars");
    }
  };

  const handleReplay = () => {
    playClick();
    setDiscIdx(0);
    setPlTab(0);
    setPlSolved(false);
    setPlBuild([]);
    setPlFeedback("");
    setPtIdx(0);
    setPtCorrectFirst(0);
    resetPt();
    setSection("discover");
  };

  const DISC_DEMOS: Array<{ label: string; seq: PatternToken[]; text: string; voice: string }> = [
    {
      label: "1. AB Pattern",
      seq: ["red", "blue", "red", "blue"],
      text: "AB Pattern: Red, Blue, Red, Blue — [Red, Blue] repeats!",
      voice: "Red, blue, red, blue! This is an A B pattern!",
    },
    {
      label: "2. AAB Pattern",
      seq: ["red", "red", "blue", "red", "red", "blue"],
      text: "AAB Pattern: Red, Red, Blue, Red, Red, Blue!",
      voice: "Red, red, blue, red, red, blue! Two reds and one blue repeat!",
    },
    {
      label: "3. ABB Pattern",
      seq: ["red", "blue", "blue", "red", "blue", "blue"],
      text: "ABB Pattern: Red, Blue, Blue, Red, Blue, Blue!",
      voice: "Red, blue, blue, red, blue, blue!",
    },
    {
      label: "4. ABC Pattern",
      seq: ["red", "blue", "yellow", "red", "blue", "yellow"],
      text: "ABC Pattern: Red, Blue, Yellow repeats!",
      voice: "Red, blue, yellow, red, blue, yellow! Three colours repeat!",
    },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-b from-pink-50 via-white to-violet-50/40 pb-16">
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
            <span className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-pink-100 text-pink-800 font-black text-xs">
              <Sparkles className="w-3.5 h-3.5" />
              LKG Ch 9: Patterns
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
              {muted ? <VolumeX className="w-4 h-4 text-rose-500" /> : <Volume2 className="w-4 h-4 text-pink-600" />}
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
                    ? "bg-pink-600 text-white shadow-sm"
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
              {DISC_DEMOS.map((d, i) => (
                <button
                  key={d.label}
                  onClick={() => {
                    playClick();
                    setDiscIdx(i);
                    say(d.voice);
                  }}
                  className={`py-2 px-2 rounded-2xl font-black text-xs cursor-pointer border-2 ${
                    discIdx === i
                      ? "bg-pink-600 text-white border-pink-700"
                      : "bg-slate-50 text-slate-700 border-slate-200"
                  }`}
                >
                  {d.label}
                </button>
              ))}
            </div>

            <NurseryGuidanceBanner
              kind="listen"
              instruction="Observe how the 3D shapes and colours repeat in the exact same order!"
              onReplayVoice={() => say(DISC_DEMOS[discIdx].voice)}
            />

            <PatternWorld3DCanvas sequence={DISC_DEMOS[discIdx].seq} />

            <div className="text-center font-black text-base text-pink-900 bg-pink-50 py-3 rounded-2xl">
              {DISC_DEMOS[discIdx].text}
            </div>

            {/* Sound & Movement Pattern Demo */}
            <div className="flex items-center justify-center gap-3 flex-wrap pt-1">
              <button
                onClick={() => {
                  playPop();
                  say("Clap, tap, clap, tap! That is a sound pattern!");
                }}
                className="px-4 py-2 rounded-xl bg-amber-100 text-amber-900 font-black text-xs flex items-center gap-1.5 cursor-pointer"
              >
                <Drum className="w-4 h-4" /> Hear Sound Pattern (Clap, Tap, Clap, Tap)
              </button>
            </div>

            <div className="flex justify-end pt-2">
              <button
                onClick={() => {
                  playClick();
                  setSection("play_learn");
                }}
                className="px-6 py-3 rounded-2xl bg-pink-600 hover:bg-pink-700 text-white font-black text-sm flex items-center gap-2 shadow-sm cursor-pointer"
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
              {["1. Next?", "2. Missing", "3. Unit", "4. Build AB", "5. Fix Broken"].map((lbl, i) => (
                <button
                  key={lbl}
                  onClick={() => {
                    playClick();
                    setPlTab(i as 0 | 1 | 2 | 3 | 4);
                    setPlSolved(false);
                    setPlBuild([]);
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
              ))}
            </div>

            {plTab === 3 ? (
              <>
                <p className="text-center font-black text-slate-900">
                  Build an AB pattern: Red → Blue → Red → Blue ({plBuild.length}/4)
                </p>
                <PatternWorld3DCanvas
                  sequence={
                    [0, 1, 2, 3].map((i) => plBuild[i] ?? "missing") as PatternToken[]
                  }
                />
                <div className="flex justify-center gap-3">
                  {(["red", "blue"] as PatternToken[]).map((tok) => (
                    <button
                      key={tok}
                      disabled={plBuild.length >= 4}
                      onClick={() => {
                        const exp: PatternToken = plBuild.length % 2 === 0 ? "red" : "blue";
                        if (tok === exp) {
                          playPop();
                          const next = [...plBuild, tok];
                          setPlBuild(next);
                          if (next.length === 4) {
                            playSuccess();
                            setPlFeedback("Wonderful! You built Red, Blue, Red, Blue!");
                            say("Wonderful! Red, blue, red, blue!");
                          }
                        } else {
                          playError();
                          setPlFeedback(`Next in the AB pattern should be ${TOKEN_META[exp].label}!`);
                        }
                      }}
                      style={{ backgroundColor: TOKEN_META[tok].hex }}
                      className="px-6 py-3 rounded-2xl text-white font-black text-sm cursor-pointer"
                    >
                      + Add {TOKEN_META[tok].label}
                    </button>
                  ))}
                </div>
              </>
            ) : (
              <>
                <p className="text-center font-black text-slate-900">
                  {plTab === 0 && "What comes next: Red, Blue, Red, ___?"}
                  {plTab === 1 && "Fill the missing piece: Red, Red, ___, Red, Red, Blue"}
                  {plTab === 2 && "What is the repeating unit in Red, Blue, Yellow, Red, Blue, Yellow?"}
                  {plTab === 4 && "Broken pattern: Red, Blue, Red, RED! What should replace the last RED?"}
                </p>
                <PatternWorld3DCanvas
                  sequence={
                    plTab === 0
                      ? ["red", "blue", "red", plSolved ? "blue" : "missing"]
                      : plTab === 1
                      ? ["red", "red", plSolved ? "blue" : "missing", "red", "red", "blue"]
                      : plTab === 2
                      ? ["red", "blue", "yellow", "red", "blue", "yellow"]
                      : ["red", "blue", "red", plSolved ? "blue" : "red"]
                  }
                />
                <div className="flex justify-center gap-3 flex-wrap">
                  {(plTab === 2
                    ? ["Red, Blue", "Red, Blue, Yellow", "Yellow, Green"]
                    : ["Red", "Blue", "Yellow"]
                  ).map((opt) => {
                    const ans = plTab === 2 ? "Red, Blue, Yellow" : "Blue";
                    return (
                      <button
                        key={opt}
                        onClick={() => {
                          if (opt === ans) {
                            playSuccess();
                            setPlSolved(true);
                            setPlFeedback(`Wonderful! ${opt} is right!`);
                            say(`Wonderful! ${opt}!`);
                          } else {
                            playError();
                            setPlFeedback("Good try! Look at what repeats and try again.");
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
              <div className="text-center font-black text-sm sm:text-base text-pink-800 bg-pink-50 py-2.5 px-4 rounded-2xl">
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

            {/* GAME 2: Colour Garden Creator (Plant Red -> Yellow -> Red -> Yellow) */}
            {ptIdx === 1 ? (
              <>
                <PatternWorld3DCanvas
                  sequence={[0, 1, 2, 3].map((i) => gardenBuilt[i] ?? "missing") as PatternToken[]}
                />
                <div className="flex justify-center gap-3">
                  {(["red", "yellow"] as PatternToken[]).map((tok) => (
                    <button
                      key={tok}
                      disabled={ptSolved}
                      onClick={() => {
                        const exp: PatternToken = gardenBuilt.length % 2 === 0 ? "red" : "yellow";
                        if (tok === exp) {
                          playPop();
                          const next = [...gardenBuilt, tok];
                          setGardenBuilt(next);
                          if (next.length === 4) {
                            playSuccess();
                            setPtFeedback("Garden planted in ABAB pattern!");
                            finishPt(!ptHadMistake);
                          }
                        } else {
                          playError();
                          setPtHadMistake(true);
                          setPtFeedback(`Plant ${TOKEN_META[exp].label} next!`);
                        }
                      }}
                      style={{ backgroundColor: TOKEN_META[tok].hex }}
                      className="px-6 py-3 rounded-2xl text-white font-black text-sm cursor-pointer"
                    >
                      Plant {TOKEN_META[tok].label}
                    </button>
                  ))}
                </div>
              </>
            ) : ptIdx === 3 ? (
              /* GAME 4: Pattern Rhythm Drummer */
              <div className="text-center space-y-4">
                <p className="text-sm font-black text-pink-700">
                  Rhythm played: {rhythmSeq.join(" → ") || "Start with Clap!"} ({rhythmSeq.length}/4)
                </p>
                <div className="flex justify-center gap-4">
                  {["Clap", "Tap"].map((beat) => (
                    <button
                      key={beat}
                      disabled={ptSolved}
                      onClick={() => {
                        const exp = rhythmSeq.length % 2 === 0 ? "Clap" : "Tap";
                        if (beat === exp) {
                          playPop();
                          const next = [...rhythmSeq, beat];
                          setRhythmSeq(next);
                          say(beat);
                          if (next.length === 4) {
                            playSuccess();
                            setPtFeedback("Great rhythm! Clap, Tap, Clap, Tap!");
                            finishPt(!ptHadMistake);
                          }
                        } else {
                          playError();
                          setPtHadMistake(true);
                          setPtFeedback(`Next beat is ${exp}!`);
                        }
                      }}
                      className="px-7 py-4 rounded-2xl bg-amber-500 text-white font-black text-lg flex items-center gap-2 cursor-pointer"
                    >
                      <Drum className="w-5 h-5" /> {beat}
                    </button>
                  ))}
                </div>
              </div>
            ) : ptIdx === 7 ? (
              /* GAME 8: Pattern Memory */
              <div className="space-y-3 text-center">
                <PatternWorld3DCanvas
                  sequence={
                    memVisible || ptSolved
                      ? ["red", "blue", "yellow", "red"]
                      : ([0, 1, 2, 3].map((i) => memBuilt[i] ?? "missing") as PatternToken[])
                  }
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
                      <Eye className="w-3.5 h-3.5" /> Peek Pattern
                    </button>
                    <div className="flex justify-center gap-3">
                      {(["red", "blue", "yellow"] as PatternToken[]).map((tok) => (
                        <button
                          key={tok}
                          onClick={() => {
                            const target: PatternToken[] = ["red", "blue", "yellow", "red"];
                            const exp = target[memBuilt.length];
                            if (tok === exp) {
                              playPop();
                              const next = [...memBuilt, tok];
                              setMemBuilt(next);
                              if (next.length === 4) {
                                playSuccess();
                                setPtFeedback("Amazing pattern memory!");
                                finishPt(!ptHadMistake);
                              }
                            } else {
                              playError();
                              setPtHadMistake(true);
                              setPtFeedback("Try again! Remember Red, Blue, Yellow, Red.");
                            }
                          }}
                          style={{ backgroundColor: TOKEN_META[tok].hex }}
                          className="px-5 py-3 rounded-2xl text-white font-black text-sm cursor-pointer"
                        >
                          {TOKEN_META[tok].label}
                        </button>
                      ))}
                    </div>
                  </>
                )}
              </div>
            ) : (
              /* Games 1, 3, 5, 6, 7, 9, 10 with distinct 3D sequences */
              (() => {
                const cfgs: Record<number, { seq: PatternToken[]; ans: string; opts: string[] }> = {
                  0: { seq: ["red", "blue", "red", ptSolved ? "blue" : "missing"], ans: "Blue", opts: ["Red", "Blue", "Yellow"] },
                  2: { seq: ["red", "red", "blue", "red", "red", ptSolved ? "blue" : "missing"], ans: "Blue", opts: ["Red", "Blue", "Green"] },
                  4: { seq: ["red", "blue", "yellow", "red", "blue", "yellow"], ans: "Red, Blue, Yellow", opts: ["Red, Blue, Yellow", "Red, Red, Red", "Blue, Blue, Green"] },
                  5: { seq: ["red", "blue", "blue", "red", "blue", ptSolved ? "blue" : "missing"], ans: "Blue", opts: ["Red", "Blue", "Yellow"] },
                  6: { seq: ["yellow", "green", "yellow", ptSolved ? "green" : "missing"], ans: "Green", opts: ["Yellow", "Green", "Red"] },
                  8: { seq: ["blue", "green", "blue", ptSolved ? "green" : "missing"], ans: "Green", opts: ["Blue", "Green", "Yellow"] },
                  9: { seq: ["red", "blue", "red", ptSolved ? "blue" : "red"], ans: "Blue", opts: ["Red", "Blue", "Green"] },
                };
                const c = cfgs[ptIdx];
                return (
                  <>
                    <PatternWorld3DCanvas sequence={c.seq} />
                    <div className="flex justify-center gap-3 flex-wrap">
                      {c.opts.map((opt) => (
                        <button
                          key={opt}
                          disabled={ptSolved}
                          onClick={() => {
                            if (opt === c.ans) {
                              playSuccess();
                              setPtFeedback(`Wonderful! ${opt} completes the pattern!`);
                              say(`Wonderful! ${opt}!`);
                              finishPt(!ptHadMistake);
                            } else {
                              playError();
                              setPtHadMistake(true);
                              setPtFeedback("Good try! Look at the repeating unit and try again.");
                            }
                          }}
                          className="px-5 py-3 rounded-2xl bg-indigo-600 text-white font-black text-sm cursor-pointer"
                        >
                          {opt}
                        </button>
                      ))}
                    </div>
                  </>
                );
              })()
            )}

            {ptFeedback && (
              <div className="text-center font-black text-sm sm:text-base text-pink-800 bg-pink-50 py-2.5 px-4 rounded-2xl">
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
            badgeTitle="Pattern Master!"
            discoverExplored={true}
            playLearnCompleted={plFeedback.length > 0 || plBuild.length === 4}
            gamesCompleted={gamesCompletedCount}
            totalGames={10}
            sessionAccuracy={finalAccuracy}
            sessionStars={earnedStars}
            accentBgClass="bg-pink-600 hover:bg-pink-700"
            onReplay={handleReplay}
            onGoToPlaytime={() => setSection("playtime")}
            onNextChapter={onNextChapter}
          />
        )}
      </div>
    </div>
  );
};
