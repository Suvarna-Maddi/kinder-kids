import React, { useState } from "react";
import { motion } from "framer-motion";
import { Plus, Minus, RotateCcw } from "lucide-react";
import { playClick, playPop, playSuccess, playError } from "@/lib/sounds";
import { speak } from "@/lib/tts";
import { numberToWords } from "@/lib/numberWords";
import type { ChapterActivityConfig } from "../types";

export const EverydayAndNumberLabs: React.FC<{
  config: ChapterActivityConfig;
  onMastered?: () => void;
}> = ({ config, onMastered }) => {
  // Matching state
  const pairs = [
    { id: "1", left: "🍎🍎", right: "2" },
    { id: "2", left: "⭐⭐⭐", right: "3" },
    { id: "3", left: "🐸🐸🐸🐸", right: "4" },
  ];
  const [selectedLeft, setSelectedLeft] = useState<string | null>(null);
  const [matchedIds, setMatchedIds] = useState<string[]>([]);

  // Number order / skip counting state
  const [baseNum, setBaseNum] = useState(config.kind === "skip-counting" ? 2 : 7);
  const [skipStep, setSkipStep] = useState<2 | 5 | 10>((config.skipStep as 2 | 5 | 10) || 2);
  const [hops, setHops] = useState(1);

  // Place value state
  const [tens, setTens] = useState(2);
  const [ones, setOnes] = useState(4);

  // Measurement state
  const [blocks, setBlocks] = useState(1);
  const targetBlocks = 6;

  // Clock state
  const [hour, setHour] = useState(3);

  // Money state
  const [coins, setCoins] = useState<number[]>([5]);

  if (config.kind === "matching") {
    return (
      <div className="flex flex-col items-center gap-4">
        <div className="px-4 py-2 rounded-2xl bg-indigo-100 border border-indigo-300 text-indigo-950 font-black text-sm">
          Tap a group on the left, then tap its matching number on the right!
        </div>
        <div className="grid grid-cols-2 gap-4 w-full max-w-md">
          <div className="flex flex-col gap-2">
            {pairs.map((p) => {
              const isMatched = matchedIds.includes(p.id);
              return (
                <button
                  key={p.id}
                  disabled={isMatched}
                  onClick={() => {
                    playClick();
                    setSelectedLeft(p.id);
                  }}
                  className={`p-4 rounded-2xl border-2 text-2xl font-black cursor-pointer transition-all ${
                    isMatched
                      ? "bg-emerald-100 border-emerald-400 opacity-70"
                      : selectedLeft === p.id
                      ? "bg-indigo-100 border-indigo-500 scale-105"
                      : "bg-white border-slate-200 hover:border-indigo-300"
                  }`}
                >
                  {p.left}
                </button>
              );
            })}
          </div>
          <div className="flex flex-col gap-2">
            {[...pairs].reverse().map((p) => {
              const isMatched = matchedIds.includes(p.id);
              return (
                <button
                  key={p.id}
                  disabled={isMatched}
                  onClick={() => {
                    if (!selectedLeft) return;
                    if (selectedLeft === p.id) {
                      const next = [...matchedIds, p.id];
                      setMatchedIds(next);
                      setSelectedLeft(null);
                      playSuccess();
                      speak(`Matched ${numberToWords(Number(p.right))}!`, { profile: "girl" });
                      if (next.length === pairs.length) onMastered?.();
                    } else {
                      playError();
                      speak("Count again and match!", { profile: "girl" });
                    }
                  }}
                  className={`p-4 rounded-2xl border-2 text-2xl font-black cursor-pointer transition-all ${
                    isMatched
                      ? "bg-emerald-100 border-emerald-400 text-emerald-800"
                      : "bg-white border-slate-200 hover:border-indigo-400 text-slate-900"
                  }`}
                >
                  {p.right}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  if (config.kind === "number-order") {
    const maxN = config.maxNum || 20;
    const before = Math.max(1, baseNum - 1);
    const after = Math.min(maxN, baseNum + 1);
    return (
      <div className="flex flex-col items-center gap-4">
        <div className="flex items-center gap-3">
          <button
            onClick={() => {
              playClick();
              const next = Math.max(2, baseNum - 1);
              setBaseNum(next);
              speak(`${numberToWords(next)}`, { profile: "girl" });
              onMastered?.();
            }}
            className="px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 font-black text-sm cursor-pointer"
          >
            ← Back
          </button>
          <span className="text-xs font-black text-slate-500 uppercase">Explore Before • Between • After</span>
          <button
            onClick={() => {
              playClick();
              const next = Math.min(maxN - 1, baseNum + 1);
              setBaseNum(next);
              speak(`${numberToWords(next)}`, { profile: "girl" });
              onMastered?.();
            }}
            className="px-3 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-black text-sm cursor-pointer"
          >
            Next →
          </button>
        </div>

        <div className="grid grid-cols-3 gap-3 w-full max-w-md">
          <div className="p-4 rounded-3xl bg-amber-50 border-2 border-amber-200 text-center">
            <div className="text-[11px] font-black text-amber-700 uppercase">Before</div>
            <div className="text-4xl font-black text-slate-900 mt-1">{before}</div>
          </div>
          <div className="p-4 rounded-3xl bg-emerald-100 border-2 border-emerald-400 text-center shadow-sm">
            <div className="text-[11px] font-black text-emerald-800 uppercase">Between</div>
            <div className="text-4xl font-black text-emerald-950 mt-1">{baseNum}</div>
          </div>
          <div className="p-4 rounded-3xl bg-sky-50 border-2 border-sky-200 text-center">
            <div className="text-[11px] font-black text-sky-700 uppercase">After</div>
            <div className="text-4xl font-black text-slate-900 mt-1">{after}</div>
          </div>
        </div>
      </div>
    );
  }

  if (config.kind === "place-value") {
    const total = tens * 10 + ones;
    return (
      <div className="flex flex-col items-center gap-4">
        <div className="text-3xl sm:text-4xl font-black text-slate-900 font-mono">
          {tens} Tens + {ones} Ones = <span className="text-violet-600">{total}</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 w-full max-w-xl">
          <div className="p-4 rounded-3xl bg-violet-50 border-2 border-violet-200 flex flex-col items-center gap-3">
            <div className="flex items-center gap-2">
              <span className="text-xs font-black text-violet-900 uppercase">Tens Rods (10 each)</span>
              <button onClick={() => { playClick(); setTens(Math.max(0, tens - 1)); onMastered?.(); }} className="w-7 h-7 rounded-lg bg-white border border-violet-200 flex items-center justify-center cursor-pointer"><Minus className="w-3.5 h-3.5" /></button>
              <button onClick={() => { playPop(); setTens(Math.min(9, tens + 1)); onMastered?.(); }} className="w-7 h-7 rounded-lg bg-violet-600 text-white flex items-center justify-center cursor-pointer"><Plus className="w-3.5 h-3.5" /></button>
            </div>
            <div className="flex items-end gap-2 min-h-[84px]">
              {Array.from({ length: tens }, (_, i) => (
                <div key={i} className="w-5 h-20 rounded-md bg-violet-600 border border-violet-800 shadow-xs" />
              ))}
            </div>
          </div>

          <div className="p-4 rounded-3xl bg-amber-50 border-2 border-amber-200 flex flex-col items-center gap-3">
            <div className="flex items-center gap-2">
              <span className="text-xs font-black text-amber-900 uppercase">Ones Cubes (1 each)</span>
              <button onClick={() => { playClick(); setOnes(Math.max(0, ones - 1)); onMastered?.(); }} className="w-7 h-7 rounded-lg bg-white border border-amber-200 flex items-center justify-center cursor-pointer"><Minus className="w-3.5 h-3.5" /></button>
              <button onClick={() => { playPop(); setOnes(Math.min(9, ones + 1)); onMastered?.(); }} className="w-7 h-7 rounded-lg bg-amber-500 text-white flex items-center justify-center cursor-pointer"><Plus className="w-3.5 h-3.5" /></button>
            </div>
            <div className="flex flex-wrap justify-center gap-1.5 min-h-[84px] items-center">
              {Array.from({ length: ones }, (_, i) => (
                <div key={i} className="w-6 h-6 rounded-md bg-amber-400 border border-amber-600 shadow-xs" />
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (config.kind === "skip-counting") {
    const seq = Array.from({ length: hops }, (_, i) => (i + 1) * skipStep);
    return (
      <div className="flex flex-col items-center gap-4">
        <div className="flex items-center gap-2">
          {([2, 5, 10] as const).map((step) => (
            <button
              key={step}
              onClick={() => {
                playClick();
                setSkipStep(step);
                setHops(1);
              }}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-black cursor-pointer border-2 ${
                skipStep === step ? "bg-amber-500 text-white border-amber-600" : "bg-white text-slate-700 border-slate-200"
              }`}
            >
              Jump by {step}s 🦘
            </button>
          ))}
        </div>

        <div className="flex flex-wrap justify-center gap-2 p-4 rounded-3xl bg-amber-50 border-2 border-amber-200 w-full max-w-lg min-h-[90px] items-center">
          {seq.map((n) => (
            <motion.span
              key={n}
              initial={{ scale: 0.5, y: -15 }}
              animate={{ scale: 1, y: 0 }}
              className="w-12 h-12 rounded-2xl bg-white border-2 border-amber-400 text-amber-900 font-black text-lg flex items-center justify-center shadow-xs"
            >
              {n}
            </motion.span>
          ))}
        </div>

        <button
          onClick={() => {
            const nextHops = hops >= 8 ? 1 : hops + 1;
            setHops(nextHops);
            playPop();
            speak(numberToWords(nextHops * skipStep), { profile: "girl" });
            if (nextHops >= 4) onMastered?.();
          }}
          className="px-6 py-2.5 rounded-2xl bg-amber-500 hover:bg-amber-600 text-white font-black text-sm shadow-sm cursor-pointer"
        >
          🦘 Hop +{skipStep}!
        </button>
      </div>
    );
  }

  if (config.kind === "measurement") {
    const matched = blocks === targetBlocks;
    return (
      <div className="flex flex-col items-center gap-4">
        <div className="px-4 py-2 rounded-2xl bg-sky-100 border border-sky-300 text-sky-950 font-black text-sm">
          Add unit blocks to measure the pencil!
        </div>
        <div className="w-full max-w-md p-5 rounded-3xl bg-white border-2 border-sky-200 flex flex-col items-start gap-4">
          <div className="h-8 rounded-full bg-gradient-to-r from-amber-400 to-amber-500 border-2 border-amber-600 flex items-center px-3 text-xs font-black text-amber-950" style={{ width: `${targetBlocks * 44}px` }}>
            ✏️ Pencil
          </div>
          <div className="flex items-center gap-1">
            {Array.from({ length: blocks }, (_, i) => (
              <div key={i} className="w-10 h-8 rounded-lg bg-sky-500 border border-sky-700 text-white text-xs font-black flex items-center justify-center">
                {i + 1}
              </div>
            ))}
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={() => { playClick(); setBlocks(Math.max(1, blocks - 1)); }} className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 font-black text-xs cursor-pointer">− Remove Block</button>
          <button
            onClick={() => {
              const next = Math.min(8, blocks + 1);
              setBlocks(next);
              playPop();
              if (next === targetBlocks) {
                playSuccess();
                speak("Perfect! The pencil is six blocks long!", { profile: "girl" });
                onMastered?.();
              }
            }}
            className="px-4 py-2 rounded-xl bg-sky-600 hover:bg-sky-700 text-white font-black text-xs cursor-pointer"
          >
            + Add Block ({blocks})
          </button>
        </div>
        {matched && <div className="text-xs font-black text-emerald-700">🎉 Exact match! The pencil is {targetBlocks} blocks long!</div>}
      </div>
    );
  }

  if (config.kind === "clock") {
    const hourDeg = (hour % 12) * 30;
    return (
      <div className="flex flex-col items-center gap-4">
        <svg width="180" height="180" viewBox="0 0 180 180" className="drop-shadow-sm">
          <circle cx="90" cy="90" r="82" fill="#ffffff" stroke="#f97316" strokeWidth="8" />
          {[12, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map((n, i) => {
            const ang = ((i * 30 - 90) * Math.PI) / 180;
            return (
              <text
                key={n}
                x={90 + Math.cos(ang) * 62}
                y={90 + Math.sin(ang) * 62 + 5}
                textAnchor="middle"
                fontSize="14"
                fontWeight="900"
                fill="#1e293b"
              >
                {n}
              </text>
            );
          })}
          {/* Minute hand fixed at 12 */}
          <line x1="90" y1="90" x2="90" y2="30" stroke="#3b82f6" strokeWidth="4" strokeLinecap="round" />
          {/* Hour hand */}
          <line
            x1="90"
            y1="90"
            x2={90 + Math.sin((hourDeg * Math.PI) / 180) * 42}
            y2={90 - Math.cos((hourDeg * Math.PI) / 180) * 42}
            stroke="#0f172a"
            strokeWidth="6"
            strokeLinecap="round"
          />
          <circle cx="90" cy="90" r="6" fill="#f97316" />
        </svg>

        <div className="text-2xl font-black text-slate-900">{hour}:00 ({hour} o&apos;clock)</div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => {
              const next = hour === 1 ? 12 : hour - 1;
              setHour(next);
              playClick();
              speak(`${numberToWords(next)} o clock`, { profile: "girl" });
              onMastered?.();
            }}
            className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 font-black text-xs cursor-pointer"
          >
            ← Prev Hour
          </button>
          <button
            onClick={() => {
              const next = hour === 12 ? 1 : hour + 1;
              setHour(next);
              playPop();
              speak(`${numberToWords(next)} o clock`, { profile: "girl" });
              onMastered?.();
            }}
            className="px-4 py-2 rounded-xl bg-orange-500 hover:bg-orange-600 text-white font-black text-xs cursor-pointer"
          >
            Next Hour →
          </button>
        </div>
      </div>
    );
  }

  // Money Recognition Lab (₹1, ₹2, ₹5, ₹10)
  const totalRs = coins.reduce((acc, c) => acc + c, 0);
  return (
    <div className="flex flex-col items-center gap-4">
      <div className="text-3xl font-black text-amber-700 font-mono">Piggy Bank: ₹{totalRs}</div>
      <div className="flex flex-wrap justify-center gap-2">
        {[1, 2, 5, 10].map((val) => (
          <button
            key={val}
            onClick={() => {
              playPop();
              const next = [...coins, val];
              setCoins(next);
              const nextTotal = next.reduce((a, b) => a + b, 0);
              speak(`${numberToWords(nextTotal)} rupees`, { profile: "girl" });
              if (next.length >= 3) onMastered?.();
            }}
            className="w-14 h-14 rounded-full bg-gradient-to-br from-amber-300 to-yellow-500 border-2 border-amber-700 text-amber-950 font-black text-base shadow-sm hover:scale-105 active:scale-95 cursor-pointer"
          >
            ₹{val}
          </button>
        ))}
      </div>
      <div className="flex flex-wrap justify-center gap-1.5 max-w-md">
        {coins.map((c, i) => (
          <span key={i} className="px-2.5 py-1 rounded-full bg-amber-100 border border-amber-300 text-xs font-black text-amber-900">
            ₹{c}
          </span>
        ))}
      </div>
      <button
        onClick={() => {
          playClick();
          setCoins([]);
        }}
        className="px-4 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs flex items-center gap-1 cursor-pointer"
      >
        <RotateCcw className="w-3.5 h-3.5" />
        <span>Empty Bank</span>
      </button>
    </div>
  );
};
