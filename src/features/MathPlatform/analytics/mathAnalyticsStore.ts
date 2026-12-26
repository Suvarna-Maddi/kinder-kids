import { auth, db } from "@/lib/firebase";
import { doc, setDoc } from "firebase/firestore";
import { awardCoin, awardStar, markGameCompleted, recordAttempt } from "@/lib/progress";

export type MasteryStatus = "not_started" | "in_progress" | "practiced" | "assessed" | "mastered";

export interface StudentActivityAttempt {
  id: string;
  chapterId: string;
  stage: "learn" | "explore" | "guided" | "practice" | "assessment";
  conceptKey: string;
  conceptLabel: string;
  correct: boolean;
  hintsUsed: number;
  responseTimeMs: number;
  timestamp: number;
}

export interface StudentConceptProgress {
  conceptKey: string;
  conceptLabel: string;
  chapterId: string;
  attempts: number;
  correct: number;
  incorrect: number;
  accuracyPct: number;
  masteryLevel: "needs_practice" | "developing" | "mastered";
  lastUpdated: number;
}

export interface StudentAssessmentResult {
  id: string;
  chapterId: string;
  timestamp: number;
  totalQuestions: number;
  correctAnswers: number;
  incorrectAnswers: number;
  accuracyPct: number;
  durationSec: number;
  passed: boolean;
  starsEarned: number;
}

export interface StudentChapterProgress {
  chapterId: string;
  classId: string;
  startedAt: number;
  completedAt: number | null;
  totalTimeSec: number;
  attempts: number;
  correct: number;
  incorrect: number;
  accuracyPct: number;
  status: MasteryStatus;
  bestAssessmentPct: number;
  starsEarned: number;
}

export interface StudentDailySummary {
  date: string; // YYYY-MM-DD
  totalTimeSec: number;
  attempts: number;
  correct: number;
  chaptersTouched: string[];
}

export interface StudentMathAnalytics {
  userId: string;
  chapters: Record<string, StudentChapterProgress>;
  concepts: Record<string, StudentConceptProgress>;
  assessments: StudentAssessmentResult[];
  recentAttempts: StudentActivityAttempt[];
  daily: Record<string, StudentDailySummary>;
  lastActiveAt: number | null;
}

function getStorageKey(uid: string): string {
  return `kks_math_analytics_v1_${uid}`;
}

function getCurrentUserId(): string {
  return auth?.currentUser?.uid || "guest";
}

function getTodayKey(): string {
  return new Date().toISOString().slice(0, 10);
}

export function createEmptyAnalytics(userId = getCurrentUserId()): StudentMathAnalytics {
  return {
    userId,
    chapters: {},
    concepts: {},
    assessments: [],
    recentAttempts: [],
    daily: {},
    lastActiveAt: null,
  };
}

export function loadMathAnalytics(): StudentMathAnalytics {
  const uid = getCurrentUserId();
  if (typeof window === "undefined") return createEmptyAnalytics(uid);
  try {
    const raw = localStorage.getItem(getStorageKey(uid));
    if (!raw) return createEmptyAnalytics(uid);
    const parsed = JSON.parse(raw);
    return {
      ...createEmptyAnalytics(uid),
      ...parsed,
      userId: uid,
    };
  } catch {
    return createEmptyAnalytics(uid);
  }
}

export function persistMathAnalytics(data: StudentMathAnalytics): void {
  const uid = getCurrentUserId();
  const payload: StudentMathAnalytics = { ...data, userId: uid, lastActiveAt: Date.now() };
  if (typeof window !== "undefined") {
    try {
      localStorage.setItem(getStorageKey(uid), JSON.stringify(payload));
    } catch {
      // Ignore storage quota errors
    }
  }

  // Persist to Firestore under authenticated user's document (non-blocking, safe merge)
  if (auth?.currentUser && db) {
    const userRef = doc(db, "users", auth.currentUser.uid);
    setDoc(
      userRef,
      {
        mathAnalytics: {
          chapters: payload.chapters,
          concepts: payload.concepts,
          assessments: payload.assessments.slice(-40),
          daily: payload.daily,
          lastActiveAt: payload.lastActiveAt,
        },
      },
      { merge: true }
    ).catch(() => {
      // Offline or rules fallback; localStorage already saved
    });
  }
}

export function logActivityAttempt(params: {
  chapterId: string;
  classId: string;
  stage: StudentActivityAttempt["stage"];
  conceptKey: string;
  conceptLabel: string;
  correct: boolean;
  hintsUsed?: number;
  responseTimeMs?: number;
}): StudentMathAnalytics {
  const current = loadMathAnalytics();
  const now = Date.now();
  const today = getTodayKey();
  const respMs = Math.max(200, params.responseTimeMs ?? 2000);
  const deltaSec = Math.min(60, Math.max(1, Math.round(respMs / 1000)));

  const attempt: StudentActivityAttempt = {
    id: `${now}-${Math.random().toString(36).slice(2, 7)}`,
    chapterId: params.chapterId,
    stage: params.stage,
    conceptKey: params.conceptKey,
    conceptLabel: params.conceptLabel,
    correct: params.correct,
    hintsUsed: params.hintsUsed ?? 0,
    responseTimeMs: respMs,
    timestamp: now,
  };

  // Update concept-level progress
  const prevC = current.concepts[params.conceptKey] || {
    conceptKey: params.conceptKey,
    conceptLabel: params.conceptLabel,
    chapterId: params.chapterId,
    attempts: 0,
    correct: 0,
    incorrect: 0,
    accuracyPct: 0,
    masteryLevel: "developing" as const,
    lastUpdated: now,
  };
  const nextCAttempts = prevC.attempts + 1;
  const nextCCorrect = prevC.correct + (params.correct ? 1 : 0);
  const nextCIncorrect = prevC.incorrect + (params.correct ? 0 : 1);
  const nextCAcc = Math.round((nextCCorrect / nextCAttempts) * 100);
  const masteryLevel: StudentConceptProgress["masteryLevel"] =
    nextCAttempts >= 2 && nextCAcc >= 80
      ? "mastered"
      : nextCAcc < 65
      ? "needs_practice"
      : "developing";

  current.concepts[params.conceptKey] = {
    ...prevC,
    attempts: nextCAttempts,
    correct: nextCCorrect,
    incorrect: nextCIncorrect,
    accuracyPct: nextCAcc,
    masteryLevel,
    lastUpdated: now,
  };

  // Update chapter-level progress
  const prevCh = current.chapters[params.chapterId] || {
    chapterId: params.chapterId,
    classId: params.classId,
    startedAt: now,
    completedAt: null,
    totalTimeSec: 0,
    attempts: 0,
    correct: 0,
    incorrect: 0,
    accuracyPct: 0,
    status: "in_progress" as MasteryStatus,
    bestAssessmentPct: 0,
    starsEarned: 0,
  };
  const nextChAttempts = prevCh.attempts + 1;
  const nextChCorrect = prevCh.correct + (params.correct ? 1 : 0);
  const nextChIncorrect = prevCh.incorrect + (params.correct ? 0 : 1);
  const nextChAcc = Math.round((nextChCorrect / nextChAttempts) * 100);

  current.chapters[params.chapterId] = {
    ...prevCh,
    totalTimeSec: prevCh.totalTimeSec + deltaSec,
    attempts: nextChAttempts,
    correct: nextChCorrect,
    incorrect: nextChIncorrect,
    accuracyPct: nextChAcc,
    status:
      prevCh.status === "mastered" || prevCh.status === "assessed"
        ? prevCh.status
        : params.stage === "practice"
        ? "practiced"
        : "in_progress",
  };

  // Update daily summary
  const prevDay = current.daily[today] || {
    date: today,
    totalTimeSec: 0,
    attempts: 0,
    correct: 0,
    chaptersTouched: [],
  };
  current.daily[today] = {
    date: today,
    totalTimeSec: prevDay.totalTimeSec + deltaSec,
    attempts: prevDay.attempts + 1,
    correct: prevDay.correct + (params.correct ? 1 : 0),
    chaptersTouched: prevDay.chaptersTouched.includes(params.chapterId)
      ? prevDay.chaptersTouched
      : [...prevDay.chaptersTouched, params.chapterId],
  };

  current.recentAttempts = [...current.recentAttempts.slice(-99), attempt];

  // Sync attempt with global KinderKidsSpace progress
  recordAttempt(params.correct);
  persistMathAnalytics(current);
  return current;
}

export function recordAssessmentCompletion(
  paramsOrChapterId:
    | {
        chapterId: string;
        classId: string;
        totalQuestions: number;
        correctAnswers: number;
        durationSec: number;
        starsReward: number;
        coinsReward: number;
      }
    | string,
  classIdArg?: string,
  correctAnswersArg?: number,
  totalQuestionsArg?: number,
  starsRewardArg?: number
): { analytics: StudentMathAnalytics; result: StudentAssessmentResult } {
  const params =
    typeof paramsOrChapterId === "string"
      ? {
          chapterId: paramsOrChapterId,
          classId: classIdArg || "lkg",
          correctAnswers: Number(correctAnswersArg ?? 0),
          totalQuestions: Math.max(1, Number(totalQuestionsArg ?? 10)),
          durationSec: 60,
          starsReward: Number(starsRewardArg ?? 3),
          coinsReward: 15,
        }
      : {
          ...paramsOrChapterId,
          durationSec: Number(paramsOrChapterId.durationSec ?? 60),
          starsReward: Number(paramsOrChapterId.starsReward ?? 3),
          coinsReward: Number(paramsOrChapterId.coinsReward ?? 15),
        };
  const current = loadMathAnalytics();
  const now = Date.now();
  const incorrectAnswers = Math.max(0, params.totalQuestions - params.correctAnswers);
  const accuracyPct = Math.round(
    (params.correctAnswers / Math.max(1, params.totalQuestions)) * 100
  );
  const passed = accuracyPct >= 60;
  const starsEarned = accuracyPct >= 85 ? params.starsReward : passed ? Math.max(1, params.starsReward - 1) : 1;

  const result: StudentAssessmentResult = {
    id: `assess-${now}`,
    chapterId: params.chapterId,
    timestamp: now,
    totalQuestions: params.totalQuestions,
    correctAnswers: params.correctAnswers,
    incorrectAnswers,
    accuracyPct,
    durationSec: Math.max(5, Math.round(params.durationSec)),
    passed,
    starsEarned,
  };

  current.assessments = [...current.assessments.slice(-49), result];

  const prevCh = current.chapters[params.chapterId] || {
    chapterId: params.chapterId,
    classId: params.classId,
    startedAt: now,
    completedAt: null,
    totalTimeSec: 0,
    attempts: 0,
    correct: 0,
    incorrect: 0,
    accuracyPct: 0,
    status: "in_progress" as MasteryStatus,
    bestAssessmentPct: 0,
    starsEarned: 0,
  };

  const bestAssessmentPct = Math.max(prevCh.bestAssessmentPct, accuracyPct);
  const nextStatus: MasteryStatus =
    bestAssessmentPct >= 80 ? "mastered" : passed ? "assessed" : "practiced";

  current.chapters[params.chapterId] = {
    ...prevCh,
    completedAt: passed ? now : prevCh.completedAt,
    totalTimeSec: prevCh.totalTimeSec + result.durationSec,
    bestAssessmentPct,
    status: nextStatus,
    starsEarned: Math.max(prevCh.starsEarned, starsEarned),
  };

  // Award real global stars & coins
  awardStar(starsEarned);
  awardCoin(passed ? params.coinsReward : Math.round(params.coinsReward / 2));
  if (passed) markGameCompleted();

  persistMathAnalytics(current);
  return { analytics: current, result };
}
