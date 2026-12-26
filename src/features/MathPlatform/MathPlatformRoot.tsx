import React, { useState, useMemo, useEffect } from "react";
import { auth } from "@/lib/firebase";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  Sparkles,
  Play,
  CheckCircle2,
  Calculator,
  BookOpen,
  Star,
  GraduationCap,
  ChevronRight,
} from "lucide-react";
import { playClick } from "@/lib/sounds";
import { useProgress } from "@/lib/progress";
import MathGame from "@/features/MathGame";
import { MATH_CLASSES, STAGE_META } from "./data/classesData";
import { getChaptersForClass } from "./data/preschoolCurriculum";
import {
  completeMathChapter,
  loadMathProgress,
  recordChapterVisit,
  syncMathProgressFromCloud,
} from "./mathProgress";
import { ChapterPlayer } from "./ChapterPlayer";
import { Nursery7StageChapterPlayer } from "./nursery3d/Nursery7StageChapterPlayer";
import { NurseryCh2BerriesPlayer } from "./nursery3d/NurseryCh2BerriesPlayer";
import { NurseryCh3MarketPlayer } from "./nursery3d/NurseryCh3MarketPlayer";
import { NurseryCh4NumberTrainPlayer } from "./nursery3d/NurseryCh4NumberTrainPlayer";
import { NurseryCh5ZeroPlayer } from "./nursery3d/NurseryCh5ZeroPlayer";
import { NurseryCh6AdditionPlayer } from "./nursery3d/NurseryCh6AdditionPlayer";
import { NurseryCh7SubtractionPlayer } from "./nursery3d/NurseryCh7SubtractionPlayer";
import { NurseryCh8MissingNumbersPlayer } from "./nursery3d/NurseryCh8MissingNumbersPlayer";
import { NurseryCh9MeasurementPlayer } from "./nursery3d/NurseryCh9MeasurementPlayer";
import { NurseryCh10StoriesPlayer } from "./nursery3d/NurseryCh10StoriesPlayer";
import { LkgCh1Numbers20Player } from "./lkg3d/LkgCh1Numbers20Player";
import { LkgCh2CountingObjectsPlayer } from "./lkg3d/LkgCh2CountingObjectsPlayer";
import { LkgCh3Numbers50Player } from "./lkg3d/LkgCh3Numbers50Player";
import { LkgCh4ComparisonPlayer } from "./lkg3d/LkgCh4ComparisonPlayer";
import { LkgCh5BeforeAfterPlayer } from "./lkg3d/LkgCh5BeforeAfterPlayer";
import { LkgCh6AdditionPlayer } from "./lkg3d/LkgCh6AdditionPlayer";
import { LkgCh7SubtractionPlayer } from "./lkg3d/LkgCh7SubtractionPlayer";
import { LkgCh8ShapesPlayer } from "./lkg3d/LkgCh8ShapesPlayer";
import { LkgCh9PatternsPlayer } from "./lkg3d/LkgCh9PatternsPlayer";
import { LkgCh10SortingPlayer } from "./lkg3d/LkgCh10SortingPlayer";
import { UkgCh1Numbers100Player } from "./ukg3d/UkgCh1Numbers100Player";
import { UkgCh2NumberNamesPlayer } from "./ukg3d/UkgCh2NumberNamesPlayer";
import { UkgCh3PlaceValuePlayer } from "./ukg3d/UkgCh3PlaceValuePlayer";
import { UkgCh4AdditionPlayer } from "./ukg3d/UkgCh4AdditionPlayer";
import { UkgCh5SubtractionPlayer } from "./ukg3d/UkgCh5SubtractionPlayer";
import { UkgCh6MultiplicationPlayer } from "./ukg3d/UkgCh6MultiplicationPlayer";
import { UkgCh7ShapesGeometryPlayer } from "./ukg3d/UkgCh7ShapesGeometryPlayer";
import { UkgCh8MeasurementPlayer } from "./ukg3d/UkgCh8MeasurementPlayer";
import { UkgCh9TimeCalendarPlayer } from "./ukg3d/UkgCh9TimeCalendarPlayer";
import { UkgCh10MoneyPlayer } from "./ukg3d/UkgCh10MoneyPlayer";
import { UkgCh11PatternsLogicPlayer } from "./ukg3d/UkgCh11PatternsLogicPlayer";
import { UkgCh12SortingDataPlayer } from "./ukg3d/UkgCh12SortingDataPlayer";
import { ParentAnalyticsDashboard } from "./analytics/ParentAnalyticsDashboard";
import { MathFoundationHub } from "./MathFoundationHub";
import { MATH_FOUNDATION_LESSONS } from "./data/foundationCurriculum";
import { Math3DIcon } from "./components/Math3DIcon";
import type { ChapterDefinition, MathClassId, SchoolStage } from "./types";

type ActiveView = "home" | "foundation" | "class" | "chapter" | "arithmetic" | "analytics";

const STAGES: SchoolStage[] = ["preschool", "primary", "middle", "secondary"];

export default function MathPlatformRoot() {
  const globalProgress = useProgress();
  const [mathProgress, setMathProgress] = useState(() => loadMathProgress());
  const [view, setView] = useState<ActiveView>("home");

  // Reload per-child progress (local + Firestore cloud) whenever the signed-in child account changes
  useEffect(() => {
    if (!auth) return;
    const unsub = auth.onAuthStateChanged((user) => {
      const uid = user?.uid || "guest";
      setMathProgress(loadMathProgress(uid));
      if (user?.uid) {
        syncMathProgressFromCloud(user.uid).then((merged) => {
          setMathProgress(merged);
        });
      }
    });
    return () => unsub();
  }, []);

  // Refresh progress whenever returning from a chapter view
  useEffect(() => {
    if (view === "class" || view === "home") {
      setMathProgress(loadMathProgress());
    }
  }, [view]);
  const [activeClassId, setActiveClassId] = useState<MathClassId>("nursery");
  const [activeChapterId, setActiveChapterId] = useState<string | null>(null);

  const activeClass = useMemo(
    () => MATH_CLASSES.find((c) => c.id === activeClassId) || MATH_CLASSES[0],
    [activeClassId]
  );

  const classChapters = useMemo(() => getChaptersForClass(activeClassId), [activeClassId]);

  const activeChapter: ChapterDefinition | null = useMemo(
    () => classChapters.find((ch) => ch.id === activeChapterId) || null,
    [classChapters, activeChapterId]
  );

  const openClass = (classId: MathClassId) => {
    playClick();
    setActiveClassId(classId);
    setView("class");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const openChapter = (chapter: ChapterDefinition) => {
    playClick();
    setActiveClassId(chapter.classId);
    setActiveChapterId(chapter.id);
    setMathProgress((prev) =>
      recordChapterVisit(prev, chapter.classId, chapter.id, chapter.title)
    );
    setView("chapter");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // ---- VIEW: PARENT & STUDENT PROGRESS ANALYTICS DASHBOARD ----
  if (view === "analytics") {
    return (
      <ParentAnalyticsDashboard
        onBack={() => {
          setView("home");
          window.scrollTo({ top: 0, behavior: "smooth" });
        }}
      />
    );
  }

  // ---- VIEW: DEDICATED MATH FOUNDATION (18 REALISTIC 3D LESSONS) ----
  if (view === "foundation") {
    return (
      <MathFoundationHub
        completedIds={mathProgress.completedChapterIds}
        onBackToMathHome={() => {
          setView("home");
          window.scrollTo({ top: 0, behavior: "smooth" });
        }}
        onCompleteLesson={(lesson) => {
          setMathProgress((prev) =>
            completeMathChapter(
              prev,
              lesson.id,
              100,
              lesson.starsReward,
              lesson.coinsReward
            )
          );
        }}
      />
    );
  }

  // ---- VIEW: EXISTING ARITHMETIC PRACTICE (PRESERVED!) ----
  if (view === "arithmetic") {
    return (
      <div className="w-full">
        <div className="max-w-5xl mx-auto px-4 pt-4">
          <button
            onClick={() => {
              playClick();
              setView("home");
            }}
            className="px-4 py-2 rounded-2xl bg-white hover:bg-slate-100 border border-slate-200 text-slate-800 font-black text-xs flex items-center gap-1.5 shadow-2xs cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Mathematics Hub</span>
          </button>
        </div>
        <MathGame />
      </div>
    );
  }

  // ---- VIEW: INTERACTIVE CHAPTER PLAYER (All 10 Nursery chapters use the 7-stage 3D & Analytics engine!) ----
  if (view === "chapter" && activeChapter) {
    const idx = classChapters.findIndex((c) => c.id === activeChapter.id);
    const nextChapter = idx >= 0 && idx + 1 < classChapters.length ? classChapters[idx + 1] : undefined;
    const handleComplete = (scorePct: number) => {
      setMathProgress((prev) =>
        completeMathChapter(
          prev,
          activeChapter.id,
          scorePct,
          activeChapter.starsReward,
          activeChapter.coinsReward
        )
      );
    };

    if (activeChapter.id === "nur-2-one-to-one-counting") {
      return (
        <NurseryCh2BerriesPlayer
          chapter={activeChapter}
          onBack={() => setView("class")}
          onCompleteChapter={handleComplete}
          onNextChapter={nextChapter ? () => openChapter(nextChapter) : undefined}
        />
      );
    }

    if (activeChapter.id === "nur-3-number-quantity") {
      return (
        <NurseryCh3MarketPlayer
          chapter={activeChapter}
          onBack={() => setView("class")}
          onCompleteChapter={handleComplete}
          onNextChapter={nextChapter ? () => openChapter(nextChapter) : undefined}
        />
      );
    }

    if (activeChapter.id === "nur-4-number-sequence") {
      return (
        <NurseryCh4NumberTrainPlayer
          chapter={activeChapter}
          onBack={() => setView("class")}
          onCompleteChapter={handleComplete}
          onNextChapter={nextChapter ? () => openChapter(nextChapter) : undefined}
        />
      );
    }

    if (activeChapter.id === "nur-5-understanding-zero") {
      return (
        <NurseryCh5ZeroPlayer
          chapter={activeChapter}
          onBack={() => setView("class")}
          onCompleteChapter={handleComplete}
          onNextChapter={nextChapter ? () => openChapter(nextChapter) : undefined}
        />
      );
    }

    if (activeChapter.id === "nur-6-intro-addition") {
      return (
        <NurseryCh6AdditionPlayer
          chapter={activeChapter}
          onBack={() => setView("class")}
          onCompleteChapter={handleComplete}
          onNextChapter={nextChapter ? () => openChapter(nextChapter) : undefined}
        />
      );
    }

    if (activeChapter.id === "nur-7-intro-subtraction") {
      return (
        <NurseryCh7SubtractionPlayer
          chapter={activeChapter}
          onBack={() => setView("class")}
          onCompleteChapter={handleComplete}
          onNextChapter={nextChapter ? () => openChapter(nextChapter) : undefined}
        />
      );
    }

    if (activeChapter.id === "nur-8-missing-numbers-patterns") {
      return (
        <NurseryCh8MissingNumbersPlayer
          chapter={activeChapter}
          onBack={() => setView("class")}
          onCompleteChapter={handleComplete}
          onNextChapter={nextChapter ? () => openChapter(nextChapter) : undefined}
        />
      );
    }

    if (activeChapter.id === "nur-9-intro-measurement") {
      return (
        <NurseryCh9MeasurementPlayer
          chapter={activeChapter}
          onBack={() => setView("class")}
          onCompleteChapter={handleComplete}
          onNextChapter={nextChapter ? () => openChapter(nextChapter) : undefined}
        />
      );
    }

    if (activeChapter.id === "nur-10-everyday-math-stories") {
      return (
        <NurseryCh10StoriesPlayer
          chapter={activeChapter}
          onBack={() => setView("class")}
          onCompleteChapter={handleComplete}
          onNextChapter={nextChapter ? () => openChapter(nextChapter) : undefined}
        />
      );
    }

    if (activeChapter.id === "lkg-1-numbers-1-20") {
      return (
        <LkgCh1Numbers20Player
          chapter={activeChapter}
          onBack={() => setView("class")}
          onCompleteChapter={handleComplete}
          onNextChapter={nextChapter ? () => openChapter(nextChapter) : undefined}
        />
      );
    }

    if (activeChapter.id === "lkg-2-counting-objects") {
      return (
        <LkgCh2CountingObjectsPlayer
          chapter={activeChapter}
          onBack={() => setView("class")}
          onCompleteChapter={handleComplete}
          onNextChapter={nextChapter ? () => openChapter(nextChapter) : undefined}
        />
      );
    }

    if (activeChapter.id === "lkg-3-numbers-1-50") {
      return (
        <LkgCh3Numbers50Player
          chapter={activeChapter}
          onBack={() => setView("class")}
          onCompleteChapter={handleComplete}
          onNextChapter={nextChapter ? () => openChapter(nextChapter) : undefined}
        />
      );
    }

    if (activeChapter.id === "lkg-4-number-comparison") {
      return (
        <LkgCh4ComparisonPlayer
          chapter={activeChapter}
          onBack={() => setView("class")}
          onCompleteChapter={handleComplete}
          onNextChapter={nextChapter ? () => openChapter(nextChapter) : undefined}
        />
      );
    }

    if (activeChapter.id === "lkg-5-before-after-between") {
      return (
        <LkgCh5BeforeAfterPlayer
          chapter={activeChapter}
          onBack={() => setView("class")}
          onCompleteChapter={handleComplete}
          onNextChapter={nextChapter ? () => openChapter(nextChapter) : undefined}
        />
      );
    }

    if (activeChapter.id === "lkg-6-basic-addition") {
      return (
        <LkgCh6AdditionPlayer
          chapter={activeChapter}
          onBack={() => setView("class")}
          onCompleteChapter={handleComplete}
          onNextChapter={nextChapter ? () => openChapter(nextChapter) : undefined}
        />
      );
    }

    if (activeChapter.id === "lkg-7-basic-subtraction") {
      return (
        <LkgCh7SubtractionPlayer
          chapter={activeChapter}
          onBack={() => setView("class")}
          onCompleteChapter={handleComplete}
          onNextChapter={nextChapter ? () => openChapter(nextChapter) : undefined}
        />
      );
    }

    if (activeChapter.id === "lkg-8-shapes-around-us") {
      return (
        <LkgCh8ShapesPlayer
          chapter={activeChapter}
          onBack={() => setView("class")}
          onCompleteChapter={handleComplete}
          onNextChapter={nextChapter ? () => openChapter(nextChapter) : undefined}
        />
      );
    }

    if (activeChapter.id === "lkg-9-patterns") {
      return (
        <LkgCh9PatternsPlayer
          chapter={activeChapter}
          onBack={() => setView("class")}
          onCompleteChapter={handleComplete}
          onNextChapter={nextChapter ? () => openChapter(nextChapter) : undefined}
        />
      );
    }

    if (activeChapter.id === "lkg-10-sorting-grouping") {
      return (
        <LkgCh10SortingPlayer
          chapter={activeChapter}
          onBack={() => setView("class")}
          onCompleteChapter={handleComplete}
          onNextChapter={nextChapter ? () => openChapter(nextChapter) : undefined}
        />
      );
    }

    if (activeChapter.id === "ukg-1-numbers-1-100") {
      return (
        <UkgCh1Numbers100Player
          chapter={activeChapter}
          onBack={() => setView("class")}
          onCompleteChapter={handleComplete}
          onNextChapter={nextChapter ? () => openChapter(nextChapter) : undefined}
        />
      );
    }

    if (activeChapter.id === "ukg-2-number-names") {
      return (
        <UkgCh2NumberNamesPlayer
          chapter={activeChapter}
          onBack={() => setView("class")}
          onCompleteChapter={handleComplete}
          onNextChapter={nextChapter ? () => openChapter(nextChapter) : undefined}
        />
      );
    }

    if (activeChapter.id === "ukg-3-place-value") {
      return (
        <UkgCh3PlaceValuePlayer
          chapter={activeChapter}
          onBack={() => setView("class")}
          onCompleteChapter={handleComplete}
          onNextChapter={nextChapter ? () => openChapter(nextChapter) : undefined}
        />
      );
    }

    if (activeChapter.id === "ukg-4-addition") {
      return (
        <UkgCh4AdditionPlayer
          chapter={activeChapter}
          onBack={() => setView("class")}
          onCompleteChapter={handleComplete}
          onNextChapter={nextChapter ? () => openChapter(nextChapter) : undefined}
        />
      );
    }

    if (activeChapter.id === "ukg-5-subtraction") {
      return (
        <UkgCh5SubtractionPlayer
          chapter={activeChapter}
          onBack={() => setView("class")}
          onCompleteChapter={handleComplete}
          onNextChapter={nextChapter ? () => openChapter(nextChapter) : undefined}
        />
      );
    }

    if (activeChapter.id === "ukg-6-skip-counting") {
      return (
        <UkgCh6MultiplicationPlayer
          chapter={activeChapter}
          onBack={() => setView("class")}
          onCompleteChapter={handleComplete}
          onNextChapter={nextChapter ? () => openChapter(nextChapter) : undefined}
        />
      );
    }

    if (activeChapter.id === "ukg-7-shapes-geometry") {
      return (
        <UkgCh7ShapesGeometryPlayer
          chapter={activeChapter}
          onBack={() => setView("class")}
          onCompleteChapter={handleComplete}
          onNextChapter={nextChapter ? () => openChapter(nextChapter) : undefined}
        />
      );
    }

    if (activeChapter.id === "ukg-8-measurement") {
      return (
        <UkgCh8MeasurementPlayer
          chapter={activeChapter}
          onBack={() => setView("class")}
          onCompleteChapter={handleComplete}
          onNextChapter={nextChapter ? () => openChapter(nextChapter) : undefined}
        />
      );
    }

    if (activeChapter.id === "ukg-9-time-calendar") {
      return (
        <UkgCh9TimeCalendarPlayer
          chapter={activeChapter}
          onBack={() => setView("class")}
          onCompleteChapter={handleComplete}
          onNextChapter={nextChapter ? () => openChapter(nextChapter) : undefined}
        />
      );
    }

    if (activeChapter.id === "ukg-10-money") {
      return (
        <UkgCh10MoneyPlayer
          chapter={activeChapter}
          onBack={() => setView("class")}
          onCompleteChapter={handleComplete}
          onNextChapter={nextChapter ? () => openChapter(nextChapter) : undefined}
        />
      );
    }

    if (activeChapter.id === "ukg-11-patterns-logic") {
      return (
        <UkgCh11PatternsLogicPlayer
          chapter={activeChapter}
          onBack={() => setView("class")}
          onCompleteChapter={handleComplete}
          onNextChapter={nextChapter ? () => openChapter(nextChapter) : undefined}
        />
      );
    }

    if (activeChapter.id === "ukg-12-sorting-data") {
      return (
        <UkgCh12SortingDataPlayer
          chapter={activeChapter}
          onBack={() => setView("class")}
          onCompleteChapter={handleComplete}
          onNextChapter={nextChapter ? () => openChapter(nextChapter) : undefined}
        />
      );
    }

    if (activeChapter.classId === "nursery") {
      return (
        <Nursery7StageChapterPlayer
          chapter={activeChapter}
          onBack={() => setView("class")}
          onCompleteChapter={handleComplete}
          onNextChapter={nextChapter ? () => openChapter(nextChapter) : undefined}
        />
      );
    }

    return (
      <ChapterPlayer
        chapter={activeChapter}
        isCompleted={mathProgress.completedChapterIds.includes(activeChapter.id)}
        onBack={() => setView("class")}
        onCompleteChapter={handleComplete}
        onNextChapter={nextChapter ? () => openChapter(nextChapter) : undefined}
      />
    );
  }

  // ---- VIEW: CLASS-WISE DASHBOARD ----
  if (view === "class") {
    const completedCount = classChapters.filter((ch) =>
      mathProgress.completedChapterIds.includes(ch.id)
    ).length;
    const progressPct =
      classChapters.length > 0 ? Math.round((completedCount / classChapters.length) * 100) : 0;
    const recommendedChapter =
      classChapters.find((ch) => !mathProgress.completedChapterIds.includes(ch.id)) ||
      classChapters[0];

    return (
      <div className="w-full max-w-6xl mx-auto px-3 sm:px-6 py-4 sm:py-6 flex flex-col gap-5">
        {/* Back + Class Banner */}
        <div
          className={`p-5 sm:p-7 rounded-3xl bg-gradient-to-br ${activeClass.gradient} border-2 ${activeClass.borderColor} shadow-sm flex flex-col gap-4`}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <button
              onClick={() => {
                playClick();
                setView("home");
              }}
              className="px-3.5 py-1.5 rounded-2xl bg-white/90 hover:bg-white border border-slate-200 text-slate-800 font-black text-xs flex items-center gap-1.5 cursor-pointer shadow-2xs"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>All Classes</span>
            </button>

            <span className="px-3 py-1 rounded-full bg-white/90 border border-slate-200 text-xs font-black text-slate-700">
              {activeClass.ageRange} • {activeClass.chapterCount} Chapters
            </span>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-3xl bg-white shadow-sm flex items-center justify-center text-4xl shrink-0">
                {activeClass.emoji}
              </div>
              <div>
                <h1 className="text-2xl sm:text-3xl font-display font-black text-slate-900">
                  {activeClass.name} Mathematics
                </h1>
                <p className="text-xs sm:text-sm font-semibold text-slate-700 mt-0.5">
                  {activeClass.tagline}
                </p>
              </div>
            </div>

            {classChapters.length > 0 && (
              <div className="bg-white/90 p-3.5 rounded-2xl border border-slate-200 min-w-[200px]">
                <div className="flex items-center justify-between text-xs font-black text-slate-700 mb-1.5">
                  <span>Progress</span>
                  <span>
                    {completedCount}/{classChapters.length} ({progressPct}%)
                  </span>
                </div>
                <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${activeClass.badgeBg}`}
                    style={{ width: `${progressPct}%` }}
                  />
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Recommended Next Lesson + Quick Arithmetic Practice */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {recommendedChapter && (
            <div className="p-4 rounded-3xl bg-white border border-indigo-200 shadow-2xs flex items-center justify-between gap-3">
              <div className="min-w-0">
                <span className="text-[10px] font-black uppercase tracking-wider text-indigo-600">
                  Recommended Next Lesson
                </span>
                <h3 className="text-sm sm:text-base font-black text-slate-900 truncate">
                  {recommendedChapter.emoji} Ch {recommendedChapter.chapterNumber}:{" "}
                  {recommendedChapter.title}
                </h3>
              </div>
              <button
                onClick={() => openChapter(recommendedChapter)}
                className="px-4 py-2 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white font-black text-xs flex items-center gap-1 cursor-pointer shrink-0 shadow-xs"
              >
                <Play className="w-3.5 h-3.5 fill-current" />
                <span>Start</span>
              </button>
            </div>
          )}

          <div className="p-4 rounded-3xl bg-gradient-to-r from-emerald-50 to-teal-50 border border-emerald-200 shadow-2xs flex items-center justify-between gap-3">
            <div className="min-w-0">
              <span className="text-[10px] font-black uppercase tracking-wider text-emerald-700">
                Unlimited Practice
              </span>
              <h3 className="text-sm sm:text-base font-black text-slate-900">
                🧮 Arithmetic Practice (+ − × ÷)
              </h3>
            </div>
            <button
              onClick={() => {
                playClick();
                setView("arithmetic");
              }}
              className="px-4 py-2 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-black text-xs flex items-center gap-1 cursor-pointer shrink-0 shadow-xs"
            >
              <Calculator className="w-3.5 h-3.5" />
              <span>Practice</span>
            </button>
          </div>
        </div>

        {/* Chapters Grid OR Interactive Arithmetic Fallback for Upcoming Milestones */}
        {classChapters.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {classChapters.map((ch) => {
              const rec = mathProgress.chapterRecords?.[ch.id];
              const isDone = mathProgress.completedChapterIds.includes(ch.id) || Boolean(rec?.completed);
              const earnedStars = rec?.starsEarned ?? 0;
              const bestScore = rec?.bestScore ?? mathProgress.chapterScores[ch.id];
              return (
                <motion.button
                  key={ch.id}
                  whileHover={{ y: -3 }}
                  onClick={() => openChapter(ch)}
                  className={`text-left p-5 rounded-3xl border-2 transition-all cursor-pointer flex flex-col justify-between gap-3 shadow-2xs hover:shadow-md ${
                    isDone
                      ? "bg-emerald-50/60 border-emerald-300"
                      : "bg-white border-slate-200 hover:border-indigo-300"
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-3">
                      <span className="w-12 h-12 rounded-2xl bg-slate-50 border border-slate-200 flex items-center justify-center text-2xl shrink-0">
                        {ch.emoji}
                      </span>
                      <div>
                        <span className="text-[10px] font-black uppercase tracking-wider text-slate-400">
                          Chapter {ch.chapterNumber}
                        </span>
                        <h3 className="text-sm sm:text-base font-black text-slate-900 leading-snug">
                          {ch.title}
                        </h3>
                      </div>
                    </div>
                    {isDone && <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />}
                  </div>

                  <p className="text-xs font-medium text-slate-600 leading-relaxed">
                    {ch.objective}
                  </p>

                  <div className="flex items-center justify-between pt-2 border-t border-slate-100 text-xs font-black">
                    {earnedStars > 0 ? (
                      <span className="text-amber-600 flex items-center gap-0.5">
                        {[1, 2, 3, 4, 5].map((s) => (
                          <Star
                            key={s}
                            className={`w-3.5 h-3.5 ${
                              s <= earnedStars
                                ? "fill-amber-400 text-amber-400"
                                : "text-slate-200"
                            }`}
                          />
                        ))}
                        <span className="ml-1 text-[11px] text-slate-600">({earnedStars}/5)</span>
                      </span>
                    ) : (
                      <span className="text-slate-400 font-bold text-[11px]">
                        Not started
                      </span>
                    )}
                    <span className="text-indigo-600 flex items-center gap-1">
                      {isDone ? `Replay (${bestScore ?? 100}%)` : "Explore & Play"}
                      <ChevronRight className="w-3.5 h-3.5" />
                    </span>
                  </div>
                </motion.button>
              );
            })}
          </div>
        ) : (
          <div className="p-8 rounded-3xl bg-white border border-slate-200 text-center flex flex-col items-center gap-3">
            <div className="text-4xl">{activeClass.emoji}</div>
            <h3 className="text-lg font-black text-slate-900">
              {activeClass.name} Interactive Chapters — Coming in Next Milestone
            </h3>
            <p className="text-xs sm:text-sm text-slate-600 max-w-md">
              We are building full hands-on visual labs for {activeClass.name} next. Meanwhile,
              practice unlimited arithmetic with voice narration &amp; rewards!
            </p>
            <button
              onClick={() => {
                playClick();
                setView("arithmetic");
              }}
              className="mt-1 px-6 py-2.5 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white font-black text-sm flex items-center gap-2 cursor-pointer shadow-sm"
            >
              <Calculator className="w-4 h-4" />
              <span>Open Arithmetic Practice</span>
            </button>
          </div>
        )}
      </div>
    );
  }

  // ---- VIEW: MAIN MATHEMATICS HOME PAGE ----
  return (
    <div className="w-full max-w-7xl mx-auto px-3 sm:px-6 py-4 sm:py-6 flex flex-col gap-6">
      {/* 1. MATHEMATICS WELCOME BANNER */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-indigo-600 via-violet-600 to-fuchsia-600 text-white p-6 sm:p-9 shadow-lg">
        {/* Animated Floating 3D Geometric Objects */}
        <motion.div
          animate={{ y: [0, -10, 0], rotate: [0, 8, 0] }}
          transition={{ duration: 4, repeat: Infinity }}
          className="hidden sm:flex items-center gap-3 absolute top-6 right-10 opacity-85 select-none pointer-events-none"
        >
          <Math3DIcon kind="shapes-3" size={56} />
          <Math3DIcon kind="heavy-light" size={52} />
          <Math3DIcon kind="big-small" size={52} />
        </motion.div>

        <div className="relative z-10 max-w-2xl flex flex-col gap-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/20 backdrop-blur-sm text-xs font-black w-fit">
            <Sparkles className="w-3.5 h-3.5 text-amber-300" />
            <span>Nursery to Class 10 • Interactive Visual Math</span>
          </div>

          <h1 className="text-2xl sm:text-4xl font-display font-black leading-tight">
            Discover the Magic of Mathematics!
          </h1>
          <p className="text-xs sm:text-base text-indigo-100 font-medium leading-relaxed">
            Explore numbers, shapes, patterns, fractions, algebra and geometry through
            animations, hands-on visual labs, voice guidance and fun challenges.
          </p>

          <div className="flex flex-wrap items-center gap-2.5 pt-1">
            <button
              onClick={() => {
                playClick();
                setView("foundation");
                window.scrollTo({ top: 0, behavior: "smooth" });
              }}
              className="px-5 py-2.5 rounded-2xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-xs sm:text-sm flex items-center gap-1.5 shadow-md cursor-pointer"
            >
              <Play className="w-4 h-4 fill-current" />
              <span>Start Math Foundation (3D)</span>
            </button>
            <button
              onClick={() => {
                playClick();
                setView("arithmetic");
              }}
              className="px-5 py-2.5 rounded-2xl bg-white/20 hover:bg-white/30 backdrop-blur-sm text-white font-black text-xs sm:text-sm flex items-center gap-1.5 border border-white/30 cursor-pointer"
            >
              <Calculator className="w-4 h-4" />
              <span>Quick Arithmetic (+ − × ÷)</span>
            </button>
          </div>
        </div>
      </div>

      {/* SECTION A: MATH FOUNDATION – LEARN BEFORE MATHEMATICS (Recommended Starting Point) */}
      <section className="p-5 sm:p-7 rounded-3xl bg-gradient-to-br from-amber-50 via-orange-50/70 to-rose-50 border-2 border-amber-300 shadow-sm flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="px-3 py-1 rounded-full bg-amber-500 text-white text-[11px] font-black uppercase tracking-wider">
              Recommended Start
            </span>
            <span className="text-xs font-black text-amber-900">
              18 Realistic 3D Montessori Lessons
            </span>
          </div>
          <a
            href="/numbers"
            className="text-xs font-black text-sky-700 hover:text-sky-900 underline underline-offset-2"
          >
            Need Number Counting? Open Numbers Module →
          </a>
        </div>

        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="max-w-2xl">
            <h2 className="text-xl sm:text-2xl font-display font-black text-slate-900 flex items-center gap-2.5">
              <Math3DIcon kind="tall-short" size={32} />
              <span>Math Foundation — Learn Before Mathematics</span>
            </h2>
            <p className="text-xs sm:text-sm font-semibold text-slate-700 mt-1 leading-relaxed">
              Build essential pre-math skills through voice-guided 3D objects: Big &amp; Small,
              Tall &amp; Short, Heavy &amp; Light balance scales, More &amp; Less baskets, Full &amp;
              Empty, Shapes, Patterns, Sorting, First &amp; Last, and One &amp; Many!
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 shrink-0">
            <div className="px-4 py-2.5 rounded-2xl bg-white/90 border border-amber-200 text-center">
              <div className="text-sm font-black text-amber-700">
                {
                  MATH_FOUNDATION_LESSONS.filter((l) =>
                    mathProgress.completedChapterIds.includes(l.id)
                  ).length
                }
                /{MATH_FOUNDATION_LESSONS.length}
              </div>
              <div className="text-[10px] font-bold text-slate-500 uppercase">Completed</div>
            </div>

            <button
              onClick={() => {
                playClick();
                setView("foundation");
                window.scrollTo({ top: 0, behavior: "smooth" });
              }}
              className="px-6 py-3 rounded-2xl bg-amber-500 hover:bg-amber-600 text-white font-black text-sm flex items-center justify-center gap-1.5 shadow-md cursor-pointer"
            >
              <span>Explore Math Foundation</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </section>

      {/* 2. PROGRESS SUMMARY + CONTINUE LEARNING */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Student Progress & Rewards Summary */}
        <div className="lg:col-span-2 p-4 sm:p-5 rounded-3xl bg-white border border-slate-200 shadow-2xs flex flex-col justify-between gap-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <GraduationCap className="w-5 h-5 text-indigo-600" />
              <h2 className="text-sm font-black text-slate-900">Your Mathematics Journey</h2>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-black text-indigo-700 bg-indigo-50 border border-indigo-200 px-3 py-1 rounded-full">
                {mathProgress.completedChapterIds.length} Chapters Mastered
              </span>
              <button
                onClick={() => {
                  playClick();
                  setView("analytics");
                  window.scrollTo({ top: 0, behavior: "smooth" });
                }}
                className="px-3 py-1 rounded-full bg-slate-900 hover:bg-black text-white text-xs font-black cursor-pointer"
              >
                Parent Report →
              </button>
            </div>
          </div>
          <div className="grid grid-cols-3 gap-2.5">
            <div className="p-3 rounded-2xl bg-amber-50 border border-amber-200/80 text-center">
              <div className="text-lg sm:text-xl font-black text-amber-700">⭐ {globalProgress.stars}</div>
              <div className="text-[11px] font-bold text-amber-900/70">Stars Earned</div>
            </div>
            <div className="p-3 rounded-2xl bg-emerald-50 border border-emerald-200/80 text-center">
              <div className="text-lg sm:text-xl font-black text-emerald-700">🪙 {globalProgress.coins}</div>
              <div className="text-[11px] font-bold text-emerald-900/70">Math Coins</div>
            </div>
            <div className="p-3 rounded-2xl bg-indigo-50 border border-indigo-200/80 text-center">
              <div className="text-lg sm:text-xl font-black text-indigo-700">🔥 {globalProgress.streakDays}d</div>
              <div className="text-[11px] font-bold text-indigo-900/70">Daily Streak</div>
            </div>
          </div>
        </div>

        {/* Continue Learning Card */}
        <div className="p-4 sm:p-5 rounded-3xl bg-gradient-to-br from-amber-50 to-orange-50 border border-amber-200 shadow-2xs flex flex-col justify-between gap-3">
          <div className="flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-amber-600" />
            <span className="text-xs font-black uppercase tracking-wider text-amber-800">
              Continue Learning
            </span>
          </div>
          {mathProgress.lastVisited ? (
            <>
              <div className="text-sm font-black text-slate-900">
                {mathProgress.lastVisited.chapterTitle}
              </div>
              <button
                onClick={() => {
                  const chapters = getChaptersForClass(mathProgress.lastVisited!.classId);
                  const found = chapters.find((c) => c.id === mathProgress.lastVisited!.chapterId);
                  if (found) openChapter(found);
                  else openClass(mathProgress.lastVisited!.classId);
                }}
                className="px-4 py-2 rounded-2xl bg-amber-500 hover:bg-amber-600 text-white font-black text-xs flex items-center justify-center gap-1.5 cursor-pointer shadow-xs"
              >
                <Play className="w-3.5 h-3.5 fill-current" />
                <span>Resume Lesson</span>
              </button>
            </>
          ) : (
            <>
              <div className="text-xs font-semibold text-slate-600">
                Pick any class below to start your interactive math journey!
              </div>
              <button
                onClick={() => openClass("nursery")}
                className="px-4 py-2 rounded-2xl bg-amber-500 hover:bg-amber-600 text-white font-black text-xs cursor-pointer shadow-xs"
              >
                Begin Nursery Ch 1 →
              </button>
            </>
          )}
        </div>
      </div>

      {/* 3. CLASS-WISE SELECTION SECTIONS (NURSERY TO CLASS 10) */}
      {STAGES.map((stage) => {
        const meta = STAGE_META[stage];
        const stageClasses = MATH_CLASSES.filter((c) => c.stage === stage);
        return (
          <section key={stage} className="flex flex-col gap-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-lg sm:text-xl font-display font-black text-slate-900">
                  {meta.label}
                </h2>
                <p className="text-xs sm:text-sm font-medium text-slate-500">{meta.subtitle}</p>
              </div>
              <span
                className={`px-3 py-1 rounded-full text-[11px] font-black ${
                  stage === "preschool"
                    ? "bg-emerald-100 text-emerald-800 border border-emerald-300"
                    : "bg-slate-100 text-slate-600 border border-slate-200"
                }`}
              >
                {meta.badge}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {stageClasses.map((cls) => {
                const chapters = getChaptersForClass(cls.id);
                const doneCount = chapters.filter((ch) =>
                  mathProgress.completedChapterIds.includes(ch.id)
                ).length;
                const pct =
                  chapters.length > 0 ? Math.round((doneCount / chapters.length) * 100) : 0;

                return (
                  <motion.div
                    key={cls.id}
                    whileHover={{ y: -4 }}
                    onClick={() => openClass(cls.id)}
                    className={`p-5 rounded-3xl bg-gradient-to-br ${cls.gradient} border-2 ${cls.borderColor} shadow-2xs hover:shadow-md transition-all cursor-pointer flex flex-col justify-between gap-3`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="w-12 h-12 rounded-2xl bg-white shadow-xs flex items-center justify-center">
                        <Math3DIcon kind={cls.id} size={36} />
                      </div>
                      <span className="px-2.5 py-0.5 rounded-full bg-white/90 text-[10.5px] font-black text-slate-700 border border-slate-200/80">
                        {cls.ageRange}
                      </span>
                    </div>

                    <div>
                      <h3 className="text-base sm:text-lg font-display font-black text-slate-900">
                        {cls.name}
                      </h3>
                      <p className="text-xs font-medium text-slate-600 mt-1 leading-relaxed">
                        {cls.tagline}
                      </p>
                    </div>

                    <div className="flex flex-col gap-2 pt-2 border-t border-white/70">
                      <div className="flex items-center justify-between text-[11px] font-black text-slate-700">
                        <span>{cls.chapterCount} Chapters</span>
                        <span>{cls.isReady ? `${pct}% Done` : "Practice Ready"}</span>
                      </div>
                      {cls.isReady && (
                        <div className="w-full h-2 rounded-full bg-white/80 overflow-hidden">
                          <div
                            className={`h-full rounded-full ${cls.badgeBg}`}
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      )}
                      <button
                        type="button"
                        className={`mt-1 w-full py-2 rounded-2xl text-white font-black text-xs flex items-center justify-center gap-1 shadow-xs ${cls.badgeBg}`}
                      >
                        <span>{cls.isReady ? "Start Learning" : "Open Class"}</span>
                        <ChevronRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </section>
        );
      })}
    </div>
  );
}
