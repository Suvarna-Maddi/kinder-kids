// CircuitDefinitions.ts
// Domain definitions, physics models (Ohm's Law, Conductivity, Series vs Parallel),
// test materials, and 5-question quiz for "Build an Electric Circuit: Power the Bulb".

export type CircuitActivityId =
  | "build_circuit"
  | "conductors"
  | "voltage_power"
  | "series_parallel";

export interface CircuitActivityDef {
  id: CircuitActivityId;
  number: number;
  title: { en: string; te: string; hi: string };
  shortTitle: string;
  icon: string;
  concept: string;
}

export const CIRCUIT_ACTIVITIES: CircuitActivityDef[] = [
  {
    id: "build_circuit",
    number: 1,
    title: {
      en: "Build & Power",
      te: "వలయాన్ని నిర్మించండి",
      hi: "सर्किट बनाएं",
    },
    shortTitle: "Build & Power",
    icon: "💡",
    concept: "Closed Loop & Current Flow",
  },
  {
    id: "conductors",
    number: 2,
    title: {
      en: "Conductors vs Insulators",
      te: "వాహకాలు vs అవాహకాలు",
      hi: "सुचालक बनाम कुचालक",
    },
    shortTitle: "Conductors",
    icon: "🔌",
    concept: "Material Conductivity",
  },
  {
    id: "voltage_power",
    number: 3,
    title: {
      en: "Voltage & Brightness",
      te: "వోల్టేజ్ & కాంతి",
      hi: "वोल्टेज और चमक",
    },
    shortTitle: "Ohm's Law",
    icon: "⚡",
    concept: "V = I × R (Ohm's Law)",
  },
  {
    id: "series_parallel",
    number: 4,
    title: {
      en: "Series vs Parallel",
      te: "శ్రేణి vs సమాంతర వలయం",
      hi: "श्रेणी बनाम समानांतर",
    },
    shortTitle: "Series/Parallel",
    icon: "🔀",
    concept: "Shared vs Independent Loops",
  },
];

export interface TestMaterialDef {
  id: string;
  name: string;
  icon: string;
  category: "conductor" | "semiconductor" | "insulator";
  resistanceOhm: number | null; // null = infinite (insulator)
  color: number;
  shape: "coin" | "nail" | "pencil" | "wood" | "eraser" | "plastic";
  explanation: string;
}

export const TEST_MATERIALS: TestMaterialDef[] = [
  {
    id: "copper_coin",
    name: "Copper Coin",
    icon: "🪙",
    category: "conductor",
    resistanceOhm: 0.2,
    color: 0xd97706,
    shape: "coin",
    explanation:
      "Copper is an excellent metal conductor! Free electrons glide easily through it, lighting the bulb at full brightness.",
  },
  {
    id: "steel_nail",
    name: "Steel Nail",
    icon: "🔩",
    category: "conductor",
    resistanceOhm: 0.5,
    color: 0x94a3b8,
    shape: "nail",
    explanation:
      "Iron and steel are strong electrical conductors, completing the circuit so current powers the filament.",
  },
  {
    id: "graphite_lead",
    name: "Pencil Graphite",
    icon: "✏️",
    category: "semiconductor",
    resistanceOhm: 14,
    color: 0x334155,
    shape: "pencil",
    explanation:
      "Pencil 'lead' is carbon graphite — a weak conductor with higher resistance, so the bulb glows dimly!",
  },
  {
    id: "wood_stick",
    name: "Wood Stick",
    icon: "🪵",
    category: "insulator",
    resistanceOhm: null,
    color: 0xb45309,
    shape: "wood",
    explanation:
      "Dry wood is an insulator! Its electrons are tightly locked in atoms, blocking electric current completely.",
  },
  {
    id: "rubber_eraser",
    name: "Rubber Eraser",
    icon: "🧽",
    category: "insulator",
    resistanceOhm: null,
    color: 0xf472b6,
    shape: "eraser",
    explanation:
      "Rubber is a classic electrical insulator — that's why electricians wear rubber gloves and coat wires in rubber!",
  },
  {
    id: "plastic_strip",
    name: "Plastic Strip",
    icon: "📏",
    category: "insulator",
    resistanceOhm: null,
    color: 0x06b6d4,
    shape: "plastic",
    explanation:
      "Plastic blocks electricity cleanly (insulator), keeping our hands safe around switches and wall sockets.",
  },
];

export const VOLTAGE_OPTIONS = [1.5, 3, 6, 9, 12] as const;

export const BULB_RESISTANCE_OHM = 10; // Nominal 10 Ω incandescent lab bulb
export const BULB_MAX_CURRENT_A = 1.5; // Safe rated lab bulb current ceiling (handles full 12V smoothly)

export interface CircuitQuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export const CIRCUIT_QUIZ_DATA: CircuitQuizQuestion[] = [
  {
    id: "cq-1",
    question: "Why does the light bulb turn off immediately when you open the knife switch?",
    options: [
      "Opening the switch creates an air gap that breaks the closed circuit loop",
      "The battery instantly loses all of its stored chemical energy",
      "The glass around the bulb freezes the electrons",
      "Copper wires stop conducting when exposed to light",
    ],
    correctIndex: 0,
    explanation:
      "Electricity needs an unbroken closed path from one battery terminal to the other. Opening the switch creates an insulating air gap that halts current!",
  },
  {
    id: "cq-2",
    question: "Which part inside an incandescent bulb actually heats up and produces light?",
    options: [
      "The coiled tungsten filament wire",
      "The plastic wire insulation",
      "The ceramic screw base",
      "The wooden switch handle",
    ],
    correctIndex: 0,
    explanation:
      "As electric current squeezes through the thin coiled tungsten filament, electrical resistance heats it to ~2800 K so it glows brightly!",
  },
  {
    id: "cq-3",
    question: "Which everyday material will complete the circuit and light the bulb brightly?",
    options: [
      "A copper coin (electrical conductor)",
      "A rubber eraser (electrical insulator)",
      "A dry wooden craft stick (insulator)",
      "A plastic ruler (insulator)",
    ],
    correctIndex: 0,
    explanation:
      "Metals like copper and steel have free-moving electrons that conduct electricity easily, whereas rubber, wood, and plastic are insulators.",
  },
  {
    id: "cq-4",
    question: "According to Ohm's Law (I = V ÷ R), what happens if you increase battery voltage while keeping resistance the same?",
    options: [
      "More current flows and the bulb shines brighter",
      "Less current flows and the bulb gets dimmer",
      "The electrons reverse direction and stop moving",
      "The bulb turns cold and produces ice",
    ],
    correctIndex: 0,
    explanation:
      "Higher voltage pushes more electric current through the filament (I = V ÷ R), increasing brightness — though too much current can blow the bulb!",
  },
  {
    id: "cq-5",
    question: "In a parallel circuit with two bulbs, what happens if you unscrew Bulb A?",
    options: [
      "Bulb B keeps shining brightly because it has its own independent loop",
      "Both Bulb A and Bulb B turn off immediately",
      "The battery explodes instantly",
      "Bulb B becomes half as bright as before",
    ],
    correctIndex: 0,
    explanation:
      "In a parallel circuit, each bulb sits on its own branch connected directly to the battery — just like lights in your home!",
  },
];
