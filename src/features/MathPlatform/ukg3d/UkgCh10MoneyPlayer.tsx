/**
 * UKG Mathematics — Chapter 10: Money Recognition (Authentic Indian Currency ₹)
 * Uses real local Indian coin & banknote photographs from /images/currency/india/
 * across Discover, Play & Learn, and all 10 Playtime games + My Stars persistence.
 */
import React, { useState, useEffect, useRef, useMemo, useCallback } from "react";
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
  ZoomIn,
  X,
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
type DiscoverTab = "coins" | "notes" | "compare" | "count" | "around";

interface CurrencyAsset {
  val: number;
  type: "coin" | "note";
  label: string;
  spoken: string;
  img: string;
  alt: string;
}

const COINS: CurrencyAsset[] = [
  { val: 1, type: "coin", label: "₹1", spoken: "One rupee coin", img: "/images/currency/india/coins/coin-1-front.png", alt: "Indian 1 Rupee Coin" },
  { val: 2, type: "coin", label: "₹2", spoken: "Two rupees coin", img: "/images/currency/india/coins/coin-2-front.jpg", alt: "Indian 2 Rupees Coin" },
  { val: 5, type: "coin", label: "₹5", spoken: "Five rupees coin", img: "/images/currency/india/coins/coin-5-front.jpg", alt: "Indian 5 Rupees Coin" },
  { val: 10, type: "coin", label: "₹10", spoken: "Ten rupees bi-metallic coin", img: "/images/currency/india/coins/coin-10-front.png", alt: "Indian 10 Rupees Coin" },
];

const NOTES: CurrencyAsset[] = [
  { val: 10, type: "note", label: "₹10", spoken: "Ten rupees note", img: "/images/currency/india/notes/note-10-front.jpg", alt: "Indian 10 Rupees Banknote" },
  { val: 20, type: "note", label: "₹20", spoken: "Twenty rupees note", img: "/images/currency/india/notes/note-20-front.jpg", alt: "Indian 20 Rupees Banknote" },
  { val: 50, type: "note", label: "₹50", spoken: "Fifty rupees note", img: "/images/currency/india/notes/note-50-front.jpg", alt: "Indian 50 Rupees Banknote" },
  { val: 100, type: "note", label: "₹100", spoken: "One hundred rupees note", img: "/images/currency/india/notes/note-100-front.png", alt: "Indian 100 Rupees Banknote" },
  { val: 200, type: "note", label: "₹200", spoken: "Two hundred rupees note", img: "/images/currency/india/notes/note-200-front.jpg", alt: "Indian 200 Rupees Banknote" },
  { val: 500, type: "note", label: "₹500", spoken: "Five hundred rupees note", img: "/images/currency/india/notes/note-500-front.jpg", alt: "Indian 500 Rupees Banknote" },
];

const WALLET_DENOMS: CurrencyAsset[] = [
  COINS[0], // ₹1 coin
  COINS[1], // ₹2 coin
  COINS[2], // ₹5 coin
  COINS[3], // ₹10 coin
  NOTES[1], // ₹20 note
];

/** Authentic Coin / Note Thumbnail preserving aspect ratio */
const RealCurrencyVisual: React.FC<{ asset: CurrencyAsset; size?: "sm" | "md" | "lg" }> = ({
  asset,
  size = "md",
}) => {
  if (asset.type === "coin") {
    const dim = size === "sm" ? "w-14 h-14" : size === "lg" ? "w-32 h-32" : "w-24 h-24";
    return (
      <img
        src={asset.img}
        alt={asset.alt}
        className={`${dim} rounded-full object-contain drop-shadow-md select-none bg-white/80 p-0.5`}
        loading="lazy"
      />
    );
  }
  const dim = size === "sm" ? "w-24 h-12" : size === "lg" ? "w-64 h-32" : "w-44 h-22";
  return (
    <img
      src={asset.img}
      alt={asset.alt}
      className={`${dim} rounded-md object-contain drop-shadow-md select-none`}
      loading="lazy"
    />
  );
};

const PLAYTIME_GAMES = [
  { id: "ukg10-g1-hunt", title: "1. Coin Treasure Hunt", objective: "Find and tap the genuine ₹10 coin!", howTo: "Inspect the four real Indian coins and tap the ₹10 coin!" },
  { id: "ukg10-g2-sort", title: "2. Money Sorting Factory", objective: "Sort 3 real Indian currency items into Coins or Notes!", howTo: "Look at the picture and tap Coin or Note!" },
  { id: "ukg10-g3-piggy", title: "3. Piggy Bank Challenge", objective: "Add real coins to save exactly ₹15 in the piggy bank!", howTo: "Tap the real coins to reach ₹15, then tap Save!" },
  { id: "ukg10-g4-memory", title: "4. Money Matching Memory", objective: "Match real ₹10, ₹50, and ₹100 notes to their names!", howTo: "Flip two cards at a time to find all 3 pairs!" },
  { id: "ukg10-g5-shop", title: "5. Shopping Basket", objective: "Buy an Ice Cream costing ₹12 using real Indian coins!", howTo: "Tap ₹10 and ₹2 coins to reach ₹12, then tap Pay!" },
  { id: "ukg10-g6-race", title: "6. Coin Counting Race", objective: "Count the displayed real coins (₹2 + ₹2 + ₹2 + ₹1)!", howTo: "Count all four coins and tap the total!" },
  { id: "ukg10-g7-train", title: "7. Money Train", objective: "Load ₹30 into the money train using real ₹20 and ₹10!", howTo: "Tap real currency to reach ₹30, then tap Pay!" },
  { id: "ukg10-g8-bigger", title: "8. Find the Bigger Amount", objective: "Which real currency group has MORE money: ₹50 or ₹20 + ₹10?", howTo: "Compare both real banknote groups and tap the bigger amount!" },
  { id: "ukg10-g9-cashier", title: "9. Cashier Helper", objective: "Pay exact ₹17 for a storybook using real coins!", howTo: "Tap ₹10, ₹5, and ₹2 to reach ₹17, then Pay!" },
  { id: "ukg10-g10-littleshop", title: "10. Little Shop Adventure", objective: "Buy a Toy Ball priced at ₹25 using real ₹20 and ₹5!", howTo: "Build ₹25 and tap Pay!" },
] as const;

export const UkgCh10MoneyPlayer: React.FC<Props> = ({
  chapter,
  onBack,
  onCompleteChapter,
  onNextChapter,
}) => {
  const [section, setSection] = useState<SectionId>("discover");

  // Discover state
  const [discoverTab, setDiscoverTab] = useState<DiscoverTab>("coins");
  const [discTotal, setDiscTotal] = useState(0);
  const [zoomAsset, setZoomAsset] = useState<CurrencyAsset | null>(null);
  const [discoverExplored, setDiscoverExplored] = useState(false);

  // Play & Learn state
  const [plIdx, setPlIdx] = useState(0);
  const [plCompleted, setPlCompleted] = useState<Set<number>>(() => new Set());
  const [plFeedback, setPlFeedback] = useState("");

  // Playtime state
  const [activeGameIdx, setActiveGameIdx] = useState(0);
  const [gameStarted, setGameStarted] = useState(false);
  const [completedGames, setCompletedGames] = useState<Set<string>>(
    () => new Set(getCompletedGameIdsForChapter(chapter.id))
  );
  const [gameFeedback, setGameFeedback] = useState("");
  const [sortStep, setSortStep] = useState(0);
  const [walletSum, setWalletSum] = useState(0);
  const [memFlipped, setMemFlipped] = useState<number[]>([]);
  const [memSolved, setMemSolved] = useState<number[]>([]);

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
      setSortStep(0);
      setWalletSum(0);
      setMemFlipped([]);
      setMemSolved([]);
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

  const MEMORY_CARDS = useMemo(
    () => [
      { id: 0, pair: 10, asset: NOTES[0] },
      { id: 1, pair: 50, text: "Fifty Rupees" },
      { id: 2, pair: 100, asset: NOTES[3] },
      { id: 3, pair: 10, text: "Ten Rupees" },
      { id: 4, pair: 100, text: "Hundred Rupees" },
      { id: 5, pair: 50, asset: NOTES[2] },
    ],
    []
  );

  const handleMemTap = (idx: number) => {
    const c = MEMORY_CARDS[idx];
    if (memSolved.includes(c.pair) || memFlipped.includes(idx) || memFlipped.length === 2) return;
    playClick();
    const next = [...memFlipped, idx];
    setMemFlipped(next);
    if (next.length === 2) {
      const a = MEMORY_CARDS[next[0]];
      const b = MEMORY_CARDS[next[1]];
      if (a.pair === b.pair) {
        playSuccess();
        setCorrectCount((x) => x + 1);
        const solvedNext = [...memSolved, a.pair];
        setMemSolved(solvedNext);
        setMemFlipped([]);
        if (solvedNext.length === 3) {
          setGameFeedback("All 3 real Indian banknote pairs matched!");
          markGameComplete(activeGame.id);
        }
      } else {
        playError();
        setIncorrectCount((x) => x + 1);
        setTimeout(() => setMemFlipped([]), 750);
      }
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-3 sm:px-6 py-4 pb-16">
      {/* Zoom / Inspect Modal */}
      {zoomAsset && (
        <div
          onClick={() => setZoomAsset(null)}
          className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-3xl p-6 max-w-md w-full text-center space-y-4 shadow-2xl relative"
          >
            <button
              onClick={() => setZoomAsset(null)}
              className="absolute top-3 right-3 p-2 rounded-full bg-slate-100 hover:bg-slate-200"
            >
              <X className="w-4 h-4" />
            </button>
            <div className="flex justify-center py-2">
              <RealCurrencyVisual asset={zoomAsset} size="lg" />
            </div>
            <h3 className="text-2xl font-black text-slate-900">{zoomAsset.label} — {zoomAsset.spoken}</h3>
            <button
              onClick={() => speakNursery(zoomAsset.spoken)}
              className="px-5 py-2 rounded-xl bg-yellow-500 text-slate-950 font-extrabold text-sm inline-flex items-center gap-1.5"
            >
              <Volume2 className="w-4 h-4" /> Hear Name
            </button>
          </div>
        </div>
      )}

      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <button
          onClick={() => { playClick(); onBack(); }}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white border border-yellow-300 text-yellow-900 font-semibold shadow-sm hover:bg-yellow-50"
        >
          <ArrowLeft className="w-4 h-4" /> Back to UKG
        </button>
        <div className="text-center">
          <p className="text-xs font-bold uppercase tracking-wider text-yellow-700">UKG Mathematics • Chapter 10</p>
          <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900">Money Recognition (Indian ₹)</h1>
        </div>
        <span className="px-3 py-1 rounded-full bg-yellow-100 text-yellow-900 text-xs font-bold">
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
              section === tab.id ? "bg-yellow-500 text-slate-950 border-yellow-500 shadow-md" : "bg-white text-slate-700 border-slate-200 hover:border-yellow-400"
            }`}
          >
            {tab.icon}
            {tab.label}
          </button>
        ))}
      </div>

      {/* ─── SECTION A: DISCOVER ─────────────────────────────────────────── */}
      {section === "discover" && (
        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="bg-white rounded-3xl border border-yellow-200 shadow-sm p-4 sm:p-6 space-y-5">
          <div className="flex flex-wrap gap-1.5">
            {(
              [
                { id: "coins", label: "1. Real Indian Coins" },
                { id: "notes", label: "2. Real Indian Notes" },
                { id: "compare", label: "3. More or Less" },
                { id: "count", label: "4. Count Money" },
                { id: "around", label: "5. Money Around Us" },
              ] as const
            ).map((t) => (
              <button
                key={t.id}
                onClick={() => { playClick(); setDiscoverTab(t.id); setDiscoverExplored(true); }}
                className={`px-3 py-1.5 rounded-full text-xs font-bold transition ${
                  discoverTab === t.id ? "bg-yellow-500 text-slate-950 shadow" : "bg-yellow-50 text-yellow-900 hover:bg-yellow-100"
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          {discoverTab === "coins" && (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 justify-items-center">
              {COINS.map((c) => (
                <div
                  key={c.val}
                  className="p-3 rounded-2xl bg-amber-50/70 border border-amber-200 flex flex-col items-center gap-2 w-full"
                >
                  <button
                    onClick={() => { playClick(); speakNursery(c.spoken); }}
                    className="hover:scale-105 transition"
                  >
                    <RealCurrencyVisual asset={c} size="md" />
                  </button>
                  <p className="font-black text-lg text-slate-900">{c.label}</p>
                  <button
                    onClick={() => { playClick(); setZoomAsset(c); }}
                    className="text-xs font-bold text-amber-800 inline-flex items-center gap-1 hover:underline"
                  >
                    <ZoomIn className="w-3.5 h-3.5" /> Inspect
                  </button>
                </div>
              ))}
            </div>
          )}

          {discoverTab === "notes" && (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {NOTES.map((n) => (
                <div
                  key={n.val}
                  className="p-3 rounded-2xl bg-slate-50 border border-slate-200 flex flex-col items-center gap-2"
                >
                  <button
                    onClick={() => { playClick(); speakNursery(n.spoken); }}
                    className="hover:scale-[1.03] transition"
                  >
                    <RealCurrencyVisual asset={n} size="md" />
                  </button>
                  <div className="flex items-center justify-between w-full px-1">
                    <span className="font-black text-base text-slate-900">{n.label} Note</span>
                    <button
                      onClick={() => { playClick(); setZoomAsset(n); }}
                      className="text-xs font-bold text-blue-700 inline-flex items-center gap-1 hover:underline"
                    >
                      <ZoomIn className="w-3.5 h-3.5" /> Zoom
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {discoverTab === "compare" && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-2xl mx-auto text-center">
              <div className="p-4 rounded-2xl bg-cyan-50 border-2 border-cyan-300 flex flex-col items-center gap-2">
                <RealCurrencyVisual asset={NOTES[2]} size="md" />
                <p className="text-2xl font-black text-cyan-950">₹50 — MORE Money</p>
              </div>
              <div className="p-4 rounded-2xl bg-amber-50 border-2 border-amber-300 flex flex-col items-center gap-2">
                <RealCurrencyVisual asset={NOTES[0]} size="md" />
                <p className="text-2xl font-black text-amber-950">₹10 — LESS Money</p>
              </div>
            </div>
          )}

          {discoverTab === "count" && (
            <div className="text-center space-y-4">
              <p className="text-3xl font-black text-slate-900">Running Total: ₹{discTotal}</p>
              <div className="flex flex-wrap justify-center gap-3">
                {WALLET_DENOMS.map((item) => (
                  <button
                    key={`${item.type}-${item.val}`}
                    onClick={() => {
                      playClick();
                      const next = discTotal + item.val;
                      setDiscTotal(next);
                      speakNursery(`Added ${item.spoken}. Total is ${next} rupees.`);
                    }}
                    className="p-2 rounded-2xl bg-yellow-50 hover:bg-yellow-100 border border-yellow-300 flex flex-col items-center gap-1"
                  >
                    <RealCurrencyVisual asset={item} size="sm" />
                    <span className="font-black text-xs text-slate-900">+{item.label}</span>
                  </button>
                ))}
              </div>
              <button onClick={() => setDiscTotal(0)} className="px-4 py-2 rounded-xl bg-slate-200 font-bold text-sm">
                Reset Total
              </button>
            </div>
          )}

          {discoverTab === "around" && (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {[
                { place: "Fruit Market", ex: "Fresh Apples — ₹20", asset: NOTES[1] },
                { place: "Bakery", ex: "Cupcake — ₹10", asset: NOTES[0] },
                { place: "Toy Shop", ex: "Football — ₹50", asset: NOTES[2] },
              ].map((s) => (
                <div key={s.place} className="p-4 rounded-2xl bg-yellow-50 border border-yellow-200 flex flex-col items-center text-center gap-2">
                  <RealCurrencyVisual asset={s.asset} size="sm" />
                  <p className="font-black text-slate-900">{s.place}</p>
                  <p className="text-sm font-medium text-slate-700">{s.ex}</p>
                </div>
              ))}
            </div>
          )}
        </motion.div>
      )}

      {/* ─── SECTION B: PLAY & LEARN ─────────────────────────────────────── */}
      {section === "play_learn" && (
        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="bg-white rounded-3xl border border-yellow-200 shadow-sm p-4 sm:p-6 space-y-4">
          <div className="flex flex-wrap gap-2">
            {["1. Coin Recognition", "2. Note Recognition", "3. Match Value", "4. Count Money", "5. Compare Amounts"].map((label, i) => (
              <button
                key={label}
                onClick={() => { playClick(); setPlIdx(i); setPlFeedback(""); }}
                className={`px-3 py-1.5 rounded-full text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 ${
                  plIdx === i ? "bg-yellow-500 text-slate-950 shadow" : "bg-slate-100 text-slate-700"
                }`}
              >
                {plCompleted.has(i) && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />}
                {label}
              </button>
            ))}
          </div>

          {plFeedback && <div className="text-center font-bold text-sm text-yellow-900 bg-yellow-50 py-2 px-4 rounded-xl">{plFeedback}</div>}

          {plIdx === 0 && (
            <div className="space-y-3 text-center">
              <p className="font-extrabold text-base">Tap the real Five Rupees (₹5) coin!</p>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 justify-items-center">
                {COINS.map((c) => (
                  <button
                    key={c.val}
                    onClick={() => {
                      if (c.val === 5) {
                        playSuccess();
                        setCorrectCount((x) => x + 1);
                        setPlCompleted((p) => new Set(p).add(0));
                        setPlFeedback("Correct! That is the ₹5 coin!");
                      } else {
                        playError();
                        setIncorrectCount((x) => x + 1);
                        setPlFeedback(`That is ${c.label}. Find ₹5!`);
                      }
                    }}
                    className="p-3 rounded-2xl bg-slate-50 hover:bg-yellow-100 border-2 border-slate-200 hover:border-yellow-400"
                  >
                    <RealCurrencyVisual asset={c} size="md" />
                  </button>
                ))}
              </div>
            </div>
          )}

          {plIdx === 1 && (
            <div className="space-y-3 text-center">
              <p className="font-extrabold text-base">Tap the real Fifty Rupees (₹50) banknote!</p>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 justify-items-center">
                {[NOTES[0], NOTES[2], NOTES[3]].map((n) => (
                  <button
                    key={n.val}
                    onClick={() => {
                      if (n.val === 50) {
                        playSuccess();
                        setCorrectCount((x) => x + 1);
                        setPlCompleted((p) => new Set(p).add(1));
                        setPlFeedback("Correct! That is the ₹50 banknote!");
                      } else {
                        playError();
                        setIncorrectCount((x) => x + 1);
                        setPlFeedback(`That is ${n.label}. Find ₹50!`);
                      }
                    }}
                    className="p-3 rounded-2xl bg-slate-50 hover:bg-yellow-100 border-2 border-slate-200 hover:border-yellow-400"
                  >
                    <RealCurrencyVisual asset={n} size="md" />
                  </button>
                ))}
              </div>
            </div>
          )}

          {plIdx === 2 && (
            <div className="space-y-3 text-center">
              <div className="flex justify-center"><RealCurrencyVisual asset={NOTES[3]} size="lg" /></div>
              <p className="font-extrabold text-base">What is the value of this Indian banknote?</p>
              <div className="grid grid-cols-3 gap-3 max-w-md mx-auto">
                {["₹10", "₹100", "₹200"].map((opt) => (
                  <button
                    key={opt}
                    onClick={() => {
                      if (opt === "₹100") {
                        playSuccess();
                        setCorrectCount((x) => x + 1);
                        setPlCompleted((p) => new Set(p).add(2));
                        setPlFeedback("Correct! One Hundred Rupees (₹100)!");
                      } else {
                        playError();
                        setIncorrectCount((x) => x + 1);
                      }
                    }}
                    className="py-3.5 rounded-2xl bg-yellow-100 hover:bg-yellow-200 font-black text-xl"
                  >
                    {opt}
                  </button>
                ))}
              </div>
            </div>
          )}

          {plIdx === 3 && (
            <div className="space-y-3 text-center">
              <div className="flex justify-center items-center gap-4">
                <RealCurrencyVisual asset={COINS[2]} size="md" />
                <span className="text-3xl font-black">+</span>
                <RealCurrencyVisual asset={COINS[1]} size="md" />
              </div>
              <p className="font-extrabold text-base">Count both coins: ₹5 + ₹2 = ?</p>
              <div className="grid grid-cols-3 gap-3 max-w-md mx-auto">
                {["₹6", "₹7", "₹8"].map((opt) => (
                  <button
                    key={opt}
                    onClick={() => {
                      if (opt === "₹7") {
                        playSuccess();
                        setCorrectCount((x) => x + 1);
                        setPlCompleted((p) => new Set(p).add(3));
                        setPlFeedback("Correct! ₹5 + ₹2 = ₹7!");
                      } else {
                        playError();
                        setIncorrectCount((x) => x + 1);
                      }
                    }}
                    className="py-3.5 rounded-2xl bg-yellow-100 hover:bg-yellow-200 font-black text-xl"
                  >
                    {opt}
                  </button>
                ))}
              </div>
            </div>
          )}

          {plIdx === 4 && (
            <div className="space-y-3 text-center">
              <p className="font-extrabold text-base">Which real banknote has MORE value?</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-lg mx-auto">
                {[NOTES[1], NOTES[0]].map((n) => (
                  <button
                    key={n.val}
                    onClick={() => {
                      if (n.val === 20) {
                        playSuccess();
                        setCorrectCount((x) => x + 1);
                        setPlCompleted((p) => new Set(p).add(4));
                        setPlFeedback("Correct! ₹20 is more than ₹10!");
                      } else {
                        playError();
                        setIncorrectCount((x) => x + 1);
                      }
                    }}
                    className="p-4 rounded-2xl bg-slate-50 hover:bg-yellow-100 border-2 border-slate-200 flex flex-col items-center gap-2"
                  >
                    <RealCurrencyVisual asset={n} size="md" />
                    <span className="font-black text-lg">{n.label}</span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </motion.div>
      )}

      {/* ─── SECTION C: PLAYTIME (10 DISTINCT GAMES WITH REAL CURRENCY) ──── */}
      {section === "playtime" && (
        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="bg-white rounded-3xl border border-yellow-200 shadow-sm p-4 sm:p-6 space-y-4">
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
            {PLAYTIME_GAMES.map((g, i) => (
              <button
                key={g.id}
                onClick={() => { playClick(); setActiveGameIdx(i); }}
                className={`p-2 rounded-xl text-left text-xs font-bold border transition flex items-center gap-1.5 ${
                  i === activeGameIdx ? "bg-yellow-500 text-slate-950 border-yellow-500 shadow" : completedGames.has(g.id) ? "bg-emerald-50 text-emerald-800 border-emerald-300" : "bg-slate-50 text-slate-700 border-slate-200"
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
                <button onClick={() => { playClick(); setGameStarted(true); }} className="px-7 py-3 rounded-2xl bg-yellow-500 hover:bg-yellow-600 text-slate-950 font-black text-base inline-flex items-center gap-2 shadow-md">
                  <Play className="w-4 h-4 fill-slate-950" /> Start Game
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-2 bg-amber-50 rounded-2xl p-3 border border-amber-200">
                <div>
                  <h2 className="font-extrabold text-slate-900 text-sm sm:text-base">{activeGame.title}</h2>
                  <p className="text-xs sm:text-sm font-semibold text-slate-700">{activeGame.objective}</p>
                </div>
                <button onClick={() => { setGameFeedback(""); setSortStep(0); setWalletSum(0); setMemFlipped([]); setMemSolved([]); }} className="px-3 py-1.5 rounded-xl bg-white border border-amber-300 text-amber-900 text-xs font-bold inline-flex items-center gap-1">
                  <RotateCcw className="w-3.5 h-3.5" /> Replay
                </button>
              </div>

              {gameFeedback && <div className="text-center font-bold text-sm text-yellow-900 bg-yellow-50 py-2 px-4 rounded-xl">{gameFeedback}</div>}

              {/* G1: Coin Treasure Hunt (Find real ₹10 coin) */}
              {activeGameIdx === 0 && (
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 justify-items-center">
                  {COINS.map((c) => (
                    <button
                      key={c.val}
                      onClick={() => {
                        if (c.val === 10) {
                          playSuccess();
                          setCorrectCount((x) => x + 1);
                          setGameFeedback("Treasure found! You tapped the real ₹10 coin!");
                          markGameComplete(activeGame.id);
                        } else {
                          playError();
                          setIncorrectCount((x) => x + 1);
                          setGameFeedback(`That is ${c.label}. Find the ₹10 coin!`);
                        }
                      }}
                      className="p-3 rounded-2xl bg-amber-50 hover:bg-amber-100 border-2 border-amber-200"
                    >
                      <RealCurrencyVisual asset={c} size="md" />
                    </button>
                  ))}
                </div>
              )}

              {/* G2: Money Sorting Factory (Coins vs Notes with real images) */}
              {activeGameIdx === 1 && (() => {
                const items: { asset: CurrencyAsset; ans: "Coin" | "Note" }[] = [
                  { asset: COINS[2], ans: "Coin" },
                  { asset: NOTES[1], ans: "Note" },
                  { asset: COINS[1], ans: "Coin" },
                ];
                const cur = items[Math.min(2, sortStep)];
                return (
                  <div className="text-center space-y-4">
                    <div className="flex justify-center"><RealCurrencyVisual asset={cur.asset} size="md" /></div>
                    <div className="grid grid-cols-2 gap-3 max-w-sm mx-auto">
                      {(["Coin", "Note"] as const).map((c) => (
                        <button
                          key={c}
                          onClick={() => {
                            if (c === cur.ans) {
                              playSuccess();
                              setCorrectCount((x) => x + 1);
                              if (sortStep + 1 >= 3) {
                                setGameFeedback("All 3 real currency items sorted!");
                                markGameComplete(activeGame.id);
                              } else {
                                setSortStep((s) => s + 1);
                              }
                            } else {
                              playError();
                              setIncorrectCount((x) => x + 1);
                            }
                          }}
                          className="py-4 rounded-2xl bg-yellow-400 hover:bg-yellow-500 font-black text-lg"
                        >
                          {c}
                        </button>
                      ))}
                    </div>
                  </div>
                );
              })()}

              {/* G4: Memory Match with real banknote images */}
              {activeGameIdx === 3 && (
                <div className="grid grid-cols-3 gap-3 max-w-lg mx-auto">
                  {MEMORY_CARDS.map((card, idx) => {
                    const shown = memFlipped.includes(idx) || memSolved.includes(card.pair);
                    return (
                      <button
                        key={card.id}
                        onClick={() => handleMemTap(idx)}
                        className={`h-24 p-2 rounded-2xl font-black text-xs sm:text-sm border-2 flex items-center justify-center ${
                          memSolved.includes(card.pair) ? "bg-emerald-100 border-emerald-400" : shown ? "bg-white border-yellow-400" : "bg-yellow-500 text-slate-950"
                        }`}
                      >
                        {shown ? (card.asset ? <RealCurrencyVisual asset={card.asset} size="sm" /> : card.text) : "?"}
                      </button>
                    );
                  })}
                </div>
              )}

              {/* Building-amount games with real currency buttons: G3 (₹15), G5 (₹12), G7 (₹30), G9 (₹17), G10 (₹25) */}
              {(activeGameIdx === 2 || activeGameIdx === 4 || activeGameIdx === 6 || activeGameIdx === 8 || activeGameIdx === 9) && (() => {
                const target = activeGameIdx === 2 ? 15 : activeGameIdx === 4 ? 12 : activeGameIdx === 6 ? 30 : activeGameIdx === 8 ? 17 : 25;
                return (
                  <div className="text-center space-y-4">
                    <p className="text-2xl font-black text-slate-900">Target: ₹{target} • Your Total: ₹{walletSum}</p>
                    <div className="flex flex-wrap justify-center gap-3">
                      {WALLET_DENOMS.map((item) => (
                        <button
                          key={`${item.type}-${item.val}`}
                          onClick={() => { playClick(); setWalletSum((s) => s + item.val); }}
                          className="p-2 rounded-2xl bg-yellow-50 hover:bg-yellow-100 border border-yellow-300 flex flex-col items-center gap-1"
                        >
                          <RealCurrencyVisual asset={item} size="sm" />
                          <span className="font-black text-xs">+{item.label}</span>
                        </button>
                      ))}
                    </div>
                    <div className="flex justify-center gap-3">
                      <button onClick={() => setWalletSum(0)} className="px-4 py-2.5 rounded-xl bg-slate-200 font-bold">Clear</button>
                      <button
                        onClick={() => {
                          if (walletSum === target) {
                            playSuccess();
                            setCorrectCount((c) => c + 1);
                            setGameFeedback(`Exact amount ₹${target} paid!`);
                            markGameComplete(activeGame.id);
                          } else {
                            playError();
                            setIncorrectCount((c) => c + 1);
                            setGameFeedback(`You have ₹${walletSum}. Target is ₹${target}!`);
                          }
                        }}
                        className="px-6 py-2.5 rounded-xl bg-emerald-600 text-white font-extrabold shadow"
                      >
                        Pay ₹{walletSum}
                      </button>
                    </div>
                  </div>
                );
              })()}

              {/* G6: Coin Counting Race (₹2 + ₹2 + ₹2 + ₹1 = ₹7) */}
              {activeGameIdx === 5 && (
                <div className="space-y-4 text-center">
                  <div className="flex flex-wrap justify-center gap-3">
                    <RealCurrencyVisual asset={COINS[1]} size="sm" />
                    <RealCurrencyVisual asset={COINS[1]} size="sm" />
                    <RealCurrencyVisual asset={COINS[1]} size="sm" />
                    <RealCurrencyVisual asset={COINS[0]} size="sm" />
                  </div>
                  <div className="grid grid-cols-3 gap-3 max-w-md mx-auto">
                    {["₹6", "₹7", "₹8"].map((opt) => (
                      <button
                        key={opt}
                        onClick={() => {
                          if (opt === "₹7") {
                            playSuccess();
                            setCorrectCount((c) => c + 1);
                            setGameFeedback("Correct! ₹2 + ₹2 + ₹2 + ₹1 = ₹7!");
                            markGameComplete(activeGame.id);
                          } else {
                            playError();
                            setIncorrectCount((c) => c + 1);
                          }
                        }}
                        className="py-4 rounded-2xl bg-yellow-100 hover:bg-yellow-200 font-black text-xl"
                      >
                        {opt}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* G8: Find Bigger Amount (₹50 vs ₹20 + ₹10) */}
              {activeGameIdx === 7 && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-2xl mx-auto">
                  <button
                    onClick={() => {
                      playSuccess();
                      setCorrectCount((c) => c + 1);
                      setGameFeedback("Correct! ₹50 is bigger than ₹30!");
                      markGameComplete(activeGame.id);
                    }}
                    className="p-4 rounded-2xl bg-cyan-50 hover:bg-cyan-100 border-2 border-cyan-300 flex flex-col items-center gap-2"
                  >
                    <RealCurrencyVisual asset={NOTES[2]} size="md" />
                    <span className="font-black text-lg">₹50 Note</span>
                  </button>
                  <button
                    onClick={() => {
                      playError();
                      setIncorrectCount((c) => c + 1);
                      setGameFeedback("₹20 + ₹10 = ₹30, which is less than ₹50!");
                    }}
                    className="p-4 rounded-2xl bg-amber-50 hover:bg-amber-100 border-2 border-amber-300 flex flex-col items-center gap-2"
                  >
                    <div className="flex gap-2">
                      <RealCurrencyVisual asset={NOTES[1]} size="sm" />
                      <RealCurrencyVisual asset={NOTES[0]} size="sm" />
                    </div>
                    <span className="font-black text-lg">₹20 + ₹10</span>
                  </button>
                </div>
              )}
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
            chapterTitle="Money Recognition"
            badgeTitle="Smart Shopper!"
            discoverExplored={discoverExplored}
            playLearnCompleted={plCompleted.size >= 3}
            gamesCompleted={completedGames.size}
            totalGames={PLAYTIME_GAMES.length}
            sessionAccuracy={sessionAccuracy}
            sessionStars={sessionStars}
            accentBgClass="bg-yellow-500 hover:bg-yellow-600 text-slate-950"
            onReplay={() => { setSection("discover"); setDiscoverTab("coins"); }}
            onGoToPlaytime={() => setSection("playtime")}
            onNextChapter={onNextChapter}
          />
        );
      })()}
    </div>
  );
};
