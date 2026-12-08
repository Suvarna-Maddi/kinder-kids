export type AgeLevel = "level1" | "level2" | "level3"; // 3-5, 6-8, 9-12

export type LabCategory = "chemistry" | "physics" | "biology" | "space" | "environment" | "math" | "nature";

export type LanguageCode = "en" | "te" | "hi";

export interface MultilingualText {
  en: string;
  te: string;
  hi: string;
}

export interface QuizQuestion {
  id: string;
  question: MultilingualText;
  options: MultilingualText[];
  correctIndex?: number;
  explanation: MultilingualText;
}

export interface ExperimentStep {
  id?: string;
  stepNumber: number;
  title: MultilingualText;
  instruction: MultilingualText;
  hint?: MultilingualText;
  actionRequired?: string;
  targetEquipmentId?: string;
}

export interface VirtualEquipment {
  id: string;
  name: MultilingualText;
  icon: string;
  color: string;
  description: MultilingualText;
  initialValue?: number;
}

export interface ExperimentData {
  id: string;
  labCategory: LabCategory;
  title: MultilingualText;
  tagline: MultilingualText;
  description: MultilingualText;
  minAgeLevel: AgeLevel;
  difficulty: "beginner" | "intermediate" | "advanced";
  estimatedMinutes: number;
  badgeId: string;
  learningObjective: MultilingualText;
  scientificExplanation: MultilingualText;
  realWorldApplication: MultilingualText;
  equipment: VirtualEquipment[];
  steps: ExperimentStep[];
  quiz: QuizQuestion[];
  xpReward: number;
  starsReward: number;
}

export interface LaboratoryInfo {
  id: LabCategory;
  name: MultilingualText;
  title: MultilingualText;
  subtitle: MultilingualText;
  description: MultilingualText;
  themeColor: string;
  accentColor: string;
  glowColor: string;
  icon: string; // Lucide icon name or emoji
  badgeTitle: MultilingualText;
  portalPosition: [number, number, number]; // 3D world coordinate in Central Hub
  portalRotation: number;
  experiments: ExperimentData[];
}

export interface Badge {
  id: string;
  title: MultilingualText;
  description: MultilingualText;
  icon: string;
  labCategory: LabCategory;
  rarity: "common" | "rare" | "epic" | "legendary";
}

export interface UserLabProgress {
  completedExperiments: Record<string, {
    completedAt: string;
    score: number;
    stars: number;
    ageLevel: AgeLevel;
  }>;
  unlockedBadges: string[];
  totalXp: number;
  totalStars: number;
  currentStreak: number;
  lastActiveDay: string;
  level: number;
  unlockedLabs: LabCategory[];
}

export interface SimulationState {
  isPlaying: boolean;
  isPaused: boolean;
  stepIndex: number;
  parameters: Record<string, any>;
  isCompleted: boolean;
  feedbackMessage?: string;
}
