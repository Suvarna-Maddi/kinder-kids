import React, { useEffect, useMemo, useRef, useState, useCallback } from "react";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  Volume2,
  VolumeX,
  Play,
  ChevronRight,
  RotateCcw,
  Trophy,
  Star,
  CheckCircle2,
  Clock,
  Target,
  AlertCircle,
  Sparkles,
} from "lucide-react";
import { playClick, playPop, playSuccess, playError } from "@/lib/sounds";
import { speak, cancelSpeech } from "@/lib/tts";
import type { ChapterDefinition } from "../types";
import { Foundation3DScene } from "./Foundation3DScene";
import { Nursery3DScene } from "./Nursery3DScene";
import { getAlignedChapterSpec } from "../data/nurseryAlignedAssessments";
import { VisualActivityEngine } from "../engine/VisualActivityEngine";
import {
  loadMathAnalytics,
  logActivityAttempt,
  recordAssessmentCompletion,
  type StudentAssessmentResult,
} from "../analytics/mathAnalyticsStore";

type LearningStage =
  | "intro"
  | "learn"
  | "explore"
  | "guided"
  | "practice"
  | "assessment"
  | "results";

const STAGE_ORDER: Array<{ id: LearningStage; label: string }> = [
  { id: "intro", label: "1. Intro" },
  { id: "learn", label: "2. Learn" },
  { id: "explore", label: "3. Explore" },
  { id: "guided", label: "4. Guided" },
  { id: "practice", label: "5. Practice" },
  { id: "assessment", label: "6. Quiz" },
  { id: "results", label: "7. Results" },
];

interface Nursery7StageChapterPlayerProps {
  chapter: ChapterDefinition;
  onBack: () => void;
  onCompleteChapter: (scorePct: number) => void;
  onNextChapter?: () => void;
}

export const Nursery7StageChapterPlayer: React.FC<Nursery7StageChapterPlayerProps> = ({
  chapter,
  onBack,
  onCompleteChapter,
  onNextChapter,
}) => {
  const [stage, setStage] = useState<LearningStage>("intro");
  const [isMuted, setIsMuted] = useState(false);
  const [highlightedId, setHighlightedId] = useState<string | null>(null);

  // Adaptive learning & session state
  const [consecutiveWrong, setConsecutiveWrong] = useState(0);
  const [consecutiveRight, setConsecutiveRight] = useState(0);
  const [guidedDone, setGuidedDone] = useState(false);
  const [practiceDone, setPracticeDone] = useState(false);

  // Strictly aligned 5-question chapter assessment & 3D scene spec
  const alignedSpec = useMemo(() => getAlignedChapterSpec(chapter.id), [chapter.id]);
  const assessmentItems = alignedSpec.assessment;
  const [countedIds, setCountedIds] = useState<string[]>([]);
  const [qIdx, setQIdx] = useState(0);
  const [selectedOpt, setSelectedOpt] = useState<number | null>(null);
  const [showHint, setShowHint] = useState(false);
  const [hintsUsed, setHintsUsed] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [assessmentResult, setAssessmentResult] = useState<StudentAssessmentResult | null>(null);

  const stageStartRef = useRef<number>(Date.now());
  const questionStartRef = useRef<number>(Date.now());

  const renderAligned3DScene = () => {
    if (alignedSpec.sceneEngine === "nursery3d" && alignedSpec.nursery3DKind) {
      return (
        <Nursery3DScene
          lessonKind={alignedSpec.nursery3DKind}
          countedIds={countedIds}
          highlightedId={highlightedId}
          onSelectObject={(id) => {
            setCountedIds((prev) => (prev.includes(id) ? prev : [...prev, id]));
            handle3DExploreTap(id);
          }}
        />
      );
    }
    return (
      <Foundation3DScene
        sceneKind={alignedSpec.foundation3DKind || "big-small"}
        highlightedId={highlightedId}
        onSelectObject={handle3DExploreTap}
      />
    );
  };

  const say = useCallback(
    (text: string) => {
      cancelSpeech();
      if (!isMuted) speak(text, { profile: "girl" });
    },
    [isMuted]
  );

  useEffect(() => {
    setStage("intro");
    setHighlightedId(null);
    setConsecutiveWrong(0);
    setConsecutiveRight(0);
    setGuidedDone(false);
    setPracticeDone(false);
    setQIdx(0);
    setSelectedOpt(null);
    setShowHint(false);
    setHintsUsed(0);
    setCorrectCount(0);
    setAssessmentResult(null);
    stageStartRef.current = Date.now();
    say(`Welcome to ${chapter.title}! ${chapter.voiceIntro}`);
    return () => cancelSpeech();
  }, [chapter.id, chapter.title, chapter.voiceIntro, say]);

  const goToStage = (next: LearningStage, voiceLine?: string) => {
    playClick();
    setStage(next);
    stageStartRef.current = Date.now();
    questionStartRef.current = Date.now();
    if (voiceLine) say(voiceLine);
  };

  const handle3DExploreTap = (objectId: string) => {
    playPop();
    setHighlightedId(objectId);
    logActivityAttempt({
      chapterId: chapter.id,
      classId: chapter.classId,
      stage: stage === "learn" ? "learn" : "explore",
      conceptKey: `${chapter.id}-explore`,
      conceptLabel: `${chapter.title} — 3D Exploration`,
      correct: true,
      responseTimeMs: Date.now() - questionStartRef.current,
    });
    questionStartRef.current = Date.now();
    say(`Nice touch! You explored ${objectId}!`);
  };

  const handleAssessmentAnswer = (optIdx: number) => {
    if (selectedOpt !== null) return;
    const item = assessmentItems[qIdx];
    if (!item) return;

    const isRight = optIdx === item.correctIndex;
    const respMs = Date.now() - questionStartRef.current;
    setSelectedOpt(optIdx);

    // Record real concept-level attempt in analytics store + Firestore
    logActivityAttempt({
      chapterId: chapter.id,
      classId: chapter.classId,
      stage: "assessment",
      conceptKey: item.conceptKey,
      conceptLabel: item.conceptLabel,
      correct: isRight,
      hintsUsed: showHint ? 1 : 0,
      responseTimeMs: respMs,
    });

    if (isRight) {
      playSuccess();
      setCorrectCount((c) => c + 1);
      setConsecutiveRight((r) => r + 1);
      setConsecutiveWrong(0);
      say("Awesome! That is right!");
    } else {
      playError();
      setShowHint(true);
      setHintsUsed((h) => h + 1);
      setConsecutiveWrong((w) => w + 1);
      setConsecutiveRight(0);
      say(item.hint);
    }

    setTimeout(() => {
      if (qIdx + 1 < assessmentItems.length) {
        setQIdx((i) => i + 1);
        setSelectedOpt(null);
        setShowHint(false);
        questionStartRef.current = Date.now();
      } else {
        const finalCorrect = correctCount + (isRight ? 1 : 0);
        const durationSec = Math.max(5, Math.round((Date.now() - stageStartRef.current) / 1000));
        const { result } = recordAssessmentCompletion({
          chapterId: chapter.id,
          classId: chapter.classId,
          totalQuestions: assessmentItems.length,
          correctAnswers: finalCorrect,
          durationSec,
          starsReward: chapter.starsReward,
          coinsReward: chapter.coinsReward,
        });
        setAssessmentResult(result);
        onCompleteChapter(result.accuracyPct);
        setStage("results");
        playSuccess();
        say(`Great work! You scored ${result.accuracyPct} percent on ${chapter.title}!`);
      }
    }, 1350);
  };

  // Real chapter concept analytics for Stage 7 (Results)
  const chapterAnalytics = useMemo(() => {
    const all = loadMathAnalytics();
    const chConcepts = Object.values(all.concepts).filter((c) => c.chapterId === chapter.id);
    const mastered = chConcepts.filter((c) => c.masteryLevel === "mastered");
    const needsPractice = chConcepts.filter((c) => c.masteryLevel === "needs_practice");
    return { mastered, needsPractice, chProgress: all.chapters[chapter.id] };
  }, [chapter.id, stage]);

  return (
    <div className="w-full max-w-5xl mx-auto px-3 sm:px-6 py-4 flex flex-col gap-4">
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 bg-white p-3.5 rounded-3xl border border-slate-200 shadow-xs">
        <div className="flex items-center gap-2.5 min-w-0">
          <button
            onClick={() => {
              playClick();
              cancelSpeech();
              onBack();
            }}
            className="px-3.5 py-2 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-black text-xs flex items-center gap-1 cursor-pointer shrink-0"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Nursery Chapters</span>
          </button>
          <div className="min-w-0">
            <h2 className="text-sm sm:text-base font-black text-slate-900 truncate">
              Ch {chapter.chapterNumber}: {chapter.title}
            </h2>
            <p className="text-[11px] font-semibold text-slate-500 truncate">{chapter.objective}</p>
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            onClick={() => say(chapter.voiceIntro)}
            className="px-3 py-1.5 rounded-2xl bg-amber-100 hover:bg-amber-200 text-amber-950 font-black text-xs flex items-center gap-1 cursor-pointer"
          >
            <Volume2 className="w-4 h-4" />
            <span>Voice</span>
          </button>
          <button
            onClick={() => {
              playClick();
              const next = !isMuted;
              setIsMuted(next);
              if (next) cancelSpeech();
            }}
            className="p-2 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-700 cursor-pointer"
            title={isMuted ? "Unmute" : "Mute"}
          >
            {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* 7-Stage Progress Stepper */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar">
        {STAGE_ORDER.map((st) => {
          const active = stage === st.id;
          return (
            <button
              key={st.id}
              onClick={() => goToStage(st.id)}
              className={`px-3 py-1.5 rounded-xl text-[11px] font-black shrink-0 cursor-pointer transition-all border ${
                active
                  ? "bg-indigo-600 text-white border-indigo-600 shadow-xs"
                  : "bg-white text-slate-600 border-slate-200 hover:border-indigo-300"
              }`}
            >
              {st.label}
            </button>
          );
        })}
      </div>

      {/* STAGE 1: INTRODUCTION */}
      {stage === "intro" && (
        <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-5 sm:p-7 flex flex-col gap-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <span className="px-3 py-1 rounded-full bg-indigo-50 text-indigo-700 text-[11px] font-black uppercase">
                Stage 1 • Introduction
              </span>
              <h3 className="text-xl sm:text-2xl font-display font-black text-slate-900 mt-1">
                {chapter.title}
              </h3>
              <p className="text-xs sm:text-sm font-semibold text-slate-600 mt-0.5">
                {chapter.objective}
              </p>
            </div>
            <button
              onClick={() => goToStage("learn", `Let's learn ${chapter.title}! Tap the 3D objects to see how they work.`)}
              className="px-6 py-3 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white font-black text-sm flex items-center justify-center gap-2 shadow-md cursor-pointer shrink-0"
            >
              <Play className="w-4 h-4 fill-current" />
              <span>Start Learning</span>
            </button>
          </div>
          {renderAligned3DScene()}
        </div>
      )}

      {/* STAGE 2: LEARN & STAGE 3: EXPLORE (Interactive 3D Montessori Scene) */}
      {(stage === "learn" || stage === "explore") && (
        <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-4 sm:p-6 flex flex-col gap-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="px-3 py-1 rounded-full bg-amber-100 text-amber-900 text-xs font-black">
              {stage === "learn"
                ? "Stage 2 • Learn: Tap each 3D object to hear and inspect it!"
                : "Stage 3 • Explore: Touch and experiment freely with the 3D objects!"}
            </span>
            <button
              onClick={() =>
                stage === "learn"
                  ? goToStage("explore", "Now it is your turn to explore freely!")
                  : goToStage("guided", "Great exploring! Let's try a guided activity together!")
              }
              className="px-5 py-2 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-black text-xs flex items-center gap-1 cursor-pointer shadow-xs"
            >
              <span>{stage === "learn" ? "Go to Explore" : "Go to Guided Activity"}</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          {renderAligned3DScene()}
        </div>
      )}

      {/* STAGE 4: GUIDED ACTIVITIES & STAGE 5: INDEPENDENT PRACTICE */}
      {(stage === "guided" || stage === "practice") && (
        <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-4 sm:p-6 flex flex-col gap-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="px-3 py-1 rounded-full bg-sky-100 text-sky-900 text-xs font-black">
              {stage === "guided"
                ? "Stage 4 • Guided Activity (Adaptive hints active)"
                : "Stage 5 • Independent Practice (Every attempt recorded)"}
            </span>
            <button
              onClick={() =>
                stage === "guided"
                  ? goToStage("practice", "Awesome! Now try independent practice!")
                  : (() => {
                      setQIdx(0);
                      setSelectedOpt(null);
                      setCorrectCount(0);
                      setShowHint(false);
                      goToStage("assessment", `Time for your 5-question check on ${chapter.title}!`);
                    })()
              }
              className="px-5 py-2 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white font-black text-xs flex items-center gap-1 cursor-pointer shadow-xs"
            >
              <span>{stage === "guided" ? "Next: Independent Practice" : "Start 5-Question Quiz"}</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          <VisualActivityEngine
            config={chapter.activity}
            onActivityMastered={() => {
              if (stage === "guided") setGuidedDone(true);
              if (stage === "practice") setPracticeDone(true);
              logActivityAttempt({
                chapterId: chapter.id,
                classId: chapter.classId,
                stage: stage === "guided" ? "guided" : "practice",
                conceptKey: `${chapter.id}-${stage}`,
                conceptLabel: `${chapter.title} — ${stage === "guided" ? "Guided Practice" : "Independent Practice"}`,
                correct: true,
                responseTimeMs: Date.now() - questionStartRef.current,
              });
            }}
          />

          {(guidedDone || practiceDone) && (
            <div className="px-4 py-2 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-black flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              <span>Activity recorded! Ready for the next stage whenever you are.</span>
            </div>
          )}
        </div>
      )}

      {/* STAGE 6: 5-QUESTION ASSESSMENT */}
      {stage === "assessment" && assessmentItems[qIdx] && (
        <motion.div
          key={qIdx}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 sm:p-8 flex flex-col items-center gap-5"
        >
          <div className="flex items-center justify-between w-full max-w-lg text-xs font-black text-slate-500">
            <span>
              Assessment Question {qIdx + 1} of {assessmentItems.length}
            </span>
            <span className="text-emerald-600">
              Correct: {correctCount}
              {consecutiveRight >= 2 ? " • Adaptive Boost ✨" : ""}
            </span>
          </div>

          <h3 className="text-lg sm:text-2xl font-black text-slate-900 text-center max-w-xl">
            {assessmentItems[qIdx].prompt}
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full max-w-lg">
            {assessmentItems[qIdx].options.map((opt, idx) => {
              const isPicked = selectedOpt === idx;
              const isRight = idx === assessmentItems[qIdx].correctIndex;
              let style =
                "bg-slate-50 hover:bg-indigo-50 border-slate-200 hover:border-indigo-400 text-slate-900";
              if (selectedOpt !== null) {
                if (isRight) style = "bg-emerald-100 border-emerald-500 text-emerald-950";
                else if (isPicked) style = "bg-rose-100 border-rose-500 text-rose-950";
              }
              return (
                <button
                  key={opt}
                  onClick={() => handleAssessmentAnswer(idx)}
                  className={`p-4 rounded-2xl border-2 font-black text-sm sm:text-base transition-all cursor-pointer ${style}`}
                >
                  {opt}
                </button>
              );
            })}
          </div>

          {(showHint || consecutiveWrong >= 2) && (
            <div className="px-4 py-2 rounded-2xl bg-amber-50 border border-amber-200 text-xs font-bold text-amber-900">
              💡 Adaptive Hint: {assessmentItems[qIdx].hint}
            </div>
          )}
        </motion.div>
      )}

      {/* STAGE 7: RESULTS & REAL ANALYTICS SUMMARY */}
      {stage === "results" && assessmentResult && (
        <motion.div
          initial={{ scale: 0.94, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="bg-gradient-to-br from-emerald-50 via-white to-amber-50 rounded-3xl border-2 border-emerald-300 shadow-md p-6 sm:p-8 flex flex-col items-center gap-5"
        >
          <div className="w-16 h-16 rounded-3xl bg-amber-400 text-white flex items-center justify-center shadow-md">
            <Trophy className="w-9 h-9" />
          </div>
          <div className="text-center">
            <h3 className="text-2xl font-black text-slate-900">
              {assessmentResult.passed ? "Chapter Complete!" : "Good Try — Keep Practicing!"}
            </h3>
            <p className="text-xs sm:text-sm font-semibold text-slate-600 mt-1">
              Real performance saved to your student learning profile.
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 w-full max-w-2xl">
            <div className="p-3.5 rounded-2xl bg-white border border-slate-200 text-center">
              <Target className="w-4 h-4 text-indigo-600 mx-auto mb-1" />
              <div className="text-xl font-black text-indigo-700">{assessmentResult.accuracyPct}%</div>
              <div className="text-[11px] font-bold text-slate-500">Accuracy</div>
            </div>
            <div className="p-3.5 rounded-2xl bg-white border border-slate-200 text-center">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 mx-auto mb-1" />
              <div className="text-xl font-black text-emerald-700">
                {assessmentResult.correctAnswers}/{assessmentResult.totalQuestions}
              </div>
              <div className="text-[11px] font-bold text-slate-500">Correct</div>
            </div>
            <div className="p-3.5 rounded-2xl bg-white border border-slate-200 text-center">
              <Star className="w-4 h-4 text-amber-500 fill-amber-400 mx-auto mb-1" />
              <div className="text-xl font-black text-amber-600">+{assessmentResult.starsEarned}</div>
              <div className="text-[11px] font-bold text-slate-500">Stars Earned</div>
            </div>
            <div className="p-3.5 rounded-2xl bg-white border border-slate-200 text-center">
              <Clock className="w-4 h-4 text-sky-600 mx-auto mb-1" />
              <div className="text-xl font-black text-sky-700">{assessmentResult.durationSec}s</div>
              <div className="text-[11px] font-bold text-slate-500">Quiz Time</div>
            </div>
          </div>

          {/* Concept Mastery Breakdown */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full max-w-2xl text-left">
            <div className="p-4 rounded-2xl bg-emerald-50/80 border border-emerald-200">
              <div className="text-xs font-black text-emerald-900 flex items-center gap-1.5 mb-1.5">
                <Sparkles className="w-4 h-4 text-emerald-600" />
                <span>Concepts Mastered ({chapterAnalytics.mastered.length})</span>
              </div>
              {chapterAnalytics.mastered.length > 0 ? (
                <ul className="text-xs font-semibold text-emerald-800 space-y-1">
                  {chapterAnalytics.mastered.map((c) => (
                    <li key={c.conceptKey}>
                      • {c.conceptLabel} ({c.accuracyPct}%)
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-xs text-emerald-700">Complete one more round to lock in mastery!</p>
              )}
            </div>

            <div className="p-4 rounded-2xl bg-amber-50/80 border border-amber-200">
              <div className="text-xs font-black text-amber-900 flex items-center gap-1.5 mb-1.5">
                <AlertCircle className="w-4 h-4 text-amber-600" />
                <span>Needs More Practice ({chapterAnalytics.needsPractice.length})</span>
              </div>
              {chapterAnalytics.needsPractice.length > 0 ? (
                <ul className="text-xs font-semibold text-amber-800 space-y-1">
                  {chapterAnalytics.needsPractice.map((c) => (
                    <li key={c.conceptKey}>
                      • {c.conceptLabel} ({c.accuracyPct}%)
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-xs text-amber-800">No weak spots detected in this chapter!</p>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
            <button
              onClick={() => {
                setQIdx(0);
                setSelectedOpt(null);
                setCorrectCount(0);
                setShowHint(false);
                goToStage("intro");
              }}
              className="px-5 py-2.5 rounded-2xl bg-white hover:bg-slate-100 border border-slate-200 text-slate-800 font-black text-xs flex items-center gap-1.5 cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Replay Chapter</span>
            </button>
            {onNextChapter && (
              <button
                onClick={() => {
                  playClick();
                  onNextChapter();
                }}
                className="px-6 py-2.5 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white font-black text-xs flex items-center gap-1.5 shadow-sm cursor-pointer"
              >
                <span>Next Chapter</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            )}
          </div>
        </motion.div>
      )}
    </div>
  );
};
