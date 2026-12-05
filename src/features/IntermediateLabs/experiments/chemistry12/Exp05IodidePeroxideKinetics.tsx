// experiments/chemistry12/Exp05IodidePeroxideKinetics.tsx
// CBSE 2026-27 Section B.2(a) | NCERT Class 12 Lab Manual Exp 2.2 (lelm102.pdf pp. 5-7)
// Effect of Concentration of Iodide Ions on the Rate of Reaction Between Iodide Ions and Hydrogen Peroxide.

import React, { useMemo, useRef, useState } from "react";
import { ThreeLabCanvas } from "../../framework/ThreeLabCanvas";
import { ChemistryLabShell } from "../../framework/chemistry/ChemistryLabShell";
import { createConicalFlask3D, createReagentBottle3D } from "../../framework/chemistry/chemistryApparatus3D";
import { computeIodidePeroxideClock } from "../../framework/chemistry/chemistryEngines";
import type { LabObservationRow, LabCalculationBlock, LabResultCard } from "../../framework/PhysicsLabShell";
import type { PhysicsGraphSpec } from "../../framework/PhysicsGraphEngine";

export const Exp05IodidePeroxideKinetics: React.FC = () => {
  const [mode, setMode] = useState<"guided" | "independent">("guided");
  const [guidedDone, setGuidedDone] = useState(false);
  const [indDone, setIndDone] = useState(false);

  const [volKIMl, setVolKIMl] = useState<number>(20); // 5, 10, 15, 20, 25 mL of 0.1 M KI
  const [flashed, setFlashed] = useState<boolean>(false);
  const [trials, setTrials] = useState<{ conc: number; time: number; rate: number }[]>([]);
  const [rows, setRows] = useState<LabObservationRow[]>([]);

  const res = computeIodidePeroxideClock(volKIMl, 100);
  const sceneRef = useRef({ flashed });
  sceneRef.current = { flashed };

  const runTrial = () => {
    setFlashed(true);
    setTrials((prev) => [...prev, { conc: res.kiConcM, time: res.timeSec, rate: res.rateInvT }].sort((a, b) => a.conc - b.conc));
    setRows((prev) => [
      ...prev,
      {
        id: `ip-${Date.now()}`,
        cells: {
          kiVol: `${volKIMl} mL (0.1 M KI)`,
          conc: `${res.kiConcM.toFixed(4)} M`,
          time: `${res.timeSec.toFixed(1)} s`,
          rate: `${res.rateInvT.toFixed(4)} s⁻¹`,
        },
      },
    ]);
  };

  const graphs: PhysicsGraphSpec[] = useMemo(() => {
    if (trials.length < 2) return [];
    return [
      {
        id: "ki-h2o2-rate",
        title: "Rate (1/t) vs [I⁻] for H₂O₂ + 2 I⁻ + 2 H⁺ → I₂ + 2 H₂O",
        xLabel: "Initial [I⁻] Concentration",
        yLabel: "Relative Rate (1/t)",
        xUnit: "M",
        yUnit: "s⁻¹",
        points: trials.map((t) => ({ x: t.conc, y: t.rate })),
        mode: "linear",
      },
    ];
  }, [trials]);

  const calculations: LabCalculationBlock[] = useMemo(
    () =>
      trials.length === 0
        ? []
        : [
            {
              title: "First-Order Dependence on [I⁻]",
              formula: "Rate = k [H₂O₂][I⁻]  ⇒  At constant [H₂O₂], 1/t ∝ [I⁻]",
              substitution: `At [I⁻] = ${res.kiConcM.toFixed(4)} M: Blue-black starch–I₂ flash at t = ${res.timeSec.toFixed(1)} s`,
              result: `Relative Rate = ${res.rateInvT.toFixed(4)} s⁻¹`,
            },
          ],
    [trials.length, res]
  );

  const results: LabResultCard[] = [
    { label: "Blue-Black Flash Time (t)", value: `${res.timeSec.toFixed(1)} s`, subtext: `[I⁻] = ${res.kiConcM.toFixed(4)} M`, tone: "emerald" },
    { label: "Relative Rate (1/t)", value: `${res.rateInvT.toFixed(4)} s⁻¹`, subtext: "Linear plot confirms 1st order in [I⁻]", tone: "blue" },
  ];

  return (
    <ChemistryLabShell
      experimentNumber={5}
      code="C12-E05"
      cbseSection="B.2(a)"
      sourcePdfRef="NCERT Class XII Chemistry Lab Manual Exp 2.2 (lelm102.pdf pp. 5–7)"
      overviewSummary="Time the sudden blue-black starch–iodine flash in the H₂O₂ + I⁻ clock reaction across varying KI concentrations (5–25 mL in 100 mL total) to prove first-order kinetics with respect to iodide ions."
      aim="To study the effect of variation in concentration of iodide ions (I⁻) on the rate of reaction of iodide ions with hydrogen peroxide (H₂O₂) at room temperature."
      chemicals={[
        { name: "0.1 M KI & 3% H₂O₂ Solution", spec: "5–25 mL KI varied; H₂O₂ held constant" },
        { name: "0.04 M Na₂S₂O₃ & Fresh Starch Indicator", spec: "Fixed Na₂S₂O₃ delays I₂ appearance until consumed" },
        { name: "2.5 M H₂SO₄", spec: "Provides acidic medium (H⁺)" },
      ]}
      apparatus={[
        { name: "250 mL Conical Flasks & Burettes", spec: "Total volume fixed at 100 mL per flask" },
        { name: "Stopwatch", spec: "Records exact sudden blue-black colour flash" },
      ]}
      theory={[
        "Hydrogen peroxide oxidises I⁻ to I₂ in acidic medium: H₂O₂ + 2 I⁻ + 2 H⁺ → 2 H₂O + I₂.",
        "A small fixed amount of Na₂S₂O₃ reduces liberated I₂ immediately back to I⁻ (I₂ + 2 S₂O₃²⁻ → 2 I⁻ + S₄O₆²⁻). The instant all S₂O₃²⁻ is consumed, free I₂ complexes with starch turning the flask suddenly deep blue-black!",
      ]}
      equations={[
        { title: "Rate-Determining Oxidation + Thiosulphate Clock", equation: "H₂O₂ + 2 I⁻ + 2 H⁺ → I₂ + 2 H₂O;   I₂ + Starch → Deep Blue-Black Complex", conditions: "Fixed [H₂O₂], [H⁺], [S₂O₃²⁻], Room Temp", observation: `Sudden colourless → deep blue-black flash at t = ${res.timeSec.toFixed(1)} s.` },
      ]}
      formulae={[
        { name: "Rate Law", formula: "Rate = k [H₂O₂][I⁻]  ⇒  1/t ∝ [I⁻]", units: "s⁻¹", notes: "Straight-line graph through origin" },
      ]}
      procedure={[
        "Mix fixed volumes of 2.5 M H₂SO₄, 0.04 M Na₂S₂O₃ (10 mL), starch indicator, and varying volumes of 0.1 M KI (5, 10, 15, 20, 25 mL) made up with distilled water to 95 mL.",
        "Add 5 mL of H₂O₂, start the stopwatch immediately, swirl, and stop the instant the sudden deep blue-black colour flashes.",
        "Plot 1/t vs [I⁻] to verify first-order linear dependence.",
      ]}
      precautions={[
        "Always use freshly prepared starch solution and keep Na₂S₂O₃ volume identical in every trial.",
      ]}
      sourcesOfError={[
        "Using decomposed old H₂O₂ solution lengthens all reaction times.",
      ]}
      vivaQuestions={[
        {
          id: "c12e5-v1",
          topic: "Clock Role of Na₂S₂O₃",
          question: "Why is a small fixed volume of sodium thiosulphate (Na₂S₂O₃) added in the I⁻ + H₂O₂ kinetics experiment?",
          options: ["To acidify the flask", "It immediately consumes liberated I₂ back to I⁻ until a fixed mole count of I₂ has formed, creating a sharp blue-black clock endpoint", "To precipitate starch", "To act as a catalyst"],
          correctIndex: 1,
          modelAnswer: "Na₂S₂O₃ delays the blue-black starch–iodine colour until a fixed, identical quantity of I₂ has been produced in every trial.",
          explanation: "Without Na₂S₂O₃, blue colour appears instantaneously at t = 0 and cannot be timed!",
        },
      ]}
      learningMode={mode}
      onChangeLearningMode={setMode}
      guidedSteps={[
        { title: "Run 3+ KI Concentrations", instruction: "Run trials at 10 mL, 15 mL, and 25 mL of 0.1 M KI to generate the linear 1/t vs [I⁻] kinetics graph.", hint: "Record at least 3 different KI volumes.", isComplete: trials.length >= 3 },
      ]}
      guidedCompleted={guidedDone}
      onCompleteGuided={() => setGuidedDone(true)}
      independentChallenge={{
        prompt: "When 20 mL of 0.1 M KI (0.020 M) flashes blue-black in 42.0 s, what flash time is predicted for 10 mL of 0.1 M KI (0.010 M)?",
        numericFields: [
          { key: "t", label: "Predicted Flash Time at 0.010 M KI", unit: "s", expected: 84.0, tolerance: 2.0, hint: "Halving [I⁻] halves rate and doubles time t." },
        ],
      }}
      independentPassed={indDone}
      onIndependentPassed={() => setIndDone(true)}
      liveReaction={{
        title: `Iodide–Peroxide Clock ([I⁻] = ${res.kiConcM.toFixed(4)} M)`,
        reactants: `${volKIMl} mL 0.1 M KI + H₂O₂ + H₂SO₄ + Fixed Na₂S₂O₃ + Starch`,
        products: flashed ? "Deep Blue-Black Starch–I₂ Complex!" : "Colourless (S₂O₃²⁻ scavenging I₂)",
        equation: "H₂O₂ + 2 I⁻ + 2 H⁺ → I₂ + 2 H₂O",
        conditions: `Total Vol = 100 mL • Room Temp (25°C)`,
        observation: flashed ? `Sudden Blue-Black flash at t = ${res.timeSec.toFixed(1)} s (Rate 1/t = ${res.rateInvT.toFixed(4)} s⁻¹)` : "Click Run Clock Trial to add H₂O₂.",
        explanation: "Doubling [I⁻] doubles the rate of I₂ production, halving the clock flash time.",
        accentHex: flashed ? "#1e3a8a" : "#38bdf8",
      }}
      renderVirtualLab={() => (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          <div className="lg:col-span-7">
            <ThreeLabCanvas
              badgeText="3D Iodide–Hydrogen Peroxide Clock Flask"
              statusPill={flashed ? `FLASHED AT ${res.timeSec.toFixed(1)} s` : `[I⁻] = ${res.kiConcM.toFixed(4)} M`}
              initialCamera={{ azimuth: 0.22, elevation: 0.2, distance: 6.2, lookAtY: -0.9 }}
              buildScene={(_scene, root) => {
                const flask = createConicalFlask3D(0.85, 1.75, "#e0f2fe", 0.62);
                flask.group.position.set(-0.3, -2.35, 0);
                root.add(flask.group);

                const h2o2Bottle = createReagentBottle3D("#e0f2fe", true);
                h2o2Bottle.position.set(1.6, -2.4, 0.1);
                root.add(h2o2Bottle);

                return () => {
                  flask.setLiquid(0.64, sceneRef.current.flashed ? "#1e1b4b" : "#e0f2fe", sceneRef.current.flashed ? 0.96 : 0.45);
                };
              }}
            />
          </div>

          <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-4 flex flex-col justify-between gap-3">
            <div className="space-y-3">
              <label className="block text-xs font-bold text-slate-700">
                Volume of 0.1 M KI (in 100 mL total): <span className="font-mono text-indigo-700">{volKIMl} mL ({res.kiConcM.toFixed(4)} M)</span>
                <input type="range" min={5} max={25} step={5} value={volKIMl} onChange={(e) => { setVolKIMl(parseInt(e.target.value, 10)); setFlashed(false); }} className="w-full accent-indigo-600 mt-1" />
              </label>
              <div className="p-3 rounded-xl bg-indigo-50 border border-indigo-200 text-xs">
                <strong>Clock Time:</strong> <span className="font-mono">{res.timeSec.toFixed(1)} s</span> • <strong>1/t:</strong> <span className="font-mono">{res.rateInvT.toFixed(4)} s⁻¹</span>
              </div>
            </div>
            <button
              type="button"
              onClick={runTrial}
              className="w-full px-4 py-2.5 rounded-xl bg-indigo-700 hover:bg-indigo-800 text-white text-xs font-black cursor-pointer"
            >
              Add H₂O₂, Time Blue-Black Flash & Record
            </button>
          </div>
        </div>
      )}
      observationColumns={[
        { key: "kiVol", label: "0.1 M KI Volume" },
        { key: "conc", label: "[I⁻] Molarity", align: "right" },
        { key: "time", label: "Flash Time (t)", align: "right" },
        { key: "rate", label: "Rate (1/t)", align: "right" },
      ]}
      observationRows={rows}
      onDeleteRow={(id) => setRows((prev) => prev.filter((r) => r.id !== id))}
      onClearRows={() => {
        setRows([]);
        setTrials([]);
      }}
      calculations={calculations}
      graphs={graphs}
      results={results}
    />
  );
};
