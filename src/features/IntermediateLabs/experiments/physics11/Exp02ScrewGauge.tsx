// experiments/physics11/Exp02ScrewGauge.tsx
// Experiment 2 (E2): Use of Screw Gauge to Measure Diameter of a Wire,
// Thickness of a Sheet, and Volume of an Irregular Lamina (NCERT kelm102.pdf, pp. 11-19).

import React, { useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { RotateCw, RotateCcw, CheckCircle2, Plus } from "lucide-react";
import { PhysicsLabShell, LabObservationRow } from "../../framework/PhysicsLabShell";
import { ThreeLabCanvas } from "../../framework/ThreeLabCanvas";
import {
  E2_SPECIMENS,
  computeLaminaVolumeCm3,
  computeScrewGaugeReading,
} from "./engines/batch1Engines";

interface E2Row {
  id: string;
  specimenId: string;
  specimenName: string;
  position: number;
  psrMm: number;
  csrDiv: number;
  observedMm: number;
  zeroCorrMm: number;
  correctedMm: number;
}

export const Exp02ScrewGauge: React.FC = () => {
  const [learningMode, setLearningMode] = useState<"guided" | "independent">("guided");
  const [specimenId, setSpecimenId] = useState<"wire" | "sheet" | "lamina">("wire");
  const [positionIdx, setPositionIdx] = useState(0);
  const [zeroErrorDivs, setZeroErrorDivs] = useState<number>(0);
  const [pitchMm, setPitchMm] = useState<number>(1.0);
  const [spindleGapMm, setSpindleGapMm] = useState<number>(3.2);
  const [ratchetClicked, setRatchetClicked] = useState(false);
  const [guidedDone, setGuidedDone] = useState(false);
  const [indDone, setIndDone] = useState(false);
  const [rows, setRows] = useState<E2Row[]>([]);

  const specimen = E2_SPECIMENS.find((s) => s.id === specimenId) ?? E2_SPECIMENS[0];
  const targetMm = Number((specimen.baseMm + specimen.offsetsMm[positionIdx % 3]).toFixed(2));
  const reading = useMemo(
    () => computeScrewGaugeReading(spindleGapMm, { pitchMm, circularDivisions: 100 }, zeroErrorDivs),
    [spindleGapMm, pitchMm, zeroErrorDivs]
  );
  const inContact = Math.abs(reading.physicalMm - targetMm) <= 0.015;

  const liveRef = useRef({ spindleGapMm, targetMm, specimenId, inContact });
  liveRef.current = { spindleGapMm, targetMm, specimenId, inContact };

  const adjustSpindle = (nextMm: number) => {
    const clamped = Math.max(targetMm, Math.min(8.0, nextMm));
    setSpindleGapMm(Number(clamped.toFixed(2)));
    setRatchetClicked(Math.abs(clamped - targetMm) <= 0.015);
  };

  const handleRecord = () => {
    setRows((prev) => [
      ...prev,
      {
        id: `e2-${Date.now()}`,
        specimenId,
        specimenName: specimen.name.split(" (")[0],
        position: positionIdx + 1,
        psrMm: reading.psrMm,
        csrDiv: reading.csrDiv,
        observedMm: reading.observedMm,
        zeroCorrMm: reading.zeroCorrectionMm,
        correctedMm: reading.correctedMm,
      },
    ]);
  };

  const wireRows = rows.filter((r) => r.specimenId === "wire");
  const sheetRows = rows.filter((r) => r.specimenId === "sheet");
  const laminaRows = rows.filter((r) => r.specimenId === "lamina");
  const meanOf = (list: E2Row[]) =>
    list.length ? list.reduce((a, b) => a + b.correctedMm, 0) / list.length : null;

  const wireMean = meanOf(wireRows);
  const sheetMean = meanOf(sheetRows);
  const laminaMean = meanOf(laminaRows);
  const laminaVol = laminaMean ? computeLaminaVolumeCm3(14.8, laminaMean) : null;

  const obsRows: LabObservationRow[] = rows.map((r) => ({
    id: r.id,
    cells: {
      specimen: `${r.specimenName} (Pos ${r.position})`,
      psr: r.psrMm.toFixed(2),
      csr: r.csrDiv,
      obs: r.observedMm.toFixed(2),
      zc: (r.zeroCorrMm >= 0 ? "+" : "") + r.zeroCorrMm.toFixed(2),
      corr: r.correctedMm.toFixed(2),
    },
  }));

  const calculations = [
    ...(wireMean !== null
      ? [
          {
            title: `Mean Diameter of Wire (${wireRows.length} trials)`,
            formula: "D = Σ(Corrected Diameter) / N",
            substitution: `(${wireRows.map((r) => r.correctedMm.toFixed(2)).join(" + ")}) / ${wireRows.length}`,
            result: `${wireMean.toFixed(3)} mm = ${(wireMean / 10).toFixed(4)} cm`,
          },
        ]
      : []),
    ...(sheetMean !== null
      ? [
          {
            title: `Mean Thickness of Sheet (${sheetRows.length} trials)`,
            formula: "t = Σ(Corrected Thickness) / N",
            substitution: `(${sheetRows.map((r) => r.correctedMm.toFixed(2)).join(" + ")}) / ${sheetRows.length}`,
            result: `${sheetMean.toFixed(3)} mm = ${(sheetMean / 10).toFixed(4)} cm`,
          },
        ]
      : []),
    ...(laminaMean !== null && laminaVol !== null
      ? [
          {
            title: "Volume of Irregular Lamina (Area from mm Graph Paper = 14.80 cm²)",
            formula: "V = Area (A) × Mean Thickness (t)",
            substitution: `14.80 cm² × ${(laminaMean / 10).toFixed(4)} cm`,
            result: `${laminaVol.toFixed(3)} cm³ (${laminaVol.toFixed(3)} × 10⁻⁶ m³)`,
          },
        ]
      : []),
  ];

  return (
    <PhysicsLabShell
      experimentNumber={2}
      code="E2"
      sourcePdfRef="NCERT Class 11 Physics Lab Manual (2025–26) • kelm102.pdf, pp. 11–19 (Manual pp. 33–41)"
      overviewSummary="Operate a precision 3D Micrometer Screw Gauge with rotating thimble, sleeve pitch scale, friction ratchet, and zero-error calibration to measure the diameter of a thin wire, thickness of a sheet, and volume of an irregular lamina."
      aim="Use of screw gauge to (a) measure diameter of a given wire, (b) measure thickness of a given sheet, and (c) determine volume of an irregular lamina."
      apparatus={[
        { name: "Micrometer Screw Gauge", spec: "Pitch = 1 mm (configurable 0.5 mm), 100 circular divisions, LC = 0.01 mm" },
        { name: "Thin Constantan Wire", spec: "Uniform cylindrical wire (~0.72 mm diameter)" },
        { name: "Glass Slide / Metallic Sheet", spec: "Uniform flat sheet (~1.46 mm thickness)" },
        { name: "Irregular Brass Lamina & mm Graph Sheet", spec: "Uniform thickness (~1.24 mm), traced area A = 14.80 cm²" },
      ]}
      apparatusExplanation={[
        "A U-shaped steel frame carries a fixed stud (anvil) on one arm and a hollow threaded sleeve (pitch scale in mm) on the opposite arm.",
        "Rotating the graduated circular thimble advances the spindle linearly by one Pitch per complete revolution.",
        "The friction ratchet at the right end slips with a soft click once gentle contact is established, preventing over-tightening or wire deformation.",
      ]}
      theory={[
        "A micrometer screw gauge translates small rotational motion into extremely fine linear displacement. The linear distance moved per complete revolution of the screw is the Pitch (p).",
        "Dividing the pitch by the total number of divisions on the circular scale (N = 100) gives the Least Count: LC = Pitch / N = 1 mm / 100 = 0.01 mm = 0.001 cm.",
        "To eliminate backlash error (looseness between screw and nut threads), the screw must always be rotated in one consistent forward direction while taking a reading.",
      ]}
      formulae={[
        { name: "Pitch", formula: "Pitch = Distance moved / Number of full rotations", units: "1.0 mm" },
        { name: "Least Count (LC)", formula: "LC = Pitch / N", units: "0.01 mm (0.001 cm)" },
        { name: "Corrected Reading", formula: "TR = PSR + (CSR × LC) + Zero Correction", units: "mm" },
        { name: "Volume of Irregular Lamina", formula: "V = Area (A) × Mean Thickness (t)", units: "cm³" },
      ]}
      procedure={[
        "Determine the pitch and Least Count (LC = Pitch / 100 = 0.01 mm) of the screw gauge.",
        "Bring anvil and spindle gently into contact using the ratchet and note any positive or negative zero error.",
        "Insert the wire/sheet/lamina between anvil and spindle and turn the ratchet forward until it clicks gently.",
        "Note the Pitch Scale Reading (PSR) just visible on the sleeve and the Circular Scale Division (CSR) aligned with the reference line.",
        "Repeat at 3 positions (and perpendicular directions for the wire) and calculate mean corrected thickness and lamina volume V = A × t.",
      ]}
      precautions={[
        "Always advance the spindle using the friction ratchet only; never force the thimble.",
        "Rotate the screw strictly in one direction while approaching the specimen to avoid backlash error.",
        "Measure the wire diameter in two mutually perpendicular directions at every cross-section.",
      ]}
      sourcesOfError={[
        "Backlash error due to loose screw threads when reversing rotation direction.",
        "Non-uniform wire diameter or uncalibrated zero error.",
      ]}
      discussion={[
        "Screw gauge achieves 10× finer resolution (0.01 mm) than a standard Vernier Callipers (0.1 mm), making it essential for thin wires and sheets.",
      ]}
      selfAssessment={[
        "Why does a screw gauge have a ratchet head at the end of the thimble?",
        "How does backlash error arise and how is it eliminated during measurement?",
      ]}
      vivaQuestions={[
        {
          id: "e2-q1",
          topic: "Least Count",
          question: "What is the least count of a screw gauge with pitch 1 mm and 100 circular scale divisions?",
          options: ["0.1 mm", "0.01 mm (0.001 cm)", "0.001 mm", "0.05 mm"],
          correctIndex: 1,
          modelAnswer: "LC = Pitch / N = 1 mm / 100 = 0.01 mm = 0.001 cm.",
          explanation: "One full rotation advances 1 mm across 100 divisions, giving 0.01 mm per division.",
        },
        {
          id: "e2-q2",
          topic: "Backlash Error",
          question: "How is backlash error avoided while operating a screw gauge?",
          options: [
            "By rotating the screw strictly in one forward direction while closing onto the specimen.",
            "By oiling the glass plate.",
            "By alternating clockwise and anticlockwise turns rapidly.",
            "By gripping the wire tightly without the ratchet.",
          ],
          correctIndex: 0,
          modelAnswer: "Always advance the screw in one consistent direction when making contact so thread play is taken up uniformly.",
          explanation: "Reversing direction introduces dead play in worn threads.",
        },
        {
          id: "e2-q3",
          topic: "Ratchet Purpose",
          question: "Why is a friction ratchet provided on a screw gauge?",
          options: [
            "To apply uniform gentle contact pressure without compressing the wire or damaging threads.",
            "To double the pitch of the screw.",
            "To eliminate positive zero error.",
            "To measure the area of an irregular lamina.",
          ],
          correctIndex: 0,
          modelAnswer: "The ratchet slips once gentle contact is made, ensuring uniform force and protecting soft specimens from compression.",
          explanation: "Excessive force squeezes thin wire and causes systematic under-reading.",
        },
        {
          id: "e2-q4",
          topic: "Irregular Lamina",
          question: "How do you determine the volume of an irregular flat lamina using a screw gauge and millimetre graph paper?",
          options: [
            "Trace its boundary on mm graph paper to count area A, measure mean thickness t with screw gauge, and compute V = A × t.",
            "Measure its diameter only.",
            "Weigh it on a thermometer.",
            "Use V = (4/3)πt³.",
          ],
          correctIndex: 0,
          modelAnswer: "Count full and ≥half 1 mm² squares inside the traced outline for area A, then multiply by mean corrected thickness t.",
          explanation: "Volume of any uniform-thickness lamina equals Surface Area × Thickness.",
        },
      ]}
      learningMode={learningMode}
      onChangeLearningMode={setLearningMode}
      guidedSteps={[
        {
          title: "Select Specimen & Inspect Zero Error",
          instruction: "Choose Constantan Wire, Glass Sheet, or Irregular Lamina and test zero error settings.",
          hint: "Pick a specimen below.",
          isComplete: true,
        },
        {
          title: "Advance Spindle Using Ratchet",
          instruction: "Turn the micrometer screw smoothly forward until the ratchet clicks on gentle contact.",
          hint: "Slide the spindle gap down or click 'Close with Ratchet Click'.",
          isComplete: inContact && ratchetClicked,
        },
        {
          title: "Read Sleeve (PSR) & Thimble (CSR) Scale",
          instruction: "Inspect the magnified SVG micrometer sleeve and circular thimble scale below.",
          hint: "Verify PSR + (CSR × LC) + Zero Correction.",
          isComplete: inContact,
        },
        {
          title: "Record 3 Trials Across Positions",
          instruction: "Measure across Pos 1, Pos 2, and Pos 3 (and try the Irregular Lamina for volume).",
          hint: `Recorded ${rows.length}/3 trials so far.`,
          isComplete: rows.length >= 3,
        },
      ]}
      guidedCompleted={guidedDone}
      onCompleteGuided={() => setGuidedDone(true)}
      independentChallenge={{
        prompt:
          "Close the spindle gently onto the active specimen using the ratchet, read PSR and CSR from the magnified micrometer scale, and enter your calculated values below.",
        fields: [
          {
            key: "psr",
            label: "Pitch Scale Reading (PSR)",
            unit: "mm",
            expected: reading.psrMm,
            tolerance: 0.05,
            hint: `Read the last visible mm mark on the horizontal sleeve (${reading.psrMm.toFixed(2)} mm).`,
          },
          {
            key: "csr",
            label: "Circular Scale Division (CSR)",
            unit: "div",
            expected: reading.csrDiv,
            tolerance: 1,
            hint: `Find the thimble division aligned with the horizontal datum line (${reading.csrDiv}).`,
          },
          {
            key: "corr",
            label: "Corrected Thickness / Diameter",
            unit: "mm",
            expected: reading.correctedMm,
            tolerance: 0.02,
            hint: `Corrected = PSR + (CSR × ${reading.leastCountMm}) + Zero Corr = ${reading.correctedMm.toFixed(2)} mm.`,
          },
        ],
      }}
      independentPassed={indDone}
      onIndependentPassed={() => {
        setIndDone(true);
        handleRecord();
      }}
      observationColumns={[
        { key: "specimen", label: "Specimen & Pos" },
        { key: "psr", label: "PSR (mm)", align: "right" },
        { key: "csr", label: "CSR (div)", align: "right" },
        { key: "obs", label: "Observed (mm)", align: "right" },
        { key: "zc", label: "Zero Corr (mm)", align: "right" },
        { key: "corr", label: "Corrected (mm)", align: "right" },
      ]}
      observationRows={obsRows}
      onDeleteRow={(id) => setRows((p) => p.filter((x) => x.id !== id))}
      onClearRows={() => setRows([])}
      calculations={calculations}
      results={[
        {
          label: "Wire Mean Diameter",
          value: wireMean !== null ? `${wireMean.toFixed(3)} mm` : "Pending",
          subtext: wireMean !== null ? `${(wireMean / 10).toFixed(4)} cm` : "Measure Constantan Wire",
          tone: "blue",
        },
        {
          label: "Sheet Mean Thickness",
          value: sheetMean !== null ? `${sheetMean.toFixed(3)} mm` : "Pending",
          subtext: sheetMean !== null ? `${(sheetMean / 10).toFixed(4)} cm` : "Measure Glass Sheet",
          tone: "indigo",
        },
        {
          label: "Irregular Lamina Volume",
          value: laminaVol !== null ? `${laminaVol.toFixed(3)} cm³` : "Pending",
          subtext: laminaMean !== null ? `A = 14.80 cm² × t = ${(laminaMean / 10).toFixed(4)} cm` : "Measure Irregular Lamina",
          tone: "emerald",
        },
      ]}
      renderVirtualLab={() => (
        <div className="space-y-4">
          {/* 3D Micrometer Screw Gauge */}
          <ThreeLabCanvas
            badgeText="3D Micrometer Screw Gauge (E2)"
            statusPill={inContact ? "Ratchet Click — Gentle Contact!" : undefined}
            initialCamera={{ azimuth: 0.25, elevation: 0.22, distance: 8.6, lookAtY: 0.3 }}
            buildScene={(_scene, root) => {
              const frameMat = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.72, roughness: 0.38 });
              const chromeMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.9, roughness: 0.18 });
              const brassMat = new THREE.MeshStandardMaterial({ color: 0xd4a843, metalness: 0.85, roughness: 0.25 });

              // U-Frame Torus Arc
              const uFrame = new THREE.Mesh(
                new THREE.TorusGeometry(1.75, 0.24, 16, 42, Math.PI),
                frameMat
              );
              uFrame.rotation.z = Math.PI;
              uFrame.position.set(-0.6, 0.85, 0);
              uFrame.castShadow = true;
              root.add(uFrame);

              // Fixed Anvil (left arm at x = -2.35)
              const anvil = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.95, 24), chromeMat);
              anvil.rotation.z = Math.PI / 2;
              anvil.position.set(-1.95, 0.85, 0);
              root.add(anvil);

              // Fixed Hollow Sleeve (right arm)
              const sleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 1.9, 28), chromeMat);
              sleeve.rotation.z = Math.PI / 2;
              sleeve.position.set(1.85, 0.85, 0);
              root.add(sleeve);

              // Moving Spindle + Thimble + Ratchet Group
              const spindleGroup = new THREE.Group();
              root.add(spindleGroup);

              const spindle = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 2.4, 24), chromeMat);
              spindle.rotation.z = Math.PI / 2;
              spindle.position.set(-0.25, 0.85, 0);
              spindleGroup.add(spindle);

              const thimble = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 1.65, 32), chromeMat);
              thimble.rotation.z = Math.PI / 2;
              thimble.position.set(2.45, 0.85, 0);
              spindleGroup.add(thimble);

              // Knurled Ratchet Head
              const ratchet = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.65, 20), brassMat);
              ratchet.rotation.z = Math.PI / 2;
              ratchet.position.set(3.55, 0.85, 0);
              spindleGroup.add(ratchet);

              // Specimen meshes between Anvil (-1.47) and Spindle
              const wireMesh = new THREE.Mesh(
                new THREE.CylinderGeometry(0.08, 0.08, 2.2, 18),
                new THREE.MeshStandardMaterial({ color: 0xb87333, metalness: 0.88, roughness: 0.22 })
              );
              wireMesh.position.set(-1.38, 0.85, 0);
              root.add(wireMesh);

              const sheetMesh = new THREE.Mesh(
                new THREE.BoxGeometry(0.18, 1.7, 1.1),
                new THREE.MeshStandardMaterial({ color: 0x93c5fd, transparent: true, opacity: 0.65, roughness: 0.12 })
              );
              sheetMesh.position.set(-1.34, 0.85, 0);
              root.add(sheetMesh);

              const laminaMesh = new THREE.Mesh(
                new THREE.CylinderGeometry(0.75, 0.85, 0.16, 7),
                brassMat
              );
              laminaMesh.rotation.z = Math.PI / 2;
              laminaMesh.position.set(-1.36, 0.85, 0);
              root.add(laminaMesh);

              let curGap = liveRef.current.spindleGapMm;
              return () => {
                const st = liveRef.current;
                curGap += (st.spindleGapMm - curGap) * 0.2;
                const offsetWorld = curGap * 0.18;
                spindleGroup.position.x = offsetWorld;
                thimble.rotation.x = curGap * Math.PI * 2;
                ratchet.rotation.x = curGap * Math.PI * 2;

                wireMesh.visible = st.specimenId === "wire";
                sheetMesh.visible = st.specimenId === "sheet";
                laminaMesh.visible = st.specimenId === "lamina";
              };
            }}
          />

          {/* Magnified Micrometer Sleeve + Circular Thimble SVG Reader */}
          <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-2xs">
            <div className="px-4 py-2 bg-slate-900 text-white flex items-center justify-between text-xs font-black">
              <span>Magnified Micrometer Pitch & Circular Scale</span>
              <span className="text-sky-300 font-mono">
                LC = {reading.leastCountMm} mm • Zero Error = {reading.zeroErrorMm >= 0 ? "+" : ""}
                {reading.zeroErrorMm.toFixed(2)} mm
              </span>
            </div>
            <div className="p-3 bg-slate-100 overflow-x-auto">
              <svg viewBox="0 0 640 160" className="w-full min-w-[460px] h-auto rounded-xl bg-slate-200 border border-slate-300">
                {/* Sleeve */}
                <rect x="20" y="34" width="380" height="92" rx="4" fill="#f1f5f9" stroke="#475569" strokeWidth="1.5" />
                <line x1="20" y1="80" x2="400" y2="80" stroke="#0f172a" strokeWidth="2" />
                {Array.from({ length: 11 }, (_, mm) => {
                  const x = 50 + mm * 32;
                  const visible = mm <= Math.floor(reading.observedMm + 0.001);
                  return (
                    <g key={mm} opacity={visible ? 1 : 0.22}>
                      <line x1={x} y1="80" x2={x} y2={mm % 5 === 0 ? "50" : "60"} stroke="#0f172a" strokeWidth="2" />
                      <text x={x} y="46" textAnchor="middle" fontSize="11" fontWeight="800" fill="#1e293b">
                        {mm}
                      </text>
                    </g>
                  );
                })}
                {/* Rotating Thimble Edge */}
                <rect x="380" y="18" width="210" height="124" rx="6" fill="#e2e8f0" stroke="#334155" strokeWidth="2" />
                {Array.from({ length: 13 }, (_, idx) => {
                  const div = (reading.csrDiv - 6 + idx + 100) % 100;
                  const y = 80 + (idx - 6) * 9.5;
                  const isAligned = div === reading.csrDiv;
                  return (
                    <g key={idx}>
                      <line
                        x1="380"
                        y1={y}
                        x2={div % 5 === 0 ? "422" : "404"}
                        y2={y}
                        stroke={isAligned && learningMode === "guided" ? "#059669" : "#0f172a"}
                        strokeWidth={isAligned && learningMode === "guided" ? "2.6" : "1.4"}
                      />
                      {div % 5 === 0 && (
                        <text
                          x="432"
                          y={y + 3.5}
                          fontSize="11"
                          fontWeight="800"
                          fill={isAligned && learningMode === "guided" ? "#047857" : "#0f172a"}
                          fontFamily="ui-monospace, monospace"
                        >
                          {div}
                        </text>
                      )}
                    </g>
                  );
                })}
                {learningMode === "guided" && (
                  <line x1="350" y1="80" x2="465" y2="80" stroke="#10b981" strokeWidth="2" strokeDasharray="4 3" />
                )}
              </svg>
            </div>
            {learningMode === "guided" && (
              <div className="px-4 py-2.5 bg-slate-50 border-t border-slate-200 grid grid-cols-2 sm:grid-cols-4 gap-2 text-center font-mono text-xs">
                <div className="p-1.5 rounded-lg bg-blue-50 text-blue-900">PSR: <strong>{reading.psrMm.toFixed(2)} mm</strong></div>
                <div className="p-1.5 rounded-lg bg-emerald-50 text-emerald-900">CSR: <strong>{reading.csrDiv} div</strong></div>
                <div className="p-1.5 rounded-lg bg-amber-50 text-amber-900">Zero Corr: <strong>{reading.zeroCorrectionMm >= 0 ? "+" : ""}{reading.zeroCorrectionMm.toFixed(2)} mm</strong></div>
                <div className="p-1.5 rounded-lg bg-indigo-600 text-white">Corrected: <strong>{reading.correctedMm.toFixed(2)} mm</strong></div>
              </div>
            )}
          </div>

          {/* Interactive Controls */}
          <div className="bg-white rounded-2xl border border-slate-200 p-4 space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              {E2_SPECIMENS.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => {
                    setSpecimenId(s.id);
                    setPositionIdx(0);
                    setSpindleGapMm(3.4);
                    setRatchetClicked(false);
                  }}
                  className={`p-2.5 rounded-xl border text-left text-xs font-bold cursor-pointer ${
                    specimenId === s.id
                      ? "bg-blue-600 text-white border-blue-600"
                      : "bg-slate-50 hover:bg-slate-100 text-slate-800 border-slate-200"
                  }`}
                >
                  {s.name}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-1.5">
                <span className="text-xs font-bold text-slate-600">Position:</span>
                {[0, 1, 2].map((i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => {
                      setPositionIdx(i);
                      setSpindleGapMm(3.2);
                      setRatchetClicked(false);
                    }}
                    className={`px-2.5 py-1 rounded-lg text-xs font-bold cursor-pointer ${
                      positionIdx === i ? "bg-slate-900 text-white" : "bg-slate-100 text-slate-700"
                    }`}
                  >
                    Pos {i + 1}
                  </button>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-xs font-bold text-slate-600">Zero Error:</span>
                {[
                  { v: 0, l: "None (0)" },
                  { v: 3, l: "+0.03 mm" },
                  { v: -3, l: "−0.03 mm" },
                ].map((z) => (
                  <button
                    key={z.v}
                    type="button"
                    onClick={() => setZeroErrorDivs(z.v)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-bold cursor-pointer ${
                      zeroErrorDivs === z.v ? "bg-amber-600 text-white" : "bg-slate-100 text-slate-700"
                    }`}
                  >
                    {z.l}
                  </button>
                ))}
                <select
                  value={pitchMm}
                  onChange={(e) => setPitchMm(parseFloat(e.target.value))}
                  className="px-2 py-1 rounded-lg border border-slate-200 text-xs font-bold bg-slate-50"
                >
                  <option value={1.0}>Pitch 1.0 mm (LC 0.01 mm)</option>
                  <option value={0.5}>Pitch 0.5 mm (LC 0.005 mm)</option>
                </select>
              </div>
            </div>

            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
              <input
                type="range"
                min={0}
                max={6}
                step={0.01}
                value={spindleGapMm}
                onChange={(e) => adjustSpindle(parseFloat(e.target.value))}
                className="w-full accent-blue-600 cursor-pointer"
              />
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => adjustSpindle(spindleGapMm - 0.1)}
                    className="px-2.5 py-1 rounded-lg bg-white border border-slate-300 text-xs font-bold flex items-center gap-1 cursor-pointer"
                  >
                    <RotateCw className="w-3.5 h-3.5" /> Close −0.1 mm
                  </button>
                  <button
                    type="button"
                    onClick={() => adjustSpindle(spindleGapMm + 0.1)}
                    className="px-2.5 py-1 rounded-lg bg-white border border-slate-300 text-xs font-bold flex items-center gap-1 cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" /> Open +0.1 mm
                  </button>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => adjustSpindle(targetMm)}
                    className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black flex items-center gap-1 cursor-pointer"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" /> Close with Ratchet Click
                  </button>
                  {learningMode === "guided" && inContact && (
                    <button
                      type="button"
                      onClick={handleRecord}
                      className="px-3 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-black flex items-center gap-1 cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" /> Record Trial
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    />
  );
};

export default Exp02ScrewGauge;
