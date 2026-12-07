// experiments/physicsState/ExpApparentExpansion.tsx
// Official BIEAP Class 11 Physics Experiment 8 (Reprint 2023):
// Coefficient of Apparent & Real Expansion of a Liquid by Specific Gravity Bottle (Book pp. 40-43 / PDF pp. 48-51).

import React, { useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { Flame, Scale, Plus, RotateCcw } from "lucide-react";
import { PhysicsLabShell, LabObservationRow } from "../../framework/PhysicsLabShell";
import { ThreeLabCanvas } from "../../framework/ThreeLabCanvas";

interface LiquidSample {
  id: string;
  name: string;
  density: number; // g/mL at 25 C
  gammaReal: number; // /C
  color: string;
}

const LIQUIDS: LiquidSample[] = [
  { id: "turpentine", name: "Turpentine Oil", density: 0.86, gammaReal: 0.00097, color: "#fef08a" },
  { id: "kerosene", name: "Kerosene Oil", density: 0.81, gammaReal: 0.00099, color: "#fde68a" },
  { id: "glycerine", name: "Glycerine", density: 1.26, gammaReal: 0.00053, color: "#e0f2fe" },
];

const ALPHA_GLASS = 0.000009; // BIEAP official value: 0.000009 °C^-1
const GAMMA_GLASS = 3 * ALPHA_GLASS; // 0.000027 °C^-1

interface ExpRow {
  id: string;
  liquid: string;
  m1: number;
  m2: number;
  m3: number;
  t1: number;
  t2: number;
  gammaA: number;
  gammaR: number;
}

export const ExpApparentExpansion: React.FC = () => {
  const [learningMode, setLearningMode] = useState<"guided" | "independent">("guided");
  const [liquidId, setLiquidId] = useState<string>("turpentine");
  const [stage, setStage] = useState<"empty" | "filled" | "heated">("empty");
  const [bathTemp, setBathTemp] = useState<number>(80);
  const [guidedDone, setGuidedDone] = useState(false);
  const [indDone, setIndDone] = useState(false);
  const [rows, setRows] = useState<ExpRow[]>([]);

  const liq = LIQUIDS.find((l) => l.id === liquidId) ?? LIQUIDS[0];
  const t1 = 25.0;
  const m1 = 24.5; // empty 50 mL SG bottle
  const volMl = 50.0;
  const mLiquidCold = volMl * liq.density;
  const m2 = Number((m1 + mLiquidCold).toFixed(3));
  const gammaAExpected = liq.gammaReal - GAMMA_GLASS;
  const dt = bathTemp - t1;
  // m3 satisfies gammaA = (m2 - m3) / ((m3 - m1) * dt) => m3 - m1 = (m2 - m1) / (1 + gammaA * dt)
  const mLiquidRemaining = mLiquidCold / (1 + gammaAExpected * dt);
  const m3 = Number((m1 + mLiquidRemaining).toFixed(3));
  const gammaA = (m2 - m3) / ((m3 - m1) * dt);
  const gammaR = gammaA + GAMMA_GLASS;

  const liveMass = stage === "empty" ? m1 : stage === "filled" ? m2 : m3;
  const liveRef = useRef({ stage, liqColor: liq.color });
  liveRef.current = { stage, liqColor: liq.color };

  const handleRecord = () => {
    setRows((p) => [
      ...p,
      { id: `aex-${Date.now()}`, liquid: liq.name, m1, m2, m3, t1, t2: bathTemp, gammaA, gammaR },
    ]);
  };

  const obsRows: LabObservationRow[] = rows.map((r) => ({
    id: r.id,
    cells: {
      liquid: r.liquid,
      m1: r.m1.toFixed(2),
      m2: r.m2.toFixed(2),
      m3: r.m3.toFixed(2),
      dt: (r.t2 - r.t1).toFixed(1),
      ga: r.gammaA.toExponential(3),
      gr: r.gammaR.toExponential(3),
    },
  }));

  return (
    <PhysicsLabShell
      experimentNumber={8}
      code="BIEAP-E8"
      sourcePdfRef="BIEAP Physics Lab Manual (Reprint 2023) • BIEAP_Physics_Lab_Manual_EM.pdf, Exp 8, Book pp. 40–43 (PDF pp. 48–51)"
      overviewSummary="Weigh an empty specific gravity bottle (m₁), fill it completely with cold test liquid at t₁ (m₂), heat in a water bath to steady temperature t₂ so expanded liquid overflows, cool and reweigh (m₃), and compute γ_a and γ_r = γ_a + 3α_g."
      aim="To determine the coefficient of apparent expansion of a liquid by specific gravity bottle method and to calculate the coefficient of real expansion of the liquid."
      apparatus={[
        { name: "Specific Gravity Bottle (50 mL) with Capillary Stopper", spec: "Empty mass m₁ = 24.50 g; α_glass = 0.000009 °C⁻¹" },
        { name: "Water Bath, Heater & Thermometer (0–110 °C)", spec: "Heats bottle uniformly to t₂ (60–90 °C)" },
        { name: "Physical / Analytical Balance", spec: "Weighs m₁, m₂, and post-overflow mass m₃ accurately" },
      ]}
      apparatusExplanation={[
        "The drilled capillary glass stopper ensures exact constant internal volume at room temperature and allows thermal overflow during heating.",
        "Subtracting the expelled liquid mass (m₂ − m₃) gives the remaining liquid mass (m₃ − m₁) that expanded to fill the full bottle at t₂.",
      ]}
      theory={[
        "Apparent expansion coefficient γ_a is the ratio of apparent increase in volume per unit original volume per degree rise in temperature: γ_a = (m₂ − m₃) / [(m₃ − m₁)(t₂ − t₁)].",
        "Since glass expands by γ_g = 3α_g = 2.7 × 10⁻⁵ °C⁻¹, the coefficient of real expansion is γ_r = γ_a + 3α_g.",
      ]}
      formulae={[
        { name: "Coefficient of Apparent Expansion", formula: "γ_a = (m₂ − m₃) / [(m₃ − m₁)(t₂ − t₁)]", units: "°C⁻¹" },
        { name: "Coefficient of Real Expansion", formula: "γ_r = γ_a + 3α_g", units: "°C⁻¹", notes: "α_g = 9 × 10⁻⁶ °C⁻¹" },
      ]}
      procedure={[
        "Clean and dry the specific gravity bottle and weigh it empty with stopper (m₁).",
        "Fill completely with test liquid at room temperature t₁ = 25 °C, insert stopper, wipe dry, and weigh (m₂).",
        "Suspend the bottle up to its neck in a hot water bath at steady temperature t₂ until overflow ceases.",
        "Cool back to room temperature, wipe dry, weigh again (m₃), and compute γ_a and γ_r.",
      ]}
      precautions={[
        "Ensure no air bubble is trapped under the glass stopper.",
        "Keep the neck above the bath water level so bath water cannot enter the capillary bore.",
        "Wipe the bottle thoroughly dry before each weighing.",
      ]}
      sourcesOfError={[
        "Loss of volatile liquid by evaporation during cooling.",
        "Incomplete thermal equilibrium inside the water bath.",
      ]}
      discussion={[
        "Organic liquids like turpentine and kerosene expand roughly 35× faster than soda-lime glass, making γ_a closely approach γ_r.",
      ]}
      selfAssessment={[
        "Why must the mass of remaining liquid (m₃ − m₁) appear in the denominator rather than (m₂ − m₁)?",
      ]}
      vivaQuestions={[
        {
          id: "aex-q1",
          topic: "Relation",
          question: "How are real expansion (γ_r), apparent expansion (γ_a), and linear expansion of glass (α_g) related?",
          options: ["γ_r = γ_a − 3α_g", "γ_r = γ_a + 3α_g", "γ_r = γ_a + α_g", "γ_r = 3γ_a"],
          correctIndex: 1,
          modelAnswer: "γ_r = γ_a + 3α_g",
          explanation: "Cubical expansion of the glass vessel is γ_g = 3α_g, so real expansion equals apparent expansion plus vessel expansion.",
        },
      ]}
      learningMode={learningMode}
      onChangeLearningMode={setLearningMode}
      guidedSteps={[
        { title: "Weigh Empty Bottle (m₁)", instruction: "Observe the empty specific gravity bottle mass m₁ = 24.50 g.", hint: "Start at stage 'Empty Bottle'.", isComplete: true },
        { title: "Fill with Cold Liquid (m₂)", instruction: "Click 'Fill Cold Liquid (t₁)' to measure m₂ at 25 °C.", hint: "Check the mass reading on the digital balance.", isComplete: stage === "filled" || stage === "heated" },
        { title: "Heat in Water Bath & Reweigh (m₃)", instruction: "Click 'Heat in Bath (t₂)' to let excess liquid overflow and measure m₃, then click 'Record Trial'.", hint: "Try varying t₂ between 65 °C and 90 °C.", isComplete: stage === "heated" && rows.length >= 1 },
      ]}
      guidedCompleted={guidedDone}
      onCompleteGuided={() => setGuidedDone(true)}
      independentChallenge={{
        prompt: `Calculate γ_a (in 10⁻⁴ °C⁻¹) for ${liq.name} heated from 25 °C to ${bathTemp} °C.`,
        fields: [
          { key: "ga", label: "γ_a (× 10⁻⁴ °C⁻¹)", unit: "×10⁻⁴/°C", expected: Number((gammaA * 1e4).toFixed(2)), tolerance: 0.35, hint: `Compute [(${m2.toFixed(2)} − ${m3.toFixed(2)}) / ((${m3.toFixed(2)} − ${m1.toFixed(2)}) × ${dt})] × 10⁴.` },
        ],
      }}
      independentPassed={indDone}
      onIndependentPassed={() => setIndDone(true)}
      renderVirtualLab={() => (
        <div className="space-y-3">
          <ThreeLabCanvas
            badgeText="3D Specific Gravity Bottle & Water Bath"
            statusPill={`Mass: ${liveMass.toFixed(2)} g • Temp: ${stage === "heated" ? bathTemp : t1} °C`}
            initialCamera={{ azimuth: 0.35, elevation: 0.25, distance: 7.2, lookAtY: 0.2 }}
            buildScene={(_scene, root) => {
              // Balance platform left
              const balBase = new THREE.Mesh(
                new THREE.BoxGeometry(2.1, 0.35, 1.6),
                new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.4 })
              );
              balBase.position.set(-1.7, -1.32, 0);
              root.add(balBase);
              const pan = new THREE.Mesh(
                new THREE.CylinderGeometry(0.65, 0.65, 0.08, 24),
                new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.8, roughness: 0.2 })
              );
              pan.position.set(-1.7, -1.08, 0);
              root.add(pan);

              // Water bath beaker right
              const bath = new THREE.Mesh(
                new THREE.CylinderGeometry(1.1, 1.05, 1.6, 32, 1, true),
                new THREE.MeshPhysicalMaterial({ color: 0xbae6fd, transparent: true, opacity: 0.35, side: THREE.DoubleSide })
              );
              bath.position.set(1.6, -0.68, 0);
              root.add(bath);
              const bathWater = new THREE.Mesh(
                new THREE.CylinderGeometry(1.03, 1.0, 1.1, 32),
                new THREE.MeshPhysicalMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.45 })
              );
              bathWater.position.set(1.6, -0.9, 0);
              root.add(bathWater);
              const heaterRing = new THREE.Mesh(
                new THREE.TorusGeometry(0.7, 0.07, 12, 32),
                new THREE.MeshStandardMaterial({ color: 0xf97316, emissive: 0x7c2d12, emissiveIntensity: 0.3 })
              );
              heaterRing.rotation.x = Math.PI / 2;
              heaterRing.position.set(1.6, -1.45, 0);
              root.add(heaterRing);

              // Specific gravity bottle group
              const bottle = new THREE.Group();
              const glassMat = new THREE.MeshPhysicalMaterial({ color: 0xf8fafc, transparent: true, opacity: 0.42, roughness: 0.08 });
              const body = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.45, 0.85, 24), glassMat);
              body.position.y = 0.45;
              bottle.add(body);
              const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, 0.36, 20), glassMat);
              neck.position.y = 1.02;
              bottle.add(neck);
              const liqMat = new THREE.MeshStandardMaterial({ color: liq.color, transparent: true, opacity: 0.82 });
              const liqFill = new THREE.Mesh(new THREE.CylinderGeometry(0.39, 0.41, 0.78, 24), liqMat);
              liqFill.position.y = 0.42;
              bottle.add(liqFill);
              bottle.position.set(-1.7, -1.04, 0);
              root.add(bottle);

              return (dt) => {
                const st = liveRef.current.stage;
                const targetX = st === "heated" ? 1.6 : -1.7;
                const targetY = st === "heated" ? -1.2 : -1.04;
                bottle.position.x += (targetX - bottle.position.x) * Math.min(1, dt * 5);
                bottle.position.y += (targetY - bottle.position.y) * Math.min(1, dt * 5);
                liqFill.visible = st !== "empty";
                liqFill.scale.y = st === "heated" ? 0.94 : 1.0;
                liqMat.color.set(liveRef.current.liqColor);
                (heaterRing.material as THREE.MeshStandardMaterial).emissiveIntensity = st === "heated" ? 1.6 : 0.15;
              };
            }}
          />

          <div className="grid grid-cols-1 md:grid-cols-4 gap-3 bg-slate-50 rounded-2xl p-3.5 border border-slate-200 items-end">
            <div>
              <label className="text-[11px] font-black uppercase text-slate-500 block mb-1">Test Liquid</label>
              <select
                value={liquidId}
                onChange={(e) => { setLiquidId(e.target.value); setStage("empty"); }}
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-bold"
              >
                {LIQUIDS.map((l) => <option key={l.id} value={l.id}>{l.name}</option>)}
              </select>
            </div>

            <div>
              <label className="text-[11px] font-black uppercase text-slate-500 block mb-1">Bath Temp t₂: {bathTemp} °C</label>
              <input type="range" min={60} max={92} step={2} value={bathTemp} onChange={(e) => setBathTemp(Number(e.target.value))} className="w-full accent-orange-500" />
            </div>

            <div className="flex gap-1.5 flex-wrap">
              <button type="button" onClick={() => setStage("empty")} className={`px-2.5 py-2 rounded-xl text-xs font-black cursor-pointer ${stage === "empty" ? "bg-slate-800 text-white" : "bg-white border border-slate-300"}`}>
                <Scale className="w-3.5 h-3.5 inline mr-1" />m₁
              </button>
              <button type="button" onClick={() => setStage("filled")} className={`px-2.5 py-2 rounded-xl text-xs font-black cursor-pointer ${stage === "filled" ? "bg-blue-600 text-white" : "bg-white border border-slate-300"}`}>
                Fill (m₂)
              </button>
              <button type="button" onClick={() => setStage("heated")} className={`px-2.5 py-2 rounded-xl text-xs font-black cursor-pointer ${stage === "heated" ? "bg-orange-600 text-white" : "bg-white border border-slate-300"}`}>
                <Flame className="w-3.5 h-3.5 inline mr-1" />Heat (m₃)
              </button>
            </div>

            <div className="flex justify-end gap-2">
              <button type="button" onClick={handleRecord} disabled={stage !== "heated"} className="px-3.5 py-2 rounded-xl bg-emerald-600 disabled:opacity-40 text-white text-xs font-black flex items-center gap-1 cursor-pointer">
                <Plus className="w-3.5 h-3.5" /> Record Trial
              </button>
              <button type="button" onClick={() => { setStage("empty"); setRows([]); }} className="px-2.5 py-2 rounded-xl bg-white border border-slate-300 text-slate-600 cursor-pointer">
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      )}
      observationColumns={[
        { key: "liquid", label: "Liquid" },
        { key: "m1", label: "m₁ (g)", align: "right" },
        { key: "m2", label: "m₂ (g)", align: "right" },
        { key: "m3", label: "m₃ (g)", align: "right" },
        { key: "dt", label: "Δt (°C)", align: "right" },
        { key: "ga", label: "γ_a (°C⁻¹)", align: "right" },
        { key: "gr", label: "γ_r (°C⁻¹)", align: "right" },
      ]}
      observationRows={obsRows}
      onDeleteRow={(id) => setRows((p) => p.filter((r) => r.id !== id))}
      onClearRows={() => setRows([])}
      calculations={[
        {
          title: "Apparent & Real Expansion Coefficients",
          formula: "γ_a = (m₂ − m₃) / [(m₃ − m₁)(t₂ − t₁)]; γ_r = γ_a + 3α_g",
          substitution: `(${m2.toFixed(2)} − ${m3.toFixed(2)}) / [(${m3.toFixed(2)} − ${m1.toFixed(2)}) × ${dt.toFixed(1)}]`,
          result: `γ_a = ${gammaA.toExponential(3)} °C⁻¹, γ_r = ${gammaR.toExponential(3)} °C⁻¹`,
        },
      ]}
      results={[
        { label: "Apparent Expansion (γ_a)", value: `${gammaA.toExponential(3)} °C⁻¹`, tone: "blue" },
        { label: "Glass Correction (3α_g)", value: `2.700e-5 °C⁻¹`, tone: "indigo" },
        { label: "Real Expansion (γ_r)", value: `${gammaR.toExponential(3)} °C⁻¹`, tone: "emerald" },
      ]}
    />
  );
};

export default ExpApparentExpansion;
