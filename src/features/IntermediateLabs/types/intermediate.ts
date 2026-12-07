// types/intermediate.ts
// Normalized domain models for KinderKidsSpace Intermediate Virtual Labs (Class 11 & Class 12).
// Designed to mirror the 21-table MySQL 8 schema cleanly without hardcoding board curricula in UI components.

export type CanonicalSubjectTag = "physics" | "chemistry" | "botany" | "zoology";
export type BoardSubjectKey = "physics" | "chemistry" | "botany" | "zoology" | "biology";
export type AcademicYearNumber = 11 | 12;
export type PublishStatus = "published" | "draft" | "archived";
export type VerificationStatus = "sample_draft" | "verified_official";
export type SimulationStyle = "3d_threejs" | "2d_interactive" | "salt_analysis" | "titration" | "specimen_microscope";

export interface AcademicLevel {
  id: string; // e.g., "cbse-11", "tgbie-1"
  boardId: string;
  yearNumber: AcademicYearNumber; // 11 (First Year) or 12 (Second Year)
  label: string; // e.g., "Class 11" or "First Year (Intermediate)"
  shortLabel: string; // e.g., "Class 11" or "1st Year"
  subtitle: string;
}

export interface BoardSubject {
  id: string;
  boardId: string;
  subjectKey: BoardSubjectKey;
  displayName: string; // e.g., "Biology" (CBSE) or "Botany" / "Zoology" (TGBIE/BIEAP)
  includedTags: CanonicalSubjectTag[]; // Biology includes ["botany", "zoology"]
  description: string;
  accentColor: string;
  displayOrder: number;
}

export interface BoardExamRule {
  id: string;
  boardId: string;
  curriculumVersion: string;
  practicalPatternNote: string;
  totalPracticalMarks?: number | null; // null if not yet officially verified
  internalMarks?: number | null;
  externalMarks?: number | null;
  hasYear1PracticalExam: boolean;
  hasYear2PracticalExam: boolean;
  combinedTwoYearExam: boolean;
  recordBookNote: string;
  vivaRequirementNote: string;
  verificationStatus: VerificationStatus;
}

export interface EducationBoard {
  id: string;
  code: string; // "CBSE", "ISC", "TGBIE", "BIEAP", "TN", "MH", "OTHER"
  name: string;
  shortName: string;
  region: string;
  description: string;
  accentColor: string;
  badgeBg: string;
  combinesBiology: boolean; // true -> Biology; false -> Botany & Zoology separately
  curriculumVersion: string;
  verificationStatus: VerificationStatus;
  levels: AcademicLevel[];
  subjects: BoardSubject[];
  examRule: BoardExamRule;
  isPublished: boolean;
}

export interface ApparatusItem {
  name: string;
  specification: string;
}

export interface FormulaItem {
  label: string;
  expression: string;
  units: string;
}

export interface VivaQuestionItem {
  id: string;
  question: string;
  answer: string;
}

export interface NcertBiologyMetadata {
  exerciseNumber: string; // e.g., "Exercise 1"
  sourcePdf: string; // e.g., "kelm301.pdf"
  bookPage: string; // e.g., "pp. 5–7"
  chapterTopic: string;
  syllabusStatus:
    | "cbse_prescribed_experiment"
    | "cbse_prescribed_spotting"
    | "ncert_manual_exercise"
    | "ncert_investigatory_project";
  cbseMappingNote?: string;
}

export interface MasterExperiment {
  id: string; // Canonical reusable ID (e.g., "phy-11-vernier-calipers")
  slug: string;
  canonicalTitle: string;
  subjectTag: CanonicalSubjectTag;
  defaultYear: AcademicYearNumber;
  isStateSpecific?: boolean;
  specificBoardCode?: string;
  simulationStyle: SimulationStyle;
  simulatorKey?: string;
  estimatedMinutes: number;
  difficulty: "foundational" | "standard" | "advanced";
  status: PublishStatus;
  aim: string;
  apparatus: ApparatusItem[];
  theorySummary: string;
  formulas: FormulaItem[];
  procedureSteps: string[];
  precautions: string[];
  sourcesOfError: string[];
  vivaSample: VivaQuestionItem[];
  ncertMeta?: NcertBiologyMetadata;
}

export interface BoardExperimentMapping {
  id: string;
  boardId: string;
  curriculumVersion: string;
  yearNumber: AcademicYearNumber;
  subjectKey: BoardSubjectKey;
  experimentId: string; // Foreign key to MasterExperiment.id (never duplicated!)
  officialTitle: string; // Board-specific official title (may differ from canonicalTitle)
  practicalNumber: string; // e.g., "Expt. 1", "A-1", "P-01"
  marks?: number | null; // Optional — only shown when configured/verified
  examGrouping?: string; // e.g., "Section A", "Major Experiment", "Spotting"
  isRequired: boolean;
  displayOrder: number;
  verificationStatus: VerificationStatus;
  boardProcedureNote?: string; // Optional board-specific override note
}

export interface ResolvedBoardExperiment {
  mapping: BoardExperimentMapping;
  experiment: MasterExperiment;
}

export type ExperimentCompletionStatus = "not_started" | "in_progress" | "completed";

export interface StudentExperimentRecord {
  experimentId: string;
  boardId: string;
  status: ExperimentCompletionStatus;
  vivaBestScore?: number;
  vivaTotalQuestions?: number;
  saved: boolean;
  lastAccessedAt: string;
  completedAt?: string;
}

export interface IntermediateSelectionState {
  boardId: string | null;
  yearNumber: AcademicYearNumber | null;
  subjectKey: BoardSubjectKey | null;
  activeMappingId: string | null;
}
