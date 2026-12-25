import React, { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import {
  RotateCcw,
  CheckCircle2,
  XCircle,
  Recycle,
  Sparkles,
  Award,
  Play,
  Pause,
} from "lucide-react";
import { sounds } from "../../../utils/soundEffects";

interface WasteSortingExperimentProps {
  onStepComplete?: () => void;
  onComplete?: () => void;
}

type BinCategory = "blue" | "green" | "yellow";
type Difficulty = "beginner" | "intermediate" | "advanced";

interface WasteItemDef {
  id: string;
  name: string;
  material: string;
  shape:
    | "pet-bottle"
    | "soda-can"
    | "milk-jug"
    | "glass-bottle"
    | "banana-peel"
    | "apple-core"
    | "orange-peel"
    | "veg-leaves"
    | "newspaper"
    | "cardboard-box"
    | "notebook-paper"
    | "flat-cardboard";
  correctBin: BinCategory;
  reason: string;
  outcome: string;
  impact: string;
}

const WASTE_CATALOG: WasteItemDef[] = [
  {
    id: "pet-bottle",
    name: "PET Plastic Water Bottle",
    material: "Polyethylene Terephthalate (PET #1)",
    shape: "pet-bottle",
    correctBin: "blue",
    reason: "Clean PET plastic bottles are dry recyclables sorted into the Blue Bin.",
    outcome: "Shredded into flakes and remade into new bottles or polyester fiber.",
    impact: "Takes 450+ years to degrade in landfills and pollutes oceans as microplastics.",
  },
  {
    id: "banana-peel",
    name: "Banana Peel",
    material: "Biodegradable Organic Fruit Matter",
    shape: "banana-peel",
    correctBin: "green",
    reason: "Fruit peels decompose naturally and belong in the Green Organic Bin.",
    outcome: "Composted into potassium-rich organic fertilizer for soil and gardens.",
    impact: "In sealed landfills, food waste produces methane—a potent greenhouse gas.",
  },
  {
    id: "newspaper",
    name: "Folded Newspaper",
    material: "Newsprint Cellulose Paper",
    shape: "newspaper",
    correctBin: "yellow",
    reason: "Clean, dry newsprint belongs in the Yellow Paper & Cardboard Bin.",
    outcome: "De-inked and pulped into fresh recycled paper, saving mature trees.",
    impact: "Recycling 1 ton of paper saves ~17 trees and 26,000 liters of water.",
  },
  {
    id: "soda-can",
    name: "Aluminium Soft Drink Can",
    material: "Recyclable Aluminium Alloy",
    shape: "soda-can",
    correctBin: "blue",
    reason: "Aluminium cans are 100% infinitely recyclable in the Blue Dry Recyclables Bin.",
    outcome: "Melted and rolled into new cans in as little as 60 days.",
    impact: "Recycling aluminium saves 95% of the energy needed to mine raw bauxite ore.",
  },
  {
    id: "apple-core",
    name: "Apple Core",
    material: "Organic Food Waste",
    shape: "apple-core",
    correctBin: "green",
    reason: "Fruit cores are compostable organic matter for the Green Bin.",
    outcome: "Broken down by microbes into rich humus compost within weeks.",
    impact: "Keeps wet organic waste from contaminating dry paper and plastic recyclables.",
  },
  {
    id: "cardboard-box",
    name: "Corrugated Cardboard Box",
    material: "Corrugated Kraft Fiberboard",
    shape: "cardboard-box",
    correctBin: "yellow",
    reason: "Clean cardboard boxes belong in the Yellow Paper & Cardboard Bin.",
    outcome: "Repulped into new shipping cartons and eco-friendly packaging.",
    impact: "Reduces deforestation and lowers industrial water & energy consumption.",
  },
  {
    id: "glass-bottle",
    name: "Green Glass Bottle",
    material: "Silica Soda-Lime Glass",
    shape: "glass-bottle",
    correctBin: "blue",
    reason: "Glass bottles are dry recyclables sorted into the Blue Bin.",
    outcome: "Crushed into cullet and melted into new glass bottles with zero quality loss.",
    impact: "Glass never biodegrades in landfills, but recycles endlessly.",
  },
  {
    id: "orange-peel",
    name: "Orange Peel & Rind",
    material: "Organic Citrus Peel",
    shape: "orange-peel",
    correctBin: "green",
    reason: "Citrus peels are biodegradable plant matter for the Green Organic Bin.",
    outcome: "Composted into natural soil conditioner and organic mulch.",
    impact: "Diverting food scraps reduces landfill volume and methane emissions.",
  },
  {
    id: "notebook-paper",
    name: "Lined Notebook Paper",
    material: "Bleached Wood-Pulp Paper",
    shape: "notebook-paper",
    correctBin: "yellow",
    reason: "Clean notebook sheets belong in the Yellow Paper & Cardboard Bin.",
    outcome: "Recycled into notebooks, office paper, and tissue products.",
    impact: "Saves forest habitats and cuts paper mill carbon emissions.",
  },
  {
    id: "milk-jug",
    name: "Plastic Milk Bottle (HDPE)",
    material: "High-Density Polyethylene (HDPE #2)",
    shape: "milk-jug",
    correctBin: "blue",
    reason: "Rinsed HDPE plastic jugs are high-value dry recyclables for the Blue Bin.",
    outcome: "Recycled into durable plastic lumber, pipes, and new containers.",
    impact: "Prevents persistent plastic waste from accumulating in waterways.",
  },
  {
    id: "veg-leaves",
    name: "Vegetable Leaves & Scraps",
    material: "Biodegradable Plant Greens",
    shape: "veg-leaves",
    correctBin: "green",
    reason: "Vegetable trimmings are organic matter for the Green Compost Bin.",
    outcome: "Adds nitrogen to compost piles, creating fertile agricultural soil.",
    impact: "Closes the natural nutrient loop instead of wasting valuable organic matter.",
  },
  {
    id: "flat-cardboard",
    name: "Flattened Cardboard Carton",
    material: "Pressed Cardboard Packaging",
    shape: "flat-cardboard",
    correctBin: "yellow",
    reason: "Flattened clean packaging belongs in the Yellow Paper & Cardboard Bin.",
    outcome: "Baled and recycled efficiently into fresh packaging board.",
    impact: "Flattening boxes saves collection truck space and fuel emissions.",
  },
];

const BINS: { id: BinCategory; label: string; sub: string; hex: number; cssHex: string; btn: string; x: number }[] = [
  { id: "blue", label: "BLUE BIN", sub: "Dry Recyclables", hex: 0x1d4ed8, cssHex: "#1d4ed8", btn: "bg-blue-600 hover:bg-blue-700", x: -2.6 },
  { id: "green", label: "GREEN BIN", sub: "Organic Waste", hex: 0x15803d, cssHex: "#15803d", btn: "bg-emerald-600 hover:bg-emerald-700", x: 0 },
  { id: "yellow", label: "YELLOW BIN", sub: "Paper & Cardboard", hex: 0xca8a04, cssHex: "#ca8a04", btn: "bg-amber-500 hover:bg-amber-600 text-slate-950", x: 2.6 },
];

// Procedural Canvas Textures for Bin Decals, Newspaper, Notebook, Soda Can
function makeBinDecalTexture(title: string, subtitle: string, bgHex: string): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext("2d")!;
  ctx.fillStyle = bgHex;
  ctx.fillRect(0, 0, 256, 256);

  ctx.fillStyle = "rgba(255,255,255,0.94)";
  ctx.beginPath();
  ctx.roundRect(18, 36, 220, 184, 20);
  ctx.fill();

  ctx.fillStyle = bgHex;
  ctx.font = "900 48px system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("♻", 128, 102);

  ctx.fillStyle = "#0f172a";
  ctx.font = "900 26px system-ui, sans-serif";
  ctx.fillText(title, 128, 148);

  ctx.fillStyle = "#475569";
  ctx.font = "bold 18px system-ui, sans-serif";
  ctx.fillText(subtitle, 128, 182);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeNewsprintTexture(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext("2d")!;
  ctx.fillStyle = "#e7e5e0";
  ctx.fillRect(0, 0, 256, 256);
  ctx.fillStyle = "#1e293b";
  ctx.font = "900 22px Georgia, serif";
  ctx.fillText("DAILY ECO NEWS", 20, 36);
  ctx.fillRect(18, 46, 220, 3);
  ctx.fillStyle = "#64748b";
  for (let row = 0; row < 12; row++) {
    ctx.fillRect(20, 62 + row * 14, 96, 5);
    ctx.fillRect(132, 62 + row * 14, 102, 5);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeNotebookTexture(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext("2d")!;
  ctx.fillStyle = "#fcfcfa";
  ctx.fillRect(0, 0, 256, 256);
  ctx.strokeStyle = "#93c5fd";
  ctx.lineWidth = 2;
  for (let y = 24; y < 248; y += 18) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(256, y);
    ctx.stroke();
  }
  ctx.strokeStyle = "#f87171";
  ctx.beginPath();
  ctx.moveTo(42, 0);
  ctx.lineTo(42, 256);
  ctx.stroke();
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// Detailed Realistic Custom 3D Waste Models (LatheGeometry, TubeGeometry, Multi-Part Assemblies)
function buildRealisticWasteMesh(shape: WasteItemDef["shape"]): THREE.Group {
  const g = new THREE.Group();

  if (shape === "pet-bottle") {
    // Ribbed PET water bottle profile via LatheGeometry
    const pts = [
      new THREE.Vector2(0.0, 0.0),
      new THREE.Vector2(0.22, 0.0),
      new THREE.Vector2(0.24, 0.08),
      new THREE.Vector2(0.22, 0.16),
      new THREE.Vector2(0.24, 0.25),
      new THREE.Vector2(0.22, 0.34),
      new THREE.Vector2(0.24, 0.56),
      new THREE.Vector2(0.22, 0.68),
      new THREE.Vector2(0.1, 0.84),
      new THREE.Vector2(0.1, 0.94),
    ];
    const bottle = new THREE.Mesh(
      new THREE.LatheGeometry(pts, 28),
      new THREE.MeshPhysicalMaterial({
        color: 0xdbeafe,
        roughness: 0.12,
        transmission: 0.72,
        thickness: 0.2,
        ior: 1.48,
      })
    );
    bottle.castShadow = true;
    g.add(bottle);

    const label = new THREE.Mesh(
      new THREE.CylinderGeometry(0.246, 0.246, 0.24, 24, 1, true),
      new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.4, side: THREE.DoubleSide })
    );
    label.position.y = 0.44;
    g.add(label);

    const cap = new THREE.Mesh(
      new THREE.CylinderGeometry(0.11, 0.11, 0.09, 20),
      new THREE.MeshStandardMaterial({ color: 0x1d4ed8, roughness: 0.35 })
    );
    cap.position.y = 0.96;
    g.add(cap);
  } else if (shape === "soda-can") {
    const pts = [
      new THREE.Vector2(0.0, 0.0),
      new THREE.Vector2(0.19, 0.0),
      new THREE.Vector2(0.22, 0.05),
      new THREE.Vector2(0.22, 0.56),
      new THREE.Vector2(0.19, 0.63),
      new THREE.Vector2(0.18, 0.64),
      new THREE.Vector2(0.0, 0.64),
    ];
    const can = new THREE.Mesh(
      new THREE.LatheGeometry(pts, 28),
      new THREE.MeshStandardMaterial({ color: 0xdc2626, metalness: 0.78, roughness: 0.22 })
    );
    can.castShadow = true;
    g.add(can);

    const topRim = new THREE.Mesh(
      new THREE.CylinderGeometry(0.195, 0.2, 0.04, 24),
      new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.92, roughness: 0.14 })
    );
    topRim.position.y = 0.63;
    g.add(topRim);

    const stripe = new THREE.Mesh(
      new THREE.CylinderGeometry(0.223, 0.223, 0.14, 24, 1, true),
      new THREE.MeshStandardMaterial({ color: 0xf8fafc, metalness: 0.4, roughness: 0.3 })
    );
    stripe.position.y = 0.32;
    g.add(stripe);
  } else if (shape === "milk-jug") {
    const body = new THREE.Mesh(
      new THREE.BoxGeometry(0.46, 0.68, 0.4),
      new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.42 })
    );
    body.position.y = 0.34;
    body.castShadow = true;
    g.add(body);
    const neck = new THREE.Mesh(
      new THREE.CylinderGeometry(0.11, 0.17, 0.18, 18),
      new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.42 })
    );
    neck.position.set(-0.08, 0.76, 0);
    g.add(neck);
    const cap = new THREE.Mesh(
      new THREE.CylinderGeometry(0.115, 0.115, 0.08, 18),
      new THREE.MeshStandardMaterial({ color: 0x2563eb, roughness: 0.35 })
    );
    cap.position.set(-0.08, 0.87, 0);
    g.add(cap);
    const handle = new THREE.Mesh(
      new THREE.TorusGeometry(0.14, 0.035, 10, 18, Math.PI),
      new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.4 })
    );
    handle.position.set(0.22, 0.48, 0);
    handle.rotation.z = -Math.PI / 2;
    g.add(handle);
  } else if (shape === "glass-bottle") {
    const pts = [
      new THREE.Vector2(0.0, 0.0),
      new THREE.Vector2(0.21, 0.0),
      new THREE.Vector2(0.21, 0.45),
      new THREE.Vector2(0.19, 0.56),
      new THREE.Vector2(0.085, 0.72),
      new THREE.Vector2(0.085, 1.02),
      new THREE.Vector2(0.095, 1.05),
    ];
    const glass = new THREE.Mesh(
      new THREE.LatheGeometry(pts, 28),
      new THREE.MeshPhysicalMaterial({
        color: 0x15803d,
        roughness: 0.08,
        transmission: 0.65,
        thickness: 0.25,
        clearcoat: 1.0,
      })
    );
    glass.castShadow = true;
    g.add(glass);
  } else if (shape === "banana-peel") {
    // 4 peeled-back curved yellow banana petals radiating from brown stem
    const peelMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.55 });
    const tipMat = new THREE.MeshStandardMaterial({ color: 0x5c4033, roughness: 0.85 });
    for (let i = 0; i < 4; i++) {
      const ang = (i * Math.PI * 2) / 4 + 0.3;
      const curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, 0.44, 0),
        new THREE.Vector3(Math.cos(ang) * 0.22, 0.38, Math.sin(ang) * 0.22),
        new THREE.Vector3(Math.cos(ang) * 0.42, 0.14, Math.sin(ang) * 0.42),
        new THREE.Vector3(Math.cos(ang) * 0.5, 0.05, Math.sin(ang) * 0.5),
      ]);
      const petal = new THREE.Mesh(new THREE.TubeGeometry(curve, 14, 0.065, 8, false), peelMat);
      petal.scale.y = 0.65;
      petal.castShadow = true;
      g.add(petal);
    }
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.05, 0.16, 8), tipMat);
    stem.position.y = 0.5;
    g.add(stem);
  } else if (shape === "apple-core") {
    // Bitten hourglass apple core via LatheGeometry
    const pts = [
      new THREE.Vector2(0.0, 0.0),
      new THREE.Vector2(0.24, 0.03),
      new THREE.Vector2(0.25, 0.12),
      new THREE.Vector2(0.09, 0.22),
      new THREE.Vector2(0.08, 0.38),
      new THREE.Vector2(0.24, 0.48),
      new THREE.Vector2(0.23, 0.57),
      new THREE.Vector2(0.0, 0.6),
    ];
    const core = new THREE.Mesh(
      new THREE.LatheGeometry(pts, 24),
      new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.6 })
    );
    core.castShadow = true;
    g.add(core);
    const topCap = new THREE.Mesh(
      new THREE.CylinderGeometry(0.22, 0.24, 0.08, 20),
      new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.4 })
    );
    topCap.position.y = 0.54;
    g.add(topCap);
    const botCap = new THREE.Mesh(
      new THREE.CylinderGeometry(0.24, 0.22, 0.08, 20),
      new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.4 })
    );
    botCap.position.y = 0.06;
    g.add(botCap);
    const stem = new THREE.Mesh(
      new THREE.CylinderGeometry(0.02, 0.025, 0.16, 8),
      new THREE.MeshStandardMaterial({ color: 0x78350f })
    );
    stem.position.y = 0.66;
    stem.rotation.z = 0.15;
    g.add(stem);
  } else if (shape === "orange-peel") {
    const rind = new THREE.Mesh(
      new THREE.SphereGeometry(0.32, 20, 14, 0, Math.PI * 2, Math.PI * 0.45, Math.PI * 0.55),
      new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.72, side: THREE.DoubleSide })
    );
    rind.position.y = 0.3;
    rind.castShadow = true;
    g.add(rind);
    const pith = new THREE.Mesh(
      new THREE.CircleGeometry(0.3, 20),
      new THREE.MeshStandardMaterial({ color: 0xfdba74, roughness: 0.7 })
    );
    pith.rotation.x = -Math.PI / 2;
    pith.position.y = 0.32;
    g.add(pith);
  } else if (shape === "veg-leaves") {
    const leafMat = new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.65, side: THREE.DoubleSide });
    for (let i = 0; i < 5; i++) {
      const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.26, 12, 8), leafMat);
      leaf.scale.set(1.3, 0.12, 0.75);
      leaf.position.set((i - 2) * 0.12, 0.1 + (i % 2) * 0.06, ((i * 7) % 3 - 1) * 0.12);
      leaf.rotation.set(0.2, i * 0.9, 0.15);
      leaf.castShadow = true;
      g.add(leaf);
    }
  } else if (shape === "newspaper") {
    const tex = makeNewsprintTexture();
    const sheet = new THREE.Mesh(
      new THREE.BoxGeometry(0.76, 0.12, 0.56),
      new THREE.MeshStandardMaterial({ map: tex, roughness: 0.88 })
    );
    sheet.position.y = 0.06;
    sheet.castShadow = true;
    g.add(sheet);
  } else if (shape === "notebook-paper") {
    const tex = makeNotebookTexture();
    const stack = new THREE.Mesh(
      new THREE.BoxGeometry(0.64, 0.09, 0.8),
      new THREE.MeshStandardMaterial({ map: tex, roughness: 0.85 })
    );
    stack.position.y = 0.05;
    stack.castShadow = true;
    g.add(stack);
  } else if (shape === "cardboard-box") {
    const kraftMat = new THREE.MeshStandardMaterial({ color: 0xb47b44, roughness: 0.85 });
    const box = new THREE.Mesh(new THREE.BoxGeometry(0.64, 0.46, 0.56), kraftMat);
    box.position.y = 0.23;
    box.castShadow = true;
    g.add(box);
    const tape = new THREE.Mesh(
      new THREE.BoxGeometry(0.66, 0.015, 0.1),
      new THREE.MeshStandardMaterial({ color: 0xd6b07c, roughness: 0.4 })
    );
    tape.position.y = 0.465;
    g.add(tape);
  } else {
    // Flattened cardboard packaging
    const kraftMat = new THREE.MeshStandardMaterial({ color: 0xc28a52, roughness: 0.88 });
    const flat = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.07, 0.62), kraftMat);
    flat.position.y = 0.04;
    flat.castShadow = true;
    g.add(flat);
  }

  return g;
}

export const WasteSortingExperiment: React.FC<WasteSortingExperimentProps> = ({
  onStepComplete,
  onComplete,
}) => {
  const mountRef = useRef<HTMLDivElement>(null);
  const [difficulty, setDifficulty] = useState<Difficulty>("beginner");
  const [itemIdx, setItemIdx] = useState<number>(0);
  const [score, setScore] = useState<number>(0);
  const [correctCount, setCorrectCount] = useState<number>(0);
  const [incorrectCount, setIncorrectCount] = useState<number>(0);
  const [beltRunning, setBeltRunning] = useState<boolean>(true);
  const [finished, setFinished] = useState<boolean>(false);
  const [feedback, setFeedback] = useState<{
    ok: boolean;
    item: WasteItemDef;
    chosenBin: BinCategory;
  } | null>(null);

  const targetTotal = difficulty === "beginner" ? 5 : difficulty === "intermediate" ? 8 : 12;
  const currentItem = WASTE_CATALOG[itemIdx % WASTE_CATALOG.length];

  const animRef = useRef<{
    beltRunning: boolean;
    phase: "arriving" | "ready" | "flying";
    itemX: number;
    flightP: number;
    targetX: number;
    openBinId: BinCategory | null;
  }>({
    beltRunning: true,
    phase: "arriving",
    itemX: -3.2,
    flightP: 0,
    targetX: 0,
    openBinId: null,
  });

  useEffect(() => {
    animRef.current.beltRunning = beltRunning;
  }, [beltRunning]);

  const handleSort = (bin: BinCategory) => {
    if (finished || animRef.current.phase === "flying") return;
    const binObj = BINS.find((b) => b.id === bin)!;

    if (bin === currentItem.correctBin) {
      sounds.playSuccess?.();
      setScore((s) => s + 10);
      const nextCorrect = correctCount + 1;
      setCorrectCount(nextCorrect);
      setFeedback({ ok: true, item: currentItem, chosenBin: bin });

      animRef.current.phase = "flying";
      animRef.current.flightP = 0;
      animRef.current.targetX = binObj.x;
      animRef.current.openBinId = bin;

      onStepComplete?.();
      window.setTimeout(() => {
        animRef.current.openBinId = null;
        if (nextCorrect >= targetTotal) {
          setFinished(true);
          onComplete?.();
        } else {
          animRef.current.phase = "arriving";
          animRef.current.itemX = -3.2;
          setItemIdx((i) => i + 1);
        }
      }, 720);
    } else {
      sounds.playPop?.();
      setIncorrectCount((c) => c + 1);
      setFeedback({ ok: false, item: currentItem, chosenBin: bin });
    }
  };

  const handleReset = (newDiff?: Difficulty) => {
    if (newDiff) setDifficulty(newDiff);
    setItemIdx(0);
    setScore(0);
    setCorrectCount(0);
    setIncorrectCount(0);
    setFinished(false);
    setFeedback(null);
    animRef.current = {
      beltRunning: true,
      phase: "arriving",
      itemX: -3.2,
      flightP: 0,
      targetX: 0,
      openBinId: null,
    };
    setBeltRunning(true);
  };

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const getSize = () => ({
      w: container.clientWidth || 640,
      h: container.clientHeight || 420,
    });
    const { w, h } = getSize();

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0xeef2f6);

    const camera = new THREE.PerspectiveCamera(40, w / h, 0.1, 80);
    const aspectBoost = camera.aspect < 1.4 ? 1.4 / Math.max(0.7, camera.aspect) : 1.0;
    camera.position.set(0, 4.7 * Math.min(1.25, aspectBoost), 8.8 * aspectBoost);

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(w, h);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    container.innerHTML = "";
    container.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.target.set(0, 1.0, 0.1);
    controls.maxPolarAngle = Math.PI / 2 - 0.06;
    controls.minDistance = 5.5;
    controls.maxDistance = 14;

    scene.add(new THREE.HemisphereLight(0xffffff, 0x94a3b8, 1.05));
    const key = new THREE.DirectionalLight(0xffffff, 1.35);
    key.position.set(5, 10, 6);
    key.castShadow = true;
    key.shadow.mapSize.set(1024, 1024);
    scene.add(key);

    // Industrial Facility Floor
    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(20, 16),
      new THREE.MeshStandardMaterial({ color: 0xdbe2ea, roughness: 0.85 })
    );
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    scene.add(floor);

    // Industrial Conveyor Belt with Steel Frame, Legs, Rotating Rollers & Slats
    const steelMat = new THREE.MeshStandardMaterial({ color: 0x475569, metalness: 0.65, roughness: 0.35 });
    const beltFrame = new THREE.Mesh(new THREE.BoxGeometry(8.2, 0.24, 1.7), steelMat);
    beltFrame.position.set(0, 0.88, -1.35);
    beltFrame.castShadow = true;
    scene.add(beltFrame);

    // 4 Steel Support Legs
    [-3.4, 3.4].forEach((lx) => {
      [-2.05, -0.65].forEach((lz) => {
        const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.88, 10), steelMat);
        leg.position.set(lx, 0.44, lz);
        scene.add(leg);
      });
    });

    // Rotating Metallic End Rollers
    const rollerMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.85, roughness: 0.2 });
    const rollers: THREE.Mesh[] = [];
    [-4.1, 4.1].forEach((rx) => {
      const r = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 1.65, 16), rollerMat);
      r.rotation.x = Math.PI / 2;
      r.position.set(rx, 0.88, -1.35);
      scene.add(r);
      rollers.push(r);
    });

    // Moving Rubber Conveyor Slats
    const slats: THREE.Mesh[] = [];
    const slatGeo = new THREE.BoxGeometry(0.2, 0.04, 1.52);
    const slatMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.78 });
    for (let i = 0; i < 16; i++) {
      const slat = new THREE.Mesh(slatGeo, slatMat);
      slat.position.set(-3.75 + i * 0.5, 1.02, -1.35);
      scene.add(slat);
      slats.push(slat);
    }

    // 3 Realistic Hinged-Lid Recycling Bins with Crisp Front Decals
    const lidPivots: Record<BinCategory, THREE.Group> = {
      blue: new THREE.Group(),
      green: new THREE.Group(),
      yellow: new THREE.Group(),
    };

    BINS.forEach((b) => {
      const binGroup = new THREE.Group();
      binGroup.position.set(b.x, 0, 1.65);

      const binMat = new THREE.MeshStandardMaterial({ color: b.hex, roughness: 0.35, metalness: 0.08 });
      const body = new THREE.Mesh(new THREE.BoxGeometry(1.48, 1.52, 1.32), binMat);
      body.position.y = 0.76;
      body.castShadow = true;
      body.receiveShadow = true;
      binGroup.add(body);

      // Front Decal Plaque
      const decal = new THREE.Mesh(
        new THREE.PlaneGeometry(1.12, 1.12),
        new THREE.MeshBasicMaterial({ map: makeBinDecalTexture(b.label, b.sub, b.cssHex) })
      );
      decal.position.set(0, 0.78, 0.67);
      binGroup.add(decal);

      // Hinged Lid Pivot (at back-top edge of bin)
      const lidPivot = new THREE.Group();
      lidPivot.position.set(0, 1.54, -0.66);
      const lid = new THREE.Mesh(
        new THREE.BoxGeometry(1.56, 0.12, 1.38),
        new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.45 })
      );
      lid.position.set(0, 0.06, 0.66);
      lid.castShadow = true;
      lidPivot.add(lid);
      binGroup.add(lidPivot);
      lidPivots[b.id] = lidPivot;

      scene.add(binGroup);
    });

    // Active Detailed 3D Waste Object
    const wasteMesh = buildRealisticWasteMesh(currentItem.shape);
    wasteMesh.position.set(animRef.current.itemX, 1.04, -1.35);
    scene.add(wasteMesh);

    const ro = new ResizeObserver(() => {
      const { w: nw, h: nh } = getSize();
      camera.aspect = nw / nh;
      camera.updateProjectionMatrix();
      renderer.setSize(nw, nh);
    });
    ro.observe(container);

    let raf = 0;
    const clock = new THREE.Clock();
    const beltSpeed = difficulty === "beginner" ? 1.1 : difficulty === "intermediate" ? 1.8 : 2.6;

    const animate = () => {
      raf = requestAnimationFrame(animate);
      const dt = Math.min(clock.getDelta(), 0.05);
      const st = animRef.current;

      // Belt & rollers movement
      if (st.beltRunning && !finished) {
        slats.forEach((s) => {
          s.position.x += dt * beltSpeed;
          if (s.position.x > 3.9) s.position.x = -3.9;
        });
        rollers.forEach((r) => {
          r.rotation.z -= dt * beltSpeed * 3.5;
        });
      }

      // Waste object arrival / ready / parabolic flight into chosen bin
      if (st.phase === "arriving") {
        st.itemX = Math.min(0, st.itemX + dt * beltSpeed * 1.35);
        wasteMesh.position.set(st.itemX, 1.04, -1.35);
        if (st.itemX >= 0) st.phase = "ready";
      } else if (st.phase === "ready") {
        wasteMesh.position.set(0, 1.04, -1.35);
        wasteMesh.rotation.y += dt * 0.7;
      } else if (st.phase === "flying") {
        st.flightP = Math.min(1, st.flightP + dt * 1.85);
        const p = st.flightP;
        wasteMesh.position.x = THREE.MathUtils.lerp(0, st.targetX, p);
        wasteMesh.position.z = THREE.MathUtils.lerp(-1.35, 1.65, p);
        wasteMesh.position.y = 1.04 + Math.sin(p * Math.PI) * 1.95 - p * 0.35;
        wasteMesh.rotation.y += dt * 4.5;
      }

      // Smoothly animate bin lids open/closed
      (["blue", "green", "yellow"] as BinCategory[]).forEach((id) => {
        const targetRot = st.openBinId === id ? -1.15 : 0;
        lidPivots[id].rotation.x = THREE.MathUtils.lerp(lidPivots[id].rotation.x, targetRot, 0.16);
      });

      controls.update();
      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      controls.dispose();
      renderer.dispose();
      container.innerHTML = "";
    };
  }, [currentItem.shape, difficulty, finished]);

  const totalAttempts = correctCount + incorrectCount;
  const accuracy = totalAttempts > 0 ? Math.round((correctCount / totalAttempts) * 100) : 100;
  const pct = Math.min(100, Math.round((correctCount / targetTotal) * 100));

  return (
    <div className="w-full h-full flex flex-col bg-[#f8fafc] text-slate-900 overflow-hidden select-none">
      <div className="flex-1 min-h-0 flex flex-col lg:flex-row overflow-y-auto lg:overflow-hidden">
        {/* LEFT: 3D Recycling Facility */}
        <div className="flex-1 min-h-[300px] sm:min-h-[360px] lg:min-h-0 flex flex-col overflow-hidden">
          <div className="flex-1 min-h-[260px] relative">
            <div ref={mountRef} className="w-full h-full cursor-grab active:cursor-grabbing" />
          </div>

          {/* Dedicated Bottom Sorting & Conveyor Controls */}
          <div className="shrink-0 px-4 py-2.5 bg-white border-t border-slate-200 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs font-black text-slate-800">
              <button
                onClick={() => setBeltRunning((b) => !b)}
                className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 cursor-pointer"
                title={beltRunning ? "Pause Conveyor" : "Start Conveyor"}
              >
                {beltRunning ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              </button>
              <Recycle className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>
                Item: <span className="text-sky-700">{currentItem.name}</span>
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {BINS.map((b) => (
                <button
                  key={b.id}
                  disabled={finished}
                  onClick={() => handleSort(b.id)}
                  className={`px-3 py-1.5 rounded-xl text-white font-black text-xs cursor-pointer shadow-xs disabled:opacity-50 ${b.btn}`}
                >
                  {b.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* RIGHT: Difficulty, Score, Progress, Education & Final Summary */}
        <aside className="w-full lg:w-80 shrink-0 bg-white border-t lg:border-t-0 lg:border-l border-slate-200 p-4 overflow-y-auto space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-black text-slate-900">Waste Sorting Facility</h3>
            <button
              onClick={() => handleReset()}
              className="text-xs font-bold text-slate-500 hover:text-slate-900 flex items-center gap-1 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Reset
            </button>
          </div>

          <div className="flex bg-slate-100 p-1 rounded-xl text-[11px] font-extrabold">
            {(
              [
                { id: "beginner", label: "5 Items" },
                { id: "intermediate", label: "8 Items" },
                { id: "advanced", label: "12 Items" },
              ] as { id: Difficulty; label: string }[]
            ).map((d) => (
              <button
                key={d.id}
                onClick={() => handleReset(d.id)}
                className={`flex-1 py-1 rounded-lg cursor-pointer ${
                  difficulty === d.id ? "bg-emerald-600 text-white" : "text-slate-600"
                }`}
              >
                {d.label}
              </button>
            ))}
          </div>

          {/* Score, Accuracy & Progress */}
          <div className="p-3 rounded-2xl bg-emerald-50 border border-emerald-200 space-y-1.5 text-xs">
            <div className="flex justify-between font-black text-emerald-950">
              <span>Score: {score}</span>
              <span>Accuracy: {accuracy}%</span>
            </div>
            <div className="w-full h-2 rounded-full bg-emerald-200 overflow-hidden">
              <div className="h-full bg-emerald-600 transition-all" style={{ width: `${pct}%` }} />
            </div>
            <div className="flex justify-between text-[11px] font-bold text-emerald-800">
              <span>Sorted: {correctCount}/{targetTotal} ({pct}%)</span>
              <span>Mistakes: {incorrectCount}</span>
            </div>
          </div>

          {/* Final Results Screen */}
          {finished ? (
            <div className="p-3.5 rounded-2xl bg-amber-50 border border-amber-300 space-y-2 text-xs">
              <div className="font-black text-amber-950 flex items-center gap-1.5 text-sm">
                <Award className="w-4 h-4 text-amber-600" /> Shift Completed!
              </div>
              <p className="text-[11px] text-amber-900">
                You sorted <strong>{correctCount}</strong> items with <strong>{accuracy}% accuracy</strong> and earned <strong>{score} pts</strong>.
              </p>
              <button
                onClick={() => handleReset()}
                className="w-full py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-black text-xs cursor-pointer"
              >
                Sort Another Batch
              </button>
            </div>
          ) : (
            <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs space-y-0.5">
              <div className="text-[10px] font-black uppercase text-slate-500">Current Waste Item</div>
              <div className="font-black text-slate-900">{currentItem.name}</div>
              <div className="text-[11px] text-slate-600">Material: {currentItem.material}</div>
            </div>
          )}

          {/* Category Guide */}
          <div className="space-y-1 text-[11px]">
            <div className="text-[10px] font-black uppercase text-slate-500">Bin Categories</div>
            <div className="p-2 rounded-xl bg-blue-50 border border-blue-200 font-bold text-blue-900">
              Blue: PET bottles, cans, milk jugs, glass
            </div>
            <div className="p-2 rounded-xl bg-emerald-50 border border-emerald-200 font-bold text-emerald-900">
              Green: Fruit peels, apple cores, veg scraps
            </div>
            <div className="p-2 rounded-xl bg-amber-50 border border-amber-200 font-bold text-amber-900">
              Yellow: Newspaper, cardboard, notebook paper
            </div>
          </div>

          {/* Rich Educational Feedback */}
          {feedback && (
            <div
              className={`p-3 rounded-2xl border text-xs space-y-1 ${
                feedback.ok
                  ? "bg-emerald-50 border-emerald-300 text-emerald-950"
                  : "bg-rose-50 border-rose-300 text-rose-950"
              }`}
            >
              <div className="font-black flex items-center gap-1.5">
                {feedback.ok ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                ) : (
                  <XCircle className="w-4 h-4 text-rose-600 shrink-0" />
                )}
                {feedback.ok
                  ? `Correct — ${feedback.item.name}`
                  : `Try Again — Belongs in ${feedback.item.correctBin.toUpperCase()} Bin`}
              </div>
              <p className="text-[11px]">{feedback.item.reason}</p>
              {feedback.ok && (
                <>
                  <p className="text-[11px] font-bold text-emerald-800 flex items-start gap-1">
                    <Sparkles className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                    <span>{feedback.item.outcome}</span>
                  </p>
                  <p className="text-[10px] text-slate-600">
                    <strong>Impact:</strong> {feedback.item.impact}
                  </p>
                </>
              )}
            </div>
          )}
        </aside>
      </div>
    </div>
  );
};
