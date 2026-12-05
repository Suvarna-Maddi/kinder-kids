// experiments/chemistry11/Exp07PHTitrationCurve.tsx
// CBSE 2026-27 Section C.1(c) | NCERT Class 11 Lab Manual Exp 5.4 (kelm205.pdf p. 9)
// Study the pH Change in the Titration of Strong Acid (HCl) with Strong Base (NaOH) Using Universal Indicator.

import React, { useMemo, useRef, useState } from "react";
import { ThreeLabCanvas } from "../../framework/ThreeLabCanvas";
import { ChemistryLabShell } from "../../framework/chemistry/ChemistryLabShell";
import { createBuretteStand3D, createConicalFlask3D } from "../../framework/chemistry/chemistryApparatus3D";
import {
  computeStrongAcidStrongBaseTitrationPH,
  universalIndicatorColor,
} from "../../framework/chemistry/chemistryEngines";
import type { LabObservationRow, LabCalculationBlock, LabResultCard } from "../../framework/PhysicsLabShell";
import type { PhysicsGraphSpec } from "../../framework/PhysicsGraphEngine";

export const Exp07PHTitrationCurve: React.FC = () => {
  const [mode, setMode] = useState<"guided" | "independent">("guided");
  const [guidedDone, setGuidedDone] = useState(false);
  const [indDone, setIndDone] = useState(false);

  const vAcidMl = 25.0; // 25.0 mL of 0.1 M HCl (NCERT Exp 5.4)
  const mAcid = 0.1;
  const mBase = 0.1;
  const [vBaseMl, setVBaseMl] = useState<number>(0.0);
  const [points, setPoints] = useState<{ v: number; ph: number }[]>([]);
  const [rows, setRows] = useState<LabObservationRow[]>([]);

  const ph = computeStrongAcidStrongBaseTitrationPH(vAcidMl, mAcid, vBaseMl, mBase);
  const col = universalIndicatorColor(ph);

  const sceneRef = useRef({ vBaseMl, hex: col.hex });
  sceneRef.current = { vBaseMl, hex: col.hex };

  const recordPoint = () => {
    setPoints((prev) => [...prev, { v: vBaseMl, ph }].sort((a, b) => a.v - b.v));
    setRows((prev) => [
      ...prev,
      {
        id: `pht-${Date.now()}`,
        cells: {
          vBase: `${vBaseMl.toFixed(1)} mL`,
          ph: ph.toFixed(2),
          color: col.name,
          region: vBaseMl < 24.5 ? "Excess HCl (Acidic)" : vBaseMl <= 25.5 ? "Equivalence Jump (pH ≈ 7)" : "Excess NaOH (Basic)",
        },
      },
    ]);
  };

  const calculations: LabCalculationBlock[] = useMemo(
    () =>
      points.length === 0
        ? []
        : [
            {
              title: "Neutralisation Equivalence Point",
              formula: "M_HCl · V_HCl = M_NaOH · V_NaOH",
              substitution: `0.1 M × 25.0 mL = 0.1 M × V_eq`,
              result: `Sharp vertical pH jump (pH 3 → 11) centred at V_eq = 25.0 mL (pH = 7.00, Green)`,
            },
          ],
    [points.length]
  );

  const graphs: PhysicsGraphSpec[] = useMemo(() => {
    if (points.length < 2) return [];
    return [
      {
        id: "ph-titration-curve",
        title: "Strong Acid–Strong Base pH Titration Curve (25 mL 0.1 M HCl vs 0.1 M NaOH)",
        xLabel: "Volume of 0.1 M NaOH Added",
        yLabel: "Solution pH",
        xUnit: "mL",
        yUnit: "pH",
        points: points.map((p) => ({ x: p.v, y: p.ph })),
        mode: "curve",
      },
    ];
  }, [points]);

  const results: LabResultCard[] = [
    { label: "Current Solution pH", value: ph.toFixed(2), subtext: `At V(NaOH) = ${vBaseMl.toFixed(1)} mL • ${col.name}`, tone: "emerald" },
    { label: "Equivalence Point", value: "25.0 mL (pH 7.00)", subtext: "Abrupt jump from pH 3.0 to pH 11.0 near 25 mL", tone: "blue" },
  ];

  return (
    <ChemistryLabShell
      experimentNumber={7}
      code="C11-E07"
      cbseSection="C.1(c)"
      sourcePdfRef="NCERT Class XI Chemistry Lab Manual Exp 5.4 (kelm205.pdf pp. 9–10)"
      overviewSummary="Track the continuous sigmoidal pH change during titration of 25.0 mL of 0.1 M HCl with 0.1 M NaOH using Universal Indicator, visualizing the steep neutralisation jump from Red to Green (pH 7.0) to Violet."
      aim="To study the change in pH during the titration of a strong acid (0.1 M HCl) with a strong base (0.1 M NaOH) using universal indicator."
      chemicals={[
        { name: "0.1 M Hydrochloric Acid (HCl)", spec: "25.0 mL in conical flask" },
        { name: "0.1 M Sodium Hydroxide (NaOH)", spec: "50 mL in burette" },
        { name: "Universal Indicator", spec: "3–4 drops showing full spectrum pH 1 → 13" },
      ]}
      apparatus={[
        { name: "50 mL Burette on Retort Stand", spec: "Filled with 0.1 M NaOH" },
        { name: "250 mL Conical Flask & White Tile", spec: "Contains 25.0 mL HCl + Universal Indicator" },
      ]}
      theory={[
        "Before equivalence, excess H⁺ keeps pH low (1.0–2.5, red-orange). Within ±0.5 mL of equivalence (25.0 mL), pH shoots sharply from ~3.0 through neutral 7.0 (green) to ~11.0 (blue-violet).",
        "Beyond 25.0 mL, excess OH⁻ dominates and pH flattens gently around 12–12.5.",
      ]}
      equations={[
        {
          title: "Strong Acid – Strong Base Neutralisation",
          equation: "HCl(aq) + NaOH(aq) → NaCl(aq) + H₂O(l)   (Net: H⁺ + OH⁻ → H₂O)",
          conditions: `25.0 mL 0.1 M HCl + ${vBaseMl.toFixed(1)} mL 0.1 M NaOH`,
          observation: `Universal indicator shows ${col.name} (pH = ${ph.toFixed(2)}).`,
        },
      ]}
      formulae={[
        { name: "Before Equivalence", formula: "[H⁺] = (M₁V₁ − M₂V₂) / (V₁ + V₂)", units: "mol L⁻¹", notes: "V₂ < 25.0 mL" },
        { name: "After Equivalence", formula: "[OH⁻] = (M₂V₂ − M₁V₁) / (V₁ + V₂)", units: "mol L⁻¹", notes: "V₂ > 25.0 mL" },
      ]}
      procedure={[
        "Pipette 25.0 mL of 0.1 M HCl into a conical flask and add 4 drops of Universal Indicator (deep red, pH 1.0).",
        "Add 0.1 M NaOH from the burette in increments (0, 10, 20, 24, 24.8, 25.0, 25.2, 26, 30, 35 mL).",
        "Record the colour and pH after each addition and plot pH vs Volume of NaOH added.",
      ]}
      precautions={[
        "Add NaOH very carefully in 0.2 mL steps between 24 mL and 26 mL to capture the sharp vertical pH jump.",
      ]}
      sourcesOfError={[
        "Skipping small increments near 25.0 mL misses the exact green neutral equivalence point.",
      ]}
      vivaQuestions={[
        {
          id: "c11e7-v1",
          topic: "Equivalence pH",
          question: "What is the exact pH and universal indicator colour at the equivalence point of HCl vs NaOH?",
          options: ["pH 5, Yellow", "pH 7.0, Green", "pH 9.0, Blue", "pH 2.0, Red"],
          correctIndex: 1,
          modelAnswer: "NaCl does not hydrolyse, so the equivalence point is strictly neutral (pH 7.0, green).",
          explanation: "Both phenolphthalein (8.2–10) and methyl orange (3.1–4.4) fall within the steep pH 3–11 jump.",
        },
        {
          id: "c11e7-v2",
          topic: "Indicator Choice",
          question: "Why can almost ANY common acid-base indicator (methyl orange or phenolphthalein) be used for HCl vs NaOH?",
          options: ["Both are green", "The vertical pH jump spans ~pH 3 to pH 11, covering both transition ranges", "HCl bleaches indicators", "NaOH is weak"],
          correctIndex: 1,
          modelAnswer: "A single drop of 0.1 M NaOH flips pH across the 3–11 range, intersecting both indicators' colour transitions sharply.",
          explanation: "That huge vertical inflection is unique to strong acid + strong base titrations.",
        },
      ]}
      learningMode={mode}
      onChangeLearningMode={setMode}
      guidedSteps={[
        { title: "Record Acidic Region (0–20 mL)", instruction: "Record pH at 0 mL and 20 mL NaOH while solution is red/orange.", hint: "Record at least 2 acidic readings.", isComplete: points.some((p) => p.v <= 20) },
        { title: "Hit Exact Equivalence (25.0 mL)", instruction: "Adjust NaOH volume to exactly 25.0 mL (Green, pH 7.00) and record.", hint: "Set NaOH volume to 25.0 mL and record.", isComplete: points.some((p) => Math.abs(p.v - 25) <= 0.3) },
        { title: "Record Alkaline Region (≥ 30 mL)", instruction: "Advance past 30 mL (Violet, pH > 12) and record to complete the sigmoid pH graph.", hint: "Record a reading at ≥ 30 mL.", isComplete: points.some((p) => p.v >= 30) },
      ]}
      guidedCompleted={guidedDone}
      onCompleteGuided={() => setGuidedDone(true)}
      independentChallenge={{
        prompt: "For 25.0 mL of 0.1 M HCl titrated with 0.1 M NaOH, find the exact equivalence volume and equivalence pH.",
        numericFields: [
          { key: "veq", label: "Equivalence Volume of NaOH", unit: "mL", expected: 25.0, tolerance: 0.5, hint: "M1V1 = M2V2" },
          { key: "pheq", label: "pH at Equivalence Point", unit: "pH", expected: 7.0, tolerance: 0.2, hint: "Strong acid + strong base forms neutral NaCl" },
        ],
      }}
      independentPassed={indDone}
      onIndependentPassed={() => setIndDone(true)}
      liveReaction={{
        title: `pH Titration Point (V_NaOH = ${vBaseMl.toFixed(1)} mL)`,
        reactants: "25.0 mL 0.1 M HCl + 0.1 M NaOH",
        products: "NaCl(aq) + H₂O(l)",
        equation: "H⁺(aq) + OH⁻(aq) → H₂O(l)",
        conditions: `Added NaOH = ${vBaseMl.toFixed(1)} mL`,
        observation: `${col.name} — pH = ${ph.toFixed(2)}`,
        explanation:
          Math.abs(vBaseMl - 25) < 0.3
            ? "Exact stoichiometric equivalence! Solution is neutral NaCl (pH 7.00)."
            : vBaseMl < 25
            ? "Unneutralised H⁺ ions keep the solution acidic."
            : "Excess OH⁻ ions from NaOH make the solution strongly alkaline.",
        accentHex: col.hex,
      }}
      renderVirtualLab={() => (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          <div className="lg:col-span-7">
            <ThreeLabCanvas
              badgeText="3D pH Titration Curve Simulator"
              statusPill={`V(NaOH)=${vBaseMl.toFixed(1)} mL • pH ${ph.toFixed(2)}`}
              initialCamera={{ azimuth: 0.25, elevation: 0.18, distance: 7.2, lookAtY: 0.1 }}
              buildScene={(_scene, root) => {
                const stand = createBuretteStand3D("#e0f2fe");
                stand.group.position.set(0, -2.4, 0);
                root.add(stand.group);

                const flask = createConicalFlask3D(0.75, 1.55, col.hex, 0.42);
                flask.group.position.set(0.05, -2.23, 0);
                root.add(flask.group);

                return () => {
                  const st = sceneRef.current;
                  stand.setBuretteFill(Math.max(0.1, 1 - st.vBaseMl / 50), "#e0f2fe");
                  flask.setLiquid(Math.min(0.88, 0.36 + st.vBaseMl / 75), st.hex, 0.86);
                };
              }}
            />
          </div>

          <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-4 flex flex-col justify-between gap-3">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-black text-slate-900">0.1 M NaOH Added</span>
                <span className="font-mono text-sm font-black text-emerald-700">{vBaseMl.toFixed(1)} mL</span>
              </div>
              <input
                type="range"
                min={0}
                max={40}
                step={0.2}
                value={vBaseMl}
                onChange={(e) => setVBaseMl(parseFloat(e.target.value))}
                className="w-full accent-emerald-600 cursor-pointer"
              />
              <div className="grid grid-cols-4 gap-1.5">
                {[0, 10, 20, 24.5, 25.0, 25.5, 30, 35].map((v) => (
                  <button
                    key={v}
                    type="button"
                    onClick={() => setVBaseMl(v)}
                    className={`py-1.5 rounded-lg border text-[11px] font-mono font-bold cursor-pointer ${
                      Math.abs(vBaseMl - v) < 0.05 ? "bg-slate-900 text-white" : "bg-slate-50 border-slate-200 text-slate-700"
                    }`}
                  >
                    {v} mL
                  </button>
                ))}
              </div>
              <div className="p-3 rounded-xl border border-slate-200 flex items-center justify-between" style={{ backgroundColor: `${col.hex}22` }}>
                <div>
                  <div className="text-[11px] font-bold text-slate-600">Indicator Colour</div>
                  <div className="text-xs font-black text-slate-900">{col.name}</div>
                </div>
                <div className="text-2xl font-mono font-black text-slate-900">pH {ph.toFixed(2)}</div>
              </div>
            </div>

            <button
              type="button"
              onClick={recordPoint}
              className="w-full px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black cursor-pointer"
            >
              Plot & Record Point ({vBaseMl.toFixed(1)} mL → pH {ph.toFixed(2)})
            </button>
          </div>
        </div>
      )}
      observationColumns={[
        { key: "vBase", label: "Vol. NaOH Added", align: "right" },
        { key: "ph", label: "Solution pH", align: "right" },
        { key: "color", label: "Universal Indicator Colour" },
        { key: "region", label: "Titration Region" },
      ]}
      observationRows={rows}
      onDeleteRow={(id) => setRows((prev) => prev.filter((r) => r.id !== id))}
      onClearRows={() => {
        setRows([]);
        setPoints([]);
      }}
      calculations={calculations}
      graphs={graphs}
      results={results}
    />
  );
};
