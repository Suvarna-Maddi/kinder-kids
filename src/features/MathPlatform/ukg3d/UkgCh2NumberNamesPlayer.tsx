/**
 * UKG Mathematics — Chapter 2: Number Names (1–100)
 * Number Name Learning Garden with 4 strictly separated sections:
 *   1. Discover — Meet 1–100 (10 decades), Listen & Read, Structure, Special Spellings (no scoring)
 *   2. Play & Learn — 5 guided number-name activities with hints & explanations
 *   3. Playtime — 10 distinct games with pre-game instruction gate & per-game persistence
 *   4. My Stars — Performance-based 0–5 star achievement dashboard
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
  Lightbulb,
  RotateCcw,
  Play,
} from "lucide-react";
import { playClick, playSuccess, playError, playPop } from "@/lib/sounds";
import { numberToWords } from "@/lib/numberWords";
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
type DiscoverTab = "meet" | "listen" | "structure" | "special";

/** Central, verified 1–100 number-name formatter (Title Case, consistent hyphenation) */
function getVerifiedNumberName(n: number): string {
  const raw = numberToWords(n).trim();
  return raw.charAt(0).toUpperCase() + raw.slice(1);
}

const DECADES = Array.from({ length: 10 }, (_, i) => ({
  index: i,
  start: i * 10 + 1,
  end: (i + 1) * 10,
  label: `${i * 10 + 1}–${(i + 1) * 10}`,
}));

const STRUCTURE_EXAMPLES = [
  { num: 21, tensWord: "Twenty", onesWord: "one" },
  { num: 32, tensWord: "Thirty", onesWord: "two" },
  { num: 45, tensWord: "Forty", onesWord: "five" },
  { num: 58, tensWord: "Fifty", onesWord: "eight" },
  { num: 76, tensWord: "Seventy", onesWord: "six" },
  { num: 99, tensWord: "Ninety", onesWord: "nine" },
];

const SPECIAL_PAIRS = [
  { a: 13, b: 30, tip: "13 ends with -teen (Thirteen). 30 ends with -ty (Thirty)." },
  { a: 14, b: 40, tip: "14 is Fourteen, but 40 is Forty (no letter 'u'!)." },
  { a: 15, b: 50, tip: "15 is Fifteen, and 50 is Fifty." },
  { a: 12, b: 20, tip: "12 is Twelve, and 20 is Twenty." },
  { a: 80, b: 90, tip: "80 is Eighty (one 't'), and 90 is Ninety." },
];

const PLAYTIME_GAMES = [
  { id: "ukg2-g1-match", title: "1. Number Name Matching", objective: "Match each number with its written number name.", howTo: "Tap a number on the left, then tap its matching name on the right!" },
  { id: "ukg2-g2-listen", title: "2. Listen and Pick", objective: "Listen to the spoken number name and pick the right number.", howTo: "Tap Hear Number, then tap the matching number card!" },
  { id: "ukg2-g3-balloon", title: "3. Word Balloon Pop", objective: "Pop the balloon showing the word Nineteen.", howTo: "Read the words on each balloon and tap Nineteen!" },
  { id: "ukg2-g4-puzzle", title: "4. Number Name Puzzle", objective: "Arrange the letters to spell FORTY (40).", howTo: "Tap the letters F, O, R, T, Y in the exact right order!" },
  { id: "ukg2-g5-train", title: "5. Number Name Train", objective: "Put the number-name carriages in ascending order.", howTo: "Tap Twenty-one, Twenty-two, Twenty-three, then Twenty-four!" },
  { id: "ukg2-g6-detective", title: "6. Spelling Detective", objective: "Find the correctly spelled name for 15.", howTo: "Check all three spellings carefully and tap the correct one!" },
  { id: "ukg2-g7-memory", title: "7. Memory Match", objective: "Flip cards to match numbers with their written names.", howTo: "Tap two cards to flip them and find all 3 matching pairs!" },
  { id: "ukg2-g8-missing", title: "8. Missing Letters Challenge", objective: "Fill in the missing letter to complete S _ V E N (7).", howTo: "Tap the letter that completes the word SEVEN!" },
  { id: "ukg2-g9-treasure", title: "9. Number Name Treasure Hunt", objective: "Find the hidden garden card that says Seventy-two.", howTo: "Explore the four garden spots and tap Seventy-two!" },
  { id: "ukg2-g10-quiz", title: "10. Number Name Quiz Adventure", objective: "Answer 3 quick listening, matching and spelling questions.", howTo: "Solve all 3 steps to finish your Number Name adventure!" },
] as const;

export const UkgCh2NumberNamesPlayer: React.FC<Props> = ({
  chapter,
  onBack,
  onCompleteChapter,
  onNextChapter,
}) => {
  const [section, setSection] = useState<SectionId>("discover");

  // Discover state
  const [discoverTab, setDiscoverTab] = useState<DiscoverTab>("meet");
  const [decadeIdx, setDecadeIdx] = useState(2); // 21–30
  const [selectedNum, setSelectedNum] = useState(25);
  const [isHighlightingWord, setIsHighlightingWord] = useState(false);
  const [discoverExplored, setDiscoverExplored] = useState(false);

  // Play & Learn state (5 guided activities)
  const [plIdx, setPlIdx] = useState(0);
  const [plCompleted, setPlCompleted] = useState<Set<number>>(() => new Set());
  const [plFeedback, setPlFeedback] = useState("");
  const [plShowHint, setPlShowHint] = useState(false);
  const [plOrderPicked, setPlOrderPicked] = useState<number[]>([]);

  // Playtime state (10 games, hydrated from persisted progress)
  const [activeGameIdx, setActiveGameIdx] = useState(0);
  const [gameStarted, setGameStarted] = useState(false);
  const [completedGames, setCompletedGames] = useState<Set<string>>(
    () => new Set(getCompletedGameIdsForChapter(chapter.id))
  );
  const [gameFeedback, setGameFeedback] = useState("");

  // Per-game interactive state
  const [matchLeft, setMatchLeft] = useState<number | null>(null);
  const [matchedPairs, setMatchedPairs] = useState<number[]>([]);
  const [puzzleBuilt, setPuzzleBuilt] = useState<string[]>([]);
  const [trainPicked, setTrainPicked] = useState<number[]>([]);
  const [memFlipped, setMemFlipped] = useState<number[]>([]);
  const [memSolved, setMemSolved] = useState<number[]>([]);
  const [quizStep, setQuizStep] = useState(0);

  // Metrics
  const [correctCount, setCorrectCount] = useState(0);
  const [incorrectCount, setIncorrectCount] = useState(0);
  const [hintsUsed, setHintsUsed] = useState(0);
  const savedChapterRef = useRef(false);

  const activeDecade = DECADES[decadeIdx];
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
      setMatchLeft(null);
      setMatchedPairs([]);
      setPuzzleBuilt([]);
      setTrainPicked([]);
      setMemFlipped([]);
      setMemSolved([]);
      setQuizStep(0);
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

  const speakSelectedNumber = (n: number) => {
    setIsHighlightingWord(true);
    speakNursery(`${n}. ${getVerifiedNumberName(n)}.`);
    setTimeout(() => setIsHighlightingWord(false), 1400);
  };

  // Play & Learn definitions
  const PL_ACTIVITIES = useMemo(
    () => [
      {
        title: "1. Match Number & Name",
        prompt: "Which written name matches 25?",
        hint: "25 has 2 tens (Twenty) and 5 ones (five) — Twenty-five!",
        options: ["Twenty-five", "Twenty-three", "Twenty-seven"],
        answer: "Twenty-five",
      },
      {
        title: "2. Listen & Choose",
        prompt: "Listen carefully! Tap the number you hear (Forty-two).",
        voice: "Forty-two.",
        hint: "Forty means 4 tens, two means 2 ones: 42!",
        options: ["24", "42", "40"],
        answer: "42",
      },
      {
        title: "3. Complete the Name",
        prompt: "Complete the missing letter for 25: T W E N T Y - __ I V E",
        hint: "Five starts with the letter F!",
        options: ["F", "S", "N"],
        answer: "F",
      },
      {
        title: "4. Arrange Number Names",
        prompt: "Tap the number names in ascending order (21 to 24)!",
        hint: "Start with Twenty-one, then Twenty-two, Twenty-three, Twenty-four.",
        orderNums: [23, 21, 24, 22],
        sortedNums: [21, 22, 23, 24],
      },
      {
        title: "5. Find Correct Spelling",
        prompt: "Which is the CORRECT spelling for 40?",
        hint: "Remember: Forty does NOT have the letter 'u'!",
        options: ["Fourty", "Forty", "Fortie"],
        answer: "Forty",
      },
    ],
    []
  );
  const activePl = PL_ACTIVITIES[plIdx];

  // Memory Match deck (Game 7)
  const MEMORY_CARDS = useMemo(
    () => [
      { id: 0, pair: 48, label: "48" },
      { id: 1, pair: 13, label: "Thirteen" },
      { id: 2, pair: 90, label: "90" },
      { id: 3, pair: 48, label: "Forty-eight" },
      { id: 4, pair: 90, label: "Ninety" },
      { id: 5, pair: 13, label: "13" },
    ],
    []
  );

  const handleMemoryTap = (cardIdx: number) => {
    if (memSolved.includes(MEMORY_CARDS[cardIdx].pair) || memFlipped.includes(cardIdx) || memFlipped.length === 2) {
      return;
    }
    playClick();
    const next = [...memFlipped, cardIdx];
    setMemFlipped(next);
    if (next.length === 2) {
      const a = MEMORY_CARDS[next[0]];
      const b = MEMORY_CARDS[next[1]];
      if (a.pair === b.pair) {
        playSuccess();
        setCorrectCount((c) => c + 1);
        const solvedNext = [...memSolved, a.pair];
        setMemSolved(solvedNext);
        setMemFlipped([]);
        setGameFeedback(`Matched ${a.pair} with ${getVerifiedNumberName(a.pair)}!`);
        if (solvedNext.length === 3) {
          speakNursery("Wonderful! You matched all three number name pairs!");
          markGameComplete(activeGame.id);
        }
      } else {
        playError();
        setIncorrectCount((c) => c + 1);
        setGameFeedback("Not a match — try flipping again!");
        setTimeout(() => setMemFlipped([]), 800);
      }
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-3 sm:px-6 py-4 pb-16">
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <button
          onClick={() => {
            playClick();
            onBack();
          }}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white border border-blue-200 text-blue-800 font-semibold shadow-sm hover:bg-blue-50"
        >
          <ArrowLeft className="w-4 h-4" /> Back to UKG
        </button>

        <div className="text-center">
          <p className="text-xs font-bold uppercase tracking-wider text-blue-600">
            UKG Mathematics • Chapter 2
          </p>
          <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900">
            Number Names (1–100)
          </h1>
        </div>

        <span className="px-3 py-1 rounded-full bg-blue-100 text-blue-800 text-xs font-bold">
          {completedGames.size}/10 Games Completed
        </span>
      </div>

      {/* 4-Section Navigation */}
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
            onClick={() => {
              playClick();
              setSection(tab.id);
            }}
            className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-2xl font-bold text-sm transition border-2 ${
              section === tab.id
                ? "bg-blue-600 text-white border-blue-600 shadow-md"
                : "bg-white text-slate-700 border-slate-200 hover:border-blue-300"
            }`}
          >
            {tab.icon}
            {tab.label}
          </button>
        ))}
      </div>

      {/* ─── SECTION A: DISCOVER ─────────────────────────────────────────── */}
      {section === "discover" && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-3xl border border-blue-100 shadow-sm p-4 sm:p-6 space-y-5"
        >
          <div className="flex flex-wrap gap-2">
            {(
              [
                { id: "meet", label: "1. Meet Number Names" },
                { id: "listen", label: "2. Listen & Read" },
                { id: "structure", label: "3. Name Structure" },
                { id: "special", label: "4. Special Spellings" },
              ] as const
            ).map((t) => (
              <button
                key={t.id}
                onClick={() => {
                  playClick();
                  setDiscoverTab(t.id);
                  setDiscoverExplored(true);
                }}
                className={`px-3.5 py-1.5 rounded-full text-xs sm:text-sm font-bold transition ${
                  discoverTab === t.id
                    ? "bg-blue-600 text-white shadow"
                    : "bg-blue-50 text-blue-800 hover:bg-blue-100"
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          {(discoverTab === "meet" || discoverTab === "listen") && (
            <>
              {/* 10 Decade Selector */}
              <div className="flex flex-wrap gap-1.5">
                {DECADES.map((d) => (
                  <button
                    key={d.label}
                    onClick={() => {
                      playClick();
                      setDecadeIdx(d.index);
                      setSelectedNum(d.start);
                      setDiscoverExplored(true);
                      speakNursery(`Number names ${d.start}–${d.end}.`);
                    }}
                    className={`px-2.5 py-1 rounded-xl text-xs font-extrabold transition ${
                      decadeIdx === d.index
                        ? "bg-amber-500 text-white shadow"
                        : "bg-slate-100 text-slate-700 hover:bg-amber-100"
                    }`}
                  >
                    {d.label}
                  </button>
                ))}
              </div>

              {/* Large Clean Number Display Board */}
              <div className="bg-gradient-to-br from-blue-50 via-sky-50 to-emerald-50 rounded-3xl border-2 border-blue-200 p-6 sm:p-8 text-center space-y-3">
                <p className="text-6xl sm:text-7xl font-black text-blue-900 tracking-tight">
                  {selectedNum}
                </p>
                <p
                  className={`text-3xl sm:text-4xl font-black inline-block px-5 py-2 rounded-2xl transition ${
                    isHighlightingWord
                      ? "bg-amber-300 text-slate-950 scale-105 shadow"
                      : "bg-white text-blue-800 border border-blue-200"
                  }`}
                >
                  {getVerifiedNumberName(selectedNum)}
                </p>
                <div className="pt-2">
                  <button
                    onClick={() => {
                      playClick();
                      speakSelectedNumber(selectedNum);
                    }}
                    className="px-6 py-2.5 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white font-extrabold text-sm inline-flex items-center gap-2 shadow"
                  >
                    <Volume2 className="w-4 h-4" /> Listen &amp; Read Aloud
                  </button>
                </div>
              </div>

              {/* 10 Number Buttons in Active Decade */}
              <div className="grid grid-cols-5 sm:grid-cols-10 gap-2">
                {Array.from({ length: 10 }, (_, i) => activeDecade.start + i).map((n) => (
                  <button
                    key={n}
                    onClick={() => {
                      playClick();
                      setSelectedNum(n);
                      setDiscoverExplored(true);
                      speakSelectedNumber(n);
                    }}
                    className={`py-2.5 rounded-xl font-black text-base transition border-2 ${
                      selectedNum === n
                        ? "bg-blue-600 text-white border-blue-600 shadow scale-105"
                        : "bg-white text-slate-800 border-slate-200 hover:border-blue-400"
                    }`}
                  >
                    {n}
                  </button>
                ))}
              </div>
            </>
          )}

          {discoverTab === "structure" && (
            <div className="space-y-3">
              <p className="text-sm font-bold text-slate-700">
                Two-digit number names combine the <span className="text-blue-700">Tens name</span> and the <span className="text-amber-700">Ones name</span> with a hyphen!
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {STRUCTURE_EXAMPLES.map((ex) => (
                  <button
                    key={ex.num}
                    onClick={() => {
                      playClick();
                      speakNursery(`${ex.num} is ${ex.tensWord} ${ex.onesWord}, ${getVerifiedNumberName(ex.num)}.`);
                    }}
                    className="p-4 rounded-2xl bg-blue-50/70 hover:bg-blue-100 border border-blue-200 text-left flex items-center justify-between"
                  >
                    <div>
                      <p className="text-2xl font-black text-slate-900">
                        {ex.num} = <span className="text-blue-700">{ex.tensWord}</span>-<span className="text-amber-700">{ex.onesWord}</span>
                      </p>
                    </div>
                    <Volume2 className="w-5 h-5 text-blue-600 shrink-0" />
                  </button>
                ))}
              </div>
            </div>
          )}

          {discoverTab === "special" && (
            <div className="space-y-3">
              <p className="text-sm font-bold text-slate-700">
                Tap any card to hear and compare commonly confused number names!
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {SPECIAL_PAIRS.map((p) => (
                  <button
                    key={p.a}
                    onClick={() => {
                      playClick();
                      speakNursery(`${p.a}, ${getVerifiedNumberName(p.a)}. ${p.b}, ${getVerifiedNumberName(p.b)}. ${p.tip}`);
                    }}
                    className="p-4 rounded-2xl bg-amber-50 hover:bg-amber-100 border border-amber-200 text-left space-y-1"
                  >
                    <p className="text-xl font-black text-slate-900">
                      {p.a} ({getVerifiedNumberName(p.a)}) vs {p.b} ({getVerifiedNumberName(p.b)})
                    </p>
                    <p className="text-xs font-semibold text-amber-900">{p.tip}</p>
                  </button>
                ))}
              </div>
            </div>
          )}
        </motion.div>
      )}

      {/* ─── SECTION B: PLAY & LEARN ─────────────────────────────────────── */}
      {section === "play_learn" && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-3xl border border-blue-100 shadow-sm p-4 sm:p-6 space-y-4"
        >
          <div className="flex flex-wrap gap-2">
            {PL_ACTIVITIES.map((a, i) => (
              <button
                key={a.title}
                onClick={() => {
                  playClick();
                  setPlIdx(i);
                  setPlFeedback("");
                  setPlShowHint(false);
                  setPlOrderPicked([]);
                  speakNursery(a.voice || a.prompt);
                }}
                className={`px-3 py-1.5 rounded-full text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 ${
                  plIdx === i ? "bg-blue-600 text-white shadow" : "bg-slate-100 text-slate-700 hover:bg-blue-50"
                }`}
              >
                {plCompleted.has(i) && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-300" />}
                {a.title}
              </button>
            ))}
          </div>

          <div className="flex items-center justify-between gap-3 bg-indigo-50 rounded-2xl p-4 border border-indigo-100">
            <div>
              <p className="font-extrabold text-slate-900 text-base">{activePl.prompt}</p>
              {plShowHint && <p className="text-xs sm:text-sm text-indigo-700 mt-1 font-semibold">Hint: {activePl.hint}</p>}
            </div>
            <div className="flex gap-2 shrink-0">
              <button
                onClick={() => {
                  playClick();
                  setPlShowHint(true);
                  setHintsUsed((h) => h + 1);
                  speakNursery(activePl.hint);
                }}
                className="p-2 rounded-full bg-amber-100 text-amber-800 hover:bg-amber-200"
              >
                <Lightbulb className="w-4 h-4" />
              </button>
              <button
                onClick={() => speakNursery(activePl.voice || activePl.prompt)}
                className="p-2 rounded-full bg-white text-indigo-700 border border-indigo-200"
              >
                <Volume2 className="w-4 h-4" />
              </button>
            </div>
          </div>

          {plFeedback && (
            <div className="text-center font-bold text-sm sm:text-base text-blue-800 bg-blue-50 py-2.5 px-4 rounded-xl">
              {plFeedback}
            </div>
          )}

          {plIdx === 3 && activePl.orderNums && activePl.sortedNums ? (
            <div className="space-y-3">
              <div className="flex flex-wrap justify-center gap-2">
                {plOrderPicked.map((n) => (
                  <span key={n} className="px-4 py-2 rounded-xl bg-blue-600 text-white font-black text-sm">
                    {getVerifiedNumberName(n)}
                  </span>
                ))}
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {activePl.orderNums.map((n) => (
                  <button
                    key={n}
                    disabled={plOrderPicked.includes(n)}
                    onClick={() => {
                      const expected = activePl.sortedNums![plOrderPicked.length];
                      if (n === expected) {
                        playSuccess();
                        setCorrectCount((c) => c + 1);
                        const next = [...plOrderPicked, n];
                        setPlOrderPicked(next);
                        if (next.length === activePl.sortedNums!.length) {
                          setPlCompleted((p) => new Set(p).add(3));
                          setPlFeedback("Perfect order: Twenty-one, Twenty-two, Twenty-three, Twenty-four!");
                          speakNursery("Perfect order!");
                        }
                      } else {
                        playError();
                        setIncorrectCount((c) => c + 1);
                        setPlFeedback(`Pick ${getVerifiedNumberName(expected)} next!`);
                      }
                    }}
                    className="py-3.5 px-3 rounded-2xl bg-slate-100 hover:bg-blue-100 font-black text-base text-slate-900 disabled:opacity-40"
                  >
                    {getVerifiedNumberName(n)}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {(activePl.options || []).map((opt) => (
                <button
                  key={opt}
                  onClick={() => {
                    if (opt === activePl.answer) {
                      playSuccess();
                      setCorrectCount((c) => c + 1);
                      setPlCompleted((p) => new Set(p).add(plIdx));
                      setPlFeedback(`Correct! ${opt} is right!`);
                      speakNursery(`Correct! ${opt}!`);
                    } else {
                      playError();
                      setIncorrectCount((c) => c + 1);
                      setPlFeedback("Good try! Tap the hint bulb for a clue.");
                    }
                  }}
                  className="py-4 px-4 rounded-2xl bg-slate-100 hover:bg-blue-100 font-black text-xl text-slate-900 border-2 border-slate-200 hover:border-blue-400"
                >
                  {opt}
                </button>
              ))}
            </div>
          )}
        </motion.div>
      )}

      {/* ─── SECTION C: PLAYTIME (10 DISTINCT GAMES) ─────────────────────── */}
      {section === "playtime" && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-3xl border border-blue-100 shadow-sm p-4 sm:p-6 space-y-4"
        >
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
            {PLAYTIME_GAMES.map((g, i) => (
              <button
                key={g.id}
                onClick={() => {
                  playClick();
                  setActiveGameIdx(i);
                }}
                className={`p-2 rounded-xl text-left text-xs font-bold border transition flex items-center gap-1.5 ${
                  i === activeGameIdx
                    ? "bg-blue-600 text-white border-blue-600 shadow"
                    : completedGames.has(g.id)
                    ? "bg-emerald-50 text-emerald-800 border-emerald-300"
                    : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-blue-50"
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
                <button
                  onClick={() => speakNursery(`${activeGame.objective} ${activeGame.howTo}`)}
                  className="px-4 py-2.5 rounded-2xl bg-white border border-amber-300 text-amber-900 font-bold text-sm inline-flex items-center gap-1.5"
                >
                  <Volume2 className="w-4 h-4" /> Hear Instructions
                </button>
                <button
                  onClick={() => {
                    playClick();
                    setGameStarted(true);
                    if (activeGameIdx === 1) speakNursery("Sixty-four.");
                    else speakNursery(activeGame.objective);
                  }}
                  className="px-7 py-3 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white font-black text-base inline-flex items-center gap-2 shadow-md"
                >
                  <Play className="w-4 h-4 fill-white" /> Start Game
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
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    onClick={() => speakNursery(activeGameIdx === 1 ? "Sixty-four." : activeGame.objective)}
                    className="p-2 rounded-xl bg-white border border-amber-300 text-amber-900"
                  >
                    <Volume2 className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => {
                      playClick();
                      setGameFeedback("");
                      setMatchLeft(null);
                      setMatchedPairs([]);
                      setPuzzleBuilt([]);
                      setTrainPicked([]);
                      setMemFlipped([]);
                      setMemSolved([]);
                      setQuizStep(0);
                    }}
                    className="px-3 py-1.5 rounded-xl bg-white border border-amber-300 text-amber-900 text-xs font-bold inline-flex items-center gap-1"
                  >
                    <RotateCcw className="w-3.5 h-3.5" /> Replay
                  </button>
                </div>
              </div>

              {gameFeedback && (
                <div className="text-center font-bold text-sm sm:text-base text-blue-800 bg-blue-50 py-2.5 px-4 rounded-xl">
                  {gameFeedback}
                </div>
              )}

              {/* Game 1: Pair Matching */}
              {activeGameIdx === 0 && (
                <div className="grid grid-cols-2 gap-4 max-w-lg mx-auto">
                  <div className="space-y-2.5">
                    {[35, 12, 80].map((n) => (
                      <button
                        key={n}
                        disabled={matchedPairs.includes(n)}
                        onClick={() => {
                          playClick();
                          setMatchLeft(n);
                        }}
                        className={`w-full py-3.5 rounded-2xl font-black text-2xl border-2 transition ${
                          matchedPairs.includes(n)
                            ? "bg-emerald-100 text-emerald-700 border-emerald-300 opacity-60"
                            : matchLeft === n
                            ? "bg-blue-600 text-white border-blue-600"
                            : "bg-slate-100 text-slate-900 border-slate-200"
                        }`}
                      >
                        {n}
                      </button>
                    ))}
                  </div>
                  <div className="space-y-2.5">
                    {[12, 80, 35].map((n) => (
                      <button
                        key={n}
                        disabled={matchedPairs.includes(n)}
                        onClick={() => {
                          if (matchLeft === null) return;
                          if (matchLeft === n) {
                            playSuccess();
                            setCorrectCount((c) => c + 1);
                            const next = [...matchedPairs, n];
                            setMatchedPairs(next);
                            setMatchLeft(null);
                            setGameFeedback(`Matched ${n} ↔ ${getVerifiedNumberName(n)}!`);
                            if (next.length === 3) {
                              speakNursery("All three pairs matched!");
                              markGameComplete(activeGame.id);
                            }
                          } else {
                            playError();
                            setIncorrectCount((c) => c + 1);
                            setGameFeedback("Not a match — check the number again!");
                          }
                        }}
                        className={`w-full py-3.5 rounded-2xl font-black text-lg border-2 transition ${
                          matchedPairs.includes(n)
                            ? "bg-emerald-100 text-emerald-700 border-emerald-300 opacity-60"
                            : "bg-amber-50 hover:bg-amber-100 text-slate-900 border-amber-200"
                        }`}
                      >
                        {getVerifiedNumberName(n)}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Game 2: Listen and Pick (64) */}
              {activeGameIdx === 1 && (
                <div className="space-y-3 text-center">
                  <button
                    onClick={() => speakNursery("Sixty-four.")}
                    className="px-5 py-2.5 rounded-2xl bg-blue-600 text-white font-bold text-sm inline-flex items-center gap-2"
                  >
                    <Volume2 className="w-4 h-4" /> Hear Spoken Number
                  </button>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                    {[46, 64, 60, 74].map((n) => (
                      <button
                        key={n}
                        onClick={() => {
                          if (n === 64) {
                            playSuccess();
                            setCorrectCount((c) => c + 1);
                            setGameFeedback("Correct! You picked 64 (Sixty-four)!");
                            markGameComplete(activeGame.id);
                          } else {
                            playError();
                            setIncorrectCount((c) => c + 1);
                            setGameFeedback(`That is ${n}. Listen again for Sixty-four!`);
                          }
                        }}
                        className="py-4 rounded-2xl bg-slate-100 hover:bg-blue-100 font-black text-2xl text-slate-900"
                      >
                        {n}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Game 3: Word Balloon Pop (Nineteen) */}
              {activeGameIdx === 2 && (
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {["Ninety", "Nineteen", "Nine", "Ninety-one"].map((w) => (
                    <button
                      key={w}
                      onClick={() => {
                        if (w === "Nineteen") {
                          playSuccess();
                          setCorrectCount((c) => c + 1);
                          setGameFeedback("Popped Nineteen (19)!");
                          markGameComplete(activeGame.id);
                        } else {
                          playError();
                          setIncorrectCount((c) => c + 1);
                          setGameFeedback(`That balloon says ${w}. Find Nineteen!`);
                        }
                      }}
                      className="py-5 rounded-full bg-rose-500 hover:bg-rose-600 text-white font-black text-lg shadow"
                    >
                      {w}
                    </button>
                  ))}
                </div>
              )}

              {/* Game 4: Number Name Puzzle (FORTY) */}
              {activeGameIdx === 3 && (
                <div className="space-y-3 text-center">
                  <div className="flex justify-center gap-2">
                    {["F", "O", "R", "T", "Y"].map((_, idx) => (
                      <span
                        key={idx}
                        className="w-12 h-12 rounded-xl bg-blue-50 border-2 border-blue-300 flex items-center justify-center font-black text-2xl text-blue-900"
                      >
                        {puzzleBuilt[idx] || "_"}
                      </span>
                    ))}
                  </div>
                  <div className="flex justify-center gap-2.5 flex-wrap">
                    {["R", "F", "T", "O", "Y"].map((ch) => (
                      <button
                        key={ch}
                        disabled={puzzleBuilt.includes(ch)}
                        onClick={() => {
                          const target = ["F", "O", "R", "T", "Y"][puzzleBuilt.length];
                          if (ch === target) {
                            playSuccess();
                            setCorrectCount((c) => c + 1);
                            const next = [...puzzleBuilt, ch];
                            setPuzzleBuilt(next);
                            if (next.length === 5) {
                              setGameFeedback("Spelled FORTY (40) perfectly!");
                              markGameComplete(activeGame.id);
                            }
                          } else {
                            playError();
                            setIncorrectCount((c) => c + 1);
                            setGameFeedback(`Next letter is ${target}!`);
                          }
                        }}
                        className="w-14 h-14 rounded-2xl bg-amber-400 hover:bg-amber-500 text-slate-950 font-black text-2xl shadow disabled:opacity-35"
                      >
                        {ch}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Game 5: Number Name Train (21–24) */}
              {activeGameIdx === 4 && (
                <div className="space-y-3">
                  <div className="flex flex-wrap justify-center gap-2">
                    {trainPicked.map((n) => (
                      <span key={n} className="px-4 py-2 rounded-xl bg-sky-600 text-white font-black text-sm">
                        {getVerifiedNumberName(n)}
                      </span>
                    ))}
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                    {[23, 21, 24, 22].map((n) => (
                      <button
                        key={n}
                        disabled={trainPicked.includes(n)}
                        onClick={() => {
                          const expected = [21, 22, 23, 24][trainPicked.length];
                          if (n === expected) {
                            playSuccess();
                            setCorrectCount((c) => c + 1);
                            const next = [...trainPicked, n];
                            setTrainPicked(next);
                            if (next.length === 4) {
                              setGameFeedback("Train ready: Twenty-one to Twenty-four!");
                              markGameComplete(activeGame.id);
                            }
                          } else {
                            playError();
                            setIncorrectCount((c) => c + 1);
                            setGameFeedback(`Find ${getVerifiedNumberName(expected)} next!`);
                          }
                        }}
                        className="py-3.5 rounded-2xl bg-sky-100 hover:bg-sky-200 font-black text-base text-sky-950 disabled:opacity-40"
                      >
                        {getVerifiedNumberName(n)}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Game 6: Spelling Detective (15) */}
              {activeGameIdx === 5 && (
                <div className="space-y-3 text-center">
                  <p className="text-5xl font-black text-blue-900">15</p>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    {["Fiveteen", "Fifteen", "Fiftin"].map((sp) => (
                      <button
                        key={sp}
                        onClick={() => {
                          if (sp === "Fifteen") {
                            playSuccess();
                            setCorrectCount((c) => c + 1);
                            setGameFeedback("Correct! 15 is spelled Fifteen!");
                            markGameComplete(activeGame.id);
                          } else {
                            playError();
                            setIncorrectCount((c) => c + 1);
                            setGameFeedback("Look closely at the spelling of Fifteen!");
                          }
                        }}
                        className="py-4 rounded-2xl bg-violet-100 hover:bg-violet-200 font-black text-xl text-violet-950"
                      >
                        {sp}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Game 7: Memory Match */}
              {activeGameIdx === 6 && (
                <div className="grid grid-cols-3 gap-3 max-w-md mx-auto">
                  {MEMORY_CARDS.map((card, idx) => {
                    const isShown = memFlipped.includes(idx) || memSolved.includes(card.pair);
                    return (
                      <button
                        key={card.id}
                        onClick={() => handleMemoryTap(idx)}
                        className={`h-20 rounded-2xl font-black text-base sm:text-lg border-2 transition ${
                          memSolved.includes(card.pair)
                            ? "bg-emerald-100 text-emerald-900 border-emerald-400"
                            : isShown
                            ? "bg-white text-blue-900 border-blue-400"
                            : "bg-blue-600 text-white border-blue-700 hover:bg-blue-700"
                        }`}
                      >
                        {isShown ? card.label : "?"}
                      </button>
                    );
                  })}
                </div>
              )}

              {/* Game 8: Missing Letters (S _ V E N) */}
              {activeGameIdx === 7 && (
                <div className="space-y-3 text-center">
                  <p className="text-3xl font-black tracking-widest text-slate-900">7 = S _ V E N</p>
                  <div className="grid grid-cols-3 gap-3 max-w-sm mx-auto">
                    {["A", "E", "I"].map((ch) => (
                      <button
                        key={ch}
                        onClick={() => {
                          if (ch === "E") {
                            playSuccess();
                            setCorrectCount((c) => c + 1);
                            setGameFeedback("SEVEN completed!");
                            markGameComplete(activeGame.id);
                          } else {
                            playError();
                            setIncorrectCount((c) => c + 1);
                            setGameFeedback("Try another vowel for S _ V E N!");
                          }
                        }}
                        className="py-4 rounded-2xl bg-amber-100 hover:bg-amber-200 font-black text-2xl text-amber-950"
                      >
                        {ch}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Game 9: Number Name Treasure Hunt (Seventy-two) */}
              {activeGameIdx === 8 && (
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {["Twenty-seven", "Seventy-two", "Seventy", "Seventeen"].map((w) => (
                    <button
                      key={w}
                      onClick={() => {
                        if (w === "Seventy-two") {
                          playSuccess();
                          setCorrectCount((c) => c + 1);
                          setGameFeedback("Treasure found: Seventy-two (72)!");
                          markGameComplete(activeGame.id);
                        } else {
                          playError();
                          setIncorrectCount((c) => c + 1);
                          setGameFeedback(`That card says ${w}. Find Seventy-two!`);
                        }
                      }}
                      className="py-4 px-3 rounded-2xl bg-emerald-100 hover:bg-emerald-200 font-black text-base text-emerald-950 border-2 border-emerald-300"
                    >
                      {w}
                    </button>
                  ))}
                </div>
              )}

              {/* Game 10: Mixed Quiz Adventure (3 steps) */}
              {activeGameIdx === 9 && (
                <div className="space-y-3 text-center">
                  {quizStep === 0 && (
                    <>
                      <p className="font-extrabold text-base text-slate-900">Step 1/3: Which number is Eighty-three?</p>
                      <div className="grid grid-cols-3 gap-3 max-w-md mx-auto">
                        {["38", "83", "80"].map((o) => (
                          <button
                            key={o}
                            onClick={() => {
                              if (o === "83") {
                                playSuccess();
                                setCorrectCount((c) => c + 1);
                                setQuizStep(1);
                                setGameFeedback("Step 1 correct!");
                              } else {
                                playError();
                                setIncorrectCount((c) => c + 1);
                                setGameFeedback("Eighty-three has 8 tens and 3 ones!");
                              }
                            }}
                            className="py-3.5 rounded-2xl bg-slate-100 hover:bg-blue-100 font-black text-xl"
                          >
                            {o}
                          </button>
                        ))}
                      </div>
                    </>
                  )}
                  {quizStep === 1 && (
                    <>
                      <p className="font-extrabold text-base text-slate-900">Step 2/3: How do you write 100 in words?</p>
                      <div className="grid grid-cols-3 gap-3 max-w-lg mx-auto">
                        {["One hundred", "Ten", "One thousand"].map((o) => (
                          <button
                            key={o}
                            onClick={() => {
                              if (o === "One hundred") {
                                playSuccess();
                                setCorrectCount((c) => c + 1);
                                setQuizStep(2);
                                setGameFeedback("Step 2 correct!");
                              } else {
                                playError();
                                setIncorrectCount((c) => c + 1);
                                setGameFeedback("100 is One hundred!");
                              }
                            }}
                            className="py-3.5 rounded-2xl bg-slate-100 hover:bg-blue-100 font-black text-base"
                          >
                            {o}
                          </button>
                        ))}
                      </div>
                    </>
                  )}
                  {quizStep >= 2 && (
                    <>
                      <p className="font-extrabold text-base text-slate-900">Step 3/3: Pick the correct spelling for 12!</p>
                      <div className="grid grid-cols-3 gap-3 max-w-md mx-auto">
                        {["Twelv", "Twelve", "Twelf"].map((o) => (
                          <button
                            key={o}
                            onClick={() => {
                              if (o === "Twelve") {
                                playSuccess();
                                setCorrectCount((c) => c + 1);
                                setGameFeedback("Quiz Adventure complete! Well done!");
                                markGameComplete(activeGame.id);
                              } else {
                                playError();
                                setIncorrectCount((c) => c + 1);
                                setGameFeedback("12 is spelled T-W-E-L-V-E!");
                              }
                            }}
                            className="py-3.5 rounded-2xl bg-slate-100 hover:bg-blue-100 font-black text-xl"
                          >
                            {o}
                          </button>
                        ))}
                      </div>
                    </>
                  )}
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
        const sessionStars = calculateChapterStars(sessionAccuracy, completedGames.size > 0, hintsUsed);
        return (
          <LkgMyStarsPanel
            chapterId={chapter.id}
            chapterTitle="Number Names"
            badgeTitle="Word & Number Master!"
            discoverExplored={discoverExplored}
            playLearnCompleted={plCompleted.size >= 3}
            gamesCompleted={completedGames.size}
            totalGames={PLAYTIME_GAMES.length}
            sessionAccuracy={sessionAccuracy}
            sessionStars={sessionStars}
            accentBgClass="bg-blue-600 hover:bg-blue-700"
            onReplay={() => {
              setSection("discover");
              setDecadeIdx(2);
              setSelectedNum(25);
            }}
            onGoToPlaytime={() => setSection("playtime")}
            onNextChapter={onNextChapter}
          />
        );
      })()}
    </div>
  );
};
