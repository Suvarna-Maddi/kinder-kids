// experiments/VernierCallipers/vernierContent.ts
// Authentic NCERT Class 11 Physics Laboratory Manual (2025-26, kelm102.pdf, pp. 23-32)
// reference content & 14 interactive viva questions for Experiment 1: Use of Vernier Callipers.

import { CaliperPartId } from "./vernierEngine";

export interface CaliperPartAnnotation {
  id: CaliperPartId;
  code: string;
  name: string;
  role: string;
}

export const CALIPER_PARTS_GUIDE: CaliperPartAnnotation[] = [
  {
    id: "main_scale",
    code: "MS",
    name: "Main Scale",
    role: "Fixed stainless-steel beam graduated in centimetres (cm) and millimetres (1 MSD = 1 mm = 0.1 cm).",
  },
  {
    id: "vernier_scale",
    code: "VS",
    name: "Vernier Scale",
    role: "Auxiliary scale sliding smoothly over the main scale; standard 10 VSD coincide with 9 MSD to give LC = 0.01 cm.",
  },
  {
    id: "external_jaws",
    code: "A, B",
    name: "Lower External Jaws (Fixed A & Movable B)",
    role: "Projecting at right angles below the beam; gently grip a sphere, cylinder, or block to measure external dimensions.",
  },
  {
    id: "internal_jaws",
    code: "C, D",
    name: "Upper Internal Jaws (Fixed C & Movable D)",
    role: "Knife-edged upper jaws that expand inside a beaker or calorimeter to measure internal diameter (D').",
  },
  {
    id: "depth_rod",
    code: "N",
    name: "Metallic Depth Strip / Rod (N)",
    role: "Thin metallic strip sliding along the back groove; projects out by the exact jaw opening to measure depth (h').",
  },
  {
    id: "thumb_knob",
    code: "P",
    name: "Sliding Thumb Knob / Roller (P)",
    role: "Used to slide the movable Vernier carriage smoothly without jerking or applying uneven pressure.",
  },
  {
    id: "locking_screw",
    code: "S",
    name: "Locking Screw (S)",
    role: "Fixes the Vernier carriage firmly at the measured position so the reading does not shift while inspecting the scale.",
  },
];

export interface VernierVivaQuestion {
  id: string;
  topic: string;
  question: string;
  options: string[];
  correctIndex: number;
  shortAnswerModel: string;
  explanation: string;
}

export const VERNIER_VIVA_QUESTIONS: VernierVivaQuestion[] = [
  {
    id: "vc-q1",
    topic: "Purpose & Principle",
    question: "Why is a Vernier Callipers preferred over an ordinary metre scale for measuring the diameter of a pendulum bob?",
    options: [
      "Because an ordinary metre scale has a least count of 1 mm, whereas a standard Vernier Callipers measures accurately down to 0.1 mm (0.01 cm).",
      "Because a metre scale cannot measure metallic objects.",
      "Because a Vernier Callipers directly outputs mass and density.",
      "Because Vernier Callipers has zero parallax error automatically.",
    ],
    correctIndex: 0,
    shortAnswerModel: "A standard metre scale has a least count of 1 mm (0.1 cm), while Vernier Callipers uses a secondary Vernier scale to achieve a least count of 0.1 mm (0.01 cm), giving 10× higher precision.",
    explanation: "As explained in NCERT Lab Manual E1, subdividing 1 mm directly on a ruler is visually impractical; the Vernier scale achieves 0.1 mm resolution via the difference (1 MSD − 1 VSD).",
  },
  {
    id: "vc-q2",
    topic: "Least Count Formula",
    question: "If 1 Main Scale Division (MSD) is 1 mm and 10 Vernier Scale Divisions coincide with 9 Main Scale Divisions, what is the Least Count (Vernier Constant)?",
    options: ["0.1 cm", "0.01 cm", "0.001 cm", "0.05 cm"],
    correctIndex: 1,
    shortAnswerModel: "LC = 1 MSD − 1 VSD = 1 mm − 0.9 mm = 0.1 mm = 0.01 cm (equivalently 1 MSD / N = 1 mm / 10 = 0.01 cm).",
    explanation: "10 VSD = 9 MSD ⇒ 1 VSD = 0.9 MSD. Thus LC = (1 − 0.9) × 1 mm = 0.1 mm = 0.01 cm.",
  },
  {
    id: "vc-q3",
    topic: "Configurable Vernier Scale",
    question: "In a Fortin's barometer Vernier scale (NCERT Additional Exercise 1), 20 VSD coincide with 19 MSD where 1 MSD = 1 mm. What is its Least Count?",
    options: ["0.01 mm", "0.05 mm (0.005 cm)", "0.10 mm (0.01 cm)", "0.20 mm (0.02 cm)"],
    correctIndex: 1,
    shortAnswerModel: "LC = 1 MSD / N = 1 mm / 20 = 0.05 mm = 0.005 cm.",
    explanation: "Increasing the number of Vernier divisions N from 10 to 20 halves the least count from 0.01 cm to 0.005 cm, doubling instrument precision.",
  },
  {
    id: "vc-q4",
    topic: "Main & Vernier Scale Reading",
    question: "How do you identify the Main Scale Reading (MSR) when taking a measurement with Vernier Callipers?",
    options: [
      "Read the main scale mark immediately to the RIGHT of the Vernier zero.",
      "Read the main scale mark immediately to the LEFT of (or coinciding with) the Vernier zero.",
      "Read the main scale mark aligned with the 10th Vernier division.",
      "Read the largest visible centimetre mark on the beam.",
    ],
    correctIndex: 1,
    shortAnswerModel: "MSR is the main scale graduation immediately to the left of (or exactly coinciding with) the zero mark of the Vernier scale.",
    explanation: "The fractional distance beyond that left-hand main scale mark is then determined by VSR = (coinciding Vernier division) × LC.",
  },
  {
    id: "vc-q5",
    topic: "Positive Zero Error",
    question: "When the jaws of a Vernier Callipers are completely closed, the zero of the Vernier scale lies to the RIGHT of the Main Scale zero, and the 4th Vernier division coincides. What are the Zero Error and Zero Correction (LC = 0.01 cm)?",
    options: [
      "Zero Error = +0.04 cm, Zero Correction = −0.04 cm",
      "Zero Error = −0.04 cm, Zero Correction = +0.04 cm",
      "Zero Error = +0.06 cm, Zero Correction = −0.06 cm",
      "Zero Error = +0.40 cm, Zero Correction = −0.40 cm",
    ],
    correctIndex: 0,
    shortAnswerModel: "Because Vernier zero is to the right, Zero Error is positive: +4 × 0.01 cm = +0.04 cm. Zero Correction = −0.04 cm (subtracted from observed reading).",
    explanation: "Positive zero error means the instrument already reads higher than 0 when closed, so every observed reading is too large and requires subtracting +0.04 cm.",
  },
  {
    id: "vc-q6",
    topic: "Negative Zero Error",
    question: "When jaws are closed, the Vernier zero lies to the LEFT of the Main Scale zero, and the 7th Vernier division coincides on a 10-division Vernier (LC = 0.01 cm). What is the Zero Error and Zero Correction?",
    options: [
      "Zero Error = −0.07 cm, Zero Correction = +0.07 cm",
      "Zero Error = −0.03 cm, Zero Correction = +0.03 cm",
      "Zero Error = +0.03 cm, Zero Correction = −0.03 cm",
      "Zero Error = +0.07 cm, Zero Correction = −0.07 cm",
    ],
    correctIndex: 1,
    shortAnswerModel: "For negative zero error on an N-division scale, Zero Error = −(N − n) × LC = −(10 − 7) × 0.01 cm = −0.03 cm; hence Zero Correction = +0.03 cm.",
    explanation: "With Vernier zero shifted 0.03 cm left of 0, the 7th Vernier tick lies at −0.3 + 7×0.9 = 6.0 mm. Subtracting (−0.03 cm) adds +0.03 cm to the observed reading.",
  },
  {
    id: "vc-q7",
    topic: "Zero Correction Rule",
    question: "A student obtains an observed diameter of 2.49 cm using a Vernier Callipers with a positive zero error of +0.05 cm. What is the corrected diameter?",
    options: ["2.54 cm", "2.44 cm", "2.49 cm", "2.39 cm"],
    correctIndex: 1,
    shortAnswerModel: "Corrected Reading = Observed Reading − (+Zero Error) = 2.49 cm − 0.05 cm = 2.44 cm.",
    explanation: "Always apply Corrected Reading = Observed Reading + Zero Correction = Observed Reading − Zero Error.",
  },
  {
    id: "vc-q8",
    topic: "External vs Internal Jaws",
    question: "Which pair of jaws is specifically designed to measure the internal diameter (D') of a hollow glass beaker or calorimeter?",
    options: [
      "Lower jaws A and B",
      "Upper knife-edged jaws C and D",
      "Metallic depth strip N",
      "Locking screw S and thumb knob P",
    ],
    correctIndex: 1,
    shortAnswerModel: "The upper internal jaws C (fixed) and D (movable) expand outward inside the hollow vessel until their outer knife-edges gently touch the inner walls.",
    explanation: "Lower jaws A & B measure external dimensions; upper jaws C & D measure internal diameters; metallic strip N measures depths.",
  },
  {
    id: "vc-q9",
    topic: "Depth Rod Mechanism",
    question: "How should the Vernier Callipers be positioned when measuring the internal depth (h') of a beaker using the metallic strip N?",
    options: [
      "Rest the flat tail edge of the main scale squarely on the beaker rim and slide the strip perpendicularly down until its tip just touches the inner bottom.",
      "Tilt the depth rod diagonally to reach the farthest corner of the beaker.",
      "Insert the lower jaws into the beaker instead of the depth rod.",
      "Press the strip firmly into the glass bottom with high force.",
    ],
    correctIndex: 0,
    shortAnswerModel: "Place the end edge of the main scale flush on the rim of the beaker and slide the movable jaw until the perpendicular depth strip N just touches the inner floor.",
    explanation: "Keeping the strip strictly perpendicular avoids measuring an oblique slant length greater than the true vertical depth.",
  },
  {
    id: "vc-q10",
    topic: "Locking Screw",
    question: "What is the role of the locking screw (S) during a measurement?",
    options: [
      "To change the least count of the instrument.",
      "To clamp the Vernier carriage gently in place after contacting the specimen so the reading does not shift during observation.",
      "To correct zero error automatically.",
      "To tighten the specimen under high compressive pressure.",
    ],
    correctIndex: 1,
    shortAnswerModel: "Screw S locks the Vernier scale gently at the measured position so you can inspect the scale accurately without accidental jaw movement.",
    explanation: "NCERT Precaution 2 emphasizes tightening screw S gently without undue pressure to protect the screw threads and avoid deforming the object.",
  },
  {
    id: "vc-q11",
    topic: "Repeated Readings & Accuracy",
    question: "Why are at least three readings taken at different orientations/positions on a spherical bob or beaker before computing the result?",
    options: [
      "To compensate for non-uniformity/asymmetry of the object and reduce random observational error by averaging.",
      "To increase the least count of the Vernier Callipers.",
      "Because zero error changes randomly on every trial.",
      "To make the observation table look longer.",
    ],
    correctIndex: 0,
    shortAnswerModel: "Taking repeated readings across different orientations accounts for slight irregularities in the object's shape and reduces random measurement errors via the arithmetic mean.",
    explanation: "No real machined body is a mathematically perfect sphere or cylinder; averaging orthogonal diameters yields the most reliable mean dimension.",
  },
  {
    id: "vc-q12",
    topic: "Parallax Error",
    question: "How do you avoid parallax error when determining which Vernier division coincides with a Main Scale mark?",
    options: [
      "View the scale at a 45° angle from the right.",
      "Position your eye directly perpendicular (vertically above) the coinciding division mark.",
      "Close both eyes while sliding the jaw.",
      "Only read the main scale and skip the Vernier scale.",
    ],
    correctIndex: 1,
    shortAnswerModel: "Keep your line of sight strictly perpendicular (directly above) the Vernier window when checking coincidence.",
    explanation: "Viewing obliquely shifts the apparent alignment between the stepped Vernier edge and the Main Scale markings (NCERT Precaution 3).",
  },
  {
    id: "vc-q13",
    topic: "Density & Volume Formulae",
    question: "For a hollow cylindrical beaker of corrected internal diameter D' and depth h', which formula gives its internal volume V?",
    options: [
      "V = π D'² h'",
      "V = (π / 4) D'² h' = π (D'/2)² h'",
      "V = (4/3) π (D'/2)³",
      "V = 2 π (D'/2) h'",
    ],
    correctIndex: 1,
    shortAnswerModel: "Internal radius r = D'/2, so internal volume V = π r² h' = (π/4) D'² h'.",
    explanation: "Substituting r = D'/2 into the cylinder volume formula V = πr²h' gives (π/4)D'²h', convertible from cm³ to m³ by multiplying by 10⁻⁶.",
  },
  {
    id: "vc-q14",
    topic: "Limitations of Vernier Callipers",
    question: "According to the NCERT Lab Manual discussion, when is a Vernier Callipers NOT suitable?",
    options: [
      "When measuring the outer diameter of a 2.5 cm brass pendulum bob.",
      "When measuring the internal diameter and depth of a very narrow 2 mm drilled hole in a metal block.",
      "When measuring the thickness of a rectangular steel block.",
      "When measuring the internal diameter of a 50 mL glass beaker.",
    ],
    correctIndex: 1,
    shortAnswerModel: "A Vernier Callipers cannot measure narrow inaccessible cavities (like a 2 mm drilled hole) where neither the internal jaws nor depth strip can properly enter.",
    explanation: "From NCERT Discussion point 1: Vernier Callipers requires the target dimension to be physically accessible to its jaws or depth strip.",
  },
];

export const NCERT_VERNIER_SECTIONS = {
  overview: {
    subtitle: "NCERT Class 11 Physics Laboratory Manual (2025–26) • Experiment E1 (pp. 23–32)",
    summary:
      "Master high-precision length measurement using the Vernier Callipers. In this interactive 3D physics laboratory, you will inspect instrument geometry, calibrate positive/negative zero error, measure external diameters, determine the density of a rectangular block, and calculate the internal volume of a hollow beaker — recording real observations and preparing your complete board practical record.",
    learningOutcomes: [
      "Determine Least Count (Vernier Constant) for standard (10 VSD) and configurable precision scales.",
      "Identify positive, negative, and zero calibration errors by inspecting closed jaws.",
      "Operate external jaws (A, B), internal jaws (C, D), depth rod (N), and locking screw (S).",
      "Read Main Scale Reading (MSR) and coinciding Vernier division (VSR) without parallax.",
      "Compute mean corrected dimensions, rectangular block density (ρ), and hollow vessel internal volume (V).",
    ],
  },
  aims: [
    "To measure the diameter of a small spherical or cylindrical body (pendulum bob / metal cylinder) using Vernier Callipers.",
    "To measure the dimensions (length l, breadth b, height h) of a given regular rectangular block of known mass (m) and hence determine its density (ρ = m / l·b·h).",
    "To measure the internal diameter (D') and internal depth (h') of a given hollow cylindrical object (beaker / calorimeter) and hence calculate its internal volume (V = π(D'/2)²h').",
  ],
  apparatus: [
    { name: "Vernier Callipers", spec: "Standard stainless-steel caliper, 1 MSD = 1 mm, 10 VSD = 9 MSD (LC = 0.01 cm); configurable up to 20/50 VSD." },
    { name: "Spherical Pendulum Bob", spec: "Polished brass sphere (~2.44 cm diameter) for external diameter trials." },
    { name: "Machined Metal Cylinder", spec: "Solid stainless-steel cylinder (~1.86 cm diameter) for external diameter trials." },
    { name: "Rectangular Block of Known Mass", spec: "Machined mild steel block, known mass m = 136.5 g, for l, b, h and density ρ." },
    { name: "Hollow Glass Beaker & Copper Calorimeter", spec: "Cylindrical vessels for internal diameter (upper jaws C, D) and depth (strip N)." },
  ],
  theoryParagraphs: [
    "An ordinary metre scale has a smallest graduation of 1 mm (0.1 cm), which limits measurement accuracy because subdividing 1 mm directly makes markings unreadable. Pierre Vernier solved this by pairing a fixed Main Scale with a sliding auxiliary Vernier Scale whose divisions are slightly shorter than the Main Scale divisions.",
    "In a standard laboratory Vernier Callipers, n Vernier Scale Divisions (VSD) coincide with (n − 1) Main Scale Divisions (MSD). Typically, 10 VSD = 9 MSD = 9 mm, so 1 VSD = 0.9 mm. The difference between 1 MSD and 1 VSD is called the Least Count (LC) or Vernier Constant (VC): LC = 1 MSD − 1 VSD = 1 mm − 0.9 mm = 0.1 mm = 0.01 cm.",
    "When the external jaws A and B are brought into gentle contact with no object between them, the zero mark of the Vernier scale should align exactly with the zero mark of the Main Scale. If it lies to the right, the instrument has a Positive Zero Error (+e), and every observed reading is artificially larger by e. If it lies to the left, it has a Negative Zero Error (−e), and every observed reading is smaller by |e|. In all cases, True (Corrected) Reading = Observed Reading − Zero Error = Observed Reading + Zero Correction.",
  ],
  formulae: [
    {
      name: "Least Count (Vernier Constant)",
      formula: "LC = 1 MSD − 1 VSD = (1 MSD) / N",
      standardValue: "1 mm / 10 = 0.1 mm = 0.01 cm",
      notes: "N is the total number of divisions on the Vernier scale.",
    },
    {
      name: "Vernier Scale Reading (VSR)",
      formula: "VSR = n × LC",
      standardValue: "cm (or mm)",
      notes: "n is the Vernier scale division coinciding exactly with a Main Scale mark.",
    },
    {
      name: "Observed Total Reading",
      formula: "Observed Reading = MSR + VSR = MSR + (n × LC)",
      standardValue: "cm",
      notes: "MSR is the Main Scale graduation immediately to the left of Vernier zero.",
    },
    {
      name: "Zero Correction & Corrected Reading",
      formula: "Zero Correction = −(Zero Error)  ⇒  Corrected Reading = Observed Reading + Zero Correction",
      standardValue: "cm",
      notes: "Subtract positive zero error; add magnitude of negative zero error.",
    },
    {
      name: "Volume of a Sphere (Pendulum Bob)",
      formula: "V = (4/3) π r³ = (1/6) π D³",
      standardValue: "cm³ (× 10⁻⁶ m³)",
      notes: "D is the mean corrected diameter of the sphere.",
    },
    {
      name: "Density of Rectangular Block",
      formula: "V = l × b × h,   ρ = m / V = m / (l · b · h)",
      standardValue: "g cm⁻³  (× 1000 = kg m⁻³)",
      notes: "m is the known mass; l, b, h are mean corrected length, breadth, and height.",
    },
    {
      name: "Internal Volume of Hollow Beaker / Calorimeter",
      formula: "V' = π r'² h' = (π / 4) D'² h'",
      standardValue: "cm³ (× 10⁻⁶ m³)",
      notes: "D' is mean corrected internal diameter (jaws C, D); h' is mean corrected depth (strip N).",
    },
  ],
  procedures: [
    {
      part: "Part (a): Measuring Diameter of a Small Spherical / Cylindrical Body",
      steps: [
        "Keep the external jaws A and B closed. Verify whether the Vernier zero coincides with the Main Scale zero; if not, determine the Zero Error and Zero Correction.",
        "Calculate the Least Count (LC = 1 MSD / N) of the Vernier Callipers.",
        "Loosen the locking screw S, slide movable jaw B open using thumb knob P, and place the spherical bob or metal cylinder gently between lower jaws A and B.",
        "Slide movable jaw B gently until it touches the body without undue pressure, keeping jaws perpendicular to the diameter, then tighten locking screw S.",
        "Note the Main Scale Reading (MSR) just to the left of the Vernier zero mark.",
        "Inspect the Vernier window directly from above (avoiding parallax) and identify the coinciding Vernier division (n).",
        "Compute VSR = n × LC, Observed Reading = MSR + VSR, and Corrected Reading = Observed + Zero Correction.",
        "Repeat at three different orientations across the curved surface, tabulate observations, and compute the arithmetic mean diameter.",
      ],
    },
    {
      part: "Part (b): Measuring Dimensions of a Rectangular Block to Determine Density",
      steps: [
        "Hold the rectangular steel block lengthwise between external jaws A and B and record 3 readings of length (l).",
        "Rotate the block to measure breadth (b) and height (h) similarly across 3 positions each.",
        "Apply zero correction to every reading and calculate mean corrected l, b, and h.",
        "Compute volume V = l · b · h (cm³ and m³) and density ρ = m / V using the known mass m = 136.5 g.",
      ],
    },
    {
      part: "Part (c): Measuring Internal Diameter & Depth of a Beaker / Calorimeter",
      steps: [
        "Insert the upper internal jaws C and D inside the hollow beaker and expand smoothly until the outer knife-edges touch the inner walls without undue force.",
        "Lock screw S, note MSR and coinciding Vernier division, and repeat across 2–3 angular positions for mean internal diameter (D').",
        "Place the flat tail end of the main scale flush against the rim of the beaker and extend the metallic depth strip (N) vertically downward until its tip just touches the inner floor.",
        "Lock screw S, read MSR and coinciding division across 2–3 positions for mean depth (h'), and calculate internal volume V' = π(D'/2)²h'.",
      ],
    },
  ],
  precautions: [
    "Ensure the Vernier carriage slides smoothly over the Main Scale (oil/grease lightly if stiff in a physical lab).",
    "Tighten the locking screw S gently without exerting undue pressure so neither the specimen nor screw threads are damaged.",
    "Always hold your eye directly perpendicular above the coinciding Vernier graduation to prevent parallax error.",
    "Do not grip the specimen excessively hard between the jaws; ensure the jaws sit perpendicular to the measured axis.",
    "Record every observation with proper units (cm / mm) and consistent significant figures matching the Least Count.",
    "Always determine and apply zero correction with the correct algebraic sign before computing final results.",
  ],
  sourcesOfError: [
    "Failure to detect or correctly apply the algebraic sign of positive or negative zero error.",
    "Improper placement of the body between the jaws (tilted axis, air gap, or excessive squeezing pressure).",
    "Parallax error caused by viewing the Vernier coincidence at an oblique angle.",
    "Looseness or wear in the sliding carriage and jaws (mechanical play/backlash).",
    "Slight geometric irregularity or non-uniformity of the sphere, block, or glass beaker walls.",
  ],
};
