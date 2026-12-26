import { awardCoin, awardStar, markGameCompleted, recordAttempt } from "@/lib/progress";
import { auth, db } from "@/lib/firebase";
import { doc, getDoc, setDoc } from "firebase/firestore";
import type {
  ChapterProgressRecord,
  CurriculumId,
  GameProgressRecord,
  MathClassId,
  MathPlatformProgress,
} from "./types";

const LEGACY_STORAGE_KEY = "kks_math_platform_progress_v1";

function getActiveChildUid(): string {
  try {
    return auth?.currentUser?.uid || "guest";
  } catch {
    return "guest";
  }
}

function getStorageKey(uid?: string): string {
  return `kks_math_platform_progress_v2_${uid || getActiveChildUid()}`;
}

const DEFAULT_PROGRESS: MathPlatformProgress = {
  completedChapterIds: [],
  chapterScores: {},
  chapterRecords: {},
  gameRecords: {},
  lastVisited: null,
  selectedCurriculum: "cbse",
};

/**
 * Calculate 0–5 stars based on actual learning performance & progress.
 * - 5 stars: Excellent understanding (>= 90% accuracy, minimal help)
 * - 4 stars: Very good performance (>= 75%)
 * - 3 stars: Good progress with some guidance (>= 55%)
 * - 2 stars: Developing understanding (>= 35%)
 * - 1 star: Attempted & demonstrated initial learning (> 0% or completed)
 * - 0 stars: Not attempted / not completed
 */
export function calculateChapterStars(
  scorePct: number,
  completed = true,
  hintsUsed = 0
): number {
  if (!completed && scorePct <= 0) return 0;
  if (scorePct >= 90 && hintsUsed <= 1) return 5;
  if (scorePct >= 75) return 4;
  if (scorePct >= 55) return 3;
  if (scorePct >= 35) return 2;
  return 1;
}

function backfillRecordsFromLegacy(
  parsed: Partial<MathPlatformProgress>
): Record<string, ChapterProgressRecord> {
  const existing = parsed.chapterRecords || {};
  const scores = parsed.chapterScores || {};
  const completedIds = Array.isArray(parsed.completedChapterIds)
    ? parsed.completedChapterIds
    : [];

  const merged: Record<string, ChapterProgressRecord> = { ...existing };
  for (const chId of completedIds) {
    if (!merged[chId]) {
      const score = scores[chId] ?? 100;
      merged[chId] = {
        chapterId: chId,
        activitiesAttempted: 5,
        activitiesCompleted: 5,
        correctAnswers: Math.round((score / 100) * 5),
        incorrectAnswers: Math.max(0, 5 - Math.round((score / 100) * 5)),
        retries: 0,
        hintsUsed: 0,
        completed: true,
        starsEarned: calculateChapterStars(score, true, 0),
        bestScore: score,
        lastActivityDate: new Date().toISOString(),
      };
    }
  }
  return merged;
}

export function loadMathProgress(uid?: string): MathPlatformProgress {
  if (typeof window === "undefined") return { ...DEFAULT_PROGRESS };
  try {
    const scopedKey = getStorageKey(uid);
    let raw = localStorage.getItem(scopedKey);
    // Preserve existing legacy progress on first load if scoped key doesn't exist yet
    if (!raw && (!uid || uid === "guest")) {
      raw = localStorage.getItem(LEGACY_STORAGE_KEY);
    }
    if (!raw) return { ...DEFAULT_PROGRESS };
    const parsed = JSON.parse(raw);
    const chapterRecords = backfillRecordsFromLegacy(parsed);
    return {
      ...DEFAULT_PROGRESS,
      ...parsed,
      completedChapterIds: Array.isArray(parsed.completedChapterIds)
        ? parsed.completedChapterIds
        : [],
      chapterScores: parsed.chapterScores || {},
      chapterRecords,
      gameRecords: parsed.gameRecords || {},
    };
  } catch {
    return { ...DEFAULT_PROGRESS };
  }
}

export function saveMathProgress(next: MathPlatformProgress, uid?: string): void {
  if (typeof window === "undefined") return;
  const resolvedUid = uid || getActiveChildUid();
  try {
    localStorage.setItem(getStorageKey(resolvedUid), JSON.stringify(next));
  } catch {
    // Ignore storage quota errors
  }
  // Persist to Firestore for signed-in child profiles so progress survives logout/login
  if (resolvedUid && resolvedUid !== "guest" && db) {
    setDoc(
      doc(db, "users", resolvedUid),
      { mathPlatformProgress: next },
      { merge: true }
    ).catch((err) => {
      console.warn("Failed to sync mathPlatformProgress to Firestore:", err);
    });
  }
}

/** Hydrate per-child math progress from Firestore on login/refresh */
export async function syncMathProgressFromCloud(uid?: string): Promise<MathPlatformProgress> {
  const resolvedUid = uid || getActiveChildUid();
  const local = loadMathProgress(resolvedUid);
  if (!resolvedUid || resolvedUid === "guest" || !db) return local;
  try {
    const snap = await getDoc(doc(db, "users", resolvedUid));
    const cloud = snap.data()?.mathPlatformProgress as Partial<MathPlatformProgress> | undefined;
    if (!cloud) return local;

    const mergedCompleted = Array.from(
      new Set([...(local.completedChapterIds || []), ...(cloud.completedChapterIds || [])])
    );
    const mergedScores: Record<string, number> = { ...(cloud.chapterScores || {}), ...(local.chapterScores || {}) };
    for (const k of Object.keys(cloud.chapterScores || {})) {
      mergedScores[k] = Math.max(mergedScores[k] ?? 0, cloud.chapterScores?.[k] ?? 0);
    }
    const mergedChapterRecords: Record<string, ChapterProgressRecord> = {
      ...(cloud.chapterRecords || {}),
      ...(local.chapterRecords || {}),
    };
    const mergedGameRecords: Record<string, GameProgressRecord> = {
      ...(cloud.gameRecords || {}),
      ...(local.gameRecords || {}),
    };
    // Ensure COMPLETED status & bestScore are preserved when merging cloud + local
    for (const [k, cRec] of Object.entries(cloud.gameRecords || {})) {
      const lRec = local.gameRecords?.[k];
      if (lRec) {
        mergedGameRecords[k] = {
          ...cRec,
          ...lRec,
          status: cRec.status === "COMPLETED" || lRec.status === "COMPLETED" ? "COMPLETED" : lRec.status,
          bestScore: Math.max(cRec.bestScore ?? 0, lRec.bestScore ?? 0),
          attempts: Math.max(cRec.attempts ?? 0, lRec.attempts ?? 0),
          completedAt: lRec.completedAt || cRec.completedAt,
        };
      }
    }

    const merged: MathPlatformProgress = {
      ...DEFAULT_PROGRESS,
      ...cloud,
      ...local,
      completedChapterIds: mergedCompleted,
      chapterScores: mergedScores,
      chapterRecords: mergedChapterRecords,
      gameRecords: mergedGameRecords,
    };
    try {
      localStorage.setItem(getStorageKey(resolvedUid), JSON.stringify(merged));
    } catch {
      // ignore
    }
    return merged;
  } catch (err) {
    console.warn("Failed to load mathPlatformProgress from Firestore:", err);
    return local;
  }
}

export function makeGameRecordKey(chapterId: string, gameId: string): string {
  return `${chapterId}::${gameId}`;
}

export function getCompletedGameIdsForChapter(chapterId: string, uid?: string): string[] {
  const prog = loadMathProgress(uid);
  const records = prog.gameRecords || {};
  return Object.values(records)
    .filter((r) => r.chapterId === chapterId && r.status === "COMPLETED")
    .map((r) => r.gameId);
}

export function getGameProgressRecord(
  chapterId: string,
  gameId: string,
  uid?: string
): GameProgressRecord | null {
  const prog = loadMathProgress(uid);
  return prog.gameRecords?.[makeGameRecordKey(chapterId, gameId)] ?? null;
}

/**
 * Upsert a completed Playtime game record for the active child, chapter, and game.
 * Prevents duplicate records on replay and synchronizes chapter-level stars & accuracy.
 */
export function recordGameCompletion(params: {
  classId: MathClassId;
  chapterId: string;
  gameId: string;
  scorePct: number;
  correctAnswers: number;
  incorrectAnswers: number;
  totalGamesInChapter?: number;
}): MathPlatformProgress {
  const childId = getActiveChildUid();
  const current = loadMathProgress(childId);
  const key = makeGameRecordKey(params.chapterId, params.gameId);
  const prevGame = current.gameRecords?.[key];
  const clampedScore = Math.max(0, Math.min(100, Math.round(params.scorePct)));
  const nowIso = new Date().toISOString();

  const updatedGame: GameProgressRecord = {
    childId,
    classId: params.classId,
    subject: "mathematics",
    chapterId: params.chapterId,
    gameId: params.gameId,
    status: "COMPLETED",
    attempts: (prevGame?.attempts ?? 0) + 1,
    correctAnswers: Math.max(prevGame?.correctAnswers ?? 0, params.correctAnswers),
    incorrectAnswers: params.incorrectAnswers,
    bestScore: Math.max(prevGame?.bestScore ?? 0, clampedScore),
    latestScore: clampedScore,
    completedAt: prevGame?.completedAt || nowIso,
    updatedAt: nowIso,
  };

  const nextGameRecords: Record<string, GameProgressRecord> = {
    ...(current.gameRecords || {}),
    [key]: updatedGame,
  };

  // Recompute chapter-level completed game count & best accuracy
  const chapterGames = Object.values(nextGameRecords).filter(
    (g) => g.chapterId === params.chapterId && g.status === "COMPLETED"
  );
  const avgBestScore =
    chapterGames.length > 0
      ? Math.round(chapterGames.reduce((sum, g) => sum + g.bestScore, 0) / chapterGames.length)
      : clampedScore;

  const prevRec = current.chapterRecords?.[params.chapterId];
  const prevStars = prevRec?.starsEarned ?? 0;
  const computedStars = calculateChapterStars(avgBestScore, true, prevRec?.hintsUsed ?? 0);
  const bestStars = Math.max(prevStars, computedStars);

  const updatedChapterRec: ChapterProgressRecord = {
    chapterId: params.chapterId,
    activitiesAttempted: Math.max(prevRec?.activitiesAttempted ?? 0, chapterGames.length),
    activitiesCompleted: Math.max(prevRec?.activitiesCompleted ?? 0, chapterGames.length),
    correctAnswers: (prevRec?.correctAnswers ?? 0) + params.correctAnswers,
    incorrectAnswers: (prevRec?.incorrectAnswers ?? 0) + params.incorrectAnswers,
    retries: prevRec?.retries ?? 0,
    hintsUsed: prevRec?.hintsUsed ?? 0,
    completed: true,
    starsEarned: bestStars,
    bestScore: Math.max(prevRec?.bestScore ?? 0, avgBestScore),
    lastActivityDate: nowIso,
  };

  const completedChapterIds = current.completedChapterIds.includes(params.chapterId)
    ? current.completedChapterIds
    : [...current.completedChapterIds, params.chapterId];

  const next: MathPlatformProgress = {
    ...current,
    completedChapterIds,
    chapterScores: {
      ...current.chapterScores,
      [params.chapterId]: updatedChapterRec.bestScore,
    },
    chapterRecords: {
      ...(current.chapterRecords || {}),
      [params.chapterId]: updatedChapterRec,
    },
    gameRecords: nextGameRecords,
  };

  saveMathProgress(next, childId);

  const starDelta = Math.max(0, bestStars - prevStars);
  if (starDelta > 0) {
    awardStar(starDelta);
  }
  if (!prevGame) {
    markGameCompleted();
  }

  return next;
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
  _starsReward: number,
  coinsReward: number,
  meta?: {
    activitiesAttempted?: number;
    activitiesCompleted?: number;
    correctAnswers?: number;
    incorrectAnswers?: number;
    retries?: number;
    hintsUsed?: number;
  }
): MathPlatformProgress {
  const clampedScore = Math.max(0, Math.min(100, Math.round(scorePct)));
  const hintsUsed = meta?.hintsUsed ?? 0;
  const earnedNow = calculateChapterStars(clampedScore, true, hintsUsed);

  const alreadyCompleted = current.completedChapterIds.includes(chapterId);
  const completedChapterIds = alreadyCompleted
    ? current.completedChapterIds
    : [...current.completedChapterIds, chapterId];

  const prevRecords = current.chapterRecords || {};
  const prevRec = prevRecords[chapterId];
  const prevBestScore = Math.max(current.chapterScores[chapterId] ?? 0, prevRec?.bestScore ?? 0);
  const prevStars = prevRec?.starsEarned ?? 0;
  const bestStars = Math.max(prevStars, earnedNow);

  const updatedRecord: ChapterProgressRecord = {
    chapterId,
    activitiesAttempted: meta?.activitiesAttempted ?? prevRec?.activitiesAttempted ?? 5,
    activitiesCompleted: meta?.activitiesCompleted ?? 5,
    correctAnswers: meta?.correctAnswers ?? Math.round((clampedScore / 100) * 5),
    incorrectAnswers: meta?.incorrectAnswers ?? Math.max(0, 5 - Math.round((clampedScore / 100) * 5)),
    retries: (prevRec?.retries ?? 0) + (alreadyCompleted ? 1 : 0),
    hintsUsed: Math.min(prevRec?.hintsUsed ?? hintsUsed, hintsUsed),
    completed: true,
    starsEarned: bestStars,
    bestScore: Math.max(prevBestScore, clampedScore),
    lastActivityDate: new Date().toISOString(),
  };

  const next: MathPlatformProgress = {
    ...current,
    completedChapterIds,
    chapterScores: {
      ...current.chapterScores,
      [chapterId]: updatedRecord.bestScore,
    },
    chapterRecords: {
      ...prevRecords,
      [chapterId]: updatedRecord,
    },
  };
  saveMathProgress(next);

  // Award only the delta of newly earned stars so replaying never duplicates stars!
  const starDelta = Math.max(0, bestStars - prevStars);
  recordAttempt(clampedScore >= 55);
  if (starDelta > 0) {
    awardStar(starDelta);
  }
  if (!alreadyCompleted) {
    awardCoin(coinsReward);
    markGameCompleted();
  }

  return next;
}
