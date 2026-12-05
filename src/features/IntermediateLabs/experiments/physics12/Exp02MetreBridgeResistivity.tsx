// experiments/physics12/Exp02MetreBridgeResistivity.tsx
// Class 12 Physics E2: Resistance & Resistivity of a Given Wire Using a Metre Bridge
// (NCERT Experiments 1_2.pmd.pdf, pp. 6-13).

import React, { useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { Plus, CheckCircle2 } from "lucide-react";
import { PhysicsLabShell, LabObservationRow } from "../../framework/PhysicsLabShell";
import { ThreeLabCanvas } from "../../framework/ThreeLabCanvas";
import { AnalogMeterGauge } from "./components/AnalogMeterGauge";
import { E2_WIRES, computeMetreBridgeBalance, computeWireResistivity } from "./engines/elecEngines";

interface E2Row {
  id: string;
  knownR: number;
  lCm: number;
  remCm: number;
  unknownS: number;
}

export const Exp02MetreBridgeResistivity: React.FC = () => {
  const [learningMode, setLearningMode] = useState<"guided" | "independent">("guided");
  const [wireId, setWireId] = useState<"manganin" | "nichrome">("manganin");
  const [knownR, setKnownR] = useState<number>(3);
  const [jockeyCm, setJockeyCm] = useState<number>(50);
  const [guidedDone, setGuidedDone] = useState(false);
  const [indDone, setIndDone] = useState(false);
  const [rows, setRows] = useState<E2Row[]>([]);

  const wire = E2_WIRES.find((w) => w.id === wireId) ?? E2_WIRES[0];
  const st = useMemo(() => computeMetreBridgeBalance(knownR, wire.trueS, jockeyCm), [knownR, wire.trueS, jockeyCm]);

  const liveRef = useRef({ jockeyCm, galvDeflection: st.galvDeflection });
  liveRef.current = { jockeyCm, galvDeflection: st.galvDeflection };

  const handleRecord = () => {
    setRows((p) => [
      ...p,
      { id: `c12e2-${Date.now()}`, knownR, lCm: Number(jockeyCm.toFixed(1)), remCm: Number((100 - jockeyCm).toFixed(1)), unknownS: st.computedS },
    ]);
  };

  const meanS = rows.length ? rows.reduce((a, b) => a + b.unknownS, 0) / rows.length : null;
  const rho = meanS ? computeWireResistivity(meanS, wire.lengthM, wire.radiusMm) : null;

  const obsRows: LabObservationRow[] = rows.map((r) => ({
    id: r.id,
    cells: { R: r.knownR, l: r.lCm.toFixed(1), rem: r.remCm.toFixed(1), S: r.unknownS.toFixed(2) },
  }));

  return (
    <PhysicsLabShell
      experimentNumber={2}
      code="E2"
      sourcePdfRef="NCERT Class 12 Physics Lab Manual • Experiments 1_2.pmd.pdf, pp. 6–13 (Manual pp. 28–35)"
      overviewSummary="Slide a brass jockey along a 100 cm uniform resistance wire on a 3D Metre Bridge (Wheatstone's Bridge) to locate the zero-deflection galvanometer null point, calculate unknown resistance S, and determine resistivity ρ."
      aim="To determine the resistance of a given wire using a metre bridge and hence determine the resistivity of the material of the wire."
      apparatus={[
        { name: "Metre Bridge (100 cm Uniform Wire)", spec: "Mounted on wooden board with thick copper strips and gaps E & F" },
        { name: "Resistance Box (RBox), Unknown Wire & Centre-Zero Galvanometer", spec: "Known R = 1–10 Ω; unknown wire L = 1.00 m" },
        { name: "Leclanché Cell, Plug Key & Sliding Jockey", spec: "Detects zero-current null point along wire AC" },
      ]}
      apparatusExplanation={[
        "The Metre Bridge implements Wheatstone's Bridge with the two lower ratio arms formed by segments AD (length l) and DC (length 100 − l) of the uniform 100 cm wire.",
        "When galvanometer deflection is strictly zero (null point), S / R = l / (100 − l) ⇒ S = R · l / (100 − l).",
      ]}
      theory={[
        "At null deflection of the balanced Wheatstone bridge, S / R = l / (100 − l), giving unknown resistance S = R × l / (100 − l).",
        "Using wire length L and cross-sectional area A = πr² (from screw gauge radius r), specific resistance (resistivity) is ρ = S · π r² / L.",
      ]}
      formulae={[
        { name: "Metre Bridge Balance", formula: "S = R × l / (100 − l)", units: "Ω" },
        { name: "Specific Resistance (Resistivity)", formula: "ρ = S × π r² / L", units: "Ω·m" },
      ]}
      procedure={[
        "Connect unknown wire S in left gap E and known Resistance Box R in right gap F.",
        "Select a known resistance R (e.g., 2, 3, 4, 5 Ω) so the null point lies comfortably in the middle third (30–70 cm) to minimize end error.",
        "Slide jockey J smoothly along the 100 cm wire until the center-zero galvanometer needle reads strictly 0.0 div.",
        "Record l, (100 − l), and S across 4 values of R, then calculate mean S and resistivity ρ = S π r² / L.",
      ]}
      precautions={[
        "Tap the jockey gently along the wire; never rub/scrape it continuously lest wire uniformity be damaged.",
        "Choose R so the balance length l falls near 40–60 cm where fractional percentage error is minimized.",
      ]}
      sourcesOfError={[
        "End resistance at copper strip solder junctions (reduced by interchanging gaps E and F).",
        "Non-uniform cross-section of the 100 cm bridge wire.",
      ]}
      discussion={[
        "Percentage error in S = R l / (100 − l) is mathematically minimal when l = 50.0 cm (dS/S ∝ 1 / [l(100 − l)]).",
      ]}
      selfAssessment={[
        "Why is it recommended to obtain the null point near the middle (40–60 cm) of the metre bridge wire?",
        "Why are the connecting strips on a metre bridge made of thick copper?",
      ]}
      vivaQuestions={[
        {
          id: "c12e2-q1",
          topic: "Null Point Precision",
          question: "Where along the 100 cm metre bridge wire is the fractional error in unknown resistance S smallest?",
          options: ["Near the middle (l ≈ 50 cm)", "Near 5 cm", "Near 95 cm", "At 0 cm"],
          correctIndex: 0,
          modelAnswer: "Error in l/(100 − l) is minimized when l(100 − l) is maximized, which occurs at l = 50 cm.",
          explanation: "Standard calculus minimization of ΔS/S.",
        },
        {
          id: "c12e2-q2",
          topic: "Thick Copper Strips",
          question: "Why are the bridge connectors made of thick, wide copper strips?",
          options: [
            "To keep their own resistance negligible compared to the resistance wire.",
            "To make the bridge heavier.",
            "To increase end error.",
            "To insulate the galvanometer.",
          ],
          correctIndex: 0,
          modelAnswer: "Copper has low resistivity and large cross-section A, keeping R = ρL/A practically zero.",
          explanation: "Prevents unknown lead resistances from skewing the Wheatstone ratio.",
        },
      ]}
      learningMode={learningMode}
      onChangeLearningMode={setLearningMode}
      guidedSteps={[
        { title: "Select Known Resistance R & Locate Null Point", instruction: "Slide Jockey J along the 100 cm wire until the center-zero galvanometer reads 0.0 div.", hint: `Null point for R = ${knownR} Ω is near ${st.nullCm} cm.`, isComplete: st.isNull },
        { title: "Record ≥ 4 Different R Values", instruction: "Change RBox across 4 values (e.g. 2, 3, 4, 6 Ω), find the null point each time, and record.", hint: `Recorded ${rows.length}/4 trials.`, isComplete: rows.length >= 4 },
      ]}
      guidedCompleted={guidedDone}
      onCompleteGuided={() => setGuidedDone(true)}
      independentChallenge={{
        prompt: `With Known R = ${knownR} Ω and null point l = ${st.nullCm} cm, calculate Unknown Resistance S = R × l / (100 − l) (Ω).`,
        fields: [
          { key: "S", label: "Unknown Resistance S", unit: "Ω", expected: wire.trueS, tolerance: 0.15, hint: `${knownR} × ${st.nullCm} / ${(100 - st.nullCm).toFixed(2)} = ${wire.trueS.toFixed(2)} Ω.` },
        ],
      }}
      independentPassed={indDone}
      onIndependentPassed={() => { setIndDone(true); handleRecord(); }}
      observationColumns={[
        { key: "R", label: "Known R (Ω)", align: "right" },
        { key: "l", label: "Null l (cm)", align: "right" },
        { key: "rem", label: "100 − l (cm)", align: "right" },
        { key: "S", label: "Unknown S (Ω)", align: "right" },
      ]}
      observationRows={obsRows}
      onDeleteRow={(id) => setRows((p) => p.filter((x) => x.id !== id))}
      onClearRows={() => setRows([])}
      minTrialsRecommended={4}
      calculations={
        meanS && rho
          ? [
              {
                title: "Mean Unknown Resistance S & Specific Resistance (ρ)",
                formula: "ρ = S × π r² / L",
                substitution: `S = ${meanS.toFixed(3)} Ω, r = ${wire.radiusMm} mm, L = ${wire.lengthM} m`,
                result: `ρ = ${(rho * 1e7).toFixed(2)} × 10⁻⁷ Ω·m`,
              },
            ]
          : []
      }
      results={[
        { label: "Unknown Resistance (S)", value: meanS ? `${meanS.toFixed(2)} Ω` : "Pending", subtext: wire.name.split(" (")[0], tone: "blue" },
        { label: "Wire Resistivity (ρ)", value: rho ? `${(rho * 1e7).toFixed(2)} × 10⁻⁷ Ω·m` : "Pending", subtext: `L = ${wire.lengthM} m, r = ${wire.radiusMm} mm`, tone: "emerald" },
      ]}
      renderVirtualLab={() => (
        <div className="space-y-4">
          <ThreeLabCanvas
            badgeText="3D Metre Bridge (Wheatstone Balance — E2)"
            statusPill={st.isNull ? `NULL POINT FOUND at l = ${jockeyCm.toFixed(1)} cm!` : `Galv: ${st.galvDeflection > 0 ? "+" : ""}${st.galvDeflection} div`}
            initialCamera={{ azimuth: 0.14, elevation: 0.42, distance: 8.8, lookAtY: -0.2 }}
            buildScene={(_scene, root) => {
              const wood = new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.65 });
              const copper = new THREE.MeshStandardMaterial({ color: 0xc87544, metalness: 0.85, roughness: 0.22 });
              const wireMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.9, roughness: 0.2 });

              const board = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.25, 2.2), wood);
              board.position.y = -1.1;
              root.add(board);

              // 3 Copper Strips leaving Gaps E (left) & F (right)
              const stripL = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.06, 0.35), copper);
              stripL.position.set(-2.7, -0.94, -0.6);
              const stripM = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.06, 0.35), copper);
              stripM.position.set(0, -0.94, -0.6);
              const stripR = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.06, 0.35), copper);
              stripR.position.set(2.7, -0.94, -0.6);
              root.add(stripL, stripM, stripR);

              // Resistance Box in right gap F
              const rBox = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.55, 0.75), new THREE.MeshStandardMaterial({ color: 0x1e293b }));
              rBox.position.set(1.65, -0.7, -0.6);
              root.add(rBox);

              // Unknown Wire Coil in left gap E
              const unkCoil = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.06, 10, 24), copper);
              unkCoil.rotation.x = Math.PI / 2;
              unkCoil.position.set(-1.65, -0.88, -0.6);
              root.add(unkCoil);

              // 100 cm Uniform Metre Bridge Wire (x = -3.0 to +3.0 => 6.0 units = 100 cm)
              const bridgeWire = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 6.0, 12), wireMat);
              bridgeWire.rotation.z = Math.PI / 2;
              bridgeWire.position.set(0, -0.92, 0.65);
              root.add(bridgeWire);

              // Sliding Brass Jockey
              const jockey = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.75, 16), copper);
              jockey.rotation.x = Math.PI;
              jockey.position.set(0, -0.52, 0.65);
              root.add(jockey);

              return () => {
                jockey.position.x = -3.0 + (liveRef.current.jockeyCm / 100) * 6.0;
              };
            }}
          />

          <div className="bg-white rounded-2xl border border-slate-200 p-4 space-y-3">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 items-center">
              <AnalogMeterGauge
                label="Centre-Zero Galvanometer"
                unit="div"
                value={st.galvDeflection}
                min={-30}
                max={30}
                centerZero
                highlightNull={st.isNull}
              />

              <div className="md:col-span-2 space-y-3">
                <div className="flex flex-wrap gap-2">
                  {E2_WIRES.map((w) => (
                    <button
                      key={w.id}
                      type="button"
                      onClick={() => { setWireId(w.id); setRows([]); }}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold border cursor-pointer ${
                        wireId === w.id ? "bg-slate-900 text-white border-slate-900" : "bg-slate-50 text-slate-700 border-slate-200"
                      }`}
                    >
                      {w.name}
                    </button>
                  ))}
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-xs font-bold text-slate-600">Resistance Box R:</span>
                  {[1, 2, 3, 4, 6, 8, 10].map((r) => (
                    <button
                      key={r}
                      type="button"
                      onClick={() => setKnownR(r)}
                      className={`px-2.5 py-1 rounded-lg text-xs font-mono font-bold cursor-pointer ${
                        knownR === r ? "bg-blue-600 text-white" : "bg-slate-100 text-slate-700"
                      }`}
                    >
                      {r} Ω
                    </button>
                  ))}
                </div>

                <div className="space-y-1.5">
                  <div className="flex justify-between text-xs font-bold text-slate-700">
                    <span>Slide Jockey Position l (cm)</span>
                    <span className="font-mono text-indigo-700">
                      l = {jockeyCm.toFixed(1)} cm • (100 − l) = {(100 - jockeyCm).toFixed(1)} cm
                    </span>
                  </div>
                  <input
                    type="range"
                    min={5}
                    max={95}
                    step={0.2}
                    value={jockeyCm}
                    onChange={(e) => setJockeyCm(parseFloat(e.target.value))}
                    className="w-full accent-blue-600 cursor-pointer"
                  />
                  <div className="flex justify-end gap-2">
                    {learningMode === "guided" && (
                      <button
                        type="button"
                        onClick={() => setJockeyCm(st.nullCm)}
                        className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-bold flex items-center gap-1 cursor-pointer"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /> Locate Null Point
                      </button>
                    )}
                    {learningMode === "guided" && st.isNull && (
                      <button
                        type="button"
                        onClick={handleRecord}
                        className="px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black flex items-center gap-1 cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" /> Record Null Balance
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    />
  );
};

export default Exp02MetreBridgeResistivity;
