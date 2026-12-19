export type HeartStructureId =
  | "rightAtrium"
  | "leftAtrium"
  | "rightVentricle"
  | "leftVentricle"
  | "tricuspidValve"
  | "pulmonaryValve"
  | "mitralValve"
  | "aorticValve"
  | "superiorVenaCava"
  | "inferiorVenaCava"
  | "pulmonaryArtery"
  | "pulmonaryVeins"
  | "aorta"
  | "septum";

export type OxygenStatus = "Deoxygenated (Blue)" | "Oxygenated (Red)" | "Structural Divider";

export interface HeartStructureInfo {
  id: HeartStructureId;
  name: string;
  category: "Chamber" | "Valve" | "Vessel" | "Wall";
  oxygenStatus: OxygenStatus;
  function: string;
  description: string;
  flowIn: string;
  flowOut: string;
  fact: string;
}

export const HEART_STRUCTURES: Record<HeartStructureId, HeartStructureInfo> = {
  rightAtrium: {
    id: "rightAtrium",
    name: "Right Atrium",
    category: "Chamber",
    oxygenStatus: "Deoxygenated (Blue)",
    function: "Receives deoxygenated blood returning from the body.",
    description: "Upper-right receiving chamber that collects oxygen-poor blood from the superior and inferior vena cava.",
    flowIn: "Superior & Inferior Vena Cava",
    flowOut: "Right Ventricle (via Tricuspid Valve)",
    fact: "Contains the sinoatrial (SA) node, the heart's natural pacemaker.",
  },
  leftAtrium: {
    id: "leftAtrium",
    name: "Left Atrium",
    category: "Chamber",
    oxygenStatus: "Oxygenated (Red)",
    function: "Receives freshly oxygenated blood from the lungs.",
    description: "Upper-left receiving chamber that collects oxygen-rich blood arriving through the pulmonary veins.",
    flowIn: "Pulmonary Veins (from Lungs)",
    flowOut: "Left Ventricle (via Mitral Valve)",
    fact: "Contracts during atrial systole to top off the left ventricle.",
  },
  rightVentricle: {
    id: "rightVentricle",
    name: "Right Ventricle",
    category: "Chamber",
    oxygenStatus: "Deoxygenated (Blue)",
    function: "Pumps deoxygenated blood to the lungs for oxygenation.",
    description: "Lower-right pumping chamber with a thinner muscular wall since the lungs are right next to the heart.",
    flowIn: "Right Atrium (via Tricuspid Valve)",
    flowOut: "Pulmonary Artery (via Pulmonary Valve)",
    fact: "Operates at lower pressure than the left ventricle to protect delicate lung capillaries.",
  },
  leftVentricle: {
    id: "leftVentricle",
    name: "Left Ventricle",
    category: "Chamber",
    oxygenStatus: "Oxygenated (Red)",
    function: "Pumps oxygenated blood through the aorta to the entire body.",
    description: "Lower-left pumping chamber with the thickest muscular wall in the heart.",
    flowIn: "Left Atrium (via Mitral Valve)",
    flowOut: "Aorta (via Aortic Valve)",
    fact: "Its muscular wall is ~3× thicker than the right ventricle's to generate systemic blood pressure.",
  },
  tricuspidValve: {
    id: "tricuspidValve",
    name: "Tricuspid Valve",
    category: "Valve",
    oxygenStatus: "Deoxygenated (Blue)",
    function: "Prevents backflow from the right ventricle into the right atrium.",
    description: "Three-leaflet atrioventricular (AV) valve that opens during diastole and closes during ventricular systole.",
    flowIn: "Right Atrium",
    flowOut: "Right Ventricle",
    fact: "Its closure (along with the mitral valve) creates the 'lub' (S1) heart sound.",
  },
  pulmonaryValve: {
    id: "pulmonaryValve",
    name: "Pulmonary Valve",
    category: "Valve",
    oxygenStatus: "Deoxygenated (Blue)",
    function: "Prevents blood in the pulmonary artery from flowing back into the right ventricle.",
    description: "Semilunar valve that opens during ventricular systole and snaps shut during relaxation.",
    flowIn: "Right Ventricle",
    flowOut: "Pulmonary Artery",
    fact: "Closes with the aortic valve to produce the 'dub' (S2) heart sound.",
  },
  mitralValve: {
    id: "mitralValve",
    name: "Mitral (Bicuspid) Valve",
    category: "Valve",
    oxygenStatus: "Oxygenated (Red)",
    function: "Prevents backflow from the left ventricle into the left atrium.",
    description: "Two-leaflet atrioventricular (AV) valve controlling one-way flow on the left side of the heart.",
    flowIn: "Left Atrium",
    flowOut: "Left Ventricle",
    fact: "Must withstand the highest pressure difference of any valve in the heart.",
  },
  aorticValve: {
    id: "aorticValve",
    name: "Aortic Valve",
    category: "Valve",
    oxygenStatus: "Oxygenated (Red)",
    function: "Prevents oxygenated blood in the aorta from flowing back into the left ventricle.",
    description: "Three-cusp semilunar valve at the base of the aorta.",
    flowIn: "Left Ventricle",
    flowOut: "Aorta",
    fact: "Opens and closes over 35 million times every year.",
  },
  superiorVenaCava: {
    id: "superiorVenaCava",
    name: "Superior Vena Cava",
    category: "Vessel",
    oxygenStatus: "Deoxygenated (Blue)",
    function: "Returns deoxygenated blood from the head, neck, and arms to the right atrium.",
    description: "Large vein carrying oxygen-poor blood toward the heart from the upper body.",
    flowIn: "Upper Body Tissues",
    flowOut: "Right Atrium",
    fact: "Veins always carry blood TOWARD the heart.",
  },
  inferiorVenaCava: {
    id: "inferiorVenaCava",
    name: "Inferior Vena Cava",
    category: "Vessel",
    oxygenStatus: "Deoxygenated (Blue)",
    function: "Returns deoxygenated blood from the abdomen and legs to the right atrium.",
    description: "The largest vein in the human body, delivering oxygen-poor blood from the lower body.",
    flowIn: "Lower Body Tissues",
    flowOut: "Right Atrium",
    fact: "Runs upward alongside the spine into the bottom of the right atrium.",
  },
  pulmonaryArtery: {
    id: "pulmonaryArtery",
    name: "Pulmonary Artery",
    category: "Vessel",
    oxygenStatus: "Deoxygenated (Blue)",
    function: "Carries deoxygenated blood from the right ventricle to the lungs.",
    description: "Splits into left and right branches leading to each lung for gas exchange.",
    flowIn: "Right Ventricle",
    flowOut: "Lungs (Alveoli Capillaries)",
    fact: "Key science fact: Arteries carry blood AWAY from the heart — pulmonary arteries carry DEOXYGENATED blood!",
  },
  pulmonaryVeins: {
    id: "pulmonaryVeins",
    name: "Pulmonary Veins",
    category: "Vessel",
    oxygenStatus: "Oxygenated (Red)",
    function: "Returns freshly oxygenated blood from the lungs to the left atrium.",
    description: "Four vessels (two from each lung) delivering oxygen-rich blood back to the heart.",
    flowIn: "Lungs (after gas exchange)",
    flowOut: "Left Atrium",
    fact: "Key science fact: Veins carry blood TOWARD the heart — pulmonary veins carry OXYGENATED blood!",
  },
  aorta: {
    id: "aorta",
    name: "Aorta",
    category: "Vessel",
    oxygenStatus: "Oxygenated (Red)",
    function: "Distributes oxygenated blood from the left ventricle to the entire body.",
    description: "The largest artery in the human body, arching over the heart before descending.",
    flowIn: "Left Ventricle (via Aortic Valve)",
    flowOut: "Systemic Body Arteries",
    fact: "Its elastic walls stretch with each heartbeat to keep blood flowing smoothly.",
  },
  septum: {
    id: "septum",
    name: "Interventricular Septum",
    category: "Wall",
    oxygenStatus: "Structural Divider",
    function: "Separates the right (deoxygenated) and left (oxygenated) sides of the heart.",
    description: "Thick muscular wall preventing oxygen-poor and oxygen-rich blood from mixing.",
    flowIn: "None (solid muscular wall)",
    flowOut: "None (solid muscular wall)",
    fact: "Also carries the electrical bundle branches that coordinate ventricular contraction.",
  },
};

export const HEART_STRUCTURE_LIST = Object.values(HEART_STRUCTURES);

export interface CardiacPhaseInfo {
  index: number;
  name: string;
  route: string;
  avValves: "Open" | "Closed";
  semilunarValves: "Open" | "Closed";
  summary: string;
}

export const CARDIAC_PHASES: CardiacPhaseInfo[] = [
  {
    index: 0,
    name: "Stage 1: Diastole (Relaxation)",
    route: "Vena Cava → Right Atrium → Right Ventricle | Pulmonary Veins → Left Atrium → Left Ventricle",
    avValves: "Open",
    semilunarValves: "Closed",
    summary: "Chambers relax, AV valves open, and blood passively fills the ventricles.",
  },
  {
    index: 1,
    name: "Stage 2: Atrial Systole",
    route: "Right Atrium → Right Ventricle | Left Atrium → Left Ventricle",
    avValves: "Open",
    semilunarValves: "Closed",
    summary: "Both atria contract to push remaining blood into the ventricles.",
  },
  {
    index: 2,
    name: "Stage 3: Ventricular Systole",
    route: "Right Ventricle → Pulmonary Artery → Lungs | Left Ventricle → Aorta → Body",
    avValves: "Closed",
    semilunarValves: "Open",
    summary: "Ventricles contract strongly; AV valves snap shut and semilunar valves open to eject blood.",
  },
  {
    index: 3,
    name: "Stage 4: Relaxation & Refilling",
    route: "Lungs → Pulmonary Veins → Left Atrium | Body → Vena Cava → Right Atrium",
    avValves: "Closed",
    semilunarValves: "Closed",
    summary: "Ventricles relax, semilunar valves close to prevent backflow, and atria refill.",
  },
];

export interface TraceStation {
  step: number;
  location: string;
  structureId: HeartStructureId;
  oxygenation: "Deoxygenated (Blue)" | "Oxygenating (Blue → Red)" | "Oxygenated (Red)" | "Delivering O₂ (Red → Blue)";
  explanation: string;
  whyNext: string;
}

export const CIRCULATION_TRACE: TraceStation[] = [
  {
    step: 1,
    location: "Superior & Inferior Vena Cava",
    structureId: "superiorVenaCava",
    oxygenation: "Deoxygenated (Blue)",
    explanation: "Deoxygenated blood returns from body tissues after delivering oxygen.",
    whyNext: "Veins carry blood toward the heart's Right Atrium.",
  },
  {
    step: 2,
    location: "Right Atrium",
    structureId: "rightAtrium",
    oxygenation: "Deoxygenated (Blue)",
    explanation: "Receives deoxygenated blood returning from the entire body.",
    whyNext: "Contracts during atrial systole to push blood through the Tricuspid Valve.",
  },
  {
    step: 3,
    location: "Tricuspid Valve → Right Ventricle",
    structureId: "rightVentricle",
    oxygenation: "Deoxygenated (Blue)",
    explanation: "Tricuspid valve opens during diastole so the Right Ventricle fills.",
    whyNext: "Right Ventricle contracts to eject blood toward the lungs.",
  },
  {
    step: 4,
    location: "Pulmonary Valve → Pulmonary Artery",
    structureId: "pulmonaryArtery",
    oxygenation: "Deoxygenated (Blue)",
    explanation: "Pulmonary valve opens during ventricular systole; Tricuspid valve closes to prevent backflow.",
    whyNext: "Pulmonary arteries carry deoxygenated blood away from the heart to both lungs.",
  },
  {
    step: 5,
    location: "Lungs (Alveolar Gas Exchange)",
    structureId: "pulmonaryArtery",
    oxygenation: "Oxygenating (Blue → Red)",
    explanation: "In pulmonary capillaries around alveoli, O₂ diffuses into blood and CO₂ diffuses out.",
    whyNext: "Freshly oxygenated (red) blood returns to the heart via Pulmonary Veins.",
  },
  {
    step: 6,
    location: "Pulmonary Veins → Left Atrium",
    structureId: "leftAtrium",
    oxygenation: "Oxygenated (Red)",
    explanation: "Pulmonary veins deliver oxygen-rich blood into the Left Atrium.",
    whyNext: "Left Atrium pushes blood through the Mitral Valve into the Left Ventricle.",
  },
  {
    step: 7,
    location: "Mitral Valve → Left Ventricle",
    structureId: "leftVentricle",
    oxygenation: "Oxygenated (Red)",
    explanation: "Mitral valve opens during ventricular filling; thick muscular walls prepare to pump.",
    whyNext: "Left Ventricle contracts powerfully to drive systemic circulation.",
  },
  {
    step: 8,
    location: "Aortic Valve → Aorta → Body Tissues",
    structureId: "aorta",
    oxygenation: "Delivering O₂ (Red → Blue)",
    explanation: "Aortic valve opens; oxygen-rich blood travels through the aorta to deliver O₂ to body cells.",
    whyNext: "After delivering O₂, deoxygenated blood returns through systemic veins to the Vena Cava.",
  },
];

export const HEART_QUIZ = [
  {
    q: "What is the main function of the heart?",
    options: ["Digest food", "Pump blood throughout the body", "Filter urine", "Produce insulin"],
    correct: 1,
    exp: "The heart is a muscular double pump that drives pulmonary and systemic blood circulation.",
  },
  {
    q: "Which chamber receives deoxygenated blood from the vena cava?",
    options: ["Left Atrium", "Right Atrium", "Left Ventricle", "Right Ventricle"],
    correct: 1,
    exp: "The superior and inferior vena cava deliver deoxygenated blood into the right atrium.",
  },
  {
    q: "Which chamber pumps blood to the lungs?",
    options: ["Right Ventricle", "Left Ventricle", "Right Atrium", "Left Atrium"],
    correct: 0,
    exp: "The right ventricle pumps deoxygenated blood through the pulmonary valve into the pulmonary artery.",
  },
  {
    q: "Which valve is between the right atrium and right ventricle?",
    options: ["Mitral Valve", "Aortic Valve", "Tricuspid Valve", "Pulmonary Valve"],
    correct: 2,
    exp: "The tricuspid valve prevents backflow from the right ventricle into the right atrium.",
  },
  {
    q: "Which vessel carries deoxygenated blood from the right ventricle to the lungs?",
    options: ["Aorta", "Pulmonary Vein", "Pulmonary Artery", "Inferior Vena Cava"],
    correct: 2,
    exp: "Arteries carry blood away from the heart — the pulmonary artery carries deoxygenated blood to the lungs.",
  },
  {
    q: "Where does oxygen enter the blood?",
    options: ["In the aorta", "In the lungs (alveoli)", "In the right atrium", "In the septum"],
    correct: 1,
    exp: "Gas exchange occurs in the lungs, turning deoxygenated (blue) blood into oxygenated (red) blood.",
  },
  {
    q: "Which chamber pumps oxygenated blood into the aorta?",
    options: ["Right Atrium", "Right Ventricle", "Left Atrium", "Left Ventricle"],
    correct: 3,
    exp: "The left ventricle contracts powerfully to pump oxygenated blood through the aortic valve into the aorta.",
  },
  {
    q: "Why does the left ventricle have a thicker muscular wall?",
    options: [
      "It holds more air",
      "It must pump blood at high pressure to the entire body",
      "It is closer to the lungs",
      "It has no valves",
    ],
    correct: 1,
    exp: "Systemic circulation travels through the whole body, requiring much higher pressure than pulmonary circulation.",
  },
];
