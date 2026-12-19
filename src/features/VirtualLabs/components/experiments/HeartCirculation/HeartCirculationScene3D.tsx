import React, { useEffect, useRef } from "react";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { DRACOLoader } from "three/examples/jsm/loaders/DRACOLoader.js";
import { HeartStructureId } from "./heartCirculationData";
import { evaluateCardiovascularState } from "./cardiovascularEngine";

export interface HeartSceneProps {
  viewMode: "pumping" | "circulation" | "gasExchange";
  isPlaying: boolean;
  bpm: number; // 30..140
  slowMotion: boolean;
  stepPhase: number | null; // 0..3 when in Step-by-Step mode, null for continuous
  selectedId: HeartStructureId | null;
  showBloodFlow: boolean;
  showChambers: boolean;
  showValves: boolean;
  showLungs: boolean;
  showCompleteCirculation: boolean;
  onSelectStructure: (id: HeartStructureId) => void;
  onPhaseChange: (phaseIndex: number) => void;
}

export const HeartCirculationScene3D: React.FC<HeartSceneProps> = (props) => {
  const mountRef = useRef<HTMLDivElement>(null);
  const propsRef = useRef(props);
  propsRef.current = props;

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const w = container.clientWidth || 760;
    const h = container.clientHeight || 520;

    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
    renderer.setSize(w, h);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0xf8fafc);

    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;

    const camera = new THREE.PerspectiveCamera(40, w / h, 0.1, 60);
    const orbit = { yaw: 0, pitch: 0.08, dist: 5.6 };

    scene.add(new THREE.HemisphereLight(0xffffff, 0xcbd5e1, 0.9));
    const key = new THREE.DirectionalLight(0xffffff, 1.25);
    key.position.set(4, 6, 6);
    key.castShadow = true;
    scene.add(key);

    const root = new THREE.Group();
    scene.add(root);

    // Helper for PBR tissue materials
    const makeMat = (hex: number, opacity = 0.92, roughness = 0.34) =>
      new THREE.MeshPhysicalMaterial({
        color: hex,
        emissive: hex,
        emissiveIntensity: 0.06,
        roughness,
        metalness: 0.05,
        clearcoat: 0.35,
        clearcoatRoughness: 0.25,
        transparent: opacity < 1,
        opacity,
      });

    const structureMeshes: Partial<Record<HeartStructureId, THREE.Object3D>> = {};
    const tag = (id: HeartStructureId, obj: THREE.Object3D) => {
      obj.traverse((c) => {
        c.userData.structureId = id;
      });
      structureMeshes[id] = obj;
      return obj;
    };

    // --- 1. REAL ANATOMICAL 3D HEART MODELS (Cutaway + External + Lungs) ---
    const heartModelRoot = new THREE.Group();
    root.add(heartModelRoot);

    const cutawayHeartRoot = new THREE.Group();
    root.add(cutawayHeartRoot);

    const dracoLoader = new DRACOLoader();
    dracoLoader.setDecoderPath("https://www.gstatic.com/draco/versioned/decoders/1.5.7/");
    const gltfLoader = new GLTFLoader();
    gltfLoader.setDRACOLoader(dracoLoader);

    // Load sectioned cutaway heart (3dassets.dev 38953) for Heart Pumping view
    gltfLoader.load("/models/anatomy/heart-cutaway.glb", (gltf) => {
      const m = gltf.scene;
      const box = new THREE.Box3().setFromObject(m);
      const size = new THREE.Vector3();
      const center = new THREE.Vector3();
      box.getSize(size);
      box.getCenter(center);
      const maxDim = Math.max(size.x, size.y, size.z) || 1;
      const s = 3.2 / maxDim;
      m.scale.setScalar(s);
      m.position.set(-center.x * s, -center.y * s, -center.z * s);
      m.traverse((c) => {
        if (c instanceof THREE.Mesh) {
          c.castShadow = true;
          c.receiveShadow = true;
          c.userData.structureId = "leftVentricle";
        }
      });
      cutawayHeartRoot.add(m);
    });

    let loadedHeart: THREE.Object3D | null = null;
    gltfLoader.load("/models/anatomy/heart-organ.glb", (gltf) => {
      loadedHeart = gltf.scene;
      const box = new THREE.Box3().setFromObject(loadedHeart);
      const size = new THREE.Vector3();
      const center = new THREE.Vector3();
      box.getSize(size);
      box.getCenter(center);

      const maxDim = Math.max(size.x, size.y, size.z) || 1;
      const scale = 2.6 / maxDim;
      loadedHeart.scale.setScalar(scale);
      loadedHeart.position.set(-center.x * scale, -center.y * scale, -center.z * scale);
      loadedHeart.traverse((child) => {
        if (child instanceof THREE.Mesh) {
          child.castShadow = true;
          child.receiveShadow = true;
          child.userData.structureId = "leftVentricle";
        }
      });
      heartModelRoot.add(loadedHeart);
    });

    // Load real anatomical lungs GLB (shown when Lungs toggle is active)
    const realLungsRoot = new THREE.Group();
    realLungsRoot.visible = false;
    root.add(realLungsRoot);
    gltfLoader.load("/models/anatomy/lung.glb", (gltf) => {
      const lm = gltf.scene;
      const box = new THREE.Box3().setFromObject(lm);
      const size = new THREE.Vector3();
      const center = new THREE.Vector3();
      box.getSize(size);
      box.getCenter(center);
      const maxDim = Math.max(size.x, size.y, size.z) || 1;
      const s = 4.2 / maxDim;
      lm.scale.setScalar(s);
      lm.position.set(-center.x * s, -center.y * s + 0.15, -center.z * s - 0.55);
      lm.traverse((c) => {
        if (c instanceof THREE.Mesh && c.material instanceof THREE.MeshStandardMaterial) {
          c.material = c.material.clone();
          c.material.transparent = true;
          c.material.opacity = 0.45;
          c.material.depthWrite = false;
        }
      });
      realLungsRoot.add(lm);
    });

    // Keep chambersGroup hidden (replaced by real GLB anatomical heart)
    const chambersGroup = new THREE.Group();
    chambersGroup.visible = false;
    root.add(chambersGroup);

    // Note: Anatomical Right is viewer's Left (-x); Anatomical Left is viewer's Right (+x)
    const rightAtrium = tag(
      "rightAtrium",
      new THREE.Mesh(new THREE.SphereGeometry(0.46, 26, 22), makeMat(0x3b82f6, 0.82))
    );
    rightAtrium.position.set(-0.52, 0.56, 0.05);
    rightAtrium.scale.set(0.95, 1.05, 0.85);

    const leftAtrium = tag(
      "leftAtrium",
      new THREE.Mesh(new THREE.SphereGeometry(0.44, 26, 22), makeMat(0xef4444, 0.82))
    );
    leftAtrium.position.set(0.5, 0.58, 0.02);
    leftAtrium.scale.set(0.95, 1.0, 0.85);

    const rightVentricle = tag(
      "rightVentricle",
      new THREE.Mesh(new THREE.SphereGeometry(0.58, 28, 24), makeMat(0x2563eb, 0.85))
    );
    rightVentricle.position.set(-0.42, -0.38, 0.08);
    rightVentricle.scale.set(0.9, 1.25, 0.82);

    const leftVentricle = tag(
      "leftVentricle",
      new THREE.Mesh(new THREE.SphereGeometry(0.64, 28, 24), makeMat(0xdc2626, 0.88))
    );
    leftVentricle.position.set(0.42, -0.44, 0.05);
    leftVentricle.scale.set(0.95, 1.32, 0.88);

    const septum = tag(
      "septum",
      new THREE.Mesh(new THREE.BoxGeometry(0.16, 1.45, 0.55), makeMat(0x991b1b, 0.95, 0.45))
    );
    septum.position.set(0, -0.22, 0.06);

    chambersGroup.add(rightAtrium, leftAtrium, rightVentricle, leftVentricle, septum);

    // --- 2. FOUR ANIMATED HEART VALVES ---
    const valvesGroup = new THREE.Group();
    root.add(valvesGroup);

    const buildValve = (id: HeartStructureId, pos: [number, number, number], hex: number) => {
      const g = new THREE.Group();
      g.position.set(...pos);
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.028, 10, 24), makeMat(0xf8fafc, 1, 0.3));
      ring.rotation.x = Math.PI / 2;
      const leaflet = new THREE.Mesh(new THREE.CircleGeometry(0.135, 20), makeMat(hex, 0.95, 0.3));
      leaflet.rotation.x = Math.PI / 2;
      g.add(ring, leaflet);
      tag(id, g);
      return { group: g, leaflet };
    };

    const tricuspid = buildValve("tricuspidValve", [-0.46, 0.14, 0.12], 0x93c5fd);
    const mitral = buildValve("mitralValve", [0.44, 0.14, 0.12], 0xfca5a5);
    const pulmonaryValve = buildValve("pulmonaryValve", [-0.18, 0.44, 0.25], 0x60a5fa);
    const aorticValve = buildValve("aorticValve", [0.16, 0.46, 0.2], 0xf87171);

    valvesGroup.add(tricuspid.group, mitral.group, pulmonaryValve.group, aorticValve.group);

    // --- 3. MAJOR BLOOD VESSELS (TubeGeometry along CatmullRomCurve3) ---
    const makeVessel = (id: HeartStructureId, pts: [number, number, number][], radius: number, hex: number) => {
      const curve = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)));
      const mesh = new THREE.Mesh(new THREE.TubeGeometry(curve, 36, radius, 16, false), makeMat(hex, 0.78, 0.3));
      tag(id, mesh);
      root.add(mesh);
      return { curve, mesh };
    };

    const svc = makeVessel("superiorVenaCava", [[-0.62, 1.8, 0], [-0.6, 1.15, 0.02], [-0.55, 0.72, 0.05]], 0.14, 0x2563eb);
    const ivc = makeVessel("inferiorVenaCava", [[-0.65, -1.65, -0.05], [-0.6, -0.8, 0], [-0.55, 0.25, 0.02]], 0.15, 0x1d4ed8);
    const pulmArt = makeVessel("pulmonaryArtery", [[-0.22, 0.2, 0.22], [-0.12, 1.05, 0.22], [-1.35, 1.25, 0.05]], 0.13, 0x3b82f6);
    const pulmVeins = makeVessel("pulmonaryVeins", [[1.45, 0.85, 0.02], [0.95, 0.72, 0.04], [0.58, 0.62, 0.04]], 0.12, 0xef4444);
    const aorta = makeVessel(
      "aorta",
      [[0.18, 0.35, 0.15], [0.22, 1.35, 0.12], [0.65, 1.65, 0.0], [1.1, 1.15, -0.15], [0.95, -1.45, -0.2]],
      0.16,
      0xdc2626
    );

    // Hide oversized plastic tube vessels — real heart-organ.glb includes anatomical vessels
    [svc.mesh, ivc.mesh, pulmArt.mesh, pulmVeins.mesh, aorta.mesh].forEach((m) => {
      m.visible = false;
    });
    const lungsGroup = new THREE.Group();
    const lungMat = makeMat(0xfda4af, 0.42, 0.5);
    const lungL = new THREE.Mesh(new THREE.SphereGeometry(0.68, 22, 18), lungMat);
    lungL.scale.set(0.75, 1.35, 0.65);
    lungL.position.set(-1.75, 0.85, -0.15);
    const lungR = lungL.clone();
    lungR.position.set(1.75, 0.85, -0.15);
    lungsGroup.add(lungL, lungR);
    root.add(lungsGroup);

    // Complete circulation pathways for blood particles
    const pulmonaryPath = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.6, 1.65, 0),
      new THREE.Vector3(-0.52, 0.56, 0.08), // Right Atrium
      new THREE.Vector3(-0.42, -0.35, 0.12), // Right Ventricle
      new THREE.Vector3(-0.15, 0.95, 0.22), // Pulmonary Artery
      new THREE.Vector3(-1.55, 1.05, 0.0), // Left Lung (oxygenation!)
      new THREE.Vector3(1.55, 0.9, 0.0), // Right Lung
      new THREE.Vector3(0.55, 0.6, 0.06), // Left Atrium
    ]);

    const systemicPath = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.5, 0.58, 0.06), // Left Atrium
      new THREE.Vector3(0.42, -0.42, 0.1), // Left Ventricle
      new THREE.Vector3(0.22, 1.32, 0.12), // Ascending Aorta
      new THREE.Vector3(0.95, 1.25, -0.1), // Aortic Arch
      new THREE.Vector3(0.95, -1.35, -0.15), // Systemic Body Tissues
      new THREE.Vector3(-0.62, -1.35, -0.05), // Inferior Vena Cava return
      new THREE.Vector3(-0.55, 0.45, 0.04), // Right Atrium
    ]);

    // Removed unaligned floating particles & estimated curves (pulmParticles/sysParticles/pulmGuide/sysGuide)
    const flowGroup = new THREE.Group();
    flowGroup.visible = false;
    root.add(flowGroup);

    // --- Orbit & Raycast Selection ---
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let dragging = false;
    let moved = false;
    let lx = 0;
    let ly = 0;

    const dom = renderer.domElement;
    dom.style.cursor = "grab";

    const onDown = (e: PointerEvent) => {
      dragging = true;
      moved = false;
      lx = e.clientX;
      ly = e.clientY;
      dom.style.cursor = "grabbing";
    };
    const onMove = (e: PointerEvent) => {
      if (!dragging) return;
      const dx = e.clientX - lx;
      const dy = e.clientY - ly;
      if (Math.abs(dx) > 3 || Math.abs(dy) > 3) moved = true;
      lx = e.clientX;
      ly = e.clientY;
      orbit.yaw -= dx * 0.007;
      orbit.pitch = Math.max(-0.5, Math.min(0.6, orbit.pitch + dy * 0.005));
    };
    const onUp = (e: PointerEvent) => {
      dragging = false;
      dom.style.cursor = "grab";
      if (moved) return;
      const rect = dom.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(Object.values(structureMeshes) as THREE.Object3D[], true);
      if (hits.length > 0) {
        const sid = hits[0].object.userData.structureId as HeartStructureId | undefined;
        if (sid) propsRef.current.onSelectStructure(sid);
      }
    };
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      orbit.dist = Math.max(2.8, Math.min(9.5, orbit.dist + e.deltaY * 0.004));
    };
    const handleResize = () => {
      const nw = container.clientWidth || 760;
      const nh = container.clientHeight || 520;
      camera.aspect = nw / nh;
      camera.updateProjectionMatrix();
      renderer.setSize(nw, nh);
    };

    dom.addEventListener("pointerdown", onDown);
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    dom.addEventListener("wheel", onWheel, { passive: false });
    const ro = new ResizeObserver(handleResize);
    ro.observe(container);

    // --- Cardiac Cycle Animation Loop ---
    let cycleT = 0; // 0..1 continuous cardiac cycle
    let lastPhase = -1;
    const clock = new THREE.Clock();
    let raf = 0;

    const blueColor = new THREE.Color(0x2563eb);
    const redColor = new THREE.Color(0xef4444);

    const animate = () => {
      raf = requestAnimationFrame(animate);
      const dt = Math.min(clock.getDelta(), 0.05);
      const p = propsRef.current;

      // Visibility based on active learning viewMode
      const isPumping = p.viewMode === "pumping";
      const isCirc = p.viewMode === "circulation";
      cutawayHeartRoot.visible = isPumping;
      heartModelRoot.visible = isCirc;
      valvesGroup.visible = false;
      lungsGroup.visible = false;
      realLungsRoot.visible = isCirc && p.showLungs;
      flowGroup.visible = false;

      // Highlight selected structure
      (Object.entries(structureMeshes) as [HeartStructureId, THREE.Object3D][]).forEach(([id, obj]) => {
        const isSel = p.selectedId === id;
        obj.traverse((c) => {
          if (c instanceof THREE.Mesh && c.material instanceof THREE.MeshPhysicalMaterial) {
            c.material.emissiveIntensity = isSel ? 0.5 : 0.06;
          }
        });
      });

      // Advance cardiac cycle
      if (p.stepPhase !== null) {
        cycleT = p.stepPhase * 0.25 + 0.12;
      } else if (p.isPlaying) {
        const speedMult = p.slowMotion ? 0.35 : 1.0;
        const beatsPerSec = (p.bpm / 60) * speedMult;
        cycleT = (cycleT + dt * beatsPerSec) % 1;
      }

      const phaseIdx = Math.min(3, Math.floor(cycleT * 4));
      if (phaseIdx !== lastPhase) {
        lastPhase = phaseIdx;
        p.onPhaseChange(phaseIdx);
      }

      // Realistic Wiggers-driven cardiac pumping (volume-coupled squeeze + subtle systolic twist)
      const phys = evaluateCardiovascularState(cycleT * (60 / Math.max(30, p.bpm)), p.bpm);
      const volNorm = (phys.vLV - 50) / 70; // 0 (ejected) .. 1 (full)
      const sx = 0.91 + 0.09 * volNorm;
      const sy = 0.94 + 0.06 * volNorm;
      const sz = 0.91 + 0.09 * volNorm;
      const twistY = (1 - volNorm) * 0.09; // natural systolic apical twist
      const targetScale = new THREE.Vector3(sx, sy, sz);
      heartModelRoot.scale.lerp(targetScale, 0.3);
      cutawayHeartRoot.scale.lerp(targetScale, 0.3);
      heartModelRoot.rotation.y = THREE.MathUtils.lerp(heartModelRoot.rotation.y, twistY, 0.25);
      cutawayHeartRoot.rotation.y = THREE.MathUtils.lerp(cutawayHeartRoot.rotation.y, twistY, 0.25);

      // Valve opening / closing
      const avOpen = phaseIdx === 0 || phaseIdx === 1;
      const slOpen = phaseIdx === 2;
      tricuspid.leaflet.scale.setScalar(avOpen ? 0.25 : 1.0);
      mitral.leaflet.scale.setScalar(avOpen ? 0.25 : 1.0);
      pulmonaryValve.leaflet.scale.setScalar(slOpen ? 0.25 : 1.0);
      aorticValve.leaflet.scale.setScalar(slOpen ? 0.25 : 1.0);

      // Floating unaligned particle animation removed — requires cutaway/rigged heart GLB with vessel centerlines
      void pulmonaryPath;
      void systemicPath;
      void blueColor;
      void redColor;

      // Keep unused vessel refs referenced cleanly
      void svc;
      void ivc;
      void pulmArt;
      void pulmVeins;
      void aorta;

      // Update camera
      camera.position.set(
        orbit.dist * Math.sin(orbit.yaw) * Math.cos(orbit.pitch),
        orbit.dist * Math.sin(orbit.pitch) + 0.2,
        orbit.dist * Math.cos(orbit.yaw) * Math.cos(orbit.pitch)
      );
      camera.lookAt(0, 0.15, 0);

      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(raf);
      dom.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      dom.removeEventListener("wheel", onWheel);
      ro.disconnect();
      dracoLoader.dispose();
      pmrem.dispose();
      envTex.dispose();
      renderer.dispose();
      if (dom.parentNode === container) container.removeChild(dom);
    };
  }, []);

  return <div ref={mountRef} className="w-full h-full touch-none" />;
};
