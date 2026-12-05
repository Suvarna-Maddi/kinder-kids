// experiments/chemistry11/Exp06StrongVsWeakAcidPH.tsx
// CBSE 2026-27 Section C.1(b) | NCERT Class 11 Lab Manual Unit 5 (kelm205.pdf pp. 4-6)
// Comparing the pH of Solutions of Strong Acid (HCl) and Weak Acid (CH3COOH) of Same Concentration.

import React, { useMemo, useRef, useState } from "react";
import { ThreeLabCanvas } from "../../framework/ThreeLabCanvas";
import { ChemistryLabShell } from "../../framework/chemistry/ChemistryLabShell";
import { createTestTube3D, createTestTubeRack3D } from "../../framework/chemistry/chemistryApparatus3D";
import {
  computeStrongAcidPH,
  computeWeakAcidPH,
  universalIndicatorColor,
} from "../../framework/chemistry/chemistryEngines";
import type { LabObservationRow, LabCalculationBlock, LabResultCard } from "../../framework/PhysicsLabShell";
import type { PhysicsGraphSpec } from "../../framework/PhysicsGraphEngine";

const CONCENTRATIONS = [0.1, 0.05, 0.01, 0.005, 0.001];

export const Exp06StrongVsWeakAcidPH: React.FC = () => {
  const [mode, setMode] = useState<"guided" | "independent">("guided");
  const [guidedDone, setGuidedDone] = useState(false);
  const [indDone, setIndDone] = useState(false);

  const [concM, setConcM] = useState<number>(0.1);
  const [rows, setRows] = useState<LabObservationRow[]>([]);
  const [trials, setTrials] = useState<{ conc: number; phStrong: number; phWeak: number; alphaPct: number }[]>([]);

  const phStrong = computeStrongAcidPH(concM, 1);
  const weakRes = computeWeakAcidPH(concM, 1.8e-5);
  const colStrong = universalIndicatorColor(phStrong);
  const colWeak = universalIndicatorColor(weakRes.ph);

  const sceneRef = useRef({ strongHex: colStrong.hex, weakHex: colWeak.hex });
  sceneRef.current = { strongHex: colStrong.hex, weakHex: colWeak.hex };

  const recordComparison = () => {
    const alphaPct = Number((weakRes.alpha * 100).toFixed(2));
    setTrials((prev) => [...prev, { conc: concM, phStrong, phWeak: weakRes.ph, alphaPct }]);
    setRows((prev) => [
      ...prev,
      {
        id: `sw-${Date.now()}`,
        cells: {
          conc: `${concM} M`,
          phHCl: phStrong.toFixed(2),
          phAcetic: weakRes.ph.toFixed(2),
          delta: `+${(weakRes.ph - phStrong).toFixed(2)}`,
          alpha: `${alphaPct}%`,
        },
      },
    ]);
  };

  const calculations: LabCalculationBlock[] = useMemo(
    () => [
      {
        title: "Strong Acid (HCl) — Complete Ionisation (α ≈ 100%)",
        formula: "HCl → H⁺ + Cl⁻  ⇒  pH = −log₁₀(C)",
        substitution: `pH = −log₁₀(${concM})`,
        result: `pH(HCl) = ${phStrong.toFixed(2)}`,
      },
      {
        title: "Weak Acid (CH₃COOH, Ka = 1.8 × 10⁻⁵) — Partial Ionisation",
        formula: "[H⁺] = (−Ka + √(Ka² + 4·Ka·C)) / 2,  α = [H⁺] / C",
        substitution: `At C = ${concM} M: [H⁺] = ${weakRes.hPlus.toExponential(2)} M, α = ${(weakRes.alpha * 100).toFixed(2)}%`,
        result: `pH(CH₃COOH) = ${weakRes.ph.toFixed(2)} (Higher by ${(weakRes.ph - phStrong).toFixed(2)} units than HCl!)`,
      },
    ],
    [concM, phStrong, weakRes]
  );

  const graphs: PhysicsGraphSpec[] = useMemo(() => {
    if (trials.length < 2) return [];
    return [
      {
        id: "strong-weak-ph-graph",
        title: "pH vs −log₁₀(Concentration) for HCl vs CH₃COOH",
        xLabel: "−log₁₀(Molarity C)",
        yLabel: "Measured pH",
        xUnit: "",
        yUnit: "pH",
        points: trials.map((t) => ({ x: Number((-Math.log10(t.conc)).toFixed(2)), y: t.phWeak })),
        mode: "linear",
      },
    ];
  }, [trials]);

  const results: LabResultCard[] = [
    { label: `pH of ${concM} M HCl`, value: phStrong.toFixed(2), subtext: `100% ionised • ${colStrong.name}`, tone: "blue" },
    { label: `pH of ${concM} M CH₃COOH`, value: weakRes.ph.toFixed(2), subtext: `Only ${(weakRes.alpha * 100).toFixed(2)}% ionised • ${colWeak.name}`, tone: "emerald" },
  ];

  return (
    <ChemistryLabShell
      experimentNumber={6}
      code="C11-E06"
      cbseSection="C.1(b)"
      sourcePdfRef="NCERT Class XI Chemistry Lab Manual Unit 5 (kelm205.pdf pp. 4–6)"
      overviewSummary="Directly compare the pH and degree of ionisation (α) of equimolar Strong Acid (HCl) and Weak Acid (CH₃COOH) across concentrations 0.1 M down to 0.001 M using Universal Indicator."
      aim="To compare the pH of solutions of a strong acid (HCl) and a weak acid (CH₃COOH) of the same molar concentration."
      chemicals={[
        { name: "Hydrochloric Acid (HCl)", spec: "0.1 M, 0.05 M, 0.01 M, 0.001 M" },
        { name: "Acetic Acid (CH₃COOH)", spec: "0.1 M, 0.05 M, 0.01 M, 0.001 M (Ka = 1.8 × 10⁻⁵)" },
        { name: "Universal Indicator Solution", spec: "2 drops per test tube" },
      ]}
      apparatus={[
        { name: "Test Tubes & Rack", spec: "Paired tubes for side-by-side colour comparison" },
        { name: "Measuring Pipettes & Droppers", spec: "For accurate equimolar serial dilutions" },
      ]}
      theory={[
        "Strong acids like HCl dissociate completely in water ([H⁺] = C), yielding low pH (pH = 1.00 at 0.1 M).",
        "Weak acids like acetic acid (CH₃COOH, Ka = 1.8 × 10⁻⁵) ionise only slightly (~1.3% at 0.1 M), yielding a noticeably higher pH (~2.87 at 0.1 M). By Ostwald's Dilution Law, α increases upon dilution.",
      ]}
      equations={[
        {
          title: "Complete vs Partial Acid Ionisation",
          equation: "HCl(aq) → H⁺(aq) + Cl⁻(aq) [100%];   CH₃COOH(aq) ⇌ H⁺(aq) + CH₃COO⁻(aq) [Ka = 1.8 × 10⁻⁵]",
          conditions: `Equimolar concentration C = ${concM} M at 298 K`,
          observation: `HCl gives ${colStrong.name} (pH ${phStrong.toFixed(2)}); CH₃COOH gives ${colWeak.name} (pH ${weakRes.ph.toFixed(2)}).`,
        },
      ]}
      formulae={[
        { name: "Ostwald's Dilution Law", formula: "Ka = C·α² / (1 − α)", units: "mol L⁻¹", notes: "α increases as C decreases" },
        { name: "Weak Acid pH", formula: "pH ≈ ½(pKa − log₁₀ C)", units: "pH", notes: "pKa(CH₃COOH) = 4.74" },
      ]}
      procedure={[
        "Place 5 mL of 0.1 M HCl in Tube A and 5 mL of 0.1 M CH₃COOH in Tube B.",
        "Add 2 drops of Universal Indicator to each tube, swirl, and compare their colours side by side.",
        "Repeat the equimolar comparison at 0.01 M and 0.001 M concentrations to verify Ostwald's dilution law.",
      ]}
      precautions={[
        "Verify that both acids have strictly identical molar concentration before comparing colours.",
        "Add the exact same number of indicator drops (2 drops) to both tubes.",
      ]}
      sourcesOfError={[
        "Inaccurate dilution volume changing one acid's concentration relative to the other.",
      ]}
      vivaQuestions={[
        {
          id: "c11e6-v1",
          topic: "Ionisation",
          question: "Why is the pH of 0.1 M CH₃COOH (~2.87) higher than that of 0.1 M HCl (1.00)?",
          options: ["Acetic acid has higher molar mass", "Acetic acid is a weak electrolyte and ionises only ~1.3%, producing far fewer H⁺ ions", "HCl is coloured", "Acetic acid is basic"],
          correctIndex: 1,
          modelAnswer: "HCl ionises 100% whereas CH₃COOH ionises only ~1.34% at 0.1 M, so [H⁺] is ~75 times lower and pH is higher.",
          explanation: "Higher pH corresponds to lower [H⁺].",
        },
        {
          id: "c11e6-v2",
          topic: "Ostwald's Dilution Law",
          question: "How does the degree of ionisation (α) of CH₃COOH change when diluted from 0.1 M to 0.001 M?",
          options: ["Decreases", "Increases significantly (from ~1.3% to ~12.5%)", "Stays constant", "Drops to zero"],
          correctIndex: 1,
          modelAnswer: "By Ostwald's dilution law (α ≈ √(Ka/C)), diluting 100× increases α roughly 10-fold.",
          explanation: "Yet overall [H⁺] = C·α still falls, so pH increases by ~1 unit instead of 2 units.",
        },
      ]}
      learningMode={mode}
      onChangeLearningMode={setMode}
      guidedSteps={[
        { title: "Compare at 0.1 M", instruction: "Inspect Tube A (0.1 M HCl, Red) vs Tube B (0.1 M CH₃COOH, Orange-Red) and record.", hint: "Click Record Equimolar Comparison at 0.1 M.", isComplete: trials.some((t) => t.conc === 0.1) },
        { title: "Dilute to 0.01 M & 0.001 M", instruction: "Test at 0.01 M and 0.001 M to observe how α rises and pH gap narrows.", hint: "Record at least 3 different concentrations.", isComplete: trials.length >= 3 },
      ]}
      guidedCompleted={guidedDone}
      onCompleteGuided={() => setGuidedDone(true)}
      independentChallenge={{
        prompt: "Using Ka = 1.8 × 10⁻⁵ for CH₃COOH at 0.1 M, calculate the pH of 0.1 M HCl and 0.1 M CH₃COOH.",
        numericFields: [
          { key: "strong", label: "pH of 0.1 M HCl", unit: "pH", expected: 1.0, tolerance: 0.15, hint: "-log10(0.1)" },
          { key: "weak", label: "pH of 0.1 M CH₃COOH", unit: "pH", expected: 2.87, tolerance: 0.15, hint: "[H+] ≈ √(1.8×10⁻⁵ × 0.1) = 1.34×10⁻³ M" },
        ],
      }}
      independentPassed={indDone}
      onIndependentPassed={() => setIndDone(true)}
      liveReaction={{
        title: `Equimolar Comparison at C = ${concM} M`,
        reactants: `${concM} M HCl vs ${concM} M CH₃COOH`,
        products: `H⁺(aq) [100% vs ${(weakRes.alpha * 100).toFixed(2)}% dissociated]`,
        equation: `pH(HCl) = ${phStrong.toFixed(2)}  <  pH(CH₃COOH) = ${weakRes.ph.toFixed(2)}`,
        conditions: "298 K • Universal Indicator",
        observation: `HCl: ${colStrong.name} | CH₃COOH: ${colWeak.name}`,
        explanation: "Even at identical molarity, a strong acid produces dramatically higher [H⁺] than a weak acid.",
        accentHex: colWeak.hex,
      }}
      renderVirtualLab={() => (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          <div className="lg:col-span-7">
            <ThreeLabCanvas
              badgeText={`3D Side-by-Side Comparison • C = ${concM} M`}
              statusPill={`HCl pH ${phStrong.toFixed(2)} vs Acetic pH ${weakRes.ph.toFixed(2)}`}
              initialCamera={{ azimuth: 0.18, elevation: 0.2, distance: 5.8, lookAtY: -0.7 }}
              buildScene={(_scene, root) => {
                const rack = createTestTubeRack3D(2, 1.15);
                rack.position.set(0, -2.4, 0);
                root.add(rack);

                const tubeStrong = createTestTube3D(0.25, 1.95, colStrong.hex, 0.62);
                tubeStrong.group.position.set(-0.58, -2.28, 0);
                root.add(tubeStrong.group);

                const tubeWeak = createTestTube3D(0.25, 1.95, colWeak.hex, 0.62);
                tubeWeak.group.position.set(0.58, -2.28, 0);
                root.add(tubeWeak.group);

                return () => {
                  tubeStrong.setLiquid(0.62, sceneRef.current.strongHex, 0.88);
                  tubeWeak.setLiquid(0.62, sceneRef.current.weakHex, 0.88);
                };
              }}
            />
          </div>

          <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-4 flex flex-col justify-between gap-3">
            <div className="space-y-3">
              <div className="text-xs font-black text-slate-900">Select Equimolar Concentration (M)</div>
              <div className="grid grid-cols-3 gap-1.5">
                {CONCENTRATIONS.map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setConcM(c)}
                    className={`py-2 rounded-xl border text-xs font-mono font-black cursor-pointer ${
                      concM === c ? "bg-emerald-600 text-white border-emerald-600" : "bg-slate-50 border-slate-200 text-slate-700"
                    }`}
                  >
                    {c} M
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-2 gap-2 text-xs">
                <div className="p-3 rounded-xl border border-slate-200" style={{ backgroundColor: `${colStrong.hex}18` }}>
                  <div className="font-black text-slate-900">Left Tube: HCl</div>
                  <div className="text-lg font-mono font-black mt-1">pH {phStrong.toFixed(2)}</div>
                  <div className="text-[11px] text-slate-600">α = 100%</div>
                </div>
                <div className="p-3 rounded-xl border border-slate-200" style={{ backgroundColor: `${colWeak.hex}18` }}>
                  <div className="font-black text-slate-900">Right Tube: CH₃COOH</div>
                  <div className="text-lg font-mono font-black mt-1">pH {weakRes.ph.toFixed(2)}</div>
                  <div className="text-[11px] text-slate-600">α = {(weakRes.alpha * 100).toFixed(2)}%</div>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={recordComparison}
              className="w-full px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black cursor-pointer"
            >
              Record Equimolar Comparison ({concM} M)
            </button>
          </div>
        </div>
      )}
      observationColumns={[
        { key: "conc", label: "Molarity (C)", align: "right" },
        { key: "phHCl", label: "pH (HCl)", align: "right" },
        { key: "phAcetic", label: "pH (CH₃COOH)", align: "right" },
        { key: "delta", label: "ΔpH Gap", align: "right" },
        { key: "alpha", label: "Degree of Ionisation α", align: "right" },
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
