// experiments/chemistry12/Exp10DaniellCellPotential.tsx
// CBSE 2026-27 Section D | NCERT Class 12 Lab Manual Exp 4.1 (lelm104.pdf pp. 2-4)
// Variation of Cell Potential in Zn/Zn2+ || Cu2+/Cu (Daniell Cell) with Change in Concentration of Electrolytes.

import React, { useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { ThreeLabCanvas } from "../../framework/ThreeLabCanvas";
import { ChemistryLabShell } from "../../framework/chemistry/ChemistryLabShell";
import { createBeaker3D, makeMetalMaterial } from "../../framework/chemistry/chemistryApparatus3D";
import { computeDaniellCellPotential } from "../../framework/chemistry/chemistryEngines";
import type { LabObservationRow, LabCalculationBlock, LabResultCard } from "../../framework/PhysicsLabShell";
import type { PhysicsGraphSpec } from "../../framework/PhysicsGraphEngine";

const NCERT_CONCS = [1.0, 0.25, 0.1, 0.05, 0.025, 0.0125];

export const Exp10DaniellCellPotential: React.FC = () => {
  const [mode, setMode] = useState<"guided" | "independent">("guided");
  const [guidedDone, setGuidedDone] = useState(false);
  const [indDone, setIndDone] = useState(false);

  const [znConc, setZnConc] = useState<number>(1.0);
  const [cuConc, setCuConc] = useState<number>(0.1);
  const [saltBridgeInserted, setSaltBridgeInserted] = useState<boolean>(true);
  const [trials, setTrials] = useState<{ zn: number; cu: number; logQ: number; eCell: number }[]>([]);
  const [rows, setRows] = useState<LabObservationRow[]>([]);

  const nernst = computeDaniellCellPotential(znConc, cuConc, 25);
  const displayedEMF = saltBridgeInserted ? nernst.eCellV : 0.0;

  const sceneRef = useRef({ cuConc, saltBridgeInserted, eCell: displayedEMF });
  sceneRef.current = { cuConc, saltBridgeInserted, eCell: displayedEMF };

  const recordCell = () => {
    setTrials((prev) => [...prev, { zn: znConc, cu: cuConc, logQ: nernst.logQ, eCell: nernst.eCellV }].sort((a, b) => a.logQ - b.logQ));
    setRows((prev) => [
      ...prev,
      {
        id: `dc-${Date.now()}`,
        cells: {
          zn: `${znConc} M`,
          cu: `${cuConc} M`,
          logQ: nernst.logQ.toFixed(3),
          emf: `${nernst.eCellV.toFixed(4)} V`,
        },
      },
    ]);
  };

  const graphs: PhysicsGraphSpec[] = useMemo(() => {
    if (trials.length < 2) return [];
    return [
      {
        id: "daniell-nernst-graph",
        title: "Nernst Verification: E_cell vs log₁₀([Zn²⁺]/[Cu²⁺]) (Slope = −0.0296 V)",
        xLabel: "log₁₀([Zn²⁺] / [Cu²⁺])",
        yLabel: "Cell Potential E_cell",
        xUnit: "",
        yUnit: "V",
        points: trials.map((t) => ({ x: t.logQ, y: t.eCell })),
        mode: "linear",
      },
    ];
  }, [trials]);

  const calculations: LabCalculationBlock[] = useMemo(
    () => [
      {
        title: "Nernst Equation at 298 K (n = 2 electrons)",
        formula: "E_cell = E°_cell − (0.0591 / 2) × log₁₀([Zn²⁺] / [Cu²⁺])",
        substitution: `E_cell = 1.100 − 0.02955 × log₁₀(${znConc} / ${cuConc}) = 1.100 − 0.02955 × (${nernst.logQ.toFixed(3)})`,
        result: `E_cell = ${nernst.eCellV.toFixed(4)} V`,
      },
    ],
    [znConc, cuConc, nernst]
  );

  const results: LabResultCard[] = [
    { label: "Standard Cell Potential E°", value: "1.1000 V", subtext: "E°(Cu²⁺/Cu)=+0.34 V − E°(Zn²⁺/Zn)=−0.76 V", tone: "blue" },
    { label: "Measured Cell EMF (E_cell)", value: `${displayedEMF.toFixed(4)} V`, subtext: saltBridgeInserted ? `log₁₀(Q) = ${nernst.logQ.toFixed(3)}` : "Salt Bridge Removed — Circuit Open!", tone: "emerald" },
  ];

  return (
    <ChemistryLabShell
      experimentNumber={10}
      code="C12-E10"
      cbseSection="D"
      sourcePdfRef="NCERT Class XII Chemistry Lab Manual Exp 4.1 (lelm104.pdf pp. 2–4)"
      overviewSummary="Build and measure a realistic 3D Daniell Galvanic Cell (Zn | ZnSO₄ || CuSO₄ | Cu) across the exact NCERT electrolyte concentrations (1.0 M down to 0.0125 M) to verify the Nernst equation and the role of the KCl salt bridge."
      aim="To study the variation in cell potential of the Daniell cell Zn(s)/Zn²⁺(aq) || Cu²⁺(aq)/Cu(s) with change in concentration of electrolytes (CuSO₄ or ZnSO₄) at room temperature."
      chemicals={[
        { name: "1.0 M Zinc Sulphate (ZnSO₄) & Zinc Strip", spec: "Anode half-cell (40 mL)" },
        { name: "Copper Sulphate (CuSO₄) Series & Copper Strip", spec: "1.0 M, 0.25 M, 0.1 M, 0.05 M, 0.025 M, 0.0125 M (NCERT lelm104 p.3)" },
        { name: "KCl–Agar Salt Bridge", spec: "Maintains electrical neutrality & completes internal circuit" },
      ]}
      apparatus={[
        { name: "Two 50 mL Half-Cell Beakers & U-Tube Salt Bridge", spec: "Zn anode (left) & Cu cathode (right)" },
        { name: "High-Resistance Digital Voltmeter & Leads", spec: "0.001 V resolution" },
      ]}
      theory={[
        "In a Daniell cell, Zn is oxidised at the anode (Zn → Zn²⁺ + 2e⁻) and Cu²⁺ is reduced at the cathode (Cu²⁺ + 2e⁻ → Cu), giving E°_cell = +0.34 − (−0.76) = 1.10 V.",
        "By the Nernst equation at 298 K: E_cell = 1.10 − (0.0591/2) log₁₀([Zn²⁺]/[Cu²⁺]). Decreasing [Cu²⁺] decreases E_cell; decreasing [Zn²⁺] increases E_cell!",
      ]}
      equations={[
        { title: "Daniell Cell Reaction & Nernst Equation", equation: "Zn(s) + Cu²⁺(aq) → Zn²⁺(aq) + Cu(s);   E_cell = 1.10 − 0.02955 · log₁₀([Zn²⁺]/[Cu²⁺])", conditions: `[Zn²⁺] = ${znConc} M, [Cu²⁺] = ${cuConc} M at 298 K`, observation: `Digital voltmeter reads ${displayedEMF.toFixed(4)} V.` },
      ]}
      formulae={[
        { name: "Nernst Equation (298 K)", formula: "E_cell = 1.10 − 0.02955 log₁₀([Zn²⁺] / [Cu²⁺])", units: "Volts (V)", notes: "Slope vs log Q = −0.02955 V" },
      ]}
      procedure={[
        "Clean Zn and Cu strips with sandpaper and place them in 40 mL of 1.0 M ZnSO₄ and 0.25 M CuSO₄ respectively.",
        "Connect the two half-cells with an inverted KCl–agar salt bridge and connect Cu (+ terminal) and Zn (− terminal) to a high-resistance voltmeter.",
        "Record E_cell while successively replacing the cathode beaker with 0.25 M, 0.1 M, 0.05 M, 0.025 M, and 0.0125 M CuSO₄ (keeping [Zn²⁺] = 1.0 M).",
        "Plot E_cell vs log₁₀([Zn²⁺]/[Cu²⁺]) to confirm the straight-line Nernst slope of −0.0296 V.",
      ]}
      precautions={[
        "Polish metal electrodes with sandpaper before use to remove insulating oxide layers.",
        "Never leave the salt bridge dry or full of air bubbles; remove salt bridge between trials to prevent mixing.",
      ]}
      sourcesOfError={[
        "Using a low-resistance voltmeter draws current and lowers measured EMF below true open-circuit E_cell.",
      ]}
      vivaQuestions={[
        {
          id: "c12e10-v1",
          topic: "Salt Bridge",
          question: "What happens immediately to the voltmeter reading if the KCl salt bridge is lifted out of the Daniell cell?",
          options: ["EMF doubles", "EMF drops instantaneously to 0.00 V because the internal ionic circuit is broken", "EMF stays 1.10 V", "Polarity reverses"],
          correctIndex: 1,
          modelAnswer: "Without the salt bridge, charge builds up in both half-cells immediately and EMF falls to zero.",
          explanation: "The salt bridge completes the internal circuit and maintains electrical neutrality via K⁺ and Cl⁻ ion migration.",
        },
        {
          id: "c12e10-v2",
          topic: "Nernst Trend",
          question: "How does E_cell change when [Cu²⁺] is diluted from 1.0 M to 0.01 M while [Zn²⁺] stays at 1.0 M?",
          options: ["Increases by 0.059 V", "Decreases by 0.059 V (from 1.100 V to 1.041 V)", "Remains 1.100 V", "Drops to 0 V"],
          correctIndex: 1,
          modelAnswer: "log₁₀(1.0 / 0.01) = +2, so E_cell = 1.100 − 0.02955 × 2 = 1.041 V.",
          explanation: "Diluting the cathode reactant Cu²⁺ decreases cell potential.",
        },
      ]}
      learningMode={mode}
      onChangeLearningMode={setMode}
      guidedSteps={[
        { title: "Test Salt Bridge Role", instruction: "Toggle the Salt Bridge OFF and back ON to verify EMF drops to 0.000 V without ionic continuity.", hint: "Ensure Salt Bridge is inserted and record a reading.", isComplete: rows.length >= 1 },
        { title: "Sweep CuSO₄ Series (4+ Concentrations)", instruction: "Keep [Zn²⁺]=1.0 M and record E_cell across at least 4 CuSO₄ concentrations (1.0, 0.25, 0.05, 0.0125 M) to plot the linear Nernst graph.", hint: "Record ≥ 4 concentration pairs.", isComplete: trials.length >= 4 },
      ]}
      guidedCompleted={guidedDone}
      onCompleteGuided={() => setGuidedDone(true)}
      independentChallenge={{
        prompt: "Using E°_cell = 1.100 V at 298 K, calculate the exact Daniell cell potential E_cell when [Zn²⁺] = 1.0 M and [Cu²⁺] = 0.01 M (100× diluted).",
        numericFields: [
          { key: "emf", label: "E_cell at [Zn²⁺]=1.0 M, [Cu²⁺]=0.01 M", unit: "V", expected: 1.0409, tolerance: 0.006, hint: "E_cell = 1.100 - 0.02955 × log10(100)" },
        ],
      }}
      independentPassed={indDone}
      onIndependentPassed={() => setIndDone(true)}
      liveReaction={{
        title: "Daniell Galvanic Cell (Zn | Zn²⁺ || Cu²⁺ | Cu)",
        reactants: `Zn(s) + Cu²⁺(${cuConc} M)`,
        products: `Zn²⁺(${znConc} M) + Cu(s) + 2e⁻`,
        equation: `E_cell = 1.100 − 0.02955 log₁₀(${znConc}/${cuConc}) = ${nernst.eCellV.toFixed(4)} V`,
        conditions: saltBridgeInserted ? "298 K • KCl Salt Bridge Connected" : "SALT BRIDGE REMOVED — Open Circuit (0.000 V)",
        observation: `Digital Voltmeter: ${displayedEMF.toFixed(4)} V`,
        explanation: "Higher [Cu²⁺] or lower [Zn²⁺] drives the spontaneous redox reaction harder, raising E_cell.",
        accentHex: "#0284c7",
      }}
      renderVirtualLab={() => (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          <div className="lg:col-span-7">
            <ThreeLabCanvas
              badgeText="3D Daniell Galvanic Cell & KCl Salt Bridge"
              statusPill={`EMF = ${displayedEMF.toFixed(4)} V`}
              initialCamera={{ azimuth: 0.16, elevation: 0.22, distance: 6.8, lookAtY: -0.7 }}
              buildScene={(_scene, root) => {
                // Left Beaker: ZnSO4 (colourless) + Zinc Anode strip
                const znBeaker = createBeaker3D(0.75, 1.5, "#e0f2fe", 0.72);
                znBeaker.group.position.set(-1.35, -2.4, 0);
                root.add(znBeaker.group);

                const znStrip = new THREE.Mesh(new THREE.BoxGeometry(0.22, 1.75, 0.06), makeMetalMaterial(0x94a3b8, 0.28, 0.88));
                znStrip.position.set(-1.7, -1.38, 0);
                root.add(znStrip);

                // Right Beaker: CuSO4 (blue, intensity proportional to [Cu2+]) + Copper Cathode strip
                const cuBeaker = createBeaker3D(0.75, 1.5, "#0284c7", 0.72);
                cuBeaker.group.position.set(1.35, -2.4, 0);
                root.add(cuBeaker.group);

                const cuStrip = new THREE.Mesh(new THREE.BoxGeometry(0.22, 1.75, 0.06), makeMetalMaterial(0xc2410c, 0.3, 0.85));
                cuStrip.position.set(1.7, -1.38, 0);
                root.add(cuStrip);

                // Inverted U-Tube KCl Salt Bridge connecting both beakers
                const bridgeGroup = new THREE.Group();
                const bridgeMat = new THREE.MeshPhysicalMaterial({ color: 0xf8fafc, transparent: true, opacity: 0.75, roughness: 0.15 });
                const topBridge = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 2.2, 16), bridgeMat);
                topBridge.rotation.z = Math.PI / 2;
                topBridge.position.set(0, -0.5, 0);
                bridgeGroup.add(topBridge);
                [-1.08, 1.08].forEach((x) => {
                  const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 1.2, 16), bridgeMat);
                  arm.position.set(x, -1.08, 0);
                  bridgeGroup.add(arm);
                });
                root.add(bridgeGroup);

                // Voltmeter box above cell
                const meter = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.7, 0.45), makeMetalMaterial(0x1e293b, 0.4, 0.3));
                meter.position.set(0, 0.55, -0.2);
                root.add(meter);

                return () => {
                  const st = sceneRef.current;
                  const cuOpacity = Math.max(0.32, Math.min(0.92, 0.35 + Math.pow(st.cuConc, 0.35) * 0.58));
                  cuBeaker.setLiquid(0.72, "#0284c7", cuOpacity);
                  bridgeGroup.position.y = st.saltBridgeInserted ? 0 : 0.95;
                };
              }}
            />
          </div>

          <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-4 flex flex-col justify-between gap-3">
            <div className="space-y-3">
              <div className="p-3 rounded-xl bg-slate-900 text-center">
                <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Digital Voltmeter Reading</div>
                <div className="text-3xl font-mono font-black text-emerald-400 mt-0.5">{displayedEMF.toFixed(4)} V</div>
              </div>

              <div className="space-y-1">
                <div className="text-xs font-bold text-slate-700">Cathode [CuSO₄] Concentration (M):</div>
                <div className="grid grid-cols-3 gap-1.5">
                  {NCERT_CONCS.map((c) => (
                    <button
                      key={`cu-${c}`}
                      type="button"
                      onClick={() => setCuConc(c)}
                      className={`py-1.5 rounded-lg border text-xs font-mono font-black cursor-pointer ${cuConc === c ? "bg-sky-600 text-white border-sky-600" : "bg-slate-50 border-slate-200 text-slate-700"}`}
                    >
                      {c} M
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-1">
                <div className="text-xs font-bold text-slate-700">Anode [ZnSO₄] Concentration (M):</div>
                <div className="grid grid-cols-3 gap-1.5">
                  {[1.0, 0.1, 0.01].map((c) => (
                    <button
                      key={`zn-${c}`}
                      type="button"
                      onClick={() => setZnConc(c)}
                      className={`py-1.5 rounded-lg border text-xs font-mono font-black cursor-pointer ${znConc === c ? "bg-slate-900 text-white" : "bg-slate-50 border-slate-200 text-slate-700"}`}
                    >
                      {c} M
                    </button>
                  ))}
                </div>
              </div>

              <button
                type="button"
                onClick={() => setSaltBridgeInserted((v) => !v)}
                className={`w-full py-2 rounded-xl border text-xs font-black cursor-pointer ${saltBridgeInserted ? "bg-emerald-50 border-emerald-300 text-emerald-800" : "bg-rose-50 border-rose-300 text-rose-800"}`}
              >
                {saltBridgeInserted ? "KCl Salt Bridge: INSERTED ✓ (Click to Lift)" : "KCl Salt Bridge: REMOVED (Click to Insert)"}
              </button>
            </div>

            <button
              type="button"
              disabled={!saltBridgeInserted}
              onClick={recordCell}
              className="w-full px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-40 text-white text-xs font-black cursor-pointer"
            >
              Record Cell Potential Reading
            </button>
          </div>
        </div>
      )}
      observationColumns={[
        { key: "zn", label: "[Zn²⁺]", align: "right" },
        { key: "cu", label: "[Cu²⁺]", align: "right" },
        { key: "logQ", label: "log₁₀([Zn²⁺]/[Cu²⁺])", align: "right" },
        { key: "emf", label: "E_cell (V)", align: "right" },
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
