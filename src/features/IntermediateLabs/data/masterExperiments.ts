// data/masterExperiments.ts
// Centralized, Reusable Master Experiment Library (NCERT Practical Manual Reference Framework).
// CRITICAL RULE: Every practical exists ONCE here as a canonical master experiment and is mapped
// across boards via boardMappings.ts without duplicating pages or content.

import { MasterExperiment } from "../types/intermediate";
import { NCERT_CLASS11_PHYSICS_EXPERIMENTS } from "./ncertPhysics11Masters";
import { NCERT_CLASS12_PHYSICS_EXPERIMENTS } from "./ncertPhysics12Masters";

export const INITIAL_MASTER_EXPERIMENTS: MasterExperiment[] = [
  // =========================================================================
  // PHYSICS — CLASS 11 / FIRST YEAR (All 17 Official NCERT Lab Manual Practicals)
  // =========================================================================
  ...NCERT_CLASS11_PHYSICS_EXPERIMENTS,

  // =========================================================================
  // PHYSICS — CLASS 12 / SECOND YEAR (All 18 Official NCERT Lab Manual Practicals)
  // =========================================================================
  ...NCERT_CLASS12_PHYSICS_EXPERIMENTS,

  // =========================================================================
  // CHEMISTRY — CLASS 11 / FIRST YEAR
  // =========================================================================
  {
    id: "chem-11-oxalic-acid-std-solution",
    slug: "standard-solution-oxalic-acid",
    canonicalTitle: "Preparation of Standard Solution of Oxalic Acid (0.1 M / 0.05 M)",
    subjectTag: "chemistry",
    defaultYear: 11,
    simulationStyle: "2d_interactive",
    simulatorKey: "standard_solution",
    estimatedMinutes: 25,
    difficulty: "foundational",
    status: "published",
    aim: "To prepare 250 mL of a standard 0.1 M crystalline oxalic acid (H₂C₂O₄·2H₂O) solution.",
    apparatus: [
      { name: "Analytical Digital Balance", specification: "0.001 g precision" },
      { name: "250 mL Volumetric Measuring Flask", specification: "Class A borosilicate glass" },
      { name: "Oxalic Acid Dihydrate Crystals & Distilled Water", specification: "Molar mass = 126 g/mol" },
    ],
    theorySummary:
      "Oxalic acid dihydrate (H₂C₂O₄·2H₂O, molar mass 126 g/mol) is a primary standard because it is pure, crystalline, stable, and non-hygroscopic. Mass required: w = M × Molar Mass × V(mL) / 1000.",
    formulas: [
      { label: "Required Mass", expression: "w = (M × 126 × 250) / 1000", units: "3.15 g for 0.1 M" },
    ],
    procedureSteps: [
      "Calculate the exact mass of oxalic acid dihydrate needed (3.150 g for 250 mL of 0.1 M solution).",
      "Weigh the crystals accurately on a clean watch glass using an analytical balance.",
      "Transfer quantitatively into a 250 mL volumetric flask via funnel, washing watch glass and funnel with distilled water.",
      "Swirl gently until completely dissolved, then add distilled water dropwise until the lower meniscus touches the 250 mL mark.",
      "Stopper and invert repeatedly to ensure uniform molarity.",
    ],
    precautions: [
      "Read the lower meniscus at eye level to avoid parallax.",
      "Do not add water above the etched graduation mark.",
    ],
    sourcesOfError: [
      "Loss of crystals during transfer to the volumetric flask.",
      "Overshooting the 250 mL calibration line.",
    ],
    vivaSample: [
      {
        id: "v-os-1",
        question: "Why is oxalic acid considered a primary standard while NaOH is a secondary standard?",
        answer: "Oxalic acid is non-hygroscopic and stable in pure crystalline form, whereas NaOH absorbs moisture and CO₂ from air.",
      },
    ],
  },
  {
    id: "chem-11-naoh-oxalic-titration",
    slug: "titration-naoh-vs-oxalic-acid",
    canonicalTitle: "Determine Strength & Molarity of Given NaOH Solution Using Standard Oxalic Acid",
    subjectTag: "chemistry",
    defaultYear: 11,
    simulationStyle: "titration",
    simulatorKey: "acid_base_titration",
    estimatedMinutes: 35,
    difficulty: "standard",
    status: "published",
    aim: "To determine the molarity and strength (g/L) of a given Sodium Hydroxide (NaOH) solution by titrating it against standard 0.1 M Oxalic Acid using phenolphthalein indicator.",
    apparatus: [
      { name: "50 mL Burette on Clamp Stand", specification: "LC = 0.1 mL, filled with NaOH" },
      { name: "20 mL Pipette & Conical Flask", specification: "For standard oxalic acid" },
      { name: "Phenolphthalein Indicator", specification: "Colorless in acid -> pale pink at end point" },
    ],
    theorySummary:
      "Neutralization reaction: H₂C₂O₄ + 2 NaOH → Na₂C₂O₄ + 2 H₂O. Since 1 mole of oxalic acid neutralizes 2 moles of NaOH, (M₁ V₁) / 1 = (M₂ V₂) / 2.",
    formulas: [
      { label: "Molarity Equation", expression: "M(NaOH) = (2 × M_acid × V_acid) / V_burette", units: "mol/L (M)" },
      { label: "Strength", expression: "Strength = M(NaOH) × 40", units: "g/L" },
    ],
    procedureSteps: [
      "Rinse and fill the burette with NaOH solution, removing any air bubble from the nozzle.",
      "Pipette 20.0 mL of standard oxalic acid into a clean conical flask and add 2 drops of phenolphthalein.",
      "Run NaOH dropwise from the burette with constant swirling until a permanent pale pink color persists for 30 seconds.",
      "Record initial and final burette readings; repeat until two concordant volumes are obtained.",
      "Calculate molarity and strength in g/L.",
    ],
    precautions: [
      "Remove the funnel from the burette top before taking readings.",
      "Stop immediately at the first faint permanent pink color — deep magenta means over-titration!",
    ],
    sourcesOfError: [
      "Air bubble trapped inside the burette stopcock tip.",
      "Over-shooting the equivalence point.",
    ],
    vivaSample: [
      {
        id: "v-nt-1",
        question: "Why is phenolphthalein chosen instead of methyl orange for NaOH vs Oxalic Acid?",
        answer: "It is a weak acid vs strong base titration whose equivalence point is basic (pH ~8.5–9), matching phenolphthalein's transition range (8.2–10).",
      },
    ],
  },
  {
    id: "chem-11-salt-analysis-basic",
    slug: "qualitative-salt-analysis-intro",
    canonicalTitle: "Systematic Qualitative Analysis of an Inorganic Salt (One Cation & One Anion)",
    subjectTag: "chemistry",
    defaultYear: 11,
    simulationStyle: "salt_analysis",
    simulatorKey: "salt_analysis_unified",
    estimatedMinutes: 40,
    difficulty: "standard",
    status: "published",
    aim: "To systematically identify one acidic radical (anion) and one basic radical (cation) present in a given inorganic salt sample.",
    apparatus: [
      { name: "Test Tubes, Stand & Bunsen Burner", specification: "Dry and wet qualitative analysis set" },
      { name: "Group Reagents Rack", specification: "Dil. H₂SO₄, Conc. H₂SO₄, Dil. HCl, H₂S, NH₄OH, NH₄Cl, BaCl₂, AgNO₃" },
    ],
    theorySummary:
      "Anions are classified into Dilute H₂SO₄ group (CO₃²⁻, S²⁻, SO₃²⁻, NO₂⁻), Conc. H₂SO₄ group (Cl⁻, Br⁻, I⁻, NO₃⁻, CH₃COO⁻), and Independent group (SO₄²⁻, PO₄³⁻). Cations are separated into Groups 0–VI based on selective solubility products (Ksp).",
    formulas: [
      { label: "Precipitation Criterion", expression: "Ionic Product (Q_sp) > Solubility Product (K_sp)", units: "Selective Group Precipitation" },
    ],
    procedureSteps: [
      "Observe physical appearance (color, crystalline nature, odor) and perform flame/dry-heating tests.",
      "Test for anions sequentially: Dil. H₂SO₄ test → Conc. H₂SO₄ test → BaCl₂/AgNO₃ confirmatory tests.",
      "Prepare Original Solution (O.S.) in water or dil. HCl and test Group 0 (NH₄⁺) with NaOH + Nessler's reagent.",
      "Proceed systematically through Cation Groups I to VI until a group precipitate appears, then run its confirmatory test.",
    ],
    precautions: [
      "Add concentrated H₂SO₄ slowly along the test-tube wall and point the mouth away from people.",
      "Always use freshly prepared confirmatory reagents (e.g., FeSO₄ for brown-ring nitrate test).",
    ],
    sourcesOfError: [
      "Skipping group order or failing to boil off H₂S before testing Group III.",
      "Using contaminated test tubes causing false precipitates.",
    ],
    vivaSample: [
      {
        id: "v-sa-1",
        question: "Why is NH₄Cl added before NH₄OH in Group III cation analysis?",
        answer: "By the common-ion effect, NH₄⁺ suppresses OH⁻ ionization so only Group III hydroxides (low Ksp) precipitate while Group IV/V/Mg²⁺ stay in solution.",
      },
    ],
  },
  {
    id: "chem-11-ph-indicators",
    slug: "ph-determination-universal-indicator",
    canonicalTitle: "Determination of pH of Fruit Juices, Acids, Bases and Salt Solutions",
    subjectTag: "chemistry",
    defaultYear: 11,
    simulationStyle: "3d_threejs",
    simulatorKey: "ph_rainbow_lab",
    estimatedMinutes: 25,
    difficulty: "foundational",
    status: "published",
    aim: "To determine the pH of dilute acid, base, salt, and fruit juice samples using universal indicator paper and pH meter.",
    apparatus: [
      { name: "Test Tubes & Droppers", specification: "Clean borosilicate set" },
      { name: "Universal Indicator & pH Color Chart", specification: "Range pH 1–14" },
    ],
    theorySummary:
      "pH is defined as the negative base-10 logarithm of hydrogen ion molarity: pH = -log₁₀[H⁺]. Solutions with pH < 7 are acidic, pH = 7 neutral, and pH > 7 alkaline.",
    formulas: [
      { label: "pH Definition", expression: "pH = -log₁₀[H⁺]", units: "0–14 scale" },
    ],
    procedureSteps: [
      "Take 5 mL of each sample (lemon juice, dilute HCl, NaHCO₃, NaOH, distilled water) in clean test tubes.",
      "Add 2 drops of universal indicator or dip a fresh pH strip into each sample.",
      "Match the resulting color against the standard pH 1–14 chart and classify as acidic, neutral, or basic.",
    ],
    precautions: [
      "Use a separate clean dropper for each sample to avoid cross-contamination.",
      "Read indicator color promptly in good light.",
    ],
    sourcesOfError: [
      "Diluting samples with tap water instead of distilled water.",
    ],
    vivaSample: [
      {
        id: "v-ph-1",
        question: "How does [H⁺] change when pH decreases from 5 to 3?",
        answer: "Hydrogen ion concentration increases by 10² = 100 times.",
      },
    ],
  },

  // =========================================================================
  // CHEMISTRY — CLASS 12 / SECOND YEAR
  // =========================================================================
  {
    id: "chem-12-kmno4-mohrs-salt",
    slug: "redox-titration-kmno4-mohrs-salt",
    canonicalTitle: "Volumetric Redox Titration: Determine Molarity of KMnO₄ Using Standard Mohr's Salt",
    subjectTag: "chemistry",
    defaultYear: 12,
    simulationStyle: "titration",
    simulatorKey: "kmno4_titration",
    estimatedMinutes: 35,
    difficulty: "standard",
    status: "published",
    aim: "To determine the molarity and strength of a given Potassium Permanganate (KMnO₄) solution by titrating it against standard M/20 Ferrous Ammonium Sulphate (Mohr's Salt) solution.",
    apparatus: [
      { name: "Burette (filled with KMnO₄)", specification: "Read UPPER meniscus for dark purple KMnO₄" },
      { name: "20 mL Pipette & Conical Flask", specification: "With 1 test tube dilute H₂SO₄" },
      { name: "Standard M/20 Mohr's Salt Solution", specification: "FeSO₄·(NH₄)₂SO₄·6H₂O (392 g/mol)" },
    ],
    theorySummary:
      "In acidic medium (dil. H₂SO₄), MnO₄⁻ oxidizes Fe²⁺ to Fe³⁺ while itself reducing to colorless Mn²⁺. KMnO₄ acts as a self-indicator: 2 KMnO₄ + 10 FeSO₄ + 8 H₂SO₄ → K₂SO₄ + 2 MnSO₄ + 5 Fe₂(SO₄)₃ + 8 H₂O.",
    formulas: [
      { label: "Stoichiometric Ratio", expression: "2 M(KMnO₄) V(KMnO₄) = (1/5) M(Mohr) V(Mohr)", units: "5 Fe²⁺ : 1 MnO₄⁻" },
      { label: "Strength of KMnO₄", expression: "Strength = M(KMnO₄) × 158", units: "g/L" },
    ],
    procedureSteps: [
      "Fill the burette with dark purple KMnO₄ and note the initial UPPER meniscus reading.",
      "Pipette 20.0 mL of M/20 Mohr's salt into a conical flask and add one test tube (~20 mL) of dilute H₂SO₄.",
      "Titrate at room temperature (do NOT heat Mohr's salt!) until a permanent light pink tinge appears.",
      "Repeat for concordant burette readings and compute molarity and strength (g/L).",
    ],
    precautions: [
      "Always read the UPPER meniscus of deeply colored KMnO₄.",
      "Use dilute H₂SO₄ only — never HCl (which reacts with KMnO₄ to evolve Cl₂) or HNO₃ (an oxidizing agent).",
    ],
    sourcesOfError: [
      "Insufficient dilute H₂SO₄ causing brown MnO₂ turbidity.",
      "Reading lower meniscus instead of upper meniscus.",
    ],
    vivaSample: [
      {
        id: "v-km-1",
        question: "Why is no external indicator needed in a KMnO₄ titration?",
        answer: "KMnO₄ acts as a self-indicator: it turns colorless as Mn²⁺ during reaction, and a single excess drop gives a distinct permanent pink end point.",
      },
      {
        id: "v-km-2",
        question: "Why is dilute H₂SO₄ added while preparing Mohr's salt solution?",
        answer: "To prevent hydrolysis of Fe²⁺ ions into brownish Fe(OH)₂.",
      },
    ],
  },
  {
    id: "chem-12-kmno4-oxalic-acid",
    slug: "redox-titration-kmno4-oxalic-acid",
    canonicalTitle: "Volumetric Redox Titration: KMnO₄ vs Standard Oxalic Acid Solution",
    subjectTag: "chemistry",
    defaultYear: 12,
    simulationStyle: "titration",
    simulatorKey: "kmno4_oxalic_titration",
    estimatedMinutes: 35,
    difficulty: "standard",
    status: "published",
    aim: "To determine the concentration and strength of given KMnO₄ solution by titrating against standard M/20 Oxalic Acid at 60°C–70°C.",
    apparatus: [
      { name: "Burette, Pipette & Conical Flask", specification: "Standard volumetric glassware" },
      { name: "Wire Gauze & Burner / Water Bath", specification: "For warming flask to 60–70°C" },
    ],
    theorySummary:
      "The reaction between MnO₄⁻ and C₂O₄²⁻ is slow at room temperature and autocatalyzed by Mn²⁺. Warming to 60–70°C supplies activation energy without decomposing oxalic acid: 2 MnO₄⁻ + 5 C₂O₄²⁻ + 16 H⁺ → 2 Mn²⁺ + 10 CO₂ + 8 H₂O.",
    formulas: [
      { label: "Molarity Relation", expression: "5 × M(KMnO₄) × V(KMnO₄) = 2 × M(Oxalic) × V(Oxalic)", units: "mol/L" },
    ],
    procedureSteps: [
      "Pipette 20.0 mL of standard oxalic acid + 20 mL dil. H₂SO₄ into a conical flask.",
      "Warm the flask gently to 60–70°C (just hot enough to hold the neck comfortably).",
      "Titrate slowly against KMnO₄ from the burette; initial drops decolorize slowly until Mn²⁺ autocatalyst forms.",
      "Stop at permanent pale pink end point and compute molarity and strength.",
    ],
    precautions: [
      "Do not boil the oxalic acid above 70°C or it will decompose into CO and CO₂.",
    ],
    sourcesOfError: [
      "Titrating cold solution leading to premature false pink end point.",
    ],
    vivaSample: [
      {
        id: "v-ko-1",
        question: "Why does the first drop of KMnO₄ take longer to decolorize in oxalic acid?",
        answer: "Because Mn²⁺ ions act as an autocatalyst; once initial Mn²⁺ is produced, subsequent drops decolorize rapidly.",
      },
    ],
  },
  {
    id: "chem-12-functional-groups",
    slug: "organic-functional-group-tests",
    canonicalTitle: "Tests for Functional Groups Present in Organic Compounds",
    subjectTag: "chemistry",
    defaultYear: 12,
    simulationStyle: "2d_interactive",
    simulatorKey: "functional_groups",
    estimatedMinutes: 35,
    difficulty: "standard",
    status: "published",
    aim: "To identify the functional group (Unsaturation, Alcoholic -OH, Phenolic -OH, Aldehydic -CHO, Ketonic >C=O, Carboxylic -COOH, or Primary Amino -NH₂) in a given organic compound.",
    apparatus: [
      { name: "Test Tubes & Water Bath", specification: "Organic qualitative testing kit" },
      { name: "Reagents", specification: "Ceric Ammonium Nitrate, Neutral FeCl₃, 2,4-DNP, Tollens', Fehling's, NaHCO₃" },
    ],
    theorySummary:
      "Specific organic functional groups undergo diagnostic color, effervescence, or precipitate reactions — such as NaHCO₃ effervescence for -COOH, violet complex with neutral FeCl₃ for phenols, silver mirror with Tollens' reagent for aldehydes, and orange-red crystals with 2,4-DNP for carbonyls.",
    formulas: [
      { label: "Tollens' Silver Mirror", expression: "R-CHO + 2[Ag(NH₃)₂]⁺ + 3OH⁻ → R-COO⁻ + 2Ag↓ + 4NH₃ + 2H₂O", units: "Aldehyde Test" },
    ],
    procedureSteps: [
      "Test for -COOH using saturated NaHCO₃ (brisk CO₂ effervescence).",
      "Test for Phenolic -OH using neutral FeCl₃ (violet/blue/green coloration) or Alcoholic -OH using Ceric Ammonium Nitrate (red coloration).",
      "Test for Carbonyls using 2,4-DNP (yellow/orange crystalline precipitate), then distinguish Aldehyde vs Ketone via Tollens'/Fehling's test.",
      "Confirm Primary Amine via Carbylamine or Azo-dye coupling test.",
    ],
    precautions: [
      "Heat Tollens' reagent strictly in a hot water bath — never directly over a naked flame.",
      "Perform amine tests inside a well-ventilated fume hood.",
    ],
    sourcesOfError: [
      "Using acidic FeCl₃ instead of freshly neutralized FeCl₃.",
    ],
    vivaSample: [
      {
        id: "v-fg-1",
        question: "How do you distinguish an aldehyde from a ketone in the lab?",
        answer: "Aldehydes give a silver mirror with Tollens' reagent and brick-red Cu₂O precipitate with Fehling's solution, whereas ketones do not.",
      },
    ],
  },
  {
    id: "chem-12-paper-chromatography",
    slug: "paper-chromatography-pigments",
    canonicalTitle: "Separation of Pigments / Metal Ions by Paper Chromatography & Rf Value",
    subjectTag: "chemistry",
    defaultYear: 12,
    simulationStyle: "2d_interactive",
    simulatorKey: "paper_chromatography",
    estimatedMinutes: 30,
    difficulty: "standard",
    status: "published",
    aim: "To separate constituents present in an ink mixture or spinach leaf extract by ascending paper chromatography and calculate their Retention Factor (Rf) values.",
    apparatus: [
      { name: "Whatman No. 1 Filter Paper Strip", specification: "20 cm × 3 cm strip" },
      { name: "Glass Chromatography Jar & Capillary Tube", specification: "With solvent mobile phase" },
    ],
    theorySummary:
      "Partition chromatography separates components based on differential partitioning between a stationary water phase held in cellulose fibers and a moving organic solvent phase. Rf = (Distance moved by solute) / (Distance moved by solvent front).",
    formulas: [
      { label: "Retention Factor (Rf)", expression: "Rf = d_solute / d_solvent", units: "0 < Rf < 1" },
    ],
    procedureSteps: [
      "Draw a faint pencil baseline 2 cm from the bottom of the Whatman strip (never use ink!).",
      "Spot a tiny concentrated drop of the pigment/ink mixture on the baseline using a fine capillary tube and let it dry.",
      "Suspend the strip vertically in the jar so the bottom dips slightly into the solvent while the spot remains ABOVE the solvent level.",
      "Remove when the solvent front climbs ~12 cm, mark the front immediately, dry, and calculate Rf for each band.",
    ],
    precautions: [
      "Always draw the baseline with a lead pencil, never a ballpoint or ink pen.",
      "Keep the sample spot well above the solvent level inside the jar.",
    ],
    sourcesOfError: [
      "Letting the paper strip touch the wet walls of the glass jar.",
    ],
    vivaSample: [
      {
        id: "v-pc-1",
        question: "Can an Rf value ever be greater than 1?",
        answer: "No, because a dissolved component can never travel farther than the solvent front itself.",
      },
    ],
  },

  // =========================================================================
  // BOTANY — CLASS 11 / FIRST YEAR & CLASS 12 / SECOND YEAR
  // =========================================================================
  {
    id: "bot-11-dicot-monocot-ts",
    slug: "ts-dicot-monocot-stem-root",
    canonicalTitle: "Preparation and Study of T.S. of Dicot and Monocot Roots and Stems",
    subjectTag: "botany",
    defaultYear: 11,
    simulationStyle: "specimen_microscope",
    simulatorKey: "microscope_plant_ts",
    estimatedMinutes: 30,
    difficulty: "foundational",
    status: "published",
    aim: "To prepare stained temporary mounts and study the transverse sections (T.S.) of dicot and monocot roots and stems under a compound microscope.",
    apparatus: [
      { name: "Compound Light Microscope", specification: "10× and 45× objective lenses" },
      { name: "Fresh Stem/Root Material, Razor Blade & Safranin Stain", specification: "With glycerine, slides & coverslips" },
    ],
    theorySummary:
      "Dicot stems display conjoint, collateral, open vascular bundles arranged in a ring with pith; monocot stems have scattered closed vascular bundles without cambium. Roots exhibit radial vascular bundles with exarch xylem.",
    formulas: [
      { label: "Total Magnification", expression: "M = Eyepiece × Objective", units: "100× or 450×" },
    ],
    procedureSteps: [
      "Cut ultra-thin uniform transverse sections of the stem/root using a wet sharp razor.",
      "Transfer thin sections into water, stain briefly in safranin, and wash excess stain.",
      "Mount the thinnest section in a drop of glycerine on a glass slide and lower the coverslip gently at 45° without trapping air bubbles.",
      "Observe under low (10×) and high (45×) power and draw labelled anatomical diagrams.",
    ],
    precautions: [
      "Lower the coverslip gently with a needle to avoid air bubbles.",
      "Select only uniformly thin sections for sharp focus under high power.",
    ],
    sourcesOfError: [
      "Over-staining with safranin obscuring vascular details.",
    ],
    vivaSample: [
      {
        id: "v-bt-1",
        question: "How do you immediately distinguish a monocot stem from a dicot stem under the microscope?",
        answer: "Monocot stems have scattered closed vascular bundles with no cambium, whereas dicot stems have open vascular bundles arranged in a ring.",
      },
    ],
  },
  {
    id: "bot-11-osmosis-potato",
    slug: "study-of-osmosis-potato-osmometer",
    canonicalTitle: "Study of Osmosis by Potato Osmometer",
    subjectTag: "botany",
    defaultYear: 11,
    simulationStyle: "2d_interactive",
    simulatorKey: "potato_osmometer",
    estimatedMinutes: 25,
    difficulty: "foundational",
    status: "published",
    aim: "To demonstrate the phenomenon of endosmosis across living semi-permeable plant membranes using a potato osmometer.",
    apparatus: [
      { name: "Large Fresh Potato Tuber", specification: "Peeled at base, hollowed cavity inside" },
      { name: "20% Sucrose Solution & Petri Dish with Water", specification: "With marking pin" },
    ],
    theorySummary:
      "Water molecules move spontaneously from a region of higher water potential (pure water in dish) to lower water potential (concentrated sugar solution inside potato cavity) across living cell membranes.",
    formulas: [
      { label: "Water Potential", expression: "Ψ_w = Ψ_s + Ψ_p", units: "MPa / bars" },
    ],
    procedureSteps: [
      "Peel the outer skin of a fresh potato, flatten its bottom, and scoop out a deep central cavity.",
      "Fill half the cavity with 20% sucrose solution and mark the initial level with an inserted pin.",
      "Stand the potato upright in a petri dish containing pure water and observe after 1–2 hours.",
      "Record the distinct rise in liquid level inside the cavity confirming endosmosis.",
    ],
    precautions: [
      "Do not puncture the bottom wall of the potato cavity.",
      "Ensure the outside water level stays below the rim of the potato.",
    ],
    sourcesOfError: [
      "Using a boiled potato (dead cells lose semi-permeability).",
    ],
    vivaSample: [
      {
        id: "v-po-1",
        question: "What happens if you use a boiled potato instead of a fresh potato?",
        answer: "No osmotic rise occurs because boiling kills the cell membranes, destroying their semi-permeable property.",
      },
    ],
  },
  {
    id: "bot-11-stomata-distribution",
    slug: "stomata-distribution-leaf-peel",
    canonicalTitle: "Study of Distribution of Stomata on Upper and Lower Surfaces of Leaves",
    subjectTag: "botany",
    defaultYear: 11,
    simulationStyle: "specimen_microscope",
    simulatorKey: "stomata_microscope",
    estimatedMinutes: 25,
    difficulty: "foundational",
    status: "published",
    aim: "To prepare temporary epidermal peels and compare stomatal distribution on the upper and lower surfaces of dicot and monocot leaves.",
    apparatus: [
      { name: "Fresh Dicot (Tradescantia/Hibiscus) & Monocot (Lily/Grass) Leaves", specification: "Turgid leaves" },
      { name: "Forceps, Safranin, Glycerine & Compound Microscope", specification: "10× and 45×" },
    ],
    theorySummary:
      "Dicot dorsiventral leaves typically possess more kidney-shaped guard-cell stomata on the lower (abaxial) epidermis to minimize transpiration loss, while monocot isobilateral leaves have dumbbell-shaped guard cells evenly distributed on both surfaces.",
    formulas: [
      { label: "Stomatal Index (SI)", expression: "SI = [S / (S + E)] × 100", units: "%" },
    ],
    procedureSteps: [
      "Tear a fresh leaf obliquely to obtain thin transparent peels from both upper and lower epidermis.",
      "Stain with safranin, mount in glycerine, and observe under 10× and 45× objectives.",
      "Count the number of stomata and epidermal cells per microscopic field on both surfaces.",
      "Calculate the stomatal index and compare dicot vs monocot guard cell shapes.",
    ],
    precautions: [
      "Keep the peel completely flat without folding on the slide.",
    ],
    sourcesOfError: [
      "Counting stomata from a thick mesophyll-attached portion.",
    ],
    vivaSample: [
      {
        id: "v-st-1",
        question: "What is the shape of guard cells in dicot leaves versus monocot grass leaves?",
        answer: "Kidney/bean-shaped in dicots and dumbbell-shaped in monocot grasses.",
      },
    ],
  },
  {
    id: "bot-12-mitosis-onion-root",
    slug: "mitosis-onion-root-tip-squash",
    canonicalTitle: "Prepare a Temporary Mount of Onion Root Tip to Study Stages of Mitosis",
    subjectTag: "botany",
    defaultYear: 12,
    simulationStyle: "specimen_microscope",
    simulatorKey: "mitosis_microscope",
    estimatedMinutes: 35,
    difficulty: "standard",
    status: "published",
    aim: "To prepare an acetocarmine squash of onion (Allium cepa) root tip and identify Prophase, Metaphase, Anaphase, and Telophase stages of mitosis.",
    apparatus: [
      { name: "Growing Onion Root Tips (2–3 cm)", specification: "Fixed in Carnoy's fluid / freshly harvested" },
      { name: "1N HCl, Acetocarmine Stain, Spirit Lamp & Compound Microscope", specification: "Squash preparation set" },
    ],
    theorySummary:
      "Meristematic cells at the root apex divide actively by equational mitosis, maintaining chromosome number (2n = 16 in onion). Warm HCl softens middle lamella pectin while acetocarmine selectively stains chromosomal chromatin dark crimson.",
    formulas: [
      { label: "Mitotic Index", expression: "MI = (Dividing Cells / Total Cells Observed) × 100", units: "%" },
    ],
    procedureSteps: [
      "Warm 2 mm root tips gently in 1N HCl for 2 minutes to hydrolyze and soften cell walls.",
      "Wash thoroughly in water and stain with a drop of acetocarmine on a clean glass slide, warming lightly without boiling.",
      "Cover with a coverslip and tap gently with a blunt pencil eraser to spread cells into a single monolayer squash.",
      "Scan under 10× and inspect Prophase, Metaphase (equatorial plate), Anaphase (V/J chromatids), and Telophase under 45×.",
    ],
    precautions: [
      "Do not overheat or boil the acetocarmine stain on the slide.",
      "Tap vertically when squashing — never slide the coverslip laterally.",
    ],
    sourcesOfError: [
      "Selecting mature elongation-zone cells instead of the 2 mm apical meristem.",
    ],
    vivaSample: [
      {
        id: "v-mt-1",
        question: "Why is the onion root tip chosen to study mitosis?",
        answer: "Its apical meristem has rapidly dividing cells and relatively few, large chromosomes (2n = 16) that stain clearly.",
      },
      {
        id: "v-mt-2",
        question: "In which stage are chromosomes best counted and studied for morphology?",
        answer: "Metaphase, when chromosomes are maximally condensed and aligned along the equatorial plate.",
      },
    ],
  },
  {
    id: "bot-12-pollen-germination",
    slug: "pollen-germination-slide",
    canonicalTitle: "Study of Pollen Germination on a Slide Using Nutrient Medium",
    subjectTag: "botany",
    defaultYear: 12,
    simulationStyle: "specimen_microscope",
    simulatorKey: "pollen_germination",
    estimatedMinutes: 30,
    difficulty: "foundational",
    status: "published",
    aim: "To observe pollen germination and calculate percentage germination of pollen grains in a sucrose-boric acid nutrient medium.",
    apparatus: [
      { name: "Fresh Mature Flowers (Vinca / Hibiscus / Lily)", specification: "Dehisced anthers" },
      { name: "10% Sucrose + Boric Acid + Ca(NO₃)₂ Nutrient Medium", specification: "Cavity slide & microscope" },
    ],
    theorySummary:
      "Upon hydration in a boron-supplemented sugar medium mimicking stigmatic secretions, viable pollen grains absorb water, swell, and protrude a pollen tube through a germ pore carrying the generative/male gametes.",
    formulas: [
      { label: "Germination %", expression: "% Germination = (Germinated Pollen / Total Pollen) × 100", units: "%" },
    ],
    procedureSteps: [
      "Place a drop of freshly prepared nutrient medium on a clean cavity slide.",
      "Dust fresh pollen grains lightly from mature anthers onto the drop.",
      "Observe under low power (10×) every 10 minutes for 30 minutes as pollen tubes emerge and elongate.",
      "Count germinated vs non-germinated grains across 3 fields to compute percentage germination.",
    ],
    precautions: [
      "Use freshly opened flowers for high pollen viability.",
      "Avoid overcrowding pollen grains on the slide.",
    ],
    sourcesOfError: [
      "Omitting boric acid, which is essential for pollen tube elongation.",
    ],
    vivaSample: [
      {
        id: "v-pg-1",
        question: "What role does boric acid play in the pollen germination medium?",
        answer: "Boron facilitates sugar uptake and stabilizes pectins needed for rapid pollen tube growth.",
      },
    ],
  },
  {
    id: "bot-12-dna-isolation",
    slug: "isolation-of-dna-plant-material",
    canonicalTitle: "Isolation of DNA from Available Plant Material (Spinach / Green Pea / Papaya)",
    subjectTag: "botany",
    defaultYear: 12,
    simulationStyle: "2d_interactive",
    simulatorKey: "dna_extraction",
    estimatedMinutes: 30,
    difficulty: "standard",
    status: "published",
    aim: "To isolate and spool visible white DNA strands from plant tissue (spinach/pea/papaya) using detergent, salt, and chilled ethanol.",
    apparatus: [
      { name: "Plant Material, Mortar & Pestle", specification: "Spinach leaves or ripe papaya" },
      { name: "Liquid Detergent, NaCl & Chilled 95% Ethanol", specification: "With muslin cloth & glass spooling rod" },
    ],
    theorySummary:
      "Detergent dissolves lipid cell and nuclear membranes; NaCl neutralizes negative phosphate charges on DNA so strands clump together; chilled ethanol precipitates DNA out of aqueous solution at the alcohol-water interface.",
    formulas: [
      { label: "Ethanol Precipitation", expression: "Aqueous DNA + Chilled Ethanol → Spoolable White DNA Precipitate", units: "Biotechnology Practical" },
    ],
    procedureSteps: [
      "Grind plant tissue gently with salt-detergent extraction buffer to lyse cell and nuclear membranes.",
      "Filter the homogenate through muslin cloth into a clean test tube.",
      "Tilt the tube and slowly pour ice-cold 95% ethanol down the side to form a distinct upper alcohol layer.",
      "Wait 2–3 minutes as cloudy white fibrous DNA strands precipitate at the interface and spool them gently with a glass rod.",
    ],
    precautions: [
      "Always use thoroughly chilled ethanol and pour gently along the test-tube wall without vigorous shaking.",
    ],
    sourcesOfError: [
      "Using warm ethanol, which fails to precipitate DNA cleanly.",
    ],
    vivaSample: [
      {
        id: "v-dn-1",
        question: "Why do we add chilled ethanol during DNA isolation?",
        answer: "DNA is insoluble in cold ethanol, causing it to precipitate out of the aqueous filtrate as visible white threads.",
      },
    ],
  },

  // =========================================================================
  // ZOOLOGY — CLASS 11 / FIRST YEAR & CLASS 12 / SECOND YEAR
  // =========================================================================
  {
    id: "zoo-11-biochemical-food-tests",
    slug: "biochemical-tests-sugar-starch-protein-fat",
    canonicalTitle: "Test for Presence of Sugar, Starch, Proteins and Fats in Suitable Plant & Animal Materials",
    subjectTag: "zoology",
    defaultYear: 11,
    simulationStyle: "2d_interactive",
    simulatorKey: "biochemical_tests",
    estimatedMinutes: 30,
    difficulty: "foundational",
    status: "published",
    aim: "To perform qualitative biochemical tests to detect reducing sugars (Benedict's), starch (Iodine), proteins (Biuret), and lipids (Sudan III / paper spot) in food samples.",
    apparatus: [
      { name: "Test Tubes, Droppers & Water Bath", specification: "Standard biochemistry bench set" },
      { name: "Diagnostic Reagents", specification: "Benedict's reagent, Lugol's Iodine, Biuret (CuSO₄ + NaOH), Sudan III" },
    ],
    theorySummary:
      "Biomolecules yield specific colorimetric signatures: reducing sugars reduce Cu²⁺ to brick-red Cu₂O in Benedict's test; starch traps iodine to form blue-black amylose complexes; peptide bonds form violet complexes in Biuret's test.",
    formulas: [
      { label: "Benedict's Reduction", expression: "Reducing Sugar + 2Cu²⁺ + 4OH⁻ → Oxidized Sugar + Cu₂O↓ (Brick Red)", units: "Colorimetric Test" },
    ],
    procedureSteps: [
      "Prepare clear extracts of glucose/banana, potato, egg albumin, and groundnut oil.",
      "Add Benedict's reagent to sugar extract and heat in a boiling water bath (blue → green → orange → brick-red).",
      "Add 2 drops of iodine to potato extract (instant blue-black color confirms starch).",
      "Add NaOH + dilute CuSO₄ (Biuret test) to egg albumin (violet/purple confirms proteins) and Sudan III to oil (red lipid droplets).",
    ],
    precautions: [
      "Heat Benedict's test strictly in a water bath and handle NaOH carefully.",
    ],
    sourcesOfError: [
      "Adding excess CuSO₄ in Biuret test masking the violet color with blue.",
    ],
    vivaSample: [
      {
        id: "v-bf-1",
        question: "Why does sucrose fail to give a positive Benedict's test directly?",
        answer: "Sucrose is a non-reducing disaccharide because both anomeric carbons are locked in the glycosidic bond; it must be hydrolyzed with acid first.",
      },
    ],
  },
  {
    id: "zoo-11-animal-specimens",
    slug: "study-invertebrate-vertebrate-specimens",
    canonicalTitle: "Study and Identification of Animal Specimens (Amoeba, Hydra, Earthworm, Rohu, Frog)",
    subjectTag: "zoology",
    defaultYear: 11,
    simulationStyle: "specimen_microscope",
    simulatorKey: "zoology_specimens",
    estimatedMinutes: 30,
    difficulty: "foundational",
    status: "published",
    aim: "To identify representative non-chordate and chordate specimens, note their taxonomic classification, and record diagnostic morphological adaptations.",
    apparatus: [
      { name: "Preserved Museum Specimens / Virtual Models", specification: "Amoeba, Hydra, Ascaris, Pheretima, Labeo rohita, Rana tigrina" },
      { name: "Hand Lens & Practical Manual", specification: "For spotting & taxonomic classification" },
    ],
    theorySummary:
      "Taxonomic spotting classifies organisms by body symmetry, germ layers, coelom, segmentation, and chordate features (notochord, dorsal nerve cord, pharyngeal gill slits).",
    formulas: [
      { label: "Taxonomic Hierarchy", expression: "Kingdom → Phylum → Class → Order → Genus → Species", units: "Systematics" },
    ],
    procedureSteps: [
      "Examine each preserved specimen/model closely noting symmetry, appendages, and body divisions.",
      "Record complete systematic classification (Phylum, Class, Genus).",
      "List at least 3 unmistakable diagnostic identification features and ecological adaptations for spotting exams.",
    ],
    precautions: [
      "Handle formalin-preserved specimens only with forceps and never inhale fumes closely.",
    ],
    sourcesOfError: [
      "Confusing segmented annelids (Earthworm) with pseudocoelomate roundworms (Ascaris).",
    ],
    vivaSample: [
      {
        id: "v-zs-1",
        question: "Name two diagnostic features of Phylum Annelida observed in Earthworm (Pheretima).",
        answer: "True metameric segmentation (ring-like annuli) and a clitellum for cocoon formation.",
      },
    ],
  },
  {
    id: "zoo-11-animal-tissues-slides",
    slug: "study-animal-tissues-histology",
    canonicalTitle: "Study of Permanent Slides of Animal Tissues (Squamous, Muscle, Blood & Neuron)",
    subjectTag: "zoology",
    defaultYear: 11,
    simulationStyle: "specimen_microscope",
    simulatorKey: "animal_histology",
    estimatedMinutes: 30,
    difficulty: "foundational",
    status: "published",
    aim: "To identify permanent histological slides of squamous epithelium, striated/cardiac muscle fibers, mammalian blood smear, and multipolar neuron.",
    apparatus: [
      { name: "Compound Microscope", specification: "10× and 45× objectives" },
      { name: "Permanent Histology Slides", specification: "Epithelium, Striated Muscle, Cardiac Muscle, Mammalian Blood, Neuron" },
    ],
    theorySummary:
      "Histological spotting relies on diagnostic cellular architecture: multinucleated striped cylinders (striated muscle), branched intercalated discs (cardiac muscle), enucleated biconcave RBCs (mammalian blood), and soma + dendrites + axon (neuron).",
    formulas: [
      { label: "Diagnostic Histology", expression: "Structure ↔ Specialized Physiological Function", units: "Microscopy" },
    ],
    procedureSteps: [
      "Focus each permanent slide first under 10× low power to locate clear tissue architecture.",
      "Switch to 45× high power and identify nuclei, striations, intercalated discs, or cytoplasmic granules.",
      "Sketch neat labelled diagrams and list 3 identifying spotting characters per slide.",
    ],
    precautions: [
      "Never use the coarse adjustment knob under 45× high power to avoid cracking the slide.",
    ],
    sourcesOfError: [
      "Confusing striated skeletal muscle with branched cardiac muscle.",
    ],
    vivaSample: [
      {
        id: "v-ah-1",
        question: "What structure uniquely identifies cardiac muscle under a microscope?",
        answer: "Branched uninucleate striated fibers joined end-to-end by dark intercalated discs.",
      },
    ],
  },
  {
    id: "zoo-12-salivary-amylase",
    slug: "effect-temperature-ph-salivary-amylase",
    canonicalTitle: "Study the Effect of Different Temperatures and pH on Salivary Amylase Activity on Starch",
    subjectTag: "zoology",
    defaultYear: 12,
    simulationStyle: "2d_interactive",
    simulatorKey: "salivary_amylase",
    estimatedMinutes: 35,
    difficulty: "standard",
    status: "published",
    aim: "To investigate how temperature (5°C, 37°C, 70°C) and pH (acidic, neutral pH 6.8, alkaline) affect the enzymatic digestion of starch by salivary amylase.",
    apparatus: [
      { name: "1% Starch Solution & Diluted Saliva Extract", specification: "Enzyme + substrate system" },
      { name: "Water Baths (5°C, 37°C, 70°C), Buffer Tablets & Iodine Cavity Tile", specification: "Achromic point detection" },
    ],
    theorySummary:
      "Salivary amylase (ptyalin) hydrolyzes starch into maltose most rapidly at optimum human body temperature (~37°C) and near-neutral pH (~6.8). Extreme heat denatures the enzyme irreversibly, while ice cold slows molecular collisions.",
    formulas: [
      { label: "Enzymatic Hydrolysis", expression: "Starch —(Amylase, 37°C, pH 6.8)→ Maltose (Achromic Point: No Blue-Black)", units: "Minutes" },
    ],
    procedureSteps: [
      "Prepare three starch + amylase test tubes held at 5°C (ice bath), 37°C (optimum), and 70°C (denaturing).",
      "Every 2 minutes, transfer a drop from each tube onto iodine drops on a white spotting tile.",
      "Record the exact time taken to reach the achromic point (iodine remains yellow-brown, indicating complete starch digestion).",
      "Repeat at pH 5.0, pH 6.8, and pH 8.5 at 37°C to observe the bell-shaped pH optimum.",
    ],
    precautions: [
      "Use clean separate droppers for each tube and maintain bath temperatures steadily.",
    ],
    sourcesOfError: [
      "Contaminating iodine tile wells with undigested starch.",
    ],
    vivaSample: [
      {
        id: "v-sa2-1",
        question: "What is the achromic point in the salivary amylase experiment?",
        answer: "The exact time when the starch-enzyme mixture no longer turns blue-black with iodine because all starch has been digested into maltose.",
      },
    ],
  },
  {
    id: "zoo-12-disease-parasites",
    slug: "study-human-disease-causing-organisms",
    canonicalTitle: "Identification of Common Disease-Causing Organisms (Entamoeba, Plasmodium, Ascaris, Ringworm)",
    subjectTag: "zoology",
    defaultYear: 12,
    simulationStyle: "specimen_microscope",
    simulatorKey: "parasite_spotting",
    estimatedMinutes: 25,
    difficulty: "foundational",
    status: "published",
    aim: "To identify common human pathogens from permanent slides/specimens and record their diagnostic morphology and clinical symptoms.",
    apparatus: [
      { name: "Permanent Slides / Specimens", specification: "Entamoeba histolytica, Plasmodium vivax, Ascaris lumbricoides, Trichophyton" },
      { name: "Compound Microscope", specification: "Spotting exam gallery" },
    ],
    theorySummary:
      "Pathogen spotting links microscopic morphology with human health: Entamoeba causes amoebiasis, Plasmodium sporozoites/ring-stage cause malaria via female Anopheles mosquito, Ascaris causes ascariasis, and Microsporum/Trichophyton cause ringworm.",
    formulas: [
      { label: "Clinical Spotting", expression: "Pathogen Identification + Vector/Transmission + Diagnostic Symptoms", units: "Board Spotting" },
    ],
    procedureSteps: [
      "Inspect each permanent slide or specimen carefully noting diagnostic features (e.g., signet-ring trophozoite of Plasmodium, curved posterior end in male Ascaris).",
      "Record scientific name, disease caused, mode of transmission, and 3 clinical symptoms.",
    ],
    precautions: [
      "Handle glass slides gently by the edges only.",
    ],
    sourcesOfError: [
      "Confusing male Ascaris (smaller, curved tail with pineal setae) with female Ascaris (longer, straight tail).",
    ],
    vivaSample: [
      {
        id: "v-dp-1",
        question: "Which infective stage of Plasmodium enters the human body during a female Anopheles mosquito bite?",
        answer: "The sickle-shaped sporozoite stage injected along with mosquito saliva.",
      },
    ],
  },
  {
    id: "zoo-12-mammalian-gametogenesis",
    slug: "ts-mammalian-testis-ovary-blastula",
    canonicalTitle: "Study of T.S. of Mammalian Testis, Ovary and Blastula Through Permanent Slides",
    subjectTag: "zoology",
    defaultYear: 12,
    simulationStyle: "specimen_microscope",
    simulatorKey: "reproductive_histology",
    estimatedMinutes: 30,
    difficulty: "standard",
    status: "published",
    aim: "To identify and study permanent histological sections of mammalian testis, Graafian follicle in ovary, and blastula stage of embryonic development.",
    apparatus: [
      { name: "Compound Microscope", specification: "10× and 45× objectives" },
      { name: "Permanent Histology Slides", specification: "T.S. Testis, T.S. Ovary, T.S. Mammalian Blastula" },
    ],
    theorySummary:
      "T.S. Testis reveals seminiferous tubules lined with spermatogenic stages, Sertoli cells, and interstitial Leydig cells. T.S. Ovary exhibits developing primary/secondary/Graafian follicles and corpus luteum. T.S. Blastula shows trophoblast, blastocoel cavity, and inner cell mass.",
    formulas: [
      { label: "Gametogenesis", expression: "Diploid (2n) Germ Cells —(Meiosis)→ Haploid (n) Gametes", units: "Developmental Biology" },
    ],
    procedureSteps: [
      "Examine T.S. Testis under 10× and 45× to locate seminiferous tubules, spermatozoa tails in lumen, and Leydig cells.",
      "Examine T.S. Ovary to distinguish antrum-filled Graafian follicle and corpus luteum.",
      "Examine T.S. Blastula to label outer trophoblast, inner cell mass, and fluid-filled blastocoel.",
    ],
    precautions: [
      "Adjust condenser diaphragm for sharp contrast of cellular layers.",
    ],
    sourcesOfError: [
      "Confusing primary follicles with mature antrum-containing Graafian follicles.",
    ],
    vivaSample: [
      {
        id: "v-mg-1",
        question: "What is the role of Leydig cells seen between seminiferous tubules?",
        answer: "Leydig (interstitial) cells synthesize and secrete androgens (testosterone).",
      },
    ],
  },
];
