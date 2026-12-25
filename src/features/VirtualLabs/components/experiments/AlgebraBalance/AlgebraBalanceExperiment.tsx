import React, { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { RotateCcw, CheckCircle2, Sparkles, Scale } from "lucide-react";
import { sounds } from "../../../utils/soundEffects";

interface AlgebraBalanceExperimentProps {
  onStepComplete?: () => void;
  onComplete?: () => void;
}

interface EquationProblem {
  id: string;
  label: string;
  coeffX: number; // e.g., 2 in 2X + 3 = 11
  constLeft: number; // e.g., +3 or -4
  constRight: number; // e.g., 11
  solutionX: number; // e.g., 4
}

const PROBLEMS: EquationProblem[] = [
  { id: "eq2", label: "2X + 3 = 11", coeffX: 2, constLeft: 3, constRight: 11, solutionX: 4 },
  { id: "eq1", label: "X + 3 = 7", coeffX: 1, constLeft: 3, constRight: 7, solutionX: 4 },
  { id: "eq3", label: "3X + 2 = 14", coeffX: 3, constLeft: 2, constRight: 14, solutionX: 4 },
  { id: "eq4", label: "2X - 4 = 10", coeffX: 2, constLeft: -4, constRight: 10, solutionX: 7 },
  { id: "eq5", label: "3X + 5 = 20", coeffX: 3, constLeft: 5, constRight: 20, solutionX: 5 },
];

function makeBlockTexture(text: string, bgHex: string): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext("2d")!;
  ctx.fillStyle = bgHex;
  ctx.fillRect(0, 0, 128, 128);
  ctx.strokeStyle = "rgba(255,255,255,0.45)";
  ctx.lineWidth = 8;
  ctx.strokeRect(4, 4, 120, 120);

  ctx.fillStyle = "#ffffff";
  ctx.font = "900 56px system-ui, -apple-system, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(text, 64, 66);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export const AlgebraBalanceExperiment: React.FC<AlgebraBalanceExperimentProps> = ({
  onStepComplete,
  onComplete,
}) => {
  const mountRef = useRef<HTMLDivElement>(null);

  const [problemIdx, setProblemIdx] = useState<number>(0);
  const [step, setStep] = useState<0 | 1 | 2>(0); // 0: original, 1: constant removed, 2: divided -> X = ans
  const [testX, setTestX] = useState<number | null>(null);

  const prob = PROBLEMS[problemIdx];

  // Current live algebraic state on Left & Right plates
  const curCoeffX = step === 2 ? 1 : prob.coeffX;
  const curConstLeft = step === 0 ? prob.constLeft : 0;
  const curConstRight =
    step === 0
      ? prob.constRight
      : step === 1
      ? prob.constRight - prob.constLeft
      : prob.solutionX;

  // Format current live equation string
  const formatEq = () => {
    const xPart = curCoeffX === 1 ? "X" : `${curCoeffX}X`;
    const cPart =
      curConstLeft === 0 ? "" : curConstLeft > 0 ? ` + ${curConstLeft}` : ` − ${Math.abs(curConstLeft)}`;
    return `${xPart}${cPart} = ${curConstRight}`;
  };

  // Evaluate balance tilt from testX (or true solutionX when in guided steps)
  const evalX = testX !== null ? testX : prob.solutionX;
  const leftWeight = curCoeffX * evalX + curConstLeft;
  const rightWeight = curConstRight;
  const isBalanced = leftWeight === rightWeight;

  const stateRef = useRef({ curCoeffX, curConstLeft, curConstRight, leftWeight, rightWeight });
  stateRef.current = { curCoeffX, curConstLeft, curConstRight, leftWeight, rightWeight };

  const handleSelectProblem = (idx: number) => {
    setProblemIdx(idx);
    setStep(0);
    setTestX(null);
    sounds.playClick?.();
  };

  const handleRemoveConstant = () => {
    setStep(1);
    setTestX(null);
    sounds.playPop?.();
    onStepComplete?.();
  };

  const handleDivideByCoeff = () => {
    setStep(2);
    setTestX(prob.solutionX);
    sounds.playSuccess?.();
    onComplete?.();
  };

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const getSize = () => ({
      w: container.clientWidth || 600,
      h: container.clientHeight || 420,
    });
    const { w, h } = getSize();

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0xfdfbf7);

    const camera = new THREE.PerspectiveCamera(40, w / h, 0.1, 60);
    const aspectBoost = camera.aspect < 1.4 ? 1.4 / Math.max(0.7, camera.aspect) : 1.0;
    camera.position.set(0, 3.2 * Math.min(1.25, aspectBoost), 8.2 * aspectBoost);

    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
    renderer.setSize(w, h);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.06;
    container.innerHTML = "";
    container.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.07;
    controls.minDistance = 4.5;
    controls.maxDistance = 14;
    controls.target.set(0, 1.35, 0);

    scene.add(new THREE.HemisphereLight(0xffffff, 0xe2e8f0, 1.05));
    const keyLight = new THREE.DirectionalLight(0xffffff, 1.35);
    keyLight.position.set(5, 9, 6);
    keyLight.castShadow = true;
    scene.add(keyLight);

    // Realistic Wooden & Brass Balance Scale Stand
    const woodMat = new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.55 });
    const brassMat = new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.28, metalness: 0.78 });
    const plateMat = new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.35, metalness: 0.35 });

    const base = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.26, 1.4), woodMat);
    base.position.y = 0.13;
    base.castShadow = true;
    scene.add(base);

    const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, 2.75, 24), brassMat);
    pillar.position.y = 1.5;
    pillar.castShadow = true;
    scene.add(pillar);

    const pivotCap = new THREE.Mesh(new THREE.SphereGeometry(0.22, 20, 16), brassMat);
    pivotCap.position.y = 2.88;
    scene.add(pivotCap);

    // Tilting Beam Group (pivots around (0, 2.88, 0))
    const beamGroup = new THREE.Group();
    beamGroup.position.set(0, 2.88, 0);
    scene.add(beamGroup);

    const beam = new THREE.Mesh(new THREE.BoxGeometry(5.4, 0.16, 0.22), brassMat);
    beam.castShadow = true;
    beamGroup.add(beam);

    // Left & Right Hanging Plate Assemblies (kept level horizontally as beam tilts!)
    const makePlateAssembly = (xPos: number) => {
      const hanger = new THREE.Group();
      hanger.position.set(xPos, 0, 0);

      // 3 Brass Hanging Support Rods connecting beam to plate
      const rodMat = new THREE.MeshStandardMaterial({ color: 0x92400e, metalness: 0.7, roughness: 0.3 });
      [
        [-0.75, 0],
        [0.75, 0],
        [0, -0.65],
      ].forEach(([rx, rz]) => {
        const start = new THREE.Vector3(0, -0.06, 0);
        const end = new THREE.Vector3(rx, -1.55, rz);
        const dir = end.clone().sub(start);
        const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, dir.length(), 8), rodMat);
        rod.position.copy(start).add(end).multiplyScalar(0.5);
        rod.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
        hanger.add(rod);
      });

      const plate = new THREE.Mesh(new THREE.CylinderGeometry(1.18, 1.05, 0.12, 32), plateMat);
      plate.position.y = -1.6;
      plate.receiveShadow = true;
      plate.castShadow = true;
      hanger.add(plate);

      const blocksGroup = new THREE.Group();
      blocksGroup.position.y = -1.54;
      hanger.add(blocksGroup);

      beamGroup.add(hanger);
      return { hanger, blocksGroup };
    };

    const leftAssembly = makePlateAssembly(-2.45);
    const rightAssembly = makePlateAssembly(2.45);

    // Block Materials (Blue X, Orange +1, Rose -1)
    const xMat = new THREE.MeshStandardMaterial({ map: makeBlockTexture("X", "#2563eb"), roughness: 0.35 });
    const posMat = new THREE.MeshStandardMaterial({ map: makeBlockTexture("+1", "#f97316"), roughness: 0.38 });
    const negMat = new THREE.MeshStandardMaterial({ map: makeBlockTexture("-1", "#e11d48"), roughness: 0.38 });

    const xGeo = new THREE.BoxGeometry(0.54, 0.54, 0.54);
    const uGeo = new THREE.BoxGeometry(0.32, 0.32, 0.32);

    // Populate Left Plate: Blue X blocks + Orange (+1) or Rose (-1) unit blocks
    for (let i = 0; i < curCoeffX; i++) {
      const b = new THREE.Mesh(xGeo, xMat);
      const offsetX = (i - (curCoeffX - 1) / 2) * 0.62;
      b.position.set(offsetX, 0.27, -0.18);
      b.castShadow = true;
      leftAssembly.blocksGroup.add(b);
    }
    const absLeft = Math.abs(curConstLeft);
    for (let i = 0; i < absLeft; i++) {
      const b = new THREE.Mesh(uGeo, curConstLeft >= 0 ? posMat : negMat);
      const col = i % 4;
      const row = Math.floor(i / 4);
      b.position.set((col - 1.5) * 0.36, 0.16 + row * 0.34, 0.42);
      b.castShadow = true;
      leftAssembly.blocksGroup.add(b);
    }

    // Populate Right Plate: Orange +1 unit blocks arranged neatly in countable rows
    for (let i = 0; i < curConstRight; i++) {
      const b = new THREE.Mesh(uGeo, posMat);
      const col = i % 4;
      const layer = Math.floor(i / 4);
      const rowZ = Math.floor(layer / 3);
      const stackY = layer % 3;
      b.position.set((col - 1.5) * 0.36, 0.16 + stackY * 0.34, (rowZ - 0.5) * 0.38);
      b.castShadow = true;
      rightAssembly.blocksGroup.add(b);
    }

    const ro = new ResizeObserver(() => {
      const { w: nw, h: nh } = getSize();
      camera.aspect = nw / nh;
      camera.updateProjectionMatrix();
      renderer.setSize(nw, nh);
    });
    ro.observe(container);

    let raf = 0;
    const animate = () => {
      raf = requestAnimationFrame(animate);
      const { leftWeight: lw, rightWeight: rw } = stateRef.current;
      const diff = lw - rw;
      // Positive diff (left heavier) tilts left side DOWN (+z rotation); balanced = 0 rad!
      const targetTilt = THREE.MathUtils.clamp(diff * 0.045, -0.28, 0.28);
      beamGroup.rotation.z = THREE.MathUtils.lerp(beamGroup.rotation.z, targetTilt, 0.1);
      // Counter-rotate hangers so plates stay horizontal while swinging smoothly
      leftAssembly.hanger.rotation.z = -beamGroup.rotation.z;
      rightAssembly.hanger.rotation.z = -beamGroup.rotation.z;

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
  }, [curCoeffX, curConstLeft, curConstRight]);

  return (
    <div className="w-full h-full flex flex-col bg-[#fdfbf7] text-slate-900 overflow-hidden select-none">
      {/* MAIN TWO-COLUMN AREA: 3D Balance Scale (Left) + Guided Steps & Algebra Info (Right) */}
      <div className="flex-1 min-h-0 flex flex-col lg:flex-row overflow-y-auto lg:overflow-hidden">
        {/* LEFT: Large Unobstructed 3D Balance Scale */}
        <div className="flex-1 min-h-[300px] sm:min-h-[360px] lg:min-h-0 flex flex-col bg-[#fdfbf7] overflow-hidden">
          <div className="flex-1 min-h-[260px] relative">
            <div ref={mountRef} className="w-full h-full cursor-grab active:cursor-grabbing" />
          </div>
          {/* Clean Live Equation Banner Below Scale (Never overlaps 3D canvas!) */}
          <div className="shrink-0 px-4 py-2 bg-white border-t border-amber-200/70 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Scale className="w-4 h-4 text-amber-600" />
              <span className="text-base sm:text-lg font-mono font-black text-slate-900">
                {formatEq()}
              </span>
            </div>
            <span
              className={`px-2.5 py-1 rounded-full text-xs font-extrabold ${
                isBalanced
                  ? "bg-emerald-100 text-emerald-800 border border-emerald-300"
                  : "bg-rose-100 text-rose-800 border border-rose-300"
              }`}
            >
              {isBalanced
                ? `Balanced! (${leftWeight} = ${rightWeight})`
                : `Unbalanced (${leftWeight} ≠ ${rightWeight})`}
            </span>
          </div>
        </div>

        {/* RIGHT: Educational Panel & Guided Steps */}
        <aside className="w-full lg:w-80 xl:w-96 shrink-0 bg-white border-t lg:border-t-0 lg:border-l border-amber-200/70 p-4 overflow-y-auto space-y-3.5">
          {/* Guided Interactive Steps */}
          <div className="rounded-2xl bg-[#fdfbf7] border border-amber-200 p-3.5 space-y-2.5">
            <div className="text-[10px] font-black uppercase tracking-wider text-amber-700 flex items-center gap-1">
              <Sparkles className="w-3.5 h-3.5" /> Solve Step-by-Step ({prob.label})
            </div>

            {step === 0 && (
              <>
                <p className="text-xs text-slate-700 leading-relaxed">
                  <strong>Step 1:</strong> Isolate the blue <strong>X</strong> blocks! Remove{" "}
                  <strong>{prob.constLeft > 0 ? `+${prob.constLeft}` : prob.constLeft}</strong> from the left plate by doing the exact same operation on both sides.
                </p>
                <button
                  onClick={handleRemoveConstant}
                  className="w-full py-2 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-extrabold shadow-sm cursor-pointer transition"
                >
                  {prob.constLeft > 0
                    ? `Subtract ${prob.constLeft} from Both Sides`
                    : `Add ${Math.abs(prob.constLeft)} to Both Sides`}
                </button>
              </>
            )}

            {step === 1 && (
              <>
                <p className="text-xs text-slate-700 leading-relaxed">
                  <strong>Step 2:</strong> Great! Now we have <strong>{formatEq()}</strong>.{" "}
                  {prob.coeffX > 1
                    ? `Divide both sides by ${prob.coeffX} to find the value of a single X.`
                    : "X is already isolated! Click below to verify."}
                </p>
                <button
                  onClick={handleDivideByCoeff}
                  className="w-full py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-extrabold shadow-sm cursor-pointer transition"
                >
                  {prob.coeffX > 1 ? `Divide Both Sides by ${prob.coeffX}` : "Verify Answer ✓"}
                </button>
              </>
            )}

            {step === 2 && (
              <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 space-y-1 text-xs text-emerald-900">
                <div className="font-black flex items-center gap-1.5 text-sm">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  Solved: X = {prob.solutionX}!
                </div>
                <p className="font-mono text-[11px]">
                  Check: {prob.coeffX}({prob.solutionX}){" "}
                  {prob.constLeft >= 0 ? `+ ${prob.constLeft}` : `− ${Math.abs(prob.constLeft)}`} ={" "}
                  {prob.constRight} ✓
                </p>
              </div>
            )}
          </div>

          {/* Test Your Own Guess for X */}
          <div className="space-y-1.5">
            <div className="text-[10px] font-black uppercase tracking-wider text-slate-500">
              Test a Value for Mystery X (Watch Scale Tilt!)
            </div>
            <div className="flex flex-wrap gap-1.5">
              {[1, 2, 3, 4, 5, 6, 7, 8].map((val) => (
                <button
                  key={val}
                  onClick={() => {
                    setTestX(val);
                    if (val === prob.solutionX) {
                      sounds.playSuccess?.();
                    } else {
                      sounds.playError?.();
                    }
                  }}
                  className={`w-8 h-8 rounded-lg text-xs font-black border transition cursor-pointer ${
                    testX === val
                      ? val === prob.solutionX
                        ? "bg-emerald-600 text-white border-emerald-600"
                        : "bg-rose-600 text-white border-rose-600"
                      : "bg-slate-50 hover:bg-slate-100 text-slate-800 border-slate-200"
                  }`}
                >
                  {val}
                </button>
              ))}
            </div>
          </div>

          {/* Golden Rule of Algebra Card */}
          <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200 space-y-1.5 text-[11px] text-slate-700">
            <div className="font-black text-slate-900">Golden Rule of Algebra</div>
            <p className="leading-snug">
              Whatever operation you perform on one side of an equation, you must perform on the other side to keep the scale balanced!
            </p>
            <div className="flex items-center gap-3 pt-1 font-bold text-[10px]">
              <span className="flex items-center gap-1">
                <span className="w-2.5 h-2.5 rounded-sm bg-blue-600" /> X Block
              </span>
              <span className="flex items-center gap-1">
                <span className="w-2.5 h-2.5 rounded-sm bg-orange-500" /> +1 Unit
              </span>
            </div>
          </div>
        </aside>
      </div>

      {/* BOTTOM TOOLBAR: 5 Equation Challenges + Reset */}
      <div className="relative z-10 shrink-0 px-3 py-2 bg-white border-t border-slate-200 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          {PROBLEMS.map((p, idx) => (
            <button
              key={p.id}
              onClick={() => handleSelectProblem(idx)}
              className={`px-2.5 py-1 rounded-xl text-xs font-extrabold transition cursor-pointer ${
                problemIdx === idx
                  ? "bg-slate-900 text-white"
                  : "bg-slate-100 hover:bg-slate-200 text-slate-700"
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>

        <button
          onClick={() => {
            setStep(0);
            setTestX(null);
            sounds.playClick?.();
          }}
          className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold flex items-center gap-1 cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" /> Reset
        </button>
      </div>
    </div>
  );
};
