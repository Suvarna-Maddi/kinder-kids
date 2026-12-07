// framework/biology/biologyTypes.ts
// Academic validation schema and interactive simulation types for NCERT Class 11 & 12 Biology Virtual Labs.

export type BiologyLabSection = "botany" | "zoology";

export type BiologySyllabusStatus =
  | "cbse_prescribed_experiment"
  | "cbse_prescribed_spotting"
  | "ncert_manual_exercise"
  | "ncert_investigatory_project";

export type BiologyLabMode = "guided" | "practice" | "revision" | "assessment";

export type BiologyTabId =
  | "virtual-lab"
  | "intro-principle"
  | "observations"
  | "assessment";

export interface BiologyNcertReference {
  exerciseNumber: string; // e.g., "Exercise 1" or "CBSE Exp. 5"
  exactTitle: string;
  sourcePdf: string; // e.g., "kelm301.pdf"
  pdfPage: string; // e.g., "pp. 15–17"
  bookPage: string; // e.g., "pp. 5–7"
  sourceUrl: string;
  syllabusStatus: BiologySyllabusStatus;
  cbseMappingNote?: string;
  chapterTopic: string;
  biologyLabSection: BiologyLabSection;
}

export interface BiologyHotspot3D {
  id: string;
  label: string;
  shortLabel?: string;
  category: "mechanical" | "optical" | "anatomical" | "cellular" | "apparatus";
  position: [number, number, number];
  summary: string;
  ncertDetail: string;
  focusCamera?: BiologyCameraPreset;
}

export interface BiologyCameraPreset {
  id: string;
  label: string;
  azimuth: number;
  elevation: number;
  distance: number;
  lookAt: [number, number, number];
}

export interface BiologyGuidedStep {
  id: string;
  title: string;
  instruction: string;
  hint: string;
  completed: boolean;
}

export interface BiologyApparatusItem {
  name: string;
  specification: string;
  purpose: string;
}

export interface BiologyKeyTerm {
  term: string;
  definition: string;
}

export interface BiologyMCQ {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  fromNcert?: boolean;
}

export interface BiologySpecimenQuestion {
  id: string;
  prompt: string;
  targetHotspotId: string;
  hint: string;
  explanation: string;
}

export interface BiologyVivaItem {
  id: string;
  question: string;
  answer: string;
  fromNcert?: boolean;
}

export interface BiologyObservationColumn {
  key: string;
  label: string;
}

export interface BiologyObservationRow {
  id: string;
  values: Record<string, string>;
}

export interface BiologyExperimentSpec {
  id: string;
  classLevel: 11 | 12;
  reference: BiologyNcertReference;
  difficulty: "foundational" | "standard" | "advanced";
  estimatedMinutes: number;
  xpReward: number;
  badgeTitle: string;
  badgeIcon: string;
  learningObjectives: string[];
  scientificBackground: string;
  scientificPrinciple: string;
  whyItWorks: string;
  keyTerms: BiologyKeyTerm[];
  apparatus: BiologyApparatusItem[];
  expectedResult: string;
  conclusion: string;
  precautions: string[];
  ncertPrecautionsCount?: number;
  mcqs: BiologyMCQ[];
  specimenQuestions: BiologySpecimenQuestion[];
  vivaQuestions: BiologyVivaItem[];
}

export interface BiologyRewardProgress {
  totalXp: number;
  completedIds: string[];
  badges: string[];
  bestQuizScores: Record<string, { score: number; total: number }>;
}

export function getSyllabusBadgeInfo(status: BiologySyllabusStatus): {
  label: string;
  shortLabel: string;
  className: string;
} {
  switch (status) {
    case "cbse_prescribed_experiment":
      return {
        label: "CBSE 2026–27 Prescribed Practical",
        shortLabel: "CBSE Practical",
        className: "bg-emerald-50 text-emerald-800 border-emerald-200",
      };
    case "cbse_prescribed_spotting":
      return {
        label: "CBSE 2026–27 Prescribed Spotting",
        shortLabel: "CBSE Spotting",
        className: "bg-teal-50 text-teal-800 border-teal-200",
      };
    case "ncert_manual_exercise":
      return {
        label: "NCERT Lab Manual Exercise",
        shortLabel: "NCERT Manual",
        className: "bg-amber-50 text-amber-800 border-amber-200",
      };
    case "ncert_investigatory_project":
      return {
        label: "NCERT Investigatory Project",
        shortLabel: "Investigatory Project",
        className: "bg-purple-50 text-purple-800 border-purple-200",
      };
  }
}
