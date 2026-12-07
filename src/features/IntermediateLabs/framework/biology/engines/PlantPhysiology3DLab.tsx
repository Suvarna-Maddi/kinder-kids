// framework/biology/engines/PlantPhysiology3DLab.tsx
// Dedicated Realistic Hands-On 3D Plant Physiology & Biotechnology Laboratory Engine:
// Covers:
// 1. Potato Osmometer (Class 11 Ex. 15) — scoop potato, fill 20% sucrose, insert pin, run osmosis vs boiled control
// 2. Imbibition in Raisins/Seeds (Class 11 Ex. 17) — digital balance W1, soak, swell in 3D, blot, re-weigh W2
// 3. Transpiration Rate CoCl2 Paper (Class 11 Ex. 19) — clip blue CoCl2 strips on upper/lower leaf, watch pink shift
// 4. Paper Chromatography of Chloroplast Pigments (Class 11 Ex. 23) — grind spinach, spot strip, run solvent & Rf
// 5. Rate of Respiration in Germinating Seeds (Class 11 Ex. 24) — KOH vial, airtight cork, coloured water rise
// 6. Four Classical Physiology Setups (Class 11 Ex. 25) — Anaerobic, Phototropism, Apical Dominance, Transpiration Pull
// 7. DNA Isolation from Plant Material (Class 12 CBSE Exp. 5) — grind, detergent+NaCl lysis, filter, chilled ethanol, spool DNA!
// 8. Effect of pH on Seed Germination (Class 12 IP-1) — 6 petri dishes (pH 4–9) with animated germinating radicles.

import React, { useCallback, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import {
  Beaker,
  CheckCircle2,
  FlaskConical,
  Play,
  Plus,
  RotateCcw,
  Sparkles,
  Timer,
} from "lucide-react";
import { Biology3DViewport, makeInteractive3D } from "../Biology3DViewport";
import { BiologyLabShell } from "../BiologyLabShell";
import { createBiologyMaterials } from "../biologyMeshes";
import {
  BiologyCameraPreset,
  BiologyExperimentSpec,
  BiologyGuidedStep,
  BiologyHotspot3D,
  BiologyLabMode,
} from "../biologyTypes";

export type PhysiologyApparatusKind =
  | "potato_osmometer"
  | "imbibition_raisins"
  | "transpiration_cocl2"
  | "chromatography_pigments"
  | "respiration_seeds"
  | "classical_four_setups"
  | "dna_isolation"
  | "ph_seed_germination";

export interface PlantPhysiologyConfig {
  spec: BiologyExperimentSpec;
  kind: PhysiologyApparatusKind;
  stepLabels: [string, string, string, string];
  controlParamLabel: string;
  controlParamUnit: string;
  controlMin: number;
  controlMax: number;
  controlDefault: number;
  variantOptions?: { id: string; label: string; note: string }[];
}

const CAMERAS: BiologyCameraPreset[] = [
  { id: "bench", label: "Bench View", azimuth: 0.44, elevation: 0.34, distance: 8.2, lookAt: [0, 1.3, 0] },
  { id: "closeup", label: "Apparatus Close-up", azimuth: 0.15, elevation: 0.24, distance: 4.9, lookAt: [0, 1.25, 0] },
  { id: "top", label: "Top Inspection", azimuth: 0.1, elevation: 1.05, distance: 6.2, lookAt: [0, 0.8, 0] },
];

export const PlantPhysiology3DLab: React.FC<{ config: PlantPhysiologyConfig }> = ({ config }) => {
  const [mode, setMode] = useState<BiologyLabMode>("guided");
  const [stepDone, setStepDone] = useState<[boolean, boolean, boolean, boolean]>([
    false,
    false,
    false,
    false,
  ]);
  const [running, setRunning] = useState(false);
  const [progress, setProgress] = useState(0); // 0 to 100 simulated biological progress
  const [paramVal, setParamVal] = useState(config.controlDefault);
  const [variantId, setVariantId] = useState(config.variantOptions?.[0]?.id ?? "default");
  const [selectedHotspot, setSelectedHotspot] = useState<string | null>("apparatus");
  const [logs, setLogs] = useState<{ id: string; trial: string; reading: string; conclusion: string }[]>([]);

  const liveRef = useRef({
    kind: config.kind,
    stepDone,
    running,
    progress,
    paramVal,
    variantId,
  });
  liveRef.current = { kind: config.kind, stepDone, running, progress, paramVal, variantId };

  // Compute live realistic quantitative reading per experiment
  const liveMetrics = useMemo(() => {
    const p = progress / 100;
    switch (config.kind) {
      case "potato_osmometer": {
        const isBoiled = variantId === "boiled";
        const riseMm = isBoiled ? 0 : +(p * (paramVal / 20) * 18.5).toFixed(1);
        return {
          headline: `Sucrose Meniscus Rise: +${riseMm} mm`,
          detail: isBoiled
            ? "Boiled potato control: cells are dead (semi-permeability lost) → 0.0 mm rise."
            : `Fresh living tuber with ${paramVal}% sucrose: water enters cavity by endosmosis.`,
          recordText: `${isBoiled ? "Boiled Control" : `Fresh Tuber (${paramVal}% Sucrose)`} → Rise = ${riseMm} mm`,
        };
      }
      case "imbibition_raisins": {
        const w1 = 10.0;
        const w2 = +(w1 + p * 6.8 * (paramVal / 100 + 0.5)).toFixed(2);
        const pct = +(((w2 - w1) / w1) * 100).toFixed(1);
        return {
          headline: `W₁ = ${w1.toFixed(1)} g  →  W₂ = ${w2.toFixed(2)} g  (${pct}% imbibed)`,
          detail: "Hydrophilic colloids adsorb water along the water-potential gradient, swelling raisin volume.",
          recordText: `W₁=${w1}g, W₂=${w2}g → % Imbibition = ${pct}%`,
        };
      }
      case "transpiration_cocl2": {
        const lowerPink = Math.min(100, Math.round(p * 135));
        const upperPink = Math.min(100, Math.round(p * 42));
        return {
          headline: `Lower Strip Pink: ${lowerPink}%  |  Upper Strip Pink: ${upperPink}%`,
          detail: "Dicot dorsiventral leaf bears far more stomata on lower epidermis → faster blue-to-pink CoCl₂ shift.",
          recordText: `Lower surface: ${lowerPink}% pink (faster) vs Upper surface: ${upperPink}% pink`,
        };
      }
      case "chromatography_pigments": {
        const sf = +(p * 12.0).toFixed(1);
        return {
          headline: `Solvent Front: ${sf} cm  |  4 Bands Separated`,
          detail:
            p > 0.4
              ? "Carotene (Rf≈0.95 orange) • Xanthophyll (Rf≈0.71 yellow) • Chl a (Rf≈0.58 blue-green) • Chl b (Rf≈0.42 yellow-green)"
              : "Spot concentrated spinach extract 2 cm above base and run mobile phase.",
          recordText: `Solvent front ${sf} cm — Rf: Carotene 0.95, Xanthophyll 0.71, Chl a 0.58, Chl b 0.42`,
        };
      }
      case "respiration_seeds": {
        const isBoiled = variantId === "boiled";
        const riseCm = isBoiled ? 0 : +(p * 6.4 * (paramVal / 25)).toFixed(2);
        return {
          headline: `Coloured Water Rise: +${riseCm} cm`,
          detail: isBoiled
            ? "Boiled seeds control: no respiration → 0.0 cm rise."
            : "Germinating seeds consume O₂; KOH absorbs evolved CO₂ → partial vacuum pulls liquid upward.",
          recordText: `${isBoiled ? "Boiled Control" : `Germinating Seeds (${paramVal} seeds)`} → Rise = ${riseCm} cm`,
        };
      }
      case "classical_four_setups": {
        const map: Record<string, { h: string; d: string }> = {
          anaerobic: {
            h: `CO₂ Gas Pocket: ${(p * 4.2).toFixed(1)} mL (KOH Absorbs Gas)`,
            d: "Anaerobic fermentation in soaked seeds releases CO₂ without O₂, displacing mercury downward.",
          },
          phototropism: {
            h: `Shoot Curvature Toward Light: ${(p * 34).toFixed(0)}°`,
            d: "Unilateral light redistributes auxin (IAA) to the shaded side, causing asymmetric cell elongation.",
          },
          apical: {
            h: `Lateral Bud Growth: +${(p * 22).toFixed(1)} mm (Decapitated Shoot)`,
            d: "Removing the apical bud eliminates apical auxin inhibition, releasing axillary lateral buds.",
          },
          suction: {
            h: `Mercury Column Rise: +${(p * 4.8).toFixed(1)} cm Hg`,
            d: "Transpiration from leafy shoot creates negative cohesion-tension suction pulling mercury up.",
          },
        };
        const cur = map[variantId] ?? map.anaerobic;
        return { headline: cur.h, detail: cur.d, recordText: `${variantId.toUpperCase()}: ${cur.h}` };
      }
      case "dna_isolation": {
        const spooled = stepDone[3] && p > 0.55;
        return {
          headline: spooled
            ? "White Fibrous DNA Strands Spooled on Glass Rod ✓"
            : stepDone[2]
            ? `Chilled Ethanol Interface Precipitation: ${Math.round(p * 100)}%`
            : "Follow steps: Homogenize → Filter → Layer Chilled 95% Ethanol → Spool DNA",
          detail:
            "Detergent lyses lipid membranes, NaCl neutralizes phosphate charges, and chilled ethanol precipitates insoluble DNA strands.",
          recordText: `Plant DNA (${variantId}) precipitated at chilled ethanol interface & spooled cleanly`,
        };
      }
      case "ph_seed_germination": {
        const optimalPct = Math.round(p * 95);
        const acidPct = Math.round(p * 22);
        return {
          headline: `Day ${Math.max(1, Math.round(p * 5))}: pH 7.0 (${optimalPct}%) vs pH 4.0 (${acidPct}%)`,
          detail: "Neutral pH 6.5–7.0 yields highest germination & radicle elongation; strong acid/alkali inhibits enzymes.",
          recordText: `Day ${Math.max(1, Math.round(p * 5))} — Optimal germination at pH 7 (${optimalPct}%), inhibited at pH 4 (${acidPct}%)`,
        };
      }
    }
  }, [config.kind, progress, paramVal, variantId, stepDone]);

  const hotspots: BiologyHotspot3D[] = useMemo(
    () => [
      {
        id: "apparatus",
        label: config.spec.apparatus[0]?.name ?? "Primary Apparatus",
        shortLabel: "Main Setup",
        category: "apparatus",
        position: [0, 1.45, 0],
        summary: liveMetrics.headline,
        ncertDetail: liveMetrics.detail,
        focusCamera: CAMERAS[1],
      },
      {
        id: "reagent",
        label: config.spec.apparatus[1]?.name ?? "Reagent / Medium",
        shortLabel: "Reagent",
        category: "apparatus",
        position: [1.9, 0.75, 0.3],
        summary: config.spec.apparatus[1]?.specification ?? "NCERT-prescribed solution/reagent.",
        ncertDetail: config.spec.scientificPrinciple,
        focusCamera: CAMERAS[0],
      },
    ],
    [config.spec, liveMetrics]
  );

  // Build bespoke photorealistic 3D apparatus for each of the 8 Plant Physiology / Biotech labs!
  const buildScene = useCallback((_scene: THREE.Scene, root: THREE.Group) => {
    const mats = createBiologyMaterials();
    const kind = liveRef.current.kind;

    // Animated references updated every frame
    let animTick: (p: number, s: typeof liveRef.current, t: number) => void = () => {};

    if (kind === "potato_osmometer") {
      // Glass Petri dish with clear water
      const dish = new THREE.Mesh(
        new THREE.CylinderGeometry(1.55, 1.55, 0.42, 36, 1, true),
        mats.opticalGlass
      );
      dish.position.y = 0.22;
      root.add(dish);
      const dishWater = new THREE.Mesh(
        new THREE.CylinderGeometry(1.5, 1.5, 0.28, 36),
        new THREE.MeshPhysicalMaterial({
          color: 0x38bdf8,
          transmission: 0.78,
          roughness: 0.08,
          transparent: true,
          opacity: 0.55,
        })
      );
      dishWater.position.y = 0.16;
      root.add(dishWater);

      // Realistic sculpted Peeled Potato Tuber with scooped translucent cutaway cavity!
      const potatoOuter = new THREE.Mesh(
        new THREE.CylinderGeometry(0.78, 0.86, 1.65, 28, 1, true),
        new THREE.MeshStandardMaterial({ color: 0xead69e, roughness: 0.78 })
      );
      potatoOuter.position.y = 0.86;
      potatoOuter.castShadow = true;
      root.add(potatoOuter);

      const potatoRim = new THREE.Mesh(
        new THREE.TorusGeometry(0.62, 0.16, 14, 28),
        new THREE.MeshStandardMaterial({ color: 0xf3e4b5, roughness: 0.72 })
      );
      potatoRim.rotation.x = Math.PI / 2;
      potatoRim.position.y = 1.66;
      root.add(potatoRim);

      // Sucrose liquid column inside potato cavity (rises smoothly during osmosis!)
      const sucroseLiquid = new THREE.Mesh(
        new THREE.CylinderGeometry(0.56, 0.54, 1.0, 24),
        new THREE.MeshPhysicalMaterial({
          color: 0xf59e0b,
          roughness: 0.15,
          transparent: true,
          opacity: 0.82,
        })
      );
      sucroseLiquid.position.y = 0.75;
      root.add(sucroseLiquid);

      // Initial Pin (red head) & Final Level Pin (emerald head)
      const pin1 = new THREE.Mesh(new THREE.SphereGeometry(0.08, 14, 14), new THREE.MeshStandardMaterial({ color: 0xef4444 }));
      pin1.position.set(0.74, 1.02, 0.2);
      root.add(pin1);
      const pin2 = new THREE.Mesh(new THREE.SphereGeometry(0.08, 14, 14), new THREE.MeshStandardMaterial({ color: 0x10b981 }));
      pin2.position.set(-0.74, 1.02, 0.2);
      root.add(pin2);

      // Sucrose beaker on right
      const beaker = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, 0.95, 24), mats.opticalGlass);
      beaker.position.set(2.1, 0.48, 0.2);
      root.add(beaker);

      makeInteractive3D(potatoOuter, {
        id: "potato-scoop",
        label: "Fresh Potato Tuber",
        actionHint: "Click to scoop cavity, insert pin & start osmosis",
        onClick: () => {
          const d = liveRef.current.stepDone;
          if (!d[0]) completeStep(0);
          else if (!d[1]) completeStep(1);
          else if (!d[2]) completeStep(2);
          else {
            completeStep(3);
            setRunning(true);
          }
        },
      });
      makeInteractive3D(beaker, {
        id: "sucrose-beaker",
        label: "20% Sucrose Solution Beaker",
        actionHint: "Click to pour 20% sucrose into scooped potato cavity",
        onClick: () => {
          completeStep(0);
          completeStep(1);
        },
      });
      makeInteractive3D(dish, {
        id: "water-dish",
        label: "Water Petri Dish",
        actionHint: "Click to mark pin level & start live endosmosis",
        onClick: () => {
          completeStep(0);
          completeStep(1);
          completeStep(2);
        },
      });

      animTick = (p, s) => {
        const filled = s.stepDone[1];
        sucroseLiquid.visible = filled;
        pin1.visible = s.stepDone[2];
        const rise = s.variantId === "boiled" ? 0 : p * 0.56;
        sucroseLiquid.scale.y = 0.45 + rise;
        sucroseLiquid.position.y = 0.42 + (0.45 + rise) * 0.5;
        pin2.visible = filled && p > 0.3;
        pin2.position.y = 0.95 + rise * 0.95;
      };
    } else if (kind === "chromatography_pigments") {
      // Stoppered Glass Chromatography Jar with Solvent & Rising Whatman No. 1 Strip
      const jar = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 0.85, 3.1, 32, 1, true), mats.opticalGlass);
      jar.position.set(0, 1.56, 0);
      jar.castShadow = true;
      root.add(jar);

      const cork = new THREE.Mesh(
        new THREE.CylinderGeometry(0.88, 0.78, 0.32, 28),
        new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.88 })
      );
      cork.position.set(0, 3.18, 0);
      root.add(cork);

      // Mobile phase solvent at base
      const solvent = new THREE.Mesh(
        new THREE.CylinderGeometry(0.81, 0.81, 0.36, 28),
        new THREE.MeshPhysicalMaterial({ color: 0xfef9c3, transmission: 0.82, transparent: true, opacity: 0.55 })
      );
      solvent.position.set(0, 0.19, 0);
      root.add(solvent);

      // Whatman No. 1 Paper Strip + 4 Separating Pigment Bands!
      const stripGroup = new THREE.Group();
      stripGroup.position.set(0, 1.62, 0);
      root.add(stripGroup);

      const paper = new THREE.Mesh(new THREE.BoxGeometry(0.56, 2.55, 0.025), mats.paperWhite);
      stripGroup.add(paper);

      // Initial loaded pigment spot
      const originSpot = new THREE.Mesh(
        new THREE.CylinderGeometry(0.08, 0.08, 0.032, 18),
        new THREE.MeshStandardMaterial({ color: 0x14532d })
      );
      originSpot.rotation.x = Math.PI / 2;
      originSpot.position.set(0, -0.82, 0.01);
      stripGroup.add(originSpot);

      const bandDefs = [
        { col: 0x84cc16, rf: 0.42 }, // Chlorophyll b (yellow-green)
        { col: 0x059669, rf: 0.58 }, // Chlorophyll a (blue-green)
        { col: 0xfacc15, rf: 0.71 }, // Xanthophyll (yellow)
        { col: 0xf97316, rf: 0.95 }, // Carotene (orange)
      ];
      const bandMeshes = bandDefs.map((b) => {
        const m = new THREE.Mesh(
          new THREE.BoxGeometry(0.46, 0.11, 0.032),
          new THREE.MeshStandardMaterial({ color: b.col, transparent: true, opacity: 0.9 })
        );
        m.position.set(0, -0.82, 0.01);
        stripGroup.add(m);
        return { mesh: m, rf: b.rf };
      });

      // Mortar & Pestle with green spinach extract on the right
      const mortar = new THREE.Mesh(new THREE.CylinderGeometry(0.58, 0.38, 0.52, 24), mats.enamelIvory);
      mortar.position.set(2.05, 0.26, 0.4);
      mortar.castShadow = true;
      root.add(mortar);
      const extract = new THREE.Mesh(
        new THREE.CylinderGeometry(0.48, 0.48, 0.08, 22),
        new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.3 })
      );
      extract.position.set(2.05, 0.44, 0.4);
      root.add(extract);

      makeInteractive3D(mortar, {
        id: "chrom-mortar",
        label: "Spinach & Acetone Mortar",
        actionHint: "Click to grind spinach leaves and prepare chloroplast pigment extract",
        onClick: () => completeStep(0),
      });
      makeInteractive3D(stripGroup, {
        id: "chrom-strip",
        label: "Whatman No. 1 Chromatography Strip",
        actionHint: "Click to spot pigment dot & suspend strip above solvent",
        onClick: () => {
          completeStep(0);
          completeStep(1);
        },
      });
      makeInteractive3D(jar, {
        id: "chrom-jar",
        label: "Chromatography Solvent Jar",
        actionHint: "Click to run ascending pigment separation & compute Rf",
        onClick: () => {
          completeStep(0);
          completeStep(1);
          completeStep(2);
          completeStep(3);
        },
      });

      animTick = (p, s) => {
        originSpot.visible = s.stepDone[1];
        const travel = p * 1.85;
        bandMeshes.forEach(({ mesh, rf }) => {
          mesh.visible = s.stepDone[2] && p > 0.05;
          mesh.position.y = -0.82 + travel * rf;
        });
      };
    } else if (kind === "dna_isolation") {
      // Realistic 3D Biotechnology Bench: Mortar + Muslin Filter Funnel + Tilted DNA Precipitation Test Tube + Glass Spooling Rod!
      const rack = new THREE.Mesh(
        new THREE.BoxGeometry(2.6, 0.14, 0.95),
        new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.65 })
      );
      rack.position.set(0, 0.07, 0);
      rack.castShadow = true;
      root.add(rack);

      // Main Borosilicate Test Tube
      const tubeGroup = new THREE.Group();
      tubeGroup.position.set(0, 1.35, 0);
      root.add(tubeGroup);

      const tubeGlass = new THREE.Mesh(
        new THREE.CylinderGeometry(0.32, 0.32, 2.35, 28, 1, true),
        mats.opticalGlass
      );
      tubeGlass.castShadow = true;
      tubeGroup.add(tubeGlass);

      // Aqueous green plant filtrate layer (bottom)
      const aqueous = new THREE.Mesh(
        new THREE.CylinderGeometry(0.29, 0.29, 1.05, 24),
        new THREE.MeshPhysicalMaterial({ color: 0x4ade80, roughness: 0.2, transparent: true, opacity: 0.72 })
      );
      aqueous.position.y = -0.62;
      tubeGroup.add(aqueous);

      // Ice-cold 95% Ethanol upper layer (clear translucent)
      const ethanol = new THREE.Mesh(
        new THREE.CylinderGeometry(0.29, 0.29, 0.78, 24),
        new THREE.MeshPhysicalMaterial({ color: 0xe0f2fe, transmission: 0.86, transparent: true, opacity: 0.55 })
      );
      ethanol.position.y = 0.28;
      tubeGroup.add(ethanol);

      // White Fibrous Precipitating DNA Strands Cloud at Interface!
      const dnaCloud = new THREE.Group();
      dnaCloud.position.y = -0.06;
      tubeGroup.add(dnaCloud);
      for (let i = 0; i < 18; i++) {
        const strand = new THREE.Mesh(
          new THREE.TorusGeometry(0.06 + (i % 4) * 0.035, 0.014, 8, 18, Math.PI * 1.4),
          new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xe2e8f0, emissiveIntensity: 0.35, roughness: 0.4 })
        );
        strand.position.set(Math.cos(i) * 0.1, (i - 9) * 0.024, Math.sin(i) * 0.1);
        strand.rotation.set(i * 0.7, i * 0.9, i * 0.4);
        dnaCloud.add(strand);
      }

      // Glass Spooling Rod lowering into the tube to spool DNA!
      const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 2.4, 16), mats.opticalGlass);
      rod.position.set(0, 1.25, 0);
      tubeGroup.add(rod);

      // Chilled Ethanol Ice Bucket on right
      const iceBucket = new THREE.Mesh(
        new THREE.CylinderGeometry(0.62, 0.52, 0.85, 24),
        new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.45 })
      );
      iceBucket.position.set(2.1, 0.43, 0.2);
      iceBucket.castShadow = true;
      root.add(iceBucket);
      const ethBottle = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 1.05, 20), mats.opticalGlass);
      ethBottle.position.set(2.1, 0.95, 0.2);
      root.add(ethBottle);

      // Mortar & Pestle on left
      const mortar = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.42, 0.56, 24), mats.enamelIvory);
      mortar.position.set(-2.1, 0.28, 0.2);
      mortar.castShadow = true;
      root.add(mortar);

      makeInteractive3D(mortar, {
        id: "dna-mortar",
        label: "Mortar & Pestle (Salt + Detergent Buffer)",
        actionHint: "Click to homogenize plant tissue and lyse cell membranes",
        onClick: () => completeStep(0),
      });
      makeInteractive3D(tubeGroup, {
        id: "dna-tube",
        label: "DNA Precipitation Test Tube",
        actionHint: "Click to filter extract or spool precipitated white DNA strands",
        onClick: () => {
          const d = liveRef.current.stepDone;
          if (!d[0]) completeStep(0);
          else if (!d[1]) completeStep(1);
          else if (!d[2]) completeStep(2);
          else completeStep(3);
        },
      });
      makeInteractive3D(iceBucket, {
        id: "dna-ethanol",
        label: "Ice-Cold 95% Ethanol Bucket",
        actionHint: "Click to slowly layer chilled ethanol & precipitate white DNA",
        onClick: () => {
          completeStep(0);
          completeStep(1);
          completeStep(2);
        },
      });
      makeInteractive3D(ethBottle, {
        id: "dna-eth-bottle",
        label: "Chilled 95% Ethanol Bottle",
        actionHint: "Click to pour cold ethanol down test-tube wall",
        onClick: () => {
          completeStep(0);
          completeStep(1);
          completeStep(2);
        },
      });
      makeInteractive3D(rod, {
        id: "dna-rod",
        label: "Glass Spooling Rod",
        actionHint: "Click to wind and spool white fibrous DNA strands",
        onClick: () => {
          completeStep(0);
          completeStep(1);
          completeStep(2);
          completeStep(3);
        },
      });

      animTick = (p, s, t) => {
        aqueous.visible = s.stepDone[1];
        ethanol.visible = s.stepDone[2];
        dnaCloud.visible = s.stepDone[2] && p > 0.1;
        dnaCloud.scale.setScalar(0.35 + p * 0.85);
        dnaCloud.rotation.y = t * 0.6;
        rod.visible = s.stepDone[3];
        rod.position.y = s.stepDone[3] ? 0.65 + Math.sin(t * 2) * 0.08 : 1.5;
        if (s.stepDone[3] && p > 0.5) {
          dnaCloud.position.y = 0.05 + p * 0.32;
        } else {
          dnaCloud.position.y = -0.06;
        }
      };
    } else if (kind === "respiration_seeds") {
      // Conical Flask with Germinating Seeds + Suspended KOH Vial + Bent Delivery Tube + Coloured Water Beaker
      const flask = new THREE.Mesh(
        new THREE.CylinderGeometry(0.32, 1.05, 1.75, 32, 1, true),
        mats.opticalGlass
      );
      flask.position.set(-0.9, 0.88, 0);
      flask.castShadow = true;
      root.add(flask);

      // Germinating seeds at bottom of flask
      for (let i = 0; i < 16; i++) {
        const seed = new THREE.Mesh(
          new THREE.SphereGeometry(0.11, 12, 12),
          new THREE.MeshStandardMaterial({ color: 0xa16207, roughness: 0.75 })
        );
        const a = i * 2.1;
        const r = (i % 4) * 0.2;
        seed.position.set(-0.9 + Math.cos(a) * r, 0.16 + (i % 2) * 0.08, Math.sin(a) * r);
        root.add(seed);
      }

      // Suspended small KOH test tube inside flask
      const kohTube = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.65, 18), mats.opticalGlass);
      kohTube.position.set(-0.9, 1.02, 0);
      root.add(kohTube);

      // Rubber cork & bent glass delivery tube
      const cork = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.28, 0.28, 20), mats.rubberFoot);
      cork.position.set(-0.9, 1.82, 0);
      root.add(cork);

      const tubeCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(-0.9, 1.75, 0),
        new THREE.Vector3(-0.9, 2.45, 0),
        new THREE.Vector3(1.25, 2.45, 0),
        new THREE.Vector3(1.25, 0.35, 0),
      ]);
      const deliveryTube = new THREE.Mesh(new THREE.TubeGeometry(tubeCurve, 32, 0.055, 12, false), mats.opticalGlass);
      root.add(deliveryTube);

      // Coloured water beaker on right + rising coloured meniscus column inside right leg of delivery tube!
      const beaker = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 0.65, 0.95, 28, 1, true), mats.opticalGlass);
      beaker.position.set(1.25, 0.48, 0);
      root.add(beaker);
      const water = new THREE.Mesh(
        new THREE.CylinderGeometry(0.61, 0.61, 0.56, 28),
        new THREE.MeshPhysicalMaterial({ color: 0xe11d48, transparent: true, opacity: 0.65 })
      );
      water.position.set(1.25, 0.3, 0);
      root.add(water);

      const risingCol = new THREE.Mesh(
        new THREE.CylinderGeometry(0.042, 0.042, 1.0, 14),
        new THREE.MeshStandardMaterial({ color: 0xe11d48, emissive: 0x9f1239, emissiveIntensity: 0.25 })
      );
      risingCol.position.set(1.25, 0.65, 0);
      root.add(risingCol);

      makeInteractive3D(flask, {
        id: "resp-flask",
        label: "Germinating Seeds Conical Flask",
        actionHint: "Click to load seeds, suspend KOH vial & start respirometry",
        onClick: () => {
          const d = liveRef.current.stepDone;
          if (!d[0]) completeStep(0);
          else if (!d[1]) completeStep(1);
          else completeStep(2);
        },
      });
      makeInteractive3D(beaker, {
        id: "resp-beaker",
        label: "Coloured Water Manometer Beaker",
        actionHint: "Click to run live O₂ consumption & observe rising meniscus",
        onClick: () => {
          completeStep(0);
          completeStep(1);
          completeStep(2);
          completeStep(3);
        },
      });

      animTick = (p, s) => {
        kohTube.visible = s.stepDone[1];
        const rise = s.variantId === "boiled" ? 0.05 : 0.05 + p * 1.45;
        risingCol.scale.y = rise;
        risingCol.position.y = 0.52 + rise * 0.5;
      };
    } else {
      // Realistic 3D Lab Setup for Imbibition, CoCl2 Transpiration, Classical 4 Setups, or pH Seed Germination
      const isPetri = kind === "ph_seed_germination";
      if (isPetri) {
        const phColors = [0xef4444, 0xf97316, 0xeab308, 0x22c55e, 0x06b6d4, 0x6366f1];
        const growths = [0.22, 0.45, 0.78, 1.0, 0.68, 0.3];
        const radicles: { mesh: THREE.Mesh; factor: number }[] = [];
        phColors.forEach((col, i) => {
          const x = (i % 3 - 1) * 1.65;
          const z = i < 3 ? -0.9 : 0.9;
          const dish = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.62, 0.18, 24), mats.opticalGlass);
          dish.position.set(x, 0.1, z);
          root.add(dish);
          const filter = new THREE.Mesh(
            new THREE.CylinderGeometry(0.56, 0.56, 0.03, 24),
            new THREE.MeshStandardMaterial({ color: col, roughness: 0.8, transparent: true, opacity: 0.45 })
          );
          filter.position.set(x, 0.06, z);
          root.add(filter);
          // Seed + animated white radicle sprout
          const seed = new THREE.Mesh(
            new THREE.SphereGeometry(0.11, 12, 12),
            new THREE.MeshStandardMaterial({ color: 0x92400e })
          );
          seed.position.set(x, 0.15, z);
          root.add(seed);
          const rad = new THREE.Mesh(
            new THREE.CylinderGeometry(0.025, 0.04, 0.55, 10),
            new THREE.MeshStandardMaterial({ color: 0xfef9c3 })
          );
          rad.position.set(x + 0.18, 0.15, z);
          rad.rotation.z = -Math.PI / 2;
          root.add(rad);
          radicles.push({ mesh: rad, factor: growths[i] });
          makeInteractive3D(dish, {
            id: `ph-dish-${i}`,
            label: `Petri Dish (pH ${4 + i}.0)`,
            actionHint: "Click to add buffer, place seeds & run 5-day germination",
            onClick: () => {
              completeStep(0);
              completeStep(1);
              completeStep(2);
              completeStep(3);
            },
          });
        });
        animTick = (p) => {
          radicles.forEach(({ mesh, factor }) => {
            mesh.scale.y = 0.05 + p * factor;
          });
        };
      } else {
        // Potted Plant / Imbibition Beaker & Digital Balance
        const pot = new THREE.Mesh(
          new THREE.CylinderGeometry(0.75, 0.55, 0.95, 24),
          new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.85 })
        );
        pot.position.set(0, 0.48, 0);
        pot.castShadow = true;
        root.add(pot);

        const stemPivot = new THREE.Group();
        stemPivot.position.set(0, 0.92, 0);
        root.add(stemPivot);

        const stem = new THREE.Mesh(
          new THREE.CylinderGeometry(0.065, 0.09, 1.75, 16),
          new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.65 })
        );
        stem.position.y = 0.86;
        stem.castShadow = true;
        stemPivot.add(stem);

        // Realistic broad leaf with CoCl2 strips on upper & lower faces
        const leaf = new THREE.Mesh(
          new THREE.BoxGeometry(1.15, 0.04, 0.68),
          new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.5 })
        );
        leaf.position.set(0.62, 1.25, 0);
        leaf.castShadow = true;
        stemPivot.add(leaf);

        const upperStripMat = new THREE.MeshStandardMaterial({ color: 0x2563eb });
        const lowerStripMat = new THREE.MeshStandardMaterial({ color: 0x2563eb });
        const upperStrip = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.02, 0.25), upperStripMat);
        upperStrip.position.set(0.62, 1.285, 0);
        stemPivot.add(upperStrip);
        const lowerStrip = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.02, 0.25), lowerStripMat);
        lowerStrip.position.set(0.62, 1.215, 0);
        stemPivot.add(lowerStrip);

        // Digital analytical scale beside pot for imbibition
        const scaleBody = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.26, 1.2), mats.enamelIvory);
        scaleBody.position.set(2.05, 0.13, 0.2);
        scaleBody.castShadow = true;
        root.add(scaleBody);
        const raisinsGroup = new THREE.Group();
        raisinsGroup.position.set(2.05, 0.34, 0.2);
        root.add(raisinsGroup);
        for (let i = 0; i < 6; i++) {
          const r = new THREE.Mesh(
            new THREE.SphereGeometry(0.11, 14, 14),
            new THREE.MeshStandardMaterial({ color: 0x713f12, roughness: 0.6 })
          );
          r.position.set(Math.cos(i) * 0.26, 0, Math.sin(i) * 0.26);
          raisinsGroup.add(r);
        }

        const blueCol = new THREE.Color(0x2563eb);
        const pinkCol = new THREE.Color(0xf472b6);

        makeInteractive3D(stemPivot, {
          id: "plant-interactive",
          label: "Experimental Plant & CoCl₂ Leaf Strips",
          actionHint: "Click to attach CoCl₂ strips / run live physiological response",
          onClick: () => {
            const d = liveRef.current.stepDone;
            if (!d[0]) completeStep(0);
            else if (!d[1]) completeStep(1);
            else if (!d[2]) completeStep(2);
            else completeStep(3);
          },
        });
        makeInteractive3D(scaleBody, {
          id: "balance-interactive",
          label: "Digital Balance & Raisins",
          actionHint: "Click to weigh W₁, soak raisins, swell in 3D & re-weigh W₂",
          onClick: () => {
            const d = liveRef.current.stepDone;
            if (!d[0]) completeStep(0);
            else if (!d[1]) completeStep(1);
            else if (!d[2]) completeStep(2);
            else completeStep(3);
          },
        });

        animTick = (p, s) => {
          if (kind === "transpiration_cocl2") {
            upperStrip.visible = s.stepDone[1];
            lowerStrip.visible = s.stepDone[1];
            upperStripMat.color.copy(blueCol).lerp(pinkCol, Math.min(1, p * 0.45));
            lowerStripMat.color.copy(blueCol).lerp(pinkCol, Math.min(1, p * 1.35));
          } else if (kind === "imbibition_raisins") {
            raisinsGroup.scale.setScalar(1 + p * 0.55);
          } else if (kind === "classical_four_setups" && s.variantId === "phototropism") {
            stemPivot.rotation.z = -p * 0.58;
          } else {
            stemPivot.rotation.z = 0;
          }
        };
      }
    }

    return (dt: number, elapsed: number) => {
      const s = liveRef.current;
      if (s.running && s.progress < 100) {
        setProgress((prev) => {
          const next = Math.min(100, prev + dt * 22);
          if (next >= 100) setRunning(false);
          return next;
        });
      }
      animTick(s.progress / 100, s, elapsed);
    };
  }, []);

  const guidedSteps: BiologyGuidedStep[] = useMemo(
    () =>
      config.stepLabels.map((lbl, idx) => ({
        id: `phys-s-${idx}`,
        title: lbl,
        instruction: `Perform Step ${idx + 1}: ${lbl}.`,
        hint: `Click button ${idx + 1} in the Hands-On Apparatus Controls.`,
        completed: stepDone[idx],
      })),
    [config.stepLabels, stepDone]
  );

  const completeStep = (idx: number) => {
    setStepDone((prev) => {
      const next = [...prev] as [boolean, boolean, boolean, boolean];
      next[idx] = true;
      return next;
    });
    if (idx === 2) {
      setRunning(true);
    }
  };

  const handleLog = () => {
    setLogs((prev) => [
      ...prev,
      {
        id: `p-${Date.now()}`,
        trial: variantId === "default" ? `Trial ${prev.length + 1}` : variantId,
        reading: liveMetrics.headline,
        conclusion: liveMetrics.recordText,
      },
    ]);
  };

  const renderVirtualLab = () => (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
      <div className="xl:col-span-7 space-y-3">
        <Biology3DViewport
          buildScene={buildScene}
          badgeText={`3D Physiology & Biotech Lab • ${config.spec.reference.exerciseNumber}`}
          statusPill={liveMetrics.headline}
          hotspots={hotspots}
          selectedHotspotId={selectedHotspot}
          onSelectHotspot={(h) => setSelectedHotspot(h.id)}
          cameraPresets={CAMERAS}
          initialCamera={{ azimuth: 0.44, elevation: 0.34, distance: 8.2, lookAt: [0, 1.3, 0] }}
        />

        <div className="rounded-2xl bg-emerald-50/70 border border-emerald-200 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="space-y-0.5">
            <div className="text-xs font-black text-emerald-900">{liveMetrics.headline}</div>
            <p className="text-xs text-emerald-800">{liveMetrics.detail}</p>
          </div>
          <button
            type="button"
            onClick={handleLog}
            className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black flex items-center gap-1.5 shrink-0 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Record Observation</span>
          </button>
        </div>
      </div>

      <div className="xl:col-span-5 space-y-3">
        <div className="rounded-3xl bg-white border border-slate-200 p-4 shadow-2xs space-y-3.5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-black uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
              <FlaskConical className="w-4 h-4 text-emerald-600" />
              <span>Hands-On Experimental Actions</span>
            </span>
            <button
              type="button"
              onClick={() => {
                setStepDone([false, false, false, false]);
                setRunning(false);
                setProgress(0);
              }}
              className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-[11px] font-bold flex items-center gap-1 cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" />
              Reset
            </button>
          </div>

          {/* Optional Experimental vs Control / Setup Variant Selector */}
          {config.variantOptions && config.variantOptions.length > 0 && (
            <div className="space-y-1.5">
              <div className="text-[11px] font-bold text-slate-500">Select Specimen / Setup Mode</div>
              <div className="flex flex-wrap gap-1.5">
                {config.variantOptions.map((v) => (
                  <button
                    key={v.id}
                    type="button"
                    onClick={() => {
                      setVariantId(v.id);
                      setProgress(0);
                      setRunning(false);
                    }}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold border cursor-pointer ${
                      variantId === v.id
                        ? "bg-slate-900 text-white border-slate-900"
                        : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100"
                    }`}
                  >
                    {v.label}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* 4 Interactive Hands-On Sequential Lab Action Buttons */}
          <div className="space-y-2">
            {config.stepLabels.map((lbl, idx) => {
              const done = stepDone[idx];
              const unlocked = idx === 0 || stepDone[idx - 1];
              return (
                <button
                  key={lbl}
                  type="button"
                  disabled={!unlocked}
                  onClick={() => completeStep(idx)}
                  className={`w-full text-left px-3.5 py-2.5 rounded-2xl border text-xs font-extrabold flex items-center justify-between gap-2 transition-all cursor-pointer disabled:opacity-45 ${
                    done
                      ? "bg-emerald-50 border-emerald-300 text-emerald-900"
                      : unlocked
                      ? "bg-slate-900 text-white border-slate-900 hover:bg-black"
                      : "bg-slate-50 text-slate-500 border-slate-200"
                  }`}
                >
                  <span className="flex items-center gap-2">
                    <span
                      className={`w-5 h-5 rounded-full text-[10px] flex items-center justify-center ${
                        done ? "bg-emerald-600 text-white" : "bg-white/20"
                      }`}
                    >
                      {done ? "✓" : idx + 1}
                    </span>
                    <span>{lbl}</span>
                  </span>
                  {done ? <CheckCircle2 className="w-4 h-4 text-emerald-600" /> : <Beaker className="w-4 h-4 opacity-70" />}
                </button>
              );
            })}
          </div>

          {/* Experiment Variable Slider */}
          <div className="pt-2 border-t border-slate-100 space-y-2">
            <div className="flex justify-between text-xs font-bold text-slate-700">
              <span>{config.controlParamLabel}</span>
              <span className="font-mono text-emerald-700">
                {paramVal} {config.controlParamUnit}
              </span>
            </div>
            <input
              type="range"
              min={config.controlMin}
              max={config.controlMax}
              value={paramVal}
              onChange={(e) => setParamVal(Number(e.target.value))}
              className="w-full accent-emerald-600 cursor-pointer"
            />
          </div>

          {/* Time-Lapse Biological Reaction Simulation Control */}
          <div className="pt-2 border-t border-slate-100 space-y-2">
            <div className="flex items-center justify-between text-xs font-bold text-slate-700">
              <span className="flex items-center gap-1">
                <Timer className="w-3.5 h-3.5 text-indigo-600" />
                Biological Process Progress
              </span>
              <span className="font-mono text-indigo-700">{Math.round(progress)}%</span>
            </div>
            <input
              type="range"
              min={0}
              max={100}
              value={Math.round(progress)}
              onChange={(e) => {
                setRunning(false);
                setProgress(Number(e.target.value));
              }}
              className="w-full accent-indigo-600 cursor-pointer"
            />
            <button
              type="button"
              onClick={() => {
                if (progress >= 100) setProgress(0);
                setRunning((r) => !r);
              }}
              className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Play className="w-3.5 h-3.5" />
              <span>{running ? "Pause Simulation" : progress >= 100 ? "Replay Time-Lapse" : "Run Live 3D Process"}</span>
            </button>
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
          <span>Experimental Observation Log</span>
        </h2>
        <button
          type="button"
          onClick={handleLog}
          className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black cursor-pointer"
        >
          + Log Current Trial
        </button>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="bg-emerald-50 text-emerald-950">
              <th className="p-2.5 border border-emerald-200 font-black">#</th>
              <th className="p-2.5 border border-emerald-200 font-black">Setup / Condition</th>
              <th className="p-2.5 border border-emerald-200 font-black">Observed Measurement</th>
              <th className="p-2.5 border border-emerald-200 font-black">Scientific Inference</th>
            </tr>
          </thead>
          <tbody>
            {logs.length === 0 ? (
              <tr>
                <td colSpan={4} className="p-4 text-center text-slate-500 border border-slate-200">
                  Run the 3D experiment and click &quot;Record Observation&quot; to fill your NCERT observation table.
                </td>
              </tr>
            ) : (
              logs.map((r, i) => (
                <tr key={r.id}>
                  <td className="p-2.5 border border-slate-200 font-mono">{i + 1}</td>
                  <td className="p-2.5 border border-slate-200 font-bold capitalize">{r.trial}</td>
                  <td className="p-2.5 border border-slate-200 font-mono text-emerald-800">{r.reading}</td>
                  <td className="p-2.5 border border-slate-200 text-slate-600">{r.conclusion}</td>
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
      recordObservationSummary={liveMetrics.recordText}
    />
  );
};
