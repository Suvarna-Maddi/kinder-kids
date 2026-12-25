import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  Volume2,
  Sparkles,
  CheckCircle2,
  Trophy,
  Star,
  Lightbulb,
  ChevronRight,
} from "lucide-react";
import { playClick, playSuccess, playError } from "@/lib/sounds";
import { speak, cancelSpeech } from "@/lib/tts";
import type { ChapterDefinition } from "./types";
import { VisualActivityEngine } from "./engine/VisualActivityEngine";

interface ChapterPlayerProps {
  chapter: ChapterDefinition;
  isCompleted: boolean;
  onBack: () => void;
  onCompleteChapter: (scorePct: number) => void;
  onNextChapter?: () => void;
}

export const ChapterPlayer: React.FC<ChapterPlayerProps> = ({
  chapter,
  isCompleted,
  onBack,
  onCompleteChapter,
  onNextChapter,
}) => {
  const [stage, setStage] = useState<"explore" | "quiz" | "reward">("explore");
  const [activityMastered, setActivityMastered] = useState(false);
  const [qIdx, setQIdx] = useState(0);
  const [selectedOpt, setSelectedOpt] = useState<number | null>(null);
  const [correctCount, setCorrectCount] = useState(0);
  const [showHint, setShowHint] = useState(false);

  useEffect(() => {
    setStage("explore");
    setActivityMastered(false);
    setQIdx(0);
    setSelectedOpt(null);
    setCorrectCount(0);
    setShowHint(false);
    speak(chapter.voiceIntro, { profile: "girl" });
    return () => cancelSpeech();
  }, [chapter.id, chapter.voiceIntro]);

  const currentQ = chapter.quiz[qIdx];

  const handleSelectAnswer = (optIdx: number) => {
    if (selectedOpt !== null || !currentQ) return;
    setSelectedOpt(optIdx);
    const isRight = optIdx === currentQ.correctIndex;
    if (isRight) {
      playSuccess();
      setCorrectCount((c) => c + 1);
      speak("Awesome! That is correct!", { profile: "girl" });
    } else {
      playError();
      setShowHint(true);
      speak(currentQ.hint, { profile: "girl" });
    }

    setTimeout(() => {
      if (qIdx + 1 < chapter.quiz.length) {
        setQIdx((i) => i + 1);
        setSelectedOpt(null);
        setShowHint(false);
      } else {
        const finalCorrect = correctCount + (isRight ? 1 : 0);
        const pct = Math.round((finalCorrect / chapter.quiz.length) * 100);
        onCompleteChapter(pct);
        setStage("reward");
        playSuccess();
        speak(`Congratulations! You finished ${chapter.title}!`, { profile: "girl" });
      }
    }, 1300);
  };

  return (
    <div className="w-full max-w-4xl mx-auto px-3 sm:px-6 py-4 sm:py-6 flex flex-col gap-4">
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 bg-white/95 backdrop-blur-md p-3 sm:p-4 rounded-3xl border border-slate-200 shadow-xs">
        <div className="flex items-center gap-3 min-w-0">
          <button
            onClick={() => {
              playClick();
              onBack();
            }}
            className="px-3 py-1.5 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-black text-xs flex items-center gap-1 cursor-pointer shrink-0"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Chapters</span>
          </button>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <span className="text-lg">{chapter.emoji}</span>
              <h2 className="text-sm sm:text-base font-black text-slate-900 leading-snug">
                Chapter {chapter.chapterNumber}: {chapter.title}
              </h2>
            </div>
            <p className="text-[11px] sm:text-xs font-semibold text-slate-600 leading-snug">
              {chapter.objective}
            </p>
          </div>
        </div>

        <button
          onClick={() => speak(chapter.voiceIntro, { profile: "girl" })}
          className="px-3 py-1.5 rounded-2xl bg-amber-100 hover:bg-amber-200 text-amber-900 font-black text-xs flex items-center gap-1.5 cursor-pointer shrink-0"
        >
          <Volume2 className="w-4 h-4" />
          <span>Listen</span>
        </button>
      </div>

      {/* Stage Switcher Pills */}
      <div className="flex items-center justify-center gap-2">
        <button
          onClick={() => {
            playClick();
            setStage("explore");
          }}
          className={`px-4 py-2 rounded-2xl text-xs font-black cursor-pointer transition-all ${
            stage === "explore"
              ? "bg-indigo-600 text-white shadow-sm"
              : "bg-white text-slate-600 border border-slate-200"
          }`}
        >
          1. Explore &amp; Play {activityMastered ? "✓" : ""}
        </button>
        <button
          onClick={() => {
            playClick();
            setStage("quiz");
            setQIdx(0);
            setSelectedOpt(null);
            setCorrectCount(0);
            setShowHint(false);
          }}
          className={`px-4 py-2 rounded-2xl text-xs font-black cursor-pointer transition-all ${
            stage === "quiz"
              ? "bg-emerald-600 text-white shadow-sm"
              : "bg-white text-slate-600 border border-slate-200"
          }`}
        >
          2. Quick Challenge ({chapter.quiz.length})
        </button>
      </div>

      {/* STAGE 1: INTERACTIVE VISUAL EXPLORE */}
      {stage === "explore" && (
        <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-4 sm:p-6 flex flex-col gap-5">
          <VisualActivityEngine
            config={chapter.activity}
            onActivityMastered={() => setActivityMastered(true)}
          />

          {/* Real-Life Connection Strip */}
          <div className="p-3.5 rounded-2xl bg-amber-50/90 border border-amber-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-start gap-2.5">
              <Lightbulb className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
              <div className="text-xs sm:text-sm font-bold text-amber-950">
                <span className="uppercase text-[10px] font-black tracking-wider text-amber-700 block">
                  Real-Life Math Magic
                </span>
                {chapter.realLifeExample}
              </div>
            </div>

            <button
              onClick={() => {
                playClick();
                setStage("quiz");
                setQIdx(0);
                setSelectedOpt(null);
                setCorrectCount(0);
              }}
              className="px-5 py-2.5 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-black text-xs sm:text-sm flex items-center justify-center gap-1.5 shadow-sm cursor-pointer shrink-0"
            >
              <Sparkles className="w-4 h-4" />
              <span>Take Quick Challenge</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* STAGE 2: VISUAL MINI QUIZ */}
      {stage === "quiz" && currentQ && (
        <motion.div
          key={qIdx}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-3xl border border-slate-200 shadow-sm p-5 sm:p-8 flex flex-col items-center gap-5"
        >
          <div className="flex items-center justify-between w-full max-w-lg text-xs font-black text-slate-500">
            <span>
              Question {qIdx + 1} of {chapter.quiz.length}
            </span>
            <span className="text-emerald-600">Score: {correctCount}</span>
          </div>

          <h3 className="text-lg sm:text-2xl font-black text-slate-900 text-center">
            {currentQ.prompt}
          </h3>

          {currentQ.visualEmoji && currentQ.visualCount && (
            <div className="p-4 rounded-3xl bg-amber-50 border border-amber-200 flex flex-wrap justify-center gap-2 text-3xl sm:text-4xl max-w-md">
              {Array.from({ length: currentQ.visualCount }, (_, i) => (
                <span key={i}>{currentQ.visualEmoji}</span>
              ))}
            </div>
          )}

          <div className="grid grid-cols-2 gap-3 w-full max-w-md">
            {currentQ.options.map((opt, idx) => {
              const isPicked = selectedOpt === idx;
              const isRight = idx === currentQ.correctIndex;
              let btnStyle =
                "bg-slate-50 hover:bg-indigo-50 border-slate-200 hover:border-indigo-400 text-slate-900";
              if (selectedOpt !== null) {
                if (isRight) btnStyle = "bg-emerald-100 border-emerald-500 text-emerald-950";
                else if (isPicked) btnStyle = "bg-rose-100 border-rose-500 text-rose-950";
              }
              return (
                <button
                  key={opt}
                  onClick={() => handleSelectAnswer(idx)}
                  className={`p-4 rounded-2xl border-2 font-black text-base sm:text-lg transition-all cursor-pointer ${btnStyle}`}
                >
                  {opt}
                </button>
              );
            })}
          </div>

          {showHint && (
            <div className="px-4 py-2 rounded-2xl bg-amber-50 border border-amber-200 text-xs font-bold text-amber-900">
              💡 Hint: {currentQ.hint}
            </div>
          )}
        </motion.div>
      )}

      {/* STAGE 3: REWARD & COMPLETION */}
      {stage === "reward" && (
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="bg-gradient-to-br from-emerald-50 via-white to-amber-50 rounded-3xl border-2 border-emerald-300 shadow-md p-6 sm:p-10 flex flex-col items-center text-center gap-4"
        >
          <div className="w-16 h-16 rounded-3xl bg-amber-400 text-white flex items-center justify-center shadow-md">
            <Trophy className="w-9 h-9" />
          </div>
          <h3 className="text-2xl font-black text-slate-900">
            Chapter Mastered! 🎉
          </h3>
          <p className="text-sm font-bold text-slate-600 max-w-md">
            You completed <strong>{chapter.title}</strong> and earned{" "}
            <strong className="text-amber-600">+{chapter.starsReward} Stars</strong> &amp;{" "}
            <strong className="text-emerald-600">+{chapter.coinsReward} Coins</strong>!
          </p>

          <div className="flex items-center gap-2">
            {Array.from({ length: chapter.starsReward }, (_, i) => (
              <Star key={i} className="w-7 h-7 text-amber-400 fill-amber-400" />
            ))}
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 mt-2">
            <button
              onClick={() => {
                playClick();
                onBack();
              }}
              className="px-5 py-2.5 rounded-2xl bg-white hover:bg-slate-100 border border-slate-200 text-slate-800 font-black text-xs sm:text-sm cursor-pointer"
            >
              All Chapters
            </button>
            {onNextChapter && (
              <button
                onClick={() => {
                  playClick();
                  onNextChapter();
                }}
                className="px-6 py-2.5 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white font-black text-xs sm:text-sm flex items-center gap-1.5 shadow-sm cursor-pointer"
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
