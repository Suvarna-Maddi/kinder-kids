// experiments/biology11/Biology11LabRenderer.tsx
// Complete Interactive 3D Virtual Lab configurations for NCERT Class XI Biology Exercises 2 through 34
// (Exercise 1 is rendered by the dedicated flagship Bio11Exp01CompoundMicroscope.tsx).

import React from "react";
import { buildBiologySpec } from "../../framework/biology/bioSpecBuilder";
import {
  MicroscopyLabConfig,
  MicroscopyWorkbench3DLab,
} from "../../framework/biology/engines/MicroscopyWorkbench3DLab";
import {
  PlantPhysiology3DLab,
  PlantPhysiologyConfig,
} from "../../framework/biology/engines/PlantPhysiology3DLab";
import {
  BiochemistryLabConfig,
  BiochemistryWetLab3D,
} from "../../framework/biology/engines/BiochemistryWetLab3D";
import {
  BotanyDissection3DLab,
  BotanyDissectionConfig,
} from "../../framework/biology/engines/BotanyDissection3DLab";
import {
  ZoologyAnatomy3DLab,
  ZoologyLabConfig,
} from "../../framework/biology/engines/ZoologyAnatomy3DLab";

const MICROSCOPY_11: Record<string, () => MicroscopyLabConfig> = {
  "bio-11-ex04-plant-tissues-diversity": () => ({
    spec: buildBiologySpec({
      id: "bio-11-ex04-plant-tissues-diversity",
      badgeTitle: "Plant Histologist",
      badgeIcon: "🌿",
      whyItWorks: "Safranin selectively stains lignified sclerenchyma and xylem walls crimson while leaving thin cellulose parenchyma translucent.",
      keyTerms: [
        { term: "Parenchyma", definition: "Living thin-walled isodiametric cells with intercellular spaces for storage and photosynthesis." },
        { term: "Collenchyma", definition: "Living mechanical tissue with pectin-cellulose corner thickenings providing flexibility." },
        { term: "Sclerenchyma", definition: "Dead lignified fibres and sclereids with thick secondary walls and narrow lumens." },
      ],
      expectedResult: "Parenchyma, collenchyma, sclerenchyma, xylem vessels, and phloem sieve tubes were distinguished cleanly under 10× and 40×.",
      conclusion: "Cell wall thickness, lignification, and protoplast presence directly reflect each plant tissue's physiological role.",
      mcqs: [
        { id: "m1", question: "Which living plant tissue provides flexible mechanical support with corner wall thickenings?", options: ["Parenchyma", "Collenchyma", "Sclerenchyma", "Xylem tracheids"], correctIndex: 1, explanation: "Collenchyma cells are living with uneven pectin-cellulose thickenings at corners." },
        { id: "m2", question: "Safranin stains lignified sclerenchyma walls what colour?", options: ["Blue-black", "Crimson red", "Yellow", "Colourless"], correctIndex: 1, explanation: "Lignin has high affinity for safranin, staining walls bright red." },
      ],
    }),
    visualType: "plant_tissues",
    prepActionLabel: "Select Permanent Tissue Slide",
    stainName: "Safranin",
    stainColorHex: 0xe11d48,
    isPermanentSlideOnly: true,
    variants: [
      { id: "parenchyma", label: "Parenchyma", diagnosticNote: "Thin cellulose walls, large central vacuole, prominent intercellular spaces.", keyStructures: ["Thin Cellulose Wall", "Intercellular Space", "Peripheral Nucleus"], stainHex: "#16a34a" },
      { id: "collenchyma", label: "Collenchyma", diagnosticNote: "Living polygonal cells thickened specifically at corners with cellulose & pectin.", keyStructures: ["Corner Thickenings", "Living Protoplast", "Zero Intercellular Space"], stainHex: "#0d9488" },
      { id: "sclerenchyma", label: "Sclerenchyma", diagnosticNote: "Dead thick-walled lignified fibres with narrow lumen and simple pits.", keyStructures: ["Thick Lignified Wall", "Narrow Lumen", "Simple Pits"], stainHex: "#be123c" },
    ],
  }),
  "bio-11-ex05-animal-tissues-slide": () => ({
    spec: buildBiologySpec({
      id: "bio-11-ex05-animal-tissues-slide",
      badgeTitle: "Histology Explorer",
      badgeIcon: "🧬",
      whyItWorks: "Methylene blue binds acidic nuclear chromatin in cheek squamous cells, while histological stains resolve striations, intercalated discs, and RBCs.",
      keyTerms: [
        { term: "Squamous Epithelium", definition: "Flat polygonal pavement cells with central oval nucleus lining cheek mucosa." },
        { term: "Intercalated Discs", definition: "Dark junctional bands uniquely connecting branched cardiac muscle fibres." },
      ],
      expectedResult: "Cheek squamous cells, striated skeletal muscle, branched cardiac muscle, and enucleated mammalian RBCs were observed clearly.",
      conclusion: "Specialized cellular morphology enables protection, voluntary/involuntary contraction, and oxygen transport in animals.",
      mcqs: [
        { id: "m1", question: "Which stain is used for preparing a temporary mount of human cheek epithelial cells?", options: ["Safranin", "Methylene blue", "Iodine", "Sudan III"], correctIndex: 1, explanation: "Dilute methylene blue cleanly stains the nuclei and cytoplasm of animal cheek cells." },
        { id: "m2", question: "Which structure uniquely identifies cardiac muscle fibres?", options: ["Multiple peripheral nuclei", "Intercalated discs", "Absence of striations", "Spindle-shaped ends"], correctIndex: 1, explanation: "Cardiac fibres are branched, uninucleate, striated, and joined by intercalated discs." },
      ],
    }),
    visualType: "animal_tissues",
    prepActionLabel: "Smear Cheek Epithelium",
    stainName: "Methylene Blue",
    stainColorHex: 0x2563eb,
    variants: [
      { id: "squamous", label: "Squamous Cheek Cells", diagnosticNote: "Flat polygonal animal cells lacking cell wall with central dark blue nucleus.", keyStructures: ["Plasma Membrane", "Central Nucleus", "Granular Cytoplasm"], stainHex: "#2563eb" },
      { id: "muscle-striated", label: "Striated Muscle", diagnosticNote: "Unbranched cylindrical multinucleated fibres with alternating dark A & light I bands.", keyStructures: ["Dark A & Light I Bands", "Peripheral Nuclei", "Sarcolemma"], stainHex: "#be123c" },
      { id: "blood-smear", label: "Mammalian Blood Smear", diagnosticNote: "Abundant circular biconcave enucleated RBCs and lobed-nucleus WBCs.", keyStructures: ["Biconcave Enucleated RBCs", "Polymorphonuclear WBCs", "Platelets"], stainHex: "#dc2626" },
    ],
  }),
  "bio-11-ex06-study-of-mitosis": () => ({
    spec: buildBiologySpec({
      id: "bio-11-ex06-study-of-mitosis",
      badgeTitle: "Cell Division Scholar",
      badgeIcon: "🔬",
      whyItWorks: "Permanent acetocarmine slides arrest actively dividing meristematic & animal cells across every phase of karyokinesis.",
      keyTerms: [
        { term: "Metaphase Plate", definition: "Equatorial plane where maximally condensed chromosomes align via spindle fibres." },
        { term: "Anaphase", definition: "Centromere splitting and poleward migration of V-, J-, L-shaped sister chromatids." },
      ],
      expectedResult: "Prophase, Metaphase, Anaphase, and Telophase stages were identified in onion root tip and grasshopper slides.",
      conclusion: "Equational mitotic division preserves diploid chromosome number identically in daughter cells.",
      mcqs: [
        { id: "m1", question: "At which mitotic phase do sister chromatids separate and move toward opposite poles?", options: ["Prophase", "Metaphase", "Anaphase", "Telophase"], correctIndex: 2, explanation: "Centromeres split during Anaphase, pulling daughter chromatids toward opposite poles." },
        { id: "m2", question: "How does cytokinesis differ in plant cells vs animal cells?", options: ["Cell plate in plants; cleavage furrow in animals", "Cleavage furrow in plants; cell plate in animals", "Both form cell plates", "Neither divides cytoplasm"], correctIndex: 0, explanation: "Rigid plant cell walls require centrifugal cell plate formation, whereas animal cells pinch inward via a cleavage furrow." },
      ],
    }),
    visualType: "mitosis_slides",
    prepActionLabel: "Select Permanent Mitosis Slide",
    stainName: "Acetocarmine",
    stainColorHex: 0xbe123c,
    isPermanentSlideOnly: true,
    variants: [
      { id: "prophase", label: "Prophase", diagnosticNote: "Chromatin condenses into distinct chromosomes; nuclear envelope begins disintegrating.", keyStructures: ["Condensing Chromosomes", "Disappearing Nucleolus"], stainHex: "#be123c" },
      { id: "metaphase", label: "Metaphase", diagnosticNote: "Thickest chromosomes aligned cleanly along the equatorial metaphase plate.", keyStructures: ["Equatorial Plate", "Spindle Fibres", "Centromeres"], stainHex: "#9f1239" },
      { id: "anaphase", label: "Anaphase", diagnosticNote: "Sister chromatids pulled toward opposite poles assuming V, L, and J shapes.", keyStructures: ["Migrating Chromatids", "Shortening Spindle"], stainHex: "#881337" },
      { id: "telophase", label: "Telophase", diagnosticNote: "Two daughter nuclei reform at poles with a central cell plate (plant) or furrow (animal).", keyStructures: ["Daughter Nuclei", "Forming Cell Plate"], stainHex: "#be123c" },
    ],
  }),
  "bio-11-ex12-anatomy-stem-root": () => ({
    spec: buildBiologySpec({
      id: "bio-11-ex12-anatomy-stem-root",
      badgeTitle: "Plant Anatomist",
      badgeIcon: "🌱",
      whyItWorks: "Ultra-thin transverse sections stained in safranin highlight lignified xylem, sclerenchyma bundle caps, and vascular bundle symmetry.",
      keyTerms: [
        { term: "Conjoint Open Bundle", definition: "Xylem and phloem on same radius separated by fascicular cambium (dicot stem)." },
        { term: "Exarch Radial Root Xylem", definition: "Protoxylem oriented outward towards pericycle, alternating with phloem." },
      ],
      expectedResult: "Ringed open vascular bundles (dicot stem), scattered closed bundles (monocot stem), tetrarch exarch root (dicot), and polyarch root with wide pith (monocot) were confirmed.",
      conclusion: "Internal vascular arrangement reliably distinguishes monocot vs dicot stems and roots.",
      mcqs: [
        { id: "m1", question: "Scattered, closed vascular bundles without pith are diagnostic of:", options: ["Dicot stem", "Monocot stem", "Dicot root", "Monocot root"], correctIndex: 1, explanation: "Monocot stems (maize) have skull-shaped closed vascular bundles scattered in ground tissue." },
        { id: "m2", question: "In roots, protoxylem lies towards the periphery. This condition is called:", options: ["Endarch", "Exarch", "Mesarch", "Collateral"], correctIndex: 1, explanation: "Roots possess exarch radial xylem, whereas stems possess endarch xylem." },
      ],
    }),
    visualType: "stem_root_ts",
    prepActionLabel: "Cut Thin T.S. with Wet Razor",
    stainName: "Safranin Stain",
    stainColorHex: 0xe11d48,
    variants: [
      { id: "dicot-stem", label: "T.S. Dicot Stem (Sunflower)", diagnosticNote: "Wedge-shaped conjoint, collateral, open vascular bundles arranged in a ring around a central pith.", keyStructures: ["Multicellular Hair", "Vascular Ring", "Cambium Strip", "Endarch Xylem", "Pith"], stainHex: "#be123c" },
      { id: "monocot-stem", label: "T.S. Monocot Stem (Maize)", diagnosticNote: "Numerous closed skull-shaped vascular bundles scattered across ground tissue; no cambium or pith.", keyStructures: ["Sclerenchyma Hypodermis", "Scattered Closed Bundles", "Water Cavity"], stainHex: "#e11d48" },
      { id: "dicot-root", label: "T.S. Dicot Root (Gram/Bean)", diagnosticNote: "Radial vascular stele with 2–4 (tetrarch) exarch xylem arms and negligible pith.", keyStructures: ["Root Hairs", "Endodermis", "Tetrarch Exarch Xylem"], stainHex: "#9f1239" },
      { id: "monocot-root", label: "T.S. Monocot Root (Maize)", diagnosticNote: "Polyarch (>6) exarch xylem bundles surrounding a large well-developed central pith.", keyStructures: ["Polyarch Exarch Xylem", "Large Central Pith", "Casparian Endodermis"], stainHex: "#881337" },
    ],
  }),
  "bio-11-ex16-plasmolysis-epidermal-peel": () => ({
    spec: buildBiologySpec({
      id: "bio-11-ex16-plasmolysis-epidermal-peel",
      badgeTitle: "Osmotic Specialist",
      badgeIcon: "💧",
      whyItWorks: "Purple anthocyanin pigment inside Rhoeo leaf vacuoles makes protoplast shrinkage during hypertonic exosmosis unmistakable without external staining.",
      keyTerms: [
        { term: "Plasmolysis", definition: "Exosmotic withdrawal of protoplast away from rigid cellulose cell wall in hypertonic solution." },
        { term: "Deplasmolysis", definition: "Reversal to turgidity when a freshly plasmolyzed cell is returned to pure water." },
      ],
      expectedResult: "Increasing sucrose hypertonicity progressively shrank the purple protoplast from turgid (0%) to incipient (~35%) and evident plasmolysis (~85%).",
      conclusion: "Living plant cell membranes are semi-permeable and respond reversibly to external water potential.",
      mcqs: [
        { id: "m1", question: "Why is Rhoeo / Tradescantia lower epidermis preferred for studying plasmolysis?", options: ["It lacks cell walls", "Purple anthocyanin in vacuoles makes protoplast shrinkage clearly visible", "It has no stomata", "It never undergoes exosmosis"], correctIndex: 1, explanation: "Natural purple vacuolar sap gives sharp visual contrast against the colourless space inside the cell wall." },
        { id: "m2", question: "Plasmolysis occurs when a living plant cell is placed in a:", options: ["Hypotonic solution", "Isotonic solution", "Hypertonic solution", "Pure distilled water"], correctIndex: 2, explanation: "A hypertonic medium has lower water potential, drawing water out of the vacuole by exosmosis." },
      ],
    }),
    visualType: "plasmolysis",
    prepActionLabel: "Peel Purple Rhoeo Epidermis",
    stainName: "5% Hypertonic Sucrose",
    stainColorHex: 0x7e22ce,
    processControl: { label: "Hypertonic Sucrose Exposure (Plasmolysis)", unit: "%", min: 0, max: 100, defaultValue: 0 },
    variants: [
      { id: "turgid", label: "Control (Distilled Water)", diagnosticNote: "Purple protoplast pressed tightly against rigid cell wall (fully turgid).", keyStructures: ["Cell Wall", "Turgid Purple Vacuole"], stainHex: "#7e22ce" },
      { id: "hypertonic", label: "5% Sucrose (Plasmolyzed)", diagnosticNote: "Slide the Hypertonic slider to watch live exosmotic shrinkage of the purple protoplast.", keyStructures: ["Shrunken Protoplast", "Hypertonic Gap", "Rigid Cell Wall"], stainHex: "#581c87" },
    ],
  }),
  "bio-11-ex18-stomata-distribution": () => ({
    spec: buildBiologySpec({
      id: "bio-11-ex18-stomata-distribution",
      badgeTitle: "Stomatal Microscopist",
      badgeIcon: "🍃",
      whyItWorks: "Safranin highlights guard cells and subsidiary epidermal pavement cells, enabling direct counts to compute Stomatal Index I = [S/(E+S)]×100.",
      keyTerms: [
        { term: "Stomatal Index (I)", definition: "Percentage of stomata relative to total epidermal + stomatal cells per field." },
        { term: "Guard Cells", definition: "Chloroplast-containing bean-shaped (dicot) or dumbbell-shaped (monocot) cells regulating stomatal pore." },
      ],
      expectedResult: "Dicot lower epidermis showed far higher stomatal frequency (~11/field) than upper epidermis (~2/field), while monocot leaves showed balanced dumbbell stomata.",
      conclusion: "Hypostomatic dicot leaves conserve water by concentrating stomata on the cooler shaded abaxial face.",
      mcqs: [
        { id: "m1", question: "What shape are the guard cells in monocot grass leaves?", options: ["Kidney/bean-shaped", "Dumbbell-shaped", "Star-shaped", "Rectangular"], correctIndex: 1, explanation: "Poaceae/monocot grasses feature characteristic dumbbell-shaped guard cells." },
        { id: "m2", question: "Formula for Stomatal Index (I) is:", options: ["[S / E] × 100", "[S / (E + S)] × 100", "[E / S] × 100", "(S + E) / 100"], correctIndex: 1, explanation: "Stomatal Index I = [S / (E + S)] × 100." },
      ],
    }),
    visualType: "stomata",
    prepActionLabel: "Peel Leaf Epidermis",
    stainName: "Safranin Stain",
    stainColorHex: 0xe11d48,
    processControl: { label: "Light-Induced Stomatal Pore Opening", unit: "%", min: 0, max: 100, defaultValue: 65 },
    variants: [
      { id: "dicot-lower", label: "Dicot Lower Epidermis", diagnosticNote: "High density of kidney-shaped guard-cell stomata (abaxial surface).", keyStructures: ["Kidney Guard Cells", "Open Stomatal Pore", "Epidermal Cells"], stainHex: "#15803d" },
      { id: "dicot-upper", label: "Dicot Upper Epidermis", diagnosticNote: "Very few stomata on adaxial surface exposed to direct sunlight.", keyStructures: ["Pavement Cells", "Sparse Stomata"], stainHex: "#16a34a" },
      { id: "monocot-leaf", label: "Monocot Leaf (Grass/Lily)", diagnosticNote: "Parallel rows of dumbbell-shaped guard cells evenly distributed on both faces.", keyStructures: ["Dumbbell Guard Cells", "Parallel Epidermal Rows"], stainHex: "#0d9488" },
    ],
  }),
};

const PHYSIOLOGY_11: Record<string, () => PlantPhysiologyConfig> = {
  "bio-11-ex15-potato-osmometer": () => ({
    spec: buildBiologySpec({
      id: "bio-11-ex15-potato-osmometer",
      badgeTitle: "Osmosis Experimenter",
      badgeIcon: "🥔",
      whyItWorks: "Living parenchyma membranes in a peeled potato tuber allow solvent water molecules to diffuse inward toward concentrated sucrose while retaining sugar solute.",
      keyTerms: [
        { term: "Endosmosis", definition: "Inward diffusion of water across a semi-permeable membrane into a hypertonic solution." },
        { term: "Water Potential (Ψw)", definition: "Chemical potential of water; pure water has maximum Ψw = 0 MPa." },
      ],
      expectedResult: "The sucrose level inside the fresh potato cavity rose significantly above the initial pin mark, while the boiled control showed zero rise.",
      conclusion: "Osmosis requires both a water-potential gradient and an intact living semi-permeable membrane.",
      mcqs: [
        { id: "m1", question: "Water moves into the potato cavity containing 20% sucrose by:", options: ["Exosmosis", "Endosmosis", "Active transport", "Transpiration"], correctIndex: 1, explanation: "Water moves from pure water (higher Ψw) into concentrated sucrose (lower Ψw) by endosmosis." },
        { id: "m2", question: "Why does a boiled potato fail to act as an osmometer?", options: ["Starch disappears", "Heat kills cell membranes destroying semi-permeability", "Sucrose evaporates", "Skin blocks water"], correctIndex: 1, explanation: "Boiling denatures plasma membranes so they become freely permeable/dead." },
      ],
    }),
    kind: "potato_osmometer",
    stepLabels: ["Peel & Scoop Potato Cavity", "Fill 20% Sucrose Solution", "Insert Initial Pin & Immerse in Water", "Measure Final Meniscus Rise"],
    controlParamLabel: "Sucrose Concentration",
    controlParamUnit: "%",
    controlMin: 5,
    controlMax: 35,
    controlDefault: 20,
    variantOptions: [
      { id: "fresh", label: "Fresh Living Potato", note: "Intact living semi-permeable membranes." },
      { id: "boiled", label: "Boiled Potato (Control)", note: "Dead membranes — tests semi-permeability requirement." },
    ],
  }),
  "bio-11-ex17-imbibition-raisins": () => ({
    spec: buildBiologySpec({
      id: "bio-11-ex17-imbibition-raisins",
      badgeTitle: "Imbibition Analyst",
      badgeIcon: "🍇",
      whyItWorks: "Dry raisins and seed coats contain hydrophilic colloids that adsorb water without forming a solution, dramatically increasing mass and volume.",
      keyTerms: [
        { term: "Imbibition", definition: "Special surface adsorption of water by hydrophilic solid colloids (proteins, starch, cellulose)." },
      ],
      expectedResult: "Soaked raisins increased significantly in mass (W₂ > W₁), confirming positive percentage imbibition.",
      conclusion: "Imbibition is the vital first step of seed hydration and germination.",
      mcqs: [
        { id: "m1", question: "Formula for percentage water imbibed by raisins is:", options: ["[(W₂ − W₁) / W₁] × 100", "[(W₁ − W₂) / W₂] × 100", "(W₁ / W₂) × 100", "W₂ − W₁"], correctIndex: 0, explanation: "Percentage imbibition = [(Final mass W₂ − Initial dry mass W₁) / W₁] × 100." },
      ],
    }),
    kind: "imbibition_raisins",
    stepLabels: ["Weigh Dry Raisins (W₁)", "Immerse in Distilled Water", "Wait & Observe 3D Swelling", "Blot Surface & Re-weigh (W₂)"],
    controlParamLabel: "Water Temperature",
    controlParamUnit: "°C",
    controlMin: 15,
    controlMax: 45,
    controlDefault: 28,
  }),
  "bio-11-ex19-rate-of-transpiration": () => ({
    spec: buildBiologySpec({
      id: "bio-11-ex19-rate-of-transpiration",
      badgeTitle: "Transpiration Investigator",
      badgeIcon: "🍃",
      whyItWorks: "Anhydrous blue CoCl₂ paper hydrates rapidly to pink CoCl₂·6H₂O upon contacting transpired water vapour emerging from stomata.",
      keyTerms: [
        { term: "Cobalt Chloride Paper", definition: "Moisture indicator turning from bright blue (anhydrous) to pink (hydrated)." },
      ],
      expectedResult: "The CoCl₂ strip clipped to the lower leaf surface turned pink much faster than the upper-surface strip.",
      conclusion: "In dorsiventral dicot leaves, transpirational water loss is significantly higher from the lower (abaxial) surface due to greater stomatal density.",
      mcqs: [
        { id: "m1", question: "What colour change occurs in dry cobalt chloride paper upon absorbing transpired moisture?", options: ["Pink to blue", "Blue to pink", "Green to red", "Yellow to violet"], correctIndex: 1, explanation: "Dry blue CoCl₂ hydrates to pink CoCl₂·6H₂O." },
      ],
    }),
    kind: "transpiration_cocl2",
    stepLabels: ["Dry Blue CoCl₂ Strips", "Clip Strips on Upper & Lower Leaf", "Start Transpiration Timer", "Compare Blue → Pink Times"],
    controlParamLabel: "Ambient Sunlight Intensity",
    controlParamUnit: "%",
    controlMin: 20,
    controlMax: 100,
    controlDefault: 75,
  }),
  "bio-11-ex23-paper-chromatography": () => ({
    spec: buildBiologySpec({
      id: "bio-11-ex23-paper-chromatography",
      badgeTitle: "Chromatography Master",
      badgeIcon: "🎨",
      whyItWorks: "Ascending petroleum ether–acetone mobile phase carries pigments up cellulose paper at rates determined by molecular polarity and solubility.",
      keyTerms: [
        { term: "Rf Value", definition: "Ratio of distance travelled by pigment band to distance travelled by solvent front." },
        { term: "Carotene", definition: "Most non-polar orange-yellow accessory pigment migrating highest (Rf ≈ 0.95)." },
      ],
      expectedResult: "Four distinct chloroplast pigment bands separated vertically: Carotene (orange) > Xanthophyll (yellow) > Chlorophyll a (blue-green) > Chlorophyll b (yellow-green).",
      conclusion: "Green leaves contain multiple photosynthetic pigments absorbing complementary wavelengths of light.",
      mcqs: [
        { id: "m1", question: "Which pigment forms the topmost orange-yellow band on the chromatogram?", options: ["Chlorophyll b", "Chlorophyll a", "Xanthophyll", "Carotene"], correctIndex: 3, explanation: "Carotene is purely non-polar and travels farthest with petroleum ether." },
        { id: "m2", question: "What colour band corresponds to Chlorophyll a?", options: ["Blue-green", "Yellow-green", "Orange", "Bright yellow"], correctIndex: 0, explanation: "Chlorophyll a appears blue-green, whereas Chlorophyll b appears yellow-green." },
      ],
    }),
    kind: "chromatography_pigments",
    stepLabels: ["Grind Spinach Leaves in Acetone", "Spot Concentrated Extract on Strip", "Suspend Strip Above Solvent in Jar", "Measure 4 Pigment Bands & Rf"],
    controlParamLabel: "Extract Loading Drops",
    controlParamUnit: "drops",
    controlMin: 3,
    controlMax: 12,
    controlDefault: 8,
  }),
  "bio-11-ex24-rate-of-respiration": () => ({
    spec: buildBiologySpec({
      id: "bio-11-ex24-rate-of-respiration",
      badgeTitle: "Respirometry Scientist",
      badgeIcon: "🌱",
      whyItWorks: "KOH removes evolved CO₂ so net gas pressure drop inside the sealed flask equals O₂ consumed by aerobic respiration.",
      keyTerms: [
        { term: "KOH Absorption", definition: "2KOH + CO₂ → K₂CO₃ + H₂O removes respiratory CO₂ to reveal O₂ uptake." },
      ],
      expectedResult: "Coloured water rose steadily in the delivery tube attached to germinating seeds, whereas boiled seeds showed zero rise.",
      conclusion: "Actively germinating seeds respire aerobically, consuming oxygen and evolving carbon dioxide.",
      mcqs: [
        { id: "m1", question: "Why does coloured water rise in the bent tube during the seed respiration experiment?", options: ["Seeds produce O₂", "KOH absorbs evolved CO₂ creating a partial vacuum as O₂ is consumed", "Water evaporates", "Gravity pulls water up"], correctIndex: 1, explanation: "O₂ uptake plus CO₂ absorption by KOH lowers internal flask pressure." },
      ],
    }),
    kind: "respiration_seeds",
    stepLabels: ["Place Moist Germinating Seeds", "Suspend 20% KOH Tube Inside", "Seal Airtight Cork & Dip Tube", "Measure Coloured Water Rise"],
    controlParamLabel: "Number of Germinating Seeds",
    controlParamUnit: "seeds",
    controlMin: 10,
    controlMax: 50,
    controlDefault: 25,
    variantOptions: [
      { id: "germinating", label: "Living Germinating Seeds", note: "Actively respiring embryonic tissues." },
      { id: "boiled", label: "Boiled Seeds (Control)", note: "Non-respiring control showing zero vacuum rise." },
    ],
  }),
  "bio-11-ex25-physiological-setups": () => ({
    spec: buildBiologySpec({
      id: "bio-11-ex25-physiological-setups",
      badgeTitle: "Plant Physiologist",
      badgeIcon: "☀️",
      whyItWorks: "Each classic NCERT physiological demonstration isolates a distinct plant response (fermentation, auxin phototropism, apical dominance, cohesion-tension suction).",
      keyTerms: [
        { term: "Phototropism", definition: "Auxin-driven stem bending toward unilateral light source." },
        { term: "Apical Dominance", definition: "Suppression of lateral axillary buds by auxin produced at the shoot apex." },
      ],
      expectedResult: "All four NCERT physiological setups demonstrated predictable responses consistent with plant hormone and water-transport theory.",
      conclusion: "Controlled experimental setups isolate individual physiological pathways cleanly.",
      mcqs: [
        { id: "m1", question: "Which plant hormone causes phototropic bending and apical dominance?", options: ["Auxin (IAA)", "Abscisic acid", "Ethylene", "Cytokinin"], correctIndex: 0, explanation: "Auxin accumulates on the shaded stem side causing bending, and suppresses lateral buds from the apex." },
      ],
    }),
    kind: "classical_four_setups",
    stepLabels: ["Select Classical Setup (A–D)", "Inspect Apparatus & Control", "Run Physiological Response", "Record Scientific Comment"],
    controlParamLabel: "Stimulus Duration",
    controlParamUnit: "hrs",
    controlMin: 1,
    controlMax: 24,
    controlDefault: 12,
    variantOptions: [
      { id: "anaerobic", label: "A. Anaerobic Respiration", note: "CO₂ evolution without O₂." },
      { id: "phototropism", label: "B. Phototropism", note: "Stem curvature toward unilateral light." },
      { id: "apical", label: "C. Apical Dominance", note: "Lateral bud outgrowth after decapitation." },
      { id: "suction", label: "D. Transpiration Pull", note: "Leafy shoot lifting mercury column." },
    ],
  }),
};

const BIOCHEM_11: Record<string, () => BiochemistryLabConfig> = {
  "bio-11-ex20-carbohydrates-test": () => ({
    spec: buildBiologySpec({
      id: "bio-11-ex20-carbohydrates-test",
      badgeTitle: "Carbohydrate Analyst",
      badgeIcon: "🧪",
      whyItWorks: "Free aldehyde/ketone groups reduce Cu²⁺ to brick-red Cu₂O in Benedict's reagent; helical amylose traps I₃⁻ forming blue-black starch complex.",
      keyTerms: [
        { term: "Reducing Sugar", definition: "Monosaccharides/disaccharides with free aldehyde/ketone group (e.g., glucose) reducing Cu²⁺." },
        { term: "Acid Hydrolysis", definition: "Boiling non-reducing sucrose with dil. HCl splits it into reducing glucose + fructose." },
      ],
      expectedResult: "Glucose yielded brick-red Cu₂O precipitate, hydrolyzed sucrose reduced Benedict's, and potato starch turned deep blue-black with iodine.",
      conclusion: "Benedict's and Iodine tests cleanly differentiate reducing sugars, non-reducing sucrose, and starch.",
      mcqs: [
        { id: "m1", question: "Which colour precipitate confirms high reducing sugar concentration in Benedict's test?", options: ["Violet", "Brick red", "Blue-black", "White ring"], correctIndex: 1, explanation: "Cu₂O precipitates as brick-red solid at high reducing sugar levels." },
      ],
    }),
    reagentName: "Benedict's / Iodine Reagent",
    reagentColorHex: 0x0284c7,
    hasWaterBath: true,
    bathTemperatures: [37, 80, 100],
    tubes: [
      { id: "glucose", label: "Glucose / Banana Extract", initialColorHex: 0x38bdf8, reactedColorHex: 0xdc2626, requiresHeat: true, effect: "brick_red_ppt", expectedObservation: "Blue solution shifts green → yellow → brick-red Cu₂O precipitate on boiling.", diagnosis: "Reducing Sugar Present (+)" },
      { id: "sucrose", label: "Sucrose (Un-hydrolyzed)", initialColorHex: 0x38bdf8, reactedColorHex: 0x2563eb, requiresHeat: true, effect: "color_change", expectedObservation: "Remains clear blue without HCl hydrolysis (non-reducing disaccharide).", diagnosis: "Non-Reducing Sugar (Needs HCl)" },
      { id: "starch", label: "Potato Starch Extract", initialColorHex: 0xf8fafc, reactedColorHex: 0x1e1b4b, requiresHeat: false, effect: "color_change", expectedObservation: "Instant deep blue-black complex formed with Lugol's iodine.", diagnosis: "Starch Present (+)" },
      { id: "water", label: "Distilled Water (Control)", initialColorHex: 0x38bdf8, reactedColorHex: 0x38bdf8, requiresHeat: true, effect: "color_change", expectedObservation: "Remains unchanged clear blue.", diagnosis: "Carbohydrates Absent (−)" },
    ],
  }),
  "bio-11-ex21-proteins-test": () => ({
    spec: buildBiologySpec({
      id: "bio-11-ex21-proteins-test",
      badgeTitle: "Protein Biochemist",
      badgeIcon: "🥚",
      whyItWorks: "Alkaline Cu²⁺ complexes with ≥2 peptide bonds forming violet Biuret chelate; conc. HNO₃ nitrates aromatic rings forming yellow xanthoproteic products.",
      keyTerms: [{ term: "Biuret Complex", definition: "Violet-purple coordination complex between Cu²⁺ and peptide nitrogen atoms in strong alkali." }],
      expectedResult: "Egg albumin and milk developed intense violet colour in Biuret test while distilled water stayed pale blue.",
      conclusion: "Biuret test reliably confirms peptide-bonded proteins in biological extracts.",
      mcqs: [
        { id: "m1", question: "Positive Biuret test for proteins produces which characteristic colour?", options: ["Brick red", "Violet / Purple", "Blue-black", "Emerald green"], correctIndex: 1, explanation: "Peptide bonds form a violet/purple chelate with Cu²⁺ in alkaline NaOH." },
      ],
    }),
    reagentName: "Biuret (NaOH + 1% CuSO₄)",
    reagentColorHex: 0x3b82f6,
    tubes: [
      { id: "albumin", label: "Egg Albumin Solution", initialColorHex: 0xfef9c3, reactedColorHex: 0x7c3aed, effect: "color_change", expectedObservation: "Distinct violet/purple colour develops immediately on mixing.", diagnosis: "Proteins Present (+)" },
      { id: "milk", label: "Milk Sample", initialColorHex: 0xf8fafc, reactedColorHex: 0x8b5cf6, effect: "color_change", expectedObservation: "Milky violet-purple complex confirms casein & whey proteins.", diagnosis: "Proteins Present (+)" },
      { id: "gram", label: "Crushed Gram Extract", initialColorHex: 0xfef3c7, reactedColorHex: 0x6d28d9, effect: "color_change", expectedObservation: "Violet Biuret colour confirms plant storage proteins.", diagnosis: "Plant Proteins Present (+)" },
      { id: "ctrl", label: "Distilled Water (Control)", initialColorHex: 0xe0f2fe, reactedColorHex: 0x60a5fa, effect: "color_change", expectedObservation: "Remains pale blue of unreacted CuSO₄.", diagnosis: "Proteins Absent (−)" },
    ],
  }),
  "bio-11-ex22-fats-lipids-test": () => ({
    spec: buildBiologySpec({
      id: "bio-11-ex22-fats-lipids-test",
      badgeTitle: "Lipid Analyst",
      badgeIcon: "🫒",
      whyItWorks: "Hydrophobic lipophilic Sudan III dye partitions exclusively into non-polar lipid droplets, colouring the upper oil phase bright crimson.",
      keyTerms: [{ term: "Sudan III Dye", definition: "Fat-soluble diazo dye staining triglycerides bright red." }],
      expectedResult: "Groundnut oil and ghee formed a bright crimson upper lipid layer with Sudan III and permanent translucent grease spots on filter paper.",
      conclusion: "Sudan III and grease-spot tests specifically confirm non-polar fats/lipids.",
      mcqs: [
        { id: "m1", question: "Which dye specifically stains fat/oil droplets bright red?", options: ["Iodine", "Sudan III", "Methylene blue", "Biuret"], correctIndex: 1, explanation: "Sudan III is a lipophilic stain that dissolves selectively into lipids." },
      ],
    }),
    reagentName: "Sudan III Dye",
    reagentColorHex: 0xdc2626,
    tubes: [
      { id: "oil", label: "Groundnut Oil + Water", initialColorHex: 0xfde047, reactedColorHex: 0xdc2626, effect: "color_change", expectedObservation: "Distinct bright crimson red lipid droplets/layer float on top.", diagnosis: "Fats / Lipids Present (+)" },
      { id: "ghee", label: "Melted Ghee Sample", initialColorHex: 0xfef08a, reactedColorHex: 0xb91c1c, effect: "color_change", expectedObservation: "Intense crimson red staining confirms animal triglycerides.", diagnosis: "Animal Fats Present (+)" },
      { id: "water", label: "Distilled Water (Control)", initialColorHex: 0xe0f2fe, reactedColorHex: 0xfecaca, effect: "color_change", expectedObservation: "No separate stained red lipid droplets form.", diagnosis: "Fats Absent (−)" },
    ],
  }),
  "bio-11-ex26-salivary-amylase-action": () => ({
    spec: buildBiologySpec({
      id: "bio-11-ex26-salivary-amylase-action",
      badgeTitle: "Enzyme Kinetics Lab",
      badgeIcon: "🧬",
      whyItWorks: "Salivary amylase hydrolyzes α-1,4 bonds in starch into maltose at 37°C until iodine stays yellow-brown (achromic point).",
      keyTerms: [{ term: "Achromic Point", definition: "Time when starch is completely hydrolyzed so iodine no longer turns blue-black." }],
      expectedResult: "Starch + salivary amylase reached the achromic point in ~8–10 minutes at 37°C, while the water control stayed blue-black.",
      conclusion: "Salivary amylase enzymatically digests starch into reducing maltose.",
      mcqs: [
        { id: "m1", question: "What does reaching the achromic point with iodine prove?", options: ["Starch increased", "All starch has been digested into maltose", "Enzyme denatured", "pH became 2"], correctIndex: 1, explanation: "Absence of blue-black iodine colour confirms complete starch hydrolysis." },
      ],
    }),
    reagentName: "Salivary Amylase + 1% NaCl",
    reagentColorHex: 0xfef9c3,
    hasWaterBath: true,
    bathTemperatures: [37],
    hasIodineTile: true,
    tubes: [
      { id: "exp", label: "Starch + Salivary Amylase (37°C)", initialColorHex: 0xf8fafc, reactedColorHex: 0xfef08a, effect: "achromic_tile", achromicMinutes: 8, expectedObservation: "Iodine tile shifts blue-black → violet → yellow-brown (achromic point at 8 min).", diagnosis: "Complete Starch Digestion ✓" },
      { id: "ctrl", label: "Starch + Water (Control)", initialColorHex: 0xf8fafc, reactedColorHex: 0x312e81, effect: "achromic_tile", achromicMinutes: 0, expectedObservation: "Remains intense blue-black across all time points.", diagnosis: "No Digestion (Control)" },
    ],
  }),
  "bio-11-ex27-amylase-temperature": () => ({
    spec: buildBiologySpec({
      id: "bio-11-ex27-amylase-temperature",
      badgeTitle: "Thermal Kinetics Analyst",
      badgeIcon: "🌡️",
      whyItWorks: "Enzymes exhibit an optimum thermal window (~37°C); cold slows molecular collisions while 70°C denatures protein tertiary structure.",
      keyTerms: [{ term: "Thermal Denaturation", definition: "Irreversible unfolding of enzyme active site at high heat (70°C)." }],
      expectedResult: "37°C reached the achromic point rapidly (~8 min), whereas 5°C and 70°C stayed blue-black.",
      conclusion: "Human salivary amylase functions optimally near body temperature (37°C).",
      mcqs: [
        { id: "m1", question: "At which temperature is salivary amylase activity fastest?", options: ["5°C", "37°C", "70°C", "100°C"], correctIndex: 1, explanation: "37°C matches human physiological body temperature." },
      ],
    }),
    reagentName: "Salivary Amylase + Starch",
    reagentColorHex: 0xfef9c3,
    hasWaterBath: true,
    bathTemperatures: [5, 37, 70],
    hasIodineTile: true,
    tubes: [
      { id: "t5", label: "5°C Ice Bath", initialColorHex: 0xbae6fd, reactedColorHex: 0x312e81, effect: "achromic_tile", achromicMinutes: 0, expectedObservation: "Very slow kinetics — remains blue-black throughout 16 min.", diagnosis: "Enzyme Inactive (Cold)" },
      { id: "t37", label: "37°C Optimum Bath", initialColorHex: 0xfef9c3, reactedColorHex: 0xfacc15, effect: "achromic_tile", achromicMinutes: 8, expectedObservation: "Rapid starch hydrolysis reaching achromic point at 8 min!", diagnosis: "Optimum Activity (37°C) ✓" },
      { id: "t70", label: "70°C Hot Bath", initialColorHex: 0xfecaca, reactedColorHex: 0x312e81, effect: "achromic_tile", achromicMinutes: 0, expectedObservation: "Remains dark blue-black — enzyme irreversibly denatured.", diagnosis: "Enzyme Denatured (70°C)" },
    ],
  }),
  "bio-11-ex28-amylase-ph": () => ({
    spec: buildBiologySpec({
      id: "bio-11-ex28-amylase-ph",
      badgeTitle: "pH Enzyme Analyst",
      badgeIcon: "⚖️",
      whyItWorks: "Ionic side chains in the amylase active site require near-neutral pH (~6.8) to bind and cleave starch substrates.",
      keyTerms: [{ term: "Optimum pH", definition: "Specific hydrogen-ion concentration (~pH 6.8) yielding maximal salivary amylase catalysis." }],
      expectedResult: "pH 6.8 reached achromic point cleanly (~8 min); acidic pH 5.0 and alkaline pH 8.0 strongly inhibited digestion.",
      conclusion: "Salivary amylase requires near-neutral pH (~6.8) matching human saliva.",
      mcqs: [
        { id: "m1", question: "Optimum pH for human salivary amylase activity is approximately:", options: ["pH 2.0", "pH 6.8", "pH 9.5", "pH 12.0"], correctIndex: 1, explanation: "Slightly acidic/neutral pH 6.8 in the oral cavity is optimal for ptyalin." },
      ],
    }),
    reagentName: "Salivary Amylase + Buffer",
    reagentColorHex: 0xfef9c3,
    hasWaterBath: true,
    bathTemperatures: [37],
    hasIodineTile: true,
    tubes: [
      { id: "ph5", label: "Acidic Buffer (pH 5.0)", initialColorHex: 0xfecaca, reactedColorHex: 0x312e81, effect: "achromic_tile", achromicMinutes: 0, expectedObservation: "Stays blue-black — acidic pH inhibits active site.", diagnosis: "Inhibited (Too Acidic)" },
      { id: "ph68", label: "Neutral Buffer (pH 6.8)", initialColorHex: 0xd1fae5, reactedColorHex: 0xfacc15, effect: "achromic_tile", achromicMinutes: 8, expectedObservation: "Reaches yellow-brown achromic point at 8 min!", diagnosis: "Optimum Activity (pH 6.8) ✓" },
      { id: "ph8", label: "Alkaline Buffer (pH 8.0)", initialColorHex: 0xddd6fe, reactedColorHex: 0x312e81, effect: "achromic_tile", achromicMinutes: 0, expectedObservation: "Stays dark purple/blue-black — alkaline pH slows catalysis.", diagnosis: "Inhibited (Too Alkaline)" },
    ],
  }),
  "bio-11-ex29-urea-in-urine": () => ({
    spec: buildBiologySpec({
      id: "bio-11-ex29-urea-in-urine",
      badgeTitle: "Clinical Urinalysis I",
      badgeIcon: "🩺",
      whyItWorks: "Urease converts urea into alkaline ammonium carbonate turning phenol red pink, while alkaline NaOBr liberates brisk N₂ gas effervescence.",
      keyTerms: [{ term: "Ureotelism", definition: "Excretion of nitrogenous waste primarily as water-soluble urea (~25–30 g/day in humans)." }],
      expectedResult: "Urine sample shifted phenol red yellow → pink with urease and produced brisk N₂ gas bubbles with sodium hypobromite.",
      conclusion: "Urea is a normal major nitrogenous constituent of human urine.",
      mcqs: [
        { id: "m1", question: "Which indicator turns pink when urease hydrolyzes urea into ammonium carbonate?", options: ["Phenol red", "Iodine", "Sudan III", "Methylene blue"], correctIndex: 0, explanation: "Phenol red shifts from yellow/orange to bright pink-magenta in alkaline ammonium carbonate." },
      ],
    }),
    reagentName: "Urease / NaOBr Reagent",
    reagentColorHex: 0xf59e0b,
    tubes: [
      { id: "urease", label: "Urine + Urease + Phenol Red", initialColorHex: 0xfde047, reactedColorHex: 0xec4899, effect: "color_change", expectedObservation: "Yellow solution turns bright pink/magenta due to alkaline (NH₄)₂CO₃.", diagnosis: "Urea Present (+) [Urease]" },
      { id: "naobr", label: "Urine + Sodium Hypobromite", initialColorHex: 0xfef08a, reactedColorHex: 0xfde68a, effect: "bubbles_n2", expectedObservation: "Brisk effervescence of colourless nitrogen gas (N₂) rises immediately.", diagnosis: "Urea Present (+) [Hypobromite]" },
      { id: "water", label: "Distilled Water (Control)", initialColorHex: 0xe0f2fe, reactedColorHex: 0xe0f2fe, effect: "color_change", expectedObservation: "No colour change and zero effervescence.", diagnosis: "Urea Absent (−)" },
    ],
  }),
  "bio-11-ex30-sugar-in-urine": () => ({
    spec: buildBiologySpec({
      id: "bio-11-ex30-sugar-in-urine",
      badgeTitle: "Glycosuria Diagnostician",
      badgeIcon: "🩺",
      whyItWorks: "Pathological glucose in urine reduces blue Cu²⁺ in boiling Benedict's reagent to green, yellow, orange, or brick-red Cu₂O proportional to concentration.",
      keyTerms: [{ term: "Glycosuria", definition: "Presence of detectable glucose in urine, typically indicative of Diabetes mellitus." }],
      expectedResult: "Diabetic urine sample yielded brick-red Cu₂O precipitate on heating; normal healthy urine stayed blue.",
      conclusion: "Benedict's reagent provides reliable semi-quantitative screening for urinary glucose.",
      mcqs: [
        { id: "m1", question: "Presence of glucose in human urine is clinically termed:", options: ["Albuminuria", "Glycosuria", "Uremia", "Ketosis"], correctIndex: 1, explanation: "Glycosuria occurs when blood glucose exceeds renal reabsorption threshold (~180 mg/dL)." },
      ],
    }),
    reagentName: "Benedict's Reagent",
    reagentColorHex: 0x0284c7,
    hasWaterBath: true,
    bathTemperatures: [100],
    tubes: [
      { id: "diabetic", label: "Diabetic Urine Sample", initialColorHex: 0x38bdf8, reactedColorHex: 0xdc2626, requiresHeat: true, effect: "brick_red_ppt", expectedObservation: "Turns green → yellow → brick-red Cu₂O precipitate on boiling (~2% glucose).", diagnosis: "Glycosuria Positive (+)" },
      { id: "mild", label: "Borderline Urine (~0.5%)", initialColorHex: 0x38bdf8, reactedColorHex: 0x16a34a, requiresHeat: true, effect: "color_change", expectedObservation: "Turns cloudy green precipitate indicating trace glucose (~0.5%).", diagnosis: "Mild Glycosuria (+)" },
      { id: "normal", label: "Normal Healthy Urine", initialColorHex: 0x38bdf8, reactedColorHex: 0x2563eb, requiresHeat: true, effect: "color_change", expectedObservation: "Remains clear blue with no precipitate.", diagnosis: "Sugar Absent (Normal)" },
    ],
  }),
  "bio-11-ex31-albumin-in-urine": () => ({
    spec: buildBiologySpec({
      id: "bio-11-ex31-albumin-in-urine",
      badgeTitle: "Renal Protein Analyst",
      badgeIcon: "🩺",
      whyItWorks: "Concentrated nitric acid denatures and precipitates serum albumin precisely at the liquid junction as a sharp white ring (Heller's test).",
      keyTerms: [{ term: "Albuminuria", definition: "Abnormal leakage of plasma albumin into urine caused by glomerular injury/nephritis." }],
      expectedResult: "Pathological sample formed a distinct white coagulated protein ring at the HNO₃–urine interface; normal urine formed no ring.",
      conclusion: "Heller's nitric acid ring test specifically detects pathological urinary albumin.",
      mcqs: [
        { id: "m1", question: "A sharp white ring at the junction of urine and conc. HNO₃ indicates:", options: ["Glucose", "Albumin (Protein)", "Bile salts", "Urea"], correctIndex: 1, explanation: "Heller's test precipitates denatured albumin as a white junction ring." },
      ],
    }),
    reagentName: "Conc. HNO₃ (Heller's Test)",
    reagentColorHex: 0xfef08a,
    tubes: [
      { id: "alb-pos", label: "Albumin-Positive Urine", initialColorHex: 0xfef9c3, reactedColorHex: 0xfef08a, effect: "white_ring", expectedObservation: "Sharp opaque white coagulated protein ring forms immediately at the acid-urine interface.", diagnosis: "Albuminuria Positive (+)" },
      { id: "normal", label: "Normal Healthy Urine", initialColorHex: 0xfef9c3, reactedColorHex: 0xfef9c3, effect: "color_change", expectedObservation: "Clear junction with zero white protein ring.", diagnosis: "Albumin Absent (Normal)" },
    ],
  }),
  "bio-11-ex32-bile-salts-in-urine": () => ({
    spec: buildBiologySpec({
      id: "bio-11-ex32-bile-salts-in-urine",
      badgeTitle: "Clinical Jaundice Analyst",
      badgeIcon: "🩺",
      whyItWorks: "Bile salts act as amphipathic surfactants lowering urine surface tension so fine flowers of sulphur sink to the bottom (Hay's test).",
      keyTerms: [{ term: "Hay's Sulphur Test", definition: "Surface-tension assay where sulphur powder sinks in bile-salt-containing urine but floats on normal urine." }],
      expectedResult: "Sulphur powder sank cleanly to the bottom of the jaundiced urine tube while floating atop normal urine and distilled water.",
      conclusion: "Lowered surface tension confirms presence of bile salts in obstructive jaundice urine.",
      mcqs: [
        { id: "m1", question: "In Hay's test, why does sulphur powder sink in urine containing bile salts?", options: ["Sulphur dissolves chemically", "Bile salts lower the surface tension of urine", "Urine becomes denser", "Gravity increases"], correctIndex: 1, explanation: "Bile salts act as detergents reducing surface tension below the level needed to support sulphur particles." },
      ],
    }),
    reagentName: "Flowers of Sulphur (Hay's Test)",
    reagentColorHex: 0xfacc15,
    tubes: [
      { id: "jaundice", label: "Jaundice Urine (Bile Salts+)", initialColorHex: 0xd97706, reactedColorHex: 0xb45309, effect: "sinking_sulphur", expectedObservation: "Sprinkled yellow sulphur powder sinks straight to the bottom of the test tube!", diagnosis: "Bile Salts Present (+)" },
      { id: "normal", label: "Normal Urine / Water Control", initialColorHex: 0xfef08a, reactedColorHex: 0xfef08a, effect: "sinking_sulphur", expectedObservation: "Yellow sulphur powder remains floating steadily on the liquid surface.", diagnosis: "Bile Salts Absent (Normal)" },
    ],
  }),
};

const BOTANY_11: Record<string, () => BotanyDissectionConfig> = {
  "bio-11-ex02-bacteria-fungi-plants": () => ({
    spec: buildBiologySpec({
      id: "bio-11-ex02-bacteria-fungi-plants",
      badgeTitle: "Plant Kingdom Taxonomist",
      badgeIcon: "🍄",
      whyItWorks: "Comparing thallus organization, spore structures, vascular tissues, and seeds traces evolutionary progression across bacteria, fungi, algae, bryophytes, pteridophytes, gymnosperms, and angiosperms.",
      keyTerms: [
        { term: "Thallus", definition: "Plant body not differentiated into true roots, stems, and leaves (Algae, Fungi, Liverworts)." },
        { term: "Alternation of Generations", definition: "Cycle between haploid gametophyte and diploid sporophyte phases." },
      ],
      expectedResult: "All representative organisms from Monera through Angiosperms were identified with systematic diagnostic features.",
      conclusion: "Progressive vascularization, cuticle development, and seed protection characterize land plant evolution.",
      mcqs: [
        { id: "m1", question: "Which organism represents a symbiotic mutualistic association between an alga and a fungus?", options: ["Rhizopus", "Spirogyra", "Lichen", "Dryopteris"], correctIndex: 2, explanation: "Lichens combine a photosynthetic phycobiont (alga/cyanobacterium) with a fungal mycobiont." },
      ],
    }),
    kind: "plant_groups_diversity",
    actionLabels: ["Inspect External Thallus/Body", "Examine Reproductive Structures", "Check Vascular / Seed Features", "Verify Taxonomic Placement"],
    specimens: [
      { id: "spirogyra", label: "Spirogyra (Alga)", scientificName: "Spirogyra sp.", taxonomy: "Plantae → Chlorophyceae", petalColorHex: 0x16a34a, diagnosticPoints: ["Unbranched silk-like green filaments", "Ribbon-shaped spiral chloroplasts with pyrenoids"] },
      { id: "agaricus", label: "Mushroom (Fungus)", scientificName: "Agaricus campestris", taxonomy: "Fungi → Basidiomycetes", petalColorHex: 0xf5f5f4, diagnosticPoints: ["Saprophytic fruiting body (basidiocarp) with stipe, umbrella pileus, and radiating gills"] },
      { id: "funaria", label: "Moss (Bryophyte)", scientificName: "Funaria hygrometrica", taxonomy: "Plantae → Bryophyta", petalColorHex: 0x4d7c0f, diagnosticPoints: ["Leafy gametophyte with multicellular rhizoids and dependent sporophyte (foot, seta, capsule)"] },
      { id: "dryopteris", label: "Fern (Pteridophyte)", scientificName: "Dryopteris sp.", taxonomy: "Plantae → Pteridophyta", petalColorHex: 0x15803d, diagnosticPoints: ["Vascular sporophyte with underground rhizome, circinate vernation, and brown sori under fronds"] },
      { id: "pinus", label: "Pine (Gymnosperm)", scientificName: "Pinus roxburghii", taxonomy: "Plantae → Gymnospermae", petalColorHex: 0x92400e, diagnosticPoints: ["Needle-like xerophytic leaves, woody naked-seeded female cones, and winged pollen in male cones"] },
    ],
  }),
  "bio-11-ex07-modifications-of-root": () => ({
    spec: buildBiologySpec({
      id: "bio-11-ex07-modifications-of-root",
      badgeTitle: "Root Morphologist",
      badgeIcon: "🥕",
      whyItWorks: "Modified roots lack nodes/internodes while adapting for carbohydrate storage, mechanical propping, or marsh respiration.",
      keyTerms: [{ term: "Pneumatophores", definition: "Negatively geotropic aerial breathing roots of mangroves like Rhizophora." }],
      expectedResult: "Storage tap/adventitious roots, banyan prop roots, maize stilt roots, and mangrove pneumatophores were classified accurately.",
      conclusion: "Root plasticity supports survival across diverse soil and oxygen environments.",
      mcqs: [
        { id: "m1", question: "Hanging pillar-like roots providing mechanical support to a banyan tree are:", options: ["Stilt roots", "Prop roots", "Pneumatophores", "Fusiform roots"], correctIndex: 1, explanation: "Banyan (Ficus benghalensis) develops descending aerial prop roots." },
      ],
    }),
    kind: "organ_modifications",
    actionLabels: ["Inspect Root Architecture", "Verify Absence of Nodes", "Examine Adaptive Function", "Classify Modification Type"],
    specimens: [
      { id: "carrot", label: "Conical Storage Tap Root (Carrot)", scientificName: "Daucus carota", taxonomy: "Tap Root Storage Modification", petalColorHex: 0xf97316, diagnosticPoints: ["Broad base tapering smoothly toward apex", "Rich in beta-carotene & stored carbohydrates"] },
      { id: "banyan", label: "Prop Roots (Banyan)", scientificName: "Ficus benghalensis", taxonomy: "Adventitious Mechanical Support", petalColorHex: 0x78350f, diagnosticPoints: ["Grow vertically downwards from horizontal branches into soil acting like pillars"] },
      { id: "rhizophora", label: "Pneumatophores (Mangrove)", scientificName: "Rhizophora mangle", taxonomy: "Respiratory Root Modification", petalColorHex: 0x65a30d, diagnosticPoints: ["Grow vertically upward out of marshy waterlogged mud with lenticels for O₂ uptake"] },
    ],
  }),
  "bio-11-ex08-modifications-of-stem": () => ({
    spec: buildBiologySpec({
      id: "bio-11-ex08-modifications-of-stem",
      badgeTitle: "Stem Morphologist",
      badgeIcon: "🌵",
      whyItWorks: "Presence of nodes, internodes, scale leaves, and axillary buds confirms stem identity even in underground tubers or photosynthetic phylloclades.",
      keyTerms: [{ term: "Phylloclade", definition: "Flattened fleshy photosynthetic stem (Opuntia) whose leaves are reduced to spines." }],
      expectedResult: "Potato tuber, ginger rhizome, onion bulb, Opuntia phylloclade, and Bougainvillea thorn were verified as modified stems.",
      conclusion: "Stems adapt for perennation, vegetative propagation, photosynthesis, and defence.",
      mcqs: [
        { id: "m1", question: "The flattened green fleshy photosynthetic part of Opuntia is a:", options: ["Leaf", "Phylloclade (Stem)", "Petiole", "Root"], correctIndex: 1, explanation: "In Opuntia, the stem becomes a succulent green phylloclade while leaves reduce to spines." },
      ],
    }),
    kind: "organ_modifications",
    actionLabels: ["Locate Nodes & Internodes", "Inspect Axillary Buds / Eyes", "Examine Cutaway / Tissue", "Classify Stem Modification"],
    specimens: [
      { id: "potato", label: "Stem Tuber (Potato)", scientificName: "Solanum tuberosum", taxonomy: "Underground Stem Storage", petalColorHex: 0xd97706, diagnosticPoints: ["Swollen underground stolon tip bearing spirally arranged 'eyes' (nodes + axillary buds)"] },
      { id: "ginger", label: "Rhizome (Ginger)", scientificName: "Zingiber officinale", taxonomy: "Underground Perennating Stem", petalColorHex: 0xca8a04, diagnosticPoints: ["Horizontally growing fleshy branched stem with distinct nodes, internodes & brown scale leaves"] },
      { id: "opuntia", label: "Phylloclade (Opuntia)", scientificName: "Opuntia dillenii", taxonomy: "Aerial Photosynthetic Stem", petalColorHex: 0x16a34a, diagnosticPoints: ["Flattened green mucilaginous stem segments performing photosynthesis; leaves reduced to spines"] },
    ],
  }),
  "bio-11-ex09-modifications-of-leaf": () => ({
    spec: buildBiologySpec({
      id: "bio-11-ex09-modifications-of-leaf",
      badgeTitle: "Foliar Morphologist",
      badgeIcon: "🍃",
      whyItWorks: "Leaves transform structurally into tendrils, spines, phyllodes, or insectivorous pitchers to solve climbing, aridity, or nitrogen scarcity.",
      keyTerms: [{ term: "Leaf Tendril", definition: "Coiled thread-like climbing modification of leaflets seen in Pisum sativum (Pea)." }],
      expectedResult: "Pea tendrils, cactus spines, Australian Acacia phyllodes, and Nepenthes pitchers were verified cleanly.",
      conclusion: "Foliar modifications optimize ecological fitness across climbing, desert, and bog niches.",
      mcqs: [
        { id: "m1", question: "In Nepenthes (Pitcher plant), the insect-trapping pitcher is a modified:", options: ["Stem", "Leaf lamina", "Root", "Flower"], correctIndex: 1, explanation: "The leaf lamina forms the digestive pitcher while the leaf apex forms the lid." },
      ],
    }),
    kind: "organ_modifications",
    actionLabels: ["Inspect Leaf Base & Axil", "Examine Modified Lamina", "Verify Ecological Role", "Classify Leaf Modification"],
    specimens: [
      { id: "pea", label: "Leaf Tendril (Pea)", scientificName: "Pisum sativum", taxonomy: "Climbing Leaf Modification", petalColorHex: 0x22c55e, diagnosticPoints: ["Upper leaflets modified into sensitive coiled tendrils clasping supports"] },
      { id: "nepenthes", label: "Pitcher Leaf (Nepenthes)", scientificName: "Nepenthes khasiana", taxonomy: "Insectivorous Trap Modification", petalColorHex: 0xdc2626, diagnosticPoints: ["Lamina forms fluid-filled pitcher trapping insects to supplement nitrogen in boggy soils"] },
      { id: "acacia", label: "Phyllode (Australian Acacia)", scientificName: "Acacia auriculiformis", taxonomy: "Petiole Photosynthetic Modification", petalColorHex: 0x15803d, diagnosticPoints: ["Bipinnate lamina falls early; petiole flattens into green sickle-shaped phyllode"] },
    ],
  }),
  "bio-11-ex10-inflorescences": () => ({
    spec: buildBiologySpec({
      id: "bio-11-ex10-inflorescences",
      badgeTitle: "Inflorescence Specialist",
      badgeIcon: "🌻",
      whyItWorks: "Checking whether the peduncle apex grows indefinitely (acropetal racemose) or terminates in a flower (basipetal cymose) classifies every inflorescence.",
      keyTerms: [
        { term: "Racemose (Acropetal)", definition: "Indeterminate axis with oldest flowers at the base and youngest buds at the apex." },
        { term: "Cymose (Basipetal)", definition: "Determinate axis terminating in the oldest flower, with younger buds developing below." },
      ],
      expectedResult: "Raceme (Mustard), Capitulum (Sunflower), and Cymose (Jasmine/Calotropis) inflorescences were clearly distinguished.",
      conclusion: "Inflorescence architecture maximizes pollinator visibility and sequential pollen dispersal.",
      mcqs: [
        { id: "m1", question: "In a racemose inflorescence, flowers open in which succession?", options: ["Basipetal", "Acropetal", "Random", "Centrifugal"], correctIndex: 1, explanation: "Older flowers open at the base and younger buds toward the growing apex (acropetal)." },
      ],
    }),
    kind: "inflorescences",
    actionLabels: ["Inspect Main Axis Apex", "Trace Bud Opening Order", "Separate Individual Floret", "Classify Racemose vs Cymose"],
    specimens: [
      { id: "mustard", label: "Raceme (Mustard)", scientificName: "Brassica campestris", taxonomy: "Racemose — Indeterminate", petalColorHex: 0xeab308, diagnosticPoints: ["Elongated peduncle bearing pedicellate flowers in acropetal order"] },
      { id: "sunflower", label: "Capitulum / Head (Sunflower)", scientificName: "Helianthus annuus", taxonomy: "Racemose — Condensed Head", petalColorHex: 0xf59e0b, diagnosticPoints: ["Flattened receptacle surrounded by involucre with outer ray florets and inner disc florets"] },
      { id: "jasmine", label: "Dichasial Cyme (Jasmine)", scientificName: "Jasminum sp.", taxonomy: "Cymose — Determinate", petalColorHex: 0xf8fafc, diagnosticPoints: ["Main axis ends in a terminal oldest flower with two lateral younger buds below (basipetal)"] },
    ],
  }),
  "bio-11-ex11-flowering-plant-families": () => ({
    spec: buildBiologySpec({
      id: "bio-11-ex11-flowering-plant-families",
      badgeTitle: "Floral Taxonomist",
      badgeIcon: "🌺",
      whyItWorks: "Dissecting sepals, petals, stamens, and transverse ovary sections reveals diagnostic family traits codified in floral diagrams and floral formulae.",
      keyTerms: [
        { term: "Oblique Ovary", definition: "Diagnostic Solanaceae trait: bicarpellary syncarpous ovary tilted obliquely with swollen axile placenta." },
        { term: "Vexillary Aestivation", definition: "Diagnostic Fabaceae butterfly corolla: 1 large standard, 2 wings, 2 fused keel petals." },
      ],
      expectedResult: "Complete whorl dissection, T.S. ovary, and floral formulae for Solanaceae, Fabaceae, and Liliaceae were verified.",
      conclusion: "Floral morphology provides conservative taxonomic markers across angiosperm families.",
      mcqs: [
        { id: "m1", question: "Which floral formula represents Family Solanaceae?", options: ["⊕ ⚥ K(5) C(5) A5 G(2)", "% ⚥ K(5) C1+2+(2) A(9)+1 G1", "⊕ ⚥ P(3+3) A3+3 G(3)", "⊕ ⚥ K4 C4 A2+4 G(2)"], correctIndex: 0, explanation: "Solanaceae has actinomorphic bisexual pentamerous flowers with epipetalous stamens and superior bicarpellary syncarpous ovary." },
      ],
    }),
    kind: "flower_dissection",
    actionLabels: ["Peel & Lay Out Calyx (Sepals)", "Separate Corolla (Petals)", "Display Androecium (Stamens)", "Cut T.S. of Ovary (Placentation)"],
    specimens: [
      { id: "solanaceae", label: "Solanaceae (Petunia / Solanum)", scientificName: "Petunia alba / Solanum nigrum", taxonomy: "Family Solanaceae (CBSE Prescribed)", floralFormula: "⊕ ⚥ K(5) C(5) A5 G(2)", petalColorHex: 0xc026d3, diagnosticPoints: ["5 gamosepalous persistent sepals; 5 gamopetalous valvate petals", "5 epipetalous stamens", "Bicarpellary, syncarpous, superior, oblique bilocular ovary with swollen axile placenta"] },
      { id: "fabaceae", label: "Fabaceae (Pea)", scientificName: "Pisum sativum", taxonomy: "Family Fabaceae (NCERT Manual)", floralFormula: "% ⚥ K(5) C1+2+(2) A(9)+1 G1", petalColorHex: 0xf43f5e, diagnosticPoints: ["Zygomorphic papilionaceous corolla (vexillary aestivation)", "Diadelphous stamens (9)+1", "Monocarpellary superior unilocular ovary with marginal placentation"] },
      { id: "liliaceae", label: "Liliaceae (Onion / Lily)", scientificName: "Allium cepa", taxonomy: "Family Liliaceae (NCERT Manual)", floralFormula: "Br ⊕ ⚥ P(3+3) A3+3 G(3)", petalColorHex: 0xfef9c3, diagnosticPoints: ["Trimerous flower with 6 tepals (3+3) in perianth", "6 epiphyllous stamens", "Tricarpellary syncarpous trilocular superior ovary with axile placentation"] },
    ],
  }),
  "bio-11-ex13-herbarium-sheets": () => ({
    spec: buildBiologySpec({
      id: "bio-11-ex13-herbarium-sheets",
      badgeTitle: "Herbarium Curator",
      badgeIcon: "📑",
      whyItWorks: "Pressing, drying, poisoning, and mounting flowering twigs onto archival 29 × 41.5 cm sheets preserves morphological records for decades.",
      keyTerms: [{ term: "Herbarium Label", definition: "Standardized bottom-right metadata card listing scientific name, family, locality, habitat, date, and collector." }],
      expectedResult: "A dried flowering twig was mounted neatly displaying both leaf surfaces with a complete herbarium label.",
      conclusion: "Herbaria act as quick-referral taxonomic archives for plant biodiversity.",
      mcqs: [
        { id: "m1", question: "Where is the official metadata label pasted on a standard herbarium sheet?", options: ["Top left", "Centre", "Bottom right corner", "Back side"], correctIndex: 2, explanation: "Standard international herbarium sheets place the data label at the bottom right corner." },
      ],
    }),
    kind: "herbarium_sheet",
    actionLabels: ["Press Twig Between Blotters", "Dry & Treat Specimen", "Mount & Paste on 29×41.5 cm Sheet", "Complete Bottom-Right Label"],
    specimens: [
      { id: "hibiscus", label: "China Rose Herbarium", scientificName: "Hibiscus rosa-sinensis", taxonomy: "Family Malvaceae", petalColorHex: 0xe11d48, diagnosticPoints: ["Mounted cleanly displaying upper & lower leaf faces + staminal tube", "Standard 29 cm × 41.5 cm archival card"] },
    ],
  }),
  "bio-tgbie-dissecting-microscope": () => ({
    spec: buildBiologySpec({
      id: "bio-tgbie-dissecting-microscope",
      badgeTitle: "Dissecting Microscope Pro",
      badgeIcon: "🔎",
      whyItWorks: "A simple magnifying lens mounted on a rack-and-pinion swing arm over an illuminated glass stage yields an erect low-power image ideal for floral dissection.",
      keyTerms: [
        { term: "Rack & Pinion Focus", definition: "Vertical screw mechanism adjusting distance between folded lens arm and glass stage." },
        { term: "Transparent Glass Stage", definition: "Specimen platform illuminated from beneath by the hinged reflector mirror." },
      ],
      expectedResult: "Broad base, limb, glass stage, stage clips, reflector mirror, hinged folded arm, and 10×/20× lens were operated smoothly to view floral whorls.",
      conclusion: "The dissecting microscope produces an erect 3D view indispensable for taxonomy and embryo separation.",
      mcqs: [
        { id: "m1", question: "Why is a dissecting microscope preferred over a compound microscope during floral dissection?", options: ["It gives 1000× magnification", "It produces an erect low-magnification view with ample working space", "It uses oil immersion", "It requires electron beams"], correctIndex: 1, explanation: "Erect low magnification (10×–20×) and open stage allow fine needle/forceps manipulation." },
      ],
    }),
    kind: "flower_dissection",
    actionLabels: ["Clean Glass Stage & Lens", "Reflect Light via Mirror", "Adjust Rack-and-Pinion Focus", "Inspect Floral Specimen Parts"],
    specimens: [
      { id: "datura-dissect", label: "Datura Flower on Stage", scientificName: "Datura metel", taxonomy: "Family Solanaceae (TGBIE Bot-01)", petalColorHex: 0xa855f7, diagnosticPoints: ["Erect 10× view of calyx, funnel-shaped corolla & epipetalous stamens", "Reflector mirror directs bright light through transparent glass stage"] },
      { id: "tephrosia-dissect", label: "Tephrosia Flower on Stage", scientificName: "Tephrosia purpurea", taxonomy: "Family Fabaceae (TGBIE Bot-01)", petalColorHex: 0xec4899, diagnosticPoints: ["Papilionaceous corolla (standard, wings, keel) separated cleanly with needles", "Diadelphous stamens (9)+1 visible under folded lens arm"] },
    ],
  }),
  "bio-tgbie-economic-botany": () => ({
    spec: buildBiologySpec({
      id: "bio-tgbie-economic-botany",
      badgeTitle: "Economic Botanist",
      badgeIcon: "🌾",
      whyItWorks: "Economic Botany connects angiosperm families to staple cereals, pulses, oilseeds, spices, medicines, and beverages via diagnostic plant organs and phytochemicals.",
      keyTerms: [
        { term: "Piperine", definition: "Pungent alkaloid in dried drupes of Black Pepper (Piper nigrum, Piperaceae)." },
        { term: "Azadirachtin", definition: "Eco-friendly biopesticide from Neem (Azadirachta indica, Meliaceae)." },
      ],
      expectedResult: "All 6 prescribed TGBIE Economic Botany spotters (QB #31–36) were identified with botanical names, families, useful parts, and uses.",
      conclusion: "Plants supply vital carbohydrates, proteins, unsaturated oils, alkaloids, and natural pesticides.",
      mcqs: [
        { id: "m1", question: "What is the botanical name and family of Ragi grains?", options: ["Cajanus cajan (Fabaceae)", "Eleusine coracana (Poaceae)", "Piper nigrum (Piperaceae)", "Coffea arabica (Rubiaceae)"], correctIndex: 1, explanation: "Ragi is Eleusine coracana (Family Poaceae); its grain is a caryopsis fruit rich in Ca & Fe." },
        { id: "m2", question: "Which alkaloid provides the aroma & flavour of roasted Coffee seeds?", options: ["Nimbin", "Piperine", "Trigonelline (with Caffeine)", "Morphine"], correctIndex: 2, explanation: "Coffea arabica seeds contain caffeine (stimulant) and trigonelline (aroma & flavour)." },
      ],
    }),
    kind: "plant_groups_diversity",
    actionLabels: ["Inspect External Specimen", "Verify Botanical Name & Family", "Identify Useful Plant Part", "Record Phytochemicals & Uses"],
    specimens: [
      { id: "ragi", label: "Grains of Ragi (QB #31)", scientificName: "Eleusine coracana", taxonomy: "Family Poaceae • Fruit (Caryopsis)", petalColorHex: 0x92400e, diagnosticPoints: ["Rich in carbohydrates, calcium & iron; low glycaemic index ideal for diabetics", "Used for flour (roti, dosa) and fermented foods"] },
      { id: "redgram", label: "Seeds of Red Gram (QB #32)", scientificName: "Cajanus cajan", taxonomy: "Family Fabaceae • Cotyledons of Seeds", petalColorHex: 0xd97706, diagnosticPoints: ["Protein-rich pulse cotyledons consumed as dal", "Green immature pods and seeds eaten as vegetables"] },
      { id: "sunflower", label: "Seeds of Sunflower (QB #33)", scientificName: "Helianthus annuus", taxonomy: "Family Asteraceae • Seeds", petalColorHex: 0xeab308, diagnosticPoints: ["Yields edible oil rich in unsaturated fatty acids & Vitamin E", "Used in soaps/paints; oil cake serves as livestock feed"] },
      { id: "pepper", label: "Black Pepper Dried Fruits (QB #34)", scientificName: "Piper nigrum", taxonomy: "Family Piperaceae • Dried Drupes", petalColorHex: 0x1e293b, diagnosticPoints: ["Pungency due to alkaloid piperine; aids digestion", "Essential oil used in perfumes and cosmetics"] },
      { id: "neem", label: "Neem Leaf/Flower/Seeds (QB #35)", scientificName: "Azadirachta indica", taxonomy: "Family Meliaceae • Leaves, Flowers, Seeds", petalColorHex: 0x15803d, diagnosticPoints: ["Contains nimbin & nimbidin (antimicrobial, anti-inflammatory)", "Azadirachtin acts as eco-friendly biopesticide; neem cake is organic fertilizer"] },
      { id: "coffee", label: "Seeds of Coffee (QB #36)", scientificName: "Coffea arabica", taxonomy: "Family Rubiaceae • Roasted Beans", petalColorHex: 0x78350f, diagnosticPoints: ["Contains caffeine (alertness) and trigonelline (aroma & flavour)", "Roasted, ground, and brewed worldwide"] },
    ],
  }),
};

const ZOOLOGY_11: Record<string, () => ZoologyLabConfig> = {
  "bio-11-ex03-selected-animals": () => ({
    spec: buildBiologySpec({
      id: "bio-11-ex03-selected-animals",
      badgeTitle: "Animal Kingdom Curator",
      badgeIcon: "🦋",
      whyItWorks: "Comparing body symmetry, coelom, segmentation, exoskeleton, and chordate characters classifies non-chordates up to Phylum and chordates up to Class.",
      keyTerms: [
        { term: "Metamerism", definition: "Serial repetition of true body segments observed in Annelida (Earthworm, Leech)." },
        { term: "Operculum", definition: "Bony gill cover present in Osteichthyes (Rohu) and absent in Chondrichthyes (Shark)." },
      ],
      expectedResult: "Representative non-chordates and chordates were identified accurately by diagnostic external characters.",
      conclusion: "External anatomical traits mirror evolutionary divergence across animal phyla.",
      mcqs: [
        { id: "m1", question: "Which phylum is characterized by water vascular system and spiny calcareous skin?", options: ["Mollusca", "Arthropoda", "Echinodermata", "Annelida"], correctIndex: 2, explanation: "Starfish (Asterias, Echinodermata) possesses radial pentamerous symmetry and tube feet." },
      ],
    }),
    kind: "animal_diversity",
    specimens: [
      { id: "hydra", label: "Hydra", scientificName: "Hydra vulgaris", classification: "Phylum Cnidaria (Coelenterata)", bodyColorHex: 0x16a34a, clinicalOrEvolutionNote: "Diploblastic, radially symmetrical freshwater polyp with cnidoblast stinging tentacles.", diagnosticFeatures: ["Tubular body with basal disc & hypostome", "6–10 hollow tentacles bearing cnidoblasts", "Asexual lateral bud often visible"] },
      { id: "ascaris", label: "Roundworm (Ascaris)", scientificName: "Ascaris lumbricoides", classification: "Phylum Aschelminthes", bodyColorHex: 0xfde68a, clinicalOrEvolutionNote: "Pseudocoelomate unsegmented cylindrical endoparasite with clear sexual dimorphism.", diagnosticFeatures: ["Unsegmented tapered ends with smooth cuticle", "Male smaller with curved tail & pineal setae; female longer & straight"] },
      { id: "earthworm", label: "Earthworm", scientificName: "Pheretima posthuma", classification: "Phylum Annelida", bodyColorHex: 0x9a3412, clinicalOrEvolutionNote: "Coelomate metamerically segmented burrowing annelid ('farmer's friend').", diagnosticFeatures: ["100–120 ring-like metameres", "Prominent glandular clitellum in segments 14–16"] },
      { id: "starfish", label: "Starfish", scientificName: "Asterias rubens", classification: "Phylum Echinodermata", bodyColorHex: 0xea580c, clinicalOrEvolutionNote: "Marine pentamerous radial animal moving via hydraulic tube feet.", diagnosticFeatures: ["Central disc with 5 radiating arms", "Ventral ambulacral grooves with tube feet"] },
      { id: "rohu", label: "Rohu (Bony Fish)", scientificName: "Labeo rohita", classification: "Phylum Chordata → Osteichthyes", bodyColorHex: 0x64748b, clinicalOrEvolutionNote: "Streamlined freshwater teleost fish with swim bladder & operculum.", diagnosticFeatures: ["Terminal mouth, cycloid scales, homocercal tail", "Gills covered by bony operculum"] },
      { id: "frog", label: "Indian Bullfrog", scientificName: "Rana tigrina", classification: "Phylum Chordata → Amphibia", bodyColorHex: 0x4d7c0f, clinicalOrEvolutionNote: "Poikilothermic amphibian adapted for both aquatic swimming and terrestrial leaping.", diagnosticFeatures: ["Moist scaleless mucous skin, tympanum, bulging eyes", "Webbed muscular hindlimbs"] },
    ],
  }),
  "bio-11-ex14-animal-morphology-models": () => ({
    spec: buildBiologySpec({
      id: "bio-11-ex14-animal-morphology-models",
      badgeTitle: "Comparative Morphologist",
      badgeIcon: "🐸",
      whyItWorks: "3D anatomical models enable ethical hands-on inspection of dorsal/ventral landmarks and sexual dimorphism without harming live animals.",
      keyTerms: [{ term: "Sexual Dimorphism", definition: "External structural differences distinguishing males and females (e.g., anal styles in male cockroach; vocal sacs in male frog)." }],
      expectedResult: "External landmarks of Earthworm, Cockroach, and Frog were verified in 3D.",
      conclusion: "Virtual anatomical inspection builds diagnostic proficiency ethically.",
      mcqs: [
        { id: "m1", question: "Which paired structure is present ONLY in male cockroaches?", options: ["Anal cerci", "Anal styles", "Compound eyes", "Tegmina"], correctIndex: 1, explanation: "Unjointed thread-like anal styles arise from the 9th sternum exclusively in males." },
      ],
    }),
    kind: "animal_morphology",
    specimens: [
      { id: "frog-m", label: "Indian Bullfrog (Rana)", scientificName: "Rana tigrina", classification: "Class Amphibia", bodyColorHex: 0x3f6212, clinicalOrEvolutionNote: "Head and trunk without neck/tail; nictitating membrane protects eyes underwater.", diagnosticFeatures: ["Olive-green dorsal spots, pale yellow venter", "Male bears vocal sacs & nuptial pad on 1st forelimb digit", "Webbed pentadactyl hindlimbs"] },
      { id: "cockroach", label: "Cockroach (Periplaneta)", scientificName: "Periplaneta americana", classification: "Phylum Arthropoda → Insecta", bodyColorHex: 0x7c2d12, clinicalOrEvolutionNote: "Chitinous exoskeleton divided into Head, Thorax (3 pairs legs + 2 pairs wings), and 10-segmented Abdomen.", diagnosticFeatures: ["Long filiform antennae & compound eyes", "Anal cerci in both sexes; anal styles only in males"] },
      { id: "earthworm-m", label: "Earthworm (Pheretima)", scientificName: "Pheretima posthuma", classification: "Phylum Annelida", bodyColorHex: 0x92400e, clinicalOrEvolutionNote: "Prostomium aids burrowing; clitellum secretes protective cocoon.", diagnosticFeatures: ["Dark dorsal blood vessel visible through moist cuticle", "Clitellum (segments 14–16) & genital papillae (17, 19)"] },
    ],
  }),
  "bio-11-ex33-human-skeleton": () => ({
    spec: buildBiologySpec({
      id: "bio-11-ex33-human-skeleton",
      badgeTitle: "Human Osteologist",
      badgeIcon: "🦴",
      whyItWorks: "Inspecting articulated 3D bones clarifies how 80 axial bones protect the CNS/thorax while 126 appendicular bones power locomotion.",
      keyTerms: [
        { term: "Axial Skeleton (80)", definition: "Skull (22+6+1), Vertebral column (26), Sternum (1), and Ribs (24)." },
        { term: "Appendicular Skeleton (126)", definition: "Pectoral/Pelvic girdles (6) and Forelimb/Hindlimb bones (120)." },
      ],
      expectedResult: "All major axial and appendicular skeletal regions and bone counts (206 total) were identified in 3D.",
      conclusion: "The articulated human endoskeleton integrates protection, mineral storage, hematopoiesis, and lever-based locomotion.",
      mcqs: [
        { id: "m1", question: "How many bones comprise the adult human axial vs appendicular skeleton?", options: ["80 Axial, 126 Appendicular", "126 Axial, 80 Appendicular", "100 Axial, 106 Appendicular", "60 Axial, 146 Appendicular"], correctIndex: 0, explanation: "Adult humans have 80 axial + 126 appendicular = 206 total bones." },
      ],
    }),
    kind: "human_skeleton",
    specimens: [
      { id: "skull", label: "Skull & Cranium (22 bones)", scientificName: "Cranium (8) + Facial (14)", classification: "Axial Skeleton", bodyColorHex: 0xf5f0e1, clinicalOrEvolutionNote: "Dicondylic skull protecting brain and sensory organs with immovable fibrous sutures.", diagnosticFeatures: ["8 cranial bones + 14 facial bones", "Articulates with Atlas vertebra via two occipital condyles"] },
      { id: "ribcage", label: "Vertebral Column & Rib Cage", scientificName: "26 Vertebrae + Sternum + 12 Pairs Ribs", classification: "Axial Skeleton", bodyColorHex: 0xf5f0e1, clinicalOrEvolutionNote: "Protects spinal cord, heart, and lungs while driving respiratory mechanics.", diagnosticFeatures: ["7 True ribs, 3 False ribs, 2 Floating ribs (pairs 11–12)", "Vertebral formula: C7 T12 L5 S(5) Co(4)"] },
      { id: "limbs", label: "Girdles & Limbs (126 bones)", scientificName: "Pectoral, Pelvic, Forelimbs & Hindlimbs", classification: "Appendicular Skeleton", bodyColorHex: 0xf5f0e1, clinicalOrEvolutionNote: "Humerus fits scapular glenoid cavity; femur fits pelvic acetabulum.", diagnosticFeatures: ["Scapula glenoid cavity + Clavicle collar bone", "Pelvic coxal bone (Ilium, Ischium, Pubis) + Longest bone Femur"] },
    ],
  }),
  "bio-11-ex34-human-joints": () => ({
    spec: buildBiologySpec({
      id: "bio-11-ex34-human-joints",
      badgeTitle: "Biomechanics Specialist",
      badgeIcon: "🦾",
      whyItWorks: "Articulating each 3D joint directly demonstrates how bone socket geometry dictates single-axis, rotational, or multiaxial freedom.",
      keyTerms: [
        { term: "Synovial Cavity", definition: "Fluid-filled joint capsule lined with hyaline articular cartilage eliminating friction." },
      ],
      expectedResult: "Ball-and-socket, hinge, pivot, gliding, and saddle joints demonstrated authentic mechanical degrees of freedom.",
      conclusion: "Joint architecture balances range of motion against mechanical stability across the human body.",
      mcqs: [
        { id: "m1", question: "The knee and elbow joints are classic examples of:", options: ["Ball-and-socket joint", "Hinge joint", "Pivot joint", "Saddle joint"], correctIndex: 1, explanation: "Hinge joints permit flexion and extension strictly in one anatomical plane." },
      ],
    }),
    kind: "human_joints",
    specimens: [
      { id: "ball", label: "Ball & Socket Joint (Shoulder/Hip)", scientificName: "Glenohumeral / Coxofemoral", classification: "Synovial — Multiaxial (360°)", bodyColorHex: 0xf5f0e1, clinicalOrEvolutionNote: "Spherical head fits cup-like cavity permitting widest multi-plane motion.", diagnosticFeatures: ["Humerus head in glenoid cavity", "Femur head in acetabulum"] },
      { id: "hinge", label: "Hinge Joint (Elbow / Knee)", scientificName: "Humeroulnar / Tibiofemoral", classification: "Synovial — Uniaxial", bodyColorHex: 0xf5f0e1, clinicalOrEvolutionNote: "Permits smooth bending (flexion) and straightening (extension) in one plane like a door hinge.", diagnosticFeatures: ["Uniaxial flexion/extension", "High mechanical stability"] },
      { id: "pivot", label: "Pivot Joint (Atlas–Axis)", scientificName: "Atlanto-axial Articulation", classification: "Synovial — Rotational", bodyColorHex: 0xf5f0e1, clinicalOrEvolutionNote: "Odontoid peg of axis rotates inside ring of atlas enabling side-to-side 'No' head turn.", diagnosticFeatures: ["Rotational freedom around single longitudinal axis"] },
      { id: "saddle", label: "Saddle & Gliding Joints", scientificName: "Carpometacarpal (Thumb) & Carpals", classification: "Synovial — Biaxial / Planar", bodyColorHex: 0xf5f0e1, clinicalOrEvolutionNote: "Saddle joint grants opposable human thumb precision grip; gliding joints slide flat carpal bones.", diagnosticFeatures: ["Opposable thumb (Saddle)", "Sliding wrist bones (Gliding)"] },
    ],
  }),
  "bio-state-invertebrate-frog-systems": () => ({
    spec: buildBiologySpec({
      id: "bio-state-invertebrate-frog-systems",
      badgeTitle: "Zoology Systems Analyst",
      badgeIcon: "🪳",
      whyItWorks: "Unlabelled 3D anatomical models replace animal dissections per GoI conservation rules while training exact 4-part exam identification and diagram labelling.",
      keyTerms: [
        { term: "Malpighian Tubules", definition: "100–150 yellow excretory filaments at midgut–hindgut junction of Cockroach." },
        { term: "Bidder's Canal", definition: "Longitudinal urinogenital canal inside male frog kidney conveying sperms." },
      ],
      expectedResult: "All Cockroach, Frog, and Earthworm organ systems were identified and labelled with 4+ anatomical landmarks.",
      conclusion: "Virtual organ-system charts master comparative anatomy ethically without harming animals.",
      mcqs: [
        { id: "m1", question: "Which structure grinds food inside the foregut of Periplaneta americana?", options: ["Crop", "Gizzard (Proventriculus) with 6 chitinous teeth", "Hepatic caeca", "Rectum"], correctIndex: 1, explanation: "The muscular gizzard carries 6 chitinous teeth that grind food particles." },
        { id: "m2", question: "In male Rana tigrina, vasa efferentia carry sperms from testes into:", options: ["Ovary", "Kidney (Bidder's canal → urinogenital duct)", "Cloaca directly", "Stomach"], correctIndex: 1, explanation: "10–12 vasa efferentia enter Bidder's canal inside the kidney." },
      ],
    }),
    kind: "animal_morphology",
    specimens: [
      { id: "cockroach-dig", label: "Cockroach: Digestive System", scientificName: "Periplaneta americana", classification: "TGBIE QB #1 • BIEAP QB #5", bodyColorHex: 0x92400e, clinicalOrEvolutionNote: "Foregut (pharynx, oesophagus, crop, gizzard), Midgut (hepatic caeca, mesenteron), Hindgut (Malpighian tubules, ileum, colon, rectum).", diagnosticFeatures: ["Salivary glands & large storage crop", "Muscular gizzard + 6–8 hepatic caeca", "100–150 yellow Malpighian tubules at midgut–hindgut junction"] },
      { id: "cockroach-nerv", label: "Cockroach: Nervous System", scientificName: "Periplaneta americana", classification: "TGBIE QB #2 • BIEAP QB #6", bodyColorHex: 0xb45309, clinicalOrEvolutionNote: "Supra-oesophageal ganglion (brain), circum-oesophageal connectives, sub-oesophageal ganglion & double ventral nerve cord.", diagnosticFeatures: ["3 thoracic ganglia + 6 abdominal ganglia", "Double ventral solid ganglionated nerve cord"] },
      { id: "cockroach-mouth", label: "Cockroach: Mouth Parts", scientificName: "Periplaneta americana", classification: "TGBIE QB #3 • BIEAP QB #4", bodyColorHex: 0x78350f, clinicalOrEvolutionNote: "Biting and chewing (mandibulate) type mouth parts around pre-oral cavity.", diagnosticFeatures: ["Labrum (upper lip) & Labium (lower lip)", "Paired dentate Mandibles + Maxillae with palps", "Central tongue-like Hypopharynx"] },
      { id: "frog-dig", label: "Frog: Digestive System", scientificName: "Rana tigrina", classification: "TGBIE QB #4", bodyColorHex: 0x4d7c0f, clinicalOrEvolutionNote: "Short carnivorous alimentary canal with bilobed tongue, liver with gall bladder, pancreas, duodenum, ileum & cloaca.", diagnosticFeatures: ["Bilobed sticky tongue & wide oesophagus", "3-lobed liver + green gall bladder + pancreas", "Short coiled intestine opening into cloaca"] },
      { id: "frog-male", label: "Frog: Male Reproductive System", scientificName: "Rana tigrina (Male)", classification: "TGBIE QB #5", bodyColorHex: 0x3f6212, clinicalOrEvolutionNote: "Yellowish ovoid testes attached to kidneys by mesorchium; vasa efferentia open into Bidder's canal.", diagnosticFeatures: ["Fat bodies + paired yellow testes", "10–12 vasa efferentia → Kidneys → Urinogenital ducts", "Cloaca & urinary bladder"] },
      { id: "frog-female", label: "Frog: Female Reproductive System", scientificName: "Rana tigrina (Female)", classification: "TGBIE QB #6", bodyColorHex: 0x65a30d, clinicalOrEvolutionNote: "Paired lobed ovaries near kidneys with long coiled oviducts opening separately from ureters into cloaca.", diagnosticFeatures: ["Paired multilobed ovaries + fat bodies", "Oviducal funnels (ostia) + coiled oviducts + ovisacs", "No functional connection between ovaries and kidneys"] },
      { id: "earthworm-sys", label: "Earthworm: Digestive, Nervous & Spermathecae", scientificName: "Pheretima posthuma", classification: "BIEAP QB #1–3", bodyColorHex: 0x9a3412, clinicalOrEvolutionNote: "Straight tube with muscular gizzard (8–9), calciferous glands, intestinal typhlosole; 4 pairs of spermathecae (segments 6–9).", diagnosticFeatures: ["Muscular pharynx, gizzard & typhlosole", "Nerve ring + ventral nerve cord with segmental ganglia", "4 pairs flask-shaped spermathecae (ampulla + diverticulum)"] },
    ],
  }),
};

export const Biology11LabRenderer: React.FC<{ experimentId: string }> = ({ experimentId }) => {
  if (MICROSCOPY_11[experimentId]) {
    return <MicroscopyWorkbench3DLab config={MICROSCOPY_11[experimentId]()} />;
  }
  if (PHYSIOLOGY_11[experimentId]) {
    return <PlantPhysiology3DLab config={PHYSIOLOGY_11[experimentId]()} />;
  }
  if (BIOCHEM_11[experimentId]) {
    return <BiochemistryWetLab3D config={BIOCHEM_11[experimentId]()} />;
  }
  if (BOTANY_11[experimentId]) {
    return <BotanyDissection3DLab config={BOTANY_11[experimentId]()} />;
  }
  if (ZOOLOGY_11[experimentId]) {
    return <ZoologyAnatomy3DLab config={ZOOLOGY_11[experimentId]()} />;
  }
  return null;
};

export const CLASS11_RENDERED_IDS = [
  ...Object.keys(MICROSCOPY_11),
  ...Object.keys(PHYSIOLOGY_11),
  ...Object.keys(BIOCHEM_11),
  ...Object.keys(BOTANY_11),
  ...Object.keys(ZOOLOGY_11),
];
