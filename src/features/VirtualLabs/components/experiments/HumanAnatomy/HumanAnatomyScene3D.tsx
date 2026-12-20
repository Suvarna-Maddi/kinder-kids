import React, { useEffect, useImperativeHandle, useRef, forwardRef, useState } from "react";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/examples/jsm/libs/meshopt_decoder.module.js";
import { ANATOMY_BY_KEY, type AnatomySex } from "open-anatomy-3d";
import gsap from "gsap";
import { OrganId, ORGAN_SYSTEMS, SystemId } from "./humanAnatomyData";

export interface HumanAnatomySceneHandle {
  setCameraPreset: (preset: "front" | "back" | "side" | "reset") => void;
  nudgeOrbit: (dYaw: number, dPitch: number) => void;
  zoomBy: (delta: number) => void;
}

interface HumanAnatomyScene3DProps {
  mode: "external" | "internal";
  sex?: AnatomySex;
  selectedOrgan: OrganId | null;
  activeSystem: SystemId;
  showAllOrgans: boolean;
  isolatedOrgan: boolean;
  onSelectOrgan: (id: OrganId) => void;
}

// Explicit mapping from open-anatomy-3d glTF node keys to our OrganId
const NODE_KEY_TO_ORGAN: Record<string, OrganId> = {
  brain: "brain",
  cerebellum: "brain",
  brainstem: "brain",
  pituitary: "brain",
  spinal_cord: "spinalCord",
  cranial_nerves: "spinalCord",
  heart: "heart",
  lung_l: "lungs",
  lung_r: "lungs",
  trachea: "lungs",
  bronchi: "lungs",
  larynx: "lungs",
  liver: "liver",
  gallbladder: "liver",
  stomach: "stomach",
  esophagus: "stomach",
  pancreas: "pancreas",
  spleen: "spleen",
  kidney_l: "kidneys",
  kidney_r: "kidneys",
  ureter_l: "kidneys",
  ureter_r: "kidneys",
  adrenal_l: "kidneys",
  adrenal_r: "kidneys",
  small_intestine: "smallIntestine",
  colon: "largeIntestine",
  appendix: "largeIntestine",
  bladder: "bladder",
};

const HIDDEN_KIDS_KEYS = new Set([
  "reproductive",
  "prostate",
  "uterus",
  "vagina",
  "ovary_l",
  "ovary_r",
  "fallopian_tubes",
  "breast_l",
  "breast_r",
]);

interface TrackedMesh {
  mesh: THREE.Mesh;
  key: string;
  system: string; // 'skin' | 'skeleton' | 'muscles' | 'organs' | 'vessels' | 'nerves'
  organId?: OrganId;
  baseMat: THREE.MeshStandardMaterial;
}

export const HumanAnatomyScene3D = forwardRef<HumanAnatomySceneHandle, HumanAnatomyScene3DProps>(
  ({ mode, sex = "male", selectedOrgan, activeSystem, showAllOrgans, isolatedOrgan, onSelectOrgan }, ref) => {
    const mountRef = useRef<HTMLDivElement>(null);
    const [loadProgress, setLoadProgress] = useState<number>(0);
    const [loadError, setLoadError] = useState<string | null>(null);

    const propsRef = useRef({ mode, selectedOrgan, activeSystem, showAllOrgans, isolatedOrgan, onSelectOrgan });
    propsRef.current = { mode, selectedOrgan, activeSystem, showAllOrgans, isolatedOrgan, onSelectOrgan };

    const ctrlRef = useRef<{
      orbit: { yaw: number; pitch: number; dist: number; target: THREE.Vector3 };
      tracked: TrackedMesh[];
      rootGroup: THREE.Group | null;
      underwearGroup: THREE.Group | null;
    }>({
      orbit: { yaw: 0, pitch: 0.06, dist: 2.35, target: new THREE.Vector3(0, 0.9, 0) },
      tracked: [],
      rootGroup: null,
      underwearGroup: null,
    });

    const applyVisibility = () => {
      const { mode: m, selectedOrgan: sel, activeSystem: sys, showAllOrgans: showAll, isolatedOrgan: iso } = propsRef.current;
      const sysInfo = ORGAN_SYSTEMS.find((s) => s.id === sys);
      const sysOrgans = new Set(sysInfo ? sysInfo.organs : []);

      if (ctrlRef.current.underwearGroup) {
        ctrlRef.current.underwearGroup.visible = m === "external";
      }

      ctrlRef.current.tracked.forEach(({ mesh, key, system, organId, baseMat }) => {
        if (HIDDEN_KIDS_KEYS.has(key)) {
          mesh.visible = false;
          return;
        }
        if (m === "external") {
          // External mode: intact human skin ONLY (hide skeleton, muscles, organs, vessels, nerves)
          mesh.visible = system === "skin";
          baseMat.transparent = false;
          baseMat.opacity = 1;
          baseMat.depthWrite = true;
          baseMat.emissiveIntensity = 0;
          return;
        }

        // Internal mode: hide skin & muscles; show organs, nerves, vessels, and subtle skeleton if skeletal system selected
        if (system === "skin") {
          mesh.visible = false;
          return;
        }
        if (system === "muscles") {
          mesh.visible = sys === "muscular";
          baseMat.transparent = true;
          baseMat.opacity = 0.75;
          baseMat.depthWrite = true;
          return;
        }
        if (system === "skeleton") {
          mesh.visible = sys === "skeletal" || (!iso && sys === "all");
          baseMat.transparent = true;
          baseMat.opacity = sys === "skeletal" ? 0.95 : 0.24;
          baseMat.depthWrite = sys === "skeletal";
          return;
        }

        // Organs, nerves, vessels — preserve original anatomical colors, highlight with cyan/amber
        const isSelected = Boolean(sel && organId === sel);
        const inSystem =
          sys === "all" ||
          (organId ? sysOrgans.has(organId) : false) ||
          (sys === "circulatory" && system === "vessels") ||
          (sys === "nervous" && system === "nerves");

        const visible = showAll && (!iso || !sel || isSelected);
        mesh.visible = visible;

        const dim = (Boolean(sel) && !isSelected) || (sys !== "all" && !inSystem);
        baseMat.transparent = dim;
        baseMat.opacity = dim ? 0.25 : 1;
        baseMat.depthWrite = !dim;
        if (isSelected) {
          baseMat.emissive.set("#dc2626");
          baseMat.emissiveIntensity = 0.32;
        } else if (sys !== "all" && inSystem) {
          baseMat.emissive.set("#dc2626");
          baseMat.emissiveIntensity = 0.2;
        } else {
          baseMat.emissiveIntensity = 0;
        }
      });
    };

    useImperativeHandle(ref, () => ({
      setCameraPreset(preset) {
        const { orbit } = ctrlRef.current;
        const map = {
          front: { yaw: 0, pitch: 0.06, dist: 2.35, target: [0, 0.9, 0] },
          back: { yaw: Math.PI, pitch: 0.06, dist: 2.35, target: [0, 0.9, 0] },
          side: { yaw: Math.PI / 2, pitch: 0.06, dist: 2.35, target: [0, 0.9, 0] },
          reset: { yaw: 0, pitch: 0.06, dist: 2.35, target: [0, 0.9, 0] },
        }[preset];
        gsap.to(orbit, { yaw: map.yaw, pitch: map.pitch, dist: map.dist, duration: 0.65, ease: "power2.out" });
        gsap.to(orbit.target, { x: map.target[0], y: map.target[1], z: map.target[2], duration: 0.65, ease: "power2.out" });
      },
      nudgeOrbit(dYaw, dPitch) {
        const { orbit } = ctrlRef.current;
        gsap.to(orbit, {
          yaw: orbit.yaw + dYaw,
          pitch: Math.max(-0.45, Math.min(0.65, orbit.pitch + dPitch)),
          duration: 0.35,
          ease: "power2.out",
        });
      },
      zoomBy(delta) {
        const { orbit } = ctrlRef.current;
        gsap.to(orbit, {
          dist: Math.max(0.55, Math.min(3.8, orbit.dist + delta)),
          duration: 0.35,
          ease: "power2.out",
        });
      },
    }));

    // Update visibility & highlighting whenever mode / selection / system changes
    useEffect(() => {
      applyVisibility();
    }, [mode, selectedOrgan, activeSystem, showAllOrgans, isolatedOrgan]);

    // Smooth camera focus on selected organ mesh's actual world bounding box
    useEffect(() => {
      if (!selectedOrgan || mode === "external") return;
      const matches = ctrlRef.current.tracked.filter((t) => t.organId === selectedOrgan && t.mesh.visible);
      if (matches.length === 0) return;

      const box = new THREE.Box3();
      matches.forEach((t) => box.expandByObject(t.mesh));
      const center = new THREE.Vector3();
      const size = new THREE.Vector3();
      box.getCenter(center);
      box.getSize(size);
      const maxDim = Math.max(size.x, size.y, size.z, 0.14);
      const targetDist = Math.max(0.65, Math.min(1.6, maxDim * 3.2));

      gsap.to(ctrlRef.current.orbit.target, {
        x: center.x,
        y: center.y,
        z: center.z,
        duration: 0.7,
        ease: "power2.out",
      });
      gsap.to(ctrlRef.current.orbit, {
        dist: targetDist,
        duration: 0.7,
        ease: "power2.out",
      });
    }, [selectedOrgan, mode]);

    useEffect(() => {
      const container = mountRef.current;
      if (!container) return;

      const w = container.clientWidth || 720;
      const h = container.clientHeight || 520;

      const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
      renderer.setSize(w, h);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      renderer.shadowMap.enabled = true;
      renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.05;
      container.appendChild(renderer.domElement);

      const scene = new THREE.Scene();
      scene.background = new THREE.Color(0xdce7f3);

      const pmrem = new THREE.PMREMGenerator(renderer);
      const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
      scene.environment = envTex;

      const camera = new THREE.PerspectiveCamera(40, w / h, 0.05, 50);

      scene.add(new THREE.HemisphereLight(0xffffff, 0xcbd5e1, 0.9));
      const key = new THREE.DirectionalLight(0xffffff, 1.3);
      key.position.set(2.5, 4.2, 3.2);
      key.castShadow = true;
      scene.add(key);

      const rim = new THREE.DirectionalLight(0x93c5fd, 0.5);
      rim.position.set(-2.5, 2.2, -2.5);
      scene.add(rim);

      const floor = new THREE.Mesh(
        new THREE.CircleGeometry(2.5, 48),
        new THREE.MeshStandardMaterial({ color: 0xcbd9ea, roughness: 0.85 })
      );
      floor.rotation.x = -Math.PI / 2;
      floor.receiveShadow = true;
      scene.add(floor);

      const rootGroup = new THREE.Group();
      scene.add(rootGroup);
      ctrlRef.current.rootGroup = rootGroup;

      // Seamless fitted slate-navy athletic shorts for External mode (hidden in Internal mode)
      const underwearGroup = new THREE.Group();
      const briefMat = new THREE.MeshStandardMaterial({
        color: 0x1e293b,
        roughness: 0.65,
        metalness: 0.04,
        side: THREE.DoubleSide,
      });
      const bandMat = new THREE.MeshStandardMaterial({
        color: 0x38bdf8,
        roughness: 0.5,
        metalness: 0.05,
        side: THREE.DoubleSide,
      });
      const band = new THREE.Mesh(new THREE.CylinderGeometry(0.184, 0.188, 0.038, 36), bandMat);
      band.scale.set(1.12, 1, 0.94);
      band.position.set(0, 0.945, 0.01);
      const brief = new THREE.Mesh(new THREE.CylinderGeometry(0.188, 0.192, 0.23, 36), briefMat);
      brief.scale.set(1.12, 1, 0.96);
      brief.position.set(0, 0.83, 0.01);
      // Solid seamless pelvis/crotch bridge so there are zero holes or gaps between waist and thighs
      const crotchBridge = new THREE.Mesh(new THREE.SphereGeometry(0.155, 28, 20), briefMat);
      crotchBridge.scale.set(1.14, 0.78, 1.05);
      crotchBridge.position.set(0, 0.74, 0.014);
      // Elliptical thigh sleeves (deeper in Z) so front quadriceps & back hamstrings never poke through
      const thighL = new THREE.Mesh(new THREE.CylinderGeometry(0.118, 0.098, 0.28, 28), briefMat);
      thighL.scale.set(1.05, 1, 1.38);
      thighL.position.set(-0.092, 0.675, 0.018);
      const thighR = thighL.clone();
      thighR.position.x = 0.092;
      underwearGroup.add(band, brief, crotchBridge, thighL, thighR);
      underwearGroup.visible = propsRef.current.mode === "external";
      rootGroup.add(underwearGroup);
      ctrlRef.current.underwearGroup = underwearGroup;

      // Load real open-anatomy-3d GLB (Meshopt compressed)
      const loader = new GLTFLoader();
      loader.setMeshoptDecoder(MeshoptDecoder);

      const modelPath = sex === "female" ? "/models/anatomy/anatomy-female.glb" : "/models/anatomy/anatomy-male.glb";
      setLoadProgress(10);
      setLoadError(null);

      let disposed = false;
      loader.load(
        modelPath,
        (gltf) => {
          if (disposed) return;
          const model = gltf.scene;

          // Normalize full body to 1.72m standing on y=0, preserving ALL internal relative transforms
          const box = new THREE.Box3().setFromObject(model);
          const size = new THREE.Vector3();
          const center = new THREE.Vector3();
          box.getSize(size);
          box.getCenter(center);
          const scale = 1.72 / (size.y || 1);
          model.scale.setScalar(scale);
          model.position.set(-center.x * scale, -box.min.y * scale, -center.z * scale);
          model.updateMatrixWorld(true);

          const tracked: TrackedMesh[] = [];
          model.traverse((obj) => {
            if (!(obj instanceof THREE.Mesh)) return;
            // Find the nearest ancestor (or self) whose name is in ANATOMY_BY_KEY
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
            const organId = matchedKey ? NODE_KEY_TO_ORGAN[matchedKey] : undefined;

            const clonedMat = (
              obj.material instanceof THREE.MeshStandardMaterial
                ? obj.material.clone()
                : new THREE.MeshStandardMaterial({ color: meta?.color || "#cbd5e1", roughness: 0.45 })
            ) as THREE.MeshStandardMaterial;

            if (system === "skin") {
              clonedMat.color = new THREE.Color("#e8b89a");
              clonedMat.map = null;
              clonedMat.vertexColors = false;
              clonedMat.roughness = 0.55;
              clonedMat.metalness = 0.02;
              clonedMat.side = THREE.DoubleSide;
              clonedMat.needsUpdate = true;
              // Flatten anterior pelvic vertices & measure exact waist/hip bounds to auto-fit underwear
              const posAttr = obj.geometry?.attributes?.position;
              if (posAttr) {
                obj.updateWorldMatrix(true, false);
                const worldMat = obj.matrixWorld;
                const invMat = worldMat.clone().invert();
                const v = new THREE.Vector3();
                let minX = Infinity, maxX = -Infinity, minZ = Infinity, maxZ = -Infinity;
                for (let i = 0; i < posAttr.count; i++) {
                  v.fromBufferAttribute(posAttr, i).applyMatrix4(worldMat);
                  if (v.y > 0.70 && v.y < 0.94 && Math.abs(v.x) < 0.085 && v.z > 0.015) {
                    v.z = 0.015;
                    v.applyMatrix4(invMat);
                    posAttr.setXYZ(i, v.x, v.y, v.z);
                    v.fromBufferAttribute(posAttr, i).applyMatrix4(worldMat);
                  }
                  if (v.y > 0.78 && v.y < 0.96 && Math.abs(v.x) < 0.175) {
                    if (v.x < minX) minX = v.x;
                    if (v.x > maxX) maxX = v.x;
                    if (v.z < minZ) minZ = v.z;
                    if (v.z > maxZ) maxZ = v.z;
                  }
                }
                posAttr.needsUpdate = true;
                if (ctrlRef.current.underwearGroup && isFinite(minX) && isFinite(minZ)) {
                  const rx = ((maxX - minX) / 2) * 1.04;
                  const rz = ((maxZ - minZ) / 2) * 1.04;
                  const cx = (minX + maxX) / 2;
                  const cz = (minZ + maxZ) / 2;
                  ctrlRef.current.underwearGroup.position.set(cx, 0, cz);
                  ctrlRef.current.underwearGroup.scale.set(rx / 0.185, 1, rz / 0.155);
                }
              }
            } else if (meta?.color) {
              clonedMat.color = new THREE.Color(meta.color);
              clonedMat.roughness = 0.42;
              clonedMat.metalness = 0.05;
              clonedMat.emissive = new THREE.Color("#dc2626");
              clonedMat.emissiveIntensity = 0;
            }
            obj.material = clonedMat;
            obj.castShadow = true;
            obj.receiveShadow = true;
            if (organId) obj.userData.organId = organId;

            tracked.push({ mesh: obj, key: matchedKey || obj.name, system, organId, baseMat: clonedMat });
          });

          ctrlRef.current.tracked = tracked;
          rootGroup.add(model);
          setLoadProgress(100);
          applyVisibility();
        },
        (evt) => {
          if (evt.total > 0) setLoadProgress(Math.min(99, Math.round((evt.loaded / evt.total) * 100)));
        },
        (err) => {
          if (!disposed) setLoadError(err instanceof Error ? err.message : "Failed to load 3D anatomy model");
        }
      );

      // Orbit & Raycast Selection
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
        ctrlRef.current.orbit.yaw -= dx * 0.008;
        ctrlRef.current.orbit.pitch = Math.max(-0.45, Math.min(0.65, ctrlRef.current.orbit.pitch + dy * 0.005));
      };
      const onUp = (e: PointerEvent) => {
        dragging = false;
        dom.style.cursor = "grab";
        if (moved || propsRef.current.mode === "external") return;
        const rect = dom.getBoundingClientRect();
        pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
        raycaster.setFromCamera(pointer, camera);
        const visibleOrgans = ctrlRef.current.tracked
          .filter((t) => t.mesh.visible && t.organId)
          .map((t) => t.mesh);
        const hits = raycaster.intersectObjects(visibleOrgans, false);
        if (hits.length > 0) {
          const oid = hits[0].object.userData.organId as OrganId | undefined;
          if (oid) propsRef.current.onSelectOrgan(oid);
        }
      };
      const onWheel = (e: WheelEvent) => {
        e.preventDefault();
        ctrlRef.current.orbit.dist = Math.max(0.55, Math.min(3.8, ctrlRef.current.orbit.dist + e.deltaY * 0.0012));
      };
      const handleResize = () => {
        const nw = container.clientWidth || 720;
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

      let raf = 0;
      const animate = () => {
        raf = requestAnimationFrame(animate);
        const { yaw, pitch, dist, target } = ctrlRef.current.orbit;
        camera.position.set(
          target.x + dist * Math.sin(yaw) * Math.cos(pitch),
          target.y + dist * Math.sin(pitch),
          target.z + dist * Math.cos(yaw) * Math.cos(pitch)
        );
        camera.lookAt(target);
        renderer.render(scene, camera);
      };
      animate();

      return () => {
        disposed = true;
        cancelAnimationFrame(raf);
        dom.removeEventListener("pointerdown", onDown);
        window.removeEventListener("pointermove", onMove);
        window.removeEventListener("pointerup", onUp);
        dom.removeEventListener("wheel", onWheel);
        ro.disconnect();
        ctrlRef.current.tracked.forEach((t) => t.baseMat.dispose());
        ctrlRef.current.tracked = [];
        pmrem.dispose();
        envTex.dispose();
        renderer.dispose();
        if (dom.parentNode === container) container.removeChild(dom);
      };
    }, [sex]);

    return (
      <div className="relative w-full h-full">
        <div ref={mountRef} className="w-full h-full touch-none" />
        {loadProgress < 100 && !loadError && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#f0f7ff]/85 backdrop-blur-sm z-20 gap-2">
            <div className="w-9 h-9 border-4 border-sky-600 border-t-transparent rounded-full animate-spin" />
            <span className="text-xs font-bold text-sky-900">
              Loading Open-Anatomy 3D Model ({loadProgress}%)...
            </span>
          </div>
        )}
        {loadError && (
          <div className="absolute inset-0 flex items-center justify-center bg-rose-50/90 z-20 p-4 text-xs font-bold text-rose-700">
            {loadError}
          </div>
        )}
      </div>
    );
  }
);
