// experiments/physics11/Exp17SpecificHeat.tsx
// Experiment 17 (E17): Determination of Specific Heat Capacity of a Given
// (i) Solid and (ii) Liquid by the Method of Mixtures (NCERT kelm107.pdf, pp. 16-21).

import React, { useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { Flame, ArrowDownToLine, Plus, RotateCcw } from "lucide-react";
import { PhysicsLabShell, LabObservationRow } from "../../framework/PhysicsLabShell";
import { ThreeLabCanvas } from "../../framework/ThreeLabCanvas";
import {
  E17_CALORIMETER_MASS_G,
  E17_CALORIMETER_S,
  E17_LIQUIDS,
  E17_SOLIDS,
  E17_WATER_S,
  computeEquilibriumTempC,
  computeLiquidSpecificHeat,
  computeSolidSpecificHeat,
} from "./engines/batch4Engines";

interface E17Row {
  id: string;
  part: "solid" | "liquid";
  sampleName: string;
  t1: number;
  t2: number;
  t3: number;
  specificHeat: number;
}

export const Exp17SpecificHeat: React.FC = () => {
  const [learningMode, setLearningMode] = useState<"guided" | "independent">("guided");
  const [part, setPart] = useState<"solid" | "liquid">("solid");
  const [solidId, setSolidId] = useState<"copper" | "aluminium" | "lead">("copper");
  const [liquidId, setLiquidId] = useState<"turpentine" | "kerosene">("turpentine");
  const [stage, setStage] = useState<"initial" | "heated" | "mixed">("initial");
  const [guidedDone, setGuidedDone] = useState(false);
  const [indDone, setIndDone] = useState(false);
  const [rows, setRows] = useState<E17Row[]>([]);

  const m1G = E17_CALORIMETER_MASS_G; // 60 g copper calorimeter
  const mLiqG = 100.0; // 100 g water or unknown liquid => m2 = 160 g
  const m2G = m1G + mLiqG;
  const msG = 120.0; // 120 g solid shot
  const t1C = 25.0; // Initial cold temp
  const t2C = 98.0; // Steam heater temp

  const solid = E17_SOLIDS.find((s) => s.id === solidId) ?? E17_SOLIDS[0];
  const liquid = E17_LIQUIDS.find((l) => l.id === liquidId) ?? E17_LIQUIDS[0];

  const t3C = useMemo(() => {
    if (part === "solid") {
      return computeEquilibriumTempC(m1G, E17_CALORIMETER_S, mLiqG, E17_WATER_S, t1C, msG, solid.trueS, t2C);
    }
    // Part (ii): drop known Copper solid (0.386) into unknown liquid
    return computeEquilibriumTempC(m1G, E17_CALORIMETER_S, mLiqG, liquid.trueS, t1C, msG, 0.386, t2C);
  }, [part, solid.trueS, liquid.trueS]);

  const computedS = useMemo(() => {
    if (part === "solid") return computeSolidSpecificHeat(m1G, m2G, msG, t1C, t2C, t3C);
    return computeLiquidSpecificHeat(m1G, m2G, msG, 0.386, t1C, t2C, t3C);
  }, [part, t3C]);

  const currentCalTemp = stage === "mixed" ? t3C : t1C;
  const currentHeaterTemp = stage === "initial" ? 25.0 : t2C;

  const liveRef = useRef({ stage, solidColor: solid.color, liqColor: part === "solid" ? "#38bdf8" : liquid.color });
  liveRef.current = { stage, solidColor: solid.color, liqColor: part === "solid" ? "#38bdf8" : liquid.color };

  const handleRecord = () => {
    setRows((prev) => [
      ...prev,
      {
        id: `e17-${Date.now()}`,
        part,
        sampleName: part === "solid" ? solid.name.split(" (")[0] : liquid.name.split(" (")[0],
        t1: t1C,
        t2: t2C,
        t3: t3C,
        specificHeat: computedS,
      },
    ]);
  };

  const solidRows = rows.filter((r) => r.part === "solid");
  const liquidRows = rows.filter((r) => r.part === "liquid");

  const obsRows: LabObservationRow[] = rows.map((r) => ({
    id: r.id,
    cells: {
      part: r.part === "solid" ? "Part (i) Solid" : "Part (ii) Liquid",
      sample: r.sampleName,
      t1: r.t1.toFixed(1),
      t2: r.t2.toFixed(1),
      t3: r.t3.toFixed(2),
      s: r.specificHeat.toFixed(3),
    },
  }));

  return (
    <PhysicsLabShell
      experimentNumber={17}
      code="E17"
      sourcePdfRef="NCERT Class 11 Physics Lab Manual (2025–26) • kelm107.pdf, pp. 16–21 (Manual pp. 119–124)"
      overviewSummary="Heat solid metal shots in a 3D Regnault steam heater to 98 °C, transfer rapidly into an insulated copper calorimeter containing cold water or an unknown liquid, stir until steady equilibrium t₃, and calculate Specific Heat Capacity by the Method of Mixtures."
      aim="To determine the specific heat capacity of a given (i) solid and (ii) liquid by the method of mixtures."
      apparatus={[
        { name: "Copper Calorimeter & Wooden Insulating Jacket", spec: "Empty mass m₁ = 60 g, specific heat s_c = 0.386 J/(g·°C), with stirrer & lid" },
        { name: "Regnault Steam Heater", spec: "Heats 120 g solid shots steadily to t₂ = 98.0 °C" },
        { name: "Solid & Liquid Samples", spec: "Part (i): Copper, Aluminium, Lead shot in 100 g water; Part (ii): Turpentine Oil / Kerosene Oil" },
      ]}
      apparatusExplanation={[
        "The polished copper calorimeter sits inside a wool-lined wooden box to minimize radiative and convective heat loss to the room.",
        "Rapid transfer from the steam heater into the cold liquid ensures almost all heat lost by the hot solid is gained by the liquid + calorimeter.",
      ]}
      theory={[
        "Principle of Calorimetry (Method of Mixtures): In an insulated system with no phase change, Heat Lost by Hot Body = Heat Gained by Cold Liquid + Calorimeter.",
        "Part (i) Solid: s = [(m₁ s_c + (m₂ − m₁) s_w)(t₃ − t₁)] / [m_s (t₂ − t₃)]. Part (ii) Liquid (using known solid s): s_l = [m_s s (t₂ − t₃) − m₁ s_c (t₃ − t₁)] / [(m₂ − m₁)(t₃ − t₁)].",
      ]}
      formulae={[
        { name: "Principle of Calorimetry", formula: "Heat Lost = Heat Gained", units: "J" },
        { name: "Part (i): Solid Specific Heat", formula: "s = [(m₁ s_c + m_w s_w)(t₃ − t₁)] / [m_s (t₂ − t₃)]", units: "J/(g·°C) [×1000 = J/(kg·K)]" },
        { name: "Part (ii): Liquid Specific Heat", formula: "s_l = [m_s s (t₂ − t₃) − m₁ s_c (t₃ − t₁)] / [m_l (t₃ − t₁)]", units: "J/(g·°C)" },
      ]}
      procedure={[
        "Weigh empty calorimeter m₁ = 60 g, add 100 g cold water (m₂ = 160 g), and note initial temperature t₁ = 25.0 °C.",
        "Heat 120 g of chosen solid shot in the Regnault steam heater until steady temperature t₂ = 98.0 °C.",
        "Transfer the hot solid swiftly into the calorimeter without splashing, stir gently, and record steady equilibrium temperature t₃.",
        "Compute specific heat s, then switch to Part (ii) Liquid (Turpentine / Kerosene Oil) with known Copper shot and compute s_l.",
      ]}
      precautions={[
        "Transfer the hot solid swiftly from steam heater to calorimeter to avoid heat loss in air.",
        "Stir gently without splashing and avoid touching thermometer bulb to calorimeter walls.",
      ]}
      sourcesOfError={[
        "Heat lost to air during transfer of the hot solid.",
        "Small radiative heat exchange through the calorimeter lid.",
      ]}
      discussion={[
        "Note: In the source NCERT PDF kelm107.pdf p. 16, the Aim heading contains a minor print typo ('given (i) and solid (ii) a liquid'); normalized cleanly while adhering strictly to NCERT Part (i) and Part (ii) equations.",
      ]}
      selfAssessment={[
        "Why is copper preferred over glass for making the calorimeter vessel?",
        "Why does Aluminium raise the water temperature much more than an equal mass of Lead?",
      ]}
      vivaQuestions={[
        {
          id: "e17-q1",
          topic: "Principle of Mixtures",
          question: "The Method of Mixtures in calorimetry is a direct application of which fundamental conservation law?",
          options: ["Conservation of Thermal Energy (Heat Lost = Heat Gained)", "Conservation of Momentum", "Boyle's Law", "Stokes' Law"],
          correctIndex: 0,
          modelAnswer: "Conservation of Energy: in a thermally isolated calorimeter, heat lost by the hot solid equals heat gained by the cold liquid and calorimeter.",
          explanation: "Valid when no phase change or external heat leak occurs.",
        },
        {
          id: "e17-q2",
          topic: "Copper Calorimeter",
          question: "Why is a calorimeter normally made of thin polished copper?",
          options: [
            "Copper has low specific heat (absorbs little heat itself) and high thermal conductivity (equilibrates quickly), while polishing reduces radiation loss.",
            "Copper has the highest specific heat of all metals.",
            "Copper does not conduct heat.",
            "Copper is transparent.",
          ],
          correctIndex: 0,
          modelAnswer: "Low specific heat (0.386 J/g°C), rapid thermal conduction, and low radiative emissivity when polished.",
          explanation: "Minimizes both calorimeter heat capacity and equilibration lag.",
        },
      ]}
      learningMode={learningMode}
      onChangeLearningMode={setLearningMode}
      guidedSteps={[
        {
          title: "Heat Solid Shot in Regnault Steam Heater",
          instruction: "Click '1. Heat Solid to 98 °C' to raise the solid shot to steady steam temperature t₂.",
          hint: "Click the 'Heat Solid' button below.",
          isComplete: stage === "heated" || stage === "mixed",
        },
        {
          title: "Transfer Hot Solid into Calorimeter & Stir",
          instruction: "Click '2. Transfer to Calorimeter' and observe final steady mixture temperature t₃.",
          hint: "Click 'Transfer to Calorimeter' below.",
          isComplete: stage === "mixed",
        },
        {
          title: "Record Both Part (i) Solid & Part (ii) Liquid",
          instruction: "Record at least one solid trial in Part (i) and one liquid trial in Part (ii).",
          hint: `Solid trials: ${solidRows.length}, Liquid trials: ${liquidRows.length}.`,
          isComplete: solidRows.length >= 1 && liquidRows.length >= 1,
        },
      ]}
      guidedCompleted={guidedDone}
      onCompleteGuided={() => setGuidedDone(true)}
      independentChallenge={{
        prompt: `m₁ = 60 g (s_c = 0.386), m_liq = 100 g, m_s = 120 g, t₁ = 25.0 °C, t₂ = 98.0 °C, equilibrium t₃ = ${t3C.toFixed(
          2
        )} °C. Compute specific heat capacity in J/(g·°C).`,
        fields: [
          {
            key: "s",
            label: part === "solid" ? "Solid Specific Heat s" : "Liquid Specific Heat s_l",
            unit: "J/(g·°C)",
            expected: computedS,
            tolerance: 0.05,
            hint: `Substitute into the NCERT Method of Mixtures formula ⇒ ${computedS.toFixed(3)} J/(g·°C).`,
          },
        ],
      }}
      independentPassed={indDone}
      onIndependentPassed={() => {
        setIndDone(true);
        handleRecord();
      }}
      observationColumns={[
        { key: "part", label: "Part" },
        { key: "sample", label: "Sample" },
        { key: "t1", label: "Cold t₁ (°C)", align: "right" },
        { key: "t2", label: "Hot t₂ (°C)", align: "right" },
        { key: "t3", label: "Mix t₃ (°C)", align: "right" },
        { key: "s", label: "Sp. Heat (J/g°C)", align: "right" },
      ]}
      observationRows={obsRows}
      onDeleteRow={(id) => setRows((p) => p.filter((x) => x.id !== id))}
      onClearRows={() => setRows([])}
      minTrialsRecommended={2}
      calculations={[
        ...(solidRows.length > 0
          ? [
              {
                title: `Part (i): Solid Specific Heat (${solidRows[solidRows.length - 1].sampleName})`,
                formula: "s = [(m₁ s_c + m_w s_w)(t₃ − t₁)] / [m_s (t₂ − t₃)]",
                substitution: `[(60×0.386 + 100×4.186)×(${solidRows[solidRows.length - 1].t3} − 25)] / [120×(98 − ${solidRows[solidRows.length - 1].t3})]`,
                result: `s = ${solidRows[solidRows.length - 1].specificHeat.toFixed(3)} J/(g·°C) = ${(
                  solidRows[solidRows.length - 1].specificHeat * 1000
                ).toFixed(0)} J/(kg·K)`,
              },
            ]
          : []),
        ...(liquidRows.length > 0
          ? [
              {
                title: `Part (ii): Liquid Specific Heat (${liquidRows[liquidRows.length - 1].sampleName})`,
                formula: "s_l = [m_s s (t₂ − t₃) − m₁ s_c (t₃ − t₁)] / [m_l (t₃ − t₁)]",
                substitution: `[120×0.386×(98 − ${liquidRows[liquidRows.length - 1].t3}) − 60×0.386×(${liquidRows[liquidRows.length - 1].t3} − 25)] / [100×(${liquidRows[liquidRows.length - 1].t3} − 25)]`,
                result: `s_l = ${liquidRows[liquidRows.length - 1].specificHeat.toFixed(3)} J/(g·°C) = ${(
                  liquidRows[liquidRows.length - 1].specificHeat * 1000
                ).toFixed(0)} J/(kg·K)`,
              },
            ]
          : []),
      ]}
      results={[
        {
          label: "Part (i): Solid Specific Heat",
          value: solidRows.length ? `${solidRows[solidRows.length - 1].specificHeat.toFixed(3)} J/g°C` : "Pending",
          subtext: solidRows.length ? solidRows[solidRows.length - 1].sampleName : "Run Part (i)",
          tone: "blue",
        },
        {
          label: "Part (ii): Liquid Specific Heat",
          value: liquidRows.length ? `${liquidRows[liquidRows.length - 1].specificHeat.toFixed(3)} J/g°C` : "Pending",
          subtext: liquidRows.length ? liquidRows[liquidRows.length - 1].sampleName : "Run Part (ii)",
          tone: "emerald",
        },
      ]}
      renderVirtualLab={() => (
        <div className="space-y-4">
          <ThreeLabCanvas
            badgeText="3D Regnault Steam Heater & Calorimeter (E17)"
            statusPill={
              stage === "initial"
                ? `Cold t₁ = ${t1C} °C`
                : stage === "heated"
                ? `Heated to t₂ = ${t2C} °C — Ready to Transfer!`
                : `Thermal Equilibrium t₃ = ${t3C.toFixed(2)} °C`
            }
            initialCamera={{ azimuth: 0.22, elevation: 0.25, distance: 8.6, lookAtY: 0.2 }}
            buildScene={(_scene, root) => {
              const copper = new THREE.MeshStandardMaterial({ color: 0xc87544, metalness: 0.84, roughness: 0.24 });
              const wood = new THREE.MeshStandardMaterial({ color: 0x78350f, transparent: true, opacity: 0.42, roughness: 0.7 });
              const heaterMat = new THREE.MeshStandardMaterial({ color: 0x475569, metalness: 0.7, roughness: 0.35 });
              const liqMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.65 });
              const shotMat = new THREE.MeshStandardMaterial({ color: 0xc87544, metalness: 0.85, roughness: 0.25 });

              // Left: Steam Regnault Heater
              const heater = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 0.85, 2.6, 28), heaterMat);
              heater.position.set(-2.0, 0.2, 0);
              root.add(heater);

              const flame = new THREE.Mesh(
                new THREE.ConeGeometry(0.28, 0.75, 16),
                new THREE.MeshBasicMaterial({ color: 0xf97316 })
              );
              flame.position.set(-2.0, -1.5, 0);
              root.add(flame);

              // Right: Wooden Insulating Box + Copper Calorimeter + Liquid
              const woodBox = new THREE.Mesh(new THREE.BoxGeometry(2.6, 2.2, 2.6), wood);
              woodBox.position.set(1.7, -0.8, 0);
              root.add(woodBox);

              const cal = new THREE.Mesh(new THREE.CylinderGeometry(0.88, 0.88, 1.85, 28, 1, true), copper);
              cal.position.set(1.7, -0.85, 0);
              root.add(cal);

              const liq = new THREE.Mesh(new THREE.CylinderGeometry(0.82, 0.82, 1.25, 28), liqMat);
              liq.position.set(1.7, -1.1, 0);
              root.add(liq);

              // Solid Metal Shot Cluster (moves from heater into calorimeter!)
              const shots = new THREE.Mesh(new THREE.DodecahedronGeometry(0.36, 1), shotMat);
              root.add(shots);

              let sx = -2.0;
              let sy = 0.8;
              return (_dt, elapsed) => {
                const cur = liveRef.current;
                shotMat.color.set(cur.solidColor);
                liqMat.color.set(cur.liqColor);
                flame.visible = cur.stage === "heated";
                flame.scale.y = 0.85 + 0.2 * Math.sin(elapsed * 14);

                const tx = cur.stage === "mixed" ? 1.7 : -2.0;
                const ty = cur.stage === "mixed" ? -1.35 : 0.8;
                sx += (tx - sx) * 0.12;
                sy += (ty - sy) * 0.12;
                shots.position.set(sx, sy, 0);
              };
            }}
          />

          <div className="bg-white rounded-2xl border border-slate-200 p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="inline-flex rounded-xl bg-slate-100 p-1">
                <button
                  type="button"
                  onClick={() => {
                    setPart("solid");
                    setStage("initial");
                  }}
                  className={`px-3 py-1 rounded-lg text-xs font-black cursor-pointer ${
                    part === "solid" ? "bg-blue-600 text-white" : "text-slate-600"
                  }`}
                >
                  Part (i): Solid Specific Heat
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setPart("liquid");
                    setStage("initial");
                  }}
                  className={`px-3 py-1 rounded-lg text-xs font-black cursor-pointer ${
                    part === "liquid" ? "bg-emerald-600 text-white" : "text-slate-600"
                  }`}
                >
                  Part (ii): Liquid Specific Heat
                </button>
              </div>

              <div className="text-xs font-mono font-bold text-slate-700">
                Heater: <span className="text-orange-600">{currentHeaterTemp.toFixed(1)}°C</span> • Calorimeter:{" "}
                <span className="text-blue-700">{currentCalTemp.toFixed(2)}°C</span>
              </div>
            </div>

            {part === "solid" ? (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                {E17_SOLIDS.map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => {
                      setSolidId(s.id);
                      setStage("initial");
                    }}
                    className={`p-2 rounded-xl border text-xs font-bold cursor-pointer ${
                      solidId === s.id ? "bg-slate-900 text-white border-slate-900" : "bg-slate-50 text-slate-700 border-slate-200"
                    }`}
                  >
                    {s.name}
                  </button>
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {E17_LIQUIDS.map((l) => (
                  <button
                    key={l.id}
                    type="button"
                    onClick={() => {
                      setLiquidId(l.id);
                      setStage("initial");
                    }}
                    className={`p-2 rounded-xl border text-xs font-bold cursor-pointer ${
                      liquidId === l.id ? "bg-slate-900 text-white border-slate-900" : "bg-slate-50 text-slate-700 border-slate-200"
                    }`}
                  >
                    {l.name}
                  </button>
                ))}
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setStage("heated")}
                  className="px-3.5 py-1.5 rounded-xl bg-orange-500 hover:bg-orange-600 text-white text-xs font-black flex items-center gap-1 cursor-pointer"
                >
                  <Flame className="w-3.5 h-3.5" /> 1. Heat Solid to 98.0 °C
                </button>
                <button
                  type="button"
                  disabled={stage === "initial"}
                  onClick={() => setStage("mixed")}
                  className="px-3.5 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-40 text-white text-xs font-black flex items-center gap-1 cursor-pointer"
                >
                  <ArrowDownToLine className="w-3.5 h-3.5" /> 2. Transfer to Calorimeter
                </button>
                <button
                  type="button"
                  onClick={() => setStage("initial")}
                  className="px-2.5 py-1.5 rounded-xl bg-slate-100 text-xs font-bold flex items-center gap-1 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" /> Reset
                </button>
              </div>

              {learningMode === "guided" && stage === "mixed" && (
                <button
                  type="button"
                  onClick={handleRecord}
                  className="px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black flex items-center gap-1 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" /> Record Calorimetry Trial
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    />
  );
};

export default Exp17SpecificHeat;
