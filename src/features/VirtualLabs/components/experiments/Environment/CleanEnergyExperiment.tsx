import React, { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { Sun, Wind, BatteryCharging, Home, RotateCcw, Zap, Play, Pause } from "lucide-react";
import { sounds } from "../../../utils/soundEffects";

interface CleanEnergyExperimentProps {
  onStepComplete?: () => void;
  onComplete?: () => void;
}

// Verified Physical Constants
const SOLAR_AREA_M2 = 20;
const SOLAR_EFFICIENCY = 0.2;
const AIR_DENSITY = 1.225;
const TURBINE_RADIUS_M = 3.2;
const SWEPT_AREA_M2 = Math.PI * TURBINE_RADIUS_M * TURBINE_RADIUS_M;
const TURBINE_CP = 0.35;
const HOUSE_DEMAND_W = 2500;

// Procedural Photovoltaic Solar Cell Grid Texture (Monocrystalline Silicon + Silver Busbars)
function makeSolarPanelTexture(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 384;
  const ctx = c.getContext("2d")!;

  // Metallic aluminium outer frame
  ctx.fillStyle = "#cbd5e1";
  ctx.fillRect(0, 0, 512, 384);

  // Dark monocrystalline silicon backing
  ctx.fillStyle = "#0f224a";
  ctx.fillRect(10, 10, 492, 364);

  const cols = 6;
  const rows = 4;
  const pad = 14;
  const cellW = (512 - pad * 2) / cols;
  const cellH = (384 - pad * 2) / rows;

  for (let r = 0; r < rows; r++) {
    for (let col = 0; col < cols; col++) {
      const x = pad + col * cellW + 3;
      const y = pad + r * cellH + 3;
      const w = cellW - 6;
      const h = cellH - 6;

      // Deep silicon cell gradient
      const g = ctx.createLinearGradient(x, y, x + w, y + h);
      g.addColorStop(0, "#17346d");
      g.addColorStop(1, "#0d1f44");
      ctx.fillStyle = g;
      ctx.fillRect(x, y, w, h);

      // Fine silver busbars
      ctx.strokeStyle = "rgba(203, 213, 225, 0.45)";
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(x + w * 0.33, y);
      ctx.lineTo(x + w * 0.33, y + h);
      ctx.moveTo(x + w * 0.66, y);
      ctx.lineTo(x + w * 0.66, y + h);
      ctx.stroke();
    }
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// Build Aerodynamic Tapered Wind Turbine Blade via ExtrudeGeometry
function createAirfoilBlade(): THREE.Mesh {
  const shape = new THREE.Shape();
  shape.moveTo(0, 0);
  shape.quadraticCurveTo(0.16, 0.45, 0.1, 1.35);
  shape.quadraticCurveTo(0.05, 1.95, 0.0, 2.25);
  shape.quadraticCurveTo(-0.04, 1.9, -0.05, 1.2);
  shape.quadraticCurveTo(-0.06, 0.45, 0, 0);

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.04,
    bevelEnabled: true,
    bevelThickness: 0.015,
    bevelSize: 0.012,
    bevelSegments: 2,
  });
  geo.translate(0, 0, -0.02);
  const mat = new THREE.MeshStandardMaterial({
    color: 0xf8fafc,
    roughness: 0.25,
    metalness: 0.08,
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.castShadow = true;
  return mesh;
}

// Build Detailed Residential Eco-House with Gable Roof, Door, Framed Windows & Meter Box
function buildResidentialHouse(
  wallHex: number,
  roofHex: number
): { group: THREE.Group; windowMat: THREE.MeshStandardMaterial } {
  const group = new THREE.Group();

  // Concrete foundation slab
  const found = new THREE.Mesh(
    new THREE.BoxGeometry(1.75, 0.12, 1.45),
    new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.9 })
  );
  found.position.y = 0.06;
  found.receiveShadow = true;
  group.add(found);

  // Main architectural walls
  const walls = new THREE.Mesh(
    new THREE.BoxGeometry(1.62, 1.05, 1.32),
    new THREE.MeshStandardMaterial({ color: wallHex, roughness: 0.78 })
  );
  walls.position.y = 0.64;
  walls.castShadow = true;
  walls.receiveShadow = true;
  group.add(walls);

  // Pitched Gable Roof with Overhang Eaves
  const roofShape = new THREE.Shape();
  roofShape.moveTo(-0.96, 0);
  roofShape.lineTo(0, 0.62);
  roofShape.lineTo(0.96, 0);
  roofShape.closePath();
  const roofGeo = new THREE.ExtrudeGeometry(roofShape, {
    depth: 1.52,
    bevelEnabled: false,
  });
  roofGeo.translate(0, 0, -0.76);
  const roof = new THREE.Mesh(
    roofGeo,
    new THREE.MeshStandardMaterial({ color: roofHex, roughness: 0.68 })
  );
  roof.position.y = 1.15;
  roof.castShadow = true;
  group.add(roof);

  // Front Wooden Door
  const door = new THREE.Mesh(
    new THREE.BoxGeometry(0.32, 0.56, 0.04),
    new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.65 })
  );
  door.position.set(0, 0.4, 0.67);
  group.add(door);

  // Framed Glowing Windows (Left & Right of Door + Side Window)
  const frameMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.5 });
  const windowMat = new THREE.MeshStandardMaterial({
    color: 0xfef08a,
    emissive: 0xfacc15,
    emissiveIntensity: 0.95,
    roughness: 0.2,
  });

  [-0.48, 0.48].forEach((wx) => {
    const frame = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.36, 0.04), frameMat);
    frame.position.set(wx, 0.72, 0.665);
    group.add(frame);
    const glass = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.3, 0.05), windowMat);
    glass.position.set(wx, 0.72, 0.67);
    group.add(glass);
  });

  // Side Electrical Meter Box
  const meter = new THREE.Mesh(
    new THREE.BoxGeometry(0.08, 0.22, 0.18),
    new THREE.MeshStandardMaterial({ color: 0x475569, metalness: 0.5, roughness: 0.4 })
  );
  meter.position.set(-0.83, 0.52, 0);
  group.add(meter);

  return { group, windowMat };
}

export const CleanEnergyExperiment: React.FC<CleanEnergyExperimentProps> = ({
  onStepComplete,
  onComplete,
}) => {
  const mountRef = useRef<HTMLDivElement>(null);
  const [irradiance, setIrradiance] = useState<number>(650);
  const [windSpeed, setWindSpeed] = useState<number>(6.5);
  const [batteryPct, setBatteryPct] = useState<number>(50);
  const [isRunning, setIsRunning] = useState<boolean>(true);
  const completedRef = useRef<boolean>(false);

  // Verified Physics Calculations
  const solarWatts = Math.round(SOLAR_AREA_M2 * irradiance * SOLAR_EFFICIENCY);
  const windWatts = Math.round(0.5 * AIR_DENSITY * SWEPT_AREA_M2 * Math.pow(windSpeed, 3) * TURBINE_CP);
  const totalGenWatts = solarWatts + windWatts;
  const netWatts = totalGenWatts - HOUSE_DEMAND_W;
  const gridPowered = totalGenWatts >= HOUSE_DEMAND_W || batteryPct > 1.5;

  const stateRef = useRef({
    irradiance,
    windSpeed,
    batteryPct,
    isRunning,
    gridPowered,
    solarWatts,
    windWatts,
  });

  useEffect(() => {
    stateRef.current = {
      irradiance,
      windSpeed,
      batteryPct,
      isRunning,
      gridPowered,
      solarWatts,
      windWatts,
    };
  }, [irradiance, windSpeed, batteryPct, isRunning, gridPowered, solarWatts, windWatts]);

  // Consistent battery charging/discharging driven strictly by energy balance
  useEffect(() => {
    if (!isRunning) return;
    const id = window.setInterval(() => {
      setBatteryPct((prev) => {
        const delta = (netWatts / 1200) * 1.4;
        const next = Math.max(0, Math.min(100, prev + delta));
        if (next >= 98 && !completedRef.current) {
          completedRef.current = true;
          sounds.playSuccess?.();
          onStepComplete?.();
          onComplete?.();
        }
        return next;
      });
    }, 350);
    return () => window.clearInterval(id);
  }, [isRunning, netWatts, onStepComplete, onComplete]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const getSize = () => ({
      w: container.clientWidth || 660,
      h: container.clientHeight || 440,
    });
    const { w, h } = getSize();

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0xd8ecfa, 0.018);

    const camera = new THREE.PerspectiveCamera(38, w / h, 0.1, 160);
    const aspectBoost = w / h < 1.25 ? 1.18 : 1.0;
    camera.position.set(0.2, 6.2 * aspectBoost, 13.8 * aspectBoost);

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(w, h);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    container.innerHTML = "";
    container.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.06;
    controls.enablePan = false;
    controls.minPolarAngle = 0.36;
    controls.maxPolarAngle = Math.PI / 2 - 0.12;
    controls.minAzimuthAngle = -0.7;
    controls.maxAzimuthAngle = 0.7;
    controls.minDistance = 9.5;
    controls.maxDistance = 22;
    controls.target.set(0, 1.35, 0);

    // Atmospheric Sky Dome
    const sunDir = new THREE.Vector3(-0.55, 0.65, -0.52).normalize();
    const skyMat = new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      uniforms: { uSunDir: { value: sunDir }, uSunStrength: { value: 0.65 } },
      vertexShader: `
        varying vec3 vDir;
        void main() {
          vDir = normalize((modelMatrix * vec4(position, 1.0)).xyz);
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform vec3 uSunDir;
        uniform float uSunStrength;
        varying vec3 vDir;
        void main() {
          float h = clamp(vDir.y, 0.0, 1.0);
          vec3 col = mix(vec3(0.84, 0.92, 0.98), vec3(0.18, 0.44, 0.76), pow(h, 0.58));
          float s = max(dot(vDir, uSunDir), 0.0);
          col += vec3(1.0, 0.9, 0.68) * pow(s, 10.0) * (0.2 + 0.35 * uSunStrength);
          col += vec3(1.0, 0.97, 0.88) * smoothstep(0.996, 0.999, s) * (1.0 + 0.7 * uSunStrength);
          gl_FragColor = vec4(col, 1.0);
        }
      `,
    });
    scene.add(new THREE.Mesh(new THREE.SphereGeometry(72, 32, 24), skyMat));

    scene.add(new THREE.HemisphereLight(0xe0f2fe, 0x3f6212, 0.9));
    const sunLight = new THREE.DirectionalLight(0xfff7e6, 2.0);
    sunLight.position.copy(sunDir).multiplyScalar(18);
    sunLight.castShadow = true;
    sunLight.shadow.mapSize.set(1024, 1024);
    sunLight.shadow.camera.left = -10;
    sunLight.shadow.camera.right = 10;
    sunLight.shadow.camera.top = 10;
    sunLight.shadow.camera.bottom = -10;
    scene.add(sunLight);

    // 1. NATURAL OUTDOOR MEADOW TERRAIN + CONCRETE EQUIPMENT PADS
    const groundGeo = new THREE.PlaneGeometry(56, 44, 32, 24);
    groundGeo.rotateX(-Math.PI / 2);
    const ground = new THREE.Mesh(
      groundGeo,
      new THREE.MeshStandardMaterial({ color: 0x567d46, roughness: 0.94 })
    );
    ground.receiveShadow = true;
    scene.add(ground);

    const padMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.88 });
    // Gravel/concrete pads under Solar Farm, Battery Station, and Access Road
    const road = new THREE.Mesh(new THREE.BoxGeometry(10.5, 0.04, 0.9), new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.85 }));
    road.position.set(0.4, 0.02, 0.35);
    road.receiveShadow = true;
    scene.add(road);

    // 2. REALISTIC 3-BLADE AERODYNAMIC WIND TURBINE (Left-Back)
    const turbineGroup = new THREE.Group();
    turbineGroup.position.set(-4.0, 0, -1.5);
    scene.add(turbineGroup);

    const turbinePad = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.85, 0.16, 24), padMat);
    turbinePad.position.y = 0.08;
    turbinePad.receiveShadow = true;
    turbineGroup.add(turbinePad);

    const towerMat = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.32, metalness: 0.18 });
    const tower = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.26, 4.7, 24), towerMat);
    tower.position.y = 2.43;
    tower.castShadow = true;
    turbineGroup.add(tower);

    const nacelle = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.38, 0.92), towerMat);
    nacelle.position.set(0, 4.78, 0.08);
    nacelle.castShadow = true;
    turbineGroup.add(nacelle);

    const rotorHub = new THREE.Group();
    rotorHub.position.set(0, 4.78, 0.58);
    turbineGroup.add(rotorHub);

    const spinner = new THREE.Mesh(
      new THREE.ConeGeometry(0.22, 0.44, 20),
      new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.25, metalness: 0.2 })
    );
    spinner.rotation.x = Math.PI / 2;
    spinner.position.z = 0.14;
    rotorHub.add(spinner);

    for (let i = 0; i < 3; i++) {
      const pivot = new THREE.Group();
      pivot.rotation.z = (i * Math.PI * 2) / 3;
      const blade = createAirfoilBlade();
      blade.position.y = 0.12;
      pivot.add(blade);
      rotorHub.add(pivot);
    }

    // 3. REALISTIC 6-PANEL PHOTOVOLTAIC SOLAR FARM ARRAY + INVERTER (Left-Front)
    const solarGroup = new THREE.Group();
    solarGroup.position.set(-3.2, 0, 2.0);
    scene.add(solarGroup);

    const solarPad = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.08, 2.7), padMat);
    solarPad.position.y = 0.04;
    solarPad.receiveShadow = true;
    solarGroup.add(solarPad);

    const pvTex = makeSolarPanelTexture();
    const pvMat = new THREE.MeshPhysicalMaterial({
      map: pvTex,
      roughness: 0.16,
      metalness: 0.2,
      clearcoat: 0.85,
      clearcoatRoughness: 0.12,
    });
    const rackMat = new THREE.MeshStandardMaterial({ color: 0x64748b, metalness: 0.7, roughness: 0.35 });

    for (let row = 0; row < 2; row++) {
      for (let col = 0; col < 3; col++) {
        const px = (col - 1) * 1.32;
        const pz = (row - 0.5) * 1.25;
        const post = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.05, 0.68, 10), rackMat);
        post.position.set(px, 0.36, pz);
        solarGroup.add(post);

        const panel = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.05, 0.86), pvMat);
        panel.position.set(px, 0.72, pz);
        panel.rotation.x = 0.45;
        panel.castShadow = true;
        solarGroup.add(panel);
      }
    }

    // Solar Inverter Cabinet
    const inverter = new THREE.Mesh(
      new THREE.BoxGeometry(0.42, 0.68, 0.32),
      new THREE.MeshStandardMaterial({ color: 0x475569, metalness: 0.5, roughness: 0.4 })
    );
    inverter.position.set(2.35, 0.36, 0);
    inverter.castShadow = true;
    solarGroup.add(inverter);

    // 4. INDUSTRIAL BATTERY STORAGE (BESS) & DISTRIBUTION GRID BOX (Center)
    const batteryGroup = new THREE.Group();
    batteryGroup.position.set(0.35, 0, -0.55);
    scene.add(batteryGroup);

    const batPad = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.1, 1.7), padMat);
    batPad.position.y = 0.05;
    batPad.receiveShadow = true;
    batteryGroup.add(batPad);

    const bessCabinet = new THREE.Mesh(
      new THREE.BoxGeometry(1.35, 1.65, 1.05),
      new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.45, roughness: 0.38 })
    );
    bessCabinet.position.set(-0.3, 0.9, 0);
    bessCabinet.castShadow = true;
    batteryGroup.add(bessCabinet);

    const batFillMat = new THREE.MeshBasicMaterial({ color: 0x22c55e });
    const batFill = new THREE.Mesh(new THREE.BoxGeometry(0.88, 1.2, 0.06), batFillMat);
    batFill.position.set(-0.3, 0.9, 0.54);
    batteryGroup.add(batFill);

    // Distribution Transformer Box
    const distBox = new THREE.Mesh(
      new THREE.BoxGeometry(0.55, 0.95, 0.55),
      new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.55, roughness: 0.35 })
    );
    distBox.position.set(0.72, 0.55, 0);
    distBox.castShadow = true;
    batteryGroup.add(distBox);

    // 5. THREE REALISTIC RESIDENTIAL ECO-HOUSES (Right)
    const windowMats: THREE.MeshStandardMaterial[] = [];
    const houseConfigs: { pos: [number, number]; wall: number; roof: number }[] = [
      { pos: [3.6, -2.0], wall: 0xf8fafc, roof: 0xb45309 },
      { pos: [4.2, 0.25], wall: 0xfef3c7, roof: 0x334155 },
      { pos: [3.5, 2.4], wall: 0xe2e8f0, roof: 0x9a3412 },
    ];
    houseConfigs.forEach((hc) => {
      const { group, windowMat } = buildResidentialHouse(hc.wall, hc.roof);
      group.position.set(hc.pos[0], 0, hc.pos[1]);
      scene.add(group);
      windowMats.push(windowMat);
    });

    // 6. GROUNDED ELECTRICAL CONDUIT CABLES + ANIMATED ENERGY PULSES
    const cableMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.6, metalness: 0.3 });
    const addConduit = (pts: THREE.Vector3[]) => {
      const curve = new THREE.CatmullRomCurve3(pts);
      const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, 24, 0.045, 8, false), cableMat);
      scene.add(tube);
      return curve;
    };

    const cWind = addConduit([
      new THREE.Vector3(-4.0, 0.08, -1.5),
      new THREE.Vector3(-1.8, 0.08, -1.2),
      new THREE.Vector3(0.05, 0.12, -0.55),
    ]);
    const cSolar = addConduit([
      new THREE.Vector3(-0.85, 0.1, 2.0),
      new THREE.Vector3(-0.3, 0.08, 0.8),
      new THREE.Vector3(0.05, 0.12, -0.55),
    ]);
    const cHouse1 = addConduit([
      new THREE.Vector3(1.07, 0.1, -0.55),
      new THREE.Vector3(2.2, 0.08, -1.3),
      new THREE.Vector3(2.8, 0.12, -2.0),
    ]);
    const cHouse2 = addConduit([
      new THREE.Vector3(1.07, 0.1, -0.55),
      new THREE.Vector3(2.4, 0.08, 0.0),
      new THREE.Vector3(3.4, 0.12, 0.25),
    ]);
    const cHouse3 = addConduit([
      new THREE.Vector3(1.07, 0.1, -0.55),
      new THREE.Vector3(2.1, 0.08, 1.2),
      new THREE.Vector3(2.7, 0.12, 2.4),
    ]);

    const pulseGeo = new THREE.SphereGeometry(0.09, 10, 10);
    const pWind = new THREE.Mesh(pulseGeo, new THREE.MeshBasicMaterial({ color: 0x06b6d4 }));
    const pSolar = new THREE.Mesh(pulseGeo, new THREE.MeshBasicMaterial({ color: 0xfacc15 }));
    const pH1 = new THREE.Mesh(pulseGeo, new THREE.MeshBasicMaterial({ color: 0x22c55e }));
    const pH2 = new THREE.Mesh(pulseGeo, new THREE.MeshBasicMaterial({ color: 0x22c55e }));
    const pH3 = new THREE.Mesh(pulseGeo, new THREE.MeshBasicMaterial({ color: 0x22c55e }));
    scene.add(pWind, pSolar, pH1, pH2, pH3);

    const ro = new ResizeObserver(() => {
      const { w: nw, h: nh } = getSize();
      camera.aspect = nw / nh;
      camera.updateProjectionMatrix();
      renderer.setSize(nw, nh);
    });
    ro.observe(container);

    let raf = 0;
    const clock = new THREE.Clock();

    const animate = () => {
      raf = requestAnimationFrame(animate);
      const dt = Math.min(clock.getDelta(), 0.05);
      const t = clock.getElapsedTime();
      const s = stateRef.current;

      const sunFactor = s.irradiance / 1000;
      skyMat.uniforms.uSunStrength.value = sunFactor;
      sunLight.intensity = 0.5 + sunFactor * 1.9;

      // Wind turbine rotation strictly proportional to wind speed (stops at 0)
      if (s.isRunning && s.windSpeed > 0) {
        rotorHub.rotation.z -= dt * s.windSpeed * 0.62;
      }

      // Battery charge indicator bar
      const fillFrac = Math.max(0.04, s.batteryPct / 100);
      batFill.scale.y = fillFrac;
      batFill.position.y = 0.3 + (fillFrac * 1.2) / 2;
      batFillMat.color.setHex(s.batteryPct > 60 ? 0x22c55e : s.batteryPct > 25 ? 0xf59e0b : 0xef4444);

      // House windows illuminate when powered
      windowMats.forEach((m) => {
        m.emissiveIntensity = s.gridPowered ? 1.05 : 0.04;
        m.color.setHex(s.gridPowered ? 0xfef08a : 0x334155);
      });

      // Energy pulses along grounded conduits
      pWind.visible = s.windWatts > 0;
      pWind.position.copy(cWind.getPointAt((t * 0.45) % 1));
      pSolar.visible = s.solarWatts > 0;
      pSolar.position.copy(cSolar.getPointAt((t * 0.45) % 1));
      [
        [pH1, cHouse1],
        [pH2, cHouse2],
        [pH3, cHouse3],
      ].forEach(([mesh, curve], idx) => {
        (mesh as THREE.Mesh).visible = s.gridPowered;
        (mesh as THREE.Mesh).position.copy(
          (curve as THREE.CatmullRomCurve3).getPointAt((t * 0.5 + idx * 0.25) % 1)
        );
      });

      controls.update();
      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      controls.dispose();
      renderer.dispose();
      container.innerHTML = "";
    };
  }, []);

  return (
    <div className="w-full h-full flex flex-col bg-[#f8fafc] text-slate-900 overflow-hidden select-none">
      <div className="flex-1 min-h-0 flex flex-col lg:flex-row overflow-y-auto lg:overflow-hidden">
        {/* LEFT: Realistic 3D Renewable Energy Facility */}
        <div className="flex-1 min-h-[300px] sm:min-h-[360px] lg:min-h-0 flex flex-col overflow-hidden">
          <div className="flex-1 min-h-[260px] relative">
            <div ref={mountRef} className="w-full h-full cursor-grab active:cursor-grabbing" />
          </div>

          <div className="shrink-0 px-4 py-2.5 bg-white border-t border-slate-200 flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-1.5">
              <button
                onClick={() => setIsRunning((r) => !r)}
                className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-black flex items-center gap-1 cursor-pointer"
              >
                {isRunning ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                {isRunning ? "Pause" : "Resume"}
              </button>
              <button
                onClick={() => {
                  setIrradiance(650);
                  setWindSpeed(6.5);
                  setBatteryPct(50);
                  completedRef.current = false;
                }}
                className="p-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 cursor-pointer"
                title="Reset"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            </div>
            <div className="font-mono font-black flex flex-wrap items-center gap-3 text-[11px]">
              <span className="text-amber-600">Solar: {solarWatts} W</span>
              <span className="text-sky-600">Wind: {windWatts} W</span>
              <span className="text-emerald-700">Total: {totalGenWatts} W</span>
            </div>
          </div>
        </div>

        {/* RIGHT: Professional Dashboard */}
        <aside className="w-full lg:w-80 shrink-0 bg-white border-t lg:border-t-0 lg:border-l border-slate-200 p-4 overflow-y-auto space-y-3">
          <div>
            <h3 className="text-sm font-black text-slate-900">Solar & Wind Microgrid</h3>
            <p className="text-[11px] text-slate-500">
              Balance solar & wind generation to power 3 residential homes ({HOUSE_DEMAND_W} W demand) and charge the battery.
            </p>
          </div>

          <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200 space-y-3 text-xs">
            <label className="block space-y-1">
              <div className="flex justify-between font-extrabold text-amber-700">
                <span className="flex items-center gap-1">
                  <Sun className="w-3.5 h-3.5" /> Solar Irradiance
                </span>
                <span className="font-mono">{irradiance} W/m²</span>
              </div>
              <input
                type="range"
                min={0}
                max={1000}
                step={25}
                value={irradiance}
                onChange={(e) => setIrradiance(Number(e.target.value))}
                className="w-full accent-amber-500"
              />
              <div className="text-[10px] font-mono text-slate-500">
                P = {SOLAR_AREA_M2}m² × {irradiance} × 20% = <strong>{solarWatts} W</strong>
              </div>
            </label>

            <label className="block space-y-1">
              <div className="flex justify-between font-extrabold text-sky-700">
                <span className="flex items-center gap-1">
                  <Wind className="w-3.5 h-3.5" /> Wind Speed
                </span>
                <span className="font-mono">{windSpeed.toFixed(1)} m/s</span>
              </div>
              <input
                type="range"
                min={0}
                max={14}
                step={0.5}
                value={windSpeed}
                onChange={(e) => setWindSpeed(Number(e.target.value))}
                className="w-full accent-sky-600"
              />
              <div className="text-[10px] font-mono text-slate-500">
                P = ½ρAv³Cp = <strong>{windWatts} W</strong>
              </div>
            </label>
          </div>

          <div className="p-3 rounded-2xl bg-emerald-50 border border-emerald-200 space-y-2 text-xs">
            <div className="flex items-center justify-between font-black text-emerald-950">
              <span className="flex items-center gap-1">
                <BatteryCharging className="w-4 h-4 text-emerald-600" /> Battery Storage
              </span>
              <span className="font-mono">{Math.round(batteryPct)}%</span>
            </div>
            <div className="w-full h-2.5 rounded-full bg-emerald-200 overflow-hidden">
              <div
                className={`h-full transition-all ${
                  batteryPct > 60 ? "bg-emerald-600" : batteryPct > 25 ? "bg-amber-500" : "bg-rose-500"
                }`}
                style={{ width: `${batteryPct}%` }}
              />
            </div>
            <div className="flex items-center justify-between text-[11px] font-bold">
              <span className="flex items-center gap-1 text-slate-700">
                <Home className="w-3.5 h-3.5" /> Demand: {HOUSE_DEMAND_W} W
              </span>
              <span className={netWatts >= 0 ? "text-emerald-700" : "text-rose-600"}>
                {netWatts >= 0 ? `+${netWatts} W Surplus` : `${netWatts} W Deficit`}
              </span>
            </div>
            <div className="px-2 py-1.5 rounded-lg bg-white border border-emerald-200 text-[11px] font-bold text-slate-800 flex items-center gap-1.5">
              <Zap className={`w-3.5 h-3.5 shrink-0 ${gridPowered ? "text-emerald-600" : "text-rose-500"}`} />
              {netWatts > 0
                ? "Surplus power — Charging battery & powering 3 homes."
                : netWatts === 0
                  ? "Balanced — Generation matches household demand."
                  : gridPowered
                    ? "Deficit — Discharging battery to keep 3 homes powered."
                    : "Shortage — Battery depleted! Increase Sunlight or Wind."}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
};
