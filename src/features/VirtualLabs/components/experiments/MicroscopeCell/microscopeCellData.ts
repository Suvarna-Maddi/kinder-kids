export type CellSpecimenId = "plant" | "animal";
export type MicroscopeViewMode = "microscope" | "model3d" | "compare";
export type MagnificationLevel = 40 | 100 | 400 | 1000;

export interface PrepStep {
  id: number;
  title: string;
  actionLabel: string;
  detail: string;
}

export interface SpecimenInfo {
  id: CellSpecimenId;
  name: string;
  subtitle: string;
  stainName: string;
  stainColor: string;
  imageUrl: string;
  attribution: string;
  license: string;
  naturalShape: string;
  optimalFocus: number; // 0-100
  prepSteps: PrepStep[];
}

export interface OrganelleInfo {
  id: string;
  name: string;
  inPlant: boolean;
  inAnimal: boolean;
  color: string;
  analogy: string;
  functionText: string;
  microscopeNote: string;
}

export const SPECIMENS: Record<CellSpecimenId, SpecimenInfo> = {
  plant: {
    id: "plant",
    name: "Onion Epidermal Cells",
    subtitle: "Plant Cell (Allium cepa)",
    stainName: "Iodine Solution",
    stainColor: "#b45309",
    imageUrl: "/images/microscopy/onion-epidermis.jpg",
    attribution: "Wikimedia Commons — File:Onion_cells.jpg",
    license: "CC BY-SA 4.0",
    naturalShape: "Rigid rectangular brick-like shape with thick cellulose walls",
    optimalFocus: 68,
    prepSteps: [
      {
        id: 0,
        title: "Peel Onion Skin",
        actionLabel: "Peel Thin Layer",
        detail: "Use forceps to peel a single-cell-thick transparent layer from an onion bulb.",
      },
      {
        id: 1,
        title: "Place on Glass Slide",
        actionLabel: "Place on Slide",
        detail: "Lay the thin epidermal layer flat in a drop of water on a clean glass slide.",
      },
      {
        id: 2,
        title: "Add Iodine Stain",
        actionLabel: "Add Iodine Drop",
        detail: "Add 1 drop of iodine solution so the cell walls and nuclei stand out clearly.",
      },
      {
        id: 3,
        title: "Coverslip & Mount",
        actionLabel: "Mount on Stage",
        detail: "Lower the coverslip at 45° to avoid air bubbles, then clip the slide onto the stage.",
      },
    ],
  },
  animal: {
    id: "animal",
    name: "Human Cheek Epithelial Cells",
    subtitle: "Animal Cell (Oral Mucosa)",
    stainName: "Methylene Blue",
    stainColor: "#2563eb",
    imageUrl: "/images/microscopy/cheek-cells.jpg",
    attribution: "Wikimedia Commons — File:Cheekcells_stained.jpg",
    license: "CC BY-SA 3.0",
    naturalShape: "Flexible, irregular rounded shape with no rigid cell wall",
    optimalFocus: 54,
    prepSteps: [
      {
        id: 0,
        title: "Collect Cheek Swab",
        actionLabel: "Swab Gently",
        detail: "Gently rub a clean cotton swab along the inside of the cheek to collect loose cells.",
      },
      {
        id: 1,
        title: "Smear on Glass Slide",
        actionLabel: "Smear on Slide",
        detail: "Roll the swab across the center of a clean glass slide to transfer the cells.",
      },
      {
        id: 2,
        title: "Add Methylene Blue",
        actionLabel: "Add Blue Stain",
        detail: "Add 1 drop of methylene blue stain so the dark blue nucleus and membrane are visible.",
      },
      {
        id: 3,
        title: "Coverslip & Mount",
        actionLabel: "Mount on Stage",
        detail: "Place the coverslip gently over the drop and secure the slide with stage clips.",
      },
    ],
  },
};

export const ORGANELLES: OrganelleInfo[] = [
  {
    id: "cell_wall",
    name: "Cell Wall",
    inPlant: true,
    inAnimal: false,
    color: "#15803d",
    analogy: "Castle Wall",
    functionText: "A rigid outer layer made of cellulose that gives plant cells their boxy shape and protects them.",
    microscopeNote: "Clearly visible under a school light microscope at 100×–400×.",
  },
  {
    id: "cell_membrane",
    name: "Cell Membrane",
    inPlant: true,
    inAnimal: true,
    color: "#d97706",
    analogy: "Security Gate",
    functionText: "A flexible thin boundary that controls what enters and leaves the cell (water, nutrients, waste).",
    microscopeNote: "Visible as the outer edge of stained cheek cells at 400×.",
  },
  {
    id: "nucleus",
    name: "Nucleus & Nucleolus",
    inPlant: true,
    inAnimal: true,
    color: "#7c3aed",
    analogy: "Control Center / Brain",
    functionText: "Stores the cell's DNA instructions and directs growth, repair, and cell division.",
    microscopeNote: "Clearly visible as a dark stained dot in both onion and cheek cells.",
  },
  {
    id: "vacuole",
    name: "Large Central Vacuole",
    inPlant: true,
    inAnimal: false,
    color: "#0284c7",
    analogy: "Water Tank",
    functionText: "Stores water, sap, and nutrients. When full, it pushes against the cell wall to keep plants upright.",
    microscopeNote: "Fills most of the plant cell interior (animal cells only have tiny vesicles).",
  },
  {
    id: "chloroplast",
    name: "Chloroplasts",
    inPlant: true,
    inAnimal: false,
    color: "#16a34a",
    analogy: "Solar Panels",
    functionText: "Contain green chlorophyll and stacked thylakoids (grana) that capture sunlight to make glucose.",
    microscopeNote: "Visible in green leaf cells (like Elodea); onion bulb cells grow underground so they lack them.",
  },
  {
    id: "mitochondria",
    name: "Mitochondria",
    inPlant: true,
    inAnimal: true,
    color: "#dc2626",
    analogy: "Power Plants",
    functionText: "Convert sugar and oxygen into usable ATP energy to power all cell activities.",
    microscopeNote: "Too small for a standard school light microscope — shown in the 3D Cutaway Model.",
  },
  {
    id: "er",
    name: "Rough ER",
    inPlant: true,
    inAnimal: true,
    color: "#4f46e5",
    analogy: "Protein Factory",
    functionText: "Flattened interconnected membrane sheets (cisternae) wrapped around the nucleus and studded with ribosomes that synthesize and fold proteins.",
    microscopeNote: "Requires an electron microscope — shown in the 3D Cutaway Model.",
  },
  {
    id: "smooth_er",
    name: "Smooth ER",
    inPlant: true,
    inAnimal: true,
    color: "#0ea5e9",
    analogy: "Lipid Pipeline",
    functionText: "A branching tubular membrane network (without ribosomes) connected to the Rough ER that makes lipids and detoxifies substances.",
    microscopeNote: "Requires an electron microscope — shown in the 3D Cutaway Model.",
  },
  {
    id: "golgi",
    name: "Golgi Apparatus",
    inPlant: true,
    inAnimal: true,
    color: "#ea580c",
    analogy: "Post Office",
    functionText: "Packages, sorts, and ships proteins and molecules to where they are needed.",
    microscopeNote: "Requires an electron microscope — shown in the 3D Cutaway Model.",
  },
  {
    id: "ribosomes",
    name: "Ribosomes",
    inPlant: true,
    inAnimal: true,
    color: "#475569",
    analogy: "Tiny Builders",
    functionText: "Microscopic protein factories that read DNA instructions to assemble proteins.",
    microscopeNote: "Requires an electron microscope — shown in the 3D Cutaway Model.",
  },
  {
    id: "lysosomes",
    name: "Lysosomes & Vesicles",
    inPlant: false,
    inAnimal: true,
    color: "#be123c",
    analogy: "Recycling Crew",
    functionText: "Membrane-bound sacs containing digestive enzymes that break down worn-out cell parts and transport cargo.",
    microscopeNote: "Requires an electron microscope — shown in the 3D Cutaway Model.",
  },
  {
    id: "centrosome",
    name: "Centrosome & Centrioles",
    inPlant: false,
    inAnimal: true,
    color: "#ca8a04",
    analogy: "Cell Organizer",
    functionText: "A pair of perpendicular barrel-shaped centrioles near the nucleus that organize microtubules during cell division.",
    microscopeNote: "Requires an electron microscope — shown in the 3D Cutaway Model.",
  },
  {
    id: "cytoskeleton",
    name: "Cytoskeleton",
    inPlant: true,
    inAnimal: true,
    color: "#64748b",
    analogy: "Internal Scaffolding",
    functionText: "A network of protein filaments and microtubules that gives the flexible animal cell its shape and acts as tracks for vesicles.",
    microscopeNote: "Visible with fluorescence microscopy — shown in the 3D Cutaway Model.",
  },
];

export const COMPARISON_ROWS = [
  { feature: "Cell Shape", plant: "Fixed, rectangular / hexagonal", animal: "Flexible, irregular / rounded" },
  { feature: "Cell Wall (Cellulose)", plant: "Present (rigid outer wall)", animal: "Absent" },
  { feature: "Cell Membrane", plant: "Present (inside cell wall)", animal: "Present (outer boundary)" },
  { feature: "Nucleus & Nucleolus", plant: "Present (often pushed to side)", animal: "Present (usually near center)" },
  { feature: "Vacuole", plant: "One huge central vacuole", animal: "Small temporary vesicles only" },
  { feature: "Chloroplasts", plant: "Present in green plant cells", animal: "Absent" },
  { feature: "Mitochondria, ER & Golgi", plant: "Present", animal: "Present" },
  { feature: "Lysosomes", plant: "Rare / handled by vacuole", animal: "Present" },
];
