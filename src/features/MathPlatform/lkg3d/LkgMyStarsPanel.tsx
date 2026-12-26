import React from "react";
import { motion } from "framer-motion";
import {
  Trophy,
  Star,
  CheckCircle2,
  RotateCcw,
  ChevronRight,
  Compass,
  BookOpen,
  Gamepad2,
  Award,
} from "lucide-react";
import { playClick } from "@/lib/sounds";
import { cancelSpeech } from "@/lib/tts";
import { loadMathProgress, getCompletedGameIdsForChapter } from "../mathProgress";

interface LkgMyStarsPanelProps {
  chapterId: string;
  chapterTitle: string;
  badgeTitle: string;
  discoverExplored: boolean;
  playLearnCompleted: boolean;
  gamesCompleted: number;
  totalGames: number;
  sessionAccuracy: number;
  sessionStars: number;
  accentBgClass?: string;
  onReplay: () => void;
  onGoToPlaytime?: () => void;
  onNextChapter?: () => void;
}

export const LkgMyStarsPanel: React.FC<LkgMyStarsPanelProps> = ({
  chapterId,
  chapterTitle,
  badgeTitle,
  discoverExplored,
  playLearnCompleted,
  gamesCompleted,
  totalGames,
  sessionAccuracy,
  sessionStars,
  accentBgClass = "bg-indigo-600 hover:bg-indigo-700",
  onReplay,
  onGoToPlaytime,
  onNextChapter,
}) => {
  const savedRec = loadMathProgress().chapterRecords?.[chapterId];
  const persistedGamesCount = getCompletedGameIdsForChapter(chapterId).length;
  const effectiveGamesCompleted = Math.min(totalGames, Math.max(gamesCompleted, persistedGamesCount));
  const hasCompletedAny = effectiveGamesCompleted > 0 || Boolean(savedRec?.completed);
  const displayStars = hasCompletedAny
    ? Math.max(savedRec?.starsEarned ?? 0, effectiveGamesCompleted > 0 ? sessionStars : 0)
    : 0;
  const bestScore = Math.max(savedRec?.bestScore ?? 0, effectiveGamesCompleted > 0 ? sessionAccuracy : 0);

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.96 }}
      animate={{ opacity: 1, scale: 1 }}
      className="bg-white rounded-3xl border-2 border-amber-200 shadow-md p-6 sm:p-8 text-center space-y-5"
    >
      <div className="w-18 h-18 mx-auto rounded-full bg-amber-100 flex items-center justify-center">
        <Trophy className="w-9 h-9 text-amber-500" />
      </div>

      {/* 0–5 Earned Stars */}
      <div className="flex items-center justify-center gap-2">
        {[1, 2, 3, 4, 5].map((s) => (
          <Star
            key={s}
            className={`w-10 h-10 ${
              s <= displayStars
                ? "text-amber-400 fill-amber-400 drop-shadow-sm"
                : "text-slate-200"
            }`}
          />
        ))}
      </div>

      <div>
        <h2 className="text-2xl sm:text-3xl font-black text-slate-900">
          {hasCompletedAny ? badgeTitle : `Ready to Earn Stars in ${chapterTitle}?`}
        </h2>
        <p className="text-slate-600 font-semibold mt-1 text-sm sm:text-base">
          {hasCompletedAny
            ? `Earned ${displayStars} / 5 stars • Best Accuracy: ${bestScore}%`
            : "Complete Playtime games to earn up to 5 stars for this chapter!"}
        </p>
      </div>

      {/* Section-by-Section Progress Breakdown */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-left max-w-2xl mx-auto">
        <div className="p-3.5 rounded-2xl bg-sky-50 border border-sky-200">
          <div className="flex items-center gap-1.5 text-xs font-black text-sky-800">
            <Compass className="w-4 h-4" />
            <span>1. Discover</span>
          </div>
          <p className="text-xs font-bold text-slate-600 mt-1">
            {discoverExplored ? "Concept Explored ✓" : "Not explored yet"}
          </p>
        </div>

        <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200">
          <div className="flex items-center gap-1.5 text-xs font-black text-emerald-800">
            <BookOpen className="w-4 h-4" />
            <span>2. Play &amp; Learn</span>
          </div>
          <p className="text-xs font-bold text-slate-600 mt-1">
            {playLearnCompleted ? "Guided Practice Done ✓" : "In progress"}
          </p>
        </div>

        <div className="p-3.5 rounded-2xl bg-amber-50 border border-amber-200">
          <div className="flex items-center gap-1.5 text-xs font-black text-amber-800">
            <Gamepad2 className="w-4 h-4" />
            <span>3. Playtime</span>
          </div>
          <p className="text-xs font-bold text-slate-600 mt-1">
            {effectiveGamesCompleted} / {totalGames} Games Completed
          </p>
        </div>
      </div>

      {/* Milestone / Practice Guidance Pill */}
      {hasCompletedAny && (
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-emerald-50 text-emerald-700 font-black text-xs sm:text-sm">
          {displayStars >= 4 ? (
            <>
              <Award className="w-4 h-4 text-amber-500" />
              <span>Chapter Mastered! Great understanding!</span>
            </>
          ) : (
            <>
              <CheckCircle2 className="w-4 h-4" />
              <span>Good progress! Replay Playtime to earn even more stars.</span>
            </>
          )}
        </div>
      )}

      {/* Actions */}
      <div className="flex items-center justify-center gap-3 flex-wrap pt-2">
        {!hasCompletedAny && onGoToPlaytime && (
          <button
            onClick={() => {
              playClick();
              onGoToPlaytime();
            }}
            className="px-6 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-black text-sm flex items-center gap-2 shadow-sm cursor-pointer"
          >
            <Gamepad2 className="w-4 h-4" />
            <span>Start Playtime Games</span>
          </button>
        )}
        <button
          onClick={() => {
            playClick();
            onReplay();
          }}
          className="px-5 py-3 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-black text-sm flex items-center gap-2 cursor-pointer"
        >
          <RotateCcw className="w-4 h-4" />
          <span>Replay Chapter</span>
        </button>
        {onNextChapter && (
          <button
            onClick={() => {
              cancelSpeech();
              playClick();
              onNextChapter();
            }}
            className={`px-6 py-3 rounded-2xl text-white font-black text-sm flex items-center gap-2 shadow-sm cursor-pointer ${accentBgClass}`}
          >
            <span>Next Chapter</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        )}
      </div>
    </motion.div>
  );
};
