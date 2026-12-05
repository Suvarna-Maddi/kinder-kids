// experiments/chemistry11/Exp09FeSCNEquilibrium.tsx
// CBSE 2026-27 Section D.1 | NCERT Class 11 Lab Manual Exp 4.1 (kelm204.pdf pp. 2-4)
// Study of Shift in Equilibrium Between Ferric Ions (Fe3+) and Thiocyanate Ions (SCN-).

import React, { useMemo, useRef, useState } from "react";
import { ThreeLabCanvas } from "../../framework/ThreeLabCanvas";
import { ChemistryLabShell } from "../../framework/chemistry/ChemistryLabShell";
import { createTestTube3D, createTestTubeRack3D } from "../../framework/chemistry/chemistryApparatus3D";
import { computeFeSCNEquilibrium } from "../../framework/chemistry/chemistryEngines";
import type { LabObservationRow, LabCalculationBlock, LabResultCard } from "../../framework/PhysicsLabShell";
import type { PhysicsGraphSpec } from "../../framework/PhysicsGraphEngine";

export const Exp09FeSCNEquilibrium: React.FC = () => {
  const [mode, setMode] = useState<"guided" | "independent">("guided");
  const [guidedDone, setGuidedDone] = useState(false);
  const [indDone, setIndDone] = useState(false);

  const [series, setSeries] = useState<"fe" | "scn">("fe");
  const [addedMl, setAddedMl] = useState<number>(2.0);
  const [rows, setRows] = useState<LabObservationRow[]>([]);
  const [pts, setPts] = useState<{ ml: number; abs: number }[]>([]);

  const refState = computeFeSCNEquilibrium(0, 0);
  const activeState = computeFeSCNEquilibrium(series === "fe" ? addedMl : 0, series === "scn" ? addedMl : 0);
  const waterMl = Number((17.5 - addedMl).toFixed(1));

  // 5-tube NCERT bench (Ref, +1 mL, +2 mL, +3 mL, +4 mL)
  const tubeColors = [0, 1, 2, 3, 4].map((ml) =>
    computeFeSCNEquilibrium(series === "fe" ? ml : 0, series === "scn" ? ml : 0).hexColor
  );

  const sceneRef = useRef({ tubeColors, selectedIdx: Math.round(addedMl) });
  sceneRef.current = { tubeColors, selectedIdx: Math.round(addedMl) };

  const recordTube = () => {
    setPts((prev) => [...prev, { ml: addedMl, abs: activeState.absorbance }].sort((a, b) => a.ml - b.ml));
    setRows((prev) => [
      ...prev,
      {
        id: `fe-${Date.now()}`,
        cells: {
          ion: series === "fe" ? `FeCl₃ (+${addedMl.toFixed(1)} mL)` : `KSCN (+${addedMl.toFixed(1)} mL)`,
          water: `${waterMl.toFixed(1)} mL (Total 20 mL)`,
          complex: `${activeState.complexConc} M`,
          intensity: `${Math.round(activeState.absorbance * 100)}% Blood-Red Intensity`,
          shift: addedMl === 0 ? "Reference Equilibrium" : "Forward Shift → More [Fe(SCN)]²⁺",
        },
      },
    ]);
  };

  const calculations: LabCalculationBlock[] = useMemo(
    () => [
      {
        title: "Law of Mass Action & Equilibrium Constant (Kc ≈ 138 L mol⁻¹)",
        formula: "Kc = [Fe(SCN)²⁺] / ([Fe³⁺][SCN⁻])",
        substitution: `At +${addedMl.toFixed(1)} mL ${series === "fe" ? "FeCl₃" : "KSCN"}: [Fe(SCN)²⁺] = ${activeState.complexConc} M`,
        result: `Blood-red intensity rises from ${Math.round(refState.absorbance * 100)}% (Ref) → ${Math.round(activeState.absorbance * 100)}%`,
      },
    ],
    [addedMl, series, activeState, refState]
  );

  const graphs: PhysicsGraphSpec[] = useMemo(() => {
    if (pts.length < 2) return [];
    return [
      {
        id: "fe-scn-graph",
        title: `Relative Colour Intensity of [Fe(SCN)]²⁺ vs Added ${series === "fe" ? "FeCl₃" : "KSCN"} Volume`,
        xLabel: `Added ${series === "fe" ? "FeCl₃" : "KSCN"} Volume`,
        yLabel: "Relative Blood-Red Absorbance",
        xUnit: "mL",
        yUnit: "AU",
        points: pts.map((p) => ({ x: p.ml, y: p.abs })),
        mode: "linear",
      },
    ];
  }, [pts, series]);

  const results: LabResultCard[] = [
    { label: "Active Tube [Fe(SCN)]²⁺", value: `${activeState.complexConc} M`, subtext: `Intensity: ${Math.round(activeState.absorbance * 100)}% vs ${Math.round(refState.absorbance * 100)}% ref`, tone: "emerald" },
    { label: "Direction of Shift", value: addedMl > 0 ? "Forward (→)" : "Reference", subtext: "Deepening blood-red confirms Le Chatelier's Principle", tone: "blue" },
  ];

  return (
    <ChemistryLabShell
      experimentNumber={9}
      code="C11-E09"
      cbseSection="D.1"
      sourcePdfRef="NCERT Class XI Chemistry Lab Manual Exp 4.1 (kelm204.pdf pp. 2–4)"
      overviewSummary="Investigate Le Chatelier's Principle quantitatively across the exact 5-tube NCERT equilibrium setup (20 mL total volume per tube) for the reversible formation of blood-red [Fe(SCN)]²⁺ complex."
      aim="To study the shift in equilibrium in the reaction between ferric ions (Fe³⁺) and thiocyanate ions (SCN⁻) by increasing the concentration of either ion."
      chemicals={[
        { name: "Ferric Chloride Solution (FeCl₃)", spec: "0.100 g dissolved in 100 mL distilled water (NCERT kelm204 p.3)" },
        { name: "Potassium Thiocyanate Solution (KSCN)", spec: "0.100 g dissolved in 100 mL distilled water" },
        { name: "Distilled Water", spec: "To keep total volume strictly constant at 20.0 mL per boiling tube" },
      ]}
      apparatus={[
        { name: "5 Boiling Tubes (a, b, c, d, e) & Stand", spec: "Uniform diameter for side-by-side optical colour comparison" },
        { name: "Burettes & 100 mL Beakers", spec: "For precise 1.0–4.0 mL reagent additions" },
      ]}
      theory={[
        "Ferric ions (pale yellow) react reversibly with colourless thiocyanate ions to form the blood-red thiocyanatoiron(III) complex: Fe³⁺(aq) + SCN⁻(aq) ⇌ [Fe(SCN)]²⁺(aq).",
        "Increasing [Fe³⁺] or [SCN⁻] increases Q < Kc, driving equilibrium FORWARD to form more blood-red [Fe(SCN)]²⁺ while keeping total tube volume constant at 20.0 mL so colour comparison reflects true concentration.",
      ]}
      equations={[
        {
          title: "Ferric–Thiocyanate Complex Equilibrium",
          equation: "Fe³⁺(aq) [pale yellow] + SCN⁻(aq) [colourless] ⇌ [Fe(SCN)]²⁺(aq) [blood-red]",
          conditions: "Total volume fixed at 20.0 mL (2.5 mL stock + reagent + water)",
          observation: "Progressive deepening from pale amber (Tube a) to intense blood-red (Tube e).",
        },
      ]}
      formulae={[
        { name: "Equilibrium Constant", formula: "Kc = [Fe(SCN)²⁺] / ([Fe³⁺] · [SCN⁻])", units: "L mol⁻¹", notes: "Constant at fixed temperature (~138 L/mol)" },
      ]}
      procedure={[
        "Prepare stock equilibrium mixture by mixing 20 mL FeCl₃ (0.100 g/100 mL) and 20 mL KSCN (0.100 g/100 mL) to obtain a blood-red stock.",
        "Pipette 2.5 mL of stock equilibrium mixture into five boiling tubes labelled a (reference), b, c, d, and e.",
        "Add 0, 1.0, 2.0, 3.0, and 4.0 mL of FeCl₃ solution to tubes a–e respectively, then add 17.5, 16.5, 15.5, 14.5, and 13.5 mL water so every tube holds exactly 20.0 mL.",
        "Compare colour intensity from tube a → e against a white background, then repeat the series by varying KSCN.",
      ]}
      precautions={[
        "Keep total liquid volume strictly equal (20.0 mL) in every boiling tube for valid colour depth comparison.",
        "Use identical-diameter boiling tubes and view against a uniform white background.",
      ]}
      sourcesOfError={[
        "Unequal total volumes alter optical path length and concentration simultaneously.",
      ]}
      vivaQuestions={[
        {
          id: "c11e9-v1",
          topic: "Control Volume",
          question: "Why is distilled water added to make total volume exactly 20.0 mL in every boiling tube?",
          options: ["To cool the reaction", "To keep optical dilution constant so colour darkening purely reflects equilibrium shift", "To precipitate Fe(OH)₃", "To react with KSCN"],
          correctIndex: 1,
          modelAnswer: "Constant total volume ensures any colour intensification is caused solely by increased [Fe(SCN)]²⁺ formation, not concentration differences from unequal volumes.",
          explanation: "Beer–Lambert absorbance depends on molar concentration and path length.",
        },
        {
          id: "c11e9-v2",
          topic: "Le Chatelier",
          question: "What happens to the equilibrium constant Kc when extra FeCl₃ is added at constant temperature?",
          options: ["Kc increases", "Kc decreases", "Kc remains unchanged; only equilibrium position shifts forward", "Kc becomes zero"],
          correctIndex: 2,
          modelAnswer: "Kc depends ONLY on temperature; adding reactant shifts the equilibrium position forward until Q equals Kc again.",
          explanation: "Classic CBSE conceptual question!",
        },
      ]}
      learningMode={mode}
      onChangeLearningMode={setMode}
      guidedSteps={[
        { title: "Inspect Reference Tube (a)", instruction: "Set Added Volume to 0 mL (Reference: 2.5 mL stock + 17.5 mL H₂O) and record.", hint: "Record the 0 mL reference tube.", isComplete: rows.some((r) => String(r.cells.ion).includes("0.0")) },
        { title: "Vary FeCl₃ (1–4 mL)", instruction: "Increase FeCl₃ to 4.0 mL and observe the 5-tube rack deepen to blood-red; record.", hint: "Record FeCl₃ addition ≥ 2 mL.", isComplete: rows.some((r) => String(r.cells.ion).includes("FeCl₃") && !String(r.cells.ion).includes("0.0")) },
        { title: "Switch to KSCN Series", instruction: "Toggle to KSCN series, add 3–4 mL, and record to verify identical forward shift.", hint: "Record at least 1 KSCN tube.", isComplete: rows.some((r) => String(r.cells.ion).includes("KSCN")) },
      ]}
      guidedCompleted={guidedDone}
      onCompleteGuided={() => setGuidedDone(true)}
      independentChallenge={{
        prompt: "Answer the key conceptual verification for the Fe³⁺ + SCN⁻ ⇌ [Fe(SCN)]²⁺ equilibrium:",
        selectFields: [
          {
            key: "shift",
            label: "Adding extra KSCN shifts the equilibrium in which direction?",
            options: [
              { value: "forward", label: "Forward (towards blood-red [Fe(SCN)]²⁺)" },
              { value: "backward", label: "Backward (colour fades)" },
              { value: "none", label: "No shift" },
            ],
            expectedValue: "forward",
            hint: "Increasing reactant [SCN⁻] drives equilibrium forward.",
          },
          {
            key: "kc",
            label: "At constant temperature, adding FeCl₃ causes Kc to:",
            options: [
              { value: "increase", label: "Increase" },
              { value: "unchanged", label: "Remain unchanged" },
              { value: "decrease", label: "Decrease" },
            ],
            expectedValue: "unchanged",
            hint: "Equilibrium constant Kc depends solely on temperature.",
          },
        ],
      }}
      independentPassed={indDone}
      onIndependentPassed={() => setIndDone(true)}
      liveReaction={{
        title: `Boiling Tube with +${addedMl.toFixed(1)} mL ${series === "fe" ? "FeCl₃" : "KSCN"}`,
        reactants: "Fe³⁺(aq) + SCN⁻(aq)",
        products: "[Fe(SCN)]²⁺(aq) (Blood-Red Complex)",
        equation: "Fe³⁺(aq) + SCN⁻(aq) ⇌ [Fe(SCN)]²⁺(aq)",
        conditions: `2.5 mL stock + ${addedMl.toFixed(1)} mL reagent + ${waterMl.toFixed(1)} mL H₂O = 20.0 mL`,
        observation: `Blood-red optical intensity = ${Math.round(activeState.absorbance * 100)}% (Ref = ${Math.round(refState.absorbance * 100)}%)`,
        explanation: "Higher reactant concentration pushes equilibrium right, deepening blood-red colour.",
        accentHex: activeState.hexColor,
      }}
      renderVirtualLab={() => (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          <div className="lg:col-span-7">
            <ThreeLabCanvas
              badgeText="3D 5-Tube Equilibrium Rack (Tubes a → e)"
              statusPill={`+${addedMl.toFixed(1)} mL ${series === "fe" ? "FeCl₃" : "KSCN"} • Total 20 mL`}
              initialCamera={{ azimuth: 0.16, elevation: 0.18, distance: 6.4, lookAtY: -0.7 }}
              buildScene={(_scene, root) => {
                const rack = createTestTubeRack3D(5, 0.72);
                rack.position.set(0, -2.4, 0);
                root.add(rack);

                const tubes = [0, 1, 2, 3, 4].map((i) => {
                  const t = createTestTube3D(0.22, 1.9, tubeColors[i], 0.65);
                  t.group.position.set((i - 2) * 0.72, -2.28, 0);
                  root.add(t.group);
                  return t;
                });

                return () => {
                  const st = sceneRef.current;
                  tubes.forEach((t, i) => {
                    t.setLiquid(0.66, st.tubeColors[i], 0.9);
                    t.group.position.y = i === st.selectedIdx ? -2.02 : -2.28;
                  });
                };
              }}
            />
          </div>

          <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-4 flex flex-col justify-between gap-3">
            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setSeries("fe")}
                  className={`py-2 rounded-xl border text-xs font-black cursor-pointer ${series === "fe" ? "bg-red-700 text-white border-red-700" : "bg-slate-50 border-slate-200 text-slate-700"}`}
                >
                  Series 1: Add FeCl₃
                </button>
                <button
                  type="button"
                  onClick={() => setSeries("scn")}
                  className={`py-2 rounded-xl border text-xs font-black cursor-pointer ${series === "scn" ? "bg-red-700 text-white border-red-700" : "bg-slate-50 border-slate-200 text-slate-700"}`}
                >
                  Series 2: Add KSCN
                </button>
              </div>

              <div className="space-y-1.5">
                <div className="text-xs font-bold text-slate-700">
                  Select Boiling Tube (a–e) • Added {series === "fe" ? "FeCl₃" : "KSCN"}: <span className="font-mono text-red-700">{addedMl.toFixed(1)} mL</span>
                </div>
                <div className="grid grid-cols-5 gap-1.5">
                  {[
                    { lbl: "a (0)", ml: 0 },
                    { lbl: "b (1)", ml: 1 },
                    { lbl: "c (2)", ml: 2 },
                    { lbl: "d (3)", ml: 3 },
                    { lbl: "e (4)", ml: 4 },
                  ].map((b) => (
                    <button
                      key={b.lbl}
                      type="button"
                      onClick={() => setAddedMl(b.ml)}
                      className={`py-2 rounded-xl border text-xs font-mono font-black cursor-pointer ${addedMl === b.ml ? "bg-slate-900 text-white" : "bg-slate-50 border-slate-200 text-slate-700"}`}
                    >
                      {b.lbl}
                    </button>
                  ))}
                </div>
              </div>

              <div className="p-3 rounded-xl border border-slate-200 text-xs space-y-1" style={{ backgroundColor: `${activeState.hexColor}22` }}>
                <div className="font-black text-slate-900">Tube Composition (20.0 mL Total)</div>
                <div>2.5 mL stock + {addedMl.toFixed(1)} mL {series === "fe" ? "FeCl₃" : "KSCN"} + {waterMl.toFixed(1)} mL H₂O</div>
                <div className="font-mono font-bold text-red-900">[Fe(SCN)]²⁺ = {activeState.complexConc} M</div>
              </div>
            </div>

            <button
              type="button"
              onClick={recordTube}
              className="w-full px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black cursor-pointer"
            >
              Record Tube Observation
            </button>
          </div>
        </div>
      )}
      observationColumns={[
        { key: "ion", label: "Ion Added" },
        { key: "water", label: "Water Added" },
        { key: "complex", label: "[Fe(SCN)]²⁺", align: "right" },
        { key: "intensity", label: "Colour Intensity" },
        { key: "shift", label: "Equilibrium Shift" },
      ]}
      observationRows={rows}
      onDeleteRow={(id) => setRows((prev) => prev.filter((r) => r.id !== id))}
      onClearRows={() => {
        setRows([]);
        setPts([]);
      }}
      calculations={calculations}
      graphs={graphs}
      results={results}
    />
  );
};
