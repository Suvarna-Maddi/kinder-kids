import React, { useEffect, useRef } from "react";
import * as THREE from "three";
import { LabCategory } from "../types";
import { LABORATORIES } from "../data/labsData";

interface LabEnvironment3DProps {
  labCategory: LabCategory;
}

export const LabEnvironment3D: React.FC<LabEnvironment3DProps> = ({ labCategory }) => {
  const mountRef = useRef<HTMLDivElement>(null);
  const labData = LABORATORIES.find((l) => l.id === labCategory) || LABORATORIES[0];

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const scene = new THREE.Scene();
    scene.background = null;

    const camera = new THREE.PerspectiveCamera(50, container.clientWidth / container.clientHeight, 0.1, 100);
    camera.position.set(0, 3.5, 9);
    camera.lookAt(0, 1.8, 0);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    container.appendChild(renderer.domElement);

    // --- Dynamic Lab Lighting ---
    const ambientLight = new THREE.AmbientLight(0xfffbeb, 1.6);
    scene.add(ambientLight);

    const accentLight = new THREE.PointLight(new THREE.Color(labData.accentColor), 2.5, 25);
    accentLight.position.set(0, 6, 2);
    scene.add(accentLight);

    const rimLight = new THREE.DirectionalLight(0xffffff, 1.5);
    rimLight.position.set(-6, 8, -4);
    scene.add(rimLight);

    // --- Laboratory Scenery Group ---
    const sceneryGroup = new THREE.Group();
    scene.add(sceneryGroup);

    // Lab Workbench / Floor (Clean White Shiny Laboratory Table)
    const tableGeo = new THREE.BoxGeometry(14, 0.6, 7);
    const tableMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      metalness: 0.1,
      roughness: 0.15,
    });
    const table = new THREE.Mesh(tableGeo, tableMat);
    table.position.set(0, -0.3, 0);
    sceneryGroup.add(table);

    // Ambient floating particles specific to lab theme
    const pCount = 200;
    const pGeo = new THREE.BufferGeometry();
    const pPos = new Float32Array(pCount * 3);
    for (let i = 0; i < pCount; i++) {
      pPos[i * 3] = (Math.random() - 0.5) * 16;
      pPos[i * 3 + 1] = Math.random() * 8;
      pPos[i * 3 + 2] = (Math.random() - 0.5) * 10;
    }
    pGeo.setAttribute("position", new THREE.BufferAttribute(pPos, 3));
    const pMat = new THREE.PointsMaterial({
      size: 0.08,
      color: new THREE.Color(labData.accentColor),
      transparent: true,
      opacity: 0.6,
    });
    const pField = new THREE.Points(pGeo, pMat);
    scene.add(pField);

    // --- Category Specific 3D Atmosphere ---
    const animatedProps: { mesh: THREE.Object3D; update: (t: number) => void }[] = [];

    if (labCategory === "chemistry") {
      // Beakers & Flasks on back shelf
      for (let i = -3; i <= 3; i += 1.5) {
        const flaskGeo = new THREE.CylinderGeometry(0.15, 0.45, 1.0, 16);
        const flaskMat = new THREE.MeshPhysicalMaterial({
          color: i % 2 === 0 ? 0xa855f7 : 0x06b6d4,
          transparent: true,
          opacity: 0.7,
          roughness: 0.1,
          transmission: 0.9,
          thickness: 0.5,
        });
        const flask = new THREE.Mesh(flaskGeo, flaskMat);
        flask.position.set(i * 1.6, 0.5, -2.5);
        sceneryGroup.add(flask);
      }
    } else if (labCategory === "physics") {
      // Floating magnetic ring and pendulum
      const pendulum = new THREE.Mesh(
        new THREE.SphereGeometry(0.4, 16, 16),
        new THREE.MeshStandardMaterial({ color: 0x38bdf8, metalness: 0.9, roughness: 0.1 })
      );
      pendulum.position.set(4, 3, -1);
      sceneryGroup.add(pendulum);
      animatedProps.push({
        mesh: pendulum,
        update: (t) => {
          pendulum.position.x = 4 + Math.sin(t * 2) * 1.5;
        },
      });
    } else if (labCategory === "biology") {
      // Leaf foliage / Bio tubes
      for (let i = 0; i < 5; i++) {
        const plant = new THREE.Mesh(
          new THREE.ConeGeometry(0.3, 1.2, 8),
          new THREE.MeshStandardMaterial({ color: 0x10b981, roughness: 0.6 })
        );
        plant.position.set(-4 + i * 2, 0.6, -2.8);
        sceneryGroup.add(plant);
      }
    } else if (labCategory === "space") {
      // Distant glowing planets in background
      const planet = new THREE.Mesh(
        new THREE.SphereGeometry(1.2, 32, 32),
        new THREE.MeshStandardMaterial({ color: 0x6366f1, roughness: 0.5 })
      );
      planet.position.set(5, 4, -4);
      sceneryGroup.add(planet);
      animatedProps.push({
        mesh: planet,
        update: (t) => {
          planet.rotation.y = t * 0.2;
        },
      });
    } else if (labCategory === "environment") {
      // Weather cloud dome
      const cloud = new THREE.Mesh(
        new THREE.DodecahedronGeometry(0.9, 1),
        new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.9 })
      );
      cloud.position.set(-4, 4, -2);
      sceneryGroup.add(cloud);
      animatedProps.push({
        mesh: cloud,
        update: (t) => {
          cloud.position.x = -4 + Math.sin(t * 0.5) * 0.8;
        },
      });
    } else if (labCategory === "math") {
      // Rotating Golden Platonic Solids & Geometric Crystals
      const icosa = new THREE.Mesh(
        new THREE.IcosahedronGeometry(1.2, 0),
        new THREE.MeshStandardMaterial({ color: 0xf59e0b, wireframe: true, roughness: 0.2 })
      );
      icosa.position.set(-3.5, 3.2, -2.5);
      sceneryGroup.add(icosa);

      const octa = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.8, 0),
        new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.2, metalness: 0.8 })
      );
      octa.position.set(3.5, 3.2, -2.5);
      sceneryGroup.add(octa);

      animatedProps.push({
        mesh: icosa,
        update: (t) => {
          icosa.rotation.x = t * 0.4;
          icosa.rotation.y = t * 0.6;
          octa.rotation.x = t * 0.5;
          octa.rotation.z = t * 0.3;
        },
      });
    } else if (labCategory === "nature") {
      // Tree canopy & flowers
      for (let i = -2; i <= 2; i++) {
        const flower = new THREE.Mesh(
          new THREE.SphereGeometry(0.25, 8, 8),
          new THREE.MeshStandardMaterial({ color: 0xfacc15 })
        );
        flower.position.set(i * 2, 0.4, -2.6);
        sceneryGroup.add(flower);
      }
    }

    // --- Interactive Mouse Parallax ---
    const handleMouseMove = (e: MouseEvent) => {
      const x = (e.clientX / window.innerWidth - 0.5) * 0.6;
      const y = (e.clientY / window.innerHeight - 0.5) * 0.4;
      camera.position.x = x * 1.5;
      camera.position.y = 3.5 - y;
      camera.lookAt(0, 1.8, 0);
    };
    window.addEventListener("mousemove", handleMouseMove);

    // --- Animation Loop ---
    let frameId: number;
    const startTime = performance.now();

    const animate = () => {
      frameId = requestAnimationFrame(animate);
      const elapsed = (performance.now() - startTime) * 0.001;

      animatedProps.forEach((prop) => prop.update(elapsed));

      // Slow drift of ambient particles
      const pos = pGeo.attributes.position.array as Float32Array;
      for (let i = 0; i < pCount; i++) {
        pos[i * 3 + 1] = (pos[i * 3 + 1] + 0.005) % 8;
      }
      pGeo.attributes.position.needsUpdate = true;

      renderer.render(scene, camera);
    };

    animate();

    const handleResize = () => {
      if (!container) return;
      camera.aspect = container.clientWidth / container.clientHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(container.clientWidth, container.clientHeight);
    };
    window.addEventListener("resize", handleResize);

    return () => {
      cancelAnimationFrame(frameId);
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("resize", handleResize);
      renderer.dispose();
      if (renderer.domElement && container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [labCategory, labData]);

  return <div ref={mountRef} className="absolute inset-0 pointer-events-none" />;
};
