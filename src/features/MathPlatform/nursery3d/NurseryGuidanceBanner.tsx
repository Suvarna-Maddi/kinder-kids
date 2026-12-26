import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  Hand,
  MousePointerClick,
  Volume2,
  MoveRight,
  Sparkles,
} from "lucide-react";
import { playClick } from "@/lib/sounds";

export type NurseryInteractionKind = "tap" | "drag" | "select" | "listen";

interface Props {
  kind: NurseryInteractionKind;
  instruction: string;
  onReplayVoice?: () => void;
  accentClass?: string;
}

const KIND_META: Record<
  NurseryInteractionKind,
  { badge: string; bg: string; border: string; text: string }
> = {
  tap: {
    badge: "TAP",
    bg: "bg-amber-50",
    border: "border-amber-300",
    text: "text-amber-900",
  },
  drag: {
    badge: "DRAG OR TAP",
    bg: "bg-sky-50",
    border: "border-sky-300",
    text: "text-sky-900",
  },
  select: {
    badge: "CHOOSE",
    bg: "bg-indigo-50",
    border: "border-indigo-300",
    text: "text-indigo-900",
  },
  listen: {
    badge: "WATCH & LISTEN",
    bg: "bg-emerald-50",
    border: "border-emerald-300",
    text: "text-emerald-900",
  },
};

export const NurseryGuidanceBanner: React.FC<Props> = ({
  kind,
  instruction,
  onReplayVoice,
}) => {
  const meta = KIND_META[kind];
  const [idlePulse, setIdlePulse] = useState(false);

  // First-time visual highlight per interaction kind in this session
  const [isFirstTime, setIsFirstTime] = useState(false);

  useEffect(() => {
    try {
      const key = `nursery_guide_seen_${kind}`;
      if (!sessionStorage.getItem(key)) {
        setIsFirstTime(true);
        sessionStorage.setItem(key, "1");
      }
    } catch {
      // ignore storage errors
    }
  }, [kind]);

  // Gentle idle reminder pulse after 10s without changing instruction
  useEffect(() => {
    setIdlePulse(false);
    const t = window.setTimeout(() => setIdlePulse(true), 10000);
    return () => window.clearTimeout(t);
  }, [instruction, kind]);

  return (
    <motion.div
      initial={{ opacity: 0, y: -4 }}
      animate={{
        opacity: 1,
        y: 0,
        scale: idlePulse ? [1, 1.015, 1] : 1,
      }}
      transition={{ duration: 0.35 }}
      className={`flex items-center justify-between gap-2.5 px-3.5 py-2.5 rounded-2xl border-2 ${meta.bg} ${meta.border} shadow-2xs`}
    >
      <div className="flex items-center gap-2.5 min-w-0">
        {/* Animated visual interaction cue */}
        <motion.div
          animate={
            kind === "drag"
              ? { x: [0, 6, 0] }
              : kind === "tap" || kind === "select"
              ? { scale: [1, 1.15, 1] }
              : { opacity: [0.75, 1, 0.75] }
          }
          transition={{ repeat: Infinity, duration: 1.5, ease: "easeInOut" }}
          className="shrink-0 w-9 h-9 rounded-xl bg-white border border-slate-200 flex items-center justify-center shadow-2xs"
        >
          {kind === "tap" && <Hand className="w-5 h-5 text-amber-600" />}
          {kind === "drag" && <MoveRight className="w-5 h-5 text-sky-600" />}
          {kind === "select" && <MousePointerClick className="w-5 h-5 text-indigo-600" />}
          {kind === "listen" && <Volume2 className="w-5 h-5 text-emerald-600" />}
        </motion.div>

        <div className="min-w-0">
          <div className="flex items-center gap-1.5">
            <span className={`text-[10px] font-black tracking-wider uppercase ${meta.text} opacity-80`}>
              {meta.badge}
            </span>
            {isFirstTime && (
              <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-full bg-white text-[9px] font-black text-amber-700 border border-amber-200">
                <Sparkles className="w-2.5 h-2.5" />
                Try it!
              </span>
            )}
          </div>
          <p className={`text-xs sm:text-sm font-black ${meta.text} leading-snug`}>
            {instruction}
          </p>
        </div>
      </div>

      {onReplayVoice && (
        <button
          type="button"
          onClick={() => {
            playClick();
            onReplayVoice();
          }}
          className="shrink-0 px-2.5 py-1.5 rounded-xl bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 font-black text-[11px] flex items-center gap-1 shadow-2xs active:scale-95 transition-transform cursor-pointer"
          aria-label="Hear instruction again"
        >
          <Volume2 className="w-3.5 h-3.5 text-indigo-600" />
          <span className="hidden sm:inline">Hear Again</span>
        </button>
      )}
    </motion.div>
  );
};
