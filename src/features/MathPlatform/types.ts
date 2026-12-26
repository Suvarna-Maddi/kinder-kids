export type CurriculumId = "cbse" | "icse" | "state";

export type SchoolStage = "preschool" | "primary" | "middle" | "secondary";

export type MathClassId =
  | "nursery"
  | "lkg"
  | "ukg"
  | "class-1"
  | "class-2"
  | "class-3"
  | "class-4"
  | "class-5"
  | "class-6"
  | "class-7"
  | "class-8"
  | "class-9"
  | "class-10";

export type ActivityKind =
  | "counting"
  | "comparison"
  | "addition"
  | "subtraction"
  | "shapes"
  | "patterns"
  | "sorting"
  | "matching"
  | "number-order"
  | "place-value"
  | "skip-counting"
  | "measurement"
  | "clock"
  | "money";

export interface CurriculumOption {
  id: CurriculumId;
  name: string;
  shortName: string;
  description: string;
}

export interface ClassMeta {
  id: MathClassId;
  name: string;
  shortName: string;
  ageRange: string;
  stage: SchoolStage;
  emoji: string;
  tagline: string;
  gradient: string;
  borderColor: string;
  badgeBg: string;
  chapterCount: number;
  isReady: boolean;
  arithmeticLevel?: "easy" | "medium" | "hard";
}

export interface QuizQuestion {
  prompt: string;
  visualEmoji?: string;
  visualCount?: number;
  options: string[];
  correctIndex: number;
  hint: string;
}

export interface ChapterActivityConfig {
  kind: ActivityKind;
  itemEmoji?: string;
  itemName?: string;
  minNum?: number;
  maxNum?: number;
  targetCount?: number;
  comparisonMode?: "size" | "quantity" | "number";
  skipStep?: number;
  shapeIds?: string[];
  patternTheme?: "color" | "shape" | "fruit";
  sortCategoryA?: { label: string; emoji: string; items: string[] };
  sortCategoryB?: { label: string; emoji: string; items: string[] };
}

export interface ChapterDefinition {
  id: string;
  classId: MathClassId;
  chapterNumber: number;
  title: string;
  emoji: string;
  accentColor: string;
  objective: string;
  voiceIntro: string;
  realLifeExample: string;
  curricula: CurriculumId[];
  activity: ChapterActivityConfig;
  quiz: QuizQuestion[];
  starsReward: number;
  coinsReward: number;
}

export interface ChapterProgressRecord {
  chapterId: string;
  activitiesAttempted: number;
  activitiesCompleted: number;
  correctAnswers: number;
  incorrectAnswers: number;
  retries: number;
  hintsUsed: number;
  completed: boolean;
  starsEarned: number; // 0 to 5
  bestScore: number;   // 0 to 100
  lastActivityDate: string;
}

export type GameCompletionStatus = "NOT_STARTED" | "IN_PROGRESS" | "COMPLETED";

export interface GameProgressRecord {
  childId: string;
  classId: MathClassId;
  subject: "mathematics";
  chapterId: string;
  gameId: string;
  status: GameCompletionStatus;
  attempts: number;
  correctAnswers: number;
  incorrectAnswers: number;
  bestScore: number;   // 0 to 100
  latestScore: number; // 0 to 100
  completedAt: string | null;
  updatedAt: string;
}

export interface MathPlatformProgress {
  completedChapterIds: string[];
  chapterScores: Record<string, number>;
  chapterRecords?: Record<string, ChapterProgressRecord>;
  gameRecords?: Record<string, GameProgressRecord>;
  lastVisited: {
    classId: MathClassId;
    chapterId: string;
    chapterTitle: string;
    timestamp: number;
  } | null;
  selectedCurriculum: CurriculumId;
}
