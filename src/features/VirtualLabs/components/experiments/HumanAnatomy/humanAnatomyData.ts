export type OrganId =
  | "brain"
  | "spinalCord"
  | "heart"
  | "lungs"
  | "liver"
  | "stomach"
  | "pancreas"
  | "spleen"
  | "kidneys"
  | "smallIntestine"
  | "largeIntestine"
  | "bladder";

export type SystemId =
  | "all"
  | "circulatory"
  | "respiratory"
  | "digestive"
  | "nervous"
  | "urinary"
  | "skeletal"
  | "muscular"
  | "endocrine"
  | "immune";

export interface OrganInfo {
  id: OrganId;
  name: string;
  system: Exclude<SystemId, "all">;
  biologicalNature: string;
  structure: string;
  location: string;
  functions: string[];
  facts: string[];
  relatedOrgans: string[];
  animationLabel: string;
  color: string;
  cameraTarget: [number, number, number];
  cameraPos: [number, number, number];
  difficulty: "beginner" | "intermediate" | "advanced";
}

export const ORGANS: Record<OrganId, OrganInfo> = {
  brain: {
    id: "brain",
    name: "Brain",
    system: "nervous",
    biologicalNature: "Vital nervous-system control organ",
    structure: "Left & right cerebral hemispheres, cerebellum, and brainstem",
    location: "Inside the skull (cranial cavity)",
    functions: [
      "Controls thinking, memory, emotions, and decision-making",
      "Coordinates voluntary movement and balance",
      "Regulates breathing, heart rate, and reflexes",
    ],
    facts: [
      "Contains ~86 billion neurons firing electrical signals",
      "Uses about 20% of the body's total oxygen and energy",
    ],
    relatedOrgans: ["Spinal Cord", "Heart", "Lungs"],
    animationLabel: "Neural Signal Pulses",
    color: "#f472b6",
    cameraTarget: [0, 1.56, 0.02],
    cameraPos: [0, 1.62, 0.72],
    difficulty: "beginner",
  },
  spinalCord: {
    id: "spinalCord",
    name: "Spinal Cord",
    system: "nervous",
    biologicalNature: "Central nervous-system nerve bundle",
    structure: "Tubular bundle of nervous tissue protected by vertebrae",
    location: "Inside the vertebral column (back)",
    functions: [
      "Carries nerve messages between the brain and the body",
      "Controls fast protective reflexes",
    ],
    facts: [
      "About 45 cm long in adults",
      "Protected by 33 interlocking vertebrae",
    ],
    relatedOrgans: ["Brain", "Muscular System"],
    animationLabel: "Nerve Impulse Transmission",
    color: "#fbbf24",
    cameraTarget: [0, 0.95, -0.06],
    cameraPos: [0.45, 1.05, -0.95],
    difficulty: "intermediate",
  },
  heart: {
    id: "heart",
    name: "Heart",
    system: "circulatory",
    biologicalNature: "Muscular pumping organ",
    structure: "Four chambers (two atria, two ventricles) with valves and aorta",
    location: "Center-left of the chest, between the lungs",
    functions: [
      "Pumps oxygen-rich blood to the body and oxygen-poor blood to the lungs",
      "Maintains steady blood pressure through rhythmic contractions",
    ],
    facts: [
      "Beats ~100,000 times every day",
      "Has 4 chambers: left & right atria and ventricles",
    ],
    relatedOrgans: ["Lungs", "Kidneys", "Brain"],
    animationLabel: "Rhythmic Heartbeat & Blood Flow",
    color: "#ef4444",
    cameraTarget: [0.03, 1.08, 0.06],
    cameraPos: [0.15, 1.12, 0.78],
    difficulty: "beginner",
  },
  lungs: {
    id: "lungs",
    name: "Lungs",
    system: "respiratory",
    biologicalNature: "Pair of spongy respiratory organs",
    structure: "Right lung (3 lobes), left lung (2 lobes), trachea, and bronchi",
    location: "Chest cavity, on either side of the heart",
    functions: [
      "Brings oxygen into the bloodstream during inhalation",
      "Removes carbon dioxide during exhalation",
    ],
    facts: [
      "Contain ~300 million tiny air sacs called alveoli",
      "The right lung has 3 lobes; the left has 2 to make room for the heart",
    ],
    relatedOrgans: ["Heart", "Brain"],
    animationLabel: "Inhalation & Exhalation",
    color: "#fb7185",
    cameraTarget: [0, 1.1, 0.04],
    cameraPos: [0, 1.16, 0.95],
    difficulty: "beginner",
  },
  liver: {
    id: "liver",
    name: "Liver",
    system: "digestive",
    biologicalNature: "Metabolic & detoxifying glandular organ",
    structure: "Wedge-shaped organ with large right lobe and smaller left lobe",
    location: "Upper right abdomen, beneath the diaphragm",
    functions: [
      "Processes nutrients absorbed from the small intestine",
      "Detoxifies harmful substances and produces bile for fat digestion",
    ],
    facts: [
      "Largest internal organ in the human body",
      "Can regenerate its own tissue",
    ],
    relatedOrgans: ["Stomach", "Small Intestine", "Pancreas"],
    animationLabel: "Nutrient Processing & Detox",
    color: "#b45309",
    cameraTarget: [-0.08, 0.88, 0.06],
    cameraPos: [-0.15, 0.92, 0.78],
    difficulty: "beginner",
  },
  stomach: {
    id: "stomach",
    name: "Stomach",
    system: "digestive",
    biologicalNature: "Hollow muscular digestive organ",
    structure: "J-shaped muscular sac with protective mucus lining",
    location: "Upper left abdomen, below the esophagus",
    functions: [
      "Mixes food with acidic gastric juices and enzymes",
      "Breaks down proteins and turns food into chyme",
    ],
    facts: [
      "Mucus lining protects the stomach from its own strong acid",
      "Can expand to hold over 1.5 liters of food",
    ],
    relatedOrgans: ["Liver", "Pancreas", "Small Intestine"],
    animationLabel: "Peristaltic Churning",
    color: "#f97316",
    cameraTarget: [0.08, 0.86, 0.07],
    cameraPos: [0.15, 0.9, 0.78],
    difficulty: "beginner",
  },
  pancreas: {
    id: "pancreas",
    name: "Pancreas",
    system: "endocrine",
    biologicalNature: "Dual endocrine & digestive gland",
    structure: "Elongated, tapered gland with head, body, and tail",
    location: "Deep in the upper abdomen, behind the stomach",
    functions: [
      "Produces insulin and glucagon to regulate blood glucose",
      "Secretes digestive enzymes into the small intestine",
    ],
    facts: [
      "Acts as both an endocrine and digestive organ",
      "Islet cells sense blood sugar levels continuously",
    ],
    relatedOrgans: ["Stomach", "Liver", "Small Intestine"],
    animationLabel: "Glucose Regulation",
    color: "#eab308",
    cameraTarget: [0.03, 0.81, 0.03],
    cameraPos: [0.1, 0.84, 0.72],
    difficulty: "advanced",
  },
  spleen: {
    id: "spleen",
    name: "Spleen",
    system: "immune",
    biologicalNature: "Lymphatic & blood-filtering organ",
    structure: "Soft, fist-sized organ with red and white pulp",
    location: "Upper left abdomen, behind the stomach",
    functions: [
      "Filters old or damaged red blood cells",
      "Produces white blood cells to fight infections",
    ],
    facts: [
      "About the size of a clenched fist",
      "Stores extra blood platelets for emergencies",
    ],
    relatedOrgans: ["Heart", "Liver"],
    animationLabel: "Immune Blood Filtration",
    color: "#9333ea",
    cameraTarget: [0.16, 0.89, 0.01],
    cameraPos: [0.35, 0.92, 0.72],
    difficulty: "advanced",
  },
  kidneys: {
    id: "kidneys",
    name: "Kidneys",
    system: "urinary",
    biologicalNature: "Pair of bean-shaped excretory organs",
    structure: "Outer cortex, inner medulla with ~1M nephrons, and ureters",
    location: "Lower back, one on each side of the spine",
    functions: [
      "Filters waste and excess water from the blood to form urine",
      "Maintains fluid, salt, and mineral balance",
    ],
    facts: [
      "Filter about 180 liters of blood plasma every day",
      "Each kidney contains ~1 million tiny filtering nephrons",
    ],
    relatedOrgans: ["Urinary Bladder", "Heart"],
    animationLabel: "Blood Filtration",
    color: "#dc2626",
    cameraTarget: [0, 0.78, -0.04],
    cameraPos: [0.25, 0.84, -0.82],
    difficulty: "intermediate",
  },
  smallIntestine: {
    id: "smallIntestine",
    name: "Small Intestine",
    system: "digestive",
    biologicalNature: "Coiled tubular absorptive organ",
    structure: "Three-part coiled tube lined with millions of villi",
    location: "Central and lower abdomen",
    functions: [
      "Completes chemical digestion of food",
      "Absorbs vitamins, sugars, amino acids, and fats into the bloodstream",
    ],
    facts: [
      "About 6 meters long when stretched out",
      "Covered in millions of finger-like villi for absorption",
    ],
    relatedOrgans: ["Stomach", "Large Intestine", "Liver"],
    animationLabel: "Nutrient Absorption",
    color: "#fb923c",
    cameraTarget: [0, 0.67, 0.06],
    cameraPos: [0, 0.72, 0.82],
    difficulty: "intermediate",
  },
  largeIntestine: {
    id: "largeIntestine",
    name: "Large Intestine",
    system: "digestive",
    biologicalNature: "Wide tubular water-absorbing organ",
    structure: "Ascending, transverse, and descending colon framing the abdomen",
    location: "Frames the small intestine around the abdomen",
    functions: [
      "Absorbs remaining water and electrolytes",
      "Forms and stores solid waste for elimination",
    ],
    facts: [
      "Home to trillions of helpful gut bacteria",
      "About 1.5 meters long",
    ],
    relatedOrgans: ["Small Intestine", "Stomach"],
    animationLabel: "Water Absorption & Movement",
    color: "#d97706",
    cameraTarget: [0, 0.68, 0.05],
    cameraPos: [0, 0.74, 0.88],
    difficulty: "intermediate",
  },
  bladder: {
    id: "bladder",
    name: "Urinary Bladder",
    system: "urinary",
    biologicalNature: "Expandable muscular storage organ",
    structure: "Hollow, stretchy muscular sac connected to ureters and urethra",
    location: "Lower pelvis, behind the pubic bone",
    functions: [
      "Stores urine arriving from the kidneys",
      "Releases urine through the urethra when full",
    ],
    facts: [
      "Stretchy muscular sac that holds ~400–600 ml",
      "Sends nerve signals to the brain when it needs to empty",
    ],
    relatedOrgans: ["Kidneys", "Spinal Cord"],
    animationLabel: "Fluid Storage & Release",
    color: "#0ea5e9",
    cameraTarget: [0, 0.48, 0.06],
    cameraPos: [0, 0.54, 0.76],
    difficulty: "intermediate",
  },
};

export const ORGAN_LIST = Object.values(ORGANS);

export interface SystemInfo {
  id: SystemId;
  name: string;
  organs: OrganId[];
  description: string;
  processFlow: string;
  color: string;
}

export const ORGAN_SYSTEMS: SystemInfo[] = [
  {
    id: "all",
    name: "All Organs",
    organs: ORGAN_LIST.map((o) => o.id),
    description: "View all 12 vital organs working together inside the human body.",
    processFlow: "Integrated whole-body coordination",
    color: "#0284c7",
  },
  {
    id: "circulatory",
    name: "Circulatory",
    organs: ["heart", "lungs", "kidneys", "brain"],
    description: "Pumps oxygen-rich blood from the heart to every cell and returns oxygen-poor blood to the lungs.",
    processFlow: "Heart → Arteries → Body → Veins → Lungs",
    color: "#ef4444",
  },
  {
    id: "respiratory",
    name: "Respiratory",
    organs: ["lungs", "heart"],
    description: "Brings fresh oxygen into the lungs and removes carbon dioxide.",
    processFlow: "Airway → Lungs (Alveoli) → Bloodstream",
    color: "#fb7185",
  },
  {
    id: "digestive",
    name: "Digestive",
    organs: ["stomach", "liver", "pancreas", "smallIntestine", "largeIntestine"],
    description: "Breaks down food, absorbs nutrients into the blood, and reclaims water.",
    processFlow: "Stomach → Small Intestine → Large Intestine",
    color: "#f97316",
  },
  {
    id: "nervous",
    name: "Nervous",
    organs: ["brain", "spinalCord"],
    description: "Sends rapid electrical signals between the brain, spinal cord, and body.",
    processFlow: "Brain ↔ Spinal Cord ↔ Body Nerves",
    color: "#ec4899",
  },
  {
    id: "urinary",
    name: "Urinary",
    organs: ["kidneys", "bladder"],
    description: "Filters waste from the blood and regulates water balance.",
    processFlow: "Kidneys → Ureters → Urinary Bladder",
    color: "#0ea5e9",
  },
  {
    id: "skeletal",
    name: "Skeletal",
    organs: ["brain", "heart", "lungs", "spinalCord"],
    description: "Supports the body and protects vital organs like the brain, heart, and lungs.",
    processFlow: "Skull & Ribcage → Organ Protection",
    color: "#64748b",
  },
  {
    id: "muscular",
    name: "Muscular",
    organs: ["heart", "stomach", "spinalCord"],
    description: "Powers movement, posture, heartbeat, and digestive churning.",
    processFlow: "Nerve Signal → Muscle Contraction",
    color: "#e11d48",
  },
  {
    id: "endocrine",
    name: "Endocrine",
    organs: ["pancreas", "brain", "kidneys"],
    description: "Releases hormones such as insulin to keep blood sugar and metabolism balanced.",
    processFlow: "Pancreas → Insulin → Blood Glucose Balance",
    color: "#eab308",
  },
  {
    id: "immune",
    name: "Immune",
    organs: ["spleen", "liver"],
    description: "Defends the body against germs and filters worn-out blood cells.",
    processFlow: "Spleen → White Blood Cells → Pathogen Defense",
    color: "#9333ea",
  },
];

export const LEARNING_ACTIVITIES = [
  { step: 1, title: "Explore the external human body", hint: "Switch to External mode and rotate around the body." },
  { step: 2, title: "Reveal the internal organs", hint: "Toggle Internal Anatomy to see inside the torso and head." },
  { step: 3, title: "Identify the vital organs", hint: "Click any organ on the 3D model to inspect it." },
  { step: 4, title: "Explore the functions of each organ", hint: "Read the organ's location, functions, and facts." },
  { step: 5, title: "Observe the biological animations", hint: "Watch the heartbeat, breathing, and digestion animations." },
  { step: 6, title: "Explore how organ systems work together", hint: "Select Circulatory, Respiratory, Digestive, or Nervous." },
  { step: 7, title: "Complete the knowledge assessment", hint: "Open the Quiz tab and score 8/8!" },
];

export interface AnatomyQuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export const ANATOMY_QUIZ: AnatomyQuizQuestion[] = [
  {
    id: "q1",
    question: "Which organ pumps blood throughout the body?",
    options: ["Lungs", "Heart", "Liver", "Stomach"],
    correctIndex: 1,
    explanation: "The heart contracts rhythmically to pump oxygen-rich blood to the body and oxygen-poor blood to the lungs.",
  },
  {
    id: "q2",
    question: "Which organ controls the body's activities?",
    options: ["Brain", "Spleen", "Pancreas", "Kidneys"],
    correctIndex: 0,
    explanation: "The brain is the control center of the nervous system, coordinating thoughts, movement, and vital functions.",
  },
  {
    id: "q3",
    question: "Where does oxygen enter the bloodstream?",
    options: ["Stomach", "Lungs", "Liver", "Bladder"],
    correctIndex: 1,
    explanation: "Oxygen passes from tiny air sacs (alveoli) in the lungs into the surrounding blood capillaries.",
  },
  {
    id: "q4",
    question: "Which organ filters blood and produces urine?",
    options: ["Kidneys", "Pancreas", "Small Intestine", "Heart"],
    correctIndex: 0,
    explanation: "The two kidneys filter waste and excess water from the blood to produce urine.",
  },
  {
    id: "q5",
    question: "Where does most nutrient absorption take place?",
    options: ["Stomach", "Large Intestine", "Small Intestine", "Esophagus"],
    correctIndex: 2,
    explanation: "The small intestine's inner lining is covered in villi that absorb nutrients directly into the bloodstream.",
  },
  {
    id: "q6",
    question: "Which organ produces insulin?",
    options: ["Liver", "Pancreas", "Spleen", "Kidneys"],
    correctIndex: 1,
    explanation: "The pancreas produces insulin to help cells absorb glucose and keep blood sugar balanced.",
  },
  {
    id: "q7",
    question: "What is the main function of the stomach?",
    options: ["Pump blood", "Filter urine", "Mix food with gastric juices", "Store oxygen"],
    correctIndex: 2,
    explanation: "The stomach churns food and mixes it with acidic gastric juices and enzymes to begin digestion.",
  },
  {
    id: "q8",
    question: "Which system controls communication between the brain and body?",
    options: ["Digestive System", "Nervous System", "Urinary System", "Respiratory System"],
    correctIndex: 1,
    explanation: "The nervous system (brain, spinal cord, and nerves) carries rapid electrical signals across the body.",
  },
];
