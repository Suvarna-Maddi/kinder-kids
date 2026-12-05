// experiments/chemistry11/Exp01BasicLabTechniques.tsx
// CBSE 2026-27 Section A.1-A.4 & E.1 | NCERT Class 11 Lab Manual Unit 2 (kelm202.pdf pp. 1-18)
// Basic Laboratory Techniques: Cutting/Bending Glass Tube, Drawing Glass Jet, Cork Boring & Weighing.

import React, { useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { ThreeLabCanvas } from "../../framework/ThreeLabCanvas";
import { ChemistryLabShell } from "../../framework/chemistry/ChemistryLabShell";
import { createBunsenBurner3D, makeBorosilicateGlassMaterial, makeMetalMaterial } from "../../framework/chemistry/chemistryApparatus3D";
import type { LabObservationRow, LabCalculationBlock, LabResultCard } from "../../framework/PhysicsLabShell";

type TechniqueKey = "cut_glass" | "bend_tube" | "draw_jet" | "bore_cork" | "weigh_balance";

const TECHNIQUES: Record<
  TechniqueKey,
  {
    name: string;
    apparatus: string;
    heatingRequired: boolean;
    optimalTempC: number;
    observation: string;
    precaution: string;
  }
> = {
  cut_glass: {
    name: "Cutting a Glass Tube / Glass Rod",
    apparatus: "Soda-lime glass tube, triangular file, Bunsen burner (fire-polishing)",
    heatingRequired: true,
    optimalTempC: 550,
    observation: "Single firm scratch with triangular file snaps cleanly on bending away from scratch; sharp edges rounded smoothly by fire-polishing.",
    precaution: "Make ONE deep scratch — never saw back and forth; fire-polish both ends to prevent cuts.",
  },
  bend_tube: {
    name: "Bending a Glass Tube (90° Delivery Tube)",
    apparatus: "Glass tube (25 cm), Bunsen burner with fish-tail flame spreader, asbestos sheet",
    heatingRequired: true,
    optimalTempC: 650,
    observation: "Continuous rotation in luminous flame softens glass evenly; bends smoothly under its own weight into a uniform 90° bend without constriction.",
    precaution: "Never force-bend cold glass and never lay hot glass directly on a cold wet bench.",
  },
  draw_jet: {
    name: "Drawing Out a Fine Glass Jet / Capillary",
    apparatus: "Soda-lime glass tube, Bunsen burner (non-luminous flame), triangular file",
    heatingRequired: true,
    optimalTempC: 720,
    observation: "Uniform red-hot softened zone pulled steadily away from flame tapers symmetrically into a fine jet nozzle.",
    precaution: "Pull gently outside the flame so the capillary bore stays open and uniform.",
  },
  bore_cork: {
    name: "Boring a Rubber / Bark Cork",
    apparatus: "Cork, cork presser, graduated brass cork borer set, glycerine lubricant",
    heatingRequired: false,
    optimalTempC: 25,
    observation: "Softened cork bored halfway from narrow end then met from wider end yields a clean straight bore matching glass tube diameter.",
    precaution: "Choose a borer slightly smaller than the glass tube diameter and lubricate with glycerine.",
  },
  weigh_balance: {
    name: "Analytical Electronic Balance Weighing (Tare & Weighing by Difference)",
    apparatus: "Electronic analytical balance (0.001 g), watch glass, spatula, oxalic acid crystals",
    heatingRequired: false,
    optimalTempC: 25,
    observation: "Zeroed watch glass (tare = 0.000 g) weighs exact sample mass to 0.001 g precision with draft shield closed.",
    precaution: "Always close draft doors before reading and never place chemicals directly on the balance pan.",
  },
};

export const Exp01BasicLabTechniques: React.FC = () => {
  const [mode, setMode] = useState<"guided" | "independent">("guided");
  const [guidedDone, setGuidedDone] = useState(false);
  const [indDone, setIndDone] = useState(false);

  const [tech, setTech] = useState<TechniqueKey>("bend_tube");
  const [progressPct, setProgressPct] = useState<number>(60);
  const [tareMassG, setTareMassG] = useState<number>(18.425);
  const [grossMassG, setGrossMassG] = useState<number>(21.575);
  const [rows, setRows] = useState<LabObservationRow[]>([]);

  const netMassG = Number((grossMassG - tareMassG).toFixed(3));
  const active = TECHNIQUES[tech];

  const sceneRef = useRef({ tech, progressPct });
  sceneRef.current = { tech, progressPct };

  const recordTechnique = () => {
    setRows((prev) => [
      ...prev,
      {
        id: `t1-${Date.now()}`,
        cells: {
          technique: active.name,
          param:
            tech === "weigh_balance"
              ? `Tare=${tareMassG.toFixed(3)} g, Gross=${grossMassG.toFixed(3)} g → Net=${netMassG.toFixed(3)} g`
              : `Execution Progress: ${progressPct}%`,
          observation: active.observation,
        },
      },
    ]);
  };

  const calculations: LabCalculationBlock[] = useMemo(
    () => [
      {
        title: "Analytical Weighing by Difference (CBSE Section E.1)",
        formula: "Net Mass of Chemical (w) = Mass of (Watch Glass + Substance) − Mass of Empty Watch Glass",
        substitution: `w = ${grossMassG.toFixed(3)} g − ${tareMassG.toFixed(3)} g`,
        result: `w = ${netMassG.toFixed(3)} g (Least count = 0.001 g)`,
      },
    ],
    [grossMassG, tareMassG, netMassG]
  );

  const results: LabResultCard[] = [
    { label: "Techniques Practiced", value: `${rows.length} Logged`, subtext: "Glass cutting, bending, jet, cork boring & weighing", tone: "emerald" },
    { label: "Weighed Net Mass", value: `${netMassG.toFixed(3)} g`, subtext: "0.001 g analytical precision", tone: "blue" },
  ];

  return (
    <ChemistryLabShell
      experimentNumber={1}
      code="C11-E01"
      cbseSection="A.1–A.4 & E.1"
      sourcePdfRef="NCERT Class XI Chemistry Lab Manual Unit 2 (kelm202.pdf pp. 1–18)"
      overviewSummary="Master foundational wet-chemistry laboratory fabrication skills prescribed by CBSE Section A (cutting glass tube/rod, bending glass tube, drawing a glass jet, boring a cork) alongside precision analytical balance weighing (Section E.1)."
      aim="To practice basic laboratory techniques: (1) cutting a glass tube/rod, (2) bending a glass tube, (3) drawing out a glass jet, (4) boring a cork, and (5) weighing accurately on an electronic/mechanical balance."
      chemicals={[
        { name: "Glycerine (Lubricant)", spec: "For smooth cork boring & inserting glass tubes" },
        { name: "Crystalline Test Salt (Oxalic Acid)", spec: "For analytical balance weighing practice" },
      ]}
      apparatus={[
        { name: "Soda-Lime Glass Tubing & Rod", spec: "5–6 mm outer diameter, 25 cm length" },
        { name: "Bunsen Burner & Triangular File", spec: "With flame spreader for uniform bending" },
        { name: "Cork Borer Set & Cork Presser", spec: "Graduated brass borers" },
        { name: "Electronic Analytical Balance", spec: "0.001 g readability with watch glass" },
      ]}
      theory={[
        "Soda-lime glass softens smoothly around 600–700°C without melting abruptly, allowing bending and capillary jet drawing when heated uniformly by steady rotation in a Bunsen flame.",
        "Fire-polishing freshly cut glass ends rounds microscopic sharp edges, preventing cuts and cracks during insertion into bored corks.",
        "Analytical weighing by difference eliminates container zero-offset errors: w = m(watch glass + substance) − m(empty watch glass).",
      ]}
      equations={[
        {
          title: "Glass Softening & Fire-Polishing (Physical Thermal Transition)",
          equation: "SiO₂·Na₂O·CaO (rigid solid) —(600–700°C)→ Viscoelastic Soft Glass —(slow cool)→ Annealed Delivery Tube",
          conditions: "Continuous rotation in Bunsen flame",
          observation: "Smooth, kink-free bend with fire-polished rounded edges",
        },
      ]}
      formulae={[
        { name: "Mass by Difference", formula: "w = m₂ − m₁", units: "grams (g)", notes: "m₁ = empty watch glass, m₂ = watch glass + solid" },
        { name: "Softening Zone (Soda Glass)", formula: "T_soft ≈ 600–700 °C", units: "°C", notes: "Rotate continuously to avoid flat kinks" },
      ]}
      procedure={[
        "Cutting Glass: Make a single firm scratch with a triangular file, hold thumbs opposite the scratch, snap cleanly away from the body, and fire-polish both ends.",
        "Bending Tube: Rotate tube horizontally over a luminous flame spreader until soft, remove from flame, and allow it to bend smoothly to 90° under its own weight.",
        "Drawing Jet: Rotate the middle of a glass tube in a hot non-luminous flame until thickened, withdraw from flame, pull steadily to taper, cool, and cut at the narrowest neck.",
        "Boring Cork: Soften the cork in a cork presser, select a borer slightly smaller than the glass tube, lubricate with glycerine, and bore halfway from both ends to meet cleanly.",
        "Analytical Weighing: Level and tare the analytical balance, weigh empty watch glass (m₁), add crystals with a spatula, close draft doors, and record gross mass (m₂).",
      ]}
      precautions={[
        "Always make only ONE firm scratch with the triangular file — sawing weakens and shatters glass.",
        "Never lay hot glass directly onto a cold slate bench; rest it on an asbestos/ceramic wire gauze.",
        "Hold hot glass with tongs or let it cool completely before touching — hot glass looks identical to cold glass.",
        "Close the analytical balance draft shield before recording mass to 0.001 g.",
      ]}
      sourcesOfError={[
        "Heating only one spot without rotation causes kinking or collapsed bore while bending.",
        "Using an oversized cork borer results in a leaky gas-delivery joint.",
        "Draft air currents or moisture on the watch glass skew balance readings.",
      ]}
      vivaQuestions={[
        {
          id: "c11e1-v1",
          topic: "Glass Working",
          question: "Why must freshly cut glass tube ends be fire-polished in a Bunsen flame?",
          options: ["To harden the glass", "To round sharp edges and prevent cuts or cork tearing", "To make it borosilicate", "To cool it faster"],
          correctIndex: 1,
          modelAnswer: "Fire-polishing softens and rounds sharp cut edges, preventing injuries and tearing of rubber/bark corks.",
          explanation: "Sharp glass edges easily cut skin and tear cork interiors; brief heating rounds the rim cleanly.",
        },
        {
          id: "c11e1-v2",
          topic: "Glass Bending",
          question: "Why should a glass tube be rotated continuously while heating for bending?",
          options: ["To prevent soot", "To ensure uniform softening around the circumference so it bends without kinking", "To cool the tube", "To shorten the tube"],
          correctIndex: 1,
          modelAnswer: "Uniform heating around all sides prevents flattening or kinking of the inner bore during bending.",
          explanation: "Uneven heating creates a hot weak side that collapses inward when bent.",
        },
        {
          id: "c11e1-v3",
          topic: "Cork Boring",
          question: "How should the diameter of a cork borer compare to the glass tube being inserted?",
          options: ["Much larger", "Slightly smaller than the outer diameter of the glass tube", "Twice as wide", "Exactly half the size"],
          correctIndex: 1,
          modelAnswer: "Slightly smaller than the glass tube so the insertion forms an airtight, leak-free seal.",
          explanation: "A slightly snug bore lubricated with glycerine gives a tight, safe seal without cracking glass.",
        },
        {
          id: "c11e1-v4",
          topic: "Weighing",
          question: "Why should chemicals never be placed directly on the analytical balance pan?",
          options: ["They look messy", "Corrosive/hygroscopic chemicals corrode the metal pan and contaminate readings", "The balance won't turn on", "It lowers molar mass"],
          correctIndex: 1,
          modelAnswer: "Direct contact corrodes the precision metal pan and causes weighing errors; always use a watch glass or weighing bottle.",
          explanation: "Protecting the pan preserves 0.001 g calibration accuracy.",
        },
      ]}
      learningMode={mode}
      onChangeLearningMode={setMode}
      guidedSteps={[
        { title: "Select Glass Bending", instruction: "Choose 'Bending a Glass Tube' and advance the softening/bending slider to 100%.", hint: "Set Bending Tube and drag slider to ≥ 85%.", isComplete: tech === "bend_tube" && progressPct >= 85 },
        { title: "Practice Cork Boring or Jet Drawing", instruction: "Switch to 'Drawing a Fine Glass Jet' or 'Boring a Cork' and record the observation.", hint: "Log at least 1 technique observation.", isComplete: rows.length >= 1 },
        { title: "Practice Analytical Balance Weighing", instruction: "Switch to 'Electronic Analytical Balance', adjust gross mass, and log the weighing observation.", hint: "Select Analytical Balance and record.", isComplete: rows.some((r) => String(r.cells.technique).includes("Balance")) },
      ]}
      guidedCompleted={guidedDone}
      onCompleteGuided={() => setGuidedDone(true)}
      independentChallenge={{
        prompt: `Given empty watch glass mass m₁ = ${tareMassG.toFixed(3)} g and gross mass (watch glass + crystals) m₂ = ${grossMassG.toFixed(3)} g, calculate the exact net mass of solid weighed.`,
        numericFields: [
          { key: "net", label: "Net Solid Mass (w = m₂ − m₁)", unit: "g", expected: netMassG, tolerance: 0.01, hint: "Subtract empty watch glass mass from gross mass." },
        ],
      }}
      independentPassed={indDone}
      onIndependentPassed={() => setIndDone(true)}
      liveReaction={{
        title: active.name,
        reactants: active.apparatus,
        products: "Fabricated / Calibrated Laboratory Setup",
        equation: tech === "weigh_balance" ? `w = ${grossMassG.toFixed(3)} g − ${tareMassG.toFixed(3)} g = ${netMassG.toFixed(3)} g` : "Physical Laboratory Fabrication (No Chemical Decomposition)",
        conditions: active.heatingRequired ? `Bunsen Flame (~${active.optimalTempC}°C)` : "Room Temperature (25°C)",
        observation: active.observation,
        explanation: active.precaution,
        accentHex: "#10b981",
      }}
      renderVirtualLab={() => (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          <div className="lg:col-span-7">
            <ThreeLabCanvas
              badgeText={`3D Basic Lab Techniques • ${active.name}`}
              statusPill={tech === "weigh_balance" ? `Net: ${netMassG.toFixed(3)} g` : `${progressPct}% Complete`}
              initialCamera={{ azimuth: 0.28, elevation: 0.22, distance: 6.8, lookAtY: -0.7 }}
              buildScene={(_scene, root) => {
                const burner = createBunsenBurner3D();
                burner.group.position.set(0, -2.4, 0);
                root.add(burner.group);

                const glassMat = makeBorosilicateGlassMaterial(0.45);
                const tubeLeft = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 1.5, 20), glassMat);
                tubeLeft.rotation.z = Math.PI / 2;
                tubeLeft.position.set(-0.75, -0.75, 0);
                root.add(tubeLeft);

                const tubeRightPivot = new THREE.Group();
                tubeRightPivot.position.set(0, -0.75, 0);
                const tubeRight = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 1.5, 20), glassMat);
                tubeRight.rotation.z = Math.PI / 2;
                tubeRight.position.set(0.75, 0, 0);
                tubeRightPivot.add(tubeRight);
                root.add(tubeRightPivot);

                // Cork & Brass Borer group
                const corkGroup = new THREE.Group();
                const cork = new THREE.Mesh(
                  new THREE.CylinderGeometry(0.32, 0.42, 0.72, 24),
                  new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.88 })
                );
                cork.position.set(0, -2.04, 0);
                corkGroup.add(cork);
                const borer = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 1.4, 18), makeMetalMaterial(0xd97706, 0.3, 0.85));
                borer.position.set(0, -1.1, 0);
                corkGroup.add(borer);
                root.add(corkGroup);

                // Analytical Digital Balance group
                const balGroup = new THREE.Group();
                const balBase = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.45, 1.8), makeMetalMaterial(0xf1f5f9, 0.35, 0.2));
                balBase.position.set(0, -2.18, 0);
                balGroup.add(balBase);
                const pan = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 0.06, 24), makeMetalMaterial(0x94a3b8, 0.2, 0.9));
                pan.position.set(0, -1.9, 0);
                balGroup.add(pan);
                const crystals = new THREE.Mesh(
                  new THREE.ConeGeometry(0.32, 0.18, 18),
                  new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.4 })
                );
                crystals.position.set(0, -1.78, 0);
                balGroup.add(crystals);
                root.add(balGroup);

                return (_dt, elapsed) => {
                  const { tech: curTech, progressPct: p } = sceneRef.current;
                  const frac = p / 100;
                  const isGlass = curTech === "cut_glass" || curTech === "bend_tube" || curTech === "draw_jet";
                  burner.group.visible = isGlass;
                  tubeLeft.visible = isGlass;
                  tubeRightPivot.visible = isGlass;
                  corkGroup.visible = curTech === "bore_cork";
                  balGroup.visible = curTech === "weigh_balance";

                  if (isGlass) {
                    burner.setFlame(0.85, curTech === "bend_tube" ? 0xf59e0b : 0x38bdf8);
                    burner.animateFlame(elapsed);
                    tubeRightPivot.rotation.z = curTech === "bend_tube" ? -frac * (Math.PI / 2) : 0;
                    tubeRight.position.x = curTech === "draw_jet" ? 0.75 + frac * 0.65 : curTech === "cut_glass" ? 0.75 + frac * 0.3 : 0.75;
                    tubeRight.scale.set(curTech === "draw_jet" ? 1 - frac * 0.45 : 1, 1, curTech === "draw_jet" ? 1 - frac * 0.45 : 1);
                  } else if (curTech === "bore_cork") {
                    borer.position.y = -0.95 - frac * 0.7;
                    borer.rotation.y = elapsed * 2.5;
                  }
                };
              }}
            />
          </div>

          <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-4 flex flex-col justify-between gap-3">
            <div className="space-y-3">
              <div className="text-xs font-black text-slate-900">Select Technique Module (CBSE Sec A & E.1)</div>
              <div className="grid grid-cols-1 gap-1.5">
                {(Object.keys(TECHNIQUES) as TechniqueKey[]).map((k) => (
                  <button
                    key={k}
                    type="button"
                    onClick={() => setTech(k)}
                    className={`px-3 py-2 rounded-xl border text-left text-xs font-bold cursor-pointer ${
                      tech === k ? "bg-emerald-600 text-white border-emerald-600" : "bg-slate-50 border-slate-200 text-slate-700 hover:bg-emerald-50"
                    }`}
                  >
                    {TECHNIQUES[k].name}
                  </button>
                ))}
              </div>

              {tech === "weigh_balance" ? (
                <div className="space-y-2 p-3 rounded-xl bg-slate-50 border border-slate-200">
                  <label className="block text-xs font-bold text-slate-700">
                    Watch Glass Tare Mass (m₁): <span className="font-mono">{tareMassG.toFixed(3)} g</span>
                    <input type="range" min={15} max={22} step={0.025} value={tareMassG} onChange={(e) => setTareMassG(parseFloat(e.target.value))} className="w-full accent-emerald-600 mt-1" />
                  </label>
                  <label className="block text-xs font-bold text-slate-700">
                    Gross Mass (Watch Glass + Solid, m₂): <span className="font-mono">{grossMassG.toFixed(3)} g</span>
                    <input type="range" min={tareMassG + 0.5} max={tareMassG + 8} step={0.025} value={grossMassG} onChange={(e) => setGrossMassG(parseFloat(e.target.value))} className="w-full accent-indigo-600 mt-1" />
                  </label>
                </div>
              ) : (
                <div className="space-y-1.5 p-3 rounded-xl bg-slate-50 border border-slate-200">
                  <div className="flex justify-between text-xs font-bold text-slate-700">
                    <span>Perform Action Step</span>
                    <span className="font-mono text-emerald-700">{progressPct}%</span>
                  </div>
                  <input type="range" min={0} max={100} step={5} value={progressPct} onChange={(e) => setProgressPct(parseInt(e.target.value, 10))} className="w-full accent-emerald-600 cursor-pointer" />
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={recordTechnique}
              className="w-full px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black cursor-pointer"
            >
              Record Observation in Practical Table
            </button>
          </div>
        </div>
      )}
      observationColumns={[
        { key: "technique", label: "Laboratory Technique" },
        { key: "param", label: "Measured Parameter / Progress" },
        { key: "observation", label: "Observed Outcome" },
      ]}
      observationRows={rows}
      onDeleteRow={(id) => setRows((prev) => prev.filter((r) => r.id !== id))}
      onClearRows={() => setRows([])}
      calculations={calculations}
      results={results}
    />
  );
};
