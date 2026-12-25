import { awardCoin, awardStar, markGameCompleted, recordAttempt } from "@/lib/progress";
import type { CurriculumId, MathClassId, MathPlatformProgress } from "./types";

const STORAGE_KEY = "kks_math_platform_progress_v1";

const DEFAULT_PROGRESS: MathPlatformProgress = {
  completedChapterIds: [],
  chapterScores: {},
  lastVisited: null,
  selectedCurriculum: "cbse",
};

export function loadMathProgress(): MathPlatformProgress {
  if (typeof window === "undefined") return { ...DEFAULT_PROGRESS };
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...DEFAULT_PROGRESS };
    const parsed = JSON.parse(raw);
    return {
      ...DEFAULT_PROGRESS,
      ...parsed,
      completedChapterIds: Array.isArray(parsed.completedChapterIds)
        ? parsed.completedChapterIds
        : [],
      chapterScores: parsed.chapterScores || {},
    };
  } catch {
    return { ...DEFAULT_PROGRESS };
  }
}

export function saveMathProgress(next: MathPlatformProgress): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage quota errors
  }
}

export function recordChapterVisit(
  current: MathPlatformProgress,
  classId: MathClassId,
  chapterId: string,
  chapterTitle: string
): MathPlatformProgress {
  const next: MathPlatformProgress = {
    ...current,
    lastVisited: {
      classId,
      chapterId,
      chapterTitle,
      timestamp: Date.now(),
    },
  };
  saveMathProgress(next);
  return next;
}

export function setSelectedCurriculum(
  current: MathPlatformProgress,
  curriculum: CurriculumId
): MathPlatformProgress {
  const next: MathPlatformProgress = {
    ...current,
    selectedCurriculum: curriculum,
  };
  saveMathProgress(next);
  return next;
}

export function completeMathChapter(
  current: MathPlatformProgress,
  chapterId: string,
  scorePct: number,
  starsReward: number,
  coinsReward: number
): MathPlatformProgress {
  const alreadyCompleted = current.completedChapterIds.includes(chapterId);
  const completedChapterIds = alreadyCompleted
    ? current.completedChapterIds
    : [...current.completedChapterIds, chapterId];

  const prevBest = current.chapterScores[chapterId] ?? 0;
  const next: MathPlatformProgress = {
    ...current,
    completedChapterIds,
    chapterScores: {
      ...current.chapterScores,
      [chapterId]: Math.max(prevBest, scorePct),
    },
  };
  saveMathProgress(next);

  // Sync with global KinderKidsSpace Firebase/Firestore rewards
  recordAttempt(scorePct >= 60);
  if (!alreadyCompleted) {
    awardStar(starsReward);
    awardCoin(coinsReward);
    markGameCompleted();
  } else {
    awardStar(1);
    awardCoin(2);
  }

  return next;
}
