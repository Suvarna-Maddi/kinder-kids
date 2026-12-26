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
  Ruler,
  Plus,
} from "lucide-react";
import { playClick, playPop, playSuccess, playError } from "@/lib/sounds";
import { speak, cancelSpeech } from "@/lib/tts";
import type { ChapterDefinition } from "../types";
import { createMontessoriStage } from "./nurseryModels";
import {
  logActivityAttempt,
  recordAssessmentCompletion,
} from "../analytics/mathAnalyticsStore";
import { NurseryGuidanceBanner } from "./NurseryGuidanceBanner";
import { announceMyStars } from "./nurseryVoiceScripts";

type SectionId = "discover" | "play_learn" | "playtime" | "my_stars";
type MeasureItemKind = "pencil" | "crayon" | "toy" | "book";

const SECTIONS: Array<{ id: SectionId; label: string }> = [
  { id: "discover", label: "1. Discover" },
  { id: "play_learn", label: "2. Play & Learn" },
  { id: "playtime", label: "3. Playtime" },
  { id: "my_stars", label: "4. My Stars" },
];

const UNIT_LEN = 1.0; // Exact 1.0 unit width for every measurement block
const BLOCK_COLORS = [0xef4444, 0xf59e0b, 0x22c55e, 0x3b82f6, 0xa855f7, 0xec4899];

// ---- REALISTIC 3D STATIONERY & CLASSROOM OBJECTS (EXACT UNIT LENGTH) ----

function create3DPencil(lengthUnits: number, colorHex: number): THREE.Group {
  const g = new THREE.Group();
  const totalLen = lengthUnits * UNIT_LEN;
  const eraserLen = 0.28;
  const ferruleLen = 0.16;
  const tipLen = 0.42;
  const bodyLen = Math.max(0.4, totalLen - eraserLen - ferruleLen - tipLen);

  // Align left end at x = 0, right tip at x = totalLen
  let cursor = 0;

  // Pink rubber eraser
  const eraser = new THREE.Mesh(
    new THREE.CylinderGeometry(0.18, 0.18, eraserLen, 16),
    new THREE.MeshStandardMaterial({ color: 0xf472b6, roughness: 0.7 })
  );
  eraser.rotation.z = Math.PI / 2;
  eraser.position.set(cursor + eraserLen / 2, 0.2, 0);
  eraser.castShadow = true;
  g.add(eraser);
  cursor += eraserLen;

  // Silver metal ferrule
  const ferrule = new THREE.Mesh(
    new THREE.CylinderGeometry(0.185, 0.185, ferruleLen, 16),
    new THREE.MeshStandardMaterial({ color: 0xcbd5e1, metalness: 0.8, roughness: 0.25 })
  );
  ferrule.rotation.z = Math.PI / 2;
  ferrule.position.set(cursor + ferruleLen / 2, 0.2, 0);
  ferrule.castShadow = true;
  g.add(ferrule);
  cursor += ferruleLen;

  // Hexagonal wooden barrel
  const barrel = new THREE.Mesh(
    new THREE.CylinderGeometry(0.18, 0.18, bodyLen, 6),
    new THREE.MeshStandardMaterial({ color: colorHex, roughness: 0.35 })
  );
  barrel.rotation.z = Math.PI / 2;
  barrel.position.set(cursor + bodyLen / 2, 0.2, 0);
  barrel.castShadow = true;
  g.add(barrel);
  cursor += bodyLen;

  // Sharpened wood cone
  const woodCone = new THREE.Mesh(
    new THREE.ConeGeometry(0.18, tipLen * 0.75, 16),
    new THREE.MeshStandardMaterial({ color: 0xfde68a, roughness: 0.75 })
  );
  woodCone.rotation.z = -Math.PI / 2;
  woodCone.position.set(cursor + (tipLen * 0.75) / 2, 0.2, 0);
  woodCone.castShadow = true;
  g.add(woodCone);

  // Graphite tip
  const lead = new THREE.Mesh(
    new THREE.ConeGeometry(0.055, tipLen * 0.35, 12),
    new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.5 })
  );
  lead.rotation.z = -Math.PI / 2;
  lead.position.set(totalLen - (tipLen * 0.35) / 2, 0.2, 0);
  g.add(lead);

  return g;
}

function create3DCrayon(lengthUnits: number, colorHex: number): THREE.Group {
  const g = new THREE.Group();
  const totalLen = lengthUnits * UNIT_LEN;
  const tipLen = 0.36;
  const bodyLen = totalLen - tipLen;

  const body = new THREE.Mesh(
    new THREE.CylinderGeometry(0.19, 0.19, bodyLen, 20),
    new THREE.MeshStandardMaterial({ color: colorHex, roughness: 0.5 })
  );
  body.rotation.z = Math.PI / 2;
  body.position.set(bodyLen / 2, 0.2, 0);
  body.castShadow = true;
  g.add(body);

  // Paper wrapper band
  const band = new THREE.Mesh(
    new THREE.CylinderGeometry(0.198, 0.198, bodyLen * 0.55, 20),
    new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.7 })
  );
  band.rotation.z = Math.PI / 2;
  band.position.set(bodyLen / 2, 0.2, 0);
  g.add(band);

  // Wax tip
  const tip = new THREE.Mesh(
    new THREE.ConeGeometry(0.19, tipLen, 20),
    new THREE.MeshStandardMaterial({ color: colorHex, roughness: 0.45 })
  );
  tip.rotation.z = -Math.PI / 2;
  tip.position.set(bodyLen + tipLen / 2, 0.2, 0);
  tip.castShadow = true;
  g.add(tip);

  return g;
}

function create3DToyBus(lengthUnits: number, colorHex: number): THREE.Group {
  const g = new THREE.Group();
  const totalLen = lengthUnits * UNIT_LEN;

  const body = new THREE.Mesh(
    new THREE.BoxGeometry(totalLen, 0.55, 0.55),
    new THREE.MeshStandardMaterial({ color: colorHex, roughness: 0.35 })
  );
  body.position.set(totalLen / 2, 0.42, 0);
  body.castShadow = true;
  g.add(body);

  // Wheels
  const wMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.5 });
  [0.45, totalLen - 0.45].forEach((wx) => {
    [-0.28, 0.28].forEach((wz) => {
      const wh = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.08, 16), wMat);
      wh.rotation.x = Math.PI / 2;
      wh.position.set(wx, 0.16, wz);
      g.add(wh);
    });
  });

  return g;
}

function create3DBook(lengthUnits: number, colorHex: number): THREE.Group {
  const g = new THREE.Group();
  const totalLen = lengthUnits * UNIT_LEN;

  const cover = new THREE.Mesh(
    new THREE.BoxGeometry(totalLen, 0.22, 0.78),
    new THREE.MeshStandardMaterial({ color: colorHex, roughness: 0.45 })
  );
  cover.position.set(totalLen / 2, 0.12, 0);
  cover.castShadow = true;
  g.add(cover);

  const pages = new THREE.Mesh(
    new THREE.BoxGeometry(totalLen - 0.08, 0.16, 0.72),
    new THREE.MeshStandardMaterial({ color: 0xfefce8, roughness: 0.9 })
  );
  pages.position.set(totalLen / 2 + 0.02, 0.12, 0.02);
  g.add(pages);

  return g;
}

function createMeasureItem(kind: MeasureItemKind, lengthUnits: number, colorHex: number): THREE.Group {
  if (kind === "pencil") return create3DPencil(lengthUnits, colorHex);
  if (kind === "crayon") return create3DCrayon(lengthUnits, colorHex);
  if (kind === "toy") return create3DToyBus(lengthUnits, colorHex);
  return create3DBook(lengthUnits, colorHex);
}

function createUnitBlock(index: number): THREE.Group {
  const g = new THREE.Group();
  const col = BLOCK_COLORS[index % BLOCK_COLORS.length];
  // Exact UNIT_LEN width (0.98 visual + 0.02 seam so every unit is visually distinct & flush!)
  const cube = new THREE.Mesh(
    new THREE.BoxGeometry(UNIT_LEN - 0.02, 0.42, 0.42),
    new THREE.MeshStandardMaterial({ color: col, roughness: 0.35 })
  );
  cube.position.y = 0.21;
  cube.castShadow = true;
  cube.receiveShadow = true;
  g.add(cube);
  return g;
}

// ---- 3D MEASUREMENT CLASSROOM CANVAS ----
interface MeasureRow {
  id: string;
  kind: MeasureItemKind;
  lengthUnits: number;
  color: number;
  blocksCount: number; // how many equal unit blocks are currently snapped alongside it
}

const Measurement3DCanvas: React.FC<{
  rows: MeasureRow[];
  highlightedId?: string | null;
  onSelectRow?: (id: string) => void;
}> = ({ rows, highlightedId = null, onSelectRow }) => {
  const mountRef = useRef<HTMLDivElement>(null);
  const stateRef = useRef({ highlightedId, onSelectRow });
  stateRef.current = { highlightedId, onSelectRow };

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const w = container.clientWidth || 720;
    const h = container.clientHeight || 330;
    const asp = w / h;

    const scene = new THREE.Scene();
    createMontessoriStage(scene);

    const z = asp < 1.35 ? 9.8 * (1.35 / Math.max(0.75, asp)) : 8.6;
    const camera = new THREE.PerspectiveCamera(40, asp, 0.1, 60);
    camera.position.set(0, 4.4, z);
    camera.lookAt(0, 0.3, 0);

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(w, h);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(renderer.domElement);

    const startX = -2.6;

    // Vertical red Start Line on the wooden desk so children see alignment!
    const startLine = new THREE.Mesh(
      new THREE.BoxGeometry(0.06, 0.03, 4.2),
      new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.5 })
    );
    startLine.position.set(startX, 0.02, 0);
    scene.add(startLine);

    const interactive: Array<{ id: string; group: THREE.Group }> = [];

    const rowZ = rows.length === 1 ? [-0.35] : [-1.05, 0.75];

    rows.forEach((row, rIdx) => {
      const rz = rowZ[rIdx] ?? 0;
      const itemGroup = createMeasureItem(row.kind, row.lengthUnits, row.color);
      itemGroup.position.set(startX, 0, rz);
      scene.add(itemGroup);
      interactive.push({ id: row.id, group: itemGroup });

      // Equal-sized unit blocks snapped end-to-end right below the object (zero gaps!)
      for (let b = 0; b < row.blocksCount; b++) {
        const blk = createUnitBlock(b);
        blk.position.set(startX + b * UNIT_LEN + UNIT_LEN / 2, 0, rz + 0.62);
        scene.add(blk);
      }
    });

    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    const onPointerDown = (e: PointerEvent) => {
      if (!stateRef.current.onSelectRow) return;
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      for (const it of interactive) {
        if (raycaster.intersectObject(it.group, true).length > 0) {
          stateRef.current.onSelectRow(it.id);
          return;
        }
      }
    };
    renderer.domElement.addEventListener("pointerdown", onPointerDown);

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
      interactive.forEach((it) => {
        if (stateRef.current.highlightedId === it.id) {
          it.group.position.y = 0.15 + Math.sin(t * 6) * 0.05;
        } else {
          it.group.position.y += (0 - it.group.position.y) * 0.15;
        }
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
  }, [JSON.stringify(rows)]);

  return (
    <div
      ref={mountRef}
      className="w-full h-[270px] sm:h-[330px] rounded-3xl overflow-hidden border-2 border-sky-200 shadow-inner bg-amber-50 cursor-pointer"
    />
  );
};

// ---- PLAY & LEARN TABS ----
type PlayLearnTab = "long_short" | "measure_pencil" | "measure_objects" | "compare";

// ---- PLAYTIME GAMES (5 Unique Short Games) ----
interface MeasurePlaytimeGame {
  id: string;
  mode: "compare" | "measure";
  title: string;
  voice: string;
  rows: MeasureRow[];
  correctId?: string; // for compare
  targetBlocks?: number; // for measure
  choiceLabels?: Array<{ id: string; label: string }>;
}

const PLAYTIME_GAMES: MeasurePlaytimeGame[] = [
  {
    id: "meas-pt-1-long-pencil",
    mode: "compare",
    title: "Find the LONGER pencil!",
    voice: "Look at these two pencils lined up at the red line. Tap the longer pencil!",
    rows: [
      { id: "top", kind: "pencil", lengthUnits: 5, color: 0xf59e0b, blocksCount: 0 },
      { id: "bottom", kind: "pencil", lengthUnits: 2, color: 0x3b82f6, blocksCount: 0 },
    ],
    correctId: "top",
    choiceLabels: [
      { id: "top", label: "Yellow Pencil (Top)" },
      { id: "bottom", label: "Blue Pencil (Bottom)" },
    ],
  },
  {
    id: "meas-pt-2-short-crayon",
    mode: "compare",
    title: "Find the SHORTER crayon!",
    voice: "Look at these two crayons. Tap the shorter crayon!",
    rows: [
      { id: "top", kind: "crayon", lengthUnits: 4, color: 0xef4444, blocksCount: 0 },
      { id: "bottom", kind: "crayon", lengthUnits: 2, color: 0x22c55e, blocksCount: 0 },
    ],
    correctId: "bottom",
    choiceLabels: [
      { id: "top", label: "Red Crayon (Top)" },
      { id: "bottom", label: "Green Crayon (Bottom)" },
    ],
  },
  {
    id: "meas-pt-3-measure-pencil",
    mode: "measure",
    title: "Measure the pencil using equal unit blocks!",
    voice: "Snap equal unit blocks end-to-end to measure how many blocks long this pencil is!",
    rows: [{ id: "p1", kind: "pencil", lengthUnits: 4, color: 0x0ea5e9, blocksCount: 0 }],
    targetBlocks: 4,
  },
  {
    id: "meas-pt-4-measure-toy",
    mode: "measure",
    title: "Measure the toy bus using unit blocks!",
    voice: "Place equal unit blocks end-to-end along the toy bus to measure its length!",
    rows: [{ id: "t1", kind: "toy", lengthUnits: 3, color: 0xf97316, blocksCount: 0 }],
    targetBlocks: 3,
  },
  {
    id: "meas-pt-5-compare-blocks",
    mode: "compare",
    title: "Which object measures MORE blocks?",
    voice: "The book is 5 blocks long and the crayon is 3 blocks long. Which one is longer?",
    rows: [
      { id: "book", kind: "book", lengthUnits: 5, color: 0x8b5cf6, blocksCount: 5 },
      { id: "crayon", kind: "crayon", lengthUnits: 3, color: 0xec4899, blocksCount: 3 },
    ],
    correctId: "book",
    choiceLabels: [
      { id: "book", label: "Book (5 blocks)" },
      { id: "crayon", label: "Crayon (3 blocks)" },
    ],
  },
];

interface Props {
  chapter: ChapterDefinition;
  onBack: () => void;
  onCompleteChapter: (scorePct: number) => void;
  onNextChapter?: () => void;
}

export const NurseryCh9MeasurementPlayer: React.FC<Props> = ({
  chapter,
  onBack,
  onCompleteChapter,
  onNextChapter,
}) => {
  const [section, setSection] = useState<SectionId>("discover");
  const [muted, setMuted] = useState(false);

  // ---- SECTION 1: DISCOVER ----
  const [discLongBlocks, setDiscLongBlocks] = useState(0);
  const [discShortBlocks, setDiscShortBlocks] = useState(0);

  // ---- SECTION 2: PLAY & LEARN ----
  const [plTab, setPlTab] = useState<PlayLearnTab>("long_short");
  const [plBlocks, setPlBlocks] = useState(0);
  const [plObjIdx, setPlObjIdx] = useState<0 | 1 | 2>(0);
  const [plHighlight, setPlHighlight] = useState<string | null>(null);
  const [plFeedback, setPlFeedback] = useState("");

  // ---- SECTION 3: PLAYTIME ----
  const [ptIdx, setPtIdx] = useState(0);
  const [ptBlocks, setPtBlocks] = useState(0);
  const [ptSolved, setPtSolved] = useState(false);
  const [ptHighlight, setPtHighlight] = useState<string | null>(null);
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
      say("Look at these two pencils lined up at the red line! Let's measure them using equal blocks!");
    } else if (section === "play_learn") {
      say("Let's compare and measure! Tap the longer pencil first.");
    } else if (section === "playtime") {
      const g = PLAYTIME_GAMES[ptIdx];
      if (g) say(g.voice);
    } else if (section === "my_stars") {
      announceMyStars(earnedStars, chapter.title, muted);
    }
  }, [section]);

  const plObjects: Array<{ kind: MeasureItemKind; name: string; len: number; color: number }> = [
    { kind: "crayon", name: "Crayon", len: 3, color: 0xec4899 },
    { kind: "toy", name: "Toy Bus", len: 4, color: 0xf59e0b },
    { kind: "book", name: "Storybook", len: 5, color: 0x6366f1 },
  ];

  // ---- PLAYTIME HANDLERS ----
  const currentGame = PLAYTIME_GAMES[ptIdx];

  const finishPt = (firstTry: boolean) => {
    logActivityAttempt({
      chapterId: chapter.id,
      conceptId: "intro-measurement-length",
      activityId: currentGame.id,
      stage: "quiz",
      correct: firstTry,
      attempts: firstTry ? 1 : 2,
      hintsUsed: 0,
      timeSpentMs: Date.now() - ptStartTime,
    });
    if (firstTry) setPtCorrectFirst((c) => c + 1);
    setPtSolved(true);
  };

  const handlePtCompare = (id: string) => {
    if (ptSolved || currentGame.mode !== "compare") return;
    if (id === currentGame.correctId) {
      playSuccess();
      setPtHighlight(id);
      setPtFeedback("Correct! You compared their lengths accurately!");
      say("Correct! Great measuring!");
      finishPt(!ptHadMistake);
    } else {
      playError();
      setPtHadMistake(true);
      setPtFeedback("Look at the red start line and compare the ends. Try again!");
      say("Try again! Look closely at both lengths.");
    }
  };

  const handlePtPlaceBlock = () => {
    if (ptSolved || !currentGame.targetBlocks) return;
    if (ptBlocks >= currentGame.targetBlocks) return;
    playPop();
    const next = ptBlocks + 1;
    setPtBlocks(next);
    if (next === currentGame.targetBlocks) {
      playSuccess();
      setPtFeedback(`Awesome! It is exactly ${next} blocks long!`);
      say(`Awesome! It is ${next} blocks long!`);
      finishPt(true);
    } else {
      setPtFeedback(`${next} ${next === 1 ? "block" : "blocks"} placed! Add another block.`);
      say(`${next}!`);
    }
  };

  const handleNextPt = () => {
    playClick();
    if (ptIdx + 1 < PLAYTIME_GAMES.length) {
      const next = ptIdx + 1;
      setPtIdx(next);
      setPtBlocks(0);
      setPtSolved(false);
      setPtHighlight(null);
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
        "intro-measurement-length",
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
    setDiscLongBlocks(0);
    setDiscShortBlocks(0);
    setPlTab("long_short");
    setPlBlocks(0);
    setPlHighlight(null);
    setPlFeedback("");
    setPtIdx(0);
    setPtBlocks(0);
    setPtSolved(false);
    setPtHighlight(null);
    setPtFeedback("");
    setPtCorrectFirst(0);
    setPtHadMistake(false);
    setPtStartTime(Date.now());
    setSection("discover");
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-sky-50 via-white to-amber-50/40 pb-16">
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
            <span className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-sky-100 text-sky-800 font-black text-xs">
              <Ruler className="w-3.5 h-3.5" />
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
              {muted ? <VolumeX className="w-4 h-4 text-rose-500" /> : <Volume2 className="w-4 h-4 text-sky-600" />}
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
                    ? "bg-sky-600 text-white shadow-sm"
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
            <div>
              <h2 className="text-xl sm:text-2xl font-black text-slate-900">
                Let's Measure with Equal Unit Blocks!
              </h2>
              <p className="text-sm text-slate-600 font-semibold">
                Both pencils start at the red line. Place equal-sized blocks end-to-end with no gaps!
              </p>
            </div>

            <NurseryGuidanceBanner
              kind="tap"
              instruction="Tap the buttons below to line up equal unit blocks along each pencil!"
              onReplayVoice={() =>
                say("Tap the buttons below to measure the long pencil and short pencil with equal blocks!")
              }
            />

            <Measurement3DCanvas
              rows={[
                { id: "long", kind: "pencil", lengthUnits: 5, color: 0xf59e0b, blocksCount: discLongBlocks },
                { id: "short", kind: "pencil", lengthUnits: 3, color: 0x0ea5e9, blocksCount: discShortBlocks },
              ]}
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                onClick={() => {
                  playSuccess();
                  setDiscLongBlocks(5);
                  say("The long yellow pencil is five blocks long! 1, 2, 3, 4, 5!");
                }}
                className="py-3.5 px-4 rounded-2xl bg-amber-500 hover:bg-amber-600 text-white font-black text-sm shadow-sm cursor-pointer"
              >
                {discLongBlocks === 5 ? "Long Pencil = 5 Blocks!" : "Measure Long Pencil (5 Blocks)"}
              </button>
              <button
                onClick={() => {
                  playSuccess();
                  setDiscShortBlocks(3);
                  say("The short blue pencil is three blocks long! 1, 2, 3!");
                }}
                className="py-3.5 px-4 rounded-2xl bg-sky-500 hover:bg-sky-600 text-white font-black text-sm shadow-sm cursor-pointer"
              >
                {discShortBlocks === 3 ? "Short Pencil = 3 Blocks!" : "Measure Short Pencil (3 Blocks)"}
              </button>
            </div>

            <div className="flex justify-end pt-2">
              <button
                onClick={() => {
                  playClick();
                  setSection("play_learn");
                }}
                className="px-6 py-3 rounded-2xl bg-sky-600 hover:bg-sky-700 text-white font-black text-sm flex items-center gap-2 shadow-sm cursor-pointer"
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
              kind={plTab === "measure_pencil" || plTab === "measure_objects" ? "tap" : "select"}
              instruction={
                plTab === "long_short"
                  ? "Tap the longer pencil in 3D or choose its button below!"
                  : plTab === "measure_pencil" || plTab === "measure_objects"
                  ? "Tap '+ Snap 1 Unit Block' to place equal blocks end-to-end with no gaps!"
                  : "Compare the blocks and touch which object is longer!"
              }
              onReplayVoice={() =>
                say(
                  plTab === "measure_pencil" || plTab === "measure_objects"
                    ? "Tap the button to place equal unit blocks end-to-end!"
                    : "Tap the longer object!"
                )
              }
            />
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {(
                [
                  { id: "long_short", label: "A. Long or Short" },
                  { id: "measure_pencil", label: "B. Measure Pencil" },
                  { id: "measure_objects", label: "C. Other Objects" },
                  { id: "compare", label: "D. Compare Blocks" },
                ] as Array<{ id: PlayLearnTab; label: string }>
              ).map((t) => (
                <button
                  key={t.id}
                  onClick={() => {
                    playClick();
                    setPlTab(t.id);
                    setPlBlocks(0);
                    setPlHighlight(null);
                    setPlFeedback("");
                    if (t.id === "long_short") say("Which pencil is longer?");
                    else if (t.id === "measure_pencil") say("Place equal blocks end-to-end to measure the pencil!");
                    else if (t.id === "measure_objects") say("Measure the crayon, toy bus, and storybook using blocks!");
                    else say("Which object is longer based on the blocks?");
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

            {plTab === "long_short" && (
              <>
                <p className="text-center text-base sm:text-lg font-black text-slate-900">
                  Tap the LONGER pencil!
                </p>
                <Measurement3DCanvas
                  rows={[
                    { id: "short", kind: "pencil", lengthUnits: 2, color: 0xec4899, blocksCount: 0 },
                    { id: "long", kind: "pencil", lengthUnits: 5, color: 0x22c55e, blocksCount: 0 },
                  ]}
                  highlightedId={plHighlight}
                  onSelectRow={(id) => {
                    if (id === "long") {
                      playSuccess();
                      setPlHighlight("long");
                      setPlFeedback("Correct! The green pencil is longer!");
                      say("Correct! The green pencil is longer!");
                    } else {
                      playError();
                      setPlFeedback("That one is shorter! Tap the longer pencil.");
                      say("Try again! Tap the longer pencil.");
                    }
                  }}
                />
                <div className="grid grid-cols-2 gap-3 max-w-md mx-auto">
                  <button
                    onClick={() => {
                      playError();
                      setPlFeedback("That one is shorter! Tap the longer pencil.");
                      say("Try again!");
                    }}
                    className="py-3 rounded-2xl bg-pink-100 text-pink-900 font-black text-sm cursor-pointer"
                  >
                    Pink Pencil (Top)
                  </button>
                  <button
                    onClick={() => {
                      playSuccess();
                      setPlHighlight("long");
                      setPlFeedback("Correct! The green pencil is longer!");
                      say("Correct! The green pencil is longer!");
                    }}
                    className="py-3 rounded-2xl bg-emerald-100 text-emerald-900 font-black text-sm cursor-pointer"
                  >
                    Green Pencil (Bottom)
                  </button>
                </div>
              </>
            )}

            {plTab === "measure_pencil" && (
              <>
                <p className="text-center text-base sm:text-lg font-black text-slate-900">
                  Snap equal unit blocks along the pencil! ({plBlocks} / 4 blocks)
                </p>
                <Measurement3DCanvas
                  rows={[{ id: "p", kind: "pencil", lengthUnits: 4, color: 0x0ea5e9, blocksCount: plBlocks }]}
                />
                <div className="flex justify-center gap-3">
                  <button
                    disabled={plBlocks >= 4}
                    onClick={() => {
                      playPop();
                      const next = Math.min(4, plBlocks + 1);
                      setPlBlocks(next);
                      if (next === 4) {
                        playSuccess();
                        setPlFeedback("Great! The pencil is 4 equal blocks long!");
                        say("Great! The pencil is four blocks long!");
                      } else {
                        say(`${next}!`);
                      }
                    }}
                    className="px-6 py-3 rounded-2xl bg-sky-600 hover:bg-sky-700 text-white font-black text-base flex items-center gap-2 shadow-sm cursor-pointer disabled:opacity-50"
                  >
                    <Plus className="w-5 h-5" />
                    <span>Snap 1 Unit Block</span>
                  </button>
                  {plBlocks > 0 && (
                    <button
                      onClick={() => {
                        playClick();
                        setPlBlocks(0);
                        setPlFeedback("");
                      }}
                      className="px-4 py-3 rounded-2xl bg-slate-800 text-white font-black text-sm cursor-pointer"
                    >
                      Reset
                    </button>
                  )}
                </div>
              </>
            )}

            {plTab === "measure_objects" && (
              <>
                <div className="flex justify-center gap-2">
                  {plObjects.map((o, i) => (
                    <button
                      key={o.name}
                      onClick={() => {
                        playClick();
                        setPlObjIdx(i as 0 | 1 | 2);
                        setPlBlocks(0);
                        setPlFeedback("");
                        say(`Measure the ${o.name} using unit blocks!`);
                      }}
                      className={`px-3.5 py-1.5 rounded-xl font-black text-xs cursor-pointer border-2 ${
                        plObjIdx === i
                          ? "bg-sky-600 text-white border-sky-700"
                          : "bg-slate-50 text-slate-700 border-slate-200"
                      }`}
                    >
                      {o.name}
                    </button>
                  ))}
                </div>
                <Measurement3DCanvas
                  rows={[
                    {
                      id: "obj",
                      kind: plObjects[plObjIdx].kind,
                      lengthUnits: plObjects[plObjIdx].len,
                      color: plObjects[plObjIdx].color,
                      blocksCount: plBlocks,
                    },
                  ]}
                />
                <div className="flex justify-center">
                  <button
                    disabled={plBlocks >= plObjects[plObjIdx].len}
                    onClick={() => {
                      playPop();
                      const max = plObjects[plObjIdx].len;
                      const next = Math.min(max, plBlocks + 1);
                      setPlBlocks(next);
                      if (next === max) {
                        playSuccess();
                        setPlFeedback(`The ${plObjects[plObjIdx].name} is ${max} blocks long!`);
                        say(`The ${plObjects[plObjIdx].name} is ${max} blocks long!`);
                      } else {
                        say(`${next}!`);
                      }
                    }}
                    className="px-6 py-3 rounded-2xl bg-sky-600 hover:bg-sky-700 text-white font-black text-base flex items-center gap-2 shadow-sm cursor-pointer disabled:opacity-50"
                  >
                    <Plus className="w-5 h-5" />
                    <span>
                      Place Unit Block ({plBlocks} / {plObjects[plObjIdx].len})
                    </span>
                  </button>
                </div>
              </>
            )}

            {plTab === "compare" && (
              <>
                <p className="text-center text-base sm:text-lg font-black text-slate-900">
                  Crayon = 3 blocks, Pencil = 5 blocks. Which is LONGER?
                </p>
                <Measurement3DCanvas
                  rows={[
                    { id: "c", kind: "crayon", lengthUnits: 3, color: 0xec4899, blocksCount: 3 },
                    { id: "p", kind: "pencil", lengthUnits: 5, color: 0xf59e0b, blocksCount: 5 },
                  ]}
                  highlightedId={plHighlight}
                  onSelectRow={(id) => {
                    if (id === "p") {
                      playSuccess();
                      setPlHighlight("p");
                      setPlFeedback("Yes! 5 blocks is longer than 3 blocks!");
                      say("Yes! The pencil is 5 blocks, which is longer than 3 blocks!");
                    } else {
                      playError();
                      setPlFeedback("3 blocks is shorter than 5 blocks. Try again!");
                      say("Try again! Which one has more blocks?");
                    }
                  }}
                />
                <div className="grid grid-cols-2 gap-3 max-w-md mx-auto">
                  <button
                    onClick={() => {
                      playError();
                      setPlFeedback("3 blocks is shorter than 5 blocks. Try again!");
                      say("Try again!");
                    }}
                    className="py-3 rounded-2xl bg-pink-100 text-pink-900 font-black text-sm cursor-pointer"
                  >
                    Crayon (3 blocks)
                  </button>
                  <button
                    onClick={() => {
                      playSuccess();
                      setPlHighlight("p");
                      setPlFeedback("Yes! 5 blocks is longer than 3 blocks!");
                      say("Yes! The pencil is longer!");
                    }}
                    className="py-3 rounded-2xl bg-amber-100 text-amber-900 font-black text-sm cursor-pointer"
                  >
                    Pencil (5 blocks)
                  </button>
                </div>
              </>
            )}

            {plFeedback && (
              <div className="text-center font-black text-sm sm:text-base text-sky-800 bg-sky-50 py-2.5 px-4 rounded-2xl">
                {plFeedback}
              </div>
            )}

            <div className="flex justify-end pt-2">
              <button
                onClick={() => {
                  playClick();
                  setPtIdx(0);
                  setPtBlocks(0);
                  setPtSolved(false);
                  setPtHighlight(null);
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
        {section === "playtime" && currentGame && (
          <motion.div
            key={currentGame.id}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white rounded-3xl border border-slate-200 shadow-sm p-4 sm:p-6 space-y-4"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="px-3 py-1 rounded-full bg-amber-100 text-amber-800 font-black text-xs">
                Game {ptIdx + 1} of {PLAYTIME_GAMES.length}
              </span>
              <button
                onClick={() => say(currentGame.voice)}
                className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-black text-xs flex items-center gap-1.5 cursor-pointer"
              >
                <Volume2 className="w-3.5 h-3.5" />
                <span>Hear Again</span>
              </button>
            </div>

            <h3 className="text-lg sm:text-xl font-black text-slate-900 text-center">
              {currentGame.title}
            </h3>

            <NurseryGuidanceBanner
              kind={currentGame.mode === "measure" ? "tap" : "select"}
              instruction={
                currentGame.mode === "measure"
                  ? "Tap '+ Snap 1 Unit Block' until the blocks match the object's length!"
                  : "Tap the correct object in 3D or choose its button below!"
              }
              onReplayVoice={() => say(currentGame.voice)}
            />

            <Measurement3DCanvas
              rows={
                currentGame.mode === "measure"
                  ? [{ ...currentGame.rows[0], blocksCount: ptBlocks }]
                  : currentGame.rows
              }
              highlightedId={ptHighlight}
              onSelectRow={currentGame.mode === "compare" ? handlePtCompare : undefined}
            />

            {currentGame.mode === "compare" && currentGame.choiceLabels ? (
              <div className="grid grid-cols-2 gap-3 max-w-md mx-auto">
                {currentGame.choiceLabels.map((c) => (
                  <button
                    key={c.id}
                    disabled={ptSolved}
                    onClick={() => handlePtCompare(c.id)}
                    className={`py-3.5 px-3 rounded-2xl font-black text-sm transition-all cursor-pointer border-2 ${
                      ptHighlight === c.id
                        ? "bg-emerald-500 text-white border-emerald-600"
                        : "bg-sky-50 hover:bg-sky-100 text-sky-900 border-sky-200"
                    }`}
                  >
                    {c.label}
                  </button>
                ))}
              </div>
            ) : (
              <div className="flex justify-center">
                {!ptSolved && (
                  <button
                    onClick={handlePtPlaceBlock}
                    className="px-7 py-3.5 rounded-2xl bg-sky-600 hover:bg-sky-700 text-white font-black text-base flex items-center gap-2 shadow-sm cursor-pointer"
                  >
                    <Plus className="w-5 h-5" />
                    <span>
                      Snap 1 Unit Block ({ptBlocks} / {currentGame.targetBlocks})
                    </span>
                  </button>
                )}
              </div>
            )}

            {ptFeedback && (
              <div className="text-center font-black text-sm sm:text-base text-sky-800 bg-sky-50 py-2.5 px-4 rounded-2xl">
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
                Master Measurer!
              </h2>
              <p className="text-slate-600 font-semibold mt-1">
                You completed all {PLAYTIME_GAMES.length} Measuring Pencils games!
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
                  className="px-6 py-3 rounded-2xl bg-sky-600 hover:bg-sky-700 text-white font-black text-sm flex items-center gap-2 shadow-sm cursor-pointer"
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
