// experiments/physics12/Exp07GalvanometerConversion.tsx
// Class 12 Physics E7: Conversion of Galvanometer into (i) Ammeter (0-30 mA)
// and (ii) Voltmeter (0-3 V) and Verification (NCERT E-6-7.pmd.pdf, pp. 7-12).

import React, { useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { Plus, CheckCircle2 } from "lucide-react";
import { PhysicsLabShell, LabObservationRow } from "../../framework/PhysicsLabShell";
import { ThreeLabCanvas } from "../../framework/ThreeLabCanvas";
import { AnalogMeterGauge } from "./components/AnalogMeterGauge";
import { E6_TRUE_G_OHM, E6_TRUE_K_A_PER_DIV, computeGalvConversionParams } from "./engines/elecEngines";

interface E7Row {
  id: string;
  mode: "ammeter" | "voltmeter";
  standardVal: number;
  convertedDiv: number;
  convertedVal: number;
  errorVal: number;
}

export const Exp07GalvanometerConversion: React.FC = () => {
  const [learningMode, setLearningMode] = useState<"guided" | "independent">("guided");
  const [convMode, setConvMode] = useState<"ammeter" | "voltmeter">("ammeter");
  const [shuntInputOhm, setShuntInputOhm] = useState<number>(2.04);
  const [seriesInputOhm, setSeriesInputOhm] = useState<number>(4900);
  const [testDriveFrac, setTestDriveFrac] = useState<number>(0.5);
  const [guidedDone, setGuidedDone] = useState(false);
  const [indDone, setIndDone] = useState(false);
  const [rows, setRows] = useState<E7Row[]>([]);

  const params = useMemo(
    () => computeGalvConversionParams(E6_TRUE_G_OHM, E6_TRUE_K_A_PER_DIV, 30, 30, 3.0),
    []
  );

  // Compute real live reading of converted meter vs standard reference meter
  const sim = useMemo(() => {
    if (convMode === "ammeter") {
      const trueCurrentMa = Number((testDriveFrac * 30).toFixed(2));
      const trueI_A = trueCurrentMa / 1000;
      const igA = (trueI_A * shuntInputOhm) / (E6_TRUE_G_OHM + shuntInputOhm);
      const div = Math.min(30, igA / E6_TRUE_K_A_PER_DIV);
      const convertedMa = Number((div * (30 / 30)).toFixed(2)); // LC = 1 mA/div
      return {
        standardVal: trueCurrentMa,
        convertedDiv: Number(div.toFixed(2)),
        convertedVal: convertedMa,
        errorVal: Number((convertedMa - trueCurrentMa).toFixed(2)),
        unit: "mA",
        maxRange: 30,
      };
    } else {
      const trueVoltV = Number((testDriveFrac * 3.0).toFixed(2));
      const igA = trueVoltV / (E6_TRUE_G_OHM + seriesInputOhm);
      const div = Math.min(30, igA / E6_TRUE_K_A_PER_DIV);
      const convertedV = Number((div * (3.0 / 30)).toFixed(2)); // LC = 0.1 V/div
      return {
        standardVal: trueVoltV,
        convertedDiv: Number(div.toFixed(2)),
        convertedVal: convertedV,
        errorVal: Number((convertedV - trueVoltV).toFixed(2)),
        unit: "V",
        maxRange: 3,
      };
    }
  }, [convMode, shuntInputOhm, seriesInputOhm, testDriveFrac]);

  const isAccurate = Math.abs(sim.errorVal) <= (convMode === "ammeter" ? 0.5 : 0.06);
  const liveRef = useRef({ convMode, div: sim.convertedDiv });
  liveRef.current = { convMode, div: sim.convertedDiv };

  const handleRecord = () => {
    setRows((p) => [
      ...p,
      {
        id: `c12e7-${Date.now()}`,
        mode: convMode,
        standardVal: sim.standardVal,
        convertedDiv: sim.convertedDiv,
        convertedVal: sim.convertedVal,
        errorVal: sim.errorVal,
      },
    ]);
  };

  const obsRows: LabObservationRow[] = rows.map((r) => ({
    id: r.id,
    cells: {
      mode: r.mode === "ammeter" ? "Ammeter (0–30 mA)" : "Voltmeter (0–3 V)",
      std: `${r.standardVal.toFixed(2)} ${r.mode === "ammeter" ? "mA" : "V"}`,
      div: r.convertedDiv.toFixed(1),
      conv: `${r.convertedVal.toFixed(2)} ${r.mode === "ammeter" ? "mA" : "V"}`,
      err: `${r.errorVal >= 0 ? "+" : ""}${r.errorVal.toFixed(2)}`,
    },
  }));

  return (
    <PhysicsLabShell
      experimentNumber={7}
      code="E7"
      sourcePdfRef="NCERT Class 12 Physics Lab Manual • E-6-7.pmd.pdf, pp. 7–12 (Manual pp. 59–64)"
      overviewSummary="Convert a known moving-coil galvanometer (G = 100 Ω, k = 20 µA/div, I_g = 0.6 mA) into (i) a 0–30 mA Ammeter using a low parallel shunt S, and (ii) a 0–3 V Voltmeter using a high series resistance R, then verify against standard meters."
      aim="To convert the given galvanometer (of known resistance and figure of merit) into (i) an ammeter of desired range (0 to 30 mA) and (ii) a voltmeter of desired range (0 to 3 V) and to verify the same."
      apparatus={[
        { name: "Weston Galvanometer", spec: "Known G = 100 Ω, N = 30 div, k = 20 µA/div ⇒ I_g = 0.60 mA" },
        { name: "Low Shunt Wire (S) & High Series Resistance Box (R)", spec: "S = 2.04 Ω in parallel for Ammeter; R = 4900 Ω in series for Voltmeter" },
        { name: "Standard Reference Ammeter / Voltmeter, Battery & Rheostat", spec: "Verifies converted meter accuracy across full range" },
      ]}
      apparatusExplanation={[
        "Connecting a tiny parallel shunt S = I_g G / (I − I_g) bypasses 98% of the current safely around the delicate coil, turning the galvanometer into a low-resistance Ammeter.",
        "Connecting a large series multiplier R = (V / I_g) − G limits full-scale coil current to I_g at 3 V, turning it into a high-resistance Voltmeter.",
      ]}
      theory={[
        "(i) Ammeter Conversion: I_g · G = (I − I_g) · S ⇒ S = (I_g G) / (I − I_g) = (0.0006 × 100) / (0.030 − 0.0006) = 2.041 Ω.",
        "(ii) Voltmeter Conversion: V = I_g (G + R) ⇒ R = (V / I_g) − G = (3.0 / 0.0006) − 100 = 4900 Ω.",
      ]}
      formulae={[
        { name: "Full-Scale Current", formula: "I_g = N × k", units: "0.60 mA" },
        { name: "Ammeter Shunt (Parallel)", formula: "S = (I_g × G) / (I − I_g)", units: "2.041 Ω" },
        { name: "Voltmeter Multiplier (Series)", formula: "R = (V / I_g) − G", units: "4900 Ω" },
      ]}
      procedure={[
        "Calculate exact full-scale current I_g = N × k = 30 × 20 µA = 0.60 mA.",
        "Part (i): Set parallel shunt S = 2.04 Ω, sweep test current from 0 to 30 mA, and verify converted Ammeter matches Standard Ammeter.",
        "Part (ii): Switch to Voltmeter mode, set series resistance R = 4900 Ω, sweep test voltage from 0 to 3 V, and verify converted Voltmeter matches Standard Voltmeter.",
      ]}
      precautions={[
        "Connect converted Ammeter strictly in series and converted Voltmeter strictly in parallel.",
        "Measure exact shunt wire length accurately so S matches calculated resistance.",
      ]}
      sourcesOfError={[
        "Slight error in shunt resistance S or series box R causing proportional calibration offset.",
      ]}
      discussion={[
        "An ideal ammeter has zero resistance (very small S in parallel), while an ideal voltmeter has infinite resistance (very large R in series).",
      ]}
      selfAssessment={[
        "What happens if you mistakenly connect the shunt S in series instead of parallel when making an ammeter?",
      ]}
      vivaQuestions={[
        {
          id: "c12e7-q1",
          topic: "Shunt vs Multiplier",
          question: "How is a galvanometer converted into an ammeter and into a voltmeter respectively?",
          options: [
            "Low resistance in parallel for Ammeter; High resistance in series for Voltmeter.",
            "High resistance in parallel for Ammeter; Low resistance in series for Voltmeter.",
            "High resistance in series for both.",
            "Low resistance in parallel for both.",
          ],
          correctIndex: 0,
          modelAnswer: "Ammeter needs low parallel shunt S; Voltmeter needs high series multiplier R.",
          explanation: "Ensures minimal voltage drop for ammeters and minimal current draw for voltmeters.",
        },
      ]}
      learningMode={learningMode}
      onChangeLearningMode={setLearningMode}
      guidedSteps={[
        { title: "Verify Ammeter Conversion (0–30 mA)", instruction: "Tune Parallel Shunt S = 2.04 Ω, vary test current, and record 2 verification readings.", hint: `Required S = ${params.shuntSOhm} Ω.`, isComplete: rows.filter((r) => r.mode === "ammeter").length >= 2 },
        { title: "Verify Voltmeter Conversion (0–3 V)", instruction: "Switch to Voltmeter Mode, set Series R = 4900 Ω, vary voltage, and record 2 verification readings.", hint: `Required R = ${params.seriesROhm} Ω.`, isComplete: rows.filter((r) => r.mode === "voltmeter").length >= 2 },
      ]}
      guidedCompleted={guidedDone}
      onCompleteGuided={() => setGuidedDone(true)}
      independentChallenge={{
        prompt: "For G = 100 Ω and I_g = 0.60 mA, calculate required Shunt S (Ω) for 0–30 mA Ammeter and Series R (Ω) for 0–3 V Voltmeter.",
        fields: [
          { key: "S", label: "Parallel Shunt S (0–30 mA)", unit: "Ω", expected: params.shuntSOhm, tolerance: 0.08, hint: `S = (0.6 × 100)/(30 − 0.6) = 2.041 Ω.` },
          { key: "R", label: "Series Multiplier R (0–3 V)", unit: "Ω", expected: params.seriesROhm, tolerance: 50, hint: `R = (3.0 / 0.0006) − 100 = 4900 Ω.` },
        ],
      }}
      independentPassed={indDone}
      onIndependentPassed={() => { setIndDone(true); handleRecord(); }}
      observationColumns={[
        { key: "mode", label: "Converted Instrument" },
        { key: "std", label: "Standard Meter", align: "right" },
        { key: "div", label: "Galv Div", align: "right" },
        { key: "conv", label: "Converted Reading", align: "right" },
        { key: "err", label: "Diff / Error", align: "right" },
      ]}
      observationRows={obsRows}
      onDeleteRow={(id) => setRows((p) => p.filter((x) => x.id !== id))}
      onClearRows={() => setRows([])}
      minTrialsRecommended={4}
      calculations={[
        { title: "Part (i): Shunt Resistance for 0–30 mA Ammeter", formula: "S = I_g G / (I − I_g)", substitution: `(0.6 mA × 100 Ω) / (30 mA − 0.6 mA)`, result: `S = ${params.shuntSOhm} Ω (Parallel)` },
        { title: "Part (ii): Series Resistance for 0–3 V Voltmeter", formula: "R = (V / I_g) − G", substitution: `(3.0 V / 0.0006 A) − 100 Ω`, result: `R = ${params.seriesROhm} Ω (Series)` },
      ]}
      results={[
        { label: "Ammeter Shunt (0–30 mA)", value: `${params.shuntSOhm} Ω`, subtext: "Connected in parallel across G", tone: "blue" },
        { label: "Voltmeter Multiplier (0–3 V)", value: `${params.seriesROhm} Ω`, subtext: "Connected in series with G", tone: "emerald" },
      ]}
      renderVirtualLab={() => (
        <div className="space-y-4">
          <ThreeLabCanvas
            badgeText={`3D Galvanometer → ${convMode === "ammeter" ? "Ammeter (0–30 mA)" : "Voltmeter (0–3 V)"} (E7)`}
            statusPill={isAccurate ? "Calibrated Match with Standard Meter ✓" : `Calibration Error: ${sim.errorVal} ${sim.unit}`}
            initialCamera={{ azimuth: 0.22, elevation: 0.34, distance: 8.6, lookAtY: -0.1 }}
            buildScene={(_scene, root) => {
              const board = new THREE.Mesh(new THREE.BoxGeometry(6.6, 0.24, 3.2), new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.7 }));
              board.position.y = -1.2;
              root.add(board);

              const convMeter = new THREE.Mesh(new THREE.BoxGeometry(1.6, 1.15, 1.0), new THREE.MeshStandardMaterial({ color: 0x1e3a8a }));
              convMeter.position.set(-1.3, -0.5, 0.4);
              const stdMeter = new THREE.Mesh(new THREE.BoxGeometry(1.6, 1.15, 1.0), new THREE.MeshStandardMaterial({ color: 0x064e3b }));
              stdMeter.position.set(1.5, -0.5, 0.4);
              const resAddon = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.45, 0.6), new THREE.MeshStandardMaterial({ color: 0xd97706 }));
              resAddon.position.set(-1.3, -0.85, -0.8);
              root.add(convMeter, stdMeter, resAddon);

              return () => {
                (resAddon.material as THREE.MeshStandardMaterial).color.set(liveRef.current.convMode === "ammeter" ? 0xf59e0b : 0x6366f1);
              };
            }}
          />

          <div className="bg-white rounded-2xl border border-slate-200 p-4 space-y-3">
            <div className="inline-flex rounded-xl bg-slate-100 p-1">
              <button type="button" onClick={() => setConvMode("ammeter")} className={`px-3 py-1.5 rounded-lg text-xs font-black cursor-pointer ${convMode === "ammeter" ? "bg-blue-600 text-white" : "text-slate-600"}`}>
                Part (i): Convert to Ammeter (0–30 mA)
              </button>
              <button type="button" onClick={() => setConvMode("voltmeter")} className={`px-3 py-1.5 rounded-lg text-xs font-black cursor-pointer ${convMode === "voltmeter" ? "bg-indigo-600 text-white" : "text-slate-600"}`}>
                Part (ii): Convert to Voltmeter (0–3 V)
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <AnalogMeterGauge label={`Converted ${convMode === "ammeter" ? "Ammeter" : "Voltmeter"}`} unit={sim.unit} value={sim.convertedVal} min={0} max={sim.maxRange} highlightNull={isAccurate} />
              <AnalogMeterGauge label={`Standard ${convMode === "ammeter" ? "Ammeter" : "Voltmeter"}`} unit={sim.unit} value={sim.standardVal} min={0} max={sim.maxRange} />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-3 rounded-xl bg-slate-50 border border-slate-200">
              {convMode === "ammeter" ? (
                <div>
                  <div className="flex justify-between text-xs font-bold text-slate-700">
                    <span>Parallel Shunt Resistance S</span>
                    <span className="font-mono text-amber-700">{shuntInputOhm.toFixed(2)} Ω</span>
                  </div>
                  <input type="range" min={1.0} max={4.0} step={0.02} value={shuntInputOhm} onChange={(e) => setShuntInputOhm(parseFloat(e.target.value))} className="w-full accent-amber-600 cursor-pointer" />
                </div>
              ) : (
                <div>
                  <div className="flex justify-between text-xs font-bold text-slate-700">
                    <span>Series Multiplier Resistance R</span>
                    <span className="font-mono text-indigo-700">{seriesInputOhm.toFixed(0)} Ω</span>
                  </div>
                  <input type="range" min={3000} max={7000} step={50} value={seriesInputOhm} onChange={(e) => setSeriesInputOhm(parseFloat(e.target.value))} className="w-full accent-indigo-600 cursor-pointer" />
                </div>
              )}

              <div>
                <div className="flex justify-between text-xs font-bold text-slate-700">
                  <span>Verification Rheostat Drive</span>
                  <span className="font-mono text-blue-700">{sim.standardVal.toFixed(2)} {sim.unit}</span>
                </div>
                <input type="range" min={0.1} max={1.0} step={0.1} value={testDriveFrac} onChange={(e) => setTestDriveFrac(parseFloat(e.target.value))} className="w-full accent-blue-600 cursor-pointer" />
              </div>
            </div>

            <div className="flex justify-end gap-2">
              {learningMode === "guided" && (
                <button
                  type="button"
                  onClick={() => (convMode === "ammeter" ? setShuntInputOhm(params.shuntSOhm) : setSeriesInputOhm(params.seriesROhm))}
                  className="px-3 py-1.5 rounded-xl bg-slate-100 text-xs font-bold flex items-center gap-1 cursor-pointer"
                >
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /> Set Exact {convMode === "ammeter" ? "Shunt S" : "Series R"}
                </button>
              )}
              {learningMode === "guided" && (
                <button type="button" onClick={handleRecord} className="px-3.5 py-1.5 rounded-xl bg-emerald-600 text-white text-xs font-black flex items-center gap-1 cursor-pointer">
                  <Plus className="w-3.5 h-3.5" /> Record Verification Point
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    />
  );
};

export default Exp07GalvanometerConversion;
