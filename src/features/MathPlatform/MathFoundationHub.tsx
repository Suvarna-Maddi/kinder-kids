import React, { useEffect, useState, useCallback } from "react";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  Volume2,
  VolumeX,
  RotateCcw,
  Trophy,
  Star,
  CheckCircle2,
  ChevronRight,
  Sparkles,
  ExternalLink,
} from "lucide-react";
import { playClick, playSuccess, playError } from "@/lib/sounds";
import { speak, cancelSpeech } from "@/lib/tts";
import {
  MATH_FOUNDATION_LESSONS,
  type FoundationLesson,
} from "./data/foundationCurriculum";
import { Foundation3DScene } from "./nursery3d/Foundation3DScene";
import { Foundation3DThumbnail } from "./nursery3d/Foundation3DThumbnail";
import { Math3DIcon } from "./components/Math3DIcon";

interface MathFoundationHubProps {
  completedIds: string[];
  onBackToMathHome: () => void;
  onCompleteLesson: (lesson: FoundationLesson) => void;
}

export const MathFoundationHub: React.FC<MathFoundationHubProps> = ({
  completedIds,
  onBackToMathHome,
  onCompleteLesson,
}) => {
  const [activeLesson, setActiveLesson] = useState<FoundationLesson | null>(null);
  const [roundIdx, setRoundIdx] = useState(0);
  const [highlightedId, setHighlightedId] = useState<string | null>(null);
  const [completed, setCompleted] = useState(false);
  const [isMuted, setIsMuted] = useState(false);

  const say = useCallback(
    (text: string) => {
      cancelSpeech();
      if (!isMuted) speak(text, { profile: "girl" });
    },
    [isMuted]
  );

  useEffect(() => {
    if (!activeLesson) return;
    setRoundIdx(0);
    setHighlightedId(null);
    setCompleted(false);
    const firstRound = activeLesson.rounds[0];
    if (firstRound) say(firstRound.prompt);
    return () => cancelSpeech();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeLesson?.id]);

  // ---- ACTIVE 3D FOUNDATION LESSON VIEW ----
  if (activeLesson) {
    const currentRound = activeLesson.rounds[roundIdx] || activeLesson.rounds[0];
    const currentIdx = MATH_FOUNDATION_LESSONS.findIndex((l) => l.id === activeLesson.id);
    const nextLesson =
      currentIdx >= 0 && currentIdx + 1 < MATH_FOUNDATION_LESSONS.length
        ? MATH_FOUNDATION_LESSONS[currentIdx + 1]
        : null;

    const handleSelect3D = (objectId: string) => {
      if (completed || !currentRound) return;
      if (objectId === currentRound.targetId) {
        setHighlightedId(objectId);
        playSuccess();
        say(currentRound.successVoice);

        if (roundIdx + 1 < activeLesson.rounds.length) {
          const nextR = activeLesson.rounds[roundIdx + 1];
          setTimeout(() => {
            setHighlightedId(null);
            setRoundIdx((r) => r + 1);
            say(nextR.prompt);
          }, 1300);
        } else {
          setTimeout(() => {
            setCompleted(true);
            onCompleteLesson(activeLesson);
            say(`Hooray! You mastered ${activeLesson.title}!`);
          }, 1000);
        }
      } else {
        playError();
        say(currentRound.hintVoice);
      }
    };

    return (
      <div className="w-full max-w-5xl mx-auto px-3 sm:px-6 py-4 flex flex-col gap-3">
        {/* Top Minimal Navigation Bar */}
        <div className="flex flex-wrap items-center justify-between gap-2 bg-white/95 p-3 rounded-3xl border border-amber-200 shadow-xs">
          <div className="flex items-center gap-2.5">
            <button
              onClick={() => {
                playClick();
                cancelSpeech();
                setActiveLesson(null);
              }}
              className="px-3.5 py-2 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-black text-xs flex items-center gap-1 cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>All 18 Lessons</span>
            </button>
            <span className="flex items-center gap-2 text-sm sm:text-base font-black text-slate-900">
              <Math3DIcon kind={activeLesson.sceneKind} size={28} />
              <span>{activeLesson.number}. {activeLesson.title}</span>
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => currentRound && say(currentRound.prompt)}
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
                setRoundIdx(0);
                setHighlightedId(null);
                setCompleted(false);
                if (activeLesson.rounds[0]) say(activeLesson.rounds[0].prompt);
              }}
              className="p-2 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-700 cursor-pointer"
              title="Restart"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Voice Prompt Banner */}
        {!completed && currentRound && (
          <div className="px-4 py-2.5 rounded-2xl bg-gradient-to-r from-amber-100 via-yellow-50 to-pink-100 border border-amber-300 text-center text-sm sm:text-base font-black text-slate-900 shadow-2xs">
            🔊 {currentRound.prompt}
          </div>
        )}

        {/* Full-Size Realistic 3D Montessori Playground */}
        {!completed ? (
          <Foundation3DScene
            sceneKind={activeLesson.sceneKind}
            highlightedId={highlightedId}
            onSelectObject={handleSelect3D}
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
            <h3 className="text-2xl font-black text-slate-900">
              Awesome Explorer! 🎉
            </h3>
            <p className="text-sm font-bold text-slate-600">
              You mastered <strong>{activeLesson.title}</strong> and earned +{activeLesson.starsReward} Stars!
            </p>
            <div className="flex items-center gap-2">
              {Array.from({ length: activeLesson.starsReward }, (_, i) => (
                <Star key={i} className="w-8 h-8 text-amber-400 fill-amber-400" />
              ))}
            </div>
            <div className="flex flex-wrap items-center justify-center gap-3">
              <button
                onClick={() => {
                  playClick();
                  setActiveLesson(null);
                }}
                className="px-5 py-2.5 rounded-2xl bg-white hover:bg-slate-100 border border-slate-200 text-slate-800 font-black text-xs sm:text-sm cursor-pointer"
              >
                All Foundation Lessons
              </button>
              {nextLesson && (
                <button
                  onClick={() => {
                    playClick();
                    setActiveLesson(nextLesson);
                  }}
                  className="px-6 py-2.5 rounded-2xl bg-amber-500 hover:bg-amber-600 text-white font-black text-xs sm:text-sm flex items-center gap-1.5 shadow-sm cursor-pointer"
                >
                  <span>Next: {nextLesson.title}</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              )}
            </div>
          </motion.div>
        )}
      </div>
    );
  }

  // ---- MATH FOUNDATION DASHBOARD (18 REALISTIC 3D LESSONS) ----
  const doneCount = MATH_FOUNDATION_LESSONS.filter((l) => completedIds.includes(l.id)).length;
  const pct = Math.round((doneCount / MATH_FOUNDATION_LESSONS.length) * 100);

  return (
    <div className="w-full max-w-6xl mx-auto px-3 sm:px-6 py-4 sm:py-6 flex flex-col gap-5">
      {/* Header Banner */}
      <div className="p-5 sm:p-7 rounded-3xl bg-gradient-to-br from-amber-100 via-orange-50 to-rose-100 border-2 border-amber-300 shadow-sm flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <button
            onClick={() => {
              playClick();
              onBackToMathHome();
            }}
            className="px-3.5 py-1.5 rounded-2xl bg-white/90 hover:bg-white border border-amber-200 text-slate-800 font-black text-xs flex items-center gap-1.5 cursor-pointer shadow-2xs"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Mathematics</span>
          </button>

          <span className="px-3 py-1 rounded-full bg-amber-500 text-white text-xs font-black flex items-center gap-1">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Realistic 3D Montessori World</span>
          </span>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-display font-black text-slate-900 flex items-center gap-2.5">
              <Math3DIcon kind="tall-short" size={36} />
              <span>Math Foundation — Learn Before Mathematics</span>
            </h1>
            <p className="text-xs sm:text-sm font-semibold text-slate-700 mt-1 max-w-2xl">
              Touch, explore, and listen! Build pre-math intuition with realistic 3D animals,
              balance scales, fruits, water glasses, shapes, and patterns.
            </p>
          </div>

          <div className="bg-white/90 p-3.5 rounded-2xl border border-amber-200 min-w-[200px]">
            <div className="flex items-center justify-between text-xs font-black text-slate-700 mb-1.5">
              <span>Foundation Progress</span>
              <span>
                {doneCount}/{MATH_FOUNDATION_LESSONS.length} ({pct}%)
              </span>
            </div>
            <div className="w-full h-2.5 bg-amber-100 rounded-full overflow-hidden">
              <div
                className="h-full rounded-full bg-amber-500 transition-all duration-500"
                style={{ width: `${pct}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Optional Link to Existing Separate Numbers Module (Zero Duplication!) */}
      <div className="p-4 rounded-3xl bg-sky-50 border border-sky-200 flex flex-wrap items-center justify-between gap-3">
        <div className="text-xs sm:text-sm font-bold text-sky-950">
          🔢 Looking for <strong>Number Recognition, Counting &amp; Tracing</strong>? Practice in our dedicated Numbers module!
        </div>
        <a
          href="/numbers"
          className="px-4 py-2 rounded-2xl bg-sky-600 hover:bg-sky-700 text-white font-black text-xs flex items-center gap-1.5 shadow-xs"
        >
          <span>Open Numbers Module</span>
          <ExternalLink className="w-3.5 h-3.5" />
        </a>
      </div>

      {/* 18 Realistic 3D Foundation Lessons Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {MATH_FOUNDATION_LESSONS.map((lesson) => {
          const isDone = completedIds.includes(lesson.id);
          return (
            <motion.button
              key={lesson.id}
              whileHover={{ y: -3 }}
              onClick={() => {
                playClick();
                setActiveLesson(lesson);
                window.scrollTo({ top: 0, behavior: "smooth" });
              }}
              className={`text-left p-5 rounded-3xl border-2 transition-all cursor-pointer flex flex-col justify-between gap-3 shadow-2xs hover:shadow-md ${
                isDone
                  ? "bg-emerald-50/70 border-emerald-300"
                  : "bg-white border-amber-200/80 hover:border-amber-400"
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-3">
                  <span className="w-12 h-12 rounded-full bg-amber-50 border border-amber-200 flex items-center justify-center overflow-hidden p-0.5 shrink-0 shadow-2xs">
                    <Foundation3DThumbnail sceneKind={lesson.sceneKind} alt={lesson.title} />
                  </span>
                  <div>
                    <span className="text-[10px] font-black uppercase tracking-wider text-amber-700">
                      3D Lesson {lesson.number}
                    </span>
                    <h3 className="text-sm sm:text-base font-black text-slate-900 leading-snug">
                      {lesson.title}
                    </h3>
                  </div>
                </div>
                {isDone && <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />}
              </div>

              <p className="text-xs font-medium text-slate-600">{lesson.shortGoal}</p>

              <div className="flex items-center justify-between pt-2 border-t border-slate-100 text-xs font-black">
                <span className="text-amber-600 flex items-center gap-1">
                  <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                  +{lesson.starsReward} Stars
                </span>
                <span className="text-amber-700 flex items-center gap-1">
                  {isDone ? "Play Again" : "Explore in 3D"}
                  <ChevronRight className="w-3.5 h-3.5" />
                </span>
              </div>
            </motion.button>
          );
        })}
      </div>
    </div>
  );
};
