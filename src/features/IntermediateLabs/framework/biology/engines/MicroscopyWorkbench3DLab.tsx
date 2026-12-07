// framework/biology/engines/MicroscopyWorkbench3DLab.tsx
// Realistic Hands-On 3D Wet-Lab Slide Preparation, Staining, Coverslip Mounting & Compound Microscopy Simulator.
// Students physically perform each step on the 3D bench: select specimen -> prepare/section/hydrolyze -> stain ->
// mount in glycerine & lower coverslip at 45° -> place on 3D compound microscope stage -> focus (10×/40×) ->
// pan specimen, observe live animated cellular processes, count structures, and record NCERT observations.

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import {
  CheckCircle2,
  Droplets,
  Eye,
  Focus,
  Microscope,
  Play,
  Plus,
  RotateCw,
  Scissors,
  Sparkles,
} from "lucide-react";
import { Biology3DViewport, makeInteractive3D } from "../Biology3DViewport";
import { BiologyLabShell } from "../BiologyLabShell";
import { createBiologyMaterials, createGlassSlideMesh } from "../biologyMeshes";
import {
  BiologyCameraPreset,
  BiologyExperimentSpec,
  BiologyGuidedStep,
  BiologyHotspot3D,
  BiologyLabMode,
} from "../biologyTypes";

export type MicroscopySpecimenVisual =
  | "plant_tissues"
  | "animal_tissues"
  | "mitosis_slides"
  | "stem_root_ts"
  | "plasmolysis"
  | "stomata"
  | "pollen_germination"
  | "pollen_stigma"
  | "mammalian_gonads"
  | "embryo_sac"
  | "mitosis_squash"
  | "meiosis_stages"
  | "mammalian_blastula"
  | "nucleic_acid_stain"
  | "water_plankton"
  | "phytoplankton_count";

export interface SpecimenVariantOption {
  id: string;
  label: string;
  diagnosticNote: string;
  keyStructures: string[];
  stainHex: string;
}

export interface MicroscopyLabConfig {
  spec: BiologyExperimentSpec;
  visualType: MicroscopySpecimenVisual;
  prepActionLabel: string; // e.g., "Cut Ultra-Thin T.S. with Wet Razor" or "Warm Root Tip in N/10 HCl"
  stainName: string; // e.g., "Safranin Stain" or "Acetocarmine Stain" or "Sucrose + Boric Acid Medium"
  stainColorHex: number;
  isPermanentSlideOnly?: boolean;
  /** Enables a time/osmosis/germination animation slider (e.g., Plasmolysis %, Pollen tube growth min, Meiosis phase) */
  processControl?: {
    label: string;
    unit: string;
    min: number;
    max: number;
    defaultValue: number;
  };
  variants: SpecimenVariantOption[];
  countMetricLabel?: string; // e.g., "Stomatal Index" or "% Pollen Germination" or "Mitotic Index"
}

const BENCH_CAMERAS: BiologyCameraPreset[] = [
  { id: "bench", label: "Full Lab Bench", azimuth: 0.36, elevation: 0.34, distance: 8.8, lookAt: [0.1, 1.4, 0] },
  { id: "prep", label: "Staining & Slide Mat", azimuth: -0.25, elevation: 0.45, distance: 5.2, lookAt: [-1.85, 0.45, 0.5] },
  { id: "scope", label: "3D Microscope", azimuth: 0.62, elevation: 0.28, distance: 5.8, lookAt: [1.55, 1.85, -0.2] },
  { id: "stage", label: "Stage Close-up", azimuth: 0.78, elevation: 0.25, distance: 3.8, lookAt: [1.75, 1.45, -0.2] },
];

/** High-resolution scientifically accurate optical eyepiece renderer tailored to each NCERT specimen */
const SpecimenOpticalCanvas: React.FC<{
  visualType: MicroscopySpecimenVisual;
  variant: SpecimenVariantOption;
  mounted: boolean;
  stained: boolean;
  objective: 10 | 40;
  focusError: number;
  panX: number;
  panY: number;
  processVal: number;
}> = ({
  visualType,
  variant,
  mounted,
  stained,
  objective,
  focusError,
  panX,
  panY,
  processVal,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const S = 300;
    const cx = S / 2;
    const cy = S / 2;
    const R = S / 2 - 8;

    ctx.clearRect(0, 0, S, S);
    ctx.fillStyle = "#020617";
    ctx.fillRect(0, 0, S, S);

    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, R, 0, Math.PI * 2);
    ctx.clip();

    const bg = ctx.createRadialGradient(cx, cy, 12, cx, cy, R);
    bg.addColorStop(0, "#fffdf5");
    bg.addColorStop(0.85, "#f1f5f9");
    bg.addColorStop(1, "#94a3b8");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, S, S);

    if (!mounted) {
      ctx.fillStyle = "#64748b";
      ctx.font = "bold 13px sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("Place prepared slide on 3D stage", cx, cy - 6);
      ctx.font = "11px sans-serif";
      ctx.fillText("Complete bench prep steps to view", cx, cy + 14);
      ctx.restore();
      return;
    }

    const scale = objective === 40 ? 1.85 : 1.0;
    const blur = Math.min(10, focusError * 0.3);
    ctx.save();
    ctx.filter = `blur(${blur.toFixed(1)}px)`;
    ctx.translate(cx - panX * 48 * scale, cy - panY * 48 * scale);
    ctx.scale(scale, scale);

    const stainAlpha = stained ? 0.92 : 0.34;
    const accent = variant.stainHex;

    // Scientifically distinct procedural drawing for each NCERT specimen group
    if (visualType === "stem_root_ts") {
      const isDicotStem = variant.id.includes("dicot-stem");
      const isMonocotStem = variant.id.includes("monocot-stem");
      const isDicotRoot = variant.id.includes("dicot-root");

      // Outer epidermis + cortex ring
      ctx.beginPath();
      ctx.arc(0, 0, 96, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(254, 226, 226, ${0.42 * stainAlpha})`;
      ctx.fill();
      ctx.lineWidth = 4;
      ctx.strokeStyle = `rgba(159, 18, 57, ${stainAlpha})`;
      ctx.stroke();

      // Hypodermis / Endodermis
      ctx.beginPath();
      ctx.arc(0, 0, isDicotStem || isMonocotStem ? 82 : 52, 0, Math.PI * 2);
      ctx.lineWidth = 2.5;
      ctx.strokeStyle = `rgba(190, 18, 60, ${0.7 * stainAlpha})`;
      ctx.stroke();

      if (isDicotStem) {
        // Ring of conjoint collateral OPEN vascular bundles with cambium strip
        for (let i = 0; i < 10; i++) {
          const a = (i / 10) * Math.PI * 2;
          const bx = Math.cos(a) * 58;
          const by = Math.sin(a) * 58;
          ctx.save();
          ctx.translate(bx, by);
          ctx.rotate(a);
          // Sclerenchyma cap
          ctx.fillStyle = `rgba(136, 19, 55, ${0.85 * stainAlpha})`;
          ctx.beginPath();
          ctx.arc(10, 0, 8, -Math.PI / 2, Math.PI / 2);
          ctx.fill();
          // Phloem
          ctx.fillStyle = `rgba(244, 63, 94, ${0.55 * stainAlpha})`;
          ctx.fillRect(3, -8, 7, 16);
          // Cambium strip (open!)
          ctx.fillStyle = "#16a34a";
          ctx.fillRect(0, -8, 3, 16);
          // Endarch Xylem (metaxylem outer, protoxylem inner)
          ctx.fillStyle = `rgba(159, 18, 57, ${0.95 * stainAlpha})`;
          ctx.beginPath();
          ctx.arc(-5, -4, 4, 0, Math.PI * 2);
          ctx.arc(-5, 4, 4, 0, Math.PI * 2);
          ctx.arc(-12, 0, 2.5, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      } else if (isMonocotStem) {
        // Scattered skull-shaped CLOSED vascular bundles (smaller near periphery)
        for (let i = 0; i < 26; i++) {
          const r = 16 + ((i * 29) % 62);
          const a = i * 2.399;
          const bx = Math.cos(a) * r;
          const by = Math.sin(a) * r;
          const sz = r > 58 ? 0.72 : 1.05;
          ctx.save();
          ctx.translate(bx, by);
          ctx.scale(sz, sz);
          ctx.beginPath();
          ctx.ellipse(0, 0, 7, 6, 0, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(190, 18, 60, ${0.75 * stainAlpha})`;
          ctx.fill();
          // Y-shaped xylem vessels ("eyes & mouth")
          ctx.fillStyle = "#fff1f2";
          ctx.beginPath();
          ctx.arc(-2.5, -1.5, 2.2, 0, Math.PI * 2);
          ctx.arc(2.5, -1.5, 2.2, 0, Math.PI * 2);
          ctx.arc(0, 2.5, 1.8, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      } else {
        // Root: Radial exarch xylem (Tetrarch X-shape in dicot vs Polyarch ring with wide pith in monocot)
        const arms = isDicotRoot ? 4 : 9;
        for (let i = 0; i < arms; i++) {
          const a = (i / arms) * Math.PI * 2;
          ctx.save();
          ctx.rotate(a);
          // Metaxylem inner, protoxylem outer (exarch!)
          ctx.fillStyle = `rgba(136, 19, 55, ${0.95 * stainAlpha})`;
          ctx.beginPath();
          ctx.arc(isDicotRoot ? 14 : 26, 0, 5.2, 0, Math.PI * 2);
          ctx.arc(isDicotRoot ? 26 : 36, 0, 3.6, 0, Math.PI * 2);
          ctx.arc(isDicotRoot ? 36 : 43, 0, 2.2, 0, Math.PI * 2);
          ctx.fill();
          // Alternating phloem patch
          ctx.fillStyle = `rgba(244, 63, 94, ${0.55 * stainAlpha})`;
          ctx.beginPath();
          ctx.arc(28 * Math.cos(Math.PI / arms), 28 * Math.sin(Math.PI / arms), 4.5, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
        // Root hairs outside epiblema
        for (let i = 0; i < 12; i++) {
          const a = (i / 12) * Math.PI * 2;
          ctx.beginPath();
          ctx.moveTo(Math.cos(a) * 96, Math.sin(a) * 96);
          ctx.lineTo(Math.cos(a) * 112, Math.sin(a) * 112);
          ctx.strokeStyle = `rgba(159, 18, 57, ${0.65 * stainAlpha})`;
          ctx.lineWidth = 2;
          ctx.stroke();
        }
      }
    } else if (visualType === "plasmolysis") {
      // Rhoeo purple lower epidermal cells shrinking smoothly as hypertonic sucrose concentration (processVal) increases
      const shrink = Math.max(0, Math.min(1, processVal / 100));
      const w = 48;
      const h = 34;
      for (let r = -3; r <= 3; r++) {
        for (let c = -3; c <= 3; c++) {
          const x = c * w + (r % 2) * 20;
          const y = r * h;
          // Rigid cellulose cell wall
          ctx.strokeStyle = "#334155";
          ctx.lineWidth = 1.8;
          ctx.strokeRect(x, y, w - 2, h - 2);

          // Shrinking purple anthocyanin protoplast
          const pw = (w - 6) * (1 - shrink * 0.56);
          const ph = (h - 6) * (1 - shrink * 0.56);
          const px = x + (w - 2 - pw) / 2;
          const py = y + (h - 2 - ph) / 2;
          ctx.beginPath();
          ctx.roundRect(px, py, pw, ph, 4 + shrink * 8);
          ctx.fillStyle = `rgba(126, 34, 206, ${0.52 + shrink * 0.35})`;
          ctx.fill();
          ctx.strokeStyle = "#581c87";
          ctx.lineWidth = 1.1;
          ctx.stroke();
        }
      }
    } else if (visualType === "stomata") {
      // Epidermal pavement cells + Kidney-shaped (dicot) or Dumbbell-shaped (monocot) stomata
      const isUpper = variant.id.includes("upper");
      const isMonocot = variant.id.includes("monocot");
      const count = isMonocot ? 8 : isUpper ? 2 : 11;

      // Jigsaw epidermal cells background
      ctx.strokeStyle = `rgba(190, 18, 60, ${0.38 * stainAlpha})`;
      ctx.lineWidth = 1.2;
      for (let r = -4; r <= 4; r++) {
        for (let c = -4; c <= 4; c++) {
          ctx.strokeRect(c * 34 + (r % 2) * 14, r * 28, 34, 28);
        }
      }

      // Draw stomata
      for (let i = 0; i < count; i++) {
        const sx = (((i * 67) % 170) - 85);
        const sy = (((i * 53) % 160) - 80);
        const open = 0.3 + (processVal / 100) * 0.7;
        ctx.save();
        ctx.translate(sx, sy);
        if (isMonocot) {
          // Dumbbell-shaped guard cells
          ctx.fillStyle = `rgba(22, 163, 74, ${0.78 * stainAlpha})`;
          ctx.fillRect(-10, -4 - open * 2.5, 20, 3);
          ctx.fillRect(-10, 1 + open * 2.5, 20, 3);
          ctx.beginPath();
          ctx.arc(-9, -3 - open * 2, 4, 0, Math.PI * 2);
          ctx.arc(9, -3 - open * 2, 4, 0, Math.PI * 2);
          ctx.arc(-9, 3 + open * 2, 4, 0, Math.PI * 2);
          ctx.arc(9, 3 + open * 2, 4, 0, Math.PI * 2);
          ctx.fill();
        } else {
          // Kidney-shaped guard cells with chloroplasts & thick inner wall
          ctx.fillStyle = `rgba(21, 128, 61, ${0.75 * stainAlpha})`;
          ctx.beginPath();
          ctx.ellipse(0, -4 - open * 2.5, 11, 5, 0, 0, Math.PI * 2);
          ctx.ellipse(0, 4 + open * 2.5, 11, 5, 0, 0, Math.PI * 2);
          ctx.fill();
          // Stomatal pore
          ctx.fillStyle = "#ffffff";
          ctx.beginPath();
          ctx.ellipse(0, 0, 7, 1.5 + open * 3, 0, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }
    } else if (visualType === "pollen_germination" || visualType === "pollen_stigma") {
      // Spherical exine pollen grains protruding animated pollen tubes as time (processVal) advances
      const tNorm = Math.max(0, Math.min(1, processVal / 30));
      if (visualType === "pollen_stigma") {
        // Stigmatic papillae base
        ctx.fillStyle = `rgba(37, 99, 235, ${0.18 * stainAlpha})`;
        ctx.fillRect(-120, 22, 240, 110);
        for (let x = -110; x <= 110; x += 22) {
          ctx.beginPath();
          ctx.arc(x, 22, 12, Math.PI, 0);
          ctx.fillStyle = `rgba(59, 130, 246, ${0.32 * stainAlpha})`;
          ctx.fill();
        }
      }
      const grains = [
        [-68, -42, 0.9, 1],
        [-15, -55, 1.3, 1],
        [48, -36, 1.8, 1],
        [-54, 15, 0.4, 1],
        [18, 8, 1.2, 1],
        [68, 28, 2.2, 0],
        [-22, 58, 0.8, 1],
        [36, 62, 1.6, 0],
      ];
      grains.forEach(([gx, gy, ang, viable]) => {
        // Germinating pollen tube
        if (viable && tNorm > 0.1) {
          const tubeLen = tNorm * 58;
          ctx.beginPath();
          ctx.moveTo(gx, gy);
          ctx.quadraticCurveTo(
            gx + Math.cos(ang) * tubeLen * 0.5 + 8,
            gy + Math.sin(ang) * tubeLen * 0.5,
            gx + Math.cos(ang) * tubeLen,
            gy + Math.sin(ang) * tubeLen
          );
          ctx.strokeStyle = visualType === "pollen_stigma" ? "#1d4ed8" : "#d97706";
          ctx.lineWidth = 4.2;
          ctx.lineCap = "round";
          ctx.stroke();

          // Two male gamete nuclei inside growing pollen tube
          if (tNorm > 0.45) {
            ctx.fillStyle = "#7c2d12";
            ctx.beginPath();
            ctx.arc(gx + Math.cos(ang) * tubeLen * 0.72, gy + Math.sin(ang) * tubeLen * 0.72, 2.4, 0, Math.PI * 2);
            ctx.arc(gx + Math.cos(ang) * tubeLen * 0.86, gy + Math.sin(ang) * tubeLen * 0.86, 2.4, 0, Math.PI * 2);
            ctx.fill();
          }
        }
        // Spiny exine pollen grain
        ctx.beginPath();
        ctx.arc(gx, gy, 13, 0, Math.PI * 2);
        ctx.fillStyle = visualType === "pollen_stigma" ? "#60a5fa" : "#f59e0b";
        ctx.fill();
        ctx.strokeStyle = visualType === "pollen_stigma" ? "#1e3a8a" : "#92400e";
        ctx.lineWidth = 2;
        ctx.stroke();
      });
    } else if (visualType === "mitosis_slides" || visualType === "mitosis_squash" || visualType === "meiosis_stages") {
      // High-detail chromosome dynamics across Prophase, Metaphase, Anaphase, Telophase / Meiosis I & II
      const stageKey = variant.id;
      const cellW = 52;
      const cellH = 44;
      for (let r = -2; r <= 2; r++) {
        for (let c = -2; c <= 2; c++) {
          const x = c * cellW - cellW / 2;
          const y = r * cellH - cellH / 2;
          ctx.fillStyle = `rgba(255, 228, 230, ${0.42 * stainAlpha})`;
          ctx.fillRect(x + 2, y + 2, cellW - 4, cellH - 4);
          ctx.strokeStyle = `rgba(159, 18, 57, ${0.65 * stainAlpha})`;
          ctx.lineWidth = 1.6;
          ctx.strokeRect(x + 2, y + 2, cellW - 4, cellH - 4);

          const isCenter = r === 0 && c === 0;
          const localStage = isCenter
            ? stageKey
            : ["prophase", "metaphase", "anaphase", "telophase"][Math.abs(r * 3 + c) % 4];

          ctx.save();
          ctx.translate(x + cellW / 2, y + cellH / 2);
          ctx.strokeStyle = `rgba(136, 19, 55, ${0.95 * stainAlpha})`;
          ctx.lineWidth = 2.4;

          if (localStage.includes("metaphase")) {
            // Spindle fibres + Equatorial plate alignment
            ctx.strokeStyle = "rgba(148,163,184,0.6)";
            ctx.lineWidth = 0.9;
            for (let s = -12; s <= 12; s += 6) {
              ctx.beginPath();
              ctx.moveTo(0, -16);
              ctx.lineTo(s, 0);
              ctx.lineTo(0, 16);
              ctx.stroke();
            }
            ctx.strokeStyle = `rgba(136, 19, 55, ${0.95 * stainAlpha})`;
            ctx.lineWidth = 2.5;
            for (let k = -13; k <= 13; k += 6.5) {
              ctx.beginPath();
              ctx.moveTo(k - 2, -4);
              ctx.lineTo(k + 2, 4);
              ctx.moveTo(k + 2, -4);
              ctx.lineTo(k - 2, 4);
              ctx.stroke();
            }
          } else if (localStage.includes("anaphase")) {
            // V- and J-shaped chromatids migrating toward opposite poles!
            for (let k = -10; k <= 10; k += 7) {
              ctx.beginPath();
              ctx.moveTo(k - 3, -7);
              ctx.lineTo(k, -13);
              ctx.lineTo(k + 3, -7);
              ctx.moveTo(k - 3, 7);
              ctx.lineTo(k, 13);
              ctx.lineTo(k + 3, 7);
              ctx.stroke();
            }
          } else if (localStage.includes("telophase")) {
            // Two daughter nuclei + forming cell plate
            ctx.fillStyle = `rgba(159, 18, 57, ${0.82 * stainAlpha})`;
            ctx.beginPath();
            ctx.arc(0, -11, 6.5, 0, Math.PI * 2);
            ctx.arc(0, 11, 6.5, 0, Math.PI * 2);
            ctx.fill();
            ctx.setLineDash([3, 2]);
            ctx.beginPath();
            ctx.moveTo(-18, 0);
            ctx.lineTo(18, 0);
            ctx.stroke();
            ctx.setLineDash([]);
          } else {
            // Prophase / Pachytene condensing chromatin threads / chiasmata
            ctx.beginPath();
            ctx.arc(0, 0, 11, 0, Math.PI * 2);
            ctx.strokeStyle = `rgba(159, 18, 57, ${0.45 * stainAlpha})`;
            ctx.stroke();
            ctx.strokeStyle = `rgba(136, 19, 55, ${0.95 * stainAlpha})`;
            for (let k = -6; k <= 6; k += 4) {
              ctx.beginPath();
              ctx.moveTo(-7, k);
              ctx.quadraticCurveTo(0, k + 4, 7, k - 2);
              ctx.stroke();
            }
          }
          ctx.restore();
        }
      }
    } else if (visualType === "mammalian_gonads" || visualType === "mammalian_blastula" || visualType === "embryo_sac") {
      if (visualType === "mammalian_blastula") {
        // Mammalian Blastocyst: Zona pellucida + outer Trophoblast + Blastocoel + Inner Cell Mass
        ctx.beginPath();
        ctx.arc(0, 0, 82, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(254, 242, 242, 0.9)";
        ctx.fill();
        ctx.lineWidth = 4;
        ctx.strokeStyle = `rgba(190, 24, 93, ${0.45 * stainAlpha})`;
        ctx.stroke();

        // Outer ring of trophoblast cells
        for (let i = 0; i < 24; i++) {
          const a = (i / 24) * Math.PI * 2;
          ctx.beginPath();
          ctx.ellipse(Math.cos(a) * 72, Math.sin(a) * 72, 9, 5, a + Math.PI / 2, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(219, 39, 119, ${0.72 * stainAlpha})`;
          ctx.fill();
        }
        // Eccentric Inner Cell Mass (Embryoblast)
        for (let i = 0; i < 16; i++) {
          const ix = -26 + (i % 4) * 16 + ((Math.floor(i / 4) % 2) * 6);
          const iy = -52 + Math.floor(i / 4) * 12;
          if (ix * ix + iy * iy < 64 * 64) {
            ctx.beginPath();
            ctx.arc(ix, iy, 7.5, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(131, 24, 67, ${0.88 * stainAlpha})`;
            ctx.fill();
            ctx.strokeStyle = "#fdf2f8";
            ctx.lineWidth = 1;
            ctx.stroke();
          }
        }
      } else if (visualType === "embryo_sac") {
        // 7-celled, 8-nucleate Polygonum Embryo Sac inside Anatropous Ovule
        ctx.beginPath();
        ctx.ellipse(0, 0, 56, 86, 0, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(254, 249, 195, ${0.55 * stainAlpha})`;
        ctx.fill();
        ctx.lineWidth = 3.5;
        ctx.strokeStyle = `rgba(159, 18, 57, ${0.85 * stainAlpha})`;
        ctx.stroke();

        // 3 Antipodals (Chalazal top)
        [-18, 0, 18].forEach((x) => {
          ctx.beginPath();
          ctx.arc(x, -58, 10, 0, Math.PI * 2);
          ctx.fillStyle = "#be123c";
          ctx.fill();
        });
        // 2 Polar Nuclei in Central Cell
        ctx.beginPath();
        ctx.arc(-8, 0, 8, 0, Math.PI * 2);
        ctx.arc(8, 0, 8, 0, Math.PI * 2);
        ctx.fillStyle = "#7e22ce";
        ctx.fill();
        // Egg Apparatus (1 Egg + 2 Synergids at Micropylar bottom)
        ctx.beginPath();
        ctx.arc(0, 46, 13, 0, Math.PI * 2);
        ctx.fillStyle = "#059669";
        ctx.fill();
        [-19, 19].forEach((x) => {
          ctx.beginPath();
          ctx.arc(x, 60, 10, 0, Math.PI * 2);
          ctx.fillStyle = "#f43f5e";
          ctx.fill();
        });
      } else {
        // Mammalian Testis (seminiferous tubules + Leydig cells) OR Ovary (Graafian follicle with antrum)
        const isOvary = variant.id.includes("ovary");
        if (isOvary) {
          // Mature Graafian follicle with fluid antrum & oocyte
          ctx.beginPath();
          ctx.arc(0, 0, 78, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(253, 242, 248, ${0.9 * stainAlpha})`;
          ctx.fill();
          ctx.lineWidth = 7;
          ctx.strokeStyle = `rgba(190, 24, 93, ${0.8 * stainAlpha})`;
          ctx.stroke();
          // Antrum cavity
          ctx.beginPath();
          ctx.arc(14, 6, 44, 0, Math.PI * 2);
          ctx.fillStyle = "#fce7f3";
          ctx.fill();
          // Secondary oocyte inside cumulus oophorus
          ctx.beginPath();
          ctx.arc(-32, -8, 19, 0, Math.PI * 2);
          ctx.fillStyle = "#9d174d";
          ctx.fill();
          ctx.beginPath();
          ctx.arc(-32, -8, 7, 0, Math.PI * 2);
          ctx.fillStyle = "#fdf2f8";
          ctx.fill();
        } else {
          // Multiple Seminiferous Tubules + Interstitial Leydig cells
          [
            [-45, -42],
            [48, -38],
            [-42, 46],
            [46, 44],
          ].forEach(([tx, ty]) => {
            ctx.beginPath();
            ctx.arc(tx, ty, 38, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(252, 231, 243, ${0.85 * stainAlpha})`;
            ctx.fill();
            ctx.lineWidth = 5;
            ctx.strokeStyle = `rgba(157, 23, 77, ${0.85 * stainAlpha})`;
            ctx.stroke();
            // Spermatozoa heads/tails radiating into lumen
            for (let k = 0; k < 10; k++) {
              const a = (k / 10) * Math.PI * 2;
              ctx.beginPath();
              ctx.moveTo(tx + Math.cos(a) * 26, ty + Math.sin(a) * 26);
              ctx.lineTo(tx + Math.cos(a) * 10, ty + Math.sin(a) * 10);
              ctx.strokeStyle = "#831843";
              ctx.lineWidth = 1.6;
              ctx.stroke();
            }
          });
          // Interstitial Leydig cells cluster in centre
          for (let k = 0; k < 7; k++) {
            ctx.beginPath();
            ctx.arc((k - 3) * 5, ((k % 3) - 1) * 6, 4.5, 0, Math.PI * 2);
            ctx.fillStyle = "#d97706";
            ctx.fill();
          }
        }
      }
    } else {
      // Plant tissues, Animal tissues, Nucleic acid staining, Water plankton / Phytoplankton
      const isPlankton = visualType === "water_plankton" || visualType === "phytoplankton_count";
      if (isPlankton) {
        // Spirogyra spiral filament + Volvox colony + Diatoms
        ctx.strokeStyle = "#15803d";
        ctx.lineWidth = 12;
        ctx.beginPath();
        ctx.moveTo(-100, -48);
        ctx.lineTo(100, -22);
        ctx.stroke();
        // Volvox spherical colony
        ctx.beginPath();
        ctx.arc(36, 42, 34, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(34, 197, 94, 0.35)";
        ctx.fill();
        ctx.strokeStyle = "#166534";
        ctx.lineWidth = 2.5;
        ctx.stroke();
        // Daughter colonies inside Volvox
        [
          [26, 36, 8],
          [46, 48, 7],
          [34, 56, 6],
        ].forEach(([vx, vy, vr]) => {
          ctx.beginPath();
          ctx.arc(vx, vy, vr, 0, Math.PI * 2);
          ctx.fillStyle = "#15803d";
          ctx.fill();
        });
        // Navicula / Diatom boat cells
        [-58, -32].forEach((dx, idx) => {
          ctx.beginPath();
          ctx.ellipse(dx, 36 + idx * 24, 22, 6, 0.3, 0, Math.PI * 2);
          ctx.fillStyle = "#ca8a04";
          ctx.fill();
        });
      } else {
        // High-contrast cellular / histological field (Plant cells / Animal muscle-blood-cheek / Acetocarmine nuclei)
        for (let r = -3; r <= 3; r++) {
          for (let c = -3; c <= 3; c++) {
            const x = c * 38 + (r % 2) * 14;
            const y = r * 30;
            ctx.beginPath();
            if (visualType === "animal_tissues" && variant.id.includes("blood")) {
              // Biconcave RBCs
              ctx.arc(x, y, 11, 0, Math.PI * 2);
              ctx.fillStyle = `rgba(225, 29, 72, ${0.78 * stainAlpha})`;
              ctx.fill();
              ctx.beginPath();
              ctx.arc(x, y, 4.5, 0, Math.PI * 2);
              ctx.fillStyle = "#ffe4e6";
              ctx.fill();
            } else if (visualType === "animal_tissues" && variant.id.includes("muscle")) {
              // Striated muscle bands
              ctx.fillStyle = `rgba(244, 63, 94, ${0.48 * stainAlpha})`;
              ctx.fillRect(-110, r * 26 - 8, 220, 18);
              ctx.strokeStyle = "#881337";
              ctx.lineWidth = 1.6;
              ctx.beginPath();
              ctx.moveTo(x, r * 26 - 8);
              ctx.lineTo(x, r * 26 + 10);
              ctx.stroke();
            } else {
              // Polygonal / rectangular cells with bright stained nuclei
              ctx.roundRect(x - 16, y - 12, 32, 24, 5);
              ctx.fillStyle = `${accent}26`;
              ctx.fill();
              ctx.strokeStyle = accent;
              ctx.lineWidth = variant.id.includes("sclerenchyma") ? 3.5 : 1.6;
              ctx.stroke();
              // Nucleus
              ctx.beginPath();
              ctx.arc(x + 3, y, visualType === "nucleic_acid_stain" ? 5.5 : 4, 0, Math.PI * 2);
              ctx.fillStyle = accent;
              ctx.fill();
            }
          }
        }
      }
    }

    ctx.restore();

    // Pointer needle & ocular bevel
    ctx.strokeStyle = "#0f172a";
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(S - 8, cy);
    ctx.lineTo(cx + 8, cy);
    ctx.stroke();
    ctx.restore();

    ctx.strokeStyle = "#334155";
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(cx, cy, R, 0, Math.PI * 2);
    ctx.stroke();
  }, [visualType, variant, mounted, stained, objective, focusError, panX, panY, processVal]);

  return (
    <canvas
      ref={canvasRef}
      width={300}
      height={300}
      className="w-[230px] h-[230px] sm:w-[260px] sm:h-[260px] rounded-full border-4 border-slate-800 shadow-lg mx-auto"
    />
  );
};

export const MicroscopyWorkbench3DLab: React.FC<{ config: MicroscopyLabConfig }> = ({
  config,
}) => {
  const [mode, setMode] = useState<BiologyLabMode>("guided");
  const [variantIdx, setVariantIdx] = useState(0);
  const [sectionPrepared, setSectionPrepared] = useState(!!config.isPermanentSlideOnly);
  const [stained, setStained] = useState(!!config.isPermanentSlideOnly);
  const [coverslipLowered, setCoverslipLowered] = useState(!!config.isPermanentSlideOnly);
  const [mountedOnStage, setMountedOnStage] = useState(false);
  const [objective, setObjective] = useState<10 | 40>(10);
  const [coarseFocus, setCoarseFocus] = useState(78);
  const [fineFocus, setFineFocus] = useState(0);
  const [panX, setPanX] = useState(0);
  const [panY, setPanY] = useState(0);
  const [processVal, setProcessVal] = useState(config.processControl?.defaultValue ?? 50);
  const [selectedHotspotId, setSelectedHotspotId] = useState<string | null>("slide-prep");
  const [logs, setLogs] = useState<
    { id: string; specimen: string; mag: string; focus: string; notes: string }[]
  >([]);

  const activeVariant = config.variants[variantIdx] ?? config.variants[0];
  const targetFocus = objective === 10 ? 62 : 34;
  const focusError = Math.abs(coarseFocus + fineFocus * 0.45 - targetFocus);
  const isSharp = mountedOnStage && focusError <= 3.5;

  const liveRef = useRef({
    sectionPrepared,
    stained,
    coverslipLowered,
    mountedOnStage,
    objective,
    coarseFocus,
    fineFocus,
    panX,
    panY,
    stainColorHex: config.stainColorHex,
  });
  liveRef.current = {
    sectionPrepared,
    stained,
    coverslipLowered,
    mountedOnStage,
    objective,
    coarseFocus,
    fineFocus,
    panX,
    panY,
    stainColorHex: config.stainColorHex,
  };

  const hotspots: BiologyHotspot3D[] = useMemo(
    () => [
      {
        id: "specimen-dish",
        label: "Specimen Petri Dish",
        shortLabel: "Specimen",
        category: "apparatus",
        position: [-2.65, 0.35, -0.55],
        summary: `Contains fresh biological sample: ${activeVariant.label}.`,
        ncertDetail: activeVariant.diagnosticNote,
        focusCamera: BENCH_CAMERAS[1],
      },
      {
        id: "stain-watchglass",
        label: config.stainName,
        shortLabel: "Stain / Medium",
        category: "apparatus",
        position: [-1.45, 0.32, -0.65],
        summary: `Used to selectively stain cellular structures or maintain osmotic/nutrient conditions (${config.stainName}).`,
        ncertDetail: "Staining increases optical contrast between cell walls, chromatin, nuclei, and cytoplasm.",
        focusCamera: BENCH_CAMERAS[1],
      },
      {
        id: "slide-prep",
        label: "Glass Slide & Coverslip",
        shortLabel: "Slide Prep",
        category: "mechanical",
        position: [-1.85, 0.25, 0.72],
        summary: "75×25 mm clean glass slide where the thin section/peel is mounted in glycerine and covered at 45°.",
        ncertDetail: "Lowering the coverslip gently at 45° with a mounting needle prevents trapped air bubbles.",
        focusCamera: BENCH_CAMERAS[1],
      },
      {
        id: "microscope-stage",
        label: "Compound Microscope Stage",
        shortLabel: "Microscope",
        category: "optical",
        position: [1.55, 1.55, -0.15],
        summary: "Place your prepared slide here under the stage clips, focus at 10× (coarse), then sharpen at 40× (fine).",
        ncertDetail: `Total magnification = 10× ocular × ${objective}× objective = ${10 * objective}×.`,
        focusCamera: BENCH_CAMERAS[2],
      },
    ],
    [activeVariant, config.stainName, objective]
  );

  const buildScene = useCallback((_scene: THREE.Scene, root: THREE.Group) => {
    const mats = createBiologyMaterials();

    // LEFT SIDE OF BENCH: Realistic Slide Preparation & Staining Station
    const prepMat = new THREE.Mesh(
      new THREE.BoxGeometry(3.4, 0.04, 2.7),
      new THREE.MeshStandardMaterial({ color: 0x0f766e, roughness: 0.75, metalness: 0.05 })
    );
    prepMat.position.set(-1.9, 0.02, 0.15);
    prepMat.receiveShadow = true;
    root.add(prepMat);

    // 1. Specimen Petri Dish
    const petri = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 0.14, 28, 1, true), mats.opticalGlass);
    petri.position.set(-2.65, 0.11, -0.55);
    root.add(petri);
    const sampleTissue = new THREE.Mesh(
      new THREE.CylinderGeometry(0.28, 0.32, 0.08, 16),
      new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.65 })
    );
    sampleTissue.position.set(-2.65, 0.08, -0.55);
    root.add(sampleTissue);

    // 2. Stain Watch Glass + Dropper Bottle
    const watchGlass = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.34, 0.08, 24), mats.opticalGlass);
    watchGlass.position.set(-1.45, 0.08, -0.65);
    root.add(watchGlass);
    const stainLiquid = new THREE.Mesh(
      new THREE.CylinderGeometry(0.36, 0.32, 0.04, 24),
      new THREE.MeshStandardMaterial({
        color: liveRef.current.stainColorHex,
        roughness: 0.18,
        transparent: true,
        opacity: 0.84,
      })
    );
    stainLiquid.position.set(-1.45, 0.095, -0.65);
    root.add(stainLiquid);

    // Dropper bottle beside watch glass
    const dropperBottle = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.62, 20), mats.amberGlass);
    dropperBottle.position.set(-0.65, 0.35, -0.75);
    dropperBottle.castShadow = true;
    root.add(dropperBottle);
    const dropperCap = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.09, 0.22, 16), mats.rubberFoot);
    dropperCap.position.set(-0.65, 0.76, -0.75);
    root.add(dropperCap);

    // 3. Bench Glass Slide + Animated Specimen Drop + Animated 45-degree Coverslip
    const benchSlideGroup = new THREE.Group();
    benchSlideGroup.position.set(-1.85, 0.08, 0.72);
    root.add(benchSlideGroup);

    const benchGlass = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.04, 0.62), mats.opticalGlass);
    benchGlass.castShadow = true;
    benchSlideGroup.add(benchGlass);

    const benchSample = new THREE.Mesh(
      new THREE.CylinderGeometry(0.16, 0.16, 0.014, 22),
      new THREE.MeshStandardMaterial({ color: 0x86efac, roughness: 0.45, transparent: true, opacity: 0.85 })
    );
    benchSample.position.set(0.05, 0.028, 0);
    benchSlideGroup.add(benchSample);

    // Hinged Coverslip (lowers smoothly from 45° angle down to 0° flat!)
    const coverslipPivot = new THREE.Group();
    coverslipPivot.position.set(-0.18, 0.032, 0);
    benchSlideGroup.add(coverslipPivot);
    const coverslipMesh = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.016, 0.46), mats.opticalGlass);
    coverslipMesh.position.set(0.23, 0, 0);
    coverslipPivot.add(coverslipMesh);

    // Stainless Razor & Forceps on prep mat
    const forceps = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.03, 0.08), mats.chrome);
    forceps.position.set(-2.55, 0.06, 1.15);
    forceps.rotation.y = 0.25;
    root.add(forceps);

    // RIGHT SIDE OF BENCH: Compact Realistic 3D Compound Microscope
    const scope = new THREE.Group();
    scope.position.set(1.55, 0, -0.15);
    root.add(scope);

    const base = new THREE.Mesh(new THREE.BoxGeometry(1.65, 0.22, 1.35), mats.castIronBlack);
    base.position.y = 0.11;
    base.castShadow = true;
    base.receiveShadow = true;
    scope.add(base);

    const armCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.55, 0.2, 0),
      new THREE.Vector3(-0.82, 1.15, 0),
      new THREE.Vector3(-0.52, 2.25, 0),
      new THREE.Vector3(0.22, 2.52, 0),
    ]);
    const arm = new THREE.Mesh(new THREE.TubeGeometry(armCurve, 28, 0.14, 14, false), mats.enamelIvory);
    arm.castShadow = true;
    scope.add(arm);

    // Stage
    const stage = new THREE.Mesh(new THREE.BoxGeometry(1.25, 0.09, 1.15), mats.anodizedStage);
    stage.position.set(0.22, 1.28, 0);
    stage.castShadow = true;
    scope.add(stage);

    const stageSlide = createGlassSlideMesh(liveRef.current.stainColorHex, "Mounted");
    stageSlide.scale.setScalar(0.75);
    stageSlide.position.set(0.22, 1.345, 0);
    scope.add(stageSlide);

    // Mirror & Light Beam
    const mirror = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.05, 24), mats.mirrorSilver);
    mirror.position.set(0.22, 0.52, 0);
    mirror.rotation.x = 0.32;
    scope.add(mirror);

    const beam = new THREE.Mesh(
      new THREE.CylinderGeometry(0.11, 0.26, 0.8, 20, 1, true),
      new THREE.MeshBasicMaterial({ color: 0xfef08a, transparent: true, opacity: 0.22, depthWrite: false })
    );
    beam.position.set(0.22, 0.92, 0);
    scope.add(beam);

    // Movable Body Tube + Rotating Nosepiece
    const tubeGroup = new THREE.Group();
    tubeGroup.position.set(0.22, 2.38, 0);
    scope.add(tubeGroup);

    const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.19, 1.05, 24), mats.castIronBlack);
    tube.castShadow = true;
    tubeGroup.add(tube);

    const ocular = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.14, 0.36, 20), mats.knurledBlack);
    ocular.position.y = 0.72;
    tubeGroup.add(ocular);

    const nosepiece = new THREE.Group();
    nosepiece.position.y = -0.58;
    tubeGroup.add(nosepiece);

    const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.32, 0.14, 24), mats.chrome);
    nosepiece.add(disc);

    [
      { a: 0, len: 0.36, col: 0xeab308 },
      { a: Math.PI, len: 0.5, col: 0x3b82f6 },
    ].forEach((ob) => {
      const holder = new THREE.Group();
      holder.rotation.y = ob.a;
      const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.065, ob.len, 18), mats.chrome);
      lens.position.set(0, -ob.len / 2 - 0.05, 0.14);
      holder.add(lens);
      const band = new THREE.Mesh(
        new THREE.CylinderGeometry(0.084, 0.084, 0.05, 18),
        new THREE.MeshStandardMaterial({ color: ob.col })
      );
      band.position.set(0, -ob.len * 0.4 - 0.05, 0.14);
      holder.add(band);
      nosepiece.add(holder);
    });

    // DIRECT 3D RAYCAST INTERACTIONS ON BENCH & MICROSCOPE!
    makeInteractive3D(petri, {
      id: "dish-prep",
      label: "Specimen Petri Dish",
      actionHint: "Click to cut/prepare thin biological specimen onto slide",
      onClick: () => setSectionPrepared(true),
    });
    makeInteractive3D(sampleTissue, {
      id: "tissue-prep",
      label: "Fresh Biological Sample",
      actionHint: "Click to prepare section/peel onto glass slide",
      onClick: () => setSectionPrepared(true),
    });
    makeInteractive3D(forceps, {
      id: "forceps-prep",
      label: "Forceps & Razor",
      actionHint: "Click to prepare thin specimen on the glass slide",
      onClick: () => setSectionPrepared(true),
    });
    makeInteractive3D(watchGlass, {
      id: "stain-glass",
      label: "Staining Watch Glass",
      actionHint: "Click to apply stain / nutrient medium to prepared specimen",
      onClick: () => {
        setSectionPrepared(true);
        setStained(true);
      },
    });
    makeInteractive3D(dropperBottle, {
      id: "dropper-stain",
      label: "Stain Dropper Bottle",
      actionHint: "Click to dispense stain drops onto your slide",
      onClick: () => {
        setSectionPrepared(true);
        setStained(true);
      },
    });
    makeInteractive3D(coverslipPivot, {
      id: "coverslip-lower",
      label: "Glass Coverslip (45°)",
      actionHint: "Click to gently lower coverslip flat without air bubbles",
      onClick: () => {
        setSectionPrepared(true);
        setStained(true);
        setCoverslipLowered(true);
      },
    });
    makeInteractive3D(benchSlideGroup, {
      id: "slide-mount",
      label: "Prepared Glass Slide",
      actionHint: "Click to lower coverslip & transfer slide onto 3D microscope stage",
      onClick: () => {
        if (!liveRef.current.sectionPrepared) {
          setSectionPrepared(true);
        } else if (!liveRef.current.stained) {
          setStained(true);
        } else if (!liveRef.current.coverslipLowered) {
          setCoverslipLowered(true);
        } else {
          setMountedOnStage(true);
        }
      },
    });
    makeInteractive3D(stage, {
      id: "stage-mount",
      label: "Microscope Stage",
      actionHint: "Click to mount prepared slide under stage clips",
      onClick: () => {
        setSectionPrepared(true);
        setStained(true);
        setCoverslipLowered(true);
        setMountedOnStage(true);
      },
    });
    makeInteractive3D(nosepiece, {
      id: "scope-nosepiece",
      label: "Revolving Nosepiece",
      actionHint: "Click to switch objective lens (10× ↔ 40×)",
      onClick: () => setObjective((ob) => (ob === 10 ? 40 : 10)),
    });
    makeInteractive3D(tube, {
      id: "scope-focus",
      label: "Microscope Focus Tube",
      actionHint: "Click to focus sharply on the mounted specimen",
      onClick: () => {
        setMountedOnStage(true);
        setCoarseFocus(liveRef.current.objective === 10 ? 62 : 34);
        setFineFocus(0);
      },
    });

    let curCoverAngle = Math.PI / 4;
    let curTubeY = 2.4;
    let curNoseRot = 0;

    return () => {
      const s = liveRef.current;
      benchSlideGroup.visible = !s.mountedOnStage;
      stageSlide.visible = s.mountedOnStage;

      benchSample.visible = s.sectionPrepared;
      (benchSample.material as THREE.MeshStandardMaterial).color.setHex(
        s.stained ? s.stainColorHex : 0x86efac
      );

      coverslipPivot.visible = s.sectionPrepared;
      const targetAngle = s.coverslipLowered ? 0 : Math.PI / 4;
      curCoverAngle += (targetAngle - curCoverAngle) * 0.12;
      coverslipPivot.rotation.z = curCoverAngle;

      const normH = Math.max(0, Math.min(100, s.coarseFocus + s.fineFocus * 0.45)) / 100;
      const targetY = 1.98 + normH * 0.56;
      curTubeY += (targetY - curTubeY) * 0.14;
      tubeGroup.position.y = curTubeY;

      const targetRot = s.objective === 10 ? 0 : Math.PI;
      curNoseRot += (targetRot - curNoseRot) * 0.14;
      nosepiece.rotation.y = curNoseRot;

      stageSlide.position.x = 0.22 + s.panX * 0.2;
      stageSlide.position.z = s.panY * 0.18;
    };
  }, []);

  const guidedSteps: BiologyGuidedStep[] = useMemo(
    () => [
      {
        id: "prep",
        title: config.isPermanentSlideOnly ? "Select Permanent Slide" : config.prepActionLabel,
        instruction: config.isPermanentSlideOnly
          ? "Choose a specimen slide from the laboratory tray."
          : `Perform '${config.prepActionLabel}' to obtain a thin uniform specimen on the slide.`,
        hint: "Click Step 1 on the Wet-Lab Bench Controls.",
        completed: sectionPrepared,
      },
      {
        id: "stain",
        title: `Apply ${config.stainName}`,
        instruction: `Treat the prepared specimen with ${config.stainName} for clear cellular contrast.`,
        hint: "Click Step 2 to apply stain/medium from the watch glass.",
        completed: stained,
      },
      {
        id: "cover",
        title: "Lower Coverslip Gently at 45°",
        instruction: "Lower the glass coverslip slowly at 45° avoiding trapped air bubbles.",
        hint: "Click Step 3 to lower the coverslip onto the slide.",
        completed: coverslipLowered,
      },
      {
        id: "mount",
        title: "Mount Slide on 3D Microscope Stage",
        instruction: "Transfer your prepared slide under the stage clips of the 3D compound microscope.",
        hint: "Click Step 4 ('Place Slide on Stage').",
        completed: mountedOnStage,
      },
      {
        id: "focus",
        title: "Focus Sharply (10× → 40×) & Log Observation",
        instruction: "Adjust Coarse & Fine Focus until cellular structures are razor sharp, then log your observation.",
        hint: "Set Coarse Focus near 62 (at 10×) or 34 (at 40×), then click 'Record Observation'.",
        completed: isSharp && logs.length >= 1,
      },
    ],
    [config, sectionPrepared, stained, coverslipLowered, mountedOnStage, isSharp, logs.length]
  );

  const handleLog = () => {
    setLogs((prev) => [
      ...prev,
      {
        id: `m-${Date.now()}`,
        specimen: activeVariant.label,
        mag: `${objective * 10}×`,
        focus: isSharp ? "Sharp Focus ✓" : "Needs Fine Focus",
        notes: activeVariant.keyStructures.join(", "),
      },
    ]);
  };

  const renderVirtualLab = () => (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
      {/* Left 7 cols: Realistic 3D Wet-Lab Bench + Compound Microscope */}
      <div className="xl:col-span-7 space-y-3">
        <Biology3DViewport
          buildScene={buildScene}
          badgeText={`3D Microscopy Bench • ${config.spec.reference.exerciseNumber}`}
          statusPill={`${activeVariant.label} • ${objective * 10}×`}
          hotspots={hotspots}
          selectedHotspotId={selectedHotspotId}
          onSelectHotspot={(h) => setSelectedHotspotId(h.id)}
          cameraPresets={BENCH_CAMERAS}
          initialCamera={{ azimuth: 0.36, elevation: 0.34, distance: 8.8, lookAt: [0.1, 1.4, 0] }}
        />

        {/* Specimen Selector + Diagnostic Structures Card */}
        <div className="rounded-2xl bg-white border border-slate-200 p-4 shadow-2xs space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-black text-slate-800 uppercase tracking-wider">
              Select Biological Specimen / Stage ({config.variants.length})
            </span>
            <span className="text-[11px] font-bold text-emerald-700">
              {activeVariant.keyStructures.length} Diagnostic Structures
            </span>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {config.variants.map((v, idx) => (
              <button
                key={v.id}
                type="button"
                onClick={() => setVariantIdx(idx)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold border cursor-pointer transition-all ${
                  idx === variantIdx
                    ? "bg-emerald-600 text-white border-emerald-600 shadow-2xs"
                    : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100"
                }`}
              >
                {v.label}
              </button>
            ))}
          </div>
          <p className="text-xs text-slate-600 leading-relaxed">{activeVariant.diagnosticNote}</p>
          <div className="flex flex-wrap gap-1.5">
            {activeVariant.keyStructures.map((st) => (
              <span
                key={st}
                className="px-2.5 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-[11px] font-bold"
              >
                ✓ {st}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Right 5 cols: Synchronized Optical Eyepiece + Hands-On Bench Actions */}
      <div className="xl:col-span-5 space-y-3">
        <div className="rounded-3xl bg-slate-950 text-white p-4 border border-slate-800 shadow-md space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 text-xs font-black text-emerald-300">
              <Eye className="w-4 h-4" />
              <span>Live Microscope Eyepiece ({objective * 10}×)</span>
            </div>
            <span
              className={`px-2.5 py-0.5 rounded-full text-[10.5px] font-black ${
                isSharp ? "bg-emerald-500 text-slate-950" : "bg-slate-800 text-slate-300"
              }`}
            >
              {!mountedOnStage ? "Slide Not Mounted" : isSharp ? "Sharp Focus ✓" : "Adjust Focus Knobs"}
            </span>
          </div>

          <SpecimenOpticalCanvas
            visualType={config.visualType}
            variant={activeVariant}
            mounted={mountedOnStage}
            stained={stained}
            objective={objective}
            focusError={focusError}
            panX={panX}
            panY={panY}
            processVal={processVal}
          />

          <div className="flex items-center justify-between gap-2 bg-slate-900 rounded-xl px-3 py-2 border border-slate-800 text-[11px]">
            <span className="text-slate-300 font-semibold truncate">{activeVariant.label}</span>
            <button
              type="button"
              onClick={handleLog}
              disabled={!mountedOnStage}
              className="px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-500 disabled:bg-slate-700 text-white font-black flex items-center gap-1 cursor-pointer shrink-0"
            >
              <Plus className="w-3 h-3" />
              <span>Record Observation</span>
            </button>
          </div>
        </div>

        {/* Hands-On Interactive Preparation & Focusing Controls */}
        <div className="rounded-3xl bg-white border border-slate-200 p-4 shadow-2xs space-y-3">
          <div className="text-[11px] font-black uppercase tracking-wider text-slate-500">
            Hands-On Bench Procedure
          </div>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setSectionPrepared(true)}
              className={`px-2.5 py-2 rounded-xl border text-xs font-extrabold flex items-center justify-center gap-1.5 cursor-pointer ${
                sectionPrepared
                  ? "bg-emerald-50 border-emerald-300 text-emerald-800"
                  : "bg-slate-900 text-white border-slate-900 hover:bg-black"
              }`}
            >
              <Scissors className="w-3.5 h-3.5" />
              <span className="truncate">{sectionPrepared ? "1. Prepared ✓" : `1. ${config.prepActionLabel}`}</span>
            </button>

            <button
              type="button"
              disabled={!sectionPrepared}
              onClick={() => setStained(true)}
              className={`px-2.5 py-2 rounded-xl border text-xs font-extrabold flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50 ${
                stained
                  ? "bg-emerald-50 border-emerald-300 text-emerald-800"
                  : "bg-rose-600 text-white border-rose-600 hover:bg-rose-700"
              }`}
            >
              <Droplets className="w-3.5 h-3.5" />
              <span className="truncate">{stained ? "2. Stained ✓" : `2. Add ${config.stainName}`}</span>
            </button>

            <button
              type="button"
              disabled={!stained}
              onClick={() => setCoverslipLowered(true)}
              className={`px-2.5 py-2 rounded-xl border text-xs font-extrabold flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50 ${
                coverslipLowered
                  ? "bg-emerald-50 border-emerald-300 text-emerald-800"
                  : "bg-indigo-600 text-white border-indigo-600 hover:bg-indigo-700"
              }`}
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>{coverslipLowered ? "3. Coverslip 45° ✓" : "3. Lower Coverslip"}</span>
            </button>

            <button
              type="button"
              disabled={!coverslipLowered}
              onClick={() => setMountedOnStage((v) => !v)}
              className={`px-2.5 py-2 rounded-xl border text-xs font-extrabold flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50 ${
                mountedOnStage
                  ? "bg-emerald-600 text-white border-emerald-600"
                  : "bg-slate-900 text-white border-slate-900 hover:bg-black"
              }`}
            >
              <Microscope className="w-3.5 h-3.5" />
              <span>{mountedOnStage ? "4. On Stage ✓" : "4. Mount on Stage"}</span>
            </button>
          </div>

          {/* Live Biological Process Slider (Plasmolysis concentration / Pollen growth time / Stomatal aperture) */}
          {config.processControl && (
            <div className="pt-2 border-t border-slate-100">
              <div className="flex justify-between text-[11px] font-bold text-slate-700 mb-1">
                <span className="flex items-center gap-1">
                  <Play className="w-3 h-3 text-emerald-600" />
                  {config.processControl.label}
                </span>
                <span className="font-mono text-emerald-700">
                  {processVal} {config.processControl.unit}
                </span>
              </div>
              <input
                type="range"
                min={config.processControl.min}
                max={config.processControl.max}
                value={processVal}
                onChange={(e) => setProcessVal(Number(e.target.value))}
                className="w-full accent-emerald-600 cursor-pointer"
              />
            </div>
          )}

          {/* Objective Switching & Coarse / Fine Focus */}
          <div className="space-y-2 pt-2 border-t border-slate-100">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-bold text-slate-700 flex items-center gap-1">
                <RotateCw className="w-3.5 h-3.5 text-emerald-600" />
                Objective Lens
              </span>
              <div className="flex gap-1.5">
                {([10, 40] as const).map((ob) => (
                  <button
                    key={ob}
                    type="button"
                    onClick={() => setObjective(ob)}
                    className={`px-3 py-1 rounded-lg text-xs font-black border cursor-pointer ${
                      objective === ob
                        ? "bg-emerald-600 text-white border-emerald-600"
                        : "bg-slate-50 text-slate-700 border-slate-200"
                    }`}
                  >
                    {ob}× ({ob * 10}×)
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <div className="flex justify-between text-[10.5px] font-bold text-slate-600">
                  <span className="flex items-center gap-0.5">
                    <Focus className="w-3 h-3" /> Coarse
                  </span>
                  <span className="font-mono">{coarseFocus}</span>
                </div>
                <input
                  type="range"
                  min={15}
                  max={95}
                  value={coarseFocus}
                  onChange={(e) => setCoarseFocus(Number(e.target.value))}
                  className="w-full accent-slate-900 cursor-pointer"
                />
              </div>
              <div>
                <div className="flex justify-between text-[10.5px] font-bold text-slate-600">
                  <span>Fine Focus</span>
                  <span className="font-mono">{fineFocus}</span>
                </div>
                <input
                  type="range"
                  min={-10}
                  max={10}
                  step={0.5}
                  value={fineFocus}
                  onChange={(e) => setFineFocus(Number(e.target.value))}
                  className="w-full accent-emerald-600 cursor-pointer"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <div className="flex justify-between text-[10.5px] font-bold text-slate-600">
                  <span>Stage Pan X</span>
                  <span className="font-mono">{panX.toFixed(1)}</span>
                </div>
                <input
                  type="range"
                  min={-1}
                  max={1}
                  step={0.1}
                  value={panX}
                  onChange={(e) => setPanX(Number(e.target.value))}
                  className="w-full accent-indigo-600 cursor-pointer"
                />
              </div>
              <div>
                <div className="flex justify-between text-[10.5px] font-bold text-slate-600">
                  <span>Stage Pan Y</span>
                  <span className="font-mono">{panY.toFixed(1)}</span>
                </div>
                <input
                  type="range"
                  min={-1}
                  max={1}
                  step={0.1}
                  value={panY}
                  onChange={(e) => setPanY(Number(e.target.value))}
                  className="w-full accent-indigo-600 cursor-pointer"
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  const renderObservationsSection = () => (
    <div className="rounded-3xl bg-white border border-slate-200 p-5 shadow-2xs space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-sm font-display font-extrabold text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
          <Sparkles className="w-4 h-4 text-emerald-600" />
          <span>Microscopic Observation Table</span>
        </h2>
        <button
          type="button"
          onClick={handleLog}
          disabled={!mountedOnStage}
          className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-300 text-white text-xs font-black cursor-pointer"
        >
          + Log Current Field ({activeVariant.label})
        </button>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="bg-emerald-50 text-emerald-950">
              <th className="p-2.5 border border-emerald-200 font-black">#</th>
              <th className="p-2.5 border border-emerald-200 font-black">Specimen / Stage</th>
              <th className="p-2.5 border border-emerald-200 font-black">Magnification</th>
              <th className="p-2.5 border border-emerald-200 font-black">Focus Quality</th>
              <th className="p-2.5 border border-emerald-200 font-black">Key Diagnostic Structures Observed</th>
            </tr>
          </thead>
          <tbody>
            {logs.length === 0 ? (
              <tr>
                <td colSpan={5} className="p-4 text-center text-slate-500 border border-slate-200">
                  Prepare and mount a slide in the 3D Virtual Lab, focus sharply, and click &quot;Record Observation&quot;.
                </td>
              </tr>
            ) : (
              logs.map((row, idx) => (
                <tr key={row.id}>
                  <td className="p-2.5 border border-slate-200 font-mono">{idx + 1}</td>
                  <td className="p-2.5 border border-slate-200 font-bold text-slate-900">{row.specimen}</td>
                  <td className="p-2.5 border border-slate-200 font-mono">{row.mag}</td>
                  <td className="p-2.5 border border-slate-200">{row.focus}</td>
                  <td className="p-2.5 border border-slate-200 text-slate-600">{row.notes}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );

  return (
    <BiologyLabShell
      spec={config.spec}
      mode={mode}
      onModeChange={setMode}
      guidedSteps={guidedSteps}
      renderVirtualLab={renderVirtualLab}
      renderObservationsSection={renderObservationsSection}
      recordObservationSummary={`Recorded ${logs.length} microscopic field(s) across ${activeVariant.label} at ${objective * 10}× magnification.`}
    />
  );
};
