import React, { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import gsap from "gsap";
import { SoluteType, ActivityMode } from "./DissolvingEngine";
import { DISSOLVING_THEME } from "./DissolvingTheme";
import { sounds } from "../../../utils/soundEffects";

interface DissolvingScene3DProps {
  activity: ActivityMode;
  solute: SoluteType;
  temperatureC: number;
  isStirring: boolean;
  dissolutionProgress: number; // 0 to 100
  isSaturated: boolean;
  scoopsAdded: number;
  isMicroscopic: boolean;
  onScoopComplete: () => void;
  onToggleStir: () => void;
  onToggleMicroscopic: () => void;
  stirringComparisonProgress?: { beakerA: number; beakerB: number };
}

export const DissolvingScene3D: React.FC<DissolvingScene3DProps> = ({
  activity,
  solute,
  temperatureC,
  isStirring,
  dissolutionProgress,
  isSaturated,
  scoopsAdded,
  isMicroscopic,
  onScoopComplete,
  onToggleStir,
  onToggleMicroscopic,
  stirringComparisonProgress = { beakerA: 20, beakerB: 85 },
}) => {
  const mountRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const animFrameRef = useRef<number | null>(null);

  // 3D groups
  const macroGroupRef = useRef<THREE.Group | null>(null);
  const microGroupRef = useRef<THREE.Group | null>(null);

  // Equipment references
  const singleBeakerGroupRef = useRef<THREE.Group | null>(null);
  const stirringRodRef = useRef<THREE.Group | null>(null);
  const spoonGroupRef = useRef<THREE.Group | null>(null);
  const sedimentMeshRef = useRef<THREE.Mesh | null>(null);
  const waterMeshRef = useRef<THREE.Mesh | null>(null);
  const waterMeniscusRef = useRef<THREE.Mesh | null>(null);
  const steamParticlesRef = useRef<THREE.Points | null>(null);
  const fallingCrystalsRef = useRef<THREE.Points | null>(null);
  const splashRingsRef = useRef<THREE.Mesh[]>([]);

  // Dual comparison beakers for Activity 3
  const dualBeakerGroupRef = useRef<THREE.Group | null>(null);
  const dualWaterARef = useRef<THREE.Mesh | null>(null);
  const dualWaterBRef = useRef<THREE.Mesh | null>(null);
  const dualSedimentARef = useRef<THREE.Mesh | null>(null);
  const dualSedimentBRef = useRef<THREE.Mesh | null>(null);
  const dualRodBRef = useRef<THREE.Group | null>(null);

  // Microscopic particle references
  const ionsGroupRef = useRef<THREE.Group | null>(null);
  const sugarMolGroupRef = useRef<THREE.Group | null>(null);

  // Animation lock
  const [isScoopingAnim, setIsScoopingAnim] = useState(false);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth || 800;
    const height = container.clientHeight || 520;

    // 1. Scene & Camera Setup
    const scene = new THREE.Scene();
    sceneRef.current = scene;

    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 50);
    camera.position.set(0, 3.8, 7.2);
    camera.lookAt(0, 1.25, 0);
    cameraRef.current = camera;

    // 2. High-performance Antialiased WebGL Renderer
    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: "high-performance",
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.2;
    container.appendChild(renderer.domElement);
    rendererRef.current = renderer;

    // 3. Studio Cartoon Lighting (Warm, High-Contrast Cartoon Aesthetic)
    const ambientLight = new THREE.AmbientLight(0xfffdf5, 2.5);
    scene.add(ambientLight);

    const mainLight = new THREE.DirectionalLight(0xffffff, 2.8);
    mainLight.position.set(4, 9, 6);
    mainLight.castShadow = true;
    mainLight.shadow.mapSize.width = 1024;
    mainLight.shadow.mapSize.height = 1024;
    scene.add(mainLight);

    const fillLight = new THREE.DirectionalLight(0xdbeafe, 1.5);
    fillLight.position.set(-6, 5, 4);
    scene.add(fillLight);

    const rimLight = new THREE.PointLight(0x06b6d4, 2.0, 14);
    rimLight.position.set(0, 5, -4);
    scene.add(rimLight);

    // 4. Macro Scene Container (The physical cartoon workbench)
    const macroGroup = new THREE.Group();
    scene.add(macroGroup);
    macroGroupRef.current = macroGroup;

    // Realistic Laboratory Workbench Table Top
    const tableGeo = new THREE.CylinderGeometry(5.4, 5.4, 0.32, 48);
    const tableMat = new THREE.MeshStandardMaterial({
      color: 0xf8fafc,
      roughness: 0.22,
      metalness: 0.05,
    });
    const table = new THREE.Mesh(tableGeo, tableMat);
    table.position.set(0, -0.16, 0);
    table.receiveShadow = true;
    macroGroup.add(table);

    // Brushed Stainless Steel Table Bevel Ring
    const borderGeo = new THREE.TorusGeometry(5.4, 0.09, 16, 48);
    const borderMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.88, roughness: 0.22 });
    const border = new THREE.Mesh(borderGeo, borderMat);
    border.rotation.x = Math.PI / 2;
    macroGroup.add(border);

    // Realistic Borosilicate Glass Material for Beakers
    const glassMaterial = new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      transmission: 0.96,
      opacity: 1.0,
      transparent: true,
      roughness: 0.04,
      metalness: 0.0,
      ior: 1.52,
      thickness: 0.35,
      specularIntensity: 1.0,
      specularColor: new THREE.Color(0xffffff),
      clearcoat: 1.0,
      clearcoatRoughness: 0.03,
      side: THREE.DoubleSide,
      depthWrite: false,
    });

    // 5. Central Glass Beaker (for Activities 1, 2, 4, 5)
    const singleBeakerGroup = new THREE.Group();
    singleBeakerGroup.position.set(0, 0, 0);
    singleBeakerGroupRef.current = singleBeakerGroup;

    const beakerGeo = new THREE.CylinderGeometry(1.24, 1.16, 2.6, 36, 1, true);
    const beakerOuter = new THREE.Mesh(beakerGeo, glassMaterial);
    beakerOuter.position.set(0, 1.3, 0);
    singleBeakerGroup.add(beakerOuter);

    const beakerBaseGeo = new THREE.CylinderGeometry(1.16, 1.16, 0.08, 36);
    const beakerBase = new THREE.Mesh(beakerBaseGeo, glassMaterial);
    beakerBase.position.set(0, 0.04, 0);
    singleBeakerGroup.add(beakerBase);

    // Chunky Cartoon Beaker Rim
    const rimGeo = new THREE.TorusGeometry(1.24, 0.055, 16, 36);
    const rim = new THREE.Mesh(rimGeo, glassMaterial);
    rim.rotation.x = Math.PI / 2;
    rim.position.set(0, 2.6, 0);
    singleBeakerGroup.add(rim);

    // Graduation Scale Markings printed flush on the glass surface
    for (let i = 1; i <= 4; i++) {
      const gradGeo = new THREE.CylinderGeometry(1.2, 1.2, 0.02, 32, 1, true, -Math.PI / 10, Math.PI / 5);
      const gradMat = new THREE.MeshBasicMaterial({ color: 0x475569, side: THREE.DoubleSide });
      const gradLine = new THREE.Mesh(gradGeo, gradMat);
      gradLine.position.set(0, i * 0.48, 0);
      gradLine.rotation.y = Math.PI / 2;
      singleBeakerGroup.add(gradLine);
    }

    // Water Column inside Beaker (Realistic Optical Water)
    const waterGeo = new THREE.CylinderGeometry(1.14, 1.14, 1.5, 32);
    const waterMat = new THREE.MeshPhysicalMaterial({
      color: 0x38bdf8,
      transmission: 0.88,
      roughness: 0.04,
      ior: 1.333,
      transparent: true,
      opacity: 0.65,
      clearcoat: 0.8,
      clearcoatRoughness: 0.04,
      depthWrite: false,
    });
    const waterMesh = new THREE.Mesh(waterGeo, waterMat);
    waterMesh.position.set(0, 0.8, 0);
    singleBeakerGroup.add(waterMesh);
    waterMeshRef.current = waterMesh;

    // Water Top Meniscus Surface
    const meniscusGeo = new THREE.CircleGeometry(1.14, 32);
    const meniscusMat = new THREE.MeshPhysicalMaterial({
      color: 0xbae6fd,
      roughness: 0.04,
      transmission: 0.72,
      transparent: true,
      opacity: 0.85,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const waterMeniscus = new THREE.Mesh(meniscusGeo, meniscusMat);
    waterMeniscus.rotation.x = -Math.PI / 2;
    waterMeniscus.position.set(0, 1.55, 0);
    singleBeakerGroup.add(waterMeniscus);
    waterMeniscusRef.current = waterMeniscus;

    // Animated Splash Ripple Rings for dissolving drop impact
    const splashRings: THREE.Mesh[] = [];
    for (let i = 0; i < 3; i++) {
      const ringGeo = new THREE.RingGeometry(0.1, 0.18, 24);
      const ringMat = new THREE.MeshBasicMaterial({
        color: 0xffffff,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.0,
      });
      const ring = new THREE.Mesh(ringGeo, ringMat);
      ring.rotation.x = -Math.PI / 2;
      ring.position.set(0, 1.56, 0);
      singleBeakerGroup.add(ring);
      splashRings.push(ring);
    }
    splashRingsRef.current = splashRings;

    // Undissolved Crystals Sediment Layer at Bottom
    const sedimentGeo = new THREE.CylinderGeometry(1.1, 1.1, 0.14, 32);
    const sedimentMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.25,
      metalness: 0.08,
      transparent: true,
      opacity: 0.0,
    });
    const sedimentMesh = new THREE.Mesh(sedimentGeo, sedimentMat);
    sedimentMesh.position.set(0, 0.1, 0);
    singleBeakerGroup.add(sedimentMesh);
    sedimentMeshRef.current = sedimentMesh;

    macroGroup.add(singleBeakerGroup);

    // 6. Dual Comparison Beakers (For Activity 3: Stirring Challenge)
    const dualBeakerGroup = new THREE.Group();
    dualBeakerGroup.position.set(0, 0, 0);
    dualBeakerGroup.visible = false;

    // Beaker A (Unstirred - Left)
    const beakerAGroup = new THREE.Group();
    beakerAGroup.position.set(-1.6, 0, 0);
    const bAGlass = new THREE.Mesh(beakerGeo, glassMaterial);
    bAGlass.position.set(0, 1.3, 0);
    beakerAGroup.add(bAGlass);
    const bABase = new THREE.Mesh(beakerBaseGeo, glassMaterial);
    bABase.position.set(0, 0.04, 0);
    beakerAGroup.add(bABase);
    const waterAMesh = new THREE.Mesh(waterGeo, waterMat.clone());
    waterAMesh.position.set(0, 0.8, 0);
    beakerAGroup.add(waterAMesh);
    dualWaterARef.current = waterAMesh;
    const sedAMesh = new THREE.Mesh(sedimentGeo, sedimentMat.clone());
    sedAMesh.position.set(0, 0.1, 0);
    sedAMesh.material.opacity = 0.85; // visible undissolved pile
    beakerAGroup.add(sedAMesh);
    dualSedimentARef.current = sedAMesh;

    // Label A
    const labelAGeo = new THREE.CylinderGeometry(0.5, 0.5, 0.2, 16);
    const labelAMat = new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.3, metalness: 0.1 });
    const labelA = new THREE.Mesh(labelAGeo, labelAMat);
    labelA.position.set(0, 2.7, 0);
    beakerAGroup.add(labelA);
    dualBeakerGroup.add(beakerAGroup);

    // Beaker B (Stirred - Right)
    const beakerBGroup = new THREE.Group();
    beakerBGroup.position.set(1.6, 0, 0);
    const bBGlass = new THREE.Mesh(beakerGeo, glassMaterial);
    bBGlass.position.set(0, 1.3, 0);
    beakerBGroup.add(bBGlass);
    const bBBase = new THREE.Mesh(beakerBaseGeo, glassMaterial);
    bBBase.position.set(0, 0.04, 0);
    beakerBGroup.add(bBBase);
    const waterBMesh = new THREE.Mesh(waterGeo, waterMat.clone());
    waterBMesh.position.set(0, 0.8, 0);
    beakerBGroup.add(waterBMesh);
    dualWaterBRef.current = waterBMesh;
    const sedBMesh = new THREE.Mesh(sedimentGeo, sedimentMat.clone());
    sedBMesh.position.set(0, 0.1, 0);
    sedBMesh.material.opacity = 0.05; // almost dissolved
    beakerBGroup.add(sedBMesh);
    dualSedimentBRef.current = sedBMesh;

    // Label B
    const labelBMat = new THREE.MeshStandardMaterial({ color: 0x10b981, roughness: 0.3, metalness: 0.1 });
    const labelB = new THREE.Mesh(labelAGeo, labelBMat);
    labelB.position.set(0, 2.7, 0);
    beakerBGroup.add(labelB);

    // Stirring Rod in Beaker B
    const dualRod = new THREE.Group();
    dualRod.position.set(1.6 + 0.3, 1.8, 0.2);
    const dRodGeo = new THREE.CylinderGeometry(0.04, 0.04, 2.6, 16);
    const dRodMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.92, roughness: 0.18 });
    dualRod.add(new THREE.Mesh(dRodGeo, dRodMat));
    dualBeakerGroup.add(dualRod);
    dualRodBRef.current = dualRod;

    dualBeakerGroup.add(beakerBGroup);
    macroGroup.add(dualBeakerGroup);
    dualBeakerGroupRef.current = dualBeakerGroup;

    // 7. Brushed Stainless-Steel Glass Stirring Rod
    const rodGroup = new THREE.Group();
    rodGroup.position.set(0.35, 1.8, 0.2);
    rodGroup.rotation.z = -0.15;
    const rodGeo = new THREE.CylinderGeometry(0.045, 0.045, 2.6, 16);
    const rodMat = new THREE.MeshStandardMaterial({
      color: 0xe2e8f0,
      metalness: 0.92,
      roughness: 0.18,
    });
    const rodMesh = new THREE.Mesh(rodGeo, rodMat);
    rodGroup.add(rodMesh);
    macroGroup.add(rodGroup);
    stirringRodRef.current = rodGroup;

    // 8. Solute Measuring Spoon (Brushed Stainless Steel)
    const spoonGroup = new THREE.Group();
    spoonGroup.position.set(-1.8, 2.4, 0.3);
    const handleGeo = new THREE.CylinderGeometry(0.035, 0.035, 1.8, 12);
    const spoonMat = new THREE.MeshStandardMaterial({ color: 0xcfd8dc, metalness: 0.88, roughness: 0.22 });
    const handle = new THREE.Mesh(handleGeo, spoonMat);
    handle.rotation.z = Math.PI / 2;
    spoonGroup.add(handle);

    const scoopBowlGeo = new THREE.SphereGeometry(0.2, 16, 16, 0, Math.PI * 2, 0, Math.PI / 2);
    const scoopBowl = new THREE.Mesh(scoopBowlGeo, spoonMat);
    scoopBowl.position.set(0.9, 0, 0);
    scoopBowl.rotation.x = Math.PI;
    spoonGroup.add(scoopBowl);

    // Sparkling crystals inside spoon scoop
    const crystalsGeo = new THREE.SphereGeometry(0.15, 12, 12);
    const crystalsMat = new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.12, transmission: 0.35, clearcoat: 1.0 });
    const spoonCrystals = new THREE.Mesh(crystalsGeo, crystalsMat);
    spoonCrystals.position.set(0.9, 0.04, 0);
    spoonGroup.add(spoonCrystals);
    macroGroup.add(spoonGroup);
    spoonGroupRef.current = spoonGroup;

    // 9. Falling Crystals Particle Stream ( هنگام ریختن )
    const crystalCount = 35;
    const crystalStreamGeo = new THREE.BufferGeometry();
    const crystalPositions = new Float32Array(crystalCount * 3);
    for (let i = 0; i < crystalCount; i++) {
      crystalPositions[i * 3] = 0;
      crystalPositions[i * 3 + 1] = -10; // hidden initially
      crystalPositions[i * 3 + 2] = 0;
    }
    crystalStreamGeo.setAttribute("position", new THREE.BufferAttribute(crystalPositions, 3));
    const crystalStreamMat = new THREE.PointsMaterial({
      color: 0xffffff,
      size: 0.09,
      transparent: true,
      opacity: 0.95,
    });
    const fallingCrystals = new THREE.Points(crystalStreamGeo, crystalStreamMat);
    macroGroup.add(fallingCrystals);
    fallingCrystalsRef.current = fallingCrystals;

    // 10. Cartoon Digital Thermometer in Beaker
    const thermometerGroup = new THREE.Group();
    thermometerGroup.position.set(-0.85, 1.8, 0.3);
    thermometerGroup.rotation.z = 0.12;
    const thermoStemGeo = new THREE.CylinderGeometry(0.045, 0.045, 2.5, 16);
    const stemMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.2, metalness: 0.1 });
    const thermoStem = new THREE.Mesh(thermoStemGeo, stemMat);
    thermometerGroup.add(thermoStem);

    const thermoBulbGeo = new THREE.SphereGeometry(0.14, 16, 16);
    const redBulbMat = new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.2, metalness: 0.1 });
    const thermoBulb = new THREE.Mesh(thermoBulbGeo, redBulbMat);
    thermoBulb.position.set(0, -1.2, 0);
    thermometerGroup.add(thermoBulb);
    macroGroup.add(thermometerGroup);

    // 11. Steam Particle Vapor for Hot Water (> 35°C)
    const steamCount = 30;
    const steamGeo = new THREE.BufferGeometry();
    const steamPositions = new Float32Array(steamCount * 3);
    for (let i = 0; i < steamCount; i++) {
      steamPositions[i * 3] = (Math.random() - 0.5) * 1.5;
      steamPositions[i * 3 + 1] = 1.6 + Math.random() * 1.5;
      steamPositions[i * 3 + 2] = (Math.random() - 0.5) * 1.5;
    }
    steamGeo.setAttribute("position", new THREE.BufferAttribute(steamPositions, 3));
    const steamMat = new THREE.PointsMaterial({
      color: 0xffffff,
      size: 0.14,
      transparent: true,
      opacity: 0.0,
    });
    const steamParticles = new THREE.Points(steamGeo, steamMat);
    macroGroup.add(steamParticles);
    steamParticlesRef.current = steamParticles;

    // 12. Microscopic View Scene (Realistic Molecules & Ions)
    const microGroup = new THREE.Group();
    microGroup.visible = false;
    scene.add(microGroup);
    microGroupRef.current = microGroup;

    // Water Molecules (H2O - Deep Blue Oxygen + 2 White Hydrogens)
    for (let i = 0; i < 28; i++) {
      const h2o = new THREE.Group();
      const oxGeo = new THREE.SphereGeometry(0.24, 16, 16);
      const oxMat = new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.2, metalness: 0.1 });
      const ox = new THREE.Mesh(oxGeo, oxMat);
      h2o.add(ox);

      const hydGeo = new THREE.SphereGeometry(0.14, 12, 12);
      const hydMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.2, metalness: 0.1 });
      const h1 = new THREE.Mesh(hydGeo, hydMat);
      h1.position.set(0.19, 0.15, 0);
      const h2 = new THREE.Mesh(hydGeo, hydMat);
      h2.position.set(-0.19, 0.15, 0);
      h2o.add(h1);
      h2o.add(h2);

      h2o.position.set(
        (Math.random() - 0.5) * 4.4,
        1.2 + (Math.random() - 0.5) * 2.4,
        (Math.random() - 0.5) * 4.4
      );
      microGroup.add(h2o);
    }

    // Salt Ions: Na+ (emerald green spheres) & Cl- (gold spheres)
    const ionsGroup = new THREE.Group();
    for (let i = 0; i < 18; i++) {
      const naGeo = new THREE.SphereGeometry(0.22, 16, 16);
      const naMat = new THREE.MeshStandardMaterial({ color: 0x10b981, roughness: 0.25, metalness: 0.15 });
      const na = new THREE.Mesh(naGeo, naMat);
      na.position.set(
        (Math.random() - 0.5) * 4.0,
        1.2 + (Math.random() - 0.5) * 2.2,
        (Math.random() - 0.5) * 4.0
      );
      ionsGroup.add(na);

      const clGeo = new THREE.SphereGeometry(0.29, 16, 16);
      const clMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.25, metalness: 0.15 });
      const cl = new THREE.Mesh(clGeo, clMat);
      cl.position.set(
        (Math.random() - 0.5) * 4.0,
        1.2 + (Math.random() - 0.5) * 2.2,
        (Math.random() - 0.5) * 4.0
      );
      ionsGroup.add(cl);
    }
    microGroup.add(ionsGroup);
    ionsGroupRef.current = ionsGroup;

    // Sugar Molecules: Intact Neutral Sucrose Rings (Magenta & Purple Rings)
    const sugarMolGroup = new THREE.Group();
    for (let i = 0; i < 14; i++) {
      const sucrose = new THREE.Group();
      const ring1 = new THREE.Mesh(
        new THREE.TorusGeometry(0.26, 0.09, 12, 16),
        new THREE.MeshStandardMaterial({ color: 0xd946ef, roughness: 0.25, metalness: 0.1 })
      );
      const ring2 = new THREE.Mesh(
        new THREE.TorusGeometry(0.23, 0.09, 12, 16),
        new THREE.MeshStandardMaterial({ color: 0xa855f7, roughness: 0.25, metalness: 0.1 })
      );
      ring2.position.set(0.38, 0.1, 0);
      sucrose.add(ring1);
      sucrose.add(ring2);
      sucrose.position.set(
        (Math.random() - 0.5) * 4.0,
        1.2 + (Math.random() - 0.5) * 2.2,
        (Math.random() - 0.5) * 4.0
      );
      sugarMolGroup.add(sucrose);
    }
    microGroup.add(sugarMolGroup);
    sugarMolGroupRef.current = sugarMolGroup;

    // 13. Animation Loop
    let clock = new THREE.Clock();
    const animate = () => {
      animFrameRef.current = requestAnimationFrame(animate);
      const time = clock.getElapsedTime();

      // Stirring Rod Circular Motion
      if (stirringRodRef.current) {
        if (isStirring) {
          const orbitR = 0.35;
          stirringRodRef.current.position.x = Math.cos(time * 8) * orbitR;
          stirringRodRef.current.position.z = Math.sin(time * 8) * orbitR;
          stirringRodRef.current.rotation.y = time * 8;
        } else {
          stirringRodRef.current.position.x = 0.35;
          stirringRodRef.current.position.z = 0.2;
        }
      }

      // Stirring in Beaker B for Activity 3
      if (dualRodBRef.current && activity === "stirring") {
        const orbitR = 0.25;
        dualRodBRef.current.position.x = 1.6 + Math.cos(time * 8) * orbitR;
        dualRodBRef.current.position.z = Math.sin(time * 8) * orbitR;
        dualRodBRef.current.rotation.y = time * 8;
      }

      // Water Waves
      if (waterMeniscusRef.current) {
        const waveAmp = isStirring ? 0.03 : 0.008;
        waterMeniscusRef.current.position.y = 1.55 + Math.sin(time * (isStirring ? 8 : 2)) * waveAmp;
      }

      // Steam Particle Vapor Floating (Temperature > 35°C)
      if (steamParticlesRef.current) {
        const pos = steamParticlesRef.current.geometry.attributes.position as THREE.BufferAttribute;
        const arr = pos.array as Float32Array;
        for (let i = 0; i < steamCount; i++) {
          arr[i * 3 + 1] += 0.012;
          if (arr[i * 3 + 1] > 3.2) {
            arr[i * 3 + 1] = 1.55;
          }
        }
        pos.needsUpdate = true;
      }

      // Microscopic particle vibration & dispersion
      if (isMicroscopic) {
        const speed = 0.008 * (temperatureC / 25);
        if (ionsGroupRef.current) {
          ionsGroupRef.current.children.forEach((c, idx) => {
            c.position.x += Math.sin(time * 2 + idx) * speed;
            c.position.y += Math.cos(time * 2 + idx) * speed;
          });
        }
        if (sugarMolGroupRef.current) {
          sugarMolGroupRef.current.children.forEach((c, idx) => {
            c.position.x += Math.sin(time * 1.5 + idx) * speed;
            c.position.y += Math.cos(time * 1.5 + idx) * speed;
          });
        }
      }

      renderer.render(scene, camera);
    };
    animate();

    const handleResize = () => {
      if (!container || !renderer || !camera) return;
      const w = container.clientWidth;
      const h = container.clientHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener("resize", handleResize);

    return () => {
      window.removeEventListener("resize", handleResize);
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
      renderer.dispose();
      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  // Update Macro vs Microscopic Camera View Transitions
  useEffect(() => {
    if (!macroGroupRef.current || !microGroupRef.current || !cameraRef.current) return;

    if (isMicroscopic) {
      macroGroupRef.current.visible = false;
      microGroupRef.current.visible = true;

      // Show either Ions (Salt) or Molecules (Sugar)
      if (ionsGroupRef.current) ionsGroupRef.current.visible = solute === "salt";
      if (sugarMolGroupRef.current) sugarMolGroupRef.current.visible = solute === "sugar";

      gsap.to(cameraRef.current.position, {
        x: 0,
        y: 1.5,
        z: 4.8,
        duration: 0.8,
        ease: "power2.inOut",
      });
    } else {
      macroGroupRef.current.visible = true;
      microGroupRef.current.visible = false;

      // Handle Activity 3 dual beaker mode
      if (dualBeakerGroupRef.current && singleBeakerGroupRef.current) {
        const isDual = activity === "stirring";
        dualBeakerGroupRef.current.visible = isDual;
        singleBeakerGroupRef.current.visible = !isDual;
        if (stirringRodRef.current) {
          stirringRodRef.current.visible = !isDual;
        }
      }

      gsap.to(cameraRef.current.position, {
        x: 0,
        y: 3.8,
        z: 7.2,
        duration: 0.8,
        ease: "power2.inOut",
      });
    }
  }, [isMicroscopic, solute, activity]);

  // Steam particle visibility based on water temperature
  useEffect(() => {
    if (!steamParticlesRef.current) return;
    const isHot = temperatureC >= 45;
    gsap.to((steamParticlesRef.current.material as THREE.PointsMaterial), {
      opacity: isHot ? 0.7 : 0.0,
      duration: 0.5,
    });
  }, [temperatureC]);

  // Sediment pile opacity at beaker bottom based on saturation
  useEffect(() => {
    if (!sedimentMeshRef.current) return;
    const shouldShowSediment = isSaturated || scoopsAdded >= 4;
    gsap.to((sedimentMeshRef.current.material as THREE.MeshToonMaterial), {
      opacity: shouldShowSediment ? 0.95 : 0.0,
      duration: 0.6,
    });
  }, [isSaturated, scoopsAdded]);

  // Execute interactive Scoop and Pour animation
  const handleScoopAndPour = () => {
    if (isScoopingAnim || !spoonGroupRef.current || !fallingCrystalsRef.current) return;
    setIsScoopingAnim(true);
    sounds.playClick();

    const spoon = spoonGroupRef.current;
    const tl = gsap.timeline({
      onComplete: () => {
        setIsScoopingAnim(false);
        onScoopComplete();
      },
    });

    // 1. Spoon moves above jar, scoops, and travels over beaker
    tl.to(spoon.position, {
      x: 0.25,
      y: 3.5,
      z: 0.2,
      duration: 0.6,
      ease: "power2.out",
    });

    // 2. Tip spoon to pour crystals into beaker
    tl.to(spoon.rotation, {
      z: -0.85,
      duration: 0.35,
      ease: "power1.inOut",
      onStart: () => {
        sounds.playDropperDrop();
      },
    });

    // 3. Animate crystal particles falling into water
    if (fallingCrystalsRef.current) {
      const pos = fallingCrystalsRef.current.geometry.attributes.position as THREE.BufferAttribute;
      const arr = pos.array as Float32Array;

      tl.to({}, {
        duration: 0.75,
        onUpdate: () => {
          for (let i = 0; i < 35; i++) {
            arr[i * 3] = (Math.random() - 0.5) * 0.2;
            arr[i * 3 + 1] = 2.8 - Math.random() * 2.2;
            arr[i * 3 + 2] = (Math.random() - 0.5) * 0.2;
          }
          pos.needsUpdate = true;
        },
      });

      // Liquid jiggle reaction on beaker
      if (singleBeakerGroupRef.current) {
        tl.to(
          singleBeakerGroupRef.current.scale,
          {
            x: 1.03,
            z: 1.03,
            duration: 0.15,
            yoyo: true,
            repeat: 3,
            ease: "sine.inOut",
          },
          "<"
        );
      }

      // Animate ripple rings expanding on water surface
      splashRingsRef.current.forEach((ring, idx) => {
        ring.scale.set(0.1, 0.1, 0.1);
        (ring.material as THREE.MeshBasicMaterial).opacity = 0.8;

        tl.to(
          ring.scale,
          {
            x: 1.8 + idx * 0.4,
            y: 1.8 + idx * 0.4,
            duration: 0.6,
            ease: "power2.out",
          },
          `-=${0.5 - idx * 0.15}`
        );
        tl.to(
          (ring.material as THREE.MeshBasicMaterial),
          {
            opacity: 0.0,
            duration: 0.4,
          },
          "<+=0.2"
        );
      });
    }

    // 4. Return spoon to bench and hide falling stream
    tl.to({}, {
      duration: 0.1,
      onComplete: () => {
        if (fallingCrystalsRef.current) {
          const pos = fallingCrystalsRef.current.geometry.attributes.position as THREE.BufferAttribute;
          const arr = pos.array as Float32Array;
          for (let i = 0; i < 35; i++) arr[i * 3 + 1] = -10;
          pos.needsUpdate = true;
        }
      },
    });

    tl.to(spoon.rotation, {
      z: 0,
      duration: 0.3,
    });

    tl.to(spoon.position, {
      x: -1.8,
      y: 2.4,
      z: 0.3,
      duration: 0.5,
      ease: "power2.out",
    });
  };

  return (
    <div className="relative w-full h-auto lg:h-full flex flex-col overflow-hidden select-none">
      {/* 3D WebGL Canvas */}
      <div ref={mountRef} className="w-full h-[320px] sm:h-[380px] lg:h-[460px] xl:h-[520px] cursor-grab active:cursor-grabbing" />

      {/* Dedicated 3D Equipment Action Bar (Below 3D canvas — never overlaps) */}
      <div className="shrink-0 px-3 py-2 bg-white/95 border-t border-slate-200/80 flex items-center justify-between gap-2 flex-wrap">
        <div className="flex items-center gap-2 flex-wrap">
          {/* Scoop & Add Solute Button */}
          <button
            onClick={handleScoopAndPour}
            disabled={isScoopingAnim}
            className="px-3.5 py-2 rounded-2xl bg-linear-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-black text-xs shadow-md shadow-blue-200 flex items-center gap-1.5 cursor-pointer disabled:opacity-50 transition-all hover:scale-105 active:scale-95"
          >
            <span>🥄 Scoop & Pour {solute === "salt" ? "Salt" : "Sugar"}</span>
          </button>

          {/* Stirring Rod Toggle Button */}
          <button
            onClick={() => {
              sounds.playClick();
              onToggleStir();
            }}
            className={`px-3.5 py-2 rounded-2xl font-black text-xs shadow-md flex items-center gap-1.5 cursor-pointer transition-all hover:scale-105 active:scale-95 ${
              isStirring
                ? "bg-emerald-600 text-white shadow-emerald-200 animate-pulse"
                : "bg-white text-slate-700 border border-slate-200 hover:bg-slate-50"
            }`}
          >
            <span>🌀 {isStirring ? "Stirring Active (2.5x)" : "Stir Solution"}</span>
          </button>
        </div>

        {/* Microscopic Particle Zoom Toggle */}
        <button
          onClick={() => {
            sounds.playPop();
            onToggleMicroscopic();
          }}
          className={`pointer-events-auto px-3.5 py-2 rounded-2xl font-black text-xs shadow-md flex items-center gap-1.5 cursor-pointer transition-all hover:scale-105 active:scale-95 ${
            isMicroscopic
              ? "bg-purple-600 text-white shadow-purple-200"
              : "bg-white/95 text-slate-800 border border-slate-200 hover:bg-slate-100"
          }`}
        >
          <span>🔬 {isMicroscopic ? "Return to Workbench" : "View Microscopic Particles"}</span>
        </button>
      </div>
    </div>
  );
};
