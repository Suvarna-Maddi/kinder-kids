// experiments/physics12/Exp18NPNTransistor.tsx
// Class 12 Physics E18: Characteristics of a Common-Emitter n-p-n Transistor (BC 147)
// and Determination of Current Gain (β_ac) & Voltage Gain (A_v) (NCERT Experiments 14-18.pmd.pdf, pp. 26-34).

import React, { useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { Plus } from "lucide-react";
import { PhysicsLabShell, LabObservationRow } from "../../framework/PhysicsLabShell";
import { ThreeLabCanvas } from "../../framework/ThreeLabCanvas";
import { PhysicsGraphSpec, computeLinearRegression } from "../../framework/PhysicsGraphEngine";
import { AnalogMeterGauge } from "./components/AnalogMeterGauge";
import {
  E18_BETA_TRUE,
  E18_LOAD_R_OHM,
  computeTransistorInputIbUa,
  computeTransistorOutputIcMa,
} from "./engines/semiEngines";

interface E18Row {
  id: string;
  curveType: "input" | "output";
  vbeV: number;
  ibUa: number;
  vceV: number;
  icMa: number;
}

export const Exp18NPNTransistor: React.FC = () => {
  const [learningMode, setLearningMode] = useState<"guided" | "independent">("guided");
  const [curveMode, setCurveMode] = useState<"input" | "output">("input");
  const [vbeV, setVbeV] = useState<number>(0.65);
  const [vceV, setVceV] = useState<number>(4.0);
  const [fixedIbUa, setFixedIbUa] = useState<number>(40);
  const [guidedDone, setGuidedDone] = useState(false);
  const [indDone, setIndDone] = useState(false);
  const [rows, setRows] = useState<E18Row[]>([]);

  const activeIbUa = useMemo(
    () => (curveMode === "input" ? computeTransistorInputIbUa(vbeV, vceV) : fixedIbUa),
    [curveMode, vbeV, vceV, fixedIbUa]
  );
  const activeIcMa = useMemo(
    () => computeTransistorOutputIcMa(activeIbUa, vceV),
    [activeIbUa, vceV]
  );

  const liveRef = useRef({ ibUa: activeIbUa, icMa: activeIcMa });
  liveRef.current = { ibUa: activeIbUa, icMa: activeIcMa };

  const handleRecord = () => {
    setRows((p) => [
      ...p,
      { id: `c12e18-${Date.now()}`, curveType: curveMode, vbeV: Number(vbeV.toFixed(2)), ibUa: activeIbUa, vceV: Number(vceV.toFixed(1)), icMa: activeIcMa },
    ]);
  };

  const inRows = rows.filter((r) => r.curveType === "input");
  const outRows = rows.filter((r) => r.curveType === "output");

  // Compute transfer slope β_ac = ΔI_C (mA) / ΔI_B (µA) × 1000 across all recorded active-region rows (V_CE >= 2 V)
  const activeRegionPts = rows.filter((r) => r.vceV >= 2.0 && r.ibUa > 2).map((r) => ({ x: r.ibUa / 1000, y: r.icMa }));
  const regBeta = computeLinearRegression(activeRegionPts);
  const betaAc = regBeta ? Number(regBeta.slope.toFixed(1)) : null;

  // Input dynamic resistance R_in = ΔV_BE / ΔI_B from input rows above 0.58 V
  const inSlopePts = inRows.filter((r) => r.vbeV >= 0.58 && r.ibUa > 5).map((r) => ({ x: r.ibUa * 1e-6, y: r.vbeV }));
  const regRin = computeLinearRegression(inSlopePts);
  const rInOhm = regRin && regRin.slope > 100 ? Number(regRin.slope.toFixed(0)) : 2200;
  const voltageGainAv = betaAc ? Number((betaAc * (E18_LOAD_R_OHM / rInOhm)).toFixed(1)) : null;

  const graphs: PhysicsGraphSpec[] = [
    {
      id: "c12-e18-input",
      title: "Input Characteristic: Base Current (I_B) vs Base-Emitter Voltage (V_BE)",
      xLabel: "V_BE",
      xUnit: "V",
      yLabel: "Base Current I_B",
      yUnit: "µA",
      mode: "curve",
      points: inRows.map((r) => ({ x: r.vbeV, y: r.ibUa })),
      includeOrigin: false,
      interpretation: () => `Diode-like forward base-emitter junction turns on near V_BE ≈ 0.55 V (Dynamic R_in ≈ ${rInOhm} Ω).`,
    },
    {
      id: "c12-e18-output",
      title: "Output Characteristic: Collector Current (I_C) vs Collector-Emitter Voltage (V_CE)",
      xLabel: "V_CE",
      xUnit: "V",
      yLabel: "Collector Current I_C",
      yUnit: "mA",
      mode: "curve",
      points: outRows.map((r) => ({ x: r.vceV, y: r.icMa })),
      includeOrigin: true,
      interpretation: () => "Sharp saturation rise below V_CE ≈ 0.5 V followed by nearly flat active-region constant-current plateau.",
    },
    {
      id: "c12-e18-transfer",
      title: "Transfer Characteristic: I_C (mA) vs I_B (mA) — Current Gain β_ac",
      xLabel: "Base Current I_B",
      xUnit: "mA",
      yLabel: "Collector Current I_C",
      yUnit: "mA",
      mode: "linear",
      points: activeRegionPts,
      includeOrigin: true,
      interpretation: (r) =>
        r
          ? `Linear slope gives Current Amplification Factor β_ac = ΔI_C / ΔI_B = ${r.slope.toFixed(1)} (True BC 147 β ≈ ${E18_BETA_TRUE}).`
          : "Record ≥ 2 different base currents I_B in the active region (V_CE ≥ 2 V) to extract β_ac.",
    },
  ];

  const obsRows: LabObservationRow[] = rows.map((r) => ({
    id: r.id,
    cells: {
      mode: r.curveType === "input" ? "Input (I_B–V_BE)" : "Output (I_C–V_CE)",
      vbe: r.vbeV.toFixed(2),
      ib: r.ibUa.toFixed(1),
      vce: r.vceV.toFixed(1),
      ic: r.icMa.toFixed(2),
    },
  }));

  return (
    <PhysicsLabShell
      experimentNumber={18}
      code="E18"
      sourcePdfRef="NCERT Class 12 Physics Lab Manual • Experiments 14-18.pmd.pdf, pp. 26–34 (Manual pp. 130–138)"
      overviewSummary="Characterize a Common-Emitter n-p-n Transistor (BC 147) on a dual-supply 3D electronics bench, plotting Input (I_B vs V_BE), Output (I_C vs V_CE), and Transfer (I_C vs I_B) curves to compute Current Gain (β_ac) and Voltage Gain (A_v)."
      aim="To study the characteristics of a common emitter n-p-n (or p-n-p) transistor and to find out the values of current and voltage gains."
      apparatus={[
        { name: "n-p-n Transistor (BC 147)", spec: "Common-Emitter configuration (Emitter grounded to both loops)" },
        { name: "Dual Variable DC Supplies (0–3 V Input, 0–15 V Output)", spec: "With microammeter (0–100 µA), milliammeter (0–20 mA), and two voltmeters" },
      ]}
      apparatusExplanation={[
        "In Common-Emitter (CE) active mode, the Base-Emitter junction is forward-biased (controlling small microampere base current I_B) while the Collector-Base junction is reverse-biased.",
        "A tiny change ΔI_B (in µA) produces a large amplified change ΔI_C (in mA): β_ac = ΔI_C / ΔI_B ≈ 110!",
      ]}
      theory={[
        "Input Dynamic Resistance: R_in = (ΔV_BE / ΔI_B) at constant V_CE.",
        "Current Amplification Factor: β_ac = (ΔI_C / ΔI_B) at constant V_CE.",
        "Voltage Gain (with load resistor R_L = 1 kΩ): A_v = β_ac × (R_L / R_in).",
      ]}
      formulae={[
        { name: "Input Dynamic Resistance", formula: "R_in = (ΔV_BE / ΔI_B) | V_CE = const", units: "Ω" },
        { name: "AC Current Gain (β_ac)", formula: "β_ac = (ΔI_C / ΔI_B) | V_CE = const", units: "dimensionless (~110)" },
        { name: "Voltage Gain (A_v)", formula: "A_v = β_ac × (R_L / R_in)", units: "dimensionless" },
      ]}
      procedure={[
        "Part 1 (Input Characteristics): Hold V_CE constant (e.g., 4.0 V), sweep V_BE from 0.50 V to 0.75 V, and record 4+ (V_BE, I_B) pairs.",
        "Part 2 (Output Characteristics): Fix I_B (e.g., 40 µA or 60 µA), sweep V_CE from 0.1 V to 10 V, and record 4+ (V_CE, I_C) pairs.",
        "Inspect the dynamically plotted Input, Output, and Transfer curves to extract β_ac and Voltage Gain A_v.",
      ]}
      precautions={[
        "Never exceed rated base current (100 µA) or collector current (20 mA) to avoid thermal runaway.",
        "Ensure correct polarity of both input and output power supplies for an n-p-n transistor.",
      ]}
      sourcesOfError={[
        "Transistor junction heating increasing collector leakage current.",
      ]}
      discussion={[
        "The Common-Emitter configuration is the workhorse of analog electronics because it provides BOTH high current gain (β > 100) AND high voltage gain (A_v), yielding massive power gain!",
      ]}
      selfAssessment={[
        "Why is the base region of a transistor made very thin and lightly doped?",
      ]}
      vivaQuestions={[
        {
          id: "c12e18-q1",
          topic: "Active Mode Biasing",
          question: "For an n-p-n transistor to operate as a linear amplifier (active region), how must its two junctions be biased?",
          options: [
            "Emitter-Base forward biased; Collector-Base reverse biased",
            "Both junctions forward biased",
            "Both junctions reverse biased",
            "Emitter-Base reverse biased; Collector-Base forward biased",
          ],
          correctIndex: 0,
          modelAnswer: "Forward-biasing E-B injects electrons into the thin base, and reverse-biasing C-B sweeps nearly all of them into the collector.",
          explanation: "Both forward = saturation; both reverse = cut-off.",
        },
        {
          id: "c12e18-q2",
          topic: "Current Gain β",
          question: "If changing base current ΔI_B by 20 µA causes collector current ΔI_C to change by 2.2 mA at constant V_CE, what is β_ac?",
          options: ["110", "11", "0.11", "220"],
          correctIndex: 0,
          modelAnswer: "β_ac = ΔI_C / ΔI_B = (2.2 × 10⁻³ A) / (20 × 10⁻⁶ A) = 110.",
          explanation: "Remember to convert both currents to the same unit (A or µA).",
        },
      ]}
      learningMode={learningMode}
      onChangeLearningMode={setLearningMode}
      guidedSteps={[
        { title: "Record ≥ 4 Input Characteristic Points (I_B vs V_BE)", instruction: "In Input Mode, sweep V_BE across 0.55–0.75 V at constant V_CE = 4 V and record 4+ points.", hint: `Input points: ${inRows.length}/4.`, isComplete: inRows.length >= 4 },
        { title: "Record ≥ 4 Output Characteristic Points (I_C vs V_CE)", instruction: "Switch to Output Mode, vary V_CE from 0.2 V to 8 V across 2 base currents (e.g., 40 µA & 80 µA) and record 4+ points.", hint: `Output points: ${outRows.length}/4.`, isComplete: outRows.length >= 4 },
      ]}
      guidedCompleted={guidedDone}
      onCompleteGuided={() => setGuidedDone(true)}
      independentChallenge={{
        prompt: `At constant V_CE = 4.0 V, increasing I_B from 20 µA to 60 µA raises I_C from 2.31 mA to 6.93 mA. Calculate Current Gain β_ac = ΔI_C / ΔI_B.`,
        fields: [
          { key: "beta", label: "Current Gain β_ac", unit: "ratio", expected: 115.5, tolerance: 8, hint: `ΔI_C = 4.62 mA = 4620 µA; ΔI_B = 40 µA ⇒ β = 4620 / 40 ≈ 115.5.` },
        ],
      }}
      independentPassed={indDone}
      onIndependentPassed={() => { setIndDone(true); handleRecord(); }}
      observationColumns={[
        { key: "mode", label: "Characteristic" },
        { key: "vbe", label: "V_BE (V)", align: "right" },
        { key: "ib", label: "I_B (µA)", align: "right" },
        { key: "vce", label: "V_CE (V)", align: "right" },
        { key: "ic", label: "I_C (mA)", align: "right" },
      ]}
      observationRows={obsRows}
      onDeleteRow={(id) => setRows((p) => p.filter((x) => x.id !== id))}
      onClearRows={() => setRows([])}
      minTrialsRecommended={6}
      graphs={graphs}
      calculations={
        betaAc
          ? [
              { title: "Current Gain (β_ac) & Voltage Gain (A_v)", formula: "β_ac = ΔI_C / ΔI_B,   A_v = β_ac × (R_L / R_in)", substitution: `β_ac = ${betaAc}, R_L = ${E18_LOAD_R_OHM} Ω, R_in ≈ ${rInOhm} Ω`, result: `β_ac = ${betaAc} • Voltage Gain A_v ≈ ${voltageGainAv}` },
            ]
          : []
      }
      results={[
        { label: "Current Gain (β_ac)", value: betaAc ? `${betaAc}` : "Pending", subtext: "BC 147 Common-Emitter", tone: "emerald" },
        { label: "Voltage Gain (A_v)", value: voltageGainAv ? `${voltageGainAv}` : "Pending", subtext: `Load R_L = ${E18_LOAD_R_OHM} Ω, R_in ≈ ${rInOhm} Ω`, tone: "blue" },
      ]}
      renderVirtualLab={() => (
        <div className="space-y-4">
          <ThreeLabCanvas
            badgeText="3D Common-Emitter n-p-n Transistor Bench (E18)"
            statusPill={`I_B = ${activeIbUa} µA ⇒ Amplified I_C = ${activeIcMa} mA`}
            initialCamera={{ azimuth: 0.22, elevation: 0.34, distance: 8.4, lookAtY: -0.1 }}
            buildScene={(_scene, root) => {
              const board = new THREE.Mesh(new THREE.BoxGeometry(6.6, 0.24, 3.2), new THREE.MeshStandardMaterial({ color: 0x1e293b }));
              board.position.y = -1.2;
              root.add(board);

              // TO-92 Black D-Shaped BC 147 Transistor Package + 3 Leads (C, B, E)
              const pkg = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.72, 20), new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.35 }));
              pkg.position.set(0, -0.35, 0);
              root.add(pkg);

              const leadMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.9 });
              for (const lx of [-0.22, 0, 0.22]) {
                const lead = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.65, 10), leadMat);
                lead.position.set(lx, -0.9, 0);
                root.add(lead);
              }

              // Dual Input (Left) & Output (Right) Supply Modules
              const inSupply = new THREE.Mesh(new THREE.BoxGeometry(1.4, 1.0, 1.1), new THREE.MeshStandardMaterial({ color: 0x1d4ed8 }));
              inSupply.position.set(-2.2, -0.58, 0);
              const outSupply = new THREE.Mesh(new THREE.BoxGeometry(1.4, 1.0, 1.1), new THREE.MeshStandardMaterial({ color: 0x047857 }));
              outSupply.position.set(2.2, -0.58, 0);
              root.add(inSupply, outSupply);

              const icGlowMat = new THREE.MeshBasicMaterial({ color: 0x10b981, transparent: true, opacity: 0.1 });
              const icGlow = new THREE.Mesh(new THREE.SphereGeometry(0.55, 20, 20), icGlowMat);
              icGlow.position.set(0, -0.35, 0);
              root.add(icGlow);

              return () => {
                icGlowMat.opacity = Math.min(0.65, liveRef.current.icMa / 22);
              };
            }}
          />

          <div className="bg-white rounded-2xl border border-slate-200 p-4 space-y-3">
            <div className="inline-flex rounded-xl bg-slate-100 p-1">
              <button type="button" onClick={() => setCurveMode("input")} className={`px-3 py-1.5 rounded-lg text-xs font-black cursor-pointer ${curveMode === "input" ? "bg-blue-600 text-white" : "text-slate-600"}`}>
                Input Mode (I_B vs V_BE)
              </button>
              <button type="button" onClick={() => setCurveMode("output")} className={`px-3 py-1.5 rounded-lg text-xs font-black cursor-pointer ${curveMode === "output" ? "bg-emerald-600 text-white" : "text-slate-600"}`}>
                Output Mode (I_C vs V_CE)
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <AnalogMeterGauge label="Base Microammeter I_B" unit="µA" value={activeIbUa} min={0} max={100} />
              <AnalogMeterGauge label="Collector Milliammeter I_C" unit="mA" value={activeIcMa} min={0} max={20} highlightNull={activeIcMa > 1} />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {curveMode === "input" ? (
                <div>
                  <div className="flex justify-between text-xs font-bold text-slate-700 mb-1">
                    <span>Input Voltage V_BE (Fixed V_CE = {vceV} V)</span>
                    <span className="font-mono text-blue-700">{vbeV.toFixed(2)} V</span>
                  </div>
                  <input type="range" min={0.45} max={0.78} step={0.01} value={vbeV} onChange={(e) => setVbeV(parseFloat(e.target.value))} className="w-full accent-blue-600 cursor-pointer" />
                </div>
              ) : (
                <div>
                  <div className="flex justify-between text-xs font-bold text-slate-700 mb-1">
                    <span>Fixed Base Current I_B</span>
                    <span className="font-mono text-blue-700">{fixedIbUa} µA</span>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {[20, 40, 60, 80, 100].map((ib) => (
                      <button key={ib} type="button" onClick={() => setFixedIbUa(ib)} className={`px-2.5 py-1 rounded-lg text-xs font-mono font-bold cursor-pointer ${fixedIbUa === ib ? "bg-blue-600 text-white" : "bg-slate-100 text-slate-700"}`}>
                        {ib} µA
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div>
                <div className="flex justify-between text-xs font-bold text-slate-700 mb-1">
                  <span>Collector-Emitter Voltage V_CE</span>
                  <span className="font-mono text-emerald-700">{vceV.toFixed(1)} V</span>
                </div>
                <input type="range" min={0.1} max={10.0} step={0.1} value={vceV} onChange={(e) => setVceV(parseFloat(e.target.value))} className="w-full accent-emerald-600 cursor-pointer" />
              </div>
            </div>

            {learningMode === "guided" && (
              <div className="flex justify-end">
                <button type="button" onClick={handleRecord} className="px-3.5 py-1.5 rounded-xl bg-emerald-600 text-white text-xs font-black flex items-center gap-1 cursor-pointer">
                  <Plus className="w-3.5 h-3.5" /> Record {curveMode === "input" ? "Input" : "Output"} Point
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    />
  );
};

export default Exp18NPNTransistor;
