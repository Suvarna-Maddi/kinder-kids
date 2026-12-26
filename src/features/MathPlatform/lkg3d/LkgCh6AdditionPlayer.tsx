import React, { useEffect, useRef, useState, useCallback, useMemo } from "react";
import * as THREE from "three";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  Volume2,
  VolumeX,
  ChevronRight,
  Sparkles,
  Rocket,
  Cog,
  Gem,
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
type AddTheme = "fruit" | "animal" | "toy" | "balloon" | "gem";

const SECTIONS: Array<{ id: SectionId; label: string }> = [
  { id: "discover", label: "1. Discover" },
  { id: "play_learn", label: "2. Play & Learn" },
  { id: "playtime", label: "3. Playtime" },
  { id: "my_stars", label: "4. My Stars" },
];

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

function makeSumPair(minSum = 3, maxSum = 10): [number, number] {
  const sum = randInt(minSum, maxSum);
  const a = randInt(1, sum - 1);
  return [a, sum - a];
}

function makeSumOpts(ans: number): number[] {
  const s = new Set<number>([ans]);
  while (s.size < 4) s.add(randInt(1, 10));
  return shuffle(Array.from(s));
}

function makeTileTex(text: string, borderHex: string): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext("2d")!;
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, 512, 512);
  ctx.strokeStyle = borderHex;
  ctx.lineWidth = 36;
  ctx.strokeRect(18, 18, 476, 476);
  ctx.fillStyle = "#0f172a";
  ctx.font =
    text.length > 1
      ? "900 250px system-ui, -apple-system, sans-serif"
      : "900 300px system-ui, -apple-system, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(text, 256, 268);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.needsUpdate = true;
  return tex;
}

function createThemeItem(theme: AddTheme, idx: number): THREE.Group {
  const g = new THREE.Group();
  const colors = [0xef4444, 0xf97316, 0xfacc15, 0x22c55e, 0x3b82f6, 0xa855f7];
  const col = colors[idx % colors.length];

  if (theme === "fruit") {
    const body = new THREE.Mesh(
      new THREE.SphereGeometry(0.28, 16, 16),
      new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.28 })
    );
    body.position.y = 0.28;
    body.castShadow = true;
    g.add(body);
    const leaf = new THREE.Mesh(
      new THREE.SphereGeometry(0.09, 8, 8),
      new THREE.MeshStandardMaterial({ color: 0x16a34a })
    );
    leaf.scale.set(1.5, 0.3, 0.8);
    leaf.position.set(0.1, 0.56, 0);
    g.add(leaf);
  } else if (theme === "animal") {
    const body = new THREE.Mesh(
      new THREE.SphereGeometry(0.28, 16, 14),
      new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.45 })
    );
    body.position.y = 0.28;
    body.castShadow = true;
    g.add(body);
    const head = new THREE.Mesh(
      new THREE.SphereGeometry(0.18, 14, 14),
      new THREE.MeshStandardMaterial({ color: 0xfde047 })
    );
    head.position.set(0.2, 0.52, 0);
    g.add(head);
  } else if (theme === "balloon") {
    const bal = new THREE.Mesh(
      new THREE.SphereGeometry(0.3, 18, 18),
      new THREE.MeshPhysicalMaterial({ color: col, roughness: 0.15, clearcoat: 0.7 })
    );
    bal.scale.set(0.92, 1.15, 0.92);
    bal.position.y = 0.95;
    bal.castShadow = true;
    g.add(bal);
    const str = new THREE.Mesh(
      new THREE.CylinderGeometry(0.012, 0.012, 0.6, 8),
      new THREE.MeshStandardMaterial({ color: 0x94a3b8 })
    );
    str.position.y = 0.3;
    g.add(str);
  } else if (theme === "gem") {
    const gem = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.3, 0),
      new THREE.MeshPhysicalMaterial({ color: 0xf59e0b, roughness: 0.12, metalness: 0.5 })
    );
    gem.position.y = 0.34;
    gem.castShadow = true;
    g.add(gem);
  } else {
    const box = new THREE.Mesh(
      new THREE.BoxGeometry(0.42, 0.42, 0.42),
      new THREE.MeshStandardMaterial({ color: col, roughness: 0.35 })
    );
    box.position.y = 0.21;
    box.castShadow = true;
    g.add(box);
  }
  return g;
}

// ---- 3D ADDITION ADVENTURE ISLAND CANVAS ----
const AdditionIsland3DCanvas: React.FC<{
  mode: "join" | "numberline" | "machine";
  theme?: AddTheme;
  groupA?: number;
  groupB?: number;
  joined?: boolean;
  rocketPos?: number;
}> = ({ mode, theme = "fruit", groupA = 2, groupB = 1, joined = false, rocketPos = 0 }) => {
  const mountRef = useRef<HTMLDivElement>(null);
  const stateRef = useRef({ joined, rocketPos });
  stateRef.current = { joined, rocketPos };

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const w = container.clientWidth || 720;
    const h = container.clientHeight || 300;
    const asp = w / h;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0xdbeafe);

    const z = asp < 1.35 ? 10.2 * (1.35 / Math.max(0.75, asp)) : 8.8;
    const camera = new THREE.PerspectiveCamera(40, asp, 0.1, 80);
    camera.position.set(0, 3.6, z);
    camera.lookAt(0, 0.7, 0);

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
      new THREE.MeshStandardMaterial({ color: 0x86efac, roughness: 0.9 })
    );
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    scene.add(ground);

    const movables: Array<{ mesh: THREE.Group; start: THREE.Vector3; end: THREE.Vector3 }> = [];
    let rocketMesh: THREE.Group | null = null;

    if (mode === "join" || mode === "machine") {
      if (mode === "machine") {
        const box = new THREE.Mesh(
          new THREE.BoxGeometry(2.2, 1.4, 1.2),
          new THREE.MeshStandardMaterial({ color: 0x8b5cf6, roughness: 0.35 })
        );
        box.position.set(0, 0.7, -1.2);
        box.castShadow = true;
        scene.add(box);
      }

      const padMatL = new THREE.MeshStandardMaterial({ color: 0xfecdd3 });
      const padL = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 1.4, 0.1, 24), padMatL);
      padL.position.set(-2.6, 0.05, -0.4);
      scene.add(padL);

      const padMatR = new THREE.MeshStandardMaterial({ color: 0xbfdbfe });
      const padR = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 1.4, 0.1, 24), padMatR);
      padR.position.set(2.6, 0.05, -0.4);
      scene.add(padR);

      const padC = new THREE.Mesh(
        new THREE.CylinderGeometry(2.1, 2.1, 0.1, 28),
        new THREE.MeshStandardMaterial({ color: 0xbbf7d0 })
      );
      padC.position.set(0, 0.05, 0.95);
      scene.add(padC);

      const total = groupA + groupB;
      let ci = 0;
      for (let i = 0; i < groupA; i++) {
        const m = createThemeItem(theme, ci);
        const start = new THREE.Vector3(-2.6 + ((i % 3) - 1) * 0.65, 0.1, -0.4 + Math.floor(i / 3) * 0.65);
        const end = new THREE.Vector3(((ci % 5) - Math.min(4, total - 1) / 2) * 0.72, 0.1, 0.65 + Math.floor(ci / 5) * 0.72);
        m.position.copy(stateRef.current.joined ? end : start);
        scene.add(m);
        movables.push({ mesh: m, start, end });
        ci++;
      }
      for (let i = 0; i < groupB; i++) {
        const m = createThemeItem(theme, ci);
        const start = new THREE.Vector3(2.6 + ((i % 3) - 1) * 0.65, 0.1, -0.4 + Math.floor(i / 3) * 0.65);
        const end = new THREE.Vector3(((ci % 5) - Math.min(4, total - 1) / 2) * 0.72, 0.1, 0.65 + Math.floor(ci / 5) * 0.72);
        m.position.copy(stateRef.current.joined ? end : start);
        scene.add(m);
        movables.push({ mesh: m, start, end });
        ci++;
      }
    } else if (mode === "numberline") {
      // 0..10 HD stones + upright HD number plaques facing the camera
      for (let n = 0; n <= 10; n++) {
        const x = (n - 5) * 0.88;
        const hdTex = makeTileTex(String(n), "#16a34a");
        const tile = new THREE.Mesh(
          new THREE.BoxGeometry(0.76, 0.14, 0.76),
          new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.4 })
        );
        tile.position.set(x, 0.08, 0.2);
        scene.add(tile);

        const plaque = new THREE.Mesh(
          new THREE.PlaneGeometry(0.74, 0.74),
          new THREE.MeshBasicMaterial({ map: hdTex })
        );
        plaque.position.set(x, 0.56, -0.22);
        plaque.rotation.x = -0.25;
        scene.add(plaque);
      }

      rocketMesh = new THREE.Group();
      const rBody = new THREE.Mesh(
        new THREE.CylinderGeometry(0.22, 0.28, 0.9, 16),
        new THREE.MeshStandardMaterial({ color: 0xf8fafc })
      );
      rBody.position.y = 0.65;
      rocketMesh.add(rBody);
      const rNose = new THREE.Mesh(
        new THREE.ConeGeometry(0.22, 0.42, 16),
        new THREE.MeshStandardMaterial({ color: 0xef4444 })
      );
      rNose.position.y = 1.3;
      rocketMesh.add(rNose);
      rocketMesh.position.set((rocketPos - 5) * 0.88, 0.15, 0.2);
      scene.add(rocketMesh);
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
      movables.forEach((mv, idx) => {
        const target = stateRef.current.joined ? mv.end : mv.start;
        mv.mesh.position.lerp(target, 0.12);
        mv.mesh.position.y = 0.1 + Math.sin(t * 2.5 + idx) * 0.025;
      });
      if (rocketMesh) {
        const tx = (stateRef.current.rocketPos - 5) * 0.88;
        rocketMesh.position.x += (tx - rocketMesh.position.x) * 0.15;
        rocketMesh.position.y = 0.2 + Math.abs(Math.sin(t * 4)) * 0.12;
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
  }, [mode, theme, groupA, groupB]);

  return (
    <div
      ref={mountRef}
      className="w-full h-[250px] sm:h-[300px] rounded-3xl overflow-hidden border-2 border-emerald-200 shadow-inner bg-sky-50"
    />
  );
};

// ---- RANDOMIZED 10-GAME PLAYTIME SESSION (ALL SUMS <= 10) ----
function createAddSession() {
  return Array.from({ length: 10 }, () => {
    const [a, b] = makeSumPair(3, 10);
    return { a, b, sum: a + b, opts: makeSumOpts(a + b) };
  });
}

interface Props {
  chapter: ChapterDefinition;
  onBack: () => void;
  onCompleteChapter: (scorePct: number) => void;
  onNextChapter?: () => void;
}

export const LkgCh6AdditionPlayer: React.FC<Props> = ({
  chapter,
  onBack,
  onCompleteChapter,
  onNextChapter,
}) => {
  const [section, setSection] = useState<SectionId>("discover");
  const [muted, setMuted] = useState(false);

  // ---- SECTION 1: DISCOVER (6 Demos, No Scoring) ----
  const [discIdx, setDiscIdx] = useState(0);
  const [discJoined, setDiscJoined] = useState(false);
  const [discRocketPos, setDiscRocketPos] = useState(3);

  // ---- SECTION 2: PLAY & LEARN (5 Guided Activities) ----
  const [plTab, setPlTab] = useState<0 | 1 | 2 | 3 | 4>(0);
  const [plJoined, setPlJoined] = useState(false);
  const [plRocket, setPlRocket] = useState(4);
  const [plFeedback, setPlFeedback] = useState("");

  // ---- SECTION 3: PLAYTIME (10 Distinct Games) ----
  const [seed, setSeed] = useState(0);
  const games = useMemo(() => createAddSession(), [seed]);
  const [ptIdx, setPtIdx] = useState(0);
  const [ptJoined, setPtJoined] = useState(false);
  const [ptRocket, setPtRocket] = useState(games[0].a);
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

  const say = useCallback(
    (text: string) => {
      speakNursery(text, muted);
    },
    [muted]
  );

  useEffect(() => {
    return () => cancelSpeech();
  }, []);

  const PT_META: Array<{ name: string; mode: "join" | "numberline" | "machine"; theme: AddTheme; action: string }> = [
    { name: "1. Fruit Basket Mixer", mode: "join", theme: "fruit", action: "Mix Both Fruit Groups!" },
    { name: "2. Animal Family Reunion", mode: "join", theme: "animal", action: "Reunite Both Families!" },
    { name: "3. Addition Train", mode: "join", theme: "toy", action: "Connect Train Carriages!" },
    { name: "4. Rocket Jump Addition", mode: "numberline", theme: "toy", action: "Jump +1 Step Forward" },
    { name: "5. Toy Shop Checkout", mode: "join", theme: "toy", action: "Put Toys in Cart!" },
    { name: "6. Addition Bridge Builder", mode: "join", theme: "toy", action: "Join Bridge Pieces!" },
    { name: "7. Balloon Addition", mode: "join", theme: "balloon", action: "Gather All Balloons!" },
    { name: "8. Magic Addition Machine", mode: "machine", theme: "fruit", action: "Activate Magic Machine!" },
    { name: "9. Addition Puzzle", mode: "join", theme: "gem", action: "Combine Puzzle Groups!" },
    { name: "10. Treasure Chest Addition", mode: "join", theme: "gem", action: "Combine Golden Gems!" },
  ];

  const curG = games[ptIdx];
  const curMeta = PT_META[ptIdx];

  useEffect(() => {
    if (section === "discover") {
      say("Welcome to Addition Adventure Island! Addition means putting two groups together to make a bigger group!");
    } else if (section === "play_learn") {
      say("Let's practice addition with five guided activities!");
    } else if (section === "playtime") {
      say(`${curMeta.name}! Add ${numberToWords(curG.a)} plus ${numberToWords(curG.b)}!`);
    } else if (section === "my_stars" && gamesCompletedCount > 0) {
      announceMyStars(earnedStars, chapter.title, muted);
    }
  }, [section]);

  const finishPt = (firstTry: boolean) => {
    logActivityAttempt({
      chapterId: chapter.id,
      conceptId: "lkg-basic-addition",
      activityId: `lkg6-pt-${ptIdx + 1}`,
      stage: "quiz",
      correct: firstTry,
      attempts: firstTry ? 1 : 2,
      hintsUsed: 0,
      timeSpentMs: Date.now() - ptStartTime,
    });
    if (firstTry) setPtCorrectFirst((c) => c + 1);
    setPtSolved(true);
  };

  const handlePtChoice = (opt: number) => {
    if (ptSolved) return;
    if (opt === curG.sum) {
      playSuccess();
      setPtJoined(true);
      setPtFeedback(`Wonderful! ${curG.a} + ${curG.b} = ${curG.sum}!`);
      say(`Wonderful! ${numberToWords(curG.a)} plus ${numberToWords(curG.b)} equals ${numberToWords(curG.sum)}!`);
      finishPt(!ptHadMistake);
    } else {
      playError();
      setPtHadMistake(true);
      setPtFeedback("Good try! Count all the objects together and try again.");
      say("Good try! Count them all together.");
    }
  };

  const handleNextPt = () => {
    playClick();
    if (ptIdx + 1 < 10) {
      const next = ptIdx + 1;
      setPtIdx(next);
      setPtJoined(false);
      setPtRocket(games[next].a);
      setPtSolved(false);
      setPtFeedback("");
      setPtHadMistake(false);
      setPtStartTime(Date.now());
      say(`${PT_META[next].name}! Add ${numberToWords(games[next].a)} plus ${numberToWords(games[next].b)}!`);
    } else {
      const scorePct = Math.round((ptCorrectFirst / 10) * 100);
      const stars =
        scorePct >= 90 ? 5 : scorePct >= 75 ? 4 : scorePct >= 55 ? 3 : scorePct >= 35 ? 2 : 1;
      setFinalAccuracy(scorePct);
      setEarnedStars(stars);
      setGamesCompletedCount(10);
      recordAssessmentCompletion(chapter.id, "lkg-basic-addition", ptCorrectFirst, 10, stars);
      onCompleteChapter(scorePct);
      setSection("my_stars");
    }
  };

  const handleReplay = () => {
    playClick();
    setSeed((s) => s + 1);
    setDiscIdx(0);
    setDiscJoined(false);
    setPlTab(0);
    setPlFeedback("");
    setPtIdx(0);
    setPtJoined(false);
    setPtSolved(false);
    setPtFeedback("");
    setPtCorrectFirst(0);
    setPtHadMistake(false);
    setPtStartTime(Date.now());
    setSection("discover");
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-emerald-50 via-white to-amber-50/40 pb-16">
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
              LKG Ch 6: Basic Addition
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
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
              {[
                "1. Join Groups (2+1)",
                "2. Plus Symbol (+)",
                "3. Equals (=)",
                "4. Number Line",
                "5. Same Total (5)",
                "6. Bigger Sum (5+5)",
              ].map((lbl, i) => (
                <button
                  key={lbl}
                  onClick={() => {
                    playClick();
                    setDiscIdx(i);
                    setDiscJoined(false);
                    setDiscRocketPos(3);
                  }}
                  className={`py-2 px-2 rounded-2xl font-black text-xs cursor-pointer border-2 ${
                    discIdx === i
                      ? "bg-emerald-600 text-white border-emerald-700"
                      : "bg-slate-50 text-slate-700 border-slate-200"
                  }`}
                >
                  {lbl}
                </button>
              ))}
            </div>

            <NurseryGuidanceBanner
              kind="tap"
              instruction={
                discIdx === 3
                  ? "Tap 'Hop Forward' to watch the rocket add 2 steps on the number line!"
                  : "Tap 'Put Together!' to watch both groups combine into one bigger group!"
              }
              onReplayVoice={() => say("Tap the button below to see how addition puts two groups together!")}
            />

            {discIdx === 3 ? (
              <>
                <AdditionIsland3DCanvas mode="numberline" rocketPos={discRocketPos} />
                <div className="flex justify-center gap-3">
                  <button
                    onClick={() => {
                      playPop();
                      const n = discRocketPos < 5 ? discRocketPos + 1 : 3;
                      setDiscRocketPos(n);
                      say(`Rocket hopped to ${numberToWords(n)}!`);
                    }}
                    className="px-6 py-3 rounded-2xl bg-emerald-600 text-white font-black text-sm flex items-center gap-1.5 cursor-pointer"
                  >
                    <Rocket className="w-4 h-4" />
                    {discRocketPos < 5 ? `Hop Forward (3 + 2 = 5) — Now at ${discRocketPos}` : "Reset to 3"}
                  </button>
                </div>
              </>
            ) : (
              <>
                <AdditionIsland3DCanvas
                  mode="join"
                  theme={discIdx === 5 ? "gem" : "fruit"}
                  groupA={discIdx === 0 ? 2 : discIdx === 1 ? 3 : discIdx === 2 ? 2 : discIdx === 4 ? 4 : 5}
                  groupB={discIdx === 0 ? 1 : discIdx === 1 ? 2 : discIdx === 2 ? 2 : discIdx === 4 ? 1 : 5}
                  joined={discJoined}
                />
                <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-emerald-50 rounded-2xl p-4">
                  <div className="text-xl font-black text-emerald-900">
                    {discIdx === 0 && (discJoined ? "2 + 1 = 3 Apples!" : "2 Apples and 1 Apple")}
                    {discIdx === 1 && (discJoined ? "3 + 2 = 5 (+ means put together!)" : "3 + 2")}
                    {discIdx === 2 && (discJoined ? "2 + 2 = 4 (= means same total!)" : "2 + 2")}
                    {discIdx === 4 && (discJoined ? "4 + 1 = 5 (just like 2 + 3 = 5!)" : "4 + 1")}
                    {discIdx === 5 && (discJoined ? "5 + 5 = 10 Golden Gems!" : "5 Gems and 5 Gems")}
                  </div>
                  <button
                    onClick={() => {
                      playSuccess();
                      setDiscJoined((j) => !j);
                      say("Look how both groups join together to make a bigger total!");
                    }}
                    className="px-5 py-2.5 rounded-2xl bg-emerald-600 text-white font-black text-sm cursor-pointer"
                  >
                    {discJoined ? "Separate" : "Put Together!"}
                  </button>
                </div>
              </>
            )}

            <div className="flex justify-end pt-2">
              <button
                onClick={() => {
                  playClick();
                  setSection("play_learn");
                }}
                className="px-6 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-black text-sm flex items-center gap-2 shadow-sm cursor-pointer"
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
              {["1. Join Fruits", "2. Add Animals", "3. Equation", "4. Number Line", "5. Missing +"].map(
                (lbl, idx) => (
                  <button
                    key={lbl}
                    onClick={() => {
                      playClick();
                      setPlTab(idx as 0 | 1 | 2 | 3 | 4);
                      setPlJoined(false);
                      setPlRocket(4);
                      setPlFeedback("");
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

            {plTab === 3 ? (
              <>
                <p className="text-center font-black text-slate-900">Start at 4 and jump forward 3 steps (4 + 3 = ?)</p>
                <AdditionIsland3DCanvas mode="numberline" rocketPos={plRocket} />
                <div className="flex justify-center gap-3">
                  <button
                    disabled={plRocket >= 7}
                    onClick={() => {
                      playPop();
                      const n = plRocket + 1;
                      setPlRocket(n);
                      if (n === 7) {
                        playSuccess();
                        setPlFeedback("Wonderful! 4 + 3 = 7!");
                        say("Wonderful! Four plus three equals seven!");
                      }
                    }}
                    className="px-6 py-3 rounded-2xl bg-emerald-600 text-white font-black text-sm cursor-pointer disabled:opacity-50"
                  >
                    Jump +1 Step (Now at {plRocket})
                  </button>
                </div>
              </>
            ) : (
              <>
                <p className="text-center font-black text-slate-900">
                  {plTab === 0 && "3 apples + 2 apples = ?"}
                  {plTab === 1 && "4 ducks + 2 ducks = ?"}
                  {plTab === 2 && "Build the total: 3 + 4 = ?"}
                  {plTab === 4 && "5 + ___ = 8 — Which number is missing?"}
                </p>
                <AdditionIsland3DCanvas
                  mode="join"
                  theme={plTab === 1 ? "animal" : plTab === 2 ? "toy" : "fruit"}
                  groupA={plTab === 0 ? 3 : plTab === 1 ? 4 : plTab === 2 ? 3 : 5}
                  groupB={plTab === 0 ? 2 : plTab === 1 ? 2 : plTab === 2 ? 4 : 3}
                  joined={plJoined}
                />
                <div className="flex justify-center gap-3 flex-wrap">
                  {(plTab === 0
                    ? [4, 5, 6]
                    : plTab === 1
                    ? [5, 6, 8]
                    : plTab === 2
                    ? [6, 7, 9]
                    : [2, 3, 4]
                  ).map((opt) => {
                    const ans = plTab === 0 ? 5 : plTab === 1 ? 6 : plTab === 2 ? 7 : 3;
                    return (
                      <button
                        key={opt}
                        onClick={() => {
                          if (opt === ans) {
                            playSuccess();
                            setPlJoined(true);
                            setPlFeedback(`Wonderful! ${opt} is right!`);
                            say(`Wonderful! ${numberToWords(opt)}!`);
                          } else {
                            playError();
                            setPlFeedback("Good try! Count carefully and try again.");
                          }
                        }}
                        className="w-16 h-16 rounded-2xl bg-indigo-600 text-white font-black text-2xl cursor-pointer"
                      >
                        {opt}
                      </button>
                    );
                  })}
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
                  setPtJoined(false);
                  setPtRocket(games[0].a);
                  setPtSolved(false);
                  setPtFeedback("");
                  setPtCorrectFirst(0);
                  setPtHadMistake(false);
                  setPtStartTime(Date.now());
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
                onClick={() =>
                  say(`${curMeta.name}! Add ${numberToWords(curG.a)} plus ${numberToWords(curG.b)}!`)
                }
                className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-black text-xs flex items-center gap-1.5 cursor-pointer"
              >
                <Volume2 className="w-3.5 h-3.5" />
                <span>Hear Again</span>
              </button>
            </div>

            <h3 className="text-lg sm:text-xl font-black text-slate-900 text-center">
              {curMeta.name}: {curG.a} + {curG.b} = ?
            </h3>

            <AdditionIsland3DCanvas
              mode={curMeta.mode}
              theme={curMeta.theme}
              groupA={curG.a}
              groupB={curG.b}
              joined={ptJoined}
              rocketPos={ptRocket}
            />

            {curMeta.mode === "numberline" ? (
              <div className="flex justify-center">
                {!ptSolved && (
                  <button
                    onClick={() => {
                      playPop();
                      const next = ptRocket + 1;
                      setPtRocket(next);
                      if (next === curG.sum) {
                        playSuccess();
                        setPtFeedback(`Touchdown! ${curG.a} + ${curG.b} = ${curG.sum}!`);
                        say(`Touchdown! ${numberToWords(curG.sum)}!`);
                        finishPt(true);
                      }
                    }}
                    className="px-6 py-3 rounded-2xl bg-rose-600 text-white font-black text-sm flex items-center gap-1.5 cursor-pointer"
                  >
                    <Rocket className="w-4 h-4" /> Jump +1 Step ({ptRocket} / {curG.sum})
                  </button>
                )}
              </div>
            ) : (
              <>
                {!ptJoined && !ptSolved && (
                  <div className="flex justify-center">
                    <button
                      onClick={() => {
                        playPop();
                        setPtJoined(true);
                        say("Now count the combined group and choose the total!");
                      }}
                      className="px-6 py-2.5 rounded-2xl bg-amber-500 text-white font-black text-sm flex items-center gap-1.5 cursor-pointer"
                    >
                      {curMeta.mode === "machine" ? <Cog className="w-4 h-4" /> : <Gem className="w-4 h-4" />}
                      {curMeta.action}
                    </button>
                  </div>
                )}

                <div className="flex justify-center gap-3 flex-wrap">
                  {curG.opts.map((opt) => (
                    <button
                      key={opt}
                      disabled={ptSolved}
                      onClick={() => handlePtChoice(opt)}
                      className={`w-16 h-16 sm:w-20 sm:h-20 rounded-2xl font-black text-2xl sm:text-3xl shadow-md cursor-pointer ${
                        ptSolved && opt === curG.sum
                          ? "bg-emerald-500 text-white"
                          : "bg-indigo-600 text-white"
                      }`}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              </>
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
            badgeTitle="Addition Island Hero!"
            discoverExplored={discJoined || discRocketPos > 3}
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
