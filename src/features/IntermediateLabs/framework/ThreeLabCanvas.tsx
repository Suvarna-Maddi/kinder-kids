// framework/ThreeLabCanvas.tsx
// Reusable Three.js Physics Laboratory 3D Studio Viewport with soft shadows,
// ACES Filmic lighting, laboratory bench, smooth drag-orbit, wheel zoom, and reset controls.

import React, { useEffect, useRef } from "react";
import * as THREE from "three";
import { ZoomIn, ZoomOut, RotateCcw, Move } from "lucide-react";

export interface ThreeSceneHooks {
  /** Called once to construct the experiment's 3D apparatus inside `root`. Return an update callback called every animation frame. */
  buildScene: (
    scene: THREE.Scene,
    root: THREE.Group
  ) => (dt: number, elapsed: number) => void;
  initialCamera?: {
    azimuth?: number;
    elevation?: number;
    distance?: number;
    lookAtY?: number;
    lookAtX?: number;
  };
}

interface ThreeLabCanvasProps extends ThreeSceneHooks {
  badgeText: string;
  statusPill?: string;
  heightClass?: string;
}

export const ThreeLabCanvas: React.FC<ThreeLabCanvasProps> = ({
  buildScene,
  initialCamera,
  badgeText,
  statusPill,
  heightClass = "h-[310px] sm:h-[370px] lg:h-[410px]",
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const buildRef = useRef(buildScene);
  buildRef.current = buildScene;

  const initAz = initialCamera?.azimuth ?? 0.28;
  const initEl = initialCamera?.elevation ?? 0.24;
  const initDist = initialCamera?.distance ?? 9.2;
  const initLookX = initialCamera?.lookAtX ?? 0;
  const initLookY = initialCamera?.lookAtY ?? 0.4;

  const orbitRef = useRef({
    azimuth: initAz,
    elevation: initEl,
    distance: initDist,
    targetAzimuth: initAz,
    targetElevation: initEl,
    targetDistance: initDist,
    lookAtX: initLookX,
    lookAtY: initLookY,
    isDragging: false,
    lastX: 0,
    lastY: 0,
  });

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color("#0f172a");
    scene.fog = new THREE.Fog("#0f172a", 22, 42);

    const camera = new THREE.PerspectiveCamera(
      38,
      Math.max(1, container.clientWidth) / Math.max(1, container.clientHeight),
      0.1,
      100
    );

    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    container.appendChild(renderer.domElement);

    // Studio Physics Lab Lighting
    scene.add(new THREE.HemisphereLight(0xf1f5f9, 0x334155, 1.05));

    const key = new THREE.DirectionalLight(0xffffff, 1.75);
    key.position.set(6, 11, 8);
    key.castShadow = true;
    key.shadow.mapSize.set(1024, 1024);
    key.shadow.camera.near = 1;
    key.shadow.camera.far = 35;
    key.shadow.camera.left = -9;
    key.shadow.camera.right = 9;
    key.shadow.camera.top = 9;
    key.shadow.camera.bottom = -9;
    key.shadow.bias = -0.0005;
    scene.add(key);

    const fill = new THREE.DirectionalLight(0x93c5fd, 0.65);
    fill.position.set(-7, 4, 6);
    scene.add(fill);

    const rim = new THREE.DirectionalLight(0xfde68a, 0.4);
    rim.position.set(0, 6, -8);
    scene.add(rim);

    // Slate Lab Bench & Precision Grid
    const bench = new THREE.Mesh(
      new THREE.BoxGeometry(24, 0.4, 14),
      new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.78, metalness: 0.08 })
    );
    bench.position.set(0, -2.6, 0);
    bench.receiveShadow = true;
    scene.add(bench);

    const grid = new THREE.GridHelper(18, 22, 0x334155, 0x1e293b);
    grid.position.set(0, -2.39, 0);
    scene.add(grid);

    const root = new THREE.Group();
    scene.add(root);
    const onFrame = buildRef.current(scene, root);

    const domEl = renderer.domElement;
    const onPointerDown = (e: PointerEvent) => {
      orbitRef.current.isDragging = true;
      orbitRef.current.lastX = e.clientX;
      orbitRef.current.lastY = e.clientY;
      domEl.setPointerCapture(e.pointerId);
    };
    const onPointerMove = (e: PointerEvent) => {
      if (!orbitRef.current.isDragging) return;
      const dx = e.clientX - orbitRef.current.lastX;
      const dy = e.clientY - orbitRef.current.lastY;
      orbitRef.current.lastX = e.clientX;
      orbitRef.current.lastY = e.clientY;
      orbitRef.current.targetAzimuth = Math.max(
        -1.5,
        Math.min(1.5, orbitRef.current.targetAzimuth - dx * 0.0065)
      );
      orbitRef.current.targetElevation = Math.max(
        -0.25,
        Math.min(1.05, orbitRef.current.targetElevation + dy * 0.0065)
      );
    };
    const onPointerUp = (e: PointerEvent) => {
      orbitRef.current.isDragging = false;
      if (domEl.hasPointerCapture(e.pointerId)) domEl.releasePointerCapture(e.pointerId);
    };
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      orbitRef.current.targetDistance = Math.max(
        3.5,
        Math.min(18, orbitRef.current.targetDistance + e.deltaY * 0.005)
      );
    };

    domEl.addEventListener("pointerdown", onPointerDown);
    domEl.addEventListener("pointermove", onPointerMove);
    domEl.addEventListener("pointerup", onPointerUp);
    domEl.addEventListener("wheel", onWheel, { passive: false });

    const ro = new ResizeObserver(() => {
      if (!container) return;
      const w = Math.max(1, container.clientWidth);
      const h = Math.max(1, container.clientHeight);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    });
    ro.observe(container);

    let animId = 0;
    let lastTime = performance.now();
    let elapsed = 0;

    const animate = (now: number) => {
      animId = requestAnimationFrame(animate);
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;
      elapsed += dt;

      onFrame(dt, elapsed);

      const orb = orbitRef.current;
      orb.azimuth += (orb.targetAzimuth - orb.azimuth) * 0.14;
      orb.elevation += (orb.targetElevation - orb.elevation) * 0.14;
      orb.distance += (orb.targetDistance - orb.distance) * 0.14;

      camera.position.set(
        orb.lookAtX + orb.distance * Math.sin(orb.azimuth) * Math.cos(orb.elevation),
        orb.lookAtY + orb.distance * Math.sin(orb.elevation),
        orb.distance * Math.cos(orb.azimuth) * Math.cos(orb.elevation)
      );
      camera.lookAt(orb.lookAtX, orb.lookAtY, 0);
      renderer.render(scene, camera);
    };
    animId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(animId);
      ro.disconnect();
      domEl.removeEventListener("pointerdown", onPointerDown);
      domEl.removeEventListener("pointermove", onPointerMove);
      domEl.removeEventListener("pointerup", onPointerUp);
      domEl.removeEventListener("wheel", onWheel);
      renderer.dispose();
      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div className={`relative w-full ${heightClass} rounded-2xl overflow-hidden bg-slate-950 border border-slate-800 shadow-sm select-none`}>
      <div ref={containerRef} className="w-full h-full cursor-grab active:cursor-grabbing" />

      <div className="absolute top-3 left-3 flex flex-wrap items-center gap-1.5 pointer-events-none">
        <span className="px-2.5 py-1 rounded-lg bg-slate-900/85 backdrop-blur-md border border-slate-700 text-[11px] font-black text-sky-300 uppercase tracking-wide">
          {badgeText}
        </span>
        {statusPill && (
          <span className="px-2.5 py-1 rounded-lg bg-emerald-500/90 text-white text-[11px] font-black shadow-xs">
            {statusPill}
          </span>
        )}
      </div>

      <div className="absolute bottom-3 left-3 hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-900/75 backdrop-blur-md border border-slate-700/80 text-[11px] text-slate-300 pointer-events-none">
        <Move className="w-3 h-3 text-sky-400" />
        <span>Drag to orbit 3D apparatus • Scroll to zoom</span>
      </div>

      <div className="absolute bottom-3 right-3 flex items-center gap-1.5">
        <button
          type="button"
          onClick={() => {
            orbitRef.current.targetDistance = Math.max(3.5, orbitRef.current.targetDistance - 1.3);
          }}
          className="p-1.5 rounded-lg bg-slate-900/85 hover:bg-slate-800 text-slate-200 border border-slate-700 cursor-pointer"
          aria-label="Zoom in"
        >
          <ZoomIn className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={() => {
            orbitRef.current.targetDistance = Math.min(18, orbitRef.current.targetDistance + 1.3);
          }}
          className="p-1.5 rounded-lg bg-slate-900/85 hover:bg-slate-800 text-slate-200 border border-slate-700 cursor-pointer"
          aria-label="Zoom out"
        >
          <ZoomOut className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={() => {
            orbitRef.current.targetAzimuth = initAz;
            orbitRef.current.targetElevation = initEl;
            orbitRef.current.targetDistance = initDist;
          }}
          className="p-1.5 rounded-lg bg-slate-900/85 hover:bg-slate-800 text-slate-200 border border-slate-700 cursor-pointer"
          aria-label="Reset camera"
        >
          <RotateCcw className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
