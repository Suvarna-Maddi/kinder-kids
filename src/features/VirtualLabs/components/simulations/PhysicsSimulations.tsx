// PhysicsSimulations.tsx
// Studio-Grade Interactive 3D WebGL Simulations for the Physics Lab:
// 1. phys-circuit-builder  -> Lazy-loaded CircuitExperiment (Power the Bulb)
// 2. phys-gravity-drop     -> Vacuum Drop Chamber (Feather vs Bowling Ball, Earth vs Moon, live stopwatch)
// 3. phys-magnetic-fields  -> 3D Dipole Iron Filings, Two-Magnet Attract/Repel & Electromagnet Coil
// 4. phys-light-optics     -> Interactive Prism Dispersion Optical Bench (Snell's Law, ROYGBIV projection)
// 5. phys-sound-waves      -> Tuning Fork + Longitudinal Air Compressions + Live 3D Oscilloscope
// 6. phys-simple-machines  -> True Torque Lever Bench (Movable Fulcrum, 100kg Boulder & Brass Effort Weights)

import React, { useState, useEffect, useRef, Suspense } from "react";
import * as THREE from "three";
import { sounds } from "../../utils/soundEffects";
import { LanguageCode } from "../../types";
import {
  Zap,
  RotateCcw,
  Volume2,
  Compass,
  Move3d,
  Magnet,
  Scale,
  Gauge,
  Sparkles,
} from "lucide-react";

const CircuitExperiment = React.lazy(() =>
  import("../experiments/Circuit/CircuitExperiment").then((m) => ({
    default: m.CircuitExperiment,
  }))
);

interface SimProps {
  experimentId: string;
  lang: LanguageCode;
  onStepComplete?: () => void;
  onExperimentComplete?: () => void;
}

export const PhysicsSimulations: React.FC<SimProps> = ({
  experimentId,
  lang,
  onStepComplete,
  onExperimentComplete,
}) => {
  if (experimentId === "phys-circuit-builder") {
    return (
      <Suspense
        fallback={
          <div className="w-full h-full flex flex-col items-center justify-center gap-3 text-slate-400 bg-slate-950 font-bold p-8">
            <div className="w-9 h-9 border-4 border-amber-500 border-t-transparent rounded-full animate-spin" />
            <span className="text-xs font-black text-amber-200">Loading 3D Circuit Workbench...</span>
          </div>
        }
      >
        <CircuitExperiment
          lang={lang}
          onComplete={onExperimentComplete}
          onStepComplete={onStepComplete}
        />
      </Suspense>
    );
  }
  if (experimentId === "phys-gravity-drop") {
    return <GravityDrop3DSimulation lang={lang} onComplete={onExperimentComplete} onStepComplete={onStepComplete} />;
  }
  if (experimentId === "phys-magnetic-fields") {
    return <MagneticFields3DSimulation lang={lang} onComplete={onExperimentComplete} onStepComplete={onStepComplete} />;
  }
  if (experimentId === "phys-light-optics") {
    return <LightOptics3DSimulation lang={lang} onComplete={onExperimentComplete} onStepComplete={onStepComplete} />;
  }
  if (experimentId === "phys-sound-waves") {
    return <SoundWaves3DSimulation lang={lang} onComplete={onExperimentComplete} onStepComplete={onStepComplete} />;
  }
  if (experimentId === "phys-simple-machines") {
    return <SimpleMachines3DSimulation lang={lang} onComplete={onExperimentComplete} onStepComplete={onStepComplete} />;
  }
  return <div className="p-8 text-center text-slate-500 font-bold">3D Physics simulation initializing...</div>;
};

// ---------- Shared 3D Orbit + Responsive Resize Utility ----------
function createOrbitResizeController(
  container: HTMLDivElement,
  renderer: THREE.WebGLRenderer,
  camera: THREE.PerspectiveCamera
) {
  const orbit = {
    dragging: false,
    lastX: 0,
    lastY: 0,
    yaw: 0,
    pitch: 0,
    targetYaw: 0,
    targetPitch: 0,
  };
  const dom = renderer.domElement;
  dom.style.cursor = "grab";

  const onDown = (e: PointerEvent) => {
    orbit.dragging = true;
    orbit.lastX = e.clientX;
    orbit.lastY = e.clientY;
    dom.style.cursor = "grabbing";
  };
  const onMove = (e: PointerEvent) => {
    if (!orbit.dragging) return;
    const dx = e.clientX - orbit.lastX;
    const dy = e.clientY - orbit.lastY;
    orbit.lastX = e.clientX;
    orbit.lastY = e.clientY;
    orbit.targetYaw = Math.max(-1.0, Math.min(1.0, orbit.targetYaw - dx * 0.0065));
    orbit.targetPitch = Math.max(-0.25, Math.min(0.4, orbit.targetPitch + dy * 0.0045));
  };
  const onUp = () => {
    orbit.dragging = false;
    dom.style.cursor = "grab";
  };

  const handleResize = () => {
    const w = container.clientWidth || 720;
    const h = container.clientHeight || 460;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
  };

  dom.addEventListener("pointerdown", onDown);
  window.addEventListener("pointermove", onMove);
  window.addEventListener("pointerup", onUp);
  window.addEventListener("resize", handleResize);
  const ro = new ResizeObserver(handleResize);
  ro.observe(container);

  const dispose = () => {
    dom.removeEventListener("pointerdown", onDown);
    window.removeEventListener("pointermove", onMove);
    window.removeEventListener("pointerup", onUp);
    window.removeEventListener("resize", handleResize);
    ro.disconnect();
  };

  return { orbit, dispose };
}

function createRulerTexture(maxMeters: number, vertical = true): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = vertical ? 160 : 512;
  c.height = vertical ? 512 : 128;
  const ctx = c.getContext("2d")!;
  ctx.clearRect(0, 0, c.width, c.height);

  if (vertical) {
    for (let i = 0; i <= maxMeters; i++) {
      const y = c.height - 28 - (i / maxMeters) * (c.height - 56);
      const isMajor = i % 2 === 0;
      ctx.strokeStyle = isMajor ? "#0f172a" : "rgba(15,23,42,0.45)";
      ctx.lineWidth = isMajor ? 3 : 1.5;
      ctx.beginPath();
      ctx.moveTo(20, y);
      ctx.lineTo(isMajor ? 68 : 48, y);
      ctx.stroke();
      if (isMajor) {
        ctx.fillStyle = "#0f172a";
        ctx.font = "900 22px monospace";
        ctx.textAlign = "left";
        ctx.textBaseline = "middle";
        ctx.fillText(`${i}m`, 76, y);
      }
    }
  } else {
    ctx.fillStyle = "#d99b52";
    ctx.fillRect(0, 0, c.width, c.height);
    for (let i = 0; i <= maxMeters * 2; i++) {
      const x = 24 + (i / (maxMeters * 2)) * (c.width - 48);
      const isMajor = i % 2 === 0;
      ctx.strokeStyle = "#451a03";
      ctx.lineWidth = isMajor ? 3 : 1.5;
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, isMajor ? 46 : 26);
      ctx.stroke();
      if (isMajor) {
        ctx.fillStyle = "#451a03";
        ctx.font = "900 24px monospace";
        ctx.textAlign = "center";
        ctx.fillText(`${i / 2}m`, x, 76);
      }
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// ==========================================
// 2. 3D GRAVITY & VACUUM DROP SIMULATION
// ==========================================
const GravityDrop3DSimulation: React.FC<{
  lang: LanguageCode;
  onComplete?: () => void;
  onStepComplete?: () => void;
}> = ({ onComplete, onStepComplete }) => {
  const mountRef = useRef<HTMLDivElement>(null);
  const [isVacuum, setIsVacuum] = useState(false);
  const [gravityMode, setGravityMode] = useState<"earth" | "moon">("earth");
  const [dropState, setDropState] = useState<"ready" | "falling" | "landed">("ready");
  const [telemetry, setTelemetry] = useState({
    ballY: 10.0,
    featherY: 10.0,
    ballTime: 0,
    featherTime: 0,
    ballLanded: false,
    featherLanded: false,
  });

  const simRef = useRef({
    isVacuum: false,
    gravityMode: "earth" as "earth" | "moon",
    dropState: "ready" as "ready" | "falling" | "landed",
    t: 0,
    ballHeightM: 10.0,
    featherHeightM: 10.0,
    ballVel: 0,
    featherVel: 0,
    ballTime: 0,
    featherTime: 0,
    ballLanded: false,
    featherLanded: false,
    airAlpha: 1.0,
    triggerReset: false,
  });

  simRef.current.isVacuum = isVacuum;
  simRef.current.gravityMode = gravityMode;

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const w = container.clientWidth || 720;
    const h = container.clientHeight || 460;

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(w, h);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0xeef4fb);

    const camera = new THREE.PerspectiveCamera(40, w / h, 0.1, 60);
    camera.position.set(0, 3.0, 8.2);
    const { orbit, dispose: disposeOrbit } = createOrbitResizeController(container, renderer, camera);

    scene.add(new THREE.HemisphereLight(0xffffff, 0xcbd5e1, 1.0));
    const dir = new THREE.DirectionalLight(0xfffbeb, 1.45);
    dir.position.set(5, 10, 7);
    dir.castShadow = true;
    scene.add(dir);

    // Lab Bench Floor
    const bench = new THREE.Mesh(
      new THREE.BoxGeometry(16, 0.4, 9),
      new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.55 })
    );
    bench.position.y = -0.2;
    bench.receiveShadow = true;
    scene.add(bench);

    // Vacuum Chamber Steel Base + Rubber Landing Pad
    const steelMat = new THREE.MeshStandardMaterial({ color: 0x475569, metalness: 0.78, roughness: 0.28 });
    const baseFlange = new THREE.Mesh(new THREE.CylinderGeometry(1.75, 1.85, 0.26, 40), steelMat);
    baseFlange.position.y = 0.13;
    baseFlange.castShadow = true;
    baseFlange.receiveShadow = true;
    scene.add(baseFlange);

    const impactPad = new THREE.Mesh(
      new THREE.CylinderGeometry(1.42, 1.42, 0.08, 36),
      new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.85 })
    );
    impactPad.position.y = 0.28;
    impactPad.receiveShadow = true;
    scene.add(impactPad);

    // Top Vacuum Flange & Release Electromagnets
    const CHAMBER_H = 4.35;
    const CHAMBER_BOT_Y = 0.32;
    const CHAMBER_TOP_Y = CHAMBER_BOT_Y + CHAMBER_H;

    const topFlange = new THREE.Mesh(new THREE.CylinderGeometry(1.75, 1.75, 0.22, 40), steelMat);
    topFlange.position.y = CHAMBER_TOP_Y + 0.11;
    topFlange.castShadow = true;
    scene.add(topFlange);

    // Side Vacuum Pump Exhaust Pipe & Gauge
    const pumpPipe = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 1.25, 16), steelMat);
    pumpPipe.rotation.z = Math.PI / 2;
    pumpPipe.position.set(2.15, 0.65, 0);
    scene.add(pumpPipe);

    const pumpUnit = new THREE.Mesh(
      new THREE.BoxGeometry(0.95, 0.78, 0.8),
      new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.5, roughness: 0.4 })
    );
    pumpUnit.position.set(2.95, 0.4, 0);
    pumpUnit.castShadow = true;
    scene.add(pumpUnit);

    const pumpLed = new THREE.Mesh(
      new THREE.SphereGeometry(0.08, 12, 12),
      new THREE.MeshBasicMaterial({ color: 0x10b981 })
    );
    pumpLed.position.set(2.95, 0.65, 0.42);
    scene.add(pumpLed);

    // Crystal Glass Chamber + Height Ruler Markings
    const glassCylinder = new THREE.Mesh(
      new THREE.CylinderGeometry(1.52, 1.52, CHAMBER_H, 40, 1, true),
      new THREE.MeshPhysicalMaterial({
        color: 0xf8fafc,
        transmission: 0.9,
        transparent: true,
        opacity: 0.24,
        roughness: 0.04,
        ior: 1.48,
        side: THREE.DoubleSide,
        depthWrite: false,
      })
    );
    glassCylinder.position.y = CHAMBER_BOT_Y + CHAMBER_H / 2;
    scene.add(glassCylinder);

    const rulerTex = createRulerTexture(10, true);
    const rulerMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(0.85, CHAMBER_H - 0.15),
      new THREE.MeshBasicMaterial({ map: rulerTex, transparent: true, depthWrite: false })
    );
    rulerMesh.position.set(-1.18, CHAMBER_BOT_Y + CHAMBER_H / 2, 1.54);
    scene.add(rulerMesh);

    // Realistic 3D Bowling Ball (Glossy Midnight Blue + 3 Finger Holes)
    const ballGroup = new THREE.Group();
    const ballSphere = new THREE.Mesh(
      new THREE.SphereGeometry(0.34, 32, 32),
      new THREE.MeshPhysicalMaterial({
        color: 0x1e293b,
        metalness: 0.25,
        roughness: 0.14,
        clearcoat: 0.95,
      })
    );
    ballSphere.castShadow = true;
    ballGroup.add(ballSphere);
    // 3 classic finger holes
    const holeMat = new THREE.MeshBasicMaterial({ color: 0x020617 });
    [
      [-0.08, 0.12, 0.32],
      [0.08, 0.12, 0.32],
      [0, -0.02, 0.33],
    ].forEach(([hx, hy, hz]) => {
      const hMesh = new THREE.Mesh(new THREE.CircleGeometry(0.042, 14), holeMat);
      hMesh.position.set(hx, hy, hz);
      ballGroup.add(hMesh);
    });
    ballGroup.position.set(-0.56, CHAMBER_TOP_Y - 0.38, 0);
    scene.add(ballGroup);

    // Realistic 3D Sculpted Feather (Curved Ivory Quill + Layered Rose-Coral Vanes)
    const featherGroup = new THREE.Group();
    const quillCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, -0.34, 0),
      new THREE.Vector3(0.03, 0.0, 0.02),
      new THREE.Vector3(-0.02, 0.34, 0),
    ]);
    const quill = new THREE.Mesh(
      new THREE.TubeGeometry(quillCurve, 18, 0.014, 8, false),
      new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.35 })
    );
    featherGroup.add(quill);

    const vaneShape = new THREE.Shape();
    vaneShape.moveTo(0, -0.22);
    vaneShape.bezierCurveTo(0.24, -0.08, 0.22, 0.24, 0, 0.36);
    vaneShape.bezierCurveTo(-0.22, 0.24, -0.24, -0.08, 0, -0.22);
    const vaneMesh = new THREE.Mesh(
      new THREE.ShapeGeometry(vaneShape, 20),
      new THREE.MeshStandardMaterial({
        color: 0xf43f5e,
        roughness: 0.55,
        side: THREE.DoubleSide,
      })
    );
    vaneMesh.castShadow = true;
    featherGroup.add(vaneMesh);

    // Inner bright feather accent sheen
    const innerVane = vaneMesh.clone();
    innerVane.scale.set(0.62, 0.72, 1);
    innerVane.position.set(0, 0.04, 0.008);
    innerVane.material = new THREE.MeshStandardMaterial({
      color: 0xfda4af,
      roughness: 0.5,
      side: THREE.DoubleSide,
    });
    featherGroup.add(innerVane);
    featherGroup.position.set(0.56, CHAMBER_TOP_Y - 0.38, 0);
    scene.add(featherGroup);

    // Floating Air Molecules inside Chamber (pumped out when Vacuum is ON!)
    const AIR_COUNT = 46;
    const airMat = new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.45,
      roughness: 0.2,
    });
    const airParticles: { mesh: THREE.Mesh; baseX: number; baseY: number; baseZ: number; phase: number }[] = [];
    for (let i = 0; i < AIR_COUNT; i++) {
      const m = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 8), airMat);
      const r = 0.25 + Math.random() * 1.1;
      const a = Math.random() * Math.PI * 2;
      const bx = Math.cos(a) * r;
      const by = CHAMBER_BOT_Y + 0.3 + Math.random() * (CHAMBER_H - 0.6);
      const bz = Math.sin(a) * r;
      m.position.set(bx, by, bz);
      scene.add(m);
      airParticles.push({ mesh: m, baseX: bx, baseY: by, baseZ: bz, phase: Math.random() * Math.PI * 2 });
    }

    const heightMToWorldY = (hm: number, halfH: number) =>
      CHAMBER_BOT_Y + halfH + (hm / 10.0) * (CHAMBER_H - halfH * 2 - 0.14);

    let animId = 0;
    const clock = new THREE.Clock();
    const lookTarget = new THREE.Vector3(0, 2.35, 0);
    const tmpCam = new THREE.Vector3();
    let uiThrottle = 0;

    const animate = () => {
      animId = requestAnimationFrame(animate);
      const dt = Math.min(clock.getDelta(), 0.04);
      const elapsed = clock.getElapsedTime();
      const st = simRef.current;

      // Orbit camera (pull back proportionally on narrow mobile screens so full chamber fits)
      orbit.yaw += (orbit.targetYaw - orbit.yaw) * 0.1;
      orbit.pitch += (orbit.targetPitch - orbit.pitch) * 0.1;
      const camDist = camera.aspect < 1.35 ? 8.2 * (1.35 / Math.max(0.72, camera.aspect)) : 8.2;
      tmpCam.set(Math.sin(orbit.yaw) * camDist, 3.0 + orbit.pitch * 3.5, Math.cos(orbit.yaw) * camDist);
      camera.position.lerp(tmpCam, 0.1);
      camera.lookAt(lookTarget);

      // Animate air evacuation vs atmosphere presence
      const targetAir = st.isVacuum ? 0 : 1;
      st.airAlpha += (targetAir - st.airAlpha) * 0.08;
      airMat.opacity = st.airAlpha * 0.45;
      (pumpLed.material as THREE.MeshBasicMaterial).color.setHex(st.isVacuum ? 0xa855f7 : 0x10b981);

      airParticles.forEach((p) => {
        p.mesh.visible = st.airAlpha > 0.03;
        if (st.isVacuum) {
          // Pulled toward exhaust pipe on right
          p.mesh.position.x = THREE.MathUtils.lerp(p.mesh.position.x, 1.55, 0.06);
          p.mesh.position.y = THREE.MathUtils.lerp(p.mesh.position.y, 0.65, 0.05);
        } else {
          p.mesh.position.x = p.baseX + Math.sin(elapsed * 1.8 + p.phase) * 0.16;
          p.mesh.position.y = p.baseY + Math.cos(elapsed * 1.5 + p.phase) * 0.14;
          p.mesh.position.z = p.baseZ + Math.sin(elapsed * 1.2 - p.phase) * 0.14;
        }
      });

      // Physics step during fall
      if (st.dropState === "falling") {
        const g = st.gravityMode === "earth" ? 9.8 : 1.62;
        st.t += dt;

        // Bowling Ball (minimal air drag)
        if (!st.ballLanded) {
          const dragB = st.isVacuum ? 0 : 0.012 * st.ballVel * st.ballVel;
          st.ballVel += Math.max(0, g - dragB) * dt;
          st.ballHeightM = Math.max(0, st.ballHeightM - st.ballVel * dt);
          st.ballTime = st.t;
          if (st.ballHeightM <= 0.001) {
            st.ballHeightM = 0;
            st.ballLanded = true;
            sounds.playPop();
          }
        }

        // Feather (high air drag in atmosphere -> low terminal velocity; ZERO drag in vacuum -> exact sync!)
        if (!st.featherLanded) {
          if (st.isVacuum) {
            st.featherVel += g * dt;
          } else {
            const termV = st.gravityMode === "earth" ? 2.65 : 1.1;
            st.featherVel += (g * (1 - st.featherVel / termV)) * dt;
          }
          st.featherHeightM = Math.max(0, st.featherHeightM - st.featherVel * dt);
          st.featherTime = st.t;
          if (st.featherHeightM <= 0.001) {
            st.featherHeightM = 0;
            st.featherLanded = true;
            sounds.playSuccess();
          }
        }

        // Check both landed
        if (st.ballLanded && st.featherLanded) {
          st.dropState = "landed";
          setDropState("landed");
          if (onStepComplete) onStepComplete();
          if (st.isVacuum && onComplete) onComplete();
        }

        uiThrottle += dt;
        if (uiThrottle > 0.05 || st.dropState === "landed") {
          uiThrottle = 0;
          setTelemetry({
            ballY: st.ballHeightM,
            featherY: st.featherHeightM,
            ballTime: st.ballTime,
            featherTime: st.featherTime,
            ballLanded: st.ballLanded,
            featherLanded: st.featherLanded,
          });
        }
      }

      // Position 3D ball & feather accurately inside the drop chamber
      ballGroup.position.y = heightMToWorldY(st.ballHeightM, 0.34);
      featherGroup.position.y = heightMToWorldY(st.featherHeightM, 0.34);
      if (st.dropState === "falling" && !st.isVacuum && !st.featherLanded) {
        featherGroup.position.x = 0.56 + Math.sin(elapsed * 5.2) * 0.24;
        featherGroup.rotation.z = Math.sin(elapsed * 5.2) * 0.48;
      } else if (st.featherLanded) {
        featherGroup.rotation.z += (Math.PI / 2 - featherGroup.rotation.z) * 0.16;
      } else {
        featherGroup.position.x = 0.56;
        featherGroup.rotation.z = 0;
      }

      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(animId);
      disposeOrbit();
      rulerTex.dispose();
      renderer.dispose();
      if (container.contains(renderer.domElement)) container.removeChild(renderer.domElement);
    };
  }, [onComplete, onStepComplete]);

  const resetDrop = () => {
    const st = simRef.current;
    st.dropState = "ready";
    st.t = 0;
    st.ballHeightM = 10.0;
    st.featherHeightM = 10.0;
    st.ballVel = 0;
    st.featherVel = 0;
    st.ballTime = 0;
    st.featherTime = 0;
    st.ballLanded = false;
    st.featherLanded = false;
    setDropState("ready");
    setTelemetry({ ballY: 10, featherY: 10, ballTime: 0, featherTime: 0, ballLanded: false, featherLanded: false });
  };

  const triggerDrop = () => {
    if (simRef.current.dropState === "falling") return;
    resetDrop();
    simRef.current.dropState = "falling";
    setDropState("falling");
    sounds.playPop();
  };

  return (
    <div className="relative w-full h-full flex flex-col justify-between overflow-hidden bg-slate-100 select-none">
      <div className="relative flex-1 w-full min-h-[260px] sm:min-h-[320px] lg:min-h-0">
        <div ref={mountRef} className="w-full h-full" />

        {/* TOP-LEFT LIVE STOPWATCH TELEMETRY */}
        <div className="hidden md:block pointer-events-none absolute top-3 left-3 z-10 w-60 rounded-2xl bg-white/90 backdrop-blur-md border border-white shadow-md px-3 py-2.5 text-slate-800">
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-[11px] font-black uppercase tracking-wider text-blue-700">
              Galileo Drop Timer
            </span>
            <span className="text-[10px] font-mono font-black px-1.5 py-0.5 rounded-md bg-slate-900 text-white">
              g = {gravityMode === "earth" ? "9.8" : "1.62"} m/s²
            </span>
          </div>
          <div className="space-y-1 text-[11px]">
            <div className="flex items-center justify-between bg-slate-100 rounded-lg px-2 py-1">
              <span className="font-bold">🎳 Bowling Ball (5 kg)</span>
              <span className="font-mono font-black text-slate-900">
                {telemetry.ballTime.toFixed(2)}s {telemetry.ballLanded ? "🏁" : `(${telemetry.ballY.toFixed(1)}m)`}
              </span>
            </div>
            <div className="flex items-center justify-between bg-rose-50 rounded-lg px-2 py-1">
              <span className="font-bold text-rose-900">🪶 Feather (5 g)</span>
              <span className="font-mono font-black text-rose-700">
                {telemetry.featherTime.toFixed(2)}s {telemetry.featherLanded ? "🏁" : `(${telemetry.featherY.toFixed(1)}m)`}
              </span>
            </div>
          </div>
          {dropState === "landed" && (
            <div
              className={`mt-1.5 px-2 py-1 rounded-lg text-[10.5px] font-black text-center ${
                isVacuum ? "bg-purple-100 text-purple-900" : "bg-sky-100 text-sky-900"
              }`}
            >
              {isVacuum
                ? "✨ Exact Sync! Same g, Zero Air Drag!"
                : "💨 Air Drag Slowed the Feather!"}
            </div>
          )}
        </div>

        {/* TOP-RIGHT ORBIT HINT */}
        <div className="pointer-events-none absolute top-3 right-3 z-10 px-2.5 py-1 rounded-full bg-white/80 backdrop-blur-sm border border-white text-[10.5px] font-bold text-slate-600 flex items-center gap-1 shadow-2xs">
          <Move3d className="w-3 h-3 text-blue-600" />
          <span>Drag to Orbit 3D</span>
        </div>
      </div>

      {/* BOTTOM CONTROL DOCK */}
      <div className="shrink-0 px-4 py-2.5 bg-white border-t border-slate-200 flex flex-wrap items-center justify-between gap-2 z-10">
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => {
              sounds.playPop();
              setIsVacuum((v) => !v);
              resetDrop();
            }}
            className={`px-3 py-1.5 rounded-xl text-xs font-black transition-all cursor-pointer flex items-center gap-1.5 ${
              isVacuum
                ? "bg-purple-600 hover:bg-purple-700 text-white shadow-xs"
                : "bg-sky-100 hover:bg-sky-200 text-sky-900 border border-sky-200"
            }`}
          >
            <Gauge className="w-3.5 h-3.5" />
            <span>{isVacuum ? "Vacuum Chamber (0 Pa)" : "Earth Air (101 kPa)"}</span>
          </button>

          <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl border border-slate-200">
            <button
              onClick={() => {
                setGravityMode("earth");
                resetDrop();
              }}
              className={`px-2.5 py-0.5 rounded-lg text-xs font-black cursor-pointer ${
                gravityMode === "earth" ? "bg-white text-slate-900 shadow-xs" : "text-slate-600"
              }`}
            >
              🌍 Earth (9.8)
            </button>
            <button
              onClick={() => {
                setGravityMode("moon");
                resetDrop();
              }}
              className={`px-2.5 py-0.5 rounded-lg text-xs font-black cursor-pointer ${
                gravityMode === "moon" ? "bg-white text-slate-900 shadow-xs" : "text-slate-600"
              }`}
            >
              🌙 Moon (1.62)
            </button>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={triggerDrop}
            disabled={dropState === "falling"}
            className="px-4 py-1.5 rounded-xl text-xs font-black bg-blue-600 hover:bg-blue-700 text-white shadow-xs cursor-pointer disabled:opacity-45"
          >
            {dropState === "falling" ? "Falling..." : "Release Both Simultaneously!"}
          </button>
          <button
            onClick={() => {
              sounds.playClick();
              resetDrop();
            }}
            className="p-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 cursor-pointer border border-slate-200"
            title="Reset Drop"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};

// ==========================================
// 3. 3D MAGNETIC FIELDS & POLES SIMULATION
// ==========================================
function createPoleLabelTexture(letter: string, bgHex: string): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext("2d")!;
  ctx.fillStyle = bgHex;
  ctx.fillRect(0, 0, 128, 128);
  ctx.fillStyle = "#ffffff";
  ctx.font = "900 72px system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(letter, 64, 68);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

const MagneticFields3DSimulation: React.FC<{
  lang: LanguageCode;
  onComplete?: () => void;
  onStepComplete?: () => void;
}> = ({ onComplete, onStepComplete }) => {
  const mountRef = useRef<HTMLDivElement>(null);
  const [mode, setMode] = useState<"single" | "two_magnets" | "electromagnet">("single");
  const [polarityFlipped, setPolarityFlipped] = useState(false);
  const [twoMagMode, setTwoMagMode] = useState<"attract" | "repel">("attract");
  const [coilPowerOn, setCoilPowerOn] = useState(true);

  const stateRef = useRef({
    mode: "single" as "single" | "two_magnets" | "electromagnet",
    polarityFlipped: false,
    twoMagMode: "attract" as "attract" | "repel",
    coilPowerOn: true,
  });
  stateRef.current = { mode, polarityFlipped, twoMagMode, coilPowerOn };

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const w = container.clientWidth || 720;
    const h = container.clientHeight || 460;

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(w, h);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0xf1f5f9);

    const camera = new THREE.PerspectiveCamera(40, w / h, 0.1, 60);
    camera.position.set(0, 5.2, 6.2);
    const { orbit, dispose: disposeOrbit } = createOrbitResizeController(container, renderer, camera);

    scene.add(new THREE.HemisphereLight(0xffffff, 0xcbd5e1, 1.05));
    const dir = new THREE.DirectionalLight(0xfffbeb, 1.35);
    dir.position.set(4, 9, 5);
    dir.castShadow = true;
    scene.add(dir);

    // Bright lab paper stage so iron filings & flux loops pop clearly
    const paperSheet = new THREE.Mesh(
      new THREE.BoxGeometry(8.2, 0.12, 5.4),
      new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.82 })
    );
    paperSheet.position.y = -0.06;
    paperSheet.receiveShadow = true;
    scene.add(paperSheet);

    const nTex = createPoleLabelTexture("N", "#dc2626");
    const sTex = createPoleLabelTexture("S", "#2563eb");

    const buildBarMagnet = () => {
      const g = new THREE.Group();
      const redMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.28, metalness: 0.25 });
      const redTop = new THREE.MeshStandardMaterial({ map: nTex, roughness: 0.28, metalness: 0.2 });
      const blueMat = new THREE.MeshStandardMaterial({ color: 0x2563eb, roughness: 0.28, metalness: 0.25 });
      const blueTop = new THREE.MeshStandardMaterial({ map: sTex, roughness: 0.28, metalness: 0.2 });

      const northHalf = new THREE.Mesh(
        new THREE.BoxGeometry(1.25, 0.44, 0.68),
        [redMat, redMat, redTop, redMat, redMat, redMat]
      );
      northHalf.position.set(-0.625, 0.24, 0);
      northHalf.castShadow = true;

      const southHalf = new THREE.Mesh(
        new THREE.BoxGeometry(1.25, 0.44, 0.68),
        [blueMat, blueMat, blueTop, blueMat, blueMat, blueMat]
      );
      southHalf.position.set(0.625, 0.24, 0);
      southHalf.castShadow = true;

      g.add(northHalf, southHalf);
      return g;
    };

    // Mode 1: Single Bar Magnet + Dynamic True-Dipole Iron Filings + 3D Flux Loops
    const singleGroup = new THREE.Group();
    scene.add(singleGroup);
    const mainMagnet = buildBarMagnet();
    singleGroup.add(mainMagnet);

    // Glowing 3D dipole flux loops (rotate with magnet!)
    const fluxLoops = new THREE.Group();
    mainMagnet.add(fluxLoops);
    const loopMat = new THREE.MeshBasicMaterial({ color: 0x0ea5e9, transparent: true, opacity: 0.48 });
    [-1, 1].forEach((sideZ) => {
      [1.05, 1.85, 2.65].forEach((arch) => {
        const pts: THREE.Vector3[] = [];
        for (let i = 0; i <= 24; i++) {
          const t = i / 24;
          const x = THREE.MathUtils.lerp(-1.15, 1.15, t);
          const z = sideZ * Math.sin(t * Math.PI) * arch;
          pts.push(new THREE.Vector3(x, 0.26, z));
        }
        const curve = new THREE.CatmullRomCurve3(pts);
        const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, 28, 0.02, 8, false), loopMat);
        fluxLoops.add(tube);
      });
    });

    // 180 3D Iron Filing Needles aligned via TRUE magnetic dipole vector equation B(r)!
    const FILING_COUNT = 180;
    const filingGeo = new THREE.CylinderGeometry(0.018, 0.018, 0.24, 6);
    filingGeo.rotateZ(Math.PI / 2); // Align along local +X so rotation.y directly matches field angle!
    const filingMat = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.82, roughness: 0.3 });
    const filings: { mesh: THREE.Mesh; x: number; z: number }[] = [];
    for (let i = 0; i < FILING_COUNT; i++) {
      const gx = ((i % 15) - 7) * 0.48 + (Math.random() - 0.5) * 0.14;
      const gz = (Math.floor(i / 15) - 5.5) * 0.42 + (Math.random() - 0.5) * 0.14;
      if (Math.abs(gx) < 1.42 && Math.abs(gz) < 0.55) continue;
      const m = new THREE.Mesh(filingGeo, filingMat);
      m.position.set(gx, 0.03, gz);
      singleGroup.add(m);
      filings.push({ mesh: m, x: gx, z: gz });
    }

    // Lab Magnetic Compass probe on front right
    const compassGroup = new THREE.Group();
    compassGroup.position.set(2.55, 0.08, 1.65);
    const compRim = new THREE.Mesh(
      new THREE.CylinderGeometry(0.42, 0.44, 0.12, 28),
      new THREE.MeshStandardMaterial({ color: 0xd97706, metalness: 0.8, roughness: 0.25 })
    );
    const compFace = new THREE.Mesh(
      new THREE.CylinderGeometry(0.36, 0.36, 0.13, 28),
      new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.3 })
    );
    const compNeedle = new THREE.Group();
    compNeedle.position.y = 0.09;
    const redTip = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.3, 4), new THREE.MeshStandardMaterial({ color: 0xef4444 }));
    redTip.rotation.z = -Math.PI / 2;
    redTip.position.x = 0.15;
    const whiteTip = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.3, 4), new THREE.MeshStandardMaterial({ color: 0x334155 }));
    whiteTip.rotation.z = Math.PI / 2;
    whiteTip.position.x = -0.15;
    compNeedle.add(redTip, whiteTip);
    compassGroup.add(compRim, compFace, compNeedle);
    singleGroup.add(compassGroup);

    // Mode 2: Two Bar Magnets (Attract vs Repel)
    const twoMagGroup = new THREE.Group();
    twoMagGroup.visible = false;
    scene.add(twoMagGroup);
    const magLeft = buildBarMagnet();
    magLeft.position.set(-1.6, 0, 0);
    const magRight = buildBarMagnet();
    magRight.position.set(1.6, 0, 0);
    twoMagGroup.add(magLeft, magRight);

    const forceBridgeMat = new THREE.MeshBasicMaterial({ color: 0x10b981, transparent: true, opacity: 0.72 });
    const forceArcs: THREE.Mesh[] = [];
    for (let i = -2; i <= 2; i++) {
      const arc = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 1.0, 8), forceBridgeMat);
      arc.rotation.z = Math.PI / 2;
      arc.position.set(0, 0.24, i * 0.22);
      twoMagGroup.add(arc);
      forceArcs.push(arc);
    }

    // Mode 3: Electromagnet Solenoid Coil + Iron Core + Metallic Clips
    const electroGroup = new THREE.Group();
    electroGroup.visible = false;
    scene.add(electroGroup);

    const ironCore = new THREE.Mesh(
      new THREE.CylinderGeometry(0.24, 0.24, 2.7, 24),
      new THREE.MeshStandardMaterial({ color: 0x64748b, metalness: 0.88, roughness: 0.25 })
    );
    ironCore.rotation.z = Math.PI / 2;
    ironCore.position.y = 0.42;
    ironCore.castShadow = true;
    electroGroup.add(ironCore);

    const coilMat = new THREE.MeshStandardMaterial({
      color: 0xd97706,
      emissive: 0x000000,
      metalness: 0.88,
      roughness: 0.22,
    });
    for (let i = 0; i < 16; i++) {
      const turn = new THREE.Mesh(new THREE.TorusGeometry(0.31, 0.045, 10, 24), coilMat);
      turn.rotation.y = Math.PI / 2;
      turn.position.set(-1.05 + (i / 15) * 2.1, 0.42, 0);
      electroGroup.add(turn);
    }

    const electroFlux = fluxLoops.clone();
    electroFlux.position.y = 0.16;
    electroGroup.add(electroFlux);

    // Metallic paperclips scattered around electromagnet (snap to iron poles when powered ON!)
    const clips: { mesh: THREE.Mesh; restPos: THREE.Vector3; polePos: THREE.Vector3 }[] = [];
    const clipGeo = new THREE.TorusGeometry(0.11, 0.024, 8, 18);
    const clipMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.92, roughness: 0.18 });
    for (let i = 0; i < 14; i++) {
      const side = i % 2 === 0 ? -1 : 1;
      const rest = new THREE.Vector3(
        side * (1.85 + Math.random() * 1.15),
        0.04,
        (Math.random() - 0.5) * 2.4
      );
      const pole = new THREE.Vector3(
        side * (1.42 + (i % 3) * 0.08),
        0.3 + ((i % 4) - 1.5) * 0.12,
        ((i % 3) - 1) * 0.16
      );
      const cm = new THREE.Mesh(clipGeo, clipMat);
      cm.rotation.x = Math.PI / 2;
      cm.position.copy(rest);
      electroGroup.add(cm);
      clips.push({ mesh: cm, restPos: rest, polePos: pole });
    }

    let animId = 0;
    const clock = new THREE.Clock();
    const lookTarget = new THREE.Vector3(0, 0.2, 0);
    const tmpCam = new THREE.Vector3();

    const animate = () => {
      animId = requestAnimationFrame(animate);
      const elapsed = clock.getElapsedTime();
      const st = stateRef.current;

      orbit.yaw += (orbit.targetYaw - orbit.yaw) * 0.1;
      orbit.pitch += (orbit.targetPitch - orbit.pitch) * 0.1;
      const magScale = camera.aspect < 1.35 ? 1.35 / Math.max(0.7, camera.aspect) : 1;
      tmpCam.set(
        Math.sin(orbit.yaw) * 6.8 * magScale,
        (4.9 + orbit.pitch * 3.5) * Math.min(1.35, magScale),
        Math.cos(orbit.yaw) * 6.8 * magScale
      );
      camera.position.lerp(tmpCam, 0.1);
      camera.lookAt(lookTarget);

      singleGroup.visible = st.mode === "single";
      twoMagGroup.visible = st.mode === "two_magnets";
      electroGroup.visible = st.mode === "electromagnet";

      // Mode 1: Smooth 180° flip + real magnetic dipole vector field alignment!
      if (st.mode === "single") {
        const targetRot = st.polarityFlipped ? Math.PI : 0;
        mainMagnet.rotation.y += (targetRot - mainMagnet.rotation.y) * 0.12;

        // Dipole pole world coordinates
        const cosA = Math.cos(mainMagnet.rotation.y);
        const sinA = Math.sin(mainMagnet.rotation.y);
        const nx = -1.1 * cosA;
        const nz = 1.1 * sinA;
        const sx = 1.1 * cosA;
        const sz = -1.1 * sinA;

        const fieldAngleAt = (px: number, pz: number) => {
          const dnx = px - nx;
          const dnz = pz - nz;
          const rn3 = Math.pow(dnx * dnx + dnz * dnz + 0.15, 1.5);
          const dsx = px - sx;
          const dsz = pz - sz;
          const rs3 = Math.pow(dsx * dsx + dsz * dsz + 0.15, 1.5);
          const bx = dnx / rn3 - dsx / rs3;
          const bz = dnz / rn3 - dsz / rs3;
          return Math.atan2(-bz, bx);
        };

        filings.forEach((f) => {
          const ang = fieldAngleAt(f.x, f.z);
          f.mesh.rotation.y = ang;
        });
        const compAng = fieldAngleAt(compassGroup.position.x, compassGroup.position.z);
        compNeedle.rotation.y += (compAng - compNeedle.rotation.y) * 0.18;
      }

      // Mode 2: Two Magnets Attract (N-S snap together) vs Repel (N-N push apart!)
      if (st.mode === "two_magnets") {
        const isAttract = st.twoMagMode === "attract";
        // Left magnet: S faces right (+X). For Attract: Right magnet has N facing left (rot=0).
        // For Repel: Right magnet flips (rot=PI) so S faces S!
        const targetRightRot = isAttract ? 0 : Math.PI;
        magRight.rotation.y += (targetRightRot - magRight.rotation.y) * 0.14;

        const targetHalfGap = isAttract ? 1.28 : 2.35 + Math.sin(elapsed * 5) * 0.06;
        magLeft.position.x += (-targetHalfGap - magLeft.position.x) * 0.12;
        magRight.position.x += (targetHalfGap - magRight.position.x) * 0.12;

        forceBridgeMat.color.setHex(isAttract ? 0x10b981 : 0xf97316);
        forceBridgeMat.opacity = isAttract ? 0.72 : 0.55;
        const gapSpan = Math.max(0.1, (magRight.position.x - magLeft.position.x) - 2.45);
        forceArcs.forEach((arc, i) => {
          arc.visible = gapSpan > 0.12;
          arc.scale.y = gapSpan;
          arc.position.z = (i - 2) * (isAttract ? 0.16 : 0.34);
        });
      }

      // Mode 3: Electromagnet Coil ON/OFF
      if (st.mode === "electromagnet") {
        electroFlux.visible = st.coilPowerOn;
        coilMat.emissive.setHex(st.coilPowerOn ? 0xb45309 : 0x000000);
        coilMat.emissiveIntensity = st.coilPowerOn ? 0.45 + Math.sin(elapsed * 4) * 0.1 : 0;
        clips.forEach((c) => {
          const target = st.coilPowerOn ? c.polePos : c.restPos;
          c.mesh.position.lerp(target, st.coilPowerOn ? 0.14 : 0.08);
        });
      }

      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(animId);
      disposeOrbit();
      nTex.dispose();
      sTex.dispose();
      renderer.dispose();
      if (container.contains(renderer.domElement)) container.removeChild(renderer.domElement);
    };
  }, []);

  return (
    <div className="relative w-full h-full flex flex-col justify-between overflow-hidden bg-slate-100 select-none">
      <div className="relative flex-1 w-full min-h-[260px] sm:min-h-[320px] lg:min-h-0">
        <div ref={mountRef} className="w-full h-full" />

        {/* TOP-LEFT TELEMETRY HUD */}
        <div className="hidden md:block pointer-events-none absolute top-3 left-3 z-10 w-60 rounded-2xl bg-white/90 backdrop-blur-md border border-white shadow-md px-3 py-2.5 text-slate-800">
          <div className="text-[11px] font-black uppercase tracking-wider text-rose-700 mb-1">
            {mode === "single"
              ? "Magnetic Dipole Field"
              : mode === "two_magnets"
              ? "Pole Interaction Law"
              : "Electromagnet Solenoid"}
          </div>
          <p className="text-[11px] font-bold text-slate-700 leading-snug">
            {mode === "single"
              ? `180 iron filings & lab compass align live from North (N) → South (S). Polarity: ${polarityFlipped ? "S — N (Flipped)" : "N — S"}`
              : mode === "two_magnets"
              ? twoMagMode === "attract"
                ? "Opposite Poles (S ↔ N) ATTRACT and snap together!"
                : "Like Poles (S ⇄ S) REPEL and push apart!"
              : coilPowerOn
              ? "DC Current ON: Copper coil magnetizes the iron core, pulling steel clips to the poles!"
              : "DC Current OFF: Magnetic field collapses and clips drop back to the bench!"}
          </p>
        </div>

        <div className="pointer-events-none absolute top-3 right-3 z-10 px-2.5 py-1 rounded-full bg-white/80 backdrop-blur-sm border border-white text-[10.5px] font-bold text-slate-600 flex items-center gap-1">
          <Move3d className="w-3 h-3 text-blue-600" />
          <span>Drag to Orbit 3D</span>
        </div>
      </div>

      {/* BOTTOM CONTROL DOCK */}
      <div className="shrink-0 px-4 py-2.5 bg-white border-t border-slate-200 flex flex-wrap items-center justify-between gap-2 z-10">
        <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl border border-slate-200">
          {(
            [
              { id: "single", label: "🧲 Bar Magnet" },
              { id: "two_magnets", label: "⇄ Attract / Repel" },
              { id: "electromagnet", label: "⚡ Electromagnet" },
            ] as const
          ).map((m) => (
            <button
              key={m.id}
              onClick={() => {
                setMode(m.id);
                sounds.playClick();
              }}
              className={`px-2.5 py-1 rounded-lg text-xs font-black cursor-pointer transition-all ${
                mode === m.id ? "bg-slate-900 text-white shadow-xs" : "text-slate-600 hover:text-slate-900"
              }`}
            >
              {m.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          {mode === "single" && (
            <button
              onClick={() => {
                setPolarityFlipped((f) => !f);
                sounds.playPop();
                if (onStepComplete) onStepComplete();
                if (onComplete) onComplete();
              }}
              className="px-4 py-1.5 rounded-xl text-xs font-black bg-blue-600 hover:bg-blue-700 text-white shadow-xs cursor-pointer flex items-center gap-1.5"
            >
              <Compass className="w-3.5 h-3.5" />
              <span>Flip Polarity (N ⇄ S)</span>
            </button>
          )}

          {mode === "two_magnets" && (
            <button
              onClick={() => {
                setTwoMagMode((m) => (m === "attract" ? "repel" : "attract"));
                sounds.playPop();
                if (onStepComplete) onStepComplete();
                if (onComplete) onComplete();
              }}
              className={`px-4 py-1.5 rounded-xl text-xs font-black text-white shadow-xs cursor-pointer flex items-center gap-1.5 ${
                twoMagMode === "attract"
                  ? "bg-orange-600 hover:bg-orange-700"
                  : "bg-emerald-600 hover:bg-emerald-700"
              }`}
            >
              <Magnet className="w-3.5 h-3.5" />
              <span>{twoMagMode === "attract" ? "Switch to Like Poles (Repel)" : "Switch to Opposite Poles (Attract)"}</span>
            </button>
          )}

          {mode === "electromagnet" && (
            <button
              onClick={() => {
                setCoilPowerOn((p) => !p);
                sounds.playZap();
                if (onStepComplete) onStepComplete();
                if (onComplete) onComplete();
              }}
              className={`px-4 py-1.5 rounded-xl text-xs font-black shadow-xs cursor-pointer flex items-center gap-1.5 ${
                coilPowerOn
                  ? "bg-amber-500 hover:bg-amber-600 text-slate-950"
                  : "bg-blue-600 hover:bg-blue-700 text-white"
              }`}
            >
              <Zap className="w-3.5 h-3.5" />
              <span>{coilPowerOn ? "Turn Coil Power OFF" : "Turn Coil Power ON ⚡"}</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

// ==========================================
// 4. 3D LIGHT & OPTICS PRISM SIMULATION
// ==========================================
const PRISM_MATERIALS = [
  { id: "water", name: "Water", n: 1.33, dispersion: 0.65 },
  { id: "crown", name: "Crown Glass", n: 1.52, dispersion: 1.0 },
  { id: "flint", name: "Flint Glass", n: 1.66, dispersion: 1.35 },
  { id: "diamond", name: "Diamond", n: 2.42, dispersion: 2.0 },
] as const;

const LightOptics3DSimulation: React.FC<{
  lang: LanguageCode;
  onComplete?: () => void;
  onStepComplete?: () => void;
}> = ({ onComplete, onStepComplete }) => {
  const mountRef = useRef<HTMLDivElement>(null);
  const [prismAngleDeg, setPrismAngleDeg] = useState(0);
  const [matId, setMatId] = useState<(typeof PRISM_MATERIALS)[number]["id"]>("crown");

  const optRef = useRef({ prismAngleDeg: 0, matId: "crown" as (typeof PRISM_MATERIALS)[number]["id"] });
  optRef.current = { prismAngleDeg, matId };

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const w = container.clientWidth || 720;
    const h = container.clientHeight || 460;

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(w, h);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0xf8fafc);

    const camera = new THREE.PerspectiveCamera(40, w / h, 0.1, 60);
    camera.position.set(0, 3.3, 7.6);
    const { orbit, dispose: disposeOrbit } = createOrbitResizeController(container, renderer, camera);

    scene.add(new THREE.HemisphereLight(0xffffff, 0xe2e8f0, 0.9));
    const key = new THREE.DirectionalLight(0xffffff, 1.15);
    key.position.set(4, 8, 5);
    scene.add(key);

    // Dark Optical Bench Rail
    const bench = new THREE.Mesh(
      new THREE.BoxGeometry(11, 0.25, 4.4),
      new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.6, metalness: 0.2 })
    );
    bench.position.y = -0.125;
    scene.add(bench);

    // Left: White Collimated Beam Emitter Lamp
    const lampGroup = new THREE.Group();
    lampGroup.position.set(-3.35, 1.0, 0);
    const lampStand = new THREE.Mesh(
      new THREE.CylinderGeometry(0.12, 0.24, 1.0, 18),
      new THREE.MeshStandardMaterial({ color: 0x475569, metalness: 0.7, roughness: 0.3 })
    );
    lampStand.position.y = -0.5;
    const lampBody = new THREE.Mesh(
      new THREE.CylinderGeometry(0.28, 0.32, 0.9, 24),
      new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.65, roughness: 0.3 })
    );
    lampBody.rotation.z = Math.PI / 2;
    const lampLens = new THREE.Mesh(
      new THREE.CircleGeometry(0.24, 24),
      new THREE.MeshBasicMaterial({ color: 0xffffff })
    );
    lampLens.rotation.y = Math.PI / 2;
    lampLens.position.x = 0.46;
    lampGroup.add(lampStand, lampBody, lampLens);
    scene.add(lampGroup);

    // Center: Rotatable Equilateral Crystal Prism on Turntable
    const prismGroup = new THREE.Group();
    prismGroup.position.set(-0.25, 0, 0);
    scene.add(prismGroup);

    const turntable = new THREE.Mesh(
      new THREE.CylinderGeometry(0.95, 1.02, 0.16, 36),
      new THREE.MeshStandardMaterial({ color: 0x475569, metalness: 0.72, roughness: 0.25 })
    );
    turntable.position.y = 0.08;
    prismGroup.add(turntable);

    const prismGeo = new THREE.CylinderGeometry(0.95, 0.95, 1.65, 3);
    const prismMat = new THREE.MeshPhysicalMaterial({
      color: 0xe0f2fe,
      transmission: 0.92,
      transparent: true,
      opacity: 0.45,
      roughness: 0.03,
      ior: 1.52,
      clearcoat: 1.0,
    });
    const prismMesh = new THREE.Mesh(prismGeo, prismMat);
    prismMesh.position.y = 0.98;
    const prismEdges = new THREE.LineSegments(
      new THREE.EdgesGeometry(prismGeo),
      new THREE.LineBasicMaterial({ color: 0x7dd3fc, transparent: true, opacity: 0.75 })
    );
    prismEdges.position.y = 0.98;
    prismGroup.add(prismMesh, prismEdges);

    // Right: Matte White Projection Screen catching live ROYGBIV bands!
    const screenGroup = new THREE.Group();
    screenGroup.position.set(3.45, 1.25, 0);
    screenGroup.rotation.y = -0.18;
    scene.add(screenGroup);

    const screenBoard = new THREE.Mesh(
      new THREE.BoxGeometry(0.12, 2.5, 2.8),
      new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.85 })
    );
    screenGroup.add(screenBoard);

    // Incoming White Light Ray (Lamp -> Prism left face)
    const whiteRay = new THREE.Mesh(
      new THREE.CylinderGeometry(0.055, 0.055, 2.45, 16),
      new THREE.MeshBasicMaterial({ color: 0xffffff })
    );
    whiteRay.rotation.z = Math.PI / 2;
    whiteRay.position.set(-1.72, 1.0, 0);
    scene.add(whiteRay);

    // Internal Refracted Ray inside Prism
    const innerRay = new THREE.Mesh(
      new THREE.CylinderGeometry(0.048, 0.068, 0.95, 14),
      new THREE.MeshBasicMaterial({ color: 0xfef9c3, transparent: true, opacity: 0.82 })
    );
    innerRay.rotation.z = Math.PI / 2;
    innerRay.position.set(-0.22, 0.98, 0);
    scene.add(innerRay);

    // 7 Volumetric ROYGBIV Dispersed Rays + 7 Glowing Screen Projection Spots!
    const spectrum = [
      { hex: 0xef4444, nm: 700 },
      { hex: 0xf97316, nm: 620 },
      { hex: 0xeab308, nm: 580 },
      { hex: 0x22c55e, nm: 530 },
      { hex: 0x06b6d4, nm: 485 },
      { hex: 0x3b82f6, nm: 450 },
      { hex: 0xa855f7, nm: 410 },
    ];
    const rayMeshes: THREE.Mesh[] = [];
    const spotMeshes: THREE.Mesh[] = [];

    spectrum.forEach((s) => {
      const rMesh = new THREE.Mesh(
        new THREE.CylinderGeometry(0.036, 0.055, 1.0, 12),
        new THREE.MeshBasicMaterial({ color: s.hex, transparent: true, opacity: 0.92 })
      );
      scene.add(rMesh);
      rayMeshes.push(rMesh);

      const spot = new THREE.Mesh(
        new THREE.BoxGeometry(0.04, 0.16, 0.95),
        new THREE.MeshBasicMaterial({ color: s.hex })
      );
      scene.add(spot);
      spotMeshes.push(spot);
    });

    const alignBeamBetween = (mesh: THREE.Mesh, start: THREE.Vector3, end: THREE.Vector3) => {
      const dirVec = new THREE.Vector3().subVectors(end, start);
      const len = dirVec.length();
      mesh.position.copy(start).addScaledVector(dirVec, 0.5);
      mesh.scale.set(1, len, 1);
      mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dirVec.normalize());
    };

    let animId = 0;
    const lookTarget = new THREE.Vector3(0.1, 1.05, 0);
    const tmpCam = new THREE.Vector3();

    const animate = () => {
      animId = requestAnimationFrame(animate);
      const st = optRef.current;
      const matDef = PRISM_MATERIALS.find((m) => m.id === st.matId) || PRISM_MATERIALS[1];

      orbit.yaw += (orbit.targetYaw - orbit.yaw) * 0.1;
      orbit.pitch += (orbit.targetPitch - orbit.pitch) * 0.1;
      const optDist = camera.aspect < 1.45 ? 7.8 * (1.45 / Math.max(0.7, camera.aspect)) : 7.8;
      tmpCam.set(Math.sin(orbit.yaw) * optDist, 3.1 + orbit.pitch * 3.4, Math.cos(orbit.yaw) * optDist);
      camera.position.lerp(tmpCam, 0.1);
      camera.lookAt(lookTarget);

      // Rotate prism smoothly to user incidence angle
      const targetRot = THREE.MathUtils.degToRad(st.prismAngleDeg);
      prismGroup.rotation.y += (targetRot - prismGroup.rotation.y) * 0.15;
      prismMat.ior = matDef.n;

      // Dynamically compute refracted exit rays & screen projection bands!
      const exitOrigin = new THREE.Vector3(0.24, 0.97, 0);
      const baseDeflectY = -0.18 - (matDef.n - 1.3) * 0.22 + (st.prismAngleDeg / 25) * 0.35;
      const spreadScale = 0.115 * matDef.dispersion;

      spectrum.forEach((_, idx) => {
        // Red (idx 0) bends least -> highest; Violet (idx 6) bends sharpest -> lowest!
        const offsetFromCenter = (3 - idx) * spreadScale;
        const targetY = Math.max(0.18, Math.min(2.35, 1.12 + baseDeflectY + offsetFromCenter));
        const targetZ = (idx - 3) * 0.04;
        const hitPoint = new THREE.Vector3(3.38, targetY, targetZ);

        alignBeamBetween(rayMeshes[idx], exitOrigin, hitPoint);
        spotMeshes[idx].position.set(3.37, targetY, 0);
        spotMeshes[idx].rotation.y = -0.18;
      });

      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(animId);
      disposeOrbit();
      renderer.dispose();
      if (container.contains(renderer.domElement)) container.removeChild(renderer.domElement);
    };
  }, []);

  const activeMat = PRISM_MATERIALS.find((m) => m.id === matId) || PRISM_MATERIALS[1];

  return (
    <div className="relative w-full h-full flex flex-col justify-between overflow-hidden bg-slate-50 select-none">
      <div className="relative flex-1 w-full min-h-[260px] sm:min-h-[320px] lg:min-h-0">
        <div ref={mountRef} className="w-full h-full" />

        {/* TOP-LEFT OPTICS TELEMETRY */}
        <div className="hidden md:block pointer-events-none absolute top-3 left-3 z-10 w-60 rounded-2xl bg-slate-900/88 backdrop-blur-md border border-slate-700 shadow-xl px-3 py-2.5 text-slate-100">
          <div className="text-[11px] font-black uppercase tracking-wider text-sky-300 mb-1">
            Snell's Law Dispersion
          </div>
          <div className="rounded-xl bg-slate-950 px-2.5 py-1.5 font-mono text-[11px] space-y-0.5 border border-slate-800">
            <div className="flex justify-between">
              <span className="text-slate-400">Medium:</span>
              <strong className="text-white">{activeMat.name}</strong>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Refractive Index (n):</span>
              <strong className="text-amber-300">{activeMat.n.toFixed(2)}</strong>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Prism Angle:</span>
              <strong className="text-sky-300">{prismAngleDeg > 0 ? `+${prismAngleDeg}°` : `${prismAngleDeg}°`}</strong>
            </div>
          </div>
          <div className="mt-1.5 flex items-center justify-between text-[10px] font-bold">
            <span className="text-rose-400">Red 700nm (Least Bend)</span>
            <span className="text-purple-400">Violet 410nm (Most)</span>
          </div>
        </div>

        <div className="pointer-events-none absolute top-3 right-3 z-10 px-2.5 py-1 rounded-full bg-slate-900/75 border border-slate-700 text-[10.5px] font-bold text-slate-300 flex items-center gap-1">
          <Move3d className="w-3 h-3 text-sky-400" />
          <span>Drag to Orbit 3D</span>
        </div>
      </div>

      {/* BOTTOM CONTROL DOCK */}
      <div className="shrink-0 px-4 py-2.5 bg-slate-900 border-t border-slate-800 flex flex-wrap items-center justify-between gap-2 z-10 text-white">
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1 bg-slate-800 p-1 rounded-xl border border-slate-700">
            {PRISM_MATERIALS.map((m) => (
              <button
                key={m.id}
                onClick={() => {
                  setMatId(m.id);
                  sounds.playClick();
                  if (onStepComplete) onStepComplete();
                }}
                className={`px-2.5 py-1 rounded-lg text-xs font-black cursor-pointer transition-all ${
                  matId === m.id ? "bg-sky-500 text-slate-950" : "text-slate-300 hover:text-white"
                }`}
              >
                {m.name} ({m.n})
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2 bg-slate-800 px-3 py-1 rounded-xl border border-slate-700 text-xs">
            <span className="font-bold text-slate-300">Prism Angle:</span>
            <input
              type="range"
              min={-22}
              max={22}
              value={prismAngleDeg}
              onChange={(e) => setPrismAngleDeg(Number(e.target.value))}
              className="w-24 accent-sky-400 cursor-pointer"
            />
            <strong className="font-mono text-sky-300 w-9 text-right">{prismAngleDeg}°</strong>
          </div>
        </div>

        <button
          onClick={() => {
            setPrismAngleDeg(0);
            setMatId("diamond");
            sounds.playFanfare();
            if (onComplete) onComplete();
          }}
          className="px-4 py-1.5 rounded-xl text-xs font-black bg-gradient-to-r from-rose-500 via-amber-400 to-sky-500 text-slate-950 shadow-md cursor-pointer flex items-center gap-1.5"
        >
          <Sparkles className="w-3.5 h-3.5" />
          <span>Max Rainbow Dispersion!</span>
        </button>
      </div>
    </div>
  );
};

// ==========================================
// 5. 3D SOUND WAVES & TUNING FORK SIMULATION
// ==========================================
const MUSICAL_NOTES = [
  { label: "C4", hz: 262 },
  { label: "E4", hz: 330 },
  { label: "G4", hz: 392 },
  { label: "A4", hz: 440 },
  { label: "C5", hz: 523 },
];

const SoundWaves3DSimulation: React.FC<{
  lang: LanguageCode;
  onComplete?: () => void;
  onStepComplete?: () => void;
}> = ({ onComplete, onStepComplete }) => {
  const mountRef = useRef<HTMLDivElement>(null);
  const [freq, setFreq] = useState(440);
  const [amplitude, setAmplitude] = useState(75);

  const audioRef = useRef({ freq: 440, amplitude: 75, forkRing: 0.4 });
  audioRef.current.freq = freq;
  audioRef.current.amplitude = amplitude;

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const w = container.clientWidth || 720;
    const h = container.clientHeight || 460;

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(w, h);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x090f1c);

    const camera = new THREE.PerspectiveCamera(40, w / h, 0.1, 60);
    camera.position.set(0, 2.4, 7.6);
    const { orbit, dispose: disposeOrbit } = createOrbitResizeController(container, renderer, camera);

    scene.add(new THREE.HemisphereLight(0xe0f2fe, 0x0f172a, 0.9));
    const dir = new THREE.DirectionalLight(0xffffff, 1.4);
    dir.position.set(4, 7, 5);
    scene.add(dir);

    // Left: Realistic 3D Metallic Tuning Fork on Wooden Resonance Box
    const forkGroup = new THREE.Group();
    forkGroup.position.set(-2.9, -0.35, 0);
    scene.add(forkGroup);

    const resBox = new THREE.Mesh(
      new THREE.BoxGeometry(1.1, 0.65, 0.9),
      new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.65 })
    );
    resBox.position.y = 0.32;
    forkGroup.add(resBox);

    const steelMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.94, roughness: 0.14 });
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.55, 16), steelMat);
    stem.position.y = 0.92;
    const uBase = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.055, 10, 20, Math.PI), steelMat);
    uBase.rotation.z = Math.PI;
    uBase.position.y = 1.38;
    const tineLeft = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 1.25, 16), steelMat);
    tineLeft.position.set(-0.22, 2.0, 0);
    const tineRight = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 1.25, 16), steelMat);
    tineRight.position.set(0.22, 2.0, 0);
    forkGroup.add(stem, uBase, tineLeft, tineRight);

    // 3D Longitudinal Air-Molecule Compression Wave Field (120 spheres oscillating horizontally!)
    const COLS = 24;
    const ROWS = 5;
    const molecules: { mesh: THREE.Mesh; baseX: number; baseY: number; baseZ: number }[] = [];
    const molGeo = new THREE.SphereGeometry(0.065, 10, 10);
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        const bx = -1.7 + (c / (COLS - 1)) * 5.2;
        const by = 0.75 + (r - 2) * 0.28;
        const bz = ((c + r) % 3 - 1) * 0.18;
        const mat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.25 });
        const m = new THREE.Mesh(molGeo, mat);
        m.position.set(bx, by, bz);
        scene.add(m);
        molecules.push({ mesh: m, baseX: bx, baseY: by, baseZ: bz });
      }
    }

    // Glowing 3D Oscilloscope Sine Wave Ribbon (below the compression field!)
    const WAVE_PTS = 120;
    const wavePositions = new Float32Array(WAVE_PTS * 3);
    const waveGeo = new THREE.BufferGeometry();
    waveGeo.setAttribute("position", new THREE.BufferAttribute(wavePositions, 3));
    const waveLine = new THREE.Line(
      waveGeo,
      new THREE.LineBasicMaterial({ color: 0x22d3ee })
    );
    scene.add(waveLine);

    // Subtle oscilloscope reference axis line
    const axisGeo = new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(-1.7, -0.75, 0),
      new THREE.Vector3(3.5, -0.75, 0),
    ]);
    scene.add(new THREE.Line(axisGeo, new THREE.LineBasicMaterial({ color: 0x334155 })));

    let animId = 0;
    const clock = new THREE.Clock();
    const lookTarget = new THREE.Vector3(0.4, 0.35, 0);
    const tmpCam = new THREE.Vector3();

    const animate = () => {
      animId = requestAnimationFrame(animate);
      const dt = Math.min(clock.getDelta(), 0.04);
      const elapsed = clock.getElapsedTime();
      const st = audioRef.current;

      orbit.yaw += (orbit.targetYaw - orbit.yaw) * 0.1;
      orbit.pitch += (orbit.targetPitch - orbit.pitch) * 0.1;
      const sndDist = camera.aspect < 1.45 ? 7.6 * (1.45 / Math.max(0.7, camera.aspect)) : 7.6;
      tmpCam.set(Math.sin(orbit.yaw) * sndDist, 2.2 + orbit.pitch * 3.0, Math.cos(orbit.yaw) * sndDist);
      camera.position.lerp(tmpCam, 0.1);
      camera.lookAt(lookTarget);

      // Vibrate tuning fork prongs smoothly (boosted when struck!)
      st.forkRing = Math.max(0.25, st.forkRing - dt * 0.45);
      const vib = Math.sin(elapsed * 45) * 0.045 * st.forkRing * (st.amplitude / 100);
      tineLeft.position.x = -0.22 - vib;
      tineRight.position.x = 0.22 + vib;

      const k = (st.freq / 140) * 1.45; // Spatial wave number
      const omega = 6.5 + (st.freq / 440) * 4.5;
      const ampScale = st.amplitude / 100;

      // Update Longitudinal Compression/Rarefaction air molecules!
      molecules.forEach((p) => {
        const phase = k * p.baseX - elapsed * omega;
        const dx = Math.sin(phase) * 0.22 * ampScale;
        p.mesh.position.x = p.baseX + dx;
        // Compression density peaks where cos(phase) > 0 -> brighten cyan-white!
        const compression = Math.cos(phase);
        const col = new THREE.Color().lerpColors(
          new THREE.Color(0x1d4ed8),
          new THREE.Color(0x67e8f9),
          (compression + 1) * 0.5
        );
        (p.mesh.material as THREE.MeshStandardMaterial).color.copy(col);
      });

      // Update 3D Oscilloscope Sine Wave
      const posAttr = waveGeo.attributes.position as THREE.BufferAttribute;
      for (let i = 0; i < WAVE_PTS; i++) {
        const x = -1.7 + (i / (WAVE_PTS - 1)) * 5.2;
        const y = -0.75 + Math.sin(k * x - elapsed * omega) * 0.62 * ampScale;
        posAttr.setXYZ(i, x, y, 0);
      }
      posAttr.needsUpdate = true;

      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(animId);
      disposeOrbit();
      renderer.dispose();
      if (container.contains(renderer.domElement)) container.removeChild(renderer.domElement);
    };
  }, []);

  const strikeFork = (hz = freq, vol = amplitude) => {
    audioRef.current.forkRing = 1.6;
    sounds.playFrequencyTone(hz, 0.9, vol / 100);
    if (onStepComplete) onStepComplete();
    if (onComplete) onComplete();
  };

  const wavelengthM = (343 / freq).toFixed(2);

  return (
    <div className="relative w-full h-full flex flex-col justify-between overflow-hidden bg-slate-50 select-none">
      <div className="relative flex-1 w-full min-h-[260px] sm:min-h-[320px] lg:min-h-0">
        <div ref={mountRef} className="w-full h-full" />

        {/* TOP-LEFT ACOUSTIC TELEMETRY */}
        <div className="hidden md:block pointer-events-none absolute top-3 left-3 z-10 w-60 rounded-2xl bg-slate-900/88 backdrop-blur-md border border-slate-700 shadow-xl px-3 py-2.5 text-slate-100">
          <div className="text-[11px] font-black uppercase tracking-wider text-cyan-300 mb-1">
            Acoustic Wave Monitor
          </div>
          <div className="rounded-xl bg-slate-950 px-2.5 py-1.5 font-mono text-[11px] space-y-0.5 border border-slate-800">
            <div className="flex justify-between">
              <span className="text-slate-400">Frequency (f):</span>
              <strong className="text-cyan-300">{freq} Hz</strong>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Wavelength (λ):</span>
              <strong className="text-amber-300">{wavelengthM} m</strong>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Amplitude:</span>
              <strong className="text-emerald-300">{amplitude}%</strong>
            </div>
          </div>
          <p className="mt-1.5 text-[10px] font-bold text-slate-400">
            Bright cyan clusters = Air Compressions; dark gaps = Rarefactions!
          </p>
        </div>

        <div className="pointer-events-none absolute top-3 right-3 z-10 px-2.5 py-1 rounded-full bg-slate-900/75 border border-slate-700 text-[10.5px] font-bold text-slate-300 flex items-center gap-1">
          <Move3d className="w-3 h-3 text-cyan-400" />
          <span>Drag to Orbit 3D</span>
        </div>
      </div>

      {/* BOTTOM CONTROL DOCK */}
      <div className="shrink-0 px-4 py-2.5 bg-slate-900 border-t border-slate-800 flex flex-wrap items-center justify-between gap-2 z-10 text-white">
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1 bg-slate-800 p-1 rounded-xl border border-slate-700">
            {MUSICAL_NOTES.map((n) => (
              <button
                key={n.label}
                onClick={() => {
                  setFreq(n.hz);
                  strikeFork(n.hz);
                }}
                className={`px-2 py-0.5 rounded-lg text-xs font-black cursor-pointer ${
                  Math.abs(freq - n.hz) < 8 ? "bg-cyan-400 text-slate-950" : "text-slate-300 hover:text-white"
                }`}
              >
                {n.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2 bg-slate-800 px-2.5 py-1 rounded-xl border border-slate-700 text-xs">
            <span className="font-bold text-slate-300">Pitch:</span>
            <input
              type="range"
              min={130}
              max={880}
              value={freq}
              onChange={(e) => {
                const nextHz = Number(e.target.value);
                setFreq(nextHz);
                audioRef.current.forkRing = Math.max(audioRef.current.forkRing, 0.8);
                sounds.playFrequencyTone(nextHz, 0.28, amplitude / 100);
              }}
              className="w-24 accent-cyan-400 cursor-pointer"
            />
            <strong className="font-mono text-cyan-300 w-12 text-right">{freq}Hz</strong>
          </div>

          <div className="flex items-center gap-2 bg-slate-800 px-2.5 py-1 rounded-xl border border-slate-700 text-xs">
            <span className="font-bold text-slate-300">Vol:</span>
            <input
              type="range"
              min={25}
              max={100}
              value={amplitude}
              onChange={(e) => setAmplitude(Number(e.target.value))}
              className="w-16 accent-emerald-400 cursor-pointer"
            />
          </div>
        </div>

        <button
          onClick={() => strikeFork(freq)}
          className="px-4 py-1.5 rounded-xl text-xs font-black bg-cyan-400 hover:bg-cyan-300 text-slate-950 shadow-md cursor-pointer flex items-center gap-1.5"
        >
          <Volume2 className="w-3.5 h-3.5" />
          <span>Strike Tuning Fork</span>
        </button>
      </div>
    </div>
  );
};

// ==========================================
// 6. 3D SIMPLE MACHINES: LEVERS & PULLEYS SIMULATION
// ==========================================
const SimpleMachines3DSimulation: React.FC<{
  lang: LanguageCode;
  onComplete?: () => void;
  onStepComplete?: () => void;
}> = ({ onComplete, onStepComplete }) => {
  const mountRef = useRef<HTMLDivElement>(null);
  const [machineMode, setMachineMode] = useState<"lever" | "pulley">("lever");

  // Lever state
  const [fulcrumPct, setFulcrumPct] = useState(35); // 20% (near boulder -> high MA!) to 70%
  const [effortKg, setEffortKg] = useState(50);
  const [tested, setTested] = useState(false);

  // Pulley state
  const [pulleyCount, setPulleyCount] = useState<1 | 2 | 4>(2);
  const [isPulleyHoisted, setIsPulleyHoisted] = useState(false);

  const LOAD_KG = 100;
  const BEAM_LEN_M = 4.0;
  const loadArmM = parseFloat(((fulcrumPct / 100) * BEAM_LEN_M).toFixed(2));
  const effortArmM = parseFloat((BEAM_LEN_M - loadArmM).toFixed(2));
  const mechAdvantage = parseFloat((effortArmM / loadArmM).toFixed(2));
  const loadTorque = Math.round(LOAD_KG * loadArmM);
  const effortTorque = Math.round(effortKg * effortArmM);
  const isLifted = effortTorque > loadTorque;
  const isBalanced = Math.abs(effortTorque - loadTorque) <= 8;

  // Pulley physics
  const pulleyForceKg = Math.round(LOAD_KG / pulleyCount);
  const ropePullDistM = pulleyCount * 1.5;

  const leverRef = useRef({
    machineMode: "lever" as "lever" | "pulley",
    fulcrumPct: 35,
    effortKg: 50,
    targetAngle: 0.16,
    pulleyCount: 2 as 1 | 2 | 4,
    isPulleyHoisted: false,
    hoistProgress: 0,
  });
  leverRef.current.machineMode = machineMode;
  leverRef.current.fulcrumPct = fulcrumPct;
  leverRef.current.effortKg = effortKg;
  leverRef.current.targetAngle = isBalanced ? 0 : isLifted ? -0.22 : 0.18;
  leverRef.current.pulleyCount = pulleyCount;
  leverRef.current.isPulleyHoisted = isPulleyHoisted;

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const w = container.clientWidth || 720;
    const h = container.clientHeight || 460;

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(w, h);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0xf1f5f9);

    const camera = new THREE.PerspectiveCamera(40, w / h, 0.1, 60);
    camera.position.set(0, 3.0, 8.0);
    const { orbit, dispose: disposeOrbit } = createOrbitResizeController(container, renderer, camera);

    scene.add(new THREE.HemisphereLight(0xffffff, 0xcbd5e1, 1.0));
    const dir = new THREE.DirectionalLight(0xfffbeb, 1.45);
    dir.position.set(5, 9, 6);
    dir.castShadow = true;
    scene.add(dir);

    // Lab Bench Floor
    const floor = new THREE.Mesh(
      new THREE.BoxGeometry(16, 0.4, 8),
      new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.6 })
    );
    floor.position.y = -0.2;
    floor.receiveShadow = true;
    scene.add(floor);

    // ---- MODE 1: LEVER ASSEMBLY ----
    const leverRoot = new THREE.Group();
    scene.add(leverRoot);

    const fulcrumGroup = new THREE.Group();
    const fulcrumPrism = new THREE.Mesh(
      new THREE.CylinderGeometry(0.55, 0.55, 1.0, 3),
      new THREE.MeshStandardMaterial({ color: 0x2563eb, metalness: 0.55, roughness: 0.28 })
    );
    fulcrumPrism.rotation.x = Math.PI / 2;
    fulcrumPrism.rotation.z = Math.PI;
    fulcrumPrism.position.y = 0.55;
    fulcrumPrism.castShadow = true;
    fulcrumGroup.add(fulcrumPrism);
    leverRoot.add(fulcrumGroup);

    const beamPivot = new THREE.Group();
    beamPivot.position.y = 1.08;
    leverRoot.add(beamPivot);

    const BEAM_W = 5.4;
    const rulerTex = createRulerTexture(4, false);
    const plankSideMat = new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.5 });
    const plankFrontMat = new THREE.MeshStandardMaterial({ map: rulerTex, roughness: 0.45 });

    const plankGroup = new THREE.Group();
    beamPivot.add(plankGroup);

    const beamMesh = new THREE.Mesh(
      new THREE.BoxGeometry(BEAM_W, 0.16, 0.72),
      [plankSideMat, plankSideMat, plankSideMat, plankSideMat, plankFrontMat, plankSideMat]
    );
    beamMesh.position.y = 0.08;
    beamMesh.castShadow = true;
    beamMesh.receiveShadow = true;
    plankGroup.add(beamMesh);

    const boulder = new THREE.Mesh(
      new THREE.DodecahedronGeometry(0.56, 1),
      new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.85, metalness: 0.08 })
    );
    boulder.position.set(-BEAM_W / 2 + 0.52, 0.64, 0);
    boulder.castShadow = true;
    plankGroup.add(boulder);

    const weightDiscs: THREE.Mesh[] = [];
    const brassMat = new THREE.MeshStandardMaterial({ color: 0xeab308, metalness: 0.88, roughness: 0.22 });
    for (let i = 0; i < 5; i++) {
      const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.38, 0.16, 28), brassMat);
      disc.position.set(BEAM_W / 2 - 0.5, 0.24 + i * 0.165, 0);
      disc.castShadow = true;
      plankGroup.add(disc);
      weightDiscs.push(disc);
    }

    // ---- MODE 2: PULLEY HOIST ASSEMBLY ----
    const pulleyRoot = new THREE.Group();
    pulleyRoot.visible = false;
    scene.add(pulleyRoot);

    const steelMat = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.7, roughness: 0.3 });
    const wheelMat = new THREE.MeshStandardMaterial({ color: 0x2563eb, metalness: 0.5, roughness: 0.3 });
    const ropeMat = new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.85 });

    // Steel Gantry Frame
    const leftPost = new THREE.Mesh(new THREE.BoxGeometry(0.18, 3.6, 0.18), steelMat);
    leftPost.position.set(-1.9, 1.8, 0);
    leftPost.castShadow = true;
    pulleyRoot.add(leftPost);

    const rightPost = new THREE.Mesh(new THREE.BoxGeometry(0.18, 3.6, 0.18), steelMat);
    rightPost.position.set(1.9, 1.8, 0);
    rightPost.castShadow = true;
    pulleyRoot.add(rightPost);

    const topCrossbar = new THREE.Mesh(new THREE.BoxGeometry(4.1, 0.2, 0.24), steelMat);
    topCrossbar.position.set(0, 3.55, 0);
    topCrossbar.castShadow = true;
    pulleyRoot.add(topCrossbar);

    // Top Fixed Pulley Wheel(s) with visible spokes so spinning is unmistakable
    const addSpokes = (wheel: THREE.Mesh, r: number) => {
      const spokeMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.7, roughness: 0.25 });
      const spoke1 = new THREE.Mesh(new THREE.BoxGeometry(r * 1.75, 0.16, 0.055), spokeMat);
      const spoke2 = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.16, r * 1.75), spokeMat);
      wheel.add(spoke1, spoke2);
    };

    const topWheel1 = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.14, 28), wheelMat);
    topWheel1.rotation.x = Math.PI / 2;
    topWheel1.position.set(0.15, 3.18, 0);
    addSpokes(topWheel1, 0.28);
    pulleyRoot.add(topWheel1);

    const topWheel2 = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.26, 0.14, 28), wheelMat);
    topWheel2.rotation.x = Math.PI / 2;
    topWheel2.position.set(-0.42, 3.18, 0);
    addSpokes(topWheel2, 0.26);
    pulleyRoot.add(topWheel2);

    // Right Guide Pulley so pull rope drops cleanly beside the crate (never through it!)
    const guideWheel = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.12, 24), wheelMat);
    guideWheel.rotation.x = Math.PI / 2;
    guideWheel.position.set(1.15, 3.18, 0);
    addSpokes(guideWheel, 0.22);
    pulleyRoot.add(guideWheel);

    // Horizontal top rope connecting topWheel1 to right guideWheel
    const topGuideRope = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 1.02, 10), ropeMat);
    topGuideRope.rotation.z = Math.PI / 2;
    topGuideRope.position.set(0.65, 3.42, 0);
    pulleyRoot.add(topGuideRope);

    // Moving Lower Pulley + 100kg Crate Group
    const crateGroup = new THREE.Group();
    crateGroup.position.set(0, 0.45, 0);
    pulleyRoot.add(crateGroup);

    const lowerWheel = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.26, 0.14, 28), wheelMat);
    lowerWheel.rotation.x = Math.PI / 2;
    lowerWheel.position.set(-0.12, 0.82, 0);
    addSpokes(lowerWheel, 0.26);
    crateGroup.add(lowerWheel);

    // Steel hanger connecting lower pulley to crate
    const crateHook = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.36, 12), steelMat);
    crateHook.position.set(-0.12, 0.56, 0);
    crateGroup.add(crateHook);

    const crateMesh = new THREE.Mesh(
      new THREE.BoxGeometry(0.95, 0.85, 0.85),
      new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.55, metalness: 0.25 })
    );
    crateMesh.position.set(-0.12, 0.05, 0);
    crateMesh.castShadow = true;
    crateGroup.add(crateMesh);

    const crateStripe = new THREE.Mesh(
      new THREE.BoxGeometry(0.98, 0.14, 0.88),
      new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.4 })
    );
    crateStripe.position.set(-0.12, 0.05, 0);
    crateGroup.add(crateStripe);

    // Vertical Support Rope Strands (1, 2, or 4 strands neatly aligned between top & lower wheels)
    const strandOffsets = [-0.12, 0.12, -0.36, 0.36];
    const ropeStrands: THREE.Mesh[] = strandOffsets.map((ox) => {
      const m = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 1.0, 10), ropeMat);
      m.position.set(ox, 2.0, 0);
      pulleyRoot.add(m);
      return m;
    });

    // Pull Rope + Brass Handle on Right Side (drops cleanly from guideWheel, never touches crate!)
    const pullRope = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 1.8, 10), ropeMat);
    pullRope.position.set(1.36, 2.2, 0);
    pulleyRoot.add(pullRope);

    const pullHandle = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, 0.4, 16), brassMat);
    pullHandle.rotation.z = Math.PI / 2;
    pullHandle.position.set(1.36, 1.3, 0);
    pulleyRoot.add(pullHandle);

    let animId = 0;
    const lookTarget = new THREE.Vector3(0, 1.35, 0);
    const tmpCam = new THREE.Vector3();

    const animate = () => {
      animId = requestAnimationFrame(animate);
      const st = leverRef.current;

      orbit.yaw += (orbit.targetYaw - orbit.yaw) * 0.1;
      orbit.pitch += (orbit.targetPitch - orbit.pitch) * 0.1;
      const levDist = camera.aspect < 1.45 ? 8.0 * (1.45 / Math.max(0.7, camera.aspect)) : 8.0;
      tmpCam.set(Math.sin(orbit.yaw) * levDist, 2.9 + orbit.pitch * 3.2, Math.cos(orbit.yaw) * levDist);
      camera.position.lerp(tmpCam, 0.1);
      camera.lookAt(lookTarget);

      const isLever = st.machineMode === "lever";
      leverRoot.visible = isLever;
      pulleyRoot.visible = !isLever;

      if (isLever) {
        const fulcrumLocalX = (st.fulcrumPct / 100 - 0.5) * (BEAM_W - 1.2);
        fulcrumGroup.position.x += (fulcrumLocalX - fulcrumGroup.position.x) * 0.18;
        beamPivot.position.x = fulcrumGroup.position.x;
        plankGroup.position.x = -fulcrumGroup.position.x;
        beamPivot.rotation.z += (st.targetAngle - beamPivot.rotation.z) * 0.1;

        const activePlates = Math.max(1, Math.ceil(st.effortKg / 20));
        weightDiscs.forEach((d, idx) => {
          d.visible = idx < activePlates;
        });
      } else {
        const targetHoist = st.isPulleyHoisted ? 1 : 0;
        const prevHoist = st.hoistProgress;
        st.hoistProgress += (targetHoist - st.hoistProgress) * 0.08;
        const spinDelta = (st.hoistProgress - prevHoist) * 14;

        // Move crate smoothly up/down (stays cleanly below top wheels with visible ropes)
        const crateY = 0.45 + st.hoistProgress * 0.95;
        crateGroup.position.y = crateY;

        // Spin pulley wheels while hoisting
        topWheel1.rotation.y += spinDelta;
        topWheel2.rotation.y += spinDelta;
        guideWheel.rotation.y += spinDelta;
        lowerWheel.rotation.y -= spinDelta;

        // Show wheels & rope strands based on pulleyCount (1, 2, or 4)
        lowerWheel.visible = st.pulleyCount >= 2;
        topWheel2.visible = st.pulleyCount === 4;
        const topY = 3.18;
        const botY = crateY + (st.pulleyCount >= 2 ? 0.82 : 0.45);
        const span = Math.max(0.3, topY - botY);
        ropeStrands.forEach((strand, idx) => {
          strand.visible = idx < st.pulleyCount;
          strand.scale.y = span;
          strand.position.y = botY + span / 2;
        });

        // Pull handle moves downward cleanly on the right side as crate rises
        const handleY = 2.05 - st.hoistProgress * 1.25;
        pullHandle.position.y = handleY;
        const pullSpan = Math.max(0.3, topY - handleY);
        pullRope.scale.y = pullSpan / 1.8;
        pullRope.position.y = handleY + pullSpan / 2;
      }

      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(animId);
      disposeOrbit();
      rulerTex.dispose();
      renderer.dispose();
      if (container.contains(renderer.domElement)) container.removeChild(renderer.domElement);
    };
  }, []);

  const torqueRatioPct = Math.min(100, Math.round((effortTorque / Math.max(1, loadTorque + effortTorque)) * 100));

  return (
    <div className="relative w-full h-auto flex flex-col bg-slate-100 select-none">
      {/* 1. TOP MODE SWITCHER: LEVER vs PULLEY */}
      <div className="shrink-0 px-3 py-2 bg-white border-b border-slate-200 flex flex-wrap items-center justify-between gap-2 z-10">
        <div className="flex items-center gap-1.5 bg-slate-100 p-1 rounded-xl border border-slate-200">
          <button
            onClick={() => {
              sounds.playClick();
              setMachineMode("lever");
            }}
            className={`px-3 py-1 rounded-lg text-xs font-black transition-all cursor-pointer ${
              machineMode === "lever"
                ? "bg-slate-900 text-white shadow-xs"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            ⚖️ Class-1 Lever
          </button>
          <button
            onClick={() => {
              sounds.playClick();
              setMachineMode("pulley");
            }}
            className={`px-3 py-1 rounded-lg text-xs font-black transition-all cursor-pointer ${
              machineMode === "pulley"
                ? "bg-blue-600 text-white shadow-xs"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            🏗️ Pulley Hoist
          </button>
        </div>

        <div className="flex items-center gap-2 text-xs font-black">
          <span className="px-2.5 py-1 rounded-xl bg-blue-50 border border-blue-200 text-blue-800 font-mono">
            MA = {machineMode === "lever" ? `${mechAdvantage}×` : `${pulleyCount}×`}
          </span>
          <span className="px-2.5 py-1 rounded-xl bg-amber-50 border border-amber-200 text-amber-900">
            Load: {LOAD_KG} kg
          </span>
        </div>
      </div>

      {/* 2. SPACIOUS 3D VIEWPORT */}
      <div className="relative w-full h-[320px] sm:h-[380px] lg:h-[460px] xl:h-[500px] overflow-hidden">
        <div ref={mountRef} className="w-full h-full" />

        <div className="pointer-events-none absolute top-3 right-3 z-10 px-2.5 py-1 rounded-full bg-white/85 border border-white text-[10.5px] font-bold text-slate-600 flex items-center gap-1 shadow-2xs">
          <Move3d className="w-3 h-3 text-blue-600" />
          <span>Drag to Orbit 3D</span>
        </div>
      </div>

      {/* 3. LIVE TELEMETRY STRIP (Cleanly below 3D canvas — visible on all devices, zero overlap!) */}
      <div className="shrink-0 px-3 sm:px-4 py-2 bg-slate-50 border-t border-slate-200 flex flex-col gap-1.5">
        {machineMode === "lever" ? (
          <>
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <div className="flex flex-wrap items-center gap-2 font-mono text-[11px]">
                <span className="px-2 py-0.5 rounded-lg bg-slate-200/80 text-slate-800 font-bold">
                  Load Torque: {LOAD_KG}kg × {loadArmM}m = <strong>{loadTorque}</strong>
                </span>
                <span className="px-2 py-0.5 rounded-lg bg-amber-100 text-amber-900 font-bold">
                  Effort Torque: {effortKg}kg × {effortArmM}m = <strong>{effortTorque}</strong>
                </span>
              </div>
              <span
                className={`px-2.5 py-0.5 rounded-full text-[11px] font-black ${
                  isBalanced
                    ? "bg-sky-100 text-sky-900"
                    : isLifted
                    ? "bg-emerald-100 text-emerald-900"
                    : "bg-orange-100 text-orange-900"
                }`}
              >
                {isBalanced
                  ? "⚖️ Perfect Balance!"
                  : isLifted
                  ? `✅ 100kg Boulder Lifted with ${effortKg}kg!`
                  : "Move Fulcrum closer to Boulder or add Effort!"}
              </span>
            </div>
            <div className="w-full h-2 rounded-full bg-slate-300 overflow-hidden flex">
              <div
                className="h-full bg-amber-500 transition-all duration-300"
                style={{ width: `${torqueRatioPct}%` }}
              />
            </div>
          </>
        ) : (
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex flex-wrap items-center gap-2 font-mono text-[11px]">
              <span className="px-2 py-0.5 rounded-lg bg-blue-100 text-blue-900 font-bold">
                Pull Force Needed: <strong>{pulleyForceKg} kg</strong> (100 ÷ {pulleyCount})
              </span>
              <span className="px-2 py-0.5 rounded-lg bg-amber-100 text-amber-900 font-bold">
                Rope Pull Distance: <strong>{ropePullDistM.toFixed(1)} m</strong>
              </span>
            </div>
            <span className="px-2.5 py-0.5 rounded-full text-[11px] font-black bg-emerald-100 text-emerald-900">
              {isPulleyHoisted
                ? `✅ 100kg Crate Hoisted with only ${pulleyForceKg}kg of force!`
                : `More pulleys = less force, longer rope pull!`}
            </span>
          </div>
        )}
      </div>

      {/* 4. BOTTOM CONTROL DOCK */}
      <div className="shrink-0 px-3 sm:px-4 py-2.5 bg-white border-t border-slate-200 flex flex-wrap items-center justify-between gap-2 z-10">
        {machineMode === "lever" ? (
          <>
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <div className="flex items-center gap-2 bg-slate-100 px-3 py-1.5 rounded-xl border border-slate-200">
                <span className="font-bold text-slate-700">Fulcrum:</span>
                <input
                  type="range"
                  min={20}
                  max={70}
                  value={fulcrumPct}
                  onChange={(e) => setFulcrumPct(Number(e.target.value))}
                  className="w-24 accent-blue-600 cursor-pointer"
                />
                <strong className="font-mono text-blue-700 w-10 text-right">{loadArmM}m</strong>
              </div>

              <div className="flex items-center gap-2 bg-slate-100 px-3 py-1.5 rounded-xl border border-slate-200">
                <span className="font-bold text-slate-700">Effort:</span>
                <input
                  type="range"
                  min={10}
                  max={100}
                  step={5}
                  value={effortKg}
                  onChange={(e) => setEffortKg(Number(e.target.value))}
                  className="w-24 accent-amber-500 cursor-pointer"
                />
                <strong className="font-mono text-amber-700 w-12 text-right">{effortKg} kg</strong>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              <button
                onClick={() => {
                  sounds.playClick();
                  setFulcrumPct(50);
                  setEffortKg(100);
                }}
                className="px-2.5 py-1.5 rounded-xl text-xs font-bold bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200 cursor-pointer"
              >
                Balance 1:1
              </button>
              <button
                onClick={() => {
                  if (!isLifted) {
                    setFulcrumPct(22);
                    setEffortKg(35);
                  }
                  setTested(true);
                  sounds.playSuccess();
                  if (onStepComplete) onStepComplete();
                  if (onComplete) onComplete();
                }}
                className="px-4 py-1.5 rounded-xl text-xs font-black bg-blue-600 hover:bg-blue-700 text-white shadow-xs cursor-pointer flex items-center gap-1.5"
              >
                <Scale className="w-3.5 h-3.5" />
                <span>{isLifted && tested ? "Hoisted! ✅" : "Hoist 100kg Boulder!"}</span>
              </button>
            </div>
          </>
        ) : (
          <>
            <div className="flex flex-wrap items-center gap-1.5">
              {([1, 2, 4] as const).map((cnt) => (
                <button
                  key={cnt}
                  onClick={() => {
                    sounds.playClick();
                    setPulleyCount(cnt);
                    setIsPulleyHoisted(false);
                  }}
                  className={`px-3 py-1.5 rounded-xl text-xs font-black border cursor-pointer transition-all ${
                    pulleyCount === cnt
                      ? "bg-blue-600 text-white border-blue-600 shadow-xs"
                      : "bg-slate-100 hover:bg-slate-200 text-slate-700 border-slate-200"
                  }`}
                >
                  {cnt === 1 ? "1 Pulley (1×)" : cnt === 2 ? "2 Pulleys (2×)" : "4 Pulleys (4×)"}
                </button>
              ))}
            </div>

            <button
              onClick={() => {
                const next = !isPulleyHoisted;
                setIsPulleyHoisted(next);
                if (next) {
                  sounds.playSuccess();
                  if (onStepComplete) onStepComplete();
                  if (onComplete) onComplete();
                } else {
                  sounds.playClick();
                }
              }}
              className={`px-4 py-1.5 rounded-xl text-xs font-black text-white shadow-xs cursor-pointer flex items-center gap-1.5 transition-all ${
                isPulleyHoisted
                  ? "bg-emerald-600 hover:bg-emerald-700"
                  : "bg-blue-600 hover:bg-blue-700"
              }`}
            >
              <Scale className="w-3.5 h-3.5" />
              <span>{isPulleyHoisted ? "Lower 100kg Crate ↓" : `Pull Rope (${pulleyForceKg} kg) ↑`}</span>
            </button>
          </>
        )}
      </div>
    </div>
  );
};
