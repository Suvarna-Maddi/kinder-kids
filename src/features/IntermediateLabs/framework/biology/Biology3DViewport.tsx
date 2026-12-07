// framework/biology/Biology3DViewport.tsx
// Realistic Three.js / WebGL Biology Laboratory 3D Studio Viewport with PBR lighting,
// procedural granite lab bench, Daylight/Darkroom modes, smooth camera presets,
// touch/mouse orbit + zoom, live projected 3D hotspot pins, AND direct Three.js Raycaster
// interaction so students click and perform actions directly on 3D instruments and specimens!

import React, { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import {
  ZoomIn,
  ZoomOut,
  RotateCcw,
  Sun,
  Moon,
  Tag,
  Camera,
  Move,
  MousePointerClick,
} from "lucide-react";
import { BiologyCameraPreset, BiologyHotspot3D } from "./biologyTypes";
import { createLabBenchTexture } from "./biologyMeshes";

export interface Interactive3DMetadata {
  id: string;
  label: string;
  actionHint: string;
  onClick: (hitPoint: THREE.Vector3) => void;
}

/** Helper to tag any 3D mesh or group as directly clickable & hoverable inside Biology3DViewport */
export function makeInteractive3D(obj: THREE.Object3D, meta: Interactive3DMetadata): void {
  obj.userData.interactive = meta;
}

export interface BiologySceneBuilder {
  /** Builds the realistic 3D biological apparatus inside `root`. Return a per-frame animation update callback. */
  buildScene: (
    scene: THREE.Scene,
    root: THREE.Group
  ) => (dt: number, elapsed: number) => void;
  /** Optional dynamic position resolver for hotspots mounted on moving 3D parts. */
  resolveHotspotWorldPos?: (hotspotId: string, fallback: [number, number, number]) => [number, number, number];
}

interface Biology3DViewportProps extends BiologySceneBuilder {
  badgeText: string;
  statusPill?: string;
  heightClass?: string;
  hotspots?: BiologyHotspot3D[];
  selectedHotspotId?: string | null;
  onSelectHotspot?: (hotspot: BiologyHotspot3D) => void;
  showHotspotsDefault?: boolean;
  quizBlindLabels?: boolean;
  cameraPresets?: BiologyCameraPreset[];
  activePresetId?: string;
  initialCamera?: {
    azimuth?: number;
    elevation?: number;
    distance?: number;
    lookAt?: [number, number, number];
  };
}

interface ProjectedPin {
  id: string;
  label: string;
  shortLabel: string;
  category: BiologyHotspot3D["category"];
  x: number;
  y: number;
  visible: boolean;
}

function findInteractiveAncestor(obj: THREE.Object3D | null): {
  root: THREE.Object3D;
  meta: Interactive3DMetadata;
} | null {
  let cur: THREE.Object3D | null = obj;
  while (cur) {
    if (cur.userData && cur.userData.interactive) {
      return { root: cur, meta: cur.userData.interactive as Interactive3DMetadata };
    }
    cur = cur.parent;
  }
  return null;
}

export const Biology3DViewport: React.FC<Biology3DViewportProps> = ({
  buildScene,
  resolveHotspotWorldPos,
  badgeText,
  statusPill,
  heightClass = "h-[390px] sm:h-[450px] lg:h-[510px]",
  hotspots = [],
  selectedHotspotId = null,
  onSelectHotspot,
  showHotspotsDefault = true,
  quizBlindLabels = false,
  cameraPresets = [],
  initialCamera,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const buildRef = useRef(buildScene);
  buildRef.current = buildScene;

  const hotspotsRef = useRef(hotspots);
  hotspotsRef.current = hotspots;

  const resolverRef = useRef(resolveHotspotWorldPos);
  resolverRef.current = resolveHotspotWorldPos;

  const [lightingMode, setLightingMode] = useState<"daylight" | "darkroom">("daylight");
  const [showHotspots, setShowHotspots] = useState<boolean>(showHotspotsDefault);
  const [activePreset, setActivePreset] = useState<string>(cameraPresets[0]?.id ?? "overview");
  const [projectedPins, setProjectedPins] = useState<ProjectedPin[]>([]);
  const [hoverTip, setHoverTip] = useState<{
    label: string;
    actionHint: string;
    x: number;
    y: number;
  } | null>(null);
  const [actionToast, setActionToast] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const initAz = initialCamera?.azimuth ?? 0.52;
  const initEl = initialCamera?.elevation ?? 0.28;
  const initDist = initialCamera?.distance ?? 8.2;
  const initLook = initialCamera?.lookAt ?? [0, 1.5, 0];

  const orbitRef = useRef({
    azimuth: initAz,
    elevation: initEl,
    distance: initDist,
    lookAt: new THREE.Vector3(initLook[0], initLook[1], initLook[2]),
    targetAzimuth: initAz,
    targetElevation: initEl,
    targetDistance: initDist,
    targetLookAt: new THREE.Vector3(initLook[0], initLook[1], initLook[2]),
    isDragging: false,
    downX: 0,
    downY: 0,
    movedDistance: 0,
    lastX: 0,
    lastY: 0,
  });

  const sceneRefs = useRef<{
    scene: THREE.Scene | null;
    benchMat: THREE.MeshStandardMaterial | null;
    hemi: THREE.HemisphereLight | null;
    key: THREE.DirectionalLight | null;
    fill: THREE.DirectionalLight | null;
    backWallMat: THREE.MeshStandardMaterial | null;
  }>({
    scene: null,
    benchMat: null,
    hemi: null,
    key: null,
    fill: null,
    backWallMat: null,
  });

  useEffect(() => {
    const { scene, benchMat, hemi, key, fill, backWallMat } = sceneRefs.current;
    if (!scene || !benchMat || !hemi || !key || !fill || !backWallMat) return;
    if (lightingMode === "daylight") {
      scene.background = new THREE.Color("#dbeafe");
      scene.fog = new THREE.Fog("#dbeafe", 20, 42);
      hemi.intensity = 1.15;
      key.intensity = 1.95;
      fill.intensity = 0.75;
      backWallMat.color.set("#e2e8f0");
    } else {
      scene.background = new THREE.Color("#0b1120");
      scene.fog = new THREE.Fog("#0b1120", 18, 40);
      hemi.intensity = 0.55;
      key.intensity = 1.35;
      fill.intensity = 0.5;
      backWallMat.color.set("#111827");
    }
    const oldTex = benchMat.map;
    benchMat.map = createLabBenchTexture(lightingMode);
    benchMat.needsUpdate = true;
    oldTex?.dispose();
  }, [lightingMode]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color("#dbeafe");
    scene.fog = new THREE.Fog("#dbeafe", 20, 42);

    const camera = new THREE.PerspectiveCamera(
      36,
      Math.max(1, container.clientWidth) / Math.max(1, container.clientHeight),
      0.1,
      100
    );

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      powerPreference: "high-performance",
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    container.appendChild(renderer.domElement);

    // 3-Point + Hemisphere Biology Lab Lighting
    const hemi = new THREE.HemisphereLight(0xffffff, 0x64748b, 1.15);
    scene.add(hemi);

    const key = new THREE.DirectionalLight(0xfffbeb, 1.95);
    key.position.set(6.5, 12, 8.5);
    key.castShadow = true;
    key.shadow.mapSize.set(2048, 2048);
    key.shadow.camera.near = 1;
    key.shadow.camera.far = 36;
    key.shadow.camera.left = -8;
    key.shadow.camera.right = 8;
    key.shadow.camera.top = 8;
    key.shadow.camera.bottom = -8;
    key.shadow.bias = -0.0004;
    scene.add(key);

    const fill = new THREE.DirectionalLight(0xbae6fd, 0.75);
    fill.position.set(-7, 5, 6);
    scene.add(fill);

    const rim = new THREE.DirectionalLight(0xfef3c7, 0.55);
    rim.position.set(0, 7, -9);
    scene.add(rim);

    // Granite Laboratory Table (y = 0)
    const benchTex = createLabBenchTexture("daylight");
    const benchMat = new THREE.MeshStandardMaterial({
      map: benchTex,
      roughness: 0.42,
      metalness: 0.08,
    });
    const benchTop = new THREE.Mesh(new THREE.BoxGeometry(22, 0.45, 13), benchMat);
    benchTop.position.set(0, -0.225, 0);
    benchTop.receiveShadow = true;
    scene.add(benchTop);

    const benchEdge = new THREE.Mesh(
      new THREE.BoxGeometry(22.02, 0.14, 0.12),
      new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.5, metalness: 0.25 })
    );
    benchEdge.position.set(0, -0.07, 6.5);
    scene.add(benchEdge);

    const backWallMat = new THREE.MeshStandardMaterial({
      color: 0xe2e8f0,
      roughness: 0.9,
      metalness: 0.02,
    });
    const backWall = new THREE.Mesh(new THREE.PlaneGeometry(34, 16), backWallMat);
    backWall.position.set(0, 7.2, -6.4);
    backWall.receiveShadow = true;
    scene.add(backWall);

    const backsplash = new THREE.Mesh(
      new THREE.BoxGeometry(22, 0.45, 0.12),
      new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.35, metalness: 0.65 })
    );
    backsplash.position.set(0, 0.22, -6.34);
    scene.add(backsplash);

    sceneRefs.current = { scene, benchMat, hemi, key, fill, backWallMat };

    const root = new THREE.Group();
    scene.add(root);
    const updateExperiment = buildRef.current(scene, root);

    // Three.js Raycaster for direct clicking & hovering on 3D lab objects!
    const raycaster = new THREE.Raycaster();
    const pointerNdc = new THREE.Vector2();
    let hoveredRoot: THREE.Object3D | null = null;
    const savedEmissives = new Map<THREE.Material, THREE.Color>();

    const clearHoverGlow = () => {
      savedEmissives.forEach((origColor, mat) => {
        if ("emissive" in mat) {
          (mat as THREE.MeshStandardMaterial).emissive.copy(origColor);
        }
      });
      savedEmissives.clear();
      hoveredRoot = null;
    };

    const applyHoverGlow = (targetRoot: THREE.Object3D) => {
      if (hoveredRoot === targetRoot) return;
      clearHoverGlow();
      hoveredRoot = targetRoot;
      targetRoot.traverse((child) => {
        if (child instanceof THREE.Mesh && child.material) {
          const mats = Array.isArray(child.material) ? child.material : [child.material];
          mats.forEach((m) => {
            if ("emissive" in m && !savedEmissives.has(m)) {
              const std = m as THREE.MeshStandardMaterial;
              savedEmissives.set(m, std.emissive.clone());
              std.emissive.setHex(0x10b981).multiplyScalar(0.35);
            }
          });
        }
      });
    };

    const raycastAt = (clientX: number, clientY: number) => {
      const rect = renderer.domElement.getBoundingClientRect();
      const localX = clientX - rect.left;
      const localY = clientY - rect.top;
      pointerNdc.x = (localX / Math.max(1, rect.width)) * 2 - 1;
      pointerNdc.y = -(localY / Math.max(1, rect.height)) * 2 + 1;
      raycaster.setFromCamera(pointerNdc, camera);
      const hits = raycaster.intersectObjects(root.children, true);
      for (const hit of hits) {
        if (!hit.object.visible) continue;
        const found = findInteractiveAncestor(hit.object);
        if (found) {
          return { ...found, point: hit.point, localX, localY };
        }
      }
      return null;
    };

    const dom = renderer.domElement;

    const onPointerDown = (e: PointerEvent) => {
      orbitRef.current.isDragging = true;
      orbitRef.current.downX = e.clientX;
      orbitRef.current.downY = e.clientY;
      orbitRef.current.lastX = e.clientX;
      orbitRef.current.lastY = e.clientY;
      orbitRef.current.movedDistance = 0;
      dom.setPointerCapture(e.pointerId);
    };

    const onPointerMove = (e: PointerEvent) => {
      if (orbitRef.current.isDragging) {
        const dx = e.clientX - orbitRef.current.lastX;
        const dy = e.clientY - orbitRef.current.lastY;
        orbitRef.current.movedDistance += Math.hypot(dx, dy);
        orbitRef.current.lastX = e.clientX;
        orbitRef.current.lastY = e.clientY;
        if (orbitRef.current.movedDistance > 4) {
          orbitRef.current.targetAzimuth -= dx * 0.0075;
          orbitRef.current.targetElevation = Math.max(
            0.04,
            Math.min(1.36, orbitRef.current.targetElevation + dy * 0.0065)
          );
        }
        return;
      }

      // Hover raycast for interactive 3D objects
      const hit = raycastAt(e.clientX, e.clientY);
      if (hit) {
        dom.style.cursor = "pointer";
        applyHoverGlow(hit.root);
        setHoverTip({
          label: hit.meta.label,
          actionHint: hit.meta.actionHint,
          x: hit.localX,
          y: hit.localY,
        });
      } else {
        dom.style.cursor = "grab";
        if (hoveredRoot) clearHoverGlow();
        setHoverTip((prev) => (prev ? null : prev));
      }
    };

    const onPointerUp = (e: PointerEvent) => {
      const wasClick = orbitRef.current.isDragging && orbitRef.current.movedDistance <= 6;
      orbitRef.current.isDragging = false;
      if (dom.hasPointerCapture(e.pointerId)) {
        dom.releasePointerCapture(e.pointerId);
      }

      if (wasClick) {
        const hit = raycastAt(e.clientX, e.clientY);
        if (hit) {
          hit.meta.onClick(hit.point);
          setActionToast(`${hit.meta.label}: ${hit.meta.actionHint}`);
          if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
          toastTimerRef.current = window.setTimeout(() => setActionToast(null), 2400);
        }
      }
    };

    const onPointerLeave = () => {
      if (hoveredRoot) clearHoverGlow();
      setHoverTip(null);
    };

    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      orbitRef.current.targetDistance = Math.max(
        3.2,
        Math.min(15.5, orbitRef.current.targetDistance + e.deltaY * 0.005)
      );
    };

    dom.addEventListener("pointerdown", onPointerDown);
    dom.addEventListener("pointermove", onPointerMove);
    dom.addEventListener("pointerup", onPointerUp);
    dom.addEventListener("pointercancel", onPointerUp);
    dom.addEventListener("pointerleave", onPointerLeave);
    dom.addEventListener("wheel", onWheel, { passive: false });

    const onResize = () => {
      if (!container) return;
      const w = Math.max(1, container.clientWidth);
      const h = Math.max(1, container.clientHeight);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    const ro = new ResizeObserver(onResize);
    ro.observe(container);

    let rafId = 0;
    let lastTime = performance.now();
    let frameCount = 0;
    const tempVec = new THREE.Vector3();

    const animate = (now: number) => {
      rafId = requestAnimationFrame(animate);
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      const elapsed = now / 1000;

      const o = orbitRef.current;
      o.azimuth += (o.targetAzimuth - o.azimuth) * 0.11;
      o.elevation += (o.targetElevation - o.elevation) * 0.11;
      o.distance += (o.targetDistance - o.distance) * 0.11;
      o.lookAt.lerp(o.targetLookAt, 0.11);

      camera.position.set(
        o.lookAt.x + o.distance * Math.cos(o.elevation) * Math.sin(o.azimuth),
        o.lookAt.y + o.distance * Math.sin(o.elevation),
        o.lookAt.z + o.distance * Math.cos(o.elevation) * Math.cos(o.azimuth)
      );
      camera.lookAt(o.lookAt);

      updateExperiment(dt, elapsed);
      renderer.render(scene, camera);

      frameCount++;
      if (frameCount % 2 === 0 && hotspotsRef.current.length > 0 && container) {
        const w = container.clientWidth;
        const h = container.clientHeight;
        const pins: ProjectedPin[] = hotspotsRef.current.map((hs) => {
          const pos = resolverRef.current
            ? resolverRef.current(hs.id, hs.position)
            : hs.position;
          tempVec.set(pos[0], pos[1], pos[2]);
          tempVec.project(camera);
          const visible = tempVec.z < 1 && tempVec.z > -1;
          return {
            id: hs.id,
            label: hs.label,
            shortLabel: hs.shortLabel || hs.label,
            category: hs.category,
            x: (tempVec.x * 0.5 + 0.5) * w,
            y: (-tempVec.y * 0.5 + 0.5) * h,
            visible,
          };
        });
        setProjectedPins(pins);
      }
    };

    rafId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafId);
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
      clearHoverGlow();
      ro.disconnect();
      dom.removeEventListener("pointerdown", onPointerDown);
      dom.removeEventListener("pointermove", onPointerMove);
      dom.removeEventListener("pointerup", onPointerUp);
      dom.removeEventListener("pointercancel", onPointerUp);
      dom.removeEventListener("pointerleave", onPointerLeave);
      dom.removeEventListener("wheel", onWheel);
      benchMat.map?.dispose();
      renderer.dispose();
      if (dom.parentNode === container) container.removeChild(dom);
    };
  }, []);

  const applyCameraPreset = (preset: BiologyCameraPreset) => {
    setActivePreset(preset.id);
    orbitRef.current.targetAzimuth = preset.azimuth;
    orbitRef.current.targetElevation = preset.elevation;
    orbitRef.current.targetDistance = preset.distance;
    orbitRef.current.targetLookAt.set(preset.lookAt[0], preset.lookAt[1], preset.lookAt[2]);
  };

  const resetCamera = () => {
    setActivePreset(cameraPresets[0]?.id ?? "overview");
    orbitRef.current.targetAzimuth = initAz;
    orbitRef.current.targetElevation = initEl;
    orbitRef.current.targetDistance = initDist;
    orbitRef.current.targetLookAt.set(initLook[0], initLook[1], initLook[2]);
  };

  const zoom = (delta: number) => {
    orbitRef.current.targetDistance = Math.max(
      3.2,
      Math.min(15.5, orbitRef.current.targetDistance + delta)
    );
  };

  const getPinStyle = (category: BiologyHotspot3D["category"], selected: boolean) => {
    if (selected) {
      return "bg-emerald-600 text-white border-white ring-4 ring-emerald-400/50 scale-110 z-30";
    }
    switch (category) {
      case "optical":
        return "bg-indigo-600/95 text-white border-white/90 hover:bg-indigo-700 z-20";
      case "mechanical":
        return "bg-slate-900/90 text-white border-white/80 hover:bg-slate-800 z-20";
      case "cellular":
      case "anatomical":
        return "bg-emerald-700/95 text-white border-white/90 hover:bg-emerald-800 z-20";
      default:
        return "bg-amber-600/95 text-white border-white/90 hover:bg-amber-700 z-20";
    }
  };

  return (
    <div
      className={`relative w-full ${heightClass} rounded-2xl overflow-hidden border border-slate-300/90 shadow-md select-none bg-slate-900`}
    >
      <div ref={containerRef} className="w-full h-full cursor-grab active:cursor-grabbing" />

      {/* Floating 3D Hover Action Tooltip */}
      {hoverTip && (
        <div
          style={{
            left: `${Math.min(Math.max(hoverTip.x + 14, 12), 420)}px`,
            top: `${Math.max(hoverTip.y - 44, 48)}px`,
          }}
          className="absolute z-40 pointer-events-none px-3 py-1.5 rounded-xl bg-slate-950/92 backdrop-blur-md border border-emerald-400/60 text-white shadow-xl max-w-[260px]"
        >
          <div className="text-[11px] font-black text-emerald-300 flex items-center gap-1">
            <MousePointerClick className="w-3 h-3 shrink-0" />
            <span className="truncate">{hoverTip.label}</span>
          </div>
          <div className="text-[10px] text-slate-200 leading-snug">{hoverTip.actionHint}</div>
        </div>
      )}

      {/* Direct 3D Action Confirmation Toast */}
      {actionToast && (
        <div className="absolute top-12 left-1/2 -translate-x-1/2 z-40 pointer-events-none px-3.5 py-1.5 rounded-full bg-emerald-600/95 text-white text-[11px] font-black shadow-lg border border-emerald-300/60 whitespace-nowrap">
          ✓ {actionToast}
        </div>
      )}

      {/* Projected Interactive 3D Hotspots */}
      {showHotspots &&
        projectedPins.map((pin, idx) => {
          if (!pin.visible) return null;
          const hs = hotspots.find((h) => h.id === pin.id);
          if (!hs) return null;
          const isSelected = selectedHotspotId === pin.id;
          return (
            <button
              key={pin.id}
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onSelectHotspot?.(hs);
                if (hs.focusCamera) {
                  applyCameraPreset(hs.focusCamera);
                }
              }}
              style={{
                left: `${pin.x}px`,
                top: `${pin.y}px`,
                transform: "translate(-50%, -50%)",
              }}
              className={`absolute px-2 py-0.5 rounded-full border text-[10px] font-extrabold shadow-md transition-transform cursor-pointer flex items-center gap-1 whitespace-nowrap ${getPinStyle(
                pin.category,
                isSelected
              )}`}
              title={quizBlindLabels ? `Pin #${idx + 1} — Click to identify` : hs.label}
            >
              <span className="w-4 h-4 rounded-full bg-white/20 text-[9px] font-black flex items-center justify-center">
                {idx + 1}
              </span>
              {!quizBlindLabels && <span>{pin.shortLabel}</span>}
            </button>
          );
        })}

      {/* Top Left Lab Badge & Live Status */}
      <div className="absolute top-3 left-3 flex flex-wrap items-center gap-1.5 pointer-events-none z-20 max-w-[75%]">
        <span className="px-2.5 py-1 rounded-lg bg-slate-900/85 backdrop-blur-md border border-white/15 text-[10.5px] font-extrabold text-emerald-300 tracking-wide shadow-sm">
          {badgeText}
        </span>
        {statusPill && (
          <span className="px-2.5 py-1 rounded-lg bg-white/90 backdrop-blur-md border border-slate-200 text-[10.5px] font-bold text-slate-800 shadow-sm">
            {statusPill}
          </span>
        )}
      </div>

      {/* Top Right Lighting, Labels & Zoom Controls */}
      <div className="absolute top-3 right-3 flex items-center gap-1.5 z-20">
        {hotspots.length > 0 && (
          <button
            type="button"
            onClick={() => setShowHotspots((v) => !v)}
            className={`px-2.5 py-1.5 rounded-lg border text-[11px] font-bold flex items-center gap-1 cursor-pointer transition-colors shadow-sm ${
              showHotspots
                ? "bg-emerald-600 text-white border-emerald-500"
                : "bg-slate-900/80 text-slate-200 border-white/15 hover:bg-slate-800"
            }`}
            title="Toggle 3D Part Labels"
          >
            <Tag className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">{showHotspots ? "Labels On" : "Labels Off"}</span>
          </button>
        )}

        <button
          type="button"
          onClick={() => setLightingMode((m) => (m === "daylight" ? "darkroom" : "daylight"))}
          className="p-1.5 rounded-lg bg-slate-900/80 hover:bg-slate-800 text-amber-200 border border-white/15 cursor-pointer shadow-sm"
          title={lightingMode === "daylight" ? "Switch to Optical Darkroom Lighting" : "Switch to Daylight Lab Lighting"}
        >
          {lightingMode === "daylight" ? <Moon className="w-3.5 h-3.5" /> : <Sun className="w-3.5 h-3.5" />}
        </button>

        <button
          type="button"
          onClick={() => zoom(-1.2)}
          className="p-1.5 rounded-lg bg-slate-900/80 hover:bg-slate-800 text-white border border-white/15 cursor-pointer shadow-sm"
          title="Zoom In"
        >
          <ZoomIn className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          onClick={() => zoom(1.2)}
          className="p-1.5 rounded-lg bg-slate-900/80 hover:bg-slate-800 text-white border border-white/15 cursor-pointer shadow-sm"
          title="Zoom Out"
        >
          <ZoomOut className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          onClick={resetCamera}
          className="p-1.5 rounded-lg bg-slate-900/80 hover:bg-slate-800 text-white border border-white/15 cursor-pointer shadow-sm"
          title="Reset 3D View"
        >
          <RotateCcw className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Bottom Camera Presets & Direct-Click Hint */}
      <div className="absolute bottom-3 left-3 right-3 flex flex-wrap items-center justify-between gap-2 z-20 pointer-events-none">
        {cameraPresets.length > 0 ? (
          <div className="flex flex-wrap items-center gap-1 pointer-events-auto bg-slate-900/75 backdrop-blur-md p-1 rounded-xl border border-white/15">
            <Camera className="w-3.5 h-3.5 text-slate-300 ml-1.5 mr-0.5" />
            {cameraPresets.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => applyCameraPreset(p)}
                className={`px-2 py-1 rounded-lg text-[10.5px] font-bold cursor-pointer transition-colors ${
                  activePreset === p.id
                    ? "bg-emerald-500 text-white"
                    : "text-slate-200 hover:bg-white/10"
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>
        ) : (
          <div />
        )}

        <div className="hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-900/80 backdrop-blur-md border border-emerald-400/30 text-[10px] font-bold text-emerald-200">
          <MousePointerClick className="w-3 h-3 text-emerald-400" />
          <span>Click 3D apparatus directly to perform actions • Drag to rotate</span>
          <Move className="w-3 h-3 text-slate-400 ml-0.5" />
        </div>
      </div>
    </div>
  );
};
