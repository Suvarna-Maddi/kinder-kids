import React, { useEffect, useRef, useState, useCallback } from "react";
import * as THREE from "three";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  Volume2,
  VolumeX,
  Play,
  ChevronRight,
  RotateCcw,
  Trophy,
  Star,
  CheckCircle2,
  Train,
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

const SECTIONS: Array<{ id: SectionId; label: string }> = [
  { id: "discover", label: "1. Discover" },
  { id: "play_learn", label: "2. Play & Learn" },
  { id: "playtime", label: "3. Playtime" },
  { id: "my_stars", label: "4. My Stars" },
];

const CARRIAGE_COLORS = [
  "#ef4444", // 1 - red
  "#f97316", // 2 - orange
  "#eab308", // 3 - yellow
  "#22c55e", // 4 - green
  "#06b6d4", // 5 - cyan
  "#3b82f6", // 6 - blue
  "#6366f1", // 7 - indigo
  "#a855f7", // 8 - purple
  "#ec4899", // 9 - pink
  "#14b8a6", // 10 - teal
];

function makeNumberPlaqueTexture(text: string, bgColor: string, isMissing = false): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext("2d")!;

  // Rounded badge background
  ctx.fillStyle = isMissing ? "#fef3c7" : "#ffffff";
  ctx.fillRect(0, 0, 256, 256);

  // Colored border
  ctx.strokeStyle = isMissing ? "#f59e0b" : bgColor;
  ctx.lineWidth = 22;
  ctx.strokeRect(11, 11, 234, 234);

  // Crisp large number
  ctx.fillStyle = isMissing ? "#d97706" : "#0f172a";
  ctx.font = text.length > 1 ? "900 132px system-ui, -apple-system, sans-serif" : "900 156px system-ui, -apple-system, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(text, 128, 134);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function createLocomotive(): THREE.Group {
  const loco = new THREE.Group();

  // Chassis base
  const chassis = new THREE.Mesh(
    new THREE.BoxGeometry(2.3, 0.28, 1.15),
    new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.5, metalness: 0.4 })
  );
  chassis.position.set(0, 0.44, 0);
  chassis.castShadow = true;
  loco.add(chassis);

  // Boiler (front cylinder)
  const boiler = new THREE.Mesh(
    new THREE.CylinderGeometry(0.46, 0.46, 1.35, 24),
    new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.35, metalness: 0.25 })
  );
  boiler.rotation.z = Math.PI / 2;
  boiler.position.set(-0.32, 0.96, 0);
  boiler.castShadow = true;
  loco.add(boiler);

  // Brass boiler ring
  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(0.47, 0.045, 12, 24),
    new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.25, metalness: 0.7 })
  );
  ring.rotation.y = Math.PI / 2;
  ring.position.set(-0.98, 0.96, 0);
  loco.add(ring);

  // Headlight
  const headlight = new THREE.Mesh(
    new THREE.CylinderGeometry(0.14, 0.14, 0.12, 16),
    new THREE.MeshStandardMaterial({ color: 0xfef08a, emissive: 0xfacc15, emissiveIntensity: 0.7 })
  );
  headlight.rotation.z = Math.PI / 2;
  headlight.position.set(-1.02, 1.0, 0);
  loco.add(headlight);

  // Smokestack
  const stack = new THREE.Mesh(
    new THREE.CylinderGeometry(0.18, 0.12, 0.52, 16),
    new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.5, metalness: 0.4 })
  );
  stack.position.set(-0.72, 1.54, 0);
  stack.castShadow = true;
  loco.add(stack);

  // Cab (rear)
  const cab = new THREE.Mesh(
    new THREE.BoxGeometry(0.95, 1.15, 1.08),
    new THREE.MeshStandardMaterial({ color: 0x2563eb, roughness: 0.35, metalness: 0.15 })
  );
  cab.position.set(0.62, 1.12, 0);
  cab.castShadow = true;
  loco.add(cab);

  // Cab roof
  const roof = new THREE.Mesh(
    new THREE.BoxGeometry(1.12, 0.14, 1.22),
    new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.4 })
  );
  roof.position.set(0.62, 1.74, 0);
  roof.castShadow = true;
  loco.add(roof);

  // Cab window (front-facing side)
  const win = new THREE.Mesh(
    new THREE.PlaneGeometry(0.44, 0.42),
    new THREE.MeshStandardMaterial({ color: 0xbae6fd, roughness: 0.1, metalness: 0.2 })
  );
  win.position.set(0.62, 1.24, 0.55);
  loco.add(win);

  // Cowcatcher (front wedge)
  const cow = new THREE.Mesh(
    new THREE.ConeGeometry(0.42, 0.55, 4),
    new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.4, metalness: 0.3 })
  );
  cow.rotation.z = Math.PI / 2;
  cow.position.set(-1.28, 0.34, 0);
  loco.add(cow);

  // Wheels (4 pairs)
  const wheelMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.45, metalness: 0.5 });
  const hubMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.3, metalness: 0.6 });
  [-0.75, -0.1, 0.55].forEach((wx) => {
    [-0.58, 0.58].forEach((wz) => {
      const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.1, 20), wheelMat);
      wheel.rotation.x = Math.PI / 2;
      wheel.position.set(wx, 0.28, wz);
      wheel.castShadow = true;
      loco.add(wheel);

      const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.12, 12), hubMat);
      hub.rotation.x = Math.PI / 2;
      hub.position.set(wx, 0.28, wz);
      loco.add(hub);
    });
  });

  // Rear coupling bar
  const coupler = new THREE.Mesh(
    new THREE.BoxGeometry(0.35, 0.09, 0.14),
    new THREE.MeshStandardMaterial({ color: 0x475569, metalness: 0.7, roughness: 0.3 })
  );
  coupler.position.set(1.28, 0.44, 0);
  loco.add(coupler);

  return loco;
}

function createNumberCarriage(
  num: number | null,
  colorHex: string,
  isHighlighted: boolean
): THREE.Group {
  const car = new THREE.Group();
  const isMissing = num === null;
  const col = new THREE.Color(isMissing ? "#fbbf24" : colorHex);

  // Undercarriage
  const base = new THREE.Mesh(
    new THREE.BoxGeometry(1.72, 0.2, 1.05),
    new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.5, metalness: 0.4 })
  );
  base.position.set(0, 0.38, 0);
  base.castShadow = true;
  car.add(base);

  // Main carriage body
  const bodyMat = new THREE.MeshStandardMaterial({
    color: col,
    roughness: 0.32,
    metalness: 0.12,
    transparent: isMissing,
    opacity: isMissing ? 0.55 : 1,
    emissive: isHighlighted ? col : new THREE.Color(0x000000),
    emissiveIntensity: isHighlighted ? 0.32 : 0,
  });
  const body = new THREE.Mesh(new THREE.BoxGeometry(1.62, 1.08, 1.0), bodyMat);
  body.position.set(0, 1.02, 0);
  body.castShadow = true;
  car.add(body);

  // Top roof trim
  const roof = new THREE.Mesh(
    new THREE.BoxGeometry(1.72, 0.14, 1.1),
    new THREE.MeshStandardMaterial({
      color: isHighlighted ? 0xfef08a : 0xffffff,
      roughness: 0.35,
    })
  );
  roof.position.set(0, 1.6, 0);
  roof.castShadow = true;
  car.add(roof);

  // Large camera-facing number plaque on front (+Z) side
  const plaqueTex = makeNumberPlaqueTexture(isMissing ? "?" : String(num), colorHex, isMissing);
  const plaque = new THREE.Mesh(
    new THREE.PlaneGeometry(0.92, 0.92),
    new THREE.MeshBasicMaterial({ map: plaqueTex })
  );
  plaque.position.set(0, 1.02, 0.515);
  car.add(plaque);

  // Wheels
  const wheelMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.45, metalness: 0.5 });
  const hubMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.3, metalness: 0.6 });
  [-0.5, 0.5].forEach((wx) => {
    [-0.54, 0.54].forEach((wz) => {
      const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.09, 18), wheelMat);
      wheel.rotation.x = Math.PI / 2;
      wheel.position.set(wx, 0.24, wz);
      wheel.castShadow = true;
      car.add(wheel);

      const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.11, 10), hubMat);
      hub.rotation.x = Math.PI / 2;
      hub.position.set(wx, 0.24, wz);
      car.add(hub);
    });
  });

  // Coupling bars (left and right)
  const couplerMat = new THREE.MeshStandardMaterial({
    color: isHighlighted ? 0xfacc15 : 0x64748b,
    metalness: 0.6,
    roughness: 0.3,
  });
  [-0.95, 0.95].forEach((cx) => {
    const coupler = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.08, 0.12), couplerMat);
    coupler.position.set(cx, 0.38, 0);
    car.add(coupler);
  });

  return car;
}

// ---- 3D RAILWAY & NUMBER TRAIN CANVAS ----
const NumberTrain3DCanvas: React.FC<{
  carriages: Array<number | null>;
  highlightedIndex: number | null;
  focusIndex?: number | null;
  moving?: boolean;
  onTapCarriage?: (index: number, value: number | null) => void;
}> = ({ carriages, highlightedIndex, focusIndex = null, moving = false, onTapCarriage }) => {
  const mountRef = useRef<HTMLDivElement>(null);
  const stateRef = useRef({ highlightedIndex, focusIndex, moving, onTapCarriage });
  stateRef.current = { highlightedIndex, focusIndex, moving, onTapCarriage };

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const w = container.clientWidth || 720;
    const h = container.clientHeight || 340;
    const asp = w / h;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0xdbeafe);
    scene.fog = new THREE.Fog(0xdbeafe, 24, 52);

    const camera = new THREE.PerspectiveCamera(38, asp, 0.1, 100);
    const baseZ = carriages.length <= 5 ? (asp < 1.3 ? 11.2 : 9.4) : (asp < 1.3 ? 12.6 : 10.6);
    camera.position.set(0, 3.0, baseZ);
    camera.lookAt(0, 1.0, 0);

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(w, h);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(renderer.domElement);

    // Lighting
    const hemi = new THREE.HemisphereLight(0xffffff, 0x86efac, 0.85);
    scene.add(hemi);
    const sun = new THREE.DirectionalLight(0xfffbeb, 1.25);
    sun.position.set(8, 14, 10);
    sun.castShadow = true;
    sun.shadow.mapSize.set(1024, 1024);
    scene.add(sun);

    // Grass ground
    const ground = new THREE.Mesh(
      new THREE.PlaneGeometry(90, 40),
      new THREE.MeshStandardMaterial({ color: 0x86efac, roughness: 0.9 })
    );
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    scene.add(ground);

    // Gravel track bed
    const bed = new THREE.Mesh(
      new THREE.BoxGeometry(70, 0.08, 2.2),
      new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.95 })
    );
    bed.position.set(0, 0.04, 0);
    bed.receiveShadow = true;
    scene.add(bed);

    // Wooden sleepers
    const sleeperMat = new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.85 });
    for (let x = -30; x <= 30; x += 0.85) {
      const sleeper = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.08, 1.6), sleeperMat);
      sleeper.position.set(x, 0.08, 0);
      sleeper.receiveShadow = true;
      scene.add(sleeper);
    }

    // Twin steel rails
    const railMat = new THREE.MeshStandardMaterial({ color: 0x64748b, metalness: 0.8, roughness: 0.25 });
    [-0.55, 0.55].forEach((rz) => {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(70, 0.08, 0.08), railMat);
      rail.position.set(0, 0.14, rz);
      scene.add(rail);
    });

    // Background rolling hills & trees for a cheerful railway world
    const hillMat = new THREE.MeshStandardMaterial({ color: 0x4ade80, roughness: 0.9 });
    [-12, -4, 5, 14, 22].forEach((hx, i) => {
      const hill = new THREE.Mesh(new THREE.SphereGeometry(4.2 + (i % 2) * 1.4, 20, 14), hillMat);
      hill.scale.set(1.8, 0.65, 1.0);
      hill.position.set(hx, -0.4, -7.5 - (i % 2) * 2);
      scene.add(hill);
    });

    // Train Group
    const trainGroup = new THREE.Group();
    scene.add(trainGroup);

    const spacing = 2.02;
    const totalCarriages = carriages.length;
    const startX = -((totalCarriages * spacing) / 2) + 1.0;

    // Locomotive at front (leftmost)
    const loco = createLocomotive();
    loco.position.set(startX - 2.35, 0.14, 0);
    trainGroup.add(loco);

    // Steam puffs above smokestack
    const puffs: THREE.Mesh[] = [];
    const puffMat = new THREE.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: 0.78, roughness: 1 });
    for (let i = 0; i < 4; i++) {
      const puff = new THREE.Mesh(new THREE.SphereGeometry(0.18 + i * 0.05, 12, 12), puffMat);
      puff.position.set(startX - 3.05 + i * 0.32, 1.9 + i * 0.35, 0);
      trainGroup.add(puff);
      puffs.push(puff);
    }

    // Number Carriages
    const carGroups: Array<{ idx: number; val: number | null; group: THREE.Group; baseX: number }> = [];
    carriages.forEach((val, idx) => {
      const colorHex = val !== null ? CARRIAGE_COLORS[(val - 1) % CARRIAGE_COLORS.length] : "#f59e0b";
      const car = createNumberCarriage(val, colorHex, highlightedIndex === idx);
      const bx = startX + idx * spacing;
      car.position.set(bx, 0.14, 0);
      trainGroup.add(car);
      carGroups.push({ idx, val, group: car, baseX: bx });
    });

    // Raycaster for tapping carriages
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    const onPointerDown = (e: PointerEvent) => {
      if (!stateRef.current.onTapCarriage) return;
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      for (const item of carGroups) {
        if (raycaster.intersectObject(item.group, true).length > 0) {
          stateRef.current.onTapCarriage(item.idx, item.val);
          return;
        }
      }
    };
    renderer.domElement.addEventListener("pointerdown", onPointerDown);

    const onResize = () => {
      if (!container) return;
      const nw = container.clientWidth || 720;
      const nh = container.clientHeight || 340;
      camera.aspect = nw / nh;
      camera.updateProjectionMatrix();
      renderer.setSize(nw, nh);
    };
    window.addEventListener("resize", onResize);

    let raf = 0;
    const clock = new THREE.Clock();
    let currentCamX = 0;

    const animate = () => {
      raf = requestAnimationFrame(animate);
      const t = clock.getElapsedTime();

      // Gentle locomotive chug & steam puffs
      const chug = stateRef.current.moving ? Math.sin(t * 10) * 0.045 : Math.sin(t * 3) * 0.015;
      loco.position.y = 0.14 + Math.abs(chug);
      puffs.forEach((p, i) => {
        const phase = (t * 0.9 + i * 0.25) % 1;
        p.position.y = 1.9 + phase * 1.4;
        p.position.x = startX - 3.05 + phase * 1.3;
        p.scale.setScalar(0.6 + phase * 0.9);
      });

      // Highlighted carriage gentle bounce
      carGroups.forEach((c) => {
        const isHi = stateRef.current.highlightedIndex === c.idx;
        const targetY = isHi ? 0.34 + Math.sin(t * 6) * 0.08 : 0.14;
        c.group.position.y += (targetY - c.group.position.y) * 0.15;
        const targetScale = isHi ? 1.08 : 1.0;
        c.group.scale.lerp(new THREE.Vector3(targetScale, targetScale, targetScale), 0.15);
      });

      // Smoothly pan camera to focused carriage when train is long (1–10)
      let targetCamX = 0;
      const fIdx = stateRef.current.focusIndex;
      if (fIdx !== null && fIdx !== undefined && carGroups[fIdx]) {
        targetCamX = carGroups[fIdx].baseX;
      } else if (carriages.length > 5) {
        targetCamX = Math.sin(t * 0.25) * 4.5;
      }
      currentCamX += (targetCamX - currentCamX) * 0.06;
      camera.position.x = currentCamX;
      camera.lookAt(currentCamX, 1.05, 0);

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
  }, [carriages.join(","), highlightedIndex]);

  return (
    <div
      ref={mountRef}
      className="w-full h-[270px] sm:h-[330px] rounded-3xl overflow-hidden border-2 border-sky-200 shadow-inner bg-sky-100 cursor-pointer"
    />
  );
};

// ---- PLAY & LEARN ACTIVITIES (4 Distinct Activities: A, B, C, D) ----
type PlayLearnActivityId = "arrange" | "next" | "missing" | "before_after";

// ---- PLAYTIME GAMES (5 Distinct Short Games) ----
interface PlaytimeGame {
  id: string;
  type: "order_1_5" | "order_6_10" | "missing" | "before" | "after";
  title: string;
  voice: string;
  // For ordering games
  mixed?: number[];
  targetOrder?: number[];
  // For sequence/before/after games
  carriages?: Array<number | null>;
  missingIndex?: number;
  answer?: number;
  options?: number[];
}

const PLAYTIME_GAMES: PlaytimeGame[] = [
  {
    id: "pt-1-order-1-5",
    type: "order_1_5",
    title: "Put numbers 1 to 5 in order!",
    voice: "Let's put the mixed-up train carriages from 1 to 5 in the right order!",
    mixed: [4, 2, 5, 1, 3],
    targetOrder: [1, 2, 3, 4, 5],
  },
  {
    id: "pt-2-order-6-10",
    type: "order_6_10",
    title: "Put numbers 6 to 10 in order!",
    voice: "Now put the carriages from 6 to 10 in order!",
    mixed: [8, 6, 10, 7, 9],
    targetOrder: [6, 7, 8, 9, 10],
  },
  {
    id: "pt-3-missing",
    type: "missing",
    title: "Find the missing number!",
    voice: "Look at the train: 3, 4, missing, 6, 7. Which number is missing?",
    carriages: [3, 4, null, 6, 7],
    missingIndex: 2,
    answer: 5,
    options: [2, 5, 8],
  },
  {
    id: "pt-4-before",
    type: "before",
    title: "Which number comes BEFORE 6?",
    voice: "Look at number 6 on the train. Which number comes right before 6?",
    carriages: [null, 6, 7],
    missingIndex: 0,
    answer: 5,
    options: [4, 5, 8],
  },
  {
    id: "pt-5-after",
    type: "after",
    title: "Which number comes AFTER 8?",
    voice: "Look at number 8 on the train. Which number comes right after 8?",
    carriages: [7, 8, null],
    missingIndex: 2,
    answer: 9,
    options: [6, 9, 10],
  },
];

interface Props {
  chapter: ChapterDefinition;
  onBack: () => void;
  onCompleteChapter: (scorePct: number) => void;
  onNextChapter?: () => void;
}

export const NurseryCh4NumberTrainPlayer: React.FC<Props> = ({
  chapter,
  onBack,
  onCompleteChapter,
  onNextChapter,
}) => {
  const [section, setSection] = useState<SectionId>("discover");
  const [muted, setMuted] = useState(false);

  // ---- SECTION 1: DISCOVER (1–10 Number Train) ----
  const [discoverIndex, setDiscoverIndex] = useState<number | null>(0);
  const [isTrainPlaying, setIsTrainPlaying] = useState(false);
  const trainTimerRef = useRef<number | null>(null);

  // ---- SECTION 2: PLAY & LEARN (A, B, C, D) ----
  const [plActivity, setPlActivity] = useState<PlayLearnActivityId>("arrange");
  // Activity A: Arrange [3, 1, 4, 2] -> [1, 2, 3, 4]
  const [plArrangePlaced, setPlArrangePlaced] = useState<number[]>([]);
  const [plArrangeMixed] = useState<number[]>([3, 1, 4, 2]);
  // Activity B: What comes next? 1, 2, 3, ?
  const [plNextSolved, setPlNextSolved] = useState(false);
  // Activity C: Find missing number: 5, 6, ?, 8
  const [plMissingSolved, setPlMissingSolved] = useState(false);
  // Activity D: Before and After (step 0: before 5 -> 4, step 1: after 7 -> 8)
  const [plBAStep, setPlBAStep] = useState<0 | 1>(0);
  const [plBASolved, setPlBASolved] = useState(false);
  const [plFeedback, setPlFeedback] = useState<string>("");

  // ---- SECTION 3: PLAYTIME (5 Games) ----
  const [ptIndex, setPtIndex] = useState(0);
  const [ptPlaced, setPtPlaced] = useState<number[]>([]);
  const [ptSolved, setPtSolved] = useState(false);
  const [ptFeedback, setPtFeedback] = useState("");
  const [ptCorrectFirstTry, setPtCorrectFirstTry] = useState(0);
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

  // Cleanup timers & speech on unmount
  useEffect(() => {
    return () => {
      cancelSpeech();
      if (trainTimerRef.current) window.clearInterval(trainTimerRef.current);
    };
  }, []);

  // Section intro voice
  useEffect(() => {
    if (trainTimerRef.current) {
      window.clearInterval(trainTimerRef.current);
      trainTimerRef.current = null;
      setIsTrainPlaying(false);
    }
    if (section === "discover") {
      say("Let's help the number train! First comes 1, then 2, then 3! Tap Play to watch numbers 1 to 10 in order.");
    } else if (section === "play_learn") {
      if (plActivity === "arrange") {
        say("Let's arrange the mixed-up train carriages in order! Start with number 1.");
      }
    } else if (section === "playtime") {
      const g = PLAYTIME_GAMES[ptIndex];
      if (g) say(g.voice);
    } else if (section === "my_stars") {
      announceMyStars(earnedStars, chapter.title, muted);
    }
  }, [section]);

  // ---- DISCOVER: Play 1–10 Number Train Sequence ----
  const startDiscoverTrain = () => {
    playClick();
    if (trainTimerRef.current) window.clearInterval(trainTimerRef.current);
    setIsTrainPlaying(true);
    let step = 0;
    setDiscoverIndex(0);
    say("First comes 1!");

    trainTimerRef.current = window.setInterval(() => {
      step += 1;
      if (step >= 10) {
        if (trainTimerRef.current) window.clearInterval(trainTimerRef.current);
        trainTimerRef.current = null;
        setIsTrainPlaying(false);
        playSuccess();
        say("Great job! All ten carriages are lined up from 1 to 10!");
        return;
      }
      setDiscoverIndex(step);
      playPop();
      say(`Then ${step + 1}!`);
    }, 1550);
  };

  const handleTapDiscoverCarriage = (idx: number) => {
    playPop();
    setDiscoverIndex(idx);
    const n = idx + 1;
    if (n === 1) say("Number 1! First carriage on the train.");
    else if (n === 10) say("Number 10! The last carriage after 9.");
    else say(`Number ${n}! It comes after ${n - 1} and before ${n + 1}.`);
  };

  // ---- PLAY & LEARN HANDLERS ----
  const switchPlActivity = (act: PlayLearnActivityId) => {
    playClick();
    setPlActivity(act);
    setPlFeedback("");
    if (act === "arrange") {
      setPlArrangePlaced([]);
      say("Drag or tap the carriages in order from 1 to 4!");
    } else if (act === "next") {
      setPlNextSolved(false);
      say("Look at the train: 1, 2, 3. What comes next?");
    } else if (act === "missing") {
      setPlMissingSolved(false);
      say("One carriage is missing! 5, 6, missing, 8. Which number is missing?");
    } else if (act === "before_after") {
      setPlBAStep(0);
      setPlBASolved(false);
      say("Which number comes right before 5?");
    }
  };

  const handlePlArrangePick = (num: number) => {
    const expected = plArrangePlaced.length + 1;
    if (num === expected) {
      playPop();
      const next = [...plArrangePlaced, num];
      setPlArrangePlaced(next);
      if (next.length === 4) {
        playSuccess();
        setPlFeedback("Awesome! The train is connected: 1, 2, 3, 4!");
        say("Awesome! 1, 2, 3, 4 are connected in the right order!");
      } else {
        setPlFeedback(`Great! ${num} is connected! What comes next?`);
        say(`Great! Number ${num}! Now find ${expected + 1}.`);
      }
    } else {
      playError();
      setPlFeedback(`Try again! We need number ${expected} next.`);
      say(`Try again! Which carriage has number ${expected}?`);
    }
  };

  const handlePlNextPick = (num: number) => {
    if (num === 4) {
      playSuccess();
      setPlNextSolved(true);
      setPlFeedback("Correct! 4 comes right after 3!");
      say("Correct! 1, 2, 3, 4! Number 4 comes next!");
    } else {
      playError();
      setPlFeedback("Count from 1: one, two, three... what comes next?");
      say("Count from 1: one, two, three. Try again!");
    }
  };

  const handlePlMissingPick = (num: number) => {
    if (num === 7) {
      playSuccess();
      setPlMissingSolved(true);
      setPlFeedback("Spot on! 7 fits between 6 and 8!");
      say("Spot on! 5, 6, 7, 8! Number 7 was missing!");
    } else {
      playError();
      setPlFeedback("Look between 6 and 8. Try again!");
      say("Look between 6 and 8. Which number goes there?");
    }
  };

  const handlePlBAPick = (num: number) => {
    const target = plBAStep === 0 ? 4 : 8;
    if (num === target) {
      playSuccess();
      setPlBASolved(true);
      if (plBAStep === 0) {
        setPlFeedback("Yes! 4 comes right before 5!");
        say("Yes! 4 comes right before 5!");
      } else {
        setPlFeedback("Yes! 8 comes right after 7!");
        say("Yes! 8 comes right after 7!");
      }
    } else {
      playError();
      setPlFeedback(plBAStep === 0 ? "Count up to 5 to hear what comes right before it!" : "Count from 7: seven... what comes next?");
      say("Try again! You can do it.");
    }
  };

  // ---- PLAYTIME HANDLERS ----
  const currentGame = PLAYTIME_GAMES[ptIndex];

  const finishPlaytimeQuestion = (correctFirst: boolean) => {
    const durationMs = Date.now() - ptStartTime;
    logActivityAttempt({
      chapterId: chapter.id,
      conceptId: "number-sequence-1-10",
      activityId: currentGame.id,
      stage: "quiz",
      correct: correctFirst,
      attempts: correctFirst ? 1 : 2,
      hintsUsed: 0,
      timeSpentMs: durationMs,
    });
    if (correctFirst) setPtCorrectFirstTry((c) => c + 1);
    setPtSolved(true);
  };

  const handlePtOrderPick = (num: number) => {
    if (ptSolved || !currentGame.targetOrder) return;
    const expected = currentGame.targetOrder[ptPlaced.length];
    if (num === expected) {
      playPop();
      const next = [...ptPlaced, num];
      setPtPlaced(next);
      if (next.length === currentGame.targetOrder.length) {
        playSuccess();
        setPtFeedback(`Perfect! ${currentGame.targetOrder.join(", ")} are in order!`);
        say(`Perfect! You put all the carriages in order!`);
        finishPlaytimeQuestion(!ptHadMistake);
      } else {
        setPtFeedback(`Nice! ${num} is on the track! Find ${currentGame.targetOrder[next.length]} next.`);
        say(`Number ${num}!`);
      }
    } else {
      playError();
      setPtHadMistake(true);
      setPtFeedback(`Almost! Look for number ${expected} next.`);
      say(`Try again! Find number ${expected}.`);
    }
  };

  const handlePtChoicePick = (num: number) => {
    if (ptSolved || currentGame.answer === undefined) return;
    if (num === currentGame.answer) {
      playSuccess();
      setPtFeedback(`Great job! Number ${num} completes the train!`);
      say(`Great job! Number ${num} is right!`);
      finishPlaytimeQuestion(!ptHadMistake);
    } else {
      playError();
      setPtHadMistake(true);
      setPtFeedback("Not that carriage! Try another number.");
      say("Try another number!");
    }
  };

  const handleNextPlaytime = () => {
    playClick();
    if (ptIndex + 1 < PLAYTIME_GAMES.length) {
      const nextIdx = ptIndex + 1;
      setPtIndex(nextIdx);
      setPtPlaced([]);
      setPtSolved(false);
      setPtFeedback("");
      setPtHadMistake(false);
      setPtStartTime(Date.now());
      say(PLAYTIME_GAMES[nextIdx].voice);
    } else {
      const scorePct = Math.round((ptCorrectFirstTry / PLAYTIME_GAMES.length) * 100);
      const stars = scorePct >= 90 ? 5 : scorePct >= 75 ? 4 : scorePct >= 55 ? 3 : scorePct >= 35 ? 2 : 1;
      setEarnedStars(stars);
      recordAssessmentCompletion(
        chapter.id,
        "number-sequence-1-10",
        ptCorrectFirstTry,
        PLAYTIME_GAMES.length,
        stars
      );
      onCompleteChapter(scorePct);
      setSection("my_stars");
    }
  };

  const handleReplayChapter = () => {
    playClick();
    setDiscoverIndex(0);
    setPlActivity("arrange");
    setPlArrangePlaced([]);
    setPlNextSolved(false);
    setPlMissingSolved(false);
    setPlBAStep(0);
    setPlBASolved(false);
    setPlFeedback("");
    setPtIndex(0);
    setPtPlaced([]);
    setPtSolved(false);
    setPtFeedback("");
    setPtCorrectFirstTry(0);
    setPtHadMistake(false);
    setPtStartTime(Date.now());
    setSection("discover");
  };

  // Compute carriages for Play & Learn 3D Train
  const getPlCarriages = (): { list: Array<number | null>; highlight: number | null } => {
    if (plActivity === "arrange") {
      const slots: Array<number | null> = [0, 1, 2, 3].map((i) => plArrangePlaced[i] ?? null);
      return { list: slots, highlight: plArrangePlaced.length < 4 ? plArrangePlaced.length : null };
    }
    if (plActivity === "next") {
      return { list: [1, 2, 3, plNextSolved ? 4 : null], highlight: 3 };
    }
    if (plActivity === "missing") {
      return { list: [5, 6, plMissingSolved ? 7 : null, 8], highlight: 2 };
    }
    if (plBAStep === 0) {
      return { list: [plBASolved ? 4 : null, 5, 6], highlight: 0 };
    }
    return { list: [6, 7, plBASolved ? 8 : null], highlight: 2 };
  };

  // Compute carriages for Playtime 3D Train
  const getPtCarriages = (): { list: Array<number | null>; highlight: number | null } => {
    if (currentGame.type === "order_1_5" || currentGame.type === "order_6_10") {
      const len = currentGame.targetOrder?.length || 5;
      const slots: Array<number | null> = Array.from({ length: len }, (_, i) => ptPlaced[i] ?? null);
      return { list: slots, highlight: ptPlaced.length < len ? ptPlaced.length : null };
    }
    const base = [...(currentGame.carriages || [])];
    if (ptSolved && currentGame.missingIndex !== undefined && currentGame.answer !== undefined) {
      base[currentGame.missingIndex] = currentGame.answer;
    }
    return { list: base, highlight: currentGame.missingIndex ?? null };
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-sky-50 via-white to-indigo-50/40 pb-16">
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
              <Train className="w-3.5 h-3.5" />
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
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-xl sm:text-2xl font-black text-slate-900">
                  The 3D Number Train (1 to 10)
                </h2>
                <p className="text-sm text-slate-600 font-semibold">
                  Watch the train carriages line up in order from 1 to 10! Tap any carriage to hear its number.
                </p>
              </div>
              <button
                onClick={startDiscoverTrain}
                className="px-4 py-2.5 rounded-2xl bg-emerald-500 hover:bg-emerald-600 text-white font-black text-sm flex items-center gap-2 shadow-sm cursor-pointer"
              >
                <Play className="w-4 h-4 fill-current" />
                <span>{isTrainPlaying ? "Playing Train..." : "Play Train 1–10"}</span>
              </button>
            </div>

            <NumberTrain3DCanvas
              carriages={[1, 2, 3, 4, 5, 6, 7, 8, 9, 10]}
              highlightedIndex={discoverIndex}
              focusIndex={discoverIndex}
              moving={isTrainPlaying}
              onTapCarriage={(idx) => handleTapDiscoverCarriage(idx)}
            />

            <NurseryGuidanceBanner
              kind="tap"
              instruction="Tap 'Play Train 1–10' to watch the train, or tap any number button below to hear its place!"
              onReplayVoice={() =>
                say("Tap Play Train to watch numbers 1 to 10 in order, or tap any number below!")
              }
            />

            {/* Tap any number 1-10 to inspect its carriage */}
            <div className="grid grid-cols-5 sm:grid-cols-10 gap-2">
              {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((num, idx) => {
                const active = discoverIndex === idx;
                return (
                  <button
                    key={num}
                    onClick={() => handleTapDiscoverCarriage(idx)}
                    style={{ backgroundColor: active ? CARRIAGE_COLORS[idx] : undefined }}
                    className={`py-2.5 rounded-2xl font-black text-lg transition-all cursor-pointer border-2 ${
                      active
                        ? "text-white border-slate-900 scale-105 shadow-md"
                        : "bg-slate-50 text-slate-800 border-slate-200 hover:bg-slate-100"
                    }`}
                  >
                    {num}
                  </button>
                );
              })}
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
            {/* Activity Switcher (A, B, C, D) */}
            <NurseryGuidanceBanner
              kind={plActivity === "arrange" ? "drag" : "select"}
              instruction={
                plActivity === "arrange"
                  ? "Drag or tap the mixed-up number carriages in order from 1 to 4!"
                  : plActivity === "next"
                  ? "Touch the number that comes next on the train!"
                  : plActivity === "missing"
                  ? "Touch the missing number that fits in the gap!"
                  : "Touch the number that comes before or after!"
              }
              onReplayVoice={() =>
                say(
                  plActivity === "arrange"
                    ? "Drag or tap the carriages in order from 1 to 4!"
                    : "Touch the correct number below!"
                )
              }
            />
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {(
                [
                  { id: "arrange", label: "A. Arrange Train" },
                  { id: "next", label: "B. What's Next?" },
                  { id: "missing", label: "C. Missing Number" },
                  { id: "before_after", label: "D. Before & After" },
                ] as Array<{ id: PlayLearnActivityId; label: string }>
              ).map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => switchPlActivity(tab.id)}
                  className={`py-2.5 px-3 rounded-2xl font-black text-xs transition-all cursor-pointer border-2 ${
                    plActivity === tab.id
                      ? "bg-amber-400 border-amber-500 text-slate-950 shadow-sm"
                      : "bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {/* 3D Railway Stage */}
            {(() => {
              const { list, highlight } = getPlCarriages();
              return (
                <NumberTrain3DCanvas
                  carriages={list}
                  highlightedIndex={highlight}
                  moving={
                    (plActivity === "arrange" && plArrangePlaced.length === 4) ||
                    (plActivity === "next" && plNextSolved) ||
                    (plActivity === "missing" && plMissingSolved) ||
                    (plActivity === "before_after" && plBASolved)
                  }
                />
              );
            })()}

            {/* Activity A: Arrange mixed-up carriages */}
            {plActivity === "arrange" && (
              <div className="space-y-3 text-center">
                <p className="text-base sm:text-lg font-black text-slate-900">
                  Drag or tap the mixed-up carriages in order (1 → 2 → 3 → 4)!
                </p>
                <div
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={(e) => {
                    e.preventDefault();
                    const n = Number(e.dataTransfer.getData("text/plain"));
                    if (!Number.isNaN(n)) handlePlArrangePick(n);
                  }}
                  className="flex items-center justify-center gap-3 flex-wrap p-3 rounded-2xl bg-sky-50 border-2 border-dashed border-sky-300"
                >
                  {[0, 1, 2, 3].map((slotIdx) => {
                    const placed = plArrangePlaced[slotIdx];
                    return (
                      <div
                        key={slotIdx}
                        className={`w-16 h-16 rounded-2xl flex items-center justify-center font-black text-2xl border-2 ${
                          placed
                            ? "bg-emerald-500 text-white border-emerald-600 shadow-sm"
                            : "bg-white text-slate-400 border-slate-300"
                        }`}
                      >
                        {placed ?? "?"}
                      </div>
                    );
                  })}
                </div>
                <div className="flex items-center justify-center gap-3 flex-wrap">
                  {plArrangeMixed.map((num) => {
                    const used = plArrangePlaced.includes(num);
                    return (
                      <button
                        key={num}
                        disabled={used}
                        draggable={!used}
                        onDragStart={(e) => e.dataTransfer.setData("text/plain", String(num))}
                        onClick={() => handlePlArrangePick(num)}
                        style={{ backgroundColor: used ? undefined : CARRIAGE_COLORS[num - 1] }}
                        className={`w-16 h-16 rounded-2xl font-black text-2xl transition-all cursor-pointer shadow-sm ${
                          used
                            ? "bg-slate-200 text-slate-400 opacity-40 cursor-not-allowed"
                            : "text-white hover:scale-105 active:scale-95"
                        }`}
                      >
                        {num}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Activity B: What Comes Next? */}
            {plActivity === "next" && (
              <div className="space-y-3 text-center">
                <p className="text-base sm:text-lg font-black text-slate-900">
                  1, 2, 3, ___ — What comes next?
                </p>
                <div className="flex items-center justify-center gap-4">
                  {[2, 4, 6].map((opt) => (
                    <button
                      key={opt}
                      onClick={() => handlePlNextPick(opt)}
                      style={{ backgroundColor: CARRIAGE_COLORS[opt - 1] }}
                      className="w-20 h-20 rounded-2xl text-white font-black text-3xl shadow-md hover:scale-105 active:scale-95 transition-transform cursor-pointer"
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Activity C: Find the Missing Number */}
            {plActivity === "missing" && (
              <div className="space-y-3 text-center">
                <p className="text-base sm:text-lg font-black text-slate-900">
                  5, 6, ___, 8 — Which number is missing?
                </p>
                <div className="flex items-center justify-center gap-4">
                  {[4, 7, 9].map((opt) => (
                    <button
                      key={opt}
                      onClick={() => handlePlMissingPick(opt)}
                      style={{ backgroundColor: CARRIAGE_COLORS[opt - 1] }}
                      className="w-20 h-20 rounded-2xl text-white font-black text-3xl shadow-md hover:scale-105 active:scale-95 transition-transform cursor-pointer"
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Activity D: Before and After */}
            {plActivity === "before_after" && (
              <div className="space-y-3 text-center">
                <p className="text-base sm:text-lg font-black text-slate-900">
                  {plBAStep === 0
                    ? "Which number comes BEFORE 5?"
                    : "Which number comes AFTER 7?"}
                </p>
                <div className="flex items-center justify-center gap-4">
                  {(plBAStep === 0 ? [3, 4, 7] : [5, 8, 10]).map((opt) => (
                    <button
                      key={opt}
                      onClick={() => handlePlBAPick(opt)}
                      style={{ backgroundColor: CARRIAGE_COLORS[opt - 1] }}
                      className="w-20 h-20 rounded-2xl text-white font-black text-3xl shadow-md hover:scale-105 active:scale-95 transition-transform cursor-pointer"
                    >
                      {opt}
                    </button>
                  ))}
                </div>
                {plBASolved && plBAStep === 0 && (
                  <button
                    onClick={() => {
                      playClick();
                      setPlBAStep(1);
                      setPlBASolved(false);
                      setPlFeedback("");
                      say("Now, which number comes right after 7?");
                    }}
                    className="px-5 py-2 rounded-2xl bg-indigo-600 text-white font-black text-sm cursor-pointer"
                  >
                    Try After 7 →
                  </button>
                )}
              </div>
            )}

            {plFeedback && (
              <div className="text-center font-black text-sm sm:text-base text-indigo-700 bg-indigo-50 py-2.5 px-4 rounded-2xl">
                {plFeedback}
              </div>
            )}

            <div className="flex justify-end pt-2">
              <button
                onClick={() => {
                  playClick();
                  setPtIndex(0);
                  setPtPlaced([]);
                  setPtSolved(false);
                  setPtFeedback("");
                  setPtCorrectFirstTry(0);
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
                Game {ptIndex + 1} of {PLAYTIME_GAMES.length}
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
              kind={
                currentGame.type === "order_1_5" || currentGame.type === "order_6_10"
                  ? "drag"
                  : "select"
              }
              instruction={
                currentGame.type === "order_1_5" || currentGame.type === "order_6_10"
                  ? "Drag or tap the number carriages in order from smallest to biggest!"
                  : "Touch the correct number button below!"
              }
              onReplayVoice={() => say(currentGame.voice)}
            />

            {(() => {
              const { list, highlight } = getPtCarriages();
              return (
                <NumberTrain3DCanvas
                  carriages={list}
                  highlightedIndex={highlight}
                  moving={ptSolved}
                />
              );
            })()}

            {/* Ordering Games (1-5 and 6-10) */}
            {(currentGame.type === "order_1_5" || currentGame.type === "order_6_10") &&
              currentGame.mixed && (
                <div className="space-y-3">
                  <div
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={(e) => {
                      e.preventDefault();
                      const n = Number(e.dataTransfer.getData("text/plain"));
                      if (!Number.isNaN(n)) handlePtOrderPick(n);
                    }}
                    className="flex items-center justify-center gap-2 sm:gap-3 flex-wrap p-3 rounded-2xl bg-sky-50 border-2 border-dashed border-sky-300"
                  >
                    {currentGame.targetOrder?.map((_, idx) => {
                      const placed = ptPlaced[idx];
                      return (
                        <div
                          key={idx}
                          className={`w-14 h-14 sm:w-16 sm:h-16 rounded-2xl flex items-center justify-center font-black text-2xl border-2 ${
                            placed
                              ? "bg-emerald-500 text-white border-emerald-600"
                              : "bg-white text-slate-400 border-slate-300"
                          }`}
                        >
                          {placed ?? "?"}
                        </div>
                      );
                    })}
                  </div>
                  <div className="flex items-center justify-center gap-2.5 sm:gap-3 flex-wrap">
                    {currentGame.mixed.map((num) => {
                      const used = ptPlaced.includes(num);
                      return (
                        <button
                          key={num}
                          disabled={used || ptSolved}
                          draggable={!used && !ptSolved}
                          onDragStart={(e) => e.dataTransfer.setData("text/plain", String(num))}
                          onClick={() => handlePtOrderPick(num)}
                          style={{ backgroundColor: used ? undefined : CARRIAGE_COLORS[num - 1] }}
                          className={`w-14 h-14 sm:w-16 sm:h-16 rounded-2xl font-black text-2xl transition-all cursor-pointer shadow-sm ${
                            used
                              ? "bg-slate-200 text-slate-400 opacity-40 cursor-not-allowed"
                              : "text-white hover:scale-105 active:scale-95"
                          }`}
                        >
                          {num}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

            {/* Missing / Before / After Choice Games */}
            {currentGame.options && (
              <div className="flex items-center justify-center gap-4">
                {currentGame.options.map((opt) => (
                  <button
                    key={opt}
                    disabled={ptSolved}
                    onClick={() => handlePtChoicePick(opt)}
                    style={{ backgroundColor: CARRIAGE_COLORS[opt - 1] }}
                    className="w-20 h-20 rounded-2xl text-white font-black text-3xl shadow-md hover:scale-105 active:scale-95 transition-transform cursor-pointer disabled:opacity-60"
                  >
                    {opt}
                  </button>
                ))}
              </div>
            )}

            {ptFeedback && (
              <div className="text-center font-black text-sm sm:text-base text-indigo-700 bg-indigo-50 py-2.5 px-4 rounded-2xl">
                {ptFeedback}
              </div>
            )}

            {ptSolved && (
              <div className="flex justify-center pt-1">
                <button
                  onClick={handleNextPlaytime}
                  className="px-7 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-black text-base flex items-center gap-2 shadow-md cursor-pointer"
                >
                  <span>
                    {ptIndex + 1 < PLAYTIME_GAMES.length ? "Next Game" : "See My Stars"}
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
                Number Train Champion!
              </h2>
              <p className="text-slate-600 font-semibold mt-1">
                You completed all {PLAYTIME_GAMES.length} Number Order games from 1 to 10!
              </p>
            </div>

            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-emerald-50 text-emerald-700 font-black text-sm">
              <CheckCircle2 className="w-4 h-4" />
              <span>5 / 5 Activities Completed</span>
            </div>

            <div className="flex items-center justify-center gap-3 flex-wrap pt-2">
              <button
                onClick={handleReplayChapter}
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
