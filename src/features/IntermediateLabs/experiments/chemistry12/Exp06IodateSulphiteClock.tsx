// experiments/chemistry12/Exp06IodateSulphiteClock.tsx
// CBSE 2026-27 Section B.2(b) | NCERT Class 12 Lab Manual Exp 2.3 (lelm102.pdf pp. 8-11)
// Landolt Iodine Clock Reaction Between Potassium Iodate (KIO3) and Sodium Sulphite (Na2SO3) Using Starch.

import React, { useMemo, useRef, useState } from "react";
import { ThreeLabCanvas } from "../../framework/ThreeLabCanvas";
import { ChemistryLabShell } from "../../framework/chemistry/ChemistryLabShell";
import { createConicalFlask3D, createBeaker3D } from "../../framework/chemistry/chemistryApparatus3D";
import { computeIodateSulphiteClock } from "../../framework/chemistry/chemistryEngines";
import type { LabObservationRow, LabCalculationBlock, LabResultCard } from "../../framework/PhysicsLabShell";
import type { PhysicsGraphSpec } from "../../framework/PhysicsGraphEngine";

export const Exp06IodateSulphiteClock: React.FC = () => {
  const [mode, setMode] = useState<"guided" | "independent">("guided");
  const [guidedDone, setGuidedDone] = useState(false);
  const [indDone, setIndDone] = useState(false);

  const [volKIO3Ml, setVolKIO3Ml] = useState<number>(25); // 10..50 mL of 0.05 M KIO3
  const [flashed, setFlashed] = useState<boolean>(false);
  const [trials, setTrials] = useState<{ conc: number; time: number; rate: number }[]>([]);
  const [rows, setRows] = useState<LabObservationRow[]>([]);

  const res = computeIodateSulphiteClock(volKIO3Ml);
  const sceneRef = useRef({ flashed });
  sceneRef.current = { flashed };

  const runClock = () => {
    setFlashed(true);
    setTrials((prev) => [...prev, { conc: res.kio3ConcM, time: res.timeSec, rate: res.rateInvT }].sort((a, b) => a.conc - b.conc));
    setRows((prev) => [
      ...prev,
      {
        id: `clk-${Date.now()}`,
        cells: {
          vol: `${volKIO3Ml} mL (0.05 M KIO₃)`,
          conc: `${res.kio3ConcM.toFixed(4)} M`,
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
        id: "kio3-clock-graph",
        title: "Landolt Clock Rate (1/t) vs [KIO₃] Concentration",
        xLabel: "[KIO₃]",
        yLabel: "Rate (1/t)",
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
              title: "Landolt Iodine Clock Kinetics",
              formula: "Rate ∝ 1/t = k · [IO₃⁻] (at fixed [SO₃²⁻] & [H⁺])",
              substitution: `At [KIO₃] = ${res.kio3ConcM.toFixed(4)} M: Sudden blue-black colour at t = ${res.timeSec.toFixed(1)} s`,
              result: `Rate (1/t) = ${res.rateInvT.toFixed(4)} s⁻¹`,
            },
          ],
    [trials.length, res]
  );

  const results: LabResultCard[] = [
    { label: "Clock Induction Time (t)", value: `${res.timeSec.toFixed(1)} s`, subtext: `[KIO₃] = ${res.kio3ConcM.toFixed(4)} M`, tone: "emerald" },
    { label: "Reaction Rate (1/t)", value: `${res.rateInvT.toFixed(4)} s⁻¹`, subtext: "Directly proportional to [KIO₃]", tone: "blue" },
  ];

  return (
    <ChemistryLabShell
      experimentNumber={6}
      code="C12-E06"
      cbseSection="B.2(b)"
      sourcePdfRef="NCERT Class XII Chemistry Lab Manual Exp 2.3 (lelm102.pdf pp. 8–11)"
      overviewSummary="Perform the dramatic Landolt Iodine Clock reaction between Potassium Iodate (KIO₃) and acidified Sodium Sulphite (Na₂SO₃) using starch indicator, timing the instantaneous colourless → blue-black flash across KIO₃ concentrations."
      aim="To study the rate of reaction between potassium iodate (KIO₃) and sodium sulphite (Na₂SO₃) using starch solution as indicator (clock reaction)."
      chemicals={[
        { name: "0.05 M Potassium Iodate (KIO₃)", spec: "10, 20, 25, 30, 40, 50 mL diluted to 100 mL" },
        { name: "0.02 M Acidified Sodium Sulphite (Na₂SO₃ + H₂SO₄)", spec: "Fixed aliquot per trial" },
        { name: "Fresh 1% Starch Indicator", spec: "Sharp blue-black complex with liberated I₂" },
      ]}
      apparatus={[
        { name: "250 mL Conical Flask & Beakers", spec: "Rapid mixing + white background" },
        { name: "Stopwatch & Burettes", spec: "0.1 s resolution" },
      ]}
      theory={[
        "Step 1 (Slow): IO₃⁻ + 3 SO₃²⁻ → I⁻ + 3 SO₄²⁻. Step 2 (Fast): IO₃⁻ + 5 I⁻ + 6 H⁺ → 3 I₂ + 3 H₂O.",
        "Step 3 (Instantaneous): Any I₂ formed is reduced back to I⁻ by remaining SO₃²⁻ (I₂ + SO₃²⁻ + H₂O → 2 I⁻ + SO₄²⁻ + 2 H⁺). The moment all SO₃²⁻ is exhausted, I₂ accumulates suddenly and turns starch deep blue-black!",
      ]}
      equations={[
        { title: "3-Step Landolt Iodine Clock Mechanism", equation: "IO₃⁻ + 3 SO₃²⁻ → I⁻ + 3 SO₄²⁻;   IO₃⁻ + 5 I⁻ + 6 H⁺ → 3 I₂ + 3 H₂O;   I₂ + Starch → Blue-Black", conditions: `[KIO₃] = ${res.kio3ConcM.toFixed(4)} M, acidic medium`, observation: `Instantaneous blue-black flash at t = ${res.timeSec.toFixed(1)} s.` },
      ]}
      formulae={[
        { name: "Clock Rate Relation", formula: "Rate ∝ 1/t ∝ [KIO₃]", units: "s⁻¹", notes: "Higher [KIO₃] shortens induction period proportionally" },
      ]}
      procedure={[
        "Take 10, 20, 30, 40, and 50 mL of 0.05 M KIO₃ diluted with water + starch in separate flasks.",
        "Rapidly pour the fixed acidified Na₂SO₃ solution into the flask and start the stopwatch simultaneously.",
        "Stop the watch at the exact instantaneous blue-black flash and plot 1/t vs [KIO₃].",
      ]}
      precautions={[
        "Prepare Na₂SO₃ solution freshly (it oxidises slowly to Na₂SO₄ on standing in air).",
        "Keep total reaction volume constant across all trials.",
      ]}
      sourcesOfError={[
        "Stale oxidised Na₂SO₃ solution reduces available sulphite and prematurely triggers the clock.",
      ]}
      vivaQuestions={[
        {
          id: "c12e6-v1",
          topic: "Clock Mechanism",
          question: "Why does the blue-black colour appear abruptly after a delay instead of gradually from t = 0?",
          options: ["Starch melts slowly", "Remaining SO₃²⁻ instantly reduces all I₂ back to I⁻; free I₂ appears only at the exact instant SO₃²⁻ is completely consumed", "KIO₃ is insoluble", "Temperature drops"],
          correctIndex: 1,
          modelAnswer: "SO₃²⁻ scavenges I₂ faster than it is produced; once SO₃²⁻ reaches zero, excess I₂ instantly complexes with starch to flash blue-black.",
          explanation: "This sharp induction period gives the reaction the name 'Iodine Clock Reaction'.",
        },
      ]}
      learningMode={mode}
      onChangeLearningMode={setMode}
      guidedSteps={[
        { title: "Run 3+ KIO₃ Concentrations", instruction: "Measure the clock flash time at 15 mL, 25 mL, and 45 mL of 0.05 M KIO₃ to plot 1/t vs [KIO₃].", hint: "Record at least 3 trials.", isComplete: trials.length >= 3 },
      ]}
      guidedCompleted={guidedDone}
      onCompleteGuided={() => setGuidedDone(true)}
      independentChallenge={{
        prompt: "At 25 mL of 0.05 M KIO₃ (0.0125 M), the blue-black flash occurs at 32.0 s. Calculate the predicted flash time at 50 mL (0.0250 M, double concentration).",
        numericFields: [
          { key: "t", label: "Predicted Flash Time at 0.0250 M KIO₃", unit: "s", expected: 16.0, tolerance: 1.0, hint: "Doubling [KIO₃] doubles rate and halves time t." },
        ],
      }}
      independentPassed={indDone}
      onIndependentPassed={() => setIndDone(true)}
      liveReaction={{
        title: `Landolt Clock Reaction ([KIO₃] = ${res.kio3ConcM.toFixed(4)} M)`,
        reactants: `${volKIO3Ml} mL 0.05 M KIO₃ + Acidified Na₂SO₃ + Starch`,
        products: flashed ? "Instantaneous Blue-Black Starch–I₂ Flash!" : "Induction period (colourless)",
        equation: "IO₃⁻ + 5 I⁻ + 6 H⁺ → 3 I₂ + 3 H₂O",
        conditions: "Room Temp (25°C) • Total Vol = 100 mL",
        observation: flashed ? `Flashed deep blue-black at t = ${res.timeSec.toFixed(1)} s` : "Click Mix & Start Clock.",
        explanation: "Rate increases linearly with [KIO₃].",
        accentHex: flashed ? "#312e81" : "#38bdf8",
      }}
      renderVirtualLab={() => (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          <div className="lg:col-span-7">
            <ThreeLabCanvas
              badgeText="3D Landolt Iodine Clock Bench"
              statusPill={flashed ? `BLUE-BLACK FLASH: ${res.timeSec.toFixed(1)} s` : `[KIO₃] = ${res.kio3ConcM.toFixed(4)} M`}
              initialCamera={{ azimuth: 0.22, elevation: 0.2, distance: 6.2, lookAtY: -0.9 }}
              buildScene={(_scene, root) => {
                const flask = createConicalFlask3D(0.85, 1.75, "#e0f2fe", 0.62);
                flask.group.position.set(-0.4, -2.35, 0);
                root.add(flask.group);

                const beaker = createBeaker3D(0.55, 1.15, "#e0f2fe", 0.6);
                beaker.group.position.set(1.5, -2.4, 0);
                root.add(beaker.group);

                return () => {
                  flask.setLiquid(0.64, sceneRef.current.flashed ? "#1e1b4b" : "#e0f2fe", sceneRef.current.flashed ? 0.96 : 0.45);
                };
              }}
            />
          </div>

          <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-4 flex flex-col justify-between gap-3">
            <div className="space-y-3">
              <label className="block text-xs font-bold text-slate-700">
                Volume of 0.05 M KIO₃ (in 100 mL): <span className="font-mono text-indigo-700">{volKIO3Ml} mL ({res.kio3ConcM.toFixed(4)} M)</span>
                <input type="range" min={10} max={50} step={5} value={volKIO3Ml} onChange={(e) => { setVolKIO3Ml(parseInt(e.target.value, 10)); setFlashed(false); }} className="w-full accent-indigo-600 mt-1" />
              </label>
              <div className="p-3 rounded-xl bg-indigo-50 border border-indigo-200 text-xs">
                <strong>Flash Time (t):</strong> <span className="font-mono">{res.timeSec.toFixed(1)} s</span> • <strong>Rate (1/t):</strong> <span className="font-mono">{res.rateInvT.toFixed(4)} s⁻¹</span>
              </div>
            </div>
            <button
              type="button"
              onClick={runClock}
              className="w-full px-4 py-2.5 rounded-xl bg-indigo-700 hover:bg-indigo-800 text-white text-xs font-black cursor-pointer"
            >
              Mix Na₂SO₃, Time Blue-Black Flash & Record
            </button>
          </div>
        </div>
      )}
      observationColumns={[
        { key: "vol", label: "0.05 M KIO₃" },
        { key: "conc", label: "[KIO₃]", align: "right" },
        { key: "time", label: "Time (t)", align: "right" },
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
