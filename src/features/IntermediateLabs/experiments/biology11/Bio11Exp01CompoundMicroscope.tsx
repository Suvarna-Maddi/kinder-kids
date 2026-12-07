// experiments/biology11/Bio11Exp01CompoundMicroscope.tsx
// Official NCERT Class XI Biology Laboratory Manual — Exercise 1:
// "To study parts of a compound microscope" (kelm301.pdf, Book pp. 5–7, PDF pp. 15–17; CBSE 2026–27 Part B Spotting #1)
// Features a realistic multi-part interactive 3D Compound Light Microscope, synchronized live eyepiece optical simulator,
// all 14 official NCERT Fig. 1.1 clickable 3D parts, magnification observation logger, and verbatim NCERT assessment questions.

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import {
  AlertTriangle,
  CheckCircle2,
  Eye,
  Focus,
  Info,
  Microscope,
  Plus,
  RotateCw,
  Sparkles,
  Sun,
  Target,
} from "lucide-react";
import { Biology3DViewport, makeInteractive3D } from "../../framework/biology/Biology3DViewport";
import { BiologyLabShell } from "../../framework/biology/BiologyLabShell";
import {
  createBiologyMaterials,
  createGlassSlideMesh,
  createMicroscopeCleaningKit,
} from "../../framework/biology/biologyMeshes";
import {
  BiologyCameraPreset,
  BiologyExperimentSpec,
  BiologyGuidedStep,
  BiologyHotspot3D,
  BiologyLabMode,
} from "../../framework/biology/biologyTypes";

type EyepiecePower = 5 | 10 | 15;
type ObjectivePower = 10 | 40 | 100;

interface MicroscopeLiveState {
  cleanedBody: boolean;
  cleanedLenses: boolean;
  slideMounted: boolean;
  eyepiece: EyepiecePower;
  objective: ObjectivePower;
  coarseFocus: number; // 0 (lowest/closest to slide) to 100 (highest)
  fineFocus: number; // -10 to +10 micro-tuning
  inclinationDeg: number; // 0 to 35 degrees
  irisAperture: number; // 15% to 100%
  mirrorAngle: number; // -35 to +35 degrees (optimum near 0)
  slideX: number; // -1 to +1
  slideY: number; // -1 to +1
  highlightedPartId: string | null;
}

interface MagnificationLogRow {
  id: string;
  eyepiece: EyepiecePower;
  objective: ObjectivePower;
  totalMag: number;
  focusQuality: string;
  irisSetting: number;
}

const OPTIMUM_FOCUS_BY_OBJ: Record<ObjectivePower, number> = {
  10: 64,
  40: 36,
  100: 18,
};

const DANGER_LOW_BY_OBJ: Record<ObjectivePower, number> = {
  10: 14,
  40: 21,
  100: 11,
};

const CAMERA_PRESETS: BiologyCameraPreset[] = [
  { id: "overview", label: "Full Lab View", azimuth: 0.58, elevation: 0.28, distance: 8.6, lookAt: [0, 2.05, 0] },
  { id: "optical", label: "Optical Head", azimuth: 0.42, elevation: 0.22, distance: 5.0, lookAt: [0.25, 3.4, 0] },
  { id: "stage", label: "Stage & Objectives", azimuth: 0.72, elevation: 0.24, distance: 4.5, lookAt: [0.35, 1.95, 0] },
  { id: "substage", label: "Condenser & Mirror", azimuth: 0.85, elevation: 0.08, distance: 4.6, lookAt: [0.3, 1.05, 0] },
  { id: "knobs", label: "Focus Knobs", azimuth: 1.38, elevation: 0.22, distance: 5.2, lookAt: [-0.45, 2.55, 0] },
];

// All 14 official NCERT Fig. 1.1 parts (kelm301.pdf, Book p. 6)
const MICROSCOPE_HOTSPOTS: BiologyHotspot3D[] = [
  {
    id: "eyepiece",
    label: "Eye piece (Ocular lens)",
    shortLabel: "Eye piece",
    category: "optical",
    position: [0.5, 4.55, 0],
    summary: "Removable upper lens (5×, 10×, or 15×) through which the observer views the magnified real image.",
    ncertDetail: "NCERT Book p. 6: 'The tube has an ocular or eye piece of specific magnification (5X, 10X or 15X). Eye piece with pointer are also available.'",
    focusCamera: CAMERA_PRESETS[1],
  },
  {
    id: "body-tube",
    label: "Body tube",
    shortLabel: "Body tube",
    category: "mechanical",
    position: [0.5, 3.65, 0],
    summary: "Movable cylindrical metal tube holding the eyepiece at the top and nosepiece/objectives at the bottom.",
    ncertDetail: "NCERT Book p. 6: 'The body of the microscope consists of a movable tubular body tube raised on rack and pinion mechanism.'",
    focusCamera: CAMERA_PRESETS[1],
  },
  {
    id: "coarse-knob",
    label: "Coarse adjustment knob",
    shortLabel: "Coarse knob",
    category: "mechanical",
    position: [-0.32, 3.2, 0.42],
    summary: "Large rack-and-pinion wheel that rapidly moves the body tube up/down for initial focusing under low power (10×).",
    ncertDetail: "NCERT Book p. 7: 'The object is first viewed under lower magnification using the coarse adjustment.'",
    focusCamera: CAMERA_PRESETS[4],
  },
  {
    id: "fine-knob",
    label: "Fine adjustment knob",
    shortLabel: "Fine knob",
    category: "mechanical",
    position: [-0.62, 2.48, 0.36],
    summary: "Small precision micrometer wheel for razor-sharp focusing, mandatory at high power (40× / 100×).",
    ncertDetail: "NCERT Book p. 7: 'While viewing at higher magnification, only fine adjustment knob is used for fine focus tuning.'",
    focusCamera: CAMERA_PRESETS[4],
  },
  {
    id: "nose-piece",
    label: "Revolving nose piece",
    shortLabel: "Nose piece",
    category: "mechanical",
    position: [0.5, 2.82, 0],
    summary: "Circular rotating turret at the lower end of the body tube carrying the objective lenses.",
    ncertDetail: "NCERT Book p. 6: 'Two objective lenses 10X, 40X or 45X are mounted on a revolving nose piece at the lower end.'",
    focusCamera: CAMERA_PRESETS[2],
  },
  {
    id: "objective-lens",
    label: "Objective lens (10× / 40× / 100×)",
    shortLabel: "Objective lens",
    category: "optical",
    position: [0.5, 2.38, 0.14],
    summary: "Primary magnifying lens closest to the specimen slide producing an enlarged real inverted image inside the body tube.",
    ncertDetail: "NCERT Book pp. 6–7: '10X, 40X or 45X are mounted on a revolving nose piece. Some microscopes also have a third 100X oil immersion lens.'",
    focusCamera: CAMERA_PRESETS[2],
  },
  {
    id: "vertical-arm",
    label: "Vertical arm (Limb)",
    shortLabel: "Vertical arm",
    category: "mechanical",
    position: [-0.92, 2.35, 0],
    summary: "Curved C-shaped structural frame supporting the body tube and stage; used for carrying the microscope safely.",
    ncertDetail: "NCERT Book p. 5: 'The microscope has a strong basal foot and a vertical arm joined by an inclination joint.'",
    focusCamera: CAMERA_PRESETS[0],
  },
  {
    id: "stage",
    label: "Stage",
    shortLabel: "Stage",
    category: "mechanical",
    position: [0.95, 1.88, 0.52],
    summary: "Flat black metallic platform attached to the arm on which the glass specimen slide is placed.",
    ncertDetail: "NCERT Book p. 5: 'The stage of the microscope is round/rectangular/square shaped and is fixed to the arm.'",
    focusCamera: CAMERA_PRESETS[2],
  },
  {
    id: "stage-hole",
    label: "Stage aperture (Hole)",
    shortLabel: "Hole",
    category: "optical",
    position: [0.5, 1.89, 0],
    summary: "Central circular glass-covered opening in the stage allowing concentrated light rays to pass up through the specimen.",
    ncertDetail: "NCERT Book p. 5: 'In the centre of the stage is a small circular hole covered with glass for passage of light.'",
    focusCamera: CAMERA_PRESETS[2],
  },
  {
    id: "clip",
    label: "Stage clips",
    shortLabel: "Clip",
    category: "mechanical",
    position: [0.3, 1.98, 0.44],
    summary: "Twin flexible metallic spring clips that hold the glass slide securely in position on the stage.",
    ncertDetail: "NCERT Book p. 5: 'The stage is provided with two clips or mechanical device to fix and hold the slide firmly in position.'",
    focusCamera: CAMERA_PRESETS[2],
  },
  {
    id: "condenser-iris",
    label: "Iris diaphragm & condenser",
    shortLabel: "Iris & Condenser",
    category: "optical",
    position: [0.5, 1.48, 0.25],
    summary: "Sub-stage lens system converging parallel rays onto the specimen, paired with a pin-controlled iris regulating light aperture.",
    ncertDetail: "NCERT Book pp. 5–6: 'The condenser converges parallel light rays onto the object through the iris diaphragm, which regulates aperture size.'",
    focusCamera: CAMERA_PRESETS[3],
  },
  {
    id: "mirror",
    label: "Plano-concave mirror",
    shortLabel: "Mirror",
    category: "optical",
    position: [0.5, 0.72, 0.22],
    summary: "Adjustable dual-sided mirror reflecting ambient/lamp light upwards through the iris diaphragm and condenser.",
    ncertDetail: "NCERT Book p. 6: 'An adjustable mirror is fitted below the condensor. It has plano-concave surfaces to focus converging rays of light.'",
    focusCamera: CAMERA_PRESETS[3],
  },
  {
    id: "inclination-joint",
    label: "Inclination joint",
    shortLabel: "Inclination joint",
    category: "mechanical",
    position: [-0.82, 1.02, 0.16],
    summary: "Hinge pivot connecting the basal pillar to the vertical arm, letting the observer tilt the microscope comfortably.",
    ncertDetail: "NCERT Book p. 5: 'The arm can be tilted to different angles for its convenient usage via the inclination joint.'",
    focusCamera: CAMERA_PRESETS[3],
  },
  {
    id: "basal-foot",
    label: "Basal foot (Base)",
    shortLabel: "Basal Foot",
    category: "mechanical",
    position: [-0.15, 0.18, 0.68],
    summary: "Heavy horseshoe-shaped cast-iron base that stabilizes and supports the entire weight of the microscope.",
    ncertDetail: "NCERT Book p. 5 & Q4: 'The strong basal foot provides stability and supports the entire weight of the microscope.'",
    focusCamera: CAMERA_PRESETS[0],
  },
];

const EXPERIMENT_SPEC: BiologyExperimentSpec = {
  id: "bio-11-ex01-compound-microscope",
  classLevel: 11,
  reference: {
    exerciseNumber: "Exercise 1",
    exactTitle: "To study parts of a compound microscope",
    sourcePdf: "kelm301.pdf",
    pdfPage: "pp. 15–17",
    bookPage: "pp. 5–7",
    sourceUrl: "https://ncert.nic.in/pdf/publication/sciencelaboratorymanuals/classXI/biology/kelm301.pdf",
    syllabusStatus: "cbse_prescribed_spotting",
    cbseMappingNote: "CBSE 2026–27 Class XI Part B Spotting #1",
    chapterTopic: "Microscopy & Optical Instrumentation",
    biologyLabSection: "botany",
  },
  difficulty: "foundational",
  estimatedMinutes: 25,
  xpReward: 150,
  badgeTitle: "Optical Microscopist",
  badgeIcon: "🔬",
  learningObjectives: [
    "Identify and describe all 14 mechanical and optical parts of a monocular compound microscope (NCERT Fig. 1.1).",
    "Clean the microscope body and optical lenses safely using silk cloth, lens cleaning fluid, and lens paper.",
    "Operate the revolving nosepiece, coarse/fine adjustment knobs, iris diaphragm, condenser, and plano-concave mirror.",
    "Calculate total magnification (Eyepiece × Objective) accurately and avoid objective-slide collision at high power.",
  ],
  scientificBackground:
    "Biological cells, tissues, and microorganisms are far smaller than the resolving limit of the unaided human eye (~0.1 mm). A monocular, mono-objective compound microscope is the foundational instrument of every Class 11 & 12 Botany and Zoology laboratory, using two cascaded converging lens systems to reveal cellular detail clearly.",
  scientificPrinciple:
    "Magnified and real images of minute objects are obtained using a combination of lenses. A compound microscope is a complex assemblage of an objective lens (forming a real, inverted, magnified intermediate image inside the body tube) and an ocular/eyepiece lens (further magnifying that intermediate image into a highly enlarged virtual image for the observer).",
  whyItWorks:
    "Light reflected by the plano-concave mirror passes through the adjustable iris diaphragm and Abbé condenser to evenly illuminate the translucent slide specimen. Because total magnification equals Eyepiece × Objective, rotating a higher-power objective onto the optical axis dramatically multiplies magnification while narrowing working distance and depth of field—requiring precision fine focusing.",
  keyTerms: [
    {
      term: "Compound Magnification",
      definition: "Product of ocular (eyepiece) power and objective power: M = M_eyepiece × M_objective (e.g., 10× × 40× = 400×).",
    },
    {
      term: "Rack-and-Pinion Mechanism",
      definition: "Precision toothed gear assembly driven by coarse and fine knobs that moves the body tube smoothly along the optical axis.",
    },
    {
      term: "Iris Diaphragm",
      definition: "Adjustable overlapping metallic blades below the stage controlling aperture diameter, light intensity, and contrast (NCERT Fig. 1.2).",
    },
    {
      term: "Abbé Condenser",
      definition: "Sub-stage system of two or more converging lenses focusing parallel light rays cleanly onto the specimen.",
    },
    {
      term: "Plano-Concave Mirror",
      definition: "Dual-faced mirror: plane surface used with strong light/condenser; concave surface converges diffuse daylight without a condenser.",
    },
    {
      term: "Oil Immersion Lens (100×)",
      definition: "High-numerical-aperture objective used with cedarwood/immersion oil to minimize light refraction loss at ultra-high magnification.",
    },
  ],
  apparatus: [
    {
      name: "Monocular Compound Microscope",
      specification: "5×/10×/15× ocular; 10×, 40×, 100× objectives",
      purpose: "Primary optical instrument for inspecting microscopic cells and tissues.",
    },
    {
      name: "Silk Cloth",
      specification: "Lint-free soft fabric",
      purpose: "Removes dust from the metallic body tube, arm, stage, and basal foot.",
    },
    {
      name: "Lens Cleaning Fluid & Lens Paper",
      specification: "Optical-grade solvent & tissue",
      purpose: "Cleans eyepiece, objectives, condenser, and mirror without scratching optical glass.",
    },
    {
      name: "Prepared / Temporary Glass Slide",
      specification: "Stained Onion Epidermal Peel",
      purpose: "Practicing slide mounting, clip fixation, coarse/fine focusing, and magnification switching.",
    },
  ],
  expectedResult:
    "All 14 mechanical and optical parts of the monocular compound microscope were identified, cleaned, and operated smoothly. Total magnification was verified as M = Eyepiece × Objective across low power (100×), high power (400×), and oil immersion (1000×) settings.",
  conclusion:
    "Correct illumination (mirror + iris diaphragm + condenser) paired with coarse focusing at low power (10×) followed strictly by fine adjustment at high power (40×/100×) yields sharp, distortion-free cellular images while protecting slides and objective lenses.",
  precautions: [
    "Always clean the lenses before and after using the microscope.",
    "For cleaning lenses, always use lens cleaning fluid and lens cleaning paper—never rough cloth or fingers.",
    "While observing, the objective lens should be carefully adjusted so as to avoid touching the slide lest it breaks the slide.",
    "Always focus first under low power (10×) with coarse adjustment, then switch to 40× and use ONLY the fine adjustment knob.",
    "Never focus direct sunlight with the mirror into the body tube, as concentrated solar rays can injure the eye.",
    "Always put back the microscope in its protective case after use.",
  ],
  ncertPrecautionsCount: 4,
  mcqs: [
    {
      id: "mcq-1",
      question: "Which of the following parts provides support and supports the weight of a microscope?",
      options: ["Arm", "Stage", "Body tube", "Foot"],
      correctIndex: 3,
      explanation: "The heavy horseshoe-shaped basal foot supports the entire weight and keeps the microscope stable on the laboratory table (NCERT Q4).",
      fromNcert: true,
    },
    {
      id: "mcq-2",
      question: "To which part of a microscope are the objective lenses fitted?",
      options: ["Nose piece", "Diaphragm", "Stage", "Arm"],
      correctIndex: 0,
      explanation: "The objective lenses (10×, 40×, 100×) are screwed into the circular revolving nose piece at the base of the body tube (NCERT Q5).",
      fromNcert: true,
    },
    {
      id: "mcq-3",
      question: "Magnification power of a compound microscope is calculated by:",
      options: [
        "Magnifying power of eye piece × magnifying power of mirror",
        "Magnifying power of eye piece × magnifying power of objective",
        "Magnifying power of objective × magnifying power of plane mirror",
        "Magnifying power of condenser × magnifying power of stage",
      ],
      correctIndex: 1,
      explanation: "Total magnification is the product of eyepiece magnification and objective lens magnification (NCERT Q6).",
      fromNcert: true,
    },
    {
      id: "mcq-4",
      question: "What total magnification is achieved when a 15× eye piece and a 40× objective are used together?",
      options: ["55×", "200×", "400×", "600×"],
      correctIndex: 3,
      explanation: "Total magnification = 15 × 40 = 600× (NCERT Q1).",
      fromNcert: true,
    },
    {
      id: "mcq-5",
      question: "While observing a specimen under the 40× high-power objective, which knob should be used for sharp focus?",
      options: [
        "Only the coarse adjustment knob",
        "Only the fine adjustment knob",
        "The inclination joint",
        "The stage clip",
      ],
      correctIndex: 1,
      explanation: "At high power the objective sits very close to the coverslip; using the coarse knob risks smashing the glass slide. Only fine adjustment should be used.",
    },
  ],
  specimenQuestions: [
    {
      id: "sp-1",
      prompt: "Click the numbered pin on the 3D microscope that holds and rotates the 10×, 40×, and 100× objective lenses.",
      targetHotspotId: "nose-piece",
      hint: "Look at the circular turret at the bottom of the body tube just above the objectives.",
      explanation: "That is the Revolving Nose Piece — it clicks each objective cleanly into optical alignment.",
    },
    {
      id: "sp-2",
      prompt: "Click the numbered pin for the sub-stage assembly that converges light rays and regulates aperture diameter.",
      targetHotspotId: "condenser-iris",
      hint: "Look directly underneath the black stage platform above the mirror.",
      explanation: "That is the Iris Diaphragm & Condenser, which controls both light cone convergence and contrast.",
    },
    {
      id: "sp-3",
      prompt: "Click the numbered pin for the knob that MUST be used for fine tuning at 40× high power.",
      targetHotspotId: "fine-knob",
      hint: "It is the smaller precision wheel located below the larger coarse adjustment knob on the arm.",
      explanation: "That is the Fine Adjustment Knob, moving the body tube by micrometers for razor-sharp focus.",
    },
    {
      id: "sp-4",
      prompt: "Click the numbered pin for the hinge that lets you tilt the microscope arm for comfortable viewing.",
      targetHotspotId: "inclination-joint",
      hint: "Look near the lower back pillar joining the curved arm to the heavy horseshoe base.",
      explanation: "That is the Inclination Joint connecting the basal pillar to the vertical arm.",
    },
  ],
  vivaQuestions: [
    {
      id: "v1",
      question: "What is the magnification achieved when a 15× eye piece and a 40× objective are used together?",
      answer: "Total magnification = Eyepiece × Objective = 15 × 40 = 600×.",
      fromNcert: true,
    },
    {
      id: "v2",
      question: "What would happen if direct sun rays are focused by the mirror into the body tube?",
      answer: "Direct concentrated sunlight produces blinding glare and intense focal heat that can permanently damage the observer's retina and overheat optical lenses or kill living specimens.",
      fromNcert: true,
    },
    {
      id: "v3",
      question: "What is the difference between a dissecting microscope and a compound microscope?",
      answer: "A dissecting (simple) microscope has a single magnifying lens system (typically 5×–20×) forming an erect image for gross floral/animal dissection, whereas a compound microscope uses two cascaded lens systems (objective + ocular) giving 100×–1000× inverted high-resolution images of cells and tissues.",
      fromNcert: true,
    },
    {
      id: "v4",
      question: "Why should lens cleaning paper and lens fluid be used instead of a normal handkerchief?",
      answer: "Ordinary cloth traps abrasive dust particles that scratch delicate anti-reflective optical glass surfaces; lint-free lens paper with optical fluid cleans safely without scratching.",
    },
    {
      id: "v5",
      question: "When should you use the plane face vs concave face of the microscope mirror?",
      answer: "Use the plane mirror when a sub-stage condenser is present or with strong artificial light; use the concave mirror to converge diffuse daylight when no condenser is fitted.",
    },
  ],
};

/** Live high-resolution 2D Canvas Eyepiece Optical View synchronized with 3D microscope state */
const LiveEyepieceCanvas: React.FC<{ state: MicroscopeLiveState; focusError: number }> = ({
  state,
  focusError,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const size = 280;
    const cx = size / 2;
    const cy = size / 2;
    const radius = size / 2 - 8;

    ctx.clearRect(0, 0, size, size);

    // Outer eyepiece rim
    ctx.fillStyle = "#020617";
    ctx.fillRect(0, 0, size, size);

    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.clip();

    // Illumination physics from mirror alignment + iris aperture
    const mirrorAlign = Math.max(0.12, 1 - Math.abs(state.mirrorAngle) / 38);
    const irisFactor = 0.28 + (state.irisAperture / 100) * 0.72;
    const brightness = Math.min(1.05, mirrorAlign * irisFactor * 1.08);

    // Illuminated field background (warm optical lamp white)
    const bgGrad = ctx.createRadialGradient(cx, cy, 10, cx, cy, radius);
    const rCol = Math.round(252 * brightness);
    const gCol = Math.round(249 * brightness);
    const bCol = Math.round(236 * brightness);
    bgGrad.addColorStop(0, `rgb(${rCol},${gCol},${bCol})`);
    bgGrad.addColorStop(0.84, `rgb(${Math.round(rCol * 0.92)},${Math.round(gCol * 0.92)},${Math.round(bCol * 0.88)})`);
    bgGrad.addColorStop(1, `rgb(${Math.round(rCol * 0.55)},${Math.round(gCol * 0.55)},${Math.round(bCol * 0.55)})`);
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, size, size);

    if (state.slideMounted) {
      const totalMag = state.eyepiece * state.objective;
      // Scale cell grid proportionally to magnification
      const scale = Math.max(0.55, Math.min(3.6, totalMag / 160));
      const blurPx = Math.min(11, focusError * 0.32 + (state.cleanedLenses ? 0 : 2.2));
      ctx.save();
      ctx.filter = `blur(${blurPx.toFixed(1)}px)`;

      // Slight contrast boost when iris diaphragm is partially closed (real microscopy physics!)
      const contrastAlpha = Math.max(0.45, Math.min(1, 1.15 - (state.irisAperture / 100) * 0.32));

      const panX = state.slideX * 55 * scale;
      const panY = state.slideY * 55 * scale;

      const cellW = 54 * scale;
      const cellH = 26 * scale;

      // Draw realistic brick-like safranin-stained onion epidermal cells
      const cols = Math.ceil(size / cellW) + 4;
      const rows = Math.ceil(size / cellH) + 4;

      for (let row = -2; row < rows; row++) {
        const stagger = (row % 2) * (cellW * 0.48);
        for (let col = -2; col < cols; col++) {
          const x = col * cellW + stagger - panX - cellW;
          const y = row * cellH - panY - cellH;

          // Subtle translucent safranin cytoplasm tint
          ctx.fillStyle = `rgba(244, 63, 94, ${0.1 * contrastAlpha * brightness})`;
          ctx.fillRect(x + 1, y + 1, cellW - 2, cellH - 2);

          // Double cellulose cell wall
          ctx.strokeStyle = `rgba(159, 18, 57, ${0.72 * contrastAlpha * brightness})`;
          ctx.lineWidth = Math.max(1.2, 1.4 * scale * 0.65);
          ctx.strokeRect(x + 1.2, y + 1.2, cellW - 2.4, cellH - 2.4);

          // Inner vacuole sheen
          ctx.fillStyle = `rgba(255, 241, 242, ${0.28 * brightness})`;
          ctx.fillRect(x + 4, y + 4, cellW - 8, cellH - 8);

          // Deep crimson stained nucleus positioned near periphery (pushed by central vacuole)
          const seed = Math.abs(Math.sin(row * 12.9898 + col * 78.233) * 43758.5453) % 1;
          const nx = x + cellW * (0.22 + seed * 0.56);
          const ny = y + cellH * (0.3 + ((seed * 7) % 0.4));
          const nr = Math.max(2.5, 4.2 * scale);

          ctx.beginPath();
          ctx.arc(nx, ny, nr, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(136, 19, 55, ${0.88 * contrastAlpha * brightness})`;
          ctx.fill();

          // Nucleolus visible under high power (≥400×)
          if (totalMag >= 300) {
            ctx.beginPath();
            ctx.arc(nx + nr * 0.2, ny - nr * 0.15, nr * 0.34, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(76, 5, 25, ${0.95 * contrastAlpha * brightness})`;
            ctx.fill();
          }
        }
      }
      ctx.restore();
    } else {
      ctx.fillStyle = "rgba(100,116,139,0.72)";
      ctx.font = "bold 12px sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("No slide on stage", cx, cy - 4);
      ctx.font = "11px sans-serif";
      ctx.fillText("Click 'Mount Prepared Slide'", cx, cy + 14);
    }

    // Dust specks if lenses not yet cleaned (NCERT Step 1!)
    if (!state.cleanedLenses) {
      ctx.fillStyle = "rgba(71, 85, 105, 0.36)";
      [
        [95, 110, 4],
        [185, 92, 3],
        [160, 190, 5],
        [118, 175, 2.5],
      ].forEach(([dx, dy, dr]) => {
        ctx.beginPath();
        ctx.arc(dx, dy, dr, 0, Math.PI * 2);
        ctx.fill();
      });
    }

    // Authentic Eyepiece Pointer Needle (NCERT p. 6: "Eye piece with pointer are also available")
    ctx.strokeStyle = "#0f172a";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(size - 8, cy);
    ctx.lineTo(cx + 6, cy);
    ctx.stroke();

    ctx.restore();

    // Inner metallic bezel ring
    ctx.strokeStyle = "#334155";
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.stroke();
  }, [state, focusError]);

  return (
    <canvas
      ref={canvasRef}
      width={280}
      height={280}
      className="w-[220px] h-[220px] sm:w-[250px] sm:h-[250px] rounded-full shadow-lg border-4 border-slate-800 mx-auto"
    />
  );
};

export const Bio11Exp01CompoundMicroscope: React.FC = () => {
  const [mode, setMode] = useState<BiologyLabMode>("guided");
  const [state, setState] = useState<MicroscopeLiveState>({
    cleanedBody: false,
    cleanedLenses: false,
    slideMounted: false,
    eyepiece: 10,
    objective: 10,
    coarseFocus: 82,
    fineFocus: 0,
    inclinationDeg: 10,
    irisAperture: 70,
    mirrorAngle: 14,
    slideX: 0,
    slideY: 0,
    highlightedPartId: "eyepiece",
  });

  const [inspectedParts, setInspectedParts] = useState<Set<string>>(() => new Set(["eyepiece"]));
  const [magLogs, setMagLogs] = useState<MagnificationLogRow[]>([
    { id: "seed-1", eyepiece: 10, objective: 10, totalMag: 100, focusQuality: "Sharp (Low Power)", irisSetting: 70 },
  ]);

  // Interactive 3D Identify-the-Part Quiz State
  const [quizIndex, setQuizIndex] = useState(0);
  const [quizFeedback, setQuizFeedback] = useState<{ ok: boolean; msg: string } | null>(null);
  const [quizSolvedIds, setQuizSolvedIds] = useState<Set<string>>(() => new Set());

  const stateRef = useRef(state);
  stateRef.current = state;

  // World-space anchor map updated every frame so 3D hotspots track tilted/focused parts accurately
  const anchorObjectsRef = useRef<Record<string, THREE.Object3D>>({});

  // Compute real-time optical focus sharpness & slide collision danger
  const effectiveHeight = state.coarseFocus + state.fineFocus * 0.45;
  const targetHeight = OPTIMUM_FOCUS_BY_OBJ[state.objective];
  const focusError = Math.abs(effectiveHeight - targetHeight);
  const isSharpFocus = state.slideMounted && focusError <= 3.2 && Math.abs(state.mirrorAngle) <= 12;
  const isSlideCollisionRisk =
    state.slideMounted && effectiveHeight < DANGER_LOW_BY_OBJ[state.objective];
  const totalMagnification = state.eyepiece * state.objective;

  // Build Realistic Multi-Part 3D Monocular Compound Microscope (NCERT Fig. 1.1)
  const buildScene = useCallback((_scene: THREE.Scene, root: THREE.Group) => {
    const mats = createBiologyMaterials();
    const anchors: Record<string, THREE.Object3D> = {};

    const makeAnchor = (id: string, parent: THREE.Object3D, x: number, y: number, z: number) => {
      const a = new THREE.Object3D();
      a.position.set(x, y, z);
      parent.add(a);
      anchors[id] = a;
      return a;
    };

    const microscope = new THREE.Group();
    microscope.position.set(-0.35, 0, 0);
    root.add(microscope);

    // 1. BASAL FOOT (Heavy Cast-Iron Horseshoe Base)
    const footGroup = new THREE.Group();
    microscope.add(footGroup);

    const footShape = new THREE.Shape();
    footShape.moveTo(-1.15, -0.78);
    footShape.lineTo(1.22, -0.78);
    footShape.quadraticCurveTo(1.42, -0.78, 1.42, -0.54);
    footShape.lineTo(1.42, -0.34);
    footShape.quadraticCurveTo(1.42, -0.18, 1.15, -0.18);
    footShape.lineTo(-0.18, -0.18);
    footShape.quadraticCurveTo(-0.52, 0, -0.18, 0.18);
    footShape.lineTo(1.15, 0.18);
    footShape.quadraticCurveTo(1.42, 0.18, 1.42, 0.34);
    footShape.lineTo(1.42, 0.54);
    footShape.quadraticCurveTo(1.42, 0.78, 1.22, 0.78);
    footShape.lineTo(-1.15, 0.78);
    footShape.quadraticCurveTo(-1.52, 0.78, -1.52, 0);
    footShape.quadraticCurveTo(-1.52, -0.78, -1.15, -0.78);

    const footGeo = new THREE.ExtrudeGeometry(footShape, {
      depth: 0.24,
      bevelEnabled: true,
      bevelThickness: 0.05,
      bevelSize: 0.05,
      bevelSegments: 3,
    });
    footGeo.rotateX(Math.PI / 2);
    const footMesh = new THREE.Mesh(footGeo, mats.castIronBlack);
    footMesh.position.y = 0.29;
    footMesh.castShadow = true;
    footMesh.receiveShadow = true;
    footGroup.add(footMesh);

    // Rubber anti-vibration pads
    [
      [-1.15, 0.03, 0],
      [1.15, 0.03, -0.52],
      [1.15, 0.03, 0.52],
    ].forEach(([rx, ry, rz]) => {
      const pad = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.18, 0.06, 18), mats.rubberFoot);
      pad.position.set(rx, ry, rz);
      footGroup.add(pad);
    });
    makeAnchor("basal-foot", footGroup, 0.1, 0.2, 0.65);

    // 2. PILLAR & INCLINATION JOINT
    const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.3, 0.88, 24), mats.castIronBlack);
    pillar.position.set(-0.92, 0.68, 0);
    pillar.castShadow = true;
    microscope.add(pillar);

    // Inclination hinge pivot at (-0.92, 1.06, 0)
    const inclinationPivot = new THREE.Group();
    inclinationPivot.position.set(-0.92, 1.06, 0);
    microscope.add(inclinationPivot);

    const hingePin = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.62, 20), mats.chrome);
    hingePin.rotation.x = Math.PI / 2;
    inclinationPivot.add(hingePin);
    const hingeKnob = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.1, 20), mats.knurledBlack);
    hingeKnob.rotation.x = Math.PI / 2;
    hingeKnob.position.z = 0.33;
    inclinationPivot.add(hingeKnob);
    makeAnchor("inclination-joint", inclinationPivot, 0, 0, 0.35);

    // 3. CURVED VERTICAL ARM (Enamel Ivory / Brushed Lab Finish)
    const armCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(-0.24, 0.72, 0),
      new THREE.Vector3(-0.26, 1.62, 0),
      new THREE.Vector3(0.12, 2.38, 0),
      new THREE.Vector3(0.95, 2.66, 0),
      new THREE.Vector3(1.38, 2.64, 0),
    ]);
    const armMesh = new THREE.Mesh(
      new THREE.TubeGeometry(armCurve, 36, 0.19, 16, false),
      mats.enamelIvory
    );
    armMesh.castShadow = true;
    armMesh.receiveShadow = true;
    inclinationPivot.add(armMesh);
    makeAnchor("vertical-arm", inclinationPivot, -0.26, 1.4, 0.18);

    // Lower arm flange connecting arm to stage & substage tailpiece
    const lowerArmStrut = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.18, 0.36), mats.castIronBlack);
    lowerArmStrut.position.set(0.48, 0.8, 0);
    lowerArmStrut.castShadow = true;
    inclinationPivot.add(lowerArmStrut);

    const tailpiece = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.15, 0.2), mats.castIronBlack);
    tailpiece.position.set(1.02, 0.22, 0);
    inclinationPivot.add(tailpiece);

    // 4. STAGE, APERTURE HOLE, STAGE CLIPS & PREPARED GLASS SLIDE
    const stageGroup = new THREE.Group();
    stageGroup.position.set(1.38, 0.88, 0);
    inclinationPivot.add(stageGroup);

    // Square anodized black stage with central circular hole
    const stageShape = new THREE.Shape();
    stageShape.moveTo(-0.92, -0.88);
    stageShape.lineTo(0.92, -0.88);
    stageShape.lineTo(0.92, 0.88);
    stageShape.lineTo(-0.92, 0.88);
    stageShape.closePath();
    const stageHolePath = new THREE.Path();
    stageHolePath.absarc(0, 0, 0.25, 0, Math.PI * 2, true);
    stageShape.holes.push(stageHolePath);

    const stageGeo = new THREE.ExtrudeGeometry(stageShape, {
      depth: 0.11,
      bevelEnabled: true,
      bevelThickness: 0.018,
      bevelSize: 0.018,
      bevelSegments: 2,
    });
    stageGeo.rotateX(Math.PI / 2);
    const stageMesh = new THREE.Mesh(stageGeo, mats.anodizedStage);
    stageMesh.position.y = 0.055;
    stageMesh.castShadow = true;
    stageMesh.receiveShadow = true;
    stageGroup.add(stageMesh);

    // Glass disc inside stage hole
    const holeGlass = new THREE.Mesh(
      new THREE.CylinderGeometry(0.25, 0.25, 0.025, 24),
      mats.opticalGlass
    );
    holeGlass.position.y = 0.04;
    stageGroup.add(holeGlass);
    makeAnchor("stage", stageGroup, 0.72, 0.08, 0.62);
    makeAnchor("stage-hole", stageGroup, 0, 0.08, 0);

    // Twin Spring Stage Clips
    [-0.45, 0.45].forEach((cz) => {
      const clipBase = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.08, 12), mats.chrome);
      clipBase.position.set(-0.62, 0.09, cz);
      stageGroup.add(clipBase);

      const clipArm = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.022, 0.08), mats.chrome);
      clipArm.position.set(-0.2, 0.115, cz * 0.82);
      clipArm.rotation.y = cz > 0 ? 0.14 : -0.14;
      clipArm.castShadow = true;
      stageGroup.add(clipArm);
    });
    makeAnchor("clip", stageGroup, -0.25, 0.16, 0.42);

    // Prepared Glass Slide (movable X/Y on stage)
    const slideMesh = createGlassSlideMesh(0xe11d48, "Onion Peel");
    slideMesh.position.set(0, 0.085, 0);
    stageGroup.add(slideMesh);

    // 5. SUB-STAGE CONDENSER & IRIS DIAPHRAGM
    const condenserGroup = new THREE.Group();
    condenserGroup.position.set(1.38, 0.52, 0);
    inclinationPivot.add(condenserGroup);

    const condHousing = new THREE.Mesh(
      new THREE.CylinderGeometry(0.32, 0.36, 0.36, 28),
      mats.castIronBlack
    );
    condHousing.castShadow = true;
    condenserGroup.add(condHousing);

    const condLens = new THREE.Mesh(
      new THREE.SphereGeometry(0.24, 24, 16, 0, Math.PI * 2, 0, Math.PI / 2),
      mats.opticalGlass
    );
    condLens.position.y = 0.14;
    condenserGroup.add(condLens);

    // Iris Diaphragm glowing aperture ring & control lever pin
    const irisRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.24, 0.04, 12, 28),
      mats.chrome
    );
    irisRing.rotation.x = Math.PI / 2;
    irisRing.position.y = -0.16;
    condenserGroup.add(irisRing);

    const irisLever = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.38, 12), mats.brass);
    irisLever.rotation.z = Math.PI / 2;
    irisLever.position.set(0.38, -0.16, 0.16);
    condenserGroup.add(irisLever);
    makeAnchor("condenser-iris", condenserGroup, 0.24, -0.04, 0.28);

    // 6. PLANO-CONCAVE MIRROR & VOLUMETRIC LIGHT CONE
    const mirrorFork = new THREE.Group();
    mirrorFork.position.set(1.38, -0.28, 0);
    inclinationPivot.add(mirrorFork);

    const forkStem = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.35, 16), mats.chrome);
    forkStem.position.set(-0.36, 0.16, 0);
    forkStem.rotation.z = 0.9;
    mirrorFork.add(forkStem);

    const mirrorPivot = new THREE.Group();
    mirrorFork.add(mirrorPivot);

    const mirrorRim = new THREE.Mesh(
      new THREE.CylinderGeometry(0.46, 0.46, 0.06, 32),
      mats.chrome
    );
    mirrorRim.castShadow = true;
    mirrorPivot.add(mirrorRim);

    const mirrorGlass = new THREE.Mesh(
      new THREE.CylinderGeometry(0.42, 0.42, 0.072, 32),
      mats.mirrorSilver
    );
    mirrorPivot.add(mirrorGlass);
    makeAnchor("mirror", mirrorFork, 0.25, 0, 0.32);

    // Volumetric Optical Light Cone rising from mirror -> condenser -> stage -> objective
    const lightConeMat = new THREE.MeshBasicMaterial({
      color: 0xfef08a,
      transparent: true,
      opacity: 0.22,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    const lightCone = new THREE.Mesh(
      new THREE.CylinderGeometry(0.14, 0.36, 1.32, 24, 1, true),
      lightConeMat
    );
    lightCone.position.set(1.38, 0.38, 0);
    inclinationPivot.add(lightCone);

    // 7. COARSE & FINE ADJUSTMENT KNOBS (on Upper Arm)
    const coarsePivot = new THREE.Group();
    coarsePivot.position.set(0.55, 2.38, 0);
    inclinationPivot.add(coarsePivot);

    const coarseAxle = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.96, 16), mats.chrome);
    coarseAxle.rotation.x = Math.PI / 2;
    coarsePivot.add(coarseAxle);

    [-0.44, 0.44].forEach((kz) => {
      const wheel = new THREE.Mesh(
        new THREE.CylinderGeometry(0.28, 0.28, 0.13, 28),
        mats.knurledBlack
      );
      wheel.rotation.x = Math.PI / 2;
      wheel.position.z = kz;
      wheel.castShadow = true;
      coarsePivot.add(wheel);

      const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.15, 20), mats.chrome);
      cap.rotation.x = Math.PI / 2;
      cap.position.z = kz;
      coarsePivot.add(cap);
    });
    makeAnchor("coarse-knob", coarsePivot, 0, 0.18, 0.48);

    const finePivot = new THREE.Group();
    finePivot.position.set(0.12, 1.72, 0);
    inclinationPivot.add(finePivot);

    const fineAxle = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.78, 16), mats.chrome);
    fineAxle.rotation.x = Math.PI / 2;
    finePivot.add(fineAxle);

    [-0.36, 0.36].forEach((kz) => {
      const wheel = new THREE.Mesh(
        new THREE.CylinderGeometry(0.17, 0.17, 0.1, 24),
        mats.knurledChrome
      );
      wheel.rotation.x = Math.PI / 2;
      wheel.position.z = kz;
      wheel.castShadow = true;
      finePivot.add(wheel);

      const brassRing = new THREE.Mesh(new THREE.TorusGeometry(0.12, 0.015, 10, 24), mats.brass);
      brassRing.position.z = kz + (kz > 0 ? 0.052 : -0.052);
      finePivot.add(brassRing);
    });
    makeAnchor("fine-knob", finePivot, 0, 0.12, 0.4);

    // 8. MOVABLE RACK-AND-PINION BODY TUBE, EYEPIECE & REVOLVING NOSEPIECE + OBJECTIVES
    const bodyTubeGroup = new THREE.Group();
    bodyTubeGroup.position.set(1.38, 2.58, 0);
    inclinationPivot.add(bodyTubeGroup);

    // Rack rail behind body tube
    const rackBar = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.25, 0.18), mats.chrome);
    rackBar.position.set(-0.28, -0.08, 0);
    bodyTubeGroup.add(rackBar);

    // Main cylindrical body tube
    const mainTube = new THREE.Mesh(
      new THREE.CylinderGeometry(0.24, 0.25, 1.48, 32),
      mats.castIronBlack
    );
    mainTube.position.y = 0.05;
    mainTube.castShadow = true;
    bodyTubeGroup.add(mainTube);

    const tubeCollar = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.26, 0.12, 32), mats.chrome);
    tubeCollar.position.y = 0.76;
    bodyTubeGroup.add(tubeCollar);
    makeAnchor("body-tube", bodyTubeGroup, 0.28, 0.12, 0);

    // Draw tube + Eyepiece (Ocular)
    const drawTube = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.48, 28), mats.chrome);
    drawTube.position.y = 1.0;
    bodyTubeGroup.add(drawTube);

    const eyepieceCup = new THREE.Mesh(
      new THREE.CylinderGeometry(0.23, 0.19, 0.26, 28),
      mats.knurledBlack
    );
    eyepieceCup.position.y = 1.3;
    eyepieceCup.castShadow = true;
    bodyTubeGroup.add(eyepieceCup);

    const eyepieceRim = new THREE.Mesh(new THREE.TorusGeometry(0.21, 0.025, 12, 28), mats.brass);
    eyepieceRim.rotation.x = Math.PI / 2;
    eyepieceRim.position.y = 1.43;
    bodyTubeGroup.add(eyepieceRim);

    const eyepieceLens = new THREE.Mesh(
      new THREE.CylinderGeometry(0.15, 0.15, 0.04, 24),
      mats.opticalGlass
    );
    eyepieceLens.position.y = 1.42;
    bodyTubeGroup.add(eyepieceLens);
    makeAnchor("eyepiece", bodyTubeGroup, 0.24, 1.38, 0);

    // Revolving Triple Nosepiece
    const nosepieceGroup = new THREE.Group();
    nosepieceGroup.position.set(0, -0.74, 0);
    bodyTubeGroup.add(nosepieceGroup);

    const noseDisc = new THREE.Mesh(
      new THREE.CylinderGeometry(0.28, 0.42, 0.2, 32),
      mats.castIronBlack
    );
    noseDisc.castShadow = true;
    nosepieceGroup.add(noseDisc);

    const noseRim = new THREE.Mesh(
      new THREE.CylinderGeometry(0.43, 0.43, 0.05, 32),
      mats.knurledChrome
    );
    noseRim.position.y = -0.06;
    nosepieceGroup.add(noseRim);
    makeAnchor("nose-piece", bodyTubeGroup, 0.44, -0.76, 0);

    // Build 3 authentic ISO color-coded Objective Lenses on the revolving turret
    const objConfigs: { power: ObjectivePower; angle: number; length: number; bandColor: number }[] = [
      { power: 10, angle: 0, length: 0.46, bandColor: 0xeab308 }, // 10× Yellow band
      { power: 40, angle: (Math.PI * 2) / 3, length: 0.64, bandColor: 0x3b82f6 }, // 40× Blue band
      { power: 100, angle: (Math.PI * 4) / 3, length: 0.76, bandColor: 0xf8fafc }, // 100× White oil-immersion band
    ];

    objConfigs.forEach((cfg) => {
      const mount = new THREE.Group();
      mount.rotation.y = cfg.angle;
      nosepieceGroup.add(mount);

      // Position active objective (angle=0) straight down along optical axis, others angled outward slightly
      const barrelHolder = new THREE.Group();
      barrelHolder.position.set(0, -0.1, 0.22);
      barrelHolder.rotation.x = 0.24;
      mount.add(barrelHolder);

      const barrel = new THREE.Mesh(
        new THREE.CylinderGeometry(0.11, 0.085, cfg.length, 22),
        mats.chrome
      );
      barrel.position.y = -cfg.length / 2;
      barrel.castShadow = true;
      barrelHolder.add(barrel);

      const colorBand = new THREE.Mesh(
        new THREE.CylinderGeometry(0.114, 0.114, 0.065, 22),
        new THREE.MeshStandardMaterial({ color: cfg.bandColor, roughness: 0.3, metalness: 0.15 })
      );
      colorBand.position.y = -cfg.length * 0.35;
      barrelHolder.add(colorBand);

      const tipLens = new THREE.Mesh(
        new THREE.CylinderGeometry(0.062, 0.055, 0.05, 18),
        mats.opticalGlass
      );
      tipLens.position.y = -cfg.length - 0.01;
      barrelHolder.add(tipLens);
    });
    makeAnchor("objective-lens", bodyTubeGroup, 0.22, -1.24, 0.18);

    // 9. LAB BENCH ACCESSORIES (Silk Cloth, Lens Cleaning Fluid, Lens Paper Booklet, Spare Slide Tray)
    const cleaningKit = createMicroscopeCleaningKit(mats);
    cleaningKit.position.set(2.55, 0, 0.45);
    root.add(cleaningKit);

    // Wooden/Acrylic Specimen Slide Box on the left of the bench
    const slideTray = new THREE.Mesh(
      new THREE.BoxGeometry(1.9, 0.08, 1.35),
      new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.55, metalness: 0.1 })
    );
    slideTray.position.set(-2.95, 0.04, 0.55);
    slideTray.receiveShadow = true;
    slideTray.castShadow = true;
    root.add(slideTray);

    const benchSlide = createGlassSlideMesh(0xe11d48, "Onion Peel");
    benchSlide.position.set(-2.95, 0.1, 0.55);
    root.add(benchSlide);

    // DIRECT 3D RAYCAST INTERACTIONS ON THE MICROSCOPE & BENCH TOOLS!
    makeInteractive3D(cleaningKit, {
      id: "clean-kit",
      label: "Silk Cloth & Lens Cleaning Kit",
      actionHint: "Click to wipe microscope body & clean optical lenses",
      onClick: () =>
        setState((s) => ({
          ...s,
          cleanedBody: true,
          cleanedLenses: true,
        })),
    });

    makeInteractive3D(benchSlide, {
      id: "bench-slide",
      label: "Onion Epidermal Peel Slide",
      actionHint: "Click to mount slide on the 3D microscope stage under clips",
      onClick: () => setState((s) => ({ ...s, slideMounted: true, highlightedPartId: "stage" })),
    });

    makeInteractive3D(slideTray, {
      id: "slide-tray",
      label: "Prepared Slide Tray",
      actionHint: "Click to mount/unmount Onion Peel slide on stage",
      onClick: () => setState((s) => ({ ...s, slideMounted: !s.slideMounted, highlightedPartId: "stage" })),
    });

    makeInteractive3D(stageGroup, {
      id: "stage-interact",
      label: "Microscope Stage & Clips",
      actionHint: "Click to mount or pan slide across optical aperture",
      onClick: () =>
        setState((s) =>
          s.slideMounted
            ? { ...s, slideX: s.slideX > 0.3 ? -0.4 : +(s.slideX + 0.35).toFixed(2), highlightedPartId: "stage" }
            : { ...s, slideMounted: true, highlightedPartId: "stage" }
        ),
    });

    makeInteractive3D(nosepieceGroup, {
      id: "nosepiece-interact",
      label: "Revolving Triple Nosepiece",
      actionHint: "Click to rotate objective turret (10× → 40× → 100×)",
      onClick: () =>
        setState((s) => ({
          ...s,
          objective: s.objective === 10 ? 40 : s.objective === 40 ? 100 : 10,
          highlightedPartId: "nose-piece",
        })),
    });

    makeInteractive3D(eyepieceCup, {
      id: "eyepiece-interact",
      label: "Ocular Eyepiece Lens",
      actionHint: "Click to swap eyepiece magnification (5× → 10× → 15×)",
      onClick: () =>
        setState((s) => ({
          ...s,
          eyepiece: s.eyepiece === 5 ? 10 : s.eyepiece === 10 ? 15 : 5,
          highlightedPartId: "eyepiece",
        })),
    });

    makeInteractive3D(coarsePivot, {
      id: "coarse-interact",
      label: "Coarse Adjustment Knob",
      actionHint: "Click to move body tube toward focal plane",
      onClick: () =>
        setState((s) => {
          const target = OPTIMUM_FOCUS_BY_OBJ[s.objective];
          const next = Math.abs(s.coarseFocus - target) <= 4 ? target : Math.round((s.coarseFocus + target) / 2);
          return { ...s, coarseFocus: next, highlightedPartId: "coarse-knob" };
        }),
    });

    makeInteractive3D(finePivot, {
      id: "fine-interact",
      label: "Fine Adjustment Knob",
      actionHint: "Click to sharply fine-focus the specimen image",
      onClick: () =>
        setState((s) => ({
          ...s,
          coarseFocus: OPTIMUM_FOCUS_BY_OBJ[s.objective],
          fineFocus: 0,
          highlightedPartId: "fine-knob",
        })),
    });

    makeInteractive3D(mirrorFork, {
      id: "mirror-interact",
      label: "Plano-Concave Mirror",
      actionHint: "Click to align light beam through condenser & stage hole",
      onClick: () =>
        setState((s) => ({
          ...s,
          mirrorAngle: Math.abs(s.mirrorAngle) <= 4 ? 18 : 0,
          highlightedPartId: "mirror",
        })),
    });

    makeInteractive3D(condenserGroup, {
      id: "iris-interact",
      label: "Iris Diaphragm & Condenser",
      actionHint: "Click to step iris aperture (35% → 65% → 95%)",
      onClick: () =>
        setState((s) => ({
          ...s,
          irisAperture: s.irisAperture < 50 ? 65 : s.irisAperture < 85 ? 95 : 35,
          highlightedPartId: "condenser-iris",
        })),
    });

    makeInteractive3D(hingeKnob, {
      id: "inclination-interact",
      label: "Inclination Joint",
      actionHint: "Click to tilt microscope arm for ergonomic viewing",
      onClick: () =>
        setState((s) => ({
          ...s,
          inclinationDeg: s.inclinationDeg < 12 ? 18 : s.inclinationDeg < 24 ? 28 : 0,
          highlightedPartId: "inclination-joint",
        })),
    });

    anchorObjectsRef.current = anchors;

    // Animated smooth state interpolation
    let currentInclination = 0;
    let currentNoseRot = 0;
    let currentTubeY = 2.58;
    let currentMirrorRot = 0;

    return (_dt: number) => {
      const s = stateRef.current;

      // 1. Inclination joint smooth tilt (tilts arm backwards slightly like real microscope)
      const targetInc = THREE.MathUtils.degToRad(s.inclinationDeg);
      currentInclination += (targetInc - currentInclination) * 0.12;
      inclinationPivot.rotation.z = currentInclination;

      // 2. Revolving nosepiece smooth 120-degree turret rotation
      const targetNoseRot =
        s.objective === 10 ? 0 : s.objective === 40 ? -(Math.PI * 2) / 3 : -(Math.PI * 4) / 3;
      currentNoseRot += (targetNoseRot - currentNoseRot) * 0.14;
      nosepieceGroup.rotation.y = currentNoseRot;

      // 3. Body tube rack-and-pinion height from coarse & fine focus knobs
      const normH = Math.max(0, Math.min(100, s.coarseFocus + s.fineFocus * 0.45)) / 100;
      const targetTubeY = 2.18 + normH * 0.72;
      currentTubeY += (targetTubeY - currentTubeY) * 0.16;
      bodyTubeGroup.position.y = currentTubeY;

      // Rotate coarse & fine knobs proportionally
      coarsePivot.rotation.z = -s.coarseFocus * 0.09;
      finePivot.rotation.z = -s.fineFocus * 0.35;

      // 4. Mirror tilt + live volumetric optical light cone
      const targetMirror = THREE.MathUtils.degToRad(s.mirrorAngle);
      currentMirrorRot += (targetMirror - currentMirrorRot) * 0.14;
      mirrorPivot.rotation.x = 0.32 + currentMirrorRot * 0.55;
      mirrorPivot.rotation.z = currentMirrorRot;

      const align = Math.max(0.05, 1 - Math.abs(s.mirrorAngle) / 36);
      const apertureNorm = s.irisAperture / 100;
      lightConeMat.opacity = align * (0.08 + apertureNorm * 0.24);
      lightCone.scale.set(0.45 + apertureNorm * 0.65, 1, 0.45 + apertureNorm * 0.65);
      irisLever.rotation.y = (apertureNorm - 0.5) * 1.1;

      // 5. Slide visibility & X/Y position on stage vs tray
      slideMesh.visible = s.slideMounted;
      benchSlide.visible = !s.slideMounted;
      slideMesh.position.x = s.slideX * 0.26;
      slideMesh.position.z = s.slideY * 0.22;

      // 6. Eyepiece scale subtle feedback for 5× / 10× / 15×
      eyepieceCup.scale.y = s.eyepiece === 5 ? 0.88 : s.eyepiece === 10 ? 1.0 : 1.14;
    };
  }, []);

  const resolveHotspotWorldPos = useCallback(
    (hotspotId: string, fallback: [number, number, number]): [number, number, number] => {
      const obj = anchorObjectsRef.current[hotspotId];
      if (!obj) return fallback;
      const v = new THREE.Vector3();
      obj.getWorldPosition(v);
      return [v.x, v.y, v.z];
    },
    []
  );

  // Step-by-Step NCERT Guided Workflow completion tracking
  const guidedSteps: BiologyGuidedStep[] = useMemo(
    () => [
      {
        id: "step-clean",
        title: "Clean Body & Optical Lenses",
        instruction: "Wipe dust from the microscope body with the silk cloth, then clean lenses using lens fluid and lens paper.",
        hint: "Click 'Wipe Body (Silk Cloth)' and 'Clean Lenses (Lens Paper)' in the Microscope Controls.",
        completed: state.cleanedBody && state.cleanedLenses,
      },
      {
        id: "step-inspect",
        title: "Inspect Mechanical & Optical Parts",
        instruction: "Click at least 4 numbered 3D pins on the microscope to inspect NCERT Fig. 1.1 parts.",
        hint: "Rotate the 3D microscope and click numbered pins (e.g., Eye piece, Nose piece, Stage, Mirror).",
        completed: inspectedParts.size >= 4,
      },
      {
        id: "step-mount",
        title: "Mount Slide & Adjust Illumination",
        instruction: "Place the Onion Peel slide on the stage under clips and align the plano-concave mirror near 0°.",
        hint: "Click 'Mount Prepared Slide' and center the Mirror Angle slider within ±10°.",
        completed: state.slideMounted && Math.abs(state.mirrorAngle) <= 10,
      },
      {
        id: "step-low-power",
        title: "Focus Under Low Power (10×)",
        instruction: "Select the 10× objective and adjust Coarse Focus until onion cells come into sharp focus.",
        hint: "Set Objective = 10× and move Coarse Focus near 64 until the Eyepiece indicator reads 'Sharp Focus'.",
        completed: state.objective === 10 && isSharpFocus,
      },
      {
        id: "step-high-power",
        title: "Switch to High Power (40×) & Fine Tune",
        instruction: "Rotate the revolving nosepiece to 40× and sharpen focus using Fine Adjustment without touching the slide.",
        hint: "Select Objective = 40×, set Coarse Focus near 36, and micro-tune with Fine Focus.",
        completed: state.objective === 40 && isSharpFocus,
      },
      {
        id: "step-log",
        title: "Record Magnification Observations",
        instruction: "Log at least 2 eyepiece × objective combinations into the Magnification Observation Table.",
        hint: "Click 'Record Current Setting' below the Eyepiece View.",
        completed: magLogs.length >= 2,
      },
    ],
    [state, inspectedParts.size, isSharpFocus, magLogs.length]
  );

  const selectedHotspot = useMemo(
    () => MICROSCOPE_HOTSPOTS.find((h) => h.id === state.highlightedPartId) ?? MICROSCOPE_HOTSPOTS[0],
    [state.highlightedPartId]
  );

  const handleSelectHotspot = (hs: BiologyHotspot3D) => {
    setState((prev) => ({ ...prev, highlightedPartId: hs.id }));
    setInspectedParts((prev) => {
      const next = new Set(prev);
      next.add(hs.id);
      return next;
    });

    // If in Exam Mode (3D Identify-the-Part Quiz), evaluate the click!
    if (mode === "assessment") {
      const activeQ = EXPERIMENT_SPEC.specimenQuestions[quizIndex];
      if (activeQ) {
        if (hs.id === activeQ.targetHotspotId) {
          setQuizFeedback({ ok: true, msg: `Correct! ${activeQ.explanation}` });
          setQuizSolvedIds((prev) => new Set(prev).add(activeQ.id));
        } else {
          setQuizFeedback({
            ok: false,
            msg: `That pin is "${hs.label}". Hint: ${activeQ.hint}`,
          });
        }
      }
    }
  };

  const handleRecordObservation = () => {
    const quality = !state.slideMounted
      ? "No Slide"
      : isSharpFocus
      ? "Sharp & Clear"
      : focusError < 10
      ? "Slightly Blurred"
      : "Out of Focus";
    setMagLogs((prev) => [
      ...prev,
      {
        id: `log-${Date.now()}`,
        eyepiece: state.eyepiece,
        objective: state.objective,
        totalMag: totalMagnification,
        focusQuality: quality,
        irisSetting: state.irisAperture,
      },
    ]);
  };

  const renderVirtualLab = () => (
    <div className="space-y-4">
      {/* Assessment Mode Active Banner */}
      {mode === "assessment" && (
        <div className="rounded-2xl bg-indigo-950 text-white p-4 border border-indigo-700 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="space-y-1">
            <div className="text-[11px] font-black uppercase tracking-wider text-indigo-300 flex items-center gap-1.5">
              <Target className="w-3.5 h-3.5" />
              <span>
                3D Practical Identification Exam ({quizSolvedIds.size}/{EXPERIMENT_SPEC.specimenQuestions.length} Solved)
              </span>
            </div>
            <p className="text-xs sm:text-sm font-bold">
              Q{quizIndex + 1}: {EXPERIMENT_SPEC.specimenQuestions[quizIndex]?.prompt}
            </p>
            {quizFeedback && (
              <p
                className={`text-xs font-semibold ${
                  quizFeedback.ok ? "text-emerald-300" : "text-amber-300"
                }`}
              >
                {quizFeedback.msg}
              </p>
            )}
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            {EXPERIMENT_SPEC.specimenQuestions.map((q, idx) => (
              <button
                key={q.id}
                type="button"
                onClick={() => {
                  setQuizIndex(idx);
                  setQuizFeedback(null);
                }}
                className={`w-8 h-8 rounded-xl text-xs font-black cursor-pointer ${
                  quizSolvedIds.has(q.id)
                    ? "bg-emerald-500 text-white"
                    : quizIndex === idx
                    ? "bg-white text-indigo-950"
                    : "bg-indigo-900 text-indigo-200 hover:bg-indigo-800"
                }`}
              >
                {idx + 1}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Main Split Workspace: Left 3D Microscope Bench | Right Live Optical Eyepiece + Controls */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
        {/* Left: Realistic 3D Interactive Microscope Viewport (7 cols) */}
        <div className="xl:col-span-7 space-y-3">
          <Biology3DViewport
            buildScene={buildScene}
            resolveHotspotWorldPos={resolveHotspotWorldPos}
            badgeText="3D Compound Light Microscope • NCERT Fig. 1.1"
            statusPill={`${totalMagnification}× (${state.eyepiece}× × ${state.objective}×) • Tilt ${state.inclinationDeg}°`}
            hotspots={MICROSCOPE_HOTSPOTS}
            selectedHotspotId={state.highlightedPartId}
            onSelectHotspot={handleSelectHotspot}
            quizBlindLabels={mode === "assessment"}
            cameraPresets={CAMERA_PRESETS}
            initialCamera={{ azimuth: 0.58, elevation: 0.28, distance: 8.6, lookAt: [0, 2.05, 0] }}
          />

          {/* Selected 3D Part Inspector Card */}
          {mode !== "assessment" && selectedHotspot && (
            <div className="rounded-2xl bg-white border border-slate-200 p-4 shadow-2xs space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-black uppercase ${
                      selectedHotspot.category === "optical"
                        ? "bg-indigo-100 text-indigo-800"
                        : "bg-slate-900 text-white"
                    }`}
                  >
                    {selectedHotspot.category} Part
                  </span>
                  <h3 className="text-sm font-display font-extrabold text-slate-900">
                    {selectedHotspot.label}
                  </h3>
                </div>
                <span className="text-[11px] font-bold text-emerald-700">
                  {inspectedParts.size}/{MICROSCOPE_HOTSPOTS.length} Parts Inspected
                </span>
              </div>
              <p className="text-xs text-slate-700 leading-relaxed">{selectedHotspot.summary}</p>
              <p className="text-[11px] text-slate-500 bg-slate-50 border border-slate-200/80 rounded-xl px-3 py-2 flex items-start gap-1.5">
                <Info className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                <span>{selectedHotspot.ncertDetail}</span>
              </p>
            </div>
          )}
        </div>

        {/* Right: Live Optical Eyepiece + Realistic Microscope Controls (5 cols) */}
        <div className="xl:col-span-5 space-y-3">
          {/* Synchronized Optical Eyepiece View */}
          <div className="rounded-3xl bg-slate-950 text-white p-4 border border-slate-800 shadow-md space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 text-xs font-black text-emerald-300">
                <Eye className="w-4 h-4" />
                <span>Live Eyepiece Optical View</span>
              </div>
              <span
                className={`px-2.5 py-0.5 rounded-full text-[10.5px] font-black ${
                  isSlideCollisionRisk
                    ? "bg-rose-600 text-white animate-pulse"
                    : isSharpFocus
                    ? "bg-emerald-500 text-slate-950"
                    : "bg-slate-800 text-slate-300"
                }`}
              >
                {isSlideCollisionRisk
                  ? "⚠ SLIDE COLLISION RISK!"
                  : !state.slideMounted
                  ? "Stage Empty"
                  : isSharpFocus
                  ? "Sharp Focus ✓"
                  : focusError < 10
                  ? "Nearly Focused — Use Fine Knob"
                  : "Out of Focus"}
              </span>
            </div>

            <LiveEyepieceCanvas state={state} focusError={focusError} />

            {/* Live Collision Precaution Alert */}
            {isSlideCollisionRisk && (
              <div className="rounded-xl bg-rose-950/90 border border-rose-500 p-2.5 text-[11px] text-rose-100 flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                <span>
                  <strong>NCERT Precaution (iii):</strong> Objective lens is dangerously close to the glass slide! Raise the body tube with Coarse Focus before switching lenses.
                </span>
              </div>
            )}

            <div className="flex items-center justify-between gap-2 text-[11px] bg-slate-900 rounded-xl px-3 py-2 border border-slate-800">
              <div>
                <span className="text-slate-400">Total Magnification: </span>
                <strong className="text-amber-300 font-mono text-xs">
                  {state.eyepiece}× × {state.objective}× = {totalMagnification}×
                </strong>
              </div>
              <button
                type="button"
                onClick={handleRecordObservation}
                className="px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-[11px] font-black flex items-center gap-1 cursor-pointer"
              >
                <Plus className="w-3 h-3" />
                <span>Log Reading</span>
              </button>
            </div>
          </div>

          {/* Interactive Microscope Bench Controls */}
          <div className="rounded-3xl bg-white border border-slate-200 p-4 shadow-2xs space-y-3.5">
            {/* Step 1 Preparation Buttons */}
            <div className="grid grid-cols-3 gap-1.5">
              <button
                type="button"
                onClick={() => setState((s) => ({ ...s, cleanedBody: true }))}
                className={`px-2 py-2 rounded-xl border text-[11px] font-extrabold cursor-pointer transition-all ${
                  state.cleanedBody
                    ? "bg-emerald-50 border-emerald-300 text-emerald-800"
                    : "bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100"
                }`}
              >
                {state.cleanedBody ? "✓ Body Wiped" : "1. Silk Cloth"}
              </button>
              <button
                type="button"
                onClick={() => setState((s) => ({ ...s, cleanedLenses: true }))}
                className={`px-2 py-2 rounded-xl border text-[11px] font-extrabold cursor-pointer transition-all ${
                  state.cleanedLenses
                    ? "bg-emerald-50 border-emerald-300 text-emerald-800"
                    : "bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100"
                }`}
              >
                {state.cleanedLenses ? "✓ Lenses Clean" : "2. Lens Paper"}
              </button>
              <button
                type="button"
                onClick={() => setState((s) => ({ ...s, slideMounted: !s.slideMounted }))}
                className={`px-2 py-2 rounded-xl border text-[11px] font-extrabold cursor-pointer transition-all ${
                  state.slideMounted
                    ? "bg-indigo-600 border-indigo-600 text-white"
                    : "bg-slate-900 border-slate-900 text-white hover:bg-black"
                }`}
              >
                {state.slideMounted ? "✓ Slide Fixed" : "3. Mount Slide"}
              </button>
            </div>

            {/* Eyepiece & Revolving Nosepiece Objective Selectors */}
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-[11px] font-black text-slate-700 flex items-center gap-1">
                  <Microscope className="w-3.5 h-3.5 text-indigo-600" />
                  Eyepiece (Ocular)
                </label>
                <div className="grid grid-cols-3 gap-1">
                  {([5, 10, 15] as EyepiecePower[]).map((ep) => (
                    <button
                      key={ep}
                      type="button"
                      onClick={() => setState((s) => ({ ...s, eyepiece: ep, highlightedPartId: "eyepiece" }))}
                      className={`py-1.5 rounded-lg text-xs font-black border cursor-pointer ${
                        state.eyepiece === ep
                          ? "bg-indigo-600 text-white border-indigo-600"
                          : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100"
                      }`}
                    >
                      {ep}×
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-black text-slate-700 flex items-center gap-1">
                  <RotateCw className="w-3.5 h-3.5 text-emerald-600" />
                  Objective (Nosepiece)
                </label>
                <div className="grid grid-cols-3 gap-1">
                  {([10, 40, 100] as ObjectivePower[]).map((ob) => (
                    <button
                      key={ob}
                      type="button"
                      onClick={() =>
                        setState((s) => ({
                          ...s,
                          objective: ob,
                          highlightedPartId: "objective-lens",
                        }))
                      }
                      className={`py-1.5 rounded-lg text-xs font-black border cursor-pointer ${
                        state.objective === ob
                          ? "bg-emerald-600 text-white border-emerald-600"
                          : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100"
                      }`}
                    >
                      {ob}×
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Coarse & Fine Focus Knobs */}
            <div className="space-y-2.5 pt-1 border-t border-slate-100">
              <div>
                <div className="flex justify-between text-[11px] font-bold text-slate-700 mb-1">
                  <span className="flex items-center gap-1">
                    <Focus className="w-3.5 h-3.5 text-slate-600" />
                    Coarse Adjustment Knob
                  </span>
                  <span className="font-mono text-slate-500">Height: {state.coarseFocus}</span>
                </div>
                <input
                  type="range"
                  min={8}
                  max={100}
                  step={1}
                  value={state.coarseFocus}
                  onChange={(e) =>
                    setState((s) => ({
                      ...s,
                      coarseFocus: Number(e.target.value),
                      highlightedPartId: "coarse-knob",
                    }))
                  }
                  className="w-full accent-slate-900 cursor-pointer"
                />
              </div>

              <div>
                <div className="flex justify-between text-[11px] font-bold text-slate-700 mb-1">
                  <span>Fine Adjustment Knob (High-Power Precision)</span>
                  <span className="font-mono text-emerald-700">
                    {state.fineFocus >= 0 ? `+${state.fineFocus}` : state.fineFocus} μm
                  </span>
                </div>
                <input
                  type="range"
                  min={-10}
                  max={10}
                  step={0.5}
                  value={state.fineFocus}
                  onChange={(e) =>
                    setState((s) => ({
                      ...s,
                      fineFocus: Number(e.target.value),
                      highlightedPartId: "fine-knob",
                    }))
                  }
                  className="w-full accent-emerald-600 cursor-pointer"
                />
              </div>
            </div>

            {/* Illumination: Iris Diaphragm, Mirror Angle & Arm Inclination */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-1 border-t border-slate-100">
              <div>
                <div className="flex justify-between text-[10.5px] font-bold text-slate-600 mb-0.5">
                  <span className="flex items-center gap-0.5">
                    <Sun className="w-3 h-3 text-amber-500" />
                    Mirror
                  </span>
                  <span className="font-mono">{state.mirrorAngle}°</span>
                </div>
                <input
                  type="range"
                  min={-35}
                  max={35}
                  value={state.mirrorAngle}
                  onChange={(e) =>
                    setState((s) => ({
                      ...s,
                      mirrorAngle: Number(e.target.value),
                      highlightedPartId: "mirror",
                    }))
                  }
                  className="w-full accent-amber-500 cursor-pointer"
                />
              </div>

              <div>
                <div className="flex justify-between text-[10.5px] font-bold text-slate-600 mb-0.5">
                  <span>Iris Aperture</span>
                  <span className="font-mono">{state.irisAperture}%</span>
                </div>
                <input
                  type="range"
                  min={15}
                  max={100}
                  value={state.irisAperture}
                  onChange={(e) =>
                    setState((s) => ({
                      ...s,
                      irisAperture: Number(e.target.value),
                      highlightedPartId: "condenser-iris",
                    }))
                  }
                  className="w-full accent-indigo-600 cursor-pointer"
                />
              </div>

              <div>
                <div className="flex justify-between text-[10.5px] font-bold text-slate-600 mb-0.5">
                  <span>Arm Tilt</span>
                  <span className="font-mono">{state.inclinationDeg}°</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={32}
                  value={state.inclinationDeg}
                  onChange={(e) =>
                    setState((s) => ({
                      ...s,
                      inclinationDeg: Number(e.target.value),
                      highlightedPartId: "inclination-joint",
                    }))
                  }
                  className="w-full accent-slate-700 cursor-pointer"
                />
              </div>
            </div>

            {/* Stage Slide X/Y Pan Controls */}
            {state.slideMounted && (
              <div className="grid grid-cols-2 gap-3 pt-1 border-t border-slate-100">
                <div>
                  <div className="flex justify-between text-[10.5px] font-bold text-slate-600 mb-0.5">
                    <span>Move Slide X</span>
                    <span className="font-mono">{state.slideX.toFixed(1)}</span>
                  </div>
                  <input
                    type="range"
                    min={-1}
                    max={1}
                    step={0.1}
                    value={state.slideX}
                    onChange={(e) => setState((s) => ({ ...s, slideX: Number(e.target.value) }))}
                    className="w-full accent-rose-600 cursor-pointer"
                  />
                </div>
                <div>
                  <div className="flex justify-between text-[10.5px] font-bold text-slate-600 mb-0.5">
                    <span>Move Slide Y</span>
                    <span className="font-mono">{state.slideY.toFixed(1)}</span>
                  </div>
                  <input
                    type="range"
                    min={-1}
                    max={1}
                    step={0.1}
                    value={state.slideY}
                    onChange={(e) => setState((s) => ({ ...s, slideY: Number(e.target.value) }))}
                    className="w-full accent-rose-600 cursor-pointer"
                  />
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );

  const renderObservationsSection = () => (
    <div className="space-y-4">
      {/* Observation Table 1: Mechanical & Optical Parts Classification (NCERT Fig. 1.1) */}
      <div className="rounded-3xl bg-white border border-slate-200 p-5 shadow-2xs space-y-3">
        <h2 className="text-sm font-display font-extrabold text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
          <Sparkles className="w-4 h-4 text-emerald-600" />
          <span>Observation Table 1: Parts of a Compound Microscope (NCERT Fig. 1.1)</span>
        </h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-100 text-slate-700">
                <th className="p-2.5 border border-slate-200 font-black">#</th>
                <th className="p-2.5 border border-slate-200 font-black">Part Name</th>
                <th className="p-2.5 border border-slate-200 font-black">Category</th>
                <th className="p-2.5 border border-slate-200 font-black">Primary Function (NCERT Manual)</th>
              </tr>
            </thead>
            <tbody>
              {MICROSCOPE_HOTSPOTS.map((hs, idx) => (
                <tr key={hs.id} className="hover:bg-slate-50">
                  <td className="p-2.5 border border-slate-200 font-mono font-bold text-slate-500">
                    {idx + 1}
                  </td>
                  <td className="p-2.5 border border-slate-200 font-extrabold text-slate-900">
                    {hs.label}
                  </td>
                  <td className="p-2.5 border border-slate-200 capitalize font-semibold">
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10.5px] ${
                        hs.category === "optical"
                          ? "bg-indigo-50 text-indigo-800"
                          : "bg-slate-100 text-slate-700"
                      }`}
                    >
                      {hs.category}
                    </span>
                  </td>
                  <td className="p-2.5 border border-slate-200 text-slate-600">{hs.summary}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Observation Table 2: Recorded Magnification Trials */}
      <div className="rounded-3xl bg-white border border-slate-200 p-5 shadow-2xs space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-sm font-display font-extrabold text-slate-900 uppercase tracking-wider">
            Observation Table 2: Total Magnification Calculations (M = Eyepiece × Objective)
          </h2>
          <button
            type="button"
            onClick={handleRecordObservation}
            className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black flex items-center gap-1 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Log Current Microscope Setting ({totalMagnification}×)</span>
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-emerald-50 text-emerald-950">
                <th className="p-2.5 border border-emerald-200 font-black">Trial</th>
                <th className="p-2.5 border border-emerald-200 font-black">Eyepiece (Ocular)</th>
                <th className="p-2.5 border border-emerald-200 font-black">Objective Lens</th>
                <th className="p-2.5 border border-emerald-200 font-black">Total Magnification</th>
                <th className="p-2.5 border border-emerald-200 font-black">Iris Diaphragm</th>
                <th className="p-2.5 border border-emerald-200 font-black">Image Focus Status</th>
              </tr>
            </thead>
            <tbody>
              {magLogs.map((row, idx) => (
                <tr key={row.id}>
                  <td className="p-2.5 border border-slate-200 font-mono">{idx + 1}</td>
                  <td className="p-2.5 border border-slate-200 font-mono font-bold">{row.eyepiece}×</td>
                  <td className="p-2.5 border border-slate-200 font-mono font-bold">{row.objective}×</td>
                  <td className="p-2.5 border border-slate-200 font-mono font-black text-emerald-700">
                    {row.totalMag}×
                  </td>
                  <td className="p-2.5 border border-slate-200 font-mono">{row.irisSetting}%</td>
                  <td className="p-2.5 border border-slate-200 font-semibold text-slate-700">
                    {row.focusQuality}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* NCERT Fig. 1.2 Iris Diaphragm Visual Diagram */}
      <div className="rounded-3xl bg-white border border-slate-200 p-5 shadow-2xs space-y-3">
        <h2 className="text-sm font-display font-extrabold text-slate-900 uppercase tracking-wider">
          Scientific Diagram: Iris Diaphragm Aperture Comparison (NCERT Fig. 1.2)
        </h2>
        <div className="grid grid-cols-3 gap-4 text-center">
          {[
            { label: "Narrow Aperture (25%)", r: 14, note: "High contrast, lower brightness" },
            { label: "Medium Aperture (60%)", r: 26, note: "Balanced optimum for 40×" },
            { label: "Wide Aperture (100%)", r: 38, note: "Maximum brightness, lower contrast" },
          ].map((ap) => (
            <div key={ap.label} className="rounded-2xl bg-slate-50 border border-slate-200 p-4 space-y-2">
              <svg viewBox="0 0 100 100" className="w-24 h-24 mx-auto">
                <circle cx="50" cy="50" r="46" fill="#1e293b" stroke="#64748b" strokeWidth="3" />
                <circle cx="50" cy="50" r={ap.r} fill="#fef9c3" stroke="#eab308" strokeWidth="2" />
              </svg>
              <div className="text-xs font-extrabold text-slate-900">{ap.label}</div>
              <div className="text-[11px] text-slate-500">{ap.note}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  const renderSpecimenLabellingQuiz = () => (
    <div className="rounded-3xl bg-white border border-slate-200 p-5 shadow-2xs space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-base font-display font-extrabold text-slate-900 flex items-center gap-2">
            <Target className="w-4 h-4 text-emerald-600" />
            <span>3D Label-the-Microscope Interactive Challenge</span>
          </h2>
          <p className="text-xs text-slate-500">
            Test yourself by clicking the exact mechanical &amp; optical parts directly on the 3D microscope in Exam Mode.
          </p>
        </div>
        <span className="px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-black">
          {quizSolvedIds.size} / {EXPERIMENT_SPEC.specimenQuestions.length} Parts Identified
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
        {EXPERIMENT_SPEC.specimenQuestions.map((q, idx) => {
          const solved = quizSolvedIds.has(q.id);
          return (
            <div
              key={q.id}
              className={`rounded-2xl p-3.5 border text-xs flex items-start justify-between gap-2 ${
                solved
                  ? "bg-emerald-50 border-emerald-200 text-emerald-950"
                  : "bg-slate-50 border-slate-200 text-slate-700"
              }`}
            >
              <div className="space-y-1">
                <div className="font-extrabold flex items-center gap-1.5">
                  {solved && <CheckCircle2 className="w-4 h-4 text-emerald-600" />}
                  <span>Task {idx + 1}</span>
                </div>
                <p>{q.prompt}</p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setQuizIndex(idx);
                  setQuizFeedback(null);
                  setMode("assessment");
                }}
                className="px-2.5 py-1.5 rounded-xl bg-slate-900 hover:bg-black text-white text-[11px] font-bold shrink-0 cursor-pointer"
              >
                {solved ? "Retry in 3D" : "Identify in 3D"}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );

  return (
    <BiologyLabShell
      spec={EXPERIMENT_SPEC}
      mode={mode}
      onModeChange={setMode}
      guidedSteps={guidedSteps}
      renderVirtualLab={renderVirtualLab}
      renderObservationsSection={renderObservationsSection}
      renderSpecimenLabellingQuiz={renderSpecimenLabellingQuiz}
      recordObservationSummary={`Inspected ${inspectedParts.size}/14 NCERT Fig. 1.1 microscope parts and logged ${magLogs.length} magnification trials (up to ${Math.max(...magLogs.map((m) => m.totalMag))}×).`}
    />
  );
};

export default Bio11Exp01CompoundMicroscope;
