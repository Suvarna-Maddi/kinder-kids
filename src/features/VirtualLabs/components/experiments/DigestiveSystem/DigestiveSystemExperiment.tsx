import React, { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/examples/jsm/libs/meshopt_decoder.module.js";
import { ANATOMY_BY_KEY } from "open-anatomy-3d";
import {
  Play,
  Pause,
  RotateCcw,
  Microscope,
  Activity,
  CheckCircle2,
  Tag,
  ChevronRight,
  ChevronLeft,
  Utensils,
  Sparkles,
} from "lucide-react";

interface Props {
  onStepComplete?: () => void;
  onExperimentComplete?: () => void;
}

type ViewMode = "anatomy" | "villi";

type OrganId =
  | "mouth"
  | "esophagus"
  | "stomach"
  | "liver"
  | "gallbladder"
  | "pancreas"
  | "small-intestine"
  | "large-intestine"
  | "rectum";

interface OrganInfo {
  id: OrganId;
  name: string;
  role: string;
  juices: string;
  description: string;
  color: string;
}

const ORGANS: Record<OrganId, OrganInfo> = {
  mouth: {
    id: "mouth",
    name: "Mouth & Salivary Glands",
    role: "Mechanical & Chemical Digestion",
    juices: "Saliva (Salivary Amylase)",
    description:
      "Teeth chew food into smaller pieces while salivary glands release saliva containing amylase to begin breaking down starches into simpler sugars.",
    color: "#f43f5e",
  },
  esophagus: {
    id: "esophagus",
    name: "Esophagus",
    role: "Peristaltic Transport",
    juices: "Lubricating Mucus",
    description:
      "A 25 cm muscular tube that pushes the chewed food bolus downward to the stomach using wave-like contractions called peristalsis.",
    color: "#e11d48",
  },
  stomach: {
    id: "stomach",
    name: "Stomach",
    role: "Acidic Churning & Protein Breakdown",
    juices: "Hydrochloric Acid (HCl) & Pepsin",
    description:
      "A J-shaped muscular sac that churns food with strong acid and pepsin enzyme to break proteins into peptides, creating liquid chyme.",
    color: "#db2777",
  },
  liver: {
    id: "liver",
    name: "Liver",
    role: "Bile Production & Metabolism",
    juices: "Bile Salts",
    description:
      "The largest internal organ. Produces bile to emulsify fats into tiny droplets and processes absorbed nutrients from the blood.",
    color: "#991b1b",
  },
  gallbladder: {
    id: "gallbladder",
    name: "Gallbladder",
    role: "Bile Storage & Release",
    juices: "Concentrated Bile",
    description:
      "A small pear-shaped sac nestled beneath the liver that stores and concentrates bile, releasing it into the small intestine when fatty foods arrive.",
    color: "#15803d",
  },
  pancreas: {
    id: "pancreas",
    name: "Pancreas",
    role: "Digestive Enzyme Factory",
    juices: "Amylase, Trypsin, Lipase & Bicarbonate",
    description:
      "Tucked behind the stomach, it secretes powerful enzymes that digest carbohydrates, proteins, and fats, plus bicarbonate to neutralize stomach acid.",
    color: "#ca8a04",
  },
  "small-intestine": {
    id: "small-intestine",
    name: "Small Intestine",
    role: "Final Digestion & Nutrient Absorption",
    juices: "Intestinal Enzymes + Bile + Pancreatic Juice",
    description:
      "A 6-meter coiled tube lined with millions of microscopic villi that absorb glucose, amino acids, fatty acids, and vitamins into the bloodstream.",
    color: "#f97316",
  },
  "large-intestine": {
    id: "large-intestine",
    name: "Large Intestine (Colon)",
    role: "Water & Electrolyte Absorption",
    juices: "Beneficial Gut Microbiome",
    description:
      "Frames the small intestine, reabsorbing water and minerals from undigested fiber while forming solid waste for elimination.",
    color: "#b45309",
  },
  rectum: {
    id: "rectum",
    name: "Rectum & Anus",
    role: "Waste Storage & Elimination",
    juices: "Mucus Lining",
    description:
      "The final muscular chamber that temporarily stores solid waste before safely eliminating undigested material from the body.",
    color: "#78350f",
  },
};

const GLB_KEY_TO_ORGAN: Record<string, OrganId> = {
  esophagus: "esophagus",
  stomach: "stomach",
  liver: "liver",
  gallbladder: "gallbladder",
  pancreas: "pancreas",
  small_intestine: "small-intestine",
  colon: "large-intestine",
  appendix: "large-intestine",
};

interface FoodItem {
  id: string;
  name: string;
  color: string;
  carbs: number;
  protein: number;
  fat: number;
  fiber: number;
  primaryDigestion: string;
  summary: string;
}

const FOODS: FoodItem[] = [
  {
    id: "bread",
    name: "Bread",
    color: "#d9a05b",
    carbs: 72,
    protein: 14,
    fat: 6,
    fiber: 8,
    primaryDigestion: "Salivary & Pancreatic Amylase → Glucose",
    summary: "Rich in starch (complex carbohydrates). Digestion starts immediately in the mouth with saliva!",
  },
  {
    id: "fruits",
    name: "Fruits",
    color: "#ef4444",
    carbs: 65,
    protein: 5,
    fat: 2,
    fiber: 28,
    primaryDigestion: "Natural Sugars → Quick Glucose + Fiber",
    summary: "Provides quick energy from natural fructose/glucose plus vitamins and fiber for healthy digestion.",
  },
  {
    id: "vegetables",
    name: "Vegetables",
    color: "#22c55e",
    carbs: 40,
    protein: 12,
    fat: 3,
    fiber: 45,
    primaryDigestion: "Vitamins & Minerals + High Dietary Fiber",
    summary: "High in dietary fiber that supports smooth movement through the large intestine.",
  },
  {
    id: "eggs",
    name: "Eggs",
    color: "#facc15",
    carbs: 4,
    protein: 58,
    fat: 38,
    fiber: 0,
    primaryDigestion: "Stomach Pepsin & Trypsin → Amino Acids",
    summary: "Packed with complete proteins broken down in the stomach and small intestine for muscle growth.",
  },
  {
    id: "milk",
    name: "Milk",
    color: "#f8fafc",
    carbs: 40,
    protein: 30,
    fat: 30,
    fiber: 0,
    primaryDigestion: "Lactase, Pepsin & Lipase → Balanced Nutrients",
    summary: "Balanced mix of lactose sugar, casein protein, milk fats, and bone-building calcium.",
  },
  {
    id: "rice",
    name: "Rice",
    color: "#e2e8f0",
    carbs: 82,
    protein: 11,
    fat: 3,
    fiber: 4,
    primaryDigestion: "Amylase → Steady Glucose Energy",
    summary: "Easily digestible carbohydrate staple that supplies steady glucose to cells.",
  },
];

interface DigestionStage {
  index: number;
  title: string;
  organId: OrganId;
  tStart: number;
  tEnd: number;
  processDetail: string;
}

const STAGES: DigestionStage[] = [
  {
    index: 0,
    title: "1. Mouth (Ingestion & Chewing)",
    organId: "mouth",
    tStart: 0.0,
    tEnd: 0.1,
    processDetail: "Mechanical chewing increases surface area while salivary amylase starts breaking starch into maltose.",
  },
  {
    index: 1,
    title: "2. Esophagus (Peristalsis)",
    organId: "esophagus",
    tStart: 0.1,
    tEnd: 0.26,
    processDetail: "Rhythmic peristaltic contractions propel food smoothly downward to the stomach.",
  },
  {
    index: 2,
    title: "3. Stomach (Acidic Churning)",
    organId: "stomach",
    tStart: 0.26,
    tEnd: 0.44,
    processDetail: "Strong muscular walls churn food with gastric juice (pH ~2) and pepsin to break down proteins into chyme.",
  },
  {
    index: 3,
    title: "4. Small Intestine (Enzyme & Bile Action)",
    organId: "small-intestine",
    tStart: 0.44,
    tEnd: 0.64,
    processDetail: "Bile from the liver/gallbladder and enzymes from the pancreas break food into absorbable molecules.",
  },
  {
    index: 4,
    title: "5. Nutrient Absorption (Villi)",
    organId: "small-intestine",
    tStart: 0.64,
    tEnd: 0.8,
    processDetail: "Millions of finger-like villi transfer glucose and amino acids into blood capillaries and fats into lacteals.",
  },
  {
    index: 5,
    title: "6. Large Intestine (Water Absorption)",
    organId: "large-intestine",
    tStart: 0.8,
    tEnd: 0.93,
    processDetail: "The colon reclaims water and electrolytes from remaining fiber, turning liquid residue into solid waste.",
  },
  {
    index: 6,
    title: "7. Waste Elimination (Rectum)",
    organId: "rectum",
    tStart: 0.93,
    tEnd: 1.0,
    processDetail: "Indigestible fiber and waste are stored in the rectum and safely eliminated to complete digestion.",
  },
];

function createOrganTexture(baseHex: string, veinHex: string): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext("2d")!;
  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 256, 256);
  ctx.strokeStyle = veinHex;
  ctx.globalAlpha = 0.22;
  ctx.lineWidth = 1.5;
  for (let i = 0; i < 24; i++) {
    ctx.beginPath();
    let x = Math.random() * 256;
    let y = Math.random() * 256;
    ctx.moveTo(x, y);
    for (let s = 0; s < 4; s++) {
      x += (Math.random() - 0.5) * 40;
      y += (Math.random() - 0.5) * 40;
      ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeLabelSprite(text: string, accentColor: string, scaleW = 0.34): THREE.Sprite {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 96;
  const ctx = canvas.getContext("2d")!;

  ctx.clearRect(0, 0, 512, 96);
  ctx.font = "bold 30px system-ui, -apple-system, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  // Crisp dark outline/shadow for readability without any rectangle box
  ctx.lineWidth = 6;
  ctx.strokeStyle = "rgba(15, 23, 42, 0.92)";
  ctx.strokeText(text, 256, 48);

  ctx.fillStyle = "#f8fafc";
  ctx.fillText(text, 256, 48);

  // Subtle colored underline accent
  const tw = Math.min(440, ctx.measureText(text).width);
  ctx.strokeStyle = accentColor;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(256 - tw / 2, 70);
  ctx.lineTo(256 + tw / 2, 70);
  ctx.stroke();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false });
  const sprite = new THREE.Sprite(mat);
  sprite.scale.set(scaleW, scaleW * (96 / 512), 1);
  sprite.renderOrder = 20;
  return sprite;
}

export const DigestiveSystemExperiment: React.FC<Props> = ({
  onStepComplete,
  onExperimentComplete,
}) => {
  const mountRef = useRef<HTMLDivElement>(null);

  const [viewMode, setViewMode] = useState<ViewMode>("anatomy");
  const [selectedFood, setSelectedFood] = useState<FoodItem>(FOODS[0]);
  const [selectedOrgan, setSelectedOrgan] = useState<OrganId>("stomach");
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [progress, setProgress] = useState<number>(0);
  const [showLabels, setShowLabels] = useState<boolean>(true);
  const [loadingGlb, setLoadingGlb] = useState<boolean>(true);
  const [visitedStages, setVisitedStages] = useState<Set<number>>(new Set([0]));
  const [completed, setCompleted] = useState<boolean>(false);

  const viewModeRef = useRef(viewMode);
  const isPlayingRef = useRef(isPlaying);
  const progressRef = useRef(progress);
  const selectedOrganRef = useRef(selectedOrgan);
  const selectedFoodRef = useRef(selectedFood);
  const showLabelsRef = useRef(showLabels);

  const organCentersRef = useRef<Partial<Record<OrganId, THREE.Vector3>>>({});
  const cameraTargetRef = useRef(new THREE.Vector3(0, 1.08, 0));
  const cameraDesiredPosRef = useRef<THREE.Vector3 | null>(null);

  useEffect(() => {
    viewModeRef.current = viewMode;
    if (viewMode === "villi") {
      cameraTargetRef.current.set(0, 0.2, 0);
      cameraDesiredPosRef.current = new THREE.Vector3(0, 1.4, 5.2);
      onStepComplete?.();
    } else {
      cameraTargetRef.current.set(0, 1.08, 0);
      cameraDesiredPosRef.current = new THREE.Vector3(0, 1.15, 1.45);
    }
  }, [viewMode]);

  useEffect(() => {
    isPlayingRef.current = isPlaying;
  }, [isPlaying]);

  useEffect(() => {
    progressRef.current = progress;
  }, [progress]);

  useEffect(() => {
    selectedOrganRef.current = selectedOrgan;
  }, [selectedOrgan]);

  useEffect(() => {
    selectedFoodRef.current = selectedFood;
  }, [selectedFood]);

  useEffect(() => {
    showLabelsRef.current = showLabels;
  }, [showLabels]);

  const currentStage =
    STAGES.find((s) => progress >= s.tStart && progress <= s.tEnd) || STAGES[0];

  useEffect(() => {
    setVisitedStages((prev) => {
      if (prev.has(currentStage.index)) return prev;
      const next = new Set(prev);
      next.add(currentStage.index);
      onStepComplete?.();
      if (next.size >= 5 && !completed) {
        setCompleted(true);
        onExperimentComplete?.();
      }
      return next;
    });
  }, [currentStage.index]);

  const handleSelectOrgan = (id: OrganId) => {
    setSelectedOrgan(id);
    if (viewMode === "anatomy") {
      const center = organCentersRef.current[id];
      if (center) {
        cameraTargetRef.current.copy(center);
        cameraDesiredPosRef.current = new THREE.Vector3(center.x + 0.1, center.y + 0.08, center.z + 0.72);
      }
    }
  };

  const handleJumpStage = (stageIdx: number) => {
    const clamped = Math.max(0, Math.min(STAGES.length - 1, stageIdx));
    const st = STAGES[clamped];
    const mid = (st.tStart + st.tEnd) * 0.5;
    setProgress(mid);
    progressRef.current = mid;
    setSelectedOrgan(st.organId);
    if (st.index === 4) {
      setViewMode("villi");
    } else if (viewMode === "villi") {
      setViewMode("anatomy");
    }
  };

  const handleReset = () => {
    setIsPlaying(false);
    setProgress(0);
    progressRef.current = 0;
    setViewMode("anatomy");
    setSelectedOrgan("stomach");
    cameraTargetRef.current.set(0, 1.08, 0);
    cameraDesiredPosRef.current = new THREE.Vector3(0, 1.15, 1.45);
  };

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color("#0f172a");

    const camera = new THREE.PerspectiveCamera(
      40,
      container.clientWidth / Math.max(1, container.clientHeight),
      0.04,
      60
    );
    camera.position.set(0, 1.15, 1.55);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    container.appendChild(renderer.domElement);

    const pmrem = new THREE.PMREMGenerator(renderer);
    scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.07;
    controls.minDistance = 0.45;
    controls.maxDistance = 8.0;
    controls.target.set(0, 1.08, 0);

    const onControlStart = () => {
      cameraDesiredPosRef.current = null;
    };
    controls.addEventListener("start", onControlStart);

    // Medical studio lighting
    scene.add(new THREE.HemisphereLight(0xffffff, 0xcbd5e1, 0.95));
    const keyLight = new THREE.DirectionalLight(0xffffff, 1.35);
    keyLight.position.set(2.5, 4.2, 3.2);
    keyLight.castShadow = true;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x93c5fd, 0.55);
    rimLight.position.set(-2.5, 2.2, -2.5);
    scene.add(rimLight);

    // ═══════════════════════════════════════════════════════════════════════
    // GROUP 1: REAL 3D HUMAN ANATOMY DIGESTIVE SYSTEM (anatomy-male.glb)
    // ═══════════════════════════════════════════════════════════════════════
    const anatomyGroup = new THREE.Group();
    scene.add(anatomyGroup);

    const digestiveMeshes: Array<{ mesh: THREE.Mesh; organId: OrganId; mat: THREE.MeshStandardMaterial }> = [];
    const anatomyLabelsGroup = new THREE.Group();
    anatomyGroup.add(anatomyLabelsGroup);

    // Default fallback food path (replaced by exact GLB organ centers once loaded)
    let foodPath = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 1.52, 0.06),
      new THREE.Vector3(0, 1.35, 0.01),
      new THREE.Vector3(0.05, 1.13, 0.04),
      new THREE.Vector3(0, 0.97, 0.04),
      new THREE.Vector3(0, 0.88, 0.02),
      new THREE.Vector3(0, 0.82, 0.0),
    ]);

    // Animated 3D Food Bolus
    const bolusMat = new THREE.MeshStandardMaterial({
      color: selectedFoodRef.current.color,
      emissive: selectedFoodRef.current.color,
      emissiveIntensity: 0.65,
      roughness: 0.3,
    });
    const bolusMesh = new THREE.Mesh(new THREE.SphereGeometry(0.022, 18, 18), bolusMat);
    bolusMesh.renderOrder = 15;
    anatomyGroup.add(bolusMesh);

    const bolusHalo = new THREE.Mesh(
      new THREE.SphereGeometry(0.036, 14, 14),
      new THREE.MeshBasicMaterial({
        color: "#fde047",
        transparent: true,
        opacity: 0.38,
        depthWrite: false,
      })
    );
    bolusMesh.add(bolusHalo);

    let disposed = false;
    const loader = new GLTFLoader();
    loader.setMeshoptDecoder(MeshoptDecoder);
    loader.load(
      "/models/anatomy/anatomy-male.glb",
      (gltf) => {
        if (disposed) return;
        const model = gltf.scene;

        // Normalize full body to 1.72m standing on y=0 (exact match to HumanAnatomyScene3D)
        const box = new THREE.Box3().setFromObject(model);
        const size = new THREE.Vector3();
        const center = new THREE.Vector3();
        box.getSize(size);
        box.getCenter(center);
        const scale = 1.72 / (size.y || 1);
        model.scale.setScalar(scale);
        model.position.set(-center.x * scale, -box.min.y * scale, -center.z * scale);
        model.updateMatrixWorld(true);

        const organBoxes: Partial<Record<OrganId, THREE.Box3>> = {};

        model.traverse((obj) => {
          if (!(obj instanceof THREE.Mesh)) return;
          let cur: THREE.Object3D | null = obj;
          let matchedKey = "";
          while (cur) {
            if (cur.name && ANATOMY_BY_KEY[cur.name]) {
              matchedKey = cur.name;
              break;
            }
            cur = cur.parent;
          }
          const meta = matchedKey ? ANATOMY_BY_KEY[matchedKey] : undefined;
          const system = meta?.system || "organs";
          const organId = matchedKey ? GLB_KEY_TO_ORGAN[matchedKey] : undefined;

          if (organId) {
            // Real digestive organ — apply rich distinct anatomical color while preserving GLB normals/detail
            const organHex = ORGANS[organId].color;
            const clonedMat = (
              obj.material instanceof THREE.MeshStandardMaterial
                ? obj.material.clone()
                : new THREE.MeshStandardMaterial({ roughness: 0.38, metalness: 0.05 })
            ) as THREE.MeshStandardMaterial;
            clonedMat.color = new THREE.Color(organHex);
            clonedMat.roughness = 0.36;
            clonedMat.metalness = 0.06;
            clonedMat.transparent = false;
            clonedMat.opacity = 1;
            clonedMat.depthWrite = true;
            obj.material = clonedMat;
            obj.visible = true;
            obj.castShadow = true;
            obj.receiveShadow = true;
            obj.userData.organId = organId;
            digestiveMeshes.push({ mesh: obj, organId, mat: clonedMat });

            const b = new THREE.Box3().setFromObject(obj);
            if (!organBoxes[organId]) {
              organBoxes[organId] = b.clone();
            } else {
              organBoxes[organId]!.union(b);
            }
          } else if (system === "skin") {
            // Kid-safe translucent torso & head silhouette: flatten anterior pelvic region so no private parts appear
            const posAttr = obj.geometry?.attributes?.position;
            if (posAttr) {
              obj.updateWorldMatrix(true, false);
              const worldMat = obj.matrixWorld;
              const invMat = worldMat.clone().invert();
              const v = new THREE.Vector3();
              for (let i = 0; i < posAttr.count; i++) {
                v.fromBufferAttribute(posAttr, i).applyMatrix4(worldMat);
                if (v.y > 0.65 && v.y < 0.96 && Math.abs(v.x) < 0.11 && v.z > 0.0) {
                  v.z = 0.0;
                  v.applyMatrix4(invMat);
                  posAttr.setXYZ(i, v.x, v.y, v.z);
                }
              }
              posAttr.needsUpdate = true;
              obj.geometry.computeVertexNormals();
            }
            const glassSkin = new THREE.MeshPhysicalMaterial({
              color: "#38bdf8",
              transparent: true,
              opacity: 0.11,
              roughness: 0.3,
              metalness: 0.05,
              depthWrite: false,
              side: THREE.DoubleSide,
            });
            obj.material = glassSkin;
            obj.visible = true;
          } else {
            // Hide non-digestive internal organs/muscles/vessels so digestive system is crystal clear
            obj.visible = false;
          }
        });

        anatomyGroup.add(model);

        // Compute exact world centers of each digestive organ
        const centers: Partial<Record<OrganId, THREE.Vector3>> = {};
        (Object.keys(organBoxes) as OrganId[]).forEach((oid) => {
          const c = new THREE.Vector3();
          organBoxes[oid]!.getCenter(c);
          centers[oid] = c;
        });

        // Derive Mouth (top of esophagus) and Rectum (bottom of colon)
        if (organBoxes.esophagus) {
          centers.mouth = new THREE.Vector3(
            centers.esophagus!.x,
            organBoxes.esophagus.max.y + 0.09,
            centers.esophagus!.z + 0.05
          );
        }
        if (organBoxes["large-intestine"]) {
          centers.rectum = new THREE.Vector3(
            0,
            organBoxes["large-intestine"].min.y - 0.02,
            centers["large-intestine"]!.z
          );
        }
        organCentersRef.current = centers;

        // Build exact continuous anatomical food journey spline through the real GLB organs
        const pts: THREE.Vector3[] = [];
        if (centers.mouth) pts.push(centers.mouth.clone());
        if (centers.esophagus) pts.push(centers.esophagus.clone());
        if (centers.stomach) pts.push(centers.stomach.clone());
        if (centers["small-intestine"]) {
          const si = centers["small-intestine"];
          pts.push(new THREE.Vector3(si.x - 0.05, si.y + 0.03, si.z + 0.02));
          pts.push(new THREE.Vector3(si.x + 0.05, si.y, si.z + 0.03));
          pts.push(new THREE.Vector3(si.x - 0.04, si.y - 0.03, si.z + 0.02));
        }
        if (centers["large-intestine"]) {
          const li = centers["large-intestine"];
          pts.push(new THREE.Vector3(li.x - 0.09, li.y + 0.05, li.z + 0.02));
          pts.push(new THREE.Vector3(li.x + 0.09, li.y + 0.05, li.z + 0.02));
          pts.push(new THREE.Vector3(li.x + 0.08, li.y - 0.06, li.z + 0.01));
        }
        if (centers.rectum) pts.push(centers.rectum.clone());
        if (pts.length >= 4) {
          foodPath = new THREE.CatmullRomCurve3(pts);
        }

        // Place clean text labels with 3D pointer arrows pointing directly to each real GLB organ
        const labelOffsets: Array<{ id: OrganId; text: string; dx: number; dy: number }> = [
          { id: "mouth", text: "MOUTH & SALIVA", dx: 0.32, dy: 0.02 },
          { id: "esophagus", text: "ESOPHAGUS", dx: -0.32, dy: 0.02 },
          { id: "liver", text: "LIVER", dx: -0.34, dy: 0.05 },
          { id: "gallbladder", text: "GALLBLADDER", dx: -0.35, dy: -0.05 },
          { id: "stomach", text: "STOMACH", dx: 0.34, dy: 0.04 },
          { id: "pancreas", text: "PANCREAS", dx: 0.34, dy: -0.04 },
          { id: "small-intestine", text: "SMALL INTESTINE", dx: -0.35, dy: -0.02 },
          { id: "large-intestine", text: "LARGE INTESTINE", dx: 0.35, dy: -0.02 },
        ];
        labelOffsets.forEach(({ id, text, dx, dy }) => {
          const c = centers[id];
          if (!c) return;
          const colorHex = ORGANS[id].color;
          const labelPos = new THREE.Vector3(c.x + dx, c.y + dy, c.z + 0.14);
          const sp = makeLabelSprite(text, colorHex, 0.28);
          sp.position.copy(labelPos);
          anatomyLabelsGroup.add(sp);

          // 3D pointer arrow from label edge to organ center
          const dir = new THREE.Vector3().subVectors(c, labelPos);
          const dist = dir.length();
          if (dist > 0.05) {
            const startPt = labelPos.clone().addScaledVector(dir.clone().normalize(), 0.09);
            const arrow = new THREE.ArrowHelper(
              dir.clone().normalize(),
              startPt,
              Math.max(0.04, dist - 0.11),
              new THREE.Color(colorHex).getHex(),
              0.032,
              0.018
            );
            anatomyLabelsGroup.add(arrow);
          }
        });

        setLoadingGlb(false);
      },
      undefined,
      () => {
        if (!disposed) setLoadingGlb(false);
      }
    );

    // ═══════════════════════════════════════════════════════════════════════
    // GROUP 2: MICROSCOPIC INTESTINAL VILLI ABSORPTION VIEW
    // ═══════════════════════════════════════════════════════════════════════
    const villiGroup = new THREE.Group();
    villiGroup.visible = false;
    scene.add(villiGroup);

    const baseWall = new THREE.Mesh(
      new THREE.BoxGeometry(7.2, 0.55, 3.4),
      new THREE.MeshStandardMaterial({
        map: createOrganTexture("#d9776c", "#9a3412"),
        roughness: 0.45,
      })
    );
    baseWall.position.set(0, -1.35, 0);
    villiGroup.add(baseWall);

    const villusWallMat = new THREE.MeshPhysicalMaterial({
      color: "#f9a8a8",
      transparent: true,
      opacity: 0.42,
      roughness: 0.22,
      transmission: 0.25,
      depthWrite: false,
    });
    const redCapMat = new THREE.MeshStandardMaterial({ color: "#ef4444", emissive: "#991b1b", emissiveIntensity: 0.35 });
    const blueCapMat = new THREE.MeshStandardMaterial({ color: "#3b82f6", emissive: "#1e3a8a", emissiveIntensity: 0.35 });
    const lactealMat = new THREE.MeshStandardMaterial({ color: "#84cc16", emissive: "#3f6212", emissiveIntensity: 0.4 });

    const villusPositions: [number, number][] = [
      [-2.1, -0.2],
      [-1.05, 0.35],
      [0.0, 0.0],
      [1.05, 0.35],
      [2.1, -0.2],
    ];

    villusPositions.forEach(([vx, vz]) => {
      const vUnit = new THREE.Group();
      vUnit.position.set(vx, -1.1, vz);

      const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.42, 1.75, 16, 24), villusWallMat);
      body.position.y = 1.15;
      vUnit.add(body);

      const lacteal = new THREE.Mesh(new THREE.CapsuleGeometry(0.085, 1.5, 10, 14), lactealMat);
      lacteal.position.y = 1.05;
      vUnit.add(lacteal);

      const redLoop = new THREE.CatmullRomCurve3([
        new THREE.Vector3(-0.22, 0.0, 0.06),
        new THREE.Vector3(-0.26, 0.9, 0.12),
        new THREE.Vector3(-0.18, 1.75, 0.08),
        new THREE.Vector3(0.0, 1.98, 0.0),
      ]);
      vUnit.add(new THREE.Mesh(new THREE.TubeGeometry(redLoop, 24, 0.045, 10, false), redCapMat));

      const blueLoop = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0.0, 1.98, 0.0),
        new THREE.Vector3(0.18, 1.75, -0.08),
        new THREE.Vector3(0.26, 0.9, -0.12),
        new THREE.Vector3(0.22, 0.0, -0.06),
      ]);
      vUnit.add(new THREE.Mesh(new THREE.TubeGeometry(blueLoop, 24, 0.045, 10, false), blueCapMat));

      villiGroup.add(vUnit);
    });

    interface NutrientParticle {
      mesh: THREE.Mesh;
      kind: "glucose" | "amino" | "fat";
      villusIdx: number;
      phase: number;
      speed: number;
    }
    const nutrients: NutrientParticle[] = [];
    const glucoseMat = new THREE.MeshStandardMaterial({ color: "#fbbf24", emissive: "#d97706", emissiveIntensity: 0.7 });
    const aminoMat = new THREE.MeshStandardMaterial({ color: "#38bdf8", emissive: "#0284c7", emissiveIntensity: 0.7 });
    const fatMat = new THREE.MeshStandardMaterial({ color: "#a3e635", emissive: "#4d7c0f", emissiveIntensity: 0.7 });

    for (let i = 0; i < 36; i++) {
      const kind: "glucose" | "amino" | "fat" =
        i % 3 === 0 ? "glucose" : i % 3 === 1 ? "amino" : "fat";
      const mat = kind === "glucose" ? glucoseMat : kind === "amino" ? aminoMat : fatMat;
      const mesh = new THREE.Mesh(new THREE.SphereGeometry(0.075, 12, 12), mat);
      villiGroup.add(mesh);
      nutrients.push({
        mesh,
        kind,
        villusIdx: i % villusPositions.length,
        phase: Math.random(),
        speed: 0.18 + Math.random() * 0.1,
      });
    }

    const villiLabelsGroup = new THREE.Group();
    const vLbl1 = makeLabelSprite("INTESTINAL VILLUS", "#f472b6", 1.85);
    vLbl1.position.set(0, 1.55, 0.2);
    const vLbl2 = makeLabelSprite("BLOOD CAPILLARY (Glucose & Amino Acids)", "#ef4444", 2.2);
    vLbl2.position.set(-2.05, 0.65, 0.65);
    const vLbl3 = makeLabelSprite("LACTEAL VESSEL (Fats)", "#84cc16", 1.85);
    vLbl3.position.set(2.05, 0.65, 0.65);
    villiLabelsGroup.add(vLbl1, vLbl2, vLbl3);
    villiGroup.add(villiLabelsGroup);

    // Raycasting on real GLB digestive organs
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    const onPointerDown = (e: PointerEvent) => {
      if (viewModeRef.current !== "anatomy") return;
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const targets = digestiveMeshes.map((d) => d.mesh);
      const hits = raycaster.intersectObjects(targets, false);
      if (hits.length > 0) {
        const oid = hits[0].object.userData.organId as OrganId | undefined;
        if (oid) {
          setSelectedOrgan(oid);
          const c = organCentersRef.current[oid];
          if (c) {
            cameraTargetRef.current.copy(c);
            cameraDesiredPosRef.current = new THREE.Vector3(c.x + 0.1, c.y + 0.08, c.z + 0.72);
          }
        }
      }
    };
    renderer.domElement.addEventListener("pointerdown", onPointerDown);

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth;
      const h = Math.max(1, container.clientHeight);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    const ro = new ResizeObserver(onResize);
    ro.observe(container);

    let rafId = 0;
    const clock = new THREE.Clock();

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      const dt = Math.min(clock.getDelta(), 0.05);
      const elapsed = clock.getElapsedTime();

      const isAnatomy = viewModeRef.current === "anatomy";
      anatomyGroup.visible = isAnatomy;
      villiGroup.visible = !isAnatomy;
      anatomyLabelsGroup.visible = showLabelsRef.current;
      villiLabelsGroup.visible = showLabelsRef.current;
      scene.background = new THREE.Color(isAnatomy ? "#0f172a" : "#090d16");

      controls.target.lerp(cameraTargetRef.current, 0.08);
      if (cameraDesiredPosRef.current) {
        camera.position.lerp(cameraDesiredPosRef.current, 0.07);
        if (camera.position.distanceTo(cameraDesiredPosRef.current) < 0.02) {
          cameraDesiredPosRef.current = null;
        }
      }
      controls.update();

      if (isPlayingRef.current) {
        let nextP = progressRef.current + dt * 0.055;
        if (nextP >= 1) {
          nextP = 1;
          setIsPlaying(false);
          isPlayingRef.current = false;
        }
        progressRef.current = nextP;
        setProgress(nextP);
      }

      if (isAnatomy) {
        const activeId = selectedOrganRef.current;
        digestiveMeshes.forEach(({ organId, mat }) => {
          if (organId === activeId) {
            mat.emissive.set(ORGANS[organId].color);
            mat.emissiveIntensity = 0.25 + 0.14 * Math.sin(elapsed * 4.5);
          } else {
            mat.emissive.set("#000000");
            mat.emissiveIntensity = 0;
          }
        });

        const t = Math.max(0, Math.min(1, progressRef.current));
        const pos = foodPath.getPointAt(t);
        bolusMesh.position.copy(pos);

        const baseCol = new THREE.Color(selectedFoodRef.current.color);
        const chymeCol = new THREE.Color("#eab308");
        const wasteCol = new THREE.Color("#78350f");
        if (t < 0.45) {
          bolusMat.color.copy(baseCol).lerp(chymeCol, t / 0.45);
        } else {
          bolusMat.color.copy(chymeCol).lerp(wasteCol, (t - 0.45) / 0.55);
        }
        bolusMat.emissive.copy(bolusMat.color);
        bolusMesh.scale.setScalar(1 + 0.16 * Math.sin(elapsed * 6));
      } else {
        nutrients.forEach((n) => {
          n.phase = (n.phase + dt * n.speed) % 1;
          const [vx, vz] = villusPositions[n.villusIdx];
          if (n.phase < 0.45) {
            const u = n.phase / 0.45;
            const startX = vx + (n.kind === "fat" ? 0 : n.kind === "glucose" ? -0.75 : 0.75);
            const targetX = vx + (n.kind === "fat" ? 0 : n.kind === "glucose" ? -0.22 : 0.22);
            n.mesh.position.set(
              THREE.MathUtils.lerp(startX, targetX, u),
              THREE.MathUtils.lerp(1.45, 0.55, u),
              vz + 0.25 * (1 - u)
            );
          } else {
            const u = (n.phase - 0.45) / 0.55;
            const xOff = n.kind === "fat" ? 0 : n.kind === "glucose" ? -0.22 : 0.22;
            n.mesh.position.set(vx + xOff, THREE.MathUtils.lerp(0.55, -1.1, u), vz);
          }
        });
      }

      renderer.render(scene, camera);
    };
    animate();

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      ro.disconnect();
      controls.removeEventListener("start", onControlStart);
      renderer.domElement.removeEventListener("pointerdown", onPointerDown);
      controls.dispose();
      pmrem.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  const activeOrganInfo = ORGANS[selectedOrgan];

  return (
    <div className="w-full max-w-full flex flex-col lg:flex-row bg-slate-950 text-slate-100 rounded-2xl overflow-hidden border border-slate-800 shadow-xl">
      {/* LEFT: 3D VIEWPORT + DEDICATED RESPONSIVE CONTROLS BAR */}
      <div className="flex-1 min-w-0 flex flex-col bg-slate-950">
        {/* Top Mode Bar (cleanly outside canvas so it never overlaps on mobile) */}
        <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2.5 bg-slate-900/95 border-b border-slate-800">
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              onClick={() => setViewMode("anatomy")}
              className={`flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                viewMode === "anatomy"
                  ? "bg-rose-600 text-white shadow"
                  : "bg-slate-800 text-slate-200 hover:bg-slate-700"
              }`}
            >
              <Activity className="w-3.5 h-3.5" />
              3D Digestive System
            </button>
            <button
              onClick={() => setViewMode("villi")}
              className={`flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                viewMode === "villi"
                  ? "bg-emerald-600 text-white shadow"
                  : "bg-slate-800 text-slate-200 hover:bg-slate-700"
              }`}
            >
              <Microscope className="w-3.5 h-3.5" />
              Villi Microscope
            </button>
          </div>
          <button
            onClick={() => setShowLabels((v) => !v)}
            className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-bold transition ${
              showLabels
                ? "bg-sky-600 text-white"
                : "bg-slate-800 text-slate-300 hover:bg-slate-700"
            }`}
          >
            <Tag className="w-3.5 h-3.5" />
            {showLabels ? "Labels ON" : "Labels OFF"}
          </button>
        </div>

        {/* 3D Canvas */}
        <div className="relative w-full h-[340px] sm:h-[460px] lg:h-[540px] bg-[#0f172a]">
          <div ref={mountRef} className="w-full h-full" />

          {loadingGlb && viewMode === "anatomy" && (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-slate-950/75 backdrop-blur-sm z-20">
              <div className="w-8 h-8 border-4 border-rose-500 border-t-transparent rounded-full animate-spin mb-2" />
              <span className="text-xs font-bold text-white">Loading Real 3D Human Digestive Anatomy...</span>
            </div>
          )}
        </div>

        {/* Bottom Playback & Stage Bar (responsive, never overlaps 3D scene) */}
        <div className="flex flex-wrap items-center justify-between gap-2 bg-slate-900 border-t border-slate-800 px-3 py-2.5">
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => {
                if (progress >= 0.99) {
                  setProgress(0);
                  progressRef.current = 0;
                }
                setViewMode("anatomy");
                setIsPlaying((p) => !p);
              }}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-gradient-to-r from-rose-600 to-orange-500 hover:from-rose-500 hover:to-orange-400 text-white text-xs font-black shadow transition"
            >
              {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              {isPlaying
                ? "Pause Digestion"
                : progress > 0 && progress < 0.99
                ? "Resume Digestion"
                : `Eat & Digest ${selectedFood.name}`}
            </button>
            <button
              onClick={() => handleJumpStage(currentStage.index - 1)}
              className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200"
              title="Previous Stage"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              onClick={() => handleJumpStage(currentStage.index + 1)}
              className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200"
              title="Next Stage"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
            <button
              onClick={handleReset}
              className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200"
              title="Reset Simulation"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>

          <div className="flex-1 min-w-[130px] max-w-[240px] flex items-center gap-2">
            <div className="flex-1 h-2 bg-slate-800 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-rose-500 via-amber-400 to-emerald-400 transition-all duration-150"
                style={{ width: `${Math.round(progress * 100)}%` }}
              />
            </div>
            <span className="text-[11px] font-mono font-bold text-amber-300 w-9 text-right">
              {Math.round(progress * 100)}%
            </span>
          </div>
        </div>
      </div>

      {/* RIGHT: EDUCATIONAL DASHBOARD */}
      <div className="w-full lg:w-[360px] xl:w-[390px] bg-slate-900 border-t lg:border-t-0 lg:border-l border-slate-800 p-4 flex flex-col gap-3.5 lg:overflow-y-auto lg:max-h-[650px]">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-sm font-black text-white flex items-center gap-1.5">
              <Utensils className="w-4 h-4 text-rose-400" />
              Digestive System &amp; Nutrition
            </h3>
            <p className="text-[11px] text-slate-400">
              Click any real 3D organ or select a food to trace digestion.
            </p>
          </div>
          {completed && (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[10px] font-bold">
              <CheckCircle2 className="w-3 h-3" /> Explored
            </span>
          )}
        </div>

        {/* Food Selector */}
        <div className="bg-slate-950/70 border border-slate-800 rounded-xl p-3">
          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-2">
            Select Food to Digest
          </div>
          <div className="grid grid-cols-3 gap-1.5">
            {FOODS.map((food) => (
              <button
                key={food.id}
                onClick={() => setSelectedFood(food)}
                className={`px-2 py-1.5 rounded-lg text-xs font-bold border transition text-center ${
                  selectedFood.id === food.id
                    ? "bg-rose-600/25 border-rose-500 text-white"
                    : "bg-slate-900 border-slate-800 text-slate-300 hover:border-slate-600"
                }`}
              >
                <span
                  className="inline-block w-2 h-2 rounded-full mr-1.5"
                  style={{ backgroundColor: food.color }}
                />
                {food.name}
              </button>
            ))}
          </div>

          <div className="mt-2.5 space-y-1.5 text-[11px]">
            <div className="flex justify-between text-slate-300">
              <span>Carbs {selectedFood.carbs}%</span>
              <span>Protein {selectedFood.protein}%</span>
              <span>Fat {selectedFood.fat}%</span>
              <span>Fiber {selectedFood.fiber}%</span>
            </div>
            <div className="w-full h-2 rounded-full overflow-hidden flex bg-slate-800">
              <div style={{ width: `${selectedFood.carbs}%` }} className="bg-amber-400" />
              <div style={{ width: `${selectedFood.protein}%` }} className="bg-sky-400" />
              <div style={{ width: `${selectedFood.fat}%` }} className="bg-lime-400" />
              <div style={{ width: `${selectedFood.fiber}%` }} className="bg-emerald-500" />
            </div>
            <p className="text-slate-300 leading-snug pt-0.5">
              <strong className="text-amber-300">{selectedFood.primaryDigestion}:</strong>{" "}
              {selectedFood.summary}
            </p>
            <button
              onClick={() => {
                setViewMode("anatomy");
                if (progress >= 0.99) {
                  setProgress(0);
                  progressRef.current = 0;
                }
                setIsPlaying((p) => !p);
              }}
              className="w-full mt-2 flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl bg-gradient-to-r from-rose-600 to-orange-500 hover:from-rose-500 hover:to-orange-400 text-white text-xs font-black shadow-md transition"
            >
              {isPlaying ? <Pause className="w-4 h-4" /> : <Utensils className="w-4 h-4" />}
              {isPlaying ? "Pause Eating & Digestion" : `Start Eating ${selectedFood.name}`}
            </button>
          </div>
        </div>

        {/* Current Digestion Stage */}
        <div className="bg-rose-950/35 border border-rose-500/30 rounded-xl p-3">
          <div className="text-[11px] font-bold uppercase tracking-wider text-rose-300 mb-1">
            Current Stage ({visitedStages.size}/7 visited)
          </div>
          <div className="text-xs font-black text-white">{currentStage.title}</div>
          <p className="text-[11px] text-slate-300 mt-1 leading-relaxed">
            {currentStage.processDetail}
          </p>
        </div>

        {/* Organ Explorer */}
        <div className="bg-slate-950/70 border border-slate-800 rounded-xl p-3">
          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-2">
            Organ Explorer (Click 3D or Select)
          </div>
          <div className="flex flex-wrap gap-1 mb-2.5">
            {(Object.keys(ORGANS) as OrganId[]).map((id) => (
              <button
                key={id}
                onClick={() => handleSelectOrgan(id)}
                className={`px-2 py-1 rounded-md text-[10px] font-bold border transition ${
                  selectedOrgan === id
                    ? "bg-sky-600/30 border-sky-400 text-white"
                    : "bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-200"
                }`}
              >
                {ORGANS[id].name.split(" ")[0]}
              </button>
            ))}
          </div>
          <div className="bg-slate-900/90 border border-slate-800 rounded-lg p-2.5">
            <div className="text-xs font-black text-sky-300">{activeOrganInfo.name}</div>
            <div className="text-[10px] font-bold text-amber-300 mt-0.5">
              Role: {activeOrganInfo.role} • Secretions: {activeOrganInfo.juices}
            </div>
            <p className="text-[11px] text-slate-300 mt-1 leading-relaxed">
              {activeOrganInfo.description}
            </p>
          </div>
        </div>

        {viewMode === "villi" && (
          <div className="bg-emerald-950/40 border border-emerald-500/30 rounded-xl p-3">
            <div className="text-xs font-black text-emerald-300 flex items-center gap-1.5 mb-1">
              <Sparkles className="w-3.5 h-3.5" />
              Microscopic Villi Absorption
            </div>
            <ul className="text-[11px] text-slate-300 space-y-1">
              <li>
                <span className="inline-block w-2 h-2 rounded-full bg-amber-400 mr-1.5" />
                <strong>Glucose</strong> enters red/blue blood capillaries for body energy.
              </li>
              <li>
                <span className="inline-block w-2 h-2 rounded-full bg-sky-400 mr-1.5" />
                <strong>Amino Acids</strong> enter blood capillaries for tissue repair.
              </li>
              <li>
                <span className="inline-block w-2 h-2 rounded-full bg-lime-400 mr-1.5" />
                <strong>Fatty Acids</strong> enter the central green lacteal vessel.
              </li>
            </ul>
          </div>
        )}
      </div>
    </div>
  );
};
