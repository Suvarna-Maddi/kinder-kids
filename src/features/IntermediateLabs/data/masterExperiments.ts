// data/masterExperiments.ts
// Centralized, Reusable Master Experiment Library (NCERT Practical Manual Reference Framework).
// CRITICAL RULE: Every practical exists ONCE here as a canonical master experiment and is mapped
// across boards via boardMappings.ts without duplicating pages or content.

import { MasterExperiment } from "../types/intermediate";
import { NCERT_CLASS11_PHYSICS_EXPERIMENTS } from "./ncertPhysics11Masters";
import { NCERT_CLASS12_PHYSICS_EXPERIMENTS } from "./ncertPhysics12Masters";
import { NCERT_CLASS11_CHEMISTRY_EXPERIMENTS } from "./ncertChemistry11Masters";
import { NCERT_CLASS12_CHEMISTRY_EXPERIMENTS } from "./ncertChemistry12Masters";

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
  // CHEMISTRY — CLASS 11 / FIRST YEAR (All 16 Official CBSE 2026-27 / NCERT Practicals)
  // =========================================================================
  ...NCERT_CLASS11_CHEMISTRY_EXPERIMENTS,

  // =========================================================================
  // CHEMISTRY — CLASS 12 / SECOND YEAR (All 20 Official CBSE 2026-27 / NCERT Practicals)
  // =========================================================================
  ...NCERT_CLASS12_CHEMISTRY_EXPERIMENTS,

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
