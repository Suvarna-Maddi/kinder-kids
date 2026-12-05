// framework/types.ts
// Reusable 14-section Intermediate Physics Experiment Dashboard schema
// Built for Experiment 1 (Vernier Callipers) and reusable across Experiments 2-17.

export type ExperimentSectionId =
  | "overview"
  | "aim"
  | "apparatus"
  | "theory"
  | "formula"
  | "virtual-lab"
  | "procedure"
  | "observations"
  | "calculations"
  | "result"
  | "precautions"
  | "sources-of-error"
  | "viva"
  | "practical-record";

export interface ExperimentSectionMeta {
  id: ExperimentSectionId;
  number: number;
  label: string;
  shortLabel: string;
  group: "study" | "lab" | "record";
  isHero?: boolean;
}

export const STANDARD_14_SECTIONS: ExperimentSectionMeta[] = [
  { id: "virtual-lab", number: 6, label: "Virtual Laboratory", shortLabel: "Virtual Lab", group: "lab", isHero: true },
  { id: "overview", number: 1, label: "Experiment Overview", shortLabel: "Overview", group: "study" },
  { id: "aim", number: 2, label: "Aim", shortLabel: "Aim", group: "study" },
  { id: "apparatus", number: 3, label: "Apparatus Required", shortLabel: "Apparatus", group: "study" },
  { id: "theory", number: 4, label: "Theory & Principle", shortLabel: "Theory", group: "study" },
  { id: "formula", number: 5, label: "Formulae", shortLabel: "Formula", group: "study" },
  { id: "procedure", number: 7, label: "Procedure", shortLabel: "Procedure", group: "lab" },
  { id: "observations", number: 8, label: "Observations", shortLabel: "Observations", group: "lab" },
  { id: "calculations", number: 9, label: "Calculations", shortLabel: "Calculations", group: "lab" },
  { id: "result", number: 10, label: "Result", shortLabel: "Result", group: "record" },
  { id: "precautions", number: 11, label: "Precautions", shortLabel: "Precautions", group: "record" },
  { id: "sources-of-error", number: 12, label: "Sources of Error", shortLabel: "Errors", group: "record" },
  { id: "viva", number: 13, label: "Viva Questions", shortLabel: "Viva", group: "record" },
  { id: "practical-record", number: 14, label: "Practical Record", shortLabel: "Record Book", group: "record" },
];

// Ordered 1..14 for sequential navigation & sidebar listing
export const ORDERED_14_SECTIONS: ExperimentSectionMeta[] = [...STANDARD_14_SECTIONS].sort(
  (a, b) => a.number - b.number
);

export interface PracticalActivityChecklist {
  guidedModeCompleted: boolean;
  independentTrialPassed: boolean;
  zeroErrorPracticed: boolean;
  observationsRecorded: number;
  calculationsReady: boolean;
  vivaAttempted: boolean;
  vivaBestScore: number;
  vivaTotalQuestions: number;
}
