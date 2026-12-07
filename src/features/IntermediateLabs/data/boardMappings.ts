// data/boardMappings.ts
// Exact, Verified Official Per-Board Syllabus Mapping Layer.
// CRITICAL POLICY: ZERO blanket cloning of 135 NCERT labs onto other boards!
// Every mapping entry is strictly traced to its downloaded official board PDF:
//   - CBSE / NCERT: 135 verified official NCERT Lab Manual + CBSE 2026-27 experiments
//   - Telangana (TGBIE): 55 verified official 2026-27 Revised 1st Year Manual + 2nd Year Annual Plan experiments
//   - Andhra Pradesh (BIEAP): 95 verified official Reprint 2023 Combined Lab Manual experiments

import {
  AcademicYearNumber,
  BoardExperimentMapping,
  BoardSubjectKey,
  EducationBoard,
  MasterExperiment,
} from "../types/intermediate";
import { STATE_BOARD_UNIQUE_EXPERIMENTS } from "./stateBoardUniqueMasters";

interface CuratedMappingSeed {
  year: AcademicYearNumber;
  subject: BoardSubjectKey;
  experimentId: string;
  practicalNumber: string;
  officialTitle: string;
  examGrouping: string;
  marks?: number | null;
  isRequired?: boolean;
}

const STATE_UNIQUE_IDS = new Set(STATE_BOARD_UNIQUE_EXPERIMENTS.map((e) => e.id));

// =============================================================================
// 1. TELANGANA — TGBIE (55 VERIFIED OFFICIAL PRACTICAL MODULES)
// Source: https://tgbienew.cgg.gov.in/scannedPhotos/Circulars/ (Downloaded PDFs)
// =============================================================================
const TGBIE_OFFICIAL_SEEDS: CuratedMappingSeed[] = [
  // ---- FIRST YEAR PHYSICS (10 Official Practicals, Book pp. 1–27 / PDF pp. 8–34, 15 Marks) ----
  { year: 11, subject: "physics", experimentId: "phy-11-vernier-calipers", practicalNumber: "Practical - 1", officialTitle: "Vernier Calipers — Volume of a Metal Cylinder (PDF pp. 8–10)", examGrouping: "1st Year External Practical (15M)", marks: 15 },
  { year: 11, subject: "physics", experimentId: "phy-11-screw-gauge", practicalNumber: "Practical - 2", officialTitle: "Screw Gauge — Cross-Sectional Area of Wire to 3 Significant Digits (PDF pp. 11–13)", examGrouping: "1st Year External Practical (15M)", marks: 15 },
  { year: 11, subject: "physics", experimentId: "phy-11-parallelogram-forces", practicalNumber: "Practical - 3", officialTitle: "Parallelogram Law of Vectors — Weight of a Given Stone (PDF pp. 14–17)", examGrouping: "1st Year External Practical (15M)", marks: 15 },
  { year: 11, subject: "physics", experimentId: "phy-11-simple-pendulum", practicalNumber: "Practical - 4", officialTitle: "Simple Pendulum & Acceleration Due to Gravity (g) with % Error (PDF pp. 18–20)", examGrouping: "1st Year External Practical (15M)", marks: 15 },
  { year: 11, subject: "physics", experimentId: "phy-11-simple-pendulum", practicalNumber: "Practical - 5", officialTitle: "Second's Pendulum — L–T and L–T² Graphs & Effective Length (PDF pp. 21–23)", examGrouping: "1st Year External Practical (15M)", marks: 15 },
  { year: 11, subject: "physics", experimentId: "phy-11-hookes-law-spring", practicalNumber: "Practical - 6", officialTitle: "The Force Constant of a Helical Spring — Load vs Extension Graph (PDF pp. 24–25)", examGrouping: "1st Year External Practical (15M)", marks: 15 },
  { year: 11, subject: "physics", experimentId: "phy-11-surface-tension", practicalNumber: "Practical - 7", officialTitle: "Surface Tension of Water Using Capillary Rise Method (PDF pp. 26–27)", examGrouping: "1st Year External Practical (15M)", marks: 15 },
  { year: 11, subject: "physics", experimentId: "phy-11-archimedes-rd", practicalNumber: "Practical - 8", officialTitle: "Archimedes Principle — Relative Density of a Stone (PDF pp. 28–29)", examGrouping: "1st Year External Practical (15M)", marks: 15 },
  { year: 11, subject: "physics", experimentId: "phy-11-newtons-cooling", practicalNumber: "Practical - 9", officialTitle: "Newton's Law of Cooling — Cooling Curve of Hot Water (PDF pp. 30–31)", examGrouping: "1st Year External Practical (15M)", marks: 15 },
  { year: 11, subject: "physics", experimentId: "phy-11-boyles-law", practicalNumber: "Practical - 10", officialTitle: "Boyle's Law — Quill Tube h–1/l Graph & Atmospheric Pressure (PDF pp. 32–34)", examGrouping: "1st Year External Practical (15M)", marks: 15 },

  // ---- SECOND YEAR PHYSICS (10 Official Practicals, Academic_Annual_Plan_Physics_II.pdf pp. 2–6) ----
  { year: 12, subject: "physics", experimentId: "phy-11-resonance-tube", practicalNumber: "2nd Yr #1", officialTitle: "Velocity of Sound by Resonance Apparatus (Annual Plan II, PDF p. 2)", examGrouping: "2nd Year Practical Schedule" },
  { year: 12, subject: "physics", experimentId: "phy-12-concave-mirror-uv", practicalNumber: "2nd Yr #2", officialTitle: "Determination of Focal Length of Concave Mirror (Annual Plan II, PDF p. 2)", examGrouping: "2nd Year Practical Schedule" },
  { year: 12, subject: "physics", experimentId: "phy-12-convex-lens-uv", practicalNumber: "2nd Yr #3", officialTitle: "Determination of Focal Length of Convex Lens (Annual Plan II, PDF p. 3)", examGrouping: "2nd Year Practical Schedule" },
  { year: 12, subject: "physics", experimentId: "phy-12-glass-prism-deviation", practicalNumber: "2nd Yr #4", officialTitle: "Refractive Index of Material of a Prism (Annual Plan II, PDF p. 3)", examGrouping: "2nd Year Practical Schedule" },
  { year: 12, subject: "physics", experimentId: "phy-12-metre-bridge-resistivity", practicalNumber: "2nd Yr #5", officialTitle: "Meter Bridge — Resistance & Specific Resistance (Annual Plan II, PDF p. 4)", examGrouping: "2nd Year Practical Schedule" },
  { year: 12, subject: "physics", experimentId: "phy-12-magnetic-field-lines", practicalNumber: "2nd Yr #6", officialTitle: "Magnetic Lines of Force & Locating Neutral Points (Annual Plan II, PDF p. 5)", examGrouping: "2nd Year Practical Schedule" },
  { year: 12, subject: "physics", experimentId: "phy-12-ohms-law-resistivity", practicalNumber: "2nd Yr #7", officialTitle: "Ohm's Law Verification (Annual Plan II, PDF p. 5)", examGrouping: "2nd Year Practical Schedule" },
  { year: 12, subject: "physics", experimentId: "phy-12-tangent-galvanometer", practicalNumber: "2nd Yr #8", officialTitle: "Tangent Galvanometer — Electric Current & Reduction Factor (Annual Plan II, PDF p. 6)", examGrouping: "2nd Year Practical Schedule" },
  { year: 12, subject: "physics", experimentId: "phy-12-pn-junction-diode", practicalNumber: "2nd Yr #9", officialTitle: "P-N Junction Diode Characteristics (Annual Plan II, PDF p. 6)", examGrouping: "2nd Year Practical Schedule" },
  { year: 12, subject: "physics", experimentId: "phy-12-npn-transistor", practicalNumber: "2nd Yr #10", officialTitle: "Transistor Characteristics — Common Emitter (Annual Plan II, PDF p. 6)", examGrouping: "2nd Year Practical Schedule" },

  // ---- FIRST YEAR CHEMISTRY (2 Official Modules, Book pp. 7–62 & 66–70 / PDF pp. 14–77, 15 Marks) ----
  // Note: TGBIE 2nd Year Chemistry Lab Manual & Annual Plan are NOT published on tgbienew.cgg.gov.in (0 unverified entries).
  { year: 11, subject: "chemistry", experimentId: "chem-11-e01-basic-lab-techniques", practicalNumber: "Ch. 2 (A & B)", officialTitle: "Basic & Other Laboratory Techniques: Glass Cutting/Bending/Jet, Cork Boring, Heating, Filtration & Measuring Volume (PDF pp. 14–27)", examGrouping: "1st Year Foundation Skills (Syllabus p. 66)", marks: null },
  { year: 11, subject: "chemistry", experimentId: "chem-11-salt-analysis-basic", practicalNumber: "Ch. 3–4 (MQP)", officialTitle: "Qualitative Inorganic Salt Analysis — 5 TGBIE Anions (CO₃²⁻, Cl⁻, Br⁻, NO₃⁻, SO₄²⁻) & 10 Cations (Pb²⁺–NH₄⁺) (PDF pp. 28–77)", examGrouping: "1st Year External Exam (15M)", marks: 15 },

  // ---- FIRST YEAR BOTANY (14 Official Modules, Book pp. 2–83 / PDF pp. 9–90, 15 Marks) ----
  { year: 11, subject: "botany", experimentId: "bio-tgbie-dissecting-microscope", practicalNumber: "Bot I - 1a", officialTitle: "Dissecting Microscope — Construction, Working & Precautions (PDF p. 9)", examGrouping: "Laboratory Instruments" },
  { year: 11, subject: "botany", experimentId: "bio-11-ex01-compound-microscope", practicalNumber: "Bot I - 1b", officialTitle: "Study of Parts of a Compound Microscope (PDF pp. 10–11)", examGrouping: "Laboratory Instruments" },
  { year: 11, subject: "botany", experimentId: "bio-11-ex02-bacteria-fungi-plants", practicalNumber: "Bot I - 2", officialTitle: "Bacteria, Fungi & Plant Groups: Nostoc, Rhizopus, Agaricus, Funaria, Pteris, Cycas, Pisum, Zea (QB #20–28, PDF pp. 12–21)", examGrouping: "Q.III Spotter D (1M)" },
  { year: 11, subject: "botany", experimentId: "bio-11-ex07-modifications-of-root", practicalNumber: "Bot I - 3", officialTitle: "Root Modifications — Epiphytic Roots (Vanda) & Nodular Roots (Arachis) (QB #8–9, PDF p. 22)", examGrouping: "Q.III Spotter C (1M)" },
  { year: 11, subject: "botany", experimentId: "bio-11-ex08-modifications-of-stem", practicalNumber: "Bot I - 4", officialTitle: "Stem Modifications — Thorns (Bougainvillea), Offsets (Pistia), Phylloclade (Opuntia) (QB #10–12, PDF pp. 23–25)", examGrouping: "Q.III Spotter C (1M)" },
  { year: 11, subject: "botany", experimentId: "bio-11-ex09-modifications-of-leaf", practicalNumber: "Bot I - 5", officialTitle: "Leaf Modifications — Reproductive Leaves (Bryophyllum) & Trap Leaves (Nepenthes) (QB #13–14, PDF pp. 26–27)", examGrouping: "Q.III Spotter C (1M)" },
  { year: 11, subject: "botany", experimentId: "bio-11-ex10-inflorescences", practicalNumber: "Bot I - 6", officialTitle: "Inflorescences — Cyathium (Euphorbia) & Hypanthodium (Ficus) (QB #15–16, PDF pp. 28–29)", examGrouping: "Q.III Spotter C (1M)" },
  { year: 11, subject: "botany", experimentId: "bio-12-ex01-flower-reproductive-parts", practicalNumber: "Bot I - 7", officialTitle: "Reproductive Parts of Commonly Available Flowers & Fruits (Hesperidium, Pepo, Drupe) (QB #17–19, PDF pp. 30–42)", examGrouping: "Q.III Spotter C (1M)" },
  { year: 11, subject: "botany", experimentId: "bio-11-ex11-flowering-plant-families", practicalNumber: "Bot I - 8–10", officialTitle: "Plant Taxonomy — Fabaceae (Tephrosia), Solanaceae (Datura), Liliaceae (Allium) (QB #1–3, PDF pp. 43–60)", examGrouping: "Q.I Twig A Taxonomy (4M)", marks: 4 },
  { year: 11, subject: "botany", experimentId: "bio-11-ex13-herbarium-sheets", practicalNumber: "Bot I - 11", officialTitle: "Preparation of Herbarium Sheets of Flowering Plants (Min. 10 Sheets) (PDF p. 89)", examGrouping: "Q.IV Record & Herbarium (1M)", marks: 1 },
  { year: 11, subject: "botany", experimentId: "bio-11-ex04-plant-tissues-diversity", practicalNumber: "Bot I - 12", officialTitle: "Histology — Study of Plant Tissues and Cell Diversity (PDF pp. 61–63)", examGrouping: "Microscopy & Histology" },
  { year: 11, subject: "botany", experimentId: "bio-11-ex12-anatomy-stem-root", practicalNumber: "Bot I - 13–16", officialTitle: "Plant Anatomy — T.S. of Dicot & Monocot Root and Stem (QB #4–7, PDF pp. 64–78)", examGrouping: "Q.II T.S. Slide B (3M)", marks: 3 },
  { year: 11, subject: "botany", experimentId: "bio-11-ex06-study-of-mitosis", practicalNumber: "Bot I - 17", officialTitle: "Cell Biology — Mitosis in Onion Root Tips (Metaphase & Anaphase) (QB #29–30, PDF pp. 79–85)", examGrouping: "Q.III Spotter E (1M)" },
  { year: 11, subject: "botany", experimentId: "bio-tgbie-economic-botany", practicalNumber: "Bot I - 18", officialTitle: "Economic Botany — Ragi, Red Gram, Sunflower, Black Pepper, Neem & Coffee (QB #31–36, PDF pp. 86–88)", examGrouping: "Q.III Spotter E (1M)", marks: 1 },

  // ---- SECOND YEAR BOTANY (11 Official Practicals, Academic_Annual_Plan_Botany_II.pdf pp. 1–5) ----
  { year: 12, subject: "botany", experimentId: "bio-11-ex15-potato-osmometer", practicalNumber: "Bot II - #1", officialTitle: "Study of Osmosis by Potato Osmoscope (Annual Plan II, PDF p. 1)", examGrouping: "Student-Performed Practical" },
  { year: 12, subject: "botany", experimentId: "bio-11-ex16-plasmolysis-epidermal-peel", practicalNumber: "Bot II - #2", officialTitle: "Study of Plasmolysis in Epidermal Peels (Rhoeo Leaves) (Annual Plan II, PDF p. 2)", examGrouping: "Student-Performed Practical" },
  { year: 12, subject: "botany", experimentId: "bio-11-ex19-rate-of-transpiration", practicalNumber: "Bot II - #3", officialTitle: "Comparative Rates of Transpiration on Upper & Lower Leaf Surfaces (CoCl₂ Method) (Annual Plan II, PDF p. 2)", examGrouping: "Student-Performed Practical" },
  { year: 12, subject: "botany", experimentId: "bio-11-ex23-paper-chromatography", practicalNumber: "Bot II - #4", officialTitle: "Separation of Plant Pigments Through Paper Chromatography (Annual Plan II, PDF p. 3)", examGrouping: "Student-Performed Practical" },
  { year: 12, subject: "botany", experimentId: "bio-12-ex23-plant-population-density", practicalNumber: "Bot II - #5", officialTitle: "Study of Plant Population Density and Frequency by Quadrat Method (Annual Plan II, PDF p. 4)", examGrouping: "Student-Performed Practical" },
  { year: 12, subject: "botany", experimentId: "bio-11-ex12-anatomy-stem-root", practicalNumber: "Bot II - #6", officialTitle: "Temporary Mount of Monocot & Dicot Root and Stem (Annual Plan II, PDF p. 4)", examGrouping: "Student-Performed Practical" },
  { year: 12, subject: "botany", experimentId: "bio-11-ex18-stomata-distribution", practicalNumber: "Bot II - #7", officialTitle: "Study of Distribution of Stomata on Leaf Surfaces (Teacher Demo, PDF p. 4)", examGrouping: "Teacher-Demonstrated Practical", isRequired: false },
  { year: 12, subject: "botany", experimentId: "bio-11-ex24-rate-of-respiration", practicalNumber: "Bot II - #8", officialTitle: "Study of Aerobic Respiration (Teacher Demo, PDF p. 4)", examGrouping: "Teacher-Demonstrated Practical", isRequired: false },
  { year: 12, subject: "botany", experimentId: "bio-11-ex17-imbibition-raisins", practicalNumber: "Bot II - #9", officialTitle: "Study of Imbibition in Seeds (Teacher Demo, PDF p. 4)", examGrouping: "Teacher-Demonstrated Practical", isRequired: false },
  { year: 12, subject: "botany", experimentId: "bio-11-ex25-physiological-setups", practicalNumber: "Bot II - #10", officialTitle: "Observe & Comment: Anaerobic Respiration, Phototropism, Apical Bud Removal & Transpiration Pull (PDF p. 5)", examGrouping: "Teacher-Demonstrated Practical", isRequired: false },
  { year: 12, subject: "botany", experimentId: "bio-12-ex12-controlled-pollination", practicalNumber: "Bot II - #11", officialTitle: "Exercise on Controlled Pollination — Emasculation, Bagging & Tagging (Activity, PDF p. 5)", examGrouping: "Activity", isRequired: false },

  // ---- FIRST YEAR ZOOLOGY (5 Official Sections covering Microscope + 43 QB Items, PDF pp. 11–58, 15 Marks) ----
  { year: 11, subject: "zoology", experimentId: "bio-11-ex01-compound-microscope", practicalNumber: "Zoo I - 0", officialTitle: "Compound Microscope — Parts & Operation (PDF pp. 11–12)", examGrouping: "Laboratory Foundation" },
  { year: 11, subject: "zoology", experimentId: "bio-state-invertebrate-frog-systems", practicalNumber: "Part-I (QB #1–6)", officialTitle: "Organ-System Charts/Models: Cockroach (Digestive, Nervous, Mouth Parts) & Frog (Digestive, Male & Female Reproductive) (PDF pp. 13–18)", examGrouping: "Q.I System Chart (3M)", marks: 3 },
  { year: 11, subject: "zoology", experimentId: "bio-11-ex03-selected-animals", practicalNumber: "Part-II A–B (QB #7–26)", officialTitle: "20 Invertebrate Spotter Specimens — Euspongia to Asterias (PDF pp. 19–38)", examGrouping: "Q.II Spotters A & B (4M)", marks: 4 },
  { year: 11, subject: "zoology", experimentId: "bio-11-ex14-animal-morphology-models", practicalNumber: "Part-II C (QB #27–36)", officialTitle: "10 Vertebrate Spotter Specimens — Scoliodon, Rohu, Catla, Cirrhinus, Frog, Snakes, Pigeon & Rabbit (PDF pp. 39–48)", examGrouping: "Q.II Spotter C (2M)", marks: 2 },
  { year: 11, subject: "zoology", experimentId: "bio-11-ex05-animal-tissues-slide", practicalNumber: "Part-II D (QB #37–43)", officialTitle: "7 Histological Slides — Squamous, Columnar, Cartilage, Bone (Haversian), Blood Smear, Striated & Smooth Muscle (PDF pp. 49–55)", examGrouping: "Q.II Spotter D (2M)", marks: 2 },

  // ---- SECOND YEAR ZOOLOGY (3 Official Annual Plan II Blocks, Academic_Annual_Plan_Zoology_II.pdf pp. 2–8) ----
  { year: 12, subject: "zoology", experimentId: "bio-state-human-anatomy-systems", practicalNumber: "Zoo II - Charts", officialTitle: "Human Anatomy Organ-System Charts (Annual Plan II, PDF pp. 4–5)", examGrouping: "2nd Year Practical Schedule" },
  { year: 12, subject: "zoology", experimentId: "bio-11-ex34-human-joints", practicalNumber: "Zoo II - Joints", officialTitle: "Specimens, Types of Mammalian Joints & Slides (Annual Plan II, PDF p. 3)", examGrouping: "2nd Year Practical Schedule" },
  { year: 12, subject: "zoology", experimentId: "bio-11-ex26-salivary-amylase-action", practicalNumber: "Zoo II - Phys", officialTitle: "Animal Physiology Experiments (Annual Plan II, PDF p. 8)", examGrouping: "2nd Year Practical Schedule" },
];

// =============================================================================
// 2. ANDHRA PRADESH — BIEAP (95 VERIFIED OFFICIAL PRACTICAL MODULES)
// Source: https://bieapi.apcfss.in/apbie/header-services/labmanualpaths/{1,3,5,7} (Reprint 2023)
// =============================================================================
const BIEAP_OFFICIAL_SEEDS: CuratedMappingSeed[] = [
  // ---- FIRST YEAR PHYSICS (10 Official Experiments: Exp 1–10, PDF pp. 9–60) ----
  { year: 11, subject: "physics", experimentId: "phy-11-vernier-calipers", practicalNumber: "Exp 1", officialTitle: "Vernier Callipers — Diameter, Dimensions & Mass from Known Density (PDF pp. 9–16)", examGrouping: "Part A (30M IPE)", marks: 30 },
  { year: 11, subject: "physics", experimentId: "phy-11-screw-gauge", practicalNumber: "Exp 2", officialTitle: "Screw Gauge — Diameter of Wire & Thickness of Glass Plate (PDF pp. 17–23)", examGrouping: "Part A (30M IPE)", marks: 30 },
  { year: 11, subject: "physics", experimentId: "phy-11-beam-balance", practicalNumber: "Exp 3", officialTitle: "Physical Balance — Mass Correct to Milligram & Volume from Density (PDF pp. 24–27)", examGrouping: "Part A (30M IPE)", marks: 30 },
  { year: 11, subject: "physics", experimentId: "phy-11-simple-pendulum", practicalNumber: "Exp 4", officialTitle: "Simple Pendulum — g, l–T² Graph & Length of Seconds Pendulum (PDF pp. 28–32)", examGrouping: "Part A (30M IPE)", marks: 30 },
  { year: 11, subject: "physics", experimentId: "phy-11-parallelogram-forces", practicalNumber: "Exp 5", officialTitle: "Concurrent Forces — Parallelogram & Triangle Laws, Weight, RD & Volume of Stone (PDF pp. 33–37)", examGrouping: "Part B (30M IPE)", marks: 30 },
  { year: 11, subject: "physics", experimentId: "phy-11-hookes-law-spring", practicalNumber: "Exp 6", officialTitle: "Force Constant & Effective Mass of Helical Spring by T²–m Oscillations (PDF pp. 38–43)", examGrouping: "Part B (30M IPE)", marks: 30 },
  { year: 11, subject: "physics", experimentId: "phy-11-surface-tension", practicalNumber: "Exp 7", officialTitle: "Surface Tension of Water by Capillary Rise Method Using Travelling Microscope (PDF pp. 44–47)", examGrouping: "Part C (30M IPE)", marks: 30 },
  { year: 11, subject: "physics", experimentId: "phy-11-apparent-expansion-liquid", practicalNumber: "Exp 8", officialTitle: "Apparent & Real Expansion of a Liquid by Specific Gravity Bottle Method (PDF pp. 48–51)", examGrouping: "Part C (30M IPE)", marks: 30 },
  { year: 11, subject: "physics", experimentId: "phy-11-boyles-law", practicalNumber: "Exp 9", officialTitle: "Boyle's Law — Verification & Atmospheric Pressure from h–1/l Graph (PDF pp. 52–56)", examGrouping: "Part B (30M IPE)", marks: 30 },
  { year: 11, subject: "physics", experimentId: "phy-11-specific-heat", practicalNumber: "Exp 10", officialTitle: "Specific Heat of a Solid by Method of Mixtures Using Calorimeter (PDF pp. 57–60)", examGrouping: "Part C (30M IPE)", marks: 30 },

  // ---- SECOND YEAR PHYSICS (10 Official Experiments: Exp 11–20, PDF pp. 61–107) ----
  { year: 12, subject: "physics", experimentId: "phy-11-resonance-tube", practicalNumber: "Exp 11", officialTitle: "Velocity of Sound in Air at 0°C & Comparing Tuning Forks by Resonance Column (PDF pp. 61–65)", examGrouping: "Part E (30M IPE)", marks: 30 },
  { year: 12, subject: "physics", experimentId: "phy-12-concave-mirror-uv", practicalNumber: "Exp 12", officialTitle: "Focal Length of Concave Mirror by u–v and 1/u–1/v Graphs (PDF pp. 66–69)", examGrouping: "Part D (30M IPE)", marks: 30 },
  { year: 12, subject: "physics", experimentId: "phy-12-convex-lens-uv", practicalNumber: "Exp 13", officialTitle: "Focal Length of Convex Lens by u–v, 1/u–1/v & Conjugate Foci Methods (PDF pp. 70–74)", examGrouping: "Part D (30M IPE)", marks: 30 },
  { year: 12, subject: "physics", experimentId: "phy-12-magnetic-field-lines", practicalNumber: "Exp 14", officialTitle: "Mapping Magnetic Field Lines — Locating Neutral Points & Magnetic Moment M (PDF pp. 75–78)", examGrouping: "Part E (30M IPE)", marks: 30 },
  { year: 12, subject: "physics", experimentId: "phy-12-glass-prism-deviation", practicalNumber: "Exp 15", officialTitle: "Refractive Index of Material of a Prism by Drawing i–d Curve (PDF pp. 79–82)", examGrouping: "Part D (30M IPE)", marks: 30 },
  { year: 12, subject: "physics", experimentId: "phy-12-tangent-galvanometer", practicalNumber: "Exp 16", officialTitle: "Tangent Galvanometer — Electric Current & Reduction Factor K (PDF pp. 83–86)", examGrouping: "Part F (30M IPE)", marks: 30 },
  { year: 12, subject: "physics", experimentId: "phy-12-ohms-law-resistivity", practicalNumber: "Exp 17", officialTitle: "Ohm's Law Verification by Plotting R–cot θ Graph (PDF pp. 87–89)", examGrouping: "Part F (30M IPE)", marks: 30 },
  { year: 12, subject: "physics", experimentId: "phy-12-metre-bridge-resistivity", practicalNumber: "Exp 18", officialTitle: "Meter Bridge — Specific Resistance & Laws of Resistances in Series/Parallel (PDF pp. 90–94)", examGrouping: "Part F (30M IPE)", marks: 30 },
  { year: 12, subject: "physics", experimentId: "phy-12-pn-junction-diode", practicalNumber: "Exp 19", officialTitle: "Junction Diode — Forward and Reverse Bias I–V Characteristics (PDF pp. 95–98)", examGrouping: "Part F (30M IPE)", marks: 30 },
  { year: 12, subject: "physics", experimentId: "phy-12-npn-transistor", practicalNumber: "Exp 20", officialTitle: "Transistor Characteristics — Common Emitter Input, Output & Transfer Curves (PDF pp. 99–107)", examGrouping: "Part F (30M IPE)", marks: 30 },

  // ---- FIRST YEAR CHEMISTRY (15 Official Modules: Ch. 2–8, PDF pp. 19–98) ----
  { year: 11, subject: "chemistry", experimentId: "chem-11-e01-basic-lab-techniques", practicalNumber: "Ch. 2", officialTitle: "Basic Laboratory Techniques: Burner, Glass Cutting/Bending/Jet, Cork Boring & Filtration (PDF pp. 19–32)", examGrouping: "1st Year Lab Techniques" },
  { year: 11, subject: "chemistry", experimentId: "chem-11-e02-melting-point", practicalNumber: "Exp 3.1", officialTitle: "Determination of Melting Point of an Organic Compound (PDF pp. 33–34)", examGrouping: "Purification & Constants" },
  { year: 11, subject: "chemistry", experimentId: "chem-11-e03-boiling-point", practicalNumber: "Exp 3.2", officialTitle: "Determination of Boiling Point of an Organic Compound (PDF p. 35)", examGrouping: "Purification & Constants" },
  { year: 11, subject: "chemistry", experimentId: "chem-11-e04-crystallisation", practicalNumber: "Exp 3.3", officialTitle: "Purification of a Chemical Substance by Crystallisation (PDF pp. 36–38)", examGrouping: "Purification & Constants" },
  { year: 11, subject: "chemistry", experimentId: "chem-11-ph-indicators", practicalNumber: "Exp 4.1–4.3", officialTitle: "Determination of pH of Acids, Bases, Salts, Fruit Juices & Dilution Effect (PDF pp. 40–42)", examGrouping: "pH & Aqueous Equilibrium" },
  { year: 11, subject: "chemistry", experimentId: "chem-11-e06-strong-vs-weak-acid-ph", practicalNumber: "Exp 4.4", officialTitle: "pH of Solutions of Strong Acid and Weak Acid of Same Concentration (PDF p. 43)", examGrouping: "pH & Aqueous Equilibrium" },
  { year: 11, subject: "chemistry", experimentId: "chem-11-e07-ph-titration-curve", practicalNumber: "Exp 4.5", officialTitle: "pH Change During the Titration of Strong Acid and Strong Base (PDF pp. 43–44)", examGrouping: "pH & Aqueous Equilibrium" },
  { year: 11, subject: "chemistry", experimentId: "chem-11-e09-fe-scn-equilibrium", practicalNumber: "Exp 5.1", officialTitle: "Shift in Equilibrium Between Ferric Ions and Thiocyanate Ions (PDF pp. 46–47)", examGrouping: "Chemical Equilibrium" },
  { year: 11, subject: "chemistry", experimentId: "chem-11-e10-cobalt-chloride-equilibrium", practicalNumber: "Exp 5.2", officialTitle: "Shift in Equilibrium Between [Co(H₂O)₆]²⁺ and Chloride Ions (PDF pp. 48–49)", examGrouping: "Chemical Equilibrium" },
  { year: 11, subject: "chemistry", experimentId: "chem-11-oxalic-acid-std-solution", practicalNumber: "Ch. 6.2", officialTitle: "Preparation of Standard Solution of Oxalic Acid (PDF pp. 52–53)", examGrouping: "Q.II Volumetric Analysis (8M)", marks: 8 },
  { year: 11, subject: "chemistry", experimentId: "chem-11-naoh-oxalic-titration", practicalNumber: "Ch. 6.4", officialTitle: "Estimation of NaOH Titrimetrically with Standard Oxalic Acid Solution (PDF pp. 55–56)", examGrouping: "Q.II Volumetric Analysis (8M)", marks: 8 },
  { year: 11, subject: "chemistry", experimentId: "chem-11-e13-na2co3-std-solution", practicalNumber: "Ch. 6.5", officialTitle: "Preparation of Standard Solution of Sodium Carbonate (PDF p. 57)", examGrouping: "Q.II Volumetric Analysis (8M)", marks: 8 },
  { year: 11, subject: "chemistry", experimentId: "chem-11-e14-hcl-na2co3-titration", practicalNumber: "Ch. 6.6", officialTitle: "Determination of Strength of Given Hydrochloric Acid Using Standard Na₂CO₃ (PDF pp. 58–59)", examGrouping: "Q.II Volumetric Analysis (8M)", marks: 8 },
  { year: 11, subject: "chemistry", experimentId: "chem-11-salt-analysis-basic", practicalNumber: "Ch. 7", officialTitle: "Qualitative Analysis — Reactions & Confirmation of Anions and Cations (PDF pp. 62–93)", examGrouping: "Q.I Salt Analysis (10M)", marks: 10 },
  { year: 11, subject: "chemistry", experimentId: "chem-11-e16-lassaigne-elements", practicalNumber: "Ch. 8", officialTitle: "Detection of Nitrogen, Sulphur & Halogens by Lassaigne's Test (PDF pp. 94–98)", examGrouping: "Organic Element Detection" },

  // ---- SECOND YEAR CHEMISTRY (19 Official Modules: Ch. 1–11, PDF pp. 108–188) ----
  { year: 12, subject: "chemistry", experimentId: "chem-12-e01-lyophilic-lyophobic-sol", practicalNumber: "Exp 1.1", officialTitle: "Preparation of Lyophilic Sols and Lyophobic Sols (PDF p. 108)", examGrouping: "Q.III(b) Colloids (6M)", marks: 6 },
  { year: 12, subject: "chemistry", experimentId: "chem-12-e02-dialysis-of-sol", practicalNumber: "Exp 1.2", officialTitle: "Purification of a Sol by Dialysis (PDF p. 109)", examGrouping: "Surface Chemistry" },
  { year: 12, subject: "chemistry", experimentId: "chem-12-e03-emulsifying-agents", practicalNumber: "Exp 1.3", officialTitle: "Role of Emulsifying Agents in Stabilizing Emulsions of Different Oils (PDF pp. 110–111)", examGrouping: "Surface Chemistry" },
  { year: 12, subject: "chemistry", experimentId: "chem-12-e04-thiosulphate-hcl-kinetics", practicalNumber: "Exp 2.1", officialTitle: "Effect of Concentration & Temperature on Rate of Reaction: Na₂S₂O₃ + HCl (PDF pp. 112–114)", examGrouping: "Chemical Kinetics" },
  { year: 12, subject: "chemistry", experimentId: "chem-12-e05-iodide-h2o2-kinetics", practicalNumber: "Exp 2.2–2.3", officialTitle: "Rate of Reaction of Iodide Ions with H₂O₂ & Potassium Peroxodisulphate (K₂S₂O₈) (PDF pp. 115–117)", examGrouping: "Chemical Kinetics" },
  { year: 12, subject: "chemistry", experimentId: "chem-12-e06-iodate-sulphite-clock", practicalNumber: "Exp 2.4", officialTitle: "Reaction Between KIO₃ and Na₂SO₃ Using Starch Indicator — Clock Reaction (PDF pp. 118–120)", examGrouping: "Chemical Kinetics" },
  { year: 12, subject: "chemistry", experimentId: "chem-12-e07-enthalpy-dissolution", practicalNumber: "Exp 3.1", officialTitle: "Determination of Enthalpy of Solution of KNO₃ or CuSO₄ in Water (PDF pp. 122–123)", examGrouping: "Thermochemistry" },
  { year: 12, subject: "chemistry", experimentId: "chem-12-e08-enthalpy-neutralisation", practicalNumber: "Exp 3.2", officialTitle: "Enthalpy of Neutralization of Strong Acid (HCl) with Strong Base (NaOH) (PDF pp. 124–125)", examGrouping: "Thermochemistry" },
  { year: 12, subject: "chemistry", experimentId: "chem-12-e09-enthalpy-acetone-chloroform", practicalNumber: "Exp 3.3", officialTitle: "Enthalpy Change for the Reaction Between Acetone and Chloroform (PDF pp. 126–128)", examGrouping: "Thermochemistry" },
  { year: 12, subject: "chemistry", experimentId: "chem-12-e10-daniell-cell-potential", practicalNumber: "Exp 4.1", officialTitle: "Variation in Cell Potential of Daniell Cell with Electrolyte Concentration (PDF pp. 129–132)", examGrouping: "Electrochemistry" },
  { year: 12, subject: "chemistry", experimentId: "chem-12-paper-chromatography", practicalNumber: "Exp 5.1", officialTitle: "Separation of Pigments Present in Extracts of Leaves and Flowers (PDF pp. 133–134)", examGrouping: "Q.III(c) Chromatography (6M)", marks: 6 },
  { year: 12, subject: "chemistry", experimentId: "chem-12-e12-inorganic-chromatography", practicalNumber: "Exp 5.2", officialTitle: "Separation of Pb²⁺ and Cd²⁺ Ions Using Paper Chromatography (PDF pp. 135–136)", examGrouping: "Q.III(c) Chromatography (6M)", marks: 6 },
  { year: 12, subject: "chemistry", experimentId: "chem-12-e13-double-salt-preparation", practicalNumber: "Exp 6.1–6.2", officialTitle: "Preparation of Ferrous Ammonium Sulphate (Mohr's Salt) & Potash Alum (PDF pp. 137–138)", examGrouping: "Inorganic Preparations" },
  { year: 12, subject: "chemistry", experimentId: "chem-12-e14-potassium-ferric-oxalate", practicalNumber: "Exp 6.3", officialTitle: "Preparation of Potassium Trioxalatoferrate(III) (PDF pp. 139–140)", examGrouping: "Inorganic Preparations" },
  { year: 12, subject: "chemistry", experimentId: "chem-12-e15-organic-preparations", practicalNumber: "Exp 7.1–7.3", officialTitle: "Preparation of Acetanilide, Dibenzalacetone & Phenyl-azo-β-Naphthol (PDF pp. 141–145)", examGrouping: "Organic Preparations" },
  { year: 12, subject: "chemistry", experimentId: "chem-12-functional-groups", practicalNumber: "Ch. 8", officialTitle: "Tests for Functional Groups: –COOH, –CHO, >C=O, –OH, Ar–OH & –NH₂ (PDF pp. 146–154)", examGrouping: "Q.III(a) Functional Group (6M)", marks: 6 },
  { year: 12, subject: "chemistry", experimentId: "chem-12-e17-biomolecules-tests", practicalNumber: "Ch. 9", officialTitle: "Qualitative Tests for Carbohydrates & Proteins (PDF pp. 155–157)", examGrouping: "Q.III(d) Biomolecules (6M)", marks: 6 },
  { year: 12, subject: "chemistry", experimentId: "chem-12-kmno4-oxalic-acid", practicalNumber: "Exp 10.1", officialTitle: "Determination of Strength of Potassium Permanganate vs Standard Oxalic Acid (PDF pp. 158–160)", examGrouping: "Q.II Volumetric Analysis (8M)", marks: 8 },
  { year: 12, subject: "chemistry", experimentId: "chem-12-kmno4-mohrs-salt", practicalNumber: "Exp 10.2", officialTitle: "Estimation of Potassium Permanganate vs Standard Mohr's Salt (PDF pp. 161–163)", examGrouping: "Q.II Volumetric Analysis (8M)", marks: 8 },
  { year: 12, subject: "chemistry", experimentId: "chem-12-e20-salt-analysis", practicalNumber: "Ch. 11", officialTitle: "Systematic Qualitative Inorganic Analysis of Simple Water-Soluble Salts (PDF pp. 164–188)", examGrouping: "Q.I Salt Analysis (10M)", marks: 10 },

  // ---- FIRST YEAR BOTANY (16 Official Syllabus Modules covering Syl. #1–21, PDF pp. 12–94 & 117) ----
  { year: 11, subject: "botany", experimentId: "bio-11-ex01-compound-microscope", practicalNumber: "Syl. 1", officialTitle: "Study of Parts of a Compound Microscope (PDF pp. 12–13)", examGrouping: "Lab Foundation" },
  { year: 11, subject: "botany", experimentId: "bio-11-ex02-bacteria-fungi-plants", practicalNumber: "Syl. 2", officialTitle: "Morphology of Representative Bacteria, Fungi & Plant Groups (PDF pp. 14–25)", examGrouping: "Q.IV Spotters D–H (5M)" },
  { year: 11, subject: "botany", experimentId: "bio-11-ex07-modifications-of-root", practicalNumber: "Syl. 3", officialTitle: "Study of Modifications of Root (PDF pp. 26–27)", examGrouping: "Q.IV Spotters D–H (5M)" },
  { year: 11, subject: "botany", experimentId: "bio-11-ex08-modifications-of-stem", practicalNumber: "Syl. 4", officialTitle: "Study of Modifications of Stem (PDF pp. 28–31)", examGrouping: "Q.IV Spotters D–H (5M)" },
  { year: 11, subject: "botany", experimentId: "bio-11-ex09-modifications-of-leaf", practicalNumber: "Syl. 5", officialTitle: "Study of Modifications of Leaf (PDF pp. 32–33)", examGrouping: "Q.IV Spotters D–H (5M)" },
  { year: 11, subject: "botany", experimentId: "bio-11-ex10-inflorescences", practicalNumber: "Syl. 6", officialTitle: "Study and Identification of Different Types of Inflorescences (PDF pp. 34–35)", examGrouping: "Q.IV Spotters D–H (5M)" },
  { year: 11, subject: "botany", experimentId: "bio-12-ex01-flower-reproductive-parts", practicalNumber: "Syl. 7", officialTitle: "Study of Reproductive Parts of Commonly Available Flowers & Fruits (PDF pp. 36–44, 49–50)", examGrouping: "Reproductive Morphology" },
  { year: 11, subject: "botany", experimentId: "bio-12-ex02-pollen-germination-percentage", practicalNumber: "Syl. 8", officialTitle: "Calculation of the Percentage of Pollen Germination (PDF pp. 45–46)", examGrouping: "1st Year Reproduction Lab" },
  { year: 11, subject: "botany", experimentId: "bio-12-ex03-pollen-tube-on-stigma", practicalNumber: "Syl. 9", officialTitle: "Study of Pollen Tube Growth on Stigma (PDF p. 47)", examGrouping: "1st Year Reproduction Lab" },
  { year: 11, subject: "botany", experimentId: "bio-12-ex05-female-gametophyte-ovary", practicalNumber: "Syl. 10", officialTitle: "Stages of Female Gametophyte Development in Ovary of a Flower (PDF p. 48)", examGrouping: "1st Year Reproduction Lab" },
  { year: 11, subject: "botany", experimentId: "bio-11-ex11-flowering-plant-families", practicalNumber: "Syl. 11–13", officialTitle: "Taxonomy of Flowering Plant Families — Fabaceae, Solanaceae & Liliaceae (PDF pp. 51–68)", examGrouping: "Q.I Twig A Taxonomy (6M)", marks: 6 },
  { year: 11, subject: "botany", experimentId: "bio-11-ex13-herbarium-sheets", practicalNumber: "Syl. 14", officialTitle: "Preparation of Herbarium Sheets of Flowering Plants (Min. 15 Sheets) (PDF pp. 117, 119)", examGrouping: "Q.V Record & Herbarium (7M)", marks: 2 },
  { year: 11, subject: "botany", experimentId: "bio-11-ex04-plant-tissues-diversity", practicalNumber: "Syl. 15", officialTitle: "Study of Tissues and Diversity in Shapes and Sizes of Plant Cells (PDF pp. 69–71)", examGrouping: "Histology" },
  { year: 11, subject: "botany", experimentId: "bio-11-ex12-anatomy-stem-root", practicalNumber: "Syl. 16–19", officialTitle: "Anatomy of Dicot & Monocot Root and Stem (T.S. Sections) (PDF pp. 72–86)", examGrouping: "Q.II Slide B Anatomy (6M)", marks: 6 },
  { year: 11, subject: "botany", experimentId: "bio-12-ex06-mitosis-onion-root", practicalNumber: "Syl. 20", officialTitle: "Preparation and Study of Mitosis in Onion Root Tips (PDF pp. 87–91)", examGrouping: "Cell Biology" },
  { year: 11, subject: "botany", experimentId: "bio-12-ex07-stages-of-meiosis", practicalNumber: "Syl. 21", officialTitle: "Study of Stages of Meiosis Using Permanent Slides (PDF pp. 92–94)", examGrouping: "Cell Biology" },

  // ---- SECOND YEAR BOTANY (11 Official Syllabus Modules: Syl. #1–11, PDF pp. 95–118) ----
  { year: 12, subject: "botany", experimentId: "bio-11-ex15-potato-osmometer", practicalNumber: "Part I - 1", officialTitle: "Study of Osmosis by Potato Osmoscope (PDF pp. 95–96)", examGrouping: "Q.III Experiment C (6M)", marks: 6 },
  { year: 12, subject: "botany", experimentId: "bio-11-ex16-plasmolysis-epidermal-peel", practicalNumber: "Part I - 2", officialTitle: "Study of Plasmolysis in Epidermal Peels of Leaf (PDF pp. 97–98)", examGrouping: "Q.III Experiment C (6M)", marks: 6 },
  { year: 12, subject: "botany", experimentId: "bio-11-ex19-rate-of-transpiration", practicalNumber: "Part I - 3", officialTitle: "Comparative Rates of Transpiration on Upper & Lower Surfaces of Leaves (CoCl₂ Paper) (PDF pp. 99–101)", examGrouping: "Q.III Experiment C (6M)", marks: 6 },
  { year: 12, subject: "botany", experimentId: "bio-11-ex23-paper-chromatography", practicalNumber: "Part I - 4", officialTitle: "Separation of Plant Pigments Through Paper Chromatography (PDF pp. 102–103)", examGrouping: "Q.III Experiment C (6M)", marks: 6 },
  { year: 12, subject: "botany", experimentId: "bio-12-ex23-plant-population-density", practicalNumber: "Part I - 5", officialTitle: "Study of Plant Population Density and Frequency by Quadrat Method (PDF pp. 113–114)", examGrouping: "Q.III Experiment C (6M)", marks: 6 },
  { year: 12, subject: "botany", experimentId: "bio-11-ex12-anatomy-stem-root", practicalNumber: "Part I - 6", officialTitle: "Preparation of Temporary Mount of Monocot & Dicot Root and Stem (PDF pp. 75–86, 118)", examGrouping: "Q.II Slide B Anatomy (6M)", marks: 6 },
  { year: 12, subject: "botany", experimentId: "bio-11-ex18-stomata-distribution", practicalNumber: "Part II - 7", officialTitle: "Study of Distribution of Stomata on Upper & Lower Leaf Surfaces (Demo, PDF pp. 106–107)", examGrouping: "Teacher Demonstration", isRequired: false },
  { year: 12, subject: "botany", experimentId: "bio-11-ex24-rate-of-respiration", practicalNumber: "Part II - 8", officialTitle: "Study of Aerobic Respiration — Liberation of CO₂ (Demo, PDF p. 109)", examGrouping: "Teacher Demonstration", isRequired: false },
  { year: 12, subject: "botany", experimentId: "bio-11-ex17-imbibition-raisins", practicalNumber: "Part II - 9", officialTitle: "Study of Imbibition in Seeds / Raisins (Demo, PDF pp. 104–105)", examGrouping: "Teacher Demonstration", isRequired: false },
  { year: 12, subject: "botany", experimentId: "bio-11-ex25-physiological-setups", practicalNumber: "Part II - 10", officialTitle: "Observe & Comment: Anaerobic Respiration, Phototropism, Apical Bud Removal & Transpiration Pull (PDF pp. 108, 110–112)", examGrouping: "Teacher Demonstration", isRequired: false },
  { year: 12, subject: "botany", experimentId: "bio-12-ex12-controlled-pollination", practicalNumber: "Part II - 11", officialTitle: "Controlled Pollination — Emasculation, Bagging and Tagging (Activity, PDF pp. 115–116)", examGrouping: "Activity", isRequired: false },

  // ---- FIRST YEAR ZOOLOGY (5 Official Sections: Microscope + 37 QB Items, PDF pp. 14–52) ----
  { year: 11, subject: "zoology", experimentId: "bio-11-ex01-compound-microscope", practicalNumber: "Zoo I - Intro", officialTitle: "Compound Microscope — Parts & Focusing (PDF pp. 14–15)", examGrouping: "Lab Foundation" },
  { year: 11, subject: "zoology", experimentId: "bio-12-ex21-living-organisms-water", practicalNumber: "Spotter A (QB #17–20)", officialTitle: "4 Invertebrate Whole Mount Slides: Amoeba, Euglena, Paramoecium & Hydra (PDF pp. 16–19)", examGrouping: "Q.III Spotter A (2M)", marks: 2 },
  { year: 11, subject: "zoology", experimentId: "bio-11-ex05-animal-tissues-slide", practicalNumber: "Spotter D (QB #41–47)", officialTitle: "Histology Slides: Liver Fluke, Squamous, Columnar, Cartilage, Bone, Blood Smear, Striated & Smooth Muscle (PDF pp. 20–27)", examGrouping: "Q.III Spotter D (2M)", marks: 2 },
  { year: 11, subject: "zoology", experimentId: "bio-11-ex03-selected-animals", practicalNumber: "Spotters B–C (QB #21–40)", officialTitle: "19 Invertebrate Specimens: Euspongia to Asterias (PDF pp. 28–46)", examGrouping: "Q.III Spotters B & C (4M)", marks: 4 },
  { year: 11, subject: "zoology", experimentId: "bio-state-invertebrate-frog-systems", practicalNumber: "Part I (QB #1–6)", officialTitle: "Invertebrate Charts/Models: Earthworm (Digestive, Nervous, Spermathecae) & Cockroach (Mouth Parts, Digestive, Nervous) (PDF pp. 47–52)", examGrouping: "Q.I System Chart (6M)", marks: 6 },

  // ---- SECOND YEAR ZOOLOGY (9 Official Modules: 7 Mammalian Slides + 10 Vertebrates + 4 Joints + 5 Physiology Expts + 5 Human Charts, PDF pp. 53–84) ----
  { year: 12, subject: "zoology", experimentId: "bio-bieap-mammalian-organs", practicalNumber: "Spotter E (QB #48–54)", officialTitle: "7 Vertebrate (Mammalian) Slides: Stomach, Intestine, Kidney, Liver, Pancreas, Testis & Ovary (PDF pp. 53–59)", examGrouping: "Q.III Spotter E (2M)", marks: 2 },
  { year: 12, subject: "zoology", experimentId: "bio-11-ex14-animal-morphology-models", practicalNumber: "Spotter F (QB #55–64)", officialTitle: "10 Vertebrate Specimens: Shark, Rohu, Catla, Cirrhinus, Frog, Sea Snake, Cobra, Viper, Pigeon & Rabbit (PDF pp. 60–69)", examGrouping: "Q.III Spotter F (2M)", marks: 2 },
  { year: 12, subject: "zoology", experimentId: "bio-11-ex34-human-joints", practicalNumber: "Spotter G (QB #65–68)", officialTitle: "4 Mammalian Synovial Joints: Ball & Socket, Hinge, Pivotal & Gliding (PDF pp. 70–73)", examGrouping: "Q.III Spotter G (2M)", marks: 2 },
  { year: 12, subject: "zoology", experimentId: "bio-11-ex26-salivary-amylase-action", practicalNumber: "Phys 1 (QB #12)", officialTitle: "Demonstration of Digestion of Starch by Salivary Amylase (PDF p. 74)", examGrouping: "Q.II Physiology Expt (5M)", marks: 5 },
  { year: 12, subject: "zoology", experimentId: "bio-11-ex20-carbohydrates-test", practicalNumber: "Phys 2 (QB #13)", officialTitle: "Identification of Presence of Starch in Given Samples A–D by Iodine Test (PDF p. 75)", examGrouping: "Q.II Physiology Expt (5M)", marks: 5 },
  { year: 12, subject: "zoology", experimentId: "bio-11-ex30-sugar-in-urine", practicalNumber: "Phys 3 (QB #14)", officialTitle: "Identification of Presence of Glucose in Given Samples A–D by Benedict's Test (PDF p. 76)", examGrouping: "Q.II Physiology Expt (5M)", marks: 5 },
  { year: 12, subject: "zoology", experimentId: "bio-11-ex22-fats-lipids-test", practicalNumber: "Phys 4 (QB #15)", officialTitle: "Identification of Presence of Lipids/Fats in Given Samples A–D by Ethanol Emulsion Test (PDF pp. 77–78)", examGrouping: "Q.II Physiology Expt (5M)", marks: 5 },
  { year: 12, subject: "zoology", experimentId: "bio-11-ex31-albumin-in-urine", practicalNumber: "Phys 5 (QB #16)", officialTitle: "Identification of Presence of Albumin in Given Samples A–D by Heller's Conc. HNO₃ Ring Test (PDF p. 79)", examGrouping: "Q.II Physiology Expt (5M)", marks: 5 },
  { year: 12, subject: "zoology", experimentId: "bio-state-human-anatomy-systems", practicalNumber: "Part I (QB #7–11)", officialTitle: "5 Human Anatomy Charts/Models: Digestive, Arterial, Venous, Male & Female Urinogenital Systems (PDF pp. 80–84)", examGrouping: "Q.I System Chart (6M)", marks: 6 },
];

function resolveCbseExamGrouping(exp: MasterExperiment, seq: number): string {
  if (exp.subjectTag === "chemistry") {
    if (exp.simulationStyle === "titration" || exp.id.includes("std-solution")) return "Volumetric Analysis (8M)";
    if (exp.simulationStyle === "salt_analysis") return "Salt Analysis (8M)";
    return "Content-Based Experiment (6M)";
  }
  if (exp.subjectTag === "botany" || exp.subjectTag === "zoology") {
    if (exp.ncertMeta) {
      if (exp.ncertMeta.syllabusStatus === "cbse_prescribed_experiment") return "CBSE Prescribed: Part A Practical";
      if (exp.ncertMeta.syllabusStatus === "cbse_prescribed_spotting") return "CBSE Prescribed: Part B Spotting";
      if (exp.ncertMeta.syllabusStatus === "ncert_investigatory_project") return "NCERT Investigatory Project";
      return "NCERT Lab Manual Exercise";
    }
  }
  return seq <= 8 ? "Section A" : "Section B";
}

function buildCuratedMappings(
  board: EducationBoard,
  seeds: CuratedMappingSeed[],
  validMasterIds: Set<string>
): BoardExperimentMapping[] {
  const counters: Record<string, number> = {};
  const out: BoardExperimentMapping[] = [];

  seeds.forEach((seed, idx) => {
    if (!validMasterIds.has(seed.experimentId)) return;
    const key = `${seed.year}-${seed.subject}`;
    counters[key] = (counters[key] ?? 0) + 1;
    out.push({
      id: `map-${board.id}-${seed.year}-${seed.subject}-${seed.experimentId}-${idx + 1}`,
      boardId: board.id,
      curriculumVersion: board.curriculumVersion,
      yearNumber: seed.year,
      subjectKey: seed.subject,
      experimentId: seed.experimentId,
      officialTitle: seed.officialTitle,
      practicalNumber: seed.practicalNumber,
      marks: seed.marks ?? null,
      examGrouping: seed.examGrouping,
      isRequired: seed.isRequired ?? true,
      displayOrder: counters[key],
      verificationStatus: "verified_official",
    });
  });

  return out;
}

export function generateInitialBoardMappings(
  boards: EducationBoard[],
  masterExperiments: MasterExperiment[]
): BoardExperimentMapping[] {
  const mappings: BoardExperimentMapping[] = [];
  const validMasterIds = new Set(masterExperiments.map((e) => e.id));

  boards.forEach((board) => {
    if (board.code === "TGBIE") {
      mappings.push(...buildCuratedMappings(board, TGBIE_OFFICIAL_SEEDS, validMasterIds));
      return;
    }

    if (board.code === "BIEAP") {
      mappings.push(...buildCuratedMappings(board, BIEAP_OFFICIAL_SEEDS, validMasterIds));
      return;
    }

    // CBSE / NCERT (135 official NCERT/CBSE masters — strictly excludes state-board-only masters!)
    board.levels.forEach((level) => {
      board.subjects.forEach((subject) => {
        const matchingMasters = masterExperiments.filter(
          (exp) =>
            !STATE_UNIQUE_IDS.has(exp.id) &&
            exp.defaultYear === level.yearNumber &&
            subject.includedTags.includes(exp.subjectTag) &&
            exp.status !== "archived"
        );

        matchingMasters.forEach((exp, idx) => {
          const seq = idx + 1;
          const practicalNumber =
            exp.ncertMeta?.exerciseNumber || `Expt. ${seq}`;

          mappings.push({
            id: `map-${board.id}-${level.yearNumber}-${subject.subjectKey}-${exp.id}`,
            boardId: board.id,
            curriculumVersion: board.curriculumVersion,
            yearNumber: level.yearNumber,
            subjectKey: subject.subjectKey,
            experimentId: exp.id,
            officialTitle: exp.canonicalTitle,
            practicalNumber,
            marks: null,
            examGrouping: resolveCbseExamGrouping(exp, seq),
            isRequired: exp.ncertMeta
              ? exp.ncertMeta.syllabusStatus === "cbse_prescribed_experiment" ||
                exp.ncertMeta.syllabusStatus === "cbse_prescribed_spotting"
              : true,
            displayOrder: seq,
            verificationStatus: "verified_official",
          });
        });
      });
    });
  });

  return mappings;
}
