/**
 * UKG Mathematics — Chapter 12: Sorting, Grouping and Data Handling
 * Hands-on Visual Drag-and-Drop Sorting Playground + Live 1-to-1 Picture Graphs
 * across Discover (all 6 practical activities), Play & Learn (5 guided activities),
 * Playtime (10 distinct games), and My Stars (persisted progress).
 */
import React, { useState, useEffect, useRef, useCallback } from "react";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  Volume2,
  Compass,
  Sparkles,
  Gamepad2,
  Trophy,
  CheckCircle2,
  RotateCcw,
  Play,
  Plus,
  Minus,
  Hand,
} from "lucide-react";
import { playClick, playSuccess, playError, playPop } from "@/lib/sounds";
import { speakNursery } from "../nursery3d/nurseryVoiceScripts";
import { LkgMyStarsPanel } from "../lkg3d/LkgMyStarsPanel";
import {
  getCompletedGameIdsForChapter,
  recordGameCompletion,
  calculateChapterStars,
} from "../mathProgress";
import type { ChapterDefinition } from "../types";

interface Props {
  chapter: ChapterDefinition;
  onBack: () => void;
  onCompleteChapter: (scorePct: number) => void;
  onNextChapter?: () => void;
}

type SectionId = "discover" | "play_learn" | "playtime" | "my_stars";
type DiscoverTab = "colour" | "shape" | "size" | "type" | "read_graph" | "build_graph";

type VisualKind =
  | "red_apple"
  | "red_tomato"
  | "red_ball"
  | "blue_ball"
  | "blue_car"
  | "blue_whale"
  | "green_leaf"
  | "green_broccoli"
  | "green_frog"
  | "yellow_banana"
  | "orange_mango"
  | "shape_circle"
  | "shape_square"
  | "shape_triangle"
  | "shape_rectangle";

/** Crisp, shaded visual SVG object (large, unmistakable, zero text-card placeholders) */
const VisualSortObject: React.FC<{ kind: VisualKind; size?: "sm" | "md" | "lg" }> = ({
  kind,
  size = "md",
}) => {
  const cls = size === "sm" ? "w-10 h-10" : size === "lg" ? "w-20 h-20" : "w-14 h-14";
  switch (kind) {
    case "red_apple":
      return (
        <svg viewBox="0 0 64 64" className={`${cls} drop-shadow-sm`}>
          <circle cx="32" cy="36" r="21" fill="#ef4444" />
          <ellipse cx="25" cy="29" rx="5" ry="9" fill="#fca5a5" opacity="0.45" />
          <rect x="30" y="10" width="4" height="10" rx="2" fill="#78350f" />
          <ellipse cx="39" cy="14" rx="7" ry="4" transform="rotate(-20 39 14)" fill="#22c55e" />
        </svg>
      );
    case "red_tomato":
      return (
        <svg viewBox="0 0 64 64" className={`${cls} drop-shadow-sm`}>
          <ellipse cx="32" cy="37" rx="22" ry="19" fill="#dc2626" />
          <ellipse cx="24" cy="31" rx="5" ry="7" fill="#fca5a5" opacity="0.4" />
          <polygon points="32,12 27,21 20,17 26,23 32,20 38,23 44,17 37,21" fill="#16a34a" />
        </svg>
      );
    case "red_ball":
      return (
        <svg viewBox="0 0 64 64" className={`${cls} drop-shadow-sm`}>
          <circle cx="32" cy="32" r="24" fill="#ef4444" />
          <path d="M12 24 Q32 36 52 24" stroke="#ffffff" strokeWidth="5" fill="none" opacity="0.85" />
          <circle cx="23" cy="20" r="5" fill="#ffffff" opacity="0.35" />
        </svg>
      );
    case "blue_ball":
      return (
        <svg viewBox="0 0 64 64" className={`${cls} drop-shadow-sm`}>
          <circle cx="32" cy="32" r="24" fill="#2563eb" />
          <path d="M12 32 Q32 18 52 32" stroke="#bfdbfe" strokeWidth="5" fill="none" />
          <circle cx="24" cy="20" r="5" fill="#ffffff" opacity="0.4" />
        </svg>
      );
    case "blue_car":
      return (
        <svg viewBox="0 0 64 64" className={`${cls} drop-shadow-sm`}>
          <rect x="8" y="30" width="48" height="16" rx="6" fill="#2563eb" />
          <path d="M18 30 L24 18 L42 18 L48 30 Z" fill="#60a5fa" />
          <circle cx="20" cy="48" r="7" fill="#1e293b" />
          <circle cx="44" cy="48" r="7" fill="#1e293b" />
          <circle cx="20" cy="48" r="3" fill="#cbd5e1" />
          <circle cx="44" cy="48" r="3" fill="#cbd5e1" />
        </svg>
      );
    case "blue_whale":
      return (
        <svg viewBox="0 0 64 64" className={`${cls} drop-shadow-sm`}>
          <ellipse cx="30" cy="36" rx="22" ry="15" fill="#0284c7" />
          <polygon points="48,36 60,24 58,44" fill="#0284c7" />
          <circle cx="20" cy="33" r="2.8" fill="#ffffff" />
          <circle cx="20" cy="33" r="1.4" fill="#0f172a" />
          <path d="M28 20 Q28 10 22 12 M28 20 Q28 10 34 12" stroke="#38bdf8" strokeWidth="3" fill="none" strokeLinecap="round" />
        </svg>
      );
    case "green_leaf":
      return (
        <svg viewBox="0 0 64 64" className={`${cls} drop-shadow-sm`}>
          <path d="M14 50 C14 20 34 10 52 12 C50 32 40 50 14 50 Z" fill="#22c55e" />
          <path d="M12 52 L44 20" stroke="#15803d" strokeWidth="3.5" strokeLinecap="round" />
        </svg>
      );
    case "green_broccoli":
      return (
        <svg viewBox="0 0 64 64" className={`${cls} drop-shadow-sm`}>
          <rect x="27" y="34" width="10" height="20" rx="4" fill="#86efac" />
          <circle cx="22" cy="28" r="12" fill="#16a34a" />
          <circle cx="42" cy="28" r="12" fill="#16a34a" />
          <circle cx="32" cy="20" r="13" fill="#15803d" />
        </svg>
      );
    case "green_frog":
      return (
        <svg viewBox="0 0 64 64" className={`${cls} drop-shadow-sm`}>
          <ellipse cx="32" cy="38" rx="22" ry="16" fill="#22c55e" />
          <circle cx="22" cy="22" r="7" fill="#22c55e" />
          <circle cx="42" cy="22" r="7" fill="#22c55e" />
          <circle cx="22" cy="22" r="3.5" fill="#ffffff" />
          <circle cx="42" cy="22" r="3.5" fill="#ffffff" />
          <circle cx="22" cy="22" r="1.8" fill="#0f172a" />
          <circle cx="42" cy="22" r="1.8" fill="#0f172a" />
          <path d="M22 41 Q32 48 42 41" stroke="#14532d" strokeWidth="3" fill="none" strokeLinecap="round" />
        </svg>
      );
    case "yellow_banana":
      return (
        <svg viewBox="0 0 64 64" className={`${cls} drop-shadow-sm`}>
          <path d="M14 44 C26 52 48 42 52 16 C44 28 30 36 14 44 Z" fill="#facc15" stroke="#eab308" strokeWidth="3" />
        </svg>
      );
    case "orange_mango":
      return (
        <svg viewBox="0 0 64 64" className={`${cls} drop-shadow-sm`}>
          <ellipse cx="32" cy="35" rx="18" ry="22" transform="rotate(15 32 35)" fill="#f97316" />
          <ellipse cx="38" cy="14" rx="7" ry="4" transform="rotate(-25 38 14)" fill="#22c55e" />
        </svg>
      );
    case "shape_circle":
      return (
        <svg viewBox="0 0 64 64" className={`${cls} drop-shadow-sm`}>
          <circle cx="32" cy="32" r="24" fill="#ec4899" stroke="#be185d" strokeWidth="4" />
        </svg>
      );
    case "shape_square":
      return (
        <svg viewBox="0 0 64 64" className={`${cls} drop-shadow-sm`}>
          <rect x="10" y="10" width="44" height="44" rx="4" fill="#3b82f6" stroke="#1d4ed8" strokeWidth="4" />
        </svg>
      );
    case "shape_triangle":
      return (
        <svg viewBox="0 0 64 64" className={`${cls} drop-shadow-sm`}>
          <polygon points="32,8 56,54 8,54" fill="#f59e0b" stroke="#b45309" strokeWidth="4" />
        </svg>
      );
    case "shape_rectangle":
      return (
        <svg viewBox="0 0 64 64" className={`${cls} drop-shadow-sm`}>
          <rect x="6" y="16" width="52" height="32" rx="4" fill="#10b981" stroke="#047857" strokeWidth="4" />
        </svg>
      );
  }
};

interface DraggableItem {
  id: string;
  label: string;
  kind: VisualKind;
  targetBin: string;
  size?: "sm" | "md" | "lg";
}

interface SortingBasket {
  key: string;
  label: string;
  bgClass: string;
  borderClass: string;
}

function getBasketPalette(bgClass: string): { body: string; rim: string; stroke: string; inner: string } {
  if (bgClass.includes("rose") || bgClass.includes("red")) {
    return { body: "#ef4444", rim: "#f87171", stroke: "#991b1b", inner: "#7f1d1d" };
  }
  if (bgClass.includes("blue")) {
    return { body: "#3b82f6", rim: "#60a5fa", stroke: "#1e40af", inner: "#1e3a8a" };
  }
  if (bgClass.includes("emerald") || bgClass.includes("green")) {
    return { body: "#22c55e", rim: "#4ade80", stroke: "#166534", inner: "#14532d" };
  }
  if (bgClass.includes("pink")) {
    return { body: "#ec4899", rim: "#f472b6", stroke: "#9d174d", inner: "#831843" };
  }
  if (bgClass.includes("violet")) {
    return { body: "#8b5cf6", rim: "#a78bfa", stroke: "#5b21b6", inner: "#4c1d95" };
  }
  if (bgClass.includes("sky")) {
    return { body: "#0ea5e9", rim: "#38bdf8", stroke: "#075985", inner: "#0c4a6e" };
  }
  if (bgClass.includes("teal")) {
    return { body: "#14b8a6", rim: "#2dd4bf", stroke: "#115e59", inner: "#134e4a" };
  }
  if (bgClass.includes("orange")) {
    return { body: "#f97316", rim: "#fb923c", stroke: "#9a3412", inner: "#7c2d12" };
  }
  return { body: "#f59e0b", rim: "#fbbf24", stroke: "#92400e", inner: "#78350f" };
}

/** Hands-on Drag-and-Drop (Desktop) + Tap-to-Place (Touch) Sorting Playground */
const DragDropSortingPlayground: React.FC<{
  title: string;
  items: DraggableItem[];
  baskets: SortingBasket[];
  onAllSorted?: () => void;
  onSortedChange?: (sortedByBin: Record<string, DraggableItem[]>) => void;
}> = ({ title, items, baskets, onAllSorted, onSortedChange }) => {
  const [sortedByBin, setSortedByBin] = useState<Record<string, DraggableItem[]>>({});
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState("Drag an object into its matching basket (or tap an object, then tap its basket)!");
  const [demoRunning, setDemoRunning] = useState(false);

  // Reset when items list changes
  useEffect(() => {
    setSortedByBin({});
    setSelectedId(null);
    setFeedback("Drag an object into its matching basket (or tap an object, then tap its basket)!");
  }, [title]);

  const sortedIds = new Set(Object.values(sortedByBin).flat().map((i) => i.id));
  const remaining = items.filter((i) => !sortedIds.has(i.id));

  const attemptDrop = (itemId: string, binKey: string) => {
    const item = items.find((i) => i.id === itemId);
    if (!item || sortedIds.has(itemId)) return;
    if (item.targetBin === binKey) {
      playSuccess();
      const next: Record<string, DraggableItem[]> = {
        ...sortedByBin,
        [binKey]: [...(sortedByBin[binKey] || []), item],
      };
      setSortedByBin(next);
      setSelectedId(null);
      onSortedChange?.(next);
      const totalSorted = Object.values(next).flat().length;
      if (totalSorted === items.length) {
        setFeedback(`Wonderful! All ${items.length} objects are sorted into their matching baskets!`);
        speakNursery("Wonderful! You sorted every object into the right basket!");
        onAllSorted?.();
      } else {
        setFeedback(`Great! ${item.label} belongs in ${binKey}!`);
        speakNursery(`Great! ${item.label} goes in ${binKey}!`);
      }
    } else {
      playError();
      setFeedback(`Oops! ${item.label} belongs in ${item.targetBin}. Try again!`);
      speakNursery(`Oops! Look closely at the ${item.label}. Try the ${item.targetBin} basket!`);
    }
  };

  const runDemo = () => {
    const first = remaining[0];
    if (!first) return;
    setDemoRunning(true);
    setSelectedId(first.id);
    speakNursery(`Watch! This ${first.label} goes into the ${first.targetBin} basket!`);
    setTimeout(() => {
      attemptDrop(first.id, first.targetBin);
      setDemoRunning(false);
    }, 1100);
  };

  return (
    <div className="space-y-4">
      {/* Header + Watch Demo */}
      <div className="flex flex-wrap items-center justify-between gap-2 bg-teal-50 rounded-2xl p-3 border border-teal-200">
        <p className="font-extrabold text-sm text-teal-950">{feedback}</p>
        <div className="flex gap-2 shrink-0">
          {remaining.length > 0 && (
            <button
              disabled={demoRunning}
              onClick={runDemo}
              className="px-3 py-1.5 rounded-xl bg-amber-400 hover:bg-amber-500 text-slate-950 font-black text-xs inline-flex items-center gap-1 shadow-sm"
            >
              <Hand className="w-3.5 h-3.5" /> Watch Demo
            </button>
          )}
          <button
            onClick={() => {
              playClick();
              setSortedByBin({});
              setSelectedId(null);
              onSortedChange?.({});
              setFeedback("Ready! Drag each object into its matching basket!");
            }}
            className="px-3 py-1.5 rounded-xl bg-white border border-teal-300 text-teal-900 font-bold text-xs inline-flex items-center gap-1"
          >
            <RotateCcw className="w-3.5 h-3.5" /> Reset
          </button>
        </div>
      </div>

      {/* Top Object Tray */}
      <div className="min-h-[110px] rounded-3xl bg-gradient-to-br from-amber-50 via-white to-sky-50 border-2 border-dashed border-teal-300 p-4 flex flex-wrap items-center justify-center gap-4">
        {remaining.length === 0 ? (
          <p className="font-black text-lg text-emerald-700">All objects sorted! Great job!</p>
        ) : (
          remaining.map((it) => {
            const isSel = selectedId === it.id;
            return (
              <div
                key={it.id}
                draggable
                onDragStart={(e) => {
                  e.dataTransfer.setData("text/plain", it.id);
                  setSelectedId(it.id);
                }}
                onClick={() => {
                  playClick();
                  setSelectedId(it.id);
                  speakNursery(`${it.label}. Now tap its matching basket!`);
                }}
                className={`p-2.5 rounded-2xl cursor-grab active:cursor-grabbing transition flex flex-col items-center gap-1 border-2 ${
                  isSel
                    ? "bg-amber-100 border-amber-500 scale-110 shadow-md"
                    : "bg-white border-slate-200 hover:border-teal-400 hover:scale-105 shadow-sm"
                }`}
              >
                <VisualSortObject kind={it.kind} size={it.size || "md"} />
                <span className="text-[11px] font-black text-slate-700">{it.label}</span>
              </div>
            );
          })
        )}
      </div>

      {/* Real Woven Sorting Baskets */}
      <div className={`grid grid-cols-1 sm:grid-cols-${Math.min(4, baskets.length)} gap-4`}>
        {baskets.map((b) => {
          const placed = sortedByBin[b.key] || [];
          return (
            <div
              key={b.key}
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                const id = e.dataTransfer.getData("text/plain") || selectedId;
                if (id) attemptDrop(id, b.key);
              }}
              onClick={() => {
                if (selectedId) attemptDrop(selectedId, b.key);
              }}
              className={`relative rounded-3xl p-3 flex flex-col items-center justify-between transition cursor-pointer hover:scale-[1.02] ${
                selectedId ? "ring-2 ring-amber-400 ring-offset-2" : ""
              }`}
            >
              {/* Objects sitting inside the top of the basket */}
              <div className="min-h-[56px] flex flex-wrap items-end justify-center gap-1.5 z-10 -mb-3 px-2">
                {placed.length === 0 ? (
                  <span className="text-xs font-bold text-slate-400 pb-3">Drop inside</span>
                ) : (
                  placed.map((p) => <VisualSortObject key={p.id} kind={p.kind} size="sm" />)
                )}
              </div>

              {/* Realistic Colour-Matched Woven Wicker Basket SVG */}
              {(() => {
                const pal = getBasketPalette(b.bgClass);
                return (
                  <div className="relative w-full max-w-[210px]">
                    <svg viewBox="0 0 220 120" className="w-full h-auto drop-shadow-md">
                      {/* Left & Right Handles */}
                      <path d="M24 30 C10 14 28 4 44 22" fill="none" stroke={pal.stroke} strokeWidth="7" strokeLinecap="round" />
                      <path d="M196 30 C210 14 192 4 176 22" fill="none" stroke={pal.stroke} strokeWidth="7" strokeLinecap="round" />
                      {/* Inner dark opening */}
                      <ellipse cx="110" cy="26" rx="88" ry="12" fill={pal.inner} />
                      {/* Tapered woven basket body */}
                      <path d="M22 26 L42 106 Q110 118 178 106 L198 26 Z" fill={pal.body} stroke={pal.stroke} strokeWidth="3.5" />
                      {/* Horizontal weave strips */}
                      <path d="M27 46 Q110 56 193 46" stroke={pal.stroke} strokeWidth="3" fill="none" opacity="0.65" />
                      <path d="M32 66 Q110 76 188 66" stroke={pal.stroke} strokeWidth="3" fill="none" opacity="0.65" />
                      <path d="M37 86 Q110 96 183 86" stroke={pal.stroke} strokeWidth="3" fill="none" opacity="0.65" />
                      {/* Vertical weave ribs */}
                      <line x1="65" y1="30" x2="72" y2="108" stroke={pal.stroke} strokeWidth="2.5" opacity="0.55" />
                      <line x1="110" y1="32" x2="110" y2="112" stroke={pal.stroke} strokeWidth="2.5" opacity="0.55" />
                      <line x1="155" y1="30" x2="148" y2="108" stroke={pal.stroke} strokeWidth="2.5" opacity="0.55" />
                      {/* Thick braided rim */}
                      <rect x="16" y="20" width="188" height="14" rx="7" fill={pal.rim} stroke={pal.stroke} strokeWidth="3" />
                    </svg>

                    {/* Colour-coded ribbon tag on the front of the basket */}
                    <div className="absolute inset-x-0 bottom-3 flex items-center justify-center gap-1.5">
                      <span className={`px-3 py-1 rounded-full border-2 text-xs font-black text-slate-900 shadow-sm ${b.bgClass} ${b.borderClass}`}>
                        {b.label} ({placed.length})
                      </span>
                    </div>
                  </div>
                );
              })()}
            </div>
          );
        })}
      </div>
    </div>
  );
};

interface GraphRow {
  key: string;
  label: string;
  kind: VisualKind;
  count: number;
}

/** Interactive 1-to-1 Visual Picture Graph (uses real illustrated objects!) */
const InteractivePictureGraph: React.FC<{
  title: string;
  rows: GraphRow[];
  editable?: boolean;
  onChangeCount?: (key: string, delta: number) => void;
}> = ({ title, rows, editable = false, onChangeCount }) => (
  <div className="bg-teal-50/70 rounded-2xl border-2 border-teal-200 p-4 space-y-3 max-w-xl mx-auto">
    <p className="text-center font-black text-teal-950 text-base sm:text-lg">{title}</p>
    <p className="text-center text-xs font-bold text-teal-700">Each picture = 1 object</p>
    <div className="space-y-2.5">
      {rows.map((r) => (
        <div key={r.key} className="flex items-center gap-3 bg-white rounded-xl p-2.5 border border-teal-100">
          <div className="w-20 font-black text-xs sm:text-sm text-slate-800 shrink-0">{r.label}</div>
          <div className="flex-1 flex flex-wrap gap-1 min-h-[38px] items-center">
            {Array.from({ length: r.count }, (_, i) => (
              <VisualSortObject key={i} kind={r.kind} size="sm" />
            ))}
          </div>
          <span className="w-7 text-center font-black text-base text-teal-900">{r.count}</span>
          {editable && onChangeCount && (
            <div className="flex gap-1">
              <button onClick={() => onChangeCount(r.key, -1)} className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200">
                <Minus className="w-3.5 h-3.5" />
              </button>
              <button onClick={() => onChangeCount(r.key, 1)} className="p-1.5 rounded-lg bg-teal-600 text-white hover:bg-teal-700">
                <Plus className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </div>
      ))}
    </div>
  </div>
);

const FAVOURITE_FRUITS_DATA: GraphRow[] = [
  { key: "apple", label: "Apple", kind: "red_apple", count: 4 },
  { key: "banana", label: "Banana", kind: "yellow_banana", count: 3 },
  { key: "mango", label: "Mango", kind: "orange_mango", count: 5 },
];

const PLAYTIME_GAMES = [
  { id: "ukg12-g1-colour", title: "1. Colour Sorting Factory", objective: "Drag each colourful object into the Red, Blue, or Green basket!", howTo: "Drag or tap each object into its matching colour basket!" },
  { id: "ukg12-g2-shape", title: "2. Shape Basket Challenge", objective: "Sort Circle, Square, and Triangle into matching shape baskets!", howTo: "Drag each shape into its matching basket!" },
  { id: "ukg12-g3-market", title: "3. Fruit & Veggie Market", objective: "Separate Apples, Bananas, and Broccoli into Fruits or Vegetables!", howTo: "Drag each item to Fruits or Vegetables!" },
  { id: "ukg12-g4-size", title: "4. Big & Small Adventure", objective: "Sort Big, Medium, and Small balls into size stations!", howTo: "Look at each ball's size and drop it in Big, Medium, or Small!" },
  { id: "ukg12-g5-odd", title: "5. Odd One Out Detective", objective: "Tap the ONE object that is NOT a fruit!", howTo: "Spot the impostor among the fruits!" },
  { id: "ukg12-g6-animal", title: "6. Animal Classification", objective: "Sort Whale and Frog into Water or Land/Pond!", howTo: "Drag each animal to its home!" },
  { id: "ukg12-g7-count", title: "7. Counting Group Challenge", objective: "Look at the Favourite Fruits picture graph. How many Mangoes?", howTo: "Count the mangoes in the Mango row!" },
  { id: "ukg12-g8-fewer", title: "8. More or Fewer Race", objective: "Which fruit has the FEWEST pictures in the graph?", howTo: "Find the shortest row!" },
  { id: "ukg12-g9-builder", title: "9. Picture Graph Builder", objective: "Build the picture graph: Apple = 4 and Banana = 2!", howTo: "Use + and − to set Apple to 4 and Banana to 2!" },
  { id: "ukg12-g10-detective", title: "10. Data Detective", objective: "Which fruit is the MOST popular in the picture graph?", howTo: "Find the row with the most pictures!" },
] as const;

export const UkgCh12SortingDataPlayer: React.FC<Props> = ({
  chapter,
  onBack,
  onCompleteChapter,
  onNextChapter,
}) => {
  const [section, setSection] = useState<SectionId>("discover");

  // Discover state
  const [discoverTab, setDiscoverTab] = useState<DiscoverTab>("colour");
  const [liveGraphCounts, setLiveGraphCounts] = useState<Record<string, number>>({ apple: 0, banana: 0, mango: 0 });
  const [readGraphFeedback, setReadGraphFeedback] = useState("");
  const [discoverExplored, setDiscoverExplored] = useState(false);

  // Play & Learn state
  const [plIdx, setPlIdx] = useState(0);
  const [plGraph, setPlGraph] = useState<GraphRow[]>([
    { key: "apple", label: "Apple", kind: "red_apple", count: 0 },
    { key: "mango", label: "Mango", kind: "orange_mango", count: 0 },
  ]);
  const [plCompleted, setPlCompleted] = useState<Set<number>>(() => new Set());
  const [plFeedback, setPlFeedback] = useState("");

  // Playtime state
  const [activeGameIdx, setActiveGameIdx] = useState(0);
  const [gameStarted, setGameStarted] = useState(false);
  const [completedGames, setCompletedGames] = useState<Set<string>>(
    () => new Set(getCompletedGameIdsForChapter(chapter.id))
  );
  const [gameFeedback, setGameFeedback] = useState("");
  const [gGraph, setGGraph] = useState<GraphRow[]>([
    { key: "apple", label: "Apple", kind: "red_apple", count: 0 },
    { key: "banana", label: "Banana", kind: "yellow_banana", count: 0 },
  ]);

  const [correctCount, setCorrectCount] = useState(0);
  const [incorrectCount, setIncorrectCount] = useState(0);
  const savedChapterRef = useRef(false);

  const activeGame = PLAYTIME_GAMES[activeGameIdx];

  const markGameComplete = useCallback(
    (gameId: string) => {
      setCompletedGames((prev) => new Set(prev).add(gameId));
      const total = Math.max(1, correctCount + incorrectCount + 1);
      const pct = Math.round(((correctCount + 1) / total) * 100);
      recordGameCompletion({
        classId: "ukg",
        chapterId: chapter.id,
        gameId,
        scorePct: pct,
        correctAnswers: correctCount + 1,
        incorrectAnswers: incorrectCount,
        totalGamesInChapter: PLAYTIME_GAMES.length,
      });
      playPop();
    },
    [chapter.id, correctCount, incorrectCount]
  );

  useEffect(() => {
    if (section === "playtime") {
      setGameStarted(false);
      setGameFeedback("");
      setGGraph([
        { key: "apple", label: "Apple", kind: "red_apple", count: 0 },
        { key: "banana", label: "Banana", kind: "yellow_banana", count: 0 },
      ]);
      speakNursery(`${activeGame.title.replace(/^\d+\.\s*/, "")}. ${activeGame.objective}`);
    }
  }, [section, activeGameIdx]);

  useEffect(() => {
    if (section === "my_stars" && !savedChapterRef.current && (completedGames.size > 0 || plCompleted.size > 0)) {
      savedChapterRef.current = true;
      const total = Math.max(1, correctCount + incorrectCount);
      onCompleteChapter(Math.round((correctCount / total) * 100));
    }
  }, [section, completedGames.size, plCompleted.size, correctCount, incorrectCount, onCompleteChapter]);

  // Shared sorting datasets
  const COLOUR_ITEMS: DraggableItem[] = [
    { id: "c1", label: "Red Apple", kind: "red_apple", targetBin: "Red" },
    { id: "c2", label: "Blue Car", kind: "blue_car", targetBin: "Blue" },
    { id: "c3", label: "Green Frog", kind: "green_frog", targetBin: "Green" },
    { id: "c4", label: "Red Tomato", kind: "red_tomato", targetBin: "Red" },
    { id: "c5", label: "Blue Whale", kind: "blue_whale", targetBin: "Blue" },
    { id: "c6", label: "Green Leaf", kind: "green_leaf", targetBin: "Green" },
  ];
  const COLOUR_BASKETS: SortingBasket[] = [
    { key: "Red", label: "Red Basket", bgClass: "bg-rose-50", borderClass: "border-rose-400" },
    { key: "Blue", label: "Blue Basket", bgClass: "bg-blue-50", borderClass: "border-blue-400" },
    { key: "Green", label: "Green Basket", bgClass: "bg-emerald-50", borderClass: "border-emerald-400" },
  ];

  const SHAPE_ITEMS: DraggableItem[] = [
    { id: "s1", label: "Circle", kind: "shape_circle", targetBin: "Circle" },
    { id: "s2", label: "Square", kind: "shape_square", targetBin: "Square" },
    { id: "s3", label: "Triangle", kind: "shape_triangle", targetBin: "Triangle" },
    { id: "s4", label: "Rectangle", kind: "shape_rectangle", targetBin: "Rectangle" },
  ];
  const SHAPE_BASKETS: SortingBasket[] = [
    { key: "Circle", label: "Circle", bgClass: "bg-pink-50", borderClass: "border-pink-400" },
    { key: "Square", label: "Square", bgClass: "bg-blue-50", borderClass: "border-blue-400" },
    { key: "Triangle", label: "Triangle", bgClass: "bg-amber-50", borderClass: "border-amber-400" },
    { key: "Rectangle", label: "Rectangle", bgClass: "bg-emerald-50", borderClass: "border-emerald-400" },
  ];

  const SIZE_ITEMS: DraggableItem[] = [
    { id: "sz1", label: "Big Ball", kind: "red_ball", targetBin: "Big", size: "lg" },
    { id: "sz2", label: "Small Ball", kind: "red_ball", targetBin: "Small", size: "sm" },
    { id: "sz3", label: "Medium Ball", kind: "red_ball", targetBin: "Medium", size: "md" },
  ];
  const SIZE_BASKETS: SortingBasket[] = [
    { key: "Big", label: "Big", bgClass: "bg-violet-50", borderClass: "border-violet-400" },
    { key: "Medium", label: "Medium", bgClass: "bg-sky-50", borderClass: "border-sky-400" },
    { key: "Small", label: "Small", bgClass: "bg-teal-50", borderClass: "border-teal-400" },
  ];

  const TYPE_ITEMS: DraggableItem[] = [
    { id: "t1", label: "Apple", kind: "red_apple", targetBin: "Fruits" },
    { id: "t2", label: "Broccoli", kind: "green_broccoli", targetBin: "Vegetables" },
    { id: "t3", label: "Toy Car", kind: "blue_car", targetBin: "Toys" },
    { id: "t4", label: "Frog", kind: "green_frog", targetBin: "Animals" },
  ];
  const TYPE_BASKETS: SortingBasket[] = [
    { key: "Fruits", label: "Fruits", bgClass: "bg-rose-50", borderClass: "border-rose-400" },
    { key: "Vegetables", label: "Vegetables", bgClass: "bg-emerald-50", borderClass: "border-emerald-400" },
    { key: "Toys", label: "Toys", bgClass: "bg-blue-50", borderClass: "border-blue-400" },
    { key: "Animals", label: "Animals", bgClass: "bg-amber-50", borderClass: "border-amber-400" },
  ];

  const GRAPH_SORT_ITEMS: DraggableItem[] = [
    { id: "g1", label: "Apple", kind: "red_apple", targetBin: "apple" },
    { id: "g2", label: "Banana", kind: "yellow_banana", targetBin: "banana" },
    { id: "g3", label: "Apple", kind: "red_apple", targetBin: "apple" },
    { id: "g4", label: "Mango", kind: "orange_mango", targetBin: "mango" },
    { id: "g5", label: "Apple", kind: "red_apple", targetBin: "apple" },
  ];
  const GRAPH_SORT_BASKETS: SortingBasket[] = [
    { key: "apple", label: "Apple Basket", bgClass: "bg-rose-50", borderClass: "border-rose-400" },
    { key: "banana", label: "Banana Basket", bgClass: "bg-amber-50", borderClass: "border-amber-400" },
    { key: "mango", label: "Mango Basket", bgClass: "bg-orange-50", borderClass: "border-orange-400" },
  ];

  return (
    <div className="max-w-5xl mx-auto px-3 sm:px-6 py-4 pb-16">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <button
          onClick={() => { playClick(); onBack(); }}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white border border-teal-200 text-teal-800 font-semibold shadow-sm hover:bg-teal-50"
        >
          <ArrowLeft className="w-4 h-4" /> Back to UKG
        </button>
        <div className="text-center">
          <p className="text-xs font-bold uppercase tracking-wider text-teal-600">UKG Mathematics • Chapter 12</p>
          <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900">Sorting, Grouping &amp; Data Handling</h1>
        </div>
        <span className="px-3 py-1 rounded-full bg-teal-100 text-teal-800 text-xs font-bold">
          {completedGames.size}/10 Games Completed
        </span>
      </div>

      {/* 4-Section Nav */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mb-5">
        {(
          [
            { id: "discover", label: "Discover", icon: <Compass className="w-4 h-4" /> },
            { id: "play_learn", label: "Play & Learn", icon: <Sparkles className="w-4 h-4" /> },
            { id: "playtime", label: "Playtime", icon: <Gamepad2 className="w-4 h-4" /> },
            { id: "my_stars", label: "My Stars", icon: <Trophy className="w-4 h-4" /> },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            onClick={() => { playClick(); setSection(tab.id); }}
            className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-2xl font-bold text-sm transition border-2 ${
              section === tab.id ? "bg-teal-600 text-white border-teal-600 shadow-md" : "bg-white text-slate-700 border-slate-200 hover:border-teal-300"
            }`}
          >
            {tab.icon}
            {tab.label}
          </button>
        ))}
      </div>

      {/* ─── SECTION A: DISCOVER (ALL 6 PRACTICAL INTERACTIVE PLAYGROUNDS) ─ */}
      {section === "discover" && (
        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="bg-white rounded-3xl border border-teal-100 shadow-sm p-4 sm:p-6 space-y-5">
          <div className="flex flex-wrap gap-1.5">
            {(
              [
                { id: "colour", label: "1. Sort by Colour" },
                { id: "shape", label: "2. Sort by Shape" },
                { id: "size", label: "3. Sort by Size" },
                { id: "type", label: "4. Sort by Type" },
                { id: "read_graph", label: "5. Read Picture Graph" },
                { id: "build_graph", label: "6. Create Your Graph" },
              ] as const
            ).map((t) => (
              <button
                key={t.id}
                onClick={() => {
                  playClick();
                  setDiscoverTab(t.id);
                  setDiscoverExplored(true);
                  setReadGraphFeedback("");
                }}
                className={`px-3 py-1.5 rounded-full text-xs font-bold transition ${
                  discoverTab === t.id ? "bg-teal-600 text-white shadow" : "bg-teal-50 text-teal-800 hover:bg-teal-100"
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          {discoverTab === "colour" && (
            <DragDropSortingPlayground title="disc-colour" items={COLOUR_ITEMS} baskets={COLOUR_BASKETS} />
          )}

          {discoverTab === "shape" && (
            <DragDropSortingPlayground title="disc-shape" items={SHAPE_ITEMS} baskets={SHAPE_BASKETS} />
          )}

          {discoverTab === "size" && (
            <DragDropSortingPlayground title="disc-size" items={SIZE_ITEMS} baskets={SIZE_BASKETS} />
          )}

          {discoverTab === "type" && (
            <DragDropSortingPlayground title="disc-type" items={TYPE_ITEMS} baskets={TYPE_BASKETS} />
          )}

          {discoverTab === "read_graph" && (
            <div className="space-y-4">
              <InteractivePictureGraph title="Favourite Fruits Picture Graph" rows={FAVOURITE_FRUITS_DATA} />
              <div className="text-center space-y-2">
                <p className="font-extrabold text-sm text-slate-900">Which fruit has the MOST pictures?</p>
                <div className="flex justify-center gap-2.5">
                  {["Apple", "Banana", "Mango"].map((f) => (
                    <button
                      key={f}
                      onClick={() => {
                        if (f === "Mango") {
                          playSuccess();
                          setReadGraphFeedback("Yes! Mango has 5 pictures — the MOST!");
                          speakNursery("Yes! Mango has five pictures, which is the most!");
                        } else {
                          playError();
                          setReadGraphFeedback("Count each row — find the longest row!");
                        }
                      }}
                      className="px-5 py-2.5 rounded-xl bg-teal-100 hover:bg-teal-200 font-black text-sm"
                    >
                      {f}
                    </button>
                  ))}
                </div>
                {readGraphFeedback && <p className="font-bold text-sm text-teal-800">{readGraphFeedback}</p>}
              </div>
            </div>
          )}

          {discoverTab === "build_graph" && (
            <div className="space-y-5">
              <DragDropSortingPlayground
                title="disc-build-graph"
                items={GRAPH_SORT_ITEMS}
                baskets={GRAPH_SORT_BASKETS}
                onSortedChange={(map) => {
                  setLiveGraphCounts({
                    apple: (map.apple || []).length,
                    banana: (map.banana || []).length,
                    mango: (map.mango || []).length,
                  });
                }}
              />
              <InteractivePictureGraph
                title="Your Live Picture Graph (Updates Automatically!)"
                rows={[
                  { key: "apple", label: "Apple", kind: "red_apple", count: liveGraphCounts.apple },
                  { key: "banana", label: "Banana", kind: "yellow_banana", count: liveGraphCounts.banana },
                  { key: "mango", label: "Mango", kind: "orange_mango", count: liveGraphCounts.mango },
                ]}
              />
            </div>
          )}
        </motion.div>
      )}

      {/* ─── SECTION B: PLAY & LEARN (PRACTICAL DRAG & DROP + GRAPH) ────── */}
      {section === "play_learn" && (
        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="bg-white rounded-3xl border border-teal-100 shadow-sm p-4 sm:p-6 space-y-4">
          <div className="flex flex-wrap gap-2">
            {["1. Colour Sorting", "2. Shape Classification", "3. Big & Small", "4. Count & Compare", "5. Build Graph"].map((label, i) => (
              <button
                key={label}
                onClick={() => { playClick(); setPlIdx(i); setPlFeedback(""); }}
                className={`px-3 py-1.5 rounded-full text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 ${
                  plIdx === i ? "bg-teal-600 text-white shadow" : "bg-slate-100 text-slate-700"
                }`}
              >
                {plCompleted.has(i) && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-300" />}
                {label}
              </button>
            ))}
          </div>

          {plFeedback && <div className="text-center font-bold text-sm text-teal-900 bg-teal-50 py-2 px-4 rounded-xl">{plFeedback}</div>}

          {plIdx === 0 && (
            <DragDropSortingPlayground
              title="pl-colour"
              items={COLOUR_ITEMS.slice(0, 3)}
              baskets={COLOUR_BASKETS}
              onAllSorted={() => {
                setCorrectCount((c) => c + 1);
                setPlCompleted((p) => new Set(p).add(0));
              }}
            />
          )}

          {plIdx === 1 && (
            <DragDropSortingPlayground
              title="pl-shape"
              items={SHAPE_ITEMS}
              baskets={SHAPE_BASKETS}
              onAllSorted={() => {
                setCorrectCount((c) => c + 1);
                setPlCompleted((p) => new Set(p).add(1));
              }}
            />
          )}

          {plIdx === 2 && (
            <DragDropSortingPlayground
              title="pl-size"
              items={SIZE_ITEMS}
              baskets={SIZE_BASKETS}
              onAllSorted={() => {
                setCorrectCount((c) => c + 1);
                setPlCompleted((p) => new Set(p).add(2));
              }}
            />
          )}

          {plIdx === 3 && (
            <div className="space-y-4 text-center">
              <InteractivePictureGraph title="Compare Apples and Bananas" rows={FAVOURITE_FRUITS_DATA.slice(0, 2)} />
              <p className="font-extrabold text-base">Are there MORE Apples or MORE Bananas?</p>
              <div className="flex justify-center gap-3">
                {["More Apples (4)", "More Bananas (3)"].map((opt) => (
                  <button
                    key={opt}
                    onClick={() => {
                      if (opt.startsWith("More Apples")) {
                        playSuccess();
                        setCorrectCount((c) => c + 1);
                        setPlCompleted((p) => new Set(p).add(3));
                        setPlFeedback("Correct! 4 Apples is more than 3 Bananas!");
                      } else {
                        playError();
                        setIncorrectCount((c) => c + 1);
                        setPlFeedback("Count both rows: 4 Apples vs 3 Bananas!");
                      }
                    }}
                    className="px-5 py-3 rounded-2xl bg-teal-100 hover:bg-teal-200 font-black"
                  >
                    {opt}
                  </button>
                ))}
              </div>
            </div>
          )}

          {plIdx === 4 && (
            <div className="space-y-3 text-center">
              <p className="font-extrabold text-sm">Build the picture graph: set Apple = 3 and Mango = 4!</p>
              <InteractivePictureGraph
                title="Guided Picture Graph"
                rows={plGraph}
                editable
                onChangeCount={(key, delta) => {
                  playClick();
                  setPlGraph((prev) =>
                    prev.map((r) => (r.key === key ? { ...r, count: Math.max(0, Math.min(8, r.count + delta)) } : r))
                  );
                }}
              />
              <button
                onClick={() => {
                  const a = plGraph.find((r) => r.key === "apple")?.count ?? 0;
                  const m = plGraph.find((r) => r.key === "mango")?.count ?? 0;
                  if (a === 3 && m === 4) {
                    playSuccess();
                    setCorrectCount((c) => c + 1);
                    setPlCompleted((p) => new Set(p).add(4));
                    setPlFeedback("Picture Graph built accurately: Apple = 3, Mango = 4!");
                  } else {
                    playError();
                    setIncorrectCount((c) => c + 1);
                    setPlFeedback("Set Apple to 3 and Mango to 4!");
                  }
                }}
                className="px-6 py-2.5 rounded-2xl bg-teal-600 text-white font-extrabold shadow"
              >
                Check Graph
              </button>
            </div>
          )}
        </motion.div>
      )}

      {/* ─── SECTION C: PLAYTIME (10 DISTINCT VISUAL GAMES) ──────────────── */}
      {section === "playtime" && (
        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="bg-white rounded-3xl border border-teal-100 shadow-sm p-4 sm:p-6 space-y-4">
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
            {PLAYTIME_GAMES.map((g, i) => (
              <button
                key={g.id}
                onClick={() => { playClick(); setActiveGameIdx(i); }}
                className={`p-2 rounded-xl text-left text-xs font-bold border transition flex items-center gap-1.5 ${
                  i === activeGameIdx ? "bg-teal-600 text-white border-teal-600 shadow" : completedGames.has(g.id) ? "bg-emerald-50 text-emerald-800 border-emerald-300" : "bg-slate-50 text-slate-700 border-slate-200"
                }`}
              >
                {completedGames.has(g.id) && <CheckCircle2 className="w-3.5 h-3.5 shrink-0 text-emerald-500" />}
                <span className="truncate">{g.title}</span>
              </button>
            ))}
          </div>

          {!gameStarted ? (
            <div className="bg-amber-50 border-2 border-amber-200 rounded-3xl p-6 text-center space-y-4">
              <p className="text-xs font-black uppercase tracking-wider text-amber-700">How to Play</p>
              <h2 className="text-2xl font-black text-slate-900">{activeGame.title}</h2>
              <p className="text-base font-bold text-slate-800 max-w-xl mx-auto">{activeGame.objective}</p>
              <p className="text-sm font-medium text-slate-600 max-w-xl mx-auto">{activeGame.howTo}</p>
              <div className="flex items-center justify-center gap-3 pt-2">
                <button onClick={() => speakNursery(`${activeGame.objective} ${activeGame.howTo}`)} className="px-4 py-2.5 rounded-2xl bg-white border border-amber-300 text-amber-900 font-bold text-sm inline-flex items-center gap-1.5">
                  <Volume2 className="w-4 h-4" /> Hear Instructions
                </button>
                <button onClick={() => { playClick(); setGameStarted(true); }} className="px-7 py-3 rounded-2xl bg-teal-600 hover:bg-teal-700 text-white font-black text-base inline-flex items-center gap-2 shadow-md">
                  <Play className="w-4 h-4 fill-white" /> Start Game
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              {gameFeedback && <div className="text-center font-bold text-sm text-teal-900 bg-teal-50 py-2 px-4 rounded-xl">{gameFeedback}</div>}

              {activeGameIdx === 0 && (
                <DragDropSortingPlayground
                  title="g1-colour"
                  items={COLOUR_ITEMS.slice(0, 3)}
                  baskets={COLOUR_BASKETS}
                  onAllSorted={() => {
                    setCorrectCount((c) => c + 1);
                    markGameComplete(activeGame.id);
                  }}
                />
              )}

              {activeGameIdx === 1 && (
                <DragDropSortingPlayground
                  title="g2-shape"
                  items={SHAPE_ITEMS.slice(0, 3)}
                  baskets={SHAPE_BASKETS.slice(0, 3)}
                  onAllSorted={() => {
                    setCorrectCount((c) => c + 1);
                    markGameComplete(activeGame.id);
                  }}
                />
              )}

              {activeGameIdx === 2 && (
                <DragDropSortingPlayground
                  title="g3-market"
                  items={[
                    { id: "m1", label: "Apple", kind: "red_apple", targetBin: "Fruits" },
                    { id: "m2", label: "Broccoli", kind: "green_broccoli", targetBin: "Vegetables" },
                    { id: "m3", label: "Banana", kind: "yellow_banana", targetBin: "Fruits" },
                  ]}
                  baskets={TYPE_BASKETS.slice(0, 2)}
                  onAllSorted={() => {
                    setCorrectCount((c) => c + 1);
                    markGameComplete(activeGame.id);
                  }}
                />
              )}

              {activeGameIdx === 3 && (
                <DragDropSortingPlayground
                  title="g4-size"
                  items={SIZE_ITEMS}
                  baskets={SIZE_BASKETS}
                  onAllSorted={() => {
                    setCorrectCount((c) => c + 1);
                    markGameComplete(activeGame.id);
                  }}
                />
              )}

              {activeGameIdx === 4 && (
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 max-w-xl mx-auto">
                  {(
                    [
                      { label: "Apple", kind: "red_apple" as VisualKind },
                      { label: "Banana", kind: "yellow_banana" as VisualKind },
                      { label: "Blue Car", kind: "blue_car" as VisualKind },
                      { label: "Mango", kind: "orange_mango" as VisualKind },
                    ]
                  ).map((it) => (
                    <button
                      key={it.label}
                      onClick={() => {
                        if (it.label === "Blue Car") {
                          playSuccess();
                          setCorrectCount((c) => c + 1);
                          setGameFeedback("Correct! Blue Car is a vehicle, not a fruit!");
                          markGameComplete(activeGame.id);
                        } else {
                          playError();
                          setIncorrectCount((c) => c + 1);
                          setGameFeedback("That is a fruit — find the one that is NOT a fruit!");
                        }
                      }}
                      className="p-4 rounded-2xl bg-slate-50 hover:bg-rose-100 border-2 border-slate-200 flex flex-col items-center gap-2"
                    >
                      <VisualSortObject kind={it.kind} size="md" />
                      <span className="font-black text-sm">{it.label}</span>
                    </button>
                  ))}
                </div>
              )}

              {activeGameIdx === 5 && (
                <DragDropSortingPlayground
                  title="g6-animal"
                  items={[
                    { id: "a1", label: "Whale", kind: "blue_whale", targetBin: "Ocean" },
                    { id: "a2", label: "Frog", kind: "green_frog", targetBin: "Pond" },
                  ]}
                  baskets={[
                    { key: "Ocean", label: "Ocean", bgClass: "bg-sky-50", borderClass: "border-sky-400" },
                    { key: "Pond", label: "Pond", bgClass: "bg-emerald-50", borderClass: "border-emerald-400" },
                  ]}
                  onAllSorted={() => {
                    setCorrectCount((c) => c + 1);
                    markGameComplete(activeGame.id);
                  }}
                />
              )}

              {activeGameIdx === 8 && (
                <div className="text-center space-y-3">
                  <InteractivePictureGraph
                    title="Build: Apple = 4, Banana = 2"
                    rows={gGraph}
                    editable
                    onChangeCount={(key, delta) => {
                      playClick();
                      setGGraph((prev) =>
                        prev.map((r) => (r.key === key ? { ...r, count: Math.max(0, Math.min(8, r.count + delta)) } : r))
                      );
                    }}
                  />
                  <button
                    onClick={() => {
                      const a = gGraph.find((r) => r.key === "apple")?.count ?? 0;
                      const b = gGraph.find((r) => r.key === "banana")?.count ?? 0;
                      if (a === 4 && b === 2) {
                        playSuccess();
                        setCorrectCount((c) => c + 1);
                        setGameFeedback("Picture Graph complete: Apple = 4, Banana = 2!");
                        markGameComplete(activeGame.id);
                      } else {
                        playError();
                        setIncorrectCount((c) => c + 1);
                        setGameFeedback("Set Apple to 4 and Banana to 2!");
                      }
                    }}
                    className="px-6 py-2.5 rounded-2xl bg-teal-600 text-white font-extrabold shadow"
                  >
                    Check Graph
                  </button>
                </div>
              )}

              {(activeGameIdx === 6 || activeGameIdx === 7 || activeGameIdx === 9) && (() => {
                const map: Record<number, { opts: string[]; ans: string }> = {
                  6: { opts: ["3", "4", "5"], ans: "5" },
                  7: { opts: ["Apple", "Banana", "Mango"], ans: "Banana" },
                  9: { opts: ["Apple", "Banana", "Mango"], ans: "Mango" },
                };
                const cfg = map[activeGameIdx];
                return (
                  <div className="space-y-4">
                    <InteractivePictureGraph title="Favourite Fruits Picture Graph" rows={FAVOURITE_FRUITS_DATA} />
                    <div className="grid grid-cols-3 gap-3 max-w-md mx-auto">
                      {cfg.opts.map((opt) => (
                        <button
                          key={opt}
                          onClick={() => {
                            if (opt === cfg.ans) {
                              playSuccess();
                              setCorrectCount((c) => c + 1);
                              setGameFeedback(`Correct! ${opt}!`);
                              markGameComplete(activeGame.id);
                            } else {
                              playError();
                              setIncorrectCount((c) => c + 1);
                              setGameFeedback("Check the picture graph carefully!");
                            }
                          }}
                          className="py-4 rounded-2xl bg-slate-100 hover:bg-teal-100 font-black text-lg"
                        >
                          {opt}
                        </button>
                      ))}
                    </div>
                  </div>
                );
              })()}
            </div>
          )}
        </motion.div>
      )}

      {/* ─── SECTION D: MY STARS ─────────────────────────────────────────── */}
      {section === "my_stars" && (() => {
        const totalAtt = Math.max(1, correctCount + incorrectCount);
        const sessionAccuracy = correctCount > 0 ? Math.round((correctCount / totalAtt) * 100) : 0;
        const sessionStars = calculateChapterStars(sessionAccuracy, completedGames.size > 0, 0);
        return (
          <LkgMyStarsPanel
            chapterId={chapter.id}
            chapterTitle="Sorting, Grouping & Data Handling"
            badgeTitle="Data Explorer!"
            discoverExplored={discoverExplored}
            playLearnCompleted={plCompleted.size >= 3}
            gamesCompleted={completedGames.size}
            totalGames={PLAYTIME_GAMES.length}
            sessionAccuracy={sessionAccuracy}
            sessionStars={sessionStars}
            accentBgClass="bg-teal-600 hover:bg-teal-700"
            onReplay={() => { setSection("discover"); setDiscoverTab("colour"); }}
            onGoToPlaytime={() => setSection("playtime")}
            onNextChapter={onNextChapter}
          />
        );
      })()}
    </div>
  );
};
