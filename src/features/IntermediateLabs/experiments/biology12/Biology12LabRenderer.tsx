// experiments/biology12/Biology12LabRenderer.tsx
// Complete Interactive 3D Virtual Lab configurations for ALL 30 Official Class XII NCERT Biology
// Exercises (Ex. 1–25), CBSE 2026–27 Prescribed Practicals (DNA Isolation, Pollination, Symbiosis),
// and NCERT Investigatory Projects (IP-1, IP-2).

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
  BotanyDissection3DLab,
  BotanyDissectionConfig,
} from "../../framework/biology/engines/BotanyDissection3DLab";
import {
  ZoologyAnatomy3DLab,
  ZoologyLabConfig,
} from "../../framework/biology/engines/ZoologyAnatomy3DLab";
import {
  GeneticsLabConfig,
  GeneticsPedigree3DLab,
} from "../../framework/biology/engines/GeneticsPedigree3DLab";
import {
  EcologyField3DLab,
  EcologyLabConfig,
} from "../../framework/biology/engines/EcologyField3DLab";

const MICROSCOPY_12: Record<string, () => MicroscopyLabConfig> = {
  "bio-12-ex02-pollen-germination-percentage": () => ({
    spec: buildBiologySpec({
      id: "bio-12-ex02-pollen-germination-percentage",
      badgeTitle: "Palynology Microscopist",
      badgeIcon: "🌼",
      whyItWorks: "10% sucrose supplies osmotic balance and metabolic energy while boric acid and calcium ions trigger pollen tube emergence through germ pores.",
      keyTerms: [
        { term: "Germ Pore", definition: "Thin aperture in sporopollenin exine through which the intine protrudes as a pollen tube." },
        { term: "Percentage Germination", definition: "% Germination = (n / N) × 100 across multiple microscopic fields." },
      ],
      expectedResult: "Viable pollen grains germinated within 15–30 minutes in nutrient medium, showing ~75% germination with elongated pollen tubes.",
      conclusion: "Synthetic sucrose-boron medium accurately models stigmatic pollen germination in vitro.",
      mcqs: [
        { id: "m1", question: "Through which structure of the pollen grain does the pollen tube emerge?", options: ["Exine spine", "Germ pore", "Hilum", "Micropyle"], correctIndex: 1, explanation: "The intine emerges through a sporopollenin-free germ pore." },
        { id: "m2", question: "If 18 out of 24 pollen grains germinate in a field, what is the % germination?", options: ["50%", "65%", "75%", "80%"], correctIndex: 2, explanation: "(18 / 24) × 100 = 75%." },
      ],
    }),
    visualType: "pollen_germination",
    prepActionLabel: "Dust Mature Pollen on Slide",
    stainName: "10% Sucrose + Boric Acid",
    stainColorHex: 0xf59e0b,
    processControl: { label: "Incubation Time (Pollen Tube Growth)", unit: "min", min: 0, max: 30, defaultValue: 18 },
    variants: [
      { id: "vinca", label: "Vinca rosea Pollen", diagnosticNote: "Fast, uniform germination (~75%) showing clear intine pollen tubes and male gamete nuclei.", keyStructures: ["Exine Wall", "Germ Pore", "Elongating Pollen Tube", "Male Gamete Nuclei"], stainHex: "#d97706" },
      { id: "hibiscus", label: "Hibiscus Pollen", diagnosticNote: "Large spiny spherical pollen grains showing thick emerging pollen tubes.", keyStructures: ["Spiny Exine", "Pollen Tube", "Vegetative Nucleus"], stainHex: "#b45309" },
    ],
  }),
  "bio-12-ex03-pollen-tube-on-stigma": () => ({
    spec: buildBiologySpec({
      id: "bio-12-ex03-pollen-tube-on-stigma",
      badgeTitle: "Pollen-Pistil Analyst",
      badgeIcon: "🌷",
      whyItWorks: "Cotton blue stains pollen tubes deep blue inside translucent stigmatic papillae and stylar tissue.",
      keyTerms: [{ term: "Siphonogamy", definition: "Delivery of non-motile male gametes to the ovule via a tubular pollen tube." }],
      expectedResult: "Blue-stained pollen tubes were traced emerging from compatible pollen grains and penetrating the style.",
      conclusion: "Compatible pollen-pistil recognition guides pollen tubes straight toward the ovule micropyle.",
      mcqs: [
        { id: "m1", question: "Which stain is classically used to visualize pollen tubes on a pollinated stigma?", options: ["Cotton blue / Aniline blue", "Sudan III", "Iodine", "Biuret"], correctIndex: 0, explanation: "Cotton blue stains pollen tubes vividly against light stigmatic parenchyma." },
      ],
    }),
    visualType: "pollen_stigma",
    prepActionLabel: "Mount Pollinated Stigma",
    stainName: "Cotton Blue Stain",
    stainColorHex: 0x2563eb,
    processControl: { label: "Pollen Tube Penetration Depth", unit: "min", min: 5, max: 30, defaultValue: 24 },
    variants: [
      { id: "portulaca", label: "Pollinated Stigma (Portulaca/Vinca)", diagnosticNote: "Stigmatic papillae capturing compatible pollen with long blue tubes descending through style.", keyStructures: ["Stigmatic Papillae", "Germinated Pollen", "Descending Pollen Tube"], stainHex: "#1d4ed8" },
    ],
  }),
  "bio-12-ex04-mammalian-gametogenesis": () => ({
    spec: buildBiologySpec({
      id: "bio-12-ex04-mammalian-gametogenesis",
      badgeTitle: "Reproductive Histologist",
      badgeIcon: "🧬",
      whyItWorks: "Transverse sections of testis and ovary reveal sequential meiotic differentiation of spermatozoa and Graafian ovarian follicles.",
      keyTerms: [
        { term: "Seminiferous Tubules", definition: "Coiled testicular tubules lined with spermatogenic layers and Sertoli nurse cells." },
        { term: "Graafian Follicle", definition: "Mature fluid-filled ovarian follicle containing secondary oocyte and antrum cavity." },
      ],
      expectedResult: "Testicular spermatogenic lineage, Sertoli/Leydig cells, and ovarian Graafian follicle & corpus luteum were identified.",
      conclusion: "Gonadal microanatomy coordinates both haploid gametogenesis and steroid hormone secretion.",
      mcqs: [
        { id: "m1", question: "Which cells between seminiferous tubules secrete testosterone?", options: ["Sertoli cells", "Leydig (Interstitial) cells", "Granulosa cells", "Spermatids"], correctIndex: 1, explanation: "Interstitial cells of Leydig synthesize and secrete testicular androgens." },
      ],
    }),
    visualType: "mammalian_gonads",
    prepActionLabel: "Select Permanent Gonad Slide",
    stainName: "H&E Histological Stain",
    stainColorHex: 0xbe185d,
    isPermanentSlideOnly: true,
    variants: [
      { id: "testis", label: "T.S. Mammalian Testis", diagnosticNote: "Circular seminiferous tubules with spermatozoa tails in lumen, Sertoli cells, and interstitial Leydig cells.", keyStructures: ["Seminiferous Tubule", "Spermatogonia & Spermatocytes", "Spermatozoa", "Sertoli Cells", "Leydig Cells"], stainHex: "#9d174d" },
      { id: "ovary", label: "T.S. Mammalian Ovary", diagnosticNote: "Cortex showing primary/secondary follicles, mature antrum-filled Graafian follicle, and corpus luteum.", keyStructures: ["Graafian Follicle", "Fluid-Filled Antrum", "Secondary Oocyte", "Corpus Luteum"], stainHex: "#be185d" },
    ],
  }),
  "bio-bieap-mammalian-organs": () => ({
    spec: buildBiologySpec({
      id: "bio-bieap-mammalian-organs",
      badgeTitle: "Mammalian Histologist",
      badgeIcon: "🔬",
      whyItWorks: "H&E stained visceral tissue sections reveal hallmark organ-specific microscopic layers used for BIEAP Spotter E identification.",
      keyTerms: [
        { term: "Islets of Langerhans", definition: "Endocrine cell clusters embedded among exocrine pancreatic acini secreting insulin & glucagon." },
        { term: "Intestinal Villi", definition: "Finger-like mucosal absorptive projections containing lacteals and capillary networks." },
      ],
      expectedResult: "All 7 prescribed BIEAP mammalian visceral slides (Stomach, Intestine, Kidney, Liver, Pancreas, Testis, Ovary) were identified accurately.",
      conclusion: "Microscopic tissue layers directly reflect secretory, absorptive, filtrative, and reproductive organ functions.",
      mcqs: [
        { id: "m1", question: "Presence of mucosa with villi, Crypts of Lieberkühn, and lacteals identifies which slide?", options: ["T.S. of Stomach", "T.S. of Mammalian Intestine", "L.S. of Kidney", "T.S. of Liver"], correctIndex: 1, explanation: "Villi and Crypts of Lieberkühn are diagnostic of mammalian small intestine." },
      ],
    }),
    visualType: "mammalian_gonads",
    prepActionLabel: "Select Permanent Mammalian Slide",
    stainName: "H&E Histological Stain",
    stainColorHex: 0xbe185d,
    isPermanentSlideOnly: true,
    variants: [
      { id: "stomach", label: "T.S. of Stomach (QB #48)", diagnosticNote: "Serosa, 3 muscle layers (oblique, circular, longitudinal), submucosa & thick mucosa with gastric pits/glands.", keyStructures: ["Gastric Pits & Glands", "Mucosa & Submucosa", "Muscularis Externa", "Serosa"], stainHex: "#be123c" },
      { id: "intestine", label: "T.S. of Intestine (QB #49)", diagnosticNote: "Numerous finger-like villi lined by columnar cells with goblet cells & Crypts of Lieberkühn.", keyStructures: ["Absorptive Villi", "Goblet Cells", "Crypts of Lieberkühn", "Circular & Longitudinal Muscle"], stainHex: "#db2777" },
      { id: "kidney", label: "L.S. of Kidney (QB #50)", diagnosticNote: "Outer granular cortex with Malpighian corpuscles & inner medulla with renal pyramids, calyces & renal pelvis.", keyStructures: ["Renal Cortex", "Medullary Pyramids", "Renal Pelvis", "Ureter"], stainHex: "#9d174d" },
      { id: "liver", label: "T.S. of Liver (QB #51)", diagnosticNote: "Polygonal hepatic lobules bounded by Glisson's capsule with radiating hepatic cords around a central vein.", keyStructures: ["Hepatic Lobule", "Central Vein", "Hepatic Sinusoids", "Glisson's Capsule"], stainHex: "#9f1239" },
      { id: "pancreas", label: "T.S. of Pancreas (QB #52)", diagnosticNote: "Dual exocrine-endocrine gland showing dark enzyme-secreting acini and pale endocrine Islets of Langerhans.", keyStructures: ["Pancreatic Acini (Exocrine)", "Islets of Langerhans (Endocrine)", "Interlobular Ducts"], stainHex: "#be185d" },
      { id: "testis-bieap", label: "T.S. of Testis (QB #53)", diagnosticNote: "Coiled seminiferous tubules showing spermatogenesis, Sertoli cells, and interstitial Leydig cells.", keyStructures: ["Seminiferous Tubules", "Spermatozoa", "Sertoli & Leydig Cells"], stainHex: "#881337" },
      { id: "ovary-bieap", label: "T.S. of Ovary (QB #54)", diagnosticNote: "Germinal epithelium enclosing primary/secondary follicles, mature Graafian follicle & corpus luteum.", keyStructures: ["Graafian Follicle", "Antrum Cavity", "Corpus Luteum"], stainHex: "#a21caf" },
    ],
  }),
  "bio-12-ex05-female-gametophyte-ovary": () => ({
    spec: buildBiologySpec({
      id: "bio-12-ex05-female-gametophyte-ovary",
      badgeTitle: "Embryo Sac Specialist",
      badgeIcon: "🌸",
      whyItWorks: "Vertical sections of anatropous ovules expose the monosporic 7-celled, 8-nucleate Polygonum-type embryo sac.",
      keyTerms: [{ term: "Egg Apparatus", definition: "One haploid egg cell flanked by two synergids with filiform apparatus at the micropylar pole." }],
      expectedResult: "Micropylar egg apparatus (3 cells), central binucleate cell (2 polar nuclei), and chalazal antipodals (3 cells) were verified.",
      conclusion: "The 7-celled, 8-nucleate embryo sac enables unique angiosperm double fertilization.",
      mcqs: [
        { id: "m1", question: "How many cells and nuclei are in a mature typical angiosperm embryo sac?", options: ["8-celled, 7-nucleate", "7-celled, 8-nucleate", "6-celled, 8-nucleate", "7-celled, 7-nucleate"], correctIndex: 1, explanation: "3 egg apparatus + 3 antipodals + 1 binucleate central cell = 7 cells, 8 nuclei." },
      ],
    }),
    visualType: "embryo_sac",
    prepActionLabel: "Select V.S. Ovule Permanent Slide",
    stainName: "Safranin-Fast Green",
    stainColorHex: 0xbe123c,
    isPermanentSlideOnly: true,
    variants: [
      { id: "mature-sac", label: "Mature 7-Celled Embryo Sac", diagnosticNote: "Anatropous ovule displaying integuments, micropyle, egg apparatus, 2 polar nuclei, and 3 antipodals.", keyStructures: ["Egg Cell", "2 Synergids", "2 Polar Nuclei", "3 Antipodals"], stainHex: "#be123c" },
    ],
  }),
  "bio-12-ex06-mitosis-onion-root": () => ({
    spec: buildBiologySpec({
      id: "bio-12-ex06-mitosis-onion-root",
      badgeTitle: "Cytogenetics Microscopist",
      badgeIcon: "🧅",
      whyItWorks: "Warm N/10 HCl softens calcium pectate middle lamella while acetocarmine selectively stains condensed onion chromosomes (2n = 16) crimson.",
      keyTerms: [{ term: "Squash Technique", definition: "Gentle vertical tapping spreads softened meristematic cells into a clear monolayer." }],
      expectedResult: "Temporary acetocarmine squash revealed clear Prophase, Metaphase, Anaphase, and Telophase stages in onion root apical meristem.",
      conclusion: "Root apical meristems divide continuously by equational mitosis for primary root growth.",
      mcqs: [
        { id: "m1", question: "How many diploid chromosomes (2n) are present in Allium cepa (onion) root tip cells?", options: ["8", "16", "24", "46"], correctIndex: 1, explanation: "Onion somatic cells have 2n = 16 large, clearly stainable chromosomes." },
      ],
    }),
    visualType: "mitosis_squash",
    prepActionLabel: "Warm 2mm Root Tip in N/10 HCl",
    stainName: "Acetocarmine Stain",
    stainColorHex: 0x9f1239,
    variants: [
      { id: "prophase", label: "Prophase", diagnosticNote: "Thread-like chromatin condensing into visible crimson chromosomes inside intact cell.", keyStructures: ["Condensed Chromosomes", "Disappearing Nuclear Membrane"], stainHex: "#be123c" },
      { id: "metaphase", label: "Metaphase", diagnosticNote: "All 16 chromosomes aligned crisply along the central equatorial plate.", keyStructures: ["Equatorial Metaphase Plate", "Spindle Fibres"], stainHex: "#9f1239" },
      { id: "anaphase", label: "Anaphase", diagnosticNote: "V- and J-shaped daughter chromatids migrating synchronously to opposite poles.", keyStructures: ["Poleward Chromatids", "Centromeres Leading"], stainHex: "#881337" },
      { id: "telophase", label: "Telophase", diagnosticNote: "Two reformed daughter nuclei separated by a newly forming plant cell plate.", keyStructures: ["Two Daughter Nuclei", "Cell Plate"], stainHex: "#be123c" },
    ],
  }),
  "bio-12-ex07-stages-of-meiosis": () => ({
    spec: buildBiologySpec({
      id: "bio-12-ex07-stages-of-meiosis",
      badgeTitle: "Meiosis Cytologist",
      badgeIcon: "🧬",
      whyItWorks: "Floral anther buds / grasshopper testis permanent slides capture reductional division (Meiosis I crossing over) and equational separation (Meiosis II).",
      keyTerms: [
        { term: "Pachytene", definition: "Prophase I sub-stage where crossing over exchanges non-sister chromatid segments." },
        { term: "Chiasmata", definition: "X-shaped crossover junctions visible during Diplotene." },
      ],
      expectedResult: "Key Meiosis I (Zygotene, Pachytene, Diplotene, Metaphase I, Anaphase I) and Meiosis II stages were identified cleanly.",
      conclusion: "Meiosis halves diploid chromosome number and generates genetic variation via crossing over and independent assortment.",
      mcqs: [
        { id: "m1", question: "X-shaped chiasmata are clearly visible during which sub-stage of Prophase I?", options: ["Leptotene", "Zygotene", "Diplotene", "Telophase I"], correctIndex: 2, explanation: "Dissolution of synaptonemal complex in Diplotene reveals X-shaped chiasmata." },
      ],
    }),
    visualType: "meiosis_stages",
    prepActionLabel: "Select Permanent Meiosis Slide",
    stainName: "Acetocarmine",
    stainColorHex: 0x881337,
    isPermanentSlideOnly: true,
    variants: [
      { id: "prophase-pachytene", label: "Prophase I (Pachytene / Diplotene)", diagnosticNote: "Paired homologous bivalents showing crossing over and X-shaped chiasmata.", keyStructures: ["Bivalent Tetrads", "Chiasmata"], stainHex: "#9f1239" },
      { id: "metaphase-1", label: "Metaphase I", diagnosticNote: "Homologous bivalents arranged along a double equatorial plate.", keyStructures: ["Double Equatorial Plate", "Spindle Fibres"], stainHex: "#881337" },
      { id: "anaphase-1", label: "Anaphase I (Reductional)", diagnosticNote: "Whole homologous dyad chromosomes separate to poles—halving chromosome number!", keyStructures: ["Disjoining Homologues", "Intact Centromeres"], stainHex: "#be123c" },
      { id: "telophase-2", label: "Telophase II (Haploid Tetrad)", diagnosticNote: "Four genetically unique haploid daughter nuclei formed.", keyStructures: ["Four Haploid Nuclei"], stainHex: "#9f1239" },
    ],
  }),
  "bio-12-ex08-mammalian-blastula": () => ({
    spec: buildBiologySpec({
      id: "bio-12-ex08-mammalian-blastula",
      badgeTitle: "Embryology Microscopist",
      badgeIcon: "🔬",
      whyItWorks: "T.S. Mammalian Blastocyst displays the crucial first cellular lineage split between nutritive trophoblast and embryonic inner cell mass.",
      keyTerms: [
        { term: "Trophoblast", definition: "Outer flattened epithelium mediating uterine implantation and chorionic placenta formation." },
        { term: "Inner Cell Mass", definition: "Pluripotent cell cluster (embryoblast) giving rise to the embryo proper." },
      ],
      expectedResult: "Outer trophoblast, eccentric inner cell mass, fluid-filled blastocoel cavity, and zona pellucida were identified.",
      conclusion: "Mammalian blastocyst architecture prepares the pre-implantation embryo for uterine attachment.",
      mcqs: [
        { id: "m1", question: "The fluid-filled central cavity of a mammalian blastocyst is called:", options: ["Archenteron", "Blastocoel", "Antrum", "Coelom"], correctIndex: 1, explanation: "The blastocoel is enclosed by the outer trophoblast layer." },
      ],
    }),
    visualType: "mammalian_blastula",
    prepActionLabel: "Select T.S. Blastula Slide",
    stainName: "H&E Embryo Stain",
    stainColorHex: 0xdb2777,
    isPermanentSlideOnly: true,
    variants: [
      { id: "blastocyst", label: "T.S. Mammalian Blastocyst", diagnosticNote: "Hollow spherical blastocyst with outer trophoblast ring, eccentric inner cell mass, and large blastocoel.", keyStructures: ["Zona Pellucida", "Trophoblast", "Inner Cell Mass", "Blastocoel Cavity"], stainHex: "#be185d" },
    ],
  }),
  "bio-12-ex13-nucleic-acid-staining": () => ({
    spec: buildBiologySpec({
      id: "bio-12-ex13-nucleic-acid-staining",
      badgeTitle: "Cytochemistry Explorer",
      badgeIcon: "🧬",
      whyItWorks: "Positively charged basic acetocarmine binds negatively charged phosphate backbones of nuclear DNA/RNA.",
      keyTerms: [{ term: "Chromatin", definition: "Nucleoprotein complex of DNA and histone proteins stained crimson by acetocarmine." }],
      expectedResult: "Nuclei inside translucent onion epidermal cells stained vivid crimson red.",
      conclusion: "Acetocarmine provides rapid cytochemical localization of nuclear nucleic acids.",
      mcqs: [
        { id: "m1", question: "Why does acetocarmine stain the nucleus strongly?", options: ["Basic dye binds acidic DNA/RNA phosphate groups", "It binds cellulose", "It dissolves lipids", "It reacts with chlorophyll"], correctIndex: 0, explanation: "Electrostatic attraction between basic dye and acidic nucleic acids stains chromatin crimson." },
      ],
    }),
    visualType: "nucleic_acid_stain",
    prepActionLabel: "Peel Onion Inner Epidermis",
    stainName: "Acetocarmine Stain",
    stainColorHex: 0xbe123c,
    variants: [
      { id: "onion-nuclei", label: "Stained Onion Epidermal Nuclei", diagnosticNote: "Crisp crimson-stained spherical nuclei localized within brick-like epidermal cells.", keyStructures: ["Crimson Stained Nucleus", "Nucleolus", "Cell Wall"], stainHex: "#be123c" },
    ],
  }),
  "bio-12-ex21-living-organisms-water": () => ({
    spec: buildBiologySpec({
      id: "bio-12-ex21-living-organisms-water",
      badgeTitle: "Aquatic Micro-Ecologist",
      badgeIcon: "💧",
      whyItWorks: "Microscopic plankton composition serves as a live bio-indicator of freshwater productivity and pollution level.",
      keyTerms: [{ term: "Trophic Status", definition: "Biological productivity level (oligotrophic vs eutrophic) reflected by algal and zooplankton density." }],
      expectedResult: "Spirogyra, Volvox, Diatoms (Navicula), and micro-crustaceans were identified in concentrated pond water drops.",
      conclusion: "Healthy freshwater ponds support diverse autotrophic phytoplankton and heterotrophic zooplankton.",
      mcqs: [
        { id: "m1", question: "Which colonial green alga forms hollow motile spheres containing daughter colonies?", options: ["Spirogyra", "Volvox", "Diatom", "Amoeba"], correctIndex: 1, explanation: "Volvox forms spherical flagellated coenobia with internal daughter colonies." },
      ],
    }),
    visualType: "water_plankton",
    prepActionLabel: "Concentrate Pond Sediment",
    stainName: "5% FAA Fixative",
    stainColorHex: 0x16a34a,
    variants: [
      { id: "pond-sample", label: "Pond Water Plankton Drop", diagnosticNote: "Rich freshwater micro-ecosystem containing Spirogyra filaments, Volvox spheres, and golden diatoms.", keyStructures: ["Spirogyra Filament", "Volvox Colony", "Diatoms (Navicula)"], stainHex: "#15803d" },
    ],
  }),
  "bio-12-ip02-phytoplankton-analysis": () => ({
    spec: buildBiologySpec({
      id: "bio-12-ip02-phytoplankton-analysis",
      badgeTitle: "Limnology Researcher",
      badgeIcon: "🌊",
      whyItWorks: "Quantitative drop-count enumeration extrapolates organisms counted per microscope drop to total phytoplankton Units/L.",
      keyTerms: [{ term: "Eutrophication", definition: "Excessive nutrient enrichment driving dense phytoplankton blooms (high Units/L)." }],
      expectedResult: "Phytoplankton density was computed cleanly using Units/L = (1000 × A × B × Y) / X.",
      conclusion: "Quantitative plankton monitoring enables early detection of aquatic algal blooms.",
      mcqs: [
        { id: "m1", question: "In Units/L = (1000 × A × B × Y) / X, what does B represent?", options: ["Drops per mL", "Organisms counted per drop", "Total water filtered", "Concentrate volume"], correctIndex: 1, explanation: "B is the average number of organisms counted in 1 drop of plankton concentrate." },
      ],
    }),
    visualType: "phytoplankton_count",
    prepActionLabel: "Filter Water Through Plankton Net",
    stainName: "5% FAA Fixative",
    stainColorHex: 0x059669,
    variants: [
      { id: "eutrophic", label: "Eutrophic Pond Concentrate", diagnosticNote: "High density of Volvox, Spirogyra, and diatoms yielding elevated Units/L.", keyStructures: ["Volvox", "Spirogyra", "Diatom Frustules"], stainHex: "#059669" },
    ],
  }),
};

const PHYSIOLOGY_12: Record<string, () => PlantPhysiologyConfig> = {
  "bio-12-cbse-exp05-dna-isolation": () => ({
    spec: buildBiologySpec({
      id: "bio-12-cbse-exp05-dna-isolation",
      badgeTitle: "Biotechnology Engineer",
      badgeIcon: "🧬",
      whyItWorks: "Detergent solubilizes cell & nuclear membranes, NaCl shields DNA phosphate repulsion, and chilled 95% ethanol precipitates insoluble white DNA strands at the phase boundary.",
      keyTerms: [
        { term: "Spooling", definition: "Winding precipitated white fibrous DNA threads gently around a clean glass rod." },
        { term: "Chilled Ethanol Precipitation", definition: "Ice-cold alcohol lowers dielectric constant so DNA precipitates out of aqueous solution." },
      ],
      expectedResult: "Cloudy white fibrous DNA strands precipitated cleanly at the ethanol-filtrate interface and were spooled onto the glass rod.",
      conclusion: "Macroscopic genomic DNA can be isolated from plant tissues using simple chemical lysis and cold ethanol precipitation.",
      mcqs: [
        { id: "m1", question: "Why must chilled ethanol be poured slowly down the inner wall of the tilted test tube?", options: ["To boil the extract", "To form a clean upper alcohol layer where insoluble DNA precipitates at the interface", "To dissolve DNA completely", "To colour DNA green"], correctIndex: 1, explanation: "Gentle layering preserves intact long DNA strands precipitating at the interface." },
        { id: "m2", question: "What is the role of liquid detergent in plant DNA extraction?", options: ["Precipitates DNA", "Breaks open lipid cell and nuclear membranes", "Cuts DNA into fragments", "Stains DNA"], correctIndex: 1, explanation: "Surfactant detergent emulsifies phospholipid bilayers releasing nuclear DNA." },
      ],
    }),
    kind: "dna_isolation",
    stepLabels: ["Grind Tissue with Salt + Detergent", "Filter Homogenate Through Muslin", "Layer Ice-Cold 95% Ethanol Gently", "Spool White DNA Strands on Rod"],
    controlParamLabel: "Ethanol Temperature",
    controlParamUnit: "°C",
    controlMin: -4,
    controlMax: 10,
    controlDefault: 2,
    variantOptions: [
      { id: "spinach", label: "Spinach Leaves", note: "High yield chlorophyll-rich extract." },
      { id: "papaya", label: "Ripe Papaya / Banana", note: "Soft tissue yielding abundant clean DNA." },
      { id: "pea", label: "Green Pea Seeds", note: "Dense meristematic nuclei." },
    ],
  }),
  "bio-12-ip01-ph-seed-germination": () => ({
    spec: buildBiologySpec({
      id: "bio-12-ip01-ph-seed-germination",
      badgeTitle: "Seed Physiology Investigator",
      badgeIcon: "🌱",
      whyItWorks: "Germination hydrolases (α-amylase, proteases) function optimally near neutral pH 6.5–7.0; acidic or alkaline extremes suppress radicle emergence.",
      keyTerms: [{ term: "Radicle", definition: "Embryonic primary root emerging first from the seed coat during germination." }],
      expectedResult: "Seeds in pH 7.0 showed highest germination (~95%), while pH 4.0 and pH 9.0 showed severe inhibition.",
      conclusion: "Soil acidification (e.g., acid rain) directly reduces seed germination success.",
      mcqs: [
        { id: "m1", question: "At which pH range do most crop seeds exhibit highest germination percentage?", options: ["pH 2–3", "pH 6.5–7.5", "pH 10–11", "pH 12–13"], correctIndex: 1, explanation: "Near-neutral pH optimizes germination enzyme catalysis." },
      ],
    }),
    kind: "ph_seed_germination",
    stepLabels: ["Line 6 Petri Dishes with Filter Paper", "Add pH 4 to pH 9 Buffer Solutions", "Place Healthy Seeds in Each Dish", "Track 5-Day Radicle Emergence"],
    controlParamLabel: "Ambient Temperature",
    controlParamUnit: "°C",
    controlMin: 18,
    controlMax: 35,
    controlDefault: 26,
  }),
};

const BOTANY_12: Record<string, () => BotanyDissectionConfig> = {
  "bio-12-ex01-flower-reproductive-parts": () => ({
    spec: buildBiologySpec({
      id: "bio-12-ex01-flower-reproductive-parts",
      badgeTitle: "Floral Anatomy Expert",
      badgeIcon: "🌺",
      whyItWorks: "Dissecting stamens and ovary cross-sections highlights structural diversity in cohesion, adhesion, anther attachment, and ovule placentation.",
      keyTerms: [
        { term: "Placentation", definition: "Arrangement of ovules inside the ovary (marginal, axile, parietal, free-central, basal)." },
      ],
      expectedResult: "Androecium cohesion/adhesion types and ovary placentation sections were verified across flowers.",
      conclusion: "Reproductive whorl architecture reflects specialized pollination and seed-dispersal strategies.",
      mcqs: [
        { id: "m1", question: "China rose (Hibiscus) exhibits which type of stamen cohesion?", options: ["Diadelphous", "Monoadelphous", "Syngenesious", "Polyadelphous"], correctIndex: 1, explanation: "All staminal filaments unite into a single tube around the style (monoadelphous)." },
      ],
    }),
    kind: "flower_dissection",
    actionLabels: ["Remove Calyx (Sepals)", "Remove Corolla (Petals)", "Inspect Androecium Cohesion", "Cut Ovary T.S. (Placentation)"],
    specimens: [
      { id: "hibiscus", label: "China Rose (Hibiscus)", scientificName: "Hibiscus rosa-sinensis", taxonomy: "Monoadelphous • Axile Placentation", petalColorHex: 0xe11d48, diagnosticPoints: ["Monoadelphous staminal tube with reniform anthers", "Pentacarpellary syncarpous ovary with axile placentation"] },
      { id: "pea", label: "Pea (Pisum)", scientificName: "Pisum sativum", taxonomy: "Diadelphous (9)+1 • Marginal Placentation", petalColorHex: 0xec4899, diagnosticPoints: ["Diadelphous stamens fused into 2 bundles (9+1)", "Unilocular ovary with marginal placentation"] },
      { id: "brassica", label: "Mustard (Brassica)", scientificName: "Brassica campestris", taxonomy: "Tetradynamous • Parietal Placentation", petalColorHex: 0xeab308, diagnosticPoints: ["6 stamens (4 long inner + 2 short outer)", "Parietal placentation with false septum (replum)"] },
    ],
  }),
  "bio-12-ex12-controlled-pollination": () => ({
    spec: buildBiologySpec({
      id: "bio-12-ex12-controlled-pollination",
      badgeTitle: "Plant Breeder",
      badgeIcon: "🌾",
      whyItWorks: "Emasculation prevents self-pollination, bagging excludes stray foreign pollen, hand dusting ensures chosen cross parentage, and tagging tracks hybrid progeny.",
      keyTerms: [
        { term: "Emasculation", definition: "Careful removal of anthers from an unopened bisexual bud prior to dehiscence." },
        { term: "Bagging", definition: "Covering emasculated buds with perforated butter-paper bags to prevent contamination." },
      ],
      expectedResult: "Emasculation, bagging, controlled pollen dusting, re-bagging, and cross tagging were executed in exact NCERT sequence.",
      conclusion: "Controlled artificial hybridisation produces desired high-yield and disease-resistant crop hybrids.",
      mcqs: [
        { id: "m1", question: "When must emasculation be performed on a bisexual flower bud?", options: ["After fruit formation", "Before anther dehiscence", "After petals fall", "Only in unisexual female flowers"], correctIndex: 1, explanation: "Anthers must be removed before they burst and release self-pollen." },
      ],
    }),
    kind: "controlled_pollination",
    actionLabels: ["1. Emasculate Anthers with Forceps", "2. Cover Bud with Butter-Paper Bag", "3. Dust Selected Pollen on Stigma", "4. Re-bag & Tie Cross Tag"],
    specimens: [
      { id: "pea-cross", label: "Pea Bud (Bisexual Cross)", scientificName: "Pisum sativum", taxonomy: "Artificial Hybridisation", petalColorHex: 0xd946ef, diagnosticPoints: ["Remove immature anthers cleanly without injuring carpel", "Record female × male parentage & date on tag"] },
      { id: "hibiscus-cross", label: "Hibiscus Bud", scientificName: "Hibiscus rosa-sinensis", taxonomy: "Artificial Hybridisation", petalColorHex: 0xe11d48, diagnosticPoints: ["Large accessible anthers ideal for forceps emasculation practice"] },
    ],
  }),
  "bio-12-cbse-spot01-pollination-adaptations": () => ({
    spec: buildBiologySpec({
      id: "bio-12-cbse-spot01-pollination-adaptations",
      badgeTitle: "Pollination Ecologist",
      badgeIcon: "🐝",
      whyItWorks: "Flower colour, scent, nectar, anther mobility, and stigma surface co-evolve precisely with wind, insect, or bird vectors.",
      keyTerms: [
        { term: "Anemophily", definition: "Wind pollination (Maize): small dull flowers, light dry pollen, long feathery stigmas." },
        { term: "Entomophily", definition: "Insect pollination (Salvia): bright showy petals, fragrance, nectar, sticky pollen, lever stamens." },
      ],
      expectedResult: "Wind-pollinated Maize, insect-pollinated Salvia, and bird-pollinated Bignonia floral syndromes were contrasted clearly.",
      conclusion: "Floral morphology directly predicts its primary pollination agency.",
      mcqs: [
        { id: "m1", question: "Feathery stigmas and versatile anthers producing light dry pollen are adaptations for:", options: ["Insect pollination", "Wind pollination (Anemophily)", "Bird pollination", "Water pollination"], correctIndex: 1, explanation: "Maize and grasses rely on wind currents to transfer copious light pollen onto feathery silks." },
      ],
    }),
    kind: "pollination_agencies",
    actionLabels: ["Inspect Corolla & Nectar", "Examine Anther & Pollen Type", "Inspect Stigma Adaptations", "Verify Pollination Vector"],
    specimens: [
      { id: "maize", label: "Wind-Pollinated (Maize)", scientificName: "Zea mays", taxonomy: "Anemophily (Wind)", petalColorHex: 0xd9f99d, diagnosticPoints: ["Inconspicuous flowers lacking scent/nectar", "Exposed versatile anthers & copious light dry pollen", "Long feathery tassels (silks) trapping airborne pollen"] },
      { id: "salvia", label: "Insect-Pollinated (Salvia)", scientificName: "Salvia splendens", taxonomy: "Entomophily (Insects)", petalColorHex: 0x7c3aed, diagnosticPoints: ["Bright bilabiate corolla with landing platform & nectar", "Turn-pipe lever stamen dusts pollen onto bee's back"] },
      { id: "bignonia", label: "Bird-Pollinated (Bignonia)", scientificName: "Bignonia venusta", taxonomy: "Ornithophily (Birds)", petalColorHex: 0xf97316, diagnosticPoints: ["Bright orange-red sturdy tubular corolla, odourless", "Copious dilute sugary nectar for sunbirds/hummingbirds"] },
    ],
  }),
  "bio-12-cbse-spot10-symbiosis-parasitism": () => ({
    spec: buildBiologySpec({
      id: "bio-12-cbse-spot10-symbiosis-parasitism",
      badgeTitle: "Symbiosis Ecologist",
      badgeIcon: "🌿",
      whyItWorks: "Ecological associations span mutually beneficial symbiosis (+/+) in root nodules & lichens to total stem parasitism (+/−) in Cuscuta.",
      keyTerms: [
        { term: "Leghaemoglobin", definition: "Pink oxygen-scavenging pigment protecting nitrogenase inside legume root nodules." },
        { term: "Haustoria", definition: "Specialized sucking roots of Cuscuta penetrating host xylem and phloem." },
      ],
      expectedResult: "Mutualistic Rhizobium root nodules, algal-fungal Lichens, and parasitic Cuscuta haustoria were distinguished clearly.",
      conclusion: "Species interactions shape nutrient cycling and community fitness across ecosystems.",
      mcqs: [
        { id: "m1", question: "Cuscuta obtains water and nutrients from its host plant via specialized structures called:", options: ["Rhizoids", "Haustoria", "Mycorrhiza", "Pneumatophores"], correctIndex: 1, explanation: "Cuscuta lacks chlorophyll and sends haustoria straight into host vascular bundles." },
      ],
    }),
    kind: "symbiosis_parasitism",
    actionLabels: ["Inspect External Association", "Examine Host/Symbiont Interface", "Inspect Internal Cutaway", "Classify (+/+) vs (+/−)"],
    specimens: [
      { id: "nodules", label: "Legume Root Nodules", scientificName: "Rhizobium + Legume Root", taxonomy: "Mutualism (+/+)", petalColorHex: 0xf472b6, diagnosticPoints: ["Pinkish nodules containing leghaemoglobin", "Rhizobium fixes atmospheric N₂ into ammonia for host plant"] },
      { id: "lichen", label: "Lichen Thallus", scientificName: "Alga (Phycobiont) + Fungus (Mycobiont)", taxonomy: "Obligate Mutualism (+/+)", petalColorHex: 0x84cc16, diagnosticPoints: ["Alga synthesizes carbohydrates; fungus absorbs water/minerals & anchors", "Sensitive bio-indicator of SO₂ air pollution"] },
      { id: "cuscuta", label: "Cuscuta on Host Stem", scientificName: "Cuscuta reflexa (Dodder)", taxonomy: "Total Stem Parasitism (+/−)", petalColorHex: 0xeab308, diagnosticPoints: ["Yellow leafless non-photosynthetic twining stems", "Haustoria penetrate host xylem and phloem depriving host of nutrients"] },
    ],
  }),
};

const ZOOLOGY_12: Record<string, () => ZoologyLabConfig> = {
  "bio-12-ex14-disease-causing-organisms": () => ({
    spec: buildBiologySpec({
      id: "bio-12-ex14-disease-causing-organisms",
      badgeTitle: "Clinical Parasitologist",
      badgeIcon: "🦠",
      whyItWorks: "Identifying diagnostic morphology of protozoan, helminth, and fungal pathogens connects lab microscopy with human clinical symptoms.",
      keyTerms: [
        { term: "Sporozoite", definition: "Infective sickle-shaped stage of Plasmodium injected by female Anopheles mosquito." },
      ],
      expectedResult: "Entamoeba histolytica, Plasmodium vivax, male & female Ascaris lumbricoides, and Trichophyton were identified with symptoms.",
      conclusion: "Accurate pathogen spotting is essential for diagnosis and vector-control prevention.",
      mcqs: [
        { id: "m1", question: "Which disease is caused by Entamoeba histolytica?", options: ["Malaria", "Amoebiasis (Amoebic dysentery)", "Ascariasis", "Ringworm"], correctIndex: 1, explanation: "Entamoeba histolytica infects the human large intestine causing amoebic dysentery." },
      ],
    }),
    kind: "disease_pathogens",
    specimens: [
      { id: "entamoeba", label: "Entamoeba histolytica", scientificName: "Entamoeba histolytica", classification: "Protozoa • Causes Amoebiasis", bodyColorHex: 0xa855f7, clinicalOrEvolutionNote: "Transmitted via contaminated food/water (houseflies as mechanical carriers).", diagnosticFeatures: ["Single blunt lobopodium, cartwheel nucleus, ingested RBCs", "Symptoms: abdominal cramps, stools with excess mucus and blood clots"] },
      { id: "plasmodium", label: "Plasmodium vivax", scientificName: "Plasmodium vivax", classification: "Protozoa • Causes Malaria", bodyColorHex: 0xec4899, clinicalOrEvolutionNote: "Vector: Female Anopheles mosquito; toxic haemozoin causes cyclic high fever & chills.", diagnosticFeatures: ["Sickle-shaped sporozoite & signet-ring stage inside RBCs", "Symptoms: recurring high fever every 3–4 days with intense shivering"] },
      { id: "ascaris", label: "Ascaris lumbricoides", scientificName: "Ascaris lumbricoides", classification: "Aschelminthes • Causes Ascariasis", bodyColorHex: 0xfde68a, clinicalOrEvolutionNote: "Intestinal roundworm transmitted via faecally contaminated soil/vegetables.", diagnosticFeatures: ["Male shorter with curved tail & pineal setae; female longer with straight tail", "Symptoms: internal bleeding, anaemia, intestinal blockage"] },
      { id: "ringworm", label: "Ringworm (Trichophyton)", scientificName: "Trichophyton / Microsporum", classification: "Fungi • Causes Dermatomycosis", bodyColorHex: 0xf97316, clinicalOrEvolutionNote: "Contagious superficial fungal skin infection thriving in warm moist folds.", diagnosticFeatures: ["Septate branching hyphae & conidiospores", "Symptoms: dry scaly intensely itchy ring-shaped lesions on skin, nails & scalp"] },
    ],
  }),
  "bio-12-ex18-animal-adaptations-xeric-hydric": () => ({
    spec: buildBiologySpec({
      id: "bio-12-ex18-animal-adaptations-xeric-hydric",
      badgeTitle: "Adaptation Zoologist",
      badgeIcon: "🐪",
      whyItWorks: "Contrasting aquatic (hydric) and desert (xeric) vertebrates highlights how habitat physics shapes body form and physiology.",
      keyTerms: [{ term: "Streamlined Body", definition: "Spindle-shaped contour reducing hydrodynamic drag in swimming aquatic vertebrates." }],
      expectedResult: "Hydric adaptations (Rohu, Frog) and Xeric adaptations (Camel, Desert Lizard) were documented cleanly.",
      conclusion: "Morphological and physiological adaptations maximize survival under water abundance or severe aridity.",
      mcqs: [
        { id: "m1", question: "Which structure maintains buoyancy at varying water depths in bony fishes like Rohu?", options: ["Operculum", "Swim bladder (Air bladder)", "Lateral line", "Nictitating membrane"], correctIndex: 1, explanation: "Gas-filled swim bladder regulates hydrostatic buoyancy." },
      ],
    }),
    kind: "animal_adaptations",
    specimens: [
      { id: "rohu-hydric", label: "Rohu Fish (Hydric)", scientificName: "Labeo rohita", classification: "Aquatic Adaptation", bodyColorHex: 0x0ea5e9, clinicalOrEvolutionNote: "Streamlined spindle body, gills under operculum, swim bladder, and paired fins.", diagnosticFeatures: ["Hydrodynamic streamlined contour", "Gills for dissolved O₂ respiration & swim bladder"] },
      { id: "camel-xeric", label: "Camel (Xeric)", scientificName: "Camelus dromedarius", classification: "Desert Adaptation", bodyColorHex: 0xd97706, clinicalOrEvolutionNote: "Wide padded feet, closable nostrils, concentrated urine, and fat-storing hump.", diagnosticFeatures: ["Minimal sweating & highly concentrated urine", "Broad cushioned feet preventing sinking in hot sand"] },
    ],
  }),
  "bio-12-ex25-homologous-analogous-organs": () => ({
    spec: buildBiologySpec({
      id: "bio-12-ex25-homologous-analogous-organs",
      badgeTitle: "Evolutionary Biologist",
      badgeIcon: "🦇",
      whyItWorks: "Comparing underlying bone/developmental architecture separates common-ancestry homology from convergent-function analogy.",
      keyTerms: [
        { term: "Homologous Organs", definition: "Same anatomical/embryonic origin, different functions → Divergent Evolution." },
        { term: "Analogous Organs", definition: "Different anatomical origins, same function → Convergent Evolution." },
      ],
      expectedResult: "Vertebrate forelimbs & thorn/tendril pairs confirmed homology; insect vs bird wings & sweet potato vs potato confirmed analogy.",
      conclusion: "Comparative anatomy provides compelling evidence for both divergent and convergent evolution.",
      mcqs: [
        { id: "m1", question: "Thorns of Bougainvillea and tendrils of Cucurbita are examples of:", options: ["Analogous organs", "Homologous organs", "Vestigial organs", "Atavism"], correctIndex: 1, explanation: "Both arise from axillary buds (same origin) but serve defence vs climbing (divergent evolution)." },
      ],
    }),
    kind: "homologous_analogous",
    specimens: [
      { id: "forelimbs", label: "Homologous: Vertebrate Forelimbs", scientificName: "Human • Whale • Bat • Cheetah", classification: "Divergent Evolution (Same Origin)", bodyColorHex: 0x3b82f6, clinicalOrEvolutionNote: "Identical pentadactyl bone plan (humerus, radius-ulna, carpals, metacarpals, phalanges) adapted for grasping, swimming, flying, and running.", diagnosticFeatures: ["Common pentadactyl skeletal pattern (toggle X-Ray!)", "Different external functions → Divergent Evolution"] },
      { id: "thorn-tendril", label: "Homologous: Thorn & Tendril", scientificName: "Bougainvillea & Cucurbita", classification: "Plant Homology (Divergent)", bodyColorHex: 0x16a34a, clinicalOrEvolutionNote: "Both develop from axillary stem buds but diverge into defensive thorn vs climbing tendril.", diagnosticFeatures: ["Same axillary bud anatomical origin", "Different protective vs climbing functions"] },
      { id: "wings", label: "Analogous: Insect & Bird Wings", scientificName: "Butterfly Wing vs Bird Wing", classification: "Convergent Evolution (Same Function)", bodyColorHex: 0xf59e0b, clinicalOrEvolutionNote: "Insect wing is an exoskeleton chitin fold; bird wing is a feathered vertebrate forelimb—both evolved independently for flight.", diagnosticFeatures: ["Completely different embryonic & anatomical origins", "Converged on aerial flight"] },
      { id: "tubers", label: "Analogous: Sweet Potato & Potato", scientificName: "Ipomoea batatas vs Solanum tuberosum", classification: "Plant Analogy (Convergent)", bodyColorHex: 0xd97706, clinicalOrEvolutionNote: "Sweet potato is a root modification while potato is a stem modification—both store starch underground.", diagnosticFeatures: ["Different organ origins (Root vs Stem)", "Identical underground food storage function"] },
    ],
  }),
  "bio-state-human-anatomy-systems": () => ({
    spec: buildBiologySpec({
      id: "bio-state-human-anatomy-systems",
      badgeTitle: "Human Systems Specialist",
      badgeIcon: "🫀",
      whyItWorks: "Inspecting all 5 prescribed human organ-system models builds mastery of systemic vasculature, alimentary anatomy, and urinogenital structure for IPE Part-I exams.",
      keyTerms: [
        { term: "Aortic Arch", definition: "Major systemic arterial arch giving off carotid and subclavian arteries." },
        { term: "Hepatic Portal Vein", definition: "Vein transporting absorbed nutrients from gut capillaries directly into liver sinusoids." },
      ],
      expectedResult: "Digestive, Arterial, Venous, Male Urinogenital, and Female Urinogenital systems were identified with 4+ exam labels each.",
      conclusion: "Coordinated organ systems maintain nutrient absorption, systemic circulation, excretion, and reproduction.",
      mcqs: [
        { id: "m1", question: "Which blood vessel carries oxygenated blood from the left ventricle to the systemic body?", options: ["Superior vena cava", "Aortic arch & Dorsal aorta", "Hepatic portal vein", "Pulmonary vein"], correctIndex: 1, explanation: "The aortic arch branches into carotid, subclavian, and dorsal aorta supplying systemic organs." },
      ],
    }),
    kind: "human_skeleton",
    specimens: [
      { id: "hum-dig", label: "Human: Digestive System (QB #7)", scientificName: "Homo sapiens", classification: "BIEAP Book p. 68 (PDF p. 80)", bodyColorHex: 0xd97706, clinicalOrEvolutionNote: "Alimentary canal with liver, gall bladder, stomach, pancreas, small & large intestines, appendix & rectum.", diagnosticFeatures: ["Stomach, Liver & Gall Bladder", "Pancreas & Duodenum", "Small Intestine, Large Intestine, Appendix & Rectum"] },
      { id: "hum-art", label: "Human: Arterial System (QB #8)", scientificName: "Homo sapiens", classification: "BIEAP Book p. 69 (PDF p. 81)", bodyColorHex: 0xdc2626, clinicalOrEvolutionNote: "Systemic arterial tree distributing oxygenated blood from the aortic arch to head, limbs, viscera & legs.", diagnosticFeatures: ["Aortic Arch, Common Carotid & Subclavian Arteries", "Dorsal Aorta, Coeliac & Renal Arteries", "Common Iliac Arteries"] },
      { id: "hum-ven", label: "Human: Venous System (QB #9)", scientificName: "Homo sapiens", classification: "BIEAP Book p. 70 (PDF p. 82)", bodyColorHex: 0x2563eb, clinicalOrEvolutionNote: "Systemic venous return via Superior & Inferior Vena Cava plus Hepatic Portal circulation.", diagnosticFeatures: ["Internal & External Jugular Veins → Superior Vena Cava", "Hepatic Portal Vein & Renal Veins", "Common Iliac Veins → Inferior Vena Cava"] },
      { id: "hum-male", label: "Human: Male Urinogenital System (QB #10)", scientificName: "Homo sapiens (Male)", classification: "BIEAP Book p. 71 (PDF p. 83)", bodyColorHex: 0x0284c7, clinicalOrEvolutionNote: "Urinary bladder, prostate gland, seminal vesicles, ejaculatory duct, urethra, corpus spongiosum & glans penis.", diagnosticFeatures: ["Urinary Bladder, Seminal Vesicle & Prostate Gland", "Ejaculatory Duct & Urethra", "Corpus Spongiosum & Urethral Meatus"] },
      { id: "hum-fem", label: "Human: Female Urinogenital System (QB #11)", scientificName: "Homo sapiens (Female)", classification: "BIEAP Book p. 72 (PDF p. 84)", bodyColorHex: 0xdb2777, clinicalOrEvolutionNote: "Paired ovaries, Fallopian tubes, muscular uterus, cervix, vagina & urinary bladder.", diagnosticFeatures: ["Paired Ovaries & Fallopian Tubes", "Uterus, Cervix & Vagina", "Urinary Bladder & Clitoris"] },
    ],
  }),
};

const GENETICS_12: Record<string, () => GeneticsLabConfig> = {
  "bio-12-ex09-mendel-segregation": () => ({
    spec: buildBiologySpec({
      id: "bio-12-ex09-mendel-segregation",
      badgeTitle: "Mendelian Geneticist",
      badgeIcon: "🫛",
      whyItWorks: "Blind random sampling of equal dominant (Y) and recessive (y) beads simulates gametic segregation and random fertilization.",
      keyTerms: [{ term: "Law of Segregation", definition: "Allele pairs separate cleanly during meiosis so each gamete receives only one allele." }],
      expectedResult: "Over 64+ random draws, F₂ offspring converged closely to 3 Yellow : 1 Green (1 YY : 2 Yy : 1 yy).",
      conclusion: "Random allele segregation and fertilization reproduce Mendel's monohybrid ratios.",
      mcqs: [
        { id: "m1", question: "Expected F₂ genotypic ratio in a Mendelian monohybrid cross is:", options: ["3 : 1", "1 : 2 : 1", "9 : 3 : 3 : 1", "1 : 1"], correctIndex: 1, explanation: "1 Homozygous dominant (YY) : 2 Heterozygous (Yy) : 1 Homozygous recessive (yy)." },
      ],
    }),
    kind: "monohybrid_segregation",
  }),
  "bio-12-ex10-mendel-independent-assortment": () => ({
    spec: buildBiologySpec({
      id: "bio-12-ex10-mendel-independent-assortment",
      badgeTitle: "Dihybrid Analyst",
      badgeIcon: "🧬",
      whyItWorks: "Simultaneous blind draws from two independent allele pairs produce all four gamete classes in equal frequency, yielding 9:3:3:1.",
      keyTerms: [{ term: "Independent Assortment", definition: "Unlinked gene pairs segregate independently during Metaphase I alignment." }],
      expectedResult: "64+ dihybrid bead draws converged cleanly toward the expected 9 : 3 : 3 : 1 phenotypic ratio.",
      conclusion: "Independent assortment creates novel recombinant phenotypes in F₂ progeny.",
      mcqs: [
        { id: "m1", question: "What is the expected F₂ phenotypic ratio for a Mendelian dihybrid cross?", options: ["3 : 1", "1 : 2 : 1", "9 : 3 : 3 : 1", "2 : 1"], correctIndex: 2, explanation: "Two unlinked traits combine as (3:1) × (3:1) = 9 : 3 : 3 : 1." },
      ],
    }),
    kind: "dihybrid_assortment",
  }),
  "bio-12-ex11-pedigree-charts": () => ({
    spec: buildBiologySpec({
      id: "bio-12-ex11-pedigree-charts",
      badgeTitle: "Human Pedigree Detective",
      badgeIcon: "👪",
      whyItWorks: "Tracing generational skipping and sex ratios across standardized human family trees reveals autosomal vs X-linked inheritance.",
      keyTerms: [
        { term: "Criss-Cross Inheritance", definition: "X-linked recessive transmission from affected grandfather → carrier daughter → affected grandson." },
      ],
      expectedResult: "Autosomal dominant (tongue rolling), autosomal recessive (attached earlobes), and X-linked recessive (colour blindness) pedigrees were solved accurately.",
      conclusion: "Pedigree analysis enables genetic counselling without experimental human crosses.",
      mcqs: [
        { id: "m1", question: "If two unaffected parents have an affected child, the trait is most likely:", options: ["Autosomal dominant", "Recessive (parents are heterozygous carriers)", "Y-linked", "Cytoplasmic"], correctIndex: 1, explanation: "Recessive alleles can stay hidden in unaffected heterozygous carriers (Aa × Aa → aa)." },
      ],
    }),
    kind: "pedigree_charts",
  }),
};

const ECOLOGY_12: Record<string, () => EcologyLabConfig> = {
  "bio-12-ex23-plant-population-density": () => ({
    spec: buildBiologySpec({
      id: "bio-12-ex23-plant-population-density",
      badgeTitle: "Field Population Ecologist",
      badgeIcon: "🌿",
      whyItWorks: "Counting individuals inside multiple random 1 m × 1 m quadrats gives an unbiased statistical estimate of species density per square metre.",
      keyTerms: [{ term: "Population Density (D)", definition: "Average number of individuals of a species per unit area: D = S / Q." }],
      expectedResult: "Random 1 m² quadrat throws across 4 meadow species yielded accurate Density (individuals/m²) in the NCERT table.",
      conclusion: "Quadrat sampling quantifies plant abundance efficiently without counting an entire ecosystem.",
      mcqs: [
        { id: "m1", question: "If 35 individuals of Species A occur across 5 random 1 m² quadrats, what is its population density?", options: ["5 /m²", "7 /m²", "35 /m²", "175 /m²"], correctIndex: 1, explanation: "Density D = S / Q = 35 / 5 = 7 individuals per m²." },
      ],
    }),
    kind: "quadrat_density",
    sampleSites: [{ id: "meadow", label: "Meadow Plot", primaryValue: "1 m × 1 m Quadrat", detail: "Throw random quadrats across the 3D field.", tintHex: 0x4d7c0f }],
  }),
  "bio-12-ex24-plant-population-frequency": () => ({
    spec: buildBiologySpec({
      id: "bio-12-ex24-plant-population-frequency",
      badgeTitle: "Community Dispersion Analyst",
      badgeIcon: "🗺️",
      whyItWorks: "Recording species presence/absence across random quadrats measures uniformity of spatial dispersion across the habitat.",
      keyTerms: [{ term: "Percentage Frequency (F)", definition: "F = (Quadrats with species present / Total quadrats studied) × 100." }],
      expectedResult: "Widely distributed Species A showed highest % frequency while clustered Species D showed lower % frequency.",
      conclusion: "Percentage frequency reveals whether plant populations are uniformly dispersed or clumped.",
      mcqs: [
        { id: "m1", question: "A species is found in 4 out of 10 sampled quadrats. What is its percentage frequency?", options: ["4%", "25%", "40%", "60%"], correctIndex: 2, explanation: "F = (4 / 10) × 100 = 40%." },
      ],
    }),
    kind: "quadrat_frequency",
    sampleSites: [{ id: "meadow", label: "Meadow Plot", primaryValue: "1 m × 1 m Quadrat", detail: "Record presence/absence across random quadrats.", tintHex: 0x4d7c0f }],
  }),
  "bio-12-ex15-soil-texture": () => ({
    spec: buildBiologySpec({
      id: "bio-12-ex15-soil-texture",
      badgeTitle: "Soil Scientist",
      badgeIcon: "🪨",
      whyItWorks: "Relative mass fractions of sand (2–0.05 mm), silt (0.05–0.002 mm), and clay (<0.002 mm) classify soil on the NCERT Textural Triangle.",
      keyTerms: [{ term: "Loamy Soil", definition: "Balanced blend of ~40% sand, 40% silt, and 20% clay optimal for plant growth." }],
      expectedResult: "Garden soil classified as Loam, roadside soil as Sandy Loam, and pond bank soil as Clayey.",
      conclusion: "Soil texture directly controls root aeration, drainage, and nutrient availability.",
      mcqs: [
        { id: "m1", question: "Which soil particle fraction has the smallest diameter (<0.002 mm)?", options: ["Gravel", "Sand", "Silt", "Clay"], correctIndex: 3, explanation: "Clay particles are colloidal (<0.002 mm)." },
      ],
    }),
    kind: "soil_texture",
    sampleSites: [
      { id: "garden", label: "Garden Soil (Loam)", primaryValue: "42% Sand • 38% Silt • 20% Clay", detail: "Balanced texture ideal for aeration and moisture retention.", tintHex: 0x78350f },
      { id: "roadside", label: "Roadside Soil (Sandy)", primaryValue: "76% Sand • 16% Silt • 8% Clay", detail: "Coarse rapid-draining soil with lower humus.", tintHex: 0xd97706 },
      { id: "pond", label: "Pond Bank Soil (Clayey)", primaryValue: "18% Sand • 28% Silt • 54% Clay", detail: "Fine sticky particles with high capillary retention.", tintHex: 0x57534e },
    ],
  }),
  "bio-12-ex16-soil-water-holding": () => ({
    spec: buildBiologySpec({
      id: "bio-12-ex16-soil-water-holding",
      badgeTitle: "Edaphic Hydrologist",
      badgeIcon: "💧",
      whyItWorks: "Fine capillary micropores in humus-rich loam and clay retain far more capillary water after gravitational drainage than coarse sand.",
      keyTerms: [{ term: "Capillary Water", definition: "Water held in narrow soil pores available for absorption by plant root hairs." }],
      expectedResult: "Garden loam retained ~54% water vs ~24% in sandy roadside soil.",
      conclusion: "Higher clay and organic humus content increases soil water-holding capacity.",
      mcqs: [
        { id: "m1", question: "Which soil water fraction is directly available to plant roots?", options: ["Gravitational water", "Capillary water", "Hygroscopic water", "Chemically bound water"], correctIndex: 1, explanation: "Capillary water remains in soil micropores after gravitational drainage." },
      ],
    }),
    kind: "soil_whc",
    sampleSites: [
      { id: "garden", label: "Garden Loam Soil", primaryValue: "WHC = 54.2%", detail: "Rich organic humus & balanced micropores hold abundant capillary water.", tintHex: 0x713f12 },
      { id: "roadside", label: "Roadside Sandy Soil", primaryValue: "WHC = 24.5%", detail: "Large macropores allow rapid gravitational water loss.", tintHex: 0xca8a04 },
    ],
  }),
  "bio-12-ex17-plant-adaptations-xeric-hydric": () => ({
    spec: buildBiologySpec({
      id: "bio-12-ex17-plant-adaptations-xeric-hydric",
      badgeTitle: "Ecological Botanist",
      badgeIcon: "🌵",
      whyItWorks: "Xeric plants evolve thick cuticles, spines, and sunken stomata to curb transpiration, whereas hydric plants evolve spongy aerenchyma for buoyancy.",
      keyTerms: [{ term: "Aerenchyma", definition: "Air-filled spongy parenchyma giving buoyancy and oxygen diffusion in aquatic plants." }],
      expectedResult: "Opuntia/Calotropis xeric features and Hydrilla/Eichhornia hydric features were contrasted clearly.",
      conclusion: "Water availability drives striking anatomical divergence in stems, leaves, and stomata.",
      mcqs: [
        { id: "m1", question: "Sunken stomata and thick waxy cuticle are hallmark adaptations of:", options: ["Hydrophytes", "Xerophytes", "Mesophytes", "Algae"], correctIndex: 1, explanation: "Xerophytes minimize transpirational water loss in arid deserts." },
      ],
    }),
    kind: "plant_adaptations",
    sampleSites: [
      { id: "opuntia", label: "Opuntia (Xerophyte)", primaryValue: "Spines + Succulent Phylloclade", detail: "Thick cuticle, sunken stomata, and water-storing mucilage parenchyma.", tintHex: 0x15803d },
      { id: "eichhornia", label: "Eichhornia (Hydrophyte)", primaryValue: "Bulbous Aerenchyma Petioles", detail: "Air chambers provide buoyancy; waxy floating blades & root pockets.", tintHex: 0x0ea5e9 },
    ],
  }),
  "bio-12-ex19-ph-water-soil": () => ({
    spec: buildBiologySpec({
      id: "bio-12-ex19-ph-water-soil",
      badgeTitle: "Environmental Chemist",
      badgeIcon: "🧪",
      whyItWorks: "Universal pH indicator changes across the full spectrum (red acidic → green neutral → violet alkaline) matching soil/water H⁺ concentration.",
      keyTerms: [{ term: "Universal Indicator", definition: "Dye blend displaying distinct colours across pH 1–14." }],
      expectedResult: "Garden soil filtrate measured neutral (~pH 6.8), pond water slightly alkaline (~pH 7.8), and acid-treated soil acidic (~pH 5.2).",
      conclusion: "pH testing predicts nutrient solubility and aquatic habitability.",
      mcqs: [
        { id: "m1", question: "What colour does universal pH indicator display in neutral pH 7.0 water?", options: ["Bright red", "Green", "Deep violet", "Dark blue"], correctIndex: 1, explanation: "Neutral pH 7.0 yields a clear green hue with universal indicator." },
      ],
    }),
    kind: "soil_water_ph",
    sampleSites: [
      { id: "garden", label: "Garden Soil Filtrate", primaryValue: "pH 6.8 (Optimal Neutral)", detail: "Universal indicator turns fresh green — optimal for crop mineral uptake.", tintHex: 0x22c55e },
      { id: "pond", label: "Pond Water Sample", primaryValue: "pH 7.8 (Mildly Alkaline)", detail: "Indicator shifts blue-green due to dissolved bicarbonates & photosynthesis.", tintHex: 0x06b6d4 },
      { id: "acidic", label: "Industrial Runoff Soil", primaryValue: "pH 5.0 (Acidic)", detail: "Indicator turns orange-yellow indicating acidic leaching.", tintHex: 0xf97316 },
    ],
  }),
  "bio-12-ex20-water-turbidity": () => ({
    spec: buildBiologySpec({
      id: "bio-12-ex20-water-turbidity",
      badgeTitle: "Water Quality Analyst",
      badgeIcon: "🌊",
      whyItWorks: "Lowering a black-and-white Secchi disc measures euphotic light penetration inversely proportional to suspended silt and plankton turbidity.",
      keyTerms: [{ term: "Secchi Disc Depth", definition: "Mean depth at which the black-and-white disc disappears and reappears vertically in water." }],
      expectedResult: "Tap water showed clear transparency, pond water moderate turbidity, and muddy runoff very low Secchi visibility.",
      conclusion: "High turbidity restricts underwater photosynthesis and degrades aquatic habitat quality.",
      mcqs: [
        { id: "m1", question: "A very shallow Secchi disc disappearance depth indicates:", options: ["Crystal clear water", "High water turbidity", "Zero suspended solids", "Pure distilled water"], correctIndex: 1, explanation: "Suspended particles scatter light rapidly, hiding the Secchi disc at shallow depth." },
      ],
    }),
    kind: "water_turbidity",
    sampleSites: [
      { id: "tap", label: "Tap Water (Low Turbidity)", primaryValue: "Clear • High Light Penetration", detail: "Secchi disc remains sharply visible to the bottom.", tintHex: 0x38bdf8 },
      { id: "pond", label: "Pond Water (Moderate)", primaryValue: "Secchi Depth ~42 cm", detail: "Suspended algae and fine organic detritus partially scatter light.", tintHex: 0x65a30d },
      { id: "muddy", label: "Muddy Runoff (High Turbidity)", primaryValue: "Secchi Depth ~9 cm", detail: "Heavy silt sediment settles thickly at the cylinder base.", tintHex: 0x92400e },
    ],
  }),
  "bio-12-ex22-spm-in-air": () => ({
    spec: buildBiologySpec({
      id: "bio-12-ex22-spm-in-air",
      badgeTitle: "Air Quality Monitor",
      badgeIcon: "🍃",
      whyItWorks: "Washing dust off traced broad leaves into a pre-weighed dish quantifies airborne Suspended Particulate Matter (SPM) per cm² of foliage.",
      keyTerms: [{ term: "SPM (mg/cm²)", definition: "Mass of settled airborne particulate matter per unit leaf surface area." }],
      expectedResult: "Highway roadside leaves carried over 5× higher particulate dust load (mg/cm²) than urban park leaves.",
      conclusion: "Roadside vegetation traps substantial vehicular particulate pollution.",
      mcqs: [
        { id: "m1", question: "How is leaf surface area measured in NCERT Exercise 22?", options: ["Using a thermometer", "Tracing leaf outline on 1 cm² graph paper", "Weighing fresh leaf", "Using a Secchi disc"], correctIndex: 1, explanation: "Counting squares inside the leaf outline on cm-grid graph paper yields accurate area in cm²." },
      ],
    }),
    kind: "air_spm",
    sampleSites: [
      { id: "highway", label: "Busy Traffic Junction Leaves", primaryValue: "SPM = 0.68 mg/cm² (High)", detail: "Heavy grey soot & road-dust deposition clogging stomatal surfaces.", tintHex: 0x64748b },
      { id: "park", label: "Botanical Park Leaves", primaryValue: "SPM = 0.11 mg/cm² (Low)", detail: "Clean foliage with minimal particulate load.", tintHex: 0x22c55e },
    ],
  }),
};

export const Biology12LabRenderer: React.FC<{ experimentId: string }> = ({ experimentId }) => {
  if (MICROSCOPY_12[experimentId]) {
    return <MicroscopyWorkbench3DLab config={MICROSCOPY_12[experimentId]()} />;
  }
  if (PHYSIOLOGY_12[experimentId]) {
    return <PlantPhysiology3DLab config={PHYSIOLOGY_12[experimentId]()} />;
  }
  if (BOTANY_12[experimentId]) {
    return <BotanyDissection3DLab config={BOTANY_12[experimentId]()} />;
  }
  if (ZOOLOGY_12[experimentId]) {
    return <ZoologyAnatomy3DLab config={ZOOLOGY_12[experimentId]()} />;
  }
  if (GENETICS_12[experimentId]) {
    return <GeneticsPedigree3DLab config={GENETICS_12[experimentId]()} />;
  }
  if (ECOLOGY_12[experimentId]) {
    return <EcologyField3DLab config={ECOLOGY_12[experimentId]()} />;
  }
  return null;
};

export const CLASS12_RENDERED_IDS = [
  ...Object.keys(MICROSCOPY_12),
  ...Object.keys(PHYSIOLOGY_12),
  ...Object.keys(BOTANY_12),
  ...Object.keys(ZOOLOGY_12),
  ...Object.keys(GENETICS_12),
  ...Object.keys(ECOLOGY_12),
];
