import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { RotateCcw, Sparkles, Volume2, Plus, Minus, CheckCircle2 } from "lucide-react";
import { playClick, playPop, playSuccess, playError } from "@/lib/sounds";
import { speak, cancelSpeech } from "@/lib/tts";
import { numberToWords } from "@/lib/numberWords";
import type { ChapterActivityConfig } from "../types";
import { EverydayAndNumberLabs } from "./EverydayAndNumberLabs";

interface VisualActivityEngineProps {
  config: ChapterActivityConfig;
  onActivityMastered?: () => void;
}

// ---- 1. COUNTING LAB (Tap animated fruits/toys to count aloud!) ----
const CountingLab: React.FC<{ config: ChapterActivityConfig; onMastered?: () => void }> = ({
  config,
  onMastered,
}) => {
  const emoji = config.itemEmoji || "🍎";
  const itemName = config.itemName || "objects";
  const maxNum = config.maxNum || 10;
  const [target, setTarget] = useState(config.targetCount || Math.min(5, maxNum));
  const [tappedIndices, setTappedIndices] = useState<number[]>([]);

  const handleTap = (idx: number) => {
    if (tappedIndices.includes(idx)) return;
    const next = [...tappedIndices, idx];
    setTappedIndices(next);
    playPop();
    cancelSpeech();
    speak(numberToWords(next.length), { profile: "girl" });
    if (next.length === target) {
      setTimeout(() => {
        playSuccess();
        cancelSpeech();
        speak(`Great job! ${numberToWords(target)} ${itemName}!`, { profile: "girl" });
        onMastered?.();
      }, 280);
    }
  };

  const handleNewTarget = () => {
    playClick();
    const min = Math.max(1, config.minNum || 1);
    const nextTarget = Math.floor(Math.random() * (maxNum - min + 1)) + min;
    setTarget(nextTarget);
    setTappedIndices([]);
    speak(`Tap ${numberToWords(nextTarget)} ${itemName}!`, { profile: "girl" });
  };

  const count = tappedIndices.length;
  const isDone = count === target;

  return (
    <div className="flex flex-col items-center gap-4">
      <div className="flex flex-wrap items-center justify-center gap-3">
        <button
          onClick={() => speak(`Tap ${numberToWords(target)} ${itemName}!`, { profile: "girl" })}
          className="px-4 py-2 rounded-2xl bg-amber-100 hover:bg-amber-200 border border-amber-300 text-amber-950 font-black text-sm sm:text-base flex items-center gap-2 cursor-pointer shadow-xs"
        >
          <Volume2 className="w-4 h-4 text-amber-700" />
          <span>
            Tap <strong className="text-xl text-pink-600">{target}</strong> {itemName}!
          </span>
        </button>

        <div className="px-4 py-2 rounded-2xl bg-white border-2 border-indigo-200 text-indigo-900 font-black text-sm sm:text-base flex items-center gap-2">
          <span>Count:</span>
          <span className="text-2xl text-indigo-600 font-mono">{count}</span>
          <span className="text-xs font-bold text-slate-500 capitalize">
            ({count === 0 ? "zero" : numberToWords(count)})
          </span>
        </div>
      </div>

      {/* Interactive Animated Objects Grid */}
      <div className="w-full max-w-xl p-4 sm:p-6 rounded-3xl bg-gradient-to-br from-amber-50 via-white to-pink-50 border-2 border-amber-200/80 shadow-inner flex flex-wrap items-center justify-center gap-3 sm:gap-4 min-h-[180px]">
        {Array.from({ length: maxNum }, (_, idx) => {
          const isTapped = tappedIndices.includes(idx);
          const orderNum = tappedIndices.indexOf(idx) + 1;
          return (
            <motion.button
              key={idx}
              whileHover={{ scale: 1.12 }}
              whileTap={{ scale: 0.9 }}
              animate={isTapped ? { scale: [1, 1.25, 1.05], rotate: [0, -8, 8, 0] } : {}}
              onClick={() => handleTap(idx)}
              className={`relative w-14 h-14 sm:w-16 sm:h-16 rounded-2xl flex items-center justify-center text-3xl sm:text-4xl transition-all cursor-pointer border-2 ${
                isTapped
                  ? "bg-emerald-100 border-emerald-400 shadow-md"
                  : "bg-white hover:bg-amber-50 border-slate-200 shadow-xs"
              }`}
            >
              <span>{emoji}</span>
              {isTapped && (
                <span className="absolute -top-2 -right-2 w-6 h-6 rounded-full bg-emerald-600 text-white text-xs font-black flex items-center justify-center shadow">
                  {orderNum}
                </span>
              )}
            </motion.button>
          );
        })}
      </div>

      {isDone && (
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="px-4 py-2 rounded-2xl bg-emerald-100 border border-emerald-300 text-emerald-900 font-black text-sm flex items-center gap-2"
        >
          <CheckCircle2 className="w-5 h-5 text-emerald-600" />
          <span>
            Awesome! You counted {target} {itemName}!
          </span>
        </motion.div>
      )}

      <div className="flex items-center gap-2">
        <button
          onClick={() => {
            playClick();
            setTappedIndices([]);
          }}
          className="px-4 py-2 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs flex items-center gap-1.5 cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Reset</span>
        </button>
        <button
          onClick={handleNewTarget}
          className="px-4 py-2 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white font-black text-xs flex items-center gap-1.5 cursor-pointer shadow-xs"
        >
          <Sparkles className="w-3.5 h-3.5" />
          <span>Try Another Number</span>
        </button>
      </div>
    </div>
  );
};

// ---- 2. COMPARISON LAB (Big/Small, More/Less, Greater/Less) ----
const ComparisonLab: React.FC<{ config: ChapterActivityConfig; onMastered?: () => void }> = ({
  config,
  onMastered,
}) => {
  const mode = config.comparisonMode || "size";
  const [roundIdx, setRoundIdx] = useState(0);
  const [feedback, setFeedback] = useState<"correct" | "wrong" | null>(null);

  const sizeRounds = [
    { ask: "Tap the BIGGER animal!", left: { emoji: "🐘", label: "Elephant", big: true }, right: { emoji: "🐭", label: "Mouse", big: false }, correct: "left" as const },
    { ask: "Tap the SMALLER fruit!", left: { emoji: "🍉", label: "Watermelon", big: true }, right: { emoji: "🍒", label: "Cherry", big: false }, correct: "right" as const },
    { ask: "Tap the BIGGER vehicle!", left: { emoji: "🚲", label: "Bicycle", big: false }, right: { emoji: "🚌", label: "School Bus", big: true }, correct: "right" as const },
  ];

  const qtyRounds = [
    { ask: "Tap the basket with MORE cookies!", left: 5, right: 2, correct: "left" as const },
    { ask: "Tap the basket with LESS cookies!", left: 1, right: 4, correct: "left" as const },
    { ask: "Tap the basket with MORE cookies!", left: 3, right: 6, correct: "right" as const },
  ];

  const numRounds = [
    { ask: "Feed the hungry alligator the GREATER number!", left: 14, right: 8, correct: "left" as const },
    { ask: "Tap the SMALLER number!", left: 6, right: 15, correct: "left" as const },
    { ask: "Feed the hungry alligator the GREATER number!", left: 9, right: 19, correct: "right" as const },
  ];

  const handlePick = (side: "left" | "right", correct: "left" | "right") => {
    if (side === correct) {
      playSuccess();
      setFeedback("correct");
      speak("Great job! That's right!", { profile: "girl" });
      onMastered?.();
      setTimeout(() => {
        setFeedback(null);
        setRoundIdx((r) => (r + 1) % 3);
      }, 1100);
    } else {
      playError();
      setFeedback("wrong");
      speak("Look closely and try the other side!", { profile: "girl" });
      setTimeout(() => setFeedback(null), 900);
    }
  };

  if (mode === "size") {
    const r = sizeRounds[roundIdx];
    return (
      <div className="flex flex-col items-center gap-4">
        <div className="px-4 py-2 rounded-2xl bg-emerald-100 border border-emerald-300 text-emerald-950 font-black text-sm sm:text-base">
          {r.ask}
        </div>
        <div className="grid grid-cols-2 gap-4 w-full max-w-lg">
          {(["left", "right"] as const).map((side) => {
            const item = r[side];
            return (
              <motion.button
                key={side}
                whileHover={{ scale: 1.04 }}
                whileTap={{ scale: 0.96 }}
                onClick={() => handlePick(side, r.correct)}
                className="p-6 rounded-3xl bg-white border-2 border-slate-200 hover:border-emerald-400 shadow-sm flex flex-col items-center justify-center gap-3 min-h-[180px] cursor-pointer"
              >
                <span className={item.big ? "text-7xl sm:text-8xl" : "text-3xl sm:text-4xl"}>
                  {item.emoji}
                </span>
                <span className="text-xs sm:text-sm font-black text-slate-700">{item.label}</span>
              </motion.button>
            );
          })}
        </div>
        {feedback && (
          <div className={`px-4 py-1.5 rounded-full text-xs font-black ${feedback === "correct" ? "bg-emerald-100 text-emerald-800" : "bg-rose-100 text-rose-800"}`}>
            {feedback === "correct" ? "🎉 Correct!" : "Try again!"}
          </div>
        )}
      </div>
    );
  }

  if (mode === "quantity") {
    const r = qtyRounds[roundIdx];
    const emoji = config.itemEmoji || "🍪";
    return (
      <div className="flex flex-col items-center gap-4">
        <div className="px-4 py-2 rounded-2xl bg-violet-100 border border-violet-300 text-violet-950 font-black text-sm sm:text-base">
          {r.ask}
        </div>
        <div className="grid grid-cols-2 gap-4 w-full max-w-lg">
          {(["left", "right"] as const).map((side) => {
            const count = r[side];
            return (
              <motion.button
                key={side}
                whileHover={{ scale: 1.04 }}
                whileTap={{ scale: 0.96 }}
                onClick={() => handlePick(side, r.correct)}
                className="p-5 rounded-3xl bg-white border-2 border-slate-200 hover:border-violet-400 shadow-sm flex flex-col items-center justify-center gap-3 min-h-[170px] cursor-pointer"
              >
                <div className="flex flex-wrap justify-center gap-1.5 text-3xl">
                  {Array.from({ length: count }, (_, i) => (
                    <span key={i}>{emoji}</span>
                  ))}
                </div>
                <span className="px-3 py-0.5 rounded-full bg-violet-50 text-violet-800 text-xs font-black">
                  {count} {count === 1 ? "item" : "items"}
                </span>
              </motion.button>
            );
          })}
        </div>
      </div>
    );
  }

  const r = numRounds[roundIdx];
  return (
    <div className="flex flex-col items-center gap-4">
      <div className="px-4 py-2 rounded-2xl bg-emerald-100 border border-emerald-300 text-emerald-950 font-black text-sm sm:text-base">
        🐊 {r.ask}
      </div>
      <div className="flex items-center justify-center gap-4 w-full max-w-md">
        <motion.button
          whileHover={{ scale: 1.08 }}
          whileTap={{ scale: 0.94 }}
          onClick={() => handlePick("left", r.correct)}
          className="flex-1 py-8 rounded-3xl bg-white border-2 border-emerald-200 hover:border-emerald-500 shadow-sm text-5xl font-black text-slate-900 cursor-pointer"
        >
          {r.left}
        </motion.button>
        <div className="text-3xl font-black text-emerald-600">
          {r.left > r.right ? ">" : r.left < r.right ? "<" : "="}
        </div>
        <motion.button
          whileHover={{ scale: 1.08 }}
          whileTap={{ scale: 0.94 }}
          onClick={() => handlePick("right", r.correct)}
          className="flex-1 py-8 rounded-3xl bg-white border-2 border-emerald-200 hover:border-emerald-500 shadow-sm text-5xl font-black text-slate-900 cursor-pointer"
        >
          {r.right}
        </motion.button>
      </div>
    </div>
  );
};

// ---- 3. VISUAL ADDITION & SUBTRACTION LAB ----
const VisualAddSubLab: React.FC<{
  mode: "addition" | "subtraction";
  config: ChapterActivityConfig;
  onMastered?: () => void;
}> = ({ mode, config, onMastered }) => {
  const emoji = config.itemEmoji || (mode === "addition" ? "🍎" : "🎈");
  const maxVal = Math.min(config.maxNum || 6, 10);
  const [a, setA] = useState(mode === "addition" ? 3 : 6);
  const [b, setB] = useState(mode === "addition" ? 2 : 2);
  const [combined, setCombined] = useState(false);
  const [popped, setPopped] = useState<number[]>([]);

  if (mode === "addition") {
    const sum = a + b;
    return (
      <div className="flex flex-col items-center gap-4">
        <div className="flex flex-wrap items-center justify-center gap-3 text-sm font-black">
          <div className="flex items-center gap-2 bg-white px-3 py-1.5 rounded-2xl border border-slate-200">
            <span className="text-slate-600">Group 1:</span>
            <button onClick={() => { playClick(); setA(Math.max(1, a - 1)); setCombined(false); }} className="w-7 h-7 rounded-lg bg-slate-100 hover:bg-slate-200 flex items-center justify-center cursor-pointer"><Minus className="w-3.5 h-3.5" /></button>
            <span className="w-6 text-center text-lg text-emerald-600">{a}</span>
            <button onClick={() => { playClick(); setA(Math.min(maxVal, a + 1)); setCombined(false); }} className="w-7 h-7 rounded-lg bg-slate-100 hover:bg-slate-200 flex items-center justify-center cursor-pointer"><Plus className="w-3.5 h-3.5" /></button>
          </div>
          <span className="text-2xl text-emerald-600">+</span>
          <div className="flex items-center gap-2 bg-white px-3 py-1.5 rounded-2xl border border-slate-200">
            <span className="text-slate-600">Group 2:</span>
            <button onClick={() => { playClick(); setB(Math.max(1, b - 1)); setCombined(false); }} className="w-7 h-7 rounded-lg bg-slate-100 hover:bg-slate-200 flex items-center justify-center cursor-pointer"><Minus className="w-3.5 h-3.5" /></button>
            <span className="w-6 text-center text-lg text-blue-600">{b}</span>
            <button onClick={() => { playClick(); setB(Math.min(maxVal, b + 1)); setCombined(false); }} className="w-7 h-7 rounded-lg bg-slate-100 hover:bg-slate-200 flex items-center justify-center cursor-pointer"><Plus className="w-3.5 h-3.5" /></button>
          </div>
        </div>

        <div className="w-full max-w-xl p-5 rounded-3xl bg-gradient-to-br from-emerald-50 to-sky-50 border-2 border-emerald-200 flex flex-col items-center gap-4">
          {!combined ? (
            <div className="flex flex-wrap items-center justify-center gap-4">
              <div className="p-3 rounded-2xl bg-white border border-emerald-200 flex flex-wrap gap-1.5 max-w-[180px] justify-center">
                {Array.from({ length: a }, (_, i) => (
                  <span key={i} className="text-3xl">{emoji}</span>
                ))}
              </div>
              <span className="text-3xl font-black text-emerald-600">+</span>
              <div className="p-3 rounded-2xl bg-white border border-blue-200 flex flex-wrap gap-1.5 max-w-[180px] justify-center">
                {Array.from({ length: b }, (_, i) => (
                  <span key={i} className="text-3xl">{emoji}</span>
                ))}
              </div>
            </div>
          ) : (
            <motion.div
              initial={{ scale: 0.85, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="p-4 rounded-2xl bg-white border-2 border-emerald-400 shadow-md flex flex-wrap gap-2 justify-center"
            >
              {Array.from({ length: sum }, (_, i) => (
                <motion.span
                  key={i}
                  initial={{ y: -12, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: i * 0.05 }}
                  className="text-3xl sm:text-4xl"
                >
                  {emoji}
                </motion.span>
              ))}
            </motion.div>
          )}

          <div className="text-2xl sm:text-3xl font-black text-slate-900 font-mono">
            {a} + {b} = <span className="text-emerald-600">{combined ? sum : "?"}</span>
          </div>

          <button
            onClick={() => {
              setCombined(true);
              playSuccess();
              speak(`${numberToWords(a)} plus ${numberToWords(b)} equals ${numberToWords(sum)}!`, { profile: "girl" });
              onMastered?.();
            }}
            className="px-6 py-2.5 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-black text-sm shadow-md cursor-pointer"
          >
            {combined ? "Combined! ✨" : "Bring Together! 🧺"}
          </button>
        </div>
      </div>
    );
  }

  // Subtraction: Tap balloons to pop!
  const remaining = a - popped.length;
  return (
    <div className="flex flex-col items-center gap-4">
      <div className="px-4 py-2 rounded-2xl bg-rose-100 border border-rose-300 text-rose-950 font-black text-sm">
        Tap <strong>{b}</strong> balloons to pop them and see how many stay!
      </div>

      <div className="w-full max-w-xl p-5 rounded-3xl bg-gradient-to-br from-sky-50 to-rose-50 border-2 border-rose-200 flex flex-col items-center gap-4">
        <div className="flex flex-wrap justify-center gap-3">
          {Array.from({ length: a }, (_, idx) => {
            const isPopped = popped.includes(idx);
            return (
              <motion.button
                key={idx}
                whileTap={{ scale: 0.7 }}
                onClick={() => {
                  if (isPopped) return;
                  const next = [...popped, idx];
                  setPopped(next);
                  playPop();
                  if (next.length === b) {
                    playSuccess();
                    speak(`${numberToWords(a)} minus ${numberToWords(b)} equals ${numberToWords(a - b)}!`, { profile: "girl" });
                    onMastered?.();
                  }
                }}
                className={`w-14 h-14 rounded-2xl flex items-center justify-center text-3xl border-2 cursor-pointer transition-all ${
                  isPopped
                    ? "bg-slate-100 border-dashed border-slate-300 opacity-40 scale-90"
                    : "bg-white border-rose-200 hover:border-rose-400 shadow-xs"
                }`}
              >
                {isPopped ? "💥" : emoji}
              </motion.button>
            );
          })}
        </div>

        <div className="text-2xl sm:text-3xl font-black text-slate-900 font-mono">
          {a} − {popped.length} = <span className="text-rose-600">{remaining}</span>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => {
              playClick();
              setPopped([]);
            }}
            className="px-4 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs cursor-pointer"
          >
            Refill Balloons
          </button>
          <button
            onClick={() => {
              playClick();
              const nextA = Math.floor(Math.random() * (maxVal - 3)) + 4;
              const nextB = Math.floor(Math.random() * (nextA - 1)) + 1;
              setA(nextA);
              setB(nextB);
              setPopped([]);
            }}
            className="px-4 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-black text-xs cursor-pointer"
          >
            New Puzzle
          </button>
        </div>
      </div>
    </div>
  );
};

// ---- 4. SHAPE EXPLORER LAB ----
const SHAPE_LIBRARY: Record<string, { name: string; sides: number; corners: number; color: string; realWorld: string }> = {
  circle: { name: "Circle", sides: 0, corners: 0, color: "#ec4899", realWorld: "Wheel, Clock, Sun ☀️" },
  square: { name: "Square", sides: 4, corners: 4, color: "#3b82f6", realWorld: "Window, Chessboard 🪟" },
  triangle: { name: "Triangle", sides: 3, corners: 3, color: "#f59e0b", realWorld: "Pizza Slice, Mountain 🍕" },
  rectangle: { name: "Rectangle", sides: 4, corners: 4, color: "#10b981", realWorld: "Door, Book, Tablet 📖" },
  star: { name: "Star", sides: 10, corners: 5, color: "#eab308", realWorld: "Night Sky Star ⭐" },
  oval: { name: "Oval", sides: 0, corners: 0, color: "#8b5cf6", realWorld: "Egg, Rugby Ball 🥚" },
  diamond: { name: "Diamond", sides: 4, corners: 4, color: "#06b6d4", realWorld: "Kite, Gem 🪁" },
  hexagon: { name: "Hexagon", sides: 6, corners: 6, color: "#6366f1", realWorld: "Honeycomb Cell 🍯" },
};

const ShapeExplorerLab: React.FC<{ config: ChapterActivityConfig; onMastered?: () => void }> = ({
  config,
  onMastered,
}) => {
  const shapeIds = config.shapeIds || ["circle", "square", "triangle", "rectangle"];
  const [activeId, setActiveId] = useState(shapeIds[0]);
  const [rotation, setRotation] = useState(0);
  const shape = SHAPE_LIBRARY[activeId] || SHAPE_LIBRARY.circle;

  const renderSvg = () => {
    switch (activeId) {
      case "circle":
        return <circle cx="80" cy="80" r="56" fill={shape.color} />;
      case "square":
        return <rect x="28" y="28" width="104" height="104" rx="10" fill={shape.color} />;
      case "triangle":
        return <polygon points="80,20 140,132 20,132" fill={shape.color} />;
      case "rectangle":
        return <rect x="16" y="42" width="128" height="76" rx="10" fill={shape.color} />;
      case "oval":
        return <ellipse cx="80" cy="80" rx="64" ry="44" fill={shape.color} />;
      case "diamond":
        return <polygon points="80,16 136,80 80,144 24,80" fill={shape.color} />;
      case "hexagon":
        return <polygon points="80,18 134,49 134,111 80,142 26,111 26,49" fill={shape.color} />;
      case "star":
        return (
          <polygon
            points="80,14 98,58 146,62 108,92 120,138 80,112 40,138 52,92 14,62 62,58"
            fill={shape.color}
          />
        );
      default:
        return <circle cx="80" cy="80" r="56" fill={shape.color} />;
    }
  };

  return (
    <div className="flex flex-col items-center gap-4">
      <div className="flex flex-wrap justify-center gap-2">
        {shapeIds.map((id) => {
          const s = SHAPE_LIBRARY[id];
          if (!s) return null;
          return (
            <button
              key={id}
              onClick={() => {
                playClick();
                setActiveId(id);
                setRotation((r) => r + 360);
                speak(`${s.name}! It has ${s.sides} sides.`, { profile: "girl" });
                onMastered?.();
              }}
              className={`px-3.5 py-1.5 rounded-2xl text-xs font-black border-2 cursor-pointer transition-all ${
                activeId === id
                  ? "bg-slate-900 text-white border-slate-900 shadow-sm"
                  : "bg-white text-slate-700 border-slate-200 hover:border-slate-400"
              }`}
            >
              {s.name}
            </button>
          );
        })}
      </div>

      <div className="w-full max-w-md p-6 rounded-3xl bg-white border-2 border-indigo-100 shadow-sm flex flex-col items-center gap-3">
        <motion.button
          animate={{ rotate: rotation }}
          transition={{ type: "spring", stiffness: 120, damping: 14 }}
          onClick={() => {
            playPop();
            setRotation((r) => r + 90);
            speak(`${shape.name}!`, { profile: "girl" });
            onMastered?.();
          }}
          className="cursor-pointer focus:outline-none"
          title="Tap to spin!"
        >
          <svg width="160" height="160" viewBox="0 0 160 160">
            {renderSvg()}
          </svg>
        </motion.button>

        <h4 className="text-xl font-black text-slate-900">{shape.name}</h4>
        <div className="flex items-center gap-3 text-xs font-black">
          <span className="px-3 py-1 rounded-xl bg-blue-50 text-blue-800 border border-blue-200">
            Sides: {shape.sides}
          </span>
          <span className="px-3 py-1 rounded-xl bg-purple-50 text-purple-800 border border-purple-200">
            Corners: {shape.corners}
          </span>
        </div>
        <p className="text-xs font-bold text-slate-600">Seen in real life: {shape.realWorld}</p>
      </div>
    </div>
  );
};

// ---- 5. PATTERN DETECTIVE LAB ----
const PatternLab: React.FC<{ config: ChapterActivityConfig; onMastered?: () => void }> = ({
  onMastered,
}) => {
  const puzzles = [
    { seq: ["🔴", "🔵", "🔴", "🔵"], answer: "🔴", choices: ["🔴", "🔵", "🟢"] },
    { seq: ["🍎", "🍌", "🍎", "🍌"], answer: "🍎", choices: ["🍌", "🍎", "🍇"] },
    { seq: ["⭐", "⭐", "🌙", "⭐", "⭐"], answer: "🌙", choices: ["⭐", "🌙", "☀️"] },
  ];
  const [idx, setIdx] = useState(0);
  const [solved, setSolved] = useState(false);
  const p = puzzles[idx];

  return (
    <div className="flex flex-col items-center gap-4">
      <div className="px-4 py-2 rounded-2xl bg-pink-100 border border-pink-300 text-pink-950 font-black text-sm">
        What comes next in the pattern?
      </div>
      <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-3 p-5 rounded-3xl bg-white border-2 border-pink-200 shadow-xs">
        {p.seq.map((item, i) => (
          <span key={i} className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-slate-50 border border-slate-200 flex items-center justify-center text-3xl">
            {item}
          </span>
        ))}
        <span className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-amber-50 border-2 border-dashed border-amber-400 flex items-center justify-center text-2xl font-black text-amber-600">
          {solved ? p.answer : "?"}
        </span>
      </div>

      <div className="flex items-center gap-3">
        {p.choices.map((ch) => (
          <motion.button
            key={ch}
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.92 }}
            onClick={() => {
              if (ch === p.answer) {
                setSolved(true);
                playSuccess();
                speak("Brilliant! You completed the pattern!", { profile: "girl" });
                onMastered?.();
                setTimeout(() => {
                  setSolved(false);
                  setIdx((i) => (i + 1) % puzzles.length);
                }, 1100);
              } else {
                playError();
                speak("Look at the repeating order and try again!", { profile: "girl" });
              }
            }}
            className="w-16 h-16 rounded-2xl bg-white border-2 border-slate-200 hover:border-pink-400 shadow-sm text-3xl cursor-pointer"
          >
            {ch}
          </motion.button>
        ))}
      </div>
    </div>
  );
};

// ---- 6. SORTING & MATCHING LAB ----
const SortingLab: React.FC<{ config: ChapterActivityConfig; onMastered?: () => void }> = ({
  config,
  onMastered,
}) => {
  const catA = config.sortCategoryA || { label: "Fruits", emoji: "🍎", items: ["🍎", "🍌", "🍇", "🍓"] };
  const catB = config.sortCategoryB || { label: "Animals", emoji: "🐶", items: ["🐶", "🐱", "🐸", "🦁"] };
  const allItems = [...catA.items.map((e) => ({ emoji: e, cat: "A" })), ...catB.items.map((e) => ({ emoji: e, cat: "B" }))];
  const [cursor, setCursor] = useState(0);
  const [sortedA, setSortedA] = useState<string[]>([]);
  const [sortedB, setSortedB] = useState<string[]>([]);

  const done = cursor >= allItems.length;
  const current = allItems[cursor];

  const handleSort = (target: "A" | "B") => {
    if (!current) return;
    if (current.cat === target) {
      playPop();
      if (target === "A") setSortedA((prev) => [...prev, current.emoji]);
      else setSortedB((prev) => [...prev, current.emoji]);
      const next = cursor + 1;
      setCursor(next);
      if (next >= allItems.length) {
        playSuccess();
        speak("Amazing sorting! Every item is in the right basket!", { profile: "girl" });
        onMastered?.();
      }
    } else {
      playError();
      speak("Oops! Try the other basket!", { profile: "girl" });
    }
  };

  return (
    <div className="flex flex-col items-center gap-4">
      {!done ? (
        <div className="flex flex-col items-center gap-2">
          <span className="text-xs font-black text-slate-500 uppercase">Tap the right basket for:</span>
          <motion.div
            key={cursor}
            initial={{ scale: 0.7, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="w-20 h-20 rounded-3xl bg-white border-2 border-amber-300 shadow-md flex items-center justify-center text-5xl"
          >
            {current.emoji}
          </motion.div>
        </div>
      ) : (
        <div className="px-4 py-2 rounded-2xl bg-emerald-100 border border-emerald-300 text-emerald-900 font-black text-sm">
          🎉 All sorted cleanly!
        </div>
      )}

      <div className="grid grid-cols-2 gap-4 w-full max-w-lg">
        <button
          onClick={() => handleSort("A")}
          className="p-4 rounded-3xl bg-amber-50 hover:bg-amber-100 border-2 border-amber-300 flex flex-col items-center gap-2 cursor-pointer min-h-[130px]"
        >
          <span className="text-sm font-black text-amber-950">{catA.emoji} {catA.label}</span>
          <div className="flex flex-wrap justify-center gap-1 text-2xl">{sortedA.map((e, i) => <span key={i}>{e}</span>)}</div>
        </button>
        <button
          onClick={() => handleSort("B")}
          className="p-4 rounded-3xl bg-sky-50 hover:bg-sky-100 border-2 border-sky-300 flex flex-col items-center gap-2 cursor-pointer min-h-[130px]"
        >
          <span className="text-sm font-black text-sky-950">{catB.emoji} {catB.label}</span>
          <div className="flex flex-wrap justify-center gap-1 text-2xl">{sortedB.map((e, i) => <span key={i}>{e}</span>)}</div>
        </button>
      </div>
    </div>
  );
};

export const VisualActivityEngine: React.FC<VisualActivityEngineProps> = ({
  config,
  onActivityMastered,
}) => {
  switch (config.kind) {
    case "counting":
      return <CountingLab config={config} onMastered={onActivityMastered} />;
    case "comparison":
      return <ComparisonLab config={config} onMastered={onActivityMastered} />;
    case "addition":
    case "subtraction":
      return <VisualAddSubLab mode={config.kind} config={config} onMastered={onActivityMastered} />;
    case "shapes":
      return <ShapeExplorerLab config={config} onMastered={onActivityMastered} />;
    case "patterns":
      return <PatternLab config={config} onMastered={onActivityMastered} />;
    case "sorting":
      return <SortingLab config={config} onMastered={onActivityMastered} />;
    default:
      return <EverydayAndNumberLabs config={config} onMastered={onActivityMastered} />;
  }
};
