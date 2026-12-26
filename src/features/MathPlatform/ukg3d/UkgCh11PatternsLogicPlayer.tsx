/**
 * UKG Mathematics — Chapter 11: Patterns and Logical Thinking
 * Covers AB, AAB, ABB, ABC, Shape, Number, Missing Elements, Odd One Out & Logic Puzzles
 * with 4 strictly separated sections + pre-game gate + per-game persistence.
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
type DiscoverTab = "ab" | "aab" | "abb" | "abc" | "shape" | "number" | "missing" | "odd";

const TILE_STYLES: Record<string, string> = {
  Red: "bg-rose-500 text-white border-rose-600",
  Blue: "bg-blue-500 text-white border-blue-600",
  Yellow: "bg-amber-400 text-slate-950 border-amber-500",
  Green: "bg-emerald-500 text-white border-emerald-600",
  Circle: "bg-rose-500 text-white border-rose-600 rounded-full",
  Square: "bg-blue-500 text-white border-blue-600 rounded-xl",
  Triangle: "bg-amber-400 text-slate-950 border-amber-500 rounded-xl",
  "?": "bg-slate-100 text-rose-600 border-dashed border-rose-400",
};

const PatternRow: React.FC<{ items: string[] }> = ({ items }) => (
  <div className="flex flex-wrap items-center justify-center gap-2.5 py-3">
    {items.map((item, idx) => (
      <div
        key={`${item}-${idx}`}
        className={`min-w-[60px] h-14 px-3 rounded-2xl border-2 flex items-center justify-center font-black text-sm sm:text-base shadow-sm ${
          TILE_STYLES[item] || "bg-pink-100 text-pink-950 border-pink-300"
        }`}
      >
        {item}
      </div>
    ))}
  </div>
);

const PLAYTIME_GAMES = [
  { id: "ukg11-g1-train", title: "1. Pattern Train", objective: "Continue the AB train pattern: Red, Blue, Red, Blue, ?", howTo: "Look at the repeating AB unit and pick what comes next!" },
  { id: "ukg11-g2-garden", title: "2. Colour Garden", objective: "Plant 4 flowers in AAB order: Red, Red, Blue, Red!", howTo: "Tap Red, Red, Blue, Red in exact order!" },
  { id: "ukg11-g3-shape", title: "3. Shape Pattern Puzzle", objective: "Fill the missing shape: Circle, Square, ?, Square!", howTo: "Pick the shape that completes the repeating pattern!" },
  { id: "ukg11-g4-robot", title: "4. Pattern Robot Builder", objective: "Build an ABB robot: Red, Blue, Blue, Red!", howTo: "Tap Red, Blue, Blue, Red to assemble the robot!" },
  { id: "ukg11-g5-missing", title: "5. Missing Object Mystery", objective: "Find the missing colour in ABC: Red, Blue, ?, Red, Blue, Yellow!", howTo: "Look at the second group (Red, Blue, Yellow) to spot the missing colour!" },
  { id: "ukg11-g6-number", title: "6. Number Path Adventure", objective: "Continue the number pattern: 2, 4, 6, ?", howTo: "Each step adds 2 — pick the next number!" },
  { id: "ukg11-g7-odd", title: "7. Odd One Out Challenge", objective: "Find the ONE item that does not belong: Red, Red, Green, Red!", howTo: "Tap the odd colour out!" },
  { id: "ukg11-g8-memory", title: "8. Pattern Memory", objective: "Memorise Red → Yellow → Blue, then recreate it!", howTo: "Watch for 3 seconds, then tap the colours in order!" },
  { id: "ukg11-g9-factory", title: "9. Pattern Factory", objective: "Build an ABC pattern unit: Red, Blue, Yellow!", howTo: "Tap Red, then Blue, then Yellow!" },
  { id: "ukg11-g10-logic", title: "10. Logic Treasure", objective: "Solve the logic puzzle: 1, 2, 1, 2, 1, ?", howTo: "Follow the alternating rule to unlock the treasure!" },
] as const;

export const UkgCh11PatternsLogicPlayer: React.FC<Props> = ({
  chapter,
  onBack,
  onCompleteChapter,
  onNextChapter,
}) => {
  const [section, setSection] = useState<SectionId>("discover");

  // Discover state
  const [discoverTab, setDiscoverTab] = useState<DiscoverTab>("ab");
  const [discoverExplored, setDiscoverExplored] = useState(false);

  // Play & Learn state
  const [plIdx, setPlIdx] = useState(0);
  const [plBuilt, setPlBuilt] = useState<string[]>([]);
  const [plCompleted, setPlCompleted] = useState<Set<number>>(() => new Set());
  const [plFeedback, setPlFeedback] = useState("");

  // Playtime state
  const [activeGameIdx, setActiveGameIdx] = useState(0);
  const [gameStarted, setGameStarted] = useState(false);
  const [completedGames, setCompletedGames] = useState<Set<string>>(
    () => new Set(getCompletedGameIdsForChapter(chapter.id))
  );
  const [gameFeedback, setGameFeedback] = useState("");
  const [gBuilt, setGBuilt] = useState<string[]>([]);
  const [memHidden, setMemHidden] = useState(false);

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
      setGBuilt([]);
      setMemHidden(false);
      speakNursery(`${activeGame.title.replace(/^\d+\.\s*/, "")}. ${activeGame.objective}`);
    }
  }, [section, activeGameIdx]);

  useEffect(() => {
    if (section === "playtime" && activeGameIdx === 7 && gameStarted && !memHidden) {
      const t = setTimeout(() => setMemHidden(true), 3000);
      return () => clearTimeout(t);
    }
  }, [section, activeGameIdx, gameStarted, memHidden]);

  useEffect(() => {
    if (section === "my_stars" && !savedChapterRef.current && (completedGames.size > 0 || plCompleted.size > 0)) {
      savedChapterRef.current = true;
      const total = Math.max(1, correctCount + incorrectCount);
      onCompleteChapter(Math.round((correctCount / total) * 100));
    }
  }, [section, completedGames.size, plCompleted.size, correctCount, incorrectCount, onCompleteChapter]);

  const DISCOVER_DATA: Record<DiscoverTab, { title: string; items: string[]; explain: string }> = {
    ab: { title: "AB Pattern", items: ["Red", "Blue", "Red", "Blue", "Red", "Blue"], explain: "Two colours take turns: Red, Blue repeats over and over!" },
    aab: { title: "AAB Pattern", items: ["Red", "Red", "Blue", "Red", "Red", "Blue"], explain: "Two Reds followed by one Blue: Red, Red, Blue!" },
    abb: { title: "ABB Pattern", items: ["Red", "Blue", "Blue", "Red", "Blue", "Blue"], explain: "One Red followed by two Blues: Red, Blue, Blue!" },
    abc: { title: "ABC Pattern", items: ["Red", "Blue", "Yellow", "Red", "Blue", "Yellow"], explain: "Three colours repeat in order: Red, Blue, Yellow!" },
    shape: { title: "Shape Pattern", items: ["Circle", "Square", "Triangle", "Circle", "Square", "Triangle"], explain: "Shapes can repeat too: Circle, Square, Triangle!" },
    number: { title: "Number Pattern", items: ["1", "2", "1", "2", "1", "2"], explain: "Numbers can repeat in patterns like 1, 2, 1, 2 or 2, 4, 6, 8!" },
    missing: { title: "Missing Element", items: ["Red", "Blue", "?", "Blue"], explain: "Look before and after the gap: Red comes before Blue!" },
    odd: { title: "Odd One Out", items: ["Circle", "Circle", "Square", "Circle"], explain: "Square is the odd one out because all the others are Circles!" },
  };

  return (
    <div className="max-w-5xl mx-auto px-3 sm:px-6 py-4 pb-16">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <button
          onClick={() => { playClick(); onBack(); }}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white border border-pink-200 text-pink-800 font-semibold shadow-sm hover:bg-pink-50"
        >
          <ArrowLeft className="w-4 h-4" /> Back to UKG
        </button>
        <div className="text-center">
          <p className="text-xs font-bold uppercase tracking-wider text-pink-600">UKG Mathematics • Chapter 11</p>
          <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900">Patterns &amp; Logical Thinking</h1>
        </div>
        <span className="px-3 py-1 rounded-full bg-pink-100 text-pink-800 text-xs font-bold">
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
              section === tab.id ? "bg-pink-600 text-white border-pink-600 shadow-md" : "bg-white text-slate-700 border-slate-200 hover:border-pink-300"
            }`}
          >
            {tab.icon}
            {tab.label}
          </button>
        ))}
      </div>

      {/* ─── SECTION A: DISCOVER ─────────────────────────────────────────── */}
      {section === "discover" && (
        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="bg-white rounded-3xl border border-pink-100 shadow-sm p-4 sm:p-6 space-y-4">
          <div className="flex flex-wrap gap-1.5">
            {(Object.keys(DISCOVER_DATA) as DiscoverTab[]).map((k) => (
              <button
                key={k}
                onClick={() => {
                  playClick();
                  setDiscoverTab(k);
                  setDiscoverExplored(true);
                  speakNursery(DISCOVER_DATA[k].explain);
                }}
                className={`px-3 py-1.5 rounded-full text-xs font-bold transition ${
                  discoverTab === k ? "bg-pink-600 text-white shadow" : "bg-pink-50 text-pink-800 hover:bg-pink-100"
                }`}
              >
                {DISCOVER_DATA[k].title}
              </button>
            ))}
          </div>

          <div className="bg-pink-50/70 rounded-3xl border border-pink-200 p-5 text-center space-y-3">
            <h2 className="text-xl font-black text-pink-950">{DISCOVER_DATA[discoverTab].title}</h2>
            <PatternRow items={DISCOVER_DATA[discoverTab].items} />
            <p className="text-sm sm:text-base font-bold text-slate-700">{DISCOVER_DATA[discoverTab].explain}</p>
            <button
              onClick={() => speakNursery(DISCOVER_DATA[discoverTab].explain)}
              className="px-4 py-2 rounded-xl bg-pink-600 text-white font-bold text-sm inline-flex items-center gap-1.5"
            >
              <Volume2 className="w-4 h-4" /> Hear Rule
            </button>
          </div>
        </motion.div>
      )}

      {/* ─── SECTION B: PLAY & LEARN ─────────────────────────────────────── */}
      {section === "play_learn" && (
        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="bg-white rounded-3xl border border-pink-100 shadow-sm p-4 sm:p-6 space-y-4">
          <div className="flex flex-wrap gap-2">
            {["1. Continue AB", "2. Missing Element", "3. Build AB", "4. Number Pattern", "5. Odd One Out"].map((label, i) => (
              <button
                key={label}
                onClick={() => { playClick(); setPlIdx(i); setPlBuilt([]); setPlFeedback(""); }}
                className={`px-3 py-1.5 rounded-full text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 ${
                  plIdx === i ? "bg-pink-600 text-white shadow" : "bg-slate-100 text-slate-700"
                }`}
              >
                {plCompleted.has(i) && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-300" />}
                {label}
              </button>
            ))}
          </div>

          {plFeedback && <div className="text-center font-bold text-sm text-pink-900 bg-pink-50 py-2 px-4 rounded-xl">{plFeedback}</div>}

          {plIdx === 2 ? (
            <div className="text-center space-y-3">
              <p className="font-extrabold text-base">Build an AB pattern: Red, Blue, Red, Blue!</p>
              <PatternRow items={plBuilt.length > 0 ? plBuilt : ["?", "?", "?", "?"]} />
              <div className="flex justify-center gap-3">
                {["Red", "Blue"].map((col) => (
                  <button
                    key={col}
                    onClick={() => {
                      const expected = ["Red", "Blue", "Red", "Blue"][plBuilt.length];
                      if (col === expected) {
                        playSuccess();
                        setCorrectCount((c) => c + 1);
                        const next = [...plBuilt, col];
                        setPlBuilt(next);
                        if (next.length === 4) {
                          setPlCompleted((p) => new Set(p).add(2));
                          setPlFeedback("Awesome AB pattern built!");
                        }
                      } else {
                        playError();
                        setIncorrectCount((c) => c + 1);
                        setPlFeedback(`Tap ${expected} next!`);
                      }
                    }}
                    className={`px-6 py-3 rounded-2xl font-black text-base border-2 ${TILE_STYLES[col]}`}
                  >
                    + {col}
                  </button>
                ))}
              </div>
            </div>
          ) : (() => {
            const qMap: Record<number, { row: string[]; prompt: string; opts: string[]; ans: string }> = {
              0: { row: ["Red", "Blue", "Red", "Blue", "?"], prompt: "What comes next?", opts: ["Red", "Blue", "Yellow"], ans: "Red" },
              1: { row: ["Circle", "?", "Circle", "Square"], prompt: "Which shape is missing?", opts: ["Circle", "Square", "Triangle"], ans: "Square" },
              3: { row: ["2", "4", "6", "?"], prompt: "What number comes next?", opts: ["7", "8", "10"], ans: "8" },
              4: { row: ["Red", "Red", "Green", "Red"], prompt: "Which one is the ODD ONE OUT?", opts: ["Red", "Green"], ans: "Green" },
            };
            const q = qMap[plIdx];
            return (
              <div className="text-center space-y-3">
                <PatternRow items={q.row} />
                <p className="font-extrabold text-base">{q.prompt}</p>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 max-w-md mx-auto">
                  {q.opts.map((opt) => (
                    <button
                      key={opt}
                      onClick={() => {
                        if (opt === q.ans) {
                          playSuccess();
                          setCorrectCount((c) => c + 1);
                          setPlCompleted((p) => new Set(p).add(plIdx));
                          setPlFeedback(`Correct! ${opt}!`);
                        } else {
                          playError();
                          setIncorrectCount((c) => c + 1);
                          setPlFeedback("Look at the repeating rule and try again!");
                        }
                      }}
                      className="py-3.5 rounded-2xl bg-slate-100 hover:bg-pink-100 font-black text-lg"
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              </div>
            );
          })()}
        </motion.div>
      )}

      {/* ─── SECTION C: PLAYTIME (10 DISTINCT GAMES) ─────────────────────── */}
      {section === "playtime" && (
        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="bg-white rounded-3xl border border-pink-100 shadow-sm p-4 sm:p-6 space-y-4">
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
            {PLAYTIME_GAMES.map((g, i) => (
              <button
                key={g.id}
                onClick={() => { playClick(); setActiveGameIdx(i); }}
                className={`p-2 rounded-xl text-left text-xs font-bold border transition flex items-center gap-1.5 ${
                  i === activeGameIdx ? "bg-pink-600 text-white border-pink-600 shadow" : completedGames.has(g.id) ? "bg-emerald-50 text-emerald-800 border-emerald-300" : "bg-slate-50 text-slate-700 border-slate-200"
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
                <button onClick={() => { playClick(); setGameStarted(true); }} className="px-7 py-3 rounded-2xl bg-pink-600 hover:bg-pink-700 text-white font-black text-base inline-flex items-center gap-2 shadow-md">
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
                <button onClick={() => { setGameFeedback(""); setGBuilt([]); setMemHidden(false); }} className="px-3 py-1.5 rounded-xl bg-white border border-amber-300 text-amber-900 text-xs font-bold inline-flex items-center gap-1">
                  <RotateCcw className="w-3.5 h-3.5" /> Replay
                </button>
              </div>

              {gameFeedback && <div className="text-center font-bold text-sm text-pink-900 bg-pink-50 py-2 px-4 rounded-xl">{gameFeedback}</div>}

              {/* Builder games: G2 (AAB), G4 (ABB), G8 (Memory), G9 (ABC) */}
              {(activeGameIdx === 1 || activeGameIdx === 3 || activeGameIdx === 7 || activeGameIdx === 8) && (() => {
                const targetSeq =
                  activeGameIdx === 1 ? ["Red", "Red", "Blue", "Red"] :
                  activeGameIdx === 3 ? ["Red", "Blue", "Blue", "Red"] :
                  activeGameIdx === 7 ? ["Red", "Yellow", "Blue"] :
                  ["Red", "Blue", "Yellow"];

                if (activeGameIdx === 7 && !memHidden) {
                  return (
                    <div className="text-center space-y-2">
                      <p className="font-black text-lg text-pink-900">Memorise this sequence!</p>
                      <PatternRow items={targetSeq} />
                    </div>
                  );
                }

                return (
                  <div className="text-center space-y-3">
                    <PatternRow items={gBuilt.length > 0 ? gBuilt : targetSeq.map(() => "?")} />
                    <div className="flex justify-center gap-3 flex-wrap">
                      {["Red", "Blue", "Yellow"].map((col) => (
                        <button
                          key={col}
                          onClick={() => {
                            const exp = targetSeq[gBuilt.length];
                            if (col === exp) {
                              playSuccess();
                              setCorrectCount((c) => c + 1);
                              const next = [...gBuilt, col];
                              setGBuilt(next);
                              if (next.length === targetSeq.length) {
                                setGameFeedback("Pattern complete!");
                                markGameComplete(activeGame.id);
                              }
                            } else {
                              playError();
                              setIncorrectCount((c) => c + 1);
                              setGameFeedback(`Tap ${exp} next!`);
                            }
                          }}
                          className={`px-6 py-3 rounded-2xl font-black border-2 ${TILE_STYLES[col]}`}
                        >
                          {col}
                        </button>
                      ))}
                    </div>
                  </div>
                );
              })()}

              {/* Choice games: G1, G3, G5, G6, G7, G10 */}
              {(activeGameIdx === 0 || activeGameIdx === 2 || activeGameIdx === 4 || activeGameIdx === 5 || activeGameIdx === 6 || activeGameIdx === 9) && (() => {
                const map: Record<number, { row: string[]; opts: string[]; ans: string }> = {
                  0: { row: ["Red", "Blue", "Red", "Blue", "?"], opts: ["Red", "Blue", "Yellow"], ans: "Red" },
                  2: { row: ["Circle", "Square", "?", "Square"], opts: ["Circle", "Square", "Triangle"], ans: "Circle" },
                  4: { row: ["Red", "Blue", "?", "Red", "Blue", "Yellow"], opts: ["Red", "Blue", "Yellow"], ans: "Yellow" },
                  5: { row: ["2", "4", "6", "?"], opts: ["7", "8", "9"], ans: "8" },
                  6: { row: ["Red", "Red", "Green", "Red"], opts: ["Red", "Green"], ans: "Green" },
                  9: { row: ["1", "2", "1", "2", "1", "?"], opts: ["1", "2", "3"], ans: "2" },
                };
                const cfg = map[activeGameIdx];
                return (
                  <div className="text-center space-y-3">
                    <PatternRow items={cfg.row} />
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 max-w-md mx-auto">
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
                              setGameFeedback("Try again!");
                            }
                          }}
                          className="py-4 rounded-2xl bg-slate-100 hover:bg-pink-100 font-black text-lg"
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
            chapterTitle="Patterns and Logical Thinking"
            badgeTitle="Pattern Genius!"
            discoverExplored={discoverExplored}
            playLearnCompleted={plCompleted.size >= 3}
            gamesCompleted={completedGames.size}
            totalGames={PLAYTIME_GAMES.length}
            sessionAccuracy={sessionAccuracy}
            sessionStars={sessionStars}
            accentBgClass="bg-pink-600 hover:bg-pink-700"
            onReplay={() => { setSection("discover"); setDiscoverTab("ab"); }}
            onGoToPlaytime={() => setSection("playtime")}
            onNextChapter={onNextChapter}
          />
        );
      })()}
    </div>
  );
};
