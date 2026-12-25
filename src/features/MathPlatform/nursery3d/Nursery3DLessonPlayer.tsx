import React, { useEffect, useState, useCallback } from "react";
import { motion } from "framer-motion";
import { ArrowLeft, Volume2, VolumeX, RotateCcw, Trophy, Star, ChevronRight } from "lucide-react";
import { playClick, playPop, playSuccess, playError } from "@/lib/sounds";
import { speak, cancelSpeech } from "@/lib/tts";
import { numberToWords } from "@/lib/numberWords";
import type { ChapterDefinition } from "../types";
import { Nursery3DScene, type Nursery3DLessonKind } from "./Nursery3DScene";

interface Nursery3DLessonPlayerProps {
  chapter: ChapterDefinition;
  lessonKind: Nursery3DLessonKind;
  onBack: () => void;
  onCompleteChapter: (scorePct: number) => void;
  onNextChapter?: () => void;
}

export const Nursery3DLessonPlayer: React.FC<Nursery3DLessonPlayerProps> = ({
  chapter,
  lessonKind,
  onBack,
  onCompleteChapter,
  onNextChapter,
}) => {
  const [isMuted, setIsMuted] = useState(false);
  const [countedIds, setCountedIds] = useState<string[]>([]);
  const [highlightedId, setHighlightedId] = useState<string | null>(null);
  const [round, setRound] = useState(0);
  const [completed, setCompleted] = useState(false);

  // Dynamic targets per lesson
  const numberTargets = [1, 3, 5];
  const shapeTargets: Array<"circle" | "square" | "triangle"> = ["circle", "square", "triangle"];
  const bigSmallPrompts = [
    { ask: "Look at these two elephants! Can you touch the BIG elephant?", target: "big" },
    { ask: "Now touch the SMALL baby elephant!", target: "small" },
  ];
  const moreLessRounds = [
    { ask: "Look at both fruit baskets! Touch the basket with MORE apples!", left: 6, right: 2, target: "left" },
    { ask: "Now touch the basket with LESS apples!", left: 2, right: 6, target: "left" },
  ];

  const say = useCallback(
    (text: string) => {
      cancelSpeech();
      if (!isMuted) {
        speak(text, { profile: "girl" });
      }
    },
    [isMuted]
  );

  const getPromptText = useCallback(() => {
    if (lessonKind === "big-small") {
      return bigSmallPrompts[round % bigSmallPrompts.length].ask;
    }
    if (lessonKind === "counting-1-5") {
      return "Hello little explorer! Touch each red apple to count from one to five!";
    }
    if (lessonKind === "number-rec-1-5") {
      const targetNum = numberTargets[round % numberTargets.length];
      return `Can you touch number ${numberToWords(targetNum)}?`;
    }
    if (lessonKind === "shapes-3") {
      const targetShape = shapeTargets[round % shapeTargets.length];
      return `Look at the 3D shapes! Can you touch the ${targetShape}?`;
    }
    return moreLessRounds[round % moreLessRounds.length].ask;
  }, [lessonKind, round]);

  useEffect(() => {
    setCountedIds([]);
    setHighlightedId(null);
    setRound(0);
    setCompleted(false);
    say(getPromptText());
    return () => cancelSpeech();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [chapter.id, lessonKind]);

  const finishLesson = () => {
    setCompleted(true);
    playSuccess();
    onCompleteChapter(100);
    say(`Hooray! You completed ${chapter.title}! You are a math superstar!`);
  };

  const handleSelect3DObject = (objectId: string) => {
    if (completed) return;

    if (lessonKind === "counting-1-5") {
      if (countedIds.includes(objectId)) {
        playPop();
        return;
      }
      const next = [...countedIds, objectId];
      setCountedIds(next);
      setHighlightedId(objectId);
      playPop();
      say(`Wonderful! That is number ${numberToWords(next.length)}!`);
      if (next.length >= 5) {
        setTimeout(finishLesson, 950);
      }
      return;
    }

    if (lessonKind === "big-small") {
      const cur = bigSmallPrompts[round % bigSmallPrompts.length];
      if (objectId === cur.target) {
        setHighlightedId(objectId);
        playSuccess();
        if (round + 1 >= bigSmallPrompts.length) {
          setTimeout(finishLesson, 900);
        } else {
          say("Excellent! Now let's try the next one!");
          setTimeout(() => {
            setHighlightedId(null);
            setRound((r) => r + 1);
            say(bigSmallPrompts[1].ask);
          }, 1200);
        }
      } else {
        playError();
        say("Look closely at the size and try the other elephant!");
      }
      return;
    }

    if (lessonKind === "number-rec-1-5") {
      const targetNum = numberTargets[round % numberTargets.length];
      if (objectId === `num-${targetNum}`) {
        setHighlightedId(objectId);
        setCountedIds((prev) => [...prev, objectId]);
        playSuccess();
        if (round + 1 >= numberTargets.length) {
          setTimeout(finishLesson, 950);
        } else {
          const nextNum = numberTargets[round + 1];
          say(`Awesome! That is ${numberToWords(targetNum)}!`);
          setTimeout(() => {
            setHighlightedId(null);
            setRound((r) => r + 1);
            say(`Now touch number ${numberToWords(nextNum)}!`);
          }, 1200);
        }
      } else {
        playError();
        const picked = Number(objectId.replace("num-", ""));
        say(`That is ${numberToWords(picked)}. Can you find number ${numberToWords(targetNum)}?`);
      }
      return;
    }

    if (lessonKind === "shapes-3") {
      const targetShape = shapeTargets[round % shapeTargets.length];
      if (objectId === targetShape) {
        setHighlightedId(objectId);
        playSuccess();
        if (round + 1 >= shapeTargets.length) {
          setTimeout(finishLesson, 950);
        } else {
          const nextShape = shapeTargets[round + 1];
          say(`Excellent! That is a ${targetShape}!`);
          setTimeout(() => {
            setHighlightedId(null);
            setRound((r) => r + 1);
            say(`Now can you touch the ${nextShape}?`);
          }, 1200);
        }
      } else {
        playError();
        say(`That is a ${objectId}. Try finding the ${targetShape}!`);
      }
      return;
    }

    if (lessonKind === "more-less") {
      const cur = moreLessRounds[round % moreLessRounds.length];
      if (objectId === cur.target) {
        setHighlightedId(objectId);
        playSuccess();
        if (round + 1 >= moreLessRounds.length) {
          setTimeout(finishLesson, 950);
        } else {
          say("Great job! Now let's try the next basket!");
          setTimeout(() => {
            setHighlightedId(null);
            setRound((r) => r + 1);
            say(moreLessRounds[1].ask);
          }, 1200);
        }
      } else {
        playError();
        say("Count the apples inside each basket and try the other one!");
      }
    }
  };

  const curMoreLess = moreLessRounds[round % moreLessRounds.length];

  return (
    <div className="w-full max-w-5xl mx-auto px-3 sm:px-6 py-3 sm:py-5 flex flex-col gap-3">
      {/* Minimal-Text Top Montessori Navigation Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 bg-white/95 p-3 rounded-3xl border border-amber-200 shadow-xs">
        <div className="flex items-center gap-2.5">
          <button
            onClick={() => {
              playClick();
              cancelSpeech();
              onBack();
            }}
            className="px-3.5 py-2 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-black text-xs flex items-center gap-1 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back</span>
          </button>
          <span className="text-sm sm:text-base font-black text-slate-900">
            {chapter.emoji} {chapter.title}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => say(getPromptText())}
            className="px-3.5 py-2 rounded-2xl bg-amber-100 hover:bg-amber-200 text-amber-950 font-black text-xs flex items-center gap-1.5 cursor-pointer"
          >
            <Volume2 className="w-4 h-4" />
            <span>Repeat Voice</span>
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
          <button
            onClick={() => {
              playClick();
              setCountedIds([]);
              setHighlightedId(null);
              setRound(0);
              setCompleted(false);
              say(getPromptText());
            }}
            className="p-2 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-700 cursor-pointer"
            title="Restart"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Large Voice-Guided Prompt Pill */}
      <div className="px-4 py-2.5 rounded-2xl bg-gradient-to-r from-amber-100 via-yellow-50 to-pink-100 border border-amber-300 text-center text-sm sm:text-base font-black text-slate-900 shadow-2xs">
        🔊 {getPromptText()}
        {lessonKind === "counting-1-5" && (
          <span className="ml-2 px-2.5 py-0.5 rounded-full bg-white text-pink-600 font-mono">
            {countedIds.length} / 5
          </span>
        )}
      </div>

      {/* FULL-SIZE REALISTIC 3D MONTESSORI PLAYGROUND */}
      {!completed ? (
        <Nursery3DScene
          lessonKind={lessonKind}
          countedIds={countedIds}
          highlightedId={highlightedId}
          leftBasketCount={curMoreLess.left}
          rightBasketCount={curMoreLess.right}
          onSelectObject={handleSelect3DObject}
        />
      ) : (
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="p-8 rounded-3xl bg-gradient-to-br from-emerald-50 via-white to-amber-50 border-2 border-emerald-300 shadow-md flex flex-col items-center text-center gap-4"
        >
          <div className="w-16 h-16 rounded-3xl bg-amber-400 text-white flex items-center justify-center shadow-md">
            <Trophy className="w-9 h-9" />
          </div>
          <h3 className="text-2xl font-black text-slate-900">Hooray! You Did It! 🎉</h3>
          <div className="flex items-center gap-2">
            {Array.from({ length: chapter.starsReward }, (_, i) => (
              <Star key={i} className="w-8 h-8 text-amber-400 fill-amber-400" />
            ))}
          </div>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <button
              onClick={() => {
                playClick();
                setCountedIds([]);
                setHighlightedId(null);
                setRound(0);
                setCompleted(false);
                say(getPromptText());
              }}
              className="px-5 py-2.5 rounded-2xl bg-white hover:bg-slate-100 border border-slate-200 text-slate-800 font-black text-xs sm:text-sm cursor-pointer"
            >
              Play Again
            </button>
            {onNextChapter && (
              <button
                onClick={() => {
                  playClick();
                  onNextChapter();
                }}
                className="px-6 py-2.5 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white font-black text-xs sm:text-sm flex items-center gap-1.5 shadow-sm cursor-pointer"
              >
                <span>Next Lesson</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            )}
          </div>
        </motion.div>
      )}
    </div>
  );
};
