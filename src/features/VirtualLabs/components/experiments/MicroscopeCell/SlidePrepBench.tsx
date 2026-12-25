import React, { useState, useEffect, useRef } from "react";
import * as THREE from "three";
import { CellSpecimenId, SPECIMENS } from "./microscopeCellData";
import { CheckCircle2, Play } from "lucide-react";

interface SlidePrepBenchProps {
  specimen: CellSpecimenId;
  prepStage: number; // 0: collect, 1: place on slide, 2: add stain, 3: coverslip & mount
  onCompleteStep: () => void;
  onSkipToEyepiece: () => void;
}

export const SlidePrepBench: React.FC<SlidePrepBenchProps> = ({
  specimen,
  prepStage,
  onCompleteStep,
  onSkipToEyepiece,
}) => {
  const sp = SPECIMENS[specimen];
  const isPlant = specimen === "plant";
  const mountRef = useRef<HTMLDivElement>(null);

  const [animatingStep, setAnimatingStep] = useState<number | null>(null);
  const animStateRef = useRef<{
    step: number | null;
    startTime: number;
    stage: number;
  }>({ step: null, startTime: 0, stage: prepStage });

  animStateRef.current.stage = prepStage;

  const runVisualStep = (stepIdx: number) => {
    if (animatingStep !== null || stepIdx !== prepStage) return;
    setAnimatingStep(stepIdx);
    animStateRef.current.step = stepIdx;
    animStateRef.current.startTime = performance.now();

    setTimeout(() => {
      animStateRef.current.step = null;
      setAnimatingStep(null);
      onCompleteStep();
    }, 1500);
  };

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth || 640;
    const height = container.clientHeight || 340;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0xecfdf5);

    const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 50);
    camera.position.set(0, 4.4, 6.4);
    camera.lookAt(0, 0.15, 0);

    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.innerHTML = "";
    container.appendChild(renderer.domElement);

    // Realistic Laboratory Overhead Lighting
    scene.add(new THREE.HemisphereLight(0xf8fafc, 0x1e293b, 0.75));
    const keyLight = new THREE.DirectionalLight(0xffffff, 1.45);
    keyLight.position.set(3.5, 7, 4.5);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(1024, 1024);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xbae6fd, 0.55);
    rimLight.position.set(-4, 3, -3);
    scene.add(rimLight);

    // Warm Light Oak Biology Lab Workbench Surface
    const bench = new THREE.Mesh(
      new THREE.PlaneGeometry(16, 10),
      new THREE.MeshStandardMaterial({ color: 0xf5ebe0, roughness: 0.72, metalness: 0.04 })
    );
    bench.rotation.x = -Math.PI / 2;
    bench.receiveShadow = true;
    scene.add(bench);

    // High-contrast Deep Teal Lab Mat under Glass Slide so translucent glass & onion peel stand out clearly
    const labMat = new THREE.Mesh(
      new THREE.BoxGeometry(7.2, 0.03, 3.6),
      new THREE.MeshStandardMaterial({ color: 0x115e59, roughness: 0.78 })
    );
    labMat.position.set(0, 0.015, 0);
    labMat.receiveShadow = true;
    scene.add(labMat);

    // Shared Glass Material
    const glassMat = new THREE.MeshPhysicalMaterial({
      color: 0xe0f2fe,
      roughness: 0.08,
      metalness: 0.05,
      transmission: 0.82,
      ior: 1.5,
      transparent: true,
      opacity: 0.88,
    });

    // ============================================================
    // 1. LEFT: GLASS PETRI DISH + REALISTIC SPECIMEN
    // ============================================================
    const dishGroup = new THREE.Group();
    dishGroup.position.set(-2.35, 0.04, 0.1);
    const dishBase = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 0.85, 0.05, 40), glassMat);
    const dishWall = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 0.85, 0.24, 40, 1, true), glassMat);
    dishWall.position.y = 0.12;
    dishGroup.add(dishBase, dishWall);

    if (isPlant) {
      // Realistic Layered Red Onion Bulb Wedge (deep purple outer skin + concentric purple/ivory fleshy rings)
      const onionGroup = new THREE.Group();
      const layerColors = [0x6b1d45, 0xfdf2f8, 0x9d174d, 0xfef9c3, 0xbe185d];
      for (let i = 0; i < layerColors.length; i++) {
        const layer = new THREE.Mesh(
          new THREE.SphereGeometry(0.62 - i * 0.075, 28, 20, 0, Math.PI * 0.92, 0, Math.PI * 0.75),
          new THREE.MeshPhysicalMaterial({
            color: layerColors[i],
            roughness: i === 0 ? 0.38 : 0.22,
            clearcoat: 0.35,
            side: THREE.DoubleSide,
          })
        );
        layer.scale.set(1.05, 0.78, 0.92);
        onionGroup.add(layer);
      }
      // Small root tuft at base of onion wedge
      const rootBase = new THREE.Mesh(
        new THREE.CylinderGeometry(0.08, 0.14, 0.14, 14),
        new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.85 })
      );
      rootBase.position.set(0, -0.18, 0);
      onionGroup.add(rootBase);

      onionGroup.position.set(0, 0.28, 0);
      onionGroup.rotation.set(0.32, 0.45, 0.12);
      dishGroup.add(onionGroup);
    } else {
      // Sterile Saline Cheek Sample Dish
      const saline = new THREE.Mesh(
        new THREE.CylinderGeometry(0.76, 0.76, 0.08, 32),
        new THREE.MeshPhysicalMaterial({
          color: 0xbae6fd,
          roughness: 0.1,
          transmission: 0.7,
          transparent: true,
          opacity: 0.65,
        })
      );
      saline.position.y = 0.07;
      dishGroup.add(saline);
    }
    scene.add(dishGroup);

    // ============================================================
    // 2. CENTER: REALISTIC GLASS MICROSCOPE SLIDE
    // ============================================================
    const slideGroup = new THREE.Group();
    slideGroup.position.set(0, 0.09, 0.2);

    const glassSlide = new THREE.Mesh(new THREE.BoxGeometry(2.5, 0.07, 0.92), glassMat);
    glassSlide.castShadow = true;
    glassSlide.receiveShadow = true;
    slideGroup.add(glassSlide);

    // Frosted label end on left side of glass slide
    const frostedEnd = new THREE.Mesh(
      new THREE.BoxGeometry(0.55, 0.074, 0.924),
      new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.75, transparent: true, opacity: 0.85 })
    );
    frostedEnd.position.x = -0.97;
    slideGroup.add(frostedEnd);

    // Glistening Water Droplet at center of slide
    const waterDrop = new THREE.Mesh(
      new THREE.SphereGeometry(0.24, 24, 16),
      new THREE.MeshPhysicalMaterial({
        color: 0xe0f2fe,
        roughness: 0.05,
        transmission: 0.9,
        transparent: true,
        opacity: 0.75,
      })
    );
    waterDrop.scale.set(1.2, 0.22, 1.0);
    waterDrop.position.set(0.12, 0.05, 0);
    slideGroup.add(waterDrop);

    // Specimen Sheet on Slide (clearly visible translucent pale-lavender onion skin / pale-blue cheek smear)
    const specimenMat = new THREE.MeshPhysicalMaterial({
      color: isPlant ? 0xe9d5ff : 0xbae6fd,
      emissive: isPlant ? 0xa855f7 : 0x38bdf8,
      emissiveIntensity: 0.18,
      roughness: 0.25,
      transparent: true,
      opacity: 0.88,
      side: THREE.DoubleSide,
    });
    const slideSpecimen = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.018, 0.42), specimenMat);
    slideSpecimen.position.set(0.12, 0.048, 0);
    slideSpecimen.visible = false;
    slideGroup.add(slideSpecimen);

    scene.add(slideGroup);

    // ============================================================
    // 3. STAINLESS STEEL FORCEPS / STERILE COTTON SWAB
    // ============================================================
    const toolGroup = new THREE.Group();
    const steelMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, metalness: 0.88, roughness: 0.2 });

    if (isPlant) {
      // Stainless Steel Laboratory Forceps (two tapered blades)
      const bladeGeo = new THREE.BoxGeometry(0.05, 0.025, 1.35);
      const b1 = new THREE.Mesh(bladeGeo, steelMat);
      b1.position.set(-0.04, 0, 0);
      b1.rotation.y = 0.055;
      const b2 = new THREE.Mesh(bladeGeo, steelMat);
      b2.position.set(0.04, 0, 0);
      b2.rotation.y = -0.055;
      toolGroup.add(b1, b2);
    } else {
      // Sterile Wooden/Plastic Swab with Cotton Tip
      const stick = new THREE.Mesh(
        new THREE.CylinderGeometry(0.022, 0.022, 1.4, 12),
        new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.5 })
      );
      stick.rotation.x = Math.PI / 2;
      const cotton = new THREE.Mesh(
        new THREE.CapsuleGeometry(0.065, 0.12, 8, 14),
        new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.85 })
      );
      cotton.rotation.x = Math.PI / 2;
      cotton.position.z = 0.72;
      toolGroup.add(stick, cotton);
    }

    // Carried specimen membrane attached to tool tip during transfer (clearly visible!)
    const carriedMembrane = new THREE.Mesh(
      new THREE.BoxGeometry(0.38, 0.014, 0.28),
      new THREE.MeshPhysicalMaterial({
        color: isPlant ? 0xe9d5ff : 0xbae6fd,
        emissive: isPlant ? 0xa855f7 : 0x38bdf8,
        emissiveIntensity: 0.22,
        roughness: 0.22,
        transparent: true,
        opacity: 0.9,
        side: THREE.DoubleSide,
      })
    );
    carriedMembrane.position.set(0, -0.02, 0.72);
    carriedMembrane.rotation.x = -Math.PI / 2;
    carriedMembrane.visible = false;
    toolGroup.add(carriedMembrane);

    toolGroup.position.set(-2.35, 1.25, -0.45);
    toolGroup.rotation.set(0.45, 0.15, 0);
    scene.add(toolGroup);

    // ============================================================
    // 4. RIGHT: AMBER IODINE / COBALT METHYLENE BLUE DROPPER BOTTLE
    // ============================================================
    const stainHex = isPlant ? 0xb45309 : 0x1d4ed8;
    const bottleGroup = new THREE.Group();
    bottleGroup.position.set(2.35, 0.04, -0.35);

    const bottleBody = new THREE.Mesh(
      new THREE.CylinderGeometry(0.42, 0.44, 1.05, 28),
      new THREE.MeshPhysicalMaterial({
        color: stainHex,
        roughness: 0.15,
        transmission: 0.55,
        transparent: true,
        opacity: 0.9,
      })
    );
    bottleBody.position.y = 0.52;
    bottleBody.castShadow = true;
    bottleGroup.add(bottleBody);

    const bottleNeck = new THREE.Mesh(
      new THREE.CylinderGeometry(0.18, 0.24, 0.22, 24),
      new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.5 })
    );
    bottleNeck.position.y = 1.15;
    bottleGroup.add(bottleNeck);
    scene.add(bottleGroup);

    // Glass Pipette Dropper
    const pipetteGroup = new THREE.Group();
    const bulb = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.11, 0.18, 10, 16),
      new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.65 })
    );
    bulb.position.y = 0.65;
    const glassTube = new THREE.Mesh(
      new THREE.CylinderGeometry(0.055, 0.02, 0.78, 16),
      glassMat
    );
    glassTube.position.y = 0.16;
    const liquidInTube = new THREE.Mesh(
      new THREE.CylinderGeometry(0.042, 0.015, 0.35, 14),
      new THREE.MeshStandardMaterial({ color: stainHex, roughness: 0.2 })
    );
    liquidInTube.position.y = -0.02;
    pipetteGroup.add(bulb, glassTube, liquidInTube);
    pipetteGroup.position.set(2.35, 1.25, -0.35);
    scene.add(pipetteGroup);

    // Falling Stain Droplet
    const stainDrop = new THREE.Mesh(
      new THREE.SphereGeometry(0.07, 16, 12),
      new THREE.MeshPhysicalMaterial({ color: stainHex, roughness: 0.1, clearcoat: 0.8 })
    );
    stainDrop.scale.set(0.85, 1.25, 0.85);
    stainDrop.visible = false;
    scene.add(stainDrop);

    // ============================================================
    // 5. FRONT-RIGHT: REALISTIC GLASS COVERSLIP
    // ============================================================
    const coverslip = new THREE.Mesh(
      new THREE.BoxGeometry(0.72, 0.014, 0.72),
      new THREE.MeshPhysicalMaterial({
        color: 0xe0f2fe,
        roughness: 0.05,
        transmission: 0.88,
        transparent: true,
        opacity: 0.75,
      })
    );
    coverslip.position.set(2.15, 0.05, 0.75);
    scene.add(coverslip);

    // Resize handler
    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || 640;
      const h = container.clientHeight || 340;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener("resize", onResize);

    // Animation Loop (with automatic close-up 3D camera zoom on each step!)
    let raf = 0;
    const camPosTarget = new THREE.Vector3(0, 4.0, 5.6);
    const camLookCurrent = new THREE.Vector3(0, 0.15, 0);
    const camLookTarget = new THREE.Vector3(0, 0.15, 0);

    const animate = () => {
      raf = requestAnimationFrame(animate);
      const { step, startTime, stage } = animStateRef.current;
      const elapsed = step !== null ? Math.min(1, (performance.now() - startTime) / 1450) : 0;
      const ease = elapsed < 0.5 ? 2 * elapsed * elapsed : 1 - Math.pow(-2 * elapsed + 2, 2) / 2;

      // Dynamic close-up camera framing for each active step
      const activeIdx = step !== null ? step : stage;
      if (activeIdx === 0) {
        // Zoom close-up onto Petri Dish & Forceps/Swab
        camPosTarget.set(-2.05, 2.25, 2.85);
        camLookTarget.set(-2.35, 0.25, 0.05);
      } else if (activeIdx === 1) {
        // Pan & zoom across Dish -> Center Glass Slide
        camPosTarget.set(-0.45, 2.45, 3.45);
        camLookTarget.set(-0.25, 0.15, 0.15);
      } else if (activeIdx === 2) {
        // Close-up on Glass Pipette & Falling Stain Droplet over Slide
        camPosTarget.set(0.35, 2.05, 2.75);
        camLookTarget.set(0.12, 0.32, 0.2);
      } else {
        // Close-up on 45-degree Coverslip sealing Slide
        camPosTarget.set(0.25, 1.85, 2.65);
        camLookTarget.set(0.12, 0.14, 0.2);
      }
      camera.position.lerp(camPosTarget, 0.08);
      camLookCurrent.lerp(camLookTarget, 0.08);
      camera.lookAt(camLookCurrent);

      // Baseline visibility from completed stages
      slideSpecimen.visible = stage >= 2 || (step === 1 && elapsed > 0.65);
      if (stage >= 3 || (step === 2 && elapsed > 0.7)) {
        specimenMat.color.setHex(isPlant ? 0xd97706 : 0x2563eb);
        specimenMat.opacity = 0.82;
      } else {
        specimenMat.color.setHex(isPlant ? 0xf8fafc : 0xe2e8f0);
        specimenMat.opacity = 0.72;
      }

      // Reset dynamic elements when idle
      if (step === null) {
        stainDrop.visible = false;
        carriedMembrane.visible = stage === 1;
        toolGroup.position.lerp(
          stage === 1 ? new THREE.Vector3(-1.85, 1.35, -0.25) : new THREE.Vector3(-2.35, 1.25, -0.45),
          0.1
        );
        pipetteGroup.position.lerp(new THREE.Vector3(2.35, 1.25, -0.35), 0.1);
        coverslip.position.lerp(
          stage >= 4 ? new THREE.Vector3(0.12, 0.145, 0.2) : new THREE.Vector3(2.15, 0.05, 0.75),
          0.1
        );
        coverslip.rotation.z = THREE.MathUtils.lerp(coverslip.rotation.z, 0, 0.1);
      } else if (step === 0) {
        // STEP 0: Forceps/Swab dips into Petri Dish, peels/swabs, lifts specimen
        const dip = Math.sin(ease * Math.PI);
        toolGroup.position.set(-2.35, 1.25 - dip * 0.72, -0.45 + dip * 0.18);
        carriedMembrane.visible = elapsed > 0.55;
      } else if (step === 1) {
        // STEP 1: Tool glides from Dish -> Center of Glass Slide & deposits specimen
        carriedMembrane.visible = elapsed <= 0.65;
        const arc = Math.sin(ease * Math.PI) * 0.55;
        const x = THREE.MathUtils.lerp(-1.85, 0.12, ease);
        const z = THREE.MathUtils.lerp(-0.25, -0.42, ease);
        const y = THREE.MathUtils.lerp(1.35, 0.62, ease) + arc;
        toolGroup.position.set(x, y, z);
      } else if (step === 2) {
        // STEP 2: Glass Pipette moves above slide -> drops glistening stain droplet
        const moveT = Math.min(1, elapsed / 0.45);
        pipetteGroup.position.set(
          THREE.MathUtils.lerp(2.35, 0.12, moveT),
          THREE.MathUtils.lerp(1.25, 1.18, moveT),
          THREE.MathUtils.lerp(-0.35, 0.2, moveT)
        );
        if (elapsed >= 0.45 && elapsed <= 0.8) {
          const dropT = (elapsed - 0.45) / 0.35;
          stainDrop.visible = true;
          stainDrop.position.set(0.12, THREE.MathUtils.lerp(0.95, 0.16, dropT * dropT), 0.2);
        } else {
          stainDrop.visible = false;
        }
      } else if (step === 3) {
        // STEP 3: Coverslip glides over slide, tilts to 45 deg, lowers flat onto drop
        const glideT = Math.min(1, elapsed / 0.5);
        const lowerT = Math.max(0, (elapsed - 0.5) / 0.5);
        coverslip.position.set(
          THREE.MathUtils.lerp(2.15, 0.12, glideT),
          THREE.MathUtils.lerp(0.55, 0.145, lowerT),
          THREE.MathUtils.lerp(0.75, 0.2, glideT)
        );
        coverslip.rotation.z = THREE.MathUtils.lerp(Math.PI * 0.25, 0, lowerT);
      }

      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", onResize);
      renderer.dispose();
    };
  }, [isPlant]);

  const currentStepObj = sp.prepSteps[prepStage];

  return (
    <div className="w-full h-full bg-slate-50 flex flex-col justify-between overflow-hidden select-none">
      {/* TOP BAR: Clear Lab Step Instruction */}
      <div className="shrink-0 px-3.5 py-2 bg-white border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div className="text-xs text-slate-900 font-bold leading-snug break-words">
          <span className="text-sky-600 font-black">Step {prepStage + 1}/4:</span>{" "}
          {currentStepObj?.title} —{" "}
          <span className="text-slate-600 font-medium">{currentStepObj?.detail}</span>
        </div>
        <button
          onClick={onSkipToEyepiece}
          className="shrink-0 self-start sm:self-auto px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-[11px] font-bold border border-slate-200 transition cursor-pointer"
        >
          Skip to Eyepiece →
        </button>
      </div>

      {/* CENTER: Realistic 3D Wet-Lab Bench Viewport (Zero overlapping UI) */}
      <div className="flex-1 min-h-0 relative">
        <div ref={mountRef} className="w-full h-full" />
        <div className="pointer-events-none absolute bottom-2 left-3 px-2.5 py-1 rounded-md bg-white/90 border border-slate-200 shadow-xs text-[10px] font-bold text-slate-700">
          3D Wet-Lab Bench · {sp.name} ({sp.stainName})
        </div>
      </div>

      {/* BOTTOM: Clean 4-Step Clickable Action Bar */}
      <div className="shrink-0 p-2.5 bg-white border-t border-slate-200 grid grid-cols-2 sm:grid-cols-4 gap-2">
        {sp.prepSteps.map((st) => {
          const done = prepStage > st.id;
          const active = prepStage === st.id;
          const running = animatingStep === st.id;
          return (
            <button
              key={st.id}
              disabled={!active || animatingStep !== null}
              onClick={() => runVisualStep(st.id)}
              className={`px-3 py-2 rounded-xl text-xs font-extrabold border flex items-center justify-center gap-1.5 transition ${
                done
                  ? "bg-emerald-50 border-emerald-300 text-emerald-800 cursor-default"
                  : running
                  ? "bg-amber-500 border-amber-500 text-white animate-pulse cursor-wait"
                  : active
                  ? "bg-sky-600 hover:bg-sky-700 border-sky-600 text-white shadow-sm cursor-pointer"
                  : "bg-slate-100 border-slate-200 text-slate-400 cursor-not-allowed"
              }`}
            >
              {done ? (
                <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
              ) : (
                <Play className="w-3 h-3 shrink-0 fill-current" />
              )}
              <span className="truncate">
                {running ? "Performing..." : `${st.id + 1}. ${st.actionLabel}`}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
};
