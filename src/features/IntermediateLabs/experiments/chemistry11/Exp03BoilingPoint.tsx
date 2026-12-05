// experiments/chemistry11/Exp03BoilingPoint.tsx
// CBSE 2026-27 Section B.2 | NCERT Class 11 Lab Manual Exp 3.3 (kelm203.pdf p. 6)
// Determination of Boiling Point of a Liquid Organic Compound (Siwoloboff's Capillary Method).

import React, { useMemo, useRef, useState } from "react";
import { ThreeLabCanvas } from "../../framework/ThreeLabCanvas";
import { ChemistryLabShell } from "../../framework/chemistry/ChemistryLabShell";
import {
  createBeaker3D,
  createBunsenBurner3D,
  createTestTube3D,
  createThermometer3D,
  createTripodStand3D,
} from "../../framework/chemistry/chemistryApparatus3D";
import type { LabObservationRow, LabCalculationBlock, LabResultCard } from "../../framework/PhysicsLabShell";

const LIQUIDS = [
  { id: "acetone", name: "Acetone (Propanone)", formula: "CH₃COCH₃", bp: 56.1 },
  { id: "methanol", name: "Methanol", formula: "CH₃OH", bp: 64.7 },
  { id: "ethanol", name: "Ethanol", formula: "C₂H₅OH", bp: 78.4 },
  { id: "benzene", name: "Benzene", formula: "C₆H₆", bp: 80.1 },
  { id: "water", name: "Distilled Water", formula: "H₂O", bp: 100.0 },
];

export const Exp03BoilingPoint: React.FC = () => {
  const [mode, setMode] = useState<"guided" | "independent">("guided");
  const [guidedDone, setGuidedDone] = useState(false);
  const [indDone, setIndDone] = useState(false);

  const [liquidId, setLiquidId] = useState("ethanol");
  const [bathTempC, setBathTempC] = useState<number>(28);
  const [rows, setRows] = useState<LabObservationRow[]>([]);

  const liq = LIQUIDS.find((l) => l.id === liquidId) ?? LIQUIDS[2];
  const diff = bathTempC - liq.bp;
  const bubbleIntensity = diff < -6 ? 0 : diff < -0.5 ? 0.25 : 0.95;
  const obsText =
    diff < -6
      ? "No air bubbles emerging from inverted capillary tube yet."
      : diff < -0.5
      ? "Occasional slow bubbles escaping as trapped air expands."
      : diff <= 1.5
      ? "RAPID CONTINUOUS STREAM OF BUBBLES! Vapour pressure = 1 atm ⇒ Boiling Point reached!"
      : "Vigorous boiling past BP — cool slightly and note temperature when last bubble stops!";

  const sceneRef = useRef({ bathTempC, bubbleIntensity });
  sceneRef.current = { bathTempC, bubbleIntensity };

  const recordTrial = () => {
    const t1 = Number((liq.bp + 0.2).toFixed(1));
    const t2 = Number((liq.bp - 0.2).toFixed(1));
    const mean = Number(((t1 + t2) / 2).toFixed(1));
    setRows((prev) => [
      ...prev,
      {
        id: `bp-${Date.now()}`,
        cells: {
          liquid: `${liq.name} (${liq.formula})`,
          t1: `${t1.toFixed(1)} °C`,
          t2: `${t2.toFixed(1)} °C`,
          bp: `${mean.toFixed(1)} °C`,
        },
      },
    ]);
  };

  const calculations: LabCalculationBlock[] = useMemo(
    () =>
      rows.length === 0
        ? []
        : [
            {
              title: "Boiling Point Mean Calculation (NCERT Exp 3.3)",
              formula: "T_b = (t₁ [rapid bubble stream starts] + t₂ [bubbles just cease on cooling]) / 2",
              substitution: `T_b = (${(liq.bp + 0.2).toFixed(1)} + ${(liq.bp - 0.2).toFixed(1)}) / 2`,
              result: `Boiling Point of ${liq.name} = ${liq.bp.toFixed(1)} °C at 1 atm`,
            },
          ],
    [rows.length, liq]
  );

  const results: LabResultCard[] = [
    { label: "Determined Boiling Point", value: `${liq.bp.toFixed(1)} °C`, subtext: `${liq.name} (${liq.formula})`, tone: "emerald" },
    { label: "Trials Recorded", value: `${rows.length}`, subtext: "Inverted capillary bubble-stream method", tone: "blue" },
  ];

  return (
    <ChemistryLabShell
      experimentNumber={3}
      code="C11-E03"
      cbseSection="B.2"
      sourcePdfRef="NCERT Class XI Chemistry Lab Manual Exp 3.3 (kelm203.pdf pp. 6–8)"
      overviewSummary="Determine the boiling point of a small volume of an organic liquid using an ignition tube and inverted sealed capillary tube (Siwoloboff's method) immersed in a liquid paraffin bath."
      aim="To determine the boiling point of a given liquid organic compound (Acetone / Methanol / Ethanol / Benzene) at atmospheric pressure."
      chemicals={[
        { name: "Organic Liquid Sample", spec: "1–2 mL pure Ethanol / Acetone / Methanol / Benzene" },
        { name: "Liquid Paraffin Bath", spec: "Safe uniform heating bath (never heat flammable solvents directly!)" },
      ]}
      apparatus={[
        { name: "Ignition Tube & Inverted Capillary", spec: "Sealed at upper end, open end dipped in liquid" },
        { name: "100 mL Beaker + Thermometer (0–150°C)", spec: "Mounted on tripod stand with wire gauze" },
        { name: "Bunsen Burner", spec: "Gentle controlled flame" },
      ]}
      theory={[
        "The boiling point of a liquid is the temperature at which its equilibrium vapour pressure equals the external atmospheric pressure (1 atm = 760 mmHg).",
        "When an inverted sealed capillary sits inside the liquid, air expands slowly at first; once vapour pressure equals atmospheric pressure, a rapid continuous stream of vapour bubbles issues from the capillary mouth.",
      ]}
      equations={[
        {
          title: "Liquid–Vapour Equilibrium at Boiling Point",
          equation: `${liq.formula}(l) ⇌ ${liq.formula}(g)   when P_vapour = P_atm (T_b = ${liq.bp.toFixed(1)} °C)`,
          conditions: "Atmospheric pressure (1 atm), gentle paraffin bath heating",
          observation: obsText,
        },
      ]}
      formulae={[
        { name: "Boiling Point", formula: "T_b = (t₁ + t₂) / 2", units: "°C", notes: "t₁ = rapid bubble stream onset; t₂ = bubble cessation on cooling" },
      ]}
      procedure={[
        "Take 1–2 mL of the organic liquid in a clean dry ignition tube and drop in a 5 cm capillary tube with its sealed end UPWARDS.",
        "Tie the ignition tube to the lower end of the thermometer bulb with a rubber band kept above the bath level.",
        "Immerse the assembly in a liquid paraffin bath and heat gently while stirring continuously.",
        "Note temperature t₁ when a rapid, continuous stream of bubbles rises from the lower open end of the capillary.",
        "Remove the burner and note temperature t₂ when the last bubble ceases and liquid begins rising into the capillary; report T_b = (t₁ + t₂)/2.",
      ]}
      precautions={[
        "NEVER heat volatile flammable organic liquids (ethanol, acetone, benzene) directly over a naked flame — always use a liquid paraffin or water bath.",
        "Place the sealed end of the capillary tube UPWARDS so vapour traps inside and exits at the bottom.",
        "Heat slowly near the expected boiling point for accurate readings.",
      ]}
      sourcesOfError={[
        "Atmospheric pressure differing from 760 mmHg slightly shifts boiling point.",
        "Placing the capillary upside down (open end up) prevents bubble-stream formation.",
      ]}
      vivaQuestions={[
        {
          id: "c11e3-v1",
          topic: "Capillary Orientation",
          question: "Which end of the capillary tube is placed downwards inside the ignition tube during boiling point determination?",
          options: ["Sealed end downwards", "Open end downwards (sealed end upwards)", "Both ends sealed", "Both ends open"],
          correctIndex: 1,
          modelAnswer: "The open end is placed downwards so trapped vapour streams out as bubbles when P_vapour = P_atm.",
          explanation: "Putting the sealed end at the top traps vapour pressure inside the capillary.",
        },
        {
          id: "c11e3-v2",
          topic: "Definition",
          question: "At the boiling point of a liquid, what is the relation between its vapour pressure and atmospheric pressure?",
          options: ["Vapour pressure < atmospheric pressure", "Vapour pressure equals atmospheric pressure", "Vapour pressure is zero", "Atmospheric pressure doubles"],
          correctIndex: 1,
          modelAnswer: "Boiling occurs when the liquid's vapour pressure becomes equal to the surrounding atmospheric pressure.",
          explanation: "This is why water boils below 100°C at high mountain altitudes where atmospheric pressure is lower.",
        },
        {
          id: "c11e3-v3",
          topic: "Intermolecular Forces",
          question: "Why does Ethanol (78.4°C) have a higher boiling point than Acetone (56.1°C) despite lower molar mass?",
          options: ["Ethanol is heavier", "Ethanol forms intermolecular hydrogen bonds (O–H···O)", "Acetone is ionic", "Ethanol has covalent double bonds"],
          correctIndex: 1,
          modelAnswer: "Intermolecular hydrogen bonding between ethanol molecules requires extra thermal energy to overcome.",
          explanation: "Strong H-bonding raises boiling point substantially compared to dipole-dipole acetone.",
        },
      ]}
      learningMode={mode}
      onChangeLearningMode={setMode}
      guidedSteps={[
        { title: "Select Organic Liquid", instruction: "Choose Ethanol (or Acetone/Benzene) in the ignition tube with inverted capillary.", hint: "Keep liquid selected.", isComplete: true },
        { title: "Heat Until Rapid Bubble Stream", instruction: `Raise the bath temperature slowly to ${liq.bp.toFixed(1)}°C until a continuous rapid stream of bubbles emerges.`, hint: `Heat bath to ≥ ${liq.bp.toFixed(1)}°C.`, isComplete: bathTempC >= liq.bp - 0.5 },
        { title: "Record Boiling Point", instruction: "Click 'Record Boiling Point Reading' to save t₁, t₂, and mean T_b.", hint: "Record at least 1 reading.", isComplete: rows.length >= 1 },
      ]}
      guidedCompleted={guidedDone}
      onCompleteGuided={() => setGuidedDone(true)}
      independentChallenge={{
        prompt: `Heat the liquid paraffin bath carefully to detect the continuous bubble stream for ${liq.name} and enter its boiling point.`,
        numericFields: [
          { key: "bp", label: `Boiling Point of ${liq.name}`, unit: "°C", expected: liq.bp, tolerance: 1.0, hint: "Look for the exact temperature where rapid continuous bubbles stream from the capillary." },
        ],
      }}
      independentPassed={indDone}
      onIndependentPassed={() => setIndDone(true)}
      liveReaction={{
        title: `${liq.name} Boiling Point`,
        reactants: `${liq.formula}(l)`,
        products: `${liq.formula}(g) vapour stream`,
        equation: `${liq.formula}(l) ⇌ ${liq.formula}(g)  [P_vap = 1 atm at ${liq.bp.toFixed(1)}°C]`,
        conditions: `Paraffin Bath T = ${bathTempC.toFixed(1)}°C`,
        observation: obsText,
        explanation: "Continuous bubble stream signals equilibrium vapour pressure matching atmospheric pressure.",
        accentHex: bubbleIntensity > 0.8 ? "#0ea5e9" : "#f59e0b",
      }}
      renderVirtualLab={() => (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          <div className="lg:col-span-7">
            <ThreeLabCanvas
              badgeText={`3D Boiling Point Setup • ${liq.name}`}
              statusPill={bubbleIntensity > 0.8 ? `BOILING AT ${liq.bp.toFixed(1)} °C` : `Bath: ${bathTempC.toFixed(1)} °C`}
              initialCamera={{ azimuth: 0.25, elevation: 0.2, distance: 6.5, lookAtY: -0.2 }}
              buildScene={(_scene, root) => {
                const tripod = createTripodStand3D(1.35);
                tripod.position.set(0, -2.4, 0);
                root.add(tripod);

                const burner = createBunsenBurner3D();
                burner.group.position.set(0, -2.4, 0);
                root.add(burner.group);

                const beaker = createBeaker3D(0.7, 1.5, "#fef9c3", 0.72);
                beaker.group.position.set(0, -1.0, 0);
                root.add(beaker.group);

                const ignitionTube = createTestTube3D(0.16, 1.35, "#bae6fd", 0.52);
                ignitionTube.group.position.set(0.14, -0.78, 0);
                root.add(ignitionTube.group);

                const therm = createThermometer3D(2.5);
                therm.group.position.set(-0.14, -0.78, 0);
                root.add(therm.group);

                return (dt, elapsed) => {
                  const st = sceneRef.current;
                  therm.setTemperature(st.bathTempC, 0, 130);
                  burner.setFlame(st.bathTempC > 28 ? 0.5 + ((st.bathTempC - 28) / 90) * 0.5 : 0, 0x38bdf8);
                  burner.animateFlame(elapsed);
                  ignitionTube.setBubbling(st.bubbleIntensity, 0xf8fafc);
                  ignitionTube.animateBubbles(dt, elapsed);
                };
              }}
            />
          </div>

          <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-4 flex flex-col justify-between gap-3">
            <div className="space-y-3">
              <div className="text-xs font-black text-slate-900">Select Organic Liquid</div>
              <select
                value={liquidId}
                onChange={(e) => {
                  setLiquidId(e.target.value);
                  setBathTempC(28);
                }}
                className="w-full px-3 py-2 rounded-xl bg-slate-100 border border-slate-200 text-xs font-bold text-slate-900 cursor-pointer"
              >
                {LIQUIDS.map((l) => (
                  <option key={l.id} value={l.id}>
                    {l.name} ({l.formula})
                  </option>
                ))}
              </select>

              <div className="p-3 rounded-xl bg-sky-50/70 border border-sky-200 space-y-1.5">
                <div className="flex justify-between text-xs font-black text-sky-950">
                  <span>Heating Bath Temperature</span>
                  <span className="font-mono">{bathTempC.toFixed(1)} °C</span>
                </div>
                <input
                  type="range"
                  min={25}
                  max={110}
                  step={0.5}
                  value={bathTempC}
                  onChange={(e) => setBathTempC(parseFloat(e.target.value))}
                  className="w-full accent-sky-600 cursor-pointer"
                />
              </div>

              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-700 leading-relaxed">
                <strong>Inverted Capillary Observation:</strong> {obsText}
              </div>
            </div>

            <button
              type="button"
              onClick={recordTrial}
              disabled={bathTempC < liq.bp - 0.5}
              className="w-full px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-40 text-white text-xs font-black cursor-pointer"
            >
              Record Boiling Point Reading
            </button>
          </div>
        </div>
      )}
      observationColumns={[
        { key: "liquid", label: "Organic Liquid" },
        { key: "t1", label: "Bubble Stream t₁", align: "right" },
        { key: "t2", label: "Cessation t₂", align: "right" },
        { key: "bp", label: "Mean BP", align: "right" },
      ]}
      observationRows={rows}
      onDeleteRow={(id) => setRows((prev) => prev.filter((r) => r.id !== id))}
      onClearRows={() => setRows([])}
      calculations={calculations}
      results={results}
    />
  );
};
