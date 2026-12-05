// experiments/chemistry11/Exp11StandardOxalicAcid.tsx
// CBSE 2026-27 Section E.2 | NCERT Class 11 Lab Manual Exp 2.1 (kelm202.pdf p. 19)
// Preparation of 250 mL of 0.1 M Standard Solution of Oxalic Acid (H2C2O4·2H2O, M = 126 g/mol).

import React, { useMemo, useRef, useState } from "react";
import { ThreeLabCanvas } from "../../framework/ThreeLabCanvas";
import { ChemistryLabShell } from "../../framework/chemistry/ChemistryLabShell";
import { createVolumetricFlask3D, createBeaker3D } from "../../framework/chemistry/chemistryApparatus3D";
import { computeStandardSolutionMolarity } from "../../framework/chemistry/chemistryEngines";
import type { LabObservationRow, LabCalculationBlock, LabResultCard } from "../../framework/PhysicsLabShell";

export const Exp11StandardOxalicAcid: React.FC = () => {
  const [mode, setMode] = useState<"guided" | "independent">("guided");
  const [guidedDone, setGuidedDone] = useState(false);
  const [indDone, setIndDone] = useState(false);

  const molarMass = 126.07; // H2C2O4.2H2O
  const [targetM, setTargetM] = useState<number>(0.1);
  const [weighedG, setWeighedG] = useState<number>(3.15);
  const [waterMl, setWaterMl] = useState<number>(120);
  const [dissolved, setDissolved] = useState<boolean>(false);
  const [rows, setRows] = useState<LabObservationRow[]>([]);

  const calc = computeStandardSolutionMolarity(weighedG, molarMass, Math.max(50, waterMl));
  const reqG = Number(((targetM * molarMass * 250) / 1000).toFixed(3));
  const atMark = Math.abs(waterMl - 250) <= 0.5;
  const errPct = calc.errorPct(targetM);

  const sceneRef = useRef({ fill: waterMl / 250, dissolved });
  sceneRef.current = { fill: waterMl / 250, dissolved };

  const recordPrep = () => {
    setRows((prev) => [
      ...prev,
      {
        id: `ox-${Date.now()}`,
        cells: {
          target: `${targetM.toFixed(2)} M (250 mL)`,
          weighed: `${weighedG.toFixed(3)} g`,
          volume: `${waterMl.toFixed(1)} mL`,
          actualM: `${calc.actualMolarity.toFixed(4)} M`,
          status: atMark && Math.abs(errPct) <= 1.5 ? "Accurate Primary Standard ✓" : "Check mass/meniscus",
        },
      },
    ]);
  };

  const calculations: LabCalculationBlock[] = useMemo(
    () => [
      {
        title: "Required Mass of Oxalic Acid Dihydrate (H₂C₂O₄·2H₂O)",
        formula: "w = (M × Molar Mass × V_mL) / 1000",
        substitution: `w = (${targetM.toFixed(2)} × 126.07 × 250) / 1000`,
        result: `Theoretical Mass = ${reqG.toFixed(3)} g`,
      },
      {
        title: "Actual Prepared Molarity",
        formula: "M_actual = (w_weighed × 1000) / (126.07 × V_actual)",
        substitution: `M_actual = (${weighedG.toFixed(3)} × 1000) / (126.07 × ${waterMl.toFixed(1)})`,
        result: `M_actual = ${calc.actualMolarity.toFixed(4)} mol L⁻¹ (Error: ${errPct >= 0 ? "+" : ""}${errPct}%)`,
      },
    ],
    [targetM, reqG, weighedG, waterMl, calc, errPct]
  );

  const results: LabResultCard[] = [
    { label: "Prepared Molarity", value: `${calc.actualMolarity.toFixed(4)} M`, subtext: `Target: ${targetM.toFixed(2)} M`, tone: "emerald" },
    { label: "Lower Meniscus Volume", value: `${waterMl.toFixed(1)} mL`, subtext: atMark ? "Exact 250.0 mL calibration ring ✓" : "Adjust dropwise to 250.0 mL", tone: "blue" },
  ];

  return (
    <ChemistryLabShell
      experimentNumber={11}
      code="C11-E11"
      cbseSection="E.2"
      sourcePdfRef="NCERT Class XI Chemistry Lab Manual Exp 2.1 (kelm202.pdf pp. 19–22)"
      overviewSummary="Prepare a 250 mL primary standard solution of crystalline oxalic acid (H₂C₂O₄·2H₂O, molar mass 126.07 g/mol) by precision weighing, quantitative funnel transfer, dissolution, and exact lower-meniscus make-up."
      aim="To prepare 250 mL of 0.1 M (or 0.05 M) standard solution of crystalline oxalic acid (H₂C₂O₄·2H₂O)."
      chemicals={[
        { name: "Crystalline Oxalic Acid Dihydrate (H₂C₂O₄·2H₂O)", spec: "AR grade, Molar Mass = 126.07 g mol⁻¹" },
        { name: "Distilled Water", spec: "250 mL in wash bottle" },
      ]}
      apparatus={[
        { name: "250 mL Volumetric Measuring Flask", spec: "Class A borosilicate with etched 250 mL ring & stopper" },
        { name: "Electronic Balance, Watch Glass & Funnel", spec: "0.001 g analytical precision" },
      ]}
      theory={[
        "A primary standard is a pure, stable, non-hygroscopic crystalline solid of accurately known composition. Oxalic acid dihydrate (H₂C₂O₄·2H₂O, M = 126.07 g/mol) is an ideal primary standard for standardising NaOH and KMnO₄.",
        "For 250 mL of 0.1 M solution, required mass w = (0.1 × 126.07 × 250) / 1000 = 3.152 g.",
      ]}
      equations={[
        {
          title: "Dissolution of Crystalline Oxalic Acid",
          equation: "H₂C₂O₄·2H₂O(s) + H₂O(l) → H₂C₂O₄(aq) + 2 H₂O(l)   [Molar Mass = 126.07 g/mol]",
          conditions: "Quantitative transfer & lower-meniscus dilution to 250.0 mL",
          observation: "Clear colourless homogeneous standard solution.",
        },
      ]}
      formulae={[
        { name: "Mass Needed", formula: "w = (M × 126.07 × 250) / 1000", units: "g", notes: "3.152 g for 0.1 M; 1.576 g for 0.05 M" },
      ]}
      procedure={[
        "Calculate the exact mass of oxalic acid dihydrate needed for 250 mL of 0.1 M solution (3.152 g).",
        "Weigh the crystals accurately on a clean dry watch glass using an analytical balance.",
        "Transfer crystals quantitatively into a 250 mL volumetric flask via a clean funnel, washing watch glass and funnel thoroughly with distilled water from a wash bottle.",
        "Swirl gently with ~100 mL water until every crystal dissolves completely.",
        "Add distilled water slowly and finally dropwise with a pipette until the LOWER meniscus just touches the etched 250 mL mark at eye level, stopper, and invert 10 times.",
      ]}
      precautions={[
        "Always wash the watch glass and funnel into the volumetric flask so zero solute is lost.",
        "View the lower meniscus strictly at eye level to eliminate parallax error.",
        "Never overshoot the 250 mL graduation ring (otherwise solution must be discarded and remade).",
      ]}
      sourcesOfError={[
        "Spilling crystals during transfer or forgetting to rinse the funnel.",
        "Reading the upper meniscus instead of the lower meniscus for colourless solutions.",
      ]}
      vivaQuestions={[
        {
          id: "c11e11-v1",
          topic: "Primary Standard",
          question: "Why can oxalic acid be used to prepare a primary standard solution directly by weighing, while NaOH cannot?",
          options: ["NaOH is insoluble", "Oxalic acid is pure, stable & non-hygroscopic; NaOH absorbs moisture & CO₂ from air", "NaOH has higher molar mass", "Oxalic acid is coloured"],
          correctIndex: 1,
          modelAnswer: "NaOH is deliquescent and absorbs atmospheric CO₂, so its exact mass cannot be weighed reliably; oxalic acid dihydrate is stable and non-hygroscopic.",
          explanation: "Therefore NaOH is always a secondary standard standardised against primary standard oxalic acid.",
        },
        {
          id: "c11e11-v2",
          topic: "Water of Crystallisation",
          question: "Why do we use Molar Mass = 126 g/mol instead of 90 g/mol when weighing crystalline oxalic acid?",
          options: ["Because of glass weight", "Crystalline oxalic acid exists as the dihydrate H₂C₂O₄·2H₂O (90 + 36 = 126 g/mol)", "To add safety margin", "90 is for NaOH"],
          correctIndex: 1,
          modelAnswer: "Each mole of crystalline oxalic acid carries 2 moles of water of crystallisation (2 × 18 = 36 g/mol), giving 126 g/mol total.",
          explanation: "Forgetting the 2 H₂O molecules would introduce a massive 28% concentration error!",
        },
      ]}
      learningMode={mode}
      onChangeLearningMode={setMode}
      guidedSteps={[
        { title: "Weigh Exact Mass", instruction: `Adjust the electronic balance slider to ${reqG.toFixed(2)} g of H₂C₂O₄·2H₂O.`, hint: `Set weighed mass within ±0.03 g of ${reqG.toFixed(2)} g.`, isComplete: Math.abs(weighedG - reqG) <= 0.05 },
        { title: "Dissolve Crystals Completely", instruction: "Click 'Swirl & Dissolve Crystals' before topping up to the mark.", hint: "Click Swirl & Dissolve.", isComplete: dissolved },
        { title: "Make Up Lower Meniscus to 250.0 mL", instruction: "Add distilled water until volume reaches exactly 250.0 mL and record your prepared standard.", hint: "Set volume to 250.0 mL and click Record.", isComplete: rows.length >= 1 },
      ]}
      guidedCompleted={guidedDone}
      onCompleteGuided={() => setGuidedDone(true)}
      independentChallenge={{
        prompt: "Calculate the exact mass of H₂C₂O₄·2H₂O (M = 126.07 g/mol) required to prepare 250 mL of 0.1 M solution.",
        numericFields: [
          { key: "mass", label: "Required Mass of Oxalic Acid Dihydrate", unit: "g", expected: 3.152, tolerance: 0.03, hint: "w = (0.1 × 126.07 × 250) / 1000" },
        ],
      }}
      independentPassed={indDone}
      onIndependentPassed={() => setIndDone(true)}
      liveReaction={{
        title: "250 mL Standard Oxalic Acid Volumetric Flask",
        reactants: `${weighedG.toFixed(3)} g H₂C₂O₄·2H₂O + Distilled H₂O`,
        products: `${waterMl.toFixed(1)} mL of ${calc.actualMolarity.toFixed(4)} M Oxalic Acid`,
        equation: "M = (w × 1000) / (126.07 × V_mL)",
        conditions: dissolved ? "Completely dissolved homogeneous solution" : "Undissolved crystals at flask bottom — swirl to dissolve",
        observation: atMark ? "Lower meniscus aligned precisely with etched 250.0 mL ring!" : `Current volume: ${waterMl.toFixed(1)} mL (target 250.0 mL)`,
        explanation: "Quantitative transfer + exact meniscus reading ensures primary-standard accuracy.",
        accentHex: atMark ? "#10b981" : "#38bdf8",
      }}
      renderVirtualLab={() => (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          <div className="lg:col-span-7">
            <ThreeLabCanvas
              badgeText="3D 250 mL Volumetric Flask • Primary Standard Prep"
              statusPill={atMark ? `250.0 mL • ${calc.actualMolarity.toFixed(4)} M ✓` : `${waterMl.toFixed(1)} mL`}
              initialCamera={{ azimuth: 0.22, elevation: 0.16, distance: 6.2, lookAtY: -0.6 }}
              buildScene={(_scene, root) => {
                const flask = createVolumetricFlask3D("#e0f2fe", 0.5);
                flask.group.position.set(-0.4, -2.4, 0);
                root.add(flask.group);

                const washBeaker = createBeaker3D(0.5, 1.15, "#bae6fd", 0.72);
                washBeaker.group.position.set(1.55, -2.4, 0.2);
                root.add(washBeaker.group);

                return () => {
                  const st = sceneRef.current;
                  flask.setLiquid(st.fill, "#e0f2fe", 0.72);
                  flask.setPrecipitate(st.dissolved ? 0 : 0.75, "#ffffff");
                };
              }}
            />
          </div>

          <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-4 flex flex-col justify-between gap-3">
            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-2">
                {[0.1, 0.05].map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => {
                      setTargetM(m);
                      setWeighedG(Number(((m * molarMass * 250) / 1000).toFixed(3)));
                    }}
                    className={`py-2 rounded-xl border text-xs font-black cursor-pointer ${targetM === m ? "bg-emerald-600 text-white border-emerald-600" : "bg-slate-50 border-slate-200 text-slate-700"}`}
                  >
                    Target: {m} M ({((m * molarMass * 250) / 1000).toFixed(2)} g)
                  </button>
                ))}
              </div>

              <label className="block text-xs font-bold text-slate-700">
                1. Electronic Balance Mass: <span className="font-mono text-indigo-700">{weighedG.toFixed(3)} g</span> (Target {reqG.toFixed(3)} g)
                <input type="range" min={1.0} max={4.5} step={0.01} value={weighedG} onChange={(e) => setWeighedG(parseFloat(e.target.value))} className="w-full accent-indigo-600 mt-1" />
              </label>

              <button
                type="button"
                onClick={() => setDissolved(true)}
                className={`w-full py-2 rounded-xl border text-xs font-black cursor-pointer ${dissolved ? "bg-emerald-50 border-emerald-300 text-emerald-800" : "bg-slate-900 text-white"}`}
              >
                {dissolved ? "2. Crystals Completely Dissolved ✓" : "2. Swirl Flask & Dissolve Crystals"}
              </button>

              <label className="block text-xs font-bold text-slate-700">
                3. Make Up Volume (Lower Meniscus): <span className="font-mono text-emerald-700">{waterMl.toFixed(1)} mL</span>
                <input type="range" min={100} max={260} step={0.5} value={waterMl} onChange={(e) => setWaterMl(parseFloat(e.target.value))} className="w-full accent-emerald-600 mt-1" />
              </label>
            </div>

            <button
              type="button"
              disabled={!dissolved}
              onClick={recordPrep}
              className="w-full px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-40 text-white text-xs font-black cursor-pointer"
            >
              Record Standard Solution Preparation
            </button>
          </div>
        </div>
      )}
      observationColumns={[
        { key: "target", label: "Target Standard" },
        { key: "weighed", label: "Weighed Mass", align: "right" },
        { key: "volume", label: "Final Volume", align: "right" },
        { key: "actualM", label: "Actual Molarity", align: "right" },
        { key: "status", label: "Quality Check" },
      ]}
      observationRows={rows}
      onDeleteRow={(id) => setRows((prev) => prev.filter((r) => r.id !== id))}
      onClearRows={() => setRows([])}
      calculations={calculations}
      results={results}
    />
  );
};
