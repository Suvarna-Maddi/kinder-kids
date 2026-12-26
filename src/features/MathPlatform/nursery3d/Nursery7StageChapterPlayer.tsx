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
  logActivityAttempt,
  recordAssessmentCompletion,
} from "../analytics/mathAnalyticsStore";
import { NurseryGuidanceBanner } from "./NurseryGuidanceBanner";

type NurserySection = "discover" | "play_learn" | "playtime" | "my_stars";

const SECTIONS: Array<{ id: NurserySection; label: string }> = [
  { id: "discover", label: "1. Discover" },
  { id: "play_learn", label: "2. Play & Learn" },
  { id: "playtime", label: "3. Playtime" },
  { id: "my_stars", label: "4. My Stars" },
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
  const [section, setSection] = useState<NurserySection>("discover");
  const [isMuted, setIsMuted] = useState(false);

  // 3D Play & Learn state
  const [highlightedId, setHighlightedId] = useState<string | null>(null);
  const [countedIds, setCountedIds] = useState<string[]>([]);

  // Playtime (3-5 friendly challenges, tracked silently in background for Parent Dashboard)
  const alignedSpec = useMemo(() => getAlignedChapterSpec(chapter.id), [chapter.id]);
  const challenges = alignedSpec.assessment;
  const [qIdx, setQIdx] = useState(0);
  const [selectedOpt, setSelectedOpt] = useState<number | null>(null);
  const [correctCount, setCorrectCount] = useState(0);
  const [starsEarned, setStarsEarned] = useState(chapter.starsReward);

  const sectionStartRef = useRef<number>(Date.now());
  const questionStartRef = useRef<number>(Date.now());

  const say = useCallback(
    (text: string) => {
      cancelSpeech();
      if (!isMuted) speak(text, { profile: "girl" });
    },
    [isMuted]
  );

  useEffect(() => {
    setSection("discover");
    setHighlightedId(null);
    setCountedIds([]);
    setQIdx(0);
    setSelectedOpt(null);
    setCorrectCount(0);
    setStarsEarned(chapter.starsReward);
    sectionStartRef.current = Date.now();
    say(`Hello little explorer! Let's discover ${chapter.title}! ${chapter.voiceIntro}`);
    return () => cancelSpeech();
  }, [chapter.id, chapter.title, chapter.voiceIntro, chapter.starsReward, say]);

  const goTo = (next: NurserySection, voiceLine?: string) => {
    playClick();
    setSection(next);
    sectionStartRef.current = Date.now();
    questionStartRef.current = Date.now();
    if (voiceLine) say(voiceLine);
  };

  const handle3DTap = (objectId: string) => {
    playPop();
    setHighlightedId(objectId);
    setCountedIds((prev) => (prev.includes(objectId) ? prev : [...prev, objectId]));
    say(`Nice! You tapped ${objectId}!`);
  };

  const render3DWorld = () => {
    if (alignedSpec.sceneEngine === "nursery3d" && alignedSpec.nursery3DKind) {
      return (
        <Nursery3DScene
          lessonKind={alignedSpec.nursery3DKind}
          countedIds={countedIds}
          highlightedId={highlightedId}
          onSelectObject={handle3DTap}
        />
      );
    }
    return (
      <Foundation3DScene
        sceneKind={alignedSpec.foundation3DKind || "big-small"}
        highlightedId={highlightedId}
        onSelectObject={handle3DTap}
      />
    );
  };

  const handlePlaytimePick = (optIdx: number) => {
    if (selectedOpt !== null) return;
    const item = challenges[qIdx];
    if (!item) return;

    const isRight = optIdx === item.correctIndex;
    const respMs = Date.now() - questionStartRef.current;
    setSelectedOpt(optIdx);

    // Silently record concept-level attempt in background for Parent Dashboard
    logActivityAttempt({
      chapterId: chapter.id,
      classId: chapter.classId,
      stage: "assessment",
      conceptKey: item.conceptKey,
      conceptLabel: item.conceptLabel,
      correct: isRight,
      hintsUsed: 0,
      responseTimeMs: respMs,
    });

    if (isRight) {
      playSuccess();
      setCorrectCount((c) => c + 1);
      say("Awesome job!");
    } else {
      playError();
      say(`Good try! ${item.hint}`);
    }

    setTimeout(() => {
      if (qIdx + 1 < challenges.length) {
        setQIdx((i) => i + 1);
        setSelectedOpt(null);
        questionStartRef.current = Date.now();
      } else {
        const finalCorrect = correctCount + (isRight ? 1 : 0);
        const durationSec = Math.max(5, Math.round((Date.now() - sectionStartRef.current) / 1000));
        const { result } = recordAssessmentCompletion({
          chapterId: chapter.id,
          classId: chapter.classId,
          totalQuestions: challenges.length,
          correctAnswers: finalCorrect,
          durationSec,
          starsReward: chapter.starsReward,
          coinsReward: chapter.coinsReward,
        });
        setStarsEarned(result.starsEarned);
        onCompleteChapter(result.accuracyPct);
        setSection("my_stars");
        playSuccess();
        say(`Hooray! You earned ${result.starsEarned} shiny stars!`);
      }
    }, 1150);
  };

  return (
    <div className="w-full max-w-5xl mx-auto px-3 sm:px-6 py-4 flex flex-col gap-4">
      {/* Simple Kid-Friendly Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 bg-white p-3.5 rounded-3xl border border-pink-200 shadow-xs">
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
            <span>Back</span>
          </button>
          <h2 className="text-sm sm:text-base font-black text-slate-900 truncate">
            {chapter.emoji} {chapter.title}
          </h2>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            onClick={() => say(chapter.voiceIntro)}
            className="px-3.5 py-2 rounded-2xl bg-amber-100 hover:bg-amber-200 text-amber-950 font-black text-xs flex items-center gap-1 cursor-pointer"
          >
            <Volume2 className="w-4 h-4" />
            <span>Listen</span>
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

      {/* Simple 4-Section Navigation */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
        {SECTIONS.map((sec) => {
          const active = section === sec.id;
          return (
            <button
              key={sec.id}
              onClick={() => goTo(sec.id)}
              className={`py-2.5 px-3 rounded-2xl text-xs sm:text-sm font-black cursor-pointer transition-all border-2 ${
                active
                  ? "bg-pink-500 text-white border-pink-500 shadow-sm"
                  : "bg-white text-slate-700 border-slate-200 hover:border-pink-300"
              }`}
            >
              {sec.label}
            </button>
          );
        })}
      </div>

      {/* Global Nursery Interaction Guidance Banner */}
      {section !== "my_stars" && (
        <NurseryGuidanceBanner
          kind={section === "discover" ? "tap" : section === "play_learn" ? "tap" : "select"}
          instruction={
            section === "discover"
              ? "Tap any 3D object to see and hear it, then tap 'Let's Play & Learn!' to begin."
              : section === "play_learn"
              ? "Tap the 3D objects to practice, then complete the interactive activity below!"
              : "Listen to the question and touch the correct answer button below!"
          }
          onReplayVoice={() =>
            say(
              section === "playtime" && challenges[qIdx]
                ? challenges[qIdx].prompt
                : chapter.voiceIntro
            )
          }
        />
      )}

      {/* SECTION 1: DISCOVER */}
      {section === "discover" && (
        <div className="bg-white rounded-3xl border-2 border-amber-200 shadow-sm p-5 sm:p-6 flex flex-col gap-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="text-lg sm:text-2xl font-display font-black text-slate-900">
                {chapter.title}
              </h3>
              <p className="text-xs sm:text-sm font-bold text-slate-600 mt-0.5">
                {chapter.realLifeExample}
              </p>
            </div>
            <button
              onClick={() =>
                goTo("play_learn", "Time to play and learn! Touch and play with the objects!")
              }
              className="px-6 py-3 rounded-2xl bg-pink-500 hover:bg-pink-600 text-white font-black text-sm flex items-center justify-center gap-2 shadow-md cursor-pointer shrink-0"
            >
              <Play className="w-4 h-4 fill-current" />
              <span>Let&apos;s Play &amp; Learn!</span>
            </button>
          </div>
          {render3DWorld()}
        </div>
      )}

      {/* SECTION 2: PLAY & LEARN */}
      {section === "play_learn" && (
        <div className="bg-white rounded-3xl border-2 border-emerald-200 shadow-sm p-4 sm:p-6 flex flex-col gap-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="px-3.5 py-1 rounded-full bg-emerald-100 text-emerald-900 text-xs font-black flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Play &amp; Learn Together!</span>
            </span>
            <button
              onClick={() => {
                setQIdx(0);
                setSelectedOpt(null);
                setCorrectCount(0);
                goTo("playtime", "Hooray! Now it is Playtime! Let's play a fun game!");
              }}
              className="px-5 py-2.5 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white font-black text-xs sm:text-sm flex items-center gap-1 cursor-pointer shadow-sm"
            >
              <span>Go to Playtime!</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          <VisualActivityEngine
            config={chapter.activity}
            onActivityMastered={() => {
              logActivityAttempt({
                chapterId: chapter.id,
                classId: chapter.classId,
                stage: "practice",
                conceptKey: `${chapter.id}-play-learn`,
                conceptLabel: `${chapter.title} — Play & Learn`,
                correct: true,
                responseTimeMs: Date.now() - questionStartRef.current,
              });
            }}
          />
        </div>
      )}

      {/* SECTION 3: PLAYTIME */}
      {section === "playtime" && challenges[qIdx] && (
        <motion.div
          key={qIdx}
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-gradient-to-br from-amber-50 via-white to-pink-50 rounded-3xl border-2 border-pink-200 shadow-sm p-6 sm:p-8 flex flex-col items-center gap-5"
        >
          <div className="flex items-center gap-2">
            {challenges.map((_, i) => (
              <span
                key={i}
                className={`h-3 rounded-full transition-all ${
                  i === qIdx ? "w-8 bg-pink-500" : i < qIdx ? "w-3 bg-emerald-500" : "w-3 bg-slate-200"
                }`}
              />
            ))}
          </div>

          <h3 className="text-lg sm:text-2xl font-black text-slate-900 text-center max-w-xl">
            {challenges[qIdx].prompt}
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full max-w-lg">
            {challenges[qIdx].options.map((opt, idx) => {
              const isPicked = selectedOpt === idx;
              const isRight = idx === challenges[qIdx].correctIndex;
              let style =
                "bg-white hover:bg-pink-50 border-slate-200 hover:border-pink-400 text-slate-900 shadow-2xs";
              if (selectedOpt !== null) {
                if (isRight) style = "bg-emerald-100 border-emerald-500 text-emerald-950";
                else if (isPicked) style = "bg-rose-100 border-rose-400 text-rose-950";
              }
              return (
                <button
                  key={opt}
                  onClick={() => handlePlaytimePick(idx)}
                  className={`p-4 rounded-2xl border-2 font-black text-base sm:text-lg transition-all cursor-pointer ${style}`}
                >
                  {opt}
                </button>
              );
            })}
          </div>
        </motion.div>
      )}

      {/* SECTION 4: MY STARS */}
      {section === "my_stars" && (
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="bg-gradient-to-br from-amber-50 via-white to-emerald-50 rounded-3xl border-2 border-amber-300 shadow-md p-8 sm:p-10 flex flex-col items-center text-center gap-5"
        >
          <div className="w-20 h-20 rounded-3xl bg-amber-400 text-white flex items-center justify-center shadow-md">
            <Trophy className="w-11 h-11" />
          </div>

          <h3 className="text-2xl sm:text-3xl font-display font-black text-slate-900">
            Hooray! Great Job! 🎉
          </h3>
          <p className="text-sm sm:text-base font-bold text-slate-600 max-w-md">
            You finished <strong>{chapter.title}</strong> and earned shiny stars!
          </p>

          <div className="flex items-center gap-2">
            {Array.from({ length: starsEarned }, (_, i) => (
              <motion.div
                key={i}
                initial={{ scale: 0, rotate: -30 }}
                animate={{ scale: 1, rotate: 0 }}
                transition={{ delay: i * 0.12, type: "spring" }}
              >
                <Star className="w-10 h-10 text-amber-400 fill-amber-400 drop-shadow-xs" />
              </motion.div>
            ))}
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <button
              onClick={() => {
                setQIdx(0);
                setSelectedOpt(null);
                setCorrectCount(0);
                goTo("discover", `Let's play ${chapter.title} again!`);
              }}
              className="px-6 py-3 rounded-2xl bg-white hover:bg-slate-100 border-2 border-slate-200 text-slate-800 font-black text-sm flex items-center gap-2 cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Play Again</span>
            </button>
            {onNextChapter && (
              <button
                onClick={() => {
                  playClick();
                  onNextChapter();
                }}
                className="px-7 py-3 rounded-2xl bg-pink-500 hover:bg-pink-600 text-white font-black text-sm flex items-center gap-2 shadow-md cursor-pointer"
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
